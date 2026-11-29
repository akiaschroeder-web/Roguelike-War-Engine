import { describe, expect, it } from 'vitest';
import { planAction } from '../src/engine/ai';
import { WEAPONS } from '../src/data/registry';
import { makeHero, makeEnemyFromTemplate } from '../src/engine/units';
import { RNG } from '../src/engine/rng';
import type { Battle, Unit } from '../src/engine/types';

function field(): Battle {
  return { width: 12, height: 8, tiles: Array(96).fill('plain'), units: [], turn: 1, phase: 'player', world: 'hyruleField', objective: { type: 'rout' }, log: [], fallen: [], nodeType: 'battle', rngState: 1 } as unknown as Battle;
}
const put = (b: Battle, u: Unit, x: number, y: number, team: 'player' | 'enemy' = 'player') => { u.x = x; u.y = y; u.team = team; b.units.push(u); return u; };

describe('Micro AI', () => {
  it('a Micro unit with nothing to attack moves onto a normal-sized ally', () => {
    const b = field();
    const host = put(b, makeHero('hyruleSoldier', 'h', 3, new RNG(1)), 3, 3);
    const navi = put(b, makeHero('navi', 'n', 3, new RNG(2)), 1, 3);
    put(b, makeEnemyFromTemplate('octorok', 3, 'e', new RNG(3)), 11, 7, 'enemy');
    const plan = planAction(b, navi);
    expect(plan.dest).toEqual({ x: host.x, y: host.y });
  });
  it('a Micro unit already riding a host stays aboard', () => {
    const b = field();
    const host = put(b, makeHero('hyruleSoldier', 'h', 3, new RNG(1)), 3, 3);
    const navi = put(b, makeHero('navi', 'n', 3, new RNG(2)), 3, 3);
    navi.mcRide = { host: host.uid, dx: 0, dy: 0 };
    put(b, makeEnemyFromTemplate('octorok', 3, 'e', new RNG(3)), 11, 7, 'enemy');
    expect(planAction(b, navi).dest).toEqual({ x: 3, y: 3 });
  });
});

describe('AI self-preservation', () => {
  it("doesn't attack a foe whose counterattack will surely kill it", () => {
    const b = field();
    const weak = put(b, makeEnemyFromTemplate('bokoblin', 1, 'w', new RNG(1)), 4, 3, 'enemy');
    const brute = put(b, makeHero('hyruleSoldier', 'b', 20, new RNG(2)), 6, 3);
    weak.hp = 1; weak.stats.str = 30;
    brute.stats.str = 99; brute.stats.skl = 99; // its counter is a sure kill, but it can still be hurt
    const plan = planAction(b, weak);
    // Melee only, so any attack means taking the counter.
    expect(weak.weapons.every((w) => (WEAPONS[w]?.maxRange ?? 1) <= 1)).toBe(true);
    expect(plan.action).toBeNull();
  });
});
