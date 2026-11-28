import type { CommanderDef } from '../../engine/types';

// Section 14: the six divine commanders, with smaller starting armies (a deity takes 3 deployment slots). Each is
// locked on the commander screen until that deity is permanently unlocked (engine/godsRun.ts). They start in the
// campaign that suits them: the Goddess of Time in Termina, the others in Hyrule (the Horned Demon in Kakariko's graveyard). Bonuses are in engine/gods.ts and engine/godsRun.ts.
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'goddessDin', armyName: 'The Red Earth', units: ['goronWarrior', 'fireKeese'], bonus: 'powerOfDin',
    bonusText: 'All allies +5 STR; their blows also break cracked walls next to the target (more structure damage).' },
  { heroId: 'goddessNayru', armyName: 'The Law of the World', units: ['zoraMystic', 'sheikahWarrior'], bonus: 'wisdomOfNayru',
    bonusText: 'Magic costs 20% less MP.' },
  { heroId: 'goddessFarore', armyName: 'The Breath of Life', units: ['kokiriScout', 'korokHealer'], bonus: 'courageOfFarore',
    bonusText: 'All allies regenerate 5% max HP each turn.' },
  { heroId: 'goddessOfTime', armyName: 'The Dawn of the First Day', units: ['terrako'], bonus: 'eternalHourglass', campaign: 'termina',
    bonusText: 'Cooldowns are 1 turn shorter (minimum 1).' },
  { heroId: 'hornedDemon', armyName: 'The Forbidden Bargain', units: ['poe', 'stalfos'], bonus: 'forbiddenBargain',
    bonusText: 'The Horned Statue at camp: manage Essence and make permanent stat exchanges for anyone in the army. Starts with 20 Essence.' },
  { heroId: 'gerudoGoddess', armyName: 'The Spirit of the Colossus', units: ['gerudoGuard', 'gerudoThief'], bonus: 'desertMatriarch',
    bonusText: 'Gerudo +4 STR, MAG and SPD.' },
];
