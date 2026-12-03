// Montessori calm: quiet paper, soft Fraunces headings, Mulish text,
// sage and dusty blue, a thin rounded frame and plenty of air.

export default {
  id: 'montessori',
  label: 'Montessori calm',
  mood: 'Quiet and airy: soft serif headings, sage and dusty blue, a thin rounded frame.',
  fonts: ['Fraunces:opsz,wght@9..144,300..700', 'Mulish:wght@400;500;600;700;800'],
  css: `
.theme-montessori{--paper:#fbfaf7;--ink:#393a35;--soft:#7a7a70;--line:#dedad0;--line-strong:#8f8c80;--accent:#5b8a6c;--tile:#f2efe8;--box:#ffffff;--cell:#ffffff;
  --shade:#a8c6b2;--hit:#c2d8ea;--hand:#393a35;--trace:#a3a093;--key:#4d7a5d;--clock-face:#ffffff;
  --f-head:"Fraunces","Noto Naskh Arabic",Georgia,serif;--f-body:"Mulish","Noto Naskh Arabic",system-ui,sans-serif;--f-num:"Mulish","Noto Naskh Arabic",system-ui,sans-serif;
  --f-grid:"Mulish","Noto Naskh Arabic",system-ui,sans-serif;--f-trace:"Andika","Noto Naskh Arabic",system-ui,sans-serif;
  --pad-t:16mm;--pad-x:18mm;--pad-b:11mm;--gap:1.6em;--rule-w:1px;--box-r:.7em}
.theme-montessori .page::before{content:"";position:absolute;inset:7mm;border:1px solid #e3dfd4;border-radius:5mm;pointer-events:none}
.theme-montessori .sheet-head{text-align:center;margin-bottom:1.8em}
.theme-montessori .sh-meta{justify-content:center;color:#5b8a6c;font-weight:700;letter-spacing:.2em}
.theme-montessori .sh-meta span+span::before{content:"";display:inline-block;width:.42em;height:.42em;border-radius:50%;background:#7f9db8;margin-inline-end:.7em;vertical-align:.12em;opacity:1}
.theme-montessori .sh-title{font-weight:400;font-size:2.6em;letter-spacing:-.01em;margin:.25em 0 .7em}
.theme-montessori .sh-fields{justify-content:center;text-align:start}
.theme-montessori .fld-l{font-weight:600;color:#7a7a70}
.theme-montessori .sh-instr{max-width:40em;margin-inline:auto;color:#55564f}
.theme-montessori .sec-no{width:1.95em;height:1.95em;border-radius:50%;background:#e7efe9;color:#4d7a5d;font-size:.9em}
.theme-montessori .sec:nth-child(even) .sec-no{background:#e6edf3;color:#5d7d99}
.theme-montessori .sec-title{font-weight:500;font-size:1.3em}
.theme-montessori .sec-instr{color:#7a7a70}
.theme-montessori .q-n{color:#9a988c;font-weight:600}
.theme-montessori .ws-frame{fill:#ffffff;stroke:#dedad0;stroke-width:.6}
.theme-montessori .ws-l{font-weight:500;fill:#393a35}
.theme-montessori .cw-cell{stroke:#8f8c80;stroke-width:.4}
.theme-montessori .ck-face{stroke:#8f8c80;stroke-width:1.6}
.theme-montessori .ck-hour{stroke:#4d7a5d}
.theme-montessori .ck-minute{stroke:#5d7d99}
.theme-montessori .ck-pin{fill:#393a35}
.theme-montessori .fr-part{stroke:#6f6e66;stroke-width:1.1}
.theme-montessori .mt li{background:#ffffff}
.theme-montessori .mt-dot{background:#7f9db8}
.theme-montessori .bank{border-style:solid;background:#f2efe8;border-color:#f2efe8}
.theme-montessori .bank-word{background:#ffffff}
.theme-montessori .key-head{text-align:center}
.theme-montessori .kh-tag,.theme-montessori .kh-meta{justify-content:center}
.theme-montessori .kh-title{font-weight:400;font-size:1.9em}
.theme-montessori .page-foot{color:#9a988c}
`,
};
