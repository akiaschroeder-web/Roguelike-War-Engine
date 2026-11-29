import { describe, expect, it } from 'vitest';
import { ascendEx, canAscendEx, EX_COST, newRun, type RunWithEvent } from '../src/engine/run';
import { armyOf } from '../src/engine/army';
import { EX_MAX_LEVEL, gainXp, levelCap, MAX_LEVEL, rollLevelUp, XP_PER_LEVEL } from '../src/engine/units';
import { RNG } from '../src/engine/rng';

describe('EX units', () => {
  it('a level-30 unit ascends at camp and keeps levelling to 60', () => {
    const run = newRun(3, 'heroOfHyrule') as RunWithEvent;
    const u = run.roster[0];
    const rng = new RNG(1);
    while (u.level < MAX_LEVEL) rollLevelUp(u, rng);
    expect(gainXp(u, 500, rng)).toHaveLength(0);
    run.event = { type: 'camp' };
    run.rupees = EX_COST.rupees;
    armyOf(run).materials = EX_COST.materials;
    expect(canAscendEx(run, u)).toBe(true);
    const str = u.stats.str, g = u.growths.str;
    expect(ascendEx(run, u.uid)).toBe(true);
    expect(u.ex).toBe(true);
    expect(levelCap(u)).toBe(EX_MAX_LEVEL);
    expect(u.stats.str).toBe(str + 2);
    expect(u.growths.str).toBe(g + 10);
    expect(run.rupees).toBe(0);
    expect(ascendEx(run, u.uid)).toBe(false);
    expect(gainXp(u, XP_PER_LEVEL * 3, rng)).toHaveLength(3);
    expect(u.level).toBe(33);
    gainXp(u, XP_PER_LEVEL * 100, rng);
    expect(u.level).toBe(EX_MAX_LEVEL);
  });
  it('needs level 30, a camp and the cost', () => {
    const run = newRun(4, 'heroOfHyrule') as RunWithEvent;
    run.event = { type: 'camp' };
    run.rupees = 9999; armyOf(run).materials = 99;
    expect(canAscendEx(run, run.roster[0])).toBe(false);
  });
});
