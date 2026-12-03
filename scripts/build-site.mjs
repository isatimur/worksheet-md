// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<example>.jpg               page 1 of every example, in its own theme
//   site/shots/<example>-key.jpg           the answer key, for the examples in KEY_SHOTS
//   site/shots/theme-<theme>.jpg           the GALLERY example in every theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderWorksheet } from '../skills/worksheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/worksheet-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/worksheet-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/worksheet-md/';
const KEY_SHOTS = ['spanish-animals', 'science-crossword'];
// The themes gallery shows this one example in every theme.
const GALLERY = 'spanish-animals';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
if (!process.argv.includes('--no-shots')) rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const own = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderWorksheet(doc, { theme }));
    pages.push({ out, name, theme });
    if (theme === doc.theme) own.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 1.25 });
  const gallery = pages.filter((p) => p.name === GALLERY && p.theme !== own.find((o) => o.name === GALLERY)?.theme);
  for (const p of [...own, ...gallery]) {
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: a section does not fit the page`);
    const isOwn = own.includes(p);
    const shots = [];
    if (isOwn) shots.push([`${p.name}.jpg`, '.part[data-part=sheet] .page']);
    if (p.name === GALLERY) shots.push([`theme-${p.theme}.jpg`, '.part[data-part=sheet] .page']);
    if (isOwn && KEY_SHOTS.includes(p.name)) shots.push([`${p.name}-key.jpg`, '.part[data-part=key] .page']);
    for (const [name, selector] of shots) {
      await (await page.$(selector)).screenshot({ path: path.join(shotDir, name), type: 'jpeg', quality: 82 });
      console.log(`shot site/shots/${name} (${p.theme})`);
    }
  }
  await browser.close();
}
