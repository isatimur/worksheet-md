// Render a worksheet and its answer key to one self-contained HTML file.
// The output is print-ready: @page matches the paper, and a small inline
// script flows the sections onto as many pages as they need (data-fit="ok"
// on <html> when nothing is cut off).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildWorksheet } from './build.mjs';
import { labelsFor, choiceLetters, formatNumber } from './i18n.mjs';
import { hasRtl } from './letters.mjs';
import { WIDE_KEYS } from './kinds/index.mjs';
import { BASE_CSS } from './style.mjs';

// Flow the sections onto pages. A section that does not fit moves to the next
// page; a long list splits between items; a single block too tall for a page
// shrinks a little. Runs again after web fonts load and before printing.
const FLOW_SCRIPT = `(function(){var saved=[];
function over(b){return b.scrollHeight>b.clientHeight+1;}
function shell(src){var p=src.cloneNode(false);p.classList.add('cont');var b=src.querySelector('.page-body').cloneNode(false);p.appendChild(b);var f=src.querySelector('.page-foot');if(f)p.appendChild(f.cloneNode(true));return p;}
function shrink(sec,b){var s=1;while(over(b)&&s>0.62){s=Math.round((s-0.04)*100)/100;sec.style.fontSize=s+'em';}}
function flow(part){var first=part.querySelector('.page'),page=first,bad=0,b0=first.querySelector('.page-body'),fits=[1,0.96,0.92,0.88,0.84],q,k0=1;
for(q=0;q<fits.length;q++){part.style.setProperty('--fit',String(fits[q]));if(!over(b0)){k0=fits[q];break;}}
if(over(b0))part.style.setProperty('--fit','1');part.setAttribute('data-scale',String(over(b0)?1:k0));
for(var g=0;g<80;g++){var body=page.querySelector('.page-body');if(!over(body))break;
var kids=[].slice.call(body.children),limit=body.getBoundingClientRect().bottom+0.5,idx=-1,i;
for(i=0;i<kids.length;i++){if(kids[i].getBoundingClientRect().bottom>limit){idx=i;break;}}
if(idx<0)idx=kids.length-1;
var next=shell(first),nb=next.querySelector('.page-body');
if(idx===0){var sec=kids[0],list=sec.querySelector('[data-split]'),items=list?[].slice.call(list.children):[],cut=-1;
for(i=1;i<items.length;i++){if(items[i].getBoundingClientRect().bottom>limit){cut=i;break;}}
if(cut>0){var cl=sec.cloneNode(false),hd=sec.querySelector('.sec-head');if(hd){var h=hd.cloneNode(true);h.classList.add('is-cont');var t=h.querySelector('.sec-title');if(t)t.setAttribute('data-cont',part.getAttribute('data-cont')||'');cl.appendChild(h);}
var l2=list.cloneNode(false);cl.appendChild(l2);for(i=cut;i<items.length;i++)l2.appendChild(items[i]);nb.appendChild(cl);idx=1;}
else{for(i=1;i<kids.length;i++)nb.appendChild(kids[i]);shrink(sec,body);if(over(body))bad++;if(!nb.children.length)break;page.after(next);page=next;continue;}}
for(i=idx;i<kids.length;i++)nb.appendChild(kids[i]);page.after(next);page=next;}
var pages=part.querySelectorAll('.page');pages.forEach(function(p,k){var n=p.querySelector('.page-no');if(n)n.textContent=(k+1)+' / '+pages.length;if(over(p.querySelector('.page-body')))bad++;});
part.setAttribute('data-pages',String(pages.length));return bad;}
function run(){var parts=document.querySelectorAll('.part'),bad=0,total=0;
parts.forEach(function(p,i){if(saved[i]===undefined)saved[i]=p.innerHTML;else p.innerHTML=saved[i];});
parts.forEach(function(p){bad+=flow(p);total+=Number(p.getAttribute('data-pages'));});
var r=document.documentElement,s=document.querySelector('.part[data-part=sheet]'),k=document.querySelector('.part[data-part=key]');
r.setAttribute('data-pages',String(total));r.setAttribute('data-sheet-pages',s?s.getAttribute('data-pages'):'0');r.setAttribute('data-key-pages',k?k.getAttribute('data-pages'):'0');
r.setAttribute('data-fit',bad?'overflow':'ok');}
run();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(run);addEventListener('load',run);addEventListener('beforeprint',run);})();`;

const EXTRA_FONTS = {
  dyslexia: 'Lexend:wght@400;500;600;700',
  trace: 'Andika:wght@400;700',
  arabic: 'Noto+Naskh+Arabic:wght@400;600;700',
};

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(families) {
  const list = [...new Set(families)];
  if (!list.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${list.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

function context(doc) {
  const lang = doc.lang || 'en';
  return { lang, L: labelsFor(lang, doc.labels), letters: choiceLetters(lang), fmt: (n) => formatNumber(n, lang) };
}

function sectionHead(s, i, ctx, points) {
  const title = s.section.title ? `<h2 class="sec-title" dir="auto">${esc(s.section.title)}</h2>` : '';
  const instr = s.section.instructions ? `<p class="sec-instr" dir="auto">${esc(s.section.instructions)}</p>` : '';
  const pts = points && s.points ? `<span class="sec-pts" dir="ltr">/${s.points}</span>` : '';
  return `<header class="sec-head"><span class="sec-no">${i + 1}</span><div class="sec-titles">${title}${instr}</div>${pts}</header>`;
}

function sheetHead(doc, built, ctx) {
  const L = ctx.L;
  const meta = [doc.subject, doc.level].filter(Boolean).map((m) => `<span dir="auto">${esc(m)}</span>`).join('');
  const header = doc.header || ['name', 'date', 'score'];
  const fields = header.map((f) => f === 'score'
    ? `<div class="fld fld-score"><span class="fld-l">${esc(L.score)}</span><span class="fld-line"></span><span class="fld-of" dir="ltr">/ ${built.total}</span></div>`
    : `<div class="fld fld-${f}"><span class="fld-l">${esc(L[f])}</span><span class="fld-line"></span></div>`).join('');
  return `<header class="sheet-head">${meta ? `<p class="sh-meta">${meta}</p>` : ''}<h1 class="sh-title" dir="auto">${esc(doc.title)}</h1>` +
    `${fields ? `<div class="sh-fields">${fields}</div>` : ''}${doc.instructions ? `<p class="sh-instr" dir="auto">${esc(doc.instructions)}</p>` : ''}</header>`;
}

function keyHead(doc, built, ctx) {
  const meta = [doc.subject, doc.level].filter(Boolean).map((m) => `<span dir="auto">${esc(m)}</span>`).join('');
  return `<header class="key-head"><p class="kh-tag"><span>${esc(ctx.L.answerKey)}</span><span>${esc(ctx.L.teacherCopy)}</span></p>` +
    `<h1 class="kh-title" dir="auto">${esc(doc.title)}</h1><p class="kh-meta">${meta}<span>${esc(ctx.L.score)} <bdi>/ ${built.total}</bdi></span></p></header>`;
}

function foot(doc) {
  return `<footer class="page-foot"><span dir="auto">${doc.footer ? esc(doc.footer) : ''}</span><span class="page-no" dir="ltr"></span></footer>`;
}

/** One document: the worksheet pages and, unless turned off, the answer key pages. */
function documentHtml(doc, built, theme, ctx, { key = true } = {}) {
  const cls = ['doc', `theme-${theme.id}`, doc.largePrint ? 'lp' : '', doc.dyslexia ? 'dx' : ''].filter(Boolean).join(' ');
  const secs = built.sections.map((s, i) =>
    `<section class="sec kind-${s.section.kind}">${sectionHead(s, i, ctx, true)}<div class="sec-body">${s.kind.sheet(s.data, s.section, ctx)}</div></section>`).join('\n');
  const sheet = `<div class="part" data-part="sheet" data-cont="${esc(ctx.L.continued)}"><article class="page page-sheet">${sheetHead(doc, built, ctx)}<div class="page-body">${secs}</div>${foot(doc)}</article></div>`;
  let keyPart = '';
  if (key) {
    const ks = built.sections.map((s, i) =>
      `<section class="sec key-sec kind-${s.section.kind}${WIDE_KEYS.has(s.section.kind) ? ' key-wide' : ''}">${sectionHead(s, i, ctx, false)}<div class="sec-body">${s.kind.key(s.data, s.section, ctx)}</div></section>`).join('\n');
    keyPart = `<div class="part" data-part="key" data-cont="${esc(ctx.L.continued)}"><article class="page page-key">${keyHead(doc, built, ctx)}<div class="page-body">${ks}</div>${foot(doc)}</article></div>`;
  }
  return `<div class="${cls}">${sheet}${keyPart}</div>`;
}

function fontsFor(doc, themes) {
  const text = JSON.stringify(doc);
  const extra = [];
  if (doc.dyslexia) extra.push(EXTRA_FONTS.dyslexia);
  if (doc.sections.some((s) => s.kind === 'tracing')) extra.push(EXTRA_FONTS.trace);
  if (hasRtl(text)) extra.push(EXTRA_FONTS.arabic);
  return [...themes.flatMap((t) => t.fonts), ...extra];
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(fontsFor(doc, themes)) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--w:${paper.w}mm;--h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FLOW_SCRIPT}</script>
</body>
</html>
`;
}

/** Apply CLI options over the document's own settings. */
function withOptions(doc, { largePrint, dyslexia, answerKey } = {}) {
  return {
    ...doc,
    largePrint: largePrint ?? doc.largePrint,
    dyslexia: dyslexia ?? doc.dyslexia,
    answerKey: answerKey ?? doc.answerKey,
  };
}

/** Render the worksheet and its answer key. Options override the document's theme, paper and access settings. */
export function renderWorksheet(input, { theme, paper, webfonts = true, ...opts } = {}) {
  const doc = withOptions(input, opts);
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const built = buildWorksheet(doc);
  const body = documentHtml(doc, built, t, context(doc), { key: doc.answerKey !== false });
  return page({ doc, themes: [t], paper: p, body, webfonts });
}

export const PREVIEW_THEMES = ['classic', 'playful', 'minimal'];

/** Render the first worksheet page in several themes side by side, for the user to pick one. */
export function renderPreview(input, { themes = PREVIEW_THEMES, paper, webfonts = true, ...opts } = {}) {
  const doc = withOptions(input, opts);
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const built = buildWorksheet(doc);
  const ctx = context(doc);
  const body = `<div class="previews">${list
    .map((t) => `<figure class="preview">${documentHtml(doc, built, t, ctx, { key: false })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return page({ doc, themes: list, paper: p, body, webfonts });
}
