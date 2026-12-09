// ============================================================
//  rooms162 — Phase 162: ceilings to the house, windows to the day, and Book Two's rooms.
//
//  The owner, 8 Dec 2026: "lighting through windows is an excellent idea. decide the ceiling heights and shapes by what the
//  building looks like and by how rich or wealthy and handy that person may be. proceed with the roadmap".
//
//  1. CEILINGS. Every room js/lived160.js dresses now has a house behind it: what the building is from outside (js/eaves78.js:
//     Oakhaven's jettied two-storey houses, the Hollow's one-storey rows under thatch, Wethercombe's flint and thatch, the
//     Coast's rooms cut back into the rock) and what its people could afford and make (`means`: poor, modest, well, rich,
//     civic, work; `handy`). The shape follows from both:
//       flat    a floor above (a two-storey house, an inn with rooms over): beams and joists, as Phase 160 made them
//       open    nothing above but the roof: the rafters, purlins and ridge, under thatch, boards, straw or driftwood; a hall's
//               and a barn's trusses (tie-beams and king-posts, the Greenhall's carved); a cottage's collars, its poles crooked
//       vault   a barrel vault, limewashed, with ribs (the Chapel of the Carillon; the Harbour office's cool stone)
//       rock    hewn rock, low and uneven (the rooms cut back into the cliff on the Salt Stair)
//       deck    a ship's deck overhead: beams close together, hanging knees, the frames of the hull on the walls
//       coved   lime plaster coved down to a cornice, and a rose in the middle (the Governor's house, the physician's)
//     Heights: a poor house is low at the eaves (1.1 to 1.2, where people are 1.0), a modest one 1.3, the well-off 1.4 to
//     1.5, the rich and the halls higher. The classic renderer gets the same heights, cell by cell.
//  2. WINDOWS. Each room gets windows in its outside walls (the map's outer ring), as many and as fine as its people could
//     pay for: a shuttered hole with oiled cloth or horn for the poor, small square leads, diamond quarrels and curtains for
//     the well-off, a deep splay in the rock, round scuttles in a hull. Never over a hearth, a shelf, a bed or a door. A room
//     whose book gives it a window has that one (Marrin Tace's "one window onto the harbour"; the chandler's helm "in the
//     window"). The glass shows the sky by the hour, and the daylight comes in: a cool light inside each window by day, warm
//     at dawn and dusk, a little moonlight at night (the engine's own point lights, so both renderers and the dark-interiors
//     pass use it).
//  3. BOOK TWO'S ROOMS (Port Cantabile, Memoryday the seventh of Ashfall 419, js/cantabile17.js's day; Driftwood Cay; the
//     Kestrel below): the Harbour office's long table with the Harbour's hands at it, the chandler's counter and his
//     customers, Marrin Tace's table laid for one and the second chair, Hesper's children at the long tables at meals and
//     in their cots at night, the Kestrel's mess and hold under her deck. Each is reachable only in its own session, so its
//     people need no gate beyond it.
//  Every invented fact is [PROPOSED]; the book's lines are quoted with their file and line in the record (story/Game Layer/
//  Phase 162 ...). Switch: GFX.lived160 (Options, "Rooms lived in"), off in the Original preset. Nothing is saved.
// ============================================================
'use strict';

const ROOMS162 = (function () {
  if (typeof LIVED160 === 'undefined' || !LIVED160.HOOKS) return null;
  const L6 = LIVED160, { HOOKS, U, ROOMS, ROLES, C, DRAW, PIECE } = L6;
  const PI = Math.PI, { hash, mul } = U;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('rooms162: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;

  // ---------------------------------------------------------------- the words
  const TX = {
    window: S('A window. The day comes in through it.'),
    windowPoor: S('A window with no glass: oiled cloth on a frame, and a shutter to close over it.'),
    windowRich: S('A tall window of diamond panes, with curtains.'),
    scuttle: S('A round scuttle, its brass gone green, and the sky outside.'),
    rockWindow: S('A window cut back through the rock, deep as an arm.'),
    harbourHand: S('One of the Harbour\'s people'),
    buyer: S('A customer'),
    laid: S('A plate, a cup and a knife, laid for one.'),
    secondChair: S('The second chair, pulled out and pushed in again so often it has worn a mark in the floor.'),
    mess: S('The mess table. A tin cup for each of them, hung on its hook when it is not in a hand.'),
    harbour: [
      S('"Slack\'s at the turn. Then we\'ll see what the reef wants."'),
      S('"Oona says nobody signs the board till the dues are paid. Nobody."'),
      S('"Tea\'s gone cold. Tea\'s always gone cold in here. It\'s the draught off the water."'),
      S('"Three hulls on the bench and the Mole full of farmers. Never seen the like."'),
      S('"Read the Articles if you\'ve the time. Everybody here has."'),
    ],
    chand: [
      S('"Wick, a yard of it. And the tar, if he\'s any left that isn\'t sand."'),
      S('"Lamp-oil. The good, not the fish."'),
      S('"I\'ll pay on the Harbour\'s receipt. He knows me."'),
      S('"They say that helm\'s from Fortis. It\'s from the next landing down."'),
    ],
  };

  // ---------------------------------------------------------------- 1. the houses
  // For each room: what its people could afford (`means`) and whether they make their own things (`handy`); and the shape
  // its building gives the ceiling. plate: the height at the eaves (or a vault's spring); top: the ridge, the crown, the
  // ceiling. Why: the building outside, and the book where it says. Heights are [PROPOSED].
  const HOUSE = {
    // Oakhaven: timber and plaster, jettied two-storey houses (eaves78): a floor above, so flat ceilings
    tavern: { means: 'modest', why: 'an inn with rooms over it; "low black beams" (Book One)' },
    greenhall: { means: 'civic', shape: 'open', plate: 1.9, top: 3.1, finish: 'boards', truss: 'carved', why: 'the reed-growers\' guildhall, one great room to the roof; "every beam in it was carved ... the length of the tie-beams" (Book One, MS 682)' },
    lyra_house: { means: 'modest', handy: true, why: 'a Cantor\'s widow\'s two-storey house, the loft over' },
    orla_house: { means: 'modest', why: 'a two-storey house in the square' },
    p30_carders: { means: 'poor', shape: 'open', plate: 1.12, top: 1.9, finish: 'thatch', truss: 'collar', front: true, why: 'the Hollow: one storey, back to back under one long thatch (eaves78 p30_hollow); the poorest in the Reach' },
    p46_house: { means: 'rich', shape: 'coved', plate: 1.38, top: 1.65, rose: true, why: 'the Governor\'s house: plaster coved to a cornice, a rose for the candles' },
    p46_room: { means: 'rich', shape: 'coved', plate: 1.2, top: 1.42, why: 'the aired room, in the Governor\'s house' },
    p29_cottage: { means: 'poor', shape: 'open', plate: 1.15, top: 1.95, finish: 'thatch', truss: 'collar', why: 'a one-storey cottage, shut up' },
    p29_bakery: { means: 'modest', handy: true, why: 'a shop with the baker\'s rooms over' },
    p29_chandler: { means: 'modest', why: 'a shop with rooms over' },
    surgery: { means: 'well', shape: 'coved', plate: 1.3, top: 1.48, why: 'the physician keeps a plastered room: clean, white, coved' },
    tannery: { means: 'work', why: 'a jettied workshop, the loft over (eaves78)' },
    mill: { means: 'work', why: 'the mill\'s floors over' },
    watchhouse: { means: 'civic', why: 'the Watch\'s room, the cells over' },
    chapel: { means: 'civic', shape: 'vault', plate: 1.55, top: 2.45, finish: 'lime', ribs: 1.6, why: 'a chapel: a limewashed barrel vault on stone ribs' },
    lib_conservatory: { means: 'well', shape: 'coved', plate: 1.42, top: 1.62, why: 'the Conservatory\'s reading room, plastered for the books' },
    lib_bonded: { means: 'work', shape: 'open', plate: 1.45, top: 2.5, finish: 'boards', truss: 'tie', why: 'a bonded store: a warehouse, open to its roof' },
    p59_hall: { means: 'civic', why: 'as built' },
    greenroot_chapel: { means: 'civic', why: 'as built' },
    // the Reach
    p29_barn: { means: 'work', shape: 'open', plate: 1.6, top: 3.3, finish: 'straw', truss: 'king', why: 'the tithe barn: one long room to the thatch, its trusses king-posted' },
    p22_bellwether: { means: 'modest', why: 'an inn with rooms over (p151_bellrooms)' },
    p29_farmhouse: { means: 'well', handy: true, why: 'the Hursts\' two-storey farmhouse; their joists planed and chamfered' },
    p151_cot_cob: { means: 'modest', handy: true, shape: 'open', plate: 1.18, top: 2.0, finish: 'thatch', truss: 'collar', why: 'Wethercombe: flint and thatch, one storey (eaves82)' },
    p151_cot_hay: { means: 'modest', shape: 'open', plate: 1.18, top: 2.0, finish: 'thatch', truss: 'collar', why: 'Wethercombe: flint and thatch, one storey (eaves82)' },
    p151_cot_yeo: { means: 'poor', shape: 'open', plate: 1.14, top: 1.92, finish: 'thatch', truss: 'collar', why: 'Wethercombe: flint and thatch, one storey; the poorest of the three' },
    // Whisper-Grove: marble, a colonnade for the upper storey (eaves78): flat ceilings stay as Phase 161 built them
    cloister: { means: 'civic', why: 'as built: "tall dark arched windows" (eaves78)' }, malting: { means: 'work', why: 'as built (Phase 137)' },
    lib_moot: { means: 'civic', why: 'the Moot-house, a floor over' }, p31_gallery: { means: 'civic', why: 'the gallery, a floor over' },
    p31_cellar: { means: 'work', why: 'a cellar' }, p31_wick: { means: 'modest', why: 'a marble house, a floor over' }, p31_renn: { means: 'modest', why: 'a marble house, a floor over' },
    p146_hut: { means: 'work', shape: 'open', plate: 1.12, top: 1.6, finish: 'boards', truss: 'tie', why: 'a plank guard-hut, a lean roof of boards' },
    // Book Two
    cantabile_office: { means: 'civic', why: 'the Harbour\'s office on the quay, timber-walled: limewashed beams, a floor over' },
    cantabile_chandler: { means: 'modest', shape: 'rock', plate: 1.1, top: 1.45, front: true, why: '"a shop cut back into the rock" (Book Two, Part One Ch1-3, 427)' },
    cantabile_widow: { means: 'poor', shape: 'rock', plate: 1.06, top: 1.36, front: true, why: '"A room cut into the rock" (Phase 17)' },
    p150_orphans: { means: 'poor', handy: true, shape: 'open', plate: 1.15, top: 1.95, finish: 'driftwood', truss: 'collar', why: 'Driftwood Cay: a stone house against the rock, roofed with what the sea brings' },
    p16k_kestrel_below: { means: 'ship', shape: 'deck', plate: 1.42, top: 1.47, why: 'below the Kestrel\'s deck: headroom under the beams for a tall man' },
    p50_hold: { means: 'ship', shape: 'deck', plate: 1.34, top: 1.39, why: 'the Kestrel\'s hold, under her deck' },
  };

  // Book Two's rooms, for js/lived160.js (`own`: reachable only in their own session)
  Object.assign(ROOMS, {
    cantabile_office: { kind: 'work', ceil: 1.45, beam: 'lime', seats: 'none', own: true },
    cantabile_chandler: { kind: 'shop', ceil: null, beam: null, fill: 'jars', seats: 'none', own: true },
    cantabile_widow: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true },
    p150_orphans: { kind: 'home', ceil: null, beam: null, seats: 'bench', own: true, household: true, stoveLit: true },
    p16k_kestrel_below: { kind: 'ship', ceil: null, beam: null, seats: 'none', own: true },
    p50_hold: { kind: 'ship', ceil: null, beam: null, seats: 'none', own: true },
  });
  function house(id, H) {
    if (H) HOUSE[id] = H; else H = HOUSE[id];
    const R = ROOMS[id]; if (!R || !H) return;
    R.means = H.means; R.handy = !!H.handy; R.front = !!H.front;
    if (H.shape) { R.shape = H.shape; R.ceil = H.top; R.plate = H.plate; R.top = H.top; R.finish = H.finish; R.truss = H.truss; R.ribs = H.ribs; R.rose = H.rose; }
    if (H.blackout) R.blackout = true;
    if (H.glass) R.glass = H.glass;
    if (H.shutters) { R.shutters = true; R.shutterLabel = H.shutterLabel || null; }
  }
  for (const id in HOUSE) house(id);
  const HANDS = [];   // later phases' own hand pieces (js/rooms163.js on)

  // ---------------------------------------------------------------- the room's extent and its ceiling's profile
  function geom(m) {
    if (m._r162g) return m._r162g;
    let x0 = m.w, x1 = 0, y0 = m.h, y1 = 0;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (U.freeAt(m, x + 0.5, y + 0.5)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    if (x1 <= x0) return null;
    const alongX = (x1 - x0) >= (y1 - y0);
    const g = { x0, x1, y0, y1, alongX, a0: alongX ? x0 : y0, a1: alongX ? x1 : y1, b0: alongX ? y0 : x0, b1: alongX ? y1 : x1 };
    g.bm = (g.b0 + g.b1) / 2; g.hb = (g.b1 - g.b0) / 2;
    g.pt = (a, b, z) => (alongX ? [a, b, z] : [b, a, z]);
    g.ab = (x, y) => (alongX ? [x, y] : [y, x]);
    Object.defineProperty(m, '_r162g', { value: g, writable: true, configurable: true, enumerable: false });
    return g;
  }
  // the ceiling's height over (a, b) in the room's own frame
  function profile(R, g) {
    const zp = R.plate, zt = R.top, hb = g.hb, bm = g.bm;
    const u = (b) => Math.min(1, Math.abs(b - bm) / hb);
    switch (R.shape) {
      case 'open': return (a, b) => zp + (zt - zp) * (1 - u(b));
      case 'vault': return (a, b) => zp + (zt - zp) * Math.sqrt(Math.max(0, 1 - u(b) * u(b)));
      case 'rock': return (a, b) => zp + (zt - zp) * Math.pow(Math.max(0, 1 - u(b) * u(b)), 0.4);
      case 'deck': return (a, b) => zt + (zt - zp) * 0.5 * (1 - u(b) * u(b));
      case 'coved': {
        const cv = zt - zp;
        return (a, b) => { const d = Math.min(a - g.a0, g.a1 - a, b - g.b0, g.b1 - b), k = Math.max(0, cv - d); return zt - cv + Math.sqrt(Math.max(0, cv * cv - k * k)); };
      }
      default: return null;
    }
  }
  const zTop = (R) => (R.shape === 'deck' ? R.top + (R.top - R.plate) * 0.5 : R.top);

  // the classic renderer's ceiling, cell by cell: each cell as high as the shape reaches over it (never below it)
  HOOKS.structure = function (m, R) {
    if (!R.shape || !m.ceilH) return;
    const g = geom(m); if (!g) return;
    const f = profile(R, g), W = m.w;
    const hi = (x, y) => { let z = 0; for (const fx of [0.02, 0.5, 0.98]) for (const fy of [0.02, 0.5, 0.98]) { const [a, b] = g.ab(x + fx, y + fy); z = Math.max(z, f(a, b)); } return z; };
    const v = new Float32Array(m.w * m.h).fill(zTop(R));
    for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (U.freeAt(m, x + 0.5, y + 0.5)) v[y * W + x] = Math.max(1.06, hi(x, y) + 0.06);
    // (and as high as its neighbours: the 3D view smooths the ceiling between cells, and it must stay above the shape)
    { const v0 = v.slice(); for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (U.freeAt(m, x + 0.5, y + 0.5)) { let z = v0[y * W + x]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < m.h && U.freeAt(m, nx + 0.5, ny + 0.5)) z = Math.max(z, v0[ny * W + nx]); } v[y * W + x] = z; } }
    for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) {
      const c = m.get(x, y);
      if (c && (c.portal || ((c.door) && (x === 0 || y === 0 || x === W - 1 || y === m.h - 1)))) { m.ceilH[y * W + x] = 1.06; continue; }   // the way out keeps a doorway's height; an inner door opens under the roof
      if (!c || c.top != null) { m.ceilH[y * W + x] = v[y * W + x]; continue; }
      let z = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < m.h && U.freeAt(m, nx + 0.5, ny + 0.5)) z = Math.max(z, v[ny * W + nx]); }
      m.ceilH[y * W + x] = z || zTop(R);
    }
  };

  // ---------------------------------------------------------------- drawing: an oriented beam, a surface
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const norm = (p) => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
  function beam3(M, p0, p1, w, d, col, mat) {
    const dir = norm(sub(p1, p0)); let side = cross(dir, [0, 0, 1]);
    if (Math.hypot(side[0], side[1], side[2]) < 1e-3) side = [1, 0, 0];
    side = norm(side); const up = cross(side, dir);
    const c = (p, s, u) => [p[0] + side[0] * s * w / 2 + up[0] * u * d / 2, p[1] + side[1] * s * w / 2 + up[1] * u * d / 2, p[2] + side[2] * s * w / 2 + up[2] * u * d / 2];
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), uv = [[0, 0], [L, 0], [L, 1], [0, 1]];
    const neg = (v) => [-v[0], -v[1], -v[2]];
    M.quad(c(p0, -1, 1), c(p1, -1, 1), c(p1, 1, 1), c(p0, 1, 1), up, col, mat, uv);
    M.quad(c(p0, -1, -1), c(p1, -1, -1), c(p1, 1, -1), c(p0, 1, -1), neg(up), mul(col, 0.75), mat, uv);
    M.quad(c(p0, 1, -1), c(p1, 1, -1), c(p1, 1, 1), c(p0, 1, 1), side, mul(col, 0.88), mat, uv);
    M.quad(c(p0, -1, -1), c(p1, -1, -1), c(p1, -1, 1), c(p0, -1, 1), neg(side), mul(col, 0.88), mat, uv);
    M.quad(c(p0, -1, -1), c(p0, 1, -1), c(p0, 1, 1), c(p0, -1, 1), neg(dir), mul(col, 0.8), mat, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    M.quad(c(p1, -1, -1), c(p1, 1, -1), c(p1, 1, 1), c(p1, -1, 1), dir, mul(col, 0.8), mat, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  // a surface over the room's extent, z = f(a, b) (+ jitter), facing down; A and B: the breakpoints
  function surface(M, g, f, A, B, colOf, mat, jit) {
    const P = (i, j) => { const a = A[i], b = B[j]; return g.pt(a, b, f(a, b) + (jit ? jit(i, j) : 0)); };
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) {
      const p0 = P(i, j), p1 = P(i + 1, j), p2 = P(i + 1, j + 1), p3 = P(i, j + 1);
      let n = norm(cross(sub(p1, p0), sub(p3, p0))); if (n[2] > 0) n = [-n[0], -n[1], -n[2]];
      M.quad(p0, p1, p2, p3, n, colOf(i, j), mat, [[A[i], B[j]], [A[i + 1], B[j]], [A[i + 1], B[j + 1]], [A[i], B[j + 1]]]);
    }
  }
  const steps = (s, e, n) => { const o = []; for (let k = 0; k <= n; k++) o.push(s + (e - s) * k / n); return o; };

  const FINISH = {
    thatch: { under: [0.3, 0.24, 0.15], mat: 5, wood: [0.24, 0.18, 0.12] },   // the thatch's underside, black with years of smoke
    straw: { under: [0.5, 0.42, 0.26], mat: 5, wood: C.oakDark },
    boards: { under: [0.4, 0.3, 0.2], mat: 0, wood: C.oakDark },
    driftwood: { under: [0.46, 0.44, 0.4], mat: 0, wood: [0.55, 0.53, 0.49] },   // silver-grey, salt-bleached
  };

  // ---------------------------------------------------------------- 1b. the ceilings, by shape
  HOOKS.ceiling = function (m, R, M) {
    const g = geom(m); if (!g) return null;
    const f = profile(R, g); if (!f) return null;
    const { a0, a1, b0, b1, bm, hb } = g, zp = R.plate, zt = R.top, across = g.alongX ? 'y' : 'x', seed = U.hashStr(m.id);
    const beams = [];
    const hang = (c, zf) => beams.push({ c, across, z: (x, y) => { const [a, b] = g.ab(x, y); return zf(a, b); } });
    if (R.shape === 'open') {
      const F = FINISH[R.finish] || FINISH.boards, poor = R.means === 'poor', len = a1 - a0;
      surface(M, g, f, [a0, a1], [b0, bm, b1], (i, j) => mul(F.under, j ? 0.94 : 1), F.mat);
      const d = poor ? 0.07 : 0.085, sp = poor ? 0.5 : 0.45;
      // the rafters, each pair to the ridge (a poor house's are poles, not quite straight)
      for (let a = a0 + 0.2, k = 0; a < a1 - 0.1; a += sp, k++) {
        const j = poor ? (hash(k, 1, seed) - 0.5) * 0.08 : 0, col = mul(F.wood, 0.85 + 0.3 * hash(k, 2, seed));
        for (const b of [b0, b1]) beam3(M, g.pt(a + j, b, zp - d * 0.6), g.pt(a + j * 0.5, bm, zt - d * 0.6), d, d, col, 0);
      }
      beam3(M, g.pt(a0, bm, zt - 0.07), g.pt(a1, bm, zt - 0.07), 0.1, 0.1, F.wood, 0);                     // the ridge
      for (const s of [-1, 1]) {
        const bp = bm + s * hb * 0.5; beam3(M, g.pt(a0, bp, f(a0, bp) - 0.12), g.pt(a1, bp, f(a1, bp) - 0.12), 0.08, 0.08, mul(F.wood, 0.92), 0);   // purlins
        const bw = s < 0 ? b0 + 0.06 : b1 - 0.06; beam3(M, g.pt(a0, bw, zp - 0.06), g.pt(a1, bw, zp - 0.06), 0.12, 0.1, mul(F.wood, 0.9), 0);      // the wall-plates
      }
      // trusses: tie-beams (and king-posts) in a hall or a barn; collars in a cottage
      const ts = R.truss === 'collar' ? 1.6 : 1.8, nT = Math.max(1, Math.round(len / ts)), carved = R.truss === 'carved';
      const wood = carved ? C.carved : F.wood;
      for (let k = 0; k < nT; k++) {
        const a = a0 + (k + 0.5) * len / nT;
        if (R.truss === 'collar') {
          const zc = zp + (zt - zp) * 0.55, bh = hb * 0.45;
          beam3(M, g.pt(a, bm - bh, zc), g.pt(a, bm + bh, zc), 0.07, 0.08, wood, 0);
        } else {
          beam3(M, g.pt(a, b0, zp - 0.08), g.pt(a, b1, zp - 0.08), 0.13, 0.14, wood, 0);
          if (carved) for (let b = b0 + 0.25, i = 0; b < b1 - 0.2; b += 0.3, i++) { const p = g.pt(a, b, zp - 0.15); M.box(p[0] - 0.075, p[1] - 0.075, p[2] - (i % 2 ? 0.03 : 0.02), p[0] + 0.075, p[1] + 0.075, p[2] + 0.005, i % 2 ? C.carvedLit : mul(C.carved, 0.8), 0, { top: false }); }
          if (R.truss === 'king' || carved) {
            beam3(M, g.pt(a, bm, zp - 0.02), g.pt(a, bm, zt - 0.05), 0.1, 0.1, wood, 0);
            for (const s of [-1, 1]) { const bs = bm + s * hb * 0.5; beam3(M, g.pt(a, bm + s * 0.05, zp + (zt - zp) * 0.25), g.pt(a, bs, f(a, bs) - 0.14), 0.07, 0.07, wood, 0); }
          }
          if (carved) for (const b of [b0 + 0.08, b1 - 0.08]) { const p = g.pt(a, b, 0); if (U.freeAt(m, p[0], p[1])) DRAW.post(M, { x: p[0], y: p[1], z1: zp - 0.08 }); }
          hang(a, () => zp - 0.15);
        }
      }
      // in a cottage things hang from the rafters themselves
      if (R.truss === 'collar') for (let a = a0 + 0.2; a < a1 - 0.1; a += sp) hang(a, (aa, b) => f(aa, b) - 0.1);
    } else if (R.shape === 'vault' || R.shape === 'rock') {
      const rock = R.shape === 'rock', A = steps(a0, a1, Math.max(2, Math.ceil((a1 - a0) / (rock ? 0.35 : 0.8)))), B = steps(b0, b1, rock ? 10 : 14);
      const jit = rock ? (i, j) => (j === 0 || j === B.length - 1 ? 0 : (hash(i, j, seed) - 0.5) * 0.07 - 0.02 * hash(i >> 1, j >> 1, seed + 1)) : null;
      const base = rock ? [0.36, 0.33, 0.3] : R.finish === 'lime' ? mul(C.lime, 0.78) : R.finish === 'obsidian' ? [0.13, 0.12, 0.15] : C.stone;   // (obsidian: Null-Watch and Redoubt Zero, Phase 164)
      surface(M, g, f, A, B, (i, j) => mul(base, rock ? 0.8 + 0.3 * hash(i, j, seed + 2) : 0.96 + 0.06 * hash(i, j, seed + 2)), rock ? 6 : 2, jit);
      if (R.ribs) {
        const n = Math.max(1, Math.round((a1 - a0) / R.ribs));
        for (let k = 0; k < n; k++) {
          const a = a0 + (k + 0.5) * (a1 - a0) / n;
          for (let j = 0; j < B.length - 1; j++) beam3(M, g.pt(a, B[j], f(a, B[j]) - 0.035), g.pt(a, B[j + 1], f(a, B[j + 1]) - 0.035), 0.13, 0.07, R.finish === 'obsidian' ? [0.42, 0.43, 0.46] : mul(C.stone, 1.1), R.finish === 'obsidian' ? 4 : 6);   // (lead bands on obsidian)
          hang(a, (aa, b) => f(aa, b) - 0.07);
        }
      } else for (let a = a0 + 0.8; a < a1 - 0.4; a += 1.2) hang(a, (aa, b) => f(aa, b) - 0.04);   // (iron hooks in the rock)
    } else if (R.shape === 'deck') {
      const B = steps(b0, b1, 6), wood = [0.36, 0.27, 0.18];
      surface(M, g, f, [a0, a1], B, (i, j) => mul(wood, 0.92 + 0.12 * hash(i, j, seed)), 0);
      for (let a = a0 + 0.28; a < a1 - 0.1; a += 0.52) {
        const zb = zt - 0.02; beam3(M, g.pt(a, b0, zb - 0.04), g.pt(a, b1, zb - 0.04), 0.08, 0.08, mul(wood, 0.8), 0);
        hang(a, () => zb - 0.1);
        // the hanging knees at the beam's ends, and the hull's frames on the long walls between the beams
        for (const s of [-1, 1]) {
          const bw = s < 0 ? b0 + 0.04 : b1 - 0.04, p = g.pt(a, bw, 0); if (!U.freeAt(m, p[0], p[1])) continue;
          beam3(M, g.pt(a, bw, zb - 0.34), g.pt(a, bw - s * 0.14, zb - 0.1), 0.07, 0.06, mul(wood, 0.75), 0);
          const af = a + 0.26; if (af < a1 - 0.1) { const q0 = g.pt(af, bw, 0.02), q1 = g.pt(af, bw - s * 0.07, 0.5), q2 = g.pt(af, bw - s * 0.02, zb - 0.05); beam3(M, q0, q1, 0.08, 0.07, mul(wood, 0.7), 0); beam3(M, q1, q2, 0.08, 0.07, mul(wood, 0.7), 0); }
        }
      }
    } else if (R.shape === 'coved') {
      const cv = zt - zp, bp = (s, e) => { const o = []; for (let k = 0; k <= 4; k++) o.push(s + cv * (1 - Math.cos(k / 4 * PI / 2))); for (let k = 4; k >= 0; k--) o.push(e - cv * (1 - Math.cos(k / 4 * PI / 2))); return o.filter((v, i, arr) => i === 0 || v > arr[i - 1] + 1e-4); };
      surface(M, g, f, bp(a0, a1), bp(b0, b1), () => C.lime, 2);
      // the cornice round the room, and a rose in the middle
      const z = zp - 0.01, col = mul(C.lime, 1.05);
      for (const b of [b0 + 0.03, b1 - 0.03]) beam3(M, g.pt(a0, b, z), g.pt(a1, b, z), 0.06, 0.06, col, 2);
      for (const a of [a0 + 0.03, a1 - 0.03]) beam3(M, g.pt(a, b0, z), g.pt(a, b1, z), 0.06, 0.06, col, 2);
      const am = (a0 + a1) / 2;
      if (R.rose) { const p = g.pt(am, bm, 0); for (const [r, dz] of [[0.2, 0.012], [0.13, 0.026], [0.06, 0.042]]) M.box(p[0] - r, p[1] - r, zt - dz - 0.012, p[0] + r, p[1] + r, zt - dz + 0.012, col, 2, { top: false }); }
      hang(am, () => zt - 0.04);
      for (let a = a0 + 1.2; a < a1 - 0.6; a += 1.5) if (Math.abs(a - am) > 0.6) hang(a, () => zt - 0.02);
    }
    return beams;
  };

  // ---------------------------------------------------------------- 2. windows
  const MEANS = {   // how many, and what kind: the panes' material (9 square leads, 10 diamond quarrels, 11 cloth or horn)
    poor: { n: 1, style: 'shutter', w: 0.36, h: 0.34, sill: 0.55, mat: 11, tint: [1.0, 0.82, 0.55], k: 0.6 },
    modest: { n: 2, style: 'leads', w: 0.42, h: 0.46, sill: 0.5, mat: 9, tint: [0.86, 0.94, 0.9], k: 0.85 },
    well: { n: 3, style: 'curtain', w: 0.5, h: 0.6, sill: 0.45, mat: 10, tint: [0.92, 0.96, 1.0], k: 1.0 },
    rich: { n: 4, style: 'curtain', w: 0.56, h: 0.78, sill: 0.4, mat: 10, tint: [0.95, 0.97, 1.0], k: 1.15 },
    civic: { n: 3, style: 'tall', w: 0.46, h: 0.98, sill: 0.5, mat: 10, tint: [0.88, 0.94, 0.96], k: 1.05 },
    work: { n: 2, style: 'leads', w: 0.5, h: 0.42, sill: 0.6, mat: 9, tint: [0.8, 0.88, 0.84], k: 0.9 },
    ship: { n: 2, style: 'scuttle', w: 0.24, h: 0.24, sill: 0.55, mat: 9, tint: [0.9, 0.95, 1.0], k: 0.45 },
  };
  const CURTAINS = [[0.5, 0.18, 0.15], [0.26, 0.34, 0.24], [0.62, 0.52, 0.32], [0.24, 0.26, 0.4]];
  // the book's own windows: [x along the wall, which wall] ('s' the door's own wall at the front of a rock-cut room)
  const BOOK = {
    cantabile_widow: { at: [[6.6, 'front']], move: { sign: 'hide' } },            // "One window onto the harbour" (Phase 17's text)
    cantabile_chandler: { at: [[9.4, 'front']], move: { p17c_helm: 'sill' } },    // "a diving-helm in the window" (Book Two, Ch1-3, 427)
  };
  const ADOPT = /(^|_)(window|lancet|sqlancet)$/;   // the windows earlier phases painted: theirs are the spots (homes150, governor46, grove31, school96)
  const adopts = (e) => e && e.kind === 'deco' && !e.lightCol && (ADOPT.test(String(e.sprite)) || (e.sprite === 'sign' && /^A window/i.test(String(e.label || ''))));

  // the walls with the outside behind them: from the wall, outward to the map's edge, nothing but solid (a thick wall, a
  // rock face, the house's own mass); never a wall between two rooms
  const solidAt = (m, x, y) => { const c = m.get(x, y); return !!c && !c.door && !c.portal && c.top == null; };
  function outsideWall(m, wx, wy, nx, ny) {
    for (let x = wx, y = wy; x >= 0 && y >= 0 && x < m.w && y < m.h; x -= nx, y -= ny) if (!solidAt(m, x, y)) return false;
    return true;
  }
  // a wall cell something else already uses: Phase 14's tall mirrors are glass set in the wall
  function taken(m, x, y) {
    try { const P = typeof PROPS14 !== 'undefined' && PROPS14 && PROPS14.MIRRORS; if (P && P.some((q) => q.map === m.id && q.cx === x && q.cy === y)) return true; } catch (e) { /* none */ }
    return false;
  }
  function wallSpots(m, R) {
    const W = m.w, H = m.h, out = [];
    const doorAt = (x, y) => { const c = m.get(x, y); return c && (c.door || c.portal); };
    const sides = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] };
    // the front: the side the way out is on (a room cut into rock, a row built back to back)
    let front = null;
    if (R.front) for (let i = 0; i < m.cells.length && !front; i++) { const c = m.cells[i]; if (!c || !c.portal) continue; const x = i % W, y = (i / W) | 0; for (const [side, [nx, ny]] of Object.entries(sides)) if (U.walkFree(m, x + nx + 0.5, y + ny + 0.5) && !doorAt(x + nx, y + ny)) { front = side; break; } }
    for (const [side, [nx, ny]] of Object.entries(sides)) {
      if (front && side !== front) continue;
      for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
        const wx = ix - nx, wy = iy - ny;
        if (wx < 0 || wy < 0 || wx >= W || wy >= H) continue;
        if (!U.walkFree(m, ix + 0.5, iy + 0.5) || doorAt(ix, iy) || !solidAt(m, wx, wy) || !outsideWall(m, wx, wy, nx, ny)) continue;
        if (taken(m, wx, wy)) continue;
        let near = false; for (let d = -1; d <= 1; d++) { const qx = nx ? wx : wx + d, qy = nx ? wy + d : wy; if (doorAt(qx, qy)) near = true; }
        if (near) continue;
        const t = nx ? iy : ix;
        out.push({ side, nx, ny, x: nx ? (nx > 0 ? ix : ix + 1) : ix + 0.5, y: nx ? iy + 0.5 : (ny > 0 ? iy : iy + 1), t, wx, wy });
      }
    }
    return out;
  }
  function chooseWindows(m, R, pieces) {
    // (`glass`: a house whose windows are finer or plainer than its means: the Vigil's one small glazed window)
    const M_ = Object.assign({}, MEANS[R.means] || MEANS.modest, R.glass ? (({ n, ...rest }) => rest)(MEANS[R.glass]) : {}), f = R.shape ? profile(R, geom(m)) : null, g = geom(m);
    const ceilAt = (x, y) => { if (f && g) { const [a, b] = g.ab(x, y); return f(a, b); } return m.ceilAt ? m.ceilAt(x | 0, y | 0) : (m.ceilZ || 1); };
    const spots = wallSpots(m, R), chosen = [];
    const blocked = (s) => {
      const cx = s.x + s.nx * 0.25, cy = s.y + s.ny * 0.25;
      for (const p of pieces) { if (p.t === 'item' || p.t === 'rug' || p.t === 'counter' || p.x == null) continue; const r = p.t === 'hearth' ? 1.25 : /shelf|bed|board|settle|pegs|seal|dulcimer|desk|wallshelf|ladder|basin/.test(p.t) ? 1.0 : 0.35; if (Math.hypot(p.x - cx, p.y - cy) < r) return true; }
      for (const e of m.entities) if (e && !e.hidden && e.kind === 'deco' && e.sprite && !e._l160 && !adopts(e) && Math.hypot(e.x - cx, e.y - cy) < 0.7) return true;   // (a banner, a board, a rack hung on the wall)
      return false;
    };
    const fit = (s) => { const top = ceilAt(s.x + s.nx * 0.05, s.y + s.ny * 0.05) - 0.1, sill = Math.min(M_.sill, top - 0.25); const h = Math.min(M_.h, top - sill); return h >= 0.24 ? { sill, h } : null; };
    const take = (s, why) => { const fz = fit(s); if (!fz) return false; chosen.push(Object.assign({}, s, fz, { style: M_.style, w: M_.w, mat: M_.mat, tint: M_.tint, k: M_.k, why })); return true; };
    // 1. the book's
    const book = BOOK[m.id];
    if (book) for (const [x] of book.at) { const s = spots.slice().sort((a, b) => Math.abs((a.nx ? a.y : a.x) - x) - Math.abs((b.nx ? b.y : b.x) - x))[0]; if (s) take(s, 'book'); }
    // 2. the windows earlier phases painted
    for (const e of m.entities) if (adopts(e)) {
      const s = spots.slice().sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
      if (s && Math.hypot(s.x - e.x, s.y - e.y) < 1.2 && !chosen.some((c) => c.side === s.side && c.t === s.t) && take(s, 'painted')) { const w = chosen[chosen.length - 1]; w.ent = e; w.black = !!R.blackout || /black/i.test(String(e.label || '')); }
    }
    // 3. the rest, as many as the house could pay for, spread out
    if (!book && (!R.blackout || R.shutters)) {   // (the Umbral Tiers paint their windows black: no more are cut; Redoubt Zero's are cut and shuttered in lead)
      const pool = spots.filter((s) => !blocked(s));
      const order = pool.map((s, i) => ({ s, k: hash(s.t, s.side.charCodeAt(0), U.hashStr(m.id)) - (Math.min(s.t, (s.nx ? m.h : m.w) - s.t) > 2 ? 0.4 : 0) })).sort((a, b) => a.k - b.k).map((o) => o.s);
      for (const s of order) {
        if (chosen.length >= M_.n) break;
        if (chosen.some((c) => Math.hypot(c.x - s.x, c.y - s.y) < 2.4)) continue;
        if (take(s, 'means') && R.blackout) { const w = chosen[chosen.length - 1]; w.black = true; w.lead = !!R.shutters; }
      }
    }
    return chosen;
  }
  function drawWindow(M, w, seed) {
    const { nx, ny } = w, ax = nx ? 1 : 0, hw = w.w / 2, z0 = w.sill, z1 = w.sill + w.h;
    const at = (along, out, z) => (ax ? [w.x + out * nx, w.y + along, z] : [w.x + along, w.y + out * ny, z]);
    const n = [nx, ny, 0], frame = w.style === 'tall' ? mul(C.stone, 1.05) : w.style === 'scuttle' ? [0.5, 0.42, 0.22] : mul(C.oak, 0.9);
    // the glass (or the cloth), a hair off the wall
    if (w.style === 'scuttle') {
      const cz = (z0 + z1) / 2, r = hw, K = 10, P = (k, rr, o) => at(Math.cos(k / K * 2 * PI) * rr, o, cz + Math.sin(k / K * 2 * PI) * rr);
      for (let k = 0; k < K; k++) {
        M.quad(at(0, 0.006, cz), P(k, r, 0.006), P(k + 1, r, 0.006), at(0, 0.006, cz), n, w.tint, w.mat, [[0, 0], [1, 0], [1, 1], [0, 1]]);
        beam3(M, P(k, r + 0.025, 0.02), P(k + 1, r + 0.025, 0.02), 0.04, 0.035, frame, 4);
      }
      return;
    }
    if (w.broken) {   // struck: the opening mostly empty (the yard and the sky beyond), the leading torn and bent, big jagged shards left round the frame pointing in,
      // one mullion snapped and leaning from the sill to the floor, glass on the sill and below (the room's own scatter). Every piece is fixed to the frame or rests.
      const sd = (seed * 7 + 3) % 2 ? 1 : -1, hh = z1 - z0, deep2 = 0.045, hs = (k) => hash(seed, k, 21);
      const B2 = (s0, s1, o0, o1, za, zb, col) => { const p = at(s0, o0, za), q = at(s1, o1, zb); M.box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), za, Math.max(p[0], q[0]), Math.max(p[1], q[1]), zb, col, 0); };
      // what shows through: the sky, and the yard's dark ground along the bottom (no pane, no sheen)
      const zg = z0 + 0.1;
      M.quad(at(-hw, 0.004, zg), at(hw, 0.004, zg), at(hw, 0.004, z1), at(-hw, 0.004, z1), n, [0.26, 0.38, 0.56], 0, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      M.quad(at(-hw, 0.004, z0), at(hw, 0.004, z0), at(hw, 0.004, zg), at(-hw, 0.004, zg), n, [0.16, 0.18, 0.12], 0, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      B2(sd * hw, sd * (hw + 0.05), 0, deep2, z0 - 0.02, z1 + 0.03, frame);                       // the sound jamb
      B2(-sd * hw, -sd * (hw + 0.05), 0, deep2, z0 - 0.02, z0 + hh * 0.55, frame);                  // the other, snapped halfway
      B2(-hw - 0.05, hw + 0.05, 0, deep2, z1, z1 + 0.05, frame);                                  // the head
      B2(-hw - 0.07, hw + 0.07, 0, deep2 + 0.06, z0 - 0.045, z0 - 0.005, mul(frame, 1.1));         // the sill
      const lead = [0.24, 0.25, 0.27], bam = (p0, p1, th) => beam3(M, p0, p1, th, th, lead, 4);
      // the leading, torn and bent: a strip hangs from the head and kinks; another stands from the sill and bends over; a loop torn off the sound jamb
      { const h0 = at(-sd * hw * 0.35, 0.012, z1), h1 = at(-sd * hw * 0.35 + 0.02, 0.03, z1 - hh * 0.3), h2 = at(-sd * hw * 0.35 + sd * 0.16, 0.05, z1 - hh * 0.42); bam(h0, h1, 0.014); bam(h1, h2, 0.012); }
      { const s0 = at(sd * hw * 0.3, 0.012, z0), s1 = at(sd * hw * 0.3 - sd * 0.02, 0.025, z0 + hh * 0.3), s2 = at(sd * hw * 0.3 - sd * 0.14, 0.05, z0 + hh * 0.36); bam(s0, s1, 0.014); bam(s1, s2, 0.012); }
      { const j0 = at(sd * (hw - 0.02), 0.012, z0 + hh * 0.6), j1 = at(sd * (hw - 0.12), 0.03, z0 + hh * 0.56), j2 = at(sd * (hw - 0.2), 0.05, z0 + hh * 0.46); bam(j0, j1, 0.012); bam(j1, j2, 0.012); }
      // the mullion: a stub up from the sill, a short stub down from the head with a splintered end, and the snapped length leaning from the floor to the sill
      B2(-0.0125, 0.0125, 0, 0.02, z0, z0 + hh * 0.18, frame);
      B2(-0.0125, 0.0125, 0, 0.02, z1 - hh * 0.12, z1, frame);
      { const top = at(0.2 * sd, 0.07, z0), foot = at(0.5 * sd, 0.52, 0.012); beam3(M, top, foot, 0.028, 0.028, frame, 0); const sp = at(0.5 * sd + 0.02, 0.55, 0.014); beam3(M, foot, sp, 0.034, 0.034, mul(frame, 1.5), 0); }
      // big jagged shards of glass left in the lead, pointing in: each a triangle fixed along a stretch of the frame
      const tri = (a0, z0_, a1, z1_, ta, tz) => M.quad(at(a0, 0.008, z0_), at(a1, 0.008, z1_), at(ta, 0.008, tz), at(a0, 0.008, z0_), n, w.tint, w.mat, [[0, 0], [1, 0], [0.5, 1], [0, 0]]);
      const hwi = hw - 0.01;
      // up the sound jamb (side sd): two, from low and from the middle
      tri(sd * hwi, z0 + 0.03, sd * hwi, z0 + 0.03 + 0.2 + 0.06 * hs(1), sd * (hwi - 0.07 - 0.05 * hs(2)), z0 + 0.12 + 0.08 * hs(3));
      tri(sd * hwi, z0 + hh * 0.55, sd * hwi, z0 + hh * 0.55 + 0.18 + 0.06 * hs(4), sd * (hwi - 0.06 - 0.06 * hs(5)), z0 + hh * 0.6 + 0.08 * hs(6));
      // the snapped jamb's lower stretch: one
      tri(-sd * hwi, z0 + 0.04, -sd * hwi, z0 + 0.04 + 0.16 + 0.06 * hs(7), -sd * (hwi - 0.07 - 0.04 * hs(8)), z0 + 0.1);
      // hanging from the head: three, of different lengths, tips down and a little aside
      for (let k = 0; k < 3; k++) { const c = (-0.7 + 0.7 * k + 0.2 * hs(10 + k)) * hwi, bl = 0.05 + 0.05 * hs(13 + k), len = 0.1 + 0.14 * hs(16 + k); tri(c - bl, z1, c + bl, z1, c + (hs(19 + k) - 0.5) * 0.16, z1 - len); }
      // standing on the sill: two, tips up
      for (let k = 0; k < 2; k++) { const c = (-0.45 + 0.9 * k + 0.2 * (hs(22 + k) - 0.5)) * hwi, bl = 0.05 + 0.05 * hs(25 + k), len = 0.09 + 0.1 * hs(27 + k); tri(c - bl, z0, c + bl, z0, c + (hs(29 + k) - 0.5) * 0.12, z0 + len); }
      return;
    }
    if (w.black) M.quad(at(-hw, 0.006, z0), at(hw, 0.006, z0), at(hw, 0.006, z1), at(-hw, 0.006, z1), n, w.lead ? [0.3, 0.31, 0.34] : [0.035, 0.034, 0.04], w.lead ? 4 : 2, [[0, 0], [w.w, 0], [w.w, w.h], [0, w.h]]);   // painted black: nothing comes through
    else M.quad(at(-hw, 0.006, z0), at(hw, 0.006, z0), at(hw, 0.006, z1), at(-hw, 0.006, z1), n, w.tint, w.mat, [[0, 0], [w.w, 0], [w.w, w.h], [0, w.h]]);
    // a box from along s0..s1, out o0..o1 from the wall, z0..z1
    const B = (s0, s1, o0, o1, za, zb, col, mat) => { const p = at(s0, o0, za), q = at(s1, o1, zb); M.box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), za, Math.max(p[0], q[0]), Math.max(p[1], q[1]), zb, col, mat); };
    // the frame round it: jambs, head and sill, deeper in the rock
    const deep = w.rock ? 0.12 : 0.045, fm = w.rock ? 6 : 0;
    for (const s of [-1, 1]) B(s * hw, s * (hw + 0.05), 0, deep, z0 - 0.02, z1 + 0.03, frame, fm);
    B(-hw - 0.05, hw + 0.05, 0, deep, z1, z1 + 0.05, frame, fm);
    B(-hw - 0.07, hw + 0.07, 0, deep + 0.06, z0 - 0.045, z0 - 0.005, mul(frame, 1.1), 0);
    if (w.style !== 'shutter') B(-0.0125, 0.0125, 0, 0.02, z0, z1, frame, 0);   // the mullion
    if (w.style === 'shutter') for (const s of [-1, 1]) B(s * (hw + 0.04), s * (hw + 0.065), 0.02, 0.02 + w.w * 0.5, z0, z1, mul(C.oakDark, 0.95), 0);   // the shutters, folded back
    if (w.style === 'curtain') { const col = CURTAINS[Math.floor(hash(seed, 3, 9) * CURTAINS.length)]; for (const s of [-1, 1]) B(s * (hw - 0.04), s * (hw + 0.1), 0.02, 0.07, z0 - 0.15, z1 + 0.08, col, 1); B(-hw - 0.18, hw + 0.18, 0.03, 0.05, z1 + 0.09, z1 + 0.11, C.iron, 4); }
    if (w.items) { const p = at(hw * 0.45, deep + 0.03, 0); U.putItem(M, w.items, p[0], p[1], z0 - 0.005, ax ? 0 : PI / 2, seed); }
  }

  // the classic renderer's picture of each kind of window
  const pack = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  function paintWindow(style) {
    const name = 'r162_win_' + style; if (typeof Engine === 'undefined' || !Engine.sprites || Engine.sprites[name]) return name;
    const w = 24, h = 24, d = new Uint32Array(w * h), fr = style === 'scuttle' ? [130, 108, 56] : [96, 70, 44];
    const glass = style === 'shutter' ? [214, 172, 112] : [176, 198, 214];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let c = null;
      if (style === 'scuttle') { const r = Math.hypot(x - 11.5, y - 11.5); c = r < 9 ? glass : r < 11.5 ? fr : null; }
      else if (x < 2 || x > w - 3 || y < 2 || y > h - 3) c = fr;
      else if (style !== 'shutter' && (x === 11 || x === 12 || (style !== 'tall' && (y % 6 === 0)) || (style === 'curtain' && (x + y) % 6 === 0))) c = [60, 58, 56];
      else c = [glass[0] - y * 2, glass[1] - y * 2, glass[2] - y];
      if (c) d[y * w + x] = pack(c[0], c[1], c[2], 255);
    }
    try { Engine.addSprite(name, { w, h, data: d, hs: 1, cx: 0.5, dy: 0 }); } catch (e) { warnOnce('sprite', e); }
    return name;
  }

  // ---------------------------------------------------------------- the light that comes in
  const dayness = (tod) => Math.max(0, Math.min(1, (Math.cos((tod - 0.5) * PI * 2) + 0.3) / 1.3));
  const SKY = [0.7, 0.76, 0.84];
  function skyNow() {
    const tod = hasG() && Number.isFinite(+G.tod) ? +G.tod : 0.5, d = dayness(tod), low = Math.max(0, 1 - Math.abs(d - 0.35) / 0.3) * (d > 0.05 ? 1 : 0);
    let dim = 1; try { if (typeof Weather !== 'undefined' && Weather.current) { const k = String(Weather.current()); if (/rain|storm/.test(k)) dim = 0.62; else if (/fog|mist|overcast|cloud/.test(k)) dim = 0.8; } } catch (e) { /* clear */ }
    const night = [0.05, 0.07, 0.15], day = [0.8, 0.87, 0.96], warm = [0.3, 0.12, -0.08];
    for (let i = 0; i < 3; i++) SKY[i] = Math.max(0.03, (night[i] * (1 - d) + day[i] * d * dim) + warm[i] * low * 0.6);
    return { d: d * dim, low };
  }
  HOOKS.sky = () => SKY;
  let lightT = 0;
  function lightWindows(m) {
    const W = m._r162w; if (!W) return;
    const { d, low } = skyNow();
    for (const w of W) {
      if (!w.light) continue;
      const k = w.k * (L6.on() ? 1 : 0);
      w.light.lightCol = [Math.round((40 * d + 22 * low * d + 4 * (1 - d)) * k), Math.round((42 * d + 7 * low * d + 6 * (1 - d)) * k), Math.round((40 * d - 9 * low * d + 13 * (1 - d)) * k)];
    }
  }
  HOOKS.tick = function (dt) {
    if (!hasG() || !G.map || !G.map._r162w) return;
    lightT -= Math.max(0, Number(dt) || 0); if (lightT > 0) return; lightT = 0.25;
    lightWindows(G.map);
  };

  // ---------------------------------------------------------------- 3. Book Two's rooms: what the rooms lacked
  const seat = (p, list) => { p.seats = list; return p; };
  HOOKS.hand = function (m, out, F) {
    const id = m.id;
    for (const fn of HANDS) try { fn(m, out, F); } catch (e) { warnOnce('hand ' + id, e); }
    if (id === 'cantabile_office') {
      // the long table, and a bench down each side of it where the Harbour's hands sit between tides
      const T = F.tables.find((t) => t.len > 1.2) || F.tables[F.tables.length - 1];
      if (T) for (const s of [-1, 1]) { const [bx, by] = U.P2(T, 0, s * (T.wid / 2 + 0.2)); out.push(seat({ t: 'bench', x: bx, y: by, ax: T.ax, len: T.len * 0.92 }, [-0.35, 0.35].map((a) => { const [sx, sy] = U.P2(T, a * T.len, s * (T.wid / 2 + 0.2)); return { x: sx, y: sy, f: Math.atan2(T.y - sy, T.x - sx) }; }))); }
      const D = F.tables.find((t) => t !== T); if (D) out.push({ t: 'item', k: 'ledger', x: D.x - 0.2, y: D.y, z: 0.42 }, { t: 'item', k: 'cup', x: D.x + 0.25, y: D.y + 0.1, z: 0.42 });
      if (T) out.push({ t: 'item', k: 'slate', x: T.x, y: T.y, z: 0.42 });
    } else if (id === 'cantabile_chandler') {
      const T = F.tables[0]; if (T) out.push({ t: 'item', k: 'tin', x: T.x - 0.3, y: T.y, z: 0.42 }, { t: 'item', k: 'candle', x: T.x + 0.3, y: T.y, z: 0.42 }, { t: 'item', k: 'jar', x: T.x + 0.05, y: T.y + 0.1, z: 0.42 });
    } else if (id === 'cantabile_widow') {
      // "a table laid for one, and a second chair that has been pulled out and pushed in again so often it has worn a mark"
      const T = F.tables[0];
      if (T) {
        out.push({ t: 'item', k: 'plate', x: T.x - 0.15, y: T.y + 0.08, z: 0.42 }, { t: 'item', k: 'cup', x: T.x + 0.18, y: T.y + 0.1, z: 0.42 });
        out.push({ t: 'chair', x: T.x - 0.55, y: T.y, f: 0, label: TX.laid });
        out.push({ t: 'chair', x: T.x + 0.62, y: T.y - 0.05, f: PI, label: TX.secondChair });
      }
    } else if (id === 'p16k_kestrel_below') {
      const T = F.tables.find((t) => t.x > 13); if (T) for (let i = 0; i < 7; i++) out.push({ t: 'item', k: 'cup', x: T.x - 0.42 + i * 0.14, y: T.y + (i % 2 ? 0.12 : -0.12), z: 0.42 });
    } else if (id === 'p50_hold') {
      out.push({ t: 'item', k: 'tin', x: 9.4, y: 4.3, z: 0.0 });
    }
  };
  // the standing people Phase 148 put at Hesper's tables: the children sit to eat now
  L6.SUPERSEDED.p150_orphans = [{ id: 'p150_child', area: [4.5, 1.0, 10.0, 4.2] }];
  Object.assign(ROLES, {
    cantabile_office: { hours: [[7, 19]], stay: 1.4, fill: 0.62, looks: ['p16f_dockman', 'p17c_hand', 'p16f_dockwoman'], set: 'r162harbour', id: 'p162_harbour', name: TX.harbourHand, item: 'cup' },
    cantabile_chandler: { stand: [[6.0, 4.55, -PI / 2]], hours: [[7, 20]], stay: 0.3, fill: 0.5, looks: ['p16f_dockman', 'p16f_dockwoman', 'p17c_hand'], set: 'r162chand', id: 'p162_buyer', name: TX.buyer },
    p150_orphans: { hours: [[7, 7.75], [12, 12.75], [18, 19.25]], stay: 1.0, fill: 0.95, looks: ['p150_cay1', 'p150_cay2', 'p150_cay3', 'p150_cay4', 'p150_cay5'], set: 'cay', id: 'p150_child', name: null, item: 'bowl', meal: true, via: 'hearth', leave: true },
  });
  // talk
  const turn = {};
  const pickLine = (k, pool, e) => { const n = turn[k] = ((turn[k] == null ? Math.floor(hash((e && e._p148 && e._p148.k) || 0, 1, 162) * pool.length) : turn[k]) + 1) % pool.length; return pool[n]; };
  function talkWire() {
    const q = typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null; if (!q || !q.EXTRA) return;
    q.EXTRA.r162harbour = (e) => pickLine('h', TX.harbour, e);
    q.EXTRA.r162chand = (e) => pickLine('c', TX.chand, e);
    if (typeof NPCS !== 'undefined') for (const [id, name] of [['p162_harbour', TX.harbourHand], ['p162_buyer', TX.buyer]])
      if (!NPCS[id]) NPCS[id] = { name, sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: name, normal: name, blunt: name }, topics: {} };
  }

  // ---------------------------------------------------------------- dressing: the windows, their light, the book's things moved to them
  HOOKS.dress = function (m, R, M, all, things) {
    const list = chooseWindows(m, R, all), seed = U.hashStr(m.id);
    try { if (typeof window !== 'undefined' && typeof window.R162_BREAK === 'function') window.R162_BREAK(m, list); } catch (e) { /* a room's own hook: never fatal */ }
    const book = BOOK[m.id];
    list.forEach((w, i) => {
      w.rock = R.shape === 'rock';
      if (R.kind === 'home' && w.style !== 'scuttle' && hash(i, 5, seed) < 0.6) w.items = ['jar', 'candle', 'cup'][Math.floor(hash(i, 6, seed) * 3)];
      drawWindow(M, w, seed + i);
      // the light inside it
      if (!w.black) { const L = { kind: 'deco', sprite: null, x: w.x + w.nx * 1.35, y: w.y + w.ny * 1.35, lightCol: [0, 0, 0], solid: false, nopick: true, transient: true, _l160: 1, _r162: 'light' }; m.entities.push(L); w.light = L; }
      // its picture for the classic renderer (hidden under the 3D one); a window an earlier phase painted keeps its own
      const piece = { t: 'window', x: w.x, y: w.y };
      if (w.ent) PIECE.set(w.ent, piece);
      else {
        const sp = paintWindow(w.style), lab = w.lead && R.shutterLabel ? R.shutterLabel : w.style === 'shutter' ? TX.windowPoor : w.style === 'scuttle' ? TX.scuttle : w.rock ? TX.rockWindow : w.style === 'curtain' ? TX.windowRich : TX.window;
        const e = { kind: 'deco', sprite: sp, x: w.x + w.nx * 0.06, y: w.y + w.ny * 0.06, scale: w.h, yOff: -w.sill, solid: false, radius: 0.05, label: lab, transient: true, _l160: 1, _r162: 'window' };
        m.entities.push(e); PIECE.set(e, piece); things.push(e);
      }
      // the book's things that stand in this window
      if (book && book.move && w.why === 'book') for (const e of m.entities) if (e && e.kind === 'deco' && Object.prototype.hasOwnProperty.call(book.move, e.sprite) && !e._r162home) {
        e._r162home = { x: e.x, y: e.y, yOff: e.yOff }; e.x = +(w.x + w.nx * 0.18).toFixed(2); e.y = +(w.y + w.ny * 0.18).toFixed(2);
        if (book.move[e.sprite] === 'sill') e.yOff = -(w.sill - 0.02); else PIECE.set(e, piece);
      }
    });
    Object.defineProperty(m, '_r162w', { value: list, writable: true, configurable: true, enumerable: false });
    lightWindows(m);
  };
  HOOKS.undress = function (m) {
    for (const e of m.entities) if (e && e._r162home) { e.x = e._r162home.x; e.y = e._r162home.y; e.yOff = e._r162home.yOff; delete e._r162home; }
    m._r162w = null; m._r162g = null;
  };

  // a save records where things stand: the book's things moved to a window go back to their own places for the snapshot
  // (js/game.js saves x and y of a map's own entities), and return to the window after it
  if (typeof snapshotGame === 'function') {
    const _snap = snapshotGame;
    snapshotGame = function () {
      const moved = [];
      try { if (hasG() && G.maps) for (const id in G.maps) for (const e of (G.maps[id].entities || [])) if (e && e._r162home) { moved.push([e, e.x, e.y, e.yOff]); e.x = e._r162home.x; e.y = e._r162home.y; e.yOff = e._r162home.yOff; } } catch (x) { /* as they stand */ }
      try { return _snap.apply(this, arguments); } finally { for (const [e, x, y, yo] of moved) { e.x = x; e.y = y; e.yOff = yo; } }
    };
  }
  talkWire();
  return { house, HANDS, TX, TEXTS, HOUSE, MEANS, BOOK, geom, profile, chooseWindows, skyNow, dayness, SKY, beam3, paintWindow };
})();
if (typeof window !== 'undefined') window.ROOMS162 = ROOMS162;
