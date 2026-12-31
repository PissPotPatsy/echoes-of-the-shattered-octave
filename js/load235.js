// ============================================================
//  load235 - Phase 235: a load that hangs, and a rope that runs.
//
//  Book One ch. 19. "A two-fall purchase off the malt-hoist beam"; "Four hundredweight of brass and iron came up off the stone a
//  hand at a time, turning"; "They walked the block along the beam on its iron shoe"; and then: "The press came down and the rope
//  went up. All that slack went with it, up off the floor behind him, loop after loop ... It had him above the knee. He went across
//  the tiles on his back, and then he went up, feet first ... and his leg went into the block as far as the hip, and the block
//  stopped. ... It hung a hand's width above the tiles, turning a little, on the end of him."
//
//  THE SOLVER (first half; no page, no renderer, no dice, no clock of its own). A load on a block, the block on a shoe that walks a
//  beam: height, the pendulum's swing (two ways), the turn of a rope unlaying, and the fall (the part the hands have) as twelve
//  points. Steps of 1/120 s whatever the frame rate, so both players see the same. Made to be used again:
//
//    const L = LOAD235.hang({ id, beam: { x0, y0, x1, y1, z }, x, len, kg, bed, tall, haul: [x, y, z], ends: [a, b], loops: [x, y], sprite, map })
//        beam   the line the shoe walks, z its underside (heights: a person is 1)      x     where along it the load begins, in cells
//        len    how far from the beam to the load's underside at the highest           kg    what it weighs
//        bed    the height of what it rests on (0: the floor)    bedR  how near (cells) it must be to come back to that bed
//        tall   the load's own height     haul  where the hands are     loops  where the slack is flaked down
//        sprite which mesh (LOAD235.MESH: 'press', 'sack') or null: a load drawn by somebody else         map   the map's id
//    by its own weight:  L.haul(n) n men pull · L.hold() · L.ease() it sinks, never drops · L.walk(0..1) · L.letGo({ take: [x, y] })
//    or told by a scene: L.set({ h (feet above its bed), along 0..1, hold: [names], run, take: [x, y] }), every frame; then the swing, the
//                        turn, the sag, the creak and the running line are ours and the rest is the scene's
//    L.state()  { x, y, z (underside), swing: [ax, ay], turn, slack, phase: bed held run caught down cart, u }
//    L.taken()  null, or { u, x, y, z, up }: whoever the loops took, his hip   L.rope() the fall, [x, y, z] from the block to the hands
//    L.snap() / L.wake(a)  for a partner who comes late     L.gone(bool, at)  she is on the cart     L.off()
//    LOAD235.tick(dt)  LOAD235.list()  LOAD235.on(fn(kind, L, k))  kinds: creak, run, jolt, thud
//    LOAD235.press()   the raid's own, on js/kiln235.js's beam
//
//  THE PICTURE (second half): one pass in the 3D view, order 27, with a small mesh kit (LOAD235.Kit) and a material shader
//  (LOAD235.program()) that js/kiln235.js uses too: wood, brick, rope, and brass and iron that catch the lamps LIGHT21 has.
//  Reduce motion: the load neither swings nor turns. [PROPOSED]: the press's shape beyond "frame and fork and ampoule socket".
// ============================================================
(function () {
  "use strict";
  const ZK = 0.61875, DT = 1 / 120, FOOT = 0.175, GRAV = 3.5, N = 12, TAU = Math.PI * 2;   // (GRAV: gravity in cells a second squared: a person is 0.62 of a cell tall)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const A = window.LOAD235 = window.LOAD235 || {};
  const loads = [], ears = [];
  const tell = (k, L, v) => { for (const f of ears) { try { f(k, L, v); } catch (e) { /* the load hangs whoever listens */ } } };

  function hang(o) {
    const old = loads.findIndex((l) => l.id === o.id); if (old >= 0) loads.splice(old, 1);
    const B = o.beam, bl = Math.hypot(B.x1 - B.x0, B.y1 - B.y0) || 1, ux = (B.x1 - B.x0) / bl, uy = (B.y1 - B.y0) / bl;
    const kg = o.kg || 100, bed = o.bed || 0, tall = o.tall == null ? 0.4 : o.tall, top = Math.max(bed + 0.1, B.z - (o.len == null ? tall + 0.35 : o.len)), ends = o.ends || [0, bl], bedR = o.bedR == null ? 0.8 : o.bedR;
    const haul = o.haul || [B.x0 + uy * 2, B.y0 + ux * 2, 0.55], home = o.x || 0;
    // z the underside, al along the beam; q, r the swing along the beam and across it, w the turn, each with its speed
    const S = { phase: 'bed', mode: '', n: 0, z: bed, vz: 0, al: home, va: 0, alT: home, q: 0, vq: 0, r: 0, vr: 0, w: 0, vw: 0, t: 0, st: 0, z0: bed, u: 0, take: null, told: null, still: 0, cart: null, creakT: 0, jolt: 0 };
    let acc = 0, odd = 0;
    const P = new Float64Array(N * 3), O = new Float64Array(N * 3); let laid = false;
    const L = { id: o.id, kg, bed, tall, beam: B, sprite: o.sprite === undefined ? null : o.sprite, map: o.map || null, haulAt: haul, loops: o.loops || [haul[0] + 0.6, haul[1]], opt: o };
    const blockZ = () => B.z - 0.16;
    const px = () => B.x0 + ux * S.al, py = () => B.y0 + uy * S.al;
    const overBed = () => Math.abs(S.al - home) < bedR && bed > 0;
    const floorAt = () => (overBed() ? bed : 0);
    const END = 0.06;   // "a hand's width above the tiles"

    // where the loops' man is, for u from 0 to 1: the line comes tight, drags him over the floor, and lifts him under the block
    const man = { u: 0, x: 0, y: 0, z: 0, up: false };
    function taken() {
      if (!S.take) return null;
      const bx = px(), by = py(), H = (blockZ() - 0.1) * ZK, dx = S.take[0] - bx, dy = S.take[1] - by, D = Math.hypot(dx, dy) || 1e-6, r0 = Math.hypot(D, H), u = clamp((S.u - 0.1) / 0.9, 0, 1), r = r0 * (1 - u), d = Math.sqrt(Math.max(0, r * r - H * H));
      man.u = S.u; man.up = d < 0.02; man.x = bx + dx / D * d; man.y = by + dy / D * d; man.z = Math.max(0.12, (H - Math.min(H, r)) / ZK * (d < 0.02 ? 1 : 0) + 0.12); if (S.u >= 1) man.z = blockZ() - 0.02;
      return man;
    }
    const slackNow = () => { const up = clamp((S.z - bed) / Math.max(0.1, top - bed), 0, 1); return S.phase === 'run' || S.phase === 'caught' || S.phase === 'down' ? Math.max(0, (3 + 6 * clamp((S.z0 - bed) / Math.max(0.1, top - bed), 0, 1)) * (1 - S.u)) : 3 + 6 * up; };

    function step() {
      S.t += DT;
      const told = S.told; let ax = 0, pull = 0;
      if (S.cart) { S.q = S.r = S.vq = S.vr = 0; return; }
      if (S.phase === 'run') {
        if (told) { const zT = Math.max(bed + told.h * FOOT, END), v = (zT - S.z) * 22 * DT; S.z += v; S.still = Math.abs(v) < 1e-5 ? S.still + 1 : 0; const zE = END; S.u = clamp((S.z0 - S.z) / Math.max(0.05, S.z0 - zE), S.u, 1); if (S.u > 0.985 || (S.still > 12 && S.z < S.z0 - 0.1)) { S.u = 1; stop(S.z <= bed + 0.01 && overBed() && told.h >= -0.01 ? 'bed' : 'caught'); } }
        else {
          const end = S.take ? END : floorAt(), drag = S.take ? 0.5 + 0.35 * S.u : 0.3; S.vz -= 5.6 * (1 - drag) * DT; S.z += S.vz * DT; S.u = clamp((S.z0 - S.z) / Math.max(0.05, S.z0 - end), 0, 1);
          if (S.z <= end) { S.z = end; S.u = 1; S.vz = 0; stop(S.take ? 'caught' : overBed() ? 'bed' : 'down'); }
        }
      } else if (S.phase !== 'caught' && S.phase !== 'down') {
        const was = S.z;
        if (told) {
          const zT = Math.max(bed + told.h * FOOT, floorAt()); S.z += (zT - S.z) * 14 * DT; pull = clamp((S.z - was) / DT / 0.2, 0, 1); S.alT = ends[0] + (ends[1] - ends[0]) * clamp(told.along, 0, 1);
          if (Math.abs(zT - S.z) < 1e-4) S.z = zT;
        } else if (S.mode === 'haul') {
          const k = S.n * 55 / (kg / 2), v = 0.2 * Math.pow(clamp((k - 0.45) / 1.2, 0, 1), 1.3); S.st += DT * 0.85; S.z = Math.min(top, S.z + v * (1 - Math.cos(S.st * TAU)) * DT); pull = v > 0 ? 1 : 0;
        } else if (S.mode === 'ease') S.z = Math.max(floorAt(), S.z - 0.09 * DT);
        const f = floorAt(); if (S.z <= f + 1e-6) { S.z = f; if (S.phase !== 'bed') { S.phase = 'bed'; if (!told) S.mode = ''; tell('thud', L, 0.4); } } else S.phase = 'held';
        // the shoe is dragged along the beam: it sticks, and goes
        if (S.phase === 'held') {
          const d = S.alT - S.al, vT = told ? clamp(d * 9, -2, 2) : clamp(d * 3, -0.6, 0.6) * (0.72 + 0.28 * Math.sin(S.t * 5.1)), v0 = S.va; S.va += (vT - S.va) * (told ? 20 : 2.6) * DT; ax = (S.va - v0) / DT; S.al += S.va * DT; if (Math.abs(d) < 1e-4 && Math.abs(S.va) < 1e-3) { S.al = S.alT; S.va = 0; }
        }
      }
      // the pendulum and the turn
      if (S.phase === 'bed' || S.phase === 'down') { S.q = S.r = S.vq = S.vr = S.vw = 0; if (S.phase === 'bed' && Math.abs(S.w) > 1e-5) S.w *= 1 - 0.6 * DT; return; }
      const len = Math.max(0.22, (blockZ() - S.z - tall * 0.5) * ZK), g = GRAV / len, hx = haul[0] - px(), hy = haul[1] - py(), hd = Math.hypot(hx, hy) || 1, beat = Math.sin(S.st * TAU) * pull * (told ? 0 : 1);
      if (told && pull > 0.02) S.st += DT * 0.85;
      const j = pull * Math.sin(S.st * TAU) * 0.16; void beat;
      S.vq += (-g * S.q - 0.5 * S.vq - clamp(ax, -3, 3) / len + j * (hx * ux + hy * uy) / hd) * DT; S.q += S.vq * DT;
      S.vr += (-g * S.r - 0.5 * S.vr + j * (hy * ux - hx * uy) / hd) * DT; S.r += S.vr * DT;
      const lay = (S.z - bed) * 1.5 + 0.5; S.vw += ((lay - S.w) * 0.5 - 0.16 * S.vw + j * 1.2) * DT; S.w += S.vw * DT;
      // it speaks by its weight and by who hauls
      S.creakT -= DT; if (S.creakT <= 0 && (pull > 0.1 || Math.abs(S.va) > 0.05 || Math.abs(S.vq) + Math.abs(S.vr) > 0.12)) { const c = clamp(kg / 260 + pull * 0.3 + Math.abs(S.va), 0.2, 1); S.creakT = pull > 0.1 ? 1.18 : 1.6; tell('creak', L, c); }
    }
    function stop(ph) { S.phase = ph; S.vz = 0; S.jolt = 1; if (ph === 'bed') { S.mode = ''; tell('thud', L, 1); } else if (ph === 'down') tell('thud', L, 1); else { S.vr += 0.55; S.vq -= 0.25; S.vw += 1.1; tell('jolt', L, 1); } }

    // the fall: from the block to the hands (or, while it runs, to whoever is in the loops), twelve points under their own weight
    function ropeStep() {
      const bx = px() + ux * 0 + S.r * -uy * 0.02, by = py(), bz = blockZ() * ZK, run = S.phase === 'run' || S.phase === 'caught' || S.phase === 'down', m = run ? taken() : null;
      let ex = haul[0], ey = haul[1], ez = haul[2] * ZK; if (m) { ex = m.x; ey = m.y; ez = m.z * ZK; } else if (run) { ex = L.loops[0] + (bx - L.loops[0]) * 0.8 * S.u; ey = L.loops[1] + (by - L.loops[1]) * 0.8 * S.u; ez = 0.02; }
      if (!laid) { for (let i = 0; i < N; i++) { const t = i / (N - 1); O[i * 3] = P[i * 3] = bx + (ex - bx) * t; O[i * 3 + 1] = P[i * 3 + 1] = by + (ey - by) * t; O[i * 3 + 2] = P[i * 3 + 2] = bz + (ez - bz) * t; } laid = true; }
      const d = Math.hypot(ex - bx, ey - by, ez - bz), sag = S.phase === 'bed' ? 0.02 : run && !m ? 0.05 : 0.0018, seg = d * (1 + sag) / (N - 1), h2 = DT * DT * 4;
      for (let i = 1; i < N - 1; i++) { const k = i * 3; for (let c = 0; c < 3; c++) { const v = (P[k + c] - O[k + c]) * 0.985; O[k + c] = P[k + c]; P[k + c] += v; } P[k + 2] -= GRAV * h2; }
      P[0] = bx; P[1] = by; P[2] = bz; const e = (N - 1) * 3; P[e] = ex; P[e + 1] = ey; P[e + 2] = ez;
      for (let it = 0; it < 14; it++) for (let i = 0; i < N - 1; i++) {
        const a = i * 3, b = a + 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; if (l < seg) continue; const wa = i === 0 ? 0 : 1, wb = i === N - 2 ? 0 : 1, f = (l - seg) / l / Math.max(1, wa + wb);
        P[a] += dx * f * wa; P[a + 1] += dy * f * wa; P[a + 2] += dz * f * wa; P[b] -= dx * f * wb; P[b + 1] -= dy * f * wb; P[b + 2] -= dz * f * wb;
      }
      for (let i = 1; i < N - 1; i++) if (P[i * 3 + 2] < 0.012) P[i * 3 + 2] = 0.012;
    }
    const free = () => { S.told = null; if (S.phase === 'caught' || S.phase === 'down') { S.phase = 'held'; S.take = null; S.u = 0; } };
    const go = (take) => { if (S.phase === 'run' || S.phase === 'caught' || S.phase === 'bed') return; S.phase = 'run'; S.z0 = S.z; S.vz = 0; S.u = 0; S.still = 0; S.take = take || null; S.mode = ''; tell('run', L, 1); };
    Object.assign(L, {
      haul(n) { free(); S.mode = n > 0 ? 'haul' : 'hold'; S.n = n; }, hold() { free(); S.mode = 'hold'; }, ease() { free(); S.mode = 'ease'; },
      walk(a) { S.alT = ends[0] + (ends[1] - ends[0]) * clamp(a, 0, 1); },
      letGo(q) { S.told = null; go(q && q.take); },
      set(s) {
        if (!s) { S.told = null; return; }
        if (!S.told) S.told = { h: 0, along: 0 };
        S.told.h = +s.h || 0; S.told.along = +s.along || 0; S.n = s.hold ? s.hold.length : 0;
        if (s.run) { if (S.phase === 'bed' && S.told.h > 0.2) S.phase = 'held'; if (S.phase === 'held') go(s.take || L.opt.take); }
        else if (S.phase === 'run' || S.phase === 'caught' || S.phase === 'down') { S.phase = 'held'; S.take = null; S.u = 0; }
      },
      // put where it is said to be at once, with no swing (a stage taken up again after a load)
      put(s) { L.set(Object.assign({}, s, { run: false })); S.z = S.z0 = Math.max(bed + S.told.h * FOOT, 0); S.al = S.alT = ends[0] + (ends[1] - ends[0]) * clamp(S.told.along, 0, 1); S.va = S.q = S.r = S.vq = S.vr = S.vw = 0; S.w = S.z > bed ? (S.z - bed) * 1.5 + 0.5 : 0; S.phase = S.z > floorAt() + 1e-4 || S.z < bed - 1e-4 ? 'held' : 'bed'; laid = false; if (s.run) { S.phase = 'caught'; S.u = 1; S.take = s.take || L.opt.take || null; } },
      gone(on, at) { S.cart = on ? at || S.cart || [px(), py(), 0.42] : null; S.phase = on ? 'cart' : 'bed'; if (!on) { S.z = bed; S.al = S.alT = home; S.w = 0; S.told = null; } },
      state() { const c = S.cart; return { x: c ? c[0] : px(), y: c ? c[1] : py(), z: c ? c[2] : S.z, swing: [S.q * ux - S.r * uy, S.q * uy + S.r * ux], turn: S.w, slack: S.cart ? 0 : slackNow(), phase: S.phase, u: S.u }; },
      taken, rope() { const r = []; for (let i = 0; i < N; i++) r.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2] / ZK]); return r; },
      points: P, inner: S, blockZ, slackNow, px, py,
      snap() { return { S: JSON.parse(JSON.stringify(S)), P: Array.from(P), O: Array.from(O) }; },
      wake(a) { Object.assign(S, JSON.parse(JSON.stringify(a.S))); P.set(a.P); O.set(a.O); laid = true; },
      off() { const i = loads.indexOf(L); if (i >= 0) loads.splice(i, 1); },
      tick(dt) { acc += clamp(dt, 0, 0.1); while (acc >= DT - 1e-9) { acc -= DT; step(); if ((odd ^= 1) === 0) ropeStep(); } },
    });
    ropeStep(); loads.push(L); return L;
  }

  Object.assign(A, { FOOT, ZK, hang, list: () => loads.slice(), on: (f) => { ears.push(f); return f; }, off: (f) => { const i = ears.indexOf(f); if (i >= 0) ears.splice(i, 1); },
    tick(dt) { for (let i = 0; i < loads.length; i++) loads[i].tick(dt); } });

  // ================================================================ the raid's own load
  A.press = () => { const K = window.KILN235, B = K && K.BEAM; if (!B) return null; return loads.find((l) => l.id === 'p235_press') || hang({ id: 'p235_press', map: K.MAP, beam: { x0: B.x, y0: B.y0, x1: B.x, y1: B.y1, z: B.z }, x: B.y0 - K.AT.bed[1], ends: [B.y0 - K.AT.bed[1], B.y0 - 3.6], len: 0.9, kg: 200, bed: K.BED.z, tall: 0.55, haul: [K.AT.ring[0] - 0.12, K.AT.ring[1], 0.52], loops: [13.25, 10.5], take: K.AT.behind, sprite: 'press', wide: 1.25 }); };

  // ================================================================ a mesh kit
  // Points in cells, heights in the game's (a person is 1); radii in cells. Kept in GL space, 12 floats a corner: place, normal, colour, stuff, u, v.
  // stuff: 0 wood 1 cloth 2 plain 3 glowing 4 iron 5 brass 6 stone 7 brick 8 rope 9 sooted boards 10 lilac glass 11 limewash 12 cobbles 13 leather 14 bright iron
  function Kit() { this.a = []; this.m = null; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  Kit.prototype = {
    at(x, y, z, turn) { const c = Math.cos(turn || 0), s = Math.sin(turn || 0); this.m = x == null ? null : [x, y, z * ZK, c, s]; return this; },
    v(p, n, c, m, u, v) { const M = this.m; if (M) this.a.push(M[0] + p[0] * M[3] - p[1] * M[4], M[1] + p[0] * M[4] + p[1] * M[3], M[2] + p[2], n[0] * M[3] - n[1] * M[4], n[0] * M[4] + n[1] * M[3], n[2], c[0], c[1], c[2], m, u, v); else this.a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m, u, v); },
    // GL-space corners, a normal each or one for all
    q(a, b, c, d, n, col, m, uv) { const N0 = Array.isArray(n[0]) ? n : [n, n, n, n], U = uv || [[0, 0], [1, 0], [1, 1], [0, 1]], P = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) this.v(P[i], N0[i], col, m, U[i][0], U[i][1]); return this; },
    face(a, b, c, d, col, m, o) { const g = (p) => [p[0], p[1], p[2] * ZK], A0 = g(a), B0 = g(b), C0 = g(c), D0 = g(d), n = (o && o.n) || unit(cross(sub(B0, A0), sub(D0, A0))), w = Math.hypot(...sub(B0, A0)), h = Math.hypot(...sub(D0, A0)), u0 = (o && o.u) || 0, v0 = (o && o.v) || 0; return this.q(A0, B0, C0, D0, n, col, m, [[u0, v0], [u0 + w, v0], [u0 + w, v0 + h], [u0, v0 + h]]); },
    box(x0, y0, z0, x1, y1, z1, col, m, o) {
      const a = z0 * ZK, b = z1 * ZK, k = o || {}, dx = x1 - x0, dy = y1 - y0, dz = b - a, long = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2, t = k.top || col, u = (x0 * 1.7 + y0 * 2.3) % 7;
      const uv = (l, w, turn) => (turn ? [[u, 0], [u, l], [u + w, l], [u + w, 0]] : [[u, 0], [u + l, 0], [u + l, w], [u, w]]);
      if (k.noTop !== true) this.q([x0, y0, b], [x1, y0, b], [x1, y1, b], [x0, y1, b], [0, 0, 1], t, m, uv(dx, dy, long === 1));
      if (k.noBottom !== true) this.q([x0, y1, a], [x1, y1, a], [x1, y0, a], [x0, y0, a], [0, 0, -1], col, m, uv(dx, dy, long === 1));
      this.q([x0, y0, a], [x1, y0, a], [x1, y0, b], [x0, y0, b], [0, -1, 0], col, m, uv(dx, dz, long === 2)); this.q([x1, y1, a], [x0, y1, a], [x0, y1, b], [x1, y1, b], [0, 1, 0], col, m, uv(dx, dz, long === 2));
      this.q([x0, y1, a], [x0, y0, a], [x0, y0, b], [x0, y1, b], [-1, 0, 0], col, m, uv(dy, dz, long === 2)); this.q([x1, y0, a], [x1, y1, a], [x1, y1, b], [x1, y0, b], [1, 0, 0], col, m, uv(dy, dz, long === 2)); return this;
    },
    // a round bar from p to q
    rod(p, q, r0, r1, col, m, n, caps) {
      const a = [p[0], p[1], p[2] * ZK], b = [q[0], q[1], q[2] * ZK], d = sub(b, a), L = Math.hypot(...d), f = unit(d), s = unit(cross(f, Math.abs(f[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), t = cross(f, s); n = n || 8; if (r1 == null) r1 = r0;
      const ring = (c, r, i) => { const w = i / n * TAU, x = Math.cos(w), y = Math.sin(w), N0 = [s[0] * x + t[0] * y, s[1] * x + t[1] * y, s[2] * x + t[2] * y]; return [[c[0] + N0[0] * r, c[1] + N0[1] * r, c[2] + N0[2] * r], N0]; };
      for (let i = 0; i < n; i++) { const A0 = ring(a, r0, i), B0 = ring(a, r0, i + 1), C0 = ring(b, r1, i + 1), D0 = ring(b, r1, i); this.q(A0[0], B0[0], C0[0], D0[0], [A0[1], B0[1], C0[1], D0[1]], col, m, [[0, i / n], [0, (i + 1) / n], [L, (i + 1) / n], [L, i / n]]);
        if (caps !== false) { this.v(a, mul(f, -1), col, m, 0, 0); this.v(B0[0], mul(f, -1), col, m, 0.02, 0); this.v(A0[0], mul(f, -1), col, m, 0, 0.02); this.v(b, f, col, m, 0, 0); this.v(D0[0], f, col, m, 0.02, 0); this.v(C0[0], f, col, m, 0, 0.02); } }
      return this;
    },
    // turned on a lathe about an upright line: [[height, radius], ...]
    lathe(x, y, pr, col, m, n) {
      n = n || 12; for (let k = 1; k < pr.length; k++) { const z0 = pr[k - 1][0] * ZK, z1 = pr[k][0] * ZK, r0 = pr[k - 1][1], r1 = pr[k][1], sl = Math.atan2(r0 - r1, z1 - z0), cn = Math.cos(sl), sn = Math.sin(sl);
        for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); this.q([x + ca * r0, y + sa * r0, z0], [x + cb * r0, y + sb * r0, z0], [x + cb * r1, y + sb * r1, z1], [x + ca * r1, y + sa * r1, z1], [[ca * cn, sa * cn, sn], [cb * cn, sb * cn, sn], [cb * cn, sb * cn, sn], [ca * cn, sa * cn, sn]], col, m, [[i / n * r0 * 6, z0], [(i + 1) / n * r0 * 6, z0], [(i + 1) / n * r1 * 6, z1], [i / n * r1 * 6, z1]]); } }
      return this;
    },
    // a round line through points (heights), its ends open: rope, wire, a hoop when closed
    tube(pts, r, col, m, n, closed) {
      n = n || 6; const g = pts.map((p) => [p[0], p[1], p[2] * ZK]), K = g.length, rings = []; let u = 0;
      for (let i = 0; i < K; i++) { const a = g[closed ? (i + K - 1) % K : Math.max(0, i - 1)], b = g[closed ? (i + 1) % K : Math.min(K - 1, i + 1)], f = unit(sub(b, a)), s = unit(cross(f, Math.abs(f[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), t = cross(f, s); if (i) u += Math.hypot(...sub(g[i], g[i - 1])); rings.push({ p: g[i], s, t, u }); }
      const at = (R, i) => { const w = i / n * TAU, x = Math.cos(w), y = Math.sin(w), N0 = [R.s[0] * x + R.t[0] * y, R.s[1] * x + R.t[1] * y, R.s[2] * x + R.t[2] * y]; return [[R.p[0] + N0[0] * r, R.p[1] + N0[1] * r, R.p[2] + N0[2] * r], N0]; };
      for (let k = 0; k < (closed ? K : K - 1); k++) { const R = rings[k], Q = rings[(k + 1) % K], u1 = k + 1 < K ? Q.u : R.u + 0.05; for (let i = 0; i < n; i++) { const a = at(R, i), b = at(R, i + 1), c = at(Q, i + 1), d = at(Q, i); this.q(a[0], b[0], c[0], d[0], [a[1], b[1], c[1], d[1]], col, m, [[R.u, i / n], [R.u, (i + 1) / n], [u1, (i + 1) / n], [u1, i / n]]); } }
      return this;
    },
    ball(x, y, z, r, col, m, n, sq) { const pr = [], K = (n || 8) >> 1; for (let i = 0; i <= K; i++) { const a = -Math.PI / 2 + Math.PI * i / K; pr.push([z + Math.sin(a) * r * (sq || 1) / ZK, Math.max(1e-4, Math.cos(a) * r)]); } return this.lathe(x, y, pr, col, m, n || 8); },
    f32() { return new Float32Array(this.a); },
  };
  A.Kit = Kit; A.mul = mul;

  // ================================================================ the shader: what things are made of, and how the lamps lie on them
  const VS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in vec2 aUV;
uniform mat4 uM; out vec3 vPos; out vec3 vNrm; out vec3 vCol; flat out float vMat; out vec2 vUV; out vec3 vObj;
void main() { vec4 p = uM * vec4(aPos, 1.0); vPos = p.xyz; vNrm = mat3(uM) * aNrm; vCol = aCol.rgb; vMat = aCol.a; vUV = aUV; vObj = aPos; gl_Position = uViewProj * p; }`;
  const FS = `
in vec3 vPos; in vec3 vNrm; in vec3 vCol; flat in float vMat; in vec2 vUV; in vec3 vObj;
uniform vec4 uR235;   // soot 0..1, the height it begins, how wet, the clock
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 a = vCol, n = normalize(vNrm); int m = int(vMat + 0.5); float em = 0.0, gloss = 0.0, spec = 0.0, met = 0.0;
  vec2 q = floor(vUV * 72.0) / 72.0; float w = length(fwidth(vUV)) * 72.0, near = 1.0 - smoothstep(0.7, 2.6, w);   // (its grain goes before it can sparkle)
  if (m == 0 || m == 9) { float g = n2(vec2(q.x * 3.0, q.y * 62.0)), r = n2(vec2(q.x * 0.9, q.y * 9.0)), knot = smoothstep(0.83, 0.9, n2(q * vec2(2.2, 7.0))); a *= mix(0.92, 0.72 + 0.34 * g, near) * (0.88 + 0.2 * r) * (1.0 - 0.35 * knot * near); if (m == 9) { float b = fract(vUV.y / 0.16); a *= (1.0 - 0.6 * (1.0 - smoothstep(0.0, 0.05, min(b, 1.0 - b)))) * (0.82 + 0.3 * h2(vec2(floor(vUV.y / 0.16), floor(vUV.x / 1.7)))); } }
  else if (m == 1) a *= 0.86 + 0.2 * h2(q * 91.0) * near + 0.06 * sin(vUV.x * 420.0) * near;
  else if (m == 6) a *= 0.78 + 0.26 * n2(q * 9.0) + 0.14 * h2(q * 71.0) * near;
  else if (m == 7) {
    vec2 b = vUV / vec2(0.125, 0.044); float row = floor(b.y); b.x += 0.5 * mod(row, 2.0); vec2 id = vec2(floor(b.x), row), f = fract(b); float r = h2(id + 3.1), mj = 1.0 - smoothstep(0.05, 0.13, min(min(f.x, 1.0 - f.x) * 2.8, min(f.y, 1.0 - f.y))) ;
    vec3 br = a * (0.7 + 0.5 * r) * (r < 0.12 ? vec3(0.62, 0.58, 0.62) : vec3(1.0)) * (0.86 + 0.22 * h2(floor(vUV * 60.0)) * near); a = mix(br, vec3(0.46, 0.43, 0.38) * (0.7 + 0.3 * n2(q * 20.0)), mj * mix(0.35, 1.0, near));
    a = mix(a, vec3(0.7, 0.68, 0.61) * (0.8 + 0.25 * n2(q * 6.0)), smoothstep(0.5, 0.62, n2(vUV * vec2(1.1, 2.3) + 7.0)) * 0.5 * (1.0 - smoothstep(0.9, 1.2, vPos.z)));   // old limewash, worn through
  }
  else if (m == 8) { float t = vUV.y * 6.2832 + vUV.x * 95.0, s = sin(t * 1.0); a *= mix(0.9, 0.66 + 0.4 * smoothstep(-0.6, 0.7, s) + 0.14 * h2(q * 60.0), near); }
  else if (m == 11) a *= 0.8 + 0.2 * n2(q * 5.0) + 0.06 * h2(q * 40.0) * near;
  else if (m == 12) { vec2 b = vUV / 0.17; b.x += 0.5 * mod(floor(b.y), 2.0); vec2 f = fract(b) - 0.5; float r = h2(floor(b) + 9.0), d = max(abs(f.x), abs(f.y)); a *= (0.68 + 0.42 * r) * (1.0 - 0.62 * smoothstep(0.36, 0.5, d)); n = normalize(n + vec3(f * smoothstep(0.2, 0.5, d) * 0.8, 0.0)); gloss = 24.0; spec = 0.5; }
  else if (m == 13) a *= 0.82 + 0.3 * n2(q * 14.0);
  else if (m == 4) { float r = n2(q * 11.0) * 0.6 + n2(q * 37.0) * 0.4; a = mix(a, vec3(0.3, 0.16, 0.09), smoothstep(0.62, 0.85, r) * 0.6); gloss = 22.0; spec = 0.9 * (1.0 - smoothstep(0.55, 0.8, r)); met = 0.5; }
  else if (m == 14) { a *= 0.9 + 0.12 * h2(q * 50.0) * near; gloss = 60.0; spec = 1.7; met = 0.8; }
  else if (m == 5) { float r = n2(q * 9.0); a *= 0.84 + 0.24 * r; a = mix(a, vec3(0.2, 0.17, 0.09), smoothstep(0.7, 0.9, n2(q * 5.0 + 3.0)) * 0.5); gloss = 48.0; spec = 1.6; met = 0.85; }
  else if (m == 10) { gloss = 90.0; spec = 1.2; em = 0.16; a *= 0.8 + 0.3 * sin(vUV.y * 40.0 + uR235.w * 0.8); }
  else if (m == 3) em = 1.0;
  if (uR235.x > 0.0 && m != 3 && m != 10) a *= mix(1.0, 0.36, uR235.x * smoothstep(uR235.y, uR235.y + 1.1, vPos.z + 0.35 * n2(vPos.xy * 1.7 + vPos.z)));   // three hundred years of kiln-smoke, darker as it goes up
  vec3 V = normalize(uEye.xyz - vPos); if (dot(n, V) < 0.0 && m != 9) n = -n;
  R3DSurf s; s.albedo = a * (1.0 - met * 0.35); s.pos = vPos; s.nrm = n; s.side = 1.0; s.mat = 4.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  vec3 c;
  if (em > 0.9) c = l21Smoke(a * 1.25, vPos);
  else {
    c = r3dShade(s);
    if (spec > 0.0) {
      vec3 add = vec3(0.0), r = reflect(-V, n);
      for (int i = 0; i < 6; i++) { if (i >= uL21LN) break; vec4 A = uL21LA[i], C = uL21LC[i]; vec3 to = C.w > 1.5 ? vec3(mix(A.xy, vPos.xy + r.xy * 0.8, 0.75), -0.25) - vPos : A.xyz - vPos; float d2 = dot(to, to); vec3 l = to / sqrt(d2 + 1e-4);
        add += C.rgb * A.w * (pow(max(0.0, dot(n, normalize(l + V))), gloss) * 1.5 + pow(max(0.0, dot(r, l)), 5.0) * 0.22) / (0.6 + (C.w > 1.5 ? 0.0 : d2 * 0.5)); }
      c += min(add, vec3(1.1)) * spec * mix(vec3(0.5), vCol * 1.5, met) * (uL21Sm.x > 0.0 ? exp(-length(uEye.xyz - vPos) * uL21Sm.x * 0.3) : 1.0);
    }
    if (em > 0.0) c += a * em * (0.8 + 0.2 * sin(uR235.w * 1.7));
  }
  oColor = vec4(c, 1.0); oAux = vec4((em > 0.1 ? 8.0 : 4.0) / 255.0, em > 0.9 ? 1.0 : em, 0.0, 1.0);
}`;
  const DVS = `layout(location=0) in vec3 aPos; uniform mat4 uM; uniform mat4 uLV; void main() { vec4 p = uM * vec4(aPos, 1.0); gl_Position = uLV * vec4(p.xy, p.z / 0.61875, 1.0); }`;
  const DFS = 'layout(location=0) out vec4 o; void main() { o = vec4(1.0); }';
  const GLP = { main: null, depth: null };
  const has3 = () => typeof R3D !== 'undefined' && R3D && R3D.program && typeof LIGHT21 !== 'undefined' && LIGHT21.available;
  A.program = () => { if (!GLP.main && has3()) GLP.main = R3D.program(VS, FS, {}); return GLP.main; };
  A.depthProgram = () => { if (!GLP.depth && has3()) GLP.depth = R3D.program(DVS, DFS, { chunks: [] }); return GLP.depth; };
  A.ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  // a buffer of the kit's corners
  A.buffer = (gl) => { const b = { vao: gl.createVertexArray(), vbo: gl.createBuffer(), n: 0, cap: 0, key: '' }; gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 2, 40]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); gl.bindVertexArray(null); return b; };
  A.fill = (gl, b, f, key, dyn) => { gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); if (dyn && f.length * 4 <= b.cap) gl.bufferSubData(gl.ARRAY_BUFFER, 0, f); else { gl.bufferData(gl.ARRAY_BUFFER, f, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); b.cap = f.length * 4; } b.n = f.length / 12; b.key = key; };
  const LOOK = new Float32Array([0, 0, 0, 0]);
  A.begin = (gl, F, look) => { const P = A.program(); if (!P || !P.p) return null; R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); R3D.use(P); gl.uniform4fv(P.u.uR235, look || LOOK); return P; };
  A.draw = (gl, P, b, M) => { if (!b || !b.n) return; gl.uniformMatrix4fv(P.u.uM, false, M || A.ID); gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); };

  // ================================================================ the meshes
  const C = { iron: [0.2, 0.2, 0.22], ironD: [0.13, 0.13, 0.15], brass: [0.72, 0.52, 0.2], brassD: [0.5, 0.36, 0.15], wood: [0.36, 0.25, 0.15], oak: [0.44, 0.31, 0.19], rope: [0.42, 0.335, 0.215], lilac: [0.5, 0.33, 0.78], leather: [0.24, 0.15, 0.09] };
  A.C = C;
  A.MESH = {
    // the big press: "four hundred pounds of frame and fork and ampoule socket"
    press(K) {
      K.box(-0.24, -0.18, 0, 0.24, 0.18, 0.05, C.iron, 4); K.box(-0.2, -0.14, 0.05, 0.2, 0.14, 0.075, C.ironD, 4);
      for (const x of [-0.225, 0, 0.225]) for (const y of [-0.165, 0.165]) K.lathe(x, y, [[0.05, 0.02], [0.062, 0.02], [0.063, 0.011]], C.brassD, 5, 8);   // the empty bolt-holes' collars
      for (const x of [-0.17, 0.17]) { K.lathe(x, 0.05, [[0.05, 0.036], [0.09, 0.036], [0.1, 0.022], [0.27, 0.022], [0.28, 0.031], [0.3, 0.031], [0.31, 0.022], [0.44, 0.022], [0.45, 0.034], [0.485, 0.034]], C.iron, 14, 12); for (const z of [0.105, 0.285, 0.44]) K.lathe(x, 0.05, [[z - 0.012, 0.033], [z + 0.012, 0.033]], C.brass, 5, 12); K.rod([x, 0.05, 0.1], [x, 0.16, 0.05], 0.014, 0.014, C.iron, 4, 6); }
      K.box(-0.215, 0.005, 0.455, 0.215, 0.095, 0.52, C.iron, 4); K.box(-0.09, -0.001, 0.465, 0.09, 0.006, 0.51, C.brass, 5);   // the crosshead and its brass plate
      for (let i = 0; i < 3; i++) K.box(-0.05 + i * 0.036, -0.004, 0.473, -0.028 + i * 0.036, 0, 0.502, C.ironD, 2);   // 741, as marks
      K.lathe(0, 0.05, [[0.3, 0.017], [0.455, 0.017]], C.brass, 5, 10); K.lathe(0, 0.05, [[0.27, 0.034], [0.29, 0.045], [0.33, 0.045], [0.345, 0.03]], C.brass, 5, 12);   // the spindle and its boss
      K.box(-0.062, -0.03, 0.29, 0.062, 0.03, 0.33, C.brass, 5); for (const x of [-0.048, 0.048]) { K.box(x - 0.013, -0.37, 0.296, x + 0.013, -0.02, 0.324, C.brass, 5); K.ball(x, -0.375, 0.31, 0.017, C.brass, 5, 8); }   // the fork: two tines
      K.rod([0.2, 0.05, 0.49], [0.33, -0.02, 0.6], 0.013, 0.011, C.iron, 14, 8); K.rod([0.33, -0.02, 0.6], [0.36, -0.1, 0.61], 0.02, 0.018, C.wood, 0, 8);   // the lever and its grip
      K.lathe(-0.1, -0.1, [[0.075, 0.05], [0.1, 0.05], [0.11, 0.036], [0.15, 0.036], [0.155, 0.043], [0.17, 0.043]], C.brass, 5, 12); K.lathe(-0.1, -0.1, [[0.15, 0.024], [0.26, 0.026], [0.285, 0.012], [0.3, 0.011]], C.lilac, 10, 10);   // the ampoule in its socket
      const coil = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 2.5; coil.push([-0.1 + Math.cos(a) * 0.036 * (1 - i / 60), -0.1 + Math.sin(a) * 0.036 * (1 - i / 60), 0.27 + i * 0.0045]); } coil.push([-0.06, 0, 0.42], [0, 0.03, 0.4]); K.tube(coil, 0.0055, [0.66, 0.36, 0.2], 5, 5);
      for (const [x, y] of [[-0.19, 0.05], [0.19, 0.05]]) K.tube([[x, y, 0.5], [x * 0.75, y, 0.56], [0, 0.0, 0.7]], 0.011, C.rope, 8, 6);   // the sling
      K.tube([[0, 0.09, 0.5], [0, 0.07, 0.56], [0, 0, 0.7]], 0.009, C.rope, 8, 6);
    },
    sack(K) { K.lathe(0, 0, [[0, 0.1], [0.05, 0.15], [0.24, 0.15], [0.34, 0.08], [0.37, 0.035], [0.42, 0.07]], [0.56, 0.46, 0.3], 1, 12); K.tube([[0, 0.04, 0.37], [0, 0, 0.55]], 0.009, C.rope, 8, 5); },
    // a block: cheeks of elm, a strap of iron, the wheel between; `hook` hangs from it
    block(K, hook) { for (const y of [-0.026, 0.026]) K.rod([0, y - 0.009, 0], [0, y + 0.009, 0], 0.058, 0.058, C.wood, 0, 14); K.rod([0, -0.016, 0], [0, 0.016, 0], 0.046, 0.046, C.brassD, 5, 14); K.rod([0, -0.045, 0], [0, 0.045, 0], 0.011, 0.011, C.iron, 14, 8); K.box(-0.012, -0.04, -0.1, 0.012, -0.034, 0.1, C.iron, 4); K.box(-0.012, 0.034, -0.1, 0.012, 0.04, 0.1, C.iron, 4); const s = hook ? -1 : 1; K.box(-0.014, -0.04, s * 0.1 - 0.012, 0.014, 0.04, s * 0.1 + 0.012, C.iron, 4);
      if (hook) { const p = []; for (let i = 0; i <= 12; i++) { const a = -1.7 + i / 12 * 4.2; p.push([Math.cos(a) * 0.028, 0, -0.17 + Math.sin(a) * 0.028 / ZK]); } K.tube([[0, 0, -0.1], [0, 0, -0.125]], 0.011, C.iron, 14, 7); K.tube(p, 0.009, C.iron, 14, 7); } },
    // the iron shoe the block walks on: two cheeks over the beam, two small wheels
    shoe(K, bw, bh) { const h = bw / 2 + 0.03; for (const x of [-1, 1]) { K.box(x * h - 0.01, -0.09, -0.12, x * h + 0.01, 0.09, bh + 0.05, C.iron, 4); for (const y of [-0.055, 0.055]) K.rod([x * (h - 0.012), y, bh + 0.03], [x * (h + 0.022), y, bh + 0.03], 0.03, 0.03, C.brassD, 5, 10); K.box(x * h - 0.016, -0.1, -0.02, x * h + 0.016, 0.1, 0.02, C.ironD, 4); } K.box(-h, -0.03, -0.14, h, 0.03, -0.1, C.iron, 4); },
  };

  // ================================================================ the picture of a load and its rope
  const V = new WeakMap(), S = { ms: 0, on: false, corners: 0 }; A.stats = S;
  const m4 = () => new Float32Array(16);
  // M = place(px,py,pz) x swing about that point x drop x turn
  function place(M, x, y, z, ax, ay, drop, turn) {
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), c = Math.cos(turn), s = Math.sin(turn);
    // Ry(ax): leans towards +x; Rx(-ay): leans towards +y (small angles; the order does not show)
    const a00 = cx, a02 = -sx, a10 = -sx * sy * 1, a11 = cy, a12 = -cx * sy, a20 = sx * cy, a21 = sy, a22 = cx * cy;
    M[0] = a00 * c; M[1] = a10 * c + a11 * s; M[2] = a20 * c + a21 * s; M[4] = -a00 * s; M[5] = -a10 * s + a11 * c; M[6] = -a20 * s + a21 * c; M[8] = a02; M[9] = a12; M[10] = a22;
    M[12] = x - a02 * drop; M[13] = y - a12 * drop; M[14] = z - a22 * drop; M[15] = 1; return M;
  }
  const calm = () => { try { return !!(GFX.reduceMotion || GFX.reducedMotion); } catch (e) { return false; } };
  function view(gl, L) {
    let v = V.get(L); if (v && v.gl === gl) return v;
    v = { gl, load: A.buffer(gl), up: A.buffer(gl), low: A.buffer(gl), shoe: A.buffer(gl), fall: A.buffer(gl), loops: A.buffer(gl), ml: m4(), mu: m4(), mw: m4(), ms: m4() };
    const mk = (b, f) => { const K = new Kit(); f(K); A.fill(gl, b, K.f32(), '1'); };
    if (L.sprite && A.MESH[L.sprite]) mk(v.load, A.MESH[L.sprite]); mk(v.up, (K) => A.MESH.block(K, false)); mk(v.low, (K) => A.MESH.block(K, true)); mk(v.shoe, (K) => A.MESH.shoe(K, L.beam.w || 0.2, L.beam.h || 0.26));
    V.set(L, v); return v;
  }
  // the slack: long flat loops laid one beside another, and what is still running out of them
  function loopsOf(K, L, n, lift, t) {
    const [cx, cy] = L.loops, whole = Math.ceil(n); let prev = null;
    for (let i = 0; i < whole; i++) { const side = i % 2 ? 1 : -1, j = i >> 1, y = cy + side * (0.5 + j * 0.17), top = i === whole - 1, k = top ? n - whole + 1 : 1, pts = []; for (let s = 0; s <= 16; s++) { const a = s / 16 * TAU, w = 0.36 * (1 - 0.04 * j); pts.push([cx + Math.cos(a) * w * k + 0.02 * Math.sin(i * 7.1), y + Math.sin(a) * 0.075 + 0.02 * Math.sin(a * 2 + i), 0.018 + 0.006 * (i % 3) + (lift ? lift * Math.max(0, Math.sin(a * 3 + t * 30 + i)) * (top ? 0.35 : 0.06) : 0)]); } K.tube(pts, 0.0125, C.rope, 8, 5); prev = pts; }
    return prev;
  }
  function update3(gl, L) {
    const v = view(gl, L), s = L.inner, st = L.state(), quiet = calm(), q = quiet ? 0 : 1, bz = L.blockZ() * ZK, bx = L.px(), by = L.py(), sw = [st.swing[0] * q, st.swing[1] * q], hookAt = L.tall + 0.15;
    v.gone = st.phase === 'cart';
    place(v.mu, bx, by, bz, sw[0] * 0.4, sw[1] * 0.4, 0, Math.PI / 2); place(v.ms, bx, by, (L.beam.z) * ZK, 0, 0, 0, 0);
    const drop = v.gone ? 0 : bz - (st.z + hookAt) * ZK - 0.17 * ZK * 0.2, turn = quiet ? 0.5 : st.turn;
    if (v.gone) { place(v.ml, st.x, st.y, st.z * ZK, 0, 0, 0, 0.12); place(v.mw, bx, by, bz, 0, 0, 0.42, 0.5); }
    else { place(v.ml, bx, by, bz, sw[0], sw[1], bz - st.z * ZK, turn); place(v.mw, bx, by, bz, sw[0], sw[1], Math.max(0.02, drop - 0.09), turn * 0.6 + 0.4); }
    if (L.opt.wide) for (let i = 0; i < 3; i++) { v.ml[i] *= L.opt.wide; v.ml[4 + i] *= L.opt.wide; }
    const K = new Kit(), P = L.points, w = v.mw, low = [w[12], w[13], w[14] / ZK], pts = [];
    for (const d of [-0.04, 0, 0.04]) K.rod([bx, by + d, L.blockZ() - 0.02], [low[0] + d * Math.sin(turn * 0.6), low[1] + d * Math.cos(turn * 0.6), low[2] + 0.02], 0.0105, 0.0105, C.rope, 8, 5, false);
    for (let i = 0; i < N; i++) pts.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2] / ZK]);
    if (!v.gone) { K.tube(pts, 0.0105, C.rope, 8, 5); if (s.phase !== 'run' && s.phase !== 'caught' && s.phase !== 'down') { const h = L.haulAt; K.tube([[h[0], h[1], h[2]], [h[0] + 0.1, h[1] + 0.02, h[2] - 0.12], [h[0] + 0.24, h[1] + 0.05, 0.16], [h[0] + 0.33, h[1] + 0.2, 0.02], [L.loops[0] - 0.33, L.loops[1] + 0.45, 0.02]], 0.0125, C.rope, 8, 5); } }
    const f = K.f32(); A.fill(gl, v.fall, f, '', true); S.corners = f.length / 12;
    const n = Math.round(st.slack * 8) / 8, run = s.phase === 'run', key = run ? 'r' + s.t : 'n' + n; if (v.loops.key !== key) { const Q = new Kit(); if (n > 0) loopsOf(Q, L, n, run && !quiet ? 1 : 0, s.t); A.fill(gl, v.loops, Q.f32(), key, true); }
  }
  const mine = (F) => loads.filter((l) => F && F.map && (!l.map || l.map === F.map.id));
  const pass = {
    name: 'load235', order: 27, init() { A.program(); A.depthProgram(); }, enabled(F) { return S.on = !!has3() && loads.length > 0 && mine(F).length > 0; },
    draw(gl, F) { const P = A.begin(gl, F); if (!P) return; for (const L of mine(F)) { const v = V.get(L); if (!v || v.gl !== gl) continue; A.draw(gl, P, v.shoe, v.ms); A.draw(gl, P, v.up, v.mu); A.draw(gl, P, v.low, v.mw); A.draw(gl, P, v.load, v.ml); A.draw(gl, P, v.fall); A.draw(gl, P, v.loops); } gl.bindVertexArray(null); },
  };
  function wire() {
    if (typeof R3D !== 'undefined' && R3D.addPass) {
      R3D.addPass({ name: 'load235-ready', order: 4, enabled: pass.enabled, draw(gl, F) { const t0 = performance.now(); for (const L of mine(F)) update3(gl, L); S.ms += (performance.now() - t0 - S.ms) * 0.1; } }); R3D.addPass(pass);
      if (typeof LIGHT21 !== 'undefined' && LIGHT21.caster) LIGHT21.caster((gl, vp, F) => { const D = A.depthProgram(); if (!D || !D.p || !pass.enabled(F)) return; gl.useProgram(D.p); gl.uniformMatrix4fv(D.u.uLV, false, vp); for (const L of mine(F)) { const v = V.get(L); if (!v || v.gl !== gl) continue; A.draw(gl, D, v.up, v.mu); A.draw(gl, D, v.low, v.mw); A.draw(gl, D, v.load, v.ml); A.draw(gl, D, v.fall); } });
    }
    // the loads are the game's time: a pause stops them, a dialogue does not
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { if (loads.length && (G.state === 'play' || G.state === 'event' || G.state === 'dialogue')) A.tick(Math.min(0.1, +dt || 0)); } catch (e) { if (!A.warned) { A.warned = 1; console.warn('load235: tick', e); } } return r; }; }
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { for (const L of loads.slice()) if (L.map && L.map !== G.mapId) L.off(); } catch (e) { /* none */ } return r; }; }
    A.on((k) => { try { if (k === 'creak') Audio_.sfx.creak(); else if (k === 'thud' || k === 'jolt') { Audio_.sfx.creak(); if (Audio_.sfx.hit) Audio_.sfx.hit(); } } catch (e) { /* silent */ } });
  }
  try { if (typeof document !== 'undefined') wire(); } catch (e) { console.warn('load235 failed to wire', e); }
})();
