import { describe, expect, it } from 'vitest';
import { planAction } from '../src/engine/ai';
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
