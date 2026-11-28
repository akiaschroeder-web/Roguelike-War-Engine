import { describe, expect, it } from 'vitest';
import { ABILITIES, ART_VARIANTS, BOSSES, COMMANDERS, ENEMIES, EVENTS, GEAR, ITEMS, REGION_BOSSES, ROSTERS, SKILLS, TEMPLATES, WEAPONS, WORLDS, artFor } from '../src/data/registry';
import { ANCIENT_SAGES, HW_ESCORTS, HW_ROUTE, HW_ROUTE_BOSSES, WARRIORS_IDS } from '../src/content/warriors';
import { GROUP_SUPPORTS, SUPPORT_REGISTRY, pairDef } from '../src/content/supports';
import { abilityTiles, castAbility, unusableReason } from '../src/engine/abilities';
import { startPhase } from '../src/engine/battle';
import { forecast, resolveCombat } from '../src/engine/combat';
import { RNG } from '../src/engine/rng';
import { newRun, TOUR_NAMES, TOUR_ORDER } from '../src/engine/run';
import { makeEnemy, makeHero, prepareForBattle } from '../src/engine/units';
import { hwAbilityBoost, hwAdjustItem, hwMultiplier, hwOnKill, hwSaveFromDeath, hwStartPhase, warriorsBeforeFinish } from '../src/engine/warriors';
import { warriorsAfterBattle, warriorsOf, warriorsRegionOptions } from '../src/engine/warriorsRun';
import type { Battle, Terrain, Unit } from '../src/engine/types';

const rng = (s = 11) => new RNG(s);
function field(w = 12, h = 8, world = 'valleyOfSeersHW'): Battle {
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
const hero = (id: string, uid = id, lvl = 5) => makeHero(id, uid, lvl, rng());
const foe = (id: string, uid = id, lvl = 3) => makeEnemy(ENEMIES[id] ?? BOSSES[id], 'valleyOfSeersHW', lvl, uid, rng());
const cast = (b: Battle, u: Unit, id: string, t?: Unit, at?: { x: number; y: number }) => castAbility(b, u, id, rng(), t?.uid, at);

const NEW_UNITS = ['lana', 'cia', 'linkle', 'volga', 'wizzro', 'dragonVolga', 'ganonWarriors', 'terrako', 'astor', 'harbingerGanon', 'calamityGanonManifested', 'calamo',
  'knightConstruct', 'raphica', 'agraston', 'qia', 'ardi', 'forbiddenConstruct', 'cadence', 'octavo', 'yves', 'frederick', 'necrodancer'];

describe('Hyrule Warriors & Cadence of Hyrule content', () => {
  it('registers the 23 new units with the doc\'s stats and art; Sooga keeps his Era of the Wild entry', () => {
    expect(WARRIORS_IDS).toEqual(NEW_UNITS);
    for (const id of NEW_UNITS) { expect(TEMPLATES[id], id).toBeDefined(); expect(artFor(id), id).toBe(id); }
    expect(TEMPLATES.lana.stats).toEqual({ hp: 30, str: 7, mag: 32, skl: 21, spd: 18, def: 8, res: 26, lck: 17, con: 6, mov: 6, sta: 25, mp: 85 });
    expect(TEMPLATES.ganonWarriors.stats).toMatchObject({ hp: 175, str: 44, def: 38, mp: 85 });
    expect(TEMPLATES.ganonWarriors.size).toBe(5);
    expect(TEMPLATES.dragonVolga.size).toBe(4);
    expect(TEMPLATES.necrodancer.stats).toMatchObject({ hp: 110, mag: 38, res: 32 });
    expect(TEMPLATES.yves.stats).toMatchObject({ hp: 18, spd: 21 });
    // Sooga: his Wild stats, the doc's kit added on top.
    expect(TEMPLATES.sooga.extraSkills).toContain('unseeingEye');
    for (const id of ['twinBladeAssault', 'unseeingCounter', 'yigaTeleport', 'crossSlash', 'swordsOfValianceTech']) expect(TEMPLATES.sooga.abilities, id).toContain(id);
    // Alt arts: Age of Calamity Sooga, Hyrule Warriors Ganondorf, Cadence of Hyrule's Ganon.
    expect(ART_VARIANTS.sooga).toEqual(['sooga', 'soogaAoC']);
    expect(ART_VARIANTS.ganondorf).toContain('ganondorfHW');
    expect(ART_VARIANTS.ganonLegend).toContain('ganonCoH');
  });

  it('every kit refers to real abilities, skills, weapons, gear and classes', () => {
    for (const id of NEW_UNITS) {
      const t = TEMPLATES[id];
      for (const a of t.abilities ?? []) expect(ABILITIES[a], `${id}: ${a}`).toBeDefined();
      for (const w of t.weapons) expect(WEAPONS[w], `${id}: ${w}`).toBeDefined();
      for (const s of [t.skill, ...(t.extraSkills ?? [])]) if (s) expect(SKILLS[s], `${id}: ${s}`).toBeDefined();
    }
    for (const a of Object.values(ABILITIES)) for (const tid of a.grantedBy?.templates ?? []) if (/Boss$/.test(tid)) expect(TEMPLATES[tid] ?? BOSSES[tid], `${a.id}: ${tid}`).toBeDefined();
    for (const id of ['bookOfSorcery', 'summoningGateHW', 'spiritTome', 'ciasScepter', 'linklesCrossbows', 'dragonKnightsSpear', 'terrakosGear', 'swordsOfValiance', 'astorsMaliceOrb',
      'wanderersSword', 'cadencesShovel', 'goldenLute', 'necrodancersBaton']) expect(WEAPONS[id], id).toBeDefined();
    for (const id of ['ciasMask', 'linklesCompass', 'dragonKnightsArmor', 'wizzrosRing', 'soogasMask', 'heartOfAnnihilation', 'knightConstructsCore', 'forbiddenConstructsCore',
      'fredericksMerchantRobes']) expect(GEAR[id], id).toBeDefined();
    expect(WEAPONS.ciasScepter.might).toBe(32); expect(WEAPONS.goldenLute.might).toBe(30); expect(WEAPONS.necrodancersBaton.might).toBe(34);
    expect(WEAPONS.dragonKnightsSpear.might).toBe(27); expect(WEAPONS.cadencesShovel.might).toBe(17); expect(GEAR.dragonKnightsArmor.stats.def).toBe(9);
    // The ancient Sages use existing weapons.
    expect(TEMPLATES.raphica.weapons).toContain('greatEagleBow'); expect(TEMPLATES.agraston.weapons).toContain('boulderBreaker');
  });

  it('has a five-region route ending with Warriors Ganon, built on existing styles', () => {
    expect(HW_ROUTE.length).toBe(5);
    for (const r of HW_ROUTE) {
      expect(WORLDS[r]?.campaign).toBe('warriors');
      for (const id of HW_ROUTE_BOSSES[r]) expect(BOSSES[id], id).toBeDefined();
      for (const id of ROSTERS[r]) expect(ENEMIES[id], `${r}: ${id}`).toBeDefined();
      for (const id of REGION_BOSSES[r]) expect(BOSSES[id], `${r}: ${id}`).toBeDefined();
    }
    for (const [boss, list] of Object.entries(HW_ESCORTS)) for (const id of list) expect(ENEMIES[id] ?? BOSSES[id], `${boss}: ${id}`).toBeDefined();
    expect(HW_ROUTE_BOSSES[HW_ROUTE[4]]).toEqual(['ganonWarriors']);
    expect(Object.values(HW_ROUTE_BOSSES).flat()).toEqual(['ciaBoss', 'astorBoss', 'forbiddenConstruct', 'necrodancer', 'ganonWarriors']);
    for (const e of Object.values(EVENTS).filter((x) => x.regions?.some((r) => HW_ROUTE.includes(r)))) {
      for (const c of e.choices) for (const f of c.outcome?.effects ?? []) {
        if (f.kind === 'loot') for (const id of f.ids) expect(ITEMS[id] ?? WEAPONS[id] ?? GEAR[id], `${e.id}: ${id}`).toBeDefined();
        if (f.kind === 'recruit') for (const id of f.pool ?? []) expect(TEMPLATES[id], `${e.id}: ${id}`).toBeDefined();
      }
    }
  });

  it('adds the campaign to the World Tour and the eight commanders', () => {
    expect(TOUR_ORDER).toContain('warriors');
    expect(TOUR_NAMES.warriors).toMatch(/Hyrule Warriors/);
    expect(COMMANDERS.filter((c) => c.campaign === 'warriors').map((c) => c.heroId)).toEqual(['lana', 'cia', 'linkle', 'sooga', 'astor', 'knightConstruct', 'cadence', 'octavo']);
    const run = newRun(5, 'cia');
    expect(run.campaign).toBe('warriors');
    expect(run.region).toBe('valleyOfSeersHW');
    expect(run.roster.map((u) => u.templateId)).toEqual(['cia', 'volga', 'wizzro']);
    expect(newRun(5, 'knightConstruct').roster.map((u) => u.templateId)).toEqual(['knightConstruct', 'calamo', 'soldierConstruct1']);
    expect(newRun(5, 'sooga').roster.map((u) => u.templateId)).toEqual(['sooga', 'yigaFootsoldier', 'yigaFootsoldier']);
  });

  it('Dragon Volga recruits on his own and is Volga\'s other shape: one per army, shared supports', () => {
    expect(TEMPLATES.dragonVolga.exclusiveWith).toContain('volga');
    expect(TEMPLATES.volga.exclusiveWith).toContain('dragonVolga');
    expect(TEMPLATES.dragonVolga.formOf).toBe('volga');
    expect(pairDef('dragonVolga', 'cia')?.key).toBe('cia|volga');
  });
});

describe('Hyrule Warriors kits', () => {
  it('Dragon\'s Blood: fire feeds Volga instead of hurting him; Dragon Transformation turns him into Dragon Volga', () => {
    const b = field();
    const volga = place(b, hero('volga'), 3, 3);
    const e = place(b, foe('moblin'), 1, 1, 'enemy');
    expect(hwMultiplier(b, e, volga, true, undefined, 'fire', true)).toBe(0);
    volga.mp = volga.stats.mp;
    expect(unusableReason(b, volga, ABILITIES.dragonTransformation)).toBeNull();
    const r = cast(b, volga, 'dragonTransformation');
    expect(r).toBeTruthy();
    expect(volga.templateId).toBe('dragonVolga');
    expect(volga.size).toBe(4);
  });

  it('Lana\'s Sorcery Wall is a sturdier construct (White Sorceress), and Shattering Magic detonates it', () => {
    const b = field();
    const lana = place(b, hero('lana'), 2, 3);
    const tiles = abilityTiles(b, lana, ABILITIES.sorceryWall);
    expect(tiles.length).toBeGreaterThan(0);
    const at = tiles.find((p) => p.x === 3 && p.y === 3)!;
    expect(cast(b, lana, 'sorceryWall', undefined, at)).toBeTruthy();
    const wall = b.units.find((u) => u.hwKind === 'wall')!;
    expect(wall.team).toBe('player');
    expect(wall.stats.hp).toBeGreaterThanOrEqual(33);
    const e = place(b, foe('bokoblin'), 4, 3, 'enemy');
    const hp = e.hp;
    lana.acted = false; lana.mp = lana.stats.mp; lana.cooldowns = {};
    expect(cast(b, lana, 'shatteringMagic')).toBeTruthy();
    expect(b.units.includes(wall)).toBe(false);
    expect(e.hp).toBeLessThan(hp);
  });

  it('Terrako turns a fatal blow aside once per battle', () => {
    const b = field();
    const t = place(b, hero('terrako'), 3, 3);
    const a = place(b, hero('linkle'), 4, 3);
    expect(hwSaveFromDeath(b, a)?.line).toMatch(/survives/);
    expect(hwSaveFromDeath(b, a)).toBeNull();
    void t;
  });

  it('Linkle\'s second bolt and Cadence\'s rhythm', () => {
    const b = field();
    const linkle = place(b, hero('linkle', 'linkle', 12), 2, 3);
    const e1 = place(b, foe('bokoblin', 'e1', 1), 4, 3, 'enemy');
    const e2 = place(b, foe('bokoblin', 'e2', 1), 5, 3, 'enemy');
    const before = e2.hp;
    resolveCombat(b, linkle, e1, rng(3));
    expect(e2.hp < before || !b.units.includes(e2)).toBe(true);
    const c = field();
    const cad = place(c, hero('cadence', 'cad', 12), 2, 3);
    const m = place(c, foe('moblin', 'm', 1), 3, 3, 'enemy');
    m.stats.hp = m.hp = 300;
    resolveCombat(c, cad, m, rng(4));
    expect(cad.hwRhythm ?? 0).toBeGreaterThan(0);
    const boosted = forecast(c, cad, cad, m).attacker.dmg;
    cad.hwRhythm = 0;
    expect(forecast(c, cad, cad, m).attacker.dmg).toBeLessThan(boosted);
  });

  it('Wizzro drains HP from his magic; Astor gathers Malice from nearby defeats', () => {
    const b = field();
    const wz = place(b, hero('wizzro', 'wz', 10), 2, 3);
    wz.hp = 5;
    const e = place(b, foe('moblin', 'm', 1), 3, 3, 'enemy');
    e.stats.hp = e.hp = 200;
    resolveCombat(b, wz, e, rng(5));
    expect(wz.hp).toBeGreaterThan(5);
    const astor = place(b, hero('astor'), 5, 5);
    const v = place(b, foe('bokoblin', 'v'), 6, 5, 'enemy');
    hwOnKill(b, wz, v);
    expect(astor.hwMalice).toBe(1);
    expect(hwAbilityBoost(b, astor, ABILITIES.maliceOrbHW)).toBeGreaterThan(1);
  });

  it('Calamo\'s fruit is stronger; the NecroDancer\'s beat alternates move and strike turns', () => {
    const calamo = hero('calamo');
    const fruit = Object.values(ITEMS).find((i) => i.kind === 'fruit')!;
    expect(hwAdjustItem(calamo, fruit)!.power).toBeGreaterThan(fruit.power);
    const b = field();
    place(b, foe('necrodancer', 'nd', 5), 6, 3, 'enemy');
    const u = place(b, hero('cadence'), 4, 3);
    b.turn = 1;
    hwStartPhase(b, u, []);
    expect(u.buffs.some((x) => x.id === 'hwOffBeat')).toBe(true);
    expect(forecast(b, u, u, b.units[0]).attacker.canAttack).toBe(false);
  });

  it('summons fade and charges clear when the battle ends', () => {
    const b = field();
    const lana = place(b, hero('lana'), 2, 3);
    cast(b, lana, 'summoningGateSpell');
    expect(b.units.some((u) => u.hwKind === 'gate')).toBe(true);
    lana.hwRhythm = 3;
    warriorsBeforeFinish(b);
    expect(b.units.some((u) => u.hwTemp !== undefined)).toBe(false);
    expect(lana.hwRhythm).toBeUndefined();
    // A fresh phase ticks the summon timers down.
    const c = field();
    const l2 = place(c, hero('lana'), 2, 3);
    cast(c, l2, 'summoningGateSpell');
    const s = c.units.find((u) => u.hwKind === 'gate')!;
    for (let i = 0; i < 5; i++) { c.turn++; startPhase(c, 'player'); }
    expect(c.units.includes(s)).toBe(false);
  });
});

describe('The Four Wars route', () => {
  it('each region\'s boss recruits its game\'s heroes and itself, then sends you on', () => {
    const run = newRun(9, 'linkle', 'warriors');
    const b = field();
    b.nodeType = 'boss';
    b.world = 'valleyOfSeersHW';
    const cia = makeEnemy(BOSSES.ciaBoss, b.world, 3, 'cia1', rng());
    cia.team = 'enemy'; cia.bossId = 'ciaBoss';
    b.fallen.push(cia);
    run.region = 'valleyOfSeersHW';
    const lines = warriorsAfterBattle(run, b, true, rng());
    expect(lines.length).toBeGreaterThan(0);
    expect(run.roster.some((u) => u.templateId === 'lana')).toBe(true);
    expect(run.roster.some((u) => u.templateId === 'cia')).toBe(true);
    expect(warriorsRegionOptions(run, rng())).toEqual(['hyruleFieldAoC']);
    run.region = 'ancientHyruleAoI';
    b.world = 'ancientHyruleAoI';
    warriorsAfterBattle(run, b, true, rng());
    expect(run.roster.filter((u) => ANCIENT_SAGES.includes(u.templateId ?? '')).length).toBe(1);
    run.region = 'ganonsCastleHW';
    b.world = 'ganonsCastleHW';
    warriorsAfterBattle(run, b, true, rng());
    expect(warriorsOf(run).done).toBe(true);
  });
});

describe('Hyrule Warriors supports', () => {
  it('registers the pairs, the shared Volga form and the ten groups', () => {
    expect(SUPPORT_REGISTRY.filter((p) => p.game === 'warriors').length).toBe(67);
    expect(pairDef('yves', 'dekuLink')?.form).toBe('dekuLink');
    for (const id of ['twoHalves', 'armyOfDarkness', 'futureRestored', 'gloryToTheYiga', 'prophecyOfCalamity', 'wanderingCompanions', 'ancientSagesHW', 'corruptedMachines',
      'grandEnsemble', 'masterfulMusicians']) {
      const g = GROUP_SUPPORTS.find((x) => x.id === id);
      expect(g, id).toBeDefined();
      for (const m of g!.members) expect(TEMPLATES[m], `${id}: ${m}`).toBeDefined();
    }
  });
});
