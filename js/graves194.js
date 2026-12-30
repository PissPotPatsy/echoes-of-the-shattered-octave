// ============================================================
//  graves194 — Phase 194: the graveyard's other details (the owner, 13 Dec 2026, on Phase 177's open questions: "All six").
//
//  CANON (Book One, the full manuscript; Book Four, Part One Ch1-4):
//    MS 308   "You stepped around the churchyard, where the graves had begun to heave in the spring. Not opening; only
//             *swelling*, the turf rising in long soft mounds over the dead as if they were growing down there. The sexton
//             had started salting every new grave by the barrow-load, and binding the jaws of the dead with linen, and
//             setting a flat stone on each tongue, so that no corpse in Oakhaven could ring."
//    MS 1087  (Rootday afternoon) "The sexton, about a burial on Massday."
//    MS 1947-1951 (Massday, the first hour) Hetty brings Davin Hale's boots; "There would be no burial. There was nothing to
//             bury. There would be the boots, and the song, and a stone in the churchyard with a name on it and nothing
//             underneath." Davin dies at the Boar on Hearthday evening (ch. 4; js/days35.js: game day 2, from 20:00).
//    MS 3418  "The churchyard, heaving. The sexton's salt lay in white drifts along the paths, and it had not mattered at
//             all; the grass over the graves stood waist-high and dark and unnaturally glossy, and the mounds beneath it had
//             risen so that the ground looked like a bed with somebody stretching in it, and out of one of them, in the
//             corner where the paupers went, something pale had come up through the turf that was not grass and not root
//             and was still moving."
//    B4 P1 ll. 1677-1685: "Low mounds of turned earth, a stride long, some shorter. Each had a stone at its head, and each
//             stone had been set the Reach way: flat side up, with a smaller stone on top of it." The custom "since the law
//             went soft ... after 417": "Stone on the tongue, stone on the stone."
//  BUILT ([PROPOSED] unless quoted above):
//    1. THE RECENT DEAD: seven graves of 417-419 in the band between the salted path and the eleven (the oak at (64.5, 58.5)
//       left its room), heads to the path: each a heaving mound, salt crusted on it and drifted round it, and at its head a
//       flat stone, flat side up, with a smaller stone on top. Each is its own (seeded: mulberry32, seed 194). The seventh is
//       the Massday burial of MS 1087: fresh earth, there from Massday (day 3) at eleven.
//    2. (in js/graves177.js) the famine stones lose their pebbles: those dead were buried before the custom.
//    3. DAVIN HALE'S STONE beside the Hale girl's, from Massday noon (the morning his boots came: "there would be ... a stone"):
//       an upright stone, its name fresh-cut, the turf in front of it flat and level (nothing underneath), and no second
//       stone (no stone was laid on a tongue). The book says nothing of kin between Davin and "the Hale girl".
//    4. THE GREENING (G.flags.greening, the greened town): every grave's mound risen high, waist-high dark glossy grass over
//       the graves, and in the paupers' corner something pale come up through the turf of one mound, moving slowly. It is
//       not a foe (the book makes it none): you can look at it, not fight it.
//    5. THE SEXTON (the game's Orrin Pale, the library's [PROPOSED] name, already in the game since R2): salts the new graves
//       with the barrow, 8:30 to 12 and 13 to 16:30, from the gate along the salted path, a stop at each new grave's head; he
//       is gone with Oakhaven's people (LIFE60_OAK.gone()). His dawn round of the chapel paths is js/thin29.js's.
//    6. THE MITES: js/maps.js no longer puts a swarm in the burying ground; it wanders the clearing outside the Hedge.
//  3D: under the 3D view the mounds, the salt, the flat stones and the smaller stones on them, Davin's stone (his name cut
//  in letters), the risen mounds, the grass and the pale thing are real geometry in the world mesh (R3D.extendMesh, built
//  when the mesh is built; only the pale thing's few vertices move, R3D.meshUpdate, while it is in sight). The classic
//  renderer has painted pictures of the same things; under the 3D view those pictures are not drawn.
//  Switch: GFX.graves194 (an art flag, on in every preset; Options -> "The churchyard's other details"). Off, or under
//  GFX.plain(), or with GFX.graves177 off (no burying ground), nothing here is placed and the game is as before (but for 2
//  and 6, which are corrections). Transient: nothing is saved. No Math.random; no game random draw.
// ============================================================
'use strict';

const GRAVES194 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    recent: S('A new grave, the turf heaved up over it in a long soft mound, as if something were growing down there. Salt lies white on it and round it. At its head a flat stone, flat side up, with a smaller stone on top: stone on the tongue, stone on the stone.'),
    fresh: S('Bennet Ruddle, thatcher. Fresh earth, salted thick, and a flat stone at its head with a smaller stone on top. A Massday burial.'),
    davin: S('Davin Hale. The name is fresh-cut, the edges of the letters still sharp. The turf in front of the stone lies flat and level: there is nothing underneath.'),
    risen: S('The grass over the graves stands waist-high, dark and unnaturally glossy, and the mounds beneath it have risen, so that the ground looks like a bed with somebody stretching in it.'),
    pale: S('Something pale has come up through the turf of a pauper\'s grave. It is not grass and not root, and it is still moving.'),
    barrow: S('The sexton\'s barrow, heaped with grey salt.'),
    opt: S('The churchyard\'s other details'),
    optSub: S('the new graves and their salt, Davin Hale\'s stone, the sexton at work, and the churchyard at the Greening'),
    // the sexton (Orrin Pale, as the game has named him since R2); his greeting by the graves, and his subjects
    g1: S('Walk on the salt, not on the mounds. The salt is what the paths are for.'),
    g2: S('A barrow-load to every new grave, and again when the turf lifts. It always lifts.'),
    g3: S('He goes on shovelling. "If it is a grave you want, come back with the family."'),
    tSalt: S('The salt'),
    aSalt: S('Jaw bound with linen, a flat stone on the tongue, so no corpse in Oakhaven can ring. When the grave is filled, a second stone on the marker, to show it was done. Stone on the tongue, stone on the stone. Then salt, by the barrow-load.'),
    tHeave: S('The heaving'),
    aHeave: S('They began to heave in the spring. Not opening. Swelling, as if they were growing down there. The salt slows it. I have not found anything that stops it.'),
    tFamine: S('The famine graves'),
    aFamine: S('The winter the orchards went I burned fires on that ground to get the spade in. Nobody bound a jaw that winter, and nobody set a stone on a stone. We did not know to, then.'),
    tDavin: S('Davin Hale'),
    aDavin: S('Hale\'s stone. I cut it myself, on Massday. There was nothing to bury, so there is nothing under it to salt.'),
  };
  const FLAG = 'graves194', OAK = 'oakhaven', SEXTON = 'p194_sexton';
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('graves194: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  if (typeof GFX !== 'undefined') {
    if (GFX[FLAG] === undefined) GFX[FLAG] = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes(FLAG)) GFX.ART.push(FLAG);
    if (Array.isArray(GFX.FX) && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
  }
  const yardOn = () => typeof GRAVES177 !== 'undefined' && GRAVES177.on();
  const on = () => (typeof GFX === 'undefined' || GFX[FLAG] !== false) && yardOn();
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const PI = Math.PI;
  const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hash3 = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  function valueNoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash3(xi, yi, s), b = hash3(xi + 1, yi, s), c = hash3(xi, yi + 1, s), d = hash3(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  // ---------------------------------------------------------------- the story's clock
  const hour = () => { const t = hasG() ? Number(G.tod) || 0 : 0; return (((t % 1) + 1) % 1) * 24; };
  const after = (day, h) => { const d = hasG() ? Number(G.day) || 0 : 0; return d > day || (d === day && hour() >= h); };
  const greened = () => hasG() && !!(G.flags.greening || G.flags.escaped);
  const later = () => hasG() && !!(G.flags.greening || G.flags.escaped || G.flags.part3 || G.flags.part4);
  const peopleGone = () => { try { if (typeof LIFE60_OAK !== 'undefined' && LIFE60_OAK.gone) return !!LIFE60_OAK.gone(); } catch (e) { /* none */ } return later(); };
  // Massday (game day 3): the burial the sexton came about on Rootday (MS 1087), and Davin's stone (MS 1951)
  const WHEN = { massday: [3, 11], davin: [3, 12] };
  const massdayDone = () => later() || after(...WHEN.massday);
  const davinStone = () => later() || (hasG() && !!G.flags.davin_gone && after(...WHEN.davin));
  // the stage, as one string: what is built changes only when it changes
  const stage = () => [on() ? 1 : 0, massdayDone() ? 1 : 0, davinStone() ? 1 : 0, greened() ? 1 : 0].join('');

  // ---------------------------------------------------------------- the plan
  // The recent dead: heads to the salted path (y 57), the mounds running south to the eleven's black earth (y 60).
  const RECENT_X = [61.5, 62.3, 63.12, 65.22, 66.02, 66.82, 67.55];
  const HEAD_Y = 58.24;
  const DAVIN = { x: 64.0, y: 55.2, w: 0.19, h: 0.46, t: 0.045 };
  const PAUPER = 13;   // the eleven's index in GRAVES177.SPECS that the pale thing comes up from (the post, the paupers' corner)
  function plan() {
    const R = mulberry32(194), between = (a, b) => a + (b - a) * R();
    const ROCK = ['sarsen', 'granite', 'slate', 'sand', 'river'];
    const out = [];
    RECENT_X.forEach((x, i) => {
      const child = i === 2 || i === 5;                                    // "a stride long, some shorter"
      // sizes in cells (a cell is about 2.8 m: a person, 1.0 game unit tall, stands ZK = 0.62 of a cell), heights in game units
      const L = child ? between(0.38, 0.44) : between(0.6, 0.7), W = child ? between(0.2, 0.23) : between(0.26, 0.32);
      const g = {
        i, x: x + between(-0.05, 0.05), fresh: i === RECENT_X.length - 1, child,
        L, W, H: (i === RECENT_X.length - 1 ? 0.06 : between(0.07, 0.13)) * (child ? 0.75 : 1),   // the heave (game units)
        ang: between(-0.07, 0.07),                                               // not quite square to the path
        rock: ROCK[(R() * ROCK.length) | 0], sa: between(0.06, 0.085) * (child ? 0.8 : 1), sb: between(0.045, 0.06) * (child ? 0.8 : 1), st: between(0.035, 0.06), stAng: between(-0.5, 0.5),
        peb: between(0.018, 0.026), pebRock: ROCK[(R() * ROCK.length) | 0], pebOff: [between(-0.015, 0.015), between(-0.01, 0.01)],
        salt: between(0.25, 0.75), drift: 3 + ((R() * 4) | 0), seed: 1940 + i * 17, lump: between(0.2, 0.8),
      };
      g.y = HEAD_Y + 0.07 + g.L / 2;                                        // the mound's centre
      g.head = [g.x + Math.sin(g.ang) * (g.L / 2 + 0.02), HEAD_Y];
      out.push(g);
    });
    return out;
  }
  const RECENT = plan();
  // The drifts along the salted path (graves177's cells x 60..66, y 57): long and low, lying with the path (along x), the
  // wind's work and the shovel's, seeded. Kept off the recent graves' heads (y 58.15 and on) and the gate.
  const PATH_DRIFTS = (() => {
    const R = mulberry32(1957), between = (a, b) => a + (b - a) * R(), out = [];
    for (const edge of [57.08, 57.9]) for (let x = 60.3 + between(0, 0.4); x < 66.8;) {
      // a drift, now and then two or three run together; never a row of even dashes
      const L = between(0.18, 0.9), y = edge + between(-0.07, 0.07) * (edge < 57.5 ? 1 : 0.6);
      out.push({ x: x + L / 2, y, L, W: between(0.08, 0.2), H: between(0.004, 0.014), ang: PI / 2 + between(-0.3, 0.3), seed: 5000 + out.length });
      if (R() < 0.35) out.push({ x: x + L * between(0.2, 0.8), y: y + between(-0.06, 0.06), L: between(0.12, 0.3), W: between(0.08, 0.16), H: between(0.004, 0.01), ang: between(0, PI), seed: 5050 + out.length });
      x += L + between(0.05, 0.9);
    }
    for (let k = 0; k < 6; k++) out.push({ x: between(60.8, 66.4), y: between(57.25, 57.75), L: between(0.2, 0.35), W: between(0.05, 0.08), H: between(0.008, 0.018), ang: PI / 2 + between(-0.5, 0.5), seed: 5100 + k });
    return out;
  })();
  // At the Greening every grave's mound has risen: the famine graves' (each running from its stone away from the wall or
  // the Hedge behind it) and the recent ones, higher.
  function risenPlan() {
    const out = [];
    const SP = typeof GRAVES177 !== 'undefined' ? GRAVES177.SPECS : [];
    for (const s of SP) {
      if (s.who === 'eleven') { const L = s.wood ? 0.62 : 0.68; out.push({ x: s.x, y: s.y - 0.07 - L / 2, L, W: 0.27, H: 0.26 + hash3(s.i, 1, 7) * 0.08, seed: 3000 + s.i, i: s.i }); }
      else if (s.who === 'miller') out.push({ x: s.x, y: s.y + 0.06 + 0.19, L: 0.38, W: 0.17, H: 0.16, seed: 3000 + s.i, i: s.i });
      else { const L = s.who === 'twins' ? 0.7 : 0.68; out.push({ x: s.x, y: s.y + 0.07 + L / 2, L, W: s.who === 'twins' ? 0.46 : 0.27, H: 0.27 + hash3(s.i, 1, 7) * 0.06, seed: 3000 + s.i, i: s.i }); }
    }
    for (const g of RECENT) out.push({ x: g.x, y: g.y + 0.02, L: g.L * 1.05, W: g.W, H: g.H + 0.17, seed: 3100 + g.i, i: 100 + g.i, recent: g });
    return out;
  }

  // ---------------------------------------------------------------- textures (64 x 64, ABGR) for the 3D view
  const N = 64;
  const pack = (r, g, b, a) => ((((a == null ? 255 : a) & 255) << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0)) >>> 0;
  const ROCKS = { sarsen: [156, 148, 130], granite: [140, 140, 138], slate: [92, 98, 108], sand: [170, 140, 106], river: [118, 116, 108] };
  const TEX = { mound: 'p194_turf', fresh: 'p194_earth', drift: 'p194_drift', crust: 'p194_crust', salt: 'p194_salt', grass: 'p194_grass', green: 'p194_gturf', pale: 'p194_pale', davin: 'p194_davin', davinSide: 'p194_dsand' };
  const rockTex = (k) => 'p194_rock_' + k;
  // the three-by-five letters of a name cut in stone
  const FONT = { D: ['110', '101', '101', '101', '110'], A: ['010', '101', '111', '101', '101'], V: ['101', '101', '101', '101', '010'], I: ['111', '010', '010', '010', '111'], N: ['101', '111', '111', '111', '101'], H: ['101', '101', '111', '101', '101'], L: ['100', '100', '100', '100', '111'], E: ['111', '100', '110', '100', '111'] };
  function cutText(set, txt, x0, y0, sc) {
    let x = x0;
    for (const ch of txt) { const g = FONT[ch]; if (g) for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (g[r][c] === '1') for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) set(x + c * sc + a, y0 + r * sc + b); x += 4 * sc; }
    return x - x0 - sc;
  }
  const textW = (txt, sc) => txt.length * 4 * sc - sc;
  let texDone = false;
  function paintTextures() {
    if (texDone || typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures) return texDone;
    const add = (name, fn) => { if (Engine.textures[name]) return; const d = new Uint32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[y * N + x] = fn(x, y); try { Engine.addTexture(name, d); } catch (e) { warnOnce('tex ' + name, e); } };
    // turf on a mound: close autumn grass, the blades in short streaks, a little bare earth showing through
    add(TEX.mound, (x, y) => {
      const n = valueNoise(x / 6, y / 6, 11), blade = (hash3(x, y >> 2, 13) - 0.5) * 22, bare = valueNoise(x / 4, y / 4, 14) > 0.74;
      if (bare) { const e = valueNoise(x / 2, y / 2, 15); return pack(78 + e * 20, 62 + e * 14, 44 + e * 8); }
      const dry = valueNoise(x / 9 + 4, y / 9, 16);
      return pack(70 + n * 24 + blade + dry * 30, 84 + n * 26 + blade + dry * 10, 42 + n * 10 + blade * 0.4);
    });
    // fresh earth, turned: clods and stones
    add(TEX.fresh, (x, y) => {
      const n = valueNoise(x / 4, y / 4, 21), clod = hash3(x >> 1, y >> 1, 22), sh = valueNoise(x / 3 + 1, y / 3, 23) > 0.6 ? 0.78 : 1;
      let r = (86 + n * 30 + clod * 14) * sh, g = (64 + n * 22 + clod * 10) * sh, b = (44 + n * 14) * sh;
      if (hash3(x, y, 24) > 0.985) { r = 128; g = 122; b = 112; }
      return pack(r, g, b);
    });
    // salt: a crust laid over the crown of a mound, and drifts on the turf (alpha-tested: ragged, with the ground through)
    add(TEX.drift, (x, y) => {
      const dx = (x - 31.5) / 31.5, dy = (y - 31.5) / 31.5, d = Math.hypot(dx, dy) + (valueNoise(x / 6, y / 6, 31) - 0.5) * 0.6;
      const hole = valueNoise(x / 4, y / 4, 32) < 0.28 && d > 0.25, grain = hash3(x, y, 35) < 0.18 && d < 1.05;
      if ((d > 0.85 || hole) && !grain) return pack(0, 0, 0, 0);
      const v = 206 + hash3(x, y, 33) * 36 - d * 22 + (valueNoise(x / 3, y / 3, 34) - 0.5) * 20;
      return pack(v, v * 0.99, v * 0.95);
    });
    add(TEX.salt, (x, y) => {
      const n = valueNoise(x / 5, y / 5, 91), g = hash3(x, y, 92);
      const v = 200 + n * 34 + (g < 0.06 ? -60 : g > 0.9 ? 14 : 0);
      return pack(v, v * 0.985, v * 0.95);
    });
    add(TEX.crust, (x, y) => {
      const s1 = valueNoise(x / 7, y / 7, 36) * 0.75 + valueNoise(x / 2.5, y / 2.5, 37) * 0.4;
      if (s1 < 0.6 && hash3(x, y, 38) > 0.12) return pack(0, 0, 0, 0);
      const v = 214 + hash3(x, y, 39) * 32 - (0.8 - Math.min(0.8, s1)) * 40;
      return pack(v, v * 0.99, v * 0.95);
    });
    // waist-high grass, dark and glossy: a few tall blades from the foot, each with a bright edge (alpha-tested)
    add(TEX.grass, (x, y) => {
      for (let k = 0; k < 14; k++) {
        const bx = 3 + hash3(k, 0, 41) * 58, top = 2 + hash3(k, 1, 41) * 26, lean = (hash3(k, 2, 41) - 0.5) * 26, f = 1 - y / 63;
        const cx = bx + lean * f * f, wd = 1.3 * (1 - f * 0.75) + 0.35;
        if (y < top || Math.abs(x - cx) > wd) continue;
        const edge = x - cx < -wd * 0.3, v = hash3(k, 3, 42);
        const shade = 0.75 + (1 - f) * 0.35;
        return edge ? pack(56 + v * 30, 92 + v * 40, 54 + v * 20) : pack((12 + v * 10) * shade, (34 + v * 20) * shade, (18 + v * 8) * shade);
      }
      return pack(0, 0, 0, 0);
    });
    // the greened turf on the risen mounds: dark, glossy, close
    add(TEX.green, (x, y) => {
      const n = valueNoise(x / 4, y / 4, 51), b = (hash3(x, y >> 1, 52) - 0.5) * 22;
      const gloss = hash3(x, y, 53) > 0.9 ? 36 : 0;
      return pack(20 + n * 16 + b * 0.5 + gloss * 0.6, 46 + n * 26 + b + gloss, 24 + n * 10 + gloss * 0.5);
    });
    // the pale thing: waxy, faintly veined
    add(TEX.pale, (x, y) => {
      const n = valueNoise(x / 6, y / 3, 61), vein = Math.abs(Math.sin(x * 0.4 + valueNoise(x / 8, y / 8, 62) * 6)) < 0.08;
      const v = 206 + n * 28;
      return vein ? pack(v * 0.82, v * 0.8, v * 0.86) : pack(v, v * 0.97, v * 0.9);
    });
    // fresh sandstone, for Davin's stone, and its face with his name new-cut
    const sand = (x, y) => { const n = valueNoise(x / 6, y / 6, 71) * 0.1 + (hash3(x, y, 72) - 0.5) * 0.06; return [172 * (1 + n), 160 * (1 + n), 138 * (1 + n)]; };   // pale new sandstone
    add(TEX.davinSide, (x, y) => { const [r, g, b] = sand(x, y); return pack(r, g, b); });
    {
      const d = new Uint32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [r, g, b] = sand(x, y); d[y * N + x] = pack(r, g, b); }
      const cut = new Uint8Array(N * N), set = (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) cut[y * N + x] = 1; };
      // the texture is read right to left on the stone's face (the world mesh's rule): the name is cut mirrored here
      const L1 = 'DAVIN', L2 = 'HALE', sc = 2;
      cutText(set, L1, ((N - textW(L1, sc)) / 2) | 0, 14, sc); cutText(set, L2, ((N - textW(L2, sc)) / 2) | 0, 30, sc);
      for (let x = 18; x < 46; x++) set(x, 46);                            // a line under, for the song
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const sx = N - 1 - x;                                               // mirrored
        if (cut[y * N + sx]) { const [r, g, b] = sand(x, y); d[y * N + x] = pack(r * 0.5, g * 0.48, b * 0.46); }
        else if (y > 0 && cut[(y - 1) * N + sx]) { const [r, g, b] = sand(x, y); d[y * N + x] = pack(r * 1.12, g * 1.12, b * 1.1); }   // the lit lower lip of the cut
      }
      if (!Engine.textures[TEX.davin]) try { Engine.addTexture(TEX.davin, d); } catch (e) { warnOnce('tex davin', e); }
    }
    for (const k in ROCKS) {
      const [r0, g0, b0] = ROCKS[k];
      add(rockTex(k), (x, y) => {
        const n = valueNoise(x / 7, y / 7, 80 + r0) * 0.16 - 0.08, gr = (hash3(x, y, 81 + g0) - 0.5) * (k === 'slate' ? 0.05 : 0.1);
        let r = r0 * (1 + n + gr), g = g0 * (1 + n + gr), b = b0 * (1 + n + gr);
        if (k === 'granite') { const sp = hash3(x, y, 83); if (sp < 0.07) { r *= 0.7; g *= 0.7; b *= 0.72; } else if (sp > 0.96) { r *= 1.15; g *= 1.15; b *= 1.12; } }
        if (valueNoise(x / 5, y / 5, 84 + b0) > 0.8) { r = r * 0.5 + 84; g = g * 0.5 + 88; b = b * 0.5 + 70; }   // a little lichen
        return pack(r, g, b);
      });
    }
    texDone = true;
    return true;
  }

  // ---------------------------------------------------------------- the 3D pieces (R3D.extendMesh)
  // All in map units, heights in game units (B.vert multiplies by ZK). Closed shapes carry outward normals so the world
  // pass's back-face culling keeps the right side; the grass and the salt are alpha-tested (side + 10).
  // A mound: o = { g0 ground height, x, y centre, L long, W wide (cells), H high (game units), ang, layer, uvK (texture
  // repeats per cell, or the whole texture over the mound when side > 5: the alpha-tested salt crust), seed, nu, nv (grid),
  // sink (how far the rim goes under the turf), side (shade, + 10 alpha-tested), round (the shoulders across: lower is
  // fuller), bed (the Greening's: a long level back like a body under a blanket, higher at the head) }
  function moundMesh(B, MAT, o) {
    const { g0, L, W, H, layer, seed } = o, ang = o.ang || 0, uvK = o.uvK || 2.4, nu = o.nu || 12, nv = o.nv || 7, sink = o.sink || 0.03, side = o.side || 1, round = o.round || 0.9, bed = !!o.bed;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => {   // u along the grave (-1 head .. 1 foot), v across
      const ends = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 6)), 0.5);
      const lx = v * W / 2 * (0.75 + 0.25 * ends), ly = u * L / 2;
      // a long soft mound: rounded shoulders, a crown that is not quite even (something growing down there); risen, a long
      // level back from head to foot, the shoulders full, a swell at the head and a second at the knees
      const along = bed ? Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 8)), 0.6) * (1 + 0.12 * Math.exp(-((u + 0.55) ** 2) * 12) + 0.06 * Math.exp(-((u - 0.35) ** 2) * 14))
        : Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.5)), 0.8);
      const prof = Math.pow(Math.max(0, 1 - v * v), round) * along;
      const lump = (valueNoise(u * 2.2 + 5, v * 1.6, seed) - 0.5) * (bed ? 0.16 : 0.3) * prof;
      return [o.x + lx * ca - ly * sa, o.y + lx * sa + ly * ca, H * (prof + lump) - (prof < 0.02 ? sink : 0)];
    };
    const idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = -1 + 2 * i / nu, v = -1 + 2 * j / nv, p = P(u, v), e = 0.02;
      const pu = P(Math.min(1, u + e), v), pm = P(Math.max(-1, u - e), v), qv = P(u, Math.min(1, v + e)), qm = P(u, Math.max(-1, v - e));
      const ax = pu[0] - pm[0], ay = pu[1] - pm[1], az = pu[2] - pm[2], bx = qv[0] - qm[0], by = qv[1] - qm[1], bz = qv[2] - qm[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const nl = Math.hypot(nx, ny, nz) || 1;
      idx.push(B.vert(p[0], p[1], g0 + p[2], side > 5 ? (u + 1) / 2 : p[0] * uvK, side > 5 ? (v + 1) / 2 : p[1] * uvK, layer, -1, MAT.other, side, nx / nl, ny / nl, nz / nl));
    }
    let tris = 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = idx[j * (nu + 1) + i]; B.quad(a, a + 1, a + nu + 2, a + nu + 1); tris += 2; }
    return tris;
  }
  // a flat stone, flat side up: an irregular rounded slab, its top a little domed, its edge bevelled
  function slabMesh(B, MAT, g0, x, y, a, b, t, ang, layer, seed) {
    const n = 12, ca = Math.cos(ang), sa = Math.sin(ang), rim = [], top = [], bot = [];
    for (let k = 0; k < n; k++) {
      const th = k / n * PI * 2, w = 1 + (valueNoise(k * 0.9, 1, seed) - 0.5) * 0.28;
      const lx = Math.cos(th) * a * w, ly = Math.sin(th) * b * w;
      rim.push([x + lx * ca - ly * sa, y + lx * sa + ly * ca, Math.cos(th), Math.sin(th)]);
    }
    let tris = 0;
    const cTop = B.vert(x, y, g0 + t * 1.12, 0.5, 0.5, layer, -1, MAT.wall, 1, 0, 0, 1);
    for (const [px, py, cx, cy] of rim) {
      const ix = x + (px - x) * 0.82, iy = y + (py - y) * 0.82;
      top.push(B.vert(ix, iy, g0 + t, ix * 3, iy * 3, layer, -1, MAT.wall, 1, 0, 0, 1));
      const nx = cx * ca - cy * sa, ny = cx * sa + cy * ca;
      bot.push([B.vert(px, py, g0 + t * 0.62, px * 3 + py * 3, 0, layer, -1, MAT.wall, 1, nx * 0.7, ny * 0.7, 0.7), B.vert(px, py, g0 - 0.02, px * 3 + py * 3, t * 3, layer, -1, MAT.wall, 1, nx, ny, 0)]);
    }
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n;
      B.quad(cTop, top[k], top[k2], top[k2]); tris += 2;   // a fan, wound by the top's normal
      B.quad(top[k], top[k2], bot[k2][0], bot[k][0]); tris += 2;
      B.quad(bot[k][0], bot[k2][0], bot[k2][1], bot[k][1]); tris += 2;
    }
    return tris;
  }
  // a small rounded stone (the stone on the stone)
  function pebbleMesh(B, MAT, x, y, z, r, rz, layer, seed) {
    const LAT = 4, LON = 8, idx = [];
    for (let j = 0; j <= LAT; j++) {
      const lat = j / LAT * PI / 2;   // the upper half, from the equator to the top
      for (let i = 0; i <= LON; i++) {
        const th = i / LON * PI * 2, w = 1 + (hash3(i % LON, j, seed) - 0.5) * 0.25;
        const nx = Math.cos(th) * Math.cos(lat), ny = Math.sin(th) * Math.cos(lat), nz = Math.sin(lat);
        idx.push(B.vert(x + nx * r * w, y + ny * r * 0.8 * w, z + nz * rz, i / LON * 2, j / LAT, layer, -1, MAT.wall, 1, nx, ny, nz));
      }
    }
    let tris = 0;
    for (let j = 0; j < LAT; j++) for (let i = 0; i < LON; i++) { const a = idx[j * (LON + 1) + i]; B.quad(a, a + 1, a + LON + 2, a + LON + 1); tris += 2; }
    return tris;
  }
  // an alpha-tested flat patch lying on the ground (the salt drifts), both faces up
  function patchMesh(B, MAT, z, x, y, r, ang, layer) {
    const ca = Math.cos(ang), sa = Math.sin(ang), pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * ca - v * sa) * r, y + (u * sa + v * ca) * r, (u + 1) / 2, (v + 1) / 2]);
    const q = pts.map((p) => B.vert(p[0], p[1], z, p[2], p[3], layer, -1, MAT.other, 11, 0, 0, 1));
    B.quad(q[0], q[1], q[2], q[3]);
    return 2;
  }
  // a tuft of tall grass: two crossed upright cards, each face drawn both ways, alpha-tested
  function tuftMesh(B, MAT, g0, x, y, h, w, ang, layer, u0) {
    let tris = 0;
    for (const a of [ang, ang + PI / 2]) {
      const dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2, nx = -Math.sin(a), ny = Math.cos(a);
      for (const s of [1, -1]) {
        const p0 = B.vert(x - dx, y - dy, g0 - 0.02, u0, 1, layer, -1, MAT.other, 11, nx * s * 0.4, ny * s * 0.4, 0.9);
        const p1 = B.vert(x + dx, y + dy, g0 - 0.02, u0 + 1, 1, layer, -1, MAT.other, 11, nx * s * 0.4, ny * s * 0.4, 0.9);
        const p2 = B.vert(x + dx, y + dy, g0 + h, u0 + 1, 0.02, layer, -1, MAT.other, 11, nx * s * 0.4, ny * s * 0.4, 0.9);
        const p3 = B.vert(x - dx, y - dy, g0 + h, u0, 0.02, layer, -1, MAT.other, 11, nx * s * 0.4, ny * s * 0.4, 0.9);
        // orient by the true face normal (B.quad reads the first vertex's normal)
        B.v[p0 * 12 + 9] = nx * s; B.v[p0 * 12 + 10] = ny * s; B.v[p0 * 12 + 11] = 0;
        B.quad(p0, p1, p2, p3);
        B.v[p0 * 12 + 9] = nx * s * 0.4; B.v[p0 * 12 + 10] = ny * s * 0.4; B.v[p0 * 12 + 11] = 0.9;
        tris += 2;
      }
    }
    return tris;
  }
  // Davin's stone: upright, a rounded head, his name on the face toward the path (south, +y). Widths in cells, heights in
  // game units (the head's curve is drawn in both: arcH of height over w of width).
  function davinMesh(B, MAT, g0, x, y, w, h, t, layerFace, layerSide) {
    const n = 8, arcH = 0.09, outline = [];
    outline.push([-w / 2, 0]);
    for (let k = 0; k <= n; k++) { const th = PI - k / n * PI; outline.push([Math.cos(th) * w / 2, h - arcH + Math.sin(th) * arcH]); }
    outline.push([w / 2, 0]);
    let tris = 0;
    const face = (yy, ny, layer) => {
      const c = B.vert(x, yy, g0 + h * 0.5, 0.5, 0.5, layer, -1, MAT.wall, 1, 0, ny, 0);
      const ring = outline.map(([ox, oz]) => B.vert(x + ox, yy, g0 + oz, ny > 0 ? 0.5 - ox / w : 0.5 + ox / w, 1 - oz / h, layer, -1, MAT.wall, 1, 0, ny, 0));
      for (let k = 0; k < ring.length; k++) { const k2 = (k + 1) % ring.length; B.quad(c, ring[k], ring[k2], ring[k2]); tris += 2; }
    };
    face(y + t / 2, 1, layerFace);
    face(y - t / 2, -1, layerSide);
    for (let k = 0; k < outline.length; k++) {
      const k2 = (k + 1) % outline.length, [ax, az] = outline[k], [bx, bz] = outline[k2];
      let nx = (bz - az), nz = -(bx - ax); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      if (k === outline.length - 1) { nx = 0; nz = -1; }
      const a0 = B.vert(x + ax, y - t / 2, g0 + az, 0, az * 3, layerSide, -1, MAT.wall, 0.85, nx, 0, nz), a1 = B.vert(x + ax, y + t / 2, g0 + az, 0.2, az * 3, layerSide, -1, MAT.wall, 0.85, nx, 0, nz);
      const b1 = B.vert(x + bx, y + t / 2, g0 + bz, 0.2, bz * 3, layerSide, -1, MAT.wall, 0.85, nx, 0, nz), b0 = B.vert(x + bx, y - t / 2, g0 + bz, 0, bz * 3, layerSide, -1, MAT.wall, 0.85, nx, 0, nz);
      B.quad(a0, a1, b1, b0); tris += 2;
    }
    return tris;
  }

  // The pale thing: a few pale shoots up through the turf, each a tapered tube that bends and slowly curls and uncurls.
  // Its shape is a pure function of time t (seconds); nothing random.
  const PALE = { tendrils: 5, seg: 7, sides: 5 };
  function paleAt(t, base, out) {
    // returns the vertex positions (x, y, z game units) and normals for every tendril ring, into out (Float32Array)
    let o = 0;
    for (let k = 0; k < PALE.tendrils; k++) {
      const a0 = k / PALE.tendrils * PI * 2 + 0.4, len = 0.4 + 0.16 * ((k * 37) % 5) / 4, phase = k * 1.7, Kx = 0.62;
      const bx = base.x + Math.cos(a0) * 0.035, by = base.y + Math.sin(a0) * 0.03;
      let px = bx, py = by, pz = base.z - 0.03, dir = a0;
      for (let s = 0; s <= PALE.seg; s++) {
        const f = s / PALE.seg;
        // slow: a stretch and a curl over about seven seconds, out of step between the shoots
        const curl = (0.9 + 0.6 * Math.sin(t * 0.85 + phase)) * f * f, sway = 0.25 * Math.sin(t * 0.55 + phase + f * 2);
        const tilt = 0.35 + curl * 1.4;                                      // from upright toward lying over
        if (s > 0) {
          const step = len / PALE.seg;
          px += Math.cos(dir + sway) * Math.sin(tilt) * step * Kx; py += Math.sin(dir + sway) * Math.sin(tilt) * step * Kx; pz += Math.cos(tilt) * step;
        }
        const r = (0.034 * (1 - f * 0.8) + 0.005) * Kx;
        for (let q = 0; q < PALE.sides; q++) {
          const th = q / PALE.sides * PI * 2, nx = Math.cos(th), ny = Math.sin(th);
          out[o++] = px + nx * r; out[o++] = py + ny * r; out[o++] = pz; out[o++] = nx; out[o++] = ny;
        }
      }
    }
    return out;
  }
  const paleVerts = () => PALE.tendrils * (PALE.seg + 1) * PALE.sides;

  // ---------------------------------------------------------------- the extension: built with the world mesh
  const BUILT = { map: null, stage: '', tris: 0, pale: null };
  let lastBuilt = false;
  function meshExt(m, ctx) {
    lastBuilt = true;
    BUILT.map = null; BUILT.pale = null; BUILT.tris = 0;
    if (!m || m.id !== OAK || !on() || !paintTextures()) return 0;
    const { B, tex, MAT } = ctx; let tris = 0;
    const gAt = (x, y) => (typeof m.groundAt === 'function' ? m.groundAt(x, y) : 0);
    const green = greened(), layerTurf = tex(TEX.mound), layerEarth = tex(TEX.fresh), layerDrift = tex(TEX.drift), layerCrust = tex(TEX.crust), layerGrass = tex(TEX.grass), layerGreenTurf = tex(TEX.green);
    // the recent dead (and the Massday grave from its day)
    for (const g of RECENT) {
      if (g.fresh && !massdayDone()) continue;
      const g0 = gAt(g.x, g.y);
      if (!green) {
        tris += moundMesh(B, MAT, { g0, x: g.x, y: g.y, L: g.L, W: g.W, H: g.H, ang: g.ang, layer: g.fresh ? layerEarth : layerTurf, seed: g.seed });
        // the salt: a crust over the crown (the barrow-load), thicker on the newest, laid a hair above the turf
        const k = g.fresh ? 1 : 0.55 + g.salt * 0.35;
        tris += moundMesh(B, MAT, { g0, x: g.x, y: g.y, L: g.L * (0.6 + k * 0.3), W: g.W * (0.55 + k * 0.35), H: g.H + 0.012, ang: g.ang, layer: layerCrust, seed: g.seed, nu: 10, nv: 6, sink: 0.04, side: 11 });
        // and drifted round the mound on the turf
        const R = mulberry32(g.seed + 9);
        for (let j = 0; j < g.drift; j++) {
          const side = R() < 0.5 ? -1 : 1, along = (R() - 0.5) * g.L, x = g.x + side * (g.W / 2 + 0.02 + R() * 0.07), y = g.y + along;
          tris += patchMesh(B, MAT, gAt(x, y) + 0.012 + j * 0.001, x, y, 0.045 + R() * 0.05, R() * PI, layerDrift);
        }
        tris += patchMesh(B, MAT, g0 + 0.011, g.x + 0.03, g.y - g.L / 2 - 0.07, 0.07, g.ang, layerDrift);   // and at its head, where the barrow stands
      }
      // the marker, the Reach way: a flat stone at the head, flat side up, a smaller stone on it
      const [hx, hy] = g.head, s0 = gAt(hx, hy);
      tris += slabMesh(B, MAT, s0, hx, hy, g.sa, g.sb, g.st, g.stAng, tex(rockTex(g.rock)), g.seed);
      tris += pebbleMesh(B, MAT, hx + g.pebOff[0], hy + g.pebOff[1], s0 + g.st * 1.08, g.peb, g.peb * 1.05, tex(rockTex(g.pebRock)), g.seed + 3);
    }
    // the sexton's salt "in white drifts along the paths" (MS 3418): low ridges of salt along both edges of the salted path
    // and a few across it, in every stage (at the Greening "it had not mattered at all")
    for (const d of PATH_DRIFTS) tris += moundMesh(B, MAT, { g0: gAt(d.x, d.y), x: d.x, y: d.y, L: d.L, W: d.W, H: d.H, ang: d.ang, layer: layerDrift, seed: d.seed, nu: 8, nv: 5, sink: 0.012, round: 0.6, side: 11 });   // ragged-edged (alpha-tested)
    // Davin Hale's stone, from its day: upright, no mound, no stone on it, the turf in front left flat
    if (davinStone()) { const g0 = gAt(DAVIN.x, DAVIN.y); tris += davinMesh(B, MAT, g0 - 0.02, DAVIN.x, DAVIN.y, DAVIN.w, DAVIN.h, DAVIN.t, tex(TEX.davin), tex(TEX.davinSide)); }
    // the Greening: every mound risen, the grass over the graves waist-high, dark and glossy, and the pale thing
    if (green) {
      for (const r of risenPlan()) {
        if (r.recent && r.recent.fresh && !massdayDone()) continue;
        const g0 = gAt(r.x, r.y);
        tris += moundMesh(B, MAT, { g0, x: r.x, y: r.y, L: r.L, W: r.W, H: r.H, ang: r.recent ? r.recent.ang : 0, layer: layerGreenTurf, uvK: 2.2, seed: r.seed, nu: 16, nv: 9, round: 0.75, bed: true });
        // the grass over it, waist-high (half a person) from the ground, a little thinner where the pale thing comes up
        const R = mulberry32(r.seed + 5), n = Math.round((r.i === PAUPER ? 4 : 6) + r.L * r.W * 26);
        for (let k = 0; k < n; k++) {
          const u = (R() - 0.5) * r.L * 1.1, v = (R() - 0.5) * r.W * 1.4, x = r.x + v, y = r.y + u;
          if (r.i === PAUPER && Math.hypot(v, u) < 0.07) continue;
          if (Math.abs(2 * v / r.W) < 0.55 && Math.abs(2 * u / r.L) < 0.85 && R() < 0.8) continue;   // the crown mostly clear
          const prof = Math.max(0, 1 - (2 * v / r.W) ** 2) * Math.max(0, 1 - (2 * u / r.L) ** 4), z = g0 + r.H * prof * 0.85;
          tris += tuftMesh(B, MAT, z, x, y, Math.max(0.18, 0.48 + R() * 0.12 - (z - g0)), 0.1 + R() * 0.07, R() * PI, layerGrass, (R() * 4) | 0);
        }
      }
      // the pale thing, out of a mound in the paupers' corner: its vertices are kept so they can move
      const rp = risenPlan().find((r) => r.i === PAUPER);
      if (rp) {
        const base = { x: rp.x + 0.03, y: rp.y + 0.05, z: gAt(rp.x, rp.y) + rp.H * 0.92 }, Lp = tex(TEX.pale);
        const v0 = B.nv, pos = paleAt(0, base, new Float32Array(paleVerts() * 5));
        for (let i = 0; i < paleVerts(); i++) { const o = i * 5; B.vert(pos[o], pos[o + 1], pos[o + 2], (i % PALE.sides) / PALE.sides, ((i / PALE.sides) | 0) / PALE.seg, Lp, -1, MAT.other, 1, pos[o + 3], pos[o + 4], 0.2); }
        const ringN = PALE.sides;
        for (let k = 0; k < PALE.tendrils; k++) for (let s = 0; s < PALE.seg; s++) for (let q = 0; q < ringN; q++) {
          const a = v0 + (k * (PALE.seg + 1) + s) * ringN + q, b = v0 + (k * (PALE.seg + 1) + s) * ringN + (q + 1) % ringN;
          B.quad(a, b, b + ringN, a + ringN); tris += 2;
        }
        const ZK = (typeof R3D !== 'undefined' && R3D.ZK) || 0.61875;
        BUILT.pale = { v0, n: paleVerts(), base, map: m.id, buf: new Float32Array(paleVerts() * 12), pos: new Float32Array(paleVerts() * 5), ZK, tmpl: B.v.slice(v0 * 12, (v0 + paleVerts()) * 12), lastT: -1 };
      }
    }
    BUILT.map = m; BUILT.stage = stage(); BUILT.tris = tris;
    return tris;
  }
  // per frame (3D view only): move the pale thing's vertices, a few times a second at most, and only when it is near
  function paleFrame(F) {
    const P = BUILT.pale; if (!P || !hasG() || G.mapId !== OAK || !greened()) return;
    try { const mi = R3D.mesh ? R3D.mesh() : null; if (!mi || mi.map !== P.map || mi.verts < P.v0 + P.n) { BUILT.pale = null; return; } } catch (e) { BUILT.pale = null; return; }
    const c = Engine.cam; if (!c || Math.hypot(c.x - P.base.x, c.y - P.base.y) > 16) return;
    const t = (F && typeof F.time === 'number') ? F.time : 0;
    if (Math.abs(t - P.lastT) < 1 / 24) return;
    P.lastT = t;
    paleAt(t, P.base, P.pos);
    const b = P.buf; b.set(P.tmpl);
    for (let i = 0; i < P.n; i++) { const o = i * 12, s = i * 5; b[o] = P.pos[s]; b[o + 1] = P.pos[s + 1]; b[o + 2] = P.pos[s + 2] * P.ZK; b[o + 9] = P.pos[s + 3]; b[o + 10] = P.pos[s + 4]; }
    try { R3D.meshUpdate(P.v0, b); } catch (e) { warnOnce('pale', e); }
  }
  // (SPRITES21.frame runs only inside a 3D frame, where R3D.active() still reads false: the mesh built for this map is the test)
  const meshHere = () => { try { return !!BUILT.map && hasG() && BUILT.map === G.map; } catch (e) { return false; } };

  // ---------------------------------------------------------------- the classic pictures
  const PX = 110, ZKC = 0.61875;   // painted pixels to a game unit; a sprite's width in cells is ZK times its width in game units
  function canvas(W, H) {
    const d = new Uint32Array(W * H);
    const set = (x, y, r, g, b) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = pack(r, g, b); };
    const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? d[y * W + x] : 0);
    return { W, H, d, set, get };
  }
  // a mound seen from beside it: the hump of turf (or earth) crusted with salt, its flat stone and the stone on it at the
  // head (the left), drifts of salt either side
  function paintMound(g, risen) {
    const w = Math.round((risen ? risen.L : g.L) / ZKC * 0.8 * PX), hM = Math.round((risen ? risen.H : g.H) * PX), stoneH = risen ? 0 : Math.round((g.st + g.peb * 1.3) * PX);
    const grassH = risen ? Math.round(0.5 * PX) : 0;
    const W = w + 20, H = Math.max(hM, stoneH) + 6 + grassH, C = canvas(W, H), S0 = (risen ? risen.seed : g.seed);
    const ox = 10, base = H - 1;
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w * 2 - 1, top = hM * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.7) * (1 + (valueNoise(x / 6, 0, S0) - 0.5) * 0.2);
      for (let y = 0; y <= top; y++) {
        const yy = base - y, lit = 1.12 - (x / w) * 0.3 - (top - y < 2 ? -0.1 : 0);
        let r, gg, b;
        if (risen) { const n = valueNoise(x / 3, y / 3, S0); r = (22 + n * 18) * lit; gg = (50 + n * 26) * lit; b = (26 + n * 10) * lit; }
        else if (g.fresh) { const n = valueNoise(x / 3, y / 3, S0); r = (88 + n * 30) * lit; gg = (64 + n * 22) * lit; b = (44 + n * 12) * lit; }
        else { const n = valueNoise(x / 3, y / 3, S0); r = (62 + n * 24) * lit; gg = (86 + n * 28) * lit; b = (44 + n * 12) * lit; }
        const salt = !risen && (top - y < 3 + valueNoise(x / 4, 3, S0 + 1) * 4 * (g.fresh ? 2 : 1) * (0.6 + g.salt)) && hash3(x, y, S0) > 0.25;
        if (salt) { r = 222 * lit; gg = 220 * lit; b = 212 * lit; }
        C.set(ox + x, yy, r, gg, b);
      }
    }
    if (!risen) {
      // drifts at the foot
      for (let x = -8; x < w + 8; x++) if ((x < 4 || x > w - 4) && valueNoise(x / 3, 9, S0) > 0.45) for (let y = 0; y < 2; y++) C.set(ox + x, base - y, 220, 218, 210);
      // the flat stone at the head and the smaller stone on it
      const [r0, g0, b0] = ROCKS[g.rock], sw = Math.round(g.sa * 2 / ZKC * PX), sh = Math.max(3, Math.round(g.st * PX)), sx = ox - 6;
      for (let x = 0; x < sw; x++) for (let y = 0; y < sh; y++) { const edge = y === sh - 1 ? 1.2 : x === sw - 1 ? 0.75 : 1; const n = 1 + (hash3(x, y, S0) - 0.5) * 0.12; C.set(sx + x, base - y, r0 * edge * n, g0 * edge * n, b0 * edge * n); }
      const [p0, q0, s0] = ROCKS[g.pebRock], pr = Math.max(2, Math.round(g.peb / ZKC * PX)), pc = sx + (sw >> 1);
      for (let x = -pr; x <= pr; x++) for (let y = 0; y < pr * 1.3; y++) if ((x / (pr + 0.5)) ** 2 + (y / (pr * 1.3)) ** 2 < 1) { const l = 1.15 - y / (pr * 2.6) * -0.3 - (x > 0 ? 0.2 : 0); C.set(pc + x, base - sh - y, p0 * l, q0 * l, s0 * l); }
    } else {
      // waist-high grass over it, dark and glossy
      const R = mulberry32(S0 + 2);
      for (let k = 0; k < w * 0.7; k++) {
        const x0 = ox + R() * w, hgt = grassH * (0.6 + R() * 0.4), lean = (R() - 0.5) * 10, v = R();
        for (let y = 0; y < hgt; y++) { const f = y / hgt, x = x0 + lean * f * f, gl = (k % 3 === 0 && y > hgt * 0.3) ? 40 : 0; C.set(x, base - y, 16 + v * 12 + gl * 0.6, 40 + v * 22 + gl, 20 + v * 8 + gl * 0.5); }
      }
    }
    return C;
  }
  function paintDavin() {
    const w = Math.round(DAVIN.w / ZKC * PX), h = Math.round(DAVIN.h * PX), C = canvas(w + 2, h + 2), ox = 1;
    const inside = (x, y) => { const cx = w / 2, hd = w * 0.32; if (y >= hd) return x >= 0 && x < w; const u = (x + 0.5 - cx) / (w / 2); return Math.abs(u) <= 1 && y >= hd * (1 - Math.sqrt(Math.max(0, 1 - u * u))); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const L = !inside(x - 1, y), R = !inside(x + 1, y), T = !inside(x, y - 1);
      let k = 1; if (T) k = 1.2; if (L) k *= 1.12; if (R) k *= 0.74;
      const n = valueNoise(x / 6, y / 6, 71) * 0.1 + (hash3(x, y, 72) - 0.5) * 0.06;
      C.set(ox + x, 1 + y, 196 * (1 + n) * k, 170 * (1 + n) * k, 132 * (1 + n) * k);
    }
    // the name, new-cut, read the right way here
    const set = (x, y) => { const c = C.get(x, y); if (!c) return; C.set(x, y, (c & 255) * 0.5, ((c >>> 8) & 255) * 0.48, ((c >>> 16) & 255) * 0.46); };
    cutText(set, 'DAVIN', ox + ((w - textW('DAVIN', 1)) >> 1), 1 + Math.round(h * 0.3), 1);
    cutText(set, 'HALE', ox + ((w - textW('HALE', 1)) >> 1), 1 + Math.round(h * 0.3) + 8, 1);
    for (let x = 0; x < w; x++) C.set(ox + x, C.H - 1, 54, 76, 40);   // the turf, flat
    return C;
  }
  // the pale thing's pictures: four frames of the same few shoots, curling and uncurling
  function paintPale(f) {
    const W = 50, H = 48, C = canvas(W, H), t = f / 4 * (2 * PI / 0.85);
    const pos = paleAt(t, { x: 0, y: 0, z: 0 }, new Float32Array(paleVerts() * 5));
    for (let k = 0; k < PALE.tendrils; k++) for (let s = 0; s <= PALE.seg; s++) {
      const o = ((k * (PALE.seg + 1) + s) * PALE.sides) * 5;
      let cx = 0, cz = 0; for (let q = 0; q < PALE.sides; q++) { cx += pos[o + q * 5]; cz += pos[o + q * 5 + 2]; } cx /= PALE.sides; cz /= PALE.sides;
      const r = Math.max(1, (0.03 * (1 - s / PALE.seg * 0.85)) * PX);
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (dx * dx + dz * dz <= r * r) { const l = dx < 0 ? 1.05 : 0.85; C.set(W / 2 + cx * PX + dx, H - 2 - cz * PX + dz, 214 * l, 208 * l, 194 * l); }
    }
    return C;
  }
  // a handful of salt in the air, thrown from the shovel: three frames of the arc
  function paintThrow(f) {
    const W = 56, H = 44, C = canvas(W, H), R = mulberry32(900 + f);
    for (let k = 0; k < 70; k++) {
      const a = R(), sp = 0.6 + R() * 0.7, tt = (f + 1) / 3, lag = R() * 0.25;
      const u = Math.max(0, tt - lag);
      const x = 4 + u * 44 * sp + (R() - 0.5) * 5, y = 10 - u * 14 * sp + u * u * 38 + (R() - 0.5) * 4 + a * 2;
      const v = 214 + R() * 40;
      C.set(x, y, v, v * 0.99, v * 0.95); if (R() < 0.6) C.set(x + 1, y, v * 0.9, v * 0.89, v * 0.86); if (R() < 0.3) C.set(x, y + 1, v * 0.85, v * 0.84, v * 0.8);
    }
    return C;
  }
  const SPR = (k) => 'p194_' + k;
  let painted = false;
  function paintAll() {
    if (painted || typeof Engine === 'undefined' || !Engine.addSprite) return painted;
    try {
      const add = (name, C, scale) => Engine.addSprite(name, { w: C.W, h: C.H, data: C.d, hs: C.H / PX * (scale || 1), cx: 0.5, dy: 0 });
      for (const g of RECENT) add(SPR('m' + g.i), paintMound(g, null));
      for (const r of risenPlan()) add(SPR('r' + r.i), paintMound(r.recent || { fresh: false }, r));
      add(SPR('davin'), paintDavin());
      for (let f = 0; f < 4; f++) add(SPR('pale' + f), paintPale(f));
      for (let f = 0; f < 3; f++) add(SPR('throw' + f), paintThrow(f));
      painted = true;
    } catch (e) { warnOnce('paint', e); }
    return painted;
  }

  // ---------------------------------------------------------------- the things in the town (transient entities)
  const PIECE = new Set();   // the pictures the 3D view draws as geometry instead
  function ent(m, o) { const e = Object.assign({ kind: 'deco', scale: 1, solid: true, transient: true, _decor: true }, o); m.entities.push(e); PIECE.add(e); return e; }
  function strip(m) {
    if (!m || !m.entities) return 0;
    let n = 0;
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && e._g194 && e.transient) { m.entities.splice(i, 1); PIECE.delete(e); n++; } }
    return n;
  }
  function place(m) {
    if (!m || m.id !== OAK || !on() || !paintAll()) return 0;
    const green = greened(); let n = 0;
    for (const g of RECENT) {
      if (g.fresh && !massdayDone()) continue;
      if (!green) { ent(m, { sprite: SPR('m' + g.i), x: g.x, y: g.y, radius: +(Math.min(g.W, g.L) * 0.42).toFixed(3), label: g.fresh ? TX.fresh : TX.recent, _g194: g.fresh ? 'fresh' : 'recent', _gi: g.i }); n++; }
    }
    if (davinStone()) { ent(m, { sprite: SPR('davin'), x: DAVIN.x, y: DAVIN.y, radius: 0.12, label: TX.davin, _g194: 'davin' }); n++; }
    if (green) {
      for (const r of risenPlan()) {
        if (r.recent && r.recent.fresh && !massdayDone()) continue;
        ent(m, { sprite: SPR('r' + r.i), x: r.x, y: r.y, radius: +(Math.min(r.W, r.L) * 0.42).toFixed(3), label: TX.risen, _g194: 'risen', _gi: r.i }); n++;
      }
      const rp = risenPlan().find((r) => r.i === PAUPER);
      if (rp) { ent(m, { sprite: SPR('pale0'), x: rp.x + 0.03, y: rp.y + 0.06, radius: 0.08, solid: false, label: TX.pale, yOff: -rp.H * 0.9, _g194: 'pale' }); n++; }
    }
    m._g194 = stage();
    return n;
  }
  // the markers' feet (for the test): every point that stands on the ground
  function footprint() {
    const pts = [];
    for (const g of RECENT) { pts.push({ k: 'stone' + g.i, x: g.head[0], y: g.head[1], r: g.sa }); pts.push({ k: 'mound' + g.i, x: g.x, y: g.y - g.L / 2, r: g.W / 2 }, { k: 'mound' + g.i, x: g.x, y: g.y + g.L / 2, r: g.W / 2 }, { k: 'mound' + g.i, x: g.x - g.W / 2, y: g.y, r: 0 }, { k: 'mound' + g.i, x: g.x + g.W / 2, y: g.y, r: 0 }); }
    pts.push({ k: 'davin', x: DAVIN.x, y: DAVIN.y, r: 0.15 });
    for (const r of risenPlan()) pts.push({ k: 'risen' + r.i, x: r.x, y: r.y - r.L / 2, r: r.W / 2 }, { k: 'risen' + r.i, x: r.x, y: r.y + r.L / 2, r: r.W / 2 });
    return pts;
  }

  // ---------------------------------------------------------------- the sexton
  // His day in the burying ground [PROPOSED]: in at the gate at 8:30, the barrow from inside the gate, a stop at the head of
  // each new grave to salt it, there and back along the salted path until noon; out to his dinner; in again at one, round
  // again till half past four; the barrow back by the gate and out. A pure function of the hour: the same on every page.
  const GATE_OUT = [58.4, 57.5], GATE_IN = [59.6, 57.5], BARROW_HOME = [60.6, 58.75], LANE_Y = 57.72;
  const SALT_H = 0.3, WALK = 1.0 / 90;   // hours at each grave; an hour per cell at a walking pace (an hour is 90 s)
  const SHIFTS = [[8.5, 12], [13, 16.5]];
  function stops() { return RECENT.filter((g) => !g.fresh || massdayDone()).map((g) => [g.head[0], LANE_Y]); }
  // the route through one shift: legs [[t0, t1, from, to, kind]] (kind: walk | push | salt), times from the shift's start
  const ROUTES = new Map();
  function route(span) {
    const key = span + ':' + (massdayDone() ? 1 : 0), hit = ROUTES.get(key);
    if (hit) return hit;
    const r = routeOf(span); ROUTES.set(key, r); return r;
  }
  function routeOf(span) {
    const legs = []; let t = 0;
    const leg = (a, b, kind, dur) => { const d = dur != null ? dur : Math.hypot(b[0] - a[0], b[1] - a[1]) * WALK * (kind === 'push' ? 1.4 : 1); legs.push([t, t + d, a, b, kind]); t += d; return b; };
    let p = leg(GATE_OUT, GATE_IN, 'walk');
    p = leg(p, [BARROW_HOME[0] + 0.45, BARROW_HOME[1] - 0.2], 'walk');
    const st = stops(); if (!st.length) return { legs, end: t };
    const tail = [[BARROW_HOME[0] + 0.45, BARROW_HOME[1] - 0.2], GATE_IN, GATE_OUT];
    let back = 0; for (let i = 0; i < tail.length - 1; i++) back += Math.hypot(tail[i + 1][0] - tail[i][0], tail[i + 1][1] - tail[i][1]) * WALK;
    let i = 0, dir = 1;
    for (;;) {
      const nxt = st[i], toHome = Math.hypot(nxt[0] - BARROW_HOME[0], nxt[1] - BARROW_HOME[1]) * WALK * 1.4;
      const need = Math.hypot(nxt[0] - p[0], nxt[1] - p[1]) * WALK * 1.4 + SALT_H + toHome + back + 0.02;
      if (t + need > span) break;
      p = leg(p, nxt, 'push'); p = leg(p, p, 'salt', SALT_H);
      if (st.length === 1) continue;
      if (i + dir < 0 || i + dir >= st.length) dir = -dir;
      i += dir;
    }
    p = leg(p, tail[0], 'push'); p = leg(p, tail[1], 'walk'); leg(p, tail[2], 'walk');
    return { legs, end: t };
  }
  // where he is, what he is doing, and where the barrow is, at an hour (null: not in the burying ground)
  function sextonAt(h) {
    for (const [a, b] of SHIFTS) {
      if (h < a || h >= b) continue;
      const R = route(b - a), t = h - a;
      for (const [t0, t1, p, q, kind] of R.legs) {
        if (t < t0 || t >= t1) continue;
        const f = t1 > t0 ? (t - t0) / (t1 - t0) : 0, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
        const dir = kind === 'salt' ? PI / 2 : Math.atan2(q[1] - p[1], q[0] - p[0]);
        let bx = BARROW_HOME[0], by = BARROW_HOME[1], held = false;
        if (kind === 'push') { bx = x + Math.cos(dir) * 0.42; by = y + Math.sin(dir) * 0.42; held = true; }
        else if (kind === 'salt') { bx = x - 0.4; by = y + 0.04; held = true; }
        return { x, y, dir, kind, salting: kind === 'salt', st: kind === 'salt' ? (t - t0) * 90 : 0, barrow: held ? [bx, by] : null };
      }
      return null;
    }
    return null;
  }
  // ---------------------------------------------------------------- Orrin Pale: one man, one day
  // Where he is at an hour [PROPOSED], one place at a time:
  //   'door'   by the chapel's west door (js/heist16.js) at every hour while the Gazette business needs him: learnt of and
  //            neither closed nor done. The heist wins; the graves, the dawn round and his bed go without him meanwhile.
  //   'home'   23:00 to 5:30, at home asleep (Phase 181's bed at eleven), like the town's people who go in at night;
  //   'paths'  5:30 to 8:00, salting the chapel paths (js/thin29.js);
  //   'graves' 8:30 to 12:00 and 13:00 to 16:30, here;
  //   'chapel' the rest of the day, in the chapel with his stock (js/chapel27.js, or heist16's figure while it is live);
  //   'below'  at the foot of the vault's stair, for as long as anybody is down there (Phase 228, js/door228.js);
  //   'none'   gone with Oakhaven's people.
  // With this switch off the game is as it was (the chapel at every hour, the paths at dawn).
  const heistNeeds = () => { try { const H = typeof HEIST16 !== 'undefined' ? HEIST16 : null; return !!(H && H.active() && H.stageL() >= 1 && !H.closed('L') && !H.done('L')); } catch (e) { return false; } };
  const below = () => { try { return G.mapId === 'mod:under_oakhaven:unbound'; } catch (e) { return false; } };
  function orrinAt(h) {
    if (peopleGone()) return 'none';
    if (below()) return 'below';
    if (heistNeeds()) return 'door';
    if (h >= 23 || h < 5.5) return 'home';
    if (h < 8) return 'paths';
    if (sextonAt(h)) return 'graves';
    return 'chapel';
  }
  const sextonDue = () => on() && hasG() && G.mapId === OAK && orrinAt(hour()) === 'graves';
  const ORRIN_FIG = 'sexton';   // one figure for him everywhere (FACES124 gives every id of his the one face, own_orrin)
  const isChapelOrrin = (e) => e && e.kind === 'npc' && (e.id === 'orrin' || e.id === 'p16h_orrin');
  const isDawnOrrin = (e) => e && e.kind === 'npc' && e.id === 'p29_sexton';
  const talkingTo = (e) => { try { return G.state === 'dialogue' && typeof DLG !== 'undefined' && DLG && DLG.ent === e; } catch (x) { return false; } };
  // show or hide the chapel's and the dawn round's Orrin by the hour (only ours to undo: _g194hid)
  function placeOrrin(m) {
    if (!m || !Array.isArray(m.entities) || (m.id !== 'chapel' && m.id !== OAK)) return;
    const where = on() ? orrinAt(hour()) : null;
    for (const e of m.entities) {
      const chapel = m.id === 'chapel' && isChapelOrrin(e), dawn = m.id === OAK && isDawnOrrin(e);
      if (!chapel && !dawn) continue;
      if (where === null) { if (e._g194hid) { e.hidden = false; e._g194hid = false; } if (e._g194fig) { e.sprite = e._g194fig; e._g194fig = null; } continue; }
      if (e.sprite !== ORRIN_FIG && !e._g194fig) { e._g194fig = e.sprite; e.sprite = ORRIN_FIG; }
      const here = chapel ? (where === 'chapel' || where === 'door') : where === 'paths';
      if (!here && !e.hidden && !talkingTo(e)) { e.hidden = true; e._g194hid = true; }
      else if (here && e._g194hid) { e.hidden = false; e._g194hid = false; }
    }
  }
  function ensureNpc() {
    if (typeof NPCS === 'undefined' || NPCS[SEXTON]) return;
    const base = NPCS.p29_sexton || {};
    NPCS[SEXTON] = {
      name: base.name || 'Orrin Pale, sexton', sprite: base.sprite || 'sexton', portrait: base.portrait || 'townsman', tier: 'low',
      greet: { polite: TX.g1, normal: TX.g2, blunt: TX.g3 },
      topics: {}, quest: () => null,
    };
    const T = NPCS[SEXTON].topics;
    T[TX.tSalt] = TX.aSalt; T[TX.tHeave] = TX.aHeave; T[TX.tFamine] = TX.aFamine;
    davinTopic();
    // his own face (FACES124: Orrin Pale is one man under several ids)
    try { if (typeof FACES124 !== 'undefined' && FACES124.OWN && FACES124.OWN.p29_sexton) FACES124.OWN[SEXTON] = FACES124.OWN.p29_sexton; } catch (e) { /* the plain portrait */ }
  }
  // his subject Davin Hale is offered only once the stone stands (topic lists are read with Object.keys)
  function davinTopic() {
    const n = typeof NPCS !== 'undefined' && NPCS[SEXTON]; if (!n || !n.topics) return;
    const want = davinStone(), has = Object.prototype.hasOwnProperty.call(n.topics, TX.tDavin);
    if (want && !has) n.topics[TX.tDavin] = TX.aDavin; else if (!want && has) delete n.topics[TX.tDavin];
  }
  // The things this module moves each frame, found once when the map is entered or re-laid, not looked for every frame
  // in a list of about four hundred.
  const REF = { map: null, sexton: null, barrow: null, throw: null, home: null, pale: null };
  function refs(m) {
    if (REF.map === m) return REF;
    REF.map = m; REF.sexton = REF.barrow = REF.throw = REF.home = REF.pale = null;
    for (const e of m.entities) if (e) { if (e._g194 === 'sexton') REF.sexton = e; else if (e._g194 === 'barrow') REF.barrow = e; else if (e._g194 === 'throw') REF.throw = e; else if (e._g194 === 'pale') REF.pale = e; else if (e._p177 === 'barrow') REF.home = e; }
    return REF;
  }
  const drop = (m, e) => { if (!e) return; const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); };
  // Make and take away the sexton, his barrow and the handful of salt (four times a second); moveSexton places them.
  function syncSexton(m) {
    if (!m || m.id !== OAK) return;
    const F = refs(m), w = sextonDue() ? sextonAt(hour()) : null;
    const home = F.home;
    if (!w) {
      if (F.sexton || F.throw || F.barrow) { drop(m, F.sexton); drop(m, F.throw); drop(m, F.barrow); F.sexton = F.throw = F.barrow = null; }
      if (home && home._g194hid) { home.hidden = false; home._g194hid = false; }
      return;
    }
    ensureNpc(); davinTopic();
    if (!F.sexton) {
      // what hydrate() would set, by hand, so the game's random rolls never move (js/chapel27.js's way)
      const e = { kind: 'npc', id: SEXTON, x: w.x, y: w.y, sprite: ORRIN_FIG, scale: 1, solid: true, radius: 0.3, facing: w.dir, transient: true, _decor: true, _g194: 'sexton' };
      e._h = true; e.homeX = e.x; e.homeY = e.y; e.wanderT = 0; e.dir = 0; e._hgt = 1;   // and his own height, not one hashed from where he first stood
      m.entities.push(e); F.sexton = e;
    }
    // the barrow goes with him while he works; graves177's own stands back by the gate meanwhile
    if (w.barrow) {
      if (home && !home.hidden) { home.hidden = true; home._g194hid = true; }
      if (!F.barrow) { F.barrow = { kind: 'deco', sprite: 'p177_barrow', x: w.barrow[0], y: w.barrow[1], scale: 1, solid: false, radius: 0.2, label: TX.barrow, transient: true, _decor: true, _g194: 'barrow' }; m.entities.push(F.barrow); }
    } else {
      if (F.barrow) { drop(m, F.barrow); F.barrow = null; }
      if (home && home._g194hid) { home.hidden = false; home._g194hid = false; }
    }
    // a shovel of salt thrown on the grave every two and a half seconds of his stop (seconds of his stop: from the clock)
    const throwing = w.salting && (w.st % 2.5) < 0.75;
    if (throwing && !F.throw) { F.throw = { kind: 'deco', sprite: SPR('throw0'), x: w.x, y: w.y, scale: 1, solid: false, nopick: true, radius: 0.05, yOff: -0.18, transient: true, _decor: true, _g194: 'throw' }; m.entities.push(F.throw); }
    else if (!throwing && F.throw) { drop(m, F.throw); F.throw = null; }
    moveSexton(m, w);
  }
  // every frame while he is there: where the clock puts him, his barrow and the salt in the air
  function moveSexton(m, w) {
    const F = refs(m), e = F.sexton; if (!e) return;
    w = w || sextonAt(hour()); if (!w) return;
    e.x = w.x; e.y = w.y; e.homeX = w.x; e.homeY = w.y; e.facing = w.dir;
    // each shovelful is a swing: the figure's wind-up and lunge (js/anim.js plays it when atkT steps up)
    e.atkT = w.salting ? Math.floor(w.st / 2.5) + 1 : 0;
    if (F.barrow && w.barrow) { F.barrow.x = w.barrow[0]; F.barrow.y = w.barrow[1]; }
    if (F.throw) {
      const phase = w.salting ? (w.st % 2.5) : 9, throwFrame = Math.min(2, (phase / 0.25) | 0);
      F.throw.sprite = SPR('throw' + throwFrame); F.throw.x = w.x + 0.1; F.throw.y = w.y + 0.22;
    }
  }

  // ---------------------------------------------------------------- bring a map to the story and the switch
  function sync(m) {
    if (!m || m.id !== OAK) return;
    const st = stage();
    // (the game lets a map's passing things go when you leave it: what is not there is laid again)
    const has = m.entities.some((e) => e && e._g194 && PIECE.has(e));
    if (m._g194 !== st || has !== on()) {
      strip(m);
      if (on()) place(m);
      m._g194 = st; REF.map = null;
      // the world mesh carries the 3D pieces of this stage: rebuild it
      try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ }
    }
    syncSexton(m);
  }
  // From the update: four times a second the stage, the sexton's coming and going and Orrin's place; every frame only what
  // moves (the sexton, while he is there; the classic pale thing's frames). Nothing while the game is paused.
  let acc = 0;
  function tick(dt) {
    if (!hasG() || !G.map || G.state !== 'play') return;
    const m = G.map;
    acc += dt || 0;
    if (acc >= 0.25) {
      acc = 0; const n0 = m.entities.length, t0 = m.entities[n0 - 1];
      if (m.id === OAK && m._g194 !== stage()) sync(m);   // a stage that came while you stood here
      else if (m.id === OAK) syncSexton(m);
      placeOrrin(m);
      // (Phase 225) this runs after js/dress182.js has looked over the step's new people: show it the ones put here, not a step late
      if ((m.entities.length !== n0 || m.entities[m.entities.length - 1] !== t0) && typeof DRESS182 !== 'undefined' && DRESS182.on()) DRESS182.stepPass(m);
    }
    if (m.id !== OAK) return;
    const F = refs(m);
    if (F.sexton) moveSexton(m);
    if (F.pale) { const t = (typeof Engine !== 'undefined' && Engine.animT) || (G.animT || 0); F.pale.sprite = SPR('pale' + (((((t / 1.9) % 4) + 4) % 4) | 0)); }
  }

  // ---------------------------------------------------------------- the mites' old slot (js/maps.js)
  // The swarm that wandered the burying ground now wanders the clearing outside the Hedge. Its slot in Oakhaven's list is
  // kept (saves keep entities by their place) by the same swarm, dead and hidden at (-9, -9); a save from before puts the
  // swarm's place, health and life back on it, so it is put out of play again on every entry.
  const HONEY = { was: [66.5, 58.5], now: [57.4, 59.6] };
  function pinSlot(m) {
    if (!m || m.id !== OAK || !m.entities) return;
    // the honey that lay among the new graves (js/maps.js until Phase 194): a save from before keeps its old place
    for (const e of m.entities) if (e && e.kind === 'item' && e.item === 'honey' && e.x === HONEY.was[0] && e.y === HONEY.was[1]) { e.x = HONEY.now[0]; e.y = HONEY.now[1]; }
    for (const e of m.entities) if (e && e._mitesWas) { e.x = -9; e.y = -9; e.homeX = -9; e.homeY = -9; e.solid = false; e.hidden = true; e.dead = true; e.state = 'idle'; }
  }

  // The swarm in the clearing: an enemy after the clearing's built list (the clearing's list ends with js/mast123.js's
  // pieces, the last script's, so nothing is inserted before them). Saved with the map's other added things (a save keeps
  // its id, its place, its hp and whether it is dead), so it is added only when the clearing has none: once in a game.
  const MITES = { map: 'clearing', id: 'p194_mites', x: 12.5, y: 25.5 };
  function mitesOut(m) {
    if (!m || m.id !== MITES.map || !Array.isArray(m.entities) || typeof ENEMIES === 'undefined' || !ENEMIES.mites) return;
    if (m.entities.some((e) => e && e.id === MITES.id)) return;
    // what hydrate() sets for a swarm (no name roll: the mites are not a core foe), by hand, so no random number is drawn
    const d = ENEMIES.mites, e = { kind: 'enemy', type: 'mites', id: MITES.id, x: MITES.x, y: MITES.y };
    if (typeof hydrate === 'function' && !d.core) hydrate(e);
    else Object.assign(e, { _h: true, def: d, hp: d.hp, hpMax: d.hp, sprite: d.sprite, scale: d.scale || 1, yOff: d.yOff || 0, state: 'idle', solid: true, radius: 0.35, homeX: e.x, homeY: e.y, cool: 0, stun: 0, fifthN: 0, wanderT: 0, name: null, alertT: 0 });
    m.entities.push(e);
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    if (typeof R3D !== 'undefined') {
      try { if (R3D.extendMesh) R3D.extendMesh((m, ctx) => { try { return meshExt(m, ctx); } catch (e) { warnOnce('mesh', e); return 0; } }); } catch (e) { warnOnce('extend', e); }
      try { if (R3D.on) { R3D.on('frame', (F) => { try { paleFrame(F); } catch (e) { warnOnce('pale frame', e); } }); R3D.on('meshbuilt', () => { if (!lastBuilt) { BUILT.map = null; BUILT.pale = null; } lastBuilt = false; }); } } catch (e) { warnOnce('frame', e); }
    }
    if (typeof SPRITES21 !== 'undefined' && SPRITES21 && typeof SPRITES21.frame === 'function') {
      const _f = SPRITES21.frame;
      SPRITES21.frame = function (ents, view) { if (ents && ents.length && meshHere()) { try { ents = ents.filter((e) => !e || !PIECE.has(e)); } catch (e) { /* as given */ } } return _f.call(this, ents, view); };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () {
        const r = _l.apply(this, arguments);
        try { if (hasG() && G.mapId === OAK) { REF.map = null; pinSlot(G.map); sync(G.map); } } catch (e) { warnOnce('load', e); }
        try { if (hasG()) { placeOrrin(G.map); davinTopic(); } } catch (e) { warnOnce('orrin', e); }
        try { if (hasG() && G.mapId === MITES.map) mitesOut(G.map); } catch (e) { warnOnce('mites', e); }
        return r;
      };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => {
      try { if (hasG() && G.map && G.map.id === OAK) { G.map._g194 = null; sync(G.map); } if (hasG() && G.map) placeOrrin(G.map); if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { warnOnce('change', e); }
    });
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-graves194')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.opt + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSub; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-graves194'; b.type = 'button'; b.setAttribute('aria-label', TX.opt);
            const own = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
            const show = () => { b.textContent = own() ? 'On' : 'Off'; b.setAttribute('aria-pressed', own() ? 'true' : 'false'); };
            b.onclick = () => { GFX[FLAG] = !own(); if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); if (typeof GFX.changed === 'function') GFX.changed(); show(); };
            show(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, FLAG, on, stage, meshExt, RECENT, DAVIN, WHEN, PAUPER, risenPlan, footprint, sextonAt, orrinAt, heistNeeds, placeOrrin, davinTopic, PATH_DRIFTS, MITES, HONEY, mitesOut, pinSlot, route, SHIFTS, place, strip, sync, paintAll, paintTextures, massdayDone, davinStone, greened, BUILT, PIECE, meshHere, paleAt, SEXTON };
})();
if (typeof window !== 'undefined') window.GRAVES194 = GRAVES194;
