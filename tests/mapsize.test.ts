import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/engine/mapgen';
import { RNG } from '../src/engine/rng';
import { WORLDS } from '../src/data/registry';

describe('map size', () => {
  it("a big army deepens its deploy zone instead of growing the map", () => {
    for (let s = 0; s < 20; s++) {
      const style = WORLDS.hyruleField.map;
      const m = generateMap(new RNG(s), 14, 9, style, Array(24).fill(1), Array(8).fill(1), 0);
      expect(m.width).toBe(14);
      expect(m.height).toBe(9);
      expect(m.playerSpawns.every((p) => p.x < 14 * 0.45)).toBe(true);
    }
  });
});
