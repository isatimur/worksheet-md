// Validate a worksheet document. Zero dependencies: this mirrors
// schema/worksheet-md.schema.json, and test/engine.test.mjs keeps the two in step.
// After the field checks pass, it runs every engine, so an impossible word
// search or crossword fails here with a message that says how to fix it.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { checker } from './checks.mjs';
import { KINDS, KIND_IDS } from './kinds/index.mjs';
import { LABEL_KEYS } from './i18n.mjs';
import { buildWorksheet } from './build.mjs';

export const LIMITS = { title: 120, subject: 60, level: 60, instructions: 400, footer: 120 };
export const SECTION_LIMITS = { title: 120, instructions: 300 };
export const REQUIRED = ['title', 'sections'];
export const HEADER_FIELDS = ['name', 'date', 'class', 'score'];
export const MAX_SECTIONS = 12;
const FIELDS = ['$schema', 'title', 'subject', 'level', 'instructions', 'sections', 'seed', 'header', 'answerKey', 'largePrint', 'dyslexia', 'theme', 'paper', 'lang', 'labels', 'footer'];
const SECTION_COMMON = ['kind', 'title', 'instructions'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  const c = checker(errors, warnings);
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  const top = (msg) => msg.replace(/^doc\./, '');
  const before = errors.length;
  c.text(doc, 'title', 'doc', { max: LIMITS.title, required: true });
  for (const key of ['subject', 'level', 'instructions', 'footer']) c.text(doc, key, 'doc', { max: LIMITS[key] });
  c.text(doc, '$schema', 'doc');
  if (doc.seed !== undefined && !(Number.isInteger(doc.seed) || (typeof doc.seed === 'string' && doc.seed.length <= 60))) {
    errors.push('"seed" must be a whole number or short text; the same seed always gives the same worksheet');
  }
  const header = c.list(doc, 'header', 'doc', { max: HEADER_FIELDS.length });
  header?.forEach((h, i) => { if (!HEADER_FIELDS.includes(h)) errors.push(`header[${i}] is ${JSON.stringify(h)}; use any of: ${HEADER_FIELDS.join(', ')}`); });
  if (header && new Set(header).size !== header.length) errors.push('header lists a field twice');
  for (const key of ['answerKey', 'largePrint', 'dyslexia']) c.bool(doc, key, 'doc');
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  else if (doc.theme !== undefined && typeof doc.theme !== 'string') errors.push('"theme" must be text');
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  else if (doc.paper !== undefined && typeof doc.paper !== 'string') errors.push('"paper" must be text');
  if (doc.lang !== undefined && (typeof doc.lang !== 'string' || !LANG.test(doc.lang))) errors.push(`"lang" is ${JSON.stringify(doc.lang)}; use a language tag such as "en", "pt-PT" or "ar"`);
  if (doc.labels !== undefined) {
    if (!c.isObj(doc.labels)) errors.push('"labels" must be an object, such as { "name": "Nombre" }');
    else {
      c.unknown(doc.labels, LABEL_KEYS, 'labels');
      for (const key of Object.keys(doc.labels)) if (LABEL_KEYS.includes(key)) c.text(doc.labels, key, 'labels', { max: 40, required: true });
    }
  }
  const sections = c.list(doc, 'sections', 'doc', { min: 1, max: MAX_SECTIONS, required: true });
  sections?.forEach((s, i) => {
    const w = `sections[${i}]`;
    if (!c.isObj(s)) return void errors.push(`${w} must be an object with a "kind"`);
    if (!KINDS[s.kind]) return void errors.push(`${w}.kind is ${JSON.stringify(s.kind)}; use one of: ${KIND_IDS.join(', ')}`);
    const kind = KINDS[s.kind];
    c.unknown(s, [...SECTION_COMMON, ...kind.fields], w);
    c.text(s, 'title', w, { max: SECTION_LIMITS.title });
    c.text(s, 'instructions', w, { max: SECTION_LIMITS.instructions });
    kind.check(s, w, c);
  });
  for (let i = before; i < errors.length; i++) errors[i] = top(errors[i]).replace(/^doc: /, '');

  if (!errors.length) {
    try {
      const built = buildWorksheet(doc);
      if (built.sections.length > 5) warnings.push(`${built.sections.length} sections may need more than one page; that is fine, the page breaks between sections`);
      if (doc.largePrint && built.sections.some((s) => s.section.kind === 'word-search' && (s.section.size || 12) > 14)) {
        warnings.push('a word search larger than 14 x 14 shrinks in large print; use "size" 14 or less');
      }
    } catch (e) {
      errors.push(e.message);
    }
  }
  return { errors, warnings };
}
