// The Hyrule Warriors & Cadence of Hyrule campaign: a short route through one region of each game — the Valley of
// Seers (Cia), Hyrule Field of the Calamity (Astor and Harbinger Ganon), Ancient Hyrule (the Forbidden Construct),
// the Hyrule of Cadence (Octavo and the NecroDancer) — and Ganon's Castle (Warriors Ganon). Each boss brings the next
// heroes of its game into the army, and is recruited itself. No campaign-wide systems: the rest is the existing
// region generation, recruitment and events.

import { BOSSES, ENEMIES, TEMPLATES, WEAPONS, GEAR } from '../data/registry';
import { ANCIENT_SAGES, HW_ESCORTS, HW_ROUTE, HW_ROUTE_BOSSES } from '../content/warriors';
import { armyCap } from './army';
import { canWield } from './combat';
import { anchorCost, footprint, tilesInRange, unitAt } from './grid';
import type { RNG } from './rng';
import { INF } from './rules';
import { activeGear, makeEnemy, makeHero } from './units';
import { hwState } from './warriors';
import type { Battle, BossDef, MapNode, Run, Unit } from './types';

export interface WarriorsRunState {
  /** Route bosses beaten (and `region:<id>` markers). */
  beaten: string[];
  /** Warriors Ganon is beaten: the route is done. */
  done?: boolean;
}

declare module './types' {
  interface Run {
    /** The Hyrule Warriors & Cadence of Hyrule campaign state. */
    warriors?: WarriorsRunState;
  }
}

export const warriorsOf = (run: Run): WarriorsRunState => (run.warriors ??= { beaten: [] });
const avgLevel = (run: Run) => Math.max(1, Math.round(run.roster.reduce((s, u) => s + u.level, 0) / Math.max(1, run.roster.length)));
const inArmy = (run: Run, id: string) => run.roster.some((u) => u.templateId === id);
const owns = (run: Run, id: string) => run.convoy.includes(id) || run.roster.some((u) => u.weapons.includes(id) || Object.values(u.gear).includes(id));

export const warriorsStartRegion = (): string => HW_ROUTE[0];
export const inWarriorsRoute = (run: Run) => run.campaign === 'warriors' && HW_ROUTE.includes(run.region) && !warriorsOf(run).done;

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

/** New campaign. */
export function warriorsStart(run: Run, rng: RNG) {
  warriorsOf(run);
  void rng;
}

/** The fixed boss of a route region. */
export function warriorsBossFor(run: Run, node: MapNode): BossDef | null {
  if (run.campaign !== 'warriors' || node.type !== 'boss') return null;
  const list = (HW_ROUTE_BOSSES[node.world] ?? []).filter((id) => BOSSES[id]);
  return list.length ? BOSSES[list[0]] : null;
}

function spawnNear(b: Battle, id: string, near: Unit, level: number, rng: RNG): Unit | undefined {
  const a = ENEMIES[id] ?? BOSSES[id];
  if (!a) return undefined;
  const e = makeEnemy(a, b.world, level, `hw${b.uidCounter++}`, rng);
  e.isBoss = false;
  for (let d = 1; d <= 8; d++) {
    const spot = tilesInRange(b, near, d, d, near.size).find((p) => anchorCost(b, e, p.x, p.y) < INF && footprint(p.x, p.y, e.size).every((f) => !unitAt(b, f.x, f.y)));
    if (spot) { Object.assign(e, { x: spot.x, y: spot.y, team: 'enemy', ai: 'aggressive' }); b.units.push(e); return e; }
  }
  return undefined;
}

/** Battle setup: the route bosses' escorts; the first boss fights below full strength. */
export function warriorsBattleSetup(run: Run, b: Battle, rng: RNG) {
  if (run.campaign !== 'warriors') return;
  hwState(b);
  if (b.nodeType !== 'boss') return;
  const main = b.units.find((u) => u.isBoss && u.team === 'enemy');
  if (!main) return;
  const i = HW_ROUTE.indexOf(b.world);
  // The Valley of Seers is the campaign's first region: Cia (and Wizzro) fight below full strength; Astor and Harbinger
  // Ganon, the second, a little below.
  const soften = (u: Unit, f: number) => { for (const k of ['str', 'mag', 'skl', 'spd', 'def', 'res'] as const) u.stats[k] = Math.round(u.stats[k] * f); u.stats.hp = u.hp = Math.round(u.stats.hp * f); };
  if (i === 0) soften(main, 0.75);
  if (i === 1) soften(main, 0.9);
  for (const id of HW_ESCORTS[main.bossId ?? ''] ?? []) {
    const e = spawnNear(b, id, main, Math.max(1, main.level - (i === 0 ? 2 : 1)), rng);
    if (e && i === 0) soften(e, 0.6);
    if (e && i === 1) soften(e, 0.85);
  }
}

/** After a battle: Frederick's robes, Linkle's compass, and the route's recruits. */
export function warriorsAfterBattle(run: Run, b: Battle, won: boolean, rng: RNG): string[] {
  const lines: string[] = [];
  if (!won) return lines;
  const fought = [...b.units, ...b.fallen, ...(b.withdrawn ?? [])].filter((u) => u.team === 'player');
  let extra = 0;
  if (fought.some((u) => activeGear(u).some((g) => g.hw?.includes('merchant')))) extra += Math.round(b.rewardRupees * 0.25);
  if (fought.some((u) => activeGear(u).some((g) => g.hw?.includes('compass')))) extra += Math.round(b.rewardRupees * 0.1);
  if (extra) { run.rupees += extra; lines.push(`Merchant's sense: ₹${extra} more.`); }
  if (run.campaign === 'warriors') lines.push(...routeRewards(run, b, rng));
  return lines;
}

const STONES: Record<string, string> = { raphica: 'secretStoneWind', agraston: 'secretStoneFire', qia: 'secretStoneWater', ardi: 'secretStoneLightning' };

function routeRewards(run: Run, b: Battle, rng: RNG): string[] {
  const lines: string[] = [];
  if (b.nodeType !== 'boss') return lines;
  const st = warriorsOf(run);
  const region = b.world;
  const list = HW_ROUTE_BOSSES[region] ?? [];
  for (const u of b.fallen) if (u.team === 'enemy' && list.includes(u.bossId ?? '') && !st.beaten.includes(u.bossId!)) st.beaten.push(u.bossId!);
  const key = `region:${region}`;
  if (st.beaten.includes(key)) return lines;
  st.beaten.push(key);
  switch (region) {
    case 'valleyOfSeersHW':
      recruitOnce(run, 'lana', rng, lines, 'Lana runs out of the Temple of the Seers: "You beat her! I mean — you stopped her. She\'s… part of me, you know." She joins.');
      recruitOnce(run, 'cia', rng, lines, 'Cia lowers her scepter. "Then show me the hero is worth all of this." She joins.');
      give(run, 'spiritTome', lines, 'The Spirit Tome, from Cia\'s library.');
      break;
    case 'hyruleFieldAoC':
      recruitOnce(run, 'terrako', rng, lines, 'A tiny white Guardian rolls up to your commander and beeps, very firmly. Terrako joins.');
      recruitOnce(run, 'astor', rng, lines, 'Astor\'s orb goes dark. "The prophecy… was wrong?" He follows, to see what comes instead.');
      give(run, 'terrakosGear', lines, 'Terrako\'s Gear of the Protector, polished and ready.');
      break;
    case 'ancientHyruleAoI': {
      recruitOnce(run, 'knightConstruct', rng, lines, 'The Knight Construct sheathes its sword of light and kneels: it will serve.');
      recruitOnce(run, 'calamo', rng, lines, 'Calamo pops out of a bush. "Yahaha! You found me — and the knight! Can I come?"');
      recruitOnce(run, 'forbiddenConstruct', rng, lines, 'The Forbidden Construct\'s flames die down to embers. It follows the Knight Construct, a step behind.');
      const sage = rng.shuffle(ANCIENT_SAGES.filter((id) => !inArmy(run, id)))[0];
      if (sage && recruitOnce(run, sage, rng, lines, `${TEMPLATES[sage].name}, ${TEMPLATES[sage].title}, joins you from the Imprisoning War.`) && GEAR[STONES[sage]]) give(run, STONES[sage], lines, `${TEMPLATES[sage].name} brings the ${GEAR[STONES[sage]].name}.`);
      break;
    }
    case 'hyruleCoH': {
      recruitOnce(run, 'cadence', rng, lines, 'Cadence lands on the downbeat, shovel first. "Okay — whose dungeon is this?"');
      const pal = ['yves', 'frederick', 'octavo'].find((id) => !inArmy(run, id));
      if (pal) recruitOnce(run, pal, rng, lines, `${TEMPLATES[pal].name} falls into step with the army.`);
      recruitOnce(run, 'necrodancer', rng, lines, 'The NecroDancer\'s baton snaps. Without his music he is just a tired old man with red eyes. He follows, humming.');
      break;
    }
    case 'ganonsCastleHW':
      st.done = true;
      recruitOnce(run, 'ganonWarriors', rng, lines, 'The beast that was Ganon sinks to its knees. What is left of it follows the army out of the ruins.');
      lines.push('Ganon\'s Castle falls. The four wars are over — for now.');
      break;
  }
  return lines;
}

/** Region choices after a boss: the next region on the route. Empty: the ordinary choice of regions. */
export function warriorsRegionOptions(run: Run, rng: RNG): string[] {
  const st = warriorsOf(run);
  const i = HW_ROUTE.indexOf(run.region);
  if (i < 0) return [];
  if (st.done || i === HW_ROUTE.length - 1) return rng.shuffle(HW_ROUTE.filter((x) => x !== run.region)).slice(0, 3);
  return [HW_ROUTE[i + 1]];
}

/** Top-bar summary. */
export function warriorsStatus(run: Run): { line: string; region: number } {
  const st = warriorsOf(run);
  const done = HW_ROUTE.filter((r) => st.beaten.includes(`region:${r}`)).length;
  return { line: st.done ? 'Route complete' : `Route ${done}/${HW_ROUTE.length}`, region: done };
}
