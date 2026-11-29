import { describe, expect, it } from 'vitest';
import { newRun, type RunWithEvent } from '../src/engine/run';
import { armyOf } from '../src/engine/army';
import { buildCost, buildFromScrap, dismantle, scrapOf, scrapOffers, scrapValue } from '../src/engine/scrap';
import { WEAPONS } from '../src/data/registry';

describe('scrap', () => {
  it('dismantles convoy spares only at a camp or blacksmith, and builds from the forge list', () => {
    const run = newRun(11, 'heroOfHyrule') as RunWithEvent;
    const common = Object.values(WEAPONS).find((w) => !w.unique && w.rarity === 'common' && w.type === 'sword')!;
    run.convoy.push(common.id, common.id, common.id);
    run.event = undefined;
    expect(dismantle(run, run.convoy.length - 1)).toBe(0);
    run.event = { type: 'camp' };
    const v = scrapValue(common.id);
    expect(v).toBeGreaterThan(0);
    expect(dismantle(run, run.convoy.length - 1, 2)).toBe(v * 2);
    expect(run.convoy.filter((id) => id === common.id)).toHaveLength(1);
    expect(scrapOf(run)).toBe(v * 2);
    run.event = { type: 'blacksmith', forgeOffers: [], sold: [] };
    const offers = scrapOffers(run);
    expect(offers.length).toBeGreaterThan(5);
    expect(scrapOffers(run)).toEqual(offers);
    const id = offers[0];
    armyOf(run).scrap = buildCost(id) - 1;
    expect(buildFromScrap(run, id)).toBe(false);
    armyOf(run).scrap = buildCost(id);
    const before = run.convoy.length;
    expect(buildFromScrap(run, id)).toBe(true);
    expect(run.convoy.length).toBe(before + 1);
    expect(scrapOf(run)).toBe(0);
    expect(buildFromScrap(run, id)).toBe(false);
  });
  it('unique weapons cannot be dismantled', () => {
    const u = Object.values(WEAPONS).find((w) => w.unique)!;
    expect(scrapValue(u.id)).toBe(0);
  });
});
