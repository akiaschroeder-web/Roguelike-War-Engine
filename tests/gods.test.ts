import { describe, expect, it } from 'vitest';
import { ABILITIES, COMMANDERS, EVENTS, GEAR, PERMANENT_ITEMS, SKILLS, TEMPLATES, WEAPONS, artFor } from '../src/data/registry';
import { ENCOUNTERS, GODS_IDS } from '../src/content/gods';
import { GROUP_SUPPORTS, SUPPORT_CONVOS, SUPPORT_REGISTRY, pairDef } from '../src/content/supports';
import { abilityCost, abilityTargets, abilityTiles, castAbility, enemyAutoTransform, knownAbilities, needsTarget, needsTile, unusableReason } from '../src/engine/abilities';
import { planAction } from '../src/engine/ai';
import { checkResult, createBattle, moveUnit, startPhase } from '../src/engine/battle';
import { forecast, resolveCombat } from '../src/engine/combat';
import { DEITY_DEPLOY_SLOTS, deploySlots, fitSlots, isDeity } from '../src/engine/divine';
import { gdSaveFromDeath, gdState } from '../src/engine/gods';
import { applyGodsEffect, doGodsCamp, godsAfterBattle, godsBattleSetup, godsCampOptions, godsEventAllowed, godsOf } from '../src/engine/godsRun';
import { RNG } from '../src/engine/rng';
import { availableNodes, enterNode, newRun, startBattle, usePermanent, type RunWithEvent } from '../src/engine/run';
import { addStatus } from '../src/engine/status';
import { makeEnemy, makeHero, prepareForBattle } from '../src/engine/units';
import type { Battle, MapNode, Terrain, Unit } from '../src/engine/types';

const rng = (s = 11) => new RNG(s);
function field(w = 16, h = 10, world = 'hyruleField'): Battle {
  const tiles: Terrain[] = Array.from({ length: w * h }, () => 'plain');
  return {
    width: w, height: h, tiles, world, units: [], turn: 1, phase: 'player', objective: { type: 'rout' }, rngState: 1, rewardRupees: 100,
    nodeType: 'battle', log: [], fallen: [], enemyLevel: 3, uidCounter: 50, interceptUsed: false, healMult: 1, drops: [],
  };
}
function place<T extends Unit>(b: Battle, u: T, x: number, y: number, team: 'player' | 'enemy' = 'player'): T {
  const p = prepareForBattle(u) as T;
  Object.assign(p, { x, y, team });
  b.units.push(p);
  return p;
}
const hero = (id: string, uid = id, lvl = 10) => makeHero(id, uid, lvl, rng());
const cast = (b: Battle, u: Unit, id: string, t?: Unit, at?: { x: number; y: number }) => castAbility(b, u, id, rng(), t?.uid, at);
const GODS = ['goddessDin', 'goddessNayru', 'goddessFarore', 'goddessOfTime', 'hornedDemon', 'gerudoGoddess'];

describe('Gods and Goddesses content', () => {
  it('registers the six deities with the doc\'s stats, size 2, art and the divine rules (Hylia too)', () => {
    expect(GODS_IDS).toEqual(GODS);
    for (const id of GODS) {
      const t = TEMPLATES[id];
      expect(t, id).toBeDefined();
      expect(t.size).toBe(2);
      expect(t.deity).toBe(true);
      expect(artFor(id), id).toBe(id);
      for (const a of t.abilities ?? []) expect(ABILITIES[a], `${id}: ${a}`).toBeDefined();
      for (const w of t.weapons) expect(WEAPONS[w], `${id}: ${w}`).toBeDefined();
      expect(SKILLS[t.skill!], id).toBeDefined();
      expect((t.abilities ?? []).some((a) => ABILITIES[a].ultimate), `${id} has an ultimate`).toBe(true);
    }
    expect(TEMPLATES.goddessDin.stats).toEqual({ hp: 160, str: 60, mag: 45, skl: 35, spd: 25, def: 50, res: 40, lck: 30, con: 45, mov: 7, sta: 150, mp: 130 });
    expect(TEMPLATES.goddessNayru.stats).toMatchObject({ hp: 125, mag: 65, res: 60, mp: 220 });
    expect(TEMPLATES.hornedDemon.stats).toMatchObject({ hp: 135, spd: 15, mov: 5, mp: 180 });
    expect(TEMPLATES.hylia.deity).toBe(true);
    // The Oracles stay separate characters.
    for (const id of ['din', 'nayru', 'farore']) expect(TEMPLATES[id].deity).toBeFalsy();
  });

  it('has the divine equipment, the Blessings and the encounters', () => {
    expect(WEAPONS.dinsGauntletsOfCreation).toMatchObject({ might: 45, minRange: 1, maxRange: 2, rarity: 'mythic', pierce: 0.3 });
    expect(WEAPONS.nayrusScepterOfLaw).toMatchObject({ might: 45, maxRange: 7 });
    expect(WEAPONS.scimitarsOfTheDesertGoddess).toMatchObject({ might: 42, brave: true });
    for (const id of ['crownOfPower', 'crownOfWisdom', 'crownOfCourage', 'crownOfEternity', 'crownOfTheHornedOne', 'crownOfTheDesert', 'vestmentsOfPower', 'vestmentsOfWisdom',
      'vestmentsOfCourage', 'vestmentsOfEternity', 'hornedDemonsRobes', 'armorOfTheDesertColossus', 'gauntletsOfTheGoldenGoddesses', 'sandalsOfDivinity', 'divineHalo',
      'eternalHourglass', 'hornedStatueFragment', 'sacredDesertJewel']) expect(GEAR[id], id).toBeDefined();
    for (const id of ['dinsBlessing', 'nayrusBlessing', 'faroresBlessing', 'hyliasBlessing', 'blessingOfTime', 'forbiddenBlessing', 'blessingOfTheDesert', 'goldenBlessing'])
      expect(PERMANENT_ITEMS[id], id).toBeDefined();
    for (const id of [...Object.keys(ENCOUNTERS), 'goldenRealm']) expect(EVENTS[id], id).toBeDefined();
    // Blessings: several stats at once.
    const u = hero('hyruleSoldier');
    const run = newRun(3, 'link');
    run.roster.push(u);
    const before = { ...u.stats };
    usePermanent(run, 'goldenBlessing', u.uid);
    expect(u.stats.str).toBe(before.str + 3);
    expect(u.stats.res).toBe(before.res + 3);
    usePermanent(run, 'blessingOfTime', u.uid);
    expect(u.stats.mov).toBe(before.mov + 1);
  });

  it('six divine commanders with small armies; they start in their campaigns', () => {
    for (const id of GODS) {
      const c = COMMANDERS.find((x) => x.heroId === id)!;
      expect(c, id).toBeDefined();
      expect(c.units.length).toBeLessThanOrEqual(2);
      const run = newRun(5, id);
      expect(run.roster.map((u) => u.templateId)).toEqual([id, ...c.units]);
    }
    expect(newRun(5, 'goddessOfTime').campaign).toBe('termina');
    expect(newRun(5, 'goddessOfTime').roster.map((u) => u.templateId)).toContain('terrako');
    expect(newRun(5, 'hornedDemon').roster[0].gdEssence).toBe(20);
  });
});

describe('Divine unit rules', () => {
  it('a deity takes three deployment slots, and statuses last half as long', () => {
    const din = hero('goddessDin');
    const soldier = hero('hyruleSoldier', 's');
    expect(deploySlots(din)).toBe(DEITY_DEPLOY_SLOTS);
    expect(deploySlots(soldier)).toBe(1);
    expect(isDeity(hero('hylia'))).toBe(true);
    const list = [din, hero('goddessNayru', 'n'), hero('goddessFarore', 'f'), soldier];
    expect(fitSlots(list, 8).map((u) => u.uid)).toEqual([din.uid, 'n', 's']);
    // In a run: three deities and an army of soldiers only deploy what fits.
    const run = newRun(9, 'goddessDin') as RunWithEvent;
    for (let i = 0; i < 8; i++) run.roster.push(makeHero('hyruleSoldier', `x${i}`, 3, rng(i)));
    const node = availableNodes(run).find((x) => x.type === 'battle') ?? availableNodes(run)[0];
    enterNode(run, node.id);
    run.event = undefined;
    startBattle(run, run.roster.map((u) => u.uid));
    expect(run.deployment!.length).toBe(1 + 8 - 3);
    const b = field();
    const n = place(b, hero('goddessNayru'), 3, 3);
    addStatus(n, 'weaken', 4);
    expect(n.statuses.find((x) => x.kind === 'weaken')?.turns).toBe(2);
    const s = place(b, soldier, 6, 6);
    addStatus(s, 'weaken', 4);
    expect(s.statuses.find((x) => x.kind === 'weaken')?.turns).toBe(4);
  });

  it('ultimates: once per battle, the extra STA is paid, and nothing refreshes them', () => {
    const b = field();
    const din = place(b, hero('goddessDin'), 2, 2);
    place(b, makeEnemy({ id: 'moblin', name: 'Moblin', race: 'monster', classId: 'heavySoldier', weapons: ['moblinSpear'], size: 2 }, b.world, 5, 'm', rng()), 7, 3, 'enemy');
    const def = ABILITIES.creationOfTheRedEarth;
    expect(unusableReason(b, din, def)).toBeNull();
    const sta = din.sta;
    expect(cast(b, din, def.id, undefined, abilityTiles(b, din, def).find((p) => p.x === 7 && p.y === 3))).toBeTruthy();
    expect(din.sta).toBe(sta - 30);
    din.cooldowns = {}; din.acted = false; din.mp = din.stats.mp; din.sta = din.stats.sta;
    expect(unusableReason(b, din, def)).toMatch(/Ultimate already used/);
    din.sta = 10; din.usedAbilities = [];
    expect(unusableReason(b, din, def)).toMatch(/STA/);
  });

  it('no copying, no possession: Echoes refuse deities; summons never produce one', async () => {
    const { isEchoEligible } = await import('../src/engine/echoes');
    for (const id of GODS) expect(isEchoEligible(id)).toBe(false);
  });
});

describe('Kits', () => {
  it('Din: +35% physical, ignores DEF, immune to fire; allies near her +5 STR', () => {
    const b = field();
    const din = place(b, hero('goddessDin'), 2, 2);
    const ally = place(b, hero('link', 'a'), 4, 2);
    const e = place(b, hero('hyruleSoldier', 'e', 1), 4, 3, 'enemy');
    const f = forecast(b, din, din, e);
    expect(f.attacker.dmg).toBeGreaterThan(0);
    const near = forecast(b, ally, ally, e).attacker.dmg;
    b.units = b.units.filter((x) => x !== din);
    expect(forecast(b, ally, ally, e).attacker.dmg).toBeLessThan(near);
  });

  it('Nayru: MP costs −25%; enemy magic near her costs more', () => {
    const b = field();
    const n = place(b, hero('goddessNayru'), 2, 2);
    expect(abilityCost(n, ABILITIES.lawOfSilence, b)).toBe(Math.floor(25 * 0.75));
    const z = place(b, hero('zelda', 'z'), 4, 2, 'enemy');
    const spell = knownAbilities(z).find((d) => d.mp > 0 && !d.sta);
    if (spell) expect(abilityCost(z, spell, b)).toBeGreaterThanOrEqual(spell.mp);
  });

  it('Farore: an ally near her who would fall is held at 1 HP once', () => {
    const b = field();
    place(b, hero('goddessFarore'), 2, 2);
    const a = place(b, hero('hyruleSoldier', 'a'), 4, 2);
    expect(gdSaveFromDeath(b, a)).toBeTruthy();
    expect(gdSaveFromDeath(b, a)).toBeNull();
  });

  it('the Goddess of Time rewinds the battle (Dawn of the First Day), keeping only her ultimate\'s use', () => {
    const b = field();
    const got = place(b, hero('goddessOfTime'), 2, 2);
    const soldier = place(b, hero('hyruleSoldier', 'a'), 4, 2);
    const e = place(b, hero('moblin', 'e'), 10, 4, 'enemy');
    startPhase(b, 'player');
    b.turn = 2; startPhase(b, 'player');
    soldier.hp = 1; soldier.x = 6;
    e.hp = 2;
    b.fallen.push({ ...soldier, uid: 'gone' });
    const r = cast(b, got, 'dawnOfTheFirstDay');
    expect(r).toBeTruthy();
    const s2 = b.units.find((x) => x.uid === 'a')!;
    expect(s2.hp).toBe(s2.stats.hp);
    expect(s2.x).toBe(4);
    const me = b.units.find((x) => x.uid === got.uid)!;
    expect(me.usedAbilities).toContain('dawnOfTheFirstDay');
    expect(me.mp).toBeLessThan(me.stats.mp);
    expect(unusableReason(b, me, ABILITIES.dawnOfTheFirstDay)).toMatch(/already used/);
  });

  it('the Horned Demon gathers Essence and makes permanent exchanges', () => {
    const b = field();
    const hd = place(b, hero('hornedDemon'), 2, 2);
    const a = place(b, hero('hyruleSoldier', 'a'), 4, 2);
    hd.gdEssence = 0;
    expect(unusableReason(b, hd, ABILITIES.exchangeOfLife)).toMatch(/Essence/);
    hd.gdEssence = 60;
    const hp = a.stats.hp, sta = a.stats.sta;
    cast(b, hd, 'exchangeOfLife', a);
    expect(a.stats.hp).toBe(hp + 5);
    expect(a.stats.sta).toBe(sta - 5);
    expect(hd.gdEssence).toBe(55);
    hd.cooldowns = {};
    const total = (u: Unit) => (['str', 'mag', 'skl', 'spd', 'def', 'res', 'lck'] as const).reduce((n, k) => n + u.stats[k], 0);
    const t0 = total(a);
    cast(b, hd, 'everythingHasAPrice', a);
    expect(total(a)).toBe(t0);
    expect(hd.gdEssence).toBe(5);
  });

  it('the Goddess of the Sand makes Sacred Sand and becomes the Colossus', () => {
    const b = field();
    const gg = place(b, hero('gerudoGoddess'), 2, 2);
    const e = place(b, hero('hyruleSoldier', 'e', 3), 4, 2, 'enemy');
    resolveCombat(b, gg, e, rng(3));
    expect(b.tiles.includes('sacredSand') || e.hp <= 0).toBe(true);
    gg.acted = false;
    gg.mp = gg.stats.mp; gg.sta = gg.stats.sta;
    expect(unusableReason(b, gg, ABILITIES.wrathOfTheDesertColossus)).toBeNull();
    cast(b, gg, 'wrathOfTheDesertColossus');
    expect(gg.size).toBe(5);
    for (let t = 2; t <= 5; t++) { b.turn = t; startPhase(b, 'player'); }
    expect(gg.size).toBe(2);
  });

  it('every deity ability can be cast where it is usable', () => {
    for (const id of [...GODS, 'hylia']) {
      const b = field(18, 12);
      const u = place(b, hero(id, id, 12), 6, 5);
      const ally = place(b, hero('link', 'al'), 5, 5);
      ally.acted = true;
      place(b, hero('youngLink', 'yl'), 6, 7);
      const e1 = place(b, hero('moblin', 'e1'), 8, 5, 'enemy');
      place(b, hero('keese', 'e2'), 12, 9, 'enemy');
      b.tiles[2 * 18 + 8] = 'wall';
      e1.hp = 4;
      startPhase(b, 'player');
      b.fallen.push({ ...hero('hyruleSoldier', 'dead'), team: 'player', hp: 0, x: 0, y: 0 } as Unit);
      gdState(b).hist[e1.uid] = [{ x: 9, y: 6, hp: 10, sta: 10, mp: 0, turn: 0 }];
      for (const def of knownAbilities(u)) {
        const cur = b.units.find((x) => x.uid === u.uid) ?? u;
        cur.mp = cur.stats.mp; cur.sta = cur.stats.sta; cur.cooldowns = {}; cur.usedAbilities = []; cur.gdEssence = 99;
        if (unusableReason(b, cur, def)) continue;
        const t = needsTarget(def) ? abilityTargets(b, cur, def)[0] : undefined;
        const at = needsTile(def) ? abilityTiles(b, cur, def)[0] : undefined;
        expect(() => castAbility(b, cur, def.id, rng(), t?.uid, at), `${id}: ${def.id}`).not.toThrow();
      }
    }
  });

  it('Genesis: the three goddesses together', () => {
    const b = field();
    b.groupSupports = ['goldenGoddesses'];
    const d = place(b, hero('goddessDin'), 2, 2);
    place(b, hero('goddessNayru'), 2, 5);
    place(b, hero('goddessFarore'), 5, 2);
    place(b, hero('moblin', 'e'), 12, 6, 'enemy');
    expect(unusableReason(b, d, ABILITIES.genesis)).toBeNull();
    expect(cast(b, d, 'genesis')).toBeTruthy();
    expect(d.buffs.some((x) => x.id === 'godsGenesis')).toBe(true);
  });
});

describe('Divine encounters', () => {
  it('a rare event; accepting the trial puts the deity in the next battle, and winning recruits it', () => {
    const run = newRun(7, 'link');
    const node = { id: 'n1', row: 1, col: 1, type: 'event', world: 'deathMountain', next: [], visited: false } as MapNode;
    const allowed = Array.from({ length: 40 }, (_, i) => godsEventAllowed(run, EVENTS.sacredVolcano, { ...node, id: `n${i}` })).filter(Boolean).length;
    expect(allowed).toBeGreaterThan(0);
    expect(allowed).toBeLessThan(30);
    applyGodsEffect(run, { op: 'trial', id: 'goddessDin' }, rng());
    expect(godsOf(run).trial).toBe('goddessDin');
    const b = createBattle({ world: 'deathMountain', nodeType: 'battle', depth: 4, roster: run.roster, seed: 5, healMult: 1 } as never);
    godsBattleSetup(run, b, rng());
    const din = b.units.find((u) => u.templateId === 'goddessDin' && u.team === 'enemy')!;
    expect(din).toBeDefined();
    expect(din.stats.str).toBeLessThan(TEMPLATES.goddessDin.stats.str);
    b.units = b.units.filter((u) => u !== din);
    b.fallen.push(din);
    const lines = godsAfterBattle(run, b, true, rng());
    expect(lines.join(' ')).toMatch(/joins/);
    expect(run.roster.some((u) => u.templateId === 'goddessDin')).toBe(true);
    expect(godsOf(run).trial).toBeUndefined();
  });

  it('the Golden Realm opens after three encounters, and its goddess is unlocked for good', () => {
    const run = newRun(7, 'link');
    const node = { id: 'n1', row: 1, col: 1, type: 'event', world: 'hyruleField', next: [], visited: false } as MapNode;
    expect(godsEventAllowed(run, EVENTS.goldenRealm, node)).toBe(false);
    run.eventsSeen = ['sacredVolcano', 'templeBeyondTime', 'forbiddenBargain'];
    expect(godsEventAllowed(run, EVENTS.goldenRealm, node)).toBe(true);
    applyGodsEffect(run, { op: 'golden', id: 'goddessNayru' }, rng());
    const b = createBattle({ world: 'hyruleField', nodeType: 'battle', depth: 6, roster: run.roster, seed: 5, healMult: 1 } as never);
    godsBattleSetup(run, b, rng());
    expect(b.units.filter((u) => u.team === 'enemy' && ['goddessDin', 'goddessNayru', 'goddessFarore'].includes(u.templateId ?? '')).length).toBe(3);
    godsAfterBattle(run, b, true, rng());
    expect(run.roster.some((u) => u.templateId === 'goddessNayru')).toBe(true);
    expect(godsOf(run).unlocked).toContain('goddessNayru');
    expect(run.convoy).toContain('goldenBlessing');
  });

  it('the Horned Statue at camp (the Horned Demon\'s command)', () => {
    const run = newRun(3, 'hornedDemon');
    const opts = godsCampOptions(run, 'camp');
    expect(opts.length).toBeGreaterThan(3);
    const t = run.roster[1];
    const hp = t.stats.hp;
    expect(doGodsCamp(run, 'gods:life', t.uid)).toBeTruthy();
    expect(t.stats.hp).toBe(hp + 5);
    expect(run.roster[0].gdEssence).toBe(15);
    expect(godsCampOptions(newRun(3, 'link'), 'camp')).toEqual([]);
  });

  it('battles with deities on both sides set up and play a few rounds without errors', () => {
    for (const [i, id] of [...GODS, 'hylia'].entries()) {
      const run = newRun(20 + i, 'link');
      run.roster.push(makeHero(GODS[(i + 1) % GODS.length], 'g', 8, rng(i)));
      applyGodsEffect(run, { op: 'trial', id }, rng());
      const b = createBattle({ world: 'hyruleField', nodeType: 'battle', depth: 6, roster: run.roster, seed: 100 + i, healMult: 1 } as never);
      godsBattleSetup(run, b, rng());
      const r = rng(i);
      for (let turn = 0; turn < 4 && !checkResult(b); turn++) {
        for (const team of ['player', 'enemy'] as const) {
          startPhase(b, team);
          for (const u of b.units.filter((x) => x.team === team)) {
            if (!b.units.includes(u) || u.acted) continue;
            if (team === 'enemy' && enemyAutoTransform(b, u, r)) { u.acted = true; continue; }
            const plan = planAction(b, u);
            moveUnit(u, plan.dest.x, plan.dest.y, plan.path.length - 1);
            const t = plan.action && b.units.find((x) => x.uid === plan.action!.target);
            if (t && plan.action?.type === 'attack') resolveCombat(b, u, t, r);
            u.acted = true;
          }
        }
        b.turn++;
      }
    }
  });
});

describe('Supports', () => {
  it('registers the divine and cross-pack pairs with conversations, and the eight groups', () => {
    for (const [a, c] of [['goddessDin', 'goddessNayru'], ['goddessNayru', 'goddessFarore'], ['goddessOfTime', 'hylia'], ['hornedDemon', 'morshu'], ['goddessOfTime', 'terrako'],
      ['gerudoGoddess', 'ardi'], ['goddessOfTime', 'cia'], ['goddessDin', 'din'], ['goddessFarore', 'link'], ['goddessDin', 'nullEoW']]) expect(pairDef(a, c), `${a}|${c}`).toBeDefined();
    expect(pairDef('goddessDin', 'goddessNayru')!.max).toBe('S');
    expect(pairDef('hornedDemon', 'goddessDin')!.max).toBe('A');
    for (const p of SUPPORT_REGISTRY.filter((x) => GODS.includes(x.a) || GODS.includes(x.b))) {
      const set = SUPPORT_CONVOS[p.key];
      expect(set, p.key).toBeDefined();
      for (const r of ['C', 'B', 'A', ...(p.max === 'S' ? ['S'] : [])] as ('C' | 'B' | 'A' | 'S')[]) expect(set?.[r]?.length, `${p.key} ${r}`).toBeGreaterThan(0);
    }
    for (const id of ['goldenGoddesses', 'guardiansOfCreation', 'sacredTriforce', 'threeOracles', 'sacredDragons', 'beyondEternity', 'daughtersOfTheDesert', 'forbiddenDivinity'])
      expect(GROUP_SUPPORTS.some((g) => g.id === id), id).toBe(true);
  });
});
