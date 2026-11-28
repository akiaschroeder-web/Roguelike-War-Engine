import type { Rarity, WeaponDef, WeaponType } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 2500 };

const w = (
  id: string, name: string, type: WeaponType, rarity: Rarity, might: number, hit: number, crit: number,
  weight: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {},
): WeaponDef => ({ id, name, type, rarity, might, hit, crit, weight, minRange, maxRange, price: PRICE[rarity], ...extra });
const nat = (id: string, name: string, might: number, hit: number, crit: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {}) =>
  w(id, name, 'natural', 'common', might, hit, crit, 0, minRange, maxRange, { uses: 0, unique: true, ...extra });
const sig = (extra: Partial<WeaponDef> = {}) => ({ unique: true, ...extra });

// Section 4's main-hand equipment (Might and rarity from the doc where it gives them; hit, crit, weight, range and the
// rest are my proposals). Effects named in `cd` live in engine/cdi.ts.
export const WEAPONS: WeaponDef[] = [
  w('smartSword', 'Smart Sword', 'sword', 'legendary', 23, 90, 10, 6, 1, 2, sig({ beam: 2,
    desc: 'The blade Link was given for Koridai. Ranged sword beams: attacks at 2 spaces are magical beams costing 2 MP.' })),
  w('powerSword', 'Power Sword', 'sword', 'epic', 19, 85, 5, 8, 1, 1, sig({ cd: ['armorBreaker'],
    desc: 'A heavy, enchanted blade. More damage against armoured enemies: +30% against armoured classes, constructs and armour-wearing bosses.' })),
  w('wandOfGamelon', 'Wand of Gamelon', 'magic', 'legendary', 26, 90, 5, 2, 1, 2, sig({ element: 'light', cd: ['sacredWand'],
    desc: 'The wand Ganon stole from Gamelon\'s king. Light magic; sacred abilities deal 25% more.' })),
  w('bookOfKoridai', 'Book of Koridai', 'magic', 'mythic', 22, 90, 0, 3, 1, 2, sig({ element: 'light', cd: ['sealDemon'],
    desc: 'The book that once sealed Ganon. Powerful sealing magic: +50% against demons (and doubled against Ganon).' })),
  w('bookOfGamelon', 'Book of Gamelon', 'magic', 'mythic', 20, 90, 0, 3, 1, 2, sig({ element: 'light', cd: ['suppress', 'ganonBane'],
    desc: 'Gamelon\'s holy book. Suppresses enemy special abilities: a hit Silences the target for 2 turns. Ganon takes 50% more from it.' })),
  w('harkiniansSword', "Harkinian's Sword", 'sword', 'epic', 21, 85, 5, 9, 1, 1, sig({ cd: ['leadership'],
    desc: 'The King\'s broad blade. Stronger leadership: My Boy reaches 1 space further and grants +2 more STR.' })),
  w('goronusStaff', "Goronu's Staff", 'magic', 'epic', 18, 85, 5, 3, 1, 2, sig({ element: 'dark', cd: ['necro'],
    desc: 'A bone-topped staff. Stronger undead summons: Bone Summoning raises two Stalfos, with 30% more HP.' })),
  // ── Character weapons ──
  w('gwonamsStaff', "Gwonam's Staff", 'magic', 'rare', 12, 90, 5, 2, 1, 2, sig({ desc: 'A gnarled staff that crackles with rhyming magic.' })),
  w('morshusLamp', "Morshu's Lamp", 'hammer', 'rare', 9, 85, 0, 5, 1, 1, sig({ element: 'fire', desc: 'A heavy brass lamp, full of lamp oil. It\'s yours, my friend — the bruise, anyway.' })),
  w('impasPyramid', "Impa's Pyramid", 'magic', 'rare', 12, 90, 0, 2, 1, 2, sig({ element: 'light', desc: 'A glowing crystal pyramid that remembers the old prophecies.' })),
  w('onkledsNobleSword', 'Noble Sword', 'sword', 'rare', 14, 90, 10, 5, 1, 1, sig({ desc: 'A jewelled duelling sword, made for stabbing people who trust you.' })),
  w('hectansOrb', "Hectan's Orb", 'magic', 'epic', 16, 90, 5, 2, 1, 2, sig({ element: 'dark', desc: 'A teal orb that throws phantom bolts.' })),
  // ── The villains' boss-form weapons (they drop their real equipment; these keep the route bosses from one-shotting) ──
  w('boneStaffBoss', 'Bone Wand', 'magic', 'rare', 8, 85, 0, 3, 1, 2, sig({ element: 'dark', desc: 'A lesser wand of bone, carried by Koridai\'s necromancers.' })),
  w('phantomBoltCDI', 'Phantom Bolt', 'magic', 'rare', 8, 85, 0, 2, 1, 2, sig({ element: 'dark', desc: 'A bolt of illusion, thrown by Ganon\'s magicians.' })),
  // ── Natural weapons ──
  nat('darkEnergyBolt', 'Dark Energy', 10, 85, 0, 1, 3, { magicContact: true, element: 'dark' }),
  nat('ganonCDIClaws', 'Demon Claws', 12, 80, 5, 1, 1),
  nat('glutkoMaw', 'Gaping Maw', 8, 80, 5, 1, 1),
  nat('militronsBlade', 'Burning Blade', 10, 85, 5, 1, 1, { element: 'fire' }),
  nat('omfaksClaws', 'Wolf Claws', 10, 85, 10, 1, 1),
  nat('omfaksBolt', 'Shrine Bolt', 8, 85, 0, 2, 3, { magicContact: true, element: 'light' }),
];
