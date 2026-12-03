// Word kinds: fill-blank, matching, multiple-choice and tracing.

import { esc, charCount } from '../text.mjs';
import { hasRtl } from '../letters.mjs';

const n = (i) => `<span class="q-n">${i + 1}</span>`;
const BLANK = /_{3,}/g;
const answersOf = (item) => (Array.isArray(item.answer) ? item.answer : [item.answer]);

export const fillBlank = {
  id: 'fill-blank',
  fields: ['items', 'wordBank'],
  check(s, w, c) {
    const items = c.list(s, 'items', w, { min: 1, max: 20, required: true });
    items?.forEach((it, i) => {
      const iw = `${w}.items[${i}]`;
      if (!c.isObj(it)) return void c.errors.push(`${iw} must be { "text": "The Sun is a ___.", "answer": "star" }`);
      c.unknown(it, ['text', 'answer'], iw);
      if (!c.text(it, 'text', iw, { max: 240, required: true })) return;
      const blanks = (it.text.match(BLANK) || []).length;
      if (!blanks) return void c.errors.push(`${iw}.text has no blank; mark each blank with three underscores: ___`);
      const ans = it.answer;
      const list = Array.isArray(ans) ? ans : [ans];
      if (ans === undefined || list.some((a) => typeof a !== 'string' || !a.trim() || charCount(a) > 60)) {
        return void c.errors.push(`${iw}.answer must be text (up to 60 characters), or a list of texts, one per blank`);
      }
      if (list.length !== blanks) c.errors.push(`${iw} has ${blanks} blank${blanks > 1 ? 's' : ''} but ${list.length} answer${list.length > 1 ? 's' : ''}`);
    });
    c.bool(s, 'wordBank', w);
  },
  build(s, rng) {
    const bank = s.wordBank === false ? [] : rng.shuffle([...new Set(s.items.flatMap(answersOf))]);
    return { items: s.items.map((it) => ({ parts: it.text.split(BLANK), answers: answersOf(it) })), bank };
  },
  points: (d) => d.items.reduce((t, it) => t + it.answers.length, 0),
  sheet(d, s, ctx) {
    const bank = d.bank.length
      ? `<div class="bank"><span class="bank-label">${esc(ctx.L.wordBank)}</span>${d.bank.map((b) => `<span class="bank-word" dir="auto">${esc(b)}</span>`).join('')}</div>`
      : '';
    const items = d.items.map((it, i) => `<li class="fb-item">${n(i)}<p dir="auto">${it.parts.map((p, k) => esc(p) + (k < it.answers.length ? `<span class="blank" style="--len:${Math.max(4, charCount(it.answers[k]) * 0.62 + 2).toFixed(1)}em"></span>` : '')).join('')}</p></li>`);
    return `${bank}<ol class="fb" data-split>${items.join('')}</ol>`;
  },
  key: (d) => `<ol class="key-list">${d.items.map((it, i) => `<li>${n(i)}<span dir="auto">${it.parts.map((p, k) => esc(p) + (k < it.answers.length ? `<b class="key-fill">${esc(it.answers[k])}</b>` : '')).join('')}</span></li>`).join('')}</ol>`,
};

export const matching = {
  id: 'matching',
  fields: ['pairs'],
  check(s, w, c) {
    const pairs = c.list(s, 'pairs', w, { min: 2, max: 12, required: true });
    pairs?.forEach((p, i) => {
      const pw = `${w}.pairs[${i}]`;
      if (!c.isObj(p)) return void c.errors.push(`${pw} must be { "left": "dog", "right": "perro" }`);
      c.unknown(p, ['left', 'right'], pw);
      c.text(p, 'left', pw, { max: 80, required: true });
      c.text(p, 'right', pw, { max: 80, required: true });
    });
    if (pairs && new Set(pairs.map((p) => p?.right)).size !== pairs.length) c.errors.push(`${w}.pairs: two pairs share the same "right" text, so the answer is unclear`);
  },
  build(s, rng) {
    const idx = s.pairs.map((_, i) => i);
    let order = rng.shuffle(idx);
    for (let t = 0; t < 20 && order.some((v, i) => v === i); t++) order = rng.shuffle(idx);
    return { pairs: s.pairs, order };
  },
  points: (d) => d.pairs.length,
  sheet(d, s, ctx) {
    const left = d.pairs.map((p, i) => `<li>${n(i)}<span class="mt-text" dir="auto">${esc(p.left)}</span><span class="mt-dot"></span></li>`).join('');
    const right = d.order.map((j, k) => `<li><span class="mt-dot"></span><span class="q-l">${esc(ctx.letters[k])}</span><span class="mt-text" dir="auto">${esc(d.pairs[j].right)}</span></li>`).join('');
    return `<div class="mt"><ol class="mt-left">${left}</ol><ol class="mt-right">${right}</ol></div>`;
  },
  key(d, s, ctx) {
    return `<ol class="key-list key-cols">${d.pairs.map((p, i) => `<li>${n(i)}<b>${esc(ctx.letters[d.order.indexOf(i)])}</b> <span dir="auto">${esc(p.right)}</span></li>`).join('')}</ol>`;
  },
};

export const multipleChoice = {
  id: 'multiple-choice',
  fields: ['questions', 'shuffle'],
  check(s, w, c) {
    const qs = c.list(s, 'questions', w, { min: 1, max: 20, required: true });
    qs?.forEach((q, i) => {
      const qw = `${w}.questions[${i}]`;
      if (!c.isObj(q)) return void c.errors.push(`${qw} must be { "question": "...", "choices": [...], "answer": "..." }`);
      c.unknown(q, ['question', 'choices', 'answer'], qw);
      c.text(q, 'question', qw, { max: 240, required: true });
      const ch = c.list(q, 'choices', qw, { min: 2, max: 6, required: true });
      ch?.forEach((x, j) => { if (typeof x !== 'string' || !x.trim() || charCount(x) > 80) c.errors.push(`${qw}.choices[${j}] must be text up to 80 characters`); });
      if (ch && new Set(ch).size !== ch.length) c.errors.push(`${qw}.choices has the same choice twice`);
      if (c.text(q, 'answer', qw, { max: 80, required: true }) && ch && !ch.includes(q.answer)) {
        c.errors.push(`${qw}.answer ${JSON.stringify(q.answer)} is not one of the choices; copy it exactly from "choices"`);
      }
    });
    c.bool(s, 'shuffle', w);
  },
  build: (s, rng) => ({ questions: s.questions.map((q) => ({ ...q, choices: s.shuffle ? rng.shuffle(q.choices) : q.choices })) }),
  points: (d) => d.questions.length,
  sheet(d, s, ctx) {
    const qs = d.questions.map((q, i) => `<li class="mc-item"><p class="mc-q">${n(i)}<span dir="auto">${esc(q.question)}</span></p><ul class="mc-choices">${q.choices.map((c, j) => `<li><span class="bubble">${esc(ctx.letters[j])}</span><span dir="auto">${esc(c)}</span></li>`).join('')}</ul></li>`);
    const long = d.questions.some((q) => charCount(q.question) > 52 || charCount(q.choices.join('   ')) > 44);
    return `<ol class="mc${long ? ' mc-1col' : ''}" data-split>${qs.join('')}</ol>`;
  },
  key: (d, s, ctx) => `<ol class="key-list key-cols">${d.questions.map((q, i) => `<li>${n(i)}<b>${esc(ctx.letters[q.choices.indexOf(q.answer)])}</b> <span dir="auto">${esc(q.answer)}</span></li>`).join('')}</ol>`,
};

const TRACE_MAX = 22;

/** Four-line handwriting guides, with the text dotted for tracing when given. */
function traceSvg(text, rtl) {
  const guides = '<line class="tr-top" x1="0" y1="5" x2="260" y2="5"/><line class="tr-mid" x1="0" y1="12.5" x2="260" y2="12.5"/>' +
    '<line class="tr-base" x1="0" y1="22" x2="260" y2="22"/><line class="tr-desc" x1="0" y1="28.5" x2="260" y2="28.5"/>';
  let t = '';
  if (text) {
    const est = charCount(text) * 12.4;
    const fit = est > 250 ? ' textLength="250" lengthAdjust="spacingAndGlyphs"' : '';
    t = `<text class="tr-text" x="${rtl ? 255 : 5}" y="22" direction="${rtl ? 'rtl' : 'ltr'}" text-anchor="start"${fit}>${esc(text)}</text>`;
  }
  return `<svg class="tr-svg" viewBox="0 0 260 31" role="img" aria-label="${esc(text || '')}">${guides}${t}</svg>`;
}

export const tracing = {
  id: 'tracing',
  fields: ['lines', 'copies'],
  check(s, w, c) {
    const lines = c.list(s, 'lines', w, { min: 1, max: 8, required: true });
    lines?.forEach((l, i) => {
      if (typeof l !== 'string' || !l.trim()) c.errors.push(`${w}.lines[${i}] must be non-empty text`);
      else if (charCount(l) > TRACE_MAX) c.errors.push(`${w}.lines[${i}] has ${charCount(l)} characters; a tracing line holds ${TRACE_MAX}. Split it into two lines.`);
    });
    c.num(s, 'copies', w, { min: 0, max: 3, int: true });
  },
  build: (s) => ({ lines: s.lines, copies: s.copies ?? 1 }),
  points: () => 0,
  sheet(d, s, ctx) {
    const rows = d.lines.map((l) => {
      const rtl = hasRtl(l);
      return `<div class="tr-row">${traceSvg(l, rtl)}${Array.from({ length: d.copies }, () => traceSvg('', rtl)).join('')}</div>`;
    });
    return `<div class="tr" data-split>${rows.join('')}</div>`;
  },
  key: (d, s, ctx) => `<p class="key-note">${esc(ctx.L.checkByEye)}</p>`,
};
