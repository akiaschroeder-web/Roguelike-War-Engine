import { BOSSES } from './enemies';

// Art for the Super Smash Bros. pack (files live in public/art and public/portraits; scripts/prep_smash_art.py).
export const ART_IDS: string[] = [];

/** id -> id whose art it reuses: each boss form is its recruitable entry; Master Core's exposed heart is its last phase;
 *  Master Shadow has no art of its own (in battle it shows the unit it copies, darkened). */
export const ART_ALIASES: Record<string, string> = {
  ...Object.fromEntries(BOSSES.map((b) => [b.id, b.id === 'masterCoreHeartBoss' ? 'masterCoreHeart' : b.id === 'galeemFinalBoss' ? 'galeem' : b.id.replace(/Boss$/, '')])),
  masterShadow: 'masterCore', masterShadowBoss: 'masterCore',
};

/** Alternate looks: Pokémon Trainer's Leaf, and Master Core's heart. */
export const ART_VARIANTS: Record<string, string[]> = {
  pokemonTrainer: ['pokemonTrainer', 'pokemonTrainerF'],
  masterCore: ['masterCore', 'masterCoreHeart'],
};
