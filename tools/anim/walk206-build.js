// walk206-build.js — Phase 206: average recorded walks into one gait, fit each curve with a few Fourier terms, and
// print the table js/walk206.js carries.   node tools/anim/walk206-build.js <walk.bvh>... [--check]
// The CMU takes used (mocap.cs.cmu.edu; created with funding from NSF EIA-0196217): 02_01, 07_01, 16_15, 35_01,
// all "walk". Each take's cycles are averaged (walk206-extract.js), then the takes are averaged, each counted once.
'use strict';
const { extract, source } = require('./walk206-extract.js');
const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const CURVES = ['legA', 'legK', 'legF', 'armA', 'armE', 'twP', 'twC', 'sway'];
const takes = files.map((f) => extract(source(f)));
const S = takes[0].S, mean = {};
// Three of the four CMU skeletons carry a knee offset of their own (the straightest knee in a walk reads 0.17,
// 0, 0.30 and 0.25 rad for 02_01, 07_01, 16_15, 35_01): set each
// take's straightest knee to 0.05 rad, as a person's at mid-stance.
for (const t of takes) { const lo = Math.min(...t.legK); t.legK = t.legK.map((v) => v - lo + 0.05); }
// The heel strike is found at the thigh's furthest reach, a broad peak, so takes can sit a sample or two apart:
// turn each take to best match the first (all its curves together), so the average keeps the knee's two bends.
const shift = (arr, s) => arr.map((_, p) => arr[(p + s + S) % S]);
for (const t of takes.slice(1)) {
  let best = 0, bs = 0;
  for (let s = -10; s <= 10; s++) { let c = 0; for (const k of ['legA', 'legK', 'legF']) for (let p = 0; p < S; p++) c += takes[0][k][p] * t[k][(p + s + S) % S]; if (s === -10 || c > best) { best = c; bs = s; } }
  for (const k of CURVES) t[k] = shift(t[k], bs); t.aligned = bs;
}
for (const c of CURVES) mean[c] = Array.from({ length: S }, (_, p) => takes.reduce((s, t) => s + t[c][p], 0) / takes.length);
// phase 0 again at the thigh's furthest reach (the average's, by a parabola through its highest sample)
{ const y = mean.legA, i = y.indexOf(Math.max(...y)), a = y[(i - 1 + S) % S], b = y[i], c = y[(i + 1) % S];
  const top = (i + 0.5 * (a - c) / (a - 2 * b + c)) / S;
  for (const k of CURVES) { const src = mean[k].slice(); mean[k] = src.map((_, p) => { const q = (((p / S + top) % 1 + 1) % 1) * S, j = Math.floor(q), u = q - j; return src[j % S] * (1 - u) + src[(j + 1) % S] * u; }); } }
const H = 5;   // harmonics kept: enough for the knee's two bends, smooth at any frame count
function fit(y) {
  const out = [+(y.reduce((s, v) => s + v, 0) / S).toFixed(3)];
  for (let h = 1; h <= H; h++) {
    let a = 0, b = 0; for (let p = 0; p < S; p++) { const t = 2 * Math.PI * h * p / S; a += y[p] * Math.cos(t); b += y[p] * Math.sin(t); }
    out.push(+(2 * a / S).toFixed(3), +(2 * b / S).toFixed(3));
  }
  return out;
}
const at = (co, ph) => { let v = co[0]; for (let h = 1; h <= H; h++) { const t = 2 * Math.PI * h * ph; v += co[2 * h - 1] * Math.cos(t) + co[2 * h] * Math.sin(t); } return v; };
const table = {}; for (const c of CURVES) table[c] = fit(mean[c]);
let worst = 0; for (const c of CURVES) for (let p = 0; p < S; p++) worst = Math.max(worst, Math.abs(at(table[c], p / S) - mean[c][p]));
console.log('// from ' + takes.map((t) => t.name + ' (' + t.cycles + (t.aligned ? ', moved ' + t.aligned : '') + ')').join(', ') + '; cycle ' + (takes.reduce((s, t) => s + t.seconds, 0) / takes.length).toFixed(2) + ' s; fit error at most ' + worst.toFixed(3) + ' rad');
console.log('const GAIT = {'); for (const c of CURVES) console.log('    ' + c + ': [' + table[c].join(', ') + '],'); console.log('  };');
if (process.argv.includes('--check')) for (const c of CURVES) { const lo = Math.min(...mean[c]), hi = Math.max(...mean[c]); console.log(c.padEnd(5), 'range', lo.toFixed(2), 'to', hi.toFixed(2)); }
