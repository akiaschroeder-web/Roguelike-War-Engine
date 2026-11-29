// Scrap: dismantle spare convoy equipment at a camp or a blacksmith, then build new
// weapons, gear and items from it at the blacksmith's forge (its own list, separate
// from the Rupee forge offers).

import { GEAR, ITEMS, WEAPONS } from '../data/registry';
import { SHIP_PART_IDS } from '../content/phantom';
import { TRAIN_PART_IDS } from '../content/spirit';
import { armyOf } from './army';
import { RNG } from './rng';
import { RARITY_BY_REGION, type RunWithEvent } from './run';
import type { Rarity, Run } from './types';

declare module './types' {
  interface Army {
    /** Scrap from dismantled equipment (spent at the forge). */
    scrap?: number;
  }
}

const RARITY_SCRAP: Record<Rarity, number> = { common: 2, uncommon: 3, rare: 5, epic: 8, legendary: 12, mythic: 18 };
/** Building costs this many times what dismantling the same thing gives. */
export const BUILD_MULT = 3;

const PERSON_SLOTS = new Set<string>(['shield', 'head', 'body', 'hands', 'feet', 'accessory']);
const PROGRESS_GEAR = new Set<string>([...SHIP_PART_IDS, ...TRAIN_PART_IDS]);

/** Scrap gained by dismantling this id, or 0 if it can't be dismantled (unique, quest, permanent). */
export function scrapValue(id: string): number {
  const w = WEAPONS[id];
  if (w) return w.unique || w.type === 'natural' || w.type === 'instrument' ? 0 : RARITY_SCRAP[w.rarity];
  const g = GEAR[id];
  if (g) return g.unique || PROGRESS_GEAR.has(id) ? 0 : RARITY_SCRAP[g.rarity];
  const it = ITEMS[id];
  if (it) return it.kind === 'learn' || it.kind === 'special' ? 0 : Math.max(1, Math.ceil(RARITY_SCRAP[it.rarity] / 2));
  return 0;
}

export const scrapOf = (run: Run) => armyOf(run).scrap ?? 0;
export const buildCost = (id: string) => scrapValue(id) * BUILD_MULT;

/** Camps and blacksmiths are where equipment can be broken down. */
export function canDismantleHere(run: RunWithEvent): boolean {
  return run.event?.type === 'camp' || run.event?.type === 'blacksmith';
}

/** Dismantle convoy entry `i` (or `count` copies of the same id, starting from it). Returns the scrap gained. */
export function dismantle(run: RunWithEvent, i: number, count = 1): number {
  if (!canDismantleHere(run)) return 0;
  const id = run.convoy[i];
  const v = id ? scrapValue(id) : 0;
  if (!v) return 0;
  let n = 0;
  for (let k = run.convoy.length - 1; k >= 0 && n < count; k--) if (run.convoy[k] === id) { run.convoy.splice(k, 1); n++; }
  const a = armyOf(run);
  a.scrap = (a.scrap ?? 0) + v * n;
  return v * n;
}

type Smith = Extract<NonNullable<RunWithEvent['event']>, { type: 'blacksmith' }>;

/** The forge's scrap list for this visit: 3 weapons, 2 pieces of gear and 3 items of the region's rarities. */
export function scrapOffers(run: RunWithEvent): string[] {
  const ev = run.event as Smith | undefined;
  if (ev?.type !== 'blacksmith') return [];
  if (ev.scrapOffers) return ev.scrapOffers;
  const rng = new RNG(run.rngState);
  const rar = RARITY_BY_REGION[Math.min(run.act + 1, RARITY_BY_REGION.length) - 1];
  const pick = (ids: string[], n: number) => rng.shuffle(ids.filter((id) => scrapValue(id) > 0 && !ev.forgeOffers.includes(id))).slice(0, n);
  const ofRar = <T extends { id: string; rarity: Rarity }>(xs: T[]) => xs.filter((x) => rar.includes(x.rarity)).map((x) => x.id);
  ev.scrapOffers = [
    ...pick(ofRar(Object.values(WEAPONS)), 3),
    ...pick(ofRar(Object.values(GEAR).filter((g) => PERSON_SLOTS.has(g.slot))), 2),
    ...pick(ofRar(Object.values(ITEMS).filter((it) => it.kind !== 'tool')), 3),
  ];
  run.rngState = rng.state;
  return ev.scrapOffers;
}

/** Build a scrap offer; it goes to the convoy. */
export function buildFromScrap(run: RunWithEvent, id: string): boolean {
  const ev = run.event as Smith | undefined;
  if (ev?.type !== 'blacksmith' || !scrapOffers(run).includes(id) || ev.built?.includes(id)) return false;
  const cost = buildCost(id), a = armyOf(run);
  if ((a.scrap ?? 0) < cost) return false;
  a.scrap = (a.scrap ?? 0) - cost;
  (ev.built ??= []).push(id);
  run.convoy.push(id);
  return true;
}
