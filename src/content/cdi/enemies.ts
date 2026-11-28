import type { BossDef, EnemyArchetype } from '../../engine/types';
import { st } from './units';

const b = (d: BossDef): BossDef => d;

// No new monsters (the doc adds none): Moblins, Goriya, Darknuts, Stalfos and the rest reuse their entries.
export const ENEMIES: EnemyArchetype[] = [];

// Boss forms. The big ones (Glutko, Militron, Omfak and Ganon) are their recruitable entries; the size-1 villains
// fight as sturdier boss forms of their entries, carrying lesser weapons (they drop the real ones).
export const BOSSES: BossDef[] = [
  b({ id: 'goronuBoss', name: 'Goronu', title: 'Necromancer', home: 'goronuCDI', race: 'demon', classId: 'necromancer', size: 1, glyph: 'GO',
    weapons: ['boneStaffBoss'], skill: 'masterOfTheDead', abilities: ['boneSummoning', 'necroticBolt', 'undeadRestoration', 'curseCDI'],
    stats: st(62, 6, 26, 18, 11, 11, 25, 5, 8, 5, 30, 110),
    quote: '"Rise, my subjects! The hero is so very alive. Fix that."', drops: ['goronusStaff'] }),
  b({ id: 'glutko', name: 'Glutko', title: 'Gluttonous Beast', home: 'glutkoCDI', race: 'monster', classId: 'gluttonousBeast', size: 3, glyph: 'GL',
    weapons: ['glutkoMaw'], skill: 'endlessAppetite', abilities: ['crushingBite', 'swallowCDI', 'bellySlam', 'ravenousCharge'],
    stats: st(85, 29, 0, 9, 6, 20, 10, 5, 35, 4, 50, 0),
    quote: '(Something green and enormous opens one eye, and then its mouth.)', drops: ['powerSword'] }),
  b({ id: 'militron', name: 'Militron', title: 'Armored Warlord', home: 'militronCDI', race: 'demon', classId: 'armoredWarlord', size: 2, glyph: 'MI',
    weapons: ['militronsBlade'], skill: 'livingArmor', abilities: ['armoredChargeCDI', 'heavyStrike', 'burningBlade', 'ironDefense'],
    stats: st(70, 30, 10, 18, 9, 32, 15, 5, 28, 5, 50, 25),
    quote: '"No blade has ever touched me, boy. Yours will not be the first."', drops: ['militronsArmor'] }),
  b({ id: 'onkledBoss', name: 'Duke Onkled', title: 'Treacherous Noble', home: 'dodomaiCDI', race: 'hylian', classId: 'treacherousNoble', size: 1, glyph: 'DO',
    weapons: ['onkledsNobleSword'], skill: 'treacherousAllegiance', abilities: ['nobleSwordStrike', 'underhandedStrike', 'falseRetreat', 'betrayal'],
    stats: st(60, 18, 5, 20, 15, 15, 10, 5, 11, 6, 45, 20),
    quote: '"Your Majesty\'s daughter! What an — unexpected pleasure. Guards!"', drops: ['royalCrownOfHyrule', 'bookOfGamelon'] }),
  b({ id: 'omfak', name: 'Omfak', title: 'Shrine Guardian', home: 'shrineOfStrengthCDI', race: 'monster', classId: 'shrineGuardian', size: 2, glyph: 'OM',
    weapons: ['omfaksClaws', 'omfaksBolt'], skill: 'shrinesPower', abilities: ['guardianStrike', 'magicalBarrageCDI', 'shrineBarrier', 'darkPulse'],
    stats: st(65, 22, 25, 15, 10, 19, 24, 5, 22, 5, 35, 60),
    quote: '(The wolf-headed guardian lifts his claws, and the shrine\'s stones begin to glow.)', drops: ['wingedHelmet'] }),
  b({ id: 'hectanBoss', name: 'Hectan', title: 'Dark Magician', home: 'ganonsLairCDI', race: 'hylian', classId: 'darkMagician', size: 1, glyph: 'HE',
    weapons: ['phantomBoltCDI'], skill: 'darkIllusion', abilities: ['magicalProjectile', 'illusionCDI', 'darkTeleportCDI', 'arcaneExplosion'],
    stats: st(58, 6, 26, 21, 18, 10, 24, 8, 8, 6, 30, 100),
    quote: '"Strike me, then. Strike me twice. Only one of me will mind."', drops: ['shroud', 'hectansOrb'] }),
  b({ id: 'ganonCDI', name: 'Ganon (CD-i)', title: 'Dark Sorcerer', home: 'ganonsLairCDI', race: 'demon', classId: 'darkSorcererCDI', size: 2, glyph: 'GC',
    weapons: ['darkEnergyBolt', 'ganonCDIClaws'], skill: 'thePit', abilities: ['darkEnergyCDI', 'demonicGrasp', 'darkImprisonment', 'corruptingMagic', 'thePitCDI'],
    stats: st(105, 30, 38, 20, 12, 25, 32, 5, 28, 6, 50, 100),
    quote: '"Welcome to my lair. Ha ha ha ha! You will be my prisoner — in the Pit!"', drops: ['ganonsDarkRobes', 'bookOfKoridai'] }),
];

/** Each region's final boss, in route order (Koridai's is the DiC series' returning Aquamentus; Tolemac's is Manhandla — the
 *  DiC Gleeok waits in Tolemac's elite pool, as a route boss it killed commanders in one exchange). */
export const ROUTE_BOSSES: Record<string, string[]> = {
  koridaiCDI: ['aquamentus'], goronuCDI: ['goronuBoss'], glutkoCDI: ['glutko'], militronCDI: ['militron'], gamelonCDI: ['ganonDiC'], dodomaiCDI: ['onkledBoss'],
  tolemacCDI: ['manhandla'], shrineOfStrengthCDI: ['omfak'], ganonsLairCDI: ['ganonCDI'],
};
/** Route bosses' escorts (Hectan stands with Ganon in his Lair: user-approved). */
export const ESCORTS: Record<string, string[]> = {
  goronuBoss: ['stalfos', 'stalfos'], militron: ['darknut'], ganonDiC: ['moblin', 'goriya'], onkledBoss: ['darknut', 'moblin'], omfak: ['stalfos'], ganonCDI: ['hectanBoss'],
};

// Boss pools (elite fights in this campaign, other campaigns, the Random campaign and the free-for-all).
export const REGION_BOSSES: Record<string, string[]> = {
  koridaiCDI: ['aquamentus'],
  goronuCDI: ['goronuBoss'],
  glutkoCDI: ['glutko', 'manhandla'],
  militronCDI: ['militron', 'goronuBoss'],
  gamelonCDI: ['ganonDiC', 'aquamentus'],
  dodomaiCDI: ['onkledBoss', 'hectanBoss'],
  tolemacCDI: ['gleeokFlame', 'manhandla'],
  shrineOfStrengthCDI: ['omfak'],
  ganonsLairCDI: ['ganonCDI', 'hectanBoss', 'militron', 'ganonDiC'],
};

// Regional rosters: existing monsters from the three games (and the DiC series' returning ones).
export const ROSTERS: Record<string, string[]> = {
  koridaiCDI: ['moblin', 'goriya', 'octorok', 'tektite', 'keese', 'moblin'],
  goronuCDI: ['stalfos', 'gibdo', 'keese', 'stalfos', 'redead'],
  glutkoCDI: ['octorok', 'rope', 'tektite', 'moblin', 'keese', 'chuchuGreen'],
  militronCDI: ['darknut', 'ironKnuckle', 'moblin', 'stalfos', 'goriya'],
  gamelonCDI: ['moblin', 'goriya', 'octorok', 'keese', 'rope'],
  dodomaiCDI: ['moblin', 'darknut', 'goriya', 'stalfos', 'keese'],
  tolemacCDI: ['goriya', 'tektite', 'octorok', 'rope', 'keese', 'moblin', 'stalfos'],
  shrineOfStrengthCDI: ['darknut', 'stalfos', 'goriya', 'wizzrobe', 'ironKnuckle'],
  ganonsLairCDI: ['darknut', 'moblin', 'stalfos', 'wizzrobe', 'ironKnuckle', 'gibdo', 'goriya'],
};
