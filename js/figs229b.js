// ============================================================
//  figs229b — Phase 229: Lyra Ashgrove, moving, by the book (a sheet for js/moves221.js; asked for through js/people229.js).
//
//  "She was small and dark and plainly dressed, with a rag wrapped round her right hand" (Book One, l.1406). She is thirty-three, tired,
//  and she listens. She "was not a fighter and knew it" (l.4499); she sings "with her hands at her sides" (l.6292), and nowhere with her
//  arms thrown wide. So: nothing quick but the whistle, nothing for show. If a move looks trained or sung to a hall, it is wrong.
//
//  Her clothes are the day's (PEOPLE229.dress): `shawl`, her mother's, until the Rite; `shift`, "white wool, new" and "sandals of pale
//  leather" (l.2942), with the blood on it once the needle has been in ("Blood came at once", l.3118; l.3152, 3816: from the Hold on); `coat`, from the ship
//  on, the same shift "stiff and black down the front" under "Vane's own coat" (l.3952). One set of moves for all of them.
//
//  She is made of the pieces in the sprite `lyra_parts` (tools/art/foes221/lyra229.py, out of the two paintings of 30 Dec 2026): each piece is
//  whole, with what the painting hid behind another painted in, and each is given a depth of its own here, so from the side she has a chest, a
//  waist, a skirt that widens, a face and a knot of hair. The skirt is one body; when she sits or kneels it goes over her knees in two.
//
//  Moves: stand, walk, talk, hum, sing (singWalk by itself, when she sings and walks), cost (costWalk), whistle, point, breathe, ground, sit
//  (on the ground), seat (on a thing 0.25 high), slate, show, wipe (sat, if that is how she is), kneel, drop, door, hush, hurt, down, work,
//  hand, stool, heart, wrist, mouth, carry. Every pose and time is [PROPOSED]; what is from the book has its line beside it.
//  Places are painting pixels (she is 170 of them tall); hands are placed from the shoulders, x to her left, y forward, z up.
// ============================================================
'use strict';

const FIGS229B = (() => {
  if (typeof MOVES221 === 'undefined' || !MOVES221 || typeof MOVES203 === 'undefined') return null;
  const E = MOVES203.engine, N3 = E.N3, clamp = E.clamp, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2, mix = (a, b, u) => a + (b - a) * u, S1 = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((z || 0) | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  // PARTS (made by tools/art/foes221/lyra229.py: where each piece lies in the sprite, its size, and its place in the painting)
  const MID = {A: 62.8, B: 65.2, W: 65.2, dressW: 62.8};   // the middle of each painted head, and of the white dress
  const PARTS = {armFLA: [359,605,25,69,4,0], armFLB: [0,605,28,70,0,0], armFLW: [385,605,25,69,4,0], armFRA: [411,605,27,69,3,0], armFRB: [439,605,26,69,5,0], armFRW: [466,605,27,69,3,0], armULA: [299,525,23,77,2,1], armULB: [199,525,24,78,4,0], armULW: [323,525,23,77,2,1], armURA: [347,525,23,77,2,1], armURB: [224,525,24,78,4,0], armURW: [371,525,23,77,2,1], bootL: [395,525,29,77,67,262], bootR: [249,525,24,78,36,262], chalk: [0,779,3,9,0,0], crownA: [259,676,41,38,1,1], crownB: [301,676,43,38,1,1], f_downA: [451,676,28,35,50,20], f_downB: [480,676,27,35,52,19], f_downW: [0,743,27,35,52,19], f_humA: [28,743,28,35,50,20], f_humB: [57,743,27,35,52,19], f_humW: [85,743,27,35,52,19], f_painA: [113,743,28,35,50,20], f_painB: [142,743,27,35,52,19], f_painW: [170,743,27,35,52,19], f_singA: [198,743,28,35,50,20], f_singB: [227,743,27,35,52,19], f_singW: [255,743,27,35,52,19], f_whistleA: [283,743,28,35,50,20], f_whistleB: [312,743,27,35,52,19], f_whistleW: [340,743,27,35,52,19], gorget: [486,743,24,11,51,52], hand0L: [400,743,13,29,5,0], hand0R: [414,743,14,29,7,0], hand1L: [429,743,12,26,10,5], hand1R: [442,743,11,24,9,5], hand2L: [454,743,15,22,5,0], hand2R: [470,743,15,22,6,0], hand3L: [368,743,15,31,5,0], hand3R: [384,743,15,31,6,0], headA: [116,676,47,65,40,0], headAr: [164,676,47,65,40,0], headB: [0,676,57,66,36,0], headBr: [454,525,57,75,36,0], headW: [58,676,57,66,36,0], hs_downA: [29,605,54,70,0,0], hs_downB: [59,349,54,82,0,0], hs_downW: [114,349,54,82,0,0], hs_humA: [84,605,54,70,0,0], hs_humB: [169,349,54,82,0,0], hs_humW: [224,349,54,82,0,0], hs_painA: [139,605,54,70,0,0], hs_painB: [279,349,54,82,0,0], hs_painW: [334,349,54,82,0,0], hs_singA: [194,605,54,70,0,0], hs_singB: [389,349,54,82,0,0], hs_singW: [444,349,54,82,0,0], hs_upA: [249,605,54,70,0,0], hs_upB: [0,442,54,82,0,0], hs_upW: [55,442,54,82,0,0], hs_whistleA: [304,605,54,70,0,0], hs_whistleB: [110,442,54,82,0,0], hs_whistleW: [165,442,54,82,0,0], sandalL: [425,525,28,77,68,262], sandalR: [274,525,24,78,36,262], shawl: [379,176,101,94,13,40], shawlS: [318,176,60,100,0,0], shawlr: [216,176,101,109,13,42], skirtA: [354,0,107,172,10,121], skirtAr: [0,176,107,172,10,121], skirtB: [0,0,117,175,7,119], skirtBr: [118,0,117,175,7,119], skirtS: [236,0,117,175,7,119], skirtW: [108,176,107,172,10,121], slate0: [345,676,52,38,0,0], slate1: [398,676,52,38,0,0], stoolL: [0,349,58,92,1,0], stoolS: [4,779,60,6,0,0], strands: [212,676,46,51,43,37], torsoA: [220,442,59,79,34,50], torsoB: [280,442,78,79,27,50], torsoBr: [359,442,78,79,27,50], torsoS: [0,525,78,79,27,50], torsoW: [79,525,59,79,34,50], torsoWr: [139,525,59,79,34,50]};
  // PARTS end
  const W0 = 100, H0 = 170, CX = 50, K = 2, HS = 148 / 160;   // she is 148 to Kaelen's 160 [PROPOSED: the book says "small"]

  // ---------------------------------------------------------------- the dresses: which pieces, where the middle of each painting is, and her joints
  const joints = (sx, sy, a) => ({ root: [CX, 69], neck: [CX, 24.5], shR: [CX - sx, sy], shL: [CX + sx, sy], elbowR: [CX - sx, sy + 28.5], elbowL: [CX + sx, sy + 28.5], handR: [CX - sx, sy + 57], handL: [CX + sx, sy + 57], hipR: [CX - 6.4, 75], hipL: [CX + 6.4, 75], kneeR: [CX - 6.6, 118], kneeL: [CX + 6.6, 118], ankleR: [CX - a, 161], ankleL: [CX + a, 161] });
  const WEAR = {
    shawl: { key: 'lyraN229', J: joints(12.6, 34, 7), d: 'A', c: MID.A, boot: 'boot', bc: MID.A, pages: 13 },
    shift: { key: 'lyraW229', J: joints(13.4, 33, 7), d: 'W', c: MID.dressW, boot: 'sandal', bc: MID.dressW, head: 'W', pages: 13 },
    stained: { key: 'lyraS229', J: joints(13.4, 33, 7), d: 'W', c: MID.dressW, boot: 'sandal', bc: MID.dressW, stain: true, head: 'B', pages: 13 },
    coat: { key: 'lyraC229', J: joints(17.4, 37, 7), d: 'B', c: MID.B, boot: 'boot', bc: MID.A, pages: 16 },
  };
  const FACES = ['', 'sing', 'hum', 'pain', 'down', 'whistle'];

  let blank = null;
  const paint = () => { const P = Engine.sprites.lyra_parts; if (!P || !(P.data instanceof Uint32Array)) return null; if (!blank || blank.of !== P) blank = { w: W0, h: H0, data: new Uint32Array(W0 * H0), hs: HS, cx: 0.5, dy: 0, of: P }; return blank; };

  // ---------------------------------------------------------------- the pieces, laid down on their pages and given their depths
  const lens = (tab) => (y) => { let i = 0; while (i < tab.length - 2 && y > tab[i + 1][0]) i++; const a = tab[i], b = tab[i + 1]; return mix(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); };
  const CHEST = { A: lens([[26, 4.5], [31, 7], [42, 9.6], [50, 8.6], [60, 7.4], [64, 7.8]]), B: lens([[26, 5], [32, 8], [42, 11.4], [52, 10.8], [58, 10.2], [64, 9]]) }; CHEST.W = CHEST.A;
  const HEM = { A: lens([[59, 5], [62, 7.6], [66, 9.6], [76, 12], [100, 15.4], [146, 22]]), B: lens([[59, 8.6], [62, 10.4], [66, 11.2], [70, 11.9], [76, 13], [84, 14.4], [110, 17], [149, 21.5]]) }; HEM.W = HEM.A;
  // [name, bone, piece, { d: half its depth by the row (or 'round': as deep as it is wide), r: its back, y: how far before her it lies, bend, rows }]
  function pieces(w) {
    const D = w.d, coat = D === 'B', c = w.c, h = w.head || D, hb = h === 'A' ? 'A' : 'B', hc = MID[h], L = [], add = (n, b, p, o) => L.push([n, b, p, Object.assign({ c }, o)]);
    // her head: the face and the hair before, the hair behind; a nose; in the shawl's days the hair is put up, afterwards it is down ("They combed it out", l.2944)
    const HD = lens([[0, 3], [2, 5.8], [5, 8.2], [10, 9.6], [18, 9.5], [22, 8.9], [24.5, 6], [27, 4.6], [34, 4.4], [42, 5.4]]), HR = lens([[0, 3.6], [2, 6.4], [5, 8.7], [10, 9.9], [17, 9.4], [22, 6.6], [30, 5.2], [35, 4], [38, 2.2], [40, 0.8]]);
    FACES.forEach((f, i) => add('head' + i, 'head' + i, 'head' + h, { c: hc, d: HD, r: 'head' + hb + 'r', rc: MID[hb], y: 0.8, face: f && 'f_' + f + h, side: 'hs_' + (f || 'up') + h }));
    add('hair', 'head', 'head' + hb + 'r', { c: MID[hb], side: 'hs_up' + h, d: HR, r: 'self', y: hb === 'B' ? -3.4 : -2.2, rows: [0, hb === 'B' ? 79 : 42], bend: hb === 'B' ? lens([[20, 0], [27, -1.6], [40, -5]]) : null });
    add('crown', 'crown', 'crown' + hb, { at: [CX, 60], mid: hb === 'A' ? 21.6 : 22.4, d: (y) => 8.6 * Math.sqrt(Math.max(0.01, 1 - ((y - 70) / 9.6) ** 2)) });   // (the top of her head, laid over it: what is seen when she bows)
    if (hb === 'B') add('strands', 'strands', 'strands', { c: MID.B, d: lens([[20, 5.4], [25, 5], [29, 3.4], [34, 1.8], [44, 1.4]]), y: 0.5, rim: 1, bend: lens(coat ? [[20, 0], [25, 3], [30, 8.4], [36, 11.6], [43, 12.8]] : [[20, 0], [25, 2.4], [30, 6.4], [36, 8.8], [43, 10.2]]) });   // (combed out, a lock or two of it has come forward)
    if (h === 'A') add('bun', 'head', 'headAr', { c: hc, d: 'round', r: 'self', y: -9.6, side: 'hs_upA', box: [hc - 9.8, 26, hc + 10.2, 41], oval: 1 });
    add('nose', 'head', 'head' + h, { c: hc, d: () => 2.4, y: 9.2, side: 'hs_up' + h, box: [hc - 3.5, 25, hc + 3.5, 34], oval: 1 });
    const ch = CHEST[D], bend = coat ? lens([[28, -0.5], [42, 1.4], [64, 0]]) : lens([[28, -1.6], [43, 1.8], [54, 0.4], [64, 0]]);
    for (const [n, p, r] of coat ? [['torso', 'torsoB', 'torsoBr'], ['torsoS', 'torsoS', 'torsoBr']] : [['torso', 'torso' + D, D === 'W' ? 'torsoWr' : '']]) add(n, n, p, { d: ch, r, bend, stain: w.stain && 'top', wrap: r || p });
    if (D === 'W' && PARTS.gorget) add('gorget', 'torso', 'gorget', { d: lens([[24, 6.8], [28, 8.4], [32, 9.6]]), rim: 1, y: 1.4, wrap: 'gorget', bend: lens([[24, -1.6], [28, 0], [32, 0.8]]) });   // (through the Rite and after it: the book does not say when it came off [PROPOSED])
    if (D === 'A') { add('shawl', 'torso', 'shawl', { d: lens([[21, 4.4], [25, 6.6], [31, 9.6], [38, 10.6], [52, 10.6]]), y: 4.2, pow: () => 3.4, ends: [15, 45, lens([[45, 7.4], [50, 6.6], [56, 5.6], [60, 5.4], [63, 6.2], [67, 7.4]])], side: 'shawlS', lip: 1, bend: lens([[21, -5.4], [24, -3], [29, 0], [60, 0]]) }); add('shawlR', 'torso', 'shawlr', { d: (y) => mix(5.4, 8.4, S1(y, 21, 34)) * (y > 48 ? lens([[48, 1], [56, 0.68], [61, 0.72], [66, 0.88], [71, 1.04], [77, 1.18]])(y) : 1), r: 'self', y: -4.2, side: 'shawlS' }); }
    // the skirt: one body when she stands; and when she sits or kneels, over the thighs and down from the knees, thinner, its bend rounded
    const hem = HEM[D], sk = (sfx, p, r) => { add('skirt' + sfx, 'skirt' + sfx, p, { top: 134, d: hem, r, stain: w.stain && 'low', wrap: r });
      add('lapA' + sfx, 'lapA' + sfx, p, { d: (y) => Math.min(hem(y), y < 72 ? hem(y) : coat ? 11 : 9.4) * (y > 113 ? Math.sqrt(Math.max(0.05, 1 - ((y - 113) / 11) ** 2)) : y < 70 ? Math.sqrt(Math.max(0.1, 1 - ((70 - y) / 13) ** 2)) : 1), r, wrap: r, rows: [118, 247], wide: 0.9, end: 234, half: coat ? 49 : 43, over: coat && !sfx ? ['skirtS', 152] : null, stain: w.stain && 'low' });
      add('lapB' + sfx, 'lapB' + sfx, p, { d: (y) => mix(coat ? 11 : 9.4, coat ? 14 : 12.5, clamp((y - 118) / 30, 0, 1)) * (y < 119 ? Math.sqrt(Math.max(0.05, 1 - ((119 - y) / 10) ** 2)) : 1), r, wrap: r, rows: [219, 299], wide: 0.9, knee: 236, half: coat ? 49 : 43 }); };
    sk('', 'skirt' + D, coat ? 'skirtBr' : D === 'A' ? 'skirtAr' : 'skirt' + D); add('plug', 'plug', coat ? 'skirtBr' : D === 'A' ? 'skirtAr' : 'skirtW', { y: coat ? -3.4 : -1.6, d: (y) => (coat ? 10.6 : 8.6) * Math.sqrt(Math.max(0.05, 1 - ((y - 67) / 9) ** 2)), r: 'self', rows: [119, 151], wide: 0.76, wrap: coat ? 'skirtBr' : D === 'A' ? 'skirtAr' : 'skirtW' }); if (coat) { sk('S', 'skirtS', 'skirtBr'); }
    for (const k of 'RL') {
      const sx = w.J['sh' + k][0], sy = w.J['sh' + k][1]; add('armU' + k, 'armU' + k, 'armU' + k + D, { wrap: 'armU' + k + D, r: 'self', at: [sx, sy - 6], mid: coat ? 16 : 13, d: 'round', deep: coat ? 0.86 : 0.92, lift: 1 }); add('armF' + k, 'armF' + k, 'armF' + k + D, { wrap: 'armF' + k + D, r: 'self', at: [sx, sy + 24], mid: coat ? 17 : 16, d: 'round', deep: 0.9, lift: 1 });
      for (let n = 0; n < 4; n++) add('hand' + n + k, 'hand' + n + k, 'hand' + n + k, { wrap: 'hand' + n + k, r: 'self', at: [sx, sy + 55], mid: n === 1 ? 15 : 13, d: n === 0 ? lens([[sy + 55, 2.4], [sy + 60, 3.8], [sy + 64, 3.2], [sy + 69, 1.2]]) : n === 1 ? lens([[sy + 55, 2.2], [sy + 62, 2.4], [sy + 69, 0.9]]) : 'round', deep: 0.9, lift: 1 });
      add('shin' + k, 'shin' + k, w.boot + k, { c: w.bc, rows: [281, 340], wrap: w.boot + k, d: lens([[131, 4.2], [152, 4.3], [157, 4.8], [161, 5.2], [166, 5.5], [170, 5.4]]), wide: 0.88, bend: lens([[131, 0], [153, 0], [159, 1.5], [164, 2.8], [170, 3.2]]) });
    }
    add('slate0', 'slate0', 'slate0', { at: [CX, 70], mid: 26, d: () => 1.1, r: 'slate0' }); add('slate1', 'slate1', 'slate1', { at: [CX, 70], mid: 26, d: () => 1.1, r: 'slate0' }); add('chalk', 'chalk', 'chalk', { at: [CX, 100], mid: 1.5, d: () => 0.8 });
    if (D === 'W') { /* (sat, in the white shift, she is on the stool of the Rite: she sits on nothing else in it) */ add('stoolS', 'stool', 'stoolS', { at: [CX, 121], mid: 30, d: () => 12.5 }); add('stoolF', 'stool', 'stoolL', { at: [CX, 124], mid: 30, d: () => 1.5, y: 9 }); add('stoolB', 'stool', 'stoolL', { at: [CX, 124], mid: 30, d: () => 1.5, y: -9 }); }
    return L;
  }

  // seen from the corner, the last pixel or two of each side is drawn out over the whole of her flank: given the colour of the cloth a little further in,
  // and the same down the rows, it is a side in shadow and not a ladder of stripes
  function flank(m, id, off, B, o) {
    const { data, owner, W, H } = m, N = m.W0, y0 = Math.max(0, B[1]), y1 = Math.min(H, B[3] + 1);
    for (const sd of [0, 1]) {
      const col = [], edge = []; for (let y = y0; y < y1; y++) { let a = -1, b = -1; for (let x = Math.max(0, B[0] - 1); x < Math.min(N, B[2] + 2); x++) if (owner[y * W + x + off] === id) { if (a < 0) a = x; b = x; } if (a < 0) { col.push(null); edge.push(null); continue; }
        const w = b - a + 1, q = [0, 0, 0]; let n = 0; for (let j = Math.round(w * 0.1); j <= Math.round(w * 0.2); j++) { const x = sd ? b - j : a + j, c = data[y * W + x + off]; if (owner[y * W + x + off] === id) { q[0] += c & 255; q[1] += c >>> 8 & 255; q[2] += c >>> 16 & 255; n++; } } col.push(n ? q.map((v) => v / n) : null); edge.push([a, b, w]); }
      for (let i = 0; i < col.length; i++) { const e = edge[i]; if (!e || e[2] < 8) continue; const q = [0, 0, 0]; let n = 0; for (let j = -7; j <= 7; j++) { const c = col[i + j]; if (c) { q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; n++; } } if (!n) continue; const deep = Math.max(2, Math.round(e[2] * 0.05)), y = y0 + i;
        for (let j = 0; j < deep; j++) { const x = sd ? e[1] - j : e[0] + j, k = y * W + x + off; if (owner[k] !== id) continue; const l = (0.62 + 0.3 * j / deep) / n, u = 1 - 0.5 * j / deep, c = data[k]; data[k] = rgb(mix(c & 255, q[0] * l, u), mix(c >>> 8 & 255, q[1] * l, u), mix(c >>> 16 & 255, q[2] * l, u)); } }
    }
  }

  // and where a thing is open before her (the shawl at her throat), the two edges of the opening: in shadow, one colour down them, and no ladder either
  function lip(m, id, off, B) {
    const { data, owner, W, H } = m, N = m.W0, y0 = Math.max(0, B[1]), y1 = Math.min(H, B[3] + 1), E2 = [];
    for (let y = y0; y < y1; y++) { let a = -1, b = -1, g = null; for (let x = Math.max(0, B[0] - 1); x < Math.min(N, B[2] + 2); x++) if (owner[y * W + x + off] === id) { if (b >= 0 && x - b > 2) g = [b, x]; if (a < 0) a = x; b = x; } E2.push(g); }
    for (const sd of [0, 1]) { const col = E2.map((g, i) => { if (!g) return null; const q = [0, 0, 0]; let n = 0; for (let j = 3; j < 9; j++) { const k = (y0 + i) * W + (sd ? g[1] + j : g[0] - j) + off; if (owner[k] !== id) continue; const c = data[k]; q[0] += c & 255; q[1] += c >>> 8 & 255; q[2] += c >>> 16 & 255; n++; } return n ? q.map((v) => v / n) : null; });
      E2.forEach((g, i) => { if (!g) return; const q = [0, 0, 0]; let n = 0; for (let j = -8; j <= 8; j++) { const c = col[i + j]; if (c) { q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; n++; } } if (!n) return; for (let j = 0; j < 3; j++) { const k = (y0 + i) * W + (sd ? g[1] + j : g[0] - j) + off; if (owner[k] !== id) continue; const l = (0.68 + 0.08 * j) / n; data[k] = rgb(q[0] * l, q[1] * l, q[2] * l); } }); }
  }

  // the blood of the needle, dried: "with blood on the collar" (l.3152), "blood down the front of a white shift that had been white that morning" (l.3816)
  const bled = (X, Y, where) => {   // (X from her middle, Y the row, both in painting pixels): 0 clean, 1 dark
    const n = 0.7 * sin(Y * 0.31 + 1) + 0.6 * sin(Y * 0.83 + 2.2) + 1.3 * (hash(X * 1.2, Y >> 2, 3) - 0.5); if (where === 'low') return clamp(0.8 - Math.abs(X - 2.2 - 0.25 * n) / 0.9, 0, 1) * (Y > 64 && Y < 74 ? 0.55 : 0);
    if (Y < 27) return 0; const e = 1.5 * (hash(X * 1.7, Y >> 1, 9) - 0.5) + 1.1 * sin(Y * 0.5 + X) , run = (x0, w0, y1, k) => { const u = (Y - 27) / (y1 + 6 * (hash(Math.round(X * 1.4), x0 * 7, 5) - 0.5) - 27); return u > 1 ? 0 : clamp(1 - (Math.abs(X - x0 - 0.8 * sin(Y * 0.17 + x0)) - w0 * (1 - 0.72 * u * u) - 0.35 * e) / 1.3, 0, 1) * k * (1 - 0.45 * u * u); };
    return Math.max(clamp(1 - (Math.hypot((X - 1.6) / 8.6, (Y - 27) / (9 + e)) - 0.62) / 0.4, 0, 1) * 0.9, run(1.4, 2.3, 53, 0.92), run(-3.4, 0.9, 41, 0.8), run(5.2, 1, 46, 0.85), run(-0.6, 0.8, 60, 0.6), clamp(1 - (Math.hypot((X - 2) / 4.4, (Y - 43) / 5) - 0.6 - 0.12 * e) / 0.5, 0, 1) * 0.55);
  };

  let sizes = null;   // (for the tests: each figure's pieces as laid)
  function touch(w) {
    return (m) => {
      const { data, al, owner, thick, W, H, parts } = m, N = m.W0, A = Engine.sprites.lyra_parts, S = A.data, used = [], place = {}, D2 = w.d === 'B'; owner.fill(-1); al.fill(0); data.fill(0); parts.length = 0; const L = pieces(w), bends = w.bends; for (const k in bends) delete bends[k];
      const page = (x0, y0, x1, y1) => { for (let p = 0; p * N < W; p++) { const U = used[p] || (used[p] = []); if (U.every((b) => x1 < b[0] - 1 || x0 > b[2] + 1 || y1 < b[1] - 1 || y0 > b[3] + 1)) { U.push([x0, y0, x1, y1]); return p * N; } } throw new Error('lyra: out of pages'); };
      // (a narrow strip for a side: wherever on the pages there is room for one so wide, in those rows)
      const strip = (wd, y0, y1) => { for (let p = 0; p * N < W; p++) { const U = used[p] || (used[p] = []); for (let x = 0; x + wd <= N; x += 3) if (U.every((b) => x + wd < b[0] - 1 || x > b[2] + 1 || y1 < b[1] - 1 || y0 > b[3] + 1)) { U.push([x, y0, x + wd, y1]); return [p * N, x]; } } throw new Error('lyra: out of pages'); };
      const where = (piece, o) => { const [, , pw, ph, px, py] = PARTS[piece]; return o.at ? [Math.round((o.at[0] - o.mid / K) * K + px), Math.round(o.at[1] * K + py), pw, ph] : [Math.round(CX * K + px - o.c), py, pw, ph]; };
      const lay = (piece, o, fn) => { const [sx, sy, pw, ph, px, py] = PARTS[piece], [x0, y0] = where(piece, o), r = o.rows || [-1e9, 1e9], b = o.box; for (let y = 0; y < ph; y++) { const row = o.at ? y + py : y + py; if (!o.at && (row < r[0] || row >= r[1])) continue; for (let x = 0; x < pw; x++) { const c = S[(sy + y) * A.w + sx + x]; if (!(c >>> 24)) continue; if (b) { const X = x + px, Y = y + py; if (X < b[0] || X > b[2] || Y < b[1] || Y > b[3]) continue; if (o.oval && ((X - (b[0] + b[2]) / 2) / ((b[2] - b[0]) / 2 + 0.5)) ** 2 + ((Y - (b[1] + b[3]) / 2) / ((b[3] - b[1]) / 2 + 0.5)) ** 2 > 1) continue; } fn(x0 + x, y0 + y, c, x, y); } } };
      for (const [name, bone, piece, o] of L) {
        if (!PARTS[piece]) throw new Error('lyra: no piece ' + piece); const [x0, y0, pw, ph] = where(piece, o), bx = o.box, B = bx ? [x0 + bx[0] - PARTS[piece][4], y0 + bx[1] - PARTS[piece][5], x0 + bx[2] - PARTS[piece][4], y0 + bx[3] - PARTS[piece][5]] : [x0, y0, x0 + pw, y0 + ph]; if (o.rows) { B[1] = Math.max(B[1], o.rows[0]); B[3] = Math.min(B[3], o.rows[1]); }
        const off = page(...B), id = parts.length, P = { name, bone, segs: [], o: { back: 'mirror', ghost: true, y: o.y || 0 }, off, cap: 1 }; parts.push(P); const wide = o.wide || 1, mid = /^shin/.test(name) ? (x0 + x0 + pw) / 2 : CX * K;
        lay(piece, o, (x, y, c) => { if (wide !== 1) x = Math.round(mid + (x - mid) * wide); if (x < 0 || x >= N || y < 0 || y >= H) return; if (o.top && y < o.top && Math.abs(x - mid) > (D2 ? 42 : 27) * Math.sqrt(1 - 0.6 * ((o.top - y) / 16) ** 2) + (y - 119) * 0.7) return; if (o.end && y > o.end && Math.abs(x - mid) > o.half * Math.sqrt(1 - ((y - o.end) / (o.rows[1] - o.end + 6)) ** 2)) return; if (o.knee && y < o.knee && Math.abs(x - mid) > o.half * Math.sqrt(1 - ((o.knee - y) / (o.knee - o.rows[0] + 6)) ** 2)) return; const i = y * W + x + off; owner[i] = id; al[i] = 1; data[i] = c; });
        if (o.over) lay(o.over[0], o, (x, y, c) => { x = Math.round(mid + (x - mid) * wide); const i = y * W + x + off; if (y < o.over[1] && x >= 0 && x < N && owner[i] === id) data[i] = c; });   // (what she sits on is the coat, closed under her)
        const quiet = /^(lap|plug)/.test(name) ? (x0, x1, ok) => {   // where the cloth goes round the end of her thighs, at the seat and over the knee, one sees it from its end: one quiet colour there, or it is a target of rings
          const ends = name === 'plug' ? [[o.rows[0] - 2, 139, 139, 151]] : /^lapA/.test(name) ? [o.over ? [o.rows[0] - 2, 134, 134, 151] : [o.rows[0] - 2, 146, 146, 178], [o.end - 6, o.rows[1] + 2, o.end - 38, o.end - 6]] : [[o.rows[0] - 2, o.knee + 2, o.knee + 2, o.knee + 34]];
          for (const [r0, r1, s0, s1] of ends) { const fix = []; for (let x = x0; x < x1; x++) { const q = [0, 0, 0]; let n = 0; for (let y = s0; y < s1; y++) for (let k = -3; k < 4; k++) { const i = y * W + clamp(x + k, x0, x1 - 1); if (ok(i)) { const c = data[i]; q[0] += c & 255; q[1] += c >>> 8 & 255; q[2] += c >>> 16 & 255; n++; } } fix.push(n ? q.map((v) => v / n) : null); }
            const mean = fix.filter(Boolean); if (!mean.length) continue; const m0 = [0, 1, 2].map((k) => mean.reduce((a, v) => a + v[k], 0) / mean.length);
            for (let x = x0; x < x1; x++) for (let y = r0; y < r1; y++) { const i = y * W + x; if (!ok(i)) continue; const u = 0.9 * (s0 >= r1 ? clamp((r1 - y) / 10, 0, 1) : clamp((y - r0) / 8, 0, 1)), c = data[i], q = (o.over && s0 < r0 && fix[x - x0] ? fix[x - x0] : null) || (fix[x - x0] || m0).map((v, k) => (v + m0[k]) / 2); data[i] = rgb(mix(c & 255, q[0], u), mix(c >>> 8 & 255, q[1], u), mix(c >>> 16 & 255, q[2], u)); } }
        } : null;
        if (quiet) quiet(off, off + N, (i) => owner[i] === id);
        if (o.face) { const f = PARTS[o.face], fx = Math.round(CX * K + f[4] - o.c), fy = f[5]; for (let y = 0; y < f[3]; y++) for (let x = 0; x < f[2]; x++) { const c = S[(f[1] + y) * A.w + f[0] + x], i = (fy + y) * W + fx + x + off; if (c >>> 24 && owner[i] === id) data[i] = c; } }
        if (o.stain) for (let y = B[1]; y < B[3]; y++) for (let x = Math.max(0, B[0]); x < Math.min(N, B[2]); x++) { const i = y * W + x + off; if (owner[i] !== id) continue; const v = bled((x + 0.5) / K - CX, y / K, o.stain); if (v > 0) { const c = data[i], l = ((c & 255) + (c >>> 8 & 255)) / 440, q = [mix(112, 66, v) * l, mix(62, 35, v) * l, mix(48, 28, v) * l]; data[i] = rgb(mix(c & 255, q[0], v), mix(c >>> 8 & 255, q[1], v), mix(c >>> 16 & 255, q[2], v)); } }
        let cap = 0, wide0 = 0; for (let y = Math.max(0, B[1]); y < Math.min(H, B[3] + 1); y++) {   // its depth, row by row
          let a = -1, b = -1; for (let x = Math.max(0, B[0] - 1); x < Math.min(N, B[2] + 2); x++) if (owner[y * W + x + off] === id) { if (a < 0) a = x; b = x; } if (a < 0) continue; const c = (a + b) / 2, half = (b - a) / 2 + 0.8, d = o.d === 'round' ? half * (o.deep || 1) : o.d((y + 0.5) / K) * K;
          const E3 = o.ends && (y + 0.5) / K > o.ends[1] ? o.ends : null; if (!E3) wide0 = half;   // (its two ends hang before her, each as thick as cloth; the rest of the row is the shawl's own edge)
          for (let x = a; x <= b; x++) { const i = y * W + x + off; if (owner[i] !== id) continue; if (E3) { const v = (x - CX * K) / (Math.abs(x - CX * K) < E3[0] * K ? 1e9 : Math.max(half, wide0)); thick[i] = Math.max(1, (Math.abs(v) < 1e-6 ? E3[2]((y + 0.5) / K) : d / K * mix(0.7, 0.1, S1((y + 0.5) / K, 44, 47.5)) * Math.sqrt(Math.max(0.01, 1 - Math.pow(Math.abs(v), 3.4)))) * K); if (thick[i] > cap) cap = thick[i]; continue; } const u = (x - c) / half, t = Math.max(1, d * (o.pow ? Math.pow(Math.max(0.01, 1 - Math.pow(Math.abs(u), o.pow((y + 0.5) / K))), 0.5) : Math.pow(Math.max(0.01, 1 - u * u), o.rim ? 0.4 : 0.5))); thick[i] = t; if (t > cap) cap = t; } }
        if (!/^(head|nose|hand|slate|chalk|stool)/.test(name)) flank(m, id, off, B, o); if (o.lip) lip(m, id, off, B);
        P.cap = cap + 0.5; if (o.bend) bends[name] = o.bend;
        // her side, when she is seen edge on (js/paintfolk76.js, `flank`): painted for itself (her head), or the cloth she wears drawn together to the depth she has there
        if (o.side || o.wrap) {
          const ya = Math.max(0, B[1]), yb = Math.min(H - 1, B[3]), q = o.side ? PARTS[o.side] : null, half = q ? 0 : Math.ceil(cap) + 1, x0 = q ? 30 - q[4] + Math.round((o.y || 0) * K) : half, wd = q ? q[2] : half * 2 + 1;
          const [sp, sx] = strip(wd, ya, yb), f = sp + sx; P.o.flank = f; P.o.mid = x0;
          if (q) { for (let y = ya; y <= yb; y++) for (let x = 0; x < q[2]; x++) { const c = S[(q[1] + clamp(y - q[5], 0, q[3] - 1)) * A.w + q[0] + x]; data[y * W + f + x] = c; } }
          else { const [px, py, pw, ph, qx, qy] = PARTS[o.wrap], w0 = where(o.wrap, o)[1]; for (let y = ya; y <= yb; y++) { const r = clamp(y - w0, 0, ph - 1); let a = -1, b = -1, d = 0; for (let x = 0; x < pw; x++) if (S[(py + r) * A.w + px + x] >>> 24) { if (a < 0) a = x; b = x; } if (a < 0) continue; for (let x = Math.max(0, B[0] - 1); x < Math.min(N, B[2] + 2); x++) if (owner[y * W + x + off] === id) d = Math.max(d, thick[y * W + x + off]);
            for (let j = -half; j <= half; j++) { const u = clamp(j / (d + 0.5), -1, 1), s0 = (a + b) / 2 + (b - a) / 2 * 0.9 * u; let c = 0; for (let n = 0; n < 40 && !(c >>> 24); n++) c = S[(py + r) * A.w + px + clamp(Math.round(s0 + (n & 1 ? n : -n) / 2), a, b)]; const l = (/^(arm|hand)/.test(name) ? 1.02 : 0.94) - 0.3 * u * u * Math.abs(u); data[y * W + f + half + j] = rgb((c & 255) * l, (c >>> 8 & 255) * l, (c >>> 16 & 255) * l); } } if (quiet) quiet(f, f + wd, (i) => data[i] !== 0); }
        }
        if (o.r === 'self') P.o.rear = off; else if (o.r) { const q = Object.assign({}, o, { box: null, c: o.rc || o.c }), [rx, ry, rw, rh] = where(o.r, q), key = o.r + (o.wide || ''); if (place[key] == null) { place[key] = page(rx, ry, rx + rw, ry + rh); lay(o.r, Object.assign(q, { rows: null }), (x, y, c) => { if (wide !== 1) x = Math.round(mid + (x - mid) * wide); if (x >= 0 && x < N && y >= 0 && y < H) data[y * W + x + place[key]] = c; }); } P.o.rear = place[key]; }
      }
      w.laid = { pages: used.filter((u) => u && u.length).length, parts: parts.length }; sizes = w.laid;
    };
  }
  const hyp = Math.hypot;

  // ---------------------------------------------------------------- the bones that are her own
  function bones(w) {
    const J = w.J, V = (x, y) => [(x - CX) * K, 0, (H0 - y) * K];
    return (T, P, c) => {
      const { add, sub, mv, mm, rz, rx } = c, place = (t, j) => add(t.c, mv(t.R, sub(j, t.j0))), swing = (b) => { const v = mv(T[b].R, [0, 0, -1]); return Math.atan2(v[1], -v[2]); }, on = (v) => (v || 0) >= 0.5;
      // the face that she has: the strongest asked for
      const f = [0.5, P.fs || 0, P.fh || 0, P.fp || 0, P.fd || 0, P.fw || 0]; let b = 0; for (let i = 1; i < 6; i++) if (f[i] >= f[b]) b = i; T['head' + b] = T.head; T.strands = { R: (T.torsoS || T.torso).R, c: place(T.head, V(CX, 21)), j0: V(CX, 21) }; T.crown = { R: mm(T.head.R, rx(Math.PI / 2)), c: place(T.head, add(V(CX, 8.4), [0, -1.2 * K, 0])), j0: V(CX, 70) };
      const shut = w.d === 'B' && on(P.shut); if (shut) { T.torsoS = T.torso; delete T.torso; T.torsoS = Object.assign({}, T.torsoS); } 
      // an arm brought up is brought up in its socket: the round of the shoulder goes in and down under the shawl, and does not ride up beside her neck
      for (const [k, sd] of [['R', -1], ['L', 1]]) { const u = mv(T['armU' + k].R, [0, 0, -1]), t = clamp((u[2] + 0.86) / 0.8, 0, 1), up = t * t * (3 - 2 * t), v = mv((T.torsoS || T.torso).R, [-sd * 3.4 * up * K, -1 * up * K, -3 * up * K]); if (up > 0) for (const n of ['armU', 'armF']) T[n + k] = Object.assign({}, T[n + k], { c: add(T[n + k].c, v) }); }
      // her hands, by the wrist: which way each points (from her chest; or, not said, on along the forearm, bent so far), how far it is turned about that, and which hand it is
      for (const k of ['R', 'L']) { const F = T['armF' + k], h = [0.5, P[k + '1'] || 0, P[k + '2'] || 0, P[k + '3'] || 0]; let n = 0; for (let i = 1; i < 4; i++) if (h[i] >= h[n]) n = i; const d = [P['dx' + k] || 0, P['dy' + k] || 0, P['dz' + k] || 0], own = Math.hypot(...d) > 0.35; T['hand' + n + k] = { R: own ? mm((T.torsoS || T.torso).R, mm(c.fromTo([0, 0, -1], d), rz(P['ro' + k] || 0))) : mm(F.R, mm(rz(P['ro' + k] || 0), rx(P['be' + k] || 0))), c: place(F, V(...J['hand' + k])), j0: V(...J['hand' + k]) }; }
      if (w.d === 'A' && on(P.muff)) for (const k of ['R', 'L']) for (let n = 0; n < 4; n++) delete T['hand' + n + k];   // (in the wool)
      // the skirt goes with her legs. Standing and walking it is one body, pushed a little by whichever leg is forward; sitting or kneeling it lies along the thighs and falls from the knees
      const tR = swing('thighR'), tL = swing('thighL'), sR = swing('shinR'), sL = swing('shinL'), up = Math.max(tR, tL), low = Math.max(Math.abs(tR), Math.abs(tL)) > 0.62, pel = T.pelvis, sf = shut ? 'S' : '', top = place(pel, V(CX, 73));
      if (!low) { const a = clamp(0.42 * (tR + tL) / 2 - 0.028 * clamp(-Math.min(tR, tL) / 0.15, 0, 1) + (P.skirt || 0) + 0.12 * (sR + sL) / 2, -0.3, 0.4), R = mm(pel.R, rx(a)); T['skirt' + sf] = { R, c: top, j0: V(CX, 73) }; }
      else { const a1 = Math.max((tR + tL) / 2, up - 0.35), a2 = clamp((sR + sL) / 2, -1.5, 1.2) * 0.96, RA = mm(pel.R, rx(a1)), knee = add(top, mv(RA, sub(V(CX, 117), V(CX, 73)))); T.plug = { R: pel.R, c: place(pel, V(CX, 67)), j0: V(CX, 64) }; T['lapA' + sf] = { R: RA, c: top, j0: V(CX, 73) }; T['lapB' + sf] = { R: mm(pel.R, rx(a2)), c: knee, j0: V(CX, 118) }; }
      // what she has in her hands
      if (on(P.slate)) { const n = on(P.words) ? 1 : 0, base = place(Object.assign({}, T.torsoS || T.torso, { R: rz((P.twC || 0)) }), V(CX, J.shR[1])), at = add(base, [(P.slx || 0) * K, (P.sly || 0) * K, (P.slz || 0) * K]); T['slate' + n] = { R: mm(rz(P.slw || 0), mm(rx(P.slp || 0), [cos(P.slr || 0), 0, sin(P.slr || 0), 0, 1, 0, -sin(P.slr || 0), 0, cos(P.slr || 0)])), c: at, j0: V(CX, 79.5) }; }
      if (on(P.chalk)) { const h = T.hand2R || T.hand0R, q = add(h.c, mv(h.R, [-2 * K, 2 * K, -7 * K])); T.chalk = { R: rx(0.6), c: q, j0: V(CX, 101) }; }
      // she stands on the ground with whatever is lowest: her feet, her knees, or what she sits on
      let z = 0; if (low) for (const k of ['R', 'L']) z = Math.min(z, T['shin' + k].c[2] - 5.4 * K, T['thigh' + k].c[2] - 8.6 * K); if (P.lie > 0) z = Math.min(z, (T.torsoS || T.torso).c[2] - 9 * K * P.lie, T.head.c[2] - 7 * K * P.lie);
      if (z < 0) for (const k in T) if (T[k] && T[k].c) T[k] = Object.assign({}, T[k], { c: [T[k].c[0], T[k].c[1], T[k].c[2] - z] });
      if (on(P.stool)) T.stool = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], c: [0, -2 * K, 0], j0: [0, 0, 0] };
    };
  }

  // ---------------------------------------------------------------- her moves
  const NUM = ['fs', 'fh', 'fp', 'fd', 'fw', 'R1', 'R2', 'R3', 'L1', 'L2', 'L3', 'roR', 'roL', 'beR', 'beL', 'dxR', 'dyR', 'dzR', 'dxL', 'dyL', 'dzL', 'exR', 'eyR', 'ezR', 'muff', 'shut', 'slate', 'words', 'chalk', 'slx', 'sly', 'slz', 'slp', 'slr', 'slw', 'skirt', 'stool', 'lie', 'freeR', 'freeL'];
  function moves(w) {
    return (F) => {
      const { S, HOLD, LEFT } = F, coat = w.d === 'B', shawl = w.d === 'A', x = w.J.shL[0] - CX, DN = [0, 0, -1];
      // a hand, from between her shoulders: x to her left, y forward, z up from the shoulders. out: which way the elbow is
      const R = (a, b, c, p) => HOLD([a, b, c], DN, 0, N3(p || [-0.5, -0.55, -0.67])), L = (a, b, c, p) => LEFT([a, b, c], p || [0.5, -0.55, -0.67]);
      const legs = (a, ka, b, kb, fa, fb) => ({ legL: { a, k: ka, f: fa || 0 }, legR: { a: b, k: kb, f: fb || 0 } }), on = (o) => S(o), W = (...o) => S(Object.assign({}, ...o));
      const loop = (n, period, f, x2) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, S(f(i / n, sin(i / n * PI2)))]); return Object.assign({ n, loop: true, lin: true, period, keys }, x2 || {}); }, mv = (n, keys, x2) => Object.assign({ n, keys: keys.map(([u, q]) => [u, S(q)]) }, x2 || {});
      const UPR = legs(0.05, 0.05, -0.04, 0.05), OUT = 10.5, SIDE = { wpn: R(-x - OUT, 3, -54.6), armL: L(x + OUT, 3, -54.6) }, aim = (k, a, b, c, ro) => ({ ['dx' + k]: a, ['dy' + k]: b, ['dz' + k]: c, ['ro' + k]: ro || 0 });
      // what her arms do when they do nothing. In the shawl: "her hands in its folds" (l.2351). In the coat, that is too big for her: the two sides of it held together at her breast
      // [PROPOSED]. In the shift, before three hundred people: one hand holding the other
      const REST = shawl ? { wpn: R(-4.4, 11.4, -7, [-0.5, -0.3, -0.8]), armL: L(6, 11, -8.4, [0.5, -0.3, -0.8]), R2: 1, L2: 1, roR: 0, muff: 1 } : coat ? { wpn: R(-1.4, 17, -20, [-0.62, -0.3, -0.72]), armL: L(4.4, 17.6, -12.5, [0.66, -0.3, -0.68]), R2: 1, L2: 1, beR: 0.5, beL: 0.5, shut: 1 } : { wpn: R(-1.6, 13.4, -37, [-0.72, -0.5, -0.48]), armL: L(1.8, 15.2, -35, [0.72, -0.5, -0.48]), L2: 1 };
      const STAND = Object.assign({ lean: 0.03, headPitch: 0.1 }, REST, UPR), SHUT = coat ? { shut: 1 } : {};
      const stand = loop(6, 4.6, (u, a) => Object.assign({}, STAND, { lean: 0.03 + 0.007 * a, headPitch: 0.1 + 0.015 * a, headYaw: 0.06 * sin(u * PI2 + 1), sway: 0.6 * a }));
      // "She walked at exactly the pace she had been walking before. She did not hurry and she did not slow." "She kept her eyes on the path and her hands in her shawl and her mouth closed" (l.458)
      const step = (n, f) => { const keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, Object.assign({ base: 'walk', bph: i / n, quiet: 1 }, f(i / n, sin(i / n * PI2)))]); return { n, loop: true, lin: true, period: 0.92, keys }; };
      const walk = step(10, () => Object.assign({}, REST, { headPitch: 0.2, lean: 0.055 }));
      // singing: "with her hands at her sides" (l.6292); "She lifted her chin" (l.6332). Once in three seconds she takes a breath: her shoulders lift, and the mouth closes for it
      const SONG = (br) => ({ wpn: R(-x - OUT, 4.4, -54.4 + 1.4 * br), armL: L(x + OUT, 4.4, -54.4 + 1.4 * br), R1: 0, roR: 0.7, roL: -0.7, headPitch: -0.2 + 0.09 * br, lean: 0.015 - 0.04 * (1 - br), fs: br > 0.55 ? 0 : 1, breath: 0 }), breath = (u) => S1(u, 0.78, 0.9) * (1 - S1(u, 0.94, 1));
      const sing = loop(12, 3.2, (u, a) => Object.assign({}, SONG(breath(u)), UPR, { sway: 0.5 * a, headYaw: 0.03 * a }));
      const singWalk = (br) => step(10, (u, a) => { const q = SONG(br); return Object.assign(q, { wpn: R(-x - OUT, 7 - 4 * a, -54 + br), armL: L(x + OUT, 7 + 4 * a, -54 + br), lean: 0.03 }); });
      // "the third time her hand went up to the hole under her jaw where the wire had been and stayed there" (l.4068); "Her throat tore on the third line and she went on through it" (l.3592)
      const JAW = Object.assign({ wpn: R(-10.4, 14.4, 2.4, [-0.66, 0.1, -0.74]), R1: 1 }, aim('R', 0.3, -0.06, 0.95, Math.PI)), PAIN = Object.assign({ armL: L(x + 8, 6, -53), headPitch: 0.34, lean: 0.17, fp: 1, sway: -1.6, twC: 0.06 }, JAW, legs(0.12, 0.2, -0.02, 0.16)), costK = [[0, Object.assign({}, SONG(0), UPR)], [0.18, Object.assign({}, PAIN, { fp: 1 })], [0.48, PAIN], [0.72, Object.assign({}, PAIN, { headPitch: 0.05, lean: 0.06, fp: 0, fs: 1 })], [1, Object.assign({}, SONG(0), UPR)]];
      // the humming under everything: chin down, a hand flat at her breastbone, "breathed the Root note" (l.987)
      const HUM = Object.assign({}, STAND, { ...aim('R', 0.95, -0.08, 0.3, Math.PI), R1: 1, wpn: R(-5.4, 14, -14.5, [-0.8, -0.2, -0.56]), armL: shawl ? L(3, 14, -26, [0.7, -0.45, -0.55]) : coat ? L(5, 17, -20, [0.66, -0.3, -0.68]) : L(2, 13, -36, [0.72, -0.5, -0.48]), R2: 0, L2: 1, muff: 0, headPitch: 0.24, lean: 0.045, fh: 1 });
      const hum = loop(10, 3.8, (u, a) => Object.assign({}, HUM, { lean: 0.045 + 0.012 * a, headPitch: 0.25 - 0.02 * a, sway: 0.9 * a }));
      // "She put two fingers in her mouth and whistled" (l.4501), "sharp as a thrown stone" (l.4503); "She pointed. Not at the man in front of her" (l.4507)
      const WH = Object.assign({ wpn: R(-3.4, 14.6, 5.2, [-0.62, 0.1, -0.78]), R3: 1, R2: 0, L2: 0, L1: 0, ...aim('R', 0.16, -0.12, 0.98, Math.PI), armL: L(x + OUT, 1, -53), muff: 0, shut: 0, headPitch: -0.04 }, legs(0.14, 0.14, -0.1, 0.1));
      const whistle = mv(8, [[0, STAND], [0.26, Object.assign({}, WH, { lean: -0.07, fw: 1 })], [0.42, Object.assign({}, WH, { lean: 0.2, fwd: 2.5, headPitch: 0.02, fw: 1 })], [0.74, Object.assign({}, WH, { lean: 0.16, fwd: 2, fw: 1 })], [1, Object.assign({}, WH, { lean: 0.05, wpn: R(-5, 14, -10) })]]);
      const PT = Object.assign({ wpn: R(-6, 13, -14, [-0.75, -0.3, -0.58]), R2: 1, armL: L(x - 1, 52, -5, [0.5, 0, -0.86]), L3: 1, twC: -0.34, headYaw: 0.1, headPitch: 0.03, lean: 0.07, fwd: 1.5 }, legs(0.2, 0.18, -0.16, 0.08)), point = mv(8, [[0, Object.assign({}, WH, { lean: 0.04, wpn: R(-5, 14, -10) })], [0.3, PT], [0.8, PT], [1, Object.assign({}, PT, { armL: L(x, 45, -13, [0.5, 0, -0.86]) })]]);
      // "She lifted his glass hand in both of hers, and bent her head, and set her lips to the inside of the glass wrist ... and breathed the Root note into it" (l.1149)
      const LIFTS = { wpn: R(-4, 27, -12, [-0.7, -0.3, -0.6]), armL: L(4, 27, -12, [0.7, -0.3, -0.6]), R1: 1, L1: 1, beR: 0.5, beL: 0.5, roR: -0.3, roL: 0.3, headPitch: 0.2, lean: 0.1, fh: 0 }, BR = Object.assign({}, LIFTS, { wpn: R(-4, 22, -3, [-0.7, -0.3, -0.6]), armL: L(4, 22, -3, [0.7, -0.3, -0.6]), headPitch: 0.42, lean: 0.24, fwd: 2, fh: 1 }, legs(0.16, 0.16, -0.12, 0.08));
      const breathe = mv(12, [[0, STAND], [0.22, Object.assign({}, LIFTS, UPR)], [0.42, BR], [0.85, Object.assign({}, BR, { lean: 0.29 })], [1, Object.assign({}, LIFTS, UPR)]]);
      // "she was already moving backward, because she was not a fighter and knew it" (l.4499): her face to it, one hand out behind her for whatever is there
      const back = (u, a) => Object.assign({ base: 'walk', bph: (1 - u) % 1, quiet: 1, wpn: R(-x - 12, -17, -46, [-0.7, -0.6, 0.1]), R1: 1, armL: L(6, 20, -17, [0.7, -0.3, -0.6]), L1: 1, beL: -0.6, lean: -0.05, headPitch: 0.06, twC: 0.14 + 0.03 * a }, SHUT), ground = { n: 10, loop: true, lin: true, period: 0.9, keys: Array.from({ length: 11 }, (_, i) => [i / 10, back(i / 10, sin(i / 10 * PI2))]) };
      // sat on the ground, her knees drawn up and her arms about them (l.528); sat on a thing, her hands in her lap (l.3030)
      const SIT = Object.assign({ lean: 0.16, headPitch: 0.06, wpn: R(-6, 42, -25, [-0.8, -0.2, -0.5]), armL: L(6, 41, -27, [0.8, -0.2, -0.5]), ...aim('R', 0.9, 0.3, -0.3), L2: 1, fwd: 0, headYaw: 0 }, legs(2.3, 1.74, 2.26, 1.72));
      const SEAT = Object.assign({ lean: 0.06, headPitch: 0.16, wpn: R(-2.6, 17.5, -36, [-0.75, -0.5, -0.44]), armL: L(3, 19, -34.6, [0.75, -0.5, -0.44]), roR: -1.2, L2: 1, beR: 0.7, beL: 0.5, stool: 1 }, legs(1.5, 1.46, 1.48, 1.5));
      const down = (to, secs, mid) => Object.assign(mv(8, [[0, Object.assign({}, STAND, { shut: to.shut || 0 })], [0.5, Object.assign({}, STAND, { muff: 0 }, mid)], [1, to]]), { secs });
      const HALF = Object.assign({ lean: 0.42, headPitch: 0.1, fwd: -5, wpn: R(-10, 18, -40), armL: L(10, 18, -40) }, legs(0.85, 1.2, 0.8, 1.15)), breathing = (Q, p, y) => loop(6, p, (u, a) => Object.assign({}, Q, { lean: Q.lean + 0.012 * a, headPitch: Q.headPitch + 0.02 * a, headYaw: y * sin(u * PI2 + 0.7) }));
      // the slate: standing it lies along her left forearm; sat it is on her knees (l.6008). She "wrote again, harder" (l.4369); "wiped the slate with her sleeve ... and turned it round" (l.6018)
      const place = (Q, at) => {
        const z = at.z, y = at.y, wr = (u) => Object.assign({}, Q, { slate: 1, words: u > 0.5 ? 1 : 0, chalk: 1, slx: 2, sly: y, slz: z, slp: at.p, L2: 1, R2: 1, roR: 0, beR: 0.3, headPitch: at.h, lean: Q.lean + 0.05, muff: 0, armL: L(13, y - 2, z - 5, at.pl), wpn: R(-7 + 11 * ((u * 4) % 1), y - 5 + 1.2 * sin(u * 44), z + 5 - 3.5 * Math.floor(u * 4) / 4 + 0.8 * sin(u * 60), [-0.8, -0.3, -0.5]) });
        const n = 14, keys = []; for (let i = 0; i <= n; i++) keys.push([i / n, S(wr(Math.min(0.999, i / n)))]);
        const SH = Object.assign({}, Q, { slate: 1, words: 1, slx: 0, sly: y + 8, slz: at.sz, slp: -0.1, slw: 0, armL: L(13.5, y + 7, at.sz - (at.up || 5), at.pl), wpn: R(-13.5, y + 7, at.sz - (at.up || 5), [-0.7, -0.3, -0.6]), L2: 1, R2: 1, beR: 0, beL: 0, roR: 0, headPitch: 0.0, lean: Q.lean + 0.02, muff: 0 }), TURN = Object.assign({}, SH, { words: 0.4, slp: at.p, slz: mix(z, at.sz, 0.5), sly: y + 3, headPitch: 0.16 });
        const WP = (a) => Object.assign({}, wr(0.99), { chalk: 0, words: a < 0.5 ? 1 : 0, R0: 1, R2: 0, wpn: R(-9 + 16 * (0.5 - 0.5 * cos(a * PI2 * 1.5)), y - 4, z + 4 - 5 * a, [-0.85, -0.1, -0.5]), headPitch: at.h - 0.04 });
        return { slate: { n: n + 1, lin: true, keys }, show: mv(8, [[0, Object.assign(wr(0.99), { chalk: 0 })], [0.16, TURN], [0.3, SH], [1, Object.assign({}, SH, { headPitch: -0.03 })]]), wipe: { n: 10, lin: true, keys: Array.from({ length: 11 }, (_, i) => [i / 10, S(WP(i / 10))]) } };
      };
      const own = place(Object.assign({}, STAND, { shut: 0 }), { y: 19, z: -21, p: 0.95, h: 0.42, sz: -14, pl: [0.7, -0.4, -0.6] }), C4 = coat ? 5 : 0, lap = place(SEAT, { y: 24, z: -31 + C4, p: 1.12 - C4 * 0.04, h: 0.5, sz: -21 + C4 * 0.6, pl: [0.8, -0.3, -0.5] }), knees = place(SIT, { y: 27, z: -9 + C4, p: 0.8, h: 0.34, sz: 3 + C4, up: 1 - C4 * 0.4, pl: [0.8, -0.2, -0.5] });
      // down on her knees, both hands forward to somebody small (l.360, 927); holding two of them, "the quietest thing in the room" (l.1608); flat (l.4491)
      const KN = legs(0.5, 1.98, 0.34, 1.9, 0.5, 0.5), KNEEL = Object.assign({ lean: 0.2, headPitch: 0.36, wpn: R(-5, 27, -17, [-0.75, -0.3, -0.58]), armL: L(6, 27, -16, [0.75, -0.3, -0.58]), R1: 0, roR: -0.8, roL: 0.8, beR: 0.3, beL: 0.3 }, KN), HUSH = Object.assign({ lean: 0.4, headPitch: 0.62, wpn: R(5, 18, -24, [-0.8, 0.2, -0.56]), armL: L(-4, 20, -18, [0.8, 0.2, -0.56]), roR: -1.2, roL: 1.2, fd: 1 }, legs(1.0, 2.5, 0.9, 2.45, 0.5, 0.5));
      const KDN = Object.assign({}, KNEEL, { lean: 0.3, headPitch: 0.3, wpn: R(-9, 16, -38), armL: L(9, 16, -38) }, legs(0.62, 1.3, 0.1, 1.0));
      // "She dropped flat into the water" (l.4491): knees, hands, and down along it
      const FLAT = Object.assign({ lean: 1.44, headPitch: -0.2, headYaw: 0.5, wpn: R(-15, 8, 20, [-0.9, 0.4, 0.1]), armL: L(15, 8, 20, [0.9, 0.4, 0.1]), R1: 1, L1: 1, fd: 1, lie: 1 }, legs(-1.42, 0.1, -1.36, 0.04, 1.2, 1.2)), drop = mv(8, [[0, STAND], [0.4, Object.assign({}, KDN, { lean: 0.7 })], [1, FLAT]]);
      // "her knees went" (l.4854); "like a dropped coat" (l.3816): straight down and over to one side, and the coat on top of her
      const FELL = Object.assign({ lean: 1.34, sway: -8, headPitch: 0.5, headYaw: -0.5, twC: 0.5, wpn: R(-10, 26, -14, [-0.8, 0.2, -0.5]), armL: L(4, 14, -30, [0.8, 0, -0.6]), roR: -0.6, fd: 1, lie: 1 }, legs(1.3, 2.75, 1.1, 2.6, 0.6, 0.6));
      const fall = mv(12, [[0, STAND], [0.28, Object.assign({}, SIDE, { lean: 0.12, headPitch: 0.5, fd: 1 }, legs(0.55, 1.1, 0.4, 1.0))], [0.55, Object.assign({}, SIDE, { lean: 0.42, headPitch: 0.72, fd: 1 }, legs(0.9, 2.3, 0.7, 2.2, 0.5, 0.5))], [1, FELL]]);
      // struck: she folds over it and her hands come up; "did not make a sound" (l.5698)
      const HURT = Object.assign({ lean: 0.3, headPitch: 0.3, sway: -3, fwd: -3, twC: 0.2, wpn: R(-1, 13, -20, [-0.7, 0, -0.7]), armL: L(2, 15, 1, [0.8, 0.1, -0.6]), L1: 1, roR: -0.8, fp: 1 }, legs(0.32, 0.5, 0.02, 0.42)), hurt = mv(7, [[0, STAND], [0.3, HURT], [0.55, Object.assign({}, HURT, { lean: 0.28 })], [1, STAND]]);
      // "put herself in the doorway with her back to the thing that wanted her and her arms out wide across the frame" (l.5684)
      const DOOR = Object.assign({ wpn: R(-x - 55, 4, 1, [-0.3, -0.5, -0.8]), armL: L(x + 55, 4, 1, [0.3, -0.5, -0.8]), R1: 1, L1: 1, headPitch: 0.3, lean: 0.06, fd: 1 }, legs(0.14, 0.12, -0.12, 0.1));
      const still = (Q, o) => loop(4, 4.4, (u, a) => Object.assign({}, Q, { lean: (Q.lean || 0) + 0.008 * a }), o), one = (Q) => mv(5, [[0, STAND], [0.7, Q], [1, Q]]);
      // oiling her father's pipes, one after another (l.516): a reed held at her waist, and the rag along it end to end
      const work = loop(12, 4.2, (u) => ({ lean: 0.12, headPitch: 0.42, wpn: R(-7 + 9 * (0.5 - 0.5 * cos(u * PI2)), 19, -31, [-0.75, -0.4, -0.52]), armL: L(9, 19, -31, [0.75, -0.4, -0.52]), L2: 1, R2: 1, roL: 0.5 * sin(u * PI2), beR: 0.5, beL: 0.5, headYaw: 0.05 * cos(u * PI2), ...UPR }));
      // "she put her hand in his ... and stood beside him looking east" (l.6612); "her wrapped hand resting on the back of his stool" (l.1414); "laid her wrapped hand flat on his chest, over his heart, and looked up into his face"
      // (l.1536); "taking them off the handles one at a time by the wrist" (l.3364); "with her hand over her mouth" (l.3458)
      const HAND = Object.assign({}, SIDE, { wpn: R(-x - 13, 3, -53), R2: 1, headPitch: 0.0, lean: 0.005 }, legs(0.02, 0.02, -0.02, 0.02)), STOOL = Object.assign({}, SIDE, { wpn: R(-x - 9, 24, -34, [-0.6, -0.6, -0.5]), R1: 0, beR: 0.6, headPitch: 0.02, lean: 0.03 }, legs(0.03, 0.03, -0.03, 0.03));
      const HEART = Object.assign({ wpn: R(-4, 41, -6, [-0.7, -0.2, -0.68]), R1: 1, ...aim('R', 0.1, 0.2, 0.96, Math.PI), armL: L(x + OUT, 6, -53), headPitch: -0.24, lean: 0.07, fwd: 2 }, legs(0.14, 0.1, -0.1, 0.06)), WRIST = (p) => Object.assign({ wpn: R(-7, 42 - 7 * p, -27 + 2 * p, [-0.6, -0.4, -0.68]), R2: 1, armL: L(x + OUT, 6, -53), lean: 0.13 - 0.1 * p, headPitch: 0.12, twC: 0.12 - 0.12 * p }, legs(0.2, 0.18, -0.14, 0.08));
      const MOUTH = Object.assign({}, STAND, { muff: 0, armL: L(13, 13.4, 16, [0.42, 0.2, -0.88]), L2: 0, L1: 1, ...aim('L', -0.95, 0, 0.2, Math.PI), wpn: R(-x - OUT, 5, -54), R2: 0, beR: 0, headPitch: 0.12, lean: 0.06 });
      const CARRY = Object.assign({ wpn: R(9, 19, -27, [-0.75, -0.1, -0.65]), armL: L(-9, 18, -20, [0.75, -0.1, -0.65]), L2: 1, R2: 1, headPitch: 0.3, lean: -0.02 }, UPR);
      const talk = loop(12, 5, (u, a) => Object.assign({}, STAND, { muff: 0, shut: 0, armL: shawl ? L(3, 14, -26, [0.7, -0.45, -0.55]) : REST.armL, L2: 1, wpn: R(-9 - 1.5 * a, 21 + 2.5 * a, -25 + 3 * sin(u * PI2 * 2), [-0.7, -0.4, -0.6]), R1: 0, R2: 0, roR: -0.9, beR: 0.3, headPitch: 0.05 + 0.05 * a, headYaw: 0.07 * sin(u * PI2 + 1), fh: 0, lean: 0.035 }));
      const MV = {
        stand, walk, talk, sing, hum, whistle, point, breathe, ground, cost: mv(12, costK),
        sit: Object.assign(breathing(SIT, 4.8, 0.1), { low: 'sit' }), sitDown: down(SIT, 1.1, HALF), seat: Object.assign(breathing(SEAT, 4.8, 0.08), { low: 'seat' }), seatDown: down(SEAT, 0.8, HALF), kneel: Object.assign(breathing(KNEEL, 4.4, 0.05), { low: 'kneel' }), kneelDown: down(KNEEL, 0.8, KDN), hush: Object.assign(breathing(HUSH, 5.2, 0.03), { low: 'kneel' }),
        slate: own.slate, show: own.show, wipe: own.wipe, drop: Object.assign(drop, { low: 'kneel' }), down: Object.assign(fall, { low: 'kneel' }), hurt, door: one(DOOR), work, hand: still(HAND), stool: still(STOOL), heart: one(HEART), wrist: mv(6, [[0, Object.assign({}, WRIST(0), { wpn: R(-9, 30, -34), R2: 0 })], [0.35, WRIST(0)], [1, WRIST(1)]]), mouth: still(MOUTH), carry: still(CARRY),
      };
      for (const [k, Q] of [['seat', SEAT], ['sit', SIT], ['kneel', KNEEL]]) {   // the same, sat or knelt
        const P = k === 'seat' ? lap : k === 'sit' ? knees : null, up = (o) => Object.assign({}, Q, o); if (P) for (const n in P) MV[n + '@' + k] = P[n];
        MV['hum@' + k] = loop(10, 3.8, (u, a) => up({ ...aim('R', 0.95, -0.08, 0.3, Math.PI), R1: 1, wpn: R(-5.4, 14, -14.5, [-0.8, -0.2, -0.56]), R2: 0, headPitch: Q.headPitch + 0.12, lean: Q.lean + 0.012 * a, sway: 0.7 * a, fh: 1 })); MV['talk@' + k] = loop(12, 5, (u, a) => up({ wpn: k === 'seat' ? R(-9 - a, 23 + 2 * a, -27 + 2.4 * sin(u * PI2 * 2), [-0.7, -0.4, -0.6]) : Q.wpn, roR: -0.9, beR: 0.3, headPitch: 0.04 + 0.05 * a, headYaw: 0.06 * a }));
        MV['sing@' + k] = loop(12, 3.2, (u, a) => { const b = breath(u); return up({ headPitch: -0.17 + 0.09 * b, lean: Q.lean - 0.05, fs: b > 0.55 ? 0 : 1, sway: 0.4 * a }); }); MV['cost@' + k] = mv(12, [[0, up({ headPitch: -0.14, fs: 1 })], [0.18, up(Object.assign({}, JAW, { headPitch: Q.headPitch + 0.3, lean: Q.lean + 0.1, fp: 1 }))], [0.6, up(Object.assign({}, JAW, { headPitch: Q.headPitch + 0.26, lean: Q.lean + 0.08, fp: 1 }))], [1, up({ headPitch: -0.14, fs: 1 })]]);
      }
      // (the cost, walking, is as many pictures as she has steps: five of the ten, and the ones of it that stand still are one)
      // singing as she goes: her breath and her step keep their own time. And the third line, which costs her, does not stop her
      MV.singWalk0 = singWalk(0); MV.singWalk1 = singWalk(1); MV.carryWalk = step(10, () => Object.assign({}, CARRY, { lean: 0.1, headPitch: 0.24 })); for (let g = 0; g < 10; g += 2) MV['costWalk' + g] = { n: 12, alone: true, same: [0, 1, 1, 3, 4, 4, 4, 7, 7, 9, 9, 11], keys: costK.map(([u, q]) => [u, Object.assign({}, q, { base: 'walk', bph: g / 10, quiet: 1 })]) };
      // (js/moves203.js carries a held thing from one pose to the next, and not where the elbow of that arm is: here it goes as three numbers)
      for (const n in MV) for (const [, q] of MV[n].keys) if (q.wpn && q.wpn.pole && q.exR == null) [q.exR, q.eyR, q.ezR] = q.wpn.pole;
      return MV;
    };
  }

  // ---------------------------------------------------------------- the figures, one for each thing she wears
  const FIG = {};
  for (const d in WEAR) {
    const w = WEAR[d], J = w.J; w.bends = {}; const dummy = ['torso', 'skirt', 'head'].map((n) => [n, n === 'skirt' ? 'pelvis' : n, [[CX, 60, CX, 70, 5]], {}]);
    const F = MOVES221.make({ key: w.key, sprite: 'lyra', w: W0, h: H0, cx: CX, J, grip: [J.handR[0], J.handR[1], J.handR[0], J.handR[1] + 10], hipZ: 93, stride: 0.26, step: 0.92, barrel: {}, paint, num: NUM, parts: dummy, ghosts: [], over: Array.from({ length: w.pages - 1 }, () => ['page', [[0.2, 0.2, 0.2, 0.2, 0.1]]]), touch: touch(w),
      rig: { big: () => ({ w: W0 * K, h: H0 * K, data: new Uint32Array(W0 * K * H0 * K), al: new Uint8Array(W0 * K * H0 * K) }), round: 0, bones: bones(w), bend: w.bends }, guard: (G) => ({ wpn: G.REST, armL: G.LEFT(G.L0, G.PL) }), walk: () => ({}), moves: moves(w) });
    // a hand's place is counted from her chest, as it turns and leans: it goes with her. (And the rig is asked for the arm itself, not for a thing held in it: js/pixelfolk75.js would push her hands off her own breast)
    const fig = F.fig, base = fig.poseFn, shZ = F.B.hipZ + F.B.torso - 3, POLE = (p, q, k) => p;
    fig.poseFn = (q) => { const g = base(q); return (...a) => {
      const P = g(...a), H = F.B.hipZ, tw = P.twC || 0; if (q.base === 'walk') { if (q.lean != null) P.lean = q.lean; for (const k of ['legL', 'legR']) P[k] = Object.assign({}, P[k], { a: clamp(P[k].a, -0.15, 0.17), k: Math.min(P[k].k * 0.62, Math.max(-0.15, P[k].a) + 0.3) }); P.headYaw = (q.headYaw || 0); P.twC = tw; } const ln = P.lean || 0;
      const put = (t) => { const X = t[0], Y = t[1], Z = F.B.torso - 3 + t[2]; return [(P.sway || 0) + X * cos(tw) - Y * sin(tw), (P.fwd || 0) + (X * sin(tw) + Y * cos(tw)) * cos(ln) + Z * sin(ln), H + Z * cos(ln) - (X * sin(tw) + Y * cos(tw)) * sin(ln) + (P.breath || 0)]; };
      const dir = (v) => { const Y = v[0] * sin(tw) + v[1] * cos(tw); return N3([v[0] * cos(tw) - v[1] * sin(tw), Y * cos(ln) + v[2] * sin(ln), v[2] * cos(ln) - Y * sin(ln)]); };
      if (P.wpn && q.wpn && q.wpn !== F.REST) { const M = put(q.wpn.M); P.wpnPole = dir(q.ezR ? [q.exR, q.eyR, q.ezR] : [-0.5, -0.5, -0.7]); P.wpn = { M: [M[0], M[1], M[2] - 6], d: [0, 0, -1], both: 0 }; }
      if (P.armL && P.armL.to) P.armL = { to: put(P.armL.to), pole: dir(P.armL.pole), len: F.LL }; return P;
    }; };
    FIG[d] = F;
  }

  // ---------------------------------------------------------------- which of them, and in what state
  const P9 = typeof PEOPLE229 !== 'undefined' && PEOPLE229 ? PEOPLE229 : null, ME = new WeakMap(); let cur = null;
  const bleeds = () => { try { return !!(G.flags.greening || (typeof RITE43 !== 'undefined' && RITE43 && RITE43.stage && RITE43.stage() >= 4)); } catch (e) { return false; } };
  const figureOf = (e, dress) => FIG[dress === 'shift' ? (bleeds() ? 'stained' : 'shift') : FIG[dress] ? dress : 'shawl'];
  // a model of her is eight to ten megabytes: when she changes, and nobody here wears the old dress still, the old one is let go
  const WORE = new WeakMap();
  function changed(e, F) {
    const was = WORE.get(e); if (was === F) return; WORE.set(e, F); if (!was) { for (const d in FIG) if (FIG[d] !== F) letGo(FIG[d]); return; } letGo(was);
  }
  function letGo(F) {
    try { if ((G.map ? G.map.entities : []).concat(G.ents || []).some((o) => o && WORE.get(o) === F && !o.hidden)) return; if (PAINTFOLK.forget && PAINTFOLK.stats().models) PAINTFOLK.forget(F.fig.id); } catch (err) { /* she keeps it */ }
  }
  // how far she has gone, and how fast (as js/people229.js counts it for the walk)
  function gone(e) { let s = ME.get(e); if (!s) ME.set(e, s = { x: e.x, y: e.y, T: ANIM.T, ph: 0, v: 0 }); const dt = ANIM.T - s.T; if (dt > 0 || dt < 0) { const d = hyp(e.x - s.x, e.y - s.y); if (dt > 0 && d < 1.2) { s.v += (d / dt - s.v) * Math.min(1, dt * 12); s.ph += d; } s.x = e.x; s.y = e.y; s.T = ANIM.T; } return s; }
  const LOW = /^(slate|show|wipe|hum|talk|sing|cost)$/;
  function state(e, F, mv) {
    const s = gone(e), k = P9.kept(e), MV = F.MOVES, moving = s.v > 0.25, o = (n) => (MV[n] ? n : mv);
    if (moving && mv === 'walk' && (k === 'sing' || (P9.now(e) || {}).mv === 'sing')) return o('singWalk' + ((P9.clock() / 3.2) % 1 > 0.84 ? 1 : 0)); if (moving && mv === 'walk' && k === 'carry') return 'carryWalk';
    if (moving && mv === 'cost') return o('costWalk' + ((Math.floor(s.ph / 0.92 / (e.scale || 1) * 5) % 5) * 2));
    if (!moving && LOW.test(mv) && /^(sit|seat|kneel|hush)$/.test(k)) return o(mv + '@' + (k === 'hush' ? 'kneel' : k)); return mv;
  }
  if (P9) {
    // (an act of the hands done sat is sat: js/people229.js asks each move how low it is, and here that is as she was)
    const MV = Object.assign({}, FIG.shawl.MOVES); for (const n in MV) if (LOW.test(n)) { MV[n] = Object.assign({}, MV[n]); Object.defineProperty(MV[n], 'low', { enumerable: true, get: () => { const k = cur ? P9.kept(cur) : ''; return k === 'hush' ? 'kneel' : /^(sit|seat|kneel)$/.test(k) ? k : ''; } }); }
    P9.figure('lyra', { MOVES: MV, of: (e, dress) => { cur = e; const F = figureOf(e, dress); changed(e, F); return F; }, state, as: { carryRun: 'carryWalk', singWalk: 'singWalk0', costWalk: 'cost' } });
  }
  // where the moving figure is not drawn (a test's still paintings, the first moment of a page) she is in her coat all the same: its still pictures
  if (P9 && typeof animDirectionalSprite === 'function') { const _d = animDirectionalSprite; animDirectionalSprite = function (e) { const r = _d.apply(this, arguments); try { if (r && r.sprite && e && e.sprite === 'lyra' && P9.dress(e) === 'coat') for (const x of ['', '_w1', '_w2', '_a1', '_a2']) if (r.sprite === Engine.sprites['lyra' + x] && Engine.sprites['lyra_coat' + x]) return Object.assign({}, r, { sprite: Engine.sprites['lyra_coat' + x] }); } catch (err) { /* the picture as it was */ } return r; }; }
  // the face for talk: from the ship on, her hair down and the coat's collar (img/p_lyra_coat.jpg)
  if (P9 && typeof FACES124 !== 'undefined' && FACES124 && FACES124.portrait) { const _p = FACES124.portrait; FACES124.portrait = function (n) { const r = _p.apply(this, arguments); try { return r === 'lyra' && P9.dress(n) === 'coat' ? 'lyra_coat' : r; } catch (e) { return r; } }; }
  return { FIG, WEAR, PARTS, FACES, pieces, paint, state, figureOf, laid: () => sizes };
})();
if (typeof window !== 'undefined') window.FIGS229B = FIGS229B;
