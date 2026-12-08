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
    desk: S('A sloped desk with an ink-well cut into its top. It looks as though its scribe has only just got up.'),
    third: S('The third desk from the east end, on the north side. Someone sat here for years.'),
    stoveE: S('The east stove, cold. Old ash lies in it, from something burned here long ago. The stoves have not been lit in three years.'),
    tarp: S('Oiled canvas, nailed along the wall over the shelves and lashed at the corners. Somebody meant these books kept dry.'),
    wreck: {
      flat: S('A desk crushed flat under a fallen rafter, its legs splayed.'),
      split: S('A desk broken in two down the middle by a beam. The wood at the break is still pale.'),
      slate: S('A desk with a sheet of roof slate driven through its lid.'),
      tipped: S('A desk on its side, one leg snapped off and lying beside it.'),
      endsmash: S('A desk with one end smashed down to the floor and the other still standing.'),
      wedged: S('A desk shoved out of its place and wedged against the east stove.'),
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

  const SPILL_AT = { '4.5,5.6': [5.0, 6.5], '6,5.6': [6.7, 6.45], '9,5.6': [9.55, 6.5], '10.5,5.6': [10.0, 6.45], '12,5.6': [11.4, 6.5], '13.5,5.6': [12.9, 6.45] };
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
  function applyScr(m, want) {
    if (!m || m.id !== SCR) return;
    if (want && !m._r178) {
      alias(DESK_SPRITE, 'table'); alias(PILE_SPRITE, 'bookpile');
      const o = { outdoor: m.outdoor, ceil: m.ceil, ceilZ: m.ceilZ, hadZ: Object.prototype.hasOwnProperty.call(m, 'ceilZ'), fogColor: m.fogColor, fogDist: m.fogDist, ents: [], sprites: [], labels: [], added: [] };
      m.outdoor = true; m.ceil = OPEN; m.ceilZ = CEILZ; m.fogColor = [64, 70, 66]; m.fogDist = 20;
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
  const WET = { wood: [0.27, 0.2, 0.14], lid: [0.31, 0.235, 0.16], stain: [0.15, 0.14, 0.11], horn: [0.22, 0.15, 0.09], ink: [0.04, 0.04, 0.05], pulp: [0.62, 0.6, 0.5], slate: [0.3, 0.32, 0.35], slateN: [0.2, 0.22, 0.25], boards: [0.27, 0.21, 0.15], plaster: [0.55, 0.53, 0.47], rafter: [0.2, 0.165, 0.13], bleach: [0.82, 0.72, 0.52], canvas: [0.33, 0.3, 0.2], tar: [0.07, 0.06, 0.05], ash: [0.5, 0.49, 0.47] };
  const LEAF = [[0.72, 0.4, 0.12], [0.6, 0.24, 0.1], [0.78, 0.6, 0.18], [0.5, 0.3, 0.1]];   // (fresh autumn leaves, not mould)

  // a scribe's sloped desk: the lid rises away from the writer (the high edge to the north, to the windows)
  DRAW.sdesk = function (M, p) {
    if (p.wreck) return wreckDesk(M, p);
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
  // ---- the desks the roof fell on, each wrecked its own way (the south row: "The beams that had come down ... lay across the desks
  //      on the south side, black and soft"; which six and how are [PROPOSED]; the seventh south desk, at 7.5, was not hit)
  const WRECKS = { '4.5,5.6': 'flat', '6,5.6': 'split', '9,5.6': 'slate', '10.5,5.6': 'tipped', '12,5.6': 'endsmash', '13.5,5.6': 'wedged' };
  const wreckAt = (x, y) => WRECKS[(+x) + ',' + (+y)];
  function wreckDesk(M, p) {
    const x = p.x, y = p.y, hl = 0.6, hw = 0.28, col = WET.wood, lid = WET.lid, raf = WET.rafter, pale = WET.bleach, sl = WET.slate;
    const B = (a, b, w, d, c, mt) => beam3(M, a, b, w, d, c, mt || 0);
    const leg = (a, b, c) => B(a, b, 0.05, 0.05, c || mul(col, 0.85));
    const SLC = [0.19, 0.22, 0.29], LEAD = [0.33, 0.34, 0.37], k = p.k || 0;
    const slate = (cx, cy, z, ang, w, l, tz) => { const c = Math.cos(ang) * l / 2, s = Math.sin(ang) * l / 2; B([cx - c, cy - s, z - tz], [cx + c, cy + s, z + tz], w, 0.028, SLC, 6); };
    const lead = (cx, cy, z, ang, w, l, tz) => { const c = Math.cos(ang) * l / 2, s = Math.sin(ang) * l / 2; B([cx - c, cy - s, z - tz], [cx + c, cy + s, z + tz], w, 0.014, LEAD, 1); };
    // a jagged shard: a pale splinter standing out of a break, tapering to a point
    const shard = (bx, by, bz, ang, len, lean) => { const c = Math.cos(ang) * lean * len, s = Math.sin(ang) * lean * len; B([bx, by, bz], [bx + c, by + s, bz + len], 0.055, 0.04, pale); B([bx + c, by + s, bz + len], [bx + c * 1.6, by + s * 1.6, bz + len * 1.6], 0.024, 0.02, mul(pale, 1.1)); };
    const jag = (x0, y0, z0, n, ax, ay, len) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; shard(x0 + ax * t, y0 + ay * t, z0, 3.2 * hash(k, i, 231), len * (0.6 + 0.9 * hash(k, i, 232)), 0.18 + 0.3 * hash(k, i, 233)); } };
    const kind = p.wreck;
    const endsAndLegs = (sides, lo, zl) => { for (const sa of sides) { M.box(x + sa * (hl - 0.02) - 0.015, y - hw, 0.12, x + sa * (hl - 0.02) + 0.015, y + hw, lo - 0.03, mul(col, 0.9), 0); M.box(x + sa * (hl - 0.05) - 0.025, y + hw - 0.05, 0, x + sa * (hl - 0.05) + 0.025, y + hw, lo - 0.035, mul(col, 0.85), 0); M.box(x + sa * (hl - 0.05) - 0.025, y - hw, 0, x + sa * (hl - 0.05) + 0.025, y - hw + 0.05, zl, mul(col, 0.85), 0); } };
    if (kind === 'flat') {   // crushed flat under heaped slates, a sheet of lead and a rafter; the legs splayed out sideways
      B([x - hl, y + 0.06, 0.2], [x - 0.03, y + 0.02, 0.15], 0.54, 0.04, lid); B([x + 0.04, y - 0.04, 0.13], [x + hl, y - 0.02, 0.22], 0.54, 0.04, lid);
      jag(x - 0.05, y - 0.27, 0.15, 6, 0, 0.54, 0.2);
      B([x - 0.62, y - 0.18, 0.05], [x - 0.95, y + 0.5, 0.06], 0.3, 0.03, mul(col, 0.9)); B([x + 0.62, y - 0.18, 0.05], [x + 1.0, y + 0.45, 0.06], 0.3, 0.03, mul(col, 0.9));
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { leg([x + sx * 0.5, y + sy * 0.2, 0.04], [x + sx * (sy > 0 ? 1.0 : 0.85), y + sy * 0.66, 0.05]); B([x + sx * (sy > 0 ? 1.0 : 0.85), y + sy * 0.66, 0.05], [x + sx * (sy > 0 ? 1.04 : 0.89), y + sy * 0.7, 0.05], 0.06, 0.06, pale); }
      for (let i = 0; i < 8; i++) slate(x - 0.45 + 0.13 * i, y - 0.2 + 0.4 * hash(k, i, 234), 0.24 + 0.045 * (i % 3), 0.4 + 2.4 * hash(k, i, 235), 0.28, 0.46, 0.04);
      lead(x + 0.08, y + 0.05, 0.38, 0.3, 0.55, 1.0, 0.05); lead(x + 0.4, y + 0.1, 0.3, 1.1, 0.35, 0.6, -0.03);
      B([x + 0.15, y - 1.05, 0.1], [x + 0.1, y + 0.0, 0.5], 0.17, 0.2, raf); B([x + 0.1, y + 0.0, 0.5], [x + 0.04, y + 1.0, 0.14], 0.17, 0.2, raf);
      B([x + 0.15, y - 1.05, 0.1], [x + 0.17, y - 1.14, 0.1], 0.19, 0.22, pale);
    } else if (kind === 'split') {   // broken in two by the rafter that still lies across the break, the halves angled down into a V
      B([x - hl, y, 0.5], [x - 0.07, y, 0.1], 0.54, 0.04, lid); B([x + hl, y, 0.5], [x + 0.07, y, 0.1], 0.54, 0.04, lid);
      jag(x - 0.09, y - 0.27, 0.1, 6, 0, 0.54, 0.24); jag(x + 0.09, y - 0.27, 0.1, 6, 0, 0.54, 0.24);
      endsAndLegs([-1, 1], 0.46, 0.44);
      B([x - 0.45, y, 0.2], [x - 0.07, y, 0.08], 0.5, 0.025, mul(col, 0.8)); B([x + 0.45, y, 0.2], [x + 0.07, y, 0.08], 0.5, 0.025, mul(col, 0.8));
      B([x, y - 1.1, 0.12], [x, y + 0.05, 0.3], 0.17, 0.2, raf); B([x, y + 0.05, 0.3], [x + 0.05, y + 0.95, 0.12], 0.17, 0.2, raf);
      B([x, y - 1.1, 0.12], [x - 0.02, y - 1.18, 0.13], 0.19, 0.22, pale);
      slate(x - 0.3, y + 0.3, 0.3, 0.5, 0.26, 0.42, 0.06);
    } else if (kind === 'slate') {   // a big slate standing upright out of the lid, the lid cracked all round it
      DRAW.sdesk(M, Object.assign({}, p, { wreck: null, nostuff: true }));
      B([x - 0.08, y + 0.1, 0.5], [x + 0.05, y - 0.04, 1.28], 0.55, 0.04, SLC, 6);
      for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283, r = 0.17 + 0.1 * hash(i, 5, 178); shard(x + Math.cos(t) * 0.12, y + 0.03 + Math.sin(t) * 0.1, 0.57, t, 0.1 + 0.1 * hash(i, 6, 178), 0.5); void r; }
      slate(x - 0.45, y + 0.05, 0.56, 0.2, 0.28, 0.36, 0.05);
    } else if (kind === 'tipped') {   // on its side, the lid facing the room, a leg snapped off and lying apart
      M.box(x - hl, y + 0.3, 0, x + hl, y + 0.34, 0.58, lid, 0);
      M.box(x - hl + 0.03, y + 0.14, 0.04, x + hl - 0.03, y + 0.17, 0.52, mul(col, 0.8), 0);
      for (const sa of [-1, 1]) M.box(x + sa * (hl - 0.02) - 0.015, y + 0.0, 0.0, x + sa * (hl - 0.02) + 0.015, y + 0.3, 0.5, mul(col, 0.9), 0);
      for (const sa of [-1, 1]) for (const z of [0.07, 0.4]) { if (sa > 0 && z > 0.3) { B([x + sa * 0.55, y + 0.3, z], [x + sa * 0.55, y + 0.2, z], 0.05, 0.05, mul(col, 0.85)); shard(x + sa * 0.55, y + 0.2, z - 0.02, 1.2, 0.12, 0.3); continue; } leg([x + sa * 0.55, y + 0.3, z], [x + sa * 0.55, y - 0.25, z]); }
      B([x + 0.95, y + 0.62, 0.03], [x + 1.3, y + 0.1, 0.03], 0.05, 0.05, mul(col, 0.85)); shard(x + 1.3, y + 0.1, 0.03, 2.4, 0.1, 0.5);
      jag(x - hl, y + 0.34, 0.5, 5, 2 * hl, 0, 0.1);
      slate(x + 0.2, y + 0.9, 0.2, 0.3, 0.3, 0.5, 0.15); lead(x - 0.5, y + 0.7, 0.02, 0.2, 0.5, 0.8, 0);
    } else if (kind === 'endsmash') {   // one end smashed down to the floor, the other still standing, a rafter lying on the wreck
      B([x - hl, y, 0.52], [x - 0.02, y, 0.55], 0.54, 0.04, lid);
      endsAndLegs([-1], 0.5, 0.48);
      B([x - 0.45, y, 0.17], [x - 0.03, y, 0.17], 0.5, 0.025, mul(col, 0.8));
      B([x + 0.02, y, 0.5], [x + hl + 0.15, y + 0.12, 0.05], 0.54, 0.04, lid);
      jag(x - 0.02, y - 0.27, 0.5, 7, 0, 0.54, 0.2); jag(x + 0.14, y - 0.2, 0.4, 4, 0, 0.4, 0.15);
      B([x + hl + 0.05, y - 0.2, 0.05], [x + hl + 0.5, y + 0.4, 0.07], 0.3, 0.03, mul(col, 0.9));
      leg([x + 0.5, y + 0.2, 0.04], [x + 1.0, y + 0.6, 0.05]); leg([x + 0.5, y - 0.2, 0.04], [x + 0.7, y - 0.35, 0.05]); shard(x + 0.7, y - 0.35, 0.04, 3.7, 0.1, 0.4);
      B([x + 0.5, y - 1.1, 0.1], [x + 0.55, y + 0.3, 0.3], 0.17, 0.2, raf); B([x + 0.5, y - 1.1, 0.1], [x + 0.49, y - 1.2, 0.1], 0.19, 0.22, pale);
      lead(x + 0.6, y + 0.15, 0.2, 1.0, 0.4, 0.8, -0.06);
    } else if (kind === 'wedged') {   // shoved off its place and wedged in front of the east stove, a leg gone
      const cx = x + 0.42, cy = y + 0.32, th = 0.65, c = Math.cos(th), s = Math.sin(th), R = (u, v, z) => [cx + u * c - v * s, cy + u * s + v * c, z];
      B(R(-hl, 0, 0.3), R(hl, 0, 0.8), 0.54, 0.04, lid);
      B(R(-hl + 0.1, 0, 0.12), R(hl - 0.1, 0, 0.58), 0.5, 0.025, mul(col, 0.8));
      for (const v of [-0.22, 0.22]) leg(R(-0.55, v, 0), R(-0.55, v, 0.3));
      leg(R(0.5, -0.22, 0.05), R(0.5, -0.22, 0.76)); B(R(0.62, 0.22, 0.04), R(0.82, 0.4, 0.05), 0.05, 0.05, mul(col, 0.85)); shard(...R(0.86, 0.43, 0.04), 2.0, 0.1, 0.5);
      B(R(-hl, -0.2, 0.28), R(-hl - 0.05, 0.28, 0.3), 0.04, 0.2, mul(col, 0.9));
      shard(...R(0.5, -0.22, 0.76), 1.0, 0.14, 0.4); shard(...R(0.45, 0.22, 0.76), 4.0, 0.12, 0.4);
      B([x - 0.5, y - 0.8, 0.1], [x + 0.3, y - 0.95, 0.26], 0.15, 0.17, raf); B([x - 0.5, y - 0.8, 0.1], [x - 0.53, y - 0.74, 0.1], 0.17, 0.19, pale);
      slate(x - 0.1, y + 0.6, 0.02, 0.9, 0.3, 0.45, 0);
    }
    rubble(M, x, y, k);
  }
  // the fan of what came down round a wrecked desk: broken slates, laths, splinters, a patch of plaster dust, torn lead flashing
  function rubble(M, x, y, k) {
    const SLC = [0.19, 0.22, 0.29], flat = (cx, cy, z, ang, w, l, col, mt) => { const c = Math.cos(ang) * l / 2, s = Math.sin(ang) * l / 2; beam3(M, [cx - c, cy - s, z], [cx + c, cy + s, z + 0.012], w, 0.02, col, mt); };
    const dust = (cx, cy, r, a) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c, 0.006]; M.quad(P(-r, -r * 0.7), P(r, -r * 0.8), P(r * 0.9, r * 0.6), P(-r * 0.8, r * 0.7), [0, 0, 1], [0.52, 0.5, 0.45], 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); };
    dust(x + 0.1, y + 0.2, 0.7, 0.3 + hash(k, 1, 241)); dust(x - 0.4, y + 0.9, 0.4, hash(k, 2, 241) * 3);
    for (let i = 0; i < 10; i++) { const r = 0.5 + 1.1 * hash(k, i, 242), a = (hash(k, i, 243) - 0.1) * 3.1; flat(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 0.9 + 0.2, 0.004, hash(k, i, 244) * 3.1, 0.14 + 0.2 * hash(k, i, 245), 0.2 + 0.3 * hash(k, i, 246), SLC, 6); }
    for (let i = 0; i < 4; i++) flat(x + (hash(k, i, 247) - 0.5) * 2.0, y + (hash(k, i, 248) - 0.3) * 1.6, 0.003, hash(k, i, 249) * 3.1, 0.035, 0.5 + 0.4 * hash(k, i, 250), WET.boards, 0);   // roof laths
    for (let i = 0; i < 6; i++) flat(x + (hash(k, i, 251) - 0.5) * 1.8, y + (hash(k, i, 252) - 0.3) * 1.4, 0.005, hash(k, i, 253) * 3.1, 0.025, 0.12 + 0.15 * hash(k, i, 254), WET.bleach, 0);   // splinters
    flat(x - 0.9, y + 0.5, 0.004, 0.5 + hash(k, 9, 255), 0.18, 0.7, [0.33, 0.34, 0.37], 1);   // a strip of torn lead flashing
  }
  // what the fall threw about near a wrecked desk: inkhorns, loose fresh pages (the books themselves are the readable ones)
  function clutter(M, x, y, k) {
    for (let i = 0; i < 3; i++) { const hx = x + (hash(k, i, 211) - 0.5) * 1.8, hy = y + 0.4 + 0.8 * hash(k, i + 5, 211); M.box(hx - 0.022, hy - 0.022, 0, hx + 0.022, hy + 0.022, 0.055, WET.horn, 2); }
    for (let i = 0; i < 3; i++) { const px = x + (hash(k, i, 212) - 0.5) * 2.0, py = y + 0.3 + 0.9 * hash(k, i + 7, 212), a = hash(k, i + 3, 213) * 3, c = Math.cos(a) * 0.1, s = Math.sin(a) * 0.14; M.quad([px - c, py - s, 0.004], [px + s, py - c, 0.004], [px + c, py + s, 0.004], [px - s, py + c, 0.004], [0, 0, 1], [0.8, 0.76, 0.64], 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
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
  function breachDay(note) {
    const f = flagsOf(); if (!f) return null;
    let d = f.r178d;
    if (!(typeof d === 'number' && Number.isInteger(d) && d >= 0 && d < 100000)) { if (!note) return null; d = G.day | 0; f.r178d = d; }
    return d;
  }
  function noteBreach() {
    const f = flagsOf(); if (!f || f.r178d !== undefined) return;
    if ((Number(f.c68) | 0) >= 1 || f.part4) breachDay(true);
  }
  const daysSince = () => { const d = breachDay(false); if (d == null || !hasG()) return 0; return Math.max(0, (G.day * 24 + G.tod * 24 - d * 24) / 24); };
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
  // the page, as the damp leaves it: words, then lines, go; decided by a seeded hash so the same age gives the same page
  function degrade(text, n, pi, L) {
    if (L <= 0) return text;
    const lines = text.split(' / ');
    return lines.map((ln, li) => {
      const chunks = ln.split(/(?<=[.!?:;])\s+/);
      const out = chunks.map((c, ci) => {
        const key = pi * 53 + li * 11 + ci;
        if (L > 0.3 && hash(n, key, 31) < (L - 0.3) * 1.35) return trL(MARKS_L[Math.floor(hash(n, key, 37) * MARKS_L.length) % MARKS_L.length]);
        const ws = c.split(' '), res = []; let run = false;
        ws.forEach((w, wi) => {
          if (hash(n * 7 + 1, key * 29 + wi, 41) < L * 0.8) { if (!run) { res.push(trL(MARKS_W[Math.floor(hash(n, key * 29 + wi, 43) * MARKS_W.length) % MARKS_W.length])); run = true; } } else { res.push(w); run = false; }
        });
        return res.join(' ');
      });
      return out.join(' ');
    }).join(' / ');
  }
  function trL(s) { try { if (typeof STORY_I18N !== 'undefined' && STORY_I18N.locale && STORY_I18N.locale !== 'en') { const r = STORY_I18N.translate(s); if (typeof r === 'string') return r; } } catch (e) { /* English */ } return s; }
  // the look of a page: stains and mould as backgrounds on its paragraphs (no images, nothing per frame)
  function paraStyle(n, pi, a) {
    const st = stageOf(a), L = lossOf(a), bg = [];
    if (st >= 1) for (let k = 0; k < 1 + st; k++) {
      const x = 6 + 88 * hash(n * 3 + pi, k, 51), y = 10 + 80 * hash(n * 3 + pi, k, 52), r = 28 + 40 * hash(n * 3 + pi, k, 53);
      bg.push('radial-gradient(ellipse ' + r.toFixed(0) + '% ' + (r * 0.7).toFixed(0) + '% at ' + x.toFixed(0) + '% ' + y.toFixed(0) + '%,rgba(112,76,34,' + (0.08 + 0.05 * st).toFixed(2) + '),transparent 72%)');
    }
    if (st >= 2) {
      const cnt = Math.min(16, 2 + Math.floor(a * 0.6));
      for (let k = 0; k < cnt; k++) {
        const x = 4 + 92 * hash(n * 5 + pi, k, 54), y = 6 + 88 * hash(n * 5 + pi, k, 55), r = 2 + 6 * hash(n * 5 + pi, k, 56), c = k % 3 ? 'rgba(84,104,78,.62)' : 'rgba(16,16,14,.72)';
        bg.push('radial-gradient(circle at ' + x.toFixed(0) + '% ' + y.toFixed(0) + '%,' + c + ' 0,' + c + ' ' + r.toFixed(1) + 'px,transparent ' + (r + 2).toFixed(1) + 'px)');
      }
    }
    let css = '';
    if (bg.length) css += 'background-image:' + bg.join(',') + ';';
    if (st >= 1) css += 'transform:rotate(' + ((hash(n, pi, 61) - 0.5) * 0.9).toFixed(2) + 'deg);';
    if (L > 0) css += 'opacity:' + (1 - 0.35 * L).toFixed(2) + ';';
    return css;
  }
  const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function pageHtml(n, a) {
    const b = BK[n], st = stageOf(a), L = lossOf(a);
    let paras = st >= 4 ? [trL(TX.pulp)] : b.p.map((s, pi) => degrade(trL(s), n, pi, L));
    return '<p class="lib-meta"><i><span>' + esc(trL(b.m)) + '</span></i></p>' + paras.map((s, pi) => '<p' + (rotOn() ? ' style="' + paraStyle(n, pi, a) + '"' : '') + '>' + s.split(' / ').map(esc).join('<br>') + '</p>').join('');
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
  DRAW.sbook = function (M, p) {
    const n = p.n, st = p.st, c = mul(COVERS[(n * 5 + 3) % COVERS.length], 1 - 0.1 * st), L = 0.22, W = 0.155, th = 0.03, yaw = p.yaw || 0, cx = Math.cos(yaw), sy = Math.sin(yaw);
    const at = (u, v, z) => [p.x + cx * u - sy * v, p.y + sy * u + cx * v, z];
    const slab = (len, w, z0, z1, col) => beam3(M, at(-len / 2, 0, (z0 + z1) / 2), at(len / 2, 0, (z0 + z1) / 2), w, z1 - z0, col, 1);
    const z = p.z;
    if (st >= 4) { slab(0.2, 0.15, z, z + 0.022, [0.3, 0.3, 0.26]); }
    else {
      slab(L, W, z, z + 0.008, c); slab(L - 0.012, W - 0.012, z + 0.008, z + 0.022, mul([0.82, 0.76, 0.62], 1 - 0.12 * st)); slab(L, W, z + 0.022, z + 0.03, c);
      beam3(M, at(L / 2 - 0.01, -0.03, z + 0.032), at(L / 2 + 0.03, -0.03, z + 0.032), 0.012, 0.004, [0.7, 0.55, 0.2], 1);   // a ribbon
    }
    const top = z + (st >= 4 ? 0.024 : 0.032);
    if (st >= 1) { const u = -0.07 + 0.1 * hash(n, 71, 178), v = -0.04 + 0.06 * hash(n, 72, 178); M.quad(at(u - 0.05, v - 0.03, top), at(u + 0.05, v - 0.03, top), at(u + 0.05, v + 0.03, top), at(u - 0.05, v + 0.03, top), [0, 0, 1], [0.12, 0.1, 0.07], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    if (st >= 2) for (let k = 0; k < Math.min(12, 3 + st * 2); k++) { const u = (hash(n, 80 + k, 178) - 0.5) * (L - 0.03), v = (hash(n, 100 + k, 178) - 0.5) * (W - 0.03), s = 0.006 + 0.012 * hash(n, 120 + k, 178), col = k % 3 ? [0.33, 0.4, 0.31] : [0.06, 0.06, 0.05]; M.quad(at(u - s, v - s, top + 0.001), at(u + s, v - s, top + 0.001), at(u + s, v + s, top + 0.001), at(u - s, v + s, top + 0.001), [0, 0, 1], col, 7, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  };

  // the roof as the Kestrel left it a few days ago (Book Four, 1240-1262: "The roof was gone. The Kestrel had come down through it
  // in Harvestmonth ... The beams had been rotten for years before that"; "The beams that had come down ... lay across the desks on
  // the south side, black and soft"): old black rafters and a few boards and slates at either end, a long torn gash between them,
  // the broken ends pale where they have only just split, scraps of canvas and tarred line caught on them, and beams down on the south row
  function openAbove(m, M, g) {
    const zp = CEILZ, zt = 2.72, a0 = g.a0, a1 = g.a1, b0 = g.b0, b1 = g.b1, bm = g.bm, seed = U.hashStr(m.id);
    const beam = R2.beam3, P = g.pt;
    const g0 = a0 + 5.2, g1 = a1 - 4.1;   // the gash: from here to here, along the ridge; its edges slant (torn, not sawn)
    const edge = (b, k) => (b - bm) * 0.9 + 0.4 * (hash(k, 3, seed) - 0.5);
    const inGash = (a, b, k) => a > g0 + edge(b, k) && a < g1 + edge(b, k + 7);
    // the wall-plates along the tops of the long walls, whole but for a break or two where the hull went through
    for (const [yy, s] of [[b0 - 0.4, 0], [b1 + 0.4, 1]]) {
      let a = a0 - 0.2; for (let k = 0; a < a1 + 0.1; k++) {
        const L = 1.2 + 2.2 * hash(k, s, seed), hole = a + L > g0 + 1 && a < g1 - 1 && hash(k, 7 + s, seed) < 0.5;
        if (!hole) M.box(a, yy - 0.15, zp, Math.min(a1 + 0.2, a + L), yy + 0.15, zp + 0.12, mul(WET.rafter, 0.95), 0);
        a += L + (hole ? 0.7 : 0);
      }
    }
    // the roof's own boards and slates, still on at the two ends (a panel per bay and half-slope), torn edge to the gash
    for (let a = a0 + 0.3, k = 0; a < a1 - 0.1; a += 0.9, k++) for (const s of [0, 1]) for (const band of [0, 1]) {
      const bf = s ? b1 + 0.25 : b0 - 0.25, bb0 = bf + (bm - bf) * (band * 0.5), bb1 = bf + (bm - bf) * (band * 0.5 + 0.5);
      const rz = (bb) => zp + 0.05 + (zt - zp - 0.05) * Math.min(1, Math.abs(bb - bf) / Math.abs(bm - bf));
      if (inGash(a, (bb0 + bb1) / 2, k + band) || hash(k, 90 + s * 2 + band, seed) < 0.12) continue;
      const w0 = a - 0.42, w1 = a + 0.42, n = s ? [0, 0.6, 0.8] : [0, -0.6, 0.8];
      M.quad([w0, bb0, rz(bb0) + 0.045], [w1, bb0, rz(bb0) + 0.045], [w1, bb1, rz(bb1) + 0.045], [w0, bb1, rz(bb1) + 0.045], n, band ? WET.slate : mul(WET.slate, 0.9), 6, [[0, 0], [1.6, 0], [1.6, 1], [0, 1]]);
      M.quad([w0, bb0, rz(bb0) + 0.03], [w1, bb0, rz(bb0) + 0.03], [w1, bb1, rz(bb1) + 0.03], [w0, bb1, rz(bb1) + 0.03], [0, 0, -1], WET.boards, 0, [[0, 0], [1.6, 0], [1.6, 1], [0, 1]]);
    }
    // the rafters: whole beside the gash, and broken at their own lengths within it, pale at the break
    const scraps = [];
    for (let a = a0 + 0.3, k = 0; a < a1 - 0.1; a += 0.9, k++) {
      for (const s of [0, 1]) {
        const bf = s ? b1 + 0.25 : b0 - 0.25, h = hash(k, 20 + s, seed), within = inGash(a, bf + (bm - bf) * 0.4, k);
        const keep = !within ? 0.9 + 0.1 * h : h < 0.2 ? 0 : 0.12 + 0.5 * hash(k, 30 + s, seed);
        if (keep < 0.08) continue;
        const jit = (hash(k, 50 + s, seed) - 0.5) * 0.06, tip = bf + (bm - bf) * Math.min(1, keep);
        beam(M, P(a + jit, bf, zp + 0.05), P(a + jit, tip, zp + 0.05 + (zt - zp - 0.05) * Math.min(1, keep)), 0.09, 0.1, mul(WET.rafter, 0.85 + 0.3 * hash(k, 3, seed)), 0);
        if (keep < 0.95) {
          const z0 = zp + 0.05 + (zt - zp - 0.05) * keep;
          beam(M, P(a + jit, tip, z0), P(a + jit + 0.04, tip + (bm - bf) * 0.07, z0 + 0.06), 0.06, 0.065, WET.bleach, 0);   // the fresh splinters
          beam(M, P(a + jit - 0.02, tip - (bm - bf) * 0.05, z0 - 0.02), P(a + jit - 0.06, tip + (bm - bf) * 0.1, z0 + 0.03), 0.025, 0.03, WET.bleach, 0);
          if (hash(k, 33 + s, seed) < 0.45) scraps.push([a + jit, tip, z0, s]);
        }
      }
    }
    // the ridge: whole at the ends, torn out of the gash
    for (const [r0, r1] of [[a0 + 0.2, g0 + 0.5], [g1 - 0.2, a1 - 0.3]]) beam(M, P(r0, bm, zt - 0.02), P(r1, bm, zt - 0.02), 0.11, 0.11, WET.rafter, 0);
    beam(M, P(g0 + 0.5, bm, zt - 0.02), P(g0 + 0.9, bm + 0.05, zt - 0.1), 0.08, 0.08, WET.bleach, 0);
    beam(M, P(g0 + 0.9, bm + 0.05, zt - 0.1), P(g0 + 2.5, bm + 0.2, zt - 1.1), 0.11, 0.11, WET.rafter, 0);   // the ridge's broken length, hanging from the splintered joint with its far end dropped
    beam(M, P(g0 + 2.5, bm + 0.2, zt - 1.1), P(g0 + 2.58, bm + 0.22, zt - 1.2), 0.09, 0.09, WET.bleach, 0);
    // the tie-beams: whole at the ends, broken in the gash
    for (let a = a0 + 0.9, k = 0; a < a1 - 0.5; a += 1.8, k++) {
      const whole = !inGash(a, bm, k) || k === 4, h = hash(k, 60, seed);
      if (whole) { beam(M, P(a, b0 - 0.3, zp - 0.02), P(a, b1 + 0.3, zp - 0.02), 0.14, 0.16, mul(WET.rafter, 1.05), 0); continue; }
      if (h < 0.3) continue;
      const l0 = 0.6 + 1.3 * hash(k, 61, seed);
      beam(M, P(a, b0 - 0.3, zp - 0.02), P(a, b0 - 0.3 + l0, zp - 0.02), 0.14, 0.16, mul(WET.rafter, 1.05), 0);
      beam(M, P(a, b0 - 0.3 + l0, zp - 0.02), P(a, b0 - 0.3 + l0 + 0.12, zp - 0.05), 0.11, 0.12, WET.bleach, 0);
    }
    // canvas and tarred line from the airship's hull, caught on the broken ends: a torn skirt hanging and a line trailing
    scraps.slice(0, 7).forEach(([x, y, z, s], i) => {
      const L = 0.45 + 0.5 * hash(i, 1, seed), w = 0.2 + 0.2 * hash(i, 2, seed), dy = s ? 0.1 : -0.1;
      M.quad([x - w, y, z], [x + w, y, z], [x + w * 0.6, y + dy, z - L], [x - w * 0.9, y + dy * 1.3, z - L * 0.8], [0, s ? -1 : 1, 0], i % 3 ? WET.canvas : mul(WET.canvas, 0.8), 1, [[0, 0], [2, 0], [2, 2], [0, 2]]);
      M.quad([x - w, y, z], [x - w * 0.9, y + dy * 1.3, z - L * 0.8], [x + w * 0.6, y + dy, z - L], [x + w, y, z], [0, s ? 1 : -1, 0], mul(WET.canvas, 0.6), 1, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      if (i % 2 === 0) M.box(x + w * 0.3 - 0.008, y - 0.008, z - L - 0.5, x + w * 0.3 + 0.008, y + 0.008, z, WET.tar, 1);   // a tarred line
    });
  }
  // slates, a few fresh leaves, and the wet where the rain comes through the gash
  function litter(m, M, g, wins) {
    const seed = U.hashStr(m.id) + 5, a0 = g.a0, a1 = g.a1, b0 = g.b0, b1 = g.b1;
    const free = (x, y) => U.freeAt(m, x, y), g0 = a0 + 5.2, g1 = a1 - 4.1;
    // the slates that came down with the beams: on the floor and on the south row's lids, most of them under the gash
    for (let i = 0; i < 38; i++) {
      const x = g0 - 0.5 + (g1 - g0 + 1.2) * hash(i, 1, seed), y = b0 + 0.3 + (b1 - b0 - 0.6) * hash(i, 2, seed);
      if (!free(x, y) || Math.hypot(x - 8, y - 6.8) < 0.7) continue;
      const w = 0.05 + 0.08 * hash(i, 3, seed), d = 0.04 + 0.06 * hash(i, 4, seed);
      M.box(x - w, y - d, 0, x + w, y + d, 0.012 + 0.014 * hash(i, 6, seed), hash(i, 5, seed) < 0.3 ? WET.plaster : WET.slate, 6);
    }
    // a few fresh autumn leaves, blown in with the rain
    for (let i = 0; i < 26; i++) {
      const x = g0 - 1 + (g1 - g0 + 2) * hash(i, 11, seed + 1), y = b0 + 0.3 + (b1 - b0 - 0.6) * hash(i, 12, seed + 1);
      if (!free(x, y)) continue;
      const w = 0.035 + 0.025 * hash(i, 13, seed + 1);
      M.box(x - w, y - w * 0.7, 0.003, x + w, y + w * 0.7, 0.007, LEAF[i % 4], 1, { bottom: false });
    }
    for (const w of wins) for (let i = 0; i < 5; i++) {   // and a little at the foot of each window
      const x = w.x + w.nx * (0.35 + 0.4 * hash(i, 14, seed)) + (w.ny ? (hash(i, 15, seed) - 0.5) * 0.8 : 0), y = w.y + w.ny * (0.35 + 0.4 * hash(i, 14, seed)) + (w.nx ? (hash(i, 15, seed) - 0.5) * 0.8 : 0);
      if (free(x, y)) M.box(x - 0.04, y - 0.03, 0.003, x + 0.04, y + 0.03, 0.007, LEAF[(i + 1) % 4], 1, { bottom: false });
    }
    // wet: darker floor under the gash (ragged, not round)
    const wet = [[7.4, 4.4, 1.0, 0.6], [11.0, 4.5, 1.1, 0.7], [9.0, 2.3, 0.8, 0.45], [10.2, 6.1, 0.8, 0.4]];
    wet.forEach(([x, y, rx, ry], i) => {
      const n = 14, pt = (k) => { const a = k / n * 6.283, r = 0.72 + 0.28 * hash(k % n, i, seed + 9); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 0.0035]; };
      for (let k = 0; k < n; k++) M.quad([x, y, 0.0035], pt(k), pt(k + 1), [x, y, 0.0035], [0, 0, 1], [0.15, 0.18, 0.19], 7, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    });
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
    // the fourteen desks: six wrecked, each its own way, eight whole
    const desks = m.entities.filter((e) => e && e.kind === 'deco' && (e.sprite === DESK_SPRITE)).sort((a, b) => a.y - b.y || a.x - b.x);
    desks.forEach((e, i) => {
      const kind = wreckAt(e.x, e.y), piece = { t: 'sdesk', x: e.x, y: e.y, ax: 0, k: i, wreck: kind || null };
      DRAW.sdesk(M, piece); PIECE.set(e, piece);
      if (kind) { clutter(M, e.x, e.y, i); if (kind === 'flat') tipStool(M, e.x + 0.15, e.y + 1.05, 2.1); return; }
      // the stool: Sable's square to its desk; the others pushed back, askew, or down on the floor
      const sx = e.x, sy = e.y + 0.62, h = hash(i, 8, 178), sable = Math.abs(e.x - SABLE.x) < 0.1 && Math.abs(e.y - SABLE.y) < 0.1;
      if (sable) DRAW.stool(M, { x: sx, y: e.y + 0.55, col: mul(WET.wood, 1.2) });
      else if (h < 0.3) DRAW.stool(M, { x: sx + 0.1 * (h - 0.15) * 6, y: e.y + 0.75, col: WET.wood });
      else if (h < 0.55) tipStool(M, sx + 0.1, e.y + 0.72, 1.2 + 3 * h);
      else if (h < 0.75) DRAW.stool(M, { x: sx - 0.28, y: e.y + 0.7 + 0.2 * h, col: WET.wood });
      if (e._r178c !== undefined) e.label = collected(e._r178c) ? TX.desk : (Math.abs(e.x - 10.5) < 0.1 && Math.abs(e.y - 3.3) < 0.1 ? TX.third : TX.desk) + ' ' + TX.cubbyHint;
      if (e._r178c !== undefined && collected(e._r178c)) e.use = undefined;
    });
    // the books: on the lids, thrown on the floor by the fall, and stacked at the foot of the shelves; each as rotten as its days and place make it
    BK.forEach((b, n) => {
      if (collected(n)) return;
      const w = b.at, a = ageOf(n), st = stageOf(a);
      if (w[0] === 'lid') DRAW.sbook(M, { n, st, x: w[1] - 0.12, y: w[2] + 0.02, z: 0.535, yaw: (hash(n, 1, 178) - 0.5) * 0.3 });
      else if (w[0] === 'spill') { const q = SPILL_AT[w[1] + ',' + w[2]]; DRAW.sbook(M, { n, st, x: q[0], y: q[1], z: 0.004, yaw: hash(n, 2, 178) * 6.28 }); }
    });
    for (let i = m.entities.length - 1; i >= 0; i--) {
      const e = m.entities[i]; if (!e) continue;
      if (e._r178b !== undefined) { if (collected(e._r178b)) { m.entities.splice(i, 1); continue; } e.label = lookOf(e._r178b, ageOf(e._r178b)); PIECE.set(e, { t: 'sbook', x: e.x, y: e.y }); }
    }
    for (let k = 0; k < 4; k++) {
      let z = 0.004, cnt = 0;
      BK.forEach((b, n) => { if (b.at[0] === 'shelf' && b.at[1] === k && !collected(n)) { DRAW.sbook(M, { n, st: stageOf(ageOf(n)), x: STACK_AT[k][0] + (hash(n, 3, 178) - 0.5) * 0.05, y: STACK_AT[k][1] + (hash(n, 4, 178) - 0.5) * 0.05, z, yaw: (hash(n, 5, 178) - 0.5) * 0.5 }); z += 0.036; cnt++; } });
      const pe = m.entities.find((q) => q && q._r178pile === k);
      if (pe) { if (!cnt) m.entities.splice(m.entities.indexOf(pe), 1); else PIECE.set(pe, { t: 'sbook', x: pe.x, y: pe.y }); }
    }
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
  return { TX, TEXTS, BK, BKI, SCR, TOB, LAND, H, stageOf, lossOf, ageOf, degrade, pageHtml, daysSince, breachDay, frozenMap, collected, takeBook, showBook, RATE, classOf, WRECKS, DESK_X, DESK_Y, SABLE, WINDOWS_X, on, applyScr, buildTobit, seated, insideNow, landingTick, tobitTick, LT, T178 };
})();
if (typeof window !== 'undefined') window.ROOMS178 = ROOMS178;
