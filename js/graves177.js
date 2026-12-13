// ============================================================
//  graves177 — Phase 177: the graveyard (the owner, 8 Dec 2026, on Phase 168's famine graves): "the family graves should
//  all be on the far edge of town in their own area connected by a path. place all grave stones off the road way and make
//  them all look different from one another."
//
//  CANON (Book One, the manuscript):
//    MS 308   "You stepped around the churchyard, where the graves had begun to heave in the spring ... The sexton had
//             started salting every new grave by the barrow-load, and binding the jaws of the dead with linen, and setting
//             a flat stone on each tongue, so that no corpse in Oakhaven could ring."
//    MS 849   Aldric: "I buried the Wetherby twins, and the Hale girl, and the miller's three, and eleven more that winter
//             ... in ground so hard the sexton had to burn fires on it to get the spade in."
//    MS 1951  "a stone in the churchyard with a name on it and nothing underneath."
//    MS 3418  "The churchyard, heaving. The sexton's salt lay in white drifts along the paths ... in the corner where the
//             paupers went".
//    Book Four, Part One, l. 1681: the Reach way since the law went soft (after 417): stone on the tongue, and "a second
//             stone on the marker to show that it had been done".
//  BUILT [PROPOSED unless quoted above]:
//    Oakhaven's burying ground in the far south-east corner of the town, across the Flume, against the Hedge: a knee-high
//    dry-stone wall on its two open sides (the Hedge is its other two), two taller gateposts, and a worn path from Carders'
//    Lane to the gate. Inside, the path goes on east to the far side, white with the sexton's salt. North of it the twins'
//    double stone, the Hale girl's with a ribbon, and the miller's three, small as loaves; south, along the Hedge, the
//    eleven in their row, the earth black under them where the fires were, the last four of wood in the paupers' corner.
//    The sexton's barrow of salt stands inside the gate. The two oaks already growing there stay.
//    Every marker is its own: shape (rounded, pointed, square slab, shouldered, sheared, a rough fieldstone, a ledger laid
//    flat, a double head for the twins, loaves; boards, a post, a little gabled board, a split plank), height, width, lean,
//    the rock (sarsen, granite, slate, sandstone) and its weathering, lichen and moss, the cut lines of the name and a
//    small cut sign on some (a bell, an oak leaf, a reed), and on a few a token: a cup, a ribbon, dried flowers. No
//    pebbles (Phase 194, the owner's "All six", 13 Dec): the famine dead were buried before the Reach's "stone on the
//    stone" (after 417, Book Four, Part One l. 1681), so no second stone sits on their markers. No cross: the Reach's dead were sung by the Cantor, not the Church.
//    The variety is drawn from a seeded generator (mulberry32, seed 177): the same every build, never Math.random.
//    Stones and wood are painted here, lit from the upper left as js/megaliths153.js lights its stones.
//  Switch: GFX.graves177 (an art flag, on in every preset; Options -> "The burying ground"). Off, or under GFX.plain(),
//  the ground is not laid and Phase 168's sixteen stones stand beside the chapel exactly as before. Story order: the
//  famine graves stand in every stage, as Phase 168 had them. Transient: nothing here is saved.
// ============================================================
'use strict';

const GRAVES177 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    barrow: S('The sexton\'s barrow, half full of grey salt. He salts the paths at dawn and the new graves by day.'),
    opt: S('The burying ground'),
    optSub: S('the famine graves in a walled ground at the edge of Oakhaven, each stone its own'),
  };
  const FLAG = 'graves177', OAK = 'oakhaven';
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('graves177: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  if (typeof GFX !== 'undefined') {
    if (GFX[FLAG] === undefined) GFX[FLAG] = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes(FLAG)) GFX.ART.push(FLAG);
    if (Array.isArray(GFX.FX) && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
  }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hh = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- the ground (cells)
  // The wall: knee-high dry stone along the north (y 53) and the west (x 59); the gate in the west wall at y 57, between
  // two taller posts. The Hedge is the ground's east and south sides.
  const GATE = [59, 57];
  const WALL = [];
  for (let x = 59; x <= 67; x++) WALL.push([x, 53, 0.36]);
  for (let y = 54; y <= 61; y++) if (y !== GATE[1]) WALL.push([59, y, y === GATE[1] - 1 || y === GATE[1] + 1 ? 0.62 : 0.36]);
  // the worn path from Carders' Lane (x 52-54) to the gate, a little crooked, and on through the ground, salted
  const PATH = [[55, 55], [56, 55], [56, 56], [57, 56], [57, 57], [58, 57], [59, 57]];
  const SALT = []; for (let x = 60; x <= 66; x++) SALT.push([x, 57]);
  // the black earth under the eleven (MS 849: the fires on the ground)
  const CHAR = []; for (let x = 60; x <= 67; x++) { CHAR.push([x, 60]); CHAR.push([x, 61]); }
  const T_PATH = 't_p20_track', T_SALT = 'p177_salt', T_CHAR = 'p177_char';
  const YARD = { x0: 60, y0: 54, x1: 68, y1: 62 };   // the inside, in map units (cells 60..67, 54..61)

  // the two floor textures: the salted path and the burnt earth, painted from the worn track's own pixels
  function paintTextures() {
    if (typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures) return;
    const N = 64, base = Engine.textures[T_PATH];
    const at = (x, y) => { if (base) { const c = base[(y & 63) * N + (x & 63)]; return [c & 255, (c >>> 8) & 255, (c >>> 16) & 255]; } const v = 92 + hh(x, y, 3) * 30; return [v * 1.05, v * 0.9, v * 0.7]; };
    const put = (d, x, y, r, g, b) => { d[y * N + x] = ((255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0)) >>> 0; };
    if (!Engine.textures[T_SALT]) {
      const d = new Uint32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let [r, g, b] = at(x, y);
        // drifts of salt: soft white streaks along the path's length (x), heavier at its edges, grains everywhere
        const edge = Math.min(y, 63 - y) / 32, drift = (Math.sin(x * 0.19 + Math.sin(y * 0.31) * 1.7) * 0.5 + 0.5) * (1 - edge) * 0.8;
        const grain = hh(x, y, 177) < 0.09 + drift * 0.25;
        if (grain || drift > 0.55) { const k = grain ? 0.75 : (drift - 0.55) * 1.6; r = r * (1 - k) + 226 * k; g = g * (1 - k) + 224 * k; b = b * (1 - k) + 216 * k; }
        put(d, x, y, r, g, b);
      }
      try { Engine.addTexture(T_SALT, d); } catch (e) { warnOnce('salt', e); }
    }
    if (!Engine.textures[T_CHAR]) {
      const d = new Uint32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let [r, g, b] = at(x * 3 + 7, y * 2 + 11);
        const k = 0.5 + vn(x / 6, y / 6, 5) * 0.16;   // charred: the old fires' black, with ash and a few blades come back
        r *= k; g *= k * 0.97; b *= k * 0.95;
        const a = hh(x, y, 61);
        if (a < 0.012) { r = 118; g = 114; b = 108; }
        else if (a > 0.9 && vn(x / 5, y / 5, 9) > 0.55) { r = 58; g = 74; b = 40; }
        put(d, x, y, r, g, b);
      }
      try { Engine.addTexture(T_CHAR, d); } catch (e) { warnOnce('char', e); }
    }
  }
  function texIdx(m, name) {
    if (!m.floorTextures) return -1;
    let k = m.floorTextures.indexOf(name);
    if (k < 0) { if (m.floorTextures.length >= 255) return -1; k = m.floorTextures.push(name) - 1; }
    return k;
  }
  // Lay the ground (want) or take it up. Idempotent; the wall cells are the same objects each time (so the painted walls
  // of js/painted20.js keep their face); nothing is laid over a cell something else has built on.
  function lay(m, want) {
    if (!m || m.id !== OAK || !m.cells || !m.floorCells) return false;
    const st = m._p177 || (m._p177 = { cells: new Map(), laid: null });
    const idx = (x, y) => y * m.w + x;
    if (want) {
      paintTextures();
      for (const [x, y, top] of WALL) {
        const i = idx(x, y), cur = m.cells[i];
        let c = st.cells.get(i); if (!c) { c = { tex: 't_stone', top, capTex: 't_stone', _p177: 1 }; st.cells.set(i, c); }
        if (cur === c || (cur && !cur._p177)) continue;
        m.set(x, y, c);
      }
      const tp = texIdx(m, T_PATH), ts = texIdx(m, (Engine.textures && Engine.textures[T_SALT]) ? T_SALT : T_PATH), tc = texIdx(m, (Engine.textures && Engine.textures[T_CHAR]) ? T_CHAR : T_PATH);
      const put = (list, k) => { if (k >= 0) for (const [x, y] of list) if (!m.cells[idx(x, y)]) m.setFloor(x, y, k); };
      put(PATH, tp); put(SALT, ts); put(CHAR, tc);
    } else {
      for (const [x, y] of WALL) { const i = idx(x, y); if (m.cells[i] && m.cells[i]._p177) m.set(x, y, null); }
      const mine = new Set([T_PATH, T_SALT, T_CHAR].map((n) => m.floorTextures ? m.floorTextures.indexOf(n) : -1).filter((k) => k > 0));
      for (const [x, y] of PATH.concat(SALT, CHAR)) if (mine.has(m.floorCells[idx(x, y)])) m.setFloor(x, y, 0);
    }
    st.laid = !!want;
    return true;
  }

  // ---------------------------------------------------------------- the markers
  // [x, y, who, kind]. North of the path: the twins, the Hale girl, the miller's three. South: the eleven in their row
  // along the Hedge, seven stones and then the four wooden markers of the paupers' corner.
  const PLAN = [
    [61.95, 55.55, 'twins', 'double'],
    [63.45, 55.35, 'hale', 'round'],
    [64.75, 56.2, 'miller', 'loaf'], [65.25, 56.28, 'miller', 'loaf'], [65.75, 56.18, 'miller', 'loaf'],
  ];
  const ELEVEN = ['point', 'slab', 'field', 'shoulder', 'ledger', 'slant', 'tall', 'board', 'post', 'gable', 'plank'];
  ELEVEN.forEach((k, i) => PLAN.push([60.5 + i * 0.66, 60.72, 'eleven', k]));
  const BARROW = [60.6, 58.75];
  const PX = 110, SIZE = 1.15;   // painted pixels to a world unit (a person is 1.0 tall); the markers stand a little larger than painted

  // The variety: one seeded stream, drawn in a fixed order (the plan's), so every build makes the same graveyard.
  function specs() {
    const R = mulberry32(177), rr = (a, b) => a + (b - a) * R(), pick = (a) => a[(R() * a.length) | 0];
    const ROCK = ['sarsen', 'granite', 'slate', 'sand'];
    const out = [];
    PLAN.forEach(([x, y, who, kind], i) => {
      const s = { i, x: x + rr(-0.06, 0.06), y: y + rr(-0.1, 0.1), who, kind, seed: 1770 + i * 13, lean: 0, rock: pick(ROCK), rough: rr(0.015, 0.05), foot: rr(0.1, 0.3), weather: rr(0, 1), lines: 2 + ((R() * 2) | 0), sign: null, tok: {} };
      switch (kind) {
        case 'double': Object.assign(s, { W: 0.64, H: 0.44, rock: 'sarsen', lines: 2, tok: {}, lean: 0.5 }); break;
        case 'round': Object.assign(s, { W: 0.27, H: 0.5, head: 'round', headH: 0.2, base: 0.46, top: 0.42, rock: 'granite', sign: 'bell', tok: { ribbon: [86, 104, 150] }, lean: -1 }); break;
        case 'loaf': Object.assign(s, { W: rr(0.2, 0.27), H: rr(0.13, 0.19), shape: 'boulder', base: 0.46, lines: 1, rock: ['sand', 'sarsen', 'granite'][i - 2], tok: [{}, { flowers: 1 }, { cup: 'clay' }][i - 2] }); break;
        case 'point': Object.assign(s, { W: 0.28, H: 0.6, head: 'point', headH: 0.28, base: 0.45, top: 0.4, sign: 'leaf', tok: { flowers: 1 }, lean: rr(1, 2.5) }); break;
        case 'slab': Object.assign(s, { W: 0.36, H: 0.42, head: 'square', headH: 0.08, base: 0.47, top: 0.45, tok: { cup: 'tin' }, lean: rr(-1, 0) }); break;
        case 'field': Object.assign(s, { W: 0.33, H: 0.38, head: 'round', headH: 0.4, base: 0.46, top: 0.33, rough: 0.12, rock: 'granite', lines: 0, sign: null, tok: {}, lean: rr(-2, 2) }); break;
        case 'shoulder': Object.assign(s, { W: 0.32, H: 0.52, head: 'round', headH: 0.16, base: 0.46, top: 0.44, shoulder: true, sign: 'reed', lean: rr(-3, -1.5) }); break;
        case 'ledger': Object.assign(s, { W: 0.56, H: 0.12, shape: 'lying', base: 0.48, lines: 2 }); break;
        case 'slant': Object.assign(s, { W: 0.3, H: 0.34, head: 'slant', headH: 0.34, slant: 0.95, base: 0.46, top: 0.43, rough: 0.07, lines: 1, lean: rr(2, 3.5) }); break;
        case 'tall': Object.assign(s, { W: 0.26, H: 0.66, head: 'round', headH: 0.12, base: 0.44, top: 0.34, rock: 'slate', sign: 'bell', lean: rr(-0.5, 0.5) }); break;
        case 'board': Object.assign(s, { wood: true, W: 0.26, H: 0.5, top: 'round', tok: { ribbon: [150, 70, 60] }, lean: rr(-2, -1) }); break;
        case 'post': Object.assign(s, { wood: true, W: 0.1, H: 0.46, top: 'point', lean: rr(1, 2) }); break;
        case 'gable': Object.assign(s, { wood: true, W: 0.25, H: 0.54, top: 'gable', lean: rr(-0.5, 0.5) }); break;
        case 'plank': Object.assign(s, { wood: true, W: 0.16, H: 0.4, top: 'broken', lean: rr(5, 7) }); break;
      }
      if (who === 'eleven') s.soil = 'black';
      s.weather = clamp(s.weather, 0, 1);
      out.push(s);
    });
    return out;
  }
  const SPECS = specs();

  // a sprite with room round the stone for what is set on it or beside it
  function canvas(w, h, padX, padTop) {
    const W = w + padX * 2, H = h + padTop, d = new Uint32Array(W * H);
    const set = (x, y, r, g, b) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = ((255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0)) >>> 0; };
    const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? d[y * W + x] : 0);
    const clr = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = 0; };
    const shade = (x, y, k) => { const c = get(x, y); if (!c) return; set(x, y, (c & 255) * k, ((c >>> 8) & 255) * k, ((c >>> 16) & 255) * k); };
    return { W, H, d, set, get, clr, shade, ox: padX, oy: padTop };
  }
  // the stone's own rows: its top at each column, its width at each row (of the finished pixels)
  function profile(C, x0, x1) {
    const top = [];
    for (let x = x0; x < x1; x++) { let t = -1; for (let y = 0; y < C.H; y++) if (C.get(x, y)) { t = y; break; } top.push(t); }
    return top;
  }
  function rowSpan(C, y) { let a = -1, b = -1; for (let x = 0; x < C.W; x++) if (C.get(x, y)) { if (a < 0) a = x; b = x; } return [a, b]; }

  // value noise, for the stone's broad mottling and its streaks
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hh(xi, yi, s), b = hh(xi + 1, yi, s), c = hh(xi, yi + 1, s), d = hh(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const ROCKS = { sarsen: [156, 148, 130], granite: [140, 140, 138], slate: [92, 98, 108], sand: [170, 140, 106] };
  // The outline of a dressed stone, in its own pixels (w x h, the foot on the last row): is (x, y) inside?
  function stoneShape(s, w, h) {
    const S0 = s.seed, cx = w / 2, base = s.base || 0.46, topW = s.top || base * 0.92, hd = Math.max(1, Math.round((s.headH || 0.15) * h));
    const lean = (y) => (s.lean || 0) * (1 - y / (h - 1));
    const halfAt = (y) => (topW + (base - topW) * (y / (h - 1))) * w;
    const chip = (x, y) => s.weather > 0.55 && hh(x, y, S0 + 71) < (s.weather - 0.55) * 0.35;   // the arris chipped away
    return (x, y) => {
      if (y < 0 || y >= h) return false;
      const u0 = x + 0.5 - cx - lean(y);
      if (s.kind === 'loaf') { const u = u0 / (w * 0.48), t = (h - 1) * (1 - Math.pow(Math.max(0, 1 - u * u), 0.55)) + (vn(x * 0.4, 1, S0) - 0.5) * 2; return Math.abs(u) < 1 && y >= t; }
      if (s.kind === 'ledger') { const u = Math.abs(u0) / (w * 0.48); return u < 1 && y >= (u > 0.92 ? (u - 0.92) * 25 : 0); }
      if (s.kind === 'field') { const ang = Math.atan2(y - h * 0.62, u0), r = Math.hypot(u0 / (w * 0.47), (y - h * 0.62) / (h * 0.62)), wob = (vn(ang * 2.2 + 3, 0.5, S0) - 0.5) * 0.34; return y >= h * 0.6 ? Math.abs(u0) < w * 0.47 * (1 + wob * 0.4) : r < 1 + wob; }
      const hw = halfAt(y); if (Math.abs(u0) > hw) return false;
      if (chip(x, y) && (Math.abs(Math.abs(u0) - hw) < 1.2 || y < hd * 0.3)) return false;
      const u = u0 / Math.max(1, halfAt(hd));
      if (y >= hd) {
        if (s.shoulder) return true;
        return true;
      }
      // the head
      if (s.kind === 'double') { const v = (Math.abs(u) - 0.5) * 2; return y >= hd * (1 - Math.sqrt(Math.max(0, 1 - v * v))); }
      if (s.shoulder) { const v = u / 0.62; return Math.abs(v) < 1 && y >= hd * (1 - Math.sqrt(Math.max(0, 1 - v * v))); }
      if (s.head === 'point') return y >= hd * Math.pow(Math.abs(u), 0.85) * (1 + (u > 0 ? 0.04 : 0));
      if (s.head === 'square') return !(Math.abs(u) > 0.9 && y < (Math.abs(u) - 0.9) * hd * 10);
      if (s.head === 'slant') { const t = hd * (0.5 + 0.5 * u * (s.slant || 0.9)) + (hh(x >> 1, 7, S0) - 0.5) * 3 + (vn(x * 0.5, 2, S0) - 0.5) * 3; return y >= t; }
      return y >= hd * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))));   // round
    };
  }
  function paintStone(name, s) {
    const w = Math.max(10, Math.round(s.W * PX)), h = Math.max(8, Math.round(s.H * PX));
    const padX = (s.tok.cup || s.tok.flowers || s.tok.ribbon ? 9 : 1) + Math.ceil(Math.abs(s.lean || 0)), padTop = s.tok.pebbles ? 7 : 1;
    const C = canvas(w, h, padX, padTop), S0 = s.seed, R = mulberry32(S0);
    const inS = stoneShape(s, w, h), at = (x, y) => inS(x, y);
    const [r0, g0, b0] = ROCKS[s.rock] || ROCKS.sarsen, wear = s.weather;
    const lichen = []; const nL = Math.round(wear * 5 + (s.rock === 'slate' ? 0 : 1));
    for (let k = 0; k < nL; k++) lichen.push([R() * w, h * (0.1 + R() * 0.6), 1.2 + R() * 2.2, R() < 0.5 ? [196, 164, 82] : [168, 176, 146]]);
    const mossTop = h * (1 - s.foot * (0.6 + wear * 0.8));
    for (let y = 0; y < h; y++) for (let x = -padX; x < w + padX; x++) {
      if (!at(x, y)) continue;
      // the light from the upper left: the left arris and the top catch it, the right falls into shade
      const L = !at(x - 1, y) || !at(x - 2, y), Rt = !at(x + 1, y) || !at(x + 2, y), T = !at(x, y - 1), T2 = !at(x, y - 2);
      let k = 1;
      if (s.kind === 'ledger' && y < 3) k = 1.22 - y * 0.05;   // the ledger's top face
      else if (T) k = 1.24; else if (T2) k = 1.12;
      if (L) k *= 1.12; if (Rt) k *= 0.74;
      if (s.kind === 'loaf' || s.kind === 'field') { const u = (x + 0.5 - w / 2) / (w / 2); k *= 1.06 - u * 0.2 - (y / h) * 0.12; }
      // the face: broad mottling, fine grain, granite's speckle, rain-streaks from the head on the weathered stones
      const mot = vn(x / 7, y / 7, S0) * 0.14 - 0.07, grain = (hh(x, y, S0 + 3) - 0.5) * (s.rock === 'slate' ? 0.04 : 0.08);
      let r = r0 * (1 + mot + grain) * k, g = g0 * (1 + mot + grain) * k, b = b0 * (1 + mot + grain) * k;
      if (s.rock === 'granite') { const sp = hh(x, y, S0 + 9); if (sp < 0.07) { r *= 0.7; g *= 0.7; b *= 0.72; } else if (sp > 0.96) { r *= 1.15; g *= 1.15; b *= 1.12; } }
      const st = vn(x * 0.6, y * 0.05, S0 + 5); if (st > 0.62 - wear * 0.12) { const a = Math.min(1, (st - 0.62 + wear * 0.12) * 4) * (0.12 + wear * 0.22) * (y / h + 0.3); r *= 1 - a; g *= 1 - a * 0.9; b *= 1 - a * 0.85; }
      r *= 1 - wear * 0.14; g *= 1 - wear * 0.12; b *= 1 - wear * 0.1;
      // lichen: a few rosettes, pale grey-green or the orange crust
      for (const [lx, ly, lr, lc] of lichen) { const d = Math.hypot(x - lx, y - ly) + (hh(x, y, S0 + 11) - 0.5) * 1.2; if (d < lr) { const a = d < lr - 0.8 ? 0.7 : 0.4; r = r * (1 - a) + lc[0] * k * a; g = g * (1 - a) + lc[1] * k * a; b = b * (1 - a) + lc[2] * k * a; } }
      // moss at the foot, its edge ragged
      if (y > mossTop + (vn(x * 0.5, 0, S0 + 13) - 0.5) * 6 && hh(x, y, S0 + 17) > 0.25) { const a = 0.75; r = r * (1 - a) + 66 * k * a; g = g * (1 - a) + 92 * k * a; b = b * (1 - a) + 44 * k * a; }
      if (y >= h - 3) { const ao = 0.62 + (h - 1 - y) * 0.12; r *= ao; g *= ao; b *= ao; }   // where it meets the ground
      C.set(x + padX, y + padTop, r, g, b);
    }
    // the name, cut: short lines under the head (shallower on the weathered stones), and a small cut sign above them
    let topY = C.H; for (let y = 0; y < C.H && topY === C.H; y++) for (let x = 0; x < C.W; x++) if (C.get(x, y)) { topY = y; break; }
    const body = C.H - topY, cut = 0.52 + wear * 0.22;
    const carve = (x, y) => { if (!C.get(x, y) || !C.get(x, y + 1) || !C.get(x - 1, y) || !C.get(x + 1, y)) return; C.shade(x, y, cut); C.shade(x, y + 1, 1.12); };
    const midAt = (y) => { const [a, b] = rowSpan(C, y); return a < 0 ? [-1, -1, 0] : [a, b, Math.round((a + b) / 2)]; };
    if (s.kind === 'double') {
      for (const side of [-1, 1]) for (let l = 0; l < s.lines; l++) { const y = Math.round(topY + body * (0.4 + l * 0.12)), len = Math.round(w * (0.28 - l * 0.07)), c = Math.round(C.W / 2 + side * w / 4); for (let x = c - (len >> 1); x <= c + (len >> 1); x++) if (R() > wear * 0.25) carve(x, y); }
      for (const side of [-1, 1]) { const c = Math.round(C.W / 2 + side * w / 4), y0 = Math.round(topY + body * 0.2); for (let y = 0; y < 5; y++) { const hw = y < 2 ? 0.6 : 0.6 + (y - 1) * 0.5; for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) carve(x, y0 + y); } }
    } else if (s.kind === 'ledger') {
      for (let l = 0; l < s.lines; l++) { const y = Math.round(topY + body * (0.45 + l * 0.25)), [, , c] = midAt(y), len = Math.round(w * (0.5 - l * 0.14)); for (let x = c - (len >> 1); x <= c + (len >> 1); x++) if (R() > wear * 0.3 && C.get(x, y)) C.shade(x, y, cut); }
    } else if (s.kind !== 'field') {
      for (let l = 0; l < s.lines; l++) {
        const y = Math.round(topY + body * ((s.sign ? 0.42 : s.kind === 'loaf' ? 0.45 : 0.3) + l * 0.11)), [a, b, c] = midAt(y); if (a < 0) continue;
        const len = Math.round((b - a) * (0.6 - l * 0.12 - R() * 0.1));
        for (let x = c - (len >> 1); x <= c + (len >> 1); x++) if (R() > wear * 0.25) carve(x, y);
      }
      if (s.sign) {
        const y0 = Math.round(topY + body * 0.2), [, , c] = midAt(y0 + 3);
        if (s.sign === 'bell') { for (let y = 0; y < 6; y++) { const hw = y < 2 ? 0.6 : 0.6 + (y - 1) * 0.55; for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) carve(x, y0 + y); } carve(c, y0 + 6); }
        else if (s.sign === 'leaf') { for (let y = 0; y < 7; y++) { const hw = Math.sin((y + 0.5) / 7 * Math.PI) * 2.2; carve(Math.round(c - hw), y0 + y); carve(Math.round(c + hw), y0 + y); if (y % 2) carve(c, y0 + y); } carve(c, y0 + 7); }
        else if (s.sign === 'reed') { for (let y = 0; y < 8; y++) carve(c, y0 + y); carve(c - 1, y0 + 2); carve(c + 1, y0 + 2); carve(c + 1, y0 + 5); }
      }
    }
    // the earth at the foot: black under the eleven (the fires), dark soil under the rest
    const [fa, fb] = rowSpan(C, C.H - 1);
    if (fa >= 0) for (let y = C.H - 2; y < C.H; y++) for (let x = fa - 1; x <= fb + 1; x++) { const v = hh(x, y, S0) * 10; if (s.soil === 'black') C.set(x, y, 30 + v, 27 + v, 25 + v); else C.set(x, y, 52 + v, 42 + v, 32 + v); }
    tokens(C, s, padX, w);
    return C;
  }

  // the wooden markers of the paupers' corner: weathered boards, a post, a little gabled board, a split plank
  function paintWood(name, s) {
    const w = Math.max(6, Math.round(s.W * PX)), h = Math.max(10, Math.round(s.H * PX));
    const padX = Math.ceil(Math.abs(s.lean || 0)) + (s.tok.ribbon ? 8 : 2), C = canvas(w, h, padX, 2), S0 = s.seed, R = mulberry32(S0);
    const grey = 0.45 + s.weather * 0.45;   // how far the wood has gone silver
    const shear = (y) => (s.lean || 0) * (1 - y / h);
    const post = s.kind === 'board' || s.kind === 'gable';
    const postW = Math.max(3, Math.round(w * 0.28)), boardH = Math.round(h * 0.55);
    const inside = (x, y) => {
      const xc = x - shear(y);
      if (s.kind === 'post') { const tip = s.top === 'point' ? Math.abs(xc + 0.5 - w / 2) * 1.4 : 0; return xc >= 0 && xc < w && y >= tip; }
      if (s.kind === 'plank') { const jag = Math.round(hh(Math.round(xc), 3, S0) * 5 + (xc / w) * 4); return xc >= 0 && xc < w && y >= jag; }
      if (post && y >= boardH + (s.kind === 'gable' ? 6 : 0)) return Math.abs(xc + 0.5 - w / 2) < postW / 2;
      if (s.kind === 'gable') { const rh = 6; if (y < rh) return Math.abs(xc + 0.5 - w / 2) <= (y + 1) * (w / 2 + 2) / rh; return xc >= 1 && xc < w - 1 && y < boardH + 6; }
      const rt = Math.round(w * 0.35); if (y < rt) { const u = (xc + 0.5 - w / 2) / (w / 2), d = 1 - Math.sqrt(Math.max(0, 1 - u * u)); return Math.abs(u) <= 1 && y >= rt * d; }
      return xc >= 0 && xc < w && y < boardH;
    };
    for (let y = 0; y < h; y++) for (let x = -padX; x < w + padX; x++) {
      if (!inside(x, y)) continue;
      const xc = x - shear(y), seam = false;
      const g = Math.sin(xc * 1.7 + Math.sin(y * 0.13 + xc) * 1.3) * 0.5 + 0.5, n = hh(Math.round(xc), y, S0);
      let r = 118 + g * 22 + n * 10, gg = 98 + g * 18 + n * 8, b = 74 + g * 12 + n * 6;
      const grv = (r + gg + b) / 3; r = r * (1 - grey) + grv * 1.02 * grey; gg = gg * (1 - grey) + grv * grey; b = b * (1 - grey) + grv * 1.03 * grey;
      if (seam) { r *= 0.45; gg *= 0.45; b *= 0.45; }
      const edge = !inside(x - 1, y) || !inside(x + 1, y); if (edge) { r *= 0.72; gg *= 0.72; b *= 0.72; } else if (!inside(x, y - 1)) { r *= 1.18; gg *= 1.18; b *= 1.15; }
      if (hh(Math.round(xc) >> 1, y >> 2, S0 + 9) < 0.04) { r *= 0.6; gg *= 0.6; b *= 0.6; }          // a knot, a split
      const low = y / h; if (low > 0.8) { const k = 1 - (low - 0.8) * 2.2; r *= k; gg *= k; b *= k; if (hh(x, y, S0 + 4) > 0.6) { r = 60; gg = 84; b = 40; } }   // the wet foot, and moss
      else if (hh(x >> 1, y >> 1, S0 + 31) > 0.988) { r = r * 0.5 + 100; gg = gg * 0.5 + 106; b = b * 0.5 + 84; }   // a crust of lichen
      C.set(x + padX, y + 2, r, gg, b);
    }
    // the name, burnt in with a hot iron: short dark strokes across the board
    {
      const rows = s.kind === 'post' ? [0.3, 0.42] : s.kind === 'plank' ? [0.3] : [0.42, 0.56, 0.68].map((k) => k * boardH / h);
      for (const k of rows) {
        const y = Math.round(h * k) + 2, [a, b] = rowSpan(C, y); if (a < 0) continue;
        if (s.kind === 'post') { for (let yy = y; yy < y + 3; yy++) { const [a2, b2] = rowSpan(C, yy); if (a2 >= 0) C.shade(((a2 + b2) >> 1), yy, 0.35); } continue; }
        for (let x = a + 2; x <= b - 2; x++) if ((x - a) % 4 !== 1 && R() > 0.25 + s.weather * 0.25) C.shade(x, y, 0.4);
      }
    }
    // dark soil at the foot
    const [fa, fb] = rowSpan(C, C.H - 1);
    if (fa >= 0) for (let y = C.H - 2; y < C.H; y++) for (let x = fa - 1; x <= fb + 1; x++) { const v = hh(x, y, S0) * 10; C.set(x, y, 30 + v, 27 + v, 25 + v); }
    tokens(C, s, padX, w);
    return C;
  }

  // what the living have left: a cup, a ribbon, a few dried flowers (pebbles, the second stone, are drawn if a spec asks;
  // since Phase 194 none of the famine graves does)
  function tokens(C, s, padX, w) {
    const R = mulberry32(s.seed + 5), t = s.tok || {};
    if (t.pebbles) {
      const top = profile(C, 0, C.W), cols = []; for (let x = 0; x < C.W; x++) if (top[x] > 0) cols.push(x);
      for (let p = 0; p < t.pebbles && cols.length; p++) {
        const x = cols[Math.round((cols.length - 1) * (0.3 + 0.4 * (t.pebbles === 1 ? 0.5 : p / Math.max(1, t.pebbles - 1)) + (R() - 0.5) * 0.1))], ty = top[x] + 1;
        const rx = 2 + (R() * 1.5) | 0, ry = 1.5 + R(), v = 96 + R() * 60, tint = R();
        for (let y = -Math.ceil(ry) * 2; y <= 0; y++) for (let xx = -rx; xx <= rx; xx++) {
          const e = (xx / (rx + 0.5)) ** 2 + ((y + ry) / (ry + 0.5)) ** 2; if (e > 1) continue;
          const l = 1 + (y < -ry ? 0.15 : -0.1) + (xx < 0 ? 0.08 : -0.08);
          C.set(x + xx, ty + y, v * l * (tint > 0.5 ? 1.05 : 0.95), v * l, v * l * (tint > 0.5 ? 0.92 : 1.02));
        }
      }
    }
    if (t.ribbon) {
      const [rc, gc, bc] = t.ribbon, H = C.H; let y0 = Math.round(H * (s.wood ? 0.3 : 0.32)), [a, b] = rowSpan(C, y0);
      if (a >= 0) {
        for (let x = a; x <= b; x++) { const sag = Math.round(Math.sin((x - a) / Math.max(1, b - a) * Math.PI) * 1); for (let k = 0; k < 2; k++) C.set(x, y0 + sag + k, rc * (k ? 0.78 : 1), gc * (k ? 0.78 : 1), bc * (k ? 0.78 : 1)); }
        for (const [dx, len] of [[1, Math.round(H * 0.22)], [3, Math.round(H * 0.16)]]) for (let k = 0; k < len; k++) { const x = b + dx + Math.round(Math.sin(k * 0.6) * 0.8), f = 0.85 - k / len * 0.25; C.set(x, y0 + 1 + k, rc * f, gc * f, bc * f); }
      }
    }
    if (t.cup) {
      const [a, b] = rowSpan(C, C.H - 3), x0 = b + 1 - 2, y1 = C.H - 2, tin = t.cup === 'tin';
      for (let y = y1 - 5; y <= y1; y++) for (let x = x0; x < x0 + 5; x++) { const l = x === x0 ? 1.2 : x === x0 + 4 ? 0.7 : 1; if (tin) C.set(x, y, 128 * l, 134 * l, 140 * l); else C.set(x, y, 150 * l, 96 * l, 62 * l); }
      for (let x = x0; x < x0 + 5; x++) C.set(x, y1 - 5, tin ? 60 : 70, tin ? 62 : 46, tin ? 66 : 34);   // the dark of its mouth
      C.set(x0 + 5, y1 - 4, tin ? 110 : 130, tin ? 116 : 84, tin ? 122 : 54); C.set(x0 + 6, y1 - 3, tin ? 110 : 130, tin ? 116 : 84, tin ? 122 : 54); C.set(x0 + 5, y1 - 2, tin ? 100 : 120, tin ? 106 : 78, tin ? 112 : 50);
    }
    if (t.flowers) {
      const [a] = rowSpan(C, C.H - 3), x0 = Math.max(1, a - 3), y1 = C.H - 2;
      for (let k = 0; k < 6; k++) {
        const x = x0 + (k % 3) * 2 - 1 + ((R() * 2) | 0), len = 4 + ((R() * 4) | 0);
        for (let y = 0; y < len; y++) C.set(x + (y > len / 2 && k % 2 ? 1 : 0), y1 - y, 74, 82, 48);
        const fl = [[196, 170, 96], [150, 120, 160], [214, 206, 188]][k % 3], f = 0.75 + R() * 0.2;
        C.set(x, y1 - len, fl[0] * f, fl[1] * f, fl[2] * f); C.set(x + 1, y1 - len, fl[0] * f * 0.85, fl[1] * f * 0.85, fl[2] * f * 0.85);
      }
    }
  }

  // the sexton's barrow: a wooden barrow on its wheel, the tray heaped with grey salt
  function paintBarrow() {
    const W = 52, H = 34, C = canvas(W, H, 0, 0);
    const wood = (x, y, k) => { const n = hh(x, y, 9) * 12; C.set(x, y, (112 + n) * k, (90 + n) * k, (66 + n) * k); };
    for (let y = 14; y < 25; y++) { const k = (y - 14) / 11, x0 = Math.round(4 + k * 6), x1 = Math.round(40 - k * 4); for (let x = x0; x <= x1; x++) wood(x, y, y === 14 || x === x0 || x === x1 ? 0.78 : (y % 4 === 1 ? 0.84 : 1)); }
    for (let x = 30; x < 52; x++) { const y = Math.round(16 + (x - 30) * 0.45); wood(x, y, 0.9); wood(x, y + 1, 0.7); }
    for (let y = 24; y < 33; y++) { wood(34, y, 0.75); wood(35, y, 0.85); }
    for (let y = 20; y < 34; y++) for (let x = 1; x < 16; x++) { const d = Math.hypot(x - 8, y - 27); if (d > 6.6) continue; const rim = d > 5.2, hub = d < 1.6, spoke = !rim && !hub && (Math.abs(x - 8) < 0.7 || Math.abs(y - 27) < 0.7 || Math.abs(Math.abs(x - 8) - Math.abs(y - 27)) < 0.8); if (rim || hub || spoke) C.set(x, y, rim ? 58 : 84, rim ? 50 : 68, rim ? 44 : 50); }
    for (let x = 7; x <= 38; x++) { const top = Math.round(14 - Math.sin((x - 7) / 31 * Math.PI) * 6 - hh(x, 1, 4) * 1.5); for (let y = top; y < 15; y++) { const v = 180 + hh(x, y, 7) * 40 - (y - top) * 3; C.set(x, y, v, v * 0.99, v * 0.96); } }
    return C;
  }

  const SPRITES = { barrow: 'p177_barrow' };
  let painted = false;
  function paintAll() {
    if (painted || typeof Engine === 'undefined' || !Engine.addSprite) return painted;
    try {
      for (const s of SPECS) {
        const name = 'p177_g' + s.i, C = s.wood ? paintWood(name, s) : paintStone(name, s);
        Engine.addSprite(name, { w: C.W, h: C.H, data: C.d, hs: C.H / PX * SIZE, cx: 0.5, dy: 0 });
      }
      const B = paintBarrow(); Engine.addSprite(SPRITES.barrow, { w: B.W, h: B.H, data: B.d, hs: B.H / PX * 1.0, cx: 0.5, dy: 0 });
      painted = true;
    } catch (e) { warnOnce('paint', e); }
    return painted;
  }

  // ---------------------------------------------------------------- the markers in the town
  const LABEL = () => { const T = typeof FAMINE168 !== 'undefined' && FAMINE168.TX ? FAMINE168.TX : {}; return (who) => T[who] || ''; };
  // stand a thing on the lowest ground under its foot (js/settle154.js's rule; that module leaves transient things alone)
  function settle(m, e) {
    if (typeof m.groundAt !== 'function') return;
    const g0 = m.groundAt(e.x, e.y), rr = Math.max(0.2, e.radius * 0.9); let gmin = g0;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, g = m.groundAt(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr); if (g < gmin) gmin = g; }
    const d = g0 - gmin; if (d > 0.06 && d <= 0.5) e.yOff = +d.toFixed(3);
  }
  function place(m) {
    if (!m || m.id !== OAK || m.entities.some((e) => e && e._p177)) return 0;
    if (!paintAll()) return 0;
    const lab = LABEL(); let k = 0;
    for (const s of SPECS) {
      if (m.get(s.x | 0, s.y | 0)) continue;   // never into a wall
      const e = { kind: 'deco', sprite: 'p177_g' + s.i, x: s.x, y: s.y, scale: 1, solid: true, radius: +clamp(s.W * 0.42, 0.06, 0.2).toFixed(3), label: lab(s.who), transient: true, _decor: true, _p177: s.who };
      settle(m, e); m.entities.push(e); k++;
    }
    const b = { kind: 'deco', sprite: SPRITES.barrow, x: BARROW[0], y: BARROW[1], scale: 1, solid: true, radius: 0.2, label: TX.barrow, transient: true, _decor: true, _p177: 'barrow' };
    settle(m, b); m.entities.push(b);
    return k;
  }
  function strip(m, key) {
    if (!m || !m.entities) return 0;
    const n = m.entities.length;
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && e[key] && e.transient) m.entities.splice(i, 1); }
    return n - m.entities.length;
  }
  // bring a map to the switch: the ground and the markers, or Phase 168's stones by the chapel
  function sync(m) {
    if (!m || m.id !== OAK) return;
    const want = on();
    lay(m, want);
    if (want) { strip(m, '_p168'); place(m); }
    else { strip(m, '_p177'); try { if (typeof FAMINE168 !== 'undefined' && FAMINE168.place) FAMINE168.place(m); } catch (e) { warnOnce('p168', e); } }
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    if (typeof buildOakhaven === 'function') {
      const _b = buildOakhaven;
      buildOakhaven = function () { const m = _b.apply(this, arguments); try { lay(m, on()); } catch (e) { warnOnce('build', e); } return m; };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.mapId === OAK) sync(G.map); } catch (e) { warnOnce('load', e); } return r; };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => {
      try {
        if (!hasG() || !G.maps) return;
        const m = G.maps[OAK]; if (m) lay(m, on());
        if (G.map && G.map.id === OAK) { if (G.map !== m) lay(G.map, on()); sync(G.map); }
        if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate();
      } catch (e) { warnOnce('change', e); }
    });
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-graves177')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.opt + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSub; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-graves177'; b.type = 'button'; b.setAttribute('aria-label', TX.opt);
            const show = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX[FLAG] = !on(); if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); if (typeof GFX.changed === 'function') GFX.changed(); show(); };
            show(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, FLAG, on, SPECS, PLAN, WALL, PATH, SALT, CHAR, GATE, YARD, BARROW, lay, place, sync, strip, paintAll, settle };
})();
if (typeof window !== 'undefined') window.GRAVES177 = GRAVES177;
