// ============================================================
//  figs225b — Phase 225: the Dirge and the Chord-Warden, moving, for their own fights (js/dirge225.js, js/warden225.js), as sheets
//  for js/moves221.js. Painting pixels: x right, y down. Both paintings are the game's own, as they were.
//
//  Neither is in any book ("Ours", story/Game Layer/Phase 220 - The foes ... (for ruling).md, 16 and 17), so every pose and
//  timing here is [PROPOSED]. Neither is built as a man is, so each sets bones of its own (rig.bones, js/paintfolk76.js):
//    The Dirge has no feet and no hands. It is a coat of grey cloth hung in two tiers from its shoulders, a ring of small faces
//    round a hole, and threads. All of it goes on moving, a little late, as cloth and breath do; so the one time that nothing
//    of it moves (`gap`) can be seen from across a yard: eight faces open wide round the hole, every thread out stiff.
//    The Chord-Warden is marble. It has no sway, no breath and no easing: between one held picture and the next there is
//    nothing. Its lift is nine stops, and it can be left at any of them for as long as you like.
//
//  Moves.  dirge: walk (its drift), line (the first), line2 (the second), gap, broke, naming, answered, death.
//          warden: still, step, stepL, turn, turnR, lift, drive, ring, rise (out of the ring, upright again), chip, breaks (the arm
//          comes down with the fork), death. Each again in two states of its right arm: Cr cracked, Br gone at the elbow.
//  Which state, from js/warden225.js: e.m225b the arm is gone; e.m225c how many times its elbow has been cracked.
//  A Dirge that was answered (e.m225d, js/dirge225.js) has come apart already when it dies: `gone`, three threads in the grass.
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221) (() => {
  const { make } = MOVES221, PI = Math.PI, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0, dim = (c, k) => rgb((c & 255) * k, (c >>> 8 & 255) * k, (c >>> 16 & 255) * k);
  const ry = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const noise = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- parts drawn or copied on the rig's spare pages, each a bone of its own name
  // cut(name, w, h, pivot, paint, o): a piece w by h (painting pixels) turning about pivot [x, y] in it; paint(x, y, X, Y) gives
  // [colour, half thickness in painting pixels] or nothing. o: how its back is painted, and how far before the body it lies (y)
  function bench(m, cx, h) {
    const { K, W, W0, H } = m, pages = m.parts.filter((P) => /^over-page/.test(P.name)).map((P) => ({ off: P.off, x: 0, y: 0, tall: 0 })), CUT = {};
    const spot = (w, t) => { for (const p of pages) { if (p.x + w > W0) { if (p.y + p.tall + t + 1 > H) continue; p.y += p.tall + 1; p.x = 0; p.tall = 0; } if (p.y + t > H || w > W0) continue; const at = [p.x, p.y, p.off]; p.x += w + 1; p.tall = Math.max(p.tall, t); return at; } throw new Error('figs225b: no room for ' + w + ' by ' + t); };
    const cut = (name, w, t, pivot, paint, o, whole) => {
      const cw = Math.ceil(w * K), ct = Math.ceil(t * K), [X0, Y0, off] = spot(cw, ct), p = m.parts.length; let cap = 1;
      for (let Y = 0; Y < ct; Y++) for (let X = 0; X < cw; X++) { const q = paint((X + 0.5) / K, (Y + 0.5) / K, X, Y); if (!q || !q[0]) continue; const i = (Y0 + Y) * W + X0 + X + off; m.owner[i] = p; m.al[i] = 1; m.data[i] = q[0]; m.thick[i] = Math.max(0.9, q[1] * K); cap = Math.max(cap, m.thick[i]); }
      if (whole) {   // loose specks beside it are dropped
        const seen = new Uint8Array(cw * ct), all = []; let big = 0; for (let n = 0; n < cw * ct; n++) { const is = (a) => m.owner[(Y0 + (a / cw | 0)) * W + X0 + a % cw + off] === p; if (seen[n] || !is(n)) continue; const L = [n]; seen[n] = 1; for (let q = 0; q < L.length; q++) { const x = L[q] % cw, y = L[q] / cw | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = x + a, f = y + b, j = f * cw + e; if (e < 0 || f < 0 || e >= cw || f >= ct || seen[j] || !is(j)) continue; seen[j] = 1; L.push(j); } } all.push(L); big = Math.max(big, L.length); }
        for (const L of all) if (L.length < big * 0.1) for (const a of L) { const i = (Y0 + (a / cw | 0)) * W + X0 + a % cw + off; m.owner[i] = -1; m.al[i] = 0; }
      }
      m.parts.push({ name, bone: name, segs: [], o: Object.assign({ back: 'mirror', ghost: true }, o), off, cap: Math.ceil(cap) }); CUT[name] = { j0: [X0 + pivot[0] * K - cx * K, 0, H - Y0 - pivot[1] * K] };
    };
    // a pixel of the painting, and the nearest inked one along its row toward x1 if that is bare
    const data0 = m.data.slice(0), own0 = m.owner.slice(0);
    const at = (x, y) => { const X = Math.floor(x * K), Y = Math.floor(y * K); if (X < 0 || Y < 0 || X >= W0 || Y >= H) return 0; const i = Y * W + X; return own0[i] >= 0 ? data0[i] : 0; };
    const near = (x, y, x1) => { for (let n = 0; n < 24; n++) { const c = at(x + (x1 - x) * n / 24, y); if (c) return c; } return 0; };
    // page one is owned over again: who(x, y) names the part a pixel belongs to (null: nobody's)
    const own = (who) => { const id = {}, find = (n) => { if (id[n] == null) { let p = m.parts.findIndex((P) => P.name === n); if (p < 0) { p = m.parts.length; m.parts.push({ name: n, bone: n, segs: [], o: { back: 'mirror' }, off: 0, cap: 2 }); } id[n] = p; } return id[n]; };
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W0; X++) { const i = Y * W + X; if (own0[i] < 0) continue; const n = who((X + 0.5) / K, (Y + 0.5) / K); if (n) m.owner[i] = find(n); else { m.owner[i] = -1; m.al[i] = 0; } } return find; };
    const deep = (names, f) => { for (let Y = 0; Y < H; Y++) for (let X = 0; X < W0; X++) { const i = Y * W + X, o = m.owner[i]; if (o < 0) continue; const P = m.parts[o]; if (P.off || !names.test(P.name)) continue; m.thick[i] = Math.max(0.9, f((X + 0.5) / K, (Y + 0.5) / K) * K); P.cap = Math.max(P.cap || 1, Math.ceil(m.thick[i])); } };
    return { CUT, cut, at, near, own, deep, V: (x, y) => [(x - cx) * K, 0, (h - y) * K] };
  }
  const PAGES = (n) => { const a = []; for (let i = 0; i < n; i++) a.push(['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]]); return a; };
  // a place on a bone, given in the painting's own pixels
  const placed = (c, t, j) => c.add(t.c, c.mv(t.R, c.sub(j, t.j0)));
  MOVES221.BENCH = { bench, PAGES, placed };   // (Phase 226) for js/figs226a.js too

  // ================================================================ the Dirge: "the office for the dead, sung wrong. Every third line missing" (js/party.js)
  {
    const W0 = 65, H0 = 150, CX = 33, HC = [33, 13.5], N8 = [0, 1, 2, 3, 4, 5, 6, 7], ang = (k) => PI / 2 + k * PI / 4;
    const J = { root: [33, 70], neck: [33, 27], shR: [16, 35], shL: [49, 35], elbowR: [11, 54], elbowL: [55, 54], handR: [6, 74], handL: [60, 74], hipR: [27, 74], hipL: [39, 74], kneeR: [27, 108], kneeL: [39, 108], ankleR: [27, 146], ankleL: [39, 146] };
    // where its threads are tied: on the ring (by its angle), at the mouth of each sleeve, along the hem
    const TIED = [], tie = (on, a, b, n, len) => TIED.push({ on, a, b, n, len }); for (const k of N8) tie('ring', PI / 2 + (k + 0.5) * PI / 4 + 0.16 * sin(k * 5), 0, 3 + (k % 3 === 0), [7, 4.5, 6, 8, 5][k % 5]);
    for (const [x, y, n] of [[2.5, 74, 4], [7, 76, 4], [11.5, 75, 3]]) { tie('armFR', x, y, n, 6); tie('armFL', 66 - x, y, n, 6); } for (const [x, y] of [[31, 128], [38, 139], [44, 131]]) tie('tail', x, y, 3, 6); tie('hem', 16, 118, 3, 6);
    let B = null;
    function touch(m) {
      B = bench(m, CX, H0); const { cut, at, near, own, deep } = B;
      const inRing = (x, y) => y < 27 && Math.hypot(x - HC[0], y - HC[1]) < 13;
      const who = (x, y) => {
        if (inRing(x, y)) return null; if (y < 22 || (y < 33 && (x < 17.5 || x > 49)) || (y < 46 && x > 50 + (y - 33) * 0.3)) return null;   // (its threads are drawn anew, below)
        if (y >= 33 && y < 78 && (x < 17.3 || x > 50)) return (y < 54 ? 'armU' : 'armF') + (x < 33 ? 'R' : 'L'); return y < 58 && x > 16 && x < 51 ? 'torso' : null;
      };
      own(who);
      // (from the side: narrow at the neck, a hollow at the waist, full below, and worn away to nothing at the hem)
      const DEEP = [[24, 0.5], [40, 1], [57, 0.8], [92, 1.05], [102, 1], [124, 0.3]], thin = (y) => { let i = 0; while (i < DEEP.length - 2 && y > DEEP[i + 1][0]) i++; const [a, u] = DEEP[i], [b, v] = DEEP[i + 1]; return (u + (v - u) * clamp((y - a) / (b - a), 0, 1)) * (y > 98 ? 0.78 + 0.44 * noise(7, Math.floor(y / 2.5)) : 1); };
      const half = (y) => (y < 60 ? 17 : 17 + (y - 60) * 0.075), round = (x, y, k) => half(y) * k * thin(y) * Math.sqrt(Math.max(0.03, 1 - ((x - CX) / (half(y) + 1.5)) ** 2));
      deep(/^torso$/, (x, y) => round(x, y, 0.9)); for (const P of m.parts) if (P.name === 'torso') P.o = { back: 'cloth' }; else if (/^arm/.test(P.name)) P.o = { back: 'mirror' };
      // the coat below the waist: a flap at each side and the dark inside between them, each in two tiers that overlap
      const cloth = { back: 'from', from: [18, 57, 27, 116] }, flap = (n, x0, y0, x1, y1, px, py, ok) => cut(n, x1 - x0, y1 - y0, [px - x0, py - y0], (x, y) => { x += x0; y += y0; return ok(x, y) ? [at(x, y), round(x, y, 1.02)] : null; }, cloth, true);
      flap('flapRA', 12, 50, 28, 90, 24, 56, (x, y) => x > 16.6 || y > 79); flap('flapLA', 39, 50, 56, 90, 43, 56, (x, y) => x < 50 || y > 79);
      flap('flapRB', 11, 82, 28, 124, 22, 86, () => true); flap('flapLB', 39, 82, 59, 124, 45, 86, () => true);
      // (the inside goes on behind the flaps, darker, so nothing shows through when they swing out)
      const inside = (n, y0, y1, py) => cut(n, 30, y1 - y0, [15, py - y0], (x, y) => { x += 18; y += y0; const f = x < 28.5 ? 57 - x : x > 38.5 ? 77 - x : x, u = Math.abs(x - 33) / 15, c = at(clamp(f, 28.5, 38.5), y); return c && y < 110 + 7 * noise(Math.floor(x / 1.5), 3) ? [f === x ? c : dim(c, 0.6), round(x, y, 0.84) * Math.sqrt(1.05 - u * u)] : null; }, cloth);
      inside('coreA', 50, 90, 56); inside('coreB', 82, 117, 86);
      cut('tail', 24, 38, [11, 2], (x, y) => { x += 24; y += 110; return (y > 119 || (x > 28 && x < 45)) && at(x, y) ? [at(x, y), y < 122 ? 6 : 2.4] : null; });
      // the ring, as painted: eight small faces, and the hole behind them
      const wedge = (k, r) => [HC[0] + r * cos(ang(k)), HC[1] - r * sin(ang(k))];
      for (const k of N8) { const [px, py] = wedge(k, 8); cut('face' + k, 14, 14, [7, 7], (x, y) => { x += px - 7; y += py - 7; const dx = x - HC[0], dy = HC[1] - y, r = Math.hypot(dx, dy); if (r < 3.2 || !inRing(x, y)) return null; let a = Math.atan2(dy, dx) - ang(k); a = Math.atan2(sin(a), cos(a)); return Math.abs(a) <= PI / 8 + 0.03 ? [at(x, y), 11.5 * Math.sqrt(Math.max(0.05, 1 - (r / 14) ** 2))] : null; }, { back: 'from', from: [29, 30, 37, 56] }); }
      // (open, the faces at its sides stand forward of those above and below, so the ring has a depth from the side)
      const hole = (n, R, o) => cut(n, 2 * R, 2 * R, [R, R], (x, y) => { const r = Math.hypot(x - R, y - R) / R; return r > 1 ? null : [rgb(7 + 20 * r ** 6, 5 + 14 * r ** 6, 8 + 18 * r ** 6), 1.2]; }, o); hole('hole', 10, { y: -1 }); hole('maw', 18, { y: -2.5 });
      // and opened: the same faces near to, each with its mouth wide [PROPOSED: the painting has them a few pixels across]
      N8.forEach((k) => cut('wide' + k, 14, 18, [7, 9], (x, y, X, Y) => {
        const u = (x - 7) / 6.3, v = (y - 9) / 8.4, r = Math.hypot(u * (1 + 0.28 * Math.max(0, v)), v); if (r > 1) return null; const th = 0.6 + 4 * Math.sqrt(1 - r * r), e = Math.hypot((Math.abs(x - 7) - 2.7) / 1.6, (y - 7.2 - (k % 3) * 0.3) / (0.95 + (k % 2) * 0.3)), o = Math.hypot((x - 7) / (1.9 + (k % 3) * 0.3), (y - 12.8) / 3.1);
        if (e < 1 || o < 1) return [rgb(16, 10, 16), th]; const l = clamp(1.05 - 0.36 * r * r * r - 0.1 * v - (e < 1.55 || o < 1.35 ? 0.24 : 0) + 0.12 * (noise(X >> 1, (Y >> 1) + k * 31) - 0.5), 0.3, 1.1); return [r > 0.9 ? rgb(74, 60, 68) : rgb(210 * l, 194 * l, 203 * l), th];
      }, { back: 'from', from: [29, 30, 37, 56] }));
      // its threads: each a chain of short lengths
      TIED.forEach((t, i) => { for (let k = 0; k < t.n; k++) cut('th' + i + '_' + k, 2.5, t.len + 1.5, [1.25, 0.75], (x, y, X, Y) => { const w = (k === 0 ? 1.1 : k === t.n - 1 ? 0.62 : 0.85); if (Math.abs(x - 1.25) > w) return null; const l = 0.82 + 0.3 * noise(X, (Y >> 1) + i * 17) - k * 0.05; return [rgb(176 * l, 152 * l, 160 * l), 0.8]; }); });
    }
    function bones(T, P, c) {
      const { K, add, mv, mm, rz, rx, fromTo, nrm } = c, V = B.V, w = P.wv || 0, ring = P.ring || 0, swell = P.swell || 0, trail = P.trail || 0, fold = P.fold || 0, apart = P.apart || 0, burst = P.burst || 0, loose = P.loose || 0, ray = P.ray || 0, tor = T.torso, hd = T.head;
      const went = (s, l) => clamp((apart - s) / (l || 0.3), 0, 1), put = (n, R, at, fray) => { const q = B.CUT[n]; if (q && !(fray >= 1)) T[n] = { R, c: at, j0: q.j0, fray: fray || 0 }; }, up = (p, t, k) => [p[0] + t * 9 * K * sin(k * 2.3), p[1], p[2] + t * t * 46 * K];
      const lean = P.lean || 0, tw = rz(P.twC || 0), torn = P.torn || 0;
      // the coat: each tier follows the one above it, late
      const tier = (a, s) => mm(tw, mm(rx(a), ry(s))), pA = -0.45 * lean - 0.3 * trail + 0.035 * sin(w) + 1.25 * fold, pB = Math.max(-1.52, -0.5 * lean - 0.75 * trail + 0.08 * sin(w - 1.1) - 1.5 * fold), sA = 0.03 * sin(w - 0.6) + 0.17 * swell, sB = 0.06 * sin(w - 1.7) + 0.36 * swell - 0.12 * fold;
      const ends = {}; for (const [n, x, x2, side] of [['core', 33, 33, 0], ['flapR', 24, 22, 1], ['flapL', 43, 45, -1]]) {
        const RA = tier(pA, side * sA), a = placed(c, tor, V(x, 56)), RB = tier(pB, side * sB + (side ? 0 : 0.05 * sin(w - 1.4))), b = add(a, mv(RA, [(x2 - x) * K, 0, -30 * K])), t1 = went(0.3 + 0.05 * side), t2 = went(0.14 + 0.05 * side);
        put(n + 'A', RA, up(a, t1, side + 1), Math.max(t1, torn * 0.7)); put(n + 'B', RB, up(b, t2, side + 2), Math.max(t2, torn)); ends[n] = [b, RB];
      }
      const [cb, cR] = ends.core, tR = mm(cR, mm(rx(-0.35 * trail + 0.12 * sin(w - 2.2) - 0.1 * fold), ry(0.09 * sin(w - 2.6)))), tc = add(cb, mv(cR, [2 * K, 0, -26 * K])), t3 = went(0.02); put('tail', tR, up(tc, t3, 3), Math.max(t3, torn));
      // the ring: shut as painted; past the half it is the open one
      const Hc = placed(c, hd, V(...HC)), open = ring >= 0.5, Ho = open ? add(Hc, mv(hd.R, [0, 7 * ring * K, 7 * ring * K])) : Hc, gone = went(0.62, 0.3); if (!(burst > 0.35)) put(open ? 'maw' : 'hole', hd.R, up(Ho, gone, 1), gone);
      for (const k of N8) { const a = ang(k), r = (open ? 6 + 13.5 * ring : 8 + 8 * ring + (P.quiv || 0) * (1 + sin(w * 2 + k * 2.4))) + burst * 32, t = went(0.34 + 0.05 * ((k * 3) % 8), 0.26), at = add(Ho, mv(hd.R, [r * cos(a) * K, (open ? ring * (15 * Math.abs(cos(a)) - 3) : 0) * K, r * sin(a) * K]));
        put((open ? 'wide' : 'face') + k, open ? mm(hd.R, mm(rx(0.3 * sin(a)), mm(rz(-0.6 * cos(a)), ry(-cos(a) * (0.16 + burst * 2))))) : hd.R, up([at[0], at[1], at[2] - burst * burst * 34 * K], t, k), Math.max(t, clamp(burst * 1.6 - 0.6, 0, 1))); }
      // the threads
      const D = [0, 0, -1], N = TIED.length; TIED.forEach((th, i) => {
        let at, out; const s1 = sin(i * 2.4), hem = th.on === 'hem';
        if (th.on === 'ring') { const r = open ? 17 + 9 * ring : 10.5 + 8 * ring; out = mv(hd.R, [cos(th.a), 0, sin(th.a)]); at = add(Ho, [out[0] * r * K, out[1] * r * K, out[2] * r * K]); }
        else if (th.on === 'tail' || hem) { const [b, R] = hem ? ends.flapR : [tc, tR]; at = add(b, mv(R, hem ? [(th.a - 22) * K, 0, -(th.b - 86) * K] : [(th.a - 35) * K, 0, -(th.b - 112) * K])); out = mv(R, D); }
        else { const t = T[th.on], q = t.j0, s = th.on === 'armFR' ? -1 : 1; at = placed(c, t, V(th.a, th.b)); out = nrm(mv(t.R, c.sub(V(...J['hand' + (s < 0 ? 'R' : 'L')]), q))); }
        const stays = th.on === 'tail', fell = stays ? clamp(apart * 1.6, 0, 1) : 0, go = stays ? 0 : clamp(loose * (N + 3) - ((i * 7) % N), 0, 3) / 3, bu = stays ? 0 : burst;   // (three stay, and lie in the grass)
        if (go >= 1 || bu >= 1) return; at = [at[0] + (out[0] * bu * 38 + go * 10 * s1) * K, at[1] + out[1] * bu * 38 * K, at[2] + (out[2] * bu * 30 - bu * bu * 20 + go * go * 42) * K]; if (fell) at[2] *= 1 - fell * fell;
        const lying = fell;
        for (let k = 0; k < th.n; k++) {
          const wv = (1 - ray) * (0.42 + 0.2 * k), wa = w + i * 1.9 - k * 1.35, f = th.on === 'ring' ? 1 - 0.34 * k : 0.25; let d = [out[0] * f + wv * sin(wa), out[1] * f - trail * (0.5 + 0.5 * k) + wv * 0.6 * cos(wa + 1), out[2] * f - (th.on === 'ring' ? 0.12 + 0.42 * k : 0.9)];
          if (ray) d = mix(d, [out[0], out[1] + 0.3 * s1, out[2]], ray); if (go || bu) d = mix(d, [0.8 * sin(wa * 1.4), 0.3 * s1, 1], Math.max(go, bu)); if (lying) d = mix(d, [sin(i * 5 + k), cos(i * 3 + k), 0], lying);
          d = nrm(d); if (at[2] < 2 * K) { at = [at[0], at[1], 1.2 * K]; if (d[2] < 0) d = nrm([d[0] || 0.1, d[1], 0]); }
          put('th' + i + '_' + k, fromTo(D, d), at, Math.max(clamp(go * 2 - 1, 0, 1), bu * bu)); at = add(at, [d[0] * th.len * K, d[1] * th.len * K, d[2] * th.len * K]);
        }
      });
      // and last what the kit itself moves: the sleeves and the shoulders
      for (const [b, s, tr] of [['armFR', 0.26, 0.4], ['armFL', 0.32, 0.4], ['armUR', 0.4, 0.15], ['armUL', 0.46, 0.15], ['torso', 0.5, 0.35]]) { const t = went(s); if (t >= 1) delete T[b]; else T[b] = Object.assign({}, T[b], { c: up(T[b].c, t, s * 9), fray: Math.max(t, torn * tr) }); }
    }
    // hands counted from the shoulders as they are in that pose (it bows a long way, and its sleeves go with it)
    const bowed = (F, q, r, l, p) => { const a = F.B, s = sin(q.lean || 0), co = cos(q.lean || 0), y = (q.fwd || 0) + s * a.torso, z = a.hipZ + co * a.torso - 3, h = (side, v) => [(q.sway || 0) + side * (a.shW + v[0]), y + v[1], z + v[2]]; p = p || [0.7, -0.5, -0.4]; return Object.assign({}, q, { wpn: F.HOLD(h(-1, r), [0, 0, -1], 0, [-p[0], p[1], p[2]]), armL: F.LEFT(h(1, l || r), p) }); };
    make({ key: 'dirge', sprite: 'dirge', w: W0, h: H0, cx: CX, J, hipZ: 72, grip: [6, 74, 5, 80], sits: true, die: 3.4, faces: true, onDeath: (g, e) => { if (e && e.m225d) g.m203as = 'gone'; }, num: ['wv', 'swell', 'trail', 'ring', 'ray', 'quiv', 'fold', 'apart', 'burst', 'loose', 'torn'], barrel: {},
      parts: [['torso', 'torso', [[33, 30, 33, 140, 16]], { cap: 12 }], ['armUR', 'armUR', [[16, 35, 11, 54, 6]], { cap: 5.5 }], ['armFR', 'armFR', [[11, 54, 6, 76, 7]], { cap: 6 }], ['armUL', 'armUL', [[49, 35, 55, 54, 6]], { cap: 5.5 }], ['armFL', 'armFL', [[55, 54, 60, 76, 7]], { cap: 6 }]],
      ghosts: [], over: PAGES(2), touch, rig: { bones, emit: (r, g, b) => r > 176 && b > g + 5 },
      guard: (F) => { const q = { legL: { a: 0, k: 0.04, f: 0 }, legR: { a: 0, k: 0.04, f: 0 }, twC: 0, sink: -5 }; Object.assign(F.STILL, { sink: -5 }); return Object.assign(q, { lean: 0.03, headPitch: 0.05, wpn: F.HOLD(F.SR(-11, 4, -36), [0, 0, -1], 0, [-0.7, -0.5, -0.4]), armL: F.LEFT(F.SL(11, 4, -36), [0.7, -0.5, -0.4]) }); },
      moves(F) {
        const { G } = F, R = (dx, f, u, p) => F.HOLD(F.SR(dx, f, u), [0, 0, -1], 0, p || [-0.7, -0.5, -0.4]), L = (dx, f, u, p) => F.LEFT(F.SL(dx, f, u), p || [0.7, -0.5, -0.4]), both = (dx, f, u, p) => ({ wpn: R(-dx, f, u, p && [-p[0], p[1], p[2]]), armL: L(dx, f, u, p) });
        const run = (n, k, f, x) => { const keys = []; for (let i = 0; i <= k; i++) keys.push([i / k, G(f(i / k))]); return Object.assign({ n, lin: true, keys }, x || {}); }, S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
        // it drifts: the hem and the threads come after it
        const drift = (n, period, o) => run(n, 8, (u) => { const s = sin(u * 2 * PI); return Object.assign({ wv: u * 2 * PI, sink: -6 - 2.5 * s, lean: 0.04 + 0.015 * s, swell: 0.1 + 0.08 * cos(u * 2 * PI) }, both(11 + s, 4 + s, -36), o); }, { loop: true, period });
        // a line sung: it swells up with it, and sinks at the breath (the last sixth of the line)
        const song = (u) => S1(u, 0, 0.24) * (1 - S1(u, 0.82, 0.97)) * (0.87 + 0.13 * sin(u * 21 - 2.4));
        const FOLD = bowed(F, { wv: 1, sink: 67, fold: 1, lean: 0.72, headPitch: 0.12 }, [-8, 24, -14], [-5, 27, -17], [0.8, 0.1, -0.5]);
        const OPEN = { wv: 2, ring: 1, ray: 1, sink: -13, lean: 0, headPitch: -0.06, swell: 0.55, ...both(22, 7, -27) };
        // the naming (Book One, l.6080): it bows; then up four times, higher each time
        const NAME = []; NAME.push([0, G({ wv: 0 })]); for (let i = 0; i < 4; i++) { const h = [7, 15, 24, 35][i], b = [0.95, 0.66, 0.4, 0.2][i], down = bowed(F, { wv: i * 2.4 + 1, sink: 6 - 4 * i, lean: b, headPitch: b * 0.4, trail: 0.1 }, [4 + 3 * i, 8 - i, -35 + 2 * i]), high = { wv: i * 2.4 + 2.3, sink: -6 - h, lean: -0.03 - 0.03 * i, headPitch: -0.12 * i, swell: 0.15 + 0.25 * i, quiv: 1 + 0.5 * i, ...both(14 + 5 * i, 14, -26 + 17 * i) };
          NAME.push([(i + 0.28) / 4, G(down)], [(i + 0.62) / 4, G(high)], [(i + 0.86) / 4, G(Object.assign({}, high, { wv: i * 2.4 + 2.9 }))]); } NAME.push([1, G(Object.assign({}, NAME[NAME.length - 1][1], { quiv: 3 }))]);
        const flinch = (o) => F.pose(4, [[0, G({})], [0.35, G(Object.assign({ wv: 1.4, swell: 0.5, quiv: 1.5 }, o))], [1, G({ wv: 3 })]]);
        const HEAP = bowed(F, { wv: 1.5, sink: 80, fold: 1.12, lean: 1.22, headPitch: 0.4, burst: 1, torn: 0.34 }, [24, 22, -9], [30, 8, -10], [0.5, 0.2, 0.8]);
        return {
          idle: drift(8, 4.2), ready: drift(8, 3), walk: drift(8, 1, { trail: 0.55, lean: 0.12, headPitch: 0 }), alert: F.pose(3, [[0, G({ wv: 0 })], [1, G({ wv: 0.4 })]]),
          line: run(24, 16, (u) => { const s = song(u); return { wv: u * 9, sink: -5 - 15 * s + 7 * S1(u, 0.84, 0.98), swell: s, quiv: 1.3 * s, lean: -0.09 * s, headPitch: -0.14 * s, ...both(11 + 21 * s, 4 + 7 * s, -36 + 32 * s) }; }),
          line2: run(24, 16, (u) => { const s = song(u), r = sin(u * 9.4) * s; return { wv: 9 + u * 9, sink: -5 - 24 * s + 7 * S1(u, 0.84, 0.98), swell: 0.45 * s, quiv: 2 * s, lean: -0.14 * s, sway: 6 * r, headYaw: 0.22 * r, headPitch: -0.32 * s, ...both(11 + 4 * s, 4 + 9 * s, -36 + 67 * s, [0.8, 0.1 * s - 0.5, -0.4]) }; }),
          gap: F.pose(5, [[0, G(Object.assign({}, OPEN, { ring: 0.62, ray: 0.7, sink: -8 }))], [0.2, G(OPEN)], [1, G(OPEN)]], { lin: true }),
          broke: F.pose(16, [[0, G({ wv: 0, sink: -10, quiv: 2, headPitch: -0.3, lean: -0.15, ...both(18, 2, -20) })], [0.2, G(FOLD)], [0.5, G(Object.assign({}, FOLD, { wv: 1.7, sink: 68 }))], [0.84, G(Object.assign({}, FOLD, { wv: 2.4 }))], [1, G({ wv: 3, sink: 24, fold: 0.45, lean: 0.4, headPitch: 0.3 })]]),
          naming: { n: 33, keys: NAME },
          answered: run(26, 13, (u) => ({ wv: u * 7, sink: -6 - 12 * u, swell: 0.3 * u, headPitch: -0.3 * S1(u, 0, 0.3), loose: S1(u, 0.02, 0.72) * 0.9 + 0.1 * u, apart: clamp((u - 0.28) / 0.64, 0, 1), ...both(11 + 9 * u, 5 + 6 * u, -36 + 18 * u) })),
          gone: F.pose(1, [[0, G({ wv: 7, loose: 1, apart: 1 })], [1, G({ wv: 7, loose: 1, apart: 1 })]]),
          flinchBack: flinch({ lean: -0.22, trail: -0.5, headPitch: -0.2 }), flinchL: flinch({ sway: -6, twC: 0.3, lean: -0.08 }), flinchR: flinch({ sway: 6, twC: -0.3, lean: -0.08 }),
          stagger: run(8, 8, (u) => { const s = sin(u * 2 * PI); return { wv: u * 2 * PI, sink: 8, fold: 0.22, lean: 0.24 + 0.03 * s, sway: 2 * s, headPitch: 0.35, ...both(8, 10, -36) }; }, { loop: true, period: 2.4 }),
          // struck down, all of it comes out at once ("all of that came out at once", Book One, l.6102): then an empty coat falls
          death: F.pose(22, [[0, G({ wv: 0, lean: -0.1 })], [0.12, G(Object.assign({}, OPEN, { headPitch: -0.3 }))], [0.24, G(Object.assign({}, OPEN, { headPitch: -0.3, burst: 0.06 }))], [0.5, G({ wv: 4, ring: 1, ray: 0.5, burst: 0.86, sink: 0, swell: 0.8, headPitch: -0.2, lean: -0.05, torn: 0.12, ...both(24, 2, -16) })], [0.55, G({ wv: 4.4, ring: 1, burst: 1, sink: 6, swell: 0.5, torn: 0.16, ...both(20, 3, -20) })], [0.84, G(HEAP)], [1, G(HEAP)]]),
        };
      },
      LT: { title: 'Where the Dirge was', lead: 'There is nobody here. There are threads in the grass that will not lie still.', empty: 'There are threads in the grass, and nothing else.', label: 'Where the Dirge was (search)' } });
  }

  // ================================================================ the Chord-Warden: "A marble choirmaster" (js/data.js)
  {
    const W0 = 81, H0 = 190, CX = 38, STAFF = [8.5, 81];
    const J = { root: [38, 100], neck: [38, 52], shR: [18, 65], shL: [58, 65], elbowR: [14, 90], elbowL: [69, 90], handR: [8.5, 81], handL: [72, 103], hipR: [27, 102], hipL: [51, 102], kneeR: [26, 144], kneeL: [52, 144], ankleR: [25, 184], ankleL: [53, 184] };
    let B = null;
    const PIECES = {};
    function touch(m) {
      B = bench(m, CX, H0); const { cut, at, near, own, deep } = B, mark = (x, y) => Math.hypot(x - 72.5, y - 104.5) < 7 && x > 66;
      own((x, y) => {
        if (y < 51.5 && x > 24 && x < 51) return y < 37.5 ? 'head' : 'face'; if (y > 73.5 && y < 88 && x < 14) return null;   // (the fist is a part of its own, below)
        if (y >= 111 && y < 172 && x < 20 - (y - 111) * 0.11) return null;
        if (x < 20.6 && y < 111) return y < 86 && x > 9.5 ? 'armUR' : null; if (x > (y < 77 ? 55.6 : 54.6) && y < (x < 61.5 ? 101 : 125)) return y < 97 || x < 58 ? 'armUL' : null;
        if (y < 102) return y > 77 + (x - 38) * 0.42 ? 'torsoB' : 'torso'; const s = x < 34 ? 'legR' : x > 44 ? 'legL' : 'robe'; return s === 'robe' ? s : y > 147 + (x - (s === 'legR' ? 25 : 53)) * 0.5 ? s + '2' : s;
      });
      // under the arms the painting is black shadow; with an arm away that would be the colour of the whole flank, so the robe's own side is carried up from lower down
      { const t = ['torso', 'torsoB'].map((n) => m.parts.findIndex((P) => P.name === n)); for (let Y = 74 * m.K; Y < 102 * m.K; Y++) for (let X = 0; X < m.W0; X++) { const i = Y * m.W + X, x = X / m.K, v = m.data[i] & 255; if (t.includes(m.owner[i]) && ((x < 24 && v < 74) || x > 52 || (x > 50 && v < 74))) { const q = near(x < 38 ? x - 4 : x + 6, Y / m.K + 46, 38); if (q) m.data[i] = q; } } }
      const half = (y) => (y < 60 ? 17 : y < 102 ? 20 : 20 + (y - 102) * 0.055), oval = (x, y, k) => half(y) * k * Math.sqrt(Math.max(0.04, 1 - Math.min(1, Math.abs((x - CX) / (half(y) + 3))) ** 2.6)), foot = (x, y) => (y < 176 ? 0 : 3.5);
      deep(/^(torso|torsoB|robe|leg.*)$/, (x, y) => oval(x, y, y < 102 ? 0.74 : 0.7) + foot(x, y)); deep(/^(head|face)$/, (x, y) => (y < 38 ? 11.5 : 9) * Math.sqrt(Math.max(0.05, 1 - ((x - 37.5) / (y < 38 ? 12.5 : 9)) ** 2)) * (y < 24 ? 0.35 + 0.65 * Math.sqrt(clamp((y - 16) / 8, 0, 1)) : 1)); deep(/^armU/, (x, y) => { const a = x < 38 ? 12 + (y - 65) * 0.02 : 59 + (y - 62) * 0.31; return 8 * Math.sqrt(Math.max(0.06, 1 - ((x - a) / 10) ** 2)); });
      for (const P of m.parts) if (!P.off) P.o = /^face$/.test(P.name) ? { back: 'from', from: [35, 106, 43, 140] } : { back: 'mirror' };
      // the staff is one bar of metal, whole behind the fist
      const st = m.parts.findIndex((P) => P.name === 'over-weapon0'), so = m.parts[st].off; for (let Y = Math.floor(72 * m.K); Y < 89 * m.K; Y++) for (let X = 7 * m.K; X < 12.4 * m.K; X++) { const i = Y * m.W + X + so, j = Math.floor((61 + ((Y / m.K) % 10)) * m.K) * m.W + X + so; if (m.owner[j] === st) { m.owner[i] = st; m.al[i] = 1; m.data[i] = m.data[j]; m.thick[i] = m.thick[j]; } }
      // the robe itself, whole, under the two halves that go with its legs: what is left standing when one of them strides out
      cut('robeIn', 40, 74, [20, 0], (x, y) => { x += 18; y += 100; const c = near(x, y, 38); return c ? [c, oval(x, y, 0.66)] : null; });
      // fists shut about the staff, right as painted, left its likeness; the sleeves that hang from them; and forearms, which the painting has pointing at you
      const fist = (x, y) => { const X = x + 3, Y = y + 73, c = at(X, Y); return c && (x > 0.8 || y > 3) ? [c, 2.2 + 3.4 * Math.sqrt(Math.max(0, 1 - ((x - 5.5) / 6) ** 2))] : null; }; cut('fistR', 11, 14.5, [5.5, 8], fist); cut('fistL', 11, 14.5, [5.5, 8], (x, y) => fist(11 - x, y));
      cut('drapeR', 18, 36, [6, 5], (x, y) => { x += 2.5; y += 76; const c = at(x, y); return c && x < 20.6 && (y > 88 || x > 13.6 || (y > 82 && x > 9)) ? [c, 3.4 * Math.sqrt(Math.max(0.08, 1 - ((x - 11.5) / 10) ** 2))] : null; });
      cut('drapeL', 20, 29, [12, 7], (x, y) => { x += 60; y += 96; const c = at(x, y); return c && x > 61.4 ? [mark(x, y) && (c & 255) > 70 ? rgb(38, 33, 31) : c, 3.2 * Math.sqrt(Math.max(0.08, 1 - ((x - 69.5) / 10) ** 2))] : null; });
      cut('handL', 14, 14, [7, 6.5], (x, y) => { x += 65.5; y += 97.5; const c = at(x, y); return c && mark(x, y) && ((c & 255) > 62 || Math.hypot(x - 72.5, y - 104) < 4) ? [c, 3.4 * Math.sqrt(Math.max(0.1, 1 - ((x - 72.5) / 7) ** 2))] : null; });
      const fore = (n, s) => cut(n, 15, 30, [7.5, 1], (x, y) => { const a = (y - 1) / 28, b = (x - 7.5) * s, w = 6 + 1.2 * a; if (Math.abs(b) > w || y > 29.2 + 0.5 * sin(x)) return null; const c = near(62.5 + 7 * a + b * 0.95, 75 + 19 * a - b * 0.3, 64 + 6 * a); return c ? [c, w * Math.sqrt(Math.max(0.05, 1 - (b / (w + 0.3)) ** 2))] : null; }); fore('foreR', -1); fore('foreL', 1);
      // and the robe's sides go on up behind the arms, to the shoulder
      for (const [n, x0] of [['sideR', 16.5], ['sideL', 52]]) cut(n, 7, 32, [3.5, 0], (x, y) => { const c = near(x + x0, y + 118, 38); return c ? [dim(c, 0.72), 6.5 * Math.sqrt(Math.max(0.1, 1 - ((x - 3.5) / 4.6) ** 2))] : null; });
      // where the arm broke: pale stone, never cut by any mason
      cut('stump', 13, 9, [6.5, 2], (x, y, X, Y) => { const e = 5 + 1.9 * sin(x * 0.9 + 0.6) + 0.7 * sin(x * 2.6), w = 6; if (y > e || Math.abs(x - 6.5) > w) return null; const l = 0.72 + 0.34 * noise(X >> 1, Y >> 1) - (y < 1.5 ? 0.3 : 0); return [rgb(182 * l, 173 * l, 162 * l), 5.4 * Math.sqrt(Math.max(0.05, 1 - ((x - 6.5) / 6.4) ** 2))]; });
      cut('crack', 9, 17, [4.5, 8], (x, y) => { x *= 1.45; const a = 6 + 2.6 * sin(y * 0.9) + 1.1 * sin(y * 2.3), b = 9 + 0.8 * (y - 9), d = Math.min(Math.abs(x - a), y > 9 ? Math.abs(x - b) : 9, y < 8 ? Math.abs(x - 2 - y * 0.55) : 9); return d < 0.62 ? [rgb(18, 14, 12), 1] : d < 1.15 ? [rgb(222, 214, 204), 0.8] : null; });
      cut('mouth', 6, 7, [3, 3.5], (x, y) => { const r = Math.hypot((x - 3) / 2.3, (y - 3.5) / 3.1); return r > 1 ? null : [r > 0.8 ? rgb(58, 48, 44) : rgb(9, 7, 7), 1]; });
    }
    // where each piece comes to rest: its middle on the painting; [to its left, forward, up] on the floor; how far it has turned (tipped forward, rolled to its left, spun); and when it falls
    const FALLS = [['staff', [8.5, 95], [-44, 32, 4], [0, -1.53, 0.2], 0.06, 0.34], ['armR', [12, 88], [-36, 30, 6], [1.2, -1.2, 0], 0.06, 0.3], ['head', [38, 35], [25, 42, 11], [1.9, 0.7, 0.4], 0.24, 0.55], ['armL', [62, 82], [44, 12, 7], [-0.9, 1.35, 0.3], 0.34, 0.62], ['torso', [38, 68], [-14, 24, 13], [1.35, -0.55, 0.2], 0.4, 0.7], ['torsoB', [38, 90], [16, 12, 15], [0.5, 1.1, 0.3], 0.52, 0.76], ['legR', [25, 126], [-31, 4, 10], [-0.25, -1.3, 0], 0.6, 0.86], ['legL', [53, 126], [36, -6, 11], [0.3, 1.25, 0], 0.64, 0.9], ['robe', [38, 135], [1, -10, 12], [-1.15, 0.1, 0.2], 0.68, 0.94], ['legR2', [24, 168], [-19, 5, 20], [0, -0.12, 0.1], 0.6, 0.7], ['legL2', [54, 168], [20, 2, 20], [0.05, 0.16, -0.1], 0.64, 0.74]];
    function bones(T, P, c) {
      const { K, add, sub, mv, mm, rx, rz, fromTo, nrm, J: Q } = c, V = B.V, put = (n, R, at, j0) => { const q = B.CUT[n]; if (q || j0) T[n] = { R, c: at, j0: j0 || q.j0 }; }, tor = T.torso, broken = (P.br || 0) >= 0.5, near1 = (a, b, u) => mix(a, b, u), arm = {}, len = { R: [29 * K, 28 * K], L: [30 * K, 28 * K] };
      // the elbow of an arm from here to there (wide: how far it is put out to the side, so that no sleeve hangs before its face)
      const bent = (a, b, [p, q], pole) => { const d = sub(b, a), l = Math.hypot(...d) || 1, n = d.map((v) => v / l), m = clamp(l, 1, (p + q) * 0.999), x = (p * p - q * q + m * m) / (2 * m), h = Math.sqrt(Math.max(0, p * p - x * x)), t = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], o = nrm(pole.map((v, i) => v - n[i] * t)); return a.map((v, i) => v + n[i] * x + o[i] * h); };
      const D = [0, 0, -1], fall = P.fall || 0, off = P.off || 0;
      for (const k of ['R', 'L']) { const sh = placed(c, tor, V(...J['sh' + k])), v = (a, b) => sub(Q[b + k], Q[a + k]).map((q) => q * K), e0 = add(sh, v('sh', 'elbow')), hd = add(e0, v('elbow', 'hand')), el = (P.wide || 0) > 0 ? bent(sh, hd, len[k], nrm(mix([k === 'R' ? -0.45 : 0.45, 0.3, -0.84], [k === 'R' ? -1 : 1, -0.25, 0.1], P.wide))) : e0, rest = sub(V(...J['elbow' + k]), V(...J['sh' + k])), up = clamp((hd[2] - sh[2]) / (22 * K), 0, 1); arm[k] = { sh, el, hd };
        put('armU' + k, fromTo(rest, sub(el, sh)), sh, V(...J['sh' + k])); if (k === 'R' && broken) continue; const RF = fromTo(D, sub(hd, el)); put('fore' + k, RF, el); put('drape' + k, tor.R, add(near1(hd, near1(el, hd, 0.12), up), mv(tor.R, [0, -9 * up * K, 0]))); }
      const W = T.weapon; if (W && c.wp) { const s = (c.wp.slide || 0) * K, d = c.wp.d, flat = [0, d[1], d[2]]; if (Math.hypot(d[1], d[2]) > 0.2) W.R = mm(fromTo(flat, d), fromTo([0, 0, 1], flat));   // (the tines keep their flat to whoever it faces, up or down)
        W.c = add(arm.R.hd, [d[0] * s, d[1] * s, d[2] * s]); const shiver = (P.shv || 0); if (shiver) W.R = mm(W.R, ry(shiver)); }
      const grip = W ? W.R : tor.R; if (!broken) put('fistR', W ? mm(grip, ry(-(P.shv || 0))) : grip, arm.R.hd); if ((P.sign || 0) >= 0.5 && W) put('fistL', mm(grip, ry(-(P.shv || 0))), arm.L.hd); else put('handL', mm(tor.R, fromTo([-3, 0, -13], sub(arm.L.hd, arm.L.el).map((q, i) => (i === 1 ? q * 0.4 : q)))), arm.L.hd);
      if (broken) { const U = T.armUR; put('stump', U.R, add(U.c, mv(U.R, sub(V(15, 85), U.j0)))); } else if ((P.crk || 0) >= 0.5) { const U = T.armUR; put('crack', U.R, add(U.c, mv(U.R, add(sub(V(17, 71), U.j0), [0, 8.2 * K, 0])))); }
      for (const [n, x] of [['sideR', 20], ['sideL', 55.5]]) T[n] = { R: tor.R, c: placed(c, tor, V(x, 72)), j0: B.CUT[n].j0 };
      T.torsoB = T.torso; T.face = T.head; T.robe = T.pelvis; T.robeIn = Object.assign({}, T.pelvis, { c: placed(c, T.pelvis, V(38, 100)), j0: B.CUT.robeIn.j0 }); T.legR = T.legR2 = T.thighR; T.legL = T.legL2 = T.thighL;
      if ((P.mouth || 0) >= 0.5) put('mouth', T.head.R, placed(c, T.head, add(V(37.6, 45.2), [0, 8.6 * K, 0])));
      // it comes down in pieces; the arm with the fork can come down before the rest (off)
      const drop = (names, mid, to, turn, u) => { if (u <= 0) return; const lead = T[names[0]]; if (!lead) return; const at = B.CUT[names[0]] ? lead.c : placed(c, lead, V(...mid)), z = at[2] + (to[2] * K - at[2]) * u * u, G = [at[0] + (to[0] * K - at[0]) * u, at[1] + (to[1] * K - at[1]) * u, z], R = mm(rz(turn[2] * u), mm(ry(turn[1] * u), rx(turn[0] * u)));
        for (const n of names) if (T[n]) { const t = T[n]; T[n] = { R: mm(R, t.R), c: add(G, mv(R, sub(t.c, at))), j0: t.j0 }; } };
      const NAMES = { staff: ['weapon'], armR: ['armUR', 'foreR', 'fistR', 'drapeR', 'stump', 'crack'], armL: ['armUL', 'foreL', 'handL', 'fistL', 'drapeL'], head: ['head', 'face', 'mouth'] };
      if (off > 0 && !fall) { drop(['weapon'], [8.5, 95], [-44, 32, 4], [0, -1.53, 0.2], clamp(off * 1.05, 0, 1)); drop(['foreR', 'fistR', 'drapeR'], [10, 92], [-30, 20, 6], [1.3, -1.1, 0], clamp(off * 1.2, 0, 1)); if (off > 0.02) { const U = T.armUR; put('stump', U.R, add(U.c, mv(U.R, sub(V(15, 85), U.j0)))); } }
      if (fall > 0) { for (const [n, mid, to, turn, a, b] of FALLS) drop(NAMES[n] || [n], mid, to, turn, clamp((fall - a) / (b - a), 0, 1)); if (fall > 0.38) { delete T.sideL; delete T.sideR; } if (fall > 0.55) delete T.robeIn; }
    }
    const worn = (e) => (e.m225b || e.m225c >= 3 ? 'Br' : e.m225c > 0 ? 'Cr' : '');
    const F0 = make({ key: 'warden', sprite: 'warden', w: W0, h: H0, cx: CX, J, hipZ: 82, grip: [...STAFF, 8.5, 20], sits: true, die: 3, faces: true, step: 0, stride: 0.2, num: ['fall', 'off', 'mouth', 'shv', 'crk', 'br', 'wide'], barrel: {},
      parts: [['torso', 'torso', [[38, 10, 38, 180, 20]], { cap: 14 }], ['armUR', 'armUR', [[18, 65, 12, 100, 8]], { cap: 8 }], ['armUL', 'armUL', [[58, 65, 72, 110, 8]], { cap: 8 }]], ghosts: [],
      over: [['weapon', [[2.7, 3, 2.8, 30, 2.9], [12.4, 3, 12.8, 30, 3.1], [3.4, 31, 8, 35, 2.8], [12.6, 31, 8, 35, 2.8], [8, 36, 8.4, 43, 3], [8.8, 47, 8.8, 47, 5.2], [9, 52, 9, 57, 3.4], [9.2, 58, 9.6, 73, 2.6], [10, 88, 10.3, 170, 2.7], [10.2, 128, 10.2, 128, 3.4], [10.4, 172, 10.4, 184, 4]]]].concat(PAGES(1)), touch,
      rig: { bones }, states: { Cr: { crk: 1 }, Br: { br: 1, gone: 1 } }, state: (e) => (e.dead ? '' : worn(e)),
      guard: (F) => {
        F.LR[0] = 29; F.LR[1] = 28; F.LL[0] = 30; F.LL[1] = 28;   // (its forearms point at you in the painting: these are their lengths)
        const q = { twC: 0, lean: 0, headPitch: 0, legL: { a: 0, k: 0, f: 0 }, legR: { a: 0, k: 0, f: 0 }, wpn: F.HOLD(F.R(0, 17, 0), F.D0, 0, [-0.35, -0.75, -0.55]), armL: F.LEFT(F.L(0, 13, 0), [0.5, -0.75, -0.4]) }; Object.assign(F.STILL, q); return q;
      },
      walk: (F) => ({ wpn: F.READY.wpn, armL: F.READY.armL }),
      moves(F) {
        const { G, TWO } = F, legs = (a, b) => ({ legL: { a, k: 0, f: 0 }, legR: { a: b, k: 0, f: 0 } }), hard = (n, keys, x) => Object.assign({ n, lin: true, keys }, x || {}), one = (q) => hard(1, [[0, q], [1, q]]), OUTR = [-1, 0.1, -0.35], OUTL = [1, 0.1, -0.35];
        const held = (...list) => { const n = list.length, keys = []; list.forEach((q, i) => keys.push([n > 1 ? i / (n - 1) : 0, q])); return hard(n, keys); };   // one picture after another, and nothing between
        const Q = G({}), stride = (s) => { const f = (a, b, o) => G(Object.assign(s > 0 ? legs(a, b) : legs(b, a), o)); return [Q, f(0.22, 0, { sway: -2.5 * s, twC: 0.05 * s }), f(0.27, 0, { fwd: 5, lean: 0.05, sway: 1.5 * s }), f(0.27, 0, { fwd: 5, lean: 0.05, sway: 1.5 * s }), f(0.1, 0, { fwd: 2, sway: 1 * s }), Q]; };
        // the fork goes up: from its side, across, over its head, and then the tines come forward over yours
        const T2 = (M, d, s, g) => Object.assign({ sign: 1 }, TWO(M, d, s, g, OUTL, OUTR)), UP0 = G({ wpn: F.HOLD(F.SR(-9, 20, 4), [0.05, 0.05, 1], -8, OUTR), armL: F.LEFT(F.SL(2, 20, -30), OUTL) });
        const UP1 = G({ ...T2(F.SR(-3, 24, 18), [0.28, 0.02, 0.96], -22, 13), lean: -0.03, headPitch: -0.02, wide: 0.6 }), UP2 = G({ ...T2(F.SR(13, 14, 43), [0.66, 0, 0.74], -36, 12), lean: -0.05, headPitch: -0.06, wide: 1 }), UP3 = G({ ...T2(F.SR(16, 12, 46), [0.48, 0.5, 0.7], -38, 12), lean: -0.07, headPitch: 0.04, wide: 1 }), TOP = G({ ...T2(F.SR(17, 14, 48), [0.24, 0.72, 0.64], -34, 12), lean: -0.09, headPitch: 0.1, wide: 1 });
        // straight down, at its right side: the shaft stands clear of its head, and the tines on the floor clear of its robe
        const OVER = G({ ...T2(F.SR(2, 36, 18), [-0.04, 0.98, -0.2], -10, -13), twC: 0.25, lean: 0.08, fwd: 3, headPitch: 0.1, wide: 0.7, ...legs(0.1, 0) }), DOWN = G({ ...T2(F.SR(-13, 27, -38), [-0.07, 0.1, -0.99], 10, -15), twC: 0.55, sway: -6, lean: 0.24, fwd: 6, headPitch: 0.12, headYaw: -0.3, wide: 0.45, ...legs(0.16, 0) });
        const hum = (k) => Object.assign({}, DOWN, { mouth: 1, shv: k }), jolt = (o) => G(o), HIT = jolt({ twC: -0.07, sway: 1.4 });
        const RING = []; for (let i = 0; i < 15; i++) RING.push(hum((i % 2 ? -1 : 1) * (i < 9 ? 0.016 + 0.0045 * i : Math.max(0, 0.052 - 0.012 * (i - 8)))));   // it hums louder until the note goes out (0.8 s of 1.4), and dies away
        const w1 = stride(1), w2 = stride(-1), WALK = []; w1.slice(1, 5).concat(w2.slice(1, 5)).forEach((q, i) => WALK.push([i / 8, q])); WALK.push([1, w1[1]]);
        const M = {
          still: one(Q), idle: one(Q), ready: one(Q), alert: one(Q), stagger: one(Q), flinchBack: one(Q), flinchL: one(Q), flinchR: one(Q),
          step: held(...w1), stepL: held(...w2), walk: hard(8, WALK, { loop: true }),
          turn: held(G({ turn: -0.7 }), G({ turn: -0.7, twC: 0.3, headYaw: 0.35 }), G({ turn: -0.12, twC: 0.1 }), Q), turnR: held(G({ turn: 0.7 }), G({ turn: 0.7, twC: -0.3, headYaw: -0.35 }), G({ turn: 0.12, twC: -0.1 }), Q),
          lift: hard(9, [[0, Q], [0.18, UP0], [0.4, UP1], [0.66, UP2], [0.84, UP3], [1, TOP]]),
          drive: hard(6, [[0, TOP], [0.3, OVER], [0.6, DOWN], [1, DOWN]]),
          ring: held(...RING),
          rise: hard(7, [[0, DOWN], [0.4, G({ ...T2(F.SR(10, 28, -12), [-0.1, 0.9, 0.35], -8, -13), twC: 0.2, lean: 0.08, wide: 0.5 })], [0.75, UP1], [1, Q]]),
          chip: held(Q, HIT, HIT, Q), breaks: hard(9, [[0, HIT], [0.12, Q], [0.75, G({ off: 1 })], [1, G({ off: 1 })]]),
          death: hard(24, [[0, HIT], [0.05, G({ fall: 0.05 })], [1, G({ fall: 1 })]]),
        };
        return M;
      },
      onDeath: (g, e) => { const w = e ? worn(e) : ''; if (w) g.m203as = 'death' + w; },
      LT: { title: 'The Chord-Warden, in pieces', lead: 'You turn the marble over. There was nothing inside it. It is stone all the way through.', empty: 'There is nothing here but stone.', label: 'What was a Chord-Warden (search)' } });
    F0.MOVES.breaksBr = F0.MOVES.breaks;   // (it is still on when it breaks)
  }
})();
