// ============================================================
//  moves221 — Phase 221 (25 Dec 2026): full moves for many figures at once, the Office's men first.
//
//  The owner, 24 Dec: "It would be so nice to be able to get a bunch of these done in batches"; "as few enemies as possible
//  to have the same attack patterns and moves"; 25 Dec 01:57: "approve all" (the list of foes, Phase 220).
//
//  How. The Legionnaire (js/moves203.js) and the Proctor (js/moves214.js) were each posed by hand. Here a figure is a short
//  sheet (SHEETS): where its joints are on its own painting, what it holds, and its moves by name. A move is a few
//  poses in the kit's own words, or comes from a ready-made clip (js/clips221.js, made by tools/anim/clips221.js) given to
//  the figure's own measures: a share of a clip, how much of its lean and turn he shows, and how he holds what is in his
//  hand. (Of the Office's men only the Cutter-Man's chop is a clip: nobody has recorded what the rest do.) The
//  frames, the paint allowance, the store and the body to search are js/moves203.js's.
//
//  The pictures follow the fight: js/office221.js says what each man is doing (e.o221: which act, how far through it), here
//  or as the host tells a co-op guest, and the picture is that act's. Nothing here changes a rule, draws from the game's
//  random numbers or is saved. No switch: tests alone have MOVES203.setOn(false, key).
//
//  A painting whose man holds his weapon in his left hand (the Cutter-Man, the Hushwarden) is turned about, left for right,
//  because the engine's weapon is in the right.
// ============================================================
'use strict';

const MOVES221 = (() => {
  if (typeof MOVES203 === 'undefined' || !MOVES203.engine || typeof CLIPS221 === 'undefined') return null;
  const E = MOVES203.engine, { clamp, N3 } = E;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('moves221: ' + k, e); } catch (_) { /* none */ } } };
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
  const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const limbs = (o) => Object.assign({ pri: 0.75, back: 'mirror' }, o);

  // ---------------------------------------------------------------- the painting turned about
  const turned = new Map();
  function mirrored(name) {
    const sp = Engine.sprites[name]; if (!sp || !(sp.data instanceof Uint32Array)) return sp;
    const hit = turned.get(name); if (hit && hit.of === sp) return hit.sp;
    const w = sp.w, h = sp.h, d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + w - 1 - x] = sp.data[y * w + x];
    const out = Object.assign({}, sp, { data: d }); delete out.img; turned.set(name, { of: sp, sp: out }); return out;
  }

  // (as Phase 218 did for the Proctor) a robed body is not one slab: it is shallower at the waist than at the shoulders and
  // the hem, and rounder toward its sides, so from the side he has a waist and a skirt that widens
  function shape(m, sh) {
    const J = sh.J, at = (n) => m.parts.findIndex((P) => P.name === n), T = at('torso'), S = at('skirt'), waist = J.root[1] - 14, hem = sh.hemAt || J.ankleL[1] - 6, e = (y, a, b) => { const t = clamp((y - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    for (let y = 0; y < m.H; y++) {
      const py = (y + 0.5) / m.K, k = (sh.deep || 0.86) * (1 - 0.32 * e(py, J.neck[1] + 4, waist) + 0.42 * e(py, waist + 4, hem)); let a = -1, b = -1;
      for (let x = 0; x < m.W0; x++) { const o = m.owner[y * m.W + x]; if (o === S || o === T) { if (a < 0) a = x; b = x; } }
      if (a < 0) continue; const mid = (a + b) / 2, half = Math.max(1, (b - a) / 2 + 1);
      for (let x = a; x <= b; x++) { const i = y * m.W + x; if (m.owner[i] !== S && m.owner[i] !== T) continue; const u = (x - mid) / half; m.thick[i] = Math.max(0.9, Math.min(m.thick[i], (sh.depth || 15) * m.K * Math.sqrt(Math.max(0.02, 1 - u * u))) * k); }
    }
  }

  // (Phase 222) a machine's body is turned on a lathe: each named part is as deep as it is wide, row by row (times its own share)
  // (y0 to y1: only those rows of it, as the cage of a lamp at the head of a stave)
  function barrel(m, names, y0, y1) {
    const a0 = y0 == null ? 0 : Math.floor(y0 * m.K), a1 = y1 == null ? m.H : Math.floor(y1 * m.K);
    for (const n in names) { const p = m.parts.findIndex((P) => P.name === n); if (p < 0) continue; const off = m.parts[p].off || 0;
      for (let y = a0; y < a1; y++) { let a = -1, b = -1; for (let x = 0; x < m.W0; x++) if (m.owner[y * m.W + x + off] === p) { if (a < 0) a = x; b = x; } if (a < 0) continue; const mid = (a + b) / 2, half = Math.max(1, (b - a) / 2 + 1);
        for (let x = a; x <= b; x++) { const i = y * m.W + x + off; if (m.owner[i] === p) { const u = (x - mid) / half; m.thick[i] = Math.max(0.9, half * names[n] * Math.sqrt(Math.max(0.02, 1 - u * u))); } } } }
  }

  // what his fist hides of the thing he holds: carried on in its own colours from just above, so it is whole when it slides in
  // his hand. g: the part's bone, from [x, y] to [x, y], its half width, and how far above the colours are taken from
  function fillGrip(m, g) {
    const [bone, x0, y0, x1, y1, r, up] = g, p = m.parts.findIndex((P) => P.bone === bone); if (p < 0) return; const off = m.parts[p].off, dx = (x1 - x0) / (y1 - y0);
    for (let y = Math.floor(y0 * m.K); y < y1 * m.K; y++) for (let x = Math.floor((Math.min(x0, x1) - r - 1) * m.K); x < (Math.max(x0, x1) + r + 1) * m.K; x++) {
      const py = (y + 0.5) / m.K, cx = x0 + (py - y0) * dx, d = Math.abs((x + 0.5) / m.K - cx); if (d > r || x < 0 || x >= m.W0) continue;
      const i = y * m.W + x + off; if (m.owner[i] === p) continue; const sy = y0 - 0.5 - ((py - y0) % (up || 5)), sx = x0 + (sy - y0) * dx + ((x + 0.5) / m.K - cx), j = Math.floor(sy * m.K) * m.W + Math.floor(sx * m.K) + off;
      if (m.owner[j] !== p) continue; m.al[i] = 1; m.owner[i] = p; m.data[i] = m.data[j]; m.thick[i] = m.thick[j];
    }
  }

  // the skirt behind what hung in front of it (a blade, a coil and hook, a book on its chain): lifted away, those leave cuts
  // and their own colours on the cloth. H: the skirt's two half widths about cx (at y0 and y1), and the boxes to mend. In a
  // box the cloth is taken from the other side of the skirt at the same height, or from lower down his own side (ya to yb)
  // along the pleats, and nothing is left outside the skirt's own line. Then every loose scrap is dropped.
  function mendHem(m, sh) {
    const H = sh.hem, s = m.parts.findIndex((P) => P.name === 'skirt'), cx = sh.cx, wide = (y) => H.w0 + (H.w1 - H.w0) * (y - H.y0) / (H.y1 - H.y0), copy = () => ({ d: m.data.slice(), o: m.owner.slice(), t: m.thick.slice() });
    for (const [x0, y0, x1, y1, ya, yb] of H.boxes) { const src = copy(); for (let Y = Math.floor(y0 * m.K); Y < y1 * m.K; Y++) for (let X = Math.max(0, Math.floor(x0 * m.K)); X < Math.min(m.W0, x1 * m.K); X++) {
      const i = Y * m.W + X; if (m.owner[i] >= 0 && m.owner[i] !== s) continue;
      const py = (Y + 0.5) / m.K, u = ((X + 0.5) / m.K - cx) / wide(py); let j = -1;
      if (Math.abs(u) <= 1) {
        const q = ya == null ? py : ya + (yb - ya) * (((v) => (v > 1 ? 2 - v : v))((((py - y0) / (yb - ya)) % 2))), side = ya == null ? -1 : 1;
        for (let k = 0; k < 7 && j < 0; k++) { const v = u * side * (1 - k * 0.03), z = Math.floor(q * m.K) * m.W + Math.floor((cx + v * wide(q)) * m.K); if (src.o[z] === s) j = z; }
      }
      if (j < 0) { if (m.owner[i] === s) { m.owner[i] = -1; m.al[i] = 0; } continue; }
      m.owner[i] = s; m.al[i] = 1; m.data[i] = src.d[j]; m.thick[i] = src.t[j];
    } }
  }
  // the hidden leg under a long skirt is a copy of the cloth over it: copied again once that cloth is mended
  function freshLegs(m) {
    m.parts.forEach((P, p) => { if (!/^ghost-/.test(P.name)) return; for (let Y = 0; Y < m.H; Y++) for (let X = 0; X < m.W0; X++) { const i = Y * m.W + X, g = i + P.off; if (m.owner[g] !== p) continue; if (m.owner[i] < 0) { m.owner[g] = -1; m.al[g] = 0; } else if (m.parts[m.owner[i]].name === 'skirt') m.data[g] = m.data[i]; } });
  }
  // loose scraps: of the body, and of each arm by itself (a scrap of the body can hang on by a sleeve that then moves away)
  function dropScraps(m) {
    const grp = m.parts.map((P) => (/^arm.R/.test(P.name) ? 1 : /^arm.L/.test(P.name) ? 2 : 0));
    for (const [g, share] of [[0, 0.02], [1, 0.12], [2, 0.12]]) {
      const seen = new Uint8Array(m.W * m.H), all = [], ok = (i) => m.owner[i] >= 0 && m.al[i] && grp[m.owner[i]] === g; let big = 0;
      for (let Y = 0; Y < m.H; Y++) for (let X = 0; X < m.W0; X++) {
        const i0 = Y * m.W + X; if (seen[i0] || !ok(i0)) continue; const L = [i0]; seen[i0] = 1;
        for (let n = 0; n < L.length; n++) { const i = L[n], x = i % m.W, y = (i - x) / m.W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = y + b, j = q * m.W + p; if (p < 0 || p >= m.W0 || q < 0 || q >= m.H || seen[j] || !ok(j)) continue; seen[j] = 1; L.push(j); } }
        all.push(L); big = Math.max(big, L.length);
      }
      for (const L of all) if (L.length < big * share) for (const i of L) { m.owner[i] = -1; m.al[i] = 0; }
    }
  }

  // ---------------------------------------------------------------- finer paint (Phase 229)
  // A figure's pictures are drawn at twice its painting's size, and that painting is 160 or 170 high: near by, its face was the small one
  // enlarged. Where the painting as it was made is still kept and is larger, its colours are taken from there instead, cut by the same crop at
  // twice the height (tools/art/foes221/cut.py --fine; js/assets.js `<sprite>_fine`). The outline, the joints, the depths and every pose are
  // the small painting's still, so nothing moves and nothing is measured again; and the pictures are the size they were, so they cost
  // what they did. This is the one table: figure -> the height of the source its paint now comes from. Not in it, because they have it by
  // another way: the Wearer (`wearer_solid`), the slag-ghast (`slagghast_big`), Lyra (`lyra_parts`). Not in it for want of an original:
  // everybody else (Kaelen, the Legionnaire and the Proctor too: only the 160 rows in js/assets.js are left of them).
  const FINE = { golem: 320, teller: 320, flambeau: 320, lamplighter: 320, sant: 320, nineteen: 320 };
  function finer(img, name, h, emit) {   // (what glows, a flame or a lamp's glass, is told by its colour: that stays the small painting's, so it glows as it did)
    const glows = (c) => !!(emit && emit(c & 255, c >>> 8 & 255, c >>> 16 & 255));
    const f = Engine.sprites[name]; if (!f || !(f.data instanceof Uint32Array) || f.h !== h || f.w !== img.w || f.h !== img.h) return img;
    for (let i = 0; i < img.data.length; i++) if (img.al[i] && f.data[i] >>> 24 > 127 && !glows(img.data[i]) && !glows(f.data[i])) img.data[i] = f.data[i]; return img;
  }

  // ---------------------------------------------------------------- a figure from its sheet
  const FIGS = {};
  const NUM = ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn', 'sink', 'press', 'pdz', 'sign', 'hf', 'hl', 'rest', 'low', 'gone'];
  const ELBOW = [-0.45, 0.3, -0.84];
  function make(sh) {
    const J = sh.J, id = sh.key + '221', cx = sh.cx, ground = sh.h || 160;
    const KEYS = sh.num ? NUM.concat(sh.num) : NUM;   // (Phase 225) numbers of its own, for a rig with bones of its own (rig.bones)
    const LR = [dist2(J.shR, J.elbowR), dist2(J.elbowR, J.handR)], LL = [dist2(J.shL, J.elbowL), dist2(J.elbowL, J.handL)];
    // his measures, in the skeleton's units (a painting pixel): the legs and body as painted, each arm the length it is painted
    const hipZ = sh.hipZ || Math.max(60, ground - J.root[1] - 6), legs = hipZ - 6.6, B = { hipZ, hipW: Math.abs(J.hipL[0] - J.hipR[0]) / 2, thigh: legs * 0.51, shin: legs * 0.5, foot: 9.5, torso: J.root[1] - J.neck[1], neck: 14, shW: Math.abs(J.shL[0] - J.shR[0]) / 2, upper: LR[0], fore: LR[1], s: 1, stride: sh.stride || 0.18 };
    const shZ = hipZ + B.torso - 3, R0 = [J.handR[0] - cx, 0, shZ - (J.handR[1] - J.shR[1])], L0 = [J.handL[0] - cx, 0, shZ - (J.handL[1] - J.shL[1])];
    const poleOf = (s, e, h) => { const m = [(s[0] + h[0]) / 2, (s[1] + h[1]) / 2], v = [e[0] - m[0], 0, m[1] - e[1]]; return Math.hypot(v[0], v[2]) > 1 ? N3(v) : [s[0] < cx ? -1 : 1, 0, 0]; };
    const PR = poleOf(J.shR, J.elbowR, J.handR), PL = poleOf(J.shL, J.elbowL, J.handL);
    const D0 = N3([sh.grip[2] - sh.grip[0], 0, sh.grip[1] - sh.grip[3]]);   // what he holds, as painted: from the fist toward its head
    // what a hand holds and where: M the right fist's place, d from the fist toward the thing's head, slide how far down it he
    // holds it; both: the left hand on it too, `grip` further along
    const HOLD = (M, d, slide, pole, both, grip, side) => ({ M, d: N3(d), both: both || 0, grip: grip == null ? 0 : grip, slide: slide || 0, lenR: LR, pole: pole || null, side: side == null ? null : side });
    const LEFT = (to, pole) => ({ to, pole: N3(pole || [0.8, -0.2, -0.5]), len: LL });
    // both hands on it: the left placed along the thing itself, `g` past the right (never turning the thing to suit the hand)
    const TWO = (M, d, slide, g, pole, poleR) => { const v = N3(d); return { wpn: HOLD(M, v, slide, poleR), armL: LEFT([M[0] + v[0] * g, M[1] + v[1] * g, M[2] + v[2] * g], pole || [0.45, 0.35, -0.82]) }; };
    const rig = Object.assign({ w: sh.w, h: sh.h || 160, cx, hair: sh.hair || 10, J, parts: sh.parts, ghosts: sh.ghosts, over: sh.over, round: 1, mend: 1.2, isle: 420, pose: id, gen: { stride: B.stride }, touch: (m) => { if (sh.cut) sh.cut(m); if (sh.hem) mendHem(m, sh); dropScraps(m); freshLegs(m); if (sh.barrel) barrel(m, sh.barrel); else shape(m, sh); for (const L of sh.lathe ? (Array.isArray(sh.lathe[0]) ? sh.lathe : [sh.lathe]) : []) barrel(m, { [L[0]]: 1 }, L[1], L[2]); for (const g of sh.grips || []) fillGrip(m, g); if (sh.touch) sh.touch(m); } }, sh.rig || {});
    if (FINE[sh.key] && !rig.big) rig.big = (sp) => finer(PAINTFOLK.enlarge(sp), sh.sprite + '_fine', FINE[sh.key], rig.emit);
    if (typeof PIXELFOLK !== 'undefined' && PIXELFOLK.BODIES) PIXELFOLK.BODIES[id] = { body: B, front: 0, weapon() { return HOLD(R0, D0, 0, PR); },
      idleArms(P) { P.armR = { to: R0, pole: PR, len: LR }; P.armL = { to: L0, pole: PL, len: LL }; P.headYaw = 0; P.sway = 0; P.shrug = 0; P.breath = 0; } };
    const F = { sheet: sh, B, rig, R0, L0, D0, PR, PL, LR, LL, HOLD, LEFT, TWO, id };
    // the still man of the painting, and his guard (sh.guard: how he stands to fight)
    F.REST = HOLD(R0, D0, 0, PR); F.STILL = { wpn: Object.assign({}, F.REST, { d: N3([D0[0], (sh.fore || 0) * 1, D0[2]]), M: [R0[0], sh.out || 0, R0[2]] }), armL: LEFT(L0, PL), rest: 1 };
    // (Phase 222) places counted from a shoulder, for a painting whose hands are not at rest: the same words for every figure
    F.SR = (dx, f, u) => [J.shR[0] - cx + dx, f, shZ + u]; F.SL = (dx, f, u) => [J.shL[0] - cx + dx, f, shZ + u];
    // `at` places a hand from the painted one: right hand R(dx to his left, forward, up), left hand L(...)
    F.R = (dx, f, u) => [R0[0] + dx, f, R0[2] + u]; F.L = (dx, f, u) => [L0[0] + dx, f, L0[2] + u];
    const STANCE = { legL: { a: 0.12, k: 0.12, f: 0 }, legR: { a: -0.1, k: 0.08, f: 0 } };
    F.READY = Object.assign({ twC: 0.1, lean: 0.05, headPitch: 0.1 }, STANCE, sh.guard(F));
    const S = (o) => Object.assign({ base: 'stand' }, o), G0 = (o) => S(Object.assign({}, F.READY, o));
    F.S = S; F.G = G0;
    // a clip (js/clips221.js) as key poses. o: from, to (its share), lean, turn, legs (how much of each he shows), arm (how far
    // his hands go), wpn: 'clip' (the thing points as the clip's fist does), 'haft' (both hands on it), or a function of the
    // moment; left: false (his left hand keeps to the guard) or 'clip'; n (pictures); head, end (poses to come from and go to)
    F.clip = (name, o = {}) => {
      const C = CLIPS221[name], N = C.rows.length, a = o.from || 0, b = o.to == null ? 1 : o.to, n = o.keys || Math.max(3, Math.round((N - 1) * Math.abs(b - a)) + 1), keys = [];
      const kl = o.lean == null ? 0.55 : o.lean, kt = o.turn == null ? 0.5 : o.turn, kg = o.legs == null ? 0.6 : o.legs, ka = o.arm == null ? 1 : o.arm, t0 = o.turn0 == null ? C.rows[Math.round(a * (N - 1))][3] / 100 : o.turn0;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = (a + (b - a) * u) * (N - 1), j = Math.min(N - 2, Math.floor(x)), f = x - j, q = C.rows[j].map((v, k) => v + (C.rows[j + 1][k] - v) * f);
        const lean = q[0] / 100 * kl, twC = q[2] / 100 * (o.twist == null ? 0.85 : o.twist), sway = clamp(q[1] / 10, -5, 5) * 0.5, fwd = (o.fwd || 0) * u;
        const neck = [sway, fwd + Math.sin(lean) * B.torso, hipZ + Math.cos(lean) * B.torso], at = (side) => { const v = rot([side * B.shW, 0, -3], twC); return [neck[0] + v[0], neck[1] + v[1], neck[2] + v[2]]; };
        const hand = (k, side, L) => { const s = at(side), l = (L[0] + L[1]) * 0.97 * ka; return [s[0] + q[k] / 100 * l, s[1] + q[k + 1] / 100 * l, s[2] + q[k + 2] / 100 * l]; };
        const M = hand(11, -1, LR), pR = [q[17] / 100, q[18] / 100, q[19] / 100], d = [q[23] / 100, q[24] / 100, q[25] / 100];
        const p = { base: 'stand', lean, sway, twC, turn: (q[3] / 100 - t0) * kt, headPitch: q[4] / 100 + (o.nod || 0), fwd, legL: { a: q[5] / 100 * kg, k: q[6] / 100 * kg, f: q[7] / 100 * kg }, legR: { a: q[8] / 100 * kg, k: q[9] / 100 * kg, f: q[10] / 100 * kg } };
        const w = typeof o.wpn === 'function' ? o.wpn(u, M, d, p) : null;
        p.wpn = w || (o.wpn === 'haft' ? HOLD(M, d, o.slide || 0, pR, 1, o.grip || 12, o.side) : HOLD(M, o.wpn === 'down' ? [D0[0], 0.2, D0[2]] : d, o.slide || 0, pR));
        if (o.left !== false) p.armL = LEFT(hand(14, 1, LL), [q[20] / 100, q[21] / 100, q[22] / 100]); else p.armL = o.leftAt || F.READY.armL;
        if (o.also) Object.assign(p, o.also(u, p));
        keys.push([u, p]);
      }
      if (o.head) keys[0][1] = o.head; if (o.end) keys[n - 1][1] = o.end;
      return { n: o.n || n + 2, lin: true, loop: !!o.loop, keys };
    };
    // several stretches one after another: [[share of the time, move], ...]
    F.chain = (list, n) => { const keys = []; let t = 0, tot = 0; for (const [k] of list) tot += k; for (const [k, mv] of list) { const w = k / tot; for (const [u, p] of mv.keys) { const T = t + w * u; if (keys.length && T <= keys[keys.length - 1][0] + 1e-4) { if (u === 0) continue; } keys.push([Math.min(1, T), p]); } t += w; } keys[keys.length - 1][0] = 1; return { n: n || 16, lin: true, keys }; };
    F.pose = (n, keys, x) => Object.assign({ n, keys }, x || {});
    const K = sh.kneel || {}, KN = Object.assign({ wpn: HOLD(F.R(1, 14, -2), [D0[0], -0.17, D0[2]], 0, PR), armL: LEFT(F.L(-6, 18, -4)), lean: 0.2, headPitch: 0.5, sink: 40, legL: { a: 0.35, k: 0.7, f: 0.1 }, legR: { a: 0.15, k: 0.6, f: 0 } }, typeof K === 'function' ? K(F) : K);
    F.KNEEL = KN;
    const W = sh.walk ? sh.walk(F) : { wpn: F.READY.wpn, armL: F.READY.armL };
    F.MOVES = Object.assign({
      idle: { n: 1, keys: [[0, S(F.STILL)], [1, S(F.STILL)]] },
      alert: { n: 3, keys: [[0, S(F.STILL)], [1, G0({})]] },
      ready: { n: 4, loop: true, keys: [[0, G0({})], [0.5, G0({ lean: F.READY.lean + 0.025, headPitch: F.READY.headPitch + 0.03 })], [1, G0({})]] },
      walk: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({ base: 'walk', bph: k, headPitch: 0.06, quiet: 1 }, W)]) },
      flinchBack: { n: 4, keys: [[0, G0({})], [0.3, G0({ lean: -0.1, fwd: -4, headPitch: -0.2, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: -0.1, k: 0.25, f: 0 } })], [1, G0({})]] },
      flinchL: { n: 4, keys: [[0, G0({})], [0.3, G0({ sway: -5, twC: 0.35, lean: -0.06, headYaw: 0.3, headPitch: -0.1 })], [1, G0({})]] },
      flinchR: { n: 4, keys: [[0, G0({})], [0.3, G0({ sway: 5, twC: -0.25, lean: -0.06, headYaw: -0.3, headPitch: -0.1 })], [1, G0({})]] },
      stagger: { n: 8, loop: true, keys: [[0, G0({ lean: -0.12, sway: -4, headPitch: 0.35, headYaw: 0.25, twC: 0.2 })], [0.5, G0({ lean: 0.08, sway: 4, headPitch: 0.45, headYaw: -0.25, twC: -0.15 })], [1, G0({ lean: -0.12, sway: -4, headPitch: 0.35, headYaw: 0.25, twC: 0.2 })]] },
      death: { n: 10, keys: [[0, G0({ headPitch: -0.1 })], [0.3, S(Object.assign({}, KN, { sink: 24, headPitch: 0.25 }))], [0.6, S(KN)], [1, S(Object.assign({}, KN, { lean: 0.34, sway: -5, headPitch: 0.75, sink: 50 }))]] },
    }, sh.moves(F));
    // (Phase 223) every move again in another state of him (sh.states: a letter's worth of name, and what it changes in each pose):
    // sh.state(e) says which he is in. Painted only when he is
    const whole = Object.keys(F.MOVES); for (const sfx in sh.states || {}) for (const k of whole) if (!k.endsWith(sfx)) F.MOVES[k + sfx] = Object.assign({}, F.MOVES[k], { keys: F.MOVES[k].keys.map(([u, q]) => [u, Object.assign({}, q, sh.states[sfx])]) });
    F.poseFn = (q) => (animate, phase, opt) => {
      const walk = q.base === 'walk', P = animate(walk ? 'walk' : 'idle', walk ? ((q.bph % 1) + 1) % 1 : 0, opt);
      P.breath = 0; P.shrug = 0; P.blink = false;
      if (!walk) { P.sway = 0; P.headYaw = 0; } else { P.sway = (P.sway || 0) * 0.4; P.headYaw = 0; P.lean = 0.03 + (sh.stoop || 0); }
      for (const key of KEYS) if (key !== 'bph' && (q[key] || (key in q && !walk))) P[key] = q[key];
      if (walk) { P.twC = (P.twC || 0) * 0.5 + (q.twC || 0); P.twP = (P.twP || 0) * 0.5; P.headPitch = q.headPitch || 0; for (const k of ['legL', 'legR']) if (P[k]) P[k] = Object.assign({}, P[k], { a: (P[k].a || 0) * (sh.step || 0.55), k: (P[k].k || 0) * (sh.step || 0.6) }); }
      for (const key of ['legL', 'legR']) if (q[key] && !walk) P[key] = Object.assign({ b: 0.07 }, q[key]);
      if (q.armL) P.armL = { to: q.armL.to, pole: q.armL.pole, len: LL };
      if (q.hf || q.hl) P.hang = [q.hf || 0, q.hl || 0];
      P.wpn = q.rest > 0 ? Object.assign({}, q.wpn, { pole: N3(ELBOW.map((v, i) => v + (PR[i] - v) * q.rest)) }) : q.wpn;
      return P;
    };
    try { if (typeof PAINTFOLK !== 'undefined' && PAINTFOLK.alias) PAINTFOLK.alias(id, sh.sprite, rig, () => F.fig && F.fig.on !== false, () => (sh.paint ? sh.paint() : sh.mirror ? mirrored(sh.sprite) : null)); } catch (e) { warnOnce('rig ' + sh.key, e); }
    F.fig = E.register({ key: sh.key, sprite: sh.sprite, id, still: sh.still, MOVES: F.MOVES, REST: F.REST, NUM: KEYS, poseFn: F.poseFn, choose: (e, dt) => choose(F, e, dt), DIE: sh.die || 3.2, dieAt: sh.dieAt || [0.34, 0.6],
      sits: !!sh.sits, onDeath: sh.onDeath, LT: Object.assign({ empty: 'He carries nothing you can use.', take: 'Take', all: 'Take all', leave: 'Leave' }, sh.LT), keepLast: true, dropModel: true, follows: (mv) => (sh.follows && sh.follows[mv]) || null });
    FIGS[sh.key] = F; return F;
  }

  // ---------------------------------------------------------------- what he is doing
  // (Phase 222) a foe with the game's own plain blow (js/strike200.js): it draws back, and it strikes. On a co-op guest's page the
  // host's own wind-up and blow, as js/moves203.js reads them
  function plain(F, e, M) {
    if (!F.MOVES.wind || !F.MOVES.strike || e.stun > 0) return null;
    if (e.s200 === 'wind' || e._p19wind) { if (!M.wT) M.wT = ANIM.T; return { mv: 'wind', u: clamp((ANIM.T - M.wT) / (F.sheet.windT || 0.45), 0, 1) }; }
    M.wT = 0; if (e._atk > 0) return { mv: 'strike', u: clamp(1 - e._atk / 0.42, 0, 1) }; return null;
  }
  let aheadT = -1;
  function choose(F, e, dt) {
    try { if (PAINTFOLK.queue && PAINTFOLK.queue[0] === F.id && ANIM.T !== aheadT) { aheadT = ANIM.T; PAINTFOLK.ahead(); } } catch (err) { /* built when first painted */ }
    const M = e._m || (e._m = { mv: 'idle', t: 0, hurt0: 0, ph: 0 }), MV = F.MOVES; M.t += dt;
    if ((e._hurt || 0) > (M.hurt0 || 0) + 0.05) { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = Math.sin(rel); M.flinch = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; M.flinchT = 0.32; }
    M.hurt0 = e._hurt || 0; if (M.flinchT > 0) M.flinchT -= dt;
    if (F.sheet.faces && Number.isFinite(e.m222f) && !e.dead) e.facing = e.m222f;   // (Phase 222) a machine is seen the way it has turned (js/machines222.js), not toward whoever it is after
    const O = (typeof OFFICE221 !== 'undefined' && OFFICE221 ? OFFICE221.show(e) : null) || (typeof MACHINES222 !== 'undefined' && MACHINES222 ? MACHINES222.show(e) : null) || (typeof CHURCH223 !== 'undefined' && CHURCH223 ? CHURCH223.show(e) : null) || (typeof QUIET224 !== 'undefined' && QUIET224 ? QUIET224.show(e) : null) || (typeof FIGHTS225 !== 'undefined' ? FIGHTS225.show(e) : null) || plain(F, e, M);   // { mv, u }: the act he is in, and how far through it
    let mv, prog = null, base = null;
    if (O && MV[O.mv]) { mv = O.mv; prog = MV[mv].loop ? null : clamp(O.u, 0, 1); }
    else if (e.stun > 0) mv = 'stagger';
    else if (M.flinchT > 0) { mv = M.flinch; prog = 1 - M.flinchT / 0.32; }
    else if ((e._spd || 0) > 0.25) { mv = O && O.walk && MV[O.walk] ? O.walk : 'walk'; M.ph = (M.ph || 0) + (O && O.back ? -1 : 1) * (e._spd || 0) * dt / 1.15; prog = ((M.ph % 1) + 1) % 1; }
    else if (e.state === 'chase') mv = (M.mv0 || M.mv) === 'alert' && M.t < 0.4 ? 'alert' : (M.mv0 || M.mv) === 'idle' ? 'alert' : O && O.stand && MV[O.stand] ? O.stand : 'ready';
    else mv = 'idle';
    if (F.sheet.state) { const sfx = F.sheet.state(e); if (sfx && MV[mv + sfx]) { base = mv; mv += sfx; } M.mv0 = base || mv; }
    if (mv !== M.mv) { M.mv = mv; M.t = 0; }
    const m = MV[mv]; if (!m) return null;
    if (prog == null) { const b = base || mv, period = m.period || (b === 'stagger' ? 1.1 : b === 'ready' ? 1.8 : b === 'alert' ? 0.4 : 1); prog = m.loop ? (M.t / period) % 1 : clamp(M.t / period, 0, 1); if (E.reduced() && m.loop && !/walk/i.test(mv) && !O) prog = 0; }
    return { mv, i: m.loop ? Math.floor(prog * m.n) % m.n : Math.round(prog * (m.n - 1)) };
  }

  // ---------------------------------------------------------------- the sheets
  const SHEETS = {};
  return { FINE, make, robe: null, ghosts: null, FIGS, SHEETS, mirrored, limbs, getFrame: (k, m, i, o, f) => E.getFrame(FIGS[k].fig, m, i, o, f) };
})();
if (typeof window !== 'undefined') window.MOVES221 = MOVES221;
