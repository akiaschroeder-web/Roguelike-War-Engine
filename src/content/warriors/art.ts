// Art for Hyrule Warriors & Cadence of Hyrule (files live in public/art and public/portraits; scripts/prep_warriors_art.py).
export const ART_IDS: string[] = [];

/** id -> id whose art it reuses: the boss forms are their recruitable entries. */
export const ART_ALIASES: Record<string, string> = {
  ciaBoss: 'cia', volgaBoss: 'volga', wizzroBoss: 'wizzro', astorBoss: 'astor', harbingerGanonBoss: 'harbingerGanon', octavoBoss: 'octavo',
};

/** Alternate looks (merged into the existing lists): Age of Calamity's Sooga, Hyrule Warriors' Ganondorf (the OoT entry)
 *  and Cadence of Hyrule's blue boar Ganon (the A Link to the Past / Era of Legend Ganon). */
export const ART_VARIANTS: Record<string, string[]> = {
  sooga: ['sooga', 'soogaAoC'],
  soogaBoss: ['sooga', 'soogaAoC'],
  ganondorf: ['ganondorf', 'ganondorfHW'],
  ganondorfBoss: ['ganondorf', 'ganondorfHW'],
  ganonLegend: ['ganonLegend', 'ganonCoH'],
  ganonLegendBoss: ['ganonLegend', 'ganonCoH'],
};
