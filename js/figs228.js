// ============================================================
//  figs228 — Phase 228: the slag-ghast, moving, as a sheet for js/moves221.js. Painting pixels: x right, y down.
//
//  "Workers killed in thermal inversions, re-formed in cooling slag. Human-shaped, red-hot, and they walk the shift pattern they died on ...
//  They are not hostile until approached, at which point they attempt to hand you a tool." (World Bible, Volume II, l.501). The painting is
//  the one the owner chose (29 Dec 2026: "I choose option 1 for the slag ghast"; tools/art/foes221). He is a man, and tired: his head is
//  down until he holds the tool out to you, and that is the one time that he looks up. Every pose and timing is [PROPOSED]. What he does
//  is js/slag228.js; a move here has the name of the act there.
//
//  offer (the tool held out; its last picture is held), keep (the hand out, open and empty, and down), count (three pulls of the hammer,
//  at One, Two and Three: how far through is how far from One to half a second after Three; `heft` before it, `carry0` to `carry9` as he walks), blow (it lands at MARKS.blow), shift (he turns back to his work: the
//  turning itself is his heading, e.m222f), sit (against a wall, the hands open), cold (his end, and `death`), walk, and standing.
//
//  Two things about him are not in a move's name, and are asked for each time a picture is chosen:
//    the tool in his left hand, `t1` to `t6` or none (SLAG228.tool(e), or the pack's own e.m227.gift), and his heat, 0 to 1 (SLAG228.heat(e)).
//  A move in a state (a tool, a step of the heat) is made the first time it is asked for: `count@31` is `count`, tool 3, heat step 1.
//  With neither asked for, a move is painted with the tool t1, at rest heat. The red is in the cracks and nowhere else, gives its own light,
//  and is gone at 0. `cold` puts it out from the hands inward, whatever heat it began at.
//
//  FIGS228.MARKS · STEPS (the steps of the heat) · toolOf(e) · heatOf(e) · stateOf(e)
// ============================================================
'use strict';

const FIGS228 = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || typeof MOVES203 === 'undefined') return null;
  const E = MOVES203.engine, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, u) => a + (b - a) * u;
  const hash = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((z || 0) | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const W0 = 81, H0 = 170, CX = 51, REST = 0.35, STEPS = [0, 0.18, REST, 0.55, 0.78, 1], MARKS = { blow: 0.375 }, LANDS = 9;   // (the blow lands in its tenth picture of twenty-five)
  // the count's own picture runs from One (0) to half a second after Three (1): how far up the hammer is, 0 to 3, a pull at each
  const PULLS = 2.5, liftAt = (u) => { const t = clamp(u, 0, 1) * PULLS; return S1(t, 0, 0.44) + S1(t, 1, 1.44) + S1(t, 2, 2.44); };
  let carry = null;   // (as he comes on: the hammer at one of ten heights, his legs walking)
  const J = { root: [51, 68.5], neck: [51, 28.5], shR: [33.8, 34], shL: [70, 34], elbowR: [30.5, 60], elbowL: [75, 62.5], handR: [10.8, 63.5], handL: [76.6, 91], hipR: [42.5, 76], hipL: [60, 76], kneeR: [41, 116], kneeL: [61.5, 116], ankleR: [39.5, 159], ankleL: [62.5, 159] };
  const HEAD0 = [51, 20], HEART = [51, 46];
  // the leather: the apron's bib and the strap to either side of his neck, and the edge of the skirt of it (painting pixels)
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const BIB = [[40.4, 40.2], [63.4, 40.2], [65, 51], [68, 59.5], [69.6, 63.6], [70, 72], [72, 90], [30, 90], [33, 72], [33.6, 65], [34, 62.4], [37, 55]], STR = [[39.2, 42], [43.6, 22.6], [47, 22.6], [45.2, 42]], STL = [[58.4, 22.4], [61.8, 22.4], [64.4, 42], [60, 42]];
  const leather = (x, y) => inPoly(BIB, x, y) || inPoly(STR, x, y) || inPoly(STL, x, y);

  // ---------------------------------------------------------------- the crew's six tools, held (js/props227b.js has them put down, and hung). A painted man is 170 tall
  // [w, h, where his fist is on it, which way it points from the fist when it is painted, hangs plumb], and the drawing at twice the size
  const IRON = ['#34322f', '#8d877d', '#bdb5a7', '#55514b'], WOOD = ['#3a2817', '#7d5a36', '#4a3420'], BRASS = ['#5e431a', '#c99a45', '#f1d892', '#8c6428'];
  const TOOLS = {
    1: [11, 40, [5.5, 24], false, (K) => { K.R(8, 14, 6, 50, K.G(8, 0, 14, 0, ...IRON)); K.R(5, 62, 12, 14, K.G(5, 0, 17, 0, ...IRON)).R(7, 75, 8, 4, '#262422'); K.A(11, 9, 6, 0, PI * 2, '#6f6a62', 4.4); K.L([[9.4, 18], [9.4, 60]], 'rgba(240,232,214,0.4)', 1.2); for (let i = 0; i < 5; i++) K.L([[7, 22 + i * 5], [15, 20 + i * 5]], '#6a4c2e', 3); }],
    2: [6, 24, [3, 17], false, (K) => { K.R(2, 1, 8, 46, K.G(2, 0, 10, 0, ...BRASS)); for (let i = 0; i < 9; i++) K.R(2, 5 + i * 3.4, i % 4 ? 3 : 5, 1, '#3e2a0c'); K.R(2, 6, 6, 3, '#d2301c'); }],
    3: [16, 42, [5, 30], false, (K) => { K.R(8, 14, 5, 44, K.G(8, 0, 13, 0, ...IRON)); K.L([[10.4, 16], [11, 8], [18, 4], [23, 9]], '#8d867b', 5).P([[20, 6], [31, 10], [29, 16], [19, 12]], '#aaa396'); K.R(6, 54, 9, 28, K.G(6, 0, 15, 0, ...WOOD)); K.L([[12, 24], [20, 30], [15, 37], [21, 44], [15, 50]], '#c4b083', 3); }],
    4: [33, 32, [6, 17], true, (K) => { K.P([[16, 30], [42, 30], [45, 60], [13, 60]], K.G(13, 0, 45, 0, '#45423c', '#a49d8f', '#8a8477', '#4a463f')); K.E(29, 30, 13, 3.6, '#6a655b').R(25, 22, 8, 8, '#7a7469').E(29, 22, 4, 1.4, '#17140f'); K.L([[42, 52], [50, 34], [52, 14], [60, 5]], '#6c675d', 4.4).L([[41, 51], [49, 34], [51, 14], [59, 5]], '#b8b1a2', 1.2); K.A(14, 41, 9, PI * 0.5, PI * 1.5, '#7d776b', 3.4); K.R(13, 56, 32, 3, 'rgba(20,14,6,0.55)'); }],
    5: [19, 38, [9.5, 5], true, (K) => { for (let i = 0; i < 2; i++) K.A(19, 10 + i * 13, 7, 0, PI * 2, '#8a8378', 4.6).A(18, 9 + i * 13, 7, PI * 0.8, PI * 1.5, '#d2c9b8', 1.3); K.L([[19, 32], [19, 42], [29, 48], [30, 60], [21, 69], [10, 64], [7, 55]], '#8f887c', 7.4).L([[21, 36], [22, 42], [31, 49], [31, 58]], '#d6cdbc', 1.7).P([[2, 58], [7, 45], [12, 58]], '#968f83'); }],
    6: [17, 36, [8.5, 3], true, (K) => { K.L([[7, 46], [6, 26], [15, 5], [20, 5], [28, 26], [27, 46]], '#6b482a', 3.2).L([[8, 44], [7, 26], [16, 6]], '#a57850', 1); K.R(24, 30, 7, 4, '#b6943a'); K.P([[5, 46], [29, 46], [26, 70], [8, 70]], K.G(5, 0, 29, 0, '#64645f', '#c9c7bf', '#dedbd2', '#77746c')); K.E(17, 46, 12, 3.6, '#8f8d86').E(17, 46.5, 9.6, 2.5, '#1f2a2c'); }],
  };
  const PLACE = { 1: [1, 126], 2: [14, 126], 3: [22, 126], 4: [40, 126], 5: [1, 4], 6: [22, 4] };   // where each lies on its page
  const HANDS = { palmR: [0, 48, 36, 84], fistL: [58, 70, 81, 118] };                              // and the two hands he was not painted with

  // ---------------------------------------------------------------- his parts, cut again out of the painting
  let P0 = null;   // what the bones ask of the last cutting: { pieces: [name, parent, middle], tools }
  function touch(m) {
    const { K, W, H, data, al, owner, thick, parts } = m, N0 = m.W0, pages = parts.filter((P) => /^over-page/.test(P.name)).map((P) => P.off), [REAR, TRUNK, SPARE] = pages, back = Engine.sprites.slagghast_back, id = (n) => parts.findIndex((P) => P.name === n);
    parts.forEach((P) => { if (/^over-page/.test(P.name)) for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x + P.off; owner[i] = -1; al[i] = 0; data[i] = 0; } });
    const px = (off, x, y) => (x < 0 || y < 0 || x >= N0 || y >= H ? 0 : data[y * W + x + off]), at = (off, x, y) => px(off, Math.floor(x * K), Math.floor(y * K));
    // ---- his back
    if (back && back.w === N0 && back.h === H) for (let y = 0; y < H; y++) data.set(back.data.subarray(y * N0, (y + 1) * N0), y * W + REAR);
    // ---- where the red is: only in the slag. A hot pixel is written as [how hot, how far from his hands, nought], and coloured when the picture is finished; nothing else of him has nought for its blue
    const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t]; };
    const inward = (x, y) => { let d = 1e9, v = 1; for (const [h, e, s] of [[J.handR, J.elbowR, J.shR], [J.handL, J.elbowL, J.shL]]) { const [a, t] = segD(x, y, h, e), [b, q] = segD(x, y, e, s); if (a < d) { d = a; v = 0.06 + 0.27 * t; } if (b < d) { d = b; v = 0.33 + 0.27 * q; } } return d < 9.5 ? v : clamp(1 - Math.hypot(x - HEART[0], y - HEART[1]) / 90, 0.62, 1); };
    const code = (c, x, y, soft) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255, t = clamp((r - Math.max(g, b) - (soft || 20)) / 90, 0, 1); if (!t || r < 1.75 * g) return 0; const I = 70 + 185 * Math.sqrt(t); return rgb(I, I * inward(x, y), 0); };
    const plain = (c) => (c >>> 24 && !(c >>> 16 & 255) ? rgb(c & 255, c >>> 8 & 255, 6) : (c >>> 16 & 255) < 6 && c >>> 24 ? rgb(c & 255, c >>> 8 & 255, 6) : c);
    const cold = (c) => { const g = c >>> 8 & 255, b = c >>> 16 & 255, v = Math.max(6, (g + b) / 2); return rgb(Math.min(c & 255, v * 1.12), v, v); };   // (the red that a hot crack throws on the slag beside it is not kept: it is put back when there is heat)
    const slagF = (x, y) => y < 104 && x > 5 && !leather(x, y) && !(y < 13.4) && !(y > 66 && x > 32 && x < 70.5), slagB = (x, y) => y < 104 && y > 12 && !(y > 62.5 && x > 30 && x < 72) && !(y > 54.5 && ((x > 35.4 && x < 42.6) || (x > 64.6 && x < 70.6)));
    for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const X = (x + 0.5) / K, Y = (y + 0.5) / K; for (const [off, ok] of [[0, slagF], [REAR, slagB]]) { const i = y * W + x + off, c = data[i]; if (!(c >>> 24)) continue; data[i] = ok(X, Y) ? code(c, X, Y, off ? (Y < 29 ? 88 : 44) : 24) || cold(c) : plain(c); } }
    // (his face is the darkest of the painting, under the peak: lifted a little, or in the dark he lives in he would have none)
    for (let y = Math.floor(12.5 * K); y < 29 * K; y++) for (let x = 36 * K; x < 62 * K; x++) { const i = y * W + x, c = data[i]; if (!(c >>> 24) || !(c >>> 16 & 255)) continue; const f = (v) => 255 * Math.pow(v / 255, 0.74); data[i] = rgb(f(c & 255), f(c >>> 8 & 255), f(c >>> 16 & 255)); }
    // ---- his body: slag, all of it, behind the leather; and the leather a thing by itself, before him
    const tor = id('torso'), D = (y) => { const L = [[24, 6], [31, 9.5], [42, 11.5], [56, 10.5], [68, 9], [80, 10.5], [92, 10]]; let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; return mix(L[i][1], L[i + 1][1], clamp((y - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1)); };
    const bib = parts.length; parts.push({ name: 'bib', bone: 'torso', segs: [], o: { back: 'from', from: [44, 60, 58, 76], y: 6 }, off: 0, cap: 9 * K });
    const trunk = parts.length; parts.push({ name: 'trunk', bone: 'torso', segs: [], o: { back: 'mirror', ghost: true, rear: REAR }, off: TRUNK, cap: 12 * K });
    { const arm = parts.map((P) => /^arm/.test(P.name)); for (let y = 0; y < 72 * K; y++) for (let x = 0; x < N0; x++) { const i = y * W + x; if (owner[i] >= 0 && arm[owner[i]] && leather((x + 0.5) / K, (y + 0.5) / K)) owner[i] = tor; } }
    // an arm is round to its own edge, not to the edge of the man: where it was painted against him it would have had a flat side
    for (const k of ['R', 'L']) { const g = parts.map((P) => new RegExp('^arm[UFH]' + k).test(P.name)), d = new Float32Array(N0 * H), is = (x, y) => x >= 0 && y >= 0 && x < N0 && y < H && owner[y * W + x] >= 0 && g[owner[y * W + x]], v = (x, y) => (is(x, y) ? d[y * N0 + x] : 0);
      for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) d[y * N0 + x] = is(x, y) ? 1e6 : 0; for (const q of [1, -1]) for (let y = q > 0 ? 0 : H - 1; y >= 0 && y < H; y += q) for (let x = q > 0 ? 0 : N0 - 1; x >= 0 && x < N0; x += q) if (d[y * N0 + x]) d[y * N0 + x] = Math.min(d[y * N0 + x], v(x - q, y) + 1, v(x, y - q) + 1, v(x - q, y - q) + 1.414, v(x + q, y - q) + 1.414);
      for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) if (is(x, y)) { const i = y * W + x, c = parts[owner[i]].cap, e = Math.min(c, d[y * N0 + x] - 0.5); thick[i] = Math.max(0.9, Math.sqrt(Math.max(0, 2 * c * e - e * e))); } }
    const deep = (x, y, a, b, k) => { const c = (a + b) / 2, h = Math.max(2, (b - a) / 2 + 1); return Math.max(0.9, D(y) * k * Math.sqrt(Math.max(0.03, 1 - ((x - c) / h) ** 2)) * K); };
    for (let y = 0; y < H; y++) {
      let a = 1e9, b = -1; for (let x = 0; x < N0; x++) if (owner[y * W + x] === tor) { if (x < a) a = x; b = x; } if (b < 0) continue; const Y = (y + 0.5) / K, A = a / K, B = (b + 1) / K;
      for (let x = a; x <= b; x++) { const i = y * W + x, X = (x + 0.5) / K, j = i + TRUNK, t = deep(X, Y, A, B, 1); if (owner[i] !== tor) continue; const hide = leather(X, Y);
        owner[j] = trunk; al[j] = 1; thick[j] = t; data[j] = hide ? data[i + REAR] || rgb(40, 38, 38) : data[i];
        if (hide) { owner[i] = bib; thick[i] = Math.max(1.1 * K, t - 5 * K); } else { owner[i] = -1; al[i] = 0; } }
    }
    // his hips: trousers behind, leather before. Below them the apron hangs in two lengths, each of three pieces so that it goes round him
    const sk = id('skirt'), laps = {}; for (const n of ['lapA0', 'lapA1', 'lapA2', 'lapB0', 'lapB1', 'lapB2']) { laps[n] = parts.length; parts.push({ name: n, bone: n, segs: [], o: { back: 'from', from: [44, 60, 58, 76] }, off: 0, cap: 2 * K }); }
    for (let y = 0; y < H; y++) { let a = 1e9, b = -1; for (let x = 0; x < N0; x++) if (owner[y * W + x] === sk) { if (x < a) a = x; b = x; } if (b < 0) continue; const Y = (y + 0.5) / K;
      for (let x = a; x <= b; x++) { const i = y * W + x, X = (x + 0.5) / K; if (owner[i] !== sk) continue; if (Y < 86) { thick[i] = deep(X, Y, a / K, (b + 1) / K, 1); continue; } owner[i] = laps['lap' + (Y < 110 ? 'A' : 'B') + (X < 41 ? 1 : X > 61.5 ? 2 : 0)]; thick[i] = 1.3 * K; } }
    // the legs under it are his trousers
    parts.forEach((P, p) => { if (!/^ghost-/.test(P.name)) return; const mid = /R\d/.test(P.name) ? 41 : 61.5; for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x + P.off; if (owner[i] !== p) continue; const X = (x + 0.5) / K, c = at(REAR, 51 + (mid - 51) * 1.05 + (X - mid) * 0.75, clamp((y + 0.5) / K, 72, 128)); if (c >>> 24) data[i] = c; } P.o = { back: 'mirror', ghost: true }; });
    for (const P of parts) if (/^(head|skirt|arm|shin)/.test(P.name)) P.o = Object.assign({}, P.o, { rear: REAR });
    // ---- the two hands he was not painted with: his right hand's fist for the left, and the left's open palm for the right
    const graft = (name, h0, e0, h1, e1, box, take) => {
      const p = parts.length, u = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, a = u(e0, h0), b = u(e1, h1); parts.push({ name, bone: name, segs: [], o: { back: 'mirror', ghost: true }, off: SPARE, cap: 5 * K });
      for (let y = Math.floor(box[1] * K); y < box[3] * K; y++) for (let x = Math.floor(box[0] * K); x < box[2] * K; x++) { const dx = (x + 0.5) / K - h1[0], dy = (y + 0.5) / K - h1[1], l = dx * b[0] + dy * b[1], s = dx * b[1] - dy * b[0], X = h0[0] + a[0] * l - a[1] * s, Y = h0[1] + a[1] * l + a[0] * s, q = Math.floor(Y * K) * W + Math.floor(X * K); if (!take(X, Y, l) || X < 0 || Y < 0 || X >= W0 || owner[q] < 0) continue; const i = y * W + x + SPARE; owner[i] = p; al[i] = 1; data[i] = data[q]; thick[i] = thick[q]; }
    };
    const hR = id('armHR'), hL = id('armHL'), own1 = (p) => (X, Y) => owner[Math.floor(Y * K) * W + Math.floor(X * K)] === p;
    graft('fistL', J.handR, J.elbowR, J.handL, J.elbowL, HANDS.fistL, own1(hR)); graft('palmR', J.handL, J.elbowL, J.handR, J.elbowR, HANDS.palmR, own1(hL));
    // ---- the tools
    const tools = {}; if (typeof PROPS227B !== 'undefined' && PROPS227B && PROPS227B.draw) for (const n in TOOLS) {
      const [w, h, g, plumb, fn] = TOOLS[n], [x0, y0] = PLACE[n], d = PROPS227B.draw(w * K, h * K, fn), p = parts.length; parts.push({ name: 'tool' + n, bone: 'tool' + n, segs: [], o: { back: 'mirror', ghost: true }, off: SPARE, cap: 7 * K });
      const inkd = (x, y) => x >= 0 && y >= 0 && x < w * K && y < h * K && d[y * w * K + x] >>> 24 > 127;
      for (let y = 0; y < h * K; y++) { let a = -1, b = -1; for (let x = 0; x <= w * K; x++) { if (inkd(x, y)) { if (a < 0) a = x; b = x; continue; } if (a < 0) continue; const c = (a + b) / 2, half = (b - a) / 2 + 0.7;
        for (let q = a; q <= b; q++) { const i = (y0 * K + y) * W + x0 * K + q + SPARE, rim = !inkd(q - 1, y) || !inkd(q + 1, y) || !inkd(q, y - 1) || !inkd(q, y + 1), s = d[y * w * K + q], k = (rim ? 0.5 : 0.76) * (0.93 + 0.14 * hash(q, y, +n)); owner[i] = p; al[i] = 1; data[i] = plain(rgb((s & 255) * k, (s >>> 8 & 255) * k, (s >>> 16 & 255) * k)); thick[i] = Math.max(1, half * (+n === 2 ? 0.3 : 0.9) * Math.sqrt(Math.max(0.05, 1 - ((q - c) / half) ** 2))); } a = -1; } }
      tools[n] = { j0: [(x0 + g[0] - CX) * K, 0, (H0 - y0 - g[1]) * K], d0: plumb ? [0, 0, 1] : [0, 0, 1], plumb };
    }
    // ---- and what comes apart at the end: the slag in lumps (the leather does not break). Until then each lump goes with the part it was cut from
    const pieces = [], split = (name, seeds, off) => { const p = id(name); if (p < 0) return; const P = parts[p], ids = seeds.map((s, n) => { if (!n) return p; parts.push(Object.assign({}, P, { name: P.name + '-' + n, bone: P.bone + '-' + n, o: P.o })); return parts.length - 1; });
      for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x + off; if (owner[i] !== p) continue; const X = (x + 0.5) / K + 2.4 * (hash(x >> 2, y >> 2, 5) - 0.5), Y = (y + 0.5) / K + 2.4 * (hash(x >> 2, y >> 2, 9) - 0.5); let d = 1e9, q = 0; seeds.forEach((s, n) => { const e = Math.hypot(X - s[0], Y - s[1]); if (e < d) { d = e; q = n; } }); owner[i] = ids[q]; }
      seeds.forEach((s, n) => pieces.push([n ? P.bone + '-' + n : P.bone, P.bone, s])); };
    split('trunk', [[51, 48], [38, 38], [64, 38], [42, 60], [61, 61], [51, 32]], TRUNK);
    split('head', [[52, 20], [51, 7]], 0);
    split('armUR', [[32, 40], [31, 54]], 0); split('armUL', [[71, 40], [74, 55]], 0); split('shinR', [[40, 140], [38, 172]], 0); split('shinL', [[62, 140], [64, 172]], 0);
    // (a boot is longer than a leg is thick)
    for (const n of ['shinR-1', 'shinL-1']) { const p = id(n), P = parts[p]; if (!P) continue; P.o = Object.assign({}, P.o, { y: 6.5 }); P.cap = 13 * K; for (let y = 150 * K; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x; if (owner[i] === p) thick[i] = Math.max(1, Math.min(1, thick[i] / (4.5 * K)) * mix(6, 12.5, clamp(((y + 0.5) / K - 155) / 9, 0, 1)) * K); } }
    // (the cap's own edge, not a crack across his brow)
    { const a = id('head'), b = id('head-1'); for (let y = 0; y < 40 * K; y++) for (let x = 0; x < N0; x++) { const i = y * W + x; if (owner[i] === a || owner[i] === b) { const X = (x + 0.5) / K, Y = (y + 0.5) / K; owner[i] = Y < 12.4 + 0.02 * (X - 49) + (X < 41 ? 1.4 : 0) && !(X > 58.6 && Y > 11) ? b : a; } } }
    pieces.push(['armFR', 'armFR', [21, 62]], ['armFL', 'armFL', [76, 76]], ['fistR', 'fistR', [11, 63]], ['palmL', 'palmL', [76, 92]], ['fistL', 'fistL', [76, 90]], ['thighR', 'thighR', [42, 96]], ['thighL', 'thighL', [61, 96]]);
    P0 = { pieces, tools };
  }

  // ---------------------------------------------------------------- the bones that are his own
  const ry = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  function bones(T, P, c) {
    if (!P0) return; const { K, add, sub, mv, mm, rz, rx, fromTo, nrm } = c, V = (x, y) => [(x - CX) * K, 0, (H0 - y) * K], place = (t, j) => add(t.c, mv(t.R, sub(j, t.j0)));
    // the apron: pushed forward by whichever thigh is before the other, and from the knee down hanging, or lying along his shins when he sits
    const swing = (b) => { const t = T[b], v = mv(t.R, [0, 0, -1]); return Math.atan2(v[1], -v[2]); }, pel = T.pelvis, up = Math.max(0, swing('thighR'), swing('thighL')), down = Math.max(swing(swing('thighR') > swing('thighL') ? 'shinR' : 'shinL'), -0.05), a1 = clamp(up + 0.02, 0, 2.4), a2 = clamp(Math.max(down, up * 0.3) + 0.06, -0.1, 1.62);
    const RA = mm(pel.R, rx(a1)), RB = mm(pel.R, rx(a2)), hinge = add(place(pel, V(51, 76)), mv(RA, [0, 7.6 * K, -9.5 * K])), knee = add(hinge, mv(RA, [0, (0.6 + 4.5 * clamp(up - down, 0, 1)) * K, -24.5 * K]));
    for (const [n, x, t] of [[0, 51, 0], [1, 41, 0.36], [2, 61.5, -0.36]]) { const q = rz(t), dx = [(x - 51) * K, 0, 0]; T['lapA' + n] = { R: mm(RA, q), c: add(hinge, mv(RA, dx)), j0: V(x, 85.5) }; T['lapB' + n] = { R: mm(RB, q), c: add(knee, mv(RB, dx)), j0: V(x, 110) }; }
    // the tool in his fist: the three that are held by the shaft go where the pose points them, the three that hang, hang
    const n = Math.round(P.tool || 0), g = n && P0.tools[n], f = T.fistL; if (g && f) { const h = add(f.c, mv(f.R, sub(V(...J.handL), f.j0))), d = g.plumb ? [0.08 * (P.tdx || 0), 0.1, 1] : nrm([P.tdx || 0, P.tdy || 0.01, P.tdz || 1]); T['tool' + n] = { R: mm(fromTo([0, 0, 1], d), g.plumb ? rz(-0.5) : [1, 0, 0, 0, 1, 0, 0, 0, 1]), c: h, j0: g.j0 }; }
    // his end
    const ap = P.apart || 0, L = P0.pieces; if (ap <= 0) { for (const [b, from] of L) if (b !== from && T[from]) T[b] = T[from]; return; }
    const was = Object.assign({}, T);
    L.forEach(([b, from, mid], i) => {
      const t = was[from]; if (!t) return; const j = V(...mid), w = place(t, j), h1 = hash(i, 3), h2 = hash(i, 11), h3 = hash(i, 23), high = clamp(w[2] / (160 * K), 0, 1), cap = /^head-1/.test(b), leg = /^(thigh|shin)/.test(b);
      const th = h2 * 2 * PI, r = (cap ? 4 : 6 + 24 * Math.sqrt(h3)) * K, to = [(leg ? Math.sign(w[0]) * (9 + 10 * h3) * K : r * cos(th) * 1.1), leg ? -(6 + 12 * h2) * K : r * sin(th) * 0.8 + (cap ? 8 : -4) * K, (cap ? 27 : leg ? 6 : 6 + 20 * high * (1 - 0.7 * h3)) * K], u = clamp((ap - (leg ? 0.02 : 0.04 + 0.1 * high + 0.05 * h1)) / (0.2 + 0.52 * Math.sqrt(clamp((w[2] - to[2]) / (150 * K), 0, 1))), 0, 1), z = mix(w[2], to[2], u * u);   // (all of him lets go together, and what was highest is longest in the air)
      const at = [mix(w[0], to[0], u), mix(w[1], to[1], leg ? Math.min(1, 3 * u) : u), z], tumble = cap ? mm(rx(-0.35 * u), ry(0.3 * u)) : mm(rz((h1 - 0.5) * 3 * u), rx((h2 < 0.5 ? -1 : 1) * (1 + 0.6 * h3) * u * (leg ? u : 1))), R = mm(tumble, t.R), v = mv(R, sub(j, t.j0)); T[b] = { R, c: [at[0] - v[0], at[1] - v[1], at[2] - v[2]], j0: t.j0 };
    });
    // the leather comes down whole, last of all but the cap, and lies over what is left of him; the hammer goes over beside him
    const dn = clamp((ap - 0.05) / 0.58, 0, 1), q = dn * dn, low = 13 * K, bibT = was.torso;
    { const h = place(bibT, V(51, 68)), R = mm(bibT.R, rx(-1.25 * q)), to = [mix(h[0], 0, q), mix(h[1], 5 * K, q), mix(h[2], low, q)], v = mv(R, sub(V(51, 68), bibT.j0)); T.torso = T.torso && L.some(([b]) => b === 'torso') ? T.torso : null; T.bib = { R, c: sub(to, v), j0: bibT.j0 };
      const a = mix(a1, 1.38, q), k = [mix(hinge[0], to[0], q), mix(hinge[1], to[1] + 3 * K, q), mix(hinge[2], to[2], q)], RA2 = rx(a), RB2 = rx(mix(a2, 1.55, q)), k2 = add(k, mv(RA2, [0, 0, -24.5 * K])); for (const [m2, x, t] of [[0, 51, 0], [1, 41, 0.36], [2, 61.5, -0.36]]) { const tw = rz(t * (1 - 0.6 * q)), dx = [(x - 51) * K, 0, 0]; T['lapA' + m2] = { R: mm(RA2, tw), c: add(k, mv(RA2, dx)), j0: V(x, 85.5) }; T['lapB' + m2] = { R: mm(RB2, tw), c: add(k2, mv(RB2, dx)), j0: V(x, 110) }; } }
    const pe = was.pelvis; { const u = clamp((ap - 0.04) / 0.55, 0, 1), h = place(pe, V(51, 76)), R = mm(pe.R, rx(-0.9 * u)), v = mv(R, sub(V(51, 76), pe.j0)); T.pelvis = { R, c: sub([mix(h[0], 0, u), mix(h[1], -3 * K, u), mix(h[2], 8 * K, u * u)], v), j0: pe.j0 }; }
    if (was.weapon) { const u = S1(ap, 0.05, 0.5), w = was.weapon, a = 1.52 * u * u, R = mm(ry(-a), w.R), foot = add(w.c, mv(w.R, sub(V(20.3, 168), w.j0))), v = mv(R, sub(V(20.3, 168), w.j0)); T.weapon = { R, c: [foot[0] - v[0], foot[1] - v[1], mix(foot[2], 2.5 * K, u) - v[2]], j0: w.j0 }; }
  }

  // ---------------------------------------------------------------- how he looks at each heat
  const GLOW = [[0, 25, 22, 22], [0.1, 44, 17, 13], [0.22, 62, 16, 10], [0.38, 108, 23, 10], [0.6, 200, 56, 16], [0.8, 246, 116, 34], [1, 255, 178, 78]];
  const glowAt = (v) => { v = clamp(v, 0, 1); let i = 0; while (i < GLOW.length - 2 && v > GLOW[i + 1][0]) i++; const a = GLOW[i], b = GLOW[i + 1], u = (v - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], u), mix(a[2], b[2], u), mix(a[3], b[3], u)]; };
  // heat 0 to 1; out: how far the red has gone out, from the hands (0) to his heart (1)
  function lit(s, heat, out) {
    const { w, h, data } = s, n = w * h, emit = new Uint8Array(n), hot = new Float32Array(n); let any = false;
    for (let i = 0; i < n; i++) { const c = data[i]; if (!(c >>> 24) || c >>> 16 & 255) continue; const r = c & 255, far = (c >>> 8 & 255) / Math.max(1, r), here = heat * (out > 0 ? S1(far, out * 1.25 - 0.22, out * 1.25) : 1), v = here * (0.45 + 0.75 * clamp((r - 50) / 205, 0, 1)), g = glowAt(v); data[i] = rgb(g[0], g[1], g[2]); if (v > 0.09) { emit[i] = 1; any = true; hot[i] = v; } }
    if (any) {   // what the cracks throw on the slag beside them, near and dim: two pixels or three
      const R = 3, a = new Float32Array(n), b = new Float32Array(n); for (let y = 0; y < h; y++) { let q = 0; for (let x = -R; x < w; x++) { if (x + R < w) q += hot[y * w + x + R]; if (x - R - 1 >= 0) q -= hot[y * w + x - R - 1]; if (x >= 0) a[y * w + x] = q; } } for (let x = 0; x < w; x++) { let q = 0; for (let y = -R; y < h; y++) { if (y + R < h) q += a[(y + R) * w + x]; if (y - R - 1 >= 0) q -= a[(y - R - 1) * w + x]; if (y >= 0) b[y * w + x] = q; } }
      for (let i = 0; i < n; i++) { const c = data[i]; if (!(c >>> 24) || emit[i] || b[i] < 0.02) continue; const k = Math.min(1, b[i] / 12) * heat; data[i] = rgb((c & 255) + 150 * k, (c >>> 8 & 255) + 34 * k, (c >>> 16 & 255) + 6 * k); }
    }
    s.emit = s._mask = any ? emit : null;
    // far off, half the size (js/moves203.js half() would let the light go)
    const W2 = w >> 1, H2 = h >> 1, d = new Uint32Array(W2 * H2), em = any ? new Uint8Array(W2 * H2) : null; for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let r = 0, g = 0, b = 0, k = 0, e = 0; for (let j = 0; j < 4; j++) { const i = (y * 2 + (j >> 1)) * w + x * 2 + (j & 1), p = data[i]; if (p >>> 24) { r += p & 255; g += p >>> 8 & 255; b += p >>> 16 & 255; k++; e += emit[i]; } } if (k >= 2) { d[y * W2 + x] = rgb(r / k, g / k, b / k); if (em && e >= 2) em[y * W2 + x] = 1; } }
    s._half = { w: W2, h: H2, data: d, emit: em, _mask: em, hs: s.hs, cx: s.cx, dy: s.dy, paintfolk: true }; return s;
  }

  // ---------------------------------------------------------------- the sheet
  const DOWN = [0, 0.05, -1];
  const F = MOVES221.make({ key: 'slagghast', sprite: 'slagghast', w: W0, h: H0, cx: CX, J, grip: [10.8, 63.5, 8.9, 43], faces: true, sits: true, die: 4.4, step: 0.62, stride: 0.2, barrel: {}, hair: 6,
    num: ['signR', 'signL', 'tool', 'tdx', 'tdy', 'tdz', 'apart'],
    parts: [
      ['head', 'head', [[52, 8, 52, 20, 13]], { ymax: 28.4, cap: 11, back: 'hair' }],
      ['torso', 'torso', [[51, 32, 51, 62, 18]], { ymin: 24, ymax: 71, cap: 12, back: 'cloth' }],
      ['skirt', 'pelvis', [[51, 76, 51, 126, 23]], { ymin: 69, ymax: 133.8, cap: 12, back: 'cloth' }],
      ['armUR', 'armUR', [[32.5, 36, 31, 58, 8]], { cap: 7, pri: 0.8 }], ['armFR', 'armFR', [[31, 61, 19, 63, 7]], { cap: 6, pri: 0.8 }], ['armHR', 'fistR', [[10.8, 63.5, 11.4, 63.5, 7]], { xmax: 18, cap: 5.5, pri: 0.7 }],
      ['armUL', 'armUL', [[70.5, 36, 74.5, 60, 8]], { cap: 7, pri: 0.8 }], ['armFL', 'armFL', [[75.5, 64, 76.5, 83, 6.5]], { cap: 5.5, pri: 0.8 }], ['armHL', 'palmL', [[76.6, 91, 75, 99, 6]], { ymin: 84, cap: 4, pri: 0.7 }],
      ['shinR', 'shinR', [[40, 134, 39, 156, 9], [38, 161, 31, 166, 7]], { ymin: 131, cap: 7.5, pri: 0.75 }], ['shinL', 'shinL', [[62, 134, 62.5, 156, 9], [64, 161, 70, 166, 7]], { ymin: 132, cap: 7.5, pri: 0.75 }],
    ],
    ghosts: [['thighR', 42.5, 76, 41, 116, 8.6], ['thighL', 60, 76, 61.5, 116, 8.6], ['shinR', 41, 116, 40, 134, 8], ['shinL', 61.5, 116, 62, 135, 8]],
    over: [['weapon', [[2, 44.5, 15.6, 43, 5.4], [9.3, 47, 10.4, 57.4, 2.9], [11.8, 69.4, 20.4, 168.5, 2.7]]], ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]], ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]], ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]]],
    grips: [['weapon', 10.4, 56.6, 11.8, 70.4, 2.3, 6]], touch,
    rig: { bones, big: (sp) => { const b = Engine.sprites.slagghast_big; if (!b || b.w !== W0 * 2 || b.h !== H0 * 2) return PAINTFOLK.enlarge(sp); const al = new Uint8Array(b.w * b.h); for (let i = 0; i < al.length; i++) al[i] = b.data[i] >>> 24 > 127 ? 1 : 0; return { w: b.w, h: b.h, data: b.data.slice(), al }; }, hands: [['fistR', 'R', 0], ['palmR', 'R', 1], ['palmL', 'L', 0], ['fistL', 'L', 1]] },
    guard: (G) => ({ wpn: G.REST, armL: G.LEFT(G.L(0, 3, 1), G.PL), twC: 0, lean: 0.04, headPitch: 0.04, signL: 1, tool: 1, tdx: -0.1, tdy: 0.75, tdz: 0.62 }),
    kneel: {},
    moves(G) {
      const { S, HOLD, LEFT, REST: AT } = G, legs = (a, ka, b, kb, fa, fb) => ({ legL: { a, k: ka, f: fa || 0 }, legR: { a: b, k: kb, f: fb || 0 } }), R = (dx, f, u, d, slide, p) => HOLD(G.SR(dx, f, u), d, slide || 0, p || [-0.75, -0.35, -0.55]), L = (dx, f, u, p) => LEFT(G.SL(dx, f, u), p || [0.75, -0.35, -0.55]);
      // (held out a little to his left and not straight before him: seen from in front, a tool before his apron is lost against it)
      // the tool carried low at his side; held out; and the open hand that is left
      const LOW = { signL: 1, tool: 1, tdx: -0.1, tdy: 0.75, tdz: 0.62 }, HELD = { signL: 1, tool: 1, tdx: 0.5, tdy: 0.16, tdz: 0.85 }, STAND = Object.assign({ wpn: AT, armL: L(6, 5, -56), lean: 0.05, headPitch: 0.06 }, LOW, legs(0.06, 0.06, -0.05, 0.06));
      const OUT = Object.assign({}, STAND, HELD, { armL: L(13, 43, -19, [0.8, -0.1, -0.6]), lean: 0.13, fwd: 2, twC: -0.12, headPitch: -0.32, ...legs(0.2, 0.2, -0.12, 0.08) });
      const walk = (u, arms) => { const a = sin(2 * PI * u); return Object.assign({ base: 'walk', bph: u, lean: 0.15, sway: 1.8 * a, headPitch: 0.2 + 0.05 * cos(4 * PI * u), twC: 0.05 * a }, arms); };
      // tired: the hammer dragged behind him by the neck of it, its foot along the floor, and the tool swinging a little in the other hand
      const DRAG = (u) => { const a = sin(2 * PI * u); return Object.assign({ wpn: R(-9, -1 + 1.5 * a, -43 + 0.6 * cos(4 * PI * u), [-0.05, 0.6, 0.8]), armL: L(6, 5 - 6 * a, -55) }, LOW); };
      const keys = (n, f) => { const k = []; for (let i = 0; i <= n; i++) k.push([i / n, f(i / n)]); return k; };
      // three pulls, one to a second, each a heave from the knees and a wait. He has it by the neck, a hand's breadth under the iron, so that
      // the head of it stands beside his own at three and is seen, and not lost in the roof; the haft hangs clear of him, outside his arm
      const UP = [R(-13, 17, -34, [-0.16, 0.42, 0.89], 6), R(-16, 20, -16, [-0.1, 0.22, 0.97], 10), R(-20, 15, -1, [-0.04, 0.06, 1], 12), R(-20, -1, 12, [0.02, -0.3, 0.95], 14)], mixW = (a, b, u) => ({ M: a.M.map((v, i) => mix(v, b.M[i], u)), d: E.N3(a.d.map((v, i) => mix(v, b.d[i], u))), both: 0, grip: 0, slide: mix(a.slide, b.slide, u), lenR: G.LR, pole: (a.pole || AT.pole).map((v, i) => mix(v, (b.pole || AT.pole)[i], u)), side: null });
      // lift: 0 the hammer off the floor before him, 3 all the way up. His other hand is out with the tool until the third pull
      const held = (lift, dip) => { const k = Math.min(2, Math.floor(lift)), out = 1 - clamp(lift - 2, 0, 1); dip = dip || 0;
        return Object.assign({}, STAND, HELD, { wpn: mixW(UP[k], UP[k + 1], lift - k), armL: LEFT(G.SL(mix(14, 13, out), mix(14, 42, out), mix(-44, -19, out)), [0.8, -0.15, -0.55]), lean: 0.1 + 0.1 * dip - 0.05 * lift, fwd: 1, twC: 0.1 * lift - 0.1 * out, sway: 1.2 * lift, headPitch: mix(0.12, -0.2, out) - 0.02 * lift, tdy: mix(0.4, 0.16, out) }); };
      const pull = (u) => { const t = u * PULLS, k = Math.min(2, Math.floor(t)), dip = sin(PI * clamp((t - k) / 0.44, 0, 1)) * 0.5; return Object.assign(held(liftAt(u), dip), { base: 'stand' }, legs(0.2, 0.18 + 0.35 * dip, -0.18, 0.12 + 0.35 * dip)); };
      carry = (j) => ({ n: 8, loop: true, lin: true, keys: keys(8, (u) => { const a = sin(2 * PI * u), o = held(j / 3); return Object.assign(o, { base: 'walk', bph: u, lean: o.lean + 0.06, sway: o.sway + 1.4 * a }); }) });
      // the fall: over, and down on the place before him, quicker and quicker; the haft runs through his fist as it goes, and keeps outside his knee
      const TOP = pull(1), HIT = Object.assign({}, STAND, HELD, { wpn: R(-9, 34, -61, [0.12, 0.64, -0.76], 65, [-0.9, 0.2, -0.4]), armL: L(16, -14, -44), tdy: 0.6, lean: 0.74, fwd: 9, twC: -0.42, headPitch: -0.05, ...legs(0.78, 1.04, -0.32, 0.4, 0, -0.2) });
      const BACK = Object.assign({}, TOP, { wpn: R(-19, -5, 13, [0.02, -0.5, 0.86], 14), lean: -0.08, twC: 0.36 }), MID = Object.assign({}, HIT, { wpn: R(-15, 34, 8, [0.05, 0.62, 0.78], 30, [-0.8, 0.1, -0.5]), armL: L(15, 0, -44), lean: 0.24, fwd: 5, twC: 0, ...legs(0.46, 0.48, -0.26, 0.2) }), LATE = Object.assign({}, HIT, { wpn: R(-11, 40, -28, [0.09, 0.98, 0.04], 50, [-0.9, 0.2, -0.4]), lean: 0.5, fwd: 7, twC: -0.24, ...legs(0.64, 0.8, -0.3, 0.32, 0, -0.1) });
      const BACKTO = Object.assign({}, STAND, { wpn: R(-9, 2, -42, [-0.05, 0.5, 0.86]), twC: 0.5, headYaw: 0.5, headPitch: 0.16, lean: 0.1, sway: 2, ...legs(0.04, 0.35, 0.16, 0.12) });
      const EMPTY = { tool: 0, signL: 0 }, COLD0 = Object.assign({}, STAND, EMPTY, { headPitch: 0.02 }), COLD1 = Object.assign({}, STAND, EMPTY, { lean: 0.12, headPitch: 0.24, armL: L(4, 4, -57) });
      // his back to it, his knees up, his arms along them, and both hands open
      const SAT = { wpn: R(-1, 44, -13, [0, 0.4, -1], 0, [-0.9, -0.1, -0.4]), armL: L(-1, 50, -9, [0.9, -0.1, -0.4]), signR: 1, signL: 0, tool: 0, gone: 1, lean: -0.06, headPitch: 0.4, headYaw: 0.08, legL: { a: 2.2, k: 1.42, f: 0, b: 0.12 }, legR: { a: 2.04, k: 1.08, f: 0, b: 0.12 } };
      const cold = { n: 30, lin: true, cool: (u) => S1(u, 0.02, 0.42), keys: [[0, S(COLD0)], [0.12, S(COLD0)], [0.42, S(COLD1)], [0.54, S(COLD1)], [1, S(Object.assign({}, COLD1, { apart: 1 }))]] };
      return {
        idle: { n: 1, keys: [[0, S(STAND)], [1, S(STAND)]] }, alert: { n: 1, keys: [[0, S(STAND)], [1, S(STAND)]] },
        ready: { n: 6, loop: true, period: 4, keys: [[0, S(STAND)], [0.5, S(Object.assign({}, STAND, { lean: 0.075, headPitch: 0.1, sway: 0.8 }))], [1, S(STAND)]] },
        walk: { n: 12, loop: true, lin: true, keys: keys(12, (u) => walk(u, DRAG(u))) },
        offer: G.pose(10, [[0, S(STAND)], [0.35, S(Object.assign({}, OUT, { armL: L(11, 28, -38), headPitch: -0.1, lean: 0.08 }))], [0.8, S(OUT)], [1, S(OUT)]]),
        keep: G.pose(12, [[0, S(Object.assign({}, OUT, EMPTY))], [0.4, S(Object.assign({}, OUT, EMPTY, { headPitch: -0.24 }))], [0.7, S(Object.assign({}, OUT, EMPTY, { armL: L(11, 35, -31, [0.8, -0.1, -0.6]), headPitch: 0.22, lean: 0.1 }))], [1, S(Object.assign({}, STAND, EMPTY, { headPitch: 0.2 }))]]),
        heft: G.pose(7, [[0, S(STAND)], [1, pull(0)]]), count: { n: 26, lin: true, keys: keys(25, (u) => pull(u)), same: Array.from({ length: 26 }, (_, i) => (i % 10 > 5 ? i - i % 10 + 5 : i)) },   // (while he waits it is one picture)
        blow: { n: 25, lin: true, keys: [[0, TOP], [0.1, S(BACK)], [0.23, S(MID)], [0.31, S(LATE)], [MARKS.blow, S(HIT)], [0.64, S(Object.assign({}, HIT, { lean: 0.77, headPitch: 0.06 }))], [0.84, S(Object.assign({}, held(0), { lean: 0.3, ...legs(0.36, 0.4, -0.22, 0.2) }))], [1, pull(0)]] },
        shift: G.pose(10, [[0, S(STAND)], [0.45, S(BACKTO)], [1, S(Object.assign({}, STAND, { wpn: DRAG(0).wpn, lean: 0.12, headPitch: 0.16, ...legs(0.14, 0.12, -0.12, 0.1) }))]]),
        sit: { n: 1, heat: 0, keys: [[0, S(SAT)], [1, S(SAT)]] },
        cold, death: cold,
      };
    },
    LT: { title: 'What is left of it', lead: 'Slag, and a leather apron. It is still a little warm.', empty: 'Nothing here that anybody would want taken.', label: 'Cold slag (search)' } });
  const fig = F.fig, MV = F.MOVES;

  // ---------------------------------------------------------------- a tool and a heat to every picture
  const toolOf = (e) => { let t = ''; try { t = typeof SLAG228 !== 'undefined' && SLAG228 && SLAG228.tool ? SLAG228.tool(e) : e && e.m227 && e.m227.gift; } catch (err) { t = ''; } const m = /^t([1-6])$/.exec(String(t == null ? '' : t)); return m ? +m[1] : 0; };
  const heatOf = (e) => { let h = REST; try { if (typeof SLAG228 !== 'undefined' && SLAG228 && SLAG228.heat) h = SLAG228.heat(e); } catch (err) { h = REST; } return Number.isFinite(h) ? clamp(h, 0, 1) : REST; };
  const step = (h) => { let b = 0; for (let i = 1; i < STEPS.length; i++) if (Math.abs(STEPS[i] - h) < Math.abs(STEPS[b] - h)) b = i; return b; };
  const stateOf = (e) => '@' + toolOf(e) + step(heatOf(e));
  function named(mv, tool, h) {
    const k = mv + '@' + tool + h; if (MV[k]) return k; const m = MV[mv]; if (!m) return mv; const none = !tool;
    MV[k] = Object.assign({}, m, { heat: m.heat == null ? STEPS[h] : m.heat, keys: m.keys.map(([u, q]) => [u, q.tool ? Object.assign({}, q, none ? { tool: 0, signL: 0 } : { tool }) : q]) }); Object.defineProperty(MV, k, { enumerable: false }); return k;   // (not listed with the rest: whoever goes through his moves goes through those above)
  }
  fig.after = (s, m, i) => { const v = MV[m]; if (!v) return s; const u = v.n > 1 ? i / (v.loop ? v.n : v.n - 1) : 0; return lit(s, v.heat == null ? REST : v.heat, v.cool ? v.cool(u) : 0); };
  for (let j = 0; j <= 9; j++) Object.defineProperty(MV, 'carry' + j, { value: carry(j), enumerable: false });   // (no higher than `count`)
  const choose = fig.choose, COUNTS = /^(count|carry|blow|heft)/;
  fig.choose = (e, dt) => {
    const r = choose(e, dt); if (!r) return r; const h = heatOf(e); e.m228light = h; e.lightCol = [46 * h, 15 * h, 4 * h];
    const t = toolOf(e), M = e._m || {}, T = typeof ANIM !== 'undefined' ? ANIM.T : 0; let mv = r.mv, i = r.i, k = step(h);
    if (mv === 'count') {
      const u = i / (MV.count.n - 1), o = E.octantOf(e, Engine.cam); if (!COUNTS.test(M.was228 || '')) M.up228 = T;
      if ((e._spd || 0) > 0.2) { M.leg = (M.leg || 0) + e._spd * (dt || 0) / 1.15; mv = 'carry' + Math.round(liftAt(u) * 3); i = Math.floor((M.leg % 1) * 8) % 8; }
      else if (u === 0 && T - M.up228 < 0.35) { mv = 'heft'; i = Math.min(6, Math.floor((T - M.up228) / 0.05)); }
      if (i >= 20 && h < 0.25) k = 0;                                                       // by three he has gone dark
      // while he waits, what comes next is painted from the side he is seen from: the third pull, the fall, and what is hot after it, so that they come whole
      if (mv === 'count' && i >= 15 && i % 10 >= 5) { for (let j = 20; j <= 25 && i < 20 && E.budget() > 0; j++) E.getFrame(fig, named('count', t, 0), j, o); for (let j = 0; j < MV.blow.n && E.budget() > 0; j++) E.getFrame(fig, named('blow', t, j < LANDS ? 0 : 5), j, o); }
      if (mv === 'count' && i >= 20) E.getFrame(fig, named('count', t, k), i, o, true);
    } else if (mv === 'blow') { k = h > 0.5 ? 5 : h < 0.25 ? 0 : k; if (i <= LANDS) E.getFrame(fig, named('blow', t, k), i, E.octantOf(e, Engine.cam), true); }   // (never a stand-in for a picture of the fall)
    M.was228 = mv; return { mv: named(mv, t, k), i };
  };
  // his end begins with the heat he had, and with the tool gone from his hand (it lies where he stood)
  fig.onDeath = (g, e) => { const h = Math.max(1, step(Number.isFinite(e && e.m228light) ? e.m228light : REST)); g.m203as = named('cold', 0, h); g.dieDur = fig.DIE; g.lightCol = null; };
  // sat at his hook he may be one of the people rather than a foe: still he is drawn so
  fig.still = (e) => (e && e.m228s ? named('sit', 0, 0) : null);
  return { FIG: F, MARKS, liftAt,  STEPS, toolOf, heatOf, stateOf, named, lit, TOOLS };
})();
if (typeof window !== 'undefined') window.FIGS228 = FIGS228;
