import type { Rarity, WeaponDef, WeaponType } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 2500 };

const w = (
  id: string, name: string, type: WeaponType, rarity: Rarity, might: number, hit: number, crit: number,
  weight: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {},
): WeaponDef => ({ id, name, type, rarity, might, hit, crit, weight, minRange, maxRange, price: PRICE[rarity], ...extra });
const nat = (id: string, name: string, might: number, hit: number, crit: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {}) =>
  w(id, name, 'natural', 'common', might, hit, crit, 0, minRange, maxRange, { uses: 0, unique: true, ...extra });
const sig = (extra: Partial<WeaponDef> = {}) => ({ unique: true, ...extra });

// Section 6's exclusive main-hand and two-handed equipment (Might and rarity from the doc where it gives them; hit,
// crit, weight, range and the rest are my proposals). Effects named in `hw` live in engine/warriors.ts. The ancient
// Sages use the existing Great Eagle Bow, Boulder Breaker, Zora and Gerudo weapons.
export const WEAPONS: WeaponDef[] = [
  w('bookOfSorcery', 'Book of Sorcery', 'magic', 'legendary', 26, 90, 5, 3, 1, 2, sig({ element: 'light', hw: ['barriers'],
    desc: 'Lana\'s tome: light magic. Its wielder can raise a Sorcery Wall (a destructible barrier).' })),
  w('summoningGateHW', 'Summoning Gate', 'magic', 'legendary', 22, 85, 0, 4, 1, 2, sig({ hw: ['gate'],
    desc: 'A portable portal: its wielder can open a Summoning Gate (a temporary monster on your side).' })),
  w('spiritTome', 'Spirit Tome', 'magic', 'epic', 20, 90, 0, 2, 1, 2, sig({ element: 'nature', hw: ['constructs'],
    desc: 'Stronger construct and plant magic: Sorcery Walls and Deku Spears are 30% sturdier and hit 30% harder.' })),
  w('ciasScepter', "Cia's Scepter", 'magic', 'mythic', 32, 90, 10, 3, 1, 2, sig({ element: 'dark', hw: ['shadows'],
    desc: 'Dark magic. Stronger shadow summons: Cia\'s shadow reflections fight at 20% more of their original\'s strength.' })),
  w('linklesCrossbows', "Linkle's Crossbows", 'bow', 'legendary', 13, 90, 10, 4, 1, 2, sig({ twoHanded: true, brave: true, hw: ['crossbows'],
    desc: 'Two-handed. Two attacks per standard attack, and fires at point-blank range too.' })),
  w('dragonKnightsSpear', "Dragon Knight's Spear", 'lance', 'legendary', 27, 85, 10, 10, 1, 2, sig({ hw: ['dragonFire'],
    desc: 'Volga\'s spear (reach 1–2): extra fire damage (+5 against foes that don\'t resist fire).' })),
  w('terrakosGear', "Terrako's Gear of the Protector", 'magic', 'legendary', 18, 95, 5, 2, 1, 3, sig({ magicContact: true, hw: ['protector'],
    desc: 'A Guardian\'s eye-beam (reach 1–3). Stronger Guardian lasers and temporal abilities: +25%.' })),
  w('swordsOfValiance', 'Swords of Valiance', 'sword', 'legendary', 22, 90, 15, 6, 1, 1, sig({ twoHanded: true, hw: ['valiance'],
    desc: 'Twin Yiga blades. More counter damage: counterattacks deal 30% more.' })),
  w('astorsMaliceOrb', "Astor's Malice Orb", 'magic', 'legendary', 24, 90, 0, 3, 1, 2, sig({ element: 'dark', hw: ['malice'],
    desc: 'Makes and manipulates Malice: hits corrupt with Malice (30%), and Malice terrain within 2 strengthens the wielder (+3 MAG).' })),
  w('wanderersSword', "Wanderer's Sword", 'sword', 'rare', 9, 90, 5, 4, 1, 1, sig({ hw: ['fruit'],
    desc: 'More damage with fruit abilities: Calamo\'s fruit and bomb abilities (and thrown fruit) deal 30% more.' })),
  w('constructSword', 'Construct Sword', 'sword', 'epic', 16, 90, 5, 6, 1, 1, sig({ element: 'light', desc: 'A blade of Zonai light.' })),
  w('cadencesShovel', "Cadence's Shovel", 'hammer', 'epic', 17, 85, 5, 7, 1, 1, sig({ hw: ['shovel'],
    desc: 'Digs through eligible terrain (Dig: cracked walls, boulders, rubble and trees next to you become open ground).' })),
  w('goldenLute', 'Golden Lute', 'magic', 'mythic', 30, 90, 0, 3, 1, 2, sig({ hw: ['lute'],
    desc: 'Powerful music: the wielder\'s music abilities are 25% stronger and the Golden Lute\'s aura reaches 1 space further.' })),
  w('necrodancersBaton', "NecroDancer's Baton", 'magic', 'mythic', 34, 90, 5, 2, 1, 2, sig({ element: 'dark', hw: ['rhythmBreak'],
    desc: 'Rhythm-altering attacks: hits throw the target off the beat (−3 SPD and SKL for a turn).' })),
  // ── Character weapons ──
  w('wizzrosOrb', "Wizzro's Orb", 'magic', 'epic', 18, 90, 5, 2, 1, 2, sig({ element: 'dark', desc: 'A ball of hungry dark magic.' })),
  w('harbingerLaser', 'Malice Laser', 'magic', 'epic', 17, 90, 5, 2, 1, 3, sig({ magicContact: true, element: 'dark', desc: 'A Guardian eye-beam gone pink with Malice.' })),
  w('dekuSlingHW', 'Deku Seed Shooter', 'sling', 'uncommon', 7, 95, 5, 1, 1, 2, sig({ desc: 'Yves\'s seeds, spat at speed.' })),
  w('merchantsCane', "Merchant's Cane", 'hammer', 'rare', 13, 85, 5, 6, 1, 1, sig({ desc: 'A heavy walking cane with a gold knob. It has settled a great many arguments.' })),
  // ── The villains' boss-form weapons (they drop their real equipment; these keep early route bosses from one-shotting) ──
  w('shadowScepterHW', 'Shadow Scepter', 'magic', 'rare', 12, 85, 0, 3, 1, 2, sig({ element: 'dark', desc: 'A lesser scepter of shadow, carried into battle by the Valley\'s sorcerers.' })),
  w('maliceBoltHW', 'Malice Bolt', 'magic', 'rare', 12, 85, 0, 3, 1, 3, sig({ element: 'dark', desc: 'A bolt of raw Malice, hurled by the Calamity\'s servants.' })),
  // ── Natural weapons ──
  nat('dragonVolgaFangs', 'Dragon Fangs', 18, 80, 5, 1, 1, { element: 'fire' }),
  nat('dragonVolgaFire', 'Dragonfire', 15, 85, 0, 2, 3, { magicContact: true, element: 'fire', inflict: { status: 'burn', chance: 25, turns: 2 } }),
  nat('ganonWarriorsClaws', 'Beast Claws', 22, 80, 10, 1, 1),
  nat('ganonWarriorsLightning', 'Dark Lightning', 16, 85, 0, 2, 4, { magicContact: true, element: 'lightning' }),
  nat('manifestedClaws', 'Malice Claws', 18, 85, 10, 1, 1, { element: 'dark' }),
  nat('manifestedBlade', 'Ancient Blade', 16, 85, 5, 1, 2),
  nat('forbiddenBlade', 'Forbidden Blade', 17, 85, 10, 1, 1, { element: 'dark' }),
  nat('barrierPulse', 'Barrier Pulse', 3, 80, 0, 1, 1, { magicContact: true, element: 'light' }),
  nat('dekuSpearThorn', 'Spear Thorn', 8, 90, 5, 1, 2),
];
