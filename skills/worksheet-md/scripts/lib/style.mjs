// Layout shared by every theme. Themes set the variables and add their own
// type and ornament. Sizes are in em, so large print scales every part,
// SVG grids and clocks included.

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8dad4;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 12px}
.doc,.part{display:flex;flex-direction:column;align-items:center;gap:32px}
.doc{--fs:11;--paper-art:none}
.doc.dx{--fs:12.5}
.doc.lp{--fs:15}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  padding:var(--pad-t,13mm) var(--pad-x,14mm) var(--pad-b,8mm);background-color:var(--paper);background-image:var(--paper-art);color:var(--ink);
  font-family:var(--f-body);font-size:calc(var(--fs)*var(--fs-k,1)*var(--fit,1)*1pt);line-height:1.4;overflow-wrap:break-word;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 16px 40px rgba(0,0,0,.16)}
.page>*{position:relative}
.page-body{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:var(--gap,1.5em)}
.page-body>*{flex:none}
.page-foot{flex:none;display:flex;justify-content:space-between;gap:1em;font-size:.7em;color:var(--soft);padding-top:.9em}
.page-no{font-family:var(--f-num);letter-spacing:.06em}

.sheet-head{flex:none;margin-bottom:1.5em}
.sh-meta{display:flex;flex-wrap:wrap;gap:.7em;font-size:.74em;font-weight:600;text-transform:uppercase;letter-spacing:.14em;color:var(--soft)}
.sh-meta span+span::before{content:"/";margin-inline-end:.7em;opacity:.55}
.sh-title{font-family:var(--f-head);font-size:2.35em;line-height:1.04;margin:.18em 0 .55em}
.sh-fields{display:flex;flex-wrap:wrap;gap:.7em 1.6em;align-items:flex-end}
.fld{display:flex;align-items:flex-end;gap:.5em;flex:1 1 8em}
.fld-name{flex:3 1 14em}
.fld-l{font-size:.78em;font-weight:600;white-space:nowrap;letter-spacing:.02em}
.fld-line{flex:1;min-width:3em;height:1.6em;border-bottom:var(--rule-w,1.2px) solid var(--line-strong)}
.fld-score{flex:0 0 auto}
.fld-score .fld-line{flex:none;width:2.8em}
.fld-of{font-family:var(--f-num);font-weight:600}
.sh-instr{margin-top:1em;font-size:1em}

.key-head{flex:none;margin-bottom:1.4em}
.kh-tag{display:flex;flex-wrap:wrap;gap:.6em;font-size:.74em;font-weight:700;text-transform:uppercase;letter-spacing:.14em;color:var(--accent)}
.kh-tag span+span{color:var(--soft)}
.kh-title{font-family:var(--f-head);font-size:1.7em;line-height:1.1;margin:.2em 0 .3em}
.kh-meta{display:flex;flex-wrap:wrap;gap:.4em 1.2em;font-size:.82em;color:var(--soft)}
.page-key .page-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:start;gap:1.3em 1.8em;font-size:.9em}
.key-wide{grid-column:1/-1}

.sec-head{display:flex;align-items:flex-start;gap:.65em;margin-bottom:.75em}
.sec-no{flex:none;font-family:var(--f-num);font-weight:700;line-height:1;display:inline-grid;place-items:center}
.sec-titles{flex:1;min-width:0}
.sec-title{font-family:var(--f-head);font-size:1.2em;line-height:1.2}
.sec-title[data-cont]::after{content:" · " attr(data-cont);font-weight:400;font-size:.75em;color:var(--soft)}
.sec-instr{font-size:.94em;color:var(--soft);margin-top:.12em}
.sec-pts{flex:none;font-family:var(--f-num);font-size:.78em;color:var(--soft);padding-top:.2em}
.q-n{flex:none;display:inline-block;min-width:1.55em;font-family:var(--f-num);font-weight:700;font-size:.82em;color:var(--accent)}
.ans-box{display:inline-block;flex:none;width:2.7em;height:1.75em;border:var(--rule-w,1.2px) solid var(--line-strong);border-radius:var(--box-r,.3em);background:var(--box);vertical-align:middle}
.math{white-space:nowrap}
.op{color:var(--accent);font-weight:600}

.ar{list-style:none;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:1em 1.4em}
.ar-item{display:flex;align-items:center;gap:.3em;font-family:var(--f-num);font-size:1.28em;font-variant-numeric:tabular-nums}
.ar-item .q-n{font-size:.6em}
.ar-row .ans-box{margin-inline-start:.3em}
.ar-column .ar-item{align-items:flex-start;justify-content:center}
.ar-stack{display:inline-flex;flex-direction:column;align-items:flex-end;width:var(--w);font-size:1.12em;line-height:1.2}
.ar-bot{display:flex;justify-content:space-between;width:100%;border-bottom:2px solid var(--ink);padding-bottom:.08em}
.ar-ans{width:100%;height:1.45em;margin-top:.18em;border-radius:.2em;background:var(--box)}

.bank{display:flex;flex-wrap:wrap;gap:.4em .5em;align-items:center;padding:.6em .8em;border:var(--rule-w,1.2px) dashed var(--line-strong);border-radius:var(--box-r,.4em);margin-bottom:.9em}
.bank-label{font-size:.72em;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--soft);margin-inline-end:.3em}
.bank-word{padding:.12em .6em;background:var(--tile);border-radius:var(--box-r,.3em)}
.fb{list-style:none;display:flex;flex-direction:column;gap:.55em}
.fb-item{display:flex;align-items:baseline;gap:.2em;line-height:2}
.blank{display:inline-block;width:var(--len);height:1em;margin:0 .25em;border-bottom:var(--rule-w,1.2px) solid var(--ink);vertical-align:baseline}

.mt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 4em}
.mt ol{list-style:none;display:flex;flex-direction:column;gap:.5em}
.mt li{display:flex;align-items:center;gap:.5em;min-height:2.3em;padding:.25em .75em;border:var(--rule-w,1.2px) solid var(--line);border-radius:var(--box-r,.4em);background:var(--tile)}
.mt-text{flex:1;min-width:0}
.mt-dot{flex:none;width:.62em;height:.62em;border-radius:50%;background:var(--accent)}
.q-l{flex:none;min-width:1.2em;font-family:var(--f-num);font-weight:700;color:var(--accent)}

.mc{list-style:none;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1em 2em}
.mc.mc-1col{grid-template-columns:minmax(0,1fr)}
.mc-q{display:flex;align-items:baseline;gap:.2em;font-weight:600;margin-bottom:.4em}
.mc-choices{list-style:none;display:flex;flex-wrap:wrap;gap:.35em 1.2em;padding-inline-start:1.55em}
.mc-choices li{display:flex;align-items:center;gap:.45em}
.bubble{flex:none;display:inline-grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;border:var(--rule-w,1.2px) solid var(--line-strong);font-family:var(--f-num);font-size:.78em;font-weight:700}

.ws{display:flex;gap:1.6em;align-items:flex-start}
.ws-grid{flex:none;display:block;width:min(64%,calc(var(--n)*2em));height:auto}
.ws-frame{fill:var(--tile);stroke:var(--line-strong);stroke-width:.5}
.ws-l{font-family:var(--f-grid);font-size:6.1px;font-weight:600;text-anchor:middle;dominant-baseline:central;fill:var(--ink)}
.ws-hit{stroke:var(--hit);stroke-width:7.6;stroke-linecap:round;opacity:.6}
.ws-words{flex:1;min-width:0}
.ws-label{font-size:.72em;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--soft);margin-bottom:.6em}
.ws-words ul{list-style:none;display:flex;flex-direction:column;gap:.4em}
.ws-words li{display:flex;align-items:center;gap:.5em;font-size:1.05em}
.tick{flex:none;width:.9em;height:.9em;border:var(--rule-w,1.2px) solid var(--line-strong);border-radius:.2em}
.ws-key .ws-grid{width:100%;max-width:22em}

.cw{display:flex;gap:1.6em;align-items:flex-start}
.cw-grid{flex:none;display:block;width:min(56%,calc(var(--cols)*1.95em));height:auto}
.cw.cw-stack{flex-direction:column}
.cw.cw-stack .cw-grid{width:min(100%,calc(var(--cols)*1.95em));align-self:center}
.cw.cw-stack .cw-clues{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1em 2em;width:100%}
.cw-cell{fill:var(--cell);stroke:var(--ink);stroke-width:.45}
.cw-num{font-family:var(--f-num);font-size:2.9px;font-weight:700;fill:var(--ink)}
.cw-l{font-family:var(--f-grid);font-size:5.8px;font-weight:700;text-anchor:middle;dominant-baseline:central;fill:var(--key)}
.cw-clues{flex:1;min-width:0;display:flex;flex-direction:column;gap:1em;font-size:.95em}
.cw-dir{font-family:var(--f-head);font-size:1.05em;margin-bottom:.35em}
.cw-col ol{list-style:none;display:flex;flex-direction:column;gap:.35em}
.cw-col li{display:flex;gap:.5em;line-height:1.35}
.cw-col b{flex:none;min-width:1.4em;font-family:var(--f-num);color:var(--accent)}
.cw-len{color:var(--soft);font-size:.86em;white-space:nowrap}
.cw-key .cw-grid{width:100%;max-width:calc(var(--cols)*1.5em)}

.tr{display:flex;flex-direction:column;gap:.8em}
.tr-row{display:flex;flex-direction:column;gap:.1em}
.tr-svg{display:block;width:100%;height:auto}
.tr-top,.tr-desc{stroke:var(--line);stroke-width:.35}
.tr-mid{stroke:var(--line);stroke-width:.35;stroke-dasharray:2 1.8}
.tr-base{stroke:var(--accent);stroke-width:.6}
.tr-text{font-family:var(--f-trace);font-size:22px;fill:none;stroke:var(--trace);stroke-width:.6;stroke-dasharray:1.1 1;stroke-linecap:round;stroke-linejoin:round}

.nl{display:flex;flex-direction:column;gap:.9em}
.nl-item{display:flex;gap:.3em;align-items:flex-start}
.nl-body{flex:1;min-width:0}
.nl-svg{display:block;width:100%;height:auto}
.nl-axis,.nl-tick{stroke:var(--ink);stroke-width:.7;stroke-linecap:round}
.nl-arrow{fill:var(--ink)}
.nl-label{font-family:var(--f-num);font-size:6px;font-weight:600;text-anchor:middle;fill:var(--ink)}
.nl-fill{fill:var(--key);font-weight:800}
.nl-box{fill:var(--box);stroke:var(--line-strong);stroke-width:.55}
.nl-jump{fill:none;stroke:var(--accent);stroke-width:.9;stroke-linecap:round}
.nl-head{fill:var(--accent)}
.nl-step{font-family:var(--f-num);font-size:5.4px;font-weight:700;text-anchor:middle;fill:var(--accent)}
.nl-q{margin-top:.25em;font-family:var(--f-num);font-size:1.15em}
.nl-q b{color:var(--key)}

.ck{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.1em 1.3em}
.ck-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:.5em}
.ck-item .q-n{position:absolute;inset-inline-start:0;top:0}
.clock{display:block;width:min(100%,8.6em);height:auto}
.ck-face{fill:var(--clock-face,var(--paper));stroke:var(--ink);stroke-width:2.2}
.ck-tick{stroke:var(--soft);stroke-width:.7}
.ck-big{stroke:var(--ink);stroke-width:1.8}
.ck-num{font-family:var(--f-num);font-size:9.5px;font-weight:700;text-anchor:middle;dominant-baseline:central;fill:var(--ink)}
.ck-hand{stroke:var(--hand);stroke-linecap:round}
.ck-hour{stroke-width:4.4}
.ck-minute{stroke-width:2.6}
.ck-pin{fill:var(--accent)}
.ck-write{display:flex;align-items:center;gap:.2em;font-family:var(--f-num);font-size:1.2em;font-weight:700}
.ck-write .ans-box{width:2em}
.ck-time{font-family:var(--f-num);font-size:1.25em;font-weight:700}
.ck-key{grid-template-columns:repeat(4,minmax(0,1fr));gap:.6em}
.ck-key .clock{width:4.6em}
.ck-key .ck-time{font-size:.95em;color:var(--key)}

.fr-list{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.1em 1.3em}
.fr-list.fr-list-bar{grid-template-columns:repeat(2,minmax(0,1fr))}
.fr-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:.55em}
.fr-item .q-n{position:absolute;inset-inline-start:0;top:0}
.fr-pie{display:block;width:min(100%,6em);height:auto}
.fr-bar{display:block;width:calc(100% - 1.6em);height:auto;margin-inline-start:1.6em}
.fr-part{fill:var(--paper);stroke:var(--ink);stroke-width:1.5;stroke-linejoin:round}
.fr-on{fill:var(--shade)}
.frac{display:inline-flex;flex-direction:column;align-items:center;font-family:var(--f-num);font-weight:700;font-size:1.2em;line-height:1.15}
.frac>span+span{border-top:2px solid currentColor;padding-top:.08em;min-width:1.5em;text-align:center}
.frac .ans-box{width:2.1em;height:1.5em;margin:.12em 0}
.fr-key{grid-template-columns:repeat(4,minmax(0,1fr));gap:.6em}
.fr-key .fr-pie{width:3.8em}
.fr-key .frac{font-size:.9em;color:var(--key)}

.key-list{list-style:none;display:flex;flex-direction:column;gap:.35em}
.key-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(9em,1fr));gap:.3em 1em}
.key-list li{display:flex;align-items:baseline;gap:.3em;min-width:0}
.key-list b,.key-fill{color:var(--key);font-weight:700}
.key-list .frac{font-size:.95em;vertical-align:middle}
.key-note{color:var(--soft)}
.page-key .sec-head{margin-bottom:.5em}
.page-key .sec-title{font-size:1.02em}
.page-key .sec-instr{display:none}

.previews{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px;zoom:.54}
.preview figcaption{font:500 22px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}

.doc.dx{--f-body:"Lexend","Noto Naskh Arabic",system-ui,sans-serif;--f-head:"Lexend","Noto Naskh Arabic",system-ui,sans-serif;--f-num:"Lexend",system-ui,sans-serif;--f-grid:"Lexend","Noto Naskh Arabic",system-ui,sans-serif;
  --paper:#fbf5e2;--paper-art:none;--ink:#1f2328;--soft:#4a4f57;--tile:#f3ead0;--box:#fffdf6;--cell:#fffdf6;--clock-face:#fffdf6;
  --line:#cfc6ab;--line-strong:#1f2328;--accent:#0b5cad;--key:#0b5cad;--shade:#f2c14e;--hit:#f2c14e;--hand:#1f2328;--trace:#6b7079}
.doc.dx .page{line-height:1.65;letter-spacing:.035em;word-spacing:.14em;text-align:start}
.doc.dx *{font-style:normal!important;text-transform:none!important}
.doc.dx .fb-item{line-height:2.2}

@media print{
  html,body{background:none}
  body{display:block;padding:0}
  .doc,.part{display:block}
  .page{box-shadow:none;break-after:page;margin:0}
  .doc>.part:last-child>.page:last-child{break-after:auto}
  .previews{display:block}
}`;
