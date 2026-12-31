// ============================================================
//  figs225a — Phase 225: two Hollows with moves for their own fights, as sheets for js/moves221.js. Painting pixels: x right,
//  y down. The Drowned Hollow (its rules: js/drowned225.js) and a Hollow of the Longest Night (js/longnight17.js).
//
//  "Hollows always do something: they walk their loop, or wash their plate, or set their table." "A Hollow is a person with the top
//  layer lifted off, and what is left underneath keeps working, the way a mill keeps turning when the miller has gone." (Book One,
//  l.4157.) So what both do nearly all the time is one household gesture, with nothing in the hands: `loop0` up for the Drowned (who
//  stand in water: the first eighteen, all on their feet), `gesture0` up for the Longest Night's, slower ("make as many as you can
//  be doing something different such as in life": the owner, 25 Dec 2026, 17:52). FIGS225A tells how many there are and their names.
//  The books' own:
//    0 plate   "washing a plate that had no dirt on it" (Book One, l.4093)
//    1 table   "he set it for four", then "stood behind it with his hands folded" (Book One, l.4095)
//    2 lamp    "touching the taper to the wick and waiting, and moving on" (Book One, l.4239)
//    3 coat    puts a coat over her arm, "setting something down and picking it up again" (Book One, l.5034)
//    4 pump    "with a rhythm so perfect it looked like clockwork" (Book One, l.1777)
//    5 basket  a hand into a basket and out, "Taking two loaves and the small one" (Book Four, Part One, l.1166)
//    6 argue   a hand lifted "to make a point in an argument", then the wait, "politely" (Book One, l.4093)
//   18 count   sitting, the legs out: four on a knee, "And stopping. And beginning again." (Book Four, Part One, l.1176)
//   19 hands   "twisting her hands in her lap" (Book Three, Part One, l.1573); the kneeling is ours
//   20 rock    sitting on the ground, "very slightly, forward and back" (Book Three, Part Three, l.369)
//  The owner's approved list (Phase 220, 15: "pumping, carding, setting down a cup and picking it up"): 16 card, two hand cards drawn
//  across each other; 17 cup, set down, let go, and picked up again. And what anybody in the Reach does of a day, all [PROPOSED]:
//  7 knock (at a door, and waits), 8 sweep, 9 knead, 10 child (rocked, turning slowly from side to side), 11 wave (someone off, from
//  a gate), 12 chop, 13 sow (from the hip), 14 stir, 15 brush (the hair), 21 sew (sitting, one knee up). No two take the same time or rest at the
//  same place, so a room of them never moves together.
//  The Drowned Hollow has something else in it. When that wakes the mouth is open, the eyes are lit and the arms are thrown
//  about by a thing that does not know how arms work; when it does not, the mouth is shut and the arms are a person's.
//  Poses, timings and the thing's own look (the breath, with the painting's mouth in it several times over) are [PROPOSED].
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.robe && typeof PAINTFOLK !== 'undefined') (() => {
  const { make } = MOVES221, abgr = (c) => (255 << 24 | (c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16) >>> 0;
  const hash = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), e = (t) => t * t * (3 - 2 * t), u = e(x - X), v = e(y - Y), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };

  // ---------------------------------------------------------------- the hands
  // Drawn here in each painting's own skin, for no painting shows them at work: a few bones each, [x0, y0, x1, y1, r0, r1] in
  // painting pixels from the wrist, the right hand with its thumb to his left (the left is the same turned about); the last lies
  // on top. `up`: it keeps the chest's way up, whatever the forearm does; otherwise it follows the forearm.
  const HANDS = {
    hang: { bones: [[0, -1, 0.2, 6.5, 2.1, 3], [-2.5, 7, -2.8, 13, 1, 0.8], [-1, 8, -1.2, 15.4, 1.15, 0.85], [0.8, 8.4, 0.6, 16.6, 1.15, 0.85], [2.3, 8, 2.3, 15.2, 1.1, 0.85], [2, 2.6, 4, 7, 1.2, 1], [4, 7, 3.8, 10.4, 1, 0.8]] },
    flat: { bones: [[0, -1, 0, 6.5, 2.2, 3.2], [-2.7, 7, -2.7, 14, 1.1, 0.9], [-0.9, 8, -0.9, 16.4, 1.2, 0.9], [0.9, 8, 0.9, 17, 1.2, 0.9], [2.6, 7.6, 2.7, 15.6, 1.2, 0.9], [2.2, 2.6, 5, 6.6, 1.3, 1.1], [5, 6.6, 5.6, 10, 1.1, 0.8]] },
    fist: { bones: [[0, -1, 0.2, 5, 2.2, 3.4], [-2.8, 5.4, -2.6, 9, 1.4, 1.2], [-1, 6, -0.9, 10, 1.45, 1.25], [0.9, 6, 0.9, 10, 1.45, 1.25], [2.7, 5.6, 2.6, 9.2, 1.4, 1.2], [3, 3, 3.6, 6, 1.4, 1.3], [3.6, 6, 0.6, 7.6, 1.3, 1.1]] },
    pinch: { only: 'R', bones: [[0, -1, 0.2, 5, 2.2, 3.2], [-2.7, 5.4, -2.2, 9, 1.3, 1.1], [-1, 6, -0.4, 10, 1.4, 1.2], [0.8, 6.2, 1.2, 10.4, 1.4, 1.2], [2.2, 6, 3.6, 10.4, 1.2, 1], [3.6, 10.4, 3, 14.6, 1, 0.8], [2.6, 3, 5, 7.6, 1.3, 1.1], [5, 7.6, 3.6, 14, 1.1, 0.8]] },
    cup: { only: 'L', up: true, bones: [[0, 1, 0, -6, 2.3, 3.1], [-2.5, -6.6, -3.1, -12.6, 1.1, 0.9], [-0.9, -7.6, -1.1, -15, 1.2, 0.9], [0.9, -7.8, 1, -15.8, 1.2, 0.9], [2.5, -7, 3, -14.2, 1.15, 0.9], [2.2, -2.6, 5.2, -5.6, 1.3, 1.1], [5.2, -5.6, 6.2, -9.4, 1.1, 0.8]] },
    // the thing's: the painted claws. Hooked, following the forearm; and hung from the wrist like washing
    claw: { nails: true, bones: [[0, -1, 0, 6, 2, 3], [-2.6, 6, -5.2, 10.4, 1.1, 1], [-5.2, 10.4, -5.4, 15.6, 1, 0.6], [-1, 7, -2, 13, 1.15, 1], [-2, 13, -2.4, 19.4, 1, 0.6], [0.8, 7.4, 1.6, 13.6, 1.15, 1], [1.6, 13.6, 1.2, 20.4, 1, 0.6], [2.4, 6.6, 5, 11.6, 1.1, 1], [5, 11.6, 5, 18, 1, 0.6], [2.2, 2.4, 6.4, 5, 1.2, 1], [6.4, 5, 7.6, 10, 1, 0.6]] },
    limp: { up: true, nails: true, bones: [[0, -1.6, 0.4, 5.6, 2, 2.9], [-2.2, 6, -3.4, 12, 1, 0.9], [-3.4, 12, -2.8, 16.4, 0.9, 0.6], [-0.8, 7, -1.4, 14, 1.1, 0.95], [-1.4, 14, -0.8, 19.4, 0.95, 0.6], [1, 7, 1, 14.6, 1.1, 0.95], [1, 14.6, 1.6, 20.2, 0.95, 0.6], [2.6, 6.4, 3.4, 13, 1.05, 0.9], [3.4, 13, 3.8, 17.8, 0.9, 0.6], [2, 2, 4.6, 6.6, 1.15, 1], [4.6, 6.6, 4.6, 10.6, 1, 0.6]] },
  };
  const names = (list) => list.reduce((o, k, i) => (o[k] = i, o), {});
  // each page holds one arm's hands side by side; a part's `off` brings its own back to the wrist
  function drawHands(m, J, list, skin, size) {
    const K = m.K, W = m.W;
    for (const S of ['R', 'L']) {
      const p0 = m.parts.findIndex((P) => P.name.startsWith('over-' + list[0] + S)), page = m.parts[p0].off, side = S === 'R' ? 1 : -1; let X = 2;
      for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * W + x + page; if (m.owner[i] === p0) { m.owner[i] = -1; m.al[i] = 0; } }
      list.forEach((kind, n) => { if (HANDS[kind].only && HANDS[kind].only !== S) return;
        const h = HANDS[kind], bones = h.bones.map((b) => b.map((v) => v * (size || 1))); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x0, y0, x1, y1, r0, r1] of bones) { a = Math.min(a, side * x0 - r0, side * x1 - r1); b = Math.max(b, side * x0 + r0, side * x1 + r1); c = Math.min(c, y0 - r0, y1 - r1); d = Math.max(d, y0 + r0, y1 + r1); }
        let p = p0; if (n) { p = m.parts.length; m.parts.push({ name: 'hand-' + kind + S, bone: kind + S, segs: [], o: { back: 'mirror', ghost: true }, off: 0, cap: 8 }); }
        const wx = X + Math.ceil(-a * K), wy = Math.round(J['hand' + S][1] * K); X = wx + Math.ceil(b * K) + 2; if (X > m.W0) throw new Error('hands: no room for ' + kind);
        m.parts[p].cap = 8; m.parts[p].off = page + wx - Math.round(J['hand' + S][0] * K);
        for (let y = Math.floor(c * K); y <= d * K; y++) for (let x = Math.floor(a * K); x <= b * K; x++) {
          const px = (x + 0.5) / K, py = (y + 0.5) / K; let hit = null;
          bones.forEach(([x0, y0, x1, y1, r0, r1], q) => { x0 *= side; x1 *= side; const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy))), r = r0 + (r1 - r0) * t, ex = px - x0 - dx * t, ey = py - y0 - dy * t, e = Math.hypot(ex, ey) / r; if (e <= 1) hit = [ex / r, ey / r, e, r, q, t]; });
          if (!hit) continue; const [ex, ey, e, r, q, t] = hit, Y = wy + y; if (Y < 0 || Y >= m.H) continue;
          const lit = 0.62 - 0.34 * ex - 0.2 * ey - (e > 0.72 ? 0.34 : 0) - (q && t > 0.72 ? 0.1 : 0) + (hash(x, y, n + 7) - 0.5) * 0.2, i = Y * W + page + wx + x;
          m.owner[i] = p; m.al[i] = 1; m.data[i] = abgr(h.nails && q && bones[q + 1] === undefined && t > 0.9 ? skin[1] : skin[Math.max(0, Math.min(skin.length - 1, Math.floor(lit * skin.length)))]); m.thick[i] = Math.max(1, Math.sqrt(Math.max(0, 1 - e * e)) * r * K * 0.95);
        }
      });
    }
  }
  const handRig = (list) => ['R', 'L'].flatMap((S) => list.map((k, i) => (HANDS[k].up ? [k + S, S, i, 1, 0] : [k + S, S, i])));

  // the channels a pose is told in besides the kit's own: which hand each arm shows and which face (a weight each, so a change falls
  // half way between two poses), how far his shoulders are drawn up, and which way his right elbow points
  const EXTRA = ['rise', 'ex', 'ey', 'ez'].concat(...['r', 'l', 'f'].map((k) => [0, 1, 2, 3, 4, 5, 6].map((i) => k + i)));
  const most = (q, k) => { let b = 0, w = 0; for (let i = 0; i < 7; i++) if ((q[k + i] || 0) > w + 1e-6) { w = q[k + i]; b = i; } return b; };
  function wider(F) {
    F.fig.NUM = F.fig.NUM.concat(EXTRA); const base = F.fig.poseFn;
    F.fig.poseFn = (q) => { const f = base(q); return (animate, phase, o) => { const P = f(animate, phase, o); P.signR = most(q, 'r'); P.signL = most(q, 'l'); P.face = most(q, 'f'); P.breath = q.rise || 0; if (q.ex || q.ey || q.ez) P.wpn = Object.assign({}, P.wpn, { pole: MOVES203.engine.N3([q.ex, q.ey, q.ez]) }); return P; }; };
  }
  // where a gesture rests, its pictures are one picture, painted once (js/moves203.js getFrame)
  function rests(F) {
    for (const k in F.MOVES) { const mv = F.MOVES[k], seen = new Map(); if (mv.n < 3) continue; mv.same = Array.from({ length: mv.n }, (_, i) => { const q = MOVES203.engine.poseAt(mv, i / (mv.loop ? mv.n : mv.n - 1), F.fig), t = JSON.stringify(q, (_k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)); if (!seen.has(t)) seen.set(t, i); return seen.get(t); }); }
  }
  const legs = (a, k, b, j, f, g) => ({ legL: { a, k, f: f || 0 }, legR: { a: b, k: j == null ? k : j, f: g || 0 } });
  // a pose: q the body; r and l each [hand, to his left, forward, up] from that shoulder as it is in this pose; pr and pl the elbows
  const poser = (F, kinds) => { const N = names(kinds), DOWN = [0, 0, -1]; return (q, r, l, pr, pl) => {
    const B = F.B, s = Math.sin(q.lean || 0), c = Math.cos(q.lean || 0), t = q.twC || 0, at = (side, h) => [(q.sway || 0) + side * B.shW * Math.cos(t) + h[1], (q.fwd || 0) + s * B.torso + side * B.shW * Math.sin(t) + h[2], B.hipZ + c * B.torso - 3 + (q.rise || 0) + h[3]], e = pr || [-0.55, -0.25, -0.8];
    return Object.assign({ base: 'stand', f0: 1 }, legs(0.05, 0.06, -0.05), q, { ['r' + N[r[0]]]: 1, ['l' + N[l[0]]]: 1, ex: e[0], ey: e[1], ez: e[2], wpn: F.HOLD(at(-1, r), DOWN, 0), armL: F.LEFT(at(1, l), pl || [0.55, -0.25, -0.8]) }); }; };

  // ---------------------------------------------------------------- the household: the same for both, `slow` times as long
  const NAMES = ['plate', 'table', 'lamp', 'coat', 'pump', 'basket', 'argue', 'knock', 'sweep', 'knead', 'child', 'wave', 'chop', 'sow', 'stir', 'brush', 'card', 'cup', 'count', 'hands', 'rock', 'sew'], STANDING = 18;
  const HUDDLE = legs(2.4, 2.6, 2.32, 2.54);   // on the ground, the knees drawn up
  function household(F, P, name, slow, count) {
    const out = {}, put = (i, n, period, keys, x) => { if (i < count) out[name + i] = Object.assign({ n, loop: true, period: period * slow, keys }, x); }, loop = (keys) => keys.concat([[1, keys[0][1]]]), turn = (n, f) => Array.from({ length: n + 1 }, (_, i) => [i / n, f(i / n * 2 * Math.PI)]);
    const REST = (o) => P(Object.assign({ headPitch: 0.08 }, o), ['hang', -6, 4, -49.4], ['hang', 6, 3, -49.4]);
    // the plate held up on its edge in the left hand, the right going round it; then tilted to the light, and round again
    const HOLD = ['cup', -10, 26, -27], wipe = (a) => P({ lean: 0.1, headPitch: 0.42, headYaw: -0.06, twC: 0.05 }, ['flat', 10 + 9 * Math.cos(a), 27, -21 + 8 * Math.sin(a)], HOLD), LOOK = P({ lean: 0.03, headPitch: 0.24, twC: -0.08, headYaw: -0.05 }, ['flat', 4, 20, -34], ['cup', -13, 27, -17]), wash = [];
    for (let i = 0; i <= 8; i++) wash.push([i / 8 * 0.62, wipe(Math.PI / 2 - i / 8 * 4 * Math.PI)]);
    put(0, 14, 4.2, loop(wash.concat([[0.74, LOOK], [0.88, LOOK]])), { lin: true });
    // a pile held against the body in the crook of the left arm; the right hand lays from it, four places, left to right; then the hands are folded
    const PILE = ['flat', -16, 17, -27], take = (t) => P({ lean: 0.06, headPitch: 0.3, twC: t }, ['pinch', 14, 21, -24], PILE), lay = (x, f, t) => P({ lean: 0.4, headPitch: 0.24, headYaw: -t * 0.6, twC: t, fwd: 3 }, ['flat', x, f, -33], PILE), FOLD = P({ lean: 0, headPitch: 0.12 }, ['fist', 13, 15, -46], ['flat', -14, 18, -45]);
    put(1, 16, 7.6, loop([[0, FOLD], [0.125, FOLD], [0.1875, take(0.1)], [0.25, lay(32, 34, 0.36)], [0.3125, lay(32, 34, 0.36)], [0.375, take(0.1)], [0.4375, lay(16, 41, 0.14)], [0.5, take(0)], [0.5625, lay(-1, 43, -0.12)], [0.625, take(-0.05)], [0.6875, lay(-22, 34, -0.36)], [0.75, lay(-22, 34, -0.36)], [0.875, FOLD]]));
    // the taper up to a wick above the eyes, the left hand round it; waits for it to take; lowers it, and goes on to the next
    const LOW = P({ headPitch: 0.1, twC: 0.02 }, ['pinch', 2, 24, -22], ['hang', 6, 4, -49]), UP = (o, u) => P(Object.assign({ headPitch: -0.14, headYaw: 0.28, lean: 0.04, twC: 0.1 }, o), ['pinch', -4, 29, 12 + u], ['cup', -25, 29, 2]), PAST = P({ headPitch: -0.02, twC: -0.12 }, ['pinch', 0, 28, -10], ['hang', 3, 12, -45]);
    put(2, 12, 5.4, loop([[0, LOW], [0.2, UP({}, 0)], [0.27, UP({ headPitch: -0.24 }, 3)], [0.64, UP({ headPitch: -0.24 }, 3)], [0.74, UP({}, 0)], [0.88, PAST]]));
    // the left arm held across for it; the right hand brings the coat over, lays it, smooths it down, and lifts it off again
    const ARM = ['flat', -21, 19, -29], PEG = P({ twC: -0.22, headPitch: 0.02, headYaw: 0.16 }, ['fist', -9, 23, 8], ['hang', 6, 6, -48.6]), OVER = P({ twC: 0.12, headPitch: 0.28, lean: 0.04 }, ['fist', 16, 30, -8], ARM), LAID = P({ twC: 0.16, headPitch: 0.4, lean: 0.06 }, ['flat', 26, 27, -23], ARM), SMOOTH = P({ twC: 0.06, headPitch: 0.42, lean: 0.06 }, ['flat', 11, 28, -27], ARM);
    put(3, 14, 5.8, loop([[0, PEG], [0.18, OVER], [0.3, LAID], [0.44, SMOOTH], [0.54, LAID], [0.66, SMOOTH], [0.78, SMOOTH], [0.88, OVER]]));
    // both hands on the handle; up, and down with the weight behind it; every stroke the same
    const PU = P({ lean: 0.04, headPitch: 0.1, ...legs(0.24, 0.16, -0.2, 0.12) }, ['fist', 11, 32, 8], ['fist', -13, 32, 2]), PD = P({ lean: 0.46, headPitch: 0, fwd: 2, ...legs(0.42, 0.56, -0.1, 0.4) }, ['fist', 11, 24, -38], ['fist', -13, 24, -44]);
    put(4, 10, 1.7, [[0, PU], [0.5, PD], [1, PU]]);
    // a basket on the left arm; one loaf out and given, another, and the small one
    const BASKET = ['fist', -7, 21, -29], IN = P({ lean: 0.16, headPitch: 0.4, headYaw: -0.16, twC: 0.24 }, ['flat', 25, 20, -33], BASKET), GIVE = (h, x, u, t) => P({ lean: 0.08, headPitch: 0.04, headYaw: 0.14, twC: t }, [h, x, 38, u], BASKET);
    put(5, 12, 5.1, loop([[0, IN], [0.17, GIVE('flat', -20, -8, -0.24)], [0.33, IN], [0.5, GIVE('flat', -14, -8, -0.2)], [0.66, IN], [0.8, GIVE('pinch', -4, -16, -0.04)], [0.9, GIVE('pinch', -4, -16, -0.04)]]));
    // the finger goes up; two beats of it; then the wait for the other to finish, which is as long
    const POINT = (f, u, o) => P(Object.assign({ lean: 0.03, headPitch: -0.04, headYaw: -0.12, twC: 0.12 }, o), ['pinch', -8, f, u], ['hang', 5, 5, -49]), WAIT = REST({ headPitch: 0.04, headYaw: -0.22, sway: 1 });
    put(6, 12, 6.3, loop([[0, WAIT], [0.17, POINT(22, 20)], [0.25, POINT(30, 5, { lean: 0.1 })], [0.33, POINT(22, 20)], [0.42, POINT(30, 5, { lean: 0.1 })], [0.5, POINT(24, 14)], [0.67, WAIT]]));
    // three knocks, and the hand comes down, and the head goes to one side to hear if anyone is coming
    const RAP = (f) => P({ lean: 0.08, headPitch: 0.04, twC: 0.14 }, ['fist', 3, f, 11], ['hang', 5, 5, -49]), HEAR = REST({ headPitch: 0.14, headYaw: 0.42, lean: 0.08 });
    put(7, 14, 4.7, loop([[0, REST()], [0.0714, RAP(24)], [0.143, RAP(37)], [0.214, RAP(25)], [0.286, RAP(37)], [0.357, RAP(25)], [0.429, RAP(37)], [0.57, HEAR], [0.9, HEAR]]), { lin: true });
    // the broom: the left hand low, the whole back going with it
    const SW = (t, r, l, w) => P({ lean: 0.36, headPitch: 0.16, headYaw: -t * 0.3, twC: t, turn: -t * 0.55, sway: w, ...legs(0.34, 0.34, -0.28, 0.2) }, ['fist', r, 24, -6], ['fist', l, 28, -36]);
    put(8, 10, 2.3, loop([[0, SW(0.5, 14, 14, 7)], [0.4, SW(-0.5, -12, -38, -7)], [0.55, SW(-0.5, -12, -38, -7)]]));
    // the heels of both hands down into it and away; folded back; a quarter round
    const PUSH = (t) => P({ lean: 0.66, fwd: 5, headPitch: -0.1, twC: t, ...legs(0.46, 0.4, -0.3, 0.06) }, ['flat', 9, 34, -36], ['flat', -9, 34, -36]), DRAW = (t) => P({ lean: 0.3, fwd: 1, headPitch: 0.2, twC: t, ...legs(0.36, 0.4, -0.2, 0.12) }, ['fist', 8, 24, -26], ['fist', -8, 24, -26]);
    put(9, 10, 2.7, loop([[0, DRAW(0)], [0.25, PUSH(0.06)], [0.5, DRAW(0.12)], [0.75, PUSH(-0.1)]]));
    // a child in the crook of the left arm, and the slow turn from side to side with it
    put(10, 12, 4.9, turn(4, (a) => P({ turn: 0.42 * Math.sin(a), sway: 4 * Math.sin(a), lean: 0.02, headPitch: 0.42, headYaw: -0.34, twC: -0.06 }, ['flat', 23, 22, -25], ['flat', -20, 20, -15 + 2 * Math.cos(2 * a)])));
    // somebody going away down a road: the arm right up, three times across, and then only looking after them
    const GATE = ['fist', 3, 29, -27], WAVE = (x, y) => P({ lean: 0.05, headPitch: -0.12, twC: 0.04, headYaw: y }, ['flat', x, 8, 44], GATE), GONE = P({ lean: 0.1, headPitch: -0.04 }, ['fist', -3, 29, -27], GATE);
    put(11, 14, 5.6, loop([[0, GONE], [0.143, WAVE(-24, 0.06)], [0.214, WAVE(8, 0)], [0.286, WAVE(-24, 0.06)], [0.357, WAVE(8, 0)], [0.429, WAVE(-24, 0.06)], [0.5, WAVE(8, 0)], [0.64, GONE]]));
    // no axe: up over the head, down between the feet, and a breath
    const HIGH = P({ lean: -0.14, headPitch: -0.12, ...legs(0.2, 0.12, -0.2, 0.12) }, ['fist', 14, 2, 42], ['fist', -14, -2, 42]), HIT = P({ lean: 0.74, fwd: 4, headPitch: -0.1, ...legs(0.5, 0.74, -0.06, 0.5) }, ['fist', 14, 34, -36], ['fist', -14, 32, -38]), LIFT = P({ lean: 0.1, headPitch: 0.16, ...legs(0.24, 0.24, -0.16, 0.16) }, ['fist', 12, 28, -18], ['fist', -13, 26, -24]);
    put(12, 12, 3.4, loop([[0, LIFT], [0.25, HIGH], [0.38, HIGH], [0.5, HIT], [0.7, HIT]]));
    // from the apron gathered at the left hip, and out in a half circle at every step
    const APRON = ['fist', -9, 17, -35], SOW = (h, x, f, u, t, k) => P({ lean: 0.1, headPitch: 0.12, twC: t, headYaw: t * 0.4, ...(k ? legs(0.34, 0.24, -0.3, 0.1) : legs(-0.24, 0.12, 0.3, 0.22)) }, [h, x, f, u], APRON);
    put(13, 10, 3.1, loop([[0, SOW('fist', 27, 19, -34, 0.34, 0)], [0.25, SOW('flat', 6, 42, -10, 0, 1)], [0.45, SOW('flat', -34, 22, 2, -0.5, 1)], [0.6, SOW('flat', -34, 20, -6, -0.5, 1)]]));
    // a big pot, and the other hand on the hip
    put(14, 10, 2.9, turn(8, (a) => P({ lean: 0.34 + 0.05 * Math.sin(a), headPitch: 0.2, twC: 0.12 * Math.cos(a), sway: 2 * Math.cos(a), ...legs(0.14, 0.12, -0.14, 0.1) }, ['fist', 10 + 14 * Math.cos(a), 32 + 8 * Math.sin(a), -24 + 3 * Math.sin(a)], ['fist', 2, 0, -37], null, [1, -0.3, 0])), { lin: true });
    // from the crown down past the shoulder, the head held over to it
    const BR = (f, u, x) => P({ headYaw: 0.24, headPitch: 0.16, twC: -0.08 }, ['fist', x, f, u], ['flat', -16, 21, -4]);
    put(15, 10, 2.5, loop([[0, BR(10, 30, 2)], [0.5, BR(17, -8, -7)], [0.65, BR(24, -8, -12)], [0.82, BR(22, 18, -12)]]));
    // the cards: laid one on the other, drawn apart across him, the upper lifted over and laid on again
    const CARD = (r, l, h, w) => P({ lean: 0.14, headPitch: 0.36, twC: w, sway: 8 * w }, ['fist', r, 29, -17 + h], ['fist', l, 26, -24], [-0.9, -0.1, 0.1], [0.9, -0.1, 0]);
    put(16, 10, 2.0, loop([[0, CARD(23, -21, 0, 0.12)], [0.45, CARD(-14, 9, 0, -0.14)], [0.55, CARD(-14, 9, 3, -0.14)], [0.78, CARD(6, -8, 15, 0)]]));
    // the cup at the lips; down on the board, and let go; the hand comes away, and goes back for it
    const SIP = P({ headPitch: -0.12, lean: -0.02, twC: 0.06 }, ['fist', 13, 19, 13], ['hang', 6, 4, -49]), CUP = (h, f, u) => P({ lean: 0.36, headPitch: 0.1, twC: 0.12, fwd: 2 }, [h, 0, f, u], ['hang', 5, 8, -48]), LEFT = REST({ headPitch: 0.3, headYaw: 0.1 });
    put(17, 12, 6.7, loop([[0, SIP], [0.16, SIP], [0.33, CUP('fist', 42, -31)], [0.42, CUP('flat', 36, -24)], [0.54, LEFT], [0.72, LEFT], [0.84, CUP('fist', 42, -31)]]));
    // sitting on the ground (there is no bench where they are): the legs out before them, for the one who counts
    const SIT = (o) => Object.assign({ lean: 0.16, headPitch: 0.4, ...legs(1.8, 0.66, 1.76, 0.58) }, o), KNEE = ['flat', -4, 38, -23], TAP = (u) => P(SIT({ headPitch: 0.44 - u * 0.012 }), ['flat', 2, 38, -23 + u], KNEE), tap = [];
    for (let i = 0; i < 4; i++) tap.push([i / 7, TAP(0)], [(i + 0.5) / 7, TAP(9)]);
    put(18, 14, 4.4, loop(tap.concat([[4 / 7, TAP(0)], [0.93, TAP(0)]])), { lin: true });
    // kneeling
    put(19, 8, 2.1, turn(4, (a) => P({ lean: 0.24, headPitch: 0.42, sway: 0.8 * Math.sin(a), ...legs(0.12, 1.66, 0.06, 1.62) }, ['fist', 14 + 3 * Math.sin(a), 21 + 3 * Math.cos(a), -30 + 4 * Math.cos(a)], ['fist', -12 + 3 * Math.sin(a), 21 - 3 * Math.cos(a), -30 - 4 * Math.cos(a)])));
    // on the ground, the arms round the knees
    put(20, 8, 3.7, turn(2, (a) => P({ lean: 0.2 - 0.17 * Math.cos(a), headPitch: 0.3, ...HUDDLE }, ['hang', 7, 34 - 26 * Math.sin(0.2 - 0.17 * Math.cos(a)), -19], ['hang', -5, 33 - 26 * Math.sin(0.2 - 0.17 * Math.cos(a)), -21])));
    // sitting, one knee up and the other leg out: the needle in, through, and out to the length of the thread
    const CLOTH = ['cup', -13, 24, -20], SEWS = (o) => SIT(Object.assign(legs(2.4, 2.6, 1.42, 0.15), o)), DRAWN = P(SEWS({ headPitch: 0.26, headYaw: 0.12, twC: -0.2 }), ['pinch', -24, 24, 14], CLOTH), PRICK = P(SEWS({ headPitch: 0.46, twC: 0.04 }), ['pinch', 9, 26, -14], CLOTH);
    put(21, 10, 3.9, loop([[0, PRICK], [0.2, PRICK], [0.5, DRAWN], [0.62, DRAWN]]));
    return out;
  }

  // ---------------------------------------------------------------- the Drowned Hollow
  // The painting is the thing awake: mouth open, eyes lit, both arms reaching out of the picture and much foreshortened. A person
  // washing a plate cannot be made of those arms, so both are drawn afresh at their true length out of the same painting: the
  // sleeve from the folds of its shirt, the bare forearm from its bare shin. The calm face is the painted one with the mouth closed over.
  const SHUT = { a: 0xae9b9e, b: 0x998e90, c: 0x857d83, n: 0x7d7677, d: 0x736b71, e: 0x63565b, f: 0x4f4640, g: 0x35302e, h: 0x2a231e, r: 0x40322f, t: 0x74625f, w: 0x8d797c };
  const FACE = { x: 32, y: 14, rows: ['edcndedncncf..', 'fdcttettdcef..', 'fedgrgrgdneg..', 'gedetwteddfh..', 'gfdefefedeg...', '.gebabndegh...', '.hfdndefgh....', '.hgfffgghh....'] };
  function shutFace(sp) {
    const d = sp.data.slice(), w = sp.w, set = (x, y, c) => { d[y * w + x] = abgr(c); };
    FACE.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (SHUT[row[i]] != null) set(FACE.x + i, FACE.y + j, SHUT[row[i]]); });
    for (const [y, from, k] of [[22, 28, 0.66], [23, 27, 0.78], [24, 28, 0.9], [25, 29, 0.95]]) for (let x = 33; x < 43; x++) { const c = sp.data[from * w + x]; d[y * w + x] = (255 << 24 | ((c >> 16 & 255) * k | 0) << 16 | ((c >> 8 & 255) * k | 0) << 8 | ((c & 255) * k | 0)) >>> 0; }
    set(35, 8, 0x746c70); set(36, 8, 0x5d555a); set(42, 9, 0x6e666a); set(43, 9, 0x665d62);   // and nothing alight in the eyes
    return PAINTFOLK.enlarge(Object.assign({}, sp, { data: d })).data;
  }
  const J = { root: [38, 64], neck: [38, 25], shR: [23, 31], shL: [53, 31], elbowR: [15, 57], elbowL: [61, 57], handR: [11, 81], handL: [65, 81], hipR: [31, 70], hipL: [45, 70], kneeR: [31, 112], kneeL: [46, 112], ankleR: [33, 150], ankleL: [47, 149] };
  const KINDS = ['hang', 'flat', 'fist', 'pinch', 'cup', 'claw', 'limp'];
  // the breath, on the page of the shut face, under it: [bone, its foot on that page, how wide at foot and head, how high, holes, loose from the mouth, mouths in it]
  const BREATH = [['breath2', [10, 62], 1.6, 3.4, 20, 0.12, 0, []], ['breath3', [32, 92], 2.2, 8, 46, 0.2, 0, [[0.62, 0.1]]], ['breath4', [64, 92], 2, 13, 56, 0.3, 0.02, [[0.45, -0.25], [0.66, 0.4], [0.82, -0.2]]], ['breath5', [22, 158], 9, 17, 58, 0.5, 0.24, [[0.5, 0.35], [0.74, -0.35]]], ['breath6', [64, 158], 12, 19, 62, 0.66, 0.46, []]];
  function breathOut(m, page, sp) {
    const K = m.K, W = m.W, ink = [0x14100d, 0x211a17, 0x2a231e, 0x3b3737, 0x4b4244, 0x63565b];
    BREATH.forEach(([bone, [fx, fy], w0, w1, high, holes, loose, mouths], n) => {
      const p = m.parts.length; m.parts.push({ name: bone, bone, segs: [], o: { back: 'mirror', ghost: true, eye: true }, off: page, cap: 9 * K });
      const at = (t) => [fx + Math.sin(t * 5.2 + n) * w1 * 0.34 * t, (w0 + (w1 - w0) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2)) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1)];
      for (let y = 0; y < high * K; y++) { const t = y / (high * K); if (t < loose * 0.7) continue; const [cx, half] = at(t), Y = Math.floor(fy * K) - y; if (Y < 0 || Y >= m.H) continue;
        for (let x = Math.floor((cx - half * 1.4) * K); x < (cx + half * 1.4) * K; x++) { if (x < 0 || x >= m.W0) continue; const i = Y * W + x + page, u = (x / K - cx) / half; if (Math.abs(u) > 1.4 || m.owner[i] >= 0) continue; const edge = Math.abs(u) - 0.7 * (noise(x / 9, Y / 9, n + 3) - 0.45) - 0.25 * (noise(x / 3, Y / 4, n + 9) - 0.5); if (edge > 0.86) continue;
          const wisp = 0.62 * noise(x / 7 + 3 * Math.sin(Y / 11), Y / 13, n + 21) + 0.38 * noise(x / 3.2, Y / 6, n + 31); if (wisp < (t < loose * 1.7 ? holes + 0.45 * (1 - (t / loose - 0.7)) : holes) * (0.55 + 0.75 * Math.min(1, Math.abs(u)))) continue;
          const c = ink[Math.max(0, Math.min(5, Math.floor(noise(x / 5, Y / 8, n + 40) * 3.2 + noise(x / 2, Y / 3, n + 50) * 1.2 + (edge > 0.55 ? 1.3 : 0) - 0.7)))]; m.owner[i] = p; m.al[i] = 1; m.data[i] = abgr(c); m.thick[i] = Math.max(1.5, half * K * 0.5 * Math.sqrt(Math.max(0.05, 1 - Math.min(1, u * u)))); } }
      // what it is made of: the painted mouth, several times over
      for (const [t, u] of mouths) { const [cx, half] = at(t), X = Math.round((cx + u * half) * K) - 7, Y = Math.round((fy - t * high) * K) - 8; for (let y = 0; y < 20; y++) for (let x = 0; x < 15; x++) { const ex = (x - 7) / 7.5, ey = (y - 9.5) / 10; if (ex * ex + ey * ey > 1) continue; const i = (Y + y) * W + X + x + page; if (m.owner[i] !== p) continue; const c = m.data0[(26 + y) * W + 67 + x], k = ex * ex + ey * ey > 0.55 ? 0.62 : 0.85; m.data[i] = (255 << 24 | ((c >> 16 & 255) * k | 0) << 16 | ((c >> 8 & 255) * k | 0) << 8 | ((c & 255) * k | 0)) >>> 0; } }
    });
  }
  // the painting as it was, before anything was lifted from it
  function keep(m, sp) { const whole = PAINTFOLK.enlarge(sp).data; m.data0 = new Uint32Array(m.W * m.H); for (let y = 0; y < m.H; y++) m.data0.set(whole.subarray(y * m.W0, (y + 1) * m.W0), y * m.W); }
  // a limb of the painting laid along another line: from and to [x0, y0, x1, y1], half widths at either end, and its ragged end if it is cloth
  function relay(m, part, side, cx, from, fh, to, h0, h1, rag, dim) {
    const K = m.K, W = m.W, p = m.parts.findIndex((P) => P.name === part), dx = to[2] - to[0], dy = to[3] - to[1], L = Math.hypot(dx, dy), sx = from[2] - from[0], sy = from[3] - from[1], SL = Math.hypot(sx, sy);
    const [ax, ay, bx, by] = [Math.min(to[0], to[2]) - 12, Math.min(to[1], to[3]) - 8, Math.max(to[0], to[2]) + 12, Math.max(to[1], to[3]) + 14];
    for (let Y = Math.floor(ay * K); Y < by * K; Y++) for (let X = Math.floor(ax * K); X < bx * K; X++) {
      const px = (X + 0.5) / K - to[0], py = (Y + 0.5) / K - to[1], t = (px * dx + py * dy) / L / L, h = h0 + (h1 - h0) * Math.max(0, Math.min(1, t)), u = (px * dy - py * dx) / L / h; if ((t < 0 ? Math.hypot(u, t * L / h) : Math.abs(u)) > 1 || t > 1 + (rag ? rag * (noise(u * 3.2 + 7 * side, 3, 5) - 0.45) : 0)) continue;
      const x = Math.floor((side < 0 ? X / K : 2 * cx - X / K) * K); if (x < 0 || x >= m.W0) continue;
      const st = Math.max(0.01, Math.min(1.12, t)), qx = from[0] + sx * st + u * fh * sy / SL, qy = from[1] + sy * st - u * fh * sx / SL, j = Math.floor(qy * K) * W + Math.floor(qx * K), c = m.data0[j]; if (!(c >>> 24)) continue;
      const i = Y * W + x, k = (dim || 1) * (!rag && Math.abs(u) > 0.86 ? 0.72 : 1); m.owner[i] = p; m.al[i] = 1; m.data[i] = (255 << 24 | ((c >> 16 & 255) * k | 0) << 16 | ((c >> 8 & 255) * k | 0) << 8 | ((c & 255) * k | 0)) >>> 0; m.thick[i] = Math.max(1, h * K * 0.86 * Math.sqrt(Math.max(0.04, 1 - u * u)));
    }
  }
  const legCut = (y0, k, xR, xL) => [['R', ...xR], ['L', ...xL]].flatMap(([s, a, b, c]) => [['thigh' + s, 'thigh' + s, [[a, y0 + 4, b, k - 4, 11]], { ymin: y0, ymax: k, cap: 9, back: 'cloth', pri: 0.8 }], ['shin' + s, 'shin' + s, [[b, k + 2, c, 146, 11], [c, 150, c, 158, 9]], { ymin: k - 3, cap: 7, back: 'cloth', pri: 0.8 }]]);
  {
    const F = make({ key: 'drowned', sprite: 'drowned', w: 86, cx: 38, J, hipZ: 90, hair: 4, sits: true, die: 3.4, step: 0.62, stride: 0.17, faces: true, grip: [11, 81, 11, 100], deep: 0.8, hemAt: 90,
      parts: [['head', 'faceOpen', [[38, 8, 38, 18, 13]], { ymax: 26, cap: 9, back: 'hair' }], ['torso', 'torso', [[38, 28, 38, 54, 15]], { ymin: 22, ymax: 64, cap: 11, back: 'from', from: [27, 36, 34, 58] }], ['skirt', 'pelvis', [[38, 64, 38, 84, 20]], { ymin: 58, ymax: 88, cap: 12, back: 'cloth' }],
        ['armUR', 'armUR', [[23, 31, 15, 57, 6]], { pri: 0.9, cap: 6, back: 'mirror' }], ['armFR', 'armFR', [[15, 57, 11, 81, 5]], { pri: 0.9, cap: 5, back: 'mirror' }], ['armUL', 'armUL', [[53, 31, 61, 57, 6]], { pri: 0.9, cap: 6, back: 'mirror' }], ['armFL', 'armFL', [[61, 57, 65, 81, 5]], { pri: 0.9, cap: 5, back: 'mirror' }]].concat(legCut(84, 114, [30, 31, 32], [46, 47, 47])),
      ghosts: [['thighR', 31, 72, 31, 104, 9.5], ['thighL', 45, 72, 46, 104, 9.5], ['shinR', 31, 108, 32, 120, 8], ['shinL', 46, 108, 47, 120, 8], ['pelvis', 38, 72, 38, 88, 12], ['pelvis', 33, 60, 43, 60, 8.5]],
      over: [['hangR', [[11, 81, 11, 82, 1]]], ['hangL', [[65, 81, 65, 82, 1]]], ['faceShut', [[38, 8, 38, 9, 1]]]],
      rig: { mend: 0, hands: handRig(KINDS), faces: [['faceShut', [0]], ['faceOpen', [1, 2, 3, 4, 5, 6]]].concat(BREATH.map(([b, f], i) => [b, [i + 2], [37.5, 17, 7], f])) },
      touch(m) {
        const K = m.K, W = m.W, sp = Engine.sprites.drowned, id = (n) => m.parts.findIndex((P) => P.name === n); keep(m, sp);
        // the painted arms go: whatever stands clear of the body on either side
        const arms = ['armUR', 'armFR', 'armUL', 'armFL'].map(id); for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * W + x, px = x / K, py = y / K; if (m.owner[i] < 0) continue; const near = arms.includes(m.owner[i]); if (near && py < 36 && px > 23 && px < 53) { m.owner[i] = id('torso'); m.thick[i] = 6; continue; } if (near || (px < (py < 36 ? 23 : 26) && py > 20 && py < 62) || (px < 21 && py < 74) || (px > (py < 36 ? 53 : 50.5) && py > 24 && py < 66) || (px > 57 && py < 87)) { m.owner[i] = -1; m.al[i] = 0; } }
        for (const s of [-1, 1]) { const S = s < 0 ? 'R' : 'L'; relay(m, 'armF' + S, s, 38, [30.6, 96, 33.4, 138], 3.4, [15, 55, 11, 82], 3.4, 2.5, 0); relay(m, 'armU' + S, s, 38, [29.8, 34, 30.4, 59], 3.8, [23.4, 30, 14.4, 60], 5.6, 5.4, 0.42); }
        // the shut face: the head again, on its own page
        const o = id('over-faceShut2'), page = m.parts[o].off, h = id('head'), shut = shutFace(sp); m.parts[o].o.back = 'hair'; m.parts[o].cap = m.parts[h].cap;
        for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * W + x; if (m.owner[i + page] === o) { m.owner[i + page] = -1; m.al[i + page] = 0; } if (m.owner[i] === h) { m.owner[i + page] = o; m.al[i + page] = 1; m.data[i + page] = shut[y * m.W0 + x]; m.thick[i + page] = m.thick[i]; } }
        drawHands(m, J, KINDS, [0x2c2427, 0x4b4244, 0x6a6367, 0x857d83, 0x998e90, 0xae9b9e]); breathOut(m, page, sp); m.data0 = null;
      },
      guard: (F) => ({ wpn: F.HOLD(F.R(0, 5, 0), [0, 0, -1], 0), armL: F.LEFT(F.L(0, 5, 0)) }),
      moves(F) {
        const P = poser(F, KINDS), pose = F.pose, A = { f0: 0, f1: 1 };   // A: the thing is awake (its mouth, its eyes)
        const CALM = (o) => P(Object.assign({ headPitch: 0.1 }, o), ['hang', -6, 4, -49.6], ['hang', 6, 3, -49.6]);
        // hung there by the shoulders, as the painting has it: the elbows lifted, everything below them let go
        const HUNG = (o, a, b) => P(Object.assign({ ...A, rise: 3, headPitch: -0.12, lean: 0.05 }, o), ['limp', -13, 30 + (a || 0), -22 + (a || 0)], ['limp', 16, 31 - (b || 0), -27 + (b || 0)], [-0.8, -0.3, 0.12], [0.8, -0.3, 0]);
        const STOP0 = P({ headPitch: 0.3, lean: 0.06 }, ['hang', 5, 25, -28], ['hang', -7, 24, -31]), STILL = P({ headPitch: 0.02, headYaw: 0.12 }, ['hang', -6, 6, -49.4], ['hang', 6, 5, -49.4]);
        const stop = pose(8, [[0, STOP0], [0.18, P({ headPitch: 0.14, lean: 0.03 }, ['hang', 4, 25, -29], ['hang', -6, 24, -32])], [0.55, STILL], [1, P({ headPitch: -0.04, headYaw: 0.2, rise: 1 }, ['hang', -7, 5, -49.4], ['hang', 7, 4, -49.4])]]);
        // the arms go up from the shoulder with the elbows last, are thrown over with the forearms still behind them, and come down after
        const W = legs(0.2, 0.2, -0.22, 0.12), T1 = P({ ...A, rise: 5, lean: -0.06, headPitch: 0.12, headYaw: 0.35, twC: 0.12, ...W }, ['limp', -31, 4, 4], ['limp', 27, 10, -2], [-0.3, -0.2, 0.95], [0.3, -0.1, 0.95]);
        const T2 = P({ ...A, rise: 6, lean: -0.16, headPitch: 0.4, headYaw: 0.4, twC: 0.45, ...W }, ['claw', -14, -14, 38], ['limp', 21, 8, 25], [-0.5, 0.75, 0.5], [0.4, 0.6, 0.7]);
        const T3 = P({ ...A, rise: 3, lean: 0.14, fwd: 6, headPitch: -0.55, headYaw: 0.1, twC: 0, ...legs(0.42, 0.36, -0.36, 0.1) }, ['claw', -2, 24, 34], ['claw', 7, 20, 34], [-0.4, 0.9, 0.1], [0.4, 0.9, 0.1]);
        const T4 = P({ ...A, rise: 0, lean: 0.46, fwd: 10, headPitch: -0.6, headYaw: -0.3, twC: -0.35, ...legs(0.62, 0.62, -0.42, 0.1, 0, 0.2) }, ['claw', 12, 47, -18], ['claw', -6, 44, -22], [-0.5, 0.5, 0.6], [0.5, 0.5, 0.6]);
        const T5 = P({ ...A, rise: 0, lean: 0.4, fwd: 8, headPitch: 0.35, headYaw: -0.35, twC: -0.5, ...legs(0.55, 0.55, -0.4, 0.12) }, ['limp', 20, 22, -44], ['limp', 6, 8, -47]);
        // a walk after a sound: the arms carried before it, the head put to one side and then the other
        const go = (k, bph) => [k, Object.assign(HUNG({ headYaw: 0.75 * Math.sin(k * 2 * Math.PI), headPitch: -0.08, twC: 0 }, 3 * Math.sin(k * 2 * Math.PI), 3 * Math.sin(k * 2 * Math.PI)), { base: 'walk', bph, quiet: 1, legL: undefined, legR: undefined })];
        const listen = (yaw, pitch, s) => HUNG({ headYaw: yaw, headPitch: pitch, twC: yaw * 0.22, sway: s });
        // someone has hold of its right wrist: the arm is lifted and heavy, everything else has stopped, and it looks at its own hand
        const HELD = (o, u) => P(Object.assign({ headPitch: 0.42, headYaw: 0.34, twC: -0.1, lean: 0.05 }, o), ['hang', 7, 26, -25 + (u || 0)], ['hang', 6, 4, -49.4], [-0.5, -0.5, -0.7]);
        const OUT = (f, o) => P(Object.assign({ f0: 0, ['f' + f]: 1, rise: 6, lean: -0.16, headPitch: -0.62, ...legs(0.1, 0.1, -0.12, 0.2) }, o), ['hang', -17, 4, -46.6], ['hang', 19, 0, -46], [-0.8, -0.4, -0.3], [0.8, -0.4, -0.3]);
        const wrist = [[0, STILL], [0.16, HELD({ headPitch: 0.12, headYaw: 0.1 }, -3)], [0.34, HELD({ headPitch: 0.16 }, 1)], [0.62, HELD({}, 0)], [1, HELD({ headPitch: 0.46 }, 0.5)]];
        const SLACK = P({ rise: -1, headPitch: 0.5, lean: 0.12, ...legs(0.12, 0.2, -0.06, 0.2) }, ['hang', -2, 9, -47], ['hang', 3, 8, -47]);
        const KN = { sink: 42, ...legs(0.5, 1.2, 0.35, 1.2) }, burst = [[0, HUNG({ headPitch: -0.3 })], [0.1, OUT(3, { lean: -0.2 })], [0.2, OUT(4, { lean: -0.2 })], [0.3, OUT(5, { lean: -0.12, headPitch: -0.45 })], [0.38, OUT(6, { rise: 2, lean: 0, headPitch: -0.1, sink: 6, ...legs(0.3, 0.6, 0.2, 0.6) })]];
        const sway = (o) => HUNG(Object.assign({ headPitch: 0.3 }, o), -4, 4);
        const home = household(F, P, 'loop', 1, STANDING), stops = {}; [6, 4, 3, 3, 1, 1, 1, 2, 0, 0, 1, 1, 1, 2, 2, 1, 1, 2].forEach((k, i) => { stops['stop' + i] = Object.assign({}, stop, { keys: [[0, home['loop' + i].keys[k][1]]].concat(stop.keys.slice(2)) }); });   // (each gesture broken off half way: `stop0` for `loop0`; plain `stop` will do for any)
        return Object.assign({
          idle: { n: 1, keys: [[0, CALM()], [1, CALM()]] },
          walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign(CALM({ headPitch: 0.12 }), { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) },
          alert: pose(3, [[0, CALM()], [1, HUNG()]]),
          ready: pose(4, [[0, HUNG()], [0.5, HUNG({ rise: 4, headPitch: -0.16 }, 2, 2)], [1, HUNG()]], { loop: true, period: 2 }),
          stop,
          scream: pose(9, [[0, P({ headPitch: -0.04, headYaw: 0.2, rise: 1 }, ['hang', -7, 5, -49.4], ['hang', 7, 4, -49.4])], [0.3, P({ ...A, rise: 5, lean: -0.1, headPitch: -0.4 }, ['claw', -13, 4, -42], ['claw', 14, 4, -42], [-0.8, -0.4, 0], [0.8, -0.4, 0])], [0.55, P({ ...A, rise: 7, lean: -0.24, headPitch: -0.62, ...legs(0.14, 0.12, -0.16, 0.2) }, ['claw', -21, 7, -37], ['claw', 27, 8, -27], [-0.6, -0.5, 0.5], [0.6, -0.5, 0.5])], [1, P({ ...A, rise: 7, lean: -0.26, headPitch: -0.66, headYaw: -0.08, ...legs(0.14, 0.12, -0.16, 0.2) }, ['claw', -23, 8, -35], ['claw', 29, 9, -23], [-0.6, -0.5, 0.5], [0.6, -0.5, 0.5])]]),
          thrown: { n: 14, lin: true, keys: [[0, HUNG()], [0.2, T1], [0.42, T2], [0.52, T3], [0.64, T4], [0.76, T5], [1, HUNG({ headPitch: 0.2, headYaw: -0.15 })]] },
          cast: { n: 8, loop: true, lin: true, keys: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((k) => go(k, k)) },
          castStand: pose(12, [[0, listen(0, -0.08, 0)], [0.18, listen(0.8, -0.02, 1)], [0.38, listen(0.8, 0.06, 1)], [0.62, listen(-0.8, -0.1, -1)], [0.84, listen(-0.8, 0.04, -1)], [1, listen(0, -0.08, 0)]], { loop: true, period: 2.6 }),
          wrist: pose(12, wrist), wristCast: pose(12, [[0, HUNG()], [0.2, Object.assign(HELD({ headPitch: 0.02, headYaw: 0.1, rise: 2 }, -3), A)]].concat(wrist.slice(2))),
          out: { n: 18, lin: true, keys: [[0, HELD({ headPitch: 0.46 }, 0.5)], [0.1, OUT(1, { headPitch: -0.4, rise: 3, lean: -0.08 })], [0.17, OUT(2)], [0.27, OUT(3)], [0.39, OUT(4)], [0.49, OUT(5)], [0.58, OUT(6, { rise: 5, headPitch: -0.5 })], [0.66, OUT(6, { rise: 4, headPitch: -0.36, lean: -0.08 })], [0.8, SLACK], [0.88, SLACK], [1, CALM()]] },
          flinchBack: pose(4, [[0, HUNG()], [0.3, HUNG({ lean: -0.18, fwd: -4, headPitch: 0.25 }, -8, -6)], [1, HUNG()]]), flinchL: pose(4, [[0, HUNG()], [0.3, HUNG({ sway: -5, twC: 0.4, headYaw: -0.3 }, -5, 5)], [1, HUNG()]]), flinchR: pose(4, [[0, HUNG()], [0.3, HUNG({ sway: 5, twC: -0.35, headYaw: 0.3 }, 5, -5)], [1, HUNG()]]),
          stagger: { n: 8, loop: true, period: 1.4, keys: [[0, sway({ sway: -4, headYaw: 0.3, twC: 0.2, lean: -0.08 })], [0.5, sway({ sway: 4, headYaw: -0.3, twC: -0.15, lean: 0.1 })], [1, sway({ sway: -4, headYaw: 0.3, twC: 0.2, lean: -0.08 })]] },
          // the thing bursts out of it, and the Hollow goes down with it: "and then they lay down" (Book Four, Part One, l.952)
          death: pose(20, burst.concat([[0.55, P({ ...KN, lean: 0.2, headPitch: 0.45 }, ['hang', -3, 14, -46], ['hang', 4, 12, -46])], [0.72, P({ ...KN, sink: 56, lean: 0.9, sway: 3, headPitch: 0.2 }, ['flat', -8, 26, -42], ['flat', 8, 24, -42])], [0.9, P({ ...KN, sink: 65, lean: 1.42, sway: 4, headPitch: 0.12, headYaw: 0.4 }, ['flat', -16, 14, -21], ['hang', 13, 8, -21])], [1, P({ ...KN, sink: 65, lean: 1.46, sway: 4, headPitch: 0.14, headYaw: 0.5 }, ['flat', -16, 14, -20], ['hang', 13, 8, -20])]])),
          // over water it goes down through it, upright, as it did before
          sunk: pose(16, burst.concat([[0.5, CALM({ sink: 24 })], [1, CALM({ sink: 150, headPitch: 0.3 })]])),
        }, stops, home);
      },
      // (js/anim.js gives a drowned thing a second and a half to sink where the floor is water; everything else has less)
      onDeath(g) { if (g.dieDur === 1.5) { g.m203as = 'sunk'; g.dieStyle = 'sink'; g.dieDur = 2.4; } },
      LT: { title: 'A Drowned Hollow', lead: 'You search the wet clothes.', label: 'A Hollow, lying down (search)', empty: 'There is nothing in the pockets.' } });
    wider(F); rests(F);
  }

  // ---------------------------------------------------------------- a Hollow of the Longest Night
  // Book One's calm Hollow, whose drawing js/longnight17.js copies under this name when its night is first set up (and again when
  // one comes in, if the drawing had not been read by then); the copy at rest is that drawing, pixel for pixel, so the figure is
  // cut from the drawing itself and never has to wait. Nothing in it is awake to anything: one face, and hands.
  {
    const Q = { root: [25.5, 62], neck: [25.5, 26], shR: [11.5, 33], shL: [39.5, 33], elbowR: [8, 57], elbowL: [43.5, 57], handR: [6, 80], handL: [45.5, 80], hipR: [19.5, 68], hipL: [31.5, 68], kneeR: [20, 111], kneeL: [33, 111], ankleR: [20, 150], ankleL: [33.5, 150] }, HK = ['hang', 'flat', 'fist', 'pinch', 'cup'];
    const F = make({ key: 'ln17_hollow', sprite: 'ln17_hollow', w: 51, cx: 25.5, J: Q, hipZ: 92, hair: 5, sits: true, die: 3, step: 0.6, stride: 0.17, grip: [6, 80, 6, 100], deep: 0.8, hemAt: 96,
      parts: [['head', 'head', [[25.5, 9, 25.5, 17, 11]], { ymax: 25, cap: 9, back: 'hair' }], ['torso', 'torso', [[25.5, 28, 25.5, 52, 13]], { ymin: 22, ymax: 62, cap: 10, back: 'cloth' }], ['skirt', 'pelvis', [[25.5, 63, 25.5, 78, 16]], { ymin: 57, ymax: 88, cap: 11, back: 'cloth' }],
        ['armUR', 'armUR', [[10.5, 33, 8.5, 62, 6]], { ymax: 68, pri: 0.9, cap: 5.5, back: 'mirror' }], ['armFR', 'armFR', [[7, 68, 6, 95, 4]], { ymin: 62, pri: 0.9, cap: 4, back: 'mirror' }], ['armUL', 'armUL', [[40.5, 33, 43, 62, 6]], { ymax: 68, pri: 0.9, cap: 5.5, back: 'mirror' }], ['armFL', 'armFL', [[44.5, 68, 45.5, 95, 4]], { ymin: 62, pri: 0.9, cap: 4, back: 'mirror' }]].concat(legCut(84, 114, [19, 20, 20], [33, 33, 33.5])),
      ghosts: [['thighR', 19.5, 70, 20, 104, 8.5], ['thighL', 31.5, 70, 33, 104, 8.5], ['shinR', 20, 107, 20, 120, 7.5], ['shinL', 33, 107, 33, 120, 7.5], ['pelvis', 25.5, 66, 25.5, 78, 11]],
      over: [['hangR', [[6, 80, 6, 81, 1]]], ['hangL', [[45.5, 80, 45.5, 81, 1]]]], rig: { mend: 0, hands: handRig(HK) },
      touch(m) {
        const K = m.K, W = m.W, id = (n) => m.parts.findIndex((P) => P.name === n); keep(m, Engine.sprites.hollow);
        for (const S of ['R', 'L']) { const p = id('armF' + S); for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; } }
        drawHands(m, Q, HK, [0x3a3532, 0x565049, 0x6c6864, 0x7e7a79, 0x8e8a8a, 0x9c968f], 0.9);
        for (const S of ['R', 'L']) {
          // at rest its hands are the painted ones
          const o = m.parts.findIndex((P) => P.name.startsWith('over-hang' + S)), off = m.parts[o].off; for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === o) { m.owner[i] = -1; m.al[i] = 0; }
          for (let y = 79 * K; y < 99 * K; y++) { const row = []; for (let x = 0; x < m.W0; x++) if ((S === 'R' ? x < 9.6 * K : x > 41.4 * K) && m.data0[y * W + x] >>> 24) row.push(x); for (const x of row) { const i = y * W + x + off; if (i % W < 0 || x + off < 0) continue; m.owner[i] = o; m.al[i] = 1; m.data[i] = m.data0[y * W + x]; m.thick[i] = 3; } }
        }
        // the forearm goes on up inside the sleeve
        const up = ['armUR', 'armUL'].map(id), was = m.owner.slice(); for (const [s, S] of [[-1, 'R'], [1, 'L']]) relay(m, 'armF' + S, s, 25.5, [6.4, 66, 6.2, 80], 2.5, [7.8, 54, 6, 81], 2.8, 2.3, 0);
        const back = []; for (let i = 0; i < was.length; i++) if (up.includes(was[i]) && m.owner[i] !== was[i]) back.push(i); for (const i of back) { m.owner[i] = was[i]; m.data[i] = m.data0[i]; m.thick[i] = 8; } m.data0 = null;
      },
      guard: (F) => ({ wpn: F.HOLD(F.R(0, 4, 0), [0, 0, -1], 0), armL: F.LEFT(F.L(0, 4, 0)) }),
      moves(F) {
        const P = poser(F, HK), pose = F.pose, CALM = (o) => P(Object.assign({ headPitch: 0.08 }, o), ['hang', -4, 4, -46.5], ['hang', 4, 3, -46.5]), still = (o) => pose(4, [[0, CALM()], [0.4, CALM(o)], [1, CALM()]]);
        // it only comes too close, and one hand is out for what it was doing at home. It is not looking at you
        const IN = { lean: 0.2, fwd: 5, headPitch: 0.02, headYaw: -0.12, ...legs(0.3, 0.24, -0.24, 0.1) }, OUT = [['flat', 2, 42, -5], ['flat', 6, 43, -20], ['pinch', 0, 38, 8], ['fist', 0, 42, -3], ['fist', 8, 41, -14], ['flat', -8, 42, -8], ['pinch', -4, 36, 10], ['fist', 3, 40, 8], ['fist', 8, 40, -10], ['flat', 6, 42, -20], ['flat', 14, 38, -12], ['flat', -10, 30, 30], ['fist', 10, 38, 14], ['flat', -20, 38, -4], ['fist', 8, 41, -18], ['fist', 2, 34, 14], ['fist', -4, 40, -12], ['fist', 2, 41, -16], ['flat', 2, 42, -22], ['fist', 10, 40, -18], ['hang', 2, 42, -20], ['pinch', -6, 38, 2]];
        const lean = (h) => pose(10, [[0, CALM()], [0.3, P({ lean: 0.08, headPitch: 0.06, ...legs(0.15, 0.14, -0.1) }, [h[0], -1, 22, -30], ['hang', 4, 4, -46])], [0.8, P(IN, h, ['hang', 5, 4, -46])], [1, P(Object.assign({}, IN, { lean: 0.22 }), h, ['hang', 5, 4, -46])]]);
        const SEAT = (o) => P(Object.assign({ lean: 0.22, headPitch: 0.3, ...HUDDLE }, o), ['hang', 6, 29, -20], ['hang', -4, 29, -22]);
        const sit = pose(16, [[0, CALM()], [0.16, CALM({ headPitch: 0.24, lean: 0.06, ...legs(0.3, 0.6, 0.2, 0.6) })], [0.42, P({ lean: 0.42, headPitch: 0.1, ...legs(1.2, 1.9, 1.05, 1.9) }, ['hang', -3, 20, -40], ['hang', 3, 20, -40])], [0.68, SEAT({ lean: 0.34 })], [0.84, SEAT({ headPitch: 0.42 })], [1, SEAT({ headPitch: 0.38 })]]);
        const out = Object.assign({
          idle: { n: 1, keys: [[0, CALM()], [1, CALM()]] }, alert: { n: 1, keys: [[0, CALM()], [1, CALM()]] }, ready: { n: 1, keys: [[0, CALM()], [1, CALM()]] },
          walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign(CALM({ headPitch: 0.1 }), { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) },
          flinchBack: still({ lean: -0.05, headPitch: 0.16 }), flinchL: still({ sway: -2, headPitch: 0.14, headYaw: 0.08 }), flinchR: still({ sway: 2, headPitch: 0.14, headYaw: -0.08 }),
          stagger: { n: 6, loop: true, period: 2.4, keys: [[0, CALM({ sway: -2, headPitch: 0.25 })], [0.5, CALM({ sway: 2, headPitch: 0.28 })], [1, CALM({ sway: -2, headPitch: 0.25 })]] },
          lean: lean(['flat', 1, 42, -8]), sit, death: sit,
        }, household(F, P, 'gesture', 1.5, NAMES.length));
        OUT.forEach((h, i) => { out['lean' + i] = lean(h); });   // (`lean0` with `gesture0`; plain `lean`, an open hand, will do for any)
        return out;
      },
      LT: { title: 'A Hollow', lead: 'It is sitting where it stood. There is nothing in its hands.', label: 'A Hollow, sitting', empty: 'There is nothing in its pockets.' } });
    wider(F); rests(F);
    try { PAINTFOLK.alias(F.id, 'ln17_hollow', F.rig, () => F.fig.on !== false, () => Engine.sprites.hollow || null); } catch (e) { /* the copy will do */ }
  }

  const FIGS225A = { gestures: NAMES.length, loops: STANDING, names: NAMES.slice() };   // for the rules: gesture0 to gesture21, loop0 to loop17, by these names
  MOVES221.KIT225 = { drawHands, handRig, keep, relay, legCut, wider, rests, poser, legs, hash, noise };   // (Phase 235) lent to js/figs235.js
  MOVES221.FIGS225A = FIGS225A; if (typeof window !== 'undefined') window.FIGS225A = FIGS225A;
})();
