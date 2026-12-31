// ============================================================
//  lane236 — Phase 236 (30 Dec 2026): the Hollow's lane. Book One, ch. 11, "The Greening" (l.3506 to 3548).
//
//  "There were nineteen children in the Hollow, and one of them was on a ship. ... Thirteen lived on the left. She went to the left."
//
//  1. FIGS236: the people of the lane, posed from the paintings there are (no new one): a man and a woman who can be held by the
//     feet, kneel at a tub, keep a word under a hand or walk with a hand on the shoulder in front; Surgeon-Grafter Rooke with the
//     saw; Hob Wendle in his bandages with a man across his shoulders; Lissa Merrow, eleven, whose arms end in bandages below the
//     elbow (js/assets.js `wren`, without her flowers and her hands); the children; and Old Harrow from behind (js/gate236.js).
//  2. LANE236: the lane itself (the south of js/hollow30.js's map), its people in peace, and the walk, played.
//  Lines quoted are the book's. Every other line, name, time and measure is [PROPOSED].
// ============================================================
'use strict';

const FIGS236 = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || typeof MOVES203 === 'undefined' || typeof PAINTFOLK === 'undefined') return null;
  const E = MOVES203.engine, { clamp, N3 } = E, { make } = MOVES221, PI = Math.PI;
  const hash = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const legs = (a, k, b, j, f, g) => ({ legL: { a, k, f: f || 0 }, legR: { a: b, k: j == null ? k : j, f: g || 0 } });
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const lum = (c) => ((c & 255) * 0.3 + (c >>> 8 & 255) * 0.55 + (c >>> 16 & 255) * 0.15) / 255;
  const redraw = (sp, f) => { const d = sp.data.slice(); for (let i = 0; i < d.length; i++) if (d[i] >>> 24) { const c = f(d[i], i % sp.w, (i / sp.w) | 0); if (c != null) d[i] = c; } const out = Object.assign({}, sp, { data: d }); delete out.img; return out; };
  const once = (name, f) => { let of = null, out = null; return () => { const sp = Engine.sprites[name]; if (!sp || !(sp.data instanceof Uint32Array)) return null; if (of !== sp.data) { of = sp.data; out = f(sp); } return out; }; };
  const page = (n) => [n, [[0.2, 0.2, 0.2, 0.2, 0.1]]];   // a clear page, for what is drawn on it here
  const pageOf = (m, bone) => { const p = m.parts.findIndex((P) => P.name.startsWith('over-' + bone)), off = m.parts[p].off; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x + off; if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; } } return { p, off }; };
  // puts paint on the page of what his right hand holds; dx, dy from that hand, in the enlarged painting's pixels
  const paper = (m, J, name, cap) => { const S = pageOf(m, name), cx = m.W0 >> 1; m.parts[S.p].off = S.off + cx - Math.round(J.handR[0] * m.K); m.parts[S.p].cap = cap * m.K; const y0 = J.handR[1] * m.K; return (dx, dy, c, th) => { const x = Math.round(cx + dx), y = Math.round(y0 + dy); if (x < 0 || x >= m.W0 || y < 0 || y >= m.H) return; const i = y * m.W + S.off + x; m.owner[i] = S.p; m.al[i] = 1; m.data[i] = c; m.thick[i] = Math.max(0.9, th); }; };
  // a back that nobody painted, on a page of its own (the way of js/figs235.js): f(X, Y, x, y) gives the place on the painting its cloth is taken from, [x, y], or the colour
  const fold = (v, a, b) => { const n = b - a, t = (((v - a) % (2 * n)) + 2 * n) % (2 * n); return a + (t < n ? t : 2 * n - t); };
  const strands = (x, y, r, g, b) => { const k = 0.62 + 0.62 * hash(x >> 1, y >> 4, 3) + 0.16 * hash(x, y, 4); return rgb(r * k, g * k, b * k); };
  const plain = (X, Y, x, y, c, mid) => { const w = Math.sin(X * 0.9 + 1.3 * Math.sin(X * 0.37)) * (0.35 + 0.65 * clamp((Y - 40) / 50, 0, 1)), k = (0.86 + 0.17 * w + 0.12 * (hash(x, y >> 1, 4) - 0.5) + 0.08 * (hash(x >> 2, y >> 3, 9) - 0.5)) * (Math.abs(X - mid) < 0.5 && Y > 30 ? 0.72 : 1); return rgb(c[0] * k, c[1] * k, c[2] * k); };
  const rear = (m, names, f) => { const { K, W, W0, H, data, al } = m, R = pageOf(m, 'rear').off; for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) { const X = (x + 0.5) / K, Y = (y + 0.5) / K, q = f(X, Y, x, y); let c = 0; if (Array.isArray(q)) { const j = Math.floor(clamp(q[1], 0, H / K - 1) * K) * W + Math.floor(clamp(q[0], 0, W0 / K - 1) * K); if (al[j]) c = data[j]; } else c = q || 0; data[y * W + x + R] = c; } for (const P of m.parts) if (names.includes(P.name)) P.o = Object.assign({}, P.o, { rear: R }); };
  const BODY = ['head', 'torso', 'skirt'];
  // the whole of somebody turned over as one thing about the hips (pit: 90 degrees is flat on the back; yaw: which way the head lies; ph: how high)
  const whole = (T, P, k) => { if (!P.pit && !P.yaw) return; const Q = k.mm(k.rz(P.yaw || 0), k.rx(P.pit || 0)), o = T.pelvis.c.slice(); for (const b of Object.keys(T)) { const t = T[b], v = k.mv(Q, k.sub(t.c, o)); T[b] = Object.assign({}, t, { R: k.mm(Q, t.R), c: [o[0] + v[0], o[1] + v[1], (P.ph || 0) * k.K + v[2]] }); } };
  const TURNS = ['pit', 'yaw', 'ph', 'cut', 'tool'];
  const tools = (F) => ({ RT: (x, y, z, pole, d, slide) => ({ wpn: F.HOLD([x, y, z], d || F.D0, slide || 0, N3(pole || [-0.7, -0.4, -0.5])) }), LT: (x, y, z, pole) => ({ armL: F.LEFT([x, y, z], pole || [0.7, -0.4, -0.5]) }), Z: F.B.hipZ + F.B.torso - 3,
    O: (...o) => F.S(Object.assign({}, ...o)), gait: (o, x) => Object.assign({ n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({}, o, { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) }, x || {}) });
  const guard = (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) });

  // ---------------------------------------------------------------- what a man and a woman of the lane do alike
  function folk(F2, own, up) {
    const T = tools(F2), { RT, LT, Z, O, gait } = T, U = up || 0, pose = F2.pose, one = (q) => pose(1, [[0, q], [1, q]]), side = Math.abs(F2.R0[0]) + 1, low = F2.R0[2];
    const REST = Object.assign({ headPitch: 0.05, lean: 0.02 }, legs(0.06, 0.06, -0.05, 0.05), RT(-side, 4, low), LT(side, 4, low));
    // "Everybody who was held fast in that lane was keeping it under a hand." (l.3510): the hand is on the mouth; to ask, it comes a little way off it
    const HAND = (y, z, q) => O(REST, { headPitch: 0.16, lean: 0.05 }, legs(0.02, 0.03, -0.02), RT(-4, y, z, [-0.8, -0.1, -0.5]), q), UNDER = HAND(17, Z + 3 + U), SAYS = HAND(26, Z - 3 + U, { lean: 0.13, headPitch: 0.02 });
    // behind her, "hands on the shoulder in front"
    const ON = Object.assign({ headPitch: 0.1, lean: 0.05 }, RT(-7, 40, Z - 3, [-0.7, -0.2, -0.6]), LT(side, 5, low));
    // held fast, and a hand put out to somebody who has come
    const REACH = O(REST, { lean: 0.12, headPitch: 0.0 }, RT(-10, 40, Z - 14));
    const DOWN = (o) => O({ sink: 2, lean: 0.46, headPitch: 0.06, ...legs(0.22, 1.7, 0.08, 1.62) }, RT(-10, 38, 34, [-0.8, -0.3, 0.1]), LT(10, 38, 34, [0.8, -0.3, 0.1]), o);
    const KNEE1 = (y, z, q) => O({ sink: 2, lean: 0.12, headPitch: 0.1, ...legs(1.3, 1.5, 0.02, 1.55) }, RT(-4, y + 2, Z - 26 + U + z, [-0.8, -0.1, -0.5]), LT(16, 26, 52), q);
    return Object.assign({
      idle: one(O(REST)), stand: pose(4, [[0, O(REST)], [0.5, O(REST, { headYaw: 0.06, lean: 0.035 })], [1, O(REST)]], { loop: true, period: 4.4 }), walk: gait({ headPitch: 0.06, ...RT(-side, 6, low), ...LT(side, 6, low) }),
      line: gait(ON), lineStand: pose(4, [[0, O(ON, legs(0.1, 0.1, -0.08))], [0.5, O(ON, legs(0.1, 0.1, -0.08), { headYaw: 0.14 })], [1, O(ON, legs(0.1, 0.1, -0.08))]], { loop: true, period: 3.8 }),
      under: pose(6, [[0, UNDER], [0.5, HAND(17, Z + 3 + U, { headYaw: 0.12, lean: 0.07 })], [1, UNDER]], { loop: true, period: 3.6 }),
      ask: pose(8, [[0, UNDER], [0.25, SAYS], [0.6, HAND(27, Z - 4 + U, { lean: 0.15, headPitch: -0.02, headYaw: 0.1 })], [0.8, UNDER], [1, UNDER]], { loop: true, period: 3.4 }),
      reach: pose(4, [[0, REACH], [0.5, O(REACH, { lean: 0.15 })], [1, REACH]], { loop: true, period: 3 }),
      still: one(O(REST, { headPitch: 0.62, lean: 0.1 }, legs(0.02, 0.05, -0.02), RT(-side + 3, 6, low - 1), LT(side - 3, 6, low - 1))),
      // down on one knee in a doorway, and the knee gone into the stone
      knee: pose(8, [[0, KNEE1(17, 0, {})], [0.3, KNEE1(27, -6, { lean: 0.2, headPitch: -0.12 })], [0.62, KNEE1(27, -6, { lean: 0.22, headPitch: -0.14, headYaw: 0.1 })], [0.85, KNEE1(17, 0, {})], [1, KNEE1(17, 0, {})]], { loop: true, period: 4.2 }), kneeStill: one(O({ sink: 2, lean: 0.34, headPitch: 0.56, ...legs(1.3, 1.5, 0.02, 1.55) }, RT(-14, 20, 50), LT(16, 26, 52))),
      // at the washtub, "with both arms in it to the elbow"
      tub: pose(6, [[0, DOWN()], [0.4, DOWN({ headPitch: -0.16, lean: 0.36 })], [0.7, DOWN({ headPitch: -0.12, headYaw: 0.2, lean: 0.38 })], [1, DOWN()]], { loop: true, period: 5.2 }),
      wash: pose(8, [[0, DOWN({ twC: 0.12 })], [0.5, DOWN({ twC: -0.12, lean: 0.5 })], [1, DOWN({ twC: 0.12 })]], { loop: true, period: 1.8 }), tubStill: one(DOWN({ lean: 0.62, headPitch: 0.5 })),
    }, own ? own(T, REST, one) : null);
  }

  // ---------------------------------------------------------------- 1. a man (the orchardman's painting, js/paintfolk76.js's joints)
  const MJ = { root: [30, 74], neck: [30, 25], shR: [13, 32], shL: [47, 32], elbowR: [7, 56], elbowL: [53, 56], handR: [6, 86], handL: [53, 87], hipR: [22, 78], hipL: [38, 78], kneeR: [20, 112], kneeL: [39, 112], ankleR: [17, 150], ankleL: [42, 150] };
  const arm = (o) => Object.assign({ pri: 0.75, back: 'mirror' }, o);
  function man(key, paint) {
    const F = make({ key, sprite: 'f236_' + key, paint, w: 60, cx: 30, J: MJ, hair: 9, hipZ: 84, grip: [6, 86, 6, 110], num: TURNS, stride: 0.32, step: 0.9, deep: 0.84, depth: 13, hemAt: 112,
      parts: [['head', 'head', [[30, 6, 30, 17, 11]], { ymax: 24, cap: 9, back: 'hair' }], ['torso', 'torso', [[30, 26, 30, 64, 15]], { cap: 11, back: 'edge' }], ['skirt', 'pelvis', [[30, 68, 30, 112, 20]], { ymin: 60, ymax: 117, cap: 12, back: 'edge' }],
        ['armUR', 'armUR', [[13, 32, 7, 56, 7]], arm({ cap: 5.5 })], ['armFR', 'armFR', [[7, 56, 6, 88, 5.5]], arm({ cap: 4 })], ['armUL', 'armUL', [[47, 32, 53, 56, 7]], arm({ cap: 5.5 })], ['armFL', 'armFL', [[53, 56, 53, 89, 5.5]], arm({ cap: 4 })],
        ['shinR', 'shinR', [[20, 112, 17, 152, 8]], arm({ ymin: 114, cap: 6 })], ['shinL', 'shinL', [[39, 112, 41, 140, 8]], arm({ ymin: 114, ymax: 143, cap: 6 })], ['bootL', 'bootL', [[41, 146, 43, 156, 9]], arm({ ymin: 143, xmin: 31, cap: 6 })]],
      ghosts: [['thighR', 22, 78, 20, 114, 8.5], ['thighL', 38, 78, 39, 114, 8.5]], over: [page('weapon'), page('t1')],
      rig: { bones(T, P, k) { T.bootL = Object.assign({}, T.shinL); if (P.cut) delete T.bootL; if (Math.round(P.tool || 0) === 2 && T.weapon) T.t1 = Object.assign({}, T.weapon); if (Math.round(P.tool || 0) !== 1) delete T.weapon; whole(T, P, k); } },
      touch: drawChair, guard, moves: (F2) => folk(F2, (T, REST, one) => {
        const { RT, LT, Z, O } = T, pose = F2.pose;
        // "Lewin Tilling was in his own doorway with a chair in his arms. ... there was nowhere to put it."
        const CHAIR = (z, q) => O(REST, { tool: 1, lean: -0.05, headPitch: 0.12 }, legs(0.05, 0.08, -0.04), RT(-15, 25, Z - 20 + z, [-0.9, -0.2, -0.4]), LT(15, 25, Z - 22 + z, [0.9, -0.2, -0.4]), q);
        // "Tilling had his arms full. He bit on the chair."
        const BITE = (a) => CHAIR(8, { headPitch: 0.5, lean: 0.12 + a, sway: a * 20 });
        const OVER = (a) => O({ pit: PI / 2, yaw: PI / 2, ph: 12, cut: 1, headPitch: 0.3 + a, ...legs(0.5, 0.5, 0.34, 0.6) }, RT(-6, 30, Z - 6 + 8 * a), LT(8, 34, Z - 10 - 8 * a));
        return { chair: pose(4, [[0, CHAIR(0)], [0.5, CHAIR(1.5, { headYaw: 0.16 })], [1, CHAIR(0)]], { loop: true, period: 4 }), bite: pose(4, [[0, BITE(0)], [0.5, BITE(0.05)], [1, BITE(0)]], { loop: true, period: 0.9 }), over: pose(4, [[0, OVER(0)], [0.5, OVER(0.12)], [1, OVER(0)]], { loop: true, period: 1.15 }),
          axe: pose(10, [[0, O(REST, { tool: 2, lean: -0.08, twC: 0.4, headPitch: 0 }, legs(0.3, 0.3, -0.24, 0.2), RT(-16, 6, Z + 22, [-0.8, -0.4, 0.1], [-0.3, -0.5, 0.8]), LT(2, 14, Z + 12))], [0.45, O(REST, { tool: 2, lean: 0.34, twC: -0.3, headPitch: 0.04, fwd: 4 }, legs(0.42, 0.44, -0.24, 0.16), RT(4, 42, Z - 26, [-0.8, -0.4, 0], [0.1, 0.94, 0.1]), LT(6, 32, Z - 28))], [0.6, O(REST, { tool: 2, lean: 0.32, twC: -0.28, headPitch: 0.04, fwd: 4 }, legs(0.42, 0.44, -0.24, 0.16), RT(4, 41, Z - 27, [-0.8, -0.4, 0], [0.1, 0.94, 0.1]), LT(6, 31, Z - 29))], [1, O(REST, { tool: 2, lean: -0.08, twC: 0.4, headPitch: 0 }, legs(0.3, 0.3, -0.24, 0.2), RT(-16, 6, Z + 22, [-0.8, -0.4, 0.1], [-0.3, -0.5, 0.8]), LT(2, 14, Z + 12))]], { loop: true, period: 1.7 }),
          axeStill: one(O(REST, { tool: 2, headPitch: 0.3, lean: 0.06 }, RT(-20, 8, Z - 44, null, [0, 0.35, -1]))) };
      }) });
    return F;
  }
  // the chair out of the game's own painting of one (js/assets.js `chair`), at a man's size, its back's top at his chin; and on the same page's other half nothing
  function drawChair(m) {
    const sp = Engine.sprites.chair, P = paper(m, MJ, 'weapon', 7), K = m.K; if (!sp || !(sp.data instanceof Uint32Array)) return; const s = 0.62;
    for (let y = 0; y < sp.h * s * K; y++) for (let x = 0; x < sp.w * s * K; x++) { const c = sp.data[Math.floor(y / s / K) * sp.w + Math.floor(x / s / K)]; if (c >>> 24 > 127) P(x - sp.w * s * K / 2 + 15 * K, y - 26 * K, c, 3 * K); }
    const wood = (l) => rgb(46 + 96 * l, 36 + 78 * l, 26 + 56 * l), iron = (l) => rgb(30 + 120 * l, 31 + 122 * l, 34 + 126 * l), Q = paper(m, MJ, 't1', 3);
    for (let y = -8 * K; y < 44 * K; y++) for (let d = -1.2 * K; d < 1.2 * K; d++) { const u = Math.abs(d + 0.5) / (1.2 * K); Q(d + 0.5, y, wood(0.3 + 0.35 * (1 - u) + 0.14 * hash(d, y >> 2, 5)), 1.2 * K * Math.sqrt(1 - u * u)); }
    for (let y = 34 * K; y < 48 * K; y++) for (let d = -3 * K; d < 12 * K; d++) { const X = (d + 0.5) / K, Y = (y + 0.5) / K - 34, top = X < 2 ? 2.4 : 2.4 - (X - 2) * 0.26, bot = X < 2 ? 7.4 : 7.4 + (X - 2) * 0.6; if (Y < top || Y > bot) continue; const edge = X > 10; Q(d + 0.5, y, iron((edge ? 0.86 : 0.34) + 0.12 * hash(d >> 1, y >> 1, 6)), (edge ? 0.6 : 2.4 - X * 0.15) * K); }
  }
  const MAN = man('man236', () => Engine.sprites.townsman);

  // ---------------------------------------------------------------- 2. a woman whose arms hang free: the kerchiefed head of `townswoman` on the body that `lyra` was first
  // painted with, the shawl dun and the skirt grey-brown, so that nobody takes her for the Cantor
  const WJ = { root: [31, 78], neck: [31, 24], shR: [14, 36], shL: [48, 36], elbowR: [8, 62], elbowL: [55, 62], handR: [4.5, 95], handL: [59.5, 95], hipR: [25, 86], hipL: [37, 86], kneeR: [24, 122], kneeL: [38, 122], ankleR: [23, 160], ankleL: [40, 160] };
  const womanPaint = (() => { let a = null, b = null, out = null; return () => {
    const L = Engine.sprites.lyra, H = Engine.sprites.townswoman; if (!L || !H || !(L.data instanceof Uint32Array) || !(H.data instanceof Uint32Array)) return null; if (a === L.data && b === H.data) return out; a = L.data; b = H.data;
    out = redraw(L, (c, x, y) => { const r = c & 255, g = c >>> 8 & 255, q = c >>> 16 & 255, l = lum(c) * 255; if (y < 74 && g >= r - 2 && g > q + 6) return rgb(l * 1.16, l * 1.0, l * 0.8); if (y > 60 && y < 146 && x > 4 && x < 58 && r - q < 34 && l < 110) return rgb(l * 1.42 + 6, l * 1.34 + 6, l * 1.2 + 5); if (y >= 36 && y < 76 && r - q < 26) return rgb(l * 1.25 + 8, l * 1.12 + 6, l * 0.92 + 4); return null; });
    const w = L.w, d = out.data; for (let y = 0; y < 27; y++) for (let x = 14; x < 48; x++) if (y < 24 || Math.abs(x - 31) > 8) d[y * w + x] = y < 24 ? 0 : d[y * w + x];
    // her head, kerchief and all, down to where it lies on the shoulders
    for (let y = 0; y < 30; y++) for (let x = 0; x < H.w; x++) { const c = H.data[y * H.w + x], X = x + 8; if (!(c >>> 24) || X < 0 || X >= w) continue; const r = c & 255, q = c >>> 16 & 255, l = lum(c); if (y > 23 && !(l > 0.42 && r - q > 14 && Math.abs(x - 22) < 14)) continue; if (Math.abs(x - 22) > 13) continue; d[(y + 2) * w + X] = c; }
    return out; }; })();
  const WOMAN = make({ key: 'woman236', sprite: 'f236_woman', paint: womanPaint, w: 65, h: 170, cx: 31, J: WJ, hair: 9, hipZ: 86, grip: [4.5, 95, 4.5, 118], num: TURNS, stride: 0.24, step: 0.8, deep: 0.84, depth: 14, hemAt: 140,
    parts: [['head', 'head', [[30, 8, 30, 18, 11]], { ymax: 26, cap: 9.5, back: 'hair' }], ['torso', 'torso', [[31, 30, 31, 60, 16]], { ymin: 22, ymax: 70, cap: 11, back: 'edge' }], ['skirt', 'pelvis', [[31, 74, 31, 140, 27]], { ymin: 64, ymax: 146, cap: 14, back: 'edge' }],
      ['armUR', 'armUR', [[14, 36, 8, 62, 6.5]], arm({ cap: 5.4, pri: 0.7 })], ['armFR', 'armFR', [[7, 62, 4.5, 97, 5.6]], arm({ cap: 4, pri: 0.7 })], ['armUL', 'armUL', [[48, 36, 55, 62, 6.5]], arm({ cap: 5.4, pri: 0.7 })], ['armFL', 'armFL', [[56, 62, 60, 97, 5.6]], arm({ cap: 4, pri: 0.7 })],
      ['shinR', 'shinR', [[23, 146, 23, 166, 8]], arm({ ymin: 145, cap: 5.4 })], ['shinL', 'shinL', [[40, 146, 41, 166, 8]], arm({ ymin: 145, cap: 5.4 })]],
    ghosts: [['thighR', 25, 88, 24, 122, 8], ['thighL', 37, 88, 38, 122, 8], ['shinR', 24, 122, 23, 146, 7], ['shinL', 38, 122, 40, 146, 7]], over: [page('rear')], rig: { bones: whole }, guard,
    touch: (m) => rear(m, BODY, (X, Y, x, y) => (Y < 29 - 0.05 * (X - 30) ** 2 + 4 ? plain(X, Y, x, y, [150 - 1.2 * Math.abs(X - 30) * 2, 136 - 2 * Math.abs(X - 30), 102 - 1.6 * Math.abs(X - 30)], 30) : Y < 58 - 0.03 * (X - 31) ** 2 ? plain(X, Y + X * 0.5, x, y, [84, 73, 58], 31) : Y < 72 ? plain(X, Y, x, y, [66, 58, 47], 31) : [fold(X, 8, 28), Y])), moves: (F2) => folk(F2, null, 7) });

  // ---------------------------------------------------------------- 3. Surgeon-Grafter Rooke, the hush-saw in his right hand as he is painted
  const RJ = { root: [31.5, 74], neck: [31.5, 22], shR: [13, 32], shL: [48, 32], elbowR: [8, 57], elbowL: [54, 57], handR: [6, 84], handL: [54, 85], hipR: [25, 80], hipL: [39, 80], kneeR: [25, 114], kneeL: [41, 114], ankleR: [24, 150], ankleL: [43, 150] };
  const ROOKE = make({ key: 'rooke236', sprite: 'f236_rooke', paint: () => Engine.sprites.rooke, w: 59, cx: 31.5, J: RJ, hair: 5, hipZ: 84, grip: [6, 84, 17, 122], num: TURNS, stride: 0.3, step: 0.85, deep: 0.82, depth: 13, hemAt: 124,
    parts: [['head', 'head', [[31, 6, 31, 16, 10]], { ymax: 22, cap: 9, back: 'hair' }], ['torso', 'torso', [[31.5, 26, 31.5, 60, 15]], { ymax: 68, cap: 11, back: 'edge' }], ['skirt', 'pelvis', [[33, 70, 34, 124, 20]], { ymin: 60, ymax: 129, cap: 12, back: 'edge' }], ['weapon', 'weapon', [[8, 91, 18, 124, 5]], { ymin: 88, xmax: 22, pri: 0.5, cap: 1.4, back: 'mirror' }],
      ['armUR', 'armUR', [[13, 32, 8, 57, 7]], arm({ cap: 5.4, xmax: 18 })], ['armFR', 'armFR', [[8, 58, 5.5, 85, 5.6]], arm({ cap: 4.2, xmax: 13, ymax: 90 })], ['armUL', 'armUL', [[48, 32, 54, 57, 7]], arm({ cap: 5.4, xmin: 45 })], ['armFL', 'armFL', [[54, 58, 54, 88, 5]], arm({ cap: 4.2, xmin: 50, ymax: 95 })],
      ['shinR', 'shinR', [[25, 128, 22, 154, 8]], arm({ ymin: 129, cap: 6 })], ['shinL', 'shinL', [[42, 128, 46, 154, 8]], arm({ ymin: 129, cap: 6 })]],
    ghosts: [['thighR', 25, 80, 25, 114, 8], ['thighL', 39, 80, 41, 114, 8], ['shinR', 25, 114, 24, 131, 7.5], ['shinL', 41, 114, 42, 131, 7.5]], guard,
    moves(F2) {
      const T = tools(F2), { RT, LT, Z, O, gait } = T, pose = F2.pose, one = (q) => pose(1, [[0, q], [1, q]]), REST = Object.assign({ headPitch: 0.06, lean: 0.03 }, legs(0.08, 0.08, -0.06, 0.05), RT(-23, 5, Z - 48), LT(22, 5, Z - 48));
      const KNEE = { sink: 2, ...legs(1.3, 1.5, 0.02, 1.55) }, CUT = (a) => O(KNEE, { lean: 0.86, headPitch: 0.02, twC: -0.1 - 0.12 * a }, RT(-10, 46 + 9 * a, 24, [-0.8, -0.3, 0.3], [0.5, 0.86, -0.06]), LT(14, 48, 22, [0.8, -0.2, 0.2]));
      // "He knelt on a step with the saw across his knees and watched her, and then he looked at the saw."
      const ACROSS = (q) => O(KNEE, { lean: 0.12 }, RT(-15, 24, 46, [-0.9, -0.2, -0.2], [0.98, 0.2, 0]), LT(16, 26, 46, [0.9, -0.2, -0.2]), q);
      return { idle: one(O(REST)), stand: one(O(REST)), walk: gait({ headPitch: 0.08, ...RT(-23, 7, Z - 47), ...LT(22, 7, Z - 47) }), saw: pose(6, [[0, CUT(-1)], [0.5, CUT(1)], [1, CUT(-1)]], { loop: true, period: 0.9 }), kneel: one(O(KNEE, { lean: 0.3, headPitch: 0.1 }, RT(-14, 28, 34), LT(15, 30, 34))),
        watch: one(ACROSS({ headPitch: -0.08, headYaw: 0.1 })), look: one(ACROSS({ headPitch: 0.6 })), take: gait({ headPitch: 0.1, lean: 0.06, ...RT(-23, 7, Z - 47), ...LT(16, 40, Z - 16) }) };
    } });

  // ---------------------------------------------------------------- 4. Hob Wendle, "told to stay off his feet for a month", in his bandages
  const HJ = { root: [31, 72], neck: [31, 20], shR: [11, 32], shL: [51, 32], elbowR: [5, 57], elbowL: [57, 57], handR: [6, 84], handL: [57, 84], hipR: [22, 78], hipL: [41, 78], kneeR: [20, 112], kneeL: [44, 112], ankleR: [17, 150], ankleL: [46, 150] };
  const hobPaint = once('hob', (sp) => redraw(sp, (c, x, y) => { if (y < 133) return null; const l = lum(c), wrap = ((y + (x >> 2) * (x < 31 ? 1 : -1)) % 5 + 5) % 5 === 0 ? 0.72 : 1, v = (120 + 175 * l) * wrap, m = y > 154 ? 0.7 : 1; return rgb(v * m, v * 0.95 * m, v * 0.84 * m); }));
  const HOB = make({ key: 'hob236', sprite: 'f236_hob', paint: hobPaint, w: 63, cx: 31, J: HJ, hair: 4, hipZ: 84, grip: [6, 84, 6, 108], num: TURNS, stride: 0.28, step: 0.8, deep: 0.86, depth: 15, hemAt: 118,
    parts: [['head', 'head', [[31, 6, 31, 14, 9]], { ymax: 20, cap: 9, back: 'hair' }], ['torso', 'torso', [[31, 26, 31, 60, 20]], { ymax: 66, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[31, 68, 31, 118, 23]], { ymin: 58, ymax: 121, cap: 13, back: 'edge' }],
      ['armUR', 'armUR', [[10, 32, 5, 57, 8]], arm({ cap: 6.4, xmax: 13 })], ['armFR', 'armFR', [[4, 58, 5, 86, 5.6]], arm({ cap: 4.6, xmax: 8.6, ymax: 91 })], ['armUL', 'armUL', [[53, 32, 57, 57, 8]], arm({ cap: 6.4, xmin: 50 })], ['armFL', 'armFL', [[59, 58, 59, 86, 5.6]], arm({ cap: 4.6, xmin: 55.4, ymax: 91 })],
      ['shinR', 'shinR', [[19, 122, 15, 154, 9]], arm({ ymin: 121, cap: 6.4 })], ['shinL', 'shinL', [[45, 122, 49, 154, 9]], arm({ ymin: 121, cap: 6.4 })]],
    ghosts: [['thighR', 22, 78, 20, 122, 9], ['thighL', 41, 78, 44, 122, 9]], guard,
    moves(F2) { const T = tools(F2), { RT, LT, Z, O, gait } = T, one = (q) => F2.pose(1, [[0, q], [1, q]]), REST = Object.assign({ headPitch: 0.06 }, legs(0.08, 0.08, -0.06, 0.05), RT(-26, 5, Z - 48), LT(26, 5, Z - 48)), UP = { lean: 0.2, headPitch: -0.02, ...RT(-24, 16, Z + 6, [-0.9, -0.1, -0.4]), ...LT(24, 16, Z + 6, [0.9, -0.1, -0.4]) };
      return { idle: one(O(REST)), stand: one(O(REST)), walk: gait({ headPitch: 0.08, ...RT(-26, 7, Z - 46), ...LT(26, 7, Z - 46) }), carry: gait(UP), carryStand: one(O(UP, legs(0.16, 0.2, -0.12, 0.12))) }; } });

  // ---------------------------------------------------------------- 5. Lissa Merrow, eleven. "Her forearms ended in neat white bandages a hand's width below the elbow" (l.1089)
  // No painting is of her. The child who sings (`wren`) without her flowers, the hair plain brown and shorter, in a blue-grey dress; her hands were painted
  // clasped, so the dress is carried up over the place, and her forearms are drawn here: to where they end, in linen
  const LJ = { root: [16, 56], neck: [16, 24], shR: [7.5, 30], shL: [24.5, 30], elbowR: [4.6, 43], elbowL: [27.4, 43], handR: [4.0, 51], handL: [28.0, 51], hipR: [12.8, 60], hipL: [19.2, 60], kneeR: [13, 79], kneeL: [19, 79], ankleR: [13, 101], ankleL: [19, 101] };
  const child = (hue, o) => once('wren', (sp) => { const out = redraw(sp, (c, x, y) => {
    const r = c & 255, q = c >>> 16 & 255, l = lum(c), face = y > 6 && y < 20 && x > 11 && x < 20, hair = y < 33 && !face && (r - q > 26 || y < 13) && !(y > 18 && x > 10 && x < 21);
    if (hair) { const k = y < 11 ? 0.26 + 0.16 * hash(x, y >> 2, o.seed) : Math.min(0.44, 0.1 + l * 0.8); return rgb(255 * k * hue.hair[0], 255 * k * hue.hair[1], 255 * k * hue.hair[2]); }
    if (r - q > 20 || face) return null; return rgb(l * hue.dress[0], l * hue.dress[1], l * hue.dress[2]); });
    const d = out.data, w = sp.w; if (o.nohands) for (let y = 44; y < 58; y++) for (let x = 9; x < 24; x++) d[y * w + x] = d[(y + 15) * w + x];
    for (const [x, y, v] of [[14, 14, 0], [15, 14, 0], [16, 14, 0], [14, 15, 1], [15, 15, 1], [16, 15, 1], [14, 16, 0], [15, 16, 0], [16, 16, 0], [14, 13, 0], [15, 13, 0], [16, 13, 0]]) { const c = d[(v ? 17 : 12) * w + x], k = v ? 0.62 : 0.96; d[y * w + x] = rgb((c & 255) * k, (c >>> 8 & 255) * k, (c >>> 16 & 255) * k); }   // (her mouth is shut)
    out.hs = o.hs; return out; });
  const LINEN = [118, 146, 172, 196, 214, 228];
  function stump(m, part, J0, J1, side) {   // a forearm as far as it goes: round, wound in linen, rounded off
    const K = m.K, p = m.parts.findIndex((P) => P.name === part), dx = J1[0] - J0[0], dy = J1[1] - J0[1], L2 = dx * dx + dy * dy; for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; }
    for (let y = Math.floor((J0[1] - 3) * K); y < (J1[1] + 4) * K; y++) for (let x = 0; x < m.W0; x++) { const X = (x + 0.5) / K - J0[0], Y = (y + 0.5) / K - J0[1], t = clamp((X * dx + Y * dy) / L2, 0, 1), r = 2.7 + 0.3 * t, ex = X - dx * t, ey = Y - dy * t, e = Math.hypot(ex, ey) / r; if (e > 1) continue; const i = y * m.W + x;
      const turn = ((y + (x >> 1)) % 5) === 0 ? 1 : 0, v = LINEN[clamp(Math.floor((0.72 - 0.3 * ex / r * side - (e > 0.74 ? 0.2 : 0) - 0.18 * turn) * 6), 0, 5)]; m.owner[i] = p; m.al[i] = 1; m.data[i] = rgb(v, v * 0.97, v * 0.88); m.thick[i] = Math.max(1, Math.sqrt(1 - e * e) * r * K); }
  }
  // the tin cup, "pressed carefully from both sides"
  function drawCup(m) { const K = m.K, P = paper(m, LJ, 'weapon', 3); for (let y = -4 * K; y < 3 * K; y++) for (let d = -2.8 * K; d < 2.8 * K; d++) { const u = Math.abs(d + 0.5) / (2.8 * K), l = (y < -3.2 * K ? 0.92 : 0.66) - 0.34 * u + (d > 0 && d < 1.4 * K ? 0.12 : 0); P(d + 5.4 * K, y, rgb(170 * l, 178 * l, 184 * l), 2.8 * K * Math.sqrt(Math.max(0.05, 1 - u * u))); } }
  const kidParts = (own) => [['head', 'head', [[16, 6, 16, 16, 8]], { ymax: 22, cap: 7.5, back: 'hair' }], ['torso', 'torso', [[16, 28, 16, 48, 8.5]], { ymin: 19, ymax: 56, cap: 6, back: 'edge' }], ['skirt', 'pelvis', [[16, 60, 16, 90, 15]], { ymin: 52, ymax: 98, cap: 8, back: 'edge' }], ...own,
    ['shinR', 'shinR', [[13, 99, 13, 108, 5]], arm({ ymin: 97, cap: 4 })], ['shinL', 'shinL', [[19, 99, 19, 108, 5]], arm({ ymin: 97, cap: 4 })]];
  const kidGhosts = [['thighR', 12.8, 60, 13, 79, 5], ['thighL', 19.2, 60, 19, 79, 5], ['shinR', 13, 79, 13, 97, 4.4], ['shinL', 19, 79, 19, 97, 4.4]];
  const kidBack = (m, h) => rear(m, BODY, (X, Y, x, y) => { const d = X - 16, end = 33 - 0.04 * d * d - 3 * hash(x >> 1, 5, 2); if (Y < end && Math.abs(d) < (Y < 20 ? 14 : 8.6)) { const k = 0.14 + 0.16 * hash(x >> 1, y >> 5, 3) + 0.05 * hash(x, y, 4) + (Y < 5 ? 0.05 : 0) - 0.004 * Math.abs(d); return rgb(255 * k * h[0], 255 * k * h[1], 255 * k * h[2]); } return Math.abs(d) < 5 ? [16 + (d < 0 ? -1 : 1) * (5.2 + Math.abs(d)), Math.max(Y, 33)] : [X, Y]; });
  const LISSA = make({ key: 'lissa236', sprite: 'f236_lissa', paint: child({ hair: [0.8, 0.62, 0.46], dress: [232, 250, 282] }, { seed: 5, hs: 0.8, nohands: true }), w: 32, h: 110, cx: 16, J: LJ, hipZ: 48, hair: 4, step: 0.72, stride: 0.2, grip: [4, 51, 4, 70], num: TURNS, deep: 0.8, depth: 8, hemAt: 92,
    parts: kidParts([['armUR', 'armUR', [[6, 30, 4, 48, 5]], { ymin: 26, ymax: 49, pri: 0.85, cap: 4, back: 'mirror' }], ['armUL', 'armUL', [[26, 30, 28, 48, 5]], { ymin: 26, ymax: 49, pri: 0.85, cap: 4, back: 'mirror' }], ['armFR', 'armFR', [[4, 51, 4, 57, 4]], { pri: 0.8, ymin: 49, ymax: 58, xmax: 8, cap: 2.8, back: 'mirror' }], ['armFL', 'armFL', [[28, 51, 28, 57, 4]], { pri: 0.8, ymin: 49, ymax: 58, xmin: 24, cap: 2.8, back: 'mirror' }]]),
    ghosts: kidGhosts, over: [page('weapon'), page('rear')], rig: { mend: 0, isle: 30, bones(T, P) { if (!P.tool) delete T.weapon; } },
    touch(m) { kidBack(m, [0.8, 0.62, 0.46]); stump(m, 'armFR', LJ.elbowR, LJ.handR, 1); stump(m, 'armFL', LJ.elbowL, LJ.handL, -1); drawCup(m); }, guard: (F2) => ({ wpn: F2.HOLD(F2.R(0, 3, 0), F2.D0, 0), armL: F2.LEFT(F2.L(0, 3, 0)) }),
    moves(F2) { const { O, gait } = tools(F2), pose = F2.pose, one = (q) => pose(1, [[0, q], [1, q]]), R = (x, y, z, d, s) => ({ wpn: F2.HOLD(F2.SR(x, y, z), d || F2.D0, s || 0, [-0.6, -0.5, -0.6]) }), L = (x, y, z) => ({ armL: F2.LEFT(F2.SL(x, y, z), [0.6, -0.5, -0.6]) });
      const REST = Object.assign({ headPitch: 0.02 }, legs(0.05, 0.06, -0.05), R(-3, 2, -20), L(3, 2, -20)), PUSHES = { lean: 0.1, headPitch: 0.12, ...R(-7, -4, -17), ...L(7, -4, -17) }, CUP = { tool: 1, ...R(4, 13, -13, [0, 0, -1]), ...L(-4, 13, -13) };
      return { idle: one(O(REST)), stand: one(O(REST)), walk: gait(REST), push: gait(PUSHES), pushStand: one(O(PUSHES, legs(0.12, 0.14, -0.1))), run: gait(Object.assign({}, REST, { lean: 0.14 })),
        // "She put her shoulder to a door."
        shoulder: pose(6, [[0, O(REST, { lean: 0.04, twC: 0.5, turn: 0.5 }, legs(0.24, 0.3, -0.2, 0.2))], [0.4, O(REST, { lean: 0.24, fwd: 5, twC: 0.7, turn: 0.7, headPitch: 0.2 }, legs(0.4, 0.4, -0.36, 0.1))], [0.7, O(REST, { lean: 0.24, fwd: 5, twC: 0.7, turn: 0.7, headPitch: 0.2 }, legs(0.4, 0.4, -0.36, 0.1))], [1, O(REST, { lean: 0.04, twC: 0.5, turn: 0.5 }, legs(0.24, 0.3, -0.2, 0.2))]], { loop: true, period: 1.1 }),
        cup: pose(6, [[0, O(REST, CUP, { sink: 22 }, legs(1.5, 1.45, 1.42, 1.5))], [0.5, O(REST, CUP, { sink: 22, headPitch: 0.16 }, legs(1.5, 1.45, 1.42, 1.5))], [1, O(REST, CUP, { sink: 22 }, legs(1.5, 1.45, 1.42, 1.5))]], { loop: true, period: 5 }) }; } });

  // ---------------------------------------------------------------- 6. the children: two boys' coats and two girls' dresses, hands where they were painted
  const fixed = (key, spr, paint, o) => make(Object.assign({ key, sprite: 'f236_' + key, paint, num: TURNS, deep: 0.82, grip: [o.J.handR[0], o.J.handR[1], o.J.handR[0], o.J.handR[1] + 20], guard, walk: () => ({}), rig: Object.assign({ armsFixed: true }, o.small ? { mend: 0, isle: 30 } : {}),
    moves: (F2) => { const S = F2.S, one = (q) => F2.pose(1, [[0, S(q)], [1, S(q)]]), ST = legs(0.05, 0.05, -0.04, 0.04); return { idle: one(ST), stand: F2.pose(4, [[0, S(ST)], [0.5, S({ headYaw: 0.12, ...ST })], [1, S(ST)]], { loop: true, period: 4 }), walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, { base: 'walk', bph: k, quiet: 1, headPitch: 0.08 }]) }, stoop: one({ lean: 0.4, headPitch: 0.2, ...legs(0.3, 0.4, -0.2, 0.3) }) }; } }, o));
  const GIRL = fixed('girl236', 'wren', child({ hair: [0.62, 0.46, 0.32], dress: [300, 236, 180] }, { seed: 9, hs: 0.62 }), { small: true, w: 32, h: 110, cx: 16, J: Object.assign({}, LJ, { handR: [14, 52], handL: [18, 52] }), hipZ: 48, hair: 4, step: 0.7, stride: 0.2, depth: 8, hemAt: 92, parts: kidParts([]), ghosts: kidGhosts, over: [page('rear')], touch: (m) => kidBack(m, [0.62, 0.46, 0.32]) });
  const BJ = { root: [18.5, 57], neck: [18.5, 22], shR: [7.5, 28], shL: [29.5, 28], elbowR: [3, 44], elbowL: [34, 44], handR: [15, 42], handL: [22, 42], hipR: [12, 62], hipL: [26, 62], kneeR: [11, 86], kneeL: [28, 86], ankleR: [9, 112], ankleL: [30, 112] };
  const boyPaint = once('pim', (sp) => { const out = redraw(sp, (c, x, y) => { const r = c & 255, g = c >>> 8 & 255, q = c >>> 16 & 255, l = lum(c) * 255; if (y < 21 && (y < 9 || Math.abs(x - 18) > 7) && l < 130) return rgb(l * 1.9 + 20, l * 1.5 + 14, l * 0.95 + 6); if (y > 22 && y < 62 && q >= r - 6 && g >= r - 8) return rgb(l * 1.3 + 14, l * 0.86 + 6, l * 0.7 + 4); return null; }); out.hs = 0.58; return out; });   // (straw hair and a red-brown waistcoat: he is not Pim, who is on the ship)
  const BOY = fixed('boy236', 'pim', boyPaint, { small: true, w: 39, h: 120, cx: 18.5, J: BJ, hipZ: 60, hair: 6, step: 0.85, stride: 0.3, depth: 8, hemAt: 70,
    parts: [['head', 'head', [[18, 6, 18, 15, 10]], { ymax: 21, cap: 8, back: 'hair' }], ['torso', 'torso', [[18.5, 28, 18.5, 52, 17]], { ymin: 19, ymax: 58, cap: 8, back: 'edge' }], ['skirt', 'pelvis', [[18.5, 60, 18.5, 72, 14]], { ymin: 54, ymax: 74, cap: 8, back: 'edge' }], ['thighR', 'thighR', [[12, 74, 11, 88, 6]], arm({ ymin: 73, ymax: 88, xmax: 18.5, cap: 5 })], ['thighL', 'thighL', [[26, 74, 28, 88, 6]], arm({ ymin: 73, ymax: 88, xmin: 18.5, cap: 5 })], ['shinR', 'shinR', [[11, 88, 8, 116, 7]], arm({ ymin: 87, xmax: 18.5, cap: 4.6 })], ['shinL', 'shinL', [[28, 88, 31, 116, 7]], arm({ ymin: 87, xmin: 18.5, cap: 4.6 })]],
    ghosts: [['thighR', 12, 62, 11.5, 78, 6], ['thighL', 26, 62, 27, 78, 6]], over: [page('rear')],
    touch: (m) => rear(m, BODY, (X, Y, x, y) => (Y < 21 ? strands(x, y, 150, 116, 68) : Y < 57 ? (Math.abs(X - 18.5) < 11 ? plain(X, Y, x, y, [74, 48, 38], 18.5) : [X, Y]) : [X, Y])) });

  // ---------------------------------------------------------------- 7. Bettany and Hetty Bram, as they are painted, on their feet
  const robed = (key, spr, w, cx, J, hem, back) => fixed(key, spr, () => Engine.sprites[spr], { w, cx, J, hipZ: 82, hair: 7, step: 0.8, stride: 0.22, depth: 15, hemAt: hem - 4,
    parts: [['head', 'head', [[cx, 8, cx, 16, 10]], { ymax: 24, cap: 9.5, back: 'hair' }], ['torso', 'torso', [[cx, 28, cx, 62, w * 0.44]], { ymax: 72, cap: 12, back: 'edge' }], ['skirt', 'pelvis', [[cx, 76, cx, hem, w * 0.44]], { ymin: 66, ymax: hem, cap: 14, back: 'edge' }], ['shinR', 'shinR', [[J.ankleR[0], hem + 2, J.ankleR[0], 156, 8]], arm({ ymin: hem, xmax: cx, cap: 5 })], ['shinL', 'shinL', [[J.ankleL[0], hem + 2, J.ankleL[0], 156, 8]], arm({ ymin: hem, xmin: cx, cap: 5 })]],
    ghosts: [['thighR', ...J.hipR, ...J.kneeR, 8], ['thighL', ...J.hipL, ...J.kneeL, 8], ['shinR', ...J.kneeR, J.ankleR[0], hem, 7], ['shinL', ...J.kneeL, J.ankleL[0], hem, 7]], over: [page('rear')], touch: (m) => rear(m, BODY, back) });
  const RB = (cx, a, b) => ({ root: [cx, 74], neck: [cx, 24], shR: [cx - 18, 34], shL: [cx + 18, 34], elbowR: [cx - 22, 58], elbowL: [cx + 22, 58], handR: [cx - 8, 58], handL: [cx + 8, 58], hipR: [cx - 6, 80], hipL: [cx + 6, 80], kneeR: [cx - 7, 114], kneeL: [cx + 7, 114], ankleR: [a, 152], ankleL: [b, 152] });
  const BETTANY = robed('bettany236', 'bettany', 58, 29, RB(29, 24, 36), 149, (X, Y, x, y) => (Y < 30 - 0.04 * (X - 29) ** 2 ? plain(X, Y, x, y, [150, 138, 104], 29) : plain(X, Y, x, y, Y > 60 && Y < 63 ? [40, 38, 26] : [44, 56, 40], 29))),
    HETTY = robed('hetty236', 'hetty', 78, 36, RB(36, 22, 54), 143, (X, Y, x, y) => (Y < 24 ? strands(x, y, 132, 126, 118) : Y < 62 && Math.abs(X - 36) > 14 ? plain(X, Y, x, y, [150, 138, 116], 36) : plain(X, Y, x, y, Y < 60 ? [70, 50, 36] : Y < 64 ? [176, 164, 138] : [62, 48, 38], 36)));

  // ---------------------------------------------------------------- 8. Old Harrow from behind: his cloak and hood, no lantern and no staff, "with his face to the iron and his right arm out"
  const OJ = { root: [36, 76], neck: [36, 30], shR: [17, 40], shL: [54, 40], elbowR: [12, 62], elbowL: [60, 62], handR: [10, 86], handL: [62, 86], hipR: [30, 84], hipL: [42, 84], kneeR: [29, 116], kneeL: [44, 116], ankleR: [27, 152], ankleL: [46, 152] };
  const cloakAt = (sp, x, y) => { const X = 26 + ((x * 0.9 + y * 0.12) % 14 + 14) % 14, Y = 60 + ((y * 1.1) % 60 + 60) % 60, c = sp.data[Math.floor(Y) * sp.w + Math.floor(X)]; return c >>> 24 ? c : rgb(70, 60, 46); };
  const harrowPaint = once('harrow', (sp) => { const w = sp.w, out = Object.assign({}, sp, { data: new Uint32Array(w * sp.h) }), d = out.data; delete out.img;
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < w; x++) { const c = sp.data[y * w + x]; if (!(c >>> 24)) continue; const lantern = x < 18 && y > 58 && y < 112, staff = x > 58 && !(y > 40 && y < 74 && x < 62); if (staff || x < 14 || (lantern && x < 18)) continue; d[y * w + x] = c; }
    // the face and the open front are his hood and his cloak, seen from behind: the cloak's own folds carried across
    for (let y = 4; y < 128; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!(d[i] >>> 24)) continue; const mid = Math.abs(x - 36); if (y > 26 && mid > 15) continue; const k = 0.82 + 0.2 * Math.sin(x * 0.8 + 1.7 * Math.sin(y * 0.05)) + 0.1 * hash(x, y >> 2, 3) - (y < 26 ? 0.012 * mid : 0) - (mid < 0.6 && y > 30 ? 0.16 : 0); d[i] = rgb(74 * k, 63 * k, 47 * k); }
    return out; });
  const HARROW = make({ key: 'harrow236', sprite: 'f236_harrow', paint: harrowPaint, w: 80, cx: 36, J: OJ, hair: 8, hipZ: 82, grip: [10, 86, 10, 110], num: TURNS, deep: 0.84, depth: 15, hemAt: 128,
    parts: [['head', 'head', [[36, 12, 36, 22, 12]], { ymax: 32, cap: 10, back: 'edge' }], ['torso', 'torso', [[36, 36, 36, 66, 22]], { ymin: 26, ymax: 78, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[36, 82, 36, 136, 26]], { ymin: 70, ymax: 146, cap: 15, back: 'edge' }], ['shinR', 'shinR', [[27, 140, 26, 154, 8]], arm({ ymin: 140, xmax: 36, cap: 6 })], ['shinL', 'shinL', [[46, 140, 48, 154, 8]], arm({ ymin: 140, xmin: 36, cap: 6 })]],
    ghosts: [['thighR', 30, 84, 29, 116, 8], ['thighL', 42, 84, 44, 116, 8], ['shinR', 29, 116, 27, 142, 7], ['shinL', 44, 116, 46, 142, 7]], over: [page('armUR'), page('armFR'), page('rear')],
    touch(m) { rear(m, BODY, (X, Y, x, y) => (Y < 34 ? plain(X, Y, x, y, [92 - 1.6 * Math.abs(X - 36), 79 - 1.4 * Math.abs(X - 36), 60 - Math.abs(X - 36)], -9) : Y < 66 - 0.02 * (X - 36) ** 2 ? plain(X, Y, x, y, [86, 74, 56], -9) : Y < 68 - 0.02 * (X - 36) ** 2 ? plain(X, Y, x, y, [40, 34, 26], -9) : plain(X, Y, x, y, [70, 60, 45], 36))); const sp = Engine.sprites.harrow, K = m.K; if (!sp) return; for (const [n, a, b, r0, r1] of [['armUR', OJ.shR, OJ.elbowR, 7, 6], ['armFR', OJ.elbowR, OJ.handR, 6, 3.4]]) { const S = pageOf(m, n), dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; m.parts[S.p].cap = 6 * K; for (let y = Math.floor((a[1] - 8) * K); y < (b[1] + 6) * K; y++) for (let x = 0; x < 24 * K; x++) { const X = (x + 0.5) / K, Y = (y + 0.5) / K, t = clamp(((X - a[0]) * dx + (Y - a[1]) * dy) / L2, 0, 1.0), hand = n === 'armFR' && t > 0.84, r = hand ? 3.2 : r0 + (r1 - r0) * t, e = Math.hypot(X - a[0] - dx * t, Y - a[1] - dy * t) / r; if (e > 1) continue; const i = y * m.W + S.off + x, k = 1.05 - 0.4 * e; m.owner[i] = S.p; m.al[i] = 1; m.data[i] = hand ? rgb(168 * k, 128 * k, 96 * k) : rgb(76 * k * (0.9 + 0.2 * hash(x >> 1, y >> 3, 4)), 65 * k, 49 * k); m.thick[i] = Math.max(1, Math.sqrt(1 - e * e) * r * K); } } },
    guard, moves(F2) { const { RT, O } = tools(F2), Z = F2.B.hipZ + F2.B.torso - 3, one = (q) => F2.pose(1, [[0, q], [1, q]]), KEY = (a) => O({ lean: 0.08, headPitch: 0.14, sway: a, twC: 0.06 * a, ...legs(0.1, 0.08, -0.08, 0.05) }, RT(-6 + a, 37, Z - 26 + a, [-0.8, -0.2, -0.5]));
      return { idle: one(KEY(0)), stand: one(KEY(0)), key: F2.pose(8, [[0, KEY(0)], [0.3, KEY(1.4)], [0.42, KEY(1.6)], [0.62, KEY(-0.6)], [1, KEY(0)]], { loop: true, period: 3.6 }) }; } });

  // ---------------------------------------------------------------- looks: the same picture in another shirt. Two men and two women from one painting each, so that sixty are not sixty paintings
  const LOOK = { man: [null, (r, g, b, l) => (r - b > 30 && l < 96 ? [l * 0.86, l * 0.98, l * 0.86] : null), (r, g, b, l) => (r - b > 30 && l < 96 ? [l * 0.9, l * 0.92, l * 1.12] : r - b < 44 && l > 92 ? [r * 0.86, g * 0.8, b * 0.8] : null)],
    woman: [null, (r, g, b, l) => (r - b < 34 && l < 120 ? [l * 0.82, l * 0.98, l * 1.04] : null), (r, g, b, l) => (r - b < 34 && l < 120 ? [l * 1.2, l * 0.88, l * 0.8] : null)],
    boy: [null, (r, g, b, l) => (r > g * 1.3 && l < 100 ? [l * 0.8, l * 1.0, l * 1.0] : null)], girl: [null, (r, g, b, l) => (r - b > 14 && l < 104 ? [l * 0.84, l * 1.0, l * 1.12] : null)] };
  const dyed = new Map(), DYED = 90;
  function dye(s, who, n) { const f = LOOK[who] && LOOK[who][n]; if (!f || !s) return s; let L = dyed.get(s); if (!L) { dyed.set(s, L = []); if (dyed.size > DYED) { const [k, v] = dyed.entries().next().value; dyed.delete(k); for (const q of v) if (q) try { R3D.sprites.release(q); } catch (e) { /* no atlas */ } } } if (L[n]) return L[n];
    const d = s.data.slice(); for (let i = 0; i < d.length; i++) { const c = d[i]; if (!(c >>> 24)) continue; const q = f(c & 255, c >>> 8 & 255, c >>> 16 & 255, lum(c) * 255); if (q) d[i] = rgb(q[0], q[1], q[2]); } return (L[n] = Object.assign({}, s, { data: d, _half: undefined })); }

  // ---------------------------------------------------------------- which picture: e._f236 is who, e.f236 = { act, t0 }
  const CAST = { man: MAN, woman: WOMAN, tilling: MAN, peg: WOMAN, rooke: ROOKE, hob: HOB, lissa: LISSA, boy: BOY, girl: GIRL, bettany: BETTANY, hetty: HETTY, harrow: HARROW };
  const GO = { line: 'line', carry: 'carry', push: 'push', over: 'over', take: 'take' };   // what they do still while the ground goes by; anybody else walks
  const STILL = { line: 'lineStand', carry: 'carryStand', push: 'pushStand', take: 'stand' };
  const LOOKOF = { man: 'man', tilling: '', woman: 'woman', peg: '', boy: 'boy', girl: 'girl' };
  const ST = new WeakMap(), who = (e) => (e && typeof e._f236 === 'string' && CAST[e._f236] ? e._f236 : ''), stats = { err: null };
  const act = (e, a) => { const f = e.f236 || (e.f236 = { act: 'stand', t0: ANIM.T }); if (f.act !== a) { f.act = a; f.t0 = ANIM.T; } return e; };
  function picture(e) {
    const w = who(e); if (!w) return null; const F = CAST[w], MV = F.MOVES; if (!E.onF(F.fig)) return null; let s = ST.get(e); if (!s) ST.set(e, s = { T: -1, x: e.x, y: e.y, spd: 0, ph: hash(Math.round(e.x * 40), Math.round(e.y * 40), 7), pk: null });
    E.allowance(); const T = ANIM.T; if (T !== s.T) { const dt = s.T < 0 || T < s.T ? 0 : T - s.T, d = Math.hypot(e.x - s.x, e.y - s.y); if (dt > 0) { s.spd += ((d < 1.2 ? Math.min(6, d / dt) : 0) - s.spd) * Math.min(1, dt * 12); if (d < 1.2) s.ph += d; } s.x = e.x; s.y = e.y; s.T = T; }
    const f = e.f236 || {}, a = f.act || 'stand', moving = s.spd > 0.22, ride = moving && !/^(over|tub|wash|saw|bite|still|tubStill|shoulder|key|axe)$/.test(a); let m = ride ? (MV[GO[a]] ? GO[a] : MV.walk ? 'walk' : 'stand') : MV[STILL[a]] ? STILL[a] : MV[a] ? a : 'stand'; if (!MV[m]) m = 'idle';
    const M = MV[m], still = E.reduced() && M.loop && !ride && !/^(saw|axe)$/.test(m), t = T - (f.t0 || 0) + (f.i || 0) * 0.73, u = ride && M.loop ? s.ph / 1.15 / (e.scale || 1) : M.loop ? (still ? 0 : t / (M.period || 3)) : clamp(t / (M.secs || 1), 0, 1), i = M.loop ? Math.floor((((u % 1) + 1) % 1) * M.n) % M.n : Math.round(u * (M.n - 1));
    const c = Engine.cam, h = Number.isFinite(e.facing) ? e.facing : 0, rel = Math.atan2(c.y - e.y, c.x - e.x) - h, o = ((Math.round(-rel / (PI / 4)) % 8) + 8) % 8; s.shown = { mv: m, i, o };
    let sp = E.frameOrNear(F.fig, m, i, o) || s.pk || E.getFrame(F.fig, m, i, o, true); s.pk = sp; if (!sp) return null; const L = LOOKOF[w]; return E.sized(e, L && e.look236 ? dye(sp, L, e.look236) : sp);
  }
  try {
    if (typeof animDirectionalSprite === 'function') { const _d = animDirectionalSprite; animDirectionalSprite = function (e) { if (e && e._f236 && GFX.paintfolk !== false && GFX.pixelfolk !== true) try { const sp = picture(e); if (sp) { e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1; return { sprite: sp, flip: false }; } } catch (err) { if (!stats.err) { stats.err = String(err && err.stack || err).slice(0, 500); console.warn('figs236: picture', err); } } return _d.apply(this, arguments); }; }
  } catch (e) { console.warn('figs236: wire', e); }
  const LIKE = { man: 'townsman', woman: 'townswoman', tilling: 'townsman', peg: 'townswoman', rooke: 'rooke', hob: 'hob', lissa: 'wren', boy: 'pim', girl: 'wren', bettany: 'bettany', hetty: 'hetty', harrow: 'harrow' }, SCALE = { lissa: 0.8, boy: 0.58, girl: 0.62 };   // (where the paintings are still, the tests' switch, they stand at their size)
  const make1 = (w, x, y, o) => Object.assign({ kind: 'deco', sprite: LIKE[w], x, y, facing: PI / 2, scale: 1, radius: 0.25, solid: false, transient: true, _decor: true, _f236: w, f236: { act: 'stand', t0: 0, i: 0 } }, o || {});
  return { MAN, WOMAN, ROOKE, HOB, LISSA, BOY, GIRL, BETTANY, HETTY, HARROW, CAST, LIKE, SCALE, make: make1, act, picture, stats, dye, shown: (e) => { const s = ST.get(e); return (s && s.shown) || null; }, warm: (names) => { for (const n of names) try { PAINTFOLK.model(CAST[n].id); } catch (e) { /* when it is needed */ } } };
})();
if (typeof window !== 'undefined') window.FIGS236 = FIGS236;

// ==================================================================================================================== the lane
const LANE236 = (() => {
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; }, PI = Math.PI;
  const MAP = 'p30_hollow', TOP = 22, W = 30, H = 64;                       // js/hollow30.js's map: its first 22 rows as they were, and the lane south of them
  const RX = 14.45, LX = 20.55, GUTTER = 17.5;                              // whoever stands at a door on the right (west: she comes down the lane from the north), on the left; the gutter
  const DY = [24.5, 28.5, 32.5, 36.5, 40.5, 44.5, 48.5, 52.5];             // the doors, eight a side
  const BLUE = 4, WINDOW = 5, ORLA = 6, END_HOUSE = 7;                      // on the right: the blue door "halfway down the lane" (l.2067), Orla's "two doors along" (l.3568)
  const R_CIRCLE = 1.4;                                                    // "a circle perhaps eight feet across", in a lane of twenty that is seven cells wide
  const hasG = () => typeof G !== 'undefined' && G && G.map && G.player && G.flags, F = () => G.flags;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('lane236: ' + k + ' failed', e); } };
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null), guest = () => { try { const y = SY(); return !!(y && y.isGuest()); } catch (e) { return false; } };
  const hash = (a, b, c) => { let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (u) => { const t = clamp(u, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, u) => a + (b - a) * u, dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const reduced = () => { try { return !!GFX.reduceMotion; } catch (e) { return false; } };
  const cam = () => Engine.cam;
  const say = (t, cls, ms) => { try { msg(String(t).replace(/<\/?i>/g, ''), cls || '', ms || 6000); } catch (e) { /* cosmetic */ } };
  const quietAct = (e, a) => { if (typeof FIGS236 !== 'undefined' && FIGS236) FIGS236.act(e, a); return e; };

  // ================================================================ the words. "b": Book One's own (its tense brought to the game's); the rest are [PROPOSED]
  const TX = {
    laneTitle: S('The Hollow'),
    lane: S('The Hollow is one long lane, when you leave out the yards. It goes down from the well-head to the Flume between two rows of houses, twenty feet from door to door, with a gutter along the middle, and it is full of people talking.<br><br>Nobody is screaming. Everybody who is held fast in that lane is keeping it under a hand.<br><br>"Cantor. If you\'ve a minute, Cantor."<br><br>"When you\'ve done there, love."<br><br>"I don\'t like to trouble you—"'),   // b l.3508-3514
    lane2: S('Eight feet. Lyra can feel the edge of it moving with her like the hem of a skirt. If she keeps to the gutter she will reach neither side. And the green is already in at the top of the lane, behind the last of the line, so that she can go down it once, and out at the bottom by the dye-works steps, and that will be all.<br><br>There are nineteen children in the Hollow, and one of them is on a ship. She was at the births of six of them. Thirteen live on the left.<br><br>She goes to the left.'),   // b l.3518-3522
    laneNext: S('Look down it'), laneGo: S('Go with her'),
    hint: S('Go with the line, down the left-hand side. There are children to bring out of the doors. The gutter is in the middle, and the right-hand side is over the gutter.'),
    jLane: S('The Hollow has a left side and a right side, twenty feet apart, and Lyra\'s circle is eight. Thirteen of the children live on the left. She has gone to the left.'),
    // the left
    tilling: S('Lewin Tilling is in his own doorway with a chair in his arms. He has been getting the furniture out. The sill has come up through the sole of his left boot, and he has not put the chair down, because there is nowhere to put it.'),   // b l.3516
    down: S('<i>Down. Go back.</i> The sill lets go of Lewin Tilling by about an inch. Rooke is already on his knees with the hush-saw.'),   // b l.3524
    drops: S('"I\'ve no mute-drops," Rooke tells him, and looks at him while he says it. "I\'ve none left. Bite on your sleeve." Tilling has his arms full. He bites on the chair.'),   // b l.3526, 3528
    sings: S('The felt has come off the saw, and without it the blade sings, a high clear wet note.'),   // b l.3528
    obliged: S('Tilling takes his teeth out of the chair-back. "Much obliged to you, sir," he says. The foot stays where it is on the step, in its boot.'),   // b l.3528
    hob: S('Hob Wendle takes him. Hob has been told to stay off his feet for a month. He gets the man up across his big shoulders, and walks down the Hollow in his bandages through the wet.'),   // b l.3530
    chairLabel: S('Lewin Tilling\'s chair'), chairYou: S('You take charge of the chair.'), chairThem: S('Somebody takes charge of the chair.'),   // b l.3530
    leaves: S('The boot on the step has put out two leaves.'), bootLabel: S('A boot, on a step'),   // b l.3528
    bettany: S('A door, and a door. Bettany goes in under Lyra\'s arm and comes out with them two at a time and hands them back along the line.'),   // b l.3532
    noDrops: S('"I\'ve no mute-drops," says Rooke, at the next door, and the next. He says it to every one of them, and he looks at them while he says it.'),   // b l.3526
    child: S('A child, in a doorway'), childTaken: [S('You hold out a hand, and one is put in it. You walk the four steps to the line and give it to the next person.'), S('"Is it far?" asks the child. You say that it is not.'), S('This one has a loaf under one arm and will not be parted from it.'), S('You put the small hand on the shoulder in front. It has to reach up.')],
    ears: S('Lyra keeps her face to the left. It makes no difference at all. She has been listening to the people in this lane for two years, and she has the best ears in the Reach.'),   // b l.3532
    // the right
    onlyPeg: S('"Cantor?" says the right-hand side. "It\'s only Peg, Cantor."'),   // b l.3534
    asks: [S('"Cantor. If you\'ve a minute, Cantor."'), S('"When you\'ve done there, love."'), S('"I don\'t like to trouble you—"')],   // b l.3512-3514
    count: S('They can see which way she is going. They can count doors as well as she can. They go on asking, first one and then another, under a hand, so as not to be a nuisance.'),   // b l.3536
    boots: S('You are over the gutter, and out of the circle. The ground has your boots.'),
    lissa: S('Lissa Merrow crosses over. She goes over the gutter and out of the circle, on to ground that is heaving, and nothing takes hold of her. There is no root left in her for it to call to.'),   // b l.3538, 3540
    lissa1: S('She puts her shoulder to a door. She comes out of it pushing a small boy along in front of her with her chest, and turns round and goes in at the next.'),   // b l.3540
    rooke: S('Rooke has stopped. He kneels on a step with the saw across his knees and watches her, and then he looks at the saw.'),   // b l.3542
    five: S('She goes in five times. She comes out with four.'),   // b l.3544
    quiet: [S('It goes quiet, from the top. There has been a murmur all down the right side, and it stops at the first house.'), S('And then it stops at the next.'), S('It comes down the lane beside you, a door at a time.'), S('And the next.'), S('The tapping leaves off.')],   // b l.3546
    orla: S('There is only one voice over there now, low and rusty and in no hurry, and it is not asking for anything. Orla Hale is humming the harvest home.'),   // b l.3546
    face: S('Lyra keeps her face to the left. She has promised, and there is a line of people with their hands on one another\'s shoulders, and the front of it is hers.'),   // b l.3548
    waits: S('The line has stopped. Lyra holds the circle where it is till you come up with it, and it costs her.'),
    shut: S('The green is in at the top of the lane. There is no way back up it.'), wicketNow: S('The line goes out by the dye-works steps, when it has got there.'),
    outTitle: S('The dye-works steps'),
    out: S('They come out at the bottom, by the dye-works steps, sixty of them, with the children in the middle. Nobody looks back up the lane. It has come down to the gutter on that side already, and it is very green.'),
    outNames: S('You have your ledger open in your hand, and do not remember opening it. {0}'), outNone: S('It is so quiet behind you that you can hear the river.'),
    outBack: S('You said that you would come back.'),
    outGo: S('On, to the square'),
    jOut: S('Lyra brought the left side of the Hollow out, thirteen children and everybody Rooke could cut loose, and Lissa Merrow, who has no hands, went over the gutter and fetched four from the right. She went in five times. Then the right side went quiet, from the top, a door at a time. Nothing I did over there made any difference to it.'),
    hud: S('THE LEFT-HAND SIDE'), hudRight: S('THE GREEN HAS YOUR BOOTS'),
    // what is asked and said at the right-hand doors
    askName: S('Ask what they are called'), askPeg: S('Ask her for the rest of it'), pull: S('Pull'), back: S('Say that you will come back'), stay: S('Stay a minute'), go: S('Go back to the line'), knock: S('Knock the same, on the door'), callUp: S('Call up, and ask who it is'), sayName: S('Say her name'),
    already: S('You have it written down.'),
    // Orla's lane door, the blue door and the rest, in peace
    orlaDoor: S('Orla Hale\'s, from the lane'), orlaShut: S('This door has not been opened since the spring. Pale roots have come out under it and along the sill. "Go round by the street, lovey," says a voice behind it, like a rusty gate. "That one\'s grown."'),
    house: S('A barred door'), barred: S('The door is barred from within. Behind it somebody is humming, very low, to keep still.'), empty: S('The door is barred. The cooper\'s boards are up at the window, and nobody has come to look who knocks.'),
    dye: S('The dye-works'), dyeShut: S('The dye-works\' back door, at the head of three wet steps. It is barred, and the bar is dyed blue.'), wicket: S('A wicket to Tannery Row'), flume: S('The Flume'),
    pegLabel: S('Peg, at her washtub'), tillLabel: S('Lewin Tilling, mending a chair'), kidLabel: S('A child of the lane'),
    pegSay: [S('"Mind the wet," she says. "I\'m always at it, and it\'s never dry. It\'s only Peg, if anybody asks."'), S('"I hear her go down to look at the little ones, nights," says Peg, over the tub. "The Cantor. I never like to call out. She\'ll be that tired."')],
    tillSay: [S('"The back\'s sound," says Lewin Tilling. "It\'s the leg. I\'ve had it since my mother. You could drop this down a well and it would only be damp."'), S('"I\'m getting the furniture right while there\'s the light," he says. "One thing at a time. That\'s how you empty a house, and it\'s how you fill one."')],
    kidSay: [S('"You can\'t play loud," says the child. "You can play fast."'), S('"I live on this side," says the child. "He lives on that side. We meet at the gutter."'), S('"Nineteen of us," says the child. "I counted. Pim says he counted first."')],
  };
  // the right-hand side. j: which door. act: how they are held; still: how they are when it is quiet
  const RIGHT = {
    0: { who: 'peg', act: 'tub', still: 'tubStill', x: RX - 0.15, name: 'Peg Underhay', known: 'Peg', label: S('Peg, at her washtub'), title: S('It\'s only Peg'),
      body: S('She is on her knees at her washtub with both arms in it to the elbow and the staves grown shut on them. There is water all down the step. "I\'m that sorry about the wet," she says.'),   // b l.3516
      nameSay: S('"Underhay," says Peg. "You\'ll not want to be writing that down." You write it down. She watches you do the U.'),
      pullSay: S('You get your fingers in between two of the staves, and the wood closes on where they were. "Leave it, love," she says. "You\'ll spoil your hands."'),
      backSay: S('"That\'s right," says Peg. "When you\'ve a minute." She can see which way the line is going as well as you can.'),
      staySay: S('You kneel down in the wet beside her. She moves over, as far as she can, to make room. After a time she says, "You\'ll be wanted, I expect."'),
      end: S('Peg is telling you about the wet. Then she is not.') },
    1: { who: 'man', look: 1, act: 'ask', still: 'still', name: 'Bartle Frome', label: S('A man in a doorway, on the right-hand side'), title: S('The second door'),
      body: S('He stands in his doorway as if he had only come out to see the weather. The threshold has him by both boots. "If she\'s a minute," he says, behind his hand. "Only if she\'s a minute."'),
      nameSay: S('"Frome," he says. "Bartle Frome. I\'m a carter. Was it to do with the cart?"'),
      pullSay: S('You put your shoulder under his arm and lift. He lifts too, to be obliging. The boots do not come, and nor does he. "There," he says. "We had a go."'),
      backSay: S('"I\'d take that kindly," he says. He looks at how far down the lane she has got, and then he goes on looking at you.'),
      staySay: S('You stand in the doorway with him and look at the weather. "It\'s come over green," he says.'),
      end: S('He is saying that it might clear. He does not get to the end of it.') },
    2: { who: 'woman', act: 'ask', still: 'still', name: 'Thirza Loder', label: S('A woman in a doorway, on the right-hand side'), title: S('The third door'),
      body: S('She has hold of her own door-post, or it has hold of her. "When she\'s done there," she says. "There\'s no hurry. She\'ll want to see to the little ones."'),
      nameSay: S('"Thirza," she says. "Loder, since I was married. He\'s at the quarry. He\'ll wonder where I\'ve got to."'),
      pullSay: S('Her hand is the same colour as the post, and it bends the way a green twig does, and she shuts her eyes. "Don\'t, love," she says. "It doesn\'t hurt till you do that."'),
      backSay: S('"You\'re a good soul," she says. "Go on. They\'ll want you over there."'),
      staySay: S('You put your hand over hers on the post. The bark is warm. "She sang the whole night, for my second," she says, looking across at Lyra\'s back. "I never thanked her properly."'),
      end: S('Her hand is still warm under yours. It is a while before you understand that it is the post that is warm.') },
    3: { who: 'man', look: 2, act: 'knee', still: 'kneeStill', name: 'Ned Tapsell', label: S('A young man on one knee, on the right-hand side'), title: S('The fourth door'),
      body: S('He is down on one knee on his own step, as if to tie a boot. The knee has gone into the stone. "I don\'t like to trouble you," he says, "only I can\'t seem to get up."'),
      nameSay: S('"Ned Tapsell. I\'m at the dye-works. I was." He spells it for you, without being asked.'),
      pullSay: S('You take him under the arms and pull until you both have to stop. "Thank you for trying that," he says.'),
      backSay: S('"Right you are," he says. He does not ask when.'),
      staySay: S('You sit down on the step. He moves his hand, so that you will have somewhere to put yours. "Is that Orla, down the end?" he says. "She\'s in good voice."'),
      end: S('He is listening to Orla with his head on one side. He stays like that.') },
  };
  const NOBODY = { window: S('Somebody at the upper window'), child: S('The child in the end house') }, WHERE = S('the Hollow, the right-hand side'), UNASKED = S('Somebody at the {0} door, whose name you did not ask'), ORD = [S('first'), S('second'), S('third'), S('fourth')];
  const OTHER = {
    [WINDOW]: { title: S('The upper window'), label: S('An upper window, on the right-hand side'), body: S('Somebody is tapping on the glass with a fingernail, patiently, as you tap to let the night-hummer know that you are up.'),   // b l.3516
      knockSay: S('You knock on the door the same: three, and a wait. The tapping stops. Then it comes again, a little quicker.'), callSay: S('You ask, as loud as you dare. The glass is old and thick, and nobody can hear through it from either side. The tapping goes on.'), end: S('You are looking up at the window when the tapping leaves off. There is a leaf against the glass.') },
    [ORLA]: { title: S('Orla\'s, from the lane'), label: S('Orla Hale\'s, from the lane'), body: S('Behind the door somebody is humming the harvest home, low and rusty and in no hurry.'), saySay: S('"Go on, lovey," says Orla Hale, through the door. "You\'ll miss her. I\'m not going anywhere."') },
    [BLUE]: { title: S('The blue door'), label: S('The blue door'), body: S('The house with the blue door has gone under bramble to the lintel. Nobody is calling from behind it.') },   // b l.3568
    [END_HOUSE]: { title: S('The end house'), label: S('The end house'), body: S('The door is shut. There is nobody at it.'), after: S('Lissa\'s shoulder has left a mark on the paint.') },
  };
  const LATER = {
    rooke: S('"She never once looked round," Rooke says to you, low. "I was behind her. She heard every one of them."'), rookeNames: S('"You were over there," Rooke says to you, low. "I saw you writing." He seems about to say something about it, and wipes the saw instead.'),
    end: S('In the Hollow she could only go down one side. You brought the children to the line on the left, and on the right the murmur stopped at the first house, and then at the next.'), endNames: S('You had asked {0} of them what they were called, and you have it written down.'), endNone: S('You never asked any of them what they were called.'), endBack: S('You had told {0} of them that you would come back.'), endBack1: S('You had told one of them that you would come back.'), one: S('one'), two: S('two'), three: S('three'), four: S('four'),
    lissaNames: S('A girl of eleven whose arms end below the elbow. She was carried up roped under the arms, and she has not spoken since the lane. When you open the ledger she comes and looks. She finds the page with the right-hand side on it, and lays her bandaged arm along it, to keep your place.'),
    lissaNone: S('A girl of eleven whose arms end below the elbow. She was carried up roped under the arms, and she has not spoken since the lane. She looks at your ledger, and at you, and then she goes back to watching the dark go by under the rail.'),
    nell: S('"You were in our lane, after," says Nell. "On the right-hand side. That was my side." She waits until she can say it in the Narrow. "{0}, you\'ve got? Written down?" She nods, several times. "They would have hated to be a trouble. All of them. You tell people that."'),
    nellNone: S('"You were in our lane, after," says Nell. "I lived on the right-hand side. There was Peg Underhay at the top, always at her washing, and a carter, and Mrs Loder, and Ned from the dye-works." She looks at your ledger, and at your face. "No," she says. "Well. You\'d your hands full. Put them down now. I\'ll say them slow."'),
    where2: S('the Hollow, the right-hand side; Nell Carder told you'),
  };

  // ================================================================ the ground (js/hollow30.js calls this as it builds the map: cells only)
  const LEFT_DOOR = 21, RIGHT_DOOR = 13;
  function south(m) {
    if (m.h < H) return; const row = (y, x0, x1, i) => { for (let x = x0; x <= x1; x++) m.setFloor(x, y, i); };
    for (let x = 0; x < W; x++) for (let y = 21; y < H; y++) m.set(x, y, x === 0 || x === W - 1 ? WALL('t_house') : null);
    m.rect(1, 21, RIGHT_DOOR, 21, 't_house'); m.rect(LEFT_DOOR, 21, W - 2, 21, 't_house');
    const block = (x0, y0, x1, y1) => { m.rect(x0, y0, x1, y1, 't_house'); const ridge = (x0 + x1) >> 1; for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) m.block(x, y, 't_roof', x === ridge ? 1.7 : 1.35, { capTex: 't_roof' }); };
    block(RIGHT_DOOR - 5, 22, RIGHT_DOOR, 56); block(LEFT_DOOR, 22, LEFT_DOOR + 5, 56); m.rect(1, 22, RIGHT_DOOR - 6, 56, 't_house'); m.rect(LEFT_DOOR + 6, 22, W - 2, 56, 't_house');
    for (let y = 21; y <= 59; y++) row(y, y > 56 ? 1 : 14, y > 56 ? W - 2 : 20, 1);
    for (let y = 21; y <= 59; y++) m.setFloor(17, y, 3);                                          // "a gutter along the middle"
    for (let y = 60; y <= 61; y++) row(y, 1, W - 2, 2); m.rect(0, 62, W - 1, 63, 't_hedge');      // the Flume, and the Hedge that comes right down to the water (l.2087)
    DY.forEach((y, j) => {
      const c = Math.floor(y);
      m.set(LEFT_DOOR, c, DOOR({ locked: '__never', lockMsg: TX.barred, label: TX.house }));
      if (j === BLUE) return;                                                                    // (the Carders': js/hollow30.js hangs it, for it is that door)
      m.set(RIGHT_DOOR, c, DOOR({ locked: '__never', lockMsg: j === ORLA ? TX.orlaShut : j === END_HOUSE ? TX.empty : TX.barred, label: j === ORLA ? TX.orlaDoor : TX.house }));
    });
    m.set(24, 56, DOOR({ locked: '__never', lockMsg: TX.dyeShut, label: TX.dye }));
    m.set(W - 1, 58, DOOR({ portal: { map: 'oakhaven', x: 25.5, y: 53.5, dir: -PI / 2 }, label: TX.wicket }));
  }

  // ================================================================ the clock of the walk: everything in it is where it is by one number, T, the seconds
  // since she set off (so a save, a co-op guest and a reload all have the same lane)
  const PATH = [[17.0, 19.4], [19.35, 22.8], [19.35, 53.0], [18.3, 57.6], [20.6, 58.6]];
  const len = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); return L; }, LEN = len(PATH);
  function along(d, off) {
    off = off || 0; let left = d;
    for (let i = 1; i < PATH.length; i++) { const [ax, ay] = PATH[i - 1], [bx, by] = PATH[i], s = dist(ax, ay, bx, by), ux = (bx - ax) / s, uy = (by - ay) / s; if (left <= s || i === PATH.length - 1) { const t = i === PATH.length - 1 ? Math.min(s, left) : left; return { x: ax + ux * t - uy * off, y: ay + uy * t + ux * off, dir: Math.atan2(uy, ux) }; } left -= s; }
    return { x: 0, y: 0, dir: 0 };
  }
  const V = 1.0, STAY = [18, 7, 9, 7, 9, 8, 9, 10], AT_DOOR = DY.map((y) => { let a = 0, b = LEN; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (along(m).y < y - 0.25) a = m; else b = m; } return a; });
  const ARR = [], LEAVE = []; { let t = 2.5, s = 0; for (let i = 0; i < 8; i++) { t += (AT_DOOR[i] - s) / V; ARR.push(t); t += STAY[i]; LEAVE.push(t); s = AT_DOOR[i]; } }
  // Lissa: [door, she is off, at it, in, out, back at the line], five times
  const GOES = []; { let t = ARR[2] + 1.5, x = 18.0, y = DY[1]; for (const [j, inside] of [[1, 2.6], [2, 2.4], [3, 2.6], [WINDOW, 2.6], [END_HOUSE, 6.5]]) { const g = { j, off: t, from: [x, y] }; t += dist(x, y, RX, DY[j]) / 2.1; g.at = t; t += 1.5; g.in = t; t += inside; g.out = t; t += j === END_HOUSE ? 3.2 : 0; g.go = t; t += (17.9 - RX) / (j === END_HOUSE ? 0.9 : 1.25); g.back = t; x = 17.9; y = DY[j] + 0.2; GOES.push(g); } }
  const HUSH_AT = {}; { let t = GOES[4].go + 2.5; for (const j of [0, 1, 2, 3, WINDOW]) { HUSH_AT[j] = t; t += 3.0; } }
  const ALONE = HUSH_AT[WINDOW] + 3.0; LEAVE[7] = Math.max(LEAVE[7], ALONE + 1.5);
  const END = LEAVE[7] + (LEN - AT_DOOR[7]) / V + 0.6;
  function sOf(T) { let s = 0, t = 2.5; for (let i = 0; i < 8; i++) { if (T < t) return s; if (T < ARR[i]) return s + (T - t) * V; s = AT_DOOR[i]; if (T < LEAVE[i]) return s; t = LEAVE[i]; } return Math.min(LEN, s + (T - t) * V); }
  const doorOf = (T) => { for (let i = 0; i < 8; i++) if (T >= ARR[i] && T < LEAVE[i]) return i; return -1; };
  const quiet = (j, T) => HUSH_AT[j] != null && T >= HUSH_AT[j];
  // the children of the left: "Thirteen lived on the left". [door, which of them there]
  const KIDS = []; [0, 2, 2, 2, 2, 3, 2, 0].forEach((n, i) => { for (let q = 0; q < n; q++) KIDS.push({ i, q, boy: hash(i, q, 3) < 0.5, look: hash(i, q, 4) < 0.5 ? 1 : 0, out: ARR[i] + 1.6 + q * 1.1 + (i % 2 ? 0 : 0.6) }); });
  // whoever of the grown ones on the left is held, and is cut loose by the foot; Tilling is the first
  const HELD = [{ i: 0, tilling: true }, { i: 2, who: 'man', look: 1 }, { i: 4, who: 'woman', look: 1 }, { i: 6, who: 'man', look: 2 }, { i: 7, who: 'woman', look: 2 }];
  const CUT = (h) => (h.tilling ? [ARR[0] + 8, ARR[0] + 8 + 8.1] : [ARR[h.i] + 1.8, ARR[h.i] + 1.8 + 5 * 0.9]);
  const LINE = 12, STEP = 0.78;

  // ================================================================ where the walk stands
  const X = { T: 0, on: false, green: 0, saw: -1, hummed: -1, said: {}, wait: 0, kid: {}, chair: 0, wasQ: {} };
  const stage = () => (hasG() ? F().l236 | 0 : 0), here = () => hasG() && G.mapId === MAP, playing = () => X.on && here();
  const bits = (k) => (hasG() ? F()[k] | 0 : 0), setBit = (k, j) => { F()[k] = bits(k) | (1 << j); }, hasBit = (k, j) => !!(bits(k) & (1 << j)), count = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
  // may it begin: the Greening is running, and nobody has walked the lane yet
  const due = () => hasG() && !guest() && !!G.maps[MAP] && G.maps[MAP].h >= H && !stage() && typeof GREEN44 !== 'undefined' && GREEN44.live() && GREEN44.stage() === 1;
  function begin() {
    if (!due()) return false;
    const f = F(); f.l236 = 1; f.l236_t = 0; for (const k of ['l236_n', 'l236_p', 'l236_b', 'l236_s', 'l236_k']) f[k] = 0; f.l236_c = 0;
    loadMap(MAP, { x: 15.6, y: 18.2, dir: PI / 2 - 0.5 });
    GREEN44.wellCard(() => card(TX.laneTitle, TX.lane, [{ t: TX.laneNext, f: () => card(TX.laneTitle, TX.lane2, [{ t: TX.laneGo, f: () => { F().l236 = 2; jr(TX.jLane); say(TX.hint, 'warn', 9000); } }]) }]));
    return true;
  }
  const card = (t, b, c) => { try { showEvent(t, b, c); } catch (e) { warnOnce('card', e); } };
  const jr = (t) => { try { journal('main', t); } catch (e) { /* no book */ } };

  // ================================================================ the small pictures: a washtub, a boot on a step, a window with a hand at it
  function paint() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || (Engine.sprites && Engine.sprites.p236_tub)) return;
    const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
    const mk = (name, w, h, hs, f) => { const d = new Uint32Array(w * h); f((x, y, r, g, b) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = rgb(r, g, b); }, d); Engine.addSprite(name, { w, h, data: d, hs, cx: 0.5, dy: 0 }); };
    mk('p236_tub', 72, 44, 0.3, (px) => {   // half a barrel, its staves grown together over the top
      for (let y = 6; y < 44; y++) { const u = (y - 6) / 38, half = 35 - 5 * u; for (let x = -half; x <= half; x++) { const s = Math.floor((x + 36) / 7), edge = ((x + 36) % 7) < 1, r = 1 - (x / half) ** 2, n = hash(s, y >> 2, 3) * 18, hoop = (y > 14 && y < 18) || (y > 34 && y < 38), l = (edge ? 30 : 62 + n) * (0.55 + 0.55 * r); if (hoop) px(36 + x, y, l * 0.8 + 14, l * 0.8 + 15, l * 0.8 + 18); else px(36 + x, y, l * 1.18, l * 0.92, l * 0.64); } }
      for (let x = -34; x <= 34; x++) for (let y = 0; y < 10; y++) { const e = (x / 34) ** 2 + ((y - 6) / 6) ** 2; if (e > 1) continue; const g = hash(x >> 1, y, 5); px(36 + x, y, 70 + 34 * g - 20 * e, 62 + 34 * g - 18 * e, 38 + 14 * g); }
      for (let k = 0; k < 13; k++) { const x = 4 + hash(k, 1, 7) * 64, y = 1 + hash(k, 2, 7) * 9; for (let q = 0; q < 14; q++) px(x + (q % 4) - 1, y + (q >> 2) - 1, 78 + 40 * hash(k, q, 1), 132 + 50 * hash(k, q, 2), 52); }
    });
    mk('p236_window', 40, 44, 0.34, (px) => {
      for (let y = 0; y < 44; y++) for (let x = 0; x < 40; x++) { const fr = x < 4 || x > 35 || y < 4 || y > 39 || (x > 18 && x < 21) || (y > 20 && y < 23), n = hash(x, y >> 1, 4) * 12; if (fr) px(x, y, 74 + n, 60 + n, 44 + n); else { const g = 26 + n + (x + y) * 0.35; px(x, y, g * 0.9, g * 1.06, g); } }
      for (let q = 0; q < 4; q++) for (let k = 0; k < 9; k++) { px(24 + q * 2.4 - (k > 5 ? 0 : 0.4 * q), 26 - k + (q === 3 ? 3 : q === 0 ? 1 : 0), 176 - 5 * k, 150 - 5 * k, 126 - 5 * k); } for (let y = 26; y < 38; y++) for (let x = 24; x < 33; x++) if (dist(x, y, 28.4, 30) < 5.4 || y > 32 && x > 25 && x < 32) px(x, y, 158 - (y - 26) * 5, 134 - (y - 26) * 5, 112 - (y - 26) * 5);
    });
    const boots = () => { const sp = Engine.sprites.townsman; if (!sp || !(sp.data instanceof Uint32Array) || (Engine.sprites.p236_boot && Engine.sprites.p236_boot._of === sp.data)) return; for (const n of [0, 1]) { const w = 26, h = 30, d = new Uint32Array(w * h); for (let y = 0; y < 18; y++) for (let x = 0; x < 20; x++) { const c = sp.data[(142 + y) * sp.w + 34 + x]; if (c >>> 24 > 127) d[(y + 12) * w + x + 3] = c; } for (let x = 6; x < 18; x++) for (let y = 11; y < 14; y++) if (d[13 * w + x]) d[y * w + x] = rgb(150 - 14 * Math.abs(x - 12), 128 - 12 * Math.abs(x - 12), 84); if (n) for (const [sx, k] of [[10, -1], [13, 1]]) { for (let y = 0; y < 9; y++) d[(11 - y) * w + Math.round(sx + k * y * 0.35)] = rgb(96, 128, 58); for (let q = 0; q < 34; q++) { const a = hash(q, k + 3, 1) * 6.28, r = Math.sqrt(hash(q, k + 3, 2)) * 3.4, x = Math.round(sx + k * 4 + Math.cos(a) * r * 1.2), y = Math.round(3 + Math.sin(a) * r * 0.8); if (x >= 0 && x < w && y >= 0) d[y * w + x] = rgb(110 + 40 * hash(x, y, 1), 172 + 40 * hash(x, y, 2), 62); } }
      Engine.addSprite(n ? 'p236_boot' : 'p236_boot0', { w, h, data: d, hs: 0.17, cx: 0.44, dy: 0, _of: sp.data }); } };
    paint.boots = boots; boots();
  }

  // ================================================================ putting them up. Each page puts up its own (co-op: the guest is told T and the rest)
  let P = new Map();   // key -> entity
  const own = (e, k) => Object.assign(e, { transient: true, _decor: true, _fx19: true, _own19: true, _l236: k });
  function ent(k, make) { let e = P.get(k); if (e && G.map.entities.includes(e)) return e; e = own(make(), k); if (!e.use) e.nopick = true; G.map.entities.push(e); P.set(k, e); return e; }
  const gone = (k) => { const e = P.get(k); if (e) { const i = hasG() ? G.map.entities.indexOf(e) : -1; if (i >= 0) G.map.entities.splice(i, 1); P.delete(k); } };
  function clear(m) { if (m && Array.isArray(m.entities)) for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._l236) m.entities.splice(i, 1); P = new Map(); }
  const FIG = () => (typeof FIGS236 !== 'undefined' ? FIGS236 : null);
  const person = (k, who, o) => ent(k, () => { const M = FIG(), e = M ? M.make(who, 0, 0, o) : Object.assign({ kind: 'deco', sprite: 'townsman', x: 0, y: 0, scale: 1, solid: false, radius: 0.25, facing: 0 }, o || {}); e.i236 = k; if (e.f236) e.f236.i = Math.round(hash(k.length, k.charCodeAt(k.length - 1), k.charCodeAt(0)) * 40); return e; });
  const thing = (k, sprite, x, y, o) => ent(k, () => Object.assign({ kind: 'deco', sprite, x, y, scale: 1, solid: false, radius: 0.2 }, o || {}));
  const put = (e, x, y, dir, act) => { e.x = x; e.y = y; if (dir != null) e.facing = dir; e.hidden = false; if (act) quietAct(e, act); return e; };

  // ---- the green: tufts and thorn over the whole width of it, that lie down round her and stand up again behind the last of the line
  const TUFTS = 84; let tufts = [];
  const KIND = ['p22_fern', 'p20_thorn', 'p22_fern', 'p16f_briar', 'p22_fern'];
  function growth(T, s, dt) {
    const c = cam(), row0 = Math.floor((c.y - 7) / 1.15), L = along(s), tail = along(s - 1.2 - LINE * STEP); let n = 0;
    for (let r = 0; r < 14; r++) for (let q = 0; q < 6; q++) {
      const R = row0 + (Math.sin(c.dir) < -0.2 ? r - 4 : r), x = 14.35 + q * 1.24 + 0.5 * hash(R, q, 11), y = R * 1.15 + 0.7 * hash(R, q, 12), id = n++; let e = tufts[id];
      if (!e || !G.map.entities.includes(e)) { e = own({ kind: 'deco', sprite: 'p22_fern', x, y, scale: 0.01, solid: false, radius: 0.1, nopick: true }, 'tuft' + id); G.map.entities.push(e); tufts[id] = e; }
      if (y < 21.4 || y > 57) { e.hidden = true; continue; }
      const kind = KIND[Math.floor(hash(R, q, 13) * KIND.length)]; if (Engine.sprites[kind] && e.sprite !== kind) e.sprite = kind;
      // how far it is from anybody's feet in the line, and from her
      const inLine = y < L.y && y > tail.y - 1.0 ? Math.abs(x - 19.35) - 0.4 : 9, dL = Math.min(dist(x, y, L.x, L.y), dist(x, y, L.x, L.y - 0.9), Math.max(0, inLine) + 0.55), behind = clamp((tail.y - 1.0 - y) / 2.4, 0, 1), k = Math.floor((y - 22.5) / 4), side = x < 16 && RIGHT_J[k] != null && quiet(RIGHT_J[k], T) ? ease((T - HUSH_AT[RIGHT_J[k]]) / 5) : 0;
      const want = (0.16 + 0.2 * hash(R, q, 14) + 0.6 * behind * (0.6 + 0.6 * hash(R, q, 15)) + 0.5 * side) * ease((dL - R_CIRCLE * 0.72) / 0.8) * (Math.abs(x - GUTTER) < 0.5 ? 0.55 : 1), moved = e._id !== R * 8 + q; e._id = R * 8 + q;
      e.x = x; e.y = y; const v = moved || dt <= 0 || reduced() ? want : mix(e.scale, want, 1 - Math.exp(-dt * 2.6)); e.scale = Math.max(0.01, v); e.hidden = v < 0.05;
    }
  }
  const RIGHT_J = { 0: 0, 1: 1, 2: 2, 3: 3, 5: WINDOW };

  function place(T, dt) {
    const s = sOf(T), at = doorOf(T), L = along(s), M = FIG(); if (!M) return;
    // Lyra, in front, her face to the left; Kaelen behind the last of them [PROPOSED: the book does not say where he walks]
    const ly = ent('lyra', () => ({ kind: 'deco', sprite: 'lyra', x: L.x, y: L.y, scale: 1, solid: false, radius: 0.25, facing: L.dir, label: 'Lyra Ashgrove' })); put(ly, L.x, L.y, L.dir);
    try { if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) { if (PEOPLE229.kept(ly) !== 'sing') PEOPLE229.keep(ly, 'sing'); PEOPLE229.face(ly, at >= 0 ? 0.12 : L.dir - 0.75); } } catch (e) { /* she walks */ }
    const k = along(s - 1.2 - LINE * STEP - 0.7, 0.35), ka = ent('kaelen', () => ({ kind: 'deco', sprite: 'kaelen', x: k.x, y: k.y, scale: 1, solid: false, radius: 0.25, facing: k.dir, label: 'Kaelen Vance', lightCol: [18, 66, 58] })); put(ka, k.x, k.y, k.dir);
    // the line, "hands on the shoulder in front"
    for (let i = 0; i < LINE; i++) { const w = i === 0 ? 'hetty' : i % 2 ? 'woman' : 'man', e = person('line' + i, w, { look236: i === 0 ? 0 : (i * 7 >> 1) % 3 }), p = along(s - 1.2 - i * STEP, i % 2 ? 0.13 : -0.13); put(e, p.x, p.y, p.dir, 'line'); }
    // the children, once they are out: in the middle of it, on the gutter side
    KIDS.forEach((q, n) => {
      const taken = X.kid[n] != null ? Math.min(q.out, X.kid[n]) : q.out, home = [LX - 0.05 - 0.2 * (q.q % 2), DY[q.i] - 0.55 + 0.55 * q.q], near = s > AT_DOOR[q.i] - 6.5;
      if (T < taken && !near) { gone('kid' + n); return; }
      const e = ent('kid' + n, () => { const o = M.make(q.boy ? 'boy' : 'girl', home[0], home[1], { look236: q.look, facing: PI, use: 'p236', label: TX.child, radius: 0.3 }); o._kid = n; return o; }), p = along(s - 1.6 - ((n * 5) % 13) * 0.7, 0.52), u = ease((T - taken) / 2.6);
      e.use = T < taken ? 'p236' : null; e.nopick = T >= taken; put(e, mix(home[0], p.x, u), mix(home[1], p.y, u), u < 1 ? PI : p.dir, u > 0 && u < 1 ? 'walk' : 'stand');
      e.yOff = 0;
    });
    // Bettany goes in under Lyra's arm, and comes out with them
    { const i = Math.max(0, DY.findIndex((y, j) => T < LEAVE[j])), kids = KIDS.some((q) => q.i === i), t = i >= 0 ? T - ARR[i] : -1, e = person('bettany', 'bettany', {}), follow = along(s - 0.7, 0.5); let x = follow.x, y = follow.y, d = follow.dir, a = 'walk'; if (kids && t > 0) { const u = t < 1.4 ? ease(t / 1.4) : 1 - ease((t - 1.9) / 2.6); x = mix(follow.x, LX - 0.1, u); y = mix(follow.y, DY[i] + 0.4, u); d = t < 1.6 ? 0 : PI; a = u > 0 && u < 1 ? 'walk' : 'stand'; } put(e, x, y, d, a); }
    // who is held on the left, and Surgeon-Grafter Rooke at their feet
    let job = null; for (const h of HELD) { const [a, b] = CUT(h); if (T >= ARR[h.i] - 0.5 && T < b + 0.6) job = h; }
    for (const h of HELD) {
      const [a, b] = CUT(h), y = DY[h.i] + 0.15, key = 'held' + h.i; if (s < AT_DOOR[h.i] - 7) { gone(key); continue; } const e = person(key, h.tilling ? 'tilling' : h.who, { look236: h.look || 0 });
      if (h.tilling) {
        if (T < b + 1.4) put(e, LX, y, PI, T < a - 1.2 ? 'chair' : T < b ? 'bite' : 'stand');
        else { const p = along(sOf(T) - 0.2, 0.95), q = HOB(T, s); e.scale = 1; put(e, q.x + (cam().x > q.x ? -0.05 : 0.05), q.y, q.dir, 'over'); e.yOff = -0.8; if (T < b + 1.7) e.hidden = false; void p; }
        if (T < b + 1.4) e.yOff = 0; continue;
      }
      if (T < b) put(e, LX, y, PI, T < ARR[h.i] ? 'ask' : 'under'); else { const u = ease((T - b) / 3), p = along(s - 2.0 - h.i * 0.9, -0.42); put(e, mix(LX, p.x, u), mix(y, p.y, u), u < 1 ? PI * 0.75 : p.dir, 'line'); }
    }
    { const e = person('rooke', 'rooke', { label: 'Surgeon-Grafter Rooke' }), g2 = GOES[1], watch = T >= g2.out && T < g2.out + 5.5; let x, y, d, a;
      if (job) { const [, b] = CUT(job); x = LX - 0.62; y = DY[job.i] + 0.15; d = 0; a = T < CUT(job)[0] ? 'kneel' : T < b ? 'saw' : 'kneel'; } else { const p = along(s + 0.55, -0.55); x = p.x; y = p.y; d = p.dir; a = 'walk'; }
      if (watch) { x = LX - 0.55; y = DY[3] - 0.1; d = PI; a = T < g2.out + 3.2 ? 'watch' : 'look'; }
      if (e._x == null || dt <= 0) { e._x = x; e._y = y; } const v = 2.6 * dt, dd = dist(x, y, e._x, e._y); if (dd > v && dt > 0) { d = Math.atan2(y - e._y, x - e._x); e._x += (x - e._x) / dd * v; e._y += (y - e._y) / dd * v; if (dd > 0.25) a = 'walk'; } else { e._x = x; e._y = y; } put(e, e._x, e._y, d, a); }
    { const q = HOB(T, s), e = person('hob', 'hob', { label: 'Hob Wendle' }); put(e, q.x, q.y, q.dir, q.act); }
    // the chair, set down on the step when his arms are wanted for something else; and the boot
    { const b = CUT(HELD[0])[1]; if (T >= b + 1.2 && !X.chair) { const e = thing('chair', 'chair', LX - 0.35, DY[0] + 0.85, { scale: 0.6, radius: 0.3, label: TX.chairLabel, use: 'p236' }); e.nopick = false; } else gone('chair');
      if (T >= b + 1.2 && paint.boots) { paint.boots(); const e = thing('boot', 'p236_boot0', LX + 0.1, DY[0] + 0.15, { label: TX.bootLabel, radius: 0.15 }), sp = T > LEAVE[0] - 1 ? 'p236_boot' : 'p236_boot0'; if (Engine.sprites[sp]) e.sprite = sp; } }
    // the right-hand side
    for (const j of [0, 1, 2, 3]) { const D = RIGHT[j], e = person('right' + j, D.who, { look236: D.look || 0, facing: 0, use: 'p236', label: D.label, radius: 0.3, solid: false }), q = quiet(j, T); e._j = j; e.nopick = false; e.label = hasBit('l236_n', j) ? D.name : D.label; put(e, D.x || RX, DY[j] + (j ? 0 : 0.1), 0, q ? D.still : D.act); if (j === 0) { const t = thing('tub', 'p236_tub', RX + 0.46, DY[0] + 0.1, { radius: 0.3 }); t.hidden = false; } }
    { const w = thing('window', 'p236_window', RIGHT_DOOR + 1.03, DY[WINDOW] - 1.35, { yOff: -0.98, radius: 0.1, facing: 0 }); void w; }
    for (const j of [BLUE, WINDOW, ORLA, END_HOUSE]) { const e = thing('door' + j, 'p30_none', RX - 0.1, DY[j], { radius: 0.35, use: 'p236', label: OTHER[j].label }); e.sprite = Engine.sprites.p82b_none ? 'p82b_none' : 'p236_boot0'; e._j = j; e.nopick = false; }
    for (const [n, y, sc] of [[0, 0.1, 1.05], [1, -0.7, 0.8], [2, 0.75, 0.85]]) { const e = thing('briar' + n, 'p20_thorn', RIGHT_DOOR + 1.12, DY[BLUE] + y, { scale: sc }); if (Engine.sprites.p16f_briar && n) e.sprite = 'p16f_briar'; }
    lissa(T, s, dt);
    growth(T, s, dt);
  }
  // Hob: behind her in the line until Tilling is loose, then with him across his shoulders
  function HOB(T, s) { const b = CUT(HELD[0])[1], p = along(s - 1.0, -0.6); if (T < b - 2) return { x: p.x, y: p.y, dir: p.dir, act: 'walk' }; const at = [LX - 0.75, DY[0] - 0.75], u = ease((T - b + 2) / 2), v = ease((T - b - 2.4) / 3); return { x: mix(mix(p.x, at[0], u), p.x, v), y: mix(mix(p.y, at[1], u), p.y, v), dir: v > 0 ? p.dir : 0.6, act: T >= b + 1.4 ? 'carry' : 'walk' }; }
  function lissa(T, s, dt) {
    const e = person('lissa', 'lissa', { label: 'Lissa Merrow' }), p = along(s - 2.6, 0.75), first = GOES[0].off, last = GOES[4].back; let x = p.x, y = p.y, d = p.dir, a = 'walk', hid = false;
    for (let n = 0; n < 4; n++) { const g = GOES[n], kid = 'small' + n; if (T < g.out - 0.2) { gone(kid); continue; } const o = person(kid, n % 2 ? 'girl' : 'boy', { look236: n > 1 ? 1 : 0 }), u = clamp((T - g.go) / (g.back - g.go), 0, 1), q = along(s - 3.4 - n * 0.8, 0.55), w = ease((T - g.back) / 3); put(o, mix(mix(RX + 0.3, 18.35, u), q.x, w), mix(DY[g.j], q.y, w), w > 0 && w < 1 ? Math.atan2(q.y - o.y, q.x - o.x) : w >= 1 ? q.dir : 0, 'walk'); }
    if (T >= first && T < last) for (const g of GOES) {
      if (T >= g.back) continue; if (T < g.off) break;
      if (T < g.at) { const u = (T - g.off) / (g.at - g.off); x = mix(g.from[0], RX + 0.05, u); y = mix(g.from[1], DY[g.j], u); d = Math.atan2(DY[g.j] - g.from[1], RX - g.from[0]); }
      else if (T < g.in) { x = RX - 0.05; y = DY[g.j]; d = PI; a = 'shoulder'; } else if (T < g.out) { x = RX - 0.1; y = DY[g.j]; d = PI; hid = true; }
      else if (T < g.go) { x = RX; y = DY[g.j]; d = 0; a = 'stand'; } else { const u = (T - g.go) / (g.back - g.go); x = mix(RX, 17.9, u); y = mix(DY[g.j], DY[g.j] + 0.2, u); d = 0; a = g.j === END_HOUSE ? 'walk' : 'push'; }
      break;
    }
    if (T >= last) { const u = ease((T - last) / 4); x = mix(17.9, p.x, u); y = mix(DY[END_HOUSE] + 0.2, p.y, u); if (u < 1) d = Math.atan2(p.y - y, p.x - x); }
    put(e, x, y, d, a); e.hidden = hid;
  }

  // ================================================================ sound: all of it made here from tones, as js/audio.js makes its own
  const bus = () => { try { return Audio_.ctx && !Audio_.muted ? Audio_.sfxBus : null; } catch (e) { return null; } };
  function tone(f, f2, dur, vol, type, at, cut, delay) {
    const out = bus(), ctx = out && Audio_.ctx; if (!out) return; let g0 = vol, pan = 0; if (at && typeof SPATIAL !== 'undefined' && SPATIAL.mix) { const c = cam(), m = SPATIAL.mix({ x: c.x, y: c.y, dir: c.dir }, at, 0); g0 *= m.gain; pan = m.pan; } if (g0 < 0.0004) return;
    const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur); lp.type = 'lowpass'; lp.frequency.value = cut || 4000; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(g0, t + Math.min(0.06, dur * 0.3)); g.gain.setValueAtTime(g0, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let tail = g; o.connect(lp); lp.connect(g); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; } tail.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // somebody keeping it under a hand: three or four low syllables, and a wait
  function mutter(j, n) { const at = { x: RX, y: DY[j] }, base = [212, 128, 196, 142][j] || 160, k = 3 + Math.floor(hash(j, n, 5) * 3); for (let q = 0; q < k; q++) { const f = base * (1 + 0.16 * (hash(j * 9 + q, n, 6) - 0.4)); tone(f, f * (q === k - 1 ? 1.12 : 0.95), 0.17, 0.05, 'sawtooth', at, 620, q * 0.21); } }
  const TAP = (n) => { for (const d of [0, 0.22, 0.44]) tone(1900 + 90 * (n % 3), 1500, 0.035, 0.05, 'triangle', { x: RX, y: DY[WINDOW] - 1 }, 5200, d); };
  // the harvest home, in a voice like a rusty gate (the notes are js/greening44.js's SHEAF)
  const SHEAF = [174, 196, 220, 196, 174, 196, 233, 220, 196, 174];
  const HUMS = (n) => { const f = SHEAF[n % SHEAF.length]; tone(f, f * 0.995, 0.78, 0.05, 'triangle', { x: RX, y: DY[ORLA] }, 900); tone(f * 2.01, f * 1.99, 0.7, 0.012, 'sawtooth', { x: RX, y: DY[ORLA] }, 1500); };
  // the saw without its felt: "a high clear wet note"
  const SAW = (n, y) => { const at = { x: LX, y }; tone(n % 2 ? 1318 : 1244, n % 2 ? 1290 : 1330, 0.82, 0.045, 'sine', at, 6000); tone((n % 2 ? 1318 : 1244) * 2.01, 0, 0.6, 0.012, 'sine', at, 8000); };
  function sounds(T, T0) {
    const step = (every, off) => { const a = Math.floor((T0 - off) / every), b = Math.floor((T - off) / every); return b > a ? b : null; };
    for (const j of [0, 1, 2, 3]) if (!quiet(j, T)) { const n = step(2.3 + 0.4 * j, j * 0.55); if (n != null) mutter(j, n); }
    if (!quiet(WINDOW, T)) { const n = step(2.6, 1.3); if (n != null) TAP(n); }
    { const n = step(0.8, 0.3); if (n != null && n % 24 < 20) HUMS(n % 24 % 10); }
    for (const h of HELD) { const [a, b] = CUT(h); if (T < a || T0 >= b) continue; const n0 = Math.floor((T0 - a) / 0.9), n = Math.floor((T - a) / 0.9); if (n > n0 && n < (h.tilling ? 9 : 5)) SAW(n, DY[h.i]); }
    { const n = step(7.2, 0.5); if (n != null) { try { Audio_.sfx.fifth(); } catch (e) { /* silent */ } } }
  }

  // ================================================================ what is told, and when
  const SAYS = [];
  const at = (t, text, cls, ms) => SAYS.push([t, text, cls || '', ms || 6500]);
  if (typeof GREEN44 !== 'undefined') { at(0.4, GREEN44.TX.hettyPulls, '', 4500); at(3.4, GREEN44.TX.rookeComes, '', 6500); }   // (they were said on the town road before there was a lane)
  at(ARR[0] - 1.2, TX.tilling, '', 7500); at(ARR[0] + 3.2, TX.down, '', 5000); at(ARR[0] + 5.6, TX.drops, 'voice', 6500); at(CUT(HELD[0])[0] + 2.0, TX.sings, '', 5500); at(CUT(HELD[0])[1] + 0.2, TX.obliged, 'voice', 6500); at(LEAVE[0] + 0.6, TX.hob, '', 7000);
  at(ARR[1] - 1.6, TX.onlyPeg, 'voice', 6000); at(ARR[1] + 1.4, TX.bettany, '', 6500); at(ARR[1] + 5.4, TX.asks[0], 'voice', 4500); at(ARR[2] - 1.0, TX.ears, '', 7000);
  at(GOES[0].off, TX.lissa, 'warn', 7500); at(GOES[0].out - 0.4, TX.lissa1, '', 7500); at(GOES[1].out + 0.6, TX.rooke, '', 7000); at(ARR[3] + 5.6, TX.noDrops, '', 7000); at(ARR[4] + 3.4, TX.asks[1], 'voice', 4500); at(ARR[4] + 6.2, TX.count, '', 7500); at(ARR[5] + 3.0, TX.asks[2], 'voice', 4500);
  at(GOES[4].out + 1.2, TX.five, 'warn', 7000); [0, 1, 2, 3, WINDOW].forEach((j, n) => at(HUSH_AT[j], TX.quiet[n], 'warn', 5500)); at(ALONE, TX.orla, '', 7500); at(LEAVE[7] + 0.5, TX.face, '', 7500);
  SAYS.sort((a, b) => a[0] - b[0]);

  // ================================================================ each step
  function tick(dt) {
    if (!hasG()) return;
    if (guest()) { mirror(dt); return; }
    if (!here()) { X.on = false; return; }
    peace(dt);
    const st = stage(); if (st !== 1 && st !== 2) { if (X.on) { X.on = false; clear(G.map); } return; }
    if (!F().greening || typeof GREEN44 === 'undefined' || GREEN44.stage() !== 1) return;
    if (!X.on) arrive();
    if (G.escapeTimer > 0) G.escapeTimer = Math.max(60, G.escapeTimer + dt);       // with the line, the hour does not run (js/greening44.js)
    if (st === 1) { if (G.state === 'play') { F().l236 = 2; } place(0, dt); return; }
    const c = cam(), s = sOf(X.T), L = along(s), near = Math.min(dist(c.x, c.y, L.x, L.y), dist(c.x, c.y, along(s - 5).x, along(s - 5).y));
    if (near > 11) { X.wait += dt; if (X.wait > 1.5 && !X.said.wait) { X.said.wait = true; say(TX.waits, 'warn', 5000); } place(X.T, dt); feet(dt); return; } X.wait = 0; if (near < 6) X.said.wait = false;
    const T0 = X.T; X.T = Math.min(END, X.T + dt); F().l236_t = Math.floor(X.T);
    for (const q of SAYS) if (q[0] > T0 && q[0] <= X.T) say(q[1], q[2], q[3]);
    const b = CUT(HELD[0])[1]; if (!X.chair && X.T > LEAVE[0] + 5) { X.chair = 2; F().l236_c = 2; say(TX.chairThem, '', 3500); }
    if (T0 < LEAVE[0] + 9 && X.T >= LEAVE[0] + 9 && dist(c.x, c.y, LX, DY[0]) < 7) say(TX.leaves, '', 5000); void b;
    for (const j of [0, 1, 2, 3, WINDOW]) if (T0 < HUSH_AT[j] && X.T >= HUSH_AT[j] && dist(c.x, c.y, RX, DY[j]) < 2.2) say((RIGHT[j] || OTHER[j]).end, 'bad', 9000);
    place(X.T, dt); sounds(X.T, T0); feet(dt);
    if (X.T >= END) finish();
  }
  // over the gutter the green has your boots, as anywhere in the town that day (js/greening44.js); it never kills
  const over = () => { const c = cam(), s = sOf(X.T); return c.y > 21.5 && c.y < 57 && (c.x < 16.6 || c.y < along(s - 1.2 - LINE * STEP - 2).y); };
  function feet(dt) { if (over()) { X.green += dt; if (X.green > 1.2) { if (!X.said.boots) { X.said.boots = true; say(TX.boots, 'bad', 5000); } const p = G.player; p.hp = Math.max(1, p.hp - dt * 1.2); } } else X.green = Math.max(0, X.green - dt * 2); }
  function arrive() {
    paint(); clear(G.map); tufts = []; X.on = true; X.T = Math.max(0, +F().l236_t || 0); X.chair = F().l236_c | 0; X.kid = {}; X.said = {}; X.green = 0; X.wait = 0;
    for (let n = 0; n < KIDS.length; n++) if (hasBit('l236_k', n)) X.kid[n] = 0;
    for (const e of G.map.entities) if (e && e.kind === 'npc') e.hidden = true;        // Lissa and Hob are in the line; nobody else is left in the yards
    if (FIG() && FIG().warm) FIG().warm(['man', 'woman', 'rooke', 'hob', 'lissa', 'boy', 'girl', 'bettany', 'hetty']);
    if (GREENING_RULE()) try { GREENING14.refresh && GREENING14.refresh(); } catch (e) { /* its own time */ }
  }

  // ================================================================ what you do
  const names = () => [0, 1, 2, 3].filter((j) => hasBit('l236_n', j)).map((j) => RIGHT[j].name), NUM = () => [LATER.one, LATER.two, LATER.three, LATER.four];
  function ledger(name, where) { const L = G.ledger || (G.ledger = []); if (!L.some((r) => r && r.name === name)) L.push({ name, where: where || WHERE, day: G.day }); }
  function act(kind, j, who) {
    if (stage() !== 2 || !here()) return ''; const D = RIGHT[j];
    if (kind === 'kid') { const q = KIDS[j]; if (!q || X.T >= q.out || X.kid[j] != null || X.T < 0) return ''; X.kid[j] = X.T; setBit('l236_k', j); return TX.childTaken[count(bits('l236_k')) % TX.childTaken.length]; }
    if (kind === 'chair') { if (X.chair || X.T < CUT(HELD[0])[1] + 1.2) return ''; X.chair = 1; F().l236_c = 1; return TX.chairYou; }
    if (!D || quiet(j, X.T)) return ''; const K = { name: 'l236_n', pull: 'l236_p', back: 'l236_b', stay: 'l236_s' }[kind]; if (!K) return ''; const again = hasBit(K, j); setBit(K, j);
    if (kind === 'name') { ledger(D.name); if (again) return TX.already; } void who; return D[kind + 'Say'];
  }
  function ask(j, told) {
    const D = RIGHT[j], O = OTHER[j], T = X.T;
    if (D) {
      if (quiet(j, T)) { card(hasBit('l236_n', j) ? D.name : D.title, hasBit('l236_n', j) ? TX.already : TX.outNone, [{ t: TX.go, f: null }]); return; }
      const ch = [], opt = (kind, t) => { if (!hasBit({ name: 'l236_n', pull: 'l236_p', back: 'l236_b', stay: 'l236_s' }[kind], j)) ch.push({ t, f: () => { const r = act(kind, j, 'host'); ask(j, r); } }); };
      opt('name', j === 0 ? TX.askPeg : TX.askName); opt('pull', TX.pull); opt('back', TX.back); opt('stay', TX.stay); ch.push({ t: TX.go, f: null }); card(hasBit('l236_n', j) ? D.name : D.title, told || D.body, ch); return;
    }
    const ch = [], T1 = (t, say1) => ch.push({ t, f: () => ask(j, say1) });
    if (!told && j === WINDOW && !quiet(WINDOW, T)) { T1(TX.knock, O.knockSay); T1(TX.callUp, O.callSay); } if (!told && j === ORLA) T1(TX.sayName, O.saySay);
    ch.push({ t: TX.go, f: null }); card(O.title, told || (j === WINDOW && quiet(WINDOW, T) ? O.end : j === END_HOUSE && T > GOES[4].at ? O.body + ' ' + O.after : O.body), ch);
  }
  function use(e) {
    if (e._peace) { talk(e); return; }
    const kind = e._kid != null ? 'kid' : e._l236 === 'chair' ? 'chair' : 'name', j = e._kid != null ? e._kid : e._j | 0;
    if (guest()) { try { SY().sendAction({ a: 'p.s236', v: [kind, j] }); } catch (x) { /* gone */ } return; }
    if (kind === 'name') { ask(j); return; }
    const r = act(kind, j, 'host'); if (r) say(r, 'good', 4500);
  }

  // ================================================================ out at the bottom
  function finish() {
    const f = F(); if (stage() >= 4) return; f.l236 = 4; f.l236_t = Math.floor(END);
    for (const j of [0, 1, 2, 3]) if (!hasBit('l236_n', j)) ledger(j ? UNASKED.replace('{0}', ORD[j]) : RIGHT[0].known);
    ledger(NOBODY.window); ledger(NOBODY.child);
    const n = names(), body = TX.out + '<br><br>' + (n.length ? TX.outNames.replace('{0}', n.join('. ') + '.') : TX.outNone) + (bits('l236_b') ? '<br><br>' + TX.outBack : '');
    jr(TX.jOut); X.on = false;
    card(TX.outTitle, body, [{ t: TX.outGo, f: () => { clear(G.map); try { GREEN44.fromLane(); } catch (e) { warnOnce('out', e); } } }]);
  }
  // a save made with the last card open, or anything else that left you standing in a lane that is over
  function mend() { if (stage() === 4 && here() && F().greening && typeof GREEN44 !== 'undefined' && GREEN44.stage() === 1 && G.state === 'play' && !guest()) { clear(G.map); GREEN44.fromLane(); } }

  // ================================================================ remembered
  const walked = () => stage() >= 4;
  function squareLine() { return walked() ? (names().length ? LATER.rookeNames : LATER.rooke) : ''; }
  function endLines() { if (!walked()) return []; const n = names().length, b = count(bits('l236_b') & 15), W4 = NUM(); return [LATER.end + ' ' + (n ? LATER.endNames.replace('{0}', W4[n - 1]) : LATER.endNone) + (b ? ' ' + (b === 1 ? LATER.endBack1 : LATER.endBack.replace('{0}', W4[b - 1])) : '')]; }
  const lissaLook = () => (walked() ? (names().length ? LATER.lissaNames : LATER.lissaNone) : '');
  // Nell, aboard: once. If you had no names she gives you them
  function nellSays() {
    const f = F(); if (!walked() || f.l236_nell) return null; f.l236_nell = true; const n = names();
    if (n.length) return { text: LATER.nell.replace('{0}', n.join(', ')) };
    const L = G.ledger || []; for (const j of [0, 1, 2, 3]) { const was = j ? UNASKED.replace('{0}', ORD[j]) : RIGHT[0].known, r = L.find((q) => q && q.name === was); if (r) { r.name = RIGHT[j].name; r.where = LATER.where2; } else ledger(RIGHT[j].name, LATER.where2); } return { text: LATER.nellNone };
  }

  // ================================================================ in peace (Days 1 to 10): the lane with its people in it [PROPOSED], by day; and the marks on the doors
  const hour = () => ((((+G.tod || 0) % 1) + 1) % 1) * 24, peaceful = () => !F().greening && !F().escaped && !F().part3 && !F().part4;
  function talk(e) { const q = { peg: TX.pegSay, till: TX.tillSay }[e._peace] || TX.kidSay, n = e._said = ((e._said == null ? -1 : e._said) + 1) % q.length; say(q[(n + (e._n | 0)) % q.length], 'voice', 6000); }
  let peaceT = 0;
  function peace(dt) {
    if (!peaceful()) return; const M = FIG(); if (!M) return; peaceT += dt; paint();
    const h = hour(), out = h >= 7 && h < 18.5 && !F().rite_started && !(typeof HOLLOW30 !== 'undefined' && HOLLOW30.grafting()), Lm = (k, x, y) => { const e = thing(k, 'lamp', x, y, { scale: 0.6, radius: 0.12, glow: 0.55 }); e.nopick = true; };
    [[14.25, 26.6], [20.75, 34.6], [14.25, 42.6], [20.75, 50.6]].forEach(([x, y], n) => Lm('lamp' + n, x, y));
    [[RIGHT_DOOR, 1], [RIGHT_DOOR, 3], [RIGHT_DOOR, ORLA], [LEFT_DOOR, 0], [LEFT_DOOR, 2], [LEFT_DOOR, 6], [LEFT_DOOR, 7]].forEach(([x, j], n) => { if (j === ORLA && !(typeof GRAFT67 !== 'undefined' && GRAFT67.marked && GRAFT67.marked())) { gone('mark' + n); return; } const e = thing('mark' + n, 'p30_sapmark', x === RIGHT_DOOR ? x + 1.12 : x - 0.12, DY[j] + 0.66, { scale: 0.8, radius: 0.1, use: 'p30_look', label: HOLLOW30.TX.marked, look: HOLLOW30.TX.markLook }); e.nopick = false; });
    if (!out) { for (const k of ['peg', 'tub', 'till', 'kidA', 'kidB']) gone(k); return; }
    const who = (k, w, x, y, d, a, o) => { const e = person(k, w, Object.assign({ use: 'p236', radius: 0.3 }, o)); e.nopick = false; put(e, x, y, d, a); return e; };
    who('peg', 'peg', RX - 0.1, DY[0] + 0.1, 0, 'wash', { label: TX.pegLabel, _peace: 'peg' }); thing('tub', 'p236_tub', RX + 0.5, DY[0] + 0.1, { radius: 0.35 });
    who('till', 'tilling', LX, DY[0] + 0.1, PI, 'chair', { label: TX.tillLabel, _peace: 'till' });
    // two children, one from each side, who meet at the gutter: from a hand on one wall to a hand on the other, and back
    [[0, 'boy', 6.4], [1, 'girl', 7.1]].forEach(([n, w, R]) => { const u = ((peaceT / R + n * 0.5) % 1) * 2, v = u < 1 ? ease(u) : 1 - ease(u - 1), rest = reduced(), x = rest ? GUTTER + (n ? 0.5 : -0.5) : mix(15, 20, v), c = cam(); const e = P.get('kid' + 'AB'[n]), stop = e && dist(c.x, c.y, e.x, e.y) < 1.6; who('kid' + 'AB'[n], w, stop ? e.x : x, 30.4 + n * 0.9, stop ? Math.atan2(c.y - e.y, c.x - e.x) : rest ? (n ? PI : 0) : u < 1 ? 0 : PI, stop || rest ? 'stand' : 'walk', { label: TX.kidLabel, _peace: 'kid', _n: n, look236: n }); });
  }
  // Lissa Merrow is eleven and has no hands, wherever the game has put her in the woman-with-the-jug's picture: on her step with her cup, on the
  // quarry road, aboard
  function dressLissa() { if (!hasG() || !FIG()) return; for (const e of G.map.entities) if (e && !e._f236 && !e._l236 && (e.id === 'p30_lissa' || /^Lissa( Merrow)?(,|$)/.test(e.label || e.name || ''))) { e._f236 = 'lissa'; e.f236 = { act: e.id === 'p30_lissa' ? 'cup' : 'stand', t0: 0, i: 0 }; e.scale = 1; if (e._p50 === 'lissa' && lissaLook()) e.look = lissaLook(); } }

  // ================================================================ co-op
  let far = null;
  function told() { if (!playing() || guest() || stage() !== 2) return X.on && stage() === 1 && here() ? { t: 0, k: 0, c: 0, n: 0 } : 0; return { t: Math.round(X.T * 20), k: bits('l236_k'), c: X.chair, n: bits('l236_n') }; }
  function hear(v) { far = v && typeof v === 'object' && ['t', 'k', 'c', 'n'].every((q) => Number.isFinite(v[q])) && v.t >= 0 && v.t < 8000 ? v : null; }
  function mirror(dt) {
    if (!here()) { X.on = false; return; } if (!far) { if (X.on) { X.on = false; clear(G.map); } peace(dt); return; }
    if (!X.on) { paint(); clear(G.map); tufts = []; X.on = true; X.T = far.t / 20; X.kid = {}; }
    const T0 = X.T, w = far.t / 20; X.T = Math.abs(w - X.T) > 1.2 ? w : Math.max(X.T, X.T + dt * clamp(1 + (w - X.T) * 1.5, 0, 2)); X.chair = far.c | 0; for (let n = 0; n < KIDS.length; n++) if (far.k & (1 << n) && X.kid[n] == null) X.kid[n] = X.T;
    place(X.T, dt); if (X.T > T0) sounds(X.T, T0);
  }

  // ================================================================ wiring
  const GREENING_RULE = () => { try { if (typeof GREENING14 !== 'undefined' && GREENING14.RULES) { GREENING14.RULES[MAP] = GREENING14.RULES[MAP] || { walls: ['t_house', 't_wood', 't_roof'], outer: true, density: 0.6, cobble: true }; return true; } } catch (e) { /* no growth on the walls */ } return false; };
  function overlay() {
    if (!playing() || G.state !== 'play') return; const ctx = Engine.ctx; if (!ctx || (!guest() && stage() !== 2)) return; const bad = !guest() && X.green > 1.2;
    ctx.save(); ctx.font = '8px "Alegreya SC", serif'; ctx.textAlign = 'center'; ctx.fillStyle = bad ? '#ff6a40' : '#7fe060'; ctx.fillText(bad ? TX.hudRight : TX.hud, 160, (typeof VIEW_H === 'number' ? VIEW_H : 150) - 30); ctx.restore();
  }
  function wire() {
    GREENING_RULE(); let slow = 0;
    if (typeof update === 'function') { const _u = update; update = function (dt) { const go = hasG() && G.state === 'play', r = _u.apply(this, arguments); try { if (go && dt > 0) { tick(Math.min(dt, 0.1)); mend(); slow += dt; if (slow > 0.7) { slow = 0; dressLissa(); } } } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof drawHUD === 'function') { const _d = drawHUD; drawHUD = function () { const r = _d.apply(this, arguments); try { overlay(); } catch (e) { warnOnce('hud', e); } return r; }; }
    for (const fn of ['loadMap', 'restoreGame']) { const _f = window[fn]; if (typeof _f !== 'function') continue; window[fn] = function () { const m0 = hasG() ? G.map : null; if (m0 && m0.id === MAP) clear(m0); X.on = false; far = null; const r = _f.apply(this, arguments); try { if (hasG()) { if (here()) { clear(G.map); tufts = []; openDoors(); if (!guest() && (stage() === 1 || stage() === 2) && F().greening) { arrive(); place(X.T, 0); } else if (!guest()) peace(0); } dressLissa(); } } catch (e) { warnOnce(fn, e); } return r; }; }
    if (typeof transfer === 'function') { const _t = transfer; transfer = function (p) { try { if (p && here() && F().greening && stage() > 0 && stage() < 4) { say(p.map === 'oakhaven' ? TX.wicketNow : TX.shut, 'warn', 4500); return undefined; } } catch (e) { warnOnce('gate', e); } return _t.apply(this, arguments); }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { if (e && e.use === 'p236') { try { use(e); } catch (x) { warnOnce('use', x); } return undefined; } return _ud.apply(this, arguments); }; }
    // a guest's own hand (his page puts these people up itself, so the host knows nothing of which one he is at)
    if (typeof interact === 'function') { const _in = interact; interact = function () { try { if (guest() && playing()) { const c = cam(); let b = null, bd = 1.9; for (const e of G.ents) { if (!e || e.use !== 'p236' || e.hidden) continue; const d = dist(e.x, e.y, c.x, c.y), a = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - c.y, e.x - c.x) - c.dir), Math.cos(Math.atan2(e.y - c.y, e.x - c.x) - c.dir))); if (a < 0.7 && d < bd) { bd = d; b = e; } } if (b) { use(b); return undefined; } } } catch (e) { warnOnce('hand', e); } return _in.apply(this, arguments); }; }
    const y = SY(); if (y) { if (y.extend) y.extend('s236', { host: told, guest: hear }); if (y.onGuestAction) y.onGuestAction((a) => { try { if (!a || a.a !== 'p.s236' || !Array.isArray(a.v) || !playing()) return; const kind = String(a.v[0]), j = a.v[1] | 0; if (!/^(kid|chair|name)$/.test(kind)) return; const r = act(kind, j, 'guest') || (kind === 'name' && OTHER[j] ? OTHER[j].body : ''); if (r) y.tellGuest(r.replace(/<[^>]*>/g, ' ').slice(0, 200), 'voice'); } catch (e) { warnOnce('the partner', e); } }); }
    // Nell, aboard the Kestrel, before whatever else she has to say
    try { if (typeof NPCS !== 'undefined' && NPCS.p16k_nell) { const _q = NPCS.p16k_nell.quest; NPCS.p16k_nell.quest = function (g) { let r = null; try { r = hasG() && !guest() ? nellSays() : null; } catch (e) { warnOnce('nell', e); } return r || (_q ? _q.apply(this, arguments) : null); }; } } catch (e) { warnOnce('nell', e); }
  }
  // a door that an older save has standing open, and that is barred now (the blue door by the tannery is not the Carders' any more)
  function openDoors() { const m = G.map; for (const k in m.doors) { const c = m.cells[k]; if (c && c.locked === '__never' && m.doors[k].open > 0) { m.doors[k].open = 0; m.doors[k].target = 0; } } }
  try { wire(); } catch (e) { console.warn('lane236 failed to wire', e); }

  return { MAP, W, H, DY, RX, LX, BLUE, WINDOW, ORLA, END_HOUSE, ARR, LEAVE, GOES, HUSH_AT, ALONE, END, KIDS, HELD, CUT, RIGHT, OTHER, LATER, NOBODY, TX, TEXTS, SAYS, X, along, sOf, doorOf, quiet, stage, due, begin, south, act, ask, use, finish, walked, names, squareLine, endLines, lissaLook, nellSays, told, hear, tick, place, peace, dressLissa, playing, over };
})();
if (typeof window !== 'undefined') window.LANE236 = LANE236;
