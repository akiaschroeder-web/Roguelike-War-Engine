// The CD-i campaign: a nine-region route through the three Philips CD-i games — Koridai and the Faces of Evil (Goronu,
// Glutko, Militron), Gamelon and Dodomai Palace (Duke Onkled), Tolemac and the Shrine of Strength (Omfak) — to Ganon's
// Lair, where Ganon and Hectan wait. Each boss brings that game's heroes into the army and is recruited itself. The
// DiC series has no campaign of its own: its Ganon holds Gamelon and its units turn up in the route's events and
// recruitment. Camp facility: Morshu's Shop. Celestial Signs from Tolemac's shrines weaken Ganon.

import { BOSSES, ENEMIES, GEAR, ITEMS, TEMPLATES, WEAPONS } from '../data/registry';
import { CDI_ESCORTS, CDI_ROUTE, CDI_ROUTE_BOSSES, TOLEMAC } from '../content/cdi';
import { armyCap } from './army';
import { canWield } from './combat';
import { anchorCost, footprint, tilesInRange, unitAt } from './grid';
import type { RNG } from './rng';
import { INF } from './rules';
import { activeGroups } from './supports';
import { activeGear, makeEnemy, makeHero } from './units';
import { cdBattleSupplies, cdState } from './cdi';
import type { Battle, BossDef, MapNode, Rarity, Run, Unit } from './types';

export interface CdiRunState {
  /** Route bosses beaten (and `region:<id>` markers). */
  beaten: string[];
  /** Ganon's Lair has fallen: the route is done. */
  done?: boolean;
  /** Morshu's Shop actions already taken at this camp. */
  campUsed: string[];
}

declare module './types' {
  interface Run {
    /** The CD-i campaign state. */
    cdi?: CdiRunState;
  }
}

export const cdiOf = (run: Run): CdiRunState => (run.cdi ??= { beaten: [], campUsed: [] });
const avgLevel = (run: Run) => Math.max(1, Math.round(run.roster.reduce((s, u) => s + u.level, 0) / Math.max(1, run.roster.length)));
const owns = (run: Run, id: string) => run.convoy.includes(id) || run.roster.some((u) => u.weapons.includes(id) || Object.values(u.gear).includes(id));
const inArmy = (run: Run, id: string) => run.roster.some((u) => u.templateId === id);
/** Celestial Signs collected (quest items). */
export const celestialSigns = (run: Run) => (run.questItems ?? []).filter((q) => /^celestialSign\d$/.test(q)).length;

export const cdiStartRegion = (): string => CDI_ROUTE[0];
export const inCdiRoute = (run: Run) => run.campaign === 'cdi' && CDI_ROUTE.includes(run.region) && !cdiOf(run).done;

function recruitOnce(run: Run, id: string, rng: RNG, lines: string[], why: string): boolean {
  if (!TEMPLATES[id] || run.roster.length >= armyCap(run) || run.roster.some((u) => u.templateId === id || TEMPLATES[u.templateId ?? '']?.exclusiveWith?.includes(id))) return false;
  run.roster.push(makeHero(id, `p${run.uidCounter++}`, avgLevel(run), rng));
  if (!run.seenHeroes.includes(id)) run.seenHeroes.push(id);
  run.stats.recruits++;
  lines.push(why);
  return true;
}
function give(run: Run, id: string, lines: string[], why: string) {
  if (owns(run, id)) return;
  const w = WEAPONS[id];
  const u = w ? run.roster.find((x) => canWield(x, w) && x.weapons.length < 5) : undefined;
  if (u) u.weapons.push(id); else run.convoy.push(id);
  lines.push(why);
}

/** New campaign (Morshu's command: +₹500). */
export function cdiStart(run: Run, rng: RNG) {
  const st = cdiOf(run);
  run.questItems ??= [];
  if (run.bonus === 'rupeesOnlyCmd' && !st.beaten.includes('start')) { run.rupees += 500; st.beaten.push('start'); }
  void rng;
}

/** The fixed boss of a route region. */
export function cdiBossFor(run: Run, node: MapNode): BossDef | null {
  if (run.campaign !== 'cdi' || node.type !== 'boss') return null;
  const list = (CDI_ROUTE_BOSSES[node.world] ?? []).filter((id) => BOSSES[id]);
  return list.length ? BOSSES[list[0]] : null;
}

function spawnNear(b: Battle, id: string, near: Unit, level: number, rng: RNG): Unit | undefined {
  const a = ENEMIES[id] ?? BOSSES[id];
  if (!a) return undefined;
  const e = makeEnemy(a, b.world, level, `cd${b.uidCounter++}`, rng);
  e.isBoss = false;
  for (let d = 1; d <= 8; d++) {
    const spot = tilesInRange(b, near, d, d, near.size).find((p) => anchorCost(b, e, p.x, p.y) < INF && footprint(p.x, p.y, e.size).every((f) => !unitAt(b, f.x, f.y)));
    if (spot) { Object.assign(e, { x: spot.x, y: spot.y, team: 'enemy', ai: 'aggressive' }); b.units.push(e); return e; }
  }
  return undefined;
}

const soften = (u: Unit, f: number) => { for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.round(u.stats[k] * f); u.stats.hp = u.hp = Math.round(u.stats.hp * f); };

/** Battle setup (any campaign): the Kings of Hyrule's Command Point. In the CD-i route: the bosses' escorts; the early
 *  bosses fight below full strength; with all seven Celestial Signs, Ganon is weakened. */
export function cdiBattleSetup(run: Run, b: Battle, rng: RNG) {
  const groups = b.groupSupports ?? activeGroups(b, 'player');
  if (groups.includes('kingsOfHyrule') && b.cp !== undefined) { b.cp++; b.cpMax = (b.cpMax ?? 0) + 1; }
  if (run.campaign !== 'cdi') return;
  cdState(b);
  if (b.nodeType !== 'boss') return;
  const main = b.units.find((u) => u.isBoss && u.team === 'enemy');
  if (!main) return;
  const i = CDI_ROUTE.indexOf(b.world);
  // Route bosses fight below full strength early on, and wherever a boss would otherwise kill a commander in one exchange.
  const f = [0.7, 0.8, 0.85, 0.9, 0.9, 1, 1, 0.9, 0.8][i] ?? 1;
  if (f < 1) soften(main, f);
  if (b.world === 'ganonsLairCDI' && celestialSigns(run) >= 7) { soften(main, 0.85); b.log.push('The seven Celestial Signs blaze: Ganon is weakened!'); }
  for (const id of CDI_ESCORTS[main.bossId ?? ''] ?? []) {
    const e = spawnNear(b, id, main, Math.max(1, main.level - (i <= 1 ? 2 : 1)), rng);
    if (e && f < 1) soften(e, Math.max(0.6, f - 0.1));
  }
}

/** After a battle: Morshu's Rupees, the merchant vest, the stock he handed out, Celestial Signs and the route's recruits. */
export function cdiAfterBattle(run: Run, b: Battle, won: boolean, rng: RNG): string[] {
  const lines: string[] = [];
  const owed = cdBattleSupplies(b);
  if (owed) { const paid = Math.min(run.rupees, owed); run.rupees -= paid; lines.push(`Morshu's merchant stock: ₹${paid}. "Mmmmm… thank you."`); }
  if (!won) return lines;
  const fought = [...b.units, ...b.fallen, ...(b.withdrawn ?? [])].filter((u) => u.team === 'player');
  let extra = 0;
  if (fought.some((u) => u.skills.includes('rupeesOnly'))) extra += Math.round(b.rewardRupees * 0.5);
  if (fought.some((u) => activeGear(u).some((g) => g.cd?.includes('merchant')))) extra += Math.round(b.rewardRupees * 0.2);
  if (extra) { run.rupees += extra; lines.push(`Rupees only: ₹${extra} more.`); }
  if (run.campaign === 'cdi') {
    // Tolemac's shrines: every victory there turns up the next Celestial Sign.
    const n = celestialSigns(run);
    if (TOLEMAC.includes(b.world) && n < 7) {
      (run.questItems ??= []).push(`celestialSign${n + 1}`);
      lines.push(`Celestial Sign ${n + 1}/7 found in the shrine.${n + 1 === 7 ? ' All seven! Ganon will be weakened in his Lair.' : ''}`);
    }
    lines.push(...routeRewards(run, b, rng));
  }
  return lines;
}

function routeRewards(run: Run, b: Battle, rng: RNG): string[] {
  const lines: string[] = [];
  if (b.nodeType !== 'boss') return lines;
  const st = cdiOf(run);
  const region = b.world;
  const list = CDI_ROUTE_BOSSES[region] ?? [];
  for (const u of b.fallen) if (u.team === 'enemy' && list.includes(u.bossId ?? '') && !st.beaten.includes(u.bossId!)) st.beaten.push(u.bossId!);
  const key = `region:${region}`;
  if (st.beaten.includes(key)) return lines;
  st.beaten.push(key);
  switch (region) {
    case 'koridaiCDI':
      recruitOnce(run, 'gwonam', rng, lines, 'Gwonam swoops down on his carpet: "The beast is slain, the island\'s free — well, part of it! Now follow me!" He joins.');
      recruitOnce(run, 'linkCDI', rng, lines, '"Gee, that was fun!" Link (CD-i) joins: it is not boring around here at all.');
      give(run, 'gwonamsMagicCarpet', lines, 'A spare magic carpet, from Gwonam\'s collection.');
      break;
    case 'goronuCDI':
      recruitOnce(run, 'goronu', rng, lines, 'Goronu\'s crown slips over one eye. "Very well. I serve the living now. For a while." He joins.');
      break;
    case 'glutkoCDI':
      recruitOnce(run, 'glutko', rng, lines, 'Glutko, full at last, rolls over and follows whoever has the most food. That is you.');
      break;
    case 'militronCDI':
      recruitOnce(run, 'militron', rng, lines, 'Militron\'s cracked armour clanks to attention. A warlord respects a stronger army. He joins.');
      give(run, 'powerSword', lines, 'The Power Sword, from Militron\'s armoury.');
      break;
    case 'gamelonCDI':
      recruitOnce(run, 'morshu', rng, lines, 'Morshu packs his stall onto his back. "Lamp oil, rope, bombs — you want them on the road? It\'s yours, my friend." He joins.');
      recruitOnce(run, 'ganonDiC', rng, lines, 'The DiC Ganon\'s jar cracks. "Bah! Fine. I\'ll be back — with you." He joins, grumbling.');
      if (!inArmy(run, 'linkDiC')) recruitOnce(run, 'linkDiC', rng, lines, '"Well, excuse me for saving the island!" Link (DiC) joins.');
      break;
    case 'dodomaiCDI':
      recruitOnce(run, 'kingHarkinian', rng, lines, 'King Harkinian walks out of the palace dungeon. "Hah! My boy! Squadala — we\'re off!" He joins.');
      recruitOnce(run, 'dukeOnkled', rng, lines, 'Duke Onkled throws himself at the King\'s feet. "I\'m sorry I failed you, my lord!" He is allowed to come along. Closely watched.');
      recruitOnce(run, 'impaCDI', rng, lines, 'Impa (CD-i) was waiting at the palace gate. Of course she was. She joins.');
      give(run, 'wandOfGamelon', lines, 'The Wand of Gamelon, recovered from the Duke\'s treasury.');
      break;
    case 'tolemacCDI':
      recruitOnce(run, 'zeldaCDI', rng, lines, 'Zelda (CD-i) lowers her wand. "Tolemac\'s first shrine is open. Six to go." She joins.');
      if (!inArmy(run, 'zeldaDiC')) recruitOnce(run, 'zeldaDiC', rng, lines, 'Zelda (DiC) drops in off a ledge. "You need an archer. I need a fight." She joins.');
      break;
    case 'shrineOfStrengthCDI':
      recruitOnce(run, 'omfak', rng, lines, 'Omfak bows his wolf\'s head. The shrine has chosen a new master, and he follows it.');
      break;
    case 'ganonsLairCDI':
      st.done = true;
      recruitOnce(run, 'ganonCDI', rng, lines, 'Ganon (CD-i) climbs out of his own Pit, beaten and laughing. "Ha ha ha… you\'ll need me again." He joins.');
      recruitOnce(run, 'hectan', rng, lines, 'Hectan — the real one — steps out from behind his last illusion. He joins.');
      lines.push('Ganon\'s Lair falls. Koridai, Gamelon and Tolemac are free.');
      break;
  }
  return lines;
}

/** Region choices after a boss: the next region on the route. Empty: the ordinary choice of regions. */
export function cdiRegionOptions(run: Run, rng: RNG): string[] {
  const st = cdiOf(run);
  const i = CDI_ROUTE.indexOf(run.region);
  if (i < 0) return [];
  if (st.done || i === CDI_ROUTE.length - 1) return rng.shuffle(CDI_ROUTE.filter((x) => x !== run.region)).slice(0, 3);
  return [CDI_ROUTE[i + 1]];
}

/** Top-bar summary. */
export function cdiStatus(run: Run): { line: string; region: number; signs: number } {
  const st = cdiOf(run);
  const done = CDI_ROUTE.filter((r) => st.beaten.includes(`region:${r}`)).length;
  return { line: st.done ? 'Route complete' : `Route ${done}/${CDI_ROUTE.length}`, region: done, signs: celestialSigns(run) };
}

/** Treasure: the Faces of Adventure find one more reward (all three in the army). */
export const cdiExtraTreasure = (run: Run) => (['linkCDI', 'gwonam', 'morshu'].every((t) => inArmy(run, t)) ? 1 : 0);

// ───────────────────────── Morshu's Shop (camp facility) ─────────────────────────

export interface CdiCampOption {
  key: string;
  facility: string;
  label: string;
  desc: string;
  ok: boolean;
  select?: { id: string; label: string }[];
}

export const CDI_FACILITIES: Record<string, { name: string; icon: string; where: ('camp' | 'shop' | 'smith')[] }> = {
  morshusShop: { name: "Morshu's Shop", icon: '🪔', where: ['camp', 'shop'] },
};

/** Morshu's stock: consumables, ammunition and exploration tools. */
const STOCK = ['lanternOil', 'climbingRope', 'bomb', 'redPotion', 'magicLantern', 'bellCDI', 'magicCloak', 'royalDinner', 'waterOfLife', 'sacredSignOfKoridai'];
const TRADE: Record<Rarity, number> = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, mythic: 6 };
/** Morshu's prices: Rupees only, no credit; his own discounts (Rupees Only, the Rupees Only group). */
export function morshuPrice(run: Run, id: string, n = 1): number {
  const base = (ITEMS[id]?.price ?? 100) * n;
  let d = 0;
  if (inArmy(run, 'morshu')) d += 10;
  if (['morshu', 'ravio', 'beedle'].every((t) => inArmy(run, t))) d += 15;
  // Bulk: three at once for the price of two and a half.
  const bulk = n >= 3 ? 1 / 1.2 : 1;
  return Math.max(10, Math.round(base * bulk * (1 - d / 100) / 5) * 5);
}
const tradeable = (run: Run) => [...new Set(run.convoy.filter((id) => (WEAPONS[id] && WEAPONS[id].type !== 'natural') || GEAR[id]))];
const nameOf = (id: string) => ITEMS[id]?.name ?? WEAPONS[id]?.name ?? GEAR[id]?.name ?? id;

export function cdiCampOptions(run: Run, where: 'camp' | 'shop' | 'smith'): CdiCampOption[] {
  if (run.campaign !== 'cdi') return [];
  const out: CdiCampOption[] = [];
  const add = (facility: string, o: Omit<CdiCampOption, 'facility'>) => { if (CDI_FACILITIES[facility].where.includes(where)) out.push({ facility, ...o }); };
  const st = cdiOf(run);
  const bundle = morshuPrice(run, 'lanternOil') + morshuPrice(run, 'climbingRope') + morshuPrice(run, 'bomb') - 20;
  add('morshusShop', { key: 'lampOilRopeBombs', label: `Lamp oil, rope, bombs — ₹${bundle}`, desc: '"You want it? It\'s yours, my friend." All three, ₹20 off (to the convoy).', ok: run.rupees >= bundle });
  add('morshusShop', { key: 'buyOne', label: 'Buy one item', desc: 'Consumables, ammunition and exploration tools (to the convoy). No credit.', ok: STOCK.some((id) => run.rupees >= morshuPrice(run, id)),
    select: STOCK.filter((id) => ITEMS[id]).map((id) => ({ id, label: `${run.rupees >= morshuPrice(run, id) ? '✔' : '✗'} ${nameOf(id)} — ₹${morshuPrice(run, id)}` })) });
  add('morshusShop', { key: 'buyBulk', label: 'Buy in bulk (×3)', desc: 'Three of one item for the price of two and a half.', ok: STOCK.some((id) => run.rupees >= morshuPrice(run, id, 3)),
    select: STOCK.filter((id) => ITEMS[id]).map((id) => ({ id, label: `${run.rupees >= morshuPrice(run, id, 3) ? '✔' : '✗'} ${nameOf(id)} ×3 — ₹${morshuPrice(run, id, 3)}` })) });
  const tr = tradeable(run);
  add('morshusShop', { key: 'trade', label: 'Trade unwanted equipment', desc: 'Swap a weapon or gear piece from the convoy for consumables (more for rarer pieces: 1–6). Once per visit.',
    ok: tr.length > 0 && !st.campUsed.includes('trade'),
    select: tr.map((id) => { const r = (WEAPONS[id] ?? GEAR[id]).rarity; return { id, label: `${nameOf(id)} (${r}) → ${TRADE[r]} item${TRADE[r] > 1 ? 's' : ''}` }; }) });
  return out;
}

export function doCdiCamp(run: Run, key: string, rng: RNG, uid?: string, arg?: string): string | null {
  void uid;
  const st = cdiOf(run);
  const opt = cdiCampOptions(run, 'camp').concat(cdiCampOptions(run, 'shop')).find((o) => o.key === key);
  if (!opt) return null;
  const credit = 'Sorry, Link. I can\'t give credit. Come back when you\'re a little — mmmmm — richer.';
  switch (key) {
    case 'lampOilRopeBombs': {
      const price = morshuPrice(run, 'lanternOil') + morshuPrice(run, 'climbingRope') + morshuPrice(run, 'bomb') - 20;
      if (run.rupees < price) return credit;
      run.rupees -= price;
      run.convoy.push('lanternOil', 'climbingRope', 'bomb');
      return 'Lamp oil, rope and bombs, to the convoy. "Mmmmm… thank you."';
    }
    case 'buyOne': case 'buyBulk': {
      const id = arg && STOCK.includes(arg) && ITEMS[arg] ? arg : undefined;
      if (!id) return null;
      const n = key === 'buyBulk' ? 3 : 1;
      const price = morshuPrice(run, id, n);
      if (run.rupees < price) return credit;
      run.rupees -= price;
      for (let i = 0; i < n; i++) run.convoy.push(id);
      return `${nameOf(id)}${n > 1 ? ` ×${n}` : ''}, to the convoy. "It's yours, my friend."`;
    }
    case 'trade': {
      const id = arg && run.convoy.includes(arg) ? arg : undefined;
      if (!id || st.campUsed.includes('trade')) return null;
      const r = (WEAPONS[id] ?? GEAR[id])?.rarity;
      if (!r) return null;
      run.convoy.splice(run.convoy.indexOf(id), 1);
      const got: string[] = [];
      for (let i = 0; i < TRADE[r]; i++) { const g = rng.pick(STOCK.filter((x) => ITEMS[x])); run.convoy.push(g); got.push(nameOf(g)); }
      st.campUsed.push('trade');
      return `Morshu takes the ${nameOf(id)} and hands over: ${got.join(', ')}. "Mmmmm."`;
    }
  }
  return null;
}

/** New camp: facility uses reset. */
export function cdiCampVisit(run: Run) {
  if (run.cdi) run.cdi.campUsed = [];
}
