import type { ItemDef } from '../../engine/types';

const it = (d: ItemDef): ItemDef => d;

// Section 4's pack items. Water of Life (Zelda II), Lantern Oil (Twilight Princess) and Bombs reuse their entries; the
// specials are resolved in engine/cdi.ts useCdiItem.
export const ITEMS: ItemDef[] = [
  it({ id: 'climbingRope', name: 'Rope', kind: 'buff', rarity: 'common', price: 40, power: 0, uses: 2, buff: { mov: 2 }, buffTurns: 1,
    desc: 'A coil of good rope: a temporary crossing or a climb. +2 MOV this turn.' }),
  it({ id: 'magicLantern', name: 'Magic Lantern', kind: 'special', rarity: 'uncommon', price: 120, power: 0, uses: 3,
    desc: 'A lantern whose light shows what hides: reveals hidden enemies and traps within 6.' }),
  it({ id: 'bellCDI', name: 'Bell', kind: 'special', rarity: 'uncommon', price: 100, power: 0, uses: 2,
    desc: 'Its ring disrupts magical concealment: enemies within 4 lose Veiled and their illusions and wards.' }),
  it({ id: 'magicCloak', name: 'Magic Cloak', kind: 'special', rarity: 'rare', price: 160, power: 0, uses: 1,
    desc: 'Briefly conceals the user: Veiled for 2 turns.' }),
  it({ id: 'royalDinner', name: 'Royal Dinner', kind: 'special', rarity: 'rare', price: 140, power: 0, uses: 1,
    desc: 'A feast fit for a king: restores 50% HP and STA. (Food: stronger for royal diners.)' }),
  it({ id: 'sacredSignOfKoridai', name: 'Sacred Sign of Koridai', kind: 'buff', rarity: 'rare', price: 150, power: 0, uses: 1, buff: { res: 5 }, buffTurns: 3,
    desc: 'A holy sign of the island: +5 RES and 30% less damage from dark magic for 3 turns.' }),
];

/** The seven Celestial Signs of Tolemac's shrines (quest items: section 4). */
export const QUEST_ITEMS: { id: string; name: string; desc: string }[] = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
  id: `celestialSign${n}`, name: `Celestial Sign ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][n - 1]}`,
  desc: 'One of the seven Celestial Signs from Tolemac\'s shrines. With all seven, the way to Ganon\'s Lair opens wider: Ganon fights weakened.',
}));
