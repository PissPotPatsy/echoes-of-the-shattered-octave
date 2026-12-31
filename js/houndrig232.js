// ============================================================
//  houndrig232 — Phase 232 (30 Dec 2026): the hound's one painting, hung on bones and turned about.
//
//  The owner, 30 Dec: "make sure the hound has a much more aggressive look especially its head and face". The painting is one picture,
//  side on. js/hound232-mesh.js (made by tools/art/hound232/cut.py) lays it over small triangles, bulged as deep as the animal is, with
//  the teeth, the claws and the roof of the mouth built; here they are posed and drawn: the four feet are put where a move says and the
//  legs find their own bend, and a picture comes out in the shape js/moves203.js keeps ({ w, h, data, emit, hs, cx }).
//  No page is needed: tools/art/hound232/look.js draws its sheets in node.
//
//  HOUNDRIG232.make(mesh, atlas RGBA bytes) -> rig;  rig.draw(pose, yaw, K, o) -> picture.   yaw 0: it faces you; PI / 2: its left side.
//  A pose, all in painting pixels and radians, everything may be left out:
//    x z       the hips moved, forward and up      pitch  the back tipped (nose up)     roll  over on its side       turn  the whole of it turned
//    chest neck head jaw   each bent against the one before (up; the jaw: open more), yawN yawH rollH  the neck and head turned to its left; the head on one side
//    tail tail2 tailY ear  the tail up and to its left, the ears up
//    fL fR hL hR   a foot: [forward of where it is painted, up, tipped (toes down), out]
//    glow      the light in its scars, 0 to 2      eyes  the light in its eyes, 0 to 2    heart  the light run together in its breast, 0 to 1
//    burst     0 to 1: coming apart. The eyes and the open jaw last (Book One, l.1570: "The mouths along its back went on singing for a moment after the rest of it was gone")
// ============================================================
'use strict';

const HOUNDRIG232 = (() => {
  const D = 2000, EYE = 480;                                        // the picture's own eye: how far off it is painted from, and how high, in painting pixels (780 is the height of the hound)
  const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = Math.hypot;
  const mul = (a, b) => { const o = new Float64Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; };
  const at = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
  // turned about a joint: p nose up, y to its left, r over to its right; and the joint moved to (tx, ty, tz)
  function bone(j, p, y, r, to) {
    const cp = cos(p || 0), sp = sin(p || 0), cy = cos(y || 0), sy = sin(y || 0), cr = cos(r || 0), sr = sin(r || 0);
    // Rz(y) * Ry(-p) * Rx(r)
    const a = [cy * cp, -sy * cr - cy * sp * sr, sy * sr - cy * sp * cr, sy * cp, cy * cr - sy * sp * sr, -cy * sr - sy * sp * cr, sp, cp * sr, cp * cr], t = to || j;
    return Float64Array.of(a[0], a[1], a[2], t[0] - a[0] * j[0] - a[1] * j[1] - a[2] * j[2], a[3], a[4], a[5], t[1] - a[3] * j[0] - a[4] * j[1] - a[5] * j[2], a[6], a[7], a[8], t[2] - a[6] * j[0] - a[7] * j[1] - a[8] * j[2]);
  }
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function make(M, px) {
    const n = M.n, XYZ = Float32Array.from(M.xyz), UV = Float32Array.from(M.uv, (v) => v / 4), W2 = Float32Array.from(M.w8, (v) => v / 255), BT = Float32Array.from(M.t8, (v) => v / 255), B = Uint8Array.from(M.b), PART = Uint8Array.from(M.part), TRI = Uint16Array.from(M.tri), nt = TRI.length / 3, AW = M.w, AH = M.h;
    const J = {}, ID = {}; M.bones.forEach((b, i) => { J[b[0]] = [b[2], b[3], b[4]]; ID[b[0]] = i; });
    // the atlas, and what of it gives light: the scars and the eyes, told by their colour (no warm thing, no tooth, is that pale and that cold)
    const TEX = new Uint8Array(px.buffer ? px.buffer.slice(px.byteOffset, px.byteOffset + px.byteLength) : px), GL = new Uint8Array(AW * AH);
    for (let i = 0; i < GL.length; i++) { const r = TEX[i * 4], g = TEX[i * 4 + 1], b = TEX[i * 4 + 2]; if (TEX[i * 4 + 3] < 40) continue; const cold = b - Math.max(0, r - 14); GL[i] = clamp((Math.min(b, r + 40) - 148) * 3.2, 0, 255) * (cold > 0 ? 1 : 0) * (b - g > 9 || g > 236 ? 1 : 0.0); }
    const [EX0, EY0, EX1, EY1] = M.eye; for (let y = EY0; y <= EY1; y++) for (let x = EX0; x <= EX1; x++) { const i = y * AW + x, l = Math.min(TEX[i * 4], TEX[i * 4 + 1], TEX[i * 4 + 2]); GL[i] = clamp((l - 150) * 4, 0, 255); }
    // at rest, which way each point looks
    const NR = new Float32Array(n * 3);
    for (let t = 0; t < nt; t++) { const a = TRI[t * 3] * 3, b = TRI[t * 3 + 1] * 3, c = TRI[t * 3 + 2] * 3, ux = XYZ[b] - XYZ[a], uy = XYZ[b + 1] - XYZ[a + 1], uz = XYZ[b + 2] - XYZ[a + 2], vx = XYZ[c] - XYZ[a], vy = XYZ[c + 1] - XYZ[a + 1], vz = XYZ[c + 2] - XYZ[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { NR[q] += nx; NR[q + 1] += ny; NR[q + 2] += nz; } }
    for (let i = 0; i < n; i++) { const l = hyp(NR[i * 3], NR[i * 3 + 1], NR[i * 3 + 2]) || 1; NR[i * 3] /= l; NR[i * 3 + 1] /= l; NR[i * 3 + 2] /= l; if (PART[i] === 0 && NR[i * 3 + 1] * XYZ[i * 3 + 1] < 0 && Math.abs(XYZ[i * 3 + 1]) > 30 && !/arm|hand|thigh|shank|meta|foot/.test(M.bones[B[i * 2]][0])) { NR[i * 3] *= -1; NR[i * 3 + 1] *= -1; NR[i * 3 + 2] *= -1; } }
    const HEARTX = 120, HEARTZ = 400, heart = new Float32Array(n); for (let i = 0; i < n; i++) if (PART[i] === 0) { const x = XYZ[i * 3] - HEARTX, z = XYZ[i * 3 + 2] - HEARTZ; heart[i] = Math.exp(-(x * x + z * z) / (2 * 105 * 105)); }
    const headish = new Uint8Array(n); for (let i = 0; i < n; i++) if (/head|jaw|ear/.test(M.bones[B[i * 2 + 1]][0])) headish[i] = 1;

    // ---------------------------------------------------------------- the bones of a pose
    const L1 = hyp(J.farmL[0] - J.uarmL[0], J.farmL[2] - J.uarmL[2]), L2 = hyp(J.handL[0] - J.farmL[0], J.handL[2] - J.farmL[2]), H1 = hyp(J.shankL[0] - J.thighL[0], J.shankL[2] - J.thighL[2]), H2 = hyp(J.metaL[0] - J.shankL[0], J.metaL[2] - J.shankL[2]);
    const ang = (a, b) => Math.atan2(b[2] - a[2], b[0] - a[0]), RA = { u: ang(J.uarmL, J.farmL), f: ang(J.farmL, J.handL), t: ang(J.thighL, J.shankL), s: ang(J.shankL, J.metaL) };
    const PAWF = [775 - 560, 0], PAWH = [268 - 560, 770 - 716];        // where a foot stands in the painting: [forward, up]
    // two lengths from S to T: the bend's own angle, to one side (k)
    const bend = (S, T, a, b, k) => { let dx = T[0] - S[0], dz = T[2] - S[2], d = hyp(dx, dz) || 1, lim = (a + b) * 0.995; const g = Math.atan2(dz, dx); if (d > lim) d = lim; if (d < Math.abs(a - b) + 4) d = Math.abs(a - b) + 4; const u = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const th = g + k * u, E = [S[0] + a * cos(th), S[1], S[2] + a * sin(th)], ph = Math.atan2(S[2] + d * sin(g) - E[2], S[0] + d * cos(g) - E[0]), Z = [E[0] + b * cos(ph), S[1], E[2] + b * sin(ph)]; return { th, ph, E, Z }; };
    function pose(p) {
      const m = new Array(M.bones.length), set = (k, v) => (m[ID[k]] = v), z = p.z || 0;
      const root = set('hip', bone(J.hip, p.pitch, 0, p.roll, [J.hip[0] + (p.x || 0), 0, J.hip[2] + z])), chest = set('chest', mul(root, bone(J.chest, p.chest, p.yawC, 0))), neck = set('neck', mul(chest, bone(J.neck, p.neck, p.yawN, 0))), head = set('head', mul(neck, bone(J.head, p.head, p.yawH, p.rollH)));
      set('jaw', mul(head, bone(J.jaw, -(p.jaw || 0), 0, 0))); set('earL', mul(head, bone(J.earL, -(p.ear || 0), (p.ear || 0) * 0.4, 0))); set('earR', mul(head, bone(J.earR, -(p.ear || 0), -(p.ear || 0) * 0.4, 0)));
      const tl = set('tail1', mul(root, bone(J.tail1, -(p.tail || 0), -(p.tailY || 0), 0))); set('tail2', mul(tl, bone(J.tail2, -(p.tail2 || 0), -(p.tailY || 0) * 1.3, 0)));
      for (const q of ['L', 'R']) {
        const s = q === 'L' ? 1 : -1, f = p['f' + q] || [0, 0, 0, 0], h = p['h' + q] || [0, 0, 0, 0], tp = -(f[2] || 0), th = -(h[2] || 0);
        // the fore leg: shoulder, elbow behind, wrist; the paw tipped by itself
        { const S = at(chest, ...J['uarm' + q]), P = [PAWF[0] + (f[0] || 0), f[1] || 0], wx = J.handL[0] - PAWF[0], wz = J.handL[2], out = (f[3] || 0) * s, Wp = [P[0] + wx * cos(tp) - wz * sin(tp), 0, P[1] + wx * sin(tp) + wz * cos(tp)], b = bend(S, Wp, L1, L2, -1), lat = Math.atan2(out + (J['uarm' + q][1] - S[1]) * 0.6, L1 + L2), y2 = S[1] + (out || 0) * 0.42;
          set('uarm' + q, bone(J['uarm' + q], b.th - RA.u, 0, 0, S)); b.E[1] = y2; set('farm' + q, bone(J['farm' + q], b.ph - RA.f, 0, 0, b.E)); b.Z[1] = S[1] + out; set('hand' + q, bone(J['hand' + q], tp, 0, 0, b.Z)); void lat; }
        // the hind leg: hip, stifle before, hock behind, and the long foot
        { const S = at(root, ...J['thigh' + q]), P = [PAWH[0] + (h[0] || 0), h[1] || 0], ax = J.footL[0] - PAWH[0], az = J.footL[2] - PAWH[1], An = [P[0] + ax * cos(th) - az * sin(th), P[1] + ax * sin(th) + az * cos(th)], mu = h[4] != null ? h[4] : clamp((P[0] - (S[0] + 20)) * 0.0011 - 0.10 + th * 0.55, -1.2, 0.9), mx = J.metaL[0] - J.footL[0], mz = J.metaL[2] - J.footL[2], Hk = [An[0] + mx * cos(mu) - mz * sin(mu), 0, An[1] + mx * sin(mu) + mz * cos(mu)], b = bend(S, Hk, H1, H2, 1), out = (h[3] || 0) * s;
          set('thigh' + q, bone(J['thigh' + q], b.th - RA.t, 0, 0, S)); b.E[1] = S[1] + out * 0.4; set('shank' + q, bone(J['shank' + q], b.ph - RA.s, 0, 0, b.E)); b.Z[1] = S[1] + out * 0.8; const hx = b.Z[0] - Hk[0], hz = b.Z[2] - Hk[2]; set('meta' + q, bone(J['meta' + q], mu, 0, 0, b.Z)); set('foot' + q, bone(J['foot' + q], th, 0, 0, [An[0] + hx, S[1] + out, An[1] + hz])); }
      }
      return m;
    }

    // ---------------------------------------------------------------- the drawing of it
    let zb = null, cb = null, eb = null, cap = 0; const P = new Float32Array(n * 3), SH = new Float32Array(n);
    function draw(p, yaw, K, o) {
      o = o || {}; const m = pose(p), a = yaw + (p.turn || 0), ca = cos(a), sa = sin(a), glow = p.glow == null ? 0.8 : p.glow, eyes = p.eyes == null ? 1 : p.eyes, hrt = p.heart || 0, burst = p.burst || 0;
      const R = o.box || 760, GX = Math.ceil(R * K), W = GX * 2, up = o.up || 1050, dn = o.dn == null ? 175 : o.dn, H = Math.ceil((up + dn) * K), GY = Math.ceil(up * K);
      if (cap < W * H) { cap = W * H; zb = new Float32Array(cap); cb = new Uint32Array(cap); eb = new Uint8Array(cap); } zb.fill(-1e9, 0, W * H); cb.fill(0, 0, W * H); eb.fill(0, 0, W * H);
      const cxm = o.mid == null ? 60 : o.mid;                         // (it turns about its middle)
      let near = -1e9;
      for (let i = 0; i < n; i++) {
        const x = XYZ[i * 3], y = XYZ[i * 3 + 1], z = XYZ[i * 3 + 2], A = m[B[i * 2]], C = m[B[i * 2 + 1]], t = BT[i], nx = NR[i * 3], ny = NR[i * 3 + 1], nz = NR[i * 3 + 2]; let X, Y, Z, NX, NY, NZ;
        if (t < 0.004 || A === C) { X = A[0] * x + A[1] * y + A[2] * z + A[3]; Y = A[4] * x + A[5] * y + A[6] * z + A[7]; Z = A[8] * x + A[9] * y + A[10] * z + A[11]; NX = A[0] * nx + A[1] * ny + A[2] * nz; NY = A[4] * nx + A[5] * ny + A[6] * nz; NZ = A[8] * nx + A[9] * ny + A[10] * nz; }
        else { const u = 1 - t, g = (k) => A[k] * u + C[k] * t; const g0 = g(0), g1 = g(1), g2 = g(2), g4 = g(4), g5 = g(5), g6 = g(6), g8 = g(8), g9 = g(9), g10 = g(10); X = g0 * x + g1 * y + g2 * z + g(3); Y = g4 * x + g5 * y + g6 * z + g(7); Z = g8 * x + g9 * y + g10 * z + g(11); NX = g0 * nx + g1 * ny + g2 * nz; NY = g4 * nx + g5 * ny + g6 * nz; NZ = g8 * nx + g9 * ny + g10 * nz; }
        X -= cxm; const dep = ca * X + sa * Y, lat = ca * Y - sa * X, k = D / (D - dep), nd = ca * NX + sa * NY, nl = ca * NY - sa * NX;
        P[i * 3] = GX + lat * k * K; P[i * 3 + 1] = GY - (EYE + (Z - EYE) * k) * K; P[i * 3 + 2] = dep; if (dep > near) near = dep;
        // lit from above and a little to the left, as the painting is; what turns from you goes down into the dark
        const part = PART[i]; SH[i] = part === 1 ? 0.62 + 0.42 * Math.max(0, nd) + 0.12 * nz : part === 2 ? 1 : clamp(0.6 + 0.36 * Math.max(0, nd) + 0.2 * NZ - 0.1 * nl, 0.26, 1.12);
      }
      const recede = (0.4 + 0.34 * ca * ca) / 1100, sideOn = Math.abs(ca) < 0.45, headOn = Math.abs(ca) > 0.92, hr = 214 * hrt, hb = 255 * hrt;
      for (let t = 0; t < nt; t++) {
        const i0 = TRI[t * 3], i1 = TRI[t * 3 + 1], i2 = TRI[t * 3 + 2], part = PART[i0]; if (part > 4 && (sideOn || !headOn && (part === 6 || PART[i1] === 6 || PART[i2] === 6))) continue; let x0 = P[i0 * 3], y0 = P[i0 * 3 + 1], x1 = P[i1 * 3], y1 = P[i1 * 3 + 1], x2 = P[i2 * 3], y2 = P[i2 * 3 + 1], lift = 0;
        if (burst > 0) {                                               // it comes apart from the breast outward; the eyes and the jaw go last
          const last = part === 1 || part === 2 || headish[i0] ? 1 : 0, h = hash(t >> 1), d = hyp(XYZ[i0 * 3] - HEARTX, XYZ[i0 * 3 + 2] - HEARTZ) / 700, b0 = last ? 0.5 + d * 0.16 : d * 0.34, u = clamp((burst - b0 - h * 0.14) / 0.36, 0, 1); if (u >= 1) continue;
          if (u > 0) { const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, s = (1 - u * 0.85), ox = (mx - GX) * u * 0.28 + (h - 0.5) * 210 * K * u, oy = (u * u * 760 - u * (260 + 340 * hash(t + 7))) * K; const f = Math.floor(my + oy), g = GY - 4; const yy = f > g ? g - my : oy; x0 = mx + (x0 - mx) * s + ox; x1 = mx + (x1 - mx) * s + ox; x2 = mx + (x2 - mx) * s + ox; y0 = my + (y0 - my) * s + yy; y1 = my + (y1 - my) * s + yy; y2 = my + (y2 - my) * s + yy; lift = u; }
        }
        const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (den > -1e-6 && den < 1e-6) continue; const bx0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5)), bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5)), by0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)), by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - 0.5)); if (bx1 < bx0 || by1 < by0) continue;
        const inv = 1 / den, dA = (y2 - y0) * inv, dAy = -(x2 - x0) * inv, dB = -(y1 - y0) * inv, dBy = (x1 - x0) * inv, z0 = P[i0 * 3 + 2], z1 = P[i1 * 3 + 2], z2 = P[i2 * 3 + 2], s0 = SH[i0], s1 = SH[i1], s2 = SH[i2], w0 = W2[i0], w1 = W2[i1], w2 = W2[i2], any = w0 + w1 + w2 > 0, u0 = i0 * 4, u1 = i1 * 4, u2 = i2 * 4, h0 = hrt > 0 ? heart[i0] : 0, h1 = hrt > 0 ? heart[i1] : 0, h2 = hrt > 0 ? heart[i2] : 0;
        for (let y = by0; y <= by1; y++) {
          let A = (bx0 + 0.5 - x0) * dA + (y + 0.5 - y0) * dAy, Bc = (bx0 + 0.5 - x0) * dB + (y + 0.5 - y0) * dBy, q = y * W + bx0;
          for (let x = bx0; x <= bx1; x++, q++, A += dA, Bc += dB) {
            if (A < -1e-4 || Bc < -1e-4 || A + Bc > 1.0001) continue; const C = 1 - A - Bc, z = z0 * C + z1 * A + z2 * Bc; if (z <= zb[q]) continue;
            let tu = UV[u0] * C + UV[u1] * A + UV[u2] * Bc, tv = UV[u0 + 1] * C + UV[u1 + 1] * A + UV[u2 + 1] * Bc, w = any ? w0 * C + w1 * A + w2 * Bc : 0; const ti = (tv | 0) * AW + (tu | 0); if (TEX[ti * 4 + 3] < 110) continue;
            // (between four points of the paint, so that nothing crawls as it turns)
            const fx = tu - 0.5, fy = tv - 0.5, ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, a0 = (iy * AW + ix) * 4, a1 = a0 + 4, a2 = a0 + AW * 4, a3 = a2 + 4, k0 = (1 - ax) * (1 - ay), k1 = ax * (1 - ay), k2 = (1 - ax) * ay, k3 = ax * ay;
            let r = TEX[a0] * k0 + TEX[a1] * k1 + TEX[a2] * k2 + TEX[a3] * k3, g = TEX[a0 + 1] * k0 + TEX[a1 + 1] * k1 + TEX[a2 + 1] * k2 + TEX[a3 + 1] * k3, b = TEX[a0 + 2] * k0 + TEX[a1 + 2] * k1 + TEX[a2 + 2] * k2 + TEX[a3 + 2] * k3, e = part === 0 ? (GL[a0 >> 2] * k0 + GL[a1 >> 2] * k1 + GL[a2 >> 2] * k2 + GL[a3 >> 2] * k3) / 255 : 0;
            if (w > 0.02) { const vu = UV[u0 + 2] * C + UV[u1 + 2] * A + UV[u2 + 2] * Bc, vv = UV[u0 + 3] * C + UV[u1 + 3] * A + UV[u2 + 3] * Bc, j = ((vv | 0) * AW + (vu | 0)) * 4; if (w > 1) w = 1; r += (TEX[j] - r) * w; g += (TEX[j + 1] - g) * w; b += (TEX[j + 2] - b) * w; e += (GL[j >> 2] / 255 - e) * w; }
            const s = (s0 * C + s1 * A + s2 * Bc) * (1 - (near - z) * recede), eye = e > 0 && tu >= EX0 && tu <= EX1 && tv >= EY0 && tv <= EY1, L = eye ? eyes : glow, d = s * (1 - e);
            r = r * d + (eye ? 255 : 206) * e * L; g = g * d + (eye ? 255 : 178) * e * L; b = b * d + 255 * e * L;
            if (hrt > 0) { const hh = (h0 * C + h1 * A + h2 * Bc) * (0.42 + e); r += hr * hh * 0.62; g += hr * hh * 0.5; b += hb * hh; }
            if (lift > 0) { const v = 0.5 + 0.5 * (1 - lift); r = r * v + 176 * lift; g = g * v + 160 * lift; b = b * v + 235 * lift; }
            zb[q] = z; cb[q] = (255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0; eb[q] = (e > 0.35 && L > 0.35) || lift > 0.12 ? (eye ? 2 : 1) : 0;
          }
        }
      }
      return out(W, H, GX, GY, K, p, o);
    }
    // trimmed to what there is of it; its feet's ground always the bottom row, so a leap is off the ground
    function out(W, H, GX, GY, K, p, o) {
      let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) { const r = y * W; for (let x = 0; x < W; x++) if (cb[r + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
      if (x1 < 0) return { w: 2, h: 2, data: new Uint32Array(4), emit: null, _mask: null, hs: 0.01, cx: 0.5, dy: 0, paintfolk: true };
      const base = Math.max(GY, Math.min(H - 1, Math.max(o.floor ? GY + Math.round(o.floor * K) : GY, p.air ? 0 : y1))), w = x1 - x0 + 1, h = base - y0 + 1, data = new Uint32Array(w * h), emit = new Uint8Array(w * h); let any = false;
      // the eyes throw a little of their light on what is round them
      const E = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (eb[y * W + x] === 2) E.push(x, y);
      if (E.length > 4) { const seen = {}; const r = Math.max(3, Math.round(34 * K)), str = 90 * (p.eyes == null ? 1 : p.eyes); for (let i = 0; i < E.length; i += 2) { const k = (E[i] >> 2) + '|' + (E[i + 1] >> 2); if (seen[k]) continue; seen[k] = 1; for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) { const X = E[i] + q, Y = E[i + 1] + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o1 = Y * W + X; if (!cb[o1] || eb[o1]) continue; const d = 1 - hyp(j, q) / r; if (d <= 0) continue; const c = cb[o1], v = d * d * str * 0.16; cb[o1] = (255 << 24 | Math.min(255, (c >>> 16 & 255) + v) << 16 | Math.min(255, (c >>> 8 & 255) + v * 0.82) << 8 | Math.min(255, (c & 255) + v * 0.9)) >>> 0; } } }
      for (let y = y0; y <= Math.min(y1, base); y++) for (let x = x0; x <= x1; x++) { const q = y * W + x; if (cb[q]) { const d = (y - y0) * w + x - x0; data[d] = cb[q]; if (eb[q]) { emit[d] = 1; any = true; } } }
      return { w, h, data, emit: any ? emit : null, _mask: any ? emit : null, hs: h / (782 * K), cx: (GX - x0) / w, dy: 0, paintfolk: true };
    }
    return { draw, pose, J, tris: nt, verts: n };
  }
  return { make, D, EYE };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = HOUNDRIG232;
if (typeof window !== 'undefined') window.HOUNDRIG232 = HOUNDRIG232;
