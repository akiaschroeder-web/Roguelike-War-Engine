import type { AbilityDef, SkillDef, WildAbilitySpec } from '../../engine/types';
import type { CdAim } from '../cdi/abilities';

type X = Partial<AbilityDef>;
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });
/** A personal ability with a data-driven effect (engine/wild.ts castWild). */
const p = (id: string, name: string, mp: number, desc: string, templates: string[], wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, wild, grantedBy: templates.length ? { templates } : undefined, ...extra });
/** A personal ability with a special effect (engine/cdi.ts castCdi). */
const q = (id: string, name: string, mp: number, desc: string, templates: string[], extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, grantedBy: templates.length ? { templates } : undefined, ...extra });
const sta = (n: number): X => ({ sta: n, mp: 0 });
const k = (id: string, name: string, desc: string): SkillDef => ({ id, name, desc, implemented: true });

/** How each special ability is aimed (engine/cdi.ts). */
export const DIC_AIM: Record<string, CdAim> = {
  recklessChargeDiC: { target: 'tile', range: [1, 3], open: true }, heroicRescue: { target: 'ally', range: [1, 4] }, acrobaticStrike: { target: 'foe', range: [1, 1] },
  fairyDust: { target: 'ally', range: [0, 2] }, protectiveSpark: { target: 'ally', range: [0, 1] }, monsterSummoning: { target: 'self' }, evilJarRelease: { target: 'self' },
  sorcerersTeleport: { target: 'tile', range: [2, 5], open: true }, bardsMelody: { target: 'self' },
};
/** Sword projectiles (Classic Heroes, the DiC Link's command). */
export const DIC_SWORD_BEAMS = ['swordZap'];
/** Monster summoning (Evil Incarnate). */
export const DIC_SUMMONS = ['monsterSummoning', 'evilJarRelease'];
/** Fairy support abilities (Fairy Companions). */
export const DIC_FAIRY = ['fairyDust', 'fairyLift', 'protectiveSpark', 'fairyFlash', 'fairyDistraction'];
/** Music (Sing's Lute). */
export const DIC_MUSIC = ['bardsMelody', 'distractingPerformance', 'inspiringSong'];

const GANON = ['ganonDiC'];

export const ABILITIES: AbilityDef[] = [
  // ── Link ──
  p('swordZap', 'Sword Zap', 4, 'A bolt of magic from his sword at a foe 2–5 away (weapon + STR).', ['linkDiC'], { target: 'foe', range: [2, 5], dmg: { stat: 'str', base: 0, weapon: true } }, { cooldown: 1 }),
  q('recklessChargeDiC', 'Reckless Charge', 0, 'Charge up to 3 spaces and strike the weakest adjacent foe for 150% (weapon + STR); your DEF drops by 4 for 2 turns.', ['linkDiC'], { ...sta(6), cooldown: 2 }),
  p('shieldDeflection', 'Shield Deflection', 0, 'Raise the shield until your next turn: the next ranged attack on you is reflected back at half damage.', ['linkDiC'],
    { target: 'self', buff: { id: 'cdiDeflect', name: 'Shield Deflection', turns: 1 } }, { ...sta(4), cooldown: 2 }),
  q('heroicRescue', 'Heroic Rescue', 0, 'Dash next to an ally within 4 and cover them: the next attack on them is intercepted.', ['linkDiC'], { ...sta(8), cooldown: 3 }),
  // ── Zelda ──
  p('royalBowShot', 'Royal Bow Shot', 0, 'A careful shot at a foe 2–3 away (weapon + STR + 2, ignoring 20% of its DEF).', ['zeldaDiC'],
    { target: 'foe', range: [2, 3], dmg: { stat: 'str', base: 2, weapon: true, pierce: 0.2 } }, { ...sta(4), cooldown: 1 }),
  q('acrobaticStrike', 'Acrobatic Strike', 0, 'Leap over an adjacent foe to the space behind it, then strike it (STR + 6).', ['zeldaDiC'], { ...sta(6), cooldown: 2 }),
  p('royalCounter', 'Royal Counter', 0, 'A counter stance until your next turn: +3 DEF, and your counterattacks deal 50% more.', ['zeldaDiC'],
    { target: 'self', buff: { id: 'cdiRoyalCounter', name: 'Royal Counter', turns: 1, stats: { def: 3 } } }, { ...sta(5), cooldown: 2 }),
  p('wisdomsProtection', "Wisdom's Protection", 12, 'You and allies within 2 get a magical barrier that absorbs 8 damage.', ['zeldaDiC'], { target: 'allies', radius: 2, shield: 8, tags: ['sacred'] }, { cooldown: 3 }),
  p('royalRescue', 'Royal Rescue', 0, 'Free an ally within 2 (or yourself): every harmful status (stun, root, sleep, freeze…) is removed.', ['zeldaDiC'],
    { target: 'ally', range: [0, 2], cleanse: true }, { ...sta(8), cooldown: 3 }),
  // ── Spryte ──
  q('fairyDust', 'Fairy Dust', 5, 'An ally within 2 (or you) recovers half your MAG + 6 HP.', ['spryte'], { cooldown: 1 }),
  p('fairyFlash', 'Fairy Flash', 6, 'A flash of fairy light blinds an adjacent foe (Blind for 2 turns).', ['spryte'], { target: 'foe', range: [1, 1], status: { kind: 'blind', turns: 2 } }, { cooldown: 2 }),
  p('fairyLift', 'Fairy Lift', 8, 'Lift an adjacent ally across a small gap: +2 MOV this turn.', ['spryte'],
    { target: 'ally', range: [1, 1], buff: { id: 'fairyLift', name: 'Fairy Lift', turns: 1, stats: { mov: 2 } } }, { cooldown: 2 }),
  q('protectiveSpark', 'Protective Spark', 10, 'Your host (the unit sharing your space) or an adjacent ally is shielded: the next attack on them is negated.', ['spryte'], { cooldown: 3 }),
  p('fairyDistraction', 'Fairy Distraction', 4, 'Buzz around a foe within 3: −25 Hit until its next turn ends.', ['spryte'],
    { target: 'foe', range: [1, 3], buff: { id: 'cdiDistracted', name: 'Distracted', turns: 1 } }, { cooldown: 1 }),
  // ── Ganon ──
  p('darkZap', 'Dark Zap', 6, 'A zap of dark magic at a foe within 4 (MAG + 4 dark vs RES).', GANON, { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 4, vs: 'res', element: 'dark' } }),
  q('sorcerersTeleport', "Sorcerer's Teleport", 5, 'Vanish in a puff of smoke and reappear on an open space 2–5 away.', GANON, { cooldown: 2 }),
  q('monsterSummoning', 'Monster Summoning', 15, 'Summon an ordinary monster (a Moblin, Goriya, Stalfos or Octorok) next to you; it fights for you for 3 turns.', GANON, { cooldown: 3 }),
  q('evilJarRelease', 'Evil Jar Release', 12, 'Redeploy a monster stored in the Evil Jar next to you, at 50% HP.', GANON, { cooldown: 2, grantedBy: { templates: GANON, gear: ['evilJar'] } }),
  p('magicalImprisonment', 'Magical Imprisonment', 15, 'Trap a foe within 3 in a magic cage: Stunned for 2 turns.', GANON, { target: 'foe', range: [1, 3], status: { kind: 'stun', turns: 2 } }, { cooldown: 5 }),
  p('triforceOfPower', 'Triforce of Power', 25, 'The Triforce of Power: +8 STR, MAG, DEF and RES for 3 turns. Once per battle.', GANON,
    { target: 'self', buff: { id: 'triforceOfPowerDiC', name: 'Triforce of Power', turns: 3, stats: { str: 8, mag: 8, def: 8, res: 8 } } }, { oncePerBattle: true }),
  // ── Sing ──
  q('bardsMelody', "Bard's Melody", 5, 'A gentle melody: you and allies within 2 recover 10 STA.', ['sing'], { cooldown: 2 }),
  p('distractingPerformance', 'Distracting Performance', 6, 'A dazzling flourish: foes within 2 have −4 SKL for 2 turns.', ['sing'],
    { target: 'foes', radius: 2, buff: { id: 'distractingPerformance', name: 'Distracted by the music', turns: 2, stats: { skl: -4 } } }, { cooldown: 2 }),
  p('inspiringSong', 'Inspiring Song', 8, 'You and allies within 2 get +3 STR and MAG for 2 turns.', ['sing'],
    { target: 'allies', radius: 2, buff: { id: 'inspiringSongDiC', name: 'Inspiring Song', turns: 2, stats: { str: 3, mag: 3 } } }, { cooldown: 3 }),
  p('luteStrike', 'Lute Strike', 0, 'Swing the lute at an adjacent foe (weapon + STR + 3).', ['sing'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3, weapon: true } }, { ...sta(3) }),
];

/** Abilities the DiC Ganon aims on his own. */
export const DIC_ENEMY_CASTS = ['triforceOfPower', 'evilJarRelease', 'monsterSummoning', 'magicalImprisonment', 'darkZap'];

// Every effect lives in engine/cdi.ts.
export const SKILLS: SkillDef[] = [
  k('excuseMePrincess', '"Well, Excuse Me, Princess!"', 'When an adjacent ally misses, he gets +3 STR and SKL until the end of his next turn (doesn\'t stack).'),
  k('independentPrincess', 'Independent Princess', '+4 STR, SKL and SPD when no allied Link is within 3.'),
  k('fairyAffection', 'Fairy Affection', 'An allied Link sharing her space gets +3 SPD and +3 LCK, and recovers 3 HP each turn.'),
  k('evilJar', 'Evil Jar', 'Allied ordinary monsters that are defeated have a 25% chance of being stored in the jar (up to 3), to be redeployed mid-battle at reduced HP (Evil Jar Release).'),
  k('royalPerformer', 'Royal Performer', 'Her music lifts allies within 2: +2 LCK, and they recover 3 STA each turn.'),
];
