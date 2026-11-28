// The Smash pack between battles: the Wormholes (the only way into the Smash stages: the user's rule), the hidden region
// set and its three boss campaigns as region chains (the Master Core Trial: Battlefield, then Final Destination's six
// phases; the Subspace Emissary: the invasion, the gateways, Subspace; World of Light and Darkness: both worlds in
// either order, then the Final Battle once they are balanced), the bosses' recruitment and the boss commanders'
// lifetime unlocks, the stage events, and the Smash battle setup (the stage spaces, the bosses' manifestations and
// escorts, the trophies to rescue, the puppets).

import { BOSSES, EVENTS, GEAR, ITEMS, TEMPLATES, WEAPONS, WORLDS } from '../data/registry';
import { FRANCHISE, MASTER_CORE_PHASES, SMASH_BOSSES, SMASH_CHAINS, SMASH_ESCORTS, SMASH_IDS, SMASH_LOCKED, SMASH_REGION_BOSS, SMASH_REGIONS, SMASH_STAGES } from '../content/smash';
import { COMMANDERS as SMASH_COMMANDERS } from '../content/smash/commanders';
import { armyCap } from './army';
import { anchorCost, footprint, inBounds, unitAt } from './grid';
import type { RNG } from './rng';
import { INF } from './rules';
import { smState } from './smash';
import { transformInto } from './transform';
import { makeEnemyFromTemplate, makeHero } from './units';
import type { Battle, BossDef, EventDef, MapNode, Run, RunMap, Terrain, Unit } from './types';

export interface SmashRunState {
  /** A Wormhole was entered: the next region is a Smash stage. */
  pending?: boolean;
  /** Smash regions marched through. */
  visited: string[];
  /** Smash bosses beaten (boss ids). */
  beaten: string[];
  /** Boss commanders unlocked this run (for the lifetime unlocks; app.ts syncs them). */
  unlocked: string[];
  /** Wormholes found this run. */
  wormholes: number;
  /** Final Destination: the army's MP and STA carried from one phase to the next (uid -> [mp, sta]). */
  carry?: Record<string, [number, number]>;
}

declare module './types' {
  interface Run {
    /** The Smash pack's run state. */
    smash?: SmashRunState;
  }
  interface MapNode {
    /** A Wormhole: this event node opens onto the Smash stages. */
    smWormhole?: boolean;
  }
}

export const smashOf = (run: Run): SmashRunState => (run.smash ??= { visited: [], beaten: [], unlocked: [], wormholes: 0 });
const SMASH = new Set(SMASH_IDS);
const STAGES = new Set(SMASH_STAGES);
const REGION_SET = new Set(SMASH_REGIONS);
/** Is this a Smash region (reached only through a Wormhole)? */
export const isSmashRegion = (id?: string) => !!id && REGION_SET.has(id);
/** Is this a Smash template? */
export const isSmashUnit = (id?: string) => !!id && SMASH.has(id);
const SMASH_COMMANDER = new Set(SMASH_COMMANDERS.map((c) => c.heroId));
const avgLevel = (run: Run) => Math.max(1, Math.round(run.roster.reduce((s, u) => s + u.level, 0) / Math.max(1, run.roster.length)));
const hashOf = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

/** Who can be offered at a recruit node here: Smash fighters only on the Smash stages, and never the bosses (beat them). */
export function smashRecruitable(id: string, world: string): boolean {
  if (!SMASH.has(id)) return true;
  if (SMASH_BOSSES.includes(id) || TEMPLATES[id]?.formOf === 'masterCore') return false;
  return isSmashRegion(world);
}
/** Free-for-All rivals and Rival armies never draw Smash fighters (they stay behind the Wormholes). */
export const notSmash = (id: string) => !SMASH.has(id);

// ───────────────────────── Wormholes ─────────────────────────

/** New campaign: a Smash commander's first region always holds a Wormhole. */
export function smashStart(run: Run, rng: RNG) {
  if (!SMASH_COMMANDER.has(run.commanderId)) return;
  smashOf(run);
  smashDecorateMap(run, run.map, rng, true);
}

/** A region's map: a Wormhole node now and then (rare), and Final Destination's linear trial. */
export function smashDecorateMap(run: Run, map: RunMap, rng: RNG, force = false) {
  if (run.campaign === 'greatSea') return;
  if (run.region === 'finalDestination') { masterCoreMap(run, map); return; }
  if (isSmashRegion(run.region)) return;
  const st = run.smash;
  const smashCmd = SMASH_COMMANDER.has(run.commanderId);
  const chance = force ? 100 : smashCmd ? 30 : (st?.visited.length ? 18 : 0) + (run.act >= 2 ? 10 : 0);
  if (!chance || rng.int(0, 99) >= chance) return;
  const spots = map.nodes.filter((n) => n.row >= 1 && n.row <= 4 && !['boss', 'shop', 'camp'].includes(n.type));
  if (!spots.length) return;
  const n = spots[rng.int(0, spots.length - 1)];
  n.type = 'event';
  n.smWormhole = true;
}

/** Final Destination: the Master Core Trial's phases in a line (one rest in the middle: limited recovery). */
function masterCoreMap(run: Run, map: RunMap) {
  const types: MapNode['type'][] = ['elite', 'elite', 'fountain', 'elite', 'elite', 'elite', 'boss'];
  map.nodes = types.map((type, row) => ({ id: `a${run.act}fd${row}`, row, col: 0.5, type, world: 'finalDestination', next: row < types.length - 1 ? [`a${run.act}fd${row + 1}`] : [], visited: false }));
  map.rows = types.length;
  smashOf(run).carry = {};
}

/** Event nodes: a Wormhole node always opens its Wormhole; ordinary event nodes very rarely do; the stage events stay on the stages. */
export function smashEventAllowed(run: Run, e: EventDef, node: MapNode): boolean {
  if (e.id === 'smashWormhole') {
    if (isSmashRegion(node.world) || run.campaign === 'greatSea' || run.smash?.pending) return false;
    return run.act >= 2 && hashOf(`${e.id}:${node.id}:${run.act}`) % 100 < 5;
  }
  if (e.regions?.length && e.regions.every((r) => REGION_SET.has(r))) return isSmashRegion(node.world);
  return true;
}
/** The event a node forces (a Wormhole node). */
export const smashForcedEvent = (node: MapNode): string | null => (node.smWormhole && EVENTS.smashWormhole && !isSmashRegion(node.world) ? 'smashWormhole' : null);

const SMASH_ITEMS = ['smashBall', 'maximTomato', 'superMushroom', 'superStar', 'bobOmb', 'smartBomb', 'healingField', 'pokeBall', 'assistTrophy', 'warpStar', 'goldenApple', 'smTimer'];
const SMASH_GEAR = ['zeroSuit', 'superLeaf', 'franklinBadge', 'screwAttackBadge', 'inkTank', 'soldierUniform', 'diamondArmor', 'captainFalconsHelmet', 'falconRacingSuit', 'grandmasterRobes', 'professorsCoat'];
const SMASH_WEAPONS = ['smBeamSword', 'smRayGun', 'smSuperScope', 'smFireFlower', 'smFreezie', 'smStaff', 'smKillingEdge', 'smLipsStick', 'smHammer', 'smGustBellows', 'smBlackHoleTome', 'smArcfireTome', 'smElwindTome', 'smNosferatuTome'];

export function applySmashEffect(run: Run, e: { op: string; id?: string }, rng: RNG): string | null {
  const st = smashOf(run);
  switch (e.op) {
    case 'wormhole': st.pending = true; st.wormholes++; return 'A Wormhole: when this region is done, your next region is a Smash stage.';
    case 'spoils': { const id = rng.pick([...SMASH_ITEMS, ...SMASH_WEAPONS]); run.convoy.push(id); return `${ITEMS[id]?.name ?? WEAPONS[id]?.name} (to the convoy).`; }
    case 'items': { const ids = rng.shuffle([...SMASH_ITEMS]).slice(0, 2); run.convoy.push(...ids); return `${ids.map((id) => ITEMS[id]?.name ?? id).join(' and ')} (to the convoy).`; }
    case 'smashBall': run.convoy.push('smashBall'); return 'A Smash Ball (to the convoy).';
    case 'trophy': {
      const local = SMASH_IDS.filter((id) => TEMPLATES[id]?.home === run.region && smashRecruitable(id, run.region) && !run.roster.some((u) => u.templateId === id));
      const pool = local.length ? local : SMASH_IDS.filter((id) => smashRecruitable(id, run.region) && !TEMPLATES[id]?.generic && !run.roster.some((u) => u.templateId === id));
      if (!pool.length) return null;
      return recruit(run, rng.pick(pool), rng) ? `${TEMPLATES[run.roster[run.roster.length - 1].templateId!].name} joins your army.` : 'Your army is full: the trophy stays on its stand.';
    }
  }
  return null;
}

function recruit(run: Run, id: string, rng: RNG): boolean {
  if (!TEMPLATES[id] || run.roster.length >= armyCap(run) || (!TEMPLATES[id].generic && run.roster.some((u) => u.templateId === id))) return false;
  run.roster.push(makeHero(id, `p${run.uidCounter++}`, avgLevel(run), rng));
  if (!run.seenHeroes.includes(id)) run.seenHeroes.push(id);
  run.stats.recruits++;
  return true;
}

// ───────────────────────── The Smash region set ─────────────────────────

/** Region choices on and off the Smash stages. `normal` is what the campaign would offer (the way back). Null: no change. */
export function smashRegionOptions(run: Run, rng: RNG, normal: string[]): string[] | null {
  const st = run.smash;
  if (!st) return null;
  const here = run.region;
  const back = normal.filter((r) => !isSmashRegion(r)).slice(0, 2);
  const stagesLeft = SMASH_STAGES.filter((r) => !st.visited.includes(r));
  const stage = (n: number) => rng.shuffle(stagesLeft.length ? stagesLeft : [...SMASH_STAGES]).slice(0, n);
  const beat = (boss: string) => st.beaten.includes(boss);
  const stagesDone = st.visited.filter((r) => STAGES.has(r)).length;
  // The boss campaigns open as the army fights through the stages.
  const chainEntries = [
    ...(stagesDone >= 1 && !beat('masterCoreHeartBoss') && !st.visited.includes('battlefield') ? ['battlefield'] : []),
    ...(stagesDone >= 2 && !beat('tabuuBoss') && !st.visited.includes('subspaceInvasion') ? ['subspaceInvasion'] : []),
    ...(stagesDone >= 3 && !beat('galeemFinalBoss') && !st.visited.includes('worldOfLight') && !st.visited.includes('worldOfDarkness') ? [rng.chance(50) ? 'worldOfLight' : 'worldOfDarkness'] : []),
  ];
  if (st.pending && !isSmashRegion(here)) return [...stage(Math.max(1, 3 - chainEntries.length)), ...chainEntries].slice(0, 3);
  if (!isSmashRegion(here)) return null;
  // Inside a chain: on to the next link (or out).
  for (const chain of Object.values(SMASH_CHAINS)) {
    const i = chain.indexOf(here);
    if (i < 0) continue;
    if (chain === SMASH_CHAINS.worldOfLight) {
      const lit = beat('galeemBoss'), dark = beat('dharkonBoss');
      if (here !== 'finalBattleSmash') {
        if (lit && dark) return ['finalBattleSmash', ...back];
        if (here === 'worldOfLight' && lit) return ['worldOfDarkness', ...back];
        if (here === 'worldOfDarkness' && dark) return ['worldOfLight', ...back];
      }
      return [...stage(1), ...back];
    }
    if (i + 1 < chain.length && beat(SMASH_REGION_BOSS[here])) return [chain[i + 1], ...back];
    return [...stage(1), ...back];
  }
  // A stage: another stage or a boss campaign, or back to the campaign.
  return [...[...chainEntries, ...stage(2)].slice(0, 2), ...back].slice(0, 3);
}

/** Entering a region: Smash regions are recorded, and the Wormhole closes behind the army. */
export function smashAdvance(run: Run, region: string) {
  if (!isSmashRegion(region)) return;
  const st = smashOf(run);
  st.pending = false;
  if (!st.visited.includes(region)) st.visited.push(region);
}

/** The fixed boss of a Smash region's boss node (and Final Destination's phases on its elite rows). */
export function smashBossFor(run: Run, node: MapNode): BossDef | null {
  if (!isSmashRegion(node.world)) return null;
  if (node.world === 'finalDestination') {
    const phase = node.type === 'boss' ? 'masterCoreHeartBoss' : MASTER_CORE_PHASES[[0, 1, 3, 4, 5].indexOf(node.row)];
    return phase && BOSSES[phase] ? BOSSES[phase] : null;
  }
  if (node.type === 'boss') return BOSSES[SMASH_REGION_BOSS[node.world]] ?? null;
  // Elite fights on a stage: another stage's champion.
  const others = SMASH_STAGES.filter((r) => r !== node.world).map((r) => BOSSES[SMASH_REGION_BOSS[r]]).filter(Boolean);
  return others.length ? others[hashOf(`${node.id}:${run.act}`) % others.length] : null;
}

// ───────────────────────── Battle setup ─────────────────────────

/** The stage spaces laid on each Smash region's battlefields. */
const STAGE_SPACES: Record<string, { tile: Terrain; n: number }[]> = {
  mushroomKingdom: [{ tile: 'questionBlock', n: 3 }, { tile: 'brickBlock', n: 3 }, { tile: 'warpPipe', n: 2 }],
  kongoJungle: [{ tile: 'smashPlatform', n: 3 }, { tile: 'launchSpring', n: 2 }],
  brinstar: [{ tile: 'phazonPool', n: 4 }, { tile: 'breakablePlatform', n: 2 }],
  dreamLand: [{ tile: 'smashPlatform', n: 3 }, { tile: 'questionBlock', n: 1 }],
  halberd: [{ tile: 'movingPlatform', n: 3 }, { tile: 'smashPlatform', n: 2 }],
  corneria: [{ tile: 'smashPlatform', n: 3 }],
  pokemonStadium: [{ tile: 'smashPlatform', n: 2 }, { tile: 'breakablePlatform', n: 2 }],
  castleSiege: [{ tile: 'breakablePlatform', n: 3 }],
  arenaFerox: [{ tile: 'smashPlatform', n: 2 }],
  skyworld: [{ tile: 'smashPlatform', n: 3 }, { tile: 'breakablePlatform', n: 2 }],
  onett: [{ tile: 'questionBlock', n: 2 }],
  gaurPlain: [{ tile: 'smashPlatform', n: 3 }],
  mementos: [{ tile: 'subspaceRift', n: 2 }],
  midgar: [{ tile: 'smashPlatform', n: 2 }],
  draculasCastle: [{ tile: 'breakablePlatform', n: 3 }],
  greenHillZone: [{ tile: 'launchSpring', n: 4 }, { tile: 'brickBlock', n: 2 }],
  wilyCastle: [{ tile: 'movingPlatform', n: 3 }, { tile: 'breakablePlatform', n: 2 }],
  minecraftWorld: [{ tile: 'miningDeposit', n: 5 }, { tile: 'craftedBlock', n: 2 }],
  northernCave: [{ tile: 'abyssalGround', n: 3 }],
  hollowBastion: [{ tile: 'movingPlatform', n: 2 }, { tile: 'smashPlatform', n: 2 }],
  battlefield: [{ tile: 'smashPlatform', n: 3 }],
  finalDestination: [{ tile: 'swarmTerrain', n: 4 }],
  subspaceInvasion: [{ tile: 'subspaceRift', n: 3 }],
  subspaceGateway: [{ tile: 'subspaceRift', n: 5 }],
  subspace: [{ tile: 'subspaceRift', n: 6 }],
  worldOfLight: [{ tile: 'radiantGround', n: 8 }],
  worldOfDarkness: [{ tile: 'abyssalGround', n: 8 }],
  finalBattleSmash: [{ tile: 'radiantGround', n: 6 }, { tile: 'abyssalGround', n: 6 }],
};
/** Stages with Blast Zones along their top and bottom edges (designated Smash maps only). */
const BLAST_STAGES = new Set(['battlefield', 'finalDestination', 'halberd', 'skyworld', 'finalBattleSmash']);
const PUPPETS: Record<string, 'light' | 'dark' | undefined> = { worldOfLight: 'light', worldOfDarkness: 'dark', finalBattleSmash: undefined };

/** A boss in its encounter: the share of its full damage it deals (on top of the reduced stats in content/smash/enemies.ts). */
export const SMASH_MANIFEST = 0.45;
/** ...and its guard: armour at half strength, so an ordinary Zelda army can still hurt it. */
const GUARD = 0.5;
const soften = (u: Unit, f: number) => { for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.max(1, Math.round(u.stats[k] * f)); u.stats.hp = u.hp = Math.max(1, Math.round(u.stats.hp * f)); };
/** Ordinary Smash fighters met on the stages fight as trophies come to life: well below their full sheet early on. */
const trophyFactor = (act: number) => (act <= 2 ? 0.5 : act <= 4 ? 0.6 : act <= 6 ? 0.7 : 0.8);
/** ...and they deal only part of their damage (their weapons are far above the Zelda armies' early on). */
const TROPHY_DMG = 0.55;

function spawnBeside(b: Battle, id: string, near: Unit, level: number, rng: RNG): Unit | undefined {
  if (!TEMPLATES[id]) return undefined;
  const e = makeEnemyFromTemplate(id, level, `smE${b.uidCounter++}`, rng);
  for (let d = 1; d <= 8; d++) for (let dy = -d; dy <= d; dy++) for (const dx of [-d, d]) {
    const x = near.x + dx, y = near.y + dy;
    if (inBounds(b, x, y) && anchorCost(b, e, x, y) < INF && footprint(x, y, e.size).every((p) => inBounds(b, p.x, p.y) && !unitAt(b, p.x, p.y))) {
      Object.assign(e, { x, y, team: 'enemy', ai: 'aggressive' });
      b.units.push(e);
      return e;
    }
  }
  return undefined;
}
function lay(b: Battle, tile: Terrain, n: number, rng: RNG) {
  const open = b.tiles.map((t, k) => (t === 'plain' && !unitAt(b, k % b.width, Math.floor(k / b.width)) && k % b.width > 2 ? k : -1)).filter((k) => k >= 0);
  for (let i = 0; i < Math.min(n, open.length); i++) b.tiles[open.splice(rng.int(0, open.length - 1), 1)[0]] = tile;
}

/** Battle setup on a Smash stage (any campaign): spaces, trophies, bosses and their escorts, puppets, rescues. */
export function smashBattleSetup(run: Run, b: Battle, rng: RNG) {
  if (!isSmashRegion(b.world)) return;
  const st = smashOf(run);
  smState(b);
  for (const { tile, n } of STAGE_SPACES[b.world] ?? []) lay(b, tile, n, rng);
  if (BLAST_STAGES.has(b.world)) for (const y of [0, b.height - 1]) for (let x = 3; x < b.width; x++) { const k = y * b.width + x; if (b.tiles[k] === 'plain' && !unitAt(b, x, y)) b.tiles[k] = 'blastZone'; }
  const f = trophyFactor(run.act);
  const bosses = b.units.filter((u) => u.team === 'enemy' && u.isBoss && u.bossId && BOSSES[u.bossId]);
  for (const u of b.units.filter((x) => x.team === 'enemy' && !x.isBoss && SMASH.has(x.templateId ?? x.artId ?? ''))) { soften(u, f); u.smManifest = TROPHY_DMG; }
  for (const boss of bosses) {
    boss.smManifest = SMASH_MANIFEST;
    boss.stats.def = Math.round(boss.stats.def * GUARD);
    boss.stats.res = Math.round(boss.stats.res * GUARD);
    const lvl = Math.max(1, boss.level - 1);
    for (const id of SMASH_ESCORTS[boss.bossId!] ?? []) {
      const e = spawnBeside(b, id, boss, lvl, rng);
      if (!e) continue;
      soften(e, SMASH_BOSSES.includes(id) ? 0.4 : f);
      e.stats.def = Math.round(e.stats.def * GUARD);
      e.stats.res = Math.round(e.stats.res * GUARD);
      e.smManifest = SMASH_MANIFEST;
    }
    // Master Shadow takes the shape of one of the army.
    if (boss.bossId === 'masterShadowBoss') {
      const pick = rng.shuffle(b.units.filter((x) => x.team === 'player' && x.templateId && !TEMPLATES[x.templateId]?.deity))[0];
      if (pick) {
        const copy = { ...pick.stats };
        transformInto(b, boss, pick.templateId!);
        for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res', 'lck'] as const) boss.stats[k] = Math.round(copy[k] * 0.9 * 0.8);
        boss.stats.hp = boss.hp = Math.max(40, Math.round(copy.hp * 0.9));
        boss.name = `Master Shadow (${pick.name})`;
        boss.smShadow = true;
        boss.artOverride = pick.templateId;
        boss.isBoss = true;
        b.log.push(`The swarm takes ${pick.name}'s shape: Master Shadow!`);
      }
    }
  }
  // World of Light and Darkness: everyone on the other side is a puppet.
  if (b.world in PUPPETS) for (const u of b.units.filter((x) => x.team === 'enemy' && !x.isBoss && !BOSSES[x.bossId ?? ''])) u.smPuppet = PUPPETS[b.world] ?? (rng.chance(50) ? 'light' : 'dark');
  // The Subspace Invasion: fighters turned to trophies wait to be freed.
  if (b.world === 'subspaceInvasion' && ['battle', 'elite'].includes(b.nodeType)) {
    const pool = rng.shuffle(SMASH_IDS.filter((id) => smashRecruitable(id, b.world) && !TEMPLATES[id]?.generic && !run.roster.some((u) => u.templateId === id))).slice(0, 2);
    const far = b.tiles.map((t, k) => (t === 'plain' && !unitAt(b, k % b.width, Math.floor(k / b.width)) && k % b.width >= b.width - 4 ? k : -1)).filter((k) => k >= 0);
    let n = 0;
    for (const id of pool) {
      const k = far.splice(rng.int(0, Math.max(0, far.length - 1)), 1)[0];
      if (k === undefined) break;
      const c = makeHero(id, `smC${b.uidCounter++}`, Math.max(1, b.enemyLevel - 1), rng);
      Object.assign(c, { x: k % b.width, y: Math.floor(k / b.width), team: 'player', captive: true, npc: false });
      b.tiles[k] = 'trophyPrison';
      b.units.push(c);
      n++;
    }
    if (n) b.log.push('Trophies stand frozen on the far side of the field: reach them to set the fighters free!');
  }
  // Final Destination: the army keeps its MP and STA from one phase to the next (with a little recovery).
  if (b.world === 'finalDestination' && st.carry) for (const u of b.units.filter((x) => x.team === 'player')) {
    const c = st.carry[u.uid];
    if (c) { u.mp = Math.min(u.stats.mp, c[0] + Math.ceil(u.stats.mp * 0.1)); u.sta = Math.min(u.stats.sta, c[1] + Math.ceil(u.stats.sta * 0.1)); }
  }
  if (bosses.length) b.log.push(`${bosses.map((x) => x.name).join(' and ')} take${bosses.length > 1 ? '' : 's'} the stage!`);
}

// ───────────────────────── After a battle ─────────────────────────

/** Who a beaten boss brings into the army (the region's major encounter recruits its fighters). */
const RECRUITS: Record<string, string[]> = {
  ikeBoss: ['ike', 'marth', 'roy'], chromBoss: ['chrom', 'lucina'], nessBoss: ['ness', 'lucas'], jokerBoss: ['joker', 'arsene'], simonBoss: ['simon', 'richter'],
  masterHandBoss: ['masterHand', 'crazyHand'], gigaBowserBoss: ['gigaBowser', 'masterHand'], galeemFinalBoss: ['galeem', 'dharkon'], masterCoreHeartBoss: ['masterCore'],
  oneWingedSephirothBoss: ['sephiroth'], bowserBoss: ['bowser', 'bowserJr'], galeemBoss: [], dharkonBoss: [],
  masterGiantBoss: [], masterBeastBoss: [], masterEdgesBoss: [], masterShadowBoss: [], masterFortressBoss: [],
};
/** Boss commanders unlocked for good by each victory. */
const UNLOCKS: Record<string, string[]> = {
  masterHandBoss: ['masterHand', 'crazyHand'], gigaBowserBoss: ['gigaBowser'], tabuuBoss: ['tabuu'], masterCoreHeartBoss: ['masterCore'], galeemFinalBoss: ['galeem', 'dharkon'],
};

export function smashAfterBattle(run: Run, b: Battle, won: boolean, rng: RNG): string[] {
  const lines: string[] = [];
  if (won && run.bonus === 'smCrafting') { run.convoy.push('ore'); lines.push('Ore (to the convoy).'); }
  if (!isSmashRegion(b.world)) return lines;
  const st = smashOf(run);
  if (b.world === 'finalDestination') {
    st.carry = Object.fromEntries([...b.units, ...(b.withdrawn ?? [])].filter((u) => u.team === 'player').map((u) => [u.uid, [u.mp, u.sta] as [number, number]]));
  }
  if (!won) return lines;
  const beaten = [...new Set(b.fallen.filter((u) => u.team === 'enemy' && u.isBoss && u.bossId && BOSSES[u.bossId]).map((u) => u.bossId!))];
  for (const id of beaten) {
    if (!st.beaten.includes(id)) st.beaten.push(id);
    const who = RECRUITS[id] ?? [id.replace(/Boss$/, '')];
    for (const t of who) {
      if (!TEMPLATES[t] || run.roster.some((u) => u.templateId === t)) continue;
      if (recruit(run, t, rng)) lines.push(`${TEMPLATES[t].name} joins your army!`);
      else { lines.push(`Your army is full: ${TEMPLATES[t].name} will wait for another day.`); break; }
    }
    for (const c of UNLOCKS[id] ?? []) if (SMASH_LOCKED.includes(c) && !st.unlocked.includes(c)) { st.unlocked.push(c); lines.push(`${TEMPLATES[c].name} is unlocked for good: they can command their own army in future campaigns.`); }
    if (id === 'masterCoreHeartBoss') lines.push('Every Master Core form is yours: Swarm Transformation runs through them all.');
    if (id === 'galeemBoss' && !st.beaten.includes('dharkonBoss')) lines.push('Light dominates... but the darkness still holds its world. Balance them to reach the true final battle.');
    if (id === 'dharkonBoss' && !st.beaten.includes('galeemBoss')) lines.push('Darkness dominates... but the light still holds its world. Balance them to reach the true final battle.');
    if ((id === 'galeemBoss' && st.beaten.includes('dharkonBoss')) || (id === 'dharkonBoss' && st.beaten.includes('galeemBoss'))) lines.push('Light and darkness are balanced. The true Final Battle awaits.');
  }
  // Spoils of the stage
  if (rng.chance(beaten.length ? 60 : 20)) {
    const pool = [...SMASH_ITEMS, ...(beaten.length ? SMASH_GEAR.filter((g) => GEAR[g]) : [])];
    const id = rng.pick(pool);
    run.convoy.push(id);
    lines.push(`Smash spoils: ${ITEMS[id]?.name ?? GEAR[id]?.name ?? WEAPONS[id]?.name ?? id} (to the convoy).`);
  }
  return lines;
}

/** Top-bar summary (null: nothing to show). */
export function smashStatus(run: Run): string | null {
  const st = run.smash;
  if (!st) return null;
  const parts: string[] = [];
  if (st.pending) parts.push('Wormhole open: your next region is a Smash stage');
  if (isSmashRegion(run.region)) parts.push(`Smash stages ${st.visited.length}`);
  if (st.beaten.length) parts.push(`Smash bosses beaten ${st.beaten.length}`);
  return parts.length ? parts.join(' · ') : null;
}

/** Commanders this pack locks until unlocked (the bosses). */
export const SMASH_LOCKED_CMD = new Set(SMASH_LOCKED);
/** The Smash commanders (shown under their own heading). */
export const SMASH_CMD = SMASH_COMMANDER;
void FRANCHISE; void WORLDS;
