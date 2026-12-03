#!/usr/bin/env node
// worksheet-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderWorksheet, renderPreview, PREVIEW_THEMES } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `worksheet-md ${VERSION}: a worksheet JSON to a printable page and its answer key

Usage:
  worksheet-md validate <worksheet.json>
  worksheet-md render   <worksheet.json> [--theme <id>] [--paper a4|letter] [--out worksheet.html]
  worksheet-md preview  <worksheet.json> [--themes a,b,c|all] [--out previews.html]
  worksheet-md pdf      <worksheet.html> [--out worksheet.pdf]      (needs Playwright)
  worksheet-md themes   [--json]
  worksheet-md help | --version

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME}; preview shows ${PREVIEW_THEMES.join(', ')})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options for render and preview:
  --large-print   Bigger text, boxes, grids and clocks.
  --dyslexia      Lexend type, wider spacing, no italics, cream paper.
  --no-key        Leave out the answer key pages (render only).
  --seed <value>  Another seed: new numbers and grids, same settings.
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'large-print', 'dyslexia', 'no-key']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the worksheet JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file, args = {}) {
  const doc = readDoc(file);
  if (args.seed !== undefined) {
    if (args.seed === true) throw new UsageError('--seed needs a value, such as --seed 7');
    if (doc && typeof doc === 'object') doc.seed = /^-?\d+$/.test(args.seed) ? Number(args.seed) : args.seed;
  }
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: notes.json -> notes.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function access(args) {
  return {
    largePrint: args['large-print'] ? true : undefined,
    dyslexia: args.dyslexia ? true : undefined,
    answerKey: args['no-key'] ? false : undefined,
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file, args);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const doc = checked(file, args);
      const t = theme || doc.theme || DEFAULT_THEME;
      const p = paper || doc.paper || DEFAULT_PAPER;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      const opts = access(args);
      write(out, renderWorksheet(doc, { theme: t, paper: p, webfonts, ...opts }));
      const key = (opts.answerKey ?? doc.answerKey) === false ? 'no answer key' : 'with answer key';
      process.stdout.write(`wrote ${out}: theme ${t}, paper ${PAPERS[p].label}, ${key}\n`);
      return;
    }
    case 'preview': {
      const raw = typeof args.themes === 'string' ? args.themes : undefined;
      const themes = raw === 'all' ? THEME_IDS : raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const doc = checked(file, args);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, webfonts, ...access(args), answerKey: undefined }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(11)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
