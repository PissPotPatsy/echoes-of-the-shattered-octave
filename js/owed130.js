// ============================================================
//  owed130 — Phase 130: what was owed on the roads (2 Dec 2026).
//
//  Three pieces the owner ruled on (26 Nov: "I apporve of your recommendations"; 2 Dec: "all proposals accepted"):
//
//  1. GREENROOT SHUT UP AND FRIGHTENED (Phase 128's decision 1, between empty and peopled). The game's Greenroot is the
//     parish row of Phase 9: seven houses whose people went quiet one by one in 417 (js/parish.js). The books never empty
//     the hamlet: "GREENROOT HAMLET: Four hundred souls, a mill, a chapel with a silent reed. Primary site of the
//     overgrowth cases. The local physician keeps a locked ward." (Vol II l. 34); the mail-cart comes "up from the
//     Greenroot road" in 419 (Book One, MS l. 2622); the Kestrel sets Lyra down "at Greenroot Hamlet" in Frostmonth
//     (Book Four, Part One l. 1653). So the rest of the hamlet is there, at the north edge of the green, and shut: two
//     houses, a face behind a cracked shutter in each by day, a lamp behind it by night, and one door that opens a
//     hand's width (Ketty Gorran [PROPOSED]). The lines that said "nobody" are reworded at their source (js/parish.js,
//     js/bearings82b.js). Peopled in full (the mill, the ward) stays a phase of its own.
//
//  2. THE MAIL-CART on the Long Common (Book One, MS l. 2622: "Oh, and the mail-cart brought this up from the Greenroot
//     road. It's been chasing you a fortnight."). A cart, a horse and a carter (Noll Haskett [PROPOSED]) resting on the
//     emptiest stretch of the road. Until the Office's clerk climbs the Kestrel's ladder on Driftday night (game day 6,
//     19:00; js/cargo56.js) he has a letter for a skyship's captain; after it, he left it with the Office at Oakhaven.
//     The traveller never carries the letter: in the book the clerk hands it up the ladder. Gone after the Greening.
//
//  3. ABEL SEDGE'S TURF (Phase 128's errand). Abel (js/thin29.js, the game's own) cuts turf on the Watch Downs; the
//     clearing next door has the charcoal-burner's four clamps (js/touches76.js), "packed round with turf and earth"
//     (Book One, MS l. 604), and Kaelen "packed turf over two of its vents" (l. 608). Abel asks for a back-load to be
//     set by the clamps; he pays when it is done [PROPOSED: the errand, its words, three sovereigns]. Kaelen's scene is
//     not touched. Before the Greening only.
//
//  Everything added to a map joins its base entities at their end (as js/bearings82b.js does): a save keeps it by place,
//  rebuilt the same each time, so old saves keep their order and a load never doubles it. Flags: p130_abel (0 offered
//  not, 1 carrying, 2 set down, 3 paid), validated on read. No dice: art is drawn without any random number.
// ============================================================
'use strict';

const OWED130 = (() => {
  const TEXTS = [];
  const S = (t) => (TEXTS.push(t), t);
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('[owed130] ' + k, e); } catch (_) { /* */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6500); } catch (e) { /* cosmetic */ } };
  const hour = () => { const t = Number(hasG() && G.tod) || 0; return (((t % 1) + 1) % 1) * 24; };
  const greening = () => hasG() && !!G.flags.greening;

  const TX = {
    // ---- Greenroot
    kettyName: S('Ketty Gorran, at her door'),
    kettyGreet: {
      polite: S('That is close enough. Say it from the step. You are not Church: Church comes in a column, singing.'),
      normal: S('No further. Say what you want from there.'),
      blunt: S('Whatever it is, no. Say it from the step.'),
    },
    kTopicRow: S('The parish row'),
    kRow: S('They went quiet. The summer before last, one house at a time. The Joss house first: you could tell by the reed. Then the Pells, then the rest. The Cantor put a lamp in every window and went down the charnel stair after them, and she did not come up. We shut our shutters. That is all we did. We shut our shutters.'),
    kTopicHamlet: S('The rest of Greenroot'),
    kHamlet: S('We are still here, the mill end. Near four hundred of us, and not one goes up the parish row after dark. The miller grinds. The doctor keeps his ward locked, and we do not ask who is in it.'),
    kTopicShutters: S('The shutters'),
    kShutters: S('The quiet went house to house down that row, and nobody can say what carries it. Not the hounds. They only sit on the Flume bank of an evening and look at us. So we keep in, and we keep the reeds hung and the lamps lit.'),
    kTopicRoad: S('The road'),
    kRoad: S('The mail-cart still comes through. The carter throws the bag over the mill gate and does not stop. Oakhaven does not come down any more. I cannot say I blame it.'),
    winLabel: S('A shutter, open a finger\'s width'),
    winDay: S('A shutter open a finger\'s width, and a face in the gap, watching you. When you look at it straight, it is gone.'),
    winNight: S('A shutter open a finger\'s width, and a lamp lit behind it. Somebody is keeping it company.'),
    doorLabel: S('A door, barred'),
    doorShut: S('Barred from inside. Somebody on the other side of it is holding very still.'),
    // ---- the mail-cart
    carterName: S('Noll Haskett, the mail-carter'),
    carterGreet: {
      polite: S('Mind her hind feet; she has had a long road. Mail for Oakhaven and the Hedge, and what goes back down.'),
      normal: S('I rest her here, halfway. Nothing ever stands on this bit of road, and I like it that way.'),
      blunt: S('No riders. No parcels without the Office stamp.'),
    },
    letterBefore: S('Seen a skyship hereabouts? I have a letter for her captain, a Captain Vane. It has been chasing him a fortnight: the Coast, Greenroot, now up here. The Office takes the post at Oakhaven. They will see he gets it, I am told.'),
    letterAfter: S('That letter for the skyship captain: I left it with the Office at Oakhaven. A young clerk took it. Said he would carry it up the ladder himself.'),
    cTopicRoad: S('The road'),
    cRoad: S('Greenroot to the Hedge and back, twice a week. Greenroot is shut up tight, mind. I throw their bag over the mill gate and I do not stop.'),
    cTopicMare: S('The mare'),
    cMare: S('Old Bess. She knows the road better than I do. She will not go past the howe after dark, and I have stopped arguing with her about it.'),
    cartLabel: S('The mail-cart'),
    cartLook: S('A cart with the Office\'s mark on the tail-board and a locked mail-chest under the seat. The road\'s dust is on everything.'),
    mareLabel: S('The carter\'s mare'),
    mareLook: S('A bay mare in the shafts, head down, resting one hind foot.'),
    // ---- Abel's turf
    abelOffer: S('The charcoal-burner by the Hedge packs his clamps with turf, and I cut it. There is a back-load stacked by the fold. If you are going that way, set it by his clamps, at the hearth end. I will see you right.'),
    abelTake: S('Carry the turves down'),
    abelLater: S('Not now'),
    abelGo: S('Keep it off the wet ground. It burns better dry.'),
    abelCarrying: S('By his clamps, at the hearth end. You will see the low stack.'),
    abelDone: S('He will have used half of it by morning. Here: for your back.'),
    abelPayTake: S('Take the coin'),
    abelPaid: S('Abel pays you three sovereigns.'),
    jAbel: S('Abel Sedge, the turf-cutter on the Watch Downs, has a back-load of turf for the charcoal-burner\'s clamps in the clearing. Set it by the clamps, at the hearth end.'),
    jAbelDone: S('The turf is set by the clamps. Abel will want to know.'),
    turfLabel: S('A stack of turf by the clamps'),
    turfLow: S('A low stack of turves by the clamps, nearly gone.'),
    turfFull: S('A good stack of fresh turves from the Downs, by the clamps.'),
    turfSet: S('You set Abel\'s turves on the stack by the clamps.'),
  };

  const FL = 'p130_abel';
  const abel = () => { const v = hasG() ? G.flags[FL] : 0; return v === 1 || v === 2 || v === 3 ? v : 0; };

  // ================================================================ art (drawn in code; nothing random)
  const px = (r, g, b, a) => ((((a == null ? 255 : a) & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function grid(w, h) { const d = new Uint32Array(w * h); return { w, h, d, set: (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c; }, get: (x, y) => d[(y | 0) * w + (x | 0)] }; }
  const fill = (g, x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.set(x, y, typeof c === 'function' ? c(x, y) : c); };
  const disc = (g, cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) g.set(x, y, typeof c === 'function' ? c(x, y, dx, dy) : c); } };

  // a window in a timber wall, its two shutters closed but for a gap; behind the gap a face (day) or a lamp (night)
  function windowTex(who, night) {
    const g = grid(64, 64);
    const SH = (x, y) => { const k = 0.82 + h2(x, y >> 2, 7) * 0.12 + ((y % 6) === 0 ? -0.18 : 0); return px(78 * k, 92 * k, 82 * k); };   // green-grey board
    fill(g, 16, 12, 47, 43, px(58, 44, 30));                       // the frame
    fill(g, 18, 14, 45, 41, px(10, 10, 12));                       // the dark inside
    if (!night) {
      // a face in the gap, half in shadow: the gap is x 30..35
      const skin = who === 'b' ? [228, 184, 156] : [214, 170, 140], hair = who === 'b' ? [96, 70, 44] : [70, 64, 60];
      const cy = who === 'b' ? 31 : 24, rx = who === 'b' ? 4.6 : 5.4, ry = who === 'b' ? 5.4 : 6.6;
      disc(g, 33, cy, rx, ry, (x, y, dx, dy) => { const lit = 0.55 + 0.45 * Math.max(0, Math.min(1, (0.6 - dx) * 0.9)) - Math.max(0, dy) * 0.18; return px(skin[0] * lit, skin[1] * lit, skin[2] * lit); });
      disc(g, 33, cy - ry * 0.72, rx * 1.05, ry * 0.42, px(hair[0] * 0.8, hair[1] * 0.8, hair[2] * 0.8));
      for (const ex of [30, 34]) { g.set(ex, cy - 1, px(226, 222, 210)); g.set(ex + 1, cy - 1, px(26, 20, 18)); }   // the eyes, the whites showing
      g.set(30, cy - 3, px(90, 66, 52)); g.set(31, cy - 3, px(90, 66, 52)); g.set(34, cy - 3, px(90, 66, 52)); g.set(35, cy - 3, px(90, 66, 52));
      fill(g, 31, cy + 3, 34, cy + 3, px(96, 64, 56));                                      // the mouth, shut
      if (who === 'a') fill(g, 26, cy + ry, 40, 41, (x, y) => px(52 + h2(x, y, 3) * 8, 46, 42));   // a shoulder, a dark coat
      else fill(g, 29, cy + ry, 37, 41, (x, y) => px(110, 92 + h2(x, y, 4) * 10, 70));               // a child's smock
    } else {
      // a lamp behind the gap: warm light down the crack and on the sill
      for (let y = 14; y <= 41; y++) for (let x = 29; x <= 36; x++) { const d = Math.abs(x - 32.5) / 4 + Math.abs(y - 33) / 18; const k = Math.max(0, 1 - d); g.set(x, y, px(40 + 210 * k, 26 + 150 * k, 10 + 60 * k)); }
    }
    // the shutters, closed to a gap at the middle (x 29..36 open)
    fill(g, 18, 14, 28, 41, SH); fill(g, 37, 14, 45, 41, SH);
    fill(g, 18, 26, 28, 27, px(52, 40, 28)); fill(g, 37, 26, 45, 27, px(52, 40, 28));   // the ledges
    fill(g, 14, 44, 49, 46, px(70, 56, 40));                                            // the sill
    return g.d;
  }
  // a door open a hand's width, and a woman in the gap with her hand on the edge of it
  function kettySprite() {
    const g = grid(40, 72);
    fill(g, 2, 4, 37, 71, px(56, 42, 28));                                 // the frame
    fill(g, 5, 7, 34, 71, px(8, 8, 10));                                   // the dark inside
    // the woman, mostly in the dark: a cap, a face lit from the gap, a dark shawl
    const fx = 26, fy = 22;
    disc(g, fx, fy, 5.2, 6.4, (x, y, dx) => { const lit = 0.5 + 0.5 * Math.max(0, Math.min(1, (dx + 0.4) * 0.9)); return px(220 * lit, 176 * lit, 146 * lit); });
    disc(g, fx, fy - 4.6, 5.8, 3.2, px(196, 188, 170));                     // a linen cap
    for (const ex of [fx - 2, fx + 1]) { g.set(ex, fy - 1, px(226, 222, 210)); g.set(ex + 1, fy - 1, px(28, 22, 20)); }
    fill(g, fx - 1, fy + 3, fx + 2, fy + 3, px(104, 66, 58));
    fill(g, 19, fy + 6, 33, 71, (x, y) => px(54 + h2(x, y >> 1, 9) * 10, 44, 46));   // the shawl and gown
    disc(g, 21.5, 40, 2.2, 2.8, px(168, 126, 100));                          // her hand on the door's edge
    // the door itself, swung in to leave the gap: planks, a ledge, iron
    const DR = (x, y) => { const k = 0.8 + h2(x >> 2, y, 5) * 0.14 - ((x % 4) === 0 ? 0.16 : 0); return px(96 * k, 72 * k, 46 * k); };
    fill(g, 5, 7, 19, 71, DR);
    fill(g, 5, 22, 19, 24, px(70, 52, 34)); fill(g, 5, 52, 19, 54, px(70, 52, 34));
    fill(g, 6, 22, 12, 23, px(46, 44, 46)); fill(g, 6, 52, 12, 53, px(46, 44, 46));   // strap hinges
    return { w: g.w, h: g.h, data: g.d };
  }
  function turfSprite(full) {
    const g = grid(40, 24), n = full ? 4 : 2;
    for (let row = 0; row < n; row++) for (let i = 0; i < 5 - (row >> 1); i++) {
      const x0 = 3 + i * 7 + (row % 2) * 3 + (row >> 1) * 3, y1 = 23 - row * 5;
      fill(g, x0, y1 - 4, x0 + 6, y1, (x, y) => (y === y1 - 4 ? px(70 + h2(x, y, 1) * 30, 96 + h2(x, y, 2) * 30, 48) : px(62 + h2(x, y, 3) * 14, 44 + h2(x, y, 4) * 10, 30)));
    }
    return { w: g.w, h: g.h, data: g.d };
  }
  const WIN = {};
  let painted = false;
  function art() {
    if (painted || typeof Engine === 'undefined' || !Engine.addTexture || !Engine.addSprite) return;
    try {
      for (const k of ['a', 'b']) { WIN[k] = { day: windowTex(k, false), night: windowTex(k, true) }; Engine.addTexture('p130_win_' + k, new Uint32Array(WIN[k].day)); }
      const kt = kettySprite(); Engine.addSprite('p130_ketty', { w: kt.w, h: kt.h, data: kt.data, hs: 1, cx: 0.5, dy: 0 });
      { const g = grid(6, 26); for (let y = 0; y < 26; y++) for (let x = 1; x < 5; x++) { const k = 1 - Math.abs(x - 2.5) / 2.6 - Math.abs(y - 15) / 30; g.set(x, y, px(120 + 135 * k, 70 + 120 * k, 20 + 50 * k)); } Engine.addSprite('p130_slit', { w: g.w, h: g.h, data: g.d, hs: 1, cx: 0.5, dy: 0 }); }
      Engine.addSprite('p130_none', { w: 1, h: 1, data: new Uint32Array(1), hs: 1, cx: 0.5, dy: 0 });
      for (const f of [false, true]) { const t = turfSprite(f); Engine.addSprite(f ? 'p130_turf_full' : 'p130_turf_low', { w: t.w, h: t.h, data: t.data, hs: 1, cx: 0.5, dy: 0 }); }
      painted = true;
    } catch (e) { warnOnce('art', e); }
  }
  // the windows show the day's face or the night's lamp: written into the same textures when the hour turns
  let shownNight = null;
  function windows() {
    if (!painted || !hasG() || G.mapId !== 'greenroot') return;
    const h = hour(), night = h < 6 || h >= 19;
    if (night === shownNight) return;
    shownNight = night;
    for (const k of ['a', 'b']) { const t = Engine.textures['p130_win_' + k]; if (t) t.set(night ? WIN[k].night : WIN[k].day); try { if (typeof R3D !== 'undefined' && R3D.textureDirty) R3D.textureDirty('p130_win_' + k); } catch (e) { /* the 3D view re-reads it on its own */ } }
    for (const e of (G.map && G.map.entities) || []) { if (e && e._p130 === 'win') e.look = night ? TX.winNight : TX.winDay; if (e && e._p130 === 'slit') e.hidden = !night; }
  }

  // ================================================================ the people
  function people() {
    // their own voices (js/voices.js reads these for the spoken lines and for the murmur)
    try { if (typeof VOICES !== 'undefined' && VOICES.PEOPLE) { if (!VOICES.PEOPLE.p130_ketty) VOICES.PEOPLE.p130_ketty = { f0: 196, fs: 1.02, style: 'human' }; if (!VOICES.PEOPLE.p130_carter) VOICES.PEOPLE.p130_carter = { f0: 108, fs: 0.93, style: 'human' }; } } catch (e) { warnOnce('voices', e); }
    if (typeof NPCS === 'undefined') return;
    if (!NPCS.p130_ketty) NPCS.p130_ketty = { name: TX.kettyName, sprite: 'p130_ketty', portrait: 'townswoman', tier: 'low', greet: TX.kettyGreet,
      topics: { [TX.kTopicRow]: TX.kRow, [TX.kTopicHamlet]: TX.kHamlet, [TX.kTopicShutters]: TX.kShutters, [TX.kTopicRoad]: TX.kRoad } };
    if (!NPCS.p130_carter) NPCS.p130_carter = { name: TX.carterName, sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: TX.carterGreet,
      topics: { [TX.cTopicRoad]: TX.cRoad, [TX.cTopicMare]: TX.cMare },
      quest: () => ({ text: letterGone() ? TX.letterAfter : TX.letterBefore }) };
    const a = NPCS.p29_abel;
    if (a && !a._p130) {
      a._p130 = true; const q0 = a.quest;
      a.quest = function (g) { const mine = abelTalk(); if (mine) return mine; return typeof q0 === 'function' ? q0.apply(this, arguments) : null; };
    }
  }
  // the clerk climbs the Kestrel's ladder on Driftday night: game day 6 from 19:00 (js/cargo56.js)
  function letterGone() { if (!hasG()) return false; const d = Number(G.day) || 0; return d > 6 || (d === 6 && hour() >= 19); }
  function abelTalk() {
    if (!hasG() || greening()) return null;
    const v = abel();
    if (v === 0) return { text: TX.abelOffer, choices: [{ t: TX.abelTake, f: () => { G.flags[FL] = 1; try { journal('side', TX.jAbel); } catch (e) { /* */ } return TX.abelGo; } }, { t: TX.abelLater, f: () => '' }] };
    if (v === 1) return { text: TX.abelCarrying };
    if (v === 2) return { text: TX.abelDone, choices: [{ t: TX.abelPayTake, f: () => { G.flags[FL] = 3; try { G.gold(3); questXp(15); } catch (e) { /* */ } return TX.abelPaid; } }] };
    return null;
  }

  // ================================================================ the places
  const GR = { h1: [11, 1, 14, 2], h2: [19, 1, 22, 2], door1: [12, 2], win1: [13, 2], win2: [20, 2], ketty: [21.5, 3.06] };
  const CART = { cart: [203.6, 80.2], mare: [205.4, 80.3], carter: [202.2, 80.6] };
  const TURF = [13.6, 19.4];
  // a new standing thing joins the map's base entities, ahead of anything transient another module has already put after them
  function addBase(m, e) {
    if (m.baseCount == null) return e;
    const i = m.entities.lastIndexOf(e); if (i < 0) return e;
    m.entities.splice(i, 1); m.entities.splice(m.baseCount, 0, e); m.baseCount++;
    return e;
  }
  function join(maps) {
    if (!maps) return;
    art(); people();
    const gm = maps.greenroot;
    if (gm && !gm._p130 && typeof DOOR === 'function') {
      gm._p130 = true; const W = gm.w;
      gm.rect(...GR.h1, 't_house'); gm.rect(...GR.h2, 't_house');
      gm.set(GR.door1[0], GR.door1[1], DOOR({ locked: '__never', lockMsg: TX.doorShut, label: TX.doorLabel }));
      // js/trees83.js has already grown Greenroot's trees, in its own wrap of the build, to the room they had before these
      // houses stood: an oak either side of the first (9.6 and 15.5 along the top) kept a crown sized for open ground that
      // now reaches into the walls (test/trees83, from Phase 130 on). So they are put back as they were and grown again
      // to the room they have now. Every other map's trees are left exactly as they are.
      if (gm._t83 && typeof TREES83 !== 'undefined' && TREES83.apply && TREES83.sync) { try { TREES83.apply(gm, false); delete gm._t83; TREES83.sync({ greenroot: gm }); } catch (e) { /* the trees keep the size they had */ } }
      // the windows are people, not an effect: js/decals.js owns map.decals and clears them when its switch is off,
      // so they are kept here and put back after it every time it writes (decals(), below)
      gm._p130Dec = { [GR.win1[1] * W + GR.win1[0]]: 'p130_win_a', [GR.win2[1] * W + GR.win2[0]]: 'p130_win_b' };
      decals(gm);
      // something to look at in front of each window (the face is on the wall; this says what it is)
      for (const [x, y] of [GR.win1, GR.win2]) addBase(gm, gm.deco('p130_none', x + 0.5, y + 1.08, { solid: false, radius: 0.15, scale: 0.01, use: 'p9p_look', label: TX.winLabel, look: TX.winDay, _p130: 'win' }));
      for (const [x, y] of [GR.win1, GR.win2]) addBase(gm, gm.deco('p130_slit', x + 0.5, y + 1.03, { solid: false, radius: 0.05, scale: 0.4, yOff: -0.38, glow: 0.8, hidden: true, _p130: 'slit' }));
      addBase(gm, gm.npc('p130_ketty', GR.ketty[0], GR.ketty[1], { facing: Math.PI / 2, solid: false, radius: 0.2, _p130: 'ketty' }));
    }
    const rm = maps.p79_road_w;
    if (rm && !rm._p130) {
      rm._p130 = true;
      addBase(rm, rm.deco('p_cart', CART.cart[0], CART.cart[1], { radius: 0.6, scale: 1.0, use: 'p9p_look', label: TX.cartLabel, look: TX.cartLook, until: 'greening', _p130: 'cart' }));
      addBase(rm, rm.deco('p84_pony_bay', CART.mare[0], CART.mare[1], { radius: 0.45, scale: 0.95, use: 'p9p_look', label: TX.mareLabel, look: TX.mareLook, until: 'greening', _p130: 'mare' }));
      addBase(rm, rm.npc('p130_carter', CART.carter[0], CART.carter[1], { facing: 0, until: 'greening', _p130: 'carter' }));
    }
    const cl = maps.clearing;
    if (cl && !cl._p130) {
      cl._p130 = true;
      addBase(cl, cl.deco('p130_turf_low', TURF[0], TURF[1], { solid: false, radius: 0.3, scale: 0.42, use: 'p130_turf', label: TX.turfLabel, until: 'greening', _p130: 'turf' }));
    }
  }
  function decals(m) {
    if (!m || !m._p130Dec) return;
    if (!m.decals) m.decals = {};
    for (const k in m._p130Dec) m.decals[k] = m._p130Dec[k];
    if (m._decalsAll && m._decalsAll !== m.decals) for (const k in m._p130Dec) m._decalsAll[k] = m._p130Dec[k];
  }
  function syncTurf() {
    if (!hasG() || G.mapId !== 'clearing') return;
    const full = abel() >= 2;
    for (const e of (G.map && G.map.entities) || []) if (e && e._p130 === 'turf') e.sprite = full ? 'p130_turf_full' : 'p130_turf_low';
  }
  function useTurf(e) {
    if (!e || e.use !== 'p130_turf') return false;
    if (abel() === 1) { G.flags[FL] = 2; syncTurf(); say(TX.turfSet, 'good', 5000); try { journal('side', TX.jAbelDone); } catch (err) { /* */ } return true; }
    say(abel() >= 2 ? TX.turfFull : TX.turfLow, '', 5000);
    return true;
  }

  // ================================================================ wiring
  function wire() {
    // the maps hook goes on once every script has run, so it is the outermost: what this adds comes after everything
    // every other file adds, and every old save's things keep their places (a load matches them by place)
    const hookMaps = () => { if (typeof window === 'undefined') return; try { const f = window.buildAllMaps; if (typeof f !== 'function' || f.__owed130) return; const w = function () { const maps = f.apply(this, arguments); try { join(maps); } catch (e) { warnOnce('build', e); } return maps; }; w.__owed130 = true; window.buildAllMaps = w; } catch (e) { warnOnce('hook', e); } };
    if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookMaps, { once: true }); else hookMaps();
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { decals(G.map); shownNight = null; windows(); syncTurf(); } catch (e) { warnOnce('load', e); } return r; }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { try { if (useTurf(e)) return undefined; } catch (err) { warnOnce('use', err); } return _ud.apply(this, arguments); }; }
    try { if (typeof DECALS !== 'undefined' && DECALS.sync && !DECALS.sync.__p130) { const _s = DECALS.sync; const w = function (m) { const r = _s.apply(this, arguments); try { decals(m); } catch (e) { warnOnce('decals', e); } return r; }; w.__p130 = true; DECALS.sync = w; } } catch (e) { warnOnce('decals-hook', e); }
    try { if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { try { if (hasG() && G.map) decals(G.map); } catch (e) { /* menu */ } }); } catch (e) { warnOnce('gfx', e); }
    if (typeof update === 'function') { const _u = update; let acc = 0; update = function (dt) { const r = _u.apply(this, arguments); acc += Number(dt) || 0; if (acc > 2) { acc = 0; try { windows(); } catch (e) { warnOnce('tick', e); } } return r; }; }
    try { people(); } catch (e) { warnOnce('people', e); }
  }
  wire();

  return { TX, TEXTS, FL, GR, CART, TURF, art, join, people, letterGone, abelTalk, windows, useTurf, windowTex, kettySprite };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = OWED130;
if (typeof window !== 'undefined') window.OWED130 = OWED130;
