// ============================================================
//  figs222 — Phase 222: the five new paintings and the Aegis, as sheets for js/moves221.js. Painting pixels: x right, y down.
//
//  The owner, 25 Dec 2026 (04:24): "yes the paintings look good" (Bosun Teller, a Flambeau of the Chain, the Lamplighter, Aurel
//  Sant, the Steam Golem: tools/art/foes221). The Aegis keeps the painting it had, less the red cloth in its right
//  hand (Phase 224: tools/art/foes221/aegis-cloak.py). What each does is js/machines222.js (the Golem and
//  the Aegis) and js/office221.js (Teller); the three of the Church are in js/figs223.js. Every pose and timing is [PROPOSED].
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.robe) (() => {
  const { make, limbs, ghosts } = MOVES221;
  const robe = (J, o) => MOVES221.robe(J, o).map((P) => (P[0] === 'torso' || (P[0] === 'skirt' && o.plainBack) ? [P[0], P[1], P[2], Object.assign({}, P[3], { back: 'cloth' })] : P));
  const DOWN = [0, 0.06, -1];

  // ---------------------------------------------------------------- the Steam Golem: "grapples for hands and a single dim glass eye" (Book One, l.3248)
  {
    const J = { root: [53, 104], neck: [53, 48], shR: [17, 53], shL: [90, 53], elbowR: [12, 76], elbowL: [93, 76], handR: [9, 97], handL: [97, 97], hipR: [32, 106], hipL: [75, 106], kneeR: [29, 127], kneeL: [77, 127], ankleR: [29, 148], ankleL: [76, 148] };
    make({ key: 'golem', sprite: 'golem', w: 104, cx: 53, J, hipZ: 54, grip: [9, 97, 9, 118], hair: 0, faces: true, sits: true, barrel: { head: 0.95, torso: 0.92, skirt: 0.85 }, step: 0.85, stride: 0.2,
      parts: [
        ['head', 'head', [[53, 8, 53, 24, 17]], { ymax: 34, cap: 16, back: 'cloth' }],
        ['torso', 'torso', [[53, 52, 53, 84, 31], [27, 22, 27, 40, 6]], { ymin: 21, ymax: 97, cap: 29, back: 'cloth' }],
        ['skirt', 'pelvis', [[53, 98, 53, 104, 28], [50, 116, 52, 128, 5], [52, 129, 67, 129, 5], [41, 118, 46, 125, 5], [64, 116, 65, 143, 3]], { ymin: 95, ymax: 146, cap: 22, back: 'mirror', pri: 0.9 }],
        ['armUR', 'armUR', [[17, 53, 12, 76, 6]], limbs({ cap: 4 })], ['armFR', 'armFR', [[12, 77, 9, 97, 5], [9, 100, 9, 116, 10]], limbs({ cap: 4 })],
        ['armUL', 'armUL', [[90, 53, 93, 76, 6]], limbs({ cap: 4 })], ['armFL', 'armFL', [[93, 77, 96, 97, 5], [96, 100, 96, 114, 10]], limbs({ cap: 4 })],
        ['thighR', 'thighR', [[31, 104, 29, 127, 9]], limbs({ cap: 7, pri: 0.85 })], ['thighL', 'thighL', [[75, 104, 77, 127, 9]], limbs({ cap: 7, pri: 0.85 })],
        ['shinR', 'shinR', [[29, 130, 29, 156, 10]], limbs({ ymin: 122, cap: 7 })], ['shinL', 'shinL', [[77, 130, 76, 156, 11]], limbs({ ymin: 122, cap: 7 })],
      ], ghosts: [],
      rig: { emit: (r, g, b) => r > 205 && g > 90 && g < 190 && b < 80 },
      guard: (F) => ({ wpn: F.HOLD(F.SR(-6, 16, -38), DOWN, 0, [-0.8, -0.3, -0.4]), armL: F.LEFT(F.SL(6, 16, -38), [0.8, -0.3, -0.4]), lean: 0.03, headPitch: 0.04 }),
      walk: (F) => ({ wpn: F.HOLD(F.SR(-5, 9, -41), DOWN, 0, [-0.8, -0.3, -0.4]), armL: F.LEFT(F.SL(5, 9, -41), [0.8, -0.3, -0.4]) }),
      moves(F) {
        const { S, G } = F, R = (dx, f, u, p) => F.HOLD(F.SR(dx, f, u), DOWN, 0, p || [-0.8, -0.3, -0.4]), L = (dx, f, u, p) => F.LEFT(F.SL(dx, f, u), p || [0.8, -0.3, -0.4]);
        const legs = (a, b) => ({ legL: { a, k: 0.18, f: 0 }, legR: { a: b, k: 0.14, f: 0 } });
        const BACK = { wpn: R(-36, -16, -4, [-0.4, -0.5, -0.7]), armL: L(4, 16, -34), twC: 0.8, turn: -0.12, lean: -0.05, headPitch: 0.02, ...legs(0.18, -0.2) };
        const MID = { wpn: R(-4, 41, -10, [-0.8, 0, -0.5]), armL: L(6, 0, -40), twC: 0.05, lean: 0.06, fwd: 2, ...legs(0.24, -0.22) };
        const OVER = { wpn: R(37, 20, -12, [-0.3, 0.6, -0.6]), armL: L(8, -16, -36), twC: -0.95, turn: 0.16, lean: 0.08, fwd: 3, headPitch: 0.05, ...legs(0.28, -0.24) };
        const WIDE = { wpn: R(-26, 30, -8), armL: L(26, 30, -8), lean: -0.03, headPitch: 0.1, ...legs(0.16, -0.16) };
        const SHUT = { wpn: R(15, 39, -8), armL: L(-15, 39, -8), lean: 0.12, fwd: 3, headPitch: 0.12, ...legs(0.3, -0.22) };
        const UP = { wpn: R(14, 34, 20), armL: L(-14, 34, 20), lean: -0.1, fwd: -2, headPitch: -0.2, ...legs(0.22, -0.2) };
        const FLUNG = { wpn: R(2, 41, 2), armL: L(-2, 41, 2), lean: 0.24, fwd: 6, headPitch: 0.1, ...legs(0.42, -0.34) };
        const SAG = { wpn: R(-12, 12, -34), armL: L(14, 2, -36), lean: 0.1, sway: -7, sink: 2, headPitch: 0.3, headYaw: 0.3, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: 0.45, k: 0.95, f: 0 } };
        // "the line let go and the whole machine sat down" (l.3256): legs out before it, grapples on the ground, the eye down
        const SAT = { wpn: R(-10, 14, -36), armL: L(10, 14, -36), lean: 0.1, sink: 3, headPitch: 0.55, legL: { a: 1.32, k: 0.06, f: 0, b: 0.3 }, legR: { a: 1.26, k: 0.1, f: 0, b: 0.3 } };
        return {
          wind: F.pose(14, [[0, G({})], [0.55, S(BACK)], [0.8, S(BACK)], [1, S(Object.assign({}, BACK, { twC: 0.9, turn: -0.18 }))]]),
          swing: F.pose(12, [[0, S(BACK)], [0.4, S(MID)], [0.7, S(OVER)], [1, S(OVER)]], { cut: [0.1, 0.65] }),
          back: F.pose(12, [[0, S(OVER)], [0.4, S(OVER)], [1, G({})]]),
          open: F.pose(8, [[0, G({})], [0.7, S(WIDE)], [1, S(WIDE)]]), grab: F.pose(8, [[0, S(WIDE)], [0.5, S(SHUT)], [1, S(SHUT)]]),
          hold: F.pose(8, [[0, S(SHUT)], [0.6, S(UP)], [1, S(Object.assign({}, UP, { lean: -0.16 }))]]), hurl: F.pose(8, [[0, S(UP)], [0.4, S(FLUNG)], [1, S(FLUNG)]]),
          buckle: F.pose(10, [[0, G({})], [0.25, S(SAG)], [0.6, S(SAG)], [1, G({})]]),
          death: F.pose(14, [[0, S(SAG)], [0.3, S(Object.assign({}, SAT, { sink: 2, sway: -4, legL: { a: 0.9, k: 0.5, f: 0, b: 0.15 }, legR: { a: 0.8, k: 0.9, f: 0, b: 0.2 } }))], [0.55, S(SAT)], [0.68, S(Object.assign({}, SAT, { sink: 0, headPitch: 0.35 }))], [0.82, S(SAT)], [1, S(Object.assign({}, SAT, { lean: 0.16, headPitch: 0.62 }))]]),
        };
      },
      onDeath: (g) => { try { MACHINES222.steam(g, 42); } catch (e) { /* no steam */ } }, die: 2.6,
      LT: { title: 'The Golem, sitting', lead: 'It ticks as it cools. There is room for a hand behind the grate.', empty: 'Nothing in it that will come loose.', label: 'A Steam Golem, sitting (search)' } });
  }

  // ---------------------------------------------------------------- the Aegis Sentinel (its old painting, both hands empty; it strikes with the left)
  {
    const J = { root: [43, 72], neck: [43, 25], shR: [21, 30], shL: [65, 30], elbowR: [14, 55], elbowL: [73, 55], handR: [11, 85], handL: [74, 88], hipR: [33, 78], hipL: [54, 78], kneeR: [30, 107], kneeL: [57, 107], ankleR: [28, 144], ankleL: [58, 144] };
    make({ key: 'aegis', sprite: 'aegis', w: 83, cx: 43, J, hipZ: 82, grip: [11, 85, 11, 106], hair: 0, faces: true, sits: true,
      still: (e) => (e.id === 'aegis_wg' && !(G.flags && G.flags.aegis_follow) ? 'kneel' : null),   // (Phase 225) "It kneels by the empty risers" (js/data.js), until it is told to come
      barrel: { head: 0.95, torso: 0.78, skirt: 0.8 }, step: 0.8, stride: 0.26,
      parts: [
        ['head', 'head', [[43, 6, 43, 16, 11]], { ymax: 21, cap: 10, back: 'cloth' }],
        ['torso', 'torso', [[43, 32, 43, 50, 16]], { ymin: 20, ymax: 58, cap: 15, back: 'from', from: [11, 33, 23, 42] }],
        ['skirt', 'pelvis', [[43, 62, 43, 88, 9], [33, 64, 54, 64, 8]], { ymin: 57, ymax: 91, cap: 12, back: 'mirror', pri: 0.95 }],
        ['armUR', 'armUR', [[20, 30, 20, 38, 12], [14, 42, 14, 56, 7]], limbs({ cap: 9 })], ['armFR', 'armFR', [[13, 58, 11, 84, 8], [11, 84, 11, 90, 7]], limbs({ cap: 6 })],
        ['armUL', 'armUL', [[66, 30, 66, 38, 12], [72, 42, 73, 56, 7]], limbs({ cap: 9 })], ['armFL', 'armFL', [[73, 58, 75, 84, 8], [73, 88, 72, 97, 6]], limbs({ cap: 6 })],
        ['thighR', 'thighR', [[31, 76, 30, 100, 9]], limbs({ cap: 7, pri: 0.85 })], ['thighL', 'thighL', [[55, 76, 57, 100, 9]], limbs({ cap: 7, pri: 0.85 })],
        ['shinR', 'shinR', [[30, 106, 28, 152, 10]], limbs({ ymin: 98, cap: 8 })], ['shinL', 'shinL', [[57, 106, 59, 152, 10]], limbs({ ymin: 98, cap: 8 })],
      ], ghosts: [],
      rig: { emit: (r, g, b) => b > 150 && r > 130 && b > g + 12 },
      guard: (F) => ({ wpn: F.HOLD(F.SR(-9, 9, -52), DOWN, 0, [-0.8, -0.3, -0.4]), armL: F.LEFT(F.SL(9, 14, -48), [0.8, -0.3, -0.4]), lean: 0.05, headPitch: 0.12 }),
      walk: (F) => ({ wpn: F.HOLD(F.SR(-9, 4, -53), DOWN, 0, [-0.8, -0.3, -0.4]), armL: F.LEFT(F.SL(9, 6, -53), [0.8, -0.3, -0.4]) }),
      kneel: (F) => ({ wpn: F.HOLD(F.SR(-6, 18, -46), DOWN, 0, [-0.8, -0.3, -0.4]), armL: F.LEFT(F.SL(2, 30, -38), [0.8, -0.3, -0.4]), lean: 0.22, headPitch: 0.7, sink: 6, legL: { a: 1.25, k: 1.35, f: 0 }, legR: { a: -0.1, k: 1.45, f: -0.6 } }),
      moves(F) {
        const { S, G } = F, P = [-0.8, -0.3, -0.4], R = (dx, f, u) => F.HOLD(F.SR(dx, f, u), DOWN, 0, P), L = (dx, f, u, p) => F.LEFT(F.SL(dx, f, u), p || [0.8, -0.3, -0.4]);
        const FOLD = { wpn: R(-2, 24, -40), armL: L(2, 24, -40), lean: 0.62, headPitch: 0.6, sink: 8, legL: { a: 1.35, k: 2.0, f: 0 }, legR: { a: 1.35, k: 2.0, f: 0 } };
        const HALF = { wpn: R(-6, 18, -46), armL: L(6, 18, -46), lean: 0.55, headPitch: 0.55, sink: 3, legL: { a: 0.75, k: 1.15, f: 0 }, legR: { a: 0.7, k: 1.15, f: 0 } };
        const MOST = { wpn: R(-8, 14, -49), armL: L(8, 14, -49), lean: 0.42, headPitch: 0.5, sink: 0, legL: { a: 0.2, k: 0.25, f: 0 }, legR: { a: -0.1, k: 0.2, f: 0 } };
        const DRAWN = { wpn: R(-12, 14, -48), armL: L(36, -22, -14, [0.5, -0.6, -0.5]), twC: -0.7, turn: 0.1, lean: 0.06, fwd: 4, headPitch: 0.08, legL: { a: -0.35, k: 0.3, f: -0.2 }, legR: { a: 0.6, k: 0.5, f: 0 } };
        const FLAT = { wpn: R(-14, 2, -50), armL: L(4, 52, -6, [0.8, 0.1, -0.4]), twC: 0, lean: 0.1, fwd: 7, headPitch: 0.1, legL: { a: -0.4, k: 0.2, f: -0.25 }, legR: { a: 0.55, k: 0.45, f: 0 } };
        const ACROSS = { wpn: R(-14, -12, -48), armL: L(-42, 24, -8, [0.3, 0.7, -0.5]), twC: 0.9, turn: -0.15, lean: 0.12, fwd: 8, headPitch: 0.1, legL: { a: -0.4, k: 0.2, f: -0.25 }, legR: { a: 0.55, k: 0.45, f: 0 } };
        // the chest brought round and opened: arms back and wide out of its way
        const OPEN = { wpn: R(-26, -16, -44), armL: L(26, -16, -44), lean: -0.13, fwd: -2, headPitch: -0.12, legL: { a: 0.22, k: 0.16, f: 0 }, legR: { a: -0.24, k: 0.1, f: 0 } };
        const RANG = Object.assign({}, OPEN, { lean: 0.07, fwd: 3, headPitch: 0.1, wpn: R(-28, -22, -40), armL: L(28, -22, -40) });
        const SAG = { wpn: R(-10, 16, -46), armL: L(16, 10, -44), lean: 0.24, sway: 7, sink: 4, headPitch: 0.35, headYaw: -0.3, legL: { a: 0.55, k: 1.25, f: 0 }, legR: { a: 0.2, k: 0.35, f: 0 } };
        return {
          // "the thing stood up out of its alcove in three separate motions" (l.4708)
          rise: F.pose(20, [[0, S(FOLD)], [0.1, S(FOLD)], [0.26, S(HALF)], [0.4, S(HALF)], [0.56, S(MOST)], [0.72, S(MOST)], [0.9, G({})], [1, G({})]]),
          stepIn: F.pose(6, [[0, G({})], [1, S(DRAWN)]]), arm: F.pose(9, [[0, S(DRAWN)], [0.3, S(FLAT)], [0.62, S(ACROSS)], [1, S(ACROSS)]], { cut: [0.05, 0.6] }),
          settle: F.pose(10, [[0, S(ACROSS)], [0.3, S(ACROSS)], [1, G({})]]),
          louvres: F.pose(10, [[0, G({})], [0.45, S(OPEN)], [1, S(Object.assign({}, OPEN, { lean: -0.17 }))]]), chord: F.pose(6, [[0, S(OPEN)], [0.25, S(RANG)], [1, S(RANG)]]), shut: F.pose(10, [[0, S(RANG)], [0.55, S(Object.assign({}, OPEN, { lean: 0 }))], [1, G({})]]),
          buckle: F.pose(10, [[0, G({})], [0.22, S(SAG)], [0.65, S(SAG)], [1, G({})]]),
          kneel: F.pose(12, [[0, G({})], [0.3, S(Object.assign({}, F.KNEEL, { sink: 3, headPitch: 0.3, lean: 0.14, legL: { a: 0.6, k: 0.8, f: 0 }, legR: { a: 0.05, k: 0.7, f: -0.2 } }))], [0.55, S(F.KNEEL)], [1, S(F.KNEEL)]]),
          death: F.pose(12, [[0, S(SAG)], [0.4, S(F.KNEEL)], [0.7, S(F.KNEEL)], [1, S(Object.assign({}, F.KNEEL, { lean: 0.42, headPitch: 0.85, armL: L(4, 26, -47) }))]]),   // it goes still as it knelt
        };
      },
      LT: { title: 'The Aegis, still', lead: 'You kneel by the bronze. It is colder than the room.', empty: 'There is nothing here for you to take.', label: 'What was the Aegis Sentinel (search)' } });
  }

  // ---------------------------------------------------------------- Bosun Teller, in his own painting: the hold key and the tally-board at his neck
  {
    const J = { root: [42, 84], neck: [42, 31], shR: [25, 35], shL: [60, 35], elbowR: [15, 55], elbowL: [69, 60], handR: [8, 37], handL: [69, 87], hipR: [35, 90], hipL: [50, 90], kneeR: [32, 118], kneeL: [55, 118], ankleR: [30, 148], ankleL: [58, 148] };
    make({ key: 'teller', sprite: 'bosun', w: 78, cx: 42, J, hipZ: 74, hair: 5, grip: [8, 37, 4.5, 9],
      parts: robe(J, { cx: 42, head: [[42, 8, 42, 20, 11]], headMax: 25, cap: 15, hem: 127, hemMax: 129, bodyR: 19, foreR: [[15, 55, 10, 42, 7], [8, 37, 8, 36, 6]], foreL: [[69, 60, 70, 82, 7], [69, 86, 68, 92, 5]] }), ghosts: ghosts(J, 127),
      over: [['weapon', [[8.6, 43, 9.6, 50, 1.8], [7.8, 30, 5, 11, 2], [1, 8, 9, 8, 2.4]]]], grips: [['weapon', 7.6, 30, 8.8, 44, 1.5, 6]],
      guard: (F) => ({ wpn: F.HOLD(F.SR(-12, 14, 2), [-0.12, 0.2, 0.97], 0), armL: F.LEFT(F.SL(-6, 26, -30)), twC: 0.15 }),
      walk: (F) => ({ wpn: F.HOLD(F.SR(-14, 10, -4), [-0.1, 0.2, 0.97], 0), armL: F.LEFT(F.SL(6, 8, -46)) }),
      moves(F) {
        const { S, G, HOLD } = F, L = (dx, f, u, p) => F.LEFT(F.SL(dx, f, u), p || [0.9, -0.2, -0.4]), step = (a, b) => ({ legL: { a, k: 0.35, f: 0 }, legR: { a: b, k: 0.12, f: -0.1 } });
        const rap = (i) => { const s = i === 2 ? 1 : 0, up = { wpn: HOLD(F.SR(-10 + 6 * s, 6, 14), [-0.25 + s * 0.5, -0.25, 0.92], 0), armL: L(-14, 26, -16 + 5 * i), twC: 0.3, lean: -0.02, headPitch: 0.1, legL: { a: 0.2, k: 0.15, f: 0 }, legR: { a: -0.2, k: 0.1, f: 0 } }, hit = { wpn: HOLD(F.SR(8 - 6 * s, 34, -8), [0.2 - s * 0.5, 0.95, 0.05], 0), armL: L(-14, 26, -16 + 5 * i), twC: -0.3, lean: 0.14, fwd: 4, headPitch: 0.16, ...step(0.4, -0.3) };
          return F.pose(12, [[0, G({})], [0.4, S(up)], [0.5, S(hit)], [0.66, S(hit)], [1, G({ armL: L(-14, 26, -15 + 5 * i) })]]); };
        const UP = { wpn: HOLD(F.SR(-4, -10, 32), [-0.15, -0.7, 0.7], 0), armL: L(-10, 28, -8), twC: 0.65, turn: -0.3, lean: -0.16, headPitch: 0.02, legL: { a: 0.35, k: 0.2, f: 0 }, legR: { a: -0.35, k: 0.3, f: 0 } };
        const HIT = { wpn: HOLD(F.SR(12, 30, -20), [0.3, 0.72, -0.62], 0), armL: L(8, -4, -44), twC: -0.75, turn: 0.35, lean: 0.36, fwd: 10, headPitch: 0.25, legL: { a: 0.7, k: 0.75, f: 0 }, legR: { a: -0.5, k: 0.12, f: -0.25 } };
        const look = (u) => ({ armL: L(-22, 27, -8 + u, [0.9, -0.2, -0.5]), headPitch: 0.5, headYaw: 0.25, twC: 0 });
        return {
          rap1: rap(1), rap2: rap(2), rap3: rap(3),
          fourUp: F.pose(12, [[0, G({})], [0.6, S(UP)], [1, S(Object.assign({}, UP, { twC: 0.8, lean: -0.2 }))]]),
          fourHit: F.pose(12, [[0, S(UP)], [0.18, S(Object.assign({}, HIT, { wpn: HOLD(F.SR(4, 30, 20), [0.1, 0.9, 0.4], 0), twC: 0, lean: 0.1 }))], [0.4, S(HIT)], [0.65, S(HIT)], [1, G({})]], { cut: [0, 0.4] }),
          recount: F.pose(10, [[0, G({ lean: -0.1 })], [0.25, G(look(2))], [0.8, G(look(-1))], [1, G({})]]),
        };
      },
      LT: { title: 'Bosun Teller', lead: 'You search the body. The tally-board has four hundred and thirty-two strokes on it.', label: 'Bosun Teller, fallen (search)' } });
  }
})();
