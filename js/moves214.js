// ============================================================
//  moves214 — Phase 214 (22 Dec 2026): the Catalogue Proctor's full set of moves, and a body that can be searched.
//
//  Decided by Claude (story/Game Layer/Rulings of 20 Dec 2026.md, item 4; the owner: "I will let you decide which
//  characters are up next"): the Proctor is the next figure after the Carillon Legionnaire (js/moves203.js), and "each
//  gets its searchable body as it gets its moves".
//
//  How. The game's Proctor is his painting (Engine.sprites.proctor): a grey hooded robe, a long felted rod in his right
//  hand, the brass press (a squat two-tined fork) in his left. That painting is cut along a skeleton by hand here (a rig
//  for js/paintfolk76.js, under the name 'proctor214', with arms, the rod and the press lifted off the robe they were
//  painted over) and posed by number on a body of his own measures (js/pixelfolk75.js BODIES.proctor214), exactly as the
//  Legionnaire is: every frame is the painting the player already sees, posed. The frames, the paint allowance, the
//  cache, the death and the body's window are js/moves203.js's own, shared (MOVES203.engine.register).
//
//  The books (Book One, quoted in the record; file and line there):
//    STILL       he stands "without once shifting his weight" (14 Entry l.82): the idle and the guard do not breathe
//    SILENT      "moving through knee-deep water without splashing" (15 l.102, l.150): a smooth walk [PROPOSED reading]
//    THE ROD     felted, lead-cored, in one hand; "the proctor reached for it with his free hand" (15 l.104, 108)
//    THE BLOWS   "took Sable across the shoulder-blades" (l.106); "went through the space where her head had been, and
//                the proctor's own momentum took him a stride past her" (l.154)
//    THE PRESS   brass, "a squat two-tined fork with a glass ampoule"; "The proctor struck it against the pillar" (l.116-122)
//    HURT        "came up on one knee ... and he still did not make a sound" (l.112); "went down at last ... and rolled,
//                and got up" (l.160)
//    THE NAME    "The proctor stopped ... an absolute hitch in a machine ... perhaps a second and a half" (l.186-188)
//    DEATH       "the man dropped into" the water (l.136): he drops where he stands
//  Every pose and timing below is [PROPOSED] (the books give the moments, not the frames); the owner, 22 Dec: "the poses
//  work for now", to be revamped before the game is done. Ruled 22 Dec: the death 3.6 s ("the death should be 3.6"); the
//  blow order and the glass-arm press left by the owner to Claude, who decided (Rulings of 22 Dec): the shoulder blow and the head-height
//  swing in turn, the shoulder first. Since Phase 219 (the owner, 24 Dec 19:48) any blow that lands draws the press.
//  THE PRESS ON HIS BELT (Phase 217; the owner, 24 Dec 2026: "the proctors press should be on his belt until a blow
//  lands"; Book One's 419 proctor "went for his belt", l.112). The painting has it in his left hand: it is lifted off,
//  hung at a belt painted on his robe [a plain dark leather belt, approved 24 Dec; PROPOSED: the tines down], and comes into his hand only
//  when a blow lands; tried for the neck and failed, it goes back [PROPOSED] (js/press219.js). The game's own picture of a proctor
//  (Engine.sprites.proctor, which the proctors standing about as people are drawn from) shows it at the belt too.
//
//  Rules kept: presentation only (nothing here touches health, blow timing, positions, loot rolls or saves); no
//  Math.random; Reduce motion keeps the guard and the stagger still. No switch (Phase 217, the owner: "I do not want the
//  moves turned off for any reason"); tests alone have MOVES203.setOn(false, 'proctor').
// ============================================================
'use strict';

const MOVES214 = (() => {
  if (typeof MOVES203 === 'undefined' || !MOVES203.engine) return null;
  const E = MOVES203.engine, { W, clamp } = E;
  const ID = 'proctor214';
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('moves214: ' + k, e); } catch (_) { /* none */ } } };

  // ---------------------------------------------------------------- the rig: his painting cut by hand (painting pixels, x right, y down)
  // The painting is 63 by 160. The rod runs from its knob above his right shoulder (6.5, 17) down through his right fist
  // (10, 59) and across the robe to its foot by his right boot (22, 156) (found by its brown among the robe's greys); the
  // press's two tines rise from his left fist (51, 57) up past the cape to (53, 31) and (57, 32). Both are lifted off the robe (rig.over), and the robe behind them painted
  // back in from either side, so the robe is whole when they move.
  const limbs = (o) => Object.assign({ pri: 0.75, back: 'mirror' }, o);
  // (Phase 217) the belt, painting pixels: its rows, and between the sleeves; dark leather that keeps the robe's own folds
  const BELT = { y0: 69.5, y1: 73, x0: 15, x1: 48.5 };
  const leather = (c, edge) => { const l = ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255)) / 3, k = (0.55 + l / 150) * (edge ? 0.62 : 1), q = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return (255 << 24 | q(34) << 16 | q(47) << 8 | q(66)) >>> 0; };
  const edgeOf = (y) => y < BELT.y0 + 0.5 || y > BELT.y1 - 0.5;
  // below the sleeves' points what lies inside the robe's line is robe, whichever arm it is nearer to
  function trimSleeves(m) {
    const at = (n) => m.parts.findIndex((P) => P.name === n), R = at('armFR'), L = at('armFL'), S = at('skirt');
    for (let y = Math.floor(79 * m.K); y < 100 * m.K; y++) for (let x = 0; x < m.W0; x++) {
      const i = y * m.W + x, o = m.owner[i], px = (x + 0.5) / m.K; if (!((o === R && px > 9.8) || (o === L && px < 52.4))) continue;
      m.owner[i] = S; let k = 1; const d = o === R ? 1 : -1; while (k < 20 && m.owner[i + d * k] === o) k++; if (m.owner[i + d * k] === S) m.thick[i] = Math.min(m.thick[i], m.thick[i + d * k]);
    }
  }
  // (Phase 218; the owner, 24 Dec: "just fix it now") the waist. The robe below the belt took in the cloth painted between
  // his body and his sleeves, so it began ten pixels wider than the waist above it, and as deep as at the hem: a box's lid at
  // every twist. That cloth now goes with the sleeve it lies against, the robe widens from the waist down (WAIST: its left
  // and right edge at the first row and at the last), and it is shallower at the waist than at the shoulders and the hem.
  const WAIST = { y0: 64, y1: 88, l0: 16.6, l1: 10.6, r0: 44.4, r1: 51.4 };
  const depthAt = (y) => { const e = (a, b) => { const t = Math.max(0, Math.min(1, (y - a) / (b - a))); return t * t * (3 - 2 * t); }; return 1 - 0.3 * e(40, 64) + 0.3 * e(72, 140); };
  function shapeWaist(m) {
    const at = (n) => m.parts.findIndex((P) => P.name === n), R = at('armFR'), L = at('armFL'), S = at('skirt'), T = at('torso');
    for (let y = Math.floor(WAIST.y0 * m.K); y < WAIST.y1 * m.K; y++) {
      const py = (y + 0.5) / m.K, u = (py - WAIST.y0) / (WAIST.y1 - WAIST.y0), l = WAIST.l0 + (WAIST.l1 - WAIST.l0) * u, r = WAIST.r0 + (WAIST.r1 - WAIST.r0) * u;
      for (const [arm, d] of [[R, 1], [L, -1]]) {
        const own = []; for (let x = 0; x < m.W0; x++) { const i = y * m.W + x, px = (x + 0.5) / m.K; if ((m.owner[i] === S || m.owner[i] === T) && (d > 0 ? px < l : px > r)) own.push(i); }
        if (!own.length) continue; const edge = d > 0 ? Math.min(...own) - 1 : Math.max(...own) + 1, held = m.owner[edge] === arm;
        for (const i of own) if (held) { m.owner[i] = arm; m.thick[i] = Math.min(m.thick[i], m.thick[edge]); } else { m.owner[i] = -1; m.al[i] = 0; m.data[i] = 0; }
      }
    }
    for (let y = 0; y < m.H; y++) { const k = depthAt((y + 0.5) / m.K); if (k < 1) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x; if (m.owner[i] === S || m.owner[i] === T) m.thick[i] = Math.max(0.9, m.thick[i] * k); } }
  }
  function paintBelt(m) {
    const cloth = new Set(m.parts.map((P, i) => (P.name === 'torso' || P.name === 'skirt' ? i : -1)).filter((i) => i >= 0));
    for (let y = Math.floor(BELT.y0 * m.K); y < BELT.y1 * m.K; y++) for (let x = Math.floor(BELT.x0 * m.K); x < BELT.x1 * m.K; x++) {
      const i = y * m.W + x; if (!m.al[i] || !cloth.has(m.owner[i])) continue;
      m.data[i] = leather(m.data[i], edgeOf((y + 0.5) / m.K)); m.thick[i] += 1;
    }
  }
  // the grip of the press, hidden behind his fingers in the painting: its own brass carried on from where it shows above
  const GRIP = [50.9, 56.5, 49.1, 68, 1.35];
  const distTo = (px, py, g) => { const dx = g[2] - g[0], dy = g[3] - g[1], t = Math.max(0, Math.min(1, ((px - g[0]) * dx + (py - g[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - g[0] - t * dx, py - g[1] - t * dy); };
  const brass = (d) => (d < 0.6 ? 0xff5a7f9c : 0xff36506a) >>> 0;   // (blue, green, red, as the pictures keep them)
  function fillGrip(m) {
    // (and the rod's, behind his right: the two ends it shows are joined with the rod's own wood from just above the fist)
    const q = m.parts.findIndex((P) => P.bone === 'weapon');
    if (q >= 0) for (let y = Math.floor(55 * m.K); y < 68 * m.K; y++) {
      const py = (y + 0.5) / m.K, cx = 11.1 + (py - 56) * 0.105, off2 = m.parts[q].off;
      for (let x = Math.floor(8 * m.K); x < 16 * m.K; x++) {
        const d = Math.abs((x + 0.5) / m.K - cx); if (d > 1.6) continue; const i = y * m.W + x + off2; if (m.owner[i] === q) continue;
        const sy = Math.floor((49 + ((py - 55) % 5)) * m.K), sx = Math.round((10.2 + (sy / m.K - 49) * 0.12 + ((x + 0.5) / m.K - cx)) * m.K - 0.5), j = sy * m.W + sx + off2; if (m.owner[j] !== q) continue;
        m.al[i] = 1; m.owner[i] = q; m.data[i] = m.data[j]; m.thick[i] = m.thick[j];
      }
    }
    const p = m.parts.findIndex((P) => P.bone === 'press'); if (p < 0) return; const off = m.parts[p].off;
    for (let y = Math.floor(54 * m.K); y < 70 * m.K; y++) for (let x = Math.floor(47 * m.K); x < 54 * m.K; x++) {
      const d = distTo((x + 0.5) / m.K, (y + 0.5) / m.K, GRIP), i = y * m.W + x + off; if (d > GRIP[4]) continue;
      m.al[i] = 1; m.owner[i] = p; m.data[i] = brass(d); m.thick[i] = Math.max(0.9, Math.sqrt(GRIP[4] * GRIP[4] - d * d) * m.K * 0.82);
    }
  }
  const RIG = {
    w: 63, cx: 31, hair: 10,
    J: { root: [31, 82], neck: [31, 38], shR: [17, 38], shL: [45, 38], elbowR: [6, 52], elbowL: [56, 52], handR: [10, 59], handL: [51, 60], hipR: [24, 88], hipL: [38, 88], kneeR: [22, 118], kneeL: [40, 118], ankleR: [17, 152], ankleL: [46, 152] },
    parts: [
      ['head', 'head', [[31, 8, 31, 26, 12]], { ymax: 38, cap: 11, back: 'hair' }],
      ['torso', 'torso', [[31, 36, 31, 70, 17]], { cap: 17, back: 'edge' }],
      ['skirt', 'pelvis', [[31, 76, 31, 140, 25]], { ymin: 66, cap: 18, back: 'edge' }],
      ['armUR', 'armUR', [[17, 38, 6, 52, 7]], limbs({ cap: 6 })], ['armFR', 'armFR', [[6, 52, 10, 59, 6.5], [5.5, 56, 6, 84, 5.9]], limbs({ cap: 5 })],
      ['armUL', 'armUL', [[45, 38, 56, 52, 7]], limbs({ cap: 6 })], ['armFL', 'armFL', [[56, 52, 51, 60, 6.5], [56.5, 56, 56, 85, 6], [51.5, 67, 52, 80, 3.6]], limbs({ cap: 5 })],
      ['shinR', 'shinR', [[20, 121, 17, 156, 7]], limbs({ ymin: 147, cap: 6 })], ['shinL', 'shinL', [[41, 121, 46, 156, 7]], limbs({ ymin: 147, cap: 6 })],
    ],
    ghosts: [['thighR', 24, 88, 22, 118, 8.5], ['thighL', 38, 88, 40, 118, 8.5], ['shinR', 22, 118, 18, 146, 8], ['shinL', 40, 118, 45, 146, 8]],
    over: [
      // (Phase 217: measured again on the painting; below the fist the rod had been lifted two to three pixels to its left, so
      // a strip of it stayed on the robe and a strip of robe went with it)
      ['weapon', [[6.4, 16, 6.4, 18, 3.6], [6.9, 20, 7.6, 28, 2], [7.6, 28, 9.8, 46, 1.9], [9.8, 46, 11.3, 57, 1.7], [12.1, 66, 15.2, 97, 1.7], [15.2, 97, 21.4, 157, 1.7]]],
      ['press', [[53.6, 31, 51.2, 48, 1.8], [57.7, 32, 54.8, 48, 1.8], [51, 50.2, 55, 50, 1.3], [51.4, 50, 50.9, 57.4, 1.5], [49.2, 66.8, 49, 69.4, 1.7]]],
    ],
    // (Phase 217) the press at his belt: the point of its grip that the belt holds (from), where on him that is (at), how
    // far before the middle of him (depth) and its turn there (tines down, a little aslant)
    belt: { at: [42, 71], from: [49.9, 62], depth: 12.6, turn: Math.PI + 0.1, tines: [0.18, 0, 0.98] },
    touch(m) { trimSleeves(m); shapeWaist(m); paintBelt(m); fillGrip(m); },
    round: 1, fillOne: (x, y) => y > 65 && x < 30,   // (below his right fist the robe runs on under the rod to the sleeve's gap)
    mend: 1.3,   // how far past a lifted thing's edge the robe is painted back in (its dark outline goes with it)
    pose: ID, gen: { stride: 0.18 },
  };
  // his measures, in the skeleton's units (about a painting pixel): the robe makes him tall in the body, the painted arms
  // are short (seen from the front, the forearms come toward you) and the skeleton's arms are given their painted length
  const LEN_R = [17.8, 8.1], LEN_L = [17.8, 9.4];
  const ROD_D = E.N3([-0.107, 0, 0.994]);              // the painted rod, from his fist toward its knob
  const HAND_R0 = [-21, 0, 98], HAND_L0 = [20, 0, 97];  // the painted fists, from the painted shoulders (14 out, at 119)
  const POLE_R0 = [-1, 0, 0], POLE_L0 = [1, 0, 0];
  const BODY = { hipZ: 72, hipW: 7, thigh: 33, shin: 32, foot: 9.5, torso: 50, neck: 14, shW: 14, upper: LEN_R[0], fore: LEN_R[1], s: 1, stride: 0.18 };
  // the rod: M the right fist's place, d from the fist toward the knob, slide how far down the rod he holds it (toward
  // its foot, so the knob end is the longer), one hand only (both 0)
  const R0D = (M, d, slide, pole) => ({ M, d: E.N3(d), both: 0, grip: 0, slide: slide || 0, lenR: LEN_R, pole: pole || null });
  const L0 = (to, pole) => ({ to, pole: E.N3(pole || [0.8, -0.2, -0.5]), len: LEN_L });
  try {
    if (typeof PIXELFOLK !== 'undefined' && PIXELFOLK.BODIES) PIXELFOLK.BODIES[ID] = {
      body: BODY, front: 0,
      weapon() { return R0D(HAND_R0, ROD_D, 0, POLE_R0); },
      // the reference pose the painting stands in: arms as painted, still
      idleArms(P) { P.armR = { to: HAND_R0, pole: POLE_R0, len: LEN_R }; P.armL = { to: HAND_L0, pole: POLE_L0, len: LEN_L }; P.headYaw = 0; P.sway = 0; P.shrug = 0; P.breath = 0; },
    };
    // (built ahead on arriving in a place where he stands, as the Legionnaire's is; laid on his painting as first made)
    if (typeof PAINTFOLK !== 'undefined' && PAINTFOLK.alias) PAINTFOLK.alias(ID, 'proctor', RIG, () => F.on !== false, () => AS_PAINTED);
  } catch (e) { warnOnce('rig', e); }

  // (Phase 217) the game's own picture of a proctor, with the press at his belt: the people (walkers, clerks' guards, the
  // flambeaux) are drawn from it. The same cut as the rig's, at the painting's own size. The painting as first made is kept
  // for the rig (AS_PAINTED). Done as a map is entered, before anything there is drawn, and again if the painting changes.
  let AS_PAINTED = null, atBelt = null;
  function beltPicture(sp) {
    const w = sp.w, h = sp.h, src = sp.data, d = new Uint32Array(src), segs = RIG.over[1][1], B = RIG.belt;
    const on = (x, y, grow) => segs.some((g) => distTo(x + 0.5, y + 0.5, g) <= g[4] + (grow || 0));
    // lifted: the cloth behind painted back in from either side, or left empty where it stood clear of him
    for (let y = 28; y < 71; y++) for (let x = 46; x < w; x++) {
      if (!on(x, y, RIG.mend)) continue; let a = -1, b = -1;
      for (let k = 1; k <= 9 && a < 0; k++) if (x - k >= 0 && !on(x - k, y, RIG.mend)) a = (src[y * w + x - k] >>> 24) > 100 ? x - k : -2;
      for (let k = 1; k <= 9 && b < 0; k++) if (x + k < w && !on(x + k, y, RIG.mend)) b = (src[y * w + x + k] >>> 24) > 100 ? x + k : -2;
      if (!on(x, y, 0.2) && (a < 0 || b < 0)) continue;   // the outline of him beside it stays
      if (a < 0 || b < 0) { d[y * w + x] = 0; continue; }
      const ca = src[y * w + a], cb = src[y * w + b], u = (x - a) / (b - a), m = (sh) => Math.round(((ca >>> sh) & 255) * (1 - u) + ((cb >>> sh) & 255) * u);
      d[y * w + x] = (255 << 24 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0;
    }
    for (let y = Math.floor(BELT.y0 + 0.5); y < BELT.y1; y++) for (let x = Math.ceil(BELT.x0); x < BELT.x1; x++) if ((d[y * w + x] >>> 24) > 100) d[y * w + x] = leather(d[y * w + x], y + 1 >= BELT.y1);
    // hung there: every pixel near the belt asks which pixel of the press, turned, falls on it
    const c = Math.cos(B.turn), s = Math.sin(B.turn);
    for (let y = B.at[1] - 10; y < B.at[1] + 36; y++) for (let x = B.at[0] - 12; x < B.at[0] + 12; x++) {
      const dx = x + 0.5 - B.at[0], dy = y + 0.5 - B.at[1], qx = B.from[0] + dx * c + dy * s, qy = B.from[1] - dx * s + dy * c, ix = Math.floor(qx), iy = Math.floor(qy);
      let p = 0; const g = distTo(qx, qy, GRIP); if (g <= GRIP[4]) p = brass(g); else if (ix >= 0 && iy >= 0 && ix < w && iy < h && on(ix, iy)) p = src[iy * w + ix];
      if ((p >>> 24) > 100 && (d[y * w + x] >>> 24) > 100) { d[y * w + x] = p; HUNG.push([x, y, p]); }
    }
    return d;
  }
  // (the review, 24 Dec) the two pictures of him in mid-step, which the processions go through (js/church55.js,
  // js/rite43.js, js/cinematic24.js): there the press stands up from his fist, clear of everything else that is brass, so
  // it is lifted by its colour; the belt and the hung press are the standing picture's, two pixels lower and one across
  let HUNG = [];
  const STEPS = ['proctor_w1', 'proctor_w2'], stepped = new Map(), STEP_AT = [1, 2];
  function stepPicture(sp) {
    const w = sp.w, h = sp.h, src = sp.data, d = new Uint32Array(src), [ax, ay] = STEP_AT;
    const solid = (i) => (src[i] >>> 24) > 100, brassy = (x, y) => x >= 46 && x < w && y >= 28 && y < 74 && solid(y * w + x) && (src[y * w + x] & 255) - ((src[y * w + x] >>> 16) & 255) > 13;
    for (let y = 28; y < 74; y++) for (let x = 46; x < w; x++) {
      if (!brassy(x, y)) continue; let a = -1, b = -1;
      for (let k = 1; k <= 9 && a < 0; k++) if (!brassy(x - k, y)) a = solid(y * w + x - k) ? x - k : -2;
      for (let k = 1; k <= 9 && b < 0; k++) if (x + k >= w) b = -2; else if (!brassy(x + k, y)) b = solid(y * w + x + k) ? x + k : -2;
      if (a < 0 || b < 0) { d[y * w + x] = 0; continue; }
      const ca = src[y * w + a], cb = src[y * w + b], u = (x - a) / (b - a), m = (sh) => Math.round(((ca >>> sh) & 255) * (1 - u) + ((cb >>> sh) & 255) * u);
      d[y * w + x] = (255 << 24 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0;
    }
    for (let y = Math.floor(BELT.y0 + 0.5); y < BELT.y1; y++) for (let x = Math.ceil(BELT.x0) + ax; x < BELT.x1 + ax; x++) { const i = (y + ay) * w + x; if ((d[i] >>> 24) > 100) d[i] = leather(d[i], y + 1 >= BELT.y1); }
    for (const [x, y, p] of HUNG) { const i = (y + ay) * w + x + ax; if (x + ax < w && y + ay < h && (d[i] >>> 24) > 100) d[i] = p; }
    return d;
  }
  function withData(sp, data) {
    const out = Object.assign({}, sp, { data });
    try { const cv = document.createElement('canvas'); cv.width = sp.w; cv.height = sp.h; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.buffer.slice(0)), sp.w, sp.h), 0, 0); out.img = cv; } catch (e) { /* no canvas */ }
    return out;
  }
  function hangPress() {
    try {
      const S = typeof Engine !== 'undefined' && Engine.sprites; if (!S || !S.proctor) return;
      if (S.proctor !== atBelt) {
        const sp = S.proctor; if (!(sp.data instanceof Uint32Array) || sp.w !== RIG.w || sp.h !== 160) return;
        HUNG = []; const out = withData(sp, beltPicture(sp)); AS_PAINTED = sp; atBelt = out; S.proctor = out;
      }
      for (const k of STEPS) {
        const sp = S[k]; if (!sp || sp === stepped.get(k) || !(sp.data instanceof Uint32Array) || sp.h !== 162) continue;
        const out = withData(sp, stepPicture(sp)); stepped.set(k, out); S[k] = out;
      }
    } catch (e) { warnOnce('belt', e); }
  }
  if (typeof loadMap === 'function') { const _lm = loadMap; loadMap = function () { hangPress(); return _lm.apply(this, arguments); }; }

  // ---------------------------------------------------------------- the moves (poses in the skeleton's numbers; see js/moves203.js)
  const REST = R0D(HAND_R0, ROD_D, 0, POLE_R0), REST_L = L0(HAND_L0, POLE_L0);
  // (Phase 217) standing: the painting's own arms, the rod's foot brought before the hem (it sank into the robe) and the
  // elbow where it is painted (`rest`, 1; it had been turned in, and the sleeve with it)
  const STILL = { wpn: R0D([-20, 11, 98], [-0.107, -0.17, 0.98], 0, POLE_R0), armL: REST_L, rest: 1 };
  // (the Commander's review, 22 Dec) the rod is in his right hand, so it starts at the hand and never comes out of his
  // back: at rest it hangs along his right side as painted; in a blow he holds it near its foot (the foot end about a
  // hand's width behind the fist, SLIDE) and swings the long knob end
  const SLIDE = 75, SIDE = (M) => R0D(M, [-0.08, -0.17, 0.98], 0, POLE_R0);   // (its foot forward of the fist, before the hem; Phase 217: it sank into the robe)
  const STANCE = { legL: { a: 0.12, k: 0.12, f: 0 }, legR: { a: -0.1, k: 0.08, f: 0 } };
  // the guard: the rod held down along his right side, a little forward; the left hand with the press at his belt
  const READY = Object.assign({ wpn: SIDE([-19, 12, 98]), armL: L0([13, 12, 94]), twC: 0.12, lean: 0.05, headPitch: 0.12 }, STANCE);
  // across the shoulder-blades: raised high over his right shoulder, brought down across his body to his left
  const SH_UP = { wpn: R0D([-16, -4, 130], [-0.25, -0.55, 0.8], SLIDE), armL: L0([14, 14, 92]), twC: 0.45, twP: 0.12, lean: -0.08, headPitch: 0.05, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.3, k: 0.15, f: 0 } };
  const SH_MID = { wpn: R0D([-10, 14, 122], [0.1, 0.75, 0.62], SLIDE), armL: L0([14, 12, 90]), twC: 0.15, lean: 0.08, fwd: 3, headPitch: 0.1, legL: { a: 0.4, k: 0.4, f: 0 }, legR: { a: -0.35, k: 0.12, f: -0.1 } };
  const SH_HIT = { wpn: R0D([-4, 26, 102], [0.45, 0.8, -0.35], SLIDE), armL: L0([16, 8, 88]), twC: -0.35, twP: -0.1, lean: 0.144, fwd: 7, headPitch: 0.25, legL: { a: 0.55, k: 0.6, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.2 } };
  const SH_OUT = { wpn: R0D([3, 31, 101], [0.75, 0.35, -0.55], SLIDE), armL: L0([18, 4, 88]), twC: -0.6, twP: -0.18, lean: 0.18, fwd: 8, headPitch: 0.3, legL: { a: 0.6, k: 0.65, f: 0 }, legR: { a: -0.45, k: 0.12, f: -0.25 } };
  // at head height: drawn back level to his right, swept flat across to his left
  const SW_BACK = { wpn: R0D([-22, -4, 114], [-0.85, -0.5, 0.15], SLIDE), armL: L0([12, 14, 92]), twC: 0.6, twP: 0.18, lean: -0.05, headPitch: 0.05, legL: { a: 0.25, k: 0.25, f: 0 }, legR: { a: -0.3, k: 0.2, f: 0 } };
  const SW_MID = { wpn: R0D([-14, 16, 116], [-0.25, 0.97, 0.05], SLIDE), armL: L0([14, 10, 90]), twC: 0.2, lean: 0.1, fwd: 4, headPitch: 0.08, legL: { a: 0.42, k: 0.42, f: 0 }, legR: { a: -0.36, k: 0.12, f: -0.12 } };
  const SW_HIT = { wpn: R0D([-2, 28, 114], [0.55, 0.84, 0.02], SLIDE), armL: L0([16, 6, 88]), twC: -0.3, twP: -0.1, lean: 0.096, fwd: 7, headPitch: 0.1, legL: { a: 0.55, k: 0.55, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.22 } };
  const SW_OUT = { wpn: R0D([10, 24, 112], [0.97, 0.2, 0.02], SLIDE), armL: L0([18, 2, 88]), twC: -0.7, twP: -0.22, lean: 0.096, fwd: 7, headPitch: 0.1, legL: { a: 0.55, k: 0.55, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.22 } };
  // missed: his momentum takes him a stride on (in the picture only; where he stands is the game's)
  const SW_CARRY = Object.assign({}, SW_OUT, { wpn: R0D([10, 40, 110], [0.97, 0.2, 0.02], SLIDE), fwd: 20, lean: 0.144, twC: -0.8, legL: { a: -0.35, k: 0.3, f: 0 }, legR: { a: 0.65, k: 0.6, f: 0 } });
  // the press (only when his blow has landed on a glass arm): the blow lands, the rod is brought upright before him, the
  // press drawn back in the left hand and struck on the rod, then held out to you, ringing
  // (Phase 217) from the belt: his left hand goes to the grip (PR_REACH), takes it (PR_TAKE: the same pose, the press now in
  // the hand), and at the end hangs it back
  const PR_REACH = { wpn: R0D([-10, 18, 102], [0.1, 0.2, 0.97], 40), armL: L0([12, 17, 96], [0.9, -0.2, -0.4]), twC: 0.1, lean: 0.06, fwd: 3, headPitch: 0.2, legL: { a: 0.35, k: 0.3, f: 0 }, legR: { a: -0.25, k: 0.1, f: 0 } };
  // (Phase 218) he draws it clear of his body, tines up, strikes it on the rod across his chest, and holds it up beside his
  // hood and before him, where it shows against the air and not against the robe (T: which way the tines point)
  const T = (x, y, z) => ({ press: 1, pdx: x, pdy: y, pdz: z });
  const PR_TAKE = Object.assign({}, PR_REACH, T(0.1, 0.35, -0.93));
  const PR_DRAW = Object.assign(T(0.35, 0.25, 0.9), { wpn: R0D([-8, 18, 104], [0.06, 0.12, 0.99], 30), armL: L0([25, 12, 106], [0.9, -0.3, -0.4]), twC: 0.2, lean: -0.02, headPitch: 0.08, legL: { a: 0.2, k: 0.15, f: 0 }, legR: { a: -0.15, k: 0.1, f: 0 } });
  const PR_STRIKE = Object.assign(T(-0.62, 0.05, 0.78), { wpn: R0D([-10, 20, 104], [0.02, 0.1, 0.99], 30), armL: L0([12, 23, 110], [0.9, -0.2, -0.4]), twC: -0.1, lean: 0.06, fwd: 2, headPitch: 0.15, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.2, k: 0.1, f: 0 } });
  const PR_HOLD = Object.assign(T(0.12, 0.4, 0.91), { wpn: R0D([-17, 10, 96], [-0.02, 0.2, 0.97], 30), armL: L0([24, 21, 114], [0.9, -0.2, -0.4]), twC: -0.05, lean: 0.1, fwd: 4, headPitch: 0.18, legL: { a: 0.4, k: 0.35, f: 0 }, legR: { a: -0.3, k: 0.1, f: -0.1 } });
  // (Phase 219) the press drawn: "with his rod up and his fork low, the way they were trained" (B3/P2:1317). The rod upright
  // before his right shoulder, the press low in the left hand, its tines toward you
  const READY_P = Object.assign(T(0.05, 0.72, 0.69), { wpn: R0D([-15, 12, 108], [-0.1, 0.12, 0.98], 45, POLE_R0), armL: L0([17, 17, 96], [0.9, -0.3, -0.4]), twC: -0.12, lean: 0.07, headPitch: 0.12 }, STANCE);
  // drawn back low by his hip as he steps; then up and past the side of your head to the back of your neck, he close over
  // you (from in front, as you see him, his sleeve goes by your face; js/press219.js brings him near)
  const NK_WIND = Object.assign(T(0.1, 0.72, 0.68), { wpn: R0D([-15, 8, 112], [-0.2, 0.05, 0.98], 45, POLE_R0), armL: L0([22, 6, 98], [0.9, -0.5, -0.3]), twC: 0.4, twP: 0.12, lean: 0.04, headPitch: 0.1, legL: { a: 0.15, k: 0.2, f: 0 }, legR: { a: -0.25, k: 0.15, f: 0 } });
  const NK_TAKE = Object.assign(T(0.16, 0.95, 0.27), { wpn: R0D([-19, 23, 97], [-0.15, 0.1, 0.98], 20, POLE_R0), armL: L0([25, 21, 123], [0.9, -0.2, -0.5]), twC: -0.3, twP: -0.08, lean: 0.07, fwd: 11, headPitch: 0.16, legL: { a: 0.5, k: 0.5, f: 0 }, legR: { a: -0.4, k: 0.12, f: -0.2 } });
  const NK_HOLD_A = Object.assign({}, NK_TAKE, { lean: 0.08, fwd: 12, headPitch: 0.2, headYaw: 0.08, sway: -0.8 });
  const NK_HOLD_B = Object.assign({}, NK_TAKE, { lean: 0.06, fwd: 11, headPitch: 0.16, headYaw: 0.02, sway: 0.8 });
  // down on one knee (hurt hard), the rod's foot on the ground, the press hand at his belt
  // down on one knee (hurt hard, B1/15:112): the whole figure drops about a third of his height (sink: the legs are under
  // the robe, so the robe gathers on the ground rather than a knee being drawn), leaning in, head down, the left hand on
  // his raised knee, the rod held low with its foot on the ground. (Hands are placed in the standing body's frame.)
  const LEGS_DOWN = { legL: { a: 0.35, k: 0.7, f: 0.1 }, legR: { a: 0.15, k: 0.6, f: 0 } };
  const KNEEL = Object.assign({ wpn: SIDE([-20, 14, 96]), armL: L0([10, 22, 94], [0.9, -0.1, -0.4]), lean: 0.2, headPitch: 0.55, sink: 46 }, LEGS_DOWN);
  const S = (o) => Object.assign({ base: 'stand' }, o);
  const R = (o) => S(Object.assign({}, READY, o));
  const X = (a, o) => S(Object.assign({}, a, o));
  const MOVES = {
    idle: { n: 1, keys: [[0, S(STILL)], [1, S(STILL)]] },
    alert: { n: 3, keys: [[0, S(STILL)], [1, R({})]] },
    ready: { n: 1, keys: [[0, R({})], [1, R({})]] },
    walk: { n: 8, loop: true, keys: [[0, { base: 'walk', bph: 0, wpn: SIDE([-19, 11, 98]), armL: L0([14, 8, 88]), headPitch: 0.06, quiet: 1 }], [1, { base: 'walk', bph: 1, wpn: SIDE([-19, 11, 98]), armL: L0([14, 8, 88]), headPitch: 0.06, quiet: 1 }]] },
    windShoulder: { n: 9, keys: [[0, R({})], [0.45, X(SH_MID, { turn: -0.1, lean: 0.0 })], [1, X(SH_UP, { turn: -0.35 })]] },
    strikeShoulder: { cut: [0, 0.5], n: 14, keys: [[0, X(SH_UP, { turn: -0.35 })], [0.16, X(SH_MID, { turn: -0.15 })], [0.32, X(SH_HIT, { turn: 0.12 })], [0.5, X(SH_OUT, { turn: 0.3 })], [0.72, X(SH_OUT, { turn: 0.32, lean: 0.192 })], [1, R({})]] },
    windSweep: { n: 9, keys: [[0, R({})], [0.45, X(SW_BACK, { turn: -0.2, twC: 0.35 })], [1, X(SW_BACK, { turn: -0.5 })]] },
    strikeSweep: { cut: [0, 0.5], n: 14, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.16, X(SW_MID, { turn: -0.25 })], [0.32, X(SW_HIT, { turn: 0.1 })], [0.5, X(SW_OUT, { turn: 0.4 })], [0.72, X(SW_OUT, { turn: 0.42 })], [0.86, R({ wpn: SIDE([-10, 18, 106]), turn: 0.15 })], [1, R({})]] },
    strikeCarry: { cut: [0, 0.4], n: 16, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.13, X(SW_MID, { turn: -0.25 })], [0.26, X(SW_HIT, { turn: 0.1 })], [0.4, X(SW_OUT, { wpn: R0D([10, 30, 111], [0.97, 0.2, 0.02], SLIDE), turn: 0.45, fwd: 10 })], [0.62, X(SW_CARRY, { turn: 0.55 })], [0.8, X(SW_CARRY, { turn: 0.5, fwd: 18 })], [1, R({ fwd: 6 })]] },
    // the press after the blow across the shoulders, and after the blow at the head (whichever he wound up for)
    strikePressS: { cut: [0, 0.22], n: 22, keys: [[0, X(SH_UP, { turn: -0.35 })], [0.08, X(SH_MID, { turn: -0.15 })], [0.16, X(SH_HIT, { turn: 0.12 })], [0.27, S(PR_REACH)], [0.29, S(PR_TAKE)], [0.38, S(PR_DRAW)], [0.47, S(PR_STRIKE)], [0.6, S(PR_HOLD)], [0.82, X(PR_HOLD, { headPitch: 0.24 })], [1, S(READY_P)]] },
    strikePressW: { cut: [0, 0.22], n: 22, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.08, X(SW_MID, { turn: -0.25 })], [0.16, X(SW_HIT, { turn: 0.1 })], [0.27, S(PR_REACH)], [0.29, S(PR_TAKE)], [0.38, S(PR_DRAW)], [0.47, S(PR_STRIKE)], [0.6, S(PR_HOLD)], [0.82, X(PR_HOLD, { headPitch: 0.24 })], [1, S(READY_P)]] },
    // (Phase 219) the blow lands on someone with no glass arm: he draws the press and holds it low, for the neck
    strikeDrawS: { cut: [0, 0.27], n: 18, keys: [[0, X(SH_UP, { turn: -0.35 })], [0.1, X(SH_MID, { turn: -0.15 })], [0.2, X(SH_HIT, { turn: 0.12 })], [0.34, X(SH_OUT, { turn: 0.25 })], [0.56, S(PR_REACH)], [0.6, S(PR_TAKE)], [0.8, S(PR_DRAW)], [1, S(READY_P)]] },
    strikeDrawW: { cut: [0, 0.27], n: 18, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.1, X(SW_MID, { turn: -0.25 })], [0.2, X(SW_HIT, { turn: 0.1 })], [0.34, X(SW_OUT, { turn: 0.35 })], [0.56, S(PR_REACH)], [0.6, S(PR_TAKE)], [0.8, S(PR_DRAW)], [1, S(READY_P)]] },
    readyP: { n: 1, keys: [[0, S(READY_P)], [1, S(READY_P)]] },
    walkP: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({}, READY_P, { base: 'walk', bph: k, legL: undefined, legR: undefined, quiet: 1 })]) },
    windNeck: { n: 9, keys: [[0, S(READY_P)], [0.5, X(NK_WIND, { turn: -0.05, twC: 0.2 })], [1, X(NK_WIND, { turn: -0.2 })]] },
    strikeNeck: { cut: [0, 0.8], n: 7, keys: [[0, X(NK_WIND, { turn: -0.2 })], [0.4, X(NK_TAKE, { fwd: 6, armL: L0([24, 20, 110], [0.9, -0.3, -0.4]) })], [1, S(NK_TAKE)]] },
    holdNeck: { n: 8, loop: true, keys: [[0, S(NK_HOLD_A)], [0.5, S(NK_HOLD_B)], [1, S(NK_HOLD_A)]] },
    // it closes on nothing: his hand comes back, and the press goes to his belt again
    strikeNeckMiss: { cut: [0, 0.35], n: 14, keys: [[0, X(NK_WIND, { turn: -0.2 })], [0.16, X(NK_TAKE, { fwd: 6, armL: L0([24, 20, 110], [0.9, -0.3, -0.4]) })], [0.34, X(NK_TAKE, Object.assign(T(-0.6, 0.7, 0.35), { twC: -0.5, turn: 0.15, armL: L0([8, 25, 118], [0.9, -0.1, -0.3]) }))], [0.6, S(PR_DRAW)], [0.82, S(PR_TAKE)], [0.86, S(PR_REACH)], [1, R({})]] },
    flinchBack: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-18, 7, 100]), armL: L0([13, 4, 94]), lean: -0.096, fwd: -4, headPitch: -0.2, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: -0.1, k: 0.25, f: 0 } })], [1, R({})]] },
    flinchL: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-21, 7, 100]), armL: L0([10, 8, 94]), sway: -5, twC: 0.35, lean: -0.06, headYaw: 0.3, headPitch: -0.1 })], [1, R({})]] },
    flinchR: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-15, 11, 98]), armL: L0([20, 6, 94]), sway: 5, twC: -0.25, lean: -0.06, headYaw: -0.3, headPitch: -0.1 })], [1, R({})]] },
    // hurt hard: down on one knee, and up again, "he still did not make a sound" (B1/15:112): silent since Phase 217 (js/audio.js)
    // (1 s: down in a quarter, held 0.4 s, up again)
    kneel: { n: 12, keys: [[0, R({})], [0.25, S(KNEEL)], [0.65, X(KNEEL, { headPitch: 0.5, lean: 0.18 })], [1, R({})]] },
    // stunned: down, rocked over onto his side, and up (B1/15:160) [PROPOSED: the roll is a rock to his left and back]
    stagger: { n: 8, loop: true, keys: [[0, S(KNEEL)], [0.5, X(KNEEL, { sway: -8, twC: 0.3, lean: 0.18, headPitch: 0.5, headYaw: 0.3 })], [1, S(KNEEL)]] },
    // stopped by his own name: a full stop, the head turning toward the voice (B1/15:186-188)
    stop: { n: 6, keys: [[0, R({})], [0.3, R({ headYaw: 0.5, headPitch: -0.05, twC: 0.05 })], [1, R({ headYaw: 0.55, headPitch: 0 })]] },
    // the death: he drops where he stands, folding straight down (B1/15:136), then over (the toppling frames)
    death: { n: 10, keys: [
      [0, R({ headPitch: -0.1 })],
      [0.3, S(Object.assign({ wpn: R0D([-20, 10, 100], [-0.2, 0.2, 0.96], 0), armL: L0([14, 8, 98]), lean: 0.08, headPitch: 0.35, sink: 22 }, LEGS_DOWN))],
      [0.6, S(Object.assign({ wpn: R0D([-22, 8, 98], [-0.45, 0.2, 0.87], 0), armL: L0([16, 10, 96]), lean: 0.16, headPitch: 0.6, sink: 48 }, LEGS_DOWN))],
      [1, S(Object.assign({ wpn: R0D([-24, 6, 96], [-0.7, 0.2, 0.68], 0), armL: L0([18, 10, 95]), lean: 0.26, headPitch: 0.8, sway: -3, sink: 56 }, LEGS_DOWN))]] },
  };
  // (Phase 219) hurt or down with the press drawn, he keeps it: the same moves, the left hand low with the press in it
  for (const k of ['flinchBack', 'flinchL', 'flinchR', 'kneel', 'stagger']) MOVES[k + 'P'] = Object.assign({}, MOVES[k], { keys: MOVES[k].keys.map(([t, q]) => [t, Object.assign({}, q, T(0.05, 0.72, 0.69))]) });
  const DUR = { Shoulder: 0.42, Sweep: 0.46, Carry: 0.72, PressS: 1.15, PressW: 1.15, DrawS: 0.95, DrawW: 0.95, Neck: 0.26, NeckMiss: 0.85 };   // the blow after its wind-up, in seconds
  // The order of the rod (the owner left it to Claude, 22 Dec): the blow across the shoulders and the blow at the head, in
  // turn, the shoulders first. A sweep that strikes nothing carries him a stride on [PROPOSED, B1/15:154]. A blow that lands
  // (Phase 219, js/press219.js, the owner 24 Dec 19:48) draws the press, and the next is the press at the neck: struck on
  // the rod first when the arm is glass, for that locks it (B1/15:120 to 128, B3/P2:1617 to 1621).
  const ORDER = ['Shoulder', 'Sweep'];
  const HEAVY = 6;   // [PROPOSED] a blow of this many points or more puts him down on one knee
  const FORCE = { v: null };   // (tools: one blow every time, for films; never set in play)

  // the skeleton's own numbers for a pose (as js/moves203.js poseFn, with the left arm's own length and no breath)
  const NUM = ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn', 'sink', 'press', 'pdx', 'pdy', 'pdz', 'rest'];
  const ELBOW = [-0.45, 0.3, -0.84];   // where js/pixelfolk75.js sends the elbow of a hand on a haft
  function poseFn(q) {
    return (animate, phase, opt) => {
      const walk = q.base === 'walk', P = animate(walk ? 'walk' : 'idle', walk ? ((q.bph % 1) + 1) % 1 : 0, opt);
      P.breath = 0; P.shrug = 0; P.blink = false;
      if (!walk) { P.sway = 0; P.headYaw = 0; }
      else { P.sway = (P.sway || 0) * 0.3; P.headYaw = 0; P.lean = 0.03; }   // a smooth walk: no roll, no nod (B1/15:102) [PROPOSED]
      for (const key of NUM) if (key !== 'bph' && (q[key] || key in q && !walk)) P[key] = q[key];
      if (walk) { P.twC = (P.twC || 0) * 0.4 + (q.twC || 0); P.twP = (P.twP || 0) * 0.5; P.headPitch = q.headPitch || 0; }
      // (the Commander's review, 22 Dec) short steps under the robe: the boots never come out behind its hem
      if (walk) for (const k of ['legL', 'legR']) if (P[k]) P[k] = Object.assign({}, P[k], { a: (P[k].a || 0) * 0.5, k: (P[k].k || 0) * 0.6 });
      for (const key of ['legL', 'legR']) if (q[key] && !walk) P[key] = Object.assign({ b: 0.07 }, q[key]);
      if (q.armL) P.armL = { to: q.armL.to, pole: q.armL.pole, len: LEN_L };
      P.wpn = q.rest > 0 ? Object.assign({}, q.wpn, { pole: E.N3(ELBOW.map((v, i) => v + (POLE_R0[i] - v) * q.rest)) }) : q.wpn;
      return P;
    };
  }
  // the death: 3.6 s (the owner, 22 Dec: "the death should be 3.6"), as the Legionnaire's; he drops where he stands, so
  // the fold is quick (a fifth of it) and the rest is him settling, slumped, then over and lying (dieAt)
  const F = E.register({ key: 'proctor', sprite: 'proctor', id: ID, MOVES, REST, NUM, poseFn, choose, DIE: 3.6, dieAt: [0.2, 0.55],
    LT: { title: 'The fallen Proctor', lead: 'You search the body. The oilcloth is cold and wet, and the mesh hides nothing now.', empty: 'He carries nothing you can use.', take: 'Take', all: 'Take all', leave: 'Leave', label: 'A fallen Catalogue Proctor (search)' },
    // the blows that can follow each wind-up (js/moves203.js paints their first frames ahead while he winds up)
    follows: (mv) => (mv === 'windShoulder' ? ['strikeShoulder', 'strikePressS'] : mv === 'windSweep' ? ['strikeSweep', 'strikeCarry', 'strikePressW'] : mv === 'windNeck' ? ['strikeNeck', 'strikeNeckMiss'] : null),
    keepLast: true, dropModel: true,
    onDeath(g) { if (reading && G.flags && G.flags.wg_sable_read) g.m203pre = { mv: 'stop', dur: 1.5 }; } });

  // ---------------------------------------------------------------- what a Proctor is doing
  const reduced = E.reduced;
  let aheadT = -1;
  function choose(e, dt) {
    // his model is queued on arrival (js/paintfolk76.js enqueue) and built here a frame ahead once it heads the queue, so
    // the first frame he is drawn in does not build it (about 0.1 s here)
    try { if (PAINTFOLK.queue && PAINTFOLK.queue[0] === ID && ANIM.T !== aheadT) { aheadT = ANIM.T; PAINTFOLK.ahead(); } } catch (err) { /* built when first painted */ }
    const d = e.def || {}, M = e._m || (e._m = { mv: 'idle', t: 0, blows: 0, var: 'Shoulder', hurt0: 0, ph: 0 });
    M.t += dt;
    // which blow is next: counted with his own steps (e._p214n, below), or on a co-op guest as the host says (e._p214sw)
    const PR = typeof PRESS219 !== 'undefined' && PRESS219 ? PRESS219 : null, has = !!e.p219d, upNext = () => FORCE.v || (has ? 'Neck' : null) || (e._p214sw != null ? (e._p214sw ? 'Sweep' : 'Shoulder') : ORDER[(e._p214n == null ? M.blows : Math.max(0, e._p214n - (fell ? 1 : 0))) % ORDER.length]);
    const windOf = (v) => (v === 'PressW' || v === 'Carry' ? 'Sweep' : v === 'PressS' ? 'Shoulder' : v === 'NeckMiss' ? 'Neck' : v);   // the wind-up a blow begins from
    // a blow fell: the new fight's wind-up ended (it landed, or swung at air), or the game's cooldown wound up again
    // (rising edges, so a slow frame cannot miss one; on a co-op guest's copy the host's blow arrives as _atk)
    const atk = e._atk || 0, fell = (M.s200 === 'wind' && e.s200 !== 'wind' && !(e.stun > 0)) || (atk > (M.atk0 || 0) + 0.05) || (M.cool0 != null && (e.cool || 0) > M.cool0 + 0.5 && e.s200 !== 'wind' && M.s200 !== 'wind');
    // (Phase 219) one blow can say so on two or three frames running; but a new one, well after the last began, is shown even
    // if the last one's picture has not run out (a slow page: a co-op guest lost a blow so)
    if (fell && (!(M.strikeT > 0) || M.t > 0.6)) {
      let v = M.next || upNext();
      if (v === 'Neck' && !e._p214did) v = ORDER[M.blows % ORDER.length];   // (drawn by this very blow, or put away since)
      // what the blow did (Phase 217: told by his own step, or by the host in co-op): it locked a glass arm, and the press
      // is what follows; or it took nothing, and a sweep carries him a stride on; or it struck (or was turned aside)
      if (e._p19pb != null && e._p214sw != null && !FORCE.v) v = e._p214sw ? 'Sweep' : 'Shoulder';
      const did = e._p214did; e._p214did = null;
      if (did === 'hold') v = 'Neck'; else if (did === 'neck') v = 'NeckMiss';
      else if (did === 'press' && !/^Press/.test(FORCE.v || '')) v = v === 'Sweep' ? 'PressW' : 'PressS';
      else if (did === 'hit' && v === 'Neck') v = 'DrawS';   // (someone else has them already: his rod again, the press kept)
      else if (did === 'hit' && has && !FORCE.v && (v === 'Sweep' || v === 'Shoulder')) v = v === 'Sweep' ? 'DrawW' : 'DrawS';
      else if (did === 'miss' && v === 'Sweep' && !FORCE.v) v = 'Carry';
      M.var = v; M.next = null; M.blows++; M.dur = DUR[v]; M.strikeT = e.stun > 0 && did == null ? 0 : M.dur; M.mv = 'strike' + v; M.t = 0;   // (a wind-up broken before it fell: no blow to show after the stagger)
    }
    if (M.next === 'Neck' && !has) M.next = null;   // (Phase 219: put away before it fell)
    M.s200 = e.s200; M.cool0 = e.cool || 0; M.atk0 = atk;
    if (M.strikeT > 0) M.strikeT -= dt;
    // hit: a flinch away from the blow, or (a heavy one) down on one knee and up; never a sound of his own
    if ((e._hurt || 0) > (M.hurt0 || 0) + 0.05) {
      const lost = (M.hp0 != null ? M.hp0 : e.hp) - e.hp;
      if (lost >= HEAVY && !(M.strikeT > 0)) { M.flinch = 'kneel'; M.flinchT = 1.0; }
      else { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = Math.sin(rel); M.flinch = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; M.flinchT = 0.32; }
      M.flinchDur = M.flinchT; M.mv = M.flinch; M.t = 0;
    }
    M.hurt0 = e._hurt || 0; M.hp0 = e.hp;
    if (M.flinchT > 0) M.flinchT -= dt;
    let mv, prog = null; const held = !!(PR && PR.holding(e));
    if (held) { if (!(M.strikeT > 0 && M.var === 'Neck')) M.strikeT = 0; M.flinchT = 0; M.next = null; }
    if (e.stun > 0) mv = has ? 'staggerP' : 'stagger';
    else if (M.strikeT > 0) { mv = 'strike' + M.var; prog = 1 - M.strikeT / M.dur; }
    else if (held) mv = 'holdNeck';
    else if (M.flinchT > 0) { mv = M.flinch + (has ? 'P' : ''); prog = 1 - M.flinchT / M.flinchDur; }
    else if (e._p19wind && !(e._strike > 0)) { if (!M.next) M.next = upNext(); mv = 'wind' + windOf(M.next); prog = clamp(M.mv === mv ? M.t / 0.45 : 0, 0, 1); }   // a co-op guest: the host says he is winding up
    else if (e.state === 'chase' && (e.s200 === 'wind' || (d.reach && e.cool != null && e.cool < 0.38 && Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) < d.reach + 0.35 && !(typeof STRIKE200 !== 'undefined' && STRIKE200.S.on)))) {
      if (!M.next) M.next = upNext();
      const Wd = typeof STRIKE200 !== 'undefined' ? STRIKE200.windOf(e) : 0.38;
      mv = 'wind' + windOf(M.next); prog = clamp(1 - (e.cool || 0) / Math.max(0.05, Wd), 0, 1);
    } else if ((e._spd || 0) > 0.25) { mv = has ? 'walkP' : 'walk'; M.ph = (M.ph || 0) + (e._spd || 0) * dt / 1.15; prog = M.ph % 1; }   // a stride cycle every 1.15 cells, as the painted walk
    else if (has) mv = 'readyP';
    else if (e.state === 'chase') mv = M.mv === 'alert' && M.t < 0.4 ? 'alert' : M.mv === 'idle' ? 'alert' : 'ready';   // (only from standing still: after a walk the rod is already down at his side)
    else mv = 'idle';
    if (mv !== M.mv) { M.mv = mv; M.t = 0; }
    const m = MOVES[mv];
    if (!m) return null;
    if (prog == null) {
      const period = mv === 'stagger' || mv === 'staggerP' ? 1.4 : mv === 'holdNeck' ? 2 : mv === 'alert' ? 0.4 : 1;
      prog = m.loop ? (M.t / period) % 1 : clamp(M.t / period, 0, 1);
      if (reduced() && (mv === 'idle' || mv === 'ready' || mv === 'stagger' || mv === 'staggerP' || mv === 'holdNeck')) prog = 0;
    }
    const i = m.loop ? Math.floor(prog * m.n) % m.n : Math.round(prog * (m.n - 1));
    return { mv, i };
  }

  // ---------------------------------------------------------------- the name (js/grove.js: Sable reads a proctor his own name)
  // The game ends him there and then (killEnemy); his pictures first stand him still a second and a half, his head
  // turning toward the voice, before he drops. Only the reading itself is marked: wgTick sets wg_sable_read just before.
  let reading = false;
  // ---------------------------------------------------------------- what his blow did
  // A proctor's blow is dealt inside his own step (js/game.js enemyUpdate, wound up by js/strike200.js), by one call to
  // damagePlayer, whoever it lands on: you, or in co-op the partner (js/partner19.js stands the partner in your place for
  // that step). So the step is watched: the call means the blow landed; the one it lands on having a glass arm means
  // his press locks it (js/game.js, the same test); the blow falling with no call means it took nothing. Reads only; changes nothing. (Phase 217: this
  // replaces reading your health and the one shared lock, which said nothing of the partner.)
  let cur = null;
  const pressProof = () => { try { return typeof GEAR201 !== 'undefined' && !!GEAR201.wornG().pressProof; } catch (e) { return false; } };
  try {
    if (typeof enemyUpdate === 'function') { const _eu = enemyUpdate; enemyUpdate = function (e) {
      if (!e || e.sprite !== 'proctor' || e.kind !== 'enemy' || e.dead) return _eu.apply(this, arguments);
      const was = cur, wind = e.s200 === 'wind', cool = e.cool || 0, neck = !!e.p219d, PR = typeof PRESS219 !== 'undefined' && PRESS219 ? PRESS219 : null, had = !!(PR && PR.holding(e)); cur = { e, hit: false, lock: false, guest: false };
      try { return _eu.apply(this, arguments); } finally {
        const c = cur; cur = was;
        // (Phase 219) the press at the neck: it took hold, or it closed on nothing; and while he holds there is no blow
        if (had) return; const miss = e.p219miss; e.p219miss = false;
        if (neck && (miss || (PR && PR.holding(e)))) { e._p214did = miss ? 'neck' : 'hold'; e._p214tell = 'neck'; return; }
        const fell = c.hit || (wind && e.s200 !== 'wind' && !(e.stun > 0) && !e.dead) || (!wind && e.s200 !== 'wind' && !(e.s200miss > 0) && (e.cool || 0) > cool + 0.5);
        // (a glove that lets the press off, js/gear201.js: then it was only a blow)
        // (the review) a new wind-up: what the last blow did is no longer told, so one broken before it falls says nothing
        if (e.s200 === 'wind' && !wind) e._p214tell = null;
        if (fell) { e._p214n = (e._p214n || 0) + 1; e._p214did = c.hit ? (c.lock && (c.guest || (G.glassLock > 0 && !pressProof())) ? 'press' : 'hit') : 'miss'; e._p214tell = e._p214did; }
      }
    }; }
    if (typeof damagePlayer === 'function') { const _dp = damagePlayer; damagePlayer = function () {
      if (cur) { cur.hit = true; cur.lock = !!(cur.e.def && cur.e.def.press && G.player && G.player.glassed); try { cur.guest = typeof PARTNER19 !== 'undefined' && !!PARTNER19.S && !!PARTNER19.S.active && G.player === PARTNER19.S.pp; } catch (e) { /* alone */ } }
      return _dp.apply(this, arguments);
    }; }
  } catch (e) { warnOnce('blow', e); }
  // co-op: what the host tells the guest of his blow, with the pose it already sends (js/sync19.js): 1024 the press, 2048
  // it took nothing, 4096 it is the sweep (said while he winds up too, so the guest sees the wind-up the host sees)
  function wire(e, striking, winding) {
    if (!e || e.sprite !== 'proctor' || !(striking || winding)) return 0;
    const n = e._p214n || 0, k = striking && e._p214tell ? Math.max(0, n - 1) : n;   // (no word of what it did: the wind-up was broken, and the blow is still to come)
    return (striking && e._p214tell === 'press' ? 1024 : 0) | (striking && e._p214tell === 'miss' ? 2048 : 0) | (striking && e._p214tell === 'neck' ? 8192 : ORDER[k % ORDER.length] === 'Sweep' ? 4096 : 0);
  }
  try {
    if (typeof wgTick === 'function') { const _wg = wgTick; wgTick = function () { reading = !!(G.flags && !G.flags.wg_sable_read); try { return _wg.apply(this, arguments); } finally { reading = false; } }; }
  } catch (e) { warnOnce('name', e); }

  return { MOVES, F, ID, hangPress, wire, asPainted: () => AS_PAINTED, RIG, ORDER, DUR, HEAVY, poseFn, choose, LEN_R, LEN_L, force: (v) => { FORCE.v = v || null; }, getFrame: (m, i, o, f) => E.getFrame(F, m, i, o, f) };
})();
if (typeof window !== 'undefined') window.MOVES214 = MOVES214;
