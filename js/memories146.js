// ============================================================
//  memories146 — Phase 146e: the pool between the Canopy's roots, and the strangers' memories in it.
//  The owner, 7 Dec 2026: "Do very careful work when a memory is shown so that it looks as though you really are looking
//  into the water into someone elses life at random. How many memories do you think we can cram in there? Each random".
//  Canon: the reflecting pools of the Woods show strangers' memories (Series Bible); the Canopy "drinks from them, and
//  dreams into them, and that is why a pool will sometimes show you a stranger's kitchen, or a stranger's morning.
//  Children are taught to look and not to stare" (the Moot clerk's history, js/library26-books.js); the Canopy holds every
//  soul that died within the Anchor's reach for ten thousand years (Vol I; Book Four ch. 4). So the memories are anyone's,
//  from any age: never the Unstrung's (their memories were drawn into glass cores), never a clue, a name or a date. Lives.
//
//  1. THE WATER. A framed oval of dark water at the game's own pixel scale. The scene comes up through it: lilac light
//     first, then the picture, rippling as the surface settles; frond-shadows drift over it, motes turn in the light.
//     After a few seconds a drop falls, a ring goes out, and the picture breaks and sinks. One plain line stays under it.
//     With "reduce motion" on it simply fades in and out.
//  2. THE MEMORIES. Seventy-six, each composed by hand from a painted kit (rooms and places, the hour and the weather, people,
//     animals and things), painted in code at 160 x 100 pixels. [PROPOSED: every scene and line.]
//  3. AT RANDOM. A private random stream (never Math.random, so no seeded trace shifts) draws one not yet seen; when all
//     of them have been seen the bag fills again, never repeating the last one first. The seen set is three 30-bit flags,
//     p146_mem_a to p146_mem_e (d and e added in 146f); p146_pool counts the looks (0..999).
//  4. THE DEEP MEMORIES (Phase 146f, 7 Dec 2026). Forty-eight more, from ages and peoples erased by time: the time of the
//     crowns, the long middle of the Octave, and the oldest, each in buildings that no longer stand anywhere. They come up
//     from further down: slower, fainter, gone to old gold, with silt rising past them. See the deep memories' block.
// ============================================================
'use strict';

const MEMORIES146 = (function () {
  const W = 160, H = 100;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('memories146: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const hasG = () => typeof G !== 'undefined' && G && G.flags;

  // ---------------------------------------------------------------- the private random stream (never Math.random)
  let rs = (Date.now() ^ 0x5bd1e995) >>> 0;
  const rnd = () => { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; };
  // a scene's own seeded stream, so a memory is painted the same every time
  const seeded = (s) => { let v = (s * 2654435761) >>> 0 || 1; return () => { v ^= v << 13; v >>>= 0; v ^= v >>> 17; v ^= v << 5; v >>>= 0; return v / 4294967296; }; };

  // ---------------------------------------------------------------- the canvas painter
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function Painter() {
    const d = new Float32Array(W * H * 3);
    const P = {
      d,
      set(x, y, c, a) {
        x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
        const o = (y * W + x) * 3, k = a == null ? 1 : a;
        d[o] = mix(d[o], c[0], k); d[o + 1] = mix(d[o + 1], c[1], k); d[o + 2] = mix(d[o + 2], c[2], k);
      },
      add(x, y, c, k) {
        x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
        const o = (y * W + x) * 3; d[o] += c[0] * k; d[o + 1] += c[1] * k; d[o + 2] += c[2] * k;
      },
      get(x, y) { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const o = (y * W + x) * 3; return [d[o], d[o + 1], d[o + 2]]; },
      rect(x, y, w, h, c, a) { for (let j = Math.max(0, y | 0); j < Math.min(H, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(W, (x + w) | 0); i++) P.set(i, j, c, a); },
      // a vertical gradient, dithered to the game's 4 x 4 order
      vgrad(x, y, w, h, c0, c1) {
        for (let j = 0; j < h; j++) {
          const t = h > 1 ? j / (h - 1) : 0;
          for (let i = 0; i < w; i++) {
            const b = (BAY[((y + j) & 3) * 4 + ((x + i) & 3)] / 16 - 0.5) * 0.06;
            const tt = clamp(t + b, 0, 1);
            P.set(x + i, y + j, [mix(c0[0], c1[0], tt), mix(c0[1], c1[1], tt), mix(c0[2], c1[2], tt)]);
          }
        }
      },
      ell(cx, cy, rx, ry, c, a) {
        for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
          const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry; if (u * u + v * v <= 1) P.set(i, j, c, a);
        }
      },
      line(x0, y0, x1, y1, c, a) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0;
        for (let k = 0; k <= n; k++) P.set(Math.round(mix(x0, x1, k / n)), Math.round(mix(y0, y1, k / n)), c, a);
      },
      // a filled polygon (even-odd), for roofs, sails, skirts
      poly(pts, c, a) {
        let y0 = 1e9, y1 = -1e9; for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
          const xs = [];
          for (let k = 0; k < pts.length; k++) {
            const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % pts.length];
            if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax));
          }
          xs.sort((p, q) => p - q);
          for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) P.set(x, y, c, a);
        }
      },
      // light: an additive soft disc (a lamp's pool, a window's glow, the sun)
      glow(cx, cy, r, c, k) {
        for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
          const q = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / r; if (q < 1) P.add(i, j, c, k * (1 - q) * (1 - q));
        }
      },
      // a shaft of light from a window, falling to the floor
      shaft(x0, y0, w0, x1, y1, w1, c, k) {
        for (let j = Math.floor(y0); j < y1; j++) {
          const t = (j - y0) / Math.max(1, y1 - y0), xa = mix(x0, x1, t), w = mix(w0, w1, t);
          for (let i = Math.floor(xa); i < xa + w; i++) { const e = Math.min(i - xa, xa + w - i) / Math.max(1, w * 0.25); P.add(i, j, c, k * clamp(e, 0, 1) * (1 - t * 0.5)); }
        }
      },
    };
    return P;
  }

  // ---------------------------------------------------------------- the hour and the weather
  // sky top, sky low, the light (its colour and strength), the shade, the ambient multiplier, the lamp's colour
  const LIGHT = {
    dawn: { top: [86, 96, 140], low: [236, 170, 150], sun: [255, 196, 150], sk: 0.9, shade: [44, 40, 70], amb: 0.72, lamp: [255, 190, 110] },
    morning: { top: [120, 160, 210], low: [236, 224, 196], sun: [255, 238, 200], sk: 1.0, shade: [60, 64, 86], amb: 0.92, lamp: [255, 200, 120] },
    noon: { top: [96, 150, 214], low: [208, 226, 240], sun: [255, 252, 236], sk: 1.0, shade: [70, 78, 96], amb: 1.0, lamp: [255, 210, 140] },
    afternoon: { top: [110, 150, 200], low: [246, 210, 150], sun: [255, 220, 150], sk: 1.0, shade: [70, 60, 70], amb: 0.94, lamp: [255, 196, 110] },
    dusk: { top: [52, 48, 98], low: [242, 138, 96], sun: [255, 150, 90], sk: 0.8, shade: [36, 28, 56], amb: 0.6, lamp: [255, 176, 90] },
    night: { top: [12, 14, 34], low: [36, 36, 70], sun: [150, 160, 220], sk: 0.25, shade: [10, 10, 22], amb: 0.3, lamp: [255, 170, 80] },
    lamp: { top: [18, 16, 30], low: [40, 32, 46], sun: [255, 170, 90], sk: 0.2, shade: [16, 12, 20], amb: 0.34, lamp: [255, 176, 90] },
    rain: { top: [82, 90, 104], low: [150, 156, 164], sun: [210, 214, 220], sk: 0.55, shade: [44, 48, 58], amb: 0.66, lamp: [255, 190, 110] },
    snow: { top: [150, 160, 182], low: [222, 226, 236], sun: [240, 244, 255], sk: 0.8, shade: [96, 104, 130], amb: 0.88, lamp: [255, 196, 120] },
    fog: { top: [150, 150, 156], low: [196, 194, 190], sun: [230, 228, 220], sk: 0.6, shade: [110, 110, 116], amb: 0.78, lamp: [255, 200, 130] },
  };
  const tone = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  // a surface colour as the hour lights it
  const lit = (L, c, k) => lerp3(lerp3(L.shade, c, L.amb), lerp3(c, L.sun, 0.15), 0.25 * (k == null ? 0 : k));

  // ---------------------------------------------------------------- places
  // each draws the background and returns { ground: y of the floor line, light: [x, y] where the light comes from,
  // inside: bool }
  const STONE = [150, 140, 126], PLASTER = [196, 180, 152], WOOD = [120, 84, 52], DARKWOOD = [78, 54, 36], GRASS = [92, 128, 60], EARTH = [118, 92, 64];
  const PLACES = {
    kitchen(P, L, r) {
      P.rect(0, 0, W, 72, lit(L, PLASTER)); P.rect(0, 72, W, 28, lit(L, tone(WOOD, 0.8)));
      for (let x = 0; x < W; x += 12) P.line(x, 72, x - 6, 99, lit(L, tone(WOOD, 0.55)));
      // the window, the day outside it, its light falling in
      P.rect(96, 16, 34, 30, tone(DARKWOOD, L.amb)); P.vgrad(99, 19, 28, 24, L.top, L.low); P.rect(112, 19, 2, 24, tone(DARKWOOD, L.amb)); P.rect(99, 30, 28, 2, tone(DARKWOOD, L.amb));
      P.shaft(99, 46, 28, 60, 100, 46, L.sun, 0.28 * L.sk);
      // a shelf with jars, a hearth's corner
      P.rect(8, 26, 40, 3, lit(L, DARKWOOD)); for (let k = 0; k < 5; k++) P.rect(10 + k * 7, 18 + (k % 2), 5, 8 - (k % 2), lit(L, [160 - k * 12, 120, 90]));
      P.rect(0, 40, 18, 32, lit(L, tone(STONE, 0.7))); P.rect(2, 52, 14, 20, [30, 20, 16]);
      return { ground: 76, light: [113, 30], inside: true, win: [99, 19, 28, 24] };
    },
    bedroom(P, L, r) {
      P.rect(0, 0, W, 70, lit(L, [170, 156, 150])); P.rect(0, 70, W, 30, lit(L, tone(WOOD, 0.7)));
      P.rect(18, 14, 26, 32, tone(DARKWOOD, L.amb)); P.vgrad(21, 17, 20, 26, L.top, L.low); P.rect(30, 17, 2, 26, tone(DARKWOOD, L.amb));
      P.shaft(21, 43, 20, 34, 92, 40, L.sun, 0.24 * L.sk);
      // the bed: a frame, a quilt
      P.rect(70, 58, 70, 22, lit(L, DARKWOOD)); P.rect(72, 54, 66, 12, lit(L, [196, 186, 170])); P.rect(72, 60, 66, 14, lit(L, [150, 96, 90])); P.rect(136, 44, 6, 36, lit(L, DARKWOOD));
      return { ground: 82, light: [31, 30], inside: true, win: [21, 17, 20, 26] };
    },
    workshop(P, L, r) {
      P.rect(0, 0, W, 74, lit(L, tone(STONE, 0.85))); for (let y = 6; y < 74; y += 8) for (let x = (y / 8 % 2) * 8; x < W; x += 16) P.rect(x, y, 15, 7, lit(L, tone(STONE, 0.78 + r() * 0.1)));
      P.rect(0, 74, W, 26, lit(L, EARTH));
      // tools on the wall, the bench
      for (let k = 0; k < 6; k++) { const x = 10 + k * 11; P.line(x, 14, x, 30, lit(L, [90, 90, 96])); P.rect(x - 2, 12, 5, 3, lit(L, DARKWOOD)); }
      P.rect(80, 56, 76, 6, lit(L, WOOD)); P.rect(84, 62, 4, 16, lit(L, DARKWOOD)); P.rect(148, 62, 4, 16, lit(L, DARKWOOD));
      P.rect(128, 10, 22, 20, tone(DARKWOOD, L.amb)); P.vgrad(131, 13, 16, 14, L.top, L.low);
      return { ground: 80, light: [139, 20], inside: true, win: [131, 13, 16, 14] };
    },
    street(P, L, r) {
      P.vgrad(0, 0, W, 40, L.top, L.low);
      // house fronts, steep roofs, a lit window or two
      const houses = [[0, 18, 34], [34, 24, 30], [64, 14, 38], [102, 22, 30], [132, 16, 28]];
      for (const [x, h, w] of houses) {
        const top = 40 - h + 10; P.poly([[x, top], [x + w / 2, top - 12], [x + w, top]], lit(L, [96, 60, 56])); P.rect(x, top, w, 74 - top, lit(L, r() < 0.5 ? PLASTER : [176, 160, 140]));
        P.rect(x + 4, top + 8, 7, 8, L.sk < 0.5 ? tone(L.lamp, 0.9) : tone(DARKWOOD, 0.8)); P.rect(x + w - 12, top + 8, 7, 8, tone(DARKWOOD, 0.7)); P.rect(x + w / 2 - 4, 60, 8, 14, lit(L, DARKWOOD));
      }
      P.rect(0, 74, W, 26, lit(L, tone(STONE, 0.75))); for (let y = 76; y < H; y += 4) for (let x = (y % 8) ? 0 : 4; x < W; x += 8) P.rect(x, y, 7, 3, lit(L, tone(STONE, 0.66 + r() * 0.1)));
      return { ground: 82, light: [80, 10], inside: false };
    },
    orchard(P, L, r) {
      P.vgrad(0, 0, W, 60, L.top, L.low); P.rect(0, 60, W, 40, lit(L, GRASS, 1));
      for (let k = 0; k < 160; k++) P.set(r() * W, 60 + r() * 40, lit(L, tone(GRASS, 0.75 + r() * 0.5)));
      for (const [x, s] of [[20, 1], [64, 1.2], [118, 0.9], [150, 0.7]]) {
        P.rect(x - 2 * s, 40, 4 * s, 26 * s, lit(L, DARKWOOD)); P.ell(x, 34, 18 * s, 14 * s, lit(L, [62, 98, 52]));
        for (let f = 0; f < 10 * s; f++) P.set(x - 14 * s + r() * 28 * s, 26 + r() * 18 * s, lit(L, [200, 60, 50], 1));
      }
      return { ground: 84, light: [130, 8], inside: false };
    },
    field(P, L, r) {
      P.vgrad(0, 0, W, 54, L.top, L.low); P.rect(0, 54, W, 46, lit(L, [196, 170, 96], 1));
      for (let y = 56; y < H; y += 3) P.line(0, y, W, y + (y - 54) * 0.2, lit(L, [170, 140, 80]));
      P.ell(130, 52, 30, 4, lit(L, [80, 104, 70])); P.ell(40, 53, 22, 3, lit(L, [90, 110, 76]));
      return { ground: 86, light: [120, 20], inside: false };
    },
    river(P, L, r) {
      P.vgrad(0, 0, W, 48, L.top, L.low); P.rect(0, 46, W, 8, lit(L, [70, 96, 60])); P.vgrad(0, 54, W, 30, lerp3(L.low, [60, 80, 110], 0.4), lerp3(L.top, [30, 40, 60], 0.5));
      for (let k = 0; k < 40; k++) { const y = 56 + r() * 26, x = r() * W; P.line(x, y, x + 4 + r() * 8, y, lerp3(L.low, [255, 255, 255], 0.3), 0.5); }
      P.rect(0, 84, W, 16, lit(L, [96, 110, 64])); for (let x = 0; x < W; x += 3) P.line(x, 86, x + (r() - 0.5) * 3, 76 + r() * 8, lit(L, [70, 100, 50]));
      return { ground: 92, light: [100, 30], inside: false };
    },
    shore(P, L, r) {
      P.vgrad(0, 0, W, 46, L.top, L.low); P.vgrad(0, 46, W, 26, lerp3(L.low, [70, 110, 140], 0.5), lerp3(L.top, [40, 70, 100], 0.4));
      for (let k = 0; k < 30; k++) { const y = 48 + r() * 22, x = r() * W; P.line(x, y, x + 6 + r() * 10, y, lerp3(L.low, [255, 255, 255], 0.4), 0.6); }
      P.vgrad(0, 72, W, 28, lit(L, [214, 196, 160]), lit(L, [190, 170, 130])); P.line(0, 72, W, 73, lerp3(L.low, [255, 255, 255], 0.6));
      return { ground: 88, light: [40, 30], inside: false };
    },
    // the Weeping Plaza before 416: white marble, the colonnade, the lit basin
    plaza(P, L, r) {
      P.vgrad(0, 0, W, 50, L.top, L.low);
      for (let x = 4; x < W; x += 16) { P.rect(x, 18, 6, 40, lit(L, [226, 222, 230])); P.rect(x - 1, 16, 8, 3, lit(L, [236, 232, 240])); }
      P.rect(0, 14, W, 3, lit(L, [236, 232, 240])); P.rect(0, 58, W, 42, lit(L, [210, 206, 216]));
      P.vgrad(0, 70, W, 14, [70, 56, 120], [40, 30, 70]);
      for (let k = 0; k < 18; k++) { const x = r() * W, y = 72 + r() * 10; P.glow(x, y, 4, [255, 200, 120], 0.8); P.rect(x - 1, y - 1, 3, 2, [255, 230, 170]); }
      return { ground: 92, light: [80, 76], inside: false };
    },
    market(P, L, r) {
      P.vgrad(0, 0, W, 40, L.top, L.low); P.rect(0, 40, W, 60, lit(L, tone(STONE, 0.8)));
      for (const [x, c] of [[0, [170, 60, 50]], [56, [60, 100, 150]], [112, [190, 150, 60]]]) {
        for (let k = 0; k < 6; k++) P.rect(x + k * 8, 30, 8, 10, lit(L, k % 2 ? c : [230, 220, 200]));
        P.rect(x + 2, 40, 3, 36, lit(L, DARKWOOD)); P.rect(x + 40, 40, 3, 36, lit(L, DARKWOOD)); P.rect(x, 58, 46, 6, lit(L, WOOD));
        for (let k = 0; k < 8; k++) P.ell(x + 6 + k * 5, 56, 2.5, 2, lit(L, [[200, 70, 50], [220, 170, 60], [120, 160, 60]][k % 3]));
      }
      return { ground: 88, light: [80, 10], inside: false };
    },
    hill(P, L, r) {
      P.vgrad(0, 0, W, 70, L.top, L.low);
      P.poly([[0, 62], [40, 58], [90, 54], [130, 58], [W, 56], [W, 70], [0, 70]], lerp3(L.low, [90, 100, 120], 0.5));
      P.poly([[0, 100], [0, 74], [50, 66], [100, 64], [W, 72], [W, 100]], lit(L, [96, 124, 70], 1));
      for (let k = 0; k < 90; k++) P.set(r() * W, 70 + r() * 30, lit(L, tone([96, 124, 70], 0.8 + r() * 0.4)));
      return { ground: 90, light: [30, 20], inside: false };
    },
    wood(P, L, r) {
      P.vgrad(0, 0, W, H, lerp3(L.top, [40, 60, 40], 0.4), lerp3(L.low, [60, 80, 50], 0.5));
      for (let k = 0; k < 9; k++) { const x = r() * W, w = 4 + r() * 8; P.rect(x, 0, w, 84 + r() * 10, lit(L, tone([60, 48, 40], 0.7 + r() * 0.4))); }
      P.rect(0, 84, W, 16, lit(L, [70, 80, 50])); P.poly([[60, 100], [74, 84], [86, 84], [100, 100]], lit(L, [130, 110, 80]));
      for (let k = 0; k < 6; k++) P.shaft(20 + k * 24, 0, 3, 30 + k * 24, 90, 8, L.sun, 0.12 * L.sk);
      return { ground: 94, light: [80, 0], inside: false };
    },
    hall(P, L, r) {   // an old long hall: timber, a hearth down the middle, smoke going up
      P.rect(0, 0, W, H, [24, 18, 16]);
      for (let x = 0; x < W; x += 20) P.rect(x, 0, 4, 80, [50, 36, 26]);
      P.rect(0, 80, W, 20, [40, 30, 22]); P.rect(60, 80, 40, 6, [60, 50, 40]);
      P.glow(80, 78, 46, [255, 150, 70], 1.0); P.glow(80, 80, 16, [255, 220, 150], 1.0);
      for (let k = 0; k < 14; k++) P.set(70 + r() * 20, 50 + r() * 26, [110, 100, 96], 0.5);
      return { ground: 90, light: [80, 78], inside: true, win: [0, 0, 0, 0] };
    },
    doorway(P, L, r) {   // looking out of a dark room through an open door into the day
      P.rect(0, 0, W, H, tone(lit(L, PLASTER), 0.35));
      P.vgrad(58, 14, 44, 66, L.top, L.low); P.rect(58, 60, 44, 20, lit(L, GRASS, 1)); P.rect(54, 10, 52, 4, lit(L, tone(DARKWOOD, 0.5))); P.rect(54, 10, 4, 74, lit(L, tone(DARKWOOD, 0.5))); P.rect(102, 10, 4, 74, lit(L, tone(DARKWOOD, 0.5)));
      P.shaft(58, 80, 44, 40, 100, 80, L.sun, 0.3 * L.sk); P.rect(0, 84, W, 16, tone(lit(L, WOOD), 0.4));
      return { ground: 84, light: [80, 40], inside: true, win: [58, 14, 44, 66] };
    },
    snowlane(P, L, r) {
      P.vgrad(0, 0, W, 50, L.top, L.low);
      for (let x = 0; x < W; x += 26) { P.poly([[x, 46], [x + 13, 30], [x + 26, 46]], [236, 240, 248]); P.rect(x + 2, 46, 22, 20, lit(L, [120, 90, 70])); P.rect(x + 9, 52, 6, 6, L.sk < 0.6 ? L.lamp : tone(DARKWOOD, 0.8)); }
      P.rect(0, 66, W, 34, [232, 236, 246]); P.poly([[50, 100], [70, 66], [90, 66], [110, 100]], [210, 216, 232]);
      return { ground: 90, light: [80, 20], inside: false };
    },
    deck(P, L, r) {   // a small boat's deck at sea
      P.vgrad(0, 0, W, 50, L.top, L.low); P.vgrad(0, 50, W, 30, lerp3(L.low, [60, 90, 120], 0.5), lerp3(L.top, [30, 50, 80], 0.5));
      P.poly([[0, 100], [0, 74], [W, 70], [W, 100]], lit(L, WOOD)); for (let x = 0; x < W; x += 10) P.line(x, 72, x - 20, 100, lit(L, tone(WOOD, 0.7)));
      P.rect(118, 8, 3, 66, lit(L, DARKWOOD)); P.poly([[121, 10], [150, 40], [121, 60]], lit(L, [220, 210, 190]));
      return { ground: 92, light: [50, 20], inside: false };
    },
    // ---- the vanished places (Phase 146f): what the ten thousand years held, and holds no longer. None is named.
    crownhall(P, L, r) {   // a crowned realm's hall, before the Reckoning: tall windows, banners, a dais
      P.rect(0, 0, W, H, tone(lit(L, STONE), 0.5));
      for (let k = 0; k < 4; k++) {
        const x = 12 + k * 40; P.vgrad(x, 12, 12, 40, L.top, L.low); P.poly([[x, 12], [x + 6, 3], [x + 12, 12]], L.low);
        P.shaft(x, 52, 12, x - 14, 96, 22, L.sun, 0.2 * L.sk);
      }
      const BAN = [[150, 40, 40], [40, 70, 130], [190, 150, 50], [50, 110, 70]];
      for (let k = 0; k < 4; k++) { const x = 30 + k * 40, c = BAN[k]; P.rect(x, 4, 9, 30, lit(L, c, 1)); P.poly([[x, 34], [x + 4.5, 39], [x + 9, 34]], lit(L, c, 1)); P.rect(x + 3, 12, 3, 3, lit(L, [220, 190, 90], 1)); }
      P.rect(0, 72, W, 28, lit(L, tone(STONE, 0.72))); for (let y = 74; y < H; y += 6) P.line(0, y, W, y, lit(L, tone(STONE, 0.6)));
      P.rect(46, 64, 68, 8, lit(L, tone(STONE, 0.95), 1)); P.rect(52, 58, 56, 6, lit(L, tone(STONE, 1.0), 1));
      P.rect(74, 34, 12, 24, lit(L, [120, 36, 40])); P.rect(72, 30, 16, 5, lit(L, [200, 160, 60], 1)); P.rect(72, 52, 16, 6, lit(L, [110, 30, 34]));
      return { ground: 94, light: [52, 30], inside: true, win: [12, 12, 12, 40] };
    },
    works(P, L, r) {   // the Weeping Plaza being laid, in the time of the crowns: marble half down, a treadwheel crane
      P.vgrad(0, 0, W, 56, L.top, L.low);
      for (let k = 0; k < 10; k++) P.ell(r() * 120, 52, 10 + r() * 10, 9, lerp3(L.low, [70, 84, 80], 0.6));
      P.poly([[136, 0], [W, 0], [W, 74], [150, 66], [142, 40]], lerp3(L.low, [206, 196, 212], 0.55));   // a root, pale, at the edge of things
      P.rect(0, 56, W, 44, lit(L, EARTH));
      for (let y = 72; y < H; y += 7) for (let x = W - 18; x > 70 - (y - 72) * 2.2; x -= 18) { P.rect(x, y, 17, 6, lit(L, [232, 228, 236], 1)); P.line(x, y + 6, x + 17, y + 6, lit(L, [180, 176, 190])); }
      const wc = lit(L, DARKWOOD, 1);
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; P.set(34 + Math.cos(a) * 13, 42 + Math.sin(a) * 13, wc); P.set(34 + Math.cos(a) * 12, 42 + Math.sin(a) * 12, wc); }
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; P.line(34 - Math.cos(a) * 12, 42 - Math.sin(a) * 12, 34 + Math.cos(a) * 12, 42 + Math.sin(a) * 12, wc); }
      P.line(34, 42, 72, 12, wc); P.line(35, 42, 73, 12, wc); P.line(72, 12, 72, 46, [200, 190, 160]); P.rect(65, 46, 14, 8, lit(L, [236, 232, 240], 1));
      P.rect(6, 62, 22, 8, lit(L, [228, 224, 232], 1)); P.rect(10, 55, 16, 7, lit(L, [236, 232, 240], 1));
      return { ground: 94, light: [20, 24], inside: false };
    },
    canals(P, L, r) {   // a city of canals: tall narrow houses with green bulb roofs, little bridges, lamp-boats
      P.vgrad(0, 0, W, 44, L.top, L.low);
      const HC = [[176, 150, 120], [160, 120, 100], [196, 180, 150], [150, 140, 128]];
      for (let x = 0; x < W; x += 15) {
        const h = 30 + ((x * 7) % 13), c = HC[(x / 15) % 4 | 0], y0 = 70 - h;
        P.rect(x, y0, 14, h + 4, lit(L, c, 1)); P.ell(x + 7, y0 - 3, 6, 5, lit(L, [80, 140, 124], 1)); P.line(x + 7, y0 - 10, x + 7, y0 - 8, lit(L, [80, 140, 124]));
        for (let wy = y0 + 6; wy < 64; wy += 10) P.rect(x + 4, wy, 3, 5, L.sk < 0.6 ? L.lamp : tone(DARKWOOD, 0.6));
      }
      P.vgrad(0, 72, W, 28, lerp3(L.low, [40, 70, 84], 0.55), lerp3(L.top, [16, 26, 40], 0.6));
      for (let k = 0; k < 36; k++) { const y = 74 + r() * 24, x = r() * W; P.line(x, y, x + 3 + r() * 6, y, lerp3(L.low, [255, 255, 255], 0.3), 0.45); }
      for (let x = 40; x <= 120; x++) { const y = 60 - Math.sin((x - 40) / 80 * Math.PI) * 8; P.rect(x, y, 1, 4, lit(L, tone(STONE, 0.95), 1)); }
      return { ground: 92, light: [80, 18], inside: false };
    },
    aqueduct(P, L, r) {   // a water-bridge of two tiers of arches across a valley
      P.vgrad(0, 0, W, 62, L.top, L.low);
      P.poly([[0, 62], [40, 50], [90, 58], [130, 48], [W, 56], [W, 70], [0, 70]], lerp3(L.low, [96, 110, 100], 0.55));
      P.vgrad(0, 66, W, 22, lerp3(L.low, [110, 124, 96], 0.6), lit(L, [90, 116, 70]));
      for (let k = 0; k < 14; k++) P.ell(r() * W, 70 + r() * 10, 6 + r() * 6, 4, lit(L, [70, 96, 60]), 0.8);
      const c = lit(L, [200, 176, 136], 1), d = lit(L, [170, 146, 110]);
      P.rect(0, 22, W, 7, c); P.rect(0, 22, W, 1, [210, 226, 240], 0.7); P.rect(0, 50, W, 5, c);
      for (let x = -4; x < W; x += 20) {
        P.rect(x, 29, 5, 21, c); P.poly([[x + 5, 29], [x + 9, 29], [x + 5, 33]], c); P.poly([[x + 20, 29], [x + 16, 29], [x + 20, 33]], c);
        P.rect(x - 1, 55, 7, 32, c); P.poly([[x + 6, 55], [x + 11, 55], [x + 6, 61]], c); P.poly([[x + 21, 55], [x + 16, 55], [x + 21, 61]], c);
        P.rect(x + 4, 29, 1, 21, d); P.rect(x + 5, 55, 1, 32, d);
      }
      P.rect(0, 86, W, 14, lit(L, GRASS, 1)); for (let k = 0; k < 80; k++) P.set(r() * W, 86 + r() * 14, lit(L, tone(GRASS, 0.8 + r() * 0.4)));
      return { ground: 96, light: [130, 14], inside: false };
    },
    domes(P, L, r) {   // a city of white domes and slender bell-towers, seen from a roof terrace
      P.vgrad(0, 0, W, 62, L.top, L.low);
      P.rect(0, 56, W, 14, lit(L, [200, 192, 180]));
      for (let k = 0; k < 12; k++) {
        const x = 6 + k * 13.5 + r() * 6, y = 46 + r() * 10, s = 4 + r() * 6, c = [232 - r() * 20, 226 - r() * 20, 214 - r() * 20];
        P.rect(x - s - 2, y + 2, 2 * s + 4, 22, lit(L, tone(c, 0.92))); P.rect(x - s - 2, y + 2, 2 * s + 4, 1, lit(L, tone(c, 0.7)));
        P.ell(x, y, s, s * 0.95, lit(L, c, 1)); P.ell(x + s * 0.35, y + s * 0.2, s * 0.6, s * 0.7, lit(L, tone(c, 0.82)), 0.6); P.rect(x - 0.5, y - s - 3, 1, 3, lit(L, [186, 134, 64], 1));
        P.rect(x - 1, y + 8, 2, 4, tone(L.shade, 0.7)); if (L.sk < 0.6 && r() < 0.6) P.rect(x - 1, y + 8, 2, 4, L.lamp, 0.9);
      }
      for (let k = 0; k < 4; k++) {
        const x = 16 + k * 40 + (k % 2) * 6, top = 12 + (k % 3) * 5;
        P.rect(x, top, 6, 60 - top, lit(L, [232, 226, 216], 1)); P.rect(x - 1, top, 8, 8, tone(L.shade, 0.75));
        P.ell(x + 3, top + 5, 2.6, 3, lit(L, [190, 136, 60], 1)); P.poly([[x - 2, top], [x + 3, top - 9], [x + 8, top]], lit(L, [186, 134, 64], 1));
      }
      P.rect(0, 70, W, 30, lit(L, [216, 198, 172])); P.rect(0, 66, W, 5, lit(L, [232, 218, 192], 1));
      return { ground: 94, light: [122, 12], inside: false };
    },
    cliff(P, L, r) {   // a city cut into a red cliff: rows of doorways, ledges, stairs
      P.vgrad(0, 0, W, 22, L.top, L.low); P.rect(0, 18, W, 72, lit(L, [170, 104, 80]));
      for (let y = 20; y < 88; y += 5) P.line(0, y + r() * 2, W, y + r() * 2, lit(L, [150, 92, 72]), 0.6);
      for (const y of [24, 40, 56]) {
        P.rect(0, y + 10, W, 2, lit(L, [204, 140, 104], 1));
        for (let x = (y / 8) % 14; x < W; x += 14) { P.rect(x, y, 6, 10, tone(L.shade, 0.7)); P.poly([[x, y], [x + 3, y - 3], [x + 6, y]], tone(L.shade, 0.7)); if (L.sk < 0.85 && r() < 0.5) P.rect(x + 1, y + 4, 4, 6, L.lamp, 0.85); }
        for (let k = 0; k < 8; k++) P.rect(20 + y + k * 2, y + 12 + k * 2, 3, 1, lit(L, [206, 146, 110], 1));
      }
      P.rect(0, 88, W, 12, lit(L, [150, 118, 88]));
      return { ground: 98, light: [24, 0], inside: false };
    },
    colossi(P, L, r) {   // two stone giants at a valley gate, the road between them
      P.vgrad(0, 0, W, 72, L.top, L.low);
      P.poly([[0, 70], [0, 30], [26, 40], [44, 56], [60, 70]], lerp3(L.low, [110, 100, 110], 0.5)); P.poly([[W, 70], [W, 26], [130, 42], [112, 58], [100, 70]], lerp3(L.low, [110, 100, 110], 0.5));
      P.rect(0, 70, W, 30, lit(L, [160, 140, 110])); P.poly([[70, 70], [90, 70], [120, 100], [40, 100]], lit(L, [186, 166, 130], 1));
      for (const x of [30, 130]) {
        const c = lit(L, [176, 160, 136], 1), s = lit(L, [130, 118, 104]);
        P.rect(x - 14, 80, 28, 7, s); P.rect(x - 9, 24, 18, 56, c); P.ell(x, 16, 7, 8.5, c); P.rect(x - 13, 28, 4, 34, c); P.rect(x + 9, 28, 4, 34, c);
        P.rect(x - 2, 62, 4, 18, s); P.rect(x + (x < 80 ? 5 : -9), 24, 4, 56, s);
      }
      return { ground: 96, light: [80, 8], inside: false };
    },
    steps(P, L, r) {   // a stepped mountain of brick with a long ramp, and the flat roofs round it
      P.vgrad(0, 0, W, 66, L.top, L.low); const c = [190, 152, 104];
      for (let k = 0; k < 5; k++) { const w = 116 - k * 22, y = 64 - k * 10; P.rect(80 - w / 2, y, w, 10, lit(L, tone(c, 0.88 + k * 0.03), 1)); P.rect(80 - w / 2, y + 9, w, 1, lit(L, tone(c, 0.6))); }
      P.poly([[73, 74], [87, 74], [84, 24], [76, 24]], lit(L, tone(c, 1.06), 1)); for (let y = 26; y < 74; y += 3) P.line(76 - (y - 24) * 0.06, y, 84 + (y - 24) * 0.06, y, lit(L, tone(c, 0.8)));
      P.rect(0, 62, W, 20, lit(L, [160, 132, 98])); for (let x = 9; x < W; x += 18) P.rect(x, 64 + (x % 5), 12, 18, lit(L, [168, 138, 102]));
      for (let x = 0; x < W; x += 18) { const h = 8 + (x * 3) % 6; P.rect(x, 82 - h, 16, h, lit(L, [176, 146, 108], 1)); P.rect(x + 6, 78, 4, 4, tone(L.shade, 0.7)); }
      P.rect(0, 82, W, 18, lit(L, [168, 140, 100]));
      return { ground: 96, light: L.sk < 0.5 ? [80, 24] : [30, 10], inside: false };
    },
    pillars(P, L, r) {   // a hall of carved pillars, open to the sky
      P.rect(0, 0, W, H, tone(lit(L, [190, 176, 150]), 0.5)); P.vgrad(0, 0, W, 9, L.top, L.low);
      for (let k = 0; k < 7; k++) {
        const x = 4 + k * 24; P.rect(x, 8, 11, 80, lit(L, [204, 190, 162], 1)); P.rect(x - 2, 6, 15, 4, lit(L, [214, 200, 172], 1));
        for (let y = 14; y < 84; y += 8) { P.rect(x + 2, y, 7, 2, lit(L, [150, 136, 110])); P.set(x + 4, y + 4, lit(L, [140, 126, 100])); P.set(x + 6, y + 4, lit(L, [140, 126, 100])); }
        P.shaft(x + 13, 9, 7, x + 17, 94, 12, L.sun, 0.24 * L.sk);
      }
      P.rect(0, 88, W, 12, lit(L, [172, 158, 132])); P.ell(80, 95, 30, 3, lerp3(L.top, [50, 70, 100], 0.5));
      return { ground: 94, light: [80, 0], inside: true, win: [0, 0, W, 9] };
    },
    terraces(P, L, r) {   // terraced fields stepping down a mountain into the clouds; a long stair
      P.vgrad(0, 0, W, 44, L.top, L.low);
      P.poly([[0, 44], [18, 30], [34, 40], [58, 24], [80, 42], [0, 44]], lerp3(L.low, [130, 130, 150], 0.5));
      P.vgrad(0, 42, W, 58, lerp3(L.low, [250, 250, 252], 0.55), lerp3(L.low, [236, 236, 244], 0.3));
      for (let k = 0; k < 24; k++) P.ell(r() * W, 46 + r() * 50, 16 + r() * 18, 4 + r() * 3, lerp3(L.low, [255, 255, 255], 0.6), 0.4);
      for (let j = 0; j < 7; j++) { const y = 40 + j * 9, x0 = 112 - j * 18; P.rect(x0, y, W - x0, 9, lit(L, tone(GRASS, 0.9 + (j % 2) * 0.1), 1)); P.rect(x0, y + 7, W - x0, 2, lit(L, tone(STONE, 0.8))); P.rect(x0 - 2, y, 2, 9, lit(L, tone(STONE, 0.7))); }
      for (let k = 0; k < 20; k++) P.rect(126 - k * 0.4, 40 + k * 3, 8, 2, lit(L, tone(STONE, 1.0), 1));
      for (const [x, y] of [[60, 66], [96, 48], [24, 88]]) { P.rect(x - 5, y - 6, 10, 6, lit(L, tone(STONE, 0.9), 1)); P.poly([[x - 7, y - 6], [x, y - 13], [x + 7, y - 6]], lit(L, [170, 140, 80], 1)); }
      return { ground: 98, light: [30, 10], inside: false };
    },
    treetown(P, L, r) {   // a town up in great trees: platforms, round houses, rope bridges
      P.vgrad(0, 0, W, H, lerp3(L.top, [50, 70, 50], 0.4), lerp3(L.low, [70, 90, 60], 0.4));
      const T = [22, 82, 140];
      for (const x of T) P.rect(x - 8, 0, 16, 100, lit(L, [92, 72, 56], 1));
      for (let k = 0; k + 1 < T.length; k++) for (const dy of [0, 4]) for (let x = T[k] + 18; x < T[k + 1] - 18; x++) { const t = (x - T[k] - 18) / (T[k + 1] - T[k] - 36); P.set(x, 40 + dy + Math.sin(t * Math.PI) * 6, lit(L, [190, 170, 130])); }
      for (const x of T) {
        P.rect(x - 18, 40, 36, 3, lit(L, WOOD, 1)); P.ell(x, 33, 12, 8, lit(L, [156, 124, 84], 1)); P.poly([[x - 15, 31], [x, 18], [x + 15, 31]], lit(L, [120, 110, 64], 1));
        P.rect(x - 2, 33, 4, 7, L.sk < 0.6 ? L.lamp : tone(DARKWOOD, 0.6)); P.line(x + 14, 43, x + 14, 90, lit(L, [190, 170, 130])); P.line(x + 17, 43, x + 17, 90, lit(L, [190, 170, 130]));
      }
      P.rect(0, 90, W, 10, lit(L, [70, 80, 50]));
      return { ground: 96, light: [80, 0], inside: false };
    },
    stilts(P, L, r) {   // round houses on stilts over a lake, a plank walk between them
      P.vgrad(0, 0, W, 50, L.top, L.low); P.rect(0, 48, W, 2, lerp3(L.low, [70, 84, 80], 0.6));
      P.vgrad(0, 50, W, 50, lerp3(L.low, [80, 100, 110], 0.5), lerp3(L.top, [24, 40, 52], 0.6));
      for (const x of [24, 74, 128]) {
        for (const dx of [-10, -3, 4, 11]) { P.line(x + dx, 52, x + dx, 72, lit(L, DARKWOOD)); P.line(x + dx, 72, x + dx, 90, lerp3(lit(L, DARKWOOD), L.top, 0.6), 0.5); }
        P.rect(x - 14, 50, 28, 3, lit(L, WOOD, 1)); P.rect(x - 11, 38, 22, 12, lit(L, [150, 120, 80], 1)); P.poly([[x - 16, 40], [x, 24], [x + 16, 40]], lit(L, [178, 152, 92], 1));
        P.rect(x - 3, 42, 6, 8, L.sk < 0.6 ? L.lamp : tone(DARKWOOD, 0.6));
        P.poly([[x - 16, 74], [x, 92], [x + 16, 74]], lerp3(lit(L, [178, 152, 92]), L.top, 0.7), 0.35);
      }
      P.rect(36, 51, 26, 2, lit(L, WOOD, 1)); P.rect(88, 51, 26, 2, lit(L, WOOD, 1));
      for (let k = 0; k < 30; k++) { const y = 60 + r() * 38, x = r() * W; P.line(x, y, x + 4 + r() * 6, y, lerp3(L.low, [255, 255, 255], 0.3), 0.4); }
      return { ground: 50, light: [134, 18], inside: false };
    },
    ringfort(P, L, r) {   // inside a ring of earth bank and palisade: a round house under thatch
      P.vgrad(0, 0, W, 52, L.top, L.low);
      P.poly([[0, 60], [W, 56], [W, 70], [0, 72]], lit(L, [96, 116, 66], 1));
      for (let x = 0; x < W; x += 3) P.rect(x, 42 + Math.sin(x * 0.05) * 2, 2, 16, lit(L, [112, 88, 62]));
      P.rect(58, 52, 44, 18, lit(L, [150, 122, 92], 1)); P.poly([[52, 54], [80, 22], [108, 54]], lit(L, [172, 142, 84], 1)); P.rect(76, 58, 8, 12, tone(L.shade, 0.6));
      for (let k = 0; k < 18; k++) P.set(80 + Math.sin(k * 0.7) * 3, 20 - k * 1.2, [180, 176, 170], 0.45);
      P.rect(0, 70, W, 30, lit(L, EARTH));
      return { ground: 94, light: [30, 14], inside: false };
    },
    giantwall(P, L, r) {   // a wall of stones bigger than houses, fitted without mortar; a corbelled gate
      P.vgrad(0, 0, W, 30, L.top, L.low);
      for (let y = 20; y < 90;) {
        const h = 10 + r() * 9;
        for (let x = -r() * 12; x < W;) { const w = 16 + r() * 24; P.poly([[x + r() * 2, y], [x + w, y + r() * 2], [x + w - r() * 2, y + h], [x, y + h - r() * 2]], lit(L, tone(STONE, 0.72 + r() * 0.3), 1)); P.line(x + w, y, x + w - 1, y + h, lit(L, tone(STONE, 0.45))); x += w; }
        P.line(0, y + h, W, y + h, lit(L, tone(STONE, 0.45))); y += h;
      }
      P.poly([[68, 90], [68, 52], [80, 38], [92, 52], [92, 90]], tone(L.shade, 0.55)); P.rect(62, 50, 36, 4, lit(L, tone(STONE, 1.0), 1));
      P.rect(0, 90, W, 10, lit(L, EARTH));
      return { ground: 96, light: [20, 10], inside: false };
    },
    cave(P, L, r) {   // a cave by firelight, its wall painted
      P.rect(0, 0, W, H, [28, 20, 16]);
      for (let k = 0; k < 46; k++) P.ell(r() * W, r() * 84, 10 + r() * 18, 6 + r() * 10, [58 + r() * 24, 44 + r() * 16, 34 + r() * 12], 0.5);
      P.rect(0, 86, W, 14, [44, 32, 26]);
      const ochre = [150, 56, 36];
      for (const [x, y, s] of [[60, 34, 1.1], [104, 28, 0.9], [130, 46, 0.7]]) beast(P, x, y, s, ochre);
      for (const [x, y] of [[36, 30], [42, 36], [150, 24]]) hand(P, x, y, ochre);
      P.glow(30, 86, 70, [255, 140, 60], 0.9); P.glow(30, 88, 20, [255, 220, 150], 0.9);
      return { ground: 94, light: [30, 84], inside: true, win: [0, 0, 0, 0] };
    },
  };

  // ---------------------------------------------------------------- the weather and the air
  // where the weather can be seen: outdoors the whole picture; indoors only through the window (or the open door)
  const pt = (a, r) => { if (!a.inside) return [r() * W, r() * H]; const [x, y, w, h] = a.win; return w ? [x + r() * w, y + r() * h] : null; };
  const AIR = {
    rain(P, L, r, a) { for (let k = 0; k < (a.inside ? 40 : 220); k++) { const q = pt(a, r); if (!q) return; P.line(q[0], q[1], q[0] - 1, q[1] + 3, [200, 210, 225], 0.45); } },
    snow(P, L, r, a) { for (let k = 0; k < (a.inside ? 30 : 140); k++) { const q = pt(a, r); if (!q) return; P.set(q[0], q[1], [250, 252, 255], 0.9); } },
    fog(P, L, r, a) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.set(x, y, lerp3(L.low, [220, 220, 216], 0.3), 0.18 + 0.2 * (y / H)); },
    // dust turning in the light: only near where the light comes in, and faint
    motes(P, L, r, a) { const [lx, ly] = a.light; for (let k = 0; k < 16; k++) { const x = lx + (r() - 0.3) * 40, y = ly + 10 + r() * 50; P.add(x, y, L.sun, 0.22); } },
    fireflies(P, L, r, a) { for (let k = 0; k < 24; k++) { const x = r() * W, y = 30 + r() * 60; P.glow(x, y, 3, [220, 255, 140], 0.7); } },
    stars(P, L, r, a) { const n = a.inside ? 8 : 60; for (let k = 0; k < n; k++) { const q = a.inside ? pt(a, r) : [r() * W, r() * 40]; if (!q) return; if (a.inside) q[1] = a.win[1] + r() * a.win[3] * 0.6; P.set(q[0], q[1], [230, 230, 255], 0.5 + r() * 0.5); } },
    wind(P, L, r, a) { for (let k = 0; k < 18; k++) { const x = r() * W, y = r() * 60; P.line(x, y, x + 10 + r() * 10, y - 1, [255, 255, 255], 0.25); } },
  };

  // ---------------------------------------------------------------- people and animals (silhouettes lit from one side)
  // x: the feet's centre, g: the ground line, h: height in pixels; opt: { sit, kneel, child, old, skirt, face (1 right, -1
  // left), arm: 'up' | 'out' | 'hold' | 'reach' | 'down', carry: true, hair: colour, col: clothes colour, robe (to the
  // ground), hood, staff (Phase 146f) }
  function person(P, L, x, g, h, opt) {
    const o = opt || {}, f = o.face || 1, sh = o.sit ? 0.62 : o.kneel ? 0.7 : 1, H0 = h * sh;
    const body = tone(o.col || [70, 60, 70], L.amb * 0.9 + 0.1), rim = lerp3(body, L.sun, 0.45), skin = lit(L, o.skin || [214, 170, 130]);
    const lx = L.lightX == null ? 1 : Math.sign(L.lightX - x) || 1;
    const head = h * 0.105, top = g - H0, stoop = o.old ? h * 0.08 * f : 0;
    // legs (or the seat)
    if (o.sit) { P.rect(x - h * 0.12, g - h * 0.28, h * 0.32 * f > 0 ? h * 0.32 : h * 0.32, h * 0.08, body); P.rect(x + (f > 0 ? h * 0.18 : -h * 0.22), g - h * 0.28, h * 0.06, h * 0.28, body); }
    else if (o.robe) P.poly([[x - h * 0.13, g - H0 * 0.8], [x + h * 0.13, g - H0 * 0.8], [x + h * 0.2, g], [x - h * 0.2, g]], body);
    else if (o.skirt) P.poly([[x - h * 0.16, g], [x - h * 0.08, g - H0 * 0.48], [x + h * 0.08, g - H0 * 0.48], [x + h * 0.16, g]], body);
    else { P.rect(x - h * 0.09, g - H0 * 0.46, h * 0.07, H0 * 0.46, body); P.rect(x + h * 0.02, g - H0 * 0.46, h * 0.07, H0 * 0.46, body); }
    // the trunk
    const ty = top + head * 2, tb = o.sit ? g - h * 0.28 : g - H0 * 0.46;
    P.poly([[x - h * 0.12 + stoop, ty], [x + h * 0.12 + stoop, ty], [x + h * 0.1, tb], [x - h * 0.1, tb]], body);
    // the arms
    const sx = x + stoop, ay = ty + h * 0.03, aw = Math.max(1, h * 0.05);
    const arm = (side, kind) => {
      const ex = sx + side * h * 0.13; let hx = ex, hy = ay + h * 0.3;
      if (kind === 'up') { hx = ex + side * h * 0.05; hy = ay - h * 0.26; }
      if (kind === 'out') { hx = ex + f * h * 0.3; hy = ay + h * 0.06; }
      if (kind === 'reach') { hx = ex + f * h * 0.26; hy = ay + h * 0.16; }
      if (kind === 'hold') { hx = sx + f * h * 0.08; hy = ay + h * 0.16; }
      for (let k = 0; k <= 8; k++) P.rect(mix(ex, hx, k / 8) - aw / 2, mix(ay, hy, k / 8), aw, aw, body);
      P.rect(hx - aw / 2, hy, aw, aw, skin);
    };
    arm(-1, o.arm2 || (o.arm === 'up' ? 'up' : 'down')); arm(1, o.arm || 'down');
    // the head and the hair
    P.ell(sx + f * h * 0.01, top + head, head * 0.85, head, skin);
    const HAIRS = [[58, 42, 30], [104, 74, 46], [38, 34, 32], [146, 104, 58], [86, 52, 34]];
    const hair = o.hair || (o.old ? [196, 196, 196] : HAIRS[Math.abs(Math.round(x * 7 + h * 3)) % HAIRS.length]);
    if (!o.hat) { P.ell(sx - f * h * 0.015, top + head * 0.62, head * 0.92, head * 0.7, tone(hair, L.amb * 0.9 + 0.1)); if (o.skirt && !o.child) P.rect(sx - f * head * 0.9 - (f > 0 ? head * 0.4 : 0), top + head * 0.8, head * 0.45, head * 1.4, tone(hair, L.amb * 0.9 + 0.1)); }
    if (o.hat) P.rect(sx - head * 1.3, top + head * 0.2, head * 2.6, head * 0.5, tone(o.hat, L.amb));
    if (o.hood) { P.ell(sx - f * head * 0.2, top + head * 0.9, head * 1.15, head * 1.25, body); P.ell(sx + f * head * 0.4, top + head * 1.1, head * 0.5, head * 0.62, skin); }
    if (o.staff) P.line(sx + f * h * 0.3, top - h * 0.08, sx + f * h * 0.3, g, lit(L, DARKWOOD));
    // rim light on the side toward the light
    for (let y = Math.floor(top); y < g; y++) for (let k = 0; k < 2; k++) {
      const xs = lx > 0 ? x + h * 0.14 - k : x - h * 0.14 + k; const c = P.get(xs, y);
      if (Math.abs(c[0] - body[0]) < 8 && Math.abs(c[1] - body[1]) < 8) P.set(xs, y, rim, 0.5);
    }
    if (o.carry) { P.ell(sx + f * h * 0.1, ay + h * 0.12, h * 0.1, h * 0.08, tone(o.carry === true ? [210, 200, 180] : o.carry, L.amb)); }
  }
  function dog(P, L, x, g, s, f) { const c = tone([110, 80, 50], L.amb); f = f || 1; P.ell(x, g - 5 * s, 7 * s, 3.5 * s, c); P.ell(x + f * 7 * s, g - 8 * s, 3 * s, 2.6 * s, c); P.rect(x + f * 8 * s, g - 11 * s, 1.5 * s, 3 * s, c); for (const dx of [-5, -2, 3, 5]) P.rect(x + dx * s, g - 3 * s, 1.4 * s, 3 * s, c); P.line(x - f * 7 * s, g - 6 * s, x - f * 10 * s, g - 10 * s, c); }
  function cat(P, L, x, g, s, f) { const c = tone([60, 56, 60], L.amb); f = f || 1; P.ell(x, g - 3 * s, 5 * s, 3 * s, c); P.ell(x + f * 5 * s, g - 6 * s, 2.4 * s, 2.2 * s, c); P.set(x + f * 4 * s, g - 9 * s, c); P.set(x + f * 6 * s, g - 9 * s, c); P.line(x - f * 5 * s, g - 3 * s, x - f * 9 * s, g - 8 * s, c); }
  function horse(P, L, x, g, s, f) { const c = tone([96, 66, 44], L.amb); f = f || 1; P.ell(x, g - 18 * s, 16 * s, 8 * s, c); P.poly([[x + f * 12 * s, g - 22 * s], [x + f * 22 * s, g - 34 * s], [x + f * 26 * s, g - 30 * s], [x + f * 18 * s, g - 18 * s]], c); for (const dx of [-12, -8, 8, 12]) P.rect(x + dx * s, g - 12 * s, 2.4 * s, 12 * s, c); P.line(x - f * 16 * s, g - 20 * s, x - f * 20 * s, g - 8 * s, c); }
  function goose(P, L, x, g, s, f) { const c = lit(L, [236, 236, 228]); f = f || 1; P.ell(x, g - 5 * s, 6 * s, 3.5 * s, c); P.line(x + f * 4 * s, g - 7 * s, x + f * 7 * s, g - 15 * s, c); P.line(x + f * 5 * s, g - 7 * s, x + f * 8 * s, g - 15 * s, c); P.rect(x + f * 8 * s, g - 15 * s, 3 * s, 1.4 * s, lit(L, [230, 140, 40])); }
  function sheep(P, L, x, g, s) { const c = lit(L, [226, 222, 210]); P.ell(x, g - 6 * s, 7 * s, 4.5 * s, c); P.ell(x + 7 * s, g - 7 * s, 2.5 * s, 2 * s, tone([60, 56, 56], L.amb)); for (const dx of [-4, 4]) P.rect(x + dx * s, g - 2 * s, 1.4 * s, 2 * s, tone([60, 56, 56], L.amb)); }
  function birds(P, L, r, n, y0) { for (let k = 0; k < n; k++) { const x = r() * W, y = y0 + r() * 20; P.line(x - 2, y, x, y + 1, tone(L.shade, 0.8)); P.line(x, y + 1, x + 2, y, tone(L.shade, 0.8)); } }

  // ---------------------------------------------------------------- things
  function table(P, L, x, y, w) { P.rect(x, y, w, 4, lit(L, WOOD, 1)); P.rect(x + 2, y + 4, 3, 16, lit(L, DARKWOOD)); P.rect(x + w - 5, y + 4, 3, 16, lit(L, DARKWOOD)); }
  function cups(P, L, x, y, n) { for (let k = 0; k < n; k++) { P.rect(x + k * 7, y - 4, 4, 4, lit(L, [220, 216, 206], 1)); P.set(x + k * 7 + 4, y - 3, lit(L, [220, 216, 206])); } }
  function steam(P, L, x, y) { for (let k = 0; k < 8; k++) P.set(x + Math.sin(k * 0.9) * 1.5, y - k * 1.5, [255, 255, 255], 0.25); }
  function bread(P, L, x, y) { P.ell(x, y - 2.5, 6, 3, lit(L, [196, 140, 70], 1)); P.line(x - 3, y - 4, x + 3, y - 4, lit(L, [160, 110, 60])); }
  function jug(P, L, x, y, flowers) { P.rect(x - 2, y - 7, 5, 7, lit(L, [90, 110, 140], 1)); if (flowers) for (let k = 0; k < 5; k++) { const fx = x - 3 + k * 1.6, fy = y - 10 - (k % 3) * 2; P.line(x, y - 7, fx, fy, lit(L, [70, 110, 50])); P.set(fx, fy, lit(L, [[230, 210, 80], [220, 90, 120], [240, 240, 240]][k % 3])); } }
  function candle(P, L, x, y, k) { P.rect(x, y - 5, 2, 5, [230, 220, 196]); P.set(x, y - 6, [255, 230, 150]); P.set(x + 1, y - 7, [255, 200, 110]); P.glow(x + 1, y - 6, 22 * (k || 1), L.lamp, 0.9); P.glow(x + 1, y - 6, 4, [255, 240, 200], 1); }
  function lantern(P, L, x, y) { P.rect(x - 2, y - 6, 5, 6, [60, 50, 40]); P.rect(x - 1, y - 5, 3, 4, [255, 220, 140]); P.glow(x, y - 3, 18, L.lamp, 0.8); }
  function fire(P, L, x, y, s) { s = s || 1; P.glow(x, y - 4 * s, 26 * s, [255, 140, 60], 0.9); for (let k = 0; k < 7; k++) P.poly([[x - 4 * s + k * s, y], [x - 3 * s + k * s, y - (5 + (k % 3) * 3) * s], [x - 2 * s + k * s, y]], k % 2 ? [255, 200, 90] : [255, 120, 40]); }
  function cradle(P, L, x, y) { P.ell(x, y - 5, 10, 6, lit(L, WOOD, 1)); P.rect(x - 10, y - 8, 20, 3, lit(L, [220, 210, 190])); P.line(x - 10, y, x + 10, y, lit(L, DARKWOOD)); }
  function barrel(P, L, x, y) { P.ell(x, y - 8, 6, 8, lit(L, WOOD, 1)); P.rect(x - 6, y - 12, 12, 1, lit(L, [80, 80, 86])); P.rect(x - 6, y - 5, 12, 1, lit(L, [80, 80, 86])); }
  function anvil(P, L, x, y) { const c = lit(L, [70, 70, 78]); P.rect(x - 6, y - 10, 12, 4, c); P.rect(x - 2, y - 6, 4, 6, c); P.rect(x - 5, y - 1, 10, 1, c); }
  function sparks(P, L, x, y, r) { for (let k = 0; k < 14; k++) { const a = r() * Math.PI, d = 3 + r() * 10; P.set(x + Math.cos(a) * d, y - Math.sin(a) * d, [255, 200, 90]); } P.glow(x, y, 10, [255, 170, 80], 0.7); }
  function kite(P, L, x, y, tx, ty) { P.poly([[x, y - 6], [x + 5, y], [x, y + 8], [x - 5, y]], lit(L, [200, 70, 60], 1)); P.line(x, y + 8, tx, ty, [230, 230, 230], 0.6); }
  function boat(P, L, x, y) { P.poly([[x - 18, y - 6], [x + 18, y - 6], [x + 12, y], [x - 12, y]], lit(L, WOOD)); P.rect(x - 1, y - 26, 2, 20, lit(L, DARKWOOD)); P.poly([[x + 1, y - 25], [x + 14, y - 10], [x + 1, y - 9]], lit(L, [220, 210, 190])); }
  function book(P, L, x, y) { P.rect(x - 5, y - 2, 10, 2, lit(L, [230, 224, 206], 1)); P.line(x, y - 2, x, y, lit(L, [120, 100, 80])); }
  function letter(P, L, x, y) { P.rect(x - 4, y - 6, 8, 6, lit(L, [236, 230, 214], 1)); for (let k = 0; k < 3; k++) P.line(x - 3, y - 5 + k * 2, x + 2, y - 5 + k * 2, lit(L, [120, 110, 120])); }
  function basket(P, L, x, y, fill) { P.ell(x, y - 3, 7, 4, lit(L, [170, 130, 80], 1)); if (fill) for (let k = 0; k < 5; k++) P.ell(x - 4 + k * 2, y - 6, 1.6, 1.4, lit(L, fill)); }
  function chair(P, L, x, y, f) { const c = lit(L, WOOD); f = f || 1; P.rect(x - 5, y - 10, 10, 2, c); P.rect(x - 5, y - 8, 2, 8, c); P.rect(x + 3, y - 8, 2, 8, c); P.rect(x - f * 5, y - 22, 2, 14, c); }
  function washline(P, L, y, r) { P.line(0, y, W, y + 3, [200, 200, 200], 0.7); for (let k = 0; k < 6; k++) { const x = 10 + k * 25 + r() * 6; P.rect(x, y + 1 + k * 0.5, 10, 12 + r() * 6, lit(L, [[230, 230, 230], [180, 200, 220], [220, 190, 190]][k % 3], 1)); } }
  function swing(P, L, x, y) { P.line(x - 6, 0, x - 6, y, lit(L, [200, 190, 160])); P.line(x + 6, 0, x + 6, y, lit(L, [200, 190, 160])); P.rect(x - 8, y, 16, 2, lit(L, WOOD)); }
  function crown(P, L, x, y) { P.poly([[x - 6, y], [x - 6, y - 5], [x - 3, y - 2], [x, y - 6], [x + 3, y - 2], [x + 6, y - 5], [x + 6, y]], [230, 190, 80]); }
  function floatlamps(P, L, r, n) { for (let k = 0; k < n; k++) { const x = r() * W, y = 70 + r() * 16; P.glow(x, y, 5, [255, 190, 110], 0.8); P.rect(x - 1, y - 1, 3, 2, [255, 230, 170]); } }
  function stones(P, L, x, y, n) { for (let k = 0; k < n; k++) P.ell(x + (k % 4) * 9, y - Math.floor(k / 4) * 5, 4.5, 2.6, lit(L, tone(STONE, 0.8 + (k % 3) * 0.08))); }
  // the deep memories' things: a running beast and a hand, in ochre on a cave wall (Phase 146f)
  function beast(P, x, y, s, c) { P.ell(x, y, 11 * s, 4.5 * s, c, 0.85); P.ell(x + 11 * s, y - 3 * s, 3.5 * s, 2.5 * s, c, 0.85); P.line(x + 12 * s, y - 5 * s, x + 16 * s, y - 11 * s, c, 0.8); P.line(x + 10 * s, y - 5 * s, x + 11 * s, y - 12 * s, c, 0.8); for (const [dx, k] of [[-8, -1], [-5, 1], [6, -1], [9, 1]]) P.line(x + dx * s, y + 3 * s, x + (dx + k * 4) * s, y + 10 * s, c, 0.8); P.line(x - 11 * s, y - 1 * s, x - 15 * s, y + 3 * s, c, 0.8); }
  function hand(P, x, y, c) { P.glow(x, y, 8, c, 0.5); for (let k = 0; k < 4; k++) P.line(x - 3 + k * 2, y - 2, x - 4 + k * 2.4, y - 7, [44, 32, 26]); P.ell(x, y, 3, 3, [44, 32, 26]); P.line(x + 3, y, x + 6, y - 3, [44, 32, 26]); }

  // ---------------------------------------------------------------- the memories
  // each: [place, hour, line, paint(P, L, r, at)] — at = the place's anchors. Every line is someone's moment, plain.
  const M = [];
  // the sixth argument is the depth of a deep memory (Phase 146f): 1 the time of the crowns, 2 the long middle, 3 the oldest
  const mem = (place, hour, air, line, paint, old) => M.push({ place, hour, air, line, paint, old: old | 0 });
  const ppl = (g) => g;
  mem('kitchen', 'morning', 'motes', 'Shutters open. Someone\'s hands set out two cups, and then, after a moment, a third.', (P, L, r, a) => { table(P, L, 60, a.ground - 14, 56); cups(P, L, 70, a.ground - 14, 3); steam(P, L, 71, a.ground - 18); bread(P, L, 104, a.ground - 14); person(P, L, 40, a.ground + 6, 46, { skirt: true, arm: 'reach', face: 1, hair: [80, 56, 40], col: [120, 90, 80] }); });
  mem('orchard', 'afternoon', 'motes', 'A child asleep in the long grass under an apple tree. Someone has put a hat over her face.', (P, L, r, a) => { P.ell(74, a.ground - 4, 22, 5, tone([150, 100, 96], L.amb)); P.ell(54, a.ground - 6, 5, 4.5, lit(L, [214, 170, 130])); P.ell(54, a.ground - 9, 9, 3, lit(L, [206, 176, 104])); P.rect(46, a.ground - 10, 16, 2, lit(L, [190, 160, 96])); P.ell(94, a.ground - 3, 4, 3, tone([150, 100, 96], L.amb)); basket(P, L, 108, a.ground, [200, 60, 50]); });
  mem('river', 'dusk', null, 'Two boys skimming stones. One of them is much better at it and is pretending not to be.', (P, L, r, a) => { person(P, L, 50, a.ground, 30, { child: true, arm: 'out', face: 1, col: [80, 80, 110] }); person(P, L, 74, a.ground, 32, { child: true, arm: 'down', face: 1, col: [110, 70, 60] }); for (let k = 0; k < 4; k++) P.ell(100 + k * 12, 64 + k * 0.5, 3 - k * 0.4, 0.8, [230, 230, 240], 0.6); });
  mem('workshop', 'lamp', null, 'A cooper fitting the last hoop, very late. He taps it down and listens to the barrel ring.', (P, L, r, a) => { candle(P, L, 140, a.ground - 24, 1.4); barrel(P, L, 100, a.ground); person(P, L, 120, a.ground, 46, { arm: 'reach', face: -1, col: [90, 70, 60], hair: [60, 50, 40] }); });
  mem('bedroom', 'night', 'stars', 'A cradle rocked with one foot while both hands keep sewing.', (P, L, r, a) => { candle(P, L, 60, a.ground - 18, 1.2); cradle(P, L, 40, a.ground); person(P, L, 60, a.ground, 46, { sit: true, skirt: true, arm: 'hold', arm2: 'hold', face: -1, col: [100, 80, 110] }); });
  mem('street', 'rain', 'rain', 'Running for a doorway, two heads under one coat.', (P, L, r, a) => { person(P, L, 70, a.ground, 44, { arm: 'up', face: 1, col: [70, 60, 60] }); person(P, L, 80, a.ground, 40, { skirt: true, arm: 'up', face: 1, col: [110, 80, 90] }); P.poly([[62, a.ground - 46], [92, a.ground - 44], [88, a.ground - 38], [64, a.ground - 40]], tone([60, 50, 50], L.amb)); });
  mem('plaza', 'night', 'stars', 'Lamps set floating on the basin, thousands of them. A hand lets one go, and does not let go of another hand.', (P, L, r, a) => { floatlamps(P, L, r, 30); person(P, L, 70, a.ground, 40, { skirt: true, arm: 'out', face: 1, col: [120, 100, 140] }); person(P, L, 84, a.ground, 42, { arm: 'hold', face: -1, col: [80, 80, 100] }); });
  mem('field', 'noon', 'motes', 'Harvest. A jug of something cold goes down the row of reapers, everyone drinking from the same side.', (P, L, r, a) => { for (let k = 0; k < 4; k++) person(P, L, 30 + k * 30, a.ground, 40 - (k % 2) * 3, { arm: k === 1 ? 'up' : 'down', face: k % 2 ? -1 : 1, hat: [200, 180, 120], col: [140, 120, 100] }); jug(P, L, 59, a.ground - 32); });
  mem('shore', 'morning', 'wind', 'A woman stands in the shallows with her skirts held up, laughing at how cold it is.', (P, L, r, a) => { person(P, L, 76, a.ground - 10, 42, { skirt: true, arm: 'out', arm2: 'out', face: 1, hair: [150, 100, 60], col: [180, 160, 140] }); for (let k = 0; k < 10; k++) P.set(70 + r() * 14, a.ground - 10 + r() * 2, [255, 255, 255], 0.7); });
  mem('hill', 'afternoon', 'wind', 'A kite, made badly, flying anyway.', (P, L, r, a) => { person(P, L, 60, a.ground - 18, 30, { child: true, arm: 'up', face: 1, col: [90, 110, 140] }); kite(P, L, 120, 20, 62, a.ground - 44); });
  mem('snowlane', 'snow', 'snow', 'Footprints in new snow, one large set and one small, and the small ones jumping into the large.', (P, L, r, a) => { for (let k = 0; k < 7; k++) { P.ell(60 + k * 8, 96 - k * 4, 2.4, 1.2, [180, 190, 214]); P.ell(66 + k * 8, 98 - k * 4, 1.4, 0.8, [180, 190, 214]); } person(P, L, 118, 70, 30, { face: 1, col: [90, 70, 60] }); person(P, L, 126, 70, 18, { child: true, face: 1, col: [150, 60, 60] }); });
  mem('doorway', 'dusk', null, 'Someone waiting in a doorway with a lamp, though the road is empty.', (P, L, r, a) => { person(P, L, 80, a.ground, 52, { skirt: true, arm: 'hold', face: 1, col: [60, 50, 60] }); lantern(P, L, 86, a.ground - 30); });
  mem('market', 'morning', null, 'A stall-keeper gives a child the good pear, after the child asked for the bruised one.', (P, L, r, a) => { person(P, L, 70, a.ground, 46, { arm: 'out', face: 1, hat: [120, 90, 60], col: [100, 90, 80] }); person(P, L, 100, a.ground, 26, { child: true, arm: 'reach', face: -1, col: [140, 110, 80] }); });
  mem('kitchen', 'lamp', null, 'Bread rising under a cloth. A finger pressed into it, to see.', (P, L, r, a) => { candle(P, L, 100, a.ground - 14, 1.3); table(P, L, 50, a.ground - 14, 64); P.ell(80, a.ground - 18, 12, 5, lit(L, [230, 220, 200], 1)); person(P, L, 66, a.ground + 6, 44, { arm: 'reach', face: 1, col: [110, 90, 70] }); });
  mem('wood', 'afternoon', 'motes', 'A man carrying an old dog home in his arms.', (P, L, r, a) => { person(P, L, 80, a.ground, 48, { arm: 'hold', arm2: 'hold', face: 1, col: [80, 70, 60], carry: [120, 90, 60] }); });
  mem('bedroom', 'dawn', 'motes', 'A girl reads aloud while her grandmother braids her hair, and corrects her without looking.', (P, L, r, a) => { person(P, L, 70, a.ground, 30, { sit: true, child: true, face: 1, hair: [120, 80, 40], col: [150, 120, 160] }); book(P, L, 80, a.ground - 18); person(P, L, 58, a.ground, 44, { old: true, skirt: true, arm: 'reach', face: 1, hair: [210, 210, 210], col: [90, 90, 100] }); });
  mem('river', 'night', 'fireflies', 'Fishing by lantern. Nothing is biting. Neither of them minds.', (P, L, r, a) => { lantern(P, L, 60, a.ground - 4); person(P, L, 50, a.ground, 36, { sit: true, arm: 'out', face: 1, col: [60, 60, 70] }); person(P, L, 76, a.ground, 30, { sit: true, child: true, arm: 'out', face: 1, col: [90, 70, 70] }); P.line(62, a.ground - 20, 110, 66, [200, 200, 200], 0.4); });
  mem('workshop', 'morning', null, 'A smith\'s sparks, and a child just out of their reach, watching.', (P, L, r, a) => { anvil(P, L, 100, a.ground); sparks(P, L, 100, a.ground - 12, r); person(P, L, 118, a.ground, 48, { arm: 'up', face: -1, col: [70, 60, 56] }); person(P, L, 60, a.ground, 26, { child: true, face: 1, col: [150, 120, 90] }); });
  mem('field', 'dusk', null, 'The last furrow as the light goes. The horse knows the way home and turns before it is told.', (P, L, r, a) => { horse(P, L, 70, a.ground, 1, -1); person(P, L, 104, a.ground, 42, { arm: 'out', face: -1, col: [80, 70, 60] }); });
  mem('kitchen', 'lamp', null, 'A chair kept by the fire for someone. The cat sleeps in it.', (P, L, r, a) => { fire(P, L, 9, 72); chair(P, L, 40, a.ground, -1); cat(P, L, 40, a.ground - 10, 1, 1); });
  mem('bedroom', 'lamp', null, 'A letter read twice, put in the fire, and pulled out again.', (P, L, r, a) => { candle(P, L, 66, a.ground - 18, 1.3); person(P, L, 90, a.ground, 46, { sit: true, skirt: true, arm: 'hold', arm2: 'hold', face: -1, col: [80, 70, 90] }); letter(P, L, 84, a.ground - 30); });
  mem('street', 'noon', null, 'A goose chasing a grown man across a yard, and the whole street out to watch.', (P, L, r, a) => { person(P, L, 70, a.ground, 46, { arm: 'up', arm2: 'out', face: -1, col: [100, 80, 70] }); goose(P, L, 96, a.ground, 1.4, -1); for (let k = 0; k < 4; k++) person(P, L, 120 + k * 9, a.ground - 6, 30, { face: -1, col: [110 - k * 10, 90, 80] }); });
  mem('hall', 'lamp', null, 'Torchlight in a long hall, and a song with more verses than anyone remembers, so everybody makes them up.', (P, L, r, a) => { for (let k = 0; k < 6; k++) person(P, L, 20 + k * 24, a.ground, 34 + (k % 3) * 4, { sit: k % 2 === 0, arm: k === 2 ? 'up' : 'down', face: k < 3 ? 1 : -1, col: [70, 50, 40] }); });
  mem('hill', 'morning', null, 'Three people building a wall of stones with no mortar, one stone at a time, arguing about every one.', (P, L, r, a) => { stones(P, L, 40, a.ground - 6, 12); for (let k = 0; k < 3; k++) person(P, L, 34 + k * 30, a.ground - 2, 40, { arm: k === 1 ? 'hold' : 'out', face: k === 2 ? -1 : 1, col: [110, 100, 80] }); });
  mem('hall', 'lamp', null, 'A crown too big for the boy under it. He keeps pushing it up out of his eyes.', (P, L, r, a) => { person(P, L, 80, a.ground, 34, { child: true, arm: 'up', face: 1, col: [120, 40, 50] }); crown(P, L, 80, a.ground - 30); });
  mem('shore', 'dusk', null, 'Nets spread to dry, and someone mending one with a needle made of bone.', (P, L, r, a) => { for (let x = 20; x < 140; x += 4) P.line(x, 70, x + 6, 88, [90, 80, 70], 0.5); for (let y = 72; y < 88; y += 4) P.line(20, y, 140, y, [90, 80, 70], 0.5); person(P, L, 110, a.ground, 36, { sit: true, arm: 'reach', face: -1, col: [80, 70, 60] }); });
  mem('orchard', 'morning', null, 'Picking from the top of a ladder, and throwing the apples down to someone who catches almost all of them.', (P, L, r, a) => { P.line(56, a.ground, 64, 30, lit(L, WOOD)); P.line(62, a.ground, 70, 30, lit(L, WOOD)); person(P, L, 66, 40, 30, { arm: 'up', face: 1, col: [120, 100, 80] }); person(P, L, 100, a.ground, 40, { skirt: true, arm: 'up', arm2: 'up', face: -1, col: [150, 120, 100] }); P.ell(84, 50, 2, 2, [200, 60, 50]); });
  mem('kitchen', 'noon', null, 'Flour on the table, flour on the floor, flour on a small boy who is very proud.', (P, L, r, a) => { table(P, L, 50, a.ground - 14, 60); for (let k = 0; k < 120; k++) P.set(30 + r() * 100, a.ground - 16 + r() * 22, [240, 236, 226], 0.7); person(P, L, 84, a.ground + 4, 28, { child: true, arm: 'up', face: 1, col: [220, 216, 206] }); });
  mem('deck', 'morning', 'wind', 'Land, seen first by the youngest aboard, who has been told to shout it and does.', (P, L, r, a) => { P.poly([[0, 50], [20, 46], [50, 48], [70, 50]], lerp3(L.low, [80, 100, 90], 0.5)); person(P, L, 60, a.ground - 18, 28, { child: true, arm: 'out', face: -1, col: [140, 120, 90] }); person(P, L, 90, a.ground - 18, 44, { arm: 'hold', face: -1, col: [80, 80, 90] }); });
  mem('plaza', 'dusk', null, 'Children running between the pillars of the colonnade, counting, losing count, starting again.', (P, L, r, a) => { for (let k = 0; k < 3; k++) person(P, L, 30 + k * 40, a.ground - 30, 22, { child: true, arm: k === 1 ? 'up' : 'out', face: k % 2 ? -1 : 1, col: [[160, 80, 80], [80, 120, 160], [140, 140, 80]][k] }); });
  mem('bedroom', 'morning', null, 'Sun on a quilt, and a very old man asleep in it, smiling at something.', (P, L, r, a) => { P.ell(82, 58, 4, 4, lit(L, [210, 180, 150])); P.ell(80, 56, 4, 2, lit(L, [230, 230, 230])); });
  mem('field', 'afternoon', 'motes', 'Lying on your back in stubble, watching birds go over, not going anywhere.', (P, L, r, a) => { birds(P, L, r, 9, 8); P.ell(80, a.ground - 3, 14, 3, tone([100, 90, 110], L.amb)); P.ell(68, a.ground - 4, 3, 3, lit(L, [214, 170, 130])); });
  mem('street', 'snow', 'snow', 'A snowball thrown at a closed window, which opens.', (P, L, r, a) => { person(P, L, 60, a.ground, 30, { child: true, arm: 'up', face: 1, col: [120, 50, 50] }); P.rect(68, 34, 7, 8, [255, 210, 140]); P.ell(70, 38, 2, 2, lit(L, [214, 170, 130])); });
  mem('workshop', 'afternoon', 'motes', 'A loom, and a weaver singing to it under her breath, in time with the shuttle.', (P, L, r, a) => { P.rect(40, 40, 50, 4, lit(L, WOOD)); P.rect(40, 40, 3, 40, lit(L, DARKWOOD)); P.rect(87, 40, 3, 40, lit(L, DARKWOOD)); for (let x = 44; x < 88; x += 2) P.line(x, 44, x, 70, lit(L, [190, 140, 120]), 0.7); P.rect(44, 60, 44, 10, lit(L, [160, 80, 70])); person(P, L, 66, a.ground, 40, { sit: true, skirt: true, arm: 'reach', arm2: 'reach', face: -1, col: [110, 90, 120] }); });
  mem('river', 'noon', null, 'Washing day. Someone falls in, and comes up holding the sheet that got away.', (P, L, r, a) => { person(P, L, 50, a.ground, 40, { skirt: true, arm: 'out', face: 1, col: [150, 120, 120] }); person(P, L, 90, 76, 22, { arm: 'up', arm2: 'up', face: -1, col: [100, 100, 120] }); P.rect(80, 64, 22, 8, [240, 240, 236]); });
  mem('doorway', 'morning', null, 'A door left open for the morning, and a hen walking in as if she lived there.', (P, L, r, a) => { P.ell(80, a.ground - 4, 4, 3, lit(L, [170, 110, 60], 1)); P.ell(83, a.ground - 7, 2, 2, lit(L, [170, 110, 60], 1)); P.set(84, a.ground - 9, [200, 40, 40]); });
  mem('wood', 'dusk', 'fireflies', 'A path home through the trees, and somebody walking it slower than they need to, so it lasts.', (P, L, r, a) => { person(P, L, 80, a.ground - 6, 36, { skirt: true, face: 1, col: [80, 70, 90] }); person(P, L, 88, a.ground - 6, 38, { arm: 'hold', face: -1, col: [70, 70, 80] }); });
  mem('kitchen', 'dawn', null, 'The first one up, in the dark, raking the ashes to find the red still in them.', (P, L, r, a) => { fire(P, L, 9, 72, 0.6); person(P, L, 30, a.ground, 32, { kneel: true, arm: 'reach', face: -1, col: [70, 60, 60] }); });
  mem('shore', 'noon', null, 'A small boat pulled up the sand by everyone, all of them pulling different ways.', (P, L, r, a) => { boat(P, L, 70, a.ground - 6); for (let k = 0; k < 4; k++) person(P, L, 96 + k * 12, a.ground, 38, { arm: 'out', face: -1, col: [100 + k * 10, 90, 80] }); });
  mem('hill', 'dusk', 'stars', 'Sheep coming down off the hill in the last light, and the dog doing all the work.', (P, L, r, a) => { for (let k = 0; k < 7; k++) sheep(P, L, 30 + k * 14, a.ground - 10 + (k % 2) * 4, 0.9); dog(P, L, 140, a.ground - 6, 1, -1); });
  mem('market', 'afternoon', null, 'Two old women at a stall, haggling for sport, both of them knowing the price.', (P, L, r, a) => { person(P, L, 60, a.ground, 40, { old: true, skirt: true, arm: 'out', face: 1, col: [100, 80, 90] }); person(P, L, 86, a.ground, 42, { old: true, skirt: true, arm: 'out', face: -1, col: [80, 90, 100] }); });
  mem('bedroom', 'rain', 'rain', 'Rain on the roof, and two children under one blanket telling each other something forbidden.', (P, L, r, a) => { P.ell(100, 62, 24, 8, lit(L, [150, 96, 90])); P.ell(92, 58, 3, 3, lit(L, [214, 170, 130])); P.ell(104, 58, 3, 3, lit(L, [214, 170, 130])); });
  mem('street', 'dusk', null, 'Lamplighters going down the street together, and the street coming on behind them, one lamp at a time.', (P, L, r, a) => { for (let k = 0; k < 4; k++) { const x = 20 + k * 36; P.rect(x, 50, 2, a.ground - 50, lit(L, [50, 50, 56])); if (k < 3) { P.glow(x + 1, 50, 14, L.lamp, 0.8); P.rect(x - 1, 46, 4, 4, [255, 220, 150]); } } person(P, L, 130, a.ground, 44, { arm: 'up', face: -1, col: [70, 70, 80] }); });
  mem('orchard', 'dusk', null, 'Cider pressed in the yard, and the wasps getting there before anyone.', (P, L, r, a) => { barrel(P, L, 60, a.ground); barrel(P, L, 76, a.ground); for (let k = 0; k < 10; k++) P.set(50 + r() * 40, a.ground - 20 + r() * 10, [240, 200, 60]); person(P, L, 100, a.ground, 44, { arm: 'reach', face: -1, col: [120, 90, 70] }); });
  mem('plaza', 'morning', null, 'A wedding crossing the white square, and the bride\'s mother the one crying.', (P, L, r, a) => { person(P, L, 64, a.ground - 26, 40, { skirt: true, face: 1, col: [240, 240, 236] }); person(P, L, 76, a.ground - 26, 42, { face: 1, col: [70, 70, 90] }); person(P, L, 40, a.ground - 26, 38, { skirt: true, arm: 'hold', face: 1, col: [110, 80, 110] }); });
  mem('kitchen', 'afternoon', null, 'A jar of honey dropped, and nobody moving to clean it up because the baby has found it.', (P, L, r, a) => { P.ell(80, a.ground + 2, 14, 3, lit(L, [230, 170, 50])); P.ell(78, a.ground - 4, 6, 5, tone([210, 200, 190], L.amb)); P.ell(76, a.ground - 10, 4, 4, lit(L, [214, 170, 130])); person(P, L, 40, a.ground, 46, { skirt: true, arm: 'up', face: 1, col: [120, 100, 90] }); });
  mem('field', 'morning', 'fog', 'Mist on the low field, and a horse standing in it, only its back showing, like a boat.', (P, L, r, a) => { horse(P, L, 90, a.ground + 4, 1, 1); for (let y = a.ground - 16; y < H; y++) for (let x = 0; x < W; x++) P.set(x, y, lerp3(L.low, [226, 226, 222], 0.4), clamp(0.55 + (y - a.ground + 16) * 0.05, 0, 0.96)); });
  mem('deck', 'night', 'stars', 'A sailor teaching another the names of the stars, and making half of them up.', (P, L, r, a) => { person(P, L, 60, a.ground - 18, 42, { arm: 'up', face: 1, col: [60, 60, 70] }); person(P, L, 78, a.ground - 18, 40, { face: 1, col: [70, 60, 60] }); lantern(P, L, 30, a.ground - 18); });
  mem('workshop', 'lamp', null, 'A potter at the wheel late, and the pot going wrong, and starting it again.', (P, L, r, a) => { candle(P, L, 130, a.ground - 24, 1.3); P.ell(80, a.ground - 18, 10, 3, lit(L, [120, 110, 100], 1)); P.rect(76, a.ground - 28, 8, 10, lit(L, [170, 110, 80], 1)); person(P, L, 98, a.ground, 40, { sit: true, arm: 'reach', arm2: 'reach', face: -1, col: [100, 90, 80] }); });
  mem('river', 'afternoon', null, 'A boy dared to jump from the bridge, standing on the rail for a long time first.', (P, L, r, a) => { P.rect(0, 40, W, 4, lit(L, STONE)); for (let x = 10; x < W; x += 30) P.rect(x, 44, 4, 12, lit(L, STONE)); person(P, L, 80, 40, 24, { child: true, arm: 'out', arm2: 'out', face: 1, col: [200, 190, 170] }); });
  mem('snowlane', 'night', 'snow', 'Singers going door to door on a winter night, and a door opening, and the warm coming out.', (P, L, r, a) => { P.rect(76, 52, 10, 14, [255, 200, 120]); P.glow(80, 60, 30, [255, 180, 100], 0.7); for (let k = 0; k < 4; k++) person(P, L, 40 + k * 12, 90, 30 + (k % 2) * 6, { arm: 'hold', face: 1, col: [90 - k * 10, 60, 60] }); lantern(P, L, 36, 70); });
  mem('bedroom', 'dusk', null, 'Someone trying on a coat that belonged to someone else, in a mirror, for a long time.', (P, L, r, a) => { P.rect(110, 20, 20, 50, tone([150, 160, 170], L.amb)); P.rect(112, 22, 16, 46, lerp3(L.low, [200, 200, 210], 0.6)); person(P, L, 120, 70, 36, { face: -1, col: [80, 60, 50] }); person(P, L, 92, a.ground, 46, { face: 1, col: [80, 60, 50] }); });
  mem('hall', 'lamp', null, 'A dog asleep under a long table, with every foot at it giving him a little of something.', (P, L, r, a) => { table(P, L, 20, a.ground - 20, 120); dog(P, L, 80, a.ground, 1.3, 1); for (let k = 0; k < 5; k++) person(P, L, 30 + k * 25, a.ground, 36, { sit: true, face: k % 2 ? -1 : 1, col: [70, 50, 40] }); });
  mem('orchard', 'noon', null, 'A swing on the oldest tree, and a grown woman on it, going higher than she has since she was small.', (P, L, r, a) => { swing(P, L, 80, 64); person(P, L, 80, 64, 34, { sit: true, skirt: true, arm: 'up', arm2: 'up', face: 1, col: [150, 100, 120] }); });
  mem('shore', 'dawn', null, 'An old man walking the tideline every morning, picking up whatever the sea has written.', (P, L, r, a) => { person(P, L, 80, a.ground - 6, 44, { old: true, arm: 'reach', face: 1, col: [80, 80, 90] }); basket(P, L, 70, a.ground - 6); });
  mem('street', 'morning', null, 'A shop shutter going up, and the shopkeeper\'s first customer already waiting, as every day.', (P, L, r, a) => { person(P, L, 60, a.ground, 46, { arm: 'up', arm2: 'up', face: 1, col: [100, 90, 80] }); person(P, L, 94, a.ground, 44, { old: true, face: -1, col: [80, 80, 90] }); });
  mem('wood', 'noon', 'motes', 'A woman gathering moss for a wound, and talking to the wood while she does it, politely.', (P, L, r, a) => { person(P, L, 80, a.ground, 34, { kneel: true, skirt: true, arm: 'reach', face: 1, col: [80, 100, 80] }); basket(P, L, 96, a.ground, [90, 140, 70]); });
  mem('kitchen', 'night', null, 'A child up after bedtime, at the top of the stairs, listening to the grown-ups laugh.', (P, L, r, a) => { candle(P, L, 110, a.ground - 14, 1.6); table(P, L, 90, a.ground - 14, 50); for (let k = 0; k < 3; k++) person(P, L, 96 + k * 18, a.ground + 4, 38, { sit: true, face: k % 2 ? -1 : 1, col: [80, 60, 60] }); for (let k = 0; k < 5; k++) P.rect(10 + k * 8, 40 + k * 8, 10, 3, lit(L, WOOD)); person(P, L, 24, 52, 20, { sit: true, child: true, face: 1, col: [220, 220, 220] }); });
  mem('field', 'dusk', 'fireflies', 'A proposal in a hayfield, and the answer taking a long time because she is laughing.', (P, L, r, a) => { person(P, L, 70, a.ground, 30, { kneel: true, arm: 'out', face: 1, col: [80, 70, 70] }); person(P, L, 90, a.ground, 44, { skirt: true, arm: 'up', face: -1, col: [180, 150, 150] }); });
  mem('plaza', 'night', null, 'Someone alone at the edge of the basin, saying a name over a lamp, and letting it go.', (P, L, r, a) => { floatlamps(P, L, r, 8); person(P, L, 80, a.ground, 40, { kneel: true, arm: 'reach', face: 1, col: [70, 60, 80] }); });
  mem('workshop', 'noon', null, 'The first pair of shoes an apprentice ever made, and the master turning them over and over, saying nothing, which is praise.', (P, L, r, a) => { person(P, L, 70, a.ground, 46, { old: true, arm: 'hold', face: 1, col: [90, 70, 60] }); person(P, L, 104, a.ground, 38, { arm: 'down', face: -1, col: [120, 100, 80] }); P.ell(78, a.ground - 26, 3, 2, lit(L, [90, 60, 40])); });
  mem('bedroom', 'night', 'stars', 'A mother asleep sitting up, the baby asleep on her, the candle burning down.', (P, L, r, a) => { candle(P, L, 40, a.ground - 16, 0.8); person(P, L, 90, a.ground, 44, { sit: true, skirt: true, arm: 'hold', arm2: 'hold', face: -1, col: [90, 80, 110] }); P.ell(84, a.ground - 26, 4, 3, lit(L, [230, 220, 210])); });
  mem('hill', 'noon', 'wind', 'A shepherd\'s girl with a pipe cut from a reed, playing the same four notes to the whole valley.', (P, L, r, a) => { person(P, L, 70, a.ground - 16, 30, { sit: true, child: true, arm: 'hold', arm2: 'hold', face: 1, col: [150, 130, 90] }); for (let k = 0; k < 4; k++) sheep(P, L, 100 + k * 14, a.ground - 4 + (k % 2) * 3, 0.8); });
  mem('river', 'dawn', 'fog', 'Ferrying someone across in the mist, and neither of them speaking, and that being right.', (P, L, r, a) => { P.poly([[50, 66], [100, 66], [94, 72], [56, 72]], lit(L, DARKWOOD)); person(P, L, 60, 66, 36, { arm: 'out', face: 1, col: [70, 70, 80] }); person(P, L, 88, 66, 28, { sit: true, face: -1, col: [90, 80, 90] }); });
  mem('doorway', 'rain', 'rain', 'Watching the rain from a doorstep with a cup in both hands, glad to be in, sorry for the ones out.', (P, L, r, a) => { person(P, L, 80, a.ground, 34, { sit: true, arm: 'hold', arm2: 'hold', face: 1, col: [100, 90, 90] }); steam(P, L, 86, a.ground - 24); });
  mem('market', 'dusk', null, 'Packing up the stall at the end of the day, giving what won\'t keep to whoever is still there.', (P, L, r, a) => { person(P, L, 60, a.ground, 44, { arm: 'out', face: 1, col: [110, 90, 80] }); basket(P, L, 80, a.ground - 30, [200, 80, 60]); person(P, L, 96, a.ground, 36, { old: true, arm: 'reach', face: -1, col: [80, 70, 80] }); });
  mem('kitchen', 'morning', 'motes', 'A recipe being taught, and the teacher\'s hands doing it too fast to follow, and both of them laughing.', (P, L, r, a) => { table(P, L, 44, a.ground - 14, 72); P.ell(70, a.ground - 16, 8, 3, lit(L, [236, 220, 190])); person(P, L, 56, a.ground + 4, 44, { old: true, skirt: true, arm: 'reach', face: 1, col: [100, 80, 80] }); person(P, L, 100, a.ground + 4, 40, { skirt: true, arm: 'hold', face: -1, col: [140, 110, 120] }); });
  mem('orchard', 'dawn', 'motes', 'Blossom on everything, and a beekeeper walking slow among it in a veil, like a bride.', (P, L, r, a) => { for (let k = 0; k < 120; k++) P.set(r() * W, r() * 60, [255, 236, 240], 0.8); person(P, L, 80, a.ground, 44, { arm: 'hold', face: 1, col: [220, 216, 200], hat: [230, 230, 220] }); });
  mem('snowlane', 'snow', 'snow', 'Sledging down the one hill, over and over, till dark, and nobody calling them in.', (P, L, r, a) => { P.poly([[0, 70], [W, 96], [W, 100], [0, 100]], [220, 226, 240]); P.rect(70, 74, 16, 3, lit(L, WOOD)); person(P, L, 78, 74, 22, { sit: true, child: true, arm: 'up', face: 1, col: [160, 50, 50] }); });
  mem('wood', 'night', 'fireflies', 'A fire in a clearing, and a story told so well that the teller frightens herself.', (P, L, r, a) => { fire(P, L, 80, a.ground); for (let k = 0; k < 4; k++) person(P, L, 44 + k * 24 + (k > 1 ? 16 : 0), a.ground, 32, { sit: true, face: k > 1 ? -1 : 1, arm: k === 0 ? 'up' : 'down', col: [70, 60, 60] }); });
  mem('hall', 'lamp', null, 'Someone very old being given the best seat, and refusing it, and taking it.', (P, L, r, a) => { chair(P, L, 80, a.ground, 1); person(P, L, 66, a.ground, 40, { old: true, arm: 'out', face: 1, col: [90, 80, 80] }); person(P, L, 100, a.ground, 44, { arm: 'out', face: -1, col: [110, 70, 60] }); });
  mem('field', 'rain', 'rain', 'Getting the hay in before the rain, and not quite, and laughing about it anyway.', (P, L, r, a) => { for (let k = 0; k < 3; k++) P.ell(40 + k * 40, a.ground - 6, 14, 8, lit(L, [190, 170, 100])); for (let k = 0; k < 3; k++) person(P, L, 60 + k * 30, a.ground, 40, { arm: 'up', face: 1, col: [100, 90, 80] }); });
  mem('plaza', 'afternoon', null, 'A boy with his ear to the root of the great tree, trying to hear the dead say their names, and hearing his own blood.', (P, L, r, a) => {
    for (let x = -10; x < 116; x++) { const t = (x + 10) / 126, top = 100 - Math.sin(t * Math.PI) * 44 - t * 6, th = 22 + Math.sin(t * Math.PI) * 10; for (let y = Math.floor(top); y < Math.min(H, top + th); y++) { const u = (y - top) / th; P.set(x, y, lerp3(lit(L, [206, 212, 222], 1), lit(L, [120, 124, 140]), u * u)); } }
    for (let k = 0; k < 5; k++) { let y = 70 + k * 5; for (let x = 0; x < 110; x++) { y += Math.sin(x * 0.4 + k) * 0.5; const t = (x + 10) / 126, top = 100 - Math.sin(t * Math.PI) * 44 - t * 6; if (y > top + 2 && y < top + 20) P.set(x, y, [200, 170, 250], 0.55); } }
    person(P, L, 122, a.ground, 26, { kneel: true, child: true, arm: 'reach', face: -1, col: [120, 90, 70] }); });
  mem('bedroom', 'morning', null, 'Packing a bag to leave home, and the mother putting in one more thing when nobody is looking.', (P, L, r, a) => { P.rect(90, a.ground - 14, 24, 14, lit(L, [120, 90, 60], 1)); person(P, L, 120, a.ground, 46, { skirt: true, arm: 'reach', face: -1, col: [90, 80, 100] }); });
  mem('deck', 'dusk', null, 'A ship coming home, and someone on the quay who has been there every evening for a month.', (P, L, r, a) => { P.rect(0, 60, 40, 12, lit(L, STONE)); person(P, L, 20, 60, 30, { skirt: true, arm: 'up', face: 1, col: [80, 70, 90] }); person(P, L, 100, a.ground - 18, 42, { arm: 'up', face: -1, col: [70, 70, 80] }); });
  mem('street', 'night', 'stars', 'Walking someone home, and the long way round, and both pretending it is the short way.', (P, L, r, a) => { person(P, L, 74, a.ground, 42, { skirt: true, face: 1, col: [110, 90, 110] }); person(P, L, 86, a.ground, 44, { arm: 'hold', face: -1, col: [70, 70, 80] }); lantern(P, L, 92, a.ground - 22); });

  // ---------------------------------------------------------------- the deep memories (Phase 146f)
  // The owner, 7 Dec 2026: "if its been collecting memories for 10 thousand years have it at random show memories from
  // times long lost to time including entirely different buildings, structures etc. Things that no longer exist in this
  // world, erased by time." Canon: the Canopy has held every soul that died within the Anchor's reach for ten thousand
  // years (Vol V §3); the Long Octave of "eight crowned realms" before the Synod's year 0 (Series Bible, Part V); the
  // Weeping Plaza "laid, they say, in the time of the crowns, before the Reckoning, by masons who were paid in nothing but
  // supper for forty years" (the Moot clerk's history); "I have catalogued the deaths of nine civilizations. Not one of
  // them went quietly, and not one of them wrote down the reason" (Sable's note, Vol I §1.4). So the deep memories are of
  // ages and peoples nobody remembers, and none is named. The last argument is the depth: 1, the time of the crowns;
  // 2, the long middle of the Octave; 3, the oldest. [PROPOSED: every place, scene and line.]
  // the time of the crowns
  mem('crownhall', 'afternoon', 'motes', 'A page asleep on the steps below a throne, and the queen stepping over him rather than wake him.', (P, L, r, a) => { P.ell(66, 61, 9, 3, tone([70, 60, 110], L.amb)); P.ell(57, 59, 3, 3, lit(L, [214, 170, 130])); person(P, L, 96, 64, 40, { skirt: true, robe: true, arm: 'out', face: -1, col: [110, 40, 60] }); crown(P, L, 96, 26); }, 1);
  mem('crownhall', 'lamp', null, 'Banners being taken down from a great hall\'s walls by lamplight, one at a time, and folded very carefully.', (P, L, r, a) => { lantern(P, L, 120, a.ground - 30); person(P, L, 40, a.ground, 44, { arm: 'up', face: 1, col: [80, 70, 70] }); P.line(30, a.ground - 44, 30, 8, lit(L, WOOD)); person(P, L, 104, a.ground, 40, { skirt: true, arm: 'hold', arm2: 'hold', face: -1, col: [90, 80, 110] }); P.rect(96, a.ground - 24, 18, 6, lit(L, [150, 40, 40], 1)); }, 1);
  mem('crownhall', 'morning', 'motes', 'A crowning seen from the very back of the crowd, over a great many hats.', (P, L, r, a) => { person(P, L, 80, 58, 22, { robe: true, face: 1, col: [200, 180, 120] }); crown(P, L, 80, 37); for (let k = 0; k < 16; k++) { const x = 4 + k * 10 + r() * 4, y = a.ground - 4 - r() * 6; P.ell(x, y - 10, 6, 7, tone([60 + r() * 50, 50 + r() * 30, 50 + r() * 30], L.amb)); P.rect(x - 7, y - 16, 14, 3, tone([50 + r() * 60, 40 + r() * 40, 40], L.amb)); } }, 1);
  mem('works', 'dusk', null, 'Masons at their supper on a half-laid square of white marble. The supper is the pay. Nobody seems to mind tonight.', (P, L, r, a) => { fire(P, L, 96, a.ground - 4, 0.8); for (let k = 0; k < 5; k++) person(P, L, 70 + k * 14 + (k > 1 ? 14 : 0), a.ground, 30, { sit: true, arm: k % 2 ? 'hold' : 'out', face: k < 2 ? 1 : -1, col: [100 + k * 8, 90, 80] }); bread(P, L, 82, a.ground - 4); }, 1);
  mem('works', 'morning', 'motes', 'An old mason teaching a boy to set a marble slab by the sound it makes when it beds down.', (P, L, r, a) => { P.rect(84, a.ground - 6, 22, 6, lit(L, [236, 232, 240], 1)); person(P, L, 76, a.ground, 40, { old: true, kneel: true, arm: 'reach', face: 1, col: [110, 100, 90] }); person(P, L, 116, a.ground, 26, { child: true, kneel: true, arm: 'reach', face: -1, col: [120, 90, 70] }); }, 1);
  mem('works', 'noon', null, 'A treadwheel crane, two men walking inside the wheel, and a white block going up very slowly into the sun.', (P, L, r, a) => { person(P, L, 30, 54, 18, { arm: 'out', face: 1, col: [100, 80, 70] }); person(P, L, 38, 54, 18, { arm: 'out', face: 1, col: [80, 70, 60] }); person(P, L, 110, a.ground, 34, { arm: 'up', face: -1, col: [110, 90, 70] }); }, 1);
  mem('canals', 'night', 'stars', 'Lamp-boats going down a canal between tall houses with green bulb roofs, and somebody singing in every one.', (P, L, r, a) => { for (const [x, y] of [[30, 80], [80, 86], [130, 92]]) { P.poly([[x - 14, y - 3], [x + 14, y - 3], [x + 10, y], [x - 10, y]], lit(L, DARKWOOD)); lantern(P, L, x + 8, y - 4); person(P, L, x - 4, y - 3, 16, { arm: 'up', face: 1, col: [90, 80, 100] }); } }, 1);
  mem('canals', 'morning', null, 'A woman lowering a basket on a rope from a high window to a boat, and the boatman putting bread in it.', (P, L, r, a) => { P.line(52, 34, 52, 74, [210, 200, 170]); basket(P, L, 52, 78); person(P, L, 52, 34, 14, { skirt: true, arm: 'out', face: 1, col: [130, 70, 70] }); P.poly([[40, 80], [86, 80], [80, 86], [46, 86]], lit(L, DARKWOOD)); person(P, L, 66, 80, 22, { arm: 'reach', face: -1, col: [80, 90, 110] }); }, 1);
  mem('canals', 'rain', 'rain', 'Two children under a little arched bridge, out of the rain, counting the boats.', (P, L, r, a) => { P.rect(56, 62, 50, 2, lit(L, tone(STONE, 0.8))); person(P, L, 72, 70, 18, { child: true, sit: true, arm: 'out', face: 1, col: [120, 80, 70] }); person(P, L, 86, 70, 17, { child: true, sit: true, skirt: true, face: 1, col: [80, 110, 120] }); boat(P, L, 130, 88); }, 1);
  mem('aqueduct', 'afternoon', 'motes', 'A shepherd lying in the shade of a great water-bridge, listening to the water go over his head.', (P, L, r, a) => { P.ell(70, a.ground - 3, 18, 4, tone([110, 90, 70], L.amb)); P.ell(52, a.ground - 5, 4, 4, lit(L, [214, 170, 130])); P.line(88, a.ground - 2, 104, a.ground - 18, lit(L, DARKWOOD)); for (let k = 0; k < 5; k++) sheep(P, L, 112 + k * 9, a.ground - (k % 2) * 3, 0.8); }, 1);
  mem('aqueduct', 'dawn', null, 'Workers on top of the arches, walking the empty channel, sweeping out the leaves before the water is let in.', (P, L, r, a) => { for (const x of [40, 78, 116]) person(P, L, x, 22, 16, { arm: 'reach', face: 1, col: [100, 90, 80] }); P.line(48, 22, 52, 12, lit(L, WOOD)); }, 1);
  mem('aqueduct', 'dusk', null, 'A family walking home along the road under the arches, the smallest one riding on the father\'s shoulders.', (P, L, r, a) => { person(P, L, 70, a.ground, 40, { arm: 'up', face: 1, col: [90, 80, 70] }); person(P, L, 70, a.ground - 36, 16, { child: true, sit: true, face: 1, col: [140, 90, 70] }); person(P, L, 92, a.ground, 38, { skirt: true, face: 1, col: [120, 90, 100] }); person(P, L, 52, a.ground, 24, { child: true, arm: 'out', face: 1, col: [80, 100, 80] }); }, 1);
  mem('domes', 'dawn', 'motes', 'From a rooftop, a city of white domes, and every bell-tower in it beginning to ring at once for the morning.', (P, L, r, a) => { person(P, L, 40, a.ground, 30, { robe: true, arm: 'out', face: 1, col: [120, 100, 140] }); for (let k = 0; k < 4; k++) for (let j = 1; j < 4; j++) P.set(19 + k * 40 + (k % 2) * 6 + j * 3, 14 + (k % 3) * 5 - j, [255, 240, 200], 0.5); }, 1);
  mem('domes', 'noon', null, 'Washing laid out to dry on a flat white roof, and a cat asleep on the warmest sheet.', (P, L, r, a) => { for (let k = 0; k < 5; k++) P.rect(14 + k * 28, a.ground - 6, 22, 4, lit(L, [[240, 240, 236], [200, 170, 120], [150, 180, 200]][k % 3], 1)); cat(P, L, 102, a.ground - 6, 1, -1); }, 1);
  mem('domes', 'dusk', null, 'Two old men on a roof terrace, arguing about which bell is out of tune, and both of them wrong.', (P, L, r, a) => { person(P, L, 66, a.ground, 34, { old: true, robe: true, arm: 'up', face: 1, col: [90, 80, 110] }); person(P, L, 96, a.ground, 34, { old: true, robe: true, arm: 'out', face: -1, col: [120, 90, 70] }); }, 1);
  mem('domes', 'night', 'stars', 'A girl on a rooftop pointing out the stars to her brother, naming every one, and making half of them up.', (P, L, r, a) => { person(P, L, 70, a.ground, 28, { child: true, skirt: true, arm: 'up', face: 1, col: [130, 100, 140] }); person(P, L, 86, a.ground, 22, { child: true, sit: true, face: 1, col: [90, 110, 120] }); }, 1);
  // the long middle of the Octave
  mem('cliff', 'dusk', null, 'Lamps being lit in doorways cut into a red cliff, one row after another, all the way up.', (P, L, r, a) => { person(P, L, 46, 34, 10, { arm: 'reach', face: 1, col: [110, 80, 70] }); candle(P, L, 50, 33, 0.6); person(P, L, 90, a.ground, 30, { robe: true, arm: 'up', face: -1, col: [150, 120, 70] }); }, 2);
  mem('cliff', 'morning', null, 'A boy climbing the cut steps of the cliff with a water jar on his head, not spilling any.', (P, L, r, a) => { person(P, L, 72, 66, 16, { child: true, arm: 'up', face: 1, col: [180, 150, 100] }); P.ell(72, 48, 3, 3, lit(L, [170, 110, 80], 1)); }, 2);
  mem('cliff', 'afternoon', 'wind', 'Cloth hung to dry from every ledge of a cliff city, red and yellow, all of it blowing one way.', (P, L, r, a) => { for (const y of [36, 52, 68]) for (let x = 8; x < W; x += 22) P.poly([[x, y], [x + 10, y - 1], [x + 14, y + 6], [x + 3, y + 8]], lit(L, (x / 22) % 2 < 1 ? [190, 60, 44] : [220, 180, 60], 1)); }, 2);
  mem('colossi', 'morning', 'motes', 'A caravan passing between two stone giants at a valley gate. The beasts do not look up. The children do.', (P, L, r, a) => { for (let k = 0; k < 3; k++) horse(P, L, 60 + k * 22, a.ground - k * 6, 0.55, 1); person(P, L, 108, a.ground - 4, 18, { child: true, arm: 'up', face: -1, col: [150, 110, 80] }); person(P, L, 46, a.ground, 26, { robe: true, hood: true, face: 1, col: [120, 100, 80] }); }, 2);
  mem('colossi', 'dusk', null, 'A man on a ladder against a stone giant\'s foot, re-cutting a worn toe, as his father did.', (P, L, r, a) => { P.line(36, 86, 46, 60, lit(L, WOOD)); P.line(40, 86, 50, 60, lit(L, WOOD)); person(P, L, 46, 74, 18, { arm: 'reach', face: -1, col: [110, 90, 70] }); }, 2);
  mem('colossi', 'snow', 'snow', 'Snow on the shoulders of two stone giants, and a shepherd sheltering between their feet.', (P, L, r, a) => { for (const x of [30, 130]) { P.rect(x - 13, 26, 26, 3, [244, 246, 252]); P.ell(x, 9, 6, 2, [244, 246, 252]); } P.rect(0, 70, W, 30, [226, 230, 240]); person(P, L, 74, a.ground, 26, { robe: true, hood: true, staff: true, arm: 'out', face: 1, col: [100, 80, 70] }); sheep(P, L, 92, a.ground, 0.8); }, 2);
  mem('steps', 'night', 'stars', 'A fire on the top of a stepped mountain of brick, and the whole city out on its roofs to watch it lit.', (P, L, r, a) => { fire(P, L, 80, 24, 0.8); for (let k = 0; k < 9; k++) person(P, L, 8 + k * 18, 70 - (k * 3) % 6, 10, { arm: k % 3 ? 'down' : 'up', face: k < 4 ? 1 : -1, col: [70, 60, 60] }); }, 2);
  mem('steps', 'noon', null, 'Brick-makers laying out a thousand bricks to dry in rows under the sun. Someone has pressed a word into the wet clay of one.', (P, L, r, a) => { for (let y = 86; y < 98; y += 4) for (let x = 6; x < W - 10; x += 8) P.rect(x, y, 6, 2, lit(L, [170, 110, 80], 1)); person(P, L, 60, 86, 28, { kneel: true, arm: 'reach', face: 1, col: [200, 180, 150] }); person(P, L, 120, 86, 30, { arm: 'hold', face: -1, col: [180, 150, 120] }); }, 2);
  mem('steps', 'dawn', 'motes', 'A slow line of people going up the long ramp with baskets of grain on their heads, singing the same four notes.', (P, L, r, a) => { for (let k = 0; k < 6; k++) { const y = 72 - k * 8, x = 80 + (k % 2 ? 1 : -1); person(P, L, x, y, 9, { arm: 'up', face: 1, col: [180, 160, 130] }); P.ell(x, y - 10, 2.5, 1.5, lit(L, [200, 170, 90], 1)); } }, 2);
  mem('pillars', 'noon', 'motes', 'A hall of carved pillars with no roof, and a child running between them, faster than the light can follow.', (P, L, r, a) => { person(P, L, 92, a.ground, 26, { child: true, arm: 'out', arm2: 'up', face: 1, col: [200, 170, 110] }); }, 2);
  mem('pillars', 'dusk', null, 'An old woman sweeping between pillars carved with faces, and talking to each face as she goes.', (P, L, r, a) => { person(P, L, 70, a.ground, 38, { old: true, skirt: true, robe: true, arm: 'reach', face: 1, col: [110, 90, 100] }); P.line(84, a.ground - 18, 92, a.ground, lit(L, WOOD)); P.ell(93, a.ground - 1, 4, 1.5, lit(L, [190, 170, 110])); }, 2);
  mem('pillars', 'morning', null, 'A wedding between the pillars, the two of them standing in a shaft of light that somebody has timed exactly.', (P, L, r, a) => { P.shaft(66, 9, 24, 66, 94, 30, L.sun, 0.35); person(P, L, 74, a.ground, 42, { robe: true, arm: 'hold', face: 1, col: [220, 210, 190] }); person(P, L, 86, a.ground, 44, { robe: true, arm: 'hold', face: -1, col: [120, 60, 50] }); }, 2);
  mem('terraces', 'morning', 'fog', 'Fields stepping down a mountain into the clouds, and a girl running down the long stair to be first to the bottom.', (P, L, r, a) => { person(P, L, 124, 76, 14, { child: true, skirt: true, arm: 'out', face: -1, col: [190, 60, 60] }); }, 2);
  mem('terraces', 'afternoon', null, 'Harvest on the high fields, everybody in a line, and somebody\'s grandmother setting the pace.', (P, L, r, a) => { for (let k = 0; k < 6; k++) person(P, L, 104 + k * 9, 66, 12, { kneel: k % 2 === 0, old: k === 0, skirt: k % 2 === 1, arm: 'reach', face: -1, col: [140 + k * 10, 110, 80] }); }, 2);
  mem('terraces', 'dusk', null, 'A man rebuilding a fallen field-wall stone by stone, alone, because tomorrow is the planting.', (P, L, r, a) => { stones(P, L, 80, 92, 7); person(P, L, 70, a.ground, 34, { kneel: true, arm: 'reach', face: 1, col: [120, 100, 80] }); }, 2);
  mem('treetown', 'dusk', 'fireflies', 'A town built up in the trees, rope bridges between the houses, and a mother calling her children in from one landing to the next.', (P, L, r, a) => { person(P, L, 92, 40, 18, { skirt: true, arm: 'out', face: -1, col: [120, 80, 90] }); person(P, L, 58, 46, 10, { child: true, arm: 'up', face: 1, col: [90, 110, 80] }); }, 2);
  mem('treetown', 'morning', 'motes', 'A baby being lowered in a basket on a rope from the high houses to the ground, laughing the whole way down.', (P, L, r, a) => { P.line(60, 41, 60, 74, [210, 200, 170]); basket(P, L, 60, 78); P.ell(60, 73, 2.5, 2.5, lit(L, [214, 170, 130])); person(P, L, 68, a.ground, 34, { skirt: true, arm: 'up', face: -1, col: [130, 110, 80] }); }, 2);
  mem('treetown', 'night', 'stars', 'Lanterns all along a rope bridge for a wedding, and the two of them crossing it very carefully, holding hands.', (P, L, r, a) => { for (let x = 42; x < 64; x += 5) lantern(P, L, x, 40 + Math.sin((x - 40) / 24 * Math.PI) * 6); person(P, L, 48, 44, 14, { robe: true, arm: 'out', face: 1, col: [220, 210, 190] }); person(P, L, 56, 46, 14, { robe: true, arm: 'out', face: 1, col: [120, 60, 50] }); }, 2);
  // the oldest
  mem('stilts', 'dawn', 'fog', 'Houses on stilts over a lake, mist on the water, and a boy fishing from a doorway with his feet in the lake.', (P, L, r, a) => { person(P, L, 74, a.ground, 14, { child: true, sit: true, face: 1, col: [150, 120, 90] }); P.line(80, 44, 96, 70, [220, 220, 210]); }, 3);
  mem('stilts', 'noon', null, 'A girl running along the walk over the water with a fish held up in both hands for somebody to see.', (P, L, r, a) => { person(P, L, 98, a.ground, 18, { child: true, skirt: true, arm: 'up', face: 1, col: [170, 140, 100] }); P.ell(98, a.ground - 22, 3.5, 1.4, lit(L, [200, 210, 220], 1)); }, 3);
  mem('stilts', 'night', 'stars', 'Fires in the round houses over the lake, and their reflections, and somebody rowing home between them.', (P, L, r, a) => { for (const x of [24, 74, 128]) { P.glow(x, 44, 14, [255, 150, 70], 0.8); P.glow(x, 82, 10, [255, 150, 70], 0.4); } P.poly([[92, 84], [116, 84], [112, 88], [96, 88]], lit(L, DARKWOOD)); person(P, L, 104, 84, 12, { sit: true, arm: 'out', face: -1, col: [70, 60, 60] }); }, 3);
  mem('ringfort', 'rain', 'rain', 'Inside the ring of the earth bank, cattle being driven in out of the rain, and a dog doing most of the work.', (P, L, r, a) => { for (let k = 0; k < 3; k++) horse(P, L, 40 + k * 26, a.ground - k * 2, 0.5, 1); dog(P, L, 120, a.ground, 0.9, -1); person(P, L, 140, a.ground, 30, { hood: true, robe: true, staff: true, face: -1, col: [80, 70, 60] }); }, 3);
  mem('ringfort', 'dusk', null, 'Smoke going up from a round house\'s thatch, and a woman on the bank watching the road, waiting for somebody.', (P, L, r, a) => { person(P, L, 130, 58, 18, { skirt: true, robe: true, face: 1, col: [110, 80, 70] }); }, 3);
  mem('ringfort', 'morning', null, 'Children rolling down the inside of the great earth bank, climbing up, and rolling down again.', (P, L, r, a) => { P.ell(40, 78, 6, 3, tone([140, 100, 70], L.amb)); P.ell(52, 74, 3, 3, lit(L, [214, 170, 130])); person(P, L, 110, 76, 16, { child: true, arm: 'up', face: -1, col: [100, 120, 80] }); person(P, L, 130, 72, 15, { child: true, arm: 'out', face: 1, col: [150, 100, 80] }); }, 3);
  mem('giantwall', 'afternoon', 'motes', 'Forty people on ropes hauling one stone the size of a house, and a child riding on top of it, being told to get off.', (P, L, r, a) => { P.rect(96, 70, 40, 22, lit(L, tone(STONE, 0.95), 1)); person(P, L, 116, 70, 12, { child: true, arm: 'up', face: -1, col: [150, 100, 80] }); for (let k = 0; k < 8; k++) person(P, L, 10 + k * 10, a.ground, 20, { arm: 'out', face: 1, col: [120 + k * 6, 100, 80] }); P.line(10, a.ground - 13, 96, 80, [200, 180, 140]); }, 3);
  mem('giantwall', 'dusk', null, 'A gate in a wall of giant stones, and a sentry asleep in it, his spear leaning on the doorpost.', (P, L, r, a) => { person(P, L, 80, 90, 22, { sit: true, face: 1, col: [100, 80, 60] }); P.line(90, 90, 92, 60, lit(L, DARKWOOD)); P.poly([[90, 60], [92, 54], [94, 60]], lit(L, [170, 170, 176], 1)); }, 3);
  mem('giantwall', 'noon', null, 'Somebody pressing a palm flat against a giant stone in the wall, as if to feel whether it is warm.', (P, L, r, a) => { person(P, L, 118, a.ground, 38, { robe: true, hood: true, arm: 'reach', face: -1, col: [150, 120, 90] }); }, 3);
  mem('cave', 'lamp', null, 'By firelight, somebody painting a running beast on the cave wall with a red hand, and everybody else holding their breath.', (P, L, r, a) => { person(P, L, 54, a.ground, 40, { arm: 'up', face: 1, col: [96, 70, 50] }); for (let k = 0; k < 3; k++) person(P, L, 96 + k * 16, a.ground, 30, { sit: true, face: -1, col: [80, 60, 44] }); }, 3);
  mem('cave', 'lamp', null, 'A hand pressed to the rock and red blown over it, and then the hand lifted away, and left there.', (P, L, r, a) => { hand(P, 96, 50, [170, 60, 40]); person(P, L, 110, a.ground, 40, { arm: 'reach', face: -1, col: [96, 70, 50] }); }, 3);
  mem('cave', 'lamp', null, 'A small child asleep on a pile of furs at the back of a cave, under the painted beasts.', (P, L, r, a) => { P.ell(110, a.ground - 4, 22, 6, [110, 86, 62]); P.ell(104, a.ground - 8, 8, 3, tone([90, 70, 50], L.amb)); P.ell(97, a.ground - 9, 2.6, 2.6, lit(L, [214, 170, 130])); }, 3);
  mem('shore', 'dawn', 'fog', 'People in skins pushing a dugout boat into the water, very early, with no word said.', (P, L, r, a) => { P.poly([[60, 74], [118, 74], [112, 80], [66, 80]], lit(L, DARKWOOD)); for (let k = 0; k < 3; k++) person(P, L, 54 + k * 26, 84, 30, { arm: 'reach', face: 1, col: [120, 96, 70] }); }, 3);
  mem('hill', 'night', 'stars', 'A whole people asleep on a hillside under the stars, nobody keeping watch, nothing yet to watch for.', (P, L, r, a) => { for (let k = 0; k < 14; k++) { const x = 8 + k * 11 + r() * 4, y = 74 + (k % 3) * 6; P.ell(x, y, 5, 2, tone([100, 86, 70], L.amb)); P.ell(x - 5, y - 1, 1.6, 1.6, lit(L, [214, 170, 130])); } fire(P, L, 80, 86, 0.4); }, 3);
  // ---------------------------------------------------------------- painting one
  const cache = {};
  function paint(i) {
    if (cache[i]) return cache[i];
    const m = M[i], L = Object.assign({}, LIGHT[m.hour]), P = Painter(), r = seeded(1000 + i * 7919);
    const a = PLACES[m.place](P, L, r); L.lightX = a.light[0];
    if (m.air && AIR[m.air] && m.air !== 'motes' && m.air !== 'fireflies') AIR[m.air](P, L, r, a);
    m.paint(P, L, r, a);
    if (m.air === 'motes' || m.air === 'fireflies') AIR[m.air](P, L, r, a);
    // the whole picture as memory keeps it: softened, the edges going
    const out = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 3, q = (y * W + x) * 4, b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 6;
      out[q] = P.d[o] + b; out[q + 1] = P.d[o + 1] + b; out[q + 2] = P.d[o + 2] + b; out[q + 3] = 255;
    }
    return (cache[i] = out);
  }

  // ---------------------------------------------------------------- the water: the viewer
  const VW = 192, VH = 132, SC = 3;   // the oval of water, at the game's pixel, drawn three times up
  const LILAC = [168, 136, 230];
  const ui = { open: false, i: -1, t0: 0, raf: 0, drop: null, done: null };
  const reduce = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  function frameAt(cv, i, t, drop) {
    const g = cv.getContext('2d'), img = g.createImageData(VW, VH), D = img.data, src = paint(i);
    // a deep memory (146f) comes up from further down: slower, fainter, its colours gone to old gold, silt rising past it
    const old = (M[i] && M[i].old) | 0;
    const T = 8.2, fin = clamp((t - 0.9 - 0.45 * old) / (1.4 + 0.8 * old), 0, 1), fout = drop ? clamp(1 - (t - drop.t) / 1.6, 0, 1) : 1, vis = fin * fin * (3 - 2 * fin) * fout * (1 - 0.06 * old);
    const amp = reduce() ? 0 : 0.6 + 2.6 * (1 - fin) + (drop ? 2.2 * clamp((t - drop.t) / 0.8, 0, 1) : 0);
    const cx = VW / 2, cy = VH / 2;
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const u = (x + 0.5 - cx) / (VW * 0.47), v = (y + 0.5 - cy) / (VH * 0.45), r2 = u * u + v * v, q = (y * VW + x) * 4;
      if (r2 > 1) { D[q + 3] = 0; continue; }
      // the water itself: near black, lilac where the light comes up from the pool
      const edge = clamp((1 - r2) / (0.35 + 0.12 * old), 0, 1);
      let wr = 14 + 40 * (1 - r2) * (0.5 + 0.5 * Math.sin(t * 0.7)), wg = 10 + 28 * (1 - r2), wb = 28 + 70 * (1 - r2);
      // the picture, through the moving surface
      let dx = Math.sin(y * 0.21 + t * 1.9) * amp + Math.sin(y * 0.07 - t * 0.8) * amp * 0.6, dy = Math.sin(x * 0.17 + t * 1.3) * amp * 0.4;
      if (drop && !reduce()) { const dd = Math.hypot(x - drop.x, y - drop.y), ring = (t - drop.t) * 46, w = Math.exp(-Math.pow((dd - ring) / 4, 2)); dx += (x - drop.x) / (dd + 1) * w * 5; dy += (y - drop.y) / (dd + 1) * w * 5; }
      const sx = clamp(Math.round((x - (VW - W) / 2) + dx), 0, W - 1), sy = clamp(Math.round((y - (VH - H) / 2) + dy), 0, H - 1);
      const inPic = x >= (VW - W) / 2 - 4 && x < (VW + W) / 2 + 4 && y >= (VH - H) / 2 - 4 && y < (VH + H) / 2 + 4;
      const s = (sy * W + sx) * 4;
      let pr = src[s], pg = src[s + 1], pb = src[s + 2];
      // memory's colour: toward lilac, a little faded, darker at the edges where it goes back into the water
      const lum = (pr * 0.3 + pg * 0.59 + pb * 0.11) / 255;
      pr = mix(pr, LILAC[0] * (0.25 + lum), 0.32); pg = mix(pg, LILAC[1] * (0.25 + lum), 0.32); pb = mix(pb, LILAC[2] * (0.25 + lum), 0.32);
      if (old) { const g0 = lum * 255, k0 = 0.15 * old; pr = mix(pr, g0 * 1.06 + 10, k0); pg = mix(pg, g0 * 0.97 + 6, k0); pb = mix(pb, g0 * 0.76, k0); }
      const k = vis * edge * (inPic ? 1 : 0) * (0.86 + 0.14 * Math.sin(t * 1.1 + x * 0.05));
      let R = mix(wr, pr, k), Gc = mix(wg, pg, k), B = mix(wb, pb, k);
      // the frond-shadows drifting over it, and the glints on the surface
      const fs = Math.sin((x + y * 0.3) * 0.09 + t * 0.35) * Math.sin(x * 0.031 - t * 0.21);
      if (fs > 0.55) { R *= 0.72; Gc *= 0.72; B *= 0.78; }
      // a few glints where the surface catches the light: scattered, each lasting a moment
      const gx = x >> 1, gy = y >> 1, gt = Math.floor(t * 2.5 + ((gx * 7 + gy * 13) % 5) * 0.2);
      let hq = (gx * 374761393 + gy * 668265263 + gt * 2246822519) >>> 0; hq = Math.imul(hq ^ (hq >>> 13), 1274126177) >>> 0;
      if (((hq ^ (hq >>> 16)) >>> 0) / 4294967296 > 0.9965 && r2 < 0.8) { R += 80; Gc += 72; B += 100; }
      const bt = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 8;
      D[q] = R + bt; D[q + 1] = Gc + bt; D[q + 2] = B + bt; D[q + 3] = Math.round(255 * clamp((1 - r2) / 0.06, 0, 1));
    }
    // motes turning in the light above the water
    for (let n = 0; n < 9; n++) {
      const mx = Math.round(cx + Math.sin(t * 0.3 + n * 1.7) * VW * 0.32), my = Math.round(cy + Math.cos(t * 0.23 + n * 2.3) * VH * 0.3), q = (my * VW + mx) * 4;
      if (D[q + 3]) { D[q] += 70; D[q + 1] += 60; D[q + 2] += 90; }
    }
    // silt, rising slowly past a deep memory
    for (let n = 0; n < 10 * old; n++) {
      const mx = (n * 53 + 17) % VW, my = Math.round(VH - 1 - ((t * (2.5 + (n % 4)) + n * 19) % VH)), q = (my * VW + mx) * 4;
      if (D[q + 3]) { D[q] += 26; D[q + 1] += 24; D[q + 2] += 18; }
    }
    g.putImageData(img, 0, 0);
  }

  function T_(s) { return typeof t === 'function' ? t(s) : s; }
  function show(i, opt) {
    if (ui.open || typeof document === 'undefined') return false;
    const o = opt || {};
    ui.open = true; ui.i = i; ui.drop = null;
    let host = document.getElementById('mem146');
    if (!host) {
      host = document.createElement('div'); host.id = 'mem146';
      host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', T_(TX.title));
      host.style.cssText = 'position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(6,4,12,0.97);cursor:pointer';
      const cv = document.createElement('canvas'); cv.id = 'mem146-cv'; cv.width = VW; cv.height = VH;
      cv.style.cssText = 'width:' + VW * SC + 'px;max-width:92vw;image-rendering:pixelated;image-rendering:crisp-edges';
      const ln = document.createElement('p'); ln.id = 'mem146-line';
      ln.style.cssText = 'max-width:min(560px,86vw);margin:18px 0 0;color:#d8cdef;font-style:italic;text-align:center;line-height:1.5;opacity:0;transition:opacity 1.6s';
      const hint = document.createElement('small'); hint.id = 'mem146-hint'; hint.style.cssText = 'margin-top:12px;color:#8a7fb0;opacity:0;transition:opacity 1s';
      const deep = document.createElement('small'); deep.id = 'mem146-deep'; deep.style.cssText = 'margin-top:8px;color:#a89c7c;letter-spacing:0.04em;opacity:0;transition:opacity 2.4s';
      host.appendChild(cv); host.appendChild(ln); host.appendChild(deep); host.appendChild(hint); document.body.appendChild(host);
    }
    host.style.display = 'flex';
    const cv = document.getElementById('mem146-cv'), ln = document.getElementById('mem146-line'), hint = document.getElementById('mem146-hint');
    ln.textContent = T_(M[i].line); ln.style.opacity = '0'; hint.textContent = T_(TX.stepBack); hint.style.opacity = '0';
    const old = M[i].old | 0, deep = document.getElementById('mem146-deep');
    ln.style.color = old ? '#ddd0b2' : '#d8cdef';
    if (deep) { deep.textContent = old >= 3 ? T_(TX.deepest) : old === 2 ? T_(TX.deeper) : ''; deep.style.opacity = '0'; }
    ui.t0 = o.t0 != null ? o.t0 : performance.now() / 1000;
    const close = () => {
      if (!ui.open) return; ui.open = false; cancelAnimationFrame(ui.raf); host.style.display = 'none';
      document.removeEventListener('keydown', key, true); host.onclick = null;
      if (typeof G !== 'undefined' && G.state === 'panel' && G.openPanel === 'mem146') { G.state = 'play'; G.openPanel = null; }
      if (ui.done) { const d = ui.done; ui.done = null; try { d(); } catch (e) { warnOnce('done', e); } }
    };
    const key = (e) => { if (['Escape', 'Enter', ' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true); host.onclick = close;
    if (typeof G !== 'undefined') { G.state = 'panel'; G.openPanel = 'mem146'; }
    ui.close = close;
    const step = () => {
      if (!ui.open) return;
      const tt = performance.now() / 1000 - ui.t0;
      if (!ui.drop && tt > 6.4 + old * 0.9) ui.drop = { t: tt, x: VW * (0.3 + 0.4 * ((i * 0.618) % 1)), y: VH * (0.35 + 0.3 * ((i * 0.377) % 1)) };
      if (tt > 1.8 + old * 0.7) ln.style.opacity = '1';
      if (deep && old >= 2 && tt > 3.6 + old * 0.5) deep.style.opacity = '1';
      if (tt > 8.4 + old * 0.9) hint.style.opacity = '1';
      try { frameAt(cv, i, tt, ui.drop); } catch (e) { warnOnce('frame', e); }
      if (tt < 9 + old * 0.9) ui.raf = requestAnimationFrame(step);
    };
    try { frameAt(cv, i, 0, null); } catch (e) { warnOnce('frame0', e); }
    ui.raf = requestAnimationFrame(step);
    return true;
  }

  // ---------------------------------------------------------------- at random, none again till all are seen
  const N = M.length;
  const KEYS = ['p146_mem_a', 'p146_mem_b', 'p146_mem_c', 'p146_mem_d', 'p146_mem_e'];   // 30 memories to a flag (d and e from 146f)
  const seenOf = () => { const f = G.flags, s = []; for (let k = 0; k < N; k++) s.push(!!(((+f[KEYS[(k / 30) | 0]] | 0) >>> 0) & (1 << (k % 30)))); return s; };
  function markSeen(i) { const f = G.flags, k = KEYS[(i / 30) | 0]; f[k] = ((+f[k] | 0) | (1 << (i % 30))) & 0x3fffffff; }
  function pick() {
    let s = seenOf(), left = []; for (let k = 0; k < N; k++) if (!s[k]) left.push(k);
    const last = Number.isInteger(ui.last) ? ui.last : -1;
    if (!left.length) { for (const k of KEYS) G.flags[k] = 0; for (let k = 0; k < N; k++) if (k !== last) left.push(k); }
    return left[Math.floor(rnd() * left.length)];
  }
  // the pool's use: one memory, drawn at random; the first look writes a line in the logbook
  function look(done) {
    if (!hasG() || ui.open) return false;
    const i = pick(); markSeen(i); ui.last = i;
    const n = clamp((+G.flags.p146_pool | 0) + 1, 0, 999); const first = n === 1; G.flags.p146_pool = n;
    ui.done = () => { if (first) { try { journal('side', TX.jFirst); } catch (e) { warnOnce('journal', e); } } if (done) done(i); };
    return show(i);
  }
  function sanitize() {
    if (!hasG()) return;
    const f = G.flags;
    for (const k of KEYS) { const v = +f[k]; f[k] = Number.isInteger(v) && v >= 0 && v <= 0x3fffffff ? v : 0; }
    const p = +f.p146_pool; f.p146_pool = Number.isInteger(p) && p >= 0 && p <= 999 ? p : 0;
  }
  try {
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { sanitize(); } catch (e) { warnOnce('load', e); } return r; }; }
  } catch (e) { warnOnce('wire', e); }

  // ---------------------------------------------------------------- text (French: tools/i18n/p146-memories.tsv)
  const TEXTS = [];
  const S = (s) => { TEXTS.push(s); return s; };
  const TX = {
    title: S('A stranger\'s memory, in the water'),
    stepBack: S('Step back from the water'),
    jFirst: S('In a pool between the Canopy\'s roots I saw a stranger\'s morning, as the Grove\'s children are taught: look, and do not stare.'),
    // under a deep memory (146f)
    deeper: S('It came up from far down.'),
    deepest: S('It came up from very far down, and slowly.'),
  };
  for (const m of M) TEXTS.push(m.line);

  return { W, H, N, M, KEYS, TX, TEXTS, LIGHT, PLACES, paint, frameAt, show, look, pick, seenOf, sanitize, ui, VW, VH };
})();
if (typeof window !== 'undefined') window.MEMORIES146 = MEMORIES146;
