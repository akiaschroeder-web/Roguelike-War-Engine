import type { GearDef, GearSlotKind, ItemDef, Rarity } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 150, uncommon: 300, rare: 550, epic: 900, legendary: 1500, mythic: 4000 };
const g = (id: string, name: string, slot: GearSlotKind, rarity: Rarity, stats: GearDef['stats'], desc: string, sm: string[] = []): GearDef =>
  ({ id, name, slot, rarity, price: PRICE[rarity], stats, desc, unique: true, sm: ['smash', ...sm] });

// Section 19's armour and accessories (stat values are my proposals; effects tagged `sm` live in engine/smash.ts).
// The Bunny Hood is the existing Zelda hood. None is sold in ordinary shops: they come from Smash battles.
export const GEAR: GearDef[] = [
  g('powerSuit', 'Power Suit', 'body', 'legendary', { def: 10, res: 8 }, '+10 DEF, +8 RES: heavy physical and magical protection.'),
  g('variaSuit', 'Varia Suit', 'body', 'epic', { def: 6, res: 4 }, '+6 DEF, +4 RES; fire deals half damage and never burns; lava doesn\'t hurt.', ['fireResist']),
  g('gravitySuit', 'Gravity Suit', 'body', 'epic', { def: 6, res: 4 }, '+6 DEF, +4 RES; the wearer swims (no water penalty).', ['swim']),
  g('phazonSuit', 'Phazon Suit', 'body', 'legendary', { def: 7, res: 7 }, '+7 DEF and RES; energy attacks (beams, blasters, magic weapons) deal +15%.', ['energy']),
  g('zeroSuit', 'Zero Suit', 'body', 'epic', { spd: 5, avoid: 15 }, '+5 SPD, +15 Avoid.'),
  g('metaKnightsMask', "Meta Knight's Mask", 'head', 'epic', { def: 4, skl: 4 }, '+4 DEF and SKL.'),
  g('metaKnightsCape', "Meta Knight's Cape", 'body', 'legendary', { def: 3, avoid: 10, mov: 1 }, '+3 DEF, +10 Avoid, +1 MOV: a cape that turns into wings.'),
  g('foxsFlightJacket', "Fox's Flight Jacket", 'body', 'epic', { def: 4, hit: 15 }, '+4 DEF, +15 Hit with projectiles.'),
  g('captainFalconsHelmet', "Captain Falcon's Helmet", 'head', 'epic', { spd: 4, def: 4 }, '+4 SPD and DEF.'),
  g('falconRacingSuit', 'Falcon Racing Suit', 'body', 'epic', { mov: 1, sta: 10, def: 3 }, '+1 MOV, +10 STA, +3 DEF.'),
  g('heroKingsCape', "Hero-King's Cape", 'body', 'legendary', { def: 4, res: 4 }, '+4 DEF and RES; allies within 2 are Inspired at the start of each turn.', ['morale']),
  g('grandmasterRobes', 'Grandmaster Robes', 'body', 'epic', { res: 6 }, '+6 RES; tome spells (magic weapons\' wielder abilities) cost 20% less MP.', ['tomeThrift']),
  g('professorsCoat', "Professor's Coat", 'body', 'epic', { def: 3, res: 3 }, '+3 DEF and RES; allies within 3 earn 20% more experience.', ['xpAura']),
  g('monadoCore', 'Monado Core', 'accessory', 'legendary', {}, 'The Monado Arts give 50% more.', ['monadoBoost']),
  g('aegisCoreCrystal', 'Aegis Core Crystal', 'accessory', 'legendary', { mag: 3 }, '+3 MAG; Aegis Swap restores 15% HP.', ['aegisBoost']),
  g('pokeBallBelt', 'Poké Ball Belt', 'accessory', 'epic', {}, 'Pokémon Switch can keep two Pokémon on the field.', ['pokeBelt']),
  g('auraCrystal', 'Aura Crystal', 'accessory', 'epic', { mag: 2 }, '+2 MAG; Aura abilities deal +15%.', ['aura']),
  g('psiCap', 'PSI Cap', 'head', 'epic', { mag: 3, res: 3 }, '+3 MAG and RES; PSI abilities deal +15%.', ['psi']),
  g('pikminSpaceHelmet', 'Pikmin Space Helmet', 'head', 'rare', { res: 3 }, '+3 RES; immune to poison, burns and the damage of hazardous ground.', ['hazardProof']),
  g('robsEnergyCore', "R.O.B.'s Energy Core", 'accessory', 'epic', {}, 'Mechanical units: +4 MP and STA each turn.', ['energyRegen']),
  g('inkTank', 'Ink Tank', 'accessory', 'rare', { mp: 15 }, '+15 max MP (Ink).'),
  g('phantomThiefMask', 'Phantom Thief Mask', 'head', 'epic', { crit: 10, avoid: 5 }, '+10 Crit, +5 Avoid; starts battles Veiled.', ['stealth']),
  g('umbraWatch', 'Umbra Watch', 'accessory', 'legendary', { avoid: 5 }, '+5 Avoid; Witch Time Roots attackers for 2 turns instead of 1.', ['witchTime']),
  g('soldierUniform', 'SOLDIER Uniform', 'body', 'epic', { str: 3, def: 5 }, '+3 STR, +5 DEF.'),
  g('blackMateria', 'Black Materia', 'accessory', 'mythic', { mag: 5 }, '+5 MAG; damaging abilities deal +15%.', ['destructive']),
  g('whiteMateria', 'White Materia', 'accessory', 'mythic', { res: 5 }, '+5 RES; healing and sacred abilities +25%.', ['holy']),
  g('devilGeneEmblem', 'Devil Gene Emblem', 'accessory', 'legendary', { str: 3 }, '+3 STR; transformations can be used at 20% more HP.', ['devilBoost']),
  g('keybladeCharm', 'Keyblade Charm', 'accessory', 'epic', {}, 'Sacred (light) attacks +15%; +3 MP a turn.', ['keyblade']),
  g('diamondArmor', 'Diamond Armor', 'body', 'epic', { def: 12, spd: -2 }, '+12 DEF, −2 SPD.'),
  g('netheriteArmor', 'Netherite Armor', 'body', 'legendary', { def: 15, res: 3, spd: -2 }, '+15 DEF, +3 RES, −2 SPD; fire deals half damage.', ['fireResist']),
  g('franklinBadge', 'Franklin Badge', 'accessory', 'legendary', {}, 'Reflects lightning and projectile magic: such attacks deal half, and 25% back to the attacker.', ['reflect']),
  g('screwAttackBadge', 'Screw Attack Badge', 'accessory', 'epic', {}, 'After the wearer moves 3+ spaces, foes next to where they stop take 6 damage.', ['screw']),
  g('superLeaf', 'Super Leaf', 'accessory', 'rare', { mov: 1, avoid: 5 }, '+1 MOV, +5 Avoid: a raccoon tail for little hops through the air.'),
];

const it = (d: ItemDef): ItemDef => d;
const bomb = (id: string, name: string, rarity: Rarity, power: number, lo: number, hi: number, radius: number, desc: string): ItemDef =>
  it({ id, name, kind: 'bomb', rarity, price: Math.round(PRICE[rarity] / 3), power, uses: 1, minRange: lo, maxRange: hi, radius, desc });
const sp = (id: string, name: string, rarity: Rarity, uses: number, desc: string, extra: Partial<ItemDef> = {}): ItemDef =>
  it({ id, name, kind: 'special', rarity, price: Math.round(PRICE[rarity] / 3), power: 0, uses, desc, ...extra });

// Section 20's items. The Heart Container, Boomerang, Beetle and Bombchu are the existing Zelda entries; the specials
// are resolved in engine/smash.ts useSmashItem.
export const ITEMS: ItemDef[] = [
  sp('smashBall', 'Smash Ball', 'legendary', 1, 'Fills the user\'s Final Smash gauge at once.'),
  bomb('fakeSmashBall', 'Fake Smash Ball', 'rare', 18, 1, 3, 1, 'A Smash Ball that isn\'t: thrown 1–3, it explodes for 18 on every foe within 1.'),
  sp('maximTomato', 'Maxim Tomato', 'rare', 1, 'Restores 50% of max HP.'),
  it({ id: 'superMushroom', name: 'Super Mushroom', kind: 'buff', rarity: 'uncommon', price: 120, power: 0, uses: 1, buff: { str: 5, def: 3 }, buffTurns: 3, desc: 'Grows the user: +5 STR, +3 DEF for 3 turns.' }),
  sp('poisonMushroom', 'Poison Mushroom', 'uncommon', 1, 'Thrown 1–3 at a foe: it shrinks (−5 STR and DEF for 3 turns).', { targeted: true, minRange: 1, maxRange: 3 }),
  sp('superStar', 'Super Star', 'epic', 1, 'Invincible: the user takes no damage until its next turn, and its attacks deal +10%.'),
  it({ id: 'metalBox', name: 'Metal Box', kind: 'buff', rarity: 'rare', price: 180, power: 0, uses: 1, buff: { def: 12, mov: -2 }, buffTurns: 3, desc: 'The user turns to metal: +12 DEF, −2 MOV for 3 turns.' }),
  sp('smTimer', 'Timer', 'epic', 1, 'Slows the enemy: foes within 5 get −2 MOV and −5 SPD for 2 turns.'),
  sp('smLightning', 'Lightning', 'epic', 1, 'Shrinks every foe within 6: −4 STR, MAG and DEF for 2 turns.'),
  sp('warpStar', 'Warp Star', 'rare', 1, 'Ride a star 2–5 spaces to an open space and crash down: STR + 10 to foes within 1 of the landing.', { targeted: true, minRange: 2, maxRange: 5 }),
  it({ id: 'rocketBelt', name: 'Rocket Belt', kind: 'buff', rarity: 'rare', price: 150, power: 0, uses: 1, buff: { mov: 3 }, buffTurns: 2, desc: 'Flight in a belt: +3 MOV for 2 turns.' }),
  it({ id: 'backShield', name: 'Back Shield', kind: 'buff', rarity: 'uncommon', price: 100, power: 0, uses: 1, buff: { def: 4, res: 4 }, buffTurns: 3, desc: 'A shield on the back: +4 DEF and RES for 3 turns.' }),
  sp('teamHealer', 'Team Healer', 'rare', 1, 'Every ally within 2 (and the user) recovers 30% HP.'),
  sp('healingField', 'Healing Field', 'rare', 1, 'A restorative field: allies within 2 recover 20% HP now and Regen for 3 turns.'),
  sp('healingSprout', 'Healing Sprout', 'uncommon', 1, 'Attaches to the user: Regen for 4 turns.'),
  it({ id: 'bananaPeel', name: 'Banana Peel', kind: 'stun', rarity: 'common', price: 40, power: 0, uses: 2, minRange: 1, maxRange: 3, radius: 0, desc: 'Thrown 1–3: a foe slips over (stunned for a turn).' }),
  bomb('bobOmb', 'Bob-omb', 'uncommon', 18, 1, 3, 1, 'A walking bomb: thrown 1–3, 18 to every foe within 1.'),
  bomb('motionSensorBomb', 'Motion-Sensor Bomb', 'uncommon', 14, 1, 2, 1, 'Set 1–2 away: it goes off at once on foes within 1 (14).'),
  bomb('smartBomb', 'Smart Bomb', 'rare', 16, 1, 3, 2, 'An expanding blast: 16 to every foe within 2 of the target.'),
  bomb('gooeyBomb', 'Gooey Bomb', 'uncommon', 22, 1, 2, 0, 'Sticks to a foe 1–2 away and explodes: 22.'),
  bomb('xBomb', 'X Bomb', 'rare', 16, 1, 3, 2, 'A cross-shaped blast: 16 to every foe within 2 of the target.'),
  bomb('bomber', 'Bomber', 'rare', 22, 1, 2, 1, 'A self-exploding minion: 22 to every foe within 1 of the target.'),
  bomb('blastBox', 'Blast Box', 'uncommon', 18, 1, 1, 1, 'A destructible explosive crate set beside you: 18 to foes within 1.'),
  it({ id: 'pitfall', name: 'Pitfall', kind: 'stun', rarity: 'uncommon', price: 60, power: 0, uses: 1, minRange: 1, maxRange: 3, radius: 0, desc: 'A concealed trap 1–3 away: the foe on it is buried (stunned for a turn).' }),
  sp('bumper', 'Bumper', 'uncommon', 1, 'Set beside you: every foe next to you is knocked back 2 spaces.'),
  it({ id: 'smSpring', name: 'Spring', kind: 'buff', rarity: 'common', price: 40, power: 0, uses: 1, buff: { mov: 2 }, buffTurns: 1, desc: 'Bounce over obstacles: +2 MOV this turn.' }),
  bomb('soccerBall', 'Soccer Ball', 'common', 12, 1, 4, 0, 'Kicked 1–4 at a foe: 12.'),
  bomb('unira', 'Unira', 'uncommon', 14, 1, 2, 1, 'A spiny sea urchin that bursts open: 14 to foes within 1 of it.'),
  sp('pokeBall', 'Poké Ball', 'rare', 1, 'Releases a Pokémon to fight beside you for 3 turns.'),
  sp('masterBall', 'Master Ball', 'legendary', 1, 'Releases a rare and powerful Pokémon (Mewtwo, Charizard, Lucario or Greninja) for 3 turns.'),
  sp('assistTrophy', 'Assist Trophy', 'epic', 1, 'Calls an assist fighter (a recruitable support or soldier) to your side for 3 turns.'),
  bomb('beastball', 'Beastball', 'rare', 15, 1, 4, 0, 'A fast, unpredictable throw 1–4: 15.'),
  bomb('smDrill', 'Drill', 'rare', 18, 1, 4, 0, 'A piercing drill shot 1–4: 18.'),
  sp('ore', 'Ore', 'common', 3, 'A crafting material for Steve\'s Craft. (Mine it from walls, mountains and Mining Deposits.)'),
  sp('redstone', 'Redstone', 'uncommon', 2, 'Powers crafted mechanisms: Steve\'s next Craft costs no Ore.'),
  sp('goldenApple', 'Golden Apple', 'rare', 1, 'Restores 40% HP and grants Protected for 3 turns.'),
  sp('chaosEmerald', 'Chaos Emerald', 'epic', 1, 'Charges the Final Smash gauge by 50 (Sonic\'s Super transformation).'),
  sp('wonderwingFeather', 'Wonderwing Feather', 'uncommon', 2, 'Fuels Wonderwing: +20 STA and +15 Final Smash gauge.'),
  it({ id: 'inkRefill', name: 'Ink Refill', kind: 'mp', rarity: 'common', price: 60, power: 30, uses: 1, desc: 'Restores 30 Ink (MP).' }),
];
