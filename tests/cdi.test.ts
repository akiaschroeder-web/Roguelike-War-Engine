import { describe, expect, it } from 'vitest';
import { ABILITIES, ART_VARIANTS, BOSSES, COMMANDERS, ENEMIES, EVENTS, GEAR, ITEMS, QUEST_ITEMS, REGION_BOSSES, ROSTERS, SKILLS, TEMPLATES, WEAPONS, WORLDS, artFor } from '../src/data/registry';
import { CDI_ESCORTS, CDI_IDS, CDI_ROUTE, CDI_ROUTE_BOSSES } from '../src/content/cdi';
import { DIC_IDS } from '../src/content/dic';
import { GROUP_SUPPORTS, SUPPORT_REGISTRY, pairDef } from '../src/content/supports';
import { abilityTargets, abilityTiles, castAbility, enemyAutoTransform, knownAbilities, needsTarget, needsTile, unusableReason } from '../src/engine/abilities';
import { planAction } from '../src/engine/ai';
import { checkResult, createBattle, moveUnit } from '../src/engine/battle';
import { startPhase } from '../src/engine/battle';
import { cdAfterCombat, cdAfterHit, cdMods, cdMultiplier, cdOnKill, cdOnMiss, cdOnStrike, cdSaveFromDeath, cdState, cdiBeforeFinish, useCdiItem } from '../src/engine/cdi';
import { cdiAfterBattle, cdiCampOptions, cdiOf, cdiRegionOptions, doCdiCamp, morshuPrice } from '../src/engine/cdiRun';
import { forecast, resolveCombat } from '../src/engine/combat';
import { useItem } from '../src/engine/items';
import { RNG } from '../src/engine/rng';
import { merchantDiscount, newRun, TOUR_NAMES, TOUR_ORDER } from '../src/engine/run';
import { makeEnemy, makeHero, packSize, prepareForBattle } from '../src/engine/units';
import type { Battle, Terrain, Unit } from '../src/engine/types';

const rng = (s = 11) => new RNG(s);
function field(w = 12, h = 8, world = 'koridaiCDI'): Battle {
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
const foe = (id: string, uid = id, lvl = 3) => makeEnemy(ENEMIES[id] ?? BOSSES[id], 'koridaiCDI', lvl, uid, rng());
const cast = (b: Battle, u: Unit, id: string, t?: Unit, at?: { x: number; y: number }) => castAbility(b, u, id, rng(), t?.uid, at);

const CDI_UNITS = ['linkCDI', 'gwonam', 'goronu', 'glutko', 'militron', 'zeldaCDI', 'kingHarkinian', 'morshu', 'impaCDI', 'dukeOnkled', 'omfak', 'hectan', 'ganonCDI'];
const DIC_UNITS = ['linkDiC', 'zeldaDiC', 'spryte', 'ganonDiC', 'sing'];

describe('CD-i and DiC content', () => {
  it('registers the 13 CD-i and 5 DiC units with the docs\' stats and art', () => {
    expect(CDI_IDS).toEqual(CDI_UNITS);
    expect(DIC_IDS).toEqual(DIC_UNITS);
    for (const id of [...CDI_UNITS, ...DIC_UNITS]) { expect(TEMPLATES[id], id).toBeDefined(); expect(artFor(id), id).toBe(id); }
    expect(TEMPLATES.linkCDI.stats).toEqual({ hp: 32, str: 17, mag: 8, skl: 16, spd: 17, def: 12, res: 10, lck: 22, con: 9, mov: 6, sta: 40, mp: 25 });
    expect(TEMPLATES.ganonCDI.stats).toMatchObject({ hp: 105, mag: 38, res: 32, mp: 100 });
    expect(TEMPLATES.glutko.size).toBe(3);
    expect(TEMPLATES.ganonCDI.size).toBe(2);
    expect(TEMPLATES.spryte.size).toBe(0);
    expect(TEMPLATES.ganonDiC.stats).toMatchObject({ hp: 95, mag: 38, mp: 110 });
    // King Harkinian is one entry, with the animated look as an alt art.
    expect(ART_VARIANTS.kingHarkinian).toEqual(['kingHarkinian', 'harkinianDiC']);
    expect(artFor('goronuBoss')).toBe('goronu');
  });

  it('every kit refers to real abilities, skills, weapons and gear; every unit is recruitable', () => {
    for (const id of [...CDI_UNITS, ...DIC_UNITS]) {
      const t = TEMPLATES[id];
      for (const a of t.abilities ?? []) expect(ABILITIES[a], `${id}: ${a}`).toBeDefined();
      for (const w of t.weapons) expect(WEAPONS[w], `${id}: ${w}`).toBeDefined();
      if (t.skill) expect(SKILLS[t.skill], `${id}: ${t.skill}`).toBeDefined();
    }
    for (const id of ['smartSword', 'powerSword', 'wandOfGamelon', 'bookOfKoridai', 'bookOfGamelon', 'harkiniansSword', 'goronusStaff', 'magicalZapSword', 'princessBow', 'sprytesFairyWand', 'singsLute'])
      expect(WEAPONS[id], id).toBeDefined();
    for (const id of ['militronsArmor', 'gwonamsMagicCarpet', 'morshusMerchantVest', 'morshusMerchantPack', 'royalCrownOfHyrule', 'ganonsDarkRobes', 'shroud', 'wingedHelmet',
      'princessAdventuringClothes', 'ganonsSorcererRobes', 'evilJar']) expect(GEAR[id], id).toBeDefined();
    for (const id of ['climbingRope', 'magicLantern', 'bellCDI', 'magicCloak', 'royalDinner', 'sacredSignOfKoridai', 'waterOfLife', 'lanternOil', 'bomb']) expect(ITEMS[id], id).toBeDefined();
    for (let n = 1; n <= 7; n++) expect(QUEST_ITEMS[`celestialSign${n}`]).toBeDefined();
    expect(WEAPONS.smartSword.might).toBe(23); expect(WEAPONS.wandOfGamelon.might).toBe(26); expect(WEAPONS.magicalZapSword.might).toBe(21);
    expect(GEAR.militronsArmor.stats).toMatchObject({ def: 12, res: 4, spd: -2 });
    // The boss forms recruit as their entries; the big villains are their own entries.
    for (const id of ['goronuBoss', 'hectanBoss', 'onkledBoss']) expect(TEMPLATES[id], id).toBeUndefined();
    for (const id of ['glutko', 'militron', 'omfak', 'ganonCDI', 'ganonDiC']) expect(BOSSES[id], id).toBeDefined();
  });

  it('has a nine-region route ending in Ganon\'s Lair, with Hectan beside Ganon', () => {
    expect(CDI_ROUTE.length).toBe(9);
    for (const r of CDI_ROUTE) {
      expect(WORLDS[r]?.campaign).toBe('cdi');
      for (const id of CDI_ROUTE_BOSSES[r]) expect(BOSSES[id], id).toBeDefined();
      for (const id of ROSTERS[r]) expect(ENEMIES[id], `${r}: ${id}`).toBeDefined();
      for (const id of REGION_BOSSES[r]) expect(BOSSES[id], `${r}: ${id}`).toBeDefined();
    }
    expect(CDI_ROUTE_BOSSES.ganonsLairCDI).toEqual(['ganonCDI']);
    expect(CDI_ESCORTS.ganonCDI).toContain('hectanBoss');
    expect(TOUR_ORDER).toContain('cdi');
    expect(TOUR_NAMES.cdi).toBeTruthy();
    for (const e of Object.values(EVENTS).filter((x) => x.regions?.some((r) => CDI_ROUTE.includes(r))))
      for (const c of e.choices) for (const f of c.outcome?.effects ?? []) if (f.kind === 'recruit') for (const id of f.pool) expect(TEMPLATES[id], `${e.id}: ${id}`).toBeDefined();
  });

  it('eight commanders start in the CD-i campaign', () => {
    const ids = ['linkCDI', 'zeldaCDI', 'kingHarkinian', 'morshu', 'ganonCDI', 'linkDiC', 'zeldaDiC', 'ganonDiC'];
    for (const id of ids) {
      const c = COMMANDERS.find((x) => x.heroId === id);
      expect(c?.campaign, id).toBe('cdi');
      const run = newRun(3, id);
      expect(run.campaign).toBe('cdi');
      expect(run.region).toBe('koridaiCDI');
      expect(run.roster.map((u) => u.templateId)).toEqual([id, ...c!.units]);
    }
    expect(newRun(3, 'morshu').rupees).toBe(700);
  });
});

describe('CD-i kits', () => {
  it('Link\'s Adventure Awaits, King Harkinian\'s My Boy and Goronu\'s dead', () => {
    const b = field();
    const link = place(b, hero('linkCDI'), 2, 2);
    const king = place(b, hero('kingHarkinian'), 3, 2);
    const e = place(b, foe('moblin', 'm'), 2, 3, 'enemy');
    startPhase(b, 'player');
    expect(link.buffs.some((x) => x.id === 'cdiAdventure')).toBe(true);
    expect(cdMods(b, link, link, e, true).str).toBeGreaterThanOrEqual(3);
    expect(cdMods(b, king, king, e, true).str).toBe(0);
    b.turn = 4; startPhase(b, 'player');
    expect(link.buffs.some((x) => x.id === 'cdiAdventure')).toBe(false);
    const c = field();
    const goronu = place(c, hero('goronu'), 2, 2);
    const st = place(c, foe('stalfos', 's'), 3, 2);
    st.team = 'player';
    const v = place(c, foe('moblin', 'v'), 3, 3, 'enemy');
    expect(cdMods(c, st, st, v, true)).toMatchObject({ str: 3, mag: 3 });
    void goronu;
  });

  it('Militron\'s armour holds until it breaks; Hectan\'s illusion takes the first blow', () => {
    const b = field();
    const mil = place(b, hero('militron'), 4, 2, 'enemy');
    const link = place(b, hero('linkCDI'), 3, 2);
    expect(cdMultiplier(b, link, mil, false, WEAPONS.smartSword, undefined, true, 1)).toBeCloseTo(0.7);
    expect(cdMultiplier(b, link, mil, false, WEAPONS.powerSword, undefined, true, 1)).toBeCloseTo(0.7 * 1.3);
    mil.hp = Math.floor(mil.stats.hp / 2) - 1;
    cdAfterHit(b, link, mil, 5, WEAPONS.smartSword);
    expect(mil.cdArmorBroken).toBe(true);
    expect(cdMultiplier(b, link, mil, false, WEAPONS.smartSword, undefined, true, 1)).toBe(1);
    const h = place(b, hero('hectan'), 6, 6, 'enemy');
    expect(cdOnStrike(b, link, h, 20).dmg).toBe(0);
    expect(cdOnStrike(b, link, h, 20).dmg).toBe(20);
    cdiBeforeFinish(b);
    expect(h.cdIllusionUsed).toBeUndefined();
  });

  it('Ganon\'s Pit: smaller player units he defeats leave the battle for 3 turns and come back', () => {
    const b = field();
    const ganon = place(b, hero('ganonCDI'), 5, 2, 'enemy');
    const sol = place(b, hero('hyruleSoldier', 'sol'), 4, 2);
    place(b, hero('linkCDI'), 0, 0);
    cdState(b);
    const saved = cdSaveFromDeath(b, sol, ganon);
    expect(saved).not.toBeNull();
    sol.hp = 1;
    cdAfterCombat(b, ganon, sol);
    expect(b.units.includes(sol)).toBe(false);
    expect(cdState(b).pit.length).toBe(1);
    for (let i = 0; i < 3; i++) { b.turn++; startPhase(b, 'player'); }
    expect(b.units.includes(sol)).toBe(true);
    // The Pit ability (player Ganon) and the battle's end return what's left.
    const c = field();
    const g2 = place(c, hero('ganonCDI'), 2, 2);
    const v = place(c, foe('moblin', 'v'), 4, 2, 'enemy');
    v.size = 1;
    v.hp = 3;
    expect(unusableReason(c, g2, ABILITIES.thePitCDI)).toBeNull();
    cast(c, g2, 'thePitCDI', v);
    expect(c.units.includes(v)).toBe(false);
    const sol2 = place(c, hero('hyruleSoldier', 'sol2'), 6, 6);
    c.units = c.units.filter((x) => x !== sol2);
    cdState(c).pit.push({ unit: sol2, turns: 3, x: 6, y: 6 });
    cdiBeforeFinish(c);
    expect(c.units.includes(sol2)).toBe(true);
    expect(c.units.includes(v)).toBe(false);
  });

  it('Treacherous Allegiance, the Books against Ganon, Zelda\'s wand against the dark', () => {
    const b = field();
    const duke = place(b, hero('dukeOnkled'), 2, 2);
    const ally = place(b, hero('linkCDI'), 4, 3);
    const e = place(b, foe('moblin', 'm'), 3, 3, 'enemy');
    expect(cdMultiplier(b, duke, e, false, WEAPONS.onkledsNobleSword, undefined, true, 1)).toBe(1);
    cdAfterHit(b, ally, e, 5, WEAPONS.smartSword);
    expect(cdMultiplier(b, duke, e, false, WEAPONS.onkledsNobleSword, undefined, true, 1)).toBeCloseTo(1.3);
    const ganon = place(b, hero('ganonCDI'), 8, 2, 'enemy');
    expect(cdMultiplier(b, ally, ganon, true, WEAPONS.bookOfKoridai, 'light', true, 2)).toBeCloseTo(2);
    expect(cdMultiplier(b, ally, ganon, true, WEAPONS.bookOfGamelon, 'light', true, 2)).toBeCloseTo(1.5);
    const z = place(b, hero('zeldaCDI'), 7, 3);
    expect(cdMultiplier(b, z, ganon, true, WEAPONS.wandOfGamelon, 'light', true, 2)).toBeCloseTo(1.25);
  });

  it('Morshu hands out his stock (paid for after the battle); Glutko swallows; Goronu raises the dead', () => {
    const b = field();
    const morshu = place(b, hero('morshu'), 2, 2);
    const sol = place(b, hero('hyruleSoldier', 'sol'), 3, 2);
    sol.pack = [];
    cast(b, morshu, 'bombSale', sol);
    expect(sol.pack.some((p) => p.id === 'bomb')).toBe(true);
    expect(cdState(b).supplies).toBe(30);
    const link = place(b, hero('linkCDI'), 5, 5);
    link.pack = [{ id: 'bomb', uses: 1 }];
    const e = place(b, foe('moblin', 'e'), 7, 5, 'enemy');
    expect(unusableReason(b, link, ABILITIES.bombTossCDI)).toBeNull();
    cast(b, link, 'bombTossCDI', undefined, { x: 7, y: 5 });
    expect(link.pack.length).toBe(0);
    expect(e.hp).toBeLessThan(e.stats.hp);
    const run = newRun(1, 'morshu', 'cdi');
    const before = run.rupees;
    cdiAfterBattle(run, b, false, rng());
    expect(run.rupees).toBe(before - 30);
    const c = field();
    const glutko = place(c, hero('glutko'), 2, 2);
    const v = place(c, foe('keese', 'k'), 5, 2, 'enemy');
    v.hp = 1;
    expect(unusableReason(c, glutko, ABILITIES.swallowCDI)).toBeNull();
    cast(c, glutko, 'swallowCDI', v);
    expect(c.units.includes(v)).toBe(false);
    const g = place(c, hero('goronu'), 8, 6);
    cast(c, g, 'boneSummoning');
    expect(c.units.some((x) => x.cdOwner === g.uid)).toBe(true);
    cdiBeforeFinish(c);
    expect(c.units.some((x) => x.cdTemp !== undefined)).toBe(false);
  });

  it('food: Royal Dinner, Dinner Time and the King\'s command', () => {
    const b = field();
    b.bonus = 'royalFeast';
    const link = place(b, hero('linkCDI'), 2, 2);
    link.hp = 1;
    link.pack = [{ id: 'royalDinner', uses: 1 }];
    useCdiItem(b, link, 'royalDinner');
    expect(link.hp).toBe(Math.min(link.stats.hp, 1 + Math.ceil(link.stats.hp * 0.75)));
    link.hp = 1;
    link.pack = [{ id: 'redPotion', uses: 1 }];
    cast(b, link, 'dinnerTime');
    expect(link.hp).toBeGreaterThanOrEqual(Math.min(link.stats.hp, 1 + ITEMS.redPotion.power * 3));
    expect(link.pack.length).toBe(0);
    // A Merchant Pack adds three pack slots.
    const m = hero('morshu');
    m.gear.acc1 = 'morshusMerchantPack';
    expect(packSize(m)).toBe(9);
    void useItem;
  });
});

describe('DiC kits', () => {
  it('"Excuse me, princess!"; Independent Princess; Spryte\'s Fairy Affection', () => {
    const b = field();
    const link = place(b, hero('linkDiC'), 2, 2);
    const sol = place(b, hero('hyruleSoldier', 'sol'), 3, 2);
    cdOnMiss(b, sol);
    expect(link.buffs.find((x) => x.id === 'cdiExcuse')?.stats).toMatchObject({ str: 3, skl: 3 });
    const zelda = place(b, hero('zeldaDiC'), 9, 6);
    const e = place(b, foe('moblin', 'e'), 9, 5, 'enemy');
    expect(cdMods(b, zelda, zelda, e, true)).toMatchObject({ str: 4, skl: 4, spd: 4 });
    expect(cdMods(b, zelda, { x: 4, y: 2 }, e, true).str).toBe(0);
    const spryte = place(b, hero('spryte'), 2, 2);
    expect(spryte.micro).toBe(true);
    link.hp -= 5;
    startPhase(b, 'player');
    expect(link.buffs.some((x) => x.id === 'cdiFairyAffection')).toBe(true);
  });

  it('Protective Spark and Heroic Rescue intercept the next attack; Shield Deflection reflects', () => {
    const b = field();
    const spryte = place(b, hero('spryte'), 2, 2);
    const link = place(b, hero('linkDiC'), 2, 2);
    cast(b, spryte, 'protectiveSpark', spryte);
    expect(link.buffs.some((x) => x.id === 'cdiWard')).toBe(true);
    const e = place(b, foe('moblin', 'e'), 2, 3, 'enemy');
    expect(cdOnStrike(b, e, link, 10).dmg).toBe(0);
    expect(cdOnStrike(b, e, link, 10).dmg).toBe(10);
    cast(b, link, 'shieldDeflection');
    const archer = place(b, foe('moblin', 'a'), 2, 6, 'enemy');
    const hp = archer.hp;
    expect(cdOnStrike(b, archer, link, 10).dmg).toBe(0);
    expect(archer.hp).toBe(hp - 5);
  });

  it('the Evil Jar stores fallen monsters and lets them out again', () => {
    const b = field();
    b.bonus = 'evilJarMaster';
    const ganon = place(b, hero('ganonDiC'), 2, 2);
    for (let i = 0; i < 20 && !(cdState(b).jar[ganon.uid]?.length); i++) {
      const m = place(b, hero('moblin', `mob${i}`), 4, 4);
      cdOnKill(b, place(b, foe('moblin', `x${i}`), 6, 6, 'enemy'), m);
      b.units = b.units.filter((x) => x !== m);
    }
    expect(cdState(b).jar[ganon.uid]?.length).toBe(1);
    expect(unusableReason(b, ganon, ABILITIES.evilJarRelease)).toBeNull();
    cast(b, ganon, 'evilJarRelease');
    const out = b.units.find((x) => x.cdOwner === ganon.uid);
    expect(out?.hp).toBeLessThanOrEqual(Math.ceil((out?.stats.hp ?? 0) / 2));
  });

  it('commander bonuses: Sword Zap Corps and Princess Archery', () => {
    const b = field();
    const link = place(b, hero('linkDiC'), 2, 2);
    const e = place(b, foe('moblin', 'e'), 2, 5, 'enemy');
    b.bonus = 'swordZapCorps';
    expect(cdMultiplier(b, link, e, true, WEAPONS.magicalZapSword, undefined, true, 3)).toBeCloseTo(1.25);
    b.bonus = 'princessArchery';
    expect(cdMods(b, link, link, e, true).hit).toBeGreaterThanOrEqual(15);
    expect(forecast(b, link, link, e).attacker.canAttack).toBe(true);
  });
});

describe('Every kit in play', () => {
  it('every CD-i and DiC ability can be cast where it is usable', () => {
    for (const id of [...CDI_UNITS, ...DIC_UNITS, 'goronuBoss', 'hectanBoss', 'onkledBoss']) {
      const b = field(14, 10);
      const u = BOSSES[id] && !TEMPLATES[id] ? place(b, makeEnemy(BOSSES[id], b.world, 6, id, rng()), 5, 4) : place(b, hero(id, id, 8), 5, 4);
      u.team = 'player';
      u.pack = [{ id: 'bomb', uses: 2 }, { id: 'redPotion', uses: 1 }];
      const ally = place(b, hero('hyruleSoldier', 'al'), 4, 4);
      ally.acted = true;
      place(b, hero('stalfos', 'sk'), 4, 5);
      const e1 = place(b, foe('moblin', 'e1'), 5 + u.size, 4, 'enemy');
      place(b, foe('keese', 'e2'), 9, 7, 'enemy');
      e1.hp = 4;
      for (const def of knownAbilities(u)) {
        u.mp = u.stats.mp; u.sta = u.stats.sta; u.cooldowns = {}; u.usedAbilities = []; u.cdIllusionUsed = true;
        if (unusableReason(b, u, def)) continue;
        const t = needsTarget(def) ? abilityTargets(b, u, def)[0] : undefined;
        const at = needsTile(def) ? abilityTiles(b, u, def)[0] : undefined;
        expect(() => castAbility(b, u, def.id, rng(), t?.uid, at), `${id}: ${def.id}`).not.toThrow();
      }
    }
  });

  it('battles in every CD-i region set up and play a few rounds (villains casting) without errors', () => {
    for (const [i, world] of CDI_ROUTE.entries()) {
      for (const nodeType of ['battle', 'boss'] as const) {
        const roster = ['linkCDI', 'zeldaCDI', 'morshu', 'spryte', 'linkDiC'].map((id, k) => makeHero(id, `p${k}`, 6, rng(i + k)));
        const boss = nodeType === 'boss' ? BOSSES[CDI_ROUTE_BOSSES[world][0]] : undefined;
        const b = createBattle({ world, nodeType, depth: 4 + i, roster, seed: 100 + i, healMult: 1, boss } as never);
        expect(b.units.some((u) => u.team === 'enemy'), world).toBe(true);
        const r = rng(i);
        for (let turn = 0; turn < 3 && !checkResult(b); turn++) {
          for (const team of ['player', 'enemy'] as const) {
            startPhase(b, team);
            for (const u of b.units.filter((x) => x.team === team)) {
              if (!b.units.includes(u) || u.acted) continue;
              if (team === 'enemy' && enemyAutoTransform(b, u, r)) { u.acted = true; continue; }
              const plan = planAction(b, u);
              moveUnit(u, plan.dest.x, plan.dest.y, plan.path.length - 1);
              const t = plan.action && b.units.find((x) => x.uid === plan.action!.target);
              if (t && plan.action!.type === 'attack') resolveCombat(b, u, t, r, plan.action!.weaponId);
              u.acted = true;
              if (checkResult(b)) break;
            }
          }
          b.turn++;
        }
        cdiBeforeFinish(b);
      }
    }
  });
});

describe('The CD-i route and Morshu\'s Shop', () => {
  it('each region\'s boss recruits its heroes and itself, then sends you on; Tolemac gives Celestial Signs', () => {
    const run = newRun(9, 'linkCDI', 'cdi');
    const b = field();
    b.nodeType = 'boss';
    const a = makeEnemy(BOSSES.aquamentus, b.world, 3, 'aq', rng());
    a.team = 'enemy'; a.bossId = 'aquamentus';
    b.fallen.push(a);
    const lines = cdiAfterBattle(run, b, true, rng());
    expect(lines.length).toBeGreaterThan(0);
    expect(run.roster.some((u) => u.templateId === 'gwonam')).toBe(true);
    run.region = 'koridaiCDI';
    expect(cdiRegionOptions(run, rng())).toEqual(['goronuCDI']);
    run.region = 'tolemacCDI';
    b.world = 'tolemacCDI';
    cdiAfterBattle(run, b, true, rng());
    expect(run.questItems).toContain('celestialSign1');
    expect(run.roster.some((u) => u.templateId === 'zeldaCDI')).toBe(true);
    run.region = 'ganonsLairCDI';
    b.world = 'ganonsLairCDI';
    cdiAfterBattle(run, b, true, rng());
    expect(cdiOf(run).done).toBe(true);
    expect(run.roster.some((u) => u.templateId === 'ganonCDI')).toBe(true);
  });

  it('Morshu\'s Shop sells, bulk-discounts, trades and gives no credit', () => {
    const run = newRun(4, 'linkCDI', 'cdi');
    run.rupees = 1000;
    const opts = cdiCampOptions(run, 'camp');
    expect(opts.map((o) => o.key)).toEqual(['lampOilRopeBombs', 'buyOne', 'buyBulk', 'trade']);
    expect(morshuPrice(run, 'bomb', 3)).toBeLessThan(morshuPrice(run, 'bomb') * 3);
    doCdiCamp(run, 'lampOilRopeBombs', rng());
    expect(run.convoy).toEqual(expect.arrayContaining(['lanternOil', 'climbingRope', 'bomb']));
    run.convoy.push('powerSword');
    const n = run.convoy.length;
    expect(doCdiCamp(run, 'trade', rng(), undefined, 'powerSword')).toMatch(/Morshu/);
    expect(run.convoy.length).toBe(n - 1 + 4);
    expect(cdiCampOptions(run, 'camp').find((o) => o.key === 'trade')!.ok).toBe(false);
    run.rupees = 0;
    expect(doCdiCamp(run, 'buyOne', rng(), undefined, 'magicLantern')).toMatch(/credit/);
    // Morshu in the army: a merchant discount everywhere.
    run.roster.push(makeHero('morshu', 'mo', 3, rng()));
    expect(merchantDiscount(run)).toBeGreaterThanOrEqual(20);
  });
});

describe('CD-i and DiC supports', () => {
  it('registers the pairs and the nine groups', () => {
    expect(SUPPORT_REGISTRY.filter((p) => p.game === 'cdi').length).toBe(37);
    expect(pairDef('morshu', 'ravio')?.max).toBe('S');
    expect(pairDef('spryte', 'navi')?.max).toBe('S');
    expect(pairDef('goronuBoss', 'igosDuIkana')?.max).toBe('S');
    for (const id of ['dinnerAtTheCastle', 'facesOfAdventure', 'rupeesOnlyGroup', 'facesOfEvilCDI', 'kingsOfHyrule', 'adventuresInHyrule', 'classicHeroes', 'fairyCompanions', 'evilIncarnate']) {
      const g = GROUP_SUPPORTS.find((x) => x.id === id);
      expect(g, id).toBeDefined();
      for (const m of g!.members) expect(TEMPLATES[m], `${id}: ${m}`).toBeDefined();
    }
  });
});
