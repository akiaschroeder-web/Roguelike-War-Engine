// The Gods and Goddesses micro pack battle rules (docs/gods-pack.md): the six deities' personal skills and abilities,
// their ultimates, the divine equipment, the six commanders' bonuses, the eight group supports and the pack's
// battlefield spaces (Divine Ground, Sacred Grove, Sacred Sand, Stasis Field, Essence Well, Divine Barrier, Golden
// Sanctuary). The divine unit rules every deity shares (Hylia too) live in engine/divine.ts.
// Hooks are called from battle.ts, combat.ts, abilities.ts, status.ts, wild.ts, units.ts, grid.ts and run.ts.

import { ENEMIES, TEMPLATES, WEAPONS } from '../data/registry';
import { GODS_AIM, GODS_ENEMY_CASTS, GOLDEN, ORACLE_OF, TEMPORAL } from '../content/gods';
import { LINKS } from '../content/dic';
import { isDeity } from './divine';
import { anchorCost, footDist, footprint, inBounds, keyOf, tilesInRange, unitAt, unitDist } from './grid';
import { RNG } from './rng';
import { INF } from './rules';
import { addStatus, STATUS_INFO } from './status';
import { restoreForm, roomFor, transformInto } from './transform';
import { activeGear, effectiveStats, makeEnemy, unitTags } from './units';
import { setTimed } from './wild';
import type { AbilityDef, Battle, Element, Pos, StatusKind, Terrain, Unit, WeaponDef } from './types';

declare module './types' {
  interface Battle {
    /** Gods and Goddesses battle state. */
    gods?: GodsState;
  }
  interface Unit {
    /** The Horned Demon's Essence (kept on the unit for the whole run). */
    gdEssence?: number;
    /** A temporary summon (Creation of Life, Spirit Guardian): turns left. */
    gdTemp?: number;
    /** A divine trial's manifestation: the share of its full damage it deals. */
    gdManifest?: number;
    /** Battle-wide status immunities (groups, the Colossus, Creation of Life), refreshed each phase. */
    gdImmune?: string[];
    /** Wrath of the Desert Colossus: turns left as the Colossus, and the size to return to. */
    gdColossus?: { turns: number; size: number };
  }
}

interface Snap { x: number; y: number; hp: number; sta: number; mp: number; turn: number }
export interface GodsState {
  /** Last phase processed (`turn:team`). */
  phase?: string;
  /** Where each unit stood (and its HP/STA/MP) at the start of the last few phases. */
  hist: Record<string, Snap[]>;
  /** Dawn of the First Day: the battle at the start of the last two allied phases (JSON). */
  snaps: { turn: number; json: string }[];
  /** Laws of the Heavens in force: whose, which, and the last turn. */
  laws: { team: Unit['team']; laws: string[]; until: number }[];
  /** Volcanic Ascension's vents. */
  vents: { x: number; y: number; owner: string; team: Unit['team']; turns: number }[];
  /** Sacred Sand: tile -> the side it favours. */
  sand: Record<number, Unit['team']>;
  /** Soul Mortgage debts: uid -> the turn they come due. */
  mortgage: Record<string, number>;
  /** Spells left to reflect: uid -> charges. */
  reflect: Record<string, number>;
  /** Once-per-battle saves already spent (`farore:<uid>`, `guardians`, `eternity`) and battle-wide flags (`noFear:<team>`). */
  used: string[];
  /** Essence from the Horned Statue Fragment this battle, by uid. */
  fragment: Record<string, number>;
}

export const gdState = (b: Battle): GodsState => (b.gods ??= { hist: {}, snaps: [], laws: [], vents: [], sand: {}, mortgage: {}, reflect: {}, used: [], fragment: {} });
const has = (u: Unit, s: string) => u.skills.includes(s);
const tid = (u: Unit) => u.bossId ?? u.templateId ?? u.artId ?? '';
const canon = (u: Unit) => u.templateId ?? tid(u);
const hasBuff = (u: Unit, id: string) => u.buffs.some((x) => x.id === id);
const foesOf = (b: Battle, u: Unit) => b.units.filter((e) => e.team !== u.team && !e.captive);
const alliesOf = (b: Battle, u: Unit) => b.units.filter((a) => a !== u && a.team === u.team && !a.captive);
const groups = (b: Battle, u: Unit) => (u.team === 'player' ? b.groupSupports ?? [] : []);
const wields = (u: Unit, tag: string) => !!WEAPONS[u.weapons[0]]?.gd?.includes(tag);
const wears = (u: Unit, tag: string) => activeGear(u).some((g) => g.gd?.includes(tag));
const tileAt = (b: Battle, x: number, y: number): Terrain | undefined => (inBounds(b, x, y) ? b.tiles[keyOf(b, x, y)] : undefined);
const tilesOf = (b: Battle, u: Unit) => footprint(u.x, u.y, u.size).map((p) => tileAt(b, p.x, p.y));
const living = (u: Unit) => !unitTags(u).some((t) => t === 'undead' || t === 'construct' || t === 'automaton' || t === 'vessel');
const isGerudo = (u: Unit) => u.race === 'gerudo' || unitTags(u).includes('gerudo');
function buff(u: Unit, id: string, name: string, turns: number, stats: Record<string, number> = {}, barrier = false) {
  u.buffs = u.buffs.filter((x) => x.id !== id);
  u.buffs.push({ id, name, turns, stats, ...(barrier ? { barrier } : {}) });
}

/** Group supports (section 13, Groups). The Sacred Triforce takes the three goddesses and any Link, Zelda and Ganondorf. */
export const ZELDAS = ['zelda', 'zeldaWW', 'zeldaTP', 'zeldaSS', 'zeldaWild', 'zeldaHyrule', 'zeldaLegend', 'zeldaLegend2', 'zeldaST', 'zeldaMC', 'zeldaFS', 'zeldaALBW', 'zeldaEoW', 'zeldaCDI', 'zeldaDiC', 'sleepingZelda', 'tetra', 'sheik'];
export const GANONDORFS = ['ganondorf', 'ganondorfWW', 'ganondorfTP', 'ganondorfWild', 'ganondorfHW', 'ganon'];
const GROUP_MEMBERS: Record<string, string[]> = {
  goldenGoddesses: GOLDEN, guardiansOfCreation: [...GOLDEN, 'hylia'], sacredTriforce: [...GOLDEN, ...LINKS, ...ZELDAS, ...GANONDORFS],
  threeOracles: [...GOLDEN, 'din', 'nayru', 'farore'], sacredDragons: [...GOLDEN, 'dinraal', 'naydra', 'farosh'], beyondEternity: ['goddessOfTime', 'hylia', 'terrako'],
  daughtersOfTheDesert: ['gerudoGoddess', 'nabooru', 'urbosa', 'riju', 'ardi'], forbiddenDivinity: ['hornedDemon', 'demise', 'nullEoW'],
};
export const GODS_GROUPS = Object.keys(GROUP_MEMBERS);
const inGroup = (b: Battle, u: Unit, g: string) => groups(b, u).includes(g) && GROUP_MEMBERS[g].includes(canon(u));

/** The pack's skills, gear and bonuses (most hooks do nothing in battles without them). */
const GD_SKILLS = ['armsOfCreation', 'lawOfCreation', 'breathOfCreation', 'beyondTheFlowOfTime', 'bargainOfEssence', 'motherOfTheDesert'];
const GD_BONUSES = new Set(['powerOfDin', 'wisdomOfNayru', 'courageOfFarore', 'eternalHourglass', 'forbiddenBargain', 'desertMatriarch']);
const GD_TILES = new Set<Terrain>(['divineGround', 'sacredGrove', 'sacredSand', 'stasisField', 'essenceWell', 'divineBarrier', 'goldenSanctuary']);
const gdUnit = (u: Unit) => GD_SKILLS.some((s) => u.skills.includes(s)) || !!WEAPONS[u.weapons[0]]?.gd || activeGear(u).some((g) => !!g.gd) || isDeity(u)
  || u.buffs.some((x) => x.id.startsWith('gods')) || u.gdTemp !== undefined || u.gdEssence !== undefined;
const quiet = new WeakMap<Battle, string>();
/** Does anything from this pack take part in this battle? */
export function gdLive(b: Battle): boolean {
  if (b.gods) return true;
  const k = `${b.turn}:${b.phase}:${b.units.length}`;
  if (quiet.get(b) === k) return false;
  if (GD_BONUSES.has(b.bonus ?? '') || (b.groupSupports ?? []).some((g) => g in GROUP_MEMBERS) || b.units.some(gdUnit) || b.tiles.some((t) => GD_TILES.has(t))) { gdState(b); return true; }
  quiet.set(b, k);
  return false;
}
const lawOn = (b: Battle, team: Unit['team'], law: string) => !!b.gods?.laws.some((l) => l.team === team && l.laws.includes(law) && l.until >= b.turn);

// ───────────────────────── Snapshots (Rewind, Temporal Displacement, Dawn of the First Day) ─────────────────────────

function record(b: Battle, team: Unit['team']) {
  const st = gdState(b);
  for (const u of b.units) {
    const h = (st.hist[u.uid] ??= []);
    h.push({ x: u.x, y: u.y, hp: u.hp, sta: u.sta, mp: u.mp, turn: b.turn });
    if (h.length > 6) h.shift();
  }
  // Only while a Goddess of Time is on the field is the whole battle remembered.
  if (team === 'player' && b.units.some((u) => has(u, 'beyondTheFlowOfTime'))) {
    const json = JSON.stringify({ units: b.units, fallen: b.fallen, withdrawn: b.withdrawn ?? [], tiles: b.tiles, turn: b.turn, sand: st.sand, vents: st.vents, laws: st.laws, reflect: st.reflect });
    st.snaps.push({ turn: b.turn, json });
    if (st.snaps.length > 2) st.snaps.shift();
  }
}
/** Where a unit stood about a turn ago (null: nowhere different). */
function earlier(b: Battle, u: Unit): Snap | null {
  const h = b.gods?.hist[u.uid] ?? [];
  const prev = h.filter((s) => s.turn < b.turn);
  return prev[prev.length - 1] ?? h[0] ?? null;
}
const free = (b: Battle, u: Unit, x: number, y: number) => inBounds(b, x, y) && anchorCost(b, u, x, y) < INF && footprint(x, y, u.size).every((q) => { const o = unitAt(b, q.x, q.y); return !o || o === u; });

// ───────────────────────── Start of phase ─────────────────────────

export interface GDEvent { uid: string; heal: number; damage: number; source: string }

export function gdStartPhase(b: Battle, u: Unit, events: GDEvent[]) {
  if (!gdLive(b)) return;
  const st = gdState(b);
  const mark = `${b.turn}:${u.team}`;
  if (st.phase !== mark) {
    st.phase = mark;
    record(b, u.team);
    st.laws = st.laws.filter((l) => l.until >= b.turn);
    // Volcanic Ascension erupts on its maker's turn.
    for (const v of st.vents.filter((x) => x.team === u.team)) {
      const owner = b.units.find((x) => x.uid === v.owner);
      const pow = Math.floor((owner ? effectiveStats(owner).str : 40) / 2) + 10;
      for (const e of b.units.filter((x) => x.team !== v.team && footDist(v.x, v.y, 1, x.x, x.y, x.size) <= 2)) {
        const d = Math.min(e.hp - 1, Math.max(0, Math.floor(pow * takenMult(b, e, 'fire') - effectiveStats(e).res / 2)));
        if (d > 0) { e.hp -= d; events.push({ uid: e.uid, heal: 0, damage: d, source: 'the volcano erupts' }); }
      }
      v.turns--;
    }
    st.vents = st.vents.filter((v) => v.turns > 0);
    // The Colossus' sandstorm.
    for (const c of b.units.filter((x) => x.team === u.team && x.gdColossus)) {
      for (const e of foesOf(b, c)) {
        if (wears(e, 'sandImmune') || has(e, 'motherOfTheDesert')) continue;
        const d = Math.min(e.hp - 1, 8);
        if (d > 0) { e.hp -= d; events.push({ uid: e.uid, heal: 0, damage: d, source: 'the Colossus\' sandstorm' }); }
      }
      if (--c.gdColossus!.turns <= 0) {
        c.size = c.gdColossus!.size;
        delete c.gdColossus;
        events.push({ uid: c.uid, heal: 0, damage: 0, source: 'returns to her mortal size' });
      }
    }
    // Soul Mortgage debts come due.
    for (const [uid, due] of Object.entries(st.mortgage)) if (b.turn >= due) {
      const a = b.units.find((x) => x.uid === uid);
      if (a) { addStatus(a, 'weaken', 2); addStatus(a, 'exposed', 2); events.push({ uid, heal: 0, damage: 0, source: 'pays the Soul Mortgage' }); }
      delete st.mortgage[uid];
    }
  }
  if (!b.units.includes(u)) return;
  if (u.gdTemp !== undefined && --u.gdTemp < 0) {
    b.units = b.units.filter((x) => x !== u);
    events.push({ uid: u.uid, heal: 0, damage: 0, source: 'returns to the spirit world' });
    return;
  }
  const heal = (pct: number, source: string) => {
    const h = Math.min(u.stats.hp - u.hp, Math.ceil(u.stats.hp * pct));
    if (h > 0) { u.hp += h; events.push({ uid: u.uid, heal: h, damage: 0, source }); }
  };
  const mp = (pct: number) => { u.mp = Math.min(u.stats.mp, u.mp + Math.ceil(u.stats.mp * pct)); };
  const allies = alliesOf(b, u);
  const here = tilesOf(b, u);
  const imm = battleImmunities(b, u);
  if (imm.length) u.gdImmune = imm; else delete u.gdImmune;
  if (allies.some((a) => has(a, 'breathOfCreation') && unitDist(a, u) <= 2)) heal(0.1, 'Breath of Creation');
  if (inGroup(b, u, 'goldenGoddesses') && GOLDEN.includes(canon(u))) { heal(0.05, 'the Golden Goddesses'); mp(0.05); }
  if (u.team === 'player' && b.bonus === 'courageOfFarore') heal(0.05, "Farore's courage");
  if (wears(u, 'regen')) heal(0.05, 'Vestments of Courage');
  if (wears(u, 'mpHalo')) mp(0.05);
  if (isDeity(u) && here.includes('divineGround')) { heal(0.05, 'Divine Ground'); mp(0.05); }
  if (living(u) && here.includes('sacredGrove')) heal(0.1, 'the Sacred Grove');
  if (here.includes('goldenSanctuary')) {
    heal(0.15, 'the Golden Sanctuary');
    mp(0.15);
    u.sta = Math.min(u.stats.sta, u.sta + Math.ceil(u.stats.sta * 0.15));
    u.statuses = u.statuses.filter((x) => STATUS_INFO[x.kind].good);
  }
  if (has(u, 'bargainOfEssence') && here.includes('essenceWell')) gainEssence(u, 3);
  // The Goddess of Time: her allies' cooldowns recover a turn faster.
  const cds = u.cooldowns;
  if (cds && allies.some((a) => has(a, 'beyondTheFlowOfTime') && unitDist(a, u) <= 4)) for (const k of Object.keys(cds)) if (--cds[k] <= 0) delete cds[k];
  // Luck auras (LCK isn't a combat modifier): Farore lifts it, the Horned Demon drains it.
  if (allies.some((a) => has(a, 'breathOfCreation') && unitDist(a, u) <= 4)) buff(u, 'godsFaroreLuck', 'Breath of Creation', 1, { lck: 5 });
  if (foesOf(b, u).some((e) => has(e, 'bargainOfEssence') && unitDist(e, u) <= 3)) buff(u, 'godsHornedLuck', 'Bargain of Essence', 1, { lck: -3 });
  if (lawOn(b, u.team === 'player' ? 'enemy' : 'player', 'stillness')) buff(u, 'godsStillness', 'Law of Stillness', 1, { mov: -3 });
  const sandSide = footprint(u.x, u.y, u.size).map((p) => (tileAt(b, p.x, p.y) === 'sacredSand' ? st.sand[keyOf(b, p.x, p.y)] : undefined)).find((t) => t !== undefined);
  if (sandSide && sandSide !== u.team && !sandProof(u)) buff(u, 'godsSandSlow', 'Sacred Sand', 1, { mov: -2 });
  if (u.team === 'player' && (b.groupSupports ?? []).includes('daughtersOfTheDesert') && isGerudo(u)) buff(u, 'godsDaughters', 'Daughters of the Desert', 1, { mov: 2 });
}
const sandProof = (u: Unit) => has(u, 'motherOfTheDesert') || wears(u, 'sandImmune');

function gainEssence(u: Unit, n: number) {
  if (n <= 0) return;
  const m = wears(u, 'moreEssence') ? 1.5 : 1;
  u.gdEssence = Math.min(999, (u.gdEssence ?? 0) + Math.round(n * m));
}

// ───────────────────────── Combat ─────────────────────────

export interface GDMods { str: number; mag: number; skl: number; spd: number; def: number; res: number; hit: number; avoid: number; crit: number; dmg: number }

export function gdMods(b: Battle, u: Unit, pos: Pos, foe: Unit): GDMods {
  const m: GDMods = { str: 0, mag: 0, skl: 0, spd: 0, def: 0, res: 0, hit: 0, avoid: 0, crit: 0, dmg: 0 };
  if (!gdLive(b)) return m;
  const at = { ...u, ...pos } as Unit;
  const allies = alliesOf(b, u);
  const near = (skill: string, r: number) => allies.some((a) => has(a, skill) && unitDist(a, at) <= r);
  const all = (n: number) => { m.str += n; m.mag += n; m.skl += n; m.spd += n; m.def += n; m.res += n; };
  if (near('armsOfCreation', 4)) m.str += 5;
  if (near('lawOfCreation', 4)) { m.mag += 5; m.res += 5; }
  if (near('breathOfCreation', 4)) m.spd += 5;
  if (near('beyondTheFlowOfTime', 4)) m.spd += 3;
  if (isGerudo(u) && near('motherOfTheDesert', 5)) { m.str += 5; m.mag += 5; m.spd += 5; m.res += 5; }
  else if (near('motherOfTheDesert', 3)) { m.def += 3; m.res += 3; }
  if (hasBuff(u, 'godsUnbreakable')) m.def += effectiveStats(u).def;
  // The Triforce pieces answer their own goddess.
  const tri = (piece: string, who: string) => canon(u) === who && Object.values(u.gear ?? {}).includes(piece);
  if (tri('triforcePower', 'goddessDin')) m.str += 6;
  if (tri('triforceWisdom', 'goddessNayru')) m.mag += 6;
  if (tri('triforceCourage', 'goddessFarore')) m.spd += 6;
  if (inGroup(b, u, 'goldenGoddesses')) all(8);
  if (inGroup(b, u, 'guardiansOfCreation') && isDeity(u)) { m.def += 10; m.res += 10; }
  if (inGroup(b, u, 'sacredTriforce')) {
    const c = canon(u);
    const boost = (n: number) => (Object.values(u.gear ?? {}).some((g) => g?.startsWith('triforce')) ? Math.round(n * 1.5) : n);
    if (LINKS.includes(c)) m.spd += boost(5);
    else if (ZELDAS.includes(c)) { m.mag += boost(5); m.res += boost(3); }
    else if (GANONDORFS.includes(c)) { m.str += boost(5); m.def += boost(3); }
  }
  if (inGroup(b, u, 'threeOracles') && !GOLDEN.includes(canon(u))) {
    const goddess = Object.keys(ORACLE_OF).find((g) => ORACLE_OF[g] === canon(u));
    if (allies.some((a) => canon(a) === goddess && unitDist(a, at) <= 3)) all(5);
  }
  if (inGroup(b, u, 'daughtersOfTheDesert') && isGerudo(u)) { m.str += 5; m.mag += 5; m.spd += 5; }
  if (u.team === 'player' && b.bonus === 'powerOfDin') m.str += 5;
  if (u.team === 'player' && b.bonus === 'desertMatriarch' && isGerudo(u)) { m.str += 4; m.mag += 4; m.spd += 4; }
  if (lawOn(b, u.team, 'accuracy')) m.hit += 100;
  // Sacred Sand works against the side that didn't make it.
  const k = keyOf(b, pos.x, pos.y);
  const side = b.gods?.sand[k];
  if (tileAt(b, pos.x, pos.y) === 'sacredSand' && side) {
    if (side !== u.team && !sandProof(u)) m.hit -= 15;
    else if (side === u.team && isGerudo(u)) { m.str += 3; m.spd += 3; }
  }
  void foe;
  return m;
}

/** Fraction of DEF or RES the attacker ignores (Arms of Creation, Law of Creation). */
export function gdPierce(b: Battle, atk: Unit, magical: boolean): number {
  if (!gdLive(b)) return 0;
  if (!magical && has(atk, 'armsOfCreation')) return 0.3;
  if (magical && has(atk, 'lawOfCreation')) return 0.35;
  return 0;
}

/** Damage-taken multiplier for this target (sanctuaries, the Law of Protection, stasis, elemental immunity). */
export function takenMult(b: Battle, t: Unit, element?: Element): number {
  let m = 1;
  if (hasBuff(t, 'godsStasis')) return 0;
  if (element && elementImmune(b, t, element)) return 0;
  if (hasBuff(t, 'godsSanctuary')) m *= 0.5;
  if (lawOn(b, t.team, 'protection')) m *= 0.5;
  return m;
}
function elementImmune(b: Battle, t: Unit, e: Element): boolean {
  if (e === 'fire' && (has(t, 'armsOfCreation') || has(t, 'motherOfTheDesert') || wears(t, 'fireImmune'))) return true;
  if (e === 'lightning' && (has(t, 'motherOfTheDesert') || wears(t, 'lightningImmune'))) return true;
  if ((e === 'fire' || e === 'ice' || e === 'lightning') && inGroup(b, t, 'sacredDragons')) return true;
  if (e === 'lightning' && inGroup(b, t, 'daughtersOfTheDesert')) return true;
  return false;
}

export function gdMultiplier(b: Battle, atk: Unit, def: Unit, magical: boolean, w: WeaponDef | undefined, element: Element | undefined): number {
  if (!gdLive(b)) return 1;
  let m = takenMult(b, def, element) * (atk.gdManifest ?? 1);
  if (!magical && has(atk, 'armsOfCreation')) m *= 1.35;
  if (element === 'dark' && inGroup(b, atk, 'forbiddenDivinity')) m *= 1.4;
  if (element && element !== 'dark' && element !== 'light' && inGroup(b, atk, 'sacredDragons')) m *= 1.5;
  void w;
  return m;
}

const isMagic = (w?: WeaponDef) => !!w && (w.type === 'magic' || w.type === 'staff' || !!w.magicContact || !!w.beam);
/** Reflection (Arcane Reflection, Sacred Reflection): a spell or magic attack bounces back at its caster. */
function reflectInto(b: Battle, by: Unit, target: Unit, dmg: number, magical: boolean): { dmg: number; line?: string } {
  const st = b.gods;
  if (!st || !magical || !(st.reflect[target.uid] > 0) || by === target) return { dmg };
  if (!hasBuff(target, 'godsReflect') && !hasBuff(target, 'godsReflectSand')) return { dmg };
  st.reflect[target.uid]--;
  const back = Math.min(by.hp - 1, dmg);
  if (back > 0) by.hp -= back;
  return { dmg: 0, line: `${target.name} reflects it back at ${by.name} (${Math.max(0, back)})!` };
}

/** Damage as it lands in combat: reflections. */
export function gdOnStrike(b: Battle, by: Unit, target: Unit, dmg: number, weaponId?: string | null): { dmg: number; line?: string } {
  if (dmg <= 0 || !b.gods) return { dmg };
  const w = weaponId ? WEAPONS[weaponId] : undefined;
  return reflectInto(b, by, target, dmg, isMagic(w) && unitDist(by, target) >= 1);
}

/** Damage from an ability as it lands (engine/wild.ts castWild and this pack's own strikes). */
export function gdAbilityHit(b: Battle, u: Unit, e: Unit, dmg: number, def: AbilityDef): { dmg: number; line?: string } {
  if (dmg <= 0 || !gdLive(b)) return { dmg };
  const el = def.wild?.dmg?.element ?? def.element;
  dmg = Math.floor(dmg * takenMult(b, e, el) * (u.gdManifest ?? 1));
  const magical = def.wild?.dmg?.vs === 'res' || def.wild?.dmg?.stat === 'mag';
  return reflectInto(b, u, e, dmg, magical);
}

/** Make Sacred Sand under a unit (the Scimitars, the goddess' lightning). */
function sandAt(b: Battle, side: Unit['team'], p: Pos, size = 1) {
  const st = gdState(b);
  for (const q of footprint(p.x, p.y, size)) {
    if (!inBounds(b, q.x, q.y)) continue;
    const k = keyOf(b, q.x, q.y);
    if (!['plain', 'forest', 'sacredSand', 'flames'].includes(b.tiles[k])) continue;
    setTimed(b, k, 'sacredSand', 3);
    st.sand[k] = side;
  }
}
const STRUCTURES = new Set<Terrain>(['wall', 'cracked', 'iceBlock', 'iceWall', 'boulder', 'timeBlock', 'eoBoulder', 'eoBox', 'eoIceBlock', 'divineBarrier', 'stasisField']);
/** Destroy ordinary structures in these spaces; Din regains 10 STA for each structure she breaks. */
function smash(b: Battle, u: Unit, tiles: Pos[], forts = false): number {
  let n = 0;
  for (const p of tiles) {
    if (!inBounds(b, p.x, p.y)) continue;
    const k = keyOf(b, p.x, p.y);
    if (STRUCTURES.has(b.tiles[k]) || (forts && b.tiles[k] === 'fort')) { b.tiles[k] = 'plain'; n++; }
  }
  if (n && has(u, 'armsOfCreation')) u.sta = Math.min(u.stats.sta, u.sta + 10 * n);
  return n;
}

export function gdAfterHit(b: Battle, by: Unit, target: Unit, dmg: number, w: WeaponDef | undefined, element?: Element): string[] {
  const lines: string[] = [];
  if (!gdLive(b) || dmg <= 0) return lines;
  if (w?.gd?.includes('sacredSand') || (element === 'lightning' && has(by, 'motherOfTheDesert'))) sandAt(b, by.team, target, target.size);
  if (w?.gd?.includes('essenceScepter')) gainEssence(by, Math.floor(dmg / 5));
  if (w?.gd?.includes('wallBreaker') && smash(b, by, tilesInRange(b, target, 1, 1, target.size))) lines.push(`${by.name}'s blow brings the walls down!`);
  // Din's command: more structure damage (cracked walls next to the target break).
  if (by.team === 'player' && b.bonus === 'powerOfDin') for (const p of tilesInRange(b, target, 1, 1, target.size)) { const k = keyOf(b, p.x, p.y); if (b.tiles[k] === 'cracked') { b.tiles[k] = 'plain'; lines.push('A cracked wall gives way.'); } }
  // The Colossus: her physical blows hit everything around the target.
  if (by.gdColossus && !isMagic(w)) for (const e of b.units.filter((x) => x.team === target.team && x !== target && unitDist(x, target) <= 1)) {
    const d = Math.min(e.hp - 1, Math.floor(dmg / 2));
    if (d > 0) { e.hp -= d; lines.push(`The Colossus' blow also strikes ${e.name} (${d}).`); }
  }
  return lines;
}

export function gdOnKill(b: Battle, by: Unit, victim: Unit) {
  if (!gdLive(b)) return;
  const st = gdState(b);
  for (const h of b.units.filter((x) => x !== victim && has(x, 'bargainOfEssence') && unitDist(x, victim) <= 4)) gainEssence(h, 3 + (wears(h, 'soulAbsorb') ? 3 : 0));
  if (wears(by, 'essenceFragment') && (st.fragment[by.uid] ?? 0) < 10) { st.fragment[by.uid] = (st.fragment[by.uid] ?? 0) + 2; gainEssence(by, 2); }
  if (victim.team !== by.team && inGroup(b, by, 'forbiddenDivinity')) {
    for (const a of b.units.filter((x) => x.team === by.team && inGroup(b, x, 'forbiddenDivinity'))) {
      a.hp = Math.min(a.stats.hp, a.hp + Math.ceil(a.stats.hp * 0.1));
      a.mp = Math.min(a.stats.mp, a.mp + Math.ceil(a.stats.mp * 0.1));
      if (has(a, 'bargainOfEssence')) gainEssence(a, 5);
    }
  }
}

/** Saves: Farore's Breath of Creation, the Guardians of Creation (the commander) and Beyond Eternity. */
export function gdSaveFromDeath(b: Battle, target: Unit): { line: string; heal: number } | null {
  if (!gdLive(b) || target.summoned) return null;
  const st = gdState(b);
  if (target.isCommander && target.team === 'player' && (b.groupSupports ?? []).includes('guardiansOfCreation') && !st.used.includes('guardians')) {
    st.used.push('guardians');
    return { line: `The Guardians of Creation shield ${target.name} from a fatal blow!`, heal: 0 };
  }
  const farore = b.units.find((a) => a.team === target.team && has(a, 'breathOfCreation') && unitDist(a, target) <= 3 && !st.used.includes(`farore:${a.uid}`));
  if (farore) { st.used.push(`farore:${farore.uid}`); return { line: `Farore's breath holds ${target.name} to life!`, heal: 0 }; }
  if (!target.isCommander && target.team === 'player' && (b.groupSupports ?? []).includes('beyondEternity') && !st.used.includes('eternity')) {
    st.used.push('eternity');
    const p = earlier(b, target);
    if (p && free(b, target, p.x, p.y)) { target.x = p.x; target.y = p.y; }
    return { line: `Beyond Eternity: ${target.name} is pulled back from the moment of defeat!`, heal: Math.ceil(target.stats.hp * 0.5) - 1 };
  }
  return null;
}

// ───────────────────────── Statuses ─────────────────────────

const PHYSICAL: StatusKind[] = ['stun', 'root', 'bleed', 'weaken'];
const TEMPORAL_STATUS: StatusKind[] = ['stun', 'sleep', 'freeze'];
/** Immunities from the deities' skills, the divine gear and the groups. */
export function gdImmune(u: Unit, kind: StatusKind): boolean {
  if (has(u, 'armsOfCreation') && kind === 'burn') return true;
  if (hasBuff(u, 'godsUnbreakable') && PHYSICAL.includes(kind)) return true;
  if (has(u, 'lawOfCreation') && (kind === 'silence' || kind === 'confuse')) return true;
  if (has(u, 'breathOfCreation') && (kind === 'poison' || kind === 'fear' || kind === 'bleed')) return true;
  if (has(u, 'beyondTheFlowOfTime') && (TEMPORAL_STATUS.includes(kind) || kind === 'root')) return true;
  if (has(u, 'bargainOfEssence') && kind === 'curse') return true;
  if (has(u, 'motherOfTheDesert') && (kind === 'shock' || kind === 'blind' || kind === 'burn')) return true;
  if (wears(u, 'fireImmune') && kind === 'burn') return true;
  if (wears(u, 'lightningImmune') && kind === 'shock') return true;
  if (wears(u, 'silenceImmune') && kind === 'silence') return true;
  if (wears(u, 'temporalImmune') && TEMPORAL_STATUS.includes(kind)) return true;
  if (wears(u, 'noSlow') && kind === 'root') return true;
  if (wears(u, 'sandImmune') && kind === 'blind') return true;
  // Battle-wide immunities (groups, the Colossus, Creation of Life), worked out at the start of each phase.
  return !!u.gdImmune?.includes(kind) || (!!u.gdImmune?.includes('negative') && !STATUS_INFO[kind].good);
}

/** The battle-wide immunities a unit has right now. */
function battleImmunities(b: Battle, u: Unit): string[] {
  const out: string[] = [];
  if (b.gods?.used.includes(`noFear:${u.team}`)) out.push('fear');
  if (isGerudo(u) && b.units.some((c) => c.team === u.team && c.gdColossus)) out.push('negative');
  if (inGroup(b, u, 'sacredTriforce')) out.push('fear', 'curse');
  if (inGroup(b, u, 'sacredDragons')) out.push('burn', 'freeze', 'shock');
  if (inGroup(b, u, 'daughtersOfTheDesert')) out.push('shock', 'blind');
  return out;
}

// ───────────────────────── Costs ─────────────────────────

const AIM = GODS_AIM;
const SPECIAL = new Set(Object.keys(AIM));
const TEMPORAL_SET = new Set(TEMPORAL);
const DIVINE_ABILITY = (def: AbilityDef) => !!def.grantedBy?.templates?.some((t) => isDeity(t));

export function gdCostMult(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  if (!b || !def.mp) return 1;
  let m = 1;
  if (has(u, 'lawOfCreation')) m *= 0.75;
  if (TEMPORAL_SET.has(def.id) && wields(u, 'timeStaff')) m *= 0.75;
  if (TEMPORAL_SET.has(def.id) && inGroup(b, u, 'beyondEternity')) m *= 0.7;
  if (inGroup(b, u, 'goldenGoddesses') && DIVINE_ABILITY(def)) m *= 0.7;
  if (inGroup(b, u, 'threeOracles') && ['din', 'nayru', 'farore'].includes(canon(u))) m *= 0.5;
  if (u.team === 'player' && b.bonus === 'wisdomOfNayru') m *= 0.8;
  if (lawOn(b, u.team, 'abundance')) m *= 0.5;
  // Nayru's law: enemy magic near her costs more.
  if (gdLive(b) && b.units.some((n) => n.team !== u.team && has(n, 'lawOfCreation') && unitDist(n, u) <= 4)) m *= 1.25;
  return m;
}

/** Cooldown turns cut (the Eternal Hourglass, the Goddess of Time's command). */
export function gdCooldownCut(b: Battle, u: Unit): number {
  let n = 0;
  if (wears(u, 'hourglass')) n++;
  if (u.team === 'player' && b.bonus === 'eternalHourglass') n++;
  return n;
}

/** Damage multiplier for data-driven abilities (engine/wild.ts castWild). */
export function gdAbilityBoost(b: Battle, u: Unit, def: AbilityDef): number {
  let m = 1;
  const s = def.wild;
  if (!s?.dmg) return m;
  if (s.dmg.stat !== 'mag' && s.dmg.vs !== 'res' && has(u, 'armsOfCreation')) m *= 1.35;
  if (s.dmg.element === 'dark' && inGroup(b, u, 'forbiddenDivinity')) m *= 1.4;
  if (s.dmg.element && s.dmg.element !== 'dark' && s.dmg.element !== 'light' && inGroup(b, u, 'sacredDragons')) m *= 1.5;
  return m;
}

// ───────────────────────── Special abilities ─────────────────────────

export const isGodsAbility = (def: AbilityDef) => SPECIAL.has(def.id) && !def.wild;
export const gdNeedsTile = (def: AbilityDef) => isGodsAbility(def) && AIM[def.id].target === 'tile';
export const gdNeedsTarget = (def: AbilityDef) => isGodsAbility(def) && ['foe', 'ally', 'any'].includes(AIM[def.id].target);
const rangeOf = (def: AbilityDef): [number, number] => AIM[def.id].range ?? [1, 1];
const AGE: Record<string, string> = { link: 'youngLink', youngLink: 'link' };
const essenceCost = (def: AbilityDef) => AIM[def.id]?.essence ?? 0;
const fallenAllies = (b: Battle, u: Unit, commander = false) => b.fallen.filter((f) => f.team === u.team && !f.summoned && !f.ephemeral && (commander || !f.isCommander) && !f.npc);

export function gdTargets(b: Battle, u: Unit, def: AbilityDef): Unit[] {
  const aim = AIM[def.id];
  const [lo, hi] = rangeOf(def);
  const inR = (x: Unit) => { const d = unitDist(u, x); return d >= lo && d <= hi; };
  const foes = foesOf(b, u).filter((e) => inR(e) && !e.hidden);
  let allies = [u, ...alliesOf(b, u)].filter((a) => (a === u ? lo === 0 : inR(a)));
  if (aim.target === 'foe') {
    if (def.id === 'temporalDisplacement') return foes.filter((e) => { const p = earlier(b, e); return !!p && (p.x !== e.x || p.y !== e.y) && free(b, e, p.x, p.y) && !isDeity(e); });
    return foes;
  }
  if (aim.target === 'any') return [...foes, ...allies.filter((a) => a !== u)];
  switch (def.id) {
    case 'songOfAcceleratedTime': allies = allies.filter((a) => a !== u && (a.moved || a.acted) && !a.npc && !isDeity(a) && a.gdTemp === undefined); break;
    case 'rewindTime': allies = allies.filter((a) => { const p = earlier(b, a); return !!p && (p.x !== a.x || p.y !== a.y || p.hp > a.hp) && (free(b, a, p.x, p.y) || (p.x === a.x && p.y === a.y)); }); break;
    case 'ageManipulation': allies = allies.filter((a) => !!AGE[canon(a)] && !a.originalForm ? !!TEMPLATES[AGE[canon(a)]] : !!a.originalForm && ['link', 'youngLink', 'terminaLink'].includes(a.originalForm.templateId ?? '')); break;
    case 'exchangeOfLife': allies = allies.filter((a) => a.stats.sta >= 10); break;
    case 'exchangeOfEndurance': case 'forbiddenWisdom': allies = allies.filter((a) => a.stats.hp >= 15 && a.hp > 5); break;
    case 'soulMortgage': allies = allies.filter((a) => !hasBuff(a, 'godsSoulMortgage')); break;
    case 'everythingHasAPrice': allies = allies.filter((a) => !a.summoned && !a.npc); break;
  }
  return allies;
}

export function gdTiles(b: Battle, u: Unit, def: AbilityDef): Pos[] {
  const [lo, hi] = rangeOf(def);
  const inR = lo === 0 ? [{ x: u.x, y: u.y }, ...tilesInRange(b, u, 1, hi, u.size)] : tilesInRange(b, u, lo, hi, u.size);
  if (def.id === 'shatterEarth') return inR.filter((p) => p.x === u.x || p.y === u.y || (p.x >= u.x && p.x < u.x + u.size) || (p.y >= u.y && p.y < u.y + u.size));
  if (def.id === 'prematureDecay') return inR.filter((p) => STRUCTURES.has(tileAt(b, p.x, p.y)!));
  return inR;
}

export function gdUnusable(b: Battle, u: Unit, def: AbilityDef): string | null {
  if (def.id === 'genesis') {
    if (!(b.groupSupports ?? []).includes('goldenGoddesses') || u.team !== 'player') return 'Needs The Golden Goddesses group support';
    const three = GOLDEN.map((id) => b.units.find((x) => x.team === u.team && canon(x) === id));
    if (three.some((x) => !x)) return 'All three goddesses must be on the field';
    if (three.some((x) => three.some((y) => unitDist(x!, y!) > 5))) return 'The three goddesses must be within 5 of one another';
    if (three.some((x) => x!.mp < 50)) return 'Each goddess needs 50 MP';
    if (three.some((x) => x!.usedAbilities?.includes('genesis'))) return 'Genesis has already been used';
    return null;
  }
  if (!isGodsAbility(def)) return null;
  const aim = AIM[def.id];
  const ess = essenceCost(def);
  if (ess && (u.gdEssence ?? 0) < ess) return `Needs ${ess} Essence (${u.gdEssence ?? 0})`;
  if (aim.target === 'tile' && !gdTiles(b, u, def).length) return def.id === 'prematureDecay' ? 'No structure in range' : 'No space in range';
  if (['foe', 'ally', 'any'].includes(aim.target) && !gdTargets(b, u, def).length) return 'No target in range';
  switch (def.id) {
    case 'rebirthFarore': if (!fallenAllies(b, u).length) return 'No ally has fallen'; break;
    case 'forbiddenResurrection': if (!fallenAllies(b, u).length) return 'No ally has fallen'; break;
    case 'creationOfLife': case 'spiritGuardian': if (b.units.filter((x) => x.gdTemp !== undefined && x.team === u.team).length >= 3) return 'Too many summons on the field'; break;
    case 'dawnOfTheFirstDay': if (!b.gods?.snaps.length) return 'Time has not yet been marked'; break;
    case 'wrathOfTheDesertColossus': if (u.gdColossus) return 'Already the Colossus'; if (!roomFor(b, u, 5)) return 'Not enough room to grow'; break;
  }
  return null;
}

export interface GDOutcome {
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

const STATS = ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const;
function strike(b: Battle, u: Unit, def: AbilityDef, e: Unit, out: GDOutcome, raw: number, element?: Element) {
  if (e.hp <= 0 || !b.units.includes(e)) return;
  let dmg = Math.max(1, Math.floor(raw));
  if (e.buffs.some((x) => x.barrier) && def.id !== 'divineJudgment') dmg = 0;
  dmg = Math.max(1, Math.floor(dmg * takenMult(b, e, element) * (u.gdManifest ?? 1)));
  const rf = reflectInto(b, u, e, dmg, element === 'light' || element === 'dark' || def.id === 'divineJudgment');
  dmg = rf.dmg;
  if (rf.line) out.lines.push(rf.line);
  if (dmg >= e.hp) { const sv = gdSaveFromDeath(b, e); if (sv) { dmg = e.hp - 1; out.lines.push(sv.line); e.hp = Math.min(e.stats.hp, e.hp + sv.heal); } }
  e.hp -= Math.min(dmg, e.hp);
  if (dmg > 0) e.lastHitBy = u.uid;
  const killed = e.hp <= 0;
  out.hits.push({ uid: e.uid, dmg, hp: e.hp, killed, statuses: [] });
  if (killed) {
    u.kills++;
    b.units = b.units.filter((x) => x !== e);
    if (!e.summoned) b.fallen.push(e);
    b.log.push(`${u.name} defeated ${e.name}.`);
    gdOnKill(b, u, e);
  }
}
const power = (u: Unit, e: Unit, stat: 'str' | 'mag', base: number, pierce = 0) => {
  const s = effectiveStats(u), es = effectiveStats(e);
  const vs = stat === 'mag' ? es.res : es.def;
  return s[stat] + base + (WEAPONS[u.weapons[0]]?.might ?? 0) / 2 - Math.floor(vs * (1 - pierce));
};
const inArea = (b: Battle, u: Unit, p: Pos, r: number, foes = true) => b.units.filter((x) => (foes ? x.team !== u.team : x.team === u.team) && !x.captive && footDist(p.x, p.y, 1, x.x, x.y, x.size) <= r);
const healAmt = (out: GDOutcome, a: Unit, amt: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(amt)); if (h > 0) { a.hp += h; out.heals.push({ uid: a.uid, amount: h }); } };
const healMult = (u: Unit) => (wields(u, 'lifeStaff') ? 1.4 : 1);
function stripBuffs(e: Unit) {
  const before = e.buffs.length + e.statuses.length;
  e.buffs = e.buffs.filter((x) => !x.barrier && !Object.values(x.stats ?? {}).some((v) => (v ?? 0) > 0));
  e.statuses = e.statuses.filter((x) => !STATUS_INFO[x.kind].good);
  return e.buffs.length + e.statuses.length < before;
}
function freeSpot(b: Battle, c: Unit, near: Unit, reach = 3): Pos | undefined {
  for (let d = 1; d <= reach; d++) {
    const spot = tilesInRange(b, near, d, d, near.size).find((p) => free(b, c, p.x, p.y));
    if (spot) return spot;
  }
  return undefined;
}
/** Bring a fallen ally back next to the caster. */
function revive(b: Battle, u: Unit, f: Unit, pct: number): boolean {
  const spot = freeSpot(b, f, u, 4);
  if (!spot) return false;
  b.fallen = b.fallen.filter((x) => x !== f);
  Object.assign(f, { x: spot.x, y: spot.y, hp: Math.max(1, Math.ceil(f.stats.hp * pct)), moved: true, acted: true, statuses: [] });
  b.units.push(f);
  return true;
}
/** A temporary unit on the caster's side (computer-controlled on the player's side). No deities: summons never copy one. */
function summon(b: Battle, owner: Unit, id: string, turns: number, hpMult = 1): Unit | undefined {
  const a = ENEMIES[id];
  if (!a || isDeity(id)) return undefined;
  const c = makeEnemy(a, b.world, Math.max(1, owner.level - 1), `gd${b.uidCounter++}`, new RNG(b.rngState + b.uidCounter));
  const spot = freeSpot(b, c, owner);
  if (!spot) return undefined;
  if (has(owner, 'breathOfCreation')) hpMult *= 1.3;
  if (hpMult !== 1) c.stats.hp = c.hp = Math.max(1, Math.round(c.stats.hp * hpMult));
  Object.assign(c, { x: spot.x, y: spot.y, team: owner.team, ai: 'aggressive', moved: true, acted: true, summoned: true, ephemeral: true, npc: owner.team === 'player',
    gdTemp: turns, isBoss: false, isCommander: false });
  b.units.push(c);
  return c;
}
const LIFE = ['wolfos', 'lizalfos', 'moblin', 'dekuBaba', 'peahat', 'bokoblin', 'octorok', 'tektite', 'keese', 'dodongo', 'lynel'];

export function castGods(b: Battle, u: Unit, def: AbilityDef, rng: RNG, target?: Unit, at?: Pos): GDOutcome | null {
  if (!isGodsAbility(def) && def.id !== 'genesis') return null;
  const out: GDOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [], free: !!def.freeAction };
  const st = gdState(b);
  const s = effectiveStats(u);
  const ess = essenceCost(def);
  if (ess) u.gdEssence = Math.max(0, (u.gdEssence ?? 0) - ess);
  const aim = AIM[def.id];
  const r = aim?.radius ?? 0;
  const status = (e: Unit, kind: StatusKind, turns: number) => { addStatus(e, kind, turns); if (e.statuses.some((x) => x.kind === kind)) out.statuses.push({ uid: e.uid, kind }); };
  switch (def.id) {
    // ── Din ──
    case 'continentalShift': {
      for (const q of [at!, ...tilesInRange(b, at!, 1, r, 1)]) {
        const k = keyOf(b, q.x, q.y);
        if (unitAt(b, q.x, q.y)) continue;
        if (b.tiles[k] === 'plain' || b.tiles[k] === 'forest') setTimed(b, k, 'mountain', 4);
        else if (b.tiles[k] === 'mountain') setTimed(b, k, 'plain', 4);
      }
      out.lines.push('The earth heaves: the ground rises into mountains.');
      return out;
    }
    case 'shatterEarth': {
      const dx = Math.sign(at!.x - u.x - (at!.x >= u.x && at!.x < u.x + u.size ? at!.x - u.x : 0)), dy = Math.sign(at!.y - u.y - (at!.y >= u.y && at!.y < u.y + u.size ? at!.y - u.y : 0));
      const line: Pos[] = [];
      for (let i = 1; i <= 5; i++) for (let w = 0; w < u.size; w++) line.push({ x: (dx ? (dx > 0 ? u.x + u.size - 1 : u.x) : u.x + w) + dx * i, y: (dy ? (dy > 0 ? u.y + u.size - 1 : u.y) : u.y + w) + dy * i });
      const hit = b.units.filter((e) => e.team !== u.team && line.some((p) => footDist(p.x, p.y, 1, e.x, e.y, e.size) === 0));
      for (const e of hit) strike(b, u, def, e, out, power(u, e, 'str', 15) * (has(u, 'armsOfCreation') ? 1.35 : 1));
      const n = smash(b, u, line);
      out.lines.push(`The earth splits${n ? `: ${n} structure${n > 1 ? 's' : ''} destroyed` : ''}.`);
      return out;
    }
    case 'volcanicAscension': {
      for (const q of [at!, ...tilesInRange(b, at!, 1, 1, 1)]) { const k = keyOf(b, q.x, q.y); if (!unitAt(b, q.x, q.y) && !['wall', 'fort'].includes(b.tiles[k])) setTimed(b, k, 'lava', 4); }
      st.vents.push({ x: at!.x, y: at!.y, owner: u.uid, team: u.team, turns: 3 });
      out.lines.push('A volcano rises from the battlefield!');
      return out;
    }
    case 'creationOfTheRedEarth': {
      const area = [at!, ...tilesInRange(b, at!, 1, r, 1)];
      for (const e of inArea(b, u, at!, r)) strike(b, u, def, e, out, s.str * 3 - Math.floor(effectiveStats(e).def * 0.7));
      const n = smash(b, u, area);
      for (const q of area) {
        const k = keyOf(b, q.x, q.y);
        if (unitAt(b, q.x, q.y) || b.tiles[k] !== 'plain') continue;
        const corner = Math.abs(q.x - at!.x) === r && Math.abs(q.y - at!.y) === r;
        const ring = Math.max(Math.abs(q.x - at!.x), Math.abs(q.y - at!.y)) === r;
        if (corner) setTimed(b, k, 'mountain', 5);
        else if (ring && (q.x + q.y) % 3 === 0) setTimed(b, k, 'lava', 3);
      }
      for (const a of inArea(b, u, at!, r, false).concat([u])) { buff(a, 'godsRedEarth', 'Red Earth', 3, { str: 10, def: 10 }); out.buffed.push(a.uid); }
      out.lines.push(`Din reshapes the red earth!${n ? ` ${n} structures crumble.` : ''}`);
      return out;
    }
    // ── Nayru ──
    case 'divineJudgment': {
      const t = target!;
      t.buffs = t.buffs.filter((x) => !x.barrier && x.id !== 'wildShield');
      strike(b, u, def, t, out, power(u, t, 'mag', 12, 0.35), 'light');
      return out;
    }
    case 'nayrusSanctuary': {
      for (const a of inArea(b, u, at!, r, false)) { buff(a, 'godsSanctuary', "Nayru's Sanctuary", 2); out.buffed.push(a.uid); }
      out.lines.push("Nayru's Sanctuary shelters her allies.");
      return out;
    }
    case 'lawOfSilence': for (const e of inArea(b, u, at!, r)) status(e, 'silence', 2); out.lines.push('The Law of Silence: no magic here.'); return out;
    case 'lawOfGravity': {
      let n = 0;
      for (const e of inArea(b, u, at!, r)) { buff(e, 'godsGrounded', 'Law of Gravity', 2); n++; }
      out.lines.push(n ? `The Law of Gravity grounds ${n} foe${n > 1 ? 's' : ''}.` : 'The Law of Gravity: nothing here flies.');
      return out;
    }
    case 'lawOfEquality': {
      for (const e of inArea(b, u, at!, r)) {
        if (stripBuffs(e)) out.cleansed.push(e.uid);
        if (e.originalForm && !e.fusedPartner && !isDeity(e)) revert(e);
      }
      for (const q of [at!, ...tilesInRange(b, at!, 1, r, 1)]) { const k = keyOf(b, q.x, q.y); if (b.tiles[k] === 'divineBarrier' || b.tiles[k] === 'stasisField') b.tiles[k] = 'plain'; }
      out.lines.push('The Law of Equality: every advantage is stripped away.');
      return out;
    }
    case 'divineKnowledge': case 'futureSight': {
      for (const e of b.units.filter((x) => x.team !== u.team)) { e.hidden = false; if (def.id === 'divineKnowledge') status(e, 'exposed', 2); }
      for (const t of b.traps ?? []) t.hidden = false;
      if (def.id === 'futureSight') for (const a of [u, ...alliesOf(b, u)]) buff(a, 'godsFutureSight', 'Future Sight', 1);
      out.lines.push(def.id === 'futureSight' ? 'She sees what is coming: every hidden thing is revealed.' : 'Divine Knowledge: every enemy, trap and weakness is laid bare.');
      return out;
    }
    case 'lawsOfTheHeavens': {
      st.laws.push({ team: u.team, laws: ['protection', 'accuracy', 'stillness'], until: b.turn + 2 });
      out.lines.push('Laws of the Heavens: Protection, Accuracy and Stillness bind the battlefield!');
      return out;
    }
    case 'arcaneReflection': case 'sacredReflection': {
      const id = def.id === 'arcaneReflection' ? 'godsReflect' : 'godsReflectSand';
      buff(u, id, def.name, def.id === 'arcaneReflection' ? 5 : 4);
      st.reflect[u.uid] = def.id === 'arcaneReflection' ? 3 : 2;
      out.buffed.push(u.uid);
      return out;
    }
    // ── Farore ──
    case 'creationOfLife': {
      const pool = LIFE.filter((id) => ENEMIES[id] && living({ ...u, race: ENEMIES[id].race, classId: ENEMIES[id].classId, skills: [], gear: {} } as Unit));
      const c = pool.length ? summon(b, u, pool[rng.int(0, pool.length - 1)], 3) : undefined;
      out.lines.push(c ? `${u.name} breathes life into a ${c.name}!` : 'There is no room for new life.');
      return out;
    }
    case 'naturesEmbrace': {
      for (const e of inArea(b, u, at!, r)) status(e, 'root', 2);
      for (const a of inArea(b, u, at!, r, false)) { addStatus(a, 'regen', 2); out.buffed.push(a.uid); }
      out.lines.push("Nature's Embrace: roots bind her foes and mend her allies.");
      return out;
    }
    case 'divineRenewal': {
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= r)) {
        const n = a.statuses.length;
        a.statuses = a.statuses.filter((x) => STATUS_INFO[x.kind].good);
        if (a.statuses.length < n) out.cleansed.push(a.uid);
        healAmt(out, a, a.stats.hp * 0.3 * healMult(u));
        a.sta = Math.min(a.stats.sta, a.sta + Math.ceil(a.stats.sta * 0.3));
        if (a !== u) a.mp = Math.min(a.stats.mp, a.mp + Math.ceil(a.stats.mp * 0.3));
      }
      return out;
    }
    case 'rebirthFarore': {
      const f = fallenAllies(b, u).slice(-1)[0];
      out.lines.push(f && revive(b, u, f, 0.5) ? `Rebirth: ${f.name} returns to life!` : 'There is no room for the reborn.');
      return out;
    }
    case 'creationOfLifeUltimate': {
      for (const a of [u, ...alliesOf(b, u)].filter(living)) {
        healAmt(out, a, a.stats.hp);
        a.sta = Math.min(a.stats.sta, a.sta + Math.ceil(a.stats.sta * 0.5));
        a.mp = Math.min(a.stats.mp, a.mp + Math.ceil(a.stats.mp * 0.5));
        a.statuses = a.statuses.filter((x) => STATUS_INFO[x.kind].good);
        out.cleansed.push(a.uid);
      }
      let n = 0;
      for (const f of fallenAllies(b, u).slice(-3)) if (revive(b, u, f, 0.5)) n++;
      const open = b.tiles.map((t, k) => (t === 'plain' && !unitAt(b, k % b.width, Math.floor(k / b.width)) ? k : -1)).filter((k) => k >= 0);
      for (let i = 0; i < Math.min(8, open.length); i++) setTimed(b, open[(i * 7919 + b.turn) % open.length], 'sacredGrove', 5);
      if (!st.used.includes(`noFear:${u.team}`)) st.used.push(`noFear:${u.team}`);
      out.lines.push(`Creation of Life! Every ally is restored${n ? `, and ${n} fallen ally${n > 1 ? 'ies return' : ' returns'}` : ''}.`);
      return out;
    }
    // ── Goddess of Time ──
    case 'songOfAcceleratedTime': {
      const t = target!;
      t.moved = false; t.acted = false; t.movedDist = 0;
      out.buffed.push(t.uid);
      out.lines.push(`Time races for ${t.name}: another move and another action!`);
      return out;
    }
    case 'songOfInvertedTime': {
      for (const e of inArea(b, u, at!, r)) { buff(e, 'godsInvertedTime', 'Inverted Time', 3, { mov: -Math.ceil(effectiveStats(e).mov / 2) }); out.buffed.push(e.uid); }
      out.lines.push('The Song of Inverted Time: the flow slows to a crawl.');
      return out;
    }
    case 'temporalStasis': {
      const t = target!;
      if (isDeity(t) && t.team !== u.team) { out.lines.push(`${t.name} stands beyond the flow of time.`); return out; }
      buff(t, 'godsStasis', 'Temporal Stasis', 1);
      addStatus(t, 'stun', 1);
      out.lines.push(`${t.name} is frozen in time.`);
      return out;
    }
    case 'rewindTime': {
      const t = target!, p = earlier(b, t)!;
      const from = { x: t.x, y: t.y };
      if (free(b, t, p.x, p.y)) { t.x = p.x; t.y = p.y; }
      const h = Math.max(0, p.hp - t.hp);
      t.hp = Math.min(t.stats.hp, Math.max(t.hp, p.hp));
      t.sta = Math.max(t.sta, Math.min(t.stats.sta, p.sta));
      t.mp = Math.max(t.mp, Math.min(t.stats.mp, p.mp));
      if (h) out.heals.push({ uid: t.uid, amount: h });
      if (t === u) out.warped = { from, to: { x: t.x, y: t.y } };
      out.lines.push(`${t.name} is rewound to a moment ago.`);
      return out;
    }
    case 'prematureDecay': { const k = keyOf(b, at!.x, at!.y); b.tiles[k] = 'plain'; out.lines.push('Ages pass in a moment: the structure crumbles to dust.'); return out; }
    case 'temporalDisplacement': {
      const t = target!, p = earlier(b, t)!;
      t.x = p.x; t.y = p.y;
      out.lines.push(`${t.name} is sent back to where it stood before.`);
      return out;
    }
    case 'ageManipulation': {
      const t = target!;
      if (t.originalForm) revert(t);
      else transformInto(b, t, AGE[canon(t)]);
      out.transformed = t.name;
      out.lines.push(`Time turns for ${t.name}.`);
      return out;
    }
    case 'dawnOfTheFirstDay': {
      const snap = st.snaps.length > 1 && st.snaps[0].turn < b.turn ? st.snaps[0] : st.snaps[st.snaps.length - 1];
      const d = JSON.parse(snap.json) as { units: Unit[]; fallen: Unit[]; withdrawn: Unit[]; tiles: Terrain[]; turn: number; sand: GodsState['sand']; vents: GodsState['vents']; laws: GodsState['laws']; reflect: GodsState['reflect'] };
      b.units = d.units; b.fallen = d.fallen; b.withdrawn = d.withdrawn; b.tiles = d.tiles; b.turn = d.turn; b.phase = 'player';
      st.sand = d.sand; st.vents = d.vents; st.laws = d.laws; st.reflect = d.reflect; st.phase = `${b.turn}:player`;
      if (b.wild) b.wild.timers = [];
      // Not rewound: the ultimate's own use and cost.
      const me = b.units.find((x) => x.uid === u.uid);
      if (me) {
        me.mp = Math.max(0, me.mp - def.mp);
        if (!me.usedAbilities?.includes(def.id)) (me.usedAbilities ??= []).push(def.id);
      }
      out.lines.push(`Dawn of the First Day — the battle returns to turn ${b.turn}. Only the Goddess of Time remembers.`);
      return out;
    }
    // ── Horned Demon ──
    case 'essenceExtraction': {
      const t = target!;
      const before = t.hp;
      strike(b, u, def, t, out, power(u, t, 'mag', 6), 'dark');
      gainEssence(u, Math.floor((before - Math.max(0, t.hp)) / 3));
      return out;
    }
    case 'exchangeOfLife': { const t = target!; t.stats.sta -= 5; t.sta = Math.min(t.sta, t.stats.sta); t.stats.hp += 5; t.hp += 5; out.lines.push(`${t.name} trades 5 max STA for 5 max HP. Forever.`); return out; }
    case 'exchangeOfEndurance': { const t = target!; t.stats.hp -= 5; t.hp = Math.max(1, Math.min(t.hp, t.stats.hp)); t.stats.sta += 5; t.sta += 5; out.lines.push(`${t.name} trades 5 max HP for 5 max STA. Forever.`); return out; }
    case 'forbiddenWisdom': { const t = target!; t.stats.hp -= 5; t.hp = Math.max(1, Math.min(t.hp, t.stats.hp)); t.stats.mp += 5; t.mp += 5; out.lines.push(`${t.name} trades 5 max HP for 5 max MP. Forever.`); return out; }
    case 'strengthForSpeed': {
      const t = target!, ts = effectiveStats(t);
      buff(t, 'godsStrengthForSpeed', 'Strength for Speed', 3, { str: ts.spd - ts.str, spd: ts.str - ts.spd });
      out.buffed.push(t.uid);
      return out;
    }
    case 'stolenPotential': {
      const t = target!, ts = effectiveStats(t);
      const best = STATS.reduce((a, k) => (ts[k] > ts[a] ? k : a), 'str' as (typeof STATS)[number]);
      const n = Math.max(1, Math.floor(ts[best] / 4));
      buff(t, 'godsStolen', 'Stolen Potential', 3, { [best]: -n });
      buff(u, 'godsStolenGain', 'Stolen Potential', 3, { [best]: n });
      out.lines.push(`${u.name} steals ${n} ${best.toUpperCase()} from ${t.name}.`);
      return out;
    }
    case 'darkRestoration': {
      const t = target!;
      healAmt(out, t, t.stats.hp * 0.4);
      t.sta = Math.min(t.stats.sta, t.sta + Math.ceil(t.stats.sta * 0.4));
      t.mp = Math.min(t.stats.mp, t.mp + Math.ceil(t.stats.mp * 0.4));
      return out;
    }
    case 'soulMortgage': {
      const t = target!;
      buff(t, 'godsSoulMortgage', 'Soul Mortgage', 3, { str: 8, mag: 8, skl: 8, spd: 8, def: 8, res: 8 });
      st.mortgage[t.uid] = b.turn + 3;
      out.buffed.push(t.uid);
      return out;
    }
    case 'forbiddenResurrection': {
      const f = fallenAllies(b, u).slice(-1)[0];
      if (f && revive(b, u, f, 0.5)) {
        const cut = Math.max(1, Math.floor(f.stats.hp * 0.1));
        f.stats.hp = Math.max(1, f.stats.hp - cut);
        f.hp = Math.min(f.hp, f.stats.hp);
        out.lines.push(`${f.name} returns — at a price: −${cut} max HP for the rest of the run.`);
      } else out.lines.push('There is no room for the returned.');
      return out;
    }
    case 'everythingHasAPrice': {
      const t = target!;
      out.lines.push(`${t.name}: ${reshape(t)}`);
      return out;
    }
    // ── Goddess of the Sand ──
    case 'spiritGuardian': {
      const c = summon(b, u, 'ironKnuckle', 3);
      out.lines.push(c ? 'A spirit Iron Knuckle answers the goddess.' : 'There is no room for the guardian.');
      return out;
    }
    case 'colossalStrike': {
      for (const e of foesOf(b, u).filter((x) => unitDist(u, x) <= r && !x.hidden)) strike(b, u, def, e, out, power(u, e, 'str', 12) + (WEAPONS[u.weapons[0]]?.might ?? 0) / 2);
      const n = smash(b, u, tilesInRange(b, u, 1, r, u.size));
      if (n) out.lines.push(`${n} structure${n > 1 ? 's' : ''} shattered.`);
      return out;
    }
    case 'trialOfSpirit': {
      for (const e of foesOf(b, u).filter((x) => unitDist(u, x) <= r)) { stripBuffs(e); status(e, 'exposed', 2); }
      for (const q of tilesInRange(b, u, 1, r, u.size)) { const k = keyOf(b, q.x, q.y); if (b.tiles[k] === 'divineBarrier') b.tiles[k] = 'plain'; }
      out.lines.push('The Trial of Spirit: every false strength is stripped away.');
      return out;
    }
    case 'wrathOfTheDesertColossus': {
      const size = u.size;
      u.gdColossus = { turns: 3, size };
      u.size = 5;
      buff(u, 'godsColossus', 'Desert Colossus', 3, { str: 15, mag: 15, def: 10, res: 10 });
      out.transformed = u.name;
      out.lines.push('The Wrath of the Desert Colossus! The goddess rises to her full height, and a sandstorm covers the field.');
      return out;
    }
    // ── The Golden Goddesses ──
    case 'genesis': {
      const three = GOLDEN.map((id) => b.units.find((x) => x.team === u.team && canon(x) === id)!).filter(Boolean);
      for (const g of three) { if (g !== u) g.mp = Math.max(0, g.mp - 50); if (!g.usedAbilities?.includes('genesis')) (g.usedAbilities ??= []).push('genesis'); }
      for (const f of fallenAllies(b, u)) revive(b, u, f, 1);
      for (const a of [u, ...alliesOf(b, u)]) {
        healAmt(out, a, a.stats.hp);
        a.sta = a.stats.sta; if (!three.includes(a)) a.mp = a.stats.mp;
        a.statuses = a.statuses.filter((x) => STATUS_INFO[x.kind].good);
        buff(a, 'godsGenesis', 'Genesis', 99, { str: 5, mag: 5, skl: 5, spd: 5, def: 5, res: 5 });
      }
      for (let k = 0; k < b.tiles.length; k++) if (['flames', 'gloom', 'gloomPool', 'poisonWater', 'sludge', 'darkness', 'twilightFog'].includes(b.tiles[k])) b.tiles[k] = 'plain';
      const pow = Math.max(...three.map((g) => Math.max(effectiveStats(g).str, effectiveStats(g).mag)));
      for (const e of foesOf(b, u)) strike(b, u, def, e, out, pow * 2 - effectiveStats(e).res / 2, 'light');
      out.lines.push('GENESIS. Din, Nayru and Farore remake the world as it was meant to be.');
      return out;
    }
  }
  return null;
}

/** Back to the unit's own form, mid-battle. */
function revert(u: Unit) {
  const r = restoreForm(u);
  Object.assign(u, r);
  delete u.originalForm;
}

/** Everything Has a Price: move up to 30 points from the weakest stats into the strongest (total unchanged, 1–99). */
export function reshape(t: Unit): string {
  const keys = ['str', 'mag', 'skl', 'spd', 'def', 'res', 'lck'] as const;
  const s = t.stats;
  type K = (typeof keys)[number];
  const main: K = s.str >= s.mag ? 'str' : 'mag';
  const off: K = main === 'str' ? 'mag' : 'str';
  const donors: K[] = [off, 'lck' as K, ...keys.filter((k) => k !== main && k !== off && k !== 'lck' && k !== 'spd')].filter((k) => s[k] > 1);
  let moved = 0;
  const taken: string[] = [];
  for (const k of donors) {
    if (moved >= 30) break;
    const n = Math.min(30 - moved, Math.max(0, s[k] - Math.max(1, Math.ceil(s[k] / 2))));
    if (n <= 0) continue;
    s[k] -= n; moved += n; taken.push(`−${n} ${k.toUpperCase()}`);
  }
  const toMain = Math.min(99 - s[main], Math.ceil(moved * 2 / 3));
  const toSpd = Math.min(99 - s.spd, moved - toMain);
  s[main] += toMain; s.spd += toSpd;
  const lost = moved - toMain - toSpd;
  if (lost > 0) s.lck += lost;
  return `${taken.join(', ')} → +${toMain} ${main.toUpperCase()}, +${toSpd} SPD (permanent).`;
}

/** Deities fighting against you aim their abilities (divine trials). */
export function gdEnemyCast<R>(b: Battle, u: Unit, usable: (d: AbilityDef) => boolean, cast: (id: string, target?: string, at?: Pos) => R | null, abilities: Record<string, AbilityDef>): R | null {
  if (u.team !== 'enemy' || !u.abilities.some((a) => GODS_ENEMY_CASTS.includes(a))) return null;
  const foes = foesOf(b, u).filter((e) => !e.hidden);
  if (!foes.some((e) => unitDist(u, e) <= 7)) return null;
  for (const id of GODS_ENEMY_CASTS) {
    if (!u.abilities.includes(id)) continue;
    const def = abilities[id];
    if (!def || !usable(def)) continue;
    // Ultimates wait until the battle is under way and the foe is gathered.
    if (def.ultimate && (b.turn < 3 || u.hp > u.stats.hp * 0.7)) continue;
    const s = def.wild;
    const near = (p: Pos & { size?: number }, rr: number) => foes.filter((e) => footDist(p.x, p.y, p.size ?? 1, e.x, e.y, e.size) <= rr).length;
    if (s) {
      if (s.target === 'foes' && near(u, s.radius ?? 1) < 1) continue;
      if (s.target === 'self' && !foes.some((e) => unitDist(u, e) <= 3)) continue;
      if (s.target === 'foe') {
        const [lo, hi] = s.range ?? [1, 1];
        const t = foes.filter((e) => { const d = unitDist(u, e); return d >= lo && d <= hi; }).sort((x, y) => x.hp - y.hp)[0];
        if (!t) continue;
        const r = cast(id, t.uid);
        if (r) return r;
        continue;
      }
      if (s.target === 'tile') {
        const [lo, hi] = s.range ?? [1, 1];
        const t = foes.filter((e) => { const d = unitDist(u, e); return d >= lo && d <= hi; })[0];
        if (!t) continue;
        const r = cast(id, undefined, { x: t.x, y: t.y });
        if (r) return r;
        continue;
      }
      continue;
    }
    const aim = AIM[id];
    if (!aim) continue;
    if (id === 'unbreakableMight' || id === 'divineRenewal') { if (u.hp > u.stats.hp * 0.6) continue; const r = cast(id); if (r) return r; continue; }
    if (aim.target === 'foe' || aim.target === 'any') {
      const t = gdTargets(b, u, def).filter((x) => x.team !== u.team).sort((x, y) => x.hp - y.hp)[0];
      if (!t) continue;
      const r = cast(id, t.uid);
      if (r) return r;
      continue;
    }
    if (aim.target === 'tile') {
      const best = gdTiles(b, u, def).map((p) => ({ p, n: near(p, aim.radius ?? 0) })).sort((x, y) => y.n - x.n)[0];
      if (!best || best.n < (def.ultimate ? 2 : 1)) continue;
      if (id === 'nayrusSanctuary') continue;
      const r = cast(id, undefined, best.p);
      if (r) return r;
      continue;
    }
    if (aim.target === 'self') { const r = cast(id); if (r) return r; }
  }
  return null;
}

/** Before the battle ends: summons vanish, the Colossus shrinks, per-battle marks clear. Essence stays (the run). */
export function godsBeforeFinish(b: Battle) {
  if (!b.gods) return;
  b.units = b.units.filter((u) => u.gdTemp === undefined);
  b.fallen = b.fallen.filter((u) => u.gdTemp === undefined);
  for (const u of [...b.units, ...b.fallen, ...(b.withdrawn ?? [])]) { if (u.gdColossus) { u.size = u.gdColossus.size; delete u.gdColossus; } delete u.gdImmune; }
}

/** Unit panel line. */
export function gdStatus(b: Battle, u: Unit): string | null {
  const parts: string[] = [];
  if (isDeity(u)) parts.push('Deity (3 deployment slots; harmful statuses last half as long)');
  if (u.gdEssence !== undefined || has(u, 'bargainOfEssence')) parts.push(`Essence ${u.gdEssence ?? 0}`);
  if (b.gods?.reflect[u.uid]) parts.push(`Reflects ${b.gods.reflect[u.uid]} more`);
  if (u.gdColossus) parts.push(`Colossus (${u.gdColossus.turns} turn${u.gdColossus.turns > 1 ? 's' : ''})`);
  if (u.gdTemp !== undefined) parts.push(`Summoned (${u.gdTemp + 1} turn${u.gdTemp ? 's' : ''} left)`);
  const law = b.gods?.laws.find((l) => l.team === u.team && l.until >= b.turn);
  if (law) parts.push(`Laws of the Heavens until turn ${law.until}`);
  return parts.length ? parts.join(' · ') : null;
}
