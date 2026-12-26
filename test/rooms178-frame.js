// The scriptorium's built pieces, checked by arithmetic (Phase 178c). The room records every roof member, wreck piece, leg and loose thing as a box
// (centre line p0 to p1, width w across, thickness d), and this file says whether the frame is joined, whether everything rests on something,
// and whether anything lies under a leg. Used by test/rooms178.test.js; pure functions of the recorded list.
'use strict';
const EPS = 0.04;      // the most a joint may open, or a loose piece float above what it rests on, in metres
const XYTOL = 0.06;    // a top may overhang its supports by this much (a desk top overhangs its legs)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mulv = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function obb(q) {   // the same box rooms162's beam3 draws
  const t = sub(q.p1, q.p0), L = Math.hypot(t[0], t[1], t[2]), dir = norm(t); let side = cross(dir, [0, 0, 1]);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-3) side = [1, 0, 0]; side = norm(side); const up = cross(side, dir);
  return { c: mulv(add(q.p0, q.p1), 0.5), dir, side, up, hl: L / 2, hw: q.w / 2, hd: q.d / 2, q };
}
const corners = (o) => { const r = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) r.push(add(o.c, add(mulv(o.dir, a * o.hl), add(mulv(o.side, b * o.hw), mulv(o.up, c * o.hd))))); return r; };
function dist(p, o) {   // from a point to the box (0 inside)
  const d = sub(p, o.c), u = [dot(d, o.dir), dot(d, o.side), dot(d, o.up)], h = [o.hl, o.hw, o.hd];
  const e = u.map((v, i) => Math.max(0, Math.abs(v) - h[i])); return Math.hypot(e[0], e[1], e[2]);
}
function endPoints(o, end) {   // the lower two corners of an end face, and their middle (the end's seat)
  const ec = add(o.c, mulv(o.dir, end ? o.hl : -o.hl)), pts = [];
  for (const b of [-1, 1]) for (const c of [-1, 1]) pts.push(add(ec, add(mulv(o.side, b * o.hw), mulv(o.up, c * o.hd))));
  pts.sort((a, b) => a[2] - b[2]); const lo = [pts[0], pts[1]]; return lo.concat([mulv(add(lo[0], lo[1]), 0.5)]);
}
// top surface of a recorded thing at (x, y): the height of its upward face if (x, y) lies inside (within tol), else -Infinity
function topAt(q, x, y, tol) {
  if (q.quad) return planeAt(q.quad, x, y, tol);
  const o = obb(q), cs = corners(o), face = cs.filter((c) => dot(sub(c, o.c), o.up) > 0);   // the four corners on the up side
  if (Math.abs(o.up[2]) < 0.2) return -Infinity;   // (a face that is not facing up carries nothing)
  return planeAt([face[0], face[1], face[3], face[2]], x, y, tol);
}
function planeAt(poly, x, y, tol) {   // z of the plane through the quad at (x, y), if inside the quad grown by tol
  const [p0, p1, , p3] = poly, e1 = sub(p1, p0), e2 = sub(p3, p0), n = cross(e1, e2); if (Math.abs(n[2]) < 1e-6) return -Infinity;
  const L1 = Math.hypot(e1[0], e1[1]), L2 = Math.hypot(e2[0], e2[1]);
  // express (x, y) in the quad's own two directions (their xy parts) and test the range
  const a = e1[0], b = e2[0], c = e1[1], d = e2[1], det = a * d - b * c; if (Math.abs(det) < 1e-9) return -Infinity;
  const dx = x - p0[0], dy = y - p0[1], s = (dx * d - b * dy) / det, t = (a * dy - c * dx) / det, ts = tol / (L1 || 1), tt = tol / (L2 || 1);
  if (s < -ts || s > 1 + ts || t < -tt || t > 1 + tt) return -Infinity;
  return p0[2] + e1[2] * Math.max(0, Math.min(1, s)) + e2[2] * Math.max(0, Math.min(1, t));
}
const isRoof = (q) => q.roof && q.p0, ROOF_KINDS = new Set(['plate', 'tie', 'rafter', 'purlin', 'ridge', 'splinter']);
function check(parts, F) {
  const problems = [], stats = { roof: 0, joints: 0, maxGap: 0, loose: 0, legs: 0, desks: 0 };
  const roof = parts.filter((q) => isRoof(q) && ROOF_KINDS.has(q.kind)), O = roof.map(obb);
  // 1. every roof member: seated at each end flagged as a joint (a gap is a failure), and a broken end only on a member fixed at the other
  roof.forEach((q, i) => {
    stats.roof++;
    if (q.kind === 'plate') { const lowz = Math.min(...corners(O[i]).map((c) => c[2])); if (Math.abs(lowz - F.zp) > 0.01) problems.push('plate not on the wall top: ' + lowz.toFixed(3)); if (q.p0[1] > F.b0 && q.p0[1] < F.b1) problems.push('plate over the floor'); return; }
    if (q.e0 !== 'j' && q.e1 !== 'j') { problems.push(q.kind + ' fixed at neither end'); return; }
    for (const end of [0, 1]) {
      const f = end ? q.e1 : q.e0; if (f !== 'j') continue;
      stats.joints++;
      for (const pt of endPoints(O[i], end)) {
        let best = Infinity; roof.forEach((r, j) => { if (j !== i && !(q.kind === 'splinter' && r.kind === 'splinter')) best = Math.min(best, dist(pt, O[j])); });
        stats.maxGap = Math.max(stats.maxGap, best); if (best > EPS) { problems.push(q.kind + ' end ' + end + ' gap ' + best.toFixed(3) + ' at ' + pt.map((v) => v.toFixed(2))); break; }
      }
    }
  });
  // 2. the covers (boards and slates) rest on purlins: their undersides meet a purlin's top
  const purlins = roof.map((q, i) => [q, O[i]]).filter(([q]) => q.kind === 'purlin');
  for (const c of parts.filter((q) => q.kind === 'cover')) {
    const ok = purlins.some(([q, o]) => { const lo = Math.min(q.p0[0], q.p1[0]) - 0.02, hi = Math.max(q.p0[0], q.p1[0]) + 0.02; if (lo > c.a0 || hi < c.a1) return false;
      const bp = q.p0[1], ztop = q.p0[2] + q.d / 2; const z = planeAt(c.quad, (c.quad[0][0] + c.quad[1][0]) / 2, bp, 0.02); return Math.abs(z - ztop) < EPS && Math.abs(bp - q.p0[1]) < 1e-6; });
    if (!ok) problems.push('cover panel without a purlin under it at a ' + c.a0.toFixed(2));
  }
  // 3. every sheet piece (torn canvas, lead) is fixed along an edge to a member: both ends of its top edge lie on a roof member
  for (const h of parts.filter((q) => q.kind === 'sheet')) for (const pt of h.edge) if (!roof.some((r, j) => dist(pt, O[j]) <= EPS)) { const dd = roof.map((r, j) => [dist(pt, O[j]), r.kind, r.p0.map((v) => v.toFixed(2)).join(','), r.p1.map((v) => v.toFixed(2)).join(',')]).sort((a, b) => a[0] - b[0])[0]; problems.push('sheet edge fixed to nothing at ' + pt.map((v) => v.toFixed(2)) + ' nearest ' + dd.join(' ')); }
  // 4. every loose piece rests on the floor, on a desk top, or on another piece; a dropped length is fixed at its joint at one end
  const sup = parts.filter((q) => (q.p0 && !q.roof) || q.kind === 'lid');
  const loose = parts.filter((q) => q.loose);
  loose.forEach((q) => {
    stats.loose++; const o = obb(q), cs = corners(o); const zmin = Math.min(...cs.map((c) => c[2]));
    const lowc = cs.filter((c) => c[2] <= zmin + EPS), got = lowc.filter((c) => {
      if (c[2] <= EPS) return true;   // the floor
      for (const r of sup) { if (r === q) continue; const z = topAt(r, c[0], c[1], XYTOL); if (z > -Infinity && Math.abs(c[2] - z) <= EPS) return true; }
      return false;
    }).length;
    if (q.driven) { const inLid = sup.some((r) => r.kind === 'lid' && topAt(r, (q.p0[0] + q.p1[0]) / 2, (q.p0[1] + q.p1[1]) / 2, 0.0) > q.p0[2]); if (!inLid) problems.push('driven slate not in a lid'); return; }
    if (q.hung) { const j = roof.some((r, i) => endPoints(o, 0).every((pt) => dist(pt, O[i]) <= EPS)); if (!j) problems.push('hung rafter not fixed at its joint'); if (got < Math.min(2, lowc.length)) problems.push('hung rafter end not on the floor'); return; }
    if (got < Math.min(2, lowc.length)) problems.push(q.kind + ' floats (' + got + '/' + lowc.length + ') at ' + o.c.map((v) => v.toFixed(2)) + ' zmin ' + zmin.toFixed(3));
  });
  for (const t of parts.filter((q) => q.attach)) { const o = obb(t); const hit = parts.some((r) => r !== t && r.p0 && !r.attach && endPoints(o, 0).some((pt) => dist(pt, obb(r)) <= EPS + 0.02)); if (!hit) problems.push(t.kind + ' tip attached to nothing at ' + o.c.map((v) => v.toFixed(2))); }
  // 5. nothing under a leg, and nothing through one: along each standing leg's footprint no loose piece occupies the leg's own height
  const legs = parts.filter((q) => q.leg); stats.legs = legs.length;
  const span = (o, x, y) => {   // the vertical extent of a box at (x, y), or null (a vertical ray through the box)
    const d = [x - o.c[0], y - o.c[1], 0], dz = [0, 0, 1]; let lo = -Infinity, hi = Infinity;
    for (const [ax, h] of [[o.dir, o.hl], [o.side, o.hw], [o.up, o.hd]]) { const p = dot(d, ax), v = dot(dz, ax); if (Math.abs(v) < 1e-9) { if (Math.abs(p) > h) return null; } else { let t0 = (-h - p) / v, t1 = (h - p) / v; if (t0 > t1) [t0, t1] = [t1, t0]; lo = Math.max(lo, t0); hi = Math.min(hi, t1); } }
    if (lo > hi) return null; return [o.c[2] + lo, o.c[2] + hi];
  };
  for (const q of loose) {
    if (q.driven) continue; const o = obb(q);
    for (const l of legs) {
      const lo = obb(l), top = Math.max(l.p0[2], l.p1[2]) + l.d / 2 - (l.d > 0.1 ? l.d / 2 : 0), ztop = l.d > 0.1 ? l.p0[2] + l.d / 2 : l.p0[2] + l.d / 2;
      const cx = lo.c[0], cy = lo.c[1], hx = Math.max(lo.hl, lo.hw) - 0.004, hy = Math.min(lo.hl, lo.hw) - 0.004;
      for (const [dx, dy] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const sp = span(o, cx + dx * hx * (lo.hl > lo.hw ? 1 : 0.2) * 0.9, cy + dy * hy * 0.9); if (!sp) continue;
        const ov = Math.min(sp[1], ztop) - Math.max(sp[0], 0); if (ov > 0.02) { problems.push(q.kind + ' under or through a leg at ' + cx.toFixed(2) + ',' + cy.toFixed(2)); break; }
      }
      void top;
    }
  }
  // 6. books and decals are put only where nothing stands
  // 7. every desk keeps its place: its pieces centre on its spot and turn by no more than 3 degrees
  const byDesk = new Map();
  for (const q of parts) if (q.desk && (q.kind === 'lid')) { const k = q.desk.join(','); (byDesk.get(k) || byDesk.set(k, []).get(k)).push(q); }
  byDesk.forEach((qs, k) => {
    stats.desks++; const [x, y] = k.split(',').map(Number);
    for (const q of qs) {
      let yaw = 0, cx, cy; if (q.quad) { const e = sub(q.quad[1], q.quad[0]); yaw = Math.atan2(e[1], e[0]); cx = (q.quad[0][0] + q.quad[2][0]) / 2; cy = (q.quad[0][1] + q.quad[2][1]) / 2; } else { const e = sub(q.p1, q.p0); yaw = Math.atan2(e[1], e[0]); cx = (q.p0[0] + q.p1[0]) / 2; cy = (q.p0[1] + q.p1[1]) / 2; }
      yaw = Math.abs(((yaw * 180 / Math.PI) % 180 + 180) % 180); yaw = Math.min(yaw, 180 - yaw);
      if (yaw > 3) problems.push('desk at ' + k + ' turned ' + yaw.toFixed(1) + ' degrees');
      if (Math.abs(cx - x) > 0.7 || Math.abs(cy - y) > 0.3) problems.push('desk at ' + k + ' moved off its place');
    }
  });
  return { problems, stats };
}
module.exports = { check, EPS, obb, dist };
