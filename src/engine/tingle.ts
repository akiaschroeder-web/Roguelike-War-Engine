// The Tingle pack battle rules (docs/tingle-pack.md): the kits of the nine Tingle units and the two Ocarina of Time
// scarecrows, their equipment and items, Tingle's learnable abilities, the commanders' battle bonuses and the thirteen
// group supports. Rupee abilities are paid from the treasury, which the battle carries (b.tingle, set up from the run
// by engine/tingleRun.ts and settled after the battle). No new battlefield spaces: the barricade is an ordinary wall.
// Hooks are called from battle.ts, combat.ts, abilities.ts, items.ts, field.ts, status.ts, supports.ts, twilight.ts
// and wild.ts.

import { ABILITIES, ITEMS, TEMPLATES, WEAPONS } from '../data/registry';
import { NON_COMBAT, SCARECROW_MUSIC, TINGLE_AIM, TINGLE_RUPEES } from '../content/tingle';
import { abilityCost } from './abilities';
import { isDeity } from './divine';
import { dig } from './field';
import { anchorCost, footDist, footprint, inBounds, keyOf, tilesInRange, unitAt, unitDist } from './grid';
import { RNG } from './rng';
import { INF } from './rules';
import { addStatus, STATUS_INFO } from './status';
import { gainSupport } from './supports';
import { activeGear, effectiveStats, isMounted, makeEnemyFromTemplate, moveTypeOf, prepareForBattle, unitTags } from './units';
import { castWild } from './wild';
import { pushAway } from './windwaker';
import type { AbilityDef, Battle, Element, Pos, StatusKind, Team, Terrain, Unit, WeaponDef } from './types';

declare module './types' {
  interface Battle {
    /** The Tingle pack's battle state. */
    tingle?: TingleState;
  }
  interface Unit {
    /** Lion's Courage charges this battle. */
    tgCourage?: number;
    /** Golden Barrier: attacks it still absorbs. */
    tgWard?: number;
    /** A temporary unit (Bodyguard Contract): turns left. */
    tgTemp?: number;
    /** Bought with Rupee Negotiation: joins the army after a victory. */
    tgHired?: boolean;
    /** Uncle Rupee in his tower: a lesser manifestation (his specials deal less). */
    tgBoss?: boolean;
  }
}

export interface TingleState {
  /** Rupees each side can spend this battle (the player's is the run's treasury). */
  treasury: Partial<Record<Team, number>>;
  /** Rupees each side has spent (the player's are taken from the run after the battle). */
  spent: Partial<Record<Team, number>>;
  /** The Scarecrow's Song: the turn each side last played it. */
  songTurn: Partial<Record<Team, number>>;
  /** The last song played on each side (Memorize Melody) and Bonooru's memorized one, by his uid. */
  lastSong: Partial<Record<Team, { id: string; by: string }>>;
  melody: Record<string, string>;
  /** Emergency Construction barricades: tile index, what was there, turns left. */
  barricades: { k: number; was: Terrain; turns: number }[];
  /** Templates bought with Rupee Negotiation this battle (uids). */
  hired: string[];
  /** Phase last processed (`turn:team`). */
  phase?: string;
  /** The pending trial: 'boss' (Uncle Rupee's Tower) or 'escort' (the Balloon Trip). */
  trial?: string;
  /** Repeat Melody: the song is being replayed (75%). */
  repeating?: boolean;
  /** The Balloon Trip: the three to keep standing (uids). */
  escort?: string[];
}

export const tgState = (b: Battle): TingleState =>
  (b.tingle ??= { treasury: {}, spent: {}, songTurn: {}, lastSong: {}, melody: {}, barricades: [], hired: [] });
const has = (u: Unit, s: string) => u.skills.includes(s);
const tid = (u: Unit) => u.templateId ?? u.bossId ?? u.artId ?? '';
const hasBuff = (u: Unit, id: string) => u.buffs.some((x) => x.id === id);
const foesOf = (b: Battle, u: Unit) => b.units.filter((e) => e.team !== u.team && !e.captive);
const alliesOf = (b: Battle, u: Unit) => b.units.filter((a) => a !== u && a.team === u.team && !a.captive);
const wields = (u: Unit, tag: string) => !!WEAPONS[u.weapons[0]]?.tg?.includes(tag);
const wears = (u: Unit, tag: string) => activeGear(u).some((g) => g.tg?.includes(tag));
const tileAt = (b: Battle, x: number, y: number): Terrain | undefined => (inBounds(b, x, y) ? b.tiles[keyOf(b, x, y)] : undefined);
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

/** Group support members (docs/tingle-pack.md, Supports). Tingle's balloon forms are all Tingle. */
const GROUP_MEMBERS: Record<string, string[]> = {
  rosyRupeeland: ['tingle', 'pinkle', 'barkle'], balloonTripOfLove: ['tingle', 'kakashi', 'buriki', 'lion'], unlikelyCompanions: ['kakashi', 'buriki', 'lion'],
  everythingHasAPrice: ['uncleRupee', 'hornedDemon'], rupeeMonopoly: ['uncleRupee', 'morshu', 'ravio'], mechanicalCompanions: ['buriki', 'terrako', 'scrapper'],
  faithfulHounds: ['barkle', 'bowwow', 'heroOfTwilight'], tingleBrothers: ['tingle', 'ankle', 'knuckle'], tingleIslandCrew: ['tingle', 'ankle', 'knuckle', 'davidJr'],
  underpaidEmployees: ['ankle', 'knuckle', 'davidJr'], scarecrowBrothers: ['pierre', 'bonooru'], menOfStraw: ['pierre', 'bonooru', 'kakashi'],
  unforgettablePerformance: ['pierre', 'bonooru', 'link'],
};
export const TINGLE_GROUPS = Object.keys(GROUP_MEMBERS);
/** Forms that count as their character (Wolf Link is the Hero of Twilight's). */
const CANON: Record<string, string> = { wolfLink: 'heroOfTwilight', wolfLinkMidna: 'heroOfTwilight' };
const canon = (u: Unit) => CANON[tid(u)] ?? tid(u);
const groupsOf = (b: Battle | undefined, u: Unit) => (b && u.team === 'player' ? b.groupSupports ?? [] : []);
const inGroup = (b: Battle | undefined, u: Unit, g: string) => groupsOf(b, u).includes(g) && GROUP_MEMBERS[g].includes(canon(u));
const inGroupList = (groups: string[] | undefined, u: Unit, g: string) => !!groups?.includes(g) && GROUP_MEMBERS[g].includes(canon(u));

const TG_SKILLS = ['rupeeDrivenExistence', 'rupeeAdvisor', 'treasureSniffer', 'stuffedWithStraw', 'mechanicalBody', 'courageWithin', 'hardworkingBrother', 'islandExplorer',
  'unwillingEmployee', 'wanderingScarecrowSkill', 'unforgettableMelody'];
const TG_BONUSES = new Set(['rosyRupeelandCmd', 'balloonTripCmd', 'familyBusiness', 'rupeeDemonCmd']);
const tgUnit = (u: Unit) => TG_SKILLS.some((s) => u.skills.includes(s)) || !!WEAPONS[u.weapons[0]]?.tg || activeGear(u).some((g) => !!g.tg)
  || u.buffs.some((x) => x.id.startsWith('tg')) || u.tgTemp !== undefined || u.tgWard !== undefined;
const quiet = new WeakMap<Battle, string>();
/** Does anything from this pack take part in this battle? */
export function tgLive(b: Battle): boolean {
  if (b.tingle) return true;
  const k = `${b.turn}:${b.phase}:${b.units.length}`;
  if (quiet.get(b) === k) return false;
  if (TG_BONUSES.has(b.bonus ?? '') || (b.groupSupports ?? []).some((g) => g in GROUP_MEMBERS) || b.units.some(tgUnit)) { tgState(b); return true; }
  quiet.set(b, k);
  return false;
}

const STRAW = (u: Unit) => has(u, 'stuffedWithStraw') || has(u, 'wanderingScarecrowSkill') || has(u, 'unforgettableMelody') || wears(u, 'straw');
const mechanical = (u: Unit) => has(u, 'mechanicalBody') || unitTags(u).some((t) => t === 'mechanical' || t === 'construct' || t === 'robot' || t === 'vessel' || t === 'automaton');
const canine = (u: Unit) => unitTags(u).includes('canine');
const ordinary = (e: Unit) => !e.isBoss && !e.bossId && !e.isCommander && !isDeity(e) && !e.vip;

// ───────────────────────── Rupees ─────────────────────────

/** Rupees this side can spend. */
export const treasuryOf = (b: Battle, team: Team) => b.tingle?.treasury[team] ?? 0;
function pay(b: Battle, team: Team, n: number) {
  const st = tgState(b);
  st.treasury[team] = Math.max(0, (st.treasury[team] ?? 0) - n);
  st.spent[team] = (st.spent[team] ?? 0) + n;
}
/** Rupees won on the field (the player's, after a victory). */
function earn(b: Battle, u: Unit, n: number) {
  if (u.team !== 'player' || n <= 0) return;
  b.bonusRupees = (b.bonusRupees ?? 0) + Math.round(n);
}
/** What a Rupee ability costs this unit (Everything Has a Price: −25%). */
export function rupeeCost(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  const base = TINGLE_RUPEES[def.id];
  if (!base) return 0;
  return Math.round(base * (inGroup(b, u, 'everythingHasAPrice') ? 0.75 : 1));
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

// ───────────────────────── Start of phase ─────────────────────────

export interface TGEvent { uid: string; heal: number; damage: number; source: string }

export function tgStartPhase(b: Battle, u: Unit, events: TGEvent[]) {
  if (!tgLive(b)) return;
  const st = tgState(b);
  const mark = `${b.turn}:${u.team}`;
  if (st.phase !== mark) {
    st.phase = mark;
    // Barricades fall after three rounds (counted at each player phase).
    if (u.team === 'player') for (const r of [...st.barricades]) if (--r.turns <= 0) { if (b.tiles[r.k] === 'wall') b.tiles[r.k] = r.was; st.barricades = st.barricades.filter((x) => x !== r); }
  }
  if (!b.units.includes(u)) return;
  if (u.tgTemp !== undefined && --u.tgTemp < 0) {
    b.units = b.units.filter((x) => x !== u);
    events.push({ uid: u.uid, heal: 0, damage: 0, source: 'goes home (contract over)' });
    return;
  }
  const sta = (n: number) => { u.sta = Math.min(u.stats.sta, (u.sta ?? 0) + n); };
  const allies = alliesOf(b, u);
  if (allies.some((a) => has(a, 'hardworkingBrother') && unitDist(a, u) <= 1)) sta(5);
  if (inGroup(b, u, 'underpaidEmployees') || inGroup(b, u, 'scarecrowBrothers')) sta(5);
  if (inGroup(b, u, 'underpaidEmployees')) buff(u, 'tgUnderpaid', 'Underpaid Employees', 1, { str: 3, def: 3, spd: 3 });
  if (inGroup(b, u, 'unlikelyCompanions')) buff(u, 'tgCompanions', 'Unlikely Companions', 1, { skl: 5, def: 5, lck: 5 });
  if (inGroup(b, u, 'tingleIslandCrew')) buff(u, 'tgIslandCrew', 'Tingle Island Crew', 1, { skl: 5, lck: 5 });
  if (inGroup(b, u, 'scarecrowBrothers')) buff(u, 'tgScarecrowBrothers', 'Scarecrow Brothers', 1, { mag: 3, skl: 3, lck: 3 });
  if (inGroup(b, u, 'menOfStraw')) buff(u, 'tgMenOfStraw', 'Men of Straw', 1, { spd: 5, res: 5 });
  if (inGroup(b, u, 'faithfulHounds')) buff(u, 'tgHounds', 'Faithful Hounds', 1, { mov: 2 });
  if (inGroup(b, u, 'tingleBrothers')) buff(u, 'tgBrothers', 'Tingle Brothers', 1, { lck: 5, mov: 2 + (isMounted(u) && /balloon/i.test(u.gear.mount ?? '') ? 1 : 0) });
  if (has(u, 'unwillingEmployee') && u.hp < u.stats.hp / 2) buff(u, 'tgUnwilling', 'Unwilling Employee', 1, { spd: 5, lck: 5 });
  if (hasBuff(u, 'tgTracked')) u.hidden = false;
  // Uncle Rupee: the treasury tops up his MP when it runs low (₹10 per MP).
  if (has(u, 'rupeeDrivenExistence') && u.mp < u.stats.mp / 2) {
    const want = u.stats.mp - u.mp;
    const n = Math.min(want, Math.floor(treasuryOf(b, u.team) / 10));
    if (n > 0) { pay(b, u.team, n * 10); u.mp += n; events.push({ uid: u.uid, heal: 0, damage: 0, source: `pays ₹${n * 10} for ${n} MP` }); }
  }
}

// ───────────────────────── Combat ─────────────────────────

export interface TGMods { str: number; mag: number; skl: number; spd: number; def: number; res: number; hit: number; avoid: number; crit: number; dmg: number }

export function tgMods(b: Battle, u: Unit, pos: Pos, foe: Unit): TGMods {
  const m: TGMods = { str: 0, mag: 0, skl: 0, spd: 0, def: 0, res: 0, hit: 0, avoid: 0, crit: 0, dmg: 0 };
  if (!tgLive(b)) return m;
  void foe;
  const at = { ...u, ...pos } as Unit;
  if (has(u, 'rupeeDrivenExistence')) { const n = Math.min(15, Math.floor(treasuryOf(b, u.team) / 1000)); m.mag += n; m.res += n; }
  if (u.tgCourage) { m.str += 2 * u.tgCourage; m.spd += 2 * u.tgCourage; }
  if (hasBuff(u, 'tgIronGuard')) m.def += effectiveStats(u).def;
  if (hasBuff(u, 'tgBark')) m.avoid += 10;
  if (hasBuff(u, 'tgBarked')) m.hit -= 10;
  if (hasBuff(u, 'tgDance')) m.avoid += 15;
  if (hasBuff(u, 'tgQuartet')) m.avoid += 20;
  if (inGroup(b, u, 'balloonTripOfLove') && alliesOf(b, u).some((a) => inGroup(b, a, 'balloonTripOfLove') && unitDist(a, at) <= 4)) {
    m.str += 3; m.mag += 3; m.skl += 3; m.spd += 3; m.def += 3; m.res += 3;
  }
  return m;
}

export function tgMultiplier(b: Battle, atk: Unit, def: Unit, magical: boolean, w: WeaponDef | undefined, element: Element | undefined, d: number): number {
  if (!tgLive(b)) return 1;
  let m = 1;
  const straw = STRAW(def);
  if (straw && element === 'fire') m *= 1.5;
  const projectile = !magical && (d >= 2 || w?.type === 'bow' || w?.type === 'sling' || w?.type === 'boomerang');
  if (projectile) {
    let cut = straw ? 0.7 : 1;
    if (inGroup(b, def, 'menOfStraw')) cut = Math.min(cut, 0.6);
    m *= cut;
  }
  if (!magical && has(def, 'mechanicalBody')) m *= 0.8;
  if (wears(def, 'twinBalloons') && (w?.type === 'bow' || w?.type === 'sling')) m *= 1.5;
  // Uncle Rupee in his tower: a lesser manifestation.
  if (atk.tgBoss) m *= 0.6;
  return m;
}

/** Crit damage multiplier on top of the usual (Lion's Claws). */
export const tgCritMult = (u: Unit) => (wields(u, 'savageCrit') ? 1.5 : 1);

/** Damage as it lands: Golden Barrier. */
export function tgOnStrike(b: Battle, by: Unit, target: Unit, dmg: number): { dmg: number; line?: string } {
  if (dmg <= 0 || !b.tingle || !target.tgWard) return { dmg };
  if (!hasBuff(target, 'tgGoldenBarrier')) { delete target.tgWard; return { dmg }; }
  target.tgWard--;
  if (target.tgWard <= 0) { delete target.tgWard; target.buffs = target.buffs.filter((x) => x.id !== 'tgGoldenBarrier'); }
  return { dmg: 0, line: `A wall of gold around ${target.name} swallows ${by.name}'s blow!` };
}

export function tgAfterHit(b: Battle, by: Unit, target: Unit, dmg: number, w: WeaponDef | undefined): string[] {
  const lines: string[] = [];
  if (!tgLive(b) || dmg <= 0) return lines;
  if (w?.tg?.includes('rupeeScepter')) earn(b, by, 10);
  if (w?.tg?.includes('structureBreaker')) {
    for (const p of tilesInRange(b, target, 1, 1, target.size)) if (tileAt(b, p.x, p.y) === 'cracked') { b.tiles[keyOf(b, p.x, p.y)] = 'plain'; lines.push(`${by.name}'s iron fists smash a cracked wall!`); break; }
  }
  return lines;
}

export function tgOnKill(b: Battle, by: Unit, victim: Unit) {
  if (!tgLive(b)) return;
  void victim;
  if (has(by, 'courageWithin') && (by.tgCourage ?? 0) < 5) { by.tgCourage = (by.tgCourage ?? 0) + 1; b.log.push(`${by.name} feels braver (Courage ${by.tgCourage}).`); }
}

/** Statuses the pack's units shrug off. */
export function tgImmune(u: Unit, kind: StatusKind): boolean {
  if ((has(u, 'stuffedWithStraw') || has(u, 'wanderingScarecrowSkill') || has(u, 'unforgettableMelody')) && (kind === 'poison' || kind === 'bleed')) return true;
  if ((has(u, 'wanderingScarecrowSkill') || has(u, 'unforgettableMelody')) && kind === 'sleep') return true;
  if (has(u, 'mechanicalBody') && (kind === 'poison' || kind === 'bleed' || kind === 'sleep' || kind === 'malice')) return true;
  if (kind === 'fear' && wears(u, 'fearImmune')) return true;
  return false;
}
/** Lion's Mane: Fear lasts a turn at most. */
export const tgStatusTurns = (u: Unit, kind: StatusKind, turns: number) => (kind === 'fear' && wears(u, 'fearResist') ? Math.min(1, turns) : turns);

/** Hidden foes and traps a player unit finds (field.ts revealNearby): the furthest reach it has. */
export function tgDetectRange(b: Battle, p: Unit): number {
  let r = 0;
  if (has(p, 'treasureSniffer')) r = Math.max(r, 2);
  if (has(p, 'islandExplorer')) r = Math.max(r, 3);
  if (wears(p, 'detect4')) r = Math.max(r, 4);
  if (r && wears(p, 'detect2')) r += 2;
  if (r && inGroup(b, p, 'faithfulHounds')) r += 2;
  if (p.team === 'player' && b.bonus === 'familyBusiness') r = Math.max(r + 2, 3);
  return r;
}

/** Support gains: Love Advice and the Balloon Trip commander. */
export function tgSupportMult(b: Battle, u: Unit, a: Unit): number {
  let m = 1;
  if (u.team === 'player' && b.bonus === 'balloonTripCmd') m *= 1.5;
  if (hasBuff(u, 'tgLoveAdvice') || hasBuff(a, 'tgLoveAdvice')) m *= 1.5;
  return m;
}

/** Before the battle ends: temporary units go home, barricades come down, per-battle marks clear. */
export function tingleBeforeFinish(b: Battle) {
  if (!b.tingle) return;
  for (const r of b.tingle.barricades) if (b.tiles[r.k] === 'wall') b.tiles[r.k] = r.was;
  b.tingle.barricades = [];
  b.units = b.units.filter((u) => u.tgTemp === undefined);
  b.fallen = b.fallen.filter((u) => u.tgTemp === undefined);
  for (const u of [...b.units, ...b.fallen, ...(b.withdrawn ?? [])]) { delete u.tgCourage; delete u.tgWard; }
}

// ───────────────────────── Costs ─────────────────────────

const isMusic = (def: AbilityDef) => def.kind === 'song' || SCARECROW_MUSIC.has(def.id);

export function tgCostMult(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  if (!b || !tgLive(b)) return 1;
  let m = 1;
  if (def.kind === 'song' && [u, ...alliesOf(b, u)].some((a) => has(a, 'unforgettableMelody') && unitDist(a, u) <= 4)) m *= 0.8;
  if (def.kind === 'song' && inGroup(b, u, 'unforgettablePerformance')) m *= 0.75;
  if (inGroup(b, u, 'everythingHasAPrice')) m *= 0.75;
  if (def.id === 'scarecrowsSong' && b.units.some((a) => a.team === u.team && inGroup(b, a, 'scarecrowBrothers'))) m = 0;
  return m;
}

/** Stamina: David Jr.'s non-combat thrift, his suit and the Tingle Island Crew (twilight.ts techniqueCost). */
export function tgStaminaAdjust(u: Unit, a: AbilityDef, bonus: string | undefined, c: number, groups?: string[]): number {
  void bonus;
  const nonCombat = NON_COMBAT.has(a.id) || (!!a.wild && !a.wild.dmg && a.wild.target !== 'foe');
  if (!nonCombat) return c;
  let m = 1;
  if (has(u, 'unwillingEmployee')) m *= 0.75;
  if (wears(u, 'laborThrift')) m *= 0.85;
  if (inGroupList(groups, u, 'tingleIslandCrew')) m *= 0.7;
  return m === 1 ? c : Math.floor(c * m);
}

/** Damage multiplier for data-driven abilities (engine/wild.ts castWild). */
export function tgAbilityBoost(b: Battle, u: Unit, def?: AbilityDef): number {
  void def;
  let m = 1;
  if (b.tingle?.repeating) m *= 0.75;
  if (u.tgBoss) m *= 0.55;
  return m;
}

// ───────────────────────── Items ─────────────────────────

/** The pack's special items. Null: not one of them. */
export function useTingleItem(b: Battle, u: Unit, id: string): string | null {
  const near = (ok: (a: Unit) => boolean) => [u, ...alliesOf(b, u).filter((a) => unitDist(u, a) <= 1)].find((a) => ok(a) && a.hp < a.stats.hp) ?? [u, ...alliesOf(b, u)].find((a) => ok(a) && unitDist(u, a) <= 1);
  const heal = (a: Unit, pct: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(a.stats.hp * pct)); a.hp += h; return h; };
  switch (id) {
    case 'rupeeTonic': case 'premiumRupeeTonic': {
      const pct = id === 'rupeeTonic' ? 0.25 : 0.75;
      const h = heal(u, pct);
      const mp = Math.min(u.stats.mp - u.mp, Math.ceil(u.stats.mp * pct));
      u.mp += mp;
      return `${u.name} drinks the tonic (+${h} HP, +${mp} MP).`;
    }
    case 'strawBundle': {
      const t = near(STRAW);
      if (!t) return 'Nobody made of straw within reach.';
      return `${t.name} is restuffed (+${heal(t, 0.4)} HP).`;
    }
    case 'tinScrap': {
      const t = near(mechanical);
      if (!t) return 'No machine within reach.';
      return `${t.name} is repaired (+${heal(t, 0.4 * (inGroup(b, t, 'mechanicalCompanions') ? 1.4 : 1))} HP).`;
    }
    case 'dogTreat': {
      const t = near(canine);
      if (!t) return 'No dog within reach.';
      t.sta = Math.min(t.stats.sta, (t.sta ?? 0) + 15);
      return `${t.name} wolfs down the treat (+${heal(t, 0.3)} HP, +15 STA).`;
    }
    case 'loveLetter': {
      const t = alliesOf(b, u).find((a) => unitDist(u, a) <= 1 && !a.npc);
      if (!t) return 'Nobody next to you to give it to.';
      gainSupport(b, u, 8, t);
      return `${u.name} hands ${t.name} a love letter. Their bond grows.`;
    }
  }
  return null;
}
/** Men of Straw: a Straw Bundle is kept half the time. */
export function tgKeepsItem(b: Battle, u: Unit, id: string): boolean {
  return id === 'strawBundle' && inGroup(b, u, 'menOfStraw') && roll(b) < 50;
}

// ───────────────────────── Special abilities ─────────────────────────

const SPECIAL = new Set(Object.keys(TINGLE_AIM));
/** The pack's data-driven abilities with something extra (a Rupee cost, Pinkle's Wand, Overworked). */
const WRAPPED = new Set(Object.keys(TINGLE_RUPEES));
export const isTingleAbility = (def: AbilityDef) => SPECIAL.has(def.id) || WRAPPED.has(def.id) || (NON_COMBAT.has(def.id) && !!def.wild);
export const tgNeedsTile = (def: AbilityDef) => SPECIAL.has(def.id) && TINGLE_AIM[def.id].target === 'tile';
export const tgNeedsTarget = (def: AbilityDef) => SPECIAL.has(def.id) && (TINGLE_AIM[def.id].target === 'foe' || TINGLE_AIM[def.id].target === 'ally');

const range = (b: Battle, def: AbilityDef, u: Unit): [number, number] => {
  const r = TINGLE_AIM[def.id].range ?? [1, 1];
  if (def.id === 'grapplingAssistance') return [r[0], r[1] + (wields(u, 'longReach') ? 2 : 0) + (inGroup(b, u, 'unforgettablePerformance') ? 2 : 0)];
  if (def.id === 'familiarTune' && wields(u, 'musicReach')) return [r[0], r[1] + 1];
  return r;
};
const pierreOf = (b: Battle, u: Unit) => b.units.find((a) => a.team === u.team && a !== u && tid(a) === 'pierre');
const flier = (e: Unit) => moveTypeOf(e) === 'flying';
const songOf = (b: Battle, u: Unit) => b.tingle?.melody[u.uid];
/** A song Bonooru can hold: music, not an ultimate or a copy, and not aimed at a unit or a space. */
function memorizable(def: AbilityDef | undefined): boolean {
  if (!def || def.ultimate || def.id === 'memorizeMelody' || def.id === 'repeatMelody' || !isMusic(def)) return false;
  if (def.wild) return ['self', 'allies', 'foes'].includes(def.wild.target);
  return SPECIAL.has(def.id) && TINGLE_AIM[def.id].target === 'self';
}

export function tgTargets(b: Battle, u: Unit, def: AbilityDef): Unit[] {
  const aim = TINGLE_AIM[def.id];
  const [lo, hi] = range(b, def, u);
  const inR = (x: Unit) => { const d = unitDist(u, x); return d >= lo && d <= hi; };
  if (aim.target === 'foe') {
    const hidden = def.id === 'trackingScent';
    let list = foesOf(b, u).filter((e) => inR(e) && (hidden || !e.hidden));
    switch (def.id) {
      case 'greedsInfluence': list = list.filter((e) => ordinary(e) && e.commanded === undefined); break;
      case 'rupeeNegotiation': list = list.filter((e) => ordinary(e) && !e.summoned && e.hp <= e.stats.hp * 0.3); break;
      case 'balloonBump': list = list.filter(flier); break;
      case 'pounce': list = list.filter((e) => !!landingBeside(b, u, e)); break;
      case 'kingOfBeasts': list = (u.tgCourage ?? 0) > 0 ? list : []; break;
    }
    return list;
  }
  let list = [u, ...alliesOf(b, u)].filter((a) => (a === u ? lo === 0 : inR(a)));
  switch (def.id) {
    case 'maintenance': list = list.filter((a) => mechanical(a) && (a.hp < a.stats.hp || Object.values(a.wear ?? {}).some((x) => x > 0))); break;
    case 'helpingHand': case 'reluctantAssistance': list = list.filter((a) => a !== u && a.sta < a.stats.sta); break;
    case 'grapplingAssistance': list = list.filter((a) => a !== u && moveTypeOf(a) !== 'fixed' && !!freeSpot(b, a, u, 1)); break;
    case 'familiarTune': list = list.filter((a) => a.statuses.some((s) => s.kind === 'confuse' || s.kind === 'fear' || s.kind === 'silence')); break;
  }
  return list;
}

/** Where Lion lands to pounce on a foe: a free space beside it, within 4 of him. */
function landingBeside(b: Battle, u: Unit, e: Unit): Pos | undefined {
  return tilesInRange(b, e, 1, 1, e.size).filter((p) => free(b, u, p.x, p.y) && footDist(p.x, p.y, u.size, u.x, u.y, u.size) <= 4)
    .sort((p, q) => footDist(p.x, p.y, u.size, u.x, u.y, u.size) - footDist(q.x, q.y, u.size, u.x, u.y, u.size))[0];
}

export function tgTiles(b: Battle, u: Unit, def: AbilityDef): Pos[] {
  const aim = TINGLE_AIM[def.id];
  const [lo, hi] = range(b, def, u);
  if (def.id === 'scarecrowsSong') {
    const p = pierreOf(b, u);
    return p ? tilesInRange(b, u, 1, hi, u.size).filter((t) => free(b, p, t.x, t.y)) : [];
  }
  const inR = tilesInRange(b, u, Math.max(1, lo), hi, u.size);
  if (def.id === 'emergencyConstruction') return inR.filter((p) => tileAt(b, p.x, p.y) === 'plain' && !unitAt(b, p.x, p.y));
  if (aim.open) return inR.filter((p) => free(b, u, p.x, p.y));
  return inR;
}

export function tgUnusable(b: Battle, u: Unit, def: AbilityDef): string | null {
  const cost = rupeeCost(b, u, def);
  if (cost && treasuryOf(b, u.team) < cost) return `Needs ₹${cost} in the treasury`;
  if (!SPECIAL.has(def.id)) return null;
  const aim = TINGLE_AIM[def.id];
  if (aim.target === 'tile' && !tgTiles(b, u, def).length) return def.id === 'scarecrowsSong' && !pierreOf(b, u) ? 'Pierre isn\'t on the field' : 'No space in range';
  if ((aim.target === 'foe' || aim.target === 'ally') && !tgTargets(b, u, def).length) return def.id === 'kingOfBeasts' && !u.tgCourage ? 'No Courage charges yet' : 'No target in range';
  switch (def.id) {
    case 'scarecrowsSong': if (b.tingle?.songTurn[u.team] === b.turn) return 'Already played this turn'; break;
    case 'koolooLimpahQuartet': if (!inGroup(b, u, 'tingleIslandCrew')) return 'Needs the whole Tingle Island Crew deployed'; break;
    case 'tgFetch': if (!(b.dropped ?? []).some((d) => footDist(d.x, d.y, 1, u.x, u.y, u.size) <= 4)) return 'Nothing lying within 4'; break;
    case 'repeatMelody': {
      const id = songOf(b, u);
      if (!id) return 'No melody memorized';
      if (u.mp < abilityCost(u, ABILITIES[id], b)) return 'Not enough MP';
      break;
    }
    case 'memorizeMelody': {
      const last = b.tingle?.lastSong[u.team];
      const by = last && b.units.find((x) => x.uid === last.by);
      if (!last || !by || by === u || unitDist(by, u) > 4 + (wields(u, 'musicReach') ? 1 : 0) || !memorizable(ABILITIES[last.id])) return 'No song to memorize nearby';
      break;
    }
    case 'rupeeNegotiation': {
      const t = tgTargets(b, u, def)[0];
      if (t && treasuryOf(b, u.team) < 50 + 20 * t.level) return `Needs ₹${50 + 20 * t.level} in the treasury`;
      break;
    }
  }
  return null;
}

export interface TGOutcome {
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
function strike(b: Battle, u: Unit, e: Unit, out: TGOutcome, o: { stat?: 'str' | 'mag'; base?: number; weapon?: boolean; element?: Element } = {}) {
  if (e.hp <= 0 || !b.units.includes(e)) return 0;
  const s = effectiveStats(u);
  const w = WEAPONS[u.weapons[0]];
  const es = effectiveStats(e);
  const magical = o.stat === 'mag';
  const mods = tgMods(b, u, u, e);
  let dmg = (magical ? s.mag + mods.mag : s.str + mods.str) + (o.base ?? 0) + (o.weapon ? w?.might ?? 0 : 0) - (magical ? es.res : es.def);
  dmg *= tgMultiplier(b, u, e, magical, o.weapon ? w : undefined, o.element, unitDist(u, e)) * tgAbilityBoost(b, u);
  dmg = Math.max(1, Math.floor(dmg));
  if (e.buffs.some((x) => x.barrier)) dmg = 0;
  const os = tgOnStrike(b, u, e, dmg);
  dmg = os.dmg;
  if (os.line) out.lines.push(os.line);
  dmg = Math.min(dmg, e.hp);
  e.hp -= dmg;
  if (dmg > 0) e.lastHitBy = u.uid;
  const killed = e.hp <= 0;
  out.hits.push({ uid: e.uid, dmg, hp: e.hp, killed, statuses: [] });
  if (killed) {
    u.kills++;
    b.units = b.units.filter((x) => x !== e);
    if (!e.summoned) b.fallen.push(e);
    b.log.push(`${u.name} defeated ${e.name}.`);
    tgOnKill(b, u, e);
  }
  return dmg;
}

const healAmt = (out: TGOutcome, a: Unit, amt: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(amt)); if (h > 0) { a.hp += h; out.heals.push({ uid: a.uid, amount: h }); } };
const repairMult = (b: Battle, u: Unit, t: Unit) => (has(u, 'hardworkingBrother') ? 1.3 : 1) * (wields(u, 'repairHammer') ? 1.25 : 1) * (wears(u, 'repair20') ? 1.2 : 1)
  * (inGroup(b, t, 'mechanicalCompanions') ? 1.4 : 1) * (inGroup(b, u, 'underpaidEmployees') ? 1.5 : 1);
const BURIED = ['rupeeTonic', 'rupeeTonic', 'premiumRupeeTonic', 'strawBundle', 'tinScrap', 'dogTreat', 'redPotion', 'loveLetter'];
const STATUES = ['dragonTingleStatue', 'forbiddenTingleStatue', 'goddessTingleStatue', 'earthTingleStatue', 'windTingleStatue'];

export function castTingle(b: Battle, u: Unit, def: AbilityDef, rng: RNG, target?: Unit, at?: Pos): TGOutcome | null {
  if (!isTingleAbility(def)) return null;
  const st = tgState(b);
  const cost = rupeeCost(b, u, def);
  // David Jr.'s Overworked: this non-combat ability doesn't use his action.
  const overworked = NON_COMBAT.has(def.id) && def.id !== 'overworked' && hasBuff(u, 'tgOverworked');
  const finish = (out: TGOutcome) => {
    if (cost) { pay(b, u.team, cost); out.lines.push(`${u.name} pays ₹${cost}.`); }
    if (overworked) { u.buffs = u.buffs.filter((x) => x.id !== 'tgOverworked'); out.free = true; }
    return out;
  };
  // Data-driven effects (engine/wild.ts) with this pack's extras.
  if (def.wild && !SPECIAL.has(def.id)) {
    const w = castWild(b, u, def, rng, target, at);
    if (!w) return null;
    const out: TGOutcome = { ...w, transformed: undefined };
    if (wields(u, 'pinkWand')) for (const h of [...w.heals]) { const t = b.units.find((x) => x.uid === h.uid); if (t) healAmt(out, t, h.amount * 0.25); }
    return finish(out);
  }
  const out: TGOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [], free: !!def.freeAction };
  const dash = (p: Pos) => { out.warped = { from: { x: u.x, y: u.y }, to: { ...p } }; u.x = p.x; u.y = p.y; };
  const within = (r: number) => [u, ...alliesOf(b, u)].filter((a) => unitDist(u, a) <= r);
  const foesWithin = (r: number) => foesOf(b, u).filter((e) => !e.hidden && unitDist(u, e) <= r);
  const status = (e: Unit, kind: StatusKind, turns: number) => { addStatus(e, kind, turns); out.statuses.push({ uid: e.uid, kind }); };
  const money = (n: number) => Math.round(n * (wields(u, 'pinkWand') ? 1.25 : 1));
  switch (def.id) {
    // ── Uncle Rupee ──
    case 'goldenBarrier': u.tgWard = 2; buff(u, 'tgGoldenBarrier', 'Golden Barrier', 3); out.buffed.push(u.uid); out.lines.push(`Gold swirls around ${u.name}.`); break;
    case 'rupeeDrain': { const d = strike(b, u, target!, out, { stat: 'mag', base: 6, element: 'light' }); earn(b, u, d * 2); if (d && u.team === 'player') out.lines.push(`₹${d * 2} pour out of ${target!.name}.`); break; }
    case 'greedsInfluence': {
      const t = target!;
      t.team = u.team; t.commanded = 2; t.moved = t.acted = true;
      if (u.team === 'player') t.npc = true;
      out.statuses.push({ uid: t.uid, kind: 'confuse' });
      out.lines.push(`"Rupees, rupees!" ${t.name} takes the money and fights for ${u.name}.`);
      break;
    }
    // ── Pinkle ──
    case 'rupeeRecovery': { const n = Math.min(200, 15 * b.fallen.filter((x) => x.team !== u.team).length); earn(b, u, money(n)); out.lines.push(`${u.name} gathers ₹${money(n)} from the field.`); break; }
    case 'emergencyFunds': earn(b, u, money(150)); out.lines.push(`${u.name} finds ₹${money(150)} in her boot.`); break;
    // ── Kakashi ──
    case 'playDead': status(u, 'veiled', 2); out.lines.push(`${u.name} flops over. Just a scarecrow.`); break;
    case 'scarecrowStance': for (const e of foesWithin(2).filter((e) => ordinary(e) && (unitTags(e).includes('beast') || flier(e)))) status(e, 'fear', 2); out.lines.push(`${u.name} spreads his arms. The birds scatter.`); break;
    case 'restuff': case 'restuffOoT': healAmt(out, u, u.stats.hp * 0.3 * (inGroup(b, u, 'menOfStraw') ? 2 : 1)); out.lines.push(`${u.name} restuffs.`); break;
    // ── Buriki ──
    case 'ironGuard': buff(u, 'tgIronGuard', 'Iron Guard', 1); out.buffed.push(u.uid); out.lines.push(`${u.name} braces (DEF doubled).`); break;
    // ── Lion ──
    case 'pounce': { const p = landingBeside(b, u, target!); if (!p) return null; dash(p); strike(b, u, target!, out, { base: 6 }); break; }
    case 'frightenedRetreat': case 'desperateEscape': case 'hiddenShortcut': case 'popUp': case 'balloonEscape': dash(at!); out.lines.push(`${u.name} gets away.`); break;
    case 'courageousRoar': {
      for (const a of within(3)) { const n = a.statuses.length; a.statuses = a.statuses.filter((x) => x.kind !== 'fear'); if (a.statuses.length < n) out.cleansed.push(a.uid); }
      for (const e of foesWithin(2).filter(ordinary)) status(e, 'fear', 1);
      out.lines.push(`${u.name} ROARS!`);
      break;
    }
    case 'kingOfBeasts': { const n = u.tgCourage ?? 0; u.tgCourage = 0; strike(b, u, target!, out, { base: 6 + 8 * n, weapon: true }); out.lines.push(`The King of Beasts! (${n} Courage spent)`); break; }
    // ── Barkle ──
    case 'tgDig': {
      const got = [dig(b, u, rng), dig(b, u, rng)];
      const items = got.map((g) => g.item).filter(Boolean) as string[];
      const rupees = got.reduce((t, g) => t + (g.rupees ?? 0), 0);
      out.lines.push(items.length || rupees ? `${u.name} digs up ${[...items.map((i) => ITEMS[i]?.name ?? i), ...(rupees ? [`₹${rupees}`] : [])].join(' and ')}!` : `${u.name} digs a big hole. Nothing.`);
      break;
    }
    case 'trackingScent': { const t = target!; t.hidden = false; buff(t, 'tgTracked', 'Tracked', 3); out.lines.push(`${u.name} has ${t.name}'s scent.`); break; }
    case 'tgFetch': {
      const d = (b.dropped ?? []).filter((x) => footDist(x.x, x.y, 1, u.x, u.y, u.size) <= 4).sort((p, q) => footDist(p.x, p.y, 1, u.x, u.y, u.size) - footDist(q.x, q.y, 1, u.x, u.y, u.size))[0];
      if (!d) return null;
      b.dropped = (b.dropped ?? []).filter((x) => x !== d);
      (b.loot ??= []).push(d.id);
      out.lines.push(`${u.name} fetches the ${WEAPONS[d.id]?.name ?? d.id}. Good boy!`);
      break;
    }
    case 'protectiveBark': {
      for (const a of within(2)) { buff(a, 'tgBark', 'Protective Bark', 2); out.buffed.push(a.uid); }
      for (const e of foesWithin(2)) buff(e, 'tgBarked', 'Barked At', 2);
      out.lines.push(`${u.name} barks and barks!`);
      break;
    }
    // ── Ankle ──
    case 'maintenance': {
      const t = target!;
      healAmt(out, t, t.stats.hp * 0.3 * repairMult(b, u, t));
      const worn = Object.entries(t.wear ?? {}).sort((x, y) => y[1] - x[1])[0];
      if (worn && worn[1] > 0) t.wear![worn[0]] = Math.max(0, worn[1] - 5);
      out.lines.push(`${u.name} tightens ${t === u ? 'his own' : `${t.name}'s`} bolts.`);
      break;
    }
    case 'helpingHand': case 'reluctantAssistance': {
      const t = target!;
      t.sta = Math.min(t.stats.sta, (t.sta ?? 0) + (def.id === 'helpingHand' ? 15 : 10));
      out.buffed.push(t.uid);
      out.lines.push(def.id === 'helpingHand' ? `${u.name} lends ${t.name} a hand.` : `"Fine," says ${u.name}, and helps ${t.name}.`);
      break;
    }
    case 'emergencyConstruction': {
      const k = keyOf(b, at!.x, at!.y);
      st.barricades.push({ k, was: b.tiles[k], turns: 3 + (has(u, 'hardworkingBrother') ? 1 : 0) + (inGroup(b, u, 'underpaidEmployees') ? 1 : 0) });
      b.tiles[k] = 'wall';
      out.lines.push(`${u.name} hammers up a barricade.`);
      break;
    }
    // ── Knuckle ──
    case 'treasureSearch': {
      let n = 0;
      for (const e of foesOf(b, u)) if (e.hidden && unitDist(u, e) <= 4) { e.hidden = false; n++; }
      for (const t of b.traps ?? []) if (t.hidden && footDist(t.x, t.y, 1, u.x, u.y, u.size) <= 4) { t.hidden = false; n++; }
      const found = rng.chance(35) ? rng.pick([20, 30, 50, 80]) : 0;
      earn(b, u, found);
      out.lines.push(`${u.name} searches: ${n} hidden thing${n === 1 ? '' : 's'} found${found ? `, and ₹${found}` : ''}.`);
      break;
    }
    case 'islandNavigation': buff(u, 'tgNavigate', 'Island Navigation', 2, { mov: 2 }); out.buffed.push(u.uid); out.lines.push(`${u.name} knows the way.`); break;
    case 'buriedFortune': {
      const id = rng.chance(10) ? rng.pick(STATUES) : rng.pick(BURIED.filter((x) => ITEMS[x]));
      (b.loot ??= []).push(id);
      out.lines.push(`${u.name} digs up a treasure!`);
      break;
    }
    // ── David Jr. ──
    case 'overworked': buff(u, 'tgOverworked', 'Overworked', 1); out.buffed.push(u.uid); out.lines.push(`${u.name} sighs and keeps working.`); break;
    // ── Tingle ──
    case 'rupeeNegotiation': {
      const t = target!;
      const price = 50 + 20 * t.level;
      pay(b, u.team, price);
      if (roll(b) < 60 + effectiveStats(u).lck) {
        t.team = u.team; t.moved = t.acted = true; t.tgHired = true;
        if (u.team === 'player') { t.npc = true; st.hired.push(t.uid); }
        out.lines.push(`"₹${price}, and you work for Tingle!" ${t.name} takes the deal.`);
      } else out.lines.push(`${t.name} pockets the ₹${price} and keeps fighting.`);
      break;
    }
    case 'bodyguardContract': {
      const id = TEMPLATES.hyruleKnight && u.level >= 10 ? 'hyruleKnight' : 'hyruleSoldier';
      if (!TEMPLATES[id]) return null;
      const g = prepareForBattle(makeEnemyFromTemplate(id, Math.max(1, u.level), `tg${b.uidCounter++}`, new RNG(b.rngState + b.uidCounter)));
      const spot = freeSpot(b, g, u);
      if (!spot) return null;
      Object.assign(g, { x: spot.x, y: spot.y, team: u.team, ai: 'aggressive', moved: true, acted: true, summoned: true, ephemeral: true, npc: u.team === 'player', isBoss: false, isCommander: false, tgTemp: 3 });
      b.units.push(g);
      out.lines.push(`${u.name} hires a bodyguard: ${g.name}.`);
      break;
    }
    case 'balloonBump': { const t = target!; strike(b, u, t, out, { base: 2 }); if (b.units.includes(t)) pushAway(b, t, u, 2); out.lines.push(`Bump! ${t.name} is knocked back.`); break; }
    case 'loveAdvice': for (const a of within(3)) { buff(a, 'tgLoveAdvice', 'Love Advice', 3); out.buffed.push(a.uid); } out.lines.push(`${u.name} gives everyone some advice about love.`); break;
    case 'koolooLimpahQuartet': for (const a of within(3)) { buff(a, 'tgQuartet', 'Kooloo-Limpah Quartet', 3, { lck: 10 }); out.buffed.push(a.uid); } out.lines.push('Kooloo-Limpah! Kooloo-Limpah! Kooloo-Limpah! Kooloo-Limpah!'); break;
    // ── Pierre and Bonooru ──
    case 'scarecrowsSong': {
      const p = pierreOf(b, u)!;
      out.warped = { from: { x: p.x, y: p.y }, to: { ...at! } };
      p.x = at!.x; p.y = at!.y;
      st.songTurn[u.team] = b.turn;
      out.lines.push(`${u.name} plays the Scarecrow's Song. ${p.name} pops up!`);
      break;
    }
    case 'grapplingAssistance': {
      const t = target!;
      const spot = freeSpot(b, t, u, 1);
      if (!spot) return null;
      out.warped = { from: { x: t.x, y: t.y }, to: spot };
      t.x = spot.x; t.y = spot.y;
      out.lines.push(`${u.name} hooks ${t.name} over.`);
      break;
    }
    case 'scarecrowDance': for (const a of within(2)) { buff(a, 'tgDance', 'Scarecrow Dance', 2, { spd: 4 }); out.buffed.push(a.uid); } out.lines.push(`${u.name} dances. Everyone feels lighter.`); break;
    case 'danceTheNightAway': {
      for (const a of within(4)) {
        const cd = a.cooldowns ?? {};
        for (const k of Object.keys(cd)) { cd[k]--; if (cd[k] <= 0) delete cd[k]; }
        a.statuses = a.statuses.map((s) => (STATUS_INFO[s.kind].good ? s : { ...s, turns: s.turns - 1 })).filter((s) => s.turns > 0);
        out.buffed.push(a.uid);
      }
      out.lines.push(`${u.name} dances the night away. Time hurries for your army alone.`);
      break;
    }
    case 'memorizeMelody': { const id = st.lastSong[u.team]!.id; st.melody[u.uid] = id; out.lines.push(`${u.name} memorizes ${ABILITIES[id]?.name ?? id}.`); break; }
    case 'repeatMelody': {
      const id = songOf(b, u)!;
      const sd = ABILITIES[id];
      st.repeating = true;
      let inner: TGOutcome | null = null;
      try { inner = sd.wild ? castWild(b, u, sd, rng) : castTingle(b, u, sd, rng); } finally { st.repeating = false; }
      if (!inner) return null;
      u.mp -= abilityCost(u, sd, b);
      Object.assign(out, { ...inner, lines: [`${u.name} plays ${sd.name} back (75%).`, ...inner.lines] });
      break;
    }
    case 'familiarTune': {
      const t = target!;
      t.statuses = t.statuses.filter((s) => s.kind !== 'confuse' && s.kind !== 'fear' && s.kind !== 'silence');
      out.cleansed.push(t.uid);
      out.lines.push(`${u.name} plays ${t.name} a familiar tune.`);
      break;
    }
    case 'scarecrowChorus': {
      for (const a of within(3)) {
        for (const x of a.buffs) x.turns += 2;
        for (const s of a.statuses) if (STATUS_INFO[s.kind].good) s.turns += 2;
        out.buffed.push(a.uid);
      }
      out.lines.push('The scarecrows sing together.');
      break;
    }
    default: return null;
  }
  return finish(out);
}

/** After an ability: remember songs (Memorize Melody) and stretch music buffs (Melody Keeper's Charm, Bonooru). */
export function tgAfterAbility(b: Battle, u: Unit, def: AbilityDef, buffed: string[]) {
  if (!isMusic(def) || !tgLive(b)) return;
  const st = tgState(b);
  if (!st.repeating && def.id !== 'memorizeMelody' && def.id !== 'repeatMelody') st.lastSong[u.team] = { id: def.id, by: u.uid };
  const extra = (wears(u, 'melodyKeeper') ? 1 : 0) + (inGroup(b, u, 'unforgettablePerformance') ? 1 : 0);
  const ids = new Set([def.wild?.buff?.id, 'tgDance'].filter(Boolean) as string[]);
  for (const uid of buffed) {
    const a = b.units.find((x) => x.uid === uid);
    if (!a) continue;
    const more = extra + (has(a, 'unforgettableMelody') ? 2 : 0);
    if (more) for (const x of a.buffs) if (ids.has(x.id)) x.turns += more;
  }
}

/** Uncle Rupee aims his magic when he fights you in his tower. */
export function tgEnemyCast<R>(b: Battle, u: Unit, usable: (d: AbilityDef) => boolean, cast: (id: string, target?: string, at?: Pos) => R | null): R | null {
  if (u.team !== 'enemy' || !has(u, 'rupeeDrivenExistence')) return null;
  const foes = foesOf(b, u).filter((e) => !e.hidden);
  const can = (id: string) => u.abilities.includes(id) && !!ABILITIES[id] && usable(ABILITIES[id]);
  if (can('goldenBarrier') && !u.tgWard && u.hp < u.stats.hp * 0.6 && foes.some((e) => unitDist(u, e) <= 3)) { const r = cast('goldenBarrier'); if (r) return r; }
  if (can('wrathOfRupeeland') && b.turn >= 2) {
    const t = foes.filter((e) => { const d = unitDist(u, e); return d >= 1 && d <= 5; })
      .map((e) => ({ e, n: foes.filter((f) => footDist(e.x, e.y, 1, f.x, f.y, f.size) <= 2).length })).sort((x, y) => y.n - x.n)[0];
    if (t && t.n >= 2) { const r = cast('wrathOfRupeeland', undefined, { x: t.e.x, y: t.e.y }); if (r) return r; }
  }
  if (can('rupeeBlast')) {
    const t = foes.filter((e) => { const d = unitDist(u, e); return d >= 1 && d <= 4; }).sort((x, y) => x.hp - y.hp)[0];
    if (t) { const r = cast('rupeeBlast', t.uid); if (r) return r; }
  }
  return null;
}

/** Unit panel summary (null: nothing to show). */
export function tgStatus(b: Battle, u: Unit): string | null {
  const parts: string[] = [];
  if (has(u, 'rupeeDrivenExistence')) parts.push(`Treasury ₹${treasuryOf(b, u.team)}`);
  if (u.tgCourage) parts.push(`Courage ${u.tgCourage}`);
  if (u.tgWard) parts.push(`Golden Barrier (${u.tgWard})`);
  const m = b.tingle?.melody[u.uid];
  if (m) parts.push(`Melody: ${ABILITIES[m]?.name ?? m}`);
  if (u.tgTemp !== undefined) parts.push(`Bodyguard (${u.tgTemp + 1} turn${u.tgTemp ? 's' : ''} left)`);
  if (u.tgHired) parts.push('Hired (joins after a victory)');
  return parts.length ? parts.join(' · ') : null;
}
