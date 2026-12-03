// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require:
//   - the PDF has exactly the pages the layout made (no blank or split pages),
//   - nothing is cut off (data-fit="ok"),
//   - the worksheet fits one page and the answer key one page, at a readable size.
// Large print and dyslexia mode may take more pages; they must still fit and match.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderWorksheet } from '../skills/worksheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/worksheet-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/worksheet-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/worksheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// The design target for the examples at normal size: one worksheet page, one key page.
const SHEET_PAGES = 1;
const KEY_PAGES = 1;
// Large print and dyslexia mode may flow onto more pages, up to this many.
const MAX_ACCESS_PAGES = 4;
// The flow script may shrink a page to keep it on one sheet; never below this.
const MIN_SCALE = 0.84;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const jobs = [];
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const name = path.basename(file, '.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) jobs.push({ name: `${name}-${theme}-${paper}`, doc: { ...doc, largePrint: false, dyslexia: false }, theme, paper, strict: true });
  }
  for (const [mode, opts] of [['large', { largePrint: true }], ['dyslexia', { dyslexia: true }]]) {
    jobs.push({ name: `${name}-${doc.theme}-${mode}`, doc: { ...doc, largePrint: false, dyslexia: false, ...opts }, theme: doc.theme, paper: doc.paper || 'a4', strict: false });
  }
}

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
for (const job of jobs) {
  const html = path.join(outDir, `${job.name}.html`);
  writeFileSync(html, renderWorksheet(job.doc, { theme: job.theme, paper: job.paper }));
  await openCard(page, html);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const info = await page.evaluate(() => {
    const d = document.documentElement.dataset;
    const scales = [...document.querySelectorAll('.part')].map((p) => Number(p.dataset.scale || 1));
    return { fit: d.fit, pages: Number(d.pages), sheet: Number(d.sheetPages), key: Number(d.keyPages), scale: Math.min(...scales) };
  });
  const pdf = await page.pdf({ path: path.join(outDir, `${job.name}.pdf`), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const printed = countPdfPages(pdf);
  const problems = [];
  if (printed !== info.pages) problems.push(`PDF has ${printed} pages, layout made ${info.pages}`);
  if (info.fit !== 'ok') problems.push(`fit=${info.fit}`);
  if (info.scale < MIN_SCALE) problems.push(`scale ${info.scale} < ${MIN_SCALE}`);
  if (job.strict && (info.sheet !== SHEET_PAGES || info.key !== KEY_PAGES)) problems.push(`sheet ${info.sheet} + key ${info.key}, want ${SHEET_PAGES} + ${KEY_PAGES}`);
  if (!job.strict && info.sheet > MAX_ACCESS_PAGES) problems.push(`sheet takes ${info.sheet} pages`);
  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${job.name}: ${printed} pages (sheet ${info.sheet}, key ${info.key}), scale ${info.scale}${problems.length ? ` · ${problems.join('; ')}` : ''}`);
}
await browser.close();
console.log(failures ? `${failures} of ${jobs.length} layouts failed` : `all ${jobs.length} layouts print as laid out, nothing cut off (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
