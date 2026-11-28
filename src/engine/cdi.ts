// The CD-i mini pack and the DiC micro pack battle rules: the character kits (personal skills and abilities) of the 13
// CD-i units and the 5 DiC units, their exclusive equipment and items, the eight commanders' bonuses and the nine group
// supports. No new battlefield spaces: Lamp Oil uses the existing fires, the Pit takes units off the map for a while.
// Hooks are called from battle.ts, combat.ts, abilities.ts, items.ts, wild.ts and run.ts.

import { ENEMIES, ITEMS, TEMPLATES, WEAPONS } from '../data/registry';
import { CDI_AIM, CDI_ENEMY_CASTS, CDI_SACRED, CDI_SUMMONS, CDI_SWORD_BEAMS, FACES_OF_EVIL, TOLEMAC } from '../content/cdi';
import { DIC_AIM, DIC_ENEMY_CASTS, DIC_FAIRY, DIC_MUSIC, DIC_SUMMONS, DIC_SWORD_BEAMS, LINKS } from '../content/dic';
import { ignite } from './field';
import { anchorCost, footDist, footprint, inBounds, keyOf, tilesInRange, unitAt, unitDist } from './grid';
import { divinePresence } from './divine';
import { sharesTile } from './micro';
import { RNG } from './rng';
import { INF } from './rules';
import { addStatus } from './status';
import { activeGear, effectiveStats, makeEnemy, moveTypeOf, packSize, unitTags } from './units';
import { pushAway } from './windwaker';
import type { AbilityDef, Battle, Element, ItemDef, Pos, StatusKind, Terrain, Unit, WeaponDef } from './types';

declare module './types' {
  interface Battle {
    /** CD-i and DiC battle state. */
    cdi?: CdiState;
  }
  interface Unit {
    /** A temporary summon (Bone Summoning, Monster Summoning, the Evil Jar): turns left, and who called it. */
    cdTemp?: number;
    cdOwner?: string;
    /** Militron's Living Armor has broken this battle. */
    cdArmorBroken?: boolean;
    /** Hectan's illusion has already taken a blow this battle. */
    cdIllusionUsed?: boolean;
    /** About to be dragged into Ganon's Pit (at the end of this combat). */
    cdPitPending?: boolean;
  }
}

export interface CdiState {
  /** Last phase processed (`turn:team`). */
  phase?: string;
  /** Units in Ganon's Pit: turns left and where they were taken from. */
  pit: { unit: Unit; turns: number; x: number; y: number }[];
  /** The Evil Jar: stored monster ids, by the jar-holder's uid. */
  jar: Record<string, string[]>;
  /** Who has hit whom this phase (Treacherous Allegiance): target uid -> `turn:phase` and attacker uids. */
  hitBy: Record<string, { at: string; by: string[] }>;
  /** Morshu's merchant stock handed out this battle (paid for after it). */
  supplies: number;
}

export const cdState = (b: Battle): CdiState => (b.cdi ??= { pit: [], jar: {}, hitBy: {}, supplies: 0 });
const has = (u: Unit, s: string) => u.skills.includes(s);
const tid = (u: Unit) => u.bossId ?? u.templateId ?? u.artId ?? '';
const hasBuff = (u: Unit, id: string) => u.buffs.some((x) => x.id === id);
const foesOf = (b: Battle, u: Unit) => b.units.filter((e) => e.team !== u.team && !e.captive);
const alliesOf = (b: Battle, u: Unit) => b.units.filter((a) => a !== u && a.team === u.team && !a.captive);
const groups = (b: Battle, u: Unit) => (u.team === 'player' ? b.groupSupports ?? [] : []);
const wields = (u: Unit, tag: string) => !!WEAPONS[u.weapons[0]]?.cd?.includes(tag);
const wears = (u: Unit, tag: string) => activeGear(u).some((g) => g.cd?.includes(tag));
const tileAt = (b: Battle, x: number, y: number): Terrain | undefined => (inBounds(b, x, y) ? b.tiles[keyOf(b, x, y)] : undefined);
const dark = (u: Unit) => unitTags(u).some((t) => t === 'demon' || t === 'undead');
const phaseKey = (b: Battle) => `${b.turn}:${b.phase}`;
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

/** Forms that count as their character (boss forms). */
const CANON: Record<string, string> = { goronuBoss: 'goronu', hectanBoss: 'hectan', onkledBoss: 'dukeOnkled' };
const canon = (u: Unit) => CANON[tid(u)] ?? u.templateId ?? tid(u);
const isLink = (u: Unit) => LINKS.includes(canon(u));

/** Group support members (docs/cdi-pack.md and docs/dic-pack.md, Supports). */
const GROUP_MEMBERS: Record<string, string[]> = {
  dinnerAtTheCastle: ['linkCDI', 'zeldaCDI', 'kingHarkinian'], facesOfAdventure: ['linkCDI', 'gwonam', 'morshu'], rupeesOnlyGroup: ['morshu', 'ravio', 'beedle'],
  facesOfEvilCDI: FACES_OF_EVIL, kingsOfHyrule: ['kingHarkinian', 'kingDaphnes', 'kingRhoam'],
  adventuresInHyrule: ['linkDiC', 'zeldaDiC', 'spryte'], classicHeroes: ['linkDiC', 'linkCDI', 'heroOfHyrule'], fairyCompanions: ['spryte', 'navi', 'tatl'],
  evilIncarnate: ['ganonDiC', 'ganonCDI'],
};
export const CDI_GROUPS = Object.keys(GROUP_MEMBERS);
const inGroup = (b: Battle, u: Unit, g: string) => groups(b, u).includes(g) && GROUP_MEMBERS[g].includes(canon(u));

/** The packs' skills, gear and bonuses (most hooks do nothing in battles without them). */
const CD_SKILLS = ['adventureAwaits', 'wandOfGamelonSkill', 'myBoy', 'rupeesOnly', 'magicCarpet', 'royalGuidanceCDI', 'treacherousAllegiance', 'thePit', 'endlessAppetite',
  'masterOfTheDead', 'livingArmor', 'darkIllusion', 'shrinesPower', 'excuseMePrincess', 'independentPrincess', 'fairyAffection', 'evilJar', 'royalPerformer'];
const CD_BONUSES = new Set(['sacredMagicCDI', 'royalFeast', 'rupeesOnlyCmd', 'facesOfEvil', 'swordZapCorps', 'princessArchery', 'evilJarMaster']);
const cdUnit = (u: Unit) => CD_SKILLS.some((s) => u.skills.includes(s)) || !!WEAPONS[u.weapons[0]]?.cd || activeGear(u).some((g) => !!g.cd)
  || u.buffs.some((x) => x.id.startsWith('cdi')) || u.cdTemp !== undefined;
/** Battles already found to have nothing from these packs (re-checked each phase, or when units come or go). */
const quiet = new WeakMap<Battle, string>();
/** Does anything from these packs take part in this battle? */
export function cdLive(b: Battle): boolean {
  if (b.cdi) return true;
  const k = `${b.turn}:${b.phase}:${b.units.length}`;
  if (quiet.get(b) === k) return false;
  if (CD_BONUSES.has(b.bonus ?? '') || (b.groupSupports ?? []).some((g) => g in GROUP_MEMBERS) || b.units.some(cdUnit)) { cdState(b); return true; }
  quiet.set(b, k);
  return false;
}

// ───────────────────────── Summons and the Pit ─────────────────────────

function freeSpot(b: Battle, c: Unit, near: Pos & { size: number }, reach = 3): Pos | undefined {
  for (let d = 1; d <= reach; d++) {
    const spot = tilesInRange(b, near, d, d, near.size).find((p) => anchorCost(b, c, p.x, p.y) < INF && footprint(p.x, p.y, c.size).every((f) => inBounds(b, f.x, f.y) && !unitAt(b, f.x, f.y)));
    if (spot) return spot;
  }
  return undefined;
}

/** A temporary unit on the summoner's side (computer-controlled on the player's side). */
function summon(b: Battle, owner: Unit, id: string, turns: number, hpMult = 1): Unit | undefined {
  const a = ENEMIES[id];
  if (!a) return undefined;
  const c = makeEnemy(a, b.world, Math.max(1, owner.level - 1), `cd${b.uidCounter++}`, new RNG(b.rngState + b.uidCounter));
  const spot = freeSpot(b, c, owner);
  if (!spot) return undefined;
  if (hpMult !== 1) c.stats.hp = c.hp = Math.max(1, Math.round(c.stats.hp * hpMult));
  Object.assign(c, { x: spot.x, y: spot.y, team: owner.team, ai: 'aggressive', moved: true, acted: true, summoned: true, ephemeral: true, npc: owner.team === 'player',
    cdTemp: turns, cdOwner: owner.uid, isBoss: false, isCommander: false });
  b.units.push(c);
  return c;
}
const summonsOf = (b: Battle, u: Unit) => b.units.filter((x) => x.cdOwner === u.uid && x.cdTemp !== undefined);

/** Into the Pit: off the battlefield for `turns` turns. */
function toPit(b: Battle, t: Unit, turns = 3) {
  const st = cdState(b);
  b.units = b.units.filter((x) => x !== t);
  delete t.cdPitPending;
  st.pit.push({ unit: t, turns, x: t.x, y: t.y });
}
function fromPit(b: Battle, e: CdiState['pit'][number]): boolean {
  const t = e.unit;
  const spot = footprint(e.x, e.y, t.size).every((f) => inBounds(b, f.x, f.y) && !unitAt(b, f.x, f.y)) && anchorCost(b, t, e.x, e.y) < INF ? { x: e.x, y: e.y } : freeSpot(b, t, { ...e, size: t.size }, 6);
  if (!spot) return false;
  t.x = spot.x; t.y = spot.y;
  t.hp = Math.max(1, t.hp);
  t.moved = t.acted = false;
  b.units.push(t);
  return true;
}

// ───────────────────────── Start of phase ─────────────────────────

export interface CDEvent { uid: string; heal: number; damage: number; source: string }

const SACRED_TILES = new Set<Terrain>(['sacredLight', 'sacredSafeZone', 'sacredTear', 'shrineEntrance', 'spiritPedestal', 'lightStatue', 'crystalPedestal', 'pristinePedestal',
  'fairyPedestal', 'itemPedestal', 'sanctuarySeal', 'goddessCube', 'owlStatue', 'fort']);

export function cdStartPhase(b: Battle, u: Unit, events: CDEvent[]) {
  if (!cdLive(b)) return;
  const st = cdState(b);
  const mark = `${b.turn}:${u.team}`;
  if (st.phase !== mark) {
    st.phase = mark;
    // The Pit gives its prisoners back after three rounds (counted at each player phase).
    if (u.team === 'player') for (const e of [...st.pit]) if (--e.turns <= 0 && fromPit(b, e)) {
      st.pit = st.pit.filter((x) => x !== e);
      events.push({ uid: e.unit.uid, heal: 0, damage: 0, source: 'climbs out of the Pit' });
    }
  }
  if (!b.units.includes(u)) return;
  // Temporary units fade.
  if (u.cdTemp !== undefined && --u.cdTemp < 0) {
    b.units = b.units.filter((x) => x !== u);
    events.push({ uid: u.uid, heal: 0, damage: 0, source: 'crumbles away' });
    return;
  }
  const heal = (amt: number, source: string) => {
    const h = Math.min(u.stats.hp - u.hp, amt);
    if (h > 0) { u.hp += h; events.push({ uid: u.uid, heal: h, damage: 0, source }); }
  };
  const allies = alliesOf(b, u);
  if (has(u, 'adventureAwaits') && b.turn <= 3) buff(u, 'cdiAdventure', 'Adventure Awaits', 1, { str: 3, spd: 3, lck: 3 });
  // Spryte rides on her Link.
  if (isLink(u) && allies.some((a) => has(a, 'fairyAffection') && sharesTile(a, u))) {
    buff(u, 'cdiFairyAffection', 'Fairy Affection', 1, { spd: 3, lck: 3 });
    heal(3, 'Fairy Affection');
  }
  // Sing's music.
  const bard = allies.find((a) => has(a, 'royalPerformer') && unitDist(a, u) <= 2);
  if (bard) { buff(u, 'cdiRoyalPerformer', 'Royal Performer', 1, { lck: 2 }); u.sta = Math.min(u.stats.sta, (u.sta ?? 0) + (wields(bard, 'music') ? 5 : 3)); }
  if (inGroup(b, u, 'facesOfAdventure')) buff(u, 'cdiFacesOfAdventure', 'Faces of Adventure', 1, { mov: 1 });
  if (wears(u, 'shroud') && !foesOf(b, u).some((e) => unitDist(u, e) <= 2)) addStatus(u, 'veiled', 1);
}

// ───────────────────────── Combat ─────────────────────────

export interface CDMods { str: number; mag: number; skl: number; spd: number; def: number; res: number; hit: number; avoid: number; crit: number; dmg: number }

export function cdMods(b: Battle, u: Unit, pos: Pos, foe: Unit, initiating: boolean, w?: WeaponDef): CDMods {
  const m: CDMods = { str: 0, mag: 0, skl: 0, spd: 0, def: 0, res: 0, hit: 0, avoid: 0, crit: 0, dmg: 0 };
  if (!cdLive(b)) return m;
  void initiating; void w;
  const at = { ...u, ...pos } as Unit;
  const allies = alliesOf(b, u);
  const d = unitDist(at, foe);
  // King Harkinian: "My boy!"
  const king = allies.find((a) => has(a, 'myBoy') && unitDist(a, at) <= 3 + (wields(a, 'leadership') ? 1 : 0));
  if (king) { m.str += 3 + (wields(king, 'leadership') ? 2 : 0); m.hit += 5; }
  if (allies.some((a) => wears(a, 'crown') && unitDist(a, at) <= 2)) m.hit += 5;
  if (inGroup(b, u, 'kingsOfHyrule')) m.hit += 5;
  // Goronu's dead; Ganon's army; the Faces of Evil.
  const undead = unitTags(u).includes('undead');
  if (undead && allies.some((a) => has(a, 'masterOfTheDead') && unitDist(a, at) <= 4)) { m.str += 3; m.mag += 3; }
  if (u.team === 'player' && b.bonus === 'facesOfEvil' && dark(u)) { m.str += 3; m.mag += 3; }
  if (inGroup(b, u, 'facesOfEvilCDI')) { m.str += 3; m.mag += 3; m.def += 3; }
  if (has(u, 'shrinesPower') && (TOLEMAC.includes(b.world) || footprint(pos.x, pos.y, u.size).some((p) => SACRED_TILES.has(tileAt(b, p.x, p.y)!)))) { m.mag += 5; m.res += 5; }
  // The DiC Zelda doesn't need a Link to save her.
  if (has(u, 'independentPrincess') && !allies.some((a) => isLink(a) && unitDist(a, at) <= 3)) { m.str += 4; m.skl += 4; m.spd += 4; }
  if (inGroup(b, u, 'adventuresInHyrule') && allies.some((a) => inGroup(b, a, 'adventuresInHyrule') && unitDist(a, at) <= 3)) { m.str += 3; m.mag += 3; m.spd += 3; }
  if (hasBuff(u, 'cdiDistracted')) m.hit -= 25;
  if (hasBuff(u, 'cdiFalseRetreat')) m.avoid += 20;
  if (u.team === 'player' && b.bonus === 'princessArchery' && d >= 2) { m.hit += 15; m.avoid += 10; }
  if (wears(u, 'wings') && (moveTypeOf(u) === 'flying' || hasBuff(u, 'cdiLeapt'))) m.hit += 10;
  return m;
}

export function cdMultiplier(b: Battle, atk: Unit, def: Unit, magical: boolean, w: WeaponDef | undefined, element: Element | undefined, initiating: boolean, d: number): number {
  if (!cdLive(b)) return 1;
  let m = 1;
  if (has(def, 'livingArmor') && !def.cdArmorBroken && !magical) m *= 0.7;
  if (has(atk, 'wandOfGamelonSkill') && magical && dark(def)) m *= 1.25;
  if (w?.cd?.includes('sealDemon') && unitTags(def).includes('demon')) m *= has(def, 'thePit') ? 2 : 1.5;
  else if (w?.cd?.includes('ganonBane') && has(def, 'thePit')) m *= 1.5;
  if (w?.cd?.includes('armorBreaker') && (moveTypeOf(def) === 'armor' || unitTags(def).some((t) => t === 'armored' || t === 'construct' || t === 'stone') || has(def, 'livingArmor'))) m *= 1.3;
  if (has(atk, 'treacherousAllegiance')) {
    const h = b.cdi?.hitBy[def.uid];
    if (h && h.at === phaseKey(b) && h.by.some((x) => x !== atk.uid)) m *= 1.3;
  }
  if (atk.team === 'player' && b.bonus === 'sacredMagicCDI' && element === 'light') m *= 1.25;
  if (atk.team === 'player' && b.bonus === 'swordZapCorps' && w?.type === 'sword' && d >= 2) m *= 1.25;
  if (!initiating && hasBuff(atk, 'cdiRoyalCounter')) m *= 1.5;
  if (element === 'dark' && hasBuff(def, 'sacredSignOfKoridai')) m *= 0.7;
  return m;
}

/** Damage as it lands: wards, Hectan's illusion and Link's Shield Deflection. */
export function cdOnStrike(b: Battle, by: Unit, target: Unit, dmg: number): { dmg: number; line?: string } {
  if (dmg <= 0 || !cdLive(b)) return { dmg };
  if (hasBuff(target, 'cdiWard')) { target.buffs = target.buffs.filter((x) => x.id !== 'cdiWard'); return { dmg: 0, line: `A protective spark around ${target.name} absorbs the blow!` }; }
  if (has(target, 'darkIllusion') && !target.cdIllusionUsed) { target.cdIllusionUsed = true; return { dmg: 0, line: `${by.name} strikes an illusion — the real ${target.name} is a step away, laughing.` }; }
  if (hasBuff(target, 'cdiDeflect') && unitDist(by, target) >= 2) {
    target.buffs = target.buffs.filter((x) => x.id !== 'cdiDeflect');
    const back = Math.min(by.hp - 1, Math.floor(dmg / 2));
    if (back > 0) by.hp -= back;
    return { dmg: 0, line: `${target.name}'s shield deflects it back at ${by.name} (${Math.max(0, back)})!` };
  }
  return { dmg };
}

export function cdAfterHit(b: Battle, by: Unit, target: Unit, dmg: number, w: WeaponDef | undefined): string[] {
  const lines: string[] = [];
  if (!cdLive(b)) return lines;
  const st = cdState(b);
  const at = phaseKey(b);
  const h = st.hitBy[target.uid];
  if (h?.at === at) { if (!h.by.includes(by.uid)) h.by.push(by.uid); } else st.hitBy[target.uid] = { at, by: [by.uid] };
  if (target.hp > 0 && dmg > 0 && w?.cd?.includes('suppress')) { addStatus(target, 'silence', 2); lines.push(`The Book of Gamelon seals ${target.name}'s powers.`); }
  if (has(target, 'livingArmor') && !target.cdArmorBroken && target.hp > 0 && target.hp < target.stats.hp / 2) { target.cdArmorBroken = true; lines.push(`${target.name}'s armour cracks open!`); }
  return lines;
}

/** A miss: the DiC Link can't resist ("Well, excuse me, princess!"). */
export function cdOnMiss(b: Battle, by: Unit): string[] {
  if (!cdLive(b)) return [];
  const link = alliesOf(b, by).find((a) => has(a, 'excuseMePrincess') && unitDist(a, by) <= 1 && !hasBuff(a, 'cdiExcuse'));
  if (!link) return [];
  buff(link, 'cdiExcuse', 'Excuse Me, Princess!', 2, { str: 3, skl: 3 });
  return [`"Well, excuuuse me!" ${link.name} shows how it's done (+3 STR and SKL).`];
}

/** After an exchange: anyone Ganon defeated goes into the Pit. */
export function cdAfterCombat(b: Battle, attacker: Unit, defender: Unit): { uid: string; dmg: number; hp: number; killed: boolean; by: string }[] {
  if (!b.cdi) return [];
  for (const u of [attacker, defender]) if (u.cdPitPending && b.units.includes(u)) { toPit(b, u); b.log.push(`${u.name} is dragged into the Pit!`); }
  return [];
}

const ordinaryMonster = (u: Unit) => !u.bossId && !u.isBoss && (!!TEMPLATES[u.templateId ?? '']?.monster || (!u.templateId && !!ENEMIES[u.artId ?? '']));

export function cdOnKill(b: Battle, by: Unit, victim: Unit) {
  if (!cdLive(b)) return;
  const st = cdState(b);
  if (has(by, 'endlessAppetite') && victim.size < by.size) {
    const h = Math.min(by.stats.hp - by.hp, Math.ceil(by.stats.hp * (victim.summoned ? 0.25 : 0.15)));
    if (h > 0) { by.hp += h; b.log.push(`${by.name} eats ${victim.name} (+${h} HP).`); }
  }
  // The Evil Jar catches the side's fallen monsters.
  if (ordinaryMonster(victim) && victim.cdTemp === undefined) {
    const holder = b.units.find((a) => a !== victim && a.team === victim.team && (has(a, 'evilJar') || wears(a, 'evilJar')));
    const id = victim.templateId ?? victim.artId ?? '';
    const chance = victim.team === 'player' && b.bonus === 'evilJarMaster' ? 50 : 25;
    if (holder && ENEMIES[id] && (st.jar[holder.uid] ??= []).length < 3 && roll(b) < chance) {
      st.jar[holder.uid].push(id);
      b.log.push(`${victim.name} is sucked into ${holder.name}'s Evil Jar!`);
    }
  }
}

/** Ganon's Pit: a smaller unit of the player's army he would defeat goes into the Pit instead. */
export function cdSaveFromDeath(b: Battle, target: Unit, by?: Unit): { line: string; heal: number } | null {
  if (!by || !b.cdi || !has(by, 'thePit') || by.team !== 'enemy' || target.team !== 'player' || target.size >= by.size || target.summoned || divinePresence(target)) return null;
  target.cdPitPending = true;
  return { line: `${by.name} laughs: "You will be my prisoner — in the Pit!"`, heal: 0 };
}

/** Royal Guidance: allies near Impa learn faster. */
export function cdXpMult(b: Battle, u: Unit): number {
  if (!b.cdi) return 1;
  return [u, ...alliesOf(b, u)].some((a) => has(a, 'royalGuidanceCDI') && unitDist(a, u) <= 2) ? 1.25 : 1;
}

/** Before the battle ends: summons vanish, the Pit gives back the player's units, per-battle marks clear. */
export function cdiBeforeFinish(b: Battle) {
  if (!b.cdi) return;
  for (const e of b.cdi.pit) if (e.unit.team === 'player') { e.unit.hp = Math.max(1, e.unit.hp); b.units.push(e.unit); }
  b.cdi.pit = [];
  b.units = b.units.filter((u) => u.cdTemp === undefined);
  b.fallen = b.fallen.filter((u) => u.cdTemp === undefined);
  for (const u of [...b.units, ...b.fallen, ...(b.withdrawn ?? [])]) { delete u.cdArmorBroken; delete u.cdIllusionUsed; delete u.cdPitPending; }
}

/** Rupees owed after the battle: Morshu's merchant stock (−). */
export const cdBattleSupplies = (b: Battle) => b.cdi?.supplies ?? 0;

// ───────────────────────── Costs and data-driven abilities ─────────────────────────

const SWORD_BEAMS = new Set([...CDI_SWORD_BEAMS, ...DIC_SWORD_BEAMS]);
const SUMMONING = new Set([...CDI_SUMMONS, ...DIC_SUMMONS]);
const SACRED = new Set(CDI_SACRED);
void DIC_FAIRY; void DIC_MUSIC;

export function cdCostMult(b: Battle | undefined, u: Unit, def: AbilityDef): number {
  if (!b || u.team !== 'player') return 1;
  let m = 1;
  if (SWORD_BEAMS.has(def.id) && inGroup(b, u, 'classicHeroes')) m *= 0.75;
  if (SUMMONING.has(def.id) && inGroup(b, u, 'evilIncarnate')) m *= 0.75;
  return m;
}

/** Damage multiplier for data-driven abilities (engine/wild.ts castWild) and this pack's special strikes. */
export function cdAbilityBoost(b: Battle, u: Unit, def: AbilityDef): number {
  let m = 1;
  const s = def.wild;
  const sacred = SACRED.has(def.id) || !!s?.tags?.includes('sacred');
  if (sacred && wields(u, 'sacredWand')) m *= 1.25;
  if (u.team === 'player' && b.bonus === 'sacredMagicCDI' && (sacred || s?.dmg?.element === 'light')) m *= 1.25;
  if (u.team === 'player' && b.bonus === 'swordZapCorps' && SWORD_BEAMS.has(def.id)) m *= 1.25;
  if (s?.dmg?.stat === 'mag' && has(u, 'wandOfGamelonSkill')) m *= 1.1;
  return m;
}

// ───────────────────────── Items ─────────────────────────

const FOOD = /soup|food|meat|skewer|dinner|milk|pie|cake|apple|fish|mushroom|meal|curry|omelet|stew|roast|pumpkin|feast|bread|honey|egg/i;
export const isFood = (def?: ItemDef) => !!def && (def.kind === 'heal' || def.kind === 'fullHeal' || def.kind === 'special' || def.kind === 'sta') && FOOD.test(`${def.id} ${def.name}`);
/** How much more food restores for this unit (King Harkinian's command, Dinner at the Castle, Glutko). */
export function foodMult(b: Battle | undefined, u: Unit): number {
  let m = 1;
  if (b && u.team === 'player' && b.bonus === 'royalFeast') m *= 1.5;
  if (b && inGroup(b, u, 'dinnerAtTheCastle')) m *= 1.5;
  if (has(u, 'endlessAppetite')) m *= 1.5;
  return m;
}
export function cdAdjustItem<T extends ItemDef | undefined>(b: Battle | undefined, u: Unit, def: T): T {
  if (!def || def.kind !== 'heal' || !isFood(def)) return def;
  const m = foodMult(b, u);
  return m === 1 ? def : { ...def, power: Math.round(def.power * m) };
}

/** The pack's special items (Magic Lantern, Bell, Magic Cloak, Royal Dinner). Null: not one of them. */
export function useCdiItem(b: Battle, u: Unit, id: string): string | null {
  switch (id) {
    case 'magicLantern': {
      const found: string[] = [];
      for (const e of b.units) if (e.team !== u.team && e.hidden && unitDist(u, e) <= 6) { e.hidden = false; found.push(e.name); }
      for (const t of b.traps ?? []) if (t.hidden && footDist(u.x, u.y, u.size, t.x, t.y, 1) <= 6) t.hidden = false;
      return found.length ? `The Magic Lantern reveals: ${found.join(', ')}!` : 'The Magic Lantern shows nothing hidden nearby.';
    }
    case 'bellCDI': {
      let n = 0;
      for (const e of foesOf(b, u).filter((x) => unitDist(u, x) <= 4)) {
        const before = e.statuses.length + e.buffs.length;
        e.statuses = e.statuses.filter((x) => x.kind !== 'veiled');
        e.buffs = e.buffs.filter((x) => x.id !== 'cdiWard' && !x.barrier);
        e.hidden = false;
        if (has(e, 'darkIllusion') && !e.cdIllusionUsed) { e.cdIllusionUsed = true; n++; }
        if (e.statuses.length + e.buffs.length < before) n++;
      }
      return n ? `The bell rings out: ${n} concealment${n > 1 ? 's' : ''} broken.` : 'The bell rings. Nothing is hiding.';
    }
    case 'magicCloak': addStatus(u, 'veiled', 2); return `${u.name} vanishes under the Magic Cloak.`;
    case 'royalDinner': {
      const m = foodMult(b, u);
      const h = Math.min(u.stats.hp - u.hp, Math.ceil(u.stats.hp * 0.5 * m));
      u.hp += h;
      u.sta = Math.min(u.stats.sta, (u.sta ?? 0) + Math.ceil(u.stats.sta * 0.5 * m));
      return `${u.name} eats a Royal Dinner (+${h} HP and STA). "Dinner!"`;
    }
  }
  return null;
}

// ───────────────────────── Special abilities ─────────────────────────

const AIM = { ...CDI_AIM, ...DIC_AIM };
const SPECIAL = new Set(Object.keys(AIM));
export const isCdiAbility = (def: AbilityDef) => SPECIAL.has(def.id);
export const cdNeedsTile = (def: AbilityDef) => SPECIAL.has(def.id) && AIM[def.id].target === 'tile';
export const cdNeedsTarget = (def: AbilityDef) => SPECIAL.has(def.id) && (AIM[def.id].target === 'foe' || AIM[def.id].target === 'ally');

const free = (b: Battle, u: Unit, x: number, y: number) => inBounds(b, x, y) && anchorCost(b, u, x, y) < INF && footprint(x, y, u.size).every((q) => { const o = unitAt(b, q.x, q.y); return !o || o === u; });
const range = (def: AbilityDef, u: Unit): [number, number] => {
  const r = AIM[def.id].range ?? [1, 1];
  return def.id === 'heroicLeap' && wears(u, 'wings') ? [r[0], r[1] + 1] : r;
};
const bombSlot = (u: Unit) => u.pack.findIndex((p) => ITEMS[p.id]?.kind === 'bomb');
const mealSlot = (u: Unit) => u.pack.findIndex((p) => { const d = ITEMS[p.id]; return !!d && (d.kind === 'heal' || d.kind === 'fullHeal' || p.id === 'royalDinner'); });
const roomIn = (u: Unit) => u.pack.length < packSize(u);
const sizeOne = (a: Unit) => a.size === 1 && moveTypeOf(a) !== 'fixed' && !a.npc;

export function cdTargets(b: Battle, u: Unit, def: AbilityDef): Unit[] {
  const aim = AIM[def.id];
  const [lo, hi] = range(def, u);
  const inR = (x: Unit) => { const d = unitDist(u, x); return d >= lo && d <= hi; };
  if (aim.target === 'foe') {
    let list = foesOf(b, u).filter((e) => inR(e) && !e.hidden);
    if (def.id === 'thePitCDI' || def.id === 'swallowCDI') list = list.filter((e) => !divinePresence(e));
    if (def.id === 'thePitCDI') list = list.filter((e) => !e.isBoss && !e.isCommander && e.size < u.size && e.hp <= e.stats.hp / 2);
    if (def.id === 'swallowCDI') list = list.filter((e) => !e.isBoss && !e.isCommander && e.size === 1 && e.hp <= e.stats.hp / 3);
    if (def.id === 'acrobaticStrike') list = list.filter((e) => e.size === 1 && u.size === 1);
    return list;
  }
  let list = [u, ...alliesOf(b, u)].filter((a) => (a === u ? lo === 0 : inR(a)));
  switch (def.id) {
    case 'kingsCommand': list = list.filter((a) => a !== u && (a.moved || a.acted) && !a.npc && a.cdTemp === undefined); break;
    case 'ropeToss': list = list.filter((a) => a !== u && sizeOne(a) && !!freeSpot(b, a, u, 1)); break;
    case 'bombSale': case 'emergencySupplies': list = list.filter((a) => roomIn(a) && !a.npc); break;
    case 'heroicRescue': list = list.filter((a) => a !== u && !!freeSpot(b, u, a, 1)); break;
  }
  return list;
}

export function cdTiles(b: Battle, u: Unit, def: AbilityDef): Pos[] {
  const aim = AIM[def.id];
  const [lo, hi] = range(def, u);
  const inR = tilesInRange(b, u, Math.max(1, lo), hi, u.size);
  if (def.id === 'recklessChargeDiC') return inR.filter((p) => free(b, u, p.x, p.y) && foesOf(b, u).some((e) => !e.hidden && footDist(p.x, p.y, u.size, e.x, e.y, e.size) === 1));
  if (def.id === 'lampOilCDI') return inR.filter((p) => !['water', 'wall', 'lava'].includes(tileAt(b, p.x, p.y)!));
  if (aim.open) return inR.filter((p) => free(b, u, p.x, p.y));
  return inR;
}

export function cdUnusable(b: Battle, u: Unit, def: AbilityDef): string | null {
  if (!SPECIAL.has(def.id)) return null;
  const aim = AIM[def.id];
  if (aim.target === 'tile' && !cdTiles(b, u, def).length) return 'No space in range';
  if ((aim.target === 'foe' || aim.target === 'ally') && !cdTargets(b, u, def).length) return 'No target in range';
  switch (def.id) {
    case 'bombTossCDI': if (bombSlot(u) < 0) return 'No bombs in your pack'; break;
    case 'dinnerTime': if (mealSlot(u) < 0) return 'Nothing to eat in your pack'; break;
    case 'illusionCDI': if (!u.cdIllusionUsed) return 'Your illusion is still standing'; break;
    case 'evilJarRelease': if (!(b.cdi?.jar[u.uid] ?? []).length) return 'The Evil Jar is empty'; break;
    case 'boneSummoning': case 'monsterSummoning': if (summonsOf(b, u).length >= 3) return 'Too many summons on the field'; break;
    case 'carpetTransport': if (!alliesOf(b, u).some((a) => unitDist(u, a) <= 1 && sizeOne(a))) return 'No adjacent size-1 ally to carry'; break;
  }
  return null;
}

export interface CDOutcome {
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
function strike(b: Battle, u: Unit, def: AbilityDef, e: Unit, out: CDOutcome, o: { stat?: 'str' | 'mag'; base?: number; mult?: number; element?: Element; weapon?: boolean } = {}) {
  if (e.hp <= 0 || !b.units.includes(e)) return;
  const s = effectiveStats(u);
  const w = WEAPONS[u.weapons[0]];
  const es = effectiveStats(e);
  const magical = o.stat === 'mag';
  const mods = cdMods(b, u, u, e, true, w);
  let dmg = ((magical ? s.mag + mods.mag : s.str + mods.str) + (o.base ?? 0) + (o.weapon ? w?.might ?? 0 : 0) - (magical ? es.res : es.def)) * (o.mult ?? 1);
  dmg *= cdMultiplier(b, u, e, magical, o.weapon ? w : undefined, o.element ?? (o.weapon ? w?.element : undefined), true, unitDist(u, e)) * cdAbilityBoost(b, u, def);
  dmg = Math.max(1, Math.floor(dmg));
  if (e.buffs.some((x) => x.barrier)) dmg = 0;
  const os = cdOnStrike(b, u, e, dmg);
  dmg = os.dmg;
  if (os.line) out.lines.push(os.line);
  e.hp -= Math.min(dmg, e.hp);
  if (dmg > 0) e.lastHitBy = u.uid;
  const killed = e.hp <= 0;
  out.hits.push({ uid: e.uid, dmg, hp: e.hp, killed, statuses: [] });
  if (!killed && dmg > 0) out.lines.push(...cdAfterHit(b, u, e, dmg, o.weapon ? w : undefined));
  if (killed) {
    u.kills++;
    b.units = b.units.filter((x) => x !== e);
    if (!e.summoned) b.fallen.push(e);
    b.log.push(`${u.name} defeated ${e.name}.`);
    cdOnKill(b, u, e);
  }
}

const near = (b: Battle, u: Unit, p: Pos, r: number, size = 1) => foesOf(b, u).filter((e) => !e.hidden && footDist(e.x, e.y, e.size, p.x, p.y, size) <= r);
const healAmt = (b: Battle, out: CDOutcome, a: Unit, amt: number) => { const h = Math.min(a.stats.hp - a.hp, Math.ceil(amt)); if (h > 0) { a.hp += h; out.heals.push({ uid: a.uid, amount: h }); } void b; };
const give = (a: Unit, id: string) => { const it = ITEMS[id]; if (!it) return false; const s = a.pack.find((p) => p.id === id); if (s) s.uses += it.uses; else if (roomIn(a)) a.pack.push({ id, uses: it.uses }); else return false; return true; };

export function castCdi(b: Battle, u: Unit, def: AbilityDef, rng: RNG, target?: Unit, at?: Pos): CDOutcome | null {
  if (!isCdiAbility(def)) return null;
  const out: CDOutcome = { hits: [], heals: [], statuses: [], cleansed: [], buffed: [], lines: [], free: !!def.freeAction };
  const st = cdState(b);
  const dash = (p: Pos) => { out.warped = { from: { x: u.x, y: u.y }, to: { ...p } }; u.x = p.x; u.y = p.y; };
  switch (def.id) {
    // ── Link ──
    case 'bombTossCDI': {
      const i = bombSlot(u);
      const slot = u.pack[i];
      if (--slot.uses <= 0) u.pack.splice(i, 1);
      const foes = near(b, u, at!, 1);
      for (const e of foes) strike(b, u, def, e, out, { base: 6, element: 'fire' });
      out.lines.push(`${u.name} lobs a bomb!${foes.length ? ` ${foes.length} foe${foes.length > 1 ? 's' : ''} caught.` : ''}`);
      return out;
    }
    case 'heroicLeap': dash(at!); buff(u, 'cdiLeapt', 'Leapt', 1); out.lines.push(`${u.name} leaps clean over the obstacles!`); return out;
    case 'dinnerTime': {
      const i = mealSlot(u);
      const slot = u.pack[i];
      const it = ITEMS[slot.id];
      const m = 2 * foodMult(b, u);
      const amt = it.kind === 'fullHeal' ? u.stats.hp : slot.id === 'royalDinner' ? u.stats.hp * 0.5 * m : it.power * m;
      healAmt(b, out, u, amt);
      if (slot.id === 'royalDinner' || it.kind === 'fullHeal') u.sta = Math.min(u.stats.sta, (u.sta ?? 0) + Math.ceil(u.stats.sta * 0.5 * m));
      if (--slot.uses <= 0) u.pack.splice(i, 1);
      out.lines.push(`Dinner time! ${u.name} wolfs down the ${it.name} (double effect).`);
      return out;
    }
    // ── King Harkinian ──
    case 'dinnerFeast': {
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= 2)) {
        const m = foodMult(b, a);
        healAmt(b, out, a, a.stats.hp * 0.2 * m);
        a.sta = Math.min(a.stats.sta, (a.sta ?? 0) + Math.round(10 * m));
        out.buffed.push(a.uid);
      }
      out.lines.push('"Dinner!" The King\'s feast restores everyone nearby.');
      return out;
    }
    case 'kingsCommand': {
      const t = target!;
      t.moved = false; t.acted = false; t.movedDist = 0;
      out.buffed.push(t.uid);
      out.lines.push(`"${t.name}! Go!" The King's command sends ${t.name} back into action.`);
      return out;
    }
    // ── Morshu ──
    case 'lampOilCDI': {
      ignite(b, [at!]);
      for (const e of near(b, u, at!, 0)) { addStatus(e, 'burn', 2); out.statuses.push({ uid: e.uid, kind: 'burn' }); }
      out.lines.push(`${u.name} splashes lamp oil and lights it. "Lamp oil? It's yours, my friend."`);
      return out;
    }
    case 'ropeToss': {
      const t = target!;
      const spot = freeSpot(b, t, u, 1)!;
      t.x = spot.x; t.y = spot.y;
      out.buffed.push(t.uid);
      out.lines.push(`${u.name} throws a rope and hauls ${t.name} across.`);
      return out;
    }
    case 'bombSale': case 'emergencySupplies': {
      const t = target!;
      const ids = def.id === 'bombSale' ? ['bomb'] : t.pack.some((p) => p.id === 'lanternOil') || t.pack.some((p) => p.id === 'climbingRope') ? ['lanternOil', 'climbingRope'] : ['redPotion'];
      const got = ids.filter((id) => give(t, id));
      if (u.team === 'player') st.supplies += def.id === 'bombSale' ? 30 : 40;
      out.buffed.push(t.uid);
      out.lines.push(got.length ? `${u.name} hands ${t.name} ${got.map((id) => ITEMS[id].name).join(' and ')}. "You want it? It's yours, my friend."` : `${t.name}'s pack is full.`);
      return out;
    }
    // ── Gwonam ──
    case 'carpetTransport': {
      const rider = alliesOf(b, u).filter((a) => unitDist(u, a) <= 1 && sizeOne(a)).sort((x, y) => Number(x.acted) - Number(y.acted))[0];
      dash(at!);
      const spot = rider && freeSpot(b, rider, u, 2);
      if (rider && spot) { rider.x = spot.x; rider.y = spot.y; out.buffed.push(rider.uid); }
      out.lines.push(`${u.name}'s carpet sweeps across the field${rider && spot ? ` with ${rider.name} aboard` : ''}.`);
      return out;
    }
    // ── Goronu ──
    case 'boneSummoning': {
      const necro = wields(u, 'necro');
      let n = 0;
      for (let i = 0; i < (necro ? 2 : 1); i++) if (summon(b, u, 'stalfos', 3, necro ? 1.3 : 1)) n++;
      out.lines.push(n ? `${u.name} raises ${n === 1 ? 'a Stalfos' : `${n} Stalfos`} from the ground.` : 'The ground stays still.');
      return out;
    }
    case 'undeadRestoration': {
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= 3)) healAmt(b, out, a, a.stats.hp * (unitTags(a).includes('undead') ? 0.3 : 0.1));
      out.lines.push(`${u.name} pours grave-magic into the dead.`);
      return out;
    }
    // ── Glutko ──
    case 'swallowCDI': {
      const t = target!;
      t.hp = 0;
      u.kills++;
      b.units = b.units.filter((x) => x !== t);
      if (!t.summoned) b.fallen.push(t);
      out.hits.push({ uid: t.uid, dmg: 0, hp: 0, killed: true, statuses: [] });
      healAmt(b, out, u, u.stats.hp * 0.2);
      b.log.push(`${u.name} swallowed ${t.name}.`);
      out.lines.push(`${u.name} swallows ${t.name} whole!`);
      cdOnKill(b, u, t);
      return out;
    }
    case 'ravenousCharge': case 'armoredChargeCDI': {
      dash(at!);
      const foes = near(b, u, u, 1, u.size);
      for (const e of foes) { strike(b, u, def, e, out, { base: def.id === 'ravenousCharge' ? 3 : 4 }); if (def.id === 'armoredChargeCDI' && e.hp > 0) pushAway(b, e, u, 1); }
      out.lines.push(`${u.name}: ${def.name}!${foes.length ? ` ${foes.length} foe${foes.length > 1 ? 's' : ''} hit.` : ''}`);
      return out;
    }
    // ── Hectan ──
    case 'illusionCDI': u.cdIllusionUsed = false; out.buffed.push(u.uid); out.lines.push(`${u.name} splits into a shimmer of illusions.`); return out;
    case 'darkTeleportCDI': case 'sorcerersTeleport': dash(at!); out.lines.push(`${u.name} vanishes in a puff of smoke.`); return out;
    // ── Ganon ──
    case 'thePitCDI': {
      const t = target!;
      toPit(b, t);
      out.hits.push({ uid: t.uid, dmg: 0, hp: t.hp, killed: false, statuses: [] });
      out.lines.push(`"Into the Pit!" ${t.name} vanishes from the battle for 3 turns.`);
      return out;
    }
    // ── Duke Onkled ──
    case 'falseRetreat': dash(at!); buff(u, 'cdiFalseRetreat', 'False Retreat', 1); out.buffed.push(u.uid); out.lines.push(`${u.name} grovels and backs away. "Mercy!"`); return out;
    // ── The DiC Link ──
    case 'recklessChargeDiC': {
      dash(at!);
      const e = near(b, u, u, 1, u.size).sort((x, y) => x.hp - y.hp)[0];
      if (e) strike(b, u, def, e, out, { weapon: true, mult: 1.5 });
      buff(u, 'cdiReckless', 'Reckless', 2, { def: -4 });
      out.lines.push(`${u.name} charges in without a second thought!`);
      return out;
    }
    case 'heroicRescue': {
      const t = target!;
      const spot = freeSpot(b, u, t, 1)!;
      dash(spot);
      buff(t, 'cdiWard', 'Covered', 2);
      out.buffed.push(t.uid);
      out.lines.push(`${u.name} leaps to ${t.name}'s side. "I've got you!"`);
      return out;
    }
    // ── The DiC Zelda ──
    case 'acrobaticStrike': {
      const t = target!;
      const land = { x: 2 * t.x - u.x, y: 2 * t.y - u.y };
      if (free(b, u, land.x, land.y)) dash(land);
      strike(b, u, def, t, out, { base: 6 });
      out.lines.push(`${u.name} flips over ${t.name} and strikes!`);
      return out;
    }
    // ── Spryte ──
    case 'fairyDust': {
      const t = target!;
      const m = (wields(u, 'fairyHeal') ? 1.5 : 1) * (inGroup(b, u, 'fairyCompanions') ? 1.3 : 1) * (u.team === 'player' ? b.healMult : 1);
      healAmt(b, out, t, (Math.floor(effectiveStats(u).mag / 2) + 6) * m);
      out.lines.push(`${u.name} sprinkles fairy dust over ${t.name}.`);
      return out;
    }
    case 'protectiveSpark': {
      const host = b.units.find((a) => a !== u && a.team === u.team && sharesTile(a, u));
      const t = target === u && host ? host : target!;
      buff(t, 'cdiWard', 'Protective Spark', inGroup(b, u, 'fairyCompanions') ? 3 : 2);
      out.buffed.push(t.uid);
      out.lines.push(`A protective spark wraps around ${t.name}.`);
      return out;
    }
    // ── The DiC Ganon ──
    case 'monsterSummoning': {
      const id = rng.pick(['moblin', 'goriya', 'stalfos', 'octorok'].filter((x) => ENEMIES[x]));
      const c = id ? summon(b, u, id, 3) : undefined;
      out.lines.push(c ? `${u.name} summons a ${c.name}!` : 'Nothing answers the summons.');
      return out;
    }
    case 'evilJarRelease': {
      const id = st.jar[u.uid].shift()!;
      const c = summon(b, u, id, 99);
      if (c) c.hp = Math.ceil(c.stats.hp * 0.5); else st.jar[u.uid].unshift(id);
      out.lines.push(c ? `The Evil Jar spits out a ${c.name}!` : 'There\'s no room for it to come out.');
      return out;
    }
    // ── Sing ──
    case 'bardsMelody': {
      const n = 10 + (wields(u, 'music') ? 3 : 0);
      for (const a of [u, ...alliesOf(b, u)].filter((x) => unitDist(u, x) <= 2)) { a.sta = Math.min(a.stats.sta, (a.sta ?? 0) + n); out.buffed.push(a.uid); }
      out.lines.push(`${u.name} plays a gentle melody (+${n} STA).`);
      return out;
    }
  }
  return null;
}

/** Enemy AI: the villains aim their abilities. */
const ENEMY_CASTS = [...CDI_ENEMY_CASTS, ...DIC_ENEMY_CASTS];
export function cdEnemyCast<R>(b: Battle, u: Unit, usable: (d: AbilityDef) => boolean, cast: (id: string, target?: string, at?: Pos) => R | null, abilities: Record<string, AbilityDef>): R | null {
  if (u.team !== 'enemy' || !u.abilities.some((a) => ENEMY_CASTS.includes(a))) return null;
  const foes = foesOf(b, u).filter((e) => !e.hidden);
  for (const id of ENEMY_CASTS) {
    if (!u.abilities.includes(id)) continue;
    const def = abilities[id];
    if (!def || !usable(def)) continue;
    const s = def.wild;
    if (s) {
      if (s.target === 'foes' && foes.filter((e) => unitDist(u, e) <= (s.radius ?? 1)).length < 1) continue;
      if (s.target === 'self' && !foes.some((e) => unitDist(u, e) <= 4)) continue;
      if ((s.target === 'allies' || s.target === 'ally') && !foes.some((e) => unitDist(u, e) <= 3)) continue;
      if (s.target === 'foe') {
        const [lo, hi] = s.range ?? [1, 1];
        const t = foes.filter((e) => { const d = unitDist(u, e); return d >= lo && d <= hi; }).sort((x, y) => x.hp - y.hp)[0];
        if (!t) continue;
        const r = cast(id, t.uid);
        if (r) return r;
        continue;
      }
      if (s.target === 'ally') { const r = cast(id, u.uid); if (r) return r; continue; }
      const r = cast(id);
      if (r) return r;
      continue;
    }
    const aim = AIM[id];
    if (!aim) continue;
    if (aim.target === 'self' && !foes.some((e) => unitDist(u, e) <= 4)) continue;
    if (aim.target === 'foe') { const t = cdTargets(b, u, def).sort((x, y) => x.hp - y.hp)[0]; if (!t) continue; const r = cast(id, t.uid); if (r) return r; continue; }
    if (aim.target === 'tile') {
      const foe = [...foes].sort((x, y) => unitDist(u, x) - unitDist(u, y))[0];
      const t = foe && cdTiles(b, u, def).sort((p, q) => footDist(p.x, p.y, u.size, foe.x, foe.y, foe.size) - footDist(q.x, q.y, u.size, foe.x, foe.y, foe.size))[0];
      if (!t || footDist(t.x, t.y, u.size, foe.x, foe.y, foe.size) > 1) continue;
      const r = cast(id, undefined, t);
      if (r) return r;
      continue;
    }
    if (aim.target === 'ally') continue;
    const r = cast(id);
    if (r) return r;
  }
  return null;
}

/** Charges and states for the battle view's unit panel. */
export function cdStatus(b: Battle, u: Unit): string | null {
  const parts: string[] = [];
  if (has(u, 'livingArmor')) parts.push(u.cdArmorBroken ? 'Armour broken' : 'Living Armor (−30% physical)');
  if (has(u, 'darkIllusion')) parts.push(u.cdIllusionUsed ? 'Illusion spent' : 'Illusion ready');
  const jar = b.cdi?.jar[u.uid];
  if (jar?.length || has(u, 'evilJar')) parts.push(`Evil Jar ${jar?.length ?? 0}/3`);
  if (b.cdi?.pit.length && has(u, 'thePit')) parts.push(`The Pit: ${b.cdi.pit.map((e) => `${e.unit.name} (${e.turns})`).join(', ')}`);
  if (u.cdTemp !== undefined && u.cdTemp < 90) parts.push(`Summoned (${u.cdTemp + 1} turn${u.cdTemp ? 's' : ''} left)`);
  return parts.length ? parts.join(' · ') : null;
}
