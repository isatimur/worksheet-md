// Build a worksheet: run every section's engine on its own seeded stream.
// The result holds everything the renderer needs, answers included.

import { KINDS } from './kinds/index.mjs';
import { makeRng } from './rng.mjs';

export const DEFAULT_SEED = 1;

/** Returns { sections: [{ index, section, kind, data, points }], total }. Throws with the section path on engine errors. */
export function buildWorksheet(doc) {
  const seed = doc.seed ?? DEFAULT_SEED;
  const ctx = { lang: doc.lang || 'en' };
  const sections = doc.sections.map((section, index) => {
    const kind = KINDS[section.kind];
    const rng = makeRng(seed, index, section.kind);
    let data;
    try {
      data = kind.build(section, rng, ctx);
    } catch (e) {
      throw new Error(`sections[${index}] (${section.kind}): ${e.message}`);
    }
    return { index, section, kind, data, points: kind.points(data) };
  });
  return { sections, total: sections.reduce((t, s) => t + s.points, 0) };
}
