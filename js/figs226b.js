'use strict';
// ============================================================
//  figs226b — Phase 226: a Wearer that fights, the Nineteen that cannot stand still, and the Stray in the Legionnaire's figure.
//
//  No new painting: the Wearer's (js/figs222.js) and the Nineteen's (js/figs223.js) are the ones he approved, with more moves; the
//  Stray is the Legionnaire's painting in its own dull colours (js/rift100.js) on the Legionnaire's joints (js/moves203.js), which it
//  never had: until now it was five flat pictures. The rules are js/wearer226.js, js/nineteen226.js and js/stray226.js; a move here
//  has the name of the act there. Every pose and timing is [PROPOSED]; what is from a book has its line beside it.
//
//  MARKS (also MOVES221.FIGS[key].marks): how far through an act (0 to 1) its picture lands. Give the act its tell and its whole
//  length so that tell / whole is near this, and the picture and the harm come together.
//    wearer    take 0.65 (its edges have reached out; after it, it is going through you)     burst 0.12 (the wall of sound)
//    nineteen  heave 0.28 (the chain snaps taut)     reach 0.68 (the hands are at their longest)
//    stray     beat 0.36 (the shaft is level), about 0.74 and again 0.62 (the blade comes round), break 0.06 (it stops there), wrong 0.3;
//              relieved: the step back is 0.6 to 0.71, and then the halberd is grounded
//  Loops (by the clock, or by his steps when shown as { walk }): wearer circle; nineteen tramp; stray stand, mark.
// ============================================================
if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.WEARER && MOVES221.FIGS.nineteen) (() => {
  const E = MOVES203.engine, FIGS = MOVES221.FIGS, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, u) => a + (b - a) * u;
  const reduced = () => { try { return !!E.reduced(); } catch (e) { return false; } };
  const hash = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgba = (r, g, b, a) => (clamp(a, 0, 255) << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const ry = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  // numbers of a pose that the kit has no name for (`roll`: the head over to one side, + to his left), given to the figure's own bones
  function numbers(fig, names, base) {
    fig.NUM = (fig.NUM || []).concat(names.filter((n) => !(fig.NUM || []).includes(n))); const f = base || fig.poseFn;
    fig.poseFn = (q) => { const g = f(q); return (...a) => { const P = g(...a); for (const n of names) P[n] = q[n] || 0; return P; }; };
  }
  // (thrown: how far the head goes over with it, painting pixels, for a painting whose neck is hidden behind the head)
  const tilt = (T, P, c, thrown) => { const a = P.roll; if (!a || !T.head) return; const q = (thrown || 0) * c.K, h = T.head; T.head = Object.assign({}, h, { R: c.mm(ry(a), h.R), c: [h.c[0] + q * sin(a), h.c[1], h.c[2] - q * 0.5 * Math.abs(sin(a))] }); };
  // reduce motion changes the pictures themselves: those already painted are let go
  const drop = []; let still = reduced(); try { GFX.onChange(() => { const v = reduced(); if (v !== still) { still = v; for (const f of drop) E.clearF(f); } }); } catch (e) { /* no settings */ }

  // a loop that is walked goes by the ground he covers (cells to a round of it), and never quite stops
  const paced = (fig, mv, cells, least) => { const ch = fig.choose; fig.choose = (e, dt) => { const r = ch(e, dt), M = e._m; if (!r || r.mv !== mv || !M) return r; const n = fig.MOVES[mv].n; M.lp = (M.lp || 0) + Math.max(least, Math.min(3, e._spd || 0)) * (dt || 0) / cells; return { mv, i: Math.floor((M.lp % 1) * n) % n }; }; };

  // ================================================================ a Wearer
  // "It was his height, and his stoop ... weight on one leg, head a little to one side"; "made of the air" (Book One, l.2101, 2103).
  // It has no blow in any book, so its arms never come up: what reaches for you is its edge.
  {
    const F = FIGS.wearer, fig = F.fig, { S, G, pose } = F, W = MOVES221.WEARER, DOWN = [0, 0.05, -1], PR = [-0.7, -0.45, -0.3], PL = [0.7, -0.45, -0.3];
    F.sheet.faces = true;   // (the one in the clearing has no heading of its own, e.m222f, and is seen as it was)
    numbers(fig, ['roll']); F.rig.bones = (T, P, c) => tilt(T, P, c, 10);
    const hang = (r, l, o) => S(Object.assign({ wpn: F.HOLD(F.R(0, r, 1), DOWN, 0, PR), armL: F.LEFT(F.L(0, l, 1), PL) }, o));
    const out = (d, f, u, o) => S(Object.assign({ wpn: F.HOLD(F.R(-d, f, u), DOWN, 0, PR), armL: F.LEFT(F.L(d, f, u), PL) }, o));
    // it goes round you with its face, where the face is not, always to you: the feet part and come together
    const side = (u) => { const a = sin(u * PI2), b = cos(u * PI2); return hang(12 + 2 * a, 10 - 2 * a, { lean: 0.17, sway: 2.2 * a, headYaw: 0.05 * a, roll: 0.1 + 0.03 * b, headPitch: -0.04, legL: { a: 0.16, b: 0.06 + 0.17 * Math.max(0, a), k: 0.16 + 0.3 * Math.max(0, b), f: 0 }, legR: { a: -0.04, b: 0.06 + 0.17 * Math.max(0, -a), k: 0.08 + 0.3 * Math.max(0, -b), f: 0 } }); };
    // "the thing stopped talking at once and listened, with an attention she could feel on her skin like a hand" (l.5384)
    const EAR = { lean: 0.06, sway: 3, headPitch: 0.05, legL: { a: 0.2, k: 0.34, f: 0 }, legR: { a: -0.05, k: 0.03, f: 0 } };
    const TO = hang(20, 18, { lean: 0.3, fwd: 3, headPitch: -0.12, legL: { a: 0.3, k: 0.3, f: 0 }, legR: { a: -0.2, k: 0.1, f: -0.1 } }), THRU = out(3, -12, 4, { lean: 0.62, fwd: 16, headPitch: -0.3, legL: { a: 0.62, k: 0.5, f: 0 }, legR: { a: -0.6, k: 0.16, f: -0.3 } });
    const BLOWN = out(17, -4, 6, { lean: -0.12, fwd: -3, headPitch: -0.34, legL: { a: 0.2, k: 0.12, f: 0 }, legR: { a: -0.16, k: 0.08, f: 0 } });
    const loop = (n, period, f) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, f(i / n)]); return { n, loop: true, lin: true, period, keys }; };
    Object.assign(F.MOVES, {
      circle: loop(12, 1.3, side),
      listen: pose(12, [[0, G({})], [0.12, hang(4, 5, Object.assign({}, EAR, { roll: 0.04 }))], [0.36, hang(4, 5, Object.assign({}, EAR, { roll: 0.44, headYaw: 0.18 }))], [0.85, hang(4, 5, Object.assign({}, EAR, { roll: 0.5, headYaw: 0.22 }))], [1, hang(6, 6, Object.assign({}, EAR, { roll: 0.3, lean: 0.12 }))]]),
      take: pose(16, [[0, G({})], [0.3, TO], [0.6, S(Object.assign({}, TO, { lean: 0.36, fwd: 5 }))], [0.72, THRU], [0.86, THRU], [1, G({})]]),
      // it stands with its head hung away from where the voice is, and nothing of it says a word (js/wearer226.js, call)
      call: pose(10, [[0, G({})], [0.3, hang(5, 6, Object.assign({}, EAR, { roll: -0.3, headYaw: -0.12, headPitch: 0.12, lean: 0.12 }))], [0.8, hang(5, 6, Object.assign({}, EAR, { roll: -0.34, headYaw: -0.12, headPitch: 0.12, lean: 0.16 }))], [1, S(Object.assign({}, TO, { lean: 0.22 }))]]),
      // "It tilted its rippling head the other way. Listening." (l.2125)
      learn: pose(8, [[0, hang(4, 5, Object.assign({}, EAR, { roll: 0.3 }))], [0.4, hang(4, 5, Object.assign({}, EAR, { roll: -0.58, headYaw: -0.25, sway: -1 }))], [0.8, hang(4, 5, Object.assign({}, EAR, { roll: -0.62, headYaw: -0.28, sway: -1 }))], [1, G({})]]),
      // "And then, out of the place where its face was not, came a whistle." (l.2125)
      whistle: pose(10, [[0, G({})], [0.25, hang(4, 3, { lean: -0.04, fwd: -2, headPitch: -0.3, legL: { a: 0.12, k: 0.16, f: 0 }, legR: { a: -0.08, k: 0.04, f: 0 } })], [0.5, hang(12, 10, { lean: 0.16, fwd: 3, headPitch: -0.42, legL: { a: 0.26, k: 0.22, f: 0 }, legR: { a: -0.14, k: 0.06, f: 0 } })], [0.85, hang(12, 10, { lean: 0.2, fwd: 4, headPitch: -0.42, legL: { a: 0.26, k: 0.22, f: 0 }, legR: { a: -0.14, k: 0.06, f: 0 } })], [1, G({})]]),
      burst: pose(26, [[0, G({})], [0.1, BLOWN], [1, S(Object.assign({}, BLOWN, { lean: -0.16, headPitch: -0.4 }))]]),
      none: pose(1, [[0, G({})], [1, G({})]]),
    });
    F.marks = { take: 0.65, burst: 0.12 }; paced(fig, 'circle', 0.95, 0.3);

    // ---- what the air does in each. The edge that reaches: "The edges of him were going soft. Grainy. Like a charcoal drawing
    // someone was smudging with a thumb." (l.1578: what the Cacophony does to a body, and so what this one is made of)
    // the nearest pixel of the body to each pixel outside it, and how far off (two sweeps)
    function field(a, pad, padT) {
      const w = a.w + 2 * pad, h = a.h + padT, n = w * h, d = new Uint32Array(n), dist = new Float32Array(n), near = new Int32Array(n).fill(-1), inn = new Float32Array(n);
      for (let y = 0; y < a.h; y++) d.set(a.data.subarray(y * a.w, (y + 1) * a.w), (y + padT) * w + pad);
      for (let i = 0; i < n; i++) if ((d[i] >>> 24) > 70) { near[i] = i; inn[i] = 99; } else dist[i] = 999;
      const see = (i, j, k) => { if (dist[i] && dist[j] + k < dist[i]) { dist[i] = dist[j] + k; near[i] = near[j]; } if (inn[i] && inn[j] + k < inn[i]) inn[i] = inn[j] + k; };
      for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; see(i, i - 1, 1); see(i, i - w, 1); see(i, i - w - 1, 1.414); see(i, i - w + 1, 1.414); }
      for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; see(i, i + 1, 1); see(i, i + w, 1); see(i, i + w + 1, 1.414); see(i, i + w - 1, 1.414); }
      return { w, h, d, dist, near, inn };
    }
    const sized = (a, w, h, data, pad) => ({ w, h, data, emit: null, _mask: null, hs: a.hs * h / a.h, cx: (a.cx * a.w + pad) / w, dy: a.dy, paintfolk: true, air: true });
    function grainy(a, g, i, rows) {   // g 0 to 1: how far the edge has gone out, in grains and smudged threads; the inside of the edge goes with it. rows: only that share of it from the top (its whistle goes out of its head)
      const PAD = 34, T = 14, f = field(a, PAD, T), { w, h, d, dist, near, inn } = f, out2 = new Uint32Array(w * h), R = 36 * g;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k = y * w + x;
        if (!dist[k]) { const eat = rows ? 0 : clamp(1 - inn[k] / (2 + 11 * g), 0, 1) * g, q = 0.6 * hash(x, y, i * 7) + 0.4 * hash(x >> 1, y >> 1, i * 7), p = d[k]; out2[k] = ((p >>> 24) * (1 - 0.8 * clamp((eat - q + 0.2) * 2.5, 0, 1)) << 24 | (p & 0xffffff)) >>> 0; continue; }
        const wx = clamp(x + Math.round(2.4 * sin(y * 0.31 + x * 0.13 + i)), 1, w - 2), wy = clamp(y + Math.round(2.4 * sin(x * 0.27 - y * 0.11 + i * 1.3)), 1, h - 2), j = near[wy * w + wx] >= 0 ? near[wy * w + wx] : near[k]; if (j < 0 || dist[k] > R) { if (d[k] >>> 24 > 15) out2[k] = d[k]; continue; }
        const jx = j % w, jy = (j - jx) / w, L = R * (0.25 + 0.75 * hash(jx >> 2, jy >> 2, 5)) * (y > h - 26 ? 0.4 : 1) * (rows ? S1(jy, h * rows, h * rows * 0.6) : 1), t = dist[k] / L; if (t > 1) continue;
        const thread = hash(jx >> 1, jy >> 1, 11 + (i >> 1)) > 0.42 ? 1 : 0.35, keep = (1 - t * 0.8) * thread; if (0.55 * hash(x, y, 31 + i) + 0.45 * hash(x >> 1, y >> 1, 31 + i) > keep * 0.8) { if (d[k] >>> 24 > 15) out2[k] = d[k]; continue; }
        const c = d[j], l = 0.6 + 0.5 * hash(jx >> 1, jy >> 1, 3); out2[k] = rgba((c & 255) * l + 8, (c >>> 8 & 255) * l + 11, (c >>> 16 & 255) * l + 11, 200 * (1 - t * 0.75));
      }
      return sized(a, w, h, out2, PAD);
    }
    // "all of that came out at once, in the space of about three seconds, in a wall of sound" (l.6102): everybody it ever ate, standing out
    // of it to either side. None has a face. Each: how tall, how broad (minus: turned about), how far it gets, when it starts, how it leans
    const EATEN = [[0.63, 0.7, -92, 0.06, 0.08], [0.94, -0.9, 84, 0.08, -0.05], [0.86, 1.02, -48, 0.16, 0.1], [0.52, -0.62, 44, 0.2, 0.05], [0.97, 0.82, 132, 0.24, 0.1], [0.78, -1, -138, 0.27, -0.1], [0.9, 0.95, 12, 0.4, -0.08]];
    // the line round a body: 1 on its edge, falling away inside
    function edgeOf(a) { const f = field(a, 0, 0), E = new Float32Array(f.d.length); for (let k = 0; k < E.length; k++) E[k] = f.dist[k] ? clamp(1 - f.dist[k] / 3, 0, 1) * 0.7 : clamp(1.15 - f.inn[k] / 3.4, 0, 1); return E; }
    function voices(a, u, i) {
      const PAD = 150, w = a.w + 2 * PAD, h = a.h, R = new Float32Array(w * h * 4), light = new Float32Array(w * h), E1 = edgeOf(a), mid = a.cx * a.w, went = S1(u, 0.9, 1);
      const lay = (kx, ky, dx, sk, al, th) => {
        const y0 = Math.max(0, Math.floor(h - h * ky)); for (let y = y0; y < h; y++) {
          const sy = h - 1 - (h - 1 - y) / ky; if (sy < 0) continue; const wob = th * (sin(y * 0.052 + i * 0.9 + dx) + 0.5 * sin(y * 0.13 - i * 0.7 + dx * 2)), base = PAD + mid + dx + sk * (h - y) + wob;
          for (let x = 0; x < w; x++) { const sx = Math.round(mid + (x - base) / kx); if (sx < 0 || sx >= a.w) continue; const j = Math.round(sy) * a.w + sx, p = a.data[j], q = (p >>> 24) / 255 * al, e1 = E1[j] * al; if (e1 > light[y * w + x]) light[y * w + x] = e1; if (q < 0.01) continue; const o = (y * w + x) * 4, rest = R[o + 3], n = q + rest * (1 - q); for (let c = 0; c < 3; c++) R[o + c] = ((p >>> (8 * c) & 255) * q + R[o + c] * rest * (1 - q)) / n; R[o + 3] = n; }
        }
      };
      for (const [ky, kx, dx, t0, sk] of EATEN) { const t = clamp((u - t0) / 0.5, 0, 1); if (!t) continue; const al = S1(t, 0, 0.25) * (1 - S1(t, 0.55, 1)) * 0.85; if (al > 0.01) lay(kx, ky, dx * Math.sqrt(t), sk * t, al, 1 + 3 * t); }
      lay(1, 1, 0, 0, 1 - S1(u, 0.55, 0.9), 1 + 2.4 * u);
      const out2 = new Uint32Array(w * h); for (let k = 0; k < w * h; k++) { const al = R[k * 4 + 3] * 255 * (1 - went); if (al > 5) out2[k] = rgba(R[k * 4], R[k * 4 + 1], R[k * 4 + 2], al); }
      for (let k = 0; k < w * h; k++) light[k] *= 1 - went; return Object.assign(sized(a, w, h, out2, PAD), { light });   // (light: the outline of each of them, for `glimmer`)
    }
    // a little pale light of its own on the crawling edge, and in the threads where the air bends, so that it can be found in the dark: never on
    // the body of it, which is seen through as it was. A second picture at half the size (js/sprites21.js and js/engine.js lay it over the first)
    function glimmer(a, k, i, rows) {
      const w = a.w >> 1, h = a.h >> 1, n = w * h, A = new Float32Array(n), L = new Float32Array(n), d = new Uint32Array(n), th = (i % W.N) / W.N * PI2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let q = 0, l = 0; for (let c = 0; c < 4; c++) { const p = a.data[(y * 2 + (c >> 1)) * a.w + x * 2 + (c & 1)], t = p >>> 24; q += t; l += ((p & 255) + (p >>> 8 & 255) + (p >>> 16 & 255)) * t; } A[y * w + x] = Math.min(1, q / 4 / 150); L[y * w + x] = l / 4 / 255 / 765; }
      const blur = (S, R) => { let T = S; for (const [st, len, m, step] of [[1, w, h, w], [w, h, w, 1]]) { const O = new Float32Array(n); for (let b = 0; b < m; b++) { let sum = 0; for (let c = -R; c < len; c++) { if (c + R < len) sum += T[b * step + (c + R) * st]; if (c - R - 1 >= 0) sum -= T[b * step + (c - R - 1) * st]; if (c >= 0) O[b * step + c * st] = sum / (2 * R + 1); } } T = O; } return T; };
      const B = blur(A, 3), M = blur(L, 2); let I = null, S2 = null; if (a.light) { I = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * 2 * a.w + x * 2; I[y * w + x] = Math.max(a.light[q], a.light[q + 1], a.light[q + a.w], a.light[q + a.w + 1]); } S2 = blur(I, 2); }
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const q = y * w + x, rim = A[q] * clamp(1 - B[q], 0, 1) * 2.1, thread = clamp((L[q] - M[q]) * 7, 0, 1) * 0.4, haze = B[q] * (1 - A[q]) * 0.25, run = 0.78 + 0.22 * sin(y * 0.071 + 1.7 * sin(x * 0.16 + y * 0.05 + 1) + th);
        const line = I ? I[q] * 0.6 + S2[q] * 0.85 : 0, al = clamp((a.light ? line + thread * 0.3 : rim + thread + haze) * run, 0, 1) * k * (rows ? 0.45 + 0.55 * S1(y, h * rows * 2.2, h * rows) : 1); if (al > 0.03) d[q] = rgba(186, 212, 210, 225 * al);
      }
      return { w, h, data: d, hs: a.hs, cx: a.cx, dy: a.dy, air: true };
    }
    const thinned = (a, k) => { const d = a.data; for (let i = 0; i < d.length; i++) { const p = d[i]; if (p >>> 24) d[i] = (((p >>> 24) * k) << 24 | (p & 0xffffff)) >>> 0; } return a; };
    const AIR = {   // (lit: how much of that light)
      circle: () => ({ more: 1.15, lit: 0.62 }), listen: (u) => ({ more: mix(1, 0.25, S1(u, 0.05, 0.3)), lit: mix(0.62, 0.85, S1(u, 0.05, 0.3)) }),   // (it holds itself still to hear: its edges all but stop)
      call: (u) => ({ more: mix(1, 0.3, S1(u, 0.05, 0.3)), lit: mix(0.62, 0.8, S1(u, 0.05, 0.3)) }),
      take: (u) => ({ more: 1 + 1.3 * S1(u, 0, 0.6) - 1.3 * S1(u, 0.85, 1), go: 0.2 * S1(u, 0.64, 0.74) * (1 - S1(u, 0.84, 0.97)), grain: S1(u, 0.04, 0.6) * (1 - S1(u, 0.8, 0.98)), lit: 0.6 + 0.35 * S1(u, 0.04, 0.6) * (1 - S1(u, 0.8, 1)) }),
      learn: () => ({ more: 0.7, face: 1.5, lit: 0.7 }), whistle: (u) => ({ more: 1, face: 1 + 0.9 * S1(u, 0.15, 0.4) * (1 - S1(u, 0.85, 1)), grain: 0.75 * S1(u, 0.2, 0.5) * (1 - S1(u, 0.8, 1)), rows: 0.2, lit: 0.6 + 0.35 * S1(u, 0.15, 0.4) * (1 - S1(u, 0.85, 1)) }),
      burst: (u) => ({ more: 1 + 0.9 * S1(u, 0, 0.12), go: 0.16 * S1(u, 0.1, 0.9), face: 1.6, out: u, lit: 0.55 + 0.45 * S1(u, 0, 0.12) }), none: () => ({ out: 1 }),
      // stopped by a Song it shivers and thins (every foe else is struck white: js/game.js)
      staggerT: (u) => ({ more: 1.9 + 0.6 * sin(u * PI2 * 2), go: 0.05, thin: 0.6 + 0.12 * sin(u * PI2), lit: 0.4 }),
    };
    // the moves it shares with the one in the clearing are painted again for this one, with the light; that one has none of it
    for (const m of ['idle', 'alert', 'ready', 'walk', 'wind', 'strike', 'flinchBack', 'flinchL', 'flinchR', 'stagger']) { F.MOVES[m + 'T'] = Object.assign({}, F.MOVES[m]); if (!AIR[m + 'T']) AIR[m + 'T'] = () => ({ more: /^flinch/.test(m) ? 2.2 : 1, lit: /^flinch/.test(m) ? 0.75 : 0.55 }); }
    const after = fig.after;
    fig.after = (s, m, i, o) => {
      const f = AIR[m]; if (!f) return after(s, m, i, o);
      const mv = F.MOVES[m], u = mv.loop ? i / mv.n : i / Math.max(1, mv.n - 1), q = f(u), k = reduced() ? 0 : i;
      let a = W.air(s, k % W.N, { side: ((o % 8) + 8) % 8, more: q.more || 1, go: q.go || 0, face: q.face || 1 });
      a = q.out != null ? voices(a, q.out, k) : q.grain > 0.02 ? grainy(a, q.grain, k, q.rows) : q.thin ? thinned(a, q.thin) : a;
      if (q.lit) a.glim = glimmer(a, q.lit, k, q.rows); if (a.light) delete a.light; return a;
    };
    const mine = (e) => !!(e && e.type === 'wearer' && e.def && e.def.own === 'wearer'), pick = fig.choose;
    fig.choose = (e, dt) => { if (e.flash) e.flash = false; const r = pick(e, dt); return r && mine(e) && F.MOVES[r.mv + 'T'] ? { mv: r.mv + 'T', i: r.i } : r; };   // (nothing made of air is struck white)
    // struck down in its own fight, it bursts: three seconds, and then the bare ground. (If the fight has played the bursting itself, as an
    // act, nothing is left to show.) The one in the clearing goes as it went
    const gone = fig.onDeath, DIE = fig.DIE;
    fig.onDeath = (g, e) => { const did = e && e.m226 && e.m226.k === 'burst', own = mine(e); fig.DIE = own ? (did ? 0.1 : 3) : DIE; if (own) { g.m203as = did ? 'none' : 'burst'; g.dieDur = fig.DIE; } if (gone) gone(g, e); };
  }

  // ================================================================ the Nineteen
  // "he could not stand still; every part of him was moving, vibrating, his edges smearing and reforming so that looking at him was like
  // looking at a struck bell" (Book One, l.5614: Jory Quill, the one person in the books made of lightning)
  {
    const F = FIGS.nineteen, fig = F.fig, { S, G, TWO, pose } = F, sh = F.sheet;
    sh.faces = true; fig.sits = true; numbers(fig, ['roll', 'mass', 'men']);
    sh.parts[0][1] = 'crowd';                                       // the men behind have a lean of their own, a little more than his
    const hands = 6; F.rig.over = sh.over.concat([0, 1, 2].map(() => ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]]));   // (the hands; his back; the backs of the men beside him)
    // where the men stand whose hands come round him (painting pixels, and how far behind him), and which way each arm goes
    const MEN = [[13, 38, -9, [-0.42, 0.88, -0.12]], [71, 38, -9, [0.42, 0.88, -0.12]], [19, 24, -10, [-0.34, 0.86, 0.34]], [65, 24, -10, [0.34, 0.86, 0.34]], [16, 62, -8, [-0.52, 0.8, -0.34]], [68, 62, -8, [0.52, 0.8, -0.34]]], ARM = 47;
    const pages = {}, touch0 = sh.touch;
    // From behind. The painting has only his front, and the kit made a hood and a cloak of it. So his back is painted, in the
    // painting's own cloth: the same round cap, the hair and the nape under it, a collar, the shirt with the apron's straps
    // crossed on it and its strings tied, and trousers where the apron does not meet [PROPOSED: no painting shows it]
    const SKIN = [150, 184, 208], NAVY = [38, 60, 92];
    function hisBack(m) {
      const { K, W, W0, H } = m, src = m.data.slice(0), fold = (v, a, b) => { const n = b - a, t = (((v - a) % (2 * n)) + 2 * n) % (2 * n); return a + (t < n ? t : 2 * n - t); };
      const at = (x, y) => { const c = src[Math.min(H - 1, Math.floor(y * K)) * W + clamp(Math.floor(x * K), 0, W0 - 1)]; return [c & 255, c >>> 8 & 255, c >>> 16 & 255]; }, dark = (c, k) => [c[0] * k, c[1] * k, c[2] * k], cold = (c, k) => { const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * k; return [l * 0.92 - 12, l, l * 1.08 + 10]; }, C = 42;   // (cold: in the blue they are all of)
      const line = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t); };
      const shirt = (x, y) => { const c = at(fold(x * 0.7, 16, 20.5), fold(y, 33, 41.5)), u = (x - C) / 22, l = 0.93 - 0.34 * u * u - 0.1 * Math.exp(-((x - C - 0.6 * sin(y * 0.2)) ** 2) / 2.2) + 0.07 * sin(y * 0.33 + Math.abs(x - C) * 0.4) - 0.1 * clamp((y - 58) / 16, 0, 1); return cold(c, Math.max(0.5, l * 0.92)); };
      const apron = (x, y) => dark(at(fold(x, 20, 29), fold(y, 96, 117)), 0.95), cloth = (x, y) => dark([64, 94, 128], 0.94 + 0.12 * sin(x * 1.1 + 0.5 * sin(y * 0.16)) + 0.07 * sin(y * 0.5 + x * 0.3) + 0.12 * (hash(Math.floor(x * K), Math.floor(y * K / 4), 8) - 0.5));
      return (x, y, plain) => {   // (plain: a man with no apron on)
        const u = (x - C) / 10.5;
        if (y < 13.4) { const c = at(fold(x, 36.5, 47.5), fold(y * 0.5 + 1.6, 2, 6.3)), rib = Math.abs(((x - C) / (1.2 + y * 0.75)) % 1.1) < 0.09 ? 0.84 : 1; return dark(c, (1.08 - 0.32 * u * u - 0.012 * y) * rib * (y > 12.2 ? 0.62 : 1)); }   // the cap, its seams running to the crown
        if (y < 24.5 && Math.abs(x - C) < 11.5) {
          if (y < 14.9) return dark(NAVY, 1.25 - 0.3 * u * u);                                                          // its band
          const ear = Math.abs(Math.abs(x - C) - 9.6); if (y > 14.6 && y < 19 && ear < 1.3) return dark(SKIN, 1.02 - ear * 0.18);
          if (y < 19.6 + 0.35 * sin(x * 2.1) - 1.6 * u * u) return dark([82, 108, 134], 0.8 + 0.3 * hash(Math.floor(x * K), Math.floor(y * K / 3), 6) - 0.2 * u * u);   // cropped hair
          return dark(SKIN, 0.92 - 0.34 * u * u - 0.16 * Math.exp(-((x - C) ** 2) / 1.6) - (y > 23.2 ? 0.2 : 0));            // the nape
        }
        if (y < 28 + 0.02 * (x - C) ** 2 && Math.abs(x - C) < 13) return dark([190, 214, 230], y > 27 + 0.02 * (x - C) ** 2 ? 0.5 : 0.96 - 0.2 * u * u * 0.6);   // the collar
        if (y < 78) {
          const sx = Math.abs(x - C), strap = Math.min(line(x, y, 29, 27, 54, 73), line(x, y, 55, 27, 30, 73)); if (!plain && strap < 1.9) return dark(apron(x, y), strap > 1.4 ? 0.55 : 1.02);
          const c = shirt(x, y); if (!plain && strap < 2.9) return dark(c, 0.72);
          if (y > 72.6) { const knot = Math.hypot((x - C) / 2, (y - 75) / 1.7), bow = Math.min(Math.hypot((x - 37.4) / 3.7, (y - 74.6 - (x - 37.4) * 0.16) / 1.9), Math.hypot((x - 46.6) / 3.7, (y - 74.6 + (x - 46.6) * 0.16) / 1.9)); if (knot < 1) return dark([150, 178, 200], 0.9); if (bow < 1) return dark([150, 178, 200], bow < 0.45 ? 0.52 : 0.94); if (y > 73.6 && y < 76.4) return dark([150, 178, 200], y > 75.8 || sx > 20 ? 0.6 : 0.95); return dark(c, 0.78); }
          return y > 30 && y < 33 && sx < 19 ? dark(c, 0.86) : c;                                                       // (the yoke)
        }
        const gap = 6.5 + (y - 78) * 0.13; if (Math.abs(x - C) < gap) { const tie = Math.min(line(x, y, 41, 76, 38.2, 93 + 1.5 * sin(x)), line(x, y, 43, 76, 46.2, 90)); if (tie < 1) return dark([150, 178, 200], 0.9); const e = gap - Math.abs(x - C); return dark(cloth(x, y), (e < 1.6 ? 0.6 : 1) * (Math.abs(x - C) < 0.5 ? 0.7 : 1)); }
        return dark(apron(x, y), Math.abs(x - C) - gap < 1 ? 1.2 : 1);
      };
    }
    let dull = 1e9; const glows = F.rig.emit; F.rig.emit = (r, g, b, x) => glows(r, g, b) && !(x >= dull && x < dull + 2 * sh.w);   // (the men painted here give no light of their own)
    function backs(m, his, theirs) {
      dull = theirs; const { K, W, W0, H } = m, back = hisBack(m), put = (c, k) => rgba(c[0] * k, c[1] * k, c[2] * k, 255);
      for (const P of m.parts) if (/^(head|torso|skirt|ghost-torso\d+)$/.test(P.name)) P.o.rear = his;
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W0; X++) { const c = back((X + 0.5) / K, (Y + 0.5) / K); m.data[Y * W + X + his] = put(c, 1.02 + 0.1 * (hash(X >> 1, Y >> 1, 2) - 0.5)); }
      // and beside him, over the arms that would show there, the nearest of the men: caps, napes and shoulders, each a little behind the last
      const p = m.parts.length, MATES = [[22, 16, 0.54, 1], [62, 17, 0.54, 0.95], [11, 27, 0.56, 1.15], [73, 28, 0.56, 1.1], [18, 40, 0.6, 1.32], [66, 42, 0.6, 1.26]];
      for (const [cx, top, k, l] of MATES) for (let Y = Math.floor(top * K); Y < Math.min(H, 90 * K); Y++) for (let X = 0; X < W0; X++) {
        const px = (X + 0.5) / K, py = (Y + 0.5) / K, x = (px - cx) / k, y = (py - top) / k, half = y < 13.4 ? 10.6 * Math.sqrt(Math.max(0, 1 - ((13.4 - y) / 13.6) ** 2)) : y < 19 ? 10 : y < 23 ? 7 : 19 * Math.sqrt(clamp((y - 21) / 15, 0, 1)) - 5.5 * clamp((y - 42) / 40, 0, 1) ** 1.4; if (Math.abs(x) > half || py > 84 - 0.12 * (px - 42) ** 2 * 0.16 + 2 * sin(px * 1.7)) continue;
        const i = Y * W + X + theirs, c = back(42 + x, Math.min(y, 71), (cx | 0) % 3 !== 0), e = half - Math.abs(x); m.owner[i] = p; m.al[i] = 1; m.data[i] = put([c[0] * 0.9, c[1] * 0.98, c[2] * 1.03], l * (e < 1.2 ? 0.6 : 1) * (y > 24 ? 0.86 - 0.003 * (y - 24) : 1) * (0.95 + 0.14 * (hash(X >> 1, Y >> 1, cx | 0) - 0.5))); m.thick[i] = Math.max(1.3, 8.5 * K * Math.sqrt(clamp(1 - (x / (half + 1)) ** 2, 0.05, 1)));
      }
      m.parts.push({ name: 'mates', bone: 'crowd', segs: [], o: { back: 'mirror', ghost: true, y: -14.5 }, off: theirs, cap: 9 * K });
    }
    sh.touch = (m) => {
      if (touch0) touch0(m); const { K, W, W0, H } = m, leaves = m.parts.filter((P) => /^over-page/.test(P.name)), pg = leaves[0]; if (leaves.length < 3) return; backs(m, leaves[1].off, leaves[2].off);
      for (let n = 0; n < hands; n++) {   // a sleeve, a forearm and an open hand, hanging down, in his own cold colours
        const cw = 20, ct = ARM + 4, X0 = (n % 3) * (cw + 2) + 2, Y0 = (n / 3 | 0) * (ct + 3) + 2, p = m.parts.length, flip = n & 1 ? -1 : 1, name = 'men' + n;
        for (let Y = 0; Y < ct * K; Y++) for (let X = 0; X < cw * K; X++) {
          const x = ((X + 0.5) / K - cw / 2) * flip, y = (Y + 0.5) / K; let r = 0, c = 0, sleeve = 0;   // r: how far in from the edge
          const wob = 0.5 * sin(y * 0.55 + n);
          if (y < 17) { r = 5.6 - y * 0.03 + 0.5 * sin(y * 1.3 + n) - Math.abs(x - wob); c = 5.6; sleeve = 1; } else if (y < 34) { const t = (y - 17) / 17; c = 4.3 - 1.5 * t + 0.7 * sin(Math.min(1, t * 1.6) * Math.PI); r = c - Math.abs(x - wob); } else {
            if (y < 41.5) { c = 3.9 - Math.abs(y - 38) * 0.18; r = c - Math.abs(x - 0.2); }                     // the palm
            for (const [fx, fy, len, a] of [[-2.9, 40, 6.6, -0.26], [-1, 41, 8.6, -0.08], [0.9, 41, 8.4, 0.09], [2.7, 40, 6.6, 0.28], [-3.4, 36, 6.4, -0.9]]) { const dx = x - fx, dy = y - fy, al = clamp(dx * sin(a) + dy * cos(a), 0, len), d = Math.hypot(dx - al * sin(a), dy - al * cos(a)), q = 1.15 - 0.03 * al - d; if (q > r) { r = q; c = 1.2; } }
          }
          if (r <= 0) continue;
          const px = X0 * K + X, py = Y0 * K + Y; if (px >= W0 || py >= H) continue;
          const l = clamp(0.42 + 0.5 * Math.sqrt(clamp(r / Math.max(1, c), 0, 1)) - x * 0.035 * flip + (hash(px >> 1, py >> 2, n) - 0.5) * 0.16 - (sleeve ? 0.12 + 0.12 * (sin(y * 1.1 + x * 0.6 + n) > 0.55) : 0) - (y > 16 && y < 18 ? 0.25 : 0), 0.1, 1), i = py * W + px + pg.off;
          m.owner[i] = p; m.al[i] = 1; m.data[i] = rgba(24 + 124 * l, 50 + 138 * l, 84 + 132 * l, 255); m.thick[i] = Math.max(0.9, Math.sqrt(Math.max(0.05, r * Math.max(1, 2 * c - r))) * K * 0.8);
        }
        m.parts.push({ name, bone: name, segs: [], o: { back: 'mirror', ghost: true }, off: pg.off, cap: 6 * K }); pages[name] = [(X0 + cw / 2 - F.rig.cx) * K, 0, (F.sheet.h || 160) * K - (Y0 + 2) * K];
      }
    };
    F.rig.bones = (T, P, c) => {
      const { K, add, mv, mm, rx, fromTo } = c, t = T.torso; if (!t) return; tilt(T, P, c);
      T.crowd = P.mass ? Object.assign({}, t, { R: mm(t.R, rx(-P.mass)) }) : Object.assign({}, t);
      const out = P.men || 0; if (out <= 0.03) return;
      MEN.forEach(([x, y, back, d], n) => { const j = [(x - F.rig.cx) * K, back * K, (160 - y) * K], at = add(T.crowd.c, mv(T.crowd.R, c.sub(j, t.j0))), k = clamp(out * 1.35 - 0.06 * ((n * 5) % 6), 0, 1), D = mv(t.R, d), s = (k - 1) * 16 * K; if (k <= 0.02) return;   // (they form out of the smear, and come)
        T['men' + n] = { R: fromTo([0, 0, -1], D), c: add(at, [D[0] * s, D[1] * s, D[2] * s]), j0: pages['men' + n] || [0, 0, 0], fray: k < 0.97 ? 0.92 * (1 - k) : 0 }; });
    };
    const legs = (a, k, b, j) => ({ legL: { a, k, f: 0 }, legR: { a: b, k: j == null ? 0.12 : j, f: b < -0.35 ? -0.2 : 0 } }), chain = (dx, f, u, d, g) => TWO(F.SR(dx, f, u), d || [0.5, 0.35, -0.78], 0, g || 24);
    // round the bars: his weight on it, and theirs on him
    const trudge = (u) => { const w = sin(u * PI2); return { base: 'walk', bph: u, quiet: 1, ...chain(10, 46 + 2 * w, -36, [0.85, 0.2, -0.45], 22), lean: 0.3 + 0.03 * cos(u * 2 * PI2), headPitch: 0.24, mass: 0.05 + 0.03 * sin(u * PI2 - 0.8), sway: 1.5 * w }; };
    const TAUT = { ...chain(8, 36, -26, [0.74, 0.62, -0.25], 24), twC: 0.05, lean: -0.3, fwd: -5, headPitch: 0.2, mass: -0.05, ...legs(0.72, 0.3, 0.12, 0.62) }, MORE = Object.assign({}, TAUT, { lean: -0.42, fwd: -9, mass: -0.08, headPitch: 0.28, ...legs(0.86, 0.26, 0.16, 0.8) });
    const HAUL = { ...chain(4, 16, -44, [0.8, 0.5, -0.35], 24), twC: 0.12, turn: -0.1, lean: -0.56, fwd: -14, sink: 2, headPitch: -0.1, mass: -0.09, ...legs(1.02, 0.2, 0.3, 1.1) };
    // "Out across the gulf the cable went slack" (Book Two C, l.3003): all of them bent over it, spent
    const SPENT = { ...chain(10, 24, -62, [0.4, 0.12, -0.9], 16), lean: 0.5, fwd: 3, headPitch: 0.3, mass: 0.1, ...legs(0.32, 0.42, 0.02, 0.36) };
    const NEAR = { ...chain(12, 24, -20), lean: 0.12, fwd: 2, headPitch: 0.02, ...legs(0.3, 0.3, -0.2) };
    const HOLD = { wpn: F.HOLD(F.SR(-6, 6, -44), [0.1, 0.1, -1], 0), armL: F.LEFT(F.SL(4, 6, -46)), lean: 0, headPitch: -0.04, legL: { a: 0.06, k: 0.06, f: 0 }, legR: { a: -0.05, k: 0.05, f: 0 } };
    const loop = (n, period, f) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, f(i / n)]); return { n, loop: true, lin: true, period, keys }; };
    Object.assign(F.MOVES, {
      idle: loop(8, 1, () => S(Object.assign({}, F.STILL, { wpn: Object.assign({}, F.STILL.wpn, { M: [F.STILL.wpn.M[0], 9, F.STILL.wpn.M[2]] }), armL: { to: [F.STILL.armL.to[0], 9, F.STILL.armL.to[2]], pole: F.STILL.armL.pole, len: F.STILL.armL.len } }))), ready: loop(8, 1, (u) => G({ lean: 0.02 + 0.02 * sin(u * PI2), mass: 0.02 * sin(u * PI2 - 1) })),
      tramp: loop(12, 1.5, trudge),
      lean: pose(14, [[0, G({})], [0.3, S(TAUT)], [0.55, S(Object.assign({}, TAUT, { mass: 0.03 }))], [1, S(MORE)]]),
      heave: pose(9, [[0, S(MORE)], [0.28, S(HAUL)], [0.7, S(Object.assign({}, HAUL, { lean: -0.5 }))], [1, S(Object.assign({}, TAUT, { lean: -0.1, mass: 0, ...legs(0.4, 0.3, 0, 0.4) }))]], { cut: [0, 0.3] }),
      slack: pose(14, [[0, S(Object.assign({}, TAUT, { lean: -0.1, mass: 0, ...legs(0.4, 0.3, 0, 0.4) }))], [0.2, S(SPENT)], [0.45, S(Object.assign({}, SPENT, { lean: 0.46, mass: 0.07, headPitch: 0.24 }))], [0.65, S(Object.assign({}, SPENT, { lean: 0.52, mass: 0.11 }))], [0.82, S(Object.assign({}, SPENT, { lean: 0.44 }))], [1, G({})]]),
      reach: pose(13, [[0, G({})], [0.2, S(Object.assign({}, NEAR, { men: 0.12 }))], [0.68, S(Object.assign({}, NEAR, { men: 1, lean: 0.17 }))], [0.82, S(Object.assign({}, NEAR, { men: 1, lean: 0.17 }))], [1, G({ men: 0 })]]),
      // they stop. "for a fraction of a second the smearing stopped and there was a face in there" (l.5622)
      death: pose(16, [[0, G({ headPitch: -0.1 })], [0.16, S(HOLD)], [1, S(HOLD)]]),
    });
    F.marks = { heave: 0.28, reach: 0.68 }; paced(fig, 'tramp', 1.15, 0.5); fig.LT.lead = 'There is nobody here to search.';

    // ---- the smear. Each row is thrown to one side and the other, more at the edge than in the middle, and drags a thread or two of itself
    // out past it; for an instant now and then it stops, and there is a face
    function smear(s, i, amp) {
      const P = 16, w = s.w + 2 * P, h = s.h, d = new Uint32Array(w * h), em = new Uint8Array(w * h), src = s.data;
      for (let y = 0; y < h; y++) {
        let a = -1, b = -1; const r0 = y * s.w; for (let x = 0; x < s.w; x++) if (src[r0 + x] >>> 24) { if (a < 0) a = x; b = x; } if (a < 0) continue;
        const band = y / 7 + i * 5.3, n1 = sin(band + 1.3 * sin(y / 19 + i * 2.1)), n2 = sin(y / 3.1 - i * 3.7), half = Math.max(4, (b - a) / 2), nar = Math.min(1, half / 46), up = clamp((h - y) / 60, 0.25, 1), t = amp * up * nar * (0.75 * n1 + 0.35 * n2), mid = (a + b) / 2, row = y * w + P;
        const L = [0, 1].map((k) => { const q = hash(y >> 1, i, k + 3); return q > 0.5 ? amp * 2.6 * (q - 0.5) * 2 * hash(y >> 1, i, k + 9) * up * (0.4 + 0.6 * nar) : 0; });
        const at = (x) => { const u = Math.abs(x - mid) / half, k = 0.3 + 0.7 * u * u; return [Math.round(x - t * k), Math.round(x + t * k * 0.8)]; };
        for (let x = a - P + 1; x < b + P; x++) {
          const [p, q] = at(x), cp = p >= 0 && p < s.w ? src[r0 + p] : 0, cq = q >= 0 && q < s.w ? src[r0 + q] : 0; let c = 0;
          if (cp >>> 24 && cq >>> 24) c = (255 << 24 | ((cp >>> 16 & 255) * 0.62 + (cq >>> 16 & 255) * 0.38) << 16 | ((cp >>> 8 & 255) * 0.62 + (cq >>> 8 & 255) * 0.38) << 8 | ((cp & 255) * 0.62 + (cq & 255) * 0.38)) >>> 0;   // (seen twice, as a struck bell is)
          else if (cp >>> 24) c = cp; else if (cq >>> 24 && (y + i) % 3) c = cq;
          else { const l = x < a, over = l ? a - x : x - b; if (over > 0 && over <= L[l ? 0 : 1]) { const e = src[r0 + (l ? a + 1 : b - 1)] || src[r0 + (l ? a : b)], k = 1.25 - 0.4 * over / Math.max(1, L[l ? 0 : 1]); c = rgba((e & 255) * k + 16, (e >>> 8 & 255) * k + 22, (e >>> 16 & 255) * k + 26, 255); if (hash(y >> 1, i, l ? 21 : 22) > 0.45) em[row + x] = 1; } }
          if (c >>> 24) { d[row + x] = c; if (cp >>> 24 && s.emit && s.emit[r0 + p]) em[row + x] = 1; }
        }
      }
      return { w, h, data: d, emit: em, _mask: em, hs: s.hs, cx: (s.cx * s.w + P) / w, dy: s.dy, paintfolk: true };
    }
    // the light in them: up (a heave, the reaching) or down (spent). glow: above that much blue it is a light of its own, as the haul goes through them
    function lit(s, k, glow) { if (k === 1) return s; const d = s.data.slice(0), em = glow ? new Uint8Array(d.length) : s.emit; for (let i = 0; i < d.length; i++) { const p = d[i]; if (!(p >>> 24)) continue; d[i] = rgba((p & 255) * k, (p >>> 8 & 255) * k, (p >>> 16 & 255) * k, p >>> 24); if (glow && (p >>> 16 & 255) > glow && (p >>> 16 & 255) > (p & 255) + 20) em[i] = 1; } return Object.assign({}, s, { data: d, emit: em, _mask: em }); }
    // and then there is nobody there: thinned from the head down, and what is left of the light lies on the iron
    function thin(s, u, i) {
      const { w, h } = s, d = new Uint32Array(w * h), em = new Uint8Array(w * h), k = 1 - u;
      for (let y = 0; y < h; y++) { const low = (h - y) / h; for (let x = 0; x < w; x++) { const p = s.data[y * w + x]; if (!(p >>> 24)) continue; const g = hash(x >> 1, y >> 1, 7), on = clamp((k * 1.45 - low * 0.35 - g * 0.4) * 2, 0, 1); if (on > 0.03) d[y * w + x] = rgba((p & 255) * 1.1 + 10, (p >>> 8 & 255) * 1.1 + 14, (p >>> 16 & 255) * 1.1 + 16, 235 * on * (0.35 + 0.65 * k)); if (on > 0.3 && s.emit && s.emit[y * w + x]) em[y * w + x] = 1; } }
      const m = S1(u, 0.3, 0.8); if (m) for (let n = 0; n < 60; n++) { const x = Math.round(w * (0.12 + 0.76 * hash(n, 1, 2))), y = h - 2 - 2 * Math.floor(8 * hash(n, 2, 2) ** 2), r = 2 + Math.floor(5 * hash(n, 3, 2)); for (let q = -r; q <= r; q++) for (const z of Math.abs(q) < r * 0.6 ? [0, 1] : [0]) if (x + q >= 0 && x + q < w) d[(y + z) * w + x + q] = rgba(150, 200, 238, 235 * m * (1 - 0.7 * Math.abs(q) / (r + 1))), em[(y + z) * w + x + q] = 1; }
      return { w, h, data: d, emit: em, _mask: em, hs: s.hs, cx: s.cx, dy: s.dy, paintfolk: true, air: true };
    }
    const FACE = { idle: [4], ready: [4], walk: [3], tramp: [7], lean: [9], reach: [3] };   // the pictures in which it stops
    fig.after = (s, m, i) => {
      const n = F.MOVES[m] ? F.MOVES[m].n : 1, u = i / Math.max(1, n - 1), red = reduced();
      if (m === 'death') { const v = clamp((u - 0.36) / 0.6, 0, 1); return v > 0 ? thin(s, v, i) : red || u > 0.12 ? lit(s, 1.06) : smear(s, i, 3); }
      const k = m === 'heave' ? (u > 0.2 && u < 0.75 ? 1.12 : 1) : m === 'slack' ? 1 - 0.28 * S1(u, 0, 0.3) * (1 - S1(u, 0.8, 1)) : m === 'reach' ? 1 + 0.05 * S1(u, 0.3, 0.7) * (1 - S1(u, 0.82, 1)) : 1;
      const L = lit(s, k, m === 'heave' ? 204 : 0); if (red) return L; if ((FACE[m] || []).includes(i)) return lit(s, k * 1.05);
      return smear(L, i, m === 'heave' ? 8 : m === 'lean' ? 3 + 3 * u : m === 'slack' ? 2.2 : m === 'reach' ? 5 : /^flinch|stagger/.test(m) ? 7 : 4);
    };
    // they are seen by a light of their own (js/anchorage94.js gives the living one 0.3 of it), and it goes out with them
    fig.onDeath = (g, e) => { g.glow = g.n226 = Math.max(0.3, (e && e.glow) || 0); g.lightCol = [18, 34, 58]; };
    if (typeof animDying === 'function') { const _ad = animDying; animDying = function (e) { const r = _ad.apply(this, arguments); if (e && e.n226 && e.m203T0 != null) e.glow = e.n226 * (1 - 0.8 * S1(ANIM.T - e.m203T0, 0.9, 2.2)); return r; }; }
    drop.push(fig);
  }

  // ================================================================ the Stray in Magazine Four
  // "Operates normally for weeks, then stops mid-patrol and says a name, or a recipe, or a lullaby" (Vol II, l.508). In the figure of a
  // Legionnaire, slower; it stops "as though someone had answered" (Book One, l.660). It never dies, is never put off its feet,
  // and nothing it does touches the floor: there is powder on it.
  {
    const M = MOVES203.MOVES, W = E.W, key = 'stray', id = 'stray226', at = (mv, i) => M[mv].keys[i][1], S = (o) => Object.assign({ base: 'stand' }, o);
    const legRig = () => PAINTFOLK.rigFor('legionnaire', { w: 66, h: 160, data: new Uint32Array(66 * 160) });   // (the joints alone are asked for: the painting is its own)
    const base = legRig(); if (base) {
      // the felts, bound round the feet with cord; the halberd's haft goes on to its foot, which the flat pictures painted as felt too; and
      // the last of the shine is off the brass
      const touch = (m) => {
        const { K, W: MW, W0, H, data, owner, parts, thick } = m, src = data.slice(0), named = (n) => parts.findIndex((P) => P.name === n), wp = named('weapon'), feet = [named('shinR'), named('shinL')];
        for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) {
          const i = y * MW + x, o = owner[i]; if (o < 0) continue; const py = (y + 0.5) / K, p = src[i], r = p & 255, g = p >>> 8 & 255, b = p >>> 16 & 255, l = r * 0.3 + g * 0.59 + b * 0.11;
          if (o === wp && py > 143) { const j = (y - Math.round((py - 128) * K / 14) * 14) * MW + x; const q = src[Math.max(0, j)]; data[i] = q >>> 24 && owner[j] === wp ? q : rgba(58, 54, 54, 255); } else if (feet.includes(o) && py > 139) {
            const t = (py - 139) / 21, cord = Math.abs(((py * 0.9 + x / K * 0.42) % 5.2) - 2.6) < 0.5 || Math.abs(((py * 0.9 - x / K * 0.5 + 40) % 6.4) - 3.2) < 0.45, f = (0.62 + 0.3 * clamp((l - 150) / 60, -0.6, 0.8) + 0.16 * (hash(x >> 1, y >> 1, 4) - 0.5) - 0.16 * t) * (cord ? 0.52 : 1);
            data[i] = rgba(164 * f, 158 * f, 148 * f, 255); thick[i] *= 1.18;
          } else if (o === named('head')) { const q = 30 + 0.42 * l, d = hash(x, y >> 1, 8) < 0.14 ? 14 : 0; data[i] = rgba(mix(q, r, 0.12) + d - 1, mix(q, g, 0.12) + d + 1, mix(q, b, 0.12) + d + 6, 255); }
          else if (r > b + 10 || l > 118) { const q = l > 118 ? 90 + 0.35 * (l - 118) : l * 0.9 + 4; data[i] = rgba(q - 3, q, q + 8, 255); }   // (the brass edges and the last of the polish)
        }
        // from his left, where you walk, he was a flat board: the bell is as deep as it is wide, and the breast and the shoulders are filled out
        const deep = (n, k, lift) => { const o = named(n); if (o < 0) return; let cap = 0; for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W0; x++) if (owner[y * MW + x] === o) { if (a < 0) a = x; b = x; } if (a < 0) continue; const c = (a + b) / 2, r = (b - a) / 2 + 1; for (let x = a; x <= b; x++) { const i = y * MW + x; if (owner[i] !== o) continue; const t = k * Math.sqrt(Math.max(0, r * r - (x - c) * (x - c))) * (lift ? lift(y / K) : 1); thick[i] = Math.max(thick[i], t); cap = Math.max(cap, thick[i]); } } parts[o].cap = Math.max(parts[o].cap, cap + 1); };
        deep('head', 0.97); deep('torso', 0.86, (y) => 0.86 + 0.18 * Math.exp(-(((y - 56) / 9) ** 2))); deep('pelvis', 0.84); deep('armUR', 1.1); deep('armUL', 1.1); deep('thighR', 1); deep('thighL', 1);
        // scraps cut off with the arms and the haft, which would float beside them
        const seen = new Uint8Array(MW * H), lots = []; for (let y0 = 0; y0 < H; y0++) for (let x0 = 0; x0 < W0; x0++) {
          const i0 = y0 * MW + x0, o = owner[i0]; if (o < 0 || seen[i0]) continue; const L = [i0]; seen[i0] = 1;
          for (let n = 0; n < L.length; n++) { const i = L[n], x = i % MW; for (const j of [x > 0 ? i - 1 : -1, x < W0 - 1 ? i + 1 : -1, i - MW, i + MW]) if (j >= 0 && j < MW * H && !seen[j] && owner[j] === o) { seen[j] = 1; L.push(j); } } lots.push([o, L]);
        }
        for (const [o, L] of lots) if (L.length < 60 && lots.some(([q, M2]) => q === o && M2.length > L.length)) for (const i of L) { owner[i] = -1; m.al[i] = 0; }
      };
      const rig = Object.assign({}, base, { pose: 'legionnaire', touch, bones: (T, P, c) => { tilt(T, P, c); if (P.edge && T.weapon) T.weapon = Object.assign({}, T.weapon, { R: c.mm(T.weapon.R, c.rz(P.edge)) }); } }), sheet = { key, sprite: 'p100_stray', faces: true, w: 66, rig, J: base.J };
      // at its post: the halberd upright and grounded, "Its bell was tilted downward now" (l.1839), a little to one side
      const L0 = { legL: { a: 0.05, k: 0.05, f: 0 }, legR: { a: -0.04, k: 0.05, f: 0 } }, POST = (o) => S(Object.assign({ wpn: W([-23, 6, 66], [0.02, 0.03, 1], 0, 20, 0), edge: -0.7, headPitch: 0.1, headYaw: 0.08, roll: 0.2 }, L0, o));   // (edge: the blade turned between his front and his left, so that it is a halberd from both)
      const PORT = (o) => S(Object.assign({ wpn: W([-20, 14, 76], [0.12, 0.1, 1], 0, 20, 0), edge: -0.7, headPitch: 0.08, roll: 0.12 }, L0, o)), step = (u, o) => ({ base: 'walk', bph: u, wpn: W([-21, 12, 74], [0.05, 0.08, 1], 0, 20, 0), edge: -0.7, headPitch: 0.1, roll: 0.12, ...o });
      const S_HIT = at('strikeSweep', 2);
      // its beat. At the port the haft lies slanted across him; level, it is held out before him at the height of a chest, the blade away to his
      // right, so that nothing of it is on his left: there is somebody there, or was
      const AT_PORT = W([-15, 15, 80], [-0.5, 0.12, 0.86], 1, 24, 36), LEVEL = W([-13, 24, 88], [-1, 0.16, 0.05], 1, 24, 36); AT_PORT.side = LEVEL.side = -1;
      const BEAT = [{ wpn: AT_PORT, edge: -0.7, headPitch: 0.08, roll: 0.1 }, { wpn: Object.assign({}, LEVEL, { M: [-14, 20, 84], d: [-0.86, 0.14, 0.5] }), edge: -0.85, headPitch: 0.1, roll: 0.1, lean: 0.05 }, { wpn: LEVEL, edge: -1, headPitch: 0.14, roll: 0.1, lean: 0.1, fwd: 2 }];
      // about: the halberd goes down on his right shoulder and lies out behind him; and the free hand is held out from his left side, low and open
      const HAND = { to: [31, 9, 70], pole: [0.7, -0.5, -0.3] }, SLOPE = W([-20, 17, 98], [-0.16, -0.94, 0.3], 0, 20, 34), OUT = W([-26, 8, 92], [-0.97, -0.22, 0.06], 0, 20, 34), PAST = W([-18, 20, 88], [-0.5, 0.86, 0.02], 0, 20, 30);
      const DOWN = { wpn: SLOPE, edge: -0.65 }, WOUND = { wpn: SLOPE, edge: -0.65, twC: -0.22, turn: 0.12 }, ROUNDED = { wpn: OUT, edge: -1, twC: -0.1, turn: 0.05 }, OVER = { wpn: PAST, edge: -0.9, twC: 0.28, turn: -0.18, lean: 0.06 };
      const tread = (u, o) => step(u, Object.assign({ armL: HAND, headYaw: 0.2, roll: 0.16 }, o));
      // stopped in the middle of a pace: one foot up before him, and not yet down
      const HUNG = (o) => S(Object.assign({ wpn: W([-20, 18, 74], [0.05, 0.3, 0.95], 0, 20, 0), edge: -0.7, armL: { to: [27, 12, 68], pole: [0.6, -0.6, -0.3] }, lean: 0.26, fwd: 7, headPitch: 0.1, legL: { a: 1.05, k: 1, f: 0.2 }, legR: { a: -0.05, k: 0.07, f: 0 } }, o));
      const loop8 = (o) => { const L = []; for (let i = 0; i < 8; i++) L.push(step(i / 8, o)); return L; }, BEATS = [].concat(...BEAT.map(loop8));
      const STAMP = (u) => { const a = Math.max(0, sin(u * PI2)), b = Math.max(0, -sin(u * PI2)); return POST({ wpn: W([-22, 9, 70], [0.03, 0.05, 1], 0, 20, 0), headYaw: 0, roll: 0.12, sway: 1.4 * (b - a), legL: { a: 0.05 + 0.75 * a, k: 0.05 + 1.15 * a, f: 0.25 * a }, legR: { a: -0.02 + 0.75 * b, k: 0.05 + 1.15 * b, f: 0.25 * b } }); };
      const WAIT = (o) => S(Object.assign({ wpn: W([-19, 14, 74], [0.06, 0.08, 1], 0, 20, 0), edge: -0.7, headPitch: 0.2, roll: 0.5, headYaw: 0.2, sway: 1.5, legL: { a: 0.16, k: 0.16, f: 0 }, legR: { a: -0.08, k: 0.06, f: 0 } }, o));
      // (the other way from the sweep: from his right, flat, and round to his left)
      const ROUND = S({ wpn: W([8, 16, 92], [0.93, 0.36, 0.02], 1, 24), twC: 0.75, twP: 0.15, turn: -0.45, lean: 0.14, fwd: 5, headPitch: 0.05, legL: { a: 0.35, k: 0.4, f: 0 }, legR: { a: -0.4, k: 0.2, f: -0.2 } });
      const FLAT = at('strikeSpin', 1), pose = (n, keys, x) => Object.assign({ n, keys }, x || {});
      const EASE = POST({ headPitch: 0.16, headYaw: 0, roll: 0.02, legL: { a: 0.02, k: 0.03, f: 0 }, legR: { a: -0.02, k: 0.03, f: 0 } });
      const shudder = (o) => pose(4, [[0, POST({})], [0.35, POST(Object.assign({ lean: -0.05 }, o))], [1, POST({})]]);
      const MOVES = {
        stand: pose(8, [[0, POST({})], [0.5, POST({ roll: 0.25, headYaw: 0.12, bph: 0.5 })], [1, POST({ bph: 1 })]], { loop: true, period: 5 }),
        walk: pose(8, [[0, step(0)], [1, step(1)]], { loop: true }),
        beat: pose(24, BEATS.map((q, i) => [i / 23, q])),              // (the same eight steps three times: at the port, half-way, level. `choose` has which)
        about: pose(26, [[0, step(0, BEAT[2])], [0.2, tread(0.4, DOWN)], [0.68, tread(1.4, WOUND)], [0.735, tread(1.5, ROUNDED)], [0.79, tread(1.6, OVER)], [0.87, tread(1.75, OVER)], [1, tread(2, DOWN)]], { cut: [0.68, 0.8] }),
        again: pose(30, [[0, tread(0, DOWN)], [0.56, tread(1.3, WOUND)], [0.62, tread(1.4, ROUNDED)], [0.665, tread(1.5, OVER)], [0.75, tread(1.75, OVER)], [1, step(2.3)]], { cut: [0.56, 0.68] }),   // (the second: the halberd is down already, and goes up only at the end of it)
        mark: Object.assign({ n: 8, loop: true, lin: true, period: 1.1 }, { keys: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i / 8, STAMP(i / 8)]) }),
        break: pose(14, [[0, step(0.12)], [0.06, HUNG({ roll: 0.08 })], [0.2, HUNG({ roll: 0.1, lean: 0.3 })], [0.42, HUNG({ roll: 0.5, headYaw: 0.16, headPitch: 0.4 })], [1, HUNG({ roll: 0.58, headYaw: 0.18, headPitch: 0.44, sway: 1.5 })]]),
        gap: pose(20, [[0, HUNG({ roll: 0.58, headYaw: 0.18, headPitch: 0.44, sway: 1.5 })], [0.24, WAIT({})], [0.55, WAIT({ headPitch: 0.12 })], [0.68, WAIT({ roll: -0.3, headYaw: -0.16 })], [0.86, WAIT({ roll: -0.36, headYaw: -0.2, headPitch: 0.14 })], [1, POST({})]]),
        // "The Stray's head comes up, and the halberd comes round" (js/rift100.js)
        wrong: pose(16, [[0, WAIT({ roll: 0.1, headPitch: -0.15 })], [0.14, Object.assign({}, at('windSpin', 2), { headPitch: -0.1, roll: 0 })], [0.2, Object.assign({}, FLAT, { turn: 0.3 })], [0.3, Object.assign({}, S_HIT, { turn: 0 })], [0.42, ROUND], [0.62, Object.assign({}, ROUND, { turn: -0.55 })], [1, POST({ roll: 0.06 })]], { cut: [0.14, 0.44] }),
        // relieved: a step back from the powder, and the halberd's foot set down as one sets down a sleeping child
        relieved: pose(30, [[0, WAIT({ roll: 0.1 })], [0.2, WAIT({ roll: 0.22, headPitch: 0.1 })], [0.42, WAIT({ roll: 0.06, headPitch: 0.24 })], [0.58, WAIT({ roll: 0, headPitch: 0.02 })], [0.63, PORT({ roll: 0, headPitch: 0.02, legL: { a: 0.08, k: 0.1, f: 0 }, legR: { a: -0.34, k: 0.5, f: 0 } })], [0.68, PORT({ roll: 0, headPitch: 0.04, legL: { a: 0.28, k: 0.16, f: 0 }, legR: { a: -0.22, k: 0.1, f: 0 } })], [0.73, PORT({ roll: 0, headPitch: 0.06 })], [0.92, EASE], [1, EASE]]),
        flinchBack: shudder({ lean: -0.09, headPitch: -0.06 }), flinchL: shudder({ sway: -2, headYaw: 0.2 }), flinchR: shudder({ sway: 2, headYaw: -0.16 }),
      };
      const NUM = ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn'], F = { sheet, rig, id, MOVES, marks: { beat: 0.36, about: 0.745, again: 0.625, break: 0.06, wrong: 0.3 } }, LIT = [2.4, 4];   // (how near a lantern it is taken down, and how far from one it is in the dark)
      function choose(e, dt) {
        const V = e._m || (e._m = { mv: 'stand', t: 0, hurt0: 0, ph: 0 }); V.t += dt;
        if ((e._hurt || 0) > (V.hurt0 || 0) + 0.05) { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = sin(rel); V.fl = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; V.flT = 0.32; }
        V.hurt0 = e._hurt || 0; if (V.flT > 0) V.flT -= dt; if (Number.isFinite(e.m222f) && !e.dead) e.facing = e.m222f;
        const O = typeof FIGHTS225 !== 'undefined' ? FIGHTS225.show(e) : null; let mv, u = null;
        if (O && O.mv === 'beat') {                                        // (by the ground it covers, and lower by the clock)
          V.ph = ((V.ph || 0) + Math.max(0.25, Math.min(3, e._spd || 0)) * dt / 1.15) % 1; if (V.mv !== 'beat') { V.mv = 'beat'; V.t = 0; } return { mv: 'beat', i: (O.u < 0.18 ? 0 : O.u < 0.33 ? 1 : 2) * 8 + Math.floor(V.ph * 8) % 8 };
        }
        if (O && MOVES[O.mv]) { mv = O.mv; u = MOVES[mv].loop ? null : clamp(O.u, 0, 1); }
        else if (V.flT > 0) { mv = V.fl; u = 1 - V.flT / 0.32; }          // ("Your blow rings on the bell-plate. It does not stop saying the words.")
        else if ((e._spd || 0) > 0.2) { mv = O && MOVES[O.walk] ? O.walk : 'walk'; V.ph = (V.ph || 0) + (O && O.back ? -1 : 1) * e._spd * dt / 1.15; u = ((V.ph % 1) + 1) % 1; }
        else mv = O && MOVES[O.stand] ? O.stand : 'stand';
        if (mv !== V.mv) { V.mv = mv; V.t = 0; } const m = MOVES[mv];
        if (u == null) u = m.loop ? (E.reduced() && !O ? 0 : (V.t / (m.period || 1)) % 1) : clamp(V.t / (m.period || 1), 0, 1);
        return { mv, i: m.loop ? Math.floor(u * m.n) % m.n : Math.round(u * (m.n - 1)) };
      }
      PAINTFOLK.alias(id, 'p100_stray', rig, () => !F.fig || F.fig.on !== false);
      F.fig = E.register({ key, sprite: 'p100_stray', id, MOVES, REST: W([-23, 6, 66], [0.02, 0.03, 1], 0, 20, 0), NUM, choose, sits: true, keepLast: true, dropModel: true, LT: { title: '', lead: '', empty: '', take: 'Take', all: 'Take all', leave: 'Leave', label: '' } });
      // it goes from the dark between the lanterns to a pace from one of them, and there it was a pale cut-out. So each picture is had three ways, by
      // how far off the nearest lantern is: (D) in the dark, where which way the halberd lies is the whole of its warning, the last of the lamplight stays
      // on the upper side of every plate and of the haft (as the Office's rim, js/figs226a.js); in the half-light it is as painted; (N) close by a lantern the paint is
      // taken down, as the eye does with it, so that the pewter is still pewter
      for (const m of Object.keys(MOVES)) { MOVES[m + 'D'] = MOVES[m]; MOVES[m + 'N'] = MOVES[m]; }
      F.fig.after = (s, m) => {
        const L = m[m.length - 1]; if (L !== 'D' && L !== 'N') return s; const { w, h, data: d } = s, out = d.slice(0);
        if (L === 'N') { for (let i = 0; i < d.length; i++) { const p = d[i]; if (!(p >>> 24)) continue; const r = p & 255, g = p >>> 8 & 255, b = p >>> 16 & 255, l = (r * 0.3 + g * 0.59 + b * 0.11) / 255, k = 0.3 + 0.12 * l; out[i] = rgba(r * k * 0.95, g * k, b * k * 1.12, p >>> 24); } return Object.assign({}, s, { data: out }); }
        const em = s.emit ? s.emit.slice(0) : new Uint8Array(w * h);
        for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, p = d[i]; if (p >>> 24 < 128 || (d[i - w] >>> 24 > 100 && d[i - 1] >>> 24 > 100 && d[i + 1] >>> 24 > 100)) continue; const k = 0.55 + 0.35 * hash(x >> 1, y >> 1, 12); out[i] = rgba(Math.max(p & 255, 116 * k), Math.max(p >>> 8 & 255, 108 * k), Math.max(p >>> 16 & 255, 90 * k), p >>> 24); em[i] = 1; }
        return Object.assign({}, s, { data: out, emit: em, _mask: em });
      };
      const lamps = { map: null, L: [] }, near = (e) => { if (lamps.map !== G.map) { lamps.map = G.map; lamps.L = G.ents.filter((q) => q && q.sprite === 'p100_lantern').map((q) => [q.x, q.y]); } let d = 99; for (const q of lamps.L) d = Math.min(d, Math.hypot(q[0] - e.x, q[1] - e.y)); return d; }, had = F.fig.choose;
      F.fig.choose = (e, dt) => { const r = had(e, dt), V = e._m; if (!r || !V || !MOVES[r.mv + 'D']) return r; const d = near(e), s = V.lit || ''; V.lit = d < (s === 'N' ? LIT[0] + 0.25 : LIT[0]) ? 'N' : d > (s === 'D' ? LIT[1] - 0.25 : LIT[1]) ? 'D' : ''; return { mv: r.mv + V.lit, i: r.i }; };
      numbers(F.fig, ['roll', 'edge'], MOVES203.poseFn)   /* edge: the haft turned in his hands, so that the blade shows its side */; FIGS.stray = F;
      // stood down it is no foe, but a thing in the room (js/rift100.js, 'stood'): the same figure, as `relieved` leaves it (while js/stray226.js has it in the middle of that, e.m225p, js/drowned225.js draws it)
      if (typeof animDirectionalSprite === 'function') {
        const _dir = animDirectionalSprite;
        animDirectionalSprite = function (e) {
          try { if (e && e.sprite === 'p100_stray' && e.kind === 'deco' && !e.m225p && !e.deathArt && !e.m203die && E.onF(F.fig)) { E.allowance(); const s = E.getFrame(F.fig, 'relieved', MOVES.relieved.n - 1, E.octantOf(e, Engine.cam), true); if (s) return { sprite: E.sized(e, s), flip: false }; } } catch (err) { /* the flat picture */ }
          return _dir.apply(this, arguments);
        };
      }
    }
  }
})();
