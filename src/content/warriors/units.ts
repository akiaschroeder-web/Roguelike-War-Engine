import type { RaceDef, Stats, UnitTemplate } from '../../engine/types';

/** Stat order matches the design doc: HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP. */
export const st = (
  hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number, sta: number, mp: number,
): Stats => ({ hp, str, mag, skl, spd, def, res, lck, con, mov, sta, mp });

const u = (t: UnitTemplate): UnitTemplate => t;

// No new races: Hylians, Gorons, Zora, Gerudo, Rito, Koroks, Deku, Guardians, Zonai Constructs and the rest are reused.
export const RACES: RaceDef[] = [];

// The doc's 23 new units (sections 1–5, its stat sheets). Sooga keeps his Era of the Wild entry (content/warriors/index.ts
// adds this doc's kit to him as extras). Dragon Volga is his own recruit and Volga's Dragon Transformation.
export const TEMPLATES: UnitTemplate[] = [
  // ── Hyrule Warriors ──
  u({ id: 'lana', name: 'Lana', title: 'Light Sorceress', race: 'hylian', classId: 'lightSorceress', size: 1, home: 'valleyOfSeersHW', glyph: 'LA', rare: true,
    stats: st(30, 7, 32, 21, 18, 8, 26, 17, 6, 6, 25, 85), weapons: ['bookOfSorcery'], skill: 'whiteSorceress',
    abilities: ['sorceryWall', 'lightningBurstHW', 'summoningGateSpell', 'dekuSpear', 'shatteringMagic'],
    bio: 'The cheerful White Sorceress of the Valley of Seers, the good half of a Guardian of Time who split in two. She builds walls of light, spears of Deku wood and gates for monsters — and she will not stop talking about Link.' }),
  u({ id: 'cia', name: 'Cia', title: 'Dark Sorceress', race: 'hylian', classId: 'darkSorceress', size: 1, home: 'valleyOfSeersHW', glyph: 'CI', rare: true,
    stats: st(38, 9, 38, 24, 17, 10, 30, 9, 7, 6, 25, 100), weapons: ['ciasScepter'], skill: 'guardianOfTime',
    abilities: ['darkScepter', 'shadowHeroSummoning', 'temporalPrison', 'darkEnergyBarrage', 'gateOfSouls'],
    bio: 'The Guardian of Time, who watched the hero through every age until her love for him curdled into darkness. She tore open the Gates of Souls and called the villains of history to her side.' }),
  u({ id: 'linkle', name: 'Linkle', title: 'Dual Crossbow Ranger', race: 'hylian', classId: 'crossbowRanger', size: 1, home: 'valleyOfSeersHW', glyph: 'LK', rare: true,
    stats: st(30, 15, 5, 27, 23, 9, 8, 20, 8, 7, 45, 15), weapons: ['linklesCrossbows'], skill: 'crossbowSpecialist',
    abilities: ['dualCrossbowBarrage', 'explosiveBolt', 'spinningKick', 'rapidReload', 'pegasusKick'],
    bio: 'A country girl with a compass, two crossbows and a firm belief that she is the legendary hero. She has never once arrived where she meant to go, and has never once been late for a fight.' }),
  u({ id: 'volga', name: 'Volga', title: 'Dragon Knight', race: 'fireDragon', classId: 'dragonKnight', size: 1, home: 'valleyOfSeersHW', glyph: 'VO', rare: true,
    stats: st(45, 28, 18, 23, 19, 21, 16, 8, 15, 7, 50, 45), weapons: ['dragonKnightsSpear'], skill: 'dragonsBlood',
    abilities: ['dragonSpearThrust', 'flamingCharge', 'dragonBreath', 'dragonTransformation'],
    bio: 'A half-dragon warrior who serves Cia only because she promised him strong opponents. Fire feeds him. He respects courage and despises cowards, whichever side they are on.' }),
  u({ id: 'wizzro', name: 'Wizzro', title: 'Dark Warlock', race: 'demon', classId: 'darkWarlock', size: 1, home: 'valleyOfSeersHW', glyph: 'WZ', rare: true,
    stats: st(32, 5, 30, 17, 12, 9, 27, 5, 6, 6, 20, 75), weapons: ['wizzrosOrb'], skill: 'cursedRing',
    abilities: ['darkOrbHW', 'phantomHand', 'possessionHW', 'soulDrain', 'darkEnergyCyclone'],
    bio: 'A ring that drank the soul of the sorcerer who wore it, now wearing a body of robes and spite. It giggles. It feeds on magic. It would very much like to be in charge.' }),
  u({ id: 'dragonVolga', name: 'Volga, Dragon Form', title: 'Fire Dragon', race: 'fireDragon', classId: 'fireDragonHW', size: 4, home: 'valleyOfSeersHW', glyph: 'DV', rare: true, formOf: 'volga',
    stats: st(115, 36, 30, 19, 15, 30, 25, 8, 40, 8, 60, 70), weapons: ['dragonVolgaFangs', 'dragonVolgaFire'], skill: 'dragonInferno', extraSkills: ['dragonsBlood'],
    abilities: ['dragonfire', 'wingGustHW', 'crushingClaw', 'infernalDive'],
    bio: 'Volga\'s true shape: a great red dragon whose every step leaves the ground burning. He recruits on his own, and Volga can take this form in battle (Dragon Transformation).' }),
  u({ id: 'ganonWarriors', name: 'Ganon, Warriors Form', title: 'Demon Colossus', race: 'demon', classId: 'demonColossus', size: 5, home: 'ganonsCastleHW', glyph: 'GW', rare: true,
    stats: st(175, 44, 32, 20, 10, 38, 30, 5, 50, 6, 80, 85), weapons: ['ganonWarriorsClaws', 'ganonWarriorsLightning'], skill: 'demonicColossus',
    abilities: ['demonicCharge', 'beastClaw', 'groundRupture', 'darkLightning', 'colossalRoar'],
    bio: 'The Demon King reborn from the four pieces of his soul that Cia scattered across time: a red-maned beast the size of a keep, who smashes walls and armies alike.' }),
  // ── Age of Calamity ──
  u({ id: 'terrako', name: 'Terrako', title: 'Temporal Guardian', race: 'guardian', classId: 'temporalGuardian', size: 0, home: 'hyruleFieldAoC', glyph: 'TK', rare: true,
    stats: st(24, 8, 25, 24, 22, 14, 20, 22, 7, 7, 30, 70), weapons: ['terrakosGear'], skill: 'guardianOfTheFuture',
    abilities: ['guardianLaserHW', 'ancientOrb', 'repairPulse', 'temporalRecall', 'timeGate'],
    bio: 'A tiny white Guardian built by Princess Zelda, who fell a hundred years into the past to warn everyone it loves. It beeps. It is very brave.' }),
  u({ id: 'astor', name: 'Astor', title: 'Prophet of Calamity', race: 'hylian', classId: 'prophetOfCalamity', size: 1, home: 'hyruleFieldAoC', glyph: 'AS', rare: true,
    stats: st(35, 4, 36, 21, 13, 8, 30, 6, 6, 5, 20, 100), weapons: ['astorsMaliceOrb'], skill: 'prophetOfDestruction',
    abilities: ['maliceOrbHW', 'prophecyOfRuin', 'malicePuppet', 'sacrificialRestoration', 'blightSummoning'],
    bio: 'A hooded seer who serves the Calamity and calls it fate. Every death on the field is another drop of Malice in his orb; with enough of it he raises the Blights themselves.' }),
  u({ id: 'harbingerGanon', name: 'Harbinger Ganon', title: 'Corrupted Guardian', race: 'guardian', classId: 'corruptedGuardianHW', size: 1, home: 'hyruleFieldAoC', glyph: 'HG', rare: true,
    stats: st(32, 12, 30, 23, 20, 16, 22, 3, 8, 7, 35, 80), weapons: ['harbingerLaser'], skill: 'corruptedMachinery',
    abilities: ['maliceLaser', 'guardianCorruption', 'maliceField', 'mechanicalPossession'],
    bio: 'A small Guardian that fell through time with Terrako, corrupted by Malice into a black shell with pink flames for eyes. Its touch turns machines against their makers.' }),
  u({ id: 'calamityGanonManifested', name: 'Calamity Ganon, Manifested', title: 'Malice Incarnate', race: 'maliceEntity', classId: 'maliceIncarnate', size: 3, home: 'hyruleFieldAoC', glyph: 'CM', rare: true,
    stats: st(145, 40, 38, 24, 17, 32, 30, 4, 40, 7, 65, 100), weapons: ['manifestedClaws', 'manifestedBlade'], skill: 'maliceIncarnateSkill',
    abilities: ['maliceClaw', 'ancientBlade', 'corruptionBurst', 'calamityTransformation', 'destructiveEnergy'],
    bio: 'The Calamity given a shape that can walk and fight: a humanoid husk of Malice and stolen Sheikah machinery, drinking corruption from the ground to grow stronger.' }),
  // ── Age of Imprisonment ──
  u({ id: 'calamo', name: 'Calamo', title: 'Korok Adventurer', race: 'korok', classId: 'korokAdventurer', size: 1, home: 'ancientHyruleAoI', glyph: 'CL', rare: true,
    stats: st(24, 11, 8, 17, 19, 6, 10, 22, 5, 7, 30, 20), weapons: ['wanderersSword'], skill: 'resourcefulKorok',
    abilities: ['wanderersSlash', 'bombFlowerToss', 'elementalFruitBarrage', 'dazzlefruitCharge'],
    bio: 'A Korok with a leaf hat and a satchel full of fruit, who wandered out of the forest to see the ancient kingdom. Every fruit has a use, and he knows all of them.' }),
  u({ id: 'knightConstruct', name: 'Knight Construct', title: 'Zonai Swordmaster', race: 'zonaiConstruct', classId: 'zonaiSwordmaster', size: 1, home: 'ancientHyruleAoI', glyph: 'KC', rare: true,
    stats: st(40, 24, 20, 25, 20, 21, 19, 12, 12, 7, 50, 55), weapons: ['constructSword'], skill: 'vesselOfLight',
    abilities: ['constructSwordAssault', 'zonaiWeaponFusion', 'sacredBladeHW', 'lightEnergyBurst', 'aerialTransformation'],
    bio: 'A hooded Zonai construct with a glowing sword and a heart of light, made to protect the first queen. It speaks little and fights with whatever its hands can fuse.' }),
  u({ id: 'raphica', name: 'Raphica', title: 'Ancient Sage of Wind', race: 'rito', classId: 'ancientSageWind', size: 1, home: 'ancientHyruleAoI', glyph: 'RP', rare: true,
    stats: st(32, 20, 24, 28, 26, 10, 18, 14, 8, 9, 40, 60), weapons: ['greatEagleBow'], skill: 'ancientWinds',
    abilities: ['windstormDrive', 'skyfallShot', 'galeforceKick', 'rendingArrow'],
    bio: 'The Rito sage who fought beside Rauru in the Imprisoning War, Tulin\'s ancestor and her equal in pride. The winds answer her before she asks.' }),
  u({ id: 'agraston', name: 'Agraston', title: 'Ancient Sage of Fire', race: 'goron', classId: 'ancientSageFire', size: 2, home: 'ancientHyruleAoI', glyph: 'AG', rare: true,
    stats: st(65, 32, 18, 18, 9, 28, 14, 13, 32, 5, 65, 40), weapons: ['boulderBreaker'], skill: 'volcanicStrength',
    abilities: ['avalancheSlam', 'eruptingStrike', 'wildCrash', 'flameBurstHW'],
    bio: 'The ancient Goron sage, a mountain of a warrior with a sword to match. Where his blows land, the ground keeps burning.' }),
  u({ id: 'qia', name: 'Qia', title: 'Ancient Sage of Water', race: 'zora', classId: 'ancientSageWater', size: 1, home: 'ancientHyruleAoI', glyph: 'QI', rare: true,
    stats: st(34, 18, 27, 22, 20, 12, 25, 17, 9, 7, 40, 75), weapons: ['ceremonialTrident'], skill: 'ancientWaters',
    abilities: ['torrentialWave', 'seafoamSurge', 'cycloneSweep', 'impalingSpear'],
    bio: 'The ancient Zora sage, a spear-dancer whose water both drowns her enemies and mends her people.' }),
  u({ id: 'ardi', name: 'Ardi', title: 'Ancient Sage of Lightning', race: 'gerudo', classId: 'ancientSageLightning', size: 1, home: 'ancientHyruleAoI', glyph: 'AR', rare: true,
    stats: st(38, 24, 25, 24, 23, 14, 18, 15, 11, 7, 50, 65), weapons: ['gerudoScimitarWild'], skill: 'ancientThunderHW',
    abilities: ['lightningKick', 'thunderingThrust', 'electricRush', 'conductiveImpact'],
    bio: 'The ancient Gerudo sage, quick with a scimitar and quicker with a kick. Every blow she lands stores up the storm.' }),
  u({ id: 'forbiddenConstruct', name: 'Forbidden Construct', title: 'Corrupted Zonai Knight', race: 'zonaiConstruct', classId: 'corruptedZonaiKnight', size: 2, home: 'ancientHyruleAoI', glyph: 'FC', rare: true,
    stats: st(85, 34, 32, 25, 20, 30, 26, 4, 25, 7, 60, 85), weapons: ['forbiddenBlade'], skill: 'vesselOfDarkness',
    abilities: ['corruptedBlade', 'gloomProjection', 'constructOverdrive', 'darkAerialAssault', 'forbiddenEnergyBurst'],
    bio: 'The Knight Construct\'s dark twin, its light replaced with Gloom and red flame. It hunts Zonai machinery first. Beaten, it follows you — and nobody quite knows why.' }),
  // ── Cadence of Hyrule ──
  u({ id: 'cadence', name: 'Cadence', title: 'Rhythm Adventurer', race: 'hylian', classId: 'rhythmAdventurer', size: 1, home: 'hyruleCoH', glyph: 'CA', rare: true,
    stats: st(32, 18, 12, 22, 23, 11, 12, 18, 9, 7, 45, 35), weapons: ['cadencesShovel'], skill: 'rhythmMaster',
    abilities: ['rhythmicStrike', 'beatDash', 'melodicRecovery', 'perfectTempo', 'dungeonDancer'],
    bio: 'A treasure hunter who fell into Hyrule through a magic portal and found that the whole kingdom moves to a beat. She digs. She dances. She does not miss.' }),
  u({ id: 'octavo', name: 'Octavo', title: 'Musical Sorcerer', race: 'hylian', classId: 'musicalSorcerer', size: 1, home: 'hyruleCoH', glyph: 'OC', rare: true,
    stats: st(30, 5, 33, 24, 18, 7, 28, 15, 6, 6, 20, 90), weapons: ['goldenLute'], skill: 'goldenLuteSkill',
    abilities: ['musicalBolt', 'enchantedPerformance', 'musicalPossession', 'rhythmicSummoning', 'grandComposition'],
    bio: 'A grey-skinned court musician who put Hyrule to sleep with his Golden Lute to win back a lost love. Enemies near his music slow and soften; he plays on regardless.' }),
  u({ id: 'yves', name: 'Yves', title: 'Deku Adventurer', race: 'deku', classId: 'dekuAdventurerCoH', size: 1, home: 'hyruleCoH', glyph: 'YV', rare: true,
    stats: st(18, 6, 10, 15, 21, 4, 8, 20, 4, 7, 25, 25), weapons: ['dekuSlingHW'], skill: 'smallButCourageous',
    abilities: ['dekuProjectile', 'burrowHW', 'stealthyMovement', 'courageousLeap'],
    bio: 'A small Deku Scrub in a green skirt with a very big heart, who joined the adventure because nobody told him he couldn\'t. Bigger foes keep missing him.' }),
  u({ id: 'frederick', name: 'Frederick', title: 'Royal Shopkeeper', race: 'hylian', classId: 'royalShopkeeper', size: 1, home: 'hyruleCoH', glyph: 'FR', rare: true,
    stats: st(35, 18, 15, 20, 12, 13, 12, 30, 12, 5, 35, 40), weapons: ['merchantsCane'], skill: 'singingShopkeeper',
    abilities: ['merchantsStrike', 'musicalRally', 'shopkeepersFury', 'rupeeToss'],
    bio: 'The singing shopkeeper of Hyrule\'s dungeons, a big man in purple whose baritone carries through stone. He haggles, he sings and he throws money at problems — literally.' }),
  u({ id: 'necrodancer', name: 'Ganon, NecroDancer', title: 'Dark Conductor', race: 'undead', classId: 'darkConductor', size: 2, home: 'hyruleCoH', glyph: 'ND', rare: true,
    stats: st(110, 30, 38, 25, 15, 24, 32, 6, 28, 6, 50, 100), weapons: ['necrodancersBaton'], skill: 'tyrantsRhythm',
    abilities: ['darkMusicalBolt', 'rhythmDisruption', 'musicalPrison', 'darkComposition', 'finalCrescendo'],
    bio: 'The grey, bearded necromancer with the red eyes, whose dark music raised a Ganon of his own. Near him, the whole battlefield marches to his beat: move, strike, move, strike.' }),
];

export const WARRIORS_IDS = TEMPLATES.map((t) => t.id);
/** The Ancient Sages of the Imprisoning War (Rauru and Mineru are their Era of the Wild entries). */
export const ANCIENT_SAGES = ['raphica', 'agraston', 'qia', 'ardi'];
