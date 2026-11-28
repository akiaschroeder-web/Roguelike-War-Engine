import type { AbilityDef, SkillDef, WildAbilitySpec } from '../../engine/types';

type X = Partial<AbilityDef>;
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });
/** A personal ability with a data-driven effect (engine/wild.ts castWild). */
const p = (id: string, name: string, mp: number, desc: string, templates: string[], wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, wild, grantedBy: { templates }, ...extra });
/** A personal ability with a special effect (engine/gods.ts castGods). */
const q = (id: string, name: string, mp: number, desc: string, templates: string[], extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, grantedBy: { templates }, ...extra });
/** A deity's ultimate (engine/divine.ts): once per battle, never refreshed. */
const ult = (id: string, name: string, mp: number, sta: number, desc: string, templates: string[]): AbilityDef =>
  q(id, name, mp, `${desc} Ultimate: once per battle${sta ? `; also costs ${sta} STA` : ''}.`, templates, { ultimate: true, oncePerBattle: true, ...(sta ? { extraSta: sta } : {}) });
const sta = (n: number): X => ({ sta: n, mp: 0 });
const k = (id: string, name: string, desc: string): SkillDef => ({ id, name, desc, implemented: true });

/** How each special ability is aimed. `essence`: its cost in Essence instead of MP (the Horned Demon). */
export interface GdAim { target: 'self' | 'foe' | 'ally' | 'any' | 'tile'; range?: [number, number]; radius?: number; open?: boolean; essence?: number }
export const GODS_AIM: Record<string, GdAim> = {
  // Din
  shatterEarth: { target: 'tile', range: [1, 5] }, volcanicAscension: { target: 'tile', range: [1, 5], radius: 1 }, creationOfTheRedEarth: { target: 'tile', range: [1, 6], radius: 3 },
  continentalShift: { target: 'tile', range: [1, 6], radius: 1 },
  // Nayru
  divineJudgment: { target: 'foe', range: [1, 7] }, nayrusSanctuary: { target: 'tile', range: [0, 6], radius: 2 }, lawOfSilence: { target: 'tile', range: [1, 7], radius: 2 },
  lawOfGravity: { target: 'tile', range: [1, 7], radius: 2 }, lawOfEquality: { target: 'tile', range: [1, 7], radius: 2 }, divineKnowledge: { target: 'self' }, lawsOfTheHeavens: { target: 'self' },
  // Farore
  creationOfLife: { target: 'self' }, naturesEmbrace: { target: 'tile', range: [1, 6], radius: 2 }, divineRenewal: { target: 'self', radius: 3 }, rebirthFarore: { target: 'self' },
  creationOfLifeUltimate: { target: 'self' }, arcaneReflection: { target: 'self' }, sacredReflection: { target: 'self' },
  // Goddess of Time
  songOfAcceleratedTime: { target: 'ally', range: [1, 4] }, songOfInvertedTime: { target: 'tile', range: [1, 6], radius: 2 }, temporalStasis: { target: 'any', range: [1, 5] },
  rewindTime: { target: 'ally', range: [0, 5] }, prematureDecay: { target: 'tile', range: [1, 5] }, temporalDisplacement: { target: 'foe', range: [1, 6] }, futureSight: { target: 'self' },
  ageManipulation: { target: 'ally', range: [0, 3] }, dawnOfTheFirstDay: { target: 'self' },
  // Horned Demon
  essenceExtraction: { target: 'foe', range: [1, 5] }, exchangeOfLife: { target: 'ally', range: [0, 3], essence: 5 }, exchangeOfEndurance: { target: 'ally', range: [0, 3], essence: 5 },
  forbiddenWisdom: { target: 'ally', range: [0, 3], essence: 5 }, strengthForSpeed: { target: 'ally', range: [0, 3], essence: 8 }, stolenPotential: { target: 'foe', range: [1, 5] },
  darkRestoration: { target: 'ally', range: [0, 4], essence: 15 }, soulMortgage: { target: 'ally', range: [0, 4] }, forbiddenResurrection: { target: 'self', essence: 30 },
  everythingHasAPrice: { target: 'ally', range: [0, 3], essence: 50 },
  // Goddess of the Sand
  spiritGuardian: { target: 'self' }, colossalStrike: { target: 'self', radius: 2 }, trialOfSpirit: { target: 'self', radius: 3 }, wrathOfTheDesertColossus: { target: 'self' },
  // The Golden Goddesses' combined ability
  genesis: { target: 'self' },
};
/** Temporal abilities (the Staff of Eternal Time, Beyond Eternity). */
export const TEMPORAL = ['temporalStrike', 'songOfAcceleratedTime', 'songOfInvertedTime', 'temporalStasis', 'rewindTime', 'prematureDecay', 'temporalDisplacement', 'futureSight', 'ageManipulation', 'dawnOfTheFirstDay'];

const DIN = ['goddessDin'], NAYRU = ['goddessNayru'], FARORE = ['goddessFarore'], TIME = ['goddessOfTime'], HORNED = ['hornedDemon'], SAND = ['gerudoGoddess'];

export const ABILITIES: AbilityDef[] = [
  // ── Din ──
  p('divineFist', 'Divine Fist', 0, 'A blow of pure power at a foe 1–2 away (weapon + STR + 10), ignoring half its DEF.', DIN,
    { target: 'foe', range: [1, 2], dmg: { stat: 'str', base: 10, weapon: true, pierce: 0.5 } }, { ...sta(8), cooldown: 1 }),
  p('dinsInferno', "Din's Inferno", 20, 'Sacred fire over a 5×5 area within 5 (STR + 10 fire vs RES); the ground burns for 2 turns.', DIN,
    { target: 'tile', range: [1, 5], radius: 2, dmg: { stat: 'str', base: 10, vs: 'res', element: 'fire', sacred: true }, terrain: 'flames', terrainTurns: 2, tags: ['fire', 'sacred'] }, { cooldown: 2 }),
  q('continentalShift', 'Continental Shift', 25, 'Raise the earth in a 3×3 within 6: open ground becomes mountains (and mountains sink to plains) for 4 turns.', DIN, { cooldown: 3 }),
  p('moltenCreation', 'Molten Creation', 20, 'A 3×3 within 5 turns to lava for 3 turns.', DIN, { target: 'tile', range: [1, 5], radius: 1, terrain: 'lava', terrainTurns: 3, tags: ['fire'] }, { cooldown: 3 }),
  p('blessingOfPower', 'Blessing of Power', 15, 'An ally within 4 (or Din) gets +10 STR and +5 DEF for 4 turns.', DIN,
    { target: 'ally', range: [0, 4], buff: { id: 'blessingOfPower', name: 'Blessing of Power', turns: 4, stats: { str: 10, def: 5 } }, tags: ['sacred'] }, { cooldown: 2 }),
  q('shatterEarth', 'Shatter Earth', 0, 'Rupture the ground in a straight line up to 5 spaces: foes on it take STR + 15 (vs DEF), and walls and cracked rock on it are destroyed.', DIN, { ...sta(20), cooldown: 3 }),
  q('volcanicAscension', 'Volcanic Ascension', 30, 'Raise a volcano within 5: its 3×3 turns to lava, and for 3 turns it erupts at the start of each of your turns (foes within 2 of it take STR ÷ 2 + 10 fire).', DIN, { cooldown: 5 }),
  p('unbreakableMight', 'Unbreakable Might', 25, 'For 3 turns her DEF is doubled and physical statuses (Stun, Root, Bleed, Weaken) can\'t touch her.', DIN,
    { target: 'self', buff: { id: 'godsUnbreakable', name: 'Unbreakable Might', turns: 3 } }, { cooldown: 5 }),
  ult('creationOfTheRedEarth', 'Creation of the Red Earth', 65, 30, 'Reshape a 7×7 area within 6: foes in it take 300% STR (ignoring 30% DEF), ordinary walls and structures are destroyed, mountains rise at its corners and lava in its open ground; allies in it get +10 STR and DEF for 3 turns.', DIN),
  // ── Nayru ──
  q('divineJudgment', 'Divine Judgment', 10, 'Judgment on a foe within 7 (MAG + 12 light vs RES) that ignores and breaks magical barriers.', NAYRU, { cooldown: 1 }),
  q('nayrusSanctuary', "Nayru's Sanctuary", 20, 'A 5×5 sanctuary within 6: allies in it take 50% less damage for 2 turns.', NAYRU, { cooldown: 3 }),
  q('lawOfSilence', 'Law of Silence', 25, 'No magic in a 5×5 within 7: foes in it are Silenced for 2 turns.', NAYRU, { cooldown: 4 }),
  q('lawOfGravity', 'Law of Gravity', 20, 'Ground every flier in a 5×5 within 7 for 2 turns (they move on foot and lose flying\'s ease).', NAYRU, { cooldown: 3 }),
  p('blessingOfWisdom', 'Blessing of Wisdom', 15, 'An ally within 4 (or Nayru) gets +10 MAG, +5 RES and +5 SKL for 4 turns.', NAYRU,
    { target: 'ally', range: [0, 4], buff: { id: 'blessingOfWisdom', name: 'Blessing of Wisdom', turns: 4, stats: { mag: 10, res: 5, skl: 5 } }, tags: ['sacred'] }, { cooldown: 2 }),
  q('arcaneReflection', 'Arcane Reflection', 20, 'The next 3 spells and magic attacks aimed at her (within 5 turns) are reflected back at their caster.', NAYRU, { cooldown: 4 }),
  q('lawOfEquality', 'Law of Equality', 30, 'In a 5×5 within 7, foes lose every stat bonus, beneficial status and barrier, and transformed foes return to their true form.', NAYRU, { cooldown: 4 }),
  q('divineKnowledge', 'Divine Knowledge', 10, 'Every hidden enemy and trap on the field is revealed, and every foe is Exposed for 2 turns (−3 DEF and RES: their weaknesses laid bare).', NAYRU, { cooldown: 3 }),
  ult('lawsOfTheHeavens', 'Laws of the Heavens', 80, 0, 'Three laws bind the whole battlefield for 3 turns: Protection (allies take 50% less damage), Accuracy (allied attacks can\'t miss) and Stillness (foes −3 MOV).', NAYRU),
  // ── Farore ──
  p('divineGale', 'Divine Gale', 10, 'A sacred wind at a foe within 6 (MAG + 6 vs RES) that blows it back 2 spaces.', FARORE,
    { target: 'foe', range: [1, 6], dmg: { stat: 'mag', base: 6, vs: 'res' }, push: 2, tags: ['wind', 'sacred'] }),
  p('breathOfLife', 'Breath of Life', 15, 'An ally within 4 (or Farore) recovers 50% of their max HP.', FARORE, { target: 'ally', range: [0, 4], heal: { pct: 0.5 }, tags: ['sacred'] }, { cooldown: 1 }),
  p('flourishingEarth', 'Flourishing Earth', 20, 'A 5×5 within 6 bursts into a Sacred Grove for 4 turns (living allies there heal 10% a turn and get +15 Avoid).', FARORE,
    { target: 'tile', range: [1, 6], radius: 2, terrain: 'sacredGrove', terrainTurns: 4, tags: ['sacred'] }, { cooldown: 3 }),
  p('blessingOfCourage', 'Blessing of Courage', 15, 'An ally within 4 (or Farore) gets +10 SPD, +5 LCK and +2 MOV for 4 turns.', FARORE,
    { target: 'ally', range: [0, 4], buff: { id: 'blessingOfCourage', name: 'Blessing of Courage', turns: 4, stats: { spd: 10, lck: 5, mov: 2 } }, tags: ['sacred'] }, { cooldown: 2 }),
  q('creationOfLife', 'Creation of Life', 25, 'Create a living (non-undead) creature next to her — a Wolfos, Lizalfos, Moblin, Deku Baba, Peahat or the like — that fights for 3 turns.', FARORE, { cooldown: 4 }),
  q('naturesEmbrace', "Nature's Embrace", 20, 'Roots burst up in a 5×5 within 6: foes there are Rooted for 2 turns and allies there Regenerate for 2 turns.', FARORE, { cooldown: 3 }),
  p('wingsOfCourage', 'Wings of Courage', 15, 'An ally within 4 (or Farore) flies for 3 turns.', FARORE,
    { target: 'ally', range: [0, 4], buff: { id: 'wing', name: 'Wings of Courage', turns: 3 }, tags: ['sacred', 'wind'] }, { cooldown: 3 }),
  q('divineRenewal', 'Divine Renewal', 30, 'Allies within 3 (and Farore) are cleansed of every harmful status and recover 30% HP, STA and MP.', FARORE, { cooldown: 4 }),
  q('rebirthFarore', 'Rebirth', 45, 'An ally who fell this battle returns next to Farore at 50% HP. Once per battle. (A fallen commander has already ended the battle.)', FARORE, { oncePerBattle: true }),
  ult('creationOfLifeUltimate', 'Creation of Life (Ultimate)', 85, 0, 'Every living ally recovers to full HP and +50% STA and MP, and is cleansed; up to 3 fallen non-commander allies return; Sacred Groves spring up across the field; allies are immune to fear for the rest of the battle.', FARORE),
  // ── Goddess of Time ──
  p('temporalStrike', 'Temporal Strike', 8, 'Time bends around a foe within 6 (MAG + 6 vs RES): −5 SPD for 2 turns.', TIME,
    { target: 'foe', range: [1, 6], dmg: { stat: 'mag', base: 6, vs: 'res' }, buff: { id: 'temporalSlow', name: 'Temporal Slow', turns: 2, stats: { spd: -5 } } }),
  q('songOfAcceleratedTime', 'Song of Accelerated Time', 15, 'An ally within 4 who has already moved or acted gets another move and main action (not another deity, and never a second ultimate).', TIME, { cooldown: 3 }),
  q('songOfInvertedTime', 'Song of Inverted Time', 20, 'Time slows in a 5×5 within 6: foes there have their MOV halved for 3 turns.', TIME, { cooldown: 3 }),
  q('temporalStasis', 'Temporal Stasis', 20, 'A unit within 5 (foe or ally) is frozen in time for 1 turn: it can\'t act, and nothing can damage it.', TIME, { cooldown: 3 }),
  q('rewindTime', 'Rewind', 25, 'An ally within 5 (or her) returns to where they stood a turn ago, with the HP, STA and MP they had then.', TIME, { cooldown: 3 }),
  q('prematureDecay', 'Premature Decay', 20, 'A wall, cracked wall, ice block or other ordinary structure within 5 ages to dust (75% of its durability: ordinary structures crumble).', TIME, { cooldown: 2 }),
  q('temporalDisplacement', 'Temporal Displacement', 15, 'A foe within 6 is sent back to a space it stood on a turn ago.', TIME, { cooldown: 2 }),
  q('futureSight', 'Future Sight', 10, 'Every hidden foe and trap is revealed, and her allies, warned of what is coming, get +15 Avoid until her next turn.', TIME, { cooldown: 3 }),
  q('ageManipulation', 'Age Manipulation', 30, 'An ally within 3 becomes their younger or older self for the rest of the battle (Link and Young Link; Termina Link\'s forms return to him).', TIME, { cooldown: 4 }),
  ult('dawnOfTheFirstDay', 'Dawn of the First Day', 90, 0, 'Rewind the whole battle to the start of the previous allied phase: positions, HP/STA/MP, the fallen, terrain, statuses and cooldowns. Only the ultimate\'s own use and cost remain.', TIME),
  // ── Horned Demon ──
  q('essenceExtraction', 'Essence Extraction', 10, 'Drain a foe within 5 (MAG + 6 dark vs RES); a third of the damage becomes Essence.', HORNED, { cooldown: 1 }),
  q('exchangeOfLife', 'Exchange of Life', 0, '5 Essence. Permanently trade 5 of an ally\'s max STA for 5 max HP (never below the minimum).', HORNED),
  q('exchangeOfEndurance', 'Exchange of Endurance', 0, '5 Essence. Permanently trade 5 of an ally\'s max HP for 5 max STA.', HORNED),
  q('forbiddenWisdom', 'Forbidden Wisdom', 0, '5 Essence. Permanently trade 5 of an ally\'s max HP for 5 max MP.', HORNED),
  q('strengthForSpeed', 'Strength for Speed', 0, '8 Essence. Swap an ally\'s STR and SPD for 3 turns.', HORNED, { cooldown: 2 }),
  q('stolenPotential', 'Stolen Potential', 15, 'Steal a quarter of a foe\'s highest combat stat for 3 turns (it loses it, the Horned Demon gains it).', HORNED, { cooldown: 3 }),
  q('darkRestoration', 'Dark Restoration', 0, '15 Essence. An ally within 4 recovers 40% HP, STA and MP.', HORNED, { cooldown: 2 }),
  q('soulMortgage', 'Soul Mortgage', 10, 'An ally within 4 gets +8 to every combat stat for 3 turns; then the debt comes due: Weakened and Exposed for 2 turns.', HORNED, { cooldown: 3 }),
  q('forbiddenResurrection', 'Forbidden Resurrection', 0, '30 Essence. A non-commander ally who fell this battle returns next to him at 50% HP — and loses 10% of their max HP for the rest of the run.', HORNED, { oncePerBattle: true }),
  q('everythingHasAPrice', 'Everything Has a Price', 0, '50 Essence. Ultimate: once per battle. Permanently move up to 30 points of an ally\'s STR, MAG, SKL, SPD, DEF, RES and LCK from their weakest stats into their strongest (the total stays the same; no stat below 1 or above 99).', HORNED,
    { ultimate: true, oncePerBattle: true }),
  // ── Goddess of the Sand ──
  p('sacredScimitar', 'Sacred Scimitar', 0, 'A sweeping cut at every adjacent foe (weapon + STR + 6).', SAND, { target: 'foes', radius: 1, dmg: { stat: 'str', base: 6, weapon: true } }, { ...sta(8), cooldown: 1 }),
  p('desertJudgment', 'Desert Judgment', 15, 'Lightning on a foe within 5 and the spaces around it (MAG + 8 lightning vs RES); struck ground becomes Sacred Sand.', SAND,
    { target: 'foe', range: [1, 5], radius: 1, dmg: { stat: 'mag', base: 8, vs: 'res', element: 'lightning' }, tags: ['lightning'] }, { cooldown: 2 }),
  p('divineSandstorm', 'Divine Sandstorm', 20, 'A great sandstorm: foes within 3 are Blinded (−30 Hit) for 2 turns.', SAND, { target: 'foes', radius: 3, status: { kind: 'blind', turns: 2 } }, { cooldown: 3 }),
  q('spiritGuardian', 'Spirit Guardian', 20, 'Summon a spirit Iron Knuckle next to her for 3 turns.', SAND, { cooldown: 4 }),
  p('blessingOfTheGerudo', 'Blessing of the Gerudo', 15, 'An ally within 4 (or her) gets +6 STR, MAG and SPD for 4 turns.', SAND,
    { target: 'ally', range: [0, 4], buff: { id: 'blessingOfTheGerudo', name: 'Blessing of the Gerudo', turns: 4, stats: { str: 6, mag: 6, spd: 6 } } }, { cooldown: 2 }),
  q('sacredReflection', 'Sacred Reflection', 15, 'The next 2 light or magic projectiles aimed at her (within 4 turns) are reflected back at their source.', SAND, { cooldown: 4 }),
  p('sandsOfProtection', 'Sands of Protection', 20, 'A wall of sand around her and allies within 2: a barrier that absorbs 15 damage.', SAND, { target: 'allies', radius: 2, shield: 15 }, { cooldown: 3 }),
  q('colossalStrike', 'Colossal Strike', 0, 'A colossal sweep at every foe within 2 (weapon + STR + 12), smashing walls, cracked rock and other ordinary structures in reach.', SAND, { ...sta(15), cooldown: 3 }),
  q('trialOfSpirit', 'Trial of Spirit', 25, 'Foes within 3 lose every stat bonus, beneficial status and barrier, and are Exposed for 2 turns.', SAND, { cooldown: 4 }),
  ult('wrathOfTheDesertColossus', 'Wrath of the Desert Colossus', 60, 25, 'Become the Colossus (size 5) for 3 turns: +15 STR and MAG, +10 DEF and RES; her attacks also hit foes around the target, her lightning reaches twice as far, a sandstorm across the field strikes every foe each turn, and allied Gerudo are immune to harmful statuses. Needs room to grow.', SAND),
  // ── The Golden Goddesses (group support) ──
  q('genesis', 'Genesis', 50, 'The Golden Goddesses together (all three within 5 of each other, The Golden Goddesses active; 50 MP from each): every ally is fully restored, fallen non-commander allies return, harmful ground is cleared, every foe takes massive divine damage, and the survivors get +5 to every core stat for the rest of the battle. Once per battle.',
    ['goddessDin', 'goddessNayru', 'goddessFarore'], { oncePerBattle: true }),
];

/** Abilities the deities aim on their own when they fight against you (divine trials). */
export const GODS_ENEMY_CASTS = ['creationOfTheRedEarth', 'unbreakableMight', 'lawOfSilence', 'nayrusSanctuary', 'divineRenewal', 'naturesEmbrace', 'temporalStasis', 'songOfInvertedTime',
  'stolenPotential', 'essenceExtraction', 'divineSandstorm', 'desertJudgment', 'trialOfSpirit', 'divineJudgment', 'temporalStrike', 'divineGale', 'dinsInferno'];

// Every effect lives in engine/gods.ts (the divine rules shared with later packs in engine/divine.ts).
export const SKILLS: SkillDef[] = [
  k('armsOfCreation', 'Arms of Creation', 'Physical damage +35%, and her physical attacks ignore 30% DEF. Immune to fire, lava and forced displacement. Allies within 4 get +5 STR. Destroying a structure restores 10 STA.'),
  k('lawOfCreation', 'Law of Creation', 'Her magic ignores 35% RES and her MP costs are 25% lower. Immune to Silence, Confusion and possession. Allies within 4 get +5 MAG and RES; enemy magic within 4 of her costs 25% more MP.'),
  k('breathOfCreation', 'Breath of Creation', 'Allies within 2 recover 10% max HP each turn; allies within 4 get +5 SPD and LCK. Immune to Poison, Fear and Bleeding. Her summons have 30% more HP. Once per battle, an ally within 3 who would fall is left at 1 HP instead.'),
  k('beyondTheFlowOfTime', 'Beyond the Flow of Time', 'Immune to Stun, Sleep, Freeze, slowing and temporal effects. Moves through occupied spaces (she can\'t stop on one). Allies within 4 get +3 SPD, and their cooldowns recover a turn faster. Keeps a history of where everyone stood (Rewind, Temporal Displacement).'),
  k('bargainOfEssence', 'Bargain of Essence', 'Gathers Essence (kept for the whole run): 3 whenever a unit falls within 4, a fifth of the Horned Scepter\'s damage. Immune to Curses and soul drain. Foes within 3 have −3 LCK.'),
  k('motherOfTheDesert', 'Mother of the Desert', 'Immune to lightning, sandstorms (Blind), heat (fire) and quicksand. Allied Gerudo within 5 get +5 STR, MAG, SPD and RES; other allies within 3 get +3 DEF and RES. Her lightning makes Sacred Sand (foes there have −2 MOV and −15 Hit).'),
];
