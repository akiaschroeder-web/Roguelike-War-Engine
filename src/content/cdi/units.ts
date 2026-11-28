import type { RaceDef, Stats, UnitTemplate } from '../../engine/types';

/** Stat order matches the design doc: HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP. */
export const st = (
  hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number, sta: number, mp: number,
): Stats => ({ hp, str, mag, skl, spd, def, res, lck, con, mov, sta, mp });

const u = (t: UnitTemplate): UnitTemplate => t;

// No new races: Hylians, demons, monsters and the rest are reused.
export const RACES: RaceDef[] = [];

// The doc's 13 units (section 1, its stat sheet, section 3). The animated Zelda and the live-action Zelda's Adventure Zelda
// share one entry (only the animated look has art so far).
export const TEMPLATES: UnitTemplate[] = [
  // ── Link: The Faces of Evil ──
  u({ id: 'linkCDI', name: 'Link (CD-i)', title: 'Adventuring Swordsman', race: 'hylian', classId: 'adventuringSwordsman', size: 1, home: 'koridaiCDI', glyph: 'LC', rare: true,
    stats: st(32, 17, 8, 16, 17, 12, 10, 22, 9, 6, 40, 25), weapons: ['smartSword'], skill: 'adventureAwaits',
    abilities: ['swordBeamCDI', 'bombTossCDI', 'heroicLeap', 'dinnerTime'],
    bio: 'The hero who was bored in the castle until a flying sorcerer on a carpet asked him to save Koridai. He has a sword, a shield, a lantern, and an enormous appetite. He is never bored for long.' }),
  u({ id: 'gwonam', name: 'Gwonam', title: 'Flying Sorcerer', race: 'hylian', classId: 'flyingSorcerer', size: 1, home: 'koridaiCDI', glyph: 'GW', rare: true,
    stats: st(27, 4, 28, 19, 18, 6, 24, 17, 6, 9, 20, 75), weapons: ['gwonamsStaff'], skill: 'magicCarpet',
    abilities: ['magicBlastCDI', 'carpetTransport', 'propheticVision', 'sorcerersWind'],
    bio: 'An old sorcerer in a purple turban who rides a magic carpet and speaks only in excited rhyming couplets. He saw Ganon\'s grip on Koridai in a vision and flew straight to Hyrule for a hero.' }),
  u({ id: 'goronu', name: 'Goronu', title: 'Necromancer', race: 'demon', classId: 'necromancer', size: 1, home: 'goronuCDI', glyph: 'GO', rare: true,
    stats: st(35, 5, 30, 18, 11, 8, 25, 5, 7, 5, 20, 80), weapons: ['goronusStaff'], skill: 'masterOfTheDead',
    abilities: ['boneSummoning', 'necroticBolt', 'undeadRestoration', 'curseCDI'],
    bio: 'A crowned, green-skinned sorcerer in a grey hood, one of the Faces of Evil. He raises the dead of Koridai and calls them his subjects.' }),
  u({ id: 'glutko', name: 'Glutko', title: 'Gluttonous Beast', race: 'monster', classId: 'gluttonousBeast', size: 3, home: 'glutkoCDI', glyph: 'GL', rare: true,
    stats: st(85, 29, 0, 9, 6, 20, 10, 5, 35, 4, 50, 0), weapons: ['glutkoMaw'], skill: 'endlessAppetite',
    abilities: ['crushingBite', 'swallowCDI', 'bellySlam', 'ravenousCharge'],
    bio: 'A green, one-eyed mountain of a monster that guards Ganon\'s holdings by eating everything that comes near. It is never full.' }),
  u({ id: 'militron', name: 'Militron', title: 'Armored Warlord', race: 'demon', classId: 'armoredWarlord', size: 2, home: 'militronCDI', glyph: 'MI', rare: true,
    stats: st(70, 30, 10, 18, 9, 32, 15, 5, 28, 5, 50, 25), weapons: ['militronsBlade'], skill: 'livingArmor',
    abilities: ['armoredChargeCDI', 'heavyStrike', 'burningBlade', 'ironDefense'],
    bio: 'A towering suit of blue, horned armour with red eyes behind the visor, the warlord of the Faces of Evil. Blows ring off him — until the armour cracks.' }),
  // ── Zelda: The Wand of Gamelon ──
  u({ id: 'zeldaCDI', name: 'Zelda (CD-i)', title: 'Royal Adventurer', race: 'hylian', classId: 'royalAdventurer', size: 1, home: 'gamelonCDI', glyph: 'ZC', rare: true,
    stats: st(29, 12, 24, 18, 16, 9, 22, 18, 7, 6, 30, 65), weapons: ['wandOfGamelon'], skill: 'wandOfGamelonSkill',
    abilities: ['royalSlash', 'wandStrike', 'sacredLight', 'bookOfGamelonSeal'],
    bio: 'The princess who set out to rescue her father and her hero on Gamelon, and later the Zelda of Tolemac in Zelda\'s Adventure. She brings a sword, a wand and very little patience for villains.' }),
  u({ id: 'kingHarkinian', name: 'King Harkinian', title: 'Royal Commander', race: 'hylian', classId: 'royalCommanderCDI', size: 1, home: 'dodomaiCDI', glyph: 'KH', rare: true,
    stats: st(42, 20, 5, 13, 8, 18, 12, 20, 15, 4, 40, 15), weapons: ['harkiniansSword'], skill: 'myBoy',
    abilities: ['royalSwordCDI', 'royalDecreeCDI', 'dinnerFeast', 'kingsCommand'],
    bio: 'The bearded, ring-fingered King of Hyrule: loud, cheerful, fond of a good dinner and of shouting "Squadala!" at the start of every journey. He went to Gamelon to help Duke Onkled and did not come back on schedule.' }),
  u({ id: 'morshu', name: 'Morshu', title: 'Traveling Merchant', race: 'hylian', classId: 'travelingMerchantCDI', size: 1, home: 'gamelonCDI', glyph: 'MO',
    stats: st(38, 10, 0, 15, 8, 12, 8, 35, 15, 4, 40, 0), weapons: ['morshusLamp'], skill: 'rupeesOnly',
    abilities: ['lampOilCDI', 'ropeToss', 'bombSale', 'emergencySupplies', 'creditRefused'],
    bio: 'A round merchant in a green feathered hat who sells lamp oil, rope and bombs. You want it? It\'s yours, my friend — as long as you have enough Rupees. He does not fight much. He does not need to.' }),
  u({ id: 'impaCDI', name: 'Impa (CD-i)', title: 'Royal Advisor', race: 'hylian', classId: 'royalAdvisorCDI', size: 1, home: 'gamelonCDI', glyph: 'IC',
    stats: st(25, 5, 22, 17, 9, 7, 24, 19, 6, 5, 20, 60), weapons: ['impasPyramid'], skill: 'royalGuidanceCDI',
    abilities: ['protectiveMagic', 'healingTouch', 'ancientKnowledge', 'royalBlessing'],
    bio: 'Zelda\'s elderly nursemaid and advisor, who holds a glowing pyramid and remembers everything. Whoever travels with her learns faster, whether they like it or not.' }),
  u({ id: 'dukeOnkled', name: 'Duke Onkled', title: 'Treacherous Noble', race: 'hylian', classId: 'treacherousNoble', size: 1, home: 'dodomaiCDI', glyph: 'DO', rare: true,
    stats: st(35, 18, 5, 20, 15, 13, 9, 5, 10, 6, 35, 15), weapons: ['onkledsNobleSword'], skill: 'treacherousAllegiance',
    abilities: ['nobleSwordStrike', 'underhandedStrike', 'falseRetreat', 'betrayal'],
    bio: 'The orange-robed Duke of Gamelon, who begged the King for help and then handed him to Ganon. He grovels beautifully. He also never strikes first — only second, where it hurts.' }),
  // ── Zelda's Adventure ──
  u({ id: 'omfak', name: 'Omfak', title: 'Shrine Guardian', race: 'monster', classId: 'shrineGuardian', size: 2, home: 'shrineOfStrengthCDI', glyph: 'OM', rare: true,
    stats: st(65, 22, 25, 15, 10, 19, 24, 5, 22, 5, 35, 60), weapons: ['omfaksClaws', 'omfaksBolt'], skill: 'shrinesPower',
    abilities: ['guardianStrike', 'magicalBarrageCDI', 'shrineBarrier', 'darkPulse'],
    bio: 'The wolf-headed warrior in purple and gold who holds the Shrine of Strength in Tolemac. Inside his shrine, the old magic answers him.' }),
  // ── Ganon's side ──
  u({ id: 'hectan', name: 'Hectan', title: 'Dark Magician', race: 'hylian', classId: 'darkMagician', size: 1, home: 'ganonsLairCDI', glyph: 'HE', rare: true,
    stats: st(38, 6, 28, 21, 18, 8, 24, 8, 7, 6, 25, 70), weapons: ['hectansOrb'], skill: 'darkIllusion',
    abilities: ['magicalProjectile', 'illusionCDI', 'darkTeleportCDI', 'arcaneExplosion'],
    bio: 'A teal-bearded wizard in blue robes who serves Ganon. Strike him and you strike a phantom; the real Hectan is a step to the left, laughing.' }),
  u({ id: 'ganonCDI', name: 'Ganon (CD-i)', title: 'Dark Sorcerer', race: 'demon', classId: 'darkSorcererCDI', size: 2, home: 'ganonsLairCDI', glyph: 'GC', rare: true,
    stats: st(105, 30, 38, 20, 12, 25, 32, 5, 28, 6, 50, 100), weapons: ['darkEnergyBolt', 'ganonCDIClaws'], skill: 'thePit',
    abilities: ['darkEnergyCDI', 'demonicGrasp', 'darkImprisonment', 'corruptingMagic', 'thePitCDI'],
    bio: 'The horned, clawed Prince of Darkness of the CD-i games, in robes as dark as his laughter. He rules Koridai from the shadows and keeps a pit for those who displease him. The Book of Koridai and the Book of Gamelon were written to stop him.' }),
];

export const CDI_IDS = TEMPLATES.map((t) => t.id);
/** The Faces of Evil and their master (the group support). */
export const FACES_OF_EVIL = ['ganonCDI', 'goronu', 'militron', 'hectan'];
