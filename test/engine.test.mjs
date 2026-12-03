// Document tests: validation, rendering, options, direction, determinism, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, SECTION_LIMITS, HEADER_FIELDS } from '../skills/worksheet-md/scripts/lib/validate.mjs';
import { renderWorksheet, renderPreview, PREVIEW_THEMES } from '../skills/worksheet-md/scripts/lib/render.mjs';
import { buildWorksheet } from '../skills/worksheet-md/scripts/lib/build.mjs';
import { langDir, esc } from '../skills/worksheet-md/scripts/lib/text.mjs';
import { labelsFor, LABEL_KEYS } from '../skills/worksheet-md/scripts/lib/i18n.mjs';
import { PAPERS, PAPER_IDS } from '../skills/worksheet-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/worksheet-md/scripts/themes/index.mjs';
import { KINDS, KIND_IDS } from '../skills/worksheet-md/scripts/lib/kinds/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Adding to 10', sections: [{ kind: 'arithmetic', operations: ['+'], count: 6, max: 5 }] };
const errs = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, every one valid, covering every kind and theme', () => {
  assert.ok(examples.length >= 5);
  const kinds = new Set();
  const themes = new Set();
  for (const f of examples) {
    const doc = load(f);
    assert.deepEqual(validate(doc).errors, [], f);
    doc.sections.forEach((s) => kinds.add(s.kind));
    themes.add(doc.theme);
  }
  assert.deepEqual([...kinds].sort(), [...KIND_IDS].sort(), 'examples use every section kind');
  assert.deepEqual([...themes].sort(), [...THEME_IDS].sort(), 'examples use every theme');
  const langs = examples.map((f) => load(f).lang || 'en');
  assert.ok(langs.some((l) => l.startsWith('pt')) && langs.includes('ar'), 'a Portuguese and an Arabic example');
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(errs({ sections: base.sections }), /title is required/);
  assert.match(errs({ title: 'x' }), /sections is required/);
  assert.match(errs({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base, title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errs({ ...base, theme: 'neon' }), /"theme" is "neon"; use one of: classic/);
  assert.match(errs({ ...base, paper: 'a6' }), /"paper" is "a6"/);
  assert.match(errs({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base, header: ['name', 'shoe'] }), /header\[1\] is "shoe"/);
  assert.match(errs({ ...base, seed: 1.5 }), /"seed" must be a whole number/);
  assert.match(errs({ ...base, labels: { name: 'Nombre', hat: 'x' } }), /labels: unknown field "hat"/);
  assert.match(errs({ ...base, sections: [] }), /sections has 0 items/);
  assert.match(errs({ ...base, sections: [{ kind: 'poem' }] }), /sections\[0\]\.kind is "poem"; use one of: arithmetic/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
});

test('validate: section checks name the field and say how to fix it', () => {
  const one = (s) => errs({ title: 'T', sections: [s] });
  assert.match(one({ kind: 'arithmetic', operations: ['%'] }), /operations\[0\] is "%"; use \+, -, x or \//);
  assert.match(one({ kind: 'arithmetic', min: 9, max: 2 }), /"min" \(9\) is more than "max" \(2\)/);
  assert.match(one({ kind: 'arithmetic', min: -3 }), /min is -3; use 0 to/);
  assert.match(one({ kind: 'arithmetic', count: 3, max: 3, carrying: 'always' }), /sections\[0\] \(arithmetic\): no "\+" problem fits/);
  assert.match(one({ kind: 'fill-blank', items: [{ text: 'No blank here', answer: 'x' }] }), /no blank; mark each blank with three underscores/);
  assert.match(one({ kind: 'fill-blank', items: [{ text: '___ and ___', answer: 'x' }] }), /2 blanks but 1 answer/);
  assert.match(one({ kind: 'multiple-choice', questions: [{ question: 'Q', choices: ['a', 'b'], answer: 'c' }] }), /answer "c" is not one of the choices/);
  assert.match(one({ kind: 'matching', pairs: [{ left: 'a', right: 'x' }, { left: 'b', right: 'x' }] }), /share the same "right" text/);
  assert.match(one({ kind: 'clock', times: ['9.30'] }), /times\[0\] is "9.30"; write a time as "H:MM"/);
  assert.match(one({ kind: 'clock' }), /give "times".*or a "count"/);
  assert.match(one({ kind: 'number-line', lines: [{ start: 0, end: 10, step: 3 }] }), /whole number of steps/);
  assert.match(one({ kind: 'word-search', words: ['cat', 'cat'] }), /lists "CAT" twice/);
  assert.match(one({ kind: 'word-search', words: ['hippopotamus', 'cat'], size: 8 }), /\(word-search\): "hippopotamus" has 12 letters.*Set "size" to 12/);
  assert.match(one({ kind: 'crossword', entries: [{ word: 'moon', clue: 'a' }, { word: 'noon', clue: 'b' }, { word: 'sky', clue: 'c' }] }), /could not connect "sky"/);
  assert.match(one({ kind: 'crossword', entries: [{ word: 'قمر', clue: 'a' }, { word: 'شمس', clue: 'b' }] }), /left-to-right scripts only/);
  assert.match(one({ kind: 'tracing', lines: ['x'.repeat(23)] }), /holds 22. Split it/);
  assert.match(one({ kind: 'fraction', items: [{ parts: 3, shaded: 4 }] }), /"shaded" \(4\) is more than "parts" \(3\)/);
  assert.match(one({ kind: 'arithmetic', bogus: 1 }), /sections\[0\]: unknown field "bogus"/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, subject: '🌱'.repeat(60) }).errors, []);
  assert.equal(validate({ ...base, subject: '🌱'.repeat(61) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/worksheet-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/worksheet-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/worksheet-md.schema.json to skills/worksheet-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(schema.properties.header.items.enum, HEADER_FIELDS);
  assert.deepEqual(Object.keys(schema.properties.labels.properties), LABEL_KEYS);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.deepEqual(schema.$defs.section.properties.kind.enum, KIND_IDS);
  for (const id of KIND_IDS) {
    const props = Object.keys(schema.$defs[id].properties).sort();
    assert.deepEqual(props, ['kind', 'title', 'instructions', ...KINDS[id].fields].sort(), `schema fields for ${id}`);
    assert.equal(schema.$defs[id].properties.title.maxLength, SECTION_LIMITS.title);
  }
});

test('render: sheet and key, the right page size, theme CSS, flow script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderWorksheet(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, /<div class="part" data-part="sheet"/);
      assert.match(html, /<div class="part" data-part="key"/);
      assert.match(html, new RegExp(`class="doc theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Adding to 10<\/title>/);
      assert.match(html, /<script>\(function\(\)\{/);
    }
  }
});

test('render: every answer reaches the key; the score total matches the sections', () => {
  for (const f of examples) {
    const doc = load(f);
    const built = buildWorksheet(doc);
    const html = renderWorksheet(doc);
    assert.match(html, new RegExp(`<span class="fld-of" dir="ltr">/ ${built.total}</span>`), `${f}: score total`);
    for (const s of built.sections) {
      if (s.section.kind === 'arithmetic') for (const p of s.data.problems) assert.ok(html.includes(`= <b>${p.answer}</b>`), `${f}: answer ${p.answer}`);
      if (s.section.kind === 'multiple-choice') for (const q of s.data.questions) assert.ok(html.includes(esc(q.answer)), `${f}: ${q.answer}`);
    }
  }
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderWorksheet({ ...base, theme: 'chalkboard' }), /class="doc theme-chalkboard"/);
  assert.match(renderWorksheet({ ...base, theme: 'chalkboard' }, { theme: 'montessori' }), /class="doc theme-montessori"/);
  assert.throws(() => renderWorksheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderWorksheet(base, { paper: 'a6' }), /unknown paper/);
  assert.doesNotMatch(renderWorksheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderWorksheet(base), /fonts\.googleapis/);
  assert.doesNotMatch(renderWorksheet({ ...base, answerKey: false }), /data-part="key"/);
  assert.doesNotMatch(renderWorksheet(base, { answerKey: false }), /data-part="key"/);
  assert.match(renderWorksheet(base, { largePrint: true }), /class="doc theme-classic lp"/);
  const dx = renderWorksheet({ ...base, dyslexia: true });
  assert.match(dx, /class="doc theme-classic dx"/);
  assert.match(dx, /family=Lexend/);
  assert.match(dx, /\.doc\.dx \*\{font-style:normal!important/);
  assert.match(dx, /--paper:#fbf5e2/, 'cream paper');
});

test('determinism: the same seed renders the same page; a new seed changes it', () => {
  const doc = load('spanish-animals.json');
  assert.equal(renderWorksheet(doc), renderWorksheet(doc));
  assert.notEqual(renderWorksheet(doc), renderWorksheet({ ...doc, seed: doc.seed + 1 }));
  const a = buildWorksheet({ ...base, sections: [base.sections[0], { kind: 'clock', count: 4 }] });
  const b = buildWorksheet({ ...base, sections: [{ ...base.sections[0], count: 7 }, { kind: 'clock', count: 4 }] });
  assert.deepEqual(a.sections[1].data, b.sections[1].data, 'editing one section does not reshuffle another');
});

test('preview: three themes by default, the worksheet only, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  assert.deepEqual(PREVIEW_THEMES.length, 3);
  for (const id of PREVIEW_THEMES) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.doesNotMatch(html, /data-part="key"/);
  assert.equal((renderPreview(base, { themes: THEME_IDS }).match(/<figure/g) || []).length, THEME_IDS.length);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('he-IL'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const ar = load('arabic-english-animals.json');
  const html = renderWorksheet(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="sh-title" dir="auto">الحيوانات · Animals<\/h1>/);
  assert.match(html, /مفتاح الإجابات/, 'Arabic labels');
  assert.match(html, /class="q-l">أ</, 'Arabic choice letters');
  assert.match(html, /family=Noto\+Naskh\+Arabic/);
  assert.match(html, /<text class="ws-l"[^>]*>[؀-ۿ]+<\/text>/, 'Arabic letters in the word search');
  const pt = renderWorksheet(load('telling-time-pt.json'));
  assert.match(pt, /<html lang="pt-PT" dir="ltr"/);
  assert.match(pt, /Soluções/);
  assert.match(pt, /Pontuação/);
  const jp = renderWorksheet({ title: '時計の読み方', lang: 'ja', sections: [{ kind: 'matching', pairs: [{ left: '犬', right: 'いぬ' }, { left: '猫', right: 'ねこ' }] }] });
  assert.match(jp, /時計の読み方/);
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  const ru = renderWorksheet({ title: 'Животные', lang: 'ru', sections: [{ kind: 'word-search', words: ['кошка', 'собака', 'лиса'], size: 8 }] });
  assert.match(ru, /<text class="ws-l"[^>]*>[А-ЯЁ]<\/text>/);
  assert.equal(labelsFor('pt-BR').answerKey, 'Soluções');
  assert.equal(labelsFor('xx', { name: 'Imię' }).name, 'Imię');
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id}: a type pairing`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const pairs = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(pairs).size, pairs.length, 'every theme has its own fonts');
});
