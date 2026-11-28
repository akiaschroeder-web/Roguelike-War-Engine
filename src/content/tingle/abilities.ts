import type { AbilityDef, SkillDef, WildAbilitySpec } from '../../engine/types';

type X = Partial<AbilityDef>;
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });
/** A personal ability with a data-driven effect (engine/wild.ts castWild, which any pack can use). */
const p = (id: string, name: string, mp: number, desc: string, templates: string[], wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, wild, grantedBy: templates.length ? { templates } : undefined, ...extra });
/** A personal ability with a special effect (engine/tingle.ts castTingle). */
const q = (id: string, name: string, mp: number, desc: string, templates: string[], extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, grantedBy: templates.length ? { templates } : undefined, ...extra });
const sta = (n: number): X => ({ sta: n, mp: 0 });
const k = (id: string, name: string, desc: string): SkillDef => ({ id, name, desc, implemented: true });

/** How each special ability is aimed (the data-driven ones aim themselves: engine/wild.ts). */
export interface TgAim { target: 'self' | 'foe' | 'ally' | 'tile'; range?: [number, number]; open?: boolean }
export const TINGLE_AIM: Record<string, TgAim> = {
  // Uncle Rupee
  goldenBarrier: { target: 'self' }, rupeeDrain: { target: 'foe', range: [1, 3] }, greedsInfluence: { target: 'foe', range: [1, 3] },
  // Pinkle
  rupeeRecovery: { target: 'self' }, emergencyFunds: { target: 'self' },
  // Kakashi
  playDead: { target: 'self' }, scarecrowStance: { target: 'self' }, restuff: { target: 'self' },
  // Buriki
  ironGuard: { target: 'self' },
  // Lion
  pounce: { target: 'foe', range: [2, 4] }, frightenedRetreat: { target: 'tile', range: [1, 3], open: true }, courageousRoar: { target: 'self' }, kingOfBeasts: { target: 'foe', range: [1, 1] },
  // Barkle
  tgDig: { target: 'self' }, trackingScent: { target: 'foe', range: [1, 6] }, tgFetch: { target: 'self' }, protectiveBark: { target: 'self' },
  // Ankle
  maintenance: { target: 'ally', range: [0, 1] }, helpingHand: { target: 'ally', range: [1, 1] }, emergencyConstruction: { target: 'tile', range: [1, 2], open: true },
  // Knuckle
  treasureSearch: { target: 'self' }, islandNavigation: { target: 'self' }, hiddenShortcut: { target: 'tile', range: [2, 4], open: true }, buriedFortune: { target: 'self' },
  // David Jr.
  reluctantAssistance: { target: 'ally', range: [1, 1] }, desperateEscape: { target: 'tile', range: [1, 4], open: true }, overworked: { target: 'self' },
  // Tingle's new abilities
  rupeeNegotiation: { target: 'foe', range: [1, 1] }, bodyguardContract: { target: 'self' }, balloonBump: { target: 'foe', range: [1, 1] },
  balloonEscape: { target: 'tile', range: [1, 5], open: true }, loveAdvice: { target: 'self' }, koolooLimpahQuartet: { target: 'self' },
  // Pierre and Bonooru
  scarecrowsSong: { target: 'tile', range: [1, 6], open: true }, popUp: { target: 'tile', range: [1, 4], open: true }, grapplingAssistance: { target: 'ally', range: [2, 6] },
  scarecrowDance: { target: 'self' }, danceTheNightAway: { target: 'self' }, restuffOoT: { target: 'self' },
  memorizeMelody: { target: 'self' }, repeatMelody: { target: 'self' }, familiarTune: { target: 'ally', range: [0, 4] }, scarecrowChorus: { target: 'self' },
};

/** Abilities paid for in Rupees (from the treasury, in battle). */
export const TINGLE_RUPEES: Record<string, number> = {
  rupeeBlast: 100, goldenBarrier: 200, greedsInfluence: 300, goldenOffering: 500, wrathOfRupeeland: 1500, goldenHealing: 100, bodyguardContract: 300,
};
/** Abilities that deal no damage (David Jr.'s Unwilling Employee, the Tingle Island Crew). */
export const NON_COMBAT = new Set(['playDead', 'scarecrowStance', 'restuff', 'ironGuard', 'emergencyRepair', 'overclock', 'frightenedRetreat', 'courageousRoar', 'tgDig', 'trackingScent',
  'tgFetch', 'protectiveBark', 'maintenance', 'helpingHand', 'emergencyConstruction', 'brotherlyEncouragement', 'treasureSearch', 'islandNavigation', 'hiddenShortcut', 'buriedFortune',
  'reluctantAssistance', 'desperateEscape', 'heavyLifting', 'overworked', 'rupeeNegotiation', 'balloonEscape', 'popUp', 'grapplingAssistance', 'scarecrowDance', 'restuffOoT']);
/** Tingle's learnable abilities, in the order the encounters teach them. */
export const TINGLE_LEARNABLE = ['koolooLimpahCall', 'balloonEscape', 'rupeeNegotiation', 'loveAdvice', 'balloonBump', 'bodyguardContract'];
/** Music the Bonooru kit works with (songs of any pack count too: kind 'song'). */
export const SCARECROW_MUSIC = new Set(['scarecrowsSong', 'musicalInstruction', 'familiarTune', 'scarecrowChorus', 'scarecrowDance', 'danceTheNightAway', 'repeatMelody', 'memorizeMelody']);

const UR = ['uncleRupee'], PK = ['pinkle'], KK = ['kakashi'], BR = ['buriki'], LN = ['lion'], BK = ['barkle'], AN = ['ankle'], KN = ['knuckle'], DJ = ['davidJr'];
const PI = ['pierre'], BO = ['bonooru'];

export const ABILITIES: AbilityDef[] = [
  // ── Uncle Rupee ──
  p('rupeeBlast', 'Rupee Blast', 0, '₹100. A concentrated Rupee at a foe within 4 (MAG + 10 vs RES).', UR,
    { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 10, vs: 'res', element: 'light' } }, { cooldown: 1 }),
  q('goldenBarrier', 'Golden Barrier', 0, '₹200. A wall of gold around him absorbs the next 2 attacks (within 3 turns).', UR, { cooldown: 3 }),
  q('rupeeDrain', 'Rupee Drain', 10, 'Drain a foe within 3 (MAG + 6 vs RES); twice the damage dealt turns into Rupees (won after the battle).', UR, { cooldown: 1 }),
  q('greedsInfluence', "Greed's Influence", 0, '₹300. An ordinary foe within 3 (not a boss, commander or deity) is bought: it fights for you for 2 turns.', UR, { cooldown: 4 }),
  p('goldenOffering', 'Golden Offering', 0, '₹500. An ally within 3 (or himself) gets +8 STR, MAG and DEF for 3 turns.', UR,
    { target: 'ally', range: [0, 3], buff: { id: 'goldenOffering', name: 'Golden Offering', turns: 3, stats: { str: 8, mag: 8, def: 8 } } }, { cooldown: 3 }),
  p('wrathOfRupeeland', 'Wrath of Rupeeland', 0, '₹1,500. Golden energy over a 5×5 area within 5 (MAG + 15 vs RES).', UR,
    { target: 'tile', range: [1, 5], radius: 2, dmg: { stat: 'mag', base: 15, vs: 'res', element: 'light' } }, { cooldown: 4 }),
  // ── Pinkle ──
  p('pinkMagic', 'Pink Magic', 5, 'A pink bolt at a foe within 3 (MAG + 4 vs RES).', PK, { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 4, vs: 'res' } }),
  p('helpfulAdvice', 'Helpful Advice', 4, 'An ally within 3 gets +5 SKL and LCK for 3 turns.', PK,
    { target: 'ally', range: [1, 3], buff: { id: 'helpfulAdvice', name: 'Helpful Advice', turns: 3, stats: { skl: 5, lck: 5 } } }, { cooldown: 1 }),
  q('rupeeRecovery', 'Rupee Recovery', 8, 'Sweep the field for Rupees the fallen dropped: ₹15 for each foe defeated so far (up to ₹200; won after the battle). Once per battle.', PK, { oncePerBattle: true }),
  p('goldenHealing', 'Golden Healing', 0, '₹100. An ally within 3 (or Pinkle) recovers 40% of their max HP.', PK, { target: 'ally', range: [0, 3], heal: { pct: 0.4 } }, { cooldown: 1 }),
  q('emergencyFunds', 'Emergency Funds', 15, 'Pinkle finds a few Rupees in her boot: ₹150 (won after the battle). Once per battle.', PK, { oncePerBattle: true }),
  // ── Kakashi (Restuff is shared with nobody: the OoT scarecrows' costs less) ──
  p('strawStrike', 'Straw Strike', 0, 'A swat at an adjacent foe (STR + 3).', [...KK, ...PI], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3 } }, sta(3)),
  q('playDead', 'Play Dead', 0, 'Flop over: Veiled for 2 turns (enemies ignore him).', KK, { ...sta(5), cooldown: 3 }),
  q('scarecrowStance', 'Scarecrow Stance', 0, 'Arms out, perfectly still: ordinary beasts and fliers within 2 (not bosses) are Feared for 2 turns.', KK, { ...sta(6), cooldown: 3 }),
  p('strawScatter', 'Straw Scatter', 0, 'A cloud of straw: foes within 2 are Blinded for 2 turns.', KK, { target: 'foes', radius: 2, status: { kind: 'blind', turns: 2 } }, { ...sta(8), cooldown: 3 }),
  q('restuff', 'Restuff', 0, 'Stuff in fresh straw: recovers 30% of max HP.', KK, { ...sta(10), cooldown: 2 }),
  // ── Buriki ──
  p('mechanicalPunch', 'Mechanical Punch', 0, 'A heavy iron blow on an adjacent foe (weapon + STR + 4).', BR,
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 4, weapon: true } }, { ...sta(4), cooldown: 1 }),
  q('ironGuard', 'Iron Guard', 0, 'Brace: her DEF is doubled until her next turn.', BR, { ...sta(5), cooldown: 2 }),
  p('mechanicalCharge', 'Mechanical Charge', 0, 'Ram an adjacent foe (STR + 6) and shove it back 2 spaces.', BR,
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 6 }, push: 2 }, { ...sta(8), cooldown: 2 }),
  p('emergencyRepair', 'Emergency Repair', 0, 'Tighten the rivets: recovers 25% of max HP.', BR, { target: 'self', heal: { pct: 0.25 } }, { ...sta(10), cooldown: 2 }),
  p('overclock', 'Overclock', 0, '+6 STR and SPD for 3 turns.', BR, { target: 'self', buff: { id: 'overclock', name: 'Overclock', turns: 3, stats: { str: 6, spd: 6 } } }, { ...sta(12), cooldown: 4 }),
  // ── Lion ──
  p('clawSwipe', 'Claw Swipe', 0, 'A raking swipe at an adjacent foe (weapon + STR + 2).', LN,
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 2, weapon: true } }, { ...sta(4), cooldown: 1 }),
  q('pounce', 'Pounce', 0, 'Leap at a foe 2–4 away: land beside it and strike (STR + 6).', LN, { ...sta(6), cooldown: 2 }),
  q('frightenedRetreat', 'Frightened Retreat', 0, 'Run! Retreat to an open space within 3. Doesn\'t use his action.', LN, { ...sta(4), cooldown: 2, freeAction: true }),
  q('courageousRoar', 'Courageous Roar', 0, 'A great roar: allies within 3 lose Fear; ordinary foes within 2 are Feared for 1 turn.', LN, { ...sta(8), cooldown: 3 }),
  q('kingOfBeasts', 'King of Beasts', 0, 'Spend every Courage charge on one blow at an adjacent foe: weapon + STR + 6, +8 per charge. Needs at least one charge.', LN, { ...sta(15), cooldown: 2 }),
  // ── Barkle ──
  p('tgBite', 'Bite', 0, 'A nip at an adjacent foe (STR + 3).', BK, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3 } }, sta(3)),
  q('tgDig', 'Dig', 0, 'Dig where he stands with his nose to the ground: twice the chance of turning something up.', BK, { ...sta(4), cooldown: 1 }),
  q('trackingScent', 'Tracking Scent', 0, 'Follow a foe\'s scent within 6: it is revealed and can\'t hide for 3 turns.', BK, { ...sta(5), cooldown: 2 }),
  q('tgFetch', 'Fetch', 0, 'Fetch a weapon lying unclaimed on the field within 4 (won after the battle).', BK, { ...sta(4), cooldown: 1 }),
  q('protectiveBark', 'Protective Bark', 0, 'Bark! Foes within 2 get −10 Hit and allies within 2 +10 Avoid, for 2 turns.', BK, { ...sta(6), cooldown: 3 }),
  // ── Ankle ──
  p('hammerStrike', 'Hammer Strike', 0, 'A swing at an adjacent foe (weapon + STR + 2).', AN, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 2, weapon: true } }, sta(4)),
  q('maintenance', 'Maintenance', 0, 'Repair an adjacent mechanical ally (or himself, if he were one): +30% HP. Also restores 5 uses to its most worn weapon.', AN, { ...sta(6), cooldown: 1 }),
  q('helpingHand', 'Helping Hand', 0, 'An adjacent ally recovers 15 STA.', AN, { ...sta(5), cooldown: 1 }),
  q('emergencyConstruction', 'Emergency Construction', 0, 'Throw up a wooden barricade on an open space within 2 (a wall for 3 turns).', AN, { ...sta(10), cooldown: 3 }),
  p('brotherlyEncouragement', 'Brotherly Encouragement', 0, 'You and allies within 2 get +3 DEF and LCK for 3 turns.', AN,
    { target: 'allies', radius: 2, buff: { id: 'brotherlyEncouragement', name: 'Brotherly Encouragement', turns: 3, stats: { def: 3, lck: 3 } } }, { ...sta(8), cooldown: 3 }),
  // ── Knuckle ──
  p('explorersStrike', "Explorer's Strike", 0, 'A quick blow at an adjacent foe (STR + 4).', KN, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 4 } }, sta(4)),
  q('treasureSearch', 'Treasure Search', 0, 'Search nearby: hidden foes and traps within 4 are revealed, and there is a chance of a few Rupees.', KN, { ...sta(5), cooldown: 2 }),
  q('islandNavigation', 'Island Navigation', 0, 'He knows the way: +2 MOV for 2 turns (difficult ground slows him less).', KN, { ...sta(6), cooldown: 3 }),
  q('hiddenShortcut', 'Hidden Shortcut', 0, 'Take a shortcut through the obstacles to an open space 2–4 away.', KN, { ...sta(8), cooldown: 2 }),
  q('buriedFortune', 'Buried Fortune', 0, 'Dig up a random treasure (won after the battle). Once per battle.', KN, { ...sta(10), oncePerBattle: true }),
  // ── David Jr. ──
  p('laborersStrike', "Laborer's Strike", 0, 'A grudging swing at an adjacent foe (STR + 3).', DJ, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3 } }, sta(3)),
  q('reluctantAssistance', 'Reluctant Assistance', 0, '"Fine." An adjacent ally recovers 10 STA.', DJ, { ...sta(4), cooldown: 1 }),
  q('desperateEscape', 'Desperate Escape', 0, 'Flee to an open space within 4. Doesn\'t use his action.', DJ, { ...sta(5), cooldown: 2, freeAction: true }),
  p('heavyLifting', 'Heavy Lifting', 0, 'Heave an adjacent foe (or obstacle in the way) 2 spaces back.', DJ, { target: 'foe', range: [1, 1], push: 2 }, { ...sta(6), cooldown: 2 }),
  q('overworked', 'Overworked', 0, 'Work through the pain: his next non-combat ability this turn doesn\'t use his action. Doesn\'t use his action.', DJ, { ...sta(10), cooldown: 3, freeAction: true }),
  // ── Tingle's learnable abilities (taught by the Tingle encounters: engine/tingleRun.ts) ──
  q('rupeeNegotiation', 'Rupee Negotiation', 0, 'Offer an adjacent weakened foe (below 30% HP; not a boss, commander or deity) Rupees to switch sides: ₹(50 + 20 × its level), 60% + LCK. It fights for you, and joins after a victory if there is room.', [], { ...sta(5), cooldown: 2 }),
  q('bodyguardContract', 'Bodyguard Contract', 0, '₹300. Hire a Hyrule Soldier (or Knight) who fights beside him for 3 turns.', [], { cooldown: 4 }),
  q('balloonBump', 'Balloon Bump', 0, 'Bump an adjacent flier 2 spaces back (STR + 2).', [], { ...sta(4), cooldown: 1 }),
  q('balloonEscape', 'Balloon Escape', 0, 'Float away to an open space within 5. Doesn\'t use his action.', [], { ...sta(6), cooldown: 2, freeAction: true }),
  q('loveAdvice', 'Love Advice', 5, 'Allies within 3 gain 50% more support for 3 turns.', [], { cooldown: 3 }),
  p('koolooLimpahCall', 'Kooloo-Limpah!', 10, 'The magic words: you and allies within 3 get +5 LCK for 3 turns.', [],
    { target: 'allies', radius: 3, buff: { id: 'koolooLimpahCall', name: 'Kooloo-Limpah!', turns: 3, stats: { lck: 5 } } }, { cooldown: 3 }),
  q('koolooLimpahQuartet', 'Kooloo-Limpah Quartet', 15, 'Tingle Island Crew only (all four deployed): every ally within 3 gets +10 LCK and +20 Avoid for 3 turns. Once per battle.',
    ['tingle', 'ankle', 'knuckle', 'davidJr'], { oncePerBattle: true }),
  // ── Pierre ──
  q('scarecrowsSong', "Scarecrow's Song", 5, 'Played on an instrument: Pierre (deployed and standing) pops up on a free space within 6 of the performer. Once per turn across the army.', [], { kind: 'song' }),
  q('popUp', 'Pop-Up', 0, 'Burrow, and pop up on an open space within 4.', PI, { ...sta(5), cooldown: 1 }),
  q('grapplingAssistance', 'Grappling Assistance', 0, 'Hook an ally 2–6 away and pull them next to Pierre (it doesn\'t use their action).', PI, { ...sta(4), cooldown: 1 }),
  q('scarecrowDance', 'Scarecrow Dance', 0, 'A jaunty dance: you and allies within 2 get +4 SPD and +15 Avoid for 2 turns.', PI, { ...sta(6), cooldown: 3 }),
  q('danceTheNightAway', 'Dance the Night Away', 12, 'Allies within 4 have their cooldowns cut by 1 and their harmful statuses shortened by 1 turn (the battle clock doesn\'t move).', PI, { cooldown: 3 }),
  q('restuffOoT', 'Restuff', 0, 'Stuff in fresh straw: recovers 30% of max HP.', [...PI, ...BO], { ...sta(8), cooldown: 2 }),
  // ── Bonooru ──
  p('strawSwing', 'Straw Swing', 0, 'A swing at an adjacent foe (STR + 3).', BO, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3 } }, sta(3)),
  q('memorizeMelody', 'Memorize Melody', 8, 'Memorize the last song an ally within 4 played this battle (not an ultimate or a copy; songs aimed at a unit or space can\'t be held). One at a time.', BO),
  q('repeatMelody', 'Repeat Melody', 0, 'Play the memorized song at 75% strength (it costs what the song costs).', BO),
  p('musicalInstruction', 'Musical Instruction', 6, 'An ally within 3 gets +5 MAG and SKL for 3 turns.', BO,
    { target: 'ally', range: [1, 3], buff: { id: 'musicalInstruction', name: 'Musical Instruction', turns: 3, stats: { mag: 5, skl: 5 } } }, { cooldown: 2 }),
  q('familiarTune', 'Familiar Tune', 5, 'An ally within 4 (or Bonooru) is freed of Confusion, Fear and Silence.', BO, { cooldown: 1 }),
  q('scarecrowChorus', 'Scarecrow Chorus', 12, 'Positive effects on you and allies within 3 last 2 more turns.', BO, { cooldown: 4 }),
];

// Every effect lives in engine/tingle.ts.
export const SKILLS: SkillDef[] = [
  k('rupeeDrivenExistence', 'Rupee-Driven Existence', 'Pays Rupees instead of MP (₹10 per MP: at the start of his turn, if his MP is below half, the treasury tops it up). +1 MAG and RES per ₹1,000 in the treasury (up to +15). While he is deployed, foes give 50% more Rupees. Immune to theft.'),
  k('rupeeAdvisor', 'Rupee Advisor', 'While she is deployed, battles yield 25% more Rupees; while she is in the army, merchants and repairs are 15% cheaper.'),
  k('treasureSniffer', 'Treasure Sniffer', 'Finds hidden foes within 2 and buried treasure within 4 (digging turns up more); treasure chests offer one more reward while he is in the army.'),
  k('stuffedWithStraw', 'Stuffed with Straw', 'Immune to Bleed and Poison. Takes 50% more from fire; physical projectiles deal 30% less.'),
  k('mechanicalBody', 'Mechanical Body', 'Immune to Poison, Bleed, Sleep and Malice. Takes 20% less physical damage. Repaired (Tin Scrap, Maintenance) rather than healed.'),
  k('courageWithin', 'Courage Within', 'Each foe he defeats gives a Courage charge: +2 STR and SPD each, up to 5 a battle. King of Beasts spends them.'),
  k('hardworkingBrother', 'Hardworking Brother', 'Adjacent allies regain 5 STA at the start of each turn. His repairs and construction are 30% better.'),
  k('islandExplorer', 'Island Explorer', 'Finds hidden foes and traps within 3. Treasure chests offer one more reward while he is in the army (once, with Barkle).'),
  k('unwillingEmployee', 'Unwilling Employee', '+5 SPD and LCK below half HP. Non-combat abilities cost him 25% less STA.'),
  k('wanderingScarecrowSkill', 'Wandering Scarecrow', 'Any hookshot can latch onto him. Immune to Poison, Bleed and Sleep; takes 50% more from fire. Answers the Scarecrow\'s Song.'),
  k('unforgettableMelody', 'Unforgettable Melody', 'Allied songs played within 4 of him cost 20% less MP; music buffs on him last 2 turns longer. Immune to Poison, Bleed and Sleep; takes 50% more from fire.'),
];
