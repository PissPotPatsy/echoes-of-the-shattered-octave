// ============================================================
//  megaliths153 — Phase 153 (the owner, 7 Dec 2026): "all the Megaliths around the games map that point to the stars
//  should all look more like what we have in real life with the monoliths and megaliths."
//
//  One painter for every standing stone of the Fold (js/fold113.js's needle- and notch-stones), the Weekstones
//  (js/stones47.js), the Grey Wethers (js/drove83.js) and Ewe Barrow's door-stone (js/sheepwalk22.js), drawn at three
//  to four times the old pixels and shaded as real stone is: a silhouette that is never quite straight, a body that
//  rounds away from the light, sarsen's warm grey or granite's cooler speckle, rain-streaks hanging from the head,
//  fissures, pitting, crusts of orange and grey-green lichen on the lit faces, moss at the foot, and the dark where it
//  meets the ground. A holed stone's eye is bevelled through, a notch-stone's V worn at its lips. What each stone
//  carries keeps its place: the eye and the notch where the sightings need them (js/fold113.js keeps the proportions),
//  the Weekstones' cut sign, the red ochre strokes on the five marked Wethers. Every sprite keeps its height in the
//  world; only its pixels change.
//
//  MEGALITH153.draw(px, clr, w, h, spec) paints into a sprite being made (fold113's own mk); repaint() replaces the
//  Weekstones', the Wethers' and the door-stone's pictures once their modules have made them. Hashed noise only, never
//  the random stream.
// ============================================================
'use strict';

const MEGALITH153 = (function () {
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('megaliths153: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  function hh(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hh(xi, yi, s), b = hh(xi + 1, yi, s), c = hh(xi, yi + 1, s), d = hh(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const fbm = (x, y, s) => vn(x, y, s) * 0.5 + vn(x * 2.03, y * 2.03, s + 7) * 0.27 + vn(x * 4.1, y * 4.1, s + 13) * 0.15 + vn(x * 8.3, y * 8.3, s + 19) * 0.08;
  // the light the stones are painted under: from the upper left, a little toward the viewer (the game lights them again)
  const L = (() => { const v = [-0.52, -0.5, 0.69], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();

  // ---------------------------------------------------------------- the outline
  // spec: { shape: 'upright' | 'boulder' | 'lying', seed, base: half-width at the foot (fraction of w), top: half-width
  //         near the head, head: 'round' | 'point' | 'slant' | 'square', headH: the head's depth (fraction of h),
  //         lean: pixels the head stands off the foot's line (about pivot, a row), pivot, rough: edge wobble,
  //         rock: 'sarsen' | 'granite', eye: { cx, cy, r }, notch: { depth, k }, ochre: n, sign: true, foot: rows of turf }
  function outline(w, h, sp) {
    const S = sp.seed | 0, top = Math.max(1, Math.round(h * (sp.margin == null ? 0.015 : sp.margin))), bot = h - 1;
    const cxOf = (y) => w / 2 + (sp.lean || 0) * ((sp.pivot == null ? bot : sp.pivot) - y) / Math.max(1, bot - top);
    if (sp.shape === 'boulder' || sp.shape === 'lying') {
      // a dome or a slab on its side: the edge round the top, the foot flat on the ground
      const hw = w * (sp.base || 0.46), ht = (bot - top) * (sp.shape === 'lying' ? 0.95 : 1);
      const topY = (x) => {
        const u = (x + 0.5 - w / 2) / hw; if (Math.abs(u) >= 1) return h + 1;
        const lump = (vn(x * 0.06, 1, S + 3) - 0.5) * ht * 0.22 + (vn(x * 0.17, 2, S + 5) - 0.5) * ht * 0.06;
        const prof = sp.shape === 'lying' ? Math.pow(1 - Math.pow(Math.abs(u), 6), 0.5) : Math.pow(1 - u * u, 0.62 + 0.18 * vn(x * 0.03, 3, S));
        return bot - ht * prof + lump * prof;
      };
      return { inside: (x, y) => y >= topY(x) && y <= bot, topY, cx: () => w / 2, half: () => hw, top, bot };
    }
    const headH = (sp.headH || 0.12) * (bot - top);
    const half = (y) => {
      const k = clamp((y - top) / Math.max(1, bot - top), 0, 1);
      const b = (sp.top + (sp.base - sp.top) * Math.pow(k, 0.85)) * w;
      const wob = (vn(y * 0.045, 0.5, S + 11) - 0.5) * w * (sp.rough || 0.05) + (vn(y * 0.21, 0.5, S + 17) - 0.5) * w * 0.012;
      return Math.max(1, b + wob);
    };
    const edgeOff = (y, side) => (vn(y * 0.06, side * 3.7, S + 23) - 0.5) * w * (sp.rough || 0.05) * 0.8;
    const headTop = (x, y0) => {
      // the head: how far below the stone's highest point this column starts
      const c = cxOf(y0), hw0 = half(top + headH), u = clamp((x + 0.5 - c) / hw0, -1.2, 1.2);
      let d;
      if (sp.head === 'point') d = headH * Math.pow(Math.abs(u), 1.25) + (u > 0 ? headH * 0.18 * u : 0);
      else if (sp.head === 'slant') d = headH * (0.5 + 0.5 * u * (sp.slant || 0.8)) + headH * 0.25 * u * u;
      else if (sp.head === 'square') d = headH * 0.25 * Math.pow(Math.abs(u), 4);
      else d = headH * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))));
      return top + d + (vn(x * 0.11, 7, S + 29) - 0.5) * headH * 0.35 + (hh(x, 9, S) - 0.5) * 0.8;
    };
    const inside = (x, y) => {
      if (y < top || y > bot) return false;
      const c = cxOf(y), hf = half(y), l = c - hf + edgeOff(y, 1), r = c + hf + edgeOff(y, 2);
      if (x + 0.5 < l || x + 0.5 > r) return false;
      return y >= headTop(x, y);
    };
    return { inside, topY: (x) => headTop(x, top + headH), cx: cxOf, half, top, bot, headH };
  }

  // ---------------------------------------------------------------- the stone itself
  function draw(px, clr, w, h, sp) {
    sp = Object.assign({ shape: 'upright', seed: 1, base: 0.44, top: 0.3, head: 'round', headH: 0.12, rough: 0.05, rock: 'sarsen' }, sp || {});
    const S = sp.seed | 0, O = outline(w, h, sp), sc = 60 / Math.max(w, h * 0.5);   // noise scale: features keep their size in the world
    const inS = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (O.inside(x, y)) inS[y * w + x] = 1;
    // holes: the eye, the notch
    const E = sp.eye, N = sp.notch;
    if (E) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot(x + 0.5 - E.cx, y + 0.5 - E.cy) < E.r) inS[y * w + x] = 0;
    if (N) for (let y = 0; y < N.depth; y++) { const hf = (N.depth - y) * (N.k || 0.42); for (let x = Math.round(w / 2 - hf); x < Math.round(w / 2 + hf); x++) if (x >= 0 && x < w) inS[y * w + x] = 0; }
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? inS[y * w + x] : 0);
    // the distance in from the edge (a few pixels), for the rounding of the edges and the shade under the lips
    const D = new Float32Array(w * h), R = Math.max(3, Math.round(w * 0.06));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!inS[y * w + x]) continue;
      let d = R;
      for (let r = 1; r < R && d === R; r++) if (!at(x - r, y) || !at(x + r, y) || !at(x, y - r) || !at(x, y + r)) d = r;
      D[y * w + x] = d / R;
    }
    const granite = sp.rock === 'granite';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!inS[i]) continue;
      const X = x * sc, Y = y * sc, k = (y - O.top) / Math.max(1, O.bot - O.top);
      // the body's curve: across (from the middle to the edges) and the head tipping back
      const c = O.cx(y), hf = O.half(y) || w * 0.4;
      let nx = clamp((x + 0.5 - c) / hf, -1, 1) * 0.78;
      let ny = 0;
      const d = D[i];
      // edges round over (a worn arris); toward the light they catch it, away from it they fall into shade
      if (d < 1) { const g = 1 - d; if (!at(x - 1, y) || !at(x - 2, y)) nx -= g * 0.5; if (!at(x + 1, y) || !at(x + 2, y)) nx += g * 0.5; if (!at(x, y - 1) || !at(x, y - 2)) ny -= g * 0.7; }
      if (sp.shape === 'boulder' || sp.shape === 'lying') { const t = O.topY(x); ny -= clamp(1 - (y - t) / ((O.bot - t) || 1), 0, 1) * 0.6; }
      else if (k < (sp.headH || 0.12) * 1.4) ny -= (1 - k / ((sp.headH || 0.12) * 1.4)) * 0.55;
      // the surface's own relief: weathered hollows and bosses, at the size real stone has them
      const f0 = fbm(X * 0.05, Y * 0.05, S + 41), fx = fbm((x + 1) * sc * 0.05, Y * 0.05, S + 41) - f0, fy = fbm(X * 0.05, (y + 1) * sc * 0.05, S + 41) - f0;
      nx += fx * 9; ny += fy * 9;
      const nz = Math.sqrt(Math.max(0.12, 1 - Math.min(0.95, nx * nx + ny * ny)));
      const nl = Math.hypot(nx, ny, nz), lit = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl);
      // the rock: sarsen a warm buff-grey with cooler patches; granite cooler, speckled
      const tone = fbm(X * 0.012, Y * 0.016, S + 3), warm = vn(X * 0.008, Y * 0.02, S + 5);
      let r, g, b;
      if (granite) { r = 142 + 30 * tone; g = 140 + 28 * tone; b = 136 + 26 * tone; const sp2 = hh(x, y, S + 77); if (sp2 < 0.08) { r -= 40; g -= 40; b -= 38; } else if (sp2 > 0.95) { r += 30; g += 28; b += 24; } }
      else { r = 150 + 34 * tone; g = 143 + 30 * tone; b = 126 + 26 * tone; r += (warm - 0.5) * 18; g += (warm - 0.5) * 8; b -= (warm - 0.5) * 10; }
      // rain-streaks hanging from the head, darker and greener lower down
      const st = vn(X * 0.09, Y * 0.006, S + 9);
      if (st > 0.58) { const a = smooth(0.58, 0.8, st) * (0.25 + 0.35 * k); r *= 1 - a * 0.35; g *= 1 - a * 0.3; b *= 1 - a * 0.3; }
      // fissures: thin and wandering, mostly upright, with a lit lip below each
      const rv = 1 - Math.abs(2 * vn(X * 0.035 + vn(Y * 0.01, 1, S + 61) * 2.2, Y * 0.008, S + 63) - 1);
      const seg = vn(X * 0.02, Y * 0.02, S + 65);   // a fissure runs a while and stops
      if (rv > 0.955 && seg > 0.45) { const a = smooth(0.955, 0.99, rv) * smooth(0.45, 0.6, seg); r *= 1 - a * 0.42; g *= 1 - a * 0.42; b *= 1 - a * 0.4; }
      else if (rv > 0.93) { r *= 1.06; g *= 1.06; b *= 1.05; }
      // pitting
      const pit = hh(x >> 1, y >> 1, S + 91); if (pit < 0.05) { r *= 0.78; g *= 0.78; b *= 0.78; }
      // the light
      const sh = 0.42 + 0.72 * lit;
      r *= sh; g *= sh; b *= sh;
      // lichen grows where the light and the rain are: crusts of orange, rosettes of grey-green, white map-lichen
      const up = smooth(0.15, 0.9, 1 - k) * 0.5 + 0.5 * lit;
      const l1 = fbm(X * 0.11, Y * 0.11, S + 21), l2 = fbm(X * 0.085, Y * 0.085, S + 33), l3 = fbm(X * 0.14, Y * 0.14, S + 47);
      if (l1 > 0.69 - up * 0.06 && hh(x, y, S + 5) > 0.18) { const a = smooth(0.69, 0.75, l1 + up * 0.06); r = r * (1 - a) + (204 + 20 * l3) * sh * 0.95 * a; g = g * (1 - a) + (150 + 26 * l3) * sh * 0.95 * a; b = b * (1 - a) + 58 * sh * a; }
      else if (l2 > 0.66 - up * 0.04) { const a = smooth(0.66, 0.72, l2 + up * 0.04) * 0.85; r = r * (1 - a) + 158 * sh * a; g = g * (1 - a) + 172 * sh * a; b = b * (1 - a) + 138 * sh * a; }
      else if (l3 > 0.72) { const a = smooth(0.72, 0.78, l3) * 0.75; r = r * (1 - a) + 218 * sh * a; g = g * (1 - a) + 216 * sh * a; b = b * (1 - a) + 204 * sh * a; }
      // moss and the turf's shade at the foot
      const footK = (y - (O.bot - h * (sp.foot || 0.1))) / (h * (sp.foot || 0.1));
      if (footK > 0) { const m = fbm(X * 0.07, Y * 0.07, S + 55); if (m > 0.47 - footK * 0.15) { const a = smooth(0.47, 0.58, m + footK * 0.15) * 0.85; r = r * (1 - a) + 70 * sh * a; g = g * (1 - a) + 96 * sh * a; b = b * (1 - a) + 42 * sh * a; } const ao = 1 - smooth(0, 1, footK) * 0.38; r *= ao; g *= ao; b *= ao; }
      // the edge: the faintest dark line, so the stone stands off the sky (no cartoon outline)
      if (d < 0.2) { r *= 0.8; g *= 0.8; b *= 0.82; }
      const n = (hh(x, y, S + 101) - 0.5) * 6;
      px(x, y, clamp(r + n, 0, 255), clamp(g + n, 0, 255), clamp(b + n, 0, 255));
    }
    // the eye's bore: its inner wall, lit on the side away from the light
    if (E) for (let y = Math.floor(E.cy - E.r - 4); y <= E.cy + E.r + 4; y++) for (let x = Math.floor(E.cx - E.r - 4); x <= E.cx + E.r + 4; x++) {
      if (!at(x, y)) continue; const dx = x + 0.5 - E.cx, dy = y + 0.5 - E.cy, dd = Math.hypot(dx, dy); if (dd > E.r + Math.max(2, E.r * 0.35)) continue;
      const v = (dx * L[0] + dy * L[1]) / (dd || 1), a = 1 - (dd - E.r) / Math.max(2, E.r * 0.35);
      const k2 = v > 0 ? 1 + v * 0.35 * a : 1 + v * 0.55 * a;
      shade(x, y, k2);
    }
    if (N) for (let y = 0; y < N.depth + 4; y++) { const hf = Math.max(0, (N.depth - y) * (N.k || 0.42)); for (const side of [-1, 1]) for (let t = 0; t < 4; t++) { const x = Math.round(w / 2 + side * (hf + t)); if (at(x, y)) shade(x, y, side < 0 ? 0.72 + t * 0.07 : 1.18 - t * 0.04); } }
    // ochre: the drovers' strokes on the five marked Wethers
    if (sp.ochre) for (let s = 0; s < sp.ochre; s++) {
      const x0 = Math.round(w * 0.34 + s * w * 0.065), y0 = Math.round(h * 0.3 + (s % 2) * h * 0.03), sw = Math.max(2, Math.round(w * 0.03)), sh2 = Math.round(h * 0.26);
      for (let y = y0; y < y0 + sh2; y++) for (let x = x0; x < x0 + sw; x++) { if (!at(x, y) || hh(x, y, S + 7) < 0.12) continue; const fade = y > y0 + sh2 * 0.7 ? 0.65 : 1; px(x, y, 160 * fade, 46 * fade, 30 * fade); }
    }
    // the Weekstones' sign, cut low on the face: a pecked bar and two uprights
    if (sp.sign) {
      const cx = Math.round(w / 2), cy = Math.round(h * 0.56), u = Math.max(2, Math.round(w * 0.06)), dark = (x, y) => { if (at(x, y)) shade(x, y, 0.55); if (at(x, y + 1)) shade(x, y + 1, 1.15); };
      for (let y = cy - 3 * u; y <= cy + u; y++) { dark(cx - 2 * u, y); dark(cx - 2 * u + 1, y); dark(cx + 2 * u, y); dark(cx + 2 * u + 1, y); }
      for (let x = cx - 2 * u; x <= cx + 2 * u + 1; x++) { dark(x, cy); dark(x, cy + 1); }
    }
    function shade(x, y, k) { const cur = getPx(x, y); if (!cur) return; px(x, y, clamp((cur & 255) * k, 0, 255), clamp(((cur >>> 8) & 255) * k, 0, 255), clamp(((cur >>> 16) & 255) * k, 0, 255)); }
    function getPx(x, y) { return sp.get ? sp.get(x, y) : 0; }
    // everything outside the stone stays clear (a sprite made over an old one may hold old pixels)
    if (clr) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!inS[y * w + x]) clr(x, y);
    return { inside: (x, y) => !!at(x, y), outline: O };
  }

  // a whole sprite: pixels, then Engine.addSprite (replacing what was there)
  function make(name, w, h, hs, spec, after) {
    if (typeof Engine === 'undefined' || !Engine.addSprite) return null;
    const d = new Uint32Array(w * h);
    const px = (x, y, r, g, b) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = (255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0); };
    const get = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? d[y * w + x] : 0);
    const clr = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = 0; };
    const res = draw(px, clr, w, h, Object.assign({ get }, spec));
    if (after) after(px, get, clr, res);
    const sp = Engine.addSprite(name, { w, h, data: d, hs, cx: 0.5, dy: 0 });
    sp._m153 = true;
    return sp;
  }

  // ---------------------------------------------------------------- the stones the other modules made
  // [name, w, h, hs (kept), spec]: the Weekstones (stones47), the Grey Wethers (drove83), Ewe Barrow's door-stone
  const REDRAW = [
    ['p47_stone_tall', 64, 160, 1.75, { seed: 47, base: 0.4, top: 0.3, head: 'round', headH: 0.1, lean: 2, sign: true, rough: 0.045 }],
    ['p47_stone0', 64, 128, 1.3, { seed: 48, base: 0.42, top: 0.32, head: 'slant', headH: 0.18, slant: 0.9, lean: -3, sign: true }],
    ['p47_stone1', 64, 128, 1.3, { seed: 49, base: 0.43, top: 0.3, head: 'round', headH: 0.16, lean: 4, sign: true }],
    ['p47_stone2', 64, 128, 1.3, { seed: 50, base: 0.41, top: 0.28, head: 'square', headH: 0.1, lean: -2, sign: true, rough: 0.06 }],
    ['p47_fallen', 128, 32, 0.22, { shape: 'lying', seed: 51, base: 0.44, margin: 0.06 }],
    ['p83_weth0', 192, 90, 0.56, { shape: 'boulder', seed: 83, base: 0.45, foot: 0.16 }],
    ['p83_weth1', 216, 99, 0.56, { shape: 'boulder', seed: 84, base: 0.46, foot: 0.16 }],
    ['p83_weth2', 240, 108, 0.56, { shape: 'boulder', seed: 85, base: 0.46, foot: 0.16 }],
  ];
  for (let n = 1; n <= 5; n++) REDRAW.push(['p83_wethm' + n, 210, 99, 0.6, { shape: 'boulder', seed: 90 + n, base: 0.46, foot: 0.16, ochre: n }]);
  REDRAW.push(['p22_sarsen', 0, 0, 0, { seed: 22, base: 0.44, top: 0.34, head: 'slant', headH: 0.2, slant: 0.7, lean: 1, keepSize: true }]);
  function repaint() {
    if (typeof Engine === 'undefined' || !Engine.sprites || !Engine.addSprite) return 0;
    let n = 0;
    // the Fold's own stones (js/fold113.js paints them with this painter; again here, with force, if it painted first)
    try { if (typeof FOLD113 !== 'undefined' && FOLD113.paintHi && Engine.sprites.p113f_peg && !Engine.sprites.p113f_peg._m153 && FOLD113.paintHi(true)) n++; } catch (e) { warnOnce('fold', e); }
    for (const [name, w0, h0, hs0, spec] of REDRAW) {
      const old = Engine.sprites[name]; if (!old || old._m153) continue;
      const K = spec.keepSize ? 3 : 1, w = spec.keepSize ? old.w * K : w0, h = spec.keepSize ? old.h * K : h0, hs = spec.keepSize ? old.hs : hs0;
      try { make(name, w, h, hs, spec); n++; } catch (e) { warnOnce('redraw ' + name, e); }
    }
    return n;
  }
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () { const maps = _b.apply(this, arguments); try { repaint(); } catch (e) { warnOnce('repaint', e); } return maps; };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { repaint(); } catch (e) { warnOnce('repaint', e); } return r; };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { draw, make, repaint, REDRAW, outline, L };
})();
if (typeof window !== 'undefined') window.MEGALITH153 = MEGALITH153;
