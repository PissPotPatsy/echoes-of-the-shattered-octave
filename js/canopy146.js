// ============================================================
//  canopy146 — Phase 146a and b: the Weeping Canopy over the Grove, and under it.
//  The owner, 7 Dec 2026: "put it in the heart of the woods with the homes, buildings, businesses or whatever else is in
//  the Bible around it"; walk to the trunk too; design D (Phase 145: B's braided needle under A's weeping dome); "the
//  crystals ... individualy and slowly twinkled", at night and dusk. Lore: story/World Bibles/Book Rulings of 7 Dec 2026.md
//  (the Weeping Plaza is a mile on a side, round the Canopy's foot); design: story/Game Layer/Phase 146 - The Canopy's
//  Grove (design).md.
//
//  1. THE CANOPY IN THE SKY. Design D is rendered offline (tools/dev/canopy146/bake.html, the Phase 145 model) into
//     full-sky maps as seen from one spot, packed by tools/dev/canopy146/pack.py into three opaque images per spot
//     (img/canopy146/<spot>-col.png, -glow.png, -aux.png: 1536 columns round, as the deep sky's, by 384 rows from the
//     zenith to the horizon). The Court's spot serves the Court and the streets round it (the Bell Yard and Ashlane, the
//     Malting's queue-yard); the foot of the trunk has its own. Both views draw it over the sky, in front of the painted
//     country: the classic view as an Engine sky hook (order 25: after the panoramas, before the Kestrel's flyover), the
//     3D view in js/light21.js's sky pass (CANOPY146.skyGL). It takes the hour's light, the air and the haze as the far
//     country does, and its veins and fronds glow more as the light goes. Switch: GFX.canopySky, an ART flag (on in every
//     preset; GFX.plain() turns it off, so pixel-exact tests are untouched).
//  2. THE CRYSTALS TWINKLE. Each crystal at a frond's tip has its own phase (baked into the aux map): dim, then swelling
//     to a bright point for a second or two, then dim, once or twice in a LOOP-second round, each at its own moment, from
//     dusk through the night. Switch: GFX.canopyTwinkle, Options > Graphics "Canopy crystals twinkle"; off in Original and
//     Low (js/presets.js LOW_OFF). Off, the crystals glow steady.
//  3. THE ROOTS AT THE COURT. The Sunken Court is the plaza's south side; the Canopy's axis is about 800 m north of the
//     fountain. Its roots come up through the marble along the Court's north edge between the Cloister and the Malting,
//     where the Cloister road's dry steps run: root walls (silver bark veined with lilac), and between them the root path.
//  4. UNDER THE CANOPY [PROPOSED name and map]: the marble between two root-towers at the trunk's foot, the trunk a wall of
//     braided wood and crystal along the north, the basin round the roots (Book One ch. 14 as ruled 7 Dec: "a shallow
//     ornamental basin running round the roots"), the candles facing in (P1.2's shelf, moved here: js/p12conseq.js), the
//     Chorister's names through the bark (Vol V §3; Book Four ch. 4: "low and thin and wavering. It had not quite got
//     words. It had the shapes of words."), a pool that shows a stranger's morning (Series Bible), and a few Hollows who walked here before 416.
//     Danger 0: nothing here is a monster.
//  Flags: p146_listen (0/1: heard the Chorister), p146_pool (0..999: looks into the pool, js/memories146.js). Nothing
//  uses Math.random; no hydrate.
// ============================================================
'use strict';

const CANOPY146 = (function () {
  const TAU = Math.PI * 2, W = 1536, H = 384, ROWK = H / (Math.PI / 2), FX = 160 / 0.66, LOOP = 12;
  const GROVE = 'whispergrove', UNDER = 'p146_under';
  const FLAG = 'canopySky', TWINKLE = 'canopyTwinkle';
  // which baked spot each Grove map sees, and the turn that puts the trunk's axis where that map has it (radians added
  // to the map's bearing before the lookup; the trunk is due north of both the Court and the foot)
  const VIEWS = { whispergrove: 'court', p31_bellyard: 'court', p61_yard: 'court', p146_walks: 'court', p146_willows: 'court', p146_under: 'under' };
  const TURN = { court: 0, under: Math.atan2(-353, 70) + Math.PI / 2 };
  const SRC = (spot) => 'img/canopy146/' + spot;
  // the Court's root edge and the root path; the foot's way back
  const ROOT_CELLS = [[27, 0], [28, 0], [30, 0], [31, 0]], PATH = [29, 0];
  const UW = 40, UH = 30, UPATH = [20, UH - 1];
  const SHELF = [20.5, 1.6];   // P1.2's ledge, at the trunk's foot (js/p12conseq.js reads it from here)

  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('canopy146: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const F = () => G.flags;

  // ---------------------------------------------------------------- text (French: tools/i18n/p146-canopy.tsv)
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    name: S('Under the Canopy'),
    toUnder: S('The root path, up under the Weeping Canopy'),
    toCourt: S('Down the root path to the Sunken Court'),
    rootWall: S('A root of the Weeping Canopy, come up through the marble. Silver bark, and lilac in the grain like veins in a hand.'),
    trunk: S('The Weeping Canopy. Wood and crystal grown together, silver at the root, going up out of sight.'),
    tower: S('A root as thick as a house is wide, coming down out of the dark into the marble.'),
    basin: S('The basin round the roots. Two feet of lit water. The city floated its lamps here on feast nights.'),
    lantern: S('A paper lantern, swollen and colourless, caught against a root since the last feast.'),
    seam: S('A seam of lilac crystal in the bark, at the height of your hand.'),
    listenTitle: S('The Chorister'),
    listen: S('You lay your hand flat on the bark and stand still. Under everything, very faint, something is speaking, low and thin and wavering. It has not quite got words. It has the shapes of words. A name.\n\nHalder Wick.\n\nAnd a name. And a name.'),
    listenOn: S('Listen on'),
    listen2: S('Ivo Renn. Bettis Renn. Corwin Aye. Mirren Salk. Names you have heard said in the Court, and then names you have not, in an order that is nobody\'s but its own.\n\nIt has been saying them since 416, so that someone would still know them.'),
    leave: S('Take your hand away'),
    jListen: S('Under the Weeping Canopy I put my hand on the bark and heard it saying names, the way Sable reads them. Halder Wick was the first.'),
    again: S('Under the bark, low and thin, the names go on.'),
    pool: S('A pool between the roots. In it, for a moment, a stranger\'s morning: a kitchen with the shutters open, and someone\'s hands setting out two cups.'),
    poolAgain: S('A stranger\'s kitchen, a stranger\'s morning. You look, and do not stare.'),
    row: S('Canopy crystals twinkle'),
    rowHint: S('the crystals of the Weeping Canopy flare one by one, slowly, at dusk and at night'),
  };
  const LOOPS = [
    [S('...the lamps go on the water, and then we sing...'), S('...and then we sing...')],
    [S('...say it again, so I have it...'), S('...so I have it...')],
    [S('...at the first bell, under the tree...'), S('...under the tree...')],
    [S('...mind, it\'s slippery by the roots...'), S('...by the roots...')],
  ];

  // ---------------------------------------------------------------- switches
  try {
    if (typeof GFX !== 'undefined') {
      if (Array.isArray(GFX.ART) && !GFX.ART.includes(FLAG)) GFX.ART.push(FLAG); else if (!GFX.ART) GFX.ART = [FLAG];
      for (const f of [FLAG, TWINKLE]) if (GFX.FX && !GFX.FX.includes(f)) GFX.FX.push(f);   // GFX.plain() (the pixel-exact test switch) turns both off
      for (const f of [FLAG, TWINKLE]) { if (typeof PRESETS !== 'undefined' && PRESETS.keep) PRESETS.keep(f); else if (GFX[f] === undefined) GFX[f] = f === FLAG; }
    }
  } catch (e) { /* no GFX: a tool's page */ }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const twinkleOn = () => typeof GFX !== 'undefined' && GFX[TWINKLE] === true;

  // ---------------------------------------------------------------- the baked maps
  // per spot: c (W*H*4: lit colour rgb, distance byte: 0 = sky), g (W*H*4: glow rgb, crystal phase byte: 0 = none)
  const SKIES = {};
  let gen = 0;
  function load(spot) {
    if (SKIES[spot] || typeof Image === 'undefined' || typeof document === 'undefined') return SKIES[spot] || null;
    const S0 = SKIES[spot] = { ready: false, failed: false, c: null, g: null, gen: 0 };
    const parts = { col: null, glow: null, aux: null }; let left = 3;
    const done = () => {
      try {
        const px = {};
        for (const k in parts) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(parts[k], 0, 0); px[k] = cx.getImageData(0, 0, W, H).data; }
        const c = new Uint8Array(W * H * 4), g = new Uint8Array(W * H * 4);
        for (let i = 0; i < W * H * 4; i += 4) {
          c[i] = px.col[i]; c[i + 1] = px.col[i + 1]; c[i + 2] = px.col[i + 2]; c[i + 3] = px.aux[i];
          g[i] = px.glow[i]; g[i + 1] = px.glow[i + 1]; g[i + 2] = px.glow[i + 2]; g[i + 3] = px.aux[i + 1];
        }
        S0.c = c; S0.g = g; S0.ready = true; S0.gen = ++gen;
      } catch (e) { S0.failed = true; warnOnce('decode', e); }
    };
    for (const k in parts) {
      const im = new Image();
      im.onload = () => { parts[k] = im; if (--left === 0) done(); };
      im.onerror = () => { S0.failed = true; warnOnce('load ' + spot + ' ' + k, 'missing'); };
      im.src = SRC(spot) + '-' + k + '.png';
    }
    return S0;
  }
  function spotOf(map) { const id = map && map.id; return id && VIEWS[id] ? VIEWS[id] : null; }

  // ---------------------------------------------------------------- the light (shared by both views)
  // a crystal's twinkle, 0..1, at time t (seconds): the phase byte's crystal flares once or twice a LOOP
  // the glow of the bark's veins and the fronds against the crystals' own; a crystal's steady glow and its flare's
  const VEINS = { court: 0.16, under: 0.05 }, GEM = 0.3, BASE = 0.05, PEAK = 2.4, SHARP = 30;
  function flare(pb, t) {
    const p = (pb - 1) / 254, k = ((p * 7.31) % 1) > 0.55 ? 2 : 1, s = Math.sin(TAU * (k * t / LOOP + p));
    return s > 0 ? Math.pow(s, SHARP) : 0;
  }
  // { day, night, haze, dark } from the frame (classic F, or the 3D view's F.env)
  function lightOf(sd, wx) {
    const day = sd == null ? 1 : clamp(+sd, 0, 1), w = wx || {};
    return { day, night: clamp((0.5 - day) / 0.45, 0, 1), haze: clamp(+w.haze || 0, 0, 1), dark: clamp(+w.dark || 0, 0, 1) };
  }
  const K = { dayM: 1, glowK: 0.45, twK: 0, fog: new Float32Array(256) };
  function frameK(L) {
    K.dayM = (0.42 + 0.9 * L.day) * (1 - L.dark * 0.45);
    K.glowK = 0.3 + 0.55 * L.night + 0.2 * clamp((0.62 - L.day) / 0.3, 0, 1);
    K.twK = twinkleOn() ? clamp((0.62 - L.day) / 0.3, 0, 1) : 0;
    const hz = L.haze * 0.7;
    for (let b = 1; b < 256; b++) { const d = (b - 1) / 254 * 4000; K.fog[b] = clamp(0.08 + 0.55 * (1 - Math.exp(-d / 1500)) + hz, 0, 0.92); }
    return K;
  }

  // ---------------------------------------------------------------- the classic view (an Engine sky hook)
  const stats = { px: 0, crystals: 0, lit: 0, draws: 0, spot: '' };
  let colI = new Int16Array(0), cKey = '', rowJ = new Int16Array(0), rKey = '';
  function drawClassic(Fr) {
    stats.px = 0; stats.crystals = 0; stats.lit = 0;
    if (!Fr || !Fr.outdoor || !on()) return;
    const spot = spotOf(Fr.map); if (!spot) return;
    const S0 = load(spot); if (!S0 || !S0.ready) return;
    const { fb, mbuf, w, h, S, horizon } = Fr;
    const yEnd = Math.min(horizon, h); if (yEnd <= 0) return;
    stats.draws++; stats.spot = spot;
    const turn = TURN[spot] || 0;
    const ck = w + ':' + Fr.dirX + ':' + Fr.dirY + ':' + Fr.planeX + ':' + Fr.planeY + ':' + turn;
    if (ck !== cKey) {
      if (colI.length !== w) colI = new Int16Array(w);
      for (let x = 0; x < w; x++) { const cx = 2 * (x + 0.5) / w - 1, az = Math.atan2(Fr.dirY + Fr.planeY * cx, Fr.dirX + Fr.planeX * cx) + turn; colI[x] = (((Math.floor((az / TAU + 0.5) * W)) % W) + W) % W; }
      cKey = ck;
    }
    const rk = horizon + ':' + h + ':' + S;
    if (rk !== rKey) {
      if (rowJ.length !== h) rowJ = new Int16Array(h);
      for (let y = 0; y < h; y++) { if (y >= horizon) { rowJ[y] = -1; continue; } const el = Math.atan((horizon - y - 0.5) / (S * FX)); rowJ[y] = H - 1 - Math.min(H - 1, Math.floor(el * ROWK)); }
      rKey = rk;
    }
    const L = lightOf(Fr.skyDay, Fr.wx), k = frameK(L), t = Fr.animT || 0;
    // the air, as js/sky.js mixes the far country into it: half the sky's own colour at the horizon, half the map's fog
    const yh = clamp(horizon, 0, h - 1) * w;
    let sr = 0, sg = 0, sb = 0;
    for (let q = 1; q <= 3; q++) { const px = fb[yh + ((w * q / 4) | 0)]; sr += px & 255; sg += (px >> 8) & 255; sb += (px >> 16) & 255; }
    const ar = sr / 6 + (Fr.fogR || 0) * 0.5, ag = sg / 6 + (Fr.fogG || 0) * 0.5, ab = sb / 6 + (Fr.fogB || 0) * 0.5;
    const C = S0.c, Gl = S0.g, dayM = k.dayM, glowK = k.glowK, twK = k.twK, fog = k.fog, VEIN = VEINS[spot] == null ? 0.16 : VEINS[spot];
    let n = 0, nc = 0, nl = 0;
    for (let y = 0; y < yEnd; y++) {
      const j = rowJ[y]; if (j < 0) continue;
      const base = j * W; let o = y * w;
      for (let x = 0; x < w; x++, o++) {
        if (mbuf[o] !== 1) continue;
        const ti = (base + colI[x]) << 2, db = C[ti + 3]; if (!db) continue;
        const pb = Gl[ti + 3], f = fog[db], gk = glowK * (1 - f * 0.6) * (pb ? GEM : VEIN);
        let r = C[ti] * dayM, g = C[ti + 1] * dayM, b = C[ti + 2] * dayM;
        r += (ar - r) * f; g += (ag - g) * f; b += (ab - b) * f;
        r += Gl[ti] * gk; g += Gl[ti + 1] * gk; b += Gl[ti + 2] * gk;
        if (pb) {
          const wv = twK > 0 ? flare(pb, t) * twK : 0, cb = (BASE + PEAK * wv) * glowK * 255 * 0.5, dim = 1 - 0.55 * (1 - wv);
          r *= dim; g *= dim; b *= dim;
          r += (0.82 + 0.18 * wv) * cb; g += (0.72 + 0.28 * wv) * cb; b += cb; nc++; if (wv > 0.3) nl++;
        }
        fb[o] = (255 << 24) | ((b > 255 ? 255 : b | 0) << 16) | ((g > 255 ? 255 : g | 0) << 8) | (r > 255 ? 255 : r | 0);
        n++;
      }
    }
    stats.px = n; stats.crystals = nc; stats.lit = nl;
  }
  try { if (typeof Engine !== 'undefined' && Engine.addSkyHook) Engine.addSkyHook((Fr) => { try { drawClassic(Fr); } catch (e) { warnOnce('classic', e); } }, 25); } catch (e) { warnOnce('hook', e); }

  // ---------------------------------------------------------------- the 3D view (js/light21.js's sky pass asks)
  // { t, k: [on, glowK, twinkle, turn], l: [dayM, fog a metre, haze, LOOP], vein } or null; t is one 3072 x 384 RGBA8 texture,
  // the colour map in its left half and the glow map in its right (js/light21.js reads it on unit 13)
  const GLS = { gl: null, tex: {}, gen: {} };
  function resetGL() { GLS.gl = null; GLS.tex = {}; GLS.gen = {}; }
  function upload(gl, spot, S0) {
    const both = new Uint8Array(W * 2 * H * 4);
    for (let y = 0; y < H; y++) { both.set(S0.c.subarray(y * W * 4, (y + 1) * W * 4), y * W * 8); both.set(S0.g.subarray(y * W * 4, (y + 1) * W * 4), y * W * 8 + W * 4); }
    const mk = (data) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W * 2, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const old = GLS.tex[spot]; if (old) { try { gl.deleteTexture(old.t); } catch (e) { /* lost */ } }
    GLS.tex[spot] = { t: mk(both) }; GLS.gen[spot] = S0.gen;
  }
  function skyGL(gl, Fr) {
    if (!gl || !Fr || !Fr.outdoor || !on()) return null;
    const spot = spotOf(Fr.map); if (!spot) return null;
    const S0 = load(spot); if (!S0 || !S0.ready) return null;
    if (GLS.gl !== gl) { GLS.gl = gl; GLS.tex = {}; GLS.gen = {}; }
    if (!GLS.tex[spot] || GLS.gen[spot] !== S0.gen) upload(gl, spot, S0);
    const env = Fr.env || Fr, L = lightOf(env.skyDay, env.wx), k = frameK(L);
    stats.draws++; stats.spot = spot; stats.px = 1;
    return { t: GLS.tex[spot].t, k: [1, k.glowK, k.twK, TURN[spot] || 0], l: [k.dayM, 1 / 1500, L.haze * 0.7, LOOP], vein: VEINS[spot] == null ? 0.16 : VEINS[spot] };
  }

  // ---------------------------------------------------------------- textures and sprites, painted in code
  const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const px32 = (r, g, b) => (255 << 24) | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255);
  // silver bark with the grain running up, and wandering lilac veins; the trunk's is paler and more veined
  function bark(seed, pale, veins) {
    const d = new Uint32Array(64 * 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      // two strands to a tile, leaning a little, each rounded (lit on its west side), with a dark groove between
      const sx = ((x + y * 0.18 + 64) % 32) / 32, round = Math.sin(sx * Math.PI), groove = sx < 0.07 || sx > 0.95 ? 1 : 0;
      const grain = Math.sin(x * 0.55 + hsh(x, 0, seed) * 2.4) * 8 + Math.sin(x * 1.9 + seed) * 3 + hsh(x, y >> 3, seed + 3) * 6 + (round - 0.6) * 34 - groove * 46 + (sx < 0.35 ? 10 : 0);
      const vx = 32 + Math.sin(y * 0.19 + seed) * 14 + Math.sin(y * 0.07 + seed * 2) * 9, vx2 = 12 + Math.sin(y * 0.23 + seed * 3) * 8;
      const vd = Math.min(Math.abs(((x - vx + 64) % 64)), Math.abs(((x - vx2 + 64) % 64)) * (veins > 1 ? 1 : 9));
      const vein = vd < 1.2 ? 1 : vd < 2.2 ? 0.45 : 0;
      const glint = hsh(x, y, seed + 11) > 0.988 ? 60 : 0;
      let r = 150 + pale + grain + glint, g = 156 + pale + grain + glint, b = 168 + pale + grain + glint * 1.15;
      if (vein) { r += (206 - r) * vein; g += (168 - g) * vein; b += (255 - b) * vein; }
      d[y * 64 + x] = px32(r, g, b);
    }
    return d;
  }
  // a seam of crystal in the bark: a small sprite, lilac points with a pale core
  function seamSprite() {
    const w = 16, h = 20, d = new Uint32Array(w * h), emit = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cx = 8 + Math.sin(y * 0.6) * 1.5, dx = Math.abs(x - cx), on1 = dx < 1.6 - Math.abs(y - 10) * 0.06;
      if (on1 || (hsh(x, y, 41) > 0.93 && dx < 4)) { const c = dx < 0.7 ? [240, 226, 255] : [186, 150, 246]; d[y * w + x] = px32(c[0], c[1], c[2]); emit[y * w + x] = 1; }
    }
    return { w, h, data: d, emit };
  }
  function paint() {
    try {
      if (typeof Engine === 'undefined' || !Engine.addTexture) return;
      if (!Engine.textures || !Engine.textures.p146_root) Engine.addTexture('p146_root', bark(5, 0, 1));
      if (!Engine.textures || !Engine.textures.p146_trunk) Engine.addTexture('p146_trunk', bark(9, 14, 2));
      if (Engine.addSprite && (!Engine.sprites || !Engine.sprites.p146_seam)) { const sp = seamSprite(); Engine.addSprite('p146_seam', { w: sp.w, h: sp.h, data: sp.data }); if (Engine.setEmissive) Engine.setEmissive('p146_seam', sp.emit); }
    } catch (e) { warnOnce('paint', e); }
  }
  try { if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', paint); } catch (e) { /* none */ }
  paint();

  // ---------------------------------------------------------------- the maps
  function rootEdge(wg) {
    if (!wg || wg.w !== 48 || wg.h !== 48) return;
    for (const [x, y] of ROOT_CELLS) wg.set(x, y, { tex: 'p146_root', p146root: 1 });
    wg.set(PATH[0], PATH[1], DOOR({ tex: 'p146_root', portal: { map: UNDER, x: UPATH[0] + 0.5, y: UPATH[1] - 1.4, dir: -Math.PI / 2 }, label: TX.toUnder }));
  }
  function buildUnder() {
    const m = new GameMap(UNDER, TX.name, UW, UH, {
      outdoor: true, floor: 't_marble', floorTextures: ['t_marble', 't_shallows', 't_water'], fogDist: 44, fogColor: [84, 72, 112], ambient: 0.22,
      music: 'grove', danger: 0, spawn: { x: UPATH[0] + 0.5, y: UPATH[1] - 1.4, dir: -Math.PI / 2 },
    });
    m.border('p146_root');
    const wall = (x, y, tex) => { if (x > 0 && x < UW - 1 && y > 0 && y < UH - 1) m.set(x, y, WALL(tex)); };
    for (let x = 0; x < UW; x++) m.set(x, 0, WALL('p146_trunk'));
    // the trunk's strands bulge onto the marble at its foot
    for (const x of [8, 9, 15, 25, 26, 31]) wall(x, 1, 'p146_trunk');
    // the two root-towers framing the band of marble, thick at the trunk and tapering south; the east one is the great root
    // that arches over (it is drawn in the sky above)
    for (let y = 1; y < UH - 1; y++) {
      const wW = y < 9 ? 6 : y < 16 ? 4 : y < 22 ? 2 : 1, wE = y < 11 ? 7 : y < 19 ? 5 : y < 25 ? 3 : 1;
      for (let x = 1; x <= wW; x++) wall(x, y, 'p146_root');
      for (let x = UW - 1 - wE; x < UW - 1; x++) wall(x, y, 'p146_root');
    }
    // small roots breaking the marble
    [[12, 2], [12, 3], [13, 3], [28, 2], [28, 3], [17, 10], [23, 14], [24, 14]].forEach(([x, y]) => wall(x, y, 'p146_root'));
    // the basin round the roots: a foot of lit water along the trunk's foot, deeper in the hollows between the strands
    for (let y = 2; y <= 6; y++) for (let x = 1; x < UW - 1; x++) if (!m.isSolidCell(x, y)) m.setFloor(x, y, y >= 5 && hsh(x, y, 3) < 0.4 ? 0 : 1);
    for (const [x, y] of [[10, 2], [11, 2], [20, 3], [21, 3], [29, 4]]) if (!m.isSolidCell(x, y)) m.setFloor(x, y, 2);
    for (const [x, y] of [[10, 22], [11, 22], [10, 23], [11, 23]]) if (!m.isSolidCell(x, y)) m.setFloor(x, y, 2);
    m.set(UPATH[0], UPATH[1], DOOR({ tex: 'p146_root', portal: { map: GROVE, x: PATH[0] + 0.5, y: PATH[1] + 1.6, dir: Math.PI / 2 }, label: TX.toCourt }));
    // what is here
    m.deco('p146_seam', 24.5, 1.45, { radius: 0.2, scale: 0.55, glow: 0.5, use: 'p146_listen', label: TX.seam });
    m.deco('basin', 10.9, 22.9, { radius: 0.55, scale: 0.85, glow: 0.5, use: 'p146_pool', label: TX.basin });
    [[14.5, 4.2], [27.4, 5.6], [33.2, 4.8]].forEach(([x, y]) => m.deco('lamp', x, y, { radius: 0.15, scale: 0.6, glow: 0, label: TX.lantern }));
    [[18.5, 8.5], [26.0, 9.5], [15.0, 15.5], [22.5, 19.5]].forEach(([x, y], i) => m.add({ kind: 'npc', id: 'hollow', name: 'A Hollow', sprite: 'hollow', x, y, solid: true, radius: 0.3, loop: true, lines: LOOPS[i % LOOPS.length] }));
    for (const [x, y] of [[20.5, 25.5], [9.0, 12.0], [30.5, 22.5]]) m.deco('willow', x, y, { scale: 1.5, radius: 0.4, label: 'A silver weeping willow. The fronds reach the water, and the water lights where they touch.' });
    return m;
  }

  // ---------------------------------------------------------------- the 3D view: the near bark rises
  // Faces from the wall's top (1) up to the bark's own height on every face of a trunk or root cell that looks onto open
  // marble, into the map's merged mesh, built as js/p12conseq.js built its column (plain wall cells, so the map keeps its
  // flat renderer). The trunk climbs into the painted trunk above it; the root-towers stand taller at the trunk and lower
  // toward the path. The classic view draws them as the walls they are.
  const TALL = { p146_trunk: 9 };
  function tallOf(m, x, y, tex) {
    if (tex === 'p146_trunk') return TALL.p146_trunk;
    if (m.id === GROVE) return 2.6;
    return 2.2;
  }
  function barkMesh(m, h) {
    if (!m || !h || !h.B || !on() || (m.id !== UNDER && m.id !== GROVE)) return 0;
    const B = h.B, mat = h.MAT.wall;
    const open = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !m.isSolidCell(x, y);
    let tris = 0;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const c = m.get(x, y); if (!c || c.door || (c.tex !== 'p146_trunk' && c.tex !== 'p146_root')) continue;
      if (m.id === GROVE && !c.p146root) continue;
      const z0 = 1, z1 = tallOf(m, x, y, c.tex), L = h.tex(c.tex);
      const FACES = [];
      if (open(x + 1, y)) FACES.push([x + 1, y, x + 1, y + 1, 0, 1, 1, 0, 1]);
      if (open(x - 1, y)) FACES.push([x, y, x, y + 1, 1, 0, -1, 0, 1]);
      if (open(x, y + 1)) FACES.push([x, y + 1, x + 1, y + 1, 1, 0, 0, 1, 0.8]);
      if (open(x, y - 1)) FACES.push([x, y, x + 1, y, 0, 1, 0, -1, 0.8]);
      for (const [xa, ya, xb, yb, ua, ub, nx, ny, side] of FACES) {
        const a0 = B.vert(xa, ya, z0, ua, z1 - z0, L, -1, mat, side, nx, ny, 0), b0 = B.vert(xb, yb, z0, ub, z1 - z0, L, -1, mat, side, nx, ny, 0);
        const b1 = B.vert(xb, yb, z1, ub, 0, L, -1, mat, side, nx, ny, 0), a1 = B.vert(xa, ya, z1, ua, 0, L, -1, mat, side, nx, ny, 0);
        B.quad(a0, b0, b1, a1); tris += 2;
      }
    }
    return tris;
  }
  try { if (typeof R3D !== 'undefined' && typeof R3D.extendMesh === 'function') R3D.extendMesh(barkMesh); } catch (e) { warnOnce('mesh', e); }

  // ---------------------------------------------------------------- the things you use
  function say(t, cls, ttl) { try { if (typeof msg === 'function') msg(t, cls || '', ttl || 5200); } catch (e) { /* cosmetic */ } }
  function listen() {
    if (!hasG()) return;
    if (Number(F().p146_listen) === 1) { say(TX.again, 'voice'); return; }
    const end = () => { F().p146_listen = 1; try { journal('side', TX.jListen); } catch (e) { warnOnce('journal', e); } };
    if (typeof showEvent !== 'function') { end(); say(TX.again, 'voice'); return; }
    try { if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx.song) Audio_.sfx.song(741, 1.2); } catch (e) { /* silent */ }
    showEvent(TX.listenTitle, TX.listen, [{ t: TX.listenOn, f: () => { showEvent(TX.listenTitle, TX.listen2, [{ t: TX.leave, f: end }]); } }, { t: TX.leave, f: end }]);
  }
  // the pool: a stranger's memory in the water, at random (js/memories146.js, Phase 146e); without it, the one line
  function pool() {
    if (!hasG()) return;
    if (typeof MEMORIES146 !== 'undefined' && MEMORIES146.look && MEMORIES146.look()) return;
    if (Number(F().p146_pool) >= 1) { say(TX.poolAgain); return; }
    F().p146_pool = 1; say(TX.pool, '', 7000);
  }
  function sanitize() {
    if (!hasG()) return;
    { const v = Number(F().p146_listen); F().p146_listen = v === 1 ? 1 : 0; }
    { const v = Number(F().p146_pool); F().p146_pool = Number.isInteger(v) && v >= 0 && v <= 999 ? v : 0; }   // the looks, counted (js/memories146.js)
  }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        // the foot is built with Math.random held to a seed of its own and then given back, so nothing built after it
        // draws a different number than it did before this phase (crow stands, scenery, seeded traces)
        const rn = Math.random; let sd = 146;
        try { if (maps) { rootEdge(maps[GROVE]); Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; if (!maps[UNDER]) maps[UNDER] = buildUnder(); } } catch (e) { warnOnce('build', e); } finally { Math.random = rn; }
        return maps;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) {
        try {
          if (e && e.use === 'p146_listen') { listen(); return; }
          if (e && e.use === 'p146_pool') { pool(); return; }
        } catch (err) { warnOnce('use', err); }
        return _u.apply(this, arguments);
      };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { sanitize(); const s = spotOf(G.maps && G.maps[G.mapId]); if (s) load(s); } catch (e) { warnOnce('load', e); } return r; };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  // the Court's spot is wanted the moment the Grove is near; fetch both early (each is about a quarter of a megabyte)
  try { if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { try { load('court'); load('under'); } catch (e) { /* later */ } }); } catch (e) { /* none */ }

  // ---------------------------------------------------------------- the score
  // The owner, 7 Dec 2026: "this area needs its own score as well as a separate score for when the player is under the
  // spire". The Grove's maps keep music 'grove' (the ambience and the scene's drone follow it); the cue they ask for
  // is turned here into 'canopy' (music/canopy.mp3) on the Court and the streets round it, and 'undercanopy'
  // (music/undercanopy.mp3) at the trunk's foot. Both are rendered by tools/music/render_cues146.py from
  // tools/music/pieces/canopy.py and undercanopy.py. In the Extended score the Grove's own piece still takes its turns
  // with the cue (js/score.js CUES_FOR). A cloistered request (the Cloister, at half volume) is left alone.
  const CUE = { whispergrove: 'canopy', p31_bellyard: 'canopy', p61_yard: 'canopy', p146_walks: 'canopy', p146_willows: 'canopy', p146_under: 'undercanopy' };
  function cueFor(id, mapId) { return id === 'grove' && mapId && CUE[mapId] ? CUE[mapId] : id; }
  function wireScore() {
    if (typeof Audio_ === 'undefined' || !Audio_.music || Audio_.music._c146) return;
    const M = Audio_.music, _r = M.request;
    M.request = function (id, vol, rate) {
      try { if (on() && hasG() && G.map && (rate == null || rate === 1)) id = cueFor(id, G.mapId); } catch (e) { warnOnce('cue', e); }
      stats.cue = id;
      return _r.call(this, id, vol, rate);
    };
    M._c146 = true;
  }
  try { wireScore(); } catch (e) { warnOnce('score', e); }

  // ---------------------------------------------------------------- the Options row: "Canopy crystals twinkle", Off / On
  const ROWID = 'gfx-canopy146';
  function syncRow() {
    if (typeof document === 'undefined') return;
    const b = document.getElementById(ROWID); if (!b) return;
    const v = twinkleOn(); b.textContent = v ? 'On' : 'Off'; b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.classList.toggle('sel', v);
  }
  function setTwinkle(v) {
    GFX[TWINKLE] = !!v;
    if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current();
    if (GFX.changed) GFX.changed();
    syncRow();
  }
  function wireRow() {
    if (typeof renderAccessibilityMenu !== 'function' || typeof document === 'undefined') return;
    const _acc = renderAccessibilityMenu;
    renderAccessibilityMenu = function () {
      const r = _acc.apply(this, arguments);
      try {
        const grid = document.querySelector('#modal-panel .ctl-grid');
        if (grid && !document.getElementById(ROWID)) {
          const T = (s) => (typeof t === 'function' ? t(s) : s);
          const lab = document.createElement('span'); lab.className = 'gfx-label'; lab.appendChild(document.createTextNode(T(TX.row) + ' '));
          const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = T(TX.rowHint); lab.appendChild(sm);
          const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = ROWID; b.type = 'button'; b.setAttribute('aria-label', T(TX.row));
          b.onclick = () => setTwinkle(!twinkleOn());
          const after = document.getElementById('gfx-deepsky113');
          if (after && after.parentNode === grid) { after.insertAdjacentElement('afterend', b); after.insertAdjacentElement('afterend', lab); }
          else { grid.appendChild(lab); grid.appendChild(b); }
          syncRow();
        }
      } catch (e) { warnOnce('row', e); }
      return r;
    };
  }
  try { wireRow(); } catch (e) { warnOnce('wireRow', e); }
  try { if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { try { syncRow(); } catch (e) { /* menu closed */ } }); } catch (e) { warnOnce('onChange', e); }

  return {
    TX, TEXTS, LOOPS, GROVE, UNDER, VIEWS, TURN, W, H, LOOP, FLAG, TWINKLE, ROOT_CELLS, PATH, UPATH, SHELF,
    on, twinkleOn, setTwinkle, load, skies: () => SKIES, spotOf, flare, lightOf, frameK, skyGL, resetGL, drawClassic, stats,
    CUE, cueFor, buildUnder, rootEdge, barkMesh, tallOf, listen, pool, sanitize,
  };
})();
if (typeof window !== 'undefined') window.CANOPY146 = CANOPY146;
