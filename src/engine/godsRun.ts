// The Gods and Goddesses between battles: the divine encounters (rare events in the existing campaigns), the divine
// trials they lead to (the army's next ordinary battle, against the deity's manifestation, on a field shaped by the
// deity), recruiting and permanently unlocking the deities, the Golden Realm, the Divine Blessings, the Horned
// Demon's Essence and his commander's camp facility (the Horned Statue).

import { GEAR, PERMANENT_ITEMS, TEMPLATES, WEAPONS } from '../data/registry';
import { ENCOUNTERS, GOLDEN } from '../content/gods';
import { armyCap } from './army';
import { anchorCost, footprint, inBounds, unitAt } from './grid';
import { gdState } from './gods';
import type { RNG } from './rng';
import { INF } from './rules';
import { makeEnemyFromTemplate, makeHero } from './units';
import type { Battle, EventDef, MapNode, PermanentItemDef, Run, Terrain, Unit } from './types';

export interface GodsRunState {
  /** Divine encounters met this run (event ids). */
  met: string[];
  /** The deity whose trial is the army's next ordinary battle (`golden` for the Golden Realm). */
  trial?: string;
  /** The Golden Realm: the goddess sought. */
  golden?: string;
  /** Deities recruited through their encounters this run (for the lifetime unlocks, engine/meta.ts via the UI). */
  unlocked: string[];
  /** Horned Statue actions taken at this camp. */
  campUsed: string[];
}

declare module './types' {
  interface Run {
    /** The Gods and Goddesses' run state. */
    gods?: GodsRunState;
  }
}

export const godsOf = (run: Run): GodsRunState => (run.gods ??= { met: [], unlocked: [], campUsed: [] });
const avgLevel = (run: Run) => Math.max(1, Math.round(run.roster.reduce((s, u) => s + u.level, 0) / Math.max(1, run.roster.length)));
const DEITY_NAME = (id: string) => TEMPLATES[id]?.name ?? id;
/** Deities a divine encounter can unlock for good (the Golden Goddesses only through the Golden Realm). */
const PERMANENT_ON_RECRUIT = new Set(['goddessOfTime', 'hornedDemon', 'gerudoGoddess']);
/** The deity's Blessing (a rare drop from its trial). */
const BLESSING_OF: Record<string, string> = { goddessDin: 'dinsBlessing', goddessNayru: 'nayrusBlessing', goddessFarore: 'faroresBlessing', goddessOfTime: 'blessingOfTime',
  hornedDemon: 'forbiddenBlessing', gerudoGoddess: 'blessingOfTheDesert', hylia: 'hyliasBlessing' };
/** The deity's own divine equipment (a trial's spoils: one armour piece, and very rarely the weapon). */
const GEAR_OF: Record<string, string[]> = {
  goddessDin: ['crownOfPower', 'vestmentsOfPower', 'gauntletsOfTheGoldenGoddesses'], goddessNayru: ['crownOfWisdom', 'vestmentsOfWisdom', 'divineHalo'],
  goddessFarore: ['crownOfCourage', 'vestmentsOfCourage', 'sandalsOfDivinity'], goddessOfTime: ['crownOfEternity', 'vestmentsOfEternity', 'eternalHourglass'],
  hornedDemon: ['crownOfTheHornedOne', 'hornedDemonsRobes', 'hornedStatueFragment'], gerudoGoddess: ['crownOfTheDesert', 'armorOfTheDesertColossus', 'sacredDesertJewel'],
  hylia: ['divineHalo', 'sandalsOfDivinity'],
};
const WEAPON_OF: Record<string, string> = { goddessDin: 'dinsGauntletsOfCreation', goddessNayru: 'nayrusScepterOfLaw', goddessFarore: 'faroresStaffOfLife',
  goddessOfTime: 'staffOfEternalTime', hornedDemon: 'hornedScepter', gerudoGoddess: 'scimitarsOfTheDesertGoddess' };
const DIVINE_WEAPONS = ['dinsGauntletsOfCreation', 'nayrusScepterOfLaw', 'faroresStaffOfLife', 'staffOfEternalTime', 'hornedScepter', 'scimitarsOfTheDesertGoddess'];

/** New campaign: the Horned Demon's command starts with 20 Essence. */
export function godsStart(run: Run) {
  if (run.bonus !== 'forbiddenBargain') return;
  for (const u of run.roster) if (u.skills.includes('bargainOfEssence')) u.gdEssence = (u.gdEssence ?? 0) + 20;
}

/** Event nodes: a divine encounter is rare (about one event node in four, once per run each); the Golden Realm opens after three. */
export function godsEventAllowed(run: Run, e: EventDef, node: MapNode): boolean {
  const st = run.gods;
  const seen = run.eventsSeen ?? [];
  if (e.id === 'goldenRealm') return seen.filter((id) => id in ENCOUNTERS).length >= 3 && !seen.includes('goldenRealm') && !st?.trial;
  if (!(e.id in ENCOUNTERS)) return true;
  if (seen.includes(e.id) || st?.trial) return false;
  const deity = ENCOUNTERS[e.id];
  if (run.roster.some((u) => u.templateId === deity)) return false;
  // A stable roll per node (no draw from the run's RNG, so other events are unaffected).
  let h = 2166136261;
  for (const c of `${e.id}:${node.id}:${run.act}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h % 100 < 25;
}

/** Event effects (`kind: 'gods'`). */
export function applyGodsEffect(run: Run, e: { op: string; id?: string }, rng: RNG): string | null {
  const st = godsOf(run);
  const ev = (run as Run & { event?: { eventId?: string } }).event?.eventId;
  if (ev && !st.met.includes(ev)) st.met.push(ev);
  switch (e.op) {
    case 'trial': st.trial = e.id; return `Divine trial: your next battle is against ${DEITY_NAME(e.id ?? '')}.`;
    case 'golden': st.trial = 'golden'; st.golden = e.id; return 'The Golden Realm: your next battle is against Din, Nayru and Farore at once.';
    case 'join': return recruit(run, e.id ?? '', rng) ? `${DEITY_NAME(e.id ?? '')} joins your army.` : 'Your army is full: the deity waits for another day.';
    case 'bless': if (PERMANENT_ITEMS[e.id ?? '']) { run.convoy.push(e.id!); return `${PERMANENT_ITEMS[e.id!].name} (to the convoy).`; } return null;
  }
  return null;
}

function recruit(run: Run, id: string, rng: RNG): boolean {
  if (!TEMPLATES[id] || run.roster.length >= armyCap(run) || run.roster.some((u) => u.templateId === id)) return false;
  const u = makeHero(id, `p${run.uidCounter++}`, avgLevel(run), rng);
  if (id === 'hornedDemon') u.gdEssence = 10;
  run.roster.push(u);
  if (!run.seenHeroes.includes(id)) run.seenHeroes.push(id);
  run.stats.recruits++;
  const st = godsOf(run);
  if (PERMANENT_ON_RECRUIT.has(id) && !st.unlocked.includes(id)) st.unlocked.push(id);
  return true;
}

// ───────────────────────── Divine trials ─────────────────────────

/** A deity's manifestation in its trial: far below the deity's own sheet (an army meets it in its second or third
 *  region), and its divine weapon and abilities deal only part of their damage, so it never kills a commander in one
 *  exchange (tests: the one-shot probe), and it never counterattacks: a trial tests the army, it doesn't punish it. The
 *  Golden Realm's three goddesses are weaker still: they fight together. */
export function manifest(u: Unit, golden = false) {
  const f = golden ? 0.42 : 0.5;
  for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.round(u.stats[k] * f);
  u.stats.hp = u.hp = Math.round(u.stats.hp * (golden ? 0.3 : 0.35));
  u.stats.mov = Math.min(u.stats.mov, 6);
  // The Goddess of the Sand's scimitars strike twice (and twice again when she is faster), and Din's fire burns the
  // forest-folk twice over: smaller shares.
  const base = MANIFEST_DMG * ({ gerudoGoddess: 0.5, goddessDin: 0.55 } as Record<string, number>)[u.templateId ?? ''] || MANIFEST_DMG;
  u.gdManifest = golden ? base * 0.8 : base;
}
export const MANIFEST_DMG = 0.12;
/** The field each trial is fought on. */
const TRIAL_TILES: Record<string, { tile: Terrain; n: number }[]> = {
  goddessDin: [{ tile: 'lava', n: 8 }, { tile: 'mountain', n: 4 }],
  goddessNayru: [{ tile: 'divineGround', n: 6 }],
  goddessFarore: [{ tile: 'gloom', n: 6 }, { tile: 'sacredGrove', n: 4 }],
  goddessOfTime: [{ tile: 'unstableRift', n: 6 }, { tile: 'stasisField', n: 2 }],
  hornedDemon: [{ tile: 'essenceWell', n: 3 }],
  gerudoGoddess: [{ tile: 'sacredSand', n: 10 }],
  hylia: [{ tile: 'divineGround', n: 4 }, { tile: 'goldenSanctuary', n: 2 }, { tile: 'divineBarrier', n: 3 }],
  golden: [{ tile: 'goldenSanctuary', n: 3 }, { tile: 'divineGround', n: 6 }],
};

function spawnDeity(b: Battle, id: string, level: number, rng: RNG): Unit | undefined {
  if (!TEMPLATES[id]) return undefined;
  const e = makeEnemyFromTemplate(id, level, `gdT${b.uidCounter++}`, rng);
  // Like a region boss, the deity holds its ground and lets the army come to it.
  e.ai = 'guard';
  e.isBoss = false;
  // As far to the enemy side as there is room.
  for (let x = b.width - e.size; x >= Math.floor(b.width / 2); x--) for (let dy = 0; dy < b.height; dy++) {
    const y = (Math.floor(b.height / 2) + (dy % 2 ? -1 : 1) * Math.ceil(dy / 2) + b.height) % b.height;
    if (y + e.size > b.height) continue;
    if (anchorCost(b, e, x, y) < INF && footprint(x, y, e.size).every((p) => inBounds(b, p.x, p.y) && !unitAt(b, p.x, p.y))) {
      Object.assign(e, { x, y, team: 'enemy' });
      b.units.push(e);
      return e;
    }
  }
  return undefined;
}

/** Battle setup: a pending divine trial turns the army's next ordinary battle into it. */
export function godsBattleSetup(run: Run, b: Battle, rng: RNG) {
  const st = run.gods;
  if (!st?.trial || !['battle', 'elite', 'ambush', 'siege'].includes(b.nodeType)) return;
  const who = st.trial === 'golden' ? GOLDEN : [st.trial];
  const level = Math.max(1, avgLevel(run));
  const spawned = who.map((id) => spawnDeity(b, id, level, rng)).filter((x): x is Unit => !!x);
  for (const g of spawned) manifest(g, st.trial === 'golden');
  if (!spawned.length) return;
  // The rest of the enemy force thins out: the trial is about the deity.
  const extras = b.units.filter((u) => u.team === 'enemy' && !spawned.includes(u) && !u.isBoss);
  for (const x of extras.slice(st.trial === 'golden' ? 1 : 3)) b.units = b.units.filter((u) => u !== x);
  const g = gdState(b);
  g.used.push(`trial:${st.trial}`);
  for (const { tile, n } of TRIAL_TILES[st.trial] ?? []) {
    const open = b.tiles.map((t, k) => (t === 'plain' && !unitAt(b, k % b.width, Math.floor(k / b.width)) && k % b.width > 2 ? k : -1)).filter((k) => k >= 0);
    for (let i = 0; i < Math.min(n, open.length); i++) {
      const k = open.splice(rng.int(0, open.length - 1), 1)[0];
      b.tiles[k] = tile;
      if (tile === 'sacredSand') g.sand[k] = 'enemy';
    }
  }
  // Nayru's laws bind both sides in her sanctuary.
  if (st.trial === 'goddessNayru') g.laws.push({ team: 'enemy', laws: ['protection'], until: 3 });
  b.log.push(st.trial === 'golden' ? 'The Golden Realm: Din, Nayru and Farore descend together!' : `A divine trial: ${spawned[0].name} manifests on the battlefield!`);
}

/** After a battle: a won trial recruits its deity (and may leave a Blessing or a divine weapon). */
export function godsAfterBattle(run: Run, b: Battle, won: boolean, rng: RNG): string[] {
  const st = run.gods;
  const lines: string[] = [];
  const mark = b.gods?.used.find((x) => x.startsWith('trial:'));
  if (!st || !mark) return lines;
  const trial = mark.slice(6);
  st.trial = undefined;
  if (!won) { lines.push('The trial is failed. The deity withdraws.'); return lines; }
  if (trial === 'golden') {
    st.met.push('goldenRealm');
    const id = st.golden ?? GOLDEN[0];
    if (recruit(run, id, rng)) lines.push(`${DEITY_NAME(id)} chooses to walk with you.`);
    if (!st.unlocked.includes(id)) st.unlocked.push(id);
    lines.push(`${DEITY_NAME(id)} is permanently unlocked: she can command her own army in future campaigns.`);
    const owned = new Set([...run.convoy, ...run.roster.flatMap((u) => [...u.weapons, ...Object.values(u.gear)])]);
    const w = rng.shuffle(DIVINE_WEAPONS.filter((x) => !owned.has(x) && WEAPONS[x]))[0];
    if (w) { run.convoy.push(w); lines.push(`An exclusive divine weapon: ${WEAPONS[w].name} (to the convoy).`); }
    run.convoy.push('goldenBlessing');
    lines.push('The Golden Blessing (to the convoy).');
    return lines;
  }
  if (recruit(run, trial, rng)) {
    lines.push(`Trial passed: ${DEITY_NAME(trial)} joins your army.`);
    if (PERMANENT_ON_RECRUIT.has(trial)) lines.push(`${DEITY_NAME(trial)} is permanently unlocked: they can command their own army in future campaigns.`);
  } else lines.push(`Trial passed, but your army has no room: ${DEITY_NAME(trial)} leaves a gift instead.`);
  const blessing = BLESSING_OF[trial];
  if (blessing && rng.int(0, 99) < 35) { run.convoy.push(blessing); lines.push(`${PERMANENT_ITEMS[blessing]?.name ?? blessing} (to the convoy).`); }
  const owned = new Set([...run.convoy, ...run.roster.flatMap((u) => [...u.weapons, ...Object.values(u.gear)])]);
  const piece = rng.shuffle((GEAR_OF[trial] ?? []).filter((id) => GEAR[id] && !owned.has(id)))[0];
  if (piece) { run.convoy.push(piece); lines.push(`Divine spoils: ${GEAR[piece].name} (to the convoy).`); }
  const w = WEAPON_OF[trial];
  if (w && !owned.has(w) && rng.int(0, 99) < 10) { run.convoy.push(w); lines.push(`An extremely rare gift: ${WEAPONS[w].name} (to the convoy).`); }
  return lines;
}

// ───────────────────────── Divine Blessings ─────────────────────────

/** The Blessings' extra stats, and the Forbidden Blessing's trade. Returns false for ordinary permanent items. */
export function useBlessing(u: Unit, item: PermanentItemDef): void {
  for (const [k, v] of Object.entries(item.extra ?? {})) {
    (u.stats as unknown as Record<string, number>)[k] += v ?? 0;
    if (k === 'hp') u.hp += v ?? 0;
  }
  if (item.special === 'forbidden') {
    const keys = ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const;
    const best = keys.reduce((a, k) => (u.stats[k] > u.stats[a] ? k : a), 'str' as (typeof keys)[number]);
    const worst = keys.reduce((a, k) => (u.stats[k] < u.stats[a] ? k : a), 'str' as (typeof keys)[number]);
    u.stats[best] += 8;
    u.stats[worst] = Math.max(1, u.stats[worst] - 4);
  }
}

// ───────────────────────── The Horned Statue (camp facility) ─────────────────────────

export interface GodsCampOption {
  key: string;
  facility: string;
  label: string;
  desc: string;
  ok: boolean;
  /** Pick a unit first (the stat exchanges). */
  pick?: (u: Unit) => boolean;
}

export const GODS_FACILITIES: Record<string, { name: string; icon: string }> = { hornedStatue: { name: 'The Horned Statue', icon: '🗿' } };

const holder = (run: Run) => run.roster.find((u) => u.skills.includes('bargainOfEssence'));
export const essenceOf = (run: Run) => holder(run)?.gdEssence ?? 0;

export function godsCampOptions(run: Run, where: 'camp' | 'shop' | 'smith'): GodsCampOption[] {
  if (run.bonus !== 'forbiddenBargain' || where !== 'camp' || !holder(run)) return [];
  const ess = essenceOf(run);
  const st = godsOf(run);
  return [
    { key: 'gods:life', facility: 'hornedStatue', label: 'Exchange of Life (5 Essence)', desc: 'Permanently trade 5 of a unit\'s max STA for 5 max HP.', ok: ess >= 5, pick: (u) => u.stats.sta >= 10 },
    { key: 'gods:endurance', facility: 'hornedStatue', label: 'Exchange of Endurance (5 Essence)', desc: 'Permanently trade 5 of a unit\'s max HP for 5 max STA.', ok: ess >= 5, pick: (u) => u.stats.hp >= 15 },
    { key: 'gods:wisdom', facility: 'hornedStatue', label: 'Forbidden Wisdom (5 Essence)', desc: 'Permanently trade 5 of a unit\'s max HP for 5 max MP.', ok: ess >= 5, pick: (u) => u.stats.hp >= 15 },
    { key: 'gods:swap', facility: 'hornedStatue', label: 'Strength for Speed, forever (12 Essence)', desc: 'Permanently swap a unit\'s STR and SPD.', ok: ess >= 12, pick: () => true },
    { key: 'gods:price', facility: 'hornedStatue', label: 'Everything Has a Price (50 Essence, once per camp)', desc: 'Permanently move up to 30 points of a unit\'s stats from their weakest into their strongest.', ok: ess >= 50 && !st.campUsed.includes('price'), pick: () => true },
    { key: 'gods:buy', facility: 'hornedStatue', label: 'Sell your Rupees: ₹300 for 10 Essence', desc: '"Everything has a price. Even Essence."', ok: run.rupees >= 300 },
    { key: 'gods:vitality', facility: 'hornedStatue', label: 'Sell your army\'s vitality: everyone −10% HP for 10 Essence', desc: 'HP, STA and MP into Essence. Nobody drops below 1 HP.', ok: !st.campUsed.includes('vitality') },
  ];
}

export function doGodsCamp(run: Run, key: string, uid?: string, reshape?: (u: Unit) => string): string | null {
  const h = holder(run);
  const opt = godsCampOptions(run, 'camp').find((o) => o.key === key);
  if (!h || !opt || !opt.ok) return null;
  const st = godsOf(run);
  const t = uid ? run.roster.find((x) => x.uid === uid) : undefined;
  if (opt.pick && (!t || !opt.pick(t))) return null;
  const pay = (n: number) => { h.gdEssence = Math.max(0, (h.gdEssence ?? 0) - n); };
  switch (key) {
    case 'gods:life': pay(5); t!.stats.sta -= 5; t!.stats.hp += 5; t!.hp += 5; return `${t!.name}: −5 max STA, +5 max HP.`;
    case 'gods:endurance': pay(5); t!.stats.hp -= 5; t!.hp = Math.max(1, Math.min(t!.hp, t!.stats.hp)); t!.stats.sta += 5; return `${t!.name}: −5 max HP, +5 max STA.`;
    case 'gods:wisdom': pay(5); t!.stats.hp -= 5; t!.hp = Math.max(1, Math.min(t!.hp, t!.stats.hp)); t!.stats.mp += 5; return `${t!.name}: −5 max HP, +5 max MP.`;
    case 'gods:swap': { pay(12); const s = t!.stats; [s.str, s.spd] = [s.spd, s.str]; return `${t!.name}: STR and SPD swapped (${s.str} / ${s.spd}).`; }
    case 'gods:price': pay(50); st.campUsed.push('price'); return `${t!.name}: ${reshape ? reshape(t!) : ''}`;
    case 'gods:buy': run.rupees -= 300; h.gdEssence = (h.gdEssence ?? 0) + 10; return 'The statue takes your Rupees: +10 Essence.';
    case 'gods:vitality':
      for (const u of run.roster) u.hp = Math.max(1, u.hp - Math.ceil(u.stats.hp * 0.1));
      h.gdEssence = (h.gdEssence ?? 0) + 10; st.campUsed.push('vitality');
      return 'Your army feels a little emptier: +10 Essence.';
  }
  return null;
}

/** New camp: facility uses reset. */
export function godsCampVisit(run: Run) {
  if (run.gods) run.gods.campUsed = [];
}

/** Top-bar summary (null: nothing to show). */
export function godsStatus(run: Run): string | null {
  const st = run.gods;
  const parts: string[] = [];
  if (st?.trial) parts.push(`Divine trial ahead: ${st.trial === 'golden' ? 'the Golden Realm' : DEITY_NAME(st.trial)}`);
  if (holder(run)) parts.push(`Essence ${essenceOf(run)}`);
  return parts.length ? parts.join(' · ') : null;
}
