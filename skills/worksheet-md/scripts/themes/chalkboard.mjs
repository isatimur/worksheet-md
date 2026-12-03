// Chalkboard: a green board in a wooden frame. Cabin Sketch headings,
// Patrick Hand text, chalk-white lines, yellow and pink chalk for accents.
// It uses a lot of ink; it is at its best on screen, a projector or a wall.

const DUST = 'radial-gradient(ellipse 60% 40% at 18% 12%,rgba(255,255,255,.07),transparent 70%),' +
  'radial-gradient(ellipse 50% 35% at 85% 78%,rgba(255,255,255,.06),transparent 70%),' +
  'radial-gradient(ellipse 40% 30% at 70% 30%,rgba(255,255,255,.035),transparent 70%)';

export default {
  id: 'chalkboard',
  label: 'Chalkboard',
  mood: 'A green board in a wooden frame: sketchy chalk headings and yellow chalk accents.',
  fonts: ['Cabin+Sketch:wght@400;700', 'Patrick+Hand'],
  css: `
.theme-chalkboard{--paper:#1e3a2d;--paper-art:${DUST};--ink:#f4f1e6;--soft:#c3d1c6;--line:rgba(244,241,230,.4);--line-strong:#f4f1e6;--accent:#ffd866;--pink:#ff9fb4;--tile:rgba(255,255,255,.06);
  --box:rgba(255,255,255,.04);--cell:rgba(255,255,255,.05);--shade:#ffd866;--hit:#ff9fb4;--hand:#f4f1e6;--trace:#dfe6dd;--key:#ffd866;--clock-face:rgba(255,255,255,.05);
  --f-head:"Cabin Sketch","Noto Naskh Arabic","Chalkboard SE",system-ui,sans-serif;--f-body:"Patrick Hand","Noto Naskh Arabic","Chalkboard SE",system-ui,sans-serif;
  --f-num:"Patrick Hand","Noto Naskh Arabic","Chalkboard SE",system-ui,sans-serif;--f-grid:"Patrick Hand","Noto Naskh Arabic",system-ui,sans-serif;--f-trace:"Andika","Noto Naskh Arabic",system-ui,sans-serif;
  --pad-t:14mm;--pad-x:16mm;--pad-b:10.5mm;--gap:1.3em;--rule-w:1.4px;--box-r:.35em;--fs-k:1}
.theme-chalkboard.dx{--pink:#a3324f}
.theme-chalkboard .page{line-height:1.32;box-shadow:inset 0 0 0 5.5mm #7a4b29,inset 0 0 0 6.2mm #573418,inset 0 0 0 7mm rgba(0,0,0,.22),0 16px 40px rgba(0,0,0,.25)}
.theme-chalkboard .page::after{content:"";position:absolute;left:16%;right:16%;bottom:5.5mm;height:2.2mm;background:#8b5a33;border-radius:1mm 1mm 0 0}
.theme-chalkboard .sh-meta{color:var(--pink);font-family:var(--f-body);font-size:.9em;letter-spacing:.1em}
.theme-chalkboard .sh-title{font-weight:700;font-size:2.7em;line-height:1}
.theme-chalkboard .sheet-head{padding-bottom:.9em;border-bottom:1.6px dashed var(--line)}
.theme-chalkboard .fld-l{font-size:.95em;color:var(--accent)}
.theme-chalkboard .fld-line{border-bottom-style:dashed}
.theme-chalkboard .sec-no{width:1.8em;height:1.8em;border:1.6px solid var(--accent);border-radius:50%;color:var(--accent);font-size:1.05em;font-family:var(--f-head)}
.theme-chalkboard .sec-title{font-weight:700;font-size:1.32em}
.theme-chalkboard .ans-box{border-style:dashed}
.theme-chalkboard .ar-bot{border-bottom-color:var(--ink)}
.theme-chalkboard .ws-l{font-weight:400;font-size:6.6px}
.theme-chalkboard .ws-hit{opacity:.5}
.theme-chalkboard .cw-cell{stroke:var(--ink);stroke-width:.5}
.theme-chalkboard .fr-part{stroke:var(--ink);fill:var(--box)}
.theme-chalkboard .fr-on{fill:var(--shade)}
.theme-chalkboard .ck-face{stroke:var(--ink)}
.theme-chalkboard .mt li{border-style:dashed}
.theme-chalkboard .kh-tag{color:var(--pink)}
.theme-chalkboard .kh-title{font-weight:700;font-size:2em}
.theme-chalkboard .key-head{border-bottom:1.6px dashed var(--line);padding-bottom:.8em}
.theme-chalkboard .page-foot{font-size:.78em;padding-bottom:2.5mm}
`,
};
