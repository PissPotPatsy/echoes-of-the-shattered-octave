// ============================================================
//  figs229a — Phase 229: Kaelen Vance, moving, as a sheet for js/moves221.js; and Lyra in her old painting, through the same door
//  (js/people229.js). Painting pixels: x right, y down.
//
//  "He did not fight like a soldier. He fought like a man breaking up a wall." (Book One, l.1590.) An engineer of thirty-four with a
//  left arm of glass, which he carries: "The glass hand he kept against his chest. It was no good for fine work anymore. It could still
//  hold, and it could still hit" (l.608). So he walks with that hand at his breastbone and the right arm alone swinging.
//
//  The painting is the game's own (js/assets.js, `kaelen`), mended in code (paint, below): a patch of the glass's colour on his brow; the
//  glass paler, "Glass the color of a winter sky, pale and blue and clear, with the shadows of his own bones visible inside it" (l.482),
//  "the two bones of the forearm and the little bones of the hand strung like beads" (l.1129); and "at the shoulder it did not stop cleanly.
//  It gave way in a ragged frost-line, where clear glass clouded to a milky sheen and the sheen faded into skin" (l.592). A second copy has
//  the felt sleeve laced over it (l.646), for the town. Every pose and timing is [PROPOSED]; what is from the book has its line beside it.
// ============================================================
'use strict';

const FIGS229A = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || !MOVES221.robe || typeof MOVES203 === 'undefined') return null;
  const E = MOVES203.engine, N3 = E.N3, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2, clamp = E.clamp, mix = (a, b, u) => a + (b - a) * u, S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((z || 0) | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t, ((x - a[0]) * dy - (y - a[1]) * dx) / Math.hypot(dx, dy)]; };

  // ---------------------------------------------------------------- his painting, mended; and with the sleeve on
  const J = { root: [29, 72], neck: [29, 22], shR: [14, 29], shL: [45, 31], elbowR: [9, 52], elbowL: [51.5, 57], handR: [6, 80], handL: [55, 86], hipR: [23, 77], hipL: [36, 77], kneeR: [21, 112], kneeL: [38, 112], ankleR: [17, 151], ankleL: [42, 151] };
  const glassy = (c) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; return c >>> 24 > 128 && g > r + 12 && b > r + 8; };
  const made = new Map();
  function paint(sleeve) {
    const sp = Engine.sprites.kaelen; if (!sp || !(sp.data instanceof Uint32Array) || sp.w !== 60 || sp.h !== 160) return sp; const key = sleeve ? 's' : 'b', hit = made.get(key); if (hit && hit.of === sp.data) return hit.sp;
    const w = sp.w, h = sp.h, d = sp.data.slice(), arm = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = sp.data[i]; if (!(c >>> 24)) continue; if (glassy(c) && x > 42) arm[i] = 1; }
    // (the dark line that was drawn round the glass goes with it)
    for (let y = 30; y < 98; y++) for (let x = 43; x < w; x++) { const i = y * w + x; if (arm[i] || !(sp.data[i] >>> 24)) continue; if (arm[i - 1] === 1 && (x + 1 >= w || !(sp.data[i + 1] >>> 24))) arm[i] = 2; }
    // his brow: skin again, from either side of the patch
    for (let y = 3; y < 13; y++) for (let x = 24; x < 35; x++) { const i = y * w + x, c = sp.data[i], r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; if (!(b > 0.62 * r && r > 110)) continue; const l = Math.min(1.12, (r + g + b) / 520); d[i] = rgb(176 * l, 132 * l, 106 * l); }
    for (let y = 26; y < 100; y++) for (let x = 40; x < w; x++) {
      const i = y * w + x; if (!arm[i]) continue; const c = sp.data[i], l = ((c & 255) * 0.3 + (c >>> 8 & 255) * 0.5 + (c >>> 16 & 255) * 0.2) / 255, X = x + 0.5, Y = y + 0.5;
      const up = segD(X, Y, J.shL, J.elbowL), fo = segD(X, Y, J.elbowL, [54.5, 76]), ha = segD(X, Y, [54.5, 76], [55, 94]), upper = up[0] < fo[0];
      if (sleeve) {   // felt: dull, grey-brown, its own nap, a seam down the outside and the lacing at the shoulder
        const side = clamp(1 - Math.abs((upper ? up[2] : fo[0] < ha[0] ? fo[2] : ha[2])) / 5.5, 0, 1), k = 0.62 + 0.42 * side + 0.16 * (hash(x, y, 3) - 0.5) + 0.12 * (l - 0.5); let v = [84 * k, 78 * k, 70 * k];
        if (Y > 31 && Y < 45) { const q = (Y - 31) % 4; if (Math.abs(up[2] + (q < 2 ? q - 1 : 3 - q) * 1.3) < 0.75) v = [150, 132, 102]; } if (Y > 45 && Y < 47) v = [52, 46, 40]; if (Math.abs(Y - 75.5) < 1) v = v.map((z) => z * 0.72);
        d[i] = rgb(v[0], v[1], v[2]); continue;
      }
      let q = clamp(0.2 + 0.95 * l + (arm[i] === 2 ? -0.25 : 0), 0, 1), v = [mix(74, 214, q), mix(112, 235, q), mix(132, 244, q)];
      // the long shadows of the bones in it
      const bone = upper ? Math.abs(up[2]) < 1.15 && up[1] > 0.22 && up[1] < 0.97 : fo[0] <= ha[0] ? Math.min(Math.abs(fo[2] - 1.7), Math.abs(fo[2] + 1.7)) < 0.75 && fo[1] > 0.06 : Math.abs(((X - 49.6) % 2.7) - 1.35) < 0.75 && Y % 3.6 > 0.8;
      if (bone) v = [v[0] * 0.66, v[1] * 0.68, v[2] * 0.76];
      // and the frost-line at the shoulder, ragged: skin, then milk, then clear
      const f = Y - 31 + 3.4 * (hash(x, y >> 1, 7) - 0.5) + (X - 47) * 0.35; if (f < 3) { const k = 0.7 + 0.5 * l; v = [186 * k, 146 * k, 122 * k]; } else if (f < 9.5) { const u = S1(f, 3, 9.5), k = 0.86 + 0.24 * l; v = [mix(222, v[0], u) * k, mix(224, v[1], u) * k, mix(222, v[2], u) * k]; }
      d[i] = rgb(v[0], v[1], v[2]);
    }
    const out = Object.assign({}, sp, { data: d, arm }); delete out.img; made.set(key, { of: sp.data, sp: out }); return out;
  }

  // ---------------------------------------------------------------- his sheet
  const HUM = 'num hx hy hz carry swing'.split(' ').slice(1);
  function sheet(key, sleeve) {
    return { key, sprite: 'kaelen', w: 60, cx: 29, hair: 8, J, grip: [6, 80, 6, 100], stride: 0.3, step: 1, paint: () => paint(sleeve), num: HUM, hipZ: 81, deep: 0.84, depth: 14, still: undefined,
      parts: MOVES221.robe(J, { cx: 29, head: [[29, 5, 29, 16, 10]], headMax: 21, hem: 127, hemMax: 128, cap: 12, bodyR: 14, skirtR: 24, foreR: [[9, 52, 6, 84, 6]], foreL: [[51.5, 57, 55, 92, 6.5]] }), ghosts: MOVES221.ghosts(J, 127),
      rig: { emit: sleeve ? null : (r, g, b) => b > r + 16 && g > r + 10 && b > 70 },
      cut(m) {   // the glass is all of the arm, wherever it lies; and the painted right hand is all of the hand
        const { W, W0, H, K, owner, data, parts } = m, id = (n) => parts.findIndex((P) => P.name === n), uL = id('armUL'), fL = id('armFL'), fR = id('armFR'), arm = paint(sleeve).arm;
        for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) { const i = y * W + x; if (owner[i] < 0) continue; const X = Math.min(59, x / K | 0), Y = y / K | 0, c = data[i];
          if (X > 42 && arm[Y * 60 + X]) owner[i] = (y + 0.5) / K < 57 - (X - 51.5) * 0.1 ? uL : fL; else if (owner[i] === uL || owner[i] === fL) owner[i] = Y < 62 ? id('torso') : id('skirt');
          else if (X < 10 && Y > 70 && Y < 96 && (c & 255) > 84 && (c & 255) > 1.25 * (c >>> 16 & 255)) owner[i] = fR; }
      },
      guard: (F) => ({ wpn: F.HOLD(F.R0, F.D0, 0, F.PR), armL: F.LEFT(F.L0, F.PL) }), walk: () => ({}), moves: moves,
    };
  }

  // ---------------------------------------------------------------- his moves
  function moves(F) {
    const { S, HOLD, LEFT, B } = F, shZ = B.hipZ + B.torso - 3;
    // a hand hung or swung from the shoulder: a forward, e the elbow's bend, b out to the side
    F.hang = (k, a, e, b) => { const s = k === 'R' ? -1 : 1, L = k === 'R' ? F.LR : F.LL, x0 = s * B.shW, el = [x0 + s * sin(b) * L[0], sin(a) * cos(b) * L[0], shZ - cos(a) * cos(b) * L[0]], ha = [el[0] + s * sin(b * 0.4) * L[1], el[1] + sin(a + e) * L[1], el[2] - cos(a + e) * L[1]], m = [(x0 + ha[0]) / 2, ha[1] / 2, (shZ + ha[2]) / 2]; return { to: ha, pole: N3([el[0] - m[0] + s * 0.5, el[1] - m[1] - 0.6, el[2] - m[2]]) }; };
    const DOWN = F.D0, R = (a, e, b) => { const h = F.hang('R', a, e, b == null ? 0.12 : b); return HOLD(h.to, DOWN, 0, h.pole); }, L = (a, e, b) => { const h = F.hang('L', a, e, b == null ? 0.12 : b); return LEFT(h.to, h.pole); };
    // the glass hand against his chest (l.608): the forearm across him, the back of the hand outward, the elbow in
    const CARRY = LEFT([-1, 17, shZ - 16], [0.75, -0.35, -0.56]); F.CARRY = CARRY;
    const loop = (n, period, f, x) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, S(f(i / n))]); return Object.assign({ n, loop: true, lin: true, period, keys }, x || {}); };
    const walk = (n, period, o) => { const keys = []; for (let i = 0; i <= n; i++) { const u = i / n, a = sin(u * PI2); keys.push([u, { base: 'walk', bph: u, quiet: 1, wpn: R(-0.05 + 0.36 * o.arm * a, 0.32 + 0.2 * Math.max(0, a) * o.arm, 0.1), armL: CARRY, carry: 1, headPitch: o.head, lean: o.lean }]); } return { n, loop: true, lin: true, period, keys }; };
    return {
      // he does not stand like a soldier: the weight on one leg, the shoulders a little down, the bright hand held to him
      stand: loop(6, 4.2, (u) => ({ wpn: R(0.04 + 0.02 * sin(u * PI2), 0.22, 0.1), armL: CARRY, carry: 1, lean: 0.045 + 0.008 * sin(u * PI2), headPitch: 0.1, headYaw: 0.05 * sin(u * PI2), sway: -1.2, legL: { a: 0.1, k: 0.14, f: 0 }, legR: { a: -0.03, k: 0.03, f: 0 } })),
      walk: walk(8, 1.15, { arm: 1, head: 0.12, lean: 0.07 }),
    };
  }
  const bare = MOVES221.make(sheet('kaelen229', false)), felt = MOVES221.make(sheet('kaelenS229', true));
  // the hand at his chest goes with the chest (it turns and leans as he walks), and is not left hanging in the air before it
  for (const F of [bare, felt]) {
    const fig = F.fig, base = fig.poseFn; fig.poseFn = (q) => { const g = base(q); return (...a) => { const P = g(...a); if (q.base === 'walk') { if (q.lean) P.lean = q.lean; } if (q.carry > 0 && P.armL && P.armL.to) { const t = P.armL.to, H = F.B.hipZ, tw = P.twC || 0, ln = P.lean || 0, y = t[1], z = t[2] - H, x = t[0]; P.armL = Object.assign({}, P.armL, { to: [(P.sway || 0) + x * cos(tw) - y * sin(tw), (P.fwd || 0) + x * sin(tw) + y * cos(tw) + z * sin(ln), H + z * cos(ln) + (P.breath || 0)] }); } return P; }; };
  }
  if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) PEOPLE229.figure('kaelen', { MOVES: bare.MOVES, of: (e, dress) => (dress === 'sleeve' ? felt : bare) });

  // ================================================================ Lyra, in the painting she has had, until the new one is in (js/figs229b.js)
  // Her hands are painted over her body, so her arms cannot be cut from it and she never moves them: a painting for each thing that her
  // hands do. `lyra` has them clasped (standing, walking: "her hands in its folds", l.2315); `lyra_a1` has one on her breast and her mouth
  // open (the humming, the singing, the breath, l.3950); `lyra_a2`, both arms wide, is the doorway and nothing else: "with her back to the
  // thing that wanted her and her arms out wide across the frame" (l.5432).
  function lyra(key, sprite, w, h, cx, o) {
    const J2 = { root: [cx, 76], neck: [cx, 25], shR: [cx - 14, 34], shL: [cx + 14, 34], elbowR: [cx - 17, 56], elbowL: [cx + 17, 56], handR: [cx - 14, 76], handL: [cx + 14, 76], hipR: [cx - 6, 80], hipL: [cx + 6, 80], kneeR: [cx - 6.5, 114], kneeL: [cx + 6.5, 114], ankleR: [cx - 7, h - 8], ankleL: [cx + 8, h - 8] };
    const F = MOVES221.make({ key, sprite, w, h, cx, hair: 7, J: J2, grip: [cx - 14, 76, cx - 14, 90], stride: 0.24, step: 0.9, deep: 0.8, depth: 15, hemAt: 146, num: HUM,
      parts: [['head', 'head', [[o.hx || cx, 6, o.hx || cx, 16, 10]], { ymax: 23, cap: 10, back: 'hair' }], ['torso', 'torso', [[cx, 26, cx, 66, o.wide || 26]], { ymax: 93, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[cx, 74, cx, 146, 24]], { ymin: 66, ymax: h - 11, cap: 15, back: 'edge' }],
        ['shinR', 'shinR', [[cx - 6, 130, cx - 7, h - 6, 6]], MOVES221.limbs({ ymin: h - 12, cap: 4 })], ['shinL', 'shinL', [[cx + 7, 130, cx + 8, h - 6, 6]], MOVES221.limbs({ ymin: h - 12, cap: 4 })]],
      // (the first two are cloth behind the place where her shawl meets her skirt: when she leans it no longer opens there)
      ghosts: [['pelvis', cx, 70, cx, 84, 13], ['torso', cx, 62, cx, 78, 13], ['thighR', cx - 5, 80, cx - 6, 114, 9], ['thighL', cx + 6, 80, cx + 7, 114, 9], ['shinR', cx - 6, 114, cx - 7, h - 10, 8], ['shinL', cx + 7, 114, cx + 8, h - 10, 8]],
      rig: { armsFixed: true }, guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }), walk: () => ({}), moves: o.moves }), fig = F.fig, base = fig.poseFn;
    fig.poseFn = (q) => { const g = base(q); return (...a) => { const P = g(...a); if (q.base === 'walk' && q.lean) P.lean = q.lean; return P; }; }; return F;
  }
  const sway = (F, n, period, f) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, F.S(f(sin(i / n * PI2), i / n))]); return { n, loop: true, lin: true, period, keys }; }, STAND = { legL: { a: 0.06, k: 0.06, f: 0 }, legR: { a: -0.04, k: 0.04, f: 0 } };
  const own = lyra('lyraA229', 'lyra', 53, 160, 25, { moves: (F) => ({
    stand: sway(F, 6, 4.6, (a) => Object.assign({ lean: 0.03 + 0.006 * a, headPitch: 0.08, headYaw: 0.05 * a, sway: 0.5 * a }, STAND)),
    // "She walked at exactly the pace she had been walking before. She did not hurry and she did not slow"; "her eyes on the path" (l.448)
    walk: (() => { const keys = []; for (let i = 0; i <= 8; i++) keys.push([i / 8, { base: 'walk', bph: i / 8, quiet: 1, headPitch: 0.2, lean: 0.045 }]); return { n: 8, loop: true, lin: true, period: 1.02, keys }; })(),
    ground: F.pose(6, [[0, F.S(STAND)], [0.5, F.S({ lean: -0.14, fwd: -4, headPitch: 0.1, legL: { a: 0.3, k: 0.12, f: 0 }, legR: { a: -0.25, k: 0.25, f: 0 } })], [1, F.S({ lean: -0.08, headPitch: 0.06, legL: { a: 0.1, k: 0.08, f: 0 }, legR: { a: -0.1, k: 0.1, f: 0 } })]]),
    hurt: F.pose(6, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.3, headPitch: 0.5, sway: -3, legL: { a: 0.3, k: 0.55, f: 0 }, legR: { a: 0, k: 0.4, f: 0 } })], [1, F.S(Object.assign({ lean: 0.06, headPitch: 0.15 }, STAND))]]),
    // "came over the rail like a dropped coat" (l.3702); "Her knees went" (l.4734)
    down: F.pose(9, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.24, headPitch: 0.6, sink: 26, legL: { a: 0.4, k: 0.8, f: 0 }, legR: { a: 0.2, k: 0.8, f: 0 } })], [0.7, F.S({ lean: 0.5, headPitch: 0.7, sway: -4, sink: 52, legL: { a: 0.4, k: 0.9, f: 0 }, legR: { a: 0.2, k: 0.9, f: 0 } })], [1, F.S({ lean: 0.72, headPitch: 0.75, sway: -7, sink: 60, legL: { a: 0.4, k: 0.9, f: 0 }, legR: { a: 0.2, k: 0.9, f: 0 } })]]),
    kneel: F.pose(6, [[0, F.S(STAND)], [1, F.S({ lean: 0.12, headPitch: 0.3, sink: 42, legL: { a: 0.35, k: 0.8, f: 0 }, legR: { a: 0.2, k: 0.8, f: 0 } })]]),
  }) });
  for (const k of ['down', 'kneel']) own.MOVES[k].low = 'kneel'; own.MOVES.kneelDown = own.MOVES.kneel;
  const breast = lyra('lyraB229', 'lyra_a1', 51, 159, 25, { moves: (F) => ({
    hum: sway(F, 8, 3.6, (a) => Object.assign({ lean: 0.05 + 0.012 * a, headPitch: 0.24, sway: 0.7 * a }, STAND)),
    // "She lifted her chin" (l.6080); "her whole body went into it" (l.3950)
    sing: sway(F, 10, 4, (a) => Object.assign({ lean: -0.03 + 0.03 * a, headPitch: -0.14 - 0.05 * a, sway: 0.9 * a }, STAND)),
    cost: F.pose(10, [[0, F.S(Object.assign({ lean: -0.03, headPitch: -0.14 }, STAND))], [0.4, F.S({ lean: 0.26, headPitch: 0.42, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: 0, k: 0.22, f: 0 } })], [0.7, F.S({ lean: 0.22, headPitch: 0.3, legL: { a: 0.2, k: 0.26, f: 0 }, legR: { a: 0, k: 0.2, f: 0 } })], [1, F.S(Object.assign({ lean: -0.03, headPitch: -0.14 }, STAND))]]),
    breathe: F.pose(10, [[0, F.S(STAND)], [0.35, F.S({ lean: 0.34, fwd: 4, headPitch: 0.36, legL: { a: 0.24, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [0.8, F.S({ lean: 0.36, fwd: 4, headPitch: 0.4, legL: { a: 0.24, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [1, F.S(STAND)]]),
    whistle: F.pose(6, [[0, F.S(STAND)], [0.4, F.S({ lean: 0.2, fwd: 3, headPitch: -0.1, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.12, k: 0.08, f: 0 } })], [1, F.S(STAND)]]),
  }) });
  const wide = lyra('lyraC229', 'lyra_a2', 99, 159, 50, { hx: 51, wide: 40, moves: (F) => ({ door: F.pose(2, [[0, F.S({ lean: 0.04, headPitch: 0.3 })], [1, F.S({ lean: 0.04, headPitch: 0.3 })]]) }) });
  if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) {
    const by = {}, MV = {}; for (const F of [wide, breast, own]) for (const m of F === own ? ['stand', 'walk', 'ground', 'hurt', 'down', 'kneel', 'kneelDown'] : F === breast ? ['hum', 'sing', 'cost', 'breathe', 'whistle'] : ['door']) { by[m] = F; MV[m] = F.MOVES[m]; }
    // (on the stool of the Rite she keeps the picture that js/seated134.js made for it)
    PEOPLE229.figure('lyra', { MOVES: MV, of: (e, dress, mv) => (e.sprite === 'lyra_seated' ? null : by[mv] || own), as: { hush: 'kneel', drop: 'kneel' } });
  }
  return { J, paint, bare, felt, own, breast, wide };
})();
if (typeof window !== 'undefined') window.FIGS229A = FIGS229A;
