import type { ClassDef, Growths, MoveType, RaceDef, Stats, UnitTemplate, WeaponType } from '../../engine/types';
import { st } from '../cdi/units';

const u = (t: UnitTemplate): UnitTemplate => t;
const s = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number): Stats => ({
  hp, str, mag, skl, spd, def, res, lck, con, mov, sta: 60, mp: 80,
});
const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
const c = (id: string, name: string, icon: string, weapons: WeaponType[], moveType: MoveType, growths: Growths, tags: string[]): ClassDef =>
  ({ id, name, icon, weapons, moveType, base: s(110, 35, 35, 30, 25, 30, 30, 25, 25, 7), growths, tags });

// Two new races: the creator deities, and the Horned One (a deity and a demon).
export const RACES: RaceDef[] = [
  { id: 'creatorDeity', name: 'Deity', desc: 'A god in a physical manifestation: one of the powers that made, guards or measures the world.', tags: ['divine', 'deity'], flies: true },
  { id: 'hornedDeity', name: 'Horned Deity', desc: 'An old, horned power that trades in essence. Divine, and something else besides.', tags: ['divine', 'deity', 'demon'] },
];

// The doc's four classes. Growth rates are deliberately low (the doc: the base stats are far above the usual).
export const CLASSES: ClassDef[] = [
  c('creatorGoddess', 'Creator Goddess', '🔺', ['gauntlet', 'magic', 'staff', 'natural'], 'flying', g(40, 25, 25, 20, 20, 20, 20, 20), ['divine', 'deity']),
  c('temporalDeity', 'Temporal Deity', '⌛', ['magic', 'staff', 'sword', 'instrument'], 'flying', g(35, 10, 30, 25, 30, 15, 25, 20), ['divine', 'deity']),
  c('forbiddenBargainer', 'Forbidden Bargainer', '🗿', ['magic', 'staff', 'natural'], 'foot', g(40, 15, 30, 20, 10, 20, 25, 5), ['divine', 'deity', 'demon']),
  c('divineDesertGuardian', 'Divine Desert Guardian', '🐍', ['sword', 'magic', 'natural'], 'flying', g(40, 25, 25, 20, 20, 20, 20, 15), ['divine', 'deity']),
];

const DIVINE = { deity: true, rare: true } as const;

// Section 8's stat sheet (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP); every one is size 2 (a physical manifestation).
export const TEMPLATES: UnitTemplate[] = [
  u({ id: 'goddessDin', name: 'Din', title: 'Goddess of Power', race: 'creatorDeity', classId: 'creatorGoddess', size: 2, home: 'deathMountain', glyph: 'DN', ...DIVINE,
    stats: st(160, 60, 45, 35, 25, 50, 40, 30, 45, 7, 150, 130), growths: g(45, 35, 15, 20, 15, 30, 15, 15),
    weapons: ['dinsGauntletsOfCreation'], skill: 'armsOfCreation',
    abilities: ['divineFist', 'dinsInferno', 'continentalShift', 'moltenCreation', 'blessingOfPower', 'shatterEarth', 'volcanicAscension', 'unbreakableMight', 'creationOfTheRedEarth'],
    bio: 'The Goddess of Power, who shaped the red earth with her strong flaming arms. Her fire made the mountains; her fists can unmake them.' }),
  u({ id: 'goddessNayru', name: 'Nayru', title: 'Goddess of Wisdom', race: 'creatorDeity', classId: 'creatorGoddess', size: 2, home: 'zorasDomain', glyph: 'NY', ...DIVINE,
    stats: st(125, 20, 65, 50, 30, 30, 60, 40, 20, 7, 70, 220), growths: g(30, 10, 35, 25, 15, 15, 30, 20),
    weapons: ['nayrusScepterOfLaw'], skill: 'lawOfCreation',
    abilities: ['divineJudgment', 'nayrusSanctuary', 'lawOfSilence', 'lawOfGravity', 'blessingOfWisdom', 'arcaneReflection', 'lawOfEquality', 'divineKnowledge', 'lawsOfTheHeavens'],
    bio: 'The Goddess of Wisdom, who poured her wisdom onto the earth and gave the spirit of law to the world. Where she stands, the rules are hers.' }),
  u({ id: 'goddessFarore', name: 'Farore', title: 'Goddess of Courage', race: 'creatorDeity', classId: 'creatorGoddess', size: 2, home: 'kokiriForest', glyph: 'FR', ...DIVINE,
    stats: st(140, 35, 55, 40, 55, 35, 45, 60, 20, 10, 120, 190), growths: g(35, 15, 25, 20, 30, 15, 20, 30),
    weapons: ['faroresStaffOfLife'], skill: 'breathOfCreation',
    abilities: ['divineGale', 'breathOfLife', 'flourishingEarth', 'blessingOfCourage', 'creationOfLife', 'naturesEmbrace', 'wingsOfCourage', 'divineRenewal', 'rebirthFarore', 'creationOfLifeUltimate'],
    bio: 'The Goddess of Courage, whose rich soul made all life forms that would uphold the law. Whatever grows, grows because she breathed on it.' }),
  u({ id: 'goddessOfTime', name: 'Goddess of Time', title: 'Temporal Deity', race: 'creatorDeity', classId: 'temporalDeity', size: 2, home: 'clockTown', glyph: 'GT', ...DIVINE,
    stats: st(115, 20, 60, 50, 65, 25, 55, 45, 15, 9, 80, 220), growths: g(30, 10, 30, 25, 35, 10, 25, 20),
    weapons: ['staffOfEternalTime'], skill: 'beyondTheFlowOfTime',
    abilities: ['temporalStrike', 'songOfAcceleratedTime', 'songOfInvertedTime', 'temporalStasis', 'rewindTime', 'prematureDecay', 'temporalDisplacement', 'futureSight', 'ageManipulation', 'dawnOfTheFirstDay'],
    bio: 'The goddess Termina\'s people pray to on the Song of Time: masked, armed with a sword and a harp, standing outside the flow she measures. She is not Hylia, and not Nayru. She has seen every Dawn of the First Day.' }),
  u({ id: 'hornedDemon', name: 'Horned Demon', title: 'Forbidden Bargainer', race: 'hornedDeity', classId: 'forbiddenBargainer', size: 2, home: 'kakarikoGraveyard', glyph: 'HD', ...DIVINE,
    stats: st(135, 30, 55, 40, 15, 40, 50, 10, 30, 5, 90, 180), growths: g(35, 15, 25, 20, 10, 20, 25, 5),
    weapons: ['hornedScepter'], skill: 'bargainOfEssence',
    abilities: ['essenceExtraction', 'exchangeOfLife', 'exchangeOfEndurance', 'forbiddenWisdom', 'strengthForSpeed', 'stolenPotential', 'darkRestoration', 'soulMortgage', 'forbiddenResurrection', 'everythingHasAPrice'],
    bio: 'The horned statue in the graveyard that offers to trade your heart for your stamina. Here it has stood up. It still wants to make a deal, and every deal has a price.' }),
  u({ id: 'gerudoGoddess', name: 'Goddess of the Sand', title: 'Divine Desert Guardian', race: 'creatorDeity', classId: 'divineDesertGuardian', size: 2, home: 'gerudoDesert', glyph: 'GS', ...DIVINE,
    stats: st(150, 50, 50, 45, 40, 45, 45, 35, 35, 8, 140, 160), growths: g(40, 25, 25, 20, 20, 20, 20, 15),
    weapons: ['scimitarsOfTheDesertGoddess'], skill: 'motherOfTheDesert',
    abilities: ['sacredScimitar', 'desertJudgment', 'divineSandstorm', 'spiritGuardian', 'blessingOfTheGerudo', 'sacredReflection', 'sandsOfProtection', 'colossalStrike', 'trialOfSpirit', 'wrathOfTheDesertColossus'],
    bio: 'The great statue of the Desert Colossus, coiled with her serpent: the Gerudo\'s own goddess of the sand, of spiritual trials, of war and of protection. She tests those who enter her temple. Few pass.' }),
];

export const GODS_IDS = TEMPLATES.map((t) => t.id);
/** The Golden Goddesses (and Hylia joins them for Guardians of Creation). */
export const GOLDEN = ['goddessDin', 'goddessNayru', 'goddessFarore'];
/** The Oracles named after each goddess (Era of Legend: separate characters). */
export const ORACLE_OF: Record<string, string> = { goddessDin: 'din', goddessNayru: 'nayru', goddessFarore: 'farore' };
