import type { CommanderDef } from '../../engine/types';

// Section 7: the five commanders. Bonuses are in engine/cdi.ts (CD-i Link's is the existing extra-treasure bonus).
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'linkCDI', armyName: 'The Heroes of Koridai', units: ['gwonam', 'hyruleSoldier'], bonus: 'extraTreasure', campaign: 'cdi',
    bonusText: 'More exploration rewards: treasure offers one more choice.' },
  { heroId: 'zeldaCDI', armyName: 'The Princess\'s Expedition', units: ['impaCDI', 'hyruleKnight'], bonus: 'sacredMagicCDI', campaign: 'cdi',
    bonusText: 'Sacred magic +25%: the army\'s light-element and sacred attacks and abilities deal 25% more.' },
  { heroId: 'kingHarkinian', armyName: 'The Royal Dinner Party', units: ['hyruleSoldier', 'hyruleSoldier'], bonus: 'royalFeast', campaign: 'cdi',
    bonusText: 'Food restores 50% more HP and STA.', startingItems: ['royalDinner'] },
  { heroId: 'morshu', armyName: "Morshu's Merchant Company", units: ['hyruleSoldier', 'hyruleArcher'], bonus: 'rupeesOnlyCmd', campaign: 'cdi',
    bonusText: '+₹500 and extra consumables at the start: Lamp Oil, Rope, Bombs and potions.', startingItems: ['lanternOil', 'climbingRope', 'bomb', 'redPotion', 'redPotion'] },
  { heroId: 'ganonCDI', armyName: 'The Faces of Evil', units: ['goronu', 'stalfos'], bonus: 'facesOfEvil', campaign: 'cdi',
    bonusText: 'Undead and demonic units +3 STR and MAG.' },
];
