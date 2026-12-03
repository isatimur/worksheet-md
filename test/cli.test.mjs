// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/worksheet-md/scripts/worksheet-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'worksheet-md.mjs');
const ENGINE = path.join(root, 'skills', 'worksheet-md', 'scripts', 'worksheet-md.mjs');
const example = path.join(root, 'examples', 'year-2-addition.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'worksheet-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const tiny = { title: 'T', sections: [{ kind: 'arithmetic', count: 4 }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--large-print/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', sections: [{ kind: 'clock' }], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(tiny))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme, paper and access flags apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--theme', 'montessori', '--paper', 'letter', '--large-print', '--dyslexia', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme montessori, paper US Letter, with answer key/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="doc theme-montessori lp dx"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  const nokey = run(['render', example, '--no-key', '--out', path.join(tmp, 'nokey.html')]);
  assert.match(nokey.stdout, /no answer key/);
  assert.doesNotMatch(fs.readFileSync(path.join(tmp, 'nokey.html'), 'utf8'), /data-part="key"/);
});

test('--seed gives a new worksheet; the same seed gives the same one', () => {
  const a = path.join(tmp, 'a.html');
  const b = path.join(tmp, 'b.html');
  const c = path.join(tmp, 'c.html');
  run(['render', example, '--seed', '99', '--out', a]);
  run(['render', example, '--seed', '99', '--out', b]);
  run(['render', example, '--seed', '100', '--out', c]);
  assert.equal(fs.readFileSync(a, 'utf8'), fs.readFileSync(b, 'utf8'));
  assert.notEqual(fs.readFileSync(a, 'utf8'), fs.readFileSync(c, 'utf8'));
  assert.equal(run(['render', example, '--seed']).status, 2);
});

test('render defaults the output next to the input file', () => {
  const input = write('sheet.json', tiny);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'sheet.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders three themes by default, or the ones asked for', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 theme previews \(classic, playful, minimal\)/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  run(['preview', example, '--themes', 'all', '--out', out]);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 5);
  run(['preview', example, '--themes', 'chalkboard', '--out', out]);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 1);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('an impossible puzzle exits 1 and says how to fix it', () => {
  const r = run(['render', write('hard.json', { title: 'T', sections: [{ kind: 'word-search', words: ['hippopotamus', 'cat'], size: 8 }] })]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Set "size" to 12 or more/);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
