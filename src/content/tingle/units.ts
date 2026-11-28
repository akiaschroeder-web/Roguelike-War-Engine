import type { ClassDef, Growths, MoveType, RaceDef, Stats, UnitTemplate, WeaponType } from '../../engine/types';
import { st } from '../cdi/units';

const u = (t: UnitTemplate): UnitTemplate => t;
const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
const base = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number): Stats => ({
  hp, str, mag, skl, spd, def, res, lck, con, mov, sta: 35, mp: 20,
});
const c = (id: string, name: string, icon: string, weapons: WeaponType[], moveType: MoveType, growths: Growths, tags: string[] = []): ClassDef =>
  ({ id, name, icon, weapons, moveType, base: base(26, 9, 6, 15, 14, 8, 8, 18, 6, 6), growths, tags });

// New races: the Rupee spirit, the scarecrows (Kakashi, Pierre and Bonooru: straw, nature), the tin guardian and the
// two animals. The Tingle Island brothers and Pinkle are Hylians.
export const RACES: RaceDef[] = [
  { id: 'rupeeSpirit', name: 'Rupee Spirit', desc: 'A being of pure greed that sits on a cloud above Rupeeland. Rupees are its body, its food and its magic.', tags: ['spirit'], flies: false },
  { id: 'scarecrow', name: 'Scarecrow', desc: 'Straw and stitching with a soul inside. Light, tireless and immune to poison and bleeding, but straw burns.', tags: ['straw', 'nature'] },
  { id: 'tinGuardian', name: 'Tin Guardian', desc: 'A machine of riveted metal with a guardian\'s heart. Never sick, never sleepy, repaired rather than healed.', tags: ['mechanical', 'construct', 'robot'] },
  { id: 'lionFolk', name: 'Lion', desc: 'A great maned beast who walks on two legs. Strong, fast, and braver than he thinks.', tags: ['beast'] },
  { id: 'canine', name: 'Dog', desc: 'A loyal hound with a nose for treasure.', tags: ['beast', 'canine'] },
];

// The spec's eleven classes (nine from the Tingle pack, two from the scarecrow add-on).
export const CLASSES: ClassDef[] = [
  c('rupeeDemon', 'Rupee Demon', '💎', ['magic', 'staff'], 'foot', g(45, 10, 40, 25, 15, 25, 35, 40)),
  c('rupeeAssistant', 'Rupee Assistant', '💗', ['magic', 'staff'], 'foot', g(45, 10, 45, 35, 40, 15, 40, 55)),
  c('treasureHound', 'Treasure Hound', '🐕', ['natural'], 'foot', g(50, 30, 0, 45, 60, 15, 20, 60)),
  c('scarecrowAdventurer', 'Scarecrow Adventurer', '🌾', ['natural', 'gauntlet'], 'foot', g(50, 30, 5, 40, 55, 15, 30, 45)),
  c('mechanicalGuardian', 'Mechanical Guardian', '🤖', ['gauntlet', 'natural'], 'armor', g(70, 45, 0, 30, 15, 60, 25, 20)),
  c('beastWarrior', 'Beast Warrior', '🦁', ['gauntlet', 'natural'], 'foot', g(75, 55, 0, 35, 50, 30, 20, 30)),
  c('towerWorker', 'Tower Worker', '🔨', ['hammer', 'axe', 'natural'], 'foot', g(55, 30, 5, 40, 25, 35, 20, 40)),
  c('islandExplorer', 'Island Explorer', '🧭', ['sword', 'dagger', 'sling', 'natural'], 'foot', g(50, 25, 10, 45, 45, 20, 20, 55)),
  c('reluctantLaborer', 'Reluctant Laborer', '📦', ['hammer', 'axe', 'natural'], 'foot', g(50, 25, 0, 30, 40, 25, 15, 25)),
  c('wanderingScarecrow', 'Wandering Scarecrow', '🌾', ['gauntlet', 'natural'], 'foot', g(50, 20, 30, 40, 55, 15, 25, 50)),
  c('musicalScarecrow', 'Musical Scarecrow', '🎵', ['gauntlet', 'natural', 'instrument'], 'foot', g(50, 15, 45, 50, 20, 20, 40, 50)),
];

// The spec's stat sheets (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP); growth rates are my proposals.
export const TEMPLATES: UnitTemplate[] = [
  u({ id: 'uncleRupee', name: 'Uncle Rupee', title: 'Rupee Demon', race: 'rupeeSpirit', classId: 'rupeeDemon', size: 2, home: 'terminaField', glyph: 'UR', rare: true,
    stats: st(100, 15, 40, 25, 12, 24, 32, 40, 25, 5, 40, 100), growths: g(40, 8, 35, 20, 10, 20, 30, 35),
    weapons: ['uncleRupeesScepter'], skill: 'rupeeDrivenExistence',
    abilities: ['rupeeBlast', 'goldenBarrier', 'rupeeDrain', 'greedsInfluence', 'goldenOffering', 'wrathOfRupeeland'],
    bio: 'The glowing old sage on his cloud, master of Rupeeland, who promised a lazy man paradise in exchange for Rupees. His magic costs money, and he always has more.' }),
  u({ id: 'pinkle', name: 'Pinkle', title: 'Rupee Assistant', race: 'hylian', classId: 'rupeeAssistant', size: 1, home: 'terminaField', glyph: 'PK',
    stats: st(25, 4, 20, 18, 16, 5, 19, 30, 5, 6, 20, 60), growths: g(40, 8, 45, 35, 40, 12, 40, 55),
    weapons: ['pinklesWand'], skill: 'rupeeAdvisor',
    abilities: ['pinkMagic', 'helpfulAdvice', 'rupeeRecovery', 'goldenHealing', 'emergencyFunds'],
    bio: 'Tingle\'s cheerful guide through Rupeeland, in pink from her hood to her boots. She knows where every Rupee in the world is hiding, and what it will cost you.' }),
  u({ id: 'barkle', name: 'Barkle', title: 'Treasure Hound', race: 'canine', classId: 'treasureHound', size: 1, home: 'terminaField', glyph: 'BK',
    stats: st(22, 9, 0, 20, 24, 5, 8, 28, 4, 8, 35, 0), growths: g(45, 30, 0, 45, 60, 15, 20, 60),
    weapons: ['barklesBite'], skill: 'treasureSniffer',
    abilities: ['tgBite', 'tgDig', 'trackingScent', 'tgFetch', 'protectiveBark'],
    bio: 'A little dog in a green hood just like Tingle\'s, who follows his nose straight to buried Rupees. Very good boy.' }),
  u({ id: 'kakashi', name: 'Kakashi', title: 'Scarecrow Adventurer', race: 'scarecrow', classId: 'scarecrowAdventurer', size: 1, home: 'kokiriForest', glyph: 'KK',
    stats: st(28, 10, 0, 15, 18, 5, 12, 18, 4, 6, 35, 0), growths: g(45, 30, 0, 40, 55, 15, 30, 45),
    weapons: ['kakashisStrawFists'], skill: 'stuffedWithStraw',
    abilities: ['strawStrike', 'playDead', 'scarecrowStance', 'strawScatter', 'restuff'],
    bio: 'The round, grinning scarecrow from the Balloon Trip of Love, who wants a brain and has more sense than he lets on. Easy to overlook. That is the point.' }),
  u({ id: 'buriki', name: 'Buriki', title: 'Mechanical Guardian', race: 'tinGuardian', classId: 'mechanicalGuardian', size: 1, home: 'hyruleCastle', glyph: 'BR',
    stats: st(48, 22, 0, 14, 7, 26, 12, 10, 18, 5, 55, 0), growths: g(65, 40, 0, 30, 12, 55, 20, 20),
    weapons: ['burikisIronFists'], skill: 'mechanicalBody',
    abilities: ['mechanicalPunch', 'ironGuard', 'mechanicalCharge', 'emergencyRepair', 'overclock'],
    bio: 'A silver robot with a guardian\'s heart, met on the Balloon Trip of Love. She wants to feel something. She already does; she just has to admit it.' }),
  u({ id: 'lion', name: 'Lion', title: 'Beast Warrior', race: 'lionFolk', classId: 'beastWarrior', size: 2, home: 'lostWoods', glyph: 'LN',
    stats: st(55, 25, 0, 18, 23, 14, 9, 15, 22, 8, 55, 0), growths: g(70, 50, 0, 35, 50, 28, 18, 30),
    weapons: ['lionsClaws'], skill: 'courageWithin',
    abilities: ['clawSwipe', 'pounce', 'frightenedRetreat', 'courageousRoar', 'kingOfBeasts'],
    bio: 'A huge, shaggy lion in blue armour who is scared of nearly everything. Every fight he wins makes him a little braver, and he wins more than he expects.' }),
  u({ id: 'ankle', name: 'Ankle', title: 'Tower Worker', race: 'hylian', classId: 'towerWorker', size: 1, home: 'greatSea', glyph: 'AN',
    stats: st(28, 10, 2, 16, 10, 12, 7, 17, 9, 5, 45, 10), growths: g(55, 30, 5, 40, 25, 35, 18, 40),
    weapons: ['towerMaintenanceHammer'], skill: 'hardworkingBrother',
    abilities: ['hammerStrike', 'maintenance', 'helpingHand', 'emergencyConstruction', 'brotherlyEncouragement'],
    bio: 'One of Tingle\'s brothers in a pink suit, who keeps Tingle Tower standing and turns the crank on the deciphering machine. Hardworking, kind, and very tired.' }),
  u({ id: 'knuckle', name: 'Knuckle', title: 'Island Explorer', race: 'hylian', classId: 'islandExplorer', size: 1, home: 'greatSea', glyph: 'KN',
    stats: st(26, 9, 3, 19, 18, 7, 8, 24, 7, 7, 35, 15), growths: g(50, 25, 8, 45, 45, 18, 20, 55),
    weapons: ['knucklesFists'], skill: 'islandExplorer',
    abilities: ['explorersStrike', 'treasureSearch', 'islandNavigation', 'hiddenShortcut', 'buriedFortune'],
    bio: 'Tingle\'s other brother, in blue. He knows every island on the Great Sea and every shortcut across them, and he never stops looking for treasure.' }),
  u({ id: 'davidJr', name: 'David Jr.', title: 'Reluctant Laborer', race: 'hylian', classId: 'reluctantLaborer', size: 1, home: 'greatSea', glyph: 'DJ',
    stats: st(25, 8, 0, 12, 15, 8, 5, 10, 7, 6, 40, 0), growths: g(50, 25, 0, 30, 40, 22, 15, 25),
    weapons: ['laborersFists'], skill: 'unwillingEmployee',
    abilities: ['laborersStrike', 'reluctantAssistance', 'desperateEscape', 'heavyLifting', 'overworked'],
    bio: 'The man in the white suit who turns the crank at Tingle Tower. He is not related to Tingle, he would like everyone to know, and he would like to go home.' }),
  // ── The Ocarina of Time scarecrow add-on ──
  u({ id: 'pierre', name: 'Pierre', title: 'Wandering Scarecrow', race: 'scarecrow', classId: 'wanderingScarecrow', size: 1, home: 'zorasDomain', glyph: 'PI',
    stats: st(28, 8, 12, 16, 19, 6, 10, 20, 4, 7, 35, 40), growths: g(45, 20, 30, 40, 55, 15, 25, 50),
    weapons: ['piersStrawArms'], skill: 'wanderingScarecrowSkill',
    abilities: ['strawStrike', 'popUp', 'grapplingAssistance', 'scarecrowDance', 'danceTheNightAway', 'restuffOoT'],
    bio: 'The scarecrow by Lake Hylia who remembers any song you teach him, then pops up wherever you play it. Later he turns up in Termina, still dancing.' }),
  u({ id: 'bonooru', name: 'Bonooru', title: 'Musical Scarecrow', race: 'scarecrow', classId: 'musicalScarecrow', size: 1, home: 'zorasDomain', glyph: 'BO',
    stats: st(30, 7, 18, 21, 9, 8, 15, 22, 5, 4, 30, 65), growths: g(45, 15, 45, 50, 20, 20, 40, 50),
    weapons: ['bonoorusStrawArms'], skill: 'unforgettableMelody',
    abilities: ['strawSwing', 'memorizeMelody', 'repeatMelody', 'musicalInstruction', 'familiarTune', 'scarecrowChorus', 'restuffOoT'],
    bio: 'Pierre\'s brother at Lake Hylia, who loves music more than anything and never forgets a tune. Play him something; he\'ll play it back.' }),
];

export const TINGLE_IDS = TEMPLATES.map((t) => t.id);
/** The Balloon Trip of Love trio, the Tingle Island workers and the scarecrows. */
export const BALLOON_TRIO = ['kakashi', 'buriki', 'lion'];
export const ISLAND_WORKERS = ['ankle', 'knuckle', 'davidJr'];
export const SCARECROWS = ['kakashi', 'pierre', 'bonooru'];
