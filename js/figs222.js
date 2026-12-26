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

// ---------------------------------------------------------------- the Wearer (Phase 225; the owner, 25 Dec 2026, 17:39: "yes the wearers new painting may go in")
// "It was his height, and his stoop ... weight on one leg, head a little to one side." "It was made of the air." "Its outline wavered
// the way air wavers over a road in high summer ... there was no face — only a place where the dusk rippled like water with a wind on it."
// (Book One l.2101 to 2105, and 6072.) The painting is tools/art/wearer. Here its solid body is cut and moved like any other
// painting, and each finished picture is then thinned to air by the painting's own rules (tools/art/wearer/air.py): thin at the edge
// and thicker at the core, the edge bent by heat, a thread of light where the air bends, two after-images, and the water of the face.
// The bending is in the pictures themselves, six steps of it that come round again, so nothing is worked out twice.
// Its fight and its scenes are as they were (js/strike200.js; js/coda.js). The books give it no blow at all: it reaches for a voice.
// Every pose and timing is [PROPOSED].
if (typeof MOVES221 !== 'undefined' && MOVES221) (() => {
  const { make, limbs } = MOVES221, E = MOVES203.engine, W0 = 66, H0 = 160, PI2 = Math.PI * 2;
  const reduced = () => { try { return !!E.reduced(); } catch (e) { return false; } };
  const J = { root: [35, 62], neck: [37, 18], shR: [15, 20], shL: [53, 28], elbowR: [11, 51], elbowL: [55, 54], handR: [9, 93], handL: [62, 92], hipR: [25, 68], hipL: [44, 68], kneeR: [21, 112], kneeL: [45, 110], ankleR: [20, 147], ankleL: [42, 147] };
  const face = (x, y) => { const u = (x / 2 - 47.5) / 12.2, v = (y / 2 - 14) / 14.8; return u * u + v * v < 1; };   // (on the first page alone: nothing else lies there)
  const DOWN = [0, 0.05, -1], PR = [-0.7, -0.45, -0.3], PL = [0.7, -0.45, -0.3];
  const F = make({ key: 'wearer', sprite: 'wearer', w: W0, h: H0, cx: 34, J, hair: 5, grip: [9, 93, 7, 113], sits: true, die: 1.4, step: 0.5, stride: 0.16, stoop: 0.14, windT: 0.45,
    barrel: { torso: 0.7, pelvis: 0.62, head: 0.95 },
    parts: [
      ['head', 'head', [[48, 9, 46, 19, 11.5]], { ymax: 28, cap: 11, back: 'hair', y: 14 }],
      ['torso', 'torso', [[31, 14, 33, 52, 17], [50, 30, 46, 56, 8], [37, 14, 38, 26, 6]], { ymax: 66, cap: 12, back: 'from', from: [23, 36, 27, 45] }],
      ['pelvis', 'pelvis', [[35, 62, 35, 76, 17]], { ymin: 55, ymax: 80, cap: 11, back: 'mirror' }],
      ['armUR', 'armUR', [[15, 20, 13, 49, 8]], limbs({ cap: 6, ymax: 53, y: 7 })], ['armFR', 'armFR', [[10, 53, 9, 92, 6], [8, 94, 6, 114, 8]], limbs({ ymin: 50, cap: 4, y: 7 })],
      ['armUL', 'armUL', [[54, 30, 55, 54, 6]], limbs({ cap: 5.5, ymax: 57, y: 7 })], ['armFL', 'armFL', [[55, 56, 61, 92, 5.5], [62, 94, 62, 110, 6]], limbs({ ymin: 53, cap: 4, y: 7 })],
      ['thighR', 'thighR', [[25, 78, 21, 110, 11]], limbs({ ymin: 72, cap: 10, pri: 0.9 })], ['thighL', 'thighL', [[44, 78, 46, 108, 11]], limbs({ ymin: 72, cap: 10, pri: 0.9 })],
      ['shinR', 'shinR', [[21, 114, 20, 157, 10]], limbs({ cap: 7 })], ['shinL', 'shinL', [[45, 112, 42, 154, 10], [46, 152, 57, 153, 5]], limbs({ cap: 7 })],
    ], ghosts: [],
    // "the long-backed forward stoop": the back curves over from the belt to the neck, and the head hangs in front of it
    rig: { bend: { torso: (y) => 11 * Math.pow(Math.max(0, Math.min(1, (64 - y) / 48)), 1.5) }, big: () => ({ w: W0 * 2, h: H0 * 2, data: solid().big.slice(), al: solid().al.slice() }), emit: (r, g, b, x, y) => face(x, y) },
    guard: (F) => ({ wpn: F.HOLD(F.R(1, 14, 2), DOWN, 0, PR), armL: F.LEFT(F.L(-2, 12, 3), PL), lean: 0.2, headPitch: -0.02, legL: { a: 0.14, k: 0.16, f: 0 }, legR: { a: -0.06, k: 0.04, f: 0 } }),
    moves(F) {
      const { S, G } = F, hang = (r, l, o) => Object.assign({ wpn: F.HOLD(F.R(0, r, 1), DOWN, 0, PR), armL: F.LEFT(F.L(0, l, 1), PL) }, o);
      // listening: as he stood to listen to the orchard, and the head goes a little further over and comes back
      const ear = (y, p, s) => S(hang(4, 5, { rest: 1, lean: 0.01, headYaw: y, headPitch: p, sway: s }));
      const step = (b, r, l, s) => Object.assign({ base: 'walk', bph: b, headPitch: -0.04, quiet: 1 }, hang(r, l, { sway: s }));
      // the arms come up from where they hung, as far as his shoulders and further than any man's, and close on the air in front of a mouth
      const R = (dx, f, u, p) => F.HOLD(F.SR(dx, f, u), [0, 0.8, -0.3], 0, p || [-0.6, -0.2, -0.7]), L = (dx, f, u, p) => F.LEFT(F.SL(dx, f, u), p || [0.6, -0.2, -0.7]);
      const RISE = { wpn: R(-22, 40, -4, [-0.6, -0.2, -0.75]), armL: L(20, 40, 3, [0.6, -0.2, -0.75]), lean: 0.02, fwd: -3, headPitch: -0.14, headYaw: 0.1, legL: { a: 0.12, k: 0.2, f: 0 }, legR: { a: -0.2, k: 0.14, f: 0 } };
      const TAKE = { wpn: R(4, 60, 2), armL: L(-6, 60, 8), lean: 0.36, fwd: 9, headPitch: -0.24, legL: { a: 0.45, k: 0.4, f: 0 }, legR: { a: -0.36, k: 0.1, f: -0.2 } };
      const DRAW = { wpn: R(10, 38, -16), armL: L(-12, 38, -8), lean: 0.22, fwd: 2, headPitch: 0.1, legL: { a: 0.3, k: 0.3, f: 0 }, legR: { a: -0.2, k: 0.1, f: 0 } };
      const LOOSE = { wpn: R(-16, 10, -66, PR), armL: L(16, 10, -58, PL), lean: -0.04, fwd: -3, headPitch: -0.2, legL: { a: 0.16, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.12, f: 0 } };
      return {
        idle: F.pose(12, [[0, ear(0, 0, 0)], [0.5, ear(0.09, 0.03, 0.7)], [1, ear(0, 0, 0)]], { loop: true, period: 3.2 }),
        alert: F.pose(3, [[0, ear(0, 0, 0)], [1, G({})]]),
        ready: F.pose(12, [[0, G({})], [0.5, G({ headYaw: 0.1, sway: 0.8 })], [1, G({})]], { loop: true, period: 2.6 }),
        walk: { n: 12, loop: true, lin: true, keys: [[0, step(0, 7, -1, 0.8)], [0.25, step(0.25, 3, 3, 0)], [0.5, step(0.5, -1, 7, -0.8)], [0.75, step(0.75, 3, 3, 0)], [1, step(1, 7, -1, 0.8)]] },
        wind: F.pose(9, [[0, G({})], [0.75, S(RISE)], [1, S(RISE)]]),
        strike: F.pose(10, [[0, S(RISE)], [0.32, S(TAKE)], [0.55, S(TAKE)], [0.8, S(DRAW)], [1, G({})]]),
        death: F.pose(14, [[0, G({})], [0.3, S(LOOSE)], [1, S(Object.assign({}, LOOSE, { lean: -0.1, headPitch: -0.3 }))]]),
      };
    } });

  // ---------------------------------------------------------------- thinned to air
  let S0 = null;
  function solid() {   // the opaque body, at twice the painting's size (js/assets.js wearer_solid)
    const sp = Engine.sprites.wearer_solid; if (S0 && S0.of === sp.data) return S0;
    const al = new Uint8Array(sp.data.length); for (let i = 0; i < al.length; i++) al[i] = (sp.data[i] >>> 24) > 100 ? 1 : 0;
    return (S0 = { of: sp.data, big: sp.data, al, small: { w: W0, h: H0, data: sp.data, hs: 1, dy: 0 } });
  }
  const SIN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * PI2);
  const E6 = new Float32Array(1024), CORE = new Float32Array(1024), RIM = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const d = i / 16; E6[i] = Math.exp(-d / 6.1); CORE[i] = 1 - Math.exp(-Math.pow(d / 7.6, 1.2)); RIM[i] = Math.exp(-((d - 1.4) / 0.9) * ((d - 1.4) / 0.9)); }
  const sn = (a) => SIN[(a * 162.9746617) & 1023];
  const N = 6, P = 12, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // s: a finished picture of the solid body, two pixels to one of the painting. ph: which of the six steps. o: `side` 0 to 7 as js/moves203.js counts them,
  // `more` how much further the air bends (struck), `go` 0 to 1 coming apart. All lengths are air.py's, at this size (a quarter)
  function air(s, ph, o) {
    const w = s.w, h = s.h, W = w + 2 * P, H = h + P, n = W * H, th = ph / N * PI2, go = o.go || 0, more = (o.more || 1) * (1 + 7 * go), src = new Uint32Array(n), tag = s._mask ? new Uint8Array(n) : null;
    for (let y = 0; y < h; y++) { src.set(s.data.subarray(y * w, y * w + w), (y + P) * W + P); if (tag) tag.set(s._mask.subarray(y * w, y * w + w), (y + P) * W + P); }
    // how far in from the edge each pixel lies, or how far out, and the nearest of the body's own colours (two sweeps)
    const din = new Float32Array(n), dout = new Float32Array(n), near = new Int32Array(n); let fx0 = W, fx1 = -1, fy0 = H, fy1 = -1;
    for (let i = 0; i < n; i++) { if (src[i] >>> 24) { din[i] = 99; near[i] = i; } else { dout[i] = 99; near[i] = -1; } }
    const look = (i, j, d) => { if (din[i]) { if (din[j] + d < din[i]) din[i] = din[j] + d; } else if (dout[j] + d < dout[i] && near[j] >= 0) { dout[i] = dout[j] + d; near[i] = near[j]; } };
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; look(i, i - 1, 1); look(i, i - W, 1); look(i, i - W - 1, 1.414); look(i, i - W + 1, 1.414); }
    for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; look(i, i + 1, 1); look(i, i + W, 1); look(i, i + W + 1, 1.414); look(i, i + W - 1, 1.414); }
    if (tag) for (let i = 0; i < n; i++) if (tag[i]) { const x = i % W, y = (i - x) / W; if (x < fx0) fx0 = x; if (x > fx1) fx1 = x; if (y < fy0) fy0 = y; if (y > fy1) fy1 = y; }
    const hasFace = fx1 - fx0 > 5, fx = (fx0 + fx1) / 2, fy = (fy0 + fy1) / 2, fru = Math.max(3, (fx1 - fx0) / 2), frv = Math.max(5, (fy1 - fy0) / 2);
    const out = new Uint32Array(n), mid = W / 2, keep = 1 - go, spread = 1 + go * 0.5, col = [0, 0, 0];
    const fetch = (fxx, fyy) => {   // the body's colour between four pixels, and how much body is there
      const x0 = clamp(Math.floor(fxx), 0, W - 2), y0 = clamp(Math.floor(fyy), 0, H - 2), a = clamp(fxx - x0, 0, 1), b = clamp(fyy - y0, 0, 1), i = y0 * W + x0; let r = 0, g = 0, bb = 0, k = 0, m = 0;
      for (let q = 0; q < 4; q++) { const j = i + (q & 1) + (q >> 1) * W, wt = ((q & 1) ? a : 1 - a) * ((q >> 1) ? b : 1 - b); if (din[j]) m += wt; const z = near[j]; if (z < 0) continue; const c = src[z]; r += (c & 255) * wt; g += ((c >>> 8) & 255) * wt; bb += ((c >>> 16) & 255) * wt; k += wt; }
      if (k > 0) { col[0] = r / k / 255; col[1] = g / k / 255; col[2] = bb / k / 255; } return m;
    };
    for (let y = 0; y < H; y++) {
      const up = H - y, foot = 1 - 0.32 * clamp((51 - up) / 51, 0, 1), a1 = y / 2.54, a2 = y / 5.85;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, X = mid + (x - mid) / spread, Y = go ? H - (H - y) / (1 + go * 0.12) : y, i0 = go ? clamp(Y | 0, 0, H - 1) * W + clamp(X | 0, 0, W - 1) : i;
        const d = din[i0] + dout[i0]; if (dout[i0] > 9 * (1 + go * 1.6)) continue;
        const e6 = E6[Math.min(1023, d * 16 | 0)], n1 = sn(x * 0.045 + y * 0.031 + 11.3) + sn(y * 0.052 - x * 0.027 + 16.4), gust = clamp(0.6 + 0.4 * sn(x * 0.06 - y * 0.035 + 9 + n1), 0.1, 1.5), inFace = tag && tag[i0] ? 1 : 0;
        const wave = (sn(a1 + n1 * 1.6 + th + 20) * 0.4 + sn(a2 + n1 * 1.9 + th + 22) * 0.55) * gust, amp = (0.4 + 2.4 * e6) * more * (inFace ? 0.6 : 1);
        const sx = X + wave * amp, sy = Y + sn(x / 5 + y / 3 + th + 30) * amp * 0.35, m = fetch(sx, sy); let r = col[0], g = col[1], b = col[2], al = 0;
        if (m > 0.02) {
          const j = clamp(Math.round(sy), 0, H - 1) * W + clamp(Math.round(sx), 0, W - 1), e = din[j], lum = (r + g + b) / 3, core = CORE[Math.min(1023, e * 16 | 0)];
          al = 0.28 + 0.41 * core + 0.25 * (Math.min(lum, 0.8) - 0.3); al *= 1 + 0.07 * sn(x * 0.07 + y * 0.11 + n1 + 40) + 0.05 * sn(y / 2.8 + n1 + th + 40);
          // the face: wavelets driven across it by a wind, with no middle and no ring to them
          if (hasFace && inFace) {
            const front = o.side === 0 ? 1 : o.side === 4 ? 0 : (() => { const u = (x - fx) / fru * (o.side < 4 ? -1 : 1), k = o.side < 4 ? o.side : 8 - o.side, lo = k === 1 ? -1 : k === 2 ? -0.3 : 0.45; const t = clamp((u - lo) / 0.55, 0, 1); return t * t * (3 - 2 * t); })();
            const cu = (x - fx) * 0.96 + (y - fy) * 0.28, cv = (y - fy) * 0.96 - (x - fx) * 0.28, q = Math.sqrt(cu * cu / (fru * fru) * 1.25 + cv * cv / (frv * frv) * 0.95), f = o.side ? clamp((1.5 - q) / 0.3, 0, 1) : clamp((1.02 - q) / 0.34, 0, 1);
            if (f > 0) {
              const q1 = sn(cu * 0.17 + cv * 0.21 + 21) + sn(cv * 0.16 - cu * 0.09 + 14), q2 = sn(cu * 0.12 - cv * 0.24 + 31) + sn(cv * 0.13 + 18), vv = cv + 0.0063 * cu * cu + 2.4 * q1 + cu * 0.42;
              let c = 0.62 * sn(vv / 1.2 + 0.7 * q2 - th + 60) + 0.42 * sn((cv * 0.8 + cu * 0.35 + 2.4 * q2) / 1.12 + 1.1 - th + 60) * clamp(0.5 + 0.5 * q1, 0, 1); c = c > 0 ? Math.pow(Math.min(1, c), 1.4) : Math.max(-1, c) * 0.75; c *= clamp(0.95 + 0.15 * q2, 0.6, 1.15);
              c *= clamp(0.7 + 0.45 * sn(cu * 0.23 - cv * 0.12 + 44), 0.25, 1);
              const v = front * clamp((0.45 * lum + 0.27) * (1 - 0.42 * clamp(1 - q, 0, 1)) + 0.3 * c, 0.03, 1) + (1 - front) * (0.26 + 0.2 * clamp(1 - q, 0, 1) + 0.035 * sn(cu * 1.1 + sn(cv * 0.12) + 20)), kf = f * 0.9;   // (behind, the back of a head: thin hair, and nothing on it)
              r += (v * 0.94 - r) * kf; g += (v * 1.03 - g) * kf; b += (v * 1.06 - b) * kf; al = al * (1 - f) + (0.52 + 0.2 * c * front) * f;
            }
          }
          al = Math.min(0.85, Math.max(0.2, al * 1.05)) * m;
          const rim = RIM[Math.min(1023, e * 16 | 0)] * clamp(0.55 + 0.4 * sn(x * 0.13 + y * 0.17 + n1 * 2 + 50), 0, 1) * m;   // a thread of light where the air bends, broken along its length
          r += (0.60 - r) * rim * 0.5; g += (0.67 - g) * rim * 0.5; b += (0.66 - b) * rim * 0.5; al = Math.max(al, rim * 0.55) * foot;
        } else r = g = b = 0;
        // the two after-images, crawling off either side
        if (d < 12 + 20 * go) for (let k = 0; k < 2; k++) {
          const wk = (sn(a1 + n1 * 1.6 + th + 22.1 + k * 2.3) * 0.4 + sn(a2 + n1 * 1.9 + th + 24.2 + k * 4.6) * 0.55) * gust * (0.4 + 2.4 * e6) * 2.3 * more, j = clamp(Math.round(Y), 0, H - 1) * W + clamp(Math.round(X + wk + (k ? 3 : -3.3) * (1 + 2 * go)), 0, W - 1);
          const cv = clamp(0.5 + (din[j] - dout[j]) / 2.4, 0, 1); if (cv <= 0) continue; const ak = cv * (k ? 0.17 : 0.15) * clamp(0.8 + 0.35 * sn(x * 0.11 - y * 0.09 + k * 2 + 30), 0, 1.4), o2 = al + ak * (1 - al), t = ak * (1 - al) / Math.max(o2, 1e-4);
          r += (0.40 - r) * t; g += (0.46 - g) * t; b += (0.47 - b) * t; al = o2;
        }
        if (go) al *= Math.pow(keep, 0.8) * clamp((keep * 1.5 - 0.5 * (0.5 + 0.25 * n1)) * 2.2, 0, 1);
        if (al > 0.015) out[i] = (Math.min(255, al * 255 + 0.5) << 24 | clamp(b, 0, 1) * 255 << 16 | clamp(g, 0, 1) * 255 << 8 | clamp(r, 0, 1) * 255) >>> 0;
      }
    }
    return { w: W, h: H, data: out, emit: null, _mask: null, hs: s.hs * H / h, cx: (s.cx * w + P) / W, dy: s.dy, paintfolk: true, air: true };
  }
  F.fig.after = (s, m, i, o) => {
    const mv = F.MOVES[m], last = Math.max(1, mv.n - 1), hurt = /^flinch|stagger/.test(m);
    return air(s, reduced() ? 0 : i % N, { side: ((o % 8) + 8) % 8, more: hurt ? 1.8 : 1, go: m === 'death' ? Math.pow(i / last, 1.3) : 0 });
  };
  F.fig.gone = true;   // it leaves nothing where it stood ("there was nothing in the moss in front of her at all", Book One l.6126): what it drops lies on the ground, as it did
  try { PAINTFOLK.alias(F.id, 'wearer', F.rig, () => F.fig.on !== false, () => (Engine.sprites.wearer_solid ? solid().small : null)); } catch (e) { console.warn('figs222: the Wearer', e); }
  // it comes in slowly in the clearing (js/coda.js ringTick, about a third of a cell a second): it is still walking
  const ch = F.fig.choose;
  F.fig.choose = (e, dt) => {
    const r = ch(e, dt), M = e._m; if (!r || !M) return r;
    if ((r.mv === 'idle' || r.mv === 'ready') && (e._spd || 0) > 0.06) { M.ph = (M.ph || 0) + e._spd * dt / 0.8; const n = F.MOVES.walk.n; return { mv: 'walk', i: Math.floor((((M.ph % 1) + 1) % 1) * n) % n }; }
    return r;
  };
  // reduce motion holds the air still, in the pictures already made as well
  let still = reduced(); try { GFX.onChange(() => { const v = reduced(); if (v !== still) { still = v; E.clearF(F.fig); } }); } catch (e) { /* no settings */ }
  // where it is only seen and never fought (the far side of the silent meadow, js/meadow49.js) it stands and listens, the same figure
  if (typeof animDirectionalSprite === 'function') {
    const _dir = animDirectionalSprite;
    animDirectionalSprite = function (e) {
      try {
        if (e && e.sprite === 'wearer' && e.kind === 'deco' && !e.dying && !e.corpse && !e.deathArt && !e.m203die && E.onF(F.fig)) {
          E.allowance(); const m = F.MOVES.idle, T = typeof ANIM !== 'undefined' ? ANIM.T : 0, i = still ? 0 : Math.floor((T / m.period % 1) * m.n) % m.n, o = E.octantOf(e, Engine.cam), s = E.frameOrNear(F.fig, 'idle', i, o) || E.getFrame(F.fig, 'idle', 0, o, true);
          if (s) return { sprite: E.sized(e, s), flip: false };
        }
      } catch (err) { /* the painting itself */ }
      const r = _dir.apply(this, arguments);
      // under a roof lower than it is tall (the pit of the Trial) it is no taller than the roof: its head went into the stone
      try { const m = typeof G !== 'undefined' && G.map; if (e && e.sprite === 'wearer' && m && m.ceil && r && r.sprite && r.sprite.air) { const k = Math.min(1, (m.ceilAt ? m.ceilAt(Math.floor(e.x), Math.floor(e.y)) : m.ceilZ || 1) * 0.98 / ((e.scale || 1) * 1.04)); if (k < 1) return { sprite: lower(r.sprite, k), flip: r.flip }; } } catch (err) { /* as it stands */ }
      return r;
    };
  }
  const lows = new WeakMap();
  function lower(s, k) { const h = lows.get(s); if (h && h.k === k) return h.s; const o = Object.assign({}, s, { hs: (s.hs || 1) * k }); lows.set(s, { k, s: o }); return o; }
  // the sprite's size, for the still poses (tools/art/wearer/bake.js) and the turned views (js/bestiary20b.js): half this figure's
  function small(s) {
    const w = s.w >> 1, h = s.h >> 1, d = new Uint32Array(w * h), oy = s.h - h * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < 4; q++) { const p = s.data[(y * 2 + oy + (q >> 1)) * s.w + x * 2 + (q & 1)], k = p >>> 24; r += (p & 255) * k; g += ((p >>> 8) & 255) * k; b += ((p >>> 16) & 255) * k; a += k; } if (a > 15) d[y * w + x] = (((a / 4) << 24) | ((b / a) << 16) | ((g / a) << 8) | (r / a)) >>> 0; }
    return { w, h, data: d, hs: h / H0, cx: s.cx * s.w / (w * 2), dy: 0, air: true };
  }
  MOVES221.WEARER = { air, small, solid, N, F };
})();
