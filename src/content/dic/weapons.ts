import type { Rarity, WeaponDef, WeaponType } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 2500 };
const w = (
  id: string, name: string, type: WeaponType, rarity: Rarity, might: number, hit: number, crit: number,
  weight: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {},
): WeaponDef => ({ id, name, type, rarity, might, hit, crit, weight, minRange, maxRange, price: PRICE[rarity], ...extra });
const nat = (id: string, name: string, might: number, hit: number, crit: number, minRange: number, maxRange: number, extra: Partial<WeaponDef> = {}) =>
  w(id, name, 'natural', 'common', might, hit, crit, 0, minRange, maxRange, { uses: 0, unique: true, ...extra });
const sig = (extra: Partial<WeaponDef> = {}) => ({ unique: true, ...extra });

// The doc's main-hand equipment (Might and rarity from the doc; the rest are my proposals). Effects in `cd`: engine/cdi.ts.
export const WEAPONS: WeaponDef[] = [
  w('magicalZapSword', 'Magical Zap Sword', 'sword', 'legendary', 21, 90, 10, 6, 1, 3, sig({ beam: 2, cd: ['zap'],
    desc: 'Link\'s sword, which zaps whether he is hurt or not: attacks at 2–3 spaces are magical sword projectiles costing 2 MP.' })),
  w('princessBow', "Princess's Bow", 'bow', 'epic', 18, 110, 5, 4, 2, 3, sig({ desc: 'Zelda\'s royal bow: +20 Hit over an ordinary bow.' })),
  w('sprytesFairyWand', "Spryte's Fairy Wand", 'magic', 'epic', 10, 95, 0, 1, 1, 2, sig({ element: 'light', cd: ['fairyHeal'],
    desc: 'A Micro-compatible fairy wand. Better healing: Fairy Dust heals 50% more.' })),
  w('singsLute', "Sing's Lute", 'hammer', 'rare', 6, 85, 0, 3, 1, 1, sig({ cd: ['music'],
    desc: 'A royal lute — swung, in a pinch. Stronger musical support: her songs\' effects are 25% stronger.' })),
  // ── Natural weapons ──
  nat('dicGanonZap', 'Dark Zap', 8, 85, 0, 1, 4, { magicContact: true, element: 'dark' }),
  nat('dicGanonClaws', 'Boar Claws', 10, 80, 5, 1, 1),
];
