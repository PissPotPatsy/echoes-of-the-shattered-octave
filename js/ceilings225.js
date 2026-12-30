// ============================================================
//  ceilings225 — Phase 225: nobody goes through a ceiling.
//
//  The owner, 25 Dec 2026, 21:00: "raise the ceilings in the underground areas I notice how the chord warden and dirge are floating
//  through the ceiling". Until Phase 137 every room in the game was one storey, 1.0, which is the height of a man: his halberd went into
//  the stone when he raised it, and a Chord-Warden lost his head.
//
//  How. TOP is how high each thing's tallest painted picture stands (its scale and its float with it), measured by
//  tools/dev/ceilings.js and held by test/ceilings225.test.js. When a place is put before you (Engine.setMap: whichever view, whoever
//  hosts, a place built, generated, made by a mod or come back to in an old save, for a map is always built and never saved) every room
//  that somebody in it can walk to is given their height and SPARE; the rest of the place stays as it was. A door's own cell keeps a
//  doorway's height with the wall drawn over it, as in Phase 137. In a dungeon the passages take the least that will do and the rooms a
//  little more, each its own amount by its size and its place on the map, so that no two in a row are the same.
//  A room high enough already is not touched, nor one where nobody goes through (an ordinary house keeps its ceiling, and the classic
//  view its quicker way of drawing it).
//
//  How high is low? A man is 1.0, so 1.0 is five feet and three quarters: under 1.5 is eight and a half feet, a low room by any
//  measure. The rooms the books call low keep to that ("a long low room under the kiln", the Malting's archive, Book One, l.5124; the
//  tavern's "low room from the flags to the black beams", l.1510), and nobody has to be kept out of them. Every height is [PROPOSED].
//  What hangs from a ceiling reads the ceiling where it hangs (m.ceilAt: the chandeliers of js/rigging12.js, the beams and lamps of
//  js/lived160.js, the drips of js/sprites21.js), so it goes up with it; nothing else does. Nothing is saved, nothing is drawn from the game's random numbers, and no option
//  takes it away.
// ============================================================
'use strict';

const CEIL225 = (() => {
  const SPARE = 0.15, MAN = 1.01, HAT = 0.1;                      // over a foe's highest picture; how high a person of the people stands (times his scale), and what is left over one who went through
  // the top of the tallest picture of each foe (tools/dev/ceilings.js prints this line)
  const TOP = { hound: 1.1, legionnaire: 1.45, golem: 2.01, proctor: 1.55, mites: 0.85, wearer: 1.19, quiet: 1.07, slagghast: 1.33, aegis: 1.36, weaverling: 0.54, drowned: 1.18, pressman: 1.54, weaver: 1.47, horn: 1.11, marine: 1.3, bosun: 1.3, dirge: 1.55, warden: 1.36, requiem: 1.86, wearer_coda: 1.29, broodmother: 1.29, tongueless: 1.05, deacon: 1.3, outrider: 1.01, hushwarden: 1.56, hushmoth: 1.05, captain: 1.26, miredrone: 0.84, fretcrawler: 0.5, briarsprite: 0.51, p17n_hollow: 1.15, p17n_hound: 1.1, p17n_moth: 1.05, p22_woolwight: 1.37, p22_lambkin: 0.59, p22_oldfleece: 1.93, p92_lamplighter: 1.33, p92_bleachhound: 1.1, p94_nineteen: 1.36, p95_sant: 1.14, p95_flambeau: 1.15, p96c_remnant: 0.41, p100_stray: 1.16 };
  // who comes to a place later, by a scene, a wave or an alarm, and is not in it when it is built
  const LATER = {
    arena: ['hound', 'legionnaire', 'proctor', 'mites', 'golem', 'weaverling', 'warden', 'hushwarden', 'outrider', 'wearer'],   // js/upgrades.js, the five waves
    mausoleum: ['requiem', 'wearer_coda'], rootvault: ['golem', 'legionnaire'], quarry: ['legionnaire'],
    p16h_vestry: ['legionnaire', 'proctor'], p16h_depot3: ['legionnaire', 'proctor'],   // js/heist16.js: the guards and those the bell brings
    ln17_gallery: ['p17n_hollow', 'p17n_hound', 'p17n_moth'], p22_barrow: ['p22_woolwight'],
  };
  // rooms given more than they need, [x0, y0, x1, y1, height] (a later one wins)
  const PLACES = {
    // the game's own ("the Whisper Catacombs", Vol II, l.556, has only the Weaver in it): the loom chamber is the Weaver's, three years high
    catacombs: [[28, 8, 34, 22, 2.6], [16, 10, 22, 19, 2.1], [2, 21, 9, 28, 2.2], [13, 24, 24, 28, 1.9]],
    arena: [[1, 1, 16, 16, 2.6]],                                 // the Trial's pit
  };
  const GLASS = ['wickhouse', 'cloister', 'p13h_tarrow', 'lyra_house'];      // the rooms with a tall glass in them (js/props14.js MIRRORS); named here, so that a room is as high whether its glass is hung or not
  const mirrored = (m) => GLASS.includes(m.id);
  const door = (c) => !!(c && (c.door || c.portal));

  // how high one of them stands: by what it is, or (a mod's own foe, js/mods.js) by whose picture it wears; and by its own scale, if it was
  // given one, or will be (`_tall`: the Howe's keeper, js/howe79.js)
  function topOf(type, scale) {
    const d = typeof ENEMIES !== 'undefined' && ENEMIES[type]; if (!d) return TOP[type] || 0; let k = type;
    if (!TOP[k]) { k = null; for (const t in TOP) if (ENEMIES[t] && ENEMIES[t].sprite === d.sprite && (!k || TOP[t] / (ENEMIES[t].scale || 1) > TOP[k] / (ENEMIES[k].scale || 1))) k = t; if (!k) return 1.2 * (scale || d.scale || 1); }
    const b = ENEMIES[k], y = b.yOff || 0; return (TOP[k] + y) * (scale || d.scale || 1) / (b.scale || 1) - (d.yOff || 0);   // (its float is not scaled)
  }
  // those who come in at the door behind you (js/rules88.js): the room is as high as they need before you see it, not when they walk in
  const following = (m) => { try { const R = RULES88, here = G.mapId === m.id; return (here && R.coming ? R.coming : []).concat(R.pending.filter((f) => f.map === m.id)); } catch (e) { return []; } };
  // who is in the place now, each at its own spot ([x, y, height, one of the people]), and the highest of those who may come
  function who(m) {
    const at = []; for (const e of m.entities || []) if (e && !e.dead && Number.isFinite(e.x)) { if (e.kind === 'enemy') { const t = topOf(e.type, e._tall || e.scale); if (t > 0) at.push([e.x, e.y, t, false]); } else if (e.kind === 'npc') at.push([e.x, e.y, MAN * (e.scale || 1), true]); }
    let any = m.danger > 0 ? TOP.hound : 0; for (const t of LATER[m.id] || []) any = Math.max(any, topOf(t)); for (const f of following(m)) any = Math.max(any, topOf(f.type, f.scale)); return { at, any };
  }
  // the rooms that open into one another (through doors too), each cell's number
  function regions(m) {
    const W = m.w, H = m.h, R = new Int16Array(W * H).fill(-1), open = (i) => { const c = m.cells[i]; return !c || (c.door && !c.portal); }; let n = 0;
    for (let s = 0; s < W * H; s++) { if (R[s] >= 0 || !open(s)) continue; const q = [s]; R[s] = n; while (q.length) { const i = q.pop(), x = i % W, y = (i - x) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b, j = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || R[j] >= 0 || !open(j)) continue; R[j] = n; q.push(j); } } n++; }
    return { R, n };
  }
  // a dungeon's rooms, as against its passages: cells in some open three-by-three; each room's own share more, 0.2 to 0.7
  function halls(m) {
    const W = m.w, H = m.h, K = new Uint8Array(W * H), E = new Float32Array(W * H), free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !m.cells[y * W + x];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let ok = true; for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) if (!free(x + a, y + b)) { ok = false; break; } if (ok) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) K[(y + b) * W + x + a] = 1; }
    for (let s = 0; s < W * H; s++) { if (K[s] !== 1) continue; const q = [s]; K[s] = 2; for (let n = 0; n < q.length; n++) { const i = q[n], x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && K[j] === 1) { K[j] = 2; q.push(j); } }
      const x = s % W, y = (s - x) / W, more = 0.2 + 0.1 * ((x * 7 + y * 13) % 3) + (q.length >= 40 ? 0.15 : 0) + (q.length >= 80 ? 0.15 : 0); for (const i of q) E[i] = more; }
    return E;
  }
  // what the answer hangs on: who is here, how tall, and which cells are open
  function signature(m, w) {
    let h = 7; for (const [x, y, t, p] of w.at) h = (Math.imul(h, 31) + Math.round(t * 1000) + (p ? 0 : Math.floor(x) * 7 + Math.floor(y) * 131)) | 0; for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i]; h = (Math.imul(h, 33) + (!c ? 0 : c.portal ? 3 : c.door ? 2 : c.top != null ? 4 : 1)) | 0; } return h + '|' + w.any.toFixed(3);
  }
  function fit(m) {
    if (!m || !m.ceil || m.outdoor || !m.cells || typeof m.ceilAt !== 'function' || m.ceil === 'p178_open') return false;
    const w = who(m), sig = signature(m, w), had = m._c225; if (had && had.out === m.ceilH && had.z === m.ceilZ && had.sig === sig) return false; undo(m);   // (always worked out from the place as it was built)
    const base = { h: m.ceilH || null, z: m.ceilZ, edge: m.ceilEdgeTex }, W = m.w, H = m.h, { R, n } = regions(m), need = new Float32Array(n).fill(w.any ? w.any + SPARE : 0), people = new Float32Array(n), g = (x, y) => (m.groundAt && (m.lvls || m.smooth) ? m.groundAt(x + 0.5, y + 0.5) : 0);
    for (const [x, y, t, p] of w.at) { const X = Math.floor(x), Y = Math.floor(y); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = X + a >= 0 && Y + b >= 0 && X + a < W && Y + b < H ? R[(Y + b) * W + X + a] : -1; if (r >= 0) { if (p) people[r] = Math.max(people[r], t); else need[r] = Math.max(need[r], t + SPARE); break; } } }
    const deep = m.danger > 0 || /^(dungeon|root|mausoleum)$/.test(m.music || ''), flat = !m.ceilH, more = deep && flat ? halls(m) : null, P = PLACES[m.id];
    const old = (i) => { const v = m.ceilH ? m.ceilH[i] : 0; return v > 0 ? v : m.ceilZ || 1; }, up = (z) => Math.ceil(z * 20 - 1e-6) / 20; let out = null, top = 0;
    // (a room is touched for a foe that has not SPARE over it, and for one of the people only if he truly goes through: an ordinary house is left alone)
    const want = (i) => { const x = i % W, y = (i - x) / W, gr = g(x, y); let z = old(i); const q = people[R[i]], low = up(Math.max(need[R[i]], q && q + gr > z + 0.005 ? q + HAT : 0) + gr); if (z < low - 1e-4) z = up(low + (more ? more[i] : 0)); if (P) for (const [x0, y0, x1, y1, h] of P) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) z = Math.max(z, low, h); return z; };
    for (let i = 0; i < W * H; i++) { if (R[i] < 0 || m.cells[i]) continue; const z = want(i); if (z > old(i) + 1e-4) { if (!out) { out = new Float32Array(W * H); for (let j = 0; j < W * H; j++) out[j] = m.ceilH ? m.ceilH[j] : 0; } out[i] = z; top = Math.max(top, z); } }
    if (out && mirrored(m) && flat) { m.ceilZ = Math.max(m.ceilZ || 1, top); out = null; }   // (a tall glass is drawn only where one ceiling runs throughout, js/lived160.js)
    else if (out) {
      if (flat) for (let i = 0; i < W * H; i++) if (door(m.cells[i])) out[i] = Math.max(1.06, g(i % W, Math.floor(i / W)) + 1.06);   // a door stays a door's height, the wall over it
      // a cell with something standing in it (a fallen stone, a counter, a wall that may be broken open) is roofed as the highest room beside it:
      // else a plate of the old ceiling hangs over it. Stones lying together hand it on to one another
      const lowBlock = (c) => c.top != null && c.top < top; for (let pass = 0; pass < 6; pass++) { let moved = false; for (let i = 0; i < W * H; i++) { const c = m.cells[i]; if (!c || door(c) || (pass && !lowBlock(c))) continue; const x = i % W; let z = 0; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) { if (j < 0 || j >= W * H) continue; const d = m.cells[j]; if (!d || (pass && !door(d) && lowBlock(d))) z = Math.max(z, out[j] > 0 ? out[j] : m.ceilZ || 1); } if (z > (out[i] > 0 ? out[i] : m.ceilZ || 1) + 1e-4) { out[i] = z; moved = true; } } if (!moved && pass) break; }
      if (!m.ceilEdgeTex) { const c = m.cells[W] || m.cells[1]; m.ceilEdgeTex = (c && c.tex) || 't_stone'; }
      m.ceilH = out;
    }
    m._c225 = { out: m.ceilH, z: m.ceilZ, sig, base }; return !!out;
  }
  // the place as it was before this: a room that is about to be given its own height again (js/lived160.js, js/bore129.js, their switches turned)
  // must find it so. What somebody else has set since is left to him
  function undo(m) { const c = m && m._c225; if (!c) return; if (m.ceilH === c.out) { m.ceilH = c.base.h; if (c.base.edge == null) delete m.ceilEdgeTex; } if (m.ceilZ === c.z) { if (c.base.z == null) delete m.ceilZ; else m.ceilZ = c.base.z; } delete m._c225; }
  if (typeof Engine !== 'undefined' && Engine.setMap) { const _set = Engine.setMap; Engine.setMap = function (m) { try { fit(m); } catch (e) { /* as built */ } return _set.apply(this, arguments); }; }
  if (typeof buildAllMaps === 'function') { const _all = buildAllMaps; buildAllMaps = function () { const maps = _all.apply(this, arguments); for (const id in maps) try { fit(maps[id]); } catch (e) { /* as built */ } return maps; }; }
  return { TOP, LATER, PLACES, GLASS, SPARE, MAN, topOf, who, fit, undo };
})();
if (typeof window !== 'undefined') window.CEIL225 = CEIL225;
