// Classic school: the exercise book. Bitter slab headings, Andika school
// print, navy ink, a red double margin rule and red section rings.

export default {
  id: 'classic',
  label: 'Classic school',
  mood: 'The exercise book: navy ink, a red margin rule, slab headings and school print.',
  fonts: ['Bitter:wght@400;600;700;800', 'Andika:wght@400;700'],
  css: `
.theme-classic{--paper:#ffffff;--ink:#1b2747;--soft:#5b6680;--line:#c4d3e6;--line-strong:#1b2747;--accent:#c4302b;--tile:#f3f7fc;--box:#ffffff;--cell:#ffffff;
  --shade:#9fc2e8;--hit:#ffd84a;--hand:#1b2747;--trace:#7d8aa6;--key:#c4302b;--clock-face:#ffffff;
  --f-head:"Bitter","Noto Naskh Arabic",Georgia,serif;--f-body:"Andika","Noto Naskh Arabic","Segoe UI",system-ui,sans-serif;--f-num:"Bitter","Noto Naskh Arabic",Georgia,serif;
  --f-grid:"Andika","Noto Naskh Arabic",system-ui,sans-serif;--f-trace:"Andika","Noto Naskh Arabic",system-ui,sans-serif;
  --pad-t:12mm;--pad-x:14mm;--pad-b:8mm;--gap:1.55em}
.theme-classic .page{padding-inline-start:21mm}
.theme-classic .page::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:13mm;width:3.2px;border-inline:1px solid #e2716c}
.theme-classic .page::after{content:"";position:absolute;top:0;left:0;right:0;height:3.2mm;background:#1b2747}
.theme-classic .sh-meta{color:#c4302b;letter-spacing:.18em}
.theme-classic .sh-title{font-weight:800;font-size:2.45em;letter-spacing:-.01em}
.theme-classic .sheet-head{padding-bottom:1.1em;border-bottom:3px double #1b2747}
.theme-classic .fld-l{font-family:var(--f-head);font-weight:700}
.theme-classic .sh-instr{font-size:1.02em}
.theme-classic .sec-no{width:1.85em;height:1.85em;border:2px solid #c4302b;border-radius:50%;color:#c4302b;font-size:.95em;margin-top:-.05em}
.theme-classic .sec-title{font-weight:700}
.theme-classic .key-head{padding-bottom:.9em;border-bottom:3px double #1b2747}
.theme-classic .kh-title{font-weight:800}
.theme-classic .cw-cell{stroke-width:.55}
.theme-classic .bank{border-style:solid;border-color:#c4d3e6;background:#f3f7fc}
.theme-classic .bank-word{background:#ffffff;border:1px solid #c4d3e6}
.theme-classic .mt li{background:#ffffff}
`,
};
