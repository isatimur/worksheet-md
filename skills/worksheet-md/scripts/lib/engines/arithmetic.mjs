// Arithmetic drills. Deterministic from the random stream.
// Rules: no negative answers unless asked; division always has a whole answer;
// "carrying" controls carrying in addition and borrowing in subtraction.

export const OPERATIONS = ['+', '−', '×', '÷'];
const ALIASES = { '+': '+', '-': '−', '−': '−', x: '×', X: '×', '*': '×', '×': '×', '/': '÷', '÷': '÷', ':': '÷' };

/** Normalise an operation symbol; undefined when it is not one. */
export function normaliseOp(op) {
  return ALIASES[op];
}

const digits = (n) => String(Math.abs(n)).split('').reverse().map(Number);

/** True when adding a and b carries in any column. */
export function hasCarry(a, b) {
  const x = digits(a);
  const y = digits(b);
  let carry = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const s = (x[i] || 0) + (y[i] || 0) + carry;
    if (s >= 10) return true;
    carry = 0;
  }
  return false;
}

/** True when a − b (a ≥ b ≥ 0) borrows in any column. */
export function hasBorrow(a, b) {
  const x = digits(a);
  const y = digits(b);
  for (let i = 0; i < x.length; i++) if ((x[i] || 0) < (y[i] || 0)) return true;
  return false;
}

function draw(op, rng, o) {
  const { min, max } = o;
  if (op === '÷') {
    const lo = Math.max(1, min);
    if (lo > max) return null;
    const b = rng.int(lo, max);
    const q = rng.int(o.negative ? min : Math.max(0, min), max);
    return { a: b * q, b, op, answer: q };
  }
  let a = rng.int(min, max);
  let b = rng.int(min, max);
  if (op === '+') return { a, b, op, answer: a + b };
  if (op === '×') return { a, b, op, answer: a * b };
  if (!o.negative && a < b) [a, b] = [b, a];
  return { a, b, op, answer: a - b };
}

function accepts(p, o) {
  if (!o.negative && p.answer < 0) return false;
  if (o.maxAnswer !== undefined && p.answer > o.maxAnswer) return false;
  if (o.carrying !== 'any' && p.a >= 0 && p.b >= 0) {
    if (p.op === '+') {
      if ((o.carrying === 'always') !== hasCarry(p.a, p.b)) return false;
    } else if (p.op === '−' && p.a >= p.b) {
      if ((o.carrying === 'always') !== hasBorrow(p.a, p.b)) return false;
    }
  }
  return true;
}

const NEEDS = { none: 'without carrying or borrowing', always: 'with carrying or borrowing', any: '' };

/**
 * Make `count` problems. Options: operations (symbols), min and max for the
 * numbers, maxAnswer, carrying ('any' | 'none' | 'always'), negative (bool).
 * Throws an Error that says how to fix the options when no problem fits.
 */
export function generateArithmetic(options, rng) {
  const o = { count: 12, min: 0, max: 10, carrying: 'any', negative: false, ...options };
  const ops = (o.operations || ['+']).map((x) => normaliseOp(x) || x);
  const order = rng.shuffle(Array.from({ length: o.count }, (_, i) => ops[i % ops.length]));
  const seen = new Set();
  const out = [];
  for (const op of order) {
    let found = null;
    let fallback = null;
    for (let tries = 0; tries < 600 && !found; tries++) {
      const p = draw(op, rng, o);
      if (!p || !accepts(p, o)) continue;
      const key = `${p.a}${op}${p.b}`;
      if (!seen.has(key)) found = p;
      else fallback ||= p;
    }
    found ||= fallback;
    if (!found) {
      const cap = o.maxAnswer !== undefined ? ` and answers up to ${o.maxAnswer}` : '';
      throw new Error(
        `no "${op}" problem fits numbers ${o.min} to ${o.max}${cap} ${NEEDS[o.carrying]}`.trim() +
          '. Widen "min"/"max", raise "maxAnswer", or set "carrying": "any".',
      );
    }
    seen.add(`${found.a}${op}${found.b}`);
    out.push(found);
  }
  return out;
}
