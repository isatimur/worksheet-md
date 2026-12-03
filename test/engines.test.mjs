// Engine tests: arithmetic, word search, crossword, clocks, fractions and number lines.
// Every engine is deterministic from the seed, so each property runs over many seeds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../skills/worksheet-md/scripts/lib/rng.mjs';
import { generateArithmetic, hasCarry, hasBorrow } from '../skills/worksheet-md/scripts/lib/engines/arithmetic.mjs';
import { placeWords, readPlacement, DIRS, resolveDirections } from '../skills/worksheet-md/scripts/lib/engines/wordsearch.mjs';
import { buildCrossword, readEntry } from '../skills/worksheet-md/scripts/lib/engines/crossword.mjs';
import { handAngles, handTip, parseTime, clockSvg, generateTimes } from '../skills/worksheet-md/scripts/lib/engines/clock.mjs';
import { pieSvg, barSvg, generateFractions } from '../skills/worksheet-md/scripts/lib/engines/fraction.mjs';
import { buildNumberLine, tickValues } from '../skills/worksheet-md/scripts/lib/engines/numberline.mjs';
import { letters, fillerLetters } from '../skills/worksheet-md/scripts/lib/letters.mjs';

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);
const rng = (seed, tag = 't') => makeRng(seed, 0, tag);

// ---------- arithmetic ----------

test('arithmetic: the same seed gives the same problems; another seed differs', () => {
  const o = { operations: ['+', '-'], count: 20, min: 0, max: 50 };
  assert.deepEqual(generateArithmetic(o, rng(1)), generateArithmetic(o, rng(1)));
  assert.notDeepEqual(generateArithmetic(o, rng(1)), generateArithmetic(o, rng(2)));
});

test('arithmetic: answers are right, and subtraction never goes below zero unless asked', () => {
  for (const seed of SEEDS) {
    for (const p of generateArithmetic({ operations: ['+', '-', 'x', '/'], count: 40, min: 0, max: 20 }, rng(seed))) {
      const want = { '+': p.a + p.b, '−': p.a - p.b, '×': p.a * p.b, '÷': p.a / p.b }[p.op];
      assert.equal(p.answer, want, JSON.stringify(p));
      assert.ok(p.answer >= 0, `negative answer: ${JSON.stringify(p)}`);
    }
  }
  const neg = SEEDS.flatMap((s) => generateArithmetic({ operations: ['-'], count: 20, min: 0, max: 20, negative: true }, rng(s)));
  assert.ok(neg.some((p) => p.answer < 0), 'negative: true allows negative answers');
});

test('arithmetic: division always has a whole answer and never divides by zero', () => {
  for (const seed of SEEDS) {
    for (const p of generateArithmetic({ operations: ['÷'], count: 30, min: 0, max: 12 }, rng(seed))) {
      assert.ok(p.b !== 0, 'no division by zero');
      assert.ok(Number.isInteger(p.answer) && p.a === p.b * p.answer, JSON.stringify(p));
    }
  }
});

test('arithmetic: carrying "none" and "always" hold for addition and subtraction', () => {
  assert.equal(hasCarry(15, 7), true);
  assert.equal(hasCarry(12, 7), false);
  assert.equal(hasBorrow(42, 17), true);
  assert.equal(hasBorrow(47, 12), false);
  for (const seed of SEEDS) {
    for (const p of generateArithmetic({ operations: ['+'], count: 12, min: 10, max: 99, carrying: 'none' }, rng(seed))) assert.equal(hasCarry(p.a, p.b), false);
    for (const p of generateArithmetic({ operations: ['+'], count: 12, min: 10, max: 99, carrying: 'always' }, rng(seed))) assert.equal(hasCarry(p.a, p.b), true);
    for (const p of generateArithmetic({ operations: ['-'], count: 12, min: 10, max: 99, carrying: 'none' }, rng(seed))) assert.equal(hasBorrow(p.a, p.b), false);
    for (const p of generateArithmetic({ operations: ['-'], count: 12, min: 10, max: 99, carrying: 'always' }, rng(seed))) assert.equal(hasBorrow(p.a, p.b), true);
  }
});

test('arithmetic: maxAnswer caps answers; an impossible request says how to fix it', () => {
  for (const p of generateArithmetic({ operations: ['+'], count: 30, min: 1, max: 10, maxAnswer: 12 }, rng(9))) assert.ok(p.answer <= 12);
  assert.throws(() => generateArithmetic({ operations: ['+'], count: 3, min: 0, max: 4, carrying: 'always' }, rng(1)), /carrying.*Widen "min"\/"max"/);
});

// ---------- word search ----------

const WORDS = ['perro', 'gato', 'pájaro', 'caballo', 'conejo', 'tortuga', 'oveja', 'vaca', 'cerdo', 'pato', 'araña', 'ratón'];

test('word search: every word is placed and reads back exactly from the grid', () => {
  for (const seed of SEEDS) {
    for (const directions of ['easy', 'medium', 'hard']) {
      const ws = placeWords({ words: WORDS, size: 12, directions }, rng(seed, directions));
      assert.equal(ws.placements.length, WORDS.length);
      const allowed = resolveDirections(directions);
      ws.placements.forEach((p, i) => {
        assert.equal(p.word, WORDS[i], 'placements keep the input order');
        assert.ok(allowed.includes(p.dir), `${p.dir} not allowed in ${directions}`);
        assert.deepEqual(readPlacement(ws.grid, p), letters(WORDS[i]), `${p.word} at ${p.row},${p.col} ${p.dir}`);
      });
      assert.ok(ws.grid.every((row) => row.length === 12 && row.every((ch) => typeof ch === 'string' && ch.length > 0)));
    }
  }
});

test('word search: a custom list of directions is honoured', () => {
  for (const seed of SEEDS.slice(0, 10)) {
    const ws = placeWords({ words: ['north', 'west', 'nw'], size: 8, directions: ['N', 'W', 'NW'] }, rng(seed));
    for (const p of ws.placements) assert.ok(['N', 'W', 'NW'].includes(p.dir));
  }
  assert.equal(Object.keys(DIRS).length, 8);
});

test('word search: the same seed gives the same grid', () => {
  const a = placeWords({ words: WORDS, size: 12 }, rng(5));
  const b = placeWords({ words: WORDS, size: 12 }, rng(5));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.grid, placeWords({ words: WORDS, size: 12 }, rng(6)).grid);
});

test('word search: filler letters come from the words\' alphabet, Latin and Arabic', () => {
  const latin = placeWords({ words: WORDS, size: 12 }, rng(1));
  const latinSet = new Set(fillerLetters(WORDS.map((w) => letters(w))));
  for (const row of latin.grid) for (const ch of row) assert.ok(latinSet.has(ch), `${ch} is not in the alphabet`);
  assert.ok(latinSet.has('Ñ') && latinSet.has('Z'), 'Latin alphabet plus the words\' own letters');

  const arabic = ['قطة', 'كلب', 'حصان', 'بقرة', 'سمكة', 'أسد'];
  const ar = placeWords({ words: arabic, size: 8, directions: 'easy', rtl: true }, rng(2));
  for (const row of ar.grid) for (const ch of row) assert.match(ch, /^\p{Script=Arabic}+$/u, `filler ${ch} is not Arabic`);
  for (const p of ar.placements) {
    assert.ok(['W', 'S'].includes(p.dir), 'right-to-left words run west or south on "easy"');
    assert.deepEqual(readPlacement(ar.grid, p), letters(p.word));
  }
  const greek = placeWords({ words: ['ΓΑΤΑ', 'ΣΚΥΛΟΣ'], size: 7 }, rng(3));
  for (const row of greek.grid) for (const ch of row) assert.match(ch, /^\p{Script=Greek}$/u);
});

test('word search: a word that cannot fit gives a clear error', () => {
  assert.throws(() => placeWords({ words: ['hippopotamus', 'cat'], size: 8 }, rng(1)), /"hippopotamus" has 12 letters but the grid is 8 wide\. Set "size" to 12/);
  const many = Array.from({ length: 12 }, (_, i) => `abcdef`.slice(0, 5) + String.fromCharCode(103 + i));
  assert.throws(() => placeWords({ words: many, size: 6, directions: 'easy' }, rng(1)), /could not place every word on a 6 x 6 grid.*Make "size" larger/);
});

// ---------- crossword ----------

const ENTRIES = [
  ['gravity', 'Force'], ['oxygen', 'Gas'], ['earth', 'Planet'], ['moon', 'Orbits'], ['sun', 'Star'],
  ['solid', 'State'], ['gas', 'State'], ['cell', 'Unit'], ['roots', 'Plant'], ['magnet', 'Iron'],
].map(([word, clue]) => ({ word, clue }));

function checkCrossword(cw, entries) {
  const { cells, rows, cols } = cw;
  const get = (r, c) => (r >= 0 && c >= 0 && r < rows && c < cols ? cells[r][c] : null);
  assert.equal(cw.entries.length, entries.length);
  const starts = new Map();
  cw.entries.forEach((e, i) => {
    assert.equal(e.word, entries[i].word);
    // Every word appears exactly as given, starting at its numbered cell.
    assert.deepEqual(readEntry(cells, e), letters(entries[i].word), `${e.number} ${e.dir}`);
    const [dr, dc] = e.dir === 'across' ? [0, 1] : [1, 0];
    assert.equal(get(e.row - dr, e.col - dc), null, `${e.word}: the cell before is empty`);
    assert.equal(get(e.row + dr * e.letters.length, e.col + dc * e.letters.length), null, `${e.word}: the cell after is empty`);
    const key = `${e.row},${e.col}`;
    if (starts.has(key)) assert.equal(starts.get(key), e.number, 'one number per start cell');
    starts.set(key, e.number);
  });
  // Numbers run 1..n in reading order.
  const ordered = [...starts.entries()].map(([k, n]) => [...k.split(',').map(Number), n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  ordered.forEach(([, , n], i) => assert.equal(n, i + 1));
  // Every run of two or more letters is one of the entries: no stray words.
  const known = new Set(cw.entries.map((e) => `${e.dir}:${e.row},${e.col}:${e.letters.length}`));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!get(r, c)) continue;
      for (const [dir, dr, dc] of [['across', 0, 1], ['down', 1, 0]]) {
        if (get(r - dr, c - dc)) continue;
        let n = 0;
        while (get(r + dr * n, c + dc * n)) n++;
        if (n >= 2) assert.ok(known.has(`${dir}:${r},${c}:${n}`), `stray ${dir} run of ${n} at ${r},${c}`);
      }
    }
  }
  // One connected grid.
  const filled = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (get(r, c)) filled.push(`${r},${c}`);
  const seen = new Set([filled[0]]);
  const queue = [filled[0]];
  while (queue.length) {
    const [r, c] = queue.shift().split(',').map(Number);
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      const k = `${a},${b}`;
      if (get(a, b) && !seen.has(k)) seen.add(k), queue.push(k);
    }
  }
  assert.equal(seen.size, filled.length, 'the grid is connected');
}

test('crossword: every word appears exactly as given at its numbered cell, in one connected grid', () => {
  for (const seed of SEEDS.slice(0, 15)) checkCrossword(buildCrossword({ entries: ENTRIES }, rng(seed)), ENTRIES);
  const pt = ['relógio', 'ponteiro', 'hora', 'minuto', 'segundo', 'tempo'].map((word) => ({ word, clue: '…' }));
  checkCrossword(buildCrossword({ entries: pt, lang: 'pt' }, rng(4)), pt);
});

test('crossword: the same seed gives the same grid', () => {
  assert.deepEqual(buildCrossword({ entries: ENTRIES }, rng(3)), buildCrossword({ entries: ENTRIES }, rng(3)));
});

test('crossword: a word that shares no letter names itself in the error', () => {
  const bad = [{ word: 'moon', clue: 'a' }, { word: 'noon', clue: 'b' }, { word: 'sky', clue: 'c' }];
  assert.throws(() => buildCrossword({ entries: bad }, rng(1)), /could not connect "sky".*share letters/);
});

// ---------- clocks ----------

test('clock: hand angles move the hour hand with the minutes', () => {
  assert.deepEqual(handAngles(3, 0), { hour: 90, minute: 0 });
  assert.deepEqual(handAngles(6, 30), { hour: 195, minute: 180 });
  assert.deepEqual(handAngles(12, 45), { hour: 22.5, minute: 270 });
  assert.deepEqual(handAngles(15, 15), { hour: 97.5, minute: 90 });
  assert.deepEqual(handTip(90, 20), { x: 70, y: 50 });
  assert.deepEqual(handTip(180, 20), { x: 50, y: 70 });
});

test('clock: the SVG draws each hand at its angle', () => {
  const tip = (svg, cls) => {
    const m = svg.match(new RegExp(`class="ck-hand ${cls}" data-angle="([\\d.]+)" x1="50" y1="50" x2="([\\d.-]+)" y2="([\\d.-]+)"`));
    return { angle: Number(m[1]), x: Number(m[2]), y: Number(m[3]) };
  };
  const three = clockSvg({ h: 3, m: 0 });
  assert.deepEqual(tip(three, 'ck-hour'), { angle: 90, x: 71, y: 50 }, '3:00 hour hand points right');
  assert.deepEqual(tip(three, 'ck-minute'), { angle: 0, x: 50, y: 17 }, '3:00 minute hand points up');
  const half = clockSvg({ h: 6, m: 30 });
  assert.equal(tip(half, 'ck-hour').angle, 195);
  assert.deepEqual(tip(half, 'ck-minute'), { angle: 180, x: 50, y: 83 }, 'minute hand points down at half past');
  assert.doesNotMatch(clockSvg({ h: 6, m: 30 }, { hands: false }), /ck-hand/);
  assert.equal((three.match(/class="ck-num"/g) || []).length, 12);
});

test('clock: times parse, and generated times match the precision', () => {
  assert.deepEqual(parseTime('9:05'), { h: 9, m: 5 });
  assert.equal(parseTime('9:5'), null);
  assert.equal(parseTime('24:00'), null);
  for (const [precision, step] of [['hour', 60], ['half', 30], ['quarter', 15], ['five', 5]]) {
    const times = generateTimes(8, precision, rng(1, precision));
    assert.equal(new Set(times.map((t) => `${t.h}:${t.m}`)).size, 8, 'all different');
    for (const t of times) assert.ok(t.m % step === 0 && t.h >= 1 && t.h <= 12);
  }
  assert.throws(() => generateTimes(13, 'hour', rng(1)), /only 12 different times/);
});

// ---------- fractions and number lines ----------

test('fraction: pies and bars have the right number of parts and shaded parts', () => {
  for (let parts = 1; parts <= 12; parts++) {
    for (let shaded = 0; shaded <= parts; shaded++) {
      const pie = pieSvg(parts, shaded);
      assert.equal((pie.match(/class="fr-part/g) || []).length, parts);
      assert.equal((pie.match(/fr-on/g) || []).length, shaded);
      const bar = barSvg(parts, shaded);
      assert.equal((bar.match(/<rect /g) || []).length, parts);
      assert.equal((bar.match(/fr-on/g) || []).length, shaded);
    }
  }
  const list = generateFractions(10, 8, rng(1));
  assert.equal(new Set(list.map((f) => `${f.shaded}/${f.parts}`)).size, 10);
  for (const f of list) assert.ok(f.shaded >= 1 && f.shaded < f.parts && f.parts <= 8);
});

test('number line: ticks, blanks and jumps', () => {
  assert.deepEqual(tickValues({ start: 0, end: 1, step: 0.25 }).values, [0, 0.25, 0.5, 0.75, 1]);
  assert.match(tickValues({ start: 0, end: 10, step: 3 }).error, /whole number of steps/);
  assert.match(tickValues({ start: 0, end: 100, step: 1 }).error, /at most 21 ticks/);
  const line = buildNumberLine({ start: 0, end: 20, step: 2, hide: 4 }, rng(1));
  assert.equal(line.blanks.length, 4);
  for (const b of line.blanks) assert.ok(b > 0 && b < 20 && b % 2 === 0, 'blanks are inner ticks');
  assert.deepEqual(buildNumberLine({ start: 0, end: 20, jump: { from: 6, by: 5 } }, rng(1)).jump, { from: 6, by: 5, to: 11 });
  assert.throws(() => buildNumberLine({ start: 0, end: 10, jump: { from: 8, by: 5 } }, rng(1)), /off the line/);
  assert.throws(() => buildNumberLine({ start: 0, end: 10, blanks: [3.5] }, rng(1)), /not a tick/);
});

test('letters: graphemes stay whole, case follows the language, spaces drop out', () => {
  assert.deepEqual(letters('pájaro'), ['P', 'Á', 'J', 'A', 'R', 'O']);
  assert.deepEqual(letters('ice cream'), ['I', 'C', 'E', 'C', 'R', 'E', 'A', 'M']);
  assert.deepEqual(letters('istanbul', 'tr'), ['İ', 'S', 'T', 'A', 'N', 'B', 'U', 'L']);
  assert.deepEqual(letters('بقرة'), ['ب', 'ق', 'ر', 'ة']);
});
