// Word search placement. Deterministic from the random stream.
// Every word is placed, or placeWords throws an error that names the word and
// says how to fix it. Empty cells take letters from the words' own alphabet.

import { letters, fillerLetters } from '../letters.mjs';

/** Row and column steps for the eight directions. */
export const DIRS = { E: [0, 1], W: [0, -1], S: [1, 0], N: [-1, 0], SE: [1, 1], NW: [-1, -1], NE: [-1, 1], SW: [1, -1] };
export const DIR_IDS = Object.keys(DIRS);

/** Presets, written for left-to-right words. For right-to-left words, east and west swap. */
export const PRESETS = { easy: ['E', 'S'], medium: ['E', 'S', 'SE', 'NE'], hard: DIR_IDS };
const MIRROR = { E: 'W', W: 'E', N: 'N', S: 'S', SE: 'SW', SW: 'SE', NE: 'NW', NW: 'NE' };

/** Resolve "easy" | "medium" | "hard" | [dirs] to a list of direction ids. */
export function resolveDirections(directions = 'medium', rtl = false) {
  const list = typeof directions === 'string' ? PRESETS[directions] : directions;
  if (!list) return null;
  return typeof directions === 'string' && rtl ? list.map((d) => MIRROR[d]) : list;
}

const STEP_BUDGET = 60000;
const CANDIDATES_PER_WORD = 80;

/**
 * Place words on a size x size grid.
 * Returns { size, grid: string[][], placements: [{ word, letters, row, col, dir }] }
 * with placements in the order of the input words.
 */
export function placeWords({ words, size = 12, directions = 'medium', lang, alphabet, rtl = false }, rng) {
  const dirs = resolveDirections(directions, rtl);
  if (!dirs || !dirs.length || dirs.some((d) => !DIRS[d])) {
    throw new Error(`directions must be "easy", "medium", "hard" or a list of ${DIR_IDS.join(', ')}`);
  }
  const items = words.map((word, i) => ({ word, i, L: letters(word, lang) }));
  for (const it of items) {
    if (it.L.length < 2) throw new Error(`"${it.word}" needs at least two letters`);
    if (it.L.length > size) throw new Error(`"${it.word}" has ${it.L.length} letters but the grid is ${size} wide. Set "size" to ${it.L.length} or more.`);
  }
  const order = [...items].sort((a, b) => b.L.length - a.L.length || a.i - b.i);
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const placed = [];
  let budget = STEP_BUDGET;
  let deepest = 0;

  const fits = (L, r, c, [dr, dc]) => {
    let fresh = 0;
    for (let k = 0; k < L.length; k++) {
      const rr = r + dr * k;
      const cc = c + dc * k;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) return false;
      const cell = grid[rr][cc];
      if (cell === null) fresh++;
      else if (cell !== L[k]) return false;
    }
    return fresh > 0; // never hide a word wholly inside another
  };

  const solve = (k) => {
    if (k === order.length) return true;
    deepest = Math.max(deepest, k);
    const it = order[k];
    const cands = [];
    for (const d of dirs) {
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (fits(it.L, r, c, DIRS[d])) cands.push([r, c, d]);
    }
    for (const [r, c, d] of rng.shuffle(cands).slice(0, CANDIDATES_PER_WORD)) {
      if (--budget <= 0) return false;
      const [dr, dc] = DIRS[d];
      const wrote = [];
      for (let q = 0; q < it.L.length; q++) {
        const rr = r + dr * q;
        const cc = c + dc * q;
        if (grid[rr][cc] === null) {
          grid[rr][cc] = it.L[q];
          wrote.push([rr, cc]);
        }
      }
      placed[it.i] = { word: it.word, letters: it.L, row: r, col: c, dir: d };
      if (solve(k + 1)) return true;
      for (const [rr, cc] of wrote) grid[rr][cc] = null;
      placed[it.i] = undefined;
    }
    return false;
  };

  if (!solve(0)) {
    const stuck = order[Math.min(deepest, order.length - 1)];
    throw new Error(
      `could not place every word on a ${size} x ${size} grid (stuck at "${stuck.word}"). ` +
        'Make "size" larger, allow more "directions", or use fewer words.',
    );
  }
  const filler = fillerLetters(items.map((it) => it.L), alphabet, lang);
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c] === null) grid[r][c] = rng.pick(filler);
  return { size, grid, placements: placed };
}

/** Read the letters of a placement back from the grid. */
export function readPlacement(grid, { row, col, dir, letters: L }) {
  const [dr, dc] = DIRS[dir];
  return L.map((_, k) => grid[row + dr * k]?.[col + dc * k]);
}
