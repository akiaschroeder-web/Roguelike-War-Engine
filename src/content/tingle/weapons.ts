import type { Rarity, WeaponDef, WeaponType } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 2500 };
const w = (
  id: string, name: string, type: WeaponType, rarity: Rarity, might: number, hit: number, crit: number,
  weight: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {},
): WeaponDef => ({ id, name, type, rarity, might, hit, crit, weight, minRange, maxRange, price: PRICE[rarity], unique: true, ...extra });
const nat = (id: string, name: string, might: number, hit: number, crit: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {}) =>
  w(id, name, 'natural', 'common', might, hit, crit, 0, minRange, maxRange, { uses: 0, ...extra });

// The spec's weapons (Might and rarity from the spec; type, hit, crit, weight and range are my proposals). Effects
// named in `tg` live in engine/tingle.ts.
export const WEAPONS: WeaponDef[] = [
  w('uncleRupeesScepter', "Uncle Rupee's Scepter", 'magic', 'mythic', 32, 90, 5, 4, 1, 2, { element: 'light', tg: ['rupeeScepter'],
    desc: 'The sage\'s golden scepter. Magic; every hit it lands shakes ₹10 loose (won after the battle).' }),
  w('pinklesWand', "Pinkle's Wand", 'magic', 'epic', 16, 95, 5, 2, 1, 2, { tg: ['pinkWand'],
    desc: 'A pink, heart-tipped wand. Magic; the wielder\'s healing and Rupee abilities are 25% stronger.' }),
  w('burikisIronFists', "Buriki's Iron Fists", 'gauntlet', 'epic', 24, 80, 0, 8, 1, 1, { twoHanded: true, tg: ['structureBreaker'],
    desc: 'Riveted iron fists (two-handed). Every hit also smashes a cracked wall next to the target.' }),
  w('lionsClaws', "Lion's Claws", 'gauntlet', 'epic', 22, 85, 20, 3, 1, 1, { tg: ['savageCrit'],
    desc: 'Great curved claws. Crits deal half again as much damage.' }),
  w('towerMaintenanceHammer', 'Tower Maintenance Hammer', 'hammer', 'rare', 14, 85, 0, 6, 1, 1, { tg: ['repairHammer'],
    desc: 'The hammer that keeps Tingle Tower standing. The wielder\'s repairs restore 25% more.' }),
  // ── The scarecrow add-on ──
  w('piersStrawArms', "Pierre's Straw Arms", 'gauntlet', 'rare', 12, 90, 5, 1, 1, 1, { tg: ['longReach'],
    desc: 'Pierre\'s own flailing arms. Grappling Assistance reaches 2 spaces further.' }),
  w('bonoorusStrawArms', "Bonooru's Straw Arms", 'gauntlet', 'rare', 10, 90, 5, 1, 1, 1, { tg: ['musicReach'],
    desc: 'Bonooru\'s arms, which conduct as well as they punch. His music support reaches 1 space further.' }),
  // ── Natural weapons ──
  nat('barklesBite', 'Bite', 7, 90, 5, 1, 1),
  nat('kakashisStrawFists', 'Straw Fists', 8, 90, 5, 1, 1),
  nat('knucklesFists', "Explorer's Fists", 8, 90, 5, 1, 1),
  nat('laborersFists', "Laborer's Fists", 7, 85, 0, 1, 1),
  // Uncle Rupee's lesser magic in his tower fight (he gives his real scepter only to those who beat him).
  nat('rupeeBolt', 'Rupee Bolt', 4, 85, 0, 1, 2, { magicContact: true, element: 'light' }),
];
