// The Tingle pack between battles: Tingle's loadouts and the commanders' bonuses, the special encounters (rare events in
// the existing campaigns: Uncle Rupee's Tower, the Balloon Trip of Love, Barkle's Treasure Hunt, Pinkle's Assistance,
// Tingle Island and the Lakeside Scarecrows), the trials they lead to, Tingle's learnable abilities, the battle treasury
// and the pack's Rupee and treasure bonuses, and the Tingle Statue collection at camp.

import { ABILITIES, GEAR, ITEMS, RACES, TEMPLATES, WEAPONS } from '../data/registry';
import { BALLOON_TRIO, ENCOUNTERS, ISLAND_WORKERS, TINGLE_DEFAULT_ART, TINGLE_LEARNABLE, TINGLE_LOADOUTS, TINGLE_STATUES } from '../content/tingle';
import { armyCap } from './army';
import { anchorCost, footprint, inBounds, unitAt } from './grid';
import type { RNG } from './rng';
import { INF } from './rules';
import { tgLive, tgState } from './tingle';
import { activeGear, makeEnemyFromTemplate, makeHero, prepareForBattle } from './units';
import type { Battle, CommanderDef, EventDef, MapNode, Run, Unit } from './types';

export interface TingleRunState {
  /** Tingle encounters met this run (event ids). */
  met: string[];
  /** The trial the army's next ordinary battle becomes: Uncle Rupee's fight, or the Balloon Trip escort. */
  trial?: 'boss' | 'escort';
  /** Tips bought (each adds a reward to the next treasure). */
  tips: number;
  /** The five Tingle Statues have paid out this run. */
  statuesPaid?: boolean;
}

declare module './types' {
  interface Run {
    /** The Tingle pack's run state. */
    tingle?: TingleRunState;
    /** Tingle's starting loadout (the Balloon Trip, the Island Crew); none: Rosy Rupeeland. */
    loadout?: string;
  }
}

export const tingleOf = (run: Run): TingleRunState => (run.tingle ??= { met: [], tips: 0 });
const avgLevel = (run: Run) => Math.max(1, Math.round(run.roster.reduce((s, u) => s + u.level, 0) / Math.max(1, run.roster.length)));
const inArmy = (run: Run, id: string) => run.roster.some((u) => u.templateId === id);
const owned = (run: Run) => new Set([...run.convoy, ...run.roster.flatMap((u) => [...u.weapons, ...Object.values(u.gear)])]);
const nameOf = (id: string) => ITEMS[id]?.name ?? WEAPONS[id]?.name ?? GEAR[id]?.name ?? TEMPLATES[id]?.name ?? id;

// ───────────────────────── Loadouts and commanders ─────────────────────────

/** Tingle's alternative loadouts: the same commander entry with another army and bonus. */
export function tingleLoadout<C extends CommanderDef>(cmd: C, loadout?: string): C {
  if (!loadout) return cmd;
  const alt = TINGLE_LOADOUTS.find((a) => a.heroId === cmd.heroId && a.loadout === loadout);
  return alt ? { ...cmd, ...alt } : cmd;
}

/** New campaign: the commanders' starting Rupees, Tingle's first abilities and his look. */
export function tingleStart(run: Run) {
  if (run.bonus === 'rosyRupeelandCmd') run.rupees += 1000;
  if (run.bonus === 'rupeeDemonCmd') run.rupees = Math.max(run.rupees, 2000);
  const t = run.roster.find((u) => u.isCommander && u.templateId === 'tingle');
  if (!t) return;
  for (const id of TINGLE_LEARNABLE.slice(0, 2)) if (!t.abilities.includes(id)) t.abilities.push(id);
  t.artPick = TINGLE_LOADOUTS.find((a) => a.loadout === run.loadout)?.art ?? TINGLE_DEFAULT_ART;
}

// ───────────────────────── Encounters ─────────────────────────

/** Event nodes: an encounter is rare (once per run each, and only some event nodes offer one). */
export function tingleEventAllowed(run: Run, e: EventDef, node: MapNode): boolean {
  if (!(e.id in ENCOUNTERS)) return true;
  const st = run.tingle;
  const seen = (run.eventsSeen ?? []).includes(e.id);
  if ((e.id === 'uncleRupeesTower' || e.id === 'balloonTripOfLove') && st?.trial) return false;
  const want = ENCOUNTERS[e.id];
  if (e.id !== 'uncleRupeesTower' && want.every((id) => inArmy(run, id))) return false;
  // The scarecrows come back once the song is learned.
  if (seen && !(e.id === 'lakesideScarecrows' && run.questItems?.includes('scarecrowsSong'))) return false;
  if (e.id === 'balloonTripOfLove' && want.some((id) => inArmy(run, id))) return false;
  // A stable roll per node (no draw from the run's RNG, so other events are unaffected).
  let h = 2166136261;
  for (const c of `${e.id}:${node.id}:${run.act}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h % 100 < (inArmy(run, 'tingle') ? 45 : 30);
}

function recruit(run: Run, id: string, rng: RNG): boolean {
  if (!TEMPLATES[id] || run.roster.length >= armyCap(run) || run.roster.some((u) => u.templateId === id || TEMPLATES[u.templateId ?? '']?.exclusiveWith?.includes(id))) return false;
  run.roster.push(makeHero(id, `p${run.uidCounter++}`, avgLevel(run), rng));
  if (!run.seenHeroes.includes(id)) run.seenHeroes.push(id);
  run.stats.recruits++;
  return true;
}

/** Tingle learns his next ability at each Tingle encounter he is present for. */
function teach(run: Run): string | null {
  const t = run.roster.find((u) => u.templateId === 'tingle');
  const id = t && TINGLE_LEARNABLE.find((a) => !t.abilities.includes(a));
  if (!t || !id) return null;
  t.abilities.push(id);
  return `Tingle learns ${ABILITIES[id]?.name ?? id}!`;
}

const CONSUMABLES = ['rupeeTonic', 'rupeeTonic', 'premiumRupeeTonic', 'strawBundle', 'tinScrap', 'dogTreat', 'redPotion', 'loveLetter'];
const TIER: Record<number, string> = { 2: 'rare', 3: 'epic', 4: 'legendary' };

/** Event effects (`kind: 'tingle'`). */
export function applyTingleEffect(run: Run, e: { op: string; id?: string; amount?: number }, rng: RNG): string | null {
  const st = tingleOf(run);
  const ev = (run as Run & { event?: { eventId?: string } }).event?.eventId;
  const lines: string[] = [];
  if (ev && !st.met.includes(ev)) { st.met.push(ev); const l = teach(run); if (l) lines.push(l); }
  const out = (s: string | null) => [s, ...lines].filter(Boolean).join(' ') || null;
  const convoy = (ids: string[]) => { for (const id of ids) run.convoy.push(id); return ids.map(nameOf).join(', '); };
  switch (e.op) {
    case 'donate': {
      const tier = e.amount ?? 1;
      if (tier <= 1) return out(`${convoy(rng.shuffle(CONSUMABLES.filter((id) => ITEMS[id])).slice(0, 2))} (to the convoy).`);
      const have = owned(run);
      const pool = [...Object.values(GEAR).filter((g) => g.rarity === TIER[tier] && !g.gd && g.slot !== 'mount' && !have.has(g.id)).map((g) => g.id),
        ...Object.values(WEAPONS).filter((w) => w.rarity === TIER[tier] && !w.gd && w.type !== 'natural' && w.type !== 'siege' && !have.has(w.id)).map((w) => w.id)];
      const id = pool.length ? rng.pick(pool) : undefined;
      if (!id) { run.rupees += 250 * tier; return out('The tower has nothing left of that kind: some of your Rupees come back.'); }
      return out(`${convoy([id])} (to the convoy).`);
    }
    case 'boss': st.trial = 'boss'; return out("Uncle Rupee's challenge: your next battle is against him.");
    case 'escort': st.trial = 'escort'; return out('The Balloon Trip: keep Kakashi, Buriki and Lion standing through your next battle.');
    case 'join': return out(recruit(run, e.id ?? '', rng) ? `${nameOf(e.id ?? '')} joins your army.` : `Your army is full: ${nameOf(e.id ?? '')} waves goodbye.`);
    case 'treasure': {
      const have = owned(run);
      const statue = rng.chance(30) ? rng.shuffle(TINGLE_STATUES.filter((id) => !have.has(id)))[0] : undefined;
      return out(`${convoy([...rng.shuffle(CONSUMABLES.filter((id) => ITEMS[id])).slice(0, 2), ...(statue ? [statue] : [])])} (to the convoy).`);
    }
    case 'stock': return out(`${convoy(rng.shuffle(CONSUMABLES.filter((id) => ITEMS[id])).slice(0, 3))} (to the convoy).`);
    case 'tip': st.tips++; return out('Your next treasure will hold something extra.');
    case 'worker': {
      const id = rng.shuffle(ISLAND_WORKERS.filter((w) => !inArmy(run, w)))[0];
      if (!id) return out('The workers are all with you already.');
      return out(recruit(run, id, rng) ? `${nameOf(id)} joins your army.` : `Your army is full: ${nameOf(id)} goes back to the crank.`);
    }
    case 'chart': {
      const have = owned(run);
      const statue = rng.shuffle(TINGLE_STATUES.filter((id) => !have.has(id)))[0];
      if (statue && rng.chance(55)) return out(`The chart leads to a ${convoy([statue])} (to the convoy).`);
      if (!have.has('islandTreasureChart')) return out(`${convoy(['islandTreasureChart'])} (to the convoy).`);
      run.rupees += 300;
      return out('The chart leads to a sunken chest: ₹300.');
    }
    case 'sellStatues': {
      const n = run.convoy.filter((id) => TINGLE_STATUES.includes(id) || id === 'tingleStatue').length;
      if (!n) return out('You have no statues in the convoy to sell.');
      run.convoy = run.convoy.filter((id) => !TINGLE_STATUES.includes(id) && id !== 'tingleStatue');
      run.rupees += 400 * n;
      return out(`${n} statue${n > 1 ? 's' : ''} sold: ₹${400 * n}.`);
    }
    case 'repair': {
      for (const u of run.roster) { u.wear = {}; if (RACES[u.race]?.tags?.includes('vessel')) u.hp = u.stats.hp; }
      return out('Every weapon is good as new, and the ships are patched up.');
    }
    case 'perform': {
      const player = run.roster.find((u) => u.weapons.some((w) => WEAPONS[w]?.type === 'instrument'));
      if (!player) return out('Nobody in your army can play an instrument. The musical scarecrow looks disappointed.');
      return out(recruit(run, 'bonooru', rng) ? `${player.name} plays; Bonooru joins your army, humming along.` : 'Your army is full: Bonooru hums goodbye.');
    }
    case 'learnSong': {
      if (!run.questItems?.includes('scarecrowsSong')) (run.questItems ??= []).push('scarecrowsSong');
      return out(`The Scarecrow's Song is yours (instrument players can call Pierre with it).${recruit(run, 'pierre', rng) ? ' Pierre joins your army.' : ''}`);
    }
  }
  return out(null);
}

// ───────────────────────── Battles ─────────────────────────

function spawn(b: Battle, id: string, level: number, team: 'player' | 'enemy', rng: RNG, uid: string): Unit | undefined {
  if (!TEMPLATES[id]) return undefined;
  const e = prepareForBattle(makeEnemyFromTemplate(id, level, uid, rng));
  e.isBoss = false;
  const xs = team === 'enemy' ? Array.from({ length: Math.ceil(b.width / 2) }, (_, i) => b.width - e.size - i) : Array.from({ length: 4 }, (_, i) => i);
  for (const x of xs) for (let dy = 0; dy < b.height; dy++) {
    const y = (Math.floor(b.height / 2) + (dy % 2 ? -1 : 1) * Math.ceil(dy / 2) + b.height) % b.height;
    if (x < 0 || y + e.size > b.height) continue;
    if (anchorCost(b, e, x, y) < INF && footprint(x, y, e.size).every((p) => inBounds(b, p.x, p.y) && !unitAt(b, p.x, p.y))) {
      Object.assign(e, { x, y, team });
      b.units.push(e);
      return e;
    }
  }
  return undefined;
}

/** Uncle Rupee in his tower: far below his own sheet, with lesser magic (he never kills a commander in one exchange). */
export function rupeeManifest(u: Unit) {
  for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.round(u.stats[k] * (k === 'mag' ? 0.4 : 0.45));
  u.stats.hp = u.hp = Math.round(u.stats.hp * 0.45);
  u.weapons = ['rupeeBolt'];
  u.abilities = ['rupeeBlast', 'goldenBarrier'];
  u.tgBoss = true;
  u.ai = 'guard';
}

/** Battle setup: the treasury, the Scarecrow's Song, and a pending trial. */
export function tingleBattleSetup(run: Run, b: Battle, rng: RNG) {
  const st = run.tingle;
  const song = run.questItems?.includes('scarecrowsSong');
  if (song) for (const u of b.units) if (u.team === 'player' && u.weapons.some((w) => WEAPONS[w]?.type === 'instrument') && !u.abilities.includes('scarecrowsSong')) u.abilities.push('scarecrowsSong');
  const trial = st?.trial && ['battle', 'elite', 'ambush', 'siege'].includes(b.nodeType) ? st.trial : undefined;
  if (!trial && !tgLive(b)) return;
  const g = tgState(b);
  g.treasury.player = run.rupees;
  if (!trial) return;
  const level = avgLevel(run);
  g.trial = trial;
  if (trial === 'boss') {
    const boss = spawn(b, 'uncleRupee', level + 1, 'enemy', rng, `tgB${b.uidCounter++}`);
    if (!boss) { g.trial = undefined; return; }
    rupeeManifest(boss);
    g.treasury.enemy = 3000;
    const extras = b.units.filter((u) => u.team === 'enemy' && u !== boss && !u.isBoss);
    for (const x of extras.slice(3)) b.units = b.units.filter((u) => u !== x);
    b.log.push('Uncle Rupee floats down from his cloud: "Paradise must be earned!"');
  } else {
    const trio = BALLOON_TRIO.map((id) => spawn(b, id, Math.max(1, level), 'player', rng, `tgE${b.uidCounter++}`)).filter((x): x is Unit => !!x);
    for (const u of trio) Object.assign(u, { npc: true, ai: 'guard', vip: false });
    g.escort = trio.map((u) => u.uid);
    b.log.push('The Balloon Trip of Love: keep Kakashi, Buriki and Lion standing!');
  }
}

/** After a battle: the treasury is settled, hired foes join, and a won trial recruits its units. */
export function tingleAfterBattle(run: Run, b: Battle, won: boolean, rng: RNG): string[] {
  const lines: string[] = [];
  const g = b.tingle;
  if (!g) return lines;
  const spent = g.spent.player ?? 0;
  if (spent) { run.rupees = Math.max(0, run.rupees - spent); lines.push(`Rupees spent in battle: ₹${spent}.`); }
  if (won) for (const uid of g.hired) {
    const u = b.units.find((x) => x.uid === uid && x.team === 'player');
    const id = u?.templateId ?? (u?.artId && TEMPLATES[u.artId] ? u.artId : undefined);
    if (!id || !TEMPLATES[id]) continue;
    if (TEMPLATES[id].generic || !inArmy(run, id)) { if (recruitAny(run, id, rng)) lines.push(`${u!.name} keeps the Rupees and joins your army.`); }
  }
  const st = run.tingle;
  if (!g.trial || !st) return lines;
  st.trial = undefined;
  if (g.trial === 'boss') {
    if (!won) { lines.push('Uncle Rupee floats back up to his cloud, laughing.'); return lines; }
    lines.push(recruit(run, 'uncleRupee', rng) ? 'Uncle Rupee is beaten: "Hoh! You\'ve earned paradise." He joins your army.' : 'Uncle Rupee is beaten, but your army is full: he leaves you his crown instead.');
    if (!inArmy(run, 'uncleRupee') && !owned(run).has('rupeeCrown')) run.convoy.push('rupeeCrown');
    return lines;
  }
  const escort = g.escort ?? [];
  const alive = escort.every((uid) => b.units.some((x) => x.uid === uid));
  if (!won || !alive) { lines.push('The Balloon Trip fails: the three wander off, frightened.'); return lines; }
  for (const id of BALLOON_TRIO) if (recruit(run, id, rng)) lines.push(`${nameOf(id)} joins your army.`);
  if (!lines.some((l) => l.includes('joins'))) lines.push('The Balloon Trip succeeds, but your army is full.');
  return lines;
}
function recruitAny(run: Run, id: string, rng: RNG): boolean {
  if (run.roster.length >= armyCap(run)) return false;
  run.roster.push(makeHero(id, `p${run.uidCounter++}`, avgLevel(run), rng));
  run.stats.recruits++;
  return true;
}

/** Battle Rupees: Uncle Rupee and Pinkle deployed, the commanders, the Rupee gear and the groups (finishBattle). */
export function tingleRupeeMult(run: Run, b: Battle): number {
  let m = 1;
  if (run.bonus === 'rupeeDemonCmd') m += 0.5;
  if (run.bonus === 'familyBusiness') m += 0.25;
  const army = [...b.units, ...b.fallen].filter((u) => u.team === 'player' && !u.npc);
  if (army.some((u) => u.skills.includes('rupeeDrivenExistence'))) m += 0.5;
  if (army.some((u) => u.skills.includes('rupeeAdvisor'))) m += 0.25;
  for (const u of army) for (const g of activeGear(u)) { if (g.tg?.includes('rupees15')) m += 0.15; if (g.tg?.includes('rupees20')) m += 0.2; }
  const groups = b.groupSupports ?? [];
  if (groups.includes('rosyRupeeland')) m += 0.3;
  if (groups.includes('rupeeMonopoly')) m += 0.5;
  if (groups.includes('tingleBrothers')) m += 0.25;
  return Math.min(2.5, m);
}

/** Treasure chests: Barkle's and Knuckle's noses, the groups, and the tips (one more reward each, up to 2). */
export function tingleExtraTreasure(run: Run): number {
  let n = 0;
  if (run.roster.some((u) => u.skills.includes('treasureSniffer') || u.skills.includes('islandExplorer'))) n++;
  if (['tingle', 'pinkle', 'barkle'].every((id) => inArmy(run, id)) || ['tingle', 'ankle', 'knuckle', 'davidJr'].every((id) => inArmy(run, id))) n++;
  const st = run.tingle;
  if (st?.tips) { st.tips--; n++; }
  return Math.min(2, n);
}
/** Merchant discount (%): Pinkle's Rupee Advisor. */
export const tingleMerchantDiscount = (run: Run) => (run.roster.some((u) => u.skills.includes('rupeeAdvisor')) ? 15 : 0);
/** Repair and forging costs: Pinkle and the Family Business. */
export const tingleRepairMult = (run: Run) => (run.roster.some((u) => u.skills.includes('rupeeAdvisor')) ? 0.85 : 1) * (run.bonus === 'familyBusiness' ? 0.85 : 1);

// ───────────────────────── The Tingle Statue collection (camp) ─────────────────────────

export interface TingleCampOption { key: string; label: string; desc: string; ok: boolean; pick?: (u: Unit) => boolean }

export function tingleCampOptions(run: Run, where: 'camp' | 'shop' | 'smith'): TingleCampOption[] {
  if (where !== 'camp') return [];
  const have = owned(run);
  const n = TINGLE_STATUES.filter((id) => have.has(id)).length;
  if (!n || run.tingle?.statuesPaid) return [];
  return [{ key: 'tingle:statues', label: `Present the five Tingle Statues (${n}/5)`, desc: 'All five in one run: ₹1,000 and a permanent +5 LCK for one unit you choose.', ok: n >= 5, pick: () => true }];
}

export function doTingleCamp(run: Run, key: string, uid?: string): string | null {
  const opt = tingleCampOptions(run, 'camp').find((o) => o.key === key);
  const u = uid ? run.roster.find((x) => x.uid === uid) : undefined;
  if (!opt || !opt.ok || !u) return null;
  tingleOf(run).statuesPaid = true;
  run.rupees += 1000;
  u.stats.lck += 5;
  return `Kooloo-Limpah! The five statues glow: ₹1,000, and ${u.name} gets +5 LCK for good.`;
}

/** Top-bar summary (null: nothing to show). */
export function tingleStatus(run: Run): string | null {
  const st = run.tingle;
  const parts: string[] = [];
  if (st?.trial) parts.push(st.trial === 'boss' ? "Next battle: Uncle Rupee's challenge" : 'Next battle: the Balloon Trip escort');
  if (st?.tips) parts.push(`${st.tips} treasure tip${st.tips > 1 ? 's' : ''}`);
  return parts.length ? parts.join(' · ') : null;
}
