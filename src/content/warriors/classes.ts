import type { ClassDef, Growths, MoveType, Stats, WeaponType } from '../../engine/types';

const s = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number): Stats => ({
  hp, str, mag, skl, spd, def, res, lck, con, mov, sta: 20, mp: 12,
});
const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
const c = (id: string, name: string, icon: string, weapons: WeaponType[], moveType: MoveType, growths: Growths, tags?: string[], base = s(22, 7, 4, 8, 8, 6, 5, 5, 6, 5)): ClassDef =>
  ({ id, name, icon, weapons, moveType, base, growths, tags });

// Growth presets (my balancing proposal; the named units use the doc's stat sheets).
const CASTER = g(55, 10, 65, 50, 40, 20, 55, 35);
const CASTER_BOSS = g(110, 25, 65, 45, 35, 30, 55, 15);
const BRUTE_BOSS = g(140, 55, 30, 35, 20, 45, 35, 10);
const SAGE = g(70, 45, 45, 50, 45, 30, 40, 30);

// The doc's classes (one per character), and the summoned constructs.
export const CLASSES: ClassDef[] = [
  // ── Hyrule Warriors ──
  c('lightSorceress', 'Light Sorceress', '📖', ['magic', 'staff'], 'foot', CASTER, ['sorcerer']),
  c('darkSorceress', 'Dark Sorceress', '🔮', ['magic', 'staff'], 'foot', g(70, 10, 65, 50, 35, 25, 55, 20), ['sorcerer']),
  c('crossbowRanger', 'Dual Crossbow Ranger', '🏹', ['bow', 'sword', 'dagger'], 'foot', g(60, 45, 10, 60, 60, 25, 20, 50)),
  c('dragonKnight', 'Dragon Knight', '🐲', ['lance', 'sword', 'magic'], 'foot', g(90, 60, 30, 45, 35, 50, 30, 15), ['dragon']),
  c('darkWarlock', 'Dark Warlock', '💍', ['magic'], 'foot', g(55, 5, 60, 40, 30, 20, 55, 10), ['sorcerer']),
  c('fireDragonHW', 'Fire Dragon', '🐉', ['natural', 'magic'], 'flying', CASTER_BOSS, ['dragon', 'beast']),
  c('demonColossus', 'Demon Colossus', '🐗', ['natural', 'magic'], 'foot', BRUTE_BOSS, ['demon', 'colossal']),
  // ── Age of Calamity ──
  c('temporalGuardian', 'Temporal Guardian', '⚙', ['magic', 'natural'], 'foot', g(45, 15, 55, 55, 50, 35, 45, 50), ['ancient']),
  c('prophetOfCalamity', 'Prophet of Calamity', '🔮', ['magic', 'staff'], 'foot', g(60, 5, 70, 45, 25, 15, 55, 10), ['sorcerer', 'malice']),
  c('corruptedGuardianHW', 'Corrupted Guardian', '👁', ['magic', 'natural'], 'flying', g(60, 25, 60, 50, 45, 35, 45, 5), ['malice']),
  c('maliceIncarnate', 'Malice Incarnate', '🕷', ['natural', 'sword', 'magic'], 'foot', BRUTE_BOSS, ['demon', 'malice']),
  // ── Age of Imprisonment ──
  c('korokAdventurer', 'Korok Adventurer', '🍃', ['sword', 'dagger', 'boomerang'], 'foot', g(50, 35, 20, 45, 50, 20, 25, 55)),
  c('zonaiSwordmaster', 'Zonai Swordmaster', '⚔', ['sword', 'lance', 'axe', 'hammer', 'bow'], 'foot', g(75, 50, 35, 55, 45, 45, 40, 25)),
  c('ancientSageWind', 'Ancient Sage of Wind', '🪶', ['bow', 'lance'], 'flying', SAGE, ['sage']),
  c('ancientSageFire', 'Ancient Sage of Fire', '🔥', ['hammer', 'sword', 'axe'], 'armor', g(110, 60, 25, 35, 15, 60, 25, 25), ['sage']),
  c('ancientSageWater', 'Ancient Sage of Water', '🌊', ['lance', 'magic'], 'foot', SAGE, ['sage']),
  c('ancientSageLightning', 'Ancient Sage of Lightning', '⚡', ['sword', 'magic'], 'foot', SAGE, ['sage']),
  c('corruptedZonaiKnight', 'Corrupted Zonai Knight', '🗡', ['sword', 'magic', 'natural'], 'foot', BRUTE_BOSS, ['gloom']),
  // ── Cadence of Hyrule ──
  c('rhythmAdventurer', 'Rhythm Adventurer', '🎵', ['hammer', 'dagger', 'sword', 'lance'], 'foot', g(65, 45, 20, 55, 55, 30, 25, 45)),
  c('musicalSorcerer', 'Musical Sorcerer', '🎻', ['magic', 'instrument'], 'foot', CASTER, ['sorcerer']),
  c('dekuAdventurerCoH', 'Deku Adventurer', '🌱', ['sling', 'magic', 'dagger'], 'foot', g(45, 20, 30, 45, 60, 15, 30, 55)),
  c('royalShopkeeper', 'Royal Shopkeeper', '💰', ['hammer', 'axe', 'staff'], 'foot', g(85, 45, 25, 40, 20, 35, 25, 70)),
  c('darkConductor', 'Dark Conductor', '🎼', ['magic', 'natural'], 'foot', CASTER_BOSS, ['undead']),
  // ── Summons ──
  c('sorceryBarrierClass', 'Sorcery Wall', '🧱', ['natural'], 'fixed', g(0, 0, 0, 0, 0, 0, 0, 0), ['construct', 'barrier'], s(22, 0, 0, 0, 0, 12, 12, 0, 20, 0)),
  c('dekuSpearClass', 'Deku Spear', '🌿', ['natural'], 'fixed', g(0, 0, 0, 0, 0, 0, 0, 0), ['construct', 'plant'], s(14, 10, 0, 12, 4, 6, 4, 0, 10, 0)),
];
