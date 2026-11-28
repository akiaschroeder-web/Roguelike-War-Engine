import type { GearDef, GearSlotKind, Rarity } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 200, uncommon: 350, rare: 600, epic: 1000, legendary: 1600, mythic: 2600 };
const g = (id: string, name: string, slot: GearSlotKind, rarity: Rarity, stats: GearDef['stats'], desc: string, cd: string[] = [], extra: Partial<GearDef> = {}): GearDef =>
  ({ id, name, slot, rarity, price: PRICE[rarity], stats, desc, unique: true, ...(cd.length ? { cd } : {}), ...extra });

// Section 4's body, head, mount and accessory pieces (effects named in `cd` live in engine/cdi.ts and cdiRun.ts).
// Stats beyond the doc's numbers are my proposals.
export const GEAR: GearDef[] = [
  g('militronsArmor', "Militron's Armor", 'body', 'legendary', { def: 12, res: 4, spd: -2 }, '+12 DEF, +4 RES, −2 SPD.'),
  g('gwonamsMagicCarpet', "Gwonam's Magic Carpet", 'mount', 'legendary', { mov: 2 }, 'A size-1 flying mount: +2 MOV, and the rider flies. Its passenger slot: Carpet Transport carries an adjacent ally along.',
    ['carpet'], { effects: ['flight'], size: 1 }),
  g('morshusMerchantVest', "Morshu's Merchant Vest", 'body', 'rare', { def: 2, lck: 4 }, '+2 DEF, +4 LCK. +20% Rupees from battles the wearer fights in.', ['merchant']),
  g('morshusMerchantPack', "Morshu's Merchant Pack", 'accessory', 'epic', { lck: 2 }, '+2 LCK. +3 personal pack slots (up to 10).', ['pack']),
  g('royalCrownOfHyrule', 'Royal Crown of Hyrule', 'head', 'epic', { lck: 5, res: 2 }, '+5 LCK, +2 RES. More morale: allies within 2 get +5 Hit.', ['crown']),
  g('ganonsDarkRobes', "Ganon's Dark Robes", 'body', 'legendary', { mag: 8, res: 8 }, '+8 MAG, +8 RES.'),
  g('shroud', 'Shroud', 'body', 'rare', { def: 2, res: 2 }, '+2 DEF, +2 RES. Enemies detect the wearer less: Veiled at the start of each turn with no enemy within 2.', ['shroud']),
  g('wingedHelmet', 'Winged Helmet', 'head', 'rare', { def: 2, mov: 1 }, '+2 DEF, +1 MOV. Longer jumps (leaps reach 1 space further) and better aerial attacks (+10 Hit when the wearer flies or leapt this turn).', ['wings']),
];
