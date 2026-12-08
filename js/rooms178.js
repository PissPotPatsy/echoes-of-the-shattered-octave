// ============================================================
//  rooms178 — Phase 178: the Scriptorium of the Silent Veil, roofless; and Tobit Dree's house at Stillwater.
//
//  1. THE SCRIPTORIUM (lib_scriptorium, js/libraries26.js; the Veil-house, the Mausoleum of Chords).
//     CANON (Book One, full manuscript):
//       4135 / 5678  Sable remembers it: "Cold stone, tallow, wet wool, and vinegar ... Fourteen desks. Mine was by the
//                    second window." (She remembers the House as it was. The player is told none of it by the room.)
//       5680         "the Veil-house itself stood with no roof on it and eleven hundred years of records rotting in its cellars"
//       6000         "an eleven-hundred-year-old Veil-house rotting in the trees behind them"
//     The owner chose (8 Dec 2026): roofless, with fourteen desks. So: the room is open to the sky (the engine's open-map
//     lighting, sky and weather: the map is made outdoor while this phase is on, its walls kept at 1.5 and no ceiling
//     drawn); broken rafters, a few beams still across, slates and plaster on the floor, leaves, moss and wet in the corners;
//     fourteen sloped desks in two rows by the windows (seven a row), damp, with what scribes leave behind (inkhorns, a
//     ledger swollen with damp, a stool on its side); the books (Phase 26's) kept under oiled canvas nailed over the shelves.
//     Sable's desk "by the second window" is marked by its place alone: the stool at it is the one still square to the desk.
//     The stoves are cold and rusted: nobody has lit them in years.
//  2. TOBIT DREE'S HOUSE (flume_landing, js/flume16.js). Canon: "The lockkeeper is bribable and sells the same information to
//     six parties" (Vol II); Phase 16: "He does his business on the porch, in the air, where he can see who is listening",
//     "I have a drawer of them. Do not ask about the drawer." The door stays shut by day, as before. At dusk he goes in; the
//     door opens to you while he is in; he sups at his table, sits with his ledger and his mug, goes to bed; at six he
//     rises, breakfasts and is on his porch again by a quarter to seven. Meals between six and eleven at night (the
//     owner's ruling): supper from half past six, breakfast at six. The house, its bed, stove, shelf of ledgers, lock gear on
//     pegs and the desk with the drawer of keys (look, never open) are [PROPOSED], as is every hour.
//  Heights, hours and every new line are [PROPOSED]. Switch: GFX.rooms178 (and GFX.lived160, which it follows): off gives the
//  game exactly as before. Nothing is saved; no random numbers; nothing by the wall clock.
// ============================================================
'use strict';

const ROOMS178 = (function () {
  if (typeof LIVED160 === 'undefined' || typeof ROOMS162 === 'undefined' || !ROOMS162 || typeof GameMap === 'undefined') return null;
  const L6 = LIVED160, R2 = ROOMS162, { ROOMS, ROLES, HOOKS, DRAW, PIECE, C, U } = L6, PI = Math.PI;
  const { hash, mul } = U;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('rooms178: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const on = () => { try { return L6.on() && (typeof GFX === 'undefined' || GFX.rooms178 !== false); } catch (e) { return false; } };
  const reachNow = () => { try { return typeof LIFE155 === 'undefined' || LIFE155.reachTime(); } catch (e) { return true; } };
  const crowdsOn = () => { try { return typeof PEOPLE148 === 'undefined' || !PEOPLE148.on || PEOPLE148.on(); } catch (e) { return true; } };
  const hourNow = () => (hasG() && Number.isFinite(+G.tod) ? +G.tod * 24 : 12);
  const SCR = 'lib_scriptorium', TOB = 'p178_tobit', LAND = 'flume_landing', PEL = 'p16f_pellam';

  // ---------------------------------------------------------------- the words
  const TX = {
    desk: S('A sloped desk, the lid warped by the rain. The ink has dried in the well.'),
    third: S('The third desk from the east end, on the north side. Someone sat here for years.'),
    stoveE: S('The east stove, rusted through and full of rainwater and leaves. Nobody has lit it in years.'),
    ledger: S('A ledger swollen to twice its thickness with damp. The pages have fused into one block of grey felt.'),
    sheet: S('A sloped desk, a sheet still pinned to it, gone to pulp.'),
    tarp: S('Oiled canvas, nailed along the wall over the shelves and lashed at the corners. Somebody meant these books kept dry.'),
    // Tobit Dree's house
    houseName: S('The Lockkeeper\'s House'),
    doorNight: S('The lockkeeper\'s door. A light under it.'),
    porchOut: S('The porch, and the basin beyond it'),
    stove: S('The stove: black iron, a kettle on the hob. He keeps it in all night.'),
    bed: S('A plain bed, made tight. The blanket is grey and smells of tar.'),
    bedAsleep: S('Tobit Dree, asleep, one hand under the pillow.'),
    table: S('A small table. A ledger lies open on it, and a ring where a mug stands every night.'),
    desk2: S('A clerk\'s desk, scarred by keys. One drawer, deep, and locked. The keys in it chime when the desk is bumped. Do not ask about the drawer.'),
    shelf: S('The lock register, the dues book, and the ledgers that are not shown to anybody.'),
    gear: S('Lock gear on pegs: a windlass handle, a boat-hook, a coil of chain, the oil-can, spare pins. A lockkeeper\'s whole trade, in order.'),
    oil: S('A cask of oil for the lock gears.'),
    lantern: S('The lockkeeper\'s lantern on its hook by his door.'),
  };

  // ============================================================ 1. THE SCRIPTORIUM
  const OPEN = 'p178_open', CEILZ = 1.5;   // (no texture of this name: the 3D view draws no ceiling, and the walls rise to ceilZ)
  const DESK_SPRITE = 'p178_desk', PILE_SPRITE = 'p178_pile';
  const DESK_X = [4.5, 6.0, 7.5, 9.0, 10.5, 12.0, 13.5], DESK_Y = [3.3, 5.6];   // fourteen: seven in each of two rows
  const SABLE = { x: 9.0, y: 3.3 };   // by the second window from the east end (window x 10.5 is the second; the desk nearest it, to the west)
  const WINDOWS_X = [14.5, 10.5, 4.5];

  // a window the book gives (js/rooms162.js reads BOOK per room): only while the phase is on
  Object.defineProperty(R2.BOOK, SCR, { configurable: true, enumerable: true, get: () => (on() ? { at: WINDOWS_X.map((x) => [x]) } : undefined) });
  // the room's kind and its cold stoves, by the switch (a roofless ruin is damp, not dusty; nobody has lit the stoves)
  { const R = ROOMS[SCR], kind0 = R.kind;
    Object.defineProperty(R, 'kind', { configurable: true, enumerable: true, get: () => (on() ? 'work' : kind0), set: () => { /* fixed */ } });
    Object.defineProperty(R, 'cold', { configurable: true, enumerable: true, get: () => on() });
  }

  function alias(name, src) { try { if (typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[src] && !Engine.sprites[name]) Engine.sprites[name] = Engine.sprites[src]; } catch (e) { warnOnce('alias', e); } }
  const nearEnt = (m, sprite, x, y) => m.entities.find((e) => e && e.kind === 'deco' && e.sprite === sprite && Math.abs(e.x - x) < 0.1 && Math.abs(e.y - y) < 0.1);

  // the map as it is while the phase is on, and as it was
  function applyScr(m, want) {
    if (!m || m.id !== SCR) return;
    if (want && !m._r178) {
      alias(DESK_SPRITE, 'table'); alias(PILE_SPRITE, 'bookpile');
      const o = { outdoor: m.outdoor, ceil: m.ceil, ceilZ: m.ceilZ, hadZ: Object.prototype.hasOwnProperty.call(m, 'ceilZ'), fogColor: m.fogColor, fogDist: m.fogDist, ents: [], sprites: [], labels: [], added: [] };
      m.outdoor = true; m.ceil = OPEN; m.ceilZ = CEILZ; m.fogColor = [64, 70, 66]; m.fogDist = 20;
      // the eight desks the library built stay where they are, drawn by this phase; six more go between them
      for (const e of m.entities) {
        if (!e || e.kind !== 'deco') continue;
        if (e.sprite === 'table') { o.sprites.push([e, 'table']); e.sprite = DESK_SPRITE; }
        else if (e.sprite === 'bookpile') { o.sprites.push([e, 'bookpile']); o.labels.push([e, e.label]); e.sprite = PILE_SPRITE; e.label = TX.ledger; }
      }
      const third = m.entities.find((e) => e && e.sprite === DESK_SPRITE && Math.abs(e.x - 7.5) < 0.1 && Math.abs(e.y - 3.3) < 0.1);
      if (third) { o.labels.push([third, third.label]); third.label = TX.desk; }
      const nowThird = m.entities.find((e) => e && e.sprite === DESK_SPRITE && Math.abs(e.x - 10.5) < 0.1 && Math.abs(e.y - 3.3) < 0.1);
      if (nowThird) { o.labels.push([nowThird, nowThird.label]); nowThird.label = TX.third; }
      for (const e of m.entities) if (e && e.kind === 'deco' && e.sprite === 'hearth' && /duty-scribe lit/.test(String(e.label || ''))) { o.labels.push([e, e.label]); e.label = TX.stoveE; }
      for (const y of DESK_Y) for (const x of DESK_X) {
        if (nearEnt(m, DESK_SPRITE, x, y)) continue;
        const e = m.add({ kind: 'deco', sprite: DESK_SPRITE, x, y, scale: 0.6, radius: 0.4, solid: true, label: y > 4 && x === 6 ? TX.sheet : TX.desk, transient: true, _r178: 1 });
        o.added.push(e);
      }
      Object.defineProperty(m, '_r178', { value: o, writable: true, configurable: true, enumerable: false });
    } else if (!want && m._r178) {
      const o = m._r178;
      m.outdoor = o.outdoor; m.ceil = o.ceil; m.fogColor = o.fogColor; m.fogDist = o.fogDist;
      if (o.hadZ) m.ceilZ = o.ceilZ; else delete m.ceilZ;
      for (const [e, s] of o.sprites) e.sprite = s;
      for (const [e, l] of o.labels) e.label = l;
      for (const e of o.added) { const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); }
      m._r178 = null;
    }
  }

  // the 3D pass is for rooms: this room is open to the sky and still a room
  { const en = L6.pass && L6.pass.enabled;
    if (en) L6.pass.enabled = function (F) { try { if (F && F.map && F.map._r178 && F.map._l160 && L6.on()) return true; } catch (e) { /* as before */ } return en.apply(this, arguments); };
  }

  // ---- the pieces
  const WET = { wood: [0.27, 0.2, 0.14], lid: [0.31, 0.235, 0.16], stain: [0.15, 0.14, 0.11], horn: [0.22, 0.15, 0.09], ink: [0.04, 0.04, 0.05], pulp: [0.62, 0.6, 0.5], moss: [0.16, 0.27, 0.13], mossD: [0.1, 0.18, 0.1], slate: [0.3, 0.32, 0.34], plaster: [0.55, 0.53, 0.47], rafter: [0.36, 0.29, 0.21], bleach: [0.62, 0.54, 0.4], canvas: [0.3, 0.3, 0.22] };
  const LEAF = [[0.5, 0.36, 0.18], [0.36, 0.26, 0.14], [0.6, 0.48, 0.26], [0.28, 0.3, 0.14]];

  // a scribe's sloped desk: the lid rises away from the writer (the high edge to the north, to the windows)
  DRAW.sdesk = function (M, p) {
    const hl = 0.6, hw = 0.28, x = p.x, y = p.y, lo = 0.46, hi = 0.62, col = WET.wood, lid = WET.lid;
    const zl = (yy) => lo + (hi - lo) * ((y + hw) - yy) / (2 * hw);
    M.quad([x - hl, y + hw, lo], [x + hl, y + hw, lo], [x + hl, y - hw, hi], [x - hl, y - hw, hi], [0, 0.27, 0.96], lid, 0, [[0, 0], [1.2, 0], [1.2, 0.56], [0, 0.56]]);
    M.quad([x - hl, y + hw, lo - 0.035], [x + hl, y + hw, lo - 0.035], [x + hl, y - hw, hi - 0.035], [x - hl, y - hw, hi - 0.035], [0, -0.27, -0.96], mul(col, 0.7), 0, [[0, 0], [1.2, 0], [1.2, 0.56], [0, 0.56]]);
    M.box(x - hl, y + hw - 0.035, lo - 0.035, x + hl, y + hw, lo + 0.035, mul(lid, 1.1), 0);                 // the pen-ledge along the low edge
    M.box(x - hl, y - hw, hi - 0.1, x + hl, y - hw + 0.03, hi + 0.005, col, 0);                              // the back board
    for (const sa of [-1, 1]) {
      M.box(x + sa * (hl - 0.02) - 0.015, y - hw, 0.12, x + sa * (hl - 0.02) + 0.015, y + hw, lo - 0.03, mul(col, 0.9), 0);   // the end boards
      M.box(x + sa * (hl - 0.05) - 0.025, y + hw - 0.05, 0, x + sa * (hl - 0.05) + 0.025, y + hw, lo - 0.035, mul(col, 0.85), 0);   // the front legs
      M.box(x + sa * (hl - 0.05) - 0.025, y - hw, 0, x + sa * (hl - 0.05) + 0.025, y - hw + 0.05, hi - 0.035, mul(col, 0.85), 0);   // the back legs
    }
    M.box(x - hl + 0.03, y - hw + 0.04, 0.15, x + hl - 0.03, y + hw - 0.04, 0.18, mul(col, 0.8), 0);       // the shelf under, for the books
    // the rain's stain on the lid, an inkhorn in its hole, a quill
    const k = p.k || 0;
    if (hash(k, 1, 178) < 0.8) { const sx = x - 0.3 + 0.5 * hash(k, 2, 178), sy = y - 0.12 + 0.2 * hash(k, 3, 178); M.quad([sx - 0.14, sy + 0.05, zl(sy + 0.05) + 0.002], [sx + 0.14, sy + 0.05, zl(sy + 0.05) + 0.002], [sx + 0.14, sy - 0.05, zl(sy - 0.05) + 0.002], [sx - 0.14, sy - 0.05, zl(sy - 0.05) + 0.002], [0, 0.27, 0.96], WET.stain, 7, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    if (!p.pile && hash(k, 4, 178) < 0.75) {
      const hx = x + hl - 0.14, hy = y - hw + 0.1, z = zl(hy);
      M.box(hx - 0.022, hy - 0.022, z, hx + 0.022, hy + 0.022, z + 0.055, WET.horn, 2); M.box(hx - 0.012, hy - 0.012, z + 0.055, hx + 0.012, hy + 0.012, z + 0.08, mul(WET.horn, 1.2), 2); M.box(hx - 0.016, hy - 0.016, z + 0.052, hx + 0.016, hy + 0.016, z + 0.056, WET.ink, 7);
    }
    if (hash(k, 5, 178) < 0.45) { const qx = x - 0.05 + 0.2 * hash(k, 6, 178), qy = y + 0.08; M.box(qx, qy, zl(qy) + 0.002, qx + 0.17, qy + 0.012, zl(qy) + 0.014, [0.62, 0.6, 0.52], 2); }
    if (p.sheet) { const sx = x - 0.1, sy = y - 0.02; M.quad([sx - 0.14, sy + 0.1, zl(sy + 0.1) + 0.003], [sx + 0.14, sy + 0.1, zl(sy + 0.1) + 0.003], [sx + 0.14, sy - 0.1, zl(sy - 0.1) + 0.003], [sx - 0.14, sy - 0.1, zl(sy - 0.1) + 0.003], [0, 0.27, 0.96], WET.pulp, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    if (p.pile) {   // the ledger swollen with damp: a block of felted pages in a green-black cover
      const bx = x - 0.05, by = y, z = zl(by);
      M.box(bx - 0.13, by - 0.1, z, bx + 0.13, by + 0.1, z + 0.045, [0.12, 0.18, 0.14], 1);
      M.box(bx - 0.12, by - 0.09, z + 0.045, bx + 0.125, by + 0.095, z + 0.11, [0.46, 0.45, 0.38], 1);
      M.box(bx - 0.1, by - 0.07, z + 0.11, bx + 0.1, by + 0.075, z + 0.125, [0.4, 0.4, 0.33], 1);
      M.box(bx + 0.13, by - 0.04, z + 0.01, bx + 0.19, by + 0.04, z + 0.05, [0.1, 0.16, 0.12], 1);
    }
  };
  // a stool on its side, as it fell
  function tipStool(M, x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang), at = (a, b) => [x + c * a - s * b, y + s * a + c * b];
    const bx = (a0, a1, b0, b1, z0, z1, col) => { const p = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); M.box(Math.min(...xs), Math.min(...ys), z0, Math.max(...xs), Math.max(...ys), z1, col, 0); };
    bx(-0.015, 0.015, -0.085, 0.085, 0, 0.17, mul(WET.wood, 1.1));                     // the seat, standing on its edge
    for (const b of [-0.06, 0.06]) for (const z of [0.03, 0.14]) bx(0.015, 0.25, b - 0.014, b + 0.014, z - 0.014, z + 0.014, mul(WET.wood, 0.9));   // the legs, level
  }
  // broken rafters, a few beams across, a fallen beam on the floor, slates and plaster, leaves, moss, wet
  function openAbove(m, M, g) {
    const zp = CEILZ, zt = 2.72, a0 = g.a0, a1 = g.a1, b0 = g.b0, b1 = g.b1, bm = g.bm, seed = U.hashStr(m.id);
    const beam = R2.beam3, P = g.pt;
    const rise = (b) => zp + 0.06 + (zt - zp - 0.06) * Math.min(1, Math.abs(b - (b < bm ? b0 - 0.25 : b1 + 0.25)) / (bm - b0 + 0.25));
    // the wall-plates along the tops of the long walls, broken here and there
    for (const [yy, s] of [[b0 - 0.4, 0], [b1 + 0.4, 1]]) {
      let a = a0 - 0.2; for (let k = 0; a < a1 + 0.1; k++) {
        const L = 0.8 + 2.2 * hash(k, s, seed), gap = hash(k, 7 + s, seed) < 0.35 ? 0.5 + 0.9 * hash(k, 9 + s, seed) : 0;
        if (gap === 0 || hash(k, 11, seed) < 0.6) M.box(a, yy - 0.15, zp, Math.min(a1 + 0.2, a + L), yy + 0.15, zp + 0.12, mul(WET.rafter, 0.95), 0);
        a += L + gap;
      }
    }
    // the rafters, pair by pair, each broken at its own length
    for (let a = a0 + 0.3, k = 0; a < a1 - 0.1; a += 0.9, k++) {
      for (const s of [0, 1]) {
        const h = hash(k, 20 + s, seed), keep = a > a1 - 3.2 ? 0.55 + 0.45 * h : h < 0.28 ? 0 : h < 0.7 ? 0.12 + 0.35 * hash(k, 30 + s, seed) : 0.5 + 0.5 * hash(k, 40 + s, seed);
        if (keep < 0.08) continue;
        const bf = s ? b1 + 0.25 : b0 - 0.25, jit = (hash(k, 50 + s, seed) - 0.5) * 0.08, tip = bf + (bm - bf) * Math.min(1, keep);
        beam(M, P(a + jit, bf, zp + 0.05), P(a + jit, tip, zp + 0.05 + (zt - zp - 0.05) * Math.min(1, keep)), 0.09, 0.1, mul(WET.rafter, 0.85 + 0.3 * hash(k, 3, seed)), 0);
        if (keep < 0.95) { const z0 = zp + 0.05 + (zt - zp - 0.05) * keep; beam(M, P(a + jit, tip, z0), P(a + jit + 0.03, tip + (bm - bf) * 0.07, z0 + 0.05), 0.045, 0.05, WET.bleach, 0); }   // the splintered end, pale
      }
    }
    // the ridge, in three pieces
    for (const [r0, r1] of [[a1 - 3.6, a1 - 0.3], [a0 + 5.8, a0 + 7.4], [a0 + 0.2, a0 + 1.1]]) beam(M, P(r0, bm, zt - 0.02), P(r1, bm, zt - 0.02), 0.11, 0.11, WET.rafter, 0);
    // the tie-beams across the room: three whole, the rest stubs from one wall or both
    for (let a = a0 + 0.9, k = 0; a < a1 - 0.5; a += 1.8, k++) {
      const whole = k === 1 || k === 4 || k === 7, h = hash(k, 60, seed);
      if (whole) { beam(M, P(a, b0 - 0.3, zp - 0.02), P(a, b1 + 0.3, zp - 0.02), 0.14, 0.16, mul(WET.rafter, 1.05), 0); if (k !== 4) beam(M, P(a, bm - 1.1, zp + 0.55), P(a, bm + 1.1, zp + 0.55), 0.07, 0.08, WET.rafter, 0); continue; }
      if (h < 0.2) continue;
      const l0 = 0.5 + 1.4 * hash(k, 61, seed), l1 = h > 0.55 ? 0.4 + 1.2 * hash(k, 62, seed) : 0;
      beam(M, P(a, b0 - 0.3, zp - 0.02), P(a, b0 - 0.3 + l0, zp - 0.02), 0.14, 0.16, mul(WET.rafter, 1.05), 0);
      beam(M, P(a, b0 - 0.3 + l0, zp - 0.02), P(a, b0 - 0.3 + l0 + 0.1, zp - 0.05), 0.12, 0.13, WET.bleach, 0);
      if (l1) { beam(M, P(a, b1 + 0.3, zp - 0.02), P(a, b1 + 0.3 - l1, zp - 0.02), 0.14, 0.16, mul(WET.rafter, 1.05), 0); beam(M, P(a, b1 + 0.3 - l1, zp - 0.02), P(a, b1 + 0.3 - l1 - 0.1, zp - 0.05), 0.12, 0.13, WET.bleach, 0); }
    }
    // a beam that came down, lying along the east end with one end on the cold stove
    beam(M, P(a1 - 0.62, b0 + 0.5, 0.11), P(a1 - 0.7, b1 - 1.15, 0.12), 0.17, 0.2, mul(WET.rafter, 1.1), 0);
    beam(M, P(a1 - 0.7, b1 - 1.15, 0.12), P(a1 - 0.74, b1 - 1.0, 0.13), 0.12, 0.14, WET.bleach, 0);
  }
  // slates and plaster, leaves, moss, wet
  function litter(m, M, g, wins) {
    const seed = U.hashStr(m.id) + 5, a0 = g.a0, a1 = g.a1, b0 = g.b0, b1 = g.b1;
    const free = (x, y) => U.freeAt(m, x, y);
    // the roof came down in pieces: slates and plaster, most of it under where the rafters are gone
    for (let i = 0; i < 46; i++) {
      const x = a0 + 0.4 + (a1 - a0 - 0.8) * hash(i, 1, seed), y = b0 + 0.3 + (b1 - b0 - 0.6) * hash(i, 2, seed);
      if (!free(x, y) || Math.hypot(x - 8, y - 6.8) < 0.7) continue;
      const w = 0.04 + 0.08 * hash(i, 3, seed), d = 0.03 + 0.06 * hash(i, 4, seed), plaster = hash(i, 5, seed) < 0.35;
      M.box(x - w, y - d, 0, x + w, y + d, 0.012 + 0.014 * hash(i, 6, seed), plaster ? WET.plaster : WET.slate, 6);
    }
    // leaves drifted into the corners and under the windows, and blown in at the door
    const heaps = [[1.5, 1.5, 0.9], [15.4, 1.5, 0.8], [1.5, 6.4, 0.9], [15.4, 6.4, 0.7], [5.6, 6.5, 0.6], [11.2, 6.5, 0.7], [8.4, 6.2, 0.8], [14.6, 4.4, 0.5]];
    for (const w of wins) heaps.push([w.x + w.nx * 0.7, w.y + w.ny * 0.7, 0.55]);
    heaps.forEach(([hx, hy, r], j) => {
      for (let i = 0; i < 30; i++) {
        const a = hash(i, j, seed + 1) * 6.283, rr = r * Math.sqrt(hash(i, j + 20, seed + 2)), x = hx + Math.cos(a) * rr, y = hy + Math.sin(a) * rr * 0.8;
        if (!free(x, y)) continue;
        const w = 0.03 + 0.03 * hash(i, j, seed + 3), z = 0.002 + 0.006 * hash(i, j + 40, seed + 4);
        M.box(x - w, y - w * 0.7, z, x + w, y + w * 0.7, z + 0.004, LEAF[(i + j) % 4], 1, { bottom: false });
      }
    });
    // wet: darker patches of floor where the rain comes in (ragged, not round)
    const wet = [[5.2, 4.4, 0.9, 0.6], [11.3, 4.5, 1.1, 0.7], [8.8, 2.2, 0.8, 0.45], [13.2, 5.9, 0.7, 0.45], [3.0, 3.8, 0.6, 0.5]];
    wet.forEach(([x, y, rx, ry], i) => {
      const n = 14, pt = (k) => { const a = k / n * 6.283, r = 0.72 + 0.28 * hash(k % n, i, seed + 9); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 0.0035]; };
      for (let k = 0; k < n; k++) M.quad([x, y, 0.0035], pt(k), pt(k + 1), [x, y, 0.0035], [0, 0, 1], [0.15, 0.18, 0.19], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    });
    // moss and damp along the foot of the walls
    for (const [fy, ny] of [[b0, 1], [b1, -1]]) for (let a = a0 + 0.1, k = 0; a < a1 - 0.2; a += 0.35 + 0.5 * hash(k++, 70, seed)) {
      if (hash(k, 71, seed) < 0.45 || Math.abs(a - 8) < 0.6 && ny < 0) continue;
      const w = 0.12 + 0.3 * hash(k, 72, seed), h = 0.05 + 0.14 * hash(k, 73, seed);
      M.box(a, fy + (ny > 0 ? 0.0 : -0.035), 0, a + w, fy + (ny > 0 ? 0.035 : 0.0), h, hash(k, 74, seed) < 0.5 ? WET.moss : WET.mossD, 1);
    }
    // ivy over the wall-tops
    for (const [fy, ny] of [[b0, 1], [b1, -1]]) for (let k = 0; k < 11; k++) {
      const a = a0 + 0.8 + (a1 - a0 - 1.6) * hash(k, 80 + (ny > 0 ? 0 : 1), seed), len = 0.25 + 0.6 * hash(k, 82, seed);
      if (wins.some((w) => Math.abs(w.ny) > 0 && Math.abs(w.x - a) < 0.5 && Math.sign(w.ny) === ny)) continue;
      if (ny < 0 && Math.abs(a - 8.5) < 0.9) continue;
      M.box(a - 0.012, fy + (ny > 0 ? 0 : -0.03), CEILZ - len, a + 0.012, fy + (ny > 0 ? 0.03 : 0), CEILZ, WET.mossD, 1);
      for (let j = 0; j < 4; j++) { const z = CEILZ - len * (0.2 + 0.25 * j), s = 0.035 + 0.03 * hash(k, j + 90, seed); M.box(a - s, fy + (ny > 0 ? 0 : -0.04), z, a + s, fy + (ny > 0 ? 0.04 : 0), z + s * 1.4, j % 2 ? WET.moss : [0.2, 0.32, 0.14], 1); }
    }
  }
  // the canvas over a shelf: from the wall-top, sagging to a lashed edge in front of the shelf's top
  function tarp(M, p) {
    const side = p.side || 1, ax = p.ax ? 1 : 0, hl = (p.len || 1) / 2 + 0.12;
    const pt = (a, b, z) => (ax ? [p.x + side * (0.13 - b), p.y + a, z] : [p.x + a, p.y + side * (0.13 - b), z]);
    const zw = CEILZ - 0.08, zf = 1.06, bf = 0.62, col = WET.canvas;
    const n = ax ? [side * -0.5, 0, 0.85] : [0, side * -0.5, 0.85];
    M.quad(pt(-hl, 0, zw), pt(hl, 0, zw), pt(hl, bf, zf), pt(-hl, bf, zf), n, col, 1, [[0, 0], [2, 0], [2, 1], [0, 1]]);
    M.quad(pt(-hl, 0, zw - 0.02), pt(hl, 0, zw - 0.02), pt(hl, bf, zf - 0.02), pt(-hl, bf, zf - 0.02), [-n[0], -n[1], -0.85], mul(col, 0.7), 1, [[0, 0], [2, 0], [2, 1], [0, 1]]);
    // the hem hanging in front, wet and dark, and the lashings at the corners
    for (const s of [-1, 1]) { const q = pt(s * hl, bf, zf); M.box(q[0] - 0.012, q[1] - 0.012, zf - 0.12, q[0] + 0.012, q[1] + 0.012, zf, [0.2, 0.17, 0.12], 1); const w = pt(s * hl, 0, zw); M.box(w[0] - 0.02, w[1] - 0.02, zw - 0.02, w[0] + 0.02, w[1] + 0.02, zw + 0.02, C.iron, 4); }
    const h0 = pt(-hl, bf, zf), h1 = pt(hl, bf, zf); M.box(Math.min(h0[0], h1[0]) - 0.005, Math.min(h0[1], h1[1]) - 0.005, zf - 0.04, Math.max(h0[0], h1[0]) + 0.005, Math.max(h0[1], h1[1]) + 0.005, zf, mul(col, 0.6), 1);
  }

  function dressScr(m, R, M, all, things) {
    const g = R2.geom(m); if (!g) return;
    // everything this room has so far is wet: darker and a little cool (glass and fire as they were)
    for (let i = 0; i < M.a.length; i += 12) { const mt = M.a[i + 9]; if (mt === 3 || mt === 8 || mt >= 9) continue; M.a[i + 6] *= 0.74; M.a[i + 7] *= 0.78; M.a[i + 8] *= 0.76; }
    const wins = m._r162w || [];
    // the fourteen desks
    const desks = m.entities.filter((e) => e && e.kind === 'deco' && (e.sprite === DESK_SPRITE)).sort((a, b) => a.y - b.y || a.x - b.x);
    desks.forEach((e, i) => {
      const pile = m.entities.find((q) => q && q.sprite === PILE_SPRITE && Math.hypot(q.x - e.x, q.y - e.y) < 0.2);
      const piece = { t: 'sdesk', x: e.x, y: e.y, ax: 0, k: i, pile: !!pile, sheet: e.label === TX.sheet };
      DRAW.sdesk(M, piece); PIECE.set(e, piece); if (pile) PIECE.set(pile, piece);
      // the stool: Sable's square to its desk; the others pushed back, askew, or down on the floor
      const sx = e.x, sy = e.y + 0.62, h = hash(i, 8, 178), sable = Math.abs(e.x - SABLE.x) < 0.1 && Math.abs(e.y - SABLE.y) < 0.1;
      if (sable) DRAW.stool(M, { x: sx, y: e.y + 0.55, col: mul(WET.wood, 1.2) });
      else if (h < 0.3) DRAW.stool(M, { x: sx + 0.1 * (h - 0.15) * 6, y: e.y + 0.75, col: WET.wood });
      else if (h < 0.55) tipStool(M, sx + 0.1, e.y + 0.72, 1.2 + 3 * h);
      else if (h < 0.75) DRAW.stool(M, { x: sx - 0.28, y: e.y + 0.7 + 0.2 * h, col: WET.wood });
    });
    openAbove(m, M, g);
    litter(m, M, g, wins);
    for (const p of all) if (p.t === 'shelf') tarp(M, p);
  }

  // ============================================================ 2. TOBIT DREE'S HOUSE
  const TW = 10, TH = 8, DOOR_AT = [24, 7];
  ROOMS[TOB] = { kind: 'home', ceil: 1.95, beam: null, seats: 'none', household: true };
  ROLES[TOB] = { hours: [], stay: 1, fill: 0, looks: ['p16f_keeper'], set: 'p178tobit', id: PEL, name: null };   // (no one is seated by the household's own roles; Tobit is seated below)
  R2.house(TOB, { means: 'modest', shape: 'open', plate: 1.2, top: 1.95, finish: 'thatch', truss: 'collar', front: true, why: 'the lockkeeper\'s house at Stillwater: black-tarred board under reed thatch, one storey; windows to the water (eaves82)' });

  function buildTobit() {
    const m = new GameMap(TOB, TX.houseName, TW, TH, { floor: 't_wood', ceil: 't_wood', fogDist: 14, fogColor: [0, 0, 0], ambient: 0.3, music: 'inside', spawn: { x: 4.5, y: TH - 1.8, dir: -PI / 2 } });
    m.border('t_wood');
    m.set(4, TH - 1, DOOR({ portal: { map: LAND, x: 24.5, y: 8.35, dir: PI / 2 }, label: TX.porchOut }));
    m.deco('shelf', 2.0, 1.35, { radius: 0.2, scale: 1.0, label: TX.shelf });
    m.deco('table', 4.4, 1.95, { radius: 0.45, scale: 0.6, label: TX.table });
    m.deco('chair', 4.4, 2.65, { radius: 0.25, scale: 0.55 });
    m.deco('p46_desk', 6.8, 1.4, { radius: 0.4, scale: 0.7, label: TX.desk2 });
    m.deco('hearth', 8.35, 3.5, { radius: 0.3, scale: 0.8, glow: 0.7, label: TX.stove });
    m.deco('bed', 1.6, 4.6, { radius: 0.35, scale: 0.7, label: TX.bed });
    m.deco('p_barrel', 8.4, 6.3, { radius: 0.3, scale: 0.65, label: TX.oil });
    m.deco('p_crate', 1.4, 6.0, { radius: 0.3, scale: 0.7, label: TX.gear, _p178: 'gear' });
    m.baseCount = m.entities.length;
    return m;
  }
  // the lock gear on pegs, west wall; the coil of chain; his boots by the bed (3D)
  DRAW.lockpegs = function (M, p) {
    const x = p.x, y = p.y, wood = mul(C.oakDark, 0.95);
    M.box(x - 0.03, y - 0.5, 0.55, x + 0.03, y + 0.5, 0.62, wood, 0);                         // the peg-rail
    for (let i = 0; i < 6; i++) M.box(x - 0.01, y - 0.42 + i * 0.17, 0.5, x + 0.07, y - 0.4 + i * 0.17, 0.53, C.iron, 4);   // the pegs
    M.box(x + 0.04, y - 0.4, 0.14, x + 0.09, y - 0.36, 0.52, C.iron, 4);                        // the windlass handle
    M.box(x + 0.09, y - 0.4, 0.14, x + 0.16, y - 0.36, 0.17, C.iron, 4);
    M.box(x + 0.04, y - 0.22, 0.08, x + 0.075, y - 0.2, 0.5, C.oak, 0);                         // the boat-hook's pole
    M.box(x + 0.04, y - 0.22, 0.5, x + 0.13, y - 0.2, 0.53, C.iron, 4);
    for (let i = 0; i < 5; i++) M.box(x + 0.04, y - 0.02 + 0.015 * (i % 2), 0.28 + i * 0.05, x + 0.1, y + 0.1 + 0.015 * (i % 2), 0.31 + i * 0.05, C.iron, 4);   // the chain
    M.box(x + 0.04, y + 0.18, 0.3, x + 0.14, y + 0.28, 0.45, C.pewter, 4); M.box(x + 0.12, y + 0.2, 0.4, x + 0.2, y + 0.22, 0.43, C.pewter, 4);   // the oil-can and its spout
    for (let i = 0; i < 4; i++) M.box(x + 0.04, y + 0.36 + i * 0.03, 0.4, x + 0.075, y + 0.37 + i * 0.03, 0.5, [0.78, 0.62, 0.3], 4);   // brass keys on a nail
    M.box(x + 0.2, y + 0.1, 0, x + 0.5, y + 0.4, 0.05, mul(C.iron, 0.9), 4);                    // a coil of chain on the floor
    M.box(x + 0.25, y + 0.15, 0.05, x + 0.45, y + 0.35, 0.09, mul(C.iron, 1.1), 4);
  };
  // the ledger open on the table, a candle and a slate: what he leaves out; the lock gear's pegs; the candle's light
  function dressTobit(m, R, M, all) {
    const T = all.find((p) => p.t === 'table'); if (!T) return;
    for (const [k, dx, dy] of [['ledger', -0.15, 0], ['candle', 0.3, 0.12], ['slate', 0.12, 0.2]]) { const p = { t: 'item', k, x: T.x + dx, y: T.y + dy, z: 0.42, f: 0 }; all.push(p); DRAW.item(M, p); }
    // the lock gear: the crate's picture (classic view) stands for the pegs (3D view)
    const gear = m.entities.find((e) => e && e._p178 === 'gear');
    if (gear) { const piece = { t: 'lockpegs', x: 1.14, y: 6.0, ax: 1 }; DRAW.lockpegs(M, piece); PIECE.set(gear, piece); all.push(piece); }
    // a candle's light on the table (lit at dusk and dawn by tobitTick)
    if (!m._r178light) { const L = { kind: 'deco', sprite: null, x: T.x + 0.3, y: T.y + 0.12, lightCol: [0, 0, 0], solid: false, nopick: true, transient: true, _l160: 1, _r178: 'candle' }; m.entities.push(L); Object.defineProperty(m, '_r178light', { value: L, writable: true, configurable: true, enumerable: false }); }
    void R;
  }

  // ---- the lockkeeper's hours (the clock, not the wall clock)
  // outside: on the porch from 06:40 to 18:30; in at dusk. Inside: breakfast 06:00-06:30, to the door at 06:30; supper from
  // 18:35 (a bowl and a mug to 19:40), the mug and the ledger till 22:55, then to bed (the household's sleepers show at 23:00).
  const H = { out0: 6.65, in0: 18.5, sup0: 18.55, sup1: 19.7, bed0: 22.9, wake: 6.0, brk1: 6.5 };
  const inEvening = (h) => h >= H.sup0 && h < H.bed0;
  const inMorning = (h) => h >= H.wake && h < H.brk1;
  const seated = (h) => inEvening(h) || inMorning(h);
  const insideNow = (h) => h >= H.in0 || h < H.out0;   // (from the porch: he is away)
  const ROLE = { item: 'mug', food: [[H.sup0, H.sup1], [H.wake, 6.45]], hours: [], leave: true, via: 'hearth', id: PEL, set: 'p178tobit' };
  const T178 = { t: 0, m: null, nextT: 0 };

  function wireQuest() {
    try {
      const def = typeof NPCS !== 'undefined' ? NPCS[PEL] : null;
      if (!def || def._r178q || typeof def.quest !== 'function') return;
      const q0 = def.quest, maps = typeof FLUME16 !== 'undefined' ? FLUME16.MAPS : null;
      def._r178q = true;
      def.quest = function () {
        if (maps && hasG() && G.mapId === TOB && maps.indexOf(TOB) < 0) { maps.push(TOB); try { return q0.apply(this, arguments); } finally { const i = maps.indexOf(TOB); if (i >= 0) maps.splice(i, 1); } }
        return q0.apply(this, arguments);
      };
    } catch (e) { warnOnce('quest', e); }
  }
  const fetchAt = (L) => { const hp = L.pieces.find((p) => p.t === 'hearth'); if (!hp) return null; const [x, y] = U.P2(hp, 0, -(hp.side || 1) * 0.72); return [x, y, Math.atan2(hp.y - y, hp.x - x)]; };
  const bedAt = (L) => { const b = L.sleepers && L.sleepers[0]; if (!b) return null; const s = b.side || 1; const [x, y] = U.P2(b, -s * 0.95, 0.38); return [x, y]; };

  function tobitTick(dt) {
    const m = hasG() ? G.map : null;
    if (!m || m.id !== TOB) { T178.m = null; return; }
    const L = m._l160; if (!L) return;
    T178.t -= dt; if (T178.t > 0) return; T178.t = 0.5;
    const PE = L6.PEOPLE, h = hourNow();
    for (const e of PE.list) if (e._r178 && e._p148) delete e._p148;   // (his own talk and trade, not a bystander's line)
    // light: the candle on the table while he is up, at dusk and dawn
    const lamp = m._r178light; if (lamp) { const lit = on() && ((h >= 18 && h < 23.2) || (h >= 5.6 && h < 6.7)); lamp.lightCol = lit ? [66, 48, 22] : [0, 0, 0]; }
    // his bed
    const bed = m.entities.find((e) => e && (e.sprite === 'bed' || e._s176spr === 'bed'));   // (js/shifts176.js paints the sleeper into the bed's picture at night)
    if (bed) bed.label = h >= 23 || h < 6 ? TX.bedAsleep : TX.bed;
    const show = on() && crowdsOn() && L6.peopled(TOB) && reachNow();
    let cur = PE.list.find((e) => e._r178);
    const first = T178.m !== m; T178.m = m;
    if (!show) { if (cur) { const i = m.entities.indexOf(cur); if (i >= 0) m.entities.splice(i, 1); PE.list.splice(PE.list.indexOf(cur), 1); } return; }
    const seat = L.seats && L.seats[0]; if (!seat) return;
    const want = seated(h), place = T178.place && T178.place.m === m ? T178.place : (T178.place = { m, i: 900, x: seat.x, y: seat.y, f: seat.f, z: seat.z || 0.25, table: seat.table, role: ROLE });
    const en = L6.entryFor(m, L, place), door = en ? en.inner : [m.spawn.x, m.spawn.y], hearth = fetchAt(L), bed2 = bedAt(L);
    const start = inMorning(h) ? H.wake : H.sup0;
    const walkIn = (from) => {
      const e = m.add({ kind: 'npc', id: PEL, sprite: 'p16f_keeper', scale: 1, x: from[0], y: from[1], facing: place.f, solid: false, radius: 0.26, transient: true, _r178: 1, _l160p: { place, look: 'p16f_keeper', state: 'away', path: null, s: 0, wait: 0 } });
      if (typeof NPCS !== 'undefined' && NPCS[PEL]) e.name = NPCS[PEL].name;
      PE.list.push(e);
      return e;
    };
    if (want && !cur) {
      const arriving = h - start < 0.12;   // (just begun: he comes in and walks to his seat; later he is simply there)
      const e = walkIn(arriving ? (inMorning(h) && bed2 ? bed2 : door) : [place.x, place.y]), P = e._l160p;
      const pts = []; let ax = e.x, ay = e.y; const pauses = [];
      if (arriving) {
        if (hearth) { const p = L6.pathTo(m, L, ax, ay, hearth[0], hearth[1]); if (p) { for (const q of p) pts.push(q); pauses.push([pts.length - 1, 1.6]); ax = hearth[0]; ay = hearth[1]; P.bar = hearth; P.fetch = ['mug'].concat(h < H.sup1 || inMorning(h) ? ['bowl'] : []); } }
        const p2 = L6.pathTo(m, L, ax, ay, place.x - Math.cos(place.f) * 0.32, place.y - Math.sin(place.f) * 0.32);
        if (p2) { if (pts.length) p2.shift(); for (const q of p2) pts.push(q); }
      }
      pts.push([place.x, place.y]);
      P.path = pts; P.seg = 0; P.u = 0; P.pauses = pauses; P.state = 'coming'; P.wait = 0;
      cur = e;
    } else if (!want && cur) {
      const P = cur._l160p;
      if (P.state === 'sit' || P.state === 'stand') {
        const goBed = h >= 12, tgt = goBed ? bed2 : (L6.entryFor(m, L, place) || {}).door;
        const p = tgt ? L6.pathTo(m, L, cur.x, cur.y, tgt[0], tgt[1]) : null;
        if (!p || first) { const i = m.entities.indexOf(cur); if (i >= 0) m.entities.splice(i, 1); PE.list.splice(PE.list.indexOf(cur), 1); }
        else { P.path = p; P.seg = 0; P.u = 0; P.pauses = []; P.state = 'leaving'; P.wait = 0; P.bar = null; P.fetch = null; P.carry = null; cur.sprite = P.look; cur.yOff = 0; }
      }
    }
  }

  // the porch: Tobit is the lockkeeper's own entity on flume_landing; this moves him in at dusk, out at dawn, and opens the door
  const LT = { m: null, e: null, home: null, st: 'out', acc: 0 };
  const doorCell = (m) => m.get(DOOR_AT[0], DOOR_AT[1]);
  function landingFind(m) {
    if (LT.m === m && LT.e) return LT.e;
    const e = m.entities.find((q) => q && q.kind === 'npc' && q.id === PEL && !q.transient);
    if (!e) return null;
    if (!e._r178home) Object.defineProperty(e, '_r178home', { value: { x: e.x, y: e.y, facing: e.facing, hidden: !!e.hidden }, writable: true, configurable: true, enumerable: false });
    LT.m = m; LT.e = e; LT.home = e._r178home; LT.st = 'out';
    Object.defineProperty(m, '_r178t', { value: LT, writable: true, configurable: true, enumerable: false });
    return e;
  }
  // the door: shut and locked by day as flume16 built it; open to you while he is in
  function doorState(m, open) {
    const c = doorCell(m); if (!c || !c.door) return;
    if (!c._r178d) Object.defineProperty(c, '_r178d', { value: { locked: c.locked, lockMsg: c.lockMsg, label: c.label, portal: c.portal }, writable: true, configurable: true, enumerable: false });
    const o = c._r178d;
    if (open) { c.locked = false; c.portal = { map: TOB, x: 4.5, y: TH - 1.7, dir: -PI / 2 }; c.label = TX.doorNight; }
    else { c.locked = o.locked; if (o.lockMsg === undefined) delete c.lockMsg; else c.lockMsg = o.lockMsg; c.label = o.label; if (o.portal) c.portal = o.portal; else delete c.portal; }
  }
  function lantern(m, lit) {
    const i = m.entities.findIndex((q) => q && q._r178 === 'lantern');
    if (lit && i < 0) m.add({ kind: 'deco', sprite: 'p16f_lamp', x: 23.35, y: 7.8, solid: false, radius: 0.1, scale: 0.7, glow: 0.7, lightCol: [8, 26, 14], label: TX.lantern, transient: true, _r178: 'lantern' });
    else if (!lit && i >= 0) m.entities.splice(i, 1);
  }
  function doorAnim(m, target) { const d = m.doors && m.doors[DOOR_AT[1] * m.w + DOOR_AT[0]]; if (d) d.target = target; }
  function landingTick(dt, instant) {
    const m = hasG() ? G.map : null;
    if (!m || m.id !== LAND) return;
    const e = landingFind(m); if (!e) return;
    const act = on() && reachNow(), h = hourNow(), inside = act && insideNow(h), hm = LT.home;
    if (!act) {
      const c = doorCell(m);
      if (LT.st !== 'out' || e.hidden !== hm.hidden || (c && c._r178d && c.portal)) { e.hidden = hm.hidden; e.x = hm.x; e.y = hm.y; e.facing = hm.facing; LT.st = 'out'; doorState(m, false); doorAnim(m, 0); }
      lantern(m, false);
      return;
    }
    const c = doorCell(m), open = inside || LT.st === 'goingIn';
    if (c && open !== !!c.portal) doorState(m, open);
    lantern(m, inside && (h >= 18 || h < 6));
    const step = 0.9 * Math.min(dt, 0.2), dx = 24.5, dy = 7.45;
    if (inside) {
      if (LT.st === 'in') { if (!e.hidden) e.hidden = true; return; }
      if (instant) { e.hidden = true; LT.st = 'in'; doorAnim(m, 0); return; }
      if (LT.st !== 'goingIn') LT.st = 'goingIn';
      const ex = dx - e.x, ey = dy - e.y, d = Math.hypot(ex, ey);
      if (d < 1.4) doorAnim(m, 1);
      if (d <= step + 0.02) { e.x = dx; e.y = dy; e.hidden = true; LT.st = 'in'; doorAnim(m, 0); }
      else { e.x += ex / d * step; e.y += ey / d * step; e.facing = Math.atan2(ey, ex); }
    } else {
      if (LT.st === 'out') { if (e.hidden !== hm.hidden) e.hidden = hm.hidden; return; }
      if (instant) { e.hidden = hm.hidden; e.x = hm.x; e.y = hm.y; e.facing = hm.facing; LT.st = 'out'; doorAnim(m, 0); return; }
      if (LT.st !== 'comingOut') { LT.st = 'comingOut'; e.hidden = false; e.x = dx; e.y = dy; doorAnim(m, 1); }
      const ex = hm.x - e.x, ey = hm.y - e.y, d = Math.hypot(ex, ey);
      if (d <= step + 0.02) { e.x = hm.x; e.y = hm.y; e.facing = hm.facing; LT.st = 'out'; doorAnim(m, 0); }
      else { e.x += ex / d * step; e.y += ey / d * step; e.facing = Math.atan2(ey, ex); if (d < 1.2) doorAnim(m, 0); }
    }
  }
  // a save records where the porch's Tobit stands by day, whatever the hour (his own entity is the lockkeeper's, saved by place)
  if (typeof snapshotGame === 'function') {
    const _snap = snapshotGame;
    snapshotGame = function () {
      const back = [];
      try { if (hasG() && G.maps) for (const id in G.maps) { const t = G.maps[id]._r178t; if (t && t.e && t.home) { back.push([t.e, t.e.x, t.e.y, t.e.facing, t.e.hidden]); t.e.x = t.home.x; t.e.y = t.home.y; t.e.facing = t.home.facing; t.e.hidden = t.home.hidden; } } } catch (x) { /* as it is */ }
      try { return _snap.apply(this, arguments); } finally { for (const [e, x, y, f, hd] of back) { e.x = x; e.y = y; e.facing = f; e.hidden = hd; } }
    };
  }

  // ============================================================ the seams
  // the house is built with every other map, and met by the door on the landing
  if (typeof buildAllMaps === 'function') {
    const _b = buildAllMaps;
    buildAllMaps = function () { const maps = _b.apply(this, arguments); try { if (maps && !maps[TOB]) maps[TOB] = buildTobit(); } catch (e) { warnOnce('build', e); } return maps; };
  }
  function ensureTobit() { try { if (hasG() && G.maps && !G.maps[TOB]) G.maps[TOB] = buildTobit(); } catch (e) { warnOnce('ensure', e); } }
  // (the engine asks Tobit's talk for the trade he does in the Flume's own maps; his house is one of them while he is in it)
  wireQuest();
  if (typeof loadMap === 'function') {
    const _l = loadMap;
    loadMap = function (id) {
      try {
        if (hasG() && G.maps) {
          if (id === SCR && G.maps[SCR]) applyScr(G.maps[SCR], on());
          if (id === TOB) { ensureTobit(); wireQuest(); }
        }
      } catch (e) { warnOnce('load pre', e); }
      const r = _l.apply(this, arguments);
      try { if (hasG() && G.map && G.mapId === LAND) { LT.m = null; landingTick(0, true); } } catch (e) { warnOnce('load post', e); }
      return r;
    };
  }
  { const ph = HOOKS.dress, pu = HOOKS.undress, pt = HOOKS.tick;
    HOOKS.dress = function (m, R, M, all, things) {
      if (ph) ph.apply(this, arguments);
      try { if (m.id === SCR && m._r178) dressScr(m, R, M, all, things); else if (m.id === TOB) dressTobit(m, R, M, all); } catch (e) { warnOnce('dress ' + m.id, e); }
    };
    HOOKS.undress = function (m) {
      if (pu) pu.apply(this, arguments);
      try { if (m && m.id === TOB) { m._r178light = null; T178.place = null; T178.m = null; } } catch (e) { /* none */ }
    };
    HOOKS.tick = function (dt) {
      if (pt) pt.apply(this, arguments);
      try { tobitTick(dt); } catch (e) { warnOnce('tobit', e); }
      try { LT.acc += dt; if (LT.acc >= 0.05) { const d = LT.acc; LT.acc = 0; landingTick(d, false); } } catch (e) { warnOnce('landing', e); }
    };
  }
  if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => {
    try {
      if (!hasG() || !G.map) return;
      const m = G.map;
      if (m.id === SCR) { applyScr(m, on()); L6.refresh(); }
      else if (m.id === LAND) landingTick(0, true);
      else if (m.id === TOB) { m._l160 && L6.refresh(); }
    } catch (e) { warnOnce('change', e); }
  });
  return { TX, TEXTS, SCR, TOB, LAND, H, DESK_X, DESK_Y, SABLE, WINDOWS_X, on, applyScr, buildTobit, seated, insideNow, landingTick, tobitTick, LT, T178 };
})();
if (typeof window !== 'undefined') window.ROOMS178 = ROOMS178;
