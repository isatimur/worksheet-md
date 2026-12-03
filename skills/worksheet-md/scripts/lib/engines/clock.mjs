// Clock faces in SVG with correct hand angles, and seeded times.

/** Hand angles in degrees, clockwise from 12. The hour hand moves with the minutes. */
export function handAngles(h, m) {
  return { hour: ((h % 12) + m / 60) * 30, minute: (m % 60) * 6 };
}

/** The tip of a hand of length len at angle deg on a face centred at (50, 50). */
export function handTip(deg, len) {
  const rad = (deg * Math.PI) / 180;
  const r2 = (n) => Math.round(n * 100) / 100;
  return { x: r2(50 + len * Math.sin(rad)), y: r2(50 - len * Math.cos(rad)) };
}

const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/** Parse "H:MM" (0:00 to 23:59). Returns { h, m } or null. */
export function parseTime(text) {
  const m = TIME.exec(String(text ?? '').trim());
  return m ? { h: Number(m[1]), m: Number(m[2]) } : null;
}

export const PRECISIONS = { hour: 60, half: 30, quarter: 15, five: 5, minute: 1 };

/** `count` different times on a 12-hour clock, minutes in steps of the precision. */
export function generateTimes(count, precision, rng) {
  const step = PRECISIONS[precision];
  const all = [];
  for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += step) all.push({ h, m });
  if (count > all.length) throw new Error(`only ${all.length} different times exist at "${precision}" precision; ask for ${all.length} or fewer`);
  return rng.shuffle(all).slice(0, count);
}

/** Time as text: "3:05". */
export function timeText({ h, m }) {
  return `${h}:${String(m).padStart(2, '0')}`;
}

const r2 = (n) => Math.round(n * 100) / 100;

/** A clock face. With hands: false, the child draws the hands. */
export function clockSvg({ h, m }, { hands = true, label = '' } = {}) {
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const a = (i * 6 * Math.PI) / 180;
    const r1 = big ? 39.5 : 42;
    ticks.push(`<line class="ck-tick${big ? ' ck-big' : ''}" x1="${r2(50 + r1 * Math.sin(a))}" y1="${r2(50 - r1 * Math.cos(a))}" x2="${r2(50 + 45 * Math.sin(a))}" y2="${r2(50 - 45 * Math.cos(a))}"/>`);
  }
  const nums = [];
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 * Math.PI) / 180;
    nums.push(`<text class="ck-num" x="${r2(50 + 32 * Math.sin(a))}" y="${r2(50 - 32 * Math.cos(a))}">${n}</text>`);
  }
  let handsSvg = '';
  if (hands) {
    const { hour, minute } = handAngles(h, m);
    const ht = handTip(hour, 21);
    const mt = handTip(minute, 33);
    handsSvg = `<line class="ck-hand ck-hour" data-angle="${r2(hour)}" x1="50" y1="50" x2="${ht.x}" y2="${ht.y}"/>` +
      `<line class="ck-hand ck-minute" data-angle="${r2(minute)}" x1="50" y1="50" x2="${mt.x}" y2="${mt.y}"/>`;
  }
  return `<svg class="clock" viewBox="0 0 100 100" role="img" aria-label="${label}">` +
    `<circle class="ck-face" cx="50" cy="50" r="47"/>${ticks.join('')}${nums.join('')}${handsSvg}<circle class="ck-pin" cx="50" cy="50" r="2.6"/></svg>`;
}
