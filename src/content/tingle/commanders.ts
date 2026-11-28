import type { CommanderDef } from '../../engine/types';

/** A Tingle loadout: an alternative starting army and bonus for the one Tingle commander entry (like ALBW Link's). */
export type TingleLoadout = CommanderDef & { loadout: string; art?: string };

// The spec's commanders. Tingle keeps his single (Majora's Mask) entry: the Rosy Rupeeland army below is his default,
// and the Balloon Trip and Island Crew are alternative loadouts for the same entry (engine/tingleRun.ts tingleLoadout).
// They start in Hyrule. Bonuses are in engine/tingleRun.ts.
export const COMMANDERS: CommanderDef[] = [
  { heroId: 'tingle', armyName: 'Rosy Rupeeland', units: ['pinkle', 'barkle'], bonus: 'rosyRupeelandCmd',
    bonusText: 'Starts with ₹1,000 more. Kooloo-Limpah!' },
  { heroId: 'uncleRupee', armyName: 'The Rupee Demon\'s Court', units: ['hyruleSoldier', 'hyruleKnight'], bonus: 'rupeeDemonCmd',
    bonusText: 'Battles yield 50% more Rupees; starts with ₹2,000 (and Uncle Rupee spends them on his magic).' },
];

export const TINGLE_LOADOUTS: TingleLoadout[] = [
  { heroId: 'tingle', loadout: 'balloonTrip', art: 'tingleBalloon', armyName: 'The Balloon Trip of Love', units: ['kakashi', 'buriki', 'lion'], bonus: 'balloonTripCmd',
    bonusText: 'Support EXP +50%.' },
  { heroId: 'tingle', loadout: 'islandCrew', art: 'tingleBalloonFight', armyName: 'The Tingle Island Crew', units: ['ankle', 'knuckle', 'davidJr'], bonus: 'familyBusiness',
    bonusText: 'Family Business: battles yield 25% more Rupees, repairs cost 15% less, and the army finds hidden foes and traps 2 spaces further.' },
];
/** The default loadout's look. */
export const TINGLE_DEFAULT_ART = 'tingleRupeeland';
