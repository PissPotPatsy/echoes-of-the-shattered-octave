// ============================================================
//  figs226a — Phase 226: the Unended Office, the Phantom Weaver and a Quiet, moving, for their own fights (js/unended226.js,
//  js/weaver226.js, js/quiet226.js), as sheets for js/moves221.js. Painting pixels: x right, y down. The paintings are the game's
//  own, as they were; the old attack pictures are not used. None of the three is built as a man is: each sets bones of its own
//  (rig.bones, js/paintfolk76.js; the bench is js/figs225b.js's). Every pose and timing is [PROPOSED].
//
//  The Unended Office is in no book; its office is (Book One, l.6044 to 6092; Book Two, Part Two, l.286, 288). "A mourning veil, a
//  broken bell for a head, a choir of small faces singing in its ribs" (js/coda.js). It goes over the floor and has no feet. Its
//  tatters hang round it in three rings, each of two lengths, and say what it is at: drawn in, streaming, spread, or lifted. The
//  faces sing by turns; all of them at once only when it is whole hearted about it. At half health the bell and the ribs crack
//  (js/enemy-fx.js keeps the moment, and throws the shards; the cracks themselves are cut into the figure here, so they stay in
//  their place whatever it does).
//    gone   0 to 0.26 the tatters draw in; to 0.9 it stands and draws; then the hands close. (1.2 s, 3 s, 0.4 s)
//    left   the bell turns to the other one, and an arm goes out to her. It holds its last picture. `walkleft`: going there
//    name   the four names, a stride to each quarter; the hands meet on the fourth, at 0.88
//    lower  bows and goes down through the floor.  rise: hands first, then the bell; it is out by 0.6
//    cover  arms wide by 0.7, the shroud hung from them; then it goes over
//    wait   the bell bowed by 0.16 of it, and from there one still picture.  close: everything lifts, to 0.6, and it hangs there
//
//  The Phantom Weaver is in no book either (Vol II, l.556: "It is weaving something"). It goes on its six lower legs, each foot
//  staying where it was put, and its hands never stop working: that is how it stands and how it walks.
//    draw   three pulls, hand over hand, out of its own chest; tie: back over the shoulder by 0.4, thrown by 0.6, and it holds
//    read   the thread taut under its hood, and it follows it along with a finger, a name to each half
//    shake  a fold of the robe taken and shaken loose; let go at 0.7.   grope: both hands lost in the robe, in three places
//
//  A Quiet: "the eye does with them what the ear does: it invents" (Book Two, Part One, l.121). The smoke-shadow the owner ruled
//  on 25 Dec, the same smoke folding downward: "It hung in the air over the chair for a moment, the way smoke hangs. Then it
//  settled." "Its fringe went over Bridie's shoulders and down, the way a shawl goes over a woman's shoulders" (Book Three, Part
//  Three, l.987, 991). It has no hands here, and nothing of it is ever raised to strike. The painting gives it its body; each
//  finished picture is then smoked over again from its own outline, by the painting's own rings and colours, thin at the edge.
//    settle comes down out of the air, late at the hem; lean: hangs over by 0.3, settles by 0.75, and then goes on (`leaning`)
//    pinned "it flinched along its whole length", and stays drawn in about the place; turn: the top first and the rest after
//    swell  fills and stands up; shrunk: "smaller, and colder, and finally slack" (it loops). Its size is the rules' (e.scale)
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.BENCH) (() => {
  const { make, BENCH } = MOVES221, { bench, PAGES, placed } = BENCH, E = MOVES203.engine, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0, dim = (c, k) => rgb((c & 255) * k, (c >>> 8 & 255) * k, (c >>> 16 & 255) * k);
  const noise = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const step = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, dseg = (x, y, a, b, c, d) => { const dx = c - a, dy = d - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a - dx * t, y - b - dy * t); };
  const ry = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], reduced = () => { try { return !!E.reduced(); } catch (e) { return false; } };
  // a piece that hangs straight down with its painted side to the front, turned to run along d with that side toward n
  const along = (d, n) => { const z = [-d[0], -d[1], -d[2]], k = dot(n, z); let y = [n[0] - z[0] * k, n[1] - z[1] * k, n[2] - z[2] * k]; if (Math.hypot(y[0], y[1], y[2]) < 1e-3) y = Math.abs(z[2]) < 0.9 ? [-z[0] * z[2], -z[1] * z[2], 1 - z[2] * z[2]] : [0, 1, 0]; y = nrm(y); const x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  // a limb of the painting from A to B, r wide on each side, cut out upright; it turns about A. depth: how thick for its width; k: made larger
  const limb = (B, name, A, Z, r, o = {}) => { const k = o.k || 1, e = o.e == null ? 2 : o.e, L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), ux = (Z[0] - A[0]) / L, uy = (Z[1] - A[1]) / L; B.cut(name, (2 * r + 1) * k, (L + 2 * e) * k, [(r + 0.5) * k, e * k], (x, y) => { const s = x / k - r - 0.5, t = y / k - e, X = A[0] + ux * t + uy * s, Y = A[1] + uy * t - ux * s; if (Math.abs(s) > r || (o.ok && !o.ok(X, Y, s, t, L))) return null; const c = B.at(X, Y); return c ? [o.dim ? dim(c, o.dim) : c, r * k * (o.depth || 0.8) * Math.sqrt(Math.max(0.05, 1 - (s / (r + 0.3)) ** 2))] : null; }, { back: 'mirror' }); return L * k; };
  // hands counted from the shoulders as they are in that pose: [out to its side, forward, up], and which way each elbow goes
  const HANDS = (F, q, r, l, pr, pl) => { const a = F.B, y = (q.fwd || 0) + sin(q.lean || 0) * a.torso, z = a.hipZ + cos(q.lean || 0) * a.torso - 3, h = (side, v) => [(q.sway || 0) + side * (a.shW + v[0]), y + v[1], z + v[2]], p = pr || [0.7, -0.5, -0.4], p2 = pl || p; l = l || r; return Object.assign({}, q, { wpn: F.HOLD(h(-1, r), [0, 0, -1], 0, [-p[0], p[1], p[2]]), armL: F.LEFT(h(1, l), p2) }); };
  // a move painted from a few poses, with its own clock (wv) running evenly under them, `rate` over the whole of it
  const seq = (F, num, n, rate, keys, x) => { const D = { NUM: ['lean', 'fwd', 'sway', 'twC', 'headPitch', 'headYaw', 'turn', 'sink'].concat(num), REST: F.REST }, K0 = keys.map(([u, q]) => [u, F.G(q)]), out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = MOVES203.poseAt({ keys: K0 }, u, D); q.wv = u * rate; for (const k in x && x.also || {}) q[k] = x.also[k](u, q); out.push([u, q]); } return Object.assign({ n, lin: true, keys: out }, x && x.set); };
  const run = (F, n, k, f, x) => { const keys = []; for (let i = 0; i <= k; i++) keys.push([i / k, F.G(f(i / k))]); return Object.assign({ n, lin: true, keys }, x || {}); };
  const LEGS = { legL: { a: 0, k: 0.04, f: 0 }, legR: { a: 0, k: 0.04, f: 0 } };

  // ================================================================ the Unended Office
  {
    const W0 = 93, H0 = 210, CX = 48, J = { root: [48, 112], neck: [48, 42], shR: [25, 60], shL: [71, 60], elbowR: [15, 98], elbowL: [81, 98], handR: [7, 125], handL: [88, 125], hipR: [40, 116], hipL: [56, 116], kneeR: [40, 160], kneeL: [56, 160], ankleR: [40, 206], ankleL: [56, 206] };
    const FACES = [[45, 59.5], [51, 65], [44.5, 67.5], [49.8, 72.5], [44.5, 76], [52.8, 79.5], [45.5, 84], [49.2, 91]];
    // the tatters: what they hang from, where (an angle round it, 90 the front; how high), how long, how wide
    const TAT = [], deg = PI / 180, hang = (on, list, y, len, w) => list.forEach((a, i) => TAT.push({ on, a: a * deg, y: y + 5 * sin(i * 2.7 + y), len: len + 4 * sin(i * 1.9), w: w + 0.7 * sin(i * 3.1) }));
    hang('top', [178, 2, 208, -28, 236, -56, 262, 290, 146, 34], 55, 38, 5.6); hang('mid', [160, 20, 186, -6, 214, -34, 244, -64, 272], 96, 42, 6.2); hang('hem', [20, 54, 90, 126, 160, 192, 220, 250, 282, 312, 348], 146, 40, 6);
    for (const s of ['R', 'L']) { TAT.push({ on: 'armU' + s, at: 0.4, len: 24, w: 4.4 }, { on: 'armU' + s, at: 0.95, len: 26, w: 4.8 }, { on: 'armF' + s, at: 0.45, len: 19, w: 3.8 }); }
    const FROM = [[31, 122], [64, 120], [39, 128], [60, 150], [25, 128], [71, 128], [35, 150], [52, 152], [68, 165]];
    let B = null, GLOW = new Set(), M0 = null;
    function touch(m) {
      B = bench(m, CX, H0); M0 = m; GLOW = new Set(); const { cut, at, near, own, deep } = B, lit = (n) => GLOW.add(m.parts.findIndex((P) => P.name === n));
      const hw = (y) => (y < 3.5 ? 4 : y < 6 ? 5.5 : 7.2 + (y - 6) * 0.33), bone = (x, y) => Math.min(dseg(x, y, 13, 106, 7, 125), dseg(96 - x, y, 13, 106, 7, 125)) < 4.6 || (y > 119 && Math.min(dseg(x, y, 7, 124, 5.5, 149), dseg(95 - x, y, 7, 124, 5.5, 149)) < 9);
      const upper = (x, y) => Math.min(dseg(x, y, 24, 62, 15, 98), dseg(96 - x, y, 24, 62, 15, 98)) < 9 && y > 53;
      own((x, y) => {
        if (y < 34.5) return Math.abs(x - 48) < hw(y) ? 'head' : null; const side = x < 48 ? 'R' : 'L';
        if ((x < 16 || x > 80) && y > 103 && bone(x, y)) return 'armF' + side; if (x > 29.5 && x < 66.5 && y < 114) return 'torso'; if (y < 57 && x > 21 && x < 75) return 'torso'; if (y < 104 && upper(x, y)) return 'armU' + side; return null;
      });
      const oval = (x, y, half, k) => half * k * Math.sqrt(Math.max(0.04, 1 - ((x - CX) / (half + 1)) ** 2));
      // (from the side: a hollow back at the ribs, deepest at the breast)
      deep(/^torso$/, (x, y) => oval(x, y, y < 57 ? 20 + (y - 34) * 0.3 : 21, (y < 50 ? 0.66 + (y - 34) * 0.0075 : 0.78 - (y - 50) * 0.002))); deep(/^head$/, (x, y) => oval(x, y, hw(y), 0.98)); deep(/^armU/, (x, y) => 6.5 * Math.sqrt(Math.max(0.06, 1 - (Math.min(dseg(x, y, 24, 62, 15, 98), dseg(96 - x, y, 24, 62, 15, 98)) / 9.2) ** 2))); deep(/^armF/, () => 2.1);
      for (const P of m.parts) if (!P.off) P.o = P.name === 'torso' ? { back: 'cloth' } : P.name === 'head' ? { back: 'from', from: [36, 13, 44, 28] } : { back: 'mirror' };
      cut('drapeR', 28, 44, [14, 8], (x, y) => { x += 2; y += 84; const c = at(x, y); return c && Math.abs(x - 18) < 11.5 - Math.max(0, y - 98) * 0.24 - 4 * noise(Math.floor(y / 2), 3) && !(y > 103 && x < 16 && bone(x, y)) ? [c, 2.6] : null; }, null, true); cut('drapeL', 28, 44, [15, 8], (x, y) => { x += 66; y += 84; const c = at(x, y); return c && Math.abs(x - 78) < 11.5 - Math.max(0, y - 98) * 0.24 - 4 * noise(Math.floor(y / 2), 4) && !(y > 103 && x > 80 && bone(x, y)) ? [c, 2.6] : null; }, null, true);
      cut('coreA', 62, 58, [31, 6], (x, y) => { x += 17; y += 104; const c = near(x, y, 48); return c && Math.abs(x - 48) < 26 + (y - 104) * 0.08 ? [c, oval(x, y, 27 + (y - 104) * 0.08, 0.5 + 0.14 * step(y, 106, 140))] : null; }, { back: 'cloth' });
      cut('coreB', 70, 60, [35, 6], (x, y) => { x += 13; y += 150; const c = at(x, y); return c && (x > 17 || y > 158) ? [c, oval(x, y, 33, 0.6) * (1 - 0.35 * step(y, 170, 209)) * (0.86 + 0.28 * noise(Math.floor(x / 5), Math.floor(y / 9)))] : null; }, { back: 'cloth' }, true);
      // the tatters: leaves of the same cloth, frayed, with a lilac thread along the edge
      TAT.forEach((t, i) => { const [sx, sy] = FROM[i % FROM.length], half = t.len / 2, leaf = (x, y) => { const u = y / t.len, w = t.w * (0.62 + 0.38 * sin(PI * Math.min(1, 0.15 + u * 1.3))) * (1 - Math.max(0, u - 0.35) ** 2 * 2.1) * (0.8 + 0.36 * noise(Math.floor(y / 1.5), i * 7)); const s = x - 1.4 * sin(u * 4 + i) * u; if (Math.abs(s) > w || u > 1) return null; const c = near(sx + s, sy + (y % 34), 48) || rgb(40, 34, 40), e = Math.abs(s) > w - 0.8 && noise(Math.floor(y), i) > 0.3; return [e ? rgb(98 - 20 * u, 82 - 18 * u, 108 - 14 * u) : dim(c, 1.12), 0.9]; };
        cut('ta' + i, 2 * t.w + 3, half + 3, [t.w + 1.5, 1.5], (x, y) => leaf(x - t.w - 1.5, Math.max(0, y - 1.5))); cut('tb' + i, 2 * t.w + 3, half + 2, [t.w + 1.5, 1.5], (x, y) => leaf(x - t.w - 1.5, y - 1.5 + half)); });
      // the shroud: a sheet of it to each arm, only there while it is spread
      for (const s of ['R', 'L']) cut('wing' + s, 62, 84, [s === 'R' ? 61 : 1, 2], (x, y) => { const a = s === 'R' ? 61 - x : x, end = 62 + 14 * noise(Math.floor(a / 3), 5) - a * 0.18 + (Math.floor(a / 9) % 2) * 7; if (y > end || y < 1.5 + 5 * sin(PI * clamp(a / 60, 0, 1)) + 2 * noise(Math.floor(a / 2), 9)) return null; const c = near(22 + (a * 0.86) % 52, 118 + y, 48); return c ? [dim(c, y > end - 1.2 ? 1.7 : 1), 1] : null; }, { back: 'mirror' });
      // its choir: the painting's own small faces, and each again with its mouth open
      FACES.forEach(([fx, fy], i) => { cut('fs' + i, 8, 10, [4, 5], (x, y) => { const c = at(x + fx - 4, y + fy - 5); return c && Math.hypot((x - 4) / 3, (y - 5) / 4.4) < 1 ? [c, 1.6] : null; });
        cut('fo' + i, 9, 13, [4.5, 6.5], (x, y, X, Y) => { const u = (x - 4.5) / 3.6, v = (y - 6.5) / 5.6, r = Math.hypot(u, v); if (r > 1) return null; if (Math.hypot((x - 4.5) / 1.35, (y - 8.9) / 2.3) < 1 || Math.hypot((Math.abs(x - 4.5) - 1.7) / 0.85, (y - 5) / 0.75) < 1) return [rgb(14, 9, 12), 1.8]; const l = 1.04 - 0.5 * r * r - 0.14 * v + 0.1 * (noise(X, Y + i * 13) - 0.5); return [rgb(178 * l, 158 * l, 152 * l), 1.8]; }); lit('fo' + i); });
      // what goes when it is half done: down the bell from the slit, and out across the ribs. In two stages
      const line = (sd, x, y, a, n, w) => { const L = []; for (let i = 0; i < n; i++) { a += (noise(i, sd) - 0.5) * 1.5; const x1 = x + cos(a) * 3.4, y1 = y + sin(a) * 3.8; L.push([x, y, x1, y1, w * (1 - 0.6 * i / n)]); x = x1; y = y1; } return L; };
      const CR = [[...line(3, 48, 49, 1.6, 9, 0.8), ...line(9, 47, 63, 2.7, 5, 0.6), ...line(11, 49, 63, 0.3, 5, 0.6)], [...line(3, 48, 49, 1.6, 17, 1), ...line(9, 47, 63, 2.7, 6, 0.8), ...line(11, 49, 63, 0.3, 6, 0.8), ...line(17, 49, 80, 2.5, 6, 0.7), ...line(23, 49, 84, 0.7, 6, 0.7), ...line(31, 46, 52, -2.7, 6, 0.6), ...line(37, 50, 52, -0.4, 6, 0.6)]], CH = [[...line(41, 47, 18, 2.5, 4, 0.7)], [...line(41, 47, 18, 2.5, 6, 0.8), ...line(47, 50, 12, 0.7, 6, 0.8), ...line(53, 46, 8, 2.2, 5, 0.6), ...line(59, 50, 24, 0.3, 4, 0.7)]];
      for (const k of [0, 1]) { const crack = (n, w, h, x0, y0, L, th, px, py) => { cut(n, w, h, [px - x0, py - y0], (x, y) => { x += x0; y += y0; if (!at(x, y)) return null; let d = 9; for (const [a, b, c, e, r] of L) d = Math.min(d, dseg(x, y, a, b, c, e) / r); return d < 1 ? [rgb(206, 188, 250), th(x, y) + 0.9] : null; }); lit(n); }; crack('ct' + k, 42, 72, 27, 44, CR[k], (x, y) => oval(x, y, 21, y < 57 ? 0.74 : 0.78 - (y - 50) * 0.002), 48, 112); crack('ch' + k, 32, 34, 32, 1, CH[k], (x, y) => oval(x, y, hw(y), 0.98), 48, 42); }
    }
    const NUM = ['wv', 'sing', 'inn', 'out', 'up', 'trail', 'wing', 'over', 'cr', 'apart', 'burst', 'bell', 'puddle'];
    function bones(T, P, c) {
      const { K, add, mv, mm, rz, rx } = c, V = B.V, w = P.wv || 0, inn = P.inn || 0, out = P.out || 0, up = P.up || 0, trail = P.trail || 0, burst = P.burst || 0, tor = T.torso, hd = T.head, lean = P.lean || 0, wing = P.wing || 0, swing = P.over || 0;
      const put = (n, R, at, fray) => { const q = B.CUT[n]; if (q && !(fray >= 1)) T[n] = { R, c: at, j0: q.j0, fray: fray || 0 }; };
      // at the last the bell lies over in the heap
      if (P.bell) { const b = P.bell; T.head = { R: mm(rz(0.62 * b), mm(rx(-0.5 * b), hd.R)), c: add(hd.c, [7 * b * K, 9 * b * K, -15 * b * K]), j0: hd.j0 }; }
      const RA = mm(rz((P.twC || 0) * 0.5), mm(rx(-0.35 * lean - 0.24 * trail + 0.02 * sin(w)), ry(0.025 * sin(w - 0.6)))), wa = placed(c, tor, V(48, 110)), RB = mm(rz((P.twC || 0) * 0.3), mm(rx(-0.3 * lean - 0.62 * trail + 0.05 * sin(w - 1.1)), ry(0.05 * sin(w - 1.7)))), wb = add(wa, mv(RA, [0, 0, -46 * K])), torn = P.apart || 0;
      put('coreA', RA, wa, torn * 0.5); put('coreB', RB, wb, torn * 0.7); if (torn) T.torso = Object.assign({}, tor, { fray: torn * 0.3 });
      const front = (x, y, f) => add(placed(c, tor, V(x, y)), mv(tor.R, [0, f * K, 0])), sing = P.sing || 0;
      FACES.forEach(([x, y], i) => { const open = sing > 0 && sin(w * 1.7 + i * 2.3) > 1 - 2 * sing, go = burst, at = front(x, y, 14.6 - Math.abs(x - 48) * 0.35 + 34 * go), d = (i * 5) % 8; at[0] += go * 46 * K * cos(d * 0.8); at[2] += go * K * (30 + 40 * sin(d * 0.8 + 0.4)); put((open ? 'fo' : 'fs') + i, mm(tor.R, mm(rx(open ? -0.14 : 0), ry(0.1 * sin(w + i)))), at, Math.max(0, go * 1.7 - 0.7)); });
      const cr = P.cr || 0; if (cr) { const k = cr > 1.5 ? 1 : 0; put('ct' + k, tor.R, tor.c, torn); put('ch' + k, T.head.R, T.head.c); }
      const lineOf = (s) => { const e = T['armU' + s], f = T['armF' + s], a = e.c, b = f.c, h = placed(c, f, V(...J['hand' + s])); return { a, b, h }; }, AR = { R: lineOf('R'), L: lineOf('L') };
      for (const s of ['R', 'L']) { const A = AR[s], sg = s === 'R' ? -1 : 1, d = nrm(c.sub(A.b, A.a)); put('drape' + s, along(nrm([d[0] * 0.18 + sg * 0.12 * out, d[1] * 0.25 - trail * 0.5, -1]), nrm([0.2 * sg, 1, 0])), A.b, torn);
        if (wing >= 0.5) {   // the sheet runs from the shoulder out along the arm; thrown over, it hangs from both hands before it, from the middle out
          const from = mix(A.a, mix(mix(AR.R.h, AR.L.h, 0.5), A.h, 0.02), swing), o2 = nrm(mix(nrm(c.sub(A.h, A.a)), [sg, 0, -0.06], swing)), x = [o2[0] * sg, o2[1] * sg, o2[2] * sg], ph = 0.07 * sin(w * 1.3 + (sg > 0 ? 1 : 0)) + 0.16 * swing, dn = [0.05 * sin(w + sg), sin(ph), -cos(ph)], kk = dot(dn, x), z = nrm([kk * x[0] - dn[0], kk * x[1] - dn[1], kk * x[2] - dn[2]]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
          put('wing' + s, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], from, 0); } }
      const heart = front(48, 76, 20);
      TAT.forEach((t, i) => {
        let at, o; const sd = sin(i * 2.4), arm = t.at != null, half = t.len / 2 * K;
        if (arm) { const s = t.on.slice(-1), A = AR[s], p = t.on[3] === 'U' ? [A.a, A.b] : [A.b, A.h]; at = mix(p[0], p[1], t.at); at = [at[0], at[1] + (i % 2 ? -2 : 2) * K, at[2]]; o = nrm([s === 'R' ? -0.5 : 0.5, i % 2 ? -0.5 : 0.6, 0]); }
        else { const rxx = (t.on === 'top' ? 22 : t.on === 'mid' ? 21 : 27) * K, ryy = (t.on === 'top' ? 15 : t.on === 'mid' ? 17 : 19) * K, l = [cos(t.a), sin(t.a), 0]; let R, b; if (t.on === 'hem') { R = RA; b = add(wa, mv(RA, [l[0] * rxx, l[1] * ryy, (110 - t.y) * K])); } else { R = tor.R; b = add(placed(c, tor, V(48, t.y)), mv(R, [l[0] * rxx, l[1] * ryy, 0])); } at = b; o = mv(R, nrm(l)); }
        const stays = i % 5 < 2, loose = burst && !stays ? clamp(burst * 1.5 - ((i * 7) % 10) / 20, 0, 1) : 0; if (loose >= 1) return; if (loose) at = [at[0] + (o[0] * 40 + 14 * sd) * loose * K, at[1] + o[1] * 40 * loose * K, at[2] + (54 + 26 * sd) * loose * K];
        if (at[2] < 0) return;
        // the way in: from the front straight to the ribs, from behind round the nearer side
        const toHeart = nrm(c.sub(heart, at)), side = o[0] < 0 ? -1 : 1, IN = t.on === 'hem' ? nrm([-0.35 * o[0], 0.12 - 0.3 * o[1], -1]) : o[1] > 0.25 || arm ? toHeart : nrm([side * (0.5 + 0.5 * o[1]) * 0.45, 0.95, t.on === 'mid' ? 0.55 : -0.25]);
        let nn = o;
        for (let k = 0; k < 2; k++) {
          const wv = sin(w * (1 + 0.5 * inn) + i * 1.7 - k * 1.25), wx = cos(w + i * 2.3 - k * 1.1), fl = 0.13 + 0.1 * k + 0.12 * inn; let d = [o[0] * (0.16 + 0.1 * k) + wx * 0.07, o[1] * (0.16 + 0.1 * k) - trail * (0.45 + 0.5 * k), -1];
          const ou = out * (t.on === 'hem' ? 0.5 : t.on === 'mid' ? 0.7 : 1); if (ou) d = mix(d, arm ? [o[0] * 0.5, o[1] * 0.5, -1] : k ? [o[0] * 0.55 + 0.2 * sd, o[1] * 0.4, -0.75] : [o[0] * 1.05, o[1] * 0.8, 0.02 + 0.22 * sd], ou); if (up) d = mix(d, [o[0] * (0.75 - 0.35 * k) + 0.15 * sd, o[1] * (0.7 - 0.3 * k), 0.9 + 0.5 * k], up); if (inn) d = mix(d, IN, inn * (0.82 + 0.16 * k)); if (loose) d = mix(d, [0.6 * wx, 0.4 * wv, 1], loose);
          d = nrm([d[0] + o[0] * wv * fl, d[1] + o[1] * wv * fl + 0.05 * wx, d[2] + wv * fl * 0.5 * (inn + up)]);
          if (at[2] + d[2] * half < 1.5 * K) { const z = clamp((1.5 * K - at[2]) / half, -0.98, 0.98), f = Math.hypot(d[0], d[1]) || 1, g = Math.sqrt(1 - z * z); d = [(d[0] || o[0]) / f * g, (d[1] || o[1]) / f * g, z]; if (P.puddle) nn = [0, 0, 1]; }
          put((k ? 'tb' : 'ta') + i, along(d, nn), at, loose * loose); at = add(at, [d[0] * half, d[1] * half, d[2] * half]);
        }
      });
    }
    const crackOf = (e) => { try { if (typeof ENEMY_FX === 'undefined' || GFX.enemyFx === false || e.kind !== 'enemy') return ''; const p = ENEMY_FX.phaseOf(e); return p === 2 || (p === 1 && (e._fxT || 0) > 0.55) ? 'Cb' : p === 1 ? 'Ca' : ''; } catch (err) { return ''; } };
    const F0 = make({ key: 'requiem', sprite: 'requiem', w: W0, h: H0, cx: CX, J, hipZ: 94, grip: [7, 125, 7, 140], sits: true, die: 3.8, faces: true, num: NUM, barrel: {}, states: { Ca: { cr: 1 }, Cb: { cr: 2 } }, state: crackOf, onDeath: (g, e) => { if (e) g.m203as = 'deathCb'; },
      parts: [['torso', 'torso', [[48, 40, 48, 110, 20]], { cap: 17 }], ['head', 'head', [[48, 4, 48, 30, 12]], { cap: 17 }], ['armUR', 'armUR', [[24, 62, 15, 98, 8]], { cap: 7 }], ['armFR', 'armFR', [[13, 106, 6, 148, 6]], { cap: 3 }], ['armUL', 'armUL', [[72, 62, 81, 98, 8]], { cap: 7 }], ['armFL', 'armFL', [[83, 106, 90, 148, 6]], { cap: 3 }]],
      ghosts: [], over: PAGES(4), touch, rig: { bones, isle: 60, emit: (r, g, b, x, y) => { if (!M0 || x < W0 * 2) return false; const o = M0.owner[y * M0.W + x]; return GLOW.has(o) && r > 84; } },
      guard: (F) => { Object.assign(F.STILL, { sink: -2 }); return HANDS(F, Object.assign({ twC: 0, lean: 0.03, headPitch: 0.05, sink: -2 }, LEGS), [16, 6, -64]); },
      moves(F) {
        const mk = (n, rate, keys, x) => seq(F, NUM, n, rate, keys, x), H = (q, r, l, pr, pl) => HANDS(F, q, r, l, pr, pl), OUT = [0.75, -0.35, -0.55], UPP = [0.8, -0.3, -0.2], REST = H({ sing: 0.35, lean: 0.03, headPitch: 0.05, sink: -2 }, [16, 6, -64]);
        const drift = (n, period, o, r, l) => run(F, n, 8, (u) => { const s = sin(u * 2 * PI), k = cos(u * 2 * PI); return H(Object.assign({ wv: u * 2 * PI, sing: 0.35, lean: 0.03 + 0.012 * s, headPitch: 0.05 + 0.02 * k, sink: -3 - 2 * s }, typeof o === 'function' ? o(u) : o), r ? r(u) : [16 + s, 6 + s, -64 + k], l && l(u)); }, { loop: true, period });
        const GON = (o, r) => H(Object.assign({ inn: 1, sing: 0.7, lean: 0.06, headPitch: 0.16, sink: -5 }, o), r || [13, 40, -26], null, OUT), SHUT = H({ inn: 0.55, sing: 1, lean: 0.24, fwd: 6, headPitch: 0.3, sink: 0 }, [-19, 47, -26], [-19, 47, -24], OUT);
        // the naming: a stride to each name, longer each time, and lifted at the top of it; the hands come nearer to one another with every one
        const NAME = [[0, H({ sing: 0.2, headPitch: 0.1 }, [16, 8, -60])]]; for (let i = 0; i < 4; i++) { const a = [18, 12, 6, 0][i], up = H({ sing: 1, sink: -8 - 3 * i, lean: -0.04, headPitch: -0.2 - 0.04 * i, trail: 0.35, out: 0.12 }, [a + 6, 26 + 5 * i, -34 + 7 * i], null, OUT), down = H({ sing: 0.1, sink: 3 + i, lean: 0.16 + 0.03 * i, fwd: 6 + i, headPitch: 0.2, trail: 0.75 }, [a, 34 + 4 * i, -36 + 5 * i], null, OUT); if (i < 3) NAME.push([(i + 0.42) / 4, up], [(i + 0.9) / 4, down]); else NAME.push([0.82, H({ sing: 1, sink: -18, lean: -0.1, headPitch: -0.36, out: 0.35 }, [22, 34, 6], null, UPP)], [0.88, SHUT], [1, SHUT]); }
        const BOW = H({ sing: 0, lean: 0.38, headPitch: 0.62, sink: 4 }, [4, 22, -56]), GONE = H({ lean: 0.2, headPitch: 0.5, sink: 236, puddle: 1 }, [4, 20, -40]);
        const REACH = H({ sing: 0.5, sink: 150, headPitch: -0.3, puddle: 1 }, [2, 10, 58], [6, 14, 52], [0.9, 0, 0.1]), BURST = H({ sing: 1, sink: -6, headPitch: -0.3, out: 0.35, up: 0.25 }, [26, 22, 34], [28, 22, 30], UPP);
        const WIDE = (o) => H(Object.assign({ sing: 0.8, wing: 1, out: 0.75, sink: -16, headPitch: -0.16, lean: -0.05 }, o), [46, 4, 6], [46, 4, 10], [0.2, -0.8, -0.5]), OVER = H({ sing: 1, wing: 1, over: 1, out: 0.6, sink: -12, headPitch: 0.1, lean: 0.2, fwd: 6 }, [10, 50, 30], [10, 50, 30], [0.8, -0.3, 0.2]);
        const HARK = (o) => H(Object.assign({ sing: 0, lean: 0.3, headPitch: 0.78, sink: 5 }, o), [3, 13, -62]), LIFT = H({ sing: 1, up: 1, sink: -26, lean: -0.1, headPitch: -0.42, out: 0.25 }, [34, 6, 2], [36, 6, -2], OUT);
        const still = (mv, from) => { mv.same = mv.keys.map(([u], i) => (u >= from ? Math.ceil(from * (mv.n - 1)) : i)); return mv; };   // (one and the same picture: it is stock still)
        const flinch = (o) => F.pose(4, [[0, F.G({ sing: 0.3 })], [0.35, F.G(Object.assign({ wv: 1.2, sing: 1, out: 0.3 }, o))], [1, F.G({ wv: 2, sing: 0.3 })]]);
        const FLY = H({ sing: 1, up: 0.9, out: 0.4, sink: -20, headPitch: -0.5, lean: -0.12 }, [40, 6, 18], [42, 6, 14], UPP), HEAP = H({ sing: 0, burst: 1, apart: 0.12, bell: 1, sink: 142, lean: 0.3, headPitch: 0.2, puddle: 1 }, [22, 26, -13], [30, 8, -14], [0.8, 0.2, 0.6]);
        return {
          idle: drift(8, 4.4), ready: drift(8, 3.4), alert: F.pose(3, [[0, F.G({ sing: 0.35 })], [1, F.G({ wv: 0.5, sing: 0.35 })]]), walk: drift(8, 1, { trail: 0.7, lean: 0.11 }),
          gone: mk(26, 26, [[0, REST], [0.26, GON({ sink: -9, headPitch: -0.05 }, [24, 34, -12])], [0.34, GON()], [0.62, GON({ sway: 1.5 }, [15, 42, -23])], [0.88, GON({ sink: -7 }, [17, 44, -20])], [0.95, SHUT], [1, SHUT]]),
          left: mk(10, 5, [[0, REST], [0.55, H({ sing: 0.6, headYaw: 1.05, headPitch: 0.02, lean: 0.02, sink: -4 }, [15, 6, -64], [15, 8, -62])], [1, H({ sing: 0.6, headYaw: 1.2, headPitch: 0.1, twC: 0.4, lean: 0.06, sway: 3, sink: -4, trail: 0.2 }, [13, 0, -64], [34, 34, -18], null, OUT)]]),
          walkleft: drift(8, 1, { trail: 0.7, lean: 0.13, sing: 0.6, headPitch: 0.12 }, (u) => [14, 2, -64], (u) => [10 + 2 * sin(u * 2 * PI), 50, -16]),
          name: mk(34, 22, NAME), lower: mk(14, 7, [[0, REST], [0.28, BOW], [0.4, Object.assign({}, BOW, { sink: 10, puddle: 1 })], [1, GONE]]),
          rise: mk(16, 9, [[0, Object.assign({}, REACH, { sink: 236 })], [0.24, REACH], [0.6, BURST], [0.76, BURST], [1, REST]]),
          cover: mk(24, 13, [[0, REST], [0.32, WIDE({ wing: 0.45, out: 0.4, sink: -9 })], [0.66, WIDE()], [0.74, WIDE({ sink: -18 })], [0.88, OVER], [1, OVER]]),
          wait: still(mk(20, 0.8, [[0, REST], [0.158, HARK()], [1, HARK()]]), 0.158),
          close: mk(24, 11, [[0, HARK()], [0.2, H({ sing: 0.6, up: 0.3, sink: -6, headPitch: -0.1 }, [20, 8, -40], null, OUT)], [0.6, LIFT], [0.85, LIFT], [1, H({ sing: 0.7, up: 0.7, sink: -16, headPitch: -0.24 }, [26, 8, -24], null, OUT)]]),
          flinchBack: flinch({ lean: -0.16, headPitch: -0.25, trail: -0.4 }), flinchL: flinch({ sway: -6, twC: 0.3, headYaw: 0.3 }), flinchR: flinch({ sway: 6, twC: -0.3, headYaw: -0.3 }),
          stagger: run(F, 8, 8, (u) => { const s = sin(u * 2 * PI); return H({ wv: u * 2 * PI, sing: 0.2, sink: 6, lean: 0.18 + 0.03 * s, sway: 3 * s, headPitch: 0.45, headYaw: 0.25 * s }, [10, 10, -62]); }, { loop: true, period: 2.2 }),
          // "eleven hundred years of funeral offices come out of it at once" (js/coda.js); and then there is a bell, and some cloth
          death: mk(26, 15, [[0, F.G({ headPitch: -0.2, sing: 1 })], [0.22, FLY], [0.34, Object.assign({}, FLY, { burst: 0.15 })], [0.6, Object.assign({}, FLY, { burst: 1, sink: -6, apart: 0.06, headPitch: -0.2 })], [0.88, HEAP], [1, HEAP]]),
        };
      },
      LT: { title: 'What the Office was sung in', lead: 'A bell, cracked from the lip to the crown, and a heap of mourning cloth. You lift the cloth. There are no faces in it.', empty: 'A cracked bell, and a heap of cloth. It is quiet.', label: 'A cracked bell in a heap of cloth (search)' } });
    // js/enemy-fx.js throws its shards from the picture it was shown: that is this one now. (And its shiver, which js/moves203.js stills)
    if (typeof animDirectionalSprite === 'function' && typeof ENEMY_FX !== 'undefined') { const _dir = animDirectionalSprite; animDirectionalSprite = function (e) { const r = _dir.apply(this, arguments); try { if (r && r.sprite && e && e.type === 'requiem' && e.kind === 'enemy' && E.onF(F0.fig) && e._m203) { if (GFX.enemyFx !== false && ENEMY_FX.phaseOf(e) === 1) { e._fxBase = r.sprite; e._fxFlip = false; e.animSkew = reduced() ? 0 : 0.035 * (1 - Math.min(1, e._fxT || 0)) * sin((ANIM.T || 0) * 58); } } } catch (err) { /* the picture as it is */ } return r; }; }
  }
})();
