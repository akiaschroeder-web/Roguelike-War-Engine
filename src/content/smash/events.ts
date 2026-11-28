import type { EventDef } from '../../engine/types';
import { SMASH_REGIONS } from './regions';

// The Wormhole (the user's rule: the Smash pack's areas are reachable only through rare Wormholes in the existing
// campaigns) and the events of the Smash stages. The Wormhole appears on its own map node (engine/smashRun.ts
// smashDecorateMap) or, rarely, as an ordinary event; it is never drawn in a Smash region.
const smash = (op: string, id?: string) => ({ kind: 'smash' as const, op, ...(id ? { id } : {}) });

export const EVENTS: EventDef[] = [
  { id: 'smashWormhole', title: 'A Wormhole', art: 'masterHand',
    text: 'The air folds in on itself and a hole opens in the sky: a swirl of stars, and through it a floating stage in the void. Somewhere on the other side a crowd is cheering. A white glove waves you in.',
    choices: [
      { label: 'Step through (your next region is a Smash stage)', outcome: { text: 'The Wormhole widens to take your whole army. When this region\'s march is done, you will cross.', effects: [smash('wormhole')] } },
      { label: 'Throw something through it and see what comes back', outcome: { text: 'Something does come back.', effects: [smash('spoils')] } },
      { label: 'Leave it alone', outcome: { text: 'The Wormhole closes with a sound like applause.', effects: [] } },
    ] },
  { id: 'smItemSpawn', title: 'Item Spawn', art: 'kirby', regions: SMASH_REGIONS,
    text: 'A capsule drops out of the sky, then a crate, then a barrel. Items! Everyone stares at each other for a moment, then runs.',
    choices: [
      { label: 'Grab what you can', outcome: { text: 'Your army comes back with armfuls.', effects: [smash('items')] } },
      { label: 'Let the others fight over it, and rest', outcome: { text: 'You watch two Mii Fighters knock each other off the stage.', effects: [{ kind: 'hp', pct: 0.15 }] } },
    ] },
  { id: 'smTrophyStand', title: 'A Trophy on a Stand', art: 'mario', regions: SMASH_REGIONS,
    text: 'A fighter stands frozen on a golden base: a trophy. Touch the base and the trophy will wake, and probably fight you, and probably join you after.',
    choices: [
      { label: 'Touch the base (a local fighter joins your army)', outcome: { text: 'The trophy shimmers and stretches. "Thanks. Who are we fighting?"', effects: [smash('trophy')] } },
      { label: 'Leave it on display', outcome: { text: 'It is very well made.', effects: [{ kind: 'xp', amount: 15 }] } },
    ] },
  { id: 'smTrainingMode', title: 'Training Mode', art: 'wiiFitTrainer', regions: SMASH_REGIONS,
    text: 'A quiet grey stage with a grid on the floor and a sandbag that never complains. A calm voice suggests you work on your form.',
    choices: [
      { label: 'Train (the army gains experience)', outcome: { text: 'Everyone\'s combos are a little tighter.', effects: [{ kind: 'xp', amount: 35 }] } },
      { label: 'Practise your Final Smashes on the sandbag', outcome: { text: 'The sandbag flies a very long way.', effects: [smash('smashBall')] } },
    ] },
  { id: 'smHomeRunContest', title: 'The Home-Run Contest', art: 'ness', regions: SMASH_REGIONS,
    text: 'A sandbag, a bat and ten seconds. The crowd is betting on how far it will fly.',
    choices: [
      { label: 'Bet ₹200 on your best hitter', cost: 200, gamble: { chance: 50, win: { text: 'A new record! The crowd pays out.', effects: [{ kind: 'rupees', amount: 500 }] }, lose: { text: 'Foul ball.', effects: [] } } },
      { label: 'Keep the bat instead', outcome: { text: 'Nobody stops you.', effects: [{ kind: 'loot', ids: ['smHomeRunBat', 'smWoodenBat'] }] } },
    ] },
  { id: 'smAssistTrophyEvent', title: 'An Assist Trophy', art: 'isabelle', regions: SMASH_REGIONS,
    text: 'A little trophy with a question mark on it rolls to your feet. Whoever is inside wants to help.',
    choices: [
      { label: 'Pocket it for the next battle', outcome: { text: 'It hums in your pack.', effects: [{ kind: 'loot', ids: ['assistTrophy', 'pokeBall'] }] } },
      { label: 'Open it now', outcome: { text: 'Someone small and cheerful hands out snacks and leaves.', effects: [{ kind: 'loot', ids: ['maximTomato', 'healingSprout', 'goldenApple'] }] } },
    ] },
];
