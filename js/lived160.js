// ============================================================
//  lived160 — Phase 160, rooms lived in (8 Dec 2026).
//
//  The owner, 8 Dec: "each building, home, business, tavern, library should look and feel loved in with whatever would
//  normally exist in that space. check the structure of each area and build around that including what the ceiling may
//  look like. the tables and benches also need to sit flat and be 3d so that characters can be seen sitting, eating,
//  reading or working on various tasks. People can come and go from places and have real interactions with the people
//  and environment around them."
//
//  Read in Book One first (record: story/Game Layer/Phase 160 - Rooms lived in (record).md). Every room here belongs to
//  the Reach before the Rite (the story in order, Phase 158): its people are gone with Oakhaven's (or, outside Oakhaven,
//  when the Reach's own time is over, LIFE155.reachTime); the furniture stays, as furniture does.
//
//  1. THE ROOMS' STRUCTURE. Every room was one storey, its ceiling at the crown of a standing head. Each now has the
//     height its kind wants (all [PROPOSED] but the Boar's, whose "low black beams" are the book's, MS 1369), and what
//     holds the ceiling up is built: beams across the short span, a summer beam down a long room, joists in the houses,
//     open rafters in the barn and the work-sheds, and the Greenhall's tie-beams and posts "carved: reeds and apple
//     boughs and small singing birds" (MS 682). The Boar's floor is "the flags" (MS 1510, 1614). Counters are counters:
//     the Boar's bar and the Greenhall's audience table, which were wall blocks a storey high, are cut down to the height
//     of a counter. Switch GFX.lived160 (art; Options "Rooms lived in"): off gives back every room exactly as built.
//  2. THE FURNITURE, IN 3D. Under the 3D renderer every table, bench, settle, stool, chair, bed, shelf, desk and barrel
//     is real geometry standing flat on the floor (an R3D pass at order 25, lit by the rooms' own lamps through the
//     'shade' chunk, writing depth so a table hides the lap of whoever sits behind it). The painted pictures of those
//     same things stay for the classic renderer, and stay the things you look at and use (labels, uses, collisions are
//     the entities', as before). On the shelves and tables, the room's things: books, notebooks, jars, bottles, plates,
//     loaves, candles; leather tankards on the Boar's felt (MS 1371); in every house a washbasin with its knife beside
//     it ("every household kept a knife by the washbasin", MS 308). Hush-lamps hang from the Boar's beams (MS 1371).
//  3. PEOPLE SITTING. A seated picture is made from each person's own painting (Phase 134's way, without the stool: they
//     sit on the bench in front of you). Seats come from the benches, settles, stools and chairs at the tables; a seat
//     knows what its sitter does there: drink, eat, read, write, wait, pray, mend. What they do is on the table in front
//     of them while they sit (a tankard, a bowl and bread, an open book, a ledger and ink, the mending).
//  4. COMING AND GOING. Each seat (and each standing place at a counter) has its hours, and through them people come in
//     at the door, go where they are going (to the bar first, at an inn: Hetty "drew him a leather mug ... and put it on
//     the bar and took his coin", MS 1380), sit, stay a while, get up and go out again: a few at a time, from a fixed hash
//     of the seat and the hour, never all at once. They wait while you stand in their way. Neighbours at a table nod to
//     each other in turn. At night in the houses that have people (Wethercombe's), the beds have sleepers in them.
//  Who sits where and when, and every line they say, are [PROPOSED]; the Boar's evening is Phase 157's (its people
//  now sit), the Greenhall's petitioners and Rooke's patient are Phase 159's (they sit now too).
//  Nothing is saved; no random numbers (a fixed hash everywhere). The people follow the crowds' switch (PEOPLE148).
// ============================================================
'use strict';

const LIVED160 = (() => {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const PI = Math.PI;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('lived160: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hash = (a, b, c) => { let h = Math.imul((a | 0) + 0x9e37, 374761393) ^ Math.imul((b | 0) + 0x7f4a, 668265263) ^ Math.imul((c | 0) + 0x1b87, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  // Phase 162's seams (js/rooms162.js): ceilings to the house, windows to the day
  const HOOKS = { hand: null, structure: null, ceiling: null, dress: null, undress: null, tick: null, sky: null };
  const Q = () => (typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null);

  if (typeof GFX !== 'undefined') {
    if (GFX.lived160 === undefined) GFX.lived160 = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes('lived160')) GFX.ART.push('lived160');
    if (Array.isArray(GFX.FX) && !GFX.FX.includes('lived160')) GFX.FX.push('lived160');
  }
  const on = () => typeof GFX === 'undefined' || GFX.lived160 !== false;
  const crowds = () => { const q = Q(); try { return !q || !q.on || q.on(); } catch (e) { return true; } };

  // ---------------------------------------------------------------- the words
  const TX = {
    // the things (look text)
    settle: S('A settle, its seat worn smooth by generations of Reach backsides.'),
    bench: S('A bench.'),
    stool: S('A stool.'),
    tavernTable: S('A table covered in felt, so that nothing set down on it makes a sound.'),
    board: S('The rules of the house, in the landlady\'s square white capitals.'),
    dulcimer: S('The dulcimer over the hearth, on its two iron hooks: polished cherrywood, every string cut short at the pegs.'),
    basin: S('A washbasin, and a knife beside it. Every house in Oakhaven keeps one there.'),
    basinCombe: S('A washbasin, and a knife beside it.'),
    pipes: S('Seven wind-reed pipes on their pegs by the door, cut from the orchard reeds.'),
    fatherChair: S('Her father\'s chair by the hearth. The cushion is still dented.'),
    ladder: S('A ladder up to the loft.'),
    seal: S('The Queen\'s seal: a disc of pale green glass, where the Cantor\'s chair used to stand.'),
    govChair: S('The Governor\'s chair, under the seal.'),
    roots: S('Pale roots, a fine web of them, from the chair down through the floorboards.'),
    brick: S('A hot brick, wrapped in flannel, on the hearth-rug.'),
    sheet: S('A dust sheet over the table.'),
    // who
    drinker: S('One of the Boar\'s'), patron: S('A drover at the Bellwether'), reader: S('A reader'), family: S('One of the household'),
    buyer: S('A customer'), worship: S('At prayer'), hand: S('A tannery hand'),
    // talk
    read: [
      S('"—shh. I\'m three pages from the end and somebody\'s about to be sorry—"'),
      S('"—they keep the good almanacs on the top shelf, where you need the steps. On purpose, I think—"'),
      S('"—it says here the Reach had bells in every steeple. Every one. Imagine the noise—"'),
    ],
    homeCombe: [
      S('"—eat up. There\'s the ewes to see to after, and the light won\'t wait—"'),
      S('"—Gideon says the drovers are coming back. Gideon says a lot of things—"'),
      S('"—no singing at the table. Hum, if you must—"'),
    ],
    buy: [
      S('"—a small loaf, and one for my mother. She says yours rise too much. She eats them anyway—"'),
      S('"—two candles, the cheap ones. The dear ones gutter the same—"'),
      S('"—just looking. Just looking. It\'s warm in here—"'),
    ],
    pray: [
      S('"—for my brother, on the Flume road. For the Pure Note to keep him. Keep him—"'),
      S('"—quietly, in the Narrow. They say the bell-frame listens still—"'),
    ],
    trooper: S('A Cordon trooper'),
    report: [
      S('"—weekly return. Nothing in, nothing out. I write it every week and it is true every week—"'),
      S('"—don\'t stand in the door. You let the cold in, and the cold isn\'t the worst of what\'s out there—"'),
    ],
    hide: [
      S('"—you scrape with the grain, not against it, or you\'ll scrape a hole—"'),
      S('"—the reek? You stop smelling it after the first year. Your wife doesn\'t—"'),
    ],
  };

  // ---------------------------------------------------------------- the rooms
  // kind: inn, hall, home, shop, work, chapel, library, barn, shut. ceil: the new height (null: as built). beam: what holds
  // it up. lower: cells cut down to a counter's height [x0, y0, x1, y1, top]. people: who comes there (see PEOPLE below).
  const ROOMS = {
    tavern: { kind: 'inn', ceil: 1.22, beam: 'black', floor: 't_flag', felt: true, lower: [[2, 2, 6, 2, 0.5]], seats: 'bench', bar: [[2.6, 3.45, -PI / 2], [3.4, 3.45, -PI / 2], [5.5, 3.45, -PI / 2], [6.4, 3.45, -PI / 2]] },
    greenhall: { kind: 'hall', ceil: 1.9, beam: 'carved', lower: [[6, 2, 10, 2, 0.46]], seats: 'chair' },
    lyra_house: { kind: 'home', ceil: 1.3, beam: 'joist', seats: 'none' },
    orla_house: { kind: 'home', ceil: 1.3, beam: 'joist', seats: 'none' },
    p30_carders: { kind: 'home', ceil: 1.25, beam: 'joist', seats: 'none' },
    p46_house: { kind: 'home', ceil: 1.5, beam: 'lime', seats: 'none' },
    p46_room: { kind: 'home', ceil: 1.3, beam: 'lime', seats: 'none' },
    p29_cottage: { kind: 'shut', ceil: 1.25, beam: 'joist', seats: 'none' },
    p29_bakery: { kind: 'shop', ceil: 1.35, beam: 'smoke', fill: 'loaves', seats: 'none' },
    p29_chandler: { kind: 'shop', ceil: 1.35, beam: 'plain', fill: 'candles', seats: 'none' },
    surgery: { kind: 'shop', ceil: 1.35, beam: 'lime', fill: 'bottles', seats: 'none' },
    tannery: { kind: 'work', ceil: 1.65, beam: 'rafter', fill: 'jars', seats: 'none' },
    mill: { kind: 'work', ceil: 1.8, beam: 'rafter', seats: 'none' },
    watchhouse: { kind: 'work', ceil: 1.3, beam: 'plain', seats: 'stool' },
    chapel: { kind: 'chapel', ceil: 2.0, beam: null, seats: 'none' },
    lib_conservatory: { kind: 'library', ceil: 1.6, beam: 'plain', seats: 'chair' },
    lib_bonded: { kind: 'library', ceil: 1.5, beam: 'rafter', seats: 'chair' },
    p29_barn: { kind: 'barn', ceil: 2.2, beam: 'rafter', seats: 'stool' },
    p22_bellwether: { kind: 'inn', ceil: 1.3, beam: 'black', seats: 'bench', bar: [[3.4, 3.0, PI], [3.5, 3.9, PI]] },
    p29_farmhouse: { kind: 'home', ceil: 1.3, beam: 'joist', seats: 'bench', household: true },
    p151_cot_cob: { kind: 'home', ceil: 1.25, beam: 'joist', seats: 'bench', household: true },
    p151_cot_hay: { kind: 'home', ceil: 1.25, beam: 'joist', seats: 'bench', household: true },
    p151_cot_yeo: { kind: 'home', ceil: 1.25, beam: 'joist', seats: 'bench', household: true },
    greenroot_chapel: { kind: 'chapel', ceil: null, beam: null, seats: 'none' },
    // Phase 161: Whisper-Grove (Book One, Part Three). Its people are Hollows: they "walk their loop, or wash their plate,
    // or set their table" (MS 4157) and never sit down to eat. 'still': the rooms as the night left them, under three
    // years of dust, laid and never used; no fire lit, no one at table. The Malting's clerks and the Cordon's troopers
    // are living, and sit at their work. (The Cloister's and the Malting's ceilings are Phase 137's.)
    cloister: { kind: 'still', ceil: null, beam: null, seats: 'none', grove: true },
    malting: { kind: 'hall', ceil: null, beam: null, seats: 'chair', grove: true },
    lib_moot: { kind: 'still', ceil: 1.7, beam: 'plain', seats: 'none', grove: true },
    p31_gallery: { kind: 'still', ceil: 1.3, beam: 'joist', seats: 'none', grove: true },
    p31_cellar: { kind: 'work', ceil: 1.15, beam: 'joist', seats: 'none', grove: true },
    p31_wick: { kind: 'still', ceil: 1.3, beam: 'joist', seats: 'none', grove: true },
    p31_renn: { kind: 'still', ceil: 1.3, beam: 'joist', seats: 'none', grove: true },
    p146_hut: { kind: 'work', ceil: 1.2, beam: 'plain', seats: 'none', grove: true },
    p59_hall: { kind: 'hall', ceil: null, beam: null, seats: 'none' },
  };

  // ---------------------------------------------------------------- colours and materials
  // mat: 0 wood (grain), 1 cloth, 2 plain, 3 glowing, 4 iron, 5 straw, 6 stone, 7 paper
  const C = {
    oak: [0.44, 0.31, 0.19], oakDark: [0.3, 0.21, 0.13], scrubbed: [0.66, 0.56, 0.41], black: [0.12, 0.095, 0.075], smoke: [0.2, 0.15, 0.11],
    cherry: [0.5, 0.25, 0.15], lime: [0.82, 0.79, 0.7], carved: [0.27, 0.18, 0.11], carvedLit: [0.42, 0.3, 0.18], pine: [0.62, 0.5, 0.33],
    felt: [0.29, 0.34, 0.25], linen: [0.86, 0.83, 0.74], ticking: [0.74, 0.7, 0.6], straw: [0.78, 0.67, 0.4], iron: [0.2, 0.2, 0.22],
    leather: [0.3, 0.19, 0.11], clay: [0.6, 0.38, 0.24], glaze: [0.42, 0.5, 0.48], tallow: [0.9, 0.86, 0.7], flame: [1.0, 0.78, 0.4],
    hush: [0.95, 0.85, 0.55], bread: [0.72, 0.48, 0.24], breadDark: [0.52, 0.32, 0.15], glassG: [0.3, 0.45, 0.3], glassB: [0.42, 0.28, 0.16],
    seal: [0.55, 0.78, 0.6], slate: [0.24, 0.26, 0.28], chalk: [0.88, 0.88, 0.84], reed: [0.74, 0.66, 0.42], herb: [0.4, 0.46, 0.26],
    herbDry: [0.55, 0.5, 0.3], root: [0.82, 0.8, 0.66], skin: [0.8, 0.62, 0.5], hair: [0.3, 0.22, 0.15], hide: [0.6, 0.48, 0.36],
    stone: [0.5, 0.48, 0.44], pewter: [0.6, 0.6, 0.6], water: [0.4, 0.5, 0.55],
  };
  const BLANKETS = [[0.55, 0.22, 0.18], [0.7, 0.63, 0.48], [0.38, 0.42, 0.5], [0.42, 0.48, 0.32], [0.6, 0.45, 0.3]];
  const SPINES = [[0.45, 0.15, 0.12], [0.2, 0.28, 0.2], [0.18, 0.2, 0.32], [0.5, 0.38, 0.2], [0.3, 0.2, 0.14], [0.6, 0.55, 0.42], [0.25, 0.12, 0.1]];
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // ---------------------------------------------------------------- the mesh: boxes
  // 12 floats a vertex: x, y, z (game units), nx, ny, nz, r, g, b, mat, u, v
  function Mesh() { this.a = []; this.n = 0; }
  Mesh.prototype.quad = function (p0, p1, p2, p3, n, col, mat, uv) {
    const a = this.a, P = [p0, p1, p2, p0, p2, p3], U = [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]];
    for (let i = 0; i < 6; i++) a.push(P[i][0], P[i][1], P[i][2], n[0], n[1], n[2], col[0], col[1], col[2], mat, U[i][0], U[i][1]);
    this.n += 6;
  };
  // an axis-aligned box; o.top / o.bottom false to leave a face out; o.tint: the top a shade lighter (worn)
  Mesh.prototype.box = function (x0, y0, z0, x1, y1, z1, col, mat, o) {
    if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0]; if (z1 < z0) [z0, z1] = [z1, z0];
    o = o || {}; mat = mat == null ? 0 : mat;
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2;
    // texture coordinates: u along the box's long axis where the face has it, v across
    const uvf = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const top = o.topCol || col, side = col;
    if (o.top !== false) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], top, mat, L === 1 ? uvf(y0, y0, x0, x1).map((p, i) => [[y0, x0], [y0, x1], [y1, x1], [y1, x0]][i]) : uvf(x0, x1, y0, y1));
    if (o.bottom === true || (o.bottom !== false && z0 > 0.004)) this.quad([x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [0, 0, -1], mul(side, 0.7), mat, uvf(x0, x1, y0, y1));
    const uz = (h0, h1) => (L === 2 ? [[z0, h0], [z0, h1], [z1, h1], [z1, h0]] : uvf(h0, h1, z0, z1));
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], side, mat, uz(x0, x1));
    this.quad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, 1, 0], side, mat, uz(x1, x0));
    this.quad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], side, mat, uz(y1, y0));
    this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0], side, mat, uz(y0, y1));
    return this;
  };
  // a box given by its centre and half-sizes, turned so its length runs along x (ax 0) or y (ax 1)
  Mesh.prototype.cbox = function (cx, cy, z0, hl, hw, z1, ax, col, mat, o) {
    return ax ? this.box(cx - hw, cy - hl, z0, cx + hw, cy + hl, z1, col, mat, o) : this.box(cx - hl, cy - hw, z0, cx + hl, cy + hw, z1, col, mat, o);
  };
  Mesh.prototype.f32 = function () { return new Float32Array(this.a); };

  // a point `a` along the piece's length and `b` across it (ax 0: length along x)
  const P2 = (p, a, b) => (p.ax ? [p.x + b, p.y + a] : [p.x + a, p.y + b]);

  // ---------------------------------------------------------------- the pieces
  // Each piece: { t, x, y, ax, len, wid, side (the wall side, +1/-1 across), ... }. draw(M, p, room) adds its boxes.
  const DRAW = {
    table(M, p, R) {
      const hl = p.len / 2, hw = p.wid / 2, h = p.h || 0.42, wood = p.col || (R.kind === 'home' || R.kind === 'barn' ? C.scrubbed : C.oak), z = p.z0 || 0;
      const topCol = mul(wood, 1.08);
      if (p.felt) {   // the felt: over the top and hanging a little at every edge
        M.cbox(p.x, p.y, z + h - 0.055, hl + 0.025, hw + 0.025, z + h + 0.008, p.ax, C.felt, 1);
        M.cbox(p.x, p.y, z + h - 0.04, hl, hw, z + h - 0.005, p.ax, wood, 0, { top: false });
      } else M.cbox(p.x, p.y, z + h - 0.035, hl, hw, z + h, p.ax, wood, 0, { topCol });
      for (const sa of [-1, 1]) for (const sb of [-1, 1]) { const [lx, ly] = P2(p, sa * (hl - 0.07), sb * (hw - 0.06)); M.box(lx - 0.025, ly - 0.025, z, lx + 0.025, ly + 0.025, z + h - 0.035, mul(wood, 0.85), 0); }
      // the aprons under the top, and a stretcher low down along the length
      M.cbox(p.x, p.y + (p.ax ? 0 : 0), z + h - 0.09, hl - 0.07, hw - 0.055, z + h - 0.035, p.ax, mul(wood, 0.78), 0, { top: false });
      for (const sb of [-1, 1]) { const [sx, sy] = P2(p, 0, sb * (hw - 0.06)); M.cbox(sx, sy, z + 0.06, hl - 0.08, 0.012, z + 0.085, p.ax, mul(wood, 0.8), 0); }
    },
    bench(M, p) {
      const hl = p.len / 2, h = p.h || 0.25, wood = p.col || C.oak;
      M.cbox(p.x, p.y, h - 0.03, hl, 0.085, h, p.ax, mul(wood, 1.05), 0);
      for (const sa of [-1, 1]) { const [lx, ly] = P2(p, sa * (hl - 0.09), 0); M.cbox(lx, ly, 0, 0.02, 0.07, h - 0.03, p.ax, mul(wood, 0.85), 0); }
      M.cbox(p.x, p.y, h - 0.07, hl - 0.1, 0.012, h - 0.03, p.ax, mul(wood, 0.75), 0, { top: false });
    },
    settle(M, p) {   // a bench with a high back on its wall side and arms at the ends
      const hl = p.len / 2, h = 0.25, wood = p.col || C.oakDark, s = p.side || 1;
      M.cbox(p.x, p.y, h - 0.035, hl, 0.11, h, p.ax, mul(wood, 1.12), 0);
      M.cbox(p.x, p.y, 0, hl - 0.02, 0.1, h - 0.035, p.ax, mul(wood, 0.8), 0);   // the box seat, closed to the floor
      const [bx, by] = P2(p, 0, s * 0.105); M.cbox(bx, by, h, hl, 0.025, 0.66, p.ax, wood, 0);
      for (const sa of [-1, 1]) { const [ax, ay] = P2(p, sa * (hl - 0.02), 0); M.cbox(ax, ay, h, 0.02, 0.11, h + 0.14, p.ax, wood, 0); }
    },
    stool(M, p) {
      const h = p.h || 0.27, wood = p.col || C.oak;
      M.box(p.x - 0.085, p.y - 0.085, h - 0.03, p.x + 0.085, p.y + 0.085, h, mul(wood, 1.05), 0);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.box(p.x + a * 0.06 - 0.014, p.y + b * 0.06 - 0.014, 0, p.x + a * 0.06 + 0.014, p.y + b * 0.06 + 0.014, h - 0.03, mul(wood, 0.82), 0);
      M.box(p.x - 0.06, p.y - 0.008, 0.08, p.x + 0.06, p.y + 0.008, 0.1, mul(wood, 0.75), 0);
    },
    chair(M, p) {   // p.f: the way the sitter faces (0, PI/2, PI, -PI/2)
      const h = 0.25, wood = p.col || C.oak, fx = Math.round(Math.cos(p.f)), fy = Math.round(Math.sin(p.f)), w = p.high ? 0.13 : 0.11;
      M.box(p.x - w, p.y - w, h - 0.03, p.x + w, p.y + w, h, mul(wood, 1.06), 0);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const back = (a === -fx && fx) || (b === -fy && fy), top = back ? (p.high ? 0.86 : 0.58) : h - 0.03;
        M.box(p.x + a * (w - 0.02) - 0.016, p.y + b * (w - 0.02) - 0.016, 0, p.x + a * (w - 0.02) + 0.016, p.y + b * (w - 0.02) + 0.016, top, mul(wood, 0.85), 0);
      }
      // the back: rails (a high carved back for a great chair)
      const bx = p.x - fx * (w - 0.02), by = p.y - fy * (w - 0.02);
      const rails = p.high ? [0.42, 0.58, 0.74, 0.84] : [0.4, 0.5, 0.56];
      for (const z of rails) { if (fx) M.box(bx - 0.012, p.y - w, z - 0.025, bx + 0.012, p.y + w, z, wood, 0); else M.box(p.x - w, by - 0.012, z - 0.025, p.x + w, by + 0.012, z, wood, 0); }
      if (p.high) { if (fx) M.box(bx - 0.01, p.y - w + 0.02, 0.3, bx + 0.01, p.y + w - 0.02, 0.82, mul(wood, 0.8), 0); else M.box(p.x - w + 0.02, by - 0.01, 0.3, p.x + w - 0.02, by + 0.01, 0.82, mul(wood, 0.8), 0); }
      if (p.cushion) { const c = p.cushion; M.box(p.x - w + 0.015, p.y - w + 0.015, h, p.x + w - 0.015, p.y + w - 0.015, h + 0.03, c, 1); M.box(p.x - 0.04, p.y - 0.04, h + 0.02, p.x + 0.04, p.y + 0.04, h + 0.031, mul(c, 0.72), 1); }   // (dented)
    },
    bed(M, p) {   // p.side: the head's wall; p.cot: a child's size
      const hl = (p.cot ? 0.36 : 0.56), hw = (p.cot ? 0.2 : 0.29), wood = C.oak, s = p.side || 1, h = p.cot ? 0.16 : 0.2;
      const col = BLANKETS[Math.floor(hash(p.x * 10, p.y * 10, 3) * BLANKETS.length)];
      M.cbox(p.x, p.y, 0.06, hl, hw, 0.12, p.ax, mul(wood, 0.9), 0);
      for (const sa of [-1, 1]) for (const sb of [-1, 1]) { const [lx, ly] = P2(p, sa * (hl - 0.03), sb * (hw - 0.03)); M.box(lx - 0.025, ly - 0.025, 0, lx + 0.025, ly + 0.025, 0.12, mul(wood, 0.8), 0); }
      M.cbox(p.x, p.y, 0.12, hl - 0.02, hw - 0.02, h, p.ax, C.ticking, 1);                         // the straw tick
      const [qx, qy] = P2(p, -s * 0.1, 0); M.cbox(qx, qy, h, hl - 0.12, hw + 0.005, h + 0.025, p.ax, col, 1, { bottom: false });   // the quilt, over the foot
      const [px, py] = P2(p, s * (hl - 0.13), 0); M.cbox(px, py, h, 0.07, hw - 0.06, h + 0.05, p.ax, C.linen, 1);             // the pillow
      const [hx, hy] = P2(p, s * (hl + 0.005), 0); M.cbox(hx, hy, 0, 0.02, hw + 0.01, p.cot ? 0.3 : 0.42, p.ax, wood, 0);      // the head-board
      const [fx, fy] = P2(p, -s * (hl + 0.005), 0); M.cbox(fx, fy, 0, 0.02, hw + 0.01, p.cot ? 0.24 : 0.26, p.ax, wood, 0);    // the foot-board
      if (p.sleeper) {   // a sleeper: a long hump under the quilt, a head on the pillow
        const [bx, by] = P2(p, -s * 0.05, 0); M.cbox(bx, by, h + 0.02, hl - 0.22, 0.1, h + 0.085, p.ax, mul(col, 0.92), 1);
        const [kx, ky] = P2(p, s * (hl - 0.15), 0); M.cbox(kx, ky, h + 0.04, 0.05, 0.045, h + 0.11, p.ax, C.skin, 2); M.cbox(kx + (p.ax ? 0 : s * 0.02), ky + (p.ax ? s * 0.02 : 0), h + 0.07, 0.045, 0.05, h + 0.12, p.ax, C.hair, 2);
      }
    },
    shelf(M, p, R) {   // standing shelves against the wall: p.fill says what is on them
      const hl = p.len / 2, d = p.deep || 0.11, s = p.side || 1, H = p.h || (R.kind === 'library' ? 0.95 : 0.82), wood = p.col || C.oakDark;
      const [cx, cy] = P2(p, 0, 0);
      M.cbox(cx, cy, 0, hl, d, 0.04, p.ax, mul(wood, 0.8), 0);                     // plinth
      const [bx, by] = P2(p, 0, s * (d - 0.01)); M.cbox(bx, by, 0, hl, 0.01, H, p.ax, mul(wood, 0.7), 0);   // back
      for (const sa of [-1, 1]) { const [ex, ey] = P2(p, sa * hl, 0); M.cbox(ex, ey, 0, 0.015, d, H, p.ax, wood, 0); }
      const n = Math.max(3, Math.round(H / 0.2)), step = (H - 0.06) / n;
      for (let i = 0; i <= n; i++) { const z = 0.04 + i * step; M.cbox(cx, cy, z - 0.015, hl, d, z, p.ax, wood, 0); if (i < n) fillShelf(M, p, z, step - 0.02, hl - 0.02, d, i); }
    },
    wallshelf(M, p) {   // one board on brackets, on the wall (Lyra's: the notebooks over the settle)
      const hl = p.len / 2, s = p.side || 1, z = p.z || 0.62;
      const [cx, cy] = P2(p, 0, 0); M.cbox(cx, cy, z - 0.018, hl, 0.07, z, p.ax, C.oakDark, 0);
      for (const sa of [-1, 1]) { const [ex, ey] = P2(p, sa * (hl - 0.06), s * 0.04); M.cbox(ex, ey, z - 0.08, 0.012, 0.03, z - 0.018, p.ax, C.oakDark, 0); }
      fillShelf(M, p, z, 0.11, hl - 0.03, 0.06, 0);
    },
    desk(M, p) {
      DRAW.table(M, Object.assign({}, p, { col: C.cherry }), { kind: 'hall' });
      const [dx, dy] = P2(p, p.len / 2 - 0.16, 0); M.cbox(dx, dy, 0.04, 0.13, p.wid / 2 - 0.04, 0.38, p.ax, mul(C.cherry, 0.85), 0);
      for (const z of [0.12, 0.22, 0.32]) { const [kx, ky] = P2(p, p.len / 2 - 0.16, -(p.wid / 2 - 0.04)); M.cbox(kx, ky, z - 0.01, 0.02, 0.006, z + 0.01, p.ax, C.pewter, 4); }
    },
    barrel(M, p) {
      const r = p.r || 0.14, h = p.h || 0.32, col = p.col || C.oak;
      // a barrel of staves: three overlapping boxes make its round, two iron hoops
      M.box(p.x - r, p.y - r * 0.62, 0, p.x + r, p.y + r * 0.62, h, col, 0); M.box(p.x - r * 0.62, p.y - r, 0, p.x + r * 0.62, p.y + r, h, col, 0);
      M.box(p.x - r * 0.88, p.y - r * 0.88, 0.02, p.x + r * 0.88, p.y + r * 0.88, h - 0.005, mul(col, 1.08), 0);
      for (const z of [0.06, h - 0.06]) M.box(p.x - r - 0.004, p.y - r * 0.62 - 0.004, z - 0.012, p.x + r + 0.004, p.y + r * 0.62 + 0.004, z + 0.012, C.iron, 4, { top: false });
    },
    rug(M, p) {
      const hl = p.len / 2, hw = p.wid / 2, col = p.col || [0.5, 0.3, 0.2];
      M.cbox(p.x, p.y, 0, hl, hw, 0.006, p.ax, col, 1, { bottom: false });
      for (const sb of [-0.6, 0, 0.6]) { const [sx, sy] = P2(p, 0, sb * hw); M.cbox(sx, sy, 0.006, hl - 0.03, 0.02, 0.008, p.ax, mul(col, 0.65), 1, { bottom: false }); }
    },
    counter(M, p) {   // a board on the cut-down counter cells, overhanging on the room side
      M.box(p.x0 - 0.02, p.y0 - 0.02, p.top, p.x1 + 0.02, p.y1 + 0.08, p.top + 0.035, mul(C.oak, 1.1), 0);
    },
    basin(M, p) {   // a washstand with a basin and a knife beside it
      M.box(p.x - 0.13, p.y - 0.1, 0, p.x + 0.13, p.y + 0.1, 0.36, C.oak, 0);
      M.box(p.x - 0.09, p.y - 0.07, 0.36, p.x + 0.09, p.y + 0.07, 0.41, C.clay, 2);
      M.box(p.x - 0.07, p.y - 0.05, 0.405, p.x + 0.07, p.y + 0.05, 0.411, C.water, 2);
      const kx = p.x + 0.105, ky = p.y; M.box(kx - 0.008, ky - 0.05, 0.36, kx + 0.008, ky + 0.0, 0.367, C.pewter, 4); M.box(kx - 0.01, ky, 0.36, kx + 0.01, ky + 0.04, 0.37, C.leather, 0);
    },
    pegs(M, p) {   // a peg-rail on the wall: p.hang 'pipes' (seven of them) or 'cloak'
      const s = p.side || 1, hl = p.len / 2, z = p.z || 0.7;
      const [rx, ry] = P2(p, 0, s * 0.015); M.cbox(rx, ry, z - 0.03, hl, 0.012, z, p.ax, C.oakDark, 0);
      if (p.hang === 'pipes') for (let i = 0; i < 7; i++) { const a = -hl + 0.05 + i * (p.len - 0.1) / 6, L = 0.1 + i * 0.03; const [qx, qy] = P2(p, a, -s * 0.005); M.cbox(qx, qy, z - 0.03 - L, 0.008, 0.008, z - 0.02, 1 - p.ax, C.reed, 5); }
      else if (p.hang === 'cloak') { const [qx, qy] = P2(p, 0, -s * 0.02); M.cbox(qx, qy, z - 0.42, 0.09, 0.025, z - 0.02, p.ax, p.col || [0.3, 0.27, 0.22], 1); }
    },
    ladder(M, p) {   // leaning on the wall up to a hatch in the ceiling
      const s = p.side || 1, top = p.top || 1.25;
      for (const sa of [-1, 1]) { const [lx, ly] = P2(p, sa * 0.09, 0); M.box(lx - 0.015, ly - 0.015, 0, lx + 0.015, ly + 0.015, top, C.pine, 0); }
      for (let z = 0.15; z < top - 0.05; z += 0.17) { const [rx, ry] = P2(p, 0, 0); M.cbox(rx, ry, z - 0.012, 0.09, 0.012, z, p.ax, C.pine, 0); }
      const [hx, hy] = P2(p, 0, -s * 0.15); M.cbox(hx, hy, top - 0.004, 0.2, 0.22, top + 0.001, p.ax, [0.06, 0.05, 0.04], 2, { top: false, bottom: true });   // the dark of the hatch
    },
    board(M, p) {   // the Boar's black-painted board by the door, in square white capitals
      const s = p.side || 1, [bx, by] = P2(p, 0, s * 0.015);
      M.cbox(bx, by, 0.42, 0.2, 0.012, 0.74, p.ax, [0.07, 0.07, 0.07], 2);
      for (let i = 0; i < 6; i++) { const w = 0.1 + 0.07 * hash(i, 5, 1), [lx, ly] = P2(p, -0.16 + w, s * 0.002); M.cbox(lx, ly, 0.68 - i * 0.045, w, 0.012, 0.69 - i * 0.045, p.ax, C.chalk, 2); }
    },
    dulcimer(M, p) {   // on two iron hooks over the hearth, strings cut
      const s = p.side || 1, z = p.z || 0.86, [bx, by] = P2(p, 0, s * 0.03);
      M.cbox(bx, by, z - 0.09, 0.2, 0.025, z, p.ax, C.cherry, 0);
      for (let i = 0; i < 5; i++) { const [lx, ly] = P2(p, 0.17, s * 0.004); M.cbox(lx, ly, z - 0.08 + i * 0.016, 0.022, 0.03, z - 0.076 + i * 0.016, p.ax, C.pewter, 4); }   // the cut ends, at the pegs
      for (const sa of [-1, 1]) { const [hx, hy] = P2(p, sa * 0.14, s * 0.045); M.box(hx - 0.008, hy - 0.008, z - 0.1, hx + 0.008, hy + 0.008, z - 0.075, C.iron, 4); }
    },
    seal(M, p) {   // the Queen's seal: pale green glass, on the wall behind the Governor's chair
      const s = p.side || 1, [bx, by] = P2(p, 0, s * 0.02);
      M.cbox(bx, by, 0.9, 0.16, 0.012, 1.26, p.ax, mul(C.oakDark, 0.9), 0);
      M.cbox(bx, by - (p.ax ? 0 : s * 0.006), 0.95, 0.12, 0.012, 1.21, p.ax, C.seal, 3);
    },
    hush(M, p) {   // a hush-lamp hung from a beam on a chain
      const z1 = p.z1, z0 = z1 - 0.2;
      M.box(p.x - 0.004, p.y - 0.004, z0 + 0.09, p.x + 0.004, p.y + 0.004, z1, C.iron, 4);
      M.box(p.x - 0.035, p.y - 0.035, z0 + 0.07, p.x + 0.035, p.y + 0.035, z0 + 0.09, C.iron, 4);
      M.box(p.x - 0.028, p.y - 0.028, z0, p.x + 0.028, p.y + 0.028, z0 + 0.07, C.hush, 3);
      M.box(p.x - 0.033, p.y - 0.033, z0 - 0.012, p.x + 0.033, p.y + 0.033, z0, C.iron, 4);
    },
    herbs(M, p) {   // bunches drying from a beam
      for (let i = 0; i < 3; i++) { const x = p.x + (i - 1) * 0.09, c = i % 2 ? C.herbDry : C.herb; M.box(x - 0.003, p.y - 0.003, p.z1 - 0.08, x + 0.003, p.y + 0.003, p.z1, C.linen, 1); M.box(x - 0.025, p.y - 0.025, p.z1 - 0.2, x + 0.025, p.y + 0.025, p.z1 - 0.08, c, 5); }
    },
    candles(M, p) {   // dipped candles hung by their wicks from a rod
      M.box(p.x - 0.25, p.y - 0.008, p.z1 - 0.03, p.x + 0.25, p.y + 0.008, p.z1 - 0.015, C.oakDark, 0);
      for (let i = 0; i < 9; i++) { const x = p.x - 0.22 + i * 0.055, L = 0.12 + 0.03 * (i % 3); M.box(x - 0.008, p.y - 0.008, p.z1 - 0.03 - L, x + 0.008, p.y + 0.008, p.z1 - 0.03, C.tallow, 2); }
    },
    sheet(M, p) {   // a dust sheet over a table, to the floor
      M.cbox(p.x, p.y, 0.43, p.len / 2 + 0.04, p.wid / 2 + 0.04, 0.46, p.ax, C.linen, 1);
      for (const sb of [-1, 1]) { const [sx, sy] = P2(p, 0, sb * (p.wid / 2 + 0.045)); M.cbox(sx, sy, 0.03, p.len / 2 + 0.04, 0.006, 0.45, p.ax, mul(C.linen, 0.9), 1); }
      for (const sa of [-1, 1]) { const [sx, sy] = P2(p, sa * (p.len / 2 + 0.045), 0); M.cbox(sx, sy, 0.03, 0.006, p.wid / 2 + 0.04, 0.45, p.ax, mul(C.linen, 0.86), 1); }
    },
    roots(M, p) {   // the pale web from Orla's chair down through the floor
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + hash(i, 1, 9) * 0.4, L = 0.3 + 0.5 * hash(i, 2, 9); for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6 * L, x = p.x + Math.cos(a) * t, y = p.y + Math.sin(a) * t; M.box(x - 0.018, y - 0.018, 0, x + 0.018, y + 0.018, 0.012 + 0.02 * (1 - k / 6), C.root, 2); } }
      for (const [dx, dy] of [[-0.14, 0], [0.14, 0]]) for (let k = 0; k < 4; k++) M.box(p.x + dx - 0.012, p.y + dy - 0.012 + k * 0.03, 0.25 + k * 0.05, p.x + dx + 0.012, p.y + dy + 0.012 + k * 0.03, 0.3 + k * 0.05, C.herb, 2);   // the shoots along the chair-arms
    },
    post(M, p) {   // the Greenhall's posts, carved bands climbing them
      const z1 = p.z1;
      M.box(p.x - 0.07, p.y - 0.07, 0, p.x + 0.07, p.y + 0.07, z1, C.carved, 0);
      for (let z = 0.15; z < z1 - 0.1; z += 0.16) { const k = Math.floor(z / 0.16) % 3; M.box(p.x - 0.078, p.y - 0.078, z, p.x + 0.078, p.y + 0.078, z + (k === 0 ? 0.03 : 0.018), k === 1 ? C.carvedLit : mul(C.carved, 0.85), 0); }
    },
    item(M, p) { putItem(M, p.k, p.x, p.y, p.z, p.f || 0, p.seed || 0); },
    riser(M, p) {
      const h = p.h || 0.12; M.box(p.x - 0.5, p.y - 0.55, 0, p.x + 0.5, p.y + 0.55, h, C.oak, 0);
      M.box(p.x - 0.07, p.y - 0.008, h, p.x + 0.07, p.y + 0.008, h + 0.002, C.chalk, 2); M.box(p.x - 0.008, p.y - 0.07, h, p.x + 0.008, p.y + 0.07, h + 0.002, C.chalk, 2);
    },
    leaves(M, p) {   // leaf-mould blown in at the door, and dead seedlings (MS 4668)
      for (let i = 0; i < 26; i++) { const a = hash(i, 1, 4) * 6.283, r = 0.2 + 1.3 * hash(i, 2, 4), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7, w = 0.03 + 0.03 * hash(i, 3, 4); M.box(x - w, y - w * 0.7, 0, x + w, y + w * 0.7, 0.004, [[0.5, 0.36, 0.18], [0.36, 0.26, 0.14], [0.6, 0.48, 0.26]][i % 3], 1, { bottom: false }); }
    },
    // the hearth: a stone chimney breast from the floor to the ceiling, the fire in a real opening, the hearthstone,
    // the mantel; a kettle on its hook in a house. p.oven: the bakery's bread oven, brick, its mouth low and arched.
    hearth(M, p) {
      const s = p.side || 1, top = p.top || 1, hl = p.oven ? 0.6 : 0.55, d = 0.34, st = p.oven ? [0.52, 0.3, 0.22] : C.stone, dk = [0.06, 0.045, 0.035];
      const fy = (b) => P2(p, 0, s * b);
      const op = p.oven ? 0.22 : 0.3, oh = p.oven ? 0.3 : 0.42, depth = 0.24;
      // the jambs either side of the opening, the lintel over it, and the breast up to the ceiling
      for (const sa of [-1, 1]) { const [jx, jy] = P2(p, sa * (hl + op) / 2, 0); M.cbox(jx, jy, 0, (hl - op) / 2, d / 2, oh, p.ax, st, 6); }
      M.cbox(p.x, p.y, oh, hl, d / 2, oh + 0.09, p.ax, mul(st, 0.92), 6);
      { const [bx, by] = fy(0.03); M.cbox(bx, by, oh + 0.09, hl - 0.04, d / 2 - 0.03, top, p.ax, st, 6, { top: false }); }
      { const [kx, ky] = fy(d / 2 - (d - depth) / 2); M.cbox(kx, ky, 0, op, (d - depth) / 2, oh, p.ax, dk, 2); }   // the sooty back
      { const [rx, ry] = fy(-d / 2 + depth / 2); M.cbox(rx, ry, oh - 0.01, op, depth / 2, oh, p.ax, dk, 2, { bottom: true }); }   // its roof, sooted
      { const [hx, hy] = fy(-d / 2 - 0.16); M.cbox(hx, hy, 0, hl + 0.06, 0.17, 0.012, p.ax, mul(st, 0.85), 6, { bottom: false }); }   // the hearthstone
      if (!p.oven) { const [mx, my] = fy(-d / 2 - 0.04); M.cbox(mx, my, oh + 0.12, hl + 0.06, 0.07, oh + 0.15, p.ax, C.oakDark, 0); }   // the mantel
      // the fire: two logs, the embers, the flames (they flicker in the shader)
      const [fx0, fy0] = fy(-d / 2 + depth * 0.55);
      M.cbox(fx0, fy0, 0, op * 0.8, 0.05, 0.02, p.ax, [0.9, 0.35, 0.08], 3, { bottom: false });
      for (const sb of [-0.03, 0.03]) { const [lx, ly] = P2(p, 0, s * (-d / 2 + depth * 0.55) + sb); M.cbox(lx, ly, 0.015 + (sb > 0 ? 0.03 : 0), op * 0.7, 0.025, 0.045 + (sb > 0 ? 0.03 : 0), p.ax, [0.16, 0.1, 0.06], 0); }
      // the fire: a glowing bed across the opening, and tongues of flame over it, wide and red at the root, narrowing
      // yellow to the tip, overlapping, of uneven heights and depths (they flicker in the shader)
      if (p.lit !== false) {
        const [gx, gy] = fy(-d / 2 + depth * 0.5); M.cbox(gx, gy, 0.02, op * 0.85, 0.06, 0.05, p.ax, [1.0, 0.45, 0.12], 8);
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * op * 0.17 + (hash(i, 5, 7) - 0.5) * 0.04, hh = (p.oven ? 0.07 : 0.11) + 0.12 * hash(i, 3, 7) * (1 - Math.abs(i - 4) / 6), dd = (hash(i, 9, 7) - 0.5) * 0.09;
          const [qx, qy] = P2(p, a, s * (-d / 2 + depth * 0.5 + dd)), w = 0.045 + 0.03 * hash(i, 4, 7);
          M.cbox(qx, qy, 0.04, w, w * 0.7, 0.04 + hh * 0.5, p.ax, [1.0, 0.38, 0.08], 8);
          M.cbox(qx + 0.004, qy, 0.04 + hh * 0.42, w * 0.66, w * 0.5, 0.04 + hh * 0.8, p.ax, [1.0, 0.6, 0.16], 8);
          M.cbox(qx - 0.004, qy, 0.04 + hh * 0.75, w * 0.32, w * 0.28, 0.04 + hh, p.ax, [1.0, 0.85, 0.42], 8);
        }
      }
      if (p.kettle) { const [kx, ky] = fy(-d / 2 + depth * 0.5); M.box(kx - 0.004, ky - 0.004, oh * 0.55, kx + 0.004, ky + 0.004, oh - 0.01, C.iron, 4); M.box(kx - 0.05, ky - 0.04, oh * 0.33, kx + 0.05, ky + 0.04, oh * 0.55, [0.12, 0.12, 0.13], 4); }
      if (p.mantel) for (let i = 0; i < p.mantel.length; i++) { const [ix, iy] = P2(p, -hl + 0.15 + i * (2 * hl - 0.3) / Math.max(1, p.mantel.length - 1), s * (-d / 2 - 0.04)); putItem(M, p.mantel[i], ix, iy, oh + 0.15, 0, i); }
    },
  };

  // what stands on a shelf
  function fillShelf(M, p, z, h, hl, d, row) {
    const fill = p.fill || 'mixed', seed = hashStr(String(p.x.toFixed(1) + p.y.toFixed(1))) + row * 17;
    let a = -hl + 0.01; let i = 0;
    while (a < hl - 0.02 && i < 80) {
      const r = hash(seed, i, 7), kind = fill === 'mixed' ? ['books', 'jars', 'plates', 'books'][Math.floor(hash(seed, i >> 2, 3) * 4)] : fill;
      let w = 0.03, hh = 0.1, col = C.clay, mat = 2, gap = 0.006;
      if (kind === 'books') { w = 0.018 + 0.016 * r; hh = Math.min(h, 0.08 + 0.05 * hash(seed, i, 2)); col = SPINES[Math.floor(hash(seed, i, 9) * SPINES.length)]; mat = 7; gap = 0.002; if (hash(seed, i, 11) < 0.07) { a += 0.05; i++; continue; } }
      else if (kind === 'jars') { w = 0.05 + 0.02 * r; hh = 0.06 + 0.04 * r; col = r < 0.5 ? C.clay : C.glaze; gap = 0.02; }
      else if (kind === 'bottles') { w = 0.03; hh = 0.09 + 0.04 * r; col = r < 0.5 ? C.glassG : C.glassB; gap = 0.018; }
      else if (kind === 'plates') { w = 0.012; hh = 0.11; col = r < 0.3 ? C.glaze : [0.85, 0.82, 0.74]; gap = 0.035; }
      else if (kind === 'loaves') { w = 0.11; hh = 0.06; col = r < 0.5 ? C.bread : C.breadDark; gap = 0.02; }
      else if (kind === 'candles') { w = 0.02; hh = 0.12 + 0.04 * r; col = C.tallow; gap = 0.012; }
      else if (kind === 'reeds') { w = 0.012; hh = Math.min(h, 0.15); col = C.reed; mat = 5; gap = 0.01; }
      if (a + w > hl) break;
      const dd = kind === 'books' ? d * 0.8 : kind === 'loaves' ? d * 0.75 : Math.min(d * 0.7, w);
      const [cx, cy] = P2(p, a + w / 2, -(p.side || 1) * 0.005);
      M.cbox(cx, cy, z, w / 2, dd, z + Math.min(hh, h), p.ax, col, mat);
      if (kind === 'books' && hash(seed, i, 5) < 0.18) M.cbox(cx, cy, z + Math.min(hh, h) * 0.75, w / 2 + 0.0015, dd + 0.0015, z + Math.min(hh, h) * 0.75 + 0.006, p.ax, [0.7, 0.6, 0.3], 2);   // a gilt band
      a += w + gap; i++;
    }
  }

  // the things on a table in front of someone, or set out on it: f, the way they face (the thing is in front of them)
  function putItem(M, k, x, y, z, f, seed) {
    const fx = Math.cos(f), fy = Math.sin(f);
    if (k === 'mug') { M.box(x - 0.03, y - 0.03, z, x + 0.03, y + 0.03, z + 0.075, C.leather, 1); M.box(x - 0.024, y - 0.024, z + 0.07, x + 0.024, y + 0.024, z + 0.0755, [0.2, 0.12, 0.06], 2); M.box(x + fy * 0.035 - 0.008, y - fx * 0.035 - 0.008, z + 0.02, x + fy * 0.035 + 0.008, y - fx * 0.035 + 0.008, z + 0.06, C.leather, 1); }
    else if (k === 'bowl') { M.box(x - 0.055, y - 0.055, z, x + 0.055, y + 0.055, z + 0.035, C.clay, 2); M.box(x - 0.045, y - 0.045, z + 0.035, x + 0.045, y + 0.045, z + 0.037, [0.55, 0.4, 0.22], 2); M.box(x + fy * 0.08 - 0.05, y - fx * 0.08 - 0.04, z, x + fy * 0.08 + 0.05, y - fx * 0.08 + 0.04, z + 0.04, C.bread, 2); }
    else if (k === 'plate') { M.box(x - 0.06, y - 0.06, z, x + 0.06, y + 0.06, z + 0.01, [0.84, 0.8, 0.72], 2); }
    else if (k === 'book') { M.box(x - 0.07 * Math.abs(fy) - 0.05 * Math.abs(fx), y - 0.07 * Math.abs(fx) - 0.05 * Math.abs(fy), z, x + 0.07 * Math.abs(fy) + 0.05 * Math.abs(fx), y + 0.07 * Math.abs(fx) + 0.05 * Math.abs(fy), z + 0.012, [0.9, 0.86, 0.74], 7); M.box(x - 0.003 * Math.abs(fy) - 0.05 * Math.abs(fx), y - 0.003 * Math.abs(fx) - 0.05 * Math.abs(fy), z + 0.012, x + 0.003 * Math.abs(fy) + 0.05 * Math.abs(fx), y + 0.003 * Math.abs(fx) + 0.05 * Math.abs(fy), z + 0.016, [0.4, 0.3, 0.2], 7); }
    else if (k === 'ledger') { putItem(M, 'book', x, y, z, f, seed); M.box(x + fy * 0.12 - 0.02, y - fx * 0.12 - 0.02, z, x + fy * 0.12 + 0.02, y - fx * 0.12 + 0.02, z + 0.035, [0.1, 0.1, 0.12], 2); M.box(x + fy * 0.12 - 0.003, y - fx * 0.12 - 0.003, z + 0.035, x + fy * 0.12 + 0.003, y - fx * 0.12 + 0.003, z + 0.11, [0.9, 0.9, 0.86], 1); }
    else if (k === 'mending') { M.box(x - 0.08, y - 0.06, z, x + 0.08, y + 0.06, z + 0.02, [0.5, 0.46, 0.6], 1); M.box(x + 0.09, y - 0.03, z, x + 0.13, y + 0.01, z + 0.04, C.straw, 5); }
    else if (k === 'hide') { M.box(x - 0.11, y - 0.08, z, x + 0.11, y + 0.08, z + 0.01, C.hide, 1); }
    else if (k === 'candle') { M.box(x - 0.025, y - 0.025, z, x + 0.025, y + 0.025, z + 0.01, C.pewter, 4); M.box(x - 0.01, y - 0.01, z + 0.01, x + 0.01, y + 0.01, z + 0.07, C.tallow, 2); M.box(x - 0.005, y - 0.005, z + 0.07, x + 0.005, y + 0.005, z + 0.09, C.flame, 3); }
    else if (k === 'jar') { M.box(x - 0.03, y - 0.03, z, x + 0.03, y + 0.03, z + 0.07, C.clay, 2); }
    else if (k === 'cup') { M.box(x - 0.022, y - 0.022, z, x + 0.022, y + 0.022, z + 0.045, C.glaze, 2); }
    else if (k === 'slate') { M.box(x - 0.06, y - 0.045, z, x + 0.06, y + 0.045, z + 0.008, C.slate, 2); }
    else if (k === 'loaf') { M.box(x - 0.06, y - 0.035, z, x + 0.06, y + 0.035, z + 0.04, C.bread, 2); M.box(x - 0.045, y - 0.025, z + 0.04, x + 0.045, y + 0.025, z + 0.05, C.breadDark, 2); }
    else if (k === 'tin') { M.box(x - 0.06, y - 0.04, z, x + 0.06, y + 0.04, z + 0.035, C.iron, 4); M.box(x - 0.058, y - 0.038, z + 0.035, x + 0.058, y + 0.038, z + 0.075, C.bread, 2); }
    else if (k === 'brick') { M.box(x - 0.06, y - 0.035, z, x + 0.06, y + 0.035, z + 0.04, [0.62, 0.55, 0.5], 1); }
    else if (k === 'shoe') { M.box(x - 0.04, y - 0.022, z, x + 0.04, y + 0.022, z + 0.018, C.leather, 1); M.box(x - 0.04, y - 0.02, z + 0.018, x - 0.005, y + 0.02, z + 0.04, C.leather, 1); }
    else if (k === 'stoneloaf') { M.box(x - 0.07, y - 0.04, z, x + 0.07, y + 0.04, z + 0.045, [0.52, 0.52, 0.5], 6); }
    else if (k === 'emptybowl') { M.box(x - 0.05, y - 0.05, z, x + 0.05, y + 0.05, z + 0.03, C.clay, 2); M.box(x + 0.06, y - 0.006, z, x + 0.14, y + 0.006, z + 0.006, C.pewter, 4); }
    else if (k === 'chairback') { M.box(x - 0.12, y - 0.01, z, x + 0.12, y + 0.01, z + 0.2, C.oak, 0); for (const d of [-0.06, 0.06]) M.box(x + d - 0.01, y - 0.05, z, x + d + 0.01, y + 0.05, z + 0.06, C.iron, 4); }
    else if (k === 'papers') { for (let i = 0; i < 4; i++) M.box(x - 0.06 + i * 0.004, y - 0.045, z + i * 0.004, x + 0.06 + i * 0.004, y + 0.045, z + i * 0.004 + 0.004, i % 2 ? [0.86, 0.82, 0.7] : [0.8, 0.76, 0.62], 7); }
  }

  // ---------------------------------------------------------------- reading the room
  const cellBlocked = (m, x, y) => { try { const c = m.get(x | 0, y | 0); return !!c && c.top == null; } catch (e) { return true; } };
  const freeAt = (m, x, y) => !cellBlocked(m, x, y);
  // floor you can walk on: no wall, and no counter either
  // (a room's inner doors open for whoever walks through them; a locked one does not, nor the way out)
  const walkFree = (m, x, y) => { try { const c = m.get(x | 0, y | 0); return !c || (!!c.door && !c.locked && !c.portal); } catch (e) { return false; } };
  // how far open floor runs from (x, y) along (dx, dy), up to `max`
  function run(m, x, y, dx, dy, max) { let t = 0; while (t < max && walkFree(m, x + dx * (t + 0.05), y + dy * (t + 0.05))) t += 0.05; return t; }
  // the nearest wall: [dx, dy, distance]
  function nearestWall(m, x, y) {
    let best = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = run(m, x, y, dx, dy, 3); if (!best || d < best[2]) best = [dx, dy, d]; }
    return best;
  }
  // a piece against the wall nearest (x, y): its length along the wall, `side` towards the wall, its centre `off` from it
  function onWall(m, x, y, off, extra) {
    const [dx, dy, d] = nearestWall(m, x, y);
    const ax = dx ? 1 : 0, side = dx ? dx : dy;
    const px = dx ? x + dx * (d - off) : x, py = dy ? y + dy * (d - off) : y;
    return Object.assign({ x: px, y: py, ax, side }, extra || {});
  }
  const groundAt = (m, x, y) => { try { return (m.lvls || m.smooth) && m.groundAt ? m.groundAt(x, y) : 0; } catch (e) { return 0; } };

  // ---------------------------------------------------------------- furnishing a room
  // map.ceilH and the cut-down cells are put in at build (as Phase 137 does); everything else at load, transient
  const PIECE = new WeakMap();   // a painted thing -> its 3D piece (its picture is not drawn under the 3D renderer)
  function structure(m) {
    const R = ROOMS[m.id]; if (!R) return false;
    if (!on()) { restore(m); return false; }
    if (m._l160s) return false;
    try { if (window.CEIL225) window.CEIL225.undo(m); } catch (e) { /* as it stands */ }
    const orig = { ceilH: m.ceilH ? new Float32Array(m.ceilH) : null, ceilZ: m.ceilZ, ceilEdgeTex: m.ceilEdgeTex, floor: m.floor, cells: [] };
    // a room with one of Phase 14's tall mirrors keeps one ceiling height for the whole room (map.ceilZ): the engine draws
    // a mirror only on a map without relief, and a ceiling that changes cell by cell is relief (Phase 165)
    const mirrored = (() => { try { return typeof PROPS14 !== 'undefined' && PROPS14.MIRRORS.some((q) => q.map === m.id); } catch (e) { return false; } })();
    if (R.ceil && mirrored && !R.shape && !m.ceilH) m.ceilZ = R.ceil;
    else if (R.ceil) {
      if (!m.ceilH) m.setCeil(0, 0, m.w - 1, m.h - 1, R.ceil);
      // the doors keep a doorway's height
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); if (c && (c.door || c.portal)) m.ceilH[y * m.w + x] = 1.06; }
      if (!m.ceilEdgeTex) { const w = m.get(0, 1) || m.get(1, 0); m.ceilEdgeTex = (w && w.tex) || 't_wood'; }
    }
    if (HOOKS.structure) try { HOOKS.structure(m, R); } catch (e) { warnOnce('structure hook', e); }
    if (R.floor) m.floor = R.floor;
    for (const [x0, y0, x1, y1, top] of (R.lower || [])) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = m.get(x, y); if (!c || c.door || c.portal) continue;
      orig.cells.push([x, y, c]); m.set(x, y, Object.assign({}, c, { top }));
    }
    m._l160s = orig;
    return true;
  }
  function restore(m) {
    const o = m && m._l160s; if (!o) return false;
    m.ceilH = o.ceilH; m.ceilZ = o.ceilZ; m.ceilEdgeTex = o.ceilEdgeTex; m.floor = o.floor;
    for (const [x, y, c] of o.cells) m.set(x, y, c);
    delete m._l160s; return true;
  }

  // the pieces of a room: the painted things it already has, made 3D, and what it lacked
  const CONVERT = { table: 'table', p9p_table: 'table', chair: 'chair', bed: 'bed', p29_bed: 'bed', shelf: 'shelf', p9p_pew: 'pew', p46_desk: 'desk', p_barrel: 'barrel', bookpile: 'bookpile', lamp: 'lamp', hearth: 'hearth', p31_coldhearth: 'hearth', p100_table: 'table', bench: 'pew', p31_desk: 'desk' };
  function furnish(m) {
    const R = ROOMS[m.id], pieces = [], ents = m.entities.filter((e) => e && e.kind === 'deco' && !e._p148 && !e.hidden && CONVERT[e.sprite]);
    const room = { id: m.id, kind: R.kind, m };
    const tables = [];
    for (const e of ents) {
      const t = CONVERT[e.sprite]; let p = null;
      if (t === 'table') {
        // the long way is the way with more floor at both ends
        const ex = Math.min(run(m, e.x, e.y, 1, 0, 3), run(m, e.x, e.y, -1, 0, 3)), ey = Math.min(run(m, e.x, e.y, 0, 1, 3), run(m, e.x, e.y, 0, -1, 3));
        const big = e.sprite === 'p9p_table' || /long table/i.test(String(e.label || ''));
        p = { t: 'table', x: e.x, y: e.y, ax: ex >= ey ? 0 : 1, len: big ? 1.5 : (R.kind === 'library' ? 1.2 : 1.05), wid: big ? 0.6 : 0.55, felt: !!R.felt };
        if (R.kind === 'shut') pieces.push(Object.assign({ t: 'sheet' }, p));
        tables.push(p);
      } else if (t === 'chair' && /riser/i.test(String(e.label || ''))) {
        // the Cloister's risers: "oak risers in three tiers", the back row highest, a chalk cross on each (MS 4680)
        p = { t: 'riser', x: e.x, y: e.y };
      } else if (t === 'chair' && /^a bench/i.test(String(e.label || ''))) {
        p = { t: 'bench', x: e.x, y: e.y, ax: 0, len: 1.0 };
      } else if (t === 'chair') {
        const near = tables.concat(ents.filter((o) => CONVERT[o.sprite] === 'table').map((o) => ({ x: o.x, y: o.y }))).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
        let f;
        if (m.id === 'chapel') f = -PI / 2;                                   // the chapel's chairs face the altar step
        else if (near && Math.hypot(near.x - e.x, near.y - e.y) < 1.6) { const a = Math.atan2(near.y - e.y, near.x - e.x); f = Math.round(a / (PI / 2)) * (PI / 2); }
        else { const w = nearestWall(m, e.x, e.y); f = Math.atan2(-w[1], -w[0]); }
        p = { t: 'chair', x: e.x, y: e.y, f, chair: true };
      } else if (t === 'bed') {
        const cot = /cot|pallet|narrow/i.test(String(e.label || '')), w = nearestWall(m, e.x, e.y);
        p = { t: 'bed', x: e.x + w[0] * Math.max(0, w[2] - (cot ? 0.38 : 0.58)), y: e.y + w[1] * Math.max(0, w[2] - (cot ? 0.38 : 0.58)), ax: w[0] ? 0 : 1, side: w[0] || w[1], cot };
        if (cot && /pallet/i.test(String(e.label || ''))) { p.x = e.x; p.y = e.y; }
      } else if (t === 'shelf') {
        const lab = String(e.label || '');
        const fill = /candle/i.test(lab) ? 'candles' : /plates|dresser/i.test(lab) ? 'plates' : /reed/i.test(lab) ? 'reeds' : /book|shelf:|register|returns/i.test(lab) ? 'books' : (R.fill || 'mixed');
        p = onWall(m, e.x, e.y, 0.13, { t: 'shelf', len: R.kind === 'library' ? 1.1 : 0.9, fill, deep: 0.11 });
        if (fill === 'plates') p.h = 0.85;
      } else if (t === 'pew') {
        const ex = Math.min(run(m, e.x, e.y, 1, 0, 2), run(m, e.x, e.y, -1, 0, 2)), ey = Math.min(run(m, e.x, e.y, 0, 1, 2), run(m, e.x, e.y, 0, -1, 2));
        p = { t: 'bench', x: e.x, y: e.y, ax: ex >= ey ? 0 : 1, len: 1.1 };
      } else if (t === 'desk') {
        p = onWall(m, e.x, e.y, 0.3, { t: 'desk', len: 0.9, wid: 0.5 });
      } else if (t === 'barrel') p = { t: 'barrel', x: e.x, y: e.y };
      else if (t === 'hearth') {
        const oven = /oven/i.test(String(e.label || ''));
        p = onWall(m, e.x, e.y, 0.17, { t: 'hearth', oven, lit: (e.sprite !== 'p31_coldhearth' || !!R.stoveLit) && !R.cold && !/\bcold\b|no fire/i.test(String(e.label || '')),   // (Phase 165: a hearth the room's words call cold is cold)
           dusty: e.sprite === 'p31_coldhearth' && !R.stoveLit, kettle: (R.kind === 'home' || e.sprite === 'p31_coldhearth') && !oven, mantel: R.kind === 'home' ? ['jar', 'candle', 'cup'] : R.kind === 'inn' ? ['mug', 'jar', 'mug'] : null });
        if (p && !p.lit && e.sprite === 'hearth' && typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites.p31_coldhearth) { e._l160was = e.sprite; e.sprite = 'p31_coldhearth'; }   // (cold: no fire in its picture, and no firelight)
        p.top = m.ceilAt ? m.ceilAt(p.x | 0, p.y | 0) : 1; p.wall = nearestWall(m, e.x, e.y);
      }
      else if (t === 'lamp') { if (!R.beam) continue; p = { t: 'hush', x: e.x, y: e.y, beam: true }; }
      else if (t === 'bookpile') { p = { t: 'item', k: 'book', x: e.x, y: e.y, z: 0.42, f: PI / 2 }; pieces.push({ t: 'item', k: 'book', x: e.x + 0.15, y: e.y - 0.05, z: 0.42, f: 0 }); pieces.push({ t: 'item', k: 'papers', x: e.x - 0.2, y: e.y + 0.05, z: 0.42 }); }
      if (p) { p.ent = e; pieces.push(p); }
    }
    return { pieces, tables, room };
  }

  // seats at the tables: benches (or stools, or chairs) on the long sides where there is floor, a stool at an end
  function seatTables(m, R, F, extra) {
    const seats = [], add = [];
    const blockers = () => F.pieces.concat(add).filter((p) => p.t !== 'item' && p.t !== 'rug' && p.t !== 'sheet');
    const clearOf = (x, y, r, skip) => walkFree(m, x, y) && walkFree(m, x - r, y) && walkFree(m, x + r, y) && walkFree(m, x, y - r) && walkFree(m, x, y + r)
      && !m.entities.some((e) => e && e.solid && !e.hidden && !PIECE.has(e) && e.kind !== 'item' && !(F.pieces.some((p) => p.ent === e && skip && skip.includes(p))) && e.kind !== 'npc' && Math.hypot(e.x - x, e.y - y) < (e.radius || 0.3) + r)
      && !blockers().some((p) => (!skip || !skip.includes(p)) && p.t !== 'table' && Math.hypot(p.x - x, p.y - y) < r + 0.18);
    for (const T of F.tables) {
      if (R.kind === 'shut') continue;
      const style = R.seats === 'none' ? null : R.seats;
      // chairs already standing at this table are its seats
      const own = F.pieces.filter((p) => p.t === 'chair' && Math.hypot(p.x - T.x, p.y - T.y) < 1.4);
      for (const c of own) seats.push({ x: c.x, y: c.y, f: c.f, table: T, z: 0.25 });
      if (!style || own.length) continue;
      for (const sb of [-1, 1]) {
        const off = T.wid / 2 + 0.2;
        const [bx, by] = P2(T, 0, sb * off);
        const f = Math.atan2(T.y - by, T.x - bx);
        if (style === 'bench' && clearOf(bx - (T.ax ? 0 : T.len * 0.35), by - (T.ax ? T.len * 0.35 : 0), 0.12, [T]) && clearOf(bx + (T.ax ? 0 : T.len * 0.35), by + (T.ax ? T.len * 0.35 : 0), 0.12, [T]) && clearOf(bx, by, 0.12, [T])) {
          const b = { t: 'bench', x: bx, y: by, ax: T.ax, len: T.len * 0.92 }; add.push(b);
          for (const a of [-0.24, 0.24]) { const [sx, sy] = P2(T, a * T.len / 1.05, sb * off); seats.push({ x: sx, y: sy, f, table: T, z: 0.25, on: b }); }
        } else if (clearOf(bx, by, 0.14, [T])) {
          const s = style === 'chair' ? { t: 'chair', x: bx, y: by, f: Math.round(f / (PI / 2)) * (PI / 2) } : { t: 'stool', x: bx, y: by };
          add.push(s); seats.push({ x: bx, y: by, f, table: T, z: s.t === 'chair' ? 0.25 : 0.27, on: s });
        }
      }
      // a stool at the free end (an inn's tables)
      if (R.kind === 'inn') for (const sa of [-1, 1]) {
        const [ex, ey] = P2(T, sa * (T.len / 2 + 0.2), 0);
        if (clearOf(ex, ey, 0.14, [T])) { const s = { t: 'stool', x: ex, y: ey }; add.push(s); seats.push({ x: ex, y: ey, f: Math.atan2(T.y - ey, T.x - ex), table: T, z: 0.27, on: s }); break; }
      }
    }
    for (const p of (extra || [])) if (p.seats) for (const s of p.seats) seats.push(Object.assign({ on: p, z: p.t === 'stool' ? 0.27 : 0.25 }, s));
    return { seats, add };
  }

  // ---------------------------------------------------------------- what each room lacked (by the book, or [PROPOSED])
  // Each returns pieces in that room's own coordinates, and their seats; `S` marks a seat on a piece.
  function handPieces(m, F) {
    const id = m.id, out = [], R = ROOMS[id];
    const seat = (p, list) => { p.seats = list; return p; };
    if (id === 'tavern') {
      // the corner settle (Vane's, MS 1382) and the settles either side of the hearth, where the old men sit
      out.push(seat({ t: 'settle', x: 13.4, y: 10.78, ax: 0, len: 1.6, side: 1, label: TX.settle }, [{ x: 12.9, y: 10.66, f: -PI / 2, role: 'hearth' }, { x: 13.9, y: 10.66, f: -PI / 2 }]));
      out.push(seat({ t: 'settle', x: 14.6, y: 5.25, ax: 0, len: 1.3, side: -1, label: TX.settle }, [{ x: 14.25, y: 5.37, f: PI / 2, role: 'hearth' }, { x: 15.0, y: 5.37, f: PI / 2, role: 'hearth' }]));
      out.push(seat({ t: 'settle', x: 14.6, y: 7.75, ax: 0, len: 1.3, side: 1, label: TX.settle }, [{ x: 14.25, y: 7.63, f: -PI / 2, role: 'hearth' }, { x: 15.0, y: 7.63, f: -PI / 2 }]));
      out.push(seat({ t: 'settle', x: 1.22, y: 7.4, ax: 1, len: 1.4, side: -1, label: TX.settle }, [{ x: 1.34, y: 7.0, f: 0 }, { x: 1.34, y: 7.8, f: 0 }]));
      out.push({ t: 'board', x: 10.2, y: 10.985, ax: 0, side: 1, label: TX.board });
      out.push({ t: 'dulcimer', x: 15.6, y: 6.5, ax: 1, side: 1, z: 0.98, label: TX.dulcimer });
      out.push({ t: 'counter', x0: 2, y0: 2, x1: 7, y1: 3, top: 0.5 });
      for (const [x, k] of [[2.6, 'mug'], [3.1, 'mug'], [5.8, 'mug'], [6.4, 'jar']]) out.push({ t: 'item', k, x, y: 2.9, z: 0.535, f: PI / 2 });
    } else if (id === 'greenhall') {
      out.push({ t: 'counter', x0: 6, y0: 2, x1: 11, y1: 3, top: 0.46 });
      out.push({ t: 'chair', x: 8.5, y: 1.4, f: PI / 2, high: true, col: C.carved, label: TX.govChair });
      out.push({ t: 'seal', x: 8.5, y: 1.0, ax: 0, side: -1, label: TX.seal });
      for (const [x, k] of [[7.0, 'papers'], [7.5, 'ledger'], [9.9, 'papers'], [10.3, 'candle']]) out.push({ t: 'item', k, x, y: 2.7, z: 0.495, f: -PI / 2 });
      // the petitioners' benches along the south wall, either side of the door
      out.push(seat({ t: 'bench', x: 4.2, y: 10.7, ax: 0, len: 2.2, label: TX.bench }, [{ x: 3.5, y: 10.7, f: -PI / 2 }, { x: 4.3, y: 10.7, f: -PI / 2 }, { x: 5.1, y: 10.7, f: -PI / 2 }]));
      out.push(seat({ t: 'bench', x: 12.8, y: 10.7, ax: 0, len: 2.2, label: TX.bench }, [{ x: 12.1, y: 10.7, f: -PI / 2 }, { x: 12.9, y: 10.7, f: -PI / 2 }, { x: 13.7, y: 10.7, f: -PI / 2 }]));
    } else if (id === 'lyra_house') {
      // the settle under the shelf of notebooks; her father's chair by the hearth, and hers; the pipes by the door; the loft
      out.push({ t: 'settle', x: 3.0, y: 1.22, ax: 0, len: 1.5, side: -1, label: TX.settle });
      out.push({ t: 'wallshelf', x: 3.0, y: 1.06, ax: 0, side: -1, len: 1.4, z: 0.72, fill: 'books' });
      out.push({ t: 'chair', x: 2.1, y: 3.6, f: PI, cushion: [0.55, 0.34, 0.24], label: TX.fatherChair });
      out.push({ t: 'chair', x: 2.1, y: 5.4, f: PI, cushion: [0.4, 0.42, 0.5] });
      out.push({ t: 'rug', x: 1.75, y: 4.5, ax: 1, len: 1.1, wid: 0.5, col: [0.48, 0.3, 0.22] });
      out.push({ t: 'pegs', x: 7.4, y: 7.985, ax: 0, side: 1, len: 0.7, z: 0.74, hang: 'pipes', label: TX.pipes });
      out.push({ t: 'pegs', x: 5.2, y: 7.985, ax: 0, side: 1, len: 0.5, z: 0.74, hang: 'cloak', col: [0.32, 0.3, 0.26] });
      out.push({ t: 'ladder', x: 10.85, y: 5.6, ax: 1, side: 1, top: 1.3, label: TX.ladder });
      for (const [x, y, k] of [[6.3, 3.95, 'cup'], [6.6, 4.1, 'jar'], [6.85, 3.9, 'slate'], [6.2, 4.15, 'candle']]) out.push({ t: 'item', k, x, y, z: 0.42 });
      out.push({ t: 'basin', x: 9.6, y: 7.75, label: TX.basin });
    } else if (id === 'orla_house') {
      out.push({ t: 'roots', x: 4.5, y: 3.0, label: TX.roots });
      out.push({ t: 'table', x: 6.3, y: 4.8, ax: 0, len: 0.8, wid: 0.5 });
      for (const [x, y, k] of [[6.1, 4.75, 'cup'], [6.5, 4.85, 'jar']]) out.push({ t: 'item', k, x, y, z: 0.42 });
      out.push({ t: 'rug', x: 1.8, y: 2.5, ax: 1, len: 1.0, wid: 0.5, col: [0.42, 0.38, 0.3] });
      out.push(onWall(m, 8.4, 4.0, 0.13, { t: 'shelf', len: 0.8, fill: 'jars' }));
      out.push({ t: 'basin', x: 1.6, y: 6.7, label: TX.basin });
    } else if (id === 'p30_carders') {
      out.push({ t: 'rug', x: 1.6, y: 2.3, ax: 0, len: 1.0, wid: 0.5, col: [0.5, 0.36, 0.24] });
      out.push({ t: 'item', k: 'brick', x: 1.7, y: 2.4, z: 0.006, label: TX.brick });
      out.push({ t: 'table', x: 4.8, y: 4.6, ax: 1, len: 0.8, wid: 0.5 });
      out.push({ t: 'basin', x: 5.6, y: 5.75, label: TX.basin });
    } else if (id === 'p46_house') {
      out.push({ t: 'rug', x: 13.6, y: 3.4, ax: 0, len: 1.4, wid: 0.7, col: [0.45, 0.22, 0.2] });
      for (const [x, y, k] of [[10.5, 4.5, 'plate'], [10.2, 4.45, 'cup'], [10.9, 4.6, 'candle']]) out.push({ t: 'item', k, x, y, z: 0.42 });
      for (const [x, y, k] of [[1.9, 2.0, 'papers'], [2.2, 2.1, 'ledger']]) out.push({ t: 'item', k, x, y, z: 0.42, f: 0 });
    } else if (id === 'p46_room') {
      out.push({ t: 'rug', x: 4.5, y: 3.5, ax: 0, len: 1.2, wid: 0.6, col: [0.36, 0.38, 0.44] });
      out.push({ t: 'basin', x: 1.6, y: 5.7, label: TX.basin });
    } else if (id === 'p29_bakery') {
      // the loaves "rising past their tins" (MS 308): tins on the table; loaves on a rack; the peel by the oven
      for (const [x, y] of [[3.2, 4.1], [3.6, 4.3], [3.9, 4.05]]) out.push({ t: 'item', k: 'tin', x, y, z: 0.42 });
      out.push(onWall(m, 5.5, 1.4, 0.13, { t: 'shelf', len: 1.0, fill: 'loaves' }));
      out.push({ t: 'basin', x: 1.5, y: 3.4, label: TX.basin });
    } else if (id === 'p29_chandler') {
      for (const [x, y] of [[3.2, 2.0], [3.2, 5.0], [5.2, 4.6]]) out.push({ t: 'candles', x, y, beam: true });
      for (const [x, y, k] of [[4.3, 3.35, 'candle'], [4.7, 3.45, 'candle']]) out.push({ t: 'item', k, x, y, z: 0.42 });
    } else if (id === 'surgery') {
      for (const [x, y, k] of [[5.2, 6.45, 'papers'], [5.55, 6.55, 'ledger'], [5.9, 6.4, 'jar']]) out.push({ t: 'item', k, x, y, z: 0.42, f: PI / 2 });
      out.push(onWall(m, 1.5, 7.4, 0.13, { t: 'shelf', len: 0.9, fill: 'bottles' }));
      out.push({ t: 'basin', x: 9.6, y: 4.0, label: TX.basin });
      out.push(seat({ t: 'stool', x: 3.4, y: 6.6 }, [{ x: 3.4, y: 6.6, f: 0, role: 'wait' }]));
    } else if (id === 'tannery') {
      out.push(seat({ t: 'stool', x: 7.5, y: 4.6 }, [{ x: 7.5, y: 4.6, f: PI / 2, role: 'work', item: 'hide', itemZ: 0.0 }]));
      out.push({ t: 'table', x: 7.5, y: 5.25, ax: 0, len: 0.9, wid: 0.45, h: 0.36 });
      out.push({ t: 'item', k: 'hide', x: 7.5, y: 5.25, z: 0.36 });
    } else if (id === 'watchhouse') {
      out.push({ t: 'table', x: 6.0, y: 5.0, ax: 0, len: 1.0, wid: 0.55 });
      for (const [x, y, k] of [[5.8, 4.9, 'ledger'], [6.3, 5.05, 'candle']]) out.push({ t: 'item', k, x, y, z: 0.42, f: PI / 2 });
    } else if (id === 'lib_conservatory' || id === 'lib_bonded') {
      for (const T of F.tables) out.push({ t: 'item', k: 'candle', x: T.x + 0.38, y: T.y - 0.1, z: 0.42 });
    } else if (id === 'p29_barn') {
      for (const [x, y, k] of [[5.8, 4.45, 'ledger'], [6.3, 4.55, 'mug']]) out.push({ t: 'item', k, x, y, z: 0.42, f: PI / 2 });
    } else if (id === 'p22_bellwether') {
      out.push(seat({ t: 'settle', x: 11.2, y: 3.3, ax: 1, len: 1.2, side: 1, label: TX.settle }, [{ x: 11.08, y: 2.95, f: PI }, { x: 11.08, y: 3.65, f: PI }]));
      for (const [x, k] of [[2.2, 'mug'], [3.0, 'mug']]) out.push({ t: 'item', k, x, y: 2.7, z: 0.42 });
    } else if (id === 'cloister') {
      // the risers: the row nearest the Aegis is the highest
      const rs = F.pieces.filter((q) => q.t === 'riser');
      // the game has two rows; the book three: the third behind the others, where there is floor
      { const y0 = Math.min(...rs.map((q) => q.y)), xs = rs.filter((q) => Math.abs(q.y - y0) < 0.05).map((q) => q.x); for (const x of xs) if (freeAt(m, x, y0 - 1.1)) { const q = { t: 'riser', x, y: y0 - 1.1 }; rs.push(q); out.push(q); } }
      const ys = [...new Set(rs.map((q) => +q.y.toFixed(1)))].sort((a, b) => a - b);
      for (const q of rs) q.h = 0.08 + 0.09 * (ys.length - 1 - ys.indexOf(+q.y.toFixed(1)));
      if (rs.length) { const q = rs[(rs.length / 2) | 0]; out.push({ t: 'item', k: 'shoe', x: q.x + 0.35, y: Math.max(...ys) + 0.75, z: 0, f: 0.4 }); }
      out.push({ t: 'leaves', x: m.spawn.x, y: m.spawn.y + 0.2 });
    } else if (id === 'p31_wick') {
      // "A table laid for four, under three years of dust: four plates, four cups, a loaf gone to grey stone"; one plate
      // gone (the blue one, which he carries to the plaza)
      const T = F.tables.find((q) => q.ent && /laid/i.test(String(q.ent.label || ''))) || F.tables[0];
      if (T) { const chairs = F.pieces.filter((q) => q.t === 'chair'); chairs.forEach((c, i) => { const a = Math.atan2(T.y - c.y, T.x - c.x), x = c.x + Math.cos(a) * 0.42, y = c.y + Math.sin(a) * 0.42; if (i !== 2) out.push({ t: 'item', k: 'plate', x, y, z: 0.42 }); out.push({ t: 'item', k: 'cup', x: x + 0.09, y: y - 0.06, z: 0.42 }); }); out.push({ t: 'item', k: 'stoneloaf', x: T.x, y: T.y, z: 0.42 }); }
      const J = F.tables.find((q) => q.ent && /joiner/i.test(String(q.ent.label || ''))); if (J) { J.col = C.oakDark; out.push({ t: 'item', k: 'chairback', x: J.x + 0.2, y: J.y, z: 0.42 }); }
    } else if (id === 'p31_renn') {
      // "Two bowls and two spoons, set out for supper and never used, and a crock of salt"
      const T = F.tables[0]; if (T) { out.push({ t: 'item', k: 'emptybowl', x: T.x - 0.25, y: T.y, z: 0.42 }, { t: 'item', k: 'emptybowl', x: T.x + 0.25, y: T.y, z: 0.42 }, { t: 'item', k: 'jar', x: T.x, y: T.y + 0.1, z: 0.42 }); }
    } else if (id === 'p31_gallery') {
      // Sable's desk in the muniment store: the Ledger, the pen, her lamp (MS 4195)
      const D = F.pieces.find((q) => q.t === 'desk'); if (D) out.push({ t: 'item', k: 'ledger', x: D.x, y: D.y, z: 0.42, f: Math.PI / 2 });
    } else if (id === 'p146_hut') {
      const T = F.tables[0]; if (T) out.push({ t: 'item', k: 'papers', x: T.x + 0.2, y: T.y, z: 0.42 }, { t: 'item', k: 'cup', x: T.x - 0.25, y: T.y + 0.1, z: 0.42 });
    } else if (R && R.household && !R.own) {
      // a Wethercombe house: the bowls set out, the basin and its knife
      for (const T of F.tables) out.push({ t: 'item', k: 'jar', x: T.x, y: T.y, z: 0.42 });
      const sp = m.spawn; out.push({ t: 'basin', x: sp.x + (freeAt(m, sp.x + 0.9, sp.y) ? 0.7 : -0.7), y: sp.y + (freeAt(m, sp.x, sp.y + 0.9) ? 0.6 : -0.6), label: TX.basinCombe });
    }
    // herbs drying from the beams in the houses and the surgery
    if (R && (R.kind === 'home' || id === 'surgery') && R.kind !== 'shut' && !R.grove && id !== 'p46_house' && id !== 'p46_room') {
      const sp = m.spawn; for (let i = 0; i < 2; i++) { const x = 1.5 + (m.w - 3) * (0.25 + 0.5 * i), y = 1.6 + (i ? 0.3 : 0); if (freeAt(m, x, y)) out.push({ t: 'herbs', x, y, beam: true }); }
      void sp;
    }
    if (HOOKS.hand) try { HOOKS.hand(m, out, F); } catch (e) { warnOnce('hand hook', e); }
    return out;
  }

  // ---------------------------------------------------------------- the ceiling: beams, joists, rafters, posts
  function ceilingPieces(m, R, M) {
    if (R.shape && HOOKS.ceiling) { try { const b = HOOKS.ceiling(m, R, M); if (b) return b; } catch (e) { warnOnce('ceiling hook', e); } }
    if (!R.beam) return;
    const W = m.w, H = m.h, zc = (x, y) => (m.ceilAt ? m.ceilAt(x | 0, y | 0) : (m.ceilZ || 1));
    // the room's open extent
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (freeAt(m, x + 0.5, y + 0.5)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    if (x1 <= x0) return;
    const across = (x1 - x0) >= (y1 - y0) ? 'y' : 'x';   // beams span the short way
    const col = R.beam === 'black' ? C.black : R.beam === 'carved' ? C.carved : R.beam === 'smoke' ? C.smoke : R.beam === 'lime' ? mul(C.oak, 0.9) : R.beam === 'rafter' ? C.oakDark : C.oak;
    const deep = R.beam === 'black' ? 0.1 : R.beam === 'carved' ? 0.12 : R.beam === 'joist' ? 0.07 : 0.085, wide = R.beam === 'joist' ? 0.07 : 0.11;
    const spacing = R.beam === 'joist' ? 1.1 : R.beam === 'rafter' ? 1.0 : 1.3;
    const L0 = across === 'y' ? x0 : y0, L1 = across === 'y' ? x1 : y1;
    const beams = [];
    for (let c = L0 + spacing * 0.75; c < L1 - 0.3; c += spacing) beams.push(c);
    // a beam along one line, in runs over open floor (a wall between rooms breaks it)
    function line(c, alongX, z0f, w, d, colr, carved) {
      const A0 = alongX ? x0 : y0, A1 = alongX ? x1 : y1;
      let s = null;
      for (let t = A0; t <= A1; t += 0.25) {
        const x = alongX ? t + 0.125 : c, y = alongX ? c : t + 0.125, open = t < A1 && freeAt(m, x, y);
        if (open && s === null) s = t;
        if ((!open || t >= A1) && s !== null) {
          const e = t, z = z0f(alongX ? (s + e) / 2 : c, alongX ? c : (s + e) / 2);
          if (alongX) M.box(s - 0.02, c - w / 2, z - d, e + 0.02, c + w / 2, z + 0.002, colr, 0, { top: false }); else M.box(c - w / 2, s - 0.02, z - d, c + w / 2, e + 0.02, z + 0.002, colr, 0, { top: false });
          if (carved) for (let k = s + 0.2; k < e - 0.15; k += 0.3) { const kx = alongX ? k : c, ky = alongX ? c : k, b = Math.floor(k / 0.3) % 2; M.box(kx - (alongX ? 0.06 : w / 2 + 0.008), ky - (alongX ? w / 2 + 0.008 : 0.06), z - d + 0.02, kx + (alongX ? 0.06 : w / 2 + 0.008), ky + (alongX ? w / 2 + 0.008 : 0.06), z - d + (b ? 0.07 : 0.05), b ? C.carvedLit : mul(C.carved, 0.8), 0); }
          s = null;
        }
      }
    }
    const zAt = (x, y) => zc(x, y);
    for (const c of beams) line(c, across === 'x', zAt, wide, deep, col, R.beam === 'carved');
    // a summer beam down the middle of a long room; joists across between the beams in the houses
    if ((across === 'y' ? (y1 - y0) : (x1 - x0)) > 5 && R.beam !== 'joist') line(across === 'y' ? (y0 + y1) / 2 : (x0 + x1) / 2, across === 'y', (x, y) => zAt(x, y), wide * 1.1, deep * 0.8, mul(col, 0.9), false);
    if (R.beam === 'joist' || R.beam === 'lime') for (let c = L0 + 0.35; c < L1 - 0.2; c += 0.36) line(c, across === 'x', (x, y) => zAt(x, y), 0.035, 0.035, mul(col, 0.92), false);
    // the Greenhall's posts at the ends of its tie-beams
    if (R.beam === 'carved') for (const c of beams) for (const e of [across === 'y' ? y0 : x0, across === 'y' ? y1 : x1]) {
      const inward = e === (across === 'y' ? y0 : x0) ? 0.08 : -0.08, px = across === 'y' ? c : e + inward, py = across === 'y' ? e + inward : c;
      if (freeAt(m, px, py)) DRAW.post(M, { x: px, y: py, z1: zAt(px, py) });
    }
    return beams.map((c) => ({ c, across, z: (x, y) => zAt(x, y) - deep }));
  }

  // ---------------------------------------------------------------- building a room's mesh and its transient things
  const CPU_SPRITE = { bench: 'p9p_pew', settle: 'p9p_pew', stool: 'chair', chair: 'chair' };
  function dress(m) {
    const R = ROOMS[m.id]; if (!R || !on()) return null;
    if (m._l160) return m._l160;
    const F = furnish(m);
    const hand = handPieces(m, F);
    // a hand-placed table is a table like the others (it gets its seats and its benches)
    for (const p of hand) if (p.t === 'table') F.tables.push(p);
    const sat = seatTables(m, R, F, hand);
    const all = F.pieces.concat(hand, sat.add);
    // the painted things that have a piece: not drawn under the 3D renderer
    for (const p of F.pieces) if (p.ent) PIECE.set(p.ent, p);
    // the new pieces you can bump into and look at: transient things with a picture for the classic renderer
    const things = [];
    for (const p of hand.concat(sat.add)) {
      if (!CPU_SPRITE[p.t] && !p.label) continue;
      const big = p.t === 'bench' || p.t === 'settle';
      const e = m.add({ kind: 'deco', sprite: CPU_SPRITE[p.t] || null, x: p.x, y: p.y, scale: big ? 0.55 : 0.5, solid: !!CPU_SPRITE[p.t] && p.t !== 'chair' && p.t !== 'stool', radius: big ? 0.18 : 0.14,
        label: p.label || (p.t === 'settle' ? TX.settle : p.t === 'bench' ? TX.bench : p.t === 'stool' ? TX.stool : undefined), transient: true, _l160: 1 });
      if (!CPU_SPRITE[p.t]) e.solid = false;
      PIECE.set(e, p); things.push(e); p.ent = e;
    }
    // the static mesh: the structure, the furniture and what stands on it
    const M = new Mesh();
    const beams = ceilingPieces(m, R, M) || [];
    for (const p of all) {
      if (p.beam || p.t === 'hush') continue;
      const fn = DRAW[p.t]; if (!fn) continue;
      try { fn(M, p, { kind: R.kind }); } catch (e) { warnOnce('draw ' + p.t, e); }
    }
    // hung from the beams: the Boar's hush-lamps, the herbs, the chandler's candles
    const beamZ = (x, y) => { let best = null; for (const b of beams) { const d = b.across === 'y' ? Math.abs(x - b.c) : Math.abs(y - b.c); if (!best || d < best.d) best = { d, b }; } return best ? { z: best.b.z(x, y), c: best.b.c, across: best.b.across } : null; };
    // (onto the nearest beam where that is open floor; else from the ceiling itself)
    for (const p of all) if (p.beam) {
      const B = beamZ(p.x, p.y), x0 = p.x, y0 = p.y;
      if (B) { if (B.across === 'y') p.x = B.c; else p.y = B.c; }
      if (!B || !freeAt(m, p.x, p.y)) { p.x = x0; p.y = y0; p.z1 = m.ceilAt ? m.ceilAt(p.x | 0, p.y | 0) : (m.ceilZ || 1); } else p.z1 = B.z;
      DRAW[p.t](M, p);
    }
    if (R.kind === 'inn' && m.id === 'tavern') for (const b of beams) for (const t of [3.3, 7.6]) { const x = b.across === 'y' ? b.c : t, y = b.across === 'y' ? t : b.c; if (freeAt(m, x, y)) DRAW.hush(M, { x, y, z1: b.z(x, y) }); }
    // the felt tables keep their tankards between drinkers; every house table its candle
    for (const T of F.tables) if (R.kind === 'home' && !R.household && m.id !== 'p46_house') putItem(M, 'candle', T.x + 0.3, T.y + 0.1, 0.42, 0, 0);
    // three years of dust: every colour greyed toward the dust's (light, fire and glass left as they are)
    if (HOOKS.dress) try { HOOKS.dress(m, R, M, all, things); } catch (e) { warnOnce('dress hook', e); }
    if (R.kind === 'still') for (let i = 0; i < M.a.length; i += 12) { const mt = M.a[i + 9]; if (mt === 3 || mt === 8 || mt >= 9) continue; for (let k = 6; k < 9; k++) M.a[i + k] = M.a[i + k] * 0.62 + 0.2; }
    const L = { stat: M.f32(), seats: sat.seats, pieces: all, things, beams, sleepers: F.pieces.filter((p) => p.t === 'bed'), ver: (dress.ver = (dress.ver || 0) + 1), dynKey: '', dyn: new Float32Array(0) };
    m._l160 = L;
    return L;
  }
  function undress(m) {
    if (!m) return;
    if (HOOKS.undress) try { HOOKS.undress(m); } catch (e) { warnOnce('undress hook', e); }
    for (const e of m.entities) if (e && e._l160was) { e.sprite = e._l160was; delete e._l160was; }   // (a cold hearth's picture back)
    if (m._l160) { for (const e of m._l160.things) { const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); } }
    for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._l160) m.entities.splice(i, 1);
    delete m._l160; if (PEOPLE.map === m) PEOPLE.reset();
  }

  // ---------------------------------------------------------------- seated pictures
  // From a person's own painting: the upper body as painted, the lap foreshortened, the shins below the knees; no stool
  // (they sit on the bench in front of you). Frame 1 leans a pixel forward and down: the drink, the spoon, the nod.
  const A_ = (c) => c >>> 24, R_ = (c) => c & 255, G_ = (c) => (c >>> 8) & 255, B_ = (c) => (c >>> 16) & 255;
  const pack = (r, g, b, a) => ((a << 24) | (Math.max(0, Math.min(255, Math.round(b))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(r)))) >>> 0;
  const shade = (c, k) => (A_(c) ? pack(R_(c) * k, G_(c) * k, B_(c) * k, A_(c)) : c);
  function seatedFrom(sp, lean) {
    const w = sp.w, H0 = sp.h, src = sp.data;
    let t = 0, b = H0 - 1;
    const rowHas = (y) => { for (let x = 0; x < w; x++) if (A_(src[y * w + x]) >= 128) return true; return false; };
    while (t < H0 && !rowHas(t)) t++; while (b > t && !rowHas(b)) b--;
    const L = b - t + 1, hip = t + Math.round(L * 0.49), knee = t + Math.round(L * 0.73), lap = Math.max(3, Math.round(L * 0.04)), shin = H0 - knee;
    const h = hip + lap + shin, out = new Uint32Array(w * h), cx = (sp.cx == null ? 0.5 : sp.cx) * w;
    const lay = (y, sy, c, k) => { for (let x = 0; x < w; x++) { const fx = Math.round(cx + (x + 0.5 - cx) / c - 0.5); out[y * w + x] = fx >= 0 && fx < w ? shade(src[sy * w + fx], k) : 0; } };
    for (let y = 0; y < hip; y++) { const sy = lean ? Math.max(0, y - 1) : y; for (let x = 0; x < w; x++) out[y * w + x] = y === 0 && lean ? 0 : src[sy * w + x]; }
    for (let i = 0; i < lap; i++) { const u = (i + 0.5) / lap, sy = Math.min(knee - 1, hip + Math.floor(u * (knee - hip))); lay(hip + i, sy, 1.08, u < 0.25 ? 0.8 : 1.14); }
    for (let i = 0; i < shin; i++) lay(hip + lap + i, knee + i, 0.74, i < 4 ? 0.55 + i * 0.1 : 0.95);
    return { w, h, data: out, hs: (sp.hs || 1) * h / H0, cx: sp.cx == null ? 0.5 : sp.cx, dy: sp.dy || 0 };
  }
  // Under the 3D renderer a sitter is two things: the painting's upper body (to the hips), resting on the seat, and legs
  // built in 3D (thighs along the seat, shins to the floor, the feet), coloured from the painting's own lap, shins and
  // shoes. So a person sits from every side, not only from the front.
  function upperFrom(sp, lean) {
    const w = sp.w, H0 = sp.h, src = sp.data, f = figure(sp), cut = Math.min(H0, f.hip + 2), out = new Uint32Array(w * cut);
    for (let y = 0; y < cut; y++) { const sy = lean ? Math.max(0, y - 1) : y; for (let x = 0; x < w; x++) out[y * w + x] = y === 0 && lean ? 0 : src[sy * w + x]; }
    return { w, h: cut, data: out, hs: (sp.hs || 1) * cut / H0, cx: sp.cx == null ? 0.5 : sp.cx, dy: 0 };
  }
  const FIG = {};
  function figure(sp) {
    if (sp._l160f) return sp._l160f;
    const w = sp.w, H0 = sp.h, src = sp.data, rowHas = (y) => { for (let x = 0; x < w; x++) if (A_(src[y * w + x]) >= 128) return true; return false; };
    let t = 0, b = H0 - 1; while (t < H0 && !rowHas(t)) t++; while (b > t && !rowHas(b)) b--;
    const L = b - t + 1, hip = t + Math.round(L * 0.49), knee = t + Math.round(L * 0.73);
    const avg = (y0, y1, x0, x1) => { let r = 0, g = 0, bb = 0, n = 0; for (let y = Math.max(0, y0); y <= Math.min(H0 - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) { const c = src[y * w + x]; if (A_(c) < 128) continue; r += R_(c); g += G_(c); bb += B_(c); n++; } return n ? [r / n / 255, g / n / 255, bb / n / 255] : [0.3, 0.25, 0.2]; };
    const span = (y) => { let a = -1, z = -1; for (let x = 0; x < w; x++) if (A_(src[y * w + x]) >= 128) { if (a < 0) a = x; z = x; } return a < 0 ? [0, 0] : [a, z]; };
    const cx = Math.round((sp.cx == null ? 0.5 : sp.cx) * w), hs = span(hip + 2), ks = span(knee + 6);
    const unit = (sp.hs || 1) / H0;
    const f = { t, b, L, hip, knee, unit, hipW: Math.max(8, Math.min(hs[1] - hs[0], 30)) * unit, skirt: (ks[1] - ks[0]) > 0.7 * (hs[1] - hs[0]),
      lap: avg(hip + 1, hip + 8, cx - 6, cx + 6), shin: avg(knee + 4, b - 8, cx - 8, cx + 8), shoe: avg(b - 4, b, cx - 10, cx + 10) };
    sp._l160f = f; return f;
  }
  function upperSprite(name, lean) {
    const key = name + (lean ? '_l160u1' : '_l160u0');
    try {
      if (typeof Engine === 'undefined' || !Engine.sprites) return null;
      if (Engine.sprites[key]) return key;
      const sp = Engine.sprites[name]; if (!sp || !(sp.data instanceof Uint32Array)) return null;
      Engine.addSprite(key, upperFrom(sp, lean));
      return key;
    } catch (e) { warnOnce('upper', e); return null; }
  }
  // the legs, in 3D: from the seat at (x, y, z) facing f
  function legs(M, name, x, y, z, f) {
    const sp = typeof Engine !== 'undefined' && Engine.sprites ? Engine.sprites[name] : null; if (!sp || !(sp.data instanceof Uint32Array)) return;
    const F = figure(sp), fx = Math.cos(f), fy = Math.sin(f), rx = -fy, ry = fx, hw = Math.max(0.06, Math.min(0.11, F.hipW / 2));
    const at = (a, b) => [x + fx * a + rx * b, y + fy * a + ry * b];
    const blk = (a0, a1, b0, b1, z0, z1, col, mat) => { const p = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]; const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); M.box(Math.min(...xs), Math.min(...ys), z0, Math.max(...xs), Math.max(...ys), z1, col, mat); };
    const lapZ = z + 0.005, thick = 0.066;
    if (F.skirt) {
      blk(-0.05, 0.22, -hw - 0.01, hw + 0.01, lapZ, lapZ + thick, mul(F.lap, 1.05), 1);         // the lap, the skirt over the knees
      blk(0.13, 0.25, -hw - 0.005, hw + 0.005, 0.02, lapZ + 0.02, mul(F.shin, 0.92), 1);           // the skirt falling to the floor
      for (const sd of [-0.045, 0.045]) blk(0.2, 0.29, sd - 0.03, sd + 0.03, 0, 0.035, F.shoe, 2);
    } else for (const sd of [-hw * 0.5, hw * 0.5]) {
      blk(-0.05, 0.21, sd - hw * 0.42, sd + hw * 0.42, lapZ, lapZ + thick * 0.85, mul(F.lap, 1.05), 1);   // a thigh
      blk(0.16, 0.22, sd - hw * 0.34, sd + hw * 0.34, 0.03, lapZ + 0.02, F.shin, 1);                   // a shin
      blk(0.16, 0.28, sd - hw * 0.36, sd + hw * 0.36, 0, 0.032, F.shoe, 2);                               // a foot
    }
  }
  function seatedSprite(name, lean) {
    const key = name + (lean ? '_l160s1' : '_l160s0');
    try {
      if (typeof Engine === 'undefined' || !Engine.sprites) return name;
      if (Engine.sprites[key]) return key;
      const sp = Engine.sprites[name]; if (!sp || !(sp.data instanceof Uint32Array)) return name;
      Engine.addSprite(key, seatedFrom(sp, lean));
      return key;
    } catch (e) { warnOnce('seated', e); return name; }
  }

  // ---------------------------------------------------------------- the people: who comes, when, and what they do
  // role: hours [[from, to], ...], stay (game hours a visit lasts), fill (share of the time a seat is taken), looks,
  // set (their talk), id (their name), item (what is in front of them), via (somewhere they go first: 'bar').
  const OAK_MEN = ['townsman', 'p60_man_a', 'p60_man_c', 'p150_drover', 'p150_farmer', 'p60_man_b'];
  const OAK_WOMEN = ['townswoman', 'p150_farmwife', 'p60_wom_a', 'p60_wom_b'];   // (Phase 182: were 'p60_woman_a/b', which no painter makes)
  const COMBE = ['p150_farmer', 'p150_farmwife', 'p150_farmgirl', 'p150_drover', 'p150_picker', 'p150_farmkid', 'p150_farmkid2'];
  const ROLES = {
    tavern: { hours: [[16, 23.5]], stay: 2.4, fill: 0.72, looks: OAK_MEN.concat(OAK_WOMEN), set: 'p157boar', id: 'p157_drinker', name: TX.drinker, item: 'mug', via: 'bar', leave: true,
      hearth: { hours: [[11, 23.5]], stay: 3.5, fill: 0.8, looks: ['p60_man_c', 'townsman', 'p60_man_a'] } },
    p22_bellwether: { hours: [[12, 14], [17, 23.5]], stay: 2.0, fill: 0.6, looks: ['p150_drover', 'p150_farmer', 'p150_drover', 'p150_picker'], set: 'bellwether', id: 'p160_patron', name: TX.patron, item: 'mug', via: 'bar', leave: true, food: [[12, 14], [17, 20.5]] },
    greenhall: { hours: [[9, 16]], stay: 1.6, fill: 0.62, looks: ['townsman', 'townswoman', 'p150_farmer', 'p60_man_a', 'p150_farmwife'], set: 'p159petition', id: 'p159_petitioner', name: null, item: null },
    surgery: { hours: [[8, 17]], stay: 1.5, fill: 0.75, looks: ['townswoman', 'townsman', 'p60_wom_a'], set: 'p159patient', id: 'p159_patient', name: null, item: null },
    lib_conservatory: { hours: [[9, 17.5]], stay: 2.5, fill: 0.7, looks: ['townswoman', 'townsman', 'p60_man_a', 'p60_wom_b'], set: 'l160read', id: 'p160_reader', name: TX.reader, item: 'book', via: 'shelf' },
    lib_bonded: { hours: [[9, 17.5]], stay: 2.2, fill: 0.6, looks: ['p150_drover', 'townsman', 'p150_farmwife'], set: 'l160read', id: 'p160_reader', name: TX.reader, item: 'book', via: 'shelf' },
    tannery: { work: { hours: [[7, 18]], stay: 3, fill: 0.9, looks: ['p60_man_b', 'townsman'], set: 'l160hide', id: 'p160_hand', name: TX.hand } },
    household: { hours: [[6.5, 7.5], [12, 13], [18, 19.25]], stay: 1.0, fill: 0.92, looks: COMBE, set: 'l160homeCombe', id: 'p160_family', name: TX.family, item: 'bowl', meal: true, via: 'hearth', leave: true },
    // Phase 161: the Malting's clerks at their desks, in Office grey (Phase 156's, now seated); a Cordon trooper at the
    // hut's table with the weekly return
    malting: { hours: [[8, 18]], stay: 5, fill: 0.95, looks: ['p61_clerk', 'townsman'], set: 'p156clerk', id: 'p156_clerk', name: null, item: 'ledger' },
    p146_hut: { hours: [[7, 21]], stay: 4, fill: 0.85, looks: ['p146c_tr_a', 'p146c_tr_b'], set: 'l160report', id: 'p161_trooper', name: TX.trooper, item: 'ledger' },
    // standing visits: customers at the counter
    p29_bakery: { stand: [[5.0, 3.0, -PI / 2], [6.0, 4.0, -PI / 2]], hours: [[6, 11], [15, 18]], stay: 0.25, fill: 0.5, looks: OAK_WOMEN.concat(['townsman']), set: 'l160buy', id: 'p160_buyer', name: TX.buyer },
    p29_chandler: { stand: [[3.6, 3.4, 0]], hours: [[9, 17]], stay: 0.3, fill: 0.45, looks: ['townsman', 'townswoman', 'p60_man_a'], set: 'l160buy', id: 'p160_buyer', name: TX.buyer },
    chapel: { chairs: true, hours: [[7, 8.5], [17, 18.5]], stay: 0.8, fill: 0.5, looks: OAK_WOMEN.concat(['townsman', 'p60_man_c']), set: 'l160pray', id: 'p160_worship', name: TX.worship, item: null },
  };
  const reachTime = () => { try { return typeof LIFE155 === 'undefined' || LIFE155.reachTime(); } catch (e) { return true; } };
  const oakGone = () => { try { return typeof LIFE60_OAK !== 'undefined' && LIFE60_OAK.gone(); } catch (e) { return false; } };
  // the Reach's own time: Oakhaven's rooms with Oakhaven's people, the rest with the Reach
  const OAK_ROOMS = new Set(['tavern', 'greenhall', 'lyra_house', 'orla_house', 'p30_carders', 'p46_house', 'p46_room', 'p29_cottage', 'p29_bakery', 'p29_chandler', 'surgery', 'tannery', 'mill', 'watchhouse', 'chapel', 'lib_conservatory', 'p59_hall']);
  // Whisper-Grove's rooms belong to Part Three: the Malting's clerks until the alarm or the press is taken
  const partThree = () => { try { const f = G.flags; return !!f.part3 && !f.part4; } catch (e) { return false; } };
  const maltingGone = () => { try { return typeof PEOPLE156 !== 'undefined' && PEOPLE156.MALTING_GONE(); } catch (e) { return false; } };
  const peopled = (id) => (ROOMS[id] && ROOMS[id].own ? true : ROOMS[id] && ROOMS[id].grove ? partThree() && !(id === 'malting' && maltingGone()) : OAK_ROOMS.has(id) ? !oakGone() : reachTime());

  const hourNow = () => (hasG() && Number.isFinite(+G.tod) ? +G.tod * 24 : 12);
  const clockNow = () => (hasG() ? (+G.day || 0) * 24 + hourNow() : hourNow());
  const inHours = (hrs, h) => hrs.some(([a, b]) => h >= a && h < b);
  // (Phase 182: in a place's own clothes, js/dress182.js, behind its switch: the seated picture is made from that look)
  const lookOf = (role, k, m) => { const L = role.looks.filter((n) => typeof Engine === 'undefined' || !Engine.sprites || Engine.sprites[n]); const n = (L.length ? L : ['townsman'])[Math.floor(k * (L.length || 1)) % (L.length || 1)]; return m && typeof DRESS182 !== 'undefined' && DRESS182.lookFor ? DRESS182.lookFor(m.id, n, k, role.id || 'p160_family') : n; };

  // each place (a seat, or a standing spot) and the role that fills it
  function placesFor(m, L) {
    const R = ROOMS[m.id], list = [];
    if (!R) return list;
    const base = ROLES[m.id] || (R.household ? ROLES.household : null);
    if (!base) return list;
    if (base.stand) { base.stand.forEach(([x, y, f], i) => list.push({ i, x, y, f, role: base, stand: true })); return list; }
    if (base.chairs) { L.pieces.filter((p) => p.t === 'chair').forEach((p, i) => { if (i % 3 === 1) list.push({ i, x: p.x, y: p.y, f: p.f, z: 0.25, role: base }); }); return list; }
    if (base.work) { L.seats.filter((s) => s.role === 'work').forEach((s, i) => list.push(Object.assign({ i: 100 + i }, s, { role: base.work }))); if (!base.hours) return list; }   // (a room can have both: Phase 163's hanging house)
    L.seats.forEach((s, i) => {
      if (s.role === 'work') return;
      const role = s.role === 'hearth' && base.hearth ? Object.assign({}, base, base.hearth) : base;
      list.push(Object.assign({ i }, s, { role }));
    });
    return list;
  }
  // is place p taken at clock time c? (a fixed hash of the place and the visit; a meal fills the table together)
  function taken(m, p, c) {
    const r = p.role, h = ((c % 24) + 24) % 24;
    if (!inHours(r.hours, h)) return null;
    const seed = hashStr(m.id), off = r.meal ? hash(p.i, 3, seed) * 0.25 : hash(p.i, 1, seed) * r.stay;
    if (r.meal) { const w = r.hours.find(([a, b]) => h >= a && h < b); if (h < w[0] + off) return null; const n = Math.floor(c / 24) * 10 + r.hours.indexOf(w); return hash(p.i, n, seed + 5) < r.fill ? { n, look: lookOf(r, hash(p.i, 9, seed), m) } : null; }
    // (when the doors open, the places fill over the first part of the evening, not all at the stroke of the hour)
    // (a window round the clock, [0, 24], neither opens nor closes: midnight is not a door, and the visits run on through it
    // on the day's own clock, c. Phase 187: the inns kept "round the clock" emptied between about 23:15 and 01:30.)
    const w = r.hours.find(([a, b]) => h >= a && h < b), allDay = w[0] <= 0 && w[1] >= 24;
    if (!allDay) {
      const late = hash(p.i, 13, seed) * Math.min(1.5, (w[1] - w[0]) / 3);
      if (h < w[0] + late || h >= w[1] - hash(p.i, 17, seed) * Math.min(0.75, (w[1] - w[0]) / 4)) return null;
    }
    const n = Math.floor((c + off) / r.stay);
    return hash(p.i, n, seed + 7) < r.fill ? { n, look: lookOf(r, hash(p.i, n, seed + 11), m) } : null;
  }

  // what a sitter has in front of them: a drink, and food at the hours an inn serves it
  function itemsFor(pl) { const r = pl.role, k = pl.item || r.item; if (!k) return []; const h = hourNow(); return r.food && inHours(r.food, h) ? [k, 'bowl'] : [k]; }
  // where they fetch it: the bar, the pot at the hearth, the shelf nearest their seat
  function fetchPoint(m, L, pl) {
    const R = ROOMS[m.id], r = pl.role;
    if (r.via === 'bar' && R.bar) { const b = R.bar[(pl.i + (pl._n || 0)) % R.bar.length]; return b; }
    const near = (t) => L.pieces.filter((p) => p.t === t).sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y))[0];
    if (r.via === 'hearth') { const hp = near('hearth'); if (hp) { const [x, y] = P2(hp, 0, -(hp.side || 1) * 0.72); return [x, y, Math.atan2(hp.y - y, hp.x - x)]; } }
    if (r.via === 'shelf') { const sp = near('shelf'); if (sp) { const [x, y] = P2(sp, 0, -(sp.side || 1) * 0.5); return [x, y, Math.atan2(sp.y - y, sp.x - x)]; } }
    return null;
  }

  // ---------------------------------------------------------------- walking: a small grid search through the room
  function pathTo(m, L, ax, ay, bx, by) {
    const K = 4, W = m.w * K, H = m.h * K, blocked = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / K, y = (j + 0.5) / K; if (!walkFree(m, x, y) || !walkFree(m, x - 0.22, y) || !walkFree(m, x + 0.22, y) || !walkFree(m, x, y - 0.22) || !walkFree(m, x, y + 0.22)) blocked[j * W + i] = 1; }
    const mark = (x, y, r) => { for (let j = Math.max(0, Math.floor((y - r) * K)); j <= Math.min(H - 1, Math.floor((y + r) * K)); j++) for (let i = Math.max(0, Math.floor((x - r) * K)); i <= Math.min(W - 1, Math.floor((x + r) * K)); i++) if (Math.hypot((i + 0.5) / K - x, (j + 0.5) / K - y) < r) blocked[j * W + i] = 1; };
    for (const e of m.entities) if (e && e.solid && !e.hidden && e.kind !== 'npc' && e.kind !== 'item') mark(e.x, e.y, (e.radius || 0.3) + 0.18);
    for (const p of L.pieces) if (p.t === 'bench' || p.t === 'settle') { const hl = (p.len || 1) / 2; for (let a = -hl; a <= hl; a += 0.2) { const [x, y] = P2(p, a, 0); mark(x, y, 0.2); } } else if (p.t === 'table') { const hl = p.len / 2; for (let a = -hl; a <= hl; a += 0.2) { const [x, y] = P2(p, a, 0); mark(x, y, p.wid / 2 + 0.16); } }
    const idx = (x, y) => Math.max(0, Math.min(H - 1, Math.floor(y * K))) * W + Math.max(0, Math.min(W - 1, Math.floor(x * K)));
    // the nearest open node to each end
    const nearOpen = (x, y) => { const i0 = idx(x, y); if (!blocked[i0]) return i0; let best = -1, bd = 1e9; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (blocked[j * W + i]) continue; const d = Math.hypot((i + 0.5) / K - x, (j + 0.5) / K - y); if (d < bd) { bd = d; best = j * W + i; } } return bd < 1.6 ? best : -1; };
    const s = nearOpen(ax, ay), g = nearOpen(bx, by); if (s < 0 || g < 0) return null;
    const prev = new Int32Array(W * H).fill(-1), q = [s]; prev[s] = s;
    for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === g) break; const ci = c % W, cj = (c / W) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue; const n = nj * W + ni; if (blocked[n] || prev[n] >= 0) continue; if (di && dj && (blocked[cj * W + ni] || blocked[nj * W + ci])) continue; prev[n] = c; q.push(n); } }
    if (prev[g] < 0) return null;
    const pts = []; for (let c = g; ; c = prev[c]) { pts.push([(c % W + 0.5) / K, ((c / W | 0) + 0.5) / K]); if (c === s) break; }
    pts.reverse();
    // string-pulled: keep a corner only where the straight line would cut a blocked node
    const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d * K * 2); for (let i = 1; i < n; i++) { const t = i / n; if (blocked[idx(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)]) return false; } return true; };
    const out = [[ax, ay]]; let a = pts[0];
    for (let i = 1; i < pts.length; i++) if (!clear(a, pts[i])) { a = pts[i - 1]; out.push(a); }
    out.push([bx, by]);
    return out;
  }

  // ---------------------------------------------------------------- the people in the room now
  const PEOPLE = {
    map: null, list: [], t0: 0,
    reset() { for (const e of this.list) { const m = this.map; if (m) { const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); } } this.list = []; this.map = null; },
  };
  const SPEED = 0.6;
  function makePerson(m, place, look, k) {
    const r = place.role;
    const en = entryFor(m, m._l160, place), d = en ? en.inner : (doorOf(m) || [m.spawn.x, m.spawn.y]);
    const e = m.add({ kind: 'npc', id: r.id, name: r.name || undefined, sprite: look, scale: 1, x: d[0], y: d[1], facing: place.f, solid: false, radius: 0.26, transient: true,
      _p148: { set: r.set, k, g: k, s: 0, night: 'stay' }, _l160p: { place, look, state: 'away', path: null, s: 0, wait: 0 } });
    if (!r.name && typeof NPCS !== 'undefined' && NPCS[r.id]) e.name = NPCS[r.id].name;
    return e;
  }
  function sitDown(e) {
    const P = e._l160p, pl = P.place;
    P.state = pl.stand ? 'stand' : 'sit';
    const fx = Math.cos(pl.f), fy = Math.sin(pl.f);
    e.x = pl.x - (pl.stand ? 0 : fx * 0.02); e.y = pl.y - (pl.stand ? 0 : fy * 0.02); e.facing = pl.f;
    if (!pl.stand) pose(e, false);
    P.carry = null; pl.left = null;
  }
  // the seated person's picture for the renderer in use: the upper body on the seat (3D), or the whole seated picture
  function pose(e, lean) {
    const P = e._l160p, pl = P.place, up = hideNow ? upperSprite(P.look, lean) : null;
    if (up) { if (e.sprite !== up) e.sprite = up; e.yOff = -((pl.z || 0.25) + 0.012); }
    else { const s = seatedSprite(P.look, lean); if (e.sprite !== s) e.sprite = s; e.yOff = 0; }
  }
  function standUp(e) { const P = e._l160p; e.sprite = P.look; e.yOff = 0; }
  // the walk: door -> (the bar) -> the place, or the place -> the door
  function startWalk(m, L, e, out) {
    const P = e._l160p, pl = P.place, R = ROOMS[m.id], en = entryFor(m, L, pl), sp = en ? { x: en.inner[0], y: en.inner[1] } : m.spawn;
    const legs = [];
    // on the way in they fetch what they will have in front of them, and carry it to the table
    P.bar = null; P.fetch = null; P.carry = null;
    if (!out && pl.role.via) { pl._n = P.n || 0; const b = fetchPoint(m, L, pl); if (b) { P.bar = b; P.fetch = itemsFor(pl); legs.push([b[0], b[1], pl.role.via === 'bar' ? 2.2 : 1.6]); } }
    legs.push(out ? [sp.x, sp.y, 0] : [pl.x - Math.cos(pl.f) * (pl.stand ? 0 : 0.32), pl.y - Math.sin(pl.f) * (pl.stand ? 0 : 0.32), 0]);
    const pts = []; let ax = e.x, ay = e.y; const pauses = [];
    for (const [x, y, wait] of legs) { const p = pathTo(m, L, ax, ay, x, y); if (!p) return false; if (pts.length) p.shift(); for (const q of p) pts.push(q); if (wait) pauses.push([pts.length - 1, wait]); ax = x; ay = y; }
    if (!out && !pl.stand) pts.push([pl.x, pl.y]);
    if (out) { const door = en ? en.door : doorOf(m); if (door) pts.push(door); }
    P.path = pts; P.seg = 0; P.u = 0; P.pauses = pauses; P.state = out ? 'leaving' : 'coming'; P.wait = 0;
    standUp(e); e.hidden = false;
    return true;
  }
  // the way in to a place: the door its people can reach it from (a map of two rooms with a door each, Phase 164's taverns);
  // the spawn's door first, as before
  function entryFor(m, L, pl) {
    if (!m || !L || !pl) return null;
    if (pl._entry !== undefined && pl._entryMap === m) return pl._entry;
    const doors = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); if (!c || !c.portal) continue;
      for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) if (walkFree(m, x + dx + 0.5, y + dy + 0.5) && !(m.get(x + dx, y + dy) || {}).portal) { doors.push({ inner: [x + dx + 0.5, y + dy + 0.5], door: [x + 0.5 + dx * 0.3, y + 0.5 + dy * 0.3], d: Math.hypot(x + 0.5 - m.spawn.x, y + 0.5 - m.spawn.y) }); break; } }
    doors.sort((a, b) => a.d - b.d);
    const tx = pl.x - Math.cos(pl.f) * (pl.stand ? 0 : 0.32), ty = pl.y - Math.sin(pl.f) * (pl.stand ? 0 : 0.32);
    let pick = null; for (const D of doors) { if (pathTo(m, L, D.inner[0], D.inner[1], tx, ty)) { pick = D; break; } }
    pl._entry = pick; pl._entryMap = m;
    return pick;
  }
  function doorOf(m) {
    const sp = m.spawn; let best = null;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); if (c && c.portal) { const d = Math.hypot(x + 0.5 - sp.x, y + 0.5 - sp.y); if (!best || d < best[2]) best = [x + 0.5, y + 0.5, d]; } }
    if (!best) return null;
    const dx = best[0] - sp.x, dy = best[1] - sp.y, d = Math.hypot(dx, dy) || 1;
    return [sp.x + dx / d * Math.max(0, d - 0.7), sp.y + dy / d * Math.max(0, d - 0.7)];
  }
  function stepWalk(m, e, dt) {
    const P = e._l160p, pts = P.path; if (!pts) return true;
    if (P.wait > 0) { P.wait -= dt; if (P.wait <= 0 && P.fetch) { P.carry = P.fetch; P.fetch = null; } return false; }
    const c = typeof Engine !== 'undefined' ? Engine.cam : null;
    let move = dt * SPEED;
    while (move > 0 && P.seg < pts.length - 1) {
      const a = pts[P.seg], b = pts[P.seg + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
      const nx = a[0] + (b[0] - a[0]) * Math.min(1, (P.u + move) / L), ny = a[1] + (b[1] - a[1]) * Math.min(1, (P.u + move) / L);
      // they wait while you stand in their way
      // (but not for ever: after a few seconds they step round you)
      if (c && (P.blocked || 0) < 3 && Math.hypot(c.x - nx, c.y - ny) < 0.55 && Math.hypot(c.x - e.x, c.y - e.y) > Math.hypot(c.x - nx, c.y - ny) - 1e-4) { P.blocked = (P.blocked || 0) + dt; return false; }
      P.blocked = 0;
      if (P.u + move < L) { P.u += move; e.x = nx; e.y = ny; move = 0; }
      else { move -= L - P.u; P.u = 0; P.seg++; e.x = b[0]; e.y = b[1]; const ps = P.pauses && P.pauses.find((q) => q[0] === P.seg); if (ps) { P.wait = ps[1]; if (P.bar) e.facing = P.bar[2]; return false; } }
    }
    return P.seg >= pts.length - 1;
  }

  // keep the room's people as the hour says: on load straight into place, after that walking in and out
  function syncPeople(m, L, instant) {
    if (PEOPLE.map !== m) { PEOPLE.reset(); PEOPLE.map = m; instant = true; }
    const show = on() && crowds() && peopled(m.id);
    if (!show) { if (PEOPLE.list.length) PEOPLE.reset(); PEOPLE.map = m; return; }
    if (!L.places) L.places = placesFor(m, L);
    const c = clockNow();
    for (const pl of L.places) {
      const want = taken(m, pl, c), cur = PEOPLE.list.find((e) => e._l160p.place === pl);
      if (want && !cur) {
        if (!instant && PEOPLE.list.filter((e) => e._l160p.state === 'coming').length >= 4) continue;   // a few at a time
        // nobody walks into a room that is about to empty for the night: they come only while there is time to stay
        const e = makePerson(m, pl, want.look, pl.i + 50 * (hashStr(m.id) % 7)); e._l160p.n = want.n; PEOPLE.list.push(e);
        if (instant || !startWalk(m, L, e, false)) sitDown(e);
      } else if (cur && (!want || want.n !== cur._l160p.n) && (cur._l160p.state === 'sit' || cur._l160p.state === 'stand')) {
        // (the empties stay on the table after them, until the next one sits there or an hour has gone)
        if (pl.role.leave && cur._l160p.state === 'sit') pl.left = { k: itemsFor(pl), t: c };
        if (instant || !startWalk(m, L, cur, true)) { const i = m.entities.indexOf(cur); if (i >= 0) m.entities.splice(i, 1); PEOPLE.list.splice(PEOPLE.list.indexOf(cur), 1); }
      }
    }
  }
  let syncT = 0, nodT = 0;
  function tick(dt) {
    if (!hasG() || !G.map) return;
    const m = G.map, L = m._l160;
    if (!L) { if (PEOPLE.list.length) PEOPLE.reset(); return; }
    dt = Math.min(0.1, Math.max(0, Number(dt) || 0));
    syncT -= dt; if (syncT <= 0 || PEOPLE.map !== m) { syncT = 0.5; try { syncPeople(m, L, false); } catch (e) { warnOnce('sync', e); } }
    if (G.state !== 'play') return;
    for (let i = PEOPLE.list.length - 1; i >= 0; i--) {
      const e = PEOPLE.list[i], P = e._l160p;
      if (P.state === 'coming' && stepWalk(m, e, dt)) sitDown(e);
      else if (P.state === 'leaving' && stepWalk(m, e, dt)) { const j = m.entities.indexOf(e); if (j >= 0) m.entities.splice(j, 1); PEOPLE.list.splice(i, 1); }
    }
    // neighbours at a table nod to each other in turn; the drinker lifts the tankard
    nodT -= dt; if (nodT <= 0) {
      nodT = 0.6; const T = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
      for (const e of PEOPLE.list) { const P = e._l160p; if (P.state !== 'sit') continue; const k = (e._p148 && e._p148.k) || 0, lean = ((T / 2.3 + hash(k, 3, 160) * 7) % 7) < 1.1; pose(e, lean); }
    }
  }

  // ---------------------------------------------------------------- the dynamic mesh: what is in front of whoever sits, and the sleepers
  function dynMesh(m, L) {
    const h = hourNow(), night = h < 6 || h >= 23;   // (8 Dec 2026, the owner: meals to eleven, so bed at eleven)
    const sitting = PEOPLE.map === m ? PEOPLE.list.filter((e) => e._l160p.state === 'sit') : [];
    const R = ROOMS[m.id];
    const sleepers = R && R.household && night && peopled(m.id) && on() && crowds();
    const carriers = PEOPLE.map === m ? PEOPLE.list.filter((e) => e._l160p.carry && e._l160p.carry.length) : [];
    const c = clockNow(), places = L.places || [];
    const left = places.filter((pl) => pl.left && c - pl.left.t < 1 && !sitting.some((e) => e._l160p.place === pl));
    const key = sitting.map((e) => e._l160p.place.i + itemsFor(e._l160p.place).join('')).join(',') + '|' + left.map((p) => p.i).join(',') + '|' + carriers.map((e) => e.x.toFixed(2) + ',' + e.y.toFixed(2)).join(';') + '|' + (sleepers ? 1 : 0);
    if (key === L.dynKey) return false;
    L.dynKey = key;
    const M = new Mesh();
    for (const e of sitting) { const pl = e._l160p.place; legs(M, e._l160p.look, pl.x, pl.y, pl.z || 0.25, pl.f); }
    // on the table in front of each sitter (a drink in the middle, food beside it); the empties where someone sat
    const onTable = (pl, ks) => {
      ks.forEach((k, j) => {
        const sd = ks.length > 1 ? (j ? 0.1 : -0.08) : 0, rx = -Math.sin(pl.f), ry = Math.cos(pl.f);
        if (pl.table) { const T = pl.table, fx = Math.cos(pl.f), fy = Math.sin(pl.f); putItem(M, k, pl.x + fx * 0.32 + rx * sd, pl.y + fy * 0.32 + ry * sd, (T.z0 || 0) + (T.h || 0.42) + (T.felt ? 0.008 : 0), pl.f + PI, pl.i); }
        else if (k === 'hide') putItem(M, 'hide', pl.x + Math.cos(pl.f) * 0.15, pl.y + Math.sin(pl.f) * 0.15, 0.3, pl.f, 0);
      });
    };
    for (const e of sitting) onTable(e._l160p.place, itemsFor(e._l160p.place));
    for (const pl of left) onTable(pl, pl.left.k.filter((k) => k !== 'book'));
    // what is being carried, in front of whoever carries it, at the height of the hands
    for (const e of carriers) { const f = e.facing || 0; e._l160p.carry.forEach((k, j) => putItem(M, k, e.x + Math.cos(f) * 0.2 - Math.sin(f) * (j ? 0.09 : -0.05), e.y + Math.sin(f) * 0.2 + Math.cos(f) * (j ? 0.09 : -0.05), 0.4, f + PI, 0)); }
    if (sleepers) for (const b of L.sleepers) DRAW.bed(M, Object.assign({}, b, { sleeper: true }));
    L.dyn = M.f32();
    return true;
  }

  // ---------------------------------------------------------------- the 3D pass
  const VS = `
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec4 aCol;
layout(location=3) in vec2 aUV;
out vec3 vPos; out vec3 vNrm; out vec3 vCol; flat out float vMat; out vec2 vUV;
void main() {
  vec3 p = vec3(aPos.xy, aPos.z * uRight.w);
  vPos = p; vNrm = aNrm; vCol = aCol.rgb; vMat = aCol.a; vUV = aUV;
  gl_Position = uViewProj * vec4(p, 1.0);
}`;
  const FS = `
in vec3 vPos; in vec3 vNrm; in vec3 vCol; flat in float vMat; in vec2 vUV;
uniform vec3 uL160Sky;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
float l160h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float l160n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(l160h(i), l160h(i + vec2(1.0, 0.0)), f.x), mix(l160h(i + vec2(0.0, 1.0)), l160h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 a = vCol; float em = 0.0; int m = int(vMat + 0.5);
  vec2 q = floor(vUV * 48.0) / 48.0;   // the game's pixels: about forty-eight to a unit
  if (m == 0) { float g = l160n(vec2(q.x * 3.0, q.y * 46.0)), r = l160n(vec2(q.x * 0.8, q.y * 7.0)); a *= 0.8 + 0.26 * g + 0.1 * r; }
  else if (m == 1) a *= 0.9 + 0.14 * l160h(q * 97.0);
  else if (m == 5) a *= 0.78 + 0.34 * l160n(vec2(q.x * 30.0, q.y * 3.0));
  else if (m == 6) a *= 0.84 + 0.22 * l160n(q * 9.0);
  else if (m == 7) a *= 0.94 + 0.08 * l160h(q * 61.0);
  else if (m == 3) em = 1.0;
  else if (m >= 9 && m <= 11) {   // Phase 162: window glass, lit by the sky outside (9 square leads, 10 diamond quarrels, 11 horn or oiled cloth)
    em = 1.0; vec2 g = m == 10 ? vec2(vUV.x + vUV.y, vUV.x - vUV.y) * 7.0 : vUV * vec2(6.0, 5.0);
    float lead = m == 11 ? 0.0 : step(0.88, max(fract(g.x), fract(g.y)));
    float mott = m == 11 ? 0.75 + 0.25 * l160n(q * 13.0) : 0.92 + 0.08 * l160h(floor(g));
    a = mix(vCol * uL160Sky * mott * 1.3, vec3(0.16, 0.15, 0.14), lead);
  }
  else if (m == 8) { em = 1.0; float fl = 0.72 + 0.3 * sin(uEye.w * 9.0 + vPos.x * 23.0 + vPos.y * 17.0) * sin(uEye.w * 5.3 + vPos.z * 40.0); a *= floor(fl * 6.0) / 6.0 + 0.1; }
  vec3 n = normalize(vNrm);
  R3DSurf s; s.albedo = a; s.pos = vPos; s.nrm = n; s.side = abs(n.x) > 0.5 ? 0.82 : (n.z < -0.5 ? 0.7 : 1.0); s.mat = 4.0; s.emissive = em; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  vec3 c = em > 0.5 ? a * 1.15 : r3dShade(s);
  oColor = vec4(c, 1.0); oAux = vec4((em > 0.5 ? 8.0 : 4.0) / 255.0, em, 0.0, 1.0);
}`;
  const GLS = { prog: null, vao: [null, null], vbo: [null, null], n: [0, 0], key: ['', ''], ms: 0 };
  let hideNow = false;
  function initGL(gl) {
    for (let k = 0; k < 2; k++) {
      GLS.vao[k] = gl.createVertexArray(); gl.bindVertexArray(GLS.vao[k]);
      GLS.vbo[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[k]); gl.bufferData(gl.ARRAY_BUFFER, 48, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 24);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 48, 40);
      GLS.key[k] = ''; GLS.n[k] = 0;
    }
    gl.bindVertexArray(null);
    if (!GLS.prog) GLS.prog = R3D.program(VS, FS, {});
  }
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pass = {
    name: 'lived160', order: 25,
    init(gl) { try { initGL(gl); } catch (e) { warnOnce('init', e); } },
    enabled(F) { return on() && !!(F.map && F.map._l160) && !F.outdoor; },
    draw(gl, F) {
      const t0 = now(), m = F.map, L = m._l160;
      if (!GLS.prog || !GLS.prog.p || !GLS.vao[0]) return;
      const sk = m.id + ':' + L.ver;
      if (GLS.key[0] !== sk) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[0]); gl.bufferData(gl.ARRAY_BUFFER, L.stat, gl.STATIC_DRAW); GLS.n[0] = L.stat.length / 12; GLS.key[0] = sk; GLS.key[1] = ''; }
      if (dynMesh(m, L) || GLS.key[1] !== sk + L.dynKey) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.vbo[1]); gl.bufferData(gl.ARRAY_BUFFER, L.dyn.length ? L.dyn : new Float32Array(12), gl.DYNAMIC_DRAW); GLS.n[1] = L.dyn.length / 12; GLS.key[1] = sk + L.dynKey; }
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      R3D.use(GLS.prog);
      { if (GLS.uSky === undefined) GLS.uSky = gl.getUniformLocation(GLS.prog.p, 'uL160Sky'); const k = HOOKS.sky ? HOOKS.sky() : [0.7, 0.75, 0.8]; if (GLS.uSky) gl.uniform3f(GLS.uSky, k[0], k[1], k[2]); }
      for (let k = 0; k < 2; k++) if (GLS.n[k]) { gl.bindVertexArray(GLS.vao[k]); gl.drawArrays(gl.TRIANGLES, 0, GLS.n[k]); }
      gl.bindVertexArray(null);
      GLS.ms = now() - t0;
    },
    dispose(gl) { try { for (let k = 0; k < 2; k++) { if (GLS.vbo[k]) gl.deleteBuffer(GLS.vbo[k]); if (GLS.vao[k]) gl.deleteVertexArray(GLS.vao[k]); } } catch (e) { /* fine */ } GLS.vbo = [null, null]; GLS.vao = [null, null]; GLS.key = ['', '']; },
  };

  // ---------------------------------------------------------------- talk
  const turn = {};
  const pick = (k, pool, e) => { const n = turn[k] = ((turn[k] == null ? Math.floor(hash((e && e._p148 && e._p148.k) || 0, 1, 160) * pool.length) : turn[k]) + 1) % pool.length; return pool[n]; };
  function talkWire() {
    const q = Q(); if (!q || !q.EXTRA) return;
    q.EXTRA.l160read = (e) => pick('r', TX.read, e);
    q.EXTRA.l160homeCombe = (e) => pick('c', TX.homeCombe, e);
    q.EXTRA.l160buy = (e) => pick('b', TX.buy, e);
    q.EXTRA.l160pray = (e) => pick('p', TX.pray, e);
    q.EXTRA.l160hide = (e) => pick('d', TX.hide, e);
    q.EXTRA.l160report = (e) => pick('o', TX.report, e);
    if (typeof NPCS !== 'undefined') for (const [id, name] of [['p160_patron', TX.patron], ['p160_reader', TX.reader], ['p160_family', TX.family], ['p160_buyer', TX.buyer], ['p160_worship', TX.worship], ['p160_hand', TX.hand], ['p161_trooper', TX.trooper]])
      if (!NPCS[id]) NPCS[id] = { name, sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: name, normal: name, blunt: name }, topics: {} };
  }

  // the standing people the earlier phases put where people now sit (the Boar's evening, the Greenhall's petitioners,
  // Rooke's patient, the Bellwether's drovers): they sit now, so the standing ones go
  const SUPERSEDED = { malting: ['p156_clerk'], tavern: ['p157_drinker'], greenhall: ['p159_petitioner'], surgery: ['p159_patient'], p22_bellwether: ['p150_drover'], p29_chandler: ['p159_customer'] };
  function supersede(m) {
    const ids = SUPERSEDED[m.id]; if (!ids || !on()) return;
    const hit = (e) => ids.some((k) => (typeof k === 'string' ? k === e.id : k.id === e.id && (!k.set || (e._p148 && e._p148.set === k.set)) && e.x >= k.area[0] && e.y >= k.area[1] && e.x <= k.area[2] && e.y <= k.area[3]));
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && e.kind === 'npc' && e.transient && e._p148 && !e._l160p && hit(e)) m.entities.splice(i, 1); }
  }

  // ---------------------------------------------------------------- the chimneys outside, over the hearths inside
  // Oakhaven's houses each have one smoking chimney (js/firesmoke.js, at a ridge end chosen by a hash; js/eaves78.js puts
  // a brick stack under it). Where a room here has a hearth, its house's chimney is moved to stand over that hearth: the
  // room's plan is laid onto the house's roof the way the door says (the door's wall to the door's wall, depth to depth).
  const isRoof = (c) => c && c.tex === 't_roof' && c.top >= 1.3 && c.top <= 1.8;
  function chimneySpots(ext) {
    ext = ext || 'oakhaven';
    const out = [];
    if (!hasG() || !G.maps) return out;
    for (const id in ROOMS) {
      const im = G.maps[id]; if (!im) continue;
      const hearth = im.entities.find((e) => e && e.kind === 'deco' && e.sprite === 'hearth' && !e._p148); if (!hearth) continue;
      let door = null; for (let y = 0; y < im.h && !door; y++) for (let x = 0; x < im.w; x++) { const c = im.get(x, y); if (c && c.portal && c.portal.map === ext) { door = { x: x + 0.5, y: y + 0.5, p: c.portal }; break; } }
      if (!door) continue;
      // inside: the way in from the door, and the room's extent along it and across it
      let ni = [0, 0]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!im.get((door.x + dx) | 0, (door.y + dy) | 0)) ni = [dx, dy];
      const ti = [-ni[1], ni[0]];
      let dMax = 0, lMin = 1e9, lMax = -1e9; for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (!im.get(x, y)) { const vx = x + 0.5 - door.x, vy = y + 0.5 - door.y, d = vx * ni[0] + vy * ni[1], l = vx * ti[0] + vy * ti[1]; dMax = Math.max(dMax, d + 0.5); lMin = Math.min(lMin, l - 0.5); lMax = Math.max(lMax, l + 0.5); }
      const hx = hearth.x - door.x, hy = hearth.y - door.y, hd = (hx * ni[0] + hy * ni[1]) / Math.max(1, dMax), hu = ((hx * ti[0] + hy * ti[1]) - lMin) / Math.max(1, lMax - lMin);
      out.push({ id, ox: door.p.x, oy: door.p.y, odir: door.p.dir || 0, hd: Math.max(0.1, Math.min(0.9, hd)), hu: Math.max(0.1, Math.min(0.9, hu)) });
    }
    return out;
  }
  function placeChimneys(m) {
    if (!m || m.id !== 'oakhaven' || !m._fs || !m._fs.chimneys) return 0;
    const list = m._fs.chimneys; let moved = 0;
    for (const e of list) if (e._l160orig && !on()) { Object.assign(e, e._l160orig); e._l160orig = null; e._e78 = null; moved++; }
    if (!on()) return moved;
    for (const sp of chimneySpots()) {
      const ne = [-Math.round(Math.cos(sp.odir)), -Math.round(Math.sin(sp.odir))], te = [-ne[1], ne[0]];
      // the house: the roof cells behind the door, all of them that join
      let start = -1; for (let k = 1; k <= 3 && start < 0; k++) { const x = Math.floor(sp.ox + ne[0] * k), y = Math.floor(sp.oy + ne[1] * k); if (isRoof(m.get(x, y))) start = y * m.w + x; }
      if (start < 0) continue;
      const seen = new Set([start]), q = [start];
      while (q.length && seen.size < 400) { const k = q.pop(), x = k % m.w, y = (k / m.w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + dy) * m.w + x + dx; if (!seen.has(n) && isRoof(m.get(x + dx, y + dy))) { seen.add(n); q.push(n); } } }
      const cells = [...seen].map((k) => [k % m.w + 0.5, ((k / m.w) | 0) + 0.5, k]);
      let dMin = 1e9, dMax = -1e9, lMin = 1e9, lMax = -1e9;
      for (const [x, y] of cells) { const d = (x - sp.ox) * ne[0] + (y - sp.oy) * ne[1], l = (x - sp.ox) * te[0] + (y - sp.oy) * te[1]; dMin = Math.min(dMin, d - 0.5); dMax = Math.max(dMax, d + 0.5); lMin = Math.min(lMin, l - 0.5); lMax = Math.max(lMax, l + 0.5); }
      const d = dMin + sp.hd * (dMax - dMin), l = lMin + sp.hu * (lMax - lMin);
      let tx = sp.ox + ne[0] * d + te[0] * l, ty = sp.oy + ne[1] * d + te[1] * l;
      const cell = cells.sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty))[0];
      if (Math.hypot(cell[0] - tx, cell[1] - ty) > 0.71) { tx = cell[0]; ty = cell[1]; }
      const ch = list.find((e) => cells.some(([x, y]) => Math.abs(e.x - x) <= 0.5 && Math.abs(e.y - y) <= 0.5)) || list.find((e) => e._l160room === sp.id);
      if (!ch) continue;
      if (!ch._l160orig) ch._l160orig = { x: ch.x, y: ch.y, yOff: ch.yOff, _fsTop: ch._fsTop, scale: ch.scale };
      const top = m.get(cell[0] | 0, cell[1] | 0).top, g = (m.lvls || m.smooth) ? m.groundAt(tx, ty) : 0;
      Object.assign(ch, { x: +tx.toFixed(2), y: +ty.toFixed(2), yOff: -(top + g + 0.03), _fsTop: top + g + 0.58, scale: ch._l160orig.scale, _l160room: sp.id });
      ch._e78 = null; moved++;
    }
    if (moved) { try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ } }
    return moved;
  }

  // Phase 161: Wethercombe's roofs (js/eaves82.js plans its flint-and-thatch houses) get a stone stack over each hearth
  // inside, laid the same way, door to door; and, as its houses are lived in and their kettles on the hook, a smoking
  // chimney on it (js/firesmoke.js draws the smoke; js/eaves78.js stands the pot on the stack).
  const COMBE_ID = 'p22_combe';
  function stackFor(sp, b) {
    const ne = [-Math.round(Math.cos(sp.odir)), -Math.round(Math.sin(sp.odir))], te = [-ne[1], ne[0]];
    let dMin = 1e9, dMax = -1e9, lMin = 1e9, lMax = -1e9;
    for (const [x, y] of [[b.x0, b.y0], [b.x1 + 1, b.y0], [b.x0, b.y1 + 1], [b.x1 + 1, b.y1 + 1]]) { const d = (x - sp.ox) * ne[0] + (y - sp.oy) * ne[1], l = (x - sp.ox) * te[0] + (y - sp.oy) * te[1]; dMin = Math.min(dMin, d); dMax = Math.max(dMax, d); lMin = Math.min(lMin, l); lMax = Math.max(lMax, l); }
    const d = dMin + sp.hd * (dMax - dMin), l = lMin + sp.hu * (lMax - lMin);
    const x = sp.ox + ne[0] * d + te[0] * l, y = sp.oy + ne[1] * d + te[1] * l;
    return { x: Math.max(b.x0 + 0.4, Math.min(b.x1 + 0.6, x)), y: Math.max(b.y0 + 0.4, Math.min(b.y1 + 0.6, y)) };
  }
  function combeStacks(m, plan) {
    if (!m || m.id !== COMBE_ID || !on() || !plan || !plan.houses) return 0;
    let n = 0;
    for (const sp of chimneySpots(COMBE_ID)) {
      let b = null;
      for (const k of [0.9, 1.5, 2.1]) { const cx = Math.floor(sp.ox - Math.round(Math.cos(sp.odir)) * k), cy = Math.floor(sp.oy - Math.round(Math.sin(sp.odir)) * k); b = plan.houses.find((q) => cx >= q.x0 && cx <= q.x1 && cy >= q.y0 && cy <= q.y1); if (b) break; }
      if (!b) continue;
      const st = stackFor(sp, b); st._l160 = sp.id; b.stacks = (b.stacks || []).filter((q) => !q._l160); b.stacks.push(st); n++;
    }
    return n;
  }
  function combeSmoke(m) {
    if (!m || m.id !== COMBE_ID || typeof EAVES78 === 'undefined') return 0;
    if (!m._fs) m._fs = { chimneys: [], fires: [] };   // (Wethercombe is built after js/firesmoke.js places its smoke)
    for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._l160ch) m.entities.splice(i, 1);
    m._fs.chimneys = m._fs.chimneys.filter((e) => !e._l160ch);
    if (!on() || (typeof GFX !== 'undefined' && GFX.smoke === false) || !peopled(COMBE_ID)) return 0;
    const plan = EAVES78.planOf(m); let n = 0;
    for (const b of plan.houses) for (const st of (b.stacks || [])) {
      if (!st._l160) continue;
      const c = m.get(st.x | 0, st.y | 0), top = c && c.top != null ? c.top : 1;
      const e = { kind: 'deco', sprite: 'chimney', x: +st.x.toFixed(2), y: +st.y.toFixed(2), scale: 0.45, yOff: -(top + 0.03), solid: false, nopick: true, transient: true, _decor: true, _fs: 'chimney', _fsTop: top + 0.58, _l160ch: st._l160, label: 'A chimney stack' };
      m._fs.chimneys.push(e); m.entities.push(e); n++;
    }
    return n;
  }

  // ---------------------------------------------------------------- the seams
  function refresh() {
    if (!hasG() || !G.map) return;
    const m = G.map;
    if (on()) structure(m); else restore(m);
    if (m.id === 'oakhaven') placeChimneys(m);
    undress(m);
    if (on() && ROOMS[m.id]) { dress(m); supersede(m); }
    try { const cam = Object.assign({}, Engine.cam); Engine.setMap(m); Object.assign(Engine.cam, cam); } catch (e) { /* next load */ }
    try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ }
  }
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () { const maps = _b.apply(this, arguments); try { for (const id in ROOMS) if (maps[id]) structure(maps[id]); } catch (e) { warnOnce('build', e); } return maps; };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function (id) {
        try { if (hasG() && G.maps && G.maps[id]) { if (on()) structure(G.maps[id]); else restore(G.maps[id]); } } catch (e) { warnOnce('structure', e); }
        const prev = hasG() ? G.map : null;
        const r = _l.apply(this, arguments);
        try { if (prev && prev !== G.map) undress(prev); if (hasG() && G.map && ROOMS[G.mapId]) { undress(G.map); if (on()) { dress(G.map); supersede(G.map); } } } catch (e) { warnOnce('dress', e); }
        try { if (hasG() && G.mapId === 'oakhaven') placeChimneys(G.map); } catch (e) { warnOnce('chimneys', e); }
        try { if (hasG() && G.mapId === COMBE_ID) combeSmoke(G.map); } catch (e) { warnOnce('combe smoke', e); }
        return r;
      };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } try { if (HOOKS.tick) HOOKS.tick(dt); } catch (e) { warnOnce('tick hook', e); } return r; };
    }
    if (typeof R3D !== 'undefined' && R3D.addPass) {
      try { R3D.addPass(pass); } catch (e) { warnOnce('pass', e); }
      try { R3D.on('frame', (F) => { hideNow = pass.enabled(F) && !!GLS.prog && !!GLS.prog.p; }); } catch (e) { warnOnce('frame', e); }
    }
    if (typeof EAVES78 !== 'undefined' && Array.isArray(EAVES78.POST)) EAVES78.POST.push((m, plan) => { try { combeStacks(m, plan); } catch (e) { warnOnce('combe stacks', e); } });
    if (typeof SPRITES21 !== 'undefined' && SPRITES21 && typeof SPRITES21.frame === 'function') {
      const _f = SPRITES21.frame;
      SPRITES21.frame = function (ents, view) { if (hideNow && ents && ents.length) { try { ents = ents.filter((e) => !e || !PIECE.has(e)); } catch (e) { /* as given */ } } return _f.call(this, ents, view); };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { try { const want = on(); if (hasG() && G.map && ROOMS[G.mapId] && want !== !!G.map._l160) refresh(); } catch (e) { warnOnce('change', e); } });
    talkWire();
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-lived160')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode('Rooms lived in '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = 'ceilings and beams, furniture in 3D, people who sit and come and go'; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-lived160'; b.type = 'button'; b.setAttribute('aria-label', 'Rooms lived in');
            const sync = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX.lived160 = !on(); if (typeof GFX.changed === 'function') GFX.changed(); refresh(); sync(); };
            sync(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  wire();

  const U = { freeAt, walkFree, hash, hashStr, mul, onWall, nearestWall, run, P2, putItem: (M, k, x, y, z, a, b) => putItem(M, k, x, y, z, a, b), groundAt };
  return { HOOKS, U, CONVERT, SUPERSEDED, entryFor, chimneySpots, placeChimneys, combeStacks, combeSmoke, TX, TEXTS, ROOMS, ROLES, C, on, structure, restore, dress, undress, refresh, seatedSprite, seatedFrom, pathTo, placesFor, taken, PEOPLE, PIECE, GLS, pass, tick, dynMesh, peopled, Mesh, DRAW };
})();
if (typeof window !== 'undefined') window.LIVED160 = LIVED160;
