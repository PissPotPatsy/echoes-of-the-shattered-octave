// ============================================================
//  figs223 — Phase 223: the Church's three (a Flambeau of the Chain, the Lamplighter, Aurel Sant) with moves for their own fights
//  (js/church223.js), and the Nineteen in its new painting, as sheets for js/moves221.js. Painting pixels: x right, y down.
//
//  The owner, 25 Dec 2026: the three paintings at 04:24, the Nineteen's at 07:09 ("I approve and you can proceed"). The Nineteen
//  still fights the game's plain blow here; its own fight is a later phase. Every pose and timing is [PROPOSED].
//
//  Two things the kit could not do before (js/paintfolk76.js, js/moves221.js): a flame that is a part of its own (bone 'flame')
//  and is left out when it has sunk (low), and a thing let out to the length of its chain, which js/church223.js draws (gone).
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.robe) (() => {
  const { make, limbs, ghosts } = MOVES221;
  const robe = (J, o) => MOVES221.robe(J, o).map((P) => (P[0] === 'torso' || (P[0] === 'skirt' && o.plainBack) ? [P[0], P[1], P[2], Object.assign({}, P[3], { back: 'cloth' })] : P));
  const legs = (a, k, b, j) => ({ legL: { a, k, f: 0 }, legR: { a: b, k: j == null ? 0.12 : j, f: b < -0.35 ? -0.2 : 0 } });
  const stride = (F, p) => ({ n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({ base: 'walk', bph: k, quiet: 1 }, p)]) });

  // ---------------------------------------------------------------- a Flambeau of the Chain: the censer on its chain
  {
    const J = { root: [43, 84], neck: [43, 36], shR: [27, 41], shL: [61, 41], elbowR: [17, 66], elbowL: [69, 66], handR: [8, 60], handL: [61, 90], hipR: [36, 90], hipL: [51, 90], kneeR: [33, 118], kneeL: [54, 118], ankleR: [27, 152], ankleL: [56, 152] };
    make({ key: 'flambeau', sprite: 'p95_flambeau', w: 75, cx: 43, J, hipZ: 74, sits: true, die: 2.8, lathe: ['over-weapon0', 98, 118], grip: [8, 62, 7, 106],
      parts: robe(J, { cx: 43, head: [[43, 12, 43, 26, 13]], headMax: 36, hem: 145, hemMax: 147, foreR: [[17, 68, 13, 64, 8], [8, 60, 5, 60, 4.5]], foreL: [[69, 66, 67, 82, 7], [62, 88, 60, 95, 5]] }), ghosts: ghosts(J, 145),
      over: [['weapon', [[8, 66, 7, 98, 1.8], [7, 106, 7, 110, 8]]]], rig: { emit: (r, g, b) => r > 170 && g > 60 && b < 70 },
      guard: (F) => ({ wpn: F.HOLD(F.SR(-12, 24, -16), [0, 0.12, -1], 0), armL: F.LEFT(F.SL(-2, 14, -44)) }), walk: (F) => ({ wpn: F.HOLD(F.SR(-14, 18, -18), [0, 0.12, -1], 0), armL: F.LEFT(F.SL(2, 6, -48)) }),
      moves(F) {
        const { S, G, HOLD } = F, armL = F.LEFT(F.SL(6, -4, -46)), R = (dx, f, u, d, sl) => HOLD(F.SR(dx, f, u), d, sl || 0);
        // the arm goes up and the chain runs out through the fist
        const UP = { wpn: R(2, 6, 34, [0.5, 0.5, -0.7]), armL, twC: 0.1, lean: -0.05, headPitch: 0.02, ...legs(0.2, 0.15, -0.2) };
        // round and round over his head: the fist goes in a small circle, and his feet do not stop
        const ring = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * 2 * Math.PI, w = Math.sin(a); ring.push([i / 8, S({ wpn: R(4 + 7 * Math.sin(a), 6 + 7 * Math.cos(a), 36, [Math.sin(a), Math.cos(a), -0.15]), armL, gone: 1, twC: 0.12 * w, sway: 1.5 * w, lean: 0.04, headPitch: 0.08, legL: { a: 0.36 * w + 0.05, k: 0.25 + 0.2 * Math.max(0, w), f: 0 }, legR: { a: -0.36 * w, k: 0.25 + 0.2 * Math.max(0, -w), f: 0 } })]); }
        const IN = { wpn: R(-4, 26, -6, [0.25, 0.4, -0.9]), armL: F.LEFT(F.SL(-24, 26, -14)), twC: 0, lean: 0.05, headPitch: 0.15, ...legs(0.15, 0.1, -0.15) };
        // "the chain wrapped around his fist" (Book One, l.181): what is left of it is a hand's length
        const wind = (k) => ({ wpn: R(-2 + 5 * Math.sin(k), 26, -4 + 5 * Math.cos(k), [0.1, 0.3, -0.95], -24), armL: F.LEFT(F.SL(-26, 27, -12)), twC: 0.05, lean: 0.06, headPitch: 0.3, ...legs(0.18, 0.12, -0.18) });
        const COCK = { wpn: R(-14, -8, 14, [-0.2, -0.3, 0.9], -24), armL: F.LEFT(F.SL(-6, 24, -20)), twC: 0.6, turn: -0.15, lean: -0.08, ...legs(0.25, 0.2, -0.3) };
        const PUNCH = { wpn: R(12, 32, -12, [0.25, 0.85, -0.45], -24), armL, twC: -0.55, turn: 0.2, lean: 0.24, fwd: 7, headPitch: 0.2, ...legs(0.6, 0.55, -0.45) };
        const BACK = { wpn: R(-4, -8, 34, [-0.1, -0.85, 0.5]), armL: F.LEFT(F.SL(-4, 26, -16)), twC: 0.35, turn: -0.1, lean: -0.16, headPitch: 0, ...legs(0.32, 0.2, -0.32) };
        const TOP = { gone: 1, wpn: R(4, 14, 34, [0, 0.35, 0.95]), armL, twC: 0, lean: 0.02, ...legs(0.4, 0.35, -0.35) };
        const DOWN = { gone: 1, wpn: R(12, 32, -20, [0.05, 0.85, -0.55], 26), armL, twC: -0.35, lean: 0.36, fwd: 9, headPitch: 0.3, ...legs(0.68, 0.7, -0.48) };
        // "He sat down in the yard ... with his censer in his lap still burning" (Book Four, Part One, l.758)
        const SAT = { wpn: R(16, 20, -36, [0.1, 0.25, -0.96], -28), armL: F.LEFT(F.SL(-20, 20, -36)), lean: -0.02, sink: 50, headPitch: 0.45, legL: { a: 0.5, k: 0.8, f: 0 }, legR: { a: 0.4, k: 0.7, f: 0 } };
        return {
          run: stride(F, { wpn: R(-14, 20, -16, [0, -0.25, -0.97]), armL: F.LEFT(F.SL(4, 12, -40)), lean: 0.17, headPitch: 0.08 }),
          letOut: F.pose(8, [[0, G({})], [0.4, G({ wpn: R(-14, 20, 4, [-0.4, 0.5, -0.75]) })], [1, S(UP)]]),
          ring: { n: 8, loop: true, lin: true, period: 0.8, keys: ring },
          gather: F.pose(8, [[0, S(Object.assign({}, UP, { gone: 1 }))], [0.35, S(UP)], [0.7, S(IN)], [1, G({})]]),
          wrap: F.pose(12, [[0, G({})], [0.2, S(Object.assign(wind(0), { wpn: R(-4, 26, -6, [0.1, 0.3, -0.95], -8) }))], [0.4, S(wind(1.6))], [0.55, S(wind(3.1))], [0.7, S(wind(4.7))], [1, S(COCK)]]),
          short: F.pose(8, [[0, S(COCK)], [0.4, S(PUNCH)], [0.65, S(PUNCH)], [1, G({})]], { cut: [0, 0.4] }),
          lift: F.pose(10, [[0, G({})], [0.6, S(BACK)], [1, S(Object.assign({}, BACK, { lean: -0.2 }))]]),
          down: F.pose(10, [[0, S(BACK)], [0.09, S(Object.assign({}, BACK, { gone: 1 }))], [0.22, S(TOP)], [0.45, S(DOWN)], [0.7, S(DOWN)], [1, G({})]], { cut: [0, 0.45] }),
          death: F.pose(12, [[0, G({ headPitch: -0.05 })], [0.3, S(Object.assign({}, SAT, { sink: 22, headPitch: 0.15 }))], [0.62, S(SAT)], [0.8, S(Object.assign({}, SAT, { headPitch: 0.3 }))], [1, S(Object.assign({}, SAT, { headPitch: 0.6, lean: 0.05 }))]]),
        };
      },
      LT: { title: 'A Flambeau of the Chain', lead: 'You search him. His face is only a man\'s.', label: 'A fallen Flambeau (search)' } });
  }

  // ---------------------------------------------------------------- a stave held upright in the right hand (the Lamplighter, Aurel Sant)
  const stave = (key, sprite, o) => make(Object.assign({ key, sprite, guard: (F) => ({ wpn: F.HOLD(F.SR(-6, 18, -14), [-0.04, 0.1, 0.99], 0), armL: F.LEFT(F.SL(-2, 14, -44)) }), walk: (F) => ({ wpn: F.HOLD(F.SR(-8, 14, -14), [-0.04, 0.05, 0.99], 0), armL: F.LEFT(F.SL(4, 6, -48)) }) }, o));

  // the Lamplighter: he draws with the lit end of it
  {
    const J = { root: [43, 84], neck: [43, 37], shR: [26, 42], shL: [62, 42], elbowR: [18, 64], elbowL: [69, 65], handR: [10, 57], handL: [65, 90], hipR: [36, 90], hipL: [51, 90], kneeR: [33, 118], kneeL: [55, 118], ankleR: [29, 150], ankleL: [59, 150] };
    stave('lamplighter', 'p92_lamplighter', { w: 75, cx: 43, J, hipZ: 74, faces: true, lathe: ['over-weapon0', 0, 37], grip: [10, 57, 9, 20],
      parts: robe(J, { cx: 43, head: [[43, 14, 43, 26, 13]], headMax: 36, hem: 139, hemMax: 141, foreR: [[18, 64, 12, 60, 7], [10, 57, 10, 56, 5]], foreL: [[69, 65, 69, 84, 7], [66, 88, 64, 95, 5]] }), ghosts: ghosts(J, 139),
      over: [['weapon', [[9, 2, 9, 5, 4], [9, 10, 9, 28, 9], [9, 32, 9, 40, 3.5], [9.3, 40, 11, 156, 2]]]], grips: [['weapon', 9.6, 50, 9.9, 64, 1.6, 8]], rig: { emit: (r, g, b) => r > 200 && g > 120 && b < 170 },
      moves(F) {
        const { S, G, TWO, HOLD } = F, T = (M, d, s, g) => TWO(M, d, s || 0, g || 20);
        const TIP = { ...T(F.SR(8, 26, -12), [-0.3, 0.75, -0.55], 24, -18), twC: 0.1, lean: 0.12, headPitch: 0.25, ...legs(0.3, 0.25, -0.25) };
        const SET = { ...T(F.SR(4, 24, -24), [-0.2, 0.5, -0.84], 36, -18), twC: 0.15, lean: 0.24, fwd: 4, headPitch: 0.35, ...legs(0.45, 0.45, -0.35) };
        const DRAG = { wpn: HOLD(F.SR(-12, -8, -26), [-0.32, -0.55, -0.78], 36), armL: F.LEFT(F.SL(4, 16, -36)), lean: 0.16, headPitch: 0.12 };
        const HIGH = { ...T(F.SR(12, 18, 20), [0, 0.05, 1], -10, -20), lean: -0.1, headPitch: -0.25, ...legs(0.2, 0.15, -0.2) };
        const LOW = { ...T(F.SR(14, 28, -16), [0.05, 0.8, -0.6], 14, -20), lean: 0.34, fwd: 8, headPitch: 0.3, ...legs(0.62, 0.62, -0.45) };
        const BACK = { ...T(F.SR(0, 6, -16), [-0.85, -0.3, -0.35], 10, 18), twC: 0.75, turn: -0.25, lean: 0.06, headPitch: 0.1, ...legs(0.3, 0.3, -0.3, 0.25) };
        const MID = { ...T(F.SR(10, 30, -18), [0.05, 0.92, -0.35], 14, -18), twC: 0, lean: 0.18, fwd: 4, headPitch: 0.15, ...legs(0.45, 0.45, -0.35) };
        const OVER = { ...T(F.SR(26, 20, -16), [0.85, 0.35, -0.35], 10, -18), twC: -0.7, turn: 0.25, lean: 0.16, fwd: 4, headPitch: 0.15, ...legs(0.5, 0.5, -0.4) };
        const DRAWN = { ...T(F.SR(2, 16, -16), [-0.95, 0, 0.3], -8, -34), twC: 0.05, lean: -0.08, ...legs(0.15, 0.2, -0.3) };
        const SHOVE = { ...T(F.SR(4, 34, -10), [-0.95, 0.05, 0.3], -8, -34), lean: 0.3, fwd: 9, headPitch: 0.15, ...legs(0.66, 0.6, -0.48) };
        const LEAN = { ...T(F.SR(8, 26, -10), [0.02, 0.05, 1], -6, 12), lean: 0.3, headPitch: 0.5, sink: 3, ...legs(0.25, 0.3, -0.2, 0.25) };
        return {
          plant: F.pose(10, [[0, G({})], [0.5, S(TIP)], [0.8, S(SET)], [1, S(SET)]]),
          draw: Object.assign(stride(F, DRAG), { period: 0.62 }),
          lift: F.pose(10, [[0, S(SET)], [0.6, S(HIGH)], [1, S(Object.assign({}, HIGH, { lean: -0.14 }))]]),
          flare: F.pose(8, [[0, S(HIGH)], [0.4, S(LOW)], [0.75, S(LOW)], [1, S(LOW)]], { cut: [0, 0.4] }),
          spent: F.pose(10, [[0, S(LOW)], [0.25, S(LEAN)], [0.8, S(LEAN)], [1, G({})]]),
          back: F.pose(10, [[0, G({})], [0.7, S(BACK)], [1, S(Object.assign({}, BACK, { twC: 0.85 }))]]),
          sweep: F.pose(10, [[0, S(BACK)], [0.4, S(MID)], [0.65, S(OVER)], [1, S(OVER)]], { cut: [0, 0.6] }),
          set: F.pose(6, [[0, G({})], [1, S(DRAWN)]]), push: F.pose(8, [[0, S(DRAWN)], [0.35, S(SHOVE)], [0.65, S(SHOVE)], [1, G({})]], { cut: [0, 0.35] }),
        };
      },
      LT: { title: 'The Lamplighter', lead: 'You search him. Everything he has on is scorched at the hem.', label: 'The Lamplighter, fallen (search)' } });
  }

  // Brother-Captain Aurel Sant: almost a service. His fire is a part of its own, and it sinks into its cage as he fails
  {
    const J = { root: [38, 84], neck: [38, 35], shR: [21, 41], shL: [56, 41], elbowR: [13, 64], elbowL: [63, 65], handR: [6, 56], handL: [58, 90], hipR: [31, 90], hipL: [46, 90], kneeR: [29, 118], kneeL: [50, 118], ankleR: [27, 151], ankleL: [54, 151] };
    stave('sant', 'p95_sant', { w: 69, cx: 38, J, hipZ: 74, hair: 4, sits: true, die: 4.2, lathe: [['over-weapon0', 18, 33], ['over-flame1', 0, 19]], grip: [6, 56, 5, 20],
      parts: robe(J, { cx: 38, head: [[38, 13, 38, 22, 9]], headMax: 27, plainBack: true, hem: 142, hemMax: 144, foreR: [[13, 64, 8, 60, 7], [6, 56, 6, 55, 5]], foreL: [[63, 65, 63, 84, 7], [59, 88, 57, 95, 5]] }), ghosts: ghosts(J, 142),
      over: [['weapon', [[5.5, 24, 5.5, 30, 6.5], [5.5, 33, 6, 40, 3], [6, 40, 8, 158, 2]]], ['flame', [[5.5, 0, 5.5, 14, 6]]]], grips: [['weapon', 5.8, 49, 6.2, 63, 1.6, 8]], rig: { emit: (r, g, b) => r > 215 && g > 140 && b < 170 },
      states: { Lo: { low: 1 } }, state: (e) => { try { return CHURCH223.fire(e) < CHURCH223.B.SANT.gutter ? 'Lo' : ''; } catch (err) { return ''; } },
      moves(F) {
        const { S, G, TWO, HOLD } = F, T = (M, d, s, g) => TWO(M, d, s || 0, g || 20);
        const HIGH = { ...T(F.SR(12, 14, 18), [-0.05, -0.1, 1], -14, -22), lean: -0.08, headPitch: -0.2, ...legs(0.14, 0.1, -0.14) };
        const FELL = { ...T(F.SR(14, 28, -14), [0.02, 0.93, -0.38], 20, -22), lean: 0.24, fwd: 6, headPitch: 0.2, ...legs(0.55, 0.5, -0.4) };
        const FALL = { ...T(F.SR(12, 28, 8), [0, 0.75, 0.66], 4, -22), lean: 0.08, fwd: 3, ...legs(0.4, 0.35, -0.3) };
        const LOW = { ...T(F.SR(2, 8, -22), [-0.9, -0.2, -0.3], 10, 20), twC: 0.65, turn: -0.2, lean: 0.12, headPitch: 0.25, ...legs(0.3, 0.35, -0.3, 0.3) };
        const PASS = { ...T(F.SR(10, 30, -22), [0.05, 0.95, -0.28], 14, -20), twC: 0, lean: 0.16, fwd: 3, headPitch: 0.15, ...legs(0.4, 0.4, -0.3) };
        const PAST = { ...T(F.SR(26, 18, -18), [0.9, 0.3, -0.2], 10, -20), twC: -0.65, turn: 0.2, lean: 0.12, headPitch: 0.1, ...legs(0.4, 0.4, -0.3) };
        const WIDE = (u) => ({ wpn: HOLD(F.SR(-20, 8, -6 + u), [-0.12, 0.02, 0.99], 0), armL: F.LEFT(F.SL(24, 10, -4 + u), [0.5, -0.4, -0.7]), lean: -0.06, headPitch: -0.22, ...legs(0.1, 0.06, -0.1, 0.06) });
        const BOW = { wpn: HOLD(F.SR(-6, 16, -14), [-0.04, 0.08, 0.99], 0), armL: F.LEFT(F.SL(-26, 24, -16)), lean: 0.4, headPitch: 0.55, ...legs(0.1, 0.08, -0.1, 0.08) };
        // "his hands open. His fire is out. He is waiting for it" (js/pilgrim95.js)
        const DARK = { wpn: HOLD(F.SR(-6, 20, -18), [-0.05, 0.12, 0.99], 0), low: 1 };
        const OPEN = { wpn: HOLD(F.SR(-2, 26, -34), [0, 1, 0], 0), armL: F.LEFT(F.SL(2, 26, -34)), low: 1, gone: 1, lean: 0.06, sink: 42, legL: { a: 0.35, k: 0.7, f: 0.1 }, legR: { a: 0.15, k: 0.6, f: 0 } };
        const DOWN = Object.assign({}, OPEN, { wpn: HOLD(F.SR(-8, 28, -30), [-0.7, 0.6, 0.2], 0), armL: F.LEFT(F.SL(-24, 26, -26)), gone: 0, lean: 0.3, headPitch: 0.45 });
        return {
          raise: F.pose(10, [[0, G({})], [0.6, S(HIGH)], [1, S(HIGH)]]), bring: F.pose(10, [[0, S(HIGH)], [0.25, S(FALL)], [0.45, S(FELL)], [0.75, S(FELL)], [1, G({})]], { cut: [0, 0.45] }),
          lower: F.pose(10, [[0, G({})], [0.65, S(LOW)], [1, S(LOW)]]), pass: F.pose(10, [[0, S(LOW)], [0.4, S(PASS)], [0.7, S(PAST)], [1, S(PAST)]], { cut: [0, 0.65] }),
          open: F.pose(10, [[0, G({})], [0.6, S(WIDE(0))], [1, S(WIDE(3))]]), bless: F.pose(8, [[0, S(WIDE(3))], [0.35, S(WIDE(12))], [1, S(WIDE(4))]]),
          bow: F.pose(12, [[0, G({})], [0.3, S(BOW)], [0.75, S(BOW)], [1, G({})]]),
          death: F.pose(16, [[0, G(DARK)], [0.18, S(Object.assign({}, DARK, { headPitch: -0.15, lean: -0.03, armL: F.LEFT(F.SL(-2, 14, -44)) }))], [0.45, S(DOWN)], [0.6, S(DOWN)], [0.75, S(Object.assign({}, OPEN, { headPitch: 0.4 }))], [1, S(Object.assign({}, OPEN, { headPitch: 0.35 }))]]),
        };
      },
      LT: { title: 'Brother-Captain Aurel Sant', lead: 'His hands are open.', label: 'Aurel Sant (search)' } });
  }

  // ---------------------------------------------------------------- the Nineteen: one man in front, and the rest of them behind him in one mass
  {
    const J = { root: [42, 88], neck: [42, 27], shR: [21, 33], shL: [62, 33], elbowR: [13, 58], elbowL: [70, 58], handR: [34, 53], handL: [54, 79], hipR: [32, 92], hipL: [52, 92], kneeR: [27, 122], kneeL: [58, 122], ankleR: [24, 150], ankleL: [61, 150] };
    make({ key: 'nineteen', sprite: 'p94_nineteen', w: 84, cx: 42, J, hipZ: 70, windT: 0.45, hair: 7, grip: [34, 53, 54, 79], step: 0.7,
      parts: [
        ['crowd', 'torso', [[6, 40, 8, 66, 9], [10, 24, 14, 16, 8], [24, 14, 26, 20, 7], [60, 14, 58, 20, 7], [72, 24, 66, 16, 8], [78, 40, 76, 66, 9], [16, 72, 20, 80, 6], [68, 72, 64, 80, 6]], { cap: 13, y: -11, back: 'mirror', pri: 1.15 }],
        ['head', 'head', [[41, 7, 41, 16, 10]], { ymax: 24, cap: 11, back: 'hair' }],
        ['torso', 'torso', [[42, 36, 42, 78, 17], [32, 32, 52, 32, 8]], { ymin: 22, ymax: 88, cap: 17, back: 'from', from: [31, 94, 52, 117], pri: 0.9 }],
        ['skirt', 'pelvis', [[42, 90, 42, 118, 22]], { ymin: 85, ymax: 123, cap: 16, back: 'from', from: [31, 94, 52, 117], pri: 0.95 }],
        ['armUR', 'armUR', [[20, 34, 13, 52, 8]], limbs({ cap: 7 })], ['armFR', 'armFR', [[12, 60, 28, 57, 6.5], [33, 52, 34, 56, 5]], limbs({ cap: 6 })],
        ['armUL', 'armUL', [[63, 34, 69, 52, 8]], limbs({ cap: 7 })], ['armFL', 'armFL', [[69, 58, 60, 74, 6.5], [55, 78, 54, 82, 5.5]], limbs({ cap: 6 })],
        ['thighR', 'thighR', [[30, 100, 27, 122, 9]], limbs({ ymin: 118, cap: 8, pri: 0.85 })], ['thighL', 'thighL', [[54, 100, 58, 122, 9]], limbs({ ymin: 118, cap: 8, pri: 0.85 })],
        ['shinR', 'shinR', [[26, 128, 23, 154, 10]], limbs({ ymin: 122, cap: 8 })], ['shinL', 'shinL', [[59, 128, 62, 154, 10]], limbs({ ymin: 122, cap: 8 })],
      ],
      ghosts: [['torso', 20, 34, 12, 60, 9], ['torso', 63, 34, 71, 60, 9], ['torso', 14, 60, 32, 56, 7], ['torso', 69, 60, 56, 80, 9], ['torso', 12, 62, 22, 78, 8], ['torso', 73, 62, 64, 82, 8], ['thighR', ...J.hipR, ...J.kneeR, 9], ['thighL', ...J.hipL, ...J.kneeL, 9]],
      over: [['weapon', [[36, 58, 50, 78, 2.6], [25, 50, 25, 70, 2.4], [26, 48, 32, 47, 2]]], ['hang', [[59, 86, 60, 121, 2.4]]]],
      rig: { hang: true, emit: (r, g, b) => b > 214 && b > r + 34 },
      // where his arms lay over the men behind him, the men go on: their own colours, from the same row nearer the edge, a little darker
      touch(m) {
        const K = m.K, W = m.W; m.parts.forEach((P, p) => { if (!/^ghost-torso/.test(P.name)) return; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const g = y * W + x + P.off; if (m.owner[g] !== p) continue; const left = x < m.W0 / 2, span = 9 * K, q = (left ? x : m.W0 - 1 - x) % (2 * span), t = Math.floor(q > span ? 2 * span - q : q), e = m.data[y * W + (left ? t : m.W0 - 1 - t)], c = e >>> 24 ? e : m.data[g]; if (c >>> 24) m.data[g] = (255 << 24 | ((c >> 16 & 255) * 0.72 | 0) << 16 | ((c >> 8 & 255) * 0.72 | 0) << 8 | ((c & 255) * 0.72 | 0)) >>> 0; else { m.owner[g] = -1; m.al[g] = 0; } m.thick[g] = Math.min(m.thick[g], 3 * K); } });
      },
      guard: (F) => ({ ...F.TWO(F.SR(12, 24, -18), [0.55, 0.2, -0.8], 0, 26), lean: 0.02, headPitch: 0.1 }),
      walk: (F) => ({ ...F.TWO(F.SR(12, 22, -20), [0.55, 0.2, -0.8], 0, 26) }),
      moves(F) {
        const { S, G, TWO } = F;
        const LEANT = { ...TWO(F.SR(2, 16, -34), [0.45, 0.85, 0.1], 0, 22), twC: 0.35, turn: -0.15, lean: -0.24, fwd: -3, headPitch: 0.1, ...legs(0.45, 0.2, -0.1, 0.5) };
        const HEAVE = { ...TWO(F.SR(14, 34, -8), [0.2, 0.97, -0.1], 0, 18), twC: -0.3, turn: 0.15, lean: 0.3, fwd: 8, headPitch: 0.2, ...legs(0.6, 0.55, -0.45) };
        const DIM = { ...TWO(F.SR(12, 20, -36), [0.55, 0.2, -0.8], 0, 22), lean: 0.22, headPitch: 0.6, sink: 6, ...legs(0.5, 0.9, 0.2, 0.7) };
        return {
          wind: F.pose(10, [[0, G({})], [0.7, S(LEANT)], [1, S(LEANT)]]), strike: F.pose(10, [[0, S(LEANT)], [0.45, S(HEAVE)], [0.65, S(HEAVE)], [1, G({})]], { cut: [0, 0.45] }),
          death: F.pose(12, [[0, G({})], [0.35, S(DIM)], [0.6, S(DIM)], [1, S(Object.assign({}, DIM, { sink: 34, lean: 0.35, headPitch: 0.8 }))]]),
        };
      },
      LT: { title: 'The Nineteen', lead: 'There is nobody here to search.', empty: 'A little cold light on the iron, going out.', label: 'Where the Nineteen stood (search)' } });
  }
})();
