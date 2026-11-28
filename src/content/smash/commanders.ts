import type { CommanderDef } from '../../engine/types';

// Section 27's 33 commanders. There is no Smash campaign to pick (the user's rule: the Smash areas are reachable only
// through Wormholes), so each starts in an existing campaign that suits them; a Smash commander's first region always
// holds a Wormhole (engine/smashRun.ts). The seven boss commanders are locked until that boss is beaten and unlocked
// for good (like the deities). Bonuses are in engine/smash.ts.
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'mario', armyName: 'Super Mario Bros.', units: ['luigi', 'peach'], bonus: 'smJumpFire', bonusText: 'Fire attacks and abilities +20%; allies +1 MOV.' },
  { heroId: 'bowser', armyName: 'The Koopa Troop', units: ['bowserJr', 'bokoblin'], bonus: 'smKoopaDefense', bonusText: 'All allies +4 DEF.' },
  { heroId: 'donkeyKong', armyName: 'The Kong Family', units: ['diddyKong'], bonus: 'smKongMight', bonusText: 'Physical damage +10%; grapples (pushes and pulls) reach 1 further.' },
  { heroId: 'samus', armyName: 'The Bounty Hunters', units: ['rob'], bonus: 'smEnergyThrift', bonusText: 'Energy weapons\' abilities (beams, blasters, cannons) cost 25% less.' },
  { heroId: 'kirby', armyName: 'The Dream Land Defenders', units: ['metaKnight', 'kingDedede'], bonus: 'smCopyHealing', bonusText: 'Healing +25%; Inhale costs nothing.' },
  { heroId: 'fox', armyName: 'Star Fox', units: ['falco'], bonus: 'smStarFoxAim', bonusText: 'Ranged attacks +15 Hit; allies +1 MOV.' },
  { heroId: 'pokemonTrainer', armyName: "The Trainer's Team", units: ['squirtle', 'ivysaur', 'charizard'], bonus: 'smPokemonLeague', bonusText: 'Pokémon +2 STR, MAG and SPD and recover 5% HP a turn; Pokémon Switch costs nothing.' },
  { heroId: 'marth', armyName: 'The Altean Knights', units: ['hyruleSoldier', 'hyruleArcher'], bonus: 'smSwordAccuracy', bonusText: 'Sword attacks +15 Hit.' },
  { heroId: 'robin', armyName: 'The Shepherds', units: ['chrom', 'hyruleKnight'], bonus: 'smTactician', bonusText: 'Magic deals +10%; all allies +10 Hit.' },
  { heroId: 'byleth', armyName: 'The Blue Lions\' Class', units: ['hyruleSoldier', 'hyruleArcher', 'hyruleKnight'], bonus: 'smProfessorXp', bonusText: 'Allied experience +30%.' },
  { heroId: 'pit', armyName: 'Palutena\'s Guard', units: ['darkPit'], bonus: 'smAngelFlight', bonusText: 'Sacred and light attacks +15%; allies +1 MOV.' },
  { heroId: 'palutena', armyName: 'The Goddess of Light', units: ['pit'], bonus: 'smDivineProtection', bonusText: 'Allies take 15% less magic damage.' },
  { heroId: 'ness', armyName: 'The Chosen Four', units: ['lucas'], bonus: 'smPsiThrift', bonusText: 'Abilities cost 20% less MP.' },
  { heroId: 'shulk', armyName: 'The Aegis Trinity', units: ['pyra', 'mythra'], bonus: 'smMonadoEnhance', bonusText: 'Buffs from allies\' own abilities last 1 turn longer; transformations cost nothing.' },
  { heroId: 'captainFalcon', armyName: 'The F-Zero Racers', units: ['hyruleSoldier', 'hyruleSoldier'], bonus: 'smFalconCharge', bonusText: 'Allies +1 MOV and deal +3% damage per space moved before attacking (up to +15%).' },
  { heroId: 'olimar', armyName: 'The Hocotate Expedition', units: ['redPikmin', 'yellowPikmin', 'bluePikmin'], bonus: 'smPikminPower', bonusText: 'Micro units +4 STR, DEF and SPD.' },
  { heroId: 'snake', armyName: 'FOXHOUND', units: ['sheikahWarrior'], bonus: 'smStealthTraps', bonusText: 'Allies start every battle Veiled; +5 Crit; thrown explosives +25%.' },
  { heroId: 'sonic', armyName: 'Team Sonic', units: ['pikachu'], bonus: 'smArmySpeed', bonusText: 'All allies +2 MOV.' },
  { heroId: 'megaMan', armyName: 'Dr. Light\'s Lab', units: ['rob'], bonus: 'smMechRegen', bonusText: 'Mechanical allies recover 10% HP, MP and STA each turn.' },
  { heroId: 'ryu', armyName: 'The Street Fighters', units: ['ken'], bonus: 'smMartialThrift', bonusText: 'Stamina abilities cost 25% less STA.' },
  { heroId: 'cloud', armyName: 'AVALANCHE', units: ['hyruleKnight'], bonus: 'smHeavyBlades', bonusText: 'Sword, axe and hammer attacks deal +10%.' },
  { heroId: 'joker', armyName: 'The Phantom Thieves', units: ['gerudoThief'], bonus: 'smPhantomCrit', bonusText: 'All allies +10 Crit and +5 Avoid; they start every battle Veiled.' },
  { heroId: 'steve', armyName: 'The Overworld', units: ['hyruleSoldier'], bonus: 'smCrafting', bonusText: 'Craft costs 1 Ore; won battles leave an Ore.' },
  { heroId: 'sora', armyName: 'The Keyblade Wielders', units: ['hyruleSoldier'], bonus: 'smKeybladeLight', bonusText: 'Sacred and light attacks +15%; healing +15%.' },
  { heroId: 'sephiroth', armyName: 'The Calamity\'s Heir', units: ['stalfos'], bonus: 'smOneWingedMagic', bonusText: 'Magic and sword attacks deal +10%.' },
  { heroId: 'kazuya', armyName: 'The Mishima Zaibatsu', units: ['moblin'], bonus: 'smDevilCounter', bonusText: 'Physical damage +10%; all allies +3 DEF.' },
  { heroId: 'masterHand', armyName: 'The Hand of Creation', units: [], bonus: 'smTerrainMaster', bonusText: 'Terrain-making abilities cost 25% less; allies on Smash Platforms +15 Avoid.' },
  { heroId: 'crazyHand', armyName: 'The Hand of Destruction', units: [], bonus: 'smDestruction', bonusText: 'Damaging abilities +15%.' },
  { heroId: 'gigaBowser', armyName: 'The Giga Koopa', units: ['bowserJr', 'bokoblin'], bonus: 'smStructural', bonusText: '+20% damage against foes of size 2 or more; attacks smash cracked walls beside the target.' },
  { heroId: 'tabuu', armyName: 'The Subspace Army', units: ['darknut'], bonus: 'smDimensional', bonusText: 'Magic +15%; Dimensional Shift reaches 2 further.' },
  { heroId: 'masterCore', armyName: 'The Swarm', units: [], bonus: 'smSwarmThrift', bonusText: 'Swarm Transformation costs half and recharges in 1 turn.' },
  { heroId: 'galeem', armyName: 'The World of Light', units: [], bonus: 'smLightPuppets', bonusText: 'Light damage +20%; puppets last 2 turns longer.' },
  { heroId: 'dharkon', armyName: 'The World of Darkness', units: [], bonus: 'smDarkCorruption', bonusText: 'Darkness damage +20%; foes within 3 of an ally −3 RES.' },
];
/** The existing campaign each commander starts in (default: Hyrule). Kept apart from `campaign` so that the Zelda campaigns' own
 *  commander lists stay theirs; engine/run.ts newRun reads it. */
export const SMASH_HOME: Record<string, 'wild' | 'legend' | 'skyward' | 'warriors' | 'termina' | 'minish' | 'twilight' | 'lorule'> = { samus: 'wild', kirby: 'legend', fox: 'skyward', marth: 'warriors', robin: 'warriors', byleth: 'warriors', pit: 'skyward', palutena: 'skyward', ness: 'termina', shulk: 'wild', olimar: 'minish', snake: 'twilight', megaMan: 'wild', cloud: 'twilight', joker: 'lorule', steve: 'wild', sora: 'legend', sephiroth: 'twilight', tabuu: 'twilight', galeem: 'skyward', dharkon: 'twilight' };
/** Commanders locked until that boss is unlocked for good. */
export const SMASH_LOCKED = ['masterHand', 'crazyHand', 'gigaBowser', 'tabuu', 'masterCore', 'galeem', 'dharkon'];
