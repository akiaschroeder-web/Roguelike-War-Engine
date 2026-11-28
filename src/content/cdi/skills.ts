import type { SkillDef } from '../../engine/types';

const k = (id: string, name: string, desc: string): SkillDef => ({ id, name, desc, implemented: true });

// Every effect lives in engine/cdi.ts (and cdiRun.ts for the ones that act between battles).
export const SKILLS: SkillDef[] = [
  k('adventureAwaits', 'Adventure Awaits', '+3 STR, SPD and LCK during the first 3 turns of battle.'),
  k('wandOfGamelonSkill', 'Wand of Gamelon', 'Her magical tools hit dark creatures harder: magic attacks and abilities deal 25% more against demons and undead.'),
  k('myBoy', 'My Boy', 'Allies within 3 get +3 STR and more morale (+5 Hit).'),
  k('rupeesOnly', 'Rupees Only', '+50% Rupees from battles he fights in, and a 20% merchant discount while he is in the army. He manages the battlefield\'s supplies rather than fighting.'),
  k('magicCarpet', 'Magic Carpet', 'Flies naturally, and carries one extra size-1 unit (Carpet Transport).'),
  k('royalGuidanceCDI', 'Royal Guidance', 'Allies within 2 gain 25% more EXP.'),
  k('treacherousAllegiance', 'Treacherous Allegiance', '+30% damage against enemies another ally has already attacked this turn.'),
  k('thePit', 'The Pit', 'Smaller units of the player\'s army that he would defeat are dragged into the Pit instead: out of the battle for 3 turns, then back at 1 HP. He is weak to the Book of Koridai and the Book of Gamelon (+50% damage from them).'),
  k('endlessAppetite', 'Endless Appetite', 'Heals by eating: 15% HP when he defeats a smaller unit (25% if it was a summon), and food heals him 50% more.'),
  k('masterOfTheDead', 'Master of the Dead', 'Allied undead within 4 get +3 STR and MAG.'),
  k('livingArmor', 'Living Armor', '−30% physical damage until his armour breaks (the first time he drops below half HP).'),
  k('darkIllusion', 'Dark Illusion', 'An illusion absorbs the first successful attack on him each battle.'),
  k('shrinesPower', "Shrine's Power", '+5 MAG and RES while on sacred terrain (shrines, sacred light, pedestals and forts) or anywhere in a shrine region of Tolemac.'),
];
