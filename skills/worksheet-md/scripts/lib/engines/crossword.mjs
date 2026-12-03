// Crossword builder. Deterministic from the random stream.
// Builds one connected grid from a list of words, numbers the start cells in
// reading order, and throws an error that names any word it cannot connect.

import { letters } from '../letters.mjs';

const ATTEMPTS = 48;
const MAX_SPAN = 21;
const STEP = { across: [0, 1], down: [1, 0] };

function tryBuild(order, rng) {
  const cells = new Map(); // "r,c" -> { ch, across, down }
  const key = (r, c) => `${r},${c}`;
  const at = (r, c) => cells.get(key(r, c));
  const placed = [];
  let box = { r0: 0, r1: 0, c0: 0, c1: 0 };

  const put = (it, r, c, dir) => {
    const [dr, dc] = STEP[dir];
    it.L.forEach((ch, k) => {
      const id = key(r + dr * k, c + dc * k);
      const cell = cells.get(id) || { ch, across: false, down: false };
      cell[dir] = true;
      cells.set(id, cell);
    });
    const end = [r + dr * (it.L.length - 1), c + dc * (it.L.length - 1)];
    box = { r0: Math.min(box.r0, r), r1: Math.max(box.r1, end[0]), c0: Math.min(box.c0, c), c1: Math.max(box.c1, end[1]) };
    placed.push({ it, row: r, col: c, dir });
  };

  /** Number of crossings when the word fits here, or 0 when it does not. */
  const crossings = (L, r, c, dir) => {
    const [dr, dc] = STEP[dir];
    if (at(r - dr, c - dc) || at(r + dr * L.length, c + dc * L.length)) return 0;
    let inter = 0;
    for (let k = 0; k < L.length; k++) {
      const rr = r + dr * k;
      const cc = c + dc * k;
      const cell = at(rr, cc);
      if (cell) {
        if (cell.ch !== L[k] || cell[dir]) return 0;
        inter++;
      } else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return 0;
    }
    return inter;
  };

  const [first, ...rest] = order;
  put(first, 0, 0, 'across');
  let pending = rest;
  let progress = true;
  while (pending.length && progress) {
    progress = false;
    const next = [];
    for (const it of pending) {
      let best = null;
      for (const [id, cell] of cells) {
        const [r, c] = id.split(',').map(Number);
        it.L.forEach((ch, j) => {
          if (ch !== cell.ch) return;
          for (const dir of ['across', 'down']) {
            if (cell[dir]) continue;
            const [dr, dc] = STEP[dir];
            const sr = r - dr * j;
            const sc = c - dc * j;
            const inter = crossings(it.L, sr, sc, dir);
            if (!inter) continue;
            const er = sr + dr * (it.L.length - 1);
            const ec = sc + dc * (it.L.length - 1);
            const h = Math.max(box.r1, er) - Math.min(box.r0, sr) + 1;
            const w = Math.max(box.c1, ec) - Math.min(box.c0, sc) + 1;
            if (h > MAX_SPAN || w > MAX_SPAN) continue;
            const score = inter * 12 - (h + w) - Math.abs(h - w) * 0.6 + rng.next();
            if (!best || score > best.score) best = { score, sr, sc, dir };
          }
        });
      }
      if (best) {
        put(it, best.sr, best.sc, best.dir);
        progress = true;
      } else next.push(it);
    }
    pending = next;
  }
  const h = box.r1 - box.r0 + 1;
  const w = box.c1 - box.c0 + 1;
  return { placed, box, unplaced: pending, rows: h, cols: w, quality: placed.length * 1000 - Math.max(h, w) * 4 - (h + w) };
}

/**
 * Build a crossword from [{ word, clue }].
 * Returns { rows, cols, cells: (string|null)[][], entries: [{ word, clue, letters, row, col, dir, number }] }
 * with entries in the input order.
 */
export function buildCrossword({ entries, lang }, rng) {
  const items = entries.map((e, i) => ({ ...e, i, L: letters(e.word, lang) }));
  for (const it of items) if (it.L.length < 2) throw new Error(`"${it.word}" needs at least two letters`);
  let best = null;
  for (let a = 0; a < ATTEMPTS; a++) {
    const order = a === 0
      ? [...items].sort((x, y) => y.L.length - x.L.length || x.i - y.i)
      : [...items].map((it) => ({ it, k: it.L.length + rng.next() * 5 })).sort((x, y) => y.k - x.k).map((x) => x.it);
    const res = tryBuild(order, rng);
    if (!best || res.quality > best.quality) best = res;
  }
  if (best.unplaced.length) {
    const names = best.unplaced.map((it) => `"${it.word}"`).join(', ');
    throw new Error(`could not connect ${names} to the other words. Add words that share letters with them, or remove them.`);
  }
  const { box, rows, cols } = best;
  const cells = Array.from({ length: rows }, () => Array(cols).fill(null));
  const out = [];
  for (const p of best.placed) {
    const row = p.row - box.r0;
    const col = p.col - box.c0;
    const [dr, dc] = STEP[p.dir];
    p.it.L.forEach((ch, k) => (cells[row + dr * k][col + dc * k] = ch));
    out[p.it.i] = { word: p.it.word, clue: p.it.clue, letters: p.it.L, row, col, dir: p.dir };
  }
  const starts = [...new Set(out.map((e) => e.row * cols + e.col))].sort((x, y) => x - y);
  for (const e of out) e.number = starts.indexOf(e.row * cols + e.col) + 1;
  return { rows, cols, cells, entries: out };
}

/** Read the letters of an entry back from the grid, starting at its numbered cell. */
export function readEntry(cells, { row, col, dir, letters: L }) {
  const [dr, dc] = STEP[dir];
  return L.map((_, k) => cells[row + dr * k]?.[col + dc * k]);
}
