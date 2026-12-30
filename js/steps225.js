// ============================================================
//  steps225 — Phase 225: everyone who walks is heard, by the ground they walk on and by what they are made of.
//
//  The owner, 25 Dec 2026 (17:52): "npcs should all make noise while they walk on different surfaces just like the character as
//  well as based off of the material they consist of it should sound heavier. like those giant golems they should have a loud footstep".
//
//  Until now one pair of feet was heard: the traveller's (js/game.js), or on a co-op guest's page its own (js/sync19.js). Theirs are
//  not touched here. Everyone else steps through this file:
//    WHO     kindOf(e): a body kind for every foe and every person (KINDS below): how heavy, how loud, how far it is heard, and its
//            layers. null for whatever makes no footstep, by the books or the game's own words (NONE below, each with its line).
//    WHERE   groundAt(map, x, y): the ground they are truly on: stone, wood, grass, earth, gravel, snow, mud, water, metal, glass, felt.
//    WHEN    a foot is heard as it lands in the picture: by the figure's own stride (js/moves203.js and its children: e._m.ph, the walk
//            of js/walk206.js, whose heel is down by the frame at three eighths of the cycle), by a painted person's (e._pfd), or by the
//            old walk frames (e._phase). Someone behind you is not drawn, so theirs is told by the ground they cover. Never a timer:
//            whoever stands is silent.
//    WHAT    bake(kind, ground, n): one short sound, mixed once from the recordings already in the game (CC0, js/sound207-clips.js: the
//            traveller's own step on that ground, retuned and filtered, and a struck plate for armour) and low layers made here, then
//            kept. So a step costs one buffer, one gain, one filter and one panner however many layers it has.
//    HOW     place(): js/spatial-audio.js's own mix (left and right, distance, walls), and duller behind you. The nearest and heaviest
//            come first; at most B.voices sound at once, and a crowd thins to a murmur.
//  It is presentation only: it draws nothing from Math.random (its own streams are seeded by what is baked), changes no noise, no foe's
//  hearing, no save, and writes nothing on anybody. In co-op each page plays the steps of whom it sees, from its own ears.
//  For those who cannot hear: js/ripples.js asks silent(e), so a ring is drawn only for feet that are heard; the heavy ones ring from as
//  far as they are heard; a caption is written only for heavy feet, or a foe's close behind you, one in B.capGap seconds.
//  Every number here is [PROPOSED].
//
//  STEPS225.kindOf(e) · silent(e) · groundAt(map, x, y) · groundOf(texture, outdoor) · bake(kind, ground, n) · place(L, at, walls) · choose(hits, live)
//  · tick() · stats() · onStep(fn) · KINDS · GROUND · NONE · B · TX · clear()
// ============================================================
'use strict';

const STEPS225 = (() => {
  const RATE = 24000, TAU = 2 * Math.PI, ms = typeof performance !== 'undefined' ? performance.now.bind(performance) : Date.now;
  const B = {
    voices: 8, folk: 5,             // steps sounding at once, and how many of those may be people about their business
    perSec: 14, folkSec: 8,         // and how many may start in a second
    crowd: 4,                       // more folk than this stepping in a second and each is quieter (their sum stays about level)
    floor: 0.03,                    // quieter than this share of a townsman at your side is not worth a voice
    pair: 0.575,                    // cells to a foot: half of the figures' stride (1.15 cells a cycle)
    frame: Math.PI / 4.2, four: Math.PI / 2 / 5.2, coop: 0.42,   // ... of the old walk frames (js/anim.js), of those on four legs, and of the partner's figure (js/partner19.js)
    land: 0.375,                    // where in a figure's cycle its foot is down (js/walk206.js: the heel strikes at 0.333)
    talk: 0.5,                      // while you are spoken to
    capGap: 6, capSame: 14, capNear: 5, shake: 12,
  };
  const TX = {
    behind: '[Footsteps behind you]', heavyBehind: '[Heavy footsteps behind you]', heavyLeft: '[Heavy footsteps, to the left]',
    heavyRight: '[Heavy footsteps, to the right]', heavyAhead: '[Heavy footsteps ahead]',
  };

  // ---------------------------------------------------------------- the body kinds
  // w: weight, 0 to 10 (6 and over is heavy). db: how loud, against the traveller's own step on stone. far: cells at which it dies away.
  // rate: the pitch and length of the footfall. lp: the sole (Hz: soft leather and bare feet are dull). roll: heel, then toe (s).
  // The rest are layers, as shares of the footfall: low [Hz, share, s] a thump under it; plate, clang struck metal, light and deep;
  // swish cloth; drag a foot or a hem along the ground; grind stone on stone or an old joint; claw, hoof; wet; glass; hiss steam; chain.
  const KINDS = {
    child: { w: 0.5, db: -9, far: 8, rate: 1.34, lp: 5200 },
    soft: { w: 1, db: -7.5, far: 9, rate: 1.12, lp: 2600 },
    folk: { w: 2, db: -5, far: 11, rate: 1, lp: 7000 },
    robe: { w: 2, db: -6, far: 10, rate: 0.98, lp: 3800, swish: 0.55 },
    hollow: { w: 2, db: -8, far: 9, rate: 0.92, lp: 1900, drag: 0.5 },
    drowned: { w: 2.5, db: -4, far: 12, rate: 0.9, lp: 2200, drag: 0.35, wet: 0.7 },
    boots: { w: 3, db: -3, far: 13, rate: 0.9, lp: 9000, roll: 0.05, low: [120, 0.35, 0.045] },
    glass: { w: 3, db: -3.5, far: 12, rate: 0.92, lp: 8000, roll: 0.05, low: [118, 0.3, 0.045], glass: 0.12 },
    lead: { w: 4, db: -1.5, far: 14, rate: 0.8, lp: 4200, roll: 0.07, low: [98, 0.7, 0.06], swish: 0.35 },
    loaded: { w: 4, db: -1, far: 14, rate: 0.82, lp: 6500, roll: 0.06, low: [100, 0.7, 0.06], plate: 0.12 },
    plate: { w: 5, db: 1.5, far: 16, rate: 0.76, lp: 7000, roll: 0.07, low: [92, 0.9, 0.07], plate: 0.42 },
    marble: { w: 8, db: 8, far: 22, rate: 0.5, lp: 2600, low: [74, 2.2, 0.11], grind: 0.9, shake: 0.09 },
    golem: { w: 9, db: 11.5, far: 32, rate: 0.46, lp: 2400, roll: 0.11, low: [58, 3.0, 0.17], clang: 0.75, hiss: 0.28, shake: 0.17 },
    aegis: { w: 10, db: 12.5, far: 32, rate: 0.4, lp: 2100, roll: 0.13, low: [46, 3.4, 0.2], clang: 0.8, grind: 0.3, shake: 0.2 },
    // beasts, and what is no beast
    pads: { w: 1.5, db: -8, far: 11, rate: 1.1, lp: 1500, claw: 0.12, legs: 4 },
    hoof: { w: 2.5, db: -7, far: 11, rate: 1.25, lp: 3200, hoof: 0.9, legs: 4 },
    twig: { w: 0.4, db: -11, far: 7, rate: 1.5, lp: 4200, claw: 0.7, legs: 4 },
    claws: { w: 0.8, db: -9, far: 9, rate: 1.4, lp: 3400, claw: 1.1, legs: 4 },
    shell: { w: 1.5, db: -8, far: 9, rate: 1.05, lp: 2600, claw: 0.8, drag: 0.6, legs: 4 },
    bigshell: { w: 6, db: 4, far: 18, rate: 0.62, lp: 2600, low: [84, 1.3, 0.09], claw: 0.8, drag: 0.5, legs: 4 },
    brood: { w: 5.5, db: 1, far: 16, rate: 0.72, lp: 2800, low: [92, 0.9, 0.07], claw: 1.2, legs: 4 },
    weaver: { w: 5, db: 0, far: 16, rate: 0.72, lp: 2600, low: [96, 0.7, 0.07], claw: 1, drag: 0.4 },
    wallow: { w: 5, db: -1, far: 14, rate: 0.66, lp: 1300, low: [90, 1.1, 0.09], wet: 0.8, drag: 0.4, legs: 4 },
    fleece: { w: 5, db: 0, far: 15, rate: 0.7, lp: 1200, low: [88, 1.3, 0.09], swish: 0.7 },
    greatfleece: { w: 8.5, db: 9, far: 26, rate: 0.5, lp: 1100, low: [64, 2.8, 0.15], swish: 0.8, shake: 0.12 },
    shroud: { w: 5.5, db: 1, far: 17, rate: 0.7, lp: 1700, low: [82, 1.1, 0.09], swish: 0.9, drag: 0.6 },
    haul: { w: 7, db: 6, far: 20, rate: 0.6, lp: 2400, roll: 0.12, low: [76, 1.7, 0.11], chain: 0.9 },
  };
  for (const k in KINDS) KINDS[k].name = k;

  // Who makes no footstep, and by what word.
  const NONE = {
    tongueless: 'He makes no sound at all when he runs. (js/data.js)',
    deacon: 'He carries a bell with no clapper. When he lifts it, nothing rings, and nothing near him can. (js/data.js); the Quiet Faith make no sound (js/quiet224.js)',
    quiet: 'A hole in the world. (js/data.js); it hangs off the ground (js/anim.js)',
    hushmoth: 'moths; they eat the light first and then the sound (js/data.js)',
    mites: 'They strip a room of sound. (js/data.js); a swarm in the air (js/anim.js)',
    dirge: 'it floats (yOff, js/data.js); "it has no feet. It drifts" (the lore brief, 16)',
    // Book One, l.2103: "It was made of the air." l.2105: "She could see the iron-oaks through it." l.6012: "its appetite had one shape: a
    // voice, taken whole, and the sounds around that voice, taken with it." It comes on singing (l.6066), and no line in the book gives
    // it a footfall, Tobin's or its own.
    wearer: 'It was made of the air. (Book One, l.2103)',
    p96c_remnant: 'A shadow with nothing to cast it. (js/cliffs96.js)',
    horn: 'it stands on its tripod and never walks (speed 0, js/data.js)',
    p114e_midges: 'midges',
  };
  // The foes, and those whose painting says outright what they are.
  const SPRITES = {
    hound: 'pads', p92_bleachhound: 'pads', legionnaire: 'plate', p100_stray: 'plate', golem: 'golem', aegis: 'aegis', warden: 'marble',
    proctor: 'folk',                                               // oilcloth and a quiet trade
    marine: 'boots', outrider: 'boots', captain: 'boots', bosun: 'loaded', pressman: 'loaded', hushwarden: 'loaded', slagghast: 'loaded',   // a hand-press on his back; an iron bell on a staff
    weaverling: 'claws', briarsprite: 'claws', broodmother: 'brood', weaver: 'weaver', requiem: 'shroud', drowned: 'drowned', ln17_hollow: 'hollow',
    miredrone: 'wallow', fretcrawler: 'shell', p85_flintback: 'bigshell', p22_woolwight: 'fleece', p22_lambkin: 'twig', p22_oldfleece: 'greatfleece',
    p92_lamplighter: 'robe', p95_sant: 'robe', p95_flambeau: 'robe', flambeau: 'robe', p94_nineteen: 'haul',
    kaelen: 'glass', lyra: 'soft', nell: 'soft', halder: 'hollow', cat: 'cat', pim: 'child', wren: 'child', p22_kit: 'child', p96c_treble: 'child',
  };
  KINDS.cat = { name: 'cat', w: 0.3, db: -20, far: 4, rate: 1.3, lp: 900, legs: 4 };
  // Things that walk and are kept among the scenery.
  const DECO = { p22_ewe: 'hoof', p22_tup: 'hoof', hollow: 'hollow', p95_party: 'robe', p95_party_b: 'robe' };
  // The rest of the people, by their painting's name; the first that fits. Whoever fits none is an ordinary townsman or townswoman.
  const PEOPLE = [
    [/kid|child|orph/, 'child'],
    [/hollow|_wg_/, 'hollow'],                                     // Whisper-Grove's people walk their loops still
    // "in long coats with lead plates sewn into them that made them walk like people wading" (Book Three, Part One Ch1-4, l.783)
    [/^p1(00|48|14|51|47)_/, 'lead'],
    [/^p(92|149)_/, 'soft'],                                       // the Tiers go in rope soles (js/heights92.js)
    [/vosk|herald|mourner|sable|sexton|cleric|coriel|perpetua|cantor|hesper|veiled|clerk|scribe/, 'robe'],
    [/_old|seated|tace|widow|bardo/, 'soft'],
    [/vane|mags|tobiah|quist|rooke|carter|jerkin|cutter|rafter|dock|keeper|captain|boat|net\d|stripe|hand$|quain|dunmore|teague|scav|tallyman|drover|sheep|gideon|absalom|reyes|harrow/, 'boots'],
  ];
  const kindBy = new Map();
  function kindOfSprite(s) {
    s = String(s || ''); let k = kindBy.get(s); if (k !== undefined) return k;
    k = Object.prototype.hasOwnProperty.call(NONE, s) ? null : SPRITES[s] || null;
    if (!k && !NONE[s]) { const r = PEOPLE.find((q) => q[0].test(s)); k = r ? r[1] : 'folk'; }
    k = k ? KINDS[k] : null; kindBy.set(s, k); return k;
  }
  function kindOf(e) {
    if (!e) return null;
    if (e.p19fig) return KINDS.boots;                              // the co-op partner: a traveller like you
    const d = e.def;
    if (d && (d.faith || d.quiet || d.hushkin || (d.yOff || 0) < 0)) return null;   // the Quiet Faith, the Hush, and whatever hangs in the air
    if (e.kind === 'enemy') return kindOfSprite((d && d.sprite) || e.sprite);
    if (e.kind === 'npc') return e.lawGuard ? KINDS.boots : kindOfSprite(e.sprite);
    if (e.kind === 'deco') { const k = DECO[e.sprite]; return k ? KINDS[k] : null; }
    return null;
  }
  const silent = (e) => !kindOf(e);

  // ---------------------------------------------------------------- the ground
  // take: whose recording it is walked on with; rate, lp: how it is changed; db: how much louder or softer than stone; hard: how much of a
  // claw, a hoof or a clang the ground gives back; low: how much of the thump; crisp: grains that break underfoot [share, Hz]; ring: a tone [Hz, share, s]
  const GROUND = {
    stone: { take: 'stone', db: 0, hard: 1, low: 1 },
    wood: { take: 'wood', db: 1.5, hard: 0.8, low: 1.35 },
    grass: { take: 'grass', db: -4, hard: 0.12, low: 0.8 },
    earth: { take: 'grass', rate: 0.8, lp: 2400, db: -3, hard: 0.3, low: 1 },
    gravel: { take: 'stone', rate: 0.95, db: 0.5, hard: 0.6, low: 0.8, crisp: [0.9, 2600] },
    snow: { take: 'grass', rate: 0.85, lp: 3000, db: -3.5, hard: 0.05, low: 0.6, crisp: [0.8, 1800] },
    mud: { take: 'grass', rate: 0.7, lp: 1300, db: -2, hard: 0, low: 0.8, wet: 0.7 },
    water: { take: 'water', db: 0, hard: 0.15, low: 0.7 },
    metal: { take: 'stone', rate: 1.05, db: 1.5, hard: 1, low: 1.1, ring: [430, 0.3, 0.09] },
    glass: { take: 'stone', rate: 1.2, db: 0, hard: 1, low: 0.9, ring: [2350, 0.12, 0.07] },
    felt: { take: 'grass', rate: 0.75, lp: 900, db: -9, hard: 0.05, low: 0.7 },
  };
  // By the floor's own name; the first that fits. (Obsidian under Null-Watch's lead and setts is worn stone to a boot; bare, it is glass.)
  const FLOORS = [
    [/water|shallows|_river$/, 'water'], [/felt/, 'felt'], [/snow|rime/, 'snow'],
    [/mist$|_void$|_not$|cloud$|dark$|drop$|_fall$/, 'none'],             // no ground at all
    [/^p17p_leaves/, 'none'],                                      // "the leaves do not rustle": the wood inside the river gate, where the traveller makes no step either (js/prologue17.js)
    [/plate$|link$|pin$|chainwalk|_lead$|brass|_cope$|_ring\d$/, 'metal'],
    [/wood|_riser$|plank|board|deck|dock|sleepers|p50_reach|schoolfloor/, 'wood'],
    [/gravel|ballast|salt$|chalk|rubble|_rock|rockrut|_slope$/, 'gravel'],
    [/grass|moss|hedge|turf|meadow|litter|_ram/, 'grass'],
    [/track|_earth$|_road$|rut|char$|p96c_path/, 'earth'],
    [/glassrock|_glass$|sfloor$|blackstone|sqfloor/, 'glass'],
    [/stone|flag|cobble|marble|crag|roof|white|shadow|street|step|paving|ledge|sett|walk$|yard$|tile$|floor$|mole|stlo|sthi|altar|bleach|depth|catacomb|mausoleum|brick/, 'stone'],
  ];
  const floorBy = new Map();
  function groundOf(tex) {
    tex = String(tex || ''); let g = floorBy.get(tex); if (g !== undefined) return g;
    const r = FLOORS.find((q) => q[0].test(tex)); g = r ? r[1] : null; floorBy.set(tex, g); return g;
  }
  // the sky's part: snow that lies, and grass gone to mud in the rain (js/air11.js prints feet in the same mud)
  let skyAt = -1e9, skyMap = null, snowy = false, wet = false;
  function sky(map) {
    const t = typeof G !== 'undefined' ? G.time || 0 : 0; if (skyMap === map && t >= skyAt && t - skyAt < 4) return; skyMap = map; skyAt = t; snowy = wet = false;
    try { const s = typeof Weather !== 'undefined' && Weather.state; wet = s === 'rain' || s === 'storm'; } catch (e) { /* dry */ }
    try { if (typeof WEATHER183 !== 'undefined' && WEATHER183.fx()) snowy = (WEATHER183.here().lying || 0) > 0.45; } catch (e) { /* none lies */ }
  }
  function groundAt(map, x, y) {
    if (!map) return 'stone';
    const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= map.w || iy >= map.h) return 'stone';
    const i = map.floorCells ? map.floorCells[iy * map.w + ix] : 0, tex = (map.floorTextures && map.floorTextures[i]) || map.floor || '', g = groundOf(tex) || 'stone';
    if (!map.outdoor || !/^(grass|earth|stone|gravel)$/.test(g)) return g;
    sky(map); return snowy ? 'snow' : wet && g !== 'stone' && g !== 'gravel' ? 'mud' : g;
  }

  // ---------------------------------------------------------------- the takes, from the recordings in the game
  const CL = typeof SOUND207_CLIPS !== 'undefined' ? SOUND207_CLIPS : {};
  const LISTS = { stone: (CL.step || {}).stone, grass: (CL.step || {}).grass, wood: (CL.step || {}).wood, water: (CL.step || {}).water, metal: ((CL.hit || {}).blunt_metal || []).slice(0, 5) };
  const takes = { stone: [], grass: [], wood: [], water: [], metal: [] };
  const S = { steps: 0, played: 0, thinned: 0, far: 0, hushed: 0, baked: 0, decoded: 0, failed: 0, captions: 0, rings: 0, ms: 0, worst: 0, ticks: 0, last: null };
  let loading = false, tryAt = -1e9;
  async function load() {                                           // at 24 kHz, as js/foley209.js: half the memory, and little is lost
    const now = Date.now(); if (loading || now - tryAt < 15000) return; loading = true; tryAt = now;
    let dec = null; try { dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, RATE); } catch (e) { dec = null; }
    let bad = 0;
    for (const g in LISTS) for (let i = 0; i < (LISTS[g] || []).length; i++) {
      if (takes[g][i]) continue;
      try {
        const r = await fetch(LISTS[g][i]); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer(), ctx = dec || Audio_.ctx;
        const b = await new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); });
        give(g, i, b.getChannelData(0), b.sampleRate); S.decoded++;
      } catch (e) { bad++; S.failed++; }
    }
    bufs.clear(); track = new WeakMap(); loading = bad > 0 ? false : true;                 // (a take that failed is asked for again; until then a made one stands in)
    if (bad) tryAt = Date.now();
  }
  function give(g, i, data, rate) {                                 // one take, from its first sound, at our rate, its loudest tenth of a second at 1
    let a = 0; while (a < data.length && Math.abs(data[a]) < 0.004) a++;
    takes[g][i] = level(resample(data.subarray(a), rate / RATE), 1);
  }

  // ---------------------------------------------------------------- the mixing (plain numbers: the tests run it without a browser)
  const seeded = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = (h >>> 0) || 1; return () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; };
  function resample(x, r) { const n = Math.max(1, Math.floor((x.length - 1) / r)), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, k = p | 0, f = p - k; o[i] = x[k] * (1 - f) + (x[k + 1] || 0) * f; } return o; }
  function lowpass(x, hz) { if (!(hz < RATE * 0.45)) return x; const a = 1 - Math.exp(-TAU * hz / RATE); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { p += a * (x[i] - p); q += a * (p - q); x[i] = q; } return x; }
  function highpass(x, hz) { const a = 1 - Math.exp(-TAU * hz / RATE); let p = 0; for (let i = 0; i < x.length; i++) { p += a * (x[i] - p); x[i] -= p; } return x; }
  const WIN = Math.round(RATE * 0.1);
  function loudest(x) { let s = 0, best = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; if (i >= WIN) s -= x[i - WIN] * x[i - WIN]; if (s > best) best = s; } return Math.sqrt(best / WIN); }
  function level(x, to) { const l = loudest(x); if (l > 0) { const k = to / l; for (let i = 0; i < x.length; i++) x[i] *= k; } return x; }
  function add(out, x, k, at) { const o = Math.round((at || 0) * RATE), n = Math.min(x.length, out.length - o); for (let i = 0; i < n; i++) out[o + i] += x[i] * k; }
  // noise with a rise and a fall
  function hush(rnd, rise, fall, lo, hi) { const n = Math.round((rise + fall * 5) * RATE), x = new Float32Array(n), k = Math.exp(-1 / (fall * RATE)); let e = 1; for (let i = 0; i < n; i++) { const t = i / RATE; x[i] = (rnd() * 2 - 1) * e * Math.min(1, t / rise); if (t >= rise) e *= k; } return level(highpass(lowpass(x, hi), lo), 1); }
  // (a tone is turned round by multiplying and dies by multiplying: no sine and no power for each of twenty thousand samples)
  function tones(list, dur) {
    const x = new Float32Array(Math.round(dur * 5 * RATE));
    for (const [hz, a, d] of list) { const c = Math.cos(TAU * hz / RATE), s = Math.sin(TAU * hz / RATE), k = Math.exp(-1 / (d * RATE)), n = Math.min(x.length, Math.round(d * 6 * RATE)); let u = a, v = 0; for (let i = 0; i < n; i++) { x[i] += v * Math.min(1, i / 24); const w = (u * c - v * s) * k; v = (u * s + v * c) * k; u = w; } }
    return level(x, 1);
  }
  // the thump: a note that sinks as it dies, with its octave and twelfth over it (a phone's speaker plays nothing under a hundred or so)
  function thump(hz, dec) {
    const x = new Float32Array(Math.round(dec * 5 * RATE)), k = Math.exp(-1 / (dec * RATE)), q = Math.exp(-1 / (0.03 * RATE)); let ph = 0, e = 1, g = 1;
    for (let i = 0; i < x.length; i++) { ph += TAU * hz * (0.7 + 0.5 * g) / RATE; const s = Math.sin(ph), c = Math.cos(ph); x[i] = (0.7 * s + 1.5 * s * c + 0.45 * s * (3 - 4 * s * s)) * e * Math.min(1, i / 72); e *= k; g *= q; }
    return level(x, 1);
  }
  function ticks(rnd, n, gap, hz) { const x = new Float32Array(Math.round((n * gap + 0.04) * RATE)); for (let k = 0; k < n; k++) { const at = Math.round((k * gap + rnd() * gap * 0.4) * RATE), a = 0.6 + rnd() * 0.4, f = hz * (0.85 + rnd() * 0.3); for (let i = 0; i < RATE * 0.012; i++) x[at + i] += a * Math.sin(TAU * f * i / RATE) * Math.exp(-i / (RATE * 0.0022)) + a * 0.5 * (rnd() * 2 - 1) * Math.exp(-i / (RATE * 0.0012)); } return level(x, 1); }
  function grains(rnd, dur, hz) { const x = new Float32Array(Math.round((dur + 0.03) * RATE)); for (let k = 0; k < 26; k++) { const at = Math.round(Math.pow(rnd(), 1.4) * dur * RATE), a = 0.3 + rnd() * 0.7; for (let i = 0; i < RATE * 0.006; i++) x[at + i] += a * (rnd() * 2 - 1) * Math.exp(-i / (RATE * 0.0016)); } return level(highpass(lowpass(x, hz * 1.8), hz * 0.4), 1); }
  // stone on stone, or an old joint: noise that catches and lets go
  function grind(rnd, dur, hz) { const n = Math.round(dur * RATE), x = new Float32Array(n); let g = 0, w = 0; for (let i = 0; i < n; i++) { if (--w <= 0) { w = Math.round(RATE * (0.004 + rnd() * 0.012)); g = 0.25 + rnd() * 0.75; } x[i] = (rnd() * 2 - 1) * g * Math.sin(Math.PI * i / n); } return level(highpass(lowpass(x, hz), hz * 0.25), 1); }
  // a footfall when no recording is to hand yet: near to js/audio.js's own
  function made(rnd, take) { const q = { stone: [0.02, 500, 2600], grass: [0.03, 900, 5000], wood: [0.018, 120, 700], water: [0.05, 400, 2600] }[take] || [0.02, 500, 2600]; return hush(rnd, 0.002, q[0], q[1], q[2]); }

  const VARY = 4;
  const REF = 0.0125;                                               // the traveller's own step on stone, its loudest tenth of a second, before the game's master
  const db = (v) => Math.pow(10, v / 20);
  function bake(kind, ground, n) {
    const K = typeof kind === 'string' ? KINDS[kind] : kind, F = GROUND[ground] || GROUND.stone; n = (n | 0) % VARY;
    const rnd = seeded(K.name + '|' + ground + '|' + n), pick = (g) => { const l = takes[g].filter(Boolean); return l.length ? l[(n + (rnd() * l.length | 0)) % l.length] : null; };
    const wob = 0.96 + 0.08 * n / (VARY - 1), out = new Float32Array(Math.round(RATE * (K.w >= 8 ? 1.15 : K.w >= 4 ? 0.75 : 0.5)));
    // the footfall: the traveller's own on this ground, slower and deeper the heavier the foot (one pole of the sole, one of the ground)
    const foot = (g, r, lp) => { const t = pick(g); const x = resample(t || made(rnd, g), r); lowpass(x, lp); return level(x, 1); };
    const lp = Math.min(K.lp, F.lp || 1e9), base = foot(F.take, K.rate * (F.rate || 1) * wob, lp);
    add(out, base, 1); if (K.roll) add(out, resample(base, 1.12), 0.5, K.roll * (0.9 + 0.2 * rnd()));
    const hard = F.hard;
    if (F.crisp) add(out, grains(rnd, 0.09 + 0.02 * K.w, F.crisp[1] * Math.pow(K.rate, 0.5)), F.crisp[0], 0.004);
    if (F.ring) add(out, tones([[F.ring[0] * Math.pow(K.rate, 0.7) * wob, 1, F.ring[2]], [F.ring[0] * 2.63 * Math.pow(K.rate, 0.7), 0.4, F.ring[2] * 0.6]], F.ring[2]), F.ring[1] * (0.6 + K.w * 0.08));
    const damp = (K.wet || 0) + (F.wet || 0); if (damp && ground !== 'water') add(out, foot('water', 0.85 * K.rate + 0.1, 3200), Math.min(0.9, damp), 0.02);
    if (K.low) add(out, thump(K.low[0] * wob, K.low[2]), K.low[1] * F.low);
    if (K.plate) { const m = pick('metal'); add(out, level(m ? highpass(resample(m, 1.25 * wob), 1500) : tones([[2100, 1, 0.03], [3170, 0.7, 0.02]], 0.03), 1), K.plate * (0.7 + 0.3 * hard), 0.035 + rnd() * 0.02); }
    if (K.clang) { const m = pick('metal'); const x = m ? lowpass(resample(m, 0.42 * wob), 1500) : tones([[170, 1, 0.12], [455, 0.6, 0.08], [890, 0.3, 0.05]], 0.12); add(out, level(x, 1), K.clang * (0.35 + 0.65 * hard), 0.008); add(out, tones([[118 * wob, 1, 0.2], [311, 0.5, 0.13], [563, 0.22, 0.08]], 0.2), K.clang * 0.5, 0.008); }
    if (K.grind) add(out, grind(rnd, 0.2 + 0.03 * K.w, K.w >= 10 ? 900 : 1500), K.grind, 0.1);
    if (K.hiss) add(out, hush(rnd, 0.06, 0.09, 2200, 9000), K.hiss, 0.16);
    if (K.swish) add(out, hush(rnd, 0.05, 0.035, 700, 2600 / Math.pow(K.w, 0.25)), K.swish, 0.01);
    if (K.drag) add(out, level(lowpass(grind(rnd, 0.24, 1800), lp), 1), K.drag * (ground === 'water' ? 0.4 : 0.6 + 0.4 * hard), 0.05);
    if (K.claw) add(out, ticks(rnd, K.w > 4 ? 4 : 3, K.w > 4 ? 0.02 : 0.013, K.w > 4 ? 1900 : 3300), K.claw * (0.1 + 0.9 * hard));
    if (K.hoof) add(out, tones([[620 * wob, 1, 0.014], [1130, 0.5, 0.008]], 0.014), K.hoof * (0.08 + 0.92 * hard));
    if (K.glass) add(out, tones([[2480 * wob, 1, 0.09], [3910, 0.4, 0.05]], 0.09), K.glass, 0.03);
    if (K.chain) { const m = pick('metal'); for (let k = 0; k < 5; k++) { const x = m ? highpass(resample(m, 0.9 + rnd() * 0.7), 900) : tones([[1400 + rnd() * 900, 1, 0.02]], 0.02); add(out, x, K.chain * (0.25 + rnd() * 0.3), 0.06 + k * 0.07 + rnd() * 0.03); } }
    // how loud: by the body, and less by the ground the heavier it is; its end faded; never over half of full scale
    // (set on what a phone's speaker plays, over 110 Hz, as tools/sound207 set the recordings; what lies under it comes on top)
    const heard = loudest(highpass(out.slice(), 110)), want = REF * db(K.db + F.db * (1 - K.w * 0.07)); if (heard > 0) for (let i = 0; i < out.length; i++) out[i] *= want / heard;
    let peak = 0; for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
    const cut = peak > 0.45 ? 0.45 / peak : 1, tail = Math.round(RATE * 0.06); let end = out.length; while (end > tail && Math.abs(out[end - 1]) * cut < 0.00006) end--;
    const r = out.slice(0, end); for (let i = 0; i < r.length; i++) r[i] *= cut * Math.min(1, (r.length - i) / tail);
    return r;
  }
  // kept once mixed: the ones a place uses, the least lately used dropped
  const bufs = new Map(), KEEP = 96;
  function buffer(ctx, K, ground, n) {
    let key = K.name + '|' + ground + '|' + n, b = bufs.get(key);
    if (!b) for (let i = 1; i < VARY && !b; i++) { const o = K.name + '|' + ground + '|' + (n + i) % VARY; b = bufs.get(o); if (b) { ask(K, ground); key = o; } }   // (another of the same rather than a mix in the middle of a frame)
    if (b) { bufs.delete(key); bufs.set(key, b); return b; }
    const x = bake(K, ground, n); b = ctx.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0); S.baked++;
    bufs.set(key, b); if (bufs.size > KEEP) bufs.delete(bufs.keys().next().value); return b;
  }

  // mixed ahead of need, one a frame, for whoever comes near: a golem's step takes a few thousandths of a second to mix
  const queue = [];
  function ask(K, ground) { for (let n = 0; n < VARY; n++) { const k = K.name + '|' + ground + '|' + n; if (!bufs.has(k) && !queue.some((q) => q[3] === k)) queue.push([K, ground, n, k]); } }
  function ahead() { const q = queue.shift(); if (!q || bufs.has(q[3])) return; const x = bake(q[0], q[1], q[2]), b = Audio_.ctx.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0); S.baked++; bufs.set(q[3], b); if (bufs.size > KEEP) bufs.delete(bufs.keys().next().value); }

  // ---------------------------------------------------------------- where it is
  // L: your ears { x, y, dir }. The game's own mix, dying away to nothing at the kind's own distance, and duller behind the head.
  function place(L, at, walls, K) {
    const far = (K && K.far) || 12, m = SPATIAL.mix(L, at, walls || 0), c = m.dist < 0.3 ? 1 : (Math.cos(L.dir) * (at.x - L.x) + Math.sin(L.dir) * (at.y - L.y)) / m.dist;
    const near = Math.max(0, Math.min(1, (far - m.dist) / (far * 0.4)));
    return { pan: m.pan, gain: m.gain * near, cutoff: c < 0 ? Math.min(m.cutoff, 9000 * (1 + 0.62 * c)) : m.cutoff, dist: m.dist, front: c, walls: walls || 0 };
  }
  // which of the feet that land now are heard: [{ loud, first }], first being foes and the heavy; live: what sounds still, the same.
  // Gives { play, stop }. The nearest and heaviest first; a louder step takes the place of the faintest one sounding.
  function choose(hits, live, room) {
    const play = [], stop = [], on = live.slice(); room = room || { all: B.perSec, folk: B.folkSec };
    for (const h of hits.slice().sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || b.loud - a.loud)) {
      if (room.all <= 0 || (!h.first && (room.folk <= 0 || on.filter((q) => !q.first).length >= B.folk))) continue;
      if (on.length >= B.voices) {
        let w = null; for (const q of on) if (!w || (q.first ? 1 : 0) - (w.first ? 1 : 0) < 0 || (q.first === w.first && q.loud < w.loud)) w = q;
        if (!w || play.includes(w) || !(h.first && !w.first ? true : h.loud > w.loud * 1.4)) continue;
        on.splice(on.indexOf(w), 1); stop.push(w);
      }
      on.push(h); play.push(h); room.all--; if (!h.first) room.folk--;
    }
    return { play, stop };
  }

  // ---------------------------------------------------------------- when a foot lands
  let track = new WeakMap(), epoch = 0, fig = 0;                    // who is where, and how far into a stride: never written on them
  const num = Number.isFinite;
  // the stride the picture shows, counted in feet; and which picture it is
  function stride(e, st) {
    if (e.p19fig) return null;
    const m = e._m, a = m && num(m.ph) ? m.ph : null, p = num(e._pfd) ? e._pfd : null, f = num(e._phase) ? e._phase : null;
    let r = null;
    if (a != null && a !== st.a) r = { s: 'a', v: (a - B.land) * 2, len: B.pair };
    else if (a == null && e.kind === 'npc' && p != null && p !== st.p) r = { s: 'p', v: (p / (2 * B.pair) - B.land) * 2, len: B.pair };
    else if (a == null && e.kind === 'enemy' && f != null && f !== st.f) { const four = typeof ANIM !== 'undefined' && ANIM.quadruped && ANIM.quadruped.has(e.sprite); r = { s: 'f', v: f / (four ? Math.PI / 2 : Math.PI), len: four ? B.four : B.frame }; }
    st.a = a; st.p = p; st.f = f; return r;
  }
  // did a foot come down since last time? d: how far it went
  function landed(e, K, st, d) {
    st.since += d;
    if (e.def && e.def.own === 'warden' && typeof FIGHTS225 !== 'undefined') {   // the Chord-Warden goes by jerks: a stride is one move, `step` (the other foot's is `stepL`, js/figs225b.js), all at once and then dead still
      let w = null; try { w = FIGHTS225.show(e); } catch (err) { w = null; }
      if (w && w.mv) { const on = /^step/.test(w.mv), u = on ? w.u || 0 : 1; if (on && (st.on !== w.mv || u < st.u)) st.set = false; st.on = on ? w.mv : null; st.u = on ? u : 0; if (!st.set && st.since > 0.05 && (!on || u >= 0.55)) { st.set = true; st.since = 0; return true; } return false; }
    }
    if (e.p19fig) {                                                 // the partner's figure changes legs each 0.42 of a cell; every third is the traveller's own pace, and the feet still take turns
      if (st.since < B.coop * 3) return false; st.since %= B.coop * 3; return true;
    }
    const w = stride(e, st), base = K.legs === 4 ? B.four * (e.kind === 'enemy' ? 1 : 1.4) : B.pair, len = (w && w.len) || st.len || base;
    if (w) {
      const i = Math.floor(w.v), was = st.i, same = st.src === w.s; st.src = w.s; st.i = i; st.len = w.len;
      if (same && was != null && i !== was && st.since >= len * 0.45) { st.since = 0; return true; }
    }
    if (st.since >= len * (w ? 1.35 : 1)) { st.since = 0; return true; }   // not drawn, or carried along without a stride: by the ground covered
    return false;
  }

  // ---------------------------------------------------------------- the tick (each frame, once everyone has been moved and posed)
  const live = []; let starts = [], crowd = 0, crowdT = 0, capT = -1e9; const capBy = new WeakMap(), hooks = [];
  const time = () => (API.clock ? API.clock() : typeof G !== 'undefined' ? G.time || 0 : 0);
  const listener = () => { const c = typeof Engine !== 'undefined' && Engine.cam; return c ? { x: c.x, y: c.y, dir: c.dir } : null; };
  const audible = () => typeof Audio_ !== 'undefined' && !!Audio_.ctx && Audio_.ctx.state === 'running' && !!Audio_.sfxBus && !Audio_.muted;   // (on a page asleep, sounds would pile up and all be heard as it wakes)
  function hushedAt(x, y, L) {
    try { if (typeof QUIET224 !== 'undefined' && QUIET224 && (QUIET224.hushed(L.x, L.y) || QUIET224.hushed(x, y))) return true; } catch (e) { /* none */ }
    try { if (typeof OFFICE221 !== 'undefined' && OFFICE221 && (OFFICE221.hushed(L.x, L.y) || OFFICE221.hushed(x, y))) return true; } catch (e) { /* none */ }
    try { if (typeof NARROW28 !== 'undefined' && NARROW28 && NARROW28.inPatch && NARROW28.inPatch(x, y)) return true; } catch (e) { /* none */ }
    return false;
  }
  let hits = [];
  function one(e, L) {
    if (e.hidden || e.dead || e.dying || e.corpse) { return; }
    const K = kindOf(e); if (!K) return;
    const dx = e.x - L.x, dy = e.y - L.y, d2 = dx * dx + dy * dy; let st = track.get(e);
    if (!(d2 < 1200)) { if (st) track.delete(e); return; }
    if (!st) { track.set(e, { x: e.x, y: e.y, since: 0, u: 0, n: 0, set: true }); return; }
    if (!st.asked && loading && d2 < K.far * K.far * 1.7 && queue.length < 40) { st.asked = true; const g = groundAt(G.map, e.x, e.y); if (g !== 'none') ask(K, g); }
    const d = Math.hypot(e.x - st.x, e.y - st.y); st.x = e.x; st.y = e.y;
    if (d > 1) { st.since = 0; st.i = null; return; }                // put down somewhere else
    if (d < 1e-5 && st.since < 0.05) { if (e._m) stride(e, st); return; }
    if (!landed(e, K, st, d)) return;
    st.n++; if (d2 > K.far * K.far) { S.far++; return; }
    hits.push({ e, K, x: e.x, y: e.y, d: Math.sqrt(d2), n: st.n });
  }
  function tick() {
    if (typeof G === 'undefined' || !G.map || !G.ents || !/^(play|dialogue|event)$/.test(G.state)) return;
    const L = listener(); if (!L) return;
    const t0 = ms(); hits = [];
    for (const e of G.ents) if (e && (e.kind === 'enemy' || e.kind === 'npc' || (e.kind === 'deco' && DECO[e.sprite]))) one(e, L);
    if (fig && typeof PARTNER19 !== 'undefined' && PARTNER19.FIG) for (const k of ['partner', 'host']) { const o = PARTNER19.FIG[k]; if (o && o.drawing && !o.hidden) one(o, L); }
    if (hits.length) heard(L);
    if (queue.length && audible()) ahead();
    const took = ms() - t0; S.ms += took; if (took > S.worst) S.worst = took; S.ticks++;
  }
  function heard(L) {
    const t = time(), positional = SPATIAL.settings.positional !== false;
    for (let i = live.length - 1; i >= 0; i--) if (live[i].until <= t || live[i].until > t + 5) live.splice(i, 1);
    starts = starts.filter((q) => t - q.t < 1 && q.t <= t);
    if (t < crowdT || t - crowdT > 5) { crowd = 0; crowdT = t; }
    crowd *= Math.exp(-(t - crowdT)); crowdT = t;                    // folk's feet in the last second or so
    const ready = [];
    for (const h of hits) {
      const first = h.K.w >= 6 || !!h.e.p19fig || (h.e.kind === 'enemy' && !h.e.passive);
      if (hushedAt(h.x, h.y, L)) { S.hushed++; continue; }
      const m = place(L, h, SPATIAL.wallsCached(G.map, h.x, h.y, L.x, L.y, G.time), h.K); if (!positional) { m.pan = 0; m.cutoff = 18000; }
      h.m = m; h.first = first; h.ground = groundAt(G.map, h.x, h.y); if (h.ground === 'none') continue;
      S.steps++; aid(h, L, t);                                       // (the rings and captions work with the sound off, too)
      let g = m.gain; if (!first) { crowd++; g /= Math.sqrt(Math.max(1, crowd / B.crowd)); } if (G.state !== 'play') g *= B.talk;
      h.gain = g; h.loud = g * db(h.K.db); if (h.loud < B.floor) { S.far++; continue; }
      ready.push(h);
    }
    if (!ready.length) return;
    const { play, stop } = choose(ready, live, { all: B.perSec - starts.length, folk: B.folkSec - starts.filter((q) => !q.first).length });
    S.thinned += ready.length - play.length;
    for (const q of stop) { q.until = 0; const i = live.indexOf(q); if (i >= 0) live.splice(i, 1); if (q.g) try { const c = Audio_.ctx.currentTime; q.g.gain.setTargetAtTime(0, c, 0.01); q.src.stop(c + 0.06); } catch (err) { /* over */ } }
    for (const h of play) sound(h, t);
  }
  function sound(h, t) {
    const v = { loud: h.loud, first: h.first, until: t + (h.K.w >= 8 ? 0.6 : 0.25), src: null, g: null }, n = (h.n * 7 + h.K.name.length) % VARY;
    live.push(v); starts.push({ t, first: h.first });
    S.last = { kind: h.K.name, ground: h.ground, pan: h.m.pan, gain: h.gain, cutoff: h.m.cutoff, dist: h.d, front: h.m.front, walls: h.m.walls };
    for (const f of hooks) f({ t, e: h.e, n, first: h.first, loud: h.loud, ...S.last });
    shake(h);
    if (!audible()) return;
    load();
    try {
      const ctx = Audio_.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      src.buffer = buffer(ctx, h.K, h.ground, n); g.gain.value = h.gain; lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = h.m.cutoff;
      src.connect(g); g.connect(lp); let out = lp; if (ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = h.m.pan; lp.connect(out); }
      out.connect(Audio_.sfxBus); src.onended = () => { try { out.disconnect(); } catch (err) { /* gone */ } };
      src.start(); v.src = src; v.g = g; S.played++;
    } catch (err) { warnOnce('a step', err); }
  }
  // the ground shakes a little under the great ones (js/fp-feel.js's own shake, which it turns into the view; none with Reduce motion)
  function shake(h) {
    if (!h.K.shake || h.d >= B.shake) return;
    try { if (GFX.reduceMotion) return; const k = h.K.shake * Math.pow(1 - h.d / B.shake, 1.2), s = FEEL.state; if (k > 0.02 && k > s.shake) s.shake = k; } catch (err) { /* no view to shake */ }
  }
  // for those who cannot hear it: the heavy ones' rings beyond js/ripples.js's own nine cells, and a few written words
  function aid(h, L, t) {
    const heavy = h.K.w >= 6, foe = h.e.kind === 'enemy';
    try { if (heavy && typeof RIPPLES !== 'undefined' && RIPPLES.settings.on && h.d > 9 && h.m.gain > 0.05) { const r = RIPPLES.spawn('foot', foe ? 'enemy' : 'person', h.x, h.y, h.e); if (r) { r.size = 0.28 + h.K.w * 0.04; S.rings++; } } } catch (err) { warnOnce('a ring', err); }
    if (typeof ACCESS === 'undefined' || !ACCESS.settings.cap) return;
    const behind = h.m.front < -0.35, after = foe && h.e.state === 'chase' && !h.e.passive;
    if (!(heavy ? h.m.gain > 0.12 : after && behind && h.d <= B.capNear)) return;
    if (t < capT) capT = -1e9; const last = capBy.has(h.e) ? capBy.get(h.e) : -1e9;
    if (t - capT < B.capGap || (t - last < B.capSame && t >= last)) return;
    capT = t; capBy.set(h.e, t);
    caption(!heavy ? TX.behind : behind ? TX.heavyBehind : Math.abs(h.m.pan) < 0.35 ? TX.heavyAhead : h.m.pan < 0 ? TX.heavyLeft : TX.heavyRight);
  }
  function caption(text) {                                           // into js/access.js's own box, as js/house13.js does
    try {
      let box = document.getElementById('ac-captions');
      if (!box) { const g = document.getElementById('game'); if (!g) return; box = document.createElement('div'); box.id = 'ac-captions'; box.setAttribute('role', 'log'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Sound captions'); g.appendChild(box); }
      const d = document.createElement('div'); d.textContent = text; box.appendChild(d); while (box.children.length > 4) box.removeChild(box.firstChild);
      setTimeout(() => { if (d.parentNode) d.remove(); }, 3200); S.captions++;
    } catch (err) { /* no page */ }
  }
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('steps225: ' + k, e); } catch (_) { /* none */ } } };
  function clear() { track = new WeakMap(); queue.length = 0; live.length = 0; starts = []; crowd = 0; crowdT = 0; capT = -1e9; skyMap = null; }

  function wire() {
    fig = 1;
    const _af = animFrame; animFrame = function () { const r = _af.apply(this, arguments); try { tick(); } catch (e) { warnOnce('the tick', e); } return r; };   // js/anim.js: everyone has moved and been posed, and is about to be drawn
    const _lm = loadMap; loadMap = function () { const r = _lm.apply(this, arguments); clear(); return r; };
    const _in = Audio_.init; Audio_.init = function () { const r = _in.apply(this, arguments); try { load(); } catch (e) { /* later */ } return r; };
    if (Audio_.ctx) load();
  }
  const API = {
    KINDS, GROUND, SPRITES, DECO, NONE, PEOPLE, FLOORS, B, TX, RATE, REF, VARY, clock: null,
    kindOf, kindOfSprite, silent, groundAt, groundOf, bake, give, loudest, place, choose, tick, clear, load,
    onStep(f) { hooks.push(f); return () => { const i = hooks.indexOf(f); if (i >= 0) hooks.splice(i, 1); }; },
    stats: () => Object.assign({ live: live.length, kept: bufs.size }, S), recorded: () => takes,
  };
  try { if (typeof window !== 'undefined' && typeof animFrame === 'function' && typeof loadMap === 'function' && typeof Audio_ !== 'undefined' && typeof SPATIAL !== 'undefined') wire(); } catch (e) { warnOnce('wiring', e); }
  return API;
})();
if (typeof window !== 'undefined') window.STEPS225 = STEPS225;
if (typeof module !== 'undefined' && module.exports) module.exports = STEPS225;
