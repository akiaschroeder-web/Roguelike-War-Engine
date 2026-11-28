// Art for the Tingle micro pack and the scarecrow add-on (files live in public/art and public/portraits;
// scripts/prep_tingle_art.py).
export const ART_IDS: string[] = [];

/** id -> id whose art it reuses. */
export const ART_ALIASES: Record<string, string> = {};

/** Alternate looks (merged into the existing lists): Tingle's three new arts. */
export const ART_VARIANTS: Record<string, string[]> = {
  tingle: ['tingle', 'tingleBalloon', 'tingleRupeeland', 'tingleBalloonFight'],
};
