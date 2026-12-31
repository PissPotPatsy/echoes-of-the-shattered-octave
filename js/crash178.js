// ============================================================
//  crash178 — Phase 178, sixth pass: where the Kestrel came down, and the torn earth (the owner, 8 Dec 2026: "where did the
//  airship crash at? There should be torn up earth as well where it crashed and stopped").
//
//  CANON.
//    The game (js/maps.js, buildDeepWoods, "the crash"): the Drift-Kestrel lies "on her side in the willows" at (23.6, 44.8) in the
//    Deep Woods, with the camp fire, the lift-tank holed, and the deck-plank with two scorched footprints. That is where she
//    stopped. This module does not move her.
//    Book Four, Part One (l. 1272-1290): the House is "a long low building of grey stone ... on a rise above a frozen pool",
//    and "The Kestrel had come down through the roof in Leaffall, holed, when they ran from the Office cutter with Jory Quill's
//    footprints on the foredeck, and the beams had been rotten for years before that" (Leaffall by the Reach's months is the game's
//    Harvestmonth); the beams lie across the desks on the south side. The scriptorium "was on the first floor, at the east end".
//  BUILT [PROPOSED unless quoted above]. The one line is the room's own crash axis (js/rooms178.js, CRASH: in at the north-east of
//    the roof, out toward the south side) turned about its entry point until it points from the House's east end to the Kestrel's
//    resting place, and extended:
//      1. The House, outside (the Deep Woods map, a solid block, x 21-34, y 3-12): a pitched slate roof (crash178m.js) torn along the line by one
//         ragged edge, the stepped cells under the tear taken down, the north wall broken in a V at the entry with its stones spilled.
//      2. Airborne, she clips two tree crowns (a fallen crown lies under each) and touches the ground once, south of the court, where
//         the lamps of the camp are not: a continuous trench, narrowing to nothing where she skipped and widening toward the hollow,
//         throwing raw soil up both sides in uneven banks and lumpy heaps, turning sods grass-side down, tearing roots, snapping saplings.
//      3. Where she stopped: a hull-shaped hollow, longer than wide, with a keel trench pressed along its middle, the mud churned
//         where her stern slewed round to the east, a lumpy heap of earth shoved up against her far end.
//      4. Marks of being got off her: four stakes with cut lines, two ballast sacks, a broken spar, a torn length of gasbag cloth,
//         a board with tar and caulking, boot-prints and barrow ruts in the mud, one scorched place. Modest; days old; nothing green.
//    The north of the map is only three cells deep, so she could not have run in along the ground: she comes down out of the air
//    over the House, and the earth is torn only from where she first touched it.
//  Everything is made on map entry from a seeded generator (mulberry32), the same every time, with no random call. The ground is
//  the map's own vertex heights (what the player walks) with a mesh drawn over them by crash178m.js; the stakes and the rest are transient
//  sprites, lifted onto the mesh where it stands above the walked ground. Nothing is saved.
//  Switch: GFX.crash178 (an art flag; Options -> "The torn earth"). Off, or under GFX.plain(), the ground is put back exactly.
// ============================================================
'use strict';

const CRASH178 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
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
  // ---------------------------------------------------------------- the sprites
  const SPR = { sapling: 'p178_sapling', crown: 'p178_crown', stake: 'p178_stake', sackA: 'p178_sackA', sackB: 'p178_sackB', spar: 'p178_spar', cloth: 'p178_cloth', board: 'p178_board' };
  function canvas(W, H) {
    const d = new Uint32Array(W * H);
    return { W, H, d, set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = pk(c[0], c[1], c[2]); }, has(x, y) { return x >= 0 && y >= 0 && x < W && y < H && d[y * W + x] !== 0; }, get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? d[y * W + x] : 0; } };
  }
  const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  function seg(C, x0, y0, x1, y1, w, col, jit, seed) {
    const L = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= L; i++) { const t = i / L, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (let q = -Math.floor(w / 2); q <= Math.floor(w / 2); q++) { const n = jit ? (hh(i, q, seed || 5) - 0.5) * jit : 0; const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0); C.set(x + (horiz ? 0 : q), y + (horiz ? q : 0), sh(col, 1 + n)); } }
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
      add(SPR.sapling, paintSapling(), 1.0); add(SPR.crown, paintCrown(), 0.5); add(SPR.stake, paintStake(), 0.78);
      add(SPR.sackA, paintSack(false), 0.42); add(SPR.sackB, paintSack(true), 0.28); add(SPR.spar, paintSpar(), 0.3); add(SPR.cloth, paintCloth(), 0.36); add(SPR.board, paintBoard(), 0.17);
      spritesDone = true;
    } catch (e) { warnOnce('sprites', e); }
    return spritesDone;
  }

  // ---------------------------------------------------------------- the plan: pure, from the Kestrel's place and the map
  const smooth = (e0, e1, v) => { const k = clamp((v - e0) / (e1 - e0), 0, 1); return k * k * (3 - 2 * k); };
  const sm01 = (f) => f * f * (3 - 2 * f);
  // value noise: smooth, seeded, no tile, no random call (lattice values from the hash)
  const vn1 = (x, s) => { const i = Math.floor(x), f = sm01(x - i), a = hh(i, 7, SEED + s), b = hh(i + 1, 7, SEED + s); return a + (b - a) * f; };
  const vn2 = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm01(x - xi), fy = sm01(y - yi), a = hh(xi, yi, SEED + s), b = hh(xi + 1, yi, SEED + s), c = hh(xi, yi + 1, SEED + s), d = hh(xi + 1, yi + 1, SEED + s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  // the trench she dug on the ground: it starts as a point, narrows to almost nothing where she skipped, and widens and deepens toward the hollow,
  // its two sides unlike, its line wandering. Null off its length.
  function runOf(L, t) {
    const t0 = L.tT - 0.6, t1 = L.tc - 2.4;
    if (t < t0 || t > t1 + 1.8) return null;
    const k = clamp((t - L.tT) / (t1 - L.tT), 0, 1), skip = Math.exp(-Math.pow((t - (L.tT + 3.5)) / 0.9, 2));
    const head = smooth(t0, t0 + 1.0, t), tail = smooth(t1 + 1.8, t1 + 0.2, t);
    const wv = (0.36 + 0.95 * smooth(0, 1, k)) * (0.74 + 0.52 * vn1(t * 0.6, 31)) * (1 - 0.6 * skip);
    const dep = (0.09 + 0.36 * smooth(0, 1, k)) * (0.72 + 0.56 * vn1(t * 0.75, 34)) * (1 - 0.72 * skip) * head * tail;
    const mid = (0.26 * Math.sin(0.5 * t + 1.2) + 0.12 * Math.sin(1.3 * t + 0.3)) * smooth(L.tc - 1.5, L.tc - 5.5, t);
    return { k, skip, wl: wv * (0.8 + 0.4 * vn1(t * 1.1 + 5, 32)), wr: wv * (0.8 + 0.4 * vn1(t * 0.9 + 11, 33)), dep, mid };
  }
  // the heaps she threw up along the trench, each its own size and lean (a lumpy mound, never a pyramid)
  function moundsOf(L) {
    if (L._mounds) return L._mounds;
    const out = [], n = 11;
    for (let i = 0; i < n; i++) {
      const t = L.tT + 1.4 + (i + 0.5) * ((L.tc - 3.4 - L.tT - 1.4) / n) + (hh(i, 1, SEED + 60) - 0.5) * 0.9, side = i % 2 ? 1 : -1, r = runOf(L, t);
      if (!r) continue;
      const sw = side > 0 ? r.wr : r.wl;
      out.push({ t, s: r.mid + side * (sw * 1.12 + 0.6 + hh(i, 2, SEED + 60) * 0.7), rt: 0.6 + hh(i, 3, SEED + 60) * 0.55, rs: 0.4 + hh(i, 4, SEED + 60) * 0.35, h: (0.14 + 0.3 * hh(i, 5, SEED + 60)) * (0.5 + r.k), a: (hh(i, 6, SEED + 60) - 0.5) * 1.3, i });
    }
    return (L._mounds = out);
  }
  // the surface the hull left, as a height change at a point on the ground: the trench and its banks, the hollow with its keel trench, the heaps
  function dz(L, x, y) {
    const t = L.tOf(x, y), s0 = L.sOf(x, y), tT = L.tT, tK = L.tK, tc = L.tc;
    if (t < tT - 1.6 || t > tK + 7.4 || Math.abs(s0) > 7.5) return 0;
    let neg = 0, pos = 0, add = 0;
    const r = runOf(L, t);
    if (r) {
      const s = s0 - r.mid, as = Math.abs(s), sw = Math.max(0.12, s > 0 ? r.wr : r.wl);
      const tear = (vn2(x * 2.1, y * 2.1, 41) - 0.5) * (0.3 + 0.35 * sw), a = (as + tear) / sw, wall = 1 - smooth(0.6, 1.0, a);
      neg = -r.dep * wall + (vn2(x * 3.3, y * 3.3, 42) - 0.5) * 0.23 * r.dep * wall;
      const c = sw * 1.12 + 0.1, sg = 0.34 + 0.2 * sw;
      pos = 0.95 * r.dep * (0.6 + 0.7 * vn1(t * 0.85 + (s > 0 ? 7 : 19), 43)) * Math.exp(-Math.pow((as + tear * 0.6 - c) / sg, 2)) * (0.45 + 1.1 * vn2(x * 3.0, y * 3.0, 44));
    }
    // the hollow: the hull's own shape, longer than wide, pointed at the bow end (the north), the keel pressed along its middle, its lip pushed up
    const a = (t - tc) / 3.5;
    if (Math.abs(a) < 1.2) {
      const as = Math.abs(s0), end = smooth(1.2, 0.7, Math.abs(a)), hw = 1.5 * Math.sqrt(Math.max(0, 1 - a * a * (a < 0 ? 0.8 : 1))) * (1 + 0.3 * (vn2(x * 1.4, y * 1.4, 45) - 0.5));
      const bowl = -0.26 * (1 - smooth(0.25, Math.max(0.5, hw), as)) * end, keel = -0.22 * Math.exp(-Math.pow(as / 0.42, 2)) * (1 - Math.pow(clamp(a, -1, 1), 2) * 0.7) * end;
      neg = Math.min(neg, bowl + keel);
      pos = Math.max(pos, 0.1 * Math.exp(-Math.pow((as - hw - 0.35) / 0.4, 2)) * end * (0.7 + 0.6 * vn2(x * 2.6, y * 2.6, 46)));
    }
    // the stern slewed round to the east: the ground there torn and shoved aside (s > 0 is the east)
    { const ts = (t - (tc + 1.3)) / 2.2, ss = (s0 - 1.6) / 1.6; add += -0.06 * Math.exp(-(ts * ts + ss * ss)) + 0.09 * Math.exp(-Math.pow(ts + 0.5, 2) - Math.pow((ss - 1.2) * 1.4, 2)) * (0.6 + 0.8 * vn2(x * 2.8, y * 2.8, 47)); }
    // the earth shoved up against her far end: one lumpy heap with a second riding on it
    { const ts = (t - (tK + 3.9)) / 1.5, ss = s0 / 1.8; add += 0.4 * Math.exp(-(ts * ts + ss * ss * 0.8)) * (0.6 + 0.85 * vn2(x * 2.7, y * 2.7, 48)); const t2 = (t - (tK + 4.4)) / 0.7, s2 = (s0 - 0.8) / 0.6; add += 0.16 * Math.exp(-(t2 * t2 + s2 * s2)) * (0.5 + vn2(x * 4, y * 4, 49)); }
    for (const q of moundsOf(L)) {
      const u = t - q.t, v = s0 - q.s, ca = Math.cos(q.a), sa = Math.sin(q.a), tu = (u * ca + v * sa) / q.rt, sv = (-u * sa + v * ca) / q.rs, g = tu * tu + sv * sv;
      if (g < 9) add += q.h * Math.exp(-g) * (0.4 + 1.25 * vn2(x * 3.1, y * 3.1, 50 + (q.i % 5)));
    }
    return neg + pos + add;
  }
  // the House's roof, as she tore it: a band along the line, wide where she was deepest in it and ragged at its edge. holeIn(x, y, m) is true inside the
  // band shrunk by m (m < 0 grows it). The slates, the boards, the rafters and the cells of the stepped roof below all read this one edge.
  const ROOF = { x0: 20.65, x1: 35.35, y0: 2.65, y1: 13.35, ym: 8.0 };
  function holeW(L, x, y) {
    const t = L.tOf(x, y), s = Math.abs(L.sOf(x, y)), hw = 1.5 + 0.75 * Math.exp(-Math.pow((y - ROOF.ym) / 3.3, 2)) + 0.5 * (vn2(x * 1.5, y * 1.5, 51) - 0.5);
    return hw * smooth(-1.4, 0.6, t) - s;
  }
  const holeIn = (L, x, y, m) => y < ROOF.y1 + 0.2 && holeW(L, x, y) > (m || 0);
  const VBREACH = [[31, 3, 0.92], [32, 3, 0.62], [33, 3, 0.4], [34, 3, 0.8]];   // the north wall, broken in a V where she came in: cell, height of what is left above the ground
  const HOUSE = { x0: 21, x1: 34, y0: 3, y1: 12 };
  function plan(m, K) {
    const L = lineOf(K), P = { L, verts: [], tops: [], ents: [] };
    const bx0 = Math.floor(Math.min(L.at(L.tT - 2, -7).x, L.at(L.tK + 6, -7).x, L.at(L.tT - 2, 7).x, L.at(L.tK + 6, 7).x)), bx1 = Math.ceil(Math.max(L.at(L.tT - 2, -7).x, L.at(L.tK + 6, -7).x, L.at(L.tT - 2, 7).x, L.at(L.tK + 6, 7).x));
    const by0 = Math.floor(Math.min(L.at(L.tT - 2, -7).y, L.at(L.tK + 6, 7).y)), by1 = Math.ceil(Math.max(L.at(L.tT - 2, -7).y, L.at(L.tK + 6.5, 7).y));
    const X0 = clamp(bx0, 1, m.w - 2), X1 = clamp(bx1, 1, m.w - 2), Y0 = clamp(by0, 1, m.h - 2), Y1 = clamp(by1, 1, m.h - 2);
    P.bbox = { x0: X0, y0: Y0, x1: X1, y1: Y1 };
    // 1. heights. A vertex takes half its own change and half of the deepest change around it, so a trench narrower than a cell still cuts the ground
    // (the player walks the map's own height; the mesh over it, crash178m.js, holds the finer shape and never lies below it)
    for (let vy = Y0; vy <= Y1 + 1; vy++) for (let vx = X0; vx <= X1 + 1; vx++) {
      if (m.get(vx - 1, vy - 1) && m.get(vx, vy) && m.get(vx - 1, vy) && m.get(vx, vy - 1)) continue;
      const own = dz(L, vx, vy); let lo = own;
      for (const [ox, oy] of [[-0.6, -0.6], [0, -0.6], [0.6, -0.6], [-0.6, 0], [0.6, 0], [-0.6, 0.6], [0, 0.6], [0.6, 0.6]]) lo = Math.min(lo, dz(L, vx + ox, vy + oy));
      const d = 0.5 * own + 0.5 * lo; if (Math.abs(d) > 0.004) P.verts.push([vx, vy, +d.toFixed(4)]);
    }
    // 2. the House: the stepped cells under the torn roof are taken down to a floor, and the north wall is broken in a V
    for (let y = HOUSE.y0; y <= HOUSE.y1; y++) for (let x = HOUSE.x0; x <= HOUSE.x1; x++) {
      const c = m.get(x, y); if (!c || c.door || c.tex !== 't_mausoleum') continue;
      const br = VBREACH.find((b) => b[0] === x && b[1] === y);
      if (br) { P.tops.push([x, y, +(m.groundAt(x + 0.5, y + 0.5) + br[2]).toFixed(3)]); continue; }
      if (typeof c.top !== 'number') continue;
      if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([ox, oy]) => holeIn(L, x + ox, y + oy, 0.25))) P.tops.push([x, y, +(m.groundAt(x + 0.5, y + 0.5) + 0.45).toFixed(3)]);
    }
    // 3. the sprites
    placeEnts(m, L, P);
    return P;
  }
  // the change a plan makes to the ground at a point (the bilinear of its vertices, as the engine reads a slope)
  function deltaAt(P, W1, x, y) {
    if (!P._dv) { P._dv = new Map(); for (const [vx, vy, d] of P.verts) P._dv.set(vy * W1 + vx, d); }
    const cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy, g = (i, j) => P._dv.get((cy + j) * W1 + cx + i) || 0;
    return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy;
  }
  // how far the mesh stands above the ground the player walks, at a point: what a sprite is lifted by to stand on it
  const liftAt = (L, P, W1, x, y) => Math.max(0, dz(L, x, y) - deltaAt(P, W1, x, y));
  // the things standing on the ground. A spot is taken only if nothing of the map's own stands within its clearance.
  function placeEnts(m, L, P) {
    const rnd = mulberry32(SEED + 21), own = m.entities.filter((e) => e && !e.transient && Number.isFinite(e.x)), W1 = m.w + 1;
    const taken = [];
    const free = (x, y, r) => { if (m.get(Math.floor(x), Math.floor(y)) || (m.floorCells && m.floorCells[Math.floor(y) * m.w + Math.floor(x)] === 2)) return false; for (const e of own) { if (e.kind === 'enemy' && Math.hypot(e.x - x, e.y - y) < r + 0.3) return false; if (Math.hypot(e.x - x, e.y - y) < r + (e.radius || 0.25)) return false; } for (const q of taken) if (Math.hypot(q[0] - x, q[1] - y) < r + q[2]) return false; return true; };
    const put = (key, sprite, x, y, o) => {
      o = o || {};
      const r = o.r == null ? 0.3 : o.r;
      if (!free(x, y, r)) return false;
      const lift = liftAt(L, P, W1, x, y);
      taken.push([x, y, r]);
      P.ents.push({ key, sprite, x: +x.toFixed(3), y: +y.toFixed(3), scale: o.scale || 1, solid: !!o.solid, radius: o.solid ? (o.rad || 0.14) : 0.05, label: o.label || '', yOff: lift > 0.015 ? +(-lift).toFixed(3) : 0 });
      return true;
    };
    const tryAt = (key, sprite, t, s, o, tries) => { for (let i = 0; i < (tries || 6); i++) { const p = L.at(t + (rnd() - 0.5) * 1.4 * (i ? 1 : 0), s + (rnd() - 0.5) * 0.9 * (i ? 1 : 0)); if (put(key, sprite, p.x, p.y, o)) return true; } return false; };
    // snapped saplings along the run, a little off it
    for (let i = 0; i < 6; i++) { const t = L.tT + 3.0 + i * 2.4 + rnd() * 1.2, side = i % 2 ? 1 : -1; tryAt('sapling', SPR.sapling, t, side * (3.2 + rnd() * 1.0), { scale: 0.9 + rnd() * 0.3, label: TX.sapling, r: 0.4, solid: true, rad: 0.1 }, 10); }
    // the two crowns she took off the trees she cleared in the air: under the nearest oak or willow to the line before the first touch
    const trees = own.filter((e) => e.kind === 'deco' && (e.sprite === 'oak' || e.sprite === 'willow') && L.tOf(e.x, e.y) > 8 && L.tOf(e.x, e.y) < L.tT + 4 && Math.abs(L.sOf(e.x, e.y)) < 3.4).sort((a, b) => Math.abs(L.sOf(a.x, a.y)) - Math.abs(L.sOf(b.x, b.y))).slice(0, 2);
    for (const tr of trees) { const sd = L.sOf(tr.x, tr.y), dir = sd > 0 ? -1 : 1; for (let k = 0; k < 8; k++) { const o = L.at(L.tOf(tr.x, tr.y) + 0.6 + k * 0.25, sd + dir * (0.9 + k * 0.2)); if (put('crown', SPR.crown, o.x, o.y, { scale: 2.0, label: TX.crown, r: 0.7 })) break; } }
    // beside the hull: the stakes with their cut lines on the east, in a row along the hollow; ballast sacks on the west and by the stakes
    const row = [-2.2, -0.9, 0.7, 2.0];
    row.forEach((dt, i) => { tryAt('stake', SPR.stake, L.tc + dt, 2.7 + (i % 2) * 0.35, { scale: 1, label: TX.stake, solid: true, rad: 0.08, r: 0.3 }, 8); });
    tryAt('sack', SPR.sackA, L.tc - 1.2, -2.6, { scale: 1.4, label: TX.sack, solid: true, rad: 0.25, r: 0.5 }, 8);
    tryAt('sack', SPR.sackB, L.tc + 0.9, 3.4, { scale: 1.4, label: TX.sack, r: 0.6 }, 8);
    tryAt('spar', SPR.spar, L.tc + 0.3, -2.9, { scale: 1.5, label: TX.spar, r: 1.1 }, 8);
    tryAt('cloth', SPR.cloth, L.tK + 3.9, 0.3, { scale: 1.5, label: TX.cloth, r: 0.8 }, 8);
    tryAt('cloth', SPR.cloth, L.tc - 2.0, 3.8, { scale: 1.5, label: TX.cloth, r: 0.8 }, 8);
    tryAt('board', SPR.board, L.tc + 2.7, 3.0, { scale: 1.5, label: TX.board, r: 0.7 }, 8);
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
  function addEnts(m, P) { for (const e of P.ents) m.entities.push({ kind: 'deco', sprite: e.sprite, x: e.x, y: e.y, scale: e.scale, solid: e.solid, radius: e.radius, label: e.label, yOff: e.yOff || 0, transient: true, _decor: true, _p178c: e.key }); }
  let planSerial = 0;
  function lay(m, want) {
    if (!m || m.id !== MAPID || !m.cells || !m.floorCells) return false;
    const st = m._p178c || (m._p178c = { laid: false });
    if (want) {
      const k = kestrelOf(m); if (!k || k.hidden) { if (st.laid) lay(m, false); return false; }
      if (st.laid && st.k && st.k.x === k.x && st.k.y === k.y) { if (!m.entities.some((e) => e && e._p178c)) addEnts(m, st.plan); return true; }   // the engine drops transient things when the map is left: stand them again
      if (st.laid) lay(m, false);
      if (!paintSprites()) return false;
      const P = plan(m, { x: k.x, y: k.y });
      const W1 = m.w + 1;
      // the mesh (crash178m.js) reads the ground as it was, so it is made before the ground is changed
      try { if (typeof CRASH178M !== 'undefined' && CRASH178M.build) P.mesh = CRASH178M.build(m, P); } catch (e) { warnOnce('mesh', e); }
      P.serial = ++planSerial;
      // remember what was there, then change it
      st.verts = new Map(); st.tops = new Map(); st.cellState = new Map();
      if (P.verts.length) {
        const V = m.ensureVerts(), L0 = m.ensureLvls();
        for (let y = P.bbox.y0 - 1; y <= P.bbox.y1 + 1; y++) for (let x = P.bbox.x0 - 1; x <= P.bbox.x1 + 1; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; const i = y * m.w + x; st.cellState.set(i, [m.smooth[i], L0[i]]); }
        for (const [vx, vy, d] of P.verts) { const j = vy * W1 + vx; st.verts.set(j, V[j]); V[j] = V[j] + d; }
        m.syncSlopes(P.bbox.x0 - 1, P.bbox.y0 - 1, P.bbox.x1 + 1, P.bbox.y1 + 1);
      }
      for (const [x, y, top] of P.tops) { const c = m.get(x, y); if (c) { st.tops.set(y * m.w + x, Object.prototype.hasOwnProperty.call(c, 'top') ? c.top : undefined); c.top = top; } }
      st.laid = true; st.k = { x: k.x, y: k.y }; st.plan = P;
      strip(m); addEnts(m, P);
    } else if (st.laid) {
      if (st.verts.size && m.verts) {
        for (const [j, v] of st.verts) m.verts[j] = v;
        for (const [i, [sm, lv]] of st.cellState) { m.smooth[i] = sm; m.lvls[i] = lv; }
      }
      for (const [i, top] of st.tops) { const c = m.cells[i]; if (c) { if (top === undefined) delete c.top; else c.top = top; } }
      st.laid = false; st.verts = st.tops = st.cellState = null; st.plan = null; st.k = null;
      strip(m);
    }
    return true;
  }
  function sync(m) { if (!m || m.id !== MAPID) return false; const was = !!(m._p178c && m._p178c.laid) && m._p178c.plan; lay(m, on()); const now = !!(m._p178c && m._p178c.laid) && m._p178c.plan; if (was !== now) seat(m); return was !== now; }
  // (Phase 190) the ground changed under a map: the engine's relief scan is redone, and if it is the map in play the player's feet and eye are
  // set on the new ground. loadMap settles the feet before this module lays the earth, so on the first visit (and on the first after the switch
  // changed) the eye stood on the ground as it was: far14's red checks since #80 were that, not the far look.
  function seat(m) {
    try { if (typeof Engine !== 'undefined' && Engine.scanRelief) Engine.scanRelief(m); } catch (e) { warnOnce('rescan', e); }
    try { if (hasG() && G.map === m && G.player && typeof settleFeet === 'function') settleFeet(); } catch (e) { warnOnce('seat', e); }
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.mapId === MAPID && G.map) { sync(G.map); if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } } catch (e) { warnOnce('load', e); } return r; };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => {
      try {
        if (!hasG() || !G.maps) return;
        const m = G.maps[MAPID]; if (m) sync(m);
        if (G.map && G.map.id === MAPID && G.map !== m) sync(G.map);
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
  return { TX, TEXTS, FLAG, MAPID, E, SPR, ROOF, HOUSE, VBREACH, on, lineOf, plan, dz, runOf, moundsOf, holeW, holeIn, deltaAt, liftAt, vn1, vn2, smooth, hh, mulberry32, lay, sync, seat, strip, paintSprites, kestrelOf };
})();
if (typeof window !== 'undefined') window.CRASH178 = CRASH178;
