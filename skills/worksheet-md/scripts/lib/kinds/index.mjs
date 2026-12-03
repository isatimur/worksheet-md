// Section kinds. To add a kind: write { id, fields, check, build, points, sheet, key },
// register it here, and add it to the "kind" enum in both schema files.

import { arithmetic, numberLine, clock, fraction } from './drills.mjs';
import { fillBlank, matching, multipleChoice, tracing } from './words.mjs';
import { wordSearch, crossword } from './puzzles.mjs';

export const KINDS = Object.fromEntries(
  [arithmetic, fillBlank, matching, multipleChoice, wordSearch, crossword, tracing, numberLine, clock, fraction].map((k) => [k.id, k]),
);
export const KIND_IDS = Object.keys(KINDS);

/** Answer-key blocks that need the full page width. */
export const WIDE_KEYS = new Set(['number-line', 'fill-blank']);
