import type { ClassDef, Growths, MoveType, Stats, WeaponType } from '../../engine/types';

const s = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number): Stats => ({
  hp, str, mag, skl, spd, def, res, lck, con, mov, sta: 20, mp: 12,
});
const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
const c = (id: string, name: string, icon: string, weapons: WeaponType[], moveType: MoveType, growths: Growths, tags?: string[], base = s(22, 7, 4, 8, 8, 6, 5, 5, 6, 5)): ClassDef =>
  ({ id, name, icon, weapons, moveType, base, growths, tags });

// Growth presets (my balancing proposal; the named units use the doc's stat sheet).
const CASTER = g(55, 10, 65, 50, 40, 20, 55, 35);
const BOSS = g(120, 50, 35, 35, 20, 45, 35, 10);

// The doc's classes (one per character).
export const CLASSES: ClassDef[] = [
  c('adventuringSwordsman', 'Adventuring Swordsman', '🗡', ['sword', 'bow', 'boomerang'], 'foot', g(75, 50, 20, 50, 50, 35, 25, 55)),
  c('royalAdventurer', 'Royal Adventurer', '🪄', ['magic', 'sword', 'staff'], 'foot', g(60, 30, 55, 50, 45, 25, 50, 45)),
  c('royalCommanderCDI', 'Royal Commander', '👑', ['sword', 'lance'], 'foot', g(95, 50, 15, 35, 20, 45, 30, 50), ['royal']),
  c('travelingMerchantCDI', 'Traveling Merchant', '🪔', ['hammer', 'dagger', 'sling'], 'foot', g(90, 30, 0, 40, 20, 35, 20, 80)),
  c('flyingSorcerer', 'Flying Sorcerer', '🧞', ['magic', 'staff'], 'flying', CASTER, ['sorcerer']),
  c('royalAdvisorCDI', 'Royal Advisor', '🔺', ['magic', 'staff'], 'foot', CASTER),
  c('treacherousNoble', 'Treacherous Noble', '🎭', ['sword', 'dagger'], 'foot', g(70, 45, 15, 55, 45, 30, 20, 10)),
  c('darkSorcererCDI', 'Dark Sorcerer', '😈', ['magic', 'natural'], 'foot', BOSS, ['demon', 'sorcerer']),
  c('gluttonousBeast', 'Gluttonous Beast', '👄', ['natural'], 'foot', g(150, 55, 0, 25, 15, 45, 25, 10), ['beast']),
  c('necromancer', 'Necromancer', '💀', ['magic', 'staff'], 'foot', CASTER, ['sorcerer']),
  c('armoredWarlord', 'Armored Warlord', '🛡', ['natural', 'sword', 'axe'], 'armor', g(120, 55, 20, 40, 15, 65, 30, 10), ['armored']),
  c('darkMagician', 'Dark Magician', '🌀', ['magic'], 'foot', CASTER, ['sorcerer']),
  c('shrineGuardian', 'Shrine Guardian', '🐺', ['natural', 'magic'], 'foot', BOSS, ['beast']),
];
