// ============================================================
//  crash178m — Phase 178, eighth pass: the Kestrel's marks drawn as a mesh, not as cells (the owner, 8 Dec 2026, on the first
//  furrow and the House from outside: "whole-cell square tiles and stepped pyramids ... a plain roofless stone block").
//
//  The Deep Woods map has no mesh of its own to draw on, and its ground is one tile a cell. So crash178.js changes the map's own
//  heights (the ground the player walks, half the change at each vertex) and this file draws what the cells cannot hold, as one
//  static mesh in one R3D pass, over the ground:
//    the torn earth     a continuous trench that narrows to nothing where she skipped and widens toward the hollow; its edge a soft,
//                       torn, dithered rim over the moss (no cell shows); banks of different heights on its two sides; lumpy heaps;
//                       sods turned grass-side down, showing their roots, with a green rim; torn roots in the walls; clods; a few
//                       puddles; flattened bracken; the scorched place; barrow ruts and boot-prints.
//    the House          a pitched slate roof over the block (eaves a little over the walls, a ridge, gable ends), with the same ragged
//                       hole the room has along the same line (crash178.js holeIn): slates gone first, then boards, rafters cut at
//                       the torn edge, the ridge broken, the stepped cells below taken down to a charred floor with fallen slates and
//                       beams on it; the north wall broken in a V where she came in, its stones spilled on the ground outside.
//  Everything rests on something: a sod or a clod's lowest corner lies in the ground, a root starts inside the trench wall, a
//  rafter stub is fixed at the ridge or at the eaves, a fallen beam lies on the floor, a stone on the ground or on a stone.
//  The mesh is a pure function of the map's heights and the plan (no random call); it is made once when the earth is laid and drawn
//  in one pass. In the classic (non-3D) renderer only the map's own heights and the sprites show.
// ============================================================
'use strict';

const CRASH178M = (function () {
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('crash178m: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const SEED = 178;

  // ---------------------------------------------------------------- a box turned any way, and a vertex
  // c: centre, h: half sizes, ang: yaw, pitch, roll. Returns the lowest z of its corners (so the caller can seat it).
  function rotOf(ang) {
    const cy = Math.cos(ang[0]), sy = Math.sin(ang[0]), cp = Math.cos(ang[1]), sp = Math.sin(ang[1]), cr = Math.cos(ang[2]), sr = Math.sin(ang[2]);
    return (v) => { const y1 = v[1] * cr - v[2] * sr, z1 = v[1] * sr + v[2] * cr, x2 = v[0] * cp + z1 * sp, z2 = -v[0] * sp + z1 * cp; return [x2 * cy - y1 * sy, x2 * sy + y1 * cy, z2]; };
  }
  function boxLowest(c, h, ang) { const R = rotOf(ang); let z = Infinity; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) z = Math.min(z, c[2] + R([a * h[0], b * h[1], d * h[2]])[2]); return z; }
  function rbox(M, c, h, ang, side, mat, top) {
    const R = rotOf(ang), P = (a, b, d) => { const r = R([a * h[0], b * h[1], d * h[2]]); return [c[0] + r[0], c[1] + r[1], c[2] + r[2]]; };
    const N = (v) => R(v), uv = [[0, 0], [1, 0], [1, 1], [0, 1]], tc = top || side;
    M.quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), N([0, 0, 1]), tc, mat, uv);
    M.quad(P(-1, 1, -1), P(1, 1, -1), P(1, -1, -1), P(-1, -1, -1), N([0, 0, -1]), mul(side, 0.6), mat, uv);
    M.quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), N([0, -1, 0]), mul(side, 0.9), mat, uv);
    M.quad(P(1, 1, -1), P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), N([0, 1, 0]), mul(side, 0.8), mat, uv);
    M.quad(P(-1, 1, -1), P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), N([-1, 0, 0]), mul(side, 0.85), mat, uv);
    M.quad(P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), N([1, 0, 0]), mul(side, 0.95), mat, uv);
  }
  // a box seated: its lowest corner at z (so it rests on, or is sunk a little into, what is under it)
  function seat(M, x, y, zLow, h, ang, side, mat, top) { const z0 = boxLowest([x, y, 0], h, ang); rbox(M, [x, y, zLow - z0], h, ang, side, mat, top); return zLow - z0 + h[2]; }
  // a smooth triangle: three vertices of 12 floats
  const V = (x, y, z, n, c, mat, u, v) => [x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], mat, u, v];
  function tri(M, a, b, c) { for (const q of [a, b, c]) for (let i = 0; i < 12; i++) M.a.push(q[i]); M.n += 3; }

  // ---------------------------------------------------------------- the build
  function build(m, P) {
    const C = CRASH178, L = P.L;
    if (typeof LIVED160 === 'undefined' || !LIVED160.Mesh || typeof ROOMS162 === 'undefined' || !ROOMS162.beam3) return null;
    const beam3 = ROOMS162.beam3, M = new LIVED160.Mesh(), W1 = m.w + 1;
    const rnd = C.mulberry32(SEED + 77), hh = C.hh, vn2 = C.vn2, vn1 = C.vn1, smooth = C.smooth;
    const g0 = (x, y) => m.groundAt(x, y);                                   // the ground as it was (the plan has not been laid yet)
    const Hs = (x, y) => { const b = g0(x, y), d = C.deltaAt(P, W1, x, y); return Math.max(b + C.dz(L, x, y), b + d + 0.015); };   // the mesh's surface: never below the ground the player walks
    const stone = (() => { try { const t = Engine.textures.t_mausoleum; let r = 0, g = 0, b = 0; for (let i = 0; i < t.length; i += 7) { r += t[i] & 255; g += (t[i] >> 8) & 255; b += (t[i] >> 16) & 255; } const n = Math.ceil(t.length / 7); return [r / n / 255, g / n / 255, b / n / 255]; } catch (e) { return [0.42, 0.4, 0.4]; } })();
    const info = { rest: [], rafters: [], ridge: [], slates: 0, slatesGone: 0, slatesPatch: 0, goneMaxLat: 0, sods: 0, roots: 0, stones: 0, teeth: 0, beams: 0 };
    const rec = (k, x, y, z, ref, up) => info.rest.push({ k, x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(4), ref: +ref.toFixed(4), up: up == null ? 1 : +up.toFixed(3) });

    // ---- 1. the earth: one skin over the corridor
    const t0 = L.tT - 1.3, t1 = L.tK + 7.0, g = 0.2, nT = Math.ceil((t1 - t0) / g), WD = 6.6, nS = Math.round(2 * WD / g);
    const ext = [new Float32Array(nT + 1), new Float32Array(nT + 1)];
    for (let i = 0; i <= nT; i++) for (let sd = 0; sd < 2; sd++) { let e = 0; for (let s = 0.2; s <= WD; s += 0.15) { const p = L.at(t0 + i * g, sd ? s : -s); if (Math.abs(C.dz(L, p.x, p.y)) > 0.012) e = s; } ext[sd][i] = e; }
    const core = [new Float32Array(nT + 1), new Float32Array(nT + 1)];
    for (let i = 0; i <= nT; i++) for (let sd = 0; sd < 2; sd++) { let e = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j <= nT) e = Math.max(e, ext[sd][j] * (1 - Math.abs(k) * 0.03)); } core[sd][i] = e > 0 ? e + 0.2 : 0; }
    const grid = new Array((nT + 1) * (nS + 1));
    const SOIL = { raw: [0.36, 0.255, 0.165], wet: [0.085, 0.062, 0.048], mud: [0.1, 0.085, 0.072], lip: [0.46, 0.34, 0.22], burnt: [0.055, 0.05, 0.046] };
    const scorch = L.at(L.tK + 1.2, -3.6);
    for (let i = 0; i <= nT; i++) for (let j = 0; j <= nS; j++) {
      const t = t0 + i * g, s = -WD + j * g, sd = s < 0 ? 0 : 1, e = core[sd][i];
      let cov = 0;
      if (e > 0) { const d = Math.abs(s) - e; const p0 = L.at(t, s); cov = d <= 0 ? 1 : clamp(1 - d / 0.9 + (vn2(p0.x * 2.6, p0.y * 2.6, 61) - 0.5) * 0.4, 0, 1); }
      if (cov <= 0) { grid[i * (nS + 1) + j] = null; continue; }
      const p = L.at(t, s), d = C.dz(L, p.x, p.y), z = Hs(p.x, p.y);
      const hx = (xx, yy) => Hs(xx, yy);
      const ex = 0.12, nx = -(hx(p.x + ex, p.y) - hx(p.x - ex, p.y)) / (2 * ex), ny = -(hx(p.x, p.y + ex) - hx(p.x, p.y - ex)) / (2 * ex), nl = Math.hypot(nx, ny, 1);
      // colour: wet dark loam in the bed, raw pale earth on the banks, greyer mud in the hollow, scorched where it burned
      const a = (t - L.tc) / 3.5, inHollow = Math.abs(a) < 1.1 && Math.abs(s) < 3.4 ? smooth(1.1, 0.6, Math.abs(a)) : 0;
      let c = d < 0 ? mix(mix(SOIL.raw, SOIL.lip, 0.2), SOIL.wet, clamp(-d / 0.22, 0, 1)) : mix(SOIL.raw, SOIL.lip, clamp(d / 0.3, 0, 1));
      c = mix(c, SOIL.mud, inHollow * 0.7 * clamp(1 + d / 0.3, 0, 1));
      const sc = Math.hypot(p.x - scorch.x, p.y - scorch.y); if (sc < 1.5) c = mix(c, SOIL.burnt, smooth(1.5, 0.5, sc));
      const nz = 0.86 + 0.28 * vn2(p.x * 1.7, p.y * 1.7, 62); c = mul(c, nz);
      grid[i * (nS + 1) + j] = V(p.x, p.y, z, [nx / nl, ny / nl, 1 / nl], c, 12, cov, 0);
    }
    for (let i = 0; i < nT; i++) for (let j = 0; j < nS; j++) {
      const a = grid[i * (nS + 1) + j], b = grid[i * (nS + 1) + j + 1], c = grid[(i + 1) * (nS + 1) + j + 1], d = grid[(i + 1) * (nS + 1) + j];
      if (a && b && c) tri(M, a, b, c);
      if (a && c && d) tri(M, a, c, d);
    }
    // ---- 2. what lies on it
    const bank = (t, side, out) => { const r = C.runOf(L, t) || { mid: 0, wl: 1, wr: 1 }; const sw = side > 0 ? r.wr : r.wl; const p = L.at(t, r.mid + side * (sw * 1.12 + 0.1 + out)); return p; };
    const run0 = L.tT + 1.0, run1 = L.tc - 3.0;
    // sods turned over, grass-side down: the root-side up (pale fibre), a green torn rim all round
    for (let i = 0; i < 22; i++) {
      const t = run0 + (run1 - run0) * ((i + rnd() * 0.8) / 22), side = rnd() < 0.5 ? -1 : 1, p = bank(t, side, 0.1 + rnd() * 1.5);
      const w = 0.08 + 0.05 * rnd(), l = 0.1 + 0.06 * rnd(), ang = [rnd() * 6.28, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5];
      seat(M, p.x, p.y, Hs(p.x, p.y) - 0.012, [w, l, 0.022], ang, [0.2, 0.28, 0.1], 5, [0.62, 0.5, 0.32]);
      info.sods++; rec('sod', p.x, p.y, Hs(p.x, p.y) - 0.012, Hs(p.x, p.y), Math.cos(ang[1]) * Math.cos(ang[2]));
    }
    // torn roots: fixed inside the trench wall, standing out over the bed, each ending in a split
    for (let i = 0; i < 14; i++) {
      const t = L.tT + 5.5 + (L.tc - 3.2 - L.tT - 5.5) * ((i + rnd() * 0.6) / 14), side = i % 2 ? 1 : -1, r = C.runOf(L, t); if (!r) continue;
      const sw = side > 0 ? r.wr : r.wl, pb = L.at(t, r.mid + side * sw * 0.86), el = 0.3 + 0.7 * rnd(), len = 0.2 + 0.26 * rnd(), toward = -side;
      const dirv = L.at(1, 0), nrm = { x: L.n.x * toward, y: L.n.y * toward };
      const p0 = [pb.x, pb.y, Hs(pb.x, pb.y) - 0.02], wob = (rnd() - 0.5) * 0.3;
      info.roots++; rec('root', pb.x, pb.y, p0[2], Hs(pb.x, pb.y), 1);
      const p1 = [p0[0] + (nrm.x * Math.cos(el) + L.u.x * wob) * len, p0[1] + (nrm.y * Math.cos(el) + L.u.y * wob) * len, p0[2] + Math.sin(el) * len];
      beam3(M, p0, p1, 0.018, 0.016, [0.5, 0.4, 0.27], 5);
      const p2 = [p1[0] + nrm.x * 0.06 + L.u.x * 0.025, p1[1] + nrm.y * 0.06 + L.u.y * 0.025, p1[2] + 0.02];
      beam3(M, p1, p2, 0.012, 0.01, [0.74, 0.66, 0.5], 5);
      const pm = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
      beam3(M, pm, [pm[0] + nrm.x * 0.07 - L.u.x * 0.035, pm[1] + nrm.y * 0.07 - L.u.y * 0.035, pm[2] + 0.06], 0.01, 0.009, [0.46, 0.36, 0.24], 5);
    }
    // clods thrown out round the banks, each one's lowest corner just under the surface
    for (let i = 0; i < 120; i++) {
      const t = run0 - 1 + (run1 - run0 + 3) * rnd(), side = rnd() < 0.5 ? -1 : 1, p = bank(t, side, -0.2 + rnd() * 2.2), sz = 0.014 + 0.04 * rnd() * rnd() * 2;
      seat(M, p.x, p.y, Hs(p.x, p.y) - 0.008, [sz * (0.8 + rnd() * 0.6), sz * (0.8 + rnd() * 0.6), sz * 0.7], [rnd() * 6.28, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9], mul(mix(SOIL.raw, SOIL.wet, rnd() * 0.5), 0.85 + 0.3 * rnd()), 6);
      rec('clod', p.x, p.y, Hs(p.x, p.y) - 0.008, Hs(p.x, p.y), 1);
    }
    // the heap at her far end carries a few turned sods and clods too
    for (let i = 0; i < 6; i++) {
      const p = L.at(L.tK + 3.2 + rnd() * 1.6, (rnd() - 0.5) * 2.4), w = 0.07 + 0.04 * rnd();
      seat(M, p.x, p.y, Hs(p.x, p.y) - 0.012, [w, w * 1.2, 0.022], [rnd() * 6.28, (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6], [0.2, 0.28, 0.1], 5, [0.62, 0.5, 0.32]);
    }
    // decals laid on the surface: a polygon whose every vertex follows it (cov 1 inside, fading to 0 at the rim)
    const decal = (pts, col, mat, rimCov) => {
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, lift = 0.012;
      const cV = V(cx, cy, Hs(cx, cy) + lift, [0, 0, 1], col, mat, 1, 0);
      for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; tri(M, cV, V(a[0], a[1], Hs(a[0], a[1]) + lift, [0, 0, 1], col, mat, rimCov, 0), V(b[0], b[1], Hs(b[0], b[1]) + lift, [0, 0, 1], col, mat, rimCov, 0)); }
    };
    const disc = (cx, cy, rx, ry, yaw, n, seedK) => { const pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, r = 1 + 0.25 * (hh(k, seedK, SEED + 70) - 0.5); const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; pts.push([cx + x * Math.cos(yaw) - y * Math.sin(yaw), cy + x * Math.sin(yaw) + y * Math.cos(yaw)]); } return pts; };
    decal(disc(scorch.x, scorch.y, 0.6, 0.45, 0.6, 14, 1), SOIL.burnt, 12, 0);
    // the way she was got off: barrow ruts (two dark strips) and boot-prints from the camp to the hull's east side
    const pa = L.at(L.tc - 3.8, 3.5), pb = L.at(L.tc + 0.6, 2.7), ruts = [];
    for (const off of [-0.09, 0.09]) {
      const line = []; for (let k = 0; k <= 10; k++) { const f = k / 10, p = { x: pa.x + (pb.x - pa.x) * f + L.n.x * off + (hh(k, 1, SEED + 71) - 0.5) * 0.05, y: pa.y + (pb.y - pa.y) * f + L.n.y * off + (hh(k, 2, SEED + 71) - 0.5) * 0.05 }; line.push(p); }
      for (let k = 0; k < line.length - 1; k++) { const a = line[k], b = line[k + 1], dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1, px = -dy / dl * 0.028, py = dx / dl * 0.028, col = [0.075, 0.055, 0.04];
        const va = (q, sx) => V(q.x + px * sx, q.y + py * sx, Hs(q.x + px * sx, q.y + py * sx) + 0.01, [0, 0, 1], col, 12, Math.abs(sx) > 0.5 ? 0.3 : 1, 0);
        tri(M, va(a, -1), va(a, 0.01), va(b, 0.01)); tri(M, va(a, -1), va(b, 0.01), va(b, -1)); tri(M, va(a, 0.01), va(a, 1), va(b, 1)); tri(M, va(a, 0.01), va(b, 1), va(b, 0.01)); }
    }
    for (let k = 0; k < 9; k++) { const f = (k + 0.5) / 9, sd = k % 2 ? 1 : -1, p = { x: pa.x + (pb.x - pa.x) * f + L.n.x * (0.25 + 0.1 * sd), y: pa.y + (pb.y - pa.y) * f + L.n.y * (0.25 + 0.1 * sd) }; decal(disc(p.x, p.y, 0.04, 0.075, Math.atan2(pb.y - pa.y, pb.x - pa.x), 7, 10 + k), [0.085, 0.065, 0.05], 12, 0.5); }
    // puddles in the bed of the hollow and of the gouge: flat, sitting just above the lowest of what is under them
    for (const [t, s, rx, ry] of [[L.tc - 1.0, 0.1, 0.4, 0.22], [L.tc + 0.8, -0.1, 0.35, 0.2], [L.tc - 2.8, 0.0, 0.3, 0.18], [L.tT + 9.5, 0.1, 0.28, 0.16], [L.tc - 4.6, 0.0, 0.26, 0.15]]) {
      const r = C.runOf(L, t), c = L.at(t, (r ? r.mid : 0) + s), pts = disc(c.x, c.y, rx, ry, Math.atan2(L.u.y, L.u.x), 12, 20 + t), zs = pts.map((p) => Hs(p[0], p[1])), zw = Math.min(...zs, Hs(c.x, c.y)) + 0.014;
      if (zw - Math.min(...zs) > 0.03) continue;
      const cV = V(c.x, c.y, zw, [0, 0, 1], [0.34, 0.4, 0.44], 13, 1, 0);
      for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; tri(M, cV, V(a[0], a[1], zw, [0, 0, 1], [0.34, 0.4, 0.44], 13, 1, 0), V(b[0], b[1], zw, [0, 0, 1], [0.34, 0.4, 0.44], 13, 1, 0)); }
    }
    // bracken laid flat along the run, beaten in the direction she went
    for (let i = 0; i < 14; i++) {
      const t = L.tT + 1 + (L.tc - 2 - L.tT) * rnd(), side = rnd() < 0.5 ? -1 : 1, r = C.runOf(L, t) || { mid: 0, wl: 1, wr: 1 }, sw = side > 0 ? r.wr : r.wl, c = L.at(t, r.mid + side * (sw * 1.12 + 1.6 + rnd() * 1.6));
      for (let b = 0; b < 5; b++) {
        const a = Math.atan2(L.u.y, L.u.x) + (b - 2) * 0.35 + (rnd() - 0.5) * 0.3, len = 0.12 + 0.08 * rnd(), q0 = { x: c.x, y: c.y }, q1 = { x: c.x + Math.cos(a) * len, y: c.y + Math.sin(a) * len }, wv = 0.018;
        const px = -Math.sin(a) * wv, py = Math.cos(a) * wv, col = mix([0.46, 0.33, 0.15], [0.55, 0.42, 0.2], rnd());
        const A = V(q0.x + px, q0.y + py, Hs(q0.x, q0.y) + 0.02, [0, 0, 1], col, 5, 1, 0), B = V(q0.x - px, q0.y - py, Hs(q0.x, q0.y) + 0.02, [0, 0, 1], col, 5, 1, 0), T = V(q1.x, q1.y, Hs(q1.x, q1.y) + 0.02, [0, 0, 1], mul(col, 0.8), 5, 1, 0);
        tri(M, A, B, T);
      }
    }

    // ---- 3. the House
    houseMesh(m, P, M, { info, rec, beam3, Hs, g0, stone, rnd, hh, vn2, smooth, clamp, mul, mix });
    info.verts = M.n; P.meshInfo = info; info.sum = 0; for (let i = 0; i < M.a.length; i += 97) info.sum += M.a[i];
    return M.f32();
  }

  // ---------------------------------------------------------------- the House
  function houseMesh(m, P, M, U) {
    const C = CRASH178, L = P.L, R = C.ROOF, HS = C.HOUSE, beam3 = U.beam3, hh = U.hh, rnd = U.rnd, stone = U.stone;
    const cellTop = (x, y) => { const c = m.get(x, y); return c && typeof c.top === 'number' ? c.top : m.groundAt(x + 0.5, y + 0.5) + 1; };
    // the eaves sit on the highest wall; the pitch is the lowest that clears every cell of the stepped roof under it
    let zE = -Infinity;
    for (let x = HS.x0; x <= HS.x1; x++) for (const y of [HS.y0, HS.y1]) zE = Math.max(zE, m.groundAt(x + 0.5, y + 0.5) + 1);
    for (let y = HS.y0; y <= HS.y1; y++) for (const x of [HS.x0, HS.x1]) zE = Math.max(zE, m.groundAt(x + 0.5, y + 0.5) + 1);
    zE += 0.06;
    const dEave = (y) => Math.min(y - R.y0, R.y1 - y);
    let slope = 0.5;
    for (let y = HS.y0 + 1; y < HS.y1; y++) for (let x = HS.x0 + 1; x < HS.x1; x++) {
      const c = m.get(x, y); if (!c || c.door || typeof c.top !== 'number' || c.top > m.groundAt(x + 0.5, y + 0.5) + 3) continue;
      const dmin = Math.min(dEave(y), dEave(y + 1)); slope = Math.max(slope, (c.top + 0.08 - zE) / dmin);
    }
    let clear = Infinity;
    for (let y = HS.y0 + 1; y < HS.y1; y++) for (let x = HS.x0 + 1; x < HS.x1; x++) { const c = m.get(x, y); if (!c || c.door || typeof c.top !== 'number' || c.top > m.groundAt(x + 0.5, y + 0.5) + 3) continue; clear = Math.min(clear, zE + slope * Math.min(dEave(y), dEave(y + 1)) - c.top); }
    // rotten timber sags: the ridge dips between the gables and the slopes belly toward it; nothing at the eaves or the gables, so every member still meets the next
    const sagA = Math.max(0, Math.min(0.07, clear - 0.035)), span = R.ym - R.y0;
    const sagAt = (x, y) => { const u = Math.max(0, Math.min(1, (x - R.x0) / (R.x1 - R.x0))), f = dEave(y) / span; return Math.sin(Math.PI * u) * (sagA * Math.pow(f, 0.8) * (0.75 + 0.25 * Math.sin(u * 17 + 1.3)) + 0.5 * sagA * f * 0.3 * Math.sin(u * 41 + y * 3)); };
    const zAt = (y, x) => zE + slope * dEave(y) - (x === undefined ? 0 : sagAt(x, y)), zR = zE + slope * span;
    P.roof = { zE, slope, zR, clear, sag: sagA };
    // slates lost in patches, where the nails let go: a few rounds of bare boards on each slope (hashed, not drawn from a random source)
    const patches = []; for (let i = 0; i < 9; i++) patches.push({ x: R.x0 + 0.8 + (R.x1 - R.x0 - 1.6) * hh(i, 1, 184), y: R.y0 + 0.4 + (R.ym - R.y0 - 0.5) * hh(i, 2, 184), facet: i % 2, r: 0.28 + 0.3 * hh(i, 3, 184) });
    const inPatch = (xc, yc, facet) => { for (const q of patches) { if (q.facet !== facet) continue; const yy = facet ? R.y0 + R.y1 - q.y : q.y, d = Math.hypot((xc - q.x) * 0.9, yc - yy); if (d < q.r * (0.8 + 0.4 * hh(Math.round(xc * 7), Math.round(yc * 7), 185))) return true; } return false; };
    const th = Math.atan(slope), nrmN = [0, -Math.sin(th), Math.cos(th)], nrmS = [0, Math.sin(th), Math.cos(th)], cosT = Math.cos(th);
    const inH = (x, y, mm) => C.holeIn(L, x, y, mm);
    // slates and the boards under them, on the one grid: a slate is gone if it lies in the torn band grown a little; a board only inside the band
    const cw = 0.13, cl = 0.1, nC = Math.round((R.ym - R.y0) / (cl * cosT)), dy = (R.ym - R.y0) / nC;
    const SL = [[0.33, 0.35, 0.39], [0.3, 0.35, 0.41], [0.35, 0.39, 0.36], [0.4, 0.38, 0.4], [0.28, 0.31, 0.35]];
    for (const facet of [0, 1]) {
      for (let k = 0; k < nC; k++) {
        const yLo = facet ? R.y1 - k * dy : R.y0 + k * dy, yHi = facet ? R.y1 - (k + 1) * dy : R.y0 + (k + 1) * dy, yc = (yLo + yHi) / 2, off = (k % 2) * cw / 2;
        for (let x = R.x0 - off; x < R.x1; x += cw) {
          const xa = Math.max(R.x0, x), xb = Math.min(R.x1, x + cw), xc = (xa + xb) / 2; if (xb - xa < 0.05) continue;
          const nrm = facet ? nrmS : nrmN, zl = zAt(yLo, xc), zh = zAt(yHi, xc), key = Math.round(xc * 10) * 131 + k * 7 + facet;
          if (!inH(xc, yc, 0)) {
            const wv = 0.78 + 0.2 * hh(key, 3, 181), col = U.mul(U.mix([0.2, 0.14, 0.09], [0.3, 0.22, 0.15], hh(key, 4, 181)), wv);
            M.quad([xa, yLo, zl - 0.012], [xb, yLo, zl - 0.012], [xb, yHi, zh - 0.012], [xa, yHi, zh - 0.012], [0, 0, -1], col, 0, [[0, 0], [1, 0], [1, 1], [0, 1]]);
          }
          U.info.slates++;
          if (inH(xc, yc, -0.55) || (inH(xc, yc, -1.3) && hh(key, 5, 181) < 0.3)) { U.info.slatesGone++; U.info.goneMaxLat = Math.max(U.info.goneMaxLat, Math.abs(L.sOf(xc, yc))); continue; }
          if (hh(key, 6, 181) < 0.025) continue;
          if (inPatch(xc, yc, facet)) { U.info.slatesPatch++; continue; }
          let col = U.mul(SL[Math.floor(hh(key, 7, 181) * SL.length)], 0.86 + 0.28 * hh(key, 8, 181)); const lip = 0.008;
          if (hh(key, 9, 186) < 0.3) col = U.mul(U.mix(col, [0.24, 0.32, 0.2], 0.45), 0.95);   // moss on the north-facing slates, rot-dark on the rest
          M.quad([xa, yLo, zl + lip], [xb, yLo, zl + lip], [xb, yHi, zh], [xa, yHi, zh], nrm, col, 6, [[0, 0], [1, 0], [1, 1], [0, 1]]);
        }
      }
    }
    // rafters: one every 0.9 under each slope, cut where the band crosses them: a piece fixed at the eaves, a piece fixed at the ridge hanging a little, a splinter at each cut
    const RW = 0.045, RD = 0.065, oak = [0.3, 0.22, 0.14], fresh = [0.66, 0.54, 0.38];
    const zUnder = (y, x) => zAt(y, x) - 0.05;
    for (let x = R.x0 + 0.2; x < R.x1; x += 0.36) for (const facet of [0, 1]) {
      const yE = facet ? R.y1 : R.y0, yR = R.ym, step = 0.1, n = Math.round(Math.abs(yR - yE) / step), pieces = [];
      let cur = null;
      for (let k = 0; k <= n; k++) {
        const y = yE + (yR - yE) * k / n, out = !inH(x, y, 0.12);
        if (out) { if (!cur) cur = [y, y]; else cur[1] = y; } else if (cur) { pieces.push(cur); cur = null; }
      }
      if (cur) pieces.push(cur);
      for (const [ya, yb] of pieces) {
        if (Math.abs(yb - ya) < 0.15) continue;
        const atEave = Math.abs(ya - yE) < 0.05, atRidge = Math.abs(yb - yR) < 0.05 || Math.abs(ya - yR) < 0.05;
        if (!atEave && !atRidge) continue;   // a piece fixed to neither the eaves nor the ridge would hang from nothing
        // the end that is not fixed (the cut) droops if the piece hangs from the ridge
        const pa = [x, ya, zUnder(ya, x)], pb = [x, yb, zUnder(yb, x)];
        const cutEnd = atEave && !atRidge ? pb : (atRidge && !atEave ? (Math.abs(ya - yR) < 0.05 ? pb : pa) : null);
        if (cutEnd && atRidge && !atEave) cutEnd[2] -= 0.04 + 0.1 * hh(Math.round(x * 10), facet, 183);
        beam3(M, pa, pb, RW, RD, oak, 0);
        U.info.rafters.push({ x: +x.toFixed(2), ya: +ya.toFixed(2), yb: +yb.toFixed(2), yE, yR, cut: !!cutEnd });
        if (cutEnd) { const sgn = cutEnd === pb ? (yb > ya ? 1 : -1) : (ya > yb ? 1 : -1), sp = [cutEnd[0] + (hh(Math.round(x * 10), 5, 183) - 0.5) * 0.02, cutEnd[1] + sgn * (0.07 + 0.05 * hh(Math.round(x * 10), 6, 183)), cutEnd[2] - 0.025 * (atRidge ? 1 : -1)]; beam3(M, cutEnd, sp, RW * 0.6, RD * 0.6, fresh, 0); }
      }
    }
    // the ridge: a beam and a row of caps, broken across the band, each piece ending in a splinter and the ends dropped a little
    {
      const pieces = []; let cur = null;
      for (let x = R.x0; x <= R.x1 + 1e-6; x += 0.1) { const out = !inH(x, R.ym, 0.1); if (out) { if (!cur) cur = [x, x]; else cur[1] = x; } else if (cur) { pieces.push(cur); cur = null; } }
      if (cur) pieces.push(cur);
      for (const [xa, xb] of pieces) {
        if (!(xa <= R.x0 + 0.05 || xb >= R.x1 - 0.05)) continue;   // a length fixed to neither gable would hang from nothing
        const pa = [xa, R.ym, zR - sagAt(xa, R.ym) - 0.05 - (xa > R.x0 + 0.05 ? 0.04 : 0)], pb = [xb, R.ym, zR - sagAt(xb, R.ym) - 0.05 - (xb < R.x1 - 0.05 ? 0.04 : 0)];
        beam3(M, pa, pb, 0.07, 0.09, oak, 0);
        U.info.ridge.push([+xa.toFixed(2), +xb.toFixed(2)]);
        if (xa > R.x0 + 0.05) beam3(M, pa, [pa[0] - 0.12, pa[1] + 0.012, pa[2] - 0.02], 0.045, 0.055, fresh, 0);
        if (xb < R.x1 - 0.05) beam3(M, pb, [pb[0] + 0.12, pb[1] - 0.012, pb[2] - 0.02], 0.045, 0.055, fresh, 0);
      }
      for (let x = R.x0; x < R.x1; x += 0.2) { const xm = Math.min(x + 0.2, R.x1), xc = (x + xm) / 2; if (inH(xc, R.ym, -0.3)) continue; beam3(M, [x, R.ym, zR - sagAt(x, R.ym) + 0.012], [xm - 0.01, R.ym, zR - sagAt(xm - 0.01, R.ym) + 0.012], 0.12, 0.03, mul3(SL[Math.floor(hh(Math.round(x * 10), 9, 181) * SL.length)], 0.8), 6); }
    }
    // the eaves: a fascia board along each, gone where she tore through
    for (const facet of [0, 1]) for (let x = R.x0; x < R.x1; x += 0.25) {
      const xm = Math.min(x + 0.25, R.x1), xc = (x + xm) / 2, y = facet ? R.y1 : R.y0; if (inH(xc, y + (facet ? -0.2 : 0.2), -0.1)) continue;
      beam3(M, [x, y, zAt(y) - 0.02], [xm, y, zAt(y) - 0.02], 0.03, 0.06, [0.26, 0.19, 0.12], 0);
    }
    // the gable ends: coursed stone from the wall up to the roof, on a plane just inside the wall's face (so the wall hides its lower part), with mortar showing
    for (const gx of [HS.x0 + 0.02, HS.x1 + 1 - 0.02]) {
      const zb = zE - 0.3, out = gx > 28 ? 1 : -1, nx = [out, 0, 0], zN = zE + slope * 0.35, ya = R.y0 + 0.35, yb = R.y1 - 0.35;
      const mort = U.mul(stone, 0.5);
      M.quad([gx, ya, zb], [gx, yb, zb], [gx, yb, zN], [gx, ya, zN], nx, mort, 6, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      M.quad([gx, ya, zN], [gx, yb, zN], [gx, R.ym, zR], [gx, R.ym, zR], nx, mort, 6, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      const bh = 0.1, bw = 0.22, xo = gx + out * 0.004;
      for (let k = 0, z = zb; z < zR - 0.05; k++, z += bh) {
        const z1 = z + bh - 0.012, half = z1 <= zN ? (yb - ya) / 2 : (zR - z1 - 0.03) / slope; if (half < 0.1) break;
        const y0 = R.ym - half, y1 = R.ym + half, off = (k % 2) * bw / 2;
        for (let y = y0 - off; y < y1; y += bw) {
          const a = Math.max(y0, y) + 0.008, b = Math.min(y1, y + bw) - 0.008; if (b - a < 0.04) continue;
          const key = k * 97 + Math.round(y * 10), col = U.mul(stone, 0.86 + 0.3 * hh(key, 1, 187));
          M.quad([xo, a, z + 0.008], [xo, b, z + 0.008], [xo, b, z1], [xo, a, z1], nx, col, 6, [[0, 0], [1, 0], [1, 1], [0, 1]]);
        }
      }
    }
    // under the hole: a charred floor on every cell the band touches, slates and a fallen beam on it
    const tops = new Map(P.tops.map((q) => [q[0] + ',' + q[1], q[2]]));
    const floorZ = (x, y) => (tops.has(x + ',' + y) ? tops.get(x + ',' + y) : cellTop(x, y));
    const touched = [];
    for (let y = HS.y0 + 1; y < HS.y1; y++) for (let x = HS.x0 + 1; x < HS.x1; x++) {
      const c = m.get(x, y); if (!c || c.door || typeof c.top !== 'number' || c.top > m.groundAt(x + 0.5, y + 0.5) + 3) continue;
      if (![[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]].some(([ox, oy]) => inH(x + ox, y + oy, 0))) continue;
      touched.push([x, y]); const z = floorZ(x, y) + 0.012, key = x * 31 + y;
      M.quad([x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z], [0, 0, 1], U.mul([0.18, 0.125, 0.085], 0.8 + 0.4 * hh(key, 1, 185)), 0, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    for (const [x, y] of touched) {
      const z = floorZ(x, y) + 0.012;
      for (let k = 0; k < 9; k++) { const px = x + 0.15 + 0.7 * rnd(), py = y + 0.15 + 0.7 * rnd(); if (!inH(px, py, 0.2)) continue; seat(M, px, py, z, [0.05 + 0.03 * rnd(), 0.035 + 0.02 * rnd(), 0.005], [rnd() * 6.28, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.1], U.mul(SL[Math.floor(rnd() * SL.length)], 0.85), 6); U.rec('slate', px, py, z, z); }
    }
    // beams that came down with her: lying along the floor, each on the floor of its cell
    for (let k = 0; k < 8 && touched.length; k++) {
      const q = touched[Math.floor(rnd() * touched.length)], z = floorZ(q[0], q[1]) + 0.012, a = rnd() * 3.14, len = 0.3 + 0.25 * rnd(), cx = q[0] + 0.5, cy = q[1] + 0.5;
      if (floorZ(q[0], q[1]) > m.groundAt(cx, cy) + 0.9) continue;
      beam3(M, [cx - Math.cos(a) * len / 2, cy - Math.sin(a) * len / 2, z + 0.03], [cx + Math.cos(a) * len / 2, cy + Math.sin(a) * len / 2, z + 0.03], 0.04, 0.06, [0.3, 0.22, 0.14], 0);
      U.info.beams++; U.rec('beam', cx, cy, z, z);
    }
    // the north wall's V: jagged stone on every broken cell's top, and the stones that fell outside
    for (const [bx, by] of C.VBREACH) {
      const z = floorZ(bx, by);
      for (let k = 0; k < 6; k++) { const px = bx + 0.15 + 0.7 * rnd(), py = by + 0.15 + 0.7 * rnd(), hz = 0.03 + 0.09 * rnd(); seat(M, px, py, z - 0.01, [0.04 + 0.06 * rnd(), 0.04 + 0.06 * rnd(), hz], [rnd() * 6.28, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3], U.mul(stone, 0.8 + 0.4 * rnd()), 6); U.info.teeth++; U.rec('tooth', px, py, z - 0.01, z); }
    }
    const sp0 = { x: 33.3, y: 2.95 }, spill = [];
    for (let k = 0; k < 30; k++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 1.9, r = 0.2 + 1.5 * rnd() * rnd() * 1.4, x = sp0.x + Math.cos(a) * r * 1.5, y = sp0.y + Math.sin(a) * r;
      if (y < 0.7 || y > 2.95 || x < 29.8 || x > 35.6) continue;
      const h = [0.04 + 0.07 * rnd(), 0.04 + 0.07 * rnd(), 0.03 + 0.045 * rnd()], ang = [rnd() * 6.28, (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.25];
      const gz = Math.max(U.g0(x, y), U.g0(x + h[0], y), U.g0(x - h[0], y), U.g0(x, y + h[1]), U.g0(x, y - h[1])) - 0.025;
      let z = gz, sup = -1;
      if (k % 3 === 0) for (let qi = 0; qi < spill.length; qi++) { const q = spill[qi]; if (Math.hypot(q.x - x, q.y - y) < q.r * 0.8 && q.top > z + 0.01) { z = q.top - 0.01; sup = qi; } }   // some ride on another
      const cz = seat(M, x, y, z, h, ang, U.mul(stone, 0.8 + 0.4 * rnd()), 6);
      spill.push({ x, y, r: Math.max(h[0], h[1]), top: cz + h[2] }); U.info.stones++;
      U.info.rest.push({ k: 'stone', x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(4), ref: +gz.toFixed(4), up: 1, sup, supTop: sup >= 0 ? +(spill[sup].top).toFixed(4) : null });
    }
  }
  const mul3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // ---------------------------------------------------------------- the pass (the same shaders and uniforms as lived160's, with an earth and a water material)
  const VS = `
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec4 aCol;
layout(location=3) in vec2 aUV;
out vec3 vPos; out vec3 vNrm; out vec3 vCol; flat out float vMat; out vec2 vUV;
void main() {
  vec3 p = vec3(aPos.xy, aPos.z * uRight.w);
  vPos = p; vNrm = aNrm; vCol = aCol.rgb; vMat = aCol.a; vUV = aUV;
  gl_Position = uViewProj * vec4(p, 1.0);
}`;
  const FS = `
in vec3 vPos; in vec3 vNrm; in vec3 vCol; flat in float vMat; in vec2 vUV;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
float c78h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float c78n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(c78h(i), c78h(i + vec2(1.0, 0.0)), f.x), mix(c78h(i + vec2(0.0, 1.0)), c78h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 a = vCol; int m = int(vMat + 0.5);
  vec2 q = floor(vUV * 48.0) / 48.0;
  vec2 w = floor(vPos.xy * 110.0) / 110.0;
  if (m == 12) { float cov = vUV.x; if (cov < 0.999 && c78h(w * 3.7) > cov) discard; a *= 0.75 + 0.35 * c78n(w * 9.0) + 0.14 * c78h(w * 53.0) + 0.12 * c78n(w * 31.0); }
  else if (m == 13) { a *= 0.92 + 0.12 * c78n(w * 6.0); }
  else if (m == 0) { float g = c78n(vec2(q.x * 3.0, q.y * 46.0)), r = c78n(vec2(q.x * 0.8, q.y * 7.0)); a *= 0.8 + 0.26 * g + 0.1 * r; }
  else if (m == 1) a *= 0.9 + 0.14 * c78h(w * 97.0);
  else if (m == 5) a *= 0.78 + 0.34 * c78n(vec2(vPos.x * 30.0 + vPos.z * 11.0, vPos.y * 3.0));
  else if (m == 6) a *= 0.84 + 0.22 * c78n(vPos.xy * 14.0 + vPos.z * 9.0);
  vec3 n = normalize(vNrm);
  R3DSurf s; s.albedo = a; s.pos = vPos; s.nrm = n; s.side = abs(n.x) > 0.5 ? 0.82 : (n.z < -0.5 ? 0.7 : 1.0); s.mat = 4.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  oColor = vec4(r3dShade(s), 1.0); oAux = vec4(4.0 / 255.0, 0.0, 0.0, 1.0);
}`;
  const GLS = { prog: null, vao: null, vbo: null, n: 0, key: '' };
  const on = () => typeof CRASH178 !== 'undefined' && CRASH178.on();
  const planOf = (F) => { const m = F && F.map; const st = m && m.id === 'deepwoods' && m._p178c; return st && st.laid && st.plan && st.plan.mesh ? st.plan : null; };
  const pass = {
    name: 'crash178m', order: 25,
    init(gl) {
      try {
        GLS.vao = gl.createVertexArray(); gl.bindVertexArray(GLS.vao);
        GLS.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo); gl.bufferData(gl.ARRAY_BUFFER, 48, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 24);
        gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 48, 40);
        gl.bindVertexArray(null); GLS.key = ''; GLS.n = 0;
        if (!GLS.prog) GLS.prog = R3D.program(VS, FS, {});
      } catch (e) { warnOnce('init', e); }
    },
    enabled(F) { return on() && !!planOf(F); },
    draw(gl, F) {
      const P = planOf(F); if (!P || !GLS.prog || !GLS.prog.p || !GLS.vao) return;
      const key = 'p' + P.serial;
      if (GLS.key !== key) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo); gl.bufferData(gl.ARRAY_BUFFER, P.mesh, gl.STATIC_DRAW); GLS.n = P.mesh.length / 12; GLS.key = key; }
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      R3D.use(GLS.prog);
      gl.bindVertexArray(GLS.vao); gl.drawArrays(gl.TRIANGLES, 0, GLS.n); gl.bindVertexArray(null);
    },
    dispose(gl) { try { if (GLS.vbo) gl.deleteBuffer(GLS.vbo); if (GLS.vao) gl.deleteVertexArray(GLS.vao); } catch (e) { /* fine */ } GLS.vbo = GLS.vao = null; GLS.key = ''; },
  };
  try { if (typeof R3D !== 'undefined' && R3D.addPass) R3D.addPass(pass); } catch (e) { warnOnce('pass', e); }
  return { build, pass, GLS, VS, FS };
})();
if (typeof window !== 'undefined') window.CRASH178M = CRASH178M;
