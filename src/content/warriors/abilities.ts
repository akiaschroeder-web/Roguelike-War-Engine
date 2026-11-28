import type { AbilityDef, WildAbilitySpec } from '../../engine/types';

type X = Partial<AbilityDef>;
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });
/** A personal ability with a data-driven effect (engine/wild.ts castWild, which any pack can use). */
const p = (id: string, name: string, mp: number, desc: string, templates: string[], wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, wild, grantedBy: templates.length ? { templates } : undefined, ...extra });
/** A personal ability with a special effect (engine/warriors.ts castWarriors). */
const q = (id: string, name: string, mp: number, desc: string, templates: string[], extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, grantedBy: templates.length ? { templates } : undefined, ...extra });
const sta = (n: number): X => ({ sta: n, mp: 0 });
const once: X = { oncePerBattle: true };

/** How each special ability is aimed: a foe or ally in range, a space in range, or the caster. */
export const HW_AIM: Record<string, { target: 'foe' | 'ally' | 'tile' | 'self'; range?: [number, number]; open?: boolean }> = {
  sorceryWall: { target: 'tile', range: [1, 3], open: true }, dekuSpear: { target: 'tile', range: [1, 3], open: true }, summoningGateSpell: { target: 'self' },
  shatteringMagic: { target: 'self' }, shadowHeroSummoning: { target: 'foe', range: [1, 5] }, pegasusKick: { target: 'tile', range: [2, 4], open: true },
  flamingCharge: { target: 'tile', range: [2, 4], open: true }, dragonTransformation: { target: 'self' }, soulDrain: { target: 'foe', range: [1, 3] },
  infernalDive: { target: 'tile', range: [2, 5], open: true }, demonicCharge: { target: 'tile', range: [2, 4], open: true },
  temporalRecall: { target: 'ally', range: [0, 3] }, timeGate: { target: 'self' }, yigaTeleport: { target: 'tile', range: [2, 5], open: true },
  swordsOfValianceTech: { target: 'foe', range: [1, 1] }, malicePuppet: { target: 'self' }, sacrificialRestoration: { target: 'self' }, blightSummoning: { target: 'self' },
  maliceField: { target: 'tile', range: [1, 4] }, mechanicalPossession: { target: 'foe', range: [1, 3] }, corruptionBurst: { target: 'self' },
  bombFlowerToss: { target: 'tile', range: [1, 3] }, elementalFruitBarrage: { target: 'foe', range: [1, 3] }, zonaiWeaponFusion: { target: 'self' },
  wildCrash: { target: 'tile', range: [2, 3], open: true }, eruptingStrike: { target: 'foe', range: [1, 1] }, torrentialWave: { target: 'self' },
  cycloneSweep: { target: 'self' }, electricRush: { target: 'tile', range: [2, 4], open: true }, gloomProjection: { target: 'tile', range: [1, 4] },
  darkAerialAssault: { target: 'tile', range: [2, 5], open: true }, rhythmicStrike: { target: 'foe', range: [1, 1] }, beatDash: { target: 'tile', range: [1, 3], open: true },
  perfectTempo: { target: 'self' }, dungeonDancer: { target: 'self' }, shovelDig: { target: 'tile', range: [1, 1] }, enchantedPerformance: { target: 'self' },
  rhythmicSummoning: { target: 'self' }, burrowHW: { target: 'self' }, courageousLeap: { target: 'tile', range: [1, 3], open: true }, rupeeToss: { target: 'foe', range: [1, 3] },
};
/** Abilities handled by engine/warriors.ts castWarriors. */
export const HW_SPECIAL = Object.keys(HW_AIM);
/** Music abilities (the Grand Ensemble, Masterful Musicians, Octavo's army and the Golden Lute). */
export const HW_MUSIC = ['melodicRecovery', 'musicalBolt', 'enchantedPerformance', 'musicalPossession', 'rhythmicSummoning', 'grandComposition', 'musicalRally',
  'darkMusicalBolt', 'rhythmDisruption', 'musicalPrison', 'darkComposition', 'finalCrescendo', 'perfectTempo', 'dungeonDancer'];
/** Temporal and sacred abilities (Future Restored). */
export const HW_TEMPORAL = ['temporalRecall', 'timeGate', 'temporalPrison', 'gateOfSouls', 'sacredBladeHW', 'lightEnergyBurst', 'guardianLaserHW', 'ancientOrb', 'repairPulse'];
/** Fruit and bomb abilities (Calamo's Wanderer's Sword). */
export const HW_FRUIT = ['bombFlowerToss', 'elementalFruitBarrage', 'dazzlefruitCharge'];
/** Zonai abilities (Vessel of Light, the Knight Construct's Core, Zonai Devices). */
export const HW_ZONAI = ['constructSwordAssault', 'zonaiWeaponFusion', 'sacredBladeHW', 'lightEnergyBurst', 'aerialTransformation'];

const SOOGA = ['sooga', 'soogaBoss'];

export const ABILITIES: AbilityDef[] = [
  // ── Lana ──
  q('sorceryWall', 'Sorcery Wall', 8, 'Raise a destructible barrier of light on an open space within 3 (a fixed construct: 22 HP, 12 DEF and RES) for 4 turns.', ['lana', 'lanaBoss'], { cooldown: 1, grantedBy: { templates: ['lana', 'lanaBoss'], weapons: ['bookOfSorcery'] } }),
  p('lightningBurstHW', 'Lightning Burst', 10, 'Electrifies surrounding enemies: every foe within 2 takes MAG + 4 lightning vs RES (Shock 30%).', ['lana', 'lanaBoss'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 4, vs: 'res', element: 'lightning' }, status: { kind: 'shock', turns: 1, chance: 30 }, tags: ['lightning'] }, { cooldown: 2 }),
  q('summoningGateSpell', 'Summoning Gate', 15, 'Open a gate: a monster (a Moblin, Lizalfos or Darknut) steps out next to you and fights for you for 3 turns.', ['lana', 'lanaBoss'],
    { cooldown: 4, grantedBy: { templates: ['lana', 'lanaBoss'], weapons: ['summoningGateHW'] } }),
  q('dekuSpear', 'Deku Spear', 6, 'Grow an offensive plant construct on an open space within 3: a rooted Deku Spear (reach 1–2) that fights for you for 3 turns.', ['lana', 'lanaBoss'], { cooldown: 2 }),
  q('shatteringMagic', 'Shattering Magic', 12, 'Detonate your barriers and plant constructs: each explodes, dealing MAG + 6 vs RES to every foe within 1 of it.', ['lana', 'lanaBoss'], { cooldown: 2 }),
  // ── Cia ──
  p('darkScepter', 'Dark Scepter', 6, 'A bolt of darkness at a foe within 3 (MAG + 3 dark vs RES).', ['cia', 'ciaBoss'], { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 3, vs: 'res', element: 'dark' } }),
  q('shadowHeroSummoning', 'Shadow Hero Summoning', 18, 'A shadow reflection of a foe within 5 rises beside you and fights for you for 3 turns (70% of its strength).', ['cia', 'ciaBoss'], { cooldown: 4 }),
  p('temporalPrison', 'Temporal Prison', 15, 'Freeze a foe within 4 in time: Stunned for a turn.', ['cia', 'ciaBoss'], { target: 'foe', range: [1, 4], status: { kind: 'stun', turns: 1 } }, { cooldown: 4 }),
  p('darkEnergyBarrage', 'Dark Energy Barrage', 12, 'Three bolts of dark energy at a foe within 4 (half MAG + 2 dark each).', ['cia', 'ciaBoss'],
    { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 2, vs: 'res', element: 'dark', hits: 3 } }, { cooldown: 2 }),
  p('gateOfSouls', 'Gate of Souls', 25, 'The Gate of Souls opens: every foe within 3 takes MAG + 6 dark vs RES. Once per battle.', ['cia', 'ciaBoss'],
    { target: 'foes', radius: 3, dmg: { stat: 'mag', base: 6, vs: 'res', element: 'dark' } }, once),
  // ── Linkle ──
  p('dualCrossbowBarrage', 'Dual Crossbow Barrage', 0, 'Two bolts from both crossbows at a foe within 3 (weapon + STR + 2, 60% each).', ['linkle'],
    { target: 'foe', range: [1, 3], dmg: { stat: 'str', base: 2, weapon: true, hits: 2 } }, { ...sta(6), cooldown: 1 }),
  p('explosiveBolt', 'Explosive Bolt', 0, 'A bolt that bursts on a foe within 3: it and every foe next to it take STR + 5 fire vs DEF.', ['linkle'],
    { target: 'foe', range: [1, 3], radius: 1, dmg: { stat: 'str', base: 5, element: 'fire' } }, { ...sta(8), cooldown: 2 }),
  p('spinningKick', 'Spinning Kick', 0, 'Every foe next to you takes STR + 3 and is pushed back a space.', ['linkle'], { target: 'foes', radius: 1, dmg: { stat: 'str', base: 3 }, push: 1 }, { ...sta(5), cooldown: 1 }),
  p('rapidReload', 'Rapid Reload', 0, '+4 SKL and +2 SPD for 2 turns. Doesn\'t use your action.', ['linkle'],
    { target: 'self', buff: { id: 'rapidReload', name: 'Rapid Reload', turns: 2, stats: { skl: 4, spd: 2 } } }, { ...sta(4), cooldown: 3, freeAction: true }),
  q('pegasusKick', 'Pegasus Kick', 0, 'Dash to an open space 2–4 away and kick: every foe next to where you land takes STR + 4.', ['linkle'], { ...sta(8), cooldown: 2 }),
  // ── Volga ──
  p('dragonSpearThrust', 'Dragon Spear Thrust', 0, 'A thrust at a foe within 2 (STR + 8 vs DEF, ignoring 20% of it).', ['volga', 'volgaBoss'],
    { target: 'foe', range: [1, 2], dmg: { stat: 'str', base: 8, pierce: 0.2 } }, { ...sta(5), cooldown: 1 }),
  q('flamingCharge', 'Flaming Charge', 0, 'Charge to an open space 2–4 away in a blaze: every foe next to where you land takes STR + 5 fire, and the ground you leave burns.', ['volga', 'volgaBoss'], { ...sta(8), cooldown: 2 }),
  p('dragonBreath', 'Dragon Breath', 10, 'Fire at a foe within 3: it and the foes next to it take MAG + 5 fire vs RES (Burn 30%).', ['volga', 'volgaBoss'],
    { target: 'foe', range: [1, 3], radius: 1, dmg: { stat: 'mag', base: 5, vs: 'res', element: 'fire' }, status: { kind: 'burn', turns: 2, chance: 30 }, tags: ['fire'] }, { cooldown: 2 }),
  q('dragonTransformation', 'Dragon Transformation', 20, 'Become Dragon Volga for the rest of the battle (his level gains carry over). Once per battle.', ['volga', 'volgaBoss'], once),
  // ── Wizzro ──
  p('darkOrbHW', 'Dark Orb', 5, 'An orb of darkness at a foe within 3 (MAG + 3 dark vs RES).', ['wizzro', 'wizzroBoss'], { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 3, vs: 'res', element: 'dark' } }),
  p('phantomHand', 'Phantom Hand', 8, 'A ghostly hand drags a foe 2–4 away two spaces closer (MAG + 2 dark vs RES).', ['wizzro', 'wizzroBoss'],
    { target: 'foe', range: [2, 4], dmg: { stat: 'mag', base: 2, vs: 'res', element: 'dark' }, pull: 2 }, { cooldown: 2 }),
  p('possessionHW', 'Possession', 15, 'Possess a foe within 3: Confused for 2 turns.', ['wizzro', 'wizzroBoss'], { target: 'foe', range: [1, 3], status: { kind: 'confuse', turns: 2 } }, { cooldown: 4 }),
  q('soulDrain', 'Soul Drain', 12, 'Drain a foe within 3 (MAG + 5 dark vs RES) and heal half the damage dealt.', ['wizzro', 'wizzroBoss'], { cooldown: 2 }),
  p('darkEnergyCyclone', 'Dark Energy Cyclone', 18, 'A cyclone of dark energy: every foe within 2 takes MAG + 4 dark vs RES.', ['wizzro', 'wizzroBoss'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 4, vs: 'res', element: 'dark' } }, { cooldown: 3 }),
  // ── Dragon Volga ──
  p('dragonfire', 'Dragonfire', 12, 'A torrent of fire at a foe within 4: it and the foes next to it take MAG + 6 fire vs RES (Burn 30%).', ['dragonVolga'],
    { target: 'foe', range: [1, 4], radius: 1, dmg: { stat: 'mag', base: 6, vs: 'res', element: 'fire' }, status: { kind: 'burn', turns: 2, chance: 30 }, tags: ['fire'] }, { cooldown: 2 }),
  p('wingGustHW', 'Wing Gust', 0, 'A beat of his wings: every foe within 2 takes STR + 2 and is blown back 2 spaces.', ['dragonVolga'], { target: 'foes', radius: 2, dmg: { stat: 'str', base: 2 }, push: 2 }, { ...sta(8), cooldown: 2 }),
  p('crushingClaw', 'Crushing Claw', 0, 'A crushing blow on an adjacent foe (STR + 8 vs DEF).', ['dragonVolga'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 8 } }, { ...sta(6), cooldown: 1 }),
  q('infernalDive', 'Infernal Dive', 15, 'Dive onto an open space 2–5 away: every foe within 1 of where you land takes MAG + 5 fire, and the ground around you bursts into flame.', ['dragonVolga'], { cooldown: 3 }),
  // ── Warriors Ganon ──
  q('demonicCharge', 'Demonic Charge', 0, 'Charge to an open space 2–4 away: every foe next to where you land takes STR + 5 and is knocked back.', ['ganonWarriors'], { ...sta(10), cooldown: 2 }),
  p('beastClaw', 'Beast Claw', 0, 'A raking claw on an adjacent foe (STR + 8 vs DEF).', ['ganonWarriors'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 8 } }, { ...sta(6), cooldown: 1 }),
  p('groundRupture', 'Ground Rupture', 0, 'The ground splits: every foe within 2 takes STR + 3 (Stun 25%).', ['ganonWarriors'],
    { target: 'foes', radius: 2, dmg: { stat: 'str', base: 3 }, status: { kind: 'stun', turns: 1, chance: 25 } }, { ...sta(12), cooldown: 3 }),
  p('darkLightning', 'Dark Lightning', 14, 'Dark lightning strikes a foe within 5 and those next to it (MAG + 5 lightning vs RES).', ['ganonWarriors'],
    { target: 'foe', range: [1, 5], radius: 1, dmg: { stat: 'mag', base: 5, vs: 'res', element: 'lightning' } }, { cooldown: 2 }),
  p('colossalRoar', 'Colossal Roar', 10, 'A roar that shakes the field: foes within 3 have −4 STR and MAG for 2 turns.', ['ganonWarriors'],
    { target: 'foes', radius: 3, buff: { id: 'colossalRoar', name: 'Colossal Roar', turns: 2, stats: { str: -4, mag: -4 } } }, { cooldown: 4 }),
  // ── Terrako ──
  p('guardianLaserHW', 'Guardian Laser', 6, 'A Guardian laser at a foe within 4 (MAG + 5 vs RES, ignoring 20% of it).', ['terrako'],
    { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 5, vs: 'res', pierce: 0.2 }, tags: ['mechanical'] }, { cooldown: 1 }),
  p('ancientOrb', 'Ancient Orb', 8, 'An orb of ancient energy bursts on a foe within 3 and those next to it (MAG + 3 vs RES).', ['terrako'],
    { target: 'foe', range: [1, 3], radius: 1, dmg: { stat: 'mag', base: 3, vs: 'res' } }, { cooldown: 2 }),
  p('repairPulse', 'Repair Pulse', 10, 'You and allies next to you recover 25% HP.', ['terrako'], { target: 'allies', radius: 1, heal: { pct: 0.25 } }, { cooldown: 3 }),
  q('temporalRecall', 'Temporal Recall', 20, 'An ally within 3 (or you) goes back to the start of the previous turn: its position and HP are restored.', ['terrako'], { cooldown: 4 }),
  q('timeGate', 'Time Gate', 25, 'A gate to the future opens: two Guardian Scouts arrive as reinforcements for 3 turns. Once per battle.', ['terrako'], once),
  // ── Sooga (added to his Era of the Wild entry) ──
  p('twinBladeAssault', 'Twin Blade Assault', 0, 'Two quick cuts at an adjacent foe (weapon + STR + 2, 60% each).', SOOGA,
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 2, weapon: true, hits: 2 } }, { ...sta(6), cooldown: 1 }),
  p('unseeingCounter', 'Unseeing Counter', 0, 'A counter stance until your next turn: +4 DEF, and your counterattacks deal 50% more.', SOOGA,
    { target: 'self', buff: { id: 'unseeingCounter', name: 'Unseeing Counter', turns: 1, stats: { def: 4 } } }, { ...sta(5), cooldown: 2 }),
  q('yigaTeleport', 'Yiga Teleport', 6, 'Vanish in a puff of smoke and reappear on an open space 2–5 away.', SOOGA, { cooldown: 2 }),
  p('crossSlash', 'Cross Slash', 0, 'A cross of blades: every foe next to you takes STR + 4.', SOOGA, { target: 'foes', radius: 1, dmg: { stat: 'str', base: 4 } }, { ...sta(8), cooldown: 2 }),
  q('swordsOfValianceTech', 'Swords of Valiance', 0, 'A flurry on an adjacent foe: STR + 6 vs DEF, +4 per Unseeing Eye charge (spends them).', SOOGA, { ...sta(12), cooldown: 3 }),
  // ── Astor ──
  p('maliceOrbHW', 'Malice Orb', 6, 'An orb of Malice at a foe within 4 (MAG + 4 dark vs RES; Malice 30%).', ['astor', 'astorBoss'],
    { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 4, vs: 'res', element: 'dark' }, status: { kind: 'malice', turns: 2, chance: 30 } }),
  p('prophecyOfRuin', 'Prophecy of Ruin', 10, 'Foretell their ruin: foes within 3 have −3 DEF and RES for 2 turns.', ['astor', 'astorBoss'],
    { target: 'foes', radius: 3, buff: { id: 'prophecyOfRuin', name: 'Prophecy of Ruin', turns: 2, stats: { def: -3, res: -3 } } }, { cooldown: 3 }),
  q('malicePuppet', 'Malice Puppet', 15, 'Shape a monster of Malice: a Malice Puppet (a corrupted Bokoblin) fights for you for 3 turns.', ['astor', 'astorBoss'], { cooldown: 3 }),
  q('sacrificialRestoration', 'Sacrificial Restoration', 20, 'Spend your Malice charges: you and allies within 2 recover 10% HP plus 8% per charge (your summoned puppets are consumed for 10% more each).', ['astor', 'astorBoss'], { cooldown: 4 }),
  q('blightSummoning', 'Blight Summoning', 30, 'Summon one of the four Blight Ganons at half strength for 3 turns. Once per battle.', ['astor', 'astorBoss'], once),
  // ── Harbinger Ganon (Guardian Corruption is the Era of the Wild ability) ──
  p('maliceLaser', 'Malice Laser', 8, 'A laser of Malice at a foe within 4 (MAG + 5 dark vs RES, ignoring 20% of it; Malice 25%).', ['harbingerGanon', 'harbingerGanonBoss'],
    { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 5, vs: 'res', element: 'dark', pierce: 0.2 }, status: { kind: 'malice', turns: 2, chance: 25 }, tags: ['mechanical'] }, { cooldown: 1 }),
  q('maliceField', 'Malice Field', 12, 'Malice floods a space within 4 and the ground around it for 3 turns: foes there take MAG + 3 dark vs RES.', ['harbingerGanon', 'harbingerGanonBoss'], { cooldown: 3 }),
  q('mechanicalPossession', 'Mechanical Possession', 20, 'Seize a foe within 3: a machine fights for you for 2 turns; anything else is Stunned for a turn.', ['harbingerGanon', 'harbingerGanonBoss'], { cooldown: 5 }),
  // ── Manifested Calamity Ganon ──
  p('maliceClaw', 'Malice Claw', 0, 'A claw of Malice on an adjacent foe (STR + 6 dark vs DEF; Malice 40%).', ['calamityGanonManifested'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 6, element: 'dark' }, status: { kind: 'malice', turns: 2, chance: 40 } }, { ...sta(6), cooldown: 1 }),
  p('ancientBlade', 'Ancient Blade', 0, 'A stolen Sheikah blade at a foe within 2 (STR + 5 vs DEF, ignoring 30% of it).', ['calamityGanonManifested'],
    { target: 'foe', range: [1, 2], dmg: { stat: 'str', base: 5, pierce: 0.3 } }, { ...sta(8), cooldown: 1 }),
  q('corruptionBurst', 'Corruption Burst', 14, 'Malice bursts out of you: every foe within 2 takes MAG + 4 dark vs RES, and the open ground around you becomes Malice for 3 turns.', ['calamityGanonManifested'], { cooldown: 3 }),
  p('calamityTransformation', 'Calamity Transformation', 20, 'Malice armour swells over you: +6 STR, MAG and DEF for 3 turns. Once per battle.', ['calamityGanonManifested'],
    { target: 'self', buff: { id: 'calamityTransformation', name: 'Calamity Transformation', turns: 3, stats: { str: 6, mag: 6, def: 6 } } }, once),
  p('destructiveEnergy', 'Destructive Energy', 25, 'A blast of Malice on a foe within 5: it and every foe within 2 of it take MAG + 6 dark vs RES. Once per battle.', ['calamityGanonManifested'],
    { target: 'foe', range: [1, 5], radius: 2, dmg: { stat: 'mag', base: 6, vs: 'res', element: 'dark' } }, once),
  // ── Calamo ──
  p('wanderersSlash', "Wanderer's Slash", 0, 'A quick slash at an adjacent foe (weapon + STR + 2).', ['calamo'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 2, weapon: true } }, sta(4)),
  q('bombFlowerToss', 'Bomb Flower Toss', 0, 'Throw a bomb flower at a space within 3: every foe within 1 of it takes STR + 5 fire.', ['calamo'], { ...sta(5), cooldown: 1 }),
  q('elementalFruitBarrage', 'Elemental Fruit Barrage', 0, 'Fire, ice and shock fruit at a foe within 3: three hits of half STR + 4 (each may Burn, Freeze or Shock: 20%).', ['calamo'], { ...sta(8), cooldown: 2 }),
  p('dazzlefruitCharge', 'Dazzlefruit Charge', 0, 'A flash of dazzlefruit: foes next to you take STR + 1 and may be Blinded for 2 turns (60%).', ['calamo'],
    { target: 'foes', radius: 1, dmg: { stat: 'str', base: 1 }, status: { kind: 'blind', turns: 2, chance: 60 } }, { ...sta(6), cooldown: 2 }),
  // ── Knight Construct ──
  p('constructSwordAssault', 'Construct Sword Assault', 0, 'Two strokes at an adjacent foe (weapon + STR + 3, 60% each).', ['knightConstruct'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3, weapon: true, hits: 2 }, tags: ['zonai'] }, { ...sta(5), cooldown: 1 }),
  q('zonaiWeaponFusion', 'Zonai Weapon Fusion', 8, 'Fuse a Zonai device onto your weapon: +5 STR for 3 turns. Doesn\'t use your action.', ['knightConstruct'], { cooldown: 3, freeAction: true }),
  p('sacredBladeHW', 'Sacred Blade', 10, 'A blade of light at a foe within 2 (MAG + 5 light vs RES; sacred).', ['knightConstruct'],
    { target: 'foe', range: [1, 2], dmg: { stat: 'mag', base: 5, vs: 'res', element: 'light', sacred: true }, tags: ['sacred', 'zonai'] }, { cooldown: 2 }),
  p('lightEnergyBurst', 'Light Energy Burst', 18, 'A burst of light: every foe within 2 takes MAG + 5 light vs RES.', ['knightConstruct'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 5, vs: 'res', element: 'light' }, tags: ['sacred', 'zonai'] }, { cooldown: 3 }),
  p('aerialTransformation', 'Aerial Transformation', 12, 'Take a flying form for 3 turns (flies, +1 MOV).', ['knightConstruct'],
    { target: 'self', buff: { id: 'wing', name: 'Aerial Form', turns: 3, stats: { mov: 1 } }, tags: ['zonai'] }, { cooldown: 4 }),
  // ── Raphica ──
  p('windstormDrive', 'Windstorm Drive', 0, 'A storm of wind: every foe within 2 takes STR + 3 and is pushed back.', ['raphica'],
    { target: 'foes', radius: 2, dmg: { stat: 'str', base: 3 }, push: 1, tags: ['wind', 'sage'] }, { ...sta(8), cooldown: 2 }),
  p('skyfallShot', 'Skyfall Shot', 0, 'An arrow from on high at a foe 2–5 away (weapon + STR + 4).', ['raphica'],
    { target: 'foe', range: [2, 5], dmg: { stat: 'str', base: 4, weapon: true }, tags: ['wind', 'sage'] }, { ...sta(8), cooldown: 2 }),
  p('galeforceKick', 'Galeforce Kick', 0, 'A kick that rides the wind: an adjacent foe takes STR + 5 and is blown back 2 spaces.', ['raphica'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5 }, push: 2, tags: ['wind', 'sage'] }, { ...sta(6), cooldown: 1 }),
  p('rendingArrow', 'Rending Arrow', 0, 'An arrow at a foe 2–4 away that ignores 40% of its DEF (weapon + STR + 3).', ['raphica'],
    { target: 'foe', range: [2, 4], dmg: { stat: 'str', base: 3, weapon: true, pierce: 0.4 }, tags: ['wind', 'sage'] }, { ...sta(10), cooldown: 2 }),
  // ── Agraston ──
  p('avalancheSlam', 'Avalanche Slam', 0, 'A slam that brings the mountain down: every foe next to you takes STR + 5 (Stun 25%).', ['agraston'],
    { target: 'foes', radius: 1, dmg: { stat: 'str', base: 5 }, status: { kind: 'stun', turns: 1, chance: 25 }, tags: ['fire', 'sage'] }, { ...sta(10), cooldown: 2 }),
  q('eruptingStrike', 'Erupting Strike', 0, 'A blow that erupts: an adjacent foe takes STR + 6 fire vs DEF, and its ground burns for 2 turns.', ['agraston'], { ...sta(8), cooldown: 1 }),
  q('wildCrash', 'Wild Crash', 0, 'Crash down on an open space 2–3 away: every foe next to where you land takes STR + 4.', ['agraston'], { ...sta(12), cooldown: 2 }),
  p('flameBurstHW', 'Flame Burst', 10, 'Flames burst from you: every foe within 2 takes MAG + 3 fire vs RES.', ['agraston'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 3, vs: 'res', element: 'fire' }, tags: ['fire', 'sage'] }, { cooldown: 2 }),
  // ── Qia ──
  q('torrentialWave', 'Torrential Wave', 10, 'A wave: every foe within 2 takes MAG + 4 water vs RES and is pushed back; aquatic allies within 2 recover 15% HP.', ['qia'], { cooldown: 2 }),
  p('seafoamSurge', 'Seafoam Surge', 8, 'Healing seafoam: you and allies within 2 recover 15% HP (aquatic allies 30%).', ['qia'],
    { target: 'allies', radius: 2, heal: { pct: 0.15 }, tags: ['water', 'sage'] }, { cooldown: 3 }),
  q('cycloneSweep', 'Cyclone Sweep', 0, 'A whirling sweep: every foe next to you takes STR + 4 water vs DEF; aquatic allies next to you recover 15% HP.', ['qia'], { ...sta(8), cooldown: 1 }),
  p('impalingSpear', 'Impaling Spear', 0, 'A thrust at a foe within 2 (STR + 6 vs DEF, ignoring 30% of it).', ['qia'],
    { target: 'foe', range: [1, 2], dmg: { stat: 'str', base: 6, pierce: 0.3 }, tags: ['water', 'sage'] }, { ...sta(6), cooldown: 1 }),
  // ── Ardi ──
  p('lightningKick', 'Lightning Kick', 0, 'A crackling kick on an adjacent foe (STR + 4 lightning vs DEF; Shock 20%).', ['ardi'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 4, element: 'lightning' }, status: { kind: 'shock', turns: 1, chance: 20 }, tags: ['lightning', 'sage'] }, sta(5)),
  p('thunderingThrust', 'Thundering Thrust', 10, 'A thrust of lightning at a foe within 2 (MAG + 6 lightning vs RES). Spends Ancient Thunder charges.', ['ardi'],
    { target: 'foe', range: [1, 2], dmg: { stat: 'mag', base: 6, vs: 'res', element: 'lightning' }, tags: ['lightning', 'sage'] }, { cooldown: 1 }),
  q('electricRush', 'Electric Rush', 12, 'Rush to an open space 2–4 away as lightning: every foe next to where you land takes MAG + 4 lightning vs RES. Spends Ancient Thunder charges.', ['ardi'], { cooldown: 2 }),
  p('conductiveImpact', 'Conductive Impact', 14, 'Lightning bursts from you: every foe within 2 takes MAG + 4 lightning vs RES (Shock 30%). Spends Ancient Thunder charges.', ['ardi'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 4, vs: 'res', element: 'lightning' }, status: { kind: 'shock', turns: 1, chance: 30 }, tags: ['lightning', 'sage'] }, { cooldown: 3 }),
  // ── Forbidden Construct ──
  p('corruptedBlade', 'Corrupted Blade', 0, 'A Gloom-wreathed cut at an adjacent foe (STR + 5 dark vs DEF).', ['forbiddenConstruct'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5, element: 'dark' }, tags: ['gloom'] }, { ...sta(6), cooldown: 1 }),
  q('gloomProjection', 'Gloom Projection', 10, 'Project Gloom onto a space within 4 and the ground around it for 3 turns: foes there take MAG + 4 dark vs RES.', ['forbiddenConstruct'], { cooldown: 2 }),
  p('constructOverdrive', 'Construct Overdrive', 0, 'Overdrive: +5 STR and +3 SPD for 2 turns.', ['forbiddenConstruct'],
    { target: 'self', buff: { id: 'constructOverdrive', name: 'Overdrive', turns: 2, stats: { str: 5, spd: 3 } } }, { ...sta(12), cooldown: 4 }),
  q('darkAerialAssault', 'Dark Aerial Assault', 15, 'Fly to an open space 2–5 away and strike: every foe next to where you land takes MAG + 5 dark vs RES.', ['forbiddenConstruct'], { cooldown: 3 }),
  p('forbiddenEnergyBurst', 'Forbidden Energy Burst', 25, 'Forbidden energy erupts: every foe within 3 takes MAG + 7 dark vs RES. Once per battle.', ['forbiddenConstruct'],
    { target: 'foes', radius: 3, dmg: { stat: 'mag', base: 7, vs: 'res', element: 'dark' }, tags: ['gloom'] }, once),
  // ── Cadence ──
  q('rhythmicStrike', 'Rhythmic Strike', 0, 'A strike on the beat at an adjacent foe (weapon + STR + 3). Counts toward Rhythm Master.', ['cadence'], sta(4)),
  q('beatDash', 'Beat Dash', 0, 'Dash to an open space within 3 on the beat. Doesn\'t use your action (once a turn).', ['cadence'], { ...sta(5), freeAction: true, perTurn: true }),
  p('melodicRecovery', 'Melodic Recovery', 8, 'A healing tune: you and allies next to you recover 20% HP.', ['cadence'], { target: 'allies', radius: 1, heal: { pct: 0.2 } }, { cooldown: 3 }),
  q('perfectTempo', 'Perfect Tempo', 0, 'Find the perfect tempo: +5 SKL and SPD for 2 turns, and +2 Rhythm Master charges.', ['cadence'], { ...sta(10), cooldown: 4 }),
  q('dungeonDancer', 'Dungeon Dancer', 0, 'Dance through the dungeon: strike every foe next to you (weapon + STR, 80%). Each hit counts toward Rhythm Master.', ['cadence'], { ...sta(6), cooldown: 2 }),
  q('shovelDig', 'Dig', 0, 'Dig through a cracked wall, boulder, rubble or tree next to you: it becomes open ground. Doesn\'t use your action (once a turn).', [],
    { grantedBy: { weapons: ['cadencesShovel'] }, freeAction: true, perTurn: true, icon: '⛏' }),
  // ── Octavo ──
  p('musicalBolt', 'Musical Bolt', 5, 'A bolt of music at a foe within 3 (MAG + 3 vs RES).', ['octavo', 'octavoBoss'], { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 3, vs: 'res' } }),
  q('enchantedPerformance', 'Enchanted Performance', 10, 'An enchanted tune: you and allies within 2 gain +3 MAG and SPD for 2 turns.', ['octavo', 'octavoBoss'], { cooldown: 3 }),
  p('musicalPossession', 'Musical Possession', 15, 'A melody takes hold of a foe within 3: Confused for 2 turns.', ['octavo', 'octavoBoss'], { target: 'foe', range: [1, 3], status: { kind: 'confuse', turns: 2 } }, { cooldown: 4 }),
  q('rhythmicSummoning', 'Rhythmic Summoning', 12, 'Play up a dancing monster: a Stalfos joins you for 3 turns.', ['octavo', 'octavoBoss'], { cooldown: 3 }),
  p('grandComposition', 'Grand Composition', 25, 'His grand composition: every foe within 3 takes MAG + 6 vs RES and may fall asleep (30%). Once per battle.', ['octavo', 'octavoBoss'],
    { target: 'foes', radius: 3, dmg: { stat: 'mag', base: 6, vs: 'res' }, status: { kind: 'sleep', turns: 1, chance: 30 } }, once),
  // ── Yves ──
  p('dekuProjectile', 'Deku Projectile', 3, 'A Deku nut at a foe within 3 (MAG + 4 vs RES).', ['yves'], { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 4, vs: 'res' } }),
  q('burrowHW', 'Burrow', 0, 'Burrow into the ground: Veiled and +4 DEF until your next turn.', ['yves'], { ...sta(3), cooldown: 2 }),
  p('stealthyMovement', 'Stealthy Movement', 0, '+2 MOV this turn. Doesn\'t use your action.', ['yves'],
    { target: 'self', buff: { id: 'stealthyMovement', name: 'Stealthy Movement', turns: 1, stats: { mov: 2 } } }, { ...sta(4), cooldown: 2, freeAction: true }),
  q('courageousLeap', 'Courageous Leap', 0, 'Leap to an open space within 3: foes next to where you land take STR + 3.', ['yves'], { ...sta(5), cooldown: 2 }),
  // ── Frederick ──
  p('merchantsStrike', "Merchant's Strike", 0, 'A strike with the cane at an adjacent foe (weapon + STR + 3).', ['frederick'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3, weapon: true } }, sta(5)),
  p('musicalRally', 'Musical Rally', 8, 'A rousing song: you and allies within 2 gain +2 STR and DEF for 2 turns.', ['frederick'],
    { target: 'allies', radius: 2, buff: { id: 'musicalRally', name: 'Musical Rally', turns: 2, stats: { str: 2, def: 2 } } }, { cooldown: 3 }),
  p('shopkeepersFury', "Shopkeeper's Fury", 0, 'No refunds: an adjacent foe takes STR + 8 vs DEF.', ['frederick'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 8 } }, { ...sta(12), cooldown: 2 }),
  q('rupeeToss', 'Rupee Toss', 0, 'Throw ₹20 of the battle\'s takings at a foe within 3: LCK + 8 vs DEF.', ['frederick'], { ...sta(5), cooldown: 1 }),
  // ── NecroDancer Ganon ──
  p('darkMusicalBolt', 'Dark Musical Bolt', 8, 'A dark note at a foe within 4 (MAG + 5 dark vs RES).', ['necrodancer'], { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 5, vs: 'res', element: 'dark' } }, { cooldown: 1 }),
  p('rhythmDisruption', 'Rhythm Disruption', 12, 'The beat breaks: foes within 3 have −4 SPD and SKL for 2 turns.', ['necrodancer'],
    { target: 'foes', radius: 3, buff: { id: 'rhythmDisruption', name: 'Rhythm Disruption', turns: 2, stats: { spd: -4, skl: -4 } } }, { cooldown: 3 }),
  p('musicalPrison', 'Musical Prison', 15, 'Bars of music close around a foe within 4: Stunned for a turn.', ['necrodancer'], { target: 'foe', range: [1, 4], status: { kind: 'stun', turns: 1 } }, { cooldown: 4 }),
  p('darkComposition', 'Dark Composition', 20, 'A dark composition: +6 MAG and RES for 3 turns.', ['necrodancer'],
    { target: 'self', buff: { id: 'darkComposition', name: 'Dark Composition', turns: 3, stats: { mag: 6, res: 6 } } }, { cooldown: 5 }),
  p('finalCrescendo', 'Final Crescendo', 30, 'Below half HP: the final crescendo strikes every foe within 4 (MAG + 8 dark vs RES). Once per battle.', ['necrodancer'],
    { target: 'foes', radius: 4, dmg: { stat: 'mag', base: 8, vs: 'res', element: 'dark' }, belowHp: 0.5 }, once),
];

/** Abilities the enemy uses on its own (engine/warriors.ts hwEnemyCast), strongest first. */
export const HW_ENEMY_CASTS = ['gateOfSouls', 'finalCrescendo', 'destructiveEnergy', 'forbiddenEnergyBurst', 'blightSummoning', 'dragonTransformation', 'calamityTransformation',
  'grandComposition', 'shadowHeroSummoning', 'darkComposition', 'colossalRoar', 'rhythmDisruption', 'prophecyOfRuin', 'corruptionBurst', 'darkEnergyCyclone', 'lightningBurstHW',
  'groundRupture', 'wingGustHW', 'temporalPrison', 'musicalPrison', 'mechanicalPossession', 'darkEnergyBarrage', 'dragonfire', 'darkLightning', 'dragonBreath', 'maliceLaser',
  'darkMusicalBolt', 'soulDrain', 'darkScepter', 'maliceOrbHW', 'musicalBolt', 'darkOrbHW', 'crushingClaw', 'beastClaw', 'maliceClaw', 'ancientBlade', 'corruptedBlade',
  'constructOverdrive', 'gloomProjection', 'maliceField', 'malicePuppet', 'rhythmicSummoning', 'dragonSpearThrust', 'twinBladeAssault'];
