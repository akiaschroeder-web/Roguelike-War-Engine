// Art for the CD-i mini pack (files live in public/art and public/portraits; scripts/prep_cdi_art.py).
export const ART_IDS: string[] = [];

/** id -> id whose art it reuses: the boss forms are their recruitable entries. */
export const ART_ALIASES: Record<string, string> = {
  goronuBoss: 'goronu', hectanBoss: 'hectan', onkledBoss: 'dukeOnkled',
};

/** Alternate looks (merged into the existing lists). The DiC pack adds the animated King Harkinian. */
export const ART_VARIANTS: Record<string, string[]> = {};
