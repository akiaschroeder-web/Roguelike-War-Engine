// Hyrule Warriors & Cadence of Hyrule battle rules: the character kits (personal skills and abilities) of the 23 new
// units and Sooga's added kit, the exclusive equipment, the eight commanders' bonuses and the ten group supports.
// No new battlefield spaces: burning ground is the existing 'flames' space, Malice ground the existing 'gloom'.
// Hooks are called from battle.ts, combat.ts, abilities.ts, items.ts, wild.ts and run.ts.

import { BOSSES, ENEMIES, RACES, TEMPLATES, WEAPONS } from '../data/registry';
import { HW_AIM, HW_ENEMY_CASTS, HW_FRUIT, HW_MUSIC, HW_SPECIAL, HW_SUMMONS, HW_TEMPORAL, HW_ZONAI } from '../content/warriors';
import { anchorCost, footprint, inBounds, keyOf, tilesInRange, unitAt, unitDist } from './grid';
import { RNG } from './rng';
import { INF } from './rules';
import { addStatus } from './status';
import { roomFor, transformInto } from './transform';
import { activeGear, effectiveStats, makeEnemy, moveTypeOf, unitTags } from './units';
import { pushAway } from './windwaker';
import type { AbilityDef, Battle, Element, EnemyArchetype, ItemDef, Pos, StatusKind, Terrain, Unit, WeaponDef } from './types';

declare module './types' {
  interface Battle {
    /** Hyrule Warriors & Cadence of Hyrule battle state. */
    hw?: HWState;
  }
  interface Unit {
    /** A temporary summon (Lana's constructs, shadow reflections, gate monsters, puppets, Blights): turns left. */
    hwTemp?: number;
    /** What kind of summon, and who called it. */
    hwKind?: 'wall' | 'spear' | 'shadow' | 'gate' | 'puppet' | 'blight' | 'future' | 'dancer';
    hwOwner?: string;
    /** Rhythm Master (and Cadence's command): consecutive hits. */
    hwRhythm?: number;
    /** Sooga's Unseeing Eye charges. */
    hwCounter?: number;
    /** Astor's Malice charges. */
    hwMalice?: number;
    /** Ardi's Ancient Thunder charges. */
    hwThunder?: number;
    /** Terrako has already turned a fatal blow aside this battle. */
    hwSaveUsed?: boolean;
  }
}

export interface HWState {
  /** Last phase processed (`turn:team`). */
  phase?: string;
  /** Positions and HP at the start of each team's phase (`turn:team` -> uid -> snapshot), for Temporal Recall. */
  snaps: Record<string, Record<string, { x: number; y: number; hp: number }>>;
  /** Burning and Malice ground laid by this pack: tile, turns left, the terrain underneath. */
  timers: { k: number; turns: number; revert: Terrain }[];
  /** Rupees: Frederick's kills (+) and Rupee Toss (−). */
  rupees: number;
}

export const hwState = (b: Battle): HWState => (b.hw ??= { snaps: {}, timers: [], rupees: 0 });
const has = (u: Unit, s: string) => u.skills.includes(s);
const tid = (u: Unit) => u.bossId ?? u.templateId ?? u.artId ?? '';
const hasBuff = (u: Unit, id: string) => u.buffs.some((x) => x.id === id);
const foesOf = (b: Battle, u: Unit) => b.units.filter((e) => e.team !== u.team && !e.captive);
const alliesOf = (b: Battle, u: Unit) => b.units.filter((a) => a !== u && a.team === u.team && !a.captive);
const groups = (b: Battle, u: Unit) => (u.team === 'player' ? b.groupSupports ?? [] : []);
const wields = (u: Unit, tag: string) => !!WEAPONS[u.weapons[0]]?.hw?.includes(tag);
const wears = (u: Unit, tag: string) => activeGear(u).some((g) => g.hw?.includes(tag));
const isMagicW = (w?: WeaponDef) => !!w && (w.type === 'magic' || w.type === 'staff' || !!w.magicContact);
const mechanical = (u: Unit) => unitTags(u).some((t) => t === 'mechanical' || t === 'construct' || t === 'guardian' || t === 'zonai' || t === 'vessel');
const aquatic = (u: Unit) => u.race === 'zora' || u.race === 'riverZora' || unitTags(u).some((t) => t === 'aquatic' || t === 'fish');
const tileAt = (b: Battle, x: number, y: number): Terrain | undefined => (inBounds(b, x, y) ? b.tiles[keyOf(b, x, y)] : undefined);
const onTiles = (b: Battle, u: Unit, pos: Pos, set: Terrain[]) => footprint(pos.x, pos.y, u.size).some((p) => set.includes(tileAt(b, p.x, p.y)!));
function buff(u: Unit, id: string, name: string, turns: number, stats: Record<string, number> = {}) {
  u.buffs = u.buffs.filter((x) => x.id !== id);
  u.buffs.push({ id, name, turns, stats });
}
function roll(b: Battle): number {
  const r = new RNG(b.rngState);
  const v = r.int(0, 99);
  b.rngState = r.state;
  return v;
}

/** Group support members (docs/warriors-cadence-pack.md section 7). */
const GROUP_MEMBERS: Record<string, string[]> = {
  twoHalves: ['lana', 'cia'], armyOfDarkness: ['cia', 'volga', 'wizzro'], futureRestored: ['terrako', 'zeldaWild', 'heroOfTheWild'], gloryToTheYiga: ['sooga', 'kohga'],
  prophecyOfCalamity: ['astor', 'harbingerGanon', 'calamityGanonManifested'], wanderingCompanions: ['calamo', 'knightConstruct'],
  ancientSagesHW: ['rauruZonai', 'mineru', 'raphica', 'agraston', 'qia', 'ardi'], corruptedMachines: ['forbiddenConstruct', 'seizedConstruct', 'harbingerGanon'],
  grandEnsemble: ['cadence', 'octavo', 'frederick'], masterfulMusicians: ['octavo', 'sharp', 'flat', 'fado'],
};
const canon = (u: Unit) => (tid(u) === 'dragonVolga' ? 'volga' : u.templateId ?? tid(u));
const inGroup = (b: Battle, u: Unit, g: string) => groups(b, u).includes(g) && GROUP_MEMBERS[g].includes(canon(u));

// ───────────────────────── Timed ground (burning and Malice) ─────────────────────────

const BURNABLE = new Set<Terrain>(['plain', 'forest', 'dryGrass', 'tallGrass']);
const MALICEABLE = new Set<Terrain>(['plain', 'forest', 'dryGrass', 'tallGrass']);
function setTimed(b: Battle, x: number, y: number, t: Terrain, turns: number) {
  if (!inBounds(b, x, y)) return;
  const k = keyOf(b, x, y);
  const was = b.tiles[k];
  const st = hwState(b);
  const cur = st.timers.find((q) => q.k === k);
  if (was === t) { if (cur) cur.turns = Math.max(cur.turns, turns); return; }
  if (!(t === 'flames' ? BURNABLE : MALICEABLE).has(was)) return;
  b.tiles[k] = t;
  if (cur) { cur.turns = Math.max(cur.turns, turns); } else st.timers.push({ k, turns, revert: was });
}
export const burn = (b: Battle, at: Pos, size = 1, turns = 2) => { for (const p of footprint(at.x, at.y, size)) setTimed(b, p.x, p.y, 'flames', turns); };
const corrupt = (b: Battle, at: Pos, radius: number, turns: number) => { for (const p of [{ x: at.x, y: at.y }, ...tilesInRange(b, at, 1, radius, 1)]) setTimed(b, p.x, p.y, 'gloom', turns); };

// ───────────────────────── Summons ─────────────────────────

/** HP multiplier for summons on a side (Lana's White Sorceress, the Spirit Tome, Lana's command). */
function summonHp(b: Battle, owner: Unit, kind: Unit['hwKind']): number {
  let m = 1;
  if ((kind === 'wall' || kind === 'spear' || kind === 'gate') && has(owner, 'whiteSorceress')) m *= 1.5;
  if ((kind === 'wall' || kind === 'spear') && wields(owner, 'constructs')) m *= 1.3;
  if (owner.team === 'player' && b.bonus === 'whiteSorcery') m *= 1.5;
  return m;
}

function place(b: Battle, c: Unit, near: Unit, reach = 3, at?: Pos): boolean {
  const spots = at ? [at] : Array.from({ length: reach }, (_, i) => tilesInRange(b, near, i + 1, i + 1, near.size)).flat();
  // Rooted constructs (Sorcery Walls, Deku Spears) can't walk anywhere: they stand wherever their summoner could.
  const probe = moveTypeOf(c) === 'fixed' ? ({ ...near, size: c.size, mounted: false } as Unit) : c;
  const spot = spots.find((p) => anchorCost(b, probe, p.x, p.y) < INF && footprint(p.x, p.y, c.size).every((f) => inBounds(b, f.x, f.y) && !unitAt(b, f.x, f.y)));
  if (!spot) return false;
  c.x = spot.x; c.y = spot.y;
  return true;
}

/** A temporary unit on the summoner's side (computer-controlled on the player's side). */
function summon(b: Battle, owner: Unit, c: Unit, kind: Unit['hwKind'], turns: number, at?: Pos, reach = 3): Unit | undefined {
  if (!place(b, c, owner, reach, at)) return undefined;
  const m = summonHp(b, owner, kind);
  if (m !== 1) { c.stats.hp = Math.round(c.stats.hp * m); c.hp = c.stats.hp; }
  Object.assign(c, { team: owner.team, ai: 'aggressive', moved: true, acted: true, summoned: true, ephemeral: true, npc: owner.team === 'player', hwTemp: turns, hwKind: kind, hwOwner: owner.uid,
    isBoss: false, isCommander: false });
  b.units.push(c);
  return c;
}
const fromArch = (b: Battle, a: EnemyArchetype, level: number) => makeEnemy(a, b.world, Math.max(1, level), `hw${b.uidCounter++}`, new RNG(b.rngState + b.uidCounter));

/** A shadow reflection of a unit: a copy at a fraction of its strength. */
function shadowOf(b: Battle, t: Unit, mult: number): Unit {
  const c = JSON.parse(JSON.stringify(t)) as Unit;
  c.uid = `hw${b.uidCounter++}`;
  for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) c.stats[k] = Math.round(c.stats[k] * mult);
  c.stats.hp = Math.max(1, Math.round(c.stats.hp * mult));
  c.hp = c.stats.hp;
  c.name = `Shadow ${t.name}`;
  delete c.originalForm; delete c.cargo; delete c.vip; delete c.rescued; delete c.commanded;
  c.statuses = []; c.buffs = []; c.cooldowns = {}; c.usedAbilities = [];
  c.pack = [];
  return c;
}

// ───────────────────────── Start of phase ─────────────────────────

export interface HWEvent { uid: string; heal: number; damage: number; source: string }

export function hwStartPhase(b: Battle, u: Unit, events: HWEvent[]) {
  const st = b.hw;
  const live = !!st || b.units.some((x) => HW_UNITS.has(canon(x)) || HW_SKILLS.some((s) => x.skills.includes(s)) || x.hwTemp !== undefined);
  if (!live) return;
  const s = hwState(b);
  const mark = `${b.turn}:${u.team}`;
  if (s.phase !== mark) {
    s.phase = mark;
    // Snapshots for Temporal Recall (only the last few are kept).
    s.snaps[mark] = Object.fromEntries(b.units.filter((x) => x.team === u.team).map((x) => [x.uid, { x: x.x, y: x.y, hp: x.hp }]));
    const keys = Object.keys(s.snaps);
    for (const k of keys.slice(0, Math.max(0, keys.length - 4))) delete s.snaps[k];
    if (u.team === 'player') for (const t of [...s.timers]) if (--t.turns <= 0) { if (b.tiles[t.k] === 'flames' || b.tiles[t.k] === 'gloom') b.tiles[t.k] = t.revert; s.timers = s.timers.filter((x) => x !== t); }
  }
  if (!b.units.includes(u)) return;
  // Temporary units fade.
  if (u.hwTemp !== undefined && --u.hwTemp < 0) {
    b.units = b.units.filter((x) => x !== u);
    events.push({ uid: u.uid, heal: 0, damage: 0, source: u.hwKind === 'shadow' ? 'dissolves back into shadow' : u.hwKind === 'wall' ? 'crumbles into light' : 'fades away' });
    return;
  }
  const heal = (pct: number, source: string) => {
    const h = Math.min(u.stats.hp - u.hp, Math.ceil(u.stats.hp * pct));
    if (h > 0) { u.hp += h; events.push({ uid: u.uid, heal: h, damage: 0, source }); }
  };
  const foes = foesOf(b, u);
  // Cia: shadow reflections of enemy heroes.
  if (has(u, 'guardianOfTime') && b.turn % 3 === 2 && !b.units.some((x) => x.hwOwner === u.uid && x.hwKind === 'shadow')) {
    const t = foes.filter((e) => !e.hwTemp && !TEMPLATES[e.templateId ?? '']?.generic && unitDist(u, e) <= 5).sort((x, y) => unitDist(u, x) - unitDist(u, y))[0];
    const c = t && summon(b, u, shadowOf(b, t, 0.5 * (wields(u, 'shadows') ? 1.2 : 1)), 'shadow', 2);
    if (c) events.push({ uid: c.uid, heal: 0, damage: 0, source: `rises from ${t!.name}'s shadow to serve Cia` });
  }
  // Dragon Volga: the ground around him burns.
  if (has(u, 'dragonInferno')) for (const p of tilesInRange(b, u, 1, 1, u.size)) if (!unitAt(b, p.x, p.y)) setTimed(b, p.x, p.y, 'flames', 2);
  // Volga on burning ground: the fire feeds him.
  if (has(u, 'dragonsBlood') && onTiles(b, u, u, ['flames', 'lava'])) feedFire(u);
  // Manifested Ganon drinks the Malice around him.
  if (has(u, 'maliceIncarnateSkill')) {
    const pool = [...footprint(u.x, u.y, u.size), ...tilesInRange(b, u, 1, 1, u.size)].filter((p) => tileAt(b, p.x, p.y) === 'gloom' || tileAt(b, p.x, p.y) === 'gloomPool').slice(0, 3);
    if (pool.length) {
      const mult = inGroup(b, u, 'prophecyOfCalamity') ? 2 : 1;
      for (const p of pool) { const k = keyOf(b, p.x, p.y); const t = s.timers.find((q) => q.k === k); b.tiles[k] = t?.revert ?? 'plain'; s.timers = s.timers.filter((q) => q !== t); }
      heal(0.08 * pool.length * mult, `drinks ${pool.length} space${pool.length > 1 ? 's' : ''} of Malice`);
      buff(u, 'hwMaliceAbsorbed', 'Malice absorbed', 2, { str: 2 * pool.length, mag: 2 * pool.length });
    }
  }
  // The Heart of Annihilation heals on Malice ground.
  if (wears(u, 'maliceHeal') && onTiles(b, u, u, ['gloom', 'gloomPool'])) heal(0.15, 'the Heart of Annihilation');
  // Raphica: fliers near her ride the ancient winds.
  if (moveTypeOf(u) === 'flying' && alliesOf(b, u).some((a) => has(a, 'ancientWinds') && unitDist(u, a) <= 2)) buff(u, 'ancientWinds', 'Ancient Winds', 1, { mov: 2 });
  if (inGroup(b, u, 'wanderingCompanions')) buff(u, 'wanderingCompanions', 'Wandering Companions', 1, { mov: 1 });
  // Yves hides in the grass.
  if (has(u, 'smallButCourageous') && onTiles(b, u, u, ['forest', 'tallGrass', 'giantGrass', 'dryGrass']) && !foes.some((e) => unitDist(u, e) <= 1)) addStatus(u, 'veiled', 1);
  // The NecroDancer's beat: move on odd turns, strike on even turns.
  if (foes.some((e) => has(e, 'tyrantsRhythm') && unitDist(u, e) <= 3) && !u.isBoss) {
    if (b.turn % 2 === 1) { buff(u, 'hwOffBeat', 'Off the beat (move only)', 1); events.push({ uid: u.uid, heal: 0, damage: 0, source: 'can only move on this beat' }); }
    else { addStatus(u, 'root', 1); events.push({ uid: u.uid, heal: 0, damage: 0, source: 'can only strike on this beat' }); }
  }
}

/** Volga's Dragon's Blood: +4 STR for 2 turns each time fire touches him (up to +8). */
function feedFire(u: Unit) {
  const cur = u.buffs.find((x) => x.id === 'hwDragonsBlood')?.stats?.str ?? 0;
  buff(u, 'hwDragonsBlood', "Dragon's Blood", 2, { str: Math.min(8, cur + 4) });
}

// ───────────────────────── Combat ─────────────────────────

export interface HWMods { str: number; mag: number; skl: number; spd: number; def: number; res: number; hit: number; avoid: number; crit: number; dmg: number }

export function hwMods(b: Battle, u: Unit, pos: Pos, foe: Unit, initiating: boolean, w?: WeaponDef): HWMods {
  const m: HWMods = { str: 0, mag: 0, skl: 0, spd: 0, def: 0, res: 0, hit: 0, avoid: 0, crit: 0, dmg: 0 };
  if (!b.hw && !HW_SKILLS.some((s) => u.skills.includes(s) || foe.skills.includes(s)) && !w?.hw && u.team !== 'player') return m;
  const d = unitDist({ ...u, ...pos }, foe);
  // Octavo's Golden Lute: nearby enemies slow and soften.
  if (foesOf(b, u).some((e) => has(e, 'goldenLuteSkill') && unitDist(e, { ...u, ...pos }) <= 2 + (wields(e, 'lute') || inGroup(b, e, 'masterfulMusicians') ? 1 : 0))) { m.spd -= 3; m.res -= 3; }
  if (has(u, 'smallButCourageous') && foe.size > u.size) m.avoid += 25;
  if (u.team === 'player' && b.bonus === 'crossbowCorps' && d >= 2) m.hit += 15;
  if (d >= 2 && moveTypeOf(u) === 'flying' && alliesOf(b, u).some((a) => has(a, 'ancientWinds') && unitDist(a, { ...u, ...pos }) <= 2)) m.hit += 15;
  if (initiating && has(u, 'unseeingEye')) m.dmg += 3 * (u.hwCounter ?? 0);
  if (!initiating && wears(u, 'counterHit')) m.hit += 15;
  if (has(u, 'vesselOfDarkness') && onTiles(b, u, pos, ['gloom', 'gloomPool'])) { m.str += 5; m.mag += 5; m.def += 5; }
  if (wields(u, 'malice') && [...footprint(pos.x, pos.y, u.size), ...tilesInRange(b, pos, 1, 2, u.size)].some((p) => tileAt(b, p.x, p.y) === 'gloom')) m.mag += 3;
  if (wields(u, 'dragonFire') && !unitTags(foe).includes('fire') && !foe.skills.includes('dragonsBlood')) m.dmg += 5;
  if (inGroup(b, u, 'twoHalves')) { m.mag += 5; m.res += 5; }
  if (inGroup(b, u, 'corruptedMachines')) { m.def += 4; m.res += 4; }
  return m;
}

export function hwCannotAttack(b: Battle, atk: Unit): boolean {
  void b;
  return hasBuff(atk, 'hwOffBeat') || atk.hwKind === 'wall';
}

export function hwMultiplier(b: Battle, atk: Unit, def: Unit, magical: boolean, w: WeaponDef | undefined, element: Element | undefined, initiating: boolean): number {
  let m = 1;
  if (has(def, 'dragonsBlood') && element === 'fire') return 0;
  if (has(atk, 'demonicColossus')) m *= mechanical(def) || def.hwKind === 'wall' || def.race === 'vessel' ? 1.5 : def.size < atk.size ? 1.2 : 1;
  const rhythm = atk.hwRhythm ?? 0;
  if (rhythm && has(atk, 'rhythmMaster')) m *= 1 + 0.1 * rhythm;
  else if (rhythm && atk.team === 'player' && b.bonus === 'rhythmOfTheDungeon') m *= 1 + 0.05 * Math.min(4, rhythm);
  if (magical && has(atk, 'prophetOfDestruction')) m *= 1 + 0.08 * (atk.hwMalice ?? 0);
  if (has(atk, 'vesselOfDarkness') && (mechanical(def) || unitTags(def).includes('zonai'))) m *= 1.3;
  if (wears(atk, 'gloomCore') && (mechanical(def) || b.tiles[keyOf(b, def.x, def.y)] === 'gloom')) m *= 1.25;
  if (has(atk, 'vesselOfLight') && (w?.wild?.includes('zonai') || w?.hw?.includes('zonai'))) m *= 1.25;
  if (magical && wields(atk, 'protector')) m *= 1.15;
  if (element === 'dark' && atk.team === 'player' && b.bonus === 'darkSorcery') m *= 1.2;
  if ((element === 'dark' || element === 'fire') && inGroup(b, atk, 'armyOfDarkness')) m *= 1.25;
  if (!initiating) {
    if (atk.team === 'player' && b.bonus === 'unseeingBlades') m *= 1.25;
    if (hasBuff(atk, 'unseeingCounter')) m *= 1.5;
    if (wields(atk, 'valiance')) m *= 1.3;
    if (inGroup(b, atk, 'gloryToTheYiga')) m *= 1.25;
  }
  return m;
}

const isFire = (e?: Element) => e === 'fire';

export function hwAfterHit(b: Battle, by: Unit, target: Unit, dmg: number, w: WeaponDef | undefined, element?: Element): string[] {
  const lines: string[] = [];
  if (!b.hw && !HW_SKILLS.some((s) => by.skills.includes(s) || target.skills.includes(s)) && !w?.hw && !(by.team === 'player' && HW_BONUSES.has(b.bonus ?? ''))) return lines;
  hwState(b);
  // Rhythm: consecutive hits build up; a hit taken resets it.
  if (dmg > 0) {
    if (has(by, 'rhythmMaster')) by.hwRhythm = Math.min(5, (by.hwRhythm ?? 0) + 1);
    else if (by.team === 'player' && b.bonus === 'rhythmOfTheDungeon') by.hwRhythm = Math.min(4, (by.hwRhythm ?? 0) + 1);
    if (target.hwRhythm) target.hwRhythm = 0;
  }
  if (isFire(element) && has(target, 'dragonsBlood')) { feedFire(target); lines.push(`The flames only make ${target.name} stronger!`); }
  // Wizzro's Cursed Ring (and the ring itself).
  if (dmg > 0 && isMagicW(w) && (has(by, 'cursedRing') || wears(by, 'drain'))) {
    const pct = has(by, 'cursedRing') ? (wears(by, 'drain') ? 0.4 : 0.25) : 0.25;
    const h = Math.min(by.stats.hp - by.hp, Math.ceil(dmg * pct));
    if (h > 0) { by.hp += h; lines.push(`${by.name} drinks ${h} HP from the spell.`); }
  }
  if (has(by, 'corruptedMachinery') && mechanical(target) && target.hp > 0) { addStatus(target, 'silence', 2); addStatus(target, 'malice', 2); lines.push(`Malice seizes ${target.name}'s machinery: its abilities are disabled.`); }
  if (dmg > 0 && has(by, 'ancientThunderHW') && unitDist(by, target) <= 1) by.hwThunder = Math.min(3, (by.hwThunder ?? 0) + 1);
  if (has(by, 'dragonInferno')) burn(b, target, target.size);
  if (has(by, 'volcanicStrength') && unitDist(by, target) <= 1 && (dmg >= 15 || ['hammer', 'axe'].includes(w?.type ?? '') || w?.twoHanded)) burn(b, target, target.size);
  if (target.hp > 0 && dmg > 0 && ((wields(by, 'malice') && roll(b) < 30) || (by.team === 'player' && b.bonus === 'maliceProphecy' && roll(b) < 15))) addStatus(target, 'malice', 2);
  if (target.hp > 0 && wields(by, 'rhythmBreak')) buff(target, 'hwOffRhythm', 'Off the rhythm', 1, { spd: -3, skl: -3 });
  return lines;
}

export function hwAfterCombat(b: Battle, attacker: Unit, defender: Unit, landed: { atk: number; def: number }): { uid: string; dmg: number; hp: number; killed: boolean; by: string }[] {
  const out: { uid: string; dmg: number; hp: number; killed: boolean; by: string }[] = [];
  if (!b.hw && !HW_SKILLS.some((s) => attacker.skills.includes(s) || defender.skills.includes(s))) return out;
  // Sooga: successful counters charge the Unseeing Eye; attacking spends it.
  if (has(attacker, 'unseeingEye')) attacker.hwCounter = 0;
  if (has(defender, 'unseeingEye') && landed.def > 0 && defender.hp > 0) defender.hwCounter = Math.min(3, (defender.hwCounter ?? 0) + 1);
  // Rhythm: a miss resets it.
  if (attacker.hwRhythm && landed.atk === 0) attacker.hwRhythm = 0;
  // Linkle: a standard ranged attack hits a second target.
  if (has(attacker, 'crossbowSpecialist') && landed.atk > 0 && unitDist(attacker, defender) >= 2 && attacker.hp > 0) {
    const w = WEAPONS[attacker.weapons[0]];
    const e = foesOf(b, attacker).filter((x) => x !== defender && !x.hidden && unitDist(x, defender) <= 2 && w && unitDist(attacker, x) <= w.maxRange + 1)
      .sort((x, y) => x.hp - y.hp)[0];
    if (e) {
      const dmg = Math.min(e.hp, Math.max(1, Math.floor(landed.atk * 0.75 / (w?.brave ? 2 : 1))));
      e.hp -= dmg;
      const killed = e.hp <= 0;
      if (killed) { b.units = b.units.filter((x) => x !== e); if (!e.summoned) b.fallen.push(e); attacker.kills++; hwOnKill(b, attacker, e); }
      b.log.push(`${attacker.name}'s second bolt hits ${e.name}!`);
      out.push({ uid: e.uid, dmg, hp: e.hp, killed, by: attacker.uid });
    }
  }
  return out;
}

export function hwOnKill(b: Battle, by: Unit, victim: Unit) {
  const st = hwState(b);
  // Astor: every defeat near him is Malice for the orb.
  for (const a of b.units) {
    if (a === victim || !has(a, 'prophetOfDestruction') || unitDist(a, victim) > 3) continue;
    const n = 1 + (a.team === 'player' && b.bonus === 'maliceProphecy' ? 1 : 0) + (inGroup(b, a, 'prophecyOfCalamity') ? 1 : 0);
    a.hwMalice = Math.min(5, (a.hwMalice ?? 0) + n);
  }
  if (by.team === 'player' && victim.team !== by.team && has(by, 'singingShopkeeper') && !victim.summoned) st.rupees += 15;
}

/** Terrako: once per battle, an adjacent ally survives a fatal blow. */
export function hwSaveFromDeath(b: Battle, u: Unit): { line: string; heal: number } | null {
  const t = alliesOf(b, u).find((a) => has(a, 'guardianOfTheFuture') && !a.hwSaveUsed && unitDist(a, u) <= 1);
  if (!t) return null;
  t.hwSaveUsed = true;
  return { line: `${t.name} flings itself in the way: ${u.name} survives at 1 HP!`, heal: 0 };
}

/** Before the battle ends: summons vanish. */
export function warriorsBeforeFinish(b: Battle) {
  if (!b.hw && !b.units.some((u) => u.hwTemp !== undefined)) return;
  b.units = b.units.filter((u) => u.hwTemp === undefined);
  b.fallen = b.fallen.filter((u) => u.hwTemp === undefined);
  for (const u of [...b.units, ...b.fallen, ...(b.withdrawn ?? [])]) { delete u.hwRhythm; delete u.hwCounter; delete u.hwMalice; delete u.hwThunder; delete u.hwSaveUsed; }
}

/** Rupees earned and spent this battle (Frederick). */
export const hwBattleRupees = (b: Battle) => b.hw?.rupees ?? 0;

// ───────────────────────── Costs and data-driven abilities ─────────────────────────

const MUSIC = new Set(HW_MUSIC);
const TEMPORAL = new Set(HW_TEMPORAL);
const FRUIT = new Set(HW_FRUIT);
const ZONAI = new Set(HW_ZONAI);

export function hwCostMult(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  if (!b || u.team !== 'player') return 1;
  let m = 1;
  if (MUSIC.has(def.id) && inGroup(b, u, 'grandEnsemble')) m *= 0.75;
  if ((TEMPORAL.has(def.id) || def.wild?.tags?.includes('sacred')) && inGroup(b, u, 'futureRestored')) m *= 0.75;
  if (b.bonus === 'zonaiDevices' && (ZONAI.has(def.id) || def.wild?.tags?.some((t) => t === 'zonai' || t === 'mechanical'))) m *= 0.7;
  return m;
}

const ELEMENTAL = new Set(['fire', 'water', 'lightning', 'ice', 'wind']);
/** Damage multiplier for data-driven abilities (engine/wild.ts castWild) and this pack's special strikes. */
export function hwAbilityBoost(b: Battle, u: Unit, def: AbilityDef, spend = true): number {
  let m = 1;
  const s = def.wild;
  const el = s?.dmg?.element;
  if (MUSIC.has(def.id)) { if (u.team === 'player' && b.bonus === 'maestro') m *= 1.25; if (wields(u, 'lute')) m *= 1.25; }
  if ((el && ELEMENTAL.has(el)) || s?.tags?.some((t) => ELEMENTAL.has(t))) if (inGroup(b, u, 'ancientSagesHW')) m *= 1.3;
  if ((TEMPORAL.has(def.id) || s?.tags?.includes('mechanical')) && wields(u, 'protector')) m *= 1.25;
  if (FRUIT.has(def.id) && wields(u, 'fruit')) m *= 1.3;
  if (ZONAI.has(def.id) || s?.tags?.includes('zonai')) { if (wears(u, 'zonaiCore')) m *= 1.2; if (has(u, 'vesselOfLight')) m *= 1.25; }
  if (s?.dmg?.stat === 'mag' && has(u, 'prophetOfDestruction')) m *= 1 + 0.08 * (u.hwMalice ?? 0);
  if ((el === 'lightning' || s?.tags?.includes('lightning')) && u.hwThunder) { m *= 1 + 0.25 * u.hwThunder; if (spend) u.hwThunder = 0; }
  if (el === 'dark' && u.team === 'player' && b.bonus === 'darkSorcery') m *= 1.2;
  if ((el === 'dark' || el === 'fire') && inGroup(b, u, 'armyOfDarkness')) m *= 1.25;
  return m;
}

/** Gloom resistance: Manifested Ganon, the Forbidden Construct and the Heart of Annihilation are immune; the Corrupted Machines resist. */
export function hwGloomMult(b: Battle | undefined, u: Unit): number {
  if (has(u, 'maliceIncarnateSkill') || has(u, 'vesselOfDarkness') || wears(u, 'maliceHeal')) return 0;
  return b && inGroup(b, u, 'corruptedMachines') ? 0.5 : 1;
}

// ───────────────────────── Items ─────────────────────────

export const isFruitItem = (def?: ItemDef) => !!def && (def.kind === 'fruit' || /fruit/i.test(def.id));
/** Calamo: fruit is 50% stronger (the Wanderer's Sword: thrown fruit 30% more). */
export function hwAdjustItem<T extends ItemDef | undefined>(u: Unit, def: T): T {
  if (!def || !isFruitItem(def)) return def;
  let m = 1;
  if (has(u, 'resourcefulKorok')) m *= 1.5;
  if (wields(u, 'fruit') && def.kind === 'fruit') m *= 1.3;
  return m === 1 ? def : { ...def, power: Math.round(def.power * m) };
}
/** Calamo: 25% chance a fruit isn't used up (50% with the Wandering Companions). */
export function hwKeepsItem(b: Battle, u: Unit, def?: ItemDef): boolean {
  if (!has(u, 'resourcefulKorok') || !isFruitItem(def)) return false;
  return roll(b) < (inGroup(b, u, 'wanderingCompanions') ? 50 : 25);
}

// ───────────────────────── Special abilities ─────────────────────────

const SPECIAL = new Set(HW_SPECIAL);
export const isWarriorsAbility = (def: AbilityDef) => SPECIAL.has(def.id);
export const hwNeedsTile = (def: AbilityDef) => SPECIAL.has(def.id) && HW_AIM[def.id].target === 'tile';
export const hwNeedsTarget = (def: AbilityDef) => SPECIAL.has(def.id) && (HW_AIM[def.id].target === 'foe' || HW_AIM[def.id].target === 'ally');

const free = (b: Battle, u: Unit, x: number, y: number) => inBounds(b, x, y) && anchorCost(b, u, x, y) < INF && footprint(x, y, u.size).every((q) => { const o = unitAt(b, q.x, q.y); return !o || o === u; });
const DIGGABLE = new Set<Terrain>(['cracked', 'boulder', 'forest', 'tallTree', 'fallenLog', 'oreDeposit', 'rareOre', 'iceBlock', 'eoRock', 'eoBoulder', 'softEarthWall', 'pushBlock']);
const range = (def: AbilityDef, u: Unit, b: Battle): [number, number] => {
  const r = HW_AIM[def.id].range ?? [1, 1];
  return def.id === 'yigaTeleport' && inGroup(b, u, 'gloryToTheYiga') ? [r[0], r[1] + 2] : r;
};
const recallSnap = (b: Battle, a: Unit) => b.hw?.snaps[`${b.turn - 1}:${a.team}`]?.[a.uid];

export function hwTargets(b: Battle, u: Unit, def: AbilityDef): Unit[] {
  const aim = HW_AIM[def.id];
  const [lo, hi] = range(def, u, b);
  const inR = (x: Unit) => { const d = unitDist(u, x); return d >= lo && d <= hi; };
  if (aim.target === 'foe') {
    let list = foesOf(b, u).filter((e) => inR(e) && !e.hidden);
    if (def.id === 'shadowHeroSummoning') list = list.filter((e) => !e.hwTemp && e.size <= 3);
    if (def.id === 'mechanicalPossession') list = list.filter((e) => !e.isBoss && !e.isCommander);
    return list;
  }
  return [u, ...alliesOf(b, u)].filter((a) => (a === u ? lo === 0 : inR(a)) && (def.id !== 'temporalRecall' || (!!recallSnap(b, a) && !a.hwTemp)));
}

export function hwTiles(b: Battle, u: Unit, def: AbilityDef): Pos[] {
  const aim = HW_AIM[def.id];
  const [lo, hi] = range(def, u, b);
  const inR = tilesInRange(b, u, Math.max(1, lo), hi, u.size);
  if (def.id === 'shovelDig') return inR.filter((p) => DIGGABLE.has(tileAt(b, p.x, p.y)!) && !unitAt(b, p.x, p.y));
  if (def.id === 'sorceryWall' || def.id === 'dekuSpear') return inR.filter((p) => tileAt(b, p.x, p.y) !== 'wall' && !unitAt(b, p.x, p.y) && anchorCost(b, { ...u, size: 1, mounted: false } as Unit, p.x, p.y) < INF);
  if (aim.open) return inR.filter((p) => free(b, u, p.x, p.y));
  return inR;
}

export function hwUnusable(b: Battle, u: Unit, def: AbilityDef): string | null {
  if (!SPECIAL.has(def.id)) return null;
  const aim = HW_AIM[def.id];
  if (aim.target === 'tile' && !hwTiles(b, u, def).length) return def.id === 'shovelDig' ? 'Nothing to dig next to you' : 'No space in range';
  if ((aim.target === 'foe' || aim.target === 'ally') && !hwTargets(b, u, def).length) return def.id === 'temporalRecall' ? 'No ally can be recalled yet' : 'No target in range';
  switch (def.id) {
    case 'shatteringMagic': if (!b.units.some((x) => x.hwOwner === u.uid && (x.hwKind === 'wall' || x.hwKind === 'spear'))) return 'No barriers or constructs to detonate'; break;
    case 'dragonTransformation': if (!TEMPLATES.dragonVolga || !roomFor(b, u, TEMPLATES.dragonVolga.size)) return 'Not enough room to transform'; break;
    case 'sacrificialRestoration': if (!u.hwMalice && !b.units.some((x) => x.hwOwner === u.uid && x.hwKind === 'puppet')) return 'No Malice charges'; break;
    case 'rupeeToss': if (u.team === 'player' && b.rewardRupees + (b.bonusRupees ?? 0) + hwBattleRupees(b) < 20) return 'Not enough Rupees'; break;
    case 'malicePuppet': case 'rhythmicSummoning': case 'summoningGateSpell':
      if (b.units.filter((x) => x.hwOwner === u.uid && x.hwTemp !== undefined).length >= 3) return 'Too many summons on the field'; break;
  }
  return null;
}

export interface HWOutcome {
  hits: { uid: string; dmg: number; hp: number; killed: boolean; statuses: StatusKind[] }[];
  heals: { uid: string; amount: number }[];
  statuses: { uid: string; kind: StatusKind }[];
  cleansed: string[];
  buffed: string[];
  lines: string[];
  transformed?: string;
  warped?: { from: Pos; to: Pos };
  free?: boolean;
}

/** One strike of a special ability (this pack's multipliers apply). */
function strike(b: Battle, u: Unit, def: AbilityDef, e: Unit, out: HWOutcome, o: { stat?: 'str' | 'mag' | 'lck'; base?: number; mult?: number; vs?: 'def' | 'res'; element?: Element; weapon?: boolean; status?: { kind: StatusKind; turns: number; chance: number } } = {}) {
  if (e.hp <= 0 || !b.units.includes(e)) return;
  const s = effectiveStats(u);
  const w = WEAPONS[u.weapons[0]];
  const es = effectiveStats(e);
  const magical = o.stat === 'mag';
  const stat = o.stat === 'mag' ? s.mag : o.stat === 'lck' ? s.lck : s.str;
  const mods = hwMods(b, u, u, e, true, w);
  const vs = (o.vs ?? (magical ? 'res' : 'def')) === 'res' ? es.res : es.def;
  let dmg = (stat + (magical ? mods.mag : mods.str) + (o.base ?? 0) + (o.weapon ? w?.might ?? 0 : 0) + mods.dmg - vs) * (o.mult ?? 1);
  dmg *= hwMultiplier(b, u, e, magical, w, o.element ?? (o.weapon ? w?.element : undefined), true) * hwAbilityBoost(b, u, def, false);
  if (o.element && (RACES[e.race]?.weakTo ?? []).includes(o.element)) dmg *= 1.5;
  dmg = Math.max(1, Math.floor(dmg));
  if (has(e, 'dragonsBlood') && o.element === 'fire') dmg = 0;
  if (e.buffs.some((x) => x.barrier)) dmg = 0;
  if (dmg >= e.hp) { const sv = hwSaveFromDeath(b, e); if (sv) { out.lines.push(sv.line); dmg = e.hp - 1; } }
  e.hp -= Math.min(dmg, e.hp);
  if (dmg > 0) e.lastHitBy = u.uid;
  const killed = e.hp <= 0;
  const statuses: StatusKind[] = [];
  if (!killed && o.status && roll(b) < o.status.chance) { addStatus(e, o.status.kind, o.status.turns); statuses.push(o.status.kind); }
  out.hits.push({ uid: e.uid, dmg, hp: e.hp, killed, statuses });
  if (!killed) out.lines.push(...hwAfterHit(b, u, e, dmg, o.weapon ? w : undefined, o.element));
  else if (dmg > 0 && has(u, 'rhythmMaster')) u.hwRhythm = Math.min(5, (u.hwRhythm ?? 0) + 1);
  if (killed) {
    u.kills++;
    b.units = b.units.filter((x) => x !== e);
    if (!e.summoned) b.fallen.push(e);
    b.log.push(`${u.name} defeated ${e.name}.`);
    hwOnKill(b, u, e);
  }
}

const near = (b: Battle, u: Unit, p: Pos, r: number, size = 1) => foesOf(b, u).filter((e) => !e.hidden && unitDist(e, { ...u, x: p.x, y: p.y, size } as Unit) <= r);
const healPct = (out: HWOutcome, a: Unit, pct: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(a.stats.hp * pct)); if (h > 0) { a.hp += h; out.heals.push({ uid: a.uid, amount: h }); } };

export function castWarriors(b: Battle, u: Unit, def: AbilityDef, rng: RNG, target?: Unit, at?: Pos): HWOutcome | null {
  if (!isWarriorsAbility(def)) return null;
  const out: HWOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [], free: !!def.freeAction };
  hwState(b);
  if (def.perTurn) (u.turnUses ??= {})[`pt:${def.id}`] = b.turn;
  const dash = (p: Pos) => { out.warped = { from: { x: u.x, y: u.y }, to: { ...p } }; u.x = p.x; u.y = p.y; };
  const lvl = Math.max(1, u.level - 1);
  switch (def.id) {
    // ── Lana ──
    case 'sorceryWall': {
      const c = summon(b, u, fromArch(b, HW_SUMMONS.sorceryWallHW, lvl), 'wall', 4, at, 0);
      out.lines.push(c ? `${u.name} raises a Sorcery Wall (${c.stats.hp} HP).` : 'The wall won\'t hold there.');
      return out;
    }
    case 'dekuSpear': {
      const c = summon(b, u, fromArch(b, HW_SUMMONS.dekuSpearHW, lvl), 'spear', 3, at, 0);
      if (c && wields(u, 'constructs')) for (const k of ['str', 'skl'] as const) c.stats[k] = Math.round(c.stats[k] * 1.3);
      out.lines.push(c ? `A Deku Spear bursts out of the ground (${c.stats.hp} HP).` : 'Nothing grows there.');
      return out;
    }
    case 'summoningGateSpell': {
      const id = rng.pick(['moblin', 'lizalfos', 'darknut'].filter((x) => ENEMIES[x]));
      const c = id ? summon(b, u, fromArch(b, ENEMIES[id], lvl), 'gate', 3) : undefined;
      out.lines.push(c ? `A Summoning Gate opens: ${c.name} steps out to fight for ${u.name}.` : 'The gate opens onto nothing.');
      return out;
    }
    case 'shatteringMagic': {
      const mine = b.units.filter((x) => x.hwOwner === u.uid && (x.hwKind === 'wall' || x.hwKind === 'spear'));
      const hit = new Set<Unit>();
      for (const c of mine) { for (const e of near(b, u, c, 1, c.size)) hit.add(e); b.units = b.units.filter((x) => x !== c); }
      for (const e of hit) strike(b, u, def, e, out, { stat: 'mag', base: 6, element: 'light' });
      out.lines.push(`${u.name} shatters ${mine.length} construct${mine.length > 1 ? 's' : ''}: ${hit.size} foe${hit.size === 1 ? '' : 's'} caught in the blast.`);
      return out;
    }
    // ── Cia ──
    case 'shadowHeroSummoning': {
      const c = summon(b, u, shadowOf(b, target!, 0.7 * (wields(u, 'shadows') ? 1.2 : 1)), 'shadow', 3);
      out.lines.push(c ? `${target!.name}'s shadow peels away and kneels before ${u.name}.` : 'The shadow finds no room to stand.');
      return out;
    }
    // ── Linkle, Volga, Ganon, Agraston, Ardi, the Forbidden Construct, Yves: dashes ──
    case 'pegasusKick': case 'flamingCharge': case 'demonicCharge': case 'wildCrash': case 'electricRush': case 'darkAerialAssault': case 'courageousLeap': case 'infernalDive': {
      const from = { x: u.x, y: u.y };
      dash(at!);
      const foes = near(b, u, u, 1, u.size);
      const o: Parameters<typeof strike>[5] = def.id === 'flamingCharge' ? { base: 5, element: 'fire' } : def.id === 'demonicCharge' ? { base: 5 } : def.id === 'wildCrash' || def.id === 'pegasusKick' ? { base: 4 }
        : def.id === 'electricRush' ? { stat: 'mag', base: 4, element: 'lightning' } : def.id === 'darkAerialAssault' ? { stat: 'mag', base: 5, element: 'dark' }
        : def.id === 'infernalDive' ? { stat: 'mag', base: 5, element: 'fire' } : { base: 3 };
      const boost = def.id === 'electricRush' && u.hwThunder ? 1 + 0.25 * u.hwThunder : 1;
      if (def.id === 'electricRush') u.hwThunder = 0;
      for (const e of foes) { strike(b, u, def, e, out, { ...o, mult: boost }); if (def.id === 'demonicCharge' && e.hp > 0) pushAway(b, e, u, 1); }
      if (def.id === 'flamingCharge') burn(b, from, u.size);
      if (def.id === 'infernalDive') for (const p of tilesInRange(b, u, 1, 1, u.size)) if (!unitAt(b, p.x, p.y)) setTimed(b, p.x, p.y, 'flames', 2);
      out.lines.push(`${u.name}: ${def.name}!${foes.length ? ` ${foes.length} foe${foes.length > 1 ? 's' : ''} hit.` : ''}`);
      return out;
    }
    case 'yigaTeleport': case 'beatDash': dash(at!); out.lines.push(def.id === 'yigaTeleport' ? `${u.name} vanishes in a puff of smoke.` : `${u.name} dashes on the beat.`); return out;
    // ── Volga ──
    case 'dragonTransformation': {
      const before = u.name;
      const boss = u.isBoss;
      transformInto(b, u, 'dragonVolga');
      u.isBoss = boss;
      (u.usedAbilities ??= []).push(def.id);
      out.transformed = before;
      out.lines.push('Volga roars, and the knight is gone: Dragon Volga takes to the air!');
      return out;
    }
    // ── Wizzro ──
    case 'soulDrain': {
      const t = target!;
      const hp = t.hp;
      strike(b, u, def, t, out, { stat: 'mag', base: 5, element: 'dark' });
      const dealt = hp - Math.max(0, t.hp);
      const h = Math.min(u.stats.hp - u.hp, Math.ceil(dealt / 2));
      if (h > 0) { u.hp += h; out.heals.push({ uid: u.uid, amount: h }); }
      out.lines.push(`${u.name} drains ${t.name}'s soul.`);
      return out;
    }
    // ── Terrako ──
    case 'temporalRecall': {
      const t = target!;
      const snap = recallSnap(b, t)!;
      const from = { x: t.x, y: t.y };
      if ((snap.x !== t.x || snap.y !== t.y) && free(b, t, snap.x, snap.y)) { t.x = snap.x; t.y = snap.y; if (t === u) out.warped = { from, to: { x: t.x, y: t.y } }; }
      const was = t.hp;
      t.hp = Math.min(t.stats.hp, Math.max(t.hp, snap.hp));
      if (t.hp > was) out.heals.push({ uid: t.uid, amount: t.hp - was });
      out.buffed.push(t.uid);
      out.lines.push(`Time folds back around ${t.name}: it stands where it stood a turn ago${t.hp > was ? `, ${t.hp - was} HP restored` : ''}.`);
      return out;
    }
    case 'timeGate': {
      let n = 0;
      for (let i = 0; i < 2; i++) { const a = ENEMIES.guardianScout2 ?? ENEMIES.guardianScout1; if (a && summon(b, u, fromArch(b, a, lvl), 'future', 3)) n++; }
      out.lines.push(n ? `A Time Gate opens: ${n} Guardian${n > 1 ? 's' : ''} from the future arrive.` : 'The gate flickers and closes.');
      return out;
    }
    // ── Sooga ──
    case 'swordsOfValianceTech': {
      const n = u.hwCounter ?? 0;
      strike(b, u, def, target!, out, { base: 6 + 4 * n });
      u.hwCounter = 0;
      out.lines.push(`${u.name}'s Swords of Valiance${n ? ` (${n} charge${n > 1 ? 's' : ''})` : ''}!`);
      return out;
    }
    // ── Astor ──
    case 'malicePuppet': {
      const a = ENEMIES.bokoblin;
      const c = a ? summon(b, u, fromArch(b, a, lvl), 'puppet', 3) : undefined;
      if (c) { c.name = 'Malice Puppet'; addStatus(c, 'malice', 1); c.statuses = c.statuses.filter((s) => s.kind !== 'malice'); }
      out.lines.push(c ? `Malice gathers into a puppet at ${u.name}'s feet.` : 'The Malice finds no shape.');
      return out;
    }
    case 'sacrificialRestoration': {
      const puppets = b.units.filter((x) => x.hwOwner === u.uid && x.hwKind === 'puppet');
      b.units = b.units.filter((x) => !puppets.includes(x));
      const pct = 0.1 + 0.08 * (u.hwMalice ?? 0) + 0.1 * puppets.length;
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= 2)) healPct(out, a, pct);
      out.lines.push(`${u.name} spends ${u.hwMalice ?? 0} Malice${puppets.length ? ` and ${puppets.length} puppet${puppets.length > 1 ? 's' : ''}` : ''} to restore his allies.`);
      u.hwMalice = 0;
      return out;
    }
    case 'blightSummoning': {
      const id = rng.pick(['waterblight', 'fireblight', 'windblight', 'thunderblight'].filter((x) => BOSSES[x]));
      const c = id ? makeEnemy(BOSSES[id], b.world, lvl, `hw${b.uidCounter++}`, rng) : undefined;
      if (c) {
        for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) c.stats[k] = Math.round(c.stats[k] * 0.5);
        c.stats.hp = c.hp = Math.round(c.stats.hp * 0.5);
        c.name = `${c.name} (summoned)`;
      }
      const s = c && summon(b, u, c, 'blight', 3);
      out.lines.push(s ? `"Rise!" ${s.name} answers ${u.name}'s call.` : 'The Blight finds no room to rise.');
      return out;
    }
    // ── Harbinger Ganon ──
    case 'maliceField': case 'gloomProjection': {
      const turns = def.id === 'gloomProjection' && wears(u, 'gloomCore') ? 5 : 3;
      corrupt(b, at!, 1, turns);
      for (const e of near(b, u, at!, 1)) strike(b, u, def, e, out, { stat: 'mag', base: def.id === 'maliceField' ? 3 : 4, element: 'dark' });
      out.lines.push(`${def.name}: Malice floods the ground for ${turns} turns.`);
      return out;
    }
    case 'mechanicalPossession': {
      const t = target!;
      if (mechanical(t)) { t.team = u.team; t.commanded = 2; t.moved = t.acted = true; if (u.team === 'player') t.npc = true; out.lines.push(`Malice pours into ${t.name}: it fights for ${u.name} now.`); }
      else { addStatus(t, 'stun', 1); out.statuses.push({ uid: t.uid, kind: 'stun' }); out.lines.push(`${t.name} is seized by Malice and can't move.`); }
      return out;
    }
    // ── Manifested Ganon ──
    case 'corruptionBurst': {
      for (const e of near(b, u, u, 2, u.size)) strike(b, u, def, e, out, { stat: 'mag', base: 4, element: 'dark' });
      for (const p of tilesInRange(b, u, 1, 1, u.size)) if (!unitAt(b, p.x, p.y)) setTimed(b, p.x, p.y, 'gloom', 3);
      out.lines.push('Malice bursts out across the ground.');
      return out;
    }
    // ── Calamo ──
    case 'bombFlowerToss': {
      for (const e of near(b, u, at!, 1)) strike(b, u, def, e, out, { base: 5, element: 'fire' });
      out.lines.push(`${u.name} lobs a bomb flower!`);
      return out;
    }
    case 'elementalFruitBarrage': {
      const t = target!;
      const half = Math.floor(effectiveStats(u).str / 2) - effectiveStats(u).str;
      for (const [el, st] of [['fire', 'burn'], ['ice', 'freeze'], ['lightning', 'shock']] as const) strike(b, u, def, t, out, { base: 4 + half, element: el, status: { kind: st, turns: 1, chance: 20 } });
      out.lines.push(`${u.name} pelts ${t.name} with fire, ice and shock fruit!`);
      return out;
    }
    // ── Knight Construct ──
    case 'zonaiWeaponFusion': {
      const core = wears(u, 'zonaiCore');
      buff(u, 'zonaiWeaponFusion', 'Zonai Fusion', core ? 4 : 3, { str: core ? 9 : 5 });
      out.buffed.push(u.uid);
      out.lines.push(`${u.name} fuses a Zonai device onto its blade.`);
      return out;
    }
    // ── Agraston ──
    case 'eruptingStrike': {
      strike(b, u, def, target!, out, { base: 6, element: 'fire' });
      burn(b, target!, target!.size);
      out.lines.push(`${u.name}'s blow erupts!`);
      return out;
    }
    // ── Qia ──
    case 'torrentialWave': case 'cycloneSweep': {
      const r = def.id === 'torrentialWave' ? 2 : 1;
      for (const e of near(b, u, u, r, u.size)) { strike(b, u, def, e, out, def.id === 'torrentialWave' ? { stat: 'mag', base: 4, element: 'water' } : { base: 4, element: 'water' }); if (def.id === 'torrentialWave' && e.hp > 0) pushAway(b, e, u, 1); }
      if (has(u, 'ancientWaters')) for (const a of [u, ...alliesOf(b, u)].filter((x) => aquatic(x) && unitDist(u, x) <= r)) healPct(out, a, 0.15);
      out.lines.push(`${u.name}: ${def.name}!`);
      return out;
    }
    // ── Cadence ──
    case 'rhythmicStrike': strike(b, u, def, target!, out, { base: 3, weapon: true }); out.lines.push(`${u.name} strikes on the beat.`); return out;
    case 'dungeonDancer': {
      const foes = near(b, u, u, 1, u.size);
      for (const e of foes) strike(b, u, def, e, out, { weapon: true, mult: 0.8 });
      out.lines.push(`${u.name} dances through ${foes.length} foe${foes.length === 1 ? '' : 's'}.`);
      return out;
    }
    case 'perfectTempo': {
      buff(u, 'perfectTempo', 'Perfect Tempo', 2, { skl: 5, spd: 5 });
      u.hwRhythm = Math.min(5, (u.hwRhythm ?? 0) + 2);
      out.buffed.push(u.uid);
      out.lines.push(`${u.name} finds the perfect tempo (rhythm ×${u.hwRhythm}).`);
      return out;
    }
    case 'shovelDig': {
      const k = keyOf(b, at!.x, at!.y);
      b.tiles[k] = 'plain';
      out.lines.push(`${u.name} digs straight through.`);
      return out;
    }
    // ── Octavo ──
    case 'enchantedPerformance': {
      const extra = inGroup(b, u, 'masterfulMusicians') ? 1 : 0;
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= 2 + extra)) { buff(a, 'enchantedPerformance', 'Enchanted Performance', 2 + extra, { mag: 3, spd: 3 }); out.buffed.push(a.uid); }
      out.lines.push(`${u.name} plays an enchanted tune.`);
      return out;
    }
    case 'rhythmicSummoning': {
      const a = ENEMIES.stalfos;
      const c = a ? summon(b, u, fromArch(b, a, lvl), 'dancer', 3 + (inGroup(b, u, 'masterfulMusicians') ? 1 : 0)) : undefined;
      out.lines.push(c ? `A Stalfos dances up out of the ground to ${u.name}'s music.` : 'Nothing answers the music.');
      return out;
    }
    // ── Yves ──
    case 'burrowHW': addStatus(u, 'veiled', 1); buff(u, 'burrowHW', 'Burrowed', 1, { def: 4 }); out.buffed.push(u.uid); out.lines.push(`${u.name} burrows out of sight.`); return out;
    // ── Frederick ──
    case 'rupeeToss': {
      const st = hwState(b);
      if (u.team === 'player') st.rupees -= 20;
      strike(b, u, def, target!, out, { stat: 'lck', base: 8 });
      out.lines.push(`${u.name} throws ₹20 at ${target!.name}. No refunds.`);
      return out;
    }
  }
  return null;
}

/** Seafoam Surge (Ancient Waters): aquatic allies get the surge twice. Called after the data-driven heal. */
export function hwAfterAbility(b: Battle, u: Unit, def: AbilityDef, heals: { uid: string; amount: number }[]) {
  if (def.id !== 'seafoamSurge' || !has(u, 'ancientWaters')) return;
  for (const a of [u, ...alliesOf(b, u)].filter((x) => aquatic(x) && unitDist(u, x) <= 2)) {
    const h = Math.min(a.stats.hp - a.hp, Math.ceil(a.stats.hp * 0.15));
    if (h > 0) { a.hp += h; heals.push({ uid: a.uid, amount: h }); }
  }
}

/** Enemy AI: the villains aim their abilities. */
export function hwEnemyCast<R>(b: Battle, u: Unit, usable: (d: AbilityDef) => boolean, cast: (id: string, target?: string, at?: Pos) => R | null, abilities: Record<string, AbilityDef>): R | null {
  if (u.team !== 'enemy') return null;
  const foes = foesOf(b, u).filter((e) => !e.hidden);
  for (const id of HW_ENEMY_CASTS) {
    if (!u.abilities.includes(id)) continue;
    const def = abilities[id];
    if (!def || !usable(def)) continue;
    const s = def.wild;
    if (s) {
      if (s.target === 'foes' && foes.filter((e) => unitDist(u, e) <= (s.radius ?? 1)).length < (def.oncePerBattle ? 2 : 1)) continue;
      if (s.target === 'self' && !foes.some((e) => unitDist(u, e) <= 4)) continue;
      if (s.target === 'foe') {
        const [lo, hi] = s.range ?? [1, 1];
        const t = foes.filter((e) => { const d = unitDist(u, e); return d >= lo && d <= hi; }).sort((x, y) => x.hp - y.hp)[0];
        if (!t) continue;
        const r = cast(id, t.uid);
        if (r) return r;
        continue;
      }
      const r = cast(id);
      if (r) return r;
      continue;
    }
    const aim = HW_AIM[id];
    if (!aim) continue;
    if (aim.target === 'self' && !foes.some((e) => unitDist(u, e) <= 4)) continue;
    if (aim.target === 'foe') { const t = hwTargets(b, u, def).sort((x, y) => x.hp - y.hp)[0]; if (!t) continue; const r = cast(id, t.uid); if (r) return r; continue; }
    if (aim.target === 'tile') {
      const foe = foes.sort((x, y) => unitDist(u, x) - unitDist(u, y))[0];
      const t = foe && hwTiles(b, u, def).sort((p, q) => unitDist(foe, { ...u, ...p }) - unitDist(foe, { ...u, ...q }))[0];
      if (!t) continue;
      const r = cast(id, undefined, t);
      if (r) return r;
      continue;
    }
    const r = cast(id);
    if (r) return r;
  }
  return null;
}

/** Charges and summons for the battle view's unit panel. */
export function hwStatus(b: Battle, u: Unit): string | null {
  const parts: string[] = [];
  if (u.hwRhythm) parts.push(`Rhythm ×${u.hwRhythm}`);
  if (u.hwCounter) parts.push(`Unseeing Eye ${u.hwCounter}/3`);
  if (u.hwMalice) parts.push(`Malice ${u.hwMalice}/5`);
  if (u.hwThunder) parts.push(`Ancient Thunder ${u.hwThunder}/3`);
  if (u.hwTemp !== undefined) parts.push(`Summoned (${u.hwTemp + 1} turn${u.hwTemp ? 's' : ''} left)`);
  if (has(u, 'guardianOfTheFuture')) parts.push(u.hwSaveUsed ? 'Guardian of the Future used' : 'Guardian of the Future ready');
  void b;
  return parts.length ? parts.join(' · ') : null;
}

/** The pack's units and skills (most hooks do nothing in battles without them). */
const HW_UNITS = new Set(['lana', 'cia', 'linkle', 'volga', 'wizzro', 'dragonVolga', 'ganonWarriors', 'terrako', 'astor', 'harbingerGanon', 'calamityGanonManifested', 'calamo',
  'knightConstruct', 'raphica', 'agraston', 'qia', 'ardi', 'forbiddenConstruct', 'cadence', 'octavo', 'yves', 'frederick', 'necrodancer', 'sooga']);
const HW_SKILLS = ['whiteSorceress', 'guardianOfTime', 'crossbowSpecialist', 'dragonsBlood', 'cursedRing', 'dragonInferno', 'demonicColossus', 'guardianOfTheFuture', 'unseeingEye',
  'prophetOfDestruction', 'corruptedMachinery', 'maliceIncarnateSkill', 'resourcefulKorok', 'vesselOfLight', 'ancientWinds', 'volcanicStrength', 'ancientWaters', 'ancientThunderHW',
  'vesselOfDarkness', 'rhythmMaster', 'goldenLuteSkill', 'smallButCourageous', 'singingShopkeeper', 'tyrantsRhythm'];
const HW_BONUSES = new Set(['whiteSorcery', 'darkSorcery', 'crossbowCorps', 'unseeingBlades', 'maliceProphecy', 'zonaiDevices', 'rhythmOfTheDungeon', 'maestro']);
