import type { SkillDef } from '../../engine/types';

const k = (id: string, name: string, desc: string): SkillDef => ({ id, name, desc, implemented: true });

// Every effect lives in engine/warriors.ts (and warriorsRun.ts for the ones that act between battles).
export const SKILLS: SkillDef[] = [
  // ── Hyrule Warriors ──
  k('whiteSorceress', 'White Sorceress', 'Her magical constructs (Sorcery Walls, Deku Spears and the monsters of her Summoning Gate) have 50% more HP.'),
  k('guardianOfTime', 'Guardian of Time', 'Briefly summons shadow reflections of enemy heroes: every third turn (from turn 2) a shadow of the nearest named enemy within 5 fights for her for 2 turns, at half its strength.'),
  k('crossbowSpecialist', 'Crossbow Specialist', 'A standard ranged attack can hit two different targets: when she attacks from 2+ spaces and lands a hit, another enemy within 2 of her target takes a second bolt (75% of the damage).'),
  k('dragonsBlood', "Dragon's Blood", 'Fire strengthens his physical damage instead of hurting him: fire damage and burning ground don\'t harm him; each time fire touches him he gains +4 STR for 2 turns (up to +8).'),
  k('cursedRing', 'Cursed Ring', 'Heals 25% of the magic damage he deals.'),
  k('dragonInferno', 'Dragon Inferno', 'Leaves burning terrain as he moves and attacks: open ground next to him catches fire at the start of his turn, and so does the space of each foe he strikes (burning ground: 10% HP a turn, 2 turns).'),
  k('demonicColossus', 'Demonic Colossus', 'Extra damage against structures and siege equipment (+50% against constructs, vessels and fixed summons) and against smaller enemies (+20%).'),
  // ── Age of Calamity ──
  k('guardianOfTheFuture', 'Guardian of the Future', 'Once per battle, stops an adjacent ally from taking a fatal blow (it survives at 1 HP).'),
  k('unseeingEye', 'Unseeing Eye', 'Successful counters give charges (up to 3): each adds +3 damage to his next attack, and all are spent when he attacks.'),
  k('prophetOfDestruction', 'Prophet of Destruction', 'Units defeated within 3 of him (on either side) give Malice charges (up to 5): each adds 8% to his magic damage. Sacrificial Restoration spends them.'),
  k('corruptedMachinery', 'Corrupted Machinery', 'Briefly corrupts enemy mechanical units: his hits on Guardians, constructs and other machines Silence them (their abilities are disabled) for 2 turns and corrupt them with Malice.'),
  k('maliceIncarnateSkill', 'Malice Incarnate', 'Absorbs nearby Malice terrain: at the start of his turn Gloom and Malice ground within 1 is drained (up to 3 spaces), healing 8% HP and adding +2 STR and MAG for 2 turns per space. Malice ground doesn\'t corrupt him.'),
  // ── Age of Imprisonment ──
  k('resourcefulKorok', 'Resourceful Korok', 'Fruit consumables are 50% stronger and have a 25% chance not to be used up.'),
  k('vesselOfLight', 'Vessel of Light', 'More power from Zonai devices (Zonai abilities and weapons +25%); switches compatible weapon types without using his main action (Zonai Weapon Fusion is a free action).'),
  k('ancientWinds', 'Ancient Winds', 'Allied fliers within 2 gain +2 MOV at the start of each turn and +15 Hit with ranged attacks.'),
  k('volcanicStrength', 'Volcanic Strength', 'Heavy melee attacks (hammers, axes, two-handed weapons, or any blow of 15+ damage) leave the target\'s ground burning for 2 turns.'),
  k('ancientWaters', 'Ancient Waters', 'Her water abilities heal allied aquatic units in the area (Zora, fish and swimmers: 15% HP).'),
  k('ancientThunderHW', 'Ancient Thunder', 'Successful melee hits build charges (up to 3): her next lightning ability spends them for +25% damage each.'),
  k('vesselOfDarkness', 'Vessel of Darkness', 'Stronger on Gloom terrain (+5 STR, MAG and DEF, and Gloom doesn\'t corrupt it); +30% damage against mechanical and Zonai units.'),
  // ── Cadence of Hyrule ──
  k('rhythmMaster', 'Rhythm Master', 'Each consecutive hit adds a charge worth +10% damage, up to 5. A miss or taking damage resets it.'),
  k('goldenLuteSkill', 'Golden Lute', 'While he plays, nearby enemies lose SPD and RES: foes within 2 have −3 SPD and −3 RES.'),
  k('smallButCourageous', 'Small but Courageous', '+25 Avoid against larger units; hides in vegetation (Veiled at the start of his turn on forest or grass with no enemy next to him).'),
  k('singingShopkeeper', 'Singing Shopkeeper', 'Extra Rupees from kills (₹15 each); while he is in the army, merchants give a 10% discount.'),
  k('tyrantsRhythm', "Tyrant's Rhythm", 'Nearby enemies are forced into predictable alternating attack and move patterns: at the start of their turn, foes within 3 can only move on odd turns (no attacks) and only attack on even turns (Rooted).'),
];
