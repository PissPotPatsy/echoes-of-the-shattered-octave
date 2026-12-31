// Phase 235: the people of the raid.
'use strict';

const FIGS235 = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || !MOVES221.KIT225 || typeof MOVES203 === 'undefined' || typeof PAINTFOLK === 'undefined') return null;
  const E = MOVES203.engine, { clamp, N3 } = E, { make } = MOVES221, KIT = MOVES221.KIT225, { legs } = KIT, PI2 = Math.PI * 2;
  const hash = KIT.hash, smooth = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const lum = (c) => ((c & 255) * 0.3 + (c >>> 8 & 255) * 0.55 + (c >>> 16 & 255) * 0.15) / 255;
  const recolour = (sp, f) => { const d = sp.data.slice(); for (let i = 0; i < d.length; i++) if (d[i] >>> 24) { const c = f(d[i], i % sp.w, (i / sp.w) | 0); if (c != null) d[i] = c; } const out = Object.assign({}, sp, { data: d }); delete out.img; return out; };
  const once = (name, f) => { let of = null, out = null; return () => { const sp = Engine.sprites[name]; if (!sp || !(sp.data instanceof Uint32Array)) return null; if (of !== sp.data) { of = sp.data; out = f(sp); } return out; }; };
  const page = (n) => [n, [[0.2, 0.2, 0.2, 0.2, 0.1]]];   // a clear page, for what is drawn on it here
  const pageOf = (m, bone) => { const p = m.parts.findIndex((P) => P.name.startsWith('over-' + bone)), off = m.parts[p].off; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x + off; if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; } } return { p, off }; };

  // ---------------------------------------------------------------- the malt-shovel, out of the sexton's painting (js/assets.js `sexton`): its shaft, and its blade in the shaft's own wood
  // drawn upright on a page of its own, the shaft through the right hand's place, `top` above it, `foot` below, the blade its last 27 rows, `w` times as wide
  const WOOD = [[50, 41, 32], [84, 69, 52], [118, 100, 77], [150, 132, 104]];
  const wood = (l) => { const t = clamp(l, 0, 0.999) * 3, i = t | 0, f = t - i, a = WOOD[i], b = WOOD[i + 1]; return rgb(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); };
  function drawShovel(m, J, o) {
    const sp = Engine.sprites.sexton, K = m.K, W = m.W, S = pageOf(m, 'weapon'), B = m.parts.findIndex((P) => P.name.startsWith('over-blade')); if (!sp) return; const big = PAINTFOLK.enlarge(sp).data, bw = sp.w * K;
    const cx = Math.round(m.W0 / 2), hx = Math.round(J.handR[0] * K), off = S.off + cx - hx, y0 = Math.round((J.handR[1] - o.top) * K), y1 = Math.min(m.H, Math.round((J.handR[1] + o.foot) * K)), yb = y1 - 27 * K; pageOf(m, 'blade');
    m.parts[S.p].off = off; m.parts[S.p].cap = 3 * K; m.parts[B].off = off; m.parts[B].cap = 4 * K;
    const put = (p, x, y, c, th) => { const i = y * W + S.off + x; if (x < 0 || x >= m.W0) return; m.owner[i] = p; m.al[i] = 1; m.data[i] = c; m.thick[i] = th; };
    for (let y = y0; y < yb + 3 * K; y++) for (let d = -1.5 * K; d < 1.5 * K; d++) { const c = big[(Math.floor(72 * K) + ((y - y0) % (56 * K))) * bw + Math.floor(25.6 * K + d)], u = (d + 0.5) / (1.5 * K); put(S.p, cx + d, y, wood(0.18 + lum(c) * 1.5 - 0.1 * Math.abs(u)), Math.max(0.9, 1.5 * K * Math.sqrt(1 - u * u))); }
    for (let y = yb; y < y1; y++) { const sy = Math.min(159.5, 133.2 + (y - yb) / K); for (let d = -Math.ceil(9 * o.w * K); d < 9 * o.w * K; d++) { const sx = 25.6 + (d + 0.5) / K / o.w, c = big[Math.floor(sy * K) * bw + Math.floor(sx * K)]; if (!(c >>> 24) || sx < 17.6 || sx > 33.8) continue; put(B, cx + d, y, wood(0.12 + lum(c) * 1.45), 1.1 * K); } }
  }

  // ---------------------------------------------------------------- 1. the ward: about forty, barefoot, in grey smocks (Book One, ch. 19)
  // the game's calm Hollow (`hollow`), its cloth drawn grey and nothing else changed; whether the hair is brown, white or dark is done to
  // the picture afterwards (LOOKS), so that the forty share what is dear to paint
  const cloth = (c, y) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; return y > 24 && y < 122 && r - b > 7 && r >= g; };
  const HAIR = (c) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; return g < 0.74 * r && b > 0.8 * r; };   // (a colour nobody has: it is always painted over before it is shown)
  const greyPaint = once('hollow', (sp) => recolour(sp, (c, x, y) => { if (y <= 24 && (c & 255) - (c >>> 16 & 255) > 7 && !(x > 20 && x < 31 && y > 7) && !(x > 21 && x < 30 && y > 3 && lum(c) > 0.37)) { const v = 40 + lum(c) * 255; return rgb(v, v * 0.5, v); } if (!cloth(c, y)) return null; const l = lum(c) * 255; return rgb(l * 0.98, l * 1.0, l * 1.02); }));
  const HK = ['hang', 'flat', 'fist', 'pinch', 'cup'], base = MOVES221.FIGS.ln17_hollow.sheet, SHOVEL = { top: 24, foot: 80, w: 1.15 };
  function ward(key, paint, hers) {
    const F = make(Object.assign({}, base, { key, sprite: 'f235_hollow', paint, num: ['roll', 'half'], stride: 0.2, step: 0.62,
      over: base.over.concat([page('weapon'), page('blade')]),
      rig: Object.assign({}, base.rig, { bones(T, P, k) { if (P.half) for (const b in T) if (/^(thigh|shin|pelvis)/.test(b) !== (P.half < 1.5)) delete T[b]; const w = T.weapon; if (!w) { delete T.blade; return; } T.blade = { R: k.mm(w.R, k.rz(P.roll || 0)), c: w.c, j0: w.j0 }; } }),
      touch(m) { base.touch(m); drawShovel(m, base.J, SHOVEL); },
      moves(F) {
        const P = KIT.poser(F, HK), pose = F.pose, none = { gone: 1 }, FIST = { r2: 1, l2: 1 };
        // both hands on the shaft, its blade's end at `tip`, the left hand `g` down it from the right
        const WORK = (q, M, tip, g, roll) => { const d = [tip[0] - M[0], tip[1] - M[1], tip[2] - M[2]], L = Math.hypot(...d); return Object.assign({ base: 'stand', roll: roll || 0 }, FIST, q, F.TWO(M, d, L - SHOVEL.foot, g, [0.7, -0.1, -0.7], [-0.75, -0.6, -0.2])); };
        const CALM = (o) => P(Object.assign({ headPitch: 0.1, ...none }, o), ['hang', -4, 4, -46.5], ['hang', 4, 3, -46.5]);
        const A = legs(0.34, 0.3, -0.26, 0.16), A2 = legs(0.46, 0.5, -0.36, 0.1);
        const NEAR = WORK({ lean: 0.42, headPitch: 0.2, twC: 0.12, ...A }, [-11, 12, 72], [6, 56, 3], 36), FAR = WORK({ lean: 0.58, fwd: 4, headPitch: 0.1, twC: -0.08, ...A2 }, [-9, 30, 66], [6, 92, 6], 36);
        const LIFT = WORK({ lean: 0.5, fwd: 3, headPitch: 0.16, twC: -0.12, ...A2 }, [-9, 24, 72], [9, 82, 24], 36), OVER = WORK({ lean: 0.44, fwd: 2, headPitch: 0.2, twC: -0.2, ...A }, [-9, 20, 74], [16, 72, 26], 36, 2.6);
        const BACK = WORK({ lean: 0.4, headPitch: 0.22, twC: 0.02, ...A }, [-10, 14, 74], [10, 58, 14], 36, 0.5);
        const UPR = (o, M, d, l) => Object.assign({ base: 'stand', ...FIST, l2: 0, l0: 1 }, o, { wpn: F.HOLD(M, d, 20, [-0.8, -0.4, -0.4]), armL: l || F.LEFT(F.SL(4, 3, -46.5)) });
        const CARRY = (o) => UPR(o, [-15, 17, 98], [-0.1, -0.62, 0.78]), STEP = (q, u) => Object.assign({}, BACK, { headPitch: 0.24, lean: 0.34 + u, ...q });
        // somebody has him by the left sleeve: that arm is held out before him and he comes with it, the shovel trailing from the other hand. He does not look at who it is
        const LED = (k) => Object.assign({ base: 'walk', bph: k, quiet: 1, roll: 0, headPitch: 0.16, twC: -0.18, r2: 1, l0: 1 }, { wpn: F.HOLD(F.SR(-6, -2, -44), [-0.2, -0.62, -0.76], 6, [-0.8, -0.5, -0.3]), armL: F.LEFT(F.SL(6, 33, -22), [0.6, -0.2, -0.75]) });
        const REACH = P({ lean: -0.02, headPitch: -0.06, twC: 0.22, ...none }, ['flat', 2, 22, 34], ['hang', 5, 4, -46]), GRAB = P({ lean: 0, headPitch: -0.02, twC: 0.2 }, ['fist', 2, 22, 31], ['hang', 5, 4, -46]);
        const out = hers ? {} : {
          idle: pose(1, [[0, CALM()], [1, CALM()]]), stand: pose(1, [[0, CALM()], [1, CALM()]]),
          walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign(CALM({ headPitch: 0.12 }), { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) },
          // "The wooden blades went along the floor, hush, and over, and hush"
          sweep: pose(12, [[0, NEAR], [0.36, FAR], [0.46, FAR], [0.58, LIFT], [0.7, OVER], [0.8, OVER], [0.92, BACK], [1, NEAR]], { loop: true, period: 3.6 }),
          // "He stepped back, as you do, to begin the next"
          step: pose(8, [[0, NEAR], [0.25, STEP(legs(0.5, 0.3, -0.1, 0.3), 0.04)], [0.5, STEP(legs(0.1, 0.45, 0.12, 0.12), 0)], [0.75, STEP(legs(-0.05, 0.12, 0.3, 0.4), 0.02)], [1, NEAR]], { secs: 1.1 }),
          take: pose(8, [[0, CALM()], [0.35, REACH], [0.5, GRAB], [0.75, UPR({ headPitch: 0.06, lean: 0.03 }, [-12, 24, 96], [0, -0.1, 1])], [1, CARRY({ headPitch: 0.1 })]], { secs: 1.8 }),
          carry: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign(CARRY({ headPitch: 0.12 }), { base: 'walk', bph: k, quiet: 1 })]) },
          led: { n: 8, loop: true, keys: [0, 1].map((k) => [k, LED(k)]) },
        };
        // Bettis Renn, awake: "the woman, whose heels were going on the boards". Held under the arms and pulled along backward
        const H = (q, r, l) => P(Object.assign({ lean: -0.72, headPitch: 0.5, ...none }, q), r, l);
        if (hers) Object.assign(out, {
          idle: pose(1, [[0, CALM()], [1, CALM()]]),
          heels: pose(8, [[0, H({ headYaw: 0.3, ...legs(0.95, 0.1, 0.5, 0.5) }, ['flat', -4, 30, 16], ['flat', 10, 26, -8])], [0.5, H({ headYaw: -0.35, lean: -0.66, ...legs(0.5, 0.6, 0.98, 0.08) }, ['flat', -12, 24, -4], ['flat', 2, 30, 18])], [1, H({ headYaw: 0.3, ...legs(0.95, 0.1, 0.5, 0.5) }, ['flat', -4, 30, 16], ['flat', 10, 26, -8])]], { loop: true, period: 0.9 }),
          // over his shoulder: bent double at the hip, the legs before him and the rest of her down his back (js, below: drawn in two halves with him between)
          legsOver: pose(2, [[0, H({ lean: 2.35, half: 1, headPitch: 0, ...legs(0.16, 0.3, 0.02, 0.36) }, ['hang', 4, 6, -44], ['hang', -4, 6, -44])], [1, H({ lean: 2.35, half: 1, headPitch: 0, ...legs(0.06, 0.4, 0.14, 0.26) }, ['hang', 4, 6, -44], ['hang', -4, 6, -44])]]),
          backOver: pose(2, [[0, H({ lean: 2.35, half: 2, headPitch: 0.1, ...legs(0.16, 0.3, 0.02, 0.36) }, ['hang', 4, 6, -44], ['hang', -4, 6, -44])], [1, H({ lean: 2.42, half: 2, headPitch: 0.1, ...legs(0.06, 0.4, 0.14, 0.26) }, ['hang', 6, 8, -44], ['hang', -2, 4, -44])]]),
        });
        return out;
      } }));
    KIT.wider(F); return F;
  }
  const WARD = ward('ward235', greyPaint, false), BETTIS = ward('bettis235', () => Engine.sprites.hollow, true);

  // ---------------------------------------------------------------- 2. the small one, "about six", with the hearth-broom
  // No painting is of her. The child who sings (`wren`) is barefoot and in a grey dress; here with a Hollow's colour, no flowers, and plain
  // brown hair. Her two hands are painted clasped before her, so her forearms and hands are drawn as the Hollows' are (js/figs225a.js) and
  // the dress is carried up from below over the place. She is small, and in the smoke; seen near and from the front she wants a painting.
  const S1 = { root: [16, 56], neck: [16, 24], shR: [7.5, 30], shL: [24.5, 30], elbowR: [4.6, 43], elbowL: [27.4, 43], handR: [3.6, 57], handL: [28.4, 57], hipR: [12.8, 60], hipL: [19.2, 60], kneeR: [13, 79], kneeL: [19, 79], ankleR: [13, 101], ankleL: [19, 101] };
  const SKIN = [0x3a3532, 0x565049, 0x6c6864, 0x7e7a79, 0x8e8a8a, 0x9c968f];
  const smallPaint = once('wren', (sp) => { const out = recolour(sp, (c, x, y) => {
    const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255, l = lum(c), face = y > 6 && y < 20 && x > 11 && x < 20, hair = y < 33 && !face && (r - b > 26 || y < 13) && !(y > 18 && x > 10 && x < 21);
    if (hair) { const k = y < 11 ? 0.24 + 0.16 * hash(x, y >> 2, 5) : Math.min(0.42, 0.1 + l * 0.8); return rgb(255 * k * 0.78, 255 * k * 0.64, 255 * k * 0.5); }
    if (r - b > 20 || face) { const v = l * 255; return rgb(v * 1.02 + 4, v * 0.98 + 2, v * 1.0 + 4); }
    return rgb(l * 250, l * 252, l * 255); });
    const d = out.data, w = sp.w; for (let y = 44; y < 58; y++) for (let x = 9; x < 24; x++) d[y * w + x] = d[(y + 15) * w + x];   // the dress over the place where her hands were
    for (const [x, y, v] of [[14, 14, 0], [15, 14, 0], [16, 14, 0], [14, 15, 1], [15, 15, 1], [16, 15, 1], [14, 16, 0], [15, 16, 0], [16, 16, 0], [14, 13, 0], [15, 13, 0], [16, 13, 0]]) { const c = d[(v ? 17 : 12) * w + x], k = v ? 0.62 : 0.94; d[y * w + x] = rgb((c & 255) * k, (c >>> 8 & 255) * k, (c >>> 16 & 255) * k); }   // she is not singing
    out.hs = 0.68; return out; });   // (her height beside a grown one's: with the entity's scale at 1)
  function limb(m, part, J0, J1, r0, r1, side) {   // a bare forearm, round, in a Hollow's skin
    const K = m.K, p = m.parts.findIndex((P) => P.name === part), dx = J1[0] - J0[0], dy = J1[1] - J0[1], L2 = dx * dx + dy * dy; for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; }
    for (let y = Math.floor((J0[1] - 3) * K); y < (J1[1] + 2) * K; y++) for (let x = 0; x < m.W0; x++) { const px = (x + 0.5) / K - J0[0], py = (y + 0.5) / K - J0[1], t = clamp((px * dx + py * dy) / L2, 0, 1), r = r0 + (r1 - r0) * t, ex = px - dx * t, ey = py - dy * t, e = Math.hypot(ex, ey) / r; if (e > 1) continue; const i = y * m.W + x; if (m.owner[i] >= 0) continue;
      const c = SKIN[clamp(Math.floor((0.62 - 0.3 * ex / r * side - (e > 0.72 ? 0.25 : 0) + (hash(x, y, 7) - 0.5) * 0.2) * 6), 0, 5)]; m.owner[i] = p; m.al[i] = 1; m.data[i] = rgb(c >> 16, c >> 8 & 255, c & 255); m.thick[i] = Math.max(1, Math.sqrt(1 - e * e) * r * K); }
  }
  function drawBroom(m, J) {   // a hearth-broom: the sexton's shaft again, short and thin, and a head of twigs
    const sp = Engine.sprites.sexton, K = m.K, S = pageOf(m, 'weapon'); if (!sp) return; const big = PAINTFOLK.enlarge(sp).data, bw = sp.w * K, cx = m.W0 >> 1, hx = Math.round(J.handR[0] * K); m.parts[S.p].off = S.off + cx - hx; m.parts[S.p].cap = 4 * K;
    const y0 = (J.handR[1] - 9) * K, yb = (J.handR[1] + 21) * K, y1 = (J.handR[1] + 37) * K; for (let y = y0; y < y1; y++) for (let d = -7 * K; d < 7 * K; d++) { const X = (d + 0.5) / K, head = y >= yb, v = head ? (y - yb) / (y1 - yb) : 0, half = head ? 1.7 + 3.4 * Math.min(1, v * 1.8) : 1.05; if (Math.abs(X) > half || (head && v > 0.86 && hash(d, 1, 3) < (v - 0.86) * 6)) continue; const u = X / half, i = y * m.W + S.off + cx + d; let c;
      if (head) { const l = 0.3 + 0.42 * hash(d, y >> 3, 9) - 0.22 * Math.abs(u) - (v < 0.2 && ((y - yb) % 5) < 2 ? 0.16 : 0); c = rgb(168 * l, 150 * l, 116 * l); } else c = wood(0.2 + 1.4 * lum(big[(72 * K + (y - y0) % (50 * K)) * bw + Math.floor(25.6 * K + d)]) - 0.12 * Math.abs(u));
      m.owner[i] = S.p; m.al[i] = 1; m.data[i] = c; m.thick[i] = Math.max(0.9, (head ? 2.4 : 1.05) * K * Math.sqrt(1 - u * u)); }
  }
  function smallBack(m) {   // her back: her hair, and the dress from either side of the middle carried across; and the shins that the hem hides
    const { K, W, W0, H, data, al, owner, parts } = m, R = pageOf(m, 'rear').off;
    for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) { const i = y * W + x, X = (x + 0.5) / K, Y = (y + 0.5) / K, d = X - 16, end = 33 - 0.04 * d * d - 3 * hash(x >> 1, 5, 2); let c = 0;
      if (Y < end && Math.abs(d) < (Y < 20 ? 14 : 8.6)) { const k = 0.1 + 0.13 * hash(x >> 1, y >> 5, 3) + 0.05 * hash(x, y, 4) + (Y < 5 ? 0.05 : 0) - 0.004 * Math.abs(d); c = rgb(255 * k * 0.78, 255 * k * 0.64, 255 * k * 0.5); }
      else { const q = Math.abs(d) < 5 ? 16 + (d < 0 ? -1 : 1) * (5.2 + Math.abs(d)) : X, j = Math.floor(clamp(Y, 33, 109) * K) * W + Math.floor(q * K); c = al[j] ? data[j] : al[i] ? data[i] : 0; }
      if (Y > 97 && al[i]) { const v = 128 + 22 * hash(x >> 1, y >> 2, 6) - 4 * Math.abs(Math.abs(d) - 3); c = rgb(v, v * 0.96, v * 0.98); } data[i + R] = c; }
    for (const n of ['head', 'torso', 'skirt', 'shinR', 'shinL']) { const P = parts.find((q) => q.name === n); P.o = Object.assign({}, P.o, { rear: R }); }
    parts.forEach((P, n) => { if (!/^ghost-shin/.test(P.name)) return; for (let i = 0; i < owner.length; i++) if (owner[i] === n) { m.thick[i] *= 0.6; if (i / W < 92 * K) continue; const v = 118 + 26 * hash(i % W, (i / W) | 0, 6); data[i] = rgb(v, v * 0.96, v * 0.98); } });
  }
  const SMALL = (() => {
    const HS = ['hang', 'fist', 'flat'], F = make({ key: 'small235', sprite: 'f235_small', paint: smallPaint, w: 32, h: 110, cx: 16, J: S1, hipZ: 48, hair: 4, step: 0.62, stride: 0.17, grip: [3.6, 57, 3.6, 80], deep: 0.8, depth: 8, hemAt: 92,
      parts: [['head', 'head', [[16, 6, 16, 16, 8]], { ymax: 22, cap: 7.5, back: 'hair' }], ['torso', 'torso', [[16, 28, 16, 48, 8.5]], { ymin: 19, ymax: 56, cap: 6, back: 'cloth' }], ['skirt', 'pelvis', [[16, 60, 16, 90, 15]], { ymin: 52, ymax: 98, cap: 8, back: 'cloth' }],
        ['armUR', 'armUR', [[6, 30, 4, 52, 5]], { ymin: 26, ymax: 57, pri: 0.85, cap: 4, back: 'mirror' }], ['armUL', 'armUL', [[26, 30, 28, 52, 5]], { ymin: 26, ymax: 57, pri: 0.85, cap: 4, back: 'mirror' }],
        ['armFR', 'armFR', [[3.6, 57, 3.6, 58, 0.3]], { pri: 9, cap: 2.4, back: 'mirror' }], ['armFL', 'armFL', [[28.4, 57, 28.4, 58, 0.3]], { pri: 9, cap: 2.4, back: 'mirror' }],
        ['shinR', 'shinR', [[13, 99, 13, 108, 5]], { ymin: 97, cap: 4, back: 'mirror' }], ['shinL', 'shinL', [[19, 99, 19, 108, 5]], { ymin: 97, cap: 4, back: 'mirror' }]],
      ghosts: [['thighR', 12.8, 60, 13, 79, 5], ['thighL', 19.2, 60, 19, 79, 5], ['shinR', 13, 79, 13, 97, 4.4], ['shinL', 19, 79, 19, 97, 4.4]],
      over: [['hangR', [[3.6, 57, 3.6, 58, 0.5]]], ['hangL', [[28.4, 57, 28.4, 58, 0.5]]], page('weapon'), page('rear')], rig: { mend: 0, isle: 30, hands: KIT.handRig(HS) },
      touch(m) { smallBack(m); limb(m, 'armFR', S1.elbowR, S1.handR, 2, 1.5, 1); limb(m, 'armFL', S1.elbowL, S1.handL, 2, 1.5, -1); KIT.drawHands(m, S1, HS, SKIN, 0.56); drawBroom(m, S1); },
      guard: (F2) => ({ wpn: F2.HOLD(F2.R(0, 3, 0), [0, 0, -1], 0), armL: F2.LEFT(F2.L(0, 3, 0)) }),
      moves(F2) {
        const B = F2.B, pose = F2.pose, S = F2.S, down = [0, 0, -1];
        const CALM = (o) => S(Object.assign({ headPitch: 0.12, gone: 1, r0: 1, l0: 1, wpn: F2.HOLD(F2.SR(-2, 3, -27), down, 0), armL: F2.LEFT(F2.SL(2, 3, -27)), ...legs(0.05, 0.06, -0.05) }, o));
        // "sweeping with it one-handed, since her other arm was in use. She was holding it out from her side and a little behind her ... and the fingers were shut, quite firmly, and there was nothing in them"
        const HELD = F2.LEFT(F2.SL(19, -9, -17), [0.5, -0.6, -0.6]);
        const SW = (q, M, tip) => { const d = [tip[0] - M[0], tip[1] - M[1], tip[2] - M[2]]; return S(Object.assign({ lean: 0.24, headPitch: 0.26, r1: 1, l1: 1, armL: HELD, wpn: F2.HOLD(M, d, Math.max(-4, Math.hypot(...d) - 37), [-0.8, -0.4, -0.4]), ...legs(0.24, 0.24, -0.2, 0.14) }, q)); };
        const A = SW({ twC: 0.16 }, [-9, 15, 40], [-14, 32, 3]), Z = SW({ twC: -0.14 }, [-5, 16, 40], [9, 34, 3]), AR = SW({ twC: 0.1 }, [-9, 14, 42], [-10, 32, 9]);
        const air = (o, x) => SW(Object.assign({ lean: 0.1, headPitch: 0.22, ...legs(0.06, 0.08, -0.05, 0.05) }, o), [-7 + x * 0.2, 16, 47], [x, 42, 26]);
        return {
          idle: pose(1, [[0, CALM()], [1, CALM()]]), stand: pose(1, [[0, CALM()], [1, CALM()]]),
          walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign(CALM({ headPitch: 0.14 }), { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) },
          sweep: pose(10, [[0, A], [0.45, Z], [0.58, Z], [0.8, AR], [1, A]], { loop: true, period: 2.1 }),
          kept: pose(10, [[0, air({ twC: 0.12 }, -13)], [0.45, air({ twC: -0.12 }, 9)], [0.58, air({ twC: -0.12 }, 9)], [1, air({ twC: 0.12 }, -13)]], { loop: true, period: 2.1 }),
          held: pose(6, [[0, air({ twC: 0.12, ...legs(0.5, 0.6, 0.3, 0.7) }, -11)], [0.5, air({ twC: -0.12, ...legs(0.36, 0.7, 0.44, 0.6) }, 8)], [1, air({ twC: 0.12, ...legs(0.5, 0.6, 0.3, 0.7) }, -11)]], { loop: true, period: 2.1 }),
          led: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({}, air({ headPitch: 0.16, lean: 0.06 }, -8), { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) },
        };
      } });
    KIT.wider(F); return F;
  })();
  // ---------------------------------------------------------------- what the rest have in common
  // a hand put somewhere: x to his left, y before him, z from the ground as he stands
  const tools = (F) => ({ RT: (x, y, z, pole, d, slide) => ({ wpn: F.HOLD([x, y, z], d || F.D0, slide || 0, N3(pole || [-0.7, -0.4, -0.5])) }), LT: (x, y, z, pole) => ({ armL: F.LEFT([x, y, z], pole || [0.7, -0.4, -0.5]) }), Z: F.B.hipZ + F.B.torso - 3,
    O: (...o) => F.S(Object.assign({}, ...o)), gait: (o, x) => Object.assign({ n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({}, o, { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) }, x || {}) });
  // hauling on a rope that comes down to him from the block over his head: one hand goes up it while the other brings it down, and his back goes with it
  const hauling = (F, T, o) => { const { RT, LT, Z, O } = T, hi = Z + 24, lo = Z - 24, k = o || {}, y = k.y || 24;
    const K = (r, l, q) => O({ lean: -0.04, headPitch: -0.12 }, legs(0.42, 0.34, -0.3, 0.2), RT(-2, y + (r > 0.5 ? 4 : 0), lo + (hi - lo) * r), LT(3, y + (l > 0.5 ? 4 : 0), lo + (hi - lo) * l), k.q || {}, q);
    return F.pose(12, [[0, K(1, 0, { twC: 0.18, lean: 0.02, fwd: 2 })], [0.34, K(0.1, 0.12, { twC: -0.1, lean: -0.24, fwd: -4, headPitch: 0.02, ...legs(0.5, 0.62, -0.18, 0.4) })], [0.5, K(0, 1, { twC: -0.2, lean: 0.02, fwd: 2 })], [0.84, K(0.12, 0.1, { twC: 0.1, lean: -0.24, fwd: -4, headPitch: 0.02, ...legs(0.5, 0.62, -0.18, 0.4) })], [1, K(1, 0, { twC: 0.18, lean: 0.02, fwd: 2 })]], { loop: true, period: 1.9 }); };
  // the whole of him turned over as one thing, about his hips: pit (0 upright, 90 degrees on his back with his feet before him, 180 head down), rol to one side, ph how high the hips are
  const whole = (T, P, k) => { if (!P.pit && !P.rol) return; const Q = k.mm(k.rz(P.yaw || 0), k.mm([Math.cos(P.rol || 0), 0, Math.sin(P.rol || 0), 0, 1, 0, -Math.sin(P.rol || 0), 0, Math.cos(P.rol || 0)], k.rx(P.pit || 0))), o = T.pelvis.c.slice(); for (const b of Object.keys(T)) { const t = T[b], v = k.mv(Q, k.sub(t.c, o)); T[b] = Object.assign({}, t, { R: k.mm(Q, t.R), c: [o[0] + v[0], o[1] + v[1], (P.ph || 0) * k.K + v[2]] }); } };
  const TURNS = ['pit', 'rol', 'ph', 'yaw', 'tool'];
  // a thing in his right hand, on a page of its own (`over-t<n>`), shown when the pose says tool: n
  const held = (T, P) => { for (const n of [1, 2]) { if (Math.round(P.tool || 0) === n && T.weapon) T['t' + n] = Object.assign({}, T.weapon); } };
  const paper = (m, J, name, cap) => { const S = pageOf(m, name), cx = m.W0 >> 1; m.parts[S.p].off = S.off + cx - Math.round(J.handR[0] * m.K); m.parts[S.p].cap = cap * m.K; const y0 = J.handR[1] * m.K; return (dx, dy, c, th) => { const x = Math.round(cx + dx), y = Math.round(y0 + dy); if (x < 0 || x >= m.W0 || y < 0 || y >= m.H) return; const i = y * m.W + S.off + x; m.owner[i] = S.p; m.al[i] = 1; m.data[i] = c; m.thick[i] = Math.max(0.9, th); }; };
  // a back that nobody painted, on a page of its own: f(X, Y) says where on the painting its cloth is taken from ([x, y]), or gives the colour
  const rear = (m, names, f) => { const { K, W, W0, H, data, al } = m, R = pageOf(m, 'rear').off; for (let y = 0; y < H; y++) for (let x = 0; x < W0; x++) { const X = (x + 0.5) / K, Y = (y + 0.5) / K, q = f(X, Y, x, y); let c = 0; if (Array.isArray(q)) { const j = Math.floor(clamp(q[1], 0, H / K - 1) * K) * W + Math.floor(clamp(q[0], 0, W0 / K - 1) * K); if (al[j]) c = data[j]; } else c = q || 0; data[y * W + x + R] = c; } for (const P of m.parts) if (names.includes(P.name) || (names.includes('ghosts') && /^ghost-(torso|pelvis)/.test(P.name))) P.o = Object.assign({}, P.o, { rear: R }); };
  const fold = (v, a, b) => { const n = b - a, t = (((v - a) % (2 * n)) + 2 * n) % (2 * n); return a + (t < n ? t : 2 * n - t); }, strands = (x, y, r, g, b) => { const k = 0.62 + 0.62 * hash(x >> 1, y >> 4, 3) + 0.16 * hash(x, y, 4); return rgb(r * k, g * k, b * k); };
  // plain cloth hung down a back: folds that run the length of it, a seam, a little of its own nap
  const plain = (X, Y, x, y, c, mid) => { const w = Math.sin(X * 0.9 + 1.3 * Math.sin(X * 0.37)) * (0.35 + 0.65 * clamp((Y - 40) / 50, 0, 1)), k = (0.86 + 0.17 * w + 0.12 * (hash(x, y >> 1, 4) - 0.5) + 0.08 * (hash(x >> 2, y >> 3, 9) - 0.5)) * (Math.abs(X - mid) < 0.5 && Y > 32 ? 0.6 : 1) * (Y > 66 && Y < 68 ? 0.8 : 1); return rgb(c[0] * k, c[1] * k, c[2] * k); };
  const iron = (l) => rgb(30 + 120 * l, 31 + 122 * l, 34 + 126 * l);

  // ---------------------------------------------------------------- 3. Tobiah Marsh, on the fall
  // The painting (`tobiah`) has a rolled chart under his left arm, and that arm bent round it. He has put it down: his left arm here is his
  // right one the other way about, and his jacket under it is carried over from its own right side. His face, his goggles and his legs are as painted.
  const TJ = { root: [27.5, 70], neck: [27.5, 26], shR: [10.5, 33], shL: [44.5, 33], elbowR: [5.5, 56], elbowL: [49.5, 56], handR: [6.8, 82], handL: [48.2, 82], hipR: [20.5, 76], hipL: [35, 76], kneeR: [16.5, 114], kneeL: [39.5, 114], ankleR: [13, 150], ankleL: [45, 150] };
  const toPaint = once('tobiah', (sp) => { const w = sp.w, out = Object.assign({}, sp, { data: sp.data.slice() }), d = out.data; delete out.img;
    for (let y = 24; y < 67; y++) for (let x = 28; x < w; x++) { if (y < 38 && x < 40) continue; if (y >= 62 && x < 31) continue; const q = 55 - x, side = q < (y < 36 ? 8 : y < 44 ? 11 : 12.5); d[y * w + x] = side || q < 0 ? 0 : sp.data[y * w + q]; }
    for (let y = 66; y < 72; y++) for (let x = 48; x < w; x++) d[y * w + x] = 0; return out; });
  const TOBIAH = (() => {
    const F = make({ key: 'tobiah235', sprite: 'f235_tobiah', paint: toPaint, w: 57, cx: 27.5, J: TJ, hair: 7, hipZ: 84, grip: [6.8, 82, 6.8, 100], num: TURNS, stride: 0.3, step: 0.95, deep: 0.82, depth: 13, hemAt: 90,
      parts: [['head', 'head', [[28, 6, 28, 16, 10]], { ymax: 22, cap: 9, back: 'hair' }], ['torso', 'torso', [[27.5, 28, 27.5, 58, 15]], { ymin: 20, ymax: 66, cap: 10, back: 'cloth' }], ['skirt', 'pelvis', [[27.5, 68, 27.5, 82, 17]], { ymin: 60, ymax: 89, cap: 10, back: 'cloth' }],
        ['armUR', 'armUR', [[10.5, 33, 5.5, 56, 6.5]], { xmax: 13, ymin: 27, ymax: 60, pri: 0.62, cap: 5.5, back: 'mirror' }], ['armFR', 'armFR', [[5.5, 56, 6.8, 90, 6]], { ymin: 55, ymax: 93, pri: 0.62, cap: 4.6, back: 'mirror' }],
        ['thighR', 'thighR', [[18.5, 92, 16, 112, 9]], { ymin: 87, ymax: 115, cap: 7, back: 'mirror' }], ['thighL', 'thighL', [[36, 92, 39, 112, 9]], { ymin: 87, ymax: 115, cap: 7, back: 'mirror' }], ['shinR', 'shinR', [[16, 116, 13, 156, 9]], { ymin: 113, cap: 6.5, back: 'mirror' }], ['shinL', 'shinL', [[40, 116, 45, 156, 9]], { ymin: 113, cap: 6.5, back: 'mirror' }]],
      ghosts: [['thighR', 20, 78, 18, 96, 7.5], ['thighL', 35.5, 78, 37, 96, 7.5], ['torso', 27.5, 60, 27.5, 72, 11]], over: [page('armUL'), page('armFL'), page('rear')], rig: { bones: (T, P, k) => whole(T, P, k) },
      touch(m) { rear(m, ['head', 'torso', 'skirt', 'ghosts'], (X, Y, x, y) => (Y < 11 ? [fold(X, 21, 27), 2 + Y * 0.35] : Y < 24 && Math.abs(X - 28) < 8 - (Y > 19 ? 1.5 : 0) ? strands(x, y, 58, 46, 36) : Y < 61 ? (KIT.noise((X + Y * 0.6 + 2 * Math.sin(Y * 0.7)) / 4.6, (Y - X * 0.5) / 5.2, 11) + 0.14 * hash(x, y, 8) > 0.68 ? plain(X, Y, x, y, [44, 38, 30], 28) : KIT.noise((X - Y * 0.7) / 4.2, (Y + X * 0.6 + 2 * Math.sin(X * 0.8)) / 4.8, 12) + 0.14 * hash(x, y, 9) > 0.74 ? plain(X, Y, x, y, [92, 78, 56], 28) : plain(X, Y, x, y, [68, 60, 45], 28)) : Y < 67 ? [fold(X, 20, 30), Y] : [fold(X, 21, 27), fold(Y, 72, 86)]));   // the left arm: the right one's own pixels, turned about
        for (const [r, l] of [['armUR', 'armUL'], ['armFR', 'armFL']]) { const a = m.parts.findIndex((P) => P.name === r), S = pageOf(m, l), mid = 55 * m.K - 1; m.parts[S.p].cap = m.parts[a].cap; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x; if (m.owner[i] !== a) continue; const X = mid - x; if (X < 0 || X >= m.W0) continue; const j = y * m.W + X + S.off; m.owner[j] = S.p; m.al[j] = 1; m.data[j] = m.data[i]; m.thick[j] = m.thick[i]; } }
      },
      guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }),
      moves(F2) {
        const T = tools(F2), { RT, LT, Z, O, gait } = T, pose = F2.pose, REST = Object.assign({ headPitch: 0.06, lean: 0.02 }, legs(0.06, 0.06, -0.05, 0.05), RT(-20, 5, Z - 46), LT(20, 5, Z - 46));
        // alone with all of it: both fists at his breastbone, one foot out against the ring, hung back on it with his whole weight
        const HOLD = (o, s) => O({ lean: -0.36, fwd: -7, headPitch: 0.14, sway: s || 0, ...legs(0.56, 0.2, -0.02, 0.5) }, RT(-1, 25, Z + 4), LT(3, 25, Z - 7), o);
        const OPEN = O({ lean: -0.12, headPitch: -0.24, ...legs(0.4, 0.5, -0.2, 0.4) }, RT(-22, 22, Z + 12, [-0.8, -0.4, -0.2]), LT(24, 20, Z + 8, [0.8, -0.4, -0.2])), PALMS = (a) => O(REST, { headPitch: 0.5 + 0.02 * a, lean: 0.12, ...legs(0.1, 0.14, -0.04, 0.08) }, RT(-6, 26, Z - 19 + a, [-0.7, -0.3, -0.6]), LT(7, 26, Z - 21 - a, [0.7, -0.3, -0.6]));
        const COIL = (x, y, z, q) => O({ lean: 0.62, headPitch: 0.24, twC: -0.5, turn: 0.5, ...legs(0.46, 0.7, -0.2, 0.5) }, RT(x - 5, y, z), LT(x + 6, y + 3, z - 2), q);
        return {
          idle: pose(1, [[0, O(REST)], [1, O(REST)]]), stand: pose(4, [[0, O(REST)], [0.5, O(REST, { lean: 0.035, headYaw: 0.05 })], [1, O(REST)]], { loop: true, period: 4 }), walk: gait({ headPitch: 0.06, ...RT(-19, 7, Z - 45), ...LT(19, 7, Z - 45) }),
          haul: hauling(F2, T), hold: pose(6, [[0, HOLD({}, -0.8)], [0.5, HOLD({ lean: -0.41, fwd: -8, headPitch: 0.2 }, 0.8)], [1, HOLD({}, -0.8)]], { loop: true, period: 1.3 }),
          // "He had flaked the slack down behind him in long neat loops, so that no one should tread on it. He did everything as if somebody were going to mark it."
          flake: pose(10, [[0, COIL(-10, 22, 62)], [0.4, COIL(12, 26, 58, { twC: -0.2 })], [0.55, COIL(12, 26, 64, { twC: -0.2, lean: 0.56 })], [1, COIL(-10, 22, 62)]], { loop: true, period: 2.6 }),
          // One: he has not felt it yet. Two: "Tobiah's eyes had gone wide." Three: "He was straining after something. It was going past him faster than he could read it." Four: he lets go. Both hands stay on the rope for all of it
          pressed: pose(16, [[0, HOLD({})], [0.08, HOLD({ headPitch: -0.16, headYaw: 0.08, lean: -0.33 })], [0.3, HOLD({ headPitch: -0.2, headYaw: 0.12, lean: -0.32 })], [0.5, HOLD({ headPitch: -0.1, headYaw: -0.32, lean: -0.31 })], [0.72, HOLD({ headPitch: -0.04, headYaw: -0.4, lean: -0.3 }, 1)], [1, HOLD({ headPitch: 0.1, headYaw: -0.36, lean: -0.26, fwd: -5 }, 1.5)]], { secs: 4 }),
          letgo: pose(8, [[0, HOLD({ headYaw: -0.36, lean: -0.26, fwd: -5 }, 1.5)], [0.2, OPEN], [0.55, O(OPEN, { lean: 0.02, headPitch: -0.3, ...legs(0.2, 0.3, -0.3, 0.3) })], [1, O(REST, { headPitch: -0.1 })]], { secs: 0.9 }),
          hands: pose(6, [[0, PALMS(-1)], [0.5, PALMS(1)], [1, PALMS(-1)]], { loop: true, period: 4.4 }),
        };
      } });
    return F;
  })();

  // ---------------------------------------------------------------- 4. Vane: at the rope, with a pistol, with an old man by the shoulders, at the fire, and in the yard
  const VJ = { root: [31, 70], neck: [31, 24], shR: [12.5, 32], shL: [51.5, 32], elbowR: [7, 58], elbowL: [57, 58], handR: [6, 84], handL: [58, 84], hipR: [24, 74], hipL: [39, 74], kneeR: [21, 112], kneeL: [43, 112], ankleR: [17, 150], ankleL: [48, 150] };
  const VANE = (() => {
    const F = make({ key: 'vane235', sprite: 'f235_vane', paint: () => Engine.sprites.vane, w: 65, cx: 31, J: VJ, hair: 8, hipZ: 84, grip: [6, 84, 6, 110], num: TURNS, stride: 0.3, step: 0.9, deep: 0.8, depth: 14, hemAt: 126,
      parts: [['head', 'head', [[29, 6, 29, 16, 10]], { ymax: 23, cap: 9, back: 'hair' }], ['torso', 'torso', [[31, 26, 31, 58, 17]], { ymax: 66, cap: 11, back: 'edge' }], ['skirt', 'pelvis', [[31, 70, 31, 122, 26]], { ymin: 60, ymax: 129, cap: 12, back: 'edge' }],
        ['armUR', 'armUR', [[12.5, 32, 7, 58, 6.5]], { ymin: 27, ymax: 62, pri: 0.66, cap: 5.6, back: 'mirror' }], ['armFR', 'armFR', [[6.5, 58, 6, 88, 6.4]], { ymin: 56, ymax: 92, pri: 0.7, cap: 5.2, back: 'mirror' }], ['armUL', 'armUL', [[51.5, 32, 57, 58, 6.5]], { ymin: 27, ymax: 62, pri: 0.66, cap: 5.6, back: 'mirror' }], ['armFL', 'armFL', [[57.5, 58, 58, 88, 6.4]], { ymin: 56, ymax: 92, pri: 0.7, cap: 5.2, back: 'mirror' }],
        ['shinR', 'shinR', [[20, 124, 17, 156, 8]], { ymin: 125, cap: 6, back: 'mirror' }], ['shinL', 'shinL', [[44, 124, 50, 156, 8]], { ymin: 125, cap: 6, back: 'mirror' }]],
      ghosts: [['thighR', 24, 78, 21.5, 112, 7.5], ['thighL', 39, 78, 42, 112, 7.5], ['shinR', 21, 112, 19, 128, 7], ['shinL', 43, 112, 45, 128, 7]], over: [page('weapon'), page('t1'), page('t2'), page('rear')], rig: { bones: held },
      touch(m) { rear(m, ['head', 'torso', 'skirt', 'ghosts'], (X, Y, x, y) => (Y < 25 || (Y < 31 && Math.abs(X - 29) < 9 - (Y - 25)) ? strands(x, y, 54, 40, 30) : plain(X, Y, x, y, Y > 125.5 ? [96, 78, 52] : [35, 43, 60], 31)));    // the fire-rake, seven feet of iron; and Second Opinion
        pageOf(m, 'weapon'); const K = m.K; let P = paper(m, VJ, 't1', 2); for (let y = -30 * K; y < 74 * K; y++) for (let d = -1 * K; d < K; d++) P(d + 0.5, y, iron(0.32 + 0.14 * hash(d, y >> 2, 3) - 0.1 * Math.abs(d + 0.5)), 1 * K); for (let y = 71 * K; y < 75 * K; y++) for (let d = -9 * K; d < 9 * K; d++) P(d + 0.5, y, iron(0.24 + 0.16 * hash(d >> 1, y, 4)), 1.4 * K);
        P = paper(m, VJ, 't2', 2.4); for (let y = -3 * K; y < 20 * K; y++) for (let d = -2.4 * K; d < 2.4 * K; d++) { const X = (d + 0.5) / K, Y = y / K, u = Math.abs(X) / (Y > 17 ? 2.3 : Y > 5 ? 1.5 : 1.9); if (u > 1) continue; P(d + 0.5, y, Y < 6 ? wood(0.2 + 0.5 * (1 - u) + 0.1 * hash(d, y >> 1, 4)) : Y < 7.4 || Y > 18.4 ? rgb(150 - 40 * u, 118 - 34 * u, 62 - 20 * u) : iron(0.22 + 0.42 * (1 - u)), (Y > 17 ? 2.2 : 1.5) * K * Math.sqrt(Math.max(0.05, 1 - u * u))); }
      },
      guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }),
      moves(F2) {
        const T = tools(F2), { RT, LT, Z, O, gait } = T, pose = F2.pose, REST = Object.assign({ headPitch: 0.04, lean: 0.02, sway: 1 }, legs(0.1, 0.12, -0.05, 0.03), RT(-22, 5, Z - 50), LT(22, 5, Z - 50));
        const RAKE = (y, z, q) => { const M = [-10, 24 + y * 0.5, Z - 34 + z], tip = [2, 78 + y, 8], d = [tip[0] - M[0], tip[1] - M[1], tip[2] - M[2]]; return O({ tool: 1, lean: 0.46, headPitch: 0.12, ...legs(0.5, 0.5, -0.34, 0.2) }, F2.TWO(M, d, Math.hypot(...d) - 74, 26), q); };
        const AIM = O({ tool: 2, twC: -0.55, turn: 0.3, lean: 0.02, headYaw: 0.3, headPitch: 0.06, ...legs(0.3, 0.12, -0.28, 0.1) }, RT(-9, 60, Z + 3, [-0.7, -0.3, -0.6], [0.02, 1, 0.02]), LT(20, 0, Z - 47)), KICK = O(AIM, { lean: -0.09 }, RT(-10, 52, Z + 17, [-0.7, -0.3, -0.6], [0.02, 0.86, 0.5]));
        const CRY = (a, q) => O({ lean: 0.16 + 0.06 * a, headPitch: -0.2, twC: 0.1 * a, ...legs(0.34, 0.24, -0.24, 0.1) }, RT(-27 - 3 * a, 26 + 6 * a, Z - 6 + 14 * a, [-0.8, -0.4, -0.3]), LT(28 - 3 * a, 28 - 5 * a, Z + 2 - 12 * a, [0.8, -0.4, -0.3]), q);
        const LEAD = { headPitch: 0.16, lean: 0.12, ...RT(-11, 47, Z - 6, [-0.8, -0.2, -0.5]), ...LT(12, 47, Z - 6, [0.8, -0.2, -0.5]) }, PICK = (z, y, q) => O({ lean: 0.24, headPitch: 0.36, twC: 0.12, ...legs(0.2, 0.2, -0.12, 0.08) }, RT(-6, y, z), LT(21, 5, Z - 48), q);
        return {
          idle: pose(1, [[0, O(REST)], [1, O(REST)]]), stand: pose(4, [[0, O(REST)], [0.5, O(REST, { sway: 0, headYaw: 0.08, lean: 0.03 })], [1, O(REST)]], { loop: true, period: 4.6 }), walk: gait({ headPitch: 0.05, ...RT(-22, 8, Z - 48), ...LT(22, 8, Z - 48) }),
          haul: hauling(F2, T),
          // "Vane went along the wall lifting things and putting them down again in a manner that suggested that if anybody came in he would be delighted"
          poke: pose(10, [[0, PICK(Z - 40, 34)], [0.2, PICK(Z - 40, 34)], [0.4, PICK(Z - 12, 28, { lean: 0.06, headPitch: 0.3, headYaw: 0.1 })], [0.6, PICK(Z - 12, 28, { lean: 0.06, headPitch: 0.28, headYaw: -0.14 })], [0.8, PICK(Z - 40, 34)], [1, PICK(Z - 40, 34)]], { loop: true, period: 3.6 }),
          shoot: pose(12, [[0, O(REST, { tool: 2 }, RT(-18, 14, Z - 38, null, [0.1, 0.5, -0.8]))], [0.26, AIM], [0.36, AIM], [0.42, KICK], [0.6, AIM], [0.84, AIM], [1, O(REST, { tool: 2 }, RT(-18, 14, Z - 38, null, [0.1, 0.5, -0.8]))]], { secs: 1.5 }),
          lead: gait(LEAD), rake: pose(10, [[0, RAKE(16, 4)], [0.5, RAKE(-26, -2, { lean: 0.2, fwd: -5, headPitch: 0.3 })], [0.62, RAKE(-22, 8, { lean: 0.24, fwd: -4 })], [1, RAKE(16, 4)]], { loop: true, period: 1.7 }),
          shout: pose(8, [[0, CRY(-1)], [0.25, CRY(1)], [0.5, CRY(-0.6, { headYaw: 0.3 })], [0.75, CRY(0.9, { headYaw: -0.2 })], [1, CRY(-1)]], { loop: true, period: 2.4 }),
          mute: pose(6, [[0, CRY(0)], [1, O(REST, { headPitch: 0.02 })]], { secs: 2.2 }),
        };
      } });
    return F;
  })();
  // ---------------------------------------------------------------- 5. Mags, with her left arm in its sling, and the hand-axe
  // Her good hand is painted at the strap of her coil. The axe goes through that fist; and for the block that arm goes up, axe and all.
  const MJ = { root: [34, 70], neck: [34, 24], shR: [13, 34], shL: [55, 34], elbowR: [9, 60], elbowL: [59, 60], handR: [23, 44], handL: [40, 58], hipR: [28, 76], hipL: [41, 76], kneeR: [24, 114], kneeL: [46, 114], ankleR: [21, 150], ankleL: [55, 150] };
  const MAGS = (() => {
    const F = make({ key: 'mags235', sprite: 'f235_mags', paint: () => Engine.sprites.mags, w: 70, cx: 34, J: MJ, hair: 8, hipZ: 84, grip: [23, 44, 23, 70], num: TURNS, stride: 0.27, step: 0.85, deep: 0.86, depth: 16, hemAt: 128,
      parts: [['head', 'head', [[33, 8, 33, 16, 10]], { ymax: 23, cap: 10, back: 'hair' }], ['torso', 'torso', [[34, 28, 34, 60, 21]], { ymax: 68, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[34, 72, 34, 126, 28]], { ymin: 67, ymax: 136, cap: 14, back: 'edge' }],
        ['armUR', 'armUR', [[10, 36, 6, 60, 6]], { ymin: 29, ymax: 68, pri: 0.55, cap: 6, back: 'mirror' }], ['armFR', 'armFR', [[15, 53, 24, 43, 4.6]], { ymin: 37, ymax: 58, pri: 0.5, cap: 4.6, back: 'mirror' }],
        ['shinR', 'shinR', [[23, 132, 20, 156, 8]], { ymin: 129, cap: 6, back: 'mirror' }], ['shinL', 'shinL', [[50, 132, 56, 156, 8]], { ymin: 129, cap: 6, back: 'mirror' }]],
      ghosts: [['thighR', 28, 80, 24.5, 114, 8], ['thighL', 41, 80, 45, 114, 8], ['shinR', 24, 114, 22, 132, 7.5], ['shinL', 46, 114, 51, 132, 7.5]], over: [page('weapon'), page('t1'), page('rear')], rig: { bones: held },
      touch(m) {
        const K = m.K; rear(m, ['head', 'torso', 'skirt', 'ghosts'], (X, Y, x, y) => (Y < 20 && Math.abs(X - 33) < 11 - Math.max(0, Y - 14) * 0.8 ? strands(x, y, 128, 118, 104) : plain(X, Y, x, y, Y > 132 ? [96, 78, 50] : [36, 39, 52], 34)));
        // the strap of the coil behind where her fist was, from above it
        const t = m.parts.findIndex((P) => P.name === 'torso'); for (let y = 38 * K; y < 58 * K; y++) for (let x = 13 * K; x < 27 * K; x++) { const i = y * m.W + x; if (m.owner[i] >= 0) continue; const j = (30 * K + ((y - 30 * K) % (7 * K))) * m.W + clamp(x, 17 * K, 23 * K); if (!m.al[j]) continue; m.owner[i] = t; m.al[i] = 1; m.data[i] = m.data[j]; m.thick[i] = 11 * K; }
        pageOf(m, 'weapon'); const P = paper(m, MJ, 't1', 3); for (let y = -5 * K; y < 27 * K; y++) for (let d = -1.4 * K; d < 1.4 * K; d++) { const u = Math.abs(d + 0.5) / (1.4 * K); P(d + 0.5, y, wood(0.3 + 0.35 * (1 - u) + 0.14 * hash(d, y >> 2, 5)), 1.3 * K * Math.sqrt(1 - u * u)); }
        for (let y = 19 * K; y < 31 * K; y++) for (let d = -3 * K; d < 11 * K; d++) { const X = (d + 0.5) / K, Y = (y + 0.5) / K - 19, top = X < 2 ? 2.2 : 2.2 - (X - 2) * 0.28, bot = X < 2 ? 6.6 : 6.6 + (X - 2) * 0.62; if (Y < top || Y > bot) continue; const edge = X > 9; P(d + 0.5, y, iron((edge ? 0.86 : 0.34) + 0.12 * hash(d >> 1, y >> 1, 6) - (Y < top + 0.7 || Y > bot - 0.7 ? 0.1 : 0)), (edge ? 0.6 : 2.4 - X * 0.15) * K); }
      },
      guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }),
      moves(F2) {
        const T = tools(F2), { RT, Z, O, gait } = T, pose = F2.pose, STILL = { ...legs(0.08, 0.06, -0.08, 0.05), headPitch: 0.04 }, AT = F2.R0[2], AXE = (o) => O(STILL, { tool: 1 }, RT(F2.R0[0], 13, AT, F2.PR, [-0.42, 0.3, 0.86], 0), o);
        const UP = O({ tool: 1, lean: -0.08, headPitch: -0.42, twC: 0.3, ...legs(0.3, 0.3, -0.16, 0.14) }, RT(-16, 14, Z + 30, [-0.9, 0, 0.3], [-0.1, -0.5, 0.86])), CUT = O({ tool: 1, lean: 0.12, headPitch: -0.3, twC: -0.24, ...legs(0.3, 0.3, -0.16, 0.14) }, RT(-2, 37, Z + 22, [-0.8, -0.3, 0.1], [0.12, 0.92, 0.38]));
        return {
          idle: pose(1, [[0, O(STILL, RT(F2.R0[0], 8, AT, F2.PR))], [1, O(STILL, RT(F2.R0[0], 8, AT, F2.PR))]]), stand: pose(1, [[0, O(STILL, RT(F2.R0[0], 8, AT, F2.PR))], [1, O(STILL, RT(F2.R0[0], 8, AT, F2.PR))]]), walk: gait({ headPitch: 0.05, ...RT(F2.R0[0], 8, AT, F2.PR) }),
          // "Mags stood in the freight doorway with a broken collarbone and a hand-axe and looked enormous."
          door: pose(6, [[0, AXE({ sway: -1 })], [0.5, AXE({ sway: 1, headYaw: 0.16, lean: 0.02 })], [1, AXE({ sway: -1 })]], { loop: true, period: 5 }), doorWalk: gait({ headPitch: 0.05, tool: 1, ...RT(F2.R0[0], 13, AT, F2.PR, [-0.42, 0.3, 0.86], 0) }),
          // "Mags went up the wall-ladder one-handed, with the axe in her belt"
          ladder: pose(8, [[0, O({ headPitch: -0.36, lean: 0.08, ...legs(0.9, 1.3, 0.05, 0.1) }, RT(-12, 25, Z + 30))], [0.5, O({ headPitch: -0.36, lean: 0.1, ...legs(0.05, 0.1, 0.9, 1.3) }, RT(-12, 27, Z + 8))], [1, O({ headPitch: -0.36, lean: 0.08, ...legs(0.9, 1.3, 0.05, 0.1) }, RT(-12, 25, Z + 30))]], { loop: true, period: 1.8 }),
          axe: pose(10, [[0, UP], [0.3, UP], [0.45, CUT], [0.62, CUT], [1, UP]], { secs: 1.3 }),
          cart: pose(4, [[0, O(STILL, { lean: 0.12, headPitch: 0.16 }, RT(-13, 30, Z - 28))], [0.5, O(STILL, { lean: 0.14, headPitch: 0.18 }, RT(-13, 30, Z - 29))], [1, O(STILL, { lean: 0.12, headPitch: 0.16 }, RT(-13, 30, Z - 28))]], { loop: true, period: 4 }),
        };
      } });
    return F;
  })();

  // ---------------------------------------------------------------- 6 and 7: Quist with his back against the door, and Sable coming in backward. Both in robes, their hands painted over them: the arms stay
  function robed(key, name, w, cx, J, o) {
    return make({ key, sprite: 'f235_' + name, paint: o.paint, w, cx, J, hair: o.hair || 7, hipZ: 82, grip: [...J.handR, J.handR[0], J.handR[1] + 20], num: TURNS, stride: 0.2, step: 0.8, deep: 0.82, depth: 15, hemAt: 146,
      parts: [['head', 'head', [[o.hx || cx, 8, o.hx || cx, 15, 9.5]], { ymax: o.chin, cap: 9.5, back: 'hair' }], ['torso', 'torso', [[cx, 28, cx, 62, 26]], { ymax: 78, cap: 13, back: 'edge' }], ['skirt', 'pelvis', [[cx, 76, cx, 146, 24]], { ymin: 66, ymax: 148, cap: 15, back: 'edge' }],
        ['shinR', 'shinR', [[J.ankleR[0], 148, J.ankleR[0], 158, 8]], { ymin: 148, cap: 5, back: 'mirror' }], ['shinL', 'shinL', [[J.ankleL[0], 148, J.ankleL[0], 158, 8]], { ymin: 148, cap: 5, back: 'mirror' }]],
      ghosts: [['pelvis', cx, 70, cx, 86, 13], ['torso', cx, 64, cx, 80, 13], ['thighR', ...J.hipR, ...J.kneeR, 8], ['thighL', ...J.hipL, ...J.kneeL, 8], ['shinR', ...J.kneeR, J.ankleR[0], 146, 7], ['shinL', ...J.kneeL, J.ankleL[0], 146, 7]], over: [page('rear')], touch: (m) => { rear(m, ['head', 'torso', 'skirt', 'ghosts'], o.rear); const R = m.parts.find((P) => P.name === 'skirt').o.rear; m.parts.forEach((P, n) => { if (/^ghost-(torso|pelvis)/.test(P.name)) for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === n) m.data[i] = m.data[i - P.off + R] || m.data[i]; }); }, rig: { armsFixed: true },
      guard: (F2) => ({ wpn: F2.HOLD(F2.R0, F2.D0, 0, F2.PR), armL: F2.LEFT(F2.L0, F2.PL) }), walk: () => ({}), moves: o.moves });
  }
  const QUIST = robed('quist235', 'quist', 51, 25, { root: [25, 74], neck: [25, 26], shR: [9, 34], shL: [41, 34], elbowR: [5, 58], elbowL: [45, 60], handR: [25, 50], handL: [29, 65], hipR: [19, 80], hipL: [31, 80], kneeR: [18, 114], kneeL: [32, 114], ankleR: [15, 152], ankleL: [34, 152] },
    { paint: () => Engine.sprites.quist, hx: 24, chin: 23, rear: (X, Y, x, y) => (Y < 22 ? (Y < 8 - 0.12 * (X - 24) ** 2 ? [fold(X, 21, 27), 5] : strands(x, y, 122, 116, 108)) : Y < 30 ? [fold(X, 13, 18), 32] : Y < 68 ? [fold(X, 12, 19), Math.min(Y, 42)] : [fold(X, 13, 21), Y]), moves: (F) => { const S = F.S, ST = legs(0.05, 0.05, -0.04, 0.04), BK = (o) => S(Object.assign({ lean: -0.12, fwd: -3, headPitch: 0.12, ...legs(0.24, 0.12, 0.02, 0.1) }, o));
      return { idle: F.pose(1, [[0, S(ST)], [1, S(ST)]]), stand: F.pose(1, [[0, S({ headPitch: 0.06, ...ST })], [1, S({ headPitch: 0.06, ...ST })]]), walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, { base: 'walk', bph: k, quiet: 1, headPitch: 0.1 }]) },
        // "He was holding it wide with his back, so that it should not swing on them"; then "he saw his floor ... and looked up at the block, and down at the wall where they had laid the boy in grey, and round at the ward, sweeping"
        door: F.pose(4, [[0, BK({ headYaw: 0.25 })], [0.5, BK({ headYaw: 0.3, headPitch: 0.16 })], [1, BK({ headYaw: 0.25 })]], { loop: true, period: 4 }), step: F.pose(12, [[0, BK({ headYaw: 0.25 })], [0.2, BK({ headPitch: 0.3, headYaw: 0.3 })], [0.4, BK({ headPitch: -0.34 })], [0.58, BK({ headPitch: 0.3, headYaw: -0.5 })], [0.8, BK({ headPitch: 0.1, headYaw: 0.5 })], [1, BK({ headPitch: 0.22, headYaw: 0.1 })]], { secs: 6 }) }; } });
  const SABLE = robed('sable235', 'sable', 78, 31, { root: [31, 74], neck: [32, 24], shR: [14, 32], shL: [48, 32], elbowR: [8, 58], elbowL: [54, 56], handR: [11, 82], handL: [62, 56], hipR: [25, 80], hipL: [38, 80], kneeR: [24, 114], kneeL: [38, 114], ankleR: [23, 152], ankleL: [36, 152] },
    { paint: once('sable', (sp) => recolour(sp, (c, x, y) => (x > 54 && y < 50 ? 0 : null))), hx: 32, chin: 22, rear: (X, Y, x, y) => (Y < 20 ? strands(x, y, 30, 30, 34) : Y < 32 ? [fold(X, 20, 28), Math.max(Y, 23)] : Y < 58 ? [fold(X, 10, 17), Math.max(Y, 36)] : Y < 66 ? [fold(X, 24, 36), 55] : [fold(X, 12, 20), Math.max(Y, 88)]), moves: (F) => { const S = F.S, ST = legs(0.05, 0.05, -0.04, 0.04), D = (a, o) => S(Object.assign({ lean: 0.84 + 0.05 * a, headPitch: 0.1, twC: 0.1 * a, fwd: -6, sway: 2 * a, ...(a > 0 ? legs(0.5, 0.6, -0.24, 0.3) : legs(-0.1, 0.4, 0.4, 0.5)) }, o));
      return { idle: F.pose(1, [[0, S(ST)], [1, S(ST)]]), stand: F.pose(1, [[0, S({ headPitch: 0.06, ...ST })], [1, S({ headPitch: 0.06, ...ST })]]), walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, { base: 'walk', bph: k, quiet: 1, headPitch: 0.1 }]) },
        // "Sable, bent double, with her good arm locked round a woman's chest"
        backing: F.pose(8, [[0, D(1)], [0.5, D(-1)], [1, D(1)]], { loop: true, period: 1.1 }) }; } });
  // ---------------------------------------------------------------- 8 and 9: the two proctors
  // The lame one in the doorway, and the other, behind Tobiah. The Proctor's own cut and measures (js/moves214.js), with moves for this room.
  // Everything that he is seen doing off his feet is the whole of him turned over (whole, above). "His mask had come off ... he was about nineteen, and he had cut himself shaving":
  // nobody has painted that face, so taken up by the rope he is a shape with the fire behind him (DARK).
  const PROCTOR = (() => {
    const M4 = typeof MOVES214 !== 'undefined' ? MOVES214 : null; if (!M4) return null; const ID = 'proctor235', LR = M4.LEN_R, LL = M4.LEN_L;
    const rig = Object.assign({}, M4.RIG, { pose: ID, touch(m) { M4.RIG.touch(m); const n = m.parts.findIndex((P) => P.name === 'skirt'); for (let x = 0; x < m.W0; x++) for (let y = m.H - 1, k = 0; y > 0 && k < 5; y--) { const i = y * m.W + x; if (m.owner[i] === n) { const v = 40 + 34 * hash(x >> 2, 3, 7) + 12 * hash(x, k, 8); m.data[i] = rgb(v, v, v * 1.03); k++; } } }, bones(T, P, k) { if (P.gone >= 0.5) delete T.weapon; if (P.leg >= 0.5) { delete T.thighL; delete T.shinL; } if (P.press >= 0.5 && P.lost >= 0.5) delete T.press; if (P.seat) T.pelvis = Object.assign({}, T.pelvis, { R: k.mm(k.rx(P.seat), T.pelvis.R) }); whole(T, P, k); } });
    const R = (M, d, slide, pole) => ({ wpn: { M, d: N3(d || [-0.107, 0, 0.994]), both: 0, grip: 0, slide: slide || 0, lenR: LR, pole: N3(pole || [-0.8, -0.3, -0.4]) } }), L = (to, pole) => ({ armL: { to, pole: N3(pole || [0.8, -0.3, -0.4]), len: LL } }), TINES = (x, y, z) => ({ press: 1, pdx: x, pdy: y, pdz: z });
    const S = (...o) => Object.assign({ base: 'stand' }, ...o), SH = 119, UPR = R([-18, 11, 98], [-0.1, -0.05, 0.99], 0), NONE = Object.assign({ gone: 1 }, R([-19, 4, 95])), ST = legs(0.08, 0.08, -0.08, 0.06), pose = (n, keys, x) => Object.assign({ n, keys }, x || {});
    // "He did not come in. He put his arm round the door-frame and struck his press on the iron of the hinge." The jamb is at his left
    const ROUND = S(ST, UPR, L([23, 20, 108]), TINES(0.2, 0.3, 0.93), { twC: -0.3, sway: 5, lean: 0.1, headPitch: 0.12, headYaw: 0.1 }), DRAWN = S(ST, UPR, L([14, 21, 113]), TINES(-0.2, 0.3, 0.93), { twC: 0.05, sway: 4, lean: 0.06, headPitch: 0.1 }), HIT = S(ST, UPR, L([31, 15, 104]), TINES(0.8, 0.2, 0.56), { twC: -0.45, sway: 7, lean: 0.12, headPitch: 0.16, headYaw: 0.1 });
    // "The proctor sat down in the doorway. He laid his hand over the middle of his oilcloth, and looked at the hand, and then he leaned his head against the frame. The press was still ringing in his other fist."
    const SEATL = { legL: { a: 1.5, k: 0.1, f: 0 }, legR: { a: 1.42, k: 0.02, f: 0 } }, MID = R([-1, 19, 89], null, 0, [-0.9, -0.1, -0.3]), LOW = Object.assign({}, L([21, 14, 93]), TINES(0.3, 0.75, 0.6)), SIT = (o) => S(SEATL, MID, LOW, { gone: 1, seat: 1.42, sink: -7, lean: -0.1, headPitch: 0.3 }, o);
    const SHOT = S(ST, MID, L([23, 12, 98]), TINES(0.3, 0.5, 0.8), { gone: 1, lean: 0.2, headPitch: 0.4, seat: 0.6, fwd: -8, ...legs(0.95, 0.85, 0.8, 0.8) });
    // "standing behind the boy, close, as a tailor stands, with one hand on his shoulder, and the two brass tines of a hand-press resting on the side of his neck"
    const TAIL = (a) => S({ gone: 1, lean: 0.06 + 0.006 * a, fwd: 3, headPitch: 0.26, headYaw: 0.06, twC: -0.12, ...legs(0.16, 0.12, -0.12, 0.06) }, R([-13, 25, 111], null, 0, [-0.9, -0.1, -0.4]), L([10, 25, 117], [0.9, -0.1, -0.3]), TINES(-0.45, 0.72, 0.5));
    const NEAR = S({ gone: 1, lean: 0.03, headPitch: 0.16, ...ST }, R([-15, 14, 96]), L([20, 14, 97]), TINES(0, 0.5, 0.86));
    // "He went across the tiles on his back, and then he went up, feet first": one leg drawn out straight before him, the other bent under, the arms left behind over his head
    const DR = (a) => S({ gone: 1, lost: 1, press: 1, pit: Math.PI / 2 - 0.08, ph: 15, yaw: 0.07 * a, headPitch: -0.12, headYaw: 0.3 * a, twC: 0.12 * a, legL: { a: 0.02, k: 0, f: 0 }, legR: { a: 0.55 + 0.12 * a, k: 1.0 + 0.2 * a, f: 0 } }, R([-21 - 3 * a, 7, SH + 23], null, 0, [-0.9, 0.3, 0.2]), L([22 - 3 * a, 6, SH + 24], [0.9, 0.3, 0.2]));
    // "He hung by the one hip with his arms down past his head": the leg is in the block, and is not drawn
    const HANG = (a) => S({ gone: 1, lost: 1, press: 1, leg: 1, pit: Math.PI - 0.14 + 0.02 * a, rol: 0.2 + 0.03 * a, ph: 104, yaw: 0.16 * a, headPitch: -0.1, headYaw: 0.12, twC: 0.08 * a, legL: { a: 0, k: 0, f: 0 }, legR: { a: 0.62, k: 0.95, f: 0 } }, R([-27 - a, 8, SH + 22], null, 0, [-0.9, 0.3, 0.2]), L([26 - a, 8, SH + 23], [0.9, 0.3, 0.2]));
    const LAID = S({ gone: 1, lost: 1, press: 1, pit: Math.PI / 2, ph: 14, headPitch: 0.05, headYaw: 0.25, legL: { a: 0.02, k: 0.02, f: 0 }, legR: { a: 0.06, k: 0.1, f: 0 } }, R([-19, 9, 96]), L([18, 9, 96]));
    const MOVES = {
      idle: M4.MOVES.idle, stand: M4.MOVES.idle, walk: M4.MOVES.walk,
      frame: pose(1, [[0, ROUND], [1, ROUND]]), strike: pose(9, [[0, ROUND], [0.3, DRAWN], [0.5, HIT], [0.62, S(HIT, { twC: -0.42 })], [1, ROUND]], { secs: 0.9 }),
      shot: pose(12, [[0, ROUND], [0.12, S(SHOT, { lean: -0.14, headPitch: 0, seat: 0, fwd: 0, ...legs(0.2, 0.2, -0.1, 0.2) })], [0.4, SHOT], [0.62, SIT({ lean: 0.1, fwd: -10 })], [0.8, SIT({})], [1, SIT({ headPitch: 0.44 })]], { secs: 1.7 }),
      sat: pose(8, [[0, SIT({ headPitch: 0.44 })], [0.35, S(SIT({ headPitch: 0.42 }), R([-3, 23, 98], null, 0, [-0.9, -0.2, -0.3]))], [0.7, S(SIT({ headPitch: 0.4 }), R([-3, 23, 98], null, 0, [-0.9, -0.2, -0.3]))], [1, SIT({ headPitch: 0.3 })]], { secs: 3 }),
      dead: pose(6, [[0, SIT({ headPitch: 0.3 })], [0.5, SIT({ sway: 5, twC: -0.12, headPitch: 0.2, headYaw: 0.5 })], [1, SIT({ sway: 7, twC: -0.16, headPitch: 0.34, headYaw: 0.6 })]], { secs: 1.6 }),
      behind: pose(6, [[0, NEAR], [1, TAIL(0)]], { secs: 0.7 }), press: pose(4, [[0, TAIL(-1)], [0.5, TAIL(1)], [1, TAIL(-1)]], { loop: true, period: 2.6 }),
      dragged: pose(6, [[0, DR(-1)], [0.5, DR(1)], [1, DR(-1)]], { loop: true, period: 0.8 }), hung: pose(8, [[0, HANG(-1)], [0.5, HANG(1)], [1, HANG(-1)]], { loop: true, period: 4.8 }), laid: pose(1, [[0, LAID], [1, LAID]]),
    };
    const fig = E.register({ key: ID, sprite: 'f235_proctor', id: ID, MOVES, REST: null, NUM: ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn', 'sink', 'press', 'pdx', 'pdy', 'pdz', 'rest', 'gone', 'leg', 'lost', 'pit', 'rol', 'ph', 'yaw', 'seat'], dropModel: true, choose: () => null,
      poseFn: (q) => { const f = M4.poseFn(q); return (...a) => { const P = f(...a); for (const k of ['gone', 'leg', 'lost', 'seat', 'pit', 'rol', 'ph', 'yaw', 'press', 'pdx', 'pdy', 'pdz']) if (q[k] != null) P[k] = q[k]; return P; }; } });
    fig.after = (s, m) => (/^(dragged|hung)$/.test(m) ? dark(s, m === 'hung' ? 0.7 : 0.75) : s);
    try { if (PIXELFOLK.BODIES) PIXELFOLK.BODIES[ID] = PIXELFOLK.BODIES.proctor214; PAINTFOLK.alias(ID, 'f235_proctor', rig, () => fig.on !== false, () => M4.asPainted() || Engine.sprites.proctor || null); } catch (e) { /* no rig */ }
    return { fig, MOVES, id: ID };
  })();
  function dark(s, k) { const d = s.data; for (let i = 0; i < d.length; i++) { const c = d[i]; if (c >>> 24) d[i] = ((c >>> 24) << 24 | (c >>> 16 & 255) * k << 16 | (c >>> 8 & 255) * k << 8 | (c & 255) * k) >>> 0; } return s; }

  // ---------------------------------------------------------------- 10. Kaelen, added to his own moves (js/figs229a.js): the act is given him through js/people229.js or here, as he is asked for
  const KAELEN = (() => {
    const K = typeof FIGS229A !== 'undefined' && FIGS229A; if (!K) return null;
    for (const F of [K.bare, K.felt]) {
      const { HOLD, LEFT, S } = F, REST = F.MOVES.idle.keys[0][1], Z = F.B.hipZ + F.B.torso - 3, O = (...o) => S(Object.assign({}, ...o)), RT = (x, y, z, pole) => ({ wpn: HOLD([x, y, z], F.D0, 0, N3(pole || [-0.6, -0.5, -0.6])) }), LT = (x, y, z, pole) => ({ armL: LEFT([x, y, z], pole || [0.7, -0.45, -0.55]) }), pose = F.pose;
      // "Kaelen's arm shut from the fingertips to the collarbone ... Kaelen had one arm, and he used that": it hangs from the shoulder like a bar, and nothing moves it
      const DEAD = Object.assign({ carry: 0, fist: 0, hx: 0, hy: 0, hz: 0 }, LT(23, 3, Z - 52, [0.8, -0.6, 0])), LEAN = { lean: 0.09, sway: 2, headPitch: 0.14, twC: 0.08 };
      const UPDOWN = (z, q, l) => O(REST, { fistR: 1, headPitch: -0.12, ...legs(0.42, 0.32, -0.3, 0.2) }, RT(-3, 25, z), l || {}, q);
      const HAUL = (l) => pose(10, [[0, UPDOWN(Z + 26, { lean: 0, fwd: 2, twC: -0.14 }, l)], [0.5, UPDOWN(Z - 22, { lean: -0.22, fwd: -4, headPitch: 0.04, twC: 0.12, ...legs(0.5, 0.6, -0.18, 0.4) }, l)], [0.62, UPDOWN(Z - 22, { lean: -0.2, fwd: -4, headPitch: 0.04, twC: 0.12, ...legs(0.5, 0.6, -0.18, 0.4) }, l)], [1, UPDOWN(Z + 26, { lean: 0, fwd: 2, twC: -0.14 }, l)]], { loop: true, period: 1.9 });
      const GAIT = (o) => ({ n: 8, loop: true, period: 1.1, keys: [0, 1].map((k) => [k, Object.assign({}, REST, o, { base: 'walk', bph: k, quiet: 1, legL: undefined, legR: undefined })]) });
      // at the bolt-box, on his knees, with the spanner in the right hand
      const KN = F.MOVES.kneel.keys[0][1], BOLT = (a) => O(KN, { fistR: 1, lean: 0.9, headPitch: 0.08, twC: -0.1 + 0.12 * a }, RT(-10 - 9 * a, 48 - 5 * a, 60 + 4 * Math.abs(a), [-0.8, -0.4, 0.2]));
      // he "put his palm down flat to push himself off, and took it away again"
      const ONE = legs(1.42, 1.5, -0.04, 1.5, 0, 0.9), PALM = (z, q) => O(REST, DEAD, { lean: 0.62, headPitch: 0.24, gx: 0, gy: 0.35, gz: -0.94, coatF: 0.1, coatB: 0.05, ...ONE }, RT(-18, 40, z, [-0.7, -0.5, 0.2]), q);
      // the small one, one arm round her middle: he stoops for her, and has her up against his right side
      const STOOP = O(REST, DEAD, { lean: 0.86, fwd: -6, headPitch: 0.2, twC: -0.28, coatB: 0.1, ...legs(0.7, 1.2, 0.3, 1.1) }, RT(-9, 42, 66, [-0.9, 0.2, 0.2])), UPWITH = O(REST, DEAD, { lean: 0.02, sway: 3, headPitch: 0.3, headYaw: 0.3, twC: -0.14, ...legs(0.16, 0.14, -0.14, 0.08) }, RT(-5, 33, Z - 30, [-0.9, 0.2, -0.3]));
      const UNDER = (a) => O(REST, DEAD, { lean: -0.04, headPitch: -0.5, sway: a, ...legs(0.28, 0.16, -0.22, 0.12) }, RT(-10 + a, 22, Z + 38 + a, [-0.8, 0, 0.5]), { gx: 0.1, gy: 0.3, gz: 0.94 });
      const LEAD = Object.assign({}, DEAD, LEAN, RT(-6, 46, Z - 8, [-0.8, -0.3, -0.5]), { gx: 0.3, gy: 0.9, gz: -0.2 });
      const LOAD = Object.assign({}, DEAD, { lean: 0.1, sway: 3.5, headPitch: 0.16, headYaw: 0.22, twC: 0.06, fistR: 1 }, RT(-11, 24, Z - 16, [-0.9, 0.1, -0.4]));
      Object.assign(F.MOVES, { bolts: pose(8, [[0, BOLT(-1)], [0.42, BOLT(1)], [0.58, BOLT(1)], [1, BOLT(-1)]], { loop: true, period: 1.5 }), haul: HAUL(null), haulOne: HAUL(DEAD),
        push: pose(12, [[0, PALM(56)], [0.24, PALM(46)], [0.4, PALM(45)], [0.52, PALM(66, { lean: 0.5, headPitch: 0.34 })], [0.72, PALM(70, { lean: 0.42, headPitch: 0.4, gz: 0.3, gy: 0.9 })], [1, O(REST, DEAD, LEAN)]], { secs: 2.4 }),
        lead: GAIT(LEAD), leadStand: pose(1, [[0, O(REST, LEAD)], [1, O(REST, LEAD)]]), lift: pose(10, [[0, O(REST, DEAD, LEAN)], [0.35, STOOP], [0.5, STOOP], [0.85, UPWITH], [1, UPWITH]], { secs: 1.8 }), hold: pose(1, [[0, UPWITH], [1, UPWITH]]), under: pose(4, [[0, UNDER(-1)], [0.5, UNDER(1)], [1, UNDER(-1)]], { loop: true, period: 3 }),
        dead: pose(1, [[0, O(REST, DEAD, LEAN)], [1, O(REST, DEAD, LEAN)]]), deadWalk: GAIT(Object.assign({}, DEAD, LEAN, RT(-23, 9, Z - 46))), carryStand: pose(1, [[0, O(REST, LOAD)], [1, O(REST, LOAD)]]), carry: GAIT(LOAD), downDead: pose(6, [[0, O(REST, DEAD, LEAN)], [1, PALM(60, { lean: 0.36, headPitch: 0.4 })]], { secs: 0.6 }) });
    }
    return K;
  })();
  // the woman over his right shoulder: her legs hang down before him and the rest of her down his back, so she is painted in two and he is laid between
  // (seen from the front her legs are the nearest; from behind, her back; from his left both are beyond him, from his right both are this side of him)
  if (KAELEN) for (const F of [KAELEN.bare, KAELEN.felt]) { const fig = F.fig, after = fig.after; fig.after = (s, m, i, o) => { const mv = F.MOVES[m]; return after(/^carry(Stand)?$/.test(m) && !(mv && mv.of229) ? laden(s, i, o) : s, m, i, o); }; }
  function laden(s, i, o) {
    const j = i % 4 < 2 ? 0 : 1, H = BETTIS.fig, a = E.getFrame(H, 'legsOver', j, (o + 4) % 8, true), b = E.getFrame(H, 'backOver', j, (o + 4) % 8, true); if (!a || !b) return s; const yaw = o * Math.PI / 4, up = 39 + [0, 0.7, 1, 0.7, 0, 0.7, 1, 0.7][i % 8];
    const at = (q) => { const u = -15 * Math.cos(yaw) * 2, x0 = Math.round(s.cx * s.w + u - q.cx * q.w), y1 = s.h - Math.round(up * 2); return [x0, y1 - q.h]; }, A = at(a), B = at(b), L = Math.min(0, A[0], B[0]), T = Math.min(0, A[1], B[1]); let w = Math.max(s.w, A[0] + a.w, B[0] + b.w) - L, h = s.h - T; w += w & 1; h += h & 1; const top = h - s.h, d = new Uint32Array(w * h), em = s.emit ? new Uint8Array(w * h) : null;
    const lay = (q, x0, y0, e) => { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.data[y * q.w + x], Y = y + y0 + top, X = x + x0 - L; if (!(c >>> 24) || Y < 0 || Y >= h) continue; const n = Y * w + X; d[n] = c; if (em) em[n] = e ? e[y * q.w + x] : 0; } }, him = () => lay(s, 0, 0, s.emit), legsOn = () => lay(a, A[0], A[1]), backOn = () => lay(b, B[0], B[1]);
    // (and his forearm across them, that holds them there)
    const arm = () => { const P = (x, y, z) => [s.cx * s.w + (x * Math.cos(yaw) - y * Math.sin(yaw)) * 2 - L, h - z * 2], p = P(-10, 25, 110), q = P(-27, 6, 104), vx = q[0] - p[0], vy = q[1] - p[1], l2 = vx * vx + vy * vy; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.data[y * s.w + x]; if (!(c >>> 24)) continue; const X = x - L, Y = y + top, t = clamp(((X - p[0]) * vx + (Y - p[1]) * vy) / l2, 0, 1); if (Math.hypot(X - p[0] - vx * t, Y - p[1] - vy * t) < 11 + 3 * t) { d[Y * w + X] = c; if (em) em[Y * w + X] = s.emit[y * s.w + x]; } } };
    if (o === 2) { backOn(); legsOn(); him(); } else if (o >= 3 && o <= 5) { legsOn(); him(); backOn(); } else if (o === 6) { him(); backOn(); legsOn(); } else { backOn(); him(); legsOn(); arm(); }
    return Object.assign({}, s, { w, h, data: d, emit: em, _mask: em, hs: s.hs * h / s.h, cx: (s.cx * s.w - L) / w });
  }

  // ---------------------------------------------------------------- who is who in the raid (js/raid235.js: e._r235), and which picture
  const cast = (F, x) => Object.assign({ fig: F.fig, MOVES: F.MOVES }, x || {}), CAST = {};
  const reg = (names, c) => { for (const n of names) CAST[n] = c; };
  // as: the act -> the move, where they are not called the same; go: the move while the ground goes by under him, by act (or `_`)
  reg(['hollow', 'ward', 'oldman'], cast(WARD, { as: { stuck: 'step', turn: 'sweep', back: 'step', kept: 'stand' }, go: { led: 'led', stand: 'walk', walk: 'walk', step: 'step', _: 'carry' }, crowd: true }));
  reg(['small'], cast(SMALL, { as: { step: 'stand', take: 'stand' }, go: { sweep: 'led', led: 'led', kept: 'held', held: 'held', _: 'walk' } }));
  reg(['tobiah'], cast(TOBIAH, {})); reg(['vane'], cast(VANE, { go: { lead: 'lead', _: 'walk' } })); reg(['mags'], cast(MAGS, { go: { door: 'doorWalk', axe: 'doorWalk', ladder: 'ladder', _: 'walk' } }));
  reg(['quist'], cast(QUIST, {})); reg(['sable'], cast(SABLE, { go: { backing: 'backing', _: 'walk' } })); reg(['bettis'], cast(BETTIS, { as: { stand: 'idle', walk: 'idle' }, go: { _: 'heels' } }));
  if (PROCTOR) reg(['lame', 'second', 'proctor'], cast(PROCTOR, { as: { chase: 'stand' }, go: { dragged: 'dragged', hung: 'hung', laid: 'laid', sat: 'sat', dead: 'dead', _: 'walk' } }));
  if (KAELEN) reg(['kaelen'], cast(KAELEN.bare, { light: true, as: { down: 'downDead' }, still: { lead: 'leadStand', carry: 'carryStand', stand: 'dead', walk: 'dead' }, go: { lead: 'lead', carry: 'carry', _: 'deadWalk' } }));
  const DUR = {}; for (const k in CAST) { DUR[k] = {}; for (const m in CAST[k].MOVES) if (CAST[k].MOVES[m].secs) DUR[k][m] = CAST[k].MOVES[m].secs; }
  const MARKS = { strike: 0.45, shoot: 0.63, axe: 0.58 };   // seconds after the act begins

  // ---------------------------------------------------------------- the forty, each at his own time
  // One picture is made for every twelfth of the stroke and every side, and whoever is there in his stroke has it. `beat` is where he is in his
  // own: no two of them take the same time over it, and none began together. "It was the shift-bell. Nobody had told them that it was ringing for anything else."
  const own = (i) => ({ secs: 3.15 + 1.35 * hash(i, 17, 235), at: hash(i, 41, 236), look: [0, 1, 0, 2, 0, 1, 2, 0][hash(i, 5, 237) * 8 | 0] });
  const beat = (i, t) => { const q = own(i), v = t / q.secs + q.at, n = Math.floor(v), u = v - n; return { u, n, stroke: u < 0.4 ? 'along' : u < 0.82 ? 'over' : 'back' }; };
  const LOOKS = [[0.98, 0.8, 0.6], [1.95, 1.9, 1.8], [0.55, 0.5, 0.47]];   // hair: brown, white, dark
  const halves = new Map(), wholes = new Map(), SMALL_MEM = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4, HALVES = SMALL_MEM ? 200 : 300, WHOLES = SMALL_MEM ? 24 : 40, stats = { at: -1, made: 0, most: 0, painted: 0, stood: 0, asked: 0, ms: 0 };
  function dressed(s, look, small) {   // a picture out of the shared one: the hair this one has, and half the size for the far ones
    const p = LOOKS[look], src = s.data, W = s.w, hue = (c) => { if (!HAIR(c)) return c; const v = Math.max(0, (c & 255) - 34); return rgb(v * p[0], v * p[1], v * p[2]); };
    if (!small) { const d = src.slice(); for (let i = 0; i < d.length; i++) if (d[i]) d[i] = hue(d[i]); return Object.assign({}, s, { data: d, emit: null, _mask: null, _half: undefined }); }
    const w = W >> 1, h = s.h >> 1, d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * 2 * W + x * 2; let r = 0, g = 0, b = 0, n = 0; for (const q of [k, k + 1, k + W, k + W + 1]) { let c = src[q]; if (!(c >>> 24)) continue; c = hue(c); r += c & 255; g += c >>> 8 & 255; b += c >>> 16 & 255; n++; } if (n >= 2) d[y * w + x] = rgb(r / n, g / n, b / n); }
    return { w, h, data: d, emit: null, _mask: null, hs: s.hs, cx: s.cx, dy: s.dy, paintfolk: true };
  }
  const drop = (sp) => { try { if (typeof R3D !== 'undefined' && R3D.sprites && R3D.sprites.release) R3D.sprites.release(sp); } catch (e) { /* no atlas */ } };
  const MOST = 8;   // so many pictures at the most are made in a frame (and of those two are painted: the store's own allowance)
  const newFrame = () => { const T = ANIM.T; if (stats.at !== T) { stats.at = T; stats.made = 0; } };
  function crowd(m, i, o, look, near, force) {
    newFrame(); stats.asked++; const same = WARD.MOVES[m].same; if (same && same[i] != null) i = same[i]; const S = near ? wholes : halves, k = m + i + '|' + o + look, hit = S.get(k); if (hit) { S.delete(k); S.set(k, hit); return hit; }
    if (stats.made < MOST || force) { const s0 = performance.now(), d0 = E.budget(), s = E.getFrame(WARD.fig, m, i, o, force); if (s) { const out = dressed(s, look, !near); S.set(k, out); stats.made++; stats.most = Math.max(stats.most, stats.made); if (E.budget() < d0) stats.painted++; stats.ms += performance.now() - s0; if (S.size > (near ? WHOLES : HALVES)) { const [q, v] = S.entries().next().value; S.delete(q); drop(v); } return out; } }
    stats.stood++; const n = WARD.MOVES[m].n; for (const Q of near ? [wholes, halves] : [halves, wholes]) for (let d = 0; d <= n >> 1; d++) for (const j of [i - d, i + d]) for (const l of [look, 0, 1, 2]) { const v = Q.get(m + (j + n) % n + '|' + o + l); if (v) return v; }
    if (!force) for (const turn of [1, -1, 2, -2, 3, -3, 4]) for (const Q of [halves, wholes]) for (const l of [look, 0, 1, 2]) { const v = Q.get(m + i + '|' + ((o + turn) & 7) + l); if (v) return v; }   // (for a moment, turned a little the wrong way, and not a ninth picture)
    if (!force) for (const Q of [halves, wholes]) for (const [q, v] of Q) if (q.startsWith(m)) return v;
    return null;
  }
  // before they come in there is time: their pictures are made one a frame, whenever the frame has made nothing else
  const ORDER = []; for (const o of [0, 4, 1, 7, 3, 5, 2, 6]) for (let i = 0; i < 12; i++) for (let l = 0; l < 3; l++) ORDER.push([i, o, l]); let next = 0;
  const MODELS = [WARD, SMALL, BETTIS, SABLE, QUIST].map((F) => F.id).concat(PROCTOR ? [PROCTOR.id] : []); let gap = 0;
  function warm() { newFrame(); if (MODELS.length) { if (gap++ % 20) return false; try { PAINTFOLK.model(MODELS.shift()); } catch (e) { /* when it is needed */ } return false; } while (next < ORDER.length) { const [i, o, l] = ORDER[next]; if (halves.has('sweep' + i + '|' + o + l)) { next++; continue; } if (E.budget() < 1 || stats.made) return false; const s = crowd('sweep', i, o, l, false); if (!s) return false; next++; return true; } return true; }

  // ---------------------------------------------------------------- which picture
  const ST = new WeakMap(), clamp01 = (v) => clamp(v, 0, 1), stage = () => { try { return RAID235.stage() | 0; } catch (e) { return 0; } }, reduced = () => { try { return !!E.reduced(); } catch (e) { return false; } };
  const who = (e) => (e && e._r235 && CAST[e._r235] ? e._r235 : ''), is = (e) => !!who(e);
  function step(e, s) { const T = ANIM.T; if (T === s.T) return; const dt = s.T < 0 || T < s.T ? 0 : T - s.T, d = s.x == null ? 0 : Math.hypot(e.x - s.x, e.y - s.y), v = dt > 0 && d < 1.2 ? Math.min(7, d / dt) : 0; if (dt > 0) { s.spd += (v - s.spd) * Math.min(1, dt * 12); if (d < 1.2) s.ph += d; } s.own += dt; s.x = e.x; s.y = e.y; s.T = T; }
  const octant = (e) => { const c = Engine.cam, h = Number.isFinite(e.facing) ? e.facing : Math.atan2(c.y - e.y, c.x - e.x), rel = Math.atan2(c.y - e.y, c.x - e.x) - h; return ((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8; };
  function choose(e, s, C) {
    const r = e.r235 || {}, act = r.act || 'stand', i = r.i | 0, MV = C.MOVES; if (s.act !== act) { s.act = act; s.own = 0; } const t = Number.isFinite(r.t) ? r.t : s.own, go = C.go || { _: 'walk' }, arm = !C.light || stage() >= 5;
    let m = (C.as && C.as[act]) || act; if (C.still && C.still[act] && (arm || act === 'lead' || act === 'carry')) m = C.still[act]; if (!MV[m]) m = MV.stand ? 'stand' : 'idle';
    const moving = s.spd > (act === 'sweep' ? 0.5 : 0.25), ride = moving && !/^(dragged|hung|laid|sat|dead|shot|heels|ladder|step|take|stuck)$/.test(act) ? go[act] || go._ : ''; if (ride && MV[ride]) m = C.light && ride === 'deadWalk' && !arm ? 'walk' : ride;
    const M = MV[m]; if (M.n < 2) return { m, i: 0 };
    if (ride === m && ride) { const u = s.ph / (M.period && M.period < 1.3 ? M.period : 1.15) / (e.scale || 1) + (C.crowd ? own(i).at : 0); return { m, i: Math.floor((u - Math.floor(u)) * M.n) % M.n }; }
    if (M.loop) { if (/^(led|lead|carry|walk)$/.test(m)) return { m, i: 0 }; if (C.crowd && m === 'sweep') return { m, i: Math.floor(beat(i, reduced() ? t * 0.5 : t).u * M.n) % M.n }; if (reduced() && /^(stand|door|frame|press|hung|hands|cart)$/.test(m)) return { m, i: 0 }; const u = t / (M.period || 1); return { m, i: Math.floor((u - Math.floor(u)) * M.n) % M.n }; }
    return { m, i: Math.round(clamp01(t / (M.secs || 1)) * (M.n - 1)) };
  }
  const NOBODY = { w: 2, h: 2, data: new Uint32Array(4), emit: null, _mask: null, hs: 0.01, cx: 0.5, paintfolk: true };   // (carried: she is in his picture)
  function picture(e) {
    const w = who(e); if (!w) return null; if (w === 'bettis' && e.r235 && e.r235.act === 'carried') return NOBODY; const C = CAST[w]; if (!E.onF(C.fig)) return null; let s = ST.get(e); if (!s) ST.set(e, s = { T: -1, x: null, y: null, spd: 0, ph: 0, own: 0, act: '', pk: null });
    E.allowance(); step(e, s); const c = choose(e, s, C), o = octant(e), cam = Engine.cam, near = Math.hypot(e.x - cam.x, e.y - cam.y) < 3.6; s.shown = { mv: c.m, i: c.i, o }; let sp;
    if (C.crowd) { sp = crowd(c.m, c.i, o, w === 'oldman' ? 1 : own((e.r235 && e.r235.i) | 0).look, near, false); if (!sp) sp = s.pk || crowd(c.m, c.i, o, 0, false, true); s.pk = sp; return sp; }
    let m = c.m; if (C.light && typeof PEOPLE229 !== 'undefined' && PEOPLE229) { const low = stage() >= 5 && stage() <= 10; if (s.low !== low) { s.low = low; PEOPLE229.light(e, low ? 0 : null, null); } }   // (and it throws no light on anybody)
    if (C.light) m = KAELEN.bare.named(m, stage() >= 5 && stage() <= 10 ? 0 : 1, 0);
    sp = E.frameOrNear(C.fig, m, c.i, o) || s.pk || E.getFrame(C.fig, m, c.i, o, true); s.pk = sp; return sp ? E.sized(e, sp) : null;
  }

  // ---------------------------------------------------------------- for whoever puts them down
  const LIKE = { hollow: 'hollow', ward: 'hollow', oldman: 'hollow', bettis: 'hollow', small: 'wren', lame: 'proctor', second: 'proctor' };
  const make1 = (w, x, y, o) => Object.assign({ kind: 'deco', sprite: LIKE[w] || w, x, y, facing: 0, scale: 1, radius: 0.25, solid: false, transient: true, _decor: true, _r235: w, r235: { act: 'stand', i: 0 } }, o || {});
  const act = (e, a) => { const r = e.r235 || {}; e.r235 = { act: a || 'stand', i: r.i | 0 }; };   // (no t: it is counted here from now)
  // in rows, facing along them, every other row the other way, nobody on the bed; the same every time. b: { x0, y0, x1, y1, bed: { x0, y0, x1, y1 } }
  function rows(b, n) { const out = [], N = n || 40, w = b.x1 - b.x0, h = b.y1 - b.y0, R = Math.max(2, Math.round(Math.sqrt(N * h / w * 0.9))), per = Math.ceil(N / R) + 1, bed = b.bed; for (let r = 0; r < R; r++) for (let k = 0; k < per; k++) { const j = out.length, x = b.x0 + w * (k + 0.5 + 0.5 * (hash(r, k, 3) - 0.5)) / per, y = b.y0 + h * (r + 0.5) / R + 0.16 * (hash(r, k, 4) - 0.5); if (bed && x > bed.x0 - 0.35 && x < bed.x1 + 0.35 && y > bed.y0 - 0.35 && y < bed.y1 + 0.35) continue; if (out.length < N) out.push({ x, y, facing: r & 1 ? Math.PI : 0, i: j }); } return out; }
  // where the fists of a man on the rope are, for whoever draws it: the upper and the lower, { x, y, z } (z as the walls: 1 is a man's height)
  function fists(e) {
    const s = ST.get(e), q = s && s.shown; if (!q || !/^(haul|haulOne|hold|pressed|letgo)$/.test(q.mv)) return null; const C = CAST[who(e)], F = who(e) === 'kaelen' ? KAELEN.bare : who(e) === 'vane' ? VANE : TOBIAH, M = F.MOVES[q.mv], p = E.poseAt(M, q.i / (M.loop ? M.n : M.n - 1), C.fig), k = 0.61875 / 160 * (e.scale || 1), a = Number.isFinite(e.facing) ? e.facing : 0, P = [];
    const at = (v) => ({ x: e.x + (Math.cos(a) * v[1] + Math.sin(a) * v[0]) * k, y: e.y + (Math.sin(a) * v[1] - Math.cos(a) * v[0]) * k, z: v[2] / 160 * (e.scale || 1) }); if (p.wpn) P.push(at(p.wpn.M)); if (p.armL && who(e) !== 'kaelen') P.push(at(p.armL.to)); return P.sort((u, v) => v.z - u.z);
  }

  try {
    if (typeof animDirectionalSprite === 'function') { const _d = animDirectionalSprite; animDirectionalSprite = function (e) { if (e && e._r235 && GFX.paintfolk !== false && GFX.pixelfolk !== true) try { const sp = picture(e); if (sp) { e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1; return { sprite: sp, flip: false }; } } catch (err) { if (!stats.err) { stats.err = String(err && err.stack || err).slice(0, 400); console.warn('figs235: picture', err); } } return _d.apply(this, arguments); }; }
    if (typeof animFrame === 'function') { const _a = animFrame; animFrame = function () { const r = _a.apply(this, arguments); try { if (next < ORDER.length && G.state === 'play' && typeof KILN235 !== 'undefined' && KILN235.MAP && G.mapId === KILN235.MAP && stage() < 8) { E.allowance(); warm(); } } catch (e) { /* later */ } return r; }; }
  } catch (e) { console.warn('figs235: wire', e); }
  const API = { WARD, BETTIS, SMALL, TOBIAH, VANE, MAGS, QUIST, SABLE, PROCTOR, KAELEN, CAST, DUR, MARKS, HIP: 104 / 160, is, make: make1, act, keep: act, beat, rows, fists, picture, warm, stats, look: (i) => own(i).look, shown: (e) => { const s = ST.get(e); return (s && s.shown) || null; }, warmed: () => next / ORDER.length, forget: () => { halves.clear(); wholes.clear(); next = 0; } };
  return API;
})();
if (typeof window !== 'undefined') window.FIGS235 = FIGS235;
