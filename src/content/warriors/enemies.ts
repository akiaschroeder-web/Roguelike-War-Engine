import type { BossDef, EnemyArchetype } from '../../engine/types';
import { st } from './units';

const b = (d: BossDef): BossDef => d;

// No new monsters (the doc adds none): the summoned constructs below are spawned by abilities and never recruited.
export const ENEMIES: EnemyArchetype[] = [];

/** Lana's constructs (engine/warriors.ts): spawned on the field, never offered as recruits. */
export const SUMMONS: Record<string, EnemyArchetype> = {
  sorceryWallHW: { id: 'sorceryWallHW', name: 'Sorcery Wall', classId: 'sorceryBarrierClass', race: 'construct', weapons: ['barrierPulse'], stats: st(22, 0, 0, 0, 0, 12, 12, 0, 20, 0, 0, 0), glyph: '▦' },
  dekuSpearHW: { id: 'dekuSpearHW', name: 'Deku Spear', classId: 'dekuSpearClass', race: 'deku', weapons: ['dekuSpearThorn'], stats: st(14, 10, 0, 12, 4, 6, 4, 0, 10, 0, 10, 0), glyph: '🌿' },
};

// Boss forms. The big ones (Dragon Volga, Manifested Ganon, the Forbidden Construct, the NecroDancer and Warriors
// Ganon) are their recruitable entries; the size-1 villains fight as sturdier boss forms of their entries.
export const BOSSES: BossDef[] = [
  b({ id: 'ciaBoss', name: 'Cia', title: 'Dark Sorceress', home: 'valleyOfSeersHW', race: 'hylian', classId: 'darkSorceress', size: 1, glyph: 'CI',
    weapons: ['shadowScepterHW'], skill: 'guardianOfTime', abilities: ['darkScepter', 'shadowHeroSummoning', 'temporalPrison', 'darkEnergyBarrage', 'gateOfSouls'],
    stats: st(76, 10, 38, 24, 17, 14, 30, 9, 9, 6, 30, 130),
    quote: '"Link… at last. Every age, I watched you. Now you will look at me."', drops: ['ciasScepter', 'ciasMask'] }),
  b({ id: 'volgaBoss', name: 'Volga', title: 'Dragon Knight', home: 'valleyOfSeersHW', race: 'fireDragon', classId: 'dragonKnight', size: 1, glyph: 'VO',
    weapons: ['dragonKnightsSpear'], skill: 'dragonsBlood', abilities: ['dragonSpearThrust', 'flamingCharge', 'dragonBreath', 'dragonTransformation'],
    stats: st(70, 28, 18, 23, 19, 23, 16, 8, 16, 7, 60, 60),
    quote: '"Show me your strength. If you have none, step aside."', drops: ['dragonKnightsSpear', 'dragonKnightsArmor'] }),
  b({ id: 'wizzroBoss', name: 'Wizzro', title: 'Dark Warlock', home: 'valleyOfSeersHW', race: 'demon', classId: 'darkWarlock', size: 1, glyph: 'WZ',
    weapons: ['shadowScepterHW'], skill: 'cursedRing', abilities: ['darkOrbHW', 'phantomHand', 'possessionHW', 'soulDrain', 'darkEnergyCyclone'],
    stats: st(58, 6, 30, 17, 13, 12, 27, 5, 7, 6, 25, 100),
    quote: '"Hee hee hee… your magic smells delicious."', drops: ['wizzrosRing'] }),
  b({ id: 'dragonVolga', name: 'Volga, Dragon Form', title: 'Fire Dragon', home: 'valleyOfSeersHW', race: 'fireDragon', classId: 'fireDragonHW', size: 4, glyph: 'DV',
    weapons: ['dragonVolgaFangs', 'dragonVolgaFire'], skill: 'dragonInferno', abilities: ['dragonfire', 'wingGustHW', 'crushingClaw', 'infernalDive'],
    stats: st(115, 36, 30, 19, 15, 30, 25, 8, 40, 8, 60, 70),
    quote: '(The knight is gone. In his place a red dragon rises, and the valley floor begins to burn.)', drops: ['dragonKnightsArmor'] }),
  b({ id: 'astorBoss', name: 'Astor', title: 'Prophet of Calamity', home: 'hyruleFieldAoC', race: 'hylian', classId: 'prophetOfCalamity', size: 1, glyph: 'AS',
    weapons: ['maliceBoltHW'], skill: 'prophetOfDestruction', abilities: ['maliceOrbHW', 'prophecyOfRuin', 'malicePuppet', 'sacrificialRestoration', 'blightSummoning'],
    stats: st(72, 5, 36, 21, 13, 12, 30, 6, 8, 5, 30, 140),
    quote: '"It is foretold. The Calamity comes, and you are already too late."', drops: ['astorsMaliceOrb', 'heartOfAnnihilation'] }),
  b({ id: 'harbingerGanonBoss', name: 'Harbinger Ganon', title: 'Corrupted Guardian', home: 'hyruleFieldAoC', race: 'guardian', classId: 'corruptedGuardianHW', size: 1, glyph: 'HG',
    weapons: ['harbingerLaser'], skill: 'corruptedMachinery', abilities: ['maliceLaser', 'guardianCorruption', 'maliceField', 'mechanicalPossession'],
    stats: st(60, 13, 30, 23, 20, 18, 22, 3, 9, 7, 40, 110),
    quote: '(A black Guardian no bigger than a lantern drifts out of the smoke. Its single eye burns pink.)', drops: ['forbiddenConstructsCore'] }),
  b({ id: 'calamityGanonManifested', name: 'Calamity Ganon, Manifested', title: 'Malice Incarnate', home: 'hyruleFieldAoC', race: 'maliceEntity', classId: 'maliceIncarnate', size: 3, glyph: 'CM',
    weapons: ['manifestedClaws', 'manifestedBlade'], skill: 'maliceIncarnateSkill', abilities: ['maliceClaw', 'ancientBlade', 'corruptionBurst', 'calamityTransformation', 'destructiveEnergy'],
    stats: st(145, 40, 38, 24, 17, 32, 30, 4, 40, 7, 65, 100),
    quote: '(Malice pours off the castle and stands up — a body of red tendrils and stolen Sheikah plate, walking.)', drops: ['heartOfAnnihilation'] }),
  b({ id: 'forbiddenConstruct', name: 'Forbidden Construct', title: 'Corrupted Zonai Knight', home: 'ancientHyruleAoI', race: 'zonaiConstruct', classId: 'corruptedZonaiKnight', size: 2, glyph: 'FC',
    weapons: ['forbiddenBlade'], skill: 'vesselOfDarkness', abilities: ['corruptedBlade', 'gloomProjection', 'constructOverdrive', 'darkAerialAssault', 'forbiddenEnergyBurst'],
    stats: st(85, 34, 32, 25, 20, 30, 26, 4, 25, 7, 60, 85),
    quote: '(A Zonai knight in red flame steps out of the Gloom. Where its light should be, there is only a hole.)', drops: ['forbiddenConstructsCore', 'knightConstructsCore'] }),
  b({ id: 'octavoBoss', name: 'Octavo', title: 'Musical Sorcerer', home: 'hyruleCoH', race: 'hylian', classId: 'musicalSorcerer', size: 1, glyph: 'OC',
    weapons: ['goldenLute'], skill: 'goldenLuteSkill', abilities: ['musicalBolt', 'enchantedPerformance', 'musicalPossession', 'rhythmicSummoning', 'grandComposition'],
    stats: st(62, 6, 33, 24, 18, 11, 28, 15, 7, 6, 25, 120),
    quote: '"Shh. Listen. Even your heartbeat keeps time for me."', drops: ['goldenLute'] }),
  b({ id: 'necrodancer', name: 'Ganon, NecroDancer', title: 'Dark Conductor', home: 'hyruleCoH', race: 'undead', classId: 'darkConductor', size: 2, glyph: 'ND',
    weapons: ['necrodancersBaton'], skill: 'tyrantsRhythm', abilities: ['darkMusicalBolt', 'rhythmDisruption', 'musicalPrison', 'darkComposition', 'finalCrescendo'],
    stats: st(110, 30, 38, 25, 15, 24, 32, 6, 28, 6, 50, 100),
    quote: '"Dance, little heroes. Dance until your hearts stop — on the beat."', drops: ['necrodancersBaton', 'cadencesShovel'] }),
  b({ id: 'ganonWarriors', name: 'Ganon, Warriors Form', title: 'Demon Colossus', home: 'ganonsCastleHW', race: 'demon', classId: 'demonColossus', size: 5, glyph: 'GW',
    weapons: ['ganonWarriorsClaws', 'ganonWarriorsLightning'], skill: 'demonicColossus', abilities: ['demonicCharge', 'beastClaw', 'groundRupture', 'darkLightning', 'colossalRoar'],
    stats: st(175, 44, 32, 20, 10, 38, 30, 5, 50, 6, 80, 85),
    quote: '(The four pieces of the Demon King\'s soul come together. The beast that rises is taller than the castle wall.)', drops: ['swordsOfValiance'] }),
];

/** Each region's final boss, in route order. */
export const ROUTE_BOSSES: Record<string, string[]> = {
  valleyOfSeersHW: ['ciaBoss'], hyruleFieldAoC: ['astorBoss'], ancientHyruleAoI: ['forbiddenConstruct'], hyruleCoH: ['necrodancer'], ganonsCastleHW: ['ganonWarriors'],
};
/** Route bosses' escorts (Astor with Harbinger Ganon, and so on). */
export const ESCORTS: Record<string, string[]> = {
  ciaBoss: ['wizzroBoss'], astorBoss: ['harbingerGanonBoss'], forbiddenConstruct: ['captainConstruct1'], necrodancer: ['octavoBoss'], ganonWarriors: ['darknut', 'ironKnuckle'],
};

// Boss pools (elite fights in this campaign, other campaigns, the Random campaign and the free-for-all).
export const REGION_BOSSES: Record<string, string[]> = {
  valleyOfSeersHW: ['wizzroBoss', 'volgaBoss', 'dragonVolga'],
  hyruleFieldAoC: ['harbingerGanonBoss', 'calamityGanonManifested', 'soogaBoss', 'kohgaBoss'],
  ancientHyruleAoI: ['seizedConstruct', 'fluxConstruct1'],
  hyruleCoH: ['octavoBoss', 'skullKidBoss'],
  ganonsCastleHW: ['ciaBoss', 'volgaBoss', 'dragonVolga', 'calamityGanonManifested', 'ganondorfBoss'],
};

// Regional rosters: existing monsters from the four games.
export const ROSTERS: Record<string, string[]> = {
  valleyOfSeersHW: ['bokoblin', 'moblin', 'lizalfos', 'stalfos', 'bokoblin', 'poe', 'gibdo'],
  hyruleFieldAoC: ['bokoblin', 'moblin', 'lizalfos', 'guardianScout2', 'decayedGuardian', 'chuchuFire', 'bokoblin'],
  ancientHyruleAoI: ['soldierConstruct1', 'soldierConstruct2', 'captainConstruct1', 'bokoblin', 'moblin', 'stonePebblit'],
  hyruleCoH: ['bokoblin', 'lizalfos', 'wizzrobe', 'keese', 'octorok', 'chuchuGreen', 'stalfos', 'dekuScrub'],
  ganonsCastleHW: ['darknut', 'ironKnuckle', 'wizzrobe', 'stalfos', 'moblin', 'lizalfos', 'redead'],
};
