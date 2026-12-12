// ============================================================
//  deepwoods190 — Phase 190: the Kestrel's crash in the classic view (the owner, 12 Dec 2026: "show the crash in 3D in the classic
//  view", yes).
//
//  The 3D view draws the crash as one static mesh (js/crash178m.js): the torn furrow, its banks and heaps, the turned sods and clods,
//  the hull's hollow with its keel trench and the heap at her far end, the ruts and boot-prints, and the Veil-house's slate roof torn
//  open along the same line with the north wall broken in a V. The classic (raycast) view drew only the map's own coarser heights
//  (half the change, one vertex a cell) and flat sprites. This module bakes that same mesh, once, into the engine's fine relief
//  (js/engine.js, map.fine): for every cell the mesh touches, the height of the mesh seen from above on a grid of 8 x 8 steps, and a
//  64 x 64 picture of it (the mesh's own colours with the 3D view's own material grain and side shade, its dithered edge over the
//  cell's floor). The relief walk then draws those cells as surfaces in true perspective, front to back, with the depth every other
//  thing tests against: the furrow, the upturned earth and the roof are solid shapes in the classic view, from the 3D view's mesh.
//
//  The House: its cells (the block of the Veil-house, x 21-34, y 3-12) carry the roof the mesh puts over them, so its walls rise to
//  the eaves and to the gables' line, and over them the slopes, the ridge and the torn hole down to the charred floor, as in 3D.
//  What a height seen from above cannot hold (the undersides of rafters at the hole's edge, a root standing over the bed) is drawn
//  as the top of what is under it. The Kestrel herself, the stakes, sacks, spar, cloth, board and saplings stay the pictures they are
//  in both views.
//
//  When: on the first classic frame in the Deep Woods after the earth is laid (an Engine sky hook, which runs before the relief walk
//  and only when the CPU draws the frame), so the 3D view never pays for it. Taken up with the earth. A pure function of the plan and
//  the map: no random numbers, no clock, nothing saved. Switch: the earth's own (GFX.crash178, "The torn earth"): off, map.fine is
//  gone and the frame is the frame before this phase.
// ============================================================
'use strict';

const DEEPWOODS190 = (function () {
  const R = 8, T = 64, MAPID = 'deepwoods', EDGE = 0.004;
  const HOUSE = { x0: 21, x1: 34, y0: 3, y1: 12 };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('deepwoods190: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const fract = (v) => v - Math.floor(v);
  // the 3D view's own grain (crash178m.js FS: c78h, c78n)
  const h2 = (x, y) => { let px = fract(x * 123.34), py = fract(y * 456.21); const d = px * (px + 45.32) + py * (py + 45.32); px += d; py += d; return fract(px * py); };
  const n2 = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy; };
  // the albedo of a point of the mesh as the 3D view's fragment shader makes it, times its side shade (r3dShade's s.side), 0..255
  function albedo(cr, cg, cb, mat, nx, nz, x, y, z, u, v, out) {
    let k = 1;
    const wx = Math.floor(x * 110) / 110, wy = Math.floor(y * 110) / 110;
    if (mat === 12) k = 0.75 + 0.35 * n2(wx * 9, wy * 9) + 0.14 * h2(wx * 53, wy * 53) + 0.12 * n2(wx * 31, wy * 31);
    else if (mat === 13) k = 0.92 + 0.12 * n2(wx * 6, wy * 6);
    else if (mat === 0) { const qx = Math.floor(u * 48) / 48, qy = Math.floor(v * 48) / 48; k = 0.8 + 0.26 * n2(qx * 3, qy * 46) + 0.1 * n2(qx * 0.8, qy * 7); }
    else if (mat === 1) k = 0.9 + 0.14 * h2(wx * 97, wy * 97);
    else if (mat === 5) k = 0.78 + 0.34 * n2(x * 30 + z * 11, y * 3);
    else if (mat === 6) k = 0.84 + 0.22 * n2(x * 14 + z * 9, y * 14 + z * 9);
    const side = Math.abs(nx) > 0.5 ? 0.82 : (nz < -0.5 ? 0.7 : 1);
    k *= side * 255;
    out[0] = Math.min(255, cr * k); out[1] = Math.min(255, cg * k); out[2] = Math.min(255, cb * k);
  }
  const pk = (r, g, b) => ((255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0;

  // which cells take the fine relief: open ground (1), the House's block (2) and its door (3); any other block keeps its own drawing
  function kindOf(m, cx, cy) {
    if (cx < 0 || cy < 0 || cx >= m.w || cy >= m.h) return 0;
    const c = m.get(cx, cy);
    if (!c) return 1;
    const inHouse = cx >= HOUSE.x0 && cx <= HOUSE.x1 && cy >= HOUSE.y0 && cy <= HOUSE.y1;
    if (c.door) return inHouse ? 3 : 0;
    return inHouse ? 2 : 0;
  }
  function floorTexOf(m, cx, cy) {
    const tx = (typeof Engine !== 'undefined' && Engine.textures) || {};
    if (m.floorCells && m.floorTextures) { const i = m.floorCells[cy * m.w + cx]; if (i && m.floorTextures[i] && tx[m.floorTextures[i]]) return tx[m.floorTextures[i]]; }
    return tx[m.floor] || tx.t_flag;
  }
  function capTexOf(m, cx, cy) { const tx = Engine.textures, c = m.get(cx, cy); return (c.capTex && tx[c.capTex]) || tx[c.tex] || tx.t_stone; }

  // the walked ground of cell (cx, cy) at (fx, fy) inside it, exactly as the engine's relief walk reads it (its gAt)
  function ownGround(m, cx, cy, fx, fy) {
    const i = cy * m.w + cx;
    if (m.smooth && m.smooth[i] && m.verts) {
      fx = fx < 0 ? 0 : fx > 1 ? 1 : fx; fy = fy < 0 ? 0 : fy > 1 ? 1 : fy;
      const W1 = m.w + 1, v = cy * W1 + cx, V = m.verts;
      return (V[v] * (1 - fx) + V[v + 1] * fx) * (1 - fy) + (V[v + W1] * (1 - fx) + V[v + W1 + 1] * fx) * fy;
    }
    return m.lvls ? m.lvls[i] : 0;
  }
  // ---------------------------------------------------------------- the bake
  // mesh: crash178m's Float32Array, 12 floats a vertex (x y z, normal, colour, material, u v), three vertices a triangle
  // lowered: crash178's plan.tops, the House's cells taken down under the tear and in the broken wall ([x, y, top])
  function bake(m, mesh, lowered) {
    const low = new Set((lowered || []).map((q) => q[1] * m.w + q[0]));
    const t0 = 0, W = m.w, H = m.h, NV = mesh.length / 12, NT = (NV / 3) | 0;
    // 1. bin the triangles seen from above (not edge-on) by the cells their footprint touches
    const bins = new Map();
    for (let t = 0; t < NT; t++) {
      const o = t * 36, ax = mesh[o], ay = mesh[o + 1], bx = mesh[o + 12], by = mesh[o + 13], cx = mesh[o + 24], cy = mesh[o + 25];
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-7) continue;
      const x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.floor(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.floor(Math.max(ay, by, cy));
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
        const k = gy * W + gx; let b = bins.get(k); if (!b) { b = []; bins.set(k, b); } b.push(t);
      }
    }
    const mask = new Uint8Array(W * H), lims = new Float32Array(W * H).fill(Infinity), zs = new Array(W * H), texs = new Array(W * H), nrms = new Array(W * H), avg = new Uint32Array(W * H);
    const zt = new Float32Array(T * T), rgb = [0, 0, 0];
    let maxZ = -Infinity, cells = 0, texels = 0;
    const keys = Array.from(bins.keys()).sort((a, b) => a - b);
    for (const k of keys) {
      const gx = k % W, gy = (k / W) | 0, kind = kindOf(m, gx, gy);
      if (!kind) continue;
      const c = m.get(gx, gy);
      const g0 = (x, y) => m.groundAt(x, y);
      const gC = (fx, fy) => ownGround(m, gx, gy, fx, fy);
      // what a cell takes from the mesh: open ground what lies on the ground (the roof, its eaves and gables belong to the House's
      // cells); a cell taken down under the tear what lies on its floor (the roof left over its edge would stand on it as a wall
      // in a height seen from above, where the 3D view looks under it into the hole)
      const lim = kind === 1 ? g0(gx + 0.5, gy + 0.5) + 0.9 : kind === 2 && low.has(k) ? c.top + 0.6 : Infinity;
      const base = kind === 2 ? (typeof c.top === 'number' ? c.top : g0(gx + 0.5, gy + 0.5) + 1) : kind === 3 ? g0(gx + 0.5, gy + 0.5) + 1 : 0;
      // the cell's own surface first: the walked ground, or the block's top
      const z = new Float32Array((R + 1) * (R + 1));
      for (let j = 0; j <= R; j++) for (let i = 0; i <= R; i++) z[j * (R + 1) + i] = kind >= 2 ? base : gC(i / R, j / R);
      const z0 = Float32Array.from(z);
      const src = kind >= 2 ? capTexOf(m, gx, gy) : floorTexOf(m, gx, gy);
      const tex = Uint32Array.from(src), nrm = new Int8Array(T * T * 3);
      for (let i = 0; i < T * T; i++) nrm[i * 3 + 2] = 127;
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) zt[j * T + i] = kind >= 2 ? base - 0.005 : gC((i + 0.5) / T, (j + 0.5) / T) - 0.005;
      let wrote = 0;
      for (const t of bins.get(k)) {
        const o = t * 36;
        const ax = mesh[o], ay = mesh[o + 1], az = mesh[o + 2], bx = mesh[o + 12], by = mesh[o + 13], bz = mesh[o + 14], qx = mesh[o + 24], qy = mesh[o + 25], qz = mesh[o + 26];
        if (Math.min(az, bz, qz) > lim) continue;
        const det = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax), inv = 1 / det;
        const mat = Math.round(mesh[o + 9]);
        // texels
        const lx0 = Math.max(0, Math.floor((Math.min(ax, bx, qx) - gx) * T - 0.5)), lx1 = Math.min(T - 1, Math.ceil((Math.max(ax, bx, qx) - gx) * T - 0.5));
        const ly0 = Math.max(0, Math.floor((Math.min(ay, by, qy) - gy) * T - 0.5)), ly1 = Math.min(T - 1, Math.ceil((Math.max(ay, by, qy) - gy) * T - 0.5));
        for (let j = ly0; j <= ly1; j++) for (let i = lx0; i <= lx1; i++) {
          const px = gx + (i + 0.5) / T, py = gy + (j + 0.5) / T;
          const l1 = ((px - ax) * (qy - ay) - (py - ay) * (qx - ax)) * inv, l2 = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) * inv, l0 = 1 - l1 - l2;
          if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
          const pz = az * l0 + bz * l1 + qz * l2, ti = j * T + i;
          if (pz <= zt[ti]) continue;
          const at = (f) => mesh[o + f] * l0 + mesh[o + 12 + f] * l1 + mesh[o + 24 + f] * l2;   // (only for the winner of a texel)
          // the earth's edge is dithered over the moss, as the 3D view discards it
          if (mat === 12) { const cov = at(10); if (cov < 0.999 && h2(Math.floor(px * 110) / 110 * 3.7, Math.floor(py * 110) / 110 * 3.7) > cov) continue; }
          zt[ti] = pz;
          const nx = at(3), ny = at(4), nz = at(5), nl = Math.hypot(nx, ny, nz) || 1;
          albedo(at(6), at(7), at(8), mat, nx / nl, nz / nl, px, py, pz, at(10), at(11), rgb);
          tex[ti] = pk(rgb[0], rgb[1], rgb[2]); wrote++;
          nrm[ti * 3] = Math.round(nx / nl * 127); nrm[ti * 3 + 1] = Math.round(ny / nl * 127); nrm[ti * 3 + 2] = Math.round(nz / nl * 127);
        }
        // heights, at the grid's vertices
        const vx0 = Math.max(0, Math.ceil((Math.min(ax, bx, qx) - gx) * R - 0.05)), vx1 = Math.min(R, Math.floor((Math.max(ax, bx, qx) - gx) * R + 0.05));
        const vy0 = Math.max(0, Math.ceil((Math.min(ay, by, qy) - gy) * R - 0.05)), vy1 = Math.min(R, Math.floor((Math.max(ay, by, qy) - gy) * R + 0.05));
        for (let j = vy0; j <= vy1; j++) for (let i = vx0; i <= vx1; i++) {
          // a vertex on the cell's edge is read just inside it, so a neighbour's own top ending on the edge does not lift this cell's
          const px = gx + Math.min(1 - EDGE, Math.max(EDGE, i / R)), py = gy + Math.min(1 - EDGE, Math.max(EDGE, j / R));
          const l1 = ((px - ax) * (qy - ay) - (py - ay) * (qx - ax)) * inv, l2 = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) * inv, l0 = 1 - l1 - l2;
          if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
          const pz = az * l0 + bz * l1 + qz * l2, vi = j * (R + 1) + i;
          if (pz > z[vi]) z[vi] = pz;
        }
      }
      let moved = false; for (let i = 0; i < z.length; i++) { if (Math.abs(z[i] - z0[i]) > 1e-4) moved = true; if (z[i] > maxZ) maxZ = z[i]; }
      if (!wrote && !moved) continue;
      lims[k] = lim; mask[k] = kind; zs[k] = z; texs[k] = tex; nrms[k] = nrm; cells++; texels += wrote;
      // its average colour, as the engine's avgOf would find it (the far look's distance-average), worked out once
      { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < tex.length; i++) { const p = tex[i]; if ((p >>> 24) < 128) continue; r += p & 255; g += (p >> 8) & 255; b += (p >> 16) & 255; n++; }
        avg[k] = n ? ((255 << 24) | (((b / n) | 0) << 16) | (((g / n) | 0) << 8) | ((r / n) | 0)) >>> 0 : 0xff808080; }
    }
    // 2. two fine cells of open ground side by side meet at one height along their edge (the higher of the two: the mesh seen from above)
    const R1 = R + 1;
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      const k = gy * W + gx; if (mask[k] !== 1) continue;
      if (gx + 1 < W && mask[k + 1] === 1) { const a = zs[k], b = zs[k + 1]; for (let j = 0; j <= R; j++) { const v = Math.max(a[j * R1 + R], b[j * R1]); a[j * R1 + R] = v; b[j * R1] = v; } }
      if (gy + 1 < H && mask[k + W] === 1) { const a = zs[k], b = zs[k + W]; for (let i = 0; i <= R; i++) { const v = Math.max(a[R * R1 + i], b[i]); a[R * R1 + i] = v; b[i] = v; } }
    }
    // ...and at a corner shared by four
    for (let gy = 0; gy + 1 < H; gy++) for (let gx = 0; gx + 1 < W; gx++) {
      const q = [[gy * W + gx, R * R1 + R], [gy * W + gx + 1, R * R1], [(gy + 1) * W + gx, R], [(gy + 1) * W + gx + 1, 0]].filter(([kk]) => mask[kk] === 1);
      if (q.length < 2) continue;
      let v = -Infinity; for (const [kk, o] of q) v = Math.max(v, zs[kk][o]); for (const [kk, o] of q) zs[kk][o] = v;
    }
    // the House's two gable walls: their faces across x go up to the roof's line in stone, as crash178m builds them
    const gable = new Uint8Array(W * H); for (let y = HOUSE.y0; y <= HOUSE.y1; y++) for (const x of [HOUSE.x0, HOUSE.x1]) gable[y * W + x] = 1;
    // the underside of the roof where it overhangs the long walls (the boards seen from below, crash178m's colour and grain, side shade 0.7)
    const under = new Uint32Array(T * T);
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { albedo(0.25, 0.18, 0.12, 0, 0, -1, 0, 0, 0, (i + 0.5) / T, (j + 0.5) / T, rgb); under[j * T + i] = pk(rgb[0], rgb[1], rgb[2]); }
    return { R, T, mask, lim: lims, z: zs, tex: texs, nrm: nrms, avg, under, gable, light: null, maxZ: Number.isFinite(maxZ) ? maxZ : 0, cells, texels, ms: t0 };
  }

  // ---------------------------------------------------------------- when
  const stats = { bakes: 0, lastCells: 0 };
  function planOf(m) { const st = m && m.id === MAPID && m._p178c; return st && st.laid && st.plan && st.plan.mesh ? st.plan : null; }
  // the map as it should be: the fine relief of the plan that is laid, or none
  function sync(m) {
    if (!m || m.id !== MAPID) return false;
    const P = planOf(m);
    if (!P) { if (m.fine) { m.fine = null; try { Engine.scanRelief(m); } catch (e) { warnOnce('scan', e); } } return false; }
    if (m.fine && m.fine.serial === P.serial) return true;
    try {
      const f = bake(m, P.mesh, P.tops); f.serial = P.serial; m.fine = f; stats.bakes++; stats.lastCells = f.cells;
      Engine.scanRelief(m);
    } catch (e) { warnOnce('bake', e); m.fine = null; }
    return !!m.fine;
  }
  // the light the fine relief's faces take, as the 3D view lights them (js/light21.js frameParams: the sun's arc by the hour, the moon
  // by night, weakened by cloud and dark): a direction and how much of the light is direct (fLB) against the sky's (fLA). The engine
  // divides by flat ground's own share, so flat ground keeps the classic view's light and only slopes turn to it or away.
  const sm = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  function lightOf(tod, wx) {
    const TAU = Math.PI * 2, sunA = (tod - 0.25) * TAU, elev = Math.cos((tod - 0.5) * TAU);
    const sunEl = Math.asin(Math.max(-1, Math.min(1, elev))) * 0.74, moonEl = Math.max(0.12, Math.asin(Math.max(-1, Math.min(1, -elev))) * 0.74);
    const day = sm(-0.06, 0.2, elev), night = 1 - sm(-0.2, 0.05, elev), cloud = Math.min(1, Math.max(0, (wx && wx.cloud) || 0)), dark = Math.min(1, Math.max(0, (wx && wx.dark) || 0));
    const direct = (1 - cloud * 0.78) * (1 - dark * 0.7);
    const az = day > 0.02 ? sunA : sunA + Math.PI, el = day > 0.02 ? Math.max(0.035, sunEl) : moonEl, k = day > 0.02 ? day * 0.98 * direct : night * 0.3 * direct;
    return [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el), 0.55, 0.9 * k];
  }
  // the first classic frame after the earth is laid bakes it (sky hooks run before the relief walk, and never for a 3D frame)
  // hold(true): the hook leaves the map as it is (a measurement sets the fine relief aside and draws without it)
  let held = false;
  const hold = (v) => { held = !!v; };
  function hook(F) {
    const m = F && F.map; if (held || !m || (m.id !== MAPID && !m.fine)) return;
    if (m.id === MAPID) sync(m);
    if (m.fine) m.fine.light = lightOf(F.tod == null ? 0.5 : F.tod, F.wx);
  }
  try { if (typeof Engine !== 'undefined' && Engine.addSkyHook) Engine.addSkyHook((F) => { try { hook(F); } catch (e) { warnOnce('hook', e); } }, -1000); } catch (e) { warnOnce('wire', e); }
  return { R, T, HOUSE, bake, sync, hold, planOf, kindOf, lightOf, ownGround, stats, albedo, h2, n2 };
})();
if (typeof window !== 'undefined') window.DEEPWOODS190 = DEEPWOODS190;
