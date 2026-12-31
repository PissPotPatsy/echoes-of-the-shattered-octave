// ============================================================
//  figs232 — Phase 232 (30 Dec 2026): the Cacophony Hound's figure: its moves, and its place among the game's figures.
//
//  The painting is one, the owner's of 30 Dec ("a much more aggressive look especially its head and face"), cut and hung on bones by
//  js/houndrig232.js. Here is how it moves. By the book it does not bite and does not stop at you: "low and fast" (Book One, l.1594),
//  "it did not stop at the old man. It went through him" (l.3678); it paces "a hundred yards off" (l.2271); from bare glass it "flattened
//  itself and shrank" (l.1586); and it comes apart "like a dropped tray of glasses played backward, a spray of bright falling notes", with
//  what sings in it going on "for a moment after the rest of it was gone" (l.1570): here its eyes and its jaw. Every pose is [PROPOSED].
//
//    idle walk run stalk    standing over its own noise; the walk; the gallop (eight pictures a stride); low and slow, round you
//    paceL paceR hold       side on to you with its head turned to its left or its right; and the one that stands and holds your eyes
//    crouch leap land       flat to the ground, the light run together in its breast; off the ground at the end of the run; down again
//    round                  the breath after, its back to you      turned   met, and thrown aside
//    worry                  what sounds and is not a person, seized and shaken       bite   (the Longest Night's own hound: js/longnight17.js)
//    cringe                 from glass       flinchBack flinchL flinchR stagger      death  it comes apart
//
//  A picture is drawn the first time it is wanted and kept with the others (js/moves203.js). The far side of it is the near side turned
//  over, so five sides are drawn and three are those again. FIGS232.kin(sprite, how): another hound of the same bones (the bleached one).
//  The old small painting `hound` (js/assets.js) stays for whatever else is made from it, and until the new one has come in.
// ============================================================
'use strict';

const FIGS232 = (() => {
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, u) => a + (b - a) * u, ez = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  // a foot in its round: on the ground for `st` of it, going back; then lifted and brought forward, the toes trailing
  function foot(u, ph, at, reach, lift, st, out) {
    const v = (((u - ph) % 1) + 1) % 1; if (v < st) { const w = v / st; return [at + mix(reach, -reach, w), 0, 0.45 * ez((w - 0.7) / 0.3), out || 0]; }
    const w = (v - st) / (1 - st); return [at + mix(-reach, reach, ez(w)), lift * sin(PI * Math.pow(w, 0.8)), mix(0.75, -0.25, ez(w)), out || 0];
  }
  const mixP = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k], q = b[k]; if (Array.isArray(p) || Array.isArray(q)) { const P = p || [0, 0, 0, 0], Q = q || [0, 0, 0, 0]; o[k] = P.map((v, i) => mix(v, Q[i] || 0, u)); } else { const d = k === 'glow' ? 0.8 : k === 'eyes' ? 1 : 0; o[k] = mix(p == null ? d : p, q == null ? d : q, u); } } return o; };
  const keys = (list) => (u) => { let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++; const [a, p] = list[i], [b, q] = list[i + 1]; return mixP(p, q, ez((u - a) / Math.max(1e-6, b - a))); };
  // how it stands: the back a little down behind, the head slung forward below the shoulders, both eyes on you
  const STAND = { z: -46, pitch: 0.07, chest: -0.02, neck: -0.13, head: 0.32, jaw: -0.5, ear: 0.3, tail: 0.1, fL: [-18, 0, 0, 8], fR: [-52, 0, 0, 8], hL: [-6, 0, 0, 6], hR: [34, 0, 0, 6], glow: 0.7 };
  const S = (o) => Object.assign({}, STAND, o);
  const HOLD = S({ z: -70, pitch: 0.05, chest: -0.07, neck: -0.2, head: 0.5, jaw: -0.2, ear: 0.45, fL: [30, 0, 0, 24], fR: [-34, 0, 0, 24], hL: [-26, 0, 0, 12], hR: [44, 0, 0, 12], glow: 0.9 });
  const FLAT = S({ x: -26, z: -168, pitch: -0.02, chest: -0.12, neck: -0.1, head: 0.56, jaw: 0.06, ear: 0.12, tail: 0.34, tail2: 0.1, fL: [92, 0, 0, 34], fR: [54, 0, 0, 34], hL: [40, 0, 0, 22], hR: [70, 0, 0, 22], glow: 1.5, eyes: 1.35, heart: 1 });
  const MOVES = {}, mv = (n, fn, o) => Object.assign({ n, fn, keys: [[0, {}], [1, {}]] }, o || {}), loop = (n, period, fn, o) => mv(n, fn, Object.assign({ loop: true, period }, o || {}));
  MOVES.idle = loop(6, 3.4, (u) => S({ z: -46 + 5 * sin(TAU * u), yawN: 0.22 * sin(TAU * u), head: 0.24 + 0.05 * cos(TAU * u), jaw: -0.62 + 0.1 * sin(TAU * u * 2), tailY: 0.14 * sin(TAU * u), ear: 0.35 + 0.15 * sin(TAU * u) }));
  MOVES.alert = mv(4, (u) => mixP(S({ yawN: 0.2 }), S({ neck: 0.02, head: 0.3, ear: 0.7, jaw: -0.55, glow: 1 }), ez(u)));
  const gait = (u, r, lift, st, a) => ({ fL: foot(u, 0, -30, r, lift, st, a), fR: foot(u, 0.5, -30, r, lift, st, a), hL: foot(u, 0.75, 12, r * 0.92, lift * 0.8, st, a * 0.6), hR: foot(u, 0.25, 12, r * 0.92, lift * 0.8, st, a * 0.6) });
  const walk = (u, o) => S(Object.assign({ z: -50 + 5 * cos(TAU * 2 * u), chest: -0.02 + 0.02 * sin(TAU * 2 * u), roll: 0.025 * sin(TAU * u), yawC: 0.03 * sin(TAU * u), tailY: 0.16 * sin(TAU * u + 1), tail: 0.12 }, gait(u, 88, 62, 0.62, 6), o || {}));
  MOVES.walk = loop(8, 1, (u) => walk(u, { neck: -0.13 + 0.03 * sin(TAU * 2 * u), jaw: -0.45 }), { stride: 0.62 });
  // the gallop: hind and hind, a long flight, fore and fore, and gathered under; the back bends and opens
  MOVES.run = loop(8, 1, (u) => { const c = cos(TAU * (u - 0.3)), s = sin(TAU * (u - 0.3)); return S({ z: -66 + 26 * cos(TAU * 2 * (u - 0.32)), pitch: 0.02 + 0.11 * s, chest: -0.05 - 0.13 * c, neck: -0.12 + 0.08 * c, head: 0.42 + 0.03 * s, jaw: -0.18 - 0.1 * s, ear: -0.12, tail: -0.12 + 0.1 * s, tail2: -0.06, fL: foot(u, 0.52, 40, 205, 130, 0.3, 4), fR: foot(u, 0.64, 40, 205, 130, 0.3, 4), hL: foot(u, 0, 40, 190, 104, 0.3, 4), hR: foot(u, 0.12, 40, 190, 104, 0.3, 4), glow: 1.25, eyes: 1.2, heart: 0.55 }); }, { stride: 1.55 });
  const stalk = (u, o) => S(Object.assign({ z: -92 + 4 * cos(TAU * 2 * u), pitch: 0.03, chest: -0.07, neck: -0.17, head: 0.46, jaw: -0.3, ear: 0.2, tail: 0.22, roll: 0.03 * sin(TAU * u) }, gait(u, 74, 58, 0.66, 16), o || {}));
  MOVES.stalk = loop(8, 1, (u) => stalk(u), { stride: 0.52 });
  MOVES.paceL = loop(8, 1, (u) => stalk(u, { z: -70 + 4 * cos(TAU * 2 * u), yawC: 0.1, yawN: 0.52, yawH: 0.5, rollH: -0.12, neck: -0.1 }), { stride: 0.58 });
  MOVES.paceR = loop(8, 1, (u) => stalk(u, { z: -70 + 4 * cos(TAU * 2 * u), yawC: -0.1, yawN: -0.52, yawH: -0.5, rollH: 0.12, neck: -0.1 }), { stride: 0.58 });
  MOVES.hold = loop(6, 1.5, (u) => mixP(HOLD, S({ z: -84, chest: -0.1, neck: -0.23, head: 0.58, jaw: 0.08, ear: 0.6, fL: [30, 0, 0, 26], fR: [-34, 0, 0, 26], hL: [-26, 0, 0, 12], hR: [44, 0, 0, 12], glow: 1.05, eyes: 1.2 }), 0.5 - 0.5 * cos(TAU * u)));
  MOVES.crouch = mv(8, keys([[0, HOLD], [0.45, FLAT], [0.8, Object.assign({}, FLAT, { x: -44, z: -180, neck: -0.13, jaw: 0.1 })], [1, Object.assign({}, FLAT, { x: -60, z: -176, pitch: -0.05, head: 0.62, jaw: 0.16, glow: 1.8 })]]));
  const REACH = S({ x: 40, z: 30, pitch: 0.1, chest: 0.06, neck: 0.02, head: 0.3, jaw: 0.2, ear: -0.35, tail: -0.25, fL: [300, 190, -0.5, 14], fR: [250, 150, -0.35, 14], hL: [-250, 60, 1.1, 8], hR: [-200, 40, 1, 8], glow: 1.7, eyes: 1.4, heart: 0.8, air: 1 });
  MOVES.leap = mv(6, keys([[0, S({ z: -90, pitch: 0.2, head: 0.35, jaw: 0, fL: [150, 120, 0.3, 14], fR: [90, 90, 0.4, 14], hL: [-90, 0, 0.35, 8], hR: [-50, 0, 0.3, 8], glow: 1.5, heart: 0.8, ear: -0.2 })], [0.4, REACH], [0.75, Object.assign({}, REACH, { z: 16, pitch: -0.06, neck: -0.08, jaw: 0.24, fL: [310, 70, -0.1, 14], fR: [240, 40, 0, 14], hL: [-160, 130, 0.9, 8], hR: [-110, 110, 0.8, 8] })], [1, S({ z: -70, pitch: -0.12, chest: -0.1, head: 0.4, jaw: -0.1, fL: [140, 0, 0, 10], fR: [60, 0, 0.2, 10], hL: [40, 120, 0.3, 8], hR: [90, 100, 0.2, 8], glow: 1.2 })]]));
  MOVES.land = mv(5, keys([[0, S({ z: -120, pitch: -0.14, chest: -0.14, head: 0.45, fL: [120, 0, 0, 20], fR: [70, 0, 0, 20], hL: [60, 60, 0.2, 10], hR: [110, 40, 0.1, 10], glow: 1 })], [0.5, S({ z: -150, pitch: 0.02, chest: -0.12, neck: -0.25, head: 0.3, jaw: -0.5, fL: [90, 0, 0, 24], fR: [40, 0, 0, 24], hL: [70, 0, 0, 14], hR: [100, 0, 0, 14], glow: 0.5 })], [1, S({ glow: 0.5 })]]));
  // spent: it hangs its head and shakes itself together, thin and dim
  MOVES.round = mv(10, (u) => { const k = sin(PI * clamp(u / 0.8, 0, 1)), w = sin(u * TAU * 3.5) * k; return S({ z: -58 - 34 * k, chest: -0.07 * k, neck: -0.13 - 0.22 * k, head: 0.32 - 0.36 * k, jaw: -0.72, roll: 0.07 * w, yawC: 0.05 * w, yawN: 0.1 * w, rollH: 0.3 * w, tailY: -0.4 * w, ear: -0.2 + 0.3 * w, glow: 0.7 - 0.5 * k, eyes: 1 - 0.45 * k, fL: [-10, 0, 0, 16], fR: [-50, 0, 0, 16], hL: [-6, 0, 0, 8], hR: [30, 0, 0, 8] }); });
  MOVES.turned = mv(8, keys([[0, S({ z: -40, pitch: 0.1, jaw: 0.1, fL: [120, 90, 0, 10], fR: [60, 60, 0, 10], glow: 1.6 })], [0.25, S({ x: -40, z: -60, pitch: 0.2, roll: 0.5, chest: 0.12, neck: 0.3, head: -0.1, jaw: 0.24, yawN: 0.6, yawH: 0.4, rollH: 0.5, tailY: -0.8, fL: [150, 210, -0.4, 60], fR: [60, 130, 0.2, 10], hL: [-30, 30, 0.2, 40], hR: [80, 0, 0, 10], glow: 1.9, ear: -0.5 })], [0.6, S({ x: -20, z: -170, roll: 0.34, chest: -0.1, neck: -0.2, head: 0.1, yawN: 0.5, jaw: -0.2, fL: [70, 30, 0.2, 60], fR: [20, 0, 0, 0], hL: [30, 10, 0, 50], hR: [90, 0, 0, 0], glow: 0.6 })], [1, S({ z: -80, head: 0.2, glow: 0.6 })]]));
  // seized and shaken: down on it, and the head goes from side to side (four to a second)
  MOVES.worry = loop(8, 0.5, (u) => { const w = sin(TAU * u), a = Math.abs(cos(TAU * u)); return S({ x: -30, z: -128 + 10 * a, pitch: -0.08, chest: -0.17, neck: -0.36, head: 0.02, jaw: -0.98, yawC: 0.07 * w, yawN: 0.42 * w, yawH: 0.36 * w, rollH: 0.5 * w, roll: 0.06 * w, ear: 0.3 * w, tail: -0.35, tailY: -0.4 * w, fL: [86, 0, 0, 44], fR: [40, 0, 0, 44], hL: [-20, 0, 0, 14], hR: [40, 0, 0, 14], glow: 1.1 }); });
  MOVES.bite = mv(8, keys([[0, FLAT], [0.3, S({ x: 90, z: -56, pitch: 0.03, chest: 0.02, neck: 0.03, head: 0.36, jaw: 0.22, ear: -0.3, fL: [150, 60, -0.2, 16], fR: [90, 0, 0, 16], hL: [-90, 0, 0.4, 10], hR: [-40, 0, 0.2, 10], glow: 1.7, eyes: 1.3 })], [0.45, S({ x: 120, z: -70, neck: -0.05, head: 0.2, jaw: -0.98, ear: -0.3, fL: [170, 0, 0, 18], fR: [100, 0, 0, 18], hL: [-80, 0, 0.4, 10], hR: [-30, 0, 0.2, 10], glow: 1.5 })], [0.6, S({ x: 90, z: -84, neck: -0.16, head: 0.12, jaw: -0.95, yawN: 0.4, yawH: 0.35, rollH: 0.5, fL: [140, 0, 0, 20], fR: [80, 0, 0, 20] })], [0.75, S({ x: 60, z: -84, neck: -0.16, head: 0.12, jaw: -0.9, yawN: -0.4, yawH: -0.35, rollH: -0.5, fL: [100, 0, 0, 20], fR: [50, 0, 0, 20] })], [1, HOLD]]));
  // "flattened itself and shrank": the head goes under, the ears and tail down, and every voice in it shuts: the jaw with it
  MOVES.cringe = mv(6, keys([[0, HOLD], [0.35, S({ x: -80, z: -196, pitch: -0.05, chest: -0.1, neck: -0.34, head: 0.2, jaw: -1.02, yawN: 0.28, yawH: 0.3, rollH: 0.35, ear: -0.75, tail: 0.75, tail2: 0.5, fL: [60, 0, 0, 34], fR: [110, 0, 0, 34], hL: [66, 0, 0, 20], hR: [96, 0, 0, 20], glow: 0.18, eyes: 0.35 })], [1, S({ x: -96, z: -200, pitch: -0.05, chest: -0.1, neck: -0.36, head: 0.16, jaw: -1.02, yawN: 0.34, yawH: 0.34, rollH: 0.4, ear: -0.8, tail: 0.8, tail2: 0.55, fL: [50, 0, 0, 34], fR: [100, 0, 0, 34], hL: [60, 0, 0, 20], hR: [90, 0, 0, 20], glow: 0.12, eyes: 0.3 })]]));
  const flinch = (o) => mv(5, keys([[0, HOLD], [0.3, S(Object.assign({ x: -56, z: -60, pitch: 0.1, chest: 0.08, neck: 0.18, head: 0.05, jaw: 0.2, ear: -0.7, glow: 1.9, eyes: 0.5, fL: [30, 40, 0, 20], fR: [-20, 0, 0, 20] }, o))], [1, HOLD]]));
  MOVES.flinchBack = flinch({}); MOVES.flinchL = flinch({ yawC: -0.2, yawN: -0.5, yawH: -0.4, rollH: -0.4, roll: -0.16, tailY: 0.6 }); MOVES.flinchR = flinch({ yawC: 0.2, yawN: 0.5, yawH: 0.4, rollH: 0.4, roll: 0.16, tailY: -0.6 });
  MOVES.stagger = loop(8, 1.1, (u) => { const s = sin(TAU * u), c = cos(TAU * u); return S({ z: -96 + 8 * c, roll: 0.13 * s, chest: -0.08, neck: -0.24, head: 0.06, jaw: -0.55, yawN: 0.3 * c, rollH: 0.35 * s, ear: -0.5, tail: 0.4, tailY: -0.3 * s, fL: [20 + 30 * Math.max(0, s), 40 * Math.max(0, s), 0, 34], fR: [-20 + 30 * Math.max(0, -s), 40 * Math.max(0, -s), 0, 34], hL: [10, 0, 0, 22], hR: [40, 0, 0, 22], glow: 0.35 + 0.2 * c, eyes: 0.6 }); });
  // it rears off the blow, every scar at its brightest; then it is notes. The eyes and the open jaw hang there, still at it, and go last
  MOVES.death = mv(16, (u) => { const a = keys([[0, HOLD], [0.14, S({ x: -20, z: -20, pitch: 0.26, chest: 0.16, neck: 0.12, head: -0.12, jaw: 0.3, ear: -0.4, fL: [90, 190, -0.3, 20], fR: [40, 120, 0, 20], glow: 2, eyes: 1.5, heart: 1 })], [1, S({ x: -10, z: -30, pitch: 0.24, chest: 0.12, neck: 0.06, head: -0.08, jaw: 0.24, ear: -0.3, fL: [90, 170, -0.2, 20], fR: [40, 110, 0, 20], glow: 2, eyes: 1.4, heart: 1 })]])(u); a.burst = clamp((u - 0.1) / 0.9, 0, 1); a.air = 1; return a; });
  for (const k in MOVES) MOVES[k].name = k;
  const poseOf = (m, i) => { const M = MOVES[m]; return M.fn(M.n <= 1 ? 0 : i / (M.loop ? M.n : M.n - 1)); };
  if (typeof MOVES203 === 'undefined' || !MOVES203.engine || typeof Engine === 'undefined') return { MOVES, poseOf };

  // ---------------------------------------------------------------- the painting comes in
  const E = MOVES203.engine, SMALL = (() => { try { return !!(navigator.deviceMemory && navigator.deviceMemory <= 4); } catch (e) { return false; } })(), K = SMALL ? 0.25 : 0.33;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('figs232: ' + k, e); } catch (_) { /* no console */ } } };
  let rig = null, state = 'none'; const stats = { drawn: 0, ms: 0, turned: 0 };
  function given(px) { try { rig = HOUNDRIG232.make(HOUND232_MESH, px); state = 'ready'; } catch (e) { state = 'failed'; warnOnce('rig', e); } return !!rig; }
  function load() {
    if (state !== 'none') return; state = 'loading';
    try { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); given(g.getImageData(0, 0, c.width, c.height).data); } catch (e) { state = 'failed'; warnOnce('painting', e); } }; im.onerror = () => { state = 'failed'; }; im.src = 'img/hound232.png?v=1'; } catch (e) { state = 'failed'; }
  }
  // turned over, left for right: its other side
  function over(s) { const w = s.w, h = s.h, d = new Uint32Array(w * h), e = s.emit ? new Uint8Array(w * h) : null; for (let y = 0; y < h; y++) { const r = y * w; for (let x = 0; x < w; x++) { d[r + w - 1 - x] = s.data[r + x]; if (e) e[r + w - 1 - x] = s.emit[r + x]; } } stats.turned++; return Object.assign({}, s, { data: d, emit: e, _mask: e, cx: 1 - s.cx, _half: undefined }); }
  const OTHER = { paceL: 'paceR', paceR: 'paceL', flinchL: 'flinchR', flinchR: 'flinchL' };   // (turned over, a head turned left is a head turned right)
  const SIDED = /^(turned|cringe)$/;
  function paint(F, m, i, o) {
    if (!rig) return null; const t0 = performance.now();
    if (o > 4 && !SIDED.test(m)) { const s = E.getFrame(F, OTHER[m] || m, i, 8 - o, true); return s ? over(s) : null; }
    const s = rig.draw(poseOf(m, i), o * PI / 4, K); stats.drawn++; if (F.dye) F.dye(s); stats.ms += performance.now() - t0; return s;
  }

  // ---------------------------------------------------------------- what it is doing
  // its own fight says (js/fights225.js); the Longest Night's by its own clock (js/longnight17.js, e._ln); any other by the game's plain blow
  function doing(e) {
    const d = e.def || {}; if (d.own && typeof FIGHTS225 !== 'undefined' && FIGHTS225.of(e)) return FIGHTS225.show(e);
    if (e._ln) { const l = e._ln, W = 0.5; if (l.st === 'wind' && l.wind > 0) return { mv: 'crouch', u: clamp(1 - l.wind / W, 0, 1) }; }
    const M = e._m; if (e.s200 === 'wind' || e._p19wind) { if (!M.wT) M.wT = ANIM.T; return { mv: 'crouch', u: clamp((ANIM.T - M.wT) / 0.45, 0, 1) }; } M.wT = 0;
    if (e._atk > 0) return { mv: 'bite', u: clamp(0.25 + 0.75 * (1 - e._atk / 0.42), 0, 1) }; return null;
  }
  function choose(F, e, dt) {
    const M = e._m || (e._m = { mv: 'idle', t: 0, hurt0: 0, ph: 0 }); M.t += dt;
    if ((e._hurt || 0) > (M.hurt0 || 0) + 0.05) { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = sin(rel); M.flinch = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; M.flinchT = 0.34; } M.hurt0 = e._hurt || 0; if (M.flinchT > 0) M.flinchT -= dt;
    const O = doing(e), spd = e._spd || 0; let m, prog = null;
    if (O && O.mv && MOVES[O.mv]) { m = O.mv; prog = MOVES[m].loop ? null : clamp(O.u || 0, 0, 1); if (O.face != null) e.facing = O.face; }
    else if (e.stun > 0) m = 'stagger'; else if (M.flinchT > 0) { m = M.flinch; prog = 1 - M.flinchT / 0.34; }
    else if (spd > 0.25) m = spd > 1.7 ? 'run' : e.state === 'chase' ? 'stalk' : 'walk';
    else if (e.state === 'chase') m = M.mv === 'idle' || (M.mv === 'alert' && M.t < 0.4) ? 'alert' : 'hold'; else m = 'idle';
    if (m !== M.mv) { M.mv = m; M.t = 0; } const V = MOVES[m];
    if (prog == null) { if (V.stride) { M.ph = ((M.ph || 0) + (O && O.back ? -1 : 1) * spd * dt / (V.stride * (e.scale || 1) / 0.8)) % 1; prog = M.ph; } else { prog = V.loop ? (M.t / V.period + (O && O.ph || 0)) % 1 : clamp(M.t / (V.period || 0.4), 0, 1); if (E.reduced() && V.loop) prog = 0; } if (prog < 0) prog += 1; }
    return { mv: m, i: V.loop ? Math.floor(prog * V.n) % V.n : Math.round(prog * (V.n - 1)) };
  }

  // ---------------------------------------------------------------- the figures
  const FIGS = {};
  function kin(sprite, how) {
    const F = E.register({ key: 'hound232' + (how && how.name || ''), sprite, id: 'hound232', MOVES, REST: null, poseFn: () => () => null, DIE: 1.5, gone: true, keepLast: true, ready: () => state === 'ready' || (load(), false), choose: (e, dt) => choose(F, e, dt), dye: how && how.dye, dieAt: [1, 1],
      // where its teeth are, for the warnings (js/tells230.js)
      edge(e, m, z0, ZK) { void ZK; const a = Number.isFinite(e.facing) ? e.facing : 0, s = e.scale || 1, low = m && /crouch|hold|stalk|run/.test(m.mv) ? 0.27 : 0.42, p = (f, z) => [e.x + cos(a) * f * s, e.y + sin(a) * f * s, z0 + z * s, 1], tip = p(0.62, low); return { lines: [[p(0.44, low + 0.06), tip]], hands: [tip], mouth: tip, head: tip, scale: s, px: s / 160 }; } });
    F.from = (m, i, o) => paint(F, m, i, o); FIGS[sprite] = F; return F;
  }
  kin('hound');
  // the hounds of the Umbral Tiers, "whose wrong notes have been bleached white" (js/heights92.js)
  kin('p92_bleachhound', { name: 'white', dye(s) { const d = s.data; for (let i = 0; i < d.length; i++) { const c = d[i]; if (!(c >>> 24)) continue; const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255, l = Math.min(1, (r * 0.3 + g * 0.55 + b * 0.15) / 255), warm = r - b > 22 ? 0.45 : 0.9, k = 74 + 181 * Math.pow(l, 0.62); d[i] = (255 << 24 | (b + (k * 0.97 - b) * warm) << 16 | (g + (k * 0.985 - g) * warm) << 8 | (r + (k - r) * warm)) >>> 0; } } });
  setTimeout(load, 0);
  return { MOVES, poseOf, FIGS, kin, load, given, stats, ready: () => state === 'ready', get state() { return state; }, K, rig: () => rig, choose };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FIGS232;
if (typeof window !== 'undefined') window.FIGS232 = FIGS232;
