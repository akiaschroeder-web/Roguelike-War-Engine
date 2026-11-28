// The Super Smash Bros. pack battle rules (docs/smash-pack-spec.md): the Final Smash gauge (section 18, on the deity
// ultimate framework of engine/divine.ts), the fighters' personal skills and character mechanics (sections 1-15 and
// 21: Aura, Revenge, the KO Meter, the Limit and Rebellion gauges, Copy Abilities, Weapon Copy, the Monado Arts,
// Command Selection, mining and crafting, the transformations and summons), the bosses' kits, the commanders' bonuses,
// the group supports and the Smash battlefield spaces (section 22). Everything is simplified: see the pack doc's build
// notes and the report for what was approximated. Hooks are called from battle.ts, combat.ts, abilities.ts, items.ts,
// status.ts, wild.ts and run.ts; all of them do nothing in battles without anything from this pack (smLive).

import { ABILITIES, ITEMS, TEMPLATES, WEAPONS, artFor } from '../data/registry';
import { FINAL_SMASHES, MONADO_ARTS, SMASH_AIM } from '../content/smash';
import { SKILLS as SM_SKILL_LIST } from '../content/smash/units';
import { abilityTargets, abilityTiles } from './abilities';
import { isDeity } from './divine';
import { anchorCost, footDist, footprint, inBounds, keyOf, tilesInRange, unitAt, unitDist } from './grid';
import { RNG } from './rng';
import { INF } from './rules';
import { addStatus, STATUS_INFO } from './status';
import { supportKey } from './supports';
import { restoreForm, roomFor, transformInto } from './transform';
import { activeGear, effectiveStats, makeEnemyFromTemplate, moveTypeOf, prepareForBattle, unitTags } from './units';
import { pullToward, pushAway } from './windwaker';
import type { AbilityDef, Battle, Element, Pos, StatusKind, Terrain, Unit, WeaponDef } from './types';

declare module './types' {
  interface Battle {
    /** Smash pack battle state. */
    smash?: SmashState;
  }
  interface Unit {
    /** The Final Smash gauge (0-100). */
    smGauge?: number;
    /** Per-battle counters: Flower Power, Galaxia Mastery, Bonus Fruit, meals, Revenge, the KO Meter, Limit, Rebellion. */
    smStacks?: number;
    smRevenge?: number;
    smKo?: number;
    smLimit?: number;
    smRebellion?: number;
    smMeals?: number;
    smFruit?: number;
    /** K. Rool's Belly Armor: physical damage it has absorbed this battle. */
    smBelly?: number;
    /** Kirby's copied ability. */
    smCopied?: string;
    /** Mega Man: abilities learned for good with Weapon Copy. */
    smCopies?: number;
    /** A temporary summon (Pikmin, a Pokémon, a Luma, Arsène, a puppet, a swarm manifestation): turns left and owner. */
    smTemp?: number;
    smOwner?: string;
    /** A temporary form (a Final Smash transformation): turns left before it reverts. */
    smForm?: number;
    /** A light or dark puppet (World of Light). */
    smPuppet?: 'light' | 'dark';
    /** Master Shadow's copy (darkened). */
    smShadow?: boolean;
    /** A Smash boss in its encounter: the share of its damage it deals. */
    smManifest?: number;
    /** Where it stood at the start of its last phase (R.O.B.'s Robotic Energy). */
    smLastPos?: string;
    /** Pocket: a stored projectile, thrown back on the next attack. */
    smPocket?: number;
  }
}

export interface SmashState {
  /** Last phase processed (`turn:team`). */
  phase?: string;
  /** Pokémon Switch's place in the rotation, by trainer uid. */
  switchAt: Record<string, number>;
  /** The encounter set up by engine/smashRun.ts (a boss trial, a rescue). */
  trial?: string;
  /** Damage the bosses' manifestations have dealt each commander this phase (`uid@turn:team`). */
  capped?: Record<string, number>;
}

export const smState = (b: Battle): SmashState => (b.smash ??= { switchAt: {} });
const SM_SKILLS = new Set(SM_SKILL_LIST.map((s) => s.id));
const SM_BONUSES = new Set(['smJumpFire', 'smKoopaDefense', 'smKongMight', 'smEnergyThrift', 'smCopyHealing', 'smStarFoxAim', 'smPokemonLeague', 'smSwordAccuracy', 'smTactician',
  'smProfessorXp', 'smAngelFlight', 'smDivineProtection', 'smPsiThrift', 'smMonadoEnhance', 'smFalconCharge', 'smPikminPower', 'smStealthTraps', 'smArmySpeed', 'smMechRegen',
  'smMartialThrift', 'smHeavyBlades', 'smPhantomCrit', 'smCrafting', 'smKeybladeLight', 'smOneWingedMagic', 'smDevilCounter', 'smTerrainMaster', 'smDestruction',
  'smStructural', 'smDimensional', 'smSwarmThrift', 'smLightPuppets', 'smDarkCorruption']);
const has = (u: Unit, s: string) => u.skills.includes(s);
const tid = (u: Unit) => u.templateId ?? u.bossId ?? u.artId ?? '';
const SM_ID = /^sm[A-Z]/;
const hasBuff = (u: Unit, id: string) => u.buffs.some((x) => x.id === id);
const foesOf = (b: Battle, u: Unit) => b.units.filter((e) => e.team !== u.team && !e.captive);
const alliesOf = (b: Battle, u: Unit) => b.units.filter((a) => a !== u && a.team === u.team && !a.captive);
const wields = (u: Unit, tag: string) => !!WEAPONS[u.weapons[0]]?.sm?.includes(tag);
const wears = (u: Unit, tag: string) => activeGear(u).some((g) => g.sm?.includes(tag));
const tileAt = (b: Battle, x: number, y: number): Terrain | undefined => (inBounds(b, x, y) ? b.tiles[keyOf(b, x, y)] : undefined);
const tileOf = (b: Battle, u: Unit) => tileAt(b, u.x, u.y);
const bonusOf = (b: Battle, u: Unit) => (u.team === 'player' ? b.bonus ?? '' : '');
const groupsOf = (b: Battle, u: Unit) => (u.team === 'player' ? b.groupSupports ?? [] : []);
function buff(u: Unit, id: string, name: string, turns: number, stats: Record<string, number> = {}, barrier = false) {
  u.buffs = u.buffs.filter((x) => x.id !== id);
  u.buffs.push({ id, name, turns, stats, ...(barrier ? { barrier: true } : {}) });
}
function roll(b: Battle): number {
  const r = new RNG(b.rngState);
  const v = r.int(0, 99);
  b.rngState = r.state;
  return v;
}
const ordinary = (e: Unit) => !e.isBoss && !e.bossId && !e.isCommander && !isDeity(e) && !e.vip;

/** Group supports (section 26; members in content/supports). */
const GROUP_MEMBERS: Record<string, string[]> = {
  superMarioBros: ['mario', 'luigi'], mushroomRoyalty: ['mario', 'luigi', 'peach', 'daisy'], koopaRoyalFamily: ['bowser', 'bowserJr'], kongFamily: ['donkeyKong', 'diddyKong'],
  dreamLandDefenders: ['kirby', 'metaKnight', 'kingDedede'], teamStarFox: ['fox', 'falco'], pokemonChampions: ['pikachu', 'lucario', 'greninja', 'charizard'],
  trainersTeam: ['pokemonTrainer', 'squirtle', 'ivysaur', 'charizard'], heroKings: ['marth', 'chrom', 'lucina'], tacticalLegends: ['robin', 'byleth', 'ike'],
  angelsOfSkyworld: ['pit', 'darkPit', 'palutena'], psychicChildren: ['ness', 'lucas'], aegisTrinity: ['shulk', 'pyra', 'mythra'], iceClimbers: ['popo', 'nana'],
  streetFighters: ['ryu', 'ken'], fightingLegends: ['ryu', 'ken', 'terry', 'kazuya'], belmontClan: ['simon', 'richter'], mechanicalLegends: ['megaMan', 'rob', 'terrako', 'knightConstruct'],
  legendarySwordsmen: ['cloud', 'ike', 'heroOfTwilight'], championsOfLight: ['mario', 'kirby', 'link', 'sora'], ultimateVillains: ['bowser', 'ganondorf', 'ridley', 'kingKRool', 'sephiroth'],
  theTwoHands: ['masterHand', 'crazyHand'], mastersOfSmash: ['masterHand', 'crazyHand', 'masterCore'], subspaceLords: ['tabuu', 'masterHand', 'masterCore'],
  eternalConflict: ['galeem', 'dharkon'], creatorsAndDestroyers: ['goddessDin', 'goddessNayru', 'goddessFarore', 'galeem', 'dharkon'],
};
export const SMASH_GROUPS = Object.keys(GROUP_MEMBERS);
/** Forms count as their character (Master Core's forms, the Mega Evolutions, the Super forms). */
const canon = (u: Unit) => TEMPLATES[tid(u)]?.formOf ?? u.originalForm?.templateId ?? tid(u).replace(/Boss$/, '');
const inGroup = (b: Battle, u: Unit, g: string) => groupsOf(b, u).includes(g) && GROUP_MEMBERS[g].includes(canon(u));

const smUnit = (u: Unit) => u.skills.some((s) => SM_SKILLS.has(s)) || !!WEAPONS[u.weapons[0]]?.sm || activeGear(u).some((g) => !!g.sm)
  || u.buffs.some((x) => SM_ID.test(x.id)) || u.smTemp !== undefined || u.smGauge !== undefined || !!u.smPuppet;
const quiet = new WeakMap<Battle, string>();
/** Does anything from this pack take part in this battle? */
export function smLive(b: Battle): boolean {
  if (b.smash) return true;
  const k = `${b.turn}:${b.phase}:${b.units.length}`;
  if (quiet.get(b) === k) return false;
  if (SM_BONUSES.has(b.bonus ?? '') || (b.groupSupports ?? []).some((g) => g in GROUP_MEMBERS) || b.units.some(smUnit)) { smState(b); return true; }
  quiet.set(b, k);
  return false;
}

// ───────────────────────── The Final Smash gauge ─────────────────────────

const hasFinal = (u: Unit) => u.abilities.some((id) => FINAL_SMASHES.has(id));
export const gaugeOf = (u: Unit) => u.smGauge ?? 0;
export function fillGauge(b: Battle, u: Unit, n: number) {
  if (!hasFinal(u) || n <= 0 || u.usedAbilities?.some((id) => FINAL_SMASHES.has(id))) return;
  const before = gaugeOf(u);
  u.smGauge = Math.min(100, before + Math.round(n));
  if (before < 100 && u.smGauge >= 100) b.log.push(`${u.name}'s Final Smash is ready!`);
}

// ───────────────────────── Summons ─────────────────────────

function freeSpot(b: Battle, c: Unit, near: Pos & { size: number }, reach = 3): Pos | undefined {
  for (let d = 1; d <= reach; d++) {
    const spot = tilesInRange(b, near, d, d, near.size).find((p) => anchorCost(b, c, p.x, p.y) < INF && footprint(p.x, p.y, c.size).every((f) => inBounds(b, f.x, f.y) && !unitAt(b, f.x, f.y)));
    if (spot) return spot;
  }
  return undefined;
}
const free = (b: Battle, u: Unit, x: number, y: number) => inBounds(b, x, y) && anchorCost(b, u, x, y) < INF && footprint(x, y, u.size).every((q) => { const o = unitAt(b, q.x, q.y); return !o || o === u; });
const soften = (u: Unit, f: number) => { for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.max(1, Math.round(u.stats[k] * f)); u.stats.hp = u.hp = Math.max(1, Math.round(u.stats.hp * f)); };

/** A temporary unit on the owner's side (computer-controlled on the player's side). */
export function summonUnit(b: Battle, owner: Unit, id: string, turns: number, f = 1, extra: Partial<Unit> = {}): Unit | undefined {
  if (!TEMPLATES[id] || isDeity(id)) return undefined;
  const c = prepareForBattle(makeEnemyFromTemplate(id, Math.max(1, owner.level - 1), `sm${b.uidCounter++}`, new RNG(b.rngState + b.uidCounter)));
  const spot = freeSpot(b, c, owner);
  if (!spot) return undefined;
  if (f !== 1) soften(c, f);
  Object.assign(c, { x: spot.x, y: spot.y, team: owner.team, ai: 'aggressive', moved: true, acted: true, summoned: true, ephemeral: true, npc: owner.team === 'player',
    smTemp: turns, smOwner: owner.uid, isBoss: false, isCommander: false, ...extra });
  b.units.push(c);
  return c;
}
const summonsOf = (b: Battle, u: Unit) => b.units.filter((x) => x.smOwner === u.uid && x.smTemp !== undefined);

function revertForm(b: Battle, u: Unit) {
  if (!u.originalForm) return;
  const wasBoss = u.isBoss;
  Object.assign(u, restoreForm(u));
  delete u.originalForm;
  delete u.smForm;
  u.isBoss = wasBoss;
  b.log.push(`${u.name} returns to normal.`);
}
/** Change form (returns false when there is no room). */
function becomes(b: Battle, u: Unit, id: string, turns?: number): boolean {
  const t = TEMPLATES[id];
  if (!t || !roomFor(b, u, t.size === 0 ? 1 : t.size)) return false;
  const wasBoss = u.isBoss, gauge = u.smGauge, used = u.usedAbilities;
  transformInto(b, u, id);
  u.isBoss = wasBoss;
  u.smGauge = gauge;
  u.usedAbilities = used;
  if (turns) u.smForm = turns; else delete u.smForm;
  return true;
}

// ───────────────────────── Battlefield spaces ─────────────────────────

const PLATFORM = new Set<Terrain>(['smashPlatform', 'movingPlatform', 'breakablePlatform']);
const SMASH_SPACES = new Set<Terrain>(['smashPlatform', 'movingPlatform', 'breakablePlatform', 'launchSpring', 'warpPipe', 'questionBlock', 'brickBlock', 'inkedGround', 'phazonPool',
  'miningDeposit', 'craftedBlock', 'subspaceRift', 'radiantGround', 'abyssalGround', 'swarmTerrain', 'trophyPrison', 'blastZone']);
export const isSmashSpace = (t?: Terrain) => !!t && SMASH_SPACES.has(t);
const phazonBorn = (u: Unit) => has(u, 'smPhazonCorruption') || canon(u) === 'darkSamus';
const isLight = (u: Unit) => unitTags(u).includes('light') || canon(u) === 'galeem' || u.smPuppet === 'light';
const isDark = (u: Unit) => canon(u) === 'dharkon' || u.smPuppet === 'dark' || u.race === 'smashDarkness';
const swarm = (u: Unit) => u.race === 'smashSwarm';
const mechanical = (u: Unit) => unitTags(u).some((t) => t === 'mechanical' || t === 'robot' || t === 'construct' || t === 'automaton');

/** The field's own changes at the start of a round: moving platforms drift. */
function fieldPhase(b: Battle) {
  for (let k = 0; k < b.tiles.length; k++) {
    if (b.tiles[k] !== 'movingPlatform') continue;
    const x = k % b.width, y = Math.floor(k / b.width);
    if (unitAt(b, x, y)) continue;
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((p) => tileAt(b, p.x, p.y) === 'plain' && !unitAt(b, p.x, p.y));
    if (!opts.length) continue;
    const p = opts[roll(b) % opts.length];
    b.tiles[k] = 'plain';
    b.tiles[keyOf(b, p.x, p.y)] = 'movingPlatform';
    k++;
  }
}

// ───────────────────────── Start of phase ─────────────────────────

export interface SMEvent { uid: string; heal: number; damage: number; source: string }

export function smStartPhase(b: Battle, u: Unit, events: SMEvent[]) {
  if (!smLive(b)) return;
  const st = smState(b);
  const mark = `${b.turn}:${u.team}`;
  if (st.phase !== mark) { st.phase = mark; if (u.team === 'player') fieldPhase(b); }
  if (!b.units.includes(u)) return;
  // Temporary summons go home; temporary forms revert.
  if (u.smTemp !== undefined && --u.smTemp < 0) {
    b.units = b.units.filter((x) => x !== u);
    events.push({ uid: u.uid, heal: 0, damage: 0, source: u.smPuppet ? 'fades away' : 'leaves the field' });
    return;
  }
  if (u.smForm !== undefined && --u.smForm <= 0) revertForm(b, u);
  const pct = (f: number) => Math.ceil(u.stats.hp * f);
  const heal = (f: number, why: string) => { const h = Math.min(u.stats.hp - u.hp, pct(f)); if (h > 0) { u.hp += h; events.push({ uid: u.uid, heal: h, damage: 0, source: why }); } };
  const hurt = (f: number, why: string, floor = 1) => { const d = Math.min(u.hp - floor, pct(f)); if (d > 0) { u.hp -= d; events.push({ uid: u.uid, heal: 0, damage: d, source: why }); } };
  const sm = (n: number, what: 'mp' | 'sta') => { u[what] = Math.min(u.stats[what], (u[what] ?? 0) + Math.ceil(u.stats[what] * n)); };
  const t = tileOf(b, u);
  // Battlefield spaces
  if (t === 'phazonPool') { if (phazonBorn(u)) heal(0.1, 'drinks the Phazon'); else if (!wears(u, 'hazardProof')) hurt(0.08, 'is burned by Phazon'); }
  if (t === 'subspaceRift' && !has(u, 'smLordOfSubspace') && !wears(u, 'hazardProof')) hurt(0.05, 'is eaten at by Subspace');
  if (t === 'radiantGround' && (canon(u) === 'galeem' || u.smPuppet === 'light')) heal(0.05, 'basks in the light');
  if (t === 'abyssalGround' && (canon(u) === 'dharkon' || u.smPuppet === 'dark')) heal(0.05, 'drinks the darkness');
  if (t === 'swarmTerrain' && swarm(u)) heal(0.05, 'merges with the swarm');
  if (t === 'blastZone' && !u.isBoss && !isDeity(u) && !u.isCommander) {
    if (u.hp < u.stats.hp * 0.35) { u.hp = 0; b.units = b.units.filter((x) => x !== u); if (!u.summoned) b.fallen.push(u); events.push({ uid: u.uid, heal: 0, damage: 0, source: 'is knocked out of the Blast Zone!' }); return; }
    hurt(0.15, 'teeters on the Blast Zone');
  }
  // Galeem and Dharkon remake the ground beneath them.
  if (canon(u) === 'galeem' || canon(u) === 'dharkon') for (const p of footprint(u.x, u.y, u.size)) { const k = keyOf(b, p.x, p.y); if (b.tiles[k] === 'plain') b.tiles[k] = canon(u) === 'galeem' ? 'radiantGround' : 'abyssalGround'; }
  // Innate bonuses, refreshed each phase (one-turn buffs).
  const stats: Record<string, number> = {};
  const add = (k: string, n: number) => { stats[k] = (stats[k] ?? 0) + n; };
  if (has(u, 'smSuperJump') || has(u, 'smFlutterJump')) add('mov', 1);
  if (t === 'launchSpring') add('mov', 3);
  if (t === 'inkedGround' && canon(u) === 'inkling') add('mov', 2);
  if (has(u, 'smClimbingPartner') && alliesOf(b, u).some((a) => has(a, 'smClimbingPartner') && unitDist(a, u) <= 2)) { add('str', 4); add('mag', 4); add('def', 4); add('res', 4); }
  if (canon(u) === 'banjo' && alliesOf(b, u).some((a) => canon(a) === 'kazooie' && unitDist(a, u) <= 1)) add('mov', 2);
  if (canon(u) === 'duckHuntDog' && alliesOf(b, u).some((a) => canon(a) === 'duckHuntDuck' && unitDist(a, u) <= 1)) add('mov', 2);
  if (canon(u) === 'rosalina' && alliesOf(b, u).some((a) => canon(a) === 'luma' && unitDist(a, u) <= 1)) { add('def', 4); add('res', 4); }
  if (u.race === 'pokemon' && alliesOf(b, u).some((a) => has(a, 'smPokemonCommandSkill') && unitDist(a, u) <= 3)) { add('str', 3); add('mag', 3); add('skl', 3); add('spd', 3); }
  if (canon(u).endsWith('Pikmin') && alliesOf(b, u).some((a) => has(a, 'smPikminLeadership') && unitDist(a, u) <= 3)) { add('str', 3); add('skl', 3); }
  if (has(u, 'smIndependentWill') && !alliesOf(b, u).some((a) => unitDist(a, u) <= 2)) add('str', 5);
  if (has(u, 'smAwakeningSkill') && alliesOf(b, u).some((a) => unitDist(a, u) <= 1 && (b.supports?.[supportKey(a.uid, u.uid)] ?? 0) > 0)) add('str', 5);
  if (u.team === 'enemy' && foesOf(b, u).some((e) => has(e, 'smWorldOfDarkness') && unitDist(e, u) <= 3)) add('res', -5);
  if (alliesOf(b, u).some((a) => has(a, 'smWorldOfLight') && unitDist(a, u) <= 4) && u.smPuppet) { add('str', 5); add('mag', 5); }
  // Commander bonuses
  const bonus = bonusOf(b, u);
  if (bonus === 'smJumpFire' || bonus === 'smStarFoxAim' || bonus === 'smAngelFlight' || bonus === 'smFalconCharge') add('mov', 1);
  if (bonus === 'smArmySpeed') add('mov', 2);
  if (bonus === 'smKoopaDefense') add('def', 4);
  if (bonus === 'smDevilCounter') add('def', 3);
  if (bonus === 'smPokemonLeague' && u.race === 'pokemon') { add('str', 2); add('mag', 2); add('spd', 2); heal(0.05, 'is tended by the trainer'); }
  if (bonus === 'smPikminPower' && u.micro) { add('str', 4); add('def', 4); add('spd', 4); }
  if (bonus === 'smMechRegen' && mechanical(u)) { heal(0.1, 'self-repairs'); sm(0.1, 'mp'); sm(0.1, 'sta'); }
  if ((bonus === 'smStealthTraps' || bonus === 'smPhantomCrit') && b.turn === 1 && !u.attacked) addStatus(u, 'veiled', 3);
  // Group supports
  if (inGroup(b, u, 'superMarioBros')) { add('str', 5); add('spd', 5); }
  if (inGroup(b, u, 'koopaRoyalFamily')) add('def', 8);
  if (inGroup(b, u, 'kongFamily')) add('mov', 1);
  if (inGroup(b, u, 'dreamLandDefenders')) { add('str', 5); add('mag', 5); add('res', 5); }
  if (inGroup(b, u, 'heroKings')) { add('str', 5); add('skl', 5); }
  if (inGroup(b, u, 'aegisTrinity')) { add('str', 5); add('mag', 5); add('spd', 5); }
  if (inGroup(b, u, 'iceClimbers')) add('mov', 1);
  if (inGroup(b, u, 'angelsOfSkyworld')) add('mov', 1);
  if (inGroup(b, u, 'ultimateVillains')) { add('str', 5); add('mag', 5); add('def', 5); }
  if (inGroup(b, u, 'mechanicalLegends')) { sm(0.08, 'mp'); sm(0.08, 'sta'); }
  if (inGroup(b, u, 'trainersTeam') && u.race === 'pokemon') heal(0.05, 'is patched up by the trainer');
  if (Object.keys(stats).length) buff(u, 'smInnate', 'Smash', 1, stats);
  // Skills
  if (has(u, 'smRoboticEnergy') || wears(u, 'energyRegen')) {
    const here = `${u.x},${u.y}`;
    if ((u.smLastPos === here && b.turn > 1) || (wears(u, 'energyRegen') && mechanical(u))) { sm(0.1, 'mp'); sm(0.1, 'sta'); }
    u.smLastPos = here;
  }
  if (has(u, 'smTacticalEspionage') && b.turn === 1 && !u.attacked) addStatus(u, 'veiled', 3);
  if (wears(u, 'stealth') && b.turn === 1 && !u.attacked) addStatus(u, 'veiled', 2);
  if (wears(u, 'keyblade')) u.mp = Math.min(u.stats.mp, u.mp + 3);
  if (wears(u, 'morale')) for (const a of alliesOf(b, u)) if (unitDist(a, u) <= 2) addStatus(a, 'inspired', 1);
  if (hasBuff(u, 'smRevengeStance')) u.smRevenge = Math.min(20, (u.smRevenge ?? 0) + 4);
}

// ───────────────────────── Combat ─────────────────────────

export interface SMMods { str: number; mag: number; skl: number; spd: number; def: number; res: number; hit: number; avoid: number; crit: number; dmg: number }
const AVOID_BUFFS: Record<string, number> = { smParasol: 15, smFlight: 15, smDoubleTeam: 40, smVision: 50, smCounterStance: 15, smSubstitute: 0, smElytra: 10 };
const BEAMS = new Set(['smPowerBeam', 'smChargeBeam', 'smPhazonCannon']);
const ranged = (w?: WeaponDef) => !!w && (w.maxRange ?? 1) >= 2;

export function smMods(b: Battle, u: Unit, pos: Pos, foe: Unit, initiating: boolean): SMMods {
  const m: SMMods = { str: 0, mag: 0, skl: 0, spd: 0, def: 0, res: 0, hit: 0, avoid: 0, crit: 0, dmg: 0 };
  if (!smLive(b)) return m;
  const at = { ...u, ...pos } as Unit;
  const d = unitDist(at, foe);
  const w = WEAPONS[u.weapons[0]];
  const fw = WEAPONS[foe.weapons[0]];
  for (const x of u.buffs) if (AVOID_BUFFS[x.id]) m.avoid += AVOID_BUFFS[x.id];
  const t = tileAt(b, pos.x, pos.y);
  if (t === 'inkedGround') m.avoid += canon(u) === 'inkling' ? 10 : -10;
  if (t && PLATFORM.has(t) && bonusOf(b, u) === 'smTerrainMaster') m.avoid += 15;
  if (hasBuff(u, 'smSlipped')) m.avoid -= 10;
  if (u.smStacks && has(u, 'smFlowerPower')) m.str += u.smStacks;
  if (u.smStacks && has(u, 'smGalaxiaMastery')) m.crit += u.smStacks;
  if (has(u, 'smQuickReflexes') && !initiating) m.hit += 20;
  if (has(u, 'smChozoTechnology') && BEAMS.has(w?.id ?? '')) m.hit += 10;
  if (has(u, 'smReliableBlade') && w?.type === 'sword') m.hit += 8;
  if (has(u, 'smTwoDimensional') && d >= 2 && fw && !(fw.type === 'magic' || fw.type === 'staff')) m.avoid += 30;
  if (has(u, 'smBindingBladeSkill') && d === 1 && w?.type === 'sword') m.dmg += 4;
  if (has(u, 'smDragonFang') && d === 2) m.dmg += 3;
  if (has(u, 'smTipper') && initiating && u.movedDist > 0 && w?.type === 'sword') m.crit += 10;
  if (has(u, 'smRevengeSkill') && initiating && u.smRevenge && !(w && (w.type === 'magic' || w.type === 'staff'))) m.dmg += Math.min(20, u.smRevenge);
  if (hasBuff(u, 'smMonadoSmash')) m.crit += 20;
  if (has(u, 'smBearAndBird') && alliesOf(b, u).some((a) => canon(a) === 'kazooie' && unitDist(a, at) <= 1)) m.avoid += 5;
  // Robin's Tactical Genius aura.
  if (alliesOf(b, u).some((a) => has(a, 'smTacticalGenius') && unitDist(a, at) <= 2)) { m.skl += 3; if (w && (w.type === 'magic')) m.hit += 10; }
  // Commanders
  const bonus = bonusOf(b, u);
  if (bonus === 'smStarFoxAim' && ranged(w) && d >= 2) m.hit += 15;
  if (bonus === 'smSwordAccuracy' && w?.type === 'sword') m.hit += 15;
  if (bonus === 'smTactician') m.hit += 10;
  if (bonus === 'smPhantomCrit') { m.crit += 10; m.avoid += 5; }
  if (bonus === 'smStealthTraps') m.crit += 5;
  if (foe.team === 'player' && u.team === 'enemy' && b.bonus === 'smDarkCorruption' && b.units.some((a) => a.team === 'player' && unitDist(a, at) <= 3)) m.res -= 3;
  // Groups
  if (inGroup(b, u, 'fightingLegends')) m.crit += 10;
  if (inGroup(b, u, 'teamStarFox') && ranged(w)) m.hit += 30;
  return m;
}

const physical = (magical: boolean) => !magical;

export function smMultiplier(b: Battle, atk: Unit, def: Unit, magical: boolean, w: WeaponDef | undefined, element: Element | undefined, d: number, initiating: boolean): number {
  if (!smLive(b)) return 1;
  let m = 1;
  const melee = d <= 1;
  // Attacker skills
  if (has(atk, 'smAura')) m *= 1 + 0.4 * (1 - atk.hp / atk.stats.hp);
  if (has(atk, 'smPredatoryFlight') && !b.units.some((a) => a !== def && a.team === def.team && unitDist(a, def) <= 1)) m *= 1.25;
  if (has(atk, 'smPredatoryAssault') && def.hp < def.stats.hp / 2) m *= 1.25;
  if (has(atk, 'smAmbushPredator') && initiating && atk.movedDist === 0) m *= 1.2;
  if (has(atk, 'smFalconMomentum') && initiating) m *= 1 + Math.min(0.3, 0.03 * atk.movedDist);
  if (bonusOf(b, atk) === 'smFalconCharge' && initiating) m *= 1 + Math.min(0.15, 0.03 * atk.movedDist);
  if (has(atk, 'smAerialSpecialist') && ['mountain', 'fort', 'smashPlatform', 'movingPlatform', 'breakablePlatform'].includes(tileOf(b, atk) ?? '')) m *= 1.15;
  if (PLATFORM.has(tileOf(b, atk) as Terrain) && tileOf(b, atk) === 'smashPlatform') m *= 1.1;
  if (has(atk, 'smHolyArsenal') && unitTags(def).some((t) => t === 'undead' || t === 'demon')) m *= 1.5;
  if (inGroup(b, atk, 'belmontClan') && unitTags(def).some((t) => t === 'undead' || t === 'demon') && (element === 'light')) m *= 2;
  if (has(atk, 'smHeavyBlade') && (w?.might ?? 0) >= 25) m *= 1.15;
  if (has(atk, 'smTipper') && initiating && atk.movedDist > 0 && w?.type === 'sword') m *= 1.15;
  if (has(atk, 'smMechanicalArsenal') && (mechanical(def) || unitTags(def).includes('armored'))) m *= 1.1;
  if (has(atk, 'smUnstableElectricity') && element === 'lightning') m *= 1.2;
  if ((has(atk, 'smTorrent') && element === 'water') || (has(atk, 'smOvergrow') && element === 'nature') || (has(atk, 'smBlaze') && element === 'fire')) if (atk.hp < atk.stats.hp / 2) m *= 1.3;
  if (has(atk, 'smPersona') && b.units.some((a) => a.team === atk.team && canon(a) === 'joker')) m *= 1.1;
  if (has(atk, 'smToughClaws') && melee) m *= 1.2;
  if (has(atk, 'smOneWingedAngelForm') && w?.type === 'sword') m *= 1.1;
  if (hasBuff(atk, 'smMonadoBuster')) m *= wears(atk, 'monadoBoost') ? 1.6 : 1.4;
  if (atk.smPocket && initiating) { m *= 1.2; delete atk.smPocket; }
  if (has(atk, 'smWorldOfLight') && element === 'light') m *= 1.2;
  if (has(atk, 'smWorldOfDarkness') && element === 'dark') m *= 1.2;
  if (has(atk, 'smInkCoverage') && (def.statuses.some((s) => s.kind === 'exposed') || tileOf(b, def) === 'inkedGround')) m *= 1.15;
  else if (tileOf(b, def) === 'inkedGround' && canon(def) !== 'inkling') m *= 1.15;
  if (tileOf(b, atk) === 'radiantGround' && isLight(atk)) m *= 1.15;
  if (tileOf(b, atk) === 'abyssalGround' && isDark(atk)) m *= 1.15;
  if (tileOf(b, atk) === 'phazonPool' && phazonBorn(atk)) m *= 1.15;
  if (ranged(w) && d >= 2 && b.units.some((a) => a !== atk && a.team === atk.team && canon(a) === 'kazooie' && canon(atk) === 'banjo' && unitDist(a, atk) <= 1)) m *= 1.15;
  if (wears(atk, 'energy') && (BEAMS.has(w?.id ?? '') || w?.type === 'siege' || w?.type === 'magic')) m *= 1.15;
  // Commander bonuses
  const bonus = bonusOf(b, atk);
  if (bonus === 'smJumpFire' && element === 'fire') m *= 1.2;
  if ((bonus === 'smKongMight' || bonus === 'smDevilCounter') && physical(magical)) m *= 1.1;
  if (bonus === 'smTactician' && magical) m *= 1.1;
  if ((bonus === 'smAngelFlight' || bonus === 'smKeybladeLight') && element === 'light') m *= 1.15;
  if (bonus === 'smHeavyBlades' && (w?.type === 'sword' || w?.type === 'axe' || w?.type === 'hammer')) m *= 1.1;
  if (bonus === 'smOneWingedMagic' && (magical || w?.type === 'sword')) m *= 1.1;
  if (bonus === 'smStructural' && def.size >= 2) m *= 1.2;
  if (bonus === 'smDimensional' && magical) m *= 1.15;
  if (bonus === 'smLightPuppets' && element === 'light') m *= 1.2;
  if (bonus === 'smDarkCorruption' && element === 'dark') m *= 1.2;
  // Groups
  if (inGroup(b, atk, 'koopaRoyalFamily') && element === 'fire') m *= 1.25;
  if (inGroup(b, atk, 'fightingLegends') && physical(magical)) m *= 1.1;
  if (inGroup(b, atk, 'legendarySwordsmen') && w?.type === 'sword' && (w.might ?? 0) >= 20) m *= 1.1;
  if (inGroup(b, atk, 'championsOfLight') && element === 'light') m *= 1.15;
  if (inGroup(b, atk, 'angelsOfSkyworld') && element === 'light') m *= 1.15;
  if (inGroup(b, atk, 'subspaceLords') && magical) m *= 1.15;
  if (inGroup(b, atk, 'teamStarFox') && ranged(w)) m *= 1.3;
  if (inGroup(b, atk, 'theTwoHands')) m *= 1.1;
  // A Smash boss in its encounter deals only part of its damage.
  if (atk.smManifest) m *= atk.smManifest;
  // Defender
  if (hasBuff(def, 'smMonadoBuster')) m *= 1.25;
  if (has(def, 'smGigaArmor') && physical(magical)) m *= 0.6;
  if (has(def, 'smInvulnerable')) m *= 0.5;
  if (has(def, 'smSuperPacSkill')) m *= 0.75;
  if (has(def, 'smDevilForm') && element === 'light') m *= 0.8;
  if (has(def, 'smLordOfSubspace') && tileOf(b, atk) === 'subspaceRift') m *= 0.7;
  if (has(def, 'smPsiMagnetSkill') && magical && d >= 2) m *= 0.85;
  if (def.buffs.some((x) => x.id === `smProtean:${element}`)) m *= 0.5;
  if (wears(def, 'fireResist') && element === 'fire') m *= 0.5;
  if (wears(def, 'reflect') && (element === 'lightning' || (magical && d >= 2))) m *= 0.5;
  if (magical && b.units.some((a) => a.team === def.team && has(a, 'smDivineProtection') && unitDist(a, def) <= 3)) m *= 0.75;
  if (magical && def.team === 'player' && b.bonus === 'smDivineProtection') m *= 0.85;
  if (b.units.some((a) => a !== def && a.team === def.team && has(a, 'smStarBond') && unitDist(a, def) <= 1)) m *= 0.85;
  if (def.statuses.some((s) => s.kind === 'sleep') && b.units.some((a) => a.team === atk.team && has(a, 'smSingSkill') && unitDist(a, def) <= 2)) m *= 1.25;
  if (canon(def).endsWith('Pikmin')) {
    if (canon(def) === 'redPikmin' && element === 'fire') m = 0;
    if (canon(def) === 'yellowPikmin' && element === 'lightning') m = 0;
  }
  return m;
}

/** Damage as it lands: Belly Armor, Tough Guy, Royal Endurance, the Super Star, and the manifestation cap. */
export function smOnStrike(b: Battle, by: Unit, target: Unit, dmg: number, magical = false): { dmg: number; line?: string } {
  if (dmg <= 0 || !smLive(b)) return { dmg };
  let line: string | undefined;
  if (hasBuff(target, 'smStarman')) return { dmg: 0, line: `${target.name} is invincible!` };
  if (has(target, 'smToughGuy') && dmg <= 12) dmg = Math.ceil(dmg * 0.75);
  if (has(target, 'smRoyalEndurance') && dmg > target.stats.hp / 4) dmg = Math.ceil(dmg * 0.8);
  if (has(target, 'smBellyArmor') && !magical && (target.smBelly ?? 0) < 30) {
    const soak = Math.min(dmg, 30 - (target.smBelly ?? 0));
    target.smBelly = (target.smBelly ?? 0) + soak;
    dmg -= soak;
    line = target.smBelly >= 30 ? `${target.name}'s Belly Armor cracks!` : `${target.name}'s golden belly absorbs the blow.`;
  }
  // The bosses' manifestations never take more than 60% of a commander's HP in one phase (no one-shots).
  if (by.smManifest && target.isCommander) {
    const st = smState(b);
    const k = `${target.uid}@${b.turn}:${b.phase}`;
    const room = Math.max(0, Math.ceil(target.stats.hp * 0.6) - ((st.capped ??= {})[k] ?? 0));
    dmg = Math.min(dmg, room);
    st.capped[k] = (st.capped[k] ?? 0) + dmg;
  }
  return { dmg, line };
}

/** After a weapon hit lands (and after an ability strike): gauges, stacks and on-hit effects. */
export function smAfterHit(b: Battle, by: Unit, target: Unit, dmg: number, w: WeaponDef | undefined, viaAbility = false): string[] {
  const lines: string[] = [];
  if (!smLive(b) || dmg <= 0) return lines;
  fillGauge(b, by, Math.min(25, dmg));
  fillGauge(b, target, Math.min(15, dmg * 0.6));
  // Meters fed by damage
  if (has(target, 'smRevengeSkill')) target.smRevenge = Math.min(40, (target.smRevenge ?? 0) + Math.ceil(dmg / 2));
  if (has(by, 'smRevengeSkill') && !viaAbility) by.smRevenge = 0;
  if (has(by, 'smKoMeter')) by.smKo = Math.min(100, (by.smKo ?? 0) + dmg);
  if (has(target, 'smKoMeter')) target.smKo = Math.min(100, (target.smKo ?? 0) + dmg);
  if (has(target, 'smLimitBreak')) target.smLimit = Math.min(100, (target.smLimit ?? 0) + dmg * 1.5);
  if (has(target, 'smRebellionGauge')) target.smRebellion = (target.smRebellion ?? 0) + dmg;
  if (has(by, 'smFlowerPower') && !viaAbility && w && w.type !== 'magic') by.smStacks = Math.min(10, (by.smStacks ?? 0) + 2);
  if (has(by, 'smGalaxiaMastery') && w?.type === 'sword') by.smStacks = Math.min(25, (by.smStacks ?? 0) + 5);
  if (has(by, 'smUnstableElectricity') && (w?.element === 'lightning')) { const r = Math.min(by.hp - 1, Math.ceil(by.stats.hp * 0.05)); if (r > 0) { by.hp -= r; lines.push(`${by.name} is zapped by its own electricity (${r}).`); } }
  if (target.hp > 0) {
    if (has(target, 'smStatic') && unitDist(by, target) <= 1 && roll(b) < 30) { addStatus(by, 'shock', 1); lines.push(`Static! ${by.name} is shocked.`); }
    if (has(by, 'smKongStrength') && target.size < by.size && !viaAbility) pushAway(b, target, by, 1);
    if (has(by, 'smBananaTricks')) buff(target, 'smSlipped', 'Slipped', 1);
    if (has(by, 'smFlamingFists') && roll(b) < 25) addStatus(target, 'burn', 2);
    if (wields(by, 'push1') && !viaAbility) pushAway(b, target, by, 1);
    if (wields(by, 'push2') && !viaAbility) pushAway(b, target, by, 2);
    if (wields(by, 'push3') && !viaAbility) pushAway(b, target, by, 3);
    if (wields(by, 'pull1') && !viaAbility) pullToward(b, target, by, 1);
    if (wields(by, 'shatter')) buff(target, 'smShattered', 'Shattered', 1, { def: -5 });
    if (wields(by, 'reap') && target.hp < target.stats.hp * 0.2 && ordinary(target)) { lines.push(`Death's Scythe reaps ${target.name}!`); target.hp = 1; }
    if (wields(by, 'drain')) { const h = Math.min(by.stats.hp - by.hp, Math.ceil(dmg / 4)); if (h > 0) by.hp += h; }
    if (wields(by, 'inkGround')) { const k = keyOf(b, target.x, target.y); if (b.tiles[k] === 'plain') b.tiles[k] = 'inkedGround'; }
    if (has(by, 'smUnpredictableDestruction') && roll(b) < 60) { const k = (['burn', 'poison', 'confuse', 'weaken', 'exposed', 'blind'] as StatusKind[])[roll(b) % 6]; addStatus(target, k, 2); }
    if (tileOf(b, target) === 'breakablePlatform') { b.tiles[keyOf(b, target.x, target.y)] = 'plain'; lines.push(`The platform under ${target.name} collapses!`); }
    if (has(target, 'smPsiMagnetSkill') && unitDist(by, target) >= 2 && w && (w.type === 'magic')) target.mp = Math.min(target.stats.mp, target.mp + 5);
  }
  return lines;
}

/** A dodged blow: Foresight (Mythra counters at once) and Witch Time (the attacker is slowed). */
export function smOnMiss(b: Battle, by: Unit, target: Unit): string[] {
  const lines: string[] = [];
  if (!smLive(b) || target.hp <= 0 || by.hp <= 0) return lines;
  if (has(target, 'smWitchTimeSkill')) { addStatus(by, 'root', wears(target, 'witchTime') ? 2 : 1); lines.push(`Witch Time! ${by.name} is slowed.`); }
  if (has(target, 'smForesight')) {
    const ts = effectiveStats(target), bs = effectiveStats(by);
    const dmg = Math.max(1, Math.floor((ts.str + (WEAPONS[target.weapons[0]]?.might ?? 0) - bs.def) / 2));
    by.hp = Math.max(0, by.hp - dmg);
    lines.push(`Foresight: ${target.name} saw it coming and strikes back (${dmg}).`);
    if (by.hp <= 0) { b.units = b.units.filter((x) => x !== by); if (!by.summoned) b.fallen.push(by); target.kills++; lines.push(`${target.name} defeated ${by.name}.`); smOnKill(b, target, by); }
  }
  if (target.smPocket === undefined && hasBuff(target, 'smPocket')) { target.smPocket = 1; lines.push(`${target.name} pockets it!`); }
  return lines;
}

export function smOnKill(b: Battle, by: Unit, victim: Unit) {
  if (!smLive(b)) return;
  fillGauge(b, by, 15);
  // Mega Man's Weapon Copy: one of the victim's abilities, for good.
  if (has(by, 'smWeaponCopy') && (by.smCopies ?? 0) < 4 && !victim.summoned) {
    const pool = victim.abilities.filter((id) => { const a = ABILITIES[id]; return a && a.wild && !a.ultimate && !FINAL_SMASHES.has(id) && !by.abilities.includes(id); });
    if (pool.length) { const id = pool[roll(b) % pool.length]; by.abilities.push(id); by.smCopies = (by.smCopies ?? 0) + 1; b.log.push(`Weapon Copy! ${by.name} learns ${ABILITIES[id].name}.`); }
  }
  // White Pikmin poison whatever eats them.
  if (canon(victim) === 'whitePikmin') addStatus(by, 'poison', 3);
  // Galeem and Dharkon make puppets of the fallen.
  const lord = b.units.find((a) => a.team === by.team && (has(a, 'smWorldOfLight') || has(a, 'smWorldOfDarkness')));
  if (lord && victim.templateId && ordinary(victim) && !victim.summoned && roll(b) < 30) {
    const p = summonUnit(b, lord, victim.templateId, 3 + (bonusOf(b, lord) === 'smLightPuppets' ? 2 : 0), 0.6, { smPuppet: has(lord, 'smWorldOfLight') ? 'light' : 'dark', name: `${victim.name} (puppet)` });
    if (p) b.log.push(`${victim.name}'s shape rises again as a puppet of ${lord.name}!`);
  }
}

/** An ability strike landed (engine/wild.ts castWild and castSmash): the gauges and meters. */
export function smOnAbilityHit(b: Battle, u: Unit, e: Unit, dmg: number): string[] {
  if (!smLive(b) || dmg <= 0) return [];
  return smAfterHit(b, u, e, dmg, WEAPONS[u.weapons[0]], true);
}

/** Statuses the pack's units shrug off. */
export function smImmune(u: Unit, kind: StatusKind): boolean {
  if (!u.skills.some((s) => SM_SKILLS.has(s)) && !activeGear(u).some((g) => !!g.sm)) return false;
  if (has(u, 'smWorldOfLight') && kind === 'blind') return true;
  if (has(u, 'smWorldOfDarkness') && kind === 'curse') return true;
  if (has(u, 'smGigaArmor') && kind === 'fear') return true;
  if (has(u, 'smRedPikminSkill') && kind === 'burn') return true;
  if (has(u, 'smYellowPikminSkill') && kind === 'shock') return true;
  if (has(u, 'smWhitePikminSkill') && kind === 'poison') return true;
  if (wears(u, 'hazardProof') && (kind === 'poison' || kind === 'burn')) return true;
  if (wears(u, 'fireResist') && kind === 'burn') return true;
  if (has(u, 'smInvulnerable') && !STATUS_INFO[kind]?.good) return true;
  if (u.race === 'smashRobot' && (kind === 'poison' || kind === 'sleep')) return true;
  return false;
}

/** Can move again after attacking (Zero Suit Samus, Sonic, Super Sonic). */
export const smCanto = (u: Unit) => has(u, 'smAcrobaticCombat') || has(u, 'smSuperSpeed') || has(u, 'smInvulnerable');

/** Experience: Byleth's Professor, the Professor's Coat, the commander. */
export function smXpMult(b: Battle, u: Unit): number {
  if (!smLive(b)) return 1;
  let m = 1;
  if (u.team === 'player' && b.bonus === 'smProfessorXp') m *= 1.3;
  if (b.units.some((a) => a.team === u.team && has(a, 'smProfessor') && unitDist(a, u) <= 3)) m *= 1.3;
  if (b.units.some((a) => a.team === u.team && wears(a, 'xpAura') && unitDist(a, u) <= 3)) m *= 1.2;
  if (inGroup(b, u, 'tacticalLegends')) m *= 1.2;
  return m;
}

/** Before the battle ends: summons leave, forms revert, copies and per-battle counters clear. */
export function smashBeforeFinish(b: Battle) {
  if (!b.smash && !b.units.some((u) => u.smGauge !== undefined || u.smCopied || u.smTemp !== undefined)) return;
  b.units = b.units.filter((u) => u.smTemp === undefined);
  b.fallen = b.fallen.filter((u) => u.smTemp === undefined);
  for (const u of [...b.units, ...b.fallen, ...(b.withdrawn ?? [])]) {
    if (u.smCopied) { u.abilities = u.abilities.filter((id) => id !== u.smCopied); delete u.smCopied; }
    if (u.smShadow) { delete u.smShadow; delete u.artOverride; }
    for (const k of ['smGauge', 'smStacks', 'smRevenge', 'smKo', 'smLimit', 'smRebellion', 'smMeals', 'smFruit', 'smBelly', 'smForm', 'smLastPos', 'smPocket', 'smManifest'] as const) delete u[k];
  }
}

// ───────────────────────── Costs ─────────────────────────

const PSI = new Set(['smPkFlash', 'smPkFire', 'smPkThunder', 'smPkFreeze', 'smPsiMagnet', 'smPkStarstorm']);
const TERRAIN_MAKERS = new Set(['smPlatformCreation', 'smSpatialDistortion', 'smLivingFortress', 'smCreateBlock', 'smBattlefieldCreator']);
const ENERGY = new Set(['smChargeShot', 'smMissile', 'smPhazonShot', 'smPhazonMissile', 'smBlaster', 'smParalyzer', 'smRoboBeam', 'smMetalBlade', 'smCrashBomber', 'smChargeBlast', 'smZeroLaser']);
const MARTIAL = new Set(['smHadoken', 'smTatsumaki', 'smShoryuken', 'smFocusAttack', 'smPowerWave', 'smBurningKnuckle', 'smCrackShoot', 'smRisingTackle', 'smPowerDunk', 'smDevilFist']);

export function smCostMult(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  if (!b || !smLive(b)) return 1;
  let m = 1;
  // Mewtwo's Pressure: foes within 3 pay more.
  if (def.mp && b.units.some((e) => e.team !== u.team && has(e, 'smPressure') && unitDist(e, u) <= 3)) m *= 1.25;
  if (u.smLimit !== undefined && u.smLimit >= 100 && SM_ID.test(def.id) && !def.ultimate) m = 0;
  const bonus = bonusOf(b, u);
  if (bonus === 'smPsiThrift' && def.mp) m *= 0.8;
  if (bonus === 'smEnergyThrift' && ENERGY.has(def.id)) m *= 0.75;
  if (bonus === 'smTerrainMaster' && TERRAIN_MAKERS.has(def.id)) m *= 0.75;
  if (bonus === 'smSwarmThrift' && def.id === 'smSwarmTransformation') m *= 0.5;
  if (bonus === 'smCopyHealing' && def.id === 'smInhale') m = 0;
  if (bonus === 'smPokemonLeague' && def.id === 'smPokemonSwitch') m = 0;
  if (bonus === 'smMonadoEnhance' && (def.id === 'smAegisSwap' || MONADO_ARTS.includes(def.id))) m = 0;
  if (wields(u, 'psi') && PSI.has(def.id)) m *= 0.85;
  if (wears(u, 'tomeThrift') && WEAPONS[u.weapons[0]]?.type === 'magic' && def.mp) m *= 0.8;
  if (inGroup(b, u, 'psychicChildren') && PSI.has(def.id)) m *= 0.7;
  if (inGroup(b, u, 'pokemonChampions') && def.wild?.dmg?.element && def.mp) m *= 0.75;
  if (inGroup(b, u, 'streetFighters') && MARTIAL.has(def.id)) m *= 0.75;
  if (inGroup(b, u, 'creatorsAndDestroyers') && def.mp && (isDeity(u))) m *= 0.7;
  if (inGroup(b, u, 'mastersOfSmash') && (TERRAIN_MAKERS.has(def.id) || def.id === 'smSwarmTransformation')) m *= 0.75;
  return m;
}
/** Stamina costs (engine/twilight.ts techniqueCost): the Street Fighters commander and a full Limit. */
export function smStaminaAdjust(u: Unit, a: AbilityDef, bonus: string | undefined, c: number): number {
  if (!SM_ID.test(a.id)) return c;
  if (u.smLimit !== undefined && u.smLimit >= 100 && !a.ultimate) return 0;
  return bonus === 'smMartialThrift' && u.team === 'player' ? Math.floor(c * 0.75) : c;
}

/** Damage multiplier for data-driven abilities (engine/wild.ts castWild). */
export function smAbilityBoost(b: Battle, u: Unit, def?: AbilityDef): number {
  if (!def || !smLive(b)) return 1;
  let m = 1;
  if (has(u, 'smMisfire') && SM_ID.test(def.id) && roll(b) < 10) { m *= 3; b.log.push(`Misfire! ${u.name}'s ${def.name} goes off with triple force!`); }
  if (def.id === 'smWarioWaft') m *= 1 + 0.35 * Math.min(3, u.smMeals ?? 0);
  if (def.id === 'smBonusFruit') m *= 1 + 0.15 * Math.min(5, u.smFruit ?? 0);
  if (def.id === 'smJoltHaymaker' && (u.smKo ?? 0) >= 60) { m *= 3; u.smKo = 0; b.log.push(`KO Uppercut! ${u.name} unloads the KO Meter!`); }
  if ((u.smLimit ?? 0) >= 100 && SM_ID.test(def.id) && !def.ultimate) { m *= 2; u.smLimit = 0; b.log.push(`${u.name}'s Limit Break!`); }
  if (wears(u, 'destructive') && def.wild?.dmg) m *= 1.15;
  if (wears(u, 'holy') && def.wild?.dmg?.sacred) m *= 1.25;
  if (wears(u, 'aura') && ['smAuraSphere', 'smForcePalm', 'smAuraStorm'].includes(def.id)) m *= 1.15;
  if (wears(u, 'psi') && PSI.has(def.id)) m *= 1.15;
  if (wields(u, 'sacred') && def.wild?.dmg?.sacred) m *= 1.2;
  if (wields(u, 'star') && ['smLumaShot', 'smStarBits', 'smGrandStar'].includes(def.id)) m *= 1.2;
  if (u.team === 'player' && b.bonus === 'smDestruction' && def.wild?.dmg) m *= 1.15;
  if (u.team === 'player' && b.bonus === 'smJumpFire' && def.wild?.dmg?.element === 'fire') m *= 1.2;
  if (has(u, 'smWorldOfLight') && def.wild?.dmg?.element === 'light') m *= 1.2;
  if (has(u, 'smWorldOfDarkness') && def.wild?.dmg?.element === 'dark') m *= 1.2;
  if (has(u, 'smAura')) m *= 1 + 0.4 * (1 - u.hp / u.stats.hp);
  if (u.smManifest) m *= u.smManifest;
  return m;
}

// ───────────────────────── Special abilities ─────────────────────────

const SPECIAL = new Set(Object.keys(SMASH_AIM));
export const isSmashAbility = (def: AbilityDef) => SPECIAL.has(def.id);
export const smNeedsTile = (def: AbilityDef) => SPECIAL.has(def.id) && SMASH_AIM[def.id].target === 'tile';
export const smNeedsTarget = (def: AbilityDef) => SPECIAL.has(def.id) && ['foe', 'ally', 'any'].includes(SMASH_AIM[def.id].target);

const NEXT_SWARM: Record<string, string> = { masterCore: 'masterGiant', masterGiant: 'masterBeast', masterBeast: 'masterEdges', masterEdges: 'masterShadow', masterShadow: 'masterFortress', masterFortress: 'masterCore' };
const POKEMON_TEAM = ['squirtle', 'ivysaur', 'charizard'];
const PIKMIN_ORDER = ['redPikmin', 'yellowPikmin', 'bluePikmin', 'whitePikmin', 'purplePikmin'];
const MINEABLE = new Set<Terrain>(['wall', 'mountain', 'forest', 'craftedBlock', 'miningDeposit', 'cracked']);
const range = (b: Battle, u: Unit, def: AbilityDef): [number, number] => {
  const r = SMASH_AIM[def.id].range ?? [1, 1];
  if (def.id === 'smDimensionalShift' && bonusOf(b, u) === 'smDimensional') return [r[0], r[1] + 2];
  if (def.id === 'smInhale' && canon(u) === 'giganticKirby') return [1, 2];
  return r;
};
const copyable = (t: Unit) => !!t.templateId && !!TEMPLATES[t.templateId] && !isDeity(t) && !t.isBoss && !t.isCommander;
const packOre = (u: Unit) => u.pack.filter((p) => p.id === 'ore').reduce((n, p) => n + p.uses, 0);

export function smTargets(b: Battle, u: Unit, def: AbilityDef): Unit[] {
  const aim = SMASH_AIM[def.id];
  const [lo, hi] = range(b, u, def);
  const inR = (x: Unit) => { const d = unitDist(u, x); return d >= lo && d <= hi; };
  if (aim.target === 'foe') return foesOf(b, u).filter((e) => inR(e) && !e.hidden);
  if (aim.target === 'any') {
    const list = b.units.filter((x) => x !== u && inR(x) && !x.hidden && !x.captive);
    if (def.id === 'smShadowReplication') return list.filter((x) => !!x.templateId && !isDeity(x) && x.smTemp === undefined);
    return list.filter(copyable);
  }
  return [u, ...alliesOf(b, u)].filter((a) => (a === u ? lo === 0 : inR(a)));
}

export function smTiles(b: Battle, u: Unit, def: AbilityDef): Pos[] {
  const aim = SMASH_AIM[def.id];
  const [lo, hi] = range(b, u, def);
  const inR = tilesInRange(b, u, Math.max(1, lo), hi, u.size);
  if (def.id === 'smMine') return inR.filter((p) => MINEABLE.has(tileAt(b, p.x, p.y)!) && !unitAt(b, p.x, p.y));
  if (aim.open) return inR.filter((p) => free(b, u, p.x, p.y));
  return inR;
}

export function smUnusable(b: Battle, u: Unit, def: AbilityDef): string | null {
  if (FINAL_SMASHES.has(def.id) && gaugeOf(u) < 100) return `Final Smash gauge ${gaugeOf(u)}/100`;
  if (!SPECIAL.has(def.id)) return null;
  const aim = SMASH_AIM[def.id];
  if (aim.target === 'tile' && !smTiles(b, u, def).length) return def.id === 'smMine' ? 'Nothing to mine next to you' : 'No space in range';
  if (['foe', 'ally', 'any'].includes(aim.target) && !smTargets(b, u, def).length) return 'No target in range';
  const base = canon(u);
  switch (def.id) {
    case 'smShedSuit': if (tid(u) !== 'samus') return 'Only Samus in her Power Suit'; break;
    case 'smSuitUp': if (tid(u) !== 'zeroSuitSamus' || u.gear.body !== 'powerSuit') return 'Needs the Power Suit worn'; break;
    case 'smMegaEvolveX': if (tid(u) !== 'charizard') return 'Only Charizard'; if (!roomFor(b, u, 2)) return 'Not enough room'; break;
    case 'smAegisSwap': if (tid(u) !== 'pyra' && tid(u) !== 'mythra') return 'Only the Aegis'; break;
    case 'smOneWingedAngel': if (tid(u) !== 'sephiroth') return 'Only Sephiroth'; if (u.hp > u.stats.hp * (wears(u, 'devilBoost') ? 0.6 : 0.4)) return 'Only below 40% HP'; break;
    case 'smDevilGeneAwaken': if (tid(u) !== 'kazuya') return 'Only Kazuya'; if (u.hp > u.stats.hp * (wears(u, 'devilBoost') ? 0.7 : 0.5)) return 'Only below 50% HP'; if (!roomFor(b, u, 2)) return 'Not enough room'; break;
    case 'smSuperInflate': if (tid(u) !== 'kirby') return 'Only Kirby'; if (!roomFor(b, u, 3)) return 'Not enough room'; break;
    case 'smSwarmTransformation': if (!swarm(u)) return 'Only Master Core'; break;
    case 'smPokemonSwitch': if (summonsOf(b, u).filter((x) => x.race === 'pokemon').length >= (wears(u, 'pokeBelt') ? 2 : 1)) return 'A Pokémon is already out'; break;
    case 'smPikminPluck': if (summonsOf(b, u).length >= 3) return 'Three Pikmin are already out'; break;
    case 'smCallLuma': if (b.units.some((a) => a.team === u.team && canon(a) === 'luma')) return 'A Luma is already here'; break;
    case 'smSummonArsene': if ((u.smRebellion ?? 0) < u.stats.hp * 0.4) return `Rebellion Gauge ${Math.floor(100 * (u.smRebellion ?? 0) / (u.stats.hp * 0.4))}%`; break;
    case 'smCraft': if (packOre(u) < (bonusOf(b, u) === 'smCrafting' ? 1 : 2) && !u.pack.some((p) => p.id === 'redstone')) return `Needs ${bonusOf(b, u) === 'smCrafting' ? 1 : 2} Ore`; break;
    case 'smEndOfEverything': {
      const other = b.units.find((a) => a !== u && a.team === u.team && (canon(a) === 'galeem' || canon(a) === 'dharkon') && canon(a) !== base && unitDist(a, u) <= 5);
      if (!other) return 'Needs Galeem and Dharkon within 5 of each other';
      if (other.mp < 100) return `${other.name} needs 100 MP too`;
      break;
    }
  }
  return null;
}

export interface SMOutcome {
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

/** One strike of a special ability. */
function strike(b: Battle, u: Unit, e: Unit, out: SMOutcome, o: { stat?: 'str' | 'mag'; base?: number; weapon?: boolean; element?: Element; status?: StatusKind } = {}) {
  if (e.hp <= 0 || !b.units.includes(e)) return 0;
  const s = effectiveStats(u);
  const w = WEAPONS[u.weapons[0]];
  const es = effectiveStats(e);
  const magical = o.stat === 'mag';
  let dmg = (magical ? s.mag : s.str) + (o.base ?? 0) + (o.weapon ? w?.might ?? 0 : 0) - (magical ? es.res : es.def);
  dmg *= smMultiplier(b, u, e, magical, o.weapon ? w : undefined, o.element, unitDist(u, e), true);
  dmg = Math.max(1, Math.floor(dmg));
  if (e.buffs.some((x) => x.barrier)) dmg = 0;
  const os = smOnStrike(b, u, e, dmg, magical);
  dmg = Math.min(os.dmg, e.hp);
  if (os.line) out.lines.push(os.line);
  e.hp -= dmg;
  if (dmg > 0) e.lastHitBy = u.uid;
  const killed = e.hp <= 0;
  const statuses: StatusKind[] = [];
  if (!killed && o.status) { addStatus(e, o.status, 1); statuses.push(o.status); }
  out.hits.push({ uid: e.uid, dmg, hp: e.hp, killed, statuses });
  out.lines.push(...smAfterHit(b, u, e, dmg, w, true));
  if (killed) {
    u.kills++;
    b.units = b.units.filter((x) => x !== e);
    if (!e.summoned) b.fallen.push(e);
    b.log.push(`${u.name} defeated ${e.name}.`);
    smOnKill(b, u, e);
  }
  return dmg;
}
const healAmt = (out: SMOutcome, a: Unit, amt: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(amt)); if (h > 0) { a.hp += h; out.heals.push({ uid: a.uid, amount: h }); } };

export function castSmash(b: Battle, u: Unit, def: AbilityDef, rng: RNG, target?: Unit, at?: Pos): SMOutcome | null {
  if (!isSmashAbility(def)) return null;
  smState(b);
  const out: SMOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [], free: !!def.freeAction };
  const foesWithin = (r: number) => foesOf(b, u).filter((e) => !e.hidden && unitDist(u, e) <= r);
  const nearest = (r: number) => foesWithin(r).sort((x, y) => unitDist(u, x) - unitDist(u, y))[0];
  const before = u.name;
  const form = (id: string, turns?: number) => { if (!becomes(b, u, id, turns)) return false; out.transformed = before; return true; };
  switch (def.id) {
    case 'smInhale': {
      const t = target!;
      strike(b, u, t, out, { stat: 'str', base: 4 });
      if (b.units.includes(t) && !isDeity(t)) {
        const pool = t.abilities.filter((id) => { const a = ABILITIES[id]; return a && a.wild && !a.ultimate && !FINAL_SMASHES.has(id) && id !== 'smInhale'; });
        if (pool.length) {
          const id = pool[rng.int(0, pool.length - 1)];
          if (u.smCopied) u.abilities = u.abilities.filter((x) => x !== u.smCopied);
          if (!u.abilities.includes(id)) { u.abilities.push(id); u.smCopied = id; }
          out.lines.push(`${u.name} copies ${ABILITIES[id].name}!`);
        } else out.lines.push(`${u.name} spits ${t.name} out: nothing to copy.`);
      }
      return out;
    }
    case 'smSuperInflate': if (!form('giganticKirby', 3)) return null; out.lines.push('Kirby puffs up to a gigantic size!'); return out;
    case 'smShedSuit': if (!form('zeroSuitSamus')) return null; out.lines.push('Samus sheds the Power Suit!'); return out;
    case 'smSuitUp': if (!form('samus')) return null; out.lines.push('The Power Suit assembles around her.'); return out;
    case 'smMegaEvolveX': if (!form('megaCharizardX')) return null; out.lines.push('Charizard mega-evolves: Mega Charizard X!'); return out;
    case 'smOneWingedAngel': if (!form('oneWingedSephiroth')) return null; out.lines.push('A single black wing unfolds.'); return out;
    case 'smDevilGeneAwaken': if (!form('devilKazuya')) return null; out.lines.push('The Devil Gene awakens!'); return out;
    case 'smAegisSwap': {
      const into = tid(u) === 'pyra' ? 'mythra' : 'pyra';
      if (!form(into)) return null;
      if (wears(u, 'aegisBoost')) healAmt(out, u, u.stats.hp * 0.15);
      out.lines.push(`${before} swaps: ${u.name} takes over.`);
      return out;
    }
    case 'smSwarmTransformation': {
      let id = NEXT_SWARM[tid(u)] ?? 'masterGiant';
      for (let i = 0; i < 6 && !roomFor(b, u, Math.max(1, TEMPLATES[id]?.size ?? 1)); i++) id = NEXT_SWARM[id];
      if (!form(id)) return null;
      if (bonusOf(b, u) === 'smSwarmThrift') (u.cooldowns ??= {}).smSwarmTransformation = 1;
      out.lines.push(`The swarm reshapes itself: ${u.name}!`);
      return out;
    }
    case 'smShadowReplication': {
      const t = target!;
      const copyStats = { ...t.stats };
      if (!form(t.templateId!)) return null;
      for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res', 'lck'] as const) u.stats[k] = Math.round(copyStats[k] * 0.9);
      u.stats.hp = Math.max(40, Math.round(copyStats.hp * 0.9));
      u.hp = Math.min(u.stats.hp, Math.max(u.hp, Math.round(u.stats.hp * 0.9)));
      u.name = `Master Shadow (${t.name})`;
      u.smShadow = true;
      const art = artFor(t.templateId);
      if (art) u.artOverride = art;
      out.lines.push(`The swarm takes ${t.name}'s shape!`);
      return out;
    }
    case 'smPokemonSwitch': {
      const st = smState(b);
      for (let i = 0; i < 3; i++) {
        const at0 = ((st.switchAt[u.uid] ?? -1) + 1) % 3;
        st.switchAt[u.uid] = at0;
        const id = POKEMON_TEAM[at0];
        if (b.units.some((a) => a.team === u.team && canon(a) === id)) continue;
        const p = summonUnit(b, u, id, 3, 0.9);
        if (p) { out.lines.push(`"${p.name}, I choose you!"`); return out; }
      }
      return null;
    }
    case 'smPikminPluck': {
      const id = PIKMIN_ORDER[(summonsOf(b, u).length + b.turn) % PIKMIN_ORDER.length];
      const p = summonUnit(b, u, id, 4);
      if (!p) return null;
      out.lines.push(`${u.name} plucks a ${p.name}!`);
      return out;
    }
    case 'smCallLuma': { const p = summonUnit(b, u, 'luma', 99); if (!p) return null; out.lines.push('A Luma spins down to Rosalina\'s side.'); return out; }
    case 'smSummonArsene': { const p = summonUnit(b, u, 'arsene', 3, 0.8); if (!p) return null; u.smRebellion = 0; out.lines.push('"Arsène!" The Persona tears free.'); return out; }
    case 'smCommandSelection': return commandSelection(b, u, rng, out);
    case 'smMine': {
      const k = keyOf(b, at!.x, at!.y);
      b.tiles[k] = 'plain';
      giveItem(u, 'ore', 1);
      out.lines.push(`${u.name} mines it out: +1 Ore.`);
      return out;
    }
    case 'smCraft': {
      const red = u.pack.findIndex((p) => p.id === 'redstone');
      if (red >= 0) { if (--u.pack[red].uses <= 0) u.pack.splice(red, 1); } else takeItem(u, 'ore', bonusOf(b, u) === 'smCrafting' ? 1 : 2);
      if (!u.weapons.includes('smDiamondSword') && u.weapons.length < 5) { u.weapons.unshift('smDiamondSword'); out.lines.push(`${u.name} crafts a Diamond Sword!`); }
      else { buff(u, 'smCrafted', 'Diamond Gear', 99, { str: 5, def: 8 }); out.buffed.push(u.uid); out.lines.push(`${u.name} crafts diamond gear (+5 STR, +8 DEF).`); }
      return out;
    }
    case 'smPuppetCreation': case 'smDarkPuppetCreation': {
      const t = target!;
      const light = def.id === 'smPuppetCreation';
      const p = summonUnit(b, u, t.templateId!, 3 + (bonusOf(b, u) === 'smLightPuppets' ? 2 : 0), 0.6, { smPuppet: light ? 'light' : 'dark', name: `${t.name} (puppet)` });
      if (!p) return null;
      out.lines.push(`A ${light ? 'light' : 'dark'} puppet of ${t.name} takes the field!`);
      return out;
    }
    case 'smConsumptionOfLight': {
      let n = 0;
      for (let k = 0; k < b.tiles.length; k++) if (b.tiles[k] === 'radiantGround' || b.tiles[k] === 'divineGround') { b.tiles[k] = 'abyssalGround'; n++; }
      healAmt(out, u, u.stats.hp * 0.04 * n);
      u.mp = Math.min(u.stats.mp, u.mp + Math.ceil(u.stats.mp * 0.04 * n));
      out.lines.push(n ? `Dharkon devours ${n} space${n > 1 ? 's' : ''} of light.` : 'There is no light left to devour.');
      return out;
    }
    case 'smDimensionalShift': out.warped = { from: { x: u.x, y: u.y }, to: { ...at! } }; u.x = at!.x; u.y = at!.y; out.lines.push(`${u.name} shifts through Subspace.`); return out;
    case 'smSwarmUnleashed': {
      let n = 0;
      for (const id of ['masterGiant', 'masterBeast', 'masterEdges']) if (summonUnit(b, u, id, 3, 0.3, { name: `${TEMPLATES[id].name} (manifestation)` })) n++;
      out.lines.push(n ? `The swarm unleashes ${n} manifestation${n > 1 ? 's' : ''}!` : 'The swarm has no room to spread.');
      return out;
    }
    case 'smEndOfEverything': {
      const other = b.units.find((a) => a !== u && a.team === u.team && (canon(a) === 'galeem' || canon(a) === 'dharkon') && canon(a) !== canon(u) && unitDist(a, u) <= 5)!;
      other.mp = Math.max(0, other.mp - 100);
      for (const e of foesOf(b, u)) { strike(b, u, e, out, { stat: 'mag', base: 30, element: roll(b) % 2 ? 'light' : 'dark' }); if (e.hp > 0) e.buffs = e.buffs.filter((x) => x.stats && Object.values(x.stats).some((v) => (v ?? 0) < 0)); }
      for (const s of b.units.filter((x) => x.team !== u.team && x.smTemp !== undefined)) b.units = b.units.filter((x) => x !== s);
      for (let i = 0; i < 12; i++) { const k = roll(b) * b.tiles.length / 100 | 0; if (b.tiles[k] === 'plain') b.tiles[k] = i % 2 ? 'radiantGround' : 'abyssalGround'; }
      for (const a of [u, other]) { buff(a, 'smEndOfEverything', 'The End of Everything', 3, { mag: 10, res: 10 }); out.buffed.push(a.uid); }
      out.lines.push('Light and darkness tear across the battlefield together: the End of Everything.');
      return out;
    }
    // Transforming Final Smashes
    case 'smGigaBowserPunch': {
      const big = roomFor(b, u, 5) && form('gigaBowser', 2);
      const t = big ? nearest(3) : undefined;
      if (t) strike(b, u, t, out, { stat: 'str', base: 28 }); else for (const e of foesWithin(2)) strike(b, u, e, out, { stat: 'str', base: 28 });
      out.lines.push(big ? 'Bowser becomes Giga Bowser and throws a colossal punch!' : 'Giga Bowser Punch!');
      return out;
    }
    case 'smSuperSonicFS': form('superSonic', 3); for (const e of foesWithin(3)) strike(b, u, e, out, { stat: 'str', base: 18 }); out.lines.push('The Chaos Emeralds blaze: Super Sonic!'); return out;
    case 'smAuraStorm': form('megaLucario'); for (const e of foesWithin(3)) strike(b, u, e, out, { stat: 'mag', base: 24 }); out.lines.push('Lucario mega-evolves and unleashes an Aura Storm!'); return out;
    case 'smPsystrike': form('megaMewtwoY'); for (const e of foesWithin(3)) strike(b, u, e, out, { stat: 'mag', base: 24, status: 'stun' }); out.lines.push('Mewtwo mega-evolves: Psystrike!'); return out;
    case 'smSuperPacManFS': form('superPacMan', 3); for (const e of foesWithin(2)) strike(b, u, e, out, { stat: 'str', base: 18 }); out.lines.push('Wakka wakka: Super Pac-Man!'); return out;
  }
  return null;
}

function giveItem(u: Unit, id: string, n: number) {
  const p = u.pack.find((x) => x.id === id);
  if (p) p.uses += n; else if (u.pack.length < 6 && ITEMS[id]) u.pack.push({ id, uses: n });
}
function takeItem(u: Unit, id: string, n: number) {
  for (const p of u.pack) if (p.id === id && n > 0) { const t = Math.min(n, p.uses); p.uses -= t; n -= t; }
  u.pack = u.pack.filter((p) => p.uses > 0);
}

/** Hero's Command Selection: a spell at random from his twenty. */
function commandSelection(b: Battle, u: Unit, rng: RNG, out: SMOutcome): SMOutcome {
  const foes = foesOf(b, u).filter((e) => !e.hidden).sort((x, y) => unitDist(u, x) - unitDist(u, y));
  const t = foes.find((e) => unitDist(u, e) <= 4);
  const allies = [u, ...alliesOf(b, u)].filter((a) => unitDist(a, u) <= 3);
  const spells = ['Sizz', 'Sizzle', 'Bang', 'Kaboom', 'Flame Slash', 'Kacrackle Slash', 'Hatchet Man', 'Whack', 'Thwack', 'Heal', 'Oomph', 'Psyche Up', 'Acceleratle', 'Bounce',
    'Snooze', 'Zoom', 'Kaclang', 'Metal Slash', 'Hocus Pocus', 'Magic Burst', 'Kamikazee'];
  const pick = spells[rng.int(0, spells.length - 1)];
  out.lines.push(`Command Selection: ${pick}!`);
  const area = (r: number, base: number, el?: Element) => { for (const e of foesOf(b, u).filter((x) => t && unitDist(x, t) <= r)) strike(b, u, e, out, { stat: 'mag', base, element: el }); };
  switch (pick) {
    case 'Sizz': if (t) strike(b, u, t, out, { stat: 'mag', base: 8, element: 'fire' }); break;
    case 'Sizzle': area(1, 12, 'fire'); break;
    case 'Bang': area(1, 10); break;
    case 'Kaboom': area(2, 18); break;
    case 'Flame Slash': if (t) strike(b, u, t, out, { stat: 'str', base: 10, weapon: true, element: 'fire' }); break;
    case 'Kacrackle Slash': if (t) strike(b, u, t, out, { stat: 'str', base: 8, weapon: true, element: 'ice', status: 'freeze' }); break;
    case 'Hatchet Man': if (t) strike(b, u, t, out, { stat: 'str', base: rng.chance(50) ? 30 : 0, weapon: true }); break;
    case 'Whack': case 'Thwack': {
      const list = pick === 'Whack' ? (t ? [t] : []) : foesOf(b, u).filter((e) => unitDist(e, u) <= 3);
      for (const e of list) { if (ordinary(e) && rng.chance(pick === 'Whack' ? 30 : 20)) { e.hp = 1; strike(b, u, e, out, { stat: 'mag', base: 99 }); out.lines.push(`${e.name} is defeated instantly!`); } else out.lines.push(`${e.name} resists.`); }
      break;
    }
    case 'Heal': healAmt(out, u, u.stats.hp * 0.5); break;
    case 'Oomph': for (const a of allies) { buff(a, 'smOomph', 'Oomph', 3, { str: 8 }); out.buffed.push(a.uid); } break;
    case 'Psyche Up': buff(u, 'smPsycheUp', 'Psyche Up', 2, { str: 12, mag: 12 }); out.buffed.push(u.uid); break;
    case 'Acceleratle': for (const a of allies) { buff(a, 'smAcceleratle', 'Acceleratle', 2, { spd: 6, mov: 2 }); out.buffed.push(a.uid); } break;
    case 'Bounce': for (const a of allies) { buff(a, 'smBounce', 'Bounce', 2, { res: 10 }); out.buffed.push(a.uid); } break;
    case 'Snooze': for (const e of foesOf(b, u).filter((x) => unitDist(x, u) <= 3)) { addStatus(e, 'sleep', 2); out.statuses.push({ uid: e.uid, kind: 'sleep' }); } break;
    case 'Zoom': { const p = tilesInRange(b, u, 3, 6, u.size).find((q) => free(b, u, q.x, q.y)); if (p) { out.warped = { from: { x: u.x, y: u.y }, to: p }; u.x = p.x; u.y = p.y; } break; }
    case 'Kaclang': buff(u, 'smKaclang', 'Kaclang', 1, {}, true); out.buffed.push(u.uid); break;
    case 'Metal Slash': if (t) strike(b, u, t, out, { stat: 'str', base: mechanical(t) ? 25 : 6, weapon: true }); break;
    case 'Hocus Pocus': {
      const r = rng.int(0, 3);
      if (r === 0) healAmt(out, u, u.stats.hp);
      else if (r === 1) { buff(u, 'smHocusPocus', 'Hocus Pocus', 3, { str: 10, mag: 10, def: 10, res: 10 }); out.buffed.push(u.uid); }
      else if (r === 2) { u.hp = Math.max(1, Math.floor(u.hp / 2)); out.lines.push('Hocus Pocus backfires!'); }
      else u.mp = u.stats.mp;
      break;
    }
    case 'Magic Burst': area(3, Math.floor(u.mp / 2)); u.mp = 0; break;
    case 'Kamikazee': {
      for (const e of foesOf(b, u).filter((x) => unitDist(x, u) <= 3)) { if (ordinary(e)) { e.hp = 1; strike(b, u, e, out, { stat: 'mag', base: 99 }); } else strike(b, u, e, out, { stat: 'mag', base: 30 }); }
      u.hp = 0;
      b.units = b.units.filter((x) => x !== u);
      b.fallen.push(u);
      out.lines.push(`${u.name} gives everything to Kamikazee.`);
      break;
    }
  }
  return out;
}

/** After any ability: the Final Smash spent, Monado Arts exclusivity, drains, dashes, the Rebellion and Limit, Protean. */
export function smAfterAbility(b: Battle, u: Unit, def: AbilityDef, res: { hits: { uid: string; dmg: number }[]; heals: { uid: string; amount: number }[]; buffed: string[] }) {
  if (!smLive(b) || !SM_ID.test(def.id)) return;
  if (FINAL_SMASHES.has(def.id)) u.smGauge = 0;
  if (MONADO_ARTS.includes(def.id)) u.buffs = u.buffs.filter((x) => x.id === def.wild?.buff?.id || !MONADO_ARTS.includes(x.id));
  const w = def.wild;
  const dealt = res.hits.reduce((n, h) => n + h.dmg, 0);
  // Drains: data-driven damage abilities with a heal heal their user.
  if (w?.dmg && w.heal && (w.target === 'foe' || w.target === 'foes' || w.target === 'tile') && dealt > 0) {
    const h = Math.min(u.stats.hp - u.hp, Math.ceil(u.stats.hp * (w.heal.pct ?? 0)));
    if (h > 0) { u.hp += h; res.heals.push({ uid: u.uid, amount: h }); }
  }
  // Dashes: a foe-target ability with `move` leaves its user beside the target.
  if (w?.move && w.target === 'foe' && res.hits[0]) {
    const t = b.units.find((x) => x.uid === res.hits[0].uid) ?? b.fallen.find((x) => x.uid === res.hits[0].uid);
    if (t) { const p = tilesInRange(b, t, 1, 1, t.size).filter((q) => free(b, u, q.x, q.y)).sort((p1, p2) => footDist(p1.x, p1.y, u.size, u.x, u.y, u.size) - footDist(p2.x, p2.y, u.size, u.x, u.y, u.size))[0]; if (p) { u.x = p.x; u.y = p.y; } }
  }
  if (def.id === 'smRebelsGuard') u.smRebellion = (u.smRebellion ?? 0) + u.stats.hp * 0.2;
  if (def.id === 'smLimitCharge') u.smLimit = Math.min(100, (u.smLimit ?? 0) + 40);
  if (def.id === 'smBonusFruit') u.smFruit = (u.smFruit ?? 0) + 1;
  if (def.id === 'smFlareBlitz' && dealt) { const r = Math.min(u.hp - 1, Math.ceil(dealt / 4)); if (r > 0) u.hp -= r; }
  if (def.id === 'smVoltTackle' && has(u, 'smUnstableElectricity')) u.hp = Math.max(1, u.hp - Math.ceil(u.stats.hp * 0.15));
  if (has(u, 'smProtean') && w?.dmg?.element) buff(u, `smProtean:${w.dmg.element}`, `Protean (${w.dmg.element})`, 1);
  // Lucas's PSI Recovery and Dr. Mario's Medical Expertise.
  const more = (has(u, 'smPsiRecovery') ? 0.3 : has(u, 'smMedicalExpertise') ? 0.5 : wears(u, 'holy') ? 0.25 : u.team !== 'player' ? 0 : b.bonus === 'smCopyHealing' ? 0.25 : b.bonus === 'smKeybladeLight' ? 0.15 : 0)
    + (inGroup(b, u, 'mushroomRoyalty') ? 0.25 : 0);
  if (more) for (const h of [...res.heals]) { const a = b.units.find((x) => x.uid === h.uid); if (a) { const x = Math.min(a.stats.hp - a.hp, Math.ceil(h.amount * more)); if (x > 0) { a.hp += x; h.amount += x; } } }
  // Sora's Light of the Heart; Richter's Divine Hunter.
  if (has(u, 'smLightOfTheHeart') && w?.dmg?.element === 'light') for (const a of alliesOf(b, u).filter((x) => unitDist(x, u) <= 2)) buff(a, 'smLightOfTheHeart', 'Light of the Heart', 2, { str: 3, mag: 3 });
  if (has(u, 'smDivineHunter') && w?.dmg?.sacred) for (const h of res.hits) { const t = b.units.find((x) => x.uid === h.uid); if (t) for (const a of alliesOf(b, u).filter((x) => unitDist(x, t) <= 1)) addStatus(a, 'protected', 1); }
  // Pyra's Flame Nova: heavy attacks leave burning ground.
  if (has(u, 'smFlameNovaSkill') && (def.mp + (def.sta ?? 0)) >= 15) for (const h of res.hits) { const t = b.units.find((x) => x.uid === h.uid); if (t) { const k = keyOf(b, t.x, t.y); if (b.tiles[k] === 'plain') b.tiles[k] = 'flames'; } }
  // Buffs last longer with the Shulk commander.
  if (u.team === 'player' && b.bonus === 'smMonadoEnhance' && w?.buff && w.target === 'self') for (const x of u.buffs) if (x.id === w.buff.id) x.turns += 1;
}

/** The Smash bosses and fighters aim their abilities on the enemy side. */
export function smEnemyCast<R>(b: Battle, u: Unit, usable: (d: AbilityDef) => boolean, cast: (id: string, target?: string, at?: Pos) => R | null): R | null {
  if (u.team !== 'enemy' || !smLive(b) || !u.skills.some((s) => SM_SKILLS.has(s))) return null;
  const boss = !!u.isBoss;
  if (!boss && roll(b) >= 35) return null;
  const foes = foesOf(b, u).filter((e) => !e.hidden);
  if (!foes.length) return null;
  const ids = u.abilities.filter((id) => SM_ID.test(id) && ABILITIES[id] && usable(ABILITIES[id]));
  // Transform when it pays: below half HP, or the gauge is full.
  for (const id of ['smOneWingedAngel', 'smDevilGeneAwaken', 'smSwarmTransformation', 'smMegaEvolveX']) if (ids.includes(id) && (u.hp < u.stats.hp * 0.6 || id === 'smMegaEvolveX')) { const r = cast(id); if (r) return r; }
  const score = (def: AbilityDef) => (def.ultimate ? 30 : 0) + (def.wild?.dmg?.base ?? 0) * ((def.wild?.dmg?.hits ?? 1)) + (def.wild?.radius ?? 0) * 4;
  const damaging = ids.map((id) => ABILITIES[id]).filter((d) => d.wild?.dmg || FINAL_SMASHES.has(d.id) && SMASH_AIM[d.id]).sort((x, y) => score(y) - score(x));
  for (const def of damaging) {
    if (def.ultimate && !FINAL_SMASHES.has(def.id) && u.hp > u.stats.hp * 0.7 && b.turn < 3) continue;
    const w = def.wild;
    if (!w) { const r = cast(def.id); if (r) return r; continue; }
    if (w.target === 'foe') {
      const t = abilityTargets(b, u, def).filter((e) => e.team !== u.team).sort((x, y) => x.hp - y.hp)[0];
      if (t) { const r = cast(def.id, t.uid); if (r) return r; }
    } else if (w.target === 'tile') {
      const tiles = abilityTiles(b, u, def);
      const best = tiles.map((p) => ({ p, n: foes.filter((e) => footDist(p.x, p.y, 1, e.x, e.y, e.size) <= (w.radius ?? 0)).length })).sort((x, y) => y.n - x.n)[0];
      if (best && best.n > 0) { const r = cast(def.id, undefined, best.p); if (r) return r; }
    } else if (w.target === 'foes') {
      if (foes.some((e) => unitDist(u, e) <= (w.radius ?? 1))) { const r = cast(def.id); if (r) return r; }
    }
  }
  return null;
}

// ───────────────────────── Items ─────────────────────────

const POKEMON_POOL = ['pikachu', 'squirtle', 'ivysaur', 'jigglypuff', 'pichu', 'charizard', 'lucario', 'greninja', 'incineroar'];
const MASTER_POOL = ['mewtwo', 'charizard', 'lucario', 'greninja'];
const ASSISTS = ['isabelle', 'villager', 'miiBrawler', 'miiSwordfighter', 'miiGunner', 'hyruleSoldier', 'hyruleKnight', 'sheikahWarrior', 'luma', 'kazooie'];

export function useSmashItem(b: Battle, u: Unit, id: string, at?: Pos): string | null {
  const allies = (r: number) => [u, ...alliesOf(b, u)].filter((a) => unitDist(a, u) <= r);
  const foes = (r: number) => foesOf(b, u).filter((e) => unitDist(e, u) <= r);
  const heal = (a: Unit, f: number) => { a.hp = Math.min(a.stats.hp, a.hp + Math.ceil(a.stats.hp * f)); };
  const pick = (list: string[]) => list[roll(b) % list.length];
  switch (id) {
    case 'smashBall': smState(b); u.smGauge = 100; return `${u.name} breaks the Smash Ball! The Final Smash is ready.`;
    case 'maximTomato': heal(u, 0.5); if (has(u, 'smGluttony')) u.smMeals = (u.smMeals ?? 0) + 1; return `${u.name} eats a Maxim Tomato.`;
    case 'poisonMushroom': { const t = at && b.units.find((e) => e.team !== u.team && footDist(at.x, at.y, 1, e.x, e.y, e.size) === 0); if (!t) return 'It rolls away.'; buff(t, 'smShrunk', 'Shrunk', 3, { str: -5, def: -5 }); return `${t.name} shrinks!`; }
    case 'superStar': buff(u, 'smStarman', 'Super Star', 1); return `${u.name} is invincible!`;
    case 'smTimer': for (const e of foes(5)) buff(e, 'smSlowed', 'Timer', 2, { mov: -2, spd: -5 }); return 'Time slows for the enemy.';
    case 'smLightning': for (const e of foes(6)) buff(e, 'smShrunk', 'Shrunk', 2, { str: -4, mag: -4, def: -4 }); return 'Lightning strikes: the enemy shrinks!';
    case 'warpStar': {
      if (!at || !free(b, u, at.x, at.y)) return 'The Warp Star can\'t land there.';
      u.x = at.x; u.y = at.y;
      const out: SMOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [] };
      for (const e of foes(1)) strike(b, u, e, out, { stat: 'str', base: 10 });
      return `${u.name} rides the Warp Star and crashes down!${out.lines.length ? ' ' + out.lines.join(' ') : ''}`;
    }
    case 'teamHealer': for (const a of allies(2)) heal(a, 0.3); return 'Everyone nearby is healed.';
    case 'healingField': for (const a of allies(2)) { heal(a, 0.2); addStatus(a, 'regen', 3); } return 'A healing field spreads.';
    case 'healingSprout': addStatus(u, 'regen', 4); return 'A sprout takes root on its new friend.';
    case 'bumper': for (const e of foes(1)) pushAway(b, e, u, 2); return 'Boing!';
    case 'pokeBall': { const p = summonUnit(b, u, pick(POKEMON_POOL), 3, 0.8); return p ? `${p.name} pops out of the Poké Ball!` : 'The Poké Ball is empty.'; }
    case 'masterBall': { const p = summonUnit(b, u, pick(MASTER_POOL), 3, 0.9); return p ? `A rare Pokémon: ${p.name}!` : 'Nothing comes out.'; }
    case 'assistTrophy': { const p = summonUnit(b, u, pick(ASSISTS), 3, 0.9); return p ? `${p.name} comes to help!` : 'The trophy stays shut.'; }
    case 'ore': return `${u.name} turns the Ore over in their hands. (Steve can Craft with it.)`;
    case 'redstone': return 'It hums with power. (Steve\'s next Craft costs no Ore.)';
    case 'goldenApple': heal(u, 0.4); addStatus(u, 'protected', 3); if (has(u, 'smGluttony')) u.smMeals = (u.smMeals ?? 0) + 1; return `${u.name} eats a Golden Apple.`;
    case 'chaosEmerald': smState(b); fillGauge(b, u, 50); return 'The Chaos Emerald glows: +50 Final Smash gauge.';
    case 'wonderwingFeather': smState(b); u.sta = Math.min(u.stats.sta, u.sta + 20); fillGauge(b, u, 15); return 'Golden feathers: +20 STA.';
  }
  return null;
}
/** Unit panel summary (null: nothing to show). */
export function smStatus(b: Battle, u: Unit): string | null {
  const parts: string[] = [];
  if (hasFinal(u)) parts.push(u.usedAbilities?.some((id) => FINAL_SMASHES.has(id)) ? 'Final Smash used' : `Final Smash ${gaugeOf(u)}/100`);
  if (u.smStacks) parts.push(has(u, 'smFlowerPower') ? `Flower Power +${u.smStacks}` : `Galaxia +${u.smStacks} Crit`);
  if (u.smRevenge) parts.push(`Revenge +${u.smRevenge}`);
  if (u.smKo) parts.push(`KO Meter ${Math.min(100, Math.round(u.smKo / 0.6))}%`);
  if (u.smLimit) parts.push(`Limit ${Math.round(u.smLimit)}%`);
  if (u.smRebellion) parts.push(`Rebellion ${Math.min(100, Math.round(100 * u.smRebellion / (u.stats.hp * 0.4)))}%`);
  if (u.smCopied) parts.push(`Copied: ${ABILITIES[u.smCopied]?.name}`);
  if (u.smBelly !== undefined) parts.push(`Belly Armor ${30 - u.smBelly}`);
  if (u.smTemp !== undefined) parts.push(`${u.smPuppet ? 'Puppet' : 'Summoned'} (${u.smTemp + 1} turn${u.smTemp ? 's' : ''} left)`);
  if (u.smForm !== undefined) parts.push(`Transformed (${u.smForm} turn${u.smForm > 1 ? 's' : ''} left)`);
  if (u.smManifest) parts.push(u.isBoss ? 'Trial manifestation' : 'Trophy (fights below full strength)');
  if (has(u, 'smMiningAndCrafting')) parts.push(`Ore ${packOre(u)}`);
  void moveTypeOf; void b;
  return parts.length ? parts.join(' · ') : null;
}
