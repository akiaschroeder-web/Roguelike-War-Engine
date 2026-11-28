import type { Rarity, WeaponDef, WeaponType } from '../../engine/types';

/** Divine weapons answer only to deities (the pack's two races and Hylia's). */
const DEITY_RACES = ['creatorDeity', 'hornedDeity', 'goddess'];
const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 4000 };
const w = (
  id: string, name: string, type: WeaponType, might: number, hit: number, crit: number, minRange: number, maxRange: number, extra: Partial<WeaponDef>,
): WeaponDef => ({ id, name, type, rarity: 'mythic', might, hit, crit, weight: 0, minRange, maxRange, price: PRICE.mythic, uses: 0, unique: true, anyClass: true, races: DEITY_RACES, ...extra, gd: ['divine', ...(extra.gd ?? [])] });

// Section 9's divine weapons (Might, range and type from the doc; Hit and Crit are my proposals). Effects tagged `gd`
// live in engine/gods.ts. Each deity starts with theirs; they also drop, very rarely, from divine encounters.
export const WEAPONS: WeaponDef[] = [
  w('dinsGauntletsOfCreation', "Din's Gauntlets of Creation", 'gauntlet', 45, 95, 10, 1, 2, { element: 'fire', pierce: 0.3, gd: ['wallBreaker'],
    desc: 'Physical fire. Ignores 30% of DEF; her blows destroy ordinary walls next to the target.' }),
  w('nayrusScepterOfLaw', "Nayru's Scepter of Law", 'magic', 45, 100, 5, 1, 7, { element: 'light', pierce: 0.3, desc: 'Magic light. Ignores 30% of RES.' }),
  w('faroresStaffOfLife', "Farore's Staff of Life", 'magic', 38, 95, 5, 1, 6, { element: 'nature', gd: ['lifeStaff'], desc: 'Magic nature. Healing +40%.' }),
  w('staffOfEternalTime', 'Staff of Eternal Time', 'magic', 40, 100, 5, 1, 6, { element: 'light', gd: ['timeStaff'], desc: 'Magic time. Temporal abilities cost 25% less MP.' }),
  w('hornedScepter', 'Horned Scepter', 'magic', 38, 95, 5, 1, 5, { element: 'dark', gd: ['essenceScepter'], desc: 'Magic darkness. A fifth of the damage dealt becomes Essence.' }),
  w('scimitarsOfTheDesertGoddess', 'Scimitars of the Desert Goddess', 'sword', 42, 100, 10, 1, 3, { element: 'lightning', brave: true, gd: ['sacredSand'],
    desc: 'Physical lightning. Strikes twice when attacking; hits turn the target\'s space to Sacred Sand.' }),
];
