// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field of every section kind, in every theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderWorksheet, renderPreview } from '../skills/worksheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/worksheet-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/worksheet-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/worksheet-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>hi</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A worksheet with the attack in every free-text field of every kind. */
function hostile(a) {
  const short = a.slice(0, 22);
  return {
    title: a, subject: a.slice(0, 60), level: a.slice(0, 60), instructions: a, footer: a,
    labels: { name: a.slice(0, 40), score: a.slice(0, 40), answerKey: a.slice(0, 40), wordBank: a.slice(0, 40), across: a.slice(0, 40), checkByEye: a.slice(0, 40) },
    sections: [
      { kind: 'arithmetic', title: a, instructions: a, count: 3 },
      { kind: 'fill-blank', title: a, items: [{ text: `${a} ___ ${a}`, answer: a.slice(0, 60) }] },
      { kind: 'matching', title: a, pairs: [{ left: a.slice(0, 80), right: a.slice(0, 80) }, { left: 'two', right: 'dos' }] },
      { kind: 'multiple-choice', questions: [{ question: a, choices: [a.slice(0, 80), 'other'], answer: a.slice(0, 80) }] },
      { kind: 'word-search', words: [a.slice(0, 18), 'cat'], size: 20, directions: 'hard' },
      { kind: 'crossword', entries: [{ word: 'moon<b>', clue: a.slice(0, 160) }, { word: 'noon', clue: a.slice(0, 160) }] },
      { kind: 'tracing', lines: [short] },
      { kind: 'clock', title: a, times: ['3:00'] },
      { kind: 'fraction', title: a, items: [{ parts: 4, shaded: 1 }] },
      { kind: 'number-line', title: a, lines: [{ start: 0, end: 10, hide: 2 }] },
    ],
  };
}

/** The only <script> is the flow script; no tag carries an on* handler; no injected tag. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<svg(?! class=")/i, `${label}: an <svg> the engine did not write`);
  assert.doesNotMatch(html, /<b\s(?!(dir|class)="[a-z-]+">)/i, `${label}: a <b> the engine did not write`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('the hostile worksheets are valid input, so the renderer sees every field', () => {
  for (const a of ATTACKS) assert.deepEqual(validate(hostile(a)).errors, [], a);
});

test('attack strings in every field, kind, theme and paper are escaped', () => {
  for (const a of ATTACKS) {
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) assertSafe(renderWorksheet(hostile(a), { theme, paper }), `${theme}/${paper}: ${a}`);
    }
    assertSafe(renderWorksheet({ ...hostile(a), lang: 'ar', dyslexia: true, largePrint: true }), `ar: ${a}`);
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderWorksheet({ title: 'T', sections: [{ kind: 'arithmetic' }], lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[1])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('').slice(0, max);
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(12), instructions: text(40), footer: text(8),
      sections: [
        { kind: 'fill-blank', title: text(10), items: [{ text: `${text(20)} ___`, answer: `a${text(8)}` }] },
        { kind: 'matching', pairs: [{ left: text(10), right: `1${text(10)}` }, { left: text(10), right: `2${text(10)}` }] },
        { kind: 'multiple-choice', questions: [{ question: text(20), choices: [`a${text(6)}`, `b${text(6)}`], answer: undefined }] },
      ],
    };
    doc.sections[2].questions[0].answer = doc.sections[2].questions[0].choices[1];
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderWorksheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
