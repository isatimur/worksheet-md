// Puzzle kinds: word-search and crossword. Grids are SVG, so they scale with
// large print and stay sharp in print.

import { esc, charCount } from '../text.mjs';
import { letters, hasRtl } from '../letters.mjs';
import { placeWords, DIR_IDS, PRESETS, DIRS } from '../engines/wordsearch.mjs';
import { buildCrossword } from '../engines/crossword.mjs';

const CELL = 10;

export const wordSearch = {
  id: 'word-search',
  fields: ['words', 'size', 'directions', 'alphabet', 'showWords'],
  check(s, w, c) {
    const words = c.list(s, 'words', w, { min: 2, max: 30, required: true });
    words?.forEach((x, i) => { if (typeof x !== 'string' || !x.trim() || charCount(x) > 30) c.errors.push(`${w}.words[${i}] must be text up to 30 characters`); });
    if (words && words.every((x) => typeof x === 'string')) {
      const norm = words.map((x) => letters(x).join(''));
      const dup = norm.find((x, i) => norm.indexOf(x) !== i);
      if (dup) c.errors.push(`${w}.words lists "${dup}" twice`);
    }
    c.num(s, 'size', w, { min: 5, max: 20, int: true });
    const d = s.directions;
    if (d !== undefined && !(typeof d === 'string' && PRESETS[d]) && !(Array.isArray(d) && d.length && d.every((x) => DIR_IDS.includes(x)))) {
      c.errors.push(`${w}.directions must be "easy", "medium", "hard" or a list of ${DIR_IDS.join(', ')}`);
    }
    c.text(s, 'alphabet', w, { max: 80 });
    c.bool(s, 'showWords', w);
  },
  build(s, rng, ctx) {
    const rtl = hasRtl(s.words.join(''));
    return { rtl, ...placeWords({ words: s.words, size: s.size || 12, directions: s.directions || 'medium', lang: ctx.lang, alphabet: s.alphabet, rtl }, rng) };
  },
  points: (d) => d.placements.length,
  sheet(d, s, ctx) {
    const list = s.showWords === false ? '' : `<div class="ws-words"><p class="ws-label">${esc(ctx.L.findWords)}</p><ul>${s.words.map((x) => `<li><span class="tick"></span><span dir="auto">${esc(x)}</span></li>`).join('')}</ul></div>`;
    return `<div class="ws">${gridSvg(d, false)}${list}</div>`;
  },
  key: (d) => `<div class="ws ws-key">${gridSvg(d, true)}</div>`,
};

function gridSvg({ size, grid, placements }, key) {
  const side = size * CELL + 4;
  const out = [`<rect class="ws-frame" x="0.5" y="0.5" width="${side - 1}" height="${side - 1}" rx="3"/>`];
  if (key) {
    for (const p of placements) {
      const [dr, dc] = DIRS[p.dir];
      const k = p.letters.length - 1;
      const cx = (col) => 2 + col * CELL + CELL / 2;
      out.push(`<line class="ws-hit" x1="${cx(p.col)}" y1="${cx(p.row)}" x2="${cx(p.col + dc * k)}" y2="${cx(p.row + dr * k)}"/>`);
    }
  }
  grid.forEach((row, r) => row.forEach((ch, c) => {
    out.push(`<text class="ws-l" x="${2 + c * CELL + CELL / 2}" y="${2 + r * CELL + CELL / 2}">${esc(ch)}</text>`);
  }));
  return `<svg class="ws-grid" viewBox="0 0 ${side} ${side}" style="--n:${size}" role="img" aria-label="${key ? 'Answer grid' : 'Letter grid'}">${out.join('')}</svg>`;
}

export const crossword = {
  id: 'crossword',
  fields: ['entries'],
  check(s, w, c) {
    const entries = c.list(s, 'entries', w, { min: 2, max: 20, required: true });
    entries?.forEach((e, i) => {
      const ew = `${w}.entries[${i}]`;
      if (!c.isObj(e)) return void c.errors.push(`${ew} must be { "word": "moon", "clue": "..." }`);
      c.unknown(e, ['word', 'clue'], ew);
      if (c.text(e, 'word', ew, { max: 20, required: true }) && hasRtl(e.word)) {
        c.errors.push(`${ew}.word: crosswords support left-to-right scripts only for now; use a word search for Arabic or Hebrew words`);
      }
      c.text(e, 'clue', ew, { max: 160, required: true });
    });
    if (entries && entries.every((e) => typeof e?.word === 'string')) {
      const norm = entries.map((e) => letters(e.word).join(''));
      const dup = norm.find((x, i) => norm.indexOf(x) !== i);
      if (dup) c.errors.push(`${w}.entries lists "${dup}" twice`);
    }
  },
  build: (s, rng, ctx) => buildCrossword({ entries: s.entries, lang: ctx.lang }, rng),
  points: (d) => d.entries.length,
  sheet(d, s, ctx) {
    const stack = d.cols > 13 || d.cols > d.rows * 1.6;
    return `<div class="cw${stack ? ' cw-stack' : ''}">${cwSvg(d, false)}<div class="cw-clues">${clueList(d, 'across', ctx)}${clueList(d, 'down', ctx)}</div></div>`;
  },
  key: (d) => `<div class="cw cw-key">${cwSvg(d, true)}</div>`,
};

function clueList(d, dir, ctx) {
  const list = d.entries.filter((e) => e.dir === dir).sort((a, b) => a.number - b.number);
  if (!list.length) return '';
  return `<div class="cw-col"><h3 class="cw-dir">${esc(ctx.L[dir])}</h3><ol>${list.map((e) => `<li><b>${e.number}</b><span dir="auto">${esc(e.clue)} <span class="cw-len">(${e.letters.length})</span></span></li>`).join('')}</ol></div>`;
}

function cwSvg(d, key) {
  const out = [];
  const nums = new Map(d.entries.map((e) => [`${e.row},${e.col}`, e.number]));
  d.cells.forEach((row, r) => row.forEach((ch, c) => {
    if (ch === null) return;
    const x = c * CELL + 1;
    const y = r * CELL + 1;
    out.push(`<rect class="cw-cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/>`);
    const num = nums.get(`${r},${c}`);
    if (num) out.push(`<text class="cw-num" x="${x + 1}" y="${y + 3.1}">${num}</text>`);
    if (key) out.push(`<text class="cw-l" x="${x + CELL / 2}" y="${y + CELL / 2 + 0.8}">${esc(ch)}</text>`);
  }));
  const W = d.cols * CELL + 2;
  const H = d.rows * CELL + 2;
  return `<svg class="cw-grid" viewBox="0 0 ${W} ${H}" style="--cols:${d.cols};--rows:${d.rows}" role="img" aria-label="${key ? 'Answer grid' : 'Crossword grid'}">${out.join('')}</svg>`;
}
