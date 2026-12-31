// ============================================================
//  kiln235 - Phase 235: the second kiln floor of the Malting.
//
//  Book One ch. 19: "There had been two kilns under that roof in the brewer's day, side by side. The Office had put its archive beneath the
//  one. The other it had left as it found it: a floor of tiles thirty feet square, every tile pierced like a colander, so that the heat could
//  come up through the grain, and ten feet down below the tiles an iron grate that nobody had lit for three years." ... "The stone bed stood in
//  the middle of the tiles. The hoist beam ran over it, twelve feet up, north to the freight door ... The inner door was south, and shut. In the
//  east wall there was a hatch for the sacks, with its shutter down ... there was a ring to brace his foot on." "The smoke was coming up through
//  the floor." "It stood up straight now out of every hole in the floor." Vane comes up "out of the stokehole stair in the corner". The Hollows
//  "went along the west wall, and each of them took a malt-shovel down off a nail". Mags went up "the wall-ladder". The beam "was oak, ten by
//  ten, and had been carrying two-hundredweight sacks since before the Synod existed". "At the back of the kiln floor, past the racks: a plain
//  one, with a brass plate." Everything the page does not give is [PROPOSED] (army/text235-a.md lists it).
//
//  WHAT IS HERE
//  1. The map 'p235_kiln' (added after the game's own; nothing renumbered), its doors, its places (KILN235.AT), what can be looked at.
//  2. What the raid turns: fire(v), smoke(v), draught(v), steam(v), raker(v), lantern(b), open(name, b), shovels(n), cart(o), boltsOut(n), queue(s).
//     All of it goes where it is told by itself, on the game's clock; nothing is saved; nothing is random.
//  3. The picture, in the 3D view (js/load235.js's kit and stuffs, js/light21.js's lamps, shadow and smoke):
//     - THE FLOOR is one plane, and every hole in it is a hole: the shader follows your eye down through the thickness of the tile to the grate, the
//       coals or the dark, 1.1 cells below; far off it gives the average, so it never sparkles. Lit from below when there is a fire.
//     - THE SMOKE: a thread out of every hole near you, a thread to a tile farther off (drawn from numbers, no particles kept), leaning to the
//       chimney or standing straight; and the room's own smoke in LIGHT21's shade, which hides the far wall and never the lamp at the way out.
//     - THE ROOM: brick, sooted as it goes up; a pyramid of boards and rafters to the louvre; ties, the hoist beam, an oiling-plank; the bed and
//       its eight bolts; the racks; forty shovels on forty nails; the brewers' tallies in chalk; the yard seen through the freight door.
//  The classic renderer has the same map with a painted floor and the game's own pictures for the large things.
// ============================================================
(function () {
  "use strict";
  const K = window.KILN235 = window.KILN235 || {}, ZK = 0.61875, TAU = Math.PI * 2, W = 15, H = 20, MAP = 'p235_kiln';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hash = (a, b, c) => { let h = Math.imul((a | 0) + 0x9e37, 374761393) ^ Math.imul((b | 0) + 0x7f4a, 668265263) ^ Math.imul((c | 0) + 0x1b87, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const warned = {}, warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('kiln235: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const calm = () => { try { return !!(GFX.reduceMotion || GFX.reducedMotion); } catch (e) { return false; } };
  const TEXTS = [], T = (s) => { TEXTS.push(s); return s; };

  // ================================================================ 1. places
  const BED = { x0: 6.72, y0: 9.95, x1: 8.28, y1: 11.05, z: 0.3 }, BEAM = { x: 7.5, y0: 11.8, y1: 3.0, z: 2.1, h: 0.26, w: 0.2 };
  const AT = {
    bed: [7.5, 10.5], bedW: [6.3, 10.5], bedE: [8.7, 10.5], bedS: [7.5, 11.5], onBed: [7.95, 10.25],
    bolts: [[6.87, 10.9], [6.87, 10.5], [6.87, 10.1], [7.5, 10.06], [8.13, 10.1], [8.13, 10.5], [8.13, 10.9], [7.5, 10.94]],
    freight: [8.35, 3.7], door: [7.5, 3.5], cart: [7.5, 2.2], cartUnder: [7.5, 7.1], inner: [7.5, 16.4], hinge: [8.05, 16.75], passage: [7.5, 18.5], archive: [2.5, 16.4],
    hatch: [13.6, 10.5], ring: [12.6, 10.5], behind: [13.15, 10.5], stoke: [1.5, 6.9], wall: [1.45, 11.5], ladder: [9.4, 4.3], laid: [3.2, 15.9], rope: [[11.2, 10.5], [10.4, 10.5], [9.6, 10.5]],
  };
  const STAIR = { x0: 1, x1: 2, y0: 4, y1: 6.5 }, NAILS = 40;
  const nail = (i) => { const y = 7.4 + i * (8.2 / (NAILS - 1)); return [1.03, y, 0.98 + (i % 2) * 0.03]; };
  function rows() {
    const out = []; for (let i = 0; i < 12; i++) { const y = 5.0 + i * 0.98; let x0 = y < 7 ? 2.9 : 2.1, x1 = Math.abs(y - 10.5) < 1.6 ? 11.9 : 13.2; if (y < 5.3) x1 = 5.6; out.push({ y, x0, x1, gap: y > BED.y0 - 0.35 && y < BED.y1 + 0.35 ? [BED.x0 - 0.35, BED.x1 + 0.35] : null }); } return out;
  }

  // ================================================================ what is looked at (every line [PROPOSED] but the plate)
  const TX = {
    name: T('The Malting: the second kiln floor'),
    bed: T('A bed of dressed stone, three feet by two, let into the tiles. Eight coach-bolts go down through it. The requisition said the press must be bedded on stone, and it is, and whoever wrote the requisition never had to move one.'),
    bedOut: T('The stone bed, and eight empty holes in it. The brewer\'s men built round it, once, and swept round it, and so does everybody since.'),
    floor: T('Tiles, and every tile pierced like a colander. Put your hand flat and there is a draught against the palm. Ten feet down there is a grate.'),
    shovels: T('Malt-shovels, on nails, down the whole of the west wall. Beech, all of a piece, so that no iron ever touched the grain. The handles are worn to somebody\'s hands.'),
    marks: T('The brewers\' marks, in chalk that three hundred years of smoke has fixed like varnish. Sacks in, by fives. A barley ear, a cross in a ring, and under the last of them, small: TURNED AT SIX, TURNED AT TEN, NOBODY SAT DOWN.'),
    hatch: T('A hatch for the sacks, waist-high to a cart outside, with its shutter down on two chains.'),
    ring: T('An iron ring in the floor, polished on one side. It is where a man braces his foot when he has the fall of the tackle.'),
    stoke: T('The stokehole stair, down in the corner, very steep. Cold iron, coal-dust and old brick.'),
    stokeHot: T('The stokehole stair. The heat stands in it like water in a well.'),
    racks: T('Office racks, new deal, screwed to a wall that was here first. Ampoules in straw, a gross to the crate. Each has a paper collar with a number on it, and a space.'),
    ladder: T('The wall-ladder, up to the oiling-plank beside the hoist beam. Somebody has to grease the shoe, and it was always the boy.'),
    plate: T('A plain door, with a brass plate.<br><br><b>ARCHIVE — OFFICE OF THE CATALOGUE — RECORDS RETAINED BY STATUTE</b>'),
    beam: T('The hoist beam: oak, ten by ten. Burnt into it at the freight end: 2 CWT.'),
    stool: T('A stool, screwed to the tiles, with a clean strap. There is a mark on the floor each side of it, where heels go.'),
    lantern: T('A storm-lantern on a hook.'),
    toYard: T('Out by the freight door, to the queue-yard'), toPress: T('Through to the pressing room'), inner: T('The inner door'), toArchive: T('ARCHIVE — OFFICE OF THE CATALOGUE — RECORDS RETAINED BY STATUTE'), shut: T('It is locked. The plate says who has the key, and he is an Office.'), hatchShut: T('The shutter is down.'),
  };
  K.TX = TX; K.TEXTS = TEXTS;

  function build() {
    const m = new GameMap(MAP, TX.name, W, H, { floor: 't_p235tile', floorTextures: ['t_p235tile', 't_cobble', 't_flag'], ceil: 't_wood', fogDist: 26, ambient: 0.34, fogColor: [0, 0, 0], music: 'dungeon', danger: 0, spawn: { x: 7.5, y: 1.6, dir: Math.PI / 2 } });
    m.border('t_brick'); m.rect(0, 1, 5, 3, 't_brick'); m.rect(9, 1, 14, 3, 't_brick');                                    // the freight doorway: three cells of the north wall, and the apron outside it
    for (let x = 0; x < W; x++) for (const y of [17, 18]) m.set(x, y, WALL('t_brick')); for (let x = 6; x <= 8; x++) m.set(x, 18, null);   // the passage behind the inner door
    for (const x of [6, 7, 8]) { m.set(x, 0, DOOR({ portal: { map: 'p61_yard', x: 26.3, y: 14.5, dir: Math.PI }, label: TX.toYard })); for (const y of [1, 2, 3]) m.setFloor(x, y, 1); m.setFloor(x, 18, 2); }
    m.set(7, 19, DOOR({ portal: { map: 'malting', x: 28.2, y: 15.5, dir: Math.PI }, label: TX.toPress })); m.set(7, 17, DOOR({ label: TX.inner }));
    m.set(2, 17, DOOR({ portal: { map: 'malting', x: 13.5, y: 20.2, dir: -Math.PI / 2 }, label: TX.toArchive, locked: 'p235_archive', lockMsg: TX.shut }));
    m.set(14, 10, Object.assign(WALL('t_brick'), { p235: 'hatch' }));
    m.setCeil(0, 0, W - 1, H - 1, 1.06); m.setCeil(1, 4, 13, 16, 7.2); m.setCeil(6, 1, 8, 2, 1.95); m.setCeil(6, 3, 8, 3, 1.75); m.setCeil(6, 18, 8, 18, 1.4); m.ceilEdgeTex = 't_brick';
    const look = (sprite, x, y, label, o) => m.deco(sprite, x, y, Object.assign({ radius: 0.2, scale: 0.6, solid: false, label, p235: 1 }, o || {}));
    // solid things
    look('table', 7.5, 10.5, TX.bed, { solid: true, radius: 0.46, scale: 0.6, p235: 'bed' }); for (const x of [7.0, 8.0]) look(null, x, 10.5, TX.bed, { solid: true, radius: 0.46, p235: 'bed' });
    for (const y of [4.5, 5.2, 5.9]) look(null, 1.5, y, TX.stoke, { solid: true, radius: 0.52, p235: 'stoke' });
    look('press', 7.5, 10.5, TX.bed, { scale: 0.75, yOff: -0.3, p235: 'press' });
    for (const x of [4.3, 5.3, 9.8, 10.9, 12.0, 13.0]) look('shelf', x, 16.72, TX.racks, { solid: true, radius: 0.3, scale: 0.8 });
    look('chair', 5.9, 12.6, TX.stool, { solid: true, radius: 0.17, scale: 0.5, p235: 'stool' });
    for (const y of [8.2, 9.8, 11.4, 13.0, 14.6]) look(null, 1.12, y, TX.shovels, { radius: 0.5 }); look(null, 13.85, 13.2, TX.marks, { radius: 0.7 }); look(null, 13.85, 6.9, TX.marks, { radius: 0.6 });
    look(null, 13.8, 10.5, TX.hatch, { radius: 0.5, p235: 'hatch' }); look(null, 12.95, 10.86, TX.ring, { radius: 0.15 }); look('ladder', 9.4, 4.06, TX.ladder, { radius: 0.2 }); look(null, 2.95, 16.9, TX.plate, { radius: 0.3 });
    look('lamp', 8.7, 12.2, TX.lantern, { scale: 0.45, yOff: -1.6, glow: 0.4, p235: 'lantern' });
    for (const [x, y] of [[4.6, 8.2], [10.6, 13.4], [5.2, 14.4]]) look(null, x, y, TX.floor, { radius: 0.3 });
    m.baseCount = m.entities.length; return m;
  }
  // the painted floor of the classic view: four pierced tiles
  function tileTexture() {
    if (typeof Engine === 'undefined' || !Engine.addTexture || (Engine.textures && Engine.textures.t_p235tile)) return; const d = new Uint32Array(4096);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const tx = x >> 5, ty = y >> 5, u = x & 31, v = y & 31, j = u === 0 || v === 0, hx = (x & 7) - 3.5, hy = (y & 7) - 3.5, hole = hx * hx + hy * hy < 4.6, n = 0.86 + 0.2 * hash(x, y, 5) + 0.12 * hash(tx, ty, 9); let r = 128 * n, g = 88 * n, b = 64 * n; if (j) { r = 96; g = 82; b = 54; } if (hole) { r = 14; g = 10; b = 9; } d[y * 64 + x] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
    Engine.addTexture('t_p235tile', d);
  }

  // ================================================================ 2. what the raid turns
  // each goes from where it is to where it is told, at so much a second
  const S = { fire: 0, smoke: 0, draught: 1, steam: 0, raker: 0, hatch: 0, lantern: 1, bolts: 0, t: 0 }, TO = Object.assign({}, S), RATE = { fire: 0.5, smoke: 0.5, draught: 0.6, steam: 0.8, raker: 1.4, hatch: 1.6, lantern: 3 };
  const D = { shovels: NAILS, cart: null, bolts: new Array(8).fill(false), queue: 'sit', gate: false, open: { hatch: false, inner: false, archive: false } };
  const dial = (k) => function (v, now) { if (v === undefined) return S[k]; TO[k] = clamp(+v || 0, 0, 1); if (now) S[k] = TO[k]; return S[k]; };
  function theMap() { try { return G.maps && G.maps[MAP]; } catch (e) { return null; } }
  function open(name, v) {
    if (!(name in D.open)) return false; D.open[name] = !!v; const m = theMap();
    if (name === 'hatch') TO.hatch = v ? 1 : 0;
    if (m) syncDoors(m); return true;
  }
  const archiveOpen = () => { try { return D.open.archive || (+G.flags.r235 || 0) >= 1; } catch (e) { return D.open.archive; } };
  function syncDoors(m) {
    const h = 10 * W + 14, want = D.open.hatch, is = !m.cells[h]; if (want !== is) { m.cells[h] = want ? null : Object.assign(WALL('t_brick'), { p235: 'hatch' }); if (m.ceilH) m.ceilH[h] = want ? 1.2 : 1.06; }
    const d = m.doors[17 * W + 7]; if (d && D.open.inner !== D.wasInner) { d.target = D.open.inner ? 1 : 0; D.wasInner = D.open.inner; }
    const a = m.cells[17 * W + 2]; if (a) { const o = archiveOpen(); if (o && a.locked) delete a.locked; else if (!o && !a.locked) a.locked = 'p235_archive'; }
  }
  function tick(dt) {
    if (typeof G === 'undefined' || !G || G.mapId !== MAP) return; S.t += dt;
    for (const k in RATE) if (S[k] !== TO[k]) { const d = TO[k] - S[k], s = RATE[k] * dt; S[k] = Math.abs(d) <= s ? TO[k] : S[k] + Math.sign(d) * s; }
    syncDoors(G.map);
  }
  function reset() { Object.assign(S, { fire: 0, smoke: 0, draught: 1, steam: 0, raker: 0, hatch: 0, lantern: 1 }); Object.assign(TO, S); D.shovels = NAILS; D.cart = null; D.bolts.fill(false); D.queue = 'sit'; for (const k in D.open) D.open[k] = false; D.wasInner = undefined; }
  Object.assign(K, { MAP, W, H, AT, BED, BEAM, STAIR, FOOT: 0.175, NAILS, nail, rows, build, S, D, tick, reset, open, isOpen: (n) => (n === 'archive' ? archiveOpen() : !!D.open[n]),
    IN: { apron: { x: 7.5, y: 1.6, dir: Math.PI / 2 }, inner: { x: 7.5, y: 18.4, dir: -Math.PI / 2 }, archive: { x: 2.5, y: 16.4, dir: -Math.PI / 2 } },
    fire: dial('fire'), smoke: dial('smoke'), draught: dial('draught'), steam: dial('steam'), raker: dial('raker'), lantern: (v) => { if (v !== undefined) TO.lantern = v ? 1 : 0; return S.lantern; },
    shovels: (n) => { if (n !== undefined) D.shovels = clamp(n | 0, 0, NAILS); return D.shovels; }, cart: (o) => { if (o !== undefined) D.cart = o ? Object.assign({}, o) : null; return D.cart; },
    boltsOut: (n) => { if (n !== undefined) for (let i = 0; i < 8; i++) D.bolts[i] = Array.isArray(n) ? !!n[i] : i < n; return D.bolts.slice(); }, queue: (q) => { if (q !== undefined) D.queue = q; return D.queue; }, gate: (v) => { if (v !== undefined) D.gate = !!v; return D.gate; },
    // one word for all of it, for a partner who comes late: and it is all plain numbers
    snap: () => ({ to: Object.assign({}, TO, { t: undefined }), s: Object.assign({}, S), shovels: D.shovels, cart: D.cart, bolts: D.bolts.slice(), open: Object.assign({}, D.open), queue: D.queue }),
    wake: (a) => { if (!a) return; for (const k in RATE) { if (a.to && a.to[k] != null) TO[k] = a.to[k]; if (a.s && a.s[k] != null) S[k] = a.s[k]; } D.shovels = a.shovels; D.cart = a.cart; K.boltsOut(a.bolts); Object.assign(D.open, a.open); D.queue = a.queue; const m = theMap(); if (m) syncDoors(m); },
  });
  Object.defineProperty(K, 'shovelsUp', { get: () => D.shovels });

  // ---------------------------------------------------------------- into the game
  if (typeof buildAllMaps === 'function') { const _b = buildAllMaps; buildAllMaps = function () { const maps = _b.apply(this, arguments); try { tileTexture(); if (!maps[MAP]) maps[MAP] = build(); } catch (e) { warnOnce('build', e); } return maps; }; }
  if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function (id) { const r = _l.apply(this, arguments); try { if (G.mapId === MAP) { reset(); syncDoors(G.map); if (typeof LOAD235 !== 'undefined' && LOAD235.press && !G.flags.press_taken) LOAD235.press(); } } catch (e) { warnOnce('load', e); } return r; }; }
  if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { if (G.state === 'play' || G.state === 'event' || G.state === 'dialogue') tick(Math.min(0.1, +dt || 0)); } catch (e) { warnOnce('tick', e); } return r; }; }
  if (typeof R3D === 'undefined' || !R3D.addPass || typeof LIGHT21 === 'undefined' || !LIGHT21.available) return;

  // ================================================================ 3. the picture
  // ---------------------------------------------------------------- the lamps
  const FIRE = [1.0, 0.43, 0.13], LAMP = [1.0, 0.79, 0.52];
  const wob = (t, a) => Math.sin(t * 7.3 + a) * 0.5 + Math.sin(t * 11.9 + a * 2.1) * 0.3 + Math.sin(t * 3.1 + a * 0.7) * 0.6;
  const LQ = { lamps: [{}, {}, {}, {}, {}, {}], holes: { n: 12, r: 0.0215 }, smoke: { rgb: [0, 0, 0] }, reach: 8.2, top: 5.4 };
  function lamps(F) {
    const t = S.t, q = calm() ? 0.15 : 1, f = S.fire, fl = 1 + wob(t, 0) * 0.075 * q, day = clamp(((F.env && F.env.skyDay) == null ? 1 : F.env.skyDay) * 1.6, 0.12, 1), sway = Math.sin(t * 1.3) * 0.035 * q;
    LQ.lamps[0] = { x: 5.3 + wob(t, 1) * 0.07 * q, y: 8.7 + wob(t, 4) * 0.07 * q, z: -0.72 + wob(t, 9) * 0.02 * q, rgb: FIRE, k: f * f * 2.3 * fl, floor: true, cast: f >= 0.3 };
    LQ.lamps[1] = { x: 8.7 + sway, y: 12.2 + Math.cos(t * 0.9) * 0.02 * q, z: 1.86, rgb: LAMP, k: S.lantern * (2.3 - 1.35 * f) * (1 + wob(t, 2) * 0.02 * q), cast: f < 0.3, dir: -1 };
    LQ.lamps[2] = { x: 7.5, y: 3.0, z: 1.3, rgb: [0.62, 0.72, 0.84], k: 4.4 * day, wide: 1 };
    LQ.lamps[3] = { x: 1.5, y: 5.0, z: -0.15, rgb: FIRE, k: f * 0.85 * (1 + wob(t, 6) * 0.1 * q) };
    LQ.lamps[4] = { x: 3.35, y: 16.55, z: 1.5, rgb: LAMP, k: S.lantern * (1.0 - 0.5 * f) }; LQ.lamps[5] = { x: 13.72, y: 8.7, z: 1.5, rgb: LAMP, k: S.lantern * (0.95 - 0.45 * f) };   // two Office lamps on their brackets
    const m = LQ.smoke; m.k = 0.035 + S.smoke * 0.92 + S.steam * 0.25; m.t = calm() ? t * 0.25 : t; m.lean = S.draught; m.top = 4.6; m.fire = f * 0.85 * fl; const g = 0.035 + 0.05 * S.smoke + 0.07 * S.steam; m.rgb[0] = g * 1.05; m.rgb[1] = g; m.rgb[2] = g * 0.98;
    return LQ;
  }
  LIGHT21.lamps(MAP, lamps); K.lampsNow = () => LQ;

  // ---------------------------------------------------------------- marks, plates and papers: one sheet, painted once
  const AW = 1024, AH = 1024, SPOT = { tally: [0, 0, 512, 300], ears: [512, 0, 512, 300], plate: [0, 300, 400, 110], cwt: [400, 300, 200, 80], notice: [600, 300, 160, 220], words: [0, 410, 560, 150], tags: [760, 300, 260, 220], ring: [0, 560, 200, 200], names: [200, 560, 400, 200], scorch: [600, 520, 400, 240] };
  let sheet = null;
  function paintSheet() {
    const c = document.createElement('canvas'); c.width = AW; c.height = AH; const x = c.getContext('2d', { willReadFrequently: true }), chalk = (a) => 'rgba(222,216,198,' + a + ')';
    const rough = (x0, y0, x1, y1, w, a, s) => { const n = Math.max(2, Math.hypot(x1 - x0, y1 - y0) / 3 | 0); for (let i = 0; i < n; i++) { const t = i / n, j = hash(i, s, 3); if (j < 0.13) continue; x.fillStyle = chalk(a * (0.45 + 0.55 * j)); x.fillRect(x0 + (x1 - x0) * t + (hash(i, s, 1) - 0.5) * 2, y0 + (y1 - y0) * t + (hash(i, s, 2) - 0.5) * 2, w * (0.7 + 0.6 * j), w * (0.7 + 0.5 * hash(i, s, 4))); } };
    // sacks in, by fives
    for (let r = 0; r < 5; r++) for (let g = 0; g < 9 - (r === 4 ? 4 : 0); g++) { const gx = 14 + g * 54, gy = 14 + r * 56; for (let i = 0; i < 4; i++) rough(gx + i * 9, gy + hash(i, g, r) * 4, gx + i * 9 + 1, gy + 38, 3, 0.75 - r * 0.05, r * 100 + g * 10 + i); if (r < 4 || g < 4) rough(gx - 4, gy + 30, gx + 34, gy + 8, 3, 0.7, r * 100 + g * 10 + 7); }
    // a barley ear; a cross in a ring; a kiln with its two chimneys; initials
    x.save(); x.translate(512, 0); rough(80, 280, 86, 70, 4, 0.8, 1); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = 70 + i * 14; rough(84, y + 16, 84 + s * 20, y, 5, 0.8, 20 + i * 2 + s); rough(84 + s * 20, y, 84 + s * 34, y - 34, 1.6, 0.6, 60 + i * 2 + s); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = (i + 1) / 40 * TAU; rough(230 + Math.cos(a) * 60, 110 + Math.sin(a) * 60, 230 + Math.cos(b) * 60, 110 + Math.sin(b) * 60, 4, 0.8, 100 + i); } rough(170, 110, 290, 110, 4, 0.8, 150); rough(230, 50, 230, 170, 4, 0.8, 151);
    for (const [a, b, e, f] of [[340, 200, 480, 200], [340, 200, 340, 120], [480, 200, 480, 120], [340, 120, 375, 60], [375, 60, 410, 120], [410, 120, 445, 60], [445, 60, 480, 120], [368, 72, 368, 40], [382, 72, 382, 40], [438, 72, 438, 40], [452, 72, 452, 40]]) rough(a, b, e, f, 4, 0.75, a + b); x.restore();
    const word = (t, px, py, size, a, font) => { x.save(); x.font = (font || 'bold ') + size + 'px Georgia, "Times New Roman", serif'; x.fillStyle = chalk(a); x.fillText(t, px, py); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < t.length * size * 0.5; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.3 + 0.6 * hash(i, size, 8)) + ')'; x.fillRect(px + hash(i, size, 1) * t.length * size * 0.62, py - size + hash(i, size, 2) * size * 1.25, 2, 2); } x.restore(); };
    word('TURNED AT SIX', 10, 446, 34, 0.8); word('TURNED AT TEN', 10, 488, 34, 0.78); word('NOBODY SAT DOWN', 10, 536, 26, 0.6, 'italic '); word('J. W.', 560 - 200, 446, 40, 0.7); word('No 2 KILN', 340, 500, 34, 0.7);
    // the brass plate
    { const [px, py, pw, ph] = SPOT.plate, g = x.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#d9b45a'); g.addColorStop(0.5, '#a97c2e'); g.addColorStop(1, '#c49a45'); x.fillStyle = g; x.fillRect(px + 4, py + 4, pw - 8, ph - 8); x.strokeStyle = '#5d4316'; x.lineWidth = 3; x.strokeRect(px + 12, py + 12, pw - 24, ph - 24); x.fillStyle = '#33240a'; x.textAlign = 'center'; x.font = 'bold 36px Georgia, serif'; x.fillText('ARCHIVE', px + pw / 2, py + 48); x.font = 'bold 16px Georgia, serif'; x.fillText('OFFICE OF THE CATALOGUE', px + pw / 2, py + 70); x.fillText('RECORDS RETAINED BY STATUTE', px + pw / 2, py + 90); x.textAlign = 'left'; for (const [a, b] of [[20, 20], [pw - 20, 20], [20, ph - 20], [pw - 20, ph - 20]]) { x.fillStyle = '#6d5120'; x.beginPath(); x.arc(px + a, py + b, 4, 0, TAU); x.fill(); } }
    { const [px, py] = SPOT.cwt; x.fillStyle = 'rgba(20,10,5,0.9)'; x.font = 'bold 58px Georgia, serif'; x.fillText('2 CWT', px + 8, py + 58); }
    { const [px, py, pw, ph] = SPOT.notice; x.fillStyle = '#cfc6ac'; x.fillRect(px + 4, py + 4, pw - 8, ph - 8); x.fillStyle = '#2a2622'; x.font = 'bold 17px Georgia, serif'; x.textAlign = 'center'; x.fillText('OFFICE OF THE', px + pw / 2, py + 32); x.fillText('CATALOGUE', px + pw / 2, py + 52); x.fillRect(px + 24, py + 62, pw - 48, 2); for (let i = 0; i < 11; i++) x.fillRect(px + 18, py + 76 + i * 11, (pw - 36) * (0.72 + 0.28 * hash(i, 4, 4)), 2.4); x.fillRect(px + pw - 62, py + ph - 24, 40, 3); x.textAlign = 'left'; }
    { const [px, py] = SPOT.tags; for (let i = 0; i < 12; i++) { const a = px + 8 + (i % 4) * 62, b = py + 8 + (i / 4 | 0) * 70; x.fillStyle = i % 3 ? '#cbbf9f' : '#d9d0b6'; x.fillRect(a, b, 50, 30); x.fillStyle = '#3a4a78'; x.font = 'bold 15px Georgia, serif'; x.fillText('WG-' + (40 + i * 7 % 9), a + 4, b + 20); } }
    { const [px, py, pw, ph] = SPOT.scorch, g = x.createRadialGradient(px + pw / 2, py + ph / 2, 10, px + pw / 2, py + ph / 2, 110); g.addColorStop(0, 'rgba(8,6,5,0.9)'); g.addColorStop(0.6, 'rgba(10,8,7,0.5)'); g.addColorStop(1, 'rgba(10,8,7,0)'); x.fillStyle = g; x.fillRect(px, py, pw, ph); }
    word('H.  T.  R.', 210, 640, 44, 0.6); word('and the boy', 220, 690, 30, 0.5, 'italic ');
    return c;
  }

  // ---------------------------------------------------------------- the yard, seen through the doorway: three painted depths behind one opening
  // "slantwise over the yard, to the end of the tarred shelter and the last two benches. There were people on them in Reach clothes with
  // bundles between their boots." Painted from the yard's own things and people.
  const YW = 1024, YH = 256; let yardQ = '';
  function paintYard(q) {
    const c = document.createElement('canvas'); c.width = YW; c.height = YH * 3; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false;
    const put = (name, px, foot, h, dark) => { const sp = typeof name === 'string' ? Engine.sprites[name] : name; if (!sp || !sp.data) return; const s = document.createElement('canvas'); s.width = sp.w; s.height = sp.h; const sx = s.getContext('2d'), im = sx.createImageData(sp.w, sp.h); new Uint32Array(im.data.buffer).set(sp.data.subarray ? sp.data.subarray(0, sp.w * sp.h) : sp.data); sx.putImageData(im, 0, 0); if (dark) { sx.globalCompositeOperation = 'source-atop'; sx.fillStyle = 'rgba(40,44,46,' + dark + ')'; sx.fillRect(0, 0, sp.w, sp.h); } const w = h * sp.w / sp.h; x.drawImage(s, px - w / 2, foot - h, w, h); };
    // depth 3 (row 0): the orchard's trees, and the wall Vane will watch her go over
    x.save(); for (let i = 0; i < 13; i++) { const px = 30 + i * 80 + hash(i, 1, 1) * 40, h = 120 + hash(i, 2, 1) * 60; put('oak', px, 232, h * 1.15, 0.62); } x.fillStyle = 'rgba(84,80,72,1)'; x.fillRect(0, 214, YW, 26); for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? 'rgba(70,66,60,1)' : 'rgba(98,93,84,1)'; x.fillRect(i * 12 + hash(i, 3, 3) * 4, 214 + (i % 3) * 8, 11, 7); } x.restore();
    // depth 2 (row 1): the end of the tarred shelter, two benches
    x.save(); x.translate(0, YH); const px0 = 545, px1 = 1015, top = 122; x.fillStyle = '#241f19'; for (const p of [px0, px0 + 154, px0 + 308, px1 - 8]) x.fillRect(p, top, 7, 124); x.fillStyle = '#1b1a18'; x.beginPath(); x.moveTo(px0 - 20, top + 14); for (let i = 0; i <= 24; i++) { const u = i / 24; x.lineTo(px0 - 20 + u * (px1 - px0 + 50), top + 8 + Math.abs(Math.sin(u * Math.PI * 3)) * 7); } x.lineTo(px1 + 30, top - 14); x.lineTo(px0 - 2, top - 16); x.closePath(); x.fill(); x.strokeStyle = '#3a372f'; x.lineWidth = 1.5; for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(px0 - 2 + i * 52, top - 15); x.lineTo(px0 - 14 + i * 54, top + 8); x.stroke(); }
    const folk = ['p60_man_a', 'p60_wom_c', 'p60_man_b', 'townswoman', 'p60_wom_b', 'p60_man_c', 'townsman', 'p60_wom_a']; const seat = (n) => { try { return LIVED160.seatedSprite(n) || n; } catch (e) { return n; } };
    for (let b = 0; b < 2; b++) { const y = 236 + b * 9; for (let i = 0; i < 7; i++) { const id = b * 7 + i, up = q === 'up' && (id === 2 || id === 8 || id === 11), n = folk[(i * 3 + b * 5) % 8]; if (q !== 'none') put(up ? n : seat(n), 584 + i * 60 + b * 26, y, up ? 73 : 58, 0.3 - b * 0.1); } x.fillStyle = b ? '#4a3a28' : '#3c3023'; x.fillRect(560 + b * 26, y - 20, 424, 5); for (let i = 0; i < 4; i++) x.fillRect(572 + b * 26 + i * 130, y - 16, 5, 17); if (q !== 'none') for (let i = 0; i < 7; i++) { x.fillStyle = ['#6b5a40', '#54503f', '#7a6547'][i % 3]; x.beginPath(); x.ellipse(584 + i * 60 + b * 26, y - 2, 9, 6, 0, 0, TAU); x.fill(); } }
    x.restore();
    // depth 1 (row 2): the crates and the butt near the door, a lantern-post
    x.save(); x.translate(0, YH * 2); put('crates', 170, 246, 74, 0.3); put('crates', 232, 248, 56, 0.35); x.fillStyle = '#2b2620'; x.fillRect(330, 40, 9, 204); x.fillRect(322, 40, 46, 6); x.fillStyle = '#3b3a38'; x.fillRect(356, 46, 16, 24); x.restore();
    return c;
  }

  // ---------------------------------------------------------------- the room's mesh
  const C0 = () => LOAD235.C, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const OAK = [0.38, 0.28, 0.185], DEAL = [0.62, 0.5, 0.33], BRICK = [0.5, 0.31, 0.235], STONE = [0.5, 0.47, 0.42], SOOTB = [0.2, 0.155, 0.115];
  const PLATE = 2.42, TOP = 5.35, LV = 0.85;   // the wall-plate, the louvre's sill, and half its width
  const roofZ = (x, y) => { const d = Math.min(x - 1, 14 - x, y - 4, 17 - y); return PLATE + (TOP - PLATE) * clamp(d / (6.5 - LV), 0, 1); }; K.roofZ = roofZ;
  // a squared timber from p to q, w across and h deep
  function timber(M, p, q, w, h, col, mat) {
    const a = [p[0], p[1], p[2] * ZK], b = [q[0], q[1], q[2] * ZK], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), f = d.map((v) => v / L); let s = [f[1], -f[0], 0]; const sl = Math.hypot(s[0], s[1]); s = sl > 1e-3 ? [s[0] / sl, s[1] / sl, 0] : [1, 0, 0];
    const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], P = (e, i, j) => [e[0] + s[0] * i * w / 2 + u[0] * j * h / 2, e[1] + s[1] * i * w / 2 + u[1] * j * h / 2, e[2] + s[2] * i * w / 2 + u[2] * j * h / 2], k = hash(p[0] * 50, p[1] * 50, q[0] * 9) * 5;
    for (const [i0, j0, i1, j1, n, ww] of [[-1, 1, 1, 1, u, w], [1, -1, -1, -1, u.map((v) => -v), w], [1, 1, 1, -1, s, h], [-1, -1, -1, 1, s.map((v) => -v), h]]) M.q(P(a, i0, j0), P(b, i0, j0), P(b, i1, j1), P(a, i1, j1), n, col, mat == null ? 0 : mat, [[k, 0], [k + L, 0], [k + L, ww], [k, ww]]);
    M.q(P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1), f.map((v) => -v), col, 0); M.q(P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), P(b, -1, 1), f, col, 0);
  }
  // a wall in brick, with openings [a0, a1, z0, z1] along it; side: 'n' y=4, 's' y=17, 'w' x=1, 'e' x=14; e in from the engine's own wall
  function wall(M, side, holes) {
    const e = 0.008, A0 = side === 'n' || side === 's' ? 1 : 4, A1 = side === 'n' || side === 's' ? 14 : 17, pt = (a, z) => (side === 'n' ? [a, 4 + e, z] : side === 's' ? [a, 17 - e, z] : side === 'w' ? [1 + e, a, z] : [14 - e, a, z]), n = side === 'n' ? [0, 1, 0] : side === 's' ? [0, -1, 0] : side === 'w' ? [1, 0, 0] : [-1, 0, 0];
    const cuts = [A0, A1]; for (const h of holes) cuts.push(h[0], h[1]); for (let a = A0; a <= A1; a += 1.625) cuts.push(a); cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) { const a = cuts[i - 1], b = cuts[i]; if (b - a < 1e-4) continue; let zs = [[0, PLATE + 0.1]]; for (const h of holes) if (a >= h[0] - 1e-4 && b <= h[1] + 1e-4) zs = zs.flatMap(([p, q]) => [[p, Math.min(q, h[2])], [Math.max(p, h[3]), q]]).filter(([p, q]) => q - p > 1e-3); for (const [p, q] of zs) M.q(...[pt(a, p), pt(b, p), pt(b, q), pt(a, q)].map((v) => [v[0], v[1], v[2] * ZK]), n, BRICK, 7, [[a, p * ZK], [b, p * ZK], [b, q * ZK], [a, q * ZK]]); }
  }
  function roomMesh() {
    const M = new LOAD235.Kit(), c = C0();
    // walls; the footing course; the wall-plate
    wall(M, 'n', [[6, 9, 0, 1.75]]); wall(M, 's', [[7, 8, 0, 1.06], [2, 3, 0, 1.06]]); wall(M, 'w', []); wall(M, 'e', [[10, 11, 0, 1.2]]);
    for (const [x0, y0, x1, y1] of [[1, 4, 6, 4.05], [9, 4, 14, 4.05], [1, 16.95, 2, 17], [3, 16.95, 7, 17], [8, 16.95, 14, 17], [1, 6.5, 1.05, 17], [13.95, 4, 14, 10], [13.95, 11, 14, 17]]) M.box(x0, y0, 0, x1, y1, 0.09, mul(STONE, 0.8), 6);
    timber(M, [1, 4.07, PLATE], [14, 4.07, PLATE], 0.14, 0.09, OAK); timber(M, [1, 16.93, PLATE], [14, 16.93, PLATE], 0.14, 0.09, OAK); timber(M, [1.07, 4, PLATE], [1.07, 17, PLATE], 0.14, 0.09, OAK); timber(M, [13.93, 4, PLATE], [13.93, 17, PLATE], 0.14, 0.09, OAK);
    // the roof: four slopes of sooted boards to the louvre
    { const cx = 7.5, cy = 10.5, o = [[1, 4], [14, 4], [14, 17], [1, 17]], i = [[cx - LV, cy - LV], [cx + LV, cy - LV], [cx + LV, cy + LV], [cx - LV, cy + LV]];
      for (let k = 0; k < 4; k++) { const a = o[k], b = o[(k + 1) % 4], e = i[(k + 1) % 4], d = i[k], N0 = 10; for (let s = 0; s < N0; s++) { const u0 = s / N0, u1 = (s + 1) / N0, L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], z0 = PLATE + (TOP - PLATE) * u0, z1 = PLATE + (TOP - PLATE) * u1; const A = L(a, d, u0), B = L(b, e, u0), E = L(b, e, u1), Dd = L(a, d, u1), w = Math.hypot(B[0] - A[0], B[1] - A[1]), sl = Math.hypot(6.5 - LV, (TOP - PLATE) * ZK) / N0, mid = [cx - (a[0] + b[0]) / 2, cy - (a[1] + b[1]) / 2], ml = Math.hypot(...mid), n = [mid[0] / ml * 0.3, mid[1] / ml * 0.3, -0.95], w1 = Math.hypot(E[0] - Dd[0], E[1] - Dd[1]); M.q([A[0], A[1], z0 * ZK], [B[0], B[1], z0 * ZK], [E[0], E[1], z1 * ZK], [Dd[0], Dd[1], z1 * ZK], n, SOOTB, 9, [[-w / 2, s * sl], [w / 2, s * sl], [w1 / 2, (s + 1) * sl], [-w1 / 2, (s + 1) * sl]]); }
        // hips and common rafters
        timber(M, [a[0], a[1], PLATE - 0.03], [d[0], d[1], TOP - 0.06], 0.11, 0.12, OAK); const along = k % 2 === 0; for (let r = 1; r < 12; r++) { const p = 1 + r * 13 / 12, q = along ? [p, a[1]] : [a[0], a[1] + (k === 1 ? p - 1 : -(p - 1))]; const px = along ? p : a[0], py = along ? a[1] : 4 + r * 13 / 12, off = Math.abs((along ? px - cx : py - cy)), run = Math.min(1, (6.5 - off) / (6.5 - LV)); if (run <= 0.04) continue; void q; const ex = px + (cx - px) * 0, tx = along ? px : px + (px < cx ? 1 : -1) * (6.5 - LV) * run, ty = along ? py + (py < cy ? 1 : -1) * (6.5 - LV) * run : py; void ex; timber(M, [px, py, PLATE - 0.02], [tx, ty, PLATE + (TOP - PLATE) * run - 0.05], 0.07, 0.085, mul(OAK, 0.92)); } }
      for (let k = 0; k < 4; k++) { const a = i[k], b = i[(k + 1) % 4]; timber(M, [a[0], a[1], TOP - 0.05], [b[0], b[1], TOP - 0.05], 0.12, 0.14, OAK); const nrm = [(cx - (a[0] + b[0]) / 2) / LV, (cy - (a[1] + b[1]) / 2) / LV, 0]; M.q([a[0], a[1], TOP * ZK], [b[0], b[1], TOP * ZK], [b[0], b[1], 6.5 * ZK], [a[0], a[1], 6.5 * ZK], nrm, mul(SOOTB, 0.9), 0, [[0, 0], [1.7, 0], [1.7, 0.7], [0, 0.7]]); }
      for (let s = 0; s < 9; s++) { const y = cy - LV + 0.1 + s * 0.19; M.box(cx - LV, y, 6.46, cx + LV, y + 0.02, 6.5, [0.5, 0.56, 0.62], 3); timber(M, [cx - LV, y + 0.09, 6.42], [cx + LV, y + 0.09, 6.42], 0.13, 0.02, mul(OAK, 0.6)); }   // the louvre: daylight between slats
    }
    // two ties across, their braces, and the hoist beam under them, north to the freight door and a yard's length out over the apron
    for (const y of [7.9, 13.6]) { timber(M, [1, y, PLATE + 0.06], [14, y, PLATE + 0.06], 0.17, 0.17, OAK); for (const s of [-1, 1]) { const x0 = s < 0 ? 1.05 : 13.95; timber(M, [x0, y, 1.75], [x0 - s * 1.1, y, PLATE], 0.09, 0.09, OAK); timber(M, [x0 - s * 0.02, y, 0.09], [x0 - s * 0.02, y, PLATE], 0.12, 0.09, OAK); } timber(M, [7.5, y, PLATE + 0.1], [7.5, y, roofZ(7.5, y) - 0.1], 0.1, 0.1, OAK); for (const s of [-1, 1]) timber(M, [7.5 + s * 0.05, y, PLATE + 0.2], [7.5 + s * 1.7, y, PLATE + (TOP - PLATE) * Math.min(1, (y < 10.5 ? y - 4 : 17 - y) / 5.65) - 0.08], 0.07, 0.07, OAK); }
    timber(M, [7.5, 13.75, BEAM.z + BEAM.h / 2], [7.5, 1.7, BEAM.z + BEAM.h / 2], BEAM.w, BEAM.h * ZK, [0.4, 0.28, 0.17]); for (const y of [7.9, 13.6]) for (const s of [-1, 1]) M.box(7.5 + s * 0.115 - 0.012, y - 0.03, BEAM.z - 0.03, 7.5 + s * 0.115 + 0.012, y + 0.03, PLATE + 0.2, c.iron, 4);
    for (const y of [7.9, 13.6]) M.box(7.36, y - 0.035, BEAM.z - 0.045, 7.64, y + 0.035, BEAM.z - 0.005, c.iron, 4); for (const s of [-1, 1]) M.box(7.5 + s * 0.06 - 0.012, 1.8, BEAM.z + BEAM.h, 7.5 + s * 0.06 + 0.012, 11.9, BEAM.z + BEAM.h + 0.02, c.iron, 14);   // the shoe's rails, worn bright
    // the oiling-plank beside the beam, on iron brackets, with a hand-line; and the wall-ladder up to it [PROPOSED]
    M.box(7.86, 4.05, 1.86, 8.12, 12.0, 1.9, DEAL, 0); M.box(8.12, 4.05, 1.86, 9.65, 4.38, 1.9, DEAL, 0); for (let y = 4.6; y < 12; y += 1.45) { M.box(7.6, y - 0.012, 1.825, 8.12, y + 0.012, 1.86, c.iron, 4); M.rod([8.1, y, 1.88], [8.1, y, 2.4], 0.008, 0.008, c.iron, 4, 5); } M.tube([[8.1, 4.6, 2.36], [8.1, 6.05, 2.33], [8.1, 7.5, 2.36], [8.1, 8.95, 2.33], [8.1, 10.4, 2.36], [8.1, 11.85, 2.36]], 0.007, c.rope, 8, 5);
    for (const x of [9.29, 9.51]) timber(M, [x, 4.3, 0], [x, 4.12, 2.25], 0.035, 0.03, OAK); for (let i = 1; i < 15; i++) { const u = i / 15.5; M.rod([9.29, 4.3 - 0.18 * u, 2.25 * u], [9.51, 4.3 - 0.18 * u, 2.25 * u], 0.011, 0.011, mul(DEAL, 0.8), 0, 6, false); }
    // the freight doorway: oak posts and a lintel, an iron sill, two leaves folded back against the wall
    timber(M, [6.05, 3.95, 0], [6.05, 3.95, 1.75], 0.13, 0.13, OAK); timber(M, [8.95, 3.95, 0], [8.95, 3.95, 1.75], 0.13, 0.13, OAK); timber(M, [5.8, 3.97, 1.82], [9.2, 3.97, 1.82], 0.16, 0.14, OAK); M.box(6, 3.02, 0, 9, 3.2, 0.014, c.iron, 14); M.box(6, 3.78, 0, 9, 3.98, 0.014, c.iron, 14);
    for (const s of [-1, 1]) { const x0 = s < 0 ? 4.55 : 9.62, x1 = x0 + 1.25; for (let i = 0; i < 5; i++) M.box(x0 + i * 0.25, 4.03, 0.05, x0 + i * 0.25 + 0.24, 4.07, 1.68, mul(OAK, 0.95 + 0.2 * hash(i, s, 2)), 0); for (const z of [0.3, 0.85, 1.42]) M.box(x0, 4.07, z - 0.03, x1, 4.085, z + 0.03, c.iron, 4); }
    // the inner door's frame, the archive's frame (their leaves are the map's own)
    for (const [a, b] of [[7, 8], [2, 3]]) { M.box(a - 0.09, 16.93, 0, a + 0.01, 17.02, 1.12, OAK, 0); M.box(b - 0.01, 16.93, 0, b + 0.09, 17.02, 1.12, OAK, 0); M.box(a - 0.12, 16.92, 1.06, b + 0.12, 17.02, 1.17, OAK, 0); M.box(a, 16.6, 0, b, 17.0, 0.02, STONE, 6); }
    // the bed: three stones, clamped, worn at the lip; the plates over the bolt-boxes
    { const b = BED; M.box(b.x0 - 0.07, b.y0 - 0.07, 0, b.x1 + 0.07, b.y1 + 0.07, 0.05, mul(STONE, 0.75), 6); M.box(b.x0, b.y0, 0.05, 7.22, b.y1, b.z, STONE, 6, { top: mul(STONE, 1.12) }); M.box(7.226, b.y0, 0.05, 7.8, b.y1, b.z, mul(STONE, 0.94), 6, { top: mul(STONE, 1.06) }); M.box(7.806, b.y0, 0.05, b.x1, b.y1, b.z, mul(STONE, 1.03), 6, { top: mul(STONE, 1.14) }); for (const x of [7.223, 7.803]) for (const y of [10.2, 10.8]) M.box(x - 0.06, y - 0.014, b.z, x + 0.06, y + 0.014, b.z + 0.006, c.iron, 4); }
    // the ring in the floor, on its plate
    M.box(12.86, 10.76, 0, 13.04, 10.96, 0.014, c.iron, 4); { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; p.push([12.95 + Math.cos(a) * 0.06, 10.86 + Math.sin(a) * 0.02, 0.07 + Math.sin(a) * 0.06 / ZK]); } M.tube(p, 0.011, c.iron, 14, 7, true); }
    // the rail round the stokehole stair
    for (const [x, y] of [[2.06, 4.1], [2.06, 5.3], [2.06, 6.5]]) M.rod([x, y, 0], [x, y, 0.56], 0.016, 0.016, c.iron, 4, 7); for (const z of [0.3, 0.55]) M.rod([2.06, 4.02, z], [2.06, 6.5, z], 0.011, 0.011, c.iron, z > 0.4 ? 14 : 4, 6); M.box(1, 6.5, 0, 2.1, 6.56, 0.025, c.iron, 14); M.box(2, 4, 0, 2.05, 6.56, 0.05, STONE, 6);
    // the west wall's nail-rail; the east wall's hatch: frame, sill, chains
    timber(M, [1.02, 7.2, 1.0], [1.02, 15.8, 1.0], 0.03, 0.07, OAK); for (let i = 0; i < NAILS; i++) { const n = nail(i); M.rod([1.03, n[1], n[2]], [1.1, n[1], n[2] + 0.02], 0.006, 0.006, c.iron, 4, 5); }
    M.box(13.93, 9.9, 0, 14.01, 10.0, 1.3, OAK, 0); M.box(13.93, 11, 0, 14.01, 11.1, 1.3, OAK, 0); M.box(13.92, 9.85, 1.2, 14.01, 11.15, 1.34, OAK, 0); M.box(13.9, 10, 0, 14.02, 11, 0.05, mul(STONE, 0.9), 6); for (const y of [9.95, 11.05]) M.rod([13.93, y, 1.34], [13.93, y, 2.3], 0.007, 0.007, c.iron, 14, 5);
    // the racks along the south wall: deal frames, crates of ampoules in straw
    for (const [x0, x1] of [[3.45, 6.1], [9.2, 13.6]]) { for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.round((x1 - x0) / 0.9)) for (const y of [16.55, 16.92]) M.box(x - 0.022, y - 0.022, 0, x + 0.022, y + 0.022, 1.32, DEAL, 0); for (const z of [0.12, 0.52, 0.92]) { M.box(x0, 16.53, z, x1, 16.95, z + 0.025, DEAL, 0);
      for (let x = x0 + 0.08, i = 0; x < x1 - 0.4; i++) { const h = hash(i, z * 100, x0 * 10); if (h < 0.16) { x += 0.3; continue; } const w = 0.36, zz = z + 0.025; M.box(x, 16.57, zz, x + w, 16.9, zz + 0.13, mul(DEAL, 0.72 + 0.3 * h), 0, { noTop: true }); M.box(x + 0.015, 16.585, zz + 0.09, x + w - 0.015, 16.885, zz + 0.105, [0.62, 0.52, 0.28], 1);
        for (let j = 0; j < 8; j++) { if (hash(i, j, z * 77) < 0.2) continue; const ax = x + 0.05 + (j % 4) * 0.087, ay = 16.65 + (j >> 2) * 0.15, full = hash(j, i, z * 31) < 0.4; M.lathe(ax, ay, [[zz + 0.1, 0.021], [zz + 0.19, 0.021], [zz + 0.215, 0.009], [zz + 0.235, 0.009]], full ? c.lilac : [0.42, 0.5, 0.5], full ? 10 : 2, 6); } x += w + 0.05; } } }
    // the pressed one's stool, its strap, the marks of heels
    M.lathe(5.9, 12.6, [[0.24, 0.105], [0.27, 0.11], [0.275, 0.1], [0.276, 0.001]], DEAL, 0, 12); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; M.rod([5.9 + Math.cos(a) * 0.06, 12.6 + Math.sin(a) * 0.06, 0.25], [5.9 + Math.cos(a) * 0.11, 12.6 + Math.sin(a) * 0.11, 0], 0.013, 0.015, DEAL, 0, 6); } M.tube([[5.79, 12.6, 0.27], [5.78, 12.66, 0.18], [5.82, 12.72, 0.05], [5.9, 12.74, 0.02]], 0.012, c.leather, 13, 5);
    // a sack-barrow's worth of what a brewer left: a sieve, a mash-paddle, a skip, a coil, a bucket of sand; and Tobiah's tool-roll by the bed
    M.lathe(12.9, 4.7, [[0, 0.24], [0.13, 0.25], [0.131, 0.235], [0.03, 0.23], [0.02, 0.001]], [0.5, 0.36, 0.2], 0, 18); M.rod([13.75, 5.1, 0], [13.9, 4.85, 1.02], 0.014, 0.014, OAK, 0, 6); M.box(13.68, 5.0, 0, 13.82, 5.2, 0.2, OAK, 0);
    M.box(12.7, 5.6, 0, 13.4, 6.1, 0.34, [0.42, 0.31, 0.17], 1, { noTop: true }); M.box(12.73, 5.63, 0.2, 13.37, 6.07, 0.22, [0.55, 0.42, 0.2], 1); for (let i = 0; i < 4; i++) { const p = []; for (let j = 0; j < 18; j++) { const a = j / 18 * TAU; p.push([13.35 + Math.cos(a) * (0.17 - i * 0.012), 7.0 + Math.sin(a) * (0.17 - i * 0.012), 0.02 + i * 0.036]); } M.tube(p, 0.018, mul(c.rope, 0.85), 8, 6, true); }
    M.lathe(2.55, 6.95, [[0, 0.085], [0.2, 0.11], [0.201, 0.1], [0.15, 0.095], [0.151, 0.001]], c.iron, 4, 12); M.box(6.0, 9.6, 0, 6.42, 9.86, 0.02, c.leather, 13); for (let i = 0; i < 5; i++) M.rod([6.05 + i * 0.075, 9.63, 0.035], [6.06 + i * 0.075, 9.83, 0.035], 0.009, 0.007 + 0.003 * (i % 2), c.iron, 14, 6);
    // the storm-lantern on its hanger from the tie
    M.rod([8.7, 12.2, 2.0], [8.7, 13.6, 2.4], 0.007, 0.007, c.iron, 4, 5); M.rod([8.7, 12.2, 1.94], [8.7, 12.2, 2.02], 0.006, 0.006, c.iron, 4, 5); M.lathe(8.7, 12.2, [[1.74, 0.05], [1.77, 0.05], [1.775, 0.034]], c.iron, 4, 10); M.lathe(8.7, 12.2, [[1.87, 0.032], [1.9, 0.052], [1.95, 0.012]], c.iron, 4, 10); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; M.rod([8.7 + Math.cos(a) * 0.045, 12.2 + Math.sin(a) * 0.045, 1.76], [8.7 + Math.cos(a) * 0.045, 12.2 + Math.sin(a) * 0.045, 1.89], 0.004, 0.004, c.iron, 4, 4); }
    for (const [x, y, dx, dy] of [[3.35, 16.98, 0, -1], [13.98, 8.7, -1, 0]]) { const a = x + dx * 0.24, b = y + dy * 0.24; M.rod([x, y, 1.62], [a, b, 1.66], 0.01, 0.01, c.iron, 4, 5); M.rod([x, y, 1.45], [x + dx * 0.16, y + dy * 0.16, 1.63], 0.007, 0.007, c.iron, 4, 5); M.lathe(a, b, [[1.44, 0.034], [1.46, 0.034], [1.465, 0.024]], c.iron, 4, 8); M.lathe(a, b, [[1.55, 0.024], [1.58, 0.038], [1.64, 0.008]], c.iron, 4, 8); }
    // the apron: cobbles, the bay's brick cheeks and its boarded lid
    M.q([6, 1, 0.004], [9, 1, 0.004], [9, 3.02, 0.004], [6, 3.02, 0.004], [0, 0, 1], [0.44, 0.43, 0.4], 12, [[6, 1], [9, 1], [9, 3.02], [6, 3.02]]); for (const [x, n] of [[6.008, 1], [8.992, -1]]) M.q([x, 1, 0], [x, 4, 0], [x, 4, 1.95 * ZK], [x, 1, 1.95 * ZK], [n, 0, 0], BRICK, 7, [[1, 0], [4, 0], [4, 1.95 * ZK], [1, 1.95 * ZK]]); M.q([6, 1, 1.94 * ZK], [9, 1, 1.94 * ZK], [9, 3, 1.94 * ZK], [6, 3, 1.94 * ZK], [0, 0, -1], OAK, 9, [[0, 0], [3, 0], [3, 2], [0, 2]]);
    M.q([6, 3, 1.74 * ZK], [9, 3, 1.74 * ZK], [9, 4, 1.74 * ZK], [6, 4, 1.74 * ZK], [0, 0, -1], OAK, 9, [[0, 0], [3, 0], [3, 1], [0, 1]]);
    return M;
  }
  // what comes and goes: shovels on their nails, bolts, the hatch's shutter, the lantern's glass
  function movingMesh() {
    const M = new LOAD235.Kit(), c = C0(), beech = [0.6, 0.45, 0.28];
    for (let i = 0; i < D.shovels; i++) { const n = nail(i), y = n[1], z = n[2] + 0.02, k = 0.85 + 0.25 * hash(i, 3, 3), col = mul(beech, k), l = 0.02 * (hash(i, 5, 5) - 0.5); M.tube([[1.075, y - 0.03, z - 0.03], [1.075, y, z + 0.01], [1.075, y + 0.03, z - 0.03]], 0.009, col, 0, 5); M.rod([1.07, y, z - 0.03], [1.07, y + l, z - 0.52], 0.011, 0.012, col, 0, 6, false); M.box(1.05, y + l - 0.072, z - 0.86, 1.066, y + l + 0.072, z - 0.5, col, 0); for (const s of [-1, 1]) M.box(1.05, y + l + s * 0.072 - 0.006, z - 0.86, 1.092, y + l + s * 0.072 + 0.006, z - 0.52, mul(col, 0.9), 0); }
    AT.bolts.forEach(([x, y], i) => { const z = BED.z; M.box(x - 0.045, y - 0.045, z, x + 0.045, y + 0.045, z + 0.012, c.iron, 4); if (!D.bolts[i]) { M.lathe(x, y, [[z + 0.012, 0.03], [z + 0.05, 0.03], [z + 0.051, 0.001]], c.iron, 14, 6); M.lathe(x, y, [[z + 0.05, 0.014], [z + 0.085, 0.014], [z + 0.086, 0.001]], c.iron, 14, 7); } else { M.lathe(x, y, [[z + 0.013, 0.02], [z + 0.0135, 0.001]], [0.02, 0.02, 0.02], 2, 8); const a = i * 1.1, bx = 5.75 + (i % 4) * 0.12, by = 11.35 + (i >> 2) * 0.16; M.rod([bx, by, 0.03], [bx + Math.cos(a) * 0.13, by + Math.sin(a) * 0.13, 0.03], 0.013, 0.013, c.iron, 14, 7); M.rod([bx - Math.cos(a) * 0.02, by - Math.sin(a) * 0.02, 0.032], [bx, by, 0.032], 0.027, 0.027, c.iron, 4, 6); } });
    { const up = S.hatch * 1.12; for (let i = 0; i < 9; i++) { const z0 = 0.05 + i * 0.128 + up; M.box(13.965, 10.0, z0, 13.985, 11.0, z0 + 0.12, mul(OAK, 0.9 + 0.3 * hash(i, 1, 1)), 0); } for (const y of [10.15, 10.85]) M.box(13.955, y - 0.03, 0.07 + up, 13.968, y + 0.03, 1.18 + up, c.iron, 4); }
    if (S.lantern > 0.02) { M.lathe(8.7, 12.2, [[1.775, 0.034], [1.82, 0.04], [1.87, 0.032]], [1.0, 0.78, 0.42], 3, 10); for (const [x, y] of [[3.35, 16.74], [13.74, 8.7]]) M.lathe(x, y, [[1.465, 0.024], [1.5, 0.029], [1.55, 0.024]], [1.0, 0.78, 0.42], 3, 8); }
    return M;
  }
  function cartMesh() {   // a hand-cart: two wheels, a bed at the height the page needs ("five feet up to clear the side of the cart"), shafts to the south
    const M = new LOAD235.Kit(), c = C0(), w = [0.4, 0.29, 0.17]; for (let i = 0; i < 6; i++) M.box(-0.33 + i * 0.11, -0.5, 0.38, -0.33 + i * 0.11 + 0.105, 0.5, 0.41, mul(w, 0.9 + 0.2 * hash(i, 2, 2)), 0); for (const s of [-1, 1]) { M.box(s * 0.34 - 0.015, -0.52, 0.38, s * 0.34 + 0.015, 0.52, 0.62, w, 0); M.box(s * 0.25 - 0.02, -0.52, 0.32, s * 0.25 + 0.02, 1.05, 0.38, mul(w, 0.8), 0); M.rod([s * 0.25, 1.05, 0.35], [s * 0.25, 1.2, 0.37], 0.02, 0.018, mul(w, 1.2), 0, 7);
      const cx = s * 0.4, p = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; p.push([cx, Math.cos(a) * 0.21, 0.225 / ZK * ZK + 0.115 + Math.sin(a) * 0.21 / ZK]); } M.tube(p, 0.018, w, 0, 6, true); M.tube(p.map((q) => [q[0], q[1] * 1.075, 0.34 + (q[2] - 0.34) * 1.075]), 0.009, c.iron, 14, 5, true); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; M.rod([cx, 0, 0.34], [cx, Math.cos(a) * 0.2, 0.34 + Math.sin(a) * 0.2 / ZK], 0.01, 0.009, mul(w, 1.1), 0, 5, false); } M.rod([cx - 0.03, 0, 0.34], [cx + 0.03, 0, 0.34], 0.035, 0.035, c.iron, 4, 10); }
    M.rod([-0.43, 0, 0.34], [0.43, 0, 0.34], 0.015, 0.015, c.iron, 4, 7); M.box(-0.34, -0.52, 0.38, 0.34, -0.49, 0.62, w, 0); M.rod([-0.25, 1.16, 0.37], [0.25, 1.16, 0.37], 0.016, 0.016, mul(w, 1.2), 0, 7); return M;
  }
  function decalMesh() {   // [spot, corner, along, up] in heights: which piece of the sheet lies where
    const a = [], put = (s, p, u, v, col) => { const [sx, sy, sw, sh] = SPOT[s], g = (q) => [q[0], q[1], q[2] * ZK], n = (() => { const A = g(u), B = g(v), c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...c); return c.map((k) => k / l); })(), c = [p, [p[0] + u[0], p[1] + u[1], p[2] + u[2]], [p[0] + u[0] + v[0], p[1] + u[1] + v[1], p[2] + u[2] + v[2]], [p[0] + v[0], p[1] + v[1], p[2] + v[2]]].map(g), t = [[sx, sy + sh], [sx + sw, sy + sh], [sx + sw, sy], [sx, sy]].map((q) => [q[0] / AW, q[1] / AH]); for (const i of [0, 1, 2, 0, 2, 3]) a.push(...c[i], ...n, ...(col || [1, 1, 1]), 0, ...t[i]); };
    const e = 13.985, w = 1.016; // walls: east runs south to north to the right hand, west north to south
    put('tally', [e, 14.9, 0.75], [0, -1.7, 0], [0, 0, 0.62]); put('ears', [e, 12.95, 0.7], [0, -1.5, 0], [0, 0, 0.66]); put('words', [e, 14.7, 0.4], [0, -1.25, 0], [0, 0, 0.3]); put('names', [e, 7.9, 0.55], [0, -1.1, 0], [0, 0, 0.34]); put('tally', [e, 7.8, 0.95], [0, -1.5, 0], [0, 0, 0.5]);
    put('ears', [w, 7.6, 1.2], [0, 1.6, 0], [0, 0, 0.6]); put('tally', [w, 11.4, 1.18], [0, 1.9, 0], [0, 0, 0.62]); put('words', [w, 13.9, 1.2], [0, 1.3, 0], [0, 0, 0.34]);
    put('plate', [2.86 - 0.02, 16.955, 0.72], [-0.68, 0, 0], [0, 0, 0.27]); put('notice', [8.72, 16.98, 0.6], [-0.3, 0, 0], [0, 0, 0.5]); put('notice', [9.05, 4.02 + 0.07, 0.72], [0.28, 0, 0], [0, 0, 0.44]); put('cwt', [7.605, 5.3, BEAM.z + 0.05], [0, -0.55, 0], [0, 0, 0.18]); put('cwt', [7.395, 4.75, BEAM.z + 0.05], [0, 0.55, 0], [0, 0, 0.18]);
    for (const [x0, x1] of [[3.5, 6.0], [9.3, 13.4]]) for (const z of [0.52, 0.92]) for (let x = x1, i = 0; x > x0 + 0.5; x -= 1.02, i++) put('tags', [x, 16.527, z - 0.055], [-0.46, 0, 0], [0, 0, 0.09]);
    return new Float32Array(a);
  }

  // ---------------------------------------------------------------- shaders of its own
  const VSQ = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in vec2 aUV; out vec3 vPos; out vec3 vNrm; out vec3 vCol; out vec2 vUV;
void main() { vPos = aPos; vNrm = aNrm; vCol = aCol.rgb; vUV = aUV; gl_Position = uViewProj * vec4(aPos, 1.0); }`;
  const FSD = `in vec3 vPos; in vec3 vNrm; in vec3 vCol; in vec2 vUV; uniform sampler2D uSheet; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() { vec4 t = texture(uSheet, vUV); if (t.a < 0.04) discard; R3DSurf s; s.albedo = t.rgb / max(t.a, 0.01) * vCol * 0.86; s.pos = vPos; s.nrm = normalize(vNrm); s.side = 1.0; s.mat = 4.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0; vec3 c = r3dShade(s); oColor = vec4(c * t.a, t.a); oAux = vec4(0.0); }`;
  const NOISE = `float kh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float kn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(kh(i), kh(i + vec2(1.0, 0.0)), f.x), mix(kh(i + vec2(0.0, 1.0)), kh(i + vec2(1.0, 1.0)), f.x), f.y); }
float kf(vec2 p) { return kn(p) * 0.55 + kn(p * 2.1 + 3.7) * 0.3 + kn(p * 4.3 + 9.1) * 0.15; }`;
  const FSF = `in vec3 vPos; in vec3 vNrm; in vec3 vCol; in vec2 vUV; uniform vec4 uK; uniform vec4 uK2; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
${NOISE}
const float PER = 12.0; const float RAD = 0.0215; const float THICK = 0.05; const float DEEP = 1.08;
vec3 heat(float t) { return vec3(1.55, 0.0, 0.0) * smoothstep(0.02, 0.45, t) + vec3(0.0, 0.92, 0.0) * smoothstep(0.03, 0.95, t) + vec3(0.0, 0.0, 0.42) * smoothstep(0.62, 1.05, t); }
// what is under the tiles, along a ray that has come out below them at p (z = -THICK): the grate over the coals, the kiln's brick throat, somebody raking
vec3 below(vec3 p, vec3 d) {
  float f = uK.x, T = uK.y, zg = -DEEP; float s = (zg - p.z) / min(d.z, -0.02); vec3 g = p + d * s;
  vec2 lo = vec2(1.15, 4.15), hi = vec2(13.85, 16.85);
  vec2 c = clamp(g.xy, lo, hi); float out1 = length(g.xy - c);
  if (out1 > 0.0) {   // the throat's wall, lit from its foot
    vec2 tt = (mix(lo, hi, step(vec2(0.0), d.xy)) - p.xy) / d.xy; float tw = min(tt.x, tt.y); vec3 w = p + d * tw; float hgt = clamp((w.z - zg) / DEEP, 0.0, 1.0); float a = abs(w.x - lo.x) < 0.02 || abs(w.x - hi.x) < 0.02 ? w.y : w.x; vec2 b = vec2(a / 0.125 + 0.5 * mod(floor(w.z / 0.044), 2.0), w.z / 0.044); vec2 fb = fract(b); float mj = step(0.06, fb.x) * step(0.12, fb.y);
    return vec3(0.42, 0.22, 0.14) * (0.5 + 0.5 * kh(floor(b))) * mix(0.5, 1.0, mj) * (vec3(1.0, 0.42, 0.13) * f * (0.25 + 1.6 * exp(-hgt * 3.0)) + 0.015);
  }
  float bed = kf(g.xy * 2.6 + vec2(T * 0.05, 0.0)), lick = kn(g.xy * 6.0 + vec2(T * 0.7, -T * 1.1)), clump = kn(g.xy * 9.0);
  float raked = 1.0 - uK2.x * smoothstep(0.9, 0.2, length(g.xy - vec2(4.0 + 5.0 * uK2.x, 10.0)) * 0.3);
  float cold = smoothstep(0.32, 0.7, kn(g.xy * 0.55 + 4.0));   // it does not burn evenly
  float t = f * raked * (0.32 + 0.6 * bed + 0.4 * lick * (0.5 + 0.5 * clump)) * mix(1.08, 0.62, cold); float ash = kn(g.xy * 14.0);
  vec3 coal = vec3(0.035, 0.032, 0.034) * (0.6 + 0.8 * ash) + heat(t) * (0.55 + 0.75 * smoothstep(0.35, 0.8, clump)) * 1.15;
  vec2 br = abs(fract(vec2(g.x * 5.0, g.y * 1.1)) - 0.5); float bar = max(smoothstep(0.34, 0.38, br.x), smoothstep(0.455, 0.47, br.y)); coal = mix(coal, vec3(0.03, 0.026, 0.026) + vec3(0.5, 0.12, 0.02) * f * 0.35, bar * 0.92);   // the iron grate over it
  if (uK2.y > 0.01) { vec2 m = g.xy - vec2(5.2 + 1.8 * sin(T * 0.45), 11.6 + 0.35 * sin(T * 1.9)); float man = min(length(m * vec2(1.0, 1.9)) - 0.3, length(m - vec2(0.02, -0.12)) - 0.12); vec2 rk = m - vec2(0.12, 0.0); float rake = max(abs(rk.x + 0.12 * rk.y) - 0.022, max(-rk.y - 2.1, rk.y)); rake = min(rake, max(abs(rk.y + 2.1) - 0.04, abs(rk.x) - 0.26)); coal = mix(coal, vec3(0.012, 0.009, 0.009), (1.0 - smoothstep(0.0, 0.03, min(man, rake))) * uK2.y); }
  return coal + vec3(1.0, 0.4, 0.12) * f * 0.05;
}
// the stokehole stair: brick cheeks and steep iron treads going down to the light
vec3 stair(vec3 p, vec3 d, float f, float T) {
  float t = 0.0; vec3 q = p; vec3 col = vec3(0.0); for (int i = 0; i < 56; i++) { t += 0.022 + t * 0.018; q = p + d * t; if (q.x < 1.0 || q.x > 2.0) { vec2 b = vec2(q.y / 0.125 + 0.5 * mod(floor(q.z / 0.044), 2.0), q.z / 0.044); col = vec3(0.4, 0.22, 0.15) * (0.55 + 0.45 * kh(floor(b))) * (0.55 + 0.45 * step(0.1, fract(b.y))); break; } if (q.y < 4.0) { col = vec3(0.2, 0.12, 0.09); break; }
    float n = floor((6.5 - q.y) / 0.2) + 1.0, h = -n * 0.115; if (q.z < h) { float lip = smoothstep(0.03, 0.0, h - q.z - 0.0); col = mix(vec3(0.08), vec3(0.2, 0.19, 0.19), lip) * (0.7 + 0.5 * kh(floor(q.xy * 40.0))); break; } if (q.y > 6.5) { col = vec3(0.05); break; } }
  float dep = clamp(-q.z / 1.3, 0.0, 1.0), fl = 0.85 + 0.15 * sin(T * 8.0) * sin(T * 5.3); vec3 L = vec3(1.0, 0.43, 0.13) * f * (0.75 + 3.4 * dep * dep) * fl + vec3(0.05, 0.045, 0.04) * (1.0 - dep) ; return col * L * 2.4 + vec3(1.0, 0.4, 0.1) * f * (0.06 + pow(dep, 3.0) * 0.9);
}
void main() {
  vec3 V = vPos - uEye.xyz; vec3 d = normalize(V); vec2 p = vPos.xy; float f = uK.x, T = uK.y; float px = max(length(dFdx(p)), length(dFdy(p)));
  if (p.x < 2.0 && p.y < 6.5) { vec3 c = l21Smoke(stair(vPos, d, f, T), vPos); oColor = vec4(c, 1.0); oAux = vec4(4.0 / 255.0, f * 0.25, 0.0, 1.0); return; }
  // the tile
  vec2 tp = p * 3.0, id = floor(tp), u = fract(tp) - 0.5; float r = kh(id + 7.0), r2 = kh(id * 1.7 + 2.0); vec2 e2 = abs(u); float edge = 0.5 - max(e2.x, e2.y), w2 = px * 3.0;
  float joint = 1.0 - smoothstep(0.012, 0.03 + w2, edge); vec2 q = floor(p * 64.0) / 64.0; float near = 1.0 - smoothstep(0.006, 0.03, px);
  vec3 clay = mix(vec3(0.4, 0.27, 0.19), vec3(0.47, 0.345, 0.245), r) * (r2 < 0.09 ? vec3(0.8, 0.77, 0.79) : r2 > 0.94 ? vec3(1.18, 1.12, 1.0) : vec3(1.0));
  clay *= 0.8 + 0.3 * kf(q * 3.0) + (0.14 * kh(q * 31.0) - 0.07) * near;
  float worn = smoothstep(1.3, 0.2, abs(p.x - 7.5 - 0.35 * sin(p.y * 0.9))) * step(3.9, p.y) + smoothstep(1.0, 0.3, abs(p.x - 2.4)) * 0.8; clay *= 1.0 + 0.16 * clamp(worn, 0.0, 1.0);
  float soot = smoothstep(0.42, 0.75, kf(p * 0.62 + 11.0)); clay *= 1.0 - 0.2 * soot;
  // a crack across one in fourteen; a corner gone here and there
  float crk = r2 > 0.94 ? 1.0 - smoothstep(0.002, 0.01 + w2, abs(u.x * (r - 0.5) * 2.2 + u.y + 0.018 * sin(u.x * 27.0 + r * 9.0) + 0.012 * sin(u.x * 61.0))) : 0.0; clay *= 1.0 - 0.55 * crk * near;
  float chip = r > 0.8 ? 1.0 - smoothstep(0.0, 0.03, dot(e2, vec2(0.7)) - 0.0 < 0.62 ? 1.0 : 0.0) : 0.0; clay *= 1.0 - 0.45 * chip * step(0.0, u.x * (r - 0.9));
  // the brewers' stamp in one tile in eleven: a ring with a cross, or a barley ear
  float st = 0.0; if (r2 > 0.4 && r2 < 0.49) { vec2 m = u; if (r > 0.5) st = max(1.0 - smoothstep(0.0, 0.014 + w2, abs(length(m) - 0.26)), (1.0 - smoothstep(0.004, 0.018 + w2, min(abs(m.x), abs(m.y)))) * step(length(m), 0.26)); else { float ear = 1.0 - smoothstep(0.004, 0.016 + w2, abs(m.x)); float g = abs(fract((m.y + abs(m.x) * 0.8) * 9.0) - 0.5); ear = max(ear, (1.0 - smoothstep(0.1, 0.22, g)) * step(abs(m.x), 0.13) * step(-0.12, m.y)); st = ear * step(abs(m.y), 0.36); } }
  clay *= 1.0 - 0.38 * st * near;
  // three years' and three hundred years' malt: gold in every joint, drifted at the walls and round the bed
  float lee = max(max(smoothstep(0.9, 0.1, p.x - 1.0), smoothstep(0.9, 0.1, 14.0 - p.x)), max(smoothstep(0.9, 0.1, p.y - 4.0), smoothstep(0.8, 0.1, 17.0 - p.y))); vec2 bd = max(vec2(6.72, 9.95) - p, p - vec2(8.28, 11.05)); lee = max(lee, smoothstep(0.35, 0.02, max(bd.x, bd.y)));
  float gr = kh(floor(p * 110.0)), dust = clamp(joint * (0.45 + 0.6 * kn(p * 5.0)) + lee * smoothstep(0.35, 0.75, kf(p * 4.0)) * 0.75, 0.0, 1.0) * (1.0 - uK2.z * 0.8 * (1.0 - joint));
  vec3 malt = mix(vec3(0.5, 0.36, 0.16), vec3(0.72, 0.56, 0.29), gr * near + 0.5 * (1.0 - near)) * (0.8 + 0.2 * kn(p * 40.0));
  clay = mix(clay * (1.0 - 0.45 * joint), malt, dust * 0.8);
  // the holes
  vec2 hp = fract(p * PER) - 0.5, hc = (floor(p * PER) + 0.5) / PER; float hr = length(hp) / PER, wob = 0.0018 * (kh(floor(p * PER)) - 0.5); float rad = RAD + wob; float plug = step(0.965, kh(floor(p * PER) + 5.0));   // (one in thirty is stopped with old meal)
  float in1 = (1.0 - smoothstep(rad - px * 0.7, rad + px * 0.7, hr)) * (1.0 - plug); float lip = (1.0 - smoothstep(rad, rad + 0.011 + px, hr)) * (1.0 - in1);
  vec3 n = vec3(0.0, 0.0, 1.0); n.xy += hp / max(length(hp), 0.01) * -lip * 0.55 * near; vec2 bev = sign(u) * step(0.44, e2) * vec2(step(e2.y, e2.x), step(e2.x, e2.y)); n.xy += bev * 0.35 * near; n = normalize(n);
  R3DSurf s; s.albedo = mix(clay, malt * 0.8, plug * (1.0 - smoothstep(rad, rad + px, hr))); s.pos = vPos; s.nrm = n; s.side = 1.0; s.mat = 5.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  vec3 c = r3dShade(s);
  // down the hole: across the thickness of the tile, then out into the kiln
  float farK = smoothstep(0.024, 0.085, px), inv = 1.0 / max(-d.z, 0.02), glow = 0.0; vec3 h = vec3(0.0);
  if (in1 * (1.0 - farK) > 0.003) { vec2 o = p - hc, dd = d.xy * inv; float A = dot(dd, dd), B = dot(o, dd), Cc = dot(o, o) - rad * rad, sx = A > 1e-6 ? (-B + sqrt(max(0.0, B * B - A * Cc))) / A : 1e3;
  if (sx >= THICK) { h = below(vec3(p + dd * THICK, -THICK), d) * 1.5; glow = f * 0.9; } else { float dpt = sx / THICK, up = exp(-(1.0 - dpt) * 1.5); h = clay * 0.55 * (vec3(1.0, 0.43, 0.13) * f * 0.6 * up + 0.03) + heat(f * (0.42 + 0.5 * dpt * dpt)) * (0.55 + 0.85 * up) * (0.82 + 0.36 * kn(hc * 1.7 + vec2(T * 0.4, -T * 0.23))); glow = f * 0.6 * up; }
  h = l21Smoke(h, vPos); }
  // far off: what a square foot of it comes to
  float tan1 = length(d.xy) * inv, thru = clamp(1.0 - THICK * tan1 / (2.0 * RAD), 0.0, 1.0); vec3 mean = mix(clay * 0.04 + heat(f * 0.62) * 1.0, heat(f * 0.85) * 1.2 + 0.012, thru); mean = l21Smoke(mean, vPos); float cov = 3.14159 * RAD * RAD * PER * PER; mean *= 0.55 + 0.85 * kf(p * 0.8 + vec2(T * 0.05, 0.0)) + 0.25 * kn(p * 2.3 - vec2(0.0, T * 0.3));
  c = mix(c + vec3(1.0, 0.4, 0.12) * f * lip * 0.1, h, in1 * (1.0 - farK)); c = mix(c, mix(c, mean, min(cov * 1.7, 1.0)), farK);
  // the warmth that stands on the tiles over a fire
  oColor = vec4(c, 1.0); oAux = vec4(5.0 / 255.0, clamp(mix(in1 * glow, cov * f * 0.35, farK), 0.0, 1.0), 0.0, 1.0);
}`;
  const FSY = `in vec3 vPos; in vec3 vNrm; in vec3 vCol; in vec2 vUV; uniform sampler2D uYard; uniform vec4 uY; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
${NOISE}
void main() {   // uY: day, clock, 1 the hatch (the yard's other side), -
  vec3 d = normalize(vPos - uEye.xyz), e = vPos; if (uY.z > 0.5) { d = vec3(d.y, -abs(d.x), d.z); e = vec3(vPos.y - 3.0, 1.0, vPos.z); } float day = uY.x; vec3 fog = vec3(0.56, 0.585, 0.6);
  vec3 sky = mix(fog, vec3(0.42, 0.48, 0.55), smoothstep(0.0, 0.5, d.z)) * (0.94 + 0.12 * kf(vec2(d.x * 3.0 + uY.y * 0.01, d.z * 6.0))), c = sky; float inv = 1.0 / min(d.y, -0.03);
  if (d.z < -0.005) { float s = -e.z / d.z; vec2 g = e.xy + d.xy * s; float far = -(g.y - 1.0); vec2 b = g / 0.17; b.x += 0.5 * mod(floor(b.y), 2.0); float r = kh(floor(b) + 9.0), px = clamp(far * 0.12, 0.0, 1.0); vec3 cob = vec3(0.4, 0.395, 0.375) * (0.72 + 0.4 * mix(r, 0.5, px)) * (1.0 - 0.5 * smoothstep(0.34, 0.5, max(abs(fract(b.x) - 0.5), abs(fract(b.y) - 0.5))) * (1.0 - px)); vec3 gr = vec3(0.24, 0.28, 0.17) * (0.8 + 0.4 * kn(g * 6.0)); cob = mix(cob, gr, smoothstep(6.0, 7.4, far + kn(g * 1.3) * 1.4)); cob += vec3(0.5, 0.54, 0.58) * 0.2 * smoothstep(0.55, 0.8, kn(g * 0.8)); c = mix(cob * 0.95, fog, 1.0 - exp(-far * 0.085)); }
  for (int i = 0; i < 3; i++) { float dep = i == 0 ? 10.5 : i == 1 ? 5.2 : 1.7, wide = i == 0 ? 26.0 : i == 1 ? 14.0 : 9.0, high = wide / 1024.0 * 256.0; float s = -(dep) * inv; vec3 q = e + d * s; vec2 t = vec2((q.x - 7.5) / wide + 0.5, 1.0 - (q.z + high * 0.05) / high); if (t.x > 0.002 && t.x < 0.998 && t.y > 0.004 && t.y < 0.996) { vec4 a = texture(uYard, vec2(t.x, (t.y + float(i)) / 3.0)); float k = smoothstep(0.35, 0.65, a.a); c = mix(c, mix(a.rgb / max(a.a, 0.01) * 0.8, fog, 1.0 - exp(-dep * 0.095)), k); } }
  float m = kf(vec2(d.x * 5.0 - uY.y * 0.04, d.z * 9.0)); c = mix(c, fog, 0.14 + 0.18 * m * smoothstep(0.25, -0.05, d.z)); c *= mix(0.12, 1.55, day) * mix(vec3(0.7, 0.8, 1.15), vec3(1.0), day);
  oColor = vec4(l21Smoke(c, vPos), 1.0); oAux = vec4(4.0 / 255.0, 0.05, 0.0, 1.0);
}`;
  // the threads: no buffer at all. An instance is a hole (near you) or a tile (farther off); its strip is nine steps up.
  const SEG = 11;
  const VST = `uniform vec4 uT; uniform vec4 uT2; uniform vec4 uT3; out vec2 vS; out float vA; out vec3 vP; flat out float vR;
${NOISE}
void main() {   // uT: smoke, clock, draught, fire · uT2: grid step, side, 1 a hole each / 0 a tile each, how much of it may move · uT3: the window's corner, the ring between near and far
  float id = float(gl_InstanceID), side = uT2.y, k = float(gl_VertexID >> 1) / ${(SEG - 1).toFixed(1)}, lr = float(gl_VertexID & 1) * 2.0 - 1.0; vec2 g = uT3.xy + vec2(mod(id, side), floor(id / side)); vec2 h = (g + 0.5) * uT2.x; float r = kh(g + 3.0), r2 = kh(g * 1.3 + 17.0);
  if (uT2.z < 0.5) h = (floor(h * 12.0) + 0.5) / 12.0;
  vec2 to = h - uEye.xy; float ds = length(to); float a = uT2.z > 0.5 ? 1.0 - smoothstep(uT3.z - 0.5, uT3.z, ds) : smoothstep(uT3.z - 0.6, uT3.z + 0.2, ds);
  a *= step(1.05, h.x) * step(h.x, 13.95) * step(4.03, h.y) * step(h.y, 16.95); if (h.x < 2.1 && h.y < 6.6) a = 0.0; vec2 b = max(vec2(6.68, 9.9) - h, h - vec2(8.32, 11.1)); if (max(b.x, b.y) < 0.0) a = 0.0;
  float s = uT.x, on = smoothstep(r * 0.55, r * 0.55 + 0.25, s); a *= on;
  float tall = (0.28 + 0.95 * s) * (0.55 + 0.75 * r2), z = k * tall; float mv = uT2.w, t = uT.y * mix(0.35, 1.0, mv);
  vec2 chim = vec2(7.5, 10.5) - h; vec2 lean = normalize(chim + vec2(0.0, 3.2) + 1e-3) * (0.32 + 0.22 * sin(t * 0.55 + h.y * 0.35 + r)) * uT.z; float sw = mix(0.35, 1.0, uT.z) * mix(0.3, 1.0, mv);
  vec2 p = h + lean * pow(k, 1.45) * tall + vec2(sin(k * 6.5 - t * 1.9 + r * 20.0 + h.x * 0.8), cos(k * 5.3 - t * 1.55 + r2 * 20.0 + h.y * 0.7)) * 0.032 * k * (0.5 + k) * sw;
  vec2 rt = normalize(vec2(-(p.y - uEye.y), p.x - uEye.x) + 1e-5); float w = (uT2.z > 0.5 ? 0.0095 : 0.02) * (0.7 + 3.0 * k * (0.6 + 0.5 * r));
  vP = vec3(p + rt * lr * w, 0.004 + z); vS = vec2(lr, k); vR = r + r2 * 7.0; vA = a * (uT2.z > 0.5 ? 1.0 : 1.35) * smoothstep(0.5, 1.5, ds); gl_Position = a < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : uViewProj * vec4(vP, 1.0);
}`;
  const FST = `in vec2 vS; in float vA; in vec3 vP; flat in float vR; uniform vec4 uT; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
${NOISE}
void main() {
  float x = abs(vS.x), k = vS.y, core = exp(-x * x * mix(5.0, 2.6, k)) - 0.06; if (core <= 0.0) discard; float st = kn(vec2(vS.x * 1.6 + vR, k * 6.0 - uT.y * 1.6 + vR * 3.0)); float a = vA * core * (0.45 + 0.75 * st) * mix(0.62, 0.0, smoothstep(0.35, 1.0, k)) * smoothstep(0.0, 0.05, k);
  vec3 L = l21Lamps(vP, vec3(0.0, 0.0, 0.0), 0.5, 0); L = mix(vec3(dot(L, vec3(0.33))), L, 0.45) * 0.5 + 0.06 + vec3(0.42, 0.2, 0.08) * uT.w; vec3 c = mix(vec3(1.0, 0.5, 0.18) * (0.15 + uT.w * 1.1), vec3(0.74, 0.72, 0.7) * L, smoothstep(0.0, 0.3, k + 0.3 * (1.0 - uT.w))); a = clamp(a, 0.0, 0.7); c = l21Smoke(c, vP); oColor = vec4(c * a, a); oAux = vec4(0.0);
}`;

  // ---------------------------------------------------------------- drawing it
  const L3 = { floor: null, decal: null, yard: null, thread: null, b: null, gl: null, sheet: null, yardT: null, vao: null, key: '' }, ST = { ms: 0, threads: 0, corners: 0, on: false }; K.stats = ST;
  const LOOK = new Float32Array(4), CM = new Float32Array(16);
  const here = (F) => !!(F && F.map && F.map.id === MAP) && !F.outdoor;
  function texOf(gl, c) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function ready(gl) {
    if (!L3.floor) { L3.floor = R3D.program(VSQ, FSF, {}); L3.decal = R3D.program(VSQ, FSD, {}); L3.yard = R3D.program(VSQ, FSY, {}); L3.thread = R3D.program(VST, FST, {}); LOAD235.program(); LOAD235.depthProgram(); }
    if (L3.gl !== gl) {
      const A = LOAD235; L3.gl = gl; L3.key = ''; L3.b = { room: A.buffer(gl), move: A.buffer(gl), cart: A.buffer(gl), floor: A.buffer(gl), decal: A.buffer(gl), yard: A.buffer(gl) }; L3.vao = gl.createVertexArray();
      A.fill(gl, L3.b.room, roomMesh().f32(), '1'); A.fill(gl, L3.b.cart, cartMesh().f32(), '1'); A.fill(gl, L3.b.decal, decalMesh(), '1'); ST.corners = L3.b.room.n;
      const f = new A.Kit(); f.q([1, 4, 0.0025], [14, 4, 0.0025], [14, 17, 0.0025], [1, 17, 0.0025], [0, 0, 1], [1, 1, 1], 0); f.q([6, 3, 0.0025], [9, 3, 0.0025], [9, 4, 0.0025], [6, 4, 0.0025], [0, 0, 1], [1, 1, 1], 0); A.fill(gl, L3.b.floor, f.f32(), '1');
      const y = new A.Kit(); y.q([6, 1.004, 0], [9, 1.004, 0], [9, 1.004, 1.95 * ZK], [6, 1.004, 1.95 * ZK], [0, 1, 0], [1, 1, 1], 0); y.q([14.6, 10, 0], [14.6, 11, 0], [14.6, 11, 1.2 * ZK], [14.6, 10, 1.2 * ZK], [-1, 0, 0], [1, 1, 1], 0); A.fill(gl, L3.b.yard, y.f32(), '1');
      if (!sheet) sheet = paintSheet(); L3.sheet = texOf(gl, sheet); yardQ = '';
    }
    if (yardQ !== D.queue) { yardQ = D.queue; if (L3.yardT) try { gl.deleteTexture(L3.yardT); } catch (e) { /* lost */ } L3.yardT = texOf(gl, paintYard(yardQ)); }
    const key = D.shovels + '|' + D.bolts.map(Number).join('') + '|' + S.hatch.toFixed(2) + '|' + (S.lantern > 0.02); if (key !== L3.key) { LOAD235.fill(gl, L3.b.move, movingMesh().f32(), key, true); L3.key = key; }
  }
  function cartM() { const c = D.cart || { x: AT.cart[0], y: AT.cart[1], dir: 0 }, a = c.dir || 0, s = Math.sin(a), k = Math.cos(a); CM.set([k, s, 0, 0, -s, k, 0, 0, 0, 0, 1, 0, c.x, c.y, 0, 1]); return CM; }
  const room = {
    name: 'kiln235', order: 26, enabled(F) { return ST.on = here(F); },
    init() { L3.gl = null; },
    draw(gl, F) {
      const t0 = performance.now(); ready(gl); LOOK[0] = 0.9; LOOK[1] = 0.9; LOOK[3] = S.t; const P = LOAD235.begin(gl, F, LOOK); if (!P) return;
      LOAD235.draw(gl, P, L3.b.room); LOAD235.draw(gl, P, L3.b.move); LOAD235.draw(gl, P, L3.b.cart, cartM());
      // the floor, over the engine's own
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); let u = R3D.use(L3.floor).u; gl.uniform4f(u.uK, S.fire, S.t, 0, 0); gl.uniform4f(u.uK2, S.steam, S.raker, clamp((NAILS - D.shovels) / 40, 0, 1), 0); gl.bindVertexArray(L3.b.floor.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.POLYGON_OFFSET_FILL);
      // the yard through the doorway; and through the hatch when it is up
      u = R3D.use(L3.yard).u; gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, L3.yardT); gl.uniform1i(u.uYard, 12); const day = clamp((F.env && F.env.skyDay != null ? F.env.skyDay : 1) * 1.6, 0, 1); gl.uniform4f(u.uY, day, S.t, 0, 0); gl.bindVertexArray(L3.b.yard.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); if (S.hatch > 0.01) { gl.uniform4f(u.uY, day, S.t, 1, 0); gl.drawArrays(gl.TRIANGLES, 6, 6); }
      // chalk, brass, paper: laid on (only the colour is blended; what a thing IS stays as under it)
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); u = R3D.use(L3.decal).u; gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, L3.sheet); gl.uniform1i(u.uSheet, 12); gl.bindVertexArray(L3.b.decal.vao); gl.drawArrays(gl.TRIANGLES, 0, L3.b.decal.n);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindVertexArray(null); ST.ms += (performance.now() - t0 - ST.ms) * 0.1;
    },
  };
  const threads = {
    name: 'kiln235-smoke', order: 36, enabled(F) { return here(F) && S.smoke > 0.01; },
    draw(gl, F) {
      if (!L3.thread || L3.gl !== gl) return; const full = typeof GFX === 'undefined' || GFX.cineLight === true || GFX.p21_shadows !== false && (GFX.particles || 0) > 1, near = full ? 44 : 28, ring = near / 24 * 0.95, e = F.eye, fw = F.fwdH || [Math.cos(F.cam.dir), Math.sin(F.cam.dir)];
      R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const u = R3D.use(L3.thread).u; gl.bindVertexArray(L3.vao); gl.uniform4f(u.uT, S.smoke, S.t, S.draught, S.fire); ST.threads = 0;
      const set = (step, side, hole, cx, cy) => { gl.uniform4f(u.uT2, step, side, hole, calm() ? 0 : 1); gl.uniform4f(u.uT3, cx, cy, ring, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, side * side); ST.threads += side * side; };
      set(0.5, 26, 0, 2, 8); set(1 / 12, near, 1, Math.round((e[0] + fw[0] * ring * 0.75) * 12 - near / 2), Math.round((e[1] + fw[1] * ring * 0.75) * 12 - near / 2));
      gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    },
  };
  try {
    R3D.addPass(room); R3D.addPass(threads);
    LIGHT21.caster((gl, vp, F) => { if (!here(F) || !L3.b || L3.gl !== gl) return; const P = LOAD235.depthProgram(); if (!P || !P.p) return; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uLV, false, vp); LOAD235.draw(gl, P, L3.b.room); LOAD235.draw(gl, P, L3.b.move); LOAD235.draw(gl, P, L3.b.cart, cartM()); });
    // the painted stand-ins are the classic view's
    let hide = false; R3D.on('frame', (F) => { hide = here(F) && !!L3.floor; });
    if (typeof SPRITES21 !== 'undefined' && SPRITES21 && typeof SPRITES21.frame === 'function') { const _f = SPRITES21.frame; SPRITES21.frame = function (ents, v) { if (hide && ents && ents.length) { try { ents = ents.filter((e) => !e || !e.p235); } catch (e) { /* as given */ } } return _f.call(this, ents, v); }; }
  } catch (e) { warnOnce('pass', e); }
})();
