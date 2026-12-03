// Playful primary: the crayon box. Rounded Baloo 2 headings, Nunito text,
// a hand-drawn wave across the top, and section numbers in coloured pebbles.

const WAVE = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 90" preserveAspectRatio="none">' +
    '<path d="M0 0h800v52c-60 22-120 26-190 8s-140-22-210 2-150 26-220 4S70 46 0 64z" fill="#ffe7a3"/>' +
    '<path d="M0 0h800v30c-70 18-130 18-200 2s-130-16-200 4-140 20-210 2S60 26 0 40z" fill="#bfe3ff"/></svg>',
);

export default {
  id: 'playful',
  label: 'Playful primary',
  mood: 'The crayon box: rounded headings, a sky-and-sun wave, coloured pebbles for numbers.',
  fonts: ['Baloo+2:wght@500;600;700;800', 'Nunito:wght@400;600;700;800'],
  css: `
.theme-playful{--paper:#ffffff;--ink:#22305a;--soft:#5d6890;--line:#ffd7a6;--line-strong:#22305a;--accent:#f0533a;--tile:#fff7e0;--box:#ffffff;--cell:#ffffff;
  --shade:#ffc43a;--hit:#7fded1;--hand:#22305a;--trace:#8c95b6;--key:#e2472f;--clock-face:#fffaf0;
  --f-head:"Baloo 2","Noto Naskh Arabic","Arial Rounded MT Bold",system-ui,sans-serif;--f-body:"Nunito","Noto Naskh Arabic",system-ui,sans-serif;
  --f-num:"Baloo 2","Noto Naskh Arabic",system-ui,sans-serif;--f-grid:"Baloo 2","Noto Naskh Arabic",system-ui,sans-serif;--f-trace:"Andika","Noto Naskh Arabic",system-ui,sans-serif;
  --pad-t:15mm;--pad-x:14mm;--pad-b:8mm;--gap:1.5em;--rule-w:1.6px;--box-r:.65em}
.theme-playful .page{font-weight:600}
.theme-playful .page-sheet{background-image:url("data:image/svg+xml,${WAVE}");background-repeat:no-repeat;background-size:100% 30mm}
.theme-playful .page-key,.theme-playful .page-sheet.cont{background-image:linear-gradient(#bfe3ff,#bfe3ff);background-repeat:no-repeat;background-size:100% 6mm}
.theme-playful .sh-meta{display:inline-flex;background:#22305a;color:#ffffff;border-radius:99px;padding:.3em .9em;letter-spacing:.1em}
.theme-playful .sh-title{font-weight:800;font-size:2.7em;line-height:1;margin-top:.3em;letter-spacing:-.01em}
.theme-playful .fld{background:#fff7e0;border-radius:99px;padding:.4em 1em .45em}
.theme-playful .fld-l{font-family:var(--f-head);font-weight:700;font-size:.9em}
.theme-playful .fld-line{border-bottom:2px dotted #22305a;height:1.3em}
.theme-playful .fld-of{font-size:1.05em}
.theme-playful .sh-instr{font-weight:600}
.theme-playful .sec-no{width:2em;height:2em;border-radius:46% 54% 42% 58% / 55% 45% 55% 45%;color:#ffffff;background:#3f9bff;font-size:1.05em;transform:rotate(-6deg)}
.theme-playful .sec:nth-child(4n+2) .sec-no{background:#f0533a;transform:rotate(5deg)}
.theme-playful .sec:nth-child(4n+3) .sec-no{background:#1fb59f;transform:rotate(-3deg)}
.theme-playful .sec:nth-child(4n+4) .sec-no{background:#ffb81c;color:#22305a;transform:rotate(7deg)}
.theme-playful .sec-title{font-weight:800;font-size:1.38em;line-height:1.1}
.theme-playful .sec-instr{font-weight:600}
.theme-playful .q-n{font-size:.95em}
.theme-playful .ar-item .q-n{font-size:.68em}
.theme-playful .ans-box{border-style:dashed}
.theme-playful .ws-frame{fill:#fff7e0;stroke:#ffb81c;stroke-width:1.2}
.theme-playful .cw-cell{fill:#ffffff;stroke:#22305a;stroke-width:.6}
.theme-playful .mt li{background:#fff7e0;border-color:#ffd7a6}
.theme-playful .bank{background:#effaf7;border-color:#1fb59f}
.theme-playful .bank-word{background:#ffffff}
.theme-playful .kh-tag{display:inline-flex;gap:.6em;background:#f0533a;color:#ffffff;border-radius:99px;padding:.3em .9em}
.theme-playful .kh-tag span+span{color:#ffe7a3}
.theme-playful .kh-title{font-weight:800;font-size:1.9em}
.theme-playful .page-foot{font-weight:700}
`,
};
