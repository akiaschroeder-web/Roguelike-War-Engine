import type { CommanderDef } from '../../engine/types';

// Section 8: the eight commanders (Sooga leads with his Era of the Wild entry). Bonuses are in engine/warriors.ts.
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'lana', armyName: 'The White Sorceress\'s Guard', units: ['hyruleSoldier', 'hyruleArcher'], bonus: 'whiteSorcery', campaign: 'warriors',
    bonusText: 'Summoned constructs (Sorcery Walls, Deku Spears, gate monsters and other summons on your side) get 50% more HP.', startingItems: ['redPotion'] },
  { heroId: 'cia', armyName: 'The Dark Forces', units: ['volga', 'wizzro'], bonus: 'darkSorcery', campaign: 'warriors',
    bonusText: 'More dark magic damage: the army\'s dark-element attacks and abilities deal 20% more.' },
  { heroId: 'linkle', armyName: 'The Wandering Crossbows', units: ['hyruleArcher', 'hyruleArcher'], bonus: 'crossbowCorps', campaign: 'warriors',
    bonusText: 'Ranged attacks +15 Hit.', startingItems: ['redPotion', 'linklesCompass'] },
  { heroId: 'sooga', armyName: 'The Yiga Vanguard', units: ['yigaFootsoldier', 'yigaFootsoldier'], bonus: 'unseeingBlades', campaign: 'warriors',
    bonusText: 'More counter damage: the army\'s counterattacks deal 25% more.', startingItems: ['swordsOfValiance', 'soogasMask'] },
  { heroId: 'astor', armyName: 'The Prophecy of Calamity', units: ['harbingerGanon'], bonus: 'maliceProphecy', campaign: 'warriors',
    bonusText: 'More Malice: Astor gains an extra Malice charge from every defeat, and the army\'s hits corrupt foes with Malice 15% of the time.' },
  { heroId: 'knightConstruct', armyName: 'The Zonai Vanguard', units: ['calamo', 'soldierConstruct1'], bonus: 'zonaiDevices', campaign: 'warriors',
    bonusText: 'Zonai devices use less energy: Zonai and mechanical abilities cost 30% less MP.', startingItems: ['fireFruit', 'iceFruit'] },
  { heroId: 'cadence', armyName: 'The Crypt of the NecroDancer', units: ['yves', 'frederick'], bonus: 'rhythmOfTheDungeon', campaign: 'warriors',
    bonusText: 'Consecutive hits deal extra damage: every unit in the army gains +5% damage per consecutive hit (up to +20%); a miss or a hit taken resets it.' },
  { heroId: 'octavo', armyName: 'The Golden Orchestra', units: ['stalfos', 'poe'], bonus: 'maestro', campaign: 'warriors',
    bonusText: 'Music abilities are 25% stronger.' },
];
