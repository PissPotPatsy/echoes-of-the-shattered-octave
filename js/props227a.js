// ============================================================
//  props227a — Phase 227: what lies under Oakhaven, drawn.
//
//  The things the two dungeons under the town are furnished with and the game had no picture of (js/mods.js lists their
//  names; a pack can place them, and can bring no picture of its own):
//    p227_laid / p227_laid_quiet   a stone ledge in the wall and somebody laid on it under a cloth: still humming, the
//                                  cloth trembling at the head; or quiet, with a flat stone out of the river by the head
//    p227_fleece                   wool with something in it (soaked and on the floor; the dry one hangs on a peg)
//    p227_peg, p227_brick, p227_hooks, p227_reeds, p227_staves, p227_basket, p227_lintel
//  In the 3D view each is built of real geometry (one pass, order 26, with js/lived160.js's mesh and its shader, lit by the
//  room's own lamps), standing against the wall nearest to it; the painted pictures below are for the classic renderer and
//  are not drawn in the 3D view. In our own pack (mod:under_oakhaven) each thing knows itself by its id, and is as the
//  words of the dungeon have it: the tablecloth and its thimble, the plait, the boots, the box of letters, the tin cup,
//  the barrow, the straw, the good blanket; the chalk on the brick is written in chalk. In anybody else's pack a shelf is
//  a shelf, and its cloth is chosen by where it stands.
//  Books: Book One l.308 (the jaws of the dead bound with linen, "a flat stone on each tongue"); Book Four l.1681. Nobody
//  here moves: it is the cloth that trembles (under Reduce motion it is still). No random numbers; nothing is saved.
// ============================================================
'use strict';

const PROPS227A = (() => {
  const OURS = 'mod:under_oakhaven:';
  const NAMES = ['p227_laid', 'p227_laid_quiet', 'p227_fleece', 'p227_peg', 'p227_brick', 'p227_hooks', 'p227_reeds', 'p227_staves', 'p227_basket', 'p227_lintel', 'p227_empty'];   // (p227_empty: ours alone, no pack can name it: an empty shelf's painted picture, put on by its id below)
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('props227a: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hash = (a, b, c) => { let h = Math.imul((a | 0) + 0x9e37, 374761393) ^ Math.imul((b | 0) + 0x7f4a, 668265263) ^ Math.imul((c | 0) + 0x1b87, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const reduced = () => { try { return !!(GFX.reduceMotion || GFX.reducedMotion || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)); } catch (e) { return false; } };
  const C = {
    stone: [0.40, 0.385, 0.35], stoneDark: [0.27, 0.26, 0.24], river: [0.56, 0.575, 0.55], linen: [0.80, 0.76, 0.66], household: [0.70, 0.66, 0.56], shawl: [0.78, 0.72, 0.60],
    red: [0.48, 0.17, 0.13], blue: [0.22, 0.28, 0.42], grey: [0.42, 0.40, 0.37], coat: [0.33, 0.24, 0.16], black: [0.16, 0.15, 0.16], blanket: [0.335, 0.235, 0.19], sack: [0.50, 0.42, 0.29],
    skin: [0.60, 0.55, 0.47], hair: [0.47, 0.44, 0.40], hairDark: [0.27, 0.2, 0.14], oak: [0.36, 0.26, 0.17], oakDark: [0.23, 0.165, 0.11], iron: [0.17, 0.165, 0.17], tin: [0.56, 0.57, 0.58], brass: [0.58, 0.44, 0.2],
    leather: [0.25, 0.165, 0.10], wool: [0.72, 0.68, 0.57], woolWet: [0.36, 0.345, 0.30], straw: [0.70, 0.58, 0.32], leaf: [0.30, 0.42, 0.17], chalk: [0.40, 0.40, 0.37], brick: [0.42, 0.22, 0.16],
    crock: [0.50, 0.36, 0.23], glass: [0.50, 0.66, 0.44], glassGold: [0.76, 0.70, 0.40], withy: [0.46, 0.34, 0.19], paper: [0.82, 0.78, 0.66], bread: [0.56, 0.36, 0.17], tallow: [0.84, 0.78, 0.6],
  };

  // ---------------------------------------------------------------- shapes (x, y in cells; z in game units, a person 1.0)
  const ZK = 0.61875, PAINT = [0.33, 0.31, 0.26];
  // a frame for a thing on a wall: a along the wall, b out from it; P(a, b) is the point
  function frame(m, x, y, off) {
    const run = (dx, dy) => { let t = 0; while (t < 3) { const i = Math.floor(x + dx * (t + 0.03)), j = Math.floor(y + dy * (t + 0.03)); if (i < 0 || j < 0 || i >= m.w || j >= m.h || m.cells[j * m.w + i]) break; t += 0.03; } return t; };
    let best = null; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const d = run(dx, dy); if (!best || d < best[2] - 0.02) best = [dx, dy, d]; }
    const [wx, wy, d] = best;
    // out = away from the wall, along = to the right hand of somebody who faces the wall
    const F = { ox: -wx, oy: -wy, ax: -wy, ay: wx, wall: d };
    F.cx = x + wx * d; F.cy = y + wy * d; if (off != null && d > off + 0.02 && off >= 0) { /* it stands at the wall whatever its place says */ }
    F.P = (a, b) => [F.cx + F.ax * a + F.ox * b, F.cy + F.ay * a + F.oy * b];
    F.N = (a, b, z) => [F.ax * a + F.ox * b, F.ay * a + F.oy * b, z];
    return F;
  }
  // a frame in the open: turned by `ang`
  function loose(x, y, ang) { const c = Math.cos(ang), s = Math.sin(ang), F = { cx: x, cy: y, ax: c, ay: s, ox: -s, oy: c, wall: 9 }; F.P = (a, b) => [x + c * a - s * b, y + s * a + c * b]; F.N = (a, b, z) => [c * a - s * b, s * a + c * b, z]; return F; }

  // a box in a frame: a0..a1 along, b0..b1 out, z0..z1 up
  function box(M, F, a0, a1, b0, b1, z0, z1, col, mat, o) {
    o = o || {}; const v = (a, b, z) => { const p = F.P(a, b); return [p[0], p[1], z]; }, m = mat || 0, la = Math.abs(a1 - a0), lb = Math.abs(b1 - b0);
    const uv = (u0, u1, w0, w1) => [[u0, w0], [u1, w0], [u1, w1], [u0, w1]];
    if (o.top !== false) M.quad(v(a0, b0, z1), v(a1, b0, z1), v(a1, b1, z1), v(a0, b1, z1), [0, 0, 1], o.topCol || col, m, uv(a0, a1, b0, b1));
    if (z0 > 0.01) M.quad(v(a0, b0, z0), v(a1, b0, z0), v(a1, b1, z0), v(a0, b1, z0), [0, 0, -1], mul(col, 0.6), m, uv(a0, a1, b0, b1));
    M.quad(v(a0, b1, z0), v(a1, b1, z0), v(a1, b1, z1), v(a0, b1, z1), F.N(0, 1, 0), col, m, uv(a0, a1, z0, z1));
    M.quad(v(a0, b0, z0), v(a1, b0, z0), v(a1, b0, z1), v(a0, b0, z1), F.N(0, -1, 0), col, m, uv(a0, a1, z0, z1));
    M.quad(v(a1, b0, z0), v(a1, b1, z0), v(a1, b1, z1), v(a1, b0, z1), F.N(1, 0, 0), col, m, uv(b0, b0 + lb, z0, z1));
    M.quad(v(a0, b0, z0), v(a0, b1, z0), v(a0, b1, z1), v(a0, b0, z1), F.N(-1, 0, 0), col, m, uv(b0, b0 + lb, z0, z1));
    return la;
  }
  // a curved sheet: f(u, v) -> [a, b, z] in a frame, u and v 0..1; its colour by square; normals from the sheet itself
  function sheet(M, F, nu, nv, f, col, mat, up) {
    const G0 = [], N0 = [];
    const at = (u, v) => { const q = f(u, v), p = F.P(q[0], q[1]); return [p[0], p[1], q[2]]; };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, e = 0.02; G0.push(at(u, v));
      const a = at(Math.min(1, u + e), v), b = at(Math.max(0, u - e), v), c = at(u, Math.min(1, v + e)), d = at(u, Math.max(0, v - e));
      const x1 = a[0] - b[0], y1 = a[1] - b[1], z1 = (a[2] - b[2]) * ZK, x2 = c[0] - d[0], y2 = c[1] - d[1], z2 = (c[2] - d[2]) * ZK;
      let n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
      const w = up || [0, 0, 1], s = typeof w === 'function' ? w(G0[G0.length - 1], n) : n[0] * w[0] + n[1] * w[1] + n[2] * w[2]; N0.push(s < 0 ? [-n[0], -n[1], -n[2]] : n);
    }
    const W = nu + 1, a = M.a, m = mat || 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const c = typeof col === 'function' ? col((i + 0.5) / nu, (j + 0.5) / nv) : col; if (!c) continue;
      const k = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i];
      for (const t of [k[0], k[1], k[2], k[0], k[2], k[3]]) { const p = G0[t], n = N0[t]; a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m, (t % W) / nu * 0.9, ((t / W) | 0) / nv * 0.5); }
      M.n += 6;
    }
  }
  // a ball drawn out: centre (a, b, z) in a frame, half-sizes in cells (across) and game units (up)
  function ball(M, F, a, b, z, ra, rb, rz, col, mat, n, o) {
    o = o || {}; const c0 = F.P(a, b);
    sheet(M, F, n || 10, Math.max(4, ((n || 10) / 2) | 0), (u, v) => { const t = u * Math.PI * 2, p = (o.half ? 0.5 * v : v) * Math.PI, s = Math.sin(p), w = o.lump ? 1 + (hash(Math.round(t * 3), Math.round(p * 4), o.lump) - 0.5) * 0.22 : 1; return [a + Math.cos(t) * s * ra * w, b + Math.sin(t) * s * rb * w, z + Math.cos(p) * rz]; },
      col, mat, (p, q) => (p[0] - c0[0]) * q[0] + (p[1] - c0[1]) * q[1] + (p[2] - z) * q[2]);
  }
  // a rod between two points of a frame, four-sided
  function rod(M, F, p0, p1, r, col, mat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], flat = Math.abs(d[2]) * ZK < Math.hypot(d[0], d[1]);
    const v = (p, s, t) => { const L = Math.hypot(d[0], d[1]) || 1, q = flat ? [p[0] - d[1] / L * r * s, p[1] + d[0] / L * r * s, p[2] + r / ZK * t] : [p[0] + r * s, p[1] + r * t, p[2]], w = F.P(q[0], q[1]); return [w[0], w[1], q[2]]; };
    const S4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]], len = Math.hypot(d[0], d[1], d[2] * ZK);
    for (let k = 0; k < 4; k++) {
      const s = S4[k], t = S4[(k + 1) % 4], mx = (s[0] + t[0]) / 2, my = (s[1] + t[1]) / 2, L = Math.hypot(d[0], d[1]) || 1;
      const n = flat ? F.N(-d[1] / L * mx, d[0] / L * mx, my) : F.N(mx, my, 0);
      M.quad(v(p0, s[0], s[1]), v(p1, s[0], s[1]), v(p1, t[0], t[1]), v(p0, t[0], t[1]), n, col, mat || 0, [[0, 0], [len, 0], [len, r * 2], [0, r * 2]]);
    }
    const e0 = S4.map((s) => v(p0, s[0], s[1])), e1 = S4.map((s) => v(p1, s[0], s[1])), nn = flat ? F.N(d[0], d[1], 0) : [0, 0, Math.sign(d[2]) || 1], q = [[0, 0], [r, 0], [r, r], [0, r]];
    M.quad(e1[0], e1[1], e1[2], e1[3], nn, col, mat || 0, q); M.quad(e0[0], e0[1], e0[2], e0[3], [-nn[0], -nn[1], -nn[2]], col, mat || 0, q);
  }
  // a soft tube along a path of points: r(u) its radius, col(u, v, length), and a ripple in its thickness
  function tube(M, F, pts, r, col, ripple) {
    const seg = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] - pts[i - 1][2]) * ZK));
    const len = seg[seg.length - 1], at = (u) => { const d = Math.max(0, Math.min(1, u)) * len; let i = 1; while (i < seg.length - 1 && seg[i] < d) i++; const t = (d - seg[i - 1]) / (seg[i] - seg[i - 1] || 1), p = pts[i - 1], q = pts[i]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
    const soft = (u) => { const w = 0.045, a = at(u - w), b = at(u), c = at(u + w); return [0, 1, 2].map((k) => (a[k] + 2 * b[k] + c[k]) / 4); };
    let cur = null, cu = -1;
    const f = (u, v) => { if (cu !== u) { cu = u; const c = soft(u), a = soft(Math.max(0, u - 0.01)), b = soft(Math.min(1, u + 0.01)); let d = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZK]; const l = Math.hypot(...d) || 1; d = d.map((x) => x / l); let n = Math.hypot(d[0], d[1]) > 0.3 ? [-d[1], d[0], 0] : [1, 0, 0]; const m = Math.hypot(...n); n = n.map((x) => x / m); cur = { c, n, b: [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]] }; } const t = v * Math.PI * 2, q = r(u) * (ripple ? ripple(u, v, len) : 1), x = Math.cos(t) * q, y = Math.sin(t) * q; return [cur.c[0] + cur.n[0] * x + cur.b[0] * y, cur.c[1] + cur.n[1] * x + cur.b[1] * y, cur.c[2] + 0.02 + (cur.n[2] * x + cur.b[2] * y) / ZK]; };
    const nu = Math.ceil(len / 0.011); sheet(M, F, nu, 8, f, (u, v) => col(u, v, len), 5, (p, n) => { const c = soft(Math.round(uOf(p, F, soft, nu) * nu) / nu), w = F.P(c[0], c[1]); return (p[0] - w[0]) * n[0] + (p[1] - w[1]) * n[1] + (p[2] - c[2] - 0.02) * n[2]; });
  }
  function uOf(p, F, soft, nu) { let b = 0, bd = 9; for (let i = 0; i <= nu; i += 3) { const c = soft(i / nu), w = F.P(c[0], c[1]), d = (p[0] - w[0]) ** 2 + (p[1] - w[1]) ** 2 + ((p[2] - c[2]) * ZK) ** 2; if (d < bd) { bd = d; b = i / nu; } } return b; }
  // letters, three by five, drawn on a wall (or on a face `b` out from it) in chalk or paint: left to right for whoever faces the wall
  const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11153', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25573', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 1: '26227', 4: '55711', 7: '71222', '.': '00002', ',': '00024', '-': '00700', ' ': '00000', '|': '22222' };
  function write(M, F, text, a, z, px, b, col) {
    let x = a - (text.length * 4 - 1) * px / 2; const pz = px / ZK;
    for (const ch of text) {
      const g = FONT[ch] || FONT[' '];
      for (let r = 0; r < 5; r++) { const bits = +g[r]; let c = 0; while (c < 3) { if (!(bits & (4 >> c))) { c++; continue; } let e = c; while (e + 1 < 3 && (bits & (4 >> (e + 1)))) e++; const k = 0.82 + 0.3 * hash(x * 997, r, c), y1 = z - r * pz, a0 = x + c * px, a1 = x + (e + 1) * px, q = (u, w) => { const p = F.P(u, b); return [p[0], p[1], w]; };
        M.quad(q(a0, y1 - pz), q(a1, y1 - pz), q(a1, y1), q(a0, y1), F.N(0, 1, 0), mul(col, k), 3, [[a0, y1], [a1, y1], [a1, y1 + 0.02], [a0, y1 + 0.02]]); c = e + 1; } }
      x += 4 * px;
    }
  }

  // ---------------------------------------------------------------- somebody laid on a shelf
  // The body under a cloth: how high the cloth stands at `a` (head at -0.5, feet at 0.5) over the ledge, in game units.
  function rise(a, L) {
    const t = a / L, g = (c, w, h) => h * Math.exp(-((t - c) * (t - c)) / (w * w));
    return Math.max(0.02, g(-0.36, 0.085, 0.165) + g(-0.14, 0.16, 0.145) + g(0.10, 0.15, 0.105) + g(0.27, 0.09, 0.085) + g(0.42, 0.06, 0.125) + g(0.34, 0.09, 0.05));
  }
  const PLAIN = [{ col: 'household' }, { col: 'linen' }, { col: 'grey' }, { col: 'sack' }];
  const WHO = {
    d1: { cloth: 'linen', check: 'blue', hem: true }, d2: { cloth: 'shawl', fringe: true, plait: true }, d3: { lift: 2.1, cloth: 'grey', len: 0.78, body: 0.84, boots: true }, d4: { cloth: 'black', to: 0.19, len: 0.86, body: 0.60, head: 'hair', collar: true, box: true },
    d5: { cloth: 'coat', to: 0.18, head: 'hairDark', buttons: true, cup: true }, d6: { barrow: true, cloth: 'sack' }, d7: { cloth: 'household', key: true }, d8: { cloth: 'linen', straw: true }, e1: { empty: 'folded', lift: 1.5, cloth: 'grey' }, e2: { empty: 'folded', lift: 1.5, cloth: 'linen' }, e3: { empty: 'bare', lift: 1.5 }, d9: { lift: 2.0, cloth: 'blanket', square: true, stripe: true, strip: true },
  };
  // the cloth, as a sheet over the body and down over the ledge's lip; `sh` is how much it trembles, at `t`
  function cloth(M, F, L, D, z, w, sh, t) {
    const base = C[w.cloth] || C.household, body = w.body || Math.min(0.76, L * 0.82), hang = w.barrow ? 0.05 : 0.17, a0 = w.to ? -body / 2 + body * w.to : -L / 2 + 0.02, a1 = w.boots ? body / 2 - 0.12 : L / 2 - 0.02, mid = D * 0.47;
    const fold = w.square ? 0 : 0.014, sq = w.square;
    sheet(M, F, 30, 16, (u, v) => {
      const a = a0 + (a1 - a0) * u, flat = v < 0.78, b = flat ? 0.035 + (D - 0.015) * (v / 0.78) : D + 0.036 + 0.010 * Math.sin(u * 23), across = (b - mid) / 0.135;
      let h = rise(a, body) * Math.exp(-across * across * 0.9) * (w.barrow ? 1.15 : 1);
      const crease = fold * Math.sin(a * 37 + b * 9) * (0.4 + Math.min(1, h * 9)) + fold * 0.7 * Math.sin(b * 58 + a * 13) * (h > 0.03 ? 1 : 0.35);
      // the breath of the hum: it is the cloth over the mouth that shivers
      const near = Math.exp(-(((a + body * 0.36) / 0.13) ** 2)); if (sh) h += sh * near * Math.sin(t * 57 + a * 70 + b * 40);
      if (!flat) { const k = (v - 0.78) / 0.22; return [a, b, z - hang * k * (sq ? 1 : 0.86 + 0.14 * Math.sin(u * 17 + 1))]; }
      return [a, b, z + 0.012 + h + crease];
    }, (u, v) => {
      const k = 0.92 + 0.14 * hash(u * 31, v * 17, 3); let c = mul(base, k);
      if (w.check) { const p = (Math.floor(u * 15) % 5 === 0) !== (Math.floor(v * 8) % 4 === 0); if (p) c = mix(c, C[w.check], 0.62); }
      if (w.stripe && (u < 0.1 || u > 0.9) && Math.floor(u * 60) % 2 === 0) c = mix(c, C.linen, 0.55);
      if (w.fringe && v > 0.9) { if (Math.floor(u * 30) % 2) return null; c = mul(base, 0.88); }
      if (w.hem && v > 0.93) c = mix(c, C.blue, 0.7);
      return c;
    }, 1, F.N(0, 0.6, 0.8));
    return { a0, a1, body, mid };
  }
  function head(M, F, a, b, z, w, quiet) {   // a head on the ledge, seen only where the words show it: grey, the jaw dropped, the eyes shut
    const r = 0.052, zc = z + 0.095, hair = C[w.head];
    ball(M, F, a, b, zc, 0.07, r, 0.085, C.skin, 1, 14); ball(M, F, a - 0.036, b, zc - 0.02, 0.05, r * 1.06, 0.074, hair, 5, 12);
    ball(M, F, a + 0.012, b, zc + 0.084, 0.013, 0.010, 0.022, mul(C.skin, 1.02), 1, 6);                                   // the nose
    for (const s of [-1, 1]) { box(M, F, a - 0.014, a - 0.009, b + s * 0.022 - 0.010, b + s * 0.022 + 0.010, zc + 0.070, zc + 0.0835, mul(C.skin, 0.45), 1); box(M, F, a - 0.032, a - 0.026, b + s * 0.022 - 0.012, b + s * 0.022 + 0.012, zc + 0.066, zc + 0.084, hair, 5); }   // the lids; the brows, up
    if (!quiet) ball(M, F, a + 0.040, b, zc + 0.060, 0.014, 0.017, 0.016, [0.07, 0.045, 0.04], 1, 8);
    else { sheet(M, F, 10, 2, (u, v) => { const t = (u - 0.5) * Math.PI * 1.1; return [a + 0.046 + v * 0.026, b + Math.sin(t) * (r + 0.006), zc + Math.cos(t) * 0.082]; }, C.linen, 1); }   // the linen, under the jaw and up
  }
  const riverStone = (M, F, a, b, z, r, k) => ball(M, F, a, b, z + 0.022, r, r * 0.78, 0.03, mul(C.river, 0.92 + 0.2 * hash(k, 2, 5)), 6, 12);
  function laid(M, F, e, w, quiet, sh, t, part) {
    const L = w.len || 0.98, D = 0.40, z = w.barrow ? 0.34 : 0.40;
    if (part !== 'cloth') {
      if (w.barrow) barrow(M, F, z, quiet);
      else {
        // the ledge: a slab out of the wall on two corbels, and what has fallen under it
        box(M, F, -L / 2 - 0.03, L / 2 + 0.03, -0.01, D, z - 0.085, z, C.stone, 6, { topCol: mul(C.stone, 1.1) });
        box(M, F, -L / 2 - 0.01, L / 2 + 0.01, D, D + 0.012, z - 0.07, z - 0.02, mul(C.stone, 0.92), 6);
        for (const s of [-1, 1]) { box(M, F, s * (L / 2 - 0.15) - 0.07, s * (L / 2 - 0.15) + 0.07, -0.01, D * 0.72, z - 0.2, z - 0.085, C.stoneDark, 6); box(M, F, s * (L / 2 - 0.15) - 0.06, s * (L / 2 - 0.15) + 0.06, -0.01, D * 0.42, 0, z - 0.2, mul(C.stoneDark, 0.9), 6); }
        for (let i = 0; i < 4; i++) ball(M, F, (hash(e.x * 9, i, 1) - 0.5) * L, 0.1 + hash(e.y * 9, i, 2) * 0.3, 0.015, 0.03, 0.025, 0.03, mul(C.stoneDark, 1.1), 6, 6);
      }
      if (w.empty) {   // nobody: the cloth folded in four, a note under a stone; or only the ends of two candles
        if (w.empty === 'folded') { for (let i = 0; i < 4; i++) box(M, F, -0.17 + i * 0.004, 0.17 - i * 0.006, 0.08 + i * 0.004, 0.31 - i * 0.004, z + i * 0.022, z + i * 0.022 + 0.018, mul(C[w.cloth], 0.88 + 0.05 * i), 1); if (w.cloth === 'grey') { box(M, F, 0.24, 0.34, 0.14, 0.22, z, z + 0.004, C.paper, 7); riverStone(M, F, 0.30, 0.19, z - 0.004, 0.032, 3); } }
        else { stub(M, F, -0.1, 0.2, 3); stub(M, F, 0.03, 0.26, 8); for (let i = 0; i < 7; i++) ball(M, F, (hash(i, 1, 93) - 0.5) * 0.9, D + 0.05 + hash(i, 2, 93) * 0.2, 0.012, 0.03, 0.022, 0.02, C.stone, 6, 5); }
        return;
      }
      dressing(M, F, e, w, quiet, L, D, z);
      if (quiet) riverStone(M, F, -L / 2 + 0.09, D * 0.47 + 0.125, z + 0.006, 0.058, e.x * 7 | 0);
    }
    if (part !== 'rest' && !w.empty) cloth(M, F, L, D, z, w, sh, t);
  }
  function dressing(M, F, e, w, quiet, L, D, z) {
    const body = w.body || Math.min(0.76, L * 0.82), top = (a) => z + 0.02 + rise(a, body);
    if (w.check) { ball(M, F, -0.08, D * 0.47, top(-0.08) + 0.022, 0.013, 0.013, 0.03, C.tin, 6, 8); box(M, F, -0.12, -0.03, D * 0.47 - 0.03, D * 0.47 + 0.035, top(-0.08) + 0.002, top(-0.08) + 0.007, C.paper, 7); }
    if (w.plait) {   // her hair: over the edge of the shelf and along the floor, plaited; when she is quiet it lies in her lap
      const pts = quiet ? [[-0.30, 0.2, z + 0.2], [-0.2, 0.24, z + 0.2], [-0.08, 0.27, z + 0.175], [0.03, 0.25, z + 0.155], [0.10, 0.19, z + 0.15], [0.05, 0.14, z + 0.155], [-0.03, 0.15, z + 0.17]] : [[-0.33, 0.24, z + 0.12], [-0.33, 0.37, z + 0.04], [-0.32, 0.43, z - 0.05], [-0.31, 0.44, z - 0.2], [-0.30, 0.46, 0.05], [-0.22, 0.58, 0.022], [-0.06, 0.66, 0.02], [0.12, 0.63, 0.02], [0.28, 0.70, 0.02], [0.44, 0.80, 0.02], [0.60, 0.78, 0.02]];
      tube(M, F, pts, (u) => 0.030 * (1 - 0.5 * u), (u, v, len) => { const k = u * len / 0.034, st = (k + (v < 0.5 ? v : 1 - v) * 2) % 1; return mul(C.hair, st < 0.22 ? 0.5 : 0.92 + 0.16 * hash(k, v * 9, 4)); }, (u, v, len) => 1 + 0.2 * Math.sin((u * len / 0.034 + (v < 0.5 ? v : 1 - v) * 2) * 6.283));
      const q = pts[pts.length - 1]; ball(M, F, q[0], q[1], q[2] + 0.014, 0.019, 0.019, 0.024, C.red, 1, 8);
      ball(M, F, -0.36, D * 0.47, z + 0.09, 0.075, 0.07, 0.10, C.hair, 5, 10);
    }
    if (w.boots) for (const s of [-1, 1]) {   // his boots, past the end of the shelf, stuffed with wool
      const b = D * 0.47 + s * 0.052, a = body / 2 - 0.13; ball(M, F, a + 0.05, b, z + 0.05, 0.10, 0.036, 0.06, C.leather, 1, 10); ball(M, F, a + 0.135, b, z + 0.10, 0.03, 0.036, 0.11, mul(C.leather, 0.9), 1, 10); box(M, F, a + 0.158, a + 0.17, b - 0.034, b + 0.034, z + 0.0, z + 0.2, mul(C.leather, 0.55), 1);
      ball(M, F, a - 0.045, b, z + 0.06, 0.035, 0.044, 0.062, C.wool, 1, 9, { lump: 5 });
    }
    if (w.head) head(M, F, -body / 2 + 0.07, D * 0.47, z, w, quiet);
    if (w.collar) { sheet(M, F, 10, 2, (u, v) => { const t = u * Math.PI; return [-body / 2 + 0.145 + v * 0.03, D * 0.47 + Math.cos(t) * 0.062, z + 0.01 + Math.sin(t) * 0.125]; }, C.linen, 1); }
    if (w.box) { const a = L / 2 - 0.10; box(M, F, a - 0.09, a + 0.09, 0.09, 0.25, z, z + 0.11, C.oak, 0); box(M, F, a - 0.095, a + 0.095, 0.085, 0.255, z + 0.11, z + 0.13, mul(C.oak, 1.15), 0); box(M, F, a - 0.007, a + 0.007, 0.08, 0.26, z + 0.128, z + 0.136, C.linen, 1); box(M, F, a - 0.097, a + 0.097, 0.163, 0.177, z + 0.128, z + 0.136, C.linen, 1); }
    if (w.buttons) for (let i = 0; i < 5; i++) ball(M, F, -0.17 + i * 0.085, D * 0.47 + (i % 2 ? 0.026 : -0.008), top(-0.17 + i * 0.085) + 0.004, 0.012, 0.012, 0.012, C.brass, 6, 6);
    if (w.cup) { if (!quiet) { const a = -body / 2 + 0.105, b = D * 0.47, r = 0.03; sheet(M, F, 10, 1, (u, v) => { const t = u * Math.PI * 2; return [a + Math.cos(t) * r, b + Math.sin(t) * r, z + 0.165 + v * 0.075]; }, (u) => mul(C.tin, 0.8 + 0.3 * Math.sin(u * 9)), 6, (p, n) => (p[0] - F.P(a, b)[0]) * n[0] + (p[1] - F.P(a, b)[1]) * n[1]); ball(M, F, a, b, z + 0.24, r, r, 0.006, mul(C.tin, 1.15), 6, 10); }
      else { const a = -L / 2 + 0.2, b = D - 0.05; ball(M, F, a, b, z + 0.035, 0.03, 0.03, 0.04, C.tin, 6, 10); } }
    if (w.key && quiet) { const a = 0.05, b = D * 0.47 + 0.02, q = top(a) + 0.012; box(M, F, a - 0.03, a + 0.05, b - 0.005, b + 0.005, q, q + 0.01, C.iron, 6); box(M, F, a + 0.035, a + 0.05, b, b + 0.024, q, q + 0.01, C.iron, 6); ball(M, F, a - 0.04, b, q + 0.005, 0.02, 0.02, 0.012, C.iron, 6, 8); }
    if (w.straw) {
      for (let i = 0; i < 90; i++) { const a = (hash(i, 1, 8) - 0.5) * (L - 0.04), b = 0.03 + hash(i, 2, 8) * (D + 0.03), g = hash(i, 3, 8) * Math.PI, l = 0.04 + hash(i, 4, 8) * 0.06, h = b > D ? z - 0.06 - hash(i, 5, 8) * 0.06 : z + 0.012; rod(M, F, [a, b, h], [a + Math.cos(g) * l, Math.min(D + 0.04, b + Math.sin(g) * l), h + 0.012 - (b > D ? 0.06 : 0)], 0.004, mul(C.straw, 0.75 + 0.45 * hash(i, 6, 8)), 1); }
      for (let i = 0; i < 26; i++) { const a = (hash(i, 1, 9) - 0.5) * L * 1.1, b = D + hash(i, 2, 9) * 0.28, g = hash(i, 3, 9) * Math.PI; rod(M, F, [a, b, 0.012], [a + Math.cos(g) * 0.07, b + Math.sin(g) * 0.07, 0.012], 0.004, mul(C.straw, 0.6 + 0.4 * hash(i, 6, 9)), 1); }
      stool(M, F, 0.10, D + 0.42);
      const a = L / 2 + 0.18; ball(M, F, a, 0.12, 0.05, 0.02, 0.02, 0.05, C.tallow, 7, 8); ball(M, F, a, 0.12, 0.008, 0.05, 0.05, 0.012, C.tallow, 7, 10); rod(M, F, [a, 0.12, 0.09], [a, 0.12, 0.115], 0.003, C.black, 1);   // the candle-end
      ball(M, F, a - 0.02, 0.27, 0.035, 0.05, 0.036, 0.05, C.bread, 1, 10); ball(M, F, a + 0.022, 0.262, 0.036, 0.016, 0.03, 0.042, mul(C.tallow, 0.9), 1, 8);   // the heel of a loaf
    }
    if (w.square) for (const s of [-1, 1]) box(M, F, s * (L / 2 - 0.10) - 0.06, s * (L / 2 - 0.10) + 0.06, D - 0.10, D - 0.012, z + 0.03, z + 0.042, mul(C.blanket, 1.25), 1);   // the corners, folded square
    if (w.strip) { ball(M, F, -L / 2 + 0.115, D * 0.47, z + 0.085, 0.066, 0.05, 0.08, C.skin, 1, 12); ball(M, F, -L / 2 + 0.085, D * 0.47, z + 0.08, 0.062, 0.058, 0.084, mul(C.hair, 1.1), 5, 12); const a = -L / 2 + 0.135; sheet(M, F, 12, 2, (u, v) => { const t = u * Math.PI * 2, k = quiet ? 0 : 0.012; return [a + v * 0.024 + k * Math.sin(t), D * 0.47 + Math.sin(t) * (0.056 + k), z + 0.085 + Math.cos(t) * (0.086 + k)]; }, quiet ? C.linen : mul(C.linen, 0.86), 1, (p, n) => n[2] || 1); }
  }
  function barrow(M, F, z, quiet) {
    box(M, F, -0.48, 0.44, 0.05, 0.37, z - 0.05, z, C.oak, 0, { topCol: mul(C.oak, 1.1) });
    for (const b of [0.05, 0.37]) { box(M, F, -0.48, 0.44, b - 0.012, b + 0.012, z - 0.05, z + 0.09, mul(C.oak, 0.9), 0); rod(M, F, [0.44, b, z - 0.02], [0.76, b, z + 0.02], 0.014, C.oakDark, 0); rod(M, F, [0.36, b, z - 0.05], [0.40, b, 0], 0.014, C.oakDark, 0); }
    box(M, F, -0.49, -0.465, 0.05, 0.37, z - 0.05, z + 0.12, mul(C.oak, 0.9), 0);
    for (const [k, b] of [[0, 0.015], [1, 0.405]]) {   // two wheels, and one of them has put out leaves
      const n = 14, r = 0.155, a = -0.30, zc = r / ZK;
      for (let i = 0; i < n; i++) { const t0 = i / n * Math.PI * 2, t1 = (i + 1) / n * Math.PI * 2; rod(M, F, [a + Math.cos(t0) * r, b, zc + Math.sin(t0) * r / ZK], [a + Math.cos(t1) * r, b, zc + Math.sin(t1) * r / ZK], 0.013, C.oakDark, 0); }
      for (let i = 0; i < 4; i++) { const t = i / 4 * Math.PI + 0.4; rod(M, F, [a - Math.cos(t) * r, b, zc - Math.sin(t) * r / ZK], [a + Math.cos(t) * r, b, zc + Math.sin(t) * r / ZK], 0.009, C.oak, 0); }
      if (k) for (let i = 0; i < 22; i++) { const t = hash(i, 1, 6) * Math.PI * 1.2, q = r + 0.01 + hash(i, 2, 6) * 0.09, g = hash(i, 3, 6) * 6; const p = [a + Math.cos(t) * q, b + 0.01 + hash(i, 4, 6) * 0.05, zc + Math.sin(t) * q / ZK]; if (i % 3 === 0) rod(M, F, [a + Math.cos(t) * r, b, zc + Math.sin(t) * r / ZK], p, 0.004, C.oakDark, 0); ball(M, F, p[0], p[1], p[2], 0.022 + 0.01 * Math.sin(g), 0.008, 0.026, mul(C.leaf, 0.75 + 0.6 * hash(i, 5, 6)), 1, 6); }
    }
  }

  // ---------------------------------------------------------------- wool, and the rest of the drains
  const WOOL = { f1: ['NOT THIS ONE,', 'DINAH.'], f2: ['NOR THIS.', 'MIND YOUR KNEES.'], f3: ['YOU NEVER', 'COULD WAIT.'], f4: ['THERE SHE IS.'], f4_back: ['THERE SHE IS.'], peg: ['THERE SHE IS.'] };
  function chalk(M, F, id) { const T = WOOL[id]; if (!T) return; T.forEach((s, i) => write(M, F, s, 0, (id[0] === 'p' || id.startsWith('f4') ? 0.985 : 0.70) - i * 0.125, id[0] === 'p' || id.startsWith('f4') ? 0.0115 : 0.0125, 0.006, C.chalk)); }
  function pegOnly(M, F) { rod(M, F, [0, -0.01, 0.80], [0, 0.13, 0.83], 0.015, C.oakDark, 0); box(M, F, -0.05, 0.05, -0.005, 0.02, 0.74, 0.88, C.oak, 0); }
  function fleece(M, F, e, id) {
    if (id === 'f4' || id === 'f4_back') {   // hung on a cooper's peg, wrapped the way you would wrap a child
      pegOnly(M, F); const w = [0.10, 0.095];
      ball(M, F, 0, w[1] + 0.005, 0.60, 0.092, 0.082, 0.17, C.wool, 1, 16, { lump: 7 }); ball(M, F, 0, w[1], 0.73, 0.055, 0.05, 0.08, mul(C.wool, 1.05), 1, 12, { lump: 3 });
      for (const [z, r] of [[0.68, 0.075], [0.585, 0.099], [0.50, 0.082]]) for (let i = 0; i < 12; i++) { const t0 = i / 12 * Math.PI * 2, t1 = (i + 1) / 12 * Math.PI * 2; rod(M, F, [Math.cos(t0) * r, w[1] + Math.sin(t0) * r * 0.92, z + 0.02 * Math.sin(t0)], [Math.cos(t1) * r, w[1] + Math.sin(t1) * r * 0.92, z + 0.02 * Math.sin(t1)], 0.005, C.oak, 1); }
      rod(M, F, [0, 0.09, 0.80], [0, 0.10, 0.84], 0.006, C.oak, 1);
    } else {   // soaked, on the floor against the wall, stones showing in it, in its own wet
      ball(M, F, 0, 0.2, 0.004, 0.30, 0.19, 0.006, [0.10, 0.105, 0.10], 7, 16);
      for (const [a, b, r, z] of [[0, 0.17, 0.16, 0.15], [-0.13, 0.19, 0.11, 0.10], [0.13, 0.17, 0.12, 0.11], [0.03, 0.28, 0.10, 0.08]]) ball(M, F, a, b, 0.02, r, r * 0.8, z, mul(C.woolWet, 0.9 + 0.25 * hash(a * 90, b * 90, 1)), 1, 14, { half: true, lump: 4 + (e.x | 0) });
      for (const [a, b, z, r] of [[-0.05, 0.235, 0.115, 0.045], [0.10, 0.255, 0.075, 0.04], [0.2, 0.31, 0.025, 0.035]]) ball(M, F, a, b, z, r, r * 0.8, r * 1.1, C.river, 6, 9);
    }
    chalk(M, F, id);
  }
  function brick(M, F, id) {
    const out = id === 'crock_out', z0 = 0.46, z1 = 0.56;
    if (!out) { box(M, F, -0.105, 0.105, -0.01, 0.045, z0, z1, mul(C.brick, 1.2), 6); for (const [a0, a1, y0, y1] of [[-0.118, 0.118, z0 - 0.012, z0], [-0.118, 0.118, z1, z1 + 0.012], [-0.118, -0.105, z0, z1], [0.105, 0.118, z0, z1]]) box(M, F, a0, a1, -0.004, 0.004, y0, y1, [0.03, 0.025, 0.02], 1); }
    else {   // the hole, the crock in it with its stones, the brick on the floor
      box(M, F, -0.125, 0.125, -0.004, 0.004, z0 - 0.03, z1 + 0.09, [0.025, 0.02, 0.018], 1); ball(M, F, 0, 0.012, z0 + 0.045, 0.085, 0.05, 0.08, C.crock, 6, 14); ball(M, F, 0, 0.016, z0 + 0.125, 0.08, 0.05, 0.014, C.river, 6, 12); ball(M, F, 0.01, 0.02, z0 + 0.15, 0.03, 0.026, 0.022, mul(C.river, 1.15), 6, 8);
      const Q = loose(...F.P(0.16, 0.16), 0.5); box(M, Q, -0.105, 0.105, -0.05, 0.05, 0, 0.095, mul(C.brick, 1.1), 6);
    }
  }
  function hooks(M, F) {
    box(M, F, -0.50, 0.50, -0.005, 0.02, 0.78, 0.87, mul(C.oak, 0.85), 0);
    for (let i = 0; i < 6; i++) { const a = -0.42 + i * 0.168; rod(M, F, [a, 0.02, 0.82], [a, 0.075, 0.82], 0.008, C.iron, 6); rod(M, F, [a, 0.075, 0.82], [a, 0.082, 0.75], 0.008, C.iron, 6); rod(M, F, [a, 0.082, 0.752], [a, 0.045, 0.735], 0.008, C.iron, 6); for (const [w, y0, y1] of [[0.012, 0.70, 0.725], [0.022, 0.66, 0.70], [0.030, 0.615, 0.66], [0.038, 0.60, 0.615]]) box(M, F, a - w, a + w, 0.002, 0.004, y0, y1, mul(C.brick, 0.42), 1); }   // where each one hung: a cleaner brick, a darker shadow
    write(M, F, 'HAND-BELLS, BRONZE, SIX.', 0, 0.54, 0.0105, 0.006, PAINT); write(M, F, 'TAKEN 417.', 0, 0.43, 0.0105, 0.006, PAINT);
  }
  function reeds(M, F, e) {   // wind-reeds gone to sugar-glass, leaning in the corner, bound twice
    for (let i = 0; i < 26; i++) { const t = hash(i, 1, 4) * 6.28, r = Math.sqrt(hash(i, 2, 4)) * 0.085, h = 0.62 + hash(i, 3, 4) * 0.26, a = Math.cos(t) * r, b = 0.19 + Math.sin(t) * r; rod(M, F, [a * 1.5, b * 1.25 + 0.03, 0], [a * 1.25 + (hash(i, 5, 4) - 0.5) * 0.09, b * 0.72, h], 0.0075 + 0.004 * hash(i, 4, 4), mix(C.glass, C.glassGold, hash(i, 6, 4)), 7); }
    for (const z of [0.24, 0.5]) for (let i = 0; i < 10; i++) { const t0 = i / 10 * 6.283, t1 = (i + 1) / 10 * 6.283, r = 0.122 - z * 0.02, b = 0.235 - z * 0.12; rod(M, F, [Math.cos(t0) * r, b + Math.sin(t0) * r, z], [Math.cos(t1) * r, b + Math.sin(t1) * r, z], 0.006, C.withy, 1); }
    for (let i = 0; i < 9; i++) { const g = hash(i, 7, 4) * 6.28, a = (hash(i, 8, 4) - 0.5) * 0.5, b = 0.28 + hash(i, 9, 4) * 0.2; rod(M, F, [a, b, 0.008], [a + Math.cos(g) * 0.05, b + Math.sin(g) * 0.05, 0.008], 0.006, mix(C.glass, C.glassGold, hash(i, 2, 7)), 7); }
  }
  function staves(M, F) {
    ball(M, F, 0, 0.24, 0.003, 0.42, 0.22, 0.005, [0.09, 0.095, 0.09], 7, 16);
    for (let i = 0; i < 9; i++) {
      const lay = i < 5 ? 0 : i < 8 ? 1 : 2, a = (hash(i, 1, 3) - 0.5) * 0.14, b = 0.09 + (i % 5) * 0.075 + lay * 0.03, g = (hash(i, 2, 3) - 0.5) * 0.35, l = 0.34, z = 0.02 + lay * 0.045, c = Math.cos(g), s = Math.sin(g);
      sheet(M, F, 8, 2, (u, v) => { const q = (u - 0.5) * 2 * l, w = (v - 0.5) * (0.085 - 0.02 * (2 * u - 1) ** 2); return [a + q * c - w * s, b + q * s + w * c, z + 0.055 * (1 - (2 * u - 1) ** 2) + 0.012 * (1 - (2 * v - 1) ** 2)]; }, (u) => mul(C.oakDark, 0.55 + 0.2 * hash(i, u * 8, 2)), 0);
    }
    for (const k of [0, 1]) for (let i = 0; i < 12; i++) { const t0 = i / 12 * 6.283, t1 = (i + 1) / 12 * 6.283, r = 0.14; rod(M, F, [0.36 + Math.cos(t0) * r * 0.35, 0.02 + (0.05 + 0.03 * k) + 0.02 * Math.sin(t0), 0.24 + Math.sin(t0) * r / ZK], [0.36 + Math.cos(t1) * r * 0.35, 0.02 + (0.05 + 0.03 * k) + 0.02 * Math.sin(t1), 0.24 + Math.sin(t1) * r / ZK], 0.007, mul(C.iron, 1.2), 6); }   // two hoops against the wall
  }
  function basket(M, F, e) {
    const x = 0, y = 0, r = 0.13, wall = (u, v) => { const t = u * Math.PI * 2, q = r * (0.78 + 0.24 * v); return [x + Math.cos(t) * q, y + Math.sin(t) * q * 0.8, 0.005 + v * 0.17]; }, c = F.P(0, 0);
    const Q = (s) => (p, n) => s * ((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1]);
    sheet(M, F, 20, 6, wall, (u, v) => mul(C.withy, (Math.floor(u * 20) + Math.floor(v * 6)) % 2 ? 1.05 : 0.72), 1, Q(1)); sheet(M, F, 20, 2, (u, v) => { const q = wall(u, v); return [q[0] * 0.93, q[1] * 0.93, q[2]]; }, mul(C.withy, 0.5), 1, Q(-1));
    for (let i = 0; i < 7; i++) riverStone(M, F, (hash(i, 1, 2) - 0.5) * 0.10 - 0.045, (hash(i, 2, 2) - 0.5) * 0.12, 0.07 + i * 0.008, 0.038, i);
    for (let i = 0; i < 6; i++) box(M, F, 0.02 + (i % 2) * 0.012, 0.115, -0.055 + (i % 3) * 0.006, 0.05, 0.10 + i * 0.014, 0.112 + i * 0.014, mul(C.linen, 0.9 + 0.1 * hash(i, 3, 2)), 1);   // strips of linen, folded
    sheet(M, F, 10, 1, (u, v) => { const t = u * Math.PI; return [0.09 - v * 0.02, Math.cos(t) * r * 0.82, 0.17 + Math.sin(t) * 0.15]; }, mul(C.withy, 0.85), 1);
    const q = [[0.115, 0.03, 0.13], [0.14, 0.05, 0.10], [0.145, 0.06, 0.03]]; for (let i = 0; i < 2; i++) rod(M, F, q[i], q[i + 1], 0.012, C.linen, 1);
  }
  function lintel(M, F, e, id, m) {   // over the way up: a long dressed stone on two corbels, and in it a flat place no bigger than a coin
    const K = doorFrame(m, e.x, e.y) || F, z = 0.845;
    box(M, K, -0.62, 0.62, -0.01, 0.13, z, z + 0.125, mul(C.stone, 1.05), 6, { topCol: mul(C.stone, 1.2) }); for (const s of [-1, 1]) box(M, K, s * 0.56 - 0.07, s * 0.56 + 0.07, -0.01, 0.09, z - 0.09, z, C.stoneDark, 6);
    const b = 0.133, disc = (r, c, o) => sheet(M, K, 14, 1, (u, v) => { const t = u * Math.PI * 2; return [Math.cos(t) * r * v, b + o, z + 0.065 + Math.sin(t) * r * v / ZK]; }, c, 6, K.N(0, 1, 0));
    disc(0.038, mul(C.stone, 1.35), 0); disc(0.026, id === 'lintel_set' ? mul(C.stone, 1.2) : [0.05, 0.047, 0.043], 0.001);
    if (id === 'lintel_set') { ball(M, K, 0, 0.14, z + 0.055, 0.034, 0.02, 0.018, C.river, 6, 12); ball(M, K, 0.002, 0.148, z + 0.09, 0.019, 0.016, 0.022, mul(C.river, 1.25), 6, 10); }
  }
  function stool(M, F, a, b) {
    box(M, F, a - 0.10, a + 0.10, b - 0.10, b + 0.10, 0.25, 0.285, C.oak, 0, { topCol: mul(C.oak, 1.25) });
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod(M, F, [a + s * 0.07, b + t * 0.07, 0.25], [a + s * 0.09, b + t * 0.09, 0], 0.012, C.oakDark, 0);
    rod(M, F, [a - 0.08, b, 0.10], [a + 0.08, b, 0.10], 0.008, C.oakDark, 0);
  }
  // Enoch's corner: where he came down to sit with it
  function corner(M, F) {
    stool(M, F, -0.42, 0.24);
    for (const [a, b] of [[-0.09, 0.14], [0.09, 0.14], [0, 0.30]]) rod(M, F, [a, b, 0], [a * 0.6, 0.2 + (b - 0.2) * 0.6, 0.12], 0.008, C.iron, 6);
    ball(M, F, 0, 0.2, 0.20, 0.10, 0.10, 0.10, mul(C.iron, 1.35), 6, 14); ball(M, F, 0, 0.2, 0.295, 0.045, 0.045, 0.02, mul(C.iron, 1.7), 6, 10); ball(M, F, 0, 0.2, 0.32, 0.012, 0.012, 0.016, C.iron, 6, 6);
    rod(M, F, [0.08, 0.2, 0.20], [0.155, 0.2, 0.29], 0.013, mul(C.iron, 1.3), 6);
    for (let i = 0; i < 8; i++) { const t0 = i / 8 * Math.PI, t1 = (i + 1) / 8 * Math.PI; rod(M, F, [Math.cos(t0) * 0.085, 0.2, 0.28 + Math.sin(t0) * 0.14], [Math.cos(t1) * 0.085, 0.2, 0.28 + Math.sin(t1) * 0.14], 0.007, mul(C.iron, 1.3), 6); }
    // the candle in its jar on a brick
    box(M, F, 0.30, 0.50, 0.12, 0.22, 0, 0.095, mul(C.brick, 1.1), 6); ball(M, F, 0.40, 0.17, 0.105, 0.045, 0.045, 0.012, mul(C.glass, 0.6), 7, 12); ball(M, F, 0.40, 0.17, 0.135, 0.02, 0.02, 0.05, C.tallow, 7, 9); rod(M, F, [0.40, 0.17, 0.18], [0.402, 0.17, 0.205], 0.003, C.black, 1);
    for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; rod(M, F, [0.40 + Math.cos(t) * 0.047, 0.17 + Math.sin(t) * 0.047, 0.1], [0.40 + Math.cos(t) * 0.043, 0.17 + Math.sin(t) * 0.043, 0.24], 0.0035, mul(C.glass, 0.9), 7); }
    ball(M, F, -0.22, 0.30, 0.03, 0.032, 0.032, 0.045, mul(C.crock, 1.2), 6, 10);   // one cup
    write(M, F, '|||| |||| ||', -0.42, 0.66, 0.009, 0.006, C.chalk);   // the evenings, chalked up
  }
  // the wall over the way out nearest to a place: its frame, or none
  function doorFrame(m, x, y) {
    let best = null;
    for (let j = 1; j < m.h - 1; j++) for (let i = 1; i < m.w - 1; i++) { const c = m.cells[j * m.w + i]; if (!c || !c.door) continue; const d = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (d > 2.5 || (best && best.d <= d)) continue; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!m.cells[(j + dy) * m.w + i + dx]) { best = { d, i, j, dx, dy }; break; } }
    if (!best) return null;
    const { i, j, dx, dy } = best, F = { ox: dx, oy: dy, ax: dy, ay: -dx, cx: i + 0.5 + dx * 0.5, cy: j + 0.5 + dy * 0.5, wall: 0 };
    F.P = (a, b) => [F.cx + F.ax * a + F.ox * b, F.cy + F.ay * a + F.oy * b]; F.N = (a, b, z) => [F.ax * a + F.ox * b, F.ay * a + F.oy * b, z]; return F;
  }

  // ---------------------------------------------------------------- a map's things, as one mesh
  const localId = (m, e) => (String(m.id).startsWith(OURS) ? String((e.m227 && e.m227.id) || e.id || '').split(':').pop() : '');
  const who = (m, e) => { const id = localId(m, e).replace(/[qa]$/, ''); return WHO[id] || { cloth: PLAIN[Math.floor(hash(e.x * 10, e.y * 10, 227) * PLAIN.length)].col }; };
  // the game's own kettle in Enoch's corner is ours to set out (with his stool, and his candle in its jar)
  const isOurs = (m, e) => NAMES.includes(e.sprite) || (e.sprite === 'p9p_kettle' && localId(m, e) === 'kettle') || (e.sprite === 'p227_sacks' && /^sacks/.test(localId(m, e)));
  const things = (m) => m.entities.filter((e) => e && e.kind === 'deco' && isOurs(m, e) && !e.hidden && !e.dead);
  function frameOf(m, e, w) { return e.sprite === 'p227_basket' ? loose(e.x, e.y, 0.5) : w && w.barrow ? loose(e.x + 0.12, e.y - 0.2, 0.28) : frame(m, e.x, e.y); }
  function draw(M, m, e, o) {
    const s = e.sprite, id = localId(m, e), w = s.startsWith('p227_laid') || s === 'p227_empty' ? who(m, e) : null, F = frameOf(m, e, w);
    const a0 = M.a.length;
    if (w) laid(M, F, e, w, s !== 'p227_laid', o && o.sh || 0, o && o.t || 0, o && o.part);
    // where no lamp hangs, stone and cloth are the palest things there are: a shelf can be made out at two paces, and no more
    if (w && w.lift) for (let k = a0; k < M.a.length; k += 12) for (let q = 6; q < 9; q++) M.a[k + q] = Math.min(1, M.a[k + q] * w.lift);
    if (w) return;
    if (s === 'p227_fleece') fleece(M, F, e, id || (e.x * 7 | 0) % 2 && 'x' || 'x'); else if (s === 'p227_peg') { pegOnly(M, F); chalk(M, F, id); }
    else if (s === 'p227_brick') brick(M, F, id); else if (s === 'p227_hooks') hooks(M, F); else if (s === 'p227_reeds') reeds(M, F, e); else if (s === 'p227_staves') staves(M, F); else if (s === 'p9p_kettle') corner(M, F); else if (s === 'p227_sacks') sacks(M, F, id === 'sacks_by'); else if (s === 'p227_basket') basket(M, F, e); else if (s === 'p227_lintel') lintel(M, F, e, id, m);
  }
  // ---------------------------------------------------------------- the places themselves, in our own pack only
  // A vault somebody built, and a drain somebody walks down: ceilings by the room, arches, ribs, the water, and what people
  // leave about them. All of it is drawn, none of it is solid (what you would walk into is a thing of the pack's own).
  const ARCHED = {
    unbound: {
      stone: [0.43, 0.405, 0.355], pass: 1.08,
      rooms: [[27, 13, 30, 15, 1.36], [3, 26, 6, 29, 1.36], [14, 2, 17, 4, 1.36], [18, 1, 23, 5, 1.5], [34, 26, 39, 32, 1.5], [17, 34, 23, 39, 1.5], [1, 33, 7, 39, 1.42], [1, 17, 6, 22, 1.36], [18, 19, 23, 22, 1.3]],
      arches: [[28, 21.6, 'x', 1], [28, 16.4, 'x', 1], [10.6, 27, 'y', 1], [7, 27, 'y', 1], [15, 8.4, 'x', 1], [15, 4.8, 'x', 1], [20, 5.4, 'x', 1], [20, 9.0, 'x', 1], [19, 15.6, 'x', 2], [19, 24.2, 'x', 2], [19, 28.0, 'x', 4], [19, 31.4, 'x', 2], [27.6, 22, 'y', 2], [32.9, 25, 'y', 2], [8, 14.0, 'x', 3], [13, 26.0, 'x', 2], [9, 30.0, 'x', 2]],
    },
    drains: {
      stone: [0.36, 0.20, 0.15], brick: true, pass: 1.06,
      rooms: [[17, 1, 23, 5, 1.4], [17, 34, 23, 39, 1.4], [33, 25, 39, 32, 1.4], [1, 26, 6, 32, 1.36], [1, 9, 6, 14, 1.36], [11, 6, 14, 9, 1.22], [17, 20, 22, 22, 1.24]],
      arches: [[19, 6.2, 'x', 2], [19, 12.9, 'x', 2], [19, 16.4, 'x', 2], [15.6, 7, 'y', 2], [8.4, 9, 'y', 2], [19, 23.4, 'x', 2], [19, 26.6, 'x', 2], [19, 30.0, 'x', 2], [28.5, 23, 'y', 2], [13, 23.0, 'x', 3], [8, 25.4, 'x', 3]],
      water: [[[22.9, 3.2], [21.2, 3.4], [19.7, 4.4], [19.5, 6], [19.5, 9.2], [19.9, 11], [20, 19.2], [19.4, 20.6], [19.6, 22], [20, 24], [20, 38.95]], [[1.1, 13.0], [3.0, 12.4], [4.6, 10.9], [6.4, 10.5], [10.4, 9.7], [12.2, 8.5], [18.4, 8.5], [19.4, 9.4]], [[3.0, 31.9], [3.2, 30], [3.9, 28.3], [5.2, 27.2], [8.2, 26], [11.4, 24.2], [14.6, 22.6], [17.4, 21.3], [19.2, 20.9]], [[38.9, 30.6], [37.4, 30.2], [35.6, 28.4], [32.6, 26.4], [28.8, 23.6], [24.6, 22.5], [22.4, 21.45], [20.2, 21.2]]],
    },
  };
  const placeOf = (m) => (String(m.id).startsWith(OURS) ? String(m.id).slice(OURS.length) : '');
  // the ceilings: each room its own height, before the map's mesh is made
  function heights(m) {
    const A = ARCHED[placeOf(m)]; if (!A || m._p227h || !m.setCeil) return; m._p227h = true;
    for (const e of m.entities) if (e.sprite === 'p227_laid_quiet' && /^e[1-3]$/.test(localId(m, e))) e.sprite = 'p227_empty';
    m.setCeil(0, 0, m.w - 1, m.h - 1, A.pass); for (const [x0, y0, x1, y1, z] of A.rooms) m.setCeil(x0, y0, x1 - 1, y1 - 1, z);
  }
  // an arch between two points on the plan: springs at z0, crowns at z1; `half` its half-width; filled to `fill` over it (or a rib `d` deep)
  function arch(M, p, q, z0, z1, half, fill, d, col, bricks) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), F = { cx: (p[0] + q[0]) / 2, cy: (p[1] + q[1]) / 2, ax: (q[0] - p[0]) / L, ay: (q[1] - p[1]) / L }; F.ox = -F.ay; F.oy = F.ax;
    F.P = (a, b) => [F.cx + F.ax * a + F.ox * b, F.cy + F.ay * a + F.oy * b]; F.N = (a, b, z) => [F.ax * a + F.ox * b, F.ay * a + F.oy * b, z];
    const n = bricks ? Math.max(9, Math.round(L * 9)) : Math.max(7, Math.round(L * 5)), z = (u) => z0 + (z1 - z0) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1))), a = (u) => (u - 0.5) * L;
    for (let i = 0; i < n; i++) {
      // stones of an arch crowd at its feet: they are set by the angle
      const u0 = 0.5 - Math.cos(i / n * Math.PI) / 2, u1 = 0.5 - Math.cos((i + 1) / n * Math.PI) / 2, k = 0.84 + 0.3 * hash(i, L * 90, 11), c = mul(col, k), zt = (u) => (fill ? Math.max(fill, z(u) + 0.01) : z(u) + d), v = (u, b, w) => { const o = F.P(a(u), b); return [o[0], o[1], w]; };
      const am = a((u0 + u1) / 2), nl = Math.hypot(am, L / 2) || 1;
      M.quad(v(u0, -half, z(u0)), v(u1, -half, z(u1)), v(u1, half, z(u1)), v(u0, half, z(u0)), F.N(-am / nl, 0, -0.7), mul(c, 0.8), 6, [[u0, 0], [u1, 0], [u1, half], [u0, half]]);
      for (const s of [-1, 1]) {
        const ring = 0.10, zr = (u) => Math.min(zt(u), z(u) + ring);
        M.quad(v(u0, s * half, z(u0)), v(u1, s * half, z(u1)), v(u1, s * half, zr(u1)), v(u0, s * half, zr(u0)), F.N(0, s, 0), c, 6, [[u0 * L, z(u0)], [u1 * L, z(u1)], [u1 * L, zr(u1)], [u0 * L, zr(u0)]]);
        if (fill) M.quad(v(u0, s * (half - 0.012), zr(u0)), v(u1, s * (half - 0.012), zr(u1)), v(u1, s * (half - 0.012), zt(u1)), v(u0, s * (half - 0.012), zt(u0)), F.N(0, s, 0), mul(col, 0.62), 6, [[u0 * L, 1], [u1 * L, 1], [u1 * L, 1.2], [u0 * L, 1.2]]);
      }
    }
    return F;
  }
  function pier(M, x, y, r, h, col, k) { const F = loose(x, y, 0); for (let i = 0, z = 0; z < h; i++) { const t = Math.min(h - z, 0.15 + 0.05 * hash(k, i, 1)), w = r * (0.96 + 0.08 * hash(k, i, 2)); box(M, F, -w, w, -w, w, z, z + t - 0.008, mul(col, 0.82 + 0.3 * hash(k, i, 3)), 6, { top: false }); z += t; } box(M, F, -r * 1.22, r * 1.22, -r * 1.22, r * 1.22, h, h + 0.055, mul(col, 1.08), 6); }
  function structure(M, m, A) {
    A.rooms.forEach(([x0, y0, x1, y1, top], k) => {
      const sp = 0.62, C4 = [[x0 + 0.05, y0 + 0.05], [x1 - 0.05, y0 + 0.05], [x1 - 0.05, y1 - 0.05], [x0 + 0.05, y1 - 0.05]], solid = ([x, y], i) => m.cells[Math.floor(y + (i > 1 ? 0.2 : -0.2)) * m.w + Math.floor(x)] && m.cells[Math.floor(y) * m.w + Math.floor(x + (i === 0 || i === 3 ? -0.2 : 0.2))];
      C4.forEach((c, i) => { if (solid(c, i)) pier(M, c[0], c[1], 0.085, sp, A.stone, k * 9 + i); else pier(M, c[0], c[1], 0.02, sp, A.stone, k * 9 + i); });
      for (const [i, j] of [[0, 2], [1, 3]]) arch(M, C4[i], C4[j], sp, top - 0.06, 0.07, 0, 0.085, A.stone, A.brick);
      ball(M, loose((x0 + x1) / 2, (y0 + y1) / 2, 0), 0, 0, top - 0.05, 0.12, 0.12, 0.05, mul(A.stone, 1.1), 6, 12);
    });
    A.arches.forEach(([x, y, ax, w], k) => {
      const p = [x, y], q = ax === 'x' ? [x + w, y] : [x, y + w], sp = w > 1 ? 0.60 : 0.78, half = 0.11;
      for (const [c, s] of [[p, 1], [q, -1]]) { const F = loose(c[0], c[1], ax === 'x' ? 0 : Math.PI / 2); for (let i = 0, z = 0; z < sp; i++) { const t = Math.min(sp - z, A.brick ? 0.075 : 0.13 + 0.05 * hash(k, i, 5)); box(M, F, Math.min(0, s * 0.06), Math.max(0, s * 0.06), -half, half, z, z + t - 0.006, mul(A.stone, 0.8 + 0.32 * hash(k * 3 + s, i, 6)), 6, { top: false }); z += t; } }
      arch(M, p, q, sp, A.pass - 0.07, half, A.pass, 0, A.stone, A.brick);
    });
  }
  // a path on the ground: at(d) -> [x, y, dx, dy], and its length
  function way(pts) { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = s[s.length - 1], raw = (d) => { d = Math.max(0, Math.min(len, d)); let i = 1; while (i < s.length - 1 && s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }, at = (d) => { const a = raw(d - 0.45), b = raw(d + 0.45), c = raw(d), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[0] + b[0] + 2 * c[0]) / 4, (a[1] + b[1] + 2 * c[1]) / 4, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }; return { len, at }; }
  function strip(M, W, d0, d1, o0, o1, z, col, mat, up) { const a = W.at(d0), b = W.at(d1), v = (p, o, h) => [p[0] - p[3] * o, p[1] + p[2] * o, h]; M.quad(v(a, o0, z), v(b, o0, z), v(b, o1, up || z), v(a, o1, up || z), [0, 0, 1], col, mat, [[d0, o0], [d1, o0], [d1, o1], [d0, o1]]); }
  const HALF = 0.17;
  function channel(M, W, k) {   // the drain's own channel: setts at its edges, black water between
    for (let d = 0, i = 0; d < W.len; i++) { const e = Math.min(W.len, d + 0.2); strip(M, W, d, e, -HALF, HALF, 0.006, mul([0.165, 0.19, 0.185], 0.8 + 0.4 * hash(i, k, 31)), 7);
      for (const s of [-1, 1]) if (hash(i, k * 2 + s, 32) > 0.06) { const c = mul([0.30, 0.29, 0.26], 0.75 + 0.4 * hash(i, k * 2 + s, 33)); strip(M, W, d + 0.008, e - 0.008, s * HALF, s * (HALF + 0.075), 0.03, c, 6); strip(M, W, d + 0.008, e - 0.008, s * (HALF - 0.004), s * HALF, 0.006, mul(c, 0.5), 6, 0.03); strip(M, W, d + 0.008, e - 0.008, s * (HALF + 0.075), s * (HALF + 0.085), 0.03, mul(c, 0.6), 6, 0.004); }
      d = e; }
  }
  function glints(M, A, t, c) {   // what little light there is, going down with the water
    A.ways.forEach((W, k) => { const n = Math.round(W.len * 5); for (let i = 0; i < n; i++) { const d = (hash(i, k, 41) * W.len + t * (0.22 + 0.12 * hash(i, k, 42))) % W.len, l = 0.05 + 0.09 * hash(i, k, 43), p = W.at(d); if ((p[0] - c.x) ** 2 + (p[1] - c.y) ** 2 > 49) continue; const o = (hash(i, k, 44) - 0.5) * 2 * (HALF - 0.03) + 0.012 * Math.sin(t * 2 + i), w = 0.004 + 0.005 * hash(i, k, 45), f = Math.min(1, d * 3, (W.len - d) * 3); strip(M, W, d, Math.min(W.len, d + l), o - w, o + w, 0.009, mul([0.50, 0.52, 0.47], 0.35 + 0.65 * f * hash(i, k, 46)), 7); } });
  }
  function pipe(M, m, x, y, z, k) {   // a clay pipe out of the wall, its stain, and its thread of water
    const F = frame(m, x, y); tube(M, F, [[0, -0.05, z - 0.03], [0, 0.05, z - 0.03], [0, 0.14, z - 0.04]], () => 0.062, () => mul(C.crock, 0.9)); ball(M, F, 0, 0.142, z - 0.02, 0.05, 0.004, 0.08, [0.02, 0.02, 0.02], 1, 12);
    for (let i = 0; i < 9; i++) { const a = (hash(i, k, 51) - 0.5) * 0.16, w = 0.012 + 0.02 * hash(i, k, 52); box(M, F, a - w, a + w, 0.001, 0.003 + i * 0.0002, 0.02 + 0.2 * hash(i, k, 53), z - 0.10 - 0.05 * hash(i, k, 54), mix([0.09, 0.09, 0.075], C.leaf, 0.35 * hash(i, k, 55)), 1); }
    rod(M, F, [0, 0.147, 0.01], [0, 0.146, z - 0.08], 0.006, [0.36, 0.40, 0.38], 7); ball(M, F, 0, 0.15, 0.004, 0.12, 0.09, 0.005, [0.10, 0.12, 0.12], 7, 12);
  }
  const stub = (M, F, a, b, k) => { ball(M, F, a, b, 0.006, 0.026 + 0.012 * hash(k, 1, 61), 0.026, 0.008, mul(C.tallow, 0.85), 7, 8); const h = 0.02 + 0.05 * hash(k, 2, 61); ball(M, F, a, b, h, 0.014, 0.014, h, C.tallow, 7, 7); rod(M, F, [a, b, h * 2], [a + 0.003, b, h * 2 + 0.018], 0.002, C.black, 1); };
  function sack(M, F, a, b, k, col) { ball(M, F, a, b, 0.15, 0.125, 0.105, 0.17, mul(col, 0.95), 1, 14, { lump: k }); ball(M, F, a + 0.02, b, 0.33, 0.04, 0.035, 0.055, mul(col, 0.85), 1, 8, { lump: k + 1 }); }
  function sacks(M, F, by) {   // Enoch's wool: stacked in front of the peg, or set down beside it
    const L = by ? [[-0.16, 0.15, 0], [0.13, 0.14, 0], [0.0, 0.36, 0], [0.34, 0.30, 0]] : [[-0.26, 0.15, 0], [0.0, 0.16, 0], [0.26, 0.15, 0], [-0.13, 0.15, 0.30], [0.14, 0.14, 0.30], [0.01, 0.14, 0.60]];
    L.forEach(([a, b, z], i) => { const c = mul(C.wool, 0.84 + 0.05 * (i % 4)); ball(M, F, a, b, z + 0.16, 0.145, 0.12, 0.18, c, 1, 14, { lump: 9 + i }); ball(M, F, a + 0.02, b, z + 0.33, 0.035, 0.03, 0.045, mul(c, 0.8), 1, 8, { lump: 20 + i }); });
  }
  function spade(M, F, a, b, lean, k) { rod(M, F, [a, b, 0.12], [a + lean, 0.03, 0.80], 0.012, C.oak, 0); rod(M, F, [a + lean - 0.045, 0.03, 0.80], [a + lean + 0.045, 0.03, 0.80], 0.011, C.oak, 0); box(M, F, a - 0.05, a + 0.05, b - 0.008, b + 0.008, 0, 0.19, mul(C.iron, 1.5), 6); }
  function posy(M, F, a, b, z, k) { for (let i = 0; i < 7; i++) { const g = (hash(i, k, 71) - 0.5) * 0.9, l = 0.07 + 0.04 * hash(i, k, 72), e = [a + Math.cos(g) * l, b + Math.sin(g) * l, z + 0.012 + 0.01 * i / 7]; rod(M, F, [a - 0.03, b, z + 0.006], e, 0.0028, mul(C.withy, 0.8), 1); ball(M, F, e[0], e[1], e[2], 0.012, 0.012, 0.014, mix([0.5, 0.42, 0.3], [0.42, 0.24, 0.3], hash(i, k, 73)), 1, 5); } }
  const WAYS_IN = [   // the drag-marks: who was carried where, from the stair
    [[20.5, 19.4], [20.5, 9], [20.5, 3.0]], [[19.4, 19.2], [19.4, 14], [18.4, 9.4], [14, 11], [11.4, 12.6]], [[21, 21.4], [26, 22.6], [29.2, 24.4], [33.4, 25.8], [37.6, 29.2]], [[19.8, 22], [19.8, 34], [19.4, 35.8]], [[18.4, 21.6], [16, 23.6], [11.6, 28.6], [7.6, 33], [2.6, 34.4]], [[28.5, 22.6], [28.5, 15.0]], [[11.6, 27.5], [5.2, 27.5]], [[11.6, 12.8], [7.6, 15.3], [6.4, 16.4], [5.2, 17.3], [2.2, 20.0]]];
  function places(M, m, part) {
    const at = placeOf(m), A = ARCHED[at]; if (!A) return;
    if (!A.ways) A.ways = (A.water || []).map(way);
    if (part === 0) { structure(M, m, A); return; }
    const W = (x, y) => frame(m, x, y);
    if (at === 'unbound') {
      WAYS_IN.forEach((p, k) => { const w = way(p), last = k === 7, n = last ? 1 : 2; for (let g = 0; g < n; g++) { const off = (g - (n - 1) / 2) * 0.13 + (hash(k, g, 81) - 0.5) * 0.05, h = last ? 0.055 : 0.012 + 0.012 * hash(k, g, 82); for (let d = 0, i = 0; d < w.len; i++, d += 0.16) if (hash(i, k * 7 + g, 83) > (last ? 0.10 : 0.16)) { const o = off + 0.045 * Math.sin(d * 1.7 + k + g); strip(M, w, d, d + 0.17, o - h, o + h, 0.005 + g * 0.0007, mul((g + k) % 2 ? [0.31, 0.29, 0.25] : [0.245, 0.23, 0.20], 0.92 + 0.16 * hash(i, g, 84)), 1); } } });
      let F = loose(20.4, 18.45, 0); for (let i = 0; i < 11; i++) { const t = 0.3 + i * 0.235; stub(M, F, Math.cos(t) * (0.24 + 0.05 * hash(i, 3, 62)), 0.1 + Math.sin(t) * 0.26, i); }   // as far as this lamp, eleven times
      F = W(18.3, 20.9); spade(M, F, 0.05, 0.11, -0.12, 1); F = W(19.4, 21.8); sack(M, F, 0, 0.14, 3, C.sack); sack(M, F, 0.25, 0.13, 5, mul(C.sack, 0.9));
      for (const [x, y, k] of [[21.6, 1.7, 1], [11.6, 12.0, 2], [38.0, 30.5, 3], [29.6, 25.0, 4], [19.4, 37.3, 5], [22.6, 28.9, 6], [2.1, 19.4, 7], [21.5, 14.0, 8]]) { const Q = loose(x, y, k); for (let i = 0; i < 1 + k % 3; i++) stub(M, Q, i * 0.07, (i % 2) * 0.05, k * 5 + i); }
      F = W(20.5, 1.3); box(M, F, 0.30, 0.40, 0.27, 0.335, 0.415, 0.424, C.oak, 0); for (let i = 0; i < 9; i++) box(M, F, 0.303 + i * 0.011, 0.309 + i * 0.011, 0.335, 0.365, 0.415, 0.422, C.oak, 0); posy(M, F, 0.44, 0.12, 0.40, 1);   // her comb; what was in flower
      F = W(1.3, 34.6); posy(M, F, 0.43, 0.32, 0.40, 2); F = W(1.4, 36.2); rod(M, F, [0, 0.12, 0.02], [0.06, 0.02, 0.82], 0.01, C.oak, 0); for (let i = 0; i < 12; i++) rod(M, F, [-0.05 + i * 0.009, 0.12, 0.0], [-0.012 + i * 0.002, 0.108, 0.15], 0.004, C.withy, 1);   // a broom: somebody sweeps here
      F = W(1.3, 18.3); rod(M, F, [-0.16, 0.16, 0], [-0.16, 0.02, 0.98], 0.016, C.oakDark, 0); rod(M, F, [0.16, 0.16, 0], [0.16, 0.02, 0.98], 0.016, C.oakDark, 0); for (let i = 0; i < 6; i++) rod(M, F, [-0.16, 0.15 - i * 0.022, 0.1 + i * 0.15], [0.16, 0.15 - i * 0.022, 0.1 + i * 0.15], 0.011, C.oak, 0);   // the hurdle she came on
      F = W(38.3, 26.3); for (let i = 0; i < 5; i++) box(M, F, -0.1 + i * 0.012, 0.75 - i * 0.03, 0.06 + i * 0.03, 0.17 + i * 0.03, 0.03 * i, 0.03 * i + 0.024, mul(C.oak, 0.7 + 0.3 * hash(i, 1, 9)), 0);
      F = loose(19.6, 36.1, 1.1); ball(M, F, 0, 0, 0.03, 0.075, 0.03, 0.035, C.leather, 1, 9); ball(M, F, -0.045, 0, 0.065, 0.03, 0.03, 0.05, mul(C.leather, 0.9), 1, 8);   // one shoe
    } else {
      A.ways.forEach((w, k) => channel(M, w, k)); if (reduced()) glints(M, A, 3, { x: m.w / 2, y: m.h / 2 });
      pipe(M, m, 21.8, 3.2, 0.62, 1); pipe(M, m, 1.3, 13.0, 0.56, 2); pipe(M, m, 22.7, 35.6, 0.6, 3); pipe(M, m, 20.7, 17.6, 0.5, 4); pipe(M, m, 38.7, 30.6, 0.6, 5); pipe(M, m, 3.0, 31.7, 0.6, 6);
      let F = W(18.4, 20.4); sack(M, W(17.4, 21.6), 0, 0.14, 7, C.wool); box(M, loose(18.4, 20.5, 0), -0.17, 0.0, -0.24, 0.24, 0, 0.25, C.oak, 0, { topCol: mul(C.oak, 1.2) });   // the box she sits on
      F = W(22.7, 12.2); spade(M, F, 0.1, 0.12, -0.08, 4); stub(M, F, -0.2, 0.12, 9);
      F = W(17.3, 20.3); rod(M, F, [0.05, 0.1, 0], [0.1, 0.02, 0.62], 0.011, C.oak, 0); rod(M, F, [0.1, 0.02, 0.62], [0.16, 0.03, 0.64], 0.012, C.oak, 0);   // her stick
      F = W(18.6, 1.3); spade(M, F, 0, 0.13, 0.08, 2); rod(M, F, [0.3, 0.14, 0], [0.24, 0.02, 0.95], 0.012, C.oak, 0); for (let i = 0; i < 6; i++) rod(M, F, [0.2 + i * 0.036, 0.15, 0.0], [0.2 + i * 0.036, 0.145, 0.07], 0.006, mul(C.iron, 1.4), 6); rod(M, F, [0.19, 0.147, 0.07], [0.39, 0.147, 0.07], 0.009, mul(C.iron, 1.4), 6);
      for (const [x, y, r, k] of [[22.4, 3.9, 0.3, 1], [17.6, 38.3, 0.26, 2], [5.4, 31.3, 0.3, 3], [34.0, 31.4, 0.34, 4], [1.6, 9.6, 0.24, 5]]) ball(M, loose(x, y, 0), 0, 0, 0, r, r * 0.8, 0.09, [0.135, 0.12, 0.09], 1, 14, { half: true, lump: k });   // the silt they dug out
      // where the cooper's water comes in: a trough through the wall over his spoilt staves
      F = W(17.4, 37.4); box(M, F, -0.11, 0.11, -0.02, 0.26, 0.66, 0.685, C.oakDark, 0); for (const s of [-1, 1]) box(M, F, s * 0.11 - 0.012, s * 0.11 + 0.012, -0.02, 0.26, 0.66, 0.76, C.oak, 0); box(M, F, -0.1, 0.1, 0, 0.255, 0.685, 0.695, [0.12, 0.15, 0.15], 7); for (let i = 0; i < 4; i++) rod(M, F, [-0.06 + i * 0.04, 0.262, 0.05], [-0.06 + i * 0.04, 0.258, 0.68], 0.006, [0.34, 0.38, 0.36], 7);
      // the orchard's things, put by: a picking-ladder, and baskets one inside another
      F = W(3.4, 26.3); for (const s of [-1, 1]) rod(M, F, [s * 0.15, 0.24, 0], [s * 0.07, 0.03, 1.12], 0.013, C.oak, 0); for (let i = 0; i < 7; i++) { const f = 0.1 + i * 0.13; rod(M, F, [-0.15 + 0.08 * f, 0.24 - 0.21 * f, 1.12 * f], [0.15 - 0.08 * f, 0.24 - 0.21 * f, 1.12 * f], 0.009, C.oak, 0); }
      for (let i = 0; i < 4; i++) sheet(M, F, 14, 3, (u, v) => { const t = u * 6.283, q = 0.12 + 0.035 * v; return [0.5 + Math.cos(t) * q, 0.2 + Math.sin(t) * q, 0.01 + i * 0.07 + v * 0.14]; }, (u, v) => mul(C.withy, (Math.floor(u * 14) + Math.floor(v * 3) + i) % 2 ? 1 : 0.7), 1, F.N(0, 1, 0.1));
      // where somebody was found out: what they had put in front of the hooks, thrown over
      F = loose(37.5, 26.3, 0.6); box(M, F, -0.3, 0.3, -0.02, 0.02, 0, 0.42, C.oak, 0); for (const [a, z] of [[-0.25, 0.05], [0.25, 0.05], [-0.25, 0.37], [0.25, 0.37]]) rod(M, F, [a, 0.02, z], [a, 0.34, z - 0.02], 0.014, C.oakDark, 0); for (let i = 0; i < 8; i++) { const g = hash(i, 1, 91) * 6.28, a = (hash(i, 2, 91) - 0.5) * 1.1, b = -0.2 - hash(i, 3, 91) * 0.45; ball(M, F, a, b, 0.012, 0.03 + 0.02 * hash(i, 4, 91), 0.022, 0.018, mul(C.crock, 0.8 + 0.4 * hash(i, 5, 91)), 6, 5); }
      // wool-sacks, where he fetched the wool from; and the pegs beside hers, with nothing on them
      for (const y of [10.4, 12.3]) pegOnly(M, W(1.3, y));
    }
  }

  // ---------------------------------------------------------------- the pass
  const GLS = { vao: [null, null], vbo: [null, null], n: [0, 0], key: ['', ''], map: null, tick: -1, ms: 0 };
  let hideNow = false, seen = { map: null, list: [], sig: '' };
  function survey(m) {   // cheap, every frame: which of this map's things are out
    let sig = m.id; const list = []; for (const e of m.entities) if (e && e.kind === 'deco' && e.sprite && !e.hidden && !e.dead && isOurs(m, e)) { list.push(e); sig += '|' + e.sprite.length + localId(m, e) + ',' + e.x + ',' + e.y; }
    seen = { map: m, list, sig }; return seen;
  }
  const trembles = (e) => e.sprite === 'p227_laid';
  const ready = () => typeof LIVED160 !== 'undefined' && LIVED160.GLS && LIVED160.GLS.prog && LIVED160.GLS.prog.p;
  const pass = {
    name: 'props227a', order: 26,
    init(gl) { for (let k = 0; k < 2; k++) { GLS.vao[k] = gl.createVertexArray(); gl.bindVertexArray(GLS.vao[k]); GLS.vbo[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[k]); gl.bufferData(gl.ARRAY_BUFFER, 48, gl.DYNAMIC_DRAW); for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 2, 40]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); } GLS.key[k] = ''; GLS.n[k] = 0; } gl.bindVertexArray(null); },
    enabled(F) { return !!F.map && !F.outdoor && (survey(F.map).list.length > 0 || !!ARCHED[placeOf(F.map)]) && !!ready(); },
    draw(gl, F) {
      if (!GLS.vao[0] || !ready()) return; const m = F.map, S = seen, c = Engine.cam, still = reduced();
      const put = (k, M) => { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[k]); gl.bufferData(gl.ARRAY_BUFFER, M.n ? M.f32() : new Float32Array(12), k ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); GLS.n[k] = M.n; };
      // the nearest that hums, near enough to see its cloth: that one cloth is drawn anew, twenty times a second
      let near = null, bd = 25; if (!still) for (const e of S.list) if (trembles(e)) { const d = (e.x - c.x) ** 2 + (e.y - c.y) ** 2; if (d < bd) { bd = d; near = e; } }
      const A = ARCHED[placeOf(m)], wet = !!(A && A.water) && !still, key = S.sig + (still ? '#s' : '#');
      if (GLS.key[0] !== key) {
        // each piece is made once in a visit and kept: when a thing changes (a stone is laid), only that one is made
        const t0 = performance.now(), L = []; if (GLS.map !== m) { GLS.map = m; GLS.kept = new Map(); } GLS.parts = []; let n = 0;
        const part = (k, x, y, r, fn, of) => { let f = GLS.kept.get(k); if (!f) { const M = new LIVED160.Mesh(); fn(M); f = M.f32(); GLS.kept.set(k, f); } if (f.length) { GLS.parts.push([n, f.length / 12, x, y, r, of]); L.push(f); n += f.length / 12; } };
        for (const e of S.list) { const k = [e.sprite, localId(m, e), e.x, e.y].join(); if (trembles(e)) { part(k + 'r', e.x, e.y, 1, (M) => draw(M, m, e, { part: 'rest' })); part(k + 'c', e.x, e.y, 1, (M) => draw(M, m, e, { part: 'cloth' }), e); } else part(k, e.x, e.y, 1, (M) => draw(M, m, e, null)); }
        if (A) { part('built', 0, 0, 99, (M) => places(M, m, 0)); part('left' + still, 0, 0, 99, (M) => places(M, m, 1)); }
        const all = new Float32Array(Math.max(12, n * 12)); let o = 0; for (const f of L) { all.set(f, o); o += f.length; }
        gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[0]); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW); GLS.n[0] = n; GLS.key[0] = key; GLS.tick = -1; GLS.ms = performance.now() - t0;
      }
      if (near || wet) { const t = Math.floor((typeof G !== 'undefined' && G.time || 0) * 20); const k1 = key + (near ? near.x + ',' + near.y : ''); if (GLS.tick !== t || GLS.key[1] !== k1) { GLS.tick = t; GLS.key[1] = k1; const M = new LIVED160.Mesh(); if (near) draw(M, m, near, { part: 'cloth', sh: 0.011, t: t / 20 }); if (wet) glints(M, A, t / 20, c); put(1, M); } }
      R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      R3D.use(LIVED160.GLS.prog);
      const far = (m.fogDist || 12) + 1; GLS.drawn = 0; gl.bindVertexArray(GLS.vao[0]);
      for (const [n0, n, x, y, r, of] of GLS.parts || []) if (of && of === near) continue; else if (r > 50 || Math.hypot(x - c.x, y - c.y) < far + r) { gl.drawArrays(gl.TRIANGLES, n0, n); GLS.drawn += n / 3; }
      if ((near || wet) && GLS.n[1]) { gl.bindVertexArray(GLS.vao[1]); gl.drawArrays(gl.TRIANGLES, 0, GLS.n[1]); GLS.drawn += GLS.n[1] / 3; }
      gl.bindVertexArray(null);
    },
    dispose(gl) { try { for (let k = 0; k < 2; k++) { if (GLS.vbo[k]) gl.deleteBuffer(GLS.vbo[k]); if (GLS.vao[k]) gl.deleteVertexArray(GLS.vao[k]); } } catch (e) { /* fine */ } GLS.vbo = [null, null]; GLS.vao = [null, null]; GLS.key = ['', '']; GLS.map = null; },
  };

  // ---------------------------------------------------------------- the painted pictures (the classic renderer, and what the crosshair finds)
  function paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x, w, h); return new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)); }
  const css = (c, k) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * 255 * (k || 1))))).join(',')})`;
  const R = (x, a, b, w, h, c, k) => { x.fillStyle = css(c, k); x.fillRect(a, b, w, h); };
  const E = (x, a, b, rx, ry, c, k) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fillStyle = css(c, k); x.fill(); };
  const L = (x, a, b, c, d, col, w, k) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.strokeStyle = css(col, k); x.lineWidth = w; x.stroke(); };
  function speckle(x, w, h, s) { const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 40) { const k = 0.86 + 0.26 * hash(i, s, 9); p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = 255; } else p[i + 3] = 0; x.putImageData(d, 0, 0); }
  const PICS = {
    p227_laid: [160, 66, 0.62, (x) => laidPic(x, false)], p227_laid_quiet: [160, 66, 0.62, (x) => laidPic(x, true)], p227_empty: [160, 66, 0.62, (x) => laidPic(x, true, true)],
    p227_fleece: [72, 44, 0.34, (x) => { E(x, 36, 41, 34, 3, [0.1, 0.1, 0.1]); for (const [a, b, r, q] of [[24, 28, 18, 13], [46, 27, 19, 14], [35, 20, 20, 15]]) { E(x, a, b, r, q, C.woolWet, 0.95); E(x, a - 4, b - 4, r * 0.6, q * 0.5, C.woolWet, 1.3); } E(x, 30, 31, 6, 4, C.river); E(x, 50, 34, 5, 3.4, C.river); speckle(x, 72, 44, 1); }],
    p227_peg: [40, 100, 0.92, (x) => { R(x, 15, 10, 10, 16, C.oak); R(x, 18, 16, 5, 9, C.oakDark); for (let i = 0; i < 8; i++) L(x, 4 + i * 4, 62 + (i % 3), 6 + i * 4, 68, C.chalk, 1); }],
    p227_brick: [48, 100, 0.62, (x) => { R(x, 8, 12, 32, 12, [0.03, 0.03, 0.03]); R(x, 9, 13, 30, 10, C.brick, 1.2); R(x, 9, 13, 30, 2, C.brick, 1.5); speckle(x, 48, 100, 2); }],
    p227_hooks: [120, 104, 0.9, (x) => { R(x, 4, 4, 112, 8, C.oak); for (let i = 0; i < 6; i++) { L(x, 13 + i * 19, 9, 13 + i * 19, 18, C.iron, 2.4, 1.6); L(x, 13 + i * 19, 18, 9 + i * 19, 15, C.iron, 2, 1.6); } for (let i = 0; i < 22; i++) R(x, 14 + i * 4.2, 38, 2.6, 5, C.linen, 0.8); for (let i = 0; i < 9; i++) R(x, 40 + i * 4.2, 50, 2.6, 5, C.linen, 0.8); }],
    p227_reeds: [48, 108, 0.88, (x) => { for (let i = 0; i < 22; i++) { const a = 10 + hash(i, 1, 4) * 26; L(x, a, 107, 8 + hash(i, 2, 4) * 32, 4 + hash(i, 3, 4) * 24, mix(C.glass, C.glassGold, hash(i, 4, 4)), 2); } R(x, 9, 44, 29, 3, C.withy); R(x, 9, 76, 29, 3, C.withy); }],
    p227_staves: [112, 40, 0.3, (x) => { E(x, 56, 37, 52, 3, [0.09, 0.09, 0.09]); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(8 + i * 3, 34 - i * 4); x.quadraticCurveTo(56, 22 - i * 4, 104 - i * 3, 34 - i * 4); x.strokeStyle = css(C.oakDark, 0.6 + 0.12 * (i % 3)); x.lineWidth = 5; x.stroke(); } speckle(x, 112, 40, 3); }],
    p227_basket: [48, 48, 0.36, (x) => { x.beginPath(); x.arc(24, 24, 17, Math.PI, 0); x.strokeStyle = css(C.withy, 0.8); x.lineWidth = 2.6; x.stroke(); E(x, 16, 23, 6, 4, C.river); E(x, 26, 22, 6, 4, C.river, 1.1); R(x, 28, 17, 11, 8, C.linen); for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) R(x, 5 + r * 0.7 + c * (3.8 - r * 0.14), 25 + r * 3.6, 3.6, 3.5, C.withy, (r + c) % 2 ? 1.1 : 0.7); }],
    p227_lintel: [128, 110, 0.96, (x) => { R(x, 4, 3, 120, 14, C.stone, 1.1); R(x, 4, 3, 120, 3, C.stone, 1.35); R(x, 8, 17, 14, 9, C.stoneDark); R(x, 106, 17, 14, 9, C.stoneDark); E(x, 64, 10, 4, 4, C.stone, 1.4); E(x, 64, 10, 2.6, 2.6, [0.05, 0.05, 0.05]); speckle(x, 128, 110, 6); }],
  };
  function laidPic(x, quiet, empty) {
    R(x, 3, 32, 154, 9, C.stone); R(x, 3, 32, 154, 2, C.stone, 1.3); R(x, 20, 41, 20, 9, C.stoneDark); R(x, 120, 41, 20, 9, C.stoneDark); R(x, 23, 50, 14, 16, C.stoneDark, 0.85); R(x, 123, 50, 14, 16, C.stoneDark, 0.85);
    if (empty) { for (let i = 0; i < 4; i++) R(x, 56 + i, 27 - i * 3, 46 - i * 2, 3, C.household, 0.85 + i * 0.07); speckle(x, 160, 66, 4); return; }
    x.beginPath(); x.moveTo(10, 46); for (let i = 0; i <= 140; i++) x.lineTo(10 + i, 33 - rise((i / 140 - 0.5) * 0.92, 0.76) * 125 + Math.sin(i / 5) * 0.6); x.lineTo(150, 45); x.lineTo(118, 47); x.lineTo(80, 44); x.lineTo(44, 47); x.closePath(); x.fillStyle = css(C.household); x.fill();
    for (let i = 0; i < 9; i++) L(x, 22 + i * 15, 22 + (i % 3) * 3, 18 + i * 15.5, 43, C.household, 1, 0.76); R(x, 10, 33, 140, 1.4, C.household, 0.82);
    if (quiet) { E(x, 16, 29, 9, 3.4, C.river, 1.1); E(x, 15, 28, 6, 1.6, C.river, 1.4); }
    speckle(x, 160, 66, 4);
  }
  function pictures() {
    if (typeof Engine === 'undefined' || !Engine.addSprite) return;
    for (const n of NAMES) { if (Engine.sprites && Engine.sprites[n]) continue; const [w, h, hs, fn] = PICS[n]; try { Engine.addSprite(n, { w, h, data: paint(w, h, fn), hs, cx: 0.5, dy: 0 }); } catch (e) { warnOnce('picture ' + n, e); } }
  }

  function wire() {
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function (id) { try { const m = typeof G !== 'undefined' && G.maps && G.maps[id]; if (m && ARCHED[placeOf(m)]) heights(m); } catch (e) { warnOnce('ceilings', e); } return _l.apply(this, arguments); }; }
    try { pictures(); } catch (e) { warnOnce('pictures', e); }
    if (typeof R3D !== 'undefined' && R3D.addPass) { try { R3D.addPass(pass); R3D.on('frame', (F) => { hideNow = !!F && pass.enabled(F); }); } catch (e) { warnOnce('pass', e); } }
    if (typeof SPRITES21 !== 'undefined' && SPRITES21 && typeof SPRITES21.frame === 'function') {
      const _f = SPRITES21.frame;
      SPRITES21.frame = function (ents, view) { if (hideNow && ents && ents.length) { try { const L = seen.list; ents = ents.filter((e) => !L.includes(e)); } catch (e) { /* as given */ } } return _f.call(this, ents, view); };
    }
  }
  if (typeof document !== 'undefined') wire();
  return { NAMES, WHO, ARCHED, GLS, pass, pictures, things, draw, heights, rise, tris: () => (GLS.n[0] + GLS.n[1]) / 3 };
})();
if (typeof window !== 'undefined') window.PROPS227A = PROPS227A;
