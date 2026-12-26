// ============================================================
//  men221 — Phase 221: the Office's men, as sheets for js/moves221.js. Painting pixels: x to the right, y down.
//
//  From the owner's approved list (story/Game Layer/Phase 220 - The foes ... (for ruling).md, 1 to 8). Every pose and timing
//  is [PROPOSED]; what the books give is named beside it. What each man does, and what it does to you, is js/office221.js.
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221) (() => {
  const { make, limbs } = MOVES221;   // (robe and ghosts below are lent to js/figs222.js)
  const E = MOVES203.engine, D = E.N3;
  const robe = (J, o) => {   // a long robe's parts: hood, body, skirt, sleeves, boots
    const cap = o.cap || 17, sl = o.sleeve || 6.5, fl = o.fore || sl;
    return [
      ['head', 'head', o.head, { ymax: o.headMax, cap: 11, back: 'hair', pri: o.headPri || 1 }],
      ['torso', 'torso', [[o.cx, J.neck[1] - 2, o.cx, J.root[1] - 14, o.bodyR || 15]], { cap, back: 'edge' }],
      ['skirt', 'pelvis', [[o.cx, J.root[1] - 6, o.cx, o.hem - 8, o.skirtR || 24]], { ymin: J.root[1] - 16, ymax: o.hemMax, cap: cap + 1, back: 'mirror' }],
      ['armUR', 'armUR', [[...J.shR, ...J.elbowR, sl + 0.5]], limbs({ cap: 6 })], ['armFR', 'armFR', o.foreR || [[...J.elbowR, ...J.handR, fl]], limbs({ cap: 5 })],
      ['armUL', 'armUL', [[...J.shL, ...J.elbowL, sl + 0.5]], limbs({ cap: 6 })], ['armFL', 'armFL', o.foreL || [[...J.elbowL, ...J.handL, fl]], limbs({ cap: 5 })],
      ['shinR', 'shinR', [[J.kneeR[0], J.kneeR[1], J.ankleR[0], J.ankleR[1] + 4, 7]], limbs({ ymin: o.hem, cap: 6 })], ['shinL', 'shinL', [[J.kneeL[0], J.kneeL[1], J.ankleL[0], J.ankleL[1] + 4, 7]], limbs({ ymin: o.hem, cap: 6 })],
    ].concat(o.more || []);
  };
  const ghosts = (J, hem) => [['thighR', ...J.hipR, ...J.kneeR, 8.5], ['thighL', ...J.hipL, ...J.kneeL, 8.5], ['shinR', ...J.kneeR, J.ankleR[0], hem - 2, 8], ['shinL', ...J.kneeL, J.ankleL[0], hem - 2, 8]];

  MOVES221.robe = robe; MOVES221.ghosts = ghosts;

  // ---------------------------------------------------------------- 4 and 5: the Cutter-Man and Bosun Teller (turned about: the cudgel is in his right hand, the rope and hook in his left)
  {
    const J = { root: [43, 84], neck: [43, 40], shR: [24, 41], shL: [61, 41], elbowR: [17, 58], elbowL: [69, 60], handR: [14, 74], handL: [62, 71], hipR: [36, 90], hipL: [50, 90], kneeR: [31, 120], kneeL: [54, 120], ankleR: [26, 151], ankleL: [60, 151] };
    make({ key: 'marine', sprite: 'marine', mirror: true, w: 75, cx: 43, J, grip: [14, 74, 5.5, 28],
      parts: robe(J, { cx: 43, head: [[43, 10, 43, 32, 13]], headMax: 45, hem: 147, hemMax: 148, foreR: [[17, 56, 14, 76, 6.5], [18, 70, 17, 86, 5]], foreL: [[69, 58, 64, 72, 6.5], [70, 66, 70, 82, 5]] }), ghosts: ghosts(J, 147),
      over: [['weapon', [[4.8, 25, 4.4, 30, 4.6], [6, 32, 13, 66, 3.4], [16.5, 80, 20, 92, 2.4]]], ['hang', [[59, 74, 59, 92, 8.6], [63.5, 66, 63, 74, 4], [61, 92, 61, 108, 4.6], [61, 108, 61, 142, 3.2], [71.5, 125, 70.5, 135, 3], [70.5, 135, 66, 141, 3], [51.8, 125, 52.6, 134, 3], [52.6, 134, 57, 140, 3.2], [55, 131, 67, 131, 2.6], [56, 138, 67, 138, 3.4]]]],
      rig: { hang: true }, hem: { y0: 94, w0: 15.5, y1: 155, w1: 28.5, boxes: [[50, 84, 75, 148]] }, grips: [['weapon', 13.2, 67, 16.6, 81, 2.8, 6], ['hang', 61, 66, 60.6, 76, 4, 5]],
      guard: (F) => ({ wpn: F.HOLD(F.R(4, 14, 4), [-0.28, 0.45, 0.85], 0), armL: F.LEFT(F.L(-2, 9, 2)), twC: 0.18 }),
      walk: (F) => ({ wpn: F.HOLD(F.R(2, 10, 1), [-0.2, 0.3, 0.93], 0), armL: F.LEFT(F.L(-1, 8, 1)) }),
      moves(F) {
        const { S, G, HOLD, LEFT } = F, arm = (dx, f, u, p) => LEFT(F.L(dx, f, u), p), low = HOLD(F.R(3, 9, -2), [-0.3, 0.3, 0.9], 0);
        // he whirls the hook at the end of its rope beside his shoulder: the coil in the hand, the hook going round
        const whirl = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * Math.PI * 2; whirl.push([i / 12, S({ wpn: low, armL: arm(-3 + 2 * Math.sin(a), 8 + 5 * Math.cos(a), 34 + 2 * Math.cos(a), [0.9, -0.2, -0.3]), hf: 1.5 * Math.cos(a), hl: 1.5 * Math.sin(a), twC: -0.25 + 0.12 * Math.sin(a), lean: -0.03, headPitch: 0.02, legL: { a: 0.2, k: 0.2, f: 0 }, legR: { a: -0.22, k: 0.14, f: 0 } })]); }
        const THR = { wpn: low, armL: arm(-12, 27, 28, [0.8, 0.1, -0.5]), hf: 1.45, twC: -0.75, lean: 0.24, fwd: 8, headPitch: 0.12, legL: { a: 0.6, k: 0.55, f: 0 }, legR: { a: -0.4, k: 0.12, f: -0.2 } };
        // "The first one hit the deck in a crouch, perfectly balanced." (Book One, l.5564)
        const CROUCH = { wpn: HOLD(F.R(-2, 12, 4), [-0.5, 0.4, 0.75], 0), armL: arm(6, 10, 2), lean: 0.34, headPitch: -0.1, sink: 30, legL: { a: 0.8, k: 1.3, f: 0 }, legR: { a: 0.4, k: 1.3, f: 0 } };
        const HA = { wpn: HOLD([-8, 26, 100], [0.3, 0.25, 0.92], 26, null), armL: arm(-14, 28, 12), hf: 1.2, twC: 0.35, lean: 0.12, fwd: 4, headPitch: 0.12, legL: { a: 0.45, k: 0.5, f: 0 }, legR: { a: -0.35, k: 0.2, f: 0 } };
        const HB = Object.assign({}, HA, { armL: arm(-4, 12, 6), hf: 0.7, twC: -0.35, lean: -0.16, fwd: -2, legL: { a: 0.5, k: 0.35, f: -0.1 }, legR: { a: -0.25, k: 0.45, f: 0 } });
        // the short blow when you arrive: up past his ear and down, the way an axe is swung (the clip is a man felling a tree)
        const cut = F.clip('chop', { from: 0, to: 0.31, lean: 1.4, turn: 0.35, legs: 0.6, left: false, slide: 26, wpn: (u, M, d) => HOLD(M, u < 0.35 ? [-0.25, -0.6 + u * 2, 0.8] : [0.25 * u, 0.9, 0.75 - u * 1.35], 26) });
        const rap = (i) => { const s = i === 2 ? 1 : 0; return F.chain([[0.5, { keys: [[0, G({})], [1, S({ wpn: HOLD(F.R(2, 4, 26), [-0.3 + s * 0.6, -0.35, 0.88], 0), armL: arm(-6, 14, 12 + 3 * i, [0.9, -0.2, -0.4]), twC: 0.35, lean: -0.02, headPitch: 0.1, legL: { a: 0.2, k: 0.15, f: 0 }, legR: { a: -0.2, k: 0.1, f: 0 } })]] }], [0.22, { keys: [[0, G({})], [1, S({ wpn: HOLD(F.R(14 - 8 * s, 20, 10), [0.25 - s * 0.6, 0.93, 0.05], 0), armL: arm(-6, 14, 12 + 3 * i, [0.9, -0.2, -0.4]), twC: -0.3, lean: 0.14, fwd: 4, headPitch: 0.16, legL: { a: 0.4, k: 0.35, f: 0 }, legR: { a: -0.3, k: 0.1, f: -0.1 } })]] }], [0.28, { keys: [[0, G({})], [1, G({ armL: arm(-6, 14, 13 + 3 * i, [0.9, -0.2, -0.4]) })]] }]], 12); };
        const FOUR_UP = { wpn: HOLD(F.R(4, -6, 32), [-0.2, -0.75, 0.62], 0), armL: arm(-10, 18, 20, [0.9, -0.2, -0.4]), twC: 0.7, turn: -0.3, lean: -0.16, headPitch: 0.02, legL: { a: 0.35, k: 0.2, f: 0 }, legR: { a: -0.35, k: 0.3, f: 0 } };
        const FOUR_HIT = { wpn: HOLD(F.R(18, 25, -2), [0.35, 0.72, -0.6], 0), armL: arm(4, -2, 4), twC: -0.75, turn: 0.35, lean: 0.36, fwd: 10, headPitch: 0.25, legL: { a: 0.7, k: 0.75, f: 0 }, legR: { a: -0.5, k: 0.12, f: -0.25 } };
        return {
          drop: F.pose(9, [[0, S(Object.assign({}, CROUCH, { sink: 8 }))], [0.25, S(CROUCH)], [0.6, S(CROUCH)], [1, G({})]]),
          whirl: { n: 24, lin: true, keys: whirl }, throwHook: F.pose(9, [[0, whirl[12][1]], [0.3, S(THR)], [1, S(HA)]]),
          haul: F.pose(12, [[0, S(HA)], [0.5, S(HB)], [1, S(HA)]], { loop: true, period: 0.9 }),
          chop: F.chain([[0.62, { keys: [[0, G({})], [0.7, cut.keys[0][1]], [1, cut.keys[0][1]]] }], [0.38, cut]], 16),
          chopBack: F.pose(8, [[0, cut.keys[cut.keys.length - 1][1]], [1, G({})]]),
          lost: F.pose(10, [[0, S(HB)], [0.2, G({ lean: -0.26, sway: 5, twC: 0.4, headPitch: -0.2, legL: { a: 0.4, k: 0.4, f: 0 }, legR: { a: -0.5, k: 0.5, f: 0 } })], [0.6, G({ lean: -0.1, headPitch: 0.35 })], [1, G({})]]),
          rap1: rap(1), rap2: rap(2), rap3: rap(3),
          fourUp: F.pose(12, [[0, G({})], [0.6, S(FOUR_UP)], [1, S(Object.assign({}, FOUR_UP, { twC: 0.8, lean: -0.2 }))]]),
          fourHit: F.pose(12, [[0, S(FOUR_UP)], [0.18, S(Object.assign({}, FOUR_HIT, { wpn: HOLD(F.R(10, 22, 24), [0.1, 0.9, 0.4], 0), twC: 0, lean: 0.1 }))], [0.4, S(FOUR_HIT)], [0.65, S(FOUR_HIT)], [1, G({})]], { cut: [0, 0.4] }),
          // "He stops, lips moving, and has to start again": he looks at his own fingers
          recount: F.pose(10, [[0, G({ lean: -0.1 })], [0.25, G({ armL: arm(-18, 22, 28, [0.9, -0.2, -0.5]), headPitch: 0.5, headYaw: 0.25, twC: 0 })], [0.8, G({ armL: arm(-18, 22, 25, [0.9, -0.2, -0.5]), headPitch: 0.55, headYaw: 0.25, twC: 0 })], [1, G({})]]),
        };
      },
      LT: { title: 'The fallen man', lead: 'You search the body. The oilcloth is wet through.', label: 'A fallen man of the Office cutter (search)' } });
  }

  // ---------------------------------------------------------------- 6: the Office Outrider
  {
    const J = { root: [35, 76], neck: [35, 26], shR: [15, 32], shL: [54, 32], elbowR: [7, 50], elbowL: [61, 54], handR: [29, 46], handL: [54, 51], hipR: [28, 82], hipL: [43, 82], kneeR: [22, 112], kneeL: [48, 112], ankleR: [16, 150], ankleL: [54, 150] };
    make({ key: 'outrider', sprite: 'outrider', w: 77, cx: 35, J, grip: [29, 46, 70, 51], step: 0.8, stride: 0.26,
      parts: robe(J, { cx: 35, head: [[35, 2, 35, 18, 12], [22, 9, 48, 9, 4]], headMax: 25, hem: 131, hemMax: 134, bodyR: 15, foreR: [[7, 52, 28, 47, 6]], foreL: [[62, 54, 52, 60, 6]] }), ghosts: ghosts(J, 131),
      over: [['weapon', [[19, 38, 34, 41, 3.4], [34, 41, 48, 45, 4.4], [48, 46, 62, 51, 5.2], [60, 51, 76, 49.5, 4]]]],
      guard: (F) => Object.assign({ twC: 0.15 }, F.TWO([-9, 15, F.R0[2] - 1], [0.8, 0.58, 0.05], 0, 13)),
      moves(F) {
        const { S, G, HOLD, TWO } = F, z = F.R0[2];
        const AIM = { ...TWO([-9, 14, z + 17], [0.02, 1, 0.02], 0, 19, [0.5, 0.2, -0.84], [-0.8, 0.1, -0.5]), twC: 0.5, lean: 0.08, headPitch: 0.12, headYaw: -0.3, sink: 30, legL: { a: 0.95, k: 1.4, f: 0 }, legR: { a: 0.05, k: 1.45, f: -0.3 } };
        const KICK = Object.assign({}, AIM, { ...TWO([-9, 8, z + 19], [0.02, 0.98, 0.18], 0, 19, [0.5, 0.2, -0.84], [-0.8, 0.1, -0.5]), lean: -0.03 });
        // foot in the stirrup: the bow's nose on the ground, both hands to the string, his back straightening as it comes
        const DOWN = { ...TWO([-4, 16, z - 6], [0.08, 0.16, -1], 0, 5), twC: 0, lean: 0.5, headPitch: 0.35, legL: { a: 0.35, k: 0.3, f: 0 }, legR: { a: -0.1, k: 0.1, f: 0 } };
        const DRAW = Object.assign({}, DOWN, { ...TWO([-4, 14, z + 12], [0.08, 0.12, -1], 0, 5), lean: 0.12, headPitch: 0.5 });
        const BOLT = Object.assign({}, DOWN, { wpn: HOLD([-8, 15, z + 2], [0.75, 0.62, 0.05], 0), armL: F.LEFT([16, 14, z - 10]), lean: 0.12, headPitch: 0.5 });
        const SHB = { ...TWO([-12, 8, z + 4], [0.9, 0.2, 0.35], 0, 18), twC: 0.5, lean: -0.08, headPitch: 0.1, legL: { a: 0.25, k: 0.25, f: 0 }, legR: { a: -0.3, k: 0.3, f: 0 } };
        const SHV = { ...TWO([-9, 25, z + 6], [0.96, 0.25, 0.1], 0, 18), twC: -0.1, lean: 0.3, fwd: 9, headPitch: 0.15, legL: { a: 0.65, k: 0.6, f: 0 }, legR: { a: -0.45, k: 0.12, f: -0.2 } };
        return {
          aim: F.pose(12, [[0, G({})], [0.45, S(AIM)], [1, S(AIM)]]), shoot: F.pose(8, [[0, S(AIM)], [0.15, S(KICK)], [1, G({})]]),
          load: F.pose(26, [[0, G({})], [0.13, S(DOWN)], [0.24, S(DOWN)], [0.52, S(DRAW)], [0.62, S(DRAW)], [0.72, S(BOLT)], [0.88, S(Object.assign({}, BOLT, { armL: F.LEFT([8, 18, z + 2]) }))], [1, G({})]]),
          shoveUp: F.pose(7, [[0, G({})], [1, S(SHB)]]), shove: F.pose(9, [[0, S(SHB)], [0.3, S(SHV)], [0.55, S(SHV)], [1, G({})]]),
        };
      },
      LT: { title: 'The fallen Outrider', lead: 'You search the body. There is one bolt left in the case, and the string is still drawn.', label: 'A fallen Office Outrider (search)' } });
  }

  // ---------------------------------------------------------------- 7: the Office Hushwarden (turned about)
  {
    const J = { root: [40, 88], neck: [40, 42], shR: [22, 44], shL: [58, 44], elbowR: [8, 60], elbowL: [68, 66], handR: [13, 68], handL: [58, 82], hipR: [33, 94], hipL: [47, 94], kneeR: [28, 124], kneeL: [51, 124], ankleR: [23, 155], ankleL: [56, 155] };
    make({ key: 'hushwarden', sprite: 'hushwarden', mirror: true, w: 74, h: 165, cx: 40, J, grip: [13, 68, 11, 15], hem: { y0: 88, w0: 20, y1: 146, w1: 32, boxes: [[0, 104, 26, 151]] }, grips: [['weapon', 12.4, 61, 14, 76, 2.6, 6]],
      parts: robe(J, { cx: 40, head: [[40, 12, 40, 34, 13]], headMax: 44, hem: 150, hemMax: 151, foreR: [[9, 60, 13, 70, 6.5], [9, 66, 10, 84, 5.4]], foreL: [[68, 64, 60, 82, 7], [68, 76, 65, 94, 5]] }), ghosts: ghosts(J, 150),
      over: [['weapon', [[10.6, 2, 10.6, 8, 6], [10.5, 10, 10.5, 20, 9], [10.5, 23, 10.5, 24, 11], [10.6, 26, 12.4, 62, 3.4], [14, 74, 19.6, 156, 2.4]]]],
      guard: (F) => ({ wpn: F.HOLD(F.R(4, 13, 0), [-0.04, 0.1, 0.99], 0), armL: F.LEFT(F.L(-4, 10, 4)) }),
      walk: (F) => ({ wpn: F.HOLD(F.R(3, 11, 0), [-0.04, 0.06, 0.99], 0), armL: F.LEFT(F.L(-2, 6, 2)) }),
      moves(F) {
        const { S, G, HOLD, TWO } = F, H = (M, d, s, g) => TWO(M, d, s == null ? 26 : s, g || 15);
        const HALF = { ...H([-10, 20, 108], [0, 0.12, 1]), twC: 0, lean: 0, headPitch: -0.05, legL: { a: 0.2, k: 0.2, f: 0 }, legR: { a: -0.2, k: 0.15, f: 0 } };
        const UP = { ...H([-7, 13, 136], [0.02, -0.2, 0.98]), twC: 0, lean: -0.14, headPitch: -0.3, legL: { a: 0.3, k: 0.12, f: 0 }, legR: { a: -0.3, k: 0.1, f: -0.1 } };
        const UP2 = Object.assign({}, UP, { sway: 1.5, ...H([-7, 12, 137], [0.05, -0.28, 0.96]) });
        const LAND = { ...H([-6, 28, 84], [0.02, 0.62, -0.78]), twC: 0, lean: 0.52, fwd: 8, headPitch: 0.35, sink: 14, legL: { a: 0.7, k: 0.9, f: 0 }, legR: { a: -0.35, k: 0.5, f: -0.2 } };
        return {
          lift: F.pose(18, [[0, G({})], [0.35, S(HALF)], [0.7, S(UP)], [0.85, S(UP2)], [1, S(UP)]]),
          fall: F.pose(12, [[0, S(UP)], [0.16, S(Object.assign({}, LAND, { ...H([-6, 28, 112], [0.02, 0.85, 0.5]), lean: 0.15, fwd: 4, sink: 4 }))], [0.3, S(LAND)], [1, S(LAND)]], { cut: [0, 0.3] }),
          rise: F.pose(12, [[0, S(LAND)], [0.35, S(LAND)], [0.7, S(HALF)], [1, G({})]]),
          // struck while the bell is up: it goes over behind him and takes him with it
          spill: F.pose(14, [[0, S(UP)], [0.22, S({ ...H([-8, 4, 134], [0.05, -0.85, 0.35]), lean: -0.32, fwd: -5, headPitch: -0.5, legL: { a: 0.6, k: 0.5, f: 0 }, legR: { a: -0.4, k: 0.6, f: 0 } })], [0.45, S(Object.assign({}, F.KNEEL, { wpn: HOLD(F.R(-3, 6, 4), [-0.75, -0.55, -0.35], 24), headPitch: 0.4 }))], [0.75, S(Object.assign({}, F.KNEEL, { wpn: HOLD(F.R(-3, 8, 4), [-0.75, -0.45, -0.3], 24) }))], [1, G({})]]),
        };
      },
      LT: { title: 'The fallen Hushwarden', lead: 'You search the body. The felt on the bell is grey and thick, and your own hands make no sound on it.', label: 'A fallen Office Hushwarden (search)' } });
  }

  // ---------------------------------------------------------------- 8: Outrider-Captain Hal Brennick
  {
    const J = { root: [39, 82], neck: [39, 28], shR: [22, 34], shL: [57, 34], elbowR: [12, 58], elbowL: [72, 47], handR: [8, 84], handL: [69, 27], hipR: [31, 88], hipL: [47, 88], kneeR: [27, 118], kneeL: [51, 118], ankleR: [23, 154], ankleL: [56, 154] };
    make({ key: 'captain', sprite: 'captain', w: 79, h: 165, cx: 39, hair: 8, J, hem: { y0: 74, w0: 20, y1: 149, w1: 32, boxes: [[0, 108, 36, 144]] }, grip: [10, 90, 34, 150], step: 0.8, stride: 0.26,
      parts: robe(J, { cx: 39, head: [[38, 5, 38, 16, 10]], headMax: 24, hem: 143, hemMax: 144, bodyR: 16, sleeve: 7, foreR: [[12, 58, 8, 88, 6.5]], foreL: [[73, 46, 71, 26, 6]] }), ghosts: ghosts(J, 143),
      over: [['weapon', [[11, 92, 13.5, 98, 2.4], [13.5, 98, 17.6, 110, 2.6], [17.6, 110, 26, 131, 3.4], [26, 131, 31, 143, 2.8], [31, 143, 34, 150, 2.2]]], ['hang', [[68, 33, 68, 40, 5], [67.5, 43, 67.5, 58, 7], [67.5, 60, 67.5, 63, 5]]]],
      rig: { hang: true, emit: (r, g, b) => r > 205 && g > 160 && b < 170 },
      // side-on, the point at you, the lantern held back out of the way (low behind him, the list said: his upper arm is under the
      // cape in the painting, so it cannot come down) [PROPOSED: a fencer's guard; the books' nearest is the Justiciar, "very good, and very fast", Book Three, Part Two l.229]
      guard: (F) => ({ wpn: F.HOLD([-13, 24, 88], [0.22, 0.86, 0.46], 0), armL: F.LEFT(F.L(1, -9, -9), [0.9, -0.3, -0.3]), twC: -0.55, turn: 0.35, lean: 0.03, headPitch: 0.06, headYaw: 0.2, legL: { a: -0.25, k: 0.15, f: 0 }, legR: { a: 0.32, k: 0.3, f: 0 } }),
      walk: (F) => ({ wpn: F.HOLD([-16, 18, 84], [0.15, 0.7, 0.68], 0), armL: F.LEFT(F.L(-6, 12, -6), [0.9, -0.3, -0.3]), twC: -0.15 }),
      moves(F) {
        const { S, G, HOLD, LEFT } = F, LB = LEFT(F.L(1, -10, -8), [0.9, -0.3, -0.3]), g = F.READY;
        // the turn of the wrist that puts your blade aside, and the quick cut back
        const ASIDE = Object.assign({}, g, { wpn: HOLD([-8, 26, 96], [0.72, 0.35, 0.6], 0), twC: -0.35, headPitch: 0.04 }), BACK = Object.assign({}, g, { wpn: HOLD([-20, 14, 108], [-0.45, 0.1, 0.89], 0), twC: -0.05, turn: 0.15 });
        const CUT = { wpn: HOLD([4, 34, 92], [0.6, 0.78, -0.1], 0), armL: LB, twC: -0.8, turn: 0.45, lean: 0.24, fwd: 11, headPitch: 0.12, headYaw: 0.2, legL: { a: -0.55, k: 0.1, f: -0.25 }, legR: { a: 0.75, k: 0.65, f: 0 } };
        const PASS = Object.assign({}, CUT, { wpn: HOLD([16, 24, 84], [0.95, 0.2, -0.2], 0), twC: -1.0 });
        // out of patience: the guard comes open, the sabre goes up, and all of him behind it
        const HIGH = { wpn: HOLD([-16, -4, 126], [-0.35, -0.6, 0.72], 0), armL: LEFT(F.L(0, 12, 2), [0.9, -0.2, -0.3]), twC: 0.6, turn: -0.3, lean: -0.12, headPitch: 0, legL: { a: 0.3, k: 0.2, f: 0 }, legR: { a: -0.35, k: 0.25, f: 0 } };
        const DOWN = { wpn: HOLD([4, 32, 78], [0.45, 0.6, -0.66], 0), armL: LEFT(F.L(1, -8, -8), [0.9, -0.3, -0.3]), twC: -0.7, turn: 0.35, lean: 0.36, fwd: 12, headPitch: 0.22, legL: { a: 0.8, k: 0.8, f: 0 }, legR: { a: -0.5, k: 0.12, f: -0.25 } };
        const LIFT = (a) => S({ wpn: HOLD([-20, 6, 82], [0.1, 0.3, -0.95], 0), armL: LEFT(F.L(-4, 14, 8), [0.9, -0.2, -0.3]), hl: a, lean: -0.03, headPitch: -0.05, legL: { a: 0.08, k: 0.06, f: 0 }, legR: { a: -0.08, k: 0.06, f: 0 } });
        return {
          turnAside: F.pose(7, [[0, S(g)], [0.4, S(ASIDE)], [1, S(BACK)]]), answer: F.pose(9, [[0, S(BACK)], [0.35, S(CUT)], [0.6, S(PASS)], [1, G({})]], { cut: [0, 0.6] }),
          open: F.pose(12, [[0, S(g)], [0.5, S(Object.assign({}, HIGH, { lean: -0.05 }))], [1, S(HIGH)]]),
          press: F.pose(10, [[0, S(HIGH)], [0.25, S(Object.assign({}, DOWN, { wpn: HOLD([-6, 28, 112], [0.1, 0.9, 0.4], 0), twC: 0, lean: 0.12, fwd: 6 }))], [0.5, S(DOWN)], [1, S(DOWN)]], { cut: [0, 0.5] }),
          spent: F.pose(12, [[0, S(DOWN)], [0.45, S(Object.assign({}, DOWN, { lean: 0.42, headPitch: 0.4 }))], [1, G({})]]),
          signal: F.pose(16, [[0, G({})], [0.2, LIFT(0)], [0.4, LIFT(0.7)], [0.6, LIFT(-0.7)], [0.8, LIFT(0.5)], [1, G({})]]),
        };
      },
      LT: { title: 'The fallen Captain', lead: 'You search the body. The lantern is out. The sabre is a good one, and he looked after it.', label: 'Outrider-Captain Brennick (search)' } });
  }

  // ---------------------------------------------------------------- 3: Pressman Mallow
  {
    const J = { root: [39, 94], neck: [39, 54], shR: [19, 55], shL: [61, 55], elbowR: [6, 74], elbowL: [72, 76], handR: [12, 80], handL: [71, 101], hipR: [31, 100], hipL: [47, 100], kneeR: [27, 130], kneeL: [51, 130], ankleR: [22, 162], ankleL: [56, 162] };
    make({ key: 'pressman', sprite: 'pressman', w: 80, h: 170, cx: 39, J, grip: [12, 80, 4, 28], hem: { y0: 89, w0: 20.5, y1: 158, w1: 33.5, boxes: [[40, 88, 75, 128, 128, 156], [3, 104, 31, 156]] }, grips: [['weapon', 10.4, 71, 12.8, 88, 1.8, 6]],
      parts: robe(J, { cx: 39, head: [[38.5, 22, 38.5, 26, 5], [38.5, 30, 38.5, 36, 9.5], [38.5, 40, 38.5, 52, 13]], headMax: 59, headPri: 0.8, hem: 158, hemMax: 160, bodyR: 16, foreR: [[6, 74, 12, 82, 6.5], [6, 80, 8, 98, 5]], foreL: [[72, 76, 71, 104, 7.5]],
        more: [['frame', 'torso', [[20, 9, 20, 42, 7], [57, 9, 57, 42, 7], [18, 15, 60, 15, 4.5], [38.5, 1, 38.5, 12, 9], [30, 26, 47, 26, 4]], { ymax: 47, cap: 6, back: 'mirror', pri: 0.9, y: -13 }]] }), ghosts: ghosts(J, 158),
      over: [['weapon', [[4.4, 27, 4.2, 30, 4.2], [5.4, 32, 10.4, 72, 2.4], [12.6, 87, 18.6, 168, 2]]], ['press', [[50, 90, 62, 90, 3], [52, 92, 62, 104, 7], [55, 104, 64, 114, 6]]]],
      hair: 14, rig: { belt: { at: [57, 90], from: [57, 90], depth: 8, turn: 0 }, fillOne: () => true, reach: 20 },
      guard: (F) => ({ wpn: F.HOLD(F.R(4, 13, 0), [-0.1, 0.1, 0.98], 0), armL: F.LEFT(F.L(-6, 10, 8)) }),
      walk: (F) => ({ wpn: F.HOLD(F.R(3, 11, 0), [-0.1, 0.08, 0.98], 0), armL: F.LEFT(F.L(-3, 6, 4)) }),
      moves(F) {
        const { S, G, HOLD, LEFT, TWO } = F, H = (M, d, s, g) => TWO(M, d, s == null ? 40 : s, g || 12);
        const PLANT = { ...H([-8, 24, 104], [0.02, 0.15, 0.98], 30), lean: 0.04, headPitch: 0.15, legL: { a: 0.2, k: 0.2, f: 0 }, legR: { a: -0.2, k: 0.15, f: 0 } };
        // he tips the staff's felted head down to his left hand and wipes the die, as a man does between one job and the next
        const WIPE = (x) => ({ wpn: HOLD([-14, 16, 92], [0.72, 0.42, 0.55], 30), armL: LEFT([20 + x, 26, 112], [0.9, -0.2, -0.4]), lean: 0.06, headPitch: 0.3, headYaw: -0.2, legL: { a: 0.12, k: 0.1, f: 0 }, legR: { a: -0.1, k: 0.08, f: 0 } });
        const UP = { ...H([-8, 14, 122], [-0.12, -0.35, 0.93]), twC: 0.35, lean: -0.1, headPitch: -0.05, legL: { a: 0.25, k: 0.15, f: 0 }, legR: { a: -0.25, k: 0.12, f: 0 } };
        const STAMP = { ...H([-4, 28, 92], [0.05, 0.9, -0.42]), twC: -0.15, lean: 0.34, fwd: 7, headPitch: 0.3, legL: { a: 0.6, k: 0.65, f: 0 }, legR: { a: -0.4, k: 0.15, f: -0.2 } };
        // the staff in the crook of his arm, the round-book up in his left hand, and his head down to it
        const W = (x, hp) => S({ wpn: HOLD([-14 + x, 22, 92 + (x > 0 ? 1 : 0)], [-0.14, 0.05, 0.99], 0), armL: LEFT([10, 24, 86], [0.9, -0.2, -0.4]), press: 1, lean: 0.12, headPitch: hp, headYaw: -0.12, legL: { a: 0.08, k: 0.08, f: 0 }, legR: { a: -0.08, k: 0.08, f: 0 } });
        return {
          windStamp: F.pose(14, [[0, G({})], [0.15, S(WIPE(0))], [0.3, S(WIPE(5))], [0.45, S(WIPE(-1))], [0.62, S(PLANT)], [1, S(UP)]]), stamp: F.pose(12, [[0, S(UP)], [0.25, S(Object.assign({}, STAMP, { ...H([-6, 27, 112], [0, 0.95, 0.3]), lean: 0.12, fwd: 4 }))], [0.45, S(STAMP)], [0.65, S(STAMP)], [1, G({})]], { cut: [0, 0.45] }),
          write: F.pose(18, [[0, G({})], [0.15, W(0, 0.5)], [0.35, W(5, 0.55)], [0.5, W(0, 0.55)], [0.65, W(6, 0.55)], [0.82, W(1, 0.55)], [1, G({})]]),
          pick: F.pose(16, [[0, G({ lean: -0.1 })], [0.25, S(Object.assign({}, F.KNEEL, { sink: 34 }))], [0.7, S(Object.assign({}, F.KNEEL, { sink: 38, armL: LEFT(F.L(-14, 24, -14)) }))], [1, G({ press: 1 })]]),
        };
      },
      LT: { title: 'The fallen Pressman', lead: 'You search the body. The press is still strapped to his back, and the die is still warm.', label: 'Pressman Mallow (search)' } });
  }
})();
