import type { ClassDef, Growths, MoveType, RaceDef, Stats, UnitTemplate, WeaponType } from '../../engine/types';
import { st } from '../cdi/units';

const u = (t: UnitTemplate): UnitTemplate => t;

// No new races.
export const RACES: RaceDef[] = [];

const s = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number, con: number, mov: number): Stats => ({
  hp, str, mag, skl, spd, def, res, lck, con, mov, sta: 20, mp: 12,
});
const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
const c = (id: string, name: string, icon: string, weapons: WeaponType[], moveType: MoveType, growths: Growths, tags?: string[], base = s(22, 7, 4, 8, 8, 6, 5, 5, 6, 5)): ClassDef =>
  ({ id, name, icon, weapons, moveType, base, growths, tags });

// One class per character (growths are my balancing proposal).
export const CLASSES: ClassDef[] = [
  c('recklessSwordsman', 'Reckless Swordsman', '⚔', ['sword', 'bow', 'boomerang'], 'foot', g(80, 55, 25, 50, 55, 30, 20, 35)),
  c('warriorPrincess', 'Warrior Princess', '🏹', ['bow', 'sword', 'magic'], 'foot', g(65, 40, 40, 60, 55, 25, 40, 45), ['royal']),
  c('fairyCompanion', 'Fairy Companion', '✨', ['magic', 'staff'], 'flying', g(35, 5, 60, 45, 60, 10, 50, 55), ['fairy']),
  c('evilSorcerer', 'Evil Sorcerer', '🏺', ['magic', 'natural'], 'foot', g(120, 45, 40, 35, 20, 40, 40, 10), ['demon', 'sorcerer']),
  c('royalBard', 'Royal Bard', '🪕', ['hammer', 'instrument', 'magic', 'dagger'], 'foot', g(50, 20, 40, 50, 40, 15, 35, 50), ['royal']),
];

// The doc's five units and their stat sheet. King Harkinian is the CD-i entry (content/cdi), with an animated alt look.
export const TEMPLATES: UnitTemplate[] = [
  u({ id: 'linkDiC', name: 'Link (DiC)', title: 'Reckless Swordsman', race: 'hylian', classId: 'recklessSwordsman', size: 1, home: 'gamelonCDI', glyph: 'LD', rare: true,
    stats: st(34, 20, 14, 17, 19, 12, 10, 14, 10, 7, 45, 40), weapons: ['magicalZapSword'], skill: 'excuseMePrincess',
    abilities: ['swordZap', 'recklessChargeDiC', 'shieldDeflection', 'heroicRescue'],
    bio: 'The cocky hero of the 1989 animated series, guardian of the Triforce of Wisdom and of a princess who refuses to kiss him. His sword zaps. His mouth runs. "Well, excuuuse me, princess!"' }),
  u({ id: 'zeldaDiC', name: 'Zelda (DiC)', title: 'Warrior Princess', race: 'hylian', classId: 'warriorPrincess', size: 1, home: 'tolemacCDI', glyph: 'ZD', rare: true,
    stats: st(30, 16, 20, 24, 22, 10, 18, 17, 8, 7, 40, 55), weapons: ['princessBow'], skill: 'independentPrincess',
    abilities: ['royalBowShot', 'acrobaticStrike', 'royalCounter', 'wisdomsProtection', 'royalRescue'],
    bio: 'The animated series\' red-haired princess: an archer, an acrobat and the one who actually has a plan. She does not need rescuing. She would like Link to remember that.' }),
  u({ id: 'spryte', name: 'Spryte', title: 'Fairy Companion', race: 'fairy', classId: 'fairyCompanion', size: 0, home: 'tolemacCDI', glyph: 'SP',
    stats: st(15, 1, 24, 17, 25, 2, 20, 23, 1, 9, 15, 65), weapons: ['sprytesFairyWand'], skill: 'fairyAffection',
    abilities: ['fairyDust', 'fairyFlash', 'fairyLift', 'protectiveSpark', 'fairyDistraction'],
    bio: 'A tiny fairy princess with a magic wand and an enormous crush on Link. She rides on his shoulder, heals his scrapes and glares at Zelda.' }),
  u({ id: 'ganonDiC', name: 'Ganon (DiC)', title: 'Evil Sorcerer', race: 'demon', classId: 'evilSorcerer', size: 2, home: 'gamelonCDI', glyph: 'GD', rare: true,
    stats: st(95, 25, 38, 20, 14, 23, 30, 6, 25, 6, 40, 110), weapons: ['dicGanonZap', 'dicGanonClaws'], skill: 'evilJar',
    abilities: ['darkZap', 'sorcerersTeleport', 'monsterSummoning', 'evilJarRelease', 'magicalImprisonment', 'triforceOfPower'],
    bio: 'The animated series\' Ganon: a boar-faced sorcerer in purple who teleports in a puff of smoke, sends his monsters out of the Evil Jar, and sucks them back in when they fail him.' }),
  u({ id: 'sing', name: 'Sing', title: 'Royal Bard', race: 'hylian', classId: 'royalBard', size: 1, home: 'gamelonCDI', glyph: 'SI',
    stats: st(24, 7, 15, 18, 14, 5, 12, 20, 6, 5, 25, 40), weapons: ['singsLute'], skill: 'royalPerformer',
    abilities: ['bardsMelody', 'distractingPerformance', 'inspiringSong', 'luteStrike'],
    bio: 'A black-haired princess from the animated series who travels with a lute and sharp claws on her gloves. Her songs lift an army; her temper could flatten one.' }),
];

export const DIC_IDS = TEMPLATES.map((t) => t.id);
/** Every Link a DiC Link or Zelda cares about (Independent Princess, Fairy Affection). */
export const LINKS = ['link', 'terminaLink', 'heroOfWinds', 'heroOfTwilight', 'heroOfTheSky', 'heroOfTheWild', 'heroOfHyrule', 'heroOfLegend', 'heroOfSpirits', 'heroOfMinish',
  'linkALBW', 'linkEoW', 'linkCDI', 'linkDiC', 'microLink', 'youngLink', 'dekuLink', 'goronLink', 'zoraLink', 'fierceDeityLink', 'wolfLink', 'greenLink', 'redLink', 'blueLink', 'purpleLink'];
