// ============================================================
//  wheel140 — Phase 140: the wheel at the shift change. The design is
//  story/Game Layer/Phase 140 - The wheel at the shift change (design, for the builder).md; the record is
//  story/Game Layer/Phase 140 - The wheel at the shift change (record).md.
//
//  THE WHEEL
//    js/eaves78.js draws the quarry headframe's head as two quads of the e78_sheave texture, one facing each
//    way (ll. 912-913), into the map's merged mesh. With GFX.wheel140 on, eaves78 calls this module at that
//    exact point in its build instead: the same two quads go into the same vertex stream, in the same place,
//    with the same Builder calls, and their eight vertices are remembered. At a shift change the module
//    writes those eight vertices back, turned about the wheel's axle, and at rest it writes the original
//    eight back — so every rest frame is the frame main draws, byte for byte, and the turn is a real rotation
//    in the world pass, not a redraw beside it. (Appending from a separate mesh extension would have moved
//    every vertex eaves78 adds after the headframe; the wheel's place in the stream is main's too.)
//
//  THE TURN
//    Three slow turns (3 × 360°) at each change, over 30 s of the game's own clock (G.tod += dt / (90 * 24),
//    js/game.js l. 2290), easing up from rest and easing down to it, as a winding engine lets a cage down or
//    brings it up. The owner's ruling of 6 Dec 2026: the 1.6 s turn was over before anyone could see it. At
//    six (tod 0.25, js/life74-smallplaces.js ll. 33-36) and the Listening Hour (19:00, tod 19/24,
//    [PROPOSED]: the book's and js/quarrywork127.js l. 46's "up at the Listening Hour"). The angle is a pure
//    function of G.tod while uninterrupted, so a loaded game, a slept hour or a pinned clock all agree, and the
//    turn is invisible in a save. A fight holds it (and cancels it at the window's edge), which is the one state
//    not saved; a load during a hold shows the clock's pose. Six turns one way (the cage goes down), the
//    Listening Hour the other (it comes up) — [PROPOSED]: the direction is design §7 question 1.
//
//  THE SEAM (existing things only)
//    * GFX.quarryWork (js/quarrywork127.js ll. 51-58): with the quarry at work off there are no shifts, and
//      the wheel does not turn.
//    * QUARRYWORK127.fight() (its api, l. 367): a fight stands the shift down, and the wheel does not turn; one
//      starting in the 30 s holds the wheel where it is, so it never rewinds through the turn.
//    * G.tod: the clock. No new hour is invented.
//
//  THE SWITCH
//    GFX.wheel140, on in every preset but Original (the unknown-flag rule, js/presets.js l. 15) and kept
//    across launches by PRESETS.keep (js/quarrywork127.js ll. 51-58's pattern). Off, eaves78 appends the
//    quads exactly as it always has, and nothing here writes: the mesh and the frame are main's.
//
//  NOT HERE
//    No text and no French (§5): there is no Options row. The classic view does not turn (R26: 3D only);
//    the 2D headframe is eaves78's own picture. The cage, the cable and the men do not move.
// ============================================================
'use strict';

const WHEEL140 = (function () {
  const FLAG = 'wheel140';
  const SIX = 6 / 24, LISTEN = 19 / 24;      // the engine's tod: hour / 24
  const SEC_PER_DAY = 90 * 24;               // js/game.js l. 2290
  const TURN_S = 30;                         // the owner's ruling, 6 Dec 2026: about thirty seconds of slow turns
  const TURNS = 3;                           // whole turns, so the wheel ends where it began
  const TAU = Math.PI * 2;
  const VSTRIDE = 12;                        // js/r3d21.js's vertex: pos 3, uv 2, tex/mat/side 4, normal 3
  const QUAD_UV = [[0, 1], [1, 1], [1, 0], [0, 0]];   // as eaves78 appends them
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('wheel140: ' + k + ' failed', e); } };

  const on = () => typeof GFX !== 'undefined' && GFX[FLAG] !== false;
  // the switch starts as the preset in force wants it, and the player's own choice is kept (Phase 110's rule)
  try {
    if (typeof GFX !== 'undefined') {
      if (GFX.FX && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
      if (typeof PRESETS !== 'undefined' && PRESETS.keep) PRESETS.keep(FLAG);
      else if (GFX[FLAG] === undefined) GFX[FLAG] = true;
    }
  } catch (e) { warnOnce('switch', e); }

  let range = null;      // { map, spec, v0, base } the wheel's eight vertices in the built merged mesh
  let lastAngle = 0;     // the angle the buffer currently holds, so a rest frame writes nothing
  let held = false;      // a fight interrupted a turn: hold the pose until its 30 s window is out
  let builtThis = false; // did this build put the wheel in? (a build without it invalidates the range)
  let lastOn = on();

  // ---- the geometry ------------------------------------------------------------------------------
  // The wheel's eight corners in the tool's order (js/eaves78.js ll. 912-913): the two faces, -y first,
  // and each face's four corners anticlockwise from (-1,-1). Map space, not the renderer's scaled z.
  function meshAt(deg, s) {
    const w = s && typeof s.wr === 'number' ? s : lastSpec;
    if (!w) return new Float32Array(0);
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s2 = Math.sin(a), out = new Float32Array(8 * 3);
    let i = 0;
    for (const ny of [-0.02, 0.02]) {
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const ox = dx * w.wr, oz = dz * w.wr;
        out[i++] = w.x + ox * c - oz * s2;
        out[i++] = w.y + ny;
        out[i++] = w.wz + ox * s2 + oz * c;
      }
    }
    return out;
  }
  function hashAt(deg, s) {
    const q = meshAt(deg, s);
    let h = 0x811c9dc5 | 0;
    for (let i = 0; i < q.length; i++) {
      const u = new Uint8Array(new Float32Array([q[i]]).buffer);
      for (let k = 0; k < 4; k++) h = Math.imul(h ^ u[k], 16777619);
    }
    return (h >>> 0).toString(16);
  }
  let lastSpec = null;
  const spec = () => lastSpec;

  // ---- the turn ----------------------------------------------------------------------------------
  const shiftsOn = () => typeof GFX === 'undefined' || GFX.quarryWork !== false;
  function fighting() {
    try { return typeof QUARRYWORK127 !== 'undefined' && !!QUARRYWORK127.fight && !!QUARRYWORK127.fight(); }
    catch (e) { return false; }
  }
  // where the clock is in the turn, or null outside its 30 s window; the turn's angle is TURNS × TAU times
  // this phase, eased (slow from rest, slow to rest), one way at six and the other at the Listening Hour. Both end at the window's edge, so nothing
  // accumulates over a day.
  function turnAt(tod) {
    const t = ((Number(tod) || 0) % 1 + 1) % 1;
    for (const [at, dir] of [[SIX, 1], [LISTEN, -1]]) {
      const d = t - at;
      if (d >= 0 && d * SEC_PER_DAY < TURN_S) return { phase: d * SEC_PER_DAY / TURN_S, dir };
    }
    return null;
  }
  // the turn's angle at the clock, 0 at rest and while a fight (or the quarry) stands it down; the visible
  // wheel is not this function during a hold (js/wheel140.js frame), and the hold is not saved.
  function angleAt(tod) {
    if (!on() || !shiftsOn() || fighting()) return 0;
    const w = turnAt(tod);
    if (!w) return 0;
    const p = w.phase, e = p * p * (3 - 2 * p);   // smoothstep: no lurch at either end
    return w.dir * TAU * TURNS * e;
  }
  const angle = () => angleAt(typeof G !== 'undefined' ? G.tod : 0);

  // ---- the merged mesh ---------------------------------------------------------------------------
  // eaves78 calls this at the wheel's own point in its build (not from a mesh extension: an extension runs
  // after the whole map, and appending there would move every vertex eaves78 adds after the headframe).
  // Only when the switch is on: off, eaves78's own path draws the quads and the mesh is main's by construction.
  function append(B, m, s, MAT) {
    if (!on() || !B || !m) return false;
    lastSpec = { x: s.x, y: s.y, wz: s.wz, wr: s.wr, layer: s.layer };
    const v0 = B.nv, base = new Float32Array(8 * VSTRIDE);
    for (let f = 0; f < 2; f++) {
      const ny = f ? 1 : -1;
      for (let k = 0; k < 4; k++) {
        const x = s.x + (k === 0 || k === 3 ? -s.wr : s.wr), z = s.wz + (k < 2 ? -s.wr : s.wr);
        B.vert(x, s.y + ny * 0.02, z, QUAD_UV[k][0], QUAD_UV[k][1], s.layer, -1, MAT.wall, 10.9, 0, ny, 0);
      }
      B.quad(v0 + f * 4, v0 + f * 4 + 1, v0 + f * 4 + 2, v0 + f * 4 + 3);
    }
    base.set(B.v.subarray(v0 * VSTRIDE, (v0 + 8) * VSTRIDE));
    range = { map: m.id, spec: lastSpec, v0, base };
    lastAngle = 0;
    held = false;
    builtThis = true;
    return true;
  }
  // the vertices the buffer should hold at this angle: the base ones at rest (byte for byte), else turned
  // in map space (the axle at spec.x, spec.wz) and scaled back into the renderer's z.
  function turnedAt(r, a) {
    const ZK = (typeof R3D !== 'undefined' && R3D.ZK) || 1, c = Math.cos(a), s = Math.sin(a), b = r.base, out = new Float32Array(b.length);
    for (let i = 0; i < 8; i++) {
      const o = i * VSTRIDE, dx = b[o] - r.spec.x, dz = b[o + 2] / ZK - r.spec.wz;
      out[o] = r.spec.x + dx * c - dz * s;
      out[o + 1] = b[o + 1];
      out[o + 2] = (r.spec.wz + dx * s + dz * c) * ZK;
      for (let k = 3; k < VSTRIDE; k++) out[o + k] = b[o + k];
    }
    return out;
  }
  function frame() {
    if (!range || !on()) return;
    // a rebuild for another place, or with the switch off, leaves the range pointing into a buffer it does not own
    try {
      const mi = typeof R3D !== 'undefined' && R3D.mesh ? R3D.mesh() : null;
      if (!mi || mi.map !== range.map || mi.verts < range.v0 + 8) { range = null; lastAngle = 0; held = false; return; }
    } catch (e) { range = null; lastAngle = 0; held = false; return; }
    const tod = (typeof G !== 'undefined' && typeof G.tod === 'number') ? G.tod : 0;
    let w = null;
    try { w = turnAt(tod); } catch (e) { warnOnce('phase', e); }
    // A fight starting (or the quarry going quiet) in the middle of the 30 s holds the wheel where it is. It
    // does not rewind at once, and it does not take the clock up again on release: it stays held until the
    // window is out, then returns to rest in one write. A forward jump on release would be a turn the shift
    // never made; a turn died at a fight should be cancelled, not resumed. (The design says the wheel does not
    // turn while the shift is down; the hold and the one return are the builder's reading, [PROPOSED].)
    if (held) {
      if (w) return;
      held = false;
    }
    let a = 0;
    try { a = angleAt(tod); } catch (e) { warnOnce('angle', e); }
    // a fight already on when the window opens cancels that shift too: hold at rest, so a release mid-window does
    // not start the turn late at the clock's angle
    if (a === 0 && lastAngle === 0 && w && (!shiftsOn() || fighting())) { held = true; return; }
    if (a === 0 && lastAngle !== 0 && w && (!shiftsOn() || fighting())) { held = true; return; }
    if (a === lastAngle) return;
    lastAngle = a;
    try {
      const data = a === 0 ? range.base : turnedAt(range, a);
      if (typeof R3D !== 'undefined' && R3D.meshUpdate) R3D.meshUpdate(range.v0, data);
    } catch (e) { warnOnce('update', e); }
  }
  function syncSwitch() {
    const v = on();
    if (v === lastOn) return;
    lastOn = v;
    try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* the next build */ }
  }

  if (typeof R3D !== 'undefined') {
    try {
      if (R3D.on) {
        R3D.on('frame', () => frame());
        // a rebuild that did not append the wheel (the switch off, or the quarry at work off) leaves the old
        // range pointing into a buffer it does not own: drop it after every build that did not set a new one.
        R3D.on('meshbuilt', () => { if (!builtThis) { range = null; lastAngle = 0; held = false; } builtThis = false; });
      }
    } catch (e) { warnOnce('frame', e); }
  }
  try { if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(syncSwitch); } catch (e) { warnOnce('change', e); }

  return { TURN_S, TURNS, on, append, spec, mesh: meshAt, hash: hashAt, angleAt, angle, frame, range: () => range };
})();
if (typeof window !== 'undefined') window.WHEEL140 = WHEEL140;
if (typeof module !== 'undefined' && module.exports) module.exports = WHEEL140;
