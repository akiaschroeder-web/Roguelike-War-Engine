import type { GearDef, GearSlotKind, PermanentItemDef } from '../../engine/types';

const g = (id: string, name: string, slot: GearSlotKind, stats: GearDef['stats'], desc: string, gd: string[] = []): GearDef =>
  ({ id, name, slot, rarity: 'mythic', price: 3000, stats, desc, unique: true, gd: ['divine', ...gd] });

// Section 9's divine armour and accessories. Effects tagged `gd` live in engine/gods.ts ('divine': only from divine
// encounters, never from shops or chests).
export const GEAR: GearDef[] = [
  // ── Heads ──
  g('crownOfPower', 'Crown of Power', 'head', { str: 10, con: 10 }, '+10 STR and CON.'),
  g('crownOfWisdom', 'Crown of Wisdom', 'head', { mag: 10, res: 10 }, '+10 MAG and RES.'),
  g('crownOfCourage', 'Crown of Courage', 'head', { spd: 10, lck: 10 }, '+10 SPD and LCK.'),
  g('crownOfEternity', 'Crown of Eternity', 'head', { spd: 8, skl: 8 }, '+8 SPD and SKL; immune to Slow (Root and speed-lowering curses).', ['noSlow']),
  g('crownOfTheHornedOne', 'Crown of the Horned One', 'head', { mag: 10 }, '+10 MAG; Essence gains +50%.', ['moreEssence']),
  g('crownOfTheDesert', 'Crown of the Desert', 'head', { str: 6, mag: 6, res: 6 }, '+6 STR, MAG and RES.'),
  // ── Bodies ──
  g('vestmentsOfPower', 'Vestments of Power', 'body', { def: 15, res: 8 }, '+15 DEF, +8 RES; immune to fire (no fire damage or burns).', ['fireImmune']),
  g('vestmentsOfWisdom', 'Vestments of Wisdom', 'body', { def: 8, res: 15 }, '+8 DEF, +15 RES; immune to Silence.', ['silenceImmune']),
  g('vestmentsOfCourage', 'Vestments of Courage', 'body', { def: 8, res: 8 }, '+8 DEF and RES; recovers 5% max HP each turn.', ['regen']),
  g('vestmentsOfEternity', 'Vestments of Eternity', 'body', { def: 8, res: 12 }, '+8 DEF, +12 RES; immune to temporal effects (Stun, Sleep, Freeze, Stasis).', ['temporalImmune']),
  g('hornedDemonsRobes', "Horned Demon's Robes", 'body', { def: 10, res: 10 }, '+10 DEF and RES; absorbs more souls (+3 Essence when a unit falls nearby).', ['soulAbsorb']),
  g('armorOfTheDesertColossus', 'Armor of the Desert Colossus', 'body', { def: 12, res: 12 }, '+12 DEF and RES; immune to lightning (no lightning damage or shock).', ['lightningImmune']),
  // ── Hands and feet ──
  g('gauntletsOfTheGoldenGoddesses', 'Gauntlets of the Golden Goddesses', 'hands', { str: 6, mag: 6 }, '+6 STR and MAG.'),
  g('sandalsOfDivinity', 'Sandals of Divinity', 'feet', { mov: 2, avoid: 5 }, '+2 MOV and +5 Avoid: the wearer crosses difficult ground with ease.'),
  // ── Accessories ──
  g('divineHalo', 'Divine Halo', 'accessory', {}, 'Recovers 5% max MP each turn.', ['mpHalo']),
  g('eternalHourglass', 'Eternal Hourglass', 'accessory', {}, 'Cooldowns are 1 turn shorter (minimum 1).', ['hourglass']),
  g('hornedStatueFragment', 'Horned Statue Fragment', 'accessory', { mag: 2 }, '+2 MAG. Limited Essence extraction: +2 Essence whenever the wearer defeats a foe (up to 10 a battle).', ['essenceFragment']),
  g('sacredDesertJewel', 'Sacred Desert Jewel', 'accessory', { res: 2 }, '+2 RES; immune to sandstorms and quicksand (Blind and Sacred Sand, sinking sand).', ['sandImmune']),
];

const b = (id: string, name: string, stat: PermanentItemDef['stat'], amount: number, extra: PermanentItemDef['extra'], desc: string, special?: string): PermanentItemDef =>
  ({ id, name, price: 2500, stat, amount, extra, desc, ...(special ? { special } : {}) });

/** Section 10's Divine Blessings: rare permanent items (they work like the other permanent stat items). */
export const BLESSINGS: PermanentItemDef[] = [
  b('dinsBlessing', "Din's Blessing", 'str', 5, { def: 3 }, 'Permanently +5 STR and +3 DEF.'),
  b('nayrusBlessing', "Nayru's Blessing", 'mag', 5, { res: 3 }, 'Permanently +5 MAG and +3 RES.'),
  b('faroresBlessing', "Farore's Blessing", 'spd', 5, { lck: 3 }, 'Permanently +5 SPD and +3 LCK.'),
  b('hyliasBlessing', "Hylia's Blessing", 'hp', 15, { res: 3 }, 'Permanently +15 max HP and +3 RES.'),
  b('blessingOfTime', 'Blessing of Time', 'spd', 3, { mov: 1 }, 'Permanently +1 MOV and +3 SPD.'),
  b('forbiddenBlessing', 'Forbidden Blessing', 'str', 0, {}, 'Permanently +8 to the unit\'s best combat stat and −4 to its worst (never below 1).', 'forbidden'),
  b('blessingOfTheDesert', 'Blessing of the Desert', 'str', 3, { mag: 3, skl: 3 }, 'Permanently +3 STR, MAG and SKL.'),
  b('goldenBlessing', 'Golden Blessing', 'str', 3, { mag: 3, skl: 3, spd: 3, def: 3, res: 3, lck: 3 }, 'Exceptionally rare: permanently +3 to every core stat.'),
];
