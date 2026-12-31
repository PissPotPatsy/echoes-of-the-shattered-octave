// ============================================================
//  figs229a — Phase 229: Kaelen Vance, moving, as a sheet for js/moves221.js; and Lyra in her old painting, through the same door
//  (js/people229.js). Painting pixels: x right, y down.
//
//  "He did not fight like a soldier. He fought like a man breaking up a wall." (Book One, l.1602.) An engineer of thirty-four with a
//  left arm of glass, which he carries: "The glass hand he kept against his chest. It was no good for fine work anymore. It could still
//  hold, and it could still hit" (l.620). So he walks with that hand at his breastbone and the right arm alone swinging.
//
//  The painting is the game's own (js/assets.js, `kaelen`), mended in code (paint, below): a patch of the glass's colour on his brow; the
//  glass paler, "Glass the color of a winter sky, pale and blue and clear, with the shadows of his own bones visible inside it" (l.492),
//  "the two bones of the forearm and the little bones of the hand strung like beads" (l.1139); and "at the shoulder it did not stop cleanly.
//  It gave way in a ragged frost-line, where clear glass clouded to a milky sheen and the sheen faded into skin" (l.604). A second copy has
//  the felt sleeve laced over it (l.658), for the town. Every pose and timing is [PROPOSED]; what is from the book has its line beside it.
// ============================================================
'use strict';

const FIGS229A = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || !MOVES221.robe || typeof MOVES203 === 'undefined') return null;
  const E = MOVES203.engine, N3 = E.N3, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2, clamp = E.clamp, mix = (a, b, u) => a + (b - a) * u, S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((z || 0) | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t, ((x - a[0]) * dy - (y - a[1]) * dx) / Math.hypot(dx, dy)]; };

  // ---------------------------------------------------------------- his painting, mended; and with the sleeve on
  const J = { root: [29, 72], neck: [29, 22], shR: [14, 29], shL: [45, 31], elbowR: [9, 52], elbowL: [51.5, 57], handR: [6, 80], handL: [55, 86], hipR: [23, 77], hipL: [36, 77], kneeR: [21, 112], kneeL: [38, 112], ankleR: [17, 151], ankleL: [42, 151] };
  const glassy = (c) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; return c >>> 24 > 128 && g > r + 12 && b > r + 8; };
  const made = new Map();
  function paint(sleeve) {
    const sp = Engine.sprites.kaelen; if (!sp || !(sp.data instanceof Uint32Array) || sp.w !== 60 || sp.h !== 160) return sp; const key = sleeve ? 's' : 'b', hit = made.get(key); if (hit && hit.of === sp.data) return hit.sp;
    const w = sp.w, h = sp.h, d = sp.data.slice(), arm = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = sp.data[i]; if (!(c >>> 24)) continue; if (glassy(c) && x > 42) arm[i] = 1; }
    // (the dark line that was drawn round the glass goes with it)
    for (let y = 30; y < 98; y++) for (let x = 43; x < w; x++) { const i = y * w + x; if (arm[i] || !(sp.data[i] >>> 24)) continue; if (arm[i - 1] === 1 && (x + 1 >= w || !(sp.data[i + 1] >>> 24))) arm[i] = 2; }
    // his brow: skin again, from either side of the patch
    for (let y = 3; y < 13; y++) for (let x = 24; x < 35; x++) { const i = y * w + x, c = sp.data[i], r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; if (!(b > 0.62 * r && r > 110)) continue; const l = Math.min(1.12, (r + g + b) / 520); d[i] = rgb(176 * l, 132 * l, 106 * l); }
    for (let y = 26; y < 100; y++) for (let x = 40; x < w; x++) {
      const i = y * w + x; if (!arm[i]) continue; const c = sp.data[i], l = ((c & 255) * 0.3 + (c >>> 8 & 255) * 0.5 + (c >>> 16 & 255) * 0.2) / 255, X = x + 0.5, Y = y + 0.5;
      const up = segD(X, Y, J.shL, J.elbowL), fo = segD(X, Y, J.elbowL, [54.5, 76]), ha = segD(X, Y, [54.5, 76], [55, 94]), upper = up[0] < fo[0];
      if (sleeve) {   // felt: dull, grey-brown, its own nap, a seam down the outside and the lacing at the shoulder
        const side = clamp(1 - Math.abs((upper ? up[2] : fo[0] < ha[0] ? fo[2] : ha[2])) / 5.5, 0, 1), k = 0.62 + 0.42 * side + 0.16 * (hash(x, y, 3) - 0.5) + 0.12 * (l - 0.5); let v = [84 * k, 78 * k, 70 * k];
        if (Y > 31 && Y < 45) { const q = (Y - 31) % 4; if (Math.abs(up[2] + (q < 2 ? q - 1 : 3 - q) * 1.3) < 0.75) v = [150, 132, 102]; } if (Y > 45 && Y < 47) v = [52, 46, 40]; if (Math.abs(Y - 75.5) < 1) v = v.map((z) => z * 0.72);
        d[i] = rgb(v[0], v[1], v[2]); continue;
      }
      let q = clamp((l - 0.24) / 0.66 + (arm[i] === 2 ? -0.3 : 0), 0, 1), v = [mix(62, 204, q), mix(98, 224, q), mix(114, 230, q)];
      // the long shadows of the bones in it
      const bone = upper ? Math.abs(up[2]) < 1.15 && up[1] > 0.22 && up[1] < 0.97 : fo[0] <= ha[0] ? Math.min(Math.abs(fo[2] - 1.7), Math.abs(fo[2] + 1.7)) < 0.75 && fo[1] > 0.06 : Math.abs(((X - 49.6) % 2.7) - 1.35) < 0.75 && Y % 3.6 > 0.8;
      if (bone) v = [v[0] * 0.66, v[1] * 0.68, v[2] * 0.76];
      // and the frost-line at the shoulder, ragged: skin, then milk, then clear
      const f = Y - 31 + 3.4 * (hash(x, y >> 1, 7) - 0.5) + (X - 47) * 0.35; if (f < 3) { const k = 0.7 + 0.5 * l; v = [186 * k, 146 * k, 122 * k]; } else if (f < 9.5) { const u = S1(f, 3, 9.5), k = 0.86 + 0.24 * l; v = [mix(222, v[0], u) * k, mix(224, v[1], u) * k, mix(222, v[2], u) * k]; }
      d[i] = rgb(v[0], v[1], v[2]);
    }
    const out = Object.assign({}, sp, { data: d, arm }); delete out.img; made.set(key, { of: sp.data, sp: out }); return out;
  }

  // ---------------------------------------------------------------- his sheet. The coat is a coat: open before him, two skirts and a back, and his legs walk inside it
  const HUM = ['carry', 'fist', 'fistR', 'hx', 'hy', 'hz', 'gx', 'gy', 'gz', 'coatF', 'coatB', 'string', 'bit', 'dash', 'short'], W0 = 60, H0 = 160, CX = 29;
  const at = (T, y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; return mix(T[i][1], T[i + 1][1], clamp((y - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
  // where the coat's front edges run, how deep he is and how deep the coat hangs, by the painting's rows
  const IN_R = [[60, 21.5], [66, 21], [80, 18.8], [95, 17], [110, 15.2], [130, 13.8]], IN_L = [[60, 37.4], [72, 38.6], [80, 39.6], [95, 40.9], [110, 41.6], [130, 42.2]];
  const DEEP = [[22, 7], [28, 9.5], [38, 11.5], [50, 10.4], [62, 9.4], [70, 9.8], [88, 9.4]], COAT = [[62, 10.6], [70, 11.2], [90, 13], [128, 15.5]], WIDE = [[62, 16], [74, 18.4], [90, 21], [110, 24], [128, 27]];
  const PAGE = ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]];
  function cut(m, sleeve) {
    const { W, H, K, owner, data, al, thick, parts } = m, N0 = m.W0, id = (n) => parts.findIndex((P) => P.name === n), arm = paint(sleeve).arm, [REAR, BACK, SPARE, FLANK] = parts.filter((P) => /^over-page/.test(P.name)).map((P) => P.off);
    for (const off of [REAR, BACK, SPARE, FLANK]) for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x + off; owner[i] = -1; al[i] = 0; data[i] = 0; }
    const add = (name, bone, off, cap, o) => { parts.push({ name, bone, segs: [], o: Object.assign({ back: 'mirror' }, o), off, cap: cap * K }); return parts.length - 1; };
    const p = { head: id('head'), torso: id('torso'), hips: id('skirt'), uR: id('armUR'), fR: id('armFR'), uL: id('armUL'), fL: id('armFL'), sR: id('shinR'), sL: id('shinL') };
    p.tR = add('thighR', 'thighR', 0, 7); p.tL = add('thighL', 'thighL', 0, 7); p.cR = add('coatR', 'coatR', 0, 16); p.cL = add('coatL', 'coatL', 0, 16); p.hL = add('handL', 'handL', 0, 5); p.cB = add('coatB', 'coatB', BACK, 2, { ghost: true }); p.fist = add('fistL', 'fistL', SPARE, 4.5, { ghost: true }); p.fistR = add('fistR', 'fistR', SPARE, 5, { ghost: true }); p.hR = add('handR', 'handR', 0, 4);
    p.str = add('string', 'string', SPARE, 1.2, { ghost: true }); p.nub = add('nub', 'nub', SPARE, 1.5, { ghost: true }); p.turf = add('turf', 'turf', SPARE, 4, { ghost: true });
    // ---- each pixel to its own part
    for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) {
      const i = y * W + x; if (!al[i]) continue; const X = (x + 0.5) / K, Y = (y + 0.5) / K, px = Math.min(59, X | 0), py = Math.min(159, Y | 0), c = data[i]; let q;
      if (X > 42 && arm[py * 60 + px]) q = Y < 57 - (X - 51.5) * 0.15 ? p.uL : Y < 77.5 ? p.fL : p.hL;
      else if (Y < 18 || (Y < 21.4 && X > 23.6 && X < 34.4)) q = p.head;
      else if (X < 12.6 && Y > 41 && Y < 73 || (Y > 28 && Y <= 41 && X < 13.4) || (Y >= 73 && Y < 97 && X < 10.2 - Math.max(0, Y - 82) * 0.16)) q = Y < 52 + (9 - X) * 0.2 ? p.uR : Y < 74.5 ? p.fR : p.hR;
      else if (Y < 66) q = p.torso;
      else if (Y < 131 && X < at(IN_R, Y)) q = p.cR; else if (Y < 131 && X > at(IN_L, Y)) q = p.cL;
      else if (Y < (X < 29 ? 85.6 : 88.6 - (X - 30) * 0.45)) q = p.hips;
      else { const a = at([[86, 27.8], [100, 26.4], [110, 25.2], [120, 24.8], [128, 24]], Y), b = at([[86, 29.6], [100, 32], [112, 33.2], [128, 33.4]], Y); q = Y > 126 ? (X < 29 ? p.sR : p.sL) : X < a ? (Y < 113 ? p.tR : p.sR) : X > b ? (Y < 113 ? p.tL : p.sL) : -1; }
      owner[i] = q; if (q < 0) al[i] = 0;
    }
    // ---- how deep each is: round to its own edges
    const rows = (q, f, off) => { for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < N0; x++) if (owner[y * W + x + (off || 0)] === q) { if (a < 0) a = x; b = x; } if (a < 0) continue; for (let x = a; x <= b; x++) { const i = y * W + x + (off || 0); if (owner[i] === q) thick[i] = Math.max(0.9, f((x + 0.5) / K, (y + 0.5) / K, a / K, (b + 1) / K) * K); } } };
    const oval = (d) => (X, Y, a, b) => { const u = (X - (a + b) / 2) / ((b - a) / 2 + 0.4); return (typeof d === 'function' ? d(Y) : d) * Math.sqrt(Math.max(0.03, 1 - u * u)); };
    rows(p.torso, (X, Y, a, b) => at(DEEP, Y) * Math.sqrt(Math.max(0.05, 1 - ((X - CX) / Math.max(12, (b - a) / 2 + 0.6)) ** 2))); rows(p.hips, (X, Y) => at(DEEP, Y) * Math.sqrt(Math.max(0.1, 1 - ((X - CX) / 13.5) ** 2)));
    for (const q of [p.cR, p.cL]) rows(q, (X, Y) => at(COAT, Y) * Math.sqrt(Math.max(0.03, 1 - ((X - CX) / (at(WIDE, Y) + 0.6)) ** 2)));
    for (const [q, d] of [[p.uR, 6], [p.fR, 5.2], [p.hR, 3], [p.uL, 5.2], [p.fL, 4.6], [p.hL, 2.6], [p.tR, 6.4], [p.tL, 6.4]]) { parts[q].cap = Math.max(parts[q].cap, d * K); rows(q, oval(d)); }
    for (const q of [p.sR, p.sL]) { parts[q].cap = 14 * K; rows(q, oval((Y) => at([[112, 6.2], [122, 6.6], [140, 5.6], [150, 6.4], [156, 9.5], [160, 10]], Y))); parts[q].o = Object.assign({}, parts[q].o, { y: 0 }); }
    rows(p.head, (X, Y, a, b) => { const u = (X - 28.8) / 9.2, h = 9.6 * Math.sqrt(Math.max(0.04, 1 - u * u)) * (Y < 4 ? 0.72 + 0.07 * Y : Y > 17 ? 0.82 : 1); return h + (Math.abs(X - 29.6) < 1.7 && Y > 10.5 && Y < 15.6 ? 1.7 * (Y - 9.8) / 5.8 : 0) + (Math.abs(X - 29.6) < 3 && Y > 18.2 && Y < 20.6 ? 0.8 : 0); }); parts[p.head].cap = 12 * K; parts[p.head].o = { back: 'mirror', rear: REAR, flank: FLANK, mid: CX * K };
    for (let y = 8 * K; y < 17 * K; y++) for (let x = 20 * K; x < 38 * K; x++) { const i = y * W + x; if (owner[i] === p.head && Math.abs((x + 0.5) / K - 28.9) > 6.9 && (data[i] & 255) > 70) data[i] = rgb(40, 32, 28); }   // (a line of his ear, that ran round the side of him)
    // ---- the side of his head, which nobody painted either: hair to the ear and behind it, the jaw unshaven, the eye under its brow
    for (let y = 0; y < 23 * K; y++) for (let d = -13 * K; d <= 13 * K; d++) {
      const Y = (y + 0.5) / K, D = (d + 0.5) / K, n = 0.92 + 0.16 * hash(d >> 1, y, 8), hair = Y < 6.2 + 0.05 * (D - 9) ** 2 * (D < 9 ? 0.5 : 1) || D < -1.6 - (Y > 15 ? (Y - 15) * 0.2 : 0) || (D < 2.6 && Y < 10.6) || (D < 1 && Y > 14.6 && Y < 19); let v;
      if (hair) { const s = hash(d >> 1, y >> 3, 3); v = [40, 32, 28].map((z) => z * (0.6 + 0.8 * s) * (Y < 6 ? 1.25 : 1)); }
      else { let k = 0.74 + 0.03 * D; if (Y > 15.4) k *= D > 8.2 && Y < 18 ? 0.86 : 0.62; if (Math.abs(Y - 10.2) < 0.7 && D > 5) k *= 0.36; if (Math.abs(Y - 11.9) < 0.7 && D > 6.2 && D < 8.4) k *= 0.3; else if (Y > 10.8 && Y < 13 && D > 5) k *= 0.8; if (Math.abs(Y - 17.6) < 0.55 && D > 6.6) k *= 0.5; if (D < 2.4 && Y > 10.6 && Y < 14.8) k *= D < 1.6 && D > 0 && Y > 11.6 && Y < 14 ? 0.62 : 0.95; else if (D < 3.6 && Y < 15.4) k *= 0.76; v = [178 * k, 134 * k, 108 * k]; }
      data[y * W + CX * K + d + FLANK] = rgb(v[0] * n, v[1] * n, v[2] * n);
    }
    // ---- his back, which nobody painted: his hair, and the coat's own cloth, with a seam down it and a vent below
    const col = (X, Y) => { const c = data[Math.floor(clamp(Y, 0, 159.5) * K) * W + Math.floor(clamp(X, 0, 59.5) * K)]; return [c & 255, c >>> 8 & 255, c >>> 16 & 255]; }, fold = (v, a, b) => { const n = b - a, t = ((v % (2 * n)) + 2 * n) % (2 * n); return a + (t < n ? t : 2 * n - t); };
    for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) {
      const i = y * W + x, X = (x + 0.5) / K, Y = (y + 0.5) / K; let v, k = 1;
      if (Y < 21.4) { v = [38, 30, 26]; const s = hash(x, y >> 4, 3); k = 0.62 + 0.75 * s * (0.6 + 0.4 * hash(x >> 1, y >> 3, 5)) + (Y < 7 ? 0.3 * (1 - Math.abs(X - 27) / 9) : 0); }
      else { v = col(fold(X + 14 + 0.6 * sin(Y * 0.2), 42.4, 46.6), fold(Y * 0.9 + 20, 74, 118)); { const g = 0.72 + 0.34 * hash(x >> 1, (y + 7 * (x >> 1)) >> 5, 21) + 0.2 * hash(x, y >> 1, 22) + 0.12 * hash(x >> 2, y >> 5, 23); v = [45, 40, 36].map((z, n) => mix(z * g, v[n], 0.24)); } k = 1.02 + 0.1 * sin(X * 0.62 + 1) * S1(Y, 58, 80); if (Math.abs(X - 29) < 0.6 && Y > 30) k *= 0.62; if (Y > 92 && Math.abs(X - 29 - 0.3 * sin(Y * 0.3)) < 0.55 + (Y - 92) * 0.03) k *= 0.45;
        if (Y < 30) { const d = Y - 21.5 - Math.abs(X - 29) * 0.42; k *= d < 3.6 ? 1.18 : d < 4.6 ? 0.55 : 1; } if (Math.abs(Y - 63.4) < 0.7) k *= 0.6; }
      data[i + REAR] = rgb(v[0] * k, v[1] * k, v[2] * k);
    }
    for (const [q, d] of [[p.torso, 11.8], [p.hips, 10.2], [p.cR, 14], [p.cL, 14]]) { parts[q].o = Object.assign({}, parts[q].o, { back: 'mirror', rear: REAR }); parts[q].cap = d * K; } parts[p.cB].o.rear = REAR;
    // the coat behind his legs: the lining before, dark, and the back of it behind
    for (let y = 65 * K; y < 129 * K; y++) { const Y = (y + 0.5) / K; for (let x = 0; x < N0; x++) { const X = (x + 0.5) / K, w = at(WIDE, Y) - 1.2, i = y * W + x + BACK; if (Math.abs(X - CX) > w || Y > 126.5 + 2 * hash(x >> 2, 1, 9) - 0.0016 * (X - CX) ** 2) continue; const k = (0.8 + 0.35 * hash(x >> 1, y >> 4, 2)) * (1 - 0.3 * S1(Math.abs(X - CX), 4, 14)); owner[i] = p.cB; al[i] = 1; data[i] = Math.abs(X - CX) > w - 1.4 ? data[i - BACK + REAR] : rgb(27 * k, 23 * k, 21 * k); thick[i] = 1.6 * K; } }
    // (the cut edge of each skirt is one colour down its length: seen from the side, it was striped)
    for (const [q, dir] of [[p.cR, -1], [p.cL, 1]]) for (let y = 60 * K; y < H; y++) for (let n = 0, x = dir < 0 ? N0 - 1 : 0; x >= 0 && x < N0; x += dir) { const i = y * W + x; if (owner[i] !== q) { if (n) break; continue; } const k = 0.9 + 0.25 * hash(q, y >> 4, 6); data[i] = rgb(44 * k, 37 * k, 31 * k); if (++n >= 2) break; }
    // ---- his fist: the glass hand closed; the right one too
    const knob = (q, cx, cy, rx, ry2, d, pal) => { for (let y = Math.floor((cy - ry2) * K); y <= (cy + ry2) * K; y++) for (let x = Math.floor((cx - rx) * K); x <= (cx + rx) * K; x++) { const X = (x + 0.5) / K, Y = (y + 0.5) / K, u = (X - cx) / rx, v = (Y - cy) / ry2, r = Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6); if (r > 1 || x < 0 || x >= N0) continue; const i = y * W + x + SPARE; owner[i] = q; al[i] = 1; thick[i] = Math.max(1, d * Math.sqrt(Math.max(0.06, 1 - r)) * K);
      const knuck = Math.abs((((v + 1) * 2) % 1) - 0.5) > 0.4 && u > -0.5 ? 0.7 : 1, l = clamp((0.62 - 0.3 * u - 0.32 * v + 0.2 * (hash(x, y, 4) - 0.5)) * knuck, 0.12, 1); data[i] = pal(l); } };
    knob(p.fist, 12, 20, 4.3, 5.2, 4.3, sleeve ? (l) => rgb(40 + 62 * l, 37 + 57 * l, 33 + 51 * l) : (l) => rgb(mix(62, 204, l), mix(98, 224, l), mix(114, 230, l))); knob(p.fistR, 28, 20, 4, 4.6, 4, (l) => rgb(66 + 130 * l, 44 + 98 * l, 34 + 80 * l));
    // the string, with its knots; the nub of charcoal; a turf
    for (let y = 0; y < 34 * K; y++) for (let x = 0; x < 3 * K; x++) { const Y = y / K, X = (x + 0.5) / K - 1.5, knot = Y % 6.5 > 4.9 && Y < 32, i = (y + 40 * K) * W + x + 40 * K + SPARE; if (Math.abs(X) > (knot ? 1.3 : 0.55)) continue; owner[i] = p.str; al[i] = 1; thick[i] = knot ? 2 : 1.2; const k = 0.8 + 0.4 * hash(x, y, 1); data[i] = rgb(176 * k, 158 * k, 120 * k); }
    for (let y = 0; y < 5 * K; y++) for (let x = 0; x < 2 * K; x++) { const i = (y + 40 * K) * W + x + 50 * K + SPARE; owner[i] = p.nub; al[i] = 1; thick[i] = 2; data[i] = rgb(24, 22, 22); }
    for (let y = 0; y < 9 * K; y++) for (let x = 0; x < 15 * K; x++) { const Y = y / K, X = x / K; if (Math.abs(X - 7.5) > 7 - (hash(y >> 1, 3, 3)) * 1.4 || Y < 0.8 * hash(x >> 1, 4, 4)) continue; const i = (y + 60 * K) * W + x + 4 * K + SPARE, k = 0.7 + 0.6 * hash(x, y, 6), g = Y < 3; owner[i] = p.turf; al[i] = 1; thick[i] = 5 * K; data[i] = g ? rgb(70 * k, 86 * k, 40 * k) : rgb(58 * k, 42 * k, 28 * k); }
    // the hidden legs, in his breeches' own cloth
    parts.forEach((P, n) => { if (!/^ghost-(thigh|shin)/.test(P.name)) return; const right = /R\d/.test(P.name), th = /thigh/.test(P.name); for (let y = 0; y < H; y++) for (let x = 0; x < N0; x++) { const i = y * W + x + P.off; if (owner[i] !== n) continue; const v = col(clamp((x + 0.5) / K, right ? 18.5 : 33, right ? 25.5 : 39.5), th ? fold((y + 0.5) / K, 90, 108) : clamp((y + 0.5) / K, 108, 150)); data[i] = rgb(v[0], v[1], v[2]); } P.o = { back: 'mirror', ghost: true }; });
    parts.forEach((P) => { if (/^ghost-(torso|pelvis)/.test(P.name)) P.o = { back: 'mirror', ghost: true, rear: REAR }; });
  }
  // the coat's skirts go with his thighs, half as far; what is behind him hangs, or is pushed by the leg that is back. A pose may say how it lies (coatF, coatB: radians)
  function bones(T, P, c) {
    const { K, add, sub, mv, mm, rx, fromTo } = c, V = (x, y) => [(x - CX) * K, 0, (H0 - y) * K], place = (t, j) => add(t.c, mv(t.R, sub(j, t.j0))), pel = T.pelvis; if (!pel) return;
    const swing = (b) => { const v = mv(T[b].R, [0, 0, -1]); return Math.atan2(v[1], -v[2]); }, sR = swing('thighR'), sL = swing('thighL'), hang = (a) => (a > 0 ? 0.62 * a : 0.3 * a), lay = (n, x, a) => { const j = V(x, 65); T[n] = { R: mm(pel.R, rx(a)), c: place(pel, j), j0: j }; };
    lay('coatR', 19, (P.coatF || 0) + (P.coatF ? 0 : hang(sR))); lay('coatL', 39, (P.coatF || 0) + (P.coatF ? 0 : hang(sL))); lay('coatB', CX, (P.coatB || 0) + (P.coatB ? 0 : Math.min(sR, sL, 0) * 0.75 + 0.1 * Math.max(sR, sL)));
    // his hands: open or closed, and turned at the wrist (hx, hy, hz: the way the fingers of the glass one go; gx, gy, gz the other's)
    const hand = (f, w, open, shut, closed, b, at0) => { const t = T[f]; if (!t) return; const h = place(t, V(...w)), R = b ? mm(fromTo(mv(t.R, [0, 0, -1]), b), t.R) : t.R; if (closed > 0.5) T[shut] = { R, c: h, j0: V(...at0) }; else T[open] = { R, c: h, j0: V(...w) }; };
    hand('armFL', [54.6, 77], 'handL', 'fistL', P.fist || 0, P.hx || P.hy || P.hz ? [P.hx, P.hy, P.hz] : null, [12, 16]); hand('armFR', [6.2, 75], 'handR', 'fistR', P.fistR || 0, P.gx || P.gy || P.gz ? [P.gx, P.gy, P.gz] : null, [28, 16.6]);
    const h = T.handR || T.fistR; if (h) { const tip = add(h.c, mv(h.R, [0, 0, -9 * K])); if (P.string > 0.5) T.string = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], c: tip, j0: V(41.5, 40) }; if (Math.round(P.bit || 0) === 1) T.nub = { R: h.R, c: tip, j0: V(51, 41) }; if (Math.round(P.bit || 0) === 2) T.turf = { R: pel.R, c: tip, j0: V(11.5, 62) }; }
  }
  function sheet(key, sleeve) {
    return { key, sprite: 'kaelen', w: 60, cx: 29, hair: 8, J, grip: [6, 80, 6, 100], stride: 0.3, step: 1, paint: () => paint(sleeve), num: HUM, hipZ: 81,
      parts: MOVES221.robe(J, { cx: 29, head: [[29, 5, 29, 16, 10]], headMax: 21, hem: 127, hemMax: 128, cap: 12, bodyR: 14, skirtR: 24, foreR: [[9, 52, 6, 84, 6]], foreL: [[51.5, 57, 55, 92, 6.5]] }), ghosts: [['thighR', 22.5, 77, 21.5, 112, 6.2], ['thighL', 36, 77, 37.6, 112, 6.2], ['shinR', 21.5, 112, 19.5, 128, 5.8], ['shinL', 37.6, 112, 39.5, 128, 5.8], ['torso', 14.5, 33, 14.5, 46, 5], ['torso', 15.4, 44, 15, 66, 4.6], ['pelvis', 29, 62, 29, 70, 8]],
      over: [PAGE, PAGE, PAGE, PAGE], barrel: {}, rig: { emit: sleeve ? null : (r, g, b) => b > r + 16 && g > r + 10 && b > 70, bones, bend: { coatB: (y) => -0.62 * at(COAT, y) } }, cut: (m) => cut(m, sleeve),
      guard: (F) => ({ wpn: F.HOLD(F.R0, F.D0, 0, F.PR), armL: F.LEFT(F.L0, F.PL) }), walk: () => ({}), moves: moves,
    };
  }

  // ---------------------------------------------------------------- his moves
  // How far through each blow it is seen to land (0 to 1): give the act its length so that the harm comes there
  const MARKS = { through: 5 / 14, above: 7 / 16, back: 5 / 14, knee: 7 / 16, strike: 5 / 16, drink: 5 / 17 };
  function moves(F) {
    const { S, HOLD, LEFT, B } = F, shZ = B.hipZ + B.torso - 3, O = (...o) => S(Object.assign({}, ...o));
    // a hand hung or swung from the shoulder: a forward, e the elbow's bend, b out to the side
    F.hang = (k, a, e, b) => { const s = k === 'R' ? -1 : 1, L = k === 'R' ? F.LR : F.LL, x0 = s * B.shW, el = [x0 + s * sin(b) * L[0], sin(a) * cos(b) * L[0], shZ - cos(a) * cos(b) * L[0]], ha = [el[0] + s * sin(b * 0.7) * L[1], el[1] + sin(a + e) * L[1], el[2] - cos(a + e) * L[1]], m = [(x0 + ha[0]) / 2, ha[1] / 2, (shZ + ha[2]) / 2]; return { to: ha, pole: N3([el[0] - m[0] + s * 0.35, el[1] - m[1] - 1.4, el[2] - m[2] - 0.2]) }; };
    const DOWN = F.D0, R = (a, e, b) => { const h = F.hang('R', a, e, b == null ? 0.14 : b); return { wpn: HOLD(h.to, DOWN, 0, h.pole) }; }, L = (a, e, b) => { const h = F.hang('L', a, e, b == null ? 0.12 : b); return { armL: LEFT(h.to, h.pole) }; };
    // a hand put somewhere: x to his left, y before him, z from the ground as he stands
    const RT = (x, y, z, pole) => ({ wpn: HOLD([x, y, z], DOWN, 0, N3(pole || [-0.6, -0.5, -0.6])) }), LT = (x, y, z, pole) => ({ armL: LEFT([x, y, z], pole || [0.7, -0.45, -0.55]) }), legs = (aL, kL, aR, kR, fL, fR) => ({ legL: { a: aL, k: kL, f: fL || 0 }, legR: { a: aR, k: kR, f: fR || 0 } });
    // the glass hand against his chest (l.620): the forearm across him and a little up, the palm to his breastbone, the elbow in
    const CARRY = Object.assign(LT(3.5, 14, shZ - 14, [0.8, -0.1, -0.6]), { carry: 1, hx: -0.86, hy: -0.12, hz: 0.5 });
    const loop = (n, period, f, x) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, S(f(i / n, sin(i / n * PI2), cos(i / n * PI2)))]); return Object.assign({ n, loop: true, lin: true, period, keys }, x || {}); };
    const gait = (n, period, f, x) => { const keys = []; for (let i = 0; i <= n; i++) { const u = i / n; keys.push([u, Object.assign({ base: 'walk', bph: u, quiet: 1 }, f(u, sin(u * PI2)))]); } return Object.assign({ n, loop: true, lin: true, period, keys }, x || {}); };
    const pose = F.pose, STAND = Object.assign({ lean: 0.045, headPitch: 0.1, sway: -1.2 }, legs(0.1, 0.14, -0.03, 0.03)), REST = Object.assign({}, STAND, CARRY, R(0.04, 0.22)), FIST = { fist: 1, hx: 0, hy: 0, hz: 0 };
    // ---- his three blows. No guard, no feint, nothing drawn back further than a man draws a mallet; his other arm does nothing useful. "His face was
    // perfectly blank." (l.1602)
    const W1 = Object.assign({}, FIST, LT(20, -3, shZ - 36, [0.25, -1, 0.15]), R(0.35, 0.5), { twC: -0.55, twP: -0.15, lean: 0.06, headPitch: 0.12, headYaw: 0.35 }, legs(0.05, 0.2, 0.18, 0.25));
    const IN1 = Object.assign({}, FIST, LT(-1, 88, shZ - 26, [0.7, -0.4, -0.5]), R(-0.4, 0.5, 0.25), { twC: 0.75, twP: 0.25, lean: 0.34, fwd: 9, headPitch: 0.06, headYaw: -0.4 }, legs(0.72, 0.62, -0.5, 0.12, 0, -0.25));
    const W2 = Object.assign({}, FIST, LT(19, -4, shZ + 42, [0.8, -0.6, 0.2]), R(0.3, 0.6, 0.3), { twC: -0.35, lean: -0.1, headPitch: 0.05, headYaw: 0.15 }, legs(0.12, 0.15, -0.22, 0.12));
    const MID2 = Object.assign({}, FIST, LT(12, 50, shZ + 24, [0.8, -0.2, 0.3]), R(0, 0.5, 0.3), { twC: 0.05, lean: 0.14, fwd: 4, headPitch: 0.1 }, legs(0.42, 0.4, -0.35, 0.12));
    const IN2 = Object.assign({}, FIST, LT(-3, 78, shZ - 52, [0.8, -0.3, 0.1]), R(-0.5, 0.4, 0.3), { twC: 0.4, lean: 0.62, fwd: 8, headPitch: 0.1 }, legs(0.62, 0.8, -0.4, 0.25, 0, -0.2));
    const W3 = Object.assign({}, FIST, LT(-24, 20, shZ - 8, [0.5, 0.5, -0.6]), R(0.1, 0.4, 0.25), { twC: 0.75, twP: 0.2, lean: 0.12, headPitch: 0.1, headYaw: -0.35 }, legs(0.2, 0.25, -0.15, 0.2));
    const IN3 = Object.assign({}, FIST, LT(40, 47, shZ - 16, [0.5, -0.6, -0.6]), R(0.35, 0.6, 0.35), { twC: -0.45, twP: -0.1, lean: 0.16, fwd: 5, headPitch: 0.1, headYaw: 0.1 }, legs(0.4, 0.4, -0.3, 0.12)), OUT3 = Object.assign({}, IN3, LT(56, 4, shZ - 22, [0.1, -0.9, -0.4]), { twC: -0.8, lean: 0.1 });
    // "Kaelen went under it and hit the thing in the knee-joint with his glass fist." (l.3290)
    const UNDER = Object.assign({}, FIST, LT(30, 6, shZ - 40, [0.6, -0.7, 0]), RT(-24, 30, shZ - 48), { twC: -0.5, lean: 0.75, fwd: 4, headPitch: -0.35 }, legs(1.15, 1.75, 0.35, 1.35, 0, 0.1)), KNEE = Object.assign({}, UNDER, LT(-6, 96, shZ - 48, [0.8, -0.2, 0.1]), { twC: 0.6, lean: 0.85, fwd: 8 });
    // the hand laid flat, "the way you lay a hand on a struck bell to stop it ringing" (l.1891), and the arm pulls (l.3304)
    const FLAT = Object.assign({}, LT(4, 66, shZ - 6, [0.8, -0.3, -0.5]), R(0.05, 0.3), { hx: -0.1, hy: 0.15, hz: 1, twC: 0.35, lean: 0.12, fwd: 4, headPitch: 0.24, headYaw: -0.1 }, legs(0.4, 0.35, -0.3, 0.1, 0, -0.1)), DRAWN = Object.assign({}, FLAT, { lean: 0.2, fwd: 2, headPitch: 0.5, twC: 0.2 }, LT(4, 58, shZ - 11, [0.8, -0.3, -0.5]));
    // "at a dead run with his left arm bare and blazing and his ribs grinding and he hit it with everything he had left" (l.6388)
    const HIT = Object.assign({}, FIST, LT(-3, 106, shZ - 22, [0.7, -0.3, -0.5]), R(-0.7, 0.7, 0.25), { twC: 0.95, twP: 0.35, lean: 0.52, fwd: 14, headPitch: -0.12, headYaw: -0.35 }, legs(0.95, 0.75, -0.75, 0.25, 0, -0.4)), COCK = Object.assign({}, FIST, LT(24, -8, shZ - 26, [0.25, -1, 0.3]), R(0.7, 0.9), { twC: -0.8, twP: -0.2, lean: 0.36, fwd: 6, headPitch: -0.16, headYaw: 0.4 }, legs(-0.4, 0.5, 0.8, 0.7));
    // folded over the ribs that went (l.4451): the glass hand let hang, the right hand hard to his side
    const RIBS = Object.assign({}, L(0.35, 0.2, 0.15), RT(6, 20, shZ - 38, [-0.8, 0.2, -0.5]), { gx: 0.9, gy: -0.3, gz: -0.1, lean: 0.55, sway: 2.5, headPitch: 0.5, twC: 0.15, fist: 0 }, legs(0.35, 0.55, -0.05, 0.4));
    // "his right hand over the seam at his shoulder, as though he could hold it shut" (l.5332)
    const SEAM = Object.assign({}, CARRY, LT(4, 14, shZ - 24, [0.8, 0, -0.6]), RT(9, 18, shZ - 5, [-0.5, 0.5, -0.7]), { gx: 0.75, gy: -0.45, gz: 0.5, lean: 0.22, sway: 1.6, headPitch: 0.42, headYaw: -0.12, twC: 0.1 }, legs(0.12, 0.26, -0.04, 0.14));
    // "his left arm hanging bare at his side, blazing and ringing ... looking down at the arm as though it belonged to someone else" (l.1654)
    const HUNG = Object.assign({}, L(0.06, 0.08, 0.2), R(0.02, 0.2), { lean: 0.05, sway: 1, headPitch: 0.42, headYaw: -0.5, twC: -0.06 }, legs(0.02, 0.05, 0.08, 0.12)), AWAY = Object.assign({}, HUNG, { headPitch: 0.16, headYaw: 0.42, sway: -0.5 });
    // before her: "the way he stood between the Cantor and the rest of the world without seeming to know he was doing it" (l.1685)
    const ACROSS = Object.assign({}, FIST, LT(4, 27, shZ - 14, [0.9, 0, -0.4]), RT(-34, -14, shZ - 34, [-0.4, -0.8, -0.3]), { lean: 0.1, twC: 0.3, headPitch: 0.08, headYaw: -0.1, sway: 2 }, legs(0.36, 0.32, -0.32, 0.12));
    // ---- low: sat with his back to something, "his glass arm across his knees" (js/data.js, kaelen_dw); "sitting against a tree with his coat off and his shirt open,
    // doing something to his own chest with a piece of string" (l.5974)
    const SAT = Object.assign({}, LT(-6, 45, 78, [0.9, 0.1, -0.3]), RT(-17, 40, 82, [-0.8, -0.2, -0.4]), { hx: -0.8, hy: 0.3, hz: -0.5, lean: -0.1, headPitch: 0.3, headYaw: 0.12, sink: 4, coatF: -0.12, coatB: -0.1 }, { legL: { a: 2.36, k: 2.36, f: 0, b: 0.16 }, legR: { a: 2.12, k: 1.72, f: 0, b: 0.14 } });
    const DOWNTO = Object.assign({}, CARRY, R(-0.5, 0.2, 0.3), { lean: 0.5, headPitch: 0.2, fwd: -8 }, legs(1.05, 1.7, 0.9, 1.6));
    // on his knees: "He knelt on the boards" (l.3094); one knee: "He went down on one knee in the water with a dead arm" (l.4467)
    // "Kaelen knelt down and put his hand into the mat of roots" (l.4052): sat back on his heels, bent over, the right hand on the ground and the glass one held to him
    const KNEELS = Object.assign({}, CARRY, RT(-11, 52, 57, [-0.8, -0.4, 0.2]), { lean: 0.98, headPitch: 0.02, headYaw: 0.1, twC: -0.12, gx: 0.1, gy: 0.75, gz: -0.6, coatF: 0.06, coatB: 0.1 }, legs(1.02, 2.5, 0.9, 2.38, 0.9, 0.9)), ONE = legs(1.42, 1.5, -0.04, 1.5, 0, 0.9);
    // "knelt down on the boards in front of her stool and picked up the needle" (l.3074); and at the plate, "with the drum's warm brass against his shoulder" (l.3216): upright on his knees, both hands before him at the height of a sitting woman's throat
    const NEEDLE = Object.assign({}, LT(9, 40, shZ - 3, [0.8, -0.4, -0.4]), RT(-5, 38, shZ - 6, [-0.8, -0.4, -0.4]), { fistR: 1, hx: -0.3, hy: 0.6, hz: 0.7, lean: 0.14, headPitch: 0.16, headYaw: 0.05, coatF: 0.06, coatB: 0.1 }, legs(0.12, 1.66, 0.04, 1.6, 0.9, 0.9));
    const TURF = (x, y, z, o) => Object.assign({}, KNEELS, RT(x, y, z, [-0.8, -0.4, 0.2]), { bit: 2, twC: -0.2 }, o || {});
    const BAR = Object.assign({}, LT(37, 56, shZ - 48, [0.5, -0.5, 0.6]), RT(17, 18, shZ - 14, [-0.4, 0.4, -0.8]), { hx: 0.25, hy: 0.6, hz: -0.76, twC: 0.12, lean: 0.36, sway: 3, headPitch: 0.42, headYaw: -0.3, coatF: 0.1, coatB: 0.05 }, ONE);
    const FALL = Object.assign({}, LT(14, 30, 52, [0.7, -0.2, 0.6]), RT(-22, 34, 58), { lean: 1.05, headPitch: 0.4, sway: 6, sink: 8, coatF: 0.1, coatB: 0.12, twC: 0.3 }, legs(0.55, 1.95, 0.2, 1.75, 0.9, 0.9)), OVER = Object.assign({}, FALL, LT(6, 34, 36, [0.7, 0, 0.6]), RT(-18, 40, 34), { lean: 1.5, sway: 12, sink: 32, headPitch: 0.55, headYaw: 0.3 });
    const WRITE = (x, z, y) => Object.assign({}, REST, CARRY, RT(-20 + x, 31 + (y || 0), shZ + 26 + z, [-0.9, -0.2, -0.4]), { bit: 1, fistR: 1, headPitch: -0.26, headYaw: 0.1, lean: 0.03, twC: -0.2 }, legs(0.12, 0.08, -0.1, 0.05));
    // ---- what the scenes ask for by name (js/scenes229.js). On a stool: "The man sat." (l.1414): his forearms along his thighs, the glass one too
    const SEAT = Object.assign({}, LT(13, 35, 89, [0.8, -0.5, 0]), RT(-12, 34, 89, [-0.8, -0.5, 0]), { hx: -0.25, hy: 0.95, hz: -0.15, gx: 0.25, gy: 0.95, gz: -0.15, lean: 0.24, headPitch: 0.04, coatF: 0.03, coatB: 0.04 }, { legL: { a: 1.5, k: 1.5, f: 0, b: 0.13 }, legR: { a: 1.46, k: 1.4, f: 0, b: 0.13 } });
    // "she got up on the mounting-block by the gatepost with Kaelen holding her by the belt so she could be seen" (l.3652): his right fist up at the small of her back, and his weight against hers
    const BELT = Object.assign({}, L(0.08, 0.12, 0.2), RT(-5, 47, shZ - 2, [-0.8, -0.3, -0.5]), { fistR: 1, lean: -0.1, fwd: -3, headPitch: -0.2, headYaw: 0.06, twC: -0.28, sway: -1 }, { legL: { a: 0.3, k: 0.22, f: 0, b: 0.16 }, legR: { a: -0.26, k: 0.1, f: 0, b: 0.16 } });
    // at the corner of the well-house, "not moving, his right hand flat on the stone" (js/church55.js, its own words)
    const WALL = Object.assign({}, CARRY, RT(-49, 10, shZ - 43, [-0.3, -0.9, -0.2]), { gx: -0.12, gy: 0.72, gz: 0.68, lean: 0.07, sway: -4, headPitch: 0.3, headYaw: 0.08, twC: 0.04 }, legs(0.12, 0.16, -0.05, 0.03));
    // "The glass man tore the felt sleeve off his left arm with his teeth." (l.1596): the head down to the lacing, and the arm wrenched out of it
    const BITE = Object.assign({}, FIST, LT(9, 25, shZ - 23, [0.9, 0.2, 0.1]), R(0.1, 0.5), { lean: 0.16, headPitch: 0.42, headYaw: -0.95, twC: 0.42, sway: 1 }, legs(0.16, 0.3, -0.12, 0.2)), RIP = Object.assign({}, FIST, LT(39, 26, shZ - 45, [0.5, -0.8, 0]), R(-0.35, 0.4, 0.3), { lean: 0.1, headPitch: -0.02, headYaw: 0.12, twC: -0.35, sway: -2 }, legs(0.24, 0.2, -0.24, 0.1));
    // "she put her hand in his — the glass one, the left, the cold one with the ringing in it ... and stood beside him looking east" (l.6612)
    const HAND = Object.assign({}, L(0.05, 0.06, 0.24), R(0.03, 0.18), { lean: 0.02, headPitch: 0.02, sway: 0.5 }, legs(0.05, 0.05, -0.02, 0.03));
    // "Kaelen's good hand went up to the side of his own head, and stopped." (Book One, l.3884: his father's hair blown up, and the leaves beneath it)
    const TEMPLE = Object.assign({}, CARRY, RT(-15, 7, shZ + 19, [-0.9, 0.1, -0.5]), { gx: 0.75, gy: 0.05, gz: 0.65, lean: 0.12, headPitch: 0.34, headYaw: -0.06, sway: 0.4 }, legs(0.12, 0.14, -0.05, 0.05));
    const ONEKNEE = Object.assign({}, L(0.25, 0.3, 0.2), RT(-20, 30, 74), { lean: 0.3, headPitch: 0.5, coatF: 0.1, coatB: 0.05 }, ONE);
    return {
      // he does not stand like a soldier: the weight on one leg, the shoulders a little down, the bright hand held to him
      stand: loop(6, 4.2, (u, a) => Object.assign({}, REST, R(0.04 + 0.02 * a, 0.22), { lean: 0.045 + 0.01 * a, headYaw: 0.06 * a })),
      // "at an engineer's pace, looking at the things an engineer would look at" (l.1753): that arm does not swing, and the other does
      walk: gait(8, 1.15, (u, a) => Object.assign({}, CARRY, R(-0.04 + 0.3 * a, 0.26 + 0.16 * Math.max(0, a), 0.15), { headPitch: 0.12, headYaw: 0.05 * sin(u * PI2 + 1), lean: 0.07 })),
      // from the casing on "something went in his ribs" (l.3296), and stays: the left step a little short, and he holds himself over it
      walkRibs: gait(8, 1.1, (u, a) => Object.assign({}, CARRY, R(-0.02 + 0.2 * a, 0.3, 0.12), { headPitch: 0.15, lean: 0.1, short: 0.75, sway: 1.4 + 0.8 * a, headYaw: 0.04 * a })),
      // and badly hurt: "his right hand over the seam at his shoulder" (l.5332)
      walkSeam: gait(8, 0.95, (u, a) => Object.assign({}, SEAM, { base: 'walk', lean: 0.24, headPitch: 0.4, sway: 1.6 + 1.6 * a, short: 0.55, twC: 0 }, { legL: undefined, legR: undefined })),
      run: gait(8, 1.75, (u, a) => Object.assign({}, FIST, LT(23, 4 - 9 * a, shZ - 36 + 3 * a, [0.25, -1, 0.2]), R(0.02 + 0.62 * a, 0.85 + 0.15 * a, 0.12), { lean: 0.34, headPitch: -0.12, twC: -0.35 + 0.12 * a, headYaw: 0.25, dash: 1, sink: -3.5 * Math.abs(cos(u * PI2)) })),
      talk: loop(8, 2.6, (u, a, b) => Object.assign({}, REST, RT(-14 - 2 * a, 22 + 3 * b, shZ - 26 + 4 * a, [-0.8, -0.4, -0.5]), { headPitch: 0.06 + 0.05 * b, headYaw: 0.08 * a, twC: 0.05 * a })),
      through: pose(15, [[0, S(W1)], [0.14, S(W1)], [MARKS.through, S(IN1)], [0.6, O(IN1, { lean: 0.38, fwd: 11 })], [0.8, O(W1, { twC: -0.1, lean: 0.12, headYaw: 0 })], [1, S(REST)]], { cut: [0.14, 0.44] }),
      above: pose(17, [[0, O(REST, FIST, LT(20, 16, shZ + 4))], [0.2, S(W2)], [0.32, S(MID2)], [MARKS.above, S(IN2)], [0.62, O(IN2, { lean: 0.68 })], [1, S(REST)]], { cut: [0.2, 0.5] }),
      back: pose(15, [[0, O(REST, FIST)], [0.2, S(W3)], [MARKS.back, S(IN3)], [0.52, S(OUT3)], [0.66, S(OUT3)], [1, S(REST)]], { cut: [0.2, 0.52] }),
      knee: pose(17, [[0, O(REST, FIST)], [0.24, S(UNDER)], [MARKS.knee, S(KNEE)], [0.66, O(KNEE, { lean: 0.9 })], [0.84, S(Object.assign({}, DOWNTO, { fwd: 0, lean: 0.4 }))], [1, S(REST)]], { cut: [0.24, 0.5] }),
      drink: pose(18, [[0, S(REST)], [0.14, O(FLAT, LT(6, 40, shZ - 2), { lean: 0.02, fwd: 1 })], [MARKS.drink, S(FLAT)], [0.62, S(DRAWN)], [0.78, S(DRAWN)], [0.88, O(HUNG, { headYaw: -0.3 })], [1, S(REST)]]),
      strike: pose(17, [[0, S(COCK)], [0.12, S(COCK)], [MARKS.strike, S(HIT)], [0.5, O(HIT, { lean: 0.58 })], [0.68, S(RIBS)], [0.86, S(RIBS)], [1, S(REST)]], { cut: [0.12, 0.38] }),
      between: pose(8, [[0, S(REST)], [0.45, O(ACROSS, { sway: 0 }, legs(0.1, 0.5, 0.1, 0.12))], [1, S(ACROSS)]]),
      look: pose(16, [[0, O(REST, L(0.3, 0.6))], [0.16, O(HUNG, { headPitch: 0.2, headYaw: -0.1 })], [0.3, S(HUNG)], [0.68, O(HUNG, { headPitch: 0.46, sway: 1.4 })], [0.84, S(AWAY)], [1, S(REST)]]),
      hurt: pose(9, [[0, O(REST, { lean: -0.05, twC: -0.15, headPitch: -0.05 })], [0.3, S(RIBS)], [0.62, O(RIBS, { lean: 0.48 })], [1, O(SEAM, { lean: 0.14 })]]),
      // "under his breath, the way he always did when something hurt and he thought no one was listening, he hummed" (l.1257)
      hum: loop(8, 3.2, (u, a) => Object.assign({}, SEAM, { lean: 0.22 + 0.025 * a, headPitch: 0.42 + 0.04 * a, sway: 1.6 + 0.4 * a })),
      sit: loop(6, 5, (u, a) => Object.assign({}, SAT, { lean: -0.1 + 0.012 * a, headPitch: 0.3 + 0.03 * a, headYaw: 0.12 + 0.05 * a }), { low: 'sit' }), sitDown: pose(8, [[0, S(REST)], [0.45, S(DOWNTO)], [1, S(SAT)]], { secs: 0.9 }),
      // the collar pulled open, the thumbnail at the mark, the string held up with its knots and looked at (l.5974, 5976, 6462)
      string: pose(20, [[0, S(SAT)], [0.14, O(SAT, RT(9, 13, 116, [-0.7, 0.3, -0.6]), { headPitch: 0.62, headYaw: -0.25 })], [0.36, O(SAT, RT(10, 13, 113, [-0.7, 0.3, -0.6]), { headPitch: 0.66, headYaw: -0.25, string: 1, fistR: 1 })], [0.52, O(SAT, RT(-8, 32, 126, [-0.8, -0.2, -0.5]), { headPitch: 0.08, headYaw: 0.05, string: 1, fistR: 1 })], [0.78, O(SAT, RT(-8, 33, 127, [-0.8, -0.2, -0.5]), { headPitch: 0.12, headYaw: 0.05, string: 1, fistR: 1 })], [0.9, O(SAT, { headPitch: 0.42, headYaw: 0.2 })], [1, S(SAT)]], { low: 'sit' }),
      kneel: loop(4, 5, (u, a) => Object.assign({}, KNEELS, { lean: 0.98 + 0.008 * a, headPitch: 0.02 + 0.03 * a }), { low: 'kneel' }), kneelDown: pose(7, [[0, S(REST)], [0.5, O(DOWNTO, { fwd: 0, lean: 0.24 })], [1, S(KNEELS)]], { secs: 0.7 }),
      needle: loop(6, 3.4, (u, a) => Object.assign({}, NEEDLE, RT(-5 + 1.2 * a, 38, shZ - 6 + 1.5 * a, [-0.8, -0.4, -0.4])), { low: 'kneel' }),
      // "a nub of charcoal ... on the underside of the deck-beam" (l.4162): letters, small, the head back
      write: loop(12, 2.2, (u, a) => Object.assign({}, WRITE(-3 + 9 * u - (u > 0.92 ? 9 * (u - 0.92) / 0.08 : 0), 1.6 * sin(u * PI2 * 4), u > 0.92 ? -2 : 0))),
      // "He knelt and packed turf over two of its vents with his right hand and listened until the breathing slowed." (l.620)
      turf: pose(22, [[0, S(KNEELS)], [0.1, S(TURF(-22, 46, 72))], [0.2, S(TURF(-10, 52, 62))], [0.28, O(TURF(-10, 52, 69), { bit: 0 })], [0.35, O(TURF(-6, 52, 59), { bit: 0 })], [0.42, O(TURF(-14, 52, 69), { bit: 0 })], [0.5, O(TURF(-14, 52, 59), { bit: 0 })], [0.62, O(TURF(-11, 52, 58), { bit: 0, headYaw: 0.8, headPitch: -0.15 })], [0.88, O(TURF(-11, 52, 58), { bit: 0, headYaw: 0.85, headPitch: -0.1, lean: 1 })], [1, S(KNEELS)]], { low: 'kneel' }),
      seat: loop(6, 5.2, (u, a) => Object.assign({}, SEAT, { lean: 0.24 + 0.012 * a, headYaw: 0.04 * a }), { low: 'seat' }), seatDown: pose(6, [[0, S(REST)], [0.5, O(REST, { lean: 0.4, fwd: -6 }, legs(0.95, 1.2, 0.85, 1.05))], [1, S(SEAT)]], { secs: 0.6 }),
      belt: loop(8, 1.9, (u, a) => Object.assign({}, BELT, { lean: -0.1 - 0.025 * a, sway: -1 + 0.7 * a })),
      temple: pose(9, [[0, S(REST)], [0.55, O(TEMPLE, RT(-19, 14, shZ + 8, [-0.9, 0, -0.5]))], [0.8, S(TEMPLE)], [1, S(TEMPLE)]]),
      wall: { n: 1, keys: [[0, S(WALL)], [1, S(WALL)]] },
      tear: pose(14, [[0, O(REST, FIST)], [0.24, S(BITE)], [0.46, O(BITE, { lean: 0.2, headPitch: 0.46 })], [0.6, S(RIP)], [0.8, S(RIP)], [1, O(HUNG, FIST, { headYaw: -0.1, headPitch: 0.12 })]]),
      hand: loop(6, 4.6, (u, a) => Object.assign({}, HAND, { fist: 1, lean: 0.02 + 0.006 * a }), { low: 'hand' }), handDown: pose(8, [[0, S(REST)], [0.55, S(HAND)], [0.8, S(HAND)], [0.86, O(HAND, { fist: 1 })], [1, O(HAND, { fist: 1 })]], { secs: 1.2 }),
      // "his left arm locked rigid from fingertip to collarbone like a bar of iron and would not answer him at all" (l.4465)
      lock: pose(24, [[0, O(REST, L(0.5, 0.5))], [0.07, O(BAR, { lean: 0.1 }, legs(0.3, 0.3, -0.2, 0.2))], [0.2, S(BAR)], [0.32, O(BAR, { lean: 0.42, sway: 4.5 })], [0.45, O(BAR, { lean: 0.33, sway: 2 })], [0.58, O(BAR, { lean: 0.42, sway: 4 })], [0.74, O(BAR, { headPitch: 0.5 })], [0.88, O(ONEKNEE, L(0.4, 0.5))], [1, S(REST)]]),
      down: pose(14, [[0, O(REST, { lean: -0.04, headPitch: 0 })], [0.3, S(ONEKNEE)], [0.45, O(ONEKNEE, { lean: 0.42, headPitch: 0.6 })], [0.75, S(FALL)], [1, S(OVER)]], { low: 'kneel' }),
      idle: { n: 1, keys: [[0, S(REST)], [1, S(REST)]] },
    };
  }
  // ---------------------------------------------------------------- how bright the arm is, and her breath in it. The picture is painted once, at rest; the others are made
  // from it: only the glass changes
  const STEPS = [0.12, 0.35, 0.6, 0.82, 1], lum = (v) => 0.62 + 0.62 * v, near = (v) => { let b = 0; for (let i = 1; i < STEPS.length; i++) if (Math.abs(STEPS[i] - v) < Math.abs(STEPS[b] - v)) b = i; return b; };
  // (glass is mostly seen by what light falls on it: at rest only the brightest of it gives light of its own, and the more he is roused the more of it does.
  // All of it alight, it was one white shape with no bones in it)
  const SHOWS = [1.1, 0.6, 0.5, 0.38, 0.25], alight = (s, st) => { const g = s.glass, d = s.data, em = new Uint8Array(g.length); let any = false; for (let i = 0; i < g.length; i++) if (g[i]) { const c = d[i]; if (((c & 255) * 0.3 + (c >>> 8 & 255) * 0.5 + (c >>> 16 & 255) * 0.2) / 255 > SHOWS[st]) { em[i] = 1; any = true; } } s.emit = s._mask = any ? em : null; return s; };
  function lights(F) {
    const MV = F.MOVES, fig = F.fig; fig.after = (s, m) => { const v = MV[m]; if (v && v.of229) return s; if (s.emit) { s.glass = s.emit; alight(s, 1); } return s; };
    fig.from = (m, i, o) => {
      const v = MV[m]; if (!v || !v.of229) return null; const s = E.getFrame(fig, v.of229, i, o, true); if (!s || !s.glass) return s; const k = lum(STEPS[v.lit]) / lum(0.35), w = Math.max(0, STEPS[v.lit] - 0.5) * 0.5, g = v.green * 0.4, d = s.data.slice(), out = Object.assign({}, s, { data: d }); delete out._half; delete out._mips; delete out._mipsSrc;
      for (let n = 0; n < d.length; n++) { if (!s.glass[n]) continue; const c = d[n]; let r = (c & 255) * k, a = (c >>> 8 & 255) * k, b = (c >>> 16 & 255) * k; if (w) { const l = (r + a + b) / 3 / 255; r += (235 - r) * w * l; a += (250 - a) * w * l; b += (255 - b) * w * l; } if (g) { const l = (r + a + b) / 3; r += (l * 0.62 - r) * g; a += (l * 1.22 - a) * g; b += (l * 0.8 - b) * g; } d[n] = rgb(r, a, b); }
      return alight(out, v.lit);
    };
    F.named = (mv, l, g) => { if (l === 1 && !g) return mv; const k = mv + '@' + l + g, m = MV[mv]; if (!m) return mv; if (!MV[k]) Object.defineProperty(MV, k, { enumerable: false, value: Object.assign({}, m, { of229: mv, lit: l, green: g }) }); return k; };
  }
  const bare = MOVES221.make(sheet('kaelen229', false)), felt = MOVES221.make(sheet('kaelenS229', true));
  // the hand at his chest goes with the chest (it turns and leans as he walks), and is not left hanging in the air before it
  for (const F of [bare, felt]) {
    if (typeof PIXELFOLK !== 'undefined' && PIXELFOLK.BODIES) Object.assign(PIXELFOLK.BODIES[F.id], { front: -90, clear: 15 });   // (he is no breastplate, and an arm may swing behind him)
    lights(F); const fig = F.fig, base = fig.poseFn; fig.poseFn = (q) => { const g = base(q); return (...a) => { const P = g(...a); if (q.base === 'walk') { if (q.lean) P.lean = q.lean; if (q.short) P.legL = Object.assign({}, P.legL, { a: P.legL.a * q.short, k: P.legL.k * (0.5 + 0.5 * q.short) }); if (q.dash) for (const k of ['legL', 'legR']) { const g2 = P[k]; P[k] = Object.assign({}, g2, { a: g2.a * 1.75 + 0.12, k: 0.22 + g2.k * 1.25, f: g2.f * 1.1 }); } } if (q.carry > 0 && P.armL && P.armL.to) { const t = P.armL.to, H = F.B.hipZ, tw = P.twC || 0, ln = P.lean || 0, y = t[1], z = t[2] - H, x = t[0]; P.armL = Object.assign({}, P.armL, { to: [(P.sway || 0) + x * cos(tw) - y * sin(tw), (P.fwd || 0) + x * sin(tw) + y * cos(tw) + z * sin(ln), H + z * cos(ln) + (P.breath || 0)] }); } return P; }; };
  }
  const ribs = () => { try { const f = G.flags; return !!(f.greening || f.escaped || f.part3 || f.part4); } catch (e) { return false; } };
  if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) PEOPLE229.figure('kaelen', { MOVES: bare.MOVES, of: (e, dress) => (dress === 'sleeve' || PEOPLE229.tearing(e) ? felt : bare), state: (e, F, mv0) => { const mv = mv0 !== 'walk' ? mv0 : PEOPLE229.kept(e) === 'hum' ? 'walkSeam' : ribs() ? 'walkRibs' : mv0; return F === felt ? mv : F.named(mv, near(PEOPLE229.lit(e)), Math.round(PEOPLE229.green(e) * 2)); } });

  // ================================================================ Lyra, in the painting she has had, until the new one is in (js/figs229b.js)
  // Her hands are painted over her body, so her arms cannot be cut from it and she never moves them: a painting for each thing that her
  // hands do. `lyra` has them clasped (standing, walking: "her hands in its folds", l.2351); `lyra_a1` has one on her breast and her mouth
  // open (the humming, the singing, the breath, l.4068); `lyra_a2`, both arms wide, is the doorway and nothing else: "with her back to the
  // thing that wanted her and her arms out wide across the frame" (l.5684).
  // her back: her hair, and the cloth from beside her hands carried across where they were
  function herBack(m, cx) {
    const { W, W0, H, K, data, al, owner, parts } = m, R = parts.find((P) => /^over-page/.test(P.name)).off, fold = (v, n) => { const t = ((v % (2 * n)) + 2 * n) % (2 * n); return t < n ? t : 2 * n - t; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) { const i = y * W + x + R; owner[i] = -1; al[i] = 0; const X = (x + 0.5) / K, Y = (y + 0.5) / K; let c;
      if (Y < 25 || (Y < 33 && Math.abs(X - cx) < 8)) { const k = 0.55 + 0.6 * hash(x >> 1, y >> 4, 3) + 0.15 * hash(x, y, 4) + (Y < 8 ? 0.15 : 0); c = rgb(94 * k, 48 * k, 30 * k); }
      else { const d = X - cx, wide = Y < 95 ? 13.5 : 0, q = Math.abs(d) < wide ? cx - (wide + 0.5 + fold(d, 4.5)) : X, j = y * W + Math.floor(clamp(q, 0, W0 / K - 1) * K); c = al[j] ? data[j] : data[y * W + x]; if ((c & 255) > 120 && (c & 255) > 1.35 * (c >>> 8 & 255)) c = data[Math.max(0, y - 6) * W + Math.floor(clamp(cx - 16, 0, 90) * K)]; }
      data[i] = c; }
    for (const P of parts) if (!/^(shin|ghost-shin|ghost-thigh|over)/.test(P.name)) P.o = Object.assign({}, P.o, { rear: R });
  }
  function lyra(key, sprite, w, h, cx, o) {
    const J2 = { root: [cx, 76], neck: [cx, 25], shR: [cx - 14, 34], shL: [cx + 14, 34], elbowR: [cx - 17, 56], elbowL: [cx + 17, 56], handR: [cx - 14, 76], handL: [cx + 14, 76], hipR: [cx - 6, 80], hipL: [cx + 6, 80], kneeR: [cx - 6.5, 114], kneeL: [cx + 6.5, 114], ankleR: [cx - 7, h - 8], ankleL: [cx + 8, h - 8] };
    const F = MOVES221.make({ key, sprite, w, h, cx, hair: 7, J: J2, grip: [cx - 14, 76, cx - 14, 90], stride: 0.24, step: 0.9, deep: 0.8, depth: 15, hemAt: 146, num: HUM,
      parts: [['head', 'head', [[o.hx || cx, 6, o.hx || cx, 16, 10]], { ymax: 23, cap: 10, back: 'hair' }], ['torso', 'torso', [[cx, 26, cx, 66, o.wide || 26]], { ymax: 93, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[cx, 74, cx, 146, 24]], { ymin: 66, ymax: h - 11, cap: 15, back: 'edge' }],
        ['shinR', 'shinR', [[cx - 6, 130, cx - 7, h - 6, 6]], MOVES221.limbs({ ymin: h - 12, cap: 4 })], ['shinL', 'shinL', [[cx + 7, 130, cx + 8, h - 6, 6]], MOVES221.limbs({ ymin: h - 12, cap: 4 })]],
      // (the first two are cloth behind the place where her shawl meets her skirt: when she leans it no longer opens there)
      ghosts: [['pelvis', cx, 70, cx, 84, 13], ['torso', cx, 62, cx, 78, 13], ['thighR', cx - 5, 80, cx - 6, 114, 9], ['thighL', cx + 6, 80, cx + 7, 114, 9], ['shinR', cx - 6, 114, cx - 7, h - 10, 8], ['shinL', cx + 7, 114, cx + 8, h - 10, 8]],
      over: [PAGE], touch: (m) => herBack(m, cx), rig: { armsFixed: true }, guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }), walk: () => ({}), moves: o.moves }), fig = F.fig, base = fig.poseFn;
    fig.poseFn = (q) => { const g = base(q); return (...a) => { const P = g(...a); if (q.base === 'walk' && q.lean) P.lean = q.lean; return P; }; }; return F;
  }
  const sway = (F, n, period, f) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, F.S(f(sin(i / n * PI2), i / n))]); return { n, loop: true, lin: true, period, keys }; }, STAND = { legL: { a: 0.06, k: 0.06, f: 0 }, legR: { a: -0.04, k: 0.04, f: 0 } };
  const own = lyra('lyraA229', 'lyra', 53, 160, 25, { moves: (F) => ({
    stand: sway(F, 6, 4.6, (a) => Object.assign({ lean: 0.03 + 0.006 * a, headPitch: 0.08, headYaw: 0.05 * a, sway: 0.5 * a }, STAND)),
    // "She walked at exactly the pace she had been walking before. She did not hurry and she did not slow"; "her eyes on the path" (l.458)
    walk: (() => { const keys = []; for (let i = 0; i <= 8; i++) keys.push([i / 8, { base: 'walk', bph: i / 8, quiet: 1, headPitch: 0.2, lean: 0.045 }]); return { n: 8, loop: true, lin: true, period: 1.02, keys }; })(),
    ground: F.pose(6, [[0, F.S(STAND)], [0.5, F.S({ lean: -0.14, fwd: -4, headPitch: 0.1, legL: { a: 0.3, k: 0.12, f: 0 }, legR: { a: -0.25, k: 0.25, f: 0 } })], [1, F.S({ lean: -0.08, headPitch: 0.06, legL: { a: 0.1, k: 0.08, f: 0 }, legR: { a: -0.1, k: 0.1, f: 0 } })]]),
    hurt: F.pose(6, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.3, headPitch: 0.5, sway: -3, legL: { a: 0.3, k: 0.55, f: 0 }, legR: { a: 0, k: 0.4, f: 0 } })], [1, F.S(Object.assign({ lean: 0.06, headPitch: 0.15 }, STAND))]]),
    // "came over the rail like a dropped coat" (l.3816); "Her knees went" (l.4854)
    down: F.pose(9, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.24, headPitch: 0.6, sink: 26, legL: { a: 0.4, k: 0.8, f: 0 }, legR: { a: 0.2, k: 0.8, f: 0 } })], [0.7, F.S({ lean: 0.5, headPitch: 0.7, sway: -4, sink: 52, legL: { a: 0.4, k: 0.9, f: 0 }, legR: { a: 0.2, k: 0.9, f: 0 } })], [1, F.S({ lean: 0.72, headPitch: 0.75, sway: -7, sink: 60, legL: { a: 0.4, k: 0.9, f: 0 }, legR: { a: 0.2, k: 0.9, f: 0 } })]]),
    kneel: F.pose(6, [[0, F.S(STAND)], [1, F.S({ lean: 0.12, headPitch: 0.3, sink: 42, legL: { a: 0.35, k: 0.8, f: 0 }, legR: { a: 0.2, k: 0.8, f: 0 } })]]),
  }) });
  for (const k of ['down', 'kneel']) own.MOVES[k].low = 'kneel'; own.MOVES.kneelDown = own.MOVES.kneel;
  const breast = lyra('lyraB229', 'lyra_a1', 51, 159, 25, { moves: (F) => ({
    hum: sway(F, 8, 3.6, (a) => Object.assign({ lean: 0.05 + 0.012 * a, headPitch: 0.24, sway: 0.7 * a }, STAND)),
    // "She lifted her chin" (l.6332); "her whole body went into it" (l.4068)
    sing: sway(F, 10, 4, (a) => Object.assign({ lean: -0.03 + 0.03 * a, headPitch: -0.14 - 0.05 * a, sway: 0.9 * a }, STAND)),
    cost: F.pose(10, [[0, F.S(Object.assign({ lean: -0.03, headPitch: -0.14 }, STAND))], [0.4, F.S({ lean: 0.26, headPitch: 0.42, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: 0, k: 0.22, f: 0 } })], [0.7, F.S({ lean: 0.22, headPitch: 0.3, legL: { a: 0.2, k: 0.26, f: 0 }, legR: { a: 0, k: 0.2, f: 0 } })], [1, F.S(Object.assign({ lean: -0.03, headPitch: -0.14 }, STAND))]]),
    breathe: F.pose(10, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.34, fwd: 4, headPitch: 0.36, legL: { a: 0.24, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [0.8, F.S({ lean: 0.36, fwd: 4, headPitch: 0.4, legL: { a: 0.24, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [1, F.S(STAND)]]),
    whistle: F.pose(6, [[0, F.S(STAND)], [0.4, F.S({ lean: 0.2, fwd: 3, headPitch: -0.1, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [1, F.S(STAND)]]),
  }) });
  const wide = lyra('lyraC229', 'lyra_a2', 99, 159, 50, { hx: 51, wide: 40, moves: (F) => ({ door: F.pose(2, [[0, F.S({ lean: 0.04, headPitch: 0.3 })], [1, F.S({ lean: 0.04, headPitch: 0.3 })]]) }) });
  if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) {
    const by = {}, MV = {}; for (const F of [wide, breast, own]) for (const m of F === own ? ['stand', 'walk', 'ground', 'hurt', 'down', 'kneel', 'kneelDown'] : F === breast ? ['hum', 'sing', 'cost', 'breathe', 'whistle'] : ['door']) { by[m] = F; MV[m] = F.MOVES[m]; }
    // (on the stool of the Rite she keeps the picture that js/seated134.js made for it)
    PEOPLE229.figure('lyra', { MOVES: MV, of: (e, dress, mv) => (e.sprite === 'lyra_seated' ? null : by[mv] || own), as: { hush: 'kneel', drop: 'kneel' } });
  }
  return { J, paint, MARKS, STEPS, bare, felt, own, breast, wide };
})();
if (typeof window !== 'undefined') window.FIGS229A = FIGS229A;
