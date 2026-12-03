// Minimal secondary: a Swiss study sheet. IBM Plex Sans and Plex Mono,
// black hairlines, numbered sections like a lab handout, one cobalt accent.

export default {
  id: 'minimal',
  label: 'Minimal secondary',
  mood: 'A Swiss study sheet: Plex Sans and Mono, hairline rules, one cobalt accent.',
  fonts: ['IBM+Plex+Sans:wght@400;500;600;700', 'IBM+Plex+Mono:wght@400;500;600'],
  css: `
.theme-minimal{--paper:#ffffff;--ink:#121212;--soft:#6a6a6a;--line:#d6d6d6;--line-strong:#121212;--accent:#2440f0;--tile:#f4f4f2;--box:#ffffff;--cell:#ffffff;
  --shade:#121212;--hit:#b9c3ff;--hand:#121212;--trace:#8a8a8a;--key:#2440f0;--clock-face:#ffffff;
  --f-head:"IBM Plex Sans","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;--f-body:"IBM Plex Sans","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;
  --f-num:"IBM Plex Mono","Noto Naskh Arabic",ui-monospace,monospace;--f-grid:"IBM Plex Mono","Noto Naskh Arabic",ui-monospace,monospace;--f-trace:"Andika","Noto Naskh Arabic",system-ui,sans-serif;
  --pad-t:14mm;--pad-x:16mm;--pad-b:9mm;--gap:1.6em;--rule-w:1px;--box-r:0;--fs-k:.96}
.theme-minimal .sh-meta{font-family:var(--f-num);font-weight:500;letter-spacing:.06em;color:#121212}
.theme-minimal .sh-meta span+span{color:#2440f0}
.theme-minimal .sh-title{font-weight:600;font-size:2.7em;letter-spacing:-.025em;line-height:1}
.theme-minimal .sh-fields{border-block:1px solid #121212;padding:.55em 0 .65em}
.theme-minimal .fld-l{font-family:var(--f-num);font-weight:500;font-size:.72em;text-transform:uppercase;letter-spacing:.08em}
.theme-minimal .fld-line{border-bottom-color:#d6d6d6}
.theme-minimal .sh-instr{color:#3a3a3a;max-width:46em}
.theme-minimal .sec{border-top:1px solid #121212;padding-top:.7em}
.theme-minimal .sec-head{gap:1em}
.theme-minimal .sec-no{display:inline-block;font-size:.82em;font-weight:500;color:#2440f0;padding-top:.3em;min-width:2.2em}
.theme-minimal .sec:nth-child(-n+9) .sec-no::before{content:"0"}
.theme-minimal .sec-title{font-weight:600;font-size:1.15em;letter-spacing:-.01em}
.theme-minimal .q-n{color:#6a6a6a;font-weight:500}
.theme-minimal .ws-frame{fill:#ffffff;stroke:#121212;stroke-width:.4}
.theme-minimal .ws-l{font-weight:500}
.theme-minimal .bubble{border-radius:0}
.theme-minimal .mt li{background:#ffffff;border-color:#121212}
.theme-minimal .mt-dot{border-radius:0;background:#121212}
.theme-minimal .bank{border-style:solid;border-color:#121212}
.theme-minimal .bank-word{background:#f4f4f2;font-family:var(--f-num);font-size:.92em}
.theme-minimal .cw-dir{font-family:var(--f-num);font-size:.78em;font-weight:500;text-transform:uppercase;letter-spacing:.1em}
.theme-minimal .kh-tag{font-family:var(--f-num);font-weight:500;letter-spacing:.06em}
.theme-minimal .kh-title{font-weight:600;letter-spacing:-.02em}
.theme-minimal .page-foot{font-family:var(--f-num);border-top:1px solid #d6d6d6;margin-top:.6em}
`,
};
