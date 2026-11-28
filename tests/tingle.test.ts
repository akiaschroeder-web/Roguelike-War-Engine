import { describe, expect, it } from 'vitest';
import { ABILITIES, COMMANDERS, EVENTS, GEAR, ITEMS, SKILLS, TEMPLATES, WEAPONS, artFor } from '../src/data/registry';
import { ENCOUNTERS, TINGLE_IDS, TINGLE_LEARNABLE, TINGLE_STATUES } from '../src/content/tingle';
import { GROUP_SUPPORTS, SUPPORT_CONVOS, SUPPORT_REGISTRY, pairDef } from '../src/content/supports';
import { abilityTargets, abilityTiles, castAbility, enemyAutoTransform, knownAbilities, needsTarget, needsTile, unusableReason } from '../src/engine/abilities';
import { planAction } from '../src/engine/ai';
import { checkResult, createBattle, moveUnit, startPhase } from '../src/engine/battle';
import { forecast, resolveCombat } from '../src/engine/combat';
import { RNG } from '../src/engine/rng';
import { commanderOf, merchantDiscount, newRun } from '../src/engine/run';
import { addStatus } from '../src/engine/status';
import { tgState, treasuryOf } from '../src/engine/tingle';
import { applyTingleEffect, doTingleCamp, tingleAfterBattle, tingleBattleSetup, tingleCampOptions, tingleEventAllowed, tingleOf, tingleRupeeMult } from '../src/engine/tingleRun';
import { makeHero, prepareForBattle } from '../src/engine/units';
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
const UNITS = ['uncleRupee', 'pinkle', 'barkle', 'kakashi', 'buriki', 'lion', 'ankle', 'knuckle', 'davidJr', 'pierre', 'bonooru'];

describe('Tingle pack content', () => {
  it('registers the eleven units with the spec\'s stats, sizes, kits and art', () => {
    expect(TINGLE_IDS).toEqual(UNITS);
    for (const id of UNITS) {
      const t = TEMPLATES[id];
      expect(t, id).toBeDefined();
      expect(artFor(id), id).toBe(id);
      expect(SKILLS[t.skill!], id).toBeDefined();
      for (const a of t.abilities ?? []) expect(ABILITIES[a], `${id}: ${a}`).toBeDefined();
      for (const w of t.weapons) expect(WEAPONS[w], `${id}: ${w}`).toBeDefined();
    }
    expect(TEMPLATES.uncleRupee.stats).toEqual({ hp: 100, str: 15, mag: 40, skl: 25, spd: 12, def: 24, res: 32, lck: 40, con: 25, mov: 5, sta: 40, mp: 100 });
    expect(TEMPLATES.lion.stats).toMatchObject({ hp: 55, str: 25, spd: 23, mov: 8, sta: 55 });
    expect(TEMPLATES.bonooru.stats).toMatchObject({ hp: 30, mag: 18, mov: 4, mp: 65 });
    expect(TEMPLATES.uncleRupee.size).toBe(2);
    expect(TEMPLATES.lion.size).toBe(2);
    for (const id of ['pinkle', 'barkle', 'kakashi', 'buriki', 'ankle', 'knuckle', 'davidJr', 'pierre', 'bonooru']) expect(TEMPLATES[id].size, id).toBe(1);
    // Tingle keeps his entry; his three new arts are alternates.
    expect(TEMPLATES.tingle.classId).toBe('balloonCartographer');
    for (const a of ['tingleBalloon', 'tingleRupeeland', 'tingleBalloonFight']) expect(artFor(a), a).toBe(a);
  });

  it('has the equipment, items, statues and encounters', () => {
    expect(WEAPONS.uncleRupeesScepter).toMatchObject({ might: 32, rarity: 'mythic', type: 'magic' });
    expect(WEAPONS.burikisIronFists).toMatchObject({ might: 24, twoHanded: true });
    expect(WEAPONS.piersStrawArms.might).toBe(12);
    expect(WEAPONS.bonoorusStrawArms.might).toBe(10);
    for (const id of ['scarecrowHat', 'lionsMane', 'rupeeCrown', 'strawBody', 'burikisMetalShell', 'anklesPinkSuit', 'knucklesBlueSuit', 'davidJrsWhiteSuit', 'barklesCollar',
      'rupeePouch', 'islandTreasureChart', 'tingleStatue', 'loveBalloon', 'twinBalloons', 'wanderingScarecrowCharm', 'melodyKeepersCharm', ...TINGLE_STATUES]) expect(GEAR[id], id).toBeDefined();
    expect(GEAR.burikisMetalShell.stats).toMatchObject({ def: 12, spd: -2 });
    for (const id of ['rupeeTonic', 'premiumRupeeTonic', 'strawBundle', 'tinScrap', 'dogTreat', 'loveLetter']) expect(ITEMS[id], id).toBeDefined();
    for (const id of Object.keys(ENCOUNTERS)) expect(EVENTS[id], id).toBeDefined();
    for (const id of TINGLE_LEARNABLE) expect(ABILITIES[id], id).toBeDefined();
  });

  it('Tingle\'s one entry has three loadouts; Uncle Rupee commands his court', () => {
    const def = newRun(5, 'tingle');
    expect(def.roster.map((u) => u.templateId)).toEqual(['tingle', 'pinkle', 'barkle']);
    expect(def.rupees).toBe(1200);
    expect(def.roster[0].abilities).toEqual(expect.arrayContaining(TINGLE_LEARNABLE.slice(0, 2)));
    const trip = newRun(5, 'tingle', undefined, 2, 'balloonTrip');
    expect(trip.roster.map((u) => u.templateId)).toEqual(['tingle', 'kakashi', 'buriki', 'lion']);
    expect(commanderOf(trip).bonus).toBe('balloonTripCmd');
    expect(trip.roster[0].artPick).toBe('tingleBalloon');
    const crew = newRun(5, 'tingle', undefined, 2, 'islandCrew');
    expect(crew.roster.map((u) => u.templateId)).toEqual(['tingle', 'ankle', 'knuckle', 'davidJr']);
    expect(commanderOf(crew).bonus).toBe('familyBusiness');
    expect(COMMANDERS.filter((c) => c.heroId === 'tingle').length).toBe(1);
    const ur = newRun(5, 'uncleRupee');
    expect(ur.roster.map((u) => u.templateId)).toEqual(['uncleRupee', 'hyruleSoldier', 'hyruleKnight']);
    expect(ur.rupees).toBe(2000);
    expect(merchantDiscount(def)).toBeGreaterThanOrEqual(15);
  });
});

describe('Tingle pack kits', () => {
  it('Uncle Rupee pays Rupees from the treasury, and the run is charged after the battle', () => {
    const b = field();
    const ur = place(b, hero('uncleRupee'), 3, 3);
    const e = place(b, hero('moblin', 'e'), 6, 3, 'enemy');
    tgState(b).treasury.player = 50;
    expect(unusableReason(b, ur, ABILITIES.rupeeBlast)).toMatch(/₹100/);
    tgState(b).treasury.player = 2500;
    startPhase(b, 'player');
    const before = e.hp;
    expect(cast(b, ur, 'rupeeBlast', e)).toBeTruthy();
    expect(e.hp).toBeLessThan(before);
    expect(treasuryOf(b, 'player')).toBe(2400);
    const run = newRun(3, 'uncleRupee');
    run.rupees = 2500;
    expect(tingleAfterBattle(run, b, true, rng()).join(' ')).toMatch(/₹100/);
    expect(run.rupees).toBe(2400);
  });

  it('straw burns and shrugs off arrows; Buriki is armoured; Golden Barrier takes two blows', () => {
    const b = field();
    const k = place(b, hero('kakashi'), 3, 3);
    const s = place(b, hero('hyruleSoldier', 's'), 8, 8);
    const archer = place(b, hero('hyruleArcher', 'a'), 3, 6, 'enemy');
    const near = place(b, hero('moblin', 'm'), 9, 8, 'enemy');
    void near;
    const fk = forecast(b, archer, archer, k).attacker.dmg;
    const fs = forecast(b, archer, archer, s).attacker.dmg;
    expect(fk).toBeLessThanOrEqual(fs + 1);
    addStatus(k, 'poison', 3);
    expect(k.statuses.some((x) => x.kind === 'poison')).toBe(false);
    const br = place(b, hero('buriki'), 12, 2);
    addStatus(br, 'sleep', 2);
    expect(br.statuses.length).toBe(0);
    const ur = place(b, hero('uncleRupee'), 0, 0);
    tgState(b).treasury.player = 1000;
    expect(cast(b, ur, 'goldenBarrier')).toBeTruthy();
    expect(ur.tgWard).toBe(2);
  });

  it('Lion grows braver with each kill, and spends it on King of Beasts', () => {
    const b = field();
    const l = place(b, hero('lion', 'l', 15), 2, 2);
    const e = place(b, hero('keese', 'k', 1), 4, 2, 'enemy');
    e.hp = 1;
    startPhase(b, 'player');
    resolveCombat(b, l, e, rng(3));
    if (!b.units.includes(e)) expect(l.tgCourage).toBe(1);
    l.tgCourage = 2;
    const t = place(b, hero('moblin', 't'), 4, 2, 'enemy');
    expect(unusableReason(b, l, ABILITIES.kingOfBeasts)).toBeNull();
    const res = cast(b, l, 'kingOfBeasts', t);
    expect(res?.hits[0].dmg).toBeGreaterThan(0);
    // Both charges spent (a kill with it earns one back).
    expect(l.tgCourage ?? 0).toBeLessThanOrEqual(1);
  });

  it('the Scarecrow\'s Song calls Pierre to the performer, once a turn', () => {
    const b = field();
    const link = place(b, hero('link'), 2, 2);
    if (!link.weapons.some((w) => WEAPONS[w]?.type === 'instrument')) link.weapons.push('ocarinaOfTime');
    link.abilities.push('scarecrowsSong');
    const p = place(b, hero('pierre'), 12, 8);
    place(b, hero('moblin', 'e'), 14, 1, 'enemy');
    startPhase(b, 'player');
    const def = ABILITIES.scarecrowsSong;
    expect(unusableReason(b, link, def)).toBeNull();
    const at = abilityTiles(b, link, def)[0];
    expect(cast(b, link, 'scarecrowsSong', undefined, at)).toBeTruthy();
    expect({ x: p.x, y: p.y }).toEqual(at);
    link.mp = link.stats.mp;
    expect(unusableReason(b, link, def)).toMatch(/this turn/);
  });

  it('Bonooru memorizes a song and plays it back', () => {
    const b = field();
    const bo = place(b, hero('bonooru'), 3, 3);
    const pi = place(b, hero('pierre'), 4, 3);
    place(b, hero('moblin', 'e'), 14, 1, 'enemy');
    startPhase(b, 'player');
    expect(cast(b, pi, 'scarecrowDance')).toBeTruthy();
    expect(cast(b, bo, 'memorizeMelody')).toBeTruthy();
    expect(b.tingle!.melody[bo.uid]).toBe('scarecrowDance');
    bo.mp = bo.stats.mp;
    expect(cast(b, bo, 'repeatMelody')).toBeTruthy();
  });

  it('every pack ability can be cast where it is usable', () => {
    for (const id of [...UNITS, 'tingle']) {
      const b = field(18, 12);
      const u = place(b, hero(id, id, 12), 6, 5);
      if (id === 'tingle') u.abilities.push(...TINGLE_LEARNABLE);
      const ally = place(b, hero('buriki', 'al'), 5, 5);
      ally.hp = 10; ally.sta = 0;
      place(b, hero('link', 'lk'), 6, 7).abilities.push('scarecrowsSong');
      place(b, hero('pierre', 'pr'), 4, 8);
      const e1 = place(b, hero('moblin', 'e1'), 7, 5, 'enemy');
      const e2 = place(b, hero('keese', 'e2'), 6, 3, 'enemy');
      place(b, hero('moblin', 'e3'), 9, 5, 'enemy');
      e1.hp = 4;
      e2.hp = 2;
      tgState(b).treasury.player = 9999;
      tgState(b).lastSong.player = { id: 'scarecrowDance', by: 'pr' };
      b.dropped = [{ id: 'kokiriSword', x: 8, y: 6 }] as never;
      startPhase(b, 'player');
      u.tgCourage = 2;
      for (const def of knownAbilities(u)) {
        const cur = b.units.find((x) => x.uid === u.uid) ?? u;
        cur.mp = cur.stats.mp; cur.sta = cur.stats.sta; cur.cooldowns = {}; cur.usedAbilities = [];
        if (unusableReason(b, cur, def)) continue;
        const t = needsTarget(def) ? abilityTargets(b, cur, def)[0] : undefined;
        const at = needsTile(def) ? abilityTiles(b, cur, def)[0] : undefined;
        expect(() => castAbility(b, cur, def.id, rng(), t?.uid, at), `${id}: ${def.id}`).not.toThrow();
      }
    }
  });
});

describe('Tingle encounters', () => {
  it('encounters are rare, and Tingle learns an ability at each one he attends', () => {
    const run = newRun(7, 'link');
    const node = { id: 'n1', row: 1, col: 1, type: 'event', world: 'hyruleField', next: [], visited: false } as MapNode;
    const allowed = Array.from({ length: 40 }, (_, i) => tingleEventAllowed(run, EVENTS.uncleRupeesTower, { ...node, id: `n${i}` })).filter(Boolean).length;
    expect(allowed).toBeGreaterThan(0);
    expect(allowed).toBeLessThan(30);
    const t = newRun(7, 'tingle') as ReturnType<typeof newRun> & { event?: { type: string; eventId?: string } };
    t.event = { type: 'event', eventId: 'pinklesAssistance' };
    const n = t.roster[0].abilities.length;
    applyTingleEffect(t, { op: 'tip' }, rng());
    expect(t.roster[0].abilities.length).toBe(n + 1);
    expect(tingleOf(t).tips).toBe(1);
  });

  it('Uncle Rupee\'s challenge: he fights weakened in the next battle, and joins when beaten', () => {
    const run = newRun(7, 'link');
    applyTingleEffect(run, { op: 'boss', id: 'uncleRupee' }, rng());
    const b = createBattle({ world: 'hyruleField', nodeType: 'battle', depth: 4, roster: run.roster, seed: 5, healMult: 1 } as never);
    tingleBattleSetup(run, b, rng());
    const ur = b.units.find((u) => u.templateId === 'uncleRupee' && u.team === 'enemy')!;
    expect(ur).toBeDefined();
    expect(ur.stats.mag).toBeLessThan(TEMPLATES.uncleRupee.stats.mag);
    expect(ur.weapons).toEqual(['rupeeBolt']);
    b.units = b.units.filter((u) => u !== ur);
    b.fallen.push(ur);
    expect(tingleAfterBattle(run, b, true, rng()).join(' ')).toMatch(/joins/);
    expect(run.roster.some((u) => u.templateId === 'uncleRupee')).toBe(true);
    expect(tingleOf(run).trial).toBeUndefined();
  });

  it('the Balloon Trip: keep the three standing and all three join', () => {
    const run = newRun(8, 'link');
    applyTingleEffect(run, { op: 'escort' }, rng());
    const b = createBattle({ world: 'hyruleField', nodeType: 'battle', depth: 4, roster: run.roster, seed: 6, healMult: 1 } as never);
    tingleBattleSetup(run, b, rng());
    const trio = b.units.filter((u) => ['kakashi', 'buriki', 'lion'].includes(u.templateId ?? ''));
    expect(trio.length).toBe(3);
    expect(trio.every((u) => u.team === 'player' && u.npc)).toBe(true);
    tingleAfterBattle(run, b, true, rng());
    for (const id of ['kakashi', 'buriki', 'lion']) expect(run.roster.some((u) => u.templateId === id), id).toBe(true);
  });

  it('Tingle Island, the scarecrows and the statue collection', () => {
    const run = newRun(9, 'tingle');
    applyTingleEffect(run, { op: 'worker' }, rng());
    expect(run.roster.some((u) => ['ankle', 'knuckle', 'davidJr'].includes(u.templateId ?? ''))).toBe(true);
    applyTingleEffect(run, { op: 'learnSong' }, rng());
    expect(run.questItems).toContain('scarecrowsSong');
    expect(run.roster.some((u) => u.templateId === 'pierre')).toBe(true);
    expect(tingleCampOptions(run, 'camp')).toEqual([]);
    run.convoy.push(...TINGLE_STATUES);
    const opt = tingleCampOptions(run, 'camp')[0];
    expect(opt.ok).toBe(true);
    const u = run.roster[1];
    const lck = u.stats.lck;
    const r0 = run.rupees;
    expect(doTingleCamp(run, opt.key, u.uid)).toBeTruthy();
    expect(u.stats.lck).toBe(lck + 5);
    expect(run.rupees).toBe(r0 + 1000);
    expect(tingleCampOptions(run, 'camp')).toEqual([]);
  });

  it('Uncle Rupee and Pinkle deployed raise the battle\'s Rupees', () => {
    const run = newRun(3, 'link');
    const b = field();
    expect(tingleRupeeMult(run, b)).toBe(1);
    place(b, hero('uncleRupee'), 2, 2);
    place(b, hero('pinkle'), 5, 5);
    expect(tingleRupeeMult(run, b)).toBeCloseTo(1.75);
  });

  it('battles with the pack\'s units on both sides set up and play a few rounds without errors', () => {
    for (const [i, op] of (['boss', 'escort', 'none'] as const).entries()) {
      const run = newRun(30 + i, i === 2 ? 'uncleRupee' : 'tingle', undefined, 2, i === 1 ? 'islandCrew' : undefined);
      for (const id of UNITS.slice(i * 3, i * 3 + 4)) if (id !== 'uncleRupee') run.roster.push(makeHero(id, `x${id}`, 6, rng(i)));
      if (op !== 'none') applyTingleEffect(run, { op }, rng());
      const b = createBattle({ world: 'hyruleField', nodeType: 'battle', depth: 6, roster: run.roster, seed: 100 + i, healMult: 1 } as never);
      tingleBattleSetup(run, b, rng());
      const r = rng(i);
      for (let turn = 0; turn < 5 && !checkResult(b); turn++) {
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

describe('Tingle supports', () => {
  it('registers the pairs (the scarecrows included) with conversations, and the thirteen groups', () => {
    for (const [a, c] of [['tingle', 'uncleRupee'], ['kakashi', 'pierre'], ['bonooru', 'kakashi'], ['uncleRupee', 'hornedDemon'], ['uncleRupee', 'morshu'], ['buriki', 'terrako'],
      ['buriki', 'knightConstruct'], ['bonooru', 'octavo'], ['davidJr', 'heroOfWinds'], ['pierre', 'link']]) expect(pairDef(a, c), `${a}|${c}`).toBeDefined();
    expect(pairDef('pinkle', 'uncleRupee')!.max).toBe('A');
    expect(pairDef('pierre', 'bonooru')!.max).toBe('S');
    const mine = SUPPORT_REGISTRY.filter((x) => x.game === 'tingle');
    expect(mine.length).toBe(52);
    for (const p of mine) {
      const set = SUPPORT_CONVOS[p.key];
      expect(set, p.key).toBeDefined();
      for (const r of ['C', 'B', 'A', ...(p.max === 'S' ? ['S'] : [])] as ('C' | 'B' | 'A' | 'S')[]) expect(set?.[r]?.length, `${p.key} ${r}`).toBeGreaterThan(0);
    }
    for (const id of ['rosyRupeeland', 'balloonTripOfLove', 'unlikelyCompanions', 'everythingHasAPrice', 'rupeeMonopoly', 'mechanicalCompanions', 'faithfulHounds', 'tingleBrothers',
      'tingleIslandCrew', 'underpaidEmployees', 'scarecrowBrothers', 'menOfStraw', 'unforgettablePerformance']) expect(GROUP_SUPPORTS.some((g) => g.id === id), id).toBe(true);
  });
});
