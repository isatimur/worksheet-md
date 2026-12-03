// Number kinds: arithmetic, number-line, clock and fraction.
// Each kind checks its fields, builds its data from the seeded stream, and
// renders the worksheet body and the answer key. Every user string is escaped.

import { esc } from '../text.mjs';
import { generateArithmetic, normaliseOp, OPERATIONS } from '../engines/arithmetic.mjs';
import { buildNumberLine, tickValues } from '../engines/numberline.mjs';
import { clockSvg, generateTimes, parseTime, timeText, PRECISIONS } from '../engines/clock.mjs';
import { generateFractions, pieSvg, barSvg } from '../engines/fraction.mjs';

const n = (i) => `<span class="q-n">${i + 1}</span>`;
const ltr = (html) => `<span class="math" dir="ltr">${html}</span>`;

export const arithmetic = {
  id: 'arithmetic',
  fields: ['operations', 'count', 'min', 'max', 'maxAnswer', 'carrying', 'negative', 'layout', 'columns'],
  check(s, w, c) {
    const ops = c.list(s, 'operations', w, { min: 1, max: 4 });
    if (ops) ops.forEach((op, i) => { if (!normaliseOp(op)) c.errors.push(`${w}.operations[${i}] is ${JSON.stringify(op)}; use +, -, x or / (or ${OPERATIONS.join(' ')})`); });
    c.num(s, 'count', w, { min: 1, max: 60, int: true });
    const neg = s.negative === true;
    c.num(s, 'min', w, { min: neg ? -999999 : 0, max: 999999, int: true });
    c.num(s, 'max', w, { min: neg ? -999999 : 0, max: 999999, int: true });
    c.num(s, 'maxAnswer', w, { min: neg ? -9999999 : 0, max: 99999999, int: true });
    if (Number.isInteger(s.min) && Number.isInteger(s.max) && s.min > s.max) c.errors.push(`${w}: "min" (${s.min}) is more than "max" (${s.max})`);
    c.oneOf(s, 'carrying', w, ['any', 'none', 'always']);
    c.bool(s, 'negative', w);
    c.oneOf(s, 'layout', w, ['row', 'column']);
    c.num(s, 'columns', w, { min: 1, max: 6, int: true });
  },
  build: (s, rng) => ({ problems: generateArithmetic({ ...s, operations: s.operations || ['+'] }, rng) }),
  points: (d) => d.problems.length,
  sheet(d, s, ctx) {
    const f = ctx.fmt;
    const col = s.layout === 'column';
    const cols = s.columns || (col ? 5 : 3);
    const width = Math.max(...d.problems.flatMap((p) => [f(p.a).length, f(p.b).length + 1, f(p.answer).length]));
    const items = d.problems.map((p, i) => col
      ? `<li class="ar-item">${n(i)}<span class="ar-stack" dir="ltr" style="--w:${width + 1}ch"><span>${f(p.a)}</span><span class="ar-bot"><span class="op">${p.op}</span>${f(p.b)}</span><span class="ar-ans"></span></span></li>`
      : `<li class="ar-item">${n(i)}${ltr(`${f(p.a)} <span class="op">${p.op}</span> ${f(p.b)} <span class="op">=</span>`)}<span class="ans-box"></span></li>`);
    return `<ol class="ar ${col ? 'ar-column' : 'ar-row'}" data-split style="--cols:${cols}">${items.join('')}</ol>`;
  },
  key: (d, s, ctx) => `<ol class="key-list key-cols">${d.problems.map((p, i) => `<li>${n(i)}${ltr(`${ctx.fmt(p.a)} ${p.op} ${ctx.fmt(p.b)} = <b>${ctx.fmt(p.answer)}</b>`)}</li>`).join('')}</ol>`,
};

export const numberLine = {
  id: 'number-line',
  fields: ['lines'],
  check(s, w, c) {
    const lines = c.list(s, 'lines', w, { min: 1, max: 8, required: true });
    lines?.forEach((l, i) => {
      const lw = `${w}.lines[${i}]`;
      if (!c.isObj(l)) return void c.errors.push(`${lw} must be an object with start, end and step`);
      c.unknown(l, ['start', 'end', 'step', 'blanks', 'hide', 'jump'], lw);
      const ok = [c.num(l, 'start', lw, { required: true, min: -1e6, max: 1e6 }), c.num(l, 'end', lw, { required: true, min: -1e6, max: 1e6 })].every(Boolean);
      if (l.step !== undefined) c.num(l, 'step', lw, { min: 0.000001, max: 1e6 });
      if (ok) {
        const { error } = tickValues(l);
        if (error) c.errors.push(`${lw}: ${error}`);
      }
      const blanks = c.list(l, 'blanks', lw, { max: 20 });
      blanks?.forEach((b, j) => { if (typeof b !== 'number') c.errors.push(`${lw}.blanks[${j}] must be a number`); });
      c.num(l, 'hide', lw, { min: 1, max: 19, int: true });
      if (l.blanks && l.hide) c.errors.push(`${lw}: use "blanks" or "hide", not both`);
      if (l.jump !== undefined) {
        if (!c.isObj(l.jump)) c.errors.push(`${lw}.jump must be { "from": 4, "by": 3 }`);
        else {
          c.unknown(l.jump, ['from', 'by'], `${lw}.jump`);
          c.num(l.jump, 'from', `${lw}.jump`, { required: true });
          c.num(l.jump, 'by', `${lw}.jump`, { required: true });
        }
      }
    });
  },
  build: (s, rng) => ({ lines: s.lines.map((l) => buildNumberLine(l, rng)) }),
  points: (d) => d.lines.reduce((t, l) => t + l.blanks.length + (l.jump ? 1 : 0), 0),
  sheet: (d, s, ctx) => `<div class="nl" data-split>${d.lines.map((l, i) => lineHtml(l, i, ctx, false)).join('')}</div>`,
  key: (d, s, ctx) => `<div class="nl nl-key">${d.lines.map((l, i) => lineHtml(l, i, ctx, true)).join('')}</div>`,
};

const near = (a, b) => Math.abs(a - b) < 1e-6;

function lineHtml(l, i, ctx, key) {
  const { values, blanks, jump } = l;
  const X0 = 12;
  const X1 = 228;
  const Y = jump ? 22 : 12;
  const x = (k) => X0 + ((X1 - X0) * k) / (values.length - 1);
  const xv = (v) => x(values.findIndex((t) => near(t, v)));
  const r = (v) => Math.round(v * 100) / 100;
  const parts = [`<line class="nl-axis" x1="4" y1="${Y}" x2="236" y2="${Y}"/>`,
    `<path class="nl-arrow" d="M4 ${Y}l4 -2.6v5.2z M236 ${Y}l-4 -2.6v5.2z"/>`];
  values.forEach((v, k) => {
    const hidden = blanks.some((b) => near(b, v));
    parts.push(`<line class="nl-tick" x1="${r(x(k))}" y1="${Y - 3.4}" x2="${r(x(k))}" y2="${Y + 3.4}"/>`);
    if (hidden && !key) parts.push(`<rect class="nl-box" x="${r(x(k) - 6.5)}" y="${Y + 5.4}" width="13" height="9" rx="1.4"/>`);
    else parts.push(`<text class="nl-label${hidden ? ' nl-fill' : ''}" x="${r(x(k))}" y="${Y + 11}">${esc(ctx.fmt(v))}</text>`);
  });
  if (jump) {
    const a = xv(jump.from);
    const b = xv(jump.to);
    const top = Y - 4 - Math.min(15, 6 + Math.abs(b - a) * 0.2);
    const dir = b > a ? -1 : 1;
    parts.push(`<path class="nl-jump" d="M${r(a)} ${Y - 2}Q${r((a + b) / 2)} ${r(top)} ${r(b)} ${Y - 2}"/>`);
    parts.push(`<path class="nl-head" d="M${r(b)} ${Y - 1.6}l${dir * 3.2} -3.4l${dir * -0.2} 3.9z"/>`);
    parts.push(`<text class="nl-step" x="${r((a + b) / 2)}" y="${r((top + Y) / 2 - 1.5)}">${jump.by < 0 ? '−' : '+'}${esc(ctx.fmt(Math.abs(jump.by)))}</text>`);
  }
  const h = Y + 17;
  const svg = `<svg class="nl-svg" viewBox="0 0 240 ${h}" style="--h:${h}" role="img" aria-label="${esc(`${ctx.fmt(values[0])} – ${ctx.fmt(values.at(-1))}`)}">${parts.join('')}</svg>`;
  const q = jump
    ? `<p class="nl-q">${ltr(`${esc(ctx.fmt(jump.from))} ${jump.by < 0 ? '−' : '+'} ${esc(ctx.fmt(Math.abs(jump.by)))} = ${key ? `<b>${esc(ctx.fmt(jump.to))}</b>` : '<span class="ans-box"></span>'}`)}</p>`
    : '';
  return `<div class="nl-item">${n(i)}<div class="nl-body">${svg}${q}</div></div>`;
}

export const clock = {
  id: 'clock',
  fields: ['times', 'count', 'precision', 'mode'],
  check(s, w, c) {
    const times = c.list(s, 'times', w, { min: 1, max: 16 });
    times?.forEach((t, i) => { if (!parseTime(t)) c.errors.push(`${w}.times[${i}] is ${JSON.stringify(t)}; write a time as "H:MM", such as "3:30"`); });
    c.num(s, 'count', w, { min: 1, max: 16, int: true });
    if (!s.times && s.count === undefined) c.errors.push(`${w}: give "times" (such as ["3:00", "7:30"]) or a "count" of times to make`);
    if (s.times && s.count !== undefined) c.errors.push(`${w}: use "times" or "count", not both`);
    c.oneOf(s, 'precision', w, Object.keys(PRECISIONS));
    c.oneOf(s, 'mode', w, ['read', 'draw']);
  },
  build: (s, rng) => ({ times: s.times ? s.times.map(parseTime) : generateTimes(s.count, s.precision || 'half', rng) }),
  points: (d) => d.times.length,
  sheet(d, s) {
    const draw = s.mode === 'draw';
    return `<ol class="ck ${draw ? 'ck-draw' : 'ck-read'}" data-split>${d.times.map((t, i) => `<li class="ck-item">${n(i)}${clockSvg(t, { hands: !draw, label: draw ? '' : '' })}${draw ? `<span class="ck-time" dir="ltr">${timeText(t)}</span>` : '<span class="ck-write" dir="ltr"><span class="ans-box"></span>:<span class="ans-box"></span></span>'}</li>`).join('')}</ol>`;
  },
  key(d, s) {
    if (s.mode === 'draw') return `<ol class="ck ck-key">${d.times.map((t, i) => `<li class="ck-item">${n(i)}${clockSvg(t, { label: timeText(t) })}<span class="ck-time" dir="ltr">${timeText(t)}</span></li>`).join('')}</ol>`;
    return `<ol class="key-list key-cols">${d.times.map((t, i) => `<li>${n(i)}<b dir="ltr">${timeText(t)}</b></li>`).join('')}</ol>`;
  },
};

const frac = (top, bottom) => `<span class="frac" dir="ltr"><span>${top}</span><span>${bottom}</span></span>`;

export const fraction = {
  id: 'fraction',
  fields: ['items', 'count', 'maxParts', 'mode', 'shape'],
  check(s, w, c) {
    const items = c.list(s, 'items', w, { min: 1, max: 16 });
    items?.forEach((it, i) => {
      const iw = `${w}.items[${i}]`;
      if (!c.isObj(it)) return void c.errors.push(`${iw} must be { "parts": 4, "shaded": 3 }`);
      c.unknown(it, ['parts', 'shaded'], iw);
      const ok = c.num(it, 'parts', iw, { min: 1, max: 16, int: true, required: true });
      if (c.num(it, 'shaded', iw, { min: 0, max: 16, int: true, required: true }) && ok && it.shaded > it.parts) {
        c.errors.push(`${iw}: "shaded" (${it.shaded}) is more than "parts" (${it.parts})`);
      }
    });
    c.num(s, 'count', w, { min: 1, max: 16, int: true });
    c.num(s, 'maxParts', w, { min: 2, max: 12, int: true });
    if (!s.items && s.count === undefined) c.errors.push(`${w}: give "items" (such as [{ "parts": 4, "shaded": 1 }]) or a "count" to make`);
    if (s.items && s.count !== undefined) c.errors.push(`${w}: use "items" or "count", not both`);
    c.oneOf(s, 'mode', w, ['name', 'shade']);
    c.oneOf(s, 'shape', w, ['pie', 'bar']);
  },
  build: (s, rng) => ({ items: s.items ? s.items.map((x) => ({ parts: x.parts, shaded: x.shaded })) : generateFractions(s.count, s.maxParts || 8, rng) }),
  points: (d) => d.items.length,
  sheet(d, s) {
    const shade = s.mode === 'shade';
    const draw = s.shape === 'bar' ? barSvg : pieSvg;
    const box = '<span class="ans-box"></span>';
    return `<ol class="fr-list fr-list-${s.shape || 'pie'}" data-split>${d.items.map((x, i) => `<li class="fr-item">${n(i)}${draw(x.parts, shade ? 0 : x.shaded)}${shade ? frac(x.shaded, x.parts) : frac(box, box)}</li>`).join('')}</ol>`;
  },
  key(d, s) {
    const draw = s.shape === 'bar' ? barSvg : pieSvg;
    if (s.mode === 'shade') return `<ol class="fr-list fr-key fr-list-${s.shape || 'pie'}">${d.items.map((x, i) => `<li class="fr-item">${n(i)}${draw(x.parts, x.shaded, `${x.shaded}/${x.parts}`)}${frac(x.shaded, x.parts)}</li>`).join('')}</ol>`;
    return `<ol class="key-list key-cols">${d.items.map((x, i) => `<li>${n(i)}<b>${frac(x.shaded, x.parts)}</b></li>`).join('')}</ol>`;
  },
};
