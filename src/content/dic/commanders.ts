import type { CommanderDef } from '../../engine/types';

// The doc's three commanders. They start in the CD-i campaign (the DiC pack has no campaign of its own).
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'linkDiC', armyName: 'The Guardians of Wisdom', units: ['zeldaDiC', 'spryte'], bonus: 'swordZapCorps', campaign: 'cdi',
    bonusText: 'Sword projectile damage +25% (sword beams and zaps, and sword attacks from 2+ spaces).' },
  { heroId: 'zeldaDiC', armyName: 'The Princess\'s Patrol', units: ['spryte', 'hyruleArcher'], bonus: 'princessArchery', campaign: 'cdi',
    bonusText: 'Ranged attacks +15 Hit, and +10 Avoid against ranged attacks.' },
  { heroId: 'ganonDiC', armyName: 'The Evil Jar', units: ['moblin', 'goriya'], bonus: 'evilJarMaster', campaign: 'cdi',
    bonusText: 'The Evil Jar catches defeated allied monsters 50% of the time (instead of 25%).' },
];
