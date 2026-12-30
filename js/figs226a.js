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
//  (u is the act's own time, 0 to 1, over the lengths js/unended226.js gives them)
//    gone   (Phase 228) it bows its bell over its two hands, and they go down, low before it, to the floor; and then they go round and round in
//           the air over it, as over the edge of something, for as long as it sings (`going`)
//    left   the bell leads and the body follows it round, whichever way she is (`leftB` is the other way about). Going there is `walkleft`. No
//           mouth in its ribs is open: it is going to hers
//    away   (Phase 228) its bell goes down and its hands hang, with every mouth shut, in the second it takes to turn its back; and then one still picture
//    name   (Phase 228) one pillar of the four, and the same for each: up into the name, and gone, leaning, its hands trailing out behind it; there
//           with its arms wide on both sides of the pillar, and then together round it (B.there and B.shut, js/unended226.js)
//    lower  bows to 0.4, and is gone by 0.66.   rise: hands first; it is out at 0.3
//    cover  arms wide by 0.27, the shroud hung from them; by 0.52 it is over, and hangs there to 0.91
//    wait   the bell bowed by 0.1 of it, and from there one still picture. `lifts`: the once, when Lyra has sung the coda, everything lifts first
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
//    settle hangs over you by 0.4, and comes down by the end.   lean: it lies closer; and then goes on for as long as you let it (`leaning`)
//    swell  the same, filling and filling (it goes round).   pinned: "It flinched along its whole length", drawn off, and held in the place
//    turn   the top goes first and the rest comes round after it (`turnB` the other way).   shrunk: small, flat and slack (it goes round)
//  Its size is the rules' (e.scale).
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
  const limb = (B, name, A, Z, r, o = {}) => { const k = o.k || 1, e = o.e == null ? 2 : o.e, L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), ux = (Z[0] - A[0]) / L, uy = (Z[1] - A[1]) / L; B.cut(name, (2 * r + 1) * k, (L + 2 * e) * k, [(r + 0.5) * k, e * k], (x, y) => { const s = x / k - r - 0.5, t = y / k - e, X = A[0] + ux * t + uy * s, Y = A[1] + uy * t - ux * s; if (Math.abs(s) > r || (o.ok && !o.ok(X, Y, s, t, L))) return null; const c = B.at(X, Y); return c ? [o.dim ? dim(c, o.dim) : c, r * k * (o.depth || 0.8) * Math.sqrt(Math.max(0.05, 1 - (s / (r + 0.3)) ** 2)) * (o.thin ? 1 - t / L * 0.75 : 1)] : null; }, { back: 'mirror' }); return L * k; };
  // hands counted from the shoulders as they are in that pose: [out to its side, forward, up], and which way each elbow goes
  const HANDS = (F, q, r, l, pr, pl) => { const a = F.B, y = (q.fwd || 0) + sin(q.lean || 0) * a.torso, z = a.hipZ + cos(q.lean || 0) * a.torso - 3, h = (side, v) => [(q.sway || 0) + side * (a.shW + v[0]), y + v[1], z + v[2]], p = pr || [0.7, -0.5, -0.4], p2 = pl || p; l = l || r; return Object.assign({}, q, { wpn: F.HOLD(h(-1, r), [0, 0, -1], 0, [-p[0], p[1], p[2]]), armL: F.LEFT(h(1, l), p2) }); };
  // a move painted from a few poses, with its own clock (wv) running evenly under them, `rate` over the whole of it
  const seq = (F, num, n, rate, keys, x) => { const D = { NUM: ['lean', 'fwd', 'sway', 'twC', 'headPitch', 'headYaw', 'turn', 'sink'].concat(num), REST: F.REST }, K0 = keys.map(([u, q]) => [u, F.G(q)]), out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = MOVES203.poseAt({ keys: K0 }, u, D); q.wv = u * rate; for (const k in x && x.also || {}) q[k] = x.also[k](u, q); out.push([u, q]); } return Object.assign({ n, lin: true, keys: out }, x && x.set); };
  const run = (F, n, k, f, x) => { const keys = []; for (let i = 0; i <= k; i++) keys.push([i / k, F.G(f(i / k))]); return Object.assign({ n, lin: true, keys }, x || {}); };
  // the foot of a heap, or of a thing coming through the floor, is no straight line: what lies nearer the sides of it lies further off. up: how far (painting pixels)
  const rounded = (s, up) => { const w = s.w, h = s.h, d = s.data; let a = w, b = -1; for (let y = Math.max(0, h - 24); y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) { if (x < a) a = x; if (x > b) b = x; } if (b < a) return s; const mid = (a + b) / 2, half = (b - a) / 2 + 1, out = d.slice(), em = s.emit && s.emit.slice();
    for (let x = a; x <= b; x++) { const u = (x - mid) / half, q = Math.round(2 * up * (1 - Math.sqrt(Math.max(0, 1 - u * u))) + 2.5 * noise(x >> 1, 3) + 3 * noise(x >> 3, 5)); for (let y = Math.max(0, h - q); y < h; y++) { out[y * w + x] = 0; if (em) em[y * w + x] = 0; } }
    // (and a hair's breadth of cloth lying flat is no line along the ground)
    for (let x = 0; x < w; x++) { let y = h - 1; while (y >= 0 && !out[y * w + x]) y--; let n = 0; while (y - n >= 0 && out[(y - n) * w + x]) n++; if (n && n < 5) for (let k = 0; k < n; k++) out[(y - k) * w + x] = 0; }
    return Object.assign({}, s, { data: out, emit: em || s.emit, _mask: em || s._mask }); };
  const LIFTS = 2.2, TURNS = 1, TELL = 1.4; let WAY = null;   // (seconds everything is lifted for)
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
      // a little light of its own, in two strengths: along the lip of the bell and down the edges of the crack, and in the bones of its hands
      // (at rest only a thread of it: the last line of the lip, and a little of the bone)
      // (and a third, of the hands alone, for the moment they close)
      for (const s of ['R', 'L']) { cut('hl2' + s, 22, 58, s === 'R' ? [15, 1] : [7, 1], (x, y) => { x += s === 'R' ? 0 : 74; y += 97; const c = at(x, y); return c && y > 103 && bone(x, y) && Math.max(c & 255, c >>> 8 & 255) > 40 ? [rgb((c & 255) * 1.35 + 18, (c >>> 8 & 255) * 1.3 + 14, (c >>> 16 & 255) * 1.15 + 6), 2.9] : null; }); lit('hl2' + s); }
      for (const k of [0, 1]) {
        const lamp = (c, by) => (Math.max(c & 255, c >>> 8 & 255) < 58 ? 0 : dim(c, by));
        cut('rim' + k, 32, 38, [16, 41], (x, y) => { x += 32; y += 1; const c = at(x, y), lip = k ? y > 24.5 && y < 33.5 : y > 28.4 && y < 31, cr = k && Math.abs(x - 48.5) < 5 && y > 5; if (!c || y > 33.5 || Math.abs(x - 48) > hw(y) || !(lip || cr)) return null; const q = lamp(c, k ? (lip ? 0.95 : 0.8) : 0.92); return q ? [q, oval(x, y, hw(y), 0.98) + 0.7] : null; }); lit('rim' + k);
        for (const s of ['R', 'L']) { cut('hl' + k + s, 22, 58, s === 'R' ? [15, 1] : [7, 1], (x, y, X, Y) => { x += s === 'R' ? 0 : 74; y += 97; const c = at(x, y); if (!c || y < 103 || !bone(x, y) || (!k && noise(X >> 1, Y >> 2) < 0.62)) return null; const q = lamp(c, k ? 0.92 : 0.8); return q ? [q, 2.7] : null; }); lit('hl' + k + s); }
      }
      // the shroud: a sheet of it to each arm, only there while it is spread
      for (const s of ['R', 'L']) cut('wing' + s, 62, 84, [s === 'R' ? 61 : 1, 2], (x, y) => { const a = s === 'R' ? 61 - x : x, end = 62 + 14 * noise(Math.floor(a / 3), 5) - a * 0.18 + (Math.floor(a / 9) % 2) * 7; if (y > end || y < 1.5 + 5 * sin(PI * clamp(a / 60, 0, 1)) + 2 * noise(Math.floor(a / 2), 9)) return null; const c = near(22 + (a * 0.86) % 52, 118 + y, 48); return c ? [dim(c, y > end - 1.2 ? 1.7 : 1), 1] : null; }, { back: 'mirror' });
      // its choir: the painting's own small faces, and each again with its mouth open
      FACES.forEach(([fx, fy], i) => { cut('fs' + i, 8, 10, [4, 5], (x, y) => { const c = at(x + fx - 4, y + fy - 5); return c && Math.hypot((x - 4) / 3, (y - 5) / 4.4) < 1 ? [c, 1.6] : null; });
        cut('fo' + i, 9, 13, [4.5, 6.5], (x, y, X, Y) => { const u = (x - 4.5) / 3.6, v = (y - 6.5) / 5.6, r = Math.hypot(u, v); if (r > 1) return null; if (Math.hypot((x - 4.5) / 1.35, (y - 8.9) / 2.3) < 1 || Math.hypot((Math.abs(x - 4.5) - 1.7) / 0.85, (y - 5) / 0.75) < 1) return [rgb(8, 5, 7), 1.8]; const l = 1.04 - 0.5 * r * r - 0.14 * v + 0.1 * (noise(X, Y + i * 13) - 0.5); return [rgb(142 * l, 119 * l, 106 * l), 1.8]; }); lit('fo' + i); });
      // what goes when it is half done: down the bell from the slit, and out across the ribs. In two stages
      const line = (sd, x, y, a, n, w) => { const L = []; for (let i = 0; i < n; i++) { a += (noise(i, sd) - 0.5) * 1.5; const x1 = x + cos(a) * 3.4, y1 = y + sin(a) * 3.8; L.push([x, y, x1, y1, w * (1 - 0.6 * i / n)]); x = x1; y = y1; } return L; };
      const CR = [[...line(3, 48, 49, 1.6, 9, 0.8), ...line(9, 47, 63, 2.7, 5, 0.6), ...line(11, 49, 63, 0.3, 5, 0.6)], [...line(3, 48, 49, 1.6, 17, 1), ...line(9, 47, 63, 2.7, 6, 0.8), ...line(11, 49, 63, 0.3, 6, 0.8), ...line(17, 49, 80, 2.5, 6, 0.7), ...line(23, 49, 84, 0.7, 6, 0.7), ...line(31, 46, 52, -2.7, 6, 0.6), ...line(37, 50, 52, -0.4, 6, 0.6)]], CH = [[...line(41, 47, 18, 2.5, 4, 0.7)], [...line(41, 47, 18, 2.5, 6, 0.8), ...line(47, 50, 12, 0.7, 6, 0.8), ...line(53, 46, 8, 2.2, 5, 0.6), ...line(59, 50, 24, 0.3, 4, 0.7)]];
      for (const k of [0, 1]) { const crack = (n, w, h, x0, y0, L, th, px, py) => { cut(n, w, h, [px - x0, py - y0], (x, y) => { x += x0; y += y0; if (!at(x, y)) return null; let d = 9; for (const [a, b, c, e, r] of L) d = Math.min(d, dseg(x, y, a, b, c, e) / r); return d < 1 ? [rgb(206, 188, 250), th(x, y) + 0.9] : null; }); }; crack('ct' + k, 42, 72, 27, 44, CR[k], (x, y) => oval(x, y, 21, y < 57 ? 0.74 : 0.78 - (y - 50) * 0.002), 48, 112); crack('ch' + k, 32, 34, 32, 1, CH[k], (x, y) => oval(x, y, hw(y), 0.98), 48, 42); }
    }
    const NUM = ['wv', 'sing', 'inn', 'out', 'up', 'trail', 'wing', 'over', 'cr', 'apart', 'burst', 'bell', 'puddle', 'lum'];
    function bones(T, P, c) {
      const { K, add, mv, mm, rz, rx } = c, V = B.V, w = P.wv || 0, inn = P.inn || 0, out = P.out || 0, up = P.up || 0, trail = P.trail || 0, burst = P.burst || 0, tor = T.torso, hd = T.head, lean = P.lean || 0, wing = P.wing || 0, swing = P.over || 0;
      const put = (n, R, at, fray) => { const q = B.CUT[n]; if (q && !(fray >= 1)) T[n] = { R, c: at, j0: q.j0, fray: fray || 0 }; };
      // at the last the bell lies over in the heap
      if (P.bell) { const b = P.bell; T.head = { R: mm(rz(0.62 * b), mm(rx(-0.12 * b), hd.R)), c: add(hd.c, [9 * b * K, 9 * b * K, -13 * b * K]), j0: hd.j0 }; }
      const RA = mm(rz((P.twC || 0) * 0.5), mm(rx(-0.35 * lean - 0.24 * trail + 0.02 * sin(w)), ry(0.025 * sin(w - 0.6)))), wa = placed(c, tor, V(48, 110)), RB = mm(rz((P.twC || 0) * 0.3), mm(rx(-0.3 * lean - 0.62 * trail + 0.05 * sin(w - 1.1)), ry(0.05 * sin(w - 1.7)))), wb = add(wa, mv(RA, [0, 0, -46 * K])), torn = P.apart || 0;
      put('coreA', RA, wa, torn * 0.5); put('coreB', RB, wb, torn * 0.7); if (torn) T.torso = Object.assign({}, tor, { fray: torn * 0.3 });
      const front = (x, y, f) => add(placed(c, tor, V(x, y)), mv(tor.R, [0, f * K, 0])), sing = P.sing || 0;
      FACES.forEach(([x, y], i) => { const open = sing > 0 && sin(w * 1.7 + i * 2.3) > 1 - 2 * sing, go = burst, at = front(x, y, 14.6 - Math.abs(x - 48) * 0.35 + 34 * go), d = (i * 5) % 8; at[0] += go * 46 * K * cos(d * 0.8); at[2] += go * K * (30 + 40 * sin(d * 0.8 + 0.4)); put((open ? 'fo' : 'fs') + i, mm(tor.R, mm(rx(open ? -0.14 : 0), ry(0.1 * sin(w + i)))), at, Math.max(0, go * 1.7 - 0.7)); });
      const cr = P.cr || 0; if (cr) { const k = cr > 1.5 ? 1 : 0; put('ct' + k, tor.R, tor.c, torn); put('ch' + k, T.head.R, T.head.c); }
      { const k = (P.lum || 0) >= 0.5 ? 1 : 0; put('rim' + k, T.head.R, T.head.c, torn); if (torn < 0.05) for (const s of ['R', 'L']) { const f = T['armF' + s]; put('hl' + (P.lum > 1.5 ? 2 : k) + s, f.R, f.c); } }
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
      ghosts: [], over: PAGES(5), touch, rig: { bones, isle: 60, emit: (r, g, b, x, y) => { if (!M0 || x < W0 * 2) return false; const o = M0.owner[y * M0.W + x]; return GLOW.has(o) && r > 26; } },
      guard: (F) => { Object.assign(F.STILL, { sink: -2 }); return HANDS(F, Object.assign({ twC: 0, lean: 0.03, headPitch: 0.05, sink: -2 }, LEGS), [16, 6, -64]); },
      moves(F) {
        const mk = (n, rate, keys, x) => seq(F, NUM, n, rate, keys, x), H = (q, r, l, pr, pl) => HANDS(F, q, r, l, pr, pl), OUT = [0.75, -0.35, -0.55], UPP = [0.8, -0.3, -0.2], REST = H({ sing: 0.35, lean: 0.03, headPitch: 0.05, sink: -2 }, [16, 6, -64]);
        const LUM = { also: { lum: () => 1 } };   // (the acts that must be read in the dark)
        const drift = (n, period, o, r, l) => run(F, n, 8, (u) => { const s = sin(u * 2 * PI), k = cos(u * 2 * PI); return H(Object.assign({ wv: u * 2 * PI, sing: 0.35, lean: 0.03 + 0.012 * s, headPitch: 0.05 + 0.02 * k, sink: -3 - 2 * s }, typeof o === 'function' ? o(u) : o), r ? r(u) : [16 + s, 6 + s, -64 + k], l && l(u)); }, { loop: true, period });
        const GON = (o, r, l) => H(Object.assign({ inn: 0.45, sing: 0.7, lean: 0.26, fwd: 3, headPitch: 0.5, sink: 1 }, o), r || [6, 34, -58], l, OUT), AJAR = H({ sing: 1, sink: -7, lean: 0.08, headPitch: 0, out: 0.35 }, [30, 40, -14], null, OUT), SHUT = H({ inn: 0.35, sing: 1, lean: 0.28, fwd: 7, headPitch: 0.32, sink: 1 }, [-19, 47, -24], [-19, 47, -22], OUT);
        // the naming, to one pillar: up into the name; away, with both hands left behind it on the air; there, and round the pillar
        const CALL = H({ sing: 1, sink: -13, lean: -0.07, headPitch: -0.32, out: 0.25 }, [20, 24, -26], null, OUT), FLEW = H({ sing: 0.6, sink: -3, lean: 0.34, fwd: 8, headPitch: 0.1, trail: 1 }, [26, -40, -30], [30, -36, -26], [0.8, 0.3, -0.3]);
        const NAME = [[0, CALL], [0.2, CALL], [0.32, FLEW], [0.6, FLEW], [0.74, AJAR], [0.842, SHUT], [0.93, SHUT], [1, CALL]];
        const BOW = H({ sing: 0, lean: 0.38, headPitch: 0.62, sink: 4 }, [4, 22, -56]), GONE = H({ lean: 0.2, headPitch: 0.5, sink: 236, puddle: 1 }, [4, 20, -40]);
        const REACH = H({ sing: 0.5, sink: 150, headPitch: -0.3, puddle: 1 }, [2, 10, 58], [6, 14, 52], [0.9, 0, 0.1]), BURST = H({ sing: 1, sink: -6, headPitch: -0.3, out: 0.35, up: 0.25 }, [26, 22, 34], [28, 22, 30], UPP);
        const WIDE = (o) => H(Object.assign({ sing: 0.8, wing: 1, out: 0.75, sink: -16, headPitch: -0.16, lean: -0.05 }, o), [46, 4, 6], [46, 4, 10], [0.2, -0.8, -0.5]), OVER = H({ sing: 1, wing: 1, over: 1, out: 0.6, sink: -12, headPitch: 0.1, lean: 0.2, fwd: 6 }, [10, 50, 30], [10, 50, 30], [0.8, -0.3, 0.2]);
        const HARK = (o) => H(Object.assign({ sing: 0, lean: 0.3, headPitch: 0.78, sink: 5 }, o), [3, 13, -62]), LIFT = H({ sing: 1, up: 1, sink: -26, lean: -0.1, headPitch: -0.42, out: 0.25 }, [34, 6, 2], [36, 6, -2], OUT);
        const still = (mv, from) => { mv.same = mv.keys.map(([u], i) => (u >= from ? Math.ceil(from * (mv.n - 1)) : i)); return mv; };   // (one and the same picture: it is stock still)
        const LEFT = (d) => mk(12, 5, [[0, REST], [0.4, H({ sing: 0, headYaw: 1.05 * d, headPitch: 0.02, twC: -0.25 * d, sink: -4 }, [15, 6, -64])], [1, H({ sing: 0, headPitch: 0.12, lean: 0.08, sink: -4, trail: 0.2 }, [14, 2, -64], [2, 52, -16], null, OUT)]]);
        const flinch = (o) => F.pose(4, [[0, F.G({ sing: 0.3 })], [0.35, F.G(Object.assign({ wv: 1.2, sing: 1, out: 0.3 }, o))], [1, F.G({ wv: 2, sing: 0.3 })]]);
        const FLY = H({ sing: 1, up: 0.9, out: 0.4, sink: -20, headPitch: -0.5, lean: -0.12 }, [40, 6, 18], [42, 6, 14], UPP), HEAP = H({ sing: 0, burst: 1, apart: 0.12, bell: 1, sink: 142, lean: 0.3, headPitch: 0.2, puddle: 1 }, [22, 26, -13], [30, 8, -14], [0.8, 0.2, 0.6]);
        return {
          idle: drift(8, 4.4), ready: drift(8, 3.4), alert: F.pose(3, [[0, F.G({ sing: 0.35 })], [1, F.G({ wv: 0.5, sing: 0.35 })]]), walk: drift(8, 1, { trail: 0.7, lean: 0.11 }),
          gone: mk(9, 5, [[0, REST], [0.45, GON({ lean: 0.1, headPitch: 0.25, inn: 0.3 }, [18, 34, -34])], [1, GON({ wv: 5 }, [12, 34, -56], [2, 38, -56])]], LUM),
          going: run(F, 16, 8, (u) => { const a = u * 2 * PI, r = cos(a), t = sin(a); return Object.assign(GON({ wv: 5 + a * 2, sway: 1.6 * t, sink: 1 + 1.5 * r }, [7 + 5 * r, 36 + 5 * t, -56], [7 - 5 * r, 36 - 5 * t, -56]), { lum: 1 }); }, { loop: true, period: 3.2 }),
          away: mk(9, 2, [[0, REST], [0.5, H({ sing: 0, lean: 0.16, headPitch: 0.4, sink: 0 }, [12, 6, -64])], [1, H({ sing: 0, lean: 0.2, headPitch: 0.86, sink: 3 }, [9, 5, -66])]]),
          left: LEFT(1), leftB: LEFT(-1),
          walkleft: drift(8, 1, { trail: 0.7, lean: 0.13, sing: 0, headPitch: 0.12 }, (u) => [14, 2, -64], (u) => [2 + 2 * sin(u * 2 * PI), 54, -14]),
          name: mk(20, 6, NAME, { also: { lum: (u) => (u > 0.7 && u < 0.97 ? 2 : 1) } }), lower: mk(18, 7, [[0, REST], [0.26, BOW], [0.4, Object.assign({}, BOW, { sink: 9, puddle: 1 })], [0.66, GONE], [1, GONE]]),
          rise: mk(16, 9, [[0, Object.assign({}, REACH, { sink: 236 })], [0.12, REACH], [0.3, BURST], [0.5, BURST], [1, REST]], LUM),
          cover: mk(30, 22, [[0, REST], [0.14, WIDE({ wing: 0.45, out: 0.4, sink: -9 })], [0.27, WIDE()], [0.36, WIDE({ sink: -18 })], [0.52, OVER], [0.7, Object.assign({}, OVER, { sink: -9, sway: 2 })], [0.91, OVER], [0.96, WIDE({ wing: 0.3, out: 0.3, sink: -6 })], [1, REST]], LUM),
          wait: still(mk(21, 0.8, [[0, REST], [0.1, HARK()], [1, HARK()]]), 0.1),
          lifts: mk(24, 11, [[0, REST], [0.12, H({ sing: 0.6, up: 0.3, sink: -6, headPitch: -0.1 }, [20, 8, -40], null, OUT)], [0.4, LIFT], [0.68, LIFT], [1, HARK()]]),
          flinchBack: flinch({ lean: -0.16, headPitch: -0.25, trail: -0.4 }), flinchL: flinch({ sway: -6, twC: 0.3, headYaw: 0.3 }), flinchR: flinch({ sway: 6, twC: -0.3, headYaw: -0.3 }),
          stagger: run(F, 8, 8, (u) => { const s = sin(u * 2 * PI); return H({ wv: u * 2 * PI, sing: 0.2, sink: 6, lean: 0.18 + 0.03 * s, sway: 3 * s, headPitch: 0.45, headYaw: 0.25 * s }, [10, 10, -62]); }, { loop: true, period: 2.2 }),
          // "eleven hundred years of funeral offices come out of it at once" (js/coda.js); and then there is a bell, and some cloth
          death: mk(26, 15, [[0, F.G({ headPitch: -0.2, sing: 1 })], [0.22, FLY], [0.34, Object.assign({}, FLY, { burst: 0.15 })], [0.6, Object.assign({}, FLY, { burst: 1, sink: -6, apart: 0.06, headPitch: -0.2 })], [0.88, HEAP], [1, HEAP]]),
        };
      },
      LT: { title: 'What the Office was sung in', lead: 'A bell, cracked from the lip to the crown, and a heap of mourning cloth. You lift the cloth. There are no faces in it.', empty: 'A cracked bell, and a heap of cloth. It is quiet.', label: 'A cracked bell in a heap of cloth (search)' } });
    F0.fig.after = (s, m, i) => { const k = /^(lower|rise|death)/.exec(m); if (!k) return s; const u = i / (F0.MOVES[m].n - 1), up = k[0] === 'lower' ? 7 * step(u, 0.36, 0.45) : k[0] === 'rise' ? 7 * (1 - step(u, 0.14, 0.24)) : 9 * step(u, 0.62, 0.74); return up > 0.5 && s.h > 4 ? rounded(s, up) : s; };
    // which way it is turning; and the pictures that follow from how it goes and not from its act
    const way = (e, M) => { const h = Number.isFinite(e.m222f) ? e.m222f : e.facing || 0, d = M.h226 == null ? 0 : Math.atan2(sin(h - M.h226), cos(h - M.h226)); M.h226 = h; if (Math.abs(d) > 1e-4) M.d226 = d > 0 ? 1 : -1; return M.d226 || 1; }; WAY = way;
    const ch = F0.fig.choose; F0.fig.choose = (e, dt) => {
      const r = ch(e, dt), M = e._m; if (!r || !M) return r; e.animGlow = Math.max(e.animGlow || 0, 0.3); const d = way(e, M), sfx = /C[ab]$/.test(r.mv) ? r.mv.slice(-2) : '', mv = sfx ? r.mv.slice(0, -2) : r.mv, MV = F0.MOVES, sung = !!(G.flags && G.flags.coda_sung);
      if (sung && M.sung226 === false) M.lift226 = LIFTS; M.sung226 = sung; if (M.lift226 > 0) { M.lift226 -= dt; if (mv === 'wait') { const n = MV.lifts.n; return { mv: 'lifts' + sfx, i: clamp(Math.round((1 - M.lift226 / LIFTS) * (n - 1)), 0, n - 1) }; } }
      const o = typeof UNENDED226 !== 'undefined' && UNENDED226 ? UNENDED226.show(e) : null, t = o ? o.u * UNENDED226.DUR[o.mv] : 0, at = (k, u) => ({ mv: k + sfx, i: clamp(Math.round(u * (MV[k].n - 1)), 0, MV[k].n - 1) });
      if (o && mv === 'gone') { if (t < TELL) return at('gone', t / TELL); const L = MV.going; return { mv: 'going' + sfx, i: Math.floor(((t - TELL) / L.period % 1) * L.n) % L.n }; }
      if (o && mv === 'away') return at('away', t / TURNS); if (o && mv === 'name') return at('name', UNENDED226.nth(Math.min(t, UNENDED226.DUR.name - 0.001))[1] / UNENDED226.B.say);
      if (mv === 'left') { if (r.i >= MV.left.n - 1 && (e._spd || 0) > 0.12) { M.ph = (M.ph || 0) + e._spd * dt / 1.15; const n = MV.walkleft.n; return { mv: 'walkleft' + sfx, i: Math.floor((((M.ph % 1) + 1) % 1) * n) % n }; } if (d < 0) return { mv: 'leftB' + sfx, i: r.i }; }
      return r;
    };
    // js/enemy-fx.js throws its shards from the picture it was shown: that is this one now. (And its shiver, which js/moves203.js stills)
    if (typeof animDirectionalSprite === 'function' && typeof ENEMY_FX !== 'undefined') { const _dir = animDirectionalSprite; animDirectionalSprite = function (e) { const r = _dir.apply(this, arguments); try { if (r && r.sprite && e && e.type === 'requiem' && e.kind === 'enemy' && E.onF(F0.fig) && e._m203) { if (GFX.enemyFx !== false && ENEMY_FX.phaseOf(e) === 1) { e._fxBase = r.sprite; e._fxFlip = false; e.animSkew = reduced() ? 0 : 0.035 * (1 - Math.min(1, e._fxT || 0)) * sin((ANIM.T || 0) * 58); } } } catch (err) { /* the picture as it is */ } return r; }; }
  }
  // ================================================================ the Phantom Weaver
  {
    const W0 = 88, H0 = 200, CX = 44, J = { root: [44, 108], neck: [44, 29], shR: [23, 38], shL: [64, 38], elbowR: [14, 75], elbowL: [75, 76], handR: [6, 102], handL: [82, 101], hipR: [37, 112], hipL: [51, 112], kneeR: [37, 154], kneeL: [51, 154], ankleR: [37, 196], ankleL: [51, 196] };
    // its legs: where each comes out of the robe [across, forward, up], and where its foot is put down
    const LEG = [[-17, 1, 76, -31, 2], [-10, 13, 70, -13, 27], [-13, -10, 74, -24, -22], [17, 1, 76, 31, 2], [10, 13, 70, 13, 27], [13, -10, 74, 24, -22]], TURN = [0, 0.5, 0.5, 0.5, 0, 0];   // (three go while three stand)
    const NL = 26, LK = 5.2, LEN = [25, 29, 29], STEP = 25;
    let B = null, M0 = null, GLOW = new Set();
    const legArt = (x, y) => dseg(x, y, 30, 153, 33, 165) < 6 || dseg(x, y, 33, 163, 29, 200) < 7 || dseg(x, y, 60, 159, 56, 169) < 5.5 || dseg(x, y, 57, 168, 58, 200) < 7;
    function touch(m) {
      B = bench(m, CX, H0); M0 = m; GLOW = new Set(); const { cut, at, near, own, deep } = B;
      const sleeve = (x, y) => Math.min(dseg(x, y, 23, 38, 14, 75), dseg(x, y, 64, 38, 75, 76)), fore = (x, y) => Math.min(dseg(x, y, 14, 75, 6, 102), dseg(x, y, 75, 76, 82, 101)), hand = (x, y) => y > 98 && y < 128 && Math.min(dseg(x, y, 6, 101, 5, 122), dseg(x, y, 82, 100, 82, 122)) < 8.5;
      own((x, y) => {
        const side = x < 44 ? 'R' : 'L'; if (y < 30) return Math.abs(x - 43.5) < 10.5 + Math.max(0, y - 22) * 0.1 ? 'head' : y > 26 ? 'torso' : null;
        if (hand(x, y) || (y > 77 && fore(x, y) < 4.3)) return 'armF' + side; if ((x < 26 || x > 60 - Math.max(0, 60 - y) * 0.05) && y > 33 && y < 80 && sleeve(x, y) < 7.6 && !(y < 66 && x > 25 && x < 61)) return 'armU' + side; return y < 122 && x > 21.5 && x < 65 && !(y > 60 && (x < 25.5 - (y - 60) * 0.05 || x > 62)) ? 'torso' : null;
      });
      const half = (y) => (y < 60 ? 19 : 19 + (y - 60) * 0.045), oval = (x, y, k) => half(y) * k * Math.sqrt(Math.max(0.04, 1 - ((x - 44) / (half(y) + 1.5)) ** 2)), waist = (y) => 0.72 - 0.16 * step(y, 40, 78) + 0.14 * step(y, 84, 120) - 0.34 * (1 - step(y, 25, 42));
      deep(/^torso$/, (x, y) => oval(x, y, waist(y))); deep(/^head$/, (x, y) => 10.5 * Math.sqrt(Math.max(0.05, 1 - ((x - 43.5) / 11.5) ** 2)) * (0.6 + 0.4 * step(y, 0, 9))); deep(/^armU/, (x, y) => 5.6 * Math.sqrt(Math.max(0.06, 1 - (sleeve(x, y) / 8) ** 2))); deep(/^armF/, (x, y) => (y > 104 ? 1.8 : 2.8));
      for (const P of m.parts) if (!P.off) P.o = /^torso|^head/.test(P.name) ? { back: 'from', from: P.name === 'head' ? [26, 82, 36, 112] : [25, 84, 38, 116] } : { back: 'mirror' };
      // the sleeves' own rags, hung from the elbow
      cut('ragR', 22, 36, [11, 6], (x, y) => { x += 6; y += 70; const c = at(x, y); return c && x < 25.5 && y > 74 && fore(x, y) > 3.6 && !hand(x, y) ? [c, 1.6] : null; }, null, true); cut('ragL', 22, 36, [13, 6], (x, y) => { x += 61; y += 70; const c = at(x, y); return c && x > 61.5 && y > 74 && fore(x, y) > 3.6 && !hand(x, y) ? [c, 1.6] : null; }, null, true);
      // the robe below: whole behind, and hung before that in eight strips (its legs lifted out of it, and the cloth put back)
      const cloth = (x, y) => { let v = y; while (v > 112 && (legArt(x, v) || !at(x, v))) v -= 24; return near(x, v, 44); };
      cut('robe', 48, 62, [24, 6], (x, y) => { x += 20; y += 106; const w = 21 + (y - 106) * 0.04; if (Math.abs(x - 44) > w) return null; const c = cloth(x, y); return c && y < 160 + 7 * noise(Math.floor(x / 2), 5) ? [dim(c, y > 150 ? 0.8 : 1), w * 0.7 * Math.sqrt(Math.max(0.04, 1 - ((x - 44) / (w + 1)) ** 2))] : null; }, { back: 'cloth' });
      for (let i = 0; i < 10; i++) { const x0 = [25, 32, 39, 46, 53, 59, 29, 36, 46, 56][i]; cut('strip' + i, 12, 44, [6, 2], (x, y) => { const Y = 136 + y, w = 4.6 * (1 - Math.max(0, (y - 22) / 24) ** 2) + 1.3 * noise(Math.floor(y / 2), i); if (Math.abs(x - 6) > w || y > 36 + 7 * noise(i, 3)) return null; const c = cloth(clamp(x0 + x - 3, 23, 65), Y - (i > 5 ? 12 : 0)); return c ? [dim(c, i > 5 ? 0.8 : 1), 1.5] : null; }); }
      // a leg: thigh, shin and claw of the outer one, for all six
      LEG.forEach((_, i) => { const L = i > 2, X = (x) => (L ? 88 - x : x), k = i % 3 === 2 ? 0.74 : 1, o = { dim: k, e: 2.5, depth: 0.95 }; limb(B, 'la' + i, [X(23), 121.5], [X(9.5), 138], 4.4, Object.assign({ k: 1.17 }, o)); limb(B, 'lb' + i, [X(9), 137.5], [X(2.6), 163.5], 4.2, Object.assign({ k: 1.08, ok: (x, y) => (L ? 88 - x : x) < 14.5 }, o)); limb(B, 'lc' + i, [X(2.6), 162], [X(14), 189], 4, Object.assign({}, o, { thin: true, ok: (x, y, s, t, l) => Math.abs(s) < 4.2 * (1 - t / l * 0.7) })); });
      // the thread, a link at a time
      for (let i = 0; i < NL; i++) { cut('k' + i, 3, LK + 1.6, [1.5, 0.8], (x, y) => { const w = 0.95; return Math.abs(x - 1.5) > w ? null : [Math.abs(x - 1.5) < 0.5 ? rgb(236, 206, 255) : rgb(186, 128, 226), 0.9]; }); GLOW.add(m.parts.length - 1); }
    }
    const NUM = ['wv', 'gp', 'go', 'thr', 'wind', 'throwf', 'spill', 'curl', 'rise', 'shk', 'dig', 'taut', 'slip'];
    function bones(T, P, c) {
      const { K, add, sub, mv, mm, rz, rx } = c, V = B.V, w = P.wv || 0, tor = T.torso, lean = P.lean || 0, go = P.go || 0, curl = P.curl || 0, shk = P.shk || 0;
      const put = (n, R, at, fray) => { const q = B.CUT[n]; if (q && !(fray >= 1)) T[n] = { R, c: at, j0: q.j0, fray: fray || 0 }; };
      const down = Math.max(0, P.sink || 0), sway = 0.03 * sin(w - 0.8), RR = mm(rz((P.twC || 0) * 0.4), mm(rx(-0.1 * go - 0.12 * lean + 0.02 * sin(w)), ry(sway + 0.1 * shk * sin(w * 9)))), wa = placed(c, tor, V(44, 112)); put('robe', RR, wa);
      for (let i = 0; i < 10; i++) { const a = [2.75, 2.25, 1.8, 1.34, 0.9, 0.4, -2.5, -1.95, -1.2, -0.65][i], o = mv(RR, [cos(a), sin(a), 0]), b = add(wa, mv(RR, [cos(a) * 18.5 * K, sin(a) * 12.5 * K, -26 * K])), wv = sin(w * 1.4 - 1.2 + i * 1.6); let d = nrm([o[0] * (0.1 + 0.06 * wv) + 0.3 * shk * sin(w * 9 + i), o[1] * (0.1 + 0.06 * wv) - 0.34 * go, -1]); if (b[2] + d[2] * 38 * K < K) { const z = clamp((K - b[2]) / (38 * K), -1, 1), f = Math.hypot(d[0], d[1]) || 1, g = Math.sqrt(1 - z * z); d = [(d[0] || o[0]) / f * g, (d[1] || o[1]) / f * g, z]; } put('strip' + i, along(d, o), b); }
      for (const s of ['R', 'L']) { const f = T['armF' + s], sg = s === 'R' ? -1 : 1; put('rag' + s, along(nrm([0.08 * sg + 0.05 * sin(w + sg), -0.25 * go, -1]), [0.25 * sg, 1, 0]), f.c); }
      // the legs: a foot stays where it is put until its turn comes, and is lifted over to the next place
      LEG.forEach(([hx, hy, hz, fx, fy], i) => {
        const sg = hx < 0 ? -1 : 1, ph = (((P.gp || 0) + TURN[i]) % 1 + 1) % 1, st = 0.58; let y = 0, z = 0; if (go) { if (ph < st) y = STEP * (1 - 2 * ph / st); else { const t = (ph - st) / (1 - st); y = STEP * (2 * step(t, 0, 1) - 1); z = 17 * sin(PI * t); } }
        else z = 2.2 * Math.max(0, sin(w * 1.5 + i * 2.1) - 0.8) * 5;   // (standing, one or another of them is shifted a little)
        const H = add(wa, mv(RR, [hx * K, hy * K, (hz - 88) * K])), foot = [((fx * (1 - 0.4 * curl)) + (P.sway || 0) * 0.3) * K, (fy * (1 - 0.3 * curl) + y * go) * K, (1.5 + z * (go || 1 - curl)) * K], out = nrm([fx, fy * 0.9, 0]);
        const cl = nrm([out[0] * (0.5 + 0.3 * curl), out[1] * (0.5 + 0.3 * curl) - 0.2 * go * y / STEP, 0.92]), A = add(foot, [cl[0] * LEN[2] * K, cl[1] * LEN[2] * K, cl[2] * LEN[2] * K]);
        const a = LEN[0] * K, b = LEN[1] * K, v = sub(A, H), D = Math.min(Math.hypot(...v), (a + b) * 0.985), u = nrm(v), k = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), pole0 = nrm([out[0], out[1], 1.1]), pd = dot(pole0, u), pole = nrm([pole0[0] - u[0] * pd, pole0[1] - u[1] * pd, pole0[2] - u[2] * pd]), g = Math.sqrt(1 - k * k), knee = add(H, [(u[0] * k + pole[0] * g) * a, (u[1] * k + pole[1] * g) * a, (u[2] * k + pole[2] * g) * a]), dk = nrm(sub(A, knee)), an = add(knee, [dk[0] * b, dk[1] * b, dk[2] * b]);
        const face = [0, 1, 0.12]; put('la' + i, along(nrm(sub(knee, H)), face), H); put('lb' + i, along(dk, face), knee); put('lc' + i, along(nrm(sub(foot, an)), face), an);
      });
      // the thread: out of the chest, through the one hand and the other, and what is over hangs from the last
      const thr = P.thr || 0; if (thr > 0.02) {
        const grip = (s) => { const f = T['armF' + s]; return placed(c, f, V(s === 'R' ? 6 : 82, 108)); }, chest = add(placed(c, tor, V(45, 56)), mv(tor.R, [0, 13.5 * K, 0])), R = grip('R'), L = grip('L'), far = P.throwf || 0, pts = [chest]; let N = Math.round(NL * thr);
        const hangs = (a, b, sag) => { for (let k = 1; k <= 6; k++) { const t = k / 6, q = mix(a, b, t); q[2] -= sag * K * 4 * t * (1 - t); pts.push(q); } };
        if (P.taut) { pts.length = 0; pts.push(add(R, [-6 * K, 0, -20 * K]), R); hangs(R, L, 0); pts.push(add(L, [5 * K, 0, -16 * K]), add(L, [7 * K, 2 * K, -34 * K])); }
        else if (far) { hangs(chest, L, 5); hangs(L, R, 6); const e = add(R, [4 * K, 46 * K * far, 6 * K]); for (let k = 1; k <= 6; k++) { const t = k / 6; pts.push([R[0] + (e[0] - R[0]) * t, R[1] + (e[1] - R[1]) * t, R[2] + (e[2] - R[2]) * t + 9 * K * sin(PI * t) + 2 * K * sin(t * 9 + w * 2)]); } }
        else { const a = (P.slip || 0) > 0.5 ? L : R, b = a === R ? L : R; hangs(chest, a, 4); hangs(a, b, 7); let q = b; for (let k = 1; k <= 7; k++) { q = add(q, [2.4 * K * sin(w * 1.2 + k * 0.9), 1.6 * K * cos(w + k), -LK * K]); pts.push(q); } }
        let at = pts[0], j = 1; for (let i = 0; i < N && j < pts.length; i++) { let need = LK * K, nx = at; while (j < pts.length) { const v = sub(pts[j], nx), l = Math.hypot(...v); if (l >= need) { nx = add(nx, [v[0] / l * need, v[1] / l * need, v[2] / l * need]); need = 0; break; } nx = pts[j]; need -= l; j++; } const d = sub(nx, at); if (Math.hypot(...d) < K) break; if (at[2] > K) put('k' + i, along(nrm(d), [0, 1, 0.1]), at); at = nx; }
      } else if (P.spill) for (let i = 0; i < NL; i++) {   // and at the end all that it was wearing, let go
        const g = Math.floor(i / 3), n = i % 3, t = clamp(P.spill * 1.7 - noise(g, 2) * 0.7, 0, 1); if (t <= 0 || t >= 1) continue; const a = g * 2.4, r = 12 + 26 * t, q = [cos(a) * r * K, sin(a) * r * 0.7 * K, (30 + 60 * noise(g, 8) + 105 * t) * K]; let d = null;
        for (let k = 0; k <= n; k++) { if (d) { q[0] += d[0] * LK * K; q[1] += d[1] * LK * K; q[2] += d[2] * LK * K; } d = nrm([0.6 * sin(g * 3 + w * 1.5 - k), 0.3 * cos(a + k), -1]); } put('k' + i, along(d, [0, 1, 0.1]), q, t ** 4);
      }
    }
    const F0 = make({ key: 'weaver', sprite: 'weaver', w: W0, h: H0, cx: CX, J, hipZ: 88, grip: [6, 102, 5, 120], sits: true, die: 3.4, faces: true, num: NUM, barrel: {},
      parts: [['torso', 'torso', [[44, 34, 44, 110, 20]], { cap: 15 }], ['head', 'head', [[44, 4, 44, 24, 11]], { cap: 11 }], ['armUR', 'armUR', [[23, 38, 14, 75, 7]], { cap: 6 }], ['armFR', 'armFR', [[14, 75, 6, 102, 5]], { cap: 3 }], ['armUL', 'armUL', [[64, 38, 75, 76, 7]], { cap: 6 }], ['armFL', 'armFL', [[75, 76, 82, 101, 5]], { cap: 3 }]],
      ghosts: [], over: PAGES(3), touch, rig: { bones, isle: 60, emit: (r, g, b, x, y) => !!M0 && x >= W0 * 2 && r > 200 && GLOW.has(M0.owner[y * M0.W + x]) },
      guard: (F) => { Object.assign(F.STILL, { sink: 0 }); return HANDS(F, Object.assign({ twC: 0, lean: 0.03, headPitch: 0.08, sink: 0 }, LEGS), [2, 24, -40]); },
      moves(F) {
        const mk = (n, rate, keys, x) => seq(F, NUM, n, rate, keys, x), H = (q, r, l, pr, pl) => HANDS(F, q, r, l, pr, pl), EL = [0.85, -0.45, -0.3];
        // hand over hand: each goes in to the breast, takes hold, and draws down and out; when one is out the other is going in. far: how wide it draws
        const pull = (u, far) => { u = ((u % 1) + 1) % 1; const t = u < 0.62 ? step(u, 0, 0.62) : 1 - step(u, 0.62, 1), arc = u < 0.62 ? 0 : sin(PI * (u - 0.62) / 0.38); return [-13 + (13 + 13 * far) * t + 3 * arc, 21 + (4 + 9 * far) * t + 5 * arc, -21 - (14 + 12 * far) * t + 9 * arc]; };
        const work = (u, far, o) => H(Object.assign({ thr: 0.62, slip: ((u % 1) + 1) % 1 < 0.5 ? 0 : 1 }, o), pull(u, far), pull(u + 0.5, far), EL);
        const loop = (n, period, o, cyc) => run(F, n, n, (u) => { const a = u * 2 * PI; return work(u * (cyc || 1), 0.35, Object.assign({ wv: a, lean: 0.05 + 0.02 * sin(a), headPitch: 0.16 + 0.03 * cos(a), sway: 1.2 * sin(a), sink: 1.2 + 1.2 * cos(a * 2) }, typeof o === 'function' ? o(u) : o)); }, { loop: true, period });
        const WALK = loop(12, 1, (u) => ({ go: 1, gp: u, lean: 0.12, sink: 2.4 + 1.6 * cos(u * 4 * PI), sway: 1.6 * sin(u * 2 * PI) }));
        const flinch = (o) => F.pose(4, [[0, F.G({})], [0.35, F.G(Object.assign({ wv: 1.2 }, o))], [1, F.G({ wv: 2 })]]);
        const DIG = (o, r, l) => H(Object.assign({ lean: 0.26, headPitch: 0.5, sink: 7 }, o), r, l, [0.95, 0.1, -0.2]);
        const FOLD = H({ sink: 74, lean: 1.38, headPitch: 0.35, headYaw: 0.3, curl: 1 }, [8, 22, -11], [14, 10, -13], [0.8, 0.2, 0.6]);
        return {
          idle: loop(12, 3.6, {}), ready: loop(12, 2.4, {}), alert: F.pose(3, [[0, F.G({})], [1, F.G({ headPitch: -0.05 })]]), walk: WALK,
          // it leans back into each of three pulls, wider every time
          draw: run(F, 26, 26, (u) => { const k = u * 3, f = k % 1, i = Math.min(2, Math.floor(k)), s = sin(PI * f); return u > 0.985 ? H({ thr: 1, wv: 9, lean: -0.05, headPitch: 0, sink: -2 }, [8, 34, -18], [16, 34, -34], EL) : work(k / 2 + 0.25, 0.8 + 0.35 * i, { thr: 0.4 + 0.6 * u, wv: u * 9, lean: 0.08 - 0.17 * s, headPitch: 0.2 - 0.2 * s, twC: 0.14 * s * (i % 2 ? -1 : 1), sway: 2 * s * (i % 2 ? -1 : 1), sink: 3 - 4 * s }); }),
          tie: mk(16, 5, [[0, H({ thr: 1, lean: -0.05, sink: -2 }, [8, 34, -18], [16, 34, -34], EL)], [0.4, H({ thr: 0.8, lean: -0.16, twC: -0.45, headPitch: -0.05, sink: 1 }, [24, -14, 26], [2, 40, -20], [0.7, -0.5, 0.2])], [0.58, H({ thr: 1, throwf: 0.9, lean: 0.26, twC: 0.35, fwd: 7, headPitch: 0.02, sink: 5 }, [-4, 62, 6], [6, 22, -34], EL)], [0.72, H({ thr: 1, throwf: 1, lean: 0.22, twC: 0.3, fwd: 6, headPitch: 0.04, sink: 4 }, [-2, 60, -2], [6, 22, -34], EL)], [1, H({ thr: 1, throwf: 1, lean: 0.14, twC: 0.2, fwd: 4, headPitch: 0.08, sink: 2 }, [0, 54, -10], [6, 26, -30], EL)]]),
          read: run(F, 20, 20, (u) => { const k = (u * 2) % 1, t = step(k, 0.05, 0.75), tug = sin(PI * clamp((k - 0.75) / 0.25, 0, 1)); return H({ thr: 1, taut: 1, wv: u * 7, lean: 0.2 + 0.03 * tug, headPitch: 0.52 + 0.1 * tug, headYaw: 0.32 - 0.62 * t, sink: 4, twC: 0.06 - 0.12 * t }, [14 - 27 * t + 6 * tug, 41, 0 - 2 * tug], [12, 41, 0], EL); }),
          shake: run(F, 16, 16, (u) => { const s = step(u, 0.1, 0.25) * (1 - step(u, 0.66, 0.74)), q = sin(u * 58) * s, off = step(u, 0.66, 0.78); return H({ wv: u * 6, shk: s, lean: 0.14, headPitch: 0.3, headYaw: 0.28, twC: 0.16 * s + 0.05 * q, sway: 2 * q, sink: 3 }, [13 + 5 * q + 20 * off, 24 + 5 * off, -57 + 7 * q + 12 * off], [2, 20, -46], [0.9, -0.3, -0.2]); }),
          grope: run(F, 26, 26, (u) => { const k = u * 3, i = Math.min(2, Math.floor(k)), f = k - i, inn = step(f, 0, 0.3) * (1 - step(f, 0.82, 1)), q = sin(u * 64) * inn, R = [[-13, 10, -27], [-8, 12, -58], [-17, 9, -40]][i], L = [[-12, 12, -50], [-15, 9, -28], [-10, 12, -62]][i], o = (p, s) => [p[0] + 7 * (1 - inn) + 1.8 * q * s, p[1] + 15 * (1 - inn), p[2] + 3 * q * s]; return DIG({ wv: u * 9, twC: [0.18, -0.2, 0.12][i] * inn + 0.03 * q, headYaw: [0.3, -0.34, 0.2][i] * inn, lean: 0.2 + 0.12 * inn, shk: 0.16 * inn }, o(R, 1), o(L, -1)); }),
          flinchBack: flinch({ lean: -0.18, headPitch: -0.25 }), flinchL: flinch({ sway: -6, twC: 0.35, headYaw: 0.3 }), flinchR: flinch({ sway: 6, twC: -0.35, headYaw: -0.3 }),
          stagger: run(F, 8, 8, (u) => { const s = sin(u * 2 * PI); return H({ wv: u * 2 * PI, lean: 0.12 + 0.04 * s, sway: 4 * s, headPitch: 0.4, headYaw: 0.25 * s, sink: 8 }, [4, 16, -50], [6, 12, -54], EL); }, { loop: true, period: 1.8 }),
          // it lets go of all of them, and there is less in the robe than there was; and the legs draw in, as they do
          death: mk(24, 10, [[0, F.G({ lean: -0.12, headPitch: -0.3 })], [0.2, H({ lean: -0.14, headPitch: -0.45, sink: -3, spill: 0.12 }, [26, 16, 4], [28, 16, 0], [0.8, -0.3, -0.3])], [0.5, H({ lean: 0.1, headPitch: 0.1, sink: 22, spill: 0.6, curl: 0.25 }, [12, 22, -30], [14, 20, -32], EL)], [0.8, Object.assign({}, FOLD, { spill: 0.92, sink: 72 })], [1, Object.assign({}, FOLD, { spill: 1 })]]),
        };
      },
      LT: { title: 'The Weaver\'s robe', lead: 'You turn the robe over. It is threads, and every one of them is only a thread.', empty: 'It is a robe, and a great many threads.', label: 'The Phantom Weaver\'s robe (search)' } });
    F0.fig.after = (s, m, i) => { const up = m === 'death' ? 11 * step(i / (F0.MOVES.death.n - 1), 0.55, 0.72) : 0; return up > 0.5 ? rounded(s, up) : s; };
    // its feet stay where they are put: a whole turn of its six legs carries it 43 of the painting's pixels to each half
    const ch = F0.fig.choose, CYCLE = 2 * STEP / 0.58 / H0; F0.fig.choose = (e, dt) => { const r = ch(e, dt), M = e._m; if (!r || !M) return r; if (r.mv === 'walk') { M.gp226 = (M.gp226 || 0) + (e._spd || 0) * dt / (CYCLE * (e.scale || 1)); const n = F0.MOVES.walk.n; return { mv: 'walk', i: Math.floor((M.gp226 % 1) * n) % n }; } return r; };
  }
  // ================================================================ a Quiet
  {
    const W0 = 66, H0 = 160, CX = 33, J = { root: [33, 92], neck: [33, 32], shR: [18, 44], shL: [48, 44], elbowR: [12, 68], elbowL: [54, 68], handR: [8, 92], handL: [59, 92], hipR: [25, 94], hipL: [41, 94], kneeR: [23, 122], kneeL: [43, 122], ankleR: [21, 152], ankleL: [46, 152] };
    // the body, from the hips up: each piece [top, foot of it] in the painting, and then the legs, which are only where the smoke ends
    const SP = [[72, 100], [52, 78], [33, 58], [4, 40]], AT = [94, 74, 55, 36], FR = 14;
    let B = null;
    function touch(m) {
      B = bench(m, CX, H0); const { cut, at, own } = B; own(() => null);
      SP.forEach(([y0, y1], i) => cut('s' + i, 48, y1 - y0, [24, AT[i] - y0], (x, y) => { x += 9; y += y0; if (Math.abs(x - 33) > [17, 16, 21, 13][i]) return null; if (i === 3 && y < 29 && Math.hypot((x - 33) / 8.6, (y - 17) / 12) > 1) return null; const c = at(x, y) || (i < 3 && Math.abs(x - 33) < 11 ? 1 : 0); return c ? [rgb(20, 16, 14), [14, 13, 14, 11][i] * Math.sqrt(Math.max(0.05, 1 - ((x - 33) / [17, 16, 21, 12.5][i]) ** 2)) * (i === 3 && y < 17 ? Math.sqrt(Math.max(0.06, 1 - ((17 - y) / 12.5) ** 2)) : 1)] : null; }));
      for (const s of ['R', 'L']) { const X = (x) => (s === 'R' ? x : 66 - x), o = { e: 3, depth: 1.15 };   // (the hands are left out: it ends in smoke)
        limb(B, 'a' + s, [X(19), 44], [X(12), 68], 6.8, o); limb(B, 'b' + s, [X(12), 67], [X(7.5), 94], 6.2, Object.assign({}, o, { e: 2, thin: true, ok: (x, y, q, t, l) => Math.abs(q) < 6.2 * (1.05 - 0.75 * t / l) }));
        limb(B, 'c' + s, [X(25), 92], [X(22.5), 122], 9, o); limb(B, 'd' + s, [X(22.5), 121], [X(20.5), 157], 8.6, Object.assign({}, o, { thin: true, ok: (x, y, q, t, l) => Math.abs(q) < 8.6 * (1.05 - 0.55 * t / l) })); }
      // what it comes to in the water: a small pool of itself, in two halves, that swells a little in the middle
      for (const s of ['R', 'L']) cut('p' + s, 58, 42, [s === 'R' ? 57 : 1, 41], (x, y) => { const X = s === 'R' ? 57 - x : x - 1, z = 41 - y - 9, u = X / (56 - 3 * noise(Math.floor(z / 3), 7)), o = Math.sqrt(Math.max(0, 1 - u * u)), top = 10 * o + 13 * Math.exp(-(((X - (s === 'L' ? 6 : -6)) / 15) ** 2)); return X >= -0.6 && u < 1 && z <= top && z >= -8 * o ? [rgb(20, 16, 14), z > 10 ? 15 : Math.max(2, 44 * o)] : null; });
      // "with a sort of fringe along its underside that moved"
      for (let i = 0; i < FR; i++) for (const k of [0, 1]) cut('f' + i + k, 7, 17, [3.5, 1.5], (x, y) => { const t = (y - 1.5) / 14; return Math.abs(x - 3.5) < (k ? 2.4 : 3) * (k ? 1 - 0.7 * t : 1) ? [rgb(20, 16, 14), k ? 1.4 : 2] : null; });
    }
    const NUM = ['wv', 'c0', 'c1', 'c2', 'c3', 'y0', 'y3', 'up', 'fd', 'hug', 'drop', 'tail', 'open', 'rip', 'thin', 'fat', 'slack', 'pool', 'cold'];
    function bones(T, P, c) {
      const { K, add, mv, mm, rz, rx } = c, w = P.wv || 0, hug = P.hug || 0, drop = P.drop || 0, tail = P.tail || 0, open = P.open || 0, rip = P.rip || 0, slack = P.slack || 0, put = (n, R, at) => { T[n] = { R, c: at, j0: B.CUT[n].j0 }; }, D = [0, 0, -1];
      const lie = (at, d, l) => { if (at[2] + d[2] * l > 1.5 * K) return nrm(d); const z = clamp((1.5 * K - at[2]) / l, -0.97, 0.97), f = Math.hypot(d[0], d[1]) || 1, g = Math.sqrt(1 - z * z); return [(d[0] || 0.1) / f * g, (d[1] || 0.1) / f * g, z]; };
      let at = [(P.sway || 0) * K, (P.fd || 0) * K, (68 + (P.up || 0)) * K]; const hip = at.slice(), R = [], pos = [];
      // up from the hips, each piece bent on from the one below, and turned a little further round than it
      for (let i = 0; i < 4; i++) { const u = i / 3, a = -(P['c' + i] || 0) + 0.025 * sin(w - i * 0.9), side = 0.035 * sin(w - i * 1.1) + 0.26 * rip * sin(w * 5 - i * 1.5); R[i] = mm(rz((P.y0 || 0) + ((P.y3 || 0) - (P.y0 || 0)) * u), mm(rx(a), ry(side))); pos[i] = at; put('s' + i, R[i], at); at = add(at, mv(R[i], [0, 0, (i < 3 ? AT[i] - AT[i + 1] : 0) * K])); }
      for (const s of ['R', 'L']) {
        const sg = s === 'R' ? -1 : 1, sh = add(pos[2], mv(R[2], [sg * 14.5 * K, 0, 11 * K])), o = nrm(mv(R[2], [sg, 0, 0])), f = nrm(mv(rz((P.y3 || 0) * 0.7), [0, 1, 0])), wv = sin(w * 1.2 + sg);
        let d = nrm([o[0] * (0.3 + 0.55 * open) + 0.05 * wv, o[1] * 0.3 + f[1] * (0.05 + 0.4 * hug) + f[0] * 0, -1 + 0.35 * open]); d = nrm([d[0] + f[0] * 0.4 * hug, d[1], d[2]]); d = lie(sh, d, 25 * K); put('a' + s, along(d, f), sh); const el = add(sh, [d[0] * 25 * K, d[1] * 25 * K, d[2] * 25 * K]);
        let e = nrm([o[0] * (0.16 + 0.4 * open - 0.75 * hug) + 0.1 * sin(w * 1.2 + sg - 1), f[1] * (0.05 + 0.2 * hug) - 0.12 * tail, -1]); e = lie(el, e, 27 * K); put('b' + s, along(e, f), el);
        const join = Math.max(tail, drop * (1 - slack)), h = add(hip, mv(R[0], [sg * (8 - 5 * join) * K, 0, 2 * K])); d = lie(h, nrm([sg * (0.08 - 0.16 * join + 0.5 * slack), -0.85 * tail + 0.06 * sin(w - 0.8 + sg) + 0.3 * slack * sg, -1]), 30 * K); put('c' + s, along(d, [0, 1, 0.1]), h); const k = add(h, [d[0] * 30 * K, d[1] * 30 * K, d[2] * 30 * K]); d = lie(k, nrm([sg * (0.05 - 0.14 * join + 0.9 * slack), -1.5 * tail + 0.12 * sin(w - 1.8 + sg), -1]), 36 * K); put('d' + s, along(d, [0, 1, 0.1]), k);
      }
      // the fringe hangs from the edge of it, all round, and is the first of it to come down over anyone
      for (let i = 0; i < FR; i++) { const a = (i + 0.5) / FR * 2 * PI, j = i % 2 ? 2 : 1, o = nrm(mv(R[j], [cos(a), sin(a), 0])), b = add(pos[j], mv(R[j], [cos(a) * (j === 2 ? 16 : 12) * K, sin(a) * 8 * K, (j === 2 ? 5 : 3) * K])); let p = b;
        for (const k of [0, 1]) { const v = sin(w * 1.3 + i * 2.1 - k * 1.3), g = (0.42 + 0.7 * open) * (1 - 0.5 * drop); const d = lie(p, nrm([o[0] * g + 0.16 * v, o[1] * g + 0.14 * cos(w + i * 1.7 - k) - 0.7 * tail, -1 + 0.5 * open - 0.35 * o[2]]), 14 * K); put('f' + i + k, along(d, o), p); p = add(p, [d[0] * 14 * K, d[1] * 14 * K, d[2] * 14 * K]); } }
      for (const b of ['torso', 'head', 'armUR', 'armFR', 'armUL', 'armFL']) delete T[b];
      if (P.pool >= 0.5) { for (const k in T) if (B.CUT[k]) delete T[k]; for (const s of ['R', 'L']) put('p' + s, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 2.5 * K]); }
    }

    // ---- smoke. From its own outline inward the painting is: a frayed taupe line, a dark one, another, and then black; and here it
    // is laid on again round whatever shape the body has, wavering, six steps of it that come round. thin at the edge, near solid within
    const SIN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * 2 * PI); const sn = (a) => SIN[(a * 162.9746617) & 1023], PAD = 14;
    // what in the curling does not change from one of the six to the next, reckoned once for each place in the picture
    const FADE = new Float32Array(1025); for (let i = 0; i <= 1024; i++) FADE[i] = Math.pow(i / 1024, 0.7);
    let CW = 0, CH = 0, CN = null, CG = null, CT = null;
    function curl(W, H) {
      if (W <= CW && H <= CH) return; CW = Math.max(CW, W + 24); CH = Math.max(CH, H + 24); CN = new Float64Array(CW * CH); CG = new Float64Array(CW * CH); CT = new Float64Array(CW * CH);
      for (let y = 0, i = 0; y < CH; y++) for (let x = 0; x < CW; x++, i++) { CN[i] = sn(x * 0.043 + y * 0.029 + 7) + sn(y * 0.05 - x * 0.03 + 15); CG[i] = 0.75 + 0.5 * sn(y * 0.07 + x * 0.045 + 21); CT[i] = 0.5 + 0.5 * sn(x * 0.11 + y * 0.07 + 30); }
    }
    function smoke(s, ph, o) {
      const w = s.w, h = s.h, W = w + 2 * PAD, H = h + PAD, n = W * H, th = ph / 6 * 2 * PI, sd = new Float32Array(n), out = new Uint32Array(n), thin = o.thin || 0, more = 1 + 1.4 * thin, foot = o.foot, fat = o.fat || 0, cold = o.cold || 0;
      // how far each point is from its outline: more than nothing within, less than nothing without. (Phase 226, the cost: one going over
      // for both, in a border that counts for nothing)
      const V = W + 2, D = new Float32Array(V * (H + 1)).fill(-1e9);
      for (let y = 0; y < H; y++) for (let x = 0, q = (y + 1) * V + 1; x < W; x++, q++) D[q] = y >= PAD && x >= PAD && x < PAD + w && s.data[(y - PAD) * w + x - PAD] >>> 24 ? 99 : -99;
      const pass = (q, x, r) => {
        let d = D[q], v;
        if (d > 0) { v = D[q + x]; v = v > 0 ? v + 1 : 1; if (v < d) d = v; if (r) { v = D[q + r]; v = v > 0 ? v + 1 : 1; if (v < d) d = v; v = D[q + r + x]; v = v > 0 ? v + 1.414 : 1.414; if (v < d) d = v; v = D[q + r - x]; v = v > 0 ? v + 1.414 : 1.414; if (v < d) d = v; } }
        else { v = D[q + x]; v = v < 0 ? v - 1 : -1; if (v > d) d = v; if (r) { v = D[q + r]; v = v < 0 ? v - 1 : -1; if (v > d) d = v; v = D[q + r + x]; v = v < 0 ? v - 1.414 : -1.414; if (v > d) d = v; v = D[q + r - x]; v = v < 0 ? v - 1.414 : -1.414; if (v > d) d = v; } }
        D[q] = d;
      };
      for (let y = 0; y < H; y++) for (let x = 0, q = (y + 1) * V + 1; x < W; x++, q++) pass(q, -1, -V);
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1, q = (y + 1) * V + W, r = y < H - 1 ? V : 0; x >= 0; x--, q--) pass(q, 1, r);
      for (let y = 0, i = 0; y < H; y++) for (let x = 0, q = (y + 1) * V + 1; x < W; x++, q++, i++) sd[i] = D[q] > 0 ? D[q] - 0.5 : D[q] + 0.5;
      curl(W, H); const WX = new Float32Array(W), WZ = new Float32Array(W), WY = new Int32Array(W).fill(-1), deep = thin > 0 ? 1e9 : 16;                             // further in than this it is black whatever the smoke does (it wavers two pixels there, and the last line is at sixteen)
      for (let y = 0; y < H; y++) { const low = foot ? clamp((H - y) / 26, 0.35, 1) : 1, black = (Math.round(low * 255) << 24 | 4 << 16 | 5 << 8 | 6) >>> 0; for (let x = 0; x < W; x++) {
        const i = y * W + x; if (sd[i] < -PAD + 1) continue; if (sd[i] >= deep) { out[i] = black; continue; }
        // it curls as it goes up: small loops at the edge, long slow ones within
        const k = y * CW + x, n1 = CN[k], z = x >> 1, Y2 = y & ~1;
        if (WY[z] !== Y2) {                                        // (the wave is long: one reckoning of it does for four points side by side)
          const X2 = x & ~1, K = Y2 * CW + X2, m1 = CN[K], g = CG[K]; WY[z] = Y2; WX[z] = (3.6 * sn(Y2 * 0.27 + m1 * 2.2 + th) + 2.6 * sn(Y2 * 0.12 - X2 * 0.06 + m1 * 1.3 + th + 2)) * g; WZ[z] = 3 * sn(X2 * 0.24 + m1 * 2 - th + 4) * g;
        }
        const a = clamp(1.25 - Math.max(0, sd[i]) / 16, 0.15, 1.25) * more, dx = WX[z] * a, dy = WZ[z] * a;
        const X = clamp(x + dx, 0, W - 1.01), Y = clamp(y + dy, 0, H - 1.01), x0 = X | 0, y0 = Y | 0, u = X - x0, v = Y - y0, j = y0 * W + x0, d = ((sd[j] * (1 - u) + sd[j + 1] * u) * (1 - v) + (sd[j + W] * (1 - u) + sd[j + W + 1] * u) * v) / 2 + 1.7 + fat - (3.4 * thin) * (1 + n1 * 0.5);   // (in the painting's pixels)
        if (d < -1.6) continue;
        const ring = 0.5 + 0.5 * sn((d + 0.3 * n1) * 2.3 + 0.4), fall = d <= 0 ? 1 : d >= 8 ? 0 : 1 - d / 8, l = fall === 0 ? 0 : Math.min(1.05, 0.16 + 0.95 * ring) * FADE[(fall * 1024 + 0.5) | 0], t = CT[k];
        const al = d < 0 ? 0.3 * (1 + d / 1.6) * (0.4 + 0.6 * ring) : d >= 5.5 ? 1 : Math.min(1, 0.52 + 0.34 * ring + 0.5 * step(d, 0.4, 5.5)), A = al * low * (1 - 0.55 * thin);
        if (A > 0.02) out[i] = (((A * 255 + 0.5) | 0) << 24 | (4 + (84 + 14 * t + 78 * cold) * l) << 16 | (5 + (106 + 6 * t + 50 * cold) * l) << 8 | (6 + (128 - 6 * t + 14 * cold) * l)) >>> 0;
      } }
      return { w: W, h: H, data: out, emit: null, _mask: null, hs: s.hs * H / h, cx: (s.cx * w + PAD) / W, dy: s.dy, paintfolk: true, air: true, rim: true };   // (rim: its edge is never quite lost, js/sprites21.js)
    }
    const F0 = make({ key: 'quiet', sprite: 'quiet', w: W0, h: H0, cx: CX, J, hipZ: 68, grip: [8, 92, 7, 104], sits: true, die: 2.6, faces: true, num: NUM, barrel: {},
      parts: [['torso', 'torso', [[33, 40, 33, 90, 16]], { cap: 11 }]], ghosts: [], over: PAGES(4), touch, rig: { bones, isle: 1 }, guard: () => Object.assign({ twC: 0, lean: 0, headPitch: 0 }, LEGS),
      moves(F) {
        const G = F.G, mk = (n, rate, keys, x) => seq(F, NUM, n, rate, keys, x), S = (o) => Object.assign({ c1: 0.04, c2: 0.1, c3: 0.22, up: 3 }, o), T2 = 2 * PI;
        const loop = (n, period, f) => run(F, n, 6, (u) => S(Object.assign({ wv: u * T2 }, f(sin(u * T2), cos(u * T2)))), { loop: true, period });
        // hanging over you: the whole length of it bends at the hips and again at the shoulders, like smoke under a ceiling, and all its edge hangs
        const HUNG = { c0: 0.1, c1: 0.46, c2: 1.02, c3: 1.75, up: 36, fd: -8, tail: 0.25, open: 0.55, drop: 0.6 };
        // and settled: it has come down on both sides, round, and closes at the front. Nothing of it presses
        const SHAWL = { c0: 0.24, c1: 0.62, c2: 1.02, c3: 1.6, up: 18, fd: 6, tail: 0, open: 0.22, hug: 0.8, drop: 1, slack: 0.04 };
        const WRAP = Object.assign({}, SHAWL, { up: 23, open: 0.4, hug: 0.55 });
        const SLACK = { c0: 1.05, c1: 1.45, c2: 1.62, c3: 1.75, up: -52, fd: -14, drop: 1, slack: 1, open: 0.1 };
        const PIN = { c0: -0.12, c1: -0.3, c2: 0.35, c3: 1.25, up: -6, fd: -9, drop: 0.9, open: 0, slack: 0.2 };
        // (it is seen as it is headed: the foot of it lags behind)
        const ROUND = (d) => mk(12, 5, [[0, S({ c3: 0.4, c2: 0.2 })], [0.35, S({ y0: -0.95 * d, y3: 0.35 * d, c2: 0.2, c3: 0.55, sway: d })], [0.65, S({ y0: -0.6 * d, y3: 0.15 * d, c2: 0.2, c3: 0.5 })], [1, S({ c1: 0.08, c2: 0.2, c3: 0.42 })]]);
        return {
          idle: loop(12, 4.8, (s, k) => ({ up: 3 + 1.8 * s, c2: 0.1 + 0.03 * k })), ready: loop(12, 3.6, (s, k) => ({ up: 4 + 1.8 * s, c1: 0.08, c2: 0.2 + 0.03 * k, c3: 0.42 })), alert: F.pose(4, [[0, G(S({}))], [1, G(S({ c1: 0.08, c2: 0.2, c3: 0.42 }))]]),
          // no step: it is drawn along by the top, and the rest comes after
          walk: loop(12, 1, (s, k) => ({ up: 6 + 1.4 * s, c0: 0.16, c1: 0.24, c2: 0.36, c3: 0.6 + 0.03 * k, tail: 0.5 + 0.05 * s, fd: 2 })),
          settle: mk(24, 9, [[0, S({ c1: 0.08, c2: 0.2, c3: 0.42, up: 4 })], [0.4, HUNG], [0.56, Object.assign({}, HUNG, { up: 38 })], [1, WRAP]]),
          lean: mk(16, 11, [[0, WRAP], [0.4, SHAWL], [0.7, Object.assign({}, SHAWL, { up: 16 })], [1, SHAWL]]),
          leaning: run(F, 12, 6, (u) => Object.assign({}, SHAWL, { wv: 11 + u * T2, up: 18 + 1.3 * sin(u * T2), hug: 0.8 + 0.05 * cos(u * T2) }), { loop: true, period: 4 }),
          pinned: mk(24, 12, [[0, Object.assign({}, SHAWL, { rip: 0.6 })], [0.1, Object.assign({}, PIN, { rip: 1.3, up: 2, c1: -0.42 })], [0.3, Object.assign({}, PIN, { rip: 0.7 })], [0.6, Object.assign({}, PIN, { rip: 0.18 })], [1, Object.assign({}, PIN, { rip: 0.1, up: -9 })]]),
          turn: ROUND(1), turnB: ROUND(-1),
          swell: run(F, 12, 12, (u) => { const k = 0.5 - 0.5 * cos(u * T2); return Object.assign({}, SHAWL, { wv: 11 + u * T2, up: 18 + 4 * k, open: 0.22 + 0.16 * k, fat: 0.6 + 1.5 * k, c0: 0.24 - 0.06 * k }); }, { loop: true, period: 1.2 }),
          shrunk: run(F, 12, 6, (u) => ({ wv: u * T2, pool: 1, cold: 1, fat: 1 + 0.5 * sin(u * T2) }), { loop: true, period: 6 }),
          flinchBack: F.pose(4, [[0, G(S({}))], [0.4, G(S({ wv: 1, rip: 0.8, c0: -0.12, c2: -0.05, fd: -4 }))], [1, G(S({ wv: 2 }))]]), flinchL: F.pose(4, [[0, G(S({}))], [0.4, G(S({ wv: 1, rip: 0.9, sway: -4 }))], [1, G(S({ wv: 2 }))]]), flinchR: F.pose(4, [[0, G(S({}))], [0.4, G(S({ wv: 2.2, rip: 0.9, sway: 4 }))], [1, G(S({ wv: 3 }))]]),
          stagger: loop(12, 2.2, (s) => ({ up: -4, c0: 0.1, c1: 0.2, c2: 0.5, c3: 1, sway: 2.5 * s, rip: 0.15, slack: 0.2, drop: 0.7 })),
          // "It got smaller, and colder, and finally slack"; and it comes apart like wet paper (js/wilds.js), and is not there
          death: mk(20, 9, [[0, S({ rip: 0.8 })], [0.3, S({ c0: 0.3, c1: 0.7, c2: 1.05, c3: 1.5, up: -18, slack: 0.4, drop: 0.8, thin: 0.05 })], [0.5, Object.assign({}, SLACK, { thin: 0.1 })], [0.6, { pool: 1, cold: 0.6, thin: 0.15 }], [0.78, { pool: 1, cold: 1, thin: 0.25 }], [1, { pool: 1, cold: 1, thin: 1.4 }]]),
        };
      },
      LT: { title: 'Where the Quiet was', lead: 'There is a cold place on the ground, and a little frost.', empty: 'There is nothing here. It is only cold.', label: 'Where the Quiet was (search)' } });
    const FG = F0.fig; FG.gone = true;   // it leaves nothing; what it had lies on the ground, as before
    FG.after = (s, m, i) => { const mv = F0.MOVES[m], q = MOVES203.poseAt(mv, mv.loop ? i / mv.n : i / Math.max(1, mv.n - 1), { NUM: ['thin', 'fat', 'cold', 'pool'], REST: F0.REST }), a = smoke(s, reduced() ? 0 : i % 6, { thin: clamp(q.thin || 0, 0, 1.6), fat: q.fat || 0, cold: q.cold || 0, foot: !/shrunk|death/.test(m) }); if (q.pool >= 0.5) a.hs *= 1.7; return a; };   // (a pool lies wider than the thing stood)
    // a lean goes on for as long as you stand in it: once it has settled the same picture breathes. (And a slow one, a third of a cell a second, is still going)
    const ch = FG.choose; FG.choose = (e, dt) => { const r = ch(e, dt), M = e._m; if (!r || !M) return r; e.animAlpha = 1;   // (js/anim.js breathed the whole of it in and out; the smoke does that now, and js/air11.js says how much is seen through it)
      // what the water takes from it is no wound: it does not redden and it does not start. (A blow does; the water takes less than half a point at a time, and a guest is told in hundredths)
      const lost = (M.hp226 == null ? e.hp : M.hp226) - e.hp; M.hp226 = e.hp; if (r.mv === 'shrunk') { if (lost > 1.5) M.hit226 = 0.3; if (M.hit226 > 0) M.hit226 -= dt; else { e._hurt = 0; e.animHurt = 0; } } e.animGlow = Math.max(e.animGlow || 0, 0.3);
      const d = WAY(e, M); if (r.mv === 'turn' && d < 0) return { mv: 'turnB', i: r.i }; const last = F0.MOVES.lean.n - 1; if (r.mv === 'lean' && r.i >= last) { M.ln226 = (M.ln226 || 0) + dt; const L = F0.MOVES.leaning; return { mv: 'leaning', i: Math.floor((M.ln226 / L.period % 1) * L.n) % L.n }; } if (r.mv !== 'lean') M.ln226 = 0;
      if ((r.mv === 'idle' || r.mv === 'ready') && (e._spd || 0) > 0.06) { M.ph = (M.ph || 0) + e._spd * dt / 0.8; const n = F0.MOVES.walk.n; return { mv: 'walk', i: Math.floor((((M.ph % 1) + 1) % 1) * n) % n }; } return r; };
    let still = reduced(); try { GFX.onChange(() => { const v = reduced(); if (v !== still) { still = v; E.clearF(FG); } }); } catch (e) { /* no settings */ }
    // what lies where one was (js/game.js dropLoot): a ring of frost ("There was a fine frost on his eyelashes", Book Three, Part Three, l.1149), and something small in it
    try { const w = 72, h = 30, d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x - 35.5) / 35, v = (y - 16) / 13, q = Math.hypot(u, v), n = noise(x, y), a = noise(x >> 2, y >> 1); if (q < 1 && n < (q > 0.55 ? 0.95 - q * 0.75 : 0.5) + 0.25 * a) { const l = 0.62 + 0.38 * n; d[y * w + x] = rgb(176 * l, 200 * l, 220 * l); }
        const s = Math.hypot((x - 34) / 9, (y - 15) / 4.2); if (s < 1) { const l = 0.5 + 0.7 * (1 - (y - 11) / 8); d[y * w + x] = rgb(84 * l, 80 * l, 84 * l); } if (Math.abs(x - 40) + Math.abs(y - 13) < 2.4) d[y * w + x] = rgb(238, 232, 214); }
      Engine.sprites.q226_left = { w, h, data: d }; } catch (e) { /* the game's own picture */ }
  }
})();
