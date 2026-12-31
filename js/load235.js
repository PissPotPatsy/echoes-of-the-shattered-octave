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
  const ZK = 0.61875, DT = 1 / 120, FOOT = 0.175, G = 3.5, N = 12, TAU = Math.PI * 2;   // (G: gravity in cells a second squared: a person is 0.62 of a cell tall)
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
          const d = S.alT - S.al, vT = told ? clamp(d * 9, -2, 2) : clamp(d * 3, -0.6, 0.6) * (0.72 + 0.28 * Math.sin(S.t * 5.1)), v0 = S.va; S.va += (vT - S.va) * (told ? 20 : 5) * DT; ax = (S.va - v0) / DT; S.al += S.va * DT; if (Math.abs(d) < 1e-4 && Math.abs(S.va) < 1e-3) { S.al = S.alT; S.va = 0; }
        }
      }
      // the pendulum and the turn
      if (S.phase === 'bed' || S.phase === 'down') { S.q = S.r = S.vq = S.vr = S.vw = 0; if (S.phase === 'bed' && Math.abs(S.w) > 1e-5) S.w *= 1 - 0.6 * DT; return; }
      const len = Math.max(0.22, (blockZ() - S.z - tall * 0.5) * ZK), g = G / len, hx = haul[0] - px(), hy = haul[1] - py(), hd = Math.hypot(hx, hy) || 1, beat = Math.sin(S.st * TAU) * pull * (told ? 0 : 1);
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
      for (let i = 1; i < N - 1; i++) { const k = i * 3; for (let c = 0; c < 3; c++) { const v = (P[k + c] - O[k + c]) * 0.985; O[k + c] = P[k + c]; P[k + c] += v; } P[k + 2] -= G * h2; }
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
})();
