// ============================================================
//  crash178 — Phase 178, sixth pass: where the Kestrel came down, and the torn earth (the owner, 8 Dec 2026: "where did the
//  airship crash at? There should be torn up earth as well where it crashed and stopped").
//
//  CANON.
//    The game (js/maps.js, buildDeepWoods, "the crash"): the Drift-Kestrel lies "on her side in the willows" at (23.6, 44.8) in the
//    Deep Woods, with the camp fire, the lift-tank holed, and the deck-plank with two scorched footprints. That is where she
//    stopped. This module does not move her.
//    Book Four, Part One (l. 1240-1244, 1262): the House is "a long low building of grey stone ... on a rise above a frozen pool",
//    and "The Kestrel had come down through it in Harvestmonth, holed, when they ran from the Office cutter with Jory Quill's
//    footprints on the foredeck"; "the beams that had come down when the Kestrel came through the roof lay across the desks on the
//    south side". The scriptorium "was on the first floor, at the east end".
//  BUILT [PROPOSED unless quoted above]. The one line is the room's own crash axis (js/rooms178.js, CRASH: in at the north-east of
//    the roof, out toward the south side) turned about its entry point until it points from the House's east end to the Kestrel's
//    resting place, and extended:
//      1. The House, outside (the Deep Woods map, a solid block, x 21-34, y 3-12): along the line its stepped roof is bitten away in a
//         ragged V, a little lower in each cell (the roof and the broken north wall are seen from inside, in lib_scriptorium).
//      2. Airborne, she clips two tree crowns (a fallen crown lies under each) and touches the ground once, south of the court, where
//         the lamps of the camp are not: a short scar, a skip, then a long gouge that deepens, throwing raw soil up both sides in
//         banks, flipping sods, snapping saplings and flattening the bracken beside it.
//      3. Where she stopped: a hull-shaped hollow, longer than wide, with a keel trench pressed along its middle, the mud churned
//         where her stern slewed round to the east, a heap of earth shoved up against her far end.
//      4. Marks of being got off her: four stakes with cut lines, two ballast sacks, a broken spar, a torn length of gasbag cloth,
//         a board with tar and caulking, boot-prints and barrow ruts in the mud, one scorched place. Modest; days old; nothing green.
//    The north of the map is only three cells deep, so she could not have run in along the ground: she comes down out of the air
//    over the House, and the earth is torn only from where she first touched it.
//  Everything is made on map entry from a seeded generator (mulberry32), the same every time, with no random call. The ground is
//  the map's own vertex heights and per-cell floor textures; the heaps, stakes and the rest are transient sprites. Nothing is saved.
//  Switch: GFX.crash178 (an art flag; Options -> "The torn earth"). Off, or under GFX.plain(), the ground is put back exactly.
// ============================================================
'use strict';

const CRASH178 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    heap: S('Earth thrown up in a heap, with the roots still in it. Raw and brown; no grass has come back on it.'),
    sod: S('A sod turned over, its roots in the air.'),
    sapling: S('A sapling snapped off at the knee. The break is still white.'),
    crown: S('The crown of a tree, torn off in the air. Its leaves are still on.'),
    stake: S('A stake driven in beside the hull, with a length of cut line still knotted to it.'),
    sack: S('A ballast sack, dropped. Wet sand has run out of the split seam.'),
    spar: S('A spar snapped across, the break splintered. Somebody left it where it fell.'),
    cloth: S('A long strip of torn gasbag cloth, doped stiff, with the rope eyelets still in it.'),
    board: S('A plank daubed with tar, a tuft of caulking picked into its seam. Somebody has been mending the hull.'),
    opt: S('The torn earth'),
    optSub: S('where the Kestrel came down in the Deep Woods, and where she stopped'),
  };
  const FLAG = 'crash178', MAPID = 'deepwoods';
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('crash178: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  if (typeof GFX !== 'undefined') {
    if (GFX[FLAG] === undefined) GFX[FLAG] = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes(FLAG)) GFX.ART.push(FLAG);
    if (Array.isArray(GFX.FX) && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
  }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hh = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const SEED = 178;

  // ---------------------------------------------------------------- the line
  // E: where the hull first met the House's roof (its east end, in the north-east). K is read from the map. The room's own axis,
  // (13, 1) to (9.4, 7), is carried onto it: a rotation about the entry point and a shift, nothing else.
  const E = { x: 33.2, y: 3.6 };
  const ROOM_IN = { x: 13.0, y: 1.0 }, ROOM_OUT = { x: 9.4, y: 7.0 };
  const roomAxis = () => { try { if (typeof ROOMS178 !== 'undefined' && ROOMS178.CRASH) { const c = ROOMS178.CRASH; return { in: { x: c.x0, y: c.y0 }, out: { x: c.x1, y: c.y1 } }; } } catch (e) { /* none */ } return { in: ROOM_IN, out: ROOM_OUT }; };
  function lineOf(K) {
    const dx = K.x - E.x, dy = K.y - E.y, L = Math.hypot(dx, dy), u = { x: dx / L, y: dy / L }, n = { x: u.y, y: -u.x };   // u points south, so n points east
    const ra = roomAxis(), rl = Math.hypot(ra.out.x - ra.in.x, ra.out.y - ra.in.y), ru = { x: (ra.out.x - ra.in.x) / rl, y: (ra.out.y - ra.in.y) / rl };
    const ang = Math.atan2(u.y, u.x) - Math.atan2(ru.y, ru.x), ca = Math.cos(ang), sa = Math.sin(ang);
    const toWorld = (sx, sy) => { const px = sx - ra.in.x, py = sy - ra.in.y; return { x: E.x + px * ca - py * sa, y: E.y + px * sa + py * ca }; };
    const tOf = (x, y) => (x - E.x) * u.x + (y - E.y) * u.y, sOf = (x, y) => (x - E.x) * n.x + (y - E.y) * n.y;
    const at = (t, s) => ({ x: E.x + u.x * t + n.x * (s || 0), y: E.y + u.y * t + n.y * (s || 0) });
    // the first touch is where the line crosses y = 28 (south of the court, clear of the camp's lamps); the hull rests at tK
    const tT = (28.0 - E.y) / u.y, tK = L;
    return { K, E, u, n, L, tT, tK, tc: tK - 0.2, toWorld, tOf, sOf, at, ang, roomLen: rl };
  }

  // ---------------------------------------------------------------- the ground: noise and the six floor textures
  const N = 64;
  const pk = (r, g, b) => ((255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0)) >>> 0;
  // value noise that wraps every P lattice steps, so a tile has no seam
  function pn(x, y, s, P) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const w = (v) => ((v % P) + P) % P, a = hh(w(xi), w(yi), s), b = hh(w(xi + 1), w(yi), s), c = hh(w(xi), w(yi + 1), s), d = hh(w(xi + 1), w(yi + 1), s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const wd = (a, b) => ((a - b + 32 + 64 * 8) % 64) - 32;   // shortest signed difference on the 64-pixel tile
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // a texture from a per-pixel colour function, with a handful of seeded blobs the function can read
  function tile(seed, fn, nBlobs, rMin, rMax) {
    const rnd = mulberry32(seed), blobs = [];
    for (let i = 0; i < nBlobs; i++) blobs.push({ x: rnd() * 64, y: rnd() * 64, r: rMin + rnd() * (rMax - rMin), k: rnd() });
    const d = new Uint32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = fn(x, y, blobs, rnd); d[y * N + x] = pk(c[0], c[1], c[2]); }
    return d;
  }
  // thin curved lines on the tile (roots, glints, ruts): a seeded random walk, wrapped
  function strokes(d, seed, count, len, col, bend, w) {
    const rnd = mulberry32(seed);
    for (let i = 0; i < count; i++) {
      let x = rnd() * 64, y = rnd() * 64, a = rnd() * Math.PI * 2;
      for (let k = 0; k < len; k++) {
        a += (rnd() - 0.5) * bend; x += Math.cos(a); y += Math.sin(a);
        for (let q = 0; q < (w || 1); q++) { const xx = ((Math.round(x) + q) % 64 + 64) % 64, yy = ((Math.round(y)) % 64 + 64) % 64; d[yy * N + xx] = pk(col[0] + (rnd() - 0.5) * 14, col[1] + (rnd() - 0.5) * 14, col[2] + (rnd() - 0.5) * 12); }
      }
    }
  }
  const TEXNAME = { furrow: 'p178_furrow', throw: 'p178_throw', mud: 'p178_mud', flat: 'p178_flat', scorch: 'p178_scorch', ruts: 'p178_ruts' };
  function paintTextures() {
    if (typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures) return false;
    const T = Engine.textures, add = (name, data) => { if (!T[name]) { try { Engine.addTexture(name, data); } catch (e) { warnOnce('tex ' + name, e); } } };
    // raw wet loam, torn: dark soil, pale clods lit from the upper left, white root-fibres, a few stones
    add(TEXNAME.furrow, (() => {
      const d = tile(1781, (x, y, bl) => {
        const n1 = pn(x / 6, y / 6, 11, 11), n2 = pn(x / 2.2, y / 2.2, 12, 29), crack = pn(x / 1.7, y / 4.5, 13, 37);
        let c = lerp3([20, 14, 11], [58, 41, 30], n1 * 0.7 + n2 * 0.3);
        if (crack > 0.74) c = sh(c, 0.55);
        for (const b of bl) { const dx = wd(x, b.x), dy = wd(y, b.y), dd = Math.hypot(dx, dy), warp = 0.7 + 0.6 * pn(x / 2.4 + b.k * 9, y / 2.4, 14, 27); if (dd < b.r * warp) { const lit = 1 + 0.4 * (-(dx + dy) / (b.r * 1.5)) - 0.18 * (dd / b.r); c = [(84 + b.k * 22) * lit, (58 + b.k * 15) * lit, (40 + b.k * 10) * lit]; } }
        if (hh(x, y, 91) < 0.01) c = [150, 144, 132];
        return c;
      }, 30, 1.5, 3.6);
      strokes(d, 1783, 5, 7, [150, 124, 86], 1.2, 1); return d;
    })());
    // thrown-up soil: drier, crumbly, with torn grass and leaf-litter flecks
    add(TEXNAME.throw, (() => {
      const d = tile(1785, (x, y, bl) => {
        const n1 = pn(x / 6, y / 6, 21, 11), n2 = pn(x / 2.2, y / 2.2, 22, 29);
        let c = lerp3([46, 32, 23], [82, 58, 39], n1 * 0.7 + n2 * 0.4);
        for (const b of bl) { const dx = wd(x, b.x), dy = wd(y, b.y), dd = Math.hypot(dx, dy); if (dd < b.r) { const lit = 1 + 0.3 * (-(dx + dy) / (b.r * 1.4)) - 0.12 * (dd / b.r); c = [(86 + b.k * 18) * lit, (62 + b.k * 13) * lit, (42 + b.k * 10) * lit]; } }
        const g = hh(x, y, 93); if (g < 0.02) c = [78, 90, 44]; else if (g > 0.985) c = [156, 78, 30];
        return c;
      }, 26, 1.6, 3.6);
      strokes(d, 1787, 7, 6, [74, 88, 40], 0.9, 1); strokes(d, 1789, 5, 8, [170, 146, 104], 1.1, 1); return d;
    })());
    // churned mud: black-brown and sheeny, grooves, puddle glints
    add(TEXNAME.mud, (() => {
      const d = tile(1791, (x, y, bl) => {
        const n1 = pn(x / 9, y / 5, 31, 7), n2 = pn(x / 3, y / 3, 32, 21);
        let c = lerp3([24, 18, 15], [58, 42, 32], n1 * 0.7 + n2 * 0.3);
        for (const b of bl) { const dx = wd(x, b.x), dy = wd(y, b.y), dd = Math.hypot(dx * 0.6, dy); if (dd < b.r) { c = [60 + b.k * 30 - dd * 2, 76 + b.k * 26 - dd * 2, 82 + b.k * 24 - dd * 2]; } }
        return c;
      }, 5, 3.4, 7.5);
      strokes(d, 1793, 8, 14, [118, 128, 130], 0.5, 1); strokes(d, 1795, 9, 12, [22, 16, 14], 0.7, 2); return d;
    })());
    // flattened bracken: litter with long russet fronds laid one way
    add(TEXNAME.flat, (() => {
      const base = T.t_moss;
      const d = tile(1797, (x, y) => { let c = base ? (() => { const v = base[(y & 63) * N + (x & 63)]; return [(v & 255) * 0.86, ((v >>> 8) & 255) * 0.8, ((v >>> 16) & 255) * 0.78]; })() : [92, 62, 38]; const n = pn(x / 5, y / 5, 41, 13); return [c[0] * (0.85 + n * 0.3), c[1] * (0.85 + n * 0.3), c[2] * (0.85 + n * 0.3)]; });
      const rnd = mulberry32(1799);
      for (let i = 0; i < 34; i++) {
        let x = rnd() * 64, y = rnd() * 64; const a = 0.5 + (rnd() - 0.5) * 0.5, L = 12 + rnd() * 16, col = rnd() < 0.4 ? [118, 72, 36] : rnd() < 0.6 ? [98, 60, 32] : [78, 52, 30];
        for (let k = 0; k < L; k++) { x += Math.cos(a); y += Math.sin(a); for (let q = 0; q < 2; q++) { const xx = ((Math.round(x) + q) % 64 + 64) % 64, yy = ((Math.round(y) + (q ? 0 : 0)) % 64 + 64) % 64; d[yy * N + xx] = pk(col[0] + (rnd() - 0.5) * 18, col[1] + (rnd() - 0.5) * 14, col[2] + (rnd() - 0.5) * 10); } }
      }
      return d;
    })());
    // a scorched place: charcoal, burnt earth, ash, chips of char
    add(TEXNAME.scorch, (() => {
      const d = tile(1801, (x, y) => {
        const n1 = pn(x / 6, y / 6, 51, 11), n2 = pn(x / 2.4, y / 2.4, 52, 27), dd = Math.hypot(wd(x, 32), wd(y, 32)) / 32;
        const burn = clamp(1.1 - dd * 0.75 + (n1 - 0.5) * 0.6, 0, 1);
        let c = lerp3([88, 62, 42], [20, 18, 18], burn);
        c = [c[0] * (0.8 + n2 * 0.4), c[1] * (0.8 + n2 * 0.4), c[2] * (0.8 + n2 * 0.4)];
        const a = hh(x, y, 95); if (a < 0.03) c = [146, 144, 138]; else if (a > 0.975) c = [8, 8, 8];
        return c;
      });
      strokes(d, 1803, 6, 8, [40, 34, 30], 1.0, 1); return d;
    })());
    // mud with boot-prints and two barrow ruts running across the cell
    add(TEXNAME.ruts, (() => {
      const d = tile(1805, (x, y) => {
        const n1 = pn(x / 8, y / 6, 61, 8), n2 = pn(x / 3, y / 3, 62, 21);
        let c = lerp3([40, 30, 25], [80, 58, 42], n1 * 0.7 + n2 * 0.3);
        for (const ry of [18, 41]) { const dd = Math.abs(wd(y, ry + Math.sin(x * 0.18) * 1.2)); if (dd < 3.4) c = [c[0] * 0.55 + (dd < 1.4 ? 30 : 0), c[1] * 0.55 + (dd < 1.4 ? 36 : 0), c[2] * 0.58 + (dd < 1.4 ? 40 : 0)]; }
        return c;
      });
      const boot = (cx, cy, k) => { for (let y = -8; y <= 8; y++) for (let x = -4; x <= 4; x++) { const sole = (y < 1 && (x * x) / 14 + ((y + 3.5) * (y + 3.5)) / 30 < 1), heel = (y > 2 && (x * x) / 8 + ((y - 5) * (y - 5)) / 9 < 1); if (sole || heel) { const xx = ((cx + x) % 64 + 64) % 64, yy = ((cy + y) % 64 + 64) % 64, v = d[yy * N + xx]; const r = (v & 255) * 0.52, g = ((v >>> 8) & 255) * 0.5, b = ((v >>> 16) & 255) * 0.5; d[yy * N + xx] = pk(r + (hh(x, y, 97 + k) < 0.3 ? 12 : 0), g, b); } } };
      boot(12, 30, 1); boot(44, 8, 2); boot(52, 52, 3); boot(22, 56, 4);
      return d;
    })());
    return true;
  }

  // ---------------------------------------------------------------- the sprites
  const SPR = { heapA: 'p178_heapA', heapB: 'p178_heapB', sod: 'p178_sod', sapling: 'p178_sapling', crown: 'p178_crown', stake: 'p178_stake', sackA: 'p178_sackA', sackB: 'p178_sackB', spar: 'p178_spar', cloth: 'p178_cloth', board: 'p178_board' };
  function canvas(W, H) {
    const d = new Uint32Array(W * H);
    return { W, H, d, set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = pk(c[0], c[1], c[2]); }, has(x, y) { return x >= 0 && y >= 0 && x < W && y < H && d[y * W + x] !== 0; }, get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? d[y * W + x] : 0; } };
  }
  const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  function seg(C, x0, y0, x1, y1, w, col, jit, seed) {
    const L = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= L; i++) { const t = i / L, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (let q = -Math.floor(w / 2); q <= Math.floor(w / 2); q++) { const n = jit ? (hh(i, q, seed || 5) - 0.5) * jit : 0; const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0); C.set(x + (horiz ? 0 : q), y + (horiz ? q : 0), sh(col, 1 + n)); } }
  }
  function paintHeap(W, H, seed, grass) {
    const C = canvas(W, H), cx = (W - 1) / 2;
    const prof = (x) => { const u = (x - cx) / (W / 2); return H * 0.92 * Math.pow(Math.max(0, 1 - u * u), 0.72) * (0.84 + 0.26 * pn(x / 7, 1, seed, 16)); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const top = H - prof(x); if (y < top) continue;
      const depth = (y - top) / Math.max(4, prof(x)), n = pn(x / 3.2, y / 3.2, seed + 1, 40), lit = 1.14 - 0.3 * ((x - 0) / W) - 0.2 * depth + (n - 0.5) * 0.28;
      let c = [108, 77, 52];
      if (n > 0.7) c = [134, 100, 68]; else if (n < 0.28) c = [72, 50, 36];
      C.set(x, y, sh(c, lit));
    }
    // flipped sods on the flanks: a pale root-side, a rim of torn green
    const rnd = mulberry32(seed + 7);
    for (let i = 0; i < 4; i++) {
      const sx = 6 + rnd() * (W - 20), sw = 8 + rnd() * 6, sy = H - 4 - rnd() * (H * 0.5);
      for (let y = 0; y < 5; y++) for (let x = 0; x < sw; x++) { const px = sx + x, py = sy + y - x * 0.18; if (!C.has(px, py)) continue; C.set(px, py, y === 0 && grass ? [86, 100, 46] : y < 2 ? [146, 120, 84] : [92, 66, 44]); if (hh(x, y, seed + i) < 0.12) C.set(px, py + 1, [190, 168, 124]); }
    }
    return C;
  }
  function paintSod() {
    const C = canvas(40, 18);
    for (let y = 0; y < 18; y++) for (let x = 0; x < 40; x++) { const k = 1 - Math.pow((x - 19.5) / 20, 2) * 0.9; const yt = 17 - 14 * k - hh(x, 1, 8) * 2.4; if (y < yt) continue; const n = hh(x, y, 9); C.set(x, y, y < yt + 2.4 ? [92, 66, 44] : n < 0.4 ? [176, 148, 104] : n < 0.7 ? [150, 122, 84] : [112, 84, 56]); }
    seg(C, 4, 14, 18, 10, 1, [210, 190, 146], 0.2, 3); seg(C, 20, 14, 34, 9, 1, [210, 190, 146], 0.2, 4);
    return C;
  }
  function paintSapling() {
    const C = canvas(44, 92), rnd = mulberry32(1811);
    // the trunk, leaning a little, to the break at y 40; its bark grey-brown, the break white and splintered
    for (let y = 40; y < 92; y++) { const x0 = 20 - (y - 40) * 0.05, w = 4 + (y - 40) * 0.06; for (let x = x0; x < x0 + w; x++) C.set(x, y, sh([96, 80, 64], 0.86 + 0.32 * ((x - x0) / w) * -1 + hh(x, y, 2) * 0.2)); }
    for (let i = 0; i < 6; i++) { const x = 19 + i * 0.9, h = 6 + hh(i, 3, 4) * 8; seg(C, x, 41, x + (i - 3) * 0.7, 41 - h, 1, [222, 204, 160], 0.1, 6 + i); }
    for (let x = 18; x < 25; x++) C.set(x, 41, [232, 216, 172]);
    // the top hangs from a strip of bark, bent over to the right and down, its leaves on
    seg(C, 24, 42, 30, 52, 2, [92, 74, 58], 0.2, 8); seg(C, 30, 52, 36, 66, 2, [92, 74, 58], 0.2, 9);
    for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 11, x = 35 + Math.cos(a) * r * 0.8, y = 70 + Math.sin(a) * r * 0.9, k = rnd(); C.set(x, y, k < 0.4 ? [176, 94, 34] : k < 0.75 ? [132, 74, 30] : [100, 66, 32]); C.set(x + 1, y, k < 0.4 ? [150, 80, 30] : [110, 68, 30]); }
    // two thin side twigs on the stump
    seg(C, 22, 62, 12, 56, 1, [86, 70, 56], 0.1, 11); seg(C, 24, 74, 33, 70, 1, [86, 70, 56], 0.1, 12);
    return C;
  }
  function paintCrown() {
    const C = canvas(80, 40), rnd = mulberry32(1813);
    seg(C, 6, 30, 70, 26, 3, [88, 68, 50], 0.3, 14); seg(C, 20, 28, 34, 14, 2, [88, 68, 50], 0.3, 15); seg(C, 40, 27, 56, 12, 2, [88, 68, 50], 0.3, 16); seg(C, 58, 26, 66, 14, 1, [88, 68, 50], 0.3, 17);
    for (let i = 0; i < 380; i++) { const t = rnd(), x = 10 + t * 56 + (rnd() - 0.5) * 16, y = 26 - Math.sin(t * Math.PI) * 14 + (rnd() - 0.5) * 16, k = rnd(); const c = k < 0.4 ? [176, 94, 34] : k < 0.72 ? [134, 74, 30] : [104, 66, 32]; C.set(x, y, sh(c, 0.85 + rnd() * 0.3)); C.set(x + 1, y + 1, sh(c, 0.7)); }
    for (let i = 0; i < 5; i++) seg(C, 68 + i * 0.6, 26, 74 + i, 22 - i * 1.4, 1, [224, 206, 160], 0.1, 20 + i);
    return C;
  }
  function paintStake() {
    const C = canvas(20, 60);
    for (let y = 4; y < 60; y++) { const w = y < 12 ? 2 + (y - 4) * 0.4 : 5; for (let x = 0; x < w; x++) C.set(8 - w / 2 + x + 1, y, sh([142, 110, 74], 0.82 + 0.34 * (1 - x / w) + hh(x, y, 3) * 0.14)); }
    for (let y = 18; y < 28; y++) for (let x = 5; x < 12; x++) if ((x + y) % 3 !== 0) C.set(x, y, [176, 154, 108]);   // the lashing
    seg(C, 11, 26, 18, 36, 1, [176, 154, 108], 0.1, 31); seg(C, 18, 36, 14, 52, 1, [168, 146, 102], 0.2, 32); for (let k = 0; k < 4; k++) C.set(14 + k - 1.5, 53 + (k % 2), [214, 196, 150]);   // the cut end, frayed
    return C;
  }
  function paintSack(split) {
    const W = split ? 52 : 40, H = split ? 24 : 36, C = canvas(W, H);
    if (!split) {
      for (let y = 4; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - 19.5) / 19, v = (y - 20) / 16, d2 = u * u * 0.8 + v * v; if (d2 > 1 || (y < 10 && Math.abs(u) > 0.35 + (y - 4) * 0.08)) continue; const wv = ((x >> 1) + (y >> 1)) % 2 ? 1.06 : 0.94, lit = 1.12 - 0.34 * (x / W) - 0.15 * Math.max(0, v); const wet = y > H - 9 ? 0.78 : 1; C.set(x, y, sh([170, 142, 96], lit * wv * wet)); }
      for (let x = 14; x < 26; x++) { C.set(x, 5, [112, 88, 56]); C.set(x, 6, [96, 76, 48]); }
    } else {
      for (let y = 4; y < H; y++) for (let x = 0; x < 30; x++) { const u = (x - 14.5) / 15, v = (y - 14) / 10, d2 = u * u + v * v * 1.1; if (d2 > 1) continue; const wv = ((x >> 1) + (y >> 1)) % 2 ? 1.06 : 0.94; C.set(x, y, sh([166, 138, 92], (1.1 - 0.3 * (x / 30)) * wv)); }
      seg(C, 10, 8, 22, 17, 1, [40, 30, 22], 0.1, 41);
      for (let y = 12; y < H; y++) for (let x = 22; x < W; x++) { const k = (x - 22) / 30, hgt = 12 - k * 9 - hh(x, 7, 8) * 2; if (y - 12 < 0 || H - y > hgt) continue; if (hh(x, y, 43) < 0.9 - k * 0.3) C.set(x, y, sh([202, 176, 126], 0.88 + hh(x, y, 44) * 0.24)); }
    }
    return C;
  }
  function paintSpar() {
    const C = canvas(140, 22);
    for (let x = 0; x < 140; x++) { const t = x / 139, w = 8 - t * 2, y0 = 11 - w / 2 + Math.sin(x * 0.03) * 0.8; for (let y = 0; y < w; y++) { const lit = 1.12 - 0.5 * (y / w) + (hh(x, y, 51) - 0.5) * 0.12 + 0.06 * Math.sin(x * 0.5 + y); C.set(x, y0 + y + 1, sh([128, 98, 66], lit)); } }
    for (let i = 0; i < 9; i++) seg(C, 0 - i * 0.4, 8 + i * 0.7, 10 + hh(i, 1, 52) * 6, 6 + i * 0.9, 1, [226, 206, 160], 0.1, 53 + i);   // the splintered end
    for (const bx of [40, 92]) for (let y = 5; y < 17; y++) { C.set(bx, y, [58, 58, 64]); C.set(bx + 1, y, [78, 78, 84]); }
    return C;
  }
  function paintCloth() {
    const W = 96, H = 26, C = canvas(W, H);
    for (let x = 0; x < W; x++) { const yt = 7 + Math.sin(x * 0.11) * 3 + hh(x, 2, 61) * 5 * (x % 11 > 6 ? 1 : 0.2), yb = 22 - Math.sin(x * 0.07) * 2 - (x > 70 ? (x - 70) * 0.5 : 0); for (let y = yt; y < yb; y++) { const fold = 0.88 + 0.18 * Math.sin(x * 0.36 + y * 0.12) + (hh(x, Math.round(y), 62) - 0.5) * 0.1; C.set(x, y, sh([158, 134, 88], fold)); } }
    for (let x = 6; x < W - 10; x += 12) { const y = 10 + Math.sin(x * 0.11) * 2.2 + 1; for (let a = 0; a < 6.3; a += 0.8) C.set(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, [214, 204, 176]); C.set(x, y, [60, 50, 36]); }
    seg(C, 6, 12, 84, 12, 1, [184, 164, 116], 0.2, 63);
    return C;
  }
  function paintBoard() {
    const W = 80, H = 14, C = canvas(W, H);
    for (let y = 2; y < 12; y++) for (let x = 0; x < W; x++) C.set(x, y, sh([116, 90, 60], 1.12 - 0.5 * ((y - 2) / 10) + (hh(x >> 2, y, 71) - 0.5) * 0.16));
    for (let y = 2; y < 12; y++) { C.set(0, y, [226, 206, 160]); C.set(79, y, [226, 206, 160]); }
    for (let y = 3; y < 10; y++) for (let x = 24; x < 54; x++) { const u = (x - 39) / 15, v = (y - 6.5) / 3.4; if (u * u + v * v < 1 + (hh(x, y, 72) - 0.5) * 0.5) C.set(x, y, hh(x, y, 73) < 0.1 ? [88, 88, 92] : [22, 20, 20]); }
    for (let x = 56; x < 74; x++) for (let k = 0; k < 3; k++) C.set(x, 5 + k * 2 + (hh(x, k, 74) > 0.5 ? 1 : 0), [184, 160, 112]);
    seg(C, 60, 4, 66, 1, 1, [184, 160, 112], 0.2, 75); seg(C, 68, 9, 73, 12, 1, [184, 160, 112], 0.2, 76);
    return C;
  }
  let spritesDone = false;
  function paintSprites() {
    if (spritesDone) return true;
    if (typeof Engine === 'undefined' || !Engine.addSprite) return false;
    try {
      const add = (name, C, hs) => Engine.addSprite(name, { w: C.W, h: C.H, data: C.d, hs, cx: 0.5, dy: 0 });
      add(SPR.heapA, paintHeap(84, 36, 1821, true), 0.5); add(SPR.heapB, paintHeap(60, 40, 1823, false), 0.56); add(SPR.sod, paintSod(), 0.22);
      add(SPR.sapling, paintSapling(), 1.0); add(SPR.crown, paintCrown(), 0.5); add(SPR.stake, paintStake(), 0.78);
      add(SPR.sackA, paintSack(false), 0.42); add(SPR.sackB, paintSack(true), 0.28); add(SPR.spar, paintSpar(), 0.3); add(SPR.cloth, paintCloth(), 0.36); add(SPR.board, paintBoard(), 0.17);
      spritesDone = true;
    } catch (e) { warnOnce('sprites', e); }
    return spritesDone;
  }

  // ---------------------------------------------------------------- the plan: pure, from the Kestrel's place and the map
  const smooth = (e0, e1, v) => { const k = clamp((v - e0) / (e1 - e0), 0, 1); return k * k * (3 - 2 * k); };
  // the surface the hull left, as a height change at a point on the ground: banks thrown up, the gouge, the hollow, its keel trench, the heap
  function dz(L, x, y) {
    const t = L.tOf(x, y), s = L.sOf(x, y), as = Math.abs(s), tT = L.tT, tK = L.tK, tc = L.tc;
    let h = 0;
    // the run: a short first scar, a skip, then the long gouge, deepening, wider toward the hull
    const scar = (t0, t1, w0, w1, d0, d1) => {
      if (t < t0 - 0.6 || t > t1 + 0.6) return 0;
      const k = clamp((t - t0) / (t1 - t0), 0, 1), w = w0 + (w1 - w0) * k, dep = d0 + (d1 - d0) * k;
      const ragged = 1 + 0.22 * Math.sin(t * 1.7 + 0.4) + 0.14 * Math.sin(t * 4.3);
      const wr = w * ragged, edge = smooth(t0 - 0.6, t0 + 0.4, t) * smooth(t1 + 0.6, t1 - 0.4, t);
      const trench = -dep * (1 - smooth(0, wr, as)) * edge;
      const bank = 0.85 * dep * Math.exp(-Math.pow((as - wr * 1.25) / (0.5 + wr * 0.35), 2)) * edge;
      return trench + bank;
    };
    h += scar(tT, tT + 2.4, 0.6, 0.85, 0.08, 0.13);
    h += scar(tT + 4.6, tc - 3.6, 1.0, 1.7, 0.14, 0.32);
    // the hollow: the hull's own shape, longer than wide, pointed at the bow end (the north)
    const a = (t - tc) / 3.5;
    if (Math.abs(a) < 1.15) {
      const hw = 1.5 * Math.sqrt(Math.max(0, 1 - a * a * (a < 0 ? 0.8 : 1))) + 0.0;
      const bowl = -0.2 * (1 - smooth(0.25, Math.max(0.5, hw), as));
      const keel = -0.2 * Math.exp(-Math.pow(as / 0.42, 2)) * (1 - Math.pow(clamp(a, -1, 1), 2) * 0.7);
      h += bowl + keel;
      // the lip of the hollow, pressed up all round
      h += 0.07 * Math.exp(-Math.pow((as - hw - 0.35) / 0.4, 2)) * smooth(1.15, 0.6, Math.abs(a));
    }
    // the stern slewed round to the east: the ground there torn and shoved aside (s > 0 is the east)
    {
      const ts = (t - (tc + 1.3)) / 2.2, ss = (s - 1.6) / 1.6;
      h += -0.05 * Math.exp(-(ts * ts + ss * ss)) + 0.08 * Math.exp(-Math.pow((ts + 0.5) * 1.0, 2) - Math.pow((ss - 1.2) * 1.4, 2));
    }
    // the earth shoved up against her far end
    {
      const ts = (t - (tK + 3.9)) / 1.45, ss = s / 1.7;
      h += 0.36 * Math.exp(-(ts * ts + ss * ss * 0.8));
    }
    return h;
  }
  // the floor texture a cell takes, or null: from its centre, its neighbours' noise and its distance from the line
  function floorOf(L, cx, cy) {
    const x = cx + 0.5, y = cy + 0.5, t = L.tOf(x, y), s = L.sOf(x, y), as = Math.abs(s), tT = L.tT, tK = L.tK, tc = L.tc, r = hh(cx, cy, SEED + 3);
    if (t < tT - 0.8 || t > tK + 5.9) return null;
    // the hollow and its slewed end
    const a = (t - tc) / 3.5;
    const hw = Math.abs(a) < 1.15 ? 1.5 * Math.sqrt(Math.max(0, 1 - a * a)) : 0;
    const ts = t - (tc + 1.3);
    if (Math.abs(ts) < 2.6 && s > 0.2 && s < 3.2 && r < 0.9 - Math.abs(ts) * 0.12) return 'mud';
    if (Math.abs(a) < 1.1 && as < hw + 0.5) return as < 0.9 ? 'furrow' : (r < 0.55 ? 'furrow' : 'mud');
    if (t > tK + 2.4 && t < tK + 5.4 && as < 2.0 + (r - 0.5)) return 'throw';
    // the run: the scar, the skip (clods only), the gouge
    const inScar = (t0, t1, w0, w1) => { if (t < t0 - 0.4 || t > t1 + 0.4) return null; const k = clamp((t - t0) / (t1 - t0), 0, 1), w = (w0 + (w1 - w0) * k) * (1 + 0.22 * Math.sin(t * 1.7 + 0.4)); return w; };
    const w1 = inScar(tT, tT + 2.4, 0.6, 0.85), w2 = inScar(tT + 4.6, tc - 3.6, 1.0, 1.7);
    const w = w1 != null ? w1 : w2;
    if (w != null) {
      if (as < w + 0.35) return 'furrow';
      if (as < w * 1.25 + 1.5 && r < 0.78) return 'throw';
      if (as < w * 1.25 + 3.2 && r < 0.38) return 'flat';
    }
    if (t >= tT + 2.0 && t <= tT + 5.0 && as < 1.3 && r < 0.4) return 'throw';   // the skip: a few clods thrown where she was off the ground
    return null;
  }
  const HOLLOW_BOX = (L) => ({ t0: L.tc - 4.0, t1: L.tK + 6.0 });
  function plan(m, K) {
    const L = lineOf(K), P = { L, floors: [], verts: [], tops: [], ents: [] };
    // 1. floors
    const bx0 = Math.floor(Math.min(L.at(L.tT - 2, -7).x, L.at(L.tK + 6, -7).x, L.at(L.tT - 2, 7).x, L.at(L.tK + 6, 7).x)), bx1 = Math.ceil(Math.max(L.at(L.tT - 2, -7).x, L.at(L.tK + 6, -7).x, L.at(L.tT - 2, 7).x, L.at(L.tK + 6, 7).x));
    const by0 = Math.floor(Math.min(L.at(L.tT - 2, -7).y, L.at(L.tK + 6, 7).y)), by1 = Math.ceil(Math.max(L.at(L.tT - 2, -7).y, L.at(L.tK + 6.5, 7).y));
    const X0 = clamp(bx0, 1, m.w - 2), X1 = clamp(bx1, 1, m.w - 2), Y0 = clamp(by0, 1, m.h - 2), Y1 = clamp(by1, 1, m.h - 2);
    P.bbox = { x0: X0, y0: Y0, x1: X1, y1: Y1 };
    const cellFree = (x, y) => { if (m.get(x, y)) return false; const v = m.floorCells[y * m.w + x]; return !(v === 1 || v === 2 || v === 3); };   // open ground: the moss and its two variants, never water or rock
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (!cellFree(x, y)) continue; const f = floorOf(L, x, y); if (f) P.floors.push([x, y, f]); }
    // the marks of being got off: the barrow ruts and boot-prints, from the camp to the hull's east side, and one scorched place
    const ruts = [];
    for (let cx = Math.floor(L.at(L.tc, 2.4).x); cx <= Math.floor(L.at(L.tc, 4.4).x); cx++) { const cy = Math.round(L.at(L.tc - 0.4, 2.8).y); ruts.push([cx, cy]); }
    const seenF = new Map(P.floors.map((f) => [f[0] + ',' + f[1], f]));
    const put = (x, y, f) => { if (!cellFree(x, y)) return; const k = x + ',' + y; if (seenF.has(k)) seenF.get(k)[2] = f; else { const e = [x, y, f]; seenF.set(k, e); P.floors.push(e); } };
    for (const [x, y] of ruts) put(x, y, 'ruts');
    { const sp = L.at(L.tK + 1.2, -3.6), sx = Math.floor(sp.x), sy = Math.floor(sp.y); put(sx, sy, 'scorch'); put(sx + 1, sy, 'scorch'); P.scorch = { x: sx + 0.5, y: sy + 0.5 }; }
    P.ruts = ruts;
    // 2. heights: every vertex whose change is more than a hair
    for (let vy = Y0; vy <= Y1 + 1; vy++) for (let vx = X0; vx <= X1 + 1; vx++) { if (m.get(vx - 1, vy - 1) && m.get(vx, vy) && m.get(vx - 1, vy) && m.get(vx, vy - 1)) continue; const d = dz(L, vx, vy); if (Math.abs(d) > 0.004) P.verts.push([vx, vy, +d.toFixed(4)]); }
    // 3. the House's stepped roof, bitten away along the line
    const rnd = mulberry32(SEED + 11);
    for (let y = 3; y <= 12; y++) for (let x = 21; x <= 34; x++) {
      const c = m.get(x, y); if (!c || c.door || typeof c.top !== 'number' || c.tex !== 't_mausoleum') continue;
      const t = L.tOf(x + 0.5, y + 0.5), s = Math.abs(L.sOf(x + 0.5, y + 0.5)), v = rnd();
      const hw = 1.45 + 0.8 * Math.exp(-Math.pow((y - 7) / 3.2, 2)) + (v - 0.5) * 0.7;
      if (t < 0 || s > hw) continue;
      const cut = 0.55 + v * 0.45 + (1 - s / hw) * 0.55;
      P.tops.push([x, y, +Math.max(0.4, c.top - cut).toFixed(3)]);
    }
    // 4. the sprites
    placeEnts(m, L, P);
    return P;
  }
  // the things standing on the ground. A spot is taken only if nothing of the map's own stands within its clearance.
  function placeEnts(m, L, P) {
    const rnd = mulberry32(SEED + 21), own = m.entities.filter((e) => e && !e.transient && Number.isFinite(e.x));
    const taken = [];
    const free = (x, y, r) => { if (m.get(Math.floor(x), Math.floor(y)) || (m.floorCells && m.floorCells[Math.floor(y) * m.w + Math.floor(x)] === 2)) return false; for (const e of own) { if (e.kind === 'enemy' && Math.hypot(e.x - x, e.y - y) < r + 0.3) return false; if (Math.hypot(e.x - x, e.y - y) < r + (e.radius || 0.25)) return false; } for (const q of taken) if (Math.hypot(q[0] - x, q[1] - y) < r + q[2]) return false; return true; };
    const put = (key, sprite, x, y, o) => {
      o = o || {};
      const r = o.r == null ? 0.3 : o.r;
      if (!free(x, y, r)) return false;
      taken.push([x, y, r]);
      P.ents.push({ key, sprite, x: +x.toFixed(3), y: +y.toFixed(3), scale: o.scale || 1, solid: !!o.solid, radius: o.solid ? (o.rad || 0.14) : 0.05, label: o.label || '' });
      return true;
    };
    const tryAt = (key, sprite, t, s, o, tries) => { for (let i = 0; i < (tries || 6); i++) { const p = L.at(t + (rnd() - 0.5) * 1.4 * (i ? 1 : 0), s + (rnd() - 0.5) * 0.9 * (i ? 1 : 0)); if (put(key, sprite, p.x, p.y, o)) return true; } return false; };
    // the banks of the gouge: heaps and sods, and snapped saplings and flattened places farther out
    for (let i = 0; i < 12; i++) {
      const t = L.tT + 5.4 + i * ((L.tc - 3.8 - L.tT - 5.4) / 11) + (rnd() - 0.5) * 0.8, side = i % 2 ? 1 : -1, w = 1.0 + (1.7 - 1.0) * clamp((t - L.tT - 4.6) / (L.tc - 3.6 - L.tT - 4.6), 0, 1);
      tryAt('heap', rnd() < 0.5 ? SPR.heapA : SPR.heapB, t, side * (w * 1.3 + 0.6 + rnd() * 0.5), { scale: 1.3 + rnd() * 0.7, label: TX.heap, r: 0.55 });
    }
    for (let i = 0; i < 6; i++) { const t = L.tT + 5.0 + rnd() * (L.tc - 3.8 - L.tT - 5.0), side = rnd() < 0.5 ? -1 : 1; tryAt('sod', SPR.sod, t, side * (1.0 + rnd() * 1.6), { scale: 1.6 + rnd() * 0.8, label: TX.sod, r: 0.3 }); }
    for (let i = 0; i < 6; i++) { const t = L.tT + 3.0 + i * 2.4 + rnd() * 1.2, side = i % 2 ? 1 : -1; tryAt('sapling', SPR.sapling, t, side * (2.6 + rnd() * 1.0), { scale: 0.9 + rnd() * 0.3, label: TX.sapling, r: 0.4, solid: true, rad: 0.1 }, 10); }
    // the two crowns she took off the trees she cleared in the air: under the nearest oak or willow to the line before the first touch
    const trees = own.filter((e) => e.kind === 'deco' && (e.sprite === 'oak' || e.sprite === 'willow') && L.tOf(e.x, e.y) > 8 && L.tOf(e.x, e.y) < L.tT + 4 && Math.abs(L.sOf(e.x, e.y)) < 3.4).sort((a, b) => Math.abs(L.sOf(a.x, a.y)) - Math.abs(L.sOf(b.x, b.y))).slice(0, 2);
    for (const tr of trees) { const sd = L.sOf(tr.x, tr.y), dir = sd > 0 ? -1 : 1; for (let k = 0; k < 8; k++) { const o = L.at(L.tOf(tr.x, tr.y) + 0.6 + k * 0.25, sd + dir * (0.9 + k * 0.2)); if (put('crown', SPR.crown, o.x, o.y, { scale: 2.0, label: TX.crown, r: 0.7 })) break; } }
    // beside the hull: the stakes with their cut lines on the east, in a row along the hollow; ballast sacks on the west and by the stakes
    const row = [-2.2, -0.9, 0.7, 2.0];
    row.forEach((dt, i) => { tryAt('stake', SPR.stake, L.tc + dt, 2.35 + (i % 2) * 0.35, { scale: 1, label: TX.stake, solid: true, rad: 0.08, r: 0.3 }, 8); });
    tryAt('sack', SPR.sackA, L.tc - 1.2, -2.3, { scale: 1.4, label: TX.sack, solid: true, rad: 0.25, r: 0.5 }, 8);
    tryAt('sack', SPR.sackB, L.tc + 0.9, 3.0, { scale: 1.4, label: TX.sack, r: 0.6 }, 8);
    tryAt('spar', SPR.spar, L.tc + 0.3, -2.5, { scale: 1.5, label: TX.spar, r: 1.1 }, 8);
    tryAt('cloth', SPR.cloth, L.tK + 3.9, 0.3, { scale: 1.5, label: TX.cloth, r: 0.8 }, 8);
    tryAt('cloth', SPR.cloth, L.tc - 2.0, 3.4, { scale: 1.5, label: TX.cloth, r: 0.8 }, 8);
    tryAt('board', SPR.board, L.tc + 2.7, 2.6, { scale: 1.5, label: TX.board, r: 0.7 }, 8);
    tryAt('heap', SPR.heapB, L.tK + 3.6, -1.0, { scale: 2.4, label: TX.heap, r: 0.9 }, 6);
    tryAt('heap', SPR.heapA, L.tK + 4.2, 1.1, { scale: 2.7, label: TX.heap, r: 0.9 }, 6);
    return P;
  }

  // ---------------------------------------------------------------- laying and taking up
  function kestrelOf(m) { return m && m.entities ? m.entities.find((e) => e && e.kind === 'deco' && e.sprite === 'kestrel' && !e.transient) : null; }
  function strip(m) {
    if (!m || !m.entities) return 0;
    const n = m.entities.length;
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && e._p178c && e.transient) m.entities.splice(i, 1); }
    return n - m.entities.length;
  }
  function addEnts(m, P) { for (const e of P.ents) m.entities.push({ kind: 'deco', sprite: e.sprite, x: e.x, y: e.y, scale: e.scale, solid: e.solid, radius: e.radius, label: e.label, transient: true, _decor: true, _p178c: e.key }); }
  function lay(m, want) {
    if (!m || m.id !== MAPID || !m.cells || !m.floorCells) return false;
    const st = m._p178c || (m._p178c = { laid: false });
    if (want) {
      const k = kestrelOf(m); if (!k || k.hidden) { if (st.laid) lay(m, false); return false; }
      if (st.laid && st.k && st.k.x === k.x && st.k.y === k.y) { if (!m.entities.some((e) => e && e._p178c)) addEnts(m, st.plan); return true; }   // the engine drops transient things when the map is left: stand them again
      if (st.laid) lay(m, false);
      if (!paintTextures()) return false;
      paintSprites();
      const P = plan(m, { x: k.x, y: k.y });
      const W1 = m.w + 1;
      // remember what was there, then change it
      st.floors = new Map(); st.verts = new Map(); st.tops = new Map(); st.cellState = new Map();
      const idx = {}; for (const key of Object.keys(TEXNAME)) { const name = TEXNAME[key]; let i = m.floorTextures.indexOf(name); if (i < 0) { if (m.floorTextures.length >= 255) { idx[key] = -1; continue; } i = m.floorTextures.push(name) - 1; } idx[key] = i; }
      for (const [x, y, f] of P.floors) { if (idx[f] < 0) continue; const i = y * m.w + x; st.floors.set(i, m.floorCells[i]); m.setFloor(x, y, idx[f]); }
      if (P.verts.length) {
        const V = m.ensureVerts(), L0 = m.ensureLvls();
        for (let y = P.bbox.y0 - 1; y <= P.bbox.y1 + 1; y++) for (let x = P.bbox.x0 - 1; x <= P.bbox.x1 + 1; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; const i = y * m.w + x; st.cellState.set(i, [m.smooth[i], L0[i]]); }
        for (const [vx, vy, d] of P.verts) { const j = vy * W1 + vx; st.verts.set(j, V[j]); V[j] = V[j] + d; }
        m.syncSlopes(P.bbox.x0 - 1, P.bbox.y0 - 1, P.bbox.x1 + 1, P.bbox.y1 + 1);
      }
      for (const [x, y, top] of P.tops) { const c = m.get(x, y); if (c) { st.tops.set(y * m.w + x, c.top); c.top = top; } }
      st.laid = true; st.k = { x: k.x, y: k.y }; st.plan = P;
      strip(m); addEnts(m, P);
    } else if (st.laid) {
      const W1 = m.w + 1;
      for (const [i, v] of st.floors) m.floorCells[i] = v;
      if (st.verts.size && m.verts) {
        for (const [j, v] of st.verts) m.verts[j] = v;
        for (const [i, [sm, lv]] of st.cellState) { m.smooth[i] = sm; m.lvls[i] = lv; }
      }
      for (const [i, top] of st.tops) { const c = m.cells[i]; if (c) c.top = top; }
      st.laid = false; st.floors = st.verts = st.tops = st.cellState = null; st.plan = null; st.k = null;
      strip(m);
    }
    return true;
  }
  function sync(m) { if (!m || m.id !== MAPID) return; lay(m, on()); }

  // ---------------------------------------------------------------- wiring
  function wire() {
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.mapId === MAPID && G.map) { sync(G.map); if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } } catch (e) { warnOnce('load', e); } return r; };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => {
      try {
        if (!hasG() || !G.maps) return;
        const m = G.maps[MAPID]; if (m) lay(m, on());
        if (G.map && G.map.id === MAPID && G.map !== m) lay(G.map, on());
        if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate();
      } catch (e) { warnOnce('change', e); }
    });
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-crash178')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.opt + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSub; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-crash178'; b.type = 'button'; b.setAttribute('aria-label', TX.opt);
            const show = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX[FLAG] = !on(); if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); if (typeof GFX.changed === 'function') GFX.changed(); show(); };
            show(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, FLAG, MAPID, E, TEXNAME, SPR, on, lineOf, plan, dz, floorOf, lay, sync, strip, paintTextures, paintSprites, kestrelOf };
})();
if (typeof window !== 'undefined') window.CRASH178 = CRASH178;
