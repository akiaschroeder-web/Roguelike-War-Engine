import type { GearDef, GearSlotKind, Rarity } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 200, uncommon: 350, rare: 600, epic: 1000, legendary: 1600, mythic: 2600 };
const g = (id: string, name: string, slot: GearSlotKind, rarity: Rarity, stats: GearDef['stats'], desc: string, cd: string[] = []): GearDef =>
  ({ id, name, slot, rarity, price: PRICE[rarity], stats, desc, unique: true, ...(cd.length ? { cd } : {}) });

// The doc's body and accessory pieces. The Triforce pieces, shields, bombs and boomerangs reuse existing entries.
export const GEAR: GearDef[] = [
  g('princessAdventuringClothes', "Princess's Adventuring Clothes", 'body', 'epic', { spd: 4, def: 3, res: 2 }, '+4 SPD, +3 DEF, +2 RES.'),
  g('ganonsSorcererRobes', "Ganon's Sorcerer Robes", 'body', 'legendary', { mag: 8, res: 6 }, '+8 MAG, +6 RES.'),
  g('evilJar', 'Evil Jar', 'accessory', 'mythic', { mag: 2 }, '+2 MAG. Stores defeated allied monsters (25%) to redeploy mid-battle at reduced HP (Evil Jar Release).', ['evilJar']),
];
