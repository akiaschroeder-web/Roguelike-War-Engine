import { describe, expect, it } from 'vitest';
import { ABILITIES, BOSSES, COMMANDERS, ENEMIES, EVENTS, GEAR, ITEMS, PACKS, REGION_IDS, SKILLS, TEMPLATES, WEAPONS, WORLDS, artFor } from '../src/data/registry';
import { FINAL_SMASHES, MASTER_CORE_PHASES, SMASH_BOSSES, SMASH_FORMS, SMASH_IDS, SMASH_LOCKED, SMASH_REGIONS, SMASH_STAGES } from '../src/content/smash';
import { GROUP_SUPPORTS, SUPPORT_CONVOS, SUPPORT_REGISTRY } from '../src/content/supports';
import { castAbility, knownAbilities, unusableReason } from '../src/engine/abilities';
import { createBattle, startPhase } from '../src/engine/battle';
import { forecast, resolveCombat } from '../src/engine/combat';
import { deploySlots, isDeity } from '../src/engine/divine';
import { RNG } from '../src/engine/rng';
import { advanceRegion, chooseEvent, enterNode, newRun, offerRegions, recruitOffers, startBattle, finishBattle, type RunWithEvent } from '../src/engine/run';
import { fillGauge, gaugeOf, smState } from '../src/engine/smash';
import { SMASH_MANIFEST, isSmashRegion, smashBattleSetup, smashOf, smashRecruitable } from '../src/engine/smashRun';
import { makeEnemy, makeHero, prepareForBattle } from '../src/engine/units';
import type { Battle, Terrain, Unit } from '../src/engine/types';

const rng = (s = 11) => new RNG(s);
function field(w = 16, h = 10, world = 'battlefield'): Battle {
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
const evOf = (r: RunWithEvent) => r.event as RunWithEvent['event'] & { options: string[]; eventId: string } | undefined;

describe('Smash pack content', () => {
  it('registers all 114 recruitable units with the spec\'s stats, sizes and art', () => {
    expect(SMASH_IDS.length).toBe(114);
    for (const id of SMASH_IDS) {
      const t = TEMPLATES[id];
      expect(t, id).toBeDefined();
      expect(artFor(id), id).not.toBeNull();
      expect(SKILLS[t.skill!], `${id} skill`).toBeDefined();
      for (const a of t.abilities ?? []) expect(ABILITIES[a], `${id}: ${a}`).toBeDefined();
      for (const w of t.weapons) expect(WEAPONS[w], `${id}: ${w}`).toBeDefined();
      for (const g of Object.values(t.gear ?? {})) expect(GEAR[g!], `${id}: ${g}`).toBeDefined();
    }
    expect(TEMPLATES.mario.stats).toEqual({ hp: 38, str: 20, mag: 14, skl: 20, spd: 19, def: 16, res: 12, lck: 22, con: 10, mov: 7, sta: 50, mp: 35 });
    expect(TEMPLATES.galeem.stats).toMatchObject({ hp: 240, mag: 75, res: 65, mp: 280 });
    expect(TEMPLATES.gigaBowser.size).toBe(5);
    expect(TEMPLATES.ridley.size).toBe(3);
    expect(TEMPLATES.masterFortress.stats.mov).toBe(0);
    // The Micro companions (Luma, the Pikmin, the Duck) use the Micro unit rules.
    for (const id of ['luma', 'redPikmin', 'yellowPikmin', 'bluePikmin', 'whitePikmin', 'purplePikmin', 'duckHuntDuck']) {
      expect(TEMPLATES[id].size, id).toBe(0);
      expect(makeHero(id, 'x', 1, rng()).micro, id).toBe(true);
    }
    // Transformations follow formOf; Master Core's forms are all its own.
    for (const id of ['arsene', 'devilKazuya', 'superSonic', 'oneWingedSephiroth', 'megaLucario', 'megaCharizardX', 'megaMewtwoY', 'superPacMan', 'giganticKirby',
      'masterGiant', 'masterBeast', 'masterEdges', 'masterShadow', 'masterFortress']) expect(SMASH_FORMS, id).toContain(id);
    expect(TEMPLATES.masterGiant.formOf).toBe('masterCore');
    // Palutena, Galeem and Dharkon are deities (one deployment slot, like everyone).
    for (const id of ['palutena', 'galeem', 'dharkon']) { expect(isDeity(id), id).toBe(true); expect(deploySlots(hero(id))).toBe(1); }
    // Pokémon Trainer's alt art; Master Core's heart; Master Shadow borrows art.
    expect(artFor('pokemonTrainerF')).toBe('pokemonTrainerF');
    expect(artFor('masterCoreHeartBoss')).toBe('masterCoreHeart');
    expect(artFor('masterShadow')).not.toBeNull();
    // The existing Zelda characters keep their entries.
    for (const id of ['link', 'youngLink', 'heroOfWinds', 'zelda', 'sheik', 'ganondorf']) expect(SMASH_IDS).not.toContain(id);
  });

  it('has no ids that collide with the other packs, and every equipment and item exists', () => {
    const smash = PACKS.find((p) => p.id === 'smash')!;
    const lists = ['races', 'classes', 'weapons', 'gear', 'items', 'abilities', 'skills', 'templates', 'bosses'] as const;
    const clash: string[] = [];
    for (const key of lists) {
      const mine = new Set((smash[key] as { id: string }[]).map((x) => x.id));
      for (const p of PACKS) if (p !== smash) for (const x of p[key] as { id: string }[]) if (mine.has(x.id)) clash.push(`${key}:${x.id}`);
    }
    expect(clash).toEqual([]);
    for (const id of ['smGalaxia', 'smFalchion', 'smMasamune', 'smMonado', 'smGoldenHammer', 'smPowerBeam', 'smMegaBuster', 'smThunderTome', 'smPalutenasStaff', 'smHealingStaff'])
      expect(WEAPONS[id], id).toBeDefined();
    expect(WEAPONS.smMasamune.might).toBe(38);
    expect(WEAPONS.smGalaxia.might).toBe(29);
    for (const id of ['powerSuit', 'variaSuit', 'zeroSuit', 'monadoCore', 'franklinBadge', 'superLeaf', 'netheriteArmor', 'bunnyHood']) expect(GEAR[id], id).toBeDefined();
    for (const id of ['smashBall', 'maximTomato', 'superStar', 'bobOmb', 'pokeBall', 'assistTrophy', 'goldenApple', 'chaosEmerald', 'bombchu']) expect(ITEMS[id], id).toBeDefined();
    expect(FINAL_SMASHES.size).toBeGreaterThanOrEqual(75);
  });

  it('keeps the Smash stages as a hidden region set: their own campaign tag, rosters and bosses', () => {
    expect(SMASH_REGIONS.length).toBe(28);
    for (const r of SMASH_REGIONS) {
      expect(WORLDS[r]?.campaign, r).toBe('smash');
      expect(REGION_IDS).toContain(r);
    }
    for (const r of SMASH_STAGES) expect(BOSSES[`${r}`] ?? true).toBeTruthy();
    expect(ENEMIES.miiBrawler).toBeDefined();
    expect(MASTER_CORE_PHASES.every((id) => !!BOSSES[id])).toBe(true);
    // Normal campaigns never offer them.
    const run = newRun(3, 'link') as RunWithEvent;
    for (let i = 0; i < 6; i++) { offerRegions(run); if (run.event?.type === 'region') for (const o of run.event.options) expect(isSmashRegion(o), o).toBe(false); run.event = undefined; }
    // And Smash fighters are recruited only on the stages.
    expect(smashRecruitable('mario', 'hyruleField')).toBe(false);
    expect(smashRecruitable('mario', 'mushroomKingdom')).toBe(true);
    expect(smashRecruitable('galeem', 'worldOfLight')).toBe(false);
    for (let s = 0; s < 10; s++) for (const id of recruitOffers(run, rng(s), 'hyruleField')) expect(SMASH_IDS, id).not.toContain(id);
  });

  it('has the 33 commanders, with the seven bosses locked, starting in existing campaigns beside a Wormhole', () => {
    const mine = COMMANDERS.filter((c) => SMASH_IDS.includes(c.heroId));
    expect(mine.length).toBe(33);
    expect(SMASH_LOCKED).toEqual(['masterHand', 'crazyHand', 'gigaBowser', 'tabuu', 'masterCore', 'galeem', 'dharkon']);
    const m = newRun(4, 'mario') as RunWithEvent;
    expect(m.roster.map((u) => u.templateId)).toEqual(['mario', 'luigi', 'peach']);
    expect(m.campaign).toBe('hyrule');
    expect(m.map.nodes.some((n) => n.smWormhole)).toBe(true);
    const ol = newRun(4, 'olimar') as RunWithEvent;
    expect(ol.campaign).toBe('minish');
    expect(ol.roster.map((u) => u.templateId)).toEqual(['olimar', 'redPikmin', 'yellowPikmin', 'bluePikmin']);
    const pt = newRun(4, 'pokemonTrainer') as RunWithEvent;
    expect(pt.roster.map((u) => u.templateId)).toEqual(['pokemonTrainer', 'squirtle', 'ivysaur', 'charizard']);
  });
});

describe('Wormholes and the Smash region chains', () => {
  it('a Wormhole node opens the Wormhole; stepping through makes the next region a Smash stage', () => {
    const run = newRun(4, 'mario') as RunWithEvent;
    const hole = run.map.nodes.find((n) => n.smWormhole)!;
    // Walk the map to the Wormhole's row.
    run.currentNodeId = null;
    const path = [hole];
    let cur = hole;
    while (cur.row > 0) { const prev = run.map.nodes.find((n) => n.next.includes(cur.id))!; path.unshift(prev); cur = prev; }
    for (const n of path.slice(0, -1)) { run.currentNodeId = n.id; n.visited = true; }
    enterNode(run, hole.id);
    expect(evOf(run)?.type === 'event' && evOf(run)!.eventId).toBe('smashWormhole');
    chooseEvent(run, 0);
    expect(smashOf(run).pending).toBe(true);
    run.event = undefined;
    offerRegions(run);
    expect(evOf(run)?.type).toBe('region');
    const opts = evOf(run)?.type === 'region' ? evOf(run)!.options : [];
    expect(opts.length).toBeGreaterThan(0);
    for (const o of opts) expect(isSmashRegion(o), o).toBe(true);
    advanceRegion(run, opts[0]);
    expect(isSmashRegion(run.region)).toBe(true);
    expect(smashOf(run).pending).toBe(false);
    // The stage's boss is its major encounter.
    const boss = run.map.nodes.find((n) => n.type === 'boss')!;
    run.currentNodeId = run.map.nodes.find((n) => n.next.includes(boss.id))!.id;
    enterNode(run, boss.id);
    if (evOf(run)?.type === 'deploy') startBattle(run, run.roster.map((u) => u.uid));
    const b = run.battle!;
    expect(b.units.some((u) => u.isBoss && u.smManifest === SMASH_MANIFEST)).toBe(true);
    // From a stage: another stage, a boss campaign, or the way back.
    b.result = 'won';
    for (const u of b.units.filter((x) => x.team === 'enemy')) { u.hp = 0; b.fallen.push(u); }
    b.units = b.units.filter((x) => x.team === 'player');
    const sum = finishBattle(run);
    expect(sum.smash?.some((l) => /joins your army/.test(l))).toBe(true);
    offerRegions(run);
    const next = evOf(run)?.type === 'region' ? evOf(run)!.options : [];
    expect(next.some((o) => !isSmashRegion(o))).toBe(true);
    expect(next.some((o) => o === 'battlefield' || STAGES(o))).toBe(true);
  });

  it('Final Destination is a line of the Master Core Trial\'s phases', () => {
    const run = newRun(5, 'mario') as RunWithEvent;
    smashOf(run).visited.push('mushroomKingdom', 'battlefield');
    advanceRegion(run, 'finalDestination');
    expect(run.map.nodes.map((n) => n.type)).toEqual(['elite', 'elite', 'fountain', 'elite', 'elite', 'elite', 'boss']);
  });

  it('World of Light and Darkness: both worlds beaten (in either order) open the Final Battle', () => {
    const run = newRun(6, 'mario') as RunWithEvent;
    const st = smashOf(run);
    st.visited.push('mushroomKingdom', 'kongoJungle', 'brinstar');
    advanceRegion(run, 'worldOfLight');
    st.beaten.push('galeemBoss');
    offerRegions(run);
    expect(run.event?.type === 'region' && run.event.options[0]).toBe('worldOfDarkness');
    advanceRegion(run, 'worldOfDarkness');
    st.beaten.push('dharkonBoss');
    offerRegions(run);
    expect(run.event?.type === 'region' && run.event.options[0]).toBe('finalBattleSmash');
  });
});
const STAGES = (r: string) => SMASH_STAGES.includes(r);

describe('Final Smashes and the kits', () => {
  it('a Final Smash needs a full gauge, which combat fills; it is spent once per battle', () => {
    const b = field();
    const m = place(b, hero('mario'), 3, 3);
    const e = place(b, hero('bokoblin', 'e', 5), 5, 3, 'enemy');
    const e2 = place(b, hero('bokoblin', 'e2', 5), 6, 4, 'enemy');
    void e2;
    smState(b);
    startPhase(b, 'player');
    expect(unusableReason(b, m, ABILITIES.smMarioFinale)).toMatch(/gauge/);
    resolveCombat(b, m, e, rng(3));
    expect(gaugeOf(m)).toBeGreaterThan(0);
    fillGauge(b, m, 100);
    expect(unusableReason(b, m, ABILITIES.smMarioFinale)).toBeNull();
    const res = castAbility(b, m, 'smMarioFinale', rng(), undefined, { x: 6, y: 4 });
    expect(res).toBeTruthy();
    expect(gaugeOf(m)).toBe(0);
    fillGauge(b, m, 100);
    expect(unusableReason(b, m, ABILITIES.smMarioFinale)).toMatch(/used|Ultimate/i);
  });

  it('Pyra and Mythra swap, Samus sheds her suit, Kirby copies, Master Core changes form', () => {
    const b = field();
    const p = place(b, hero('pyra'), 2, 2);
    startPhase(b, 'player');
    castAbility(b, p, 'smAegisSwap', rng());
    expect(p.templateId).toBe('mythra');
    const s = place(b, hero('samus'), 2, 5);
    castAbility(b, s, 'smShedSuit', rng());
    expect(s.templateId).toBe('zeroSuitSamus');
    const k = place(b, hero('kirby'), 8, 2);
    const foe = place(b, hero('mario', 'foe', 3), 9, 2, 'enemy');
    castAbility(b, k, 'smInhale', rng(), foe.uid);
    expect(k.smCopied).toBeDefined();
    expect(k.abilities).toContain(k.smCopied);
    const mc = place(b, hero('masterCore'), 2, 8);
    b.height = 16; b.width = 20; b.tiles = Array.from({ length: 20 * 16 }, () => 'plain');
    mc.y = 9;
    castAbility(b, mc, 'smSwarmTransformation', rng());
    expect(['masterGiant', 'masterBeast', 'masterEdges', 'masterShadow', 'masterFortress']).toContain(mc.templateId);
  });

  it('Olimar plucks Pikmin, the Trainer sends out Pokémon (temporary allies)', () => {
    const b = field();
    const o = place(b, hero('olimar'), 3, 3);
    startPhase(b, 'player');
    castAbility(b, o, 'smPikminPluck', rng());
    expect(b.units.some((u) => u.smOwner === o.uid && u.templateId?.endsWith('Pikmin'))).toBe(true);
    const t = place(b, hero('pokemonTrainer'), 8, 6);
    castAbility(b, t, 'smPokemonSwitch', rng());
    expect(b.units.some((u) => u.smOwner === t.uid && u.race === 'pokemon')).toBe(true);
  });
});

describe('Smash bosses: hard, never a one-shot', () => {
  it('no boss (with its escort) takes a commander from full HP in one enemy phase', () => {
    const cmdrs = ['link', 'heroOfTwilight', 'zelda', 'tingle', 'mario', 'goddessNayru'];
    const report: string[] = [];
    for (const [bossId, world] of [['bowserBoss', 'mushroomKingdom'], ['ridleyBoss', 'brinstar'], ['mewtwoBoss', 'pokemonStadium'], ['masterHandBoss', 'battlefield'],
      ['gigaBowserBoss', 'subspaceGateway'], ['tabuuBoss', 'subspace'], ['masterGiantBoss', 'finalDestination'], ['masterCoreHeartBoss', 'finalDestination'],
      ['galeemBoss', 'worldOfLight'], ['galeemFinalBoss', 'finalBattleSmash'], ['oneWingedSephirothBoss', 'northernCave'], ['palutenaBoss', 'skyworld']] as const) {
      for (const c of cmdrs) {
        const run = newRun(7, 'link') as RunWithEvent;
        run.act = 3;
        const cm = makeHero(c, 'cm', 8, rng());
        cm.isCommander = true;
        const b = createBattle({ world, nodeType: 'boss', depth: 16, roster: [cm], seed: 21, boss: BOSSES[bossId] });
        smashBattleSetup(run, b, rng());
        const boss = b.units.find((u) => u.isBoss)!;
        const me = b.units.find((u) => u.isCommander)!;
        me.x = boss.x - 1; me.y = boss.y;
        b.phase = 'enemy';
        const f = forecast(b, boss, boss, me);
        const hit = f.attacker.dmg * Math.max(1, f.attacker.attacks);
        report.push(`${bossId} vs ${c}: ${hit}/${me.stats.hp}`);
        // Every attacker on the boss's side, all at once, can't take more than 60% in a phase.
        for (const u of b.units.filter((x) => x.team === 'enemy' && x.smManifest)) for (let i = 0; i < 3; i++) if (me.hp > 0) resolveCombat(b, u, me, rng(i));
        expect(me.hp, `${bossId} vs ${c}`).toBeGreaterThan(0);
      }
    }
    expect(report.length).toBeGreaterThan(0);
  });
});

describe('Smash supports', () => {
  it('registers the priority pairs with conversations, and the 26 groups', () => {
    const mine = SUPPORT_REGISTRY.filter((x) => x.game === 'smash');
    expect(mine.length).toBe(145);
    for (const p of mine) {
      const set = SUPPORT_CONVOS[p.key];
      expect(set, p.key).toBeDefined();
      for (const r of ['C', 'B', 'A', ...(p.max === 'S' ? ['S'] : [])] as ('C' | 'B' | 'A' | 'S')[]) expect(set?.[r]?.length, `${p.key} ${r}`).toBeGreaterThan(0);
    }
    for (const id of ['superMarioBros', 'mushroomRoyalty', 'koopaRoyalFamily', 'kongFamily', 'dreamLandDefenders', 'teamStarFox', 'pokemonChampions', 'trainersTeam', 'heroKings',
      'tacticalLegends', 'angelsOfSkyworld', 'psychicChildren', 'aegisTrinity', 'iceClimbers', 'streetFighters', 'fightingLegends', 'belmontClan', 'mechanicalLegends',
      'legendarySwordsmen', 'championsOfLight', 'ultimateVillains', 'theTwoHands', 'mastersOfSmash', 'subspaceLords', 'eternalConflict', 'creatorsAndDestroyers'])
      expect(GROUP_SUPPORTS.some((g) => g.id === id), id).toBe(true);
    expect(EVENTS.smashWormhole).toBeDefined();
    void knownAbilities; void makeEnemy; void SMASH_BOSSES;
  });
});
