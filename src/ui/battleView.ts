import { ABILITIES, BOSSES, CLASSES, ITEMS, terrainLook, WEAPONS, worldDef } from '../data/registry';
import { canRide, effectiveStats, hasEffect, isMounted, levelLabel, mountOf } from '../engine/units';
import { enemyAutoTransform, abilityRadius, abilityTargets, castAbility, castableAbilities, costLabel, knownAbilities, needsTarget, needsTile, unusableReason, abilityTiles } from '../engine/abilities';
import { STATUS_INFO } from '../engine/status';
import { canUse, canUseHere, isTargeted, targetTiles, useItem } from '../engine/items';
import { adjacentMailboxes, environmentPhase, isSeen, openMailbox, pressInversion, revealNearby, triggerTraps, visibleTiles } from '../engine/field';
import { planAction } from '../engine/ai';
import { syncPosition } from '../engine/windwaker';
import { ssAfterMove } from '../engine/skyward';
import { wildAfterMove } from '../engine/wild';
import { ogAfterMove } from '../engine/original';
import { lgAfterMove } from '../engine/legend';
import { hourglassLabel, phAfterMove } from '../engine/phantom';
import { spAfterMove } from '../engine/spirit';
import { isMicro, mcAfterMove, microSlot, unitsAt } from '../engine/micro';
import { fsAfterMove, fsStatus } from '../engine/fourswords';
import { lrAfterWalk } from '../engine/lorule';
import { echoChoices, eoUnitNote } from '../engine/echoes';
import { tfAfterWalk, tfStatus, tfView } from '../engine/triforce';
import { hwStatus } from '../engine/warriors';
import { cdStatus } from '../engine/cdi';
import { gdStatus } from '../engine/gods';
import { tgStatus } from '../engine/tingle';
import { smCanto, smStatus } from '../engine/smash';
import { enemyUnload, windLabel } from '../engine/naval';
import { sideQuestText } from '../engine/run';
import { adjacentCaptives, checkResult, freeCaptive, mountToggleBlocked, moveUnit, toggleMount, objectiveText, spawnReinforcements, startPhase, type TurnStartEvent } from '../engine/battle';
import {
  attackMods, attackWeapons, findInterceptor, forecast, healAmount, healWeapons, maxAttackRange, resolveCombat, resolveHeal, weaponDef,
  type Forecast, type LevelUp,
  type Strike,
} from '../engine/combat';
import { computeMoves, footprint, keyOf, posOf, terrainAt, tilesInRange, unitAt, unitDist, type Moves } from '../engine/grid';
import { RNG } from '../engine/rng';
import { audioSettings, setAudio, sfx } from './audio';
import { canRotateTexture, hasObjectSprite, hasTexture, textureNeedsTint } from './media';
import { issueOrder, ORDERS, orderTargets, orderUnusable } from '../engine/army';
import { TERRAIN_BONUS } from '../engine/rules';
import type { RunWithEvent } from '../engine/run';
import type { Battle, OrderId, Pos, Unit } from '../engine/types';
import { animationsEnabled, playCinematic, setAnimationsEnabled, type SideInfo } from './cinematic';
import { ABILITY_ICONS, esc, hpBar, modal, showLevelUps, sleep, token, unitDetails, weaponLine } from './components';

type Mode = 'orders' | 'orderTarget' | 'idle' | 'select' | 'action' | 'attack' | 'heal' | 'items' | 'itemTarget' | 'magic' | 'abilityTarget' | 'abilityTile' | 'canto' | 'busy' | 'over';

/** A path tile (rail, bridge) runs sideways: it continues left or right but not up or down, or crosses water above and below. */
function runsSideways(b: Battle, x: number, y: number): boolean {
  const at = (dx: number, dy: number) => {
    const nx = x + dx, ny = y + dy;
    return nx < 0 || ny < 0 || nx >= b.width || ny >= b.height ? undefined : b.tiles[ny * b.width + nx];
  };
  const t = at(0, 0);
  const vert = at(0, -1) === t || at(0, 1) === t, horiz = at(-1, 0) === t || at(1, 0) === t;
  if (horiz !== vert) return horiz;
  const wet = (v: string | undefined) => v === 'water' || v === 'poisonWater' || v === 'chasm' || v === 'lava';
  return wet(at(0, -1)) && wet(at(0, 1)) && !wet(at(-1, 0)) && !wet(at(1, 0));
}

const BASE_TERRAIN = { plain: 1, forest: 1, mountain: 1, water: 1, wall: 1, fort: 1, lava: 1 };

const TERRAIN_GLYPH: Record<string, string> = {
  plain: '', forest: '♣', mountain: '▲', water: '≈', wall: '▦', fort: '⌂', lava: '♨',
  cracked: '▤', timeBlock: '⧗', timeGap: '·', bridge: '═',
  dekuFlower: '✿', goldFlower: '❀', owlStatue: '🦉', poisonWater: '≈', frozenMech: '❄', rollingRamp: '◢',
  current: '➶', waterwheel: '⚙', sunBlock: '☀', weightedSwitch: '⊙', inversionSwitch: '⇅', mailbox: '📬',
  whirlpool: '🌀', updraft: '⇡', ropeSwing: '〰', grapplePost: '⚲', hangingVine: '⌇', plantingSoil: '⁘', grownTree: '🌳',
  shipDeck: '▭', boardingPoint: '⚓', cannonEmplacement: '💣', submergedTreasure: '✦', sandVortex: '◎', spikedBarrel: '✸',
  watchtower: '♜', searchlight: '🔦', commandStatue: '🗿',
  twilightFog: '▒', twilightBarrier: '⬛', sacredLight: '✺', spinnerRail: '═', spinnerGear: '⚙', clawshotGrate: '#', hangingPeahat: '✣',
  magneticSurface: '⧉', magneticCrane: '⚓', dominionStatue: '🗿', sinkingSand: '◎', iceWall: '▦', iceBlock: '◼', buriedPassage: '⛏',
  howlingStone: '🎵', windVent: '⇡', cannonTransport: '💥', flames: '🔥',
  timeshiftField: '⌛', timeshiftStone: '⏳', timeshiftOrb: '🔮', ancientRail: '═', minecart: '🛒', sandPile: '⛰', burrowingTunnel: '🕳',
  waterFruitPlant: '🫐', solidifiedLava: '▩', windPinwheel: '✇', skyIslandEdge: '☁', goddessCube: '◆', trialGate: '⛩', wakingWater: '≋',
  lightFruit: '✹', sealingSpike: '⚔', powerSocket: '⏻', sacredTear: '💧', driedWaterway: '⋯',
  climbableCliff: '⛰', wetCliff: '☔', burningGrass: '🔥', dryGrass: '⺌', tallTree: '🌲', fallenLog: '🪵', oreDeposit: '⛏', rareOre: '💎', luminousOre: '✧',
  cookingPot: '🍲', monsterCamp: '⛺', monsterLookout: '♜', explosiveBarrel: '🛢', sludge: '≋', korokPuzzle: '🌰', stable: '🐴', shrineEntrance: '⛩',
  sheikahTower: '🗼', skyviewTower: '🛰', floatingIsland: '☁', fallingRuin: '🧱', deviceDispenser: '🎰', launchPlatform: '⏫', waterSphere: '◍',
  lowGravity: '⇞', zonaiTerminal: '⌘', crystalPedestal: '🔷', floatingPlatform: '▱', gloom: '☣', gloomPool: '🩸', lightroot: '🌟', darkness: '■',
  poeSpirit: '👻', bargainerStatue: '🗿', zonaiteDeposit: '❖', abandonedMine: '⛏', ascendPillar: '⇧', yigaHideout: '🍌', chasm: '◉', pristinePedestal: '⚔',
  frozenWater: '❅',
  burnableBush: '❦', boulder: '●', hiddenStairs: '▤', raftDock: '⛵', ladderGap: '╪', pushBlock: '▣', shutterDoor: '▥', bladeTrap: '✦',
  goriyaCheckpoint: '🍖', secretCave: '◖', gravestone: '✝', lockedDoor: '🔒',
  palaceStatue: '🗿', collapsingFloor: '▦', fallingBlock: '⬛', elevator: '⇕', narrowPassage: '⋮', fallingBoulderZone: '☄', riverDevil: '👹',
  // Era of Legend
  crystalSwitch: '💠', crystalBarrier: '▮', loweredBarrier: '▁', woodenStake: '┃', lightPortal: '☀', darkPortal: '☾', somariaBlock: '🟨', invisibleFloor: '░',
  magneticOrb: '🧲', magneticRail: '═', softSoil: '∴', seedTree: '🌰', treeStump: '🪵', timePortal: '⌛', switchHookTarget: '◈', underwaterFloor: '≋',
  seasonalFlower: '🌸', seasonalSnowbank: '❄', seasonalMushroom: '🍄',
  // Phantom Hourglass
  sacredSafeZone: '✚', phantomPatrol: '⋯', phantomAlarm: '🚨', tightropePost: '╥', tightrope: '┅', whirlwind: '🌪', spiritPedestal: '🔷', bombchuTunnel: '◔',
  hammerPad: '🔨', sunCrest: '☀', cycloneWarp: '🌀',
  // Spirit Tracks
  railTrack: '═', railJunction: '╬', railSwitch: '🔀', trainStation: '🚉', railCrossing: '✕', brokenTrack: '╳', spiritTrack: '≡', sandPillar: '▮', sandBridge: '▭',
  whipPost: '┃', lightStatue: '🗿', tearOfLight: '💧', floorSpikes: '⩚', rollingBoulder: '●',
  // The Minish Cap
  minishPortal: '🍄', microPassage: '·', microBridge: '⌒', microTunnel: '◌', minishDoor: '🚪', giantGrass: '⺾', waterDroplet: '💧', floatingLeaf: '🍃',
  internalWeakPoint: '◎', softEarthWall: '▦', pacciHole: '⊚', duplicationTile: '✦', windCrest: '🌬', giantMushroom: '🍄', minishVine: '⌇', spiderweb: '🕸', gustCurrent: '≋',
  puddle: '∽', giantFlower: '🌸', fallenTwig: '⟋', bookshelf: '📚', minishTable: '⊤', tallGrass: '″', raindrop: '💧', ordinaryHouse: '🏠',
  // Four Swords
  forceGemDeposit: '💎', forceBarrier: '▩', fourPersonSwitch: '⊞', formationSwitch: '⌘', cooperativeBlock: '▣', itemPedestal: '🎁', fairyPedestal: '🧚',
  magneticPillar: '🧲', fsDarkPortal: '🌗', shadowMirrorGate: '🪞', giantBombZone: '✹', royalJewelPedestal: '💍', sanctuarySeal: '🔆',
  // A Link Between Worlds
  mergeWall: '▤', wallCrack: '⚡', portraitFrame: '🖼', tornadoLift: '🌪', icePlatform: '❄', maiamaiSpot: '🐚', rupeeTrap: '💎', gemBarrier: '◆',
  darknessSwitch: '◐', energyOrb: '✪',
  // Echoes of Wisdom
  unstableRift: '▒', riftBoundary: '▓', rotatedTerrain: '⤾', triFriend: '🔺', echoLearningPoint: '✧', bindHandle: '⚓', verticalWaterColumn: '⇕',
  stampStation: '📮', glowingEnergyOrb: '🟢', riftCorruptionSource: '☣',
  eoTable: '⊤', eoBox: '📦', eoOldBed: '🛏', eoSoftBed: '🛏', eoZeldaBed: '🛏', eoBoulder: '🪨', eoRock: '•', eoPot: '🏺', eoIceBlock: '🧊', eoTorch: '🔥',
  eoFlyingTile: '▭', eoCloud: '☁', eoTrampoline: '⤒', eoWindCannon: '💨', eoSign: '🪧', eoCarrot: '🥕', eoMeat: '🍖', eoFish: '🐟',
  // Tri Force Heroes
  elevatedSwitch: '⏫', totemPlatform: '▲', triforceGateway: '🔺', gripshotTarget: '⚓', waterPillar: '⛲', outfitPedestal: '👗',
  // Gods and Goddesses
  divineGround: '✧', sacredGrove: '🌳', sacredSand: '⋰', stasisField: '⌛', essenceWell: '◉', divineBarrier: '▦', goldenSanctuary: '🔺',
  // Super Smash Bros.
  smashPlatform: '▭', movingPlatform: '⇄', breakablePlatform: '▱', launchSpring: '⤒', warpPipe: '◘', questionBlock: '❓', brickBlock: '🧱', inkedGround: '≈',
  phazonPool: '◍', miningDeposit: '⛏', craftedBlock: '▩', subspaceRift: '◈', radiantGround: '☀', abyssalGround: '☾', swarmTerrain: '▓', trophyPrison: '🏆', blastZone: '✸',
};

export class BattleView {
  private b: Battle;
  private mode: Mode = 'idle';
  private sel: Unit | null = null;
  private origin: Pos | null = null;
  private moves: Moves | null = null;
  private pending: Unit | null = null;
  private weaponChoice: string | null = null;
  private itemIndex: number | null = null;
  private arrowChoice: string | null = null;
  private abilityId: string | null = null;
  private hover: Pos | null = null;
  private inspect = new Set<string>();
  private showDanger = false;
  /** Auto battle: your units act on their own each player phase until it is switched off. */
  private auto = false;
  private tile = 48;
  private unitEls = new Map<string, HTMLElement>();
  private tileEls: HTMLElement[] = [];
  private log: string[] = [];
  private els!: {
    board: HTMLElement; tiles: HTMLElement; units: HTMLElement; panel: HTMLElement;
    actions: HTMLElement; header: HTMLElement; logEl: HTMLElement; wrap: HTMLElement;
  };
  private onKey = (e: KeyboardEvent) => this.handleKey(e);
  private dungeon?: { floor: number; of: number };
  private tileSig = '';
  private suppressClick = false;
  /** The unit last picked on a shared tile (Micro units cycle). */
  private lastPick: string | null = null;
  private orderId: OrderId | null = null;
  private subPhase: 'allied' | 'environment' | null = null;
  private get phaseLabel(): string {
    return this.subPhase === 'allied' ? 'Allied' : this.subPhase === 'environment' ? 'Environment' : this.b.phase === 'player' ? 'Player' : 'Enemy';
  }
  private get phaseCls(): string {
    return this.subPhase ?? this.b.phase;
  }
  private onResize = () => { this.layout(); this.renderUnits(); };

  constructor(
    private root: HTMLElement,
    run: RunWithEvent,
    private save: () => void,
    private onDone: (result: 'won' | 'lost') => void,
  ) {
    this.b = run.battle!;
    this.dungeon = run.dungeon;
  }

  async mount() {
    const w = worldDef(this.b.world);
    this.root.innerHTML = `
      <div class="battle" style="--wc:${w.color}">
        <header class="battle-header"></header>
        <div class="battle-main">
          <div class="board-wrap"><div class="board"><div class="tiles"></div><div class="units"></div></div></div>
          <aside class="side"><div class="actions"></div><div class="panel"></div><div class="log"></div></aside>
        </div>
      </div>`;
    const q = (s: string) => this.root.querySelector(s) as HTMLElement;
    this.els = {
      board: q('.board'), tiles: q('.tiles'), units: q('.units'), panel: q('.panel'),
      actions: q('.actions'), header: q('.battle-header'), logEl: q('.log'), wrap: q('.board-wrap'),
    };
    this.buildTiles();
    this.layout();
    this.bind();
    this.renderAll();
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', this.onResize);

    if (this.b.nodeType === 'ambush' && !this.b.ambushed && this.b.turn === 1) {
      await this.intro();
      this.b.ambushed = true;
      await this.banner('Ambush! The enemy strikes first', 'enemy');
      await this.enemyPhase(true);
    } else if (this.b.turn === 1 && this.b.phase === 'player' && !this.b.units.some((u) => u.moved || u.acted)) {
      await this.intro();
      await this.banner('Player Phase', 'player');
    } else if (this.b.phase === 'enemy') {
      await this.enemyPhase();
    }
  }

  destroy() {
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
  }

  // ───────────────────────── Layout & rendering ─────────────────────────

  private buildTiles() {
    const { b } = this;
    this.tileSig = b.tiles.join();
    this.els.tiles.style.gridTemplateColumns = `repeat(${b.width}, var(--t))`;
    this.els.tiles.innerHTML = b.tiles.map((t, i) => {
      const { x, y } = posOf(b, i);
      const color = terrainLook(b.world, t).color;
      const base = t in BASE_TERRAIN;
      const tx = hasTexture(t) ? ` tx${base && textureNeedsTint(t, color) ? ' tint' : ''}${canRotateTexture(t) && runsSideways(b, x, y) ? ' rot' : ''}` : '';
      if (!tx && hasObjectSprite(t)) {
        // Object sprite on the region's plain ground (tinted like a plain tile would be).
        const ground = terrainLook(b.world, 'plain').color;
        return `<div class="tile t-${t} ${(x + y) % 2 ? 'odd' : ''} ob${textureNeedsTint('plain', ground) ? ' tint' : ''}" data-x="${x}" data-y="${y}" style="--tc:${ground}"><span class="tg"></span></div>`;
      }
      return `<div class="tile t-${t} ${(x + y) % 2 ? 'odd' : ''}${tx}" data-x="${x}" data-y="${y}" style="--tc:${color}"><span class="tg">${tx ? '' : TERRAIN_GLYPH[t] ?? ''}</span></div>`;
    }).join('');
    this.tileEls = [...this.els.tiles.children] as HTMLElement[];
  }

  private layout() {
    const availW = this.els.wrap.clientWidth - 8;
    const availH = Math.max(320, window.innerHeight - 140);
    // Fit the map when possible; big maps keep readable tiles and scroll/drag instead.
    this.tile = Math.max(34, Math.min(60, Math.floor(Math.min(availW / this.b.width, availH / this.b.height))));
    this.els.board.style.setProperty('--t', `${this.tile}px`);
    this.els.board.style.width = `${this.tile * this.b.width}px`;
    this.els.board.style.height = `${this.tile * this.b.height}px`;
  }

  private renderAll() {
    this.renderHeader();
    this.renderUnits();
    this.renderOverlay();
    this.renderPanel();
    this.renderActions();
    this.renderLog();
  }

  private renderHeader() {
    const { b } = this;
    const w = worldDef(b.world);
    const enemies = b.units.filter((u) => u.team === 'enemy').length;
    const o = b.objective;
    const progress = o.type === 'survive' || o.type === 'defend' ? ` (${Math.min(b.turn, o.turns!)}/${o.turns})`
      : o.type === 'capture' ? ` (${o.tiles!.filter((t) => b.units.some((u) => u.team === 'player' && t.x >= u.x && t.x < u.x + u.size && t.y >= u.y && t.y < u.y + u.size)).length}/${o.need})`
      : o.type === 'trial' ? ` (${b.ss?.trial?.got ?? 0}/${o.need} tears · turn ${Math.min(b.turn, o.turns ?? 14)}/${o.turns ?? 14})` : '';
    const base = { elite: 'Elite battle', boss: 'Regional boss', ambush: 'Ambush', siege: 'Siege' }[b.nodeType as string] ?? 'Battle';
    const kind = this.dungeon ? `Dungeon floor ${this.dungeon.floor}/${this.dungeon.of}${b.nodeType === 'elite' ? ' (guardian)' : ''}` : base;
    const sq = b.sideQuest ? `<span class="dim small">Side quest: ${esc(sideQuestText(b.sideQuest))} (${esc(sideReward(b.sideQuest))})</span>` : '';
    this.els.header.innerHTML = `
      <div class="bh-world"><b>${esc(w.name)}</b><span class="dim small">${esc(kind)}${b.forceName ? ` · vs ${esc(b.forceName)}` : ''}</span></div>
      <div class="bh-obj"><span class="dim small">Objective</span><b>${esc(objectiveText(b.objective))}${progress}</b>${sq}</div>
      <div class="bh-turn"><span class="dim small">Turn ${b.turn}</span><b class="phase ${this.phaseCls}">${this.phaseLabel} Phase</b></div>
      <div class="bh-count"><span class="dim small">Enemies</span><b>${b.fog || b.units.some((u) => u.hidden) ? `${b.units.filter((u) => u.team === 'enemy' && isSeen(b, u)).length} seen` : enemies}</b></div>
      ${b.weather ? `<div class="weather"><span class="dim small">Weather</span><b>${b.weather.kind === 'rain' ? '🌧 Rain' : '🌪 Sandstorm'} (${b.weather.turns})</b></div>` : ''}
      ${b.fog ? '<div class="weather"><span class="dim small">Visibility</span><b>🌫 Fog</b></div>' : ''}
      ${b.wind ? `<div class="weather" title="Ships sail faster with the wind (+2 MOV) and slower against it (−2)."><span class="dim small">Wind</span><b>${esc(windLabel(b.wind))}</b></div>` : ''}
      ${b.night && b.naval ? '<div class="weather"><span class="dim small">Time</span><b>☾ Night</b></div>' : ''}
      ${b.wild ? `<div class="weather" title="The army's shared Energy Cell powers Zonai Devices and vehicles."><span class="dim small">Energy</span><b>⚡${b.wild.energy}/${b.wild.energyMax}</b></div>${b.wild.bloodMoon ? '<div class="weather"><span class="dim small">Sky</span><b class="bad">🌕 Blood Moon</b></div>' : ''}` : ''}
      ${b.ph?.hourglass ? `<div class="weather" title="The Phantom Hourglass: the army's shared time energy (Time Freeze 5, Frozen Battlefield 15, Temporal Escape 8, Sacred Opening 5). It refills between battles.${b.ph.temple ? ' In the Temple it drains each turn anyone stands outside a Sacred Safe Zone; once empty, the Temple drains your life.' : ''}"><span class="dim small">Hourglass</span><b>${hourglassLabel(b)}</b></div>` : ''}
      ${b.sp?.rail ? `<div class="weather" title="Trains run only on rail spaces. Throw a Railway Switch to open or close the junction; repair Broken Track; stations repair trains and let passengers on and off."><span class="dim small">Line</span><b>🚂 Junction ${b.sp.junctionsOpen ? 'open' : 'closed'}</b></div>` : ''}
      ${b.sp?.tower ? '<div class="weather" title="The Tower of Spirits: Phantoms patrol and can\'t enter Safe Zones; Tears of Light make weapons sacred. No life drain here."><span class="dim small">Tower</span><b>🗼 Floor ' + (b.sp.towerFloor ?? 1) + '</b></div>' : ''}
      ${b.ph && b.ph.alarm > 0 ? '<div class="weather"><span class="dim small">Phantoms</span><b class="bad">🚨 Alarm</b></div>' : ''}
      ${b.lg?.world ? `<div class="weather" title="Portals (and the Magic Mirror) move the whole field between the worlds. Without a Moon Pearl, the Dark World makes you a rabbit."><span class="dim small">World</span><b>${b.lg.world === 'dark' ? '☾ Dark World' : '☀ Light World'}</b></div>` : ''}
      ${b.lg?.season ? `<div class="weather" title="The Rod of Seasons (from a Tree Stump) and Din change the season for both armies."><span class="dim small">Season</span><b>${({ spring: '🌸 Spring', summer: '☀ Summer', autumn: '🍂 Autumn', winter: '❄ Winter' } as const)[b.lg.season]}</b></div>` : ''}
      ${b.lg?.era ? `<div class="weather" title="The Harp of Ages and the Time Portals move the field between past and present. What you change in the past stays changed."><span class="dim small">Era</span><b>${b.lg.era === 'past' ? '⌛ The Past' : '⏳ The Present'}${b.lg.echoes ? ' · portals awake' : ''}</b></div>` : ''}
      ${b.lg && Object.values(b.lg.seeds).some((n) => n > 0) && b.units.some((u) => u.team === 'player' && u.weapons.some((w) => WEAPONS[w]?.type === 'sling')) ? `<div class="weather" title="Mystical seeds in the satchel (ammunition): Ember · Scent · Pegasus · Gale · Mystery"><span class="dim small">Seeds</span><b>${b.lg.seeds.ember}·${b.lg.seeds.scent}·${b.lg.seeds.pegasus}·${b.lg.seeds.gale}·${b.lg.seeds.mystery}</b></div>` : ''}`;
  }

  private posStyle(el: HTMLElement, x: number, y: number) {
    el.style.setProperty('--x', String(x));
    el.style.setProperty('--y', String(y));
  }

  private renderUnits() {
    const alive = new Set(this.b.units.map((u) => u.uid));
    for (const [uid, el] of this.unitEls) {
      if (!alive.has(uid)) { el.remove(); this.unitEls.delete(uid); }
    }
    for (const u of this.b.units) {
      let el = this.unitEls.get(u.uid);
      if (!el) {
        el = document.createElement('div');
        el.className = 'unit';
        this.els.units.appendChild(el);
        this.unitEls.set(u.uid, el);
      }
      // Micro units share tiles: small tokens in the tile's corners.
      const micro = isMicro(u);
      const slot = micro ? microSlot(this.b, u) : 0;
      this.posStyle(el, u.x + (micro ? (slot % 2) * 0.5 : 0), u.y + (micro ? Math.floor(slot / 2) * 0.5 : 0));
      el.style.setProperty('--s', micro ? '0.5' : String(u.size));
      // Tri Force Heroes: Totem riders sit above their base (folded into the Totem art when it's the three heroes).
      const tv = tfView(this.b, u);
      if (tv) this.posStyle(el, u.x, u.y + tv.dy);
      el.classList.toggle('tf-rider', !!tv);
      el.classList.toggle('tf-folded', !!tv?.folded);
      el.classList.toggle('micro', micro);
      el.classList.toggle('riding', !!u.mcRide);
      el.classList.toggle('acted', u.team === 'player' && u.acted && this.b.phase === 'player');
      el.classList.toggle('selected', this.sel === u);
      el.classList.toggle('enemy', u.team === 'enemy');
      el.classList.toggle('ally', !!u.npc);
      el.classList.toggle('captive', !!u.captive);
      el.classList.toggle('smLight', u.smPuppet === 'light');
      el.classList.toggle('smDark', u.smPuppet === 'dark' || !!u.smShadow);
      el.classList.toggle('unseen', !isSeen(this.b, u));
      el.classList.toggle('big', u.size > 1);
      el.innerHTML = `<div class="u-body">${token(u, Math.round(this.tile * (micro ? 0.42 : tv ? tv.scale * 0.78 : u.size * (u.size > 1 ? 0.86 : 0.78))))}</div>${hpBar(u.hp, u.stats.hp)}${u.statuses.length ? `<i class="stun-mark">${u.statuses.map((st) => STATUS_INFO[st.kind].icon).join('')}</i>` : ''}${isMounted(u) && !CLASSES_MOUNTED(u) ? '<i class="mount-mark">🐎</i>' : ''}${u.vip ? '<i class="vip-mark">VIP</i>' : u.captive ? '<i class="vip-mark">⛓</i>' : ''}${u.cargo?.length ? `<i class="vip-mark" title="${esc(u.cargo.map((p) => p.name).join(', '))}">⛵${u.cargo.length}</i>` : ''}${u.damaged && Object.keys(u.damaged).length ? '<i class="mount-mark" title="Damaged">🔧</i>' : ''}`;
      el.classList.toggle('barrier', u.buffs.some((x) => x.barrier));
    }
  }

  private setHpBar(uid: string, hp: number, max: number) {
    const bar = this.unitEls.get(uid)?.querySelector('.hpbar');
    if (bar) bar.outerHTML = hpBar(hp, max);
  }

  /** Footprint tiles the unit can move over, and tiles it could attack/heal. */
  private threatTiles(u: Unit, moves?: Moves, staff = false): { move: Set<number>; hit: Set<number> } {
    const m = moves ?? computeMoves(this.b, u, u.ai === 'stationary' ? 0 : undefined);
    const range = staff
      ? (() => { const ws = healWeapons(u, 1).concat(healWeapons(u, 2), healWeapons(u, 3), healWeapons(u, 4)); return ws.length ? { min: 1, max: Math.max(...ws.map((w) => w.maxRange)) } : null; })()
      : maxAttackRange(u);
    const move = new Set<number>();
    const hit = new Set<number>();
    for (const k of m.reach.keys()) {
      const p = posOf(this.b, k);
      for (const f of footprint(p.x, p.y, u.size)) move.add(keyOf(this.b, f.x, f.y));
      if (range) for (const t of tilesInRange(this.b, p, range.min, range.max, u.size)) hit.add(keyOf(this.b, t.x, t.y));
    }
    for (const k of move) hit.delete(k);
    return { move, hit };
  }

  /** Reachable anchor whose footprint covers the tile (cheapest first). */
  private anchorFor(p: Pos): number | null {
    if (!this.sel || !this.moves) return null;
    let best: number | null = null;
    let bestCost = Infinity;
    for (const [k, info] of this.moves.reach) {
      const a = posOf(this.b, k);
      if (p.x >= a.x && p.y >= a.y && p.x < a.x + this.sel.size && p.y < a.y + this.sel.size && info.cost < bestCost) {
        best = k;
        bestCost = info.cost;
      }
    }
    return best;
  }

  private renderOverlay() {
    const { b } = this;
    if (b.tiles.join() !== this.tileSig) { this.buildTiles(); this.layout(); }
    const cls: string[][] = b.tiles.map(() => []);
    const add = (k: number, c: string) => cls[k].push(c);

    const objCls = { seize: 'obj-seize', defend: 'obj-defend', escape: 'obj-exit', escort: 'obj-exit', capture: 'obj-cap' }[b.objective.type as string];
    const seen = visibleTiles(b);
    if (seen) b.tiles.forEach((_, k) => { if (!seen.has(k)) add(k, 'fog'); });
    for (const f of b.fires ?? []) add(keyOf(b, f.x, f.y), 'fire');
    for (const d of b.dropped ?? []) add(keyOf(b, d.x, d.y), 'dropped');
    for (const sp of b.sprouts ?? []) add(keyOf(b, sp.x, sp.y), 'sprout');
    for (const t of b.traps ?? []) if (!t.hidden) add(keyOf(b, t.x, t.y), 'trap');
    if (b.units.some((u) => u.team === 'player' && u.skills.includes('graveyardShift'))) for (const d of b.digSpots ?? []) add(keyOf(b, d.x, d.y), 'digspot');
    if (objCls) for (const t of b.objective.tiles ?? []) add(keyOf(b, t.x, t.y), objCls);
    if (this.showDanger) {
      for (const e of b.units.filter((u) => u.team === 'enemy' && isSeen(b, u))) {
        const t = this.threatTiles(e);
        for (const k of [...t.move, ...t.hit]) add(k, 'danger');
      }
    }
    for (const uid of this.inspect) {
      const e = b.units.find((u) => u.uid === uid);
      if (!e) { this.inspect.delete(uid); continue; }
      const t = this.threatTiles(e);
      for (const k of t.move) add(k, 'emv');
      for (const k of t.hit) add(k, 'eatk');
    }
    if ((this.mode === 'select' || this.mode === 'canto') && this.sel && this.moves) {
      const staffOnly = !maxAttackRange(this.sel);
      const t = this.mode === 'canto' ? { move: this.threatTiles(this.sel, this.moves).move, hit: new Set<number>() } : this.threatTiles(this.sel, this.moves, staffOnly);
      for (const k of t.move) add(k, 'mv');
      for (const k of t.hit) add(k, staffOnly ? 'hl' : 'atk');
      if (this.hover) {
        const a = this.anchorFor(this.hover);
        if (a !== null) {
          for (const p of this.moves.path(a)) add(keyOf(b, p.x, p.y), 'path');
          const ap = posOf(b, a);
          for (const f of footprint(ap.x, ap.y, this.sel.size)) add(keyOf(b, f.x, f.y), 'ghost');
        }
      }
    }
    if ((this.mode === 'attack' || this.mode === 'heal') && this.sel) {
      for (const t of this.validTargets()) for (const f of footprint(t.x, t.y, t.size)) add(keyOf(b, f.x, f.y), this.mode === 'attack' ? 'tgt' : 'tgt hl');
      if (this.pending) for (const f of footprint(this.pending.x, this.pending.y, this.pending.size)) add(keyOf(b, f.x, f.y), 'pending');
    }
    if (this.mode === 'itemTarget' && this.sel && this.itemIndex !== null) {
      const def = ITEMS[this.sel.pack[this.itemIndex]?.id];
      if (def) {
        const tiles = targetTiles(b, this.sel, def);
        for (const t of tiles) add(keyOf(b, t.x, t.y), def.kind === 'stun' ? 'hl' : 'atk');
        if (this.hover && tiles.some((t) => t.x === this.hover!.x && t.y === this.hover!.y)) {
          for (const t of tilesInRange(b, this.hover, 0, def.radius ?? 0)) add(keyOf(b, t.x, t.y), 'pending');
        }
      }
    }
    if (this.mode === 'orderTarget' && this.orderId) {
      for (const t of orderTargets(b, this.orderId)) if (t.x >= 0) for (const f of footprint(t.x, t.y, t.size)) add(keyOf(b, f.x, f.y), ORDERS[this.orderId].target === 'enemy' ? 'tgt' : 'tgt hl');
    }
    if (this.mode === 'abilityTarget' && this.sel && this.abilityId) {
      for (const t of abilityTargets(b, this.sel, ABILITIES[this.abilityId])) for (const f of footprint(t.x, t.y, t.size)) add(keyOf(b, f.x, f.y), 'tgt hl');
    }
    if (this.mode === 'abilityTile' && this.sel && this.abilityId) {
      for (const t of abilityTiles(b, this.sel, ABILITIES[this.abilityId])) add(keyOf(b, t.x, t.y), 'area');
      if (this.hover) add(keyOf(b, this.hover.x, this.hover.y), 'pending');
    }
    if (this.mode === 'magic' && this.sel && this.abilityId) {
      const r = abilityRadius(ABILITIES[this.abilityId]);
      if (r) for (const t of tilesInRange(b, this.sel, 1, r, this.sel.size)) add(keyOf(b, t.x, t.y), ABILITIES[this.abilityId].id === 'dinsFire' ? 'atk' : 'area');
    }
    if (this.sel?.faroreMark && (this.mode === 'magic' || this.mode === 'action')) add(keyOf(b, this.sel.faroreMark.x, this.sel.faroreMark.y), 'pending');
    if (this.sel) for (const f of footprint(this.sel.x, this.sel.y, this.sel.size)) add(keyOf(b, f.x, f.y), 'sel');
    if (this.hover) add(keyOf(b, this.hover.x, this.hover.y), 'hov');

    this.tileEls.forEach((el, i) => {
      const base = el.className.split(' ').filter((c) => c === 'tile' || c.startsWith('t-') || c === 'odd' || c === 'tx' || c === 'tint' || c === 'rot' || c === 'ob');
      el.className = [...base, ...cls[i].join(' ').split(' ').filter(Boolean)].join(' ');
    });
  }

  private renderPanel() {
    const { b } = this;
    let html = '';
    if (this.mode === 'attack' && this.sel && this.pending) {
      html = this.forecastHtml(forecast(b, this.sel, this.sel, this.pending, this.weaponChoice ?? undefined, this.arrowChoice ?? undefined));
    } else if (this.mode === 'heal' && this.sel && this.pending) {
      html = this.healHtml(this.sel, this.pending);
    } else if (this.mode === 'orders' || this.mode === 'orderTarget') {
      html = this.ordersHtml();
    } else if ((this.mode === 'items' || this.mode === 'itemTarget') && this.sel) {
      html = this.itemsHtml(this.sel);
    } else if ((this.mode === 'magic' || this.mode === 'abilityTarget' || this.mode === 'abilityTile') && this.sel) {
      html = this.magicHtml(this.sel);
    } else {
      const here = this.hover ? unitsAt(b, this.hover.x, this.hover.y) : [];
      const u = (this.hover ? unitAt(b, this.hover.x, this.hover.y) ?? here[0] : undefined) ?? this.sel ?? undefined;
      const micros = here.filter((x) => isMicro(x) && x !== u && isSeen(b, x));
      const tfs = u ? tfStatus(b, u) : null;
      const hws = u ? hwStatus(b, u) : null;
      const cds = u ? cdStatus(b, u) : null;
      const gds = u ? gdStatus(b, u) : null;
      const tgs = u ? tgStatus(b, u) : null;
      const sms = u ? smStatus(b, u) : null;
      html = u ? unitDetails(u) + (eoUnitNote(this.b, u) ? `<div class="dim small">✨ ${esc(eoUnitNote(this.b, u)!)}</div>` : '') + (tfs ? `<div class="dim small">🗼 ${esc(tfs)}${here.length > 1 ? ' — tap again to cycle' : ''}</div>` : '') + (hws ? `<div class="dim small">⚔ ${esc(hws)}</div>` : '') + (cds ? `<div class="dim small">🪔 ${esc(cds)}</div>` : '') + (gds ? `<div class="dim small">🔺 ${esc(gds)}</div>` : '') + (tgs ? `<div class="dim small">🎈 ${esc(tgs)}</div>` : '') + (sms ? `<div class="dim small">💥 ${esc(sms)}</div>` : '') + (micros.length ? `<div class="dim small">🍀 Micro units here: ${micros.map((x) => `<b class="${x.team}">${esc(x.name)}</b>${x.mcRide ? ' (riding)' : ''}`).join(', ')} — tap again to cycle</div>` : '') : `<div class="dim small help">
        <p><b>Tap a unit</b> to select it. Blue shows where it can move; red shows what it can hit.</p>
        <p>Tap an <b>enemy</b> to see its threat range. Swords beat axes, axes beat lances, lances beat swords.</p>
        <p>Large units fill several squares. Lava burns anyone but Gorons and fliers.</p>
        <p class="kbd">Esc cancel · E end turn · A auto · D danger zone</p></div>`;
    }
    if (this.hover) {
      const t = terrainAt(b, this.hover.x, this.hover.y);
      const tb = TERRAIN_BONUS[t];
      const note = t === 'wall' ? 'Impassable'
        : t === 'water' ? `Only ${b.naval ? 'ships, ' : ''}fliers and swimmers can enter`
        : t === 'lava' ? 'Burns 20% max HP per turn (Gorons and fliers are immune)'
        : WW_TERRAIN_NOTES[t] ?? `Avoid +${tb.avoid} · Def +${tb.def}${tb.heal ? ` · Heals ${tb.heal}%` : ''}`;
      html += `<div class="terrain-info"><b>${esc(terrainLook(b.world, t).name)}</b> <span class="dim small">${note}</span></div>`;
    }
    this.els.panel.innerHTML = html;
  }

  private forecastHtml(fc: Forecast): string {
    const a = this.b.units.find((u) => u.uid === fc.attacker.uid)!;
    const d = this.b.units.find((u) => u.uid === fc.defender.uid)!;
    const options = attackWeapons(a, fc.distance);
    const side = (u: Unit, s: Forecast['attacker'], other: Unit) => {
      const after = Math.max(0, other.hp - (s.canAttack ? s.dmg * s.attacks : 0));
      const wName = (weaponDef(s.weaponId)?.name ?? u.weapons.map((id) => weaponDef(id)?.name).find(Boolean) ?? 'Unarmed') + (s.arrowId ? ` + ${ABILITIES[s.arrowId].name}` : '');
      return `
      <div class="fc-side ${u.team}">
        <div class="fc-who">${token(u, 34)}<div><b>${esc(u.name)}</b><div class="dim small">${esc(wName)}${
          s.triangle === 1 ? ' <span class="up">▲</span>' : s.triangle === -1 ? ' <span class="down">▼</span>' : ''}${s.effective ? ' <span class="up">×2</span>' : ''}</div></div></div>
        <div class="fc-hp">HP ${u.hp}</div>
        ${s.canAttack ? `
          <div class="fc-row"><span>Dmg</span><b>${s.dmg}${s.attacks > 1 ? ` ×${s.attacks}` : ''}</b></div>
          <div class="fc-row"><span>Hit</span><b>${s.hit}%</b></div>
          <div class="fc-row"><span>Crit</span><b>${s.crit}%</b></div>
          ${s.block ? `<div class="fc-row dim small"><span>Foe blocks</span><b>${s.block}%</b></div>` : ''}
          <div class="fc-row dim small"><span>Foe HP after</span><b>${after}${after === 0 ? ' ☠' : ''}</b></div>`
        : '<div class="fc-none">Cannot counter</div>'}
      </div>`;
    };
    const arrows = attackMods(a, weaponDef(fc.attacker.weaponId), this.b);
    const switcher = (options.length > 1
      ? `<div class="weapon-switch">${options.map((w) => `<button class="btn small ${w.id === fc.attacker.weaponId ? 'on' : ''}" data-act="weapon" data-w="${w.id}">${esc(w.name)}</button>`).join('')}</div>` : '')
      + (arrows.length
        ? `<div class="weapon-switch"><button class="btn small ${!fc.attacker.arrowId ? 'on' : ''}" data-act="arrow" data-a="">Normal</button>${arrows.map((ar) => `<button class="btn small ${ar.id === fc.attacker.arrowId ? 'on' : ''}" data-act="arrow" data-a="${ar.id}" title="${esc(ar.desc)}">${esc(ar.name)} (${ar.sta ? `${ar.sta} STA` : `${ar.mp} MP`})</button>`).join('')}</div>` : '');
    return `<div class="forecast"><div class="fc-title">Combat Forecast</div>${switcher}<div class="fc-cols">${side(a, fc.attacker, d)}${side(d, fc.defender, a)}</div>
      <button class="btn primary wide" data-act="confirm">Attack ${esc(d.name)}</button></div>`;
  }

  private ordersHtml(): string {
    const { b } = this;
    if (this.mode === 'orderTarget' && this.orderId === 'reinforce') {
      return `<div class="forecast"><div class="fc-title">Reinforce: choose a unit</div><div class="item-list">${(b.reserves ?? []).map((u) => `
        <button class="item-row" data-act="ordertarget" data-uid="${u.uid}"><b>${token(u, 24)} ${esc(u.name)}</b><span class="dim small">${levelLabel(u)} · HP ${u.hp}/${u.stats.hp}</span></button>`).join('')}</div></div>`;
    }
    const rows = (b.orders ?? []).map((id) => {
      const d = ORDERS[id];
      const why = orderUnusable(b, id);
      return `<button class="item-row ${this.orderId === id ? 'on' : ''}" data-act="order" data-id="${id}" ${why ? 'disabled' : ''}>
        <b>⚑ ${esc(d.name)} <span class="dim">${d.cp} CP</span></b><span class="dim small">${esc(d.desc)}${why ? ` <i>(${esc(why)})</i>` : ''}</span></button>`;
    }).join('');
    const hint = this.mode === 'orderTarget' ? `<p class="small">Tap a highlighted ${ORDERS[this.orderId!].target === 'enemy' ? 'enemy' : 'ally'}.</p>` : '';
    return `<div class="forecast"><div class="fc-title">Orders · ${b.cp ?? 0}/${b.cpMax ?? 0} CP · Morale ${b.morale ?? 50}</div>${hint}<div class="item-list">${rows}</div></div>`;
  }

  private async giveOrder(id: OrderId, targetUid?: string) {
    const text = issueOrder(this.b, id, targetUid);
    if (!text) return;
    this.addLog(`⚑ <b>${esc(ORDERS[id].name)}</b>: ${esc(text)}`);
    await this.banner(ORDERS[id].name, 'player');
    this.mode = 'idle';
    this.orderId = null;
    this.save();
    this.renderAll();
  }

  private magicHtml(u: Unit): string {
    const defs = menuAbilities(u);
    const rows = defs.map((d) => {
      const why = unusableReason(this.b, u, d);
      const on = this.abilityId === d.id;
      const label = d.id === 'faroresWind' && u.faroreMark ? "Farore's Wind (return)" : d.name;
      return `<button class="item-row ${on ? 'on' : ''}" data-act="cast" data-id="${d.id}" ${why ? 'disabled' : ''}>
        <b>${ABILITY_ICONS[d.kind]} ${esc(label)} <span class="dim">${costLabel(u, d)}</span></b>
        <span class="dim small">${esc(d.desc)}${why ? ` <i>(${esc(why)})</i>` : ''}</span></button>`;
    }).join('');
    const hint = this.mode === 'abilityTarget' ? '<p class="small">Tap a highlighted ally.</p>'
      : this.mode === 'abilityTile' ? '<p class="small">Tap a highlighted square.</p>'
      : this.abilityId ? '<p class="small">Tap the highlighted spell again to cast it.</p>' : '';
    return `<div class="forecast"><div class="fc-title">Abilities · MP ${u.mp}/${u.stats.mp} · STA ${u.sta}/${u.stats.sta}</div>${hint}<div class="item-list">${rows}</div></div>`;
  }

  private itemsHtml(u: Unit): string {
    const rows = u.pack.map((p, i) => {
      const def = ITEMS[p.id];
      const usable = canUseHere(this.b, u, i);
      const on = this.mode === 'itemTarget' && this.itemIndex === i;
      return `<button class="item-row ${on ? 'on' : ''}" data-act="useitem" data-i="${i}" ${usable ? '' : 'disabled'}>
        <b>${esc(def?.name ?? p.id)}${p.uses > 1 ? ` ×${p.uses}` : ''}</b><span class="dim small">${esc(def?.desc ?? '')}${
          def?.kind === 'fairy' ? '' : !usable ? (canUse(u, i) ? ' (can’t use it here)' : def?.kind === 'cure' ? ' (nothing to cure)' : ' (not needed right now)') : ''}</span></button>`;
    }).join('');
    const hint = this.mode === 'itemTarget' ? '<p class="small">Tap a highlighted square to throw it. The blast area is shown in gold.</p>' : '';
    return `<div class="forecast"><div class="fc-title">Pack</div>${hint}<div class="item-list">${rows}</div></div>`;
  }

  private healHtml(healer: Unit, t: Unit): string {
    const staff = healWeapons(healer, unitDist(healer, t))[0];
    const amt = staff ? Math.min(healAmount(this.b, healer, staff), t.stats.hp - t.hp) : 0;
    return `<div class="forecast"><div class="fc-title">Heal</div>
      <div class="fc-who">${token(t, 34)}<div><b>${esc(t.name)}</b><div class="dim small">HP ${t.hp} → ${t.hp + amt} / ${t.stats.hp}</div></div></div>
      ${staff ? `<div class="small">${weaponLine(staff)}</div>` : ''}
      <button class="btn primary wide" data-act="confirm">Heal ${esc(t.name)} (+${amt})</button></div>`;
  }

  private renderActions() {
    const m = this.mode;
    let html = '';
    if (m === 'idle') {
      const ready = this.b.units.filter((u) => u.team === 'player' && !u.npc && !u.acted).length;
      html = `<button class="btn primary" data-act="end">End Turn <span class="dim">(${ready} ready)</span></button>
        <button class="btn ${this.auto ? 'on' : ''}" data-act="auto" title="Your units act on their own every turn until you switch it off">▶ Auto</button>
        ${this.b.orders?.length ? `<button class="btn" data-act="orders">⚑ Orders <span class="dim">${this.b.cp ?? 0}/${this.b.cpMax ?? 0} CP</span></button>` : ''}
        ${(() => { const f = fsStatus(this.b); return f ? `<span class="fs-force small" title="Force Power (shared by the army, reset every battle). Next: ${esc(f.next)}">💎 Force <b>${f.force}</b>${f.formation ? ` · ${esc(f.formation)}` : ''} <span class="dim">${this.b.cp ?? 0} CP</span></span>` : ''; })()}
        <button class="btn ${this.showDanger ? 'on' : ''}" data-act="danger">Danger Zone</button>
        <button class="btn small" data-act="anims" title="Battle animations">🎬 ${animationsEnabled() ? 'On' : 'Off'}</button>
        <button class="btn small" data-act="mute" title="Sound">${audioSettings().muted ? '🔇' : '🔊'}</button>`;
    } else if (m === 'busy' && this.auto) {
      html = `<button class="btn on" data-act="auto" title="Stop after the unit that is acting now">⏸ Stop Auto</button><span class="dim small">Auto battle: your units are acting on their own.</span>`;
    } else if (m === 'select') {
      const sel = this.sel;
      const mountBtn = sel && mountOf(sel) && canRide(sel)
        ? (() => { const why = mountToggleBlocked(this.b, sel); return `<button class="btn" data-act="mount" ${why ? `disabled title="${esc(why)}"` : ''}>🐎 ${sel.mounted === false ? 'Mount' : 'Dismount'}</button>`; })() : '';
      const riders = this.b.units.filter((r) => sel && r.mcRide?.host === sel.uid && r.team === 'player' && !r.acted && !r.npc);
      const riderBtns = this.mode === 'select' ? riders.map((r) => `<button class="btn small" data-act="pickRider" data-uid="${r.uid}">🍀 ${esc(r.name)} instead</button>`).join('') : '';
      html = `<button class="btn" data-act="cancel">Cancel</button>${mountBtn}${riderBtns}<span class="dim small">Choose a destination, or tap the unit to stay put.${riders.length ? ` ${esc(riders.map((r) => r.name).join(', '))} ride${riders.length === 1 ? 's' : ''} along.` : ''}</span>`;
    } else if (m === 'action' && this.sel) {
      html = `
        ${this.attackTargets(this.sel).length ? '<button class="btn primary" data-act="attack">Attack</button>' : ''}
        ${this.healTargets(this.sel).length ? '<button class="btn primary" data-act="heal">Heal</button>' : ''}
        ${menuAbilities(this.sel).some((d) => d.implemented) ? `<button class="btn" data-act="magic" ${castableAbilities(this.b, this.sel).filter((d) => !d.contextual).length ? '' : 'disabled'}>Abilities</button>` : ''}
        ${adjacentCaptives(this.b, this.sel).length ? '<button class="btn primary" data-act="free">Free Prisoner</button>' : ''}
        ${knownAbilities(this.sel).filter((d) => d.contextual && !unusableReason(this.b, this.sel!, d)).map((d) => `<button class="btn" data-act="cast" data-id="${d.id}" title="${esc(d.desc)}">${d.icon ?? ''} ${esc(d.id === 'disembark' && this.sel!.cargo?.[0] ? `Disembark ${this.sel!.cargo[0].name}` : d.name)}</button>`).join('')}
        ${adjacentMailboxes(this.b, this.sel).length ? '<button class="btn" data-act="mail">📬 Check Mailbox</button>' : ''}
        ${this.sel.pack.some((_, i) => canUseHere(this.b, this.sel!, i)) ? '<button class="btn" data-act="items">Item</button>' : ''}
        <button class="btn" data-act="wait">Wait</button>
        <button class="btn" data-act="undo">Undo Move</button>`;
    } else if (m === 'attack' || m === 'heal') {
      html = `<button class="btn" data-act="back">Back</button><span class="dim small">Pick a ${m === 'attack' ? 'target' : 'wounded ally'}.</span>`;
    } else if (m === 'magic' || m === 'abilityTarget' || m === 'abilityTile') {
      html = `<button class="btn" data-act="back">Back</button><span class="dim small">Using an ability ends this unit's turn.</span>`;
    } else if (m === 'items' || m === 'itemTarget') {
      html = `<button class="btn" data-act="back">Back</button><span class="dim small">${m === 'items' ? 'Choose an item. Using one ends this unit\'s turn.' : 'Choose where to throw it.'}</span>`;
    } else if (m === 'canto') {
      html = `<button class="btn primary" data-act="stay">Stay</button><span class="dim small">${this.sel && hasEffect(this.sel, 'canto') && !this.sel.skills.includes('vanishingAct') ? 'Epona: use your leftover movement.' : 'Vanishing Act: move up to 3 more spaces.'}</span>`;
    } else if (m === 'orders' || m === 'orderTarget') {
      html = `<button class="btn" data-act="back">Back</button><span class="dim small">${m === 'orders' ? 'Orders don’t use up anyone’s turn.' : 'Pick a target for the order.'}</span>`;
    } else if (m === 'busy') {
      html = `<span class="dim small">${this.b.phase === 'enemy' ? 'Enemy is moving…' : '…'}</span>`;
    }
    this.els.actions.innerHTML = html;
  }

  private renderLog() {
    this.els.logEl.innerHTML = this.log.slice(-6).map((l) => `<div>${l}</div>`).join('');
    this.els.logEl.scrollTop = this.els.logEl.scrollHeight;
  }

  private addLog(line: string) {
    this.log.push(line);
    this.renderLog();
  }

  // ───────────────────────── Input ─────────────────────────

  private bind() {
    // Drag to pan large maps (mouse); touch scrolls natively.
    const wrap = this.els.wrap;
    let drag: { x: number; y: number; sl: number; st: number; moved: boolean } | null = null;
    wrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop, moved: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      drag.moved = true;
      wrap.classList.add('dragging');
      wrap.scrollLeft = drag.sl - dx;
      wrap.scrollTop = drag.st - dy;
    });
    window.addEventListener('pointerup', () => {
      if (drag?.moved) { this.suppressClick = true; setTimeout(() => (this.suppressClick = false), 0); }
      drag = null;
      wrap.classList.remove('dragging');
    });

    const tileFrom = (e: Event): Pos | null => {
      const el = (e.target as HTMLElement).closest('.tile') as HTMLElement | null;
      return el ? { x: Number(el.dataset.x), y: Number(el.dataset.y) } : null;
    };
    // The tile under a screen point (robust to layout shifting between press and release).
    const tileAtPoint = (x: number, y: number): Pos | null => {
      for (const el of document.elementsFromPoint(x, y)) {
        const t = (el as HTMLElement).closest?.('.tile') as HTMLElement | null;
        if (t && this.els.tiles.contains(t)) return { x: Number(t.dataset.x), y: Number(t.dataset.y) };
      }
      return null;
    };
    this.els.tiles.addEventListener('pointermove', (e) => {
      // Touch: no hover previews while the finger is down (they re-layout the panel mid-tap).
      if (e.pointerType !== 'mouse') return;
      const p = tileFrom(e);
      if (!p || (this.hover && p.x === this.hover.x && p.y === this.hover.y)) return;
      this.hover = p;
      this.renderOverlay();
      this.renderPanel();
    });
    this.els.tiles.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.hover = null;
      this.renderOverlay();
      this.renderPanel();
    });
    // Taps are handled on release, using where the press started: a tap counts even if the
    // finger wobbles a little or the page re-lays out between press and release.
    let press: { id: number; x: number; y: number; tile: Pos | null } | null = null;
    this.els.tiles.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return; // touch taps: see touchstart/touchend below
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, tile: tileFrom(e) ?? tileAtPoint(e.clientX, e.clientY) };
    });
    this.els.tiles.addEventListener('pointercancel', () => { press = null; });
    window.addEventListener('pointerup', (e) => {
      const pr = press;
      press = null;
      if (!pr || pr.id !== e.pointerId || this.suppressClick) return;
      if (Math.abs(e.clientX - pr.x) + Math.abs(e.clientY - pr.y) > 24) return; // that was a drag
      const p = pr.tile ?? tileAtPoint(e.clientX, e.clientY);
      if (!p) return;
      void this.clickTile(p);
    });
    // Touch: a small wobble makes the browser start a scroll and cancel the pointer events,
    // but touchend still arrives. Count it as a tap if the finger stayed within ~12px.
    let touch: { x: number; y: number; tile: Pos | null; at: number } | null = null;
    this.els.tiles.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { touch = null; return; }
      const t = e.touches[0];
      touch = { x: t.clientX, y: t.clientY, tile: tileAtPoint(t.clientX, t.clientY), at: Date.now() };
    }, { passive: true });
    this.els.tiles.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (touch && t && Math.abs(t.clientX - touch.x) + Math.abs(t.clientY - touch.y) > 14) touch = null; // a real scroll
    }, { passive: true });
    this.els.tiles.addEventListener('touchend', (e) => {
      const tc = touch;
      touch = null;
      if (!tc?.tile) return;
      const t = e.changedTouches[0];
      if (t && Math.abs(t.clientX - tc.x) + Math.abs(t.clientY - tc.y) > 14) return;
      if (Date.now() - tc.at > 900) return; // a long press, not a tap
      e.preventDefault(); // no emulated mouse click afterwards
      void this.clickTile(tc.tile);
    });
    this.els.tiles.addEventListener('contextmenu', (e) => { e.preventDefault(); this.cancel(); });
    this.root.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (btn) void this.action(btn.dataset.act!, btn);
    });
  }

  private handleKey(e: KeyboardEvent) {
    if (document.querySelector('.modal-backdrop')) return;
    if (e.key === 'Escape') this.cancel();
    else if ((e.key === 'e' || e.key === 'E') && this.mode === 'idle') void this.action('end');
    else if ((e.key === 'a' || e.key === 'A') && this.mode !== 'over') void this.action('auto');
    else if (e.key === 'd' || e.key === 'D') void this.action('danger');
  }

  private cancel() {
    switch (this.mode) {
      case 'select': this.deselect(); break;
      case 'action': void this.action('undo'); break;
      case 'attack': case 'heal': case 'items': case 'itemTarget': case 'magic': case 'abilityTarget': case 'abilityTile': void this.action('back'); break;
      case 'idle': this.inspect.clear(); this.renderAll(); break;
    }
  }

  private deselect() {
    if (this.sel) sfx('cancel');
    this.sel = null;
    this.moves = null;
    this.origin = null;
    this.pending = null;
    this.weaponChoice = null;
    this.mode = 'idle';
    this.renderAll();
  }

  private selectUnit(u: Unit) {
    sfx('select');
    this.sel = u;
    this.origin = { x: u.x, y: u.y };
    this.moves = computeMoves(this.b, u);
    this.mode = 'select';
  }

  /** Ask which of the units sharing a tile to command. */
  private chooseUnit(units: Unit[], host?: Unit): Promise<Unit | undefined> {
    return new Promise((resolve) => {
      const label = (x: Unit) => {
        const riders = units.filter((r) => r.mcRide?.host === x.uid).map((r) => r.name);
        const note = x.mcRide ? ` · riding ${esc(units.find((h) => h.uid === x.mcRide!.host)?.name ?? '')}` : riders.length ? ` · carrying ${esc(riders.join(', '))}` : '';
        return `<button class="item-row" data-pick="${x.uid}"><b>${token(x, 28)} ${esc(x.name)}</b><span class="dim small">Lv ${x.level} · HP ${x.hp}/${x.stats.hp}${note}</span></button>`;
      };
      const ordered = host ? [host, ...units.filter((x) => x !== host)] : units;
      const m = modal(`<h3>Who moves?</h3><div class="dim small">These units share this space.</div><div class="item-list">${ordered.map(label).join('')}</div>
        <div class="center-text"><button class="btn" data-close>Cancel</button></div>`, { dismissable: true });
      let done = false;
      const finish = (v?: Unit) => { if (done) return; done = true; m.close(); resolve(v); };
      m.el.addEventListener('click', (e) => {
        const t = e.target as HTMLElement;
        const btn = t.closest('[data-pick]') as HTMLElement | null;
        if (btn) finish(units.find((x) => x.uid === btn.dataset.pick));
        else if (t === m.el || t.closest('[data-close]')) finish(undefined);
      });
    });
  }

  /** The unit a tap on this tile means: Micro units share tiles, so prefer the one the current mode can use. */
  private pickAt(p: Pos): Unit | undefined {
    const all = unitsAt(this.b, p.x, p.y);
    if (all.length <= 1) return all[0];
    const normal = all.find((x) => !isMicro(x));
    const micros = all.filter(isMicro);
    if (this.mode === 'attack' || this.mode === 'heal') {
      const ok = this.validTargets();
      const cands = all.filter((x) => ok.includes(x));
      if (this.pending && cands.includes(this.pending)) return this.pending;
      return cands[0] ?? normal;
    }
    if (this.mode === 'abilityTarget' && this.sel && this.abilityId) {
      const ok = abilityTargets(this.b, this.sel, ABILITIES[this.abilityId]);
      return all.find((x) => ok.includes(x)) ?? normal;
    }
    if (this.mode === 'orderTarget' && this.orderId) return all.find((x) => orderTargets(this.b, this.orderId!).includes(x)) ?? normal;
    // The selected unit's own tile means "stay here"; otherwise tapping a shared tile again (after
    // cancelling) cycles through the player's ready units on it.
    if ((this.mode === 'select' || this.mode === 'canto') && this.sel && all.includes(this.sel)) return this.sel;
    const ready = all.filter((x) => x.team === 'player' && !x.acted && !x.npc);
    if (ready.length && this.mode === 'idle') {
      const i = ready.findIndex((x) => x.uid === this.lastPick);
      const pick = ready[(i + 1) % ready.length];
      this.lastPick = pick.uid;
      return pick;
    }
    if (ready.length) return ready[0];
    return normal ?? micros[0];
  }

  private async clickTile(p: Pos) {
    const { b } = this;
    const u = this.pickAt(p);
    this.hover = p;

    if (this.mode === 'idle') {
      // Several of your units on one tile (Micro units share spaces): a Micro unit riding the big one
      // goes with it, so the big unit is the default; otherwise ask which one to command.
      const ready = unitsAt(b, p.x, p.y).filter((x) => x.team === 'player' && !x.acted && !x.npc);
      if (ready.length >= 2) {
        const host = ready.find((x) => !isMicro(x));
        const loose = ready.filter((x) => isMicro(x) && x.mcRide?.host !== host?.uid);
        const pick = host && !loose.length ? host : await this.chooseUnit(ready, host);
        if (pick) this.selectUnit(pick);
        this.renderAll();
        return;
      }
      if (u && u.team === 'player' && !u.acted && !u.npc) this.selectUnit(u);
      else if (u && u.team === 'enemy' && isSeen(b, u)) {
        if (this.inspect.has(u.uid)) this.inspect.delete(u.uid);
        else this.inspect.add(u.uid);
      }
      this.renderAll();
      return;
    }

    if ((this.mode === 'select' || this.mode === 'canto') && this.sel && this.moves) {
      const a = this.anchorFor(p);
      // A Micro unit can stop on occupied tiles (up to four Micro units share a space); normal units can
      // stop on tiles that hold only Micro units.
      const blocker = isMicro(this.sel) ? undefined : unitAt(b, p.x, p.y);
      if (a !== null && (!blocker || blocker === this.sel || this.mode === 'canto') && (!u || u === this.sel || isMicro(this.sel) || isMicro(u) || this.mode === 'canto')) {
        await this.walk(this.sel, this.moves.path(a));
        this.afterMove(this.sel);
        if (this.mode === 'canto') { await this.finishUnit(this.sel); return; }
        this.mode = 'action';
        this.renderAll();
        return;
      }
      if (this.mode === 'canto') return;
      // Tap an enemy directly: move to the best tile in range and preview.
      if (u && u.team === 'enemy' && isSeen(b, u)) {
        const from = this.bestTileToAttack(this.sel, u);
        if (from) {
          await this.walk(this.sel, this.moves.path(keyOf(b, from.x, from.y)));
          this.afterMove(this.sel);
          this.mode = 'attack';
          this.pending = u;
          this.weaponChoice = null;
          this.renderAll();
          return;
        }
      }
      if (u && u.team === 'player' && !u.npc && !u.acted && u !== this.sel) {
        this.selectUnit(u);
        this.renderAll();
        return;
      }
      this.deselect();
      return;
    }

    if (this.mode === 'abilityTile' && this.sel && this.abilityId) {
      if (abilityTiles(b, this.sel, ABILITIES[this.abilityId]).some((t) => t.x === p.x && t.y === p.y)) await this.doCast(this.sel, this.abilityId, undefined, p);
      return;
    }

    if (this.mode === 'orderTarget' && this.orderId) {
      if (u && orderTargets(b, this.orderId).includes(u)) await this.giveOrder(this.orderId, u.uid);
      return;
    }

    if (this.mode === 'abilityTarget' && this.sel && this.abilityId) {
      if (u && abilityTargets(b, this.sel, ABILITIES[this.abilityId]).includes(u)) await this.doCast(this.sel, this.abilityId, u.uid);
      return;
    }

    if (this.mode === 'itemTarget' && this.sel && this.itemIndex !== null) {
      const def = ITEMS[this.sel.pack[this.itemIndex]?.id];
      if (def && targetTiles(b, this.sel, def).some((t) => t.x === p.x && t.y === p.y)) await this.doItem(this.sel, this.itemIndex, p);
      return;
    }

    if ((this.mode === 'attack' || this.mode === 'heal') && this.sel && u && this.validTargets().includes(u)) {
      if (this.pending === u) await this.action('confirm');
      else {
        this.pending = u;
        this.weaponChoice = null;
        this.renderAll();
      }
    }
  }

  private bestTileToAttack(unit: Unit, target: Unit): Pos | null {
    if (!this.moves) return null;
    let best: { p: Pos; score: number } | null = null;
    for (const [k, info] of this.moves.reach) {
      const p = posOf(this.b, k);
      const ws = attackWeapons(unit, unitDist(unit, target, p));
      if (!ws.length) continue;
      const fc = forecast(this.b, unit, p, target, ws[0].id);
      const tb = TERRAIN_BONUS[this.b.tiles[k]];
      const lava = this.b.tiles[k] === 'lava' ? 10 : 0;
      const score = -fc.defender.dmg * fc.defender.attacks * 2 + fc.attacker.dmg * fc.attacker.attacks + tb.avoid / 5 + tb.def - info.cost * 0.1 - lava;
      if (!best || score > best.score) best = { p, score };
    }
    return best?.p ?? null;
  }

  private attackTargets(u: Unit): Unit[] {
    // Only targets the unit can actually strike (Weapon Curse, the Silent Realm and a moved Groosenator can't).
    return this.b.units.filter((t) => t.team !== u.team && isSeen(this.b, t) && attackWeapons(u, unitDist(u, t)).some((w) => forecast(this.b, u, u, t, w.id).attacker.canAttack));
  }

  private healTargets(u: Unit): Unit[] {
    return this.b.units.filter((t) => t.team === u.team && t !== u && t.hp < t.stats.hp && healWeapons(u, unitDist(u, t)).length > 0);
  }

  private validTargets(): Unit[] {
    if (!this.sel) return [];
    return this.mode === 'attack' ? this.attackTargets(this.sel) : this.mode === 'heal' ? this.healTargets(this.sel) : [];
  }

  private async action(act: string, el?: HTMLElement) {
    const { b } = this;
    if (act === 'auto' && this.mode !== 'over') {
      this.auto = !this.auto;
      this.addLog(this.auto ? '▶ Auto battle on: your units act on their own.' : '⏸ Auto battle off.');
      this.renderActions();
      if (this.auto && this.mode === 'idle') await this.autoTurn();
      return;
    }
    if (this.mode === 'busy' || this.mode === 'over') return;
    switch (act) {
      case 'end':
        if (this.mode === 'idle') await this.endTurn();
        return;
      case 'orders':
        if (this.mode === 'idle') { this.mode = 'orders'; this.orderId = null; this.renderAll(); }
        return;
      case 'order': {
        const id = el?.dataset.id as OrderId;
        if (!id || orderUnusable(b, id)) return;
        if (ORDERS[id].target) { this.orderId = id; this.mode = 'orderTarget'; this.renderAll(); }
        else await this.giveOrder(id);
        return;
      }
      case 'ordertarget':
        if (this.orderId && el?.dataset.uid) await this.giveOrder(this.orderId, el.dataset.uid);
        return;
      case 'mute':
        setAudio({ muted: !audioSettings().muted });
        this.renderActions();
        return;
      case 'anims':
        setAnimationsEnabled(!animationsEnabled());
        this.renderActions();
        return;
      case 'danger':
        this.showDanger = !this.showDanger;
        this.renderAll();
        return;
      case 'cancel':
        this.deselect();
        return;
      case 'pickRider': {
        const r = this.b.units.find((x) => x.uid === el?.dataset.uid);
        if (r) { this.deselect(); this.selectUnit(r); this.renderAll(); }
        return;
      }
      case 'undo':
        if (this.sel && this.origin) {
          this.sel.x = this.origin.x;
          this.sel.y = this.origin.y;
          this.sel.moved = false;
          this.sel.movedDist = 0;
          this.moves = computeMoves(b, this.sel);
          this.mode = 'select';
          this.pending = null;
          this.renderAll();
        }
        return;
      case 'attack':
      case 'heal': {
        this.mode = act;
        const targets = this.validTargets();
        this.pending = targets.length === 1 ? targets[0] : null;
        this.weaponChoice = null;
        this.renderAll();
        return;
      }
      case 'weapon':
        this.weaponChoice = el?.dataset.w ?? null;
        this.arrowChoice = null;
        this.renderPanel();
        return;
      case 'arrow':
        this.arrowChoice = el?.dataset.a || null;
        this.renderPanel();
        return;
      case 'mount':
        if (this.sel && this.mode === 'select' && toggleMount(b, this.sel)) {
          this.origin = { x: this.sel.x, y: this.sel.y };
          this.moves = computeMoves(b, this.sel);
          this.addLog(`${esc(this.sel.name)} ${this.sel.mounted ? 'mounts up' : 'dismounts'}.`);
          this.renderAll();
        }
        return;
      case 'magic':
        this.mode = 'magic';
        this.abilityId = null;
        this.renderAll();
        return;
      case 'cast': {
        const u = this.sel;
        const id = el?.dataset.id;
        const def = id ? ABILITIES[id] : undefined;
        if (!u || !def || unusableReason(b, u, def)) return;
        // Echoes of Wisdom: choose which learned Echo to create.
        if (id === 'createEcho' && !(await this.pickEcho(u))) return;
        if (needsTile(def)) {
          this.mode = 'abilityTile';
          this.abilityId = id!;
          this.renderAll();
        } else if (needsTarget(def)) {
          this.mode = 'abilityTarget';
          this.abilityId = id!;
          this.renderAll();
        } else if (this.abilityId === id || !abilityRadius(def)) {
          await this.doCast(u, id!);
        } else {
          // First tap previews the area; second tap casts.
          this.abilityId = id!;
          this.renderAll();
        }
        return;
      }
      case 'back':
        if (this.mode === 'orders') { this.mode = 'idle'; this.renderAll(); return; }
        if (this.mode === 'orderTarget') { this.mode = 'orders'; this.orderId = null; this.renderAll(); return; }
        this.mode = this.mode === 'itemTarget' ? 'items' : this.mode === 'abilityTarget' || this.mode === 'abilityTile' ? 'magic' : 'action';
        this.pending = null;
        this.itemIndex = null;
        this.abilityId = null;
        this.arrowChoice = null;
        this.renderAll();
        return;
      case 'items':
        this.mode = 'items';
        this.itemIndex = null;
        this.renderAll();
        return;
      case 'useitem': {
        const u = this.sel;
        const i = Number(el?.dataset.i);
        const def = u && ITEMS[u.pack[i]?.id];
        if (!u || !def || !canUseHere(b, u, i)) return;
        if (isTargeted(def)) {
          this.mode = 'itemTarget';
          this.itemIndex = i;
          this.renderAll();
        } else await this.doItem(u, i);
        return;
      }
      case 'wait':
        if (this.sel) await this.finishUnit(this.sel);
        return;
      case 'mail': {
        const u = this.sel;
        if (!u) return;
        const rng = new RNG(b.rngState);
        const text = openMailbox(b, u, rng);
        b.rngState = rng.state;
        if (text) { sfx('chest'); this.addLog(`📬 ${esc(text)}`); this.float(u, 'MAIL!', 'heal'); }
        await this.finishUnit(u);
        return;
      }
      case 'free': {
        const u = this.sel;
        const c = u && adjacentCaptives(b, u)[0];
        if (!u || !c) return;
        freeCaptive(b, u, c.uid);
        this.float(c, 'FREED!', 'heal');
        this.addLog(`🔓 <b class="player">${esc(u.name)}</b> frees ${esc(c.name)}! They'll fight with you, and join your army after a victory.`);
        await this.finishUnit(u);
        return;
      }
      case 'stay':
        if (this.sel && this.mode === 'canto') await this.finishUnit(this.sel);
        return;
      case 'confirm': {
        const u = this.sel, t = this.pending;
        if (!u || !t) return;
        const healing = this.mode === 'heal';
        this.mode = 'busy';
        this.renderActions();
        if (healing) {
          await this.doHeal(u, t);
          await this.finishUnit(u);
          return;
        }
        const killed = await this.doCombat(u, t, this.weaponChoice ?? undefined, this.arrowChoice ?? undefined);
        if (killed && u.skills.includes('vanishingAct') && b.units.includes(u) && !checkResult(b)) {
          this.moves = computeMoves(b, u, 3);
          this.pending = null;
          this.mode = 'canto';
          this.renderAll();
          return;
        }
        // Epona: move again with leftover movement after attacking.
        const leftover = effectiveStats(u).mov - u.movedDist;
        if ((hasEffect(u, 'canto') || u.skills.includes('frenziedMovement') || smCanto(u)) && leftover > 0 && b.units.includes(u) && !checkResult(b)) {
          this.moves = computeMoves(b, u, leftover);
          this.pending = null;
          this.mode = 'canto';
          this.renderAll();
          return;
        }
        await this.finishUnit(u);
        return;
      }
    }
  }

  /** After a player unit moves: traps spring, hidden things are revealed. */
  private afterMove(u: Unit) {
    syncPosition(this.b, u);
    const ss = ssAfterMove(this.b, u); // Skyward Sword spaces: Sacred Tears, Waking Water, Light Fruit, Timeshift Orbs
    if (ss) { sfx('secret'); this.addLog(`✨ ${esc(ss)}`); }
    const wl = wildAfterMove(this.b, u); // Era of the Wild spaces: Poes, pedestals, mines, Gloom trails
    if (wl) { sfx('secret'); this.addLog(`✨ ${esc(wl)}`); }
    const og = ogAfterMove(this.b, u); // Original Hyrule spaces: hidden staircases, secret caves, blade traps
    if (og) { sfx('secret'); this.addLog(`🗝 ${esc(og)}`); }
    const lg = lgAfterMove(this.b, u); // Era of Legend spaces: Seasonal Flowers, Secret Discovery
    if (lg) { sfx('secret'); this.addLog(`🍃 ${esc(lg)}`); }
    const ph = phAfterMove(this.b, u); // Phantom Hourglass spaces: Whirlwinds, Phantom Alarms; facing
    if (ph) { sfx('secret'); this.addLog(`⌛ ${esc(ph)}`); }
    const mc = mcAfterMove(this.b, u); // Micro units: riders follow their host; Giant Grass, droplets
    if (mc) this.addLog(`🍀 ${esc(mc)}`);
    if (this.b.units.some((x) => x.mcRide)) this.renderUnits();
    const sp = spAfterMove(this.b, u); // Spirit Tracks spaces: Tears of Light, floor spikes
    if (sp) { sfx('secret'); this.addLog(`🚂 ${esc(sp)}`); }
    const fsm = fsAfterMove(this.b, u); // Four Swords spaces: Force Gem Deposits, switches, Royal Jewel Pedestals
    if (fsm) { sfx('secret'); this.addLog(`💎 ${esc(fsm)}`); }
    if (pressInversion(this.b, u)) { sfx('secret'); this.addLog('🔄 The Inversion Switch flips the walls and floors!'); }
    const dmg = triggerTraps(this.b, u);
    if (dmg) { sfx('hit'); this.float(u, `TRAP −${dmg}`, 'dmg'); this.addLog(`⚠ <b class="player">${esc(u.name)}</b> stepped on a spike trap (−${dmg} HP, rooted)!`); }
    for (const name of revealNearby(this.b)) {
      sfx('secret');
      this.addLog(`👁 ${esc(name)} is revealed!`);
    }
    this.renderUnits();
  }

  private async finishUnit(u: Unit) {
    u.acted = true;
    u.moved = true;
    this.sel = null;
    this.moves = null;
    this.origin = null;
    this.pending = null;
    this.weaponChoice = null;
    this.itemIndex = null;
    this.abilityId = null;
    this.arrowChoice = null;
    this.mode = 'idle';
    this.renderAll();
    if (await this.checkEnd()) return;
    this.save();
    if (!this.b.units.some((x) => x.team === 'player' && !x.acted)) {
      await sleep(250);
      await this.endTurn();
    }
  }

  // ───────────────────────── Animation ─────────────────────────

  private async walk(u: Unit, path: Pos[]) {
    if (path.length > 1) sfx(u.team === 'player' ? 'move' : 'step');
    const el = this.unitEls.get(u.uid);
    const prev = this.mode;
    this.mode = 'busy';
    for (const p of path.slice(1)) {
      if (el) this.posStyle(el, p.x, p.y);
      await sleep(70);
    }
    const dest = path[path.length - 1] ?? u;
    moveUnit(u, dest.x, dest.y, Math.max(0, path.length - 1));
    const lb = lrAfterWalk(this.b, u, path); // A Link Between Worlds: wall merging, River Zora surfacing, Maiamai and Energy Orbs
    if (lb) this.addLog(`🖼 ${esc(lb)}`);
    const tf = tfAfterWalk(this.b, u, path); // Tri Force Heroes: Totems, switches, pedestals and gateways
    if (tf) this.addLog(`🗼 ${esc(tf)}`);
    this.mode = prev;
  }

  private float(u: Unit, text: string, cls: string) {
    const el = document.createElement('div');
    el.className = `float ${cls}`;
    el.textContent = text;
    this.posStyle(el, u.x, u.y);
    el.style.setProperty('--s', String(u.size));
    this.els.units.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  private unitById(uid: string): Unit | undefined {
    return this.b.units.find((u) => u.uid === uid) ?? this.b.fallen.find((u) => u.uid === uid);
  }

  /** Returns true if the attacker killed the defender. */
  private async doCombat(att: Unit, def: Unit, weaponId?: string, arrowId?: string): Promise<boolean> {
    const fc = forecast(this.b, att, att, def, weaponId, arrowId);
    const startHp = { [att.uid]: att.hp, [def.uid]: def.hp };
    const side = (s: Forecast['attacker'], u: Unit): SideInfo => ({
      weapon: (weaponDef(s.weaponId)?.name ?? weaponDef(u.weapons[0])?.name ?? '') + (s.arrowId ? ` + ${ABILITIES[s.arrowId].name}` : ''),
      dmg: s.canAttack ? s.dmg : null, hit: s.canAttack ? s.hit : null, crit: s.canAttack ? s.crit : null,
    });
    const rng = new RNG(this.b.rngState);
    const res = resolveCombat(this.b, att, def, rng, weaponId, arrowId);
    this.b.rngState = rng.state;

    if (animationsEnabled()) {
      await playCinematic({
        attacker: att, defender: def, startHp, strikes: res.strikes.filter((s) => !s.splash), world: this.b.world,
        info: { [att.uid]: side(fc.attacker, att), [def.uid]: side(fc.defender, def) },
      });
      for (const s of res.strikes) {
        const by = this.unitById(s.by)!, tg = this.unitById(s.target)!;
        this.addLog(`<b class="${by.team}">${esc(by.name)}</b> ${!s.hit ? 'misses' : s.crit ? 'CRITS' : 'hits'} ${esc(tg.name)}${s.hit ? ` for ${s.dmg}` : ''}.`);
        if (s.killed) this.addLog(`☠ ${esc(tg.name)} has fallen.`);
      }
      this.reportBroken(res.broken);
      this.renderAll();
      await this.showSplash(res.strikes);
      await this.levelUps(res.levelUps);
      return res.deaths.includes(def.uid);
    }

    for (const s of res.strikes.filter((x) => !x.splash)) {
      const by = this.unitById(s.by)!;
      const tg = this.unitById(s.target)!;
      const body = this.unitEls.get(s.by)?.querySelector('.u-body') as HTMLElement | null;
      if (body) {
        const cx = (u: Unit) => u.x + u.size / 2, cy = (u: Unit) => u.y + u.size / 2;
        body.style.setProperty('--lx', `${Math.sign(cx(tg) - cx(by)) * this.tile * 0.35}px`);
        body.style.setProperty('--ly', `${Math.sign(cy(tg) - cy(by)) * this.tile * 0.35}px`);
        body.classList.remove('lunge');
        void body.offsetWidth;
        body.classList.add('lunge');
      }
      await sleep(180);
      const tBody = this.unitEls.get(s.target)?.querySelector('.u-body') as HTMLElement | null;
      sfx(!s.hit ? 'miss' : s.blocked ? 'block' : s.crit ? 'crit' : 'hit');
      if (s.hit) {
        tBody?.classList.remove('hurt');
        void tBody?.offsetWidth;
        tBody?.classList.add('hurt');
        this.float(tg, s.crit ? `CRIT ${s.dmg}` : String(s.dmg), s.crit ? 'crit' : 'dmg');
        if (s.crit) this.els.board.classList.add('shake');
      } else this.float(tg, 'MISS', 'miss');
      this.setHpBar(s.target, s.targetHp, tg.stats.hp);
      if (s.heal) { this.float(by, `+${s.heal}`, 'heal'); this.setHpBar(s.by, s.byHp, by.stats.hp); }
      if (s.saved) this.float(tg, s.saved === 'fairy' ? 'FAIRY!' : s.saved === 'revive' ? 'RISES AGAIN!' : 'TRIFORCE!', 'heal');
      if (s.blocked) this.float(tg, 'BLOCK', 'miss');
      if (s.thawed) this.float(tg, 'THAWED', 'heal');
      for (const st of s.statuses ?? []) setTimeout(() => this.float(tg, STATUS_INFO[st].name.toUpperCase(), 'crit'), 300);
      this.addLog(`<b class="${by.team}">${esc(by.name)}</b> ${!s.hit ? 'misses' : s.crit ? 'CRITS' : 'hits'} ${esc(tg.name)}${s.hit ? ` for ${s.dmg}` : ''}.`);
      await sleep(s.crit ? 420 : 320);
      this.els.board.classList.remove('shake');
      if (s.killed) {
        sfx('death');
        this.unitEls.get(s.target)?.classList.add('dying');
        this.addLog(`☠ ${esc(tg.name)} has fallen.`);
        await sleep(450);
      }
    }
    this.reportBroken(res.broken);
    this.renderAll();
    await this.showSplash(res.strikes);
    await this.levelUps(res.levelUps);
    return res.deaths.includes(def.uid);
  }

  /** Collateral hits from sweeping attacks. */
  private async showSplash(strikes: Strike[]) {
    const sp = strikes.filter((s) => s.splash);
    if (!sp.length) return;
    sfx('hit');
    for (const s of sp) {
      const tg = this.unitById(s.target) ?? this.b.fallen.find((u) => u.uid === s.target);
      if (!tg) continue;
      this.float(tg, String(s.dmg), 'dmg');
      this.setHpBar(s.target, s.targetHp, tg.stats.hp);
      this.addLog(`💥 The sweep hits ${esc(tg.name)} for ${s.dmg}.`);
      if (s.killed) { this.unitEls.get(s.target)?.classList.add('dying'); this.addLog(`☠ ${esc(tg.name)} has fallen.`); }
    }
    await sleep(500);
    this.renderAll();
  }

  private reportBroken(broken: { uid: string; weaponId: string; into?: string }[]) {
    for (const x of broken) {
      const u = this.unitById(x.uid);
      if (!u) continue;
      this.float(u, 'BROKE!', 'crit');
      this.addLog(`💥 ${esc(u.name)}'s ${esc(weaponDef(x.weaponId)?.name ?? x.weaponId)} broke${x.into ? `! (now: ${esc(weaponDef(x.into)?.name ?? x.into)})` : '!'}`);
    }
  }

  /** The Echo Compendium picker (Create Echo): monsters and objects the summoner can afford. */
  private pickEcho(u: Unit): Promise<boolean> {
    const opts = echoChoices(this.b, u);
    return new Promise((resolve) => {
      const m = modal(`<h3>Create Echo</h3><p class="dim small">Choose an Echo (capacity cost in brackets).</p><div class="shop-list">${opts.map((o) =>
        `<div class="shop-item"><div>${o.object ? '📦' : '👾'} ${esc(o.name)} <span class="dim small">(${o.cost})</span></div><button class="btn small" data-echo="${esc(o.id)}" ${o.ok ? '' : 'disabled'}>Create</button></div>`).join('')}</div><button class="btn" data-echo="">Cancel</button>`);
      m.el.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-echo]');
        if (!btn) return;
        m.close();
        if (btn.dataset.echo) { u.eoPick = btn.dataset.echo; resolve(true); } else resolve(false);
      });
    });
  }

  private async doCast(u: Unit, id: string, targetUid?: string, at?: Pos) {
    this.mode = 'busy';
    this.renderActions();
    const rng = new RNG(this.b.rngState);
    const res = castAbility(this.b, u, id, rng, targetUid, at);
    this.b.rngState = rng.state;
    if (!res) { this.mode = 'action'; this.renderAll(); return; }
    if (res.transformed) sfx('transform'); else if (res.def.kind !== 'song') sfx('spell');
    if (!res.def.contextual) {
      this.addLog(`<b class="${u.team}">${esc(u.name)}</b> ${res.def.kind === 'song' ? 'plays' : res.def.kind === 'technique' ? 'uses' : 'casts'} ${esc(res.def.name)}.`);
      await this.banner(res.def.name, res.def.kind === 'song' ? 'song' : 'player');
    }
    if (res.def.id === 'dinsFire') {
      const blast = document.createElement('div');
      blast.className = 'blast fire';
      this.posStyle(blast, u.x - 2, u.y - 2);
      blast.style.setProperty('--s', String(u.size + 4));
      this.els.units.appendChild(blast);
      setTimeout(() => blast.remove(), 600);
    }
    for (const h of res.hits) {
      const t = this.unitById(h.uid);
      if (!t) continue;
      this.float(t, String(h.dmg), 'dmg');
      this.setHpBar(h.uid, h.hp, t.stats.hp);
      if (h.saved) setTimeout(() => this.float(t, 'FAIRY!', 'heal'), 350);
      for (const st of h.statuses) setTimeout(() => this.float(t, STATUS_INFO[st].name.toUpperCase(), 'crit'), 300);
      if (h.killed) { this.unitEls.get(h.uid)?.classList.add('dying'); this.addLog(`☠ ${esc(t.name)} has fallen.`); }
    }
    for (const h of res.heals) { const t = this.unitById(h.uid); if (t) this.float(t, `+${h.amount}`, 'heal'); }
    for (const st of res.statuses) { const t = this.unitById(st.uid); if (t) this.float(t, STATUS_INFO[st.kind].name.toUpperCase(), 'miss'); }
    for (const id2 of res.cleansed) { const t = this.unitById(id2); if (t) this.float(t, 'CURED', 'heal'); }
    for (const id2 of res.buffed) { const t = this.unitById(id2); if (t) this.float(t, res.def.id === 'swordfighterForm' ? 'SWORDFIGHTER' : res.def.id === 'mightInfusion' ? '+ENERGY' : res.def.id === 'triBond' ? '+MAG +RES' : res.def.id === 'nayrusLove' ? 'BARRIER' : res.def.id === 'songOfTime' ? 'REFRESHED' : '+SPD +LCK', 'heal'); }
    for (const line of res.lines) this.addLog(esc(line));
    if (res.marked) this.addLog('A return point is set.');
    if (res.warped && res.def.id === 'faroresWind') this.addLog(`${esc(u.name)} warps back to the return point.`);
    if (res.weather) this.addLog('🌧 Rain begins to fall.');
    if (res.mounted) { this.float(u, 'MOUNTED', 'heal'); this.addLog(`${esc(u.name)}'s mount answers the call!`); }
    if (res.repaired) { const t = this.unitById(res.repaired.uid); if (t) this.float(t, 'REPAIRED', 'heal'); this.addLog(`${esc(u.name)} repairs ${esc(weaponDef(res.repaired.weaponId)?.name ?? '')}.`); }
    if (res.transformed) { this.unitEls.get(u.uid)?.remove(); this.unitEls.delete(u.uid); this.renderUnits(); this.float(u, 'TRANSFORM!', 'crit'); this.addLog(`⚡ ${esc(res.transformed)} becomes <b>${esc(u.name)}</b>!`); }
    await sleep(res.def.contextual ? 250 : 700);
    this.abilityId = null;
    this.renderAll();
    await this.levelUps(res.levelUps);
    // Disembarking from a ship that hasn't sailed yet: hand control back so the passenger can act.
    if (res.def.id === 'disembark' && !u.moved && this.b.units.includes(u)) {
      this.sel = null; this.moves = null; this.origin = null; this.mode = 'idle';
      this.renderAll();
      return;
    }
    if (res.def.id === 'boardVessel' && res.free) { this.sel = null; this.moves = null; this.origin = null; this.mode = 'idle'; this.renderAll(); return; }
    if ((res.def.freeAction || res.free) && this.b.units.includes(u)) {
      this.afterMove(u);
      this.origin = null;
      this.mode = 'action';
      this.renderAll();
      return;
    }
    await this.finishUnit(u);
  }

  private async doItem(u: Unit, index: number, at?: Pos) {
    this.mode = 'busy';
    this.renderActions();
    const rng = new RNG(this.b.rngState);
    const res = useItem(this.b, u, index, rng, at);
    this.b.rngState = rng.state;
    if (!res) { this.mode = 'action'; this.renderAll(); return; }
    sfx(res.item.kind === 'bomb' ? 'bomb' : res.heals.length || res.item.kind === 'cure' ? 'heal' : res.item.kind === 'tool' ? 'secret' : 'confirm');
    this.addLog(`<b class="${u.team}">${esc(u.name)}</b> uses ${esc(res.item.name)}.`);
    if (at && (res.item.kind === 'bomb' || res.item.kind === 'fruit')) {
      const blast = document.createElement('div');
      blast.className = 'blast';
      this.posStyle(blast, at.x - (res.item.radius ?? 0), at.y - (res.item.radius ?? 0));
      blast.style.setProperty('--s', String(1 + 2 * (res.item.radius ?? 0)));
      this.els.units.appendChild(blast);
      this.els.board.classList.add('shake');
      setTimeout(() => { blast.remove(); this.els.board.classList.remove('shake'); }, 500);
    }
    for (const h of res.heals) this.float(u, `+${h.amount}`, 'heal');
    for (const h of res.hits) {
      const t = this.unitById(h.uid);
      if (!t) continue;
      this.float(t, String(h.dmg), 'dmg');
      this.setHpBar(h.uid, h.hp, t.stats.hp);
      if (h.saved) setTimeout(() => this.float(t, 'FAIRY!', 'heal'), 350);
      if (h.killed) { this.unitEls.get(h.uid)?.classList.add('dying'); this.addLog(`☠ ${esc(t.name)} has fallen.`); }
    }
    for (const id of res.stunned) {
      const t = this.unitById(id);
      if (t) this.float(t, 'STUN', 'miss');
    }
    if (res.stunned.length) this.addLog(`${res.stunned.length} enemy${res.stunned.length > 1 ? 'ies' : 'y'} stunned!`.replace('enemyies', 'enemies'));
    for (const st of res.statuses) { const t = this.unitById(st.uid); if (t) this.float(t, STATUS_INFO[st.kind].name.toUpperCase(), 'miss'); }
    for (const line of res.lines) this.addLog(esc(line));
    await sleep(650);
    this.itemIndex = null;
    this.renderAll();
    await this.levelUps(res.levelUps);
    if (res.free) { this.mode = 'action'; this.renderAll(); return; }
    await this.finishUnit(u);
  }

  private async doHeal(healer: Unit, t: Unit, staffId?: string) {
    const rng = new RNG(this.b.rngState);
    const res = resolveHeal(this.b, healer, t, rng, staffId);
    sfx('heal');
    this.b.rngState = rng.state;
    this.float(t, `+${res.amount}`, 'heal');
    this.addLog(`<b class="${healer.team}">${esc(healer.name)}</b> heals ${esc(t.name)} for ${res.amount}.`);
    this.renderUnits();
    await sleep(450);
    await this.levelUps(res.levelUps);
  }

  private async levelUps(ups: LevelUp[]) {
    if (ups.length) sfx('levelUp');
    if (ups.length) await showLevelUps(ups, this.b.units, this.auto ? 1400 : 0);
  }

  private showStartEvents(events: TurnStartEvent[]) {
    for (const ev of events) {
      const u = this.b.units.find((x) => x.uid === ev.uid);
      if (!u) continue;
      if (ev.source === 'stun' || ev.source === 'freeze') this.float(u, ev.source === 'stun' ? 'STUNNED' : 'FROZEN', 'miss');
      if (ev.damage) this.float(u, `-${ev.damage}`, 'dmg');
      if (ev.heal) setTimeout(() => this.float(u, `+${ev.heal}`, 'heal'), ev.damage ? 400 : 0);
    }
    this.renderUnits();
  }

  private async banner(text: string, cls: string) {
    sfx(cls === 'song' ? 'song' : 'phase');
    const el = document.createElement('div');
    el.className = `phase-banner ${cls}`;
    el.innerHTML = `<span>${esc(text)}</span>`;
    this.els.wrap.appendChild(el);
    await sleep(900);
    el.remove();
  }

  private async intro() {
    const { b } = this;
    const w = worldDef(b.world);
    const boss = b.units.find((u) => u.isBoss);
    const bossDef = boss?.bossId ? BOSSES[boss.bossId] : undefined;
    await new Promise<void>((resolve) => {
      const m = modal(`
        <div class="intro" style="--wc:${w.color}">
          <div class="dim small">${esc(w.genre)}</div>
          <h2>${esc(w.name)}</h2>
          <p class="dim">${esc(w.blurb)}</p>
          ${b.forceName ? `<div class="intro-force">Opponents: <b>${esc(b.forceName)}</b></div>` : ''}
          <div class="intro-obj">Objective: <b>${esc(objectiveText(b.objective))}</b></div>
          ${boss ? `<div class="intro-boss">${token(boss, 48)}<div><b>${esc(boss.name)}</b> <span class="dim small">Lv ${boss.level}${boss.size > 1 ? ` · Size ${boss.size}` : ''}</span><div class="dim small">${esc(boss.title)}</div>${
            bossDef ? `<i>“${esc(bossDef.quote)}”</i>` : ''}</div></div>` : ''}
          <p class="small dim">Your Commander must survive. Fallen allies are lost unless a Great Fairy revives them. HP carries over between battles.</p>
          <button class="btn primary" data-go>Deploy</button>
        </div>`);
      m.el.querySelector('[data-go]')!.addEventListener('click', () => { m.close(); resolve(); });
    });
  }

  // ───────────────────────── Turn flow ─────────────────────────

  /** Auto battle: every player unit that hasn't acted moves and fights by the AI, then the turn ends.
   *  The commander holds back (guard), as in the balance sims. */
  private async autoTurn() {
    const { b } = this;
    if (!this.auto || b.phase !== 'player' || this.mode !== 'idle') return;
    this.sel = null;
    this.mode = 'busy';
    this.renderAll();
    const foes = () => b.units.filter((u) => u.team === 'enemy');
    const near = (u: Unit) => Math.min(99, ...foes().map((f) => unitDist(u, f)));
    const order = b.units.filter((u) => u.team === 'player' && !u.npc && !u.acted && !u.captive)
      .sort((a, c) => Number(!!a.isCommander) - Number(!!c.isCommander) || Number(!!a.micro) - Number(!!c.micro) || near(a) - near(c));
    for (const u of order) {
      if (!this.auto) break;
      if (!b.units.includes(u) || u.acted) continue;
      const ai = u.ai;
      if (u.isCommander) u.ai = 'guard';
      const plan = planAction(b, u);
      u.ai = ai;
      if (plan.path.length > 1) { await this.walk(u, plan.path); this.afterMove(u); }
      else moveUnit(u, plan.dest.x, plan.dest.y);
      const target = plan.action ? b.units.find((x) => x.uid === plan.action!.target) : undefined;
      if (target && plan.action!.type === 'attack') {
        const ws = attackWeapons(u, unitDist(u, target));
        const weapon = ws.find((w) => w.id === plan.action!.weaponId)?.id ?? ws[0]?.id;
        if (weapon) await this.doCombat(u, target, weapon);
      } else if (target && plan.action!.type === 'heal') {
        await this.doHeal(u, target, plan.action!.weaponId);
      } else if (plan.path.length > 1) await sleep(60);
      u.acted = true;
      u.moved = true;
      this.renderUnits();
      if (await this.checkEnd()) return;
    }
    this.save();
    if (!this.auto) { this.mode = 'idle'; this.renderAll(); return; }
    await this.endTurn();
  }

  private async endTurn() {
    if (this.b.phase !== 'player' || this.mode === 'over') return;
    this.sel = null;
    this.mode = 'busy';
    if (await this.alliedPhase()) return;
    await this.enemyPhase();
  }

  /** Allied NPCs (escorts, friendly squads, freed prisoners) act on their own. Returns true if the battle ended. */
  private async alliedPhase(): Promise<boolean> {
    const { b } = this;
    const movers = b.units.filter((u) => u.npc && !u.captive && !u.acted).sort((a, c) => Number(!!a.micro) - Number(!!c.micro));
    if (!movers.length) return false;
    this.subPhase = 'allied';
    this.renderAll();
    await this.banner('Allied Phase', 'ally');
    for (const a of movers) {
      if (!b.units.includes(a)) continue;
      const plan = planAction(b, a);
      if (plan.path.length > 1) await this.walk(a, plan.path);
      else moveUnit(a, plan.dest.x, plan.dest.y);
      syncPosition(b, a);
      mcAfterMove(b, a);
      const target = plan.action ? b.units.find((u) => u.uid === plan.action!.target) : undefined;
      if (target && plan.action!.type === 'attack') {
        const weapon = attackWeapons(a, unitDist(a, target)).find((w) => w.id === plan.action!.weaponId)?.id ?? attackWeapons(a, unitDist(a, target))[0]?.id;
        if (weapon) await this.doCombat(a, target, weapon);
      } else if (target && plan.action!.type === 'heal') {
        await this.doHeal(a, target, plan.action!.weaponId);
      }
      a.acted = true;
      this.renderUnits();
      if (await this.checkEnd()) { this.subPhase = null; return true; }
    }
    this.subPhase = null;
    return false;
  }

  /** Fire spreads, beans grow, weather shifts. */
  private async environmentStep() {
    const events = environmentPhase(this.b);
    if (!events.length) return;
    this.subPhase = 'environment';
    this.renderAll();
    await this.banner('Environment Phase', 'env');
    for (const ev of events) {
      this.addLog(`🌍 ${esc(ev.text)}`);
      const u = ev.uid ? this.unitById(ev.uid) : undefined;
      if (u && ev.damage) { this.float(u, `−${ev.damage}`, 'dmg'); this.setHpBar(u.uid, u.hp, u.stats.hp); }
    }
    this.subPhase = null;
    this.renderAll();
    await sleep(400);
  }

  private async enemyPhase(opening = false) {
    const { b } = this;
    this.mode = 'busy';
    const events = startPhase(b, 'enemy');
    const reinforcements = spawnReinforcements(b);
    this.renderAll();
    await this.banner('Enemy Phase', 'enemy');
    this.showStartEvents(events);
    if (reinforcements.length) this.addLog(`⚠ ${reinforcements.length} enemy reinforcements arrive!`);
    if (await this.checkEnd()) return;

    const players = () => b.units.filter((u) => u.team === 'player');
    const order = b.units
      .filter((u) => u.team === 'enemy' && !u.acted)
      // Micro units move after the normal-sized ones, so they can stay with a host that has already moved.
      .sort((a, c) => Number(!!a.micro) - Number(!!c.micro) || Math.min(...players().map((p) => unitDist(a, p))) - Math.min(...players().map((p) => unitDist(c, p))));

    for (const e of order) {
      if (!b.units.includes(e)) continue;
      // Ganondorf and the witch sisters transform when they can.
      const trng = new RNG(b.rngState);
      const tr = enemyAutoTransform(b, e, trng);
      b.rngState = trng.state;
      if (tr?.transformed) {
        this.unitEls.get(e.uid)?.remove(); this.unitEls.delete(e.uid);
        this.renderAll();
        await this.banner(`${tr.transformed} → ${e.name}!`, 'enemy');
        this.addLog(`⚡ ${esc(tr.transformed)} becomes <b>${esc(e.name)}</b>!`);
      }
      // Enemy ships put their crews ashore near your army.
      const landed = enemyUnload(b, e);
      if (landed.length) { this.renderUnits(); this.addLog(`⚓ ${landed.map((x) => esc(x.name)).join(', ')} land${landed.length === 1 ? 's' : ''} from the ${esc(e.name)}!`); await sleep(250); }
      const plan = planAction(b, e);
      const moved = plan.path.length > 1;
      if (moved) await this.walk(e, plan.path);
      syncPosition(b, e);
      if (moved) {
        ssAfterMove(b, e);
        wildAfterMove(b, e);
        ogAfterMove(b, e);
        lgAfterMove(b, e);
        phAfterMove(b, e);
        spAfterMove(b, e);
        mcAfterMove(b, e);
        const trap = triggerTraps(b, e);
        if (trap) { sfx('bomb'); this.float(e, `TRAP −${trap}`, 'dmg'); this.addLog(`💥 ${esc(e.name)} sets off your Death Armos Core (−${trap})!`); }
      }
      else moveUnit(e, plan.dest.x, plan.dest.y);
      let target = plan.action ? b.units.find((u) => u.uid === plan.action!.target) : undefined;
      if (target && plan.action!.type === 'attack') {
        if (e.hidden) { e.hidden = false; this.renderUnits(); this.addLog(`👁 ${esc(e.name)} appears from nowhere!`); }
        const guard = findInterceptor(b, e, target, plan.action!.weaponId);
        if (guard) {
          b.interceptUsed = true;
          this.addLog(`🛡 <b class="player">${esc(guard.name)}</b> intercepts the attack on ${esc(target.name)}!`);
          this.float(guard, 'INTERCEPT', 'heal');
          await sleep(350);
          target = guard;
        }
        const weapon = attackWeapons(e, unitDist(e, target)).find((w) => w.id === plan.action!.weaponId)?.id ?? attackWeapons(e, unitDist(e, target))[0]?.id;
        if (weapon) await this.doCombat(e, target, weapon);
      } else if (target && plan.action!.type === 'heal') {
        await this.doHeal(e, target, plan.action!.weaponId);
      } else if (moved) await sleep(60);
      e.acted = true;
      this.renderUnits();
      if (await this.checkEnd()) return;
    }

    if (!opening) {
      await this.environmentStep();
      b.turn++;
    }
    if (await this.checkEnd()) return;
    const pEvents = startPhase(b, 'player');
    this.mode = 'idle';
    this.renderAll();
    this.save();
    await this.banner(`Turn ${b.turn} — Player Phase`, 'player');
    this.showStartEvents(pEvents);
    if (this.auto) await this.autoTurn();
  }

  private async checkEnd(): Promise<boolean> {
    const result = checkResult(this.b);
    if (!result) return false;
    this.mode = 'over';
    this.renderAll();
    const el = document.createElement('div');
    el.className = `phase-banner big ${result === 'won' ? 'player' : 'enemy'}`;
    sfx(result === 'won' ? 'victory' : 'defeat');
    el.innerHTML = `<span>${result === 'won' ? 'VICTORY' : this.b.fallen.some((u) => u.isCommander) ? 'COMMANDER LOST' : 'DEFEAT'}</span>`;
    this.els.wrap.appendChild(el);
    await sleep(1600);
    this.destroy();
    this.onDone(result);
    return true;
  }
}

const WW_TERRAIN_NOTES: Record<string, string> = {
  twilightFog: 'Twilight: Light World units −2 STR/SPD and lose 5% HP a turn; Twili and Twilit creatures +2 MAG/RES',
  twilightBarrier: 'Impassable except to Twili, Twilit flyers and Shadowstep Boots. Light Spirits and Sol purify it',
  sacredLight: 'Heals 10% a turn; burns Twilight and shadow creatures',
  spinnerRail: 'Spinner riders move along it for 1 and gain +3 MOV',
  spinnerGear: 'A Spinner mechanism (obstacle)',
  clawshotGrate: 'Clawshot anchor (obstacle)',
  hangingPeahat: 'An airborne Clawshot anchor: Clawshot users cross it',
  magneticSurface: 'Walkable only in Iron Boots',
  magneticCrane: 'A magnetic crane (obstacle)',
  dominionStatue: 'An ancient statue the Dominion Rod can command (obstacle)',
  sinkingSand: 'Sinking: −2 MOV and SPD and 2 damage a turn unless flying, on a Spinner or Sand Walker',
  iceWall: 'Breakable ice: smashed by the Ball and Chain, armor breakers or bombs',
  iceBlock: 'A block of ice (obstacle)',
  buriedPassage: 'Wolf Link can Dig here to travel to another Buried Passage',
  howlingStone: 'Wolf Link can Howl here: the Hero\'s Shade teaches a Hidden Skill after the battle',
  windVent: 'Fliers and Clawshot users starting here gain +2 MOV',
  cannonTransport: 'Fyer\'s cannon',
  flames: 'Burning ground: 10% damage a turn; burns out in 2 turns',
  whirlpool: 'Drags ships and swimmers in; hurts anyone caught in it',
  updraft: 'Fliers and gliders starting here gain +2 MOV',
  ropeSwing: 'A gap: only pirates, rope-runners and Grappling Hook users can swing across',
  grapplePost: 'Impassable. A Hookshot and Grappling Hook anchor',
  hangingVine: 'Impassable. Cut it to drop what it holds on everyone next to it',
  plantingSoil: 'Koroks and planters can grow a tree here',
  grownTree: 'Cover: Avoid +30, Def +2, heals 10%. A Hookshot anchor',
  shipDeck: 'Walkable planks over the water',
  boardingPoint: 'Board a ship from here without ending your turn',
  cannonEmplacement: 'Stand here to fire the emplaced cannon (range 3–7)',
  submergedTreasure: 'Sunken treasure: Salvage it from an adjacent space',
  sandVortex: 'Sinking sand: −2 MOV, pulls you in',
  spikedBarrel: 'Explodes when detonated, hurting everyone next to it',
  watchtower: 'Climb up: +3 vision and +1 range for ranged weapons',
  searchlight: 'Spots hidden units within 3 and raises the alarm',
  commandStatue: 'The Command Melody brings it to life',
  palaceStatue: 'A palace statue (obstacle). Whoever stands beside it when the guardian falls places the Palace Crystal — and gains a level',
  collapsingFloor: 'Crumbles once someone has stood on it: it falls away into a pit at the start of the next turn',
  fallingBlock: 'Marked floor: a block crashes down every other turn (8 damage to whoever is there)',
  elevator: 'High ground (+10 Avoid). Ride the Elevator to another one without using your action',
  narrowPassage: 'Only small units (size 1, CON 10 or less) or a Fairy can squeeze through',
  fallingBoulderZone: 'Boulders fall here on odd turns (6 damage)',
  riverDevil: 'The River Devil blocks the way until someone plays the Recorder',
  crystalSwitch: 'Strike it (from next to it) to raise or lower every Crystal Barrier',
  crystalBarrier: 'A raised Crystal Barrier (obstacle) — a Crystal Switch lowers it',
  loweredBarrier: 'A lowered Crystal Barrier: walk over it while it stays down',
  woodenStake: 'An obstacle: pound it down with the Magic Hammer (or lift it with a Power Glove or Bracelet)',
  lightPortal: 'A portal back to the Light World (Enter the Portal): the whole field changes',
  darkPortal: 'A portal into the Dark World (Enter the Portal): the whole field changes — without a Moon Pearl you become a rabbit',
  somariaBlock: 'A Somaria Block (obstacle): the Cane of Somaria bursts it into four projectiles',
  invisibleFloor: 'A pit... or an Invisible Floor. Ether, Secret Discovery or a Maku Seed reveals the way',
  magneticOrb: 'A metal orb (obstacle): the Magnetic Gloves can move it',
  magneticRail: 'A metal rail: rough going, but the Magnetic Gloves ride it (1 movement)',
  softSoil: 'Soft soil: plant a Gasha Seed here (in the past, it grows into a tree in the present)',
  seedTree: 'A Mystical Seed Tree (obstacle): Harvest Seeds from next to it',
  treeStump: 'A Tree Stump: the Rod of Seasons changes the season from here (+10 Avoid, +1 Def)',
  timePortal: 'A Time Portal: awaken it with the Tune of Echoes, then step through between past and present',
  switchHookTarget: 'A Switch Hook target (obstacle): the Switch Hook swaps places with it',
  underwaterFloor: 'Fully submerged: only swimmers (Zora\'s Flippers, the Mermaid Suit, a Zora Ring) fight down here',
  seasonalFlower: 'In spring, it launches whoever steps on it over the obstacles ahead',
  seasonalSnowbank: 'In winter, a snowy pathway (1 movement); otherwise a sheer bank',
  seasonalMushroom: 'In autumn, soft enough to cross; otherwise it blocks the way',
  sacredSafeZone: 'A Sacred Safe Zone: the Temple can\'t drain your life here, and Phantoms can\'t enter',
  phantomPatrol: 'A Phantom Patrol Route: Temple Phantoms walk it until they spot you',
  phantomAlarm: 'A Phantom Alarm: step on it and every Phantom gives chase',
  tightropePost: 'A Tightrope Post (obstacle): a Grappling Hook (with the Enhancement) strings a tightrope from here across the gap',
  tightrope: 'A Tightrope: only size-1 units (and flyers) can cross',
  whirlwind: 'A Whirlwind: it launches whoever ends a move on it; explosives set off here knock Cyclok out of the air',
  spiritPedestal: 'A Crystal Pedestal (obstacle): place a crystal from next to it for an army-wide blessing',
  bombchuTunnel: 'A Bombchu Tunnel: from next to one, a Bombchu can come out next to any other tunnel',
  hammerPad: 'A Hammer Launch Pad: with a hammer (yours or an adjacent ally\'s), launch 2–4 spaces',
  sunCrest: 'A Sun Crest (obstacle): strike it from next to it to open sealed doors and walls nearby',
  cycloneWarp: 'A Cyclone Warp Point: with the Cyclone Slate, ships warp between them',
  railTrack: 'Railway Track: trains run on it; anyone can walk it (−5 Avoid)',
  railJunction: 'Railway Junction: the line across the middle; a Railway Switch opens and closes it',
  railSwitch: 'A Railway Switch (obstacle): throw it from next to it to open or close the junction and retract the floor spikes',
  trainStation: 'A Train Station: trains and units here are repaired 10% a turn; passengers board and land quickly',
  railCrossing: 'A Railway Crossing: whoever stands here when a train rams takes double collision damage',
  brokenTrack: 'Broken Track: no trains until it is repaired (Repair the Track; engineers do it for free)',
  spiritTrack: 'A Spirit Track: the Spirit Train gains +3 STR and DEF here',
  sandPillar: 'A Sand Pillar (obstacle): raised by the Sand Wand, it crumbles in 3 turns',
  sandBridge: 'A Sand Bridge: walkable sand over water or a pit, for a few turns',
  whipPost: 'A Whip Post (obstacle): with a Whip, swing from it over pits, water and spikes',
  lightStatue: 'A Light Statue (obstacle): the Song of Light lights it, exposing nearby enemies (Phantoms lose their armor)',
  tearOfLight: 'A Tear of Light: step on it and your weapon is sacred for 3 turns (it beats Phantom armor)',
  floorSpikes: 'A Floor Spike Trap: cuts anyone who steps on or stands on it (8% HP); a Railway Switch retracts it',
  rollingBoulder: 'A Rolling Boulder (obstacle): it rolls 2 spaces every round, crushing whoever is in the way',
  // The Minish Cap (normal units / Micro units)
  minishPortal: 'A Minish Portal: shrink to Micro size or grow back here',
  microPassage: 'A Micro Passage: Micro units only',
  microBridge: 'A Micro Bridge: a tiny crossing over water that can\'t hold ordinary units',
  microTunnel: 'A Micro Tunnel: Micro units crawl under the terrain to any other tunnel (free)',
  minishDoor: 'A Minish Door: Micro units enter the hidden chamber (heal 10%, +20 Avoid, +2 DEF); a wall to everyone else',
  giantGrass: 'Giant Grass: hides Micro units (Veiled, +20 Avoid); doesn\'t block ordinary units',
  waterDroplet: 'A Water Droplet: a hazard to Micro units (10% HP), harmless to normal ones',
  floatingLeaf: 'A Floating Leaf: a raft for Micro units',
  internalWeakPoint: 'An Internal Weak Point: Micro units here strike larger enemies in full',
  softEarthWall: 'A Soft Earth Wall: dig through it with Mole Mitts',
  pacciHole: 'A Pacci Hole: with the Cane of Pacci, launch 2–4 spaces',
  duplicationTile: 'A Duplication Tile: Four Sword Split costs nothing here',
  windCrest: 'A Wind Crest: with the Ocarina of Wind, travel to any other crest',
  giantMushroom: 'A Giant Mushroom: launches Micro units 2–4 spaces',
  minishVine: 'A Minish Vine: Micro units climb the high ground (cost 1); a cliff to everyone else',
  spiderweb: 'A Spiderweb: Micro units are stuck (cost 4); fire burns it away',
  gustCurrent: 'A Gust Current: Micro units here are carried 2 spaces by the wind each turn',
  puddle: 'A Puddle: harmless to normal units; deep water at Micro size',
  giantFlower: 'A Flower: decoration; an elevated platform for Micro units (+15 Avoid, +10 Hit)',
  fallenTwig: 'A Fallen Twig: harmless; an obstacle at Micro size',
  bookshelf: 'A Bookshelf: a wall; a climbable structure for Micro units (+20 Avoid)',
  minishTable: 'A Table: an obstacle; an elevated battlefield for Micro units (+15 Avoid, +10 Hit)',
  tallGrass: 'Tall Grass: concealment (+15 Avoid); a dense forest at Micro size (cost 2, +20 Avoid)',
  raindrop: 'A Raindrop: harmless; a falling hazard to Micro units (10% HP)',
  ordinaryHouse: 'A House: a building; a whole dungeon to Micro units (heal 10%, +20 Avoid)',
  // Four Swords
  forceGemDeposit: 'A Force Gem Deposit: an ally who ends a move here collects its Force Gems (Force Power)',
  forceBarrier: 'A Force Barrier (obstacle): it opens once the army has 500 Force Power',
  fourPersonSwitch: 'A Four-Person Switch: four allies on or next to it at the start of your turn press it (Force Gems; barriers and seals open)',
  formationSwitch: 'A Formation Switch: stand on it while the Links hold a formation (Force Gems; hidden enemies revealed)',
  cooperativeBlock: 'A Cooperative Block (obstacle): two allies next to it can push it away (Push Block)',
  itemPedestal: 'An Item Pedestal: take the battlefield tool on it (Take Item)',
  fairyPedestal: 'A Great Fairy Upgrade Pedestal: your equipped tool becomes Level 2 for the battle (heals 10%)',
  magneticPillar: 'A Magnetic Pillar (obstacle): with Magnetic Gloves, swing to it from up to 4 away',
  fsDarkPortal: 'A Dark World Portal: step through to the matching portal (Cross to the other World)',
  shadowMirrorGate: 'A Shadow Mirror Gate (obstacle): spawns hostile shadow duplicates until it is shattered (Shatter Mirror, bombs)',
  giantBombZone: 'A Giant Bomb Zone: an active Giant Bomb\'s blast radius — stand clear!',
  royalJewelPedestal: 'A Royal Jewel Pedestal: an ally with a Royal Jewel in the army opens the way (Force Gems; barriers and seals open)',
  sanctuarySeal: 'A Sanctuary Seal (obstacle): sacred power or a coordinated formation breaks it (Break the Seal)',
  // A Link Between Worlds
  mergeWall: 'A Mergeable Wall: an obstacle; wall-merged units travel through it as paintings',
  wallCrack: 'A Wall Crack: slip through to any other Wall Crack (the other kingdom\'s side of the field)',
  portraitFrame: 'A Portrait Frame: holds a painted prisoner; stand next to it to free them',
  tornadoLift: 'A Tornado Lift: the wind throws you onto high ground up to 4 spaces away',
  icePlatform: 'An Ice Platform: a temporary crossing (Pengators slide faster on ice)',
  maiamaiSpot: 'A Maiamai Hiding Spot: step on it to rescue a Baby Maiamai',
  rupeeTrap: 'Rupees! Or a trap disguised as Rupees (Thief Girl can tell)',
  gemBarrier: 'A Gemstone Barrier: a gem-covered obstacle',
  darknessSwitch: 'A Darkness Switch: the lights go out around it',
  energyOrb: 'An Energy Orb: step on it to restore 10 MP and STA',
  // Echoes of Wisdom
  unstableRift: 'Unstable Rift: the Still World eats ordinary units (10% HP a turn; Echoes and Rift creatures are unharmed) and it spreads. Restoration repairs it',
  riftBoundary: 'Rift Boundary: the edge between Hyrule and the Still World; nothing walks through',
  rotatedTerrain: 'Rotated Terrain: the ground is sideways (climbing cost 2; Climbing Band and Brace help)',
  triFriend: "Tri's Friend: stand here (or use Restoration within 2) to rescue Tri's friend and repair the Rift",
  echoLearningPoint: 'An Echo Learning Point: stand here to learn a new Object Echo',
  bindHandle: 'A Bind Handle: a block on a hook; a Bind from next to it drags every enemy within 2 one space toward you',
  verticalWaterColumn: 'A Water Column: swimmers climb between elevations here (+10 Avoid)',
  stampStation: 'A Stamp Station: stand here to stamp your card',
  glowingEnergyOrb: 'A Glowing Energy Orb: stand here to restore 15 Swordfighter Energy (and 10 Wind-Up Energy)',
  riftCorruptionSource: 'A Rift Corruption Source: it spawns hostile Echoes every other turn until a unit stands on it or Restoration seals it',
  eoTable: 'A Table (Echo): elevation, +15 Hit and +10 Avoid', eoBox: 'A Wooden Box (Echo): cover, +20 Avoid and +2 DEF',
  eoOldBed: 'An Old Bed (Echo): heals 15% a turn', eoSoftBed: 'A Soft Bed (Echo): heals 25% a turn', eoZeldaBed: "Zelda's Bed (Echo): heals 30% and 10 MP a turn",
  eoBoulder: 'A Boulder (Echo): blocks movement', eoRock: 'A Small Rock (Echo)', eoPot: 'A Pot (Echo): a Micro unit here is hidden',
  eoIceBlock: 'An Ice Block (Echo): an obstacle that melts', eoTorch: 'A Torch (Echo): lights the field, burns adjacent enemies',
  eoFlyingTile: 'A Flying Tile (Echo): a platform over anything', eoCloud: 'A Cloud (Echo): a temporary platform over anything (+10 Avoid)',
  eoTrampoline: 'A Trampoline (Echo): +2 MOV for whoever starts a turn here', eoWindCannon: 'A Wind Cannon (Echo): pushes light enemies within 3 away',
  eoSign: 'A Wooden Sign (Echo): light cover (+10 Avoid, +1 DEF)', eoCarrot: 'A Carrot (Echo): lures beasts', eoMeat: 'Meat (Echo): lures monsters', eoFish: 'Grilled Fish (Echo): lures aquatic monsters',
  // Tri Force Heroes
  elevatedSwitch: 'An Elevated Switch: reach it at height 2 or more (a Totem, a Totem Platform) or flying — the enemy\'s gates drop (−3 DEF and RES)',
  totemPlatform: 'A Totem Platform: +1 height to whoever stands on it (elevated attacks, +5 Avoid)',
  triforceGateway: 'A Triforce Gateway: three allies next to it at once open it (the army recovers 15% HP)',
  gripshotTarget: 'A Gripshot Target: an obstacle; pull yourself across to it with the Gripshot',
  waterPillar: 'A Water Pillar: a platform of water that lifts whoever stands on it (+1 height)',
  outfitPedestal: 'An Outfit Pedestal: step on it to wear its outfit for the rest of the battle',
  divineGround: 'Divine Ground: deities here recover 5% HP and MP each turn',
  sacredGrove: 'A Sacred Grove: living allies here recover 10% HP each turn (+15 Avoid)',
  sacredSand: 'Sacred Sand: allied Gerudo here get +3 STR and SPD; foes here have −2 MOV and −15 Hit',
  stasisField: 'A Stasis Field: time has stopped here — nothing moves through it until it fades',
  essenceWell: 'An Essence Well: the Horned Demon gains 3 Essence each turn he starts here',
  divineBarrier: 'A Divine Barrier: blocks ordinary movement and attacks until it fades or is dispelled (Law of Equality, Trial of Spirit)',
  goldenSanctuary: 'A Golden Sanctuary: allies here recover 15% HP, STA and MP each turn and shrug off harmful statuses (+10 Avoid, +2 DEF)',
  // Super Smash Bros.
  smashPlatform: 'A Smash Platform: high ground (+15 Avoid; attacks from it deal +10%)',
  movingPlatform: 'A Moving Platform: it drifts to a neighbouring space each round (+10 Avoid)',
  breakablePlatform: 'A Breakable Platform: it collapses when someone standing on it takes a hit (+10 Avoid)',
  launchSpring: 'A Launch Spring: +3 MOV for whoever starts a turn here',
  warpPipe: 'A Warp Pipe: a unit standing here can use Warp Pipe to come out of another pipe',
  questionBlock: 'A ? Block: solid; a unit next to it can hit it (Hit Block) for a random item',
  brickBlock: 'A Brick Block: solid; a unit next to it can break it (Hit Block) for Rupees or an item',
  inkedGround: 'Inked Ground: Inklings here +2 MOV and +10 Avoid; anyone else here is Inked (takes 15% more damage) and −10 Avoid',
  phazonPool: 'A Phazon Pool: ordinary units here lose 8% HP a turn; Phazon entities heal 10% and hit harder',
  miningDeposit: 'A Mining Deposit: solid; Steve can Mine it for Ore',
  craftedBlock: 'A Crafted Block: a solid block someone built; it can be mined away',
  subspaceRift: 'A Subspace Rift: units here lose 5% HP a turn; the Subspace Army may pour out of it',
  radiantGround: 'Radiant Ground: light units and Galeem\'s side +15% damage here; Galeem heals 5% a turn',
  abyssalGround: 'Abyssal Ground: dark units and Dharkon\'s side +15% damage here; Dharkon heals 5% a turn',
  swarmTerrain: 'Swarm Terrain: hard going; Master Core and its forms heal 5% a turn here',
  trophyPrison: 'A Trophy Prison: a captured fighter stands frozen here until someone frees them',
  blastZone: 'A Blast Zone: the edge of the stage — a unit starting its turn here loses 15% HP (knocked out below 35%, not bosses or deities)',
};

/** Abilities shown in the Abilities menu (forecast-only modifiers are excluded). */
function menuAbilities(u: Unit) {
  return knownAbilities(u).filter((d) => d.kind !== 'arrow' && !(d.kind === 'technique' && !d.area) && !d.contextual);
}

/** Cavalry classes are always mounted; only show the horse badge for gear mounts. */
function CLASSES_MOUNTED(u: Unit): boolean {
  return CLASSES[u.classId]?.moveType === 'cavalry';
}

function sideReward(sq: { rupees: number; item?: string }): string {
  return [`₹${sq.rupees}`, ...(sq.item && ITEMS[sq.item] ? [ITEMS[sq.item].name] : [])].join(' + ');
}
