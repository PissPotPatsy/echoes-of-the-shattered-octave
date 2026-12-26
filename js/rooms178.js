// ============================================================
//  rooms178 — Phase 178: the Scriptorium of the Silent Veil, its roof rotten and holed; and Tobit Dree's house at Stillwater.
//
//  1. THE SCRIPTORIUM (lib_scriptorium, js/libraries26.js; the Veil-house, the Mausoleum of Chords).
//     CANON (Book One, as the owner ruled 8 Dec 2026: Book Four over Book One's old "no roof" line):
//       4135 / 5678  Sable remembers it: "Cold stone, tallow, wet wool, and vinegar ... Fourteen desks. Mine was by the
//                    second window." (She remembers the House as it was. The player is told none of it by the room.)
//       Book One now: the keel "took the ridge of a long black building in the trees and went through its rotten roof at the east
//                    end, slates and beams going down under her, before she sank clear of it"; she settled in the willows
//                    "four hundred yards from the hole she had made"; ch. 22: the Veil-house "stood with the Kestrel's wound torn
//                    through its roof"; 6000: "an eleven-hundred-year-old Veil-house rotting in the trees behind them".
//       Book Four (winter): "roofless now"; "The roof was gone." (a later state, not drawn here)
//     So in Harvestmonth 419 the roof STANDS, rotten and sagging, a few slates gone, and is broken through along the crash line
//     (a ragged gash, the Kestrel's wound); the rest of the roof is the old one over fourteen desks. The room is part open to the
//     sky through that gash only (the engine's open-map lighting, sky and weather: the map is made outdoor while this phase is on,
//     its walls kept at 1.5 and no ceiling drawn); broken rafters, a few beams still across, slates and plaster on the floor,
//     leaves, moss and wet in the corners;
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
    desk: S('A sloped desk with an ink-well cut into its top. It looks as though its scribe has only just got up.'),
    third: S('The third desk from the east end, on the north side. Someone sat here for years.'),
    stoveE: S('The east stove, cold. Old ash lies in it, from something burned here long ago. The stoves have not been lit in three years.'),
    tarp: S('Oiled canvas, nailed along the wall over the shelves and lashed at the corners. Somebody meant these books kept dry.'),
    wreck: {
      flat: S('A desk crushed flat under a fallen rafter, its legs splayed.'),
      split: S('A desk broken in two down the middle by a beam. The wood at the break is still pale.'),
      slate: S('A desk with a sheet of roof slate driven through its lid.'),
      caved: S('A desk with its top caved in, the books it held fallen through.'),
      sag: S('A desk with one end smashed down to the floor and the other still standing.'),
      floor: S('A desk with all four legs snapped, its top lying flat on the floor.'),
    },
    rotLook: [S('The pages have begun to cockle with the damp.'), S('Mould has bloomed on it, green-grey and black.'), S('Much of the writing has gone: words, and whole lines.'), S('It has rotted to a sodden pulp. Nothing in it can be read.')],
    cubbyHint: S('Something is wedged in the book-well under the lid.'),
    take: S('Take it with you.'), putBack: S('Put it back.'), shut: S('Close the book.'), back: S('Back to the books.'), took: S('You take the book.'),
    leaveBooks: S('Leave the books.'), booksTitle: S('Books'),
    pulp: S('The pages have fused into one sodden, mouldering block. Nothing in it can be read.'),
    stackLabel: S('Books pulled down from the shelf and stacked on the floor. Read them.'),
    stackIntro: [S('The hymnals, pulled down in a stack at the foot of the shelf.'), S('The Synod\'s rulings, kept pinned together and set down in a heap.'), S('The ledgers: skins, fuel, the kitchens and the lending-book.'), S('The scribes\' notes, questions and corrections.')],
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
  const beam3 = R2.beam3;
  const DESK_X = [4.5, 6.0, 7.5, 9.0, 10.5, 12.0, 13.5], DESK_Y = [3.3, 5.6];   // fourteen: seven in each of two rows
  const SABLE = { x: 9.0, y: 3.3 };   // by the second window from the east end (window x 10.5 is the second; the desk nearest it, to the west)
  const WINDOWS_X = [14.5, 10.5, 4.5], WINDOWS_S = [12.4, 10.2, 5.6, 3.4];   // (the south wall keeps clear of the door at 8 and the stoves at 2.2 and 14.8)

  // a window the book gives (js/rooms162.js reads BOOK per room): only while the phase is on
  let WPASS = 'n';   // 'narrow windows down both sides' (Book Four, 1240-1262): the north wall first, then the south
  Object.defineProperty(R2.BOOK, SCR, { configurable: true, enumerable: true, get: () => (on() ? { at: (WPASS === 'n' ? WINDOWS_X : WINDOWS_S).map((x) => [x]) } : undefined) });
  // the room's kind and its cold stoves, by the switch (a roofless ruin is damp, not dusty; nobody has lit the stoves)
  { const R = ROOMS[SCR], kind0 = R.kind;
    Object.defineProperty(R, 'kind', { configurable: true, enumerable: true, get: () => (on() ? 'work' : kind0), set: () => { /* fixed */ } });
    Object.defineProperty(R, 'cold', { configurable: true, enumerable: true, get: () => on() });
  }

  function alias(name, src) { try { if (typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[src] && !Engine.sprites[name]) Engine.sprites[name] = Engine.sprites[src]; } catch (e) { warnOnce('alias', e); } }
  const nearEnt = (m, sprite, x, y) => m.entities.find((e) => e && e.kind === 'deco' && e.sprite === sprite && Math.abs(e.x - x) < 0.1 && Math.abs(e.y - y) < 0.1);

  const SPILL_AT = { '4.5,5.6': [5.0, 6.5], '6,5.6': [6.7, 6.45], '9,5.6': [9.55, 6.5], '10.5,5.6': [10.38, 5.62, 0.18], '12,5.6': [11.4, 6.5], '13.5,5.6': [12.9, 6.45] };
  function placeBooks(m, o) {
    const sprite = typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites.lib_book ? 'lib_book' : PILE_SPRITE;
    BK.forEach((b, n) => {
      const w = b.at;
      if (w[0] === 'lid' || w[0] === 'spill') {
        const pos = w[0] === 'lid' ? [w[1] - 0.12, w[2] + 0.02] : SPILL_AT[w[1] + ',' + w[2]];
        o.added.push(m.add({ kind: 'deco', sprite, x: pos[0], y: pos[1], scale: 0.3, yOff: w[0] === 'lid' ? -0.42 : 0, solid: false, radius: 0.17, label: b.l, use: 'r178_read', transient: true, _r178b: n }));
      } else if (w[0] === 'cubby') {
        const d = nearEnt(m, DESK_SPRITE, w[1], w[2]);
        if (d) { o.uses.push([d, d.use]); d.use = 'r178_cubby'; d._r178c = n; }
      }
    });
    for (let k = 0; k < 4; k++) o.added.push(m.add({ kind: 'deco', sprite: PILE_SPRITE, x: STACK_AT[k][0], y: STACK_AT[k][1], scale: 0.32, yOff: 0, solid: false, radius: 0.2, label: TX.stackLabel, use: 'r178_pile', transient: true, _r178pile: k }));
  }

  // the map as it is while the phase is on, and as it was
  if (typeof window !== 'undefined') window.R162_BREAK = function (m, list) {   // rooms162's windows in the scriptorium: those the hull's line crosses are struck
    if (!m || m.id !== SCR || !on()) return;
    for (const w of list) w.broken = crashDist(w.x, w.y) <= 1.5;
  };
  function applyScr(m, want) {
    if (!m || m.id !== SCR) return;
    if (want && !m._r178) {
      alias(DESK_SPRITE, 'table'); alias(PILE_SPRITE, 'bookpile');
      const o = { outdoor: m.outdoor, ceil: m.ceil, ceilZ: m.ceilZ, hadZ: Object.prototype.hasOwnProperty.call(m, 'ceilZ'), fogColor: m.fogColor, fogDist: m.fogDist, ents: [], sprites: [], labels: [], added: [] };
      m.outdoor = true; m.ceil = OPEN; m.ceilZ = CEILZ; m.fogColor = [64, 70, 66]; m.fogDist = 20;
      o.cells = [];   // the wall where the hull went in: its two cells lowered to two-thirds (copies: the wall's cell objects are shared)
      for (let c = WALLBREAK.c0; c < WALLBREAK.c1; c++) { const i = WALLBREAK.row * m.w + c, orig = m.cells[i]; if (orig) { o.cells.push([i, orig]); m.cells[i] = Object.assign({}, orig, { top: 0.95 }); } }
      // the eight desks the library built stay where they are, drawn by this phase; six more go between them
      o.uses = []; o.nopick = [];
      for (const e of m.entities) {
        if (!e || e.kind !== 'deco') continue;
        if (e.sprite === 'table') { o.sprites.push([e, 'table']); e.sprite = DESK_SPRITE; }
        else if (e.sprite === 'bookpile') { o.sprites.push([e, 'bookpile']); e.sprite = null; e.nopick = true; o.nopick.push(e); }   // (the two piles are gone: the books are the readable ones below)
      }
      const labelFor = (x, y) => (wreckAt(x, y) ? TX.wreck[wreckAt(x, y)] : Math.abs(x - 10.5) < 0.1 && Math.abs(y - 3.3) < 0.1 ? TX.third : TX.desk);
      for (const e of m.entities) if (e && e.sprite === DESK_SPRITE) { o.labels.push([e, e.label]); e.label = labelFor(e.x, e.y); }
      for (const e of m.entities) if (e && e.kind === 'deco' && e.sprite === 'hearth' && /duty-scribe lit/.test(String(e.label || ''))) { o.labels.push([e, e.label]); e.label = TX.stoveE; }
      for (const y of DESK_Y) for (const x of DESK_X) {
        if (nearEnt(m, DESK_SPRITE, x, y)) continue;
        const e = m.add({ kind: 'deco', sprite: DESK_SPRITE, x, y, scale: 0.6, radius: 0.4, solid: true, label: labelFor(x, y), transient: true, _r178: 1 });
        o.added.push(e);
      }
      try { placeBooks(m, o); } catch (e) { warnOnce('books', e); }
      Object.defineProperty(m, '_r178', { value: o, writable: true, configurable: true, enumerable: false });
    } else if (!want && m._r178) {
      const o = m._r178;
      m.outdoor = o.outdoor; m.ceil = o.ceil; m.fogColor = o.fogColor; m.fogDist = o.fogDist;
      for (const [i, c] of (o.cells || [])) m.cells[i] = c;
      m.shadeTop = null;
      if (o.hadZ) m.ceilZ = o.ceilZ; else delete m.ceilZ;
      for (const [e, s] of o.sprites) e.sprite = s;
      for (const [e, l] of o.labels) e.label = l;
      for (const e of o.added) { const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); }
      for (const [e, u] of (o.uses || [])) { if (u === undefined) delete e.use; else e.use = u; delete e._r178c; }
      for (const e of (o.nopick || [])) delete e.nopick;
      m._r178 = null;
    }
  }

  let HOOKS_PREV162 = null, this_ = null;
  // the 3D pass is for rooms: this room is open to the sky and still a room
  { const en = L6.pass && L6.pass.enabled;
    if (en) L6.pass.enabled = function (F) { try { if (F && F.map && F.map._r178 && F.map._l160 && L6.on()) return true; } catch (e) { /* as before */ } return en.apply(this, arguments); };
  }

  // ---- the pieces
  const WET = { wood: [0.27, 0.2, 0.14], lid: [0.31, 0.235, 0.16], stain: [0.15, 0.14, 0.11], horn: [0.22, 0.15, 0.09], ink: [0.04, 0.04, 0.05], pulp: [0.62, 0.6, 0.5], slate: [0.3, 0.32, 0.35], slateN: [0.2, 0.22, 0.25], boards: [0.27, 0.21, 0.15], plaster: [0.55, 0.53, 0.47], rafter: [0.2, 0.165, 0.13], bleach: [0.82, 0.72, 0.52], canvas: [0.5, 0.45, 0.31], tar: [0.07, 0.06, 0.05], ash: [0.5, 0.49, 0.47] };
  const LEAF = [[0.72, 0.4, 0.12], [0.6, 0.24, 0.1], [0.78, 0.6, 0.18], [0.5, 0.3, 0.1]];   // (fresh autumn leaves, not mould)

  // a scribe's sloped desk: the lid rises away from the writer (the high edge to the north, to the windows)
  // ---- what is built, kept as plain boxes (a centre line, a width and a thickness) so the frame can be checked by arithmetic:
  //      REC is the list for the room being dressed (m._r178parts); nothing else reads it
  let REC = null;
  const rec = (o) => { if (REC) REC.push(o); return o; };
  function BMR(M, kind, p0, p1, w, d, col, mat, o) { beam3(M, p0, p1, w, d, col, mat || 0); return rec(Object.assign({ kind, p0, p1, w, d }, o)); }
  function BXR(M, kind, x0, y0, z0, x1, y1, z1, col, mat, o) { M.box(x0, y0, z0, x1, y1, z1, col, mat || 0); return rec(Object.assign({ kind, p0: [x0, (y0 + y1) / 2, (z0 + z1) / 2], p1: [x1, (y0 + y1) / 2, (z0 + z1) / 2], w: y1 - y0, d: z1 - z0 }, o)); }
  // is there something low standing or lying at this spot (a leg, a lid on the floor, a rafter)? loose things are only put where there is not
  function blocked(x, y, r) {
    if (!REC) return false;
    for (const q of REC) {
      if (!q.p0 || q.roof || q.hang || q.kind === 'cover') continue;
      const L = Math.hypot(q.p1[0] - q.p0[0], q.p1[1] - q.p0[1], q.p1[2] - q.p0[2]) || 1, dx = (q.p1[0] - q.p0[0]) / L, dy = (q.p1[1] - q.p0[1]) / L, hz = Math.hypot(dx, dy) || 1;
      const zmin = Math.min(q.p0[2], q.p1[2]) - q.d / 2 - 0.02; if (zmin > 0.4) continue;
      const sx = -dy / hz, sy = dx / hz, ex = (Math.abs(q.p1[0] - q.p0[0]) + Math.abs(q.p1[1] - q.p0[1])) / 2, c = [(q.p0[0] + q.p1[0]) / 2, (q.p0[1] + q.p1[1]) / 2];
      const u = (x - c[0]) * dx / hz + (y - c[1]) * dy / hz, v = (x - c[0]) * sx + (y - c[1]) * sy;
      if (Math.abs(u) < Math.hypot(q.p1[0] - q.p0[0], q.p1[1] - q.p0[1]) / 2 + r && Math.abs(v) < q.w / 2 + r) return true;
      void ex;
    }
    return false;
  }
  const HL = 0.6, HW = 0.28, LO = 0.46, HI = 0.62;
  const lidZ = (y, dy) => LO + (HI - LO) * (((dy) + HW) - y) / (2 * HW);   // the whole desk's lid, sloped: low at the front (south) edge
  DRAW.sdesk = function (M, p) {
    if (p.wreck) return wreckDesk(M, p);
    const hl = HL, hw = HW, x = p.x, y = p.y, lo = LO, hi = HI, col = WET.wood, lid = WET.lid;
    const zl = (yy) => lo + (hi - lo) * ((y + hw) - yy) / (2 * hw);
    M.quad([x - hl, y + hw, lo], [x + hl, y + hw, lo], [x + hl, y - hw, hi], [x - hl, y - hw, hi], [0, 0.27, 0.96], lid, 0, [[0, 0], [1.2, 0], [1.2, 0.56], [0, 0.56]]);
    rec({ kind: 'lid', quad: [[x - hl, y + hw, lo], [x + hl, y + hw, lo], [x + hl, y - hw, hi], [x - hl, y - hw, hi]], desk: [x, y], yaw: 0 });
    M.quad([x - hl, y + hw, lo - 0.035], [x + hl, y + hw, lo - 0.035], [x + hl, y - hw, hi - 0.035], [x - hl, y - hw, hi - 0.035], [0, -0.27, -0.96], mul(col, 0.7), 0, [[0, 0], [1.2, 0], [1.2, 0.56], [0, 0.56]]);
    M.box(x - hl, y + hw - 0.035, lo - 0.035, x + hl, y + hw, lo + 0.035, mul(lid, 1.1), 0);                 // the pen-ledge along the low edge
    M.box(x - hl, y - hw, hi - 0.1, x + hl, y - hw + 0.03, hi + 0.005, col, 0);                              // the back board
    for (const sa of [-1, 1]) {
      M.box(x + sa * (hl - 0.02) - 0.015, y - hw, 0.12, x + sa * (hl - 0.02) + 0.015, y + hw, lo - 0.03, mul(col, 0.9), 0);   // the end boards
      BXR(M, 'leg', x + sa * (hl - 0.05) - 0.025, y + hw - 0.05, 0, x + sa * (hl - 0.05) + 0.025, y + hw, lo - 0.035, mul(col, 0.85), 0, { leg: true });   // the front legs
      BXR(M, 'leg', x + sa * (hl - 0.05) - 0.025, y - hw, 0, x + sa * (hl - 0.05) + 0.025, y - hw + 0.05, hi - 0.035, mul(col, 0.85), 0, { leg: true });   // the back legs
    }
    BXR(M, 'shelf', x - hl + 0.03, y - hw + 0.04, 0.15, x + hl - 0.03, y + hw - 0.04, 0.18, mul(col, 0.8), 0, { desk: [x, y] });       // the shelf under, for the books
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
  // a stool, upright where it was left (its four feet are recorded: nothing may lie under them)
  function stoolAt(M, x, y, col) {
    DRAW.stool(M, { x, y, col });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rec({ kind: 'leg', leg: true, p0: [x + a * 0.06 - 0.014, y + b * 0.06, 0.12], p1: [x + a * 0.06 + 0.014, y + b * 0.06, 0.12], w: 0.028, d: 0.24 });
  }
  // ---- the desks the roof fell on, wrecked where they stood (the Kestrel came DOWN through the roof: nothing is moved or thrown;
  //      "the beams that had come down ... lay across the desks on the south side, black and soft"; which six and how are [PROPOSED])
  const WRECKS = { '4.5,5.6': 'flat', '6,5.6': 'split', '9,5.6': 'slate', '10.5,5.6': 'caved', '12,5.6': 'sag', '13.5,5.6': 'floor' };
  const wreckAt = (x, y) => WRECKS[(+x) + ',' + (+y)];
  const SLC = [0.19, 0.22, 0.29], LEADC = [0.33, 0.34, 0.37];
  // loose things, each with its bottom on a surface: a slate lying flat (returns the height of its top), a sheet of lead, a splinter
  function slateAt(M, cx, cy, zb, yaw, w, l) { const c = Math.cos(yaw) * l / 2, s = Math.sin(yaw) * l / 2, z = zb + 0.014; BMR(M, 'slate', [cx - c, cy - s, z], [cx + c, cy + s, z], w, 0.028, SLC, 6, { loose: true }); return zb + 0.028; }
  function leadAt(M, cx, cy, zb, yaw, w, l) { const c = Math.cos(yaw) * l / 2, s = Math.sin(yaw) * l / 2, z = zb + 0.007; BMR(M, 'lead', [cx - c, cy - s, z], [cx + c, cy + s, z], w, 0.014, LEADC, 1, { loose: true }); return zb + 0.014; }
  function lathAt(M, cx, cy, yaw, l) { const c = Math.cos(yaw) * l / 2, s = Math.sin(yaw) * l / 2; BMR(M, 'lath', [cx - c, cy - s, 0.0075], [cx + c, cy + s, 0.0075], 0.035, 0.015, WET.boards, 0, { loose: true }); }
  function splinterAt(M, cx, cy, yaw, l) { const c = Math.cos(yaw) * l / 2, s = Math.sin(yaw) * l / 2; BMR(M, 'splinter', [cx - c, cy - s, 0.01], [cx + c, cy + s, 0.01], 0.025, 0.02, WET.bleach, 0, { loose: true }); }
  // a jagged pale shard standing out of a break, its foot on the surface below, tapering to a point
  function shardAt(M, bx, by, bz, yaw, len, lean) {
    const c = Math.cos(yaw) * lean * len, s = Math.sin(yaw) * lean * len, p0 = [bx, by, bz + 0.02], p1 = [bx + c, by + s, bz + 0.02 + len];
    BMR(M, 'shard', p0, p1, 0.055, 0.04, WET.bleach, 0, { loose: true });
    BMR(M, 'tip', p1, [p1[0] + c * 0.6, p1[1] + s * 0.6, p1[2] + len * 0.6], 0.024, 0.02, mul(WET.bleach, 1.1), 0, { attach: true });
  }
  function wreckDesk(M, p) {
    const x = p.x, y = p.y, hl = HL, hw = HW, col = WET.wood, lid = WET.lid, raf = WET.rafter, pale = WET.bleach, k = p.k || 0, kind = p.wreck, own = { desk: [x, y] };
    const L = (kn, p0, p1, w, d, c, o) => BMR(M, kn, p0, p1, w, d, c, 0, Object.assign({ loose: true }, own, o));
    const leg = (cx, cy, h) => BXR(M, 'leg', cx - 0.025, cy - 0.025, 0, cx + 0.025, cy + 0.025, h, mul(col, 0.85), 0, { leg: true });
    const fullLegs = (sides) => { for (const sa of sides) { leg(x + sa * (hl - 0.05), y + hw - 0.025, LO - 0.035); leg(x + sa * (hl - 0.05), y - hw + 0.025, LO - 0.035); M.box(x + sa * (hl - 0.02) - 0.015, y - hw, 0.12, x + sa * (hl - 0.02) + 0.015, y + hw, LO - 0.03, mul(col, 0.9), 0); } };
    const shelf = () => BXR(M, 'shelf', x - hl + 0.03, y - hw + 0.04, 0.15, x + hl - 0.03, y + hw - 0.04, 0.18, mul(col, 0.8), 0, own);
    const lyingLeg = (cx, cy0, cy1) => { L('leg', [cx, cy0, 0.025], [cx, cy1, 0.025], 0.05, 0.05, mul(col, 0.85), { lying: true }); BMR(M, 'tip', [cx, cy1, 0.025], [cx, cy1 + 0.04, 0.025], 0.06, 0.06, pale, 0, { attach: true }); };
    const lidTop = (xa, za, xb, zb, xx) => za + (xx - xa) / (xb - xa) * (zb - za) + 0.02;
    if (kind === 'flat') {   // crushed flat under heaped slates, a sheet of lead and a rafter; the legs buckled to stumps, the top on them
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) leg(x + sx * 0.57, y + sy * 0.25, 0.12);
      L('lid', [x - 0.6, y, 0.14], [x + 0.02, y, 0.14], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 }); L('lid', [x + 0.05, y, 0.14], [x + 0.6, y, 0.14], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 });
      for (let i = 0; i < 6; i++) shardAt(M, x + 0.035, y - 0.22 + i * 0.088, 0.16, 3.2 * hash(k, i, 231), 0.12 + 0.12 * hash(k, i, 232), 0.18 + 0.3 * hash(k, i, 233));
      const t1 = slateAt(M, x - 0.3, y - 0.05, 0.16, 0.3, 0.26, 0.42); slateAt(M, x + 0.1, y + 0.06, 0.16, -0.5, 0.26, 0.42);
      const t3 = slateAt(M, x - 0.32, y - 0.04, t1, 0.5, 0.22, 0.34); leadAt(M, x - 0.31, y - 0.04, t3, 0.4, 0.26, 0.28);
      L('rafter', [x + 0.45, y - 1.1, 0.1], [x + 0.45, y + 0.2, 0.26], 0.17, 0.2, raf, { fallen: true });
      BMR(M, 'tip', [x + 0.45, y - 1.1, 0.1], [x + 0.45, y - 1.16, 0.1], 0.19, 0.22, pale, 0, { attach: true });
    } else if (kind === 'split') {   // broken in two by the rafter that still lies across the break, the halves angled down into a V
      fullLegs([-1, 1]);
      L('rafter', [x, y - 1.1, 0.1], [x, y + 0.95, 0.1], 0.17, 0.2, raf, { fallen: true });
      BMR(M, 'tip', [x, y - 1.1, 0.1], [x, y - 1.16, 0.1], 0.19, 0.22, pale, 0, { attach: true });
      L('lid', [x - 0.6, y, 0.48], [x - 0.07, y, 0.22], 0.56, 0.04, lid, { lidOf: 1, yaw: 0, hinged: true }); L('lid', [x + 0.6, y, 0.48], [x + 0.07, y, 0.22], 0.56, 0.04, lid, { lidOf: 1, yaw: 0, hinged: true });
      for (let i = 0; i < 5; i++) for (const sa of [-1, 1]) shardAt(M, x + sa * 0.1, y - 0.24 + i * 0.12, lidTop(x - 0.6, 0.48, x - 0.07, 0.22, x - 0.1) - 0.0, 3.2 * hash(k, i + 5 * (sa + 1), 234), 0.1 + 0.12 * hash(k, i, 235), 0.2 + 0.3 * hash(k, i, 236));
    } else if (kind === 'slate') {   // a big slate standing out of the lid, driven through it; the desk is otherwise whole
      DRAW.sdesk(M, Object.assign({}, p, { wreck: null }));
      BMR(M, 'slate', [x - 0.06, y + 0.08, 0.4], [x + 0.06, y - 0.04, 1.28], 0.55, 0.04, SLC, 6, { loose: true, driven: true });
      for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283, bx = x + Math.cos(t) * 0.3, by = y + Math.sin(t) * 0.12; shardAt(M, bx, by, LO + (HI - LO) * ((y + hw) - by) / (2 * hw), t, 0.1 + 0.1 * hash(i, 6, 178), 0.5); }
    } else if (kind === 'caved') {   // the top caved in, its planks broken down into the desk, and the books fallen through onto the shelf
      fullLegs([-1, 1]); shelf();
      L('lid', [x - 0.6, y, 0.45], [x - 0.3, y, 0.45], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 }); L('lid', [x + 0.6, y, 0.45], [x + 0.3, y, 0.45], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 });
      L('lid', [x - 0.3, y - 0.03, 0.46], [x - 0.06, y - 0.03, 0.2], 0.34, 0.04, lid, { lidOf: 1, yaw: 0, hinged: true }); L('lid', [x + 0.3, y + 0.03, 0.46], [x + 0.06, y + 0.03, 0.2], 0.34, 0.04, lid, { lidOf: 1, yaw: 0, hinged: true });
      for (let i = 0; i < 4; i++) { shardAt(M, x - 0.29, y - 0.2 + i * 0.13, 0.47, 3.2 * hash(k, i, 237), 0.12 + 0.1 * hash(k, i, 232), 0.2); shardAt(M, x + 0.29, y - 0.2 + i * 0.13, 0.47, 3.2 * hash(k, i + 4, 237), 0.12 + 0.1 * hash(k, i, 238), 0.2); }
      slateAt(M, x + 0.12, y - 0.1, 0.18, 0.7, 0.2, 0.3);
    } else if (kind === 'sag') {   // the legs at one end buckled: the top sags from the standing end down to the floor at the other
      fullLegs([-1]);
      L('lid', [x - 0.6, y, 0.45], [x + 0.6, y, 0.04], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 });
      lyingLeg(x + 0.7, y - 0.25, y + 0.12); lyingLeg(x + 0.76, y - 0.12, y + 0.22);
      for (let i = 0; i < 4; i++) shardAt(M, x + 0.1, y - 0.2 + i * 0.13, lidTop(x - 0.6, 0.45, x + 0.6, 0.04, x + 0.1) - 0.02, 3.2 * hash(k, i, 239), 0.12 + 0.1 * hash(k, i, 232), 0.2);
    } else if (kind === 'floor') {   // all four legs snapped: the top lies flat on the floor at its spot, the legs lying beside it
      L('lid', [x - 0.6, y, 0.02], [x - 0.01, y, 0.02], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 }); L('lid', [x + 0.03, y, 0.02], [x + 0.6, y, 0.02], 0.56, 0.04, lid, { lidOf: 1, yaw: 0 });
      lyingLeg(x + 0.68, y - 0.25, y + 0.1); lyingLeg(x + 0.74, y - 0.18, y + 0.2); lyingLeg(x + 0.8, y - 0.25, y + 0.05); lyingLeg(x + 0.86, y - 0.2, y + 0.15);
      for (let i = 0; i < 5; i++) shardAt(M, x + 0.01, y - 0.22 + i * 0.11, 0.04, 3.2 * hash(k, i, 241), 0.1 + 0.12 * hash(k, i, 232), 0.25);
    }
  }
  // what the fall put on the floor round the wrecks and under the gash: slates, laths, splinters, lead, a patch of plaster dust; each lies
  // flat on the floor, and is put only where no leg stands and nothing else lies (checked against what has been built)
  function rubbleAll(M, wrecks, g) {
    const dust = (cx, cy, r, a) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c, 0.006]; M.quad(P(-r, -r * 0.7), P(r, -r * 0.8), P(r * 0.9, r * 0.6), P(-r * 0.8, r * 0.7), [0, 0, 1], [0.52, 0.5, 0.45], 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); };
    wrecks.forEach(([x, y, k]) => {
      dust(x - 0.1, y + 0.45, 0.45, 0.3 + hash(k, 1, 241));
      let n = 0;
      for (let i = 0; i < 40 && n < 9; i++) {
        const r = 0.7 + 1.0 * hash(k, i, 242), a = (hash(k, i, 243) - 0.1) * 3.1, px = x + Math.cos(a) * r * 1.2, py = y + Math.sin(a) * r * 0.9 + 0.1, yaw = hash(k, i, 244) * 3.1;
        if (blocked(px, py, 0.3)) continue; slateAt(M, px, py, 0, yaw, 0.14 + 0.18 * hash(k, i, 245), 0.2 + 0.3 * hash(k, i, 246)); n++;
      }
      for (let i = 0, c = 0; i < 20 && c < 3; i++) { const px = x + (hash(k, i, 247) - 0.5) * 2.2, py = y + (hash(k, i, 248) - 0.2) * 1.8; if (blocked(px, py, 0.4)) continue; lathAt(M, px, py, hash(k, i, 249) * 3.1, 0.5 + 0.4 * hash(k, i, 250)); c++; }
      for (let i = 0, c = 0; i < 24 && c < 4; i++) { const px = x + (hash(k, i, 251) - 0.5) * 2.0, py = y + (hash(k, i, 252) - 0.2) * 1.6; if (blocked(px, py, 0.2)) continue; splinterAt(M, px, py, hash(k, i, 253) * 3.1, 0.12 + 0.15 * hash(k, i, 254)); c++; }
      for (let i = 0; i < 12; i++) { const px = x - 0.9 + (hash(k, i, 255) - 0.5) * 0.8, py = y + 0.3 + (hash(k, i, 256) - 0.5) * 1.0; if (blocked(px, py, 0.4)) continue; leadAt(M, px, py, 0, 0.5 + hash(k, i, 257), 0.18, 0.6); break; }
    });
    void g;
  }
  // ============================================================ 3. THE BOOKS ON THE DESKS, AND HOW THEY ROT
  // The roof came down only days before the player arrives (Book Four, 1244, 1262), so the books nothing fell on are whole: they
  // are put on the desks and shelves to be read, and then they decay with the game's own days (G.day and G.tod, never the wall
  // clock; no random numbers: a seeded hash per book and word), faster the more they are open to the weather: under the gash and
  // in the rain, then on an open desk, then on a shelf under the canvas, then inside a desk. A book you take stops rotting at the
  // age it had when you took it (G.flags.r178c, "number:tenths-of-a-day,..." validated on read); the day of the breach is kept in
  // G.flags.r178d (the first day the cutter chase is over, or the first day the room is entered). Everything here is [PROPOSED]:
  // the books, their places, the rates and the curve. Switches: GFX.rooms178 (all of it) and GFX.rot178 (off: the books stay as they are).
  const BK = [
    { t: S("The Hymn of the Eleventh Bell, half copied"), m: S("A copying-book, scribe Cinnabar, 416 SR"), l: S("A copying-book open at a hymn. The last line is unfinished and the pen lies across it."), p: [S("Eleventh bell, and the lamps trimmed. / Eleventh bell, and the doors barred. / Who has not come in has been counted. / Who has been counted is not lost. / Eleventh bell, and the stoves banked low. / Eleventh bell, and the names read through, / and if the reader's voice should fail,"), S("In the margin, small: The Office wants the pitched hand taken out of every copy that goes to the Organum. I have copied this one in the old hand anyway. Let them find it, and let them have to ask what it says.")], at: ["lid", 4.5, 3.3] },
    { t: S("A Reckoning of Ink for the Month"), m: S("The duty-scribe's ink account, 416 SR"), l: S("A narrow account-book, the columns ruled in red. Ink, gall and vinegar, by the pint."), p: [S("Oak-gall, four pounds, from the Woods' own oaks, which are the only oaks the Office has not yet counted. Copperas, one pound. Gum, half a pound. Rain-water, the whole of the butt by the east door. Vinegar for the desks: three pints, to be used on the last day of the month and not before, whatever the clerks say about the smell."), S("Brought forward from last month: nothing. Carried to next month: nothing. Somebody has written under the total, in a hand that is not the duty-scribe's: Who is going to make it, after us?")], at: ["lid", 6.0, 3.3] },
    { t: S("Register of Skins, Received and Sent"), m: S("The vellum-ledger, 415 to 416 SR"), l: S("A tall ledger, bound in calf, ruled by hand. Skins received on the left, skins sent on the right."), p: [S("Received, spring 415: forty skins, calf, from the tannery at Whisper-Grove, good, with two flayed through. Received, summer: thirty-eight, calf. Received, Harvestmonth: none. The tannery has no more to send, or has been told not to."), S("Sent, to the Organum, by order of the Office of the Catalogue: the whole of the north press, the whole of the south press, every register older than three hundred years. Four hundred and twelve skins' worth, in sixty-one crates. The Registrar's receipt is pinned here. It says only: Received. It does not say what.")], at: ["lid", 7.5, 3.3] },
    { t: S("A Page of the Cleaning-Roll"), m: S("The scriptorium's cleaning-roll, 416 SR"), l: S("A single stiff sheet in a frame, ruled in columns. Names down one side and a month across the top."), p: [S("Desks to be cleaned with vinegar on the last day of every month, each scribe her own desk and the desk beside it for her penance, if she has one. Floor, by the novices. Stoves, by the duty-scribe, ash to the compost, never to the floor. Windows, by whoever is tallest."), S("The last column is the month of Harvestmonth, 416. Every name has a tick but one, and under that one someone has written, in a very steady hand: Left in order of rank, and tidily. The desks were done. I did mine twice.")], at: ["lid", 9.0, 3.3] },
    { t: S("Synod Ruling Thirty-One: On the Transfer of Registers"), m: S("A printed ruling of the Iron Synod, 416 SR"), l: S("A printed sheet, folded in three and sealed with the Synod's iron wheel. Somebody has underlined most of it."), p: [S("The Synod, considering that registers kept outside the Office's own custody are registers kept at the Office's risk, and considering that the House of the Silent Veil has kept such registers for eleven hundred years without once being asked to account for them, rules that all registers in the House's keeping are transferred to the Organum for safe-keeping, to be consulted by application, and that the House's scribes are thereafter at the Office's disposal."), S("Underlined: safe-keeping. In the margin, in the Rule's own words: Do not comfort yourself. Below, in another hand: She is right. It is not safe-keeping. It is a cellar.")], at: ["lid", 12.0, 3.3] },
    { t: S("The Stove-Book"), m: S("Kept by whoever lit the east stove, 414 to 416 SR"), l: S("A small greasy book, tied shut with a lace. Each page is a day and each day is a line."), p: [S("Second bell. Lit the east stove, split kindling, six logs of hornbeam. The vellum cold to the touch until the third bell. Ink thick. Two novices late, forgiven. The stove draws well when the wind is in the north."), S("Second bell. Lit the east stove. No kindling left; used the Synod's circular on the Standing Law, which I judged its best use. Second bell. Lit the stove. Second bell. Lit the stove. Last page: Second bell. I lit it. It is the last time I will. It drew very well.")], at: ["lid", 13.5, 3.3] },
    { t: S("The Standing Law, with a Clerk's Notes"), m: S("A bound extract, the Office's copy, with pencil"), l: S("A thin bound extract of the Standing Law. The margins are crowded with small, tidy, disapproving pencil."), p: [S("Article nine: A record is a record only when the Office holds it. (Pencil: Then the House's eleven hundred years are not records. They are what, rumour?) Article twelve: No person shall write the names of the dead without licence. (Pencil: Then we have been unlicensed since the first age. We shall endeavour to continue.)"), S("Article twenty: Wherever the text is silent, the Office is silent. Last note, on the back board, pressed so hard the pencil has gone through: The text is not silent. It is gagged. Somebody should write that down. Somebody should always write that down.")], at: ["lid", 7.5, 5.6] },
    { t: S("A Letter, Not Sent"), m: S("Found under the lid of a desk, 416 SR"), l: S("A folded letter, wedged in the book-well under the lid. It is addressed, and has never been sealed."), p: [S("Dear Hanne, they say you can see the Veil-house's lights from the Woods' edge on a clear night, which I do not believe, because we have never lit more than two. I am writing to say I am well. I am writing to say the bread is poor. I am writing to say the Office has asked us to be tidy about leaving, and I have never been tidier in my life."), S("I have copied your name into the register of the living, which the Rule does not forbid. It is the only list in the House that is not full. If you come to the Woods, come by the east door. We always leave it on the latch.")], at: ["cubby", 6.0, 3.3] },
    { t: S("The Little Office of the Hours"), m: S("A scribe's own copy, much thumbed"), l: S("A small prayer-book, worn at one corner and soft with handling. It was kept where the hand falls first."), p: [S("At the first bell, before you open your eyes: I am here. At the second bell, before you light the stove: I am here. At the third bell, before you touch the pen: what I write will be what happened. At the fourth bell, before you eat: and whom it happened to. At the sixth, in the afternoon, when the light goes thin: and I will not comfort myself."), S("The margins are full of ticks, one for each day, years of them, in two kinds of ink. On the last page, in a different pencil, small: I am still here.")], at: ["cubby", 10.5, 3.3] },
    { t: S("A List of the House's Complaints"), m: S("In the hand of the scribe styled Woad, 415 SR"), l: S("A single sheet, closely written, headed with a number that has been scratched out and written again, larger."), p: [S("One. The stoves are lit at the second bell and by the fifth the ink has thickened. Two. The Office's inspectors do not wipe their feet. Three. The tannery's skins are thinner every year and the Office's price is the same. Four. We were asked to write what happened and we were asked to stop. We cannot do both."), S("Five, in a different ink, added later: We have decided to write it down anyway and to leave it where we are certain it will not be read, so that it will exist.")], at: ["cubby", 12.0, 3.3] },
    { t: S("A Receipt-Book of Small Remedies"), m: S("Kept in a desk by the south wall, 410 to 416 SR"), l: S("A narrow notebook of receipts, the pages stained by what was made from them."), p: [S("For cold hands at the desk: wool mittens with the fingers cut off, and a hot stone in the lap. For ink that will not flow: a pinch of salt and patience. For the cough that comes to every scribe in the third winter: honey and thyme, and a window opened for an hour on the south side, where the wind is kind."), S("For the grief that has no cure: copy out one name, slowly, in the best hand you have. It does not help. It is not meant to. But it is a thing to do with the hands.")], at: ["cubby", 7.5, 5.6] },
    { t: S("Hymnal of the Hours, First Part: Lauds and the Stove"), m: S("Copied fair, the House's own notation, 398 SR"), l: S("A thick hymnal in the House's pitched hand, the notes cut like small wedges."), p: [S("For the second bell, while the stove is lit: / A small fire for a cold room, / A small light for a long page, / A small voice for a large silence, / And the three together are a House."), S("A note at the foot, in a later hand: Sung flat on purpose in the third line. The first scribe who sang it right was dismissed for pride.")], at: ["shelf", 0] },
    { t: S("Hymnal of the Hours, Second Part: Vespers and the Names"), m: S("Copied fair, 398 SR, with later additions"), l: S("The second volume of the hymnal. The Vespers pages are the most worn."), p: [S("When the light goes, we read. Not to remember. To be the place where it is kept. A name is a door left on the latch, and we are the latch, and we are tired, and we hold. The hymn is only the reading with a tune on it, so that the youngest and the oldest can carry it between them over the long names."), S("On the flyleaf, a tally of the years this volume has been sung from, in fives. The last mark has been added with a different pen, shakily: and one more.")], at: ["shelf", 0] },
    { t: S("Hymnal of the Seasons: Harvestmonth"), m: S("Seasonal copy, 404 SR"), l: S("A slim volume with a sheaf of corn pressed flat between the pages, long since gone to dust."), p: [S("The apples are in and the cellar is full. The Woods are red and the pool is still. Sing the long notes now, for the days are short, and there will be time. Harvestmonth is the month of counting: what the year gave, what the year took, and which names are to be entered before the frost.")], at: ["shelf", 0] },
    { t: S("The Hymn for the Names, in Four Voices"), m: S("The House's oldest surviving setting, copied 380 SR"), l: S("A heavy sheet-book, the staves ruled in four colours of ink, one for each voice."), p: [S("The first voice carries the name. The second carries the age. The third carries the trade, and the fourth the last thing said, if it was heard. Sung together, one name takes the length of a breath. A hundred names take a morning. The House has never sung all of them. It was not built to finish; it was built to continue.")], at: ["shelf", 0] },
    { t: S("Synod Ruling Twelve: On the Licensing of Copyists"), m: S("A printed ruling of the Iron Synod, 412 SR"), l: S("A printed ruling, the first of three the House kept pinned together."), p: [S("All persons who copy for hire or for the keeping of any record shall hold the Office's licence. The licence shall be renewed every year at the Organum, in person, on the Office's calendar. Houses of long standing shall be exempt from the fee but not the form.")], at: ["shelf", 1] },
    { t: S("Synod Ruling Nineteen: On the Burning of Duplicate Material"), m: S("A printed ruling of the Iron Synod, 414 SR"), l: S("The second ruling. The margin has a ruled line, ink and pencil, down the whole of its length."), p: [S("Where a record is held in more than one copy, the surplus copies shall be destroyed, the Office retaining the principal. Surplus shall include any copy made without the Office's licence, any copy held in a place the Office has not inspected, and any copy a person might reasonably be expected to remember."), S("Pencil, next to the last clause, very small: Which means anyone who has read it.")], at: ["shelf", 1] },
    { t: S("Synod Ruling Twenty-Seven: On Fuel and Light in the Houses"), m: S("A printed ruling of the Iron Synod, 415 SR"), l: S("A dull ruling, much less underlined than the others. It was a ruling nobody thought important."), p: [S("Houses in receipt of the Office's allowance shall burn no more than six logs a day in any one stove, nor more than two candles in any one room. Allowances shall be reviewed at the quarter, and reduced in houses that have not demonstrated need."), S("Under it, one line, in the duty-scribe's hand: Six logs. I counted. It is not enough for a room this size. I lit seven.")], at: ["shelf", 1] },
    { t: S("The Office's Letter of Absorption"), m: S("A fair copy kept by the House, 416 SR"), l: S("A fair copy of a letter on the Office's grey paper. The House kept it, the way you keep a splinter you cannot pull."), p: [S("The Office of the Catalogue has the honour to inform the House of the Silent Veil that, in the interest of efficiency and of the permanent safety of the record, the House is hereby absorbed into the Office's holdings, with effect from the first of Harvestmonth. The House's scribes will be reassigned. The House's building is no longer required."), S("Signed, for the Registrar-General: a clerk. His name is not legible. Under it, the House's reply, in full: We have received your letter. It will be kept.")], at: ["shelf", 1] },
    { t: S("Ledger of Skins Received, 413"), m: S("The vellum-ledger of the year 413 SR"), l: S("A ledger of a good year, the columns full, the hand easy. Nothing in it is in a hurry."), p: [S("Forty skins in the spring, forty in the summer, forty-two in the autumn, the extra two a gift from the tanner's wife with a note: for the little ones, for practice. Calf for the Rule's copies, kid for the hymnals, sheep for the day-books. Paid in full each quarter; no complaint on either side.")], at: ["shelf", 2] },
    { t: S("The Fuel-Book of the East Stove"), m: S("Kept by the duty-scribe, 412 to 416 SR"), l: S("A fuel ledger, the tallies in fives. The columns are all the same until the last page."), p: [S("Hornbeam, forty loads. Beech, twelve. Oak, none; oak is for the beams, not the fire, and the House has never burned its own roof. A load is what two novices can carry on a pole between them, for which the novices are paid in extra bread."), S("The last page: Loads for the year 416: eleven. Loads remaining: all. The woodshed is full. The woodshed will be full.")], at: ["shelf", 2] },
    { t: S("The Kitchen's Day-Book"), m: S("The kitchens below the scriptorium, 415 SR"), l: S("A greasy day-book of the kitchens, smelling faintly of onions even now."), p: [S("Bread, forty loaves a day, thirty-one on Rootday when the baker is ill. Soup, in the big pot. Cheese when the dairy-woman remembers. Beer, small, for the novices; strong, for the scribes who have copied more than three hundred lines. The smell comes up through the floor of the scriptorium every morning, and the novices say that is the best part of the work.")], at: ["shelf", 2] },
    { t: S("The Register of Copies Lent"), m: S("The lending-book, 406 to 416 SR"), l: S("A lending-book: who borrowed what, from whom, and whether it came back."), p: [S("A copy of the Rule, to the schoolmaster at Whisper-Grove: returned. A hymnal, to a cantor passing through from the Reach: returned, with a pressed flower in it, which we kept. The Almanack of 399, to a farmer: returned, with a thumbprint. The register of the burials of the Mausoleum, to the Office, for inspection, 416: not returned. Not returned. Not returned.")], at: ["shelf", 2] },
    { t: S("The Rule of the House, with the Marginal Notes of Four Hands"), m: S("A copy of the Rule, annotated over sixty years"), l: S("A copy of the Rule, so crowded with marginal notes that the printed text is a skeleton for them."), p: [S("Beside the first rule, in brown ink: Everything else is only this, explained. Beside the second, in black: And what it means is that someone is going to read it who has never met them. Beside the third, in pencil, pressed deep: I have tried. I have tried every day for thirty years. I have comforted myself every single time.")], at: ["shelf", 3] },
    { t: S("Questions of Novices, with the Answers Given"), m: S("Kept for the teaching of the youngest, 400 SR"), l: S("A battered primer in question and answer, made to be read aloud by a tired teacher."), p: [S("Why must the ink be black? Because the page is white and the eye must find it in a poor light. Why must the hand be level? Because a crooked line is hard to forgive and harder to forget. Why do we keep the names of those we never met? Because someone must, and we are here."), S("In the margin, in a small round hand: What if nobody comes? Underneath, in an older hand: Then we have kept it for nobody, which is the hardest and the truest way.")], at: ["shelf", 3] },
    { t: S("A List of Corrections, Fourth Quarter"), m: S("Kept by the scribe styled Woad, 413 SR"), l: S("A list of mistakes found in the House's copies: each line a small apology."), p: [S("Hymnal, p. 14: a flat for a natural, three times. Register of the living, p. 90: a woman entered under her mother's name; the daughter is not dead, and must be moved. Day-book, p. 212: the duty-scribe has written the stove lit when it was the lamp. A single error in a thousand lines is a good record; the House is not satisfied with it.")], at: ["shelf", 3] },
    { t: S("Draft of a Petition to the Registrar-General"), m: S("Thrown from a desk by the fall, 416 SR"), l: S("A sheaf of pages flung from a crushed desk. The top page is a draft, crossed out and begun again."), p: [S("To Registrar-General Quist, with respect: We ask only that the registers be kept together and in the order in which we have kept them, since the order is itself a record. We ask only that the scribes be allowed to visit them. We ask only that they not be burned."), S("Crossed out, all of it, and under it, in a harder hand: We ask nothing. They will do as they have decided. Write what happened.")], at: ["spill", 4.5, 5.6] },
    { t: S("An Account of the Last Night in the House"), m: S("By a scribe who did not give her name, 416 SR"), l: S("A few loose pages, flung out when the desk split. The writing is rapid and not very neat."), p: [S("The last night in the House. We sat up. Nobody wanted to be the first to say that it was the last. At the second bell somebody lit the east stove from habit and somebody else laughed and then did not laugh. We read the names, all of them, the whole night, in four voices and then three and then two. By morning one of us was reading alone and we let her."), S("We left in order of rank, and tidily. I do not know what I expected to feel when I put down the pen. It was only a pen. It had taken thirty-one years to become something else.")], at: ["spill", 6.0, 5.6] },
    { t: S("A Hymnal, with a Boot-Print"), m: S("The hymn of the Eleventh Bell, a fair copy"), l: S("A hymnal lying face-down in the wreck, a clean boot-print across its open page."), p: [S("Eleventh bell, and the lamps trimmed. Eleventh bell, and the doors barred. Who has not come in has been counted. Who has been counted is not lost."), S("Whoever copied this did not know the second verse, or has not been shown it. The page ends, and the pen has been laid down on the empty space beneath, as though it were still intended to be finished.")], at: ["spill", 9.0, 5.6] },
    { t: S("A Scribe's Commonplace Book, Splintered"), m: S("The sayings of a scribe, thrown from a tilted desk"), l: S("A commonplace book thrown clear of a desk that has fallen on its side. It has lost its cover to a splinter."), p: [S("The pen is not a weapon. It is a drill. We go down by it, into what happened, slowly, through the layers of what was said about it, until we reach something that was not said and was not meant to be said and is true. That is all the craft there is. The rest is vinegar and patience.")], at: ["spill", 10.5, 5.6] },
    { t: S("A Fair Copy of the Eleventh-Bell Rule"), m: S("A half of a copy, from a desk with its end smashed"), l: S("The half of a copy: a book torn along its spine when the desk-end was driven down, the pages fanned across the floor."), p: [S("Eleventh bell. The doors are to be barred, the stove banked, the lamps put out by the last one in. The duty-scribe shall walk the long room once with a candle and say the names of the desks aloud, each by its place and each by whoever last sat there, so that nothing in the room is left unaccounted for in the night.")], at: ["spill", 12.0, 5.6] },
    { t: S("A Desk-Calendar, Counting Down"), m: S("A scribe's private calendar, 416 SR"), l: S("A narrow calendar caught under a desk that has been shoved against the stove. The days are crossed off, and then the crossing-off stops."), p: [S("Seven days. Six. Five. (A neat line through each.) Four, three. Two. One. The last cross is very small and very carefully made, and beneath it: I have decided to count it as a day I lived in the House, and not as the day I left.")], at: ["spill", 13.5, 5.6] }
  ];
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const BKI = 'r178b_';
  const rotOn = () => { try { return on() && (typeof GFX === 'undefined' || GFX.rot178 !== false); } catch (e) { return false; } };
  const flagsOf = () => (hasG() ? G.flags : null);
  const MARKS_W = [S('[illegible]'), S('[...]'), S('[eaten away]'), S('[stained]')];
  const MARKS_L = [S('[the rest of the line is lost]'), S('[a line gone to the damp]'), S('[the ink has run here]')];
  const RATE = { hole: 2.0, open: 1.0, shelfT: 0.6, shelfW: 0.35, cubby: 0.25, spill: 2.2 };   // days of rot per day, by exposure
  const STAGES = [0, 1.5, 4, 7, 60];   // whole, damp, mould, loss of the text, pulp (in days of rot)
  const stageOf = (a) => (a < STAGES[1] ? 0 : a < STAGES[2] ? 1 : a < STAGES[3] ? 2 : a < STAGES[4] ? 3 : 4);
  const lossOf = (a) => (a < STAGES[3] ? 0 : Math.min(1, Math.pow((a - STAGES[3]) / (STAGES[4] - STAGES[3]), 0.8)));
  // the day of the breach
  // The breach is stored in hours (G.flags.r178h = game day x 24 + hour), so a first visit at 23:00 is age 0, not 1.92 days. r178d keeps the
  // whole day (old saves have only that: read as the start of that day, never later than the visit, so never older than 0 at first sight).
  const nowHours = () => (hasG() ? (+G.day || 0) * 24 + (Number.isFinite(+G.tod) ? +G.tod * 24 : 0) : 0);
  function breachHours(note) {
    const f = flagsOf(); if (!f) return null;
    let h = f.r178h;
    if (!(typeof h === 'number' && Number.isFinite(h) && h >= 0 && h < 2400000)) {
      const d = f.r178d;
      if (typeof d === 'number' && Number.isInteger(d) && d >= 0 && d < 100000) { h = d * 24; f.r178h = h; }
      else { if (!note) return null; h = nowHours(); f.r178h = h; f.r178d = Math.floor(h / 24); }
    }
    return h;
  }
  const breachDay = (note) => { const h = breachHours(note); return h == null ? null : Math.floor(h / 24); };
  function noteBreach() {
    const f = flagsOf(); if (!f || (f.r178h !== undefined || f.r178d !== undefined)) return;
    if ((Number(f.c68) | 0) >= 1 || f.part4) breachHours(true);
  }
  const daysSince = () => { const h = breachHours(false); if (h == null || !hasG()) return 0; return Math.max(0, (nowHours() - h) / 24); };
  const FZ_RE = /^\d{1,2}:\d{1,5}(,\d{1,2}:\d{1,5})*$/;
  function frozenMap() {
    const f = flagsOf(), s = f && f.r178c, o = Object.create(null);
    if (typeof s !== 'string' || !FZ_RE.test(s)) return o;
    for (const kv of s.split(',')) { const [n, t] = kv.split(':').map(Number); if (n < BK.length) o[n] = t / 10; }
    return o;
  }
  function freezeBook(n, a) {
    const f = flagsOf(); if (!f) return;
    const o = frozenMap(); o[n] = Math.max(0, Math.min(9999, a));
    f.r178c = Object.keys(o).map(Number).sort((x, y) => x - y).map((k) => k + ':' + Math.round(o[k] * 10)).join(',');
  }
  const collected = (n) => frozenMap()[n] !== undefined;
  // where a book is, and so how fast it goes: the gash runs across the middle of the roof
  const SHELF_AT = [[1.5, 1.3], [6.5, 1.3], [11.5, 1.3], [1.3, 2.5]], STACK_AT = [[1.75, 2.1], [6.5, 2.15], [11.5, 2.15], [2.1, 3.15]];
  const GASH = [5.0, 13.0];   // [PROPOSED] where the roof is open, along the room
  function classOf(b) {
    const w = b.at, x = w[0] === 'shelf' ? SHELF_AT[w[1]][0] : w[1], inGash = x > GASH[0] && x < GASH[1];
    if (w[0] === 'spill') return 'spill';
    if (w[0] === 'cubby') return 'cubby';
    if (w[0] === 'shelf') return inGash ? 'shelfT' : 'shelfW';
    return inGash ? 'hole' : 'open';
  }
  // the age of a book in days of rot: frozen when it was taken, else the days since the breach by its exposure
  function ageOf(n) {
    if (!rotOn()) return 0;
    const z = frozenMap()[n]; if (z !== undefined) return z;
    return daysSince() * RATE[classOf(BK[n])];
  }
  // ---------------------------------------------------------------------------------------------------------------------------------
  // THE ROT, AS A PLACE ON THE PAGE. Each page of each book has 2 to 5 seeds of decay, set by a seeded hash of (book, page) and never by
  // chance: in a corner, along the fore-edge or the foot (where the water wicks in), in the gutter, or in the middle (a drip, a slate's grit).
  // A seed never moves. With the days of rot it grows outward in its own lobed shape (day 20 is day 10's damage, grown), neighbours merge,
  // and the words under it are lost: the text is laid out on a fixed grid of 40-character lines, and a word is lost when a patch lies over
  // it, so the middle ones eat holes through lines and the edge ones eat their ends. Wear (dog-ears, a grubby fore-edge, a crease, a
  // thumb-smudge) is fixed by the book and is there from day 0.
  const PGW = 40, KINDS = ['corner', 'fore', 'bottom', 'gutter', 'middle'], AR = 1.5;
  const SEEDS = new Map();
  function seedsOf(n, pi) {   // pi = -1 for the cover of the 3D book
    const key = n * 64 + pi + 1; let r = SEEDS.get(key); if (r) return r;
    const cnt = 2 + Math.floor(hash(n, pi + 7, 401) * 4), order = KINDS.map((k, i) => [hash(n, pi + 7, 410 + i), k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    r = [];
    for (let i = 0; i < cnt; i++) {
      const kind = order[i], h = (j) => hash(n, pi + 7, 420 + i * 10 + j); let cu, cv, t0, rmax;
      if (kind === 'corner') { cu = h(0) < 0.5 ? 0.03 : 0.97; cv = h(1) < 0.5 ? 0.05 : 0.95; t0 = 3 + 5 * h(2); rmax = 0.3 + 0.26 * h(3); }
      else if (kind === 'fore') { cu = 0.985; cv = 0.12 + 0.76 * h(1); t0 = 1.5 + 3 * h(2); rmax = 0.3 + 0.28 * h(3); }
      else if (kind === 'bottom') { cu = 0.12 + 0.76 * h(0); cv = 0.985; t0 = 1.5 + 3.5 * h(2); rmax = 0.3 + 0.26 * h(3); }
      else if (kind === 'gutter') { cu = 0.015; cv = 0.12 + 0.76 * h(1); t0 = 2 + 4 * h(2); rmax = 0.28 + 0.24 * h(3); }
      else { cu = 0.25 + 0.5 * h(0); cv = 0.25 + 0.5 * h(1); t0 = 6 + 8 * h(2); rmax = 0.2 + 0.2 * h(3); }
      r.push({ kind, cu, cv, t0: t0 * 0.75, rmax: rmax * 1.1, tf: 40 + 16 * h(4), ph: [h(5) * 6.28, h(6) * 6.28, h(7) * 6.28, h(8) * 6.28], am: [0.14 + 0.1 * h(9), 0.1 + 0.08 * h(5), 0.07 + 0.06 * h(6), 0.04 + 0.04 * h(7)] });
    }
    SEEDS.set(key, r); return r;
  }
  const rOf = (s, a) => (a <= s.t0 ? 0 : s.rmax * Math.pow(Math.min(1, (a - s.t0) / (s.tf - s.t0)), 0.65));
  const lobe = (s, th) => 1 + s.am[0] * Math.sin(2 * th + s.ph[0]) + s.am[1] * Math.sin(3 * th + s.ph[1]) + s.am[2] * Math.sin(5 * th + s.ph[2]) + s.am[3] * Math.sin(8 * th + s.ph[3]);
  // how deep inside a patch a point of the page (u, v in 0..1) lies: 0 at its edge, 1 at its seed, negative outside
  function depthAt(s, a, u, v) {
    const R = rOf(s, a); if (R <= 0) return -1;
    const dx = u - s.cu, dy = (v - s.cv) / AR, d = Math.hypot(dx, dy), e = R * lobe(s, Math.atan2(dy, dx));
    return 1 - d / e;
  }
  const depthMax = (n, pi, a, u, v) => { let m = -1; for (const s of seedsOf(n, pi)) { const d = depthAt(s, a, u, v); if (d > m) m = d; } return m; };
  // the text on its grid: lines of at most 40 characters (the verse lines as they are), each word with its place on the page
  function vlines(text) {
    const out = [];
    for (const seg of String(text).split(' / ')) {
      if (seg.length <= PGW + 8) { out.push(seg); continue; }
      let cur = ''; for (const w of seg.split(' ')) { if (cur && (cur + ' ' + w).length > PGW) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) out.push(cur);
    }
    return out;
  }
  // a word's place in "page space": the page is the text block (24em wide, at least 5 lines of 1.55em) with 2em of margin all round, so
  // the patches drawn over it can reach the page's own edges
  function wordsOf(text) {
    const L = vlines(text), N = Math.max(5, L.length), H = N * 1.55 + 4; return L.map((ln, li) => { let pos = 0; return ln.split(' ').map((w, wi) => { const o = { w, li, wi, u: Math.min(0.97, 0.07 + 0.75 * (pos + w.length / 2) / PGW), v: (2 + (li + 0.5) * 1.55) / H }; pos += w.length + 1; return o; }); });
  }
  // the words a page has lost at this age, each with the depth of the patch over it
  function lostWords(text, n, pi, a) {
    const out = [];
    wordsOf(text).forEach((ln) => ln.forEach((o) => { const d = depthMax(n, pi, a, o.u, o.v), thr = 0.03 + 0.4 * hash(n * 7 + 1, pi * 53 + o.li * 11 + o.wi, 41); out.push({ w: o.w, li: o.li, wi: o.wi, u: o.u, v: o.v, depth: d, lost: d > thr, thr }); }));
    return out;
  }
  function degrade(text, n, pi, a) {
    if (a < STAGES[2]) return text;
    const rows = []; lostWords(text, n, pi, a).forEach((o) => { (rows[o.li] || (rows[o.li] = [])).push(o); });
    return rows.map((ws, li) => {
      const lost = ws.filter((o) => o.lost).length; if (!lost) return ws.map((o) => o.w).join(' ');
      if (lost >= ws.length * 0.8) return trL(MARKS_L[Math.floor(hash(n, pi * 5 + li, 37) * MARKS_L.length) % MARKS_L.length]);
      const res = []; let run = false;
      ws.forEach((o) => { if (o.lost) { if (!run) { res.push(trL(MARKS_W[Math.floor(hash(n, pi * 97 + li * 13 + o.wi, 43) * MARKS_W.length) % MARKS_W.length])); run = true; } } else { res.push(o.w); run = false; } });
      return res.join(' ');
    }).join(' / ');
  }
  // the share of a book's words that are gone at this age (a pulped book has lost them all)
  function lostShare(n, a) {
    if (stageOf(a) >= 4) return 1; let t = 0, k = 0;
    BK[n].p.forEach((s, pi) => { for (const o of lostWords(s, n, pi, a)) { k++; if (o.lost) t++; } });
    return k ? t / k : 0;
  }
  function trL(s) { try { if (typeof STORY_I18N !== 'undefined' && STORY_I18N.locale && STORY_I18N.locale !== 'en') { const r = STORY_I18N.translate(s); if (typeof r === 'string') return r; } } catch (e) { /* English */ } return s; }
  // ---- wear: fixed by the book, there from day 0 (older volumes more): dog-eared corners, a grubby fore-edge, a crease on some pages, thumb-smudges
  const wearOf = (n) => 0.25 + 0.75 * hash(n, 3, 451);
  const lerp3 = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
  function paper(a) {   // cream, then yellowed, then tea-brown, then dark
    const K = [[0, [233, 216, 171]], [4, [224, 195, 118]], [20, [176, 132, 76]], [60, [122, 90, 52]]];
    if (a <= 0) return K[0][1];
    for (let i = 1; i < K.length; i++) if (a <= K[i][0]) return lerp3(K[i - 1][1], K[i][1], (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
    return K[K.length - 1][1];
  }
  const rgb = (c, al) => 'rgba(' + c.map((v) => Math.round(v)).join(',') + (al === undefined ? ')' : ',' + al.toFixed(3) + ')');
  // the ragged outline: edges wavy and curled, and in the late stages a corner torn off (a clip-path; the dark behind shows through)
  function sheetClip(n, a) {
    if (a < STAGES[1]) return '';
    const amp = Math.min(1.9, 0.12 + a * 0.05), nW = 22, nH = 14, wob = (i, k) => (hash(n, i * 13 + k, 311) - 0.5) * amp;
    const tear = a >= 12 ? Math.min(10, 2 + (a - 12) * 0.2) : 0, tc = hash(n, 7, 312) < 0.5 ? 1 : 3, jag = (k) => hash(n, k, 313);
    const top = [], right = [], bottom = [], left = [];
    for (let i = 0; i <= nW; i++) top.push([100 * i / nW, wob(i, 1) * 0.8 + (i % 2 ? 0.3 : 0) * amp * 0.4]);
    for (let j = 1; j < nH; j++) right.push([100 - Math.abs(wob(j, 2)), 100 * j / nH]);
    for (let i = nW; i >= 0; i--) bottom.push([100 * i / nW, 100 - Math.abs(wob(i, 3)) * 0.8]);
    for (let j = nH - 1; j >= 1; j--) left.push([Math.abs(wob(j, 4)), 100 * j / nH]);
    let pts;
    if (tear > 0 && tc === 1) {
      const t = top.filter((p) => p[0] < 100 - tear * 1.1), r = right.filter((p) => p[1] > tear * 1.5);
      pts = t.concat([[100 - tear * 1.1, 0], [100 - tear * 0.8, tear * 0.5 * (1 + jag(1))], [100 - tear * 0.5, tear * 0.7], [100 - tear * 0.25, tear * (1.1 + jag(2))], [100 - tear * 0.05, tear * 1.2], [100, tear * 1.5]], r, bottom, left);
    } else if (tear > 0) {
      const b2 = bottom.filter((p) => p[0] > tear * 1.1), l2 = left.filter((p) => p[1] < 100 - tear * 1.5);
      pts = top.concat(right, b2, [[tear * 1.1, 100], [tear * 0.9, 100 - tear * 0.45 * (1 + jag(4))], [tear * 0.6, 100 - tear * 0.7], [tear * 0.3, 100 - tear * (1.1 + jag(3))], [tear * 0.05, 100 - tear * 1.2], [0, 100 - tear * 1.5]], l2);
    } else pts = top.concat(right, bottom, left);
    return 'polygon(' + pts.map((p) => p[0].toFixed(2) + '% ' + p[1].toFixed(2) + '%').join(',') + ')';
  }
  // the outline of a patch, in pixels of a W x H box (a seeded shape; it only ever scales up)
  function patchPath(ctx, s, a, W, H, k) {
    const R = rOf(s, a) * (k || 1), m = 72; ctx.beginPath();
    for (let i = 0; i <= m; i++) { const th = i / m * 6.2832, e = R * lobe(s, th), x = (s.cu + Math.cos(th) * e) * W, y = (s.cv + Math.sin(th) * e * AR) * H; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.closePath();
  }
  // a page's patches and wear, drawn once when the book is opened (and on a resize): positions come only from the seeds
  function paintPage(ctx, W, H, n, pi, a) {
    const px = Math.max(W, H) / 700, u = Math.min(1, a / 60), hr = (k, j) => hash(n, pi + 7, 500 + k * 31 + j), w = wearOf(n);
    ctx.save(); ctx.clearRect(0, 0, W, H);
    // wear first: a crease on some pages, thumb-smudges toward the outer foot
    if (hr(1, 0) < 0.4 + 0.3 * w) { const y0 = H * (0.2 + 0.6 * hr(1, 1)), y1 = y0 + (hr(1, 2) - 0.5) * H * 0.25; ctx.strokeStyle = 'rgba(60,40,18,' + (0.16 + 0.12 * w).toFixed(2) + ')'; ctx.lineWidth = 1.6 * px; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y1); ctx.stroke(); ctx.strokeStyle = 'rgba(255,248,224,0.22)'; ctx.beginPath(); ctx.moveTo(0, y0 + 2 * px); ctx.lineTo(W, y1 + 2 * px); ctx.stroke(); }
    for (let i = 0; i < 1 + (hr(2, 0) < 0.5 ? 1 : 0); i++) { const x = W * (0.7 + 0.25 * hr(2, 1 + i)), y = H * (0.7 + 0.25 * hr(2, 3 + i)), g = ctx.createRadialGradient(x, y, 0, x, y, 20 * px); g.addColorStop(0, 'rgba(80,60,34,' + (0.1 + 0.16 * w).toFixed(2) + ')'); g.addColorStop(1, 'rgba(80,60,34,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, 1.4); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, 20 * px, 0, 6.2832); ctx.fill(); ctx.restore(); }
    for (const s of seedsOf(n, pi)) {
      const R = rOf(s, a); if (R <= 0) continue; const grow = Math.min(1, (a - s.t0) / 14), col = a - s.t0 > 3.5;
      ctx.globalCompositeOperation = 'multiply';
      // the tide-lines ringing the wet area, then the damp itself, darker at its rim
      for (const k of [1.22, 1.1]) { patchPath(ctx, s, a, W, H, k); ctx.lineWidth = (1.2 + 1.2 * (k - 1)) * px; ctx.strokeStyle = 'rgba(96,60,22,' + (0.16 + 0.2 * grow).toFixed(2) + ')'; ctx.stroke(); }
      patchPath(ctx, s, a, W, H, 1); ctx.fillStyle = 'rgba(140,96,40,' + (0.12 + 0.12 * grow).toFixed(2) + ')'; ctx.fill(); ctx.lineWidth = 2.4 * px; ctx.strokeStyle = 'rgba(80,46,16,' + (0.3 + 0.3 * grow).toFixed(2) + ')'; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      if (col) {   // mould: green-grey fuzz that bleeds past the rim, then black spots in clusters, then a dense patch over the words at the heart
        ctx.save(); patchPath(ctx, s, a, W, H, 1.04); ctx.shadowColor = 'rgba(96,112,84,0.85)'; ctx.shadowBlur = (6 + 10 * grow) * px; ctx.fillStyle = 'rgba(102,118,90,' + (0.12 + 0.2 * grow).toFixed(2) + ')'; ctx.fill(); ctx.restore();
        patchPath(ctx, s, a, W, H, 0.62 + 0.1 * grow); ctx.fillStyle = 'rgba(70,86,60,' + (0.08 + 0.3 * grow).toFixed(2) + ')'; ctx.fill();
        const cl = Math.min(5, 1 + Math.floor((a - s.t0) / 6));
        for (let c = 0; c < cl; c++) {
          const th = hr(3 + c, 0) * 6.28, rr = R * (0.3 + 0.55 * hr(3 + c, 1)) * lobe(s, th), cx = (s.cu + Math.cos(th) * rr) * W, cy = (s.cv + Math.sin(th) * rr * AR) * H;
          for (let k = 0; k < 8 + Math.floor(grow * 14); k++) { const t2 = hr(9, c * 40 + k) * 6.28, d2 = (2 + 12 * hr(10, c * 40 + k)) * px; ctx.fillStyle = 'rgba(14,16,12,' + (0.5 + 0.4 * hr(11, c * 40 + k)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(cx + Math.cos(t2) * d2 * 1.6, cy + Math.sin(t2) * d2, (0.7 + 2.2 * hr(12, c * 40 + k)) * px, 0, 6.2832); ctx.fill(); }
        }
      }
      if (s.kind === 'middle' && a - s.t0 > 12) { const hh = Math.min(1, (a - s.t0 - 12) / 22), th = hr(20, 0) * 6.28; ctx.beginPath(); const m = 40, rx = R * (0.1 + 0.16 * hh) * W, ry = R * (0.1 + 0.16 * hh) * AR * H; for (let i = 0; i <= m; i++) { const t = i / m * 6.2832, e = 0.75 + 0.5 * hash(n, pi * 9 + i % m, 560 + (i % 7)); const x = (s.cu * W + Math.cos(t + th) * rx * e), y = (s.cv * H + Math.sin(t + th) * ry * e); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); ctx.fillStyle = 'rgba(8,6,4,0.94)'; ctx.fill(); ctx.lineWidth = 2 * px; ctx.strokeStyle = 'rgba(70,40,14,0.85)'; ctx.stroke(); }   // a hole eaten through
    }
    void u; ctx.restore();
  }
  // the sheet's own wear and ageing: the browned edges, dog-eared corners, a grubby fore-edge (all fixed by the book), the wash of a pulped block
  function paintSheet(ctx, W, H, n, a) {
    const w = wearOf(n), u = Math.min(1, a / 60), px = Math.max(W, H) / 800; ctx.save(); ctx.clearRect(0, 0, W, H);
    const eb = (0.05 + 0.15 * u + 0.03 * w) * Math.min(W, H), bandCol = [96, 62, 28];
    for (const [x0, y0, x1, y1] of [[0, 0, eb, 0], [W, 0, W - eb, 0], [0, 0, 0, eb], [0, H, 0, H - eb]]) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgb(bandCol, 0.1 + 0.34 * u + 0.12 * w)); g.addColorStop(1, rgb(bandCol, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const fg = ctx.createLinearGradient(W, 0, W - (0.04 + 0.05 * w) * W, 0); fg.addColorStop(0, 'rgba(70,52,30,' + (0.18 + 0.26 * w).toFixed(2) + ')'); fg.addColorStop(1, 'rgba(70,52,30,0)'); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);   // the fore-edge, grubby
    for (const [cx, cy, sx, sy, k] of [[0, 0, 1, 1, 0], [W, 0, -1, 1, 1], [0, H, 1, -1, 2], [W, H, -1, -1, 3]]) {   // dog-eared corners, darkened by handling
      if (hash(n, k, 452) > 0.35 + 0.6 * w) continue; const sz = (0.03 + 0.05 * hash(n, k, 453)) * Math.min(W, H) * (0.7 + 0.5 * w);
      ctx.fillStyle = 'rgba(86,56,24,' + (0.3 + 0.3 * w).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx * sz, cy); ctx.lineTo(cx, cy + sy * sz); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,26,10,0.35)'; ctx.lineWidth = px; ctx.beginPath(); ctx.moveTo(cx + sx * sz, cy); ctx.lineTo(cx, cy + sy * sz); ctx.stroke();
    }
    if (a >= STAGES[4]) { ctx.fillStyle = 'rgba(70,84,60,0.5)'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { const x = W * hash(n, i, 541), y = H * hash(n, i, 542), r = (0.04 + 0.1 * hash(n, i, 543)) * Math.min(W, H), g = ctx.createRadialGradient(x, y, 0, x, y, r), c = i % 3 ? [96, 112, 86] : [30, 34, 26]; g.addColorStop(0, rgb(c, 0.5)); g.addColorStop(1, rgb(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); } }
    ctx.restore();
  }
  const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // a page's HTML: each paragraph is one page of the book, its lines on the fixed grid (so a patch lies over the very words it has eaten);
  // words nearest a patch's edge are feathered or blurred, the ink run where it is wet
  function pageHtml(n, a) {
    const b = BK[n], st = stageOf(a), rot = rotOn();
    let h = '<p class="lib-meta"><i><span>' + esc(trL(b.m)) + '</span></i></p>';
    if (!rot) return h + (st >= 4 ? [trL(TX.pulp)] : b.p.map((s) => trL(s))).map((s) => '<p>' + s.split(' / ').map(esc).join('<br>') + '</p>').join('');
    if (st >= 4) return h + '<p class="r178pg" data-n="' + n + '" data-pi="0"><span class="r178ln"><span class="r178tx">' + esc(trL(TX.pulp)) + '</span></span></p>';
    return h + b.p.map((s, pi) => {
      const txt = trL(s), lost = lostWords(txt, n, pi, a), byLine = [];
      lost.forEach((o) => { (byLine[o.li] || (byLine[o.li] = [])).push(o); });
      const lines = byLine.map((ws) => {
        const parts = []; let run = false, k = 0;
        for (const o of ws) {
          if (o.lost) { if (!run) { const li = o.li; parts.push('<i class="r178x">' + esc(degradeMark(n, pi, li, o.wi, ws)) + '</i>'); run = true; } k++; continue; }
          run = false; const cls = o.depth > 0 ? ' class="r178w2"' : o.depth > -0.3 && a >= STAGES[1] ? ' class="r178w1"' : '';
          parts.push(cls ? '<span' + cls + '>' + esc(o.w) + '</span>' : esc(o.w));
        }
        void k;
        return '<span class="r178ln"><span class="r178tx">' + parts.join(' ') + '</span></span>';
      });
      return '<p class="r178pg" data-n="' + n + '" data-pi="' + pi + '">' + lines.join('') + '</p>';
    }).join('');
  }
  function degradeMark(n, pi, li, wi, ws) {   // the mark standing for a lost run (the whole line, if most of it has gone)
    const lostN = ws.filter((o) => o.lost).length;
    if (lostN >= ws.length * 0.8) return trL(MARKS_L[Math.floor(hash(n, pi * 5 + li, 37) * MARKS_L.length) % MARKS_L.length]);
    return trL(MARKS_W[Math.floor(hash(n, pi * 97 + li * 13 + wi, 43) * MARKS_W.length) % MARKS_W.length]);
  }
  function rotCss() {
    if (typeof document === 'undefined' || document.getElementById('r178-css')) return;
    const st = document.createElement('style'); st.id = 'r178-css';
    st.textContent = '#event-panel .r178pg{position:relative;container-type:inline-size;box-sizing:border-box;width:min(100%,21em);font-size:.72em;min-height:calc(5*1.55em + 2.4em);margin:0;padding:1.2em;}'
      + '#event-panel .r178pg+.r178pg{break-before:column;}'
      + '#event-panel .r178ln{display:block;white-space:nowrap;height:1.55em;line-height:1.55em;}'
      + '#event-panel .r178tx{font-size:min(1em,4.2cqw);}'
      + '#event-panel .r178w1{text-shadow:0 0 .6px rgba(40,26,12,.6),0 0 2px rgba(60,36,14,.35);}'
      + '#event-panel .r178w2{text-shadow:0 0 1px rgba(40,26,12,.7),0 0 3px rgba(60,36,14,.5);filter:blur(.55px);opacity:.82;}'
      + '#event-panel .r178x{font-style:italic;opacity:.75;}'
      + '#event-panel .r178pg canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),linear-gradient(180deg,transparent,#000 9%,#000 91%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),linear-gradient(180deg,transparent,#000 9%,#000 91%,transparent);mask-composite:intersect;}';
    document.head.appendChild(st);
  }
  function dressSheet(n, a) {
    try {
      if (!rotOn()) return; rotCss();
      const sheet = document.querySelector('#event-panel .hd-sheet'); if (!sheet) return;
      const c = paper(a), ink = lerp3([28, 19, 10], [70, 46, 24], Math.min(1, a / 40));
      sheet.style.setProperty('--hd-bg', rgb(c)); sheet.style.setProperty('--hd-ink', rgb(ink));
      const clip = sheetClip(n, a); if (clip) sheet.style.clipPath = clip;
      const cv = document.createElement('canvas'); cv.className = 'r178-rot'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;'; sheet.appendChild(cv);
      const drawSheet = () => { const r = sheet.getBoundingClientRect(), W = Math.max(40, Math.round(r.width)), H = Math.max(40, Math.round(r.height)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; paintSheet(cv.getContext('2d'), W, H, n, a); } };
      drawSheet();
      sheet.querySelectorAll('.r178pg').forEach((p) => {
        if (stageOf(a) >= 4) return;
        const pv = document.createElement('canvas'); pv.setAttribute('aria-hidden', 'true'); p.appendChild(pv); const pi = +p.dataset.pi;
        const draw = () => { const r = pv.getBoundingClientRect(), W = Math.max(20, Math.round(r.width)), H = Math.max(20, Math.round(r.height)); if (pv.width !== W || pv.height !== H) { pv.width = W; pv.height = H; paintPage(pv.getContext('2d'), W, H, n, pi, a); } };
        draw(); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { draw(); drawSheet(); }).observe(p);
      });
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(drawSheet).observe(sheet);
    } catch (e) { warnOnce('sheet', e); }
  }
  function lookOf(n, a) {
    const b = BK[n], st = stageOf(a);
    return st === 0 ? b.l : b.l + ' ' + TX.rotLook[st - 1];
  }
  function showBook(n, ctx) {
    ctx = ctx || {};
    const b = BK[n], a = ageOf(n), st = stageOf(a), choices = [];
    if (!ctx.pack && !collected(n) && st < 4) choices.push({ t: TX.take, f: () => takeBook(n, ctx.ent) });
    choices.push(ctx.back ? { t: TX.back, f: ctx.back } : { t: ctx.pack ? TX.shut : TX.putBack, f: null });
    try { if (typeof closeModal === 'function') closeModal(); } catch (e) { /* none */ }
    showEvent(b.t, pageHtml(n, a), choices);
    dressSheet(n, a);
    return true;
  }
  function takeBook(n, ent) {
    try {
      freezeBook(n, ageOf(n));
      if (typeof G.give === 'function') G.give(BKI + n);
      if (typeof msg === 'function') msg(TX.took, 'good', 3000);
      if (ent && G.map && Array.isArray(G.map.entities)) { const i = G.map.entities.indexOf(ent); if (i >= 0 && ent.transient) G.map.entities.splice(i, 1); else if (ent) { ent.sprite = null; ent.nopick = true; ent.use = undefined; } }
      if (G.map && G.map._l160) L6.refresh();
    } catch (e) { warnOnce('take', e); }
    try { if (typeof closeModal === 'function') closeModal(); } catch (e) { /* none */ }
  }
  function stackMenu(k) {
    const list = BK.map((b, n) => [b, n]).filter(([b, n]) => b.at[0] === 'shelf' && b.at[1] === k && !collected(n));
    if (!list.length) return;
    const choices = list.map(([b, n]) => ({ t: b.t, f: () => showBook(n, { back: () => stackMenu(k) }) }));
    choices.push({ t: TX.leaveBooks, f: null });
    showEvent(TX.booksTitle, '<p>' + esc(trL(TX.stackIntro[k])) + '</p>', choices);
  }
  // 3D: a closed book lying flat, by its stage of rot
  const COVERS = [[0.38, 0.14, 0.12], [0.18, 0.3, 0.22], [0.3, 0.2, 0.12], [0.16, 0.2, 0.32], [0.5, 0.38, 0.14], [0.12, 0.11, 0.1], [0.3, 0.14, 0.26], [0.3, 0.3, 0.3]];
  const bookTh = (st) => (st >= 4 ? 0.04 : 0.016 + 0.014 * (1 + 0.4 * Math.min(st, 3)));
  DRAW.sbook = function (M, p) {
    const n = p.n, st = p.st, a = p.a || 0, c = mul(COVERS[(n * 5 + 3) % COVERS.length], 1 - 0.1 * st), L = 0.22, W = 0.155, yaw = p.yaw || 0, cx = Math.cos(yaw), sy = Math.sin(yaw);
    const at = (u, v, z) => [p.x + cx * u - sy * v, p.y + sy * u + cx * v, z];
    const slab = (len, w, z0, z1, col) => beam3(M, at(-len / 2, 0, (z0 + z1) / 2), at(len / 2, 0, (z0 + z1) / 2), w, z1 - z0, col, 1);
    const z = p.z, sw = 1 + 0.4 * Math.min(st, 3), pg = 0.014 * sw;   // the damp swells the leaves
    let top;
    if (st >= 4) { slab(0.2, 0.15, z, z + 0.04, [0.2, 0.19, 0.13]); slab(0.15, 0.1, z + 0.04, z + 0.056, [0.17, 0.17, 0.11]); slab(0.08, 0.06, z + 0.056, z + 0.066, [0.15, 0.15, 0.1]); top = z + 0.066; rec({ kind: 'book', loose: true, p0: at(-0.1, 0, z + 0.02), p1: at(0.1, 0, z + 0.02), w: 0.15, d: 0.04, n }); }
    else {
      top = z + 0.016 + pg;
      slab(L, W, z, z + 0.008, c); slab(L - 0.012, W - 0.012 - 0.004 * st, z + 0.008, z + 0.008 + pg, mul([0.82, 0.76, 0.62], 1 - 0.14 * st)); slab(L, W, z + 0.008 + pg, top, c);
      beam3(M, at(L / 2 - 0.01, -0.03, top + 0.002), at(L / 2 + 0.03, -0.03, top + 0.002), 0.012, 0.004, [0.7, 0.55, 0.2], 1);   // a ribbon
      rec({ kind: 'book', loose: true, p0: at(-L / 2, 0, z + (top - z) / 2), p1: at(L / 2, 0, z + (top - z) / 2), w: W, d: top - z, n });
    }
    // the same patches as on the pages, on the cover, seeded by the book: damp, then mould, then black spots, growing in place
    if (st >= 1 && st < 4 && rotOn()) {
      const at2 = (u, v, dz) => at((u - 0.5) * L, (v - 0.5) * W, top + dz), cl = (t) => Math.max(0, Math.min(1, t));
      for (const s of seedsOf(n, -1)) {
        const R = rOf(s, a); if (R <= 0) continue; const m = 14, pts = [];
        for (let i = 0; i <= m; i++) { const th = i / m * 6.2832, e = R * lobe(s, th); pts.push([cl(s.cu + Math.cos(th) * e), cl(s.cv + Math.sin(th) * e * AR)]); }
        const ring = (k, col, mat, dz) => { for (let i = 0; i < m; i++) { const A = pts[i], B = pts[i + 1], Cc = [clamp01(s.cu), clamp01(s.cv)]; M.quad(at2(Cc[0], Cc[1], dz), at2(Cc[0] + (A[0] - Cc[0]) * k, Cc[1] + (A[1] - Cc[1]) * k, dz), at2(Cc[0] + (B[0] - Cc[0]) * k, Cc[1] + (B[1] - Cc[1]) * k, dz), at2(Cc[0], Cc[1], dz), [0, 0, 1], col, mat, [[0, 0], [1, 0], [1, 1], [0, 1]]); } };
        ring(1, [0.17, 0.12, 0.07], 7, 0.0012);
        if (a - s.t0 > 3.5) ring(0.8, [0.3, 0.38, 0.29], 7, 0.0018);
        if (a - s.t0 > 6) { ring(0.5, [0.2, 0.27, 0.2], 7, 0.0024); for (let k = 0; k < 5; k++) { const th = hash(n, k, 561) * 6.28, d = R * 0.5 * hash(n, k, 562), u = cl(s.cu + Math.cos(th) * d), v = cl(s.cv + Math.sin(th) * d * AR), q = 0.006 + 0.01 * hash(n, k, 563); M.quad(at2(u, v, 0.003), at2(u + q * 2, v, 0.003), at2(u + q * 2, v + q * 3, 0.003), at2(u, v + q * 3, 0.003), [0, 0, 1], [0.05, 0.05, 0.04], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]); } }
      }
    }
    if (st >= 4) {   // a swollen, sodden block furred with mould: grey fuzz, green bloom, black spots, over every face of the top
      const tiers = [[0.2, 0.15, z + 0.04], [0.15, 0.1, z + 0.056], [0.08, 0.06, z + 0.066]];
      for (let k = 0; k < 44; k++) {
        const ti = k % 3 === 2 ? 1 : k % 3 === 1 ? 0 : 0, tz = tiers[ti][2] + 0.0012 + 0.0004 * ti, u = (hash(n, 90 + k, 178) - 0.5) * (tiers[ti][0] - 0.02), v = (hash(n, 110 + k, 178) - 0.5) * (tiers[ti][1] - 0.02), s2 = 0.004 + 0.016 * hash(n, 130 + k, 178) * hash(n, 150 + k, 178);
        const tone = k % 4 === 0 ? [0.06, 0.06, 0.05] : k % 4 === 1 ? [0.6, 0.64, 0.56] : [0.3, 0.38, 0.25];
        M.quad(at(u - s2, v - s2 * 0.8, tz), at(u + s2, v - s2, tz), at(u + s2 * 0.9, v + s2, tz), at(u - s2, v + s2 * 0.7, tz), [0, 0, 1], tone, 7, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
      for (let k = 0; k < 6; k++) { const v = (hash(n, 170 + k, 178) - 0.5) * 0.14, s2 = 0.004 + 0.005 * hash(n, 190 + k, 178); M.quad(at(0.1 + 0.001, v - s2, z + 0.03), at(0.1 + 0.001, v + s2, z + 0.03), at(0.1 + 0.001, v + s2, z + 0.004), at(0.1 + 0.001, v - s2, z + 0.004), [1, 0, 0], [0.28, 0.36, 0.24], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]); }   // bloom down the side
    }
  };

  // The Kestrel came down at an angle: in over the north-east eaves, across the roof and into the south side, the hull widest where it struck
  // the south row. This is the crash line (axis) and how wide the hole is at each depth u (0 at the north eaves, 1 at the south); the building
  // is whole everywhere else, and the hole's edge is ragged (each rafter's cut is its own).
  const CRASH = { x0: 13.0, y0: 1.0, x1: 9.4, y1: 7.0 };
  const crashX = (y) => CRASH.x0 + (CRASH.x1 - CRASH.x0) * Math.max(0, Math.min(1, (y - CRASH.y0) / (CRASH.y1 - CRASH.y0)));
  const crashHW = (y) => { const u = Math.max(0, Math.min(1, (y - CRASH.y0) / (CRASH.y1 - CRASH.y0))); return 1.05 + 1.75 * Math.exp(-(((u - 0.72) / 0.3) ** 2)); };
  const crashDist = (x, y) => { const dx = CRASH.x1 - CRASH.x0, dy = CRASH.y1 - CRASH.y0, L = Math.hypot(dx, dy); return Math.abs((x - CRASH.x0) * dy - (y - CRASH.y0) * dx) / L; };   // perpendicular distance to the axis
  const BANDS = [[0, 0.36, 0.2], [0.36, 0.68, 0.52], [0.68, 1, 0.84]];   // the roof's boards and slates, a panel per bay per band, each resting on the purlin at the band's middle
  const WALLBREAK = { c0: 12, c1: 14, row: 0 };   // the north wall's cells 12 and 13 (x 12 to 14), where the hull's forward edge went into it
  function openAbove(m, M, g) {
    // The surviving roof is one joined frame (plates, ties, rafters, purlins lying on the rafters, a ridge, boards and slates on the purlins), whole
    // except along the crash line, where a ragged gash is torn through it. Each broken member stays fixed at its sound end and ends in a splintered
    // stub; a length that fell hangs from its joint with its far end on the floor. Nothing is in the air unattached.
    const zp = CEILZ, zt = 2.72, a0 = g.a0, a1 = g.a1, b0 = g.b0, b1 = g.b1, bm = g.bm, seed = U.hashStr(m.id), P = g.pt;
    const bf = [b0 - 0.4, b1 + 0.4], RD = 0.12, zf = zp + 0.10, zr = zt - 0.06, PD = 0.10;
    const col = (k, s) => mul(WET.rafter, 0.9 + 0.25 * hash(k, s, seed));
    const gashIn = (a, b, k) => {
      if (b < b0 + 0.9 && a > WALLBREAK.c0 - 0.15 && a < WALLBREAK.c1 + 0.15) return true;   // over the broken wall: no plate, no foot
      return Math.abs(a - crashX(b)) < crashHW(b) + (hash(k, 100 + Math.floor((b - b0) / (b1 - b0) * 9), seed) - 0.5) * 1.0;
    };
    const R = (kind, p0, p1, w, d, c, e0, e1, o) => BMR(M, kind, P(p0[0], p0[1], p0[2]), P(p1[0], p1[1], p1[2]), w, d, c, 0, Object.assign({ e0, e1, roof: true }, o));
    const bAt = (s, t) => bf[s] + (bm - bf[s]) * t, zAt = (t) => zf + (zr - zf) * t;
    const L = Math.hypot(bm - bf[0], zr - zf), slopeDir = (s) => [0, (bm - bf[s]) / L, (zr - zf) / L];
    // a splintered end: pale spikes standing out of the end of a stub, started inside it
    const splinter = (a, b, z, dir) => {
      R('splinter', [a - dir[0] * 0.03, b - dir[1] * 0.03, z - dir[2] * 0.03], [a + dir[0] * 0.15 + 0.02, b + dir[1] * 0.15, z + dir[2] * 0.15 + 0.01], 0.06, 0.07, WET.bleach, 'j', 'b');
      R('splinter', [a - dir[0] * 0.03 - 0.03, b - dir[1] * 0.03, z - dir[2] * 0.03 - 0.02], [a + dir[0] * 0.08 - 0.05, b + dir[1] * 0.08, z + dir[2] * 0.08 + 0.02], 0.03, 0.035, WET.bleach, 'j', 'b');
    };
    // the rafters: each side of each is a low piece from the plate (to where the gash's torn edge crosses it) and a top piece hanging from the ridge
    const raf = []; for (let a = a0 + 0.3, k = 0; a < a1 - 0.1; a += 0.9, k++) raf.push({ a, k, tL: [1, 1], tT: [null, null], rg: false });
    const ridgeBroken = (r) => gashIn(r.a, bm, r.k);
    let iw = -1; while (iw + 1 < raf.length && !ridgeBroken(raf[iw + 1])) iw++;
    let ie = raf.length; while (ie - 1 >= 0 && !ridgeBroken(raf[ie - 1])) ie--;
    raf.forEach((r, i) => {
      r.rg = i > iw && i < ie;   // in the ridge's gap: nothing here reaches the ridge
      for (const s of [0, 1]) {
        let first = -1, last = -1; for (let t = 0; t <= 1.0001; t += 0.02) if (gashIn(r.a, bAt(s, Math.min(1, t)), r.k)) { if (first < 0) first = t; last = t; }
        const h = hash(r.k, 40 + s, seed);
        if (first < 0) { r.tL[s] = r.rg ? 0.5 + 0.35 * h : 1; continue; }
        r.tL[s] = first <= 0.0001 ? 0 : Math.max(0, first - 0.02 - 0.03 * h);
        if (!r.rg && last < 0.97) { const tt = last + 0.02 + 0.05 * hash(r.k, 44 + s, seed); if (tt < 0.9) r.tT[s] = tt; }
      }
    });
    const lowOk = (r, s) => r.tL[s] >= 0.1, whole = (r, s) => r.tL[s] >= 0.999;
    const tips = [];
    // wall plates, on the walls (the north one broken over the broken wall: two lengths, each ending in a stub)
    const pm = mul(WET.rafter, 0.95), pn = [[a0 - 0.2, WALLBREAK.c0 - 0.02], [WALLBREAK.c1 + 0.02, a1 + 0.2]];
    R('plate', [a0 - 0.2, bf[1], zp + 0.06], [a1 + 0.2, bf[1], zp + 0.06], 0.30, 0.12, pm, 'w', 'w');
    R('plate', [pn[0][0], bf[0], zp + 0.06], [pn[0][1], bf[0], zp + 0.06], 0.30, 0.12, pm, 'w', 'b'); splinter(pn[0][1], bf[0], zp + 0.06, [1, 0, 0]);
    R('plate', [pn[1][1], bf[0], zp + 0.06], [pn[1][0], bf[0], zp + 0.06], 0.30, 0.12, pm, 'w', 'b'); splinter(pn[1][0], bf[0], zp + 0.06, [-1, 0, 0]);
    for (const r of raf) for (const s of [0, 1]) {
      const wd = r.k % 2 ? 0.09 : 0.11, F = [r.a, bf[s], zf];
      if (lowOk(r, s)) {
        if (whole(r, s)) R('rafter', F, [r.a, bm, zr], wd, RD, col(r.k, s), 'j', 'j');
        else { const t = [r.a, bAt(s, r.tL[s]), zAt(r.tL[s])]; R('rafter', F, t, wd, RD, col(r.k, s), 'j', 'b'); splinter(t[0], t[1], t[2], slopeDir(s)); if (hash(r.k, 33 + s, seed) < 0.5) tips.push({ t, s, k: r.k, a: r.a, wd, tt: r.tL[s], low: true }); }
      }
      if (r.tT[s] != null) {   // the top piece: still fixed to the ridge, its lower end split off
        const t = [r.a, bAt(s, r.tT[s]), zAt(r.tT[s])], d = slopeDir(s); R('rafter', t, [r.a, bm, zr], wd, RD, col(r.k, s + 5), 'b', 'j'); splinter(t[0], t[1], t[2], [0, -d[1], -d[2]]);
        if (hash(r.k, 36 + s, seed) < 0.5) tips.push({ t, s, k: r.k, a: r.a, wd, tt: r.tT[s], low: false });
      }
    }
    // tie-beams across, on the plates, at the principal rafters: whole where both feet stand, a stump from each plate that is left in the breach
    raf.forEach((r) => {
      if (r.k % 2) return;
      const zc = zp + 0.20;
      if (whole(r, 0) && whole(r, 1)) { R('tie', [r.a, bf[0], zc], [r.a, bf[1], zc], 0.14, 0.16, mul(WET.rafter, 1.05), 'j', 'j'); return; }
      for (const s of [0, 1]) {
        if (!lowOk(r, s)) continue; const h = hash(r.k, 60 + s, seed); if (h < 0.3) continue;
        const l = 0.6 + 1.5 * hash(r.k, 61 + s, seed), sg = s ? -1 : 1;
        R('tie', [r.a, bf[s], zc], [r.a, bf[s] + sg * l, zc], 0.14, 0.16, mul(WET.rafter, 1.05), 'j', 'b'); splinter(r.a, bf[s] + sg * l, zc, [0, sg, 0]);
      }
    });
    // the ridge: a west run and an east run, each fixed at a sound rafter and ending in a splintered stub at the gap; the length between hangs from its joint
    const ridge = (aj, ab, sg) => { R('ridge', [aj, bm, zr], [ab, bm, zr], 0.14, 0.14, WET.rafter, 'j', 'b'); splinter(ab, bm, zr, [sg, 0, 0]); };
    if (iw >= 0 && iw + 1 < raf.length) {
      const ext = 0.45 * (0.5 + 0.5 * hash(1, 80, seed)), ab = raf[iw].a + ext; ridge(raf[0].a, ab, 1);
      const hang = { p0: [ab + 0.02, bm, zr], p1: [ab + 1.5, bm + 0.25, 0] }, dd = (p) => { const hl = Math.hypot(p.p1[0] - p.p0[0], p.p1[1] - p.p0[1]), LL = Math.hypot(hl, p.p0[2] - p.p1[2]); return hl / LL; };
      for (let i = 0; i < 3; i++) hang.p1[2] = 0.055 * dd(hang) + 0.003;
      const q0 = P(hang.p0[0], hang.p0[1], hang.p0[2]), q1 = P(hang.p1[0], hang.p1[1], hang.p1[2]);
      BMR(M, 'drop', q0, q1, 0.11, 0.11, WET.rafter, 0, { loose: true, hung: true, e0: 'j' });
      BMR(M, 'tip', q1, [q1[0] + 0.05, q1[1] + 0.01, q1[2]], 0.1, 0.1, WET.bleach, 0, { attach: true });
    }
    if (ie < raf.length && ie > 0) { const ext = 0.45 * (0.5 + 0.5 * hash(2, 80, seed)); ridge(raf[raf.length - 1].a, raf[ie].a - ext, -1); }
    // the purlins, lying on the rafters (wherever a rafter piece reaches their height), their bottom faces on the rafters' top faces; a run runs on a little past its last rafter
    const spans = [[], []], hasAt = (r, s, sp) => (sp + 0.03 <= r.tL[s]) || (r.tT[s] != null && sp - 0.03 >= r.tT[s]);
    for (const s of [0, 1]) for (const sp of BANDS.map((b) => b[2])) {
      const th = Math.atan2(zr - zf, Math.abs(bm - bf[s])), bp = bAt(s, sp), zc = zAt(sp) + (RD / 2) / Math.cos(th) + PD / 2;
      let i = 0;
      while (i < raf.length) {
        if (!hasAt(raf[i], s, sp)) { i++; continue; }
        let j = i; while (j + 1 < raf.length && hasAt(raf[j + 1], s, sp)) j++;
        let aA = raf[i].a, aB = raf[j].a; const eA = i > 0, eB = j < raf.length - 1, sA = aA, sB = aB;
        if (eA) aA -= 0.5; if (eB) aB += 0.5;
        R('purlin', [aA, bp, zc], [aB, bp, zc], PD, PD, mul(WET.rafter, 0.95), eA ? 'b' : 'j', eB ? 'b' : 'j');
        if (eA) splinter(aA, bp, zc, [-1, 0, 0], PD); if (eB) splinter(aB, bp, zc, [1, 0, 0], PD);
        spans[s].push({ sp, a0: sA, a1: sB }); i = j + 1;
      }
    }
    // the roof's own boards and slates, still on wherever a purlin carries them and both rafters under them stand (a panel per bay and half-slope)
    const covered = (r, s, t0, t1) => (t1 <= r.tL[s] - (whole(r, s) ? -1e-6 : 0.005)) || (r.tT[s] != null && t0 >= r.tT[s] + 0.02);
    const present = [];
    for (let i = 0; i + 1 < raf.length; i++) for (const s of [0, 1]) for (let band = 0; band < BANDS.length; band++) for (const half of [0, 1]) {
      const [t0, t1, sp] = BANDS[band], A = raf[i].a, B = raf[i + 1].a, xa = A + (B - A) * half / 2, xb = A + (B - A) * (half + 1) / 2, rs = raf[half ? i + 1 : i], ro = raf[half ? i : i + 1];
      if (!spans[s].some((q) => q.sp === sp && q.a0 <= xa + 1e-6 && q.a1 >= xb - 1e-6) || !covered(rs, s, t0, t1)) continue;
      const hh = hash(i * 2 + half, 90 + s * 3 + band, seed);
      if (hh < 0.07 || (!covered(ro, s, t0, t1) && hh < 0.4)) continue;   // a slate or two gone anywhere; more at the torn rim
      const th = Math.atan2(zr - zf, Math.abs(bm - bf[s])), off = (RD / 2 + PD) / Math.cos(th), n = s ? [0, 0.6, 0.8] : [0, -0.6, 0.8];
      const q = (a, t, up) => P(a, bAt(s, t), zAt(t) + off + up);
      M.quad(q(xa, t0, 0), q(xb, t0, 0), q(xb, t1, 0), q(xa, t1, 0), [0, 0, -1], WET.boards, 0, [[0, 0], [0.8, 0], [0.8, 1], [0, 1]]);
      M.quad(q(xa, t0, 0.016), q(xb, t0, 0.016), q(xb, t1, 0.016), q(xa, t1, 0.016), n, band === 2 ? WET.slate : mul(WET.slate, 0.9), 6, [[0, 0], [0.8, 0], [0.8, 1], [0, 1]]);
      rec({ kind: 'cover', s, sp, a0: xa, a1: xb, quad: [q(xa, t0, 0), q(xb, t0, 0), q(xb, t1, 0), q(xa, t1, 0)], roof: true });
    }
    // canvas from the airship's hull, caught on the broken rafters: a torn skirt tacked along the side of the rafter (its top edge lies on the member) and
    // hanging from it down and a little outward in ragged fingers of different lengths. Nothing hangs from a point: each finger is fixed along an edge.
    tips.slice(0, 9).forEach(({ a, wd, tt, low, s }, i) => {
      const side = (i % 2 ? 1 : -1), xe = a + side * (wd / 2 + 0.004), dirT = low ? -1 : 1, nF = 3, avail = low ? tt - 0.03 : 0.97 - tt, seg = Math.min(0.07 + 0.03 * hash(i, 1, seed), (avail - 0.05) / nF);
      if (seg < 0.02) return;   // a stub too short to hang a skirt from
      const at = (u) => { const t = tt + dirT * (0.05 + u * seg); return P(xe, bAt(s, t), zAt(t)); };
      const baseLen = 0.28 + 0.3 * hash(i, 2, seed);
      for (let f = 0; f < nF; f++) {
        const A = at(f), B = at(f + 1), len0 = baseLen * (0.55 + 0.8 * hash(i * 3 + f, 3, seed)), len1 = baseLen * (0.55 + 0.8 * hash(i * 3 + f + 1, 3, seed));
        const out = side * (0.1 + 0.08 * hash(i, f + 4, seed));
        const A2 = [A[0] + out, A[1], A[2] - len0], B2 = [B[0] + out * 1.2, B[1], B[2] - len1];
        const c = i % 3 ? WET.canvas : mul(WET.canvas, 0.85), nrm = [side, 0, 0.3];
        M.quad(A, B, B2, A2, nrm, c, 1, [[0, 0], [1, 0], [1, 2], [0, 2]]);
        M.quad(A, A2, B2, B, [-side, 0, -0.3], mul(WET.canvas, 0.6), 1, [[0, 0], [0, 1], [1, 1], [1, 0]]);
        rec({ kind: 'sheet', edge: [A, B], roof: true });
      }
    });
    // the shade of the roof that is left, for the sun: a height over each cell it covers (js/light21.js)
    const sh = new Float32Array(m.w * m.h);
    for (let cy = 0; cy < m.h; cy++) for (let cx = 0; cx < m.w; cx++) {
      const x = cx + 0.5, y = cy + 0.5; if (x < a0 || x > a1 || y < b0 || y > b1) continue;
      const k = Math.max(0, Math.min(raf.length - 2, Math.floor((x - raf[0].a) / 0.9))), s = y < bm ? 0 : 1, t = Math.abs(y - bf[s]) / Math.abs(bm - bf[s]);
      const ok = (rr) => whole(rr, s) || (t <= rr.tL[s] - 0.04) || (rr.tT[s] != null && t >= rr.tT[s] + 0.04);
      if (x >= raf[0].a && x <= raf[raf.length - 1].a && ok(raf[k]) && ok(raf[k + 1])) sh[cy * m.w + cx] = zAt(t) + 0.3; else if (x < raf[0].a || x > raf[raf.length - 1].a) sh[cy * m.w + cx] = zp + 0.3;
    }
    m.shadeTop = sh;
    rec({ kind: 'frame', zp, a0, a1, b0, b1, bm, bf, crash: CRASH, wallbreak: WALLBREAK, roof: false });
  }

  const inHole = (x, y) => Math.abs(x - crashX(y)) < crashHW(y);
  function litter(m, M, g, wins) {
    const seed = U.hashStr(m.id) + 5, b0 = g.b0, b1 = g.b1;
    const free = (x, y) => U.freeAt(m, x, y);
    // the slates that came down with the beams: on the floor and on the south row's lids, most of them under the gash
    for (let i = 0, n = 0; i < 90 && n < 40; i++) {
      const y = b0 + 0.3 + (b1 - b0 - 0.6) * hash(i, 2, seed), x = crashX(y) + crashHW(y) * 1.1 * (2 * hash(i, 1, seed) - 1);
      if (!free(x, y) || Math.hypot(x - 8, y - 6.8) < 0.7 || blocked(x, y, 0.2)) continue; n++;
      const w = 0.05 + 0.08 * hash(i, 3, seed), d = 0.04 + 0.06 * hash(i, 4, seed);
      BXR(M, 'slate', x - w, y - d, 0, x + w, y + d, 0.012 + 0.014 * hash(i, 6, seed), hash(i, 5, seed) < 0.3 ? WET.plaster : WET.slate, 6, { loose: true });
    }
    // a few fresh autumn leaves, blown in with the rain
    for (let i = 0, n = 0; i < 80 && n < 26; i++) {
      const y = b0 + 0.3 + (b1 - b0 - 0.6) * hash(i, 12, seed + 1), x = crashX(y) + crashHW(y) * 1.3 * (2 * hash(i, 11, seed + 1) - 1);
      if (!free(x, y) || blocked(x, y, 0.08)) continue; n++;
      const w = 0.035 + 0.025 * hash(i, 13, seed + 1);
      M.box(x - w, y - w * 0.7, 0.003, x + w, y + w * 0.7, 0.007, LEAF[i % 4], 1, { bottom: false });
    }
    for (const w of wins) if (!w.broken) for (let i = 0; i < 5; i++) {   // and a little at the foot of each whole window
      const x = w.x + w.nx * (0.35 + 0.4 * hash(i, 14, seed)) + (w.ny ? (hash(i, 15, seed) - 0.5) * 0.8 : 0), y = w.y + w.ny * (0.35 + 0.4 * hash(i, 14, seed)) + (w.nx ? (hash(i, 15, seed) - 0.5) * 0.8 : 0);
      if (free(x, y) && !blocked(x, y, 0.08)) M.box(x - 0.04, y - 0.03, 0.003, x + 0.04, y + 0.03, 0.007, LEAF[(i + 1) % 4], 1, { bottom: false });
    }
    // wet: darker floor under the gash (ragged, not round), along the line the hull came in on
    [[2.0, 0.9, 0.5], [3.4, 1.4, 0.6], [4.8, 1.6, 0.7], [6.1, 1.5, 0.45]].forEach(([y, rx, ry], i) => {
      const x = crashX(y), n = 14, pt = (k) => { const a = k / n * 6.283, r = 0.72 + 0.28 * hash(k % n, i, seed + 9); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 0.0035]; };
      for (let k = 0; k < n; k++) M.quad([x, y, 0.0035], pt(k), pt(k + 1), [x, y, 0.0035], [0, 0, 1], [0.15, 0.18, 0.19], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    });
  }
  // the north wall where the hull's forward edge went into it: the top courses knocked out in a ragged V (the two cells are lowered; the stones
  // still standing make the V's sides), the stones in a spill inside and a scatter outside; the windows the line crosses, struck, their glass on the sills and floor
  function breakWall(m, M, g, wins) {
    const seed = U.hashStr(m.id) + 11, X0 = WALLBREAK.c0, X1 = WALLBREAK.c1, base = 0.95, xc = (X0 + X1) / 2;
    const prof = (x) => base + (CEILZ - base) * Math.pow(Math.min(1, Math.abs(x - xc) / ((X1 - X0) / 2)), 1.25);
    for (let c = X0; c < X1; c++) rec({ kind: 'wallcap', p0: [c, 0.5, base - 0.1], p1: [c + 1, 0.5, base - 0.1], w: 1, d: 0.2 });   // (the lowered cells' tops, for the stones that rest on them)
    const ST = [0.5, 0.45, 0.42];
    for (let x = X0, i = 0; x < X1 - 0.04; i++) {
      const w = Math.min(X1 - x, 0.2 + 0.2 * hash(i, 1, seed)), mid = x + w / 2, h = prof(mid) - base + (hash(i, 2, seed) - 0.5) * 0.2;
      if (h > 0.04) BXR(M, 'wallstone', x, 0.04 + 0.16 * hash(i, 3, seed), base, x + w, 0.96 - 0.16 * hash(i, 4, seed), base + h, mul([0.52, 0.5, 0.46], 0.85 + 0.3 * hash(i, 5, seed)), 6, {});
      x += w;
    }
    const stone = (x, y, z0, w, d, h, i, loose) => BXR(M, 'stone', x - w / 2, y - d / 2, z0, x + w / 2, y + d / 2, z0 + h, mul([0.5, 0.48, 0.44], 0.8 + 0.35 * hash(i, 9, seed)), 6, { loose: true });
    // inside: a spill across the floor from the wall (the wall is at y = 1)
    let n = 0;
    for (let i = 0; i < 70 && n < 22; i++) {
      const x = xc + (hash(i, 11, seed) - 0.5) * (3.2 - 0.9 * hash(i, 12, seed)), y = 1.15 + 2.4 * Math.pow(hash(i, 13, seed), 1.7), w = 0.1 + 0.26 * hash(i, 14, seed), d = 0.1 + 0.2 * hash(i, 15, seed);
      if (!U.freeAt(m, x, y) || blocked(x, y, 0.22)) continue;
      let ok = true; for (const q of REC) if (q.kind === 'stone' && Math.hypot(q.p0[0] / 2 + q.p1[0] / 2 - x, (q.p0[1] + q.p1[1]) / 2 - y) < 0.3) { ok = false; break; }
      if (!ok) continue; n++; stone(x, y, 0, w, d, 0.07 + 0.12 * hash(i, 16, seed), i);
    }
    // outside, in the yard: a scatter, and the yard's ground (the room has none of its own beyond the wall)
    const gy = [0.2, 0.22, 0.18], sn = [0.62, 0.65, 0.66];
    M.quad([-9, -9, 0], [26, -9, 0], [26, 0, 0], [-9, 0, 0], [0, 0, 1], gy, 1, [[0, 0], [30, 0], [30, 8], [0, 8]]);
    M.quad([-9, 8, 0], [26, 8, 0], [26, 17, 0], [-9, 17, 0], [0, 0, 1], gy, 1, [[0, 0], [30, 0], [30, 8], [0, 8]]);
    M.quad([-9, 0, 0], [0, 0, 0], [0, 8, 0], [-9, 8, 0], [0, 0, 1], gy, 1, [[0, 0], [8, 0], [8, 8], [0, 8]]);
    M.quad([17, 0, 0], [26, 0, 0], [26, 8, 0], [17, 8, 0], [0, 0, 1], gy, 1, [[0, 0], [8, 0], [8, 8], [0, 8]]);
    void sn;
    n = 0;
    for (let i = 100; i < 150 && n < 11; i++) {
      const x = xc + (hash(i, 11, seed) - 0.5) * 3.0, y = -0.15 - 1.8 * Math.pow(hash(i, 13, seed), 1.5), w = 0.12 + 0.3 * hash(i, 14, seed), d = 0.1 + 0.22 * hash(i, 15, seed);
      n++; stone(x, y, 0, w, d, 0.08 + 0.2 * hash(i, 16, seed), i);
    }
    // the glass: on the floor and sills below each struck window
    for (const w of wins) if (w.broken) {
      const sill = w.sill - 0.005, along = (t) => (w.nx ? 0 : t), alongY = (t) => (w.nx ? t : 0), col = [0.74, 0.84, 0.88];
      rec({ kind: 'sill', p0: [w.x - 0.34 * (w.ny ? 1 : 0) + (w.nx ? w.nx * 0.05 : 0), w.y + (w.ny ? w.ny * 0.05 : 0), sill - 0.02], p1: [w.x + 0.34 * (w.ny ? 1 : 0) + (w.nx ? w.nx * 0.05 : 0), w.y + (w.ny ? w.ny * 0.05 : 0), sill - 0.02], w: 0.1, d: 0.04 });
      for (let i = 0; i < 9; i++) {   // on the sill
        const t = (hash(i, 21, seed + w.x) - 0.5) * 0.7, sz = 0.012 + 0.02 * hash(i, 22, seed);
        BXR(M, 'glass', w.x + t - sz, w.y + w.ny * 0.06 - sz * 0.6, sill, w.x + t + sz, w.y + w.ny * 0.06 + sz * 0.6, sill + 0.004, col, 8, { loose: true });
      }
      for (let i = 0; i < 22; i++) {   // on the floor, in a fan from the wall
        const t = (hash(i, 23, seed + w.y) - 0.5) * (0.7 + 0.5 * hash(i, 24, seed)), r = 0.2 + 1.5 * Math.pow(hash(i, 25, seed), 1.4), sz = 0.01 + 0.025 * hash(i, 26, seed);
        const x = w.x + (w.nx ? 0 : t) + w.nx * r, y = w.y + (w.nx ? t : 0) + w.ny * r; if (!U.freeAt(m, x, y) || blocked(x, y, sz)) continue;
        BXR(M, 'glass', x - sz, y - sz * 0.7, 0, x + sz, y + sz * 0.7, 0.004, col, 8, { loose: true });
      }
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

  // the south wall's windows: a second go at the windows with the north wall's cells marked taken (as the mirrors' are), so the
  // book's "narrow windows down both sides" are cut and lit by the same code; the two lists are joined for the sun
  function southWindows(m, R, M, all, things) {
    const first = m._r162w || [], P14 = typeof PROPS14 !== 'undefined' && PROPS14 && PROPS14.MIRRORS;
    if (!first.length || !P14) return;
    let drow = -1; for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i]; if (c && c.portal) drow = (i / m.w) | 0; }
    if (drow < 0) return;
    const fake = []; for (let y = 0; y < m.h; y++) if (y !== drow) for (let x = 0; x < m.w; x++) fake.push({ map: SCR, cx: x, cy: y });   // (every wall but the south one, where the door is)
    for (const q of fake) P14.push(q);
    let second = [];
    try { WPASS = 's'; const hold = m._r162w; HOOKS_PREV162.call(this_, m, R, M, all, things); second = m._r162w || []; if (hold && hold !== second) void hold; }
    finally { WPASS = 'n'; for (const q of fake) { const i = P14.indexOf(q); if (i >= 0) P14.splice(i, 1); } }
    Object.defineProperty(m, '_r162w', { value: first.concat(second.filter((w) => w.ny < 0)), writable: true, configurable: true, enumerable: false });
  }

  function dressScr(m, R, M, all, things) {
    const g = R2.geom(m); if (!g) return;
    // everything this room has so far is wet: darker and a little cool (glass and fire as they were)
    for (let i = 0; i < M.a.length; i += 12) { const mt = M.a[i + 9]; if (mt === 3 || mt === 8 || mt >= 9) continue; M.a[i + 6] *= 0.86; M.a[i + 7] *= 0.88; M.a[i + 8] *= 0.86; }
    // both stoves are cold: the ember strip lived160 draws in a hearth goes to ash, and ash lies in the east stove
    const hs = (all || []).filter((p) => p && p.t === 'hearth');
    for (let i = 0; i < M.a.length; i += 12) if (M.a[i + 9] === 3 && M.a[i + 6] > 0.7 && hs.some((p) => Math.hypot(M.a[i] - p.x, M.a[i + 1] - p.y) < 1.2)) { M.a[i + 6] = WET.ash[0] * 0.6; M.a[i + 7] = WET.ash[1] * 0.6; M.a[i + 8] = WET.ash[2] * 0.6; M.a[i + 9] = 1; }
    for (const p of hs) if (p.x > 8) M.box(p.x - 0.3, p.y - 0.28, 0.02, p.x + 0.3, p.y + 0.05, 0.09, WET.ash, 1);
    const wins = m._r162w || [];
    // the fourteen desks: six wrecked where they stood (never moved or turned), eight whole
    REC = m._r178parts = [];
    const desks = m.entities.filter((e) => e && e.kind === 'deco' && (e.sprite === DESK_SPRITE)).sort((a, b) => a.y - b.y || a.x - b.x), wrecks = [];
    desks.forEach((e, i) => {
      const kind = wreckAt(e.x, e.y), piece = { t: 'sdesk', x: e.x, y: e.y, ax: 0, k: i, wreck: kind || null };
      DRAW.sdesk(M, piece); PIECE.set(e, piece);
      const h = hash(i, 8, 178), sable = Math.abs(e.x - SABLE.x) < 0.1 && Math.abs(e.y - SABLE.y) < 0.1;
      if (kind) wrecks.push([e.x, e.y, i]);
      // the stool: Sable's square to its desk; the others pushed back, or a little aside (all standing: nothing is thrown)
      if (kind === 'flat' || kind === 'split') { /* the fallen rafter lies where it would stand */ }
      else if (sable) stoolAt(M, e.x, e.y + 0.55, mul(WET.wood, 1.2));
      else if (kind) stoolAt(M, e.x - 0.2, e.y + 0.7, WET.wood);
      else if (h < 0.3) stoolAt(M, e.x + 0.1 * (h - 0.15) * 6, e.y + 0.75, WET.wood);
      else if (h < 0.55) stoolAt(M, e.x + 0.1, e.y + 0.72, WET.wood);
      else if (h < 0.75) stoolAt(M, e.x - 0.28, e.y + 0.7 + 0.2 * h, WET.wood);
      if (kind) return;
      if (e._r178c !== undefined) e.label = collected(e._r178c) ? TX.desk : (Math.abs(e.x - 10.5) < 0.1 && Math.abs(e.y - 3.3) < 0.1 ? TX.third : TX.desk) + ' ' + TX.cubbyHint;
      if (e._r178c !== undefined && collected(e._r178c)) e.use = undefined;
    });
    rubbleAll(M, wrecks, g);
    // the books: on the lids, thrown on the floor by the fall, and stacked at the foot of the shelves; each as rotten as its days and place make it
    BK.forEach((b, n) => {
      if (collected(n)) return;
      const w = b.at, a = ageOf(n), st = stageOf(a);
      if (w[0] === 'lid') DRAW.sbook(M, { n, st, a, x: w[1] - 0.12, y: w[2] + 0.02, z: 0.535, yaw: (hash(n, 1, 178) - 0.5) * 0.3 });
      else if (w[0] === 'spill') { const q = SPILL_AT[w[1] + ',' + w[2]]; DRAW.sbook(M, { n, st, a, x: q[0], y: q[1], z: q[2] || 0.004, yaw: hash(n, 2, 178) * 6.28 }); }
    });
    for (let i = m.entities.length - 1; i >= 0; i--) {
      const e = m.entities[i]; if (!e) continue;
      if (e._r178b !== undefined) { if (collected(e._r178b)) { m.entities.splice(i, 1); continue; } e.label = lookOf(e._r178b, ageOf(e._r178b)); PIECE.set(e, { t: 'sbook', x: e.x, y: e.y }); }
    }
    for (let k = 0; k < 4; k++) {
      let z = 0.004, cnt = 0;
      BK.forEach((b, n) => { if (b.at[0] === 'shelf' && b.at[1] === k && !collected(n)) { DRAW.sbook(M, { n, st: stageOf(ageOf(n)), a: ageOf(n), x: STACK_AT[k][0] + (hash(n, 3, 178) - 0.5) * 0.05, y: STACK_AT[k][1] + (hash(n, 4, 178) - 0.5) * 0.05, z, yaw: (hash(n, 5, 178) - 0.5) * 0.5 }); z += bookTh(stageOf(ageOf(n))); cnt++; } });
      const pe = m.entities.find((q) => q && q._r178pile === k);
      if (pe) { if (!cnt) m.entities.splice(m.entities.indexOf(pe), 1); else PIECE.set(pe, { t: 'sbook', x: pe.x, y: pe.y }); }
    }
    openAbove(m, M, g);
    breakWall(m, M, g, wins);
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
          if (id === SCR && G.maps[SCR]) { const sm = G.maps[SCR], ap = sm._r178; if (ap && ap.added.some((e) => sm.entities.indexOf(e) < 0)) applyScr(sm, false); /* (the engine drops a left map's transient things: put them back) */ applyScr(sm, on()); if (on()) breachDay(true); }
          if (id === TOB) { ensureTobit(); wireQuest(); }
        }
      } catch (e) { warnOnce('load pre', e); }
      const r = _l.apply(this, arguments);
      try { if (hasG() && G.map && G.mapId === LAND) { LT.m = null; landingTick(0, true); } } catch (e) { warnOnce('load post', e); }
      return r;
    };
  }
  { const ph = HOOKS.dress, pu = HOOKS.undress, pt = HOOKS.tick; HOOKS_PREV162 = ph; this_ = null;
    HOOKS.dress = function (m, R, M, all, things) {
      if (ph) ph.apply(this, arguments);
      try { if (m.id === SCR && m._r178) southWindows(m, R, M, all, things); } catch (e) { warnOnce('south ' + m.id, e); }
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

  // ---- reading, taking, and the clock of the breach
  if (typeof ITEMS !== 'undefined') BK.forEach((b, n) => { if (!ITEMS[BKI + n]) ITEMS[BKI + n] = { name: b.t, sprite: 'lib_book', use: 'r178_book', value: 1, key: true, desc: b.l + ' Read it from your pack; reading does not use it up.' }; });
  // each book's own pixel icon in the pack (test/folk20: every item has one, and no two items look alike). The shape follows
  // what the book is (a ledger, a single sheet, a small book, a bound volume); the cover's colour (n mod 8) and its title
  // bands (n div 8) make each of the 32 its own. Phase 185.
  if (typeof ICONS !== 'undefined' && ICONS && ICONS.PIX) {
    const COV = ['#6b3a26', '#3f4f2e', '#2e3f5c', '#5c2e3a', '#7a6234', '#4a3a5a', '#2f5450', '#5a4630'];
    BK.forEach((b, n) => {
      const id = BKI + n; if (Object.prototype.hasOwnProperty.call(ICONS.PIX, id)) return;
      const what = String(b.l || '') + ' ' + String(b.m || '');
      const shape = /\bsheet\b|ruling|folded/i.test(what) ? 'sheet' : /ledger|register|account|tall/i.test(what) ? 'tall' : /small|little|pocket|tied/i.test(what) ? 'small' : 'book';
      const cov = COV[n % 8], bands = 1 + (n >> 3);
      ICONS.PIX[id] = (d) => {
        if (shape === 'sheet') {
          d.layer('#e8dcc0').rect(5, 3, 14, 18);
          const ink = d.layer('#5a4a3a'); for (let k = 0; k < 6; k++) ink.rect(7, 6 + k * 2, 10 - (k & 1) * 3, 1);
          d.layer(cov).rect(5, 3, 14, 2);
          for (let k = 0; k < bands; k++) d.mark('#c9b27a', 7 + k * 3, 19);
          return;
        }
        const x = shape === 'small' ? 7 : 5, y = shape === 'tall' ? 2 : shape === 'small' ? 6 : 4, w = shape === 'small' ? 10 : shape === 'tall' ? 12 : 13, h = shape === 'tall' ? 20 : shape === 'small' ? 13 : 17;
        d.layer('#efe4c8').rect(x + 2, y + 1, w, h - 1);
        d.layer(cov).rect(x, y, w, h);
        d.layer('#1e1612').rect(x, y, 2, h);
        const band = d.layer('#c9b27a'); for (let k = 0; k < bands; k++) band.rect(x + 3, y + 3 + k * 3, w - 5, 1);
        if (shape === 'small') d.layer('#3a2a1a').rect(x + w, y + Math.floor(h / 2) - 1, 2, 2);   // the lace it is tied with
      };
    });
  }
  if (typeof READING !== 'undefined' && READING && READING.SOURCES) BK.forEach((b) => { READING.SOURCES[b.t] = { style: 'parch', kind: 'Volume' }; });
  if (typeof useDeco === 'function') {
    const _ud = useDeco;
    useDeco = function (e) {
      try {
        if (e && e.use === 'r178_read' && on()) { showBook(e._r178b, { ent: e }); return undefined; }
        if (e && e.use === 'r178_cubby' && on()) { if (!collected(e._r178c)) showBook(e._r178c, { ent: null }); return undefined; }
        if (e && e.use === 'r178_pile' && on()) { stackMenu(e._r178pile); return undefined; }
      } catch (err) { warnOnce('use', err); }
      return _ud.apply(this, arguments);
    };
  }
  if (typeof useItem === 'function') {
    const _ui = useItem;
    useItem = function (slot) {
      try { if (slot && typeof slot.id === 'string' && slot.id.indexOf(BKI) === 0) { const n = +slot.id.slice(BKI.length); if (BK[n] && G.has(slot.id)) showBook(n, { pack: true }); return undefined; } } catch (err) { warnOnce('item', err); }
      return _ui.apply(this, arguments);
    };
  }
  if (typeof update === 'function') {
    const _up = update; let bt = 0;
    update = function (dt) {
      const r = _up.apply(this, arguments);
      bt += Number(dt) || 0;
      if (bt >= 1) { bt = 0; try { if (hasG() && G.state === 'play') noteBreach(); } catch (e) { warnOnce('breach', e); } }
      return r;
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
  return { TX, TEXTS, BK, BKI, SCR, TOB, LAND, H, stageOf, lossOf, ageOf, degrade, pageHtml, seedsOf, depthAt, rOf, lostWords, lostShare, wearOf, paintPage, paintSheet, paper, sheetClip, dressSheet, vlines, CRASH, WALLBREAK, daysSince, breachDay, breachHours, frozenMap, collected, takeBook, showBook, RATE, classOf, WRECKS, DESK_X, DESK_Y, SABLE, WINDOWS_X, on, applyScr, buildTobit, seated, insideNow, landingTick, tobitTick, LT, T178 };
})();
if (typeof window !== 'undefined') window.ROOMS178 = ROOMS178;
