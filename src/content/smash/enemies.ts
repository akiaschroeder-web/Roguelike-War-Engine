import type { BossDef, EnemyArchetype, FactionDef, Stats } from '../../engine/types';
import { FRANCHISE, TEMPLATES } from './units';
import { SMASH_REGIONS } from './regions';

const T = (id: string) => TEMPLATES.find((t) => t.id === id)!;
const scale = (s: Stats, f: number): Stats => ({ ...s, hp: Math.round(s.hp * f), str: Math.round(s.str * f), mag: Math.round(s.mag * f), skl: Math.round(s.skl * f),
  spd: Math.round(s.spd * f), def: Math.round(s.def * f), res: Math.round(s.res * f) });

/** The Fighting Mii Team: the Smash stages' rank and file (their ids are the Mii Fighters', so they share art and entry). */
const mii = (id: string): EnemyArchetype => { const t = T(id); return { id, name: t.name, race: t.race, classId: t.classId, weapons: [...t.weapons], skill: t.skill, stats: scale(t.stats, 0.7), glyph: t.glyph }; };
export const ENEMIES: EnemyArchetype[] = [mii('miiBrawler'), mii('miiSwordfighter'), mii('miiGunner')];

const MIIS = ['miiBrawler', 'miiSwordfighter', 'miiGunner'];
/** Region monsters (the Fighting Mii Team everywhere, the Subspace stages also draw the old darkness's creatures). */
export const ROSTERS: Record<string, string[]> = Object.fromEntries(SMASH_REGIONS.map((r) => [r, [...MIIS,
  ...(['subspaceInvasion', 'subspaceGateway', 'subspace'].includes(r) ? ['shadowKeese', 'darknut', 'shadowDekuBaba'] : []),
  ...(['mementos', 'draculasCastle', 'worldOfDarkness'].includes(r) ? ['stalfos', 'poe', 'redead'] : []),
  ...(['brinstar'].includes(r) ? ['fireKeese', 'dodongo'] : [])]]));

/**
 * A region's major encounter (section 23) as a boss: the fighter itself, at three-quarter strength (the fight is a
 * trial, not a massacre: engine/smashRun.ts softens it further and caps what it deals in one exchange). Each boss
 * id is a form of its recruitable entry (bossAsTemplate), so beating it recruits that fighter.
 */
const boss = (id: string, of: string, home: string, quote: string, f = 0.75, drops: string[] = []): BossDef => {
  const t = T(of);
  return { id, name: t.name, title: t.title, race: t.race, classId: t.classId, size: t.size, home, weapons: [...t.weapons], skill: t.skill, abilities: [...(t.abilities ?? [])],
    stats: scale(t.stats, f), glyph: t.glyph, quote, drops };
};
export const BOSSES: BossDef[] = [
  boss('bowserBoss', 'bowser', 'mushroomKingdom', '"Gwahaha! This castle is MINE now. And so is the princess!"', 0.75, ['smFireFlower', 'superLeaf']),
  boss('kingKRoolBoss', 'kingKRool', 'kongoJungle', '"The banana hoard belongs to the Kremlings! Fire the blunderbuss!"', 0.75, ['smBlunderbussW']),
  boss('ridleyBoss', 'ridley', 'brinstar', 'A shriek that echoes through the caverns of Zebes.', 0.7, ['variaSuit', 'smChargeBeam']),
  boss('kingDededeBoss', 'kingDedede', 'dreamLand', '"Dream Land\'s food is MY food! Have a taste of my hammer!"', 0.75, ['smJetHammer']),
  boss('metaKnightBoss', 'metaKnight', 'halberd', '"Fight me. Prove you are worthy of the Halberd\'s deck."', 0.75, ['metaKnightsMask', 'metaKnightsCape']),
  boss('wolfBoss', 'wolf', 'corneria', '"Can\'t let you do that, Star Fox. Or whoever you are."', 0.75, ['foxsFlightJacket']),
  boss('mewtwoBoss', 'mewtwo', 'pokemonStadium', '"I see now that the circumstances of one\'s birth are irrelevant. Show me what you are."', 0.6, ['pokeBallBelt', 'auraCrystal']),
  boss('ikeBoss', 'ike', 'castleSiege', '"You\'ll get serious. Now."', 0.75, ['heroKingsCape', 'smKillingEdge']),
  boss('chromBoss', 'chrom', 'arenaFerox', '"The khans want a champion. Let\'s give them a fight to remember."', 0.75, ['smAymr']),
  boss('palutenaBoss', 'palutena', 'skyworld', '"A test, my dears. Don\'t worry: I\'ll go easy on you. Probably."', 0.5, ['smStaff']),
  boss('nessBoss', 'ness', 'onett', '"PK... FIRE!"', 0.75, ['psiCap', 'franklinBadge']),
  boss('shulkBoss', 'shulk', 'gaurPlain', '"I can see the future. This one... I\'m going to change."', 0.75, ['monadoCore']),
  boss('jokerBoss', 'joker', 'mementos', '"Take your heart? No. I\'ll take your best shot."', 0.75, ['phantomThiefMask']),
  boss('sephirothBoss', 'sephiroth', 'midgar', '"Do you know what you are? You are a puppet."', 0.6, ['blackMateria']),
  boss('simonBoss', 'simon', 'draculasCastle', '"Prove yourselves worthy of the Belmont name, or leave this castle."', 0.75, ['smVampireKiller', 'smDeathsScythe']),
  boss('sonicBoss', 'sonic', 'greenHillZone', '"Too slow! Come on, step it up!"', 0.75, ['captainFalconsHelmet']),
  boss('megaManBoss', 'megaMan', 'wilyCastle', 'A robot of blue steel raises his buster.', 0.75, ['robsEnergyCore']),
  boss('steveBoss', 'steve', 'minecraftWorld', 'A blocky figure hefts a diamond sword.', 0.75, ['diamondArmor', 'netheriteArmor']),
  boss('oneWingedSephirothBoss', 'oneWingedSephiroth', 'northernCave', '"I will never be a memory."', 0.5, ['whiteMateria']),
  boss('soraBoss', 'sora', 'hollowBastion', '"My friends are my power! And I\'m theirs!"', 0.75, ['keybladeCharm']),
  // The boss campaigns
  boss('masterHandBoss', 'masterHand', 'battlefield', 'A giant white glove drums its fingers on the edge of the world.', 0.45, ['smGoldenHammer']),
  boss('crazyHandBoss', 'crazyHand', 'battlefield', 'The left hand twitches, laughing without a mouth.', 0.45),
  boss('warioBoss', 'wario', 'subspaceInvasion', '"Wah-ha-ha! A trophy for me! And another! Everything\'s a trophy!"', 0.75, ['smRayGun']),
  boss('gigaBowserBoss', 'gigaBowser', 'subspaceGateway', 'Something enormous and dark roars from inside the gateway.', 0.35, ['smHammer']),
  boss('tabuuBoss', 'tabuu', 'subspace', '"Your world will become a part of Subspace."', 0.35, ['smBeamSword']),
  boss('masterGiantBoss', 'masterGiant', 'finalDestination', 'The swarm rises into a giant.', 0.33),
  boss('masterBeastBoss', 'masterBeast', 'finalDestination', 'The swarm drops to all fours, jaws wide.', 0.33),
  boss('masterEdgesBoss', 'masterEdges', 'finalDestination', 'The swarm shatters into a storm of swords.', 0.35),
  boss('masterShadowBoss', 'masterShadow', 'finalDestination', 'The swarm takes one of your own shapes.', 0.6),
  boss('masterFortressBoss', 'masterFortress', 'finalDestination', 'The swarm becomes a living fortress.', 0.28),
  boss('masterCoreHeartBoss', 'masterCore', 'finalDestination', 'The heart of the swarm lies exposed.', 0.45, ['smDeathsScythe']),
  boss('galeemBoss', 'galeem', 'worldOfLight', 'Light, everywhere. Wings, everywhere.', 0.28),
  boss('dharkonBoss', 'dharkon', 'worldOfDarkness', 'An eye opens in the dark.', 0.28),
  boss('galeemFinalBoss', 'galeem', 'finalBattleSmash', 'Light and darkness turn on you together.', 0.24),
];

/** Boss ids that are forms of a recruitable entry (beating them recruits it). */
export const BOSS_AS_TEMPLATE: Record<string, string> = Object.fromEntries(BOSSES.map((b) => [b.id, b.id === 'masterCoreHeartBoss' ? 'masterCore' : b.id === 'galeemFinalBoss' ? 'galeem'
  : b.id.replace(/Boss$/, '')]));

export const REGION_BOSSES: Record<string, string[]> = {};
for (const b of BOSSES) (REGION_BOSSES[b.home] ??= []).push(b.id);
/** The first boss of each region is its major encounter (fixed); the Master Core Trial runs through its phases in order. */
export const REGION_BOSS: Record<string, string> = Object.fromEntries(Object.entries(REGION_BOSSES).map(([r, ids]) => [r, ids[0]]));
REGION_BOSS.finalDestination = 'masterCoreHeartBoss';
REGION_BOSS.finalBattleSmash = 'galeemFinalBoss';
/** Who fights beside each boss (spawned next to it). */
export const ESCORTS: Record<string, string[]> = {
  bowserBoss: ['bowserJr'], kingKRoolBoss: [], ridleyBoss: [], ikeBoss: ['marth', 'roy'], chromBoss: ['lucina'], nessBoss: ['lucas'], jokerBoss: ['arsene'],
  simonBoss: ['richter'], masterHandBoss: ['crazyHand'], galeemFinalBoss: ['dharkon'], tabuuBoss: [], gigaBowserBoss: [],
};
/** The Master Core Trial's phases (section 24), fought one after another across Final Destination's rows. */
export const MASTER_CORE_PHASES = ['masterGiantBoss', 'masterBeastBoss', 'masterEdgesBoss', 'masterShadowBoss', 'masterFortressBoss', 'masterCoreHeartBoss'];

const f = (id: string, name: string, desc: string, units: string[], leaders: string[], regions: string[]): FactionDef =>
  ({ id, name, desc, units, leaders, regions: Object.fromEntries(regions.map((r) => [r, 10])) });
/** Each stage's rival fighters. Duplicates are fine (the Fighting Polygon Team was never particular). */
export const FACTIONS: FactionDef[] = [
  f('smMarioCrew', 'The Mushroom Kingdom', 'Mario, his friends and his rivals, all fighting for the same castle.', FRANCHISE.mario.filter((x) => x !== 'bowser'), ['mario', 'luigi', 'peach'], ['mushroomKingdom']),
  f('smKongs', 'The Kongs and the Kremlings', 'Barrels, bananas and blunderbusses.', [...FRANCHISE.kong, 'yoshi', 'wario'], ['donkeyKong', 'diddyKong'], ['kongoJungle']),
  f('smSpacePirates', 'Bounty Hunters and Pirates', 'The war for Zebes, in miniature.', ['samus', 'darkSamus', 'zeroSuitSamus', 'fox', 'falco'], ['samus', 'darkSamus'], ['brinstar']),
  f('smDreamLand', 'Dream Land', 'Pop Star\'s heroes and its self-appointed king.', [...FRANCHISE.kirby, 'jigglypuff', 'pikachu'], ['kirby', 'metaKnight'], ['dreamLand', 'halberd']),
  f('smLylat', 'The Lylat Pilots', 'Star Fox and Star Wolf, grounded for once.', [...FRANCHISE.starFox, 'captainFalcon', 'samus'], ['fox', 'falco'], ['corneria']),
  f('smTrainers', 'The Pokémon League', 'Trainers and their Pokémon.', FRANCHISE.pokemon.filter((x) => x !== 'mewtwo'), ['pokemonTrainer', 'lucario', 'greninja'], ['pokemonStadium']),
  f('smLords', 'The Lords of the Fire Emblem', 'Hero-kings and exalted lords, with their tacticians.', FRANCHISE.fireEmblem, ['marth', 'lucina', 'roy', 'chrom', 'robin', 'corrin', 'byleth'], ['castleSiege', 'arenaFerox']),
  f('smAngels', 'The Angels of Skyworld', 'Palutena\'s guard (and its rival).', ['pit', 'darkPit', 'pit', 'darkPit', 'rosalina'], ['pit', 'darkPit'], ['skyworld']),
  f('smEagleland', 'Eagleland', 'Psychic children and their odd friends.', [...FRANCHISE.mother, 'villager', 'isabelle', 'mrGameAndWatch'], ['ness', 'lucas'], ['onett']),
  f('smBionis', 'The Bionis', 'The Monado and the Aegis.', [...FRANCHISE.xenoblade, 'robin'], ['pyra', 'mythra'], ['gaurPlain']),
  f('smPhantomThieves', 'The Phantom Thieves', 'Masked thieves of corrupt hearts (and those who hunt them).', ['joker', 'bayonetta', 'snake', 'dqHero'], ['bayonetta'], ['mementos']),
  f('smSoldier', 'SOLDIER', 'Swords as long as their wielders, and the people who swing them.', ['cloud', 'sephiroth', 'terry', 'kazuya'], ['cloud'], ['midgar', 'northernCave']),
  f('smHunters', 'The Vampire Hunters', 'The Belmont clan\'s trial.', ['simon', 'richter', 'bayonetta', 'dqHero'], ['richter'], ['draculasCastle']),
  f('smSpeedsters', 'The Speedsters', 'Everyone who is too fast.', ['sonic', 'captainFalcon', 'greninja', 'pacMan', 'littleMac'], ['sonic'], ['greenHillZone']),
  f('smRobots', 'The Robot Masters', 'Machines and the people who build them.', ['megaMan', 'rob', 'snake', 'mrGameAndWatch'], ['megaMan', 'rob'], ['wilyCastle']),
  f('smCrafters', 'The Crafters', 'Builders, diggers and the creatures of the night.', ['steve', 'villager', 'isabelle', 'inkling'], ['steve'], ['minecraftWorld']),
  f('smKeybearers', 'The Keyblade\'s Friends', 'Heroes of a hundred worlds.', ['sora', 'cloud', 'dqHero', 'banjo', 'kazooie'], ['sora'], ['hollowBastion']),
  f('smAllStars', 'The All-Stars', 'Any fighter at all: the Battlefield takes all comers.', [...FRANCHISE.nintendo, ...FRANCHISE.thirdParty, ...FRANCHISE.mii], ['mario', 'link', 'kirby', 'pikachu'], ['battlefield', 'finalDestination']),
  f('smSubspaceArmy', 'The Subspace Army', 'Fighters turned to trophies and brought back as Tabuu\'s soldiers.', ['wario', 'bowser', 'ganondorf', 'kingDedede', 'ridley', 'darkSamus', 'wolf'], ['bowser', 'ganondorf'],
    ['subspaceInvasion', 'subspaceGateway', 'subspace']),
  f('smLightPuppets', 'Galeem\'s Puppets', 'Fighters of every world, remade in light: Zelda heroes and villains, Smash fighters, monsters and legends.',
    ['mario', 'pikachu', 'marth', 'samus', 'kirby', 'link', 'zelda', 'heroOfTwilight', 'heroOfWinds', 'ganondorf', 'impa', 'darunia', 'ruto', 'mipha', 'urbosa', 'revali', 'daruk', 'midnaImp', 'ghirahim', 'fi', 'zant', 'vaatiHylian', 'lynel', 'darknut'],
    ['link', 'zelda', 'mario'], ['worldOfLight', 'finalBattleSmash']),
  f('smDarkPuppets', 'Dharkon\'s Puppets', 'The same fighters, through black glass.',
    ['bowser', 'ridley', 'kingKRool', 'sephiroth', 'kazuya', 'ganondorf', 'darkLink', 'phantomGanon', 'zant', 'ghirahim', 'demise', 'majorasMask', 'cia', 'volga', 'wizzro', 'darknut', 'stalfos', 'ironKnuckle'],
    ['ganondorf', 'demise', 'bowser'], ['worldOfDarkness', 'finalBattleSmash']),
];
