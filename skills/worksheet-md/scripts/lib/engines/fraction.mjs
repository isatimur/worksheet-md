// Fraction pies and bars in SVG, and seeded fractions.

const r2 = (n) => Math.round(n * 100) / 100;

/** `count` different fractions with 2 to maxParts parts, at least one part shaded and one not. */
export function generateFractions(count, maxParts, rng) {
  const all = [];
  for (let p = 2; p <= maxParts; p++) for (let s = 1; s < p; s++) all.push({ parts: p, shaded: s });
  if (count > all.length) throw new Error(`only ${all.length} different fractions have up to ${maxParts} parts; raise "maxParts" or lower "count"`);
  return rng.shuffle(all).slice(0, count);
}

/** A circle cut into `parts` equal slices, the first `shaded` slices filled, starting at 12 o'clock. */
export function pieSvg(parts, shaded, label = '') {
  const R = 44;
  if (parts === 1) {
    return `<svg class="fr fr-pie" viewBox="0 0 100 100" role="img" aria-label="${label}"><circle class="fr-part${shaded ? ' fr-on' : ''}" cx="50" cy="50" r="${R}"/></svg>`;
  }
  const slices = [];
  for (let i = 0; i < parts; i++) {
    const a0 = (i / parts) * 2 * Math.PI;
    const a1 = ((i + 1) / parts) * 2 * Math.PI;
    const x0 = r2(50 + R * Math.sin(a0));
    const y0 = r2(50 - R * Math.cos(a0));
    const x1 = r2(50 + R * Math.sin(a1));
    const y1 = r2(50 - R * Math.cos(a1));
    const large = a1 - a0 > Math.PI ? 1 : 0;
    slices.push(`<path class="fr-part${i < shaded ? ' fr-on' : ''}" d="M50 50L${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}Z"/>`);
  }
  return `<svg class="fr fr-pie" viewBox="0 0 100 100" role="img" aria-label="${label}">${slices.join('')}</svg>`;
}

/** A bar cut into `parts` equal pieces, the first `shaded` filled from the start side. */
export function barSvg(parts, shaded, label = '') {
  const w = 96 / parts;
  const cells = [];
  for (let i = 0; i < parts; i++) {
    cells.push(`<rect class="fr-part${i < shaded ? ' fr-on' : ''}" x="${r2(2 + i * w)}" y="2" width="${r2(w)}" height="15"/>`);
  }
  return `<svg class="fr fr-bar" viewBox="0 0 100 19" role="img" aria-label="${label}">${cells.join('')}</svg>`;
}
