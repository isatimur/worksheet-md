// Number lines: ticks from start to end, some labels left blank, and an
// optional jump ("start at 4, jump 3"). Deterministic from the random stream.

export const MAX_TICKS = 21;

const round = (n) => Math.round(n * 1e6) / 1e6;
const near = (a, b) => Math.abs(a - b) < 1e-6;

/** The tick values of a line, or an error message. */
export function tickValues({ start, end, step = 1 }) {
  if (!(step > 0)) return { error: '"step" must be more than 0' };
  if (!(end > start)) return { error: '"end" must be more than "start"' };
  const n = (end - start) / step;
  if (!near(n, Math.round(n))) return { error: `"end" − "start" must be a whole number of steps of ${step}` };
  if (Math.round(n) + 1 > MAX_TICKS) return { error: `a line holds at most ${MAX_TICKS} ticks; this one needs ${Math.round(n) + 1}. Use a bigger "step".` };
  return { values: Array.from({ length: Math.round(n) + 1 }, (_, i) => round(start + i * step)) };
}

const onLine = (values, v) => values.some((x) => near(x, v));

/**
 * Build one line: { values, blanks, jump } where blanks are the values to hide
 * and jump is { from, by, to } or null. Throws an Error that says how to fix it.
 */
export function buildNumberLine(line, rng) {
  const { values, error } = tickValues(line);
  if (error) throw new Error(error);
  let blanks = [];
  if (Array.isArray(line.blanks)) {
    for (const b of line.blanks) if (!onLine(values, b)) throw new Error(`blank ${b} is not a tick on the line (${values[0]} to ${values.at(-1)}, step ${line.step ?? 1})`);
    blanks = line.blanks.map(round);
  } else if (line.hide) {
    const inner = values.slice(1, -1);
    if (line.hide > inner.length) throw new Error(`"hide" is ${line.hide} but the line has only ${inner.length} inner ticks`);
    blanks = rng.shuffle(inner).slice(0, line.hide).sort((a, b) => a - b);
  }
  let jump = null;
  if (line.jump) {
    const { from, by } = line.jump;
    const to = round(from + by);
    if (!onLine(values, from) || !onLine(values, to)) throw new Error(`the jump from ${from} by ${by} lands on ${to}, which is off the line`);
    jump = { from: round(from), by: round(by), to };
  }
  return { values, blanks, jump };
}
