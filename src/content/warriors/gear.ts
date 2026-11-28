import type { GearDef, GearSlotKind, Rarity } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 200, uncommon: 350, rare: 600, epic: 1000, legendary: 1600, mythic: 2600 };
const g = (id: string, name: string, slot: GearSlotKind, rarity: Rarity, stats: GearDef['stats'], desc: string, hw: string[] = [], extra: Partial<GearDef> = {}): GearDef =>
  ({ id, name, slot, rarity, price: PRICE[rarity], stats, desc, unique: true, ...(hw.length ? { hw } : {}), ...extra });

// Section 6's exclusive head, body and accessory pieces (effects named in `hw` live in engine/warriors.ts and
// warriorsRun.ts). Stats beyond the doc's numbers are my proposals.
export const GEAR: GearDef[] = [
  g('ciasMask', "Cia's Mask", 'head', 'legendary', { mag: 5, res: 5 }, '+5 MAG, +5 RES.'),
  g('linklesCompass', "Linkle's Compass", 'accessory', 'epic', { lck: 3 }, 'More exploration rewards: treasure chests hold one more reward, and battles pay 10% more Rupees.', ['compass']),
  g('dragonKnightsArmor', "Dragon Knight's Armor", 'body', 'legendary', { def: 9 }, '+9 DEF. Fire immunity (no fire damage or Burn; burning ground is harmless).', ['fireproof'], { effects: ['fireImmune'] }),
  g('wizzrosRing', "Wizzro's Ring", 'accessory', 'legendary', { mag: 3 }, '+3 MAG. Stronger HP-draining magic: the wearer heals 25% of the magic damage it deals (Cursed Ring: 40%).', ['drain']),
  g('soogasMask', "Sooga's Mask", 'head', 'epic', { skl: 5 }, '+5 SKL. Better counter accuracy: +15 Hit on counterattacks.', ['counterHit']),
  g('heartOfAnnihilation', 'Heart of Annihilation', 'accessory', 'mythic', { hp: 5, str: 2, mag: 2 }, 'Heals while on Malice: on Gloom or Malice ground the wearer recovers 15% HP each turn instead of being corrupted.', ['maliceHeal']),
  g('knightConstructsCore', "Knight Construct's Core", 'accessory', 'legendary', { def: 2, res: 2 }, 'Stronger Zonai weapon fusion: Zonai Weapon Fusion grants +4 more STR and lasts a turn longer; Zonai abilities +20%.', ['zonaiCore']),
  g('forbiddenConstructsCore', "Forbidden Construct's Core", 'accessory', 'mythic', { str: 3, mag: 3 }, 'Stronger Gloom and mechanical corruption: +25% damage against machines and on Gloom ground; Gloom it spreads lasts 2 turns longer.', ['gloomCore']),
  g('fredericksMerchantRobes', "Frederick's Merchant Robes", 'body', 'epic', { def: 3, lck: 5 }, '+3 DEF, +5 LCK. More Rupee rewards: battles pay 25% more while the wearer fights.', ['merchant']),
];
