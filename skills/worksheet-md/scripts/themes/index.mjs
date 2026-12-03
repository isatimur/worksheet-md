// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import classic from './classic.mjs';
import playful from './playful.mjs';
import minimal from './minimal.mjs';
import chalkboard from './chalkboard.mjs';
import montessori from './montessori.mjs';

export const THEMES = Object.fromEntries([classic, playful, minimal, chalkboard, montessori].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'classic';
