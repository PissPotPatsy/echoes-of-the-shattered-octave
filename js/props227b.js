// ============================================================
//  props227b — Phase 227: what lies under Cinderhold and the Bazaar, drawn in code: the niches, the crew's tools and their hooks, the rail,
//  the warm wall's oven, stove and vents, the salt road's sand, bales, board and way-bill. And, in the 3D view, what falls: the sand
//  while it sings (a thread, a rope, a curtain), the dust off the roof when the Beat falls, and the dust under boots with nobody in them
//  (js/air227.js says where and when). Every grain is from a fixed hash: the same picture every time.
//  Under Reduce motion the sand hangs still; under Low it is not drawn (a line of text names it either way, js/air227.js).
// ============================================================
'use strict';
const PROPS227B = (() => {
  const PI = Math.PI, h2 = (a, b, c) => { let h = Math.imul((a | 0) + 0x9e37, 374761393) ^ Math.imul((b | 0) + 0x7f4a, 668265263) ^ Math.imul((c | 0) + 0x1b87, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('props227b: ' + k, e); } catch (_) { /* none */ } } };
  const cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v) | 0, rgb = (r, g, b, a) => (a === undefined ? `rgb(${cl(r)},${cl(g)},${cl(b)})` : `rgba(${cl(r)},${cl(g)},${cl(b)},${a})`);
  // smooth noise that joins at the edges of a tile of n
  const wrap = (i, n) => ((i % n) + n) % n;
  function vn(x, y, f, s) { const X = x * f / 64, Y = y * f / 64, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => h2(wrap(a, f), wrap(b, f), s); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }

  // ---------------------------------------------------------------- the walls and the floor (64 by 64, joining)
  function tile(fn) { const d = new Uint32Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const [r, g, b] = fn(x, y); d[y * 64 + x] = ((255 << 24) | (cl(b) << 16) | (cl(g) << 8) | cl(r)) >>> 0; } return d; }
  function basaltAt(x, y, s) {   // black rock split in columns, cut by hand: the joints dark, the edges catching what light there is
    const E = [0, 13, 31, 45, 64]; let c = 3; while (x < E[c]) c--; const e = x - E[c], f = E[c + 1] - 1 - x, lift = h2(c, 3, s) * 12;
    let v = 43 + lift + vn(x, y, 8, s) * 17 + vn(x, y, 32, s + 1) * 10; if (e < 1) v -= 25; else if (e < 2) v += 15; else if (f < 1) v -= 9;   // each column a little proud of the next
    for (let k = 0; k < 2; k++) { const cut = wrap(y - Math.floor(h2(c, 5 + k, s) * 64) - Math.floor(vn(x, 0, 16, s + 3) * 3), 64); if (cut < 1) v -= 20; else if (cut < 2) v += 9; } if (h2(x, y, s + 7) > 0.985) v += 22; return v;
  }
  const basalt = () => tile((x, y) => { const v = basaltAt(x, y, 11); return [v * 1.0, v * 0.96, v * 0.98]; });
  // three rows of small square niches, four to a row, a hook in each: and in some a glove, a cup, a boot
  function niches() {
    const W = 16, H = 21, d = tile((x, y) => {
      const c = Math.floor(x / W), r = Math.min(2, Math.floor(y / H)), u = x - c * W, v = y - r * H; let b = basaltAt(x, y, 23) * 0.92 + 8, R = b, G = b * 0.95, B = b * 0.95;
      if (v < 1 && y < 63) { R *= 0.62; G *= 0.62; B *= 0.62; }                                       // a mason's line between the rows
      const x0 = 3, x1 = 12, y0 = 3, y1 = 16;
      if (u >= x0 && u <= x1 && v >= y0 && v <= y1) {
        const k = (v - y0) / (y1 - y0); let m = 12 + 13 * k; if (u === x0) m = 9; if (u === x1) m = 34; if (v === y0) m = 7; if (v === y1) m = 66; R = m; G = m * 0.93; B = m * 0.9;
        const at = h2(c, r, 41), hook = u === 7 && v >= y0 + 1 && v <= y0 + 3; if (hook) { R = 118; G = 112; B = 104; } if (u === 8 && v === y0 + 3) { R = 92; G = 86; B = 80; }
        if (at < 0.26) { if ((u >= 6 && u <= 9 && v >= y0 + 5 && v <= y0 + 9) || (u === 5 && v >= y0 + 7 && v <= y0 + 8) || (v >= y0 + 10 && v <= y0 + 11 && u >= 6 && u <= 9 && (u & 1) === 0)) { R = 122 - v * 2; G = 88 - v * 2; B = 58 - v; } }        // a glove, hung by its cuff
        else if (at < 0.46) { if (u >= 6 && u <= 9 && v >= y1 - 5 && v <= y1 - 1) { const s = u === 6 ? 0.7 : u === 9 ? 0.55 : 1; R = 148 * s; G = 140 * s; B = 124 * s; } if (u === 10 && v >= y1 - 4 && v <= y1 - 2) { R = 90; G = 84; B = 74; } }          // a cup
        else if (at < 0.6) { if ((u >= 5 && u <= 7 && v >= y1 - 7 && v <= y1 - 1) || (u >= 5 && u <= 10 && v >= y1 - 3 && v <= y1 - 1)) { const s = u === 5 ? 0.7 : 1; R = 78 * s; G = 60 * s; B = 46 * s; } if (v === y1 - 1 && u >= 5 && u <= 10) { R = 40; G = 32; B = 26; } }     // a boot
        else if (at < 0.68) { if (u >= 6 && u <= 9 && v === y1 - 1) { R = 176; G = 164; B = 120; } if (u === 7 && v >= y1 - 3 && v < y1 - 1) { R = 196; G = 184; B = 150; } }        // a candle-end
      } else {
        if (v === y0 - 1 && u >= x0 - 1 && u <= x1 + 1) { R *= 1.5; G *= 1.46; B *= 1.4; } if (u === x0 - 1 && v >= y0 && v <= y1) { R *= 1.18; G *= 1.18; B *= 1.18; } if (u === x1 + 1 && v >= y0 && v <= y1 + 1) { R *= 0.72; G *= 0.72; B *= 0.72; }
        if (v === y1 + 2 && u >= 4 && u <= 11 && h2(x, r, 77) > 0.34) { R = 104; G = 98; B = 90; }       // the name under it, cut small
      }
      return [R, G, B];
    }); return d;
  }
  // the sand floor: pale, blown in long ripples, two ruts pressed down through it
  const sand = () => tile((x, y) => { const w = Math.sin((y + 5 * Math.sin(x * PI / 32) + vn(x, y, 4, 3) * 9) * PI / 4), n = vn(x, y, 16, 5), g = h2(x, y, 6); let v = 206 + w * 11 + n * 20 + (g - 0.5) * 20; const rut = Math.min(Math.abs(wrap(x + 2 * Math.sin(y * PI / 32), 64) - 16), Math.abs(wrap(x + 2 * Math.sin(y * PI / 32), 64) - 48)); if (rut < 4) v -= 20 - rut * 3; else if (rut < 6) v += 9; if (g > 0.988) v -= 44; return [v * 1.03, v * 0.88, v * 0.65]; });
  // the road's rock: the same sand, gone to stone in layers, worn smooth at the height of a cart
  const sandrock = () => tile((x, y) => { const bed = y + vn(x, y, 4, 8) * 7, k = Math.floor(bed / 7), e = bed - k * 7; let v = 146 + h2(wrap(k, 9), 2, 8) * 36 + vn(x, y, 16, 9) * 17 + (h2(x, y, 10) - 0.5) * 11; if (e < 1) v -= 24; else if (e < 2) v += 9; if (y > 33 && y < 42) v += 10 - Math.abs(y - 37.5) * 1.6; const t = h2(wrap(k, 9), 4, 8) > 0.72 ? 1 : 0; return [v * (1.05 + t * 0.05), v * (0.87 - t * 0.05), v * (0.66 - t * 0.07)]; });

  // ---------------------------------------------------------------- the things
  function draw(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    fn(penOn(x, w, h)); return new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0));
  }
  function penOn(x, w, h) {
    const K = {
      x, w, h,
      R(a, b, q, r, f) { x.fillStyle = f; x.fillRect(a, b, q, r); return K; },
      E(a, b, p, q, f, t) { x.beginPath(); x.ellipse(a, b, Math.max(0.1, p), Math.max(0.1, q), t || 0, 0, PI * 2); x.fillStyle = f; x.fill(); return K; },
      P(p, f) { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fillStyle = f; x.fill(); return K; },
      L(p, f, t) { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.strokeStyle = f; x.lineWidth = t || 1; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); return K; },
      A(a, b, r, s, e, f, t) { x.beginPath(); x.arc(a, b, r, s, e); x.strokeStyle = f; x.lineWidth = t; x.lineCap = 'butt'; x.stroke(); return K; },
      G(a0, b0, a1, b1, ...s) { const g = x.createLinearGradient(a0, b0, a1, b1); s.forEach((c2, i) => g.addColorStop(i / (s.length - 1), c2)); return g; },
      sh(a, b, p, q) { return K.E(a, b, p, q, 'rgba(0,0,0,0.42)'); },
      // wear: every painted pixel a little lighter or darker, by the hash, in grains of `s`
      grit(k, s, seed) { const im = x.getImageData(0, 0, w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4; if (d[o + 3] < 200) continue; const n = 1 + (h2(Math.floor(i / s), Math.floor(j / s), seed || 1) - 0.5) * k + (h2(i, j, 9) - 0.5) * k * 0.5; d[o] = cl(d[o] * n); d[o + 1] = cl(d[o + 1] * n); d[o + 2] = cl(d[o + 2] * n); } x.putImageData(im, 0, 0); return K; },
      words(t, a, b, sz, f, al) { x.font = `bold ${sz}px Georgia, serif`; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, a, b); return K; },
    };
    return K;
  }
  const IRON = ['#3a3836', '#7d7870', '#c0b8aa'], BRASS = ['#5e431a', '#b48a3c', '#efd58c'], WOOD = ['#3a2817', '#6d4e2e', '#94704a'];
  // the six tools: each stands as it was put down, by itself, on the floor. `hung` draws the same thing on its hook
  const TOOL = {
    1(K, y) { const m = K.G(27, 0, 37, 0, ...IRON, '#4a4642'); K.R(29, y + 16, 7, 66, m); K.R(25, y + 80, 15, 12, K.G(25, 0, 40, 0, '#2c2a28', '#8d877d', '#4b4743')).R(28, y + 91, 9, 5, '#262422'); K.A(32.5, y + 10, 8, 0, PI * 2, '#5a554f', 5.2).A(32, y + 9, 8, PI * 0.8, PI * 1.6, '#a8a093', 1.6); for (let i = 0; i < 6; i++) K.L([[28, y + 24 + i * 5], [37, y + 22 + i * 5]], 'rgba(92,66,40,0.95)', 3); K.L([[31, y + 54], [31, y + 78]], 'rgba(235,225,205,0.35)', 1.2); },
    2(K, y) { K.R(27, y + 34, 12, 62, K.G(27, 0, 39, 0, ...BRASS, '#96702e')); for (let i = 0; i < 15; i++) K.R(27, y + 40 + i * 3.7, i % 5 ? 4 : 8, 1, '#3e2a0c'); K.P([[39, y + 41], [34, y + 44], [39, y + 47]], '#141010'); K.R(27, y + 43, 8, 2.4, '#c4301e'); K.E(33, y + 37, 1.6, 1.6, '#241606'); K.R(26, y + 94, 14, 2, 'rgba(0,0,0,0.3)'); },
    3(K, y) { K.R(30, y + 20, 5, 70, K.G(30, 0, 35, 0, ...IRON)); K.L([[32, y + 22], [33, y + 12], [42, y + 8], [48, y + 14]], '#6b665f', 5).P([[44, y + 11], [54, y + 15], [52, y + 21], [44, y + 17]], '#8b857b'); K.R(27, y + 74, 11, 20, K.G(27, 0, 38, 0, ...WOOD, '#4a3420')); K.E(46, y + 13, 4, 2.4, 'rgba(232,218,170,0.55)'); K.L([[33, y + 34], [41, y + 40], [37, y + 48], [43, y + 55], [38, y + 62]], '#a08a5e', 3.2).L([[33, y + 34], [41, y + 40], [37, y + 48], [43, y + 55], [38, y + 62]], '#c9b686', 1); },
    4(K, y) { K.P([[18, y + 58], [46, y + 58], [49, y + 94], [15, y + 94]], K.G(15, 0, 49, 0, '#3c3a36', '#8f897d', '#a69f90', '#4e4a44')); K.E(32, y + 58, 14, 4, '#5e5a52').R(28, y + 50, 8, 8, '#6e695f').E(32, y + 50, 4, 1.4, '#17140f'); K.L([[46, y + 84], [54, y + 60], [55, y + 34], [61, y + 20]], '#5a564e', 4.4).L([[45, y + 83], [53, y + 60], [54, y + 34], [60, y + 20]], '#a59e90', 1.2); K.A(17, y + 74, 10, PI * 0.55, PI * 1.55, '#6b665c', 3.2); K.E(60, y + 21, 1.6, 2.2, '#3a2a10'); K.R(15, y + 88, 34, 2, 'rgba(20,14,6,0.5)').E(38, y + 72, 2.6, 7, 'rgba(24,17,8,0.45)'); },
    5(K, y) { for (let i = 0; i < 2; i++) K.A(32, y + 30 + i * 17, 9, 0, PI * 2, '#7c756b', 5.6).A(31, y + 29 + i * 17, 9, PI * 0.8, PI * 1.5, '#d2c9b8', 1.6); K.L([[32, y + 58], [32, y + 66], [44, y + 72], [45, y + 84], [34, y + 92], [22, y + 86], [20, y + 76]], '#847d72', 8).L([[34, y + 60], [35, y + 66], [46, y + 73], [46, y + 82]], '#d6cdbc', 1.8).P([[15, y + 78], [20, y + 66], [25, y + 78]], '#8c857a'); },
    6(K, y) { K.P([[19, y + 66], [45, y + 66], [41, y + 94], [23, y + 94]], K.G(19, 0, 45, 0, '#5e5e5c', '#c2c0b8', '#d9d6cc', '#737069')); K.E(32, y + 66, 13, 4.2, '#83817a').E(32, y + 66.6, 10.6, 3, '#1f2a2c').E(29, y + 66.4, 5, 0.9, 'rgba(210,226,226,0.5)'); K.L([[44, y + 68], [52, y + 48], [44, y + 26], [30, y + 22], [20, y + 40], [20, y + 66]], '#5b3d22', 3.6).L([[44, y + 67], [51, y + 48], [43, y + 27]], '#8c6440', 1); for (let i = 0; i < 4; i++) K.E(50 - i * 0.6, y + 52 - i * 6, 0.9, 0.9, '#1c1008'); K.R(46, y + 58, 6, 4, '#a8882e'); },
  };
  const NAMES = ['OTTMAR REUTER', 'TRUDE LENZ', 'VOLKER BRANDT', 'JUTTA HARTWIG', 'KONRAD WENZEL', 'LIESL ULRICH', 'MUTY'];
  // a hook in its own tall niche, and the name under it. n: whose (0 to 6); what: 0 bare, 1 its tool, 2 a pair of gloves
  function niche(K, n, what) {
    K.P([[4, 2], [76, 2], [76, 126], [4, 126]], K.G(4, 0, 76, 0, '#38342f', '#4c4741', '#3f3a35')); K.R(4, 2, 72, 2, '#6a635a').R(74, 2, 2, 124, '#24201d'); K.R(10, 9, 60, 86, K.G(0, 9, 0, 95, '#0c0a09', '#231f1c')); K.R(10, 9, 60, 2, '#050404').R(10, 9, 2, 86, '#070606').R(68, 9, 2, 86, '#4a443d').R(8, 95, 64, 3, '#756d62');
    if (n === 3) K.E(40, 99, 22, 5, 'rgba(150,140,110,0.35)'); if (n === 4) K.R(33, 10, 14, 9, '#8b8f94').R(33, 10, 14, 1.5, '#b9bdc0');   // where she wiped her hands; the lead he set
    const hy = n === 5 ? 34 : 14; K.L([[40, hy - 3], [40, hy + 6], [44, hy + 9], [47, hy + 5]], '#b3aa9b', n === 4 ? 5 : 3); K.E(40, hy - 3, 3.6, 2.2, '#6f685e');
    if (what === 1) { K.x.save(); K.x.translate(11, n === 5 ? 30 : 12); const s = n === 5 ? 0.62 : 0.8; K.x.scale(0.9, s); TOOL[n + 1](K, 2); K.x.restore(); if (n !== 5) K.L([[40, 11], [40, 20], [44, 23], [47, 18]], '#b3aa9b', 2); }
    if (what === 2) for (const s of [-1, 1]) { const x0 = 40 + s * 9; K.P([[x0 - 7, 26], [x0 + 7, 26], [x0 + 8, 50], [x0 - 8, 50]], K.G(x0 - 8, 0, x0 + 8, 0, '#4c3420', '#8a6440', '#5a3e26')); K.R(x0 - 8, 24, 16, 5, '#a47c50'); for (let f = 0; f < 4; f++) K.R(x0 - 7.6 + f * 4, 49, 3.2, 15 - Math.abs(f - 1.5) * 3, f % 2 ? '#7a5634' : '#6c4a2c'); K.P([[x0 - s * 7, 40], [x0 - s * 13, 50], [x0 - s * 9, 54], [x0 - s * 6, 48]], '#6c4a2c'); K.E(x0 + 2, 58, 3, 5, 'rgba(14,8,4,0.6)'); K.L([[x0, 24], [40, 18]], '#3a2817', 1.4); }
    if (n === 5 && what === 0) { K.R(18, 84, 9, 10, '#a39c8c').R(18, 84, 9, 2, '#cfc8b6'); }                                                 // the cup somebody left her
    const nm = NAMES[n]; K.words(nm, 40, 105, nm.length > 9 ? 7.6 : 11, '#0c0a08').words(nm, 40, 104.2, nm.length > 9 ? 7.6 : 11, '#b8ae9c');
    if (n < 6) for (let i = 0; i < 2; i++) for (let j = 0; j < 13; j++) if (h2(j, i, n + 60) > 0.2) K.R(13 + j * 4.2, 112 + i * 5, 3, 1.4, n === 2 ? '#a89e8c' : 'rgba(150,142,126,0.62)');
  }
  // how high off the floor a thing hangs, in cells (its picture is lowered by dy of its own height: a minus lifts it)
  const HANG = { tool2: 0.6, hung: 0.2, hook: 0.2, gloves: 0.2, tally: 0.2, form: 0.42, niche: 0.4, count: 0.2, chalk: 0.24, scratches: 0.3, waybill: 0.36, camelbell: 0.46, cups: 0.44, fare: 0.42, coat: 0.3, vent: 0.04 };
  // what gives light of its own (engine units, as a coil's): candle-ends, the furnace's vents, the oven, a stove that is lit and cold; and the crew's tools, which are warm, a little
  const LIGHT = { p227_wax: [38, 25, 8], p227_vent: [40, 18, 4], p227_oven: [52, 26, 7], p227_stove: [14, 28, 46], p227_silica: [20, 17, 9], p227_waybill: [18, 13, 4], p227_tool1: [24, 15, 6], p227_tool2: [20, 14, 5], p227_tool3: [24, 15, 6], p227_tool4: [24, 15, 6], p227_tool5: [28, 18, 7], p227_tool6: [24, 15, 6], p227_brazier: [34, 17, 5], p227_waypost: [30, 22, 9] };
  const light = (e) => { if (e && LIGHT[e.sprite] && !e.lightCol) e.lightCol = LIGHT[e.sprite].map((v) => v * Math.min(1.2, e.scale || 1)); };
  const SP = {};
  // put down, or dropped: the same thing on its side on the floor, seen from a standing man's height (so half as deep as it is long), its shadow under it.
  // [how it is turned, its middle across and down, size]. The can stands, spout to the wall; the dipper stands, there being a mouthful in it, and its strap has fallen beside it; the rule lies on its ledge, at the height of an eye
  const LAID = { 1: [-1.36, 32, 54, 1.06], 3: [1.72, 36, 52, 1.04], 5: [-1.15, 33, 58, 1.12] };
  function lay(K, i) {
    const t = document.createElement('canvas'); t.width = 200; t.height = 200; const y = t.getContext('2d'), [a, mx, my, k] = LAID[i];
    const on = (dx, dy, ink) => { y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, 200, 200); y.translate(100, 100); y.rotate(a); y.scale(k, k); y.translate(-mx, -my); TOOL[i](penOn(y, 64, 104), 0); y.setTransform(1, 0, 0, 1, 0, 0); if (ink) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = ink; y.fillRect(0, 0, 200, 200); y.globalCompositeOperation = 'source-over'; } K.x.drawImage(t, 0, 0, 200, 200, dx - 36, dy + 2, 200, 92); };
    K.x.globalAlpha = 0.5; on(3, 6, '#000'); K.x.globalAlpha = 1; on(0, 2.4, 'rgba(8,6,4,0.72)'); on(0, 1.2, 'rgba(8,6,4,0.5)'); on(0, 0); K.x.globalAlpha = 1;
  }
  for (let i = 1; i <= 6; i++) SP['p227_tool' + i] = i === 4 ? [64, 104, 0.5, (K) => { K.sh(33, 98, 20, 3.6); TOOL[4](K, 2); K.grit(0.2, 2, 4); }]
    : i === 2 ? [128, 56, 0.27, (K) => { K.P([[6, 34], [122, 34], [114, 50], [14, 50]], K.G(0, 34, 0, 50, '#544d45', '#2c2824')).P([[10, 26], [118, 26], [122, 35], [6, 35]], K.G(0, 26, 0, 35, '#7c7368', '#5f574d')); K.E(66, 33, 40, 2.4, 'rgba(0,0,0,0.45)'); K.x.save(); K.x.translate(26, 33); K.x.rotate(-PI / 2 + 0.03); K.x.scale(0.62, 1.16); K.x.translate(-27, -34); TOOL[2](K, 0); K.x.restore(); K.grit(0.14, 2, 2); }]
    : i === 6 ? [112, 60, 0.3, (K) => { K.E(38, 54, 26, 5, 'rgba(0,0,0,0.42)').L([[52, 22], [66, 42], [84, 52], [100, 48], [98, 41], [80, 44], [66, 52], [50, 54]], 'rgba(0,0,0,0.45)', 5).L([[50, 21], [64, 40], [84, 49], [101, 46], [97, 39], [80, 42], [66, 50], [48, 52]], '#5b3d22', 4).L([[50, 20.4], [64, 39], [84, 48], [100, 45]], '#94694a', 1.2).R(74, 41, 7, 5, '#c0a040'); K.P([[20, 20], [54, 20], [50, 54], [24, 54]], K.G(20, 0, 54, 0, '#5e5e5c', '#c6c4bc', '#dedbd2', '#6f6d66')).E(37, 54, 13, 3, '#5a5954').E(37, 20, 17, 5.4, '#8a8881').E(37, 20.8, 14, 4, '#182326').E(33, 20.4, 7, 1.2, 'rgba(214,230,230,0.6)'); K.grit(0.18, 2, 6); }]
    : [128, 72, 0.32, (K) => { lay(K, i); K.grit(0.18, 2, i); }];
  for (let i = 1; i <= 6; i++) SP['p227_hung' + i] = [80, 128, 0.74, (K) => { niche(K, i - 1, 1); K.grit(0.16, 2, 20 + i); }], SP['p227_hook' + i] = [80, 128, 0.74, (K) => { niche(K, i - 1, 0); K.grit(0.16, 2, 20 + i); }];
  SP.p227_hook7 = [80, 128, 0.74, (K) => { niche(K, 6, 0); K.grit(0.16, 2, 27); }]; SP.p227_gloves = [80, 128, 0.74, (K) => { niche(K, 6, 2); K.grit(0.16, 2, 27); }];
  // the rail, on its two posts; worn bright where a hand goes
  SP.p227_rail = [160, 96, 0.62, (K) => { K.sh(80, 91, 66, 4); for (const a of [22, 134]) K.R(a, 24, 7, 66, K.G(a, 0, a + 7, 0, ...IRON)).R(a - 5, 86, 17, 5, '#2f2c29').E(a + 3.5, 22, 7, 7, '#4a4641'); K.R(4, 16, 152, 10, K.G(0, 16, 0, 26, '#8d867b', '#5c5750', '#2c2927')); for (let i = 0; i < 44; i++) { const t = Math.sin((i + 0.5) / 44 * PI); K.R(58 + i, 16, 1, 7, `rgba(255,240,204,${t * 0.72})`); } K.L([[30, 58], [134, 58]], '#3b3834', 4); K.grit(0.18, 2, 3); }];
  // the tally: a slate in a frame on the wall, seven names and two columns, the second empty
  SP.p227_tally = [112, 120, 0.72, (K) => { K.R(4, 4, 104, 112, K.G(4, 0, 108, 0, ...WOOD, '#4a3420')).R(10, 10, 92, 100, '#23282a').R(10, 10, 92, 2, '#101314'); K.words('NUMBER-FOUR HEAD', 56, 20, 8.4, '#d6d2c2').words('ON', 74, 32, 7, '#a9a697').words('OFF', 91, 32, 7, '#a9a697'); ['Reuter', 'Lenz', 'Brandt', 'Hartwig', 'Wenzel', 'Ulrich', 'Muty'].forEach((n, i) => { K.words(n, 16, 43 + i * 9.4, 8.6, '#cfcbbb', 'left').words('6', 74, 43 + i * 9.4, 8, '#cfcbbb'); K.R(12, 47.6 + i * 9.4, 88, 0.6, 'rgba(200,200,185,0.22)'); }); K.R(83, 28, 0.8, 80, 'rgba(200,200,185,0.4)').R(66, 28, 0.8, 80, 'rgba(200,200,185,0.4)'); K.grit(0.14, 1, 4); }];
  SP.p227_form = [72, 92, 0.42, (K) => { K.P([[5, 4], [66, 6], [68, 86], [4, 88]], K.G(0, 4, 0, 88, '#d9cda9', '#b7a77f')); K.P([[56, 6], [66, 6], [66, 18]], '#8f8160'); K.words('CONSORTIUM', 36, 14, 7, '#2a2118'); for (let i = 0; i < 4; i++) K.R(11, 25 + i * 9, 18, 1.4, '#4a3d2c').R(32, 27 + i * 9, 29, 0.8, '#8a7c60'); K.R(9, 62, 54, 12, 'rgba(60,44,28,0.14)').words('CAUSE:', 20, 65, 5.4, '#2a2118').words('SEAL FAILURE', 38, 71, 7.2, '#1d150e'); K.E(50, 80, 5, 5, 'rgba(120,36,24,0.5)'); K.grit(0.12, 2, 6); }];
  SP.p227_wax = [96, 72, 0.42, (K) => { K.sh(48, 66, 42, 5); K.P([[8, 66], [12, 44], [24, 32], [42, 28], [60, 30], [78, 40], [88, 66]], K.G(0, 28, 0, 66, '#e6d9b4', '#bba878', '#8a7850')); for (const [a, b, r, s] of [[22, 34, 5, 12], [36, 27, 5, 14], [50, 24, 4.4, 17], [63, 29, 5, 12], [75, 40, 4.4, 9], [30, 42, 4, 8], [55, 40, 5, 8]]) K.R(a - r, b, r * 2, s, K.G(a - r, 0, a + r, 0, '#b8a67a', '#f0e5c4', '#c2b085')).E(a, b, r, 1.7, '#f6ecd0').R(a - 0.6, b - 3, 1.2, 3, '#2a2016'); for (let i = 0; i < 9; i++) K.R(12 + i * 8.6, 46 + h2(i, 1, 4) * 8, 2.6, 8 + h2(i, 2, 4) * 9, 'rgba(250,240,212,0.55)'); K.E(50, 17, 2.4, 5, '#ffd27a').E(50, 18.6, 1.3, 2.6, '#fff6d8'); K.grit(0.07, 2, 7); }];
  function basket(K, pairs) {
    K.sh(48, 72, 38, 5); K.P([[8, 34], [88, 34], [80, 72], [16, 72]], K.G(8, 0, 88, 0, '#4a321a', '#94703f', '#7a5a32', '#4a321a')); for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) K.R(12 + i * 6 + (j % 2) * 3, 38 + j * 5.6, 3.6, 3, 'rgba(36,22,8,0.42)');
    const C = pairs ? ['#8c3a34', '#3f5a6a', '#b99a4e', '#5e6b44', '#7a4f6a', '#c9bfa6'] : ['#6b4c30', '#81603d', '#5a4632', '#74604a', '#4c3c2c'];
    for (let i = 0; i < 9; i++) { const a = 14 + i * 7.6, b = 28 - h2(i, 2, 8) * 11, c = C[i % C.length]; K.P([[a - 5, 36], [a - 5, b + 6], [a + 5, b + 5], [a + 5, 36]], c); for (let f = 0; f < 4; f++) K.E(a - 3.8 + f * 2.5, b + 4 - (f === 1 || f === 2 ? 2 : 0), 1.5, 4.4, c); K.E(a - 6.4, b + 11, 1.7, 3.6, c, 0.5); K.L([[a - 1, b + 2], [a - 1, b + 8]], 'rgba(0,0,0,0.3)', 0.8); if (pairs) K.R(a - 5, 31, 10, 1.4, 'rgba(255,250,230,0.35)'); } K.R(6, 33, 84, 5, K.G(6, 0, 90, 0, '#5e4222', '#b08a52', '#5e4222'));
    K.R(34, 46, 28, 15, '#dcd2b2'); for (let i = 0; i < 3; i++) K.R(37, 49 + i * 3.6, 22 - (i === 2 ? 8 : 0), 1, '#4a3d2c'); K.grit(0.14, 2, pairs ? 9 : 8);
  }
  SP.p227_breadbasket = [96, 80, 0.42, (K) => basket(K, false)]; SP.p227_mittens = [96, 80, 0.42, (K) => basket(K, true)];
  // a niche with something in it, to be looked at: 1 a thimble, 2 three hooks, 3 a whistle, 4 a cup with no handle, 5 blank, 6 spectacles
  for (let q = 1; q <= 6; q++) SP['p227_niche' + q] = [72, 84, 0.46, (K) => {
    K.R(2, 2, 68, 80, K.G(2, 0, 70, 0, '#3a3631', '#4e4943', '#403b36')).R(2, 2, 68, 2, '#6a635a').R(68, 2, 2, 80, '#24201d');
    if (q === 5) { K.R(10, 12, 52, 52, '#46413b').R(10, 12, 52, 1.5, '#2a2622').R(10, 62, 52, 1.5, '#6a635a'); K.grit(0.2, 2, 35); return; }
    K.R(9, 9, 54, 50, K.G(0, 9, 0, 59, '#0b0908', '#292420')).R(61, 9, 2, 50, '#4c463f').R(7, 59, 58, 3, '#7a7266');
    if (q === 2) for (const a of [21, 36, 51]) K.L([[a, 12], [a, 19], [a + 4, 22], [a + 6, 18]], '#b3aa9b', 2.6); else K.L([[36, 11], [36, 17], [40, 20], [42, 16]], '#a59c8e', 2.2);
    if (q === 1) K.P([[31, 58], [33, 47], [39, 47], [41, 58]], K.G(31, 0, 41, 0, '#77705f', '#e2dccb', '#8a8272')).E(36, 47, 3, 1.4, '#c8c1ae').E(35, 52, 0.7, 0.7, '#4a4438').E(38, 54, 0.7, 0.7, '#4a4438');
    if (q === 3) K.R(22, 50, 30, 6, K.G(0, 50, 0, 56, '#d5d3ca', '#7c7a74')).R(26, 51, 4, 2.6, '#14110e').E(34, 53, 1, 1, '#14110e').E(39, 53, 1, 1, '#14110e').E(44, 53, 1, 1, '#14110e');
    if (q === 4) { K.P([[27, 40], [45, 40], [43, 58], [29, 58]], K.G(27, 0, 45, 0, '#6a7f86', '#c2d0d0', '#7d9096')).E(36, 40, 9, 2.4, '#24282a'); K.R(45, 45, 2, 2, '#e8ecea').R(44, 52, 2, 2, '#e8ecea'); }
    if (q === 6) K.A(29, 53, 5, 0, PI * 2, '#c0a254', 1.6).A(41, 54, 5, 0, PI * 2, '#c0a254', 1.6).L([[34, 53], [36, 53]], '#c0a254', 1.6).E(29, 53, 4, 4, 'rgba(190,214,220,0.3)').L([[24, 53], [44, 48]], '#9a7e3a', 1.2);
    const t = { 1: 'HILDE KRANZ', 2: 'BAUMANN', 3: '', 4: 'HE LIKED THIS ONE', 6: '' }[q]; if (t) K.words(t, 36, 72, t.length > 12 ? 5.6 : 7, '#b8ae9c'); else for (let j = 0; j < 9; j++) K.R(15 + j * 4.8, 70, 3.4, 2, 'rgba(170,160,142,0.6)'); K.grit(0.16, 2, 30 + q);
  }];
  // ---- the Warm Wall
  SP.p227_oven = [144, 128, 1.0, (K) => { K.P([[4, 126], [4, 30], [30, 6], [114, 6], [140, 30], [140, 126]], K.G(4, 0, 140, 0, '#5a4a30', '#a2874e', '#8d7440', '#54452c')); for (let i = 0; i < 8; i++) for (const a of [12, 132]) K.E(a, 36 + i * 12, 2.4, 2.4, '#d8bc78').E(a + 0.7, 36.8 + i * 12, 1.8, 1.8, '#6a5426'); K.R(20, 24, 104, 3, 'rgba(40,28,10,0.5)').R(20, 112, 104, 3, 'rgba(40,28,10,0.5)'); K.E(72, 78, 40, 34, '#2b2118').E(72, 78, 35, 29, '#0d0806').E(72, 88, 29, 17, '#7a2a0c').E(72, 91, 23, 11, '#d5661a').E(72, 94, 15, 6, '#ffbe5a'); K.E(56, 90, 12, 6.4, '#4c2c12').E(55, 88, 11, 5, '#a8713a').E(88, 91, 12, 6.4, '#4c2c12').E(87, 89, 11, 5, '#b57c42'); K.A(72, 78, 40, PI * 1.05, PI * 1.95, '#c8a65c', 5); K.R(114, 60, 6, 42, '#3c3024').R(110, 74, 18, 7, '#8a867c'); K.grit(0.16, 3, 12); }];
  SP.p227_stove = [88, 120, 0.8, (K) => { K.sh(44, 114, 34, 5); K.R(38, 0, 13, 32, K.G(38, 0, 51, 0, '#24282c', '#6c767c', '#33383c')); K.P([[12, 108], [12, 38], [22, 28], [66, 28], [76, 38], [76, 108]], K.G(12, 0, 76, 0, '#23272a', '#56606a', '#69757e', '#2b3034')); for (const a of [16, 64]) K.R(a, 106, 8, 9, '#1f2225'); K.R(24, 48, 40, 40, '#0c1014'); for (let i = 0; i < 6; i++) { const a = 28 + i * 6.4, t = 12 + h2(i, 1, 13) * 14; K.P([[a - 3, 86], [a, 86 - t], [a + 3, 86]], '#7db4d8').P([[a - 1.4, 86], [a, 88 - t * 0.6], [a + 1.4, 86]], '#eaf8ff'); } for (let i = 0; i < 5; i++) K.R(26 + i * 8.4, 48, 2.4, 40, '#39424a'); for (let i = 0; i < 150; i++) { const a = 13 + h2(i, 2, 13) * 62, b = 34 + h2(i, 3, 13) * 70; if (a > 24 && a < 64 && b > 48 && b < 88) continue; K.R(a, b, 2 + h2(i, 4, 13) * 3, 1, `rgba(226,240,250,${0.25 + h2(i, 5, 13) * 0.5})`); } for (let i = 0; i < 12; i++) K.L([[20 + i * 4, 90], [18 + i * 4.3 + h2(i, 6, 13) * 4, 97 + h2(i, 7, 13) * 7]], 'rgba(236,246,252,0.8)', 1.2); K.R(33, 92, 24, 11, '#d8ceb0').words('DO NOT', 45, 98, 6, '#3a2418').L([[36, 92], [45, 87], [54, 92]], '#5a4a34', 0.8); }];
  // a vent in the furnace's back: hot iron behind a grate. `glow` in the pack gives the light
  SP.p227_vent = [96, 72, 0.42, (K) => { K.R(2, 2, 92, 68, K.G(2, 0, 94, 0, '#4c3c22', '#927846', '#4c3c22')).R(8, 8, 80, 56, '#1a0c06'); K.R(8, 8, 80, 56, K.G(0, 8, 0, 64, '#5c1c08', '#c2480e', '#ffa63c')); for (let i = 0; i < 40; i++) K.E(10 + h2(i, 1, 14) * 76, 22 + h2(i, 2, 14) * 40, 2 + h2(i, 3, 14) * 5, 1.5 + h2(i, 4, 14) * 3, i % 3 ? 'rgba(255,208,110,0.5)' : 'rgba(80,20,6,0.6)'); for (let i = 0; i < 8; i++) K.R(12 + i * 10, 8, 4, 56, '#2a1a10').R(12 + i * 10, 8, 1, 56, '#8a4a1c'); for (const [a, b] of [[5, 5], [91, 5], [5, 67], [91, 67]]) K.E(a, b, 2, 2, '#d8bc78'); }];
  SP.p227_place = [88, 48, 0.3, (K) => { K.sh(44, 42, 38, 4.6); K.P([[6, 40], [8, 28], [20, 24], [68, 24], [80, 28], [82, 40]], K.G(0, 24, 0, 40, '#75684e', '#443b2b')).P([[10, 28], [22, 25], [66, 25], [78, 28], [66, 33], [22, 33]], '#8a7a5a'); for (let i = 0; i < 6; i++) K.L([[18 + i * 10, 26], [16 + i * 11, 39]], 'rgba(30,24,14,0.35)', 1); K.E(44, 29, 16, 3, 'rgba(40,32,20,0.4)'); K.grit(0.16, 2, 15); }];   // a folded blanket on the stone: a place to sit
  SP.p227_cups = [96, 48, 0.3, (K) => { K.R(2, 34, 92, 6, K.G(0, 34, 0, 40, '#8a6844', '#4a3420')).R(10, 40, 5, 8, '#3a2817').R(80, 40, 5, 8, '#3a2817'); for (let i = 0; i < 5; i++) { const a = 12 + i * 12, c = ['#a39a86', '#7f8e92', '#b08a62', '#9c9484', '#8a7a68'][i]; K.P([[a - 5, 34], [a - 4, 23], [a + 4, 23], [a + 5, 34]], c).E(a, 23, 4, 1.2, 'rgba(255,255,255,0.4)').R(a + 3, 24, 1.6, 10, 'rgba(0,0,0,0.3)'); } K.R(72, 17, 17, 17, K.G(72, 0, 89, 0, '#6c6a62', '#bdb9ab', '#7a776d')).R(76, 18.4, 9, 1.8, '#14110d'); K.grit(0.14, 2, 16); }];
  // ---- the sand-way
  SP.p227_silica = [64, 56, 0.24, (K) => { K.sh(32, 50, 20, 4); K.P([[12, 44], [15, 24], [28, 10], [42, 12], [53, 28], [50, 45], [34, 50], [18, 49]], K.G(12, 10, 52, 50, '#f4ead0', '#c9b58a', '#7e6a48')); K.P([[28, 10], [42, 12], [37, 25], [24, 24]], '#fff8e4').P([[42, 12], [53, 28], [44, 34], [37, 25]], '#dac79c').P([[24, 24], [37, 25], [34, 42], [19, 38]], '#e6d6ae'); K.L([[37, 25], [34, 42], [44, 34]], 'rgba(255,255,255,0.7)', 1); }];
  const board = (two) => (K) => { K.sh(64, 122, 46, 4); K.R(20, 60, 8, 62, K.G(20, 0, 28, 0, ...WOOD)).R(100, 60, 8, 62, K.G(100, 0, 108, 0, ...WOOD)); K.R(4, 6, 120, 76, K.G(4, 0, 124, 0, '#5a4024', '#94703f', '#5a4024')).R(9, 11, 110, 66, '#222826'); K.words('ROAD CLOSED', 64, 22, 11.4, '#e4ddc8').words('BY THE HOUSES, 413', 64, 35, 8, '#c9c2ae'); K.words('TERM:', 28, 49, 8.6, '#c9c2ae'); if (two) { K.R(44, 43, 70, 12, 'rgba(206,200,184,0.2)').words('OPEN-ENDED', 80, 49, 9.4, '#fffaf0').words('S. AL-HARITH', 80, 65, 8.6, '#fffaf0'); } else { K.words('NONE GIVEN', 80, 49, 9.4, '#e4ddc8').L([[50, 56.4], [82, 55.4], [110, 56.8]], '#fffdf2', 1.8).L([[51, 58.4], [84, 57.8], [108, 59]], '#fffdf2', 1.2); } K.grit(0.12, 2, 17); };
  SP.p227_board = [128, 128, 0.92, board(false)]; SP.p227_board2 = [128, 128, 0.92, board(true)];
  function bale(K, a, b, w, h, s) { K.R(a, b, w, h, K.G(a, 0, a + w, 0, '#7e7058', '#cdbf9f', '#a99a7a', '#6e614a')); for (let i = 0; i < 60; i++) K.E(a + 3 + h2(i, s, 1) * (w - 6), b + 3 + h2(i, s, 2) * (h - 6), 3, 1.8, i % 2 ? 'rgba(236,226,200,0.32)' : 'rgba(80,66,42,0.22)'); K.R(a, b, w, 1.6, 'rgba(255,248,226,0.5)').R(a, b + h - 2, w, 2, 'rgba(30,22,10,0.5)'); for (const q of [0.27, 0.73]) K.R(a + w * q, b, 2.4, h, '#5e4a2a').R(a + w * q, b, 0.8, h, '#a28a58'); }
  SP.p227_bales = [128, 128, 1.0, (K) => { K.sh(64, 123, 60, 5); bale(K, 2, 88, 62, 36, 1); bale(K, 65, 88, 61, 36, 2); bale(K, 8, 51, 54, 36, 3); bale(K, 64, 52, 58, 35, 4); bale(K, 4, 15, 58, 35, 5); bale(K, 65, 14, 56, 37, 6); K.E(66, 74, 17, 25, 'rgba(26,20,10,0.6)').E(66, 78, 12, 19, 'rgba(14,10,4,0.55)'); K.grit(0.1, 3, 18); }];   // with the dent of a man in them
  SP.p227_salt = [144, 112, 0.86, (K) => { K.sh(72, 106, 66, 5); K.P([[8, 106], [10, 26], [26, 12], [118, 12], [134, 26], [136, 106]], K.G(8, 0, 136, 0, '#6a604c', '#b9ac8e', '#a2957a', '#5e543f')); for (const a of [42, 74, 106]) K.L([[a, 14], [a - 2, 104]], 'rgba(48,38,22,0.35)', 2); for (const b of [44, 75]) K.L([[10, b], [134, b]], 'rgba(48,38,22,0.35)', 2); for (let i = 0; i < 15; i++) K.L([[12 + i * 9, 92 + h2(i, 1, 19) * 6], [10 + i * 9 + h2(i, 2, 19) * 6, 106]], 'rgba(40,32,18,0.4)', 1.6); for (const b of [34, 62]) K.L([[8, b + 4], [44, b], [100, b + 1], [136, b + 5]], '#5c4424', 4).L([[8, b + 3], [44, b - 1], [100, b], [136, b + 4]], '#a88a54', 1.2); K.L([[72, 12], [71, 60], [73, 106]], '#5c4424', 4).L([[71, 12], [70, 60], [72, 106]], '#a88a54', 1.2); K.E(72, 62, 6, 5, '#7a5e34').L([[72, 64], [64, 78]], '#7a5e34', 2.4).L([[73, 64], [82, 77]], '#7a5e34', 2.4); K.grit(0.12, 3, 19); }];
  SP.p227_waybill = [56, 80, 0.28, (K) => { K.L([[28, 2], [28, 9]], '#8d867b', 3); K.R(8, 9, 40, 62, K.G(8, 0, 48, 0, '#6e5020', '#d2a94e', '#f0d488', '#8a6628')); K.R(8, 9, 40, 1.6, '#fff0bc').R(8, 69, 40, 2, '#4e3812').E(28, 13, 2.4, 2.4, '#2a1c08'); for (let i = 0; i < 4; i++) K.R(13, 21 + i * 5.4, i === 2 ? 20 : 30, 1.8, '#4e3812'); for (let i = 0; i < 5; i++) K.L([[13, 47 + i * 4.6], [22, 46 + i * 4.8], [31, 47.4 + i * 4.6], [43 - (i === 4 ? 14 : 0), 46.4 + i * 4.7]], '#fff4cc', 0.9); K.grit(0.1, 2, 21); }];
  // the way-bill on a post of its own at the turning, at the height of an eye; and the post when you have taken it
  const post = (bill) => (K) => { K.sh(40, 154, 26, 5); K.P([[31, 154], [33, 14], [38, 6], [44, 6], [49, 14], [50, 154]], K.G(31, 0, 50, 0, '#3e2c1a', '#8a6844', '#a88458', '#4a3420')); for (let i = 0; i < 9; i++) K.L([[34 + h2(i, 1, 51) * 12, 30 + i * 13], [34 + h2(i, 2, 51) * 12, 44 + i * 13]], 'rgba(40,26,12,0.35)', 1.2); K.P([[14, 156], [26, 142], [40, 138], [56, 141], [68, 156]], '#d2b581').P([[20, 156], [34, 147], [52, 148], [62, 156]], '#e6cc9a');
    if (bill) { K.R(12, 34, 58, 46, 'rgba(0,0,0,0.35)'); K.R(10, 30, 60, 46, K.G(10, 30, 70, 76, '#8a6426', '#e6c063', '#fbe7a6', '#c1923c')); K.R(10, 30, 60, 2, '#fff5cc').R(10, 74, 60, 2, '#5a3f12').R(10, 30, 2, 46, '#ffeebb').R(68, 30, 2, 46, '#6e4e1a'); K.E(40, 35, 2.6, 2.6, '#2a1c08').E(39.4, 34.4, 1, 1, '#d8d0c0'); for (let i = 0; i < 3; i++) K.R(17, 42 + i * 5, i === 2 ? 30 : 46, 2, '#4e3812'); for (let i = 0; i < 4; i++) K.L([[17, 60 + i * 4], [30, 59 + i * 4.2], [44, 60.6 + i * 4], [62 - (i === 3 ? 20 : 0), 59.4 + i * 4]], '#fffbe6', 1); }
    else { K.E(40, 35, 2.4, 2.4, '#1c1208').L([[40, 35], [43, 38]], '#9a9284', 1.6); } K.grit(0.1, 2, 51); };
  SP.p227_waypost = [80, 160, 1.02, post(true)]; SP.p227_waypost2 = [80, 160, 1.02, post(false)];
  SP.p227_tally2 = [112, 120, 0.72, (K) => { SP.p227_tally[3](K); for (let i = 0; i < 7; i++) K.L([[90.4 + h2(i, 1, 52), 39.4 + i * 9.4], [91.6 - h2(i, 2, 52), 46.6 + i * 9.4]], '#fffdf0', 1.7); }];   // one stroke each, under OFF
  SP.p227_brazier = [96, 80, 0.44, (K) => { K.sh(48, 74, 34, 5); for (const [a, b] of [[28, 20], [68, 76], [48, 48]]) K.L([[a, 46], [b, 74]], '#2a2622', 4); K.P([[16, 32], [80, 32], [70, 54], [26, 54]], K.G(16, 0, 80, 0, '#1e1a18', '#5c534a', '#2a2521')); for (let i = 0; i < 7; i++) K.R(23 + i * 7.6, 38, 3, 10, i % 2 ? '#d05a1c' : '#a83a10'); K.E(48, 32, 32, 7, '#1a1412').E(48, 31, 28, 5.4, '#8a2c0c'); for (let i = 0; i < 26; i++) { const a = 24 + h2(i, 1, 53) * 48; K.E(a, 29 + h2(i, 2, 53) * 4, 3.4, 2.2, ['#3a1a10', '#c8501a', '#ef8a34', '#ffb65c'][i % 4]); } K.R(56, 14, 22, 13, K.G(56, 0, 78, 0, '#2c2824', '#6e665c', '#3a342e')).L([[78, 18], [90, 13]], '#4a443c', 3).E(67, 14, 11, 2.6, '#17120e'); }];   // a pan of coals and a pan of coffee: coals give a glow, and do not blind
  SP.p227_chalk = [112, 96, 0.62, (K) => { const c = 'rgba(246,240,224,0.92)', d = 'rgba(246,240,224,0.4)'; const st = (p, t) => K.L(p, d, t + 2).L(p, c, t); st([[12, 8], [13, 30]], 2.4); st([[40, 7], [41, 31]], 2.4); K.words('WALK', 80, 20, 12, c); st([[18, 38], [19, 58]], 2.4); st([[32, 37], [33, 59]], 2.4); K.words('WALK FAST', 78, 49, 10, c); st([[22, 66], [22, 88]], 2.4); st([[28, 66], [28, 88]], 2.4); K.A(78, 72, 5.4, 0, PI * 2, c, 2); st([[78, 78], [78, 90]], 2); st([[78, 81], [69, 78], [70, 68], [76, 65]], 1.8); st([[78, 81], [87, 78], [86, 68], [80, 65]], 1.8); }];
  SP.p227_camelbell = [48, 56, 0.28, (K) => { K.L([[24, 0], [24, 12]], '#7a5e34', 3); K.P([[14, 40], [16, 20], [24, 11], [32, 20], [34, 40]], K.G(14, 0, 34, 0, ...BRASS, '#74551f')); K.R(12, 39, 24, 3.4, '#8a6628'); K.P([[18, 42], [30, 42], [32, 52], [26, 50], [22, 54], [17, 50]], '#a89878').L([[19, 45], [30, 47]], '#5c4e36', 1).L([[22, 50], [21, 55]], '#a89878', 1); K.grit(0.14, 2, 22); }];
  SP.p227_coat = [96, 60, 0.34, (K) => { K.R(0, 48, 96, 8, K.G(0, 48, 0, 56, '#a68a62', '#5e4a30')); K.P([[12, 48], [12, 26], [22, 18], [74, 18], [84, 26], [84, 48]], K.G(0, 18, 0, 48, '#4f5a63', '#2c333a')); K.L([[13, 34], [83, 34]], '#20262b', 1.6).L([[13, 41], [83, 41]], '#20262b', 1.2); K.P([[36, 18], [48, 28], [60, 18]], '#6a7680'); for (let i = 0; i < 3; i++) K.E(66, 24 + i * 8, 1.8, 1.8, '#b9a26a'); K.L([[14, 27], [82, 27]], 'rgba(200,190,160,0.25)', 1); K.grit(0.14, 2, 23); }];
  SP.p227_scratches = [96, 72, 0.5, (K) => { for (let r = 0; r < 6; r++) for (let i = 0; i < 24; i++) { if (h2(i, r, 24) < 0.06) continue; const a = 5 + i * 3.7, b = 5 + r * 11; K.L([[a, b + h2(i, r, 25) * 2], [a + 0.8, b + 7 + h2(i, r, 26) * 2]], 'rgba(238,222,184,0.9)', 1); } }];
  SP.p227_ring = [128, 40, 0.3, (K) => { K.sh(64, 26, 60, 12); K.E(64, 24, 60, 13, '#6e614a').E(64, 21, 56, 11, '#a99b7c').E(64, 23, 40, 7, '#5a4d38').E(64, 24, 34, 5, '#7b6d54'); for (let i = 0; i < 80; i++) { const t = h2(i, 1, 27) * PI * 2, r = 0.8 + h2(i, 2, 27) * 0.2; K.E(64 + Math.cos(t) * 57 * r, 22 + Math.sin(t) * 11 * r, 3, 1.4, i % 2 ? 'rgba(222,210,180,0.6)' : 'rgba(60,48,30,0.4)'); } }];
  SP.p227_ash = [112, 44, 0.2, (K) => { K.sh(56, 34, 50, 8); K.E(56, 27, 42, 12, '#3b352c').E(56, 27, 34, 9, '#8f887b').E(52, 26, 20, 5, '#b9b2a3').E(62, 29, 12, 3, '#4c463c'); for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2, x0 = 56 + Math.cos(t) * 46, y0 = 25 + Math.sin(t) * 13, r = 6.5 + h2(i, 1, 31) * 3; K.E(x0, y0 + 1.5, r, r * 0.72, '#4a4032').E(x0, y0, r, r * 0.68, ['#a08a68', '#8a7658', '#b39c78'][i % 3]).E(x0 - 1.5, y0 - 1.8, r * 0.5, r * 0.26, 'rgba(255,240,206,0.35)'); } K.R(88, 8, 9, 10, K.G(88, 0, 97, 0, '#6d7f86', '#cfd8d6', '#7d8f95')).E(92.5, 8, 4.5, 1.4, '#22282a'); K.grit(0.14, 2, 31); }];   // a ring of stones, a little ash, one cup
  SP.p227_sandfall = [128, 128, 1.12, (K) => { K.P([[2, 126], [8, 84], [16, 30], [30, 6], [98, 4], [112, 28], [121, 80], [126, 126]], K.G(0, 4, 0, 126, '#8c7448', '#c8a970', '#e2c690')); for (let i = 0; i < 260; i++) { const a = 8 + h2(i, 1, 32) * 112, b = 8 + h2(i, 2, 32) * 108, l = 6 + h2(i, 3, 32) * 22; const w = Math.min(1, (b + 10) / 60); if (Math.abs(a - 64) > 30 + 32 * w) continue; K.L([[a, b], [a + (a - 64) * 0.02, b + l]], i % 3 ? 'rgba(255,236,190,0.28)' : 'rgba(96,72,36,0.3)', 1.2); } K.P([[0, 127], [18, 112], [46, 103], [84, 104], [110, 113], [127, 127]], K.G(0, 103, 0, 127, '#e9cf9a', '#a98c58')); K.grit(0.16, 1, 32); }];   // the mouth: the sand has come down in it like a door
  SP.p227_sacks = [120, 88, 0.62, (K) => { K.sh(60, 84, 56, 4); const sack = (x0, y0, w, h, i) => { K.P([[x0 + 2, y0 + h], [x0, y0 + h * 0.4], [x0 + w * 0.2, y0 + 6], [x0 + w * 0.8, y0 + 5], [x0 + w, y0 + h * 0.42], [x0 + w - 2, y0 + h]], K.G(x0, 0, x0 + w, 0, '#4c4232', '#86765a', '#6e6048', '#40372a')); K.P([[x0 + w * 0.3, y0 + 7], [x0 + w * 0.36, y0 - 3], [x0 + w * 0.64, y0 - 4], [x0 + w * 0.7, y0 + 6]], '#7a6b50').L([[x0 + w * 0.28, y0 + 7], [x0 + w * 0.72, y0 + 6]], '#33291a', 2); for (let k = 0; k < 4; k++) K.L([[x0 + 6 + k * w * 0.23, y0 + 14 + h2(i, k, 33) * 8], [x0 + 5 + k * w * 0.24, y0 + h - 5]], 'rgba(30,22,12,0.35)', 1.2); }; sack(4, 42, 38, 42, 1); sack(40, 44, 38, 40, 2); sack(76, 41, 40, 43, 3); sack(20, 10, 38, 38, 4); sack(58, 11, 40, 37, 5); K.grit(0.16, 2, 33); }];
  const bone = (K, a, b, c, d, t) => { K.L([[a, b], [c, d]], '#6f6148', t + 1.6).L([[a, b], [c, d]], '#d9cba8', t).L([[a, b - t * 0.25], [c, d - t * 0.25]], '#f4ead0', t * 0.35); for (const [x0, y0] of [[a, b], [c, d]]) K.E(x0, y0, t * 0.75, t * 0.7, '#e2d5b4').E(x0 + 1, y0 + 1, t * 0.35, t * 0.3, '#8a7a5a'); };
  const heap = (K, w, y0) => K.P([[4, y0 + 8], [w * 0.2, y0], [w * 0.55, y0 - 4], [w * 0.85, y0 + 1], [w - 4, y0 + 8]], K.G(0, y0 - 4, 0, y0 + 8, '#e4cb98', '#b99b66'));
  SP.p227_bones = [112, 48, 0.24, (K) => { K.sh(56, 42, 50, 4); bone(K, 16, 34, 48, 26, 4.4); bone(K, 60, 36, 94, 30, 4.2); bone(K, 40, 37, 74, 22, 3.4); for (let i = 0; i < 5; i++) K.L([[70 + i * 6, 34], [73 + i * 6, 20 - i], [82 + i * 5, 15 + i]], '#6f6148', 3.4).L([[70 + i * 6, 34], [73 + i * 6, 20 - i], [82 + i * 5, 15 + i]], '#dccfad', 2); heap(K, 112, 36); K.grit(0.1, 2, 36); }];   // in the last of the sand; nothing to say whose
  SP.p227_camel = [144, 72, 0.5, (K) => { K.sh(72, 66, 62, 5); K.L([[22, 54], [44, 44], [70, 40], [98, 44], [120, 56]], '#6f6148', 6.4).L([[22, 54], [44, 44], [70, 40], [98, 44], [120, 56]], '#d6c8a4', 4.4); for (let i = 0; i < 8; i++) { const a = 40 + i * 8.6, r = 22 - Math.abs(i - 3) * 2.6; K.L([[a, 43], [a - 6, 43 - r * 0.8], [a - 2, 43 - r * 1.35], [a + 6, 43 - r * 1.5]], '#6f6148', 4).L([[a, 43], [a - 6, 43 - r * 0.8], [a - 2, 43 - r * 1.35], [a + 6, 43 - r * 1.5]], '#e2d6b6', 2.6); } K.P([[116, 50], [124, 40], [137, 44], [141, 54], [132, 58], [120, 60]], '#d6c8a4').E(127, 47, 2.4, 2, '#3a2f20').R(134, 53, 7, 2, '#8a7a5a'); heap(K, 144, 58); K.grit(0.1, 2, 37); }];
  SP.p227_roll = [112, 48, 0.24, (K) => { K.sh(56, 43, 50, 4); K.R(8, 14, 96, 28, K.G(0, 14, 0, 42, '#a8906a', '#8a7048', '#4e3c24')); for (let i = 0; i < 6; i++) K.R(12 + i * 16, 14, 4, 28, i % 2 ? 'rgba(140,58,40,0.55)' : 'rgba(60,74,86,0.5)'); K.E(104, 28, 6, 14, '#7a6240').E(104, 28, 4, 9, '#a48c64').E(104, 28, 2, 4.4, '#5a4628'); for (const a of [30, 78]) K.R(a, 12, 5, 31, '#4a3018').R(a, 12, 1.6, 31, '#8a6238').R(a, 24, 5, 5, '#b89a50'); K.grit(0.14, 2, 38); }];   // a blanket, rolled and strapped
  SP.p227_marker = [56, 128, 0.84, (K) => { K.sh(28, 123, 21, 4); K.P([[14, 122], [15, 22], [21, 6], [36, 5], [41, 21], [43, 122]], K.G(14, 0, 43, 0, '#74644a', '#c0a97e', '#9c8660', '#5e5038')); K.P([[15, 44], [15, 22], [21, 6], [36, 5], [41, 21], [42, 42], [34, 47], [24, 43]], K.G(15, 0, 42, 0, '#b9b4a4', '#fbf8ec', '#e2dccb', '#9d988a')); for (let i = 0; i < 3; i++) K.L([[17, 62 + i * 9], [30, 61 + i * 9]], '#3e3220', 3).L([[17, 63.4 + i * 9], [30, 62.4 + i * 9]], 'rgba(255,240,206,0.4)', 1); K.P([[4, 126], [12, 116], [30, 113], [46, 117], [54, 126]], '#cfb27e'); K.grit(0.16, 2, 39); }];   // a lee-stone, limewashed at the top so that it can be found in a hurry
  SP.p227_fare = [112, 40, 0.17, (K) => { K.E(34, 26, 25, 11, '#6e4624').E(34, 23, 24, 11, K.G(0, 12, 0, 34, '#c98f50', '#9a6430')); for (let i = 0; i < 4; i++) K.L([[18 + i * 10, 17], [24 + i * 10, 29]], '#e9c48c', 2); K.P([[58, 37], [58, 27], [66, 22], [74, 27], [75, 37]], '#b07a42').E(66, 28, 6, 5, '#ead0a0'); K.R(78, 34, 22, 2.4, '#c9c5bb').R(98, 33.4, 11, 3.6, '#4e3218'); for (const [a, c] of [[86, '#8fa0a4'], [98, '#b89468']]) K.R(a, 17, 10, 15, K.G(a, 0, a + 10, 0, '#4c4a44', c, '#5c5a52')).E(a + 5, 17, 5, 1.6, '#1e1a16'); for (let i = 0; i < 12; i++) K.R(50 + h2(i, 1, 43) * 30, 35 + h2(i, 2, 43) * 3, 1.6, 1.2, '#d9b47c'); K.grit(0.12, 1, 43); }];   // half a loaf, a heel of it, a knife and two cups: on a table
  SP.p227_count = [128, 72, 0.62, (K) => { for (let i = 0; i < 30; i++) { const c = i % 10, r = Math.floor(i / 10), a = 5 + c * 12.2, b = 6 + r * 17; for (let k = 0; k < 4; k++) K.L([[a + k * 2.2, b], [a + 0.6 + k * 2.2, b + 11]], 'rgba(240,235,222,0.85)', 1); K.L([[a - 1, b + 9], [a + 8, b + 2]], 'rgba(240,235,222,0.85)', 1); } K.L([[92, 57], [93, 69]], 'rgba(255,252,242,0.98)', 1.6); }];
  SP.p227_bench = [144, 72, 0.6, (K) => { K.sh(72, 67, 62, 4.6); for (const a of [16, 116]) K.R(a, 34, 11, 32, K.G(a, 0, a + 11, 0, ...WOOD)); K.R(6, 26, 132, 10, K.G(0, 26, 0, 36, '#9c7c54', '#5a4024')); K.R(38, 8, 46, 19, K.G(38, 0, 84, 0, '#3a3632', '#5c564f', '#383430')).R(38, 8, 46, 1.6, '#7f776c').R(44, 13, 13, 9, '#141110'); K.L([[92, 25], [116, 23]], '#a8a093', 2.6).P([[115, 21], [122, 22.6], [115, 25]], '#ded7c8'); K.R(22, 14, 5, 12, '#6d4e2e').R(16, 8, 17, 8, '#77726a'); for (let i = 0; i < 22; i++) K.R(40 + h2(i, 1, 28) * 60, 24 + h2(i, 2, 28) * 3, 2, 1.2, '#7b746a'); K.grit(0.14, 2, 28); }];

  function paint() {
    if (typeof Engine === 'undefined' || !Engine.addTexture || typeof document === 'undefined') return;
    const T = { p227_niches: niches, t_p227_basalt: basalt, t_p227_sand: sand, t_p227_sandrock: sandrock };
    for (const k in T) if (!Engine.textures[k]) { try { Engine.addTexture(k, T[k]()); } catch (e) { warnOnce('texture ' + k, e); } }
    for (const k in SP) if (!Engine.sprites[k]) { const [w, h, hs, fn] = SP[k], up = HANG[k.slice(5)] || HANG[k.slice(5).replace(/[0-9]+$/, '')] || 0; try { Engine.addSprite(k, { w, h, hs, cx: 0.5, dy: -up / hs, data: draw(w, h, fn) }); } catch (e) { warnOnce('sprite ' + k, e); } }
  }
  paint();
  if (typeof document !== 'undefined' && document.head && !document.getElementById('p227b-style')) { const st = document.createElement('style'); st.id = 'p227b-style'; st.textContent = '#p227-hands { position: absolute; transform: translateX(-50%); pointer-events: none; z-index: 4; } #game.p227h #hint, #game.p227h #lockhint { visibility: hidden; } #game.p227h #mods-act { top: 71%; } #game.touchmode.p227h #mods-act { top: 96%; } #p227-hands canvas { display: block; width: 100%; height: auto; image-rendering: pixelated; } #game.p227 #hint:not(:empty) { background: rgba(10,7,4,.72); padding: .1cqh .9cqw; border-radius: .3cqw; } #game.p227 #msgs .m { background: linear-gradient(90deg, rgba(10,7,4,.62), rgba(10,7,4,.5) 70%, rgba(10,7,4,0)); padding: 0 1.4cqw 0 .4cqw; }'; document.head.appendChild(st); }

  // ---------------------------------------------------------------- the people: the game's own painted townsman and townswoman in their own clothes
  // (js/dress182.js's painter: every zone of the painting re-coloured with its own light and shade kept, the face and the hands left alone). They are
  // made as soon as the pictures are in, so that a pack in the library knows them at the title.
  const FOLK = {
    muty: { base: 'M', cap: '#2e2a28', shirt: '#7a5a40', apron: '#4c3a2a', legs: '#2f2b29', kerchief: '#b0402a', grime: 0.18 },
    frieda: { base: 'W', scarf: '#b84c30', bodice: '#6e5a46', apron: '#e8dfc8', skirt: '#4a3a30' },
    berta: { base: 'W', scarf: '#46424a', bodice: '#5c4a42', shawl: ['#74727c', 58], apron: '#8c8276', skirt: '#3a343c' },
    hannelore: { base: 'W', scarf: '#96703a', bodice: '#7a5238', apron: '#bca888', skirt: '#40342e' },
    ilka: { base: 'W', scarf: '#506070', bodice: '#3c4852', shawl: ['#86503c', 60], apron: '#706c66', skirt: '#30343a' },
    alma: { base: 'W', scarf: '#aaa498', bodice: '#5a565e', apron: '#504c54', skirt: '#504c54', collar: '#8e887c', grime: 0.2, pallor: true },
    wilhelm: { base: 'M', cap: '#3c3632', shirt: '#625a52', apron: '#40342c', legs: '#302c2e', pallor: true },
    jost: { base: 'M', cap: '#5e3e2a', shirt: '#80503a', apron: '#80503a', split: 84, legs: '#36322f', pallor: true },
    emil: { base: 'M', cap: '#6c6860', shirt: '#4c5058', apron: '#4c5058', vneck: '#c8c2b4', buttons: '#a48e5c', legs: '#2e2e32', pallor: true },
    emil_held: { base: 'M', cap: '#6c6860', shirt: '#7c5c3c', apron: '#7c5c3c', vneck: '#565a62', buttons: '#c0a468', legs: '#2e2e32', up: 2 },
    soraya: { base: 'W', scarf: '#d8a64c', bodice: '#8c4c36', shawl: ['#e2d0a6', 62], apron: '#c08c4c', skirt: '#5c3c4c', ears: '#e2b454' },
  };
  function people() {
    if (typeof DRESS182 === 'undefined' || typeof Engine === 'undefined') return;
    for (const k in FOLK) { const n = 'p227_' + k, t = 'p227_' + k; if (Engine.sprites[n]) continue; try { DRESS182.L[t] = FOLK[k]; if (DRESS182.paintLook(t)) { Engine.addSprite(n, Object.assign({}, Engine.sprites['d182_' + t])); delete Engine.sprites['d182_' + t]; } } catch (e) { warnOnce('people ' + k, e); } finally { delete DRESS182.L[t]; } if (Engine.sprites[n]) { try { bundle(Engine.sprites[n], k); } catch (e) { warnOnce('bundle ' + k, e); } for (const lean of [0, 1]) try { const sp = FOLK[k].up ? raised(Engine.sprites[n], FOLK[k].up) : Engine.sprites[n]; SIT[n + '_l160s' + lean] = [seated(sp, lean, k), upper(sp, lean)]; if (/^emil/.test(k)) { const q = armless(sp, FOLK[k].up || 0); BARE[n + '_l160s' + lean] = [seated(q, lean, k), upper(q, lean)]; } } catch (e) { warnOnce('seated ' + k, e); } } }
    was = null; seats();
  }
  // The painted townswoman carries a clay jar. Only Frieda and Soraya keep it: in the others' arms it is a bundle, of wool or of bread
  const HOLDS = { berta: [96, 90, 100], hannelore: [190, 140, 84], ilka: [104, 74, 58], alma: [92, 88, 96] };
  function bundle(sp, k) {
    const c = HOLDS[k]; if (!c) return; const d = sp.data; let n = 0, sum = 0; const hit = [];
    for (let y = 30; y <= 78; y++) for (let x = 24; x < sp.w; x++) { const i = y * sp.w + x, v = d[i]; if ((v >>> 24) < 128) continue; const r = v & 255, g = (v >>> 8) & 255, b = (v >>> 16) & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (x < 31 || mx < 30 || r < g || g < b || (mx - mn) / (mx + 1) < 0.34 || y < 34 || y > 73) continue; hit.push(i); sum += r * 0.4 + g * 0.45 + b * 0.15; n++; }
    if (n < 60) return; const mean = sum / n; for (const i of hit) { const v = d[i], l = ((v & 255) * 0.4 + ((v >>> 8) & 255) * 0.45 + ((v >>> 16) & 255) * 0.15) / mean, q = 0.75 + (l - 1) * 0.8 + 0.25; d[i] = (((v >>> 24) << 24) | (cl(c[2] * q) << 16) | (cl(c[1] * q) << 8) | cl(c[0] * q)) >>> 0; }
  }
  // Which of the two seated pictures the name stands for now: the one to the lap while the 3D view is up
  const SIT = {}, BARE = {}; let was = null, bare = false; const SEAT = 0.2;
  function seats() { let up = false; try { up = typeof R3D !== 'undefined' && !!R3D.shown() && !!(GS.prog && GS.prog.p); } catch (e) { up = false; } if (up === was) return; was = up; for (const k in SIT) if (Engine.sprites[k]) Engine.sprites[k] = now227(k); else { Engine.addSprite(k, now227(k)); Engine.sprites[k] = now227(k); } }
  const now227 = (k) => (bare && BARE[k] ? BARE[k] : SIT[k])[was ? 1 : 0];
  function bared(on) { if (on === bare || was === null) return; bare = on; for (const k in BARE) if (Engine.sprites[k]) Engine.sprites[k] = now227(k); }
  // the same man without his forearms: they are in the picture of the hands, and he has two (below his rolled cuffs, everything outside the apron)
  function armless(sp, n) { const d = sp.data.slice(), w = sp.w; for (let y = 64; y < 94; y++) for (let x = 0; x < w; x++) if (x < (y < 82 ? 15 : 10) || x >= 47) d[(y + n) * w + x] = 0; return Object.assign({}, sp, { data: d, mips: null }); }
  // his head up: the same painting, its neck a little longer and its face to you
  function raised(sp, n) { const w = sp.w, d = new Uint32Array(w * (sp.h + n)), neck = 25; for (let y = 0; y < sp.h + n; y++) { const sy = y < neck ? y : y < neck + n ? neck : y - n; d.set(sp.data.subarray(sy * w, sy * w + w), y * w); } return Object.assign({}, sp, { h: sp.h + n, data: d, hs: (sp.hs || 1) * (sp.h + n) / sp.h }); }
  function upper(sp, lean) {   // head to hips, set down on the seat
    const w = sp.w, H = sp.h, src = sp.data; let t = 0, b = H - 1; const has = (y) => { for (let x = 0; x < w; x++) if ((src[y * w + x] >>> 24) >= 128) return true; return false; }; while (t < H && !has(t)) t++; while (b > t && !has(b)) b--;
    const cut = t + Math.round((b - t + 1) * 0.53), d = new Uint32Array(w * cut), low = lean ? 3 : 0;
    for (let y = low; y < cut; y++) { const sy = y - low, bow = lean ? Math.round((1 - y / cut) * 2.4) : 0; for (let x = 0; x < w; x++) { const fx = x - bow; if (fx >= 0 && fx < w) d[y * w + x] = src[sy * w + fx]; } }
    const hs = (sp.hs || 1) * cut / H; return { w, h: cut, data: d, hs, cx: sp.cx == null ? 0.5 : sp.cx, dy: -(SEAT + 0.025) / hs, mips: null };
  }
  // the seated picture LIVED160.seatedSprite would make for a bench of its own, made here with the rock step they sit on: the upper half as painted, the thighs
  // foreshortened, the knees catching the light, the shins below, and the step behind them. `lean`: hands and head a little lower (rubbing, tearing bread)
  function seated(sp, lean, k) {
    const w0 = sp.w, H = sp.h, src = sp.data, pad = 16, w = w0 + pad * 2, A = (v) => v >>> 24; let t = 0, b = H - 1; const has = (y) => { for (let x = 0; x < w0; x++) if (A(src[y * w0 + x]) >= 128) return true; return false; }; while (t < H && !has(t)) t++; while (b > t && !has(b)) b--;
    const L = b - t + 1, hip = t + Math.round(L * 0.5), knee = t + Math.round(L * 0.7), lap = Math.round(L * 0.075), shin = Math.round((b - knee) * 0.6), h = hip + lap + shin, d = new Uint32Array(w * h), cx = (sp.cx == null ? 0.5 : sp.cx) * w0, seat = hip + 2, sd = k.length * 7;
    const sh = (v, m) => ((A(v) << 24) | (cl(((v >>> 16) & 255) * m) << 16) | (cl(((v >>> 8) & 255) * m) << 8) | cl((v & 255) * m)) >>> 0;
    for (let y = seat; y < h; y++) for (let x = 0; x < w; x++) { const top = y < seat + 7, e = x < 3 || x > w - 4, n = vn(x, y, 16, 40 + sd) * 26 + (h2(x, y, 41) - 0.5) * 14; if (e && (y < seat + 3 || h2(x, y, 42) < 0.4)) continue; let v = (top ? 104 : 58 - (y - seat) * 0.16) + n; if (!top && Math.abs(x - cx - pad) < w0 * 0.33) v *= 0.55; if (y === seat + 7) v *= 0.6; d[y * w + x] = ((255 << 24) | (cl(v * 0.86) << 16) | (cl(v * 0.92) << 8) | cl(v)) >>> 0; }
    const put = (y, sy, c, m, ox) => { for (let x = 0; x < w; x++) { const fx = Math.round(cx + (x - pad - (ox || 0) + 0.5 - cx) / c - 0.5); if (fx < 0 || fx >= w0) continue; const v = src[sy * w0 + fx]; if (A(v) >= 128) d[y * w + x] = sh(v, m); } };
    for (let i = shin - 1; i >= 0; i--) put(hip + lap + i, Math.min(b, knee + Math.round(i * (b - knee) / shin)), 0.8, i < 5 ? 0.5 + i * 0.08 : 0.88);
    for (let i = 0; i < lap; i++) { const u = (i + 0.5) / lap; put(hip + i, Math.min(knee - 1, hip + Math.floor(u * (knee - hip))), 1.1 + 0.05 * u, u < 0.2 ? 0.74 : 1.02 + 0.2 * u); }
    const low = lean ? 2 : 0; for (let y = hip - 1; y >= low; y--) { const bow = lean ? (1 - y / hip) * 2.2 : 0; put(y, y - low, 1, 1, bow); }
    return { w, h, data: d, hs: (sp.hs || 1) * h / H, cx: (cx + pad) / w, dy: 0 };
  }
  // (the boot has begun decoding before this script runs, so it looks until the two paintings are in: a few looks, then none)
  { const ready = () => { try { return typeof Engine === 'undefined' || typeof document === 'undefined' || (!!Engine.sprites.townsman && !!Engine.sprites.townswoman && (typeof G === 'undefined' || G.state !== 'loading')); } catch (e) { return false; } }; const t = typeof document === 'undefined' ? 0 : setInterval(() => { if (!ready()) return; clearInterval(t); people(); }, 120); }

  // ---------------------------------------------------------------- two pairs of hands
  // While you hold a man's hands (an act begun with somebody who sits, js/mods.js) your own are seen holding them, come up from the foot of the view; and at the end of the second,
  // for as long as you stay, his fingers closed on yours. A picture over the view, in either renderer: never saved, and gone when you move.
  // Modelled, not drawn: rounded limbs in a height-field, lit from above on the left, so that they sit beside the painted people.
  // It is a long sum (some 90 ms here, more on a phone), so it can be left at the end of any row: ready() does a little of it a frame.
  function* handsGen(glass, closed) {
    const Z = 1.5, W = 240, H = 168, N = W * H, hgt = new Float32Array(N).fill(-99), mat = new Uint8Array(N), out = new Uint32Array(N), smax = (a, b, k) => { const u = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + u * u * k * 0.25; };
    // one limb: a chain of joints [x, y, z, r]; its height over the paper, falling away steeply outside it
    const limb = (J, x, y) => { let v = -99, inn = false; for (let i = 0; i + 1 < J.length; i++) { const a = J[i], b = J[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = cl01(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy + 1e-6)), r = a[3] + (b[3] - a[3]) * t, z = a[2] + (b[2] - a[2]) * t, d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), h = d < r ? z + Math.sqrt(r * r - d * d) : z - (d - r) * 3; if (d < r) inn = true; v = v < -98 ? h : smax(v, h, 1.2); } return [v, inn]; };
    const cl01 = (v) => Math.max(0, Math.min(1, v));
    // a part: a body of limbs run together, and fingers each run into the body but not into each other
    const box = (L, g) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const J of L) for (const [x, y, , r] of J) { b[0] = Math.min(b[0], x - r - g); b[1] = Math.min(b[1], y - r - g); b[2] = Math.max(b[2], x + r + g); b[3] = Math.max(b[3], y + r + g); } return b; };
    const part = function* (m, body, fingers, k) { const F = (fingers || []).map((J) => [J, box([J], 0.5)]), [x0, y0, x1, y1] = box(body.concat(fingers || []), 1); for (let j = Math.max(0, Math.floor(y0 * Z)); j < Math.min(H, y1 * Z); j++) { yield; for (let i = Math.max(0, Math.floor(x0 * Z)); i < Math.min(W, x1 * Z); i++) { const x = (i + 0.5) / Z, y = (j + 0.5) / Z; let b = -99, inn = false; for (const J of body) { const [h, n] = limb(J, x, y); inn = inn || n; b = b < -98 ? h : smax(b, h, 5); } let top = inn ? b : -99; for (const [J, B] of F) { if (x < B[0] || y < B[1] || x > B[2] || y > B[3]) continue; const [h, n] = limb(J, x, y); if (n || inn) top = Math.max(top, smax(b, h, k || 2.5)); } const q = j * W + i; if (top > hgt[q]) { hgt[q] = top; mat[q] = m; } } } };
    const LOW = 17, S = (s, L) => L.map((J) => J.map(([a, y, z, r]) => [80 + s * a, y + LOW, z, r]));   // LOW: all of it, in the lower third of the view
    for (const s of [-1, 1]) {
      // his: bare arms down out of his own rolled cuffs, the hands laid together, the fingers toward you, hanging; and closed, hooked over your thumbs
      yield* part(closed ? 2 : 1, S(s, [[[31, 12, -8, 4.4], [25.5, 26, -4, 4.9], [19, 38, -1, 5]], [[19, 38, -1, 5.4], [11, 50, 1, 6.4]], [[17, 42, -1, 5], [15.5, 55, 0, 5]], [[14, 42, 0, 5], [6.5, 56, 1, 4.6]]]),
        S(s, [0, 1, 2, 3].map((i) => { const a = 3.6 + i * 4.7, l = [0, 1.6, 0.6, -3][i]; return closed ? [[a, 58, 3, 3.3], [a + 1.2, 68 + l * 0.6, 7.5, 3.1], [a + 2.6, 73.5 + l * 0.5, 7, 2.9], [a + 3, 75.5 + l * 0.5, 3.6, 2.6]] : [[a, 58, 3, 3.3], [a - 0.2, 68 + l, 3, 3], [a - 0.6, 76 + l * 1.4, 0.5, 2.7], [a - 0.8, 81 + l * 1.8, -2.5, 2.4]]; })), 2.6);
      // yours: up from the foot of the view on your own side, the palm against the back of his, the fingers over it, the thumb beneath his
      const you = s < 0 && glass ? 4 : 3;
      yield* part(7, S(s, [[[70, 122, 0, 17], [47, 86, 1, 13]]])); yield* part(8, S(s, [[[50.5, 91, 2, 13.4], [46.5, 84.5, 2, 12.6]]]));
      yield* part(you, S(s, [[[47, 86, 2, 8.6], [38, 70, 4, 9.4]], [[40, 74, 3, 8], [35, 60, 5, 7]], [[42, 78, 3, 7.4], [31, 70, 4, 6]]]),
        S(s, [[[33, 53.5, 6.5, 4], [24, 46.5, 9.6, 3.5], [15, 45.5, 8.4, 3.1], [9.6, 46.6, 6.4, 2.7]], [[34, 58.5, 7, 4.2], [24, 52, 10.4, 3.7], [14, 51.4, 9, 3.3], [7.4, 53, 6.6, 2.8]], [[34.6, 64, 7, 4.1], [25, 58.4, 10.2, 3.6], [15.6, 57.8, 8.8, 3.2], [9.6, 59.2, 6.6, 2.7]], [[35, 69.4, 6, 3.7], [27, 64.8, 9.2, 3.2], [19.6, 64, 8, 2.8], [15, 65, 6, 2.4]],
          [[37, 78, 3, 5], [28, 77, 4, 4], [18, 73.6, 4, 3.6], [11, 71.6, 3, 3]]]), 3);
    }
    // the light, and what is near throwing its shade on what is under it
    const C = { 1: [186, 148, 126], 2: [206, 134, 88], 3: [184, 128, 92], 4: [58, 108, 152], 5: [92, 74, 60], 6: [140, 88, 44], 7: [66, 56, 48], 8: [84, 70, 56] }, at = (i, j) => hgt[Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))];
    for (let j = 0; j < H; j++) { yield; for (let i = 0; i < W; i++) { const q = j * W + i, z = hgt[q], m = mat[q]; if (z < -50) continue; const g = (a, b) => { const v = at(a, b); return v < -50 ? z - 4 : v; }; let nx = (g(i - 1, j) - g(i + 1, j)) * 0.75, ny = (g(i, j - 1) - g(i, j + 1)) * 0.75;
      let e = 0; if (m === 4) { let b1 = 9e9, b2 = 9e9, cx = 0, cy = 0; const u = i / 7, v = j / 7; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const fx = Math.floor(u) + a, fy = Math.floor(v) + b, px = fx + h2(fx, fy, 71), py = fy + h2(fx, fy, 72), d = (px - u) * (px - u) + (py - v) * (py - v); if (d < b1) { b2 = b1; b1 = d; cx = fx; cy = fy; } else if (d < b2) b2 = d; } nx = nx * 0.75 + (h2(cx, cy, 73) - 0.5) * 1.5; ny = ny * 0.75 + (h2(cx, cy, 74) - 0.5) * 1.5; e = Math.sqrt(b2) - Math.sqrt(b1) < 0.09 ? 1 : 0; }
      const l = Math.hypot(nx, ny, 1); nx /= l; ny /= l; const nz = 1 / l; let o = 0; for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6, r = a % 2 ? 4 : 8, v = at(Math.round(i + Math.cos(t) * r), Math.round(j + Math.sin(t) * r)); if (v > z + 1) o += Math.min(1, (v - z) / 9); }
      let sh = 0; for (let a = 2; a < 14; a += 2) { const v = at(i - a, j - Math.round(a * 1.1)); if (v > z + a * 0.75) sh = Math.max(sh, Math.min(1, (v - z - a * 0.75) / 3)); }
      const lam = Math.max(0, nx * -0.42 + ny * -0.55 + nz * 0.72), skin = m < 4, cloth = m > 4, f = (cloth ? 0.26 : 0.3) + 0.86 * lam * (1 - 0.6 * sh) - 0.05 * o * 1.1, n = 1 + (vn(i, j, cloth ? 3 : 5, 60 + m) - 0.5) * (cloth ? 0.3 : 0.14) + (h2(i, j, 61) - 0.5) * (cloth ? 0.16 : 0.07);
      const spec = m === 4 ? Math.pow(lam, 12) * 70 + e * 38 : skin ? Math.pow(lam, 16) * 26 : 0, k = Math.max(0.1, f) * n, c = C[m], deep = skin ? 1 - Math.min(1, f) : 0;
      const r8 = cl(c[0] * k * (1 + 0.1 * deep) + spec), g8 = cl(c[1] * k * (1 - 0.1 * deep) + spec * 0.95), b8 = cl(c[2] * k * (1 - 0.16 * deep) + spec * 0.85), low = m < 3 ? cl01((j - 40) / 8) : 1; out[q] = ((Math.round(255 * low) << 24) | (b8 << 16) | (g8 << 8) | r8) >>> 0; } }
    return { w: W, h: H, data: out };
  }
  const HELD = {}, held0 = (glass, closed) => { const k = (glass ? 1 : 0) + ' ' + (closed ? 1 : 0); return HELD[k] || (HELD[k] = { go: handsGen(glass, closed), pic: null }); }, more = (h) => { const r = h.go.next(); if (r.done) { h.pic = r.value; h.go = null; } };
  const heldPic = (glass, closed) => { const h = held0(glass, closed); while (!h.pic) more(h); return h.pic; };   // wanted now: whatever is left of it
  function ready(ms) {   // both, from the moment you are in a room with a man whose hands can be held: at most `ms` of a frame, till they are done
    const glass = !!(G.player && G.player.glass > 0), a = held0(glass, false), b = held0(glass, true); if (a.pic && b.pic) return true;
    const t0 = performance.now(); do more(a.pic ? b : a); while (!(a.pic && b.pic) && performance.now() - t0 < ms); return !!(a.pic && b.pic);
  }
  let roomOf = null, holdable = false;
  paint();
  let held = null;
  // While you hold them you are brought to one place, a pace before him and lower, his face whole and his lap under it, from wherever you
  // began; and given back your own after. Only the picture is moved: where you stand and look is never touched. Where he is on the screen is
  // then always the same, and the hands are drawn to it: his arms come down out of his own cuffs.
  const VW8 = { k: 0, e: null, map: null, t: 0, d: 0.96, a: -0.27, low: -40, z: 0.73 };
  function seen() {   // how far there: 0 your own eyes, 1 the set place
    const now = performance.now(), dt = Math.min(0.3, (now - VW8.t) / 1000); VW8.t = now; const e = held && (held.done || held.on); if (e) { VW8.e = e; VW8.map = G.map; } if (VW8.map !== G.map || !VW8.e || G.state === 'dead' || G.state === 'title') { VW8.k = 0; VW8.e = null; }
    else VW8.k = reduced() ? (e ? 1 : 0) : Math.max(0, Math.min(1, VW8.k + (e ? dt / 0.6 : -dt / 0.45))); if (!VW8.k && !e) VW8.e = null; bared(!!e && VW8.k > 0.55); if (held && held.pic) held.pic.style.opacity = Math.max(0, Math.min(1, (VW8.k - 0.55) / 0.4)); return VW8.k * VW8.k * (3 - 2 * VW8.k);
  }
  function sit227(draw) {
    let u = 0; try { u = seen(); } catch (err) { warnOnce('view', err); } if (!u || !VW8.e || !/^(play|event|dialogue)$/.test(G.state)) return draw();
    const c = Engine.cam, own = { x: c.x, y: c.y, z: c.z, dir: c.dir, pitch: c.pitch, bob: c.bob }, e = VW8.e, f = e.facing == null ? Math.atan2(c.y - e.y, c.x - e.x) : e.facing, l = (a, b) => a + (b - a) * u; let turn = f + PI - c.dir; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    c.x = l(own.x, e.x + Math.cos(f) * VW8.d); c.y = l(own.y, e.y + Math.sin(f) * VW8.d); c.z = l(own.z, was ? 0.88 : VW8.z); c.dir = own.dir + turn * u; c.pitch = l(own.pitch || 0, was ? 160 / 0.66 * Math.tan(VW8.a) : VW8.low); c.bob = l(own.bob || 0, 0); try { place(); return draw(); } finally { Object.assign(c, own); }
  }
  // the picture's own place: 134 of the view's 320 across, on its lower edge, wherever the page has put the view (a phone spreads it past its box)
  function place() { if (!held || !held.pic) return; const h = document.getElementById('game'), cv = h && [...h.children].find((q) => q.tagName === 'CANVAS' && q.offsetWidth > 200); if (!cv) return; const r = cv.getBoundingClientRect(), g = h.getBoundingClientRect(), q = [r.left - g.left, r.top - g.top, r.width, r.height].map(Math.round).join(); if (held.at === q) return; held.at = q; const st = held.pic.style, k = r.width / 320; st.width = (134 * k).toFixed(1) + 'px'; st.left = (r.left - g.left + 160 * k).toFixed(1) + 'px'; st.top = (r.top - g.top + r.height * 0.75 - 94 * k).toFixed(1) + 'px'; }
  if (typeof render === 'function' && typeof document !== 'undefined') { const _r = render; render = function () { return sit227(() => _r.apply(this, arguments)); }; }
  function hands(dt) {
    let a = null; try { a = typeof MODS !== 'undefined' && MODS.acting ? MODS.acting() : null; } catch (e) { a = null; } const sits = (e) => !!(e && e.kind === 'npc' && e.m227 && e.m227.pose === 'sit'), c = typeof Engine !== 'undefined' ? Engine.cam : null; if (!c) return;
    if (roomOf !== G.map) { roomOf = G.map; holdable = !!(G.map && (G.map.entities || []).some((e) => e.kind === 'npc' && /:emil(_|$)/.test(String(e.id)))); } if (holdable) ready(3);
    if (a && sits(a.at) && Math.hypot(a.at.x - c.x, a.at.y - c.y) < 2.2) { if (!held) held = { x: c.x, y: c.y, on: a.at, t: 0 }; held.on = a.at; held.act = true; }
    else if (held) {   // the act is over: done, and somebody else sits where he sat with his head up; or let go
      if (held.act) { held.act = false; held.dir = c.dir; held.pitch = c.pitch || 0; const n = G.map.entities.find((e) => sits(e) && !e.hidden && e.id === String(held.on.id).replace(/_cold$/, '_held') && Math.hypot(e.x - held.on.x, e.y - held.on.y) < 0.6 && e !== held.on); held.done = n || null; }
      if (!held.done || Math.hypot(c.x - held.x, c.y - held.y) > 0.5 || Math.abs(c.dir - held.dir) > 0.12 || Math.abs((c.pitch || 0) - held.pitch) > 14 || (held.t += dt || 0) > 40) { drop(); return; }
    }
    if (!held) return; const e = held.done || held.on, glass = !!(G.player && G.player.glass > 0), k = (glass ? 1 : 0) + ' ' + (held.done ? 1 : 0);
    if (!held.pic) { const host = document.getElementById('game'); if (!host) return; const v = document.createElement('div'); v.id = 'p227-hands'; v.setAttribute('role', 'img'); v.appendChild(document.createElement('canvas')); v.style.opacity = '0'; host.appendChild(v); host.classList.add('p227h'); held.pic = v;   /* (in a box: js/phone131.js spreads every canvas of #game itself over a whole phone) */ }
    if (held.k !== k) { const sp = heldPic(glass, !!held.done), v = held.pic, cv = v.firstChild, q = cv.getContext('2d'); cv.width = sp.w; cv.height = sp.h; const im = q.createImageData(sp.w, sp.h); im.data.set(new Uint8Array(sp.data.buffer, sp.data.byteOffset, sp.data.byteLength)); q.putImageData(im, 0, 0); held.k = k; v.style.filter = /_(cold|held)$/.test(String(e.id)) ? (held.done ? 'brightness(.8)' : 'saturate(.6) brightness(.74)') : 'sepia(.2) brightness(1.08)';   /* the light he sits in */ v.setAttribute('aria-label', held.done ? 'His fingers, closed on yours' : 'His hands, in yours'); }
  }
  function drop() { if (held && held.pic) held.pic.remove(); held = null; bared(false); const g = typeof document !== 'undefined' && document.getElementById('game'); if (g) g.classList.remove('p227h'); }

  // ---------------------------------------------------------------- what falls (the 3D view only)
  // Strands: strips standing in the room and turned to you, drawn over it as light through dust is: soft streaks, no two of a length or a pace, thick in
  // the middle and thin at the edges, and a low haze where the sand comes down. They are laid from the farthest to the nearest, and hide nothing.
  // 11 floats a corner: x, y, z, across (-1 to 1), up (0 to 1), kind (0 sand falling, 1 dust or haze), how much, its own number, r, g, b
  const VS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aK; layout(location=2) in vec4 aCol;
out vec3 vPos; out vec4 vK; out vec4 vCol;
void main() { vec3 p = vec3(aPos.xy, aPos.z * uRight.w); vPos = p; vK = aK; vCol = aCol; gl_Position = uViewProj * vec4(p, 1.0); }`;
  const FS = `
in vec3 vPos; in vec4 vK; in vec4 vCol; uniform vec2 uP227;
layout(location=0) out vec4 oColor;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  float u = vK.x, v = vK.y, m = vK.w, s = vCol.w, t = uP227.x, a = 0.0;
  if (vK.z < 0.5) {
    for (int i = 0; i < 4; i++) {                                  // four sheets of streaks, one behind the other
      float n = 5.0 + float(i) * 4.0, x = u * n + s * 17.0 + float(i) * 3.7, c = floor(x), r1 = h(vec2(c, s + float(i))), r2 = h(vec2(c + 9.0, s)), w = 0.16 + 0.3 * r2;
      float d = (fract(x) - 0.5 - (r1 - 0.5) * 0.5) / w, len = 0.7 + 2.6 * r2, run = vPos.z * len + t * (1.5 + 2.2 * r1) * len + r1 * 41.0;
      a += exp(-d * d * 2.2) * smoothstep(0.22, 0.85, sn(vec2(c * 7.3 + s, run))) * (0.4 + 0.6 * r1);
    }
    a = a * 0.5 + 0.2 * sn(vec2(u * 3.0 + s, vPos.z * 1.3 + t * 2.4));      // and the fine of it, between them
    a *= pow(max(0.0, 1.0 - u * u), 1.7) * smoothstep(0.0, 0.07, 1.0 - v) * smoothstep(0.0, 0.05, v + 0.02);
  } else {
    vec2 q = vec2(u, v * 2.0 - 1.0); float r = dot(q, q), k = sn(vec2(u * 2.6 + s * 5.0 + t * 0.35, v * 2.2 - t * 0.3)); a = pow(max(0.0, 1.0 - r), 1.6) * (0.45 + 0.75 * k);
  }
  a = clamp(a * m, 0.0, 0.92); if (a < 0.004) discard;
  R3DSurf f; f.albedo = vCol.rgb * (0.94 + 0.12 * sn(vPos.xy * 60.0 + vPos.z * 9.0)); f.pos = vPos; f.nrm = vec3(0.0, 0.0, 1.0); f.side = 1.0; f.mat = 4.0; f.emissive = 0.0; f.fi = 1.0; f.ladd = vCol.rgb * 0.13; f.kind = 0;   // (it carries a little light of its own down with it, or against a lit wall it would hang there dark)
  oColor = vec4(r3dShade(f), a);
}`;
  const GL = { prog: null, vao: null, vbo: null, u: null, n: 0 };
  const reduced = () => { try { return !!GFX.reduceMotion; } catch (e) { return false; } }, low = () => { try { return GFX.preset === 'low' || GFX.preset === 'original'; } catch (e) { return false; } };
  const SAND = [1.0, 0.85, 0.6], DUST = [0.62, 0.58, 0.53];
  // the cells the sand comes down in: about two open cells in five, always the same ones, and never a lee. Of those, the nearest in front of you, then the rest
  function leaks(m, c, A, k) {
    const out = [], R = 8; for (let y = Math.floor(c.y) - R; y <= c.y + R; y++) for (let x = Math.floor(c.x) - R; x <= c.x + R; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.get(x, y) || h2(x, y, 227) > 0.42 || A.inLee(x + 0.5, y + 0.5)) continue; const px = x + 0.25 + h2(x, y, 1) * 0.5, py = y + 0.25 + h2(x, y, 2) * 0.5, d = Math.hypot(px - c.x, py - c.y); if (d < 0.55) continue; const ahead = ((px - c.x) * Math.cos(c.dir || 0) + (py - c.y) * Math.sin(c.dir || 0)) / d; out.push({ x: px, y: py, d: ahead > 0.35 ? d : d + 20, f: h2(x, y, 3) * PI }); }
    out.sort((a, b) => a.d - b.d); return out.slice(0, k);
  }
  function build(m, c) {
    const V = [], A = typeof AIR227 !== 'undefined' ? AIR227 : null; if (!A || !A.S.on || A.S.map !== m && !(m.id && A.S.map && A.S.map.id === m.id)) return V;
    const L = [], strip = (x, y, f, w0, w1, z0, z1, kind, a, col, seed) => { const cx = Math.cos(f), cy = Math.sin(f), q = []; for (const [u, v, z, w] of [[-1, 0, z0, w0], [1, 0, z0, w0], [1, 1, z1, w1], [-1, 0, z0, w0], [1, 1, z1, w1], [-1, 1, z1, w1]]) q.push(x + cx * w * u, y + cy * w * u, z, u, v, kind, a, col[0], col[1], col[2], seed || 0); L.push([Math.hypot(x - c.x, y - c.y) + (kind ? -0.01 : 0), q]); };
    const s = A.swell(), toCam = (x, y) => Math.atan2(c.y - y, c.x - x) + PI / 2;
    if (s && s.ph !== 'rest') {
      const k = s.ph === 'tune' ? 'tune' : s.chord, W = { tune: 0.05, fifth: 0.07, fourth: 0.14, tritone: 0.44 }[k], D = { tune: 1.5, fifth: 1.55, fourth: 1.5, tritone: 1.6 }[k], T = s.ph === 'tune' ? A.S.sw.warn : A.S.sw.lasts, up = Math.min(1, (T - s.left) / 0.6), end = Math.min(1, s.left / 0.9);
      for (const q of leaks(m, c, A, 8)) {
        const z = m.ceilAt ? m.ceilAt(q.x | 0, q.y | 0) : 1, f = toCam(q.x, q.y), sd = q.f * 3.1; strip(q.x, q.y, f, W * 1.35, W, z * (1 - up), z, 0, D * end, SAND, sd);
        if (up >= 1) strip(q.x, q.y, f, W * 1.5 + 0.2, W * 1.5 + 0.2, -0.05, k === 'tritone' ? 0.42 : 0.16 + W * 0.6, 1, (k === 'tritone' ? 0.75 : 0.5) * end, SAND, sd);   // the haze where it lands
      }
    }
    for (const d of A.S.dust) { const t = A.S.clock - d.t; if (t < 0 || t > 1.4 || m.isSolidCell(d.x | 0, d.y | 0)) continue; const k = t / 1.4, f = toCam(d.x, d.y); if (Math.hypot(d.x - c.x, d.y - c.y) < 0.5) continue; if (d.k === 'foot') strip(d.x, d.y, f, 0.09 + k * 0.15, 0.09 + k * 0.15, -0.02, 0.09 + k * 0.12, 1, 0.75 * (1 - k), DUST, d.x); else { const z = m.ceilAt ? m.ceilAt(d.x | 0, d.y | 0) : 1, z1 = z - k * k * 0.75; strip(d.x, d.y, f, 0.06 + k * 0.09, 0.06 + k * 0.09, Math.max(0, z1 - 0.12 - k * 0.3), z1, 1, 0.8 * (1 - k), DUST, d.y); } }
    L.sort((p, q) => q[0] - p[0]); for (const e of L) for (const n of e[1]) V.push(n); return V;
  }
  const pass = {
    name: 'p227fall', order: 35,
    init(gl) { try { GL.vao = gl.createVertexArray(); gl.bindVertexArray(GL.vao); GL.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GL.vbo); for (const [i, n, o] of [[0, 3, 0], [1, 4, 12], [2, 4, 28]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); } gl.bindVertexArray(null); if (!GL.prog) GL.prog = R3D.program(VS, FS, {}); GL.u = null; } catch (e) { warnOnce('init', e); } },
    enabled(F) { return !low() && !F.outdoor && typeof AIR227 !== 'undefined' && AIR227.S.on && !!F.map && !!F.map.modded; },
    draw(gl, F) {
      if (!GL.prog || !GL.prog.p || !GL.vao) return; const V = build(F.map, Engine.cam); GL.n = V.length / 11; if (!GL.n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, GL.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); R3D.use(GL.prog); if (!GL.u) GL.u = gl.getUniformLocation(GL.prog.p, 'uP227'); if (GL.u) gl.uniform2f(GL.u, reduced() ? 0 : AIR227.S.clock % 600, 0);
      gl.bindVertexArray(GL.vao); gl.drawArrays(gl.TRIANGLES, 0, GL.n); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    },
    dispose(gl) { try { if (GL.vbo) gl.deleteBuffer(GL.vbo); if (GL.vao) gl.deleteVertexArray(GL.vao); } catch (e) { /* fine */ } GL.vbo = GL.vao = null; },
  };
  // ---------------------------------------------------------------- who is sitting (the 3D view): a step of the rock under each, thighs coming toward you,
  // knees bent, feet on the floor. The painting is the upper half of them, set down on it. 10 floats a corner: place, normal, colour, what it is made of
  const VSS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol;
out vec3 vPos; out vec3 vNrm; out vec4 vCol;
void main() { vec3 p = vec3(aPos.xy, aPos.z * uRight.w); vPos = p; vNrm = aNrm; vCol = aCol; gl_Position = uViewProj * vec4(p, 1.0); }`;
  const FSS = `
in vec3 vPos; in vec3 vNrm; in vec4 vCol;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 n = normalize(vNrm); vec2 q = abs(n.z) > 0.6 ? vPos.xy : vec2(vPos.x + vPos.y, vPos.z); q = floor(q * 110.0) / 110.0;
  vec3 a = vCol.rgb * (vCol.a > 0.5 ? 0.66 + 0.4 * sn(q * 13.0) + 0.24 * h(q * 91.0) : 0.86 + 0.16 * sn(q * vec2(60.0, 22.0)) + 0.08 * h(q * 77.0));
  R3DSurf s; s.albedo = a; s.pos = vPos; s.nrm = n; s.side = 0.62 + 0.42 * clamp(n.z * 0.75 + 0.45, 0.0, 1.0); s.mat = 4.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  oColor = vec4(r3dShade(s), 1.0); oAux = vec4(4.0 / 255.0, 0.0, 0.0, 1.0);
}`;
  const GS = { prog: null, vao: null, vbo: null, n: 0, key: '' }, hex = (c, k) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255 * k);
  const sitters = () => { try { return G.ents.filter((e) => e.kind === 'npc' && !e.hidden && e.m227 && e.m227.pose === 'sit' && FOLK[String((NPCS[e.id] || {}).sprite || '').slice(5)]); } catch (e) { return []; } };
  function sat(V, e, o) {
    const f = e.facing == null ? -PI / 2 : e.facing, fx = Math.cos(f), fy = Math.sin(f), at = (a, b, z) => [e.x + fx * a - fy * b, e.y + fy * a + fx * b, z], dir = (a, b, z) => [fx * a - fy * b, fy * a + fx * b, z];
    const put = (p, n, c, m) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m || 0);
    // a tube through rings: each { a, z (its middle), b (across), ra, rb, rz: how far it reaches forward, across, up; col(j) }
    const tube = (R, col) => { const N = 12, ring = (r) => Array.from({ length: N + 1 }, (_, j) => { const t = j / N * PI * 2, c = Math.cos(t), s = Math.sin(t); return { p: at(r.a + r.ra * s, r.b + r.rb * c, r.z + r.rz * s), n: dir(r.ra ? s * r.na : 0, c, r.rz ? s * r.nz : 0), t }; });
      for (let i = 0; i + 1 < R.length; i++) { const A = ring(R[i]), B = ring(R[i + 1]); for (let j = 0; j < N; j++) for (const [q, k] of [[A, j], [A, j + 1], [B, j + 1], [A, j], [B, j + 1], [B, j]]) put(q[k].p, q[k].n, col(q[k].t), 0); }
      for (const [r, s] of [[R[0], -1], [R[R.length - 1], 1]]) { const A = ring(r), flat = r.rz > 0, mid = at(r.a, r.b, r.z), n = flat ? dir(s, 0, 0) : [0, 0, s > 0 ? -1 : 1]; for (let j = 0; j < N; j++) { put(mid, n, col(PI / 2)); put(A[j].p, n, col(A[j].t)); put(A[j + 1].p, n, col(A[j + 1].t)); } } };
    const along = (a, b, z, rb, rz) => ({ a, b, z, ra: 0, rb, rz, na: 0, nz: 1 }), down = (a, b, z, ra, rb) => ({ a, b, z, ra, rb, rz: 0, na: 1, nz: 0 });
    const box = (a0, a1, b0, b1, z0, z1, c, m) => { const Q = (p, q, r, s, n) => { for (const x of [p, q, r, p, r, s]) put(x, n, c, m); }; Q(at(a0, b0, z1), at(a1, b0, z1), at(a1, b1, z1), at(a0, b1, z1), [0, 0, 1]); Q(at(a1, b0, z0), at(a1, b1, z0), at(a1, b1, z1), at(a1, b0, z1), dir(1, 0, 0)); Q(at(a0, b0, z0), at(a1, b0, z0), at(a1, b0, z1), at(a0, b0, z1), dir(0, -1, 0)); Q(at(a0, b1, z0), at(a1, b1, z0), at(a1, b1, z1), at(a0, b1, z1), dir(0, 1, 0)); };
    const S = SEAT, w = 0.27 + h2(e.x * 10, 1, 50) * 0.04; box(-0.32, 0.1, -w - 0.03, w + 0.03, 0, S, [0.33, 0.31, 0.31], 1); box(-0.32, 0.115, -w, w, S - 0.02, S + 0.002, [0.4, 0.37, 0.36], 1);
    if (o.base === 'W') {
      const ap = hex(o.apron, 0.86), sk = hex(o.skirt, 0.95), lap = (t) => (Math.abs(Math.cos(t)) < 0.62 && Math.sin(t) > 0 ? ap : sk);
      tube([along(-0.07, 0, S + 0.055, 0.105, 0.05), along(0.06, 0, S + 0.06, 0.118, 0.056), along(0.17, 0, S + 0.055, 0.124, 0.054), along(0.23, 0, S + 0.035, 0.116, 0.04)], lap);
      tube([down(0.17, 0, S + 0.075, 0.075, 0.112), down(0.185, 0, S + 0.03, 0.082, 0.12), down(0.19, 0, 0.12, 0.07, 0.118), down(0.2, 0, 0.022, 0.082, 0.138)], lap);
      for (const b of [-0.055, 0.055]) tube([along(0.2, b, 0.025, 0.03, 0.025), along(0.3, b, 0.022, 0.03, 0.02), along(0.325, b, 0.014, 0.018, 0.012)], () => [0.16, 0.11, 0.08]);
    } else {
      const lg = hex(o.legs, 1.25), bt = [0.2, 0.13, 0.085], ap = o.split ? lg : hex(o.apron, 0.8);
      for (const s of [-1, 1]) { const b = s * 0.062, k = s * 0.085;
        tube([along(-0.06, b, S + 0.052, 0.056, 0.05), along(0.08, (b + k) / 2, S + 0.058, 0.054, 0.052), along(0.19, k, S + 0.058, 0.049, 0.05), along(0.235, k, S + 0.045, 0.038, 0.038), along(0.25, k, S + 0.03, 0.018, 0.02)], () => lg);
        tube([down(0.195, k, S + 0.07, 0.045, 0.044), down(0.205, k, S + 0.01, 0.045, 0.042), down(0.2, k, 0.13, 0.04, 0.038), down(0.195, k, 0.05, 0.034, 0.033)], () => lg); tube([down(0.196, k, 0.125, 0.046, 0.044), down(0.194, k, 0.03, 0.042, 0.04)], () => bt);
        tube([along(0.14, k, 0.028, 0.036, 0.028), along(0.25, k, 0.026, 0.038, 0.026), along(0.31, k, 0.018, 0.03, 0.017), along(0.33, k, 0.012, 0.014, 0.009)], () => bt); }
      if (!o.split) tube([along(-0.06, 0, S + 0.075, 0.092, 0.036), along(0.07, 0, S + 0.082, 0.1, 0.034), along(0.15, 0, S + 0.078, 0.092, 0.028)], () => ap);
    }
  }
  const seatPass = {
    name: 'p227seat', order: 26,
    init(gl) { try { GS.vao = gl.createVertexArray(); gl.bindVertexArray(GS.vao); GS.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GS.vbo); for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); } gl.bindVertexArray(null); if (!GS.prog) GS.prog = R3D.program(VSS, FSS, {}); GS.key = ''; } catch (e) { warnOnce('seat init', e); } },
    enabled(F) { return !F.outdoor && !!F.map && !!F.map.modded; },
    draw(gl, F) {
      if (!GS.prog || !GS.prog.p || !GS.vao) return; seats(); const L = sitters(), key = F.map.id + '|' + L.map((e) => e.id + e.x + ',' + e.y + ',' + e.facing).join(';');
      if (key !== GS.key) { const V = []; for (const e of L) sat(V, e, FOLK[NPCS[e.id].sprite.slice(5)]); gl.bindBuffer(gl.ARRAY_BUFFER, GS.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V.length ? V : 10), gl.STATIC_DRAW); GS.n = V.length / 10; GS.key = key; }
      if (!GS.n) return; R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); R3D.use(GS.prog); gl.bindVertexArray(GS.vao); gl.drawArrays(gl.TRIANGLES, 0, GS.n); gl.bindVertexArray(null);
    },
    dispose(gl) { try { if (GS.vbo) gl.deleteBuffer(GS.vbo); if (GS.vao) gl.deleteVertexArray(GS.vao); } catch (e) { /* fine */ } GS.vbo = GS.vao = null; GS.key = ''; },
  };
  try { if (typeof R3D !== 'undefined' && R3D.addPass) { R3D.addPass(seatPass); R3D.addPass(pass); } } catch (e) { warnOnce('pass', e); }
  const holding = () => !!held;   // his hands are in the picture: yours are in his, so js/mods.js keeps the other pair down
  return { hands, drop, holding, bare: () => bare, heldPic, ready, build, leaks, pass, seatPass, seats, light, people, FOLK, LIGHT, HANG, names: () => Object.keys(SP), paint, SP, draw };
})();
