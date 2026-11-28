// Art for the DiC micro pack (files live in public/art and public/portraits; scripts/prep_dic_art.py).
export const ART_IDS: string[] = [];

/** id -> id whose art it reuses. */
export const ART_ALIASES: Record<string, string> = {};

/** Alternate looks (merged into the existing lists): the animated King Harkinian for the CD-i entry. */
export const ART_VARIANTS: Record<string, string[]> = {
  kingHarkinian: ['kingHarkinian', 'harkinianDiC'],
};
