// ============================================================
//  valley180 — Phase 180: the Valley of Velocity, as it stands in Harvestmonth 419 (the owner's Design A, Phase 171 §6).
//  AN EXTRA, in its own session (js/extras17.js), set before Book Three's night of 15 Ashfall, which it never stages.
//
//  CANON (Book Three, Part One, ch. 1, lines 9 to 475; record: story/Game Layer/Phase 180 - The Valley of Velocity (record).md):
//   * "You came down off the foothills of the Heights onto the long ridge called the Combe, and there it was below you, a
//     cleft in the country eleven miles long, two across at its widest and less than one at its eastern end, running east
//     and west. Its floor was green ... and across its eastern end, from wall to wall on forty arches of grey stone, ran the
//     Iron Tramway." (39) "Each one a hundred and forty feet high at the crown and eighty wide between the piers." (307)
//   * "Nothing had run on them since 398" (41); one car of the Inland Express on the viaduct, "green-lacquered wood and
//     brass with the Tramway Company's crest on its flank, and it was lit all down its side" (107); the oil unburned, "the
//     flame had stood still" (55); "They were sitting in their seats. They had their hats on. A woman had a child on her
//     knee. A man was half-way out of his seat with his hand up to the luggage rack." (109)
//   * The standing rain: "a mile of it, like a curtain" (23), "silver-grey ... from the floor to perhaps a thousand feet ...
//     a curtain of glass beads" (49); met, it runs, goes faster, and goes "off ... like a struck spark, with a tiny thin
//     whine" (95). "a little river ... stood still for twenty-one years ... like a drawing of a river" (339), under the
//     thirtieth arch. The embankment at "the north end of the viaduct" (123). The notice at Hob's Cutting (9-11, 41). The
//     Justiciary depot at Hob's Cutting (Part Two, 133). Thrown, a stone goes on "rolling, getting faster ... then a hole
//     had appeared in the far wall, and a minute later they had heard it" (45). "the sound came after, a long way after"
//     (145). "nobody hurried in the Valley" (45). The head-wall in the west, "a single spark of cold blue light on its
//     crest where the spire-root stood" (475).
//  NEVER HERE (Phase 171 §5): guns on the embankment, the Kestrel, Pennick, the crate, the column, anyone falling, the
//  Express moving, the curtain crossed. No keeper. Nothing here hurts you: a stone you throw only ever goes away from you.
//
//  THE PLACE [PROPOSED where the book is silent; scale: a cell is about 9.7 ft, a height unit 6 ft (people are one unit)]:
//   p180_valley (124 x 290): the Combe on the east, its crest path down to the old Tramway road on the north rim; the road
//   to Hob's Cutting and the depot's yard; the old gate with the notice and a wicket beside it; the embankment; the
//   viaduct's trackbed south to the standing rain, where the Express's north end stands just out of the curtain. What lies
//   past the map (the rest of the eleven miles, the viaduct's south half, the curtain) is drawn by the 3D renderer.
//   p180_depot: the Justiciary depot's barrack room (Phase 160's rooms: three shifts, one at the gate, one writing, the
//   rest asleep).
//
//  THE 3D RENDERER (js/r3d21.js): the map's own relief is the ground; a mesh extension adds the country past the map's
//  edges, the viaduct (forty arches, piers, spandrels, parapets, the trackbed, rails), the still river and the depot's
//  roof; a pass (order 24) draws the Express, its passengers and lamps, and the gate with its notice; a pass (order 52)
//  draws the standing rain (sheets of beads and the nearest drops), the drops that burst and whine away, a thrown stone,
//  its dust and the holes it makes, and the spark on the head-wall. The classic renderer gets a plainer version (a solid
//  viaduct, painted pictures of the car and the rain). Switches: GFX.valley180 (art: the extra is listed; Options "The
//  Valley of Velocity"), GFX.p180fx (effects: the live drops and sparks; off in Low and Original).
//  State: G.flags p180_seen (bits), p180_thrown (stones thrown), only in the extra's own session. Nothing else is saved.
//  No Math.random: hashes everywhere.
// ============================================================
'use strict';

const VALLEY180 = (function () {
  const ID = 'valley', MAP = 'p180_valley', DEPOT = 'p180_depot', MAPS = [MAP, DEPOT];
  const PI = Math.PI, TAU = PI * 2;
  const W = 124, H = 290;
  const ZK = 0.61875;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('valley180: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const extraId = () => { try { return typeof EXTRAS17 !== 'undefined' && EXTRAS17.inExtra ? EXTRAS17.inExtra() : null; } catch (e) { return null; } };
  const active = () => extraId() === ID;
  const here = () => active() && hasG() && G.map && MAPS.includes(G.mapId);
  const inValley = () => here() && G.mapId === MAP;

  // ---------------------------------------------------------------- switches
  if (typeof GFX !== 'undefined') {
    if (GFX.valley180 === undefined) GFX.valley180 = true;
    // an effects switch registered after the startup preset starts as that preset wants it (off in Original), or a
    // returning player who chose Original would load as "Custom" (test/sharp107; Phase 185)
    if (GFX.p180fx === undefined) GFX.p180fx = typeof PRESETS !== 'undefined' && PRESETS.startValue ? PRESETS.startValue('p180fx') : true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes('valley180')) GFX.ART.push('valley180');
    if (Array.isArray(GFX.FX) && !GFX.FX.includes('p180fx')) GFX.FX.push('p180fx');
  }
  const on = () => typeof GFX === 'undefined' || GFX.valley180 !== false;
  const fxOn = () => typeof GFX === 'undefined' || (GFX.p180fx !== false && GFX.preset !== 'low' && GFX.preset !== 'original' && GFX.preset !== 'plain');

  // ---------------------------------------------------------------- hashes and noise (never the random stream)
  function hh(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hh(xi, yi, s), b = hh(xi + 1, yi, s), c = hh(xi, yi + 1, s), d = hh(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const fbm = (x, y, s) => vn(x, y, s) * 0.5 + vn(x * 2.03, y * 2.03, s + 7) * 0.27 + vn(x * 4.1, y * 4.1, s + 13) * 0.15 + vn(x * 8.3, y * 8.3, s + 19) * 0.08;

  // ================================================================ the words
  const TX = {
    title: S('The Valley of Velocity'),
    tag: S('An extra · Harvestmonth 419'),
    blurb: S('Down off the foothills of the Heights onto the Combe, in Harvestmonth 419: the Valley of Velocity as it has stood since 398. The forty arches, the Inland Express on the viaduct with its lamps lit, the standing rain. Look, and do not throw anything.'),
    mapName: S('The Valley of Velocity'),
    depotName: S('The Justiciary depot at Hob\'s Cutting'),
    journal: S('The Valley of Velocity, Harvestmonth 419. I came down off the foothills of the Heights onto the Combe to see it.'),
    // the arrival (Book Three, Part One, 9-11, 39, 41; the notice is the epigraph)
    openTitle: S('The Valley of Velocity'),
    notice: S('<i>VELOCITY CORDON. In the Valley, what is still stays still, and what is moving goes on getting faster. Nobody can tell which a thing is until it is one or the other. Do not throw anything. Do not stand in front of anything you have thrown. Do not fire.</i><br>— Notice on the old Tramway gate at Hob\'s Cutting, painted over three times and still legible'),
    notWide: S('The Valley of Velocity is not wide. That was the first thing anybody noticed about it who had only ever heard it talked about.'),
    combe: S('You came down off the foothills of the Heights onto the long ridge called the Combe, and there it was below you, a cleft in the country eleven miles long, two across at its widest and less than one at its eastern end, running east and west. Its floor was green and pleasant-looking at a distance, and across its eastern end, from wall to wall on forty arches of grey stone, ran the Iron Tramway.'),
    rails: S('The rails were still there. Nothing had run on them since 398, twenty-one years ago, when the Synod drilled the first spire-root at the Valley\'s western head and the law of motion came loose in it like a tooth. The stories said there was still a tram on the line, a single car of the Inland Express with its passengers, standing on the viaduct where it had stopped dead on the morning the law went, and that it was going to start again some day, without warning, and not stop.'),
    when: S('Harvestmonth, 419. The path goes north along the Combe and down to the old Tramway road, and the road goes to Hob\'s Cutting.'),
    go: S('Go down.'),
    hintPath: S('The path runs north along the crest of the Combe, then down to the road and Hob\'s Cutting.'),
    // places and things
    curtain: S('The standing rain. A wall of it across the Valley\'s eastern end, silver-grey, from the floor to perhaps a thousand feet: every drop of a squall that came up the Valley on the morning the law went, and stopped. It looks like a curtain of glass beads that somebody forgot to hang a room behind.'),
    curtainFirst: S('There it is: the standing rain. Not falling. Standing. A mile of it, like a curtain, and through it, black on the grey, the viaduct on its forty arches.'),
    express: S('The Inland Express: a long dark car of green-lacquered wood and brass with the Tramway Company\'s crest on its flank, lit all down its side. The light in the lamps has stood still since the morning of 398, the oil unburned.'),
    passengers: S('They are sitting in their seats. They have their hats on. A woman has a child on her knee. A man is half-way out of his seat with his hand up to the luggage rack. Nobody moves, because nothing in them moves. They are all looking out of the windows at the rain.'),
    notLooking: S('It\'s the Valley. They\'re not looking at you.'),
    viaduct: S('The viaduct: forty grey arches marching across the Valley floor, each one a hundred and forty feet high at the crown and eighty wide between the piers.'),
    parapet: S('The parapet. A hundred and forty feet below, the Valley floor, green, and nothing on it moving.'),
    embankment: S('The embankment at the north end of the viaduct, where the Tramway comes off the last arch onto the solid ground of the Valley\'s wall.'),
    river: S('A little river down there, which has stood still for twenty-one years in a long silver ribbon with its ripples on it like a drawing of a river.'),
    railsLook: S('The rails, rust-red. Nothing has run on them since 398. Grass stands between the sleepers, and does not move in the wind.'),
    railsNorth: S('North of the gate the rails are bright on top: the Tramway still runs up to Hob\'s Cutting from the Reach. Only the Valley stretch is dead.'),
    gate: S('The old Tramway gate at Hob\'s Cutting, shut across the line and chained. The notice on it has been painted over three times and is still legible.'),
    wicket: S('A wicket beside the gate, for the platelayers once. It stands open. Nobody has thought it worth shutting.'),
    headwall: S('Eleven miles off, the head-wall at the west end, where the spire-root stands, and the Saddle beyond it.'),
    spark: S('On the head-wall\'s crest, a single spark of cold blue light, where the spire-root stands.'),
    depot: S('The Justiciary depot at Hob\'s Cutting: a stone barrack with a slate roof, a yard, a pump, and the Arbiterium\'s scales over the door.'),
    yard: S('The depot\'s yard, swept. Somebody keeps it like a parade ground.'),
    pump: S('An iron pump and a trough.'),
    sleepers: S('Spare sleepers, stacked and tarred, for a line nobody will ever relay.'),
    handcart: S('A platelayers\' handcart on its own short rails, chained to a post. It has not moved since 398 either, though that is only for want of anywhere to go.'),
    roadNorth: S('The Tramway road goes on north through the cutting toward the Reach. Not today.'),
    foothills: S('The path back up into the foothills of the Heights.'),
    stones: S('Loose ballast at the edge of the trackbed. Take a stone'),
    tookStone: S('You take a stone from the ballast. It is cold, and only a stone.'),
    // the Valley's law, met
    nobodyHurries: S('Past the gate you find yourself walking slowly. Nobody hurries in the Valley.'),
    creep: S('You are going a little faster than you meant to, and you did not do it. Stop, and let it bleed away.'),
    creepStop: S('You stand still, and it stops.'),
    met: S('The rain is cold. That is the first thing. It is not falling, but met: the standing drops burst on you like walking into a fine wet net hung across a lane.'),
    spark1: S('A drop that burst on your sleeve runs down it faster than water should, faster still, and goes off the edge into the air like a struck spark, with a tiny thin whine. You do not hear it hit anything.'),
    stop: S('Beyond here the drops stand as thick as a hedge, and everything that touches them goes on. You go no further.'),
    stopAgain: S('The standing rain. You go no further.'),
    thrown: S('The stone goes out and down, and lands, and does not stop. It rolls out across the Valley floor, getting faster, and draws a line of dust behind it.'),
    thrownAir: S('The stone goes out into the air and does not come down where it should. It goes on, faster, out over the Valley.'),
    thrownRain: S('The stone goes into the standing rain, and every drop it touches bursts and runs and goes, so that it draws a line of white through the curtain like a needle drawn through wet silk.'),
    hole: S('A hole appears in the far wall.'),
    heard: S('And a long way after, you hear it.'),
    noticeSays: S('Do not throw anything. Do not stand in front of anything you have thrown.'),
    throwHint: S('(O: throw a stone. The notice says not to.)'),
    noTravel: S('The Valley is a long way from anywhere you could travel to from here.'),
    noSong: S('You do not sing in the Valley. Nobody would know where the note went, or when it would arrive.'),
    // the depot
    trooper: S('A Justiciary trooper'),
    trooperDesc: S('Black coat, silver at the collar, a long-barrelled carbine with the bayonet folded back along the stock.'),
    trooperLines: [
      S('He looks at you, and at the notice, and at you. "Read it," he says. "Everybody reads it. Then they go and stand on the bridge and look at the car, and come back."'),
      S('"The gate stays shut. The wicket stays open. Nobody\'s ever been daft enough to go down past the rain, and if they have, they didn\'t come back to tell me about it."'),
      S('"Don\'t throw anything. I mean it. We had a carter kick a stone off the bank in my first month. It went through a wagon in the yard at Fenwick Halt, a fortnight later." He thinks about it. "They said it was a fortnight."'),
      S('"The car? It\'s been there since before I was born. Sergeant says it\'s been there since before he was born, and he\'s fifty. Look all you like. Don\'t wave."'),
    ],
    sleeper: S('A trooper asleep on his cot in his shirt, his boots in a pair under it.'),
    rack: S('A rack of long-barrelled carbines, oiled, the bayonets folded back along the stocks. A chain through every trigger-guard, and a padlock.'),
    roster: S('The duty board: three columns, the gate, the table and the cots, and the names moved down one every eight hours in a careful hand.'),
    coats: S('Black coats on pegs, silver at the collar.'),
    scales: S('Over the door, the Arbiterium\'s scales, cut in the lintel.'),
    toYard: S('Out to the yard'),
    toDepot: S('The depot'),
    leaveQ: S('Go back up into the foothills, and leave the Valley as it is?'),
    leaveYes: S('Go back up.'),
    leaveNo: S('Not yet.'),
    leaveIt: S('Leave it.'),
    result: S('You came down off the Combe and walked the old trackbed to the standing rain, and the Express stood there with its lamps lit, and nobody in it moved. Then you went back up into the foothills.'),
    resultThrew: S('You came down off the Combe and walked the old trackbed to the standing rain. You threw a stone, which is going still.'),
    lRain: S('The standing rain'), lCar: S('The Inland Express'), lParapet: S('The parapet'), lViaduct: S('The viaduct'), lRiver: S('The river, far below'),
    lRails: S('The rails'), lGate: S('The old Tramway gate'), lWicket: S('The wicket'), lEmbankment: S('The embankment'), lRoadNorth: S('The road north'),
    lFoothills: S('Back up into the foothills'), lPump: S('A pump'), lSleepers: S('Spare sleepers'), lHandcart: S('A handcart'), lScales: S('The Arbiterium\'s scales'),
    lRoster: S('The duty board'), lRack: S('The carbine rack'), lCoats: S('Coats on pegs'), lSleeper: S('A trooper, asleep'),
    optLabel: S('The Valley of Velocity '),
    optSmall: S('(an extra: the forty arches, the Express and the standing rain)'),
  };
  // what is the book's (the notice, the arrival, the curtain, the car, the passengers, the viaduct, the river, the drop):
  // everything else is [PROPOSED]
  const CANON = ['notice', 'notWide', 'combe', 'rails', 'curtain', 'express', 'passengers', 'notLooking', 'viaduct', 'embankment', 'river', 'met', 'spark1', 'thrownRain', 'hole', 'heard', 'headwall', 'spark'];

  // ================================================================ the shape of the country (heights in game units: deck = 0)
  // A cell is about 9.7 ft; a height unit is about 6 ft (people are one unit tall).
  const XV = 24.5;                     // the line's centre
  const DECK = 0;
  const AB_N = 64, C0 = 74, PITCH = 10, NARCH = 40, PH = 0.9;   // the north abutment's face, the piers' pitch, the pier's half-thickness
  const CK = (k) => C0 + k * PITCH;    // pier k's centre (k 0 and 40 are the abutments' faces)
  const AB_S = CK(NARCH) + 10;         // the south abutment's far face
  const RC = 4.1, RZ = 6.63;           // the arch's radius in cells (eighty feet between the piers) and in height units
  const CROWN = -1.67, SPRING = CROWN - RZ;   // a hundred and forty feet over the floor at the crown
  const VX0 = 22.6, VX1 = 26.4;        // the viaduct's outer faces
  const PAR = 0.22, PARH = 0.52;       // the parapets
  const TRACKS = [23.75, 25.25], GAUGE = 0.48;
  const CAR = { x: TRACKS[0], y0: 258.6, y1: 266.4 };      // the Express, on the west road, its north end out of the rain
  const EDGE = 262;                    // the curtain's north face at the deck, by the line
  const STOP_Y = 261.0;                // as far as anyone goes
  const GATE_Y = 50;
  const YARD = { x0: 28.5, y0: 34, x1: 43, y1: 48.6 };
  const DEPOT_B = { x0: 34, y0: 37, x1: 39, y1: 41, top: 2.2 };   // the barrack's cells (inclusive) and its wall top
  const PATH = [[108.5, 262], [102, 240], [103, 205], [104.5, 172], [102, 140], [98, 110], [94.5, 86], [88.5, 67], [77, 57], [63, 50.5], [51, 46.5], [43, 44]];
  const SPAWN = { x: 101.6, y: 233.5, dir: 2.82 };
  const RIVER = [[-3200, 520], [-2200, 430], [-1400, 300], [-700, 200], [-300, 150], [-120, 118], [-72, 126], [-48, 160], [-42, 205], [-44, 250], [-32, 300], [-8, 345], [24.5, 369], [52, 372], [80, 366], [100, 360], [135, 352], [200, 340]];
  const SPIRE = { x: -5960, y: 270 };

  // the valley's cross-section along its length: [x, yN (north foot), yS (south foot), hN, hS (wall heights over the floor), eN, eS (their extent)]
  const PROF = [
    [400, 98, 448, 28, 30, 48, 40], [24, 98, 448, 28, 30, 48, 40], [-300, 60, 500, 36, 40, 70, 70], [-1200, -150, 700, 60, 70, 160, 170],
    [-2600, -260, 820, 80, 90, 220, 240], [-4200, -150, 700, 90, 95, 200, 200], [-5600, 150, 420, 95, 100, 150, 150], [-7000, 200, 360, 100, 100, 150, 150],
  ];
  const prof = (x) => {
    let i = 0; while (i < PROF.length - 2 && x < PROF[i + 1][0]) i++;
    const a = PROF[i], b = PROF[i + 1], t = smooth(a[0], b[0], x) * 0 + clamp((a[0] - x) / (a[0] - b[0]), 0, 1), k = t * t * (3 - 2 * t);
    return { yN: mix(a[1], b[1], k), yS: mix(a[2], b[2], k), hN: mix(a[3], b[3], k), hS: mix(a[4], b[4], k), eN: mix(a[5], b[5], k), eS: mix(a[6], b[6], k) };
  };
  const floorZ = (x) => -25 + clamp((24 - x) / 600, 0, 10);
  const wallShape = (d) => (d < 1 ? d * d * (3 - 2 * d) * 0.82 + d * 0.18 : 1 + (d - 1) * 0.06);
  // the Combe: its crest's line and height, north to south
  const CREST = [[40, 86, 4], [55, 90, 5.5], [80, 95, 14], [120, 101, 30], [160, 104, 40], [240, 105, 42], [320, 104, 38], [352, 101, 18], [372, 100, 14], [420, 98, 36], [520, 100, 40]];
  function crest(y) {
    if (y <= CREST[0][0]) return [CREST[0][1], CREST[0][2]];
    for (let i = 0; i < CREST.length - 1; i++) { const a = CREST[i], b = CREST[i + 1]; if (y <= b[0]) { const t = (y - a[0]) / (b[0] - a[0]), k = t * t * (3 - 2 * t); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; } }
    const l = CREST[CREST.length - 1]; return [l[1], l[2]];
  }
  function combe(x, y) {
    if (y < 30) return -1e9;
    const [xc, ch] = crest(y), dx = x - xc, r = 3, d = Math.sqrt(dx * dx + r * r) - r;
    let z = ch - (dx < 0 ? 1.55 : 0.45) * d;
    if (dx > 0) z += Math.max(0, x - 135) * 0.5;                  // the foothills beyond, rising again
    z += (fbm(x * 0.05, y * 0.05, 31) - 0.5) * 3.2;
    // gullies down its flanks, and outcrops
    const gr = 1 - Math.abs(2 * vn(x * 0.03, y * 0.11, 33) - 1);
    z -= 4.5 * gr * gr * gr * smooth(2, 12, d) + (vn(x * 0.13, y * 0.13, 35) > 0.7 ? 1.2 : 0) * smooth(4, 10, d);
    return z * smooth(30, 52, y) + -40 * (1 - smooth(30, 52, y));
  }
  // the land as it lies, before the line was built through it
  function natural(x, y) {
    const P = prof(x), f = floorZ(x);
    let z = f + (fbm(x * 0.02, y * 0.02, 3) - 0.5) * 1.2;
    const dn = (P.yN - y) / P.eN, ds = (y - P.yS) / P.eS;
    const rock = (fbm(x * 0.06, y * 0.06, 11) - 0.5);
    if (dn > 0) z += P.hN * wallShape(dn) + rock * 4 * smooth(0, 0.6, dn) * smooth(1.6, 0.9, dn);
    if (ds > 0) z += P.hS * wallShape(ds) + rock * 4 * smooth(0, 0.6, ds) * smooth(1.6, 0.9, ds);
    // the country over the rims is not flat: spurs and hills, rising in the west toward the head
    const over = Math.max(smooth(0.35, 1.3, dn), smooth(0.35, 1.3, ds)), far = smooth(-200, -1400, x);
    z += over * ((fbm(x * 0.0045, y * 0.0045, 17) - 0.42) * 70 * far + (fbm(x * 0.02, y * 0.02, 19) - 0.5) * 10);
    // the shoulder of the north rim that Hob's Cutting goes through
    z += 6.2 * Math.exp(-Math.pow((y - 24) / 14, 2)) * smooth(-90, -40, x) * smooth(120, 70, x) * smooth(1.4, 0.5, -dn * 0);
    // the head-wall at the west end, and the Saddle beyond it
    if (x < -5700) z += 100 * smooth(-5700, -5980, x) - 30 * smooth(-6050, -6300, x);
    return Math.max(z, combe(x, y));
  }
  // the line through it: the cutting, the embankment; the yard; the path
  function pathInfo(x, y) {
    let best = 1e9, bs = 0, bz = 0, acc = 0;
    for (let i = 0; i < PATH.length - 1; i++) {
      const a = PATH[i], b = PATH[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], L = Math.hypot(vx, vy);
      const t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (L * L), 0, 1), px = a[0] + vx * t, py = a[1] + vy * t, d = Math.hypot(x - px, y - py);
      if (d < best) { best = d; bs = acc + t * L; bz = i + t; }
      acc += L;
    }
    return { d: best, s: bs, seg: bz, len: acc };
  }
  let PATH_LEN = 0, PATH_Z = null;     // the path's own height along it, smoothed once
  function pathZ(s) {
    if (!PATH_Z) {
      PATH_LEN = pathInfo(PATH[0][0], PATH[0][1]).len;
      const n = Math.ceil(PATH_LEN), raw = new Float32Array(n + 1);
      // walk the polyline
      let acc = 0, i = 0;
      for (let k = 0; k <= n; k++) {
        while (i < PATH.length - 2 && k > acc + Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1])) { acc += Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); i++; }
        const a = PATH[i], b = PATH[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = clamp((k - acc) / L, 0, 1);
        raw[k] = natural(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
      }
      PATH_Z = new Float32Array(n + 1);
      for (let k = 0; k <= n; k++) { let s2 = 0, w2 = 0; for (let j = -6; j <= 6; j++) { const q = clamp(k + j, 0, n), w = 7 - Math.abs(j); s2 += raw[q] * w; w2 += w; } PATH_Z[k] = s2 / w2; }
      // the last stretch comes down to the yard
      for (let k = 0; k <= n; k++) PATH_Z[k] = mix(PATH_Z[k], 0, smooth(PATH_LEN - 28, PATH_LEN - 2, k));
    }
    const k = clamp(s, 0, PATH_Z.length - 1), k0 = Math.floor(k), k1 = Math.min(PATH_Z.length - 1, k0 + 1);
    return mix(PATH_Z[k0], PATH_Z[k1], k - k0);
  }
  function T(x, y) {
    let z = natural(x, y);
    const dx = Math.abs(x - XV);
    // the line: Hob's Cutting through the rim, then the embankment out to the north abutment
    if (y < AB_N + 0.5) {
      const w = 3.5, k = smooth(AB_N + 0.5, AB_N - 1.5, y) * smooth(-40, -1, y);
      let zl = z;
      if (dx <= w) zl = DECK;
      else if (z > DECK) zl = Math.min(z, DECK + (dx - w) * 3.0);
      else zl = Math.max(z, DECK - (dx - w) * 1.1);
      z = mix(z, zl, k);
    }
    // the yard, cut level into the rim, with banks
    {
      const ex = Math.max(YARD.x0 - x, 0, x - YARD.x1), ey = Math.max(YARD.y0 - y, 0, y - YARD.y1), e = Math.hypot(ex, ey);
      if (e < 4) z = mix(0, z, smooth(0, 4, e));
    }
    // the path along the Combe and the rim road
    if (x > 38 && y > 36) {
      const P = pathInfo(x, y);
      if (P.d < 3.4) z = mix(pathZ(P.s), z, smooth(1.5, 3.4, P.d));
    }
    // the river's bed: a shallow channel
    const rd = riverDist(x, y);
    if (rd < 4) z -= 0.55 * smooth(4, 1.2, rd);
    return z;
  }
  // the river's course, meandering between the book's points; and a bucket index so asking where it is stays cheap
  const RPTS = (() => {
    const out = []; let along = 0;
    for (let i = 0; i < RIVER.length - 1; i++) {
      const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), st = Math.abs(a[0]) < 500 ? 3 : 24, n = Math.max(1, Math.ceil(L / st));
      const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      for (let k = 0; k < n; k++) {
        const t = k / n, s2 = along + t * L, pin = Math.min(1, Math.min(Math.hypot(a[0] + (b[0] - a[0]) * t - 24.5, a[1] + (b[1] - a[1]) * t - 369) / 30, 1));   // straight under the arch
        const off = (Math.sin(s2 * 0.045) * 6 + Math.sin(s2 * 0.11 + 1.3) * 2.2) * pin * (Math.abs(a[0]) < 500 ? 1 : 3);
        out.push([a[0] + (b[0] - a[0]) * t - ty * off, a[1] + (b[1] - a[1]) * t + tx * off]);
      }
      along += L;
    }
    out.push(RIVER[RIVER.length - 1]);
    return out;
  })();
  const RB = 32, RBK = new Map();
  for (let i = 0; i < RPTS.length - 1; i++) {
    const a = RPTS[i], b = RPTS[i + 1];
    for (let bx = Math.floor((Math.min(a[0], b[0]) - 6) / RB); bx <= Math.floor((Math.max(a[0], b[0]) + 6) / RB); bx++) for (let by = Math.floor((Math.min(a[1], b[1]) - 6) / RB); by <= Math.floor((Math.max(a[1], b[1]) + 6) / RB); by++) { const k = bx * 100003 + by; let l = RBK.get(k); if (!l) RBK.set(k, l = []); l.push(i); }
  }
  function riverDist(x, y) {
    const l = RBK.get(Math.floor(x / RB) * 100003 + Math.floor(y / RB)); if (!l) return 1e9;
    let best = 1e9;
    for (const i of l) {
      const a = RPTS[i], b = RPTS[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1, t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / L2, 0, 1);
      const d = Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t); if (d < best) best = d;
    }
    return best;
  }
  // the ground as the 3D view draws it: the map's cells, then rings of coarser grids round it
  // (the 3D view keeps the map's own fine ground only in 6-cell blocks near where you can walk; ring 0 covers the rest
  // of the map and round it at 6 cells, ring 1 at 30, ring 2 at 120: each meets the next on a common grid)
  const KB6 = 6, BW = Math.ceil(W / KB6), BH = Math.ceil(H / KB6);
  let KEEP = null;
  const keptBlock = (bx, by) => !!(KEEP && bx >= 0 && by >= 0 && bx < BW && by < BH && KEEP[by * BW + bx]);
  const keptCell = (cx, cy) => keptBlock(Math.floor(cx / KB6), Math.floor(cy / KB6));
  const RINGS = [[-156, -156, 324, 654, 6], [-1116, -696, 924, 1584, 30], [-6636, -1896, 2364, 2664, 120]];
  function surfAt(x, y) {
    const rects = (x >= 0 && y >= 0 && x < W && y < H && keptCell(x, y) ? [[0, 0, W, H, 1]] : []).concat(RINGS);
    for (const [x0, y0, x1, y1, st] of rects) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
      const gx = (x - x0) / st, gy = (y - y0) / st, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, X = x0 + ix * st, Y = y0 + iy * st;
      return { z: mix(mix(T(X, Y), T(X + st, Y), fx), mix(T(X, Y + st), T(X + st, Y + st), fx), fy), st };
    }
    return { z: T(x, y), st: 50 };
  }
  const isViaductCell = (cx, cy) => cx >= 22 && cx <= 26 && cy >= AB_N;
  const valleyZone = (x, y) => y > GATE_Y + 0.9 && x > 20 && x < 29;    // past the gate: the Valley's law

  // ================================================================ the walk mask
  let MASK = null;
  function buildMask() {
    const m = new Uint8Array(W * H);
    const set = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 1; };
    set(22, 1, 27, GATE_Y - 1);           // Hob's Cutting, north of the gate
    set(27, GATE_Y, 27, GATE_Y);          // the wicket
    set(22, GATE_Y + 1, 27, AB_N - 1);    // the embankment's top
    set(23, AB_N, 25, Math.floor(STOP_Y)); // the trackbed on the viaduct, to the rain
    set(Math.ceil(YARD.x0), Math.ceil(YARD.y0) + 1, Math.floor(YARD.x1) - 1, Math.floor(YARD.y1) - 1);
    for (let y = DEPOT_B.y0; y <= DEPOT_B.y1; y++) for (let x = DEPOT_B.x0; x <= DEPOT_B.x1; x++) m[y * W + x] = 0;
    set(28, 36, 29, 47);                  // the yard opens onto the cutting
    for (let y = 30; y < H; y++) for (let x = 36; x < W; x++) if (pathInfo(x + 0.5, y + 0.5).d <= 1.35) m[y * W + x] = 1;
    MASK = m;
    // the blocks the 3D view keeps fine: where you can walk (not the trackbed over the arches: its ground is the floor
    // far below), two cells round it, in whole 6-cell blocks
    KEEP = new Uint8Array(BW * BH);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m[y * W + x] || (y >= AB_N && x >= 22 && x <= 26)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) KEEP[Math.floor(yy / KB6) * BW + Math.floor(xx / KB6)] = 1; }
    }
    return m;
  }
  const maskAt = (x, y) => { const cx = Math.floor(x), cy = Math.floor(y); if (!MASK || cx < 0 || cy < 0 || cx >= W || cy >= H) return false; if (MASK[cy * W + cx] !== 1) return false; if (cy >= Math.floor(STOP_Y) && y > STOP_Y) return false; return true; };
  const inCar = (x, y) => x > CAR.x - 0.72 && x < CAR.x + 0.72 && y > CAR.y0 - 0.25 && y < CAR.y1 + 0.25;
  const walkOk = (x, y) => { const r = 0.2; if (inCar(x, y)) return false; return maskAt(x - r, y - r) && maskAt(x + r, y - r) && maskAt(x - r, y + r) && maskAt(x + r, y + r); };

  // ================================================================ textures and pictures (painted once)
  function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x, w, h); return x; }
  const u32 = (x, w, h) => new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0));
  function texPx(name, fn) {
    if (typeof Engine === 'undefined' || !Engine.addTexture || (Engine.textures && Engine.textures[name])) return;
    const d = new Uint32Array(64 * 64);
    const px = (i, j, r, g, b) => { d[(j & 63) * 64 + (i & 63)] = (255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0); };
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) fn(i, j, px);
    try { Engine.addTexture(name, d); } catch (e) { warnOnce('tex ' + name, e); }
  }
  // a tile that wraps: noise on a torus of 64
  const tn = (i, j, f, s) => { const a = (i / 64) * TAU, b = (j / 64) * TAU; return vn(Math.cos(a) * f + 50, Math.sin(a) * f + Math.cos(b) * f * 0.7 + 50, s) * 0.6 + vn(Math.sin(b) * f + 70, Math.cos(a) * f * 0.5 + 20, s + 3) * 0.4; };
  function paintTextures() {
    // the valley floor's turf, green and pleasant-looking at a distance
    texPx('t_p180_grass', (i, j, px) => { const n = tn(i, j, 3, 1), m = hh(i, j, 5); let r = 74 + n * 30, g = 104 + n * 36, b = 46 + n * 14; if (m > 0.93) { r += 26; g += 30; b += 6; } else if (m < 0.06) { r -= 16; g -= 14; b -= 8; } px(i, j, r, g, b); });
    // the floor where nothing has grazed for twenty-one years: longer, paler, seeded heads standing still
    texPx('t_p180_grassv', (i, j, px) => { const n = tn(i, j, 4, 2), m = hh(i, j, 6), st = hh(i, j >> 2, 9); let r = 92 + n * 34, g = 116 + n * 30, b = 52 + n * 14; if (st > 0.86 && (j & 3) < 3) { r += 40; g += 34; b += 12; } if (m < 0.05) { r -= 20; g -= 18; } px(i, j, r, g, b); });
    texPx('t_p180_turf', (i, j, px) => { const n = tn(i, j, 3, 7), m = hh(i, j, 8); let r = 88 + n * 26, g = 98 + n * 28, b = 58 + n * 12; if (m > 0.9) { r += 30; g += 10; b += 30; } px(i, j, r, g, b); });   // the Combe: turf and heather
    texPx('t_p180_rock', (i, j, px) => { const n = tn(i, j, 4, 12), c = tn(i, j, 9, 14), m = hh(i >> 1, j >> 1, 15), str = Math.sin((j + n * 9) * 0.55) > 0.82 ? -30 : 0; let v = 92 + n * 52 + (c - 0.5) * 44 + str; if (m < 0.1) v -= 34; else if (m > 0.95) v += 26; const moss = tn(i, j, 3, 16) > 0.62; px(i, j, v + 4 - (moss ? 20 : 0), v + 2 + (moss ? 6 : 0), v - 6 - (moss ? 24 : 0)); });
    texPx('t_p180_earth', (i, j, px) => { const n = tn(i, j, 4, 22), m = hh(i, j, 23); let r = 112 + n * 26, g = 96 + n * 22, b = 70 + n * 16; if (m > 0.92) { r += 30; g += 28; b += 24; } px(i, j, r, g, b); });   // the trodden path
    texPx('t_p180_flags', (i, j, px) => { const k = ((i >> 4) + (j >> 4)) & 1, n = tn(i, j, 5, 30), e = (i & 15) === 0 || (j & 15) === 0; let v = 108 + n * 26 + k * 6; if (e) v -= 34; px(i, j, v, v - 2, v - 6); });
    // the trackbed: ballast and sleepers across the line (a sleeper every two and a half feet); north of the gate, kept;
    // on the dead stretch, grass between the sleepers
    const bed = (name, dead) => texPx(name, (i, j, px) => {
      const b = hh(i >> 1, j >> 1, 41), sl = (j % 16) >= 3 && (j % 16) <= 8;
      let r = 96 + b * 40, g = 92 + b * 36, bl = 86 + b * 32;
      if (sl) { const w = tn(i, j, 6, 43); r = 74 + w * 20; g = 58 + w * 14; bl = 42 + w * 10; if ((i % 21) === 0) { r -= 18; g -= 16; bl -= 14; } }
      else if (dead && hh(i, j, 47) > 0.62) { const gg = hh(i, j, 49); r = 88 + gg * 30; g = 112 + gg * 30; bl = 48; }
      px(i, j, r, g, bl);
    });
    bed('t_p180_ballast', false); bed('t_p180_ballastv', true);
    // grey stone for the viaduct: coursed ashlar (a course every two feet), the arch's voussoirs, the soffit
    texPx('t_p180_ashlar', (i, j, px) => { const row = j >> 3, off = (row & 1) * 16, col = ((i + off) >> 5), e = (j & 7) === 0 || ((i + off) & 31) === 0; const n = tn(i, j, 6, 61 + row), s = hh(col, row, 63); let v = 128 + n * 26 + (s - 0.5) * 22; if (e) v -= 36; const st = vn(i * 0.12, j * 0.03, 67); if (st > 0.66) v -= (st - 0.66) * 70; px(i, j, v + 2, v + 2, v + 4); });
    texPx('t_p180_vous', (i, j, px) => { const col = i >> 3, e = (i & 7) === 0, n = tn(i, j, 6, 71), s = hh(col, 0, 73); let v = 116 + n * 24 + (s - 0.5) * 26; if (e) v -= 34; px(i, j, v, v, v + 3); });
    texPx('t_p180_soffit', (i, j, px) => { const row = j >> 3, off = (row & 1) * 16, e = (j & 7) === 0 || ((i + off) & 31) === 0, n = tn(i, j, 6, 81); let v = 92 + n * 22; if (e) v -= 26; const wet = vn(i * 0.06, j * 0.2, 83); if (wet > 0.6) v -= 18; px(i, j, v, v + 2, v + 4); });
    texPx('t_p180_cope', (i, j, px) => { const n = tn(i, j, 5, 91), e = (i & 31) === 0; let v = 146 + n * 22; if (e) v -= 40; const l = hh(i >> 1, j >> 1, 93); if (l > 0.988) px(i, j, 176, 160, 104); else px(i, j, v, v, v + 2); });
    texPx('t_p180_rail', (i, j, px) => { const n = tn(i, j, 8, 101), r = hh(i, j, 103); px(i, j, 72 + n * 34 + r * 16, 46 + n * 16, 34 + n * 10); });
    texPx('t_p180_railb', (i, j, px) => { const n = tn(i, j, 8, 105); if (j < 16) px(i, j, 168 + n * 30, 170 + n * 30, 176 + n * 30); else px(i, j, 92 + n * 24, 60 + n * 16, 42 + n * 10); });
    // the river standing still: silver, with its ripples drawn on it
    texPx('t_p180_river', (i, j, px) => { const a = (j + Math.sin(i / 64 * TAU * 2) * 3 + Math.sin(i / 64 * TAU) * 2) % 16, line = a < 1.6 ? 1 : a < 3 ? 0.45 : 0; const n = tn(i, j, 4, 111); const v = 176 + n * 26 + line * 60; px(i, j, v - 6, v + 4, v + 16); });
    texPx('t_p180_wall', (i, j, px) => { const row = j >> 4, off = (row & 1) * 12, e = (j & 15) === 0 || ((i + off) % 24) === 0, n = tn(i, j, 5, 121); let v = 104 + n * 24 + (hh((i + off) / 24 | 0, row, 123) - 0.5) * 20; if (e) v -= 30; px(i, j, v + 6, v + 2, v - 2); });
    texPx('t_p180_wallw', (i, j, px) => { const row = j >> 4, off = (row & 1) * 12, e = (j & 15) === 0 || ((i + off) % 24) === 0, n = tn(i, j, 5, 121); let v = 104 + n * 24; if (e) v -= 30; let r = v + 6, g = v + 2, b = v - 2; if (i >= 22 && i < 42 && j >= 18 && j < 44) { const fr = i < 24 || i >= 40 || j < 20 || j >= 42 || i === 31 || i === 32 || j === 30; if (fr) { r = 58; g = 50; b = 42; } else { r = 40; g = 46; b = 54; } } px(i, j, r, g, b); });
    texPx('t_p180_slate', (i, j, px) => { const row = j >> 3, off = (row & 1) * 6, e = (j & 7) === 0 || ((i + off) % 12) === 0, n = tn(i, j, 5, 131); let v = 58 + n * 18; if (e) v -= 18; px(i, j, v, v + 4, v + 12); });
    texPx('t_p180_gateblk', (i, j, px) => { const p = (i >> 3) & 1, n = tn(i, j, 6, 141); const v = 60 + n * 20 + p * 6; px(i, j, v - 6, v + 6, v - 4); });   // the gate as the classic view sees it
    // a viaduct cell's side, for the classic view (the 3D view drops it and builds the arches)
    texPx('t_p180_vside', (i, j, px) => { const row = j >> 3, off = (row & 1) * 16, e = (j & 7) === 0 || ((i + off) & 31) === 0, n = tn(i, j, 6, 151); let v = 120 + n * 24; if (e) v -= 34; px(i, j, v, v, v + 3); });
    texPx('t_p180_leaf', (i, j, px) => { const n = tn(i, j, 6, 171), c = hh(i >> 1, j >> 1, 173); let r = 44 + n * 30, g = 70 + n * 36, b = 32 + n * 12; if (c > 0.86) { r += 34; g += 34; b += 10; } else if (c < 0.12) { r -= 16; g -= 18; b -= 8; } px(i, j, r, g, b); });
    texPx('t_p180_leafa', (i, j, px) => { const n = tn(i, j, 6, 175), c = hh(i >> 1, j >> 1, 177); let r = 92 + n * 40, g = 84 + n * 30, b = 34 + n * 12; if (c > 0.86) { r += 40; g += 20; } else if (c < 0.12) { r -= 20; g -= 20; } px(i, j, r, g, b); });   // the first of the autumn in them
    texPx('t_p180_bark', (i, j, px) => { const n = tn(i, j, 10, 179); const v = 44 + n * 26; px(i, j, v + 8, v + 2, v - 4); });
    // the default floor: grass for the classic view; the 3D view drops whatever uses it (the apron past the map's edges)
    texPx('t_p180_void', (i, j, px) => { const n = tn(i, j, 3, 161); px(i, j, 78 + n * 26, 104 + n * 30, 50 + n * 12); });
  }
  // people: Justiciary troopers ("Black coats. Silver at the collar." Book Three, Part Two, 27), from the townsfolk's paintings
  function spriteCanvas(name) {
    const sp = typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[name]; if (!sp || !sp.data) return null;
    const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(sp.data.buffer.slice(0)), sp.w, sp.h), 0, 0);
    return c;
  }
  function paintTrooper(name, base, variant) {
    if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites || Engine.sprites[name]) return !!(Engine.sprites && Engine.sprites[name]);
    const s = spriteCanvas(base); if (!s) return false;
    const w = s.width, h = s.height, x = s.getContext('2d', { willReadFrequently: true }), id = x.getImageData(0, 0, w, h), d = id.data;
    const neck = h * 0.29, collar = h * 0.325, belt0 = h * 0.56, belt1 = h * 0.585, legs = h * 0.66;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      const py = ((i >> 2) / w) | 0; if (py < neck) continue;
      const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      let o;
      if (py < collar) o = [150 + l * 0.35, 154 + l * 0.35, 162 + l * 0.35];            // silver at the collar
      else if (py >= belt0 && py < belt1) o = [40 + l * 0.2, 36 + l * 0.2, 34 + l * 0.2];  // a black belt
      else if (py >= legs) o = [30 + l * 0.18, 30 + l * 0.18, 34 + l * 0.2];             // dark breeches
      else { const k = variant ? 0.2 : 0.24; o = [22 + l * k, 22 + l * k, 26 + l * (k + 0.02)]; }   // the black coat
      d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
    }
    x.putImageData(id, 0, 0);
    const src = Engine.sprites[base], data = new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0));
    try { if (typeof FACES124 !== 'undefined' && FACES124.skin) FACES124.skin(src, data, name); } catch (e) { /* the painting's own face */ }
    Engine.addSprite(name, Object.assign({}, src, { data }));
    return true;
  }
  function paintSprites() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites) return;
    const add = (name, w, h, hs, fn, glow) => {
      if (Engine.sprites[name]) return;
      const x = canvas(w, h, fn);
      Engine.addSprite(name, { w, h, hs, cx: 0.5, dy: 0, data: u32(x, w, h) });
      if (glow && Engine.setEmissive) { const p = x.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) mask[i] = glow(p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]) ? 1 : 0; Engine.setEmissive(name, mask); }
    };
    add('p180_mark', 8, 8, 1, () => { /* nothing to see: a place to look at and use */ });
    add('p180_stone', 24, 12, 0.14, (x) => { for (const [cx, cy, r, v] of [[6, 8, 4, 120], [14, 9, 3, 104], [19, 8, 3.5, 132]]) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 1.6 <= r * r) { const k = v - j * 8 - i * 3; x.fillStyle = `rgb(${k},${k - 2},${k - 6})`; x.fillRect(cx + i, cy + j, 1, 1); } } });
    // the classic view's pictures: the car side-on, the rain as a veil, the notice
    add('p180_car', 160, 64, 2.0, (x) => {
      x.fillStyle = '#16301f'; x.fillRect(2, 14, 156, 36); x.fillStyle = '#0e1a12'; x.fillRect(4, 8, 152, 7);
      x.fillStyle = '#b8954a'; x.fillRect(2, 14, 156, 2); x.fillRect(2, 40, 156, 1); x.fillRect(2, 49, 156, 1);
      for (let k = 0; k < 11; k++) { x.fillStyle = '#5a3c18'; x.fillRect(9 + k * 13.6, 19, 10, 15); x.fillStyle = '#f6d58a'; x.fillRect(10 + k * 13.6, 20, 8, 13); x.fillStyle = '#2a1c10'; x.fillRect(12 + k * 13.6, 24, 4, 9); x.fillStyle = '#16120e'; x.fillRect(12 + k * 13.6, 22, 4, 2); }
      x.fillStyle = '#c8a24e'; x.beginPath(); x.arc(80, 44, 4, 0, TAU); x.fill();
      x.fillStyle = '#121212'; for (const cx of [26, 40, 120, 134]) { x.beginPath(); x.arc(cx, 55, 6, 0, TAU); x.fill(); }
    }, (r, g, b, a) => a > 200 && r > 220 && g > 190);
    add('p180_veil', 64, 160, 10, (x) => { for (let j = 0; j < 160; j++) for (let i = 0; i < 64; i++) { const h = hh(i, j, 171); if (h > 0.86) { x.fillStyle = h > 0.97 ? 'rgba(240,244,250,0.95)' : 'rgba(190,198,210,0.7)'; x.fillRect(i, j, 1, 1); } } });
    add('p180_noticesp', 96, 48, 0.85, (x) => { x.fillStyle = '#2c3a2c'; x.fillRect(0, 0, 96, 48); x.fillStyle = '#e8e2d0'; x.font = 'bold 9px serif'; x.fillText('VELOCITY CORDON', 6, 12, 86); x.font = '5px serif'; ['In the Valley, what is still stays still,', 'and what is moving goes on getting faster.', 'Do not throw anything. Do not stand in', 'front of anything you have thrown. Do not fire.'].forEach((t, k) => x.fillText(t, 4, 21 + k * 7, 90)); });   // maxWidth: kept on the sign, in French too (test/paint185)
    for (const [n, b, v] of [['p180_tr_a', 'townsman', 0], ['p180_tr_b', 'townsman', 1]]) paintTrooper(n, b, v);
  }

  // ================================================================ the maps
  const FLOORS = ['t_p180_void', 't_p180_grass', 't_p180_grassv', 't_p180_turf', 't_p180_rock', 't_p180_earth', 't_p180_flags', 't_p180_ballast', 't_p180_ballastv', 't_p180_river'];
  const FI = {}; FLOORS.forEach((n, i) => { FI[n] = i; });
  let built = null;      // the valley map's own records: which cells are the viaduct's, the CPU and 3D levels
  function buildValley() {
    if (!MASK) buildMask();
    const m = new GameMap(MAP, TX.mapName, W, H, { outdoor: true, floor: 't_p180_void', floorTextures: FLOORS, fogDist: 900, fogColor: [150, 162, 176], ambient: 0.3, music: 'wild', danger: 0, spawn: SPAWN });
    const V = m.ensureVerts(), L = m.ensureLvls(), W1 = W + 1;
    for (let vy = 0; vy <= H; vy++) for (let vx = 0; vx <= W; vx++) V[vy * W1 + vx] = T(vx, vy);
    const cpuL = new Float32Array(W * H), glL = new Float32Array(W * H), cpuF = new Uint8Array(W * H), glF = new Uint8Array(W * H);
    m.setSide(0, 0, W - 1, H - 1, 't_p180_rock');
    for (let cy = 0; cy < H; cy++) for (let cx = 0; cx < W; cx++) {
      const k = cy * W + cx, x = cx + 0.5, y = cy + 0.5;
      const zc = (V[cy * W1 + cx] + V[cy * W1 + cx + 1] + V[(cy + 1) * W1 + cx] + V[(cy + 1) * W1 + cx + 1]) / 4;
      L[k] = zc;
      if (isViaductCell(cx, cy)) {
        m.smooth[k] = 0; cpuL[k] = DECK; glL[k] = zc;
        if (cx === 22 || cx === 26) m.block(cx, cy, 't_p180_vside', DECK + PARH);   // the parapets (the classic view; the 3D view builds its own)
        m.setFloor(cx, cy, FI.t_p180_ballastv);
        m.sideTex[k] = 't_p180_vside';
        cpuF[k] = FI.t_p180_ballastv; glF[k] = riverDist(x, y) < 1.7 ? FI.t_p180_river : FI.t_p180_grass;
        continue;
      }
      m.smooth[k] = 1;
      // the ground's look: the trackbed, the yard, the path, rock on the steep, turf on the Combe, grass on the floor
      const g = Math.hypot(V[cy * W1 + cx + 1] - V[cy * W1 + cx], V[(cy + 1) * W1 + cx] - V[cy * W1 + cx]);
      let f = FI.t_p180_grass;
      const onLine = Math.abs(x - XV) < 3.6 && y < AB_N;
      if (onLine && Math.abs(x - XV) < 2.6) f = y < GATE_Y ? FI.t_p180_ballast : FI.t_p180_ballastv;
      else if (x >= YARD.x0 && x <= YARD.x1 && y >= YARD.y0 && y <= YARD.y1) f = FI.t_p180_flags;
      else if (x > 38 && y > 36 && pathInfo(x, y).d < 1.6) f = FI.t_p180_earth;
      else if (g > 1.25) f = FI.t_p180_rock;
      else if (zc > -12 || x > 70) f = zc > 2 || x > 70 ? FI.t_p180_turf : FI.t_p180_grass;
      else f = fbm(x * 0.012, y * 0.012, 7) > 0.52 ? FI.t_p180_grassv : FI.t_p180_grass;
      if (riverDist(x, y) < 1.7) f = FI.t_p180_river;
      m.setFloor(cx, cy, f);
      if (g > 1.25 || onLine) m.sideTex[k] = 't_p180_rock';
      // the embankment's end against the north abutment: the 3D view drops these risers and builds the masonry
      if (cy >= AB_N - 3 && cy < AB_N && cx >= 14 && cx <= 35) m.sideTex[k] = 't_p180_vside';
    }
    // the old gate across the line (the 3D view draws its leaves and the notice); the wicket beside it stays open
    for (let cx = 22; cx <= 26; cx++) m.block(cx, GATE_Y, 't_p180_gateblk', DECK + 1.6);
    // the depot: a stone barrack
    for (let cy = DEPOT_B.y0; cy <= DEPOT_B.y1; cy++) for (let cx = DEPOT_B.x0; cx <= DEPOT_B.x1; cx++) {
      const edge = cy === DEPOT_B.y0 || cy === DEPOT_B.y1 || cx === DEPOT_B.x0 || cx === DEPOT_B.x1;
      m.block(cx, cy, edge && ((cx + cy) & 1) ? 't_p180_wallw' : 't_p180_wall', DEPOT_B.top);
      L[cy * W + cx] = 0; m.smooth[cy * W + cx] = 0;
    }
    m.set(DEPOT_B.x0, 39, DOOR({ portal: { map: DEPOT, x: 1.6, y: 3.5, dir: 0 }, label: TX.toDepot }));
    built = { cpuL, glL, cpuF, glF, mode: 'cpu' };
    m._p180 = built;
    // the deck stays where it is, whatever the renderer draws under it
    const base = GameMap.prototype.groundAt;
    m.groundAt = function (x, y) { const cx = Math.floor(x), cy = Math.floor(y); if (isViaductCell(cx, cy) && cy < H) return DECK; return base.call(this, x, y); };
    m.lvlAt = function (x, y) { return this.groundAt(x, y); };
    // ---- things to see and use
    const mark = (x, y, label, text, use, extra) => m.deco('p180_mark', x, y, Object.assign({ solid: false, radius: 0.1, scale: 1.4, label, text, use: use || 'p180_look', _p180: 'mark' }, extra || {}));
    mark(XV, GATE_Y - 0.4, TX.lGate, TX.gate, 'p180_notice', { scale: 1.6, yOff: 0.15 });
    mark(27.5, GATE_Y - 0.2, TX.lWicket, TX.wicket);
    m.deco('p180_noticesp', 23.4, GATE_Y - 0.35, { solid: false, radius: 0.1, scale: 1, yOff: 0.45, label: TX.lGate, use: 'p180_notice', _p180: 'cpu' });
    // the trooper at the gate (one of three shifts: Phase 160's ruling for troopers)
    m.deco('p180_tr_a', 26.2, GATE_Y - 1.1, { solid: true, radius: 0.3, scale: 1, facing: -PI / 2, label: TX.trooper, use: 'p180_trooper', _p180: 'trooper' });
    m.deco('sign', DEPOT_B.x0 - 0.25, 38.2, { solid: false, radius: 0.1, scale: 0.5, label: TX.lScales, text: TX.scales, use: 'p180_look', _p180: 'deco' });
    m.deco('p180_mark', 31.2, 45.6, { solid: true, radius: 0.3, scale: 1, label: TX.lPump, text: TX.pump, use: 'p180_look', _p180: 'pump' });
    m.deco('p180_mark', 40.4, 46.2, { solid: true, radius: 0.6, scale: 1, label: TX.lSleepers, text: TX.sleepers, use: 'p180_look', _p180: 'sleepers' });
    m.deco('p180_mark', 26.6, 44.2, { solid: true, radius: 0.4, scale: 1, label: TX.lHandcart, text: TX.handcart, use: 'p180_look', _p180: 'handcart' });
    mark(XV, 1.6, TX.lRoadNorth, TX.roadNorth);
    mark(PATH[0][0] - 0.5, PATH[0][1] - 1.4, TX.lFoothills, TX.foothills, 'p180_leave', { scale: 2 });
    mark(XV, 30, TX.lRails, TX.railsNorth);
    mark(23.2, 58, TX.lEmbankment, TX.embankment);
    // ballast to pick up, on the embankment (the stones are only stones)
    for (const [x, y] of [[22.35, 55.6], [27.6, 57.2], [22.4, 61.3]]) m.deco('p180_stone', x, y, { solid: false, radius: 0.12, scale: 1, label: TX.stones, use: 'p180_stone', _p180: 'stone' });
    // along the viaduct: the parapets, the river below, the rails, the curtain, the car
    for (let y = AB_N + 6; y < STOP_Y - 6; y += 22) { mark(22.95, y, TX.lParapet, TX.parapet, 'p180_look', { _p180: 'deck' }); mark(26.05, y + 11, TX.lViaduct, TX.viaduct, 'p180_look', { _p180: 'deck' }); }
    mark(22.95, 205, TX.lRiver, TX.river, 'p180_look', { _p180: 'deck' });
    mark(XV, 120, TX.lRails, TX.railsLook, 'p180_look', { _p180: 'deck' });
    for (let y = CAR.y0 + 0.4; y < STOP_Y + 0.5; y += 1.1) mark(CAR.x + 0.5, y, TX.lCar, TX.express, 'p180_car', { _p180: 'deck', scale: 2.2 });
    mark(25.3, STOP_Y + 0.4, TX.lRain, TX.curtain, 'p180_look', { _p180: 'deck', scale: 2.6 });
    // the classic view's pictures of the car and the rain
    m.deco('p180_car', CAR.x - 0.6, (CAR.y0 + CAR.y1) / 2, { solid: false, radius: 0.1, scale: 1, label: TX.lCar, text: TX.express, use: 'p180_car', _p180: 'cpu' });
    for (let x = 22.6; x <= 26.4; x += 0.95) m.deco('p180_veil', x, EDGE + 0.6 + hh(x * 10 | 0, 3, 5) * 0.6, { solid: false, radius: 0.05, scale: 1, yOff: -0.4, label: TX.lRain, _p180: 'cpu' });
    m.baseCount = m.entities.length;
    return m;
  }
  function buildDepot() {
    const DW = 9, DH = 7;
    const m = new GameMap(DEPOT, TX.depotName, DW, DH, { floor: 't_p180_flags', ceil: 't_wood', fogDist: 12, fogColor: [0, 0, 0], ambient: 0.22, music: 'inside', danger: 0, spawn: { x: 1.6, y: 3.5, dir: 0 } });
    m.border('t_p180_wall');
    m.set(0, 3, DOOR({ portal: { map: MAP, x: DEPOT_B.x0 - 0.8, y: 39.5, dir: PI }, label: TX.toYard }));
    m.deco('p100_table', 4.5, 3.5, { radius: 0.5, scale: 1.0, _p180: 'table' });
    m.deco('lamp', 4.7, 3.3, { radius: 0.1, scale: 0.34, yOff: 0.26, glow: 0.5, lightCol: [34, 24, 10], solid: false });
    m.deco('chair', 4.5, 2.7, { radius: 0.25, scale: 0.75 });
    for (const [x, y] of [[2.4, 1.4], [4.5, 1.4], [6.6, 1.4], [2.6, 5.6], [4.6, 5.6]]) m.deco('bed', x, y, { radius: 0.45, scale: 0.6, label: TX.lSleeper, text: TX.sleeper, use: 'p180_look' });
    m.deco('hearth', 7.4, 3.5, { radius: 0.3, scale: 0.9, glow: 0.7, label: null });
    m.deco('shelf', 7.4, 5.5, { radius: 0.2, scale: 0.9, label: TX.lRack, text: TX.rack, use: 'p180_look' });
    m.deco('sign', 0.62, 1.6, { radius: 0.1, scale: 0.55, solid: false, label: TX.lRoster, text: TX.roster, use: 'p180_look' });
    m.deco('sign', 0.62, 5.3, { radius: 0.1, scale: 0.55, solid: false, label: TX.lCoats, text: TX.coats, use: 'p180_look' });
    m.baseCount = m.entities.length;
    return m;
  }
  // the two renderers want different ground under the viaduct: the classic view a solid deck at 0 with parapet walls,
  // the 3D view the valley floor (it builds the arches itself). Gameplay reads neither: groundAt keeps the deck at 0
  // and the walk mask keeps you on it.
  const r3dOn = () => { try { return typeof R3D !== 'undefined' && !!(R3D.active() || (R3D.st && R3D.st.on && R3D.mode && R3D.mode() !== 'off')); } catch (e) { return false; } };
  function applyMode(m, force) {
    if (!m || !m._p180) return;
    const want = r3dOn() ? 'gl' : 'cpu', B = m._p180;
    if (B.mode === want && !force) return;
    B.mode = want;
    const src = want === 'gl' ? B.glL : B.cpuL;
    // the 3D view draws the far ground itself, coarser: the map's cells there go flat (cheaper to build; then dropped)
    if (KEEP) for (let cy = 0; cy < H; cy++) for (let cx = 0; cx < W; cx++) { if (isViaductCell(cx, cy) || m.cells[cy * W + cx]) continue; m.smooth[cy * W + cx] = want === 'gl' && !keptCell(cx, cy) ? 0 : 1; }
    for (let cy = AB_N; cy < H; cy++) for (let cx = 22; cx <= 26; cx++) {
      const k = cy * W + cx; m.lvls[k] = src[k]; m.floorCells[k] = (want === 'gl' ? B.glF : B.cpuF)[k];
      if (cx === 22 || cx === 26) { if (want === 'gl') m.cells[k] = null; else m.cells[k] = { tex: 't_p180_vside', top: DECK + PARH }; }
    }
    // the things on the deck stand on it in the 3D view too (it measures their feet from the floor below)
    for (const e of m.entities) {
      if (!e || !e._p180) continue;
      if (e._p180 === 'cpu') e.hidden = want === 'gl';
      if (e._p180 === 'deck' || e._p180 === 'mark') { const cx = Math.floor(e.x), cy = Math.floor(e.y); if (isViaductCell(cx, cy)) e.yOff = want === 'gl' ? B.glL[cy * W + cx] - DECK + (e._yo || 0) : (e._yo || 0); }
    }
    try { if (typeof Engine !== 'undefined' && Engine.setMap && G.map === m) { const c = Engine.cam, keep = { x: c.x, y: c.y, z: c.z, dir: c.dir, pitch: c.pitch }; Engine.setMap(m); Object.assign(c, keep); } } catch (e) { warnOnce('setMap', e); }
    try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ }
  }

  // ================================================================ the session: flags, start, load, leave
  const FLAGS = { p180_seen: [0, 4095], p180_thrown: [0, 999] };
  const fint = (k) => { const v = hasG() ? G.flags[k] : 0, r = FLAGS[k]; return (typeof v === 'number' && Number.isInteger(v) && v >= r[0] && v <= r[1]) ? v : 0; };
  const setf = (k, v) => { G.flags[k] = clamp(v | 0, FLAGS[k][0], FLAGS[k][1]); };
  const seen = (bit) => (fint('p180_seen') >> bit) & 1;
  const see = (bit) => { if (seen(bit)) return false; setf('p180_seen', fint('p180_seen') | (1 << bit)); return true; };
  function validate() { if (!hasG()) return; for (const k of Object.keys(G.flags)) if (/^p180_/.test(k) && (!FLAGS[k] || fint(k) !== G.flags[k])) delete G.flags[k]; }
  const say = (t, cls, ms) => { try { msg(String(t).replace(/<[^>]+>/g, ''), cls || '', ms || 6500); } catch (e) { /* cosmetic */ } };
  const R = { ran: 0, clock: 0, creep: 0, creepSaid: 0, met: 0, still: 0, stopT: 0, lastDt: 0.016, zoneSaid: false, prevZone: false, sounds: [], stones: [], dust: [], streaks: [], holes: [], burst: new Set(), whineT: 0, curtainSeen: false };
  function resetRun() { Object.assign(R, { clock: 0, creep: 0, creepSaid: 0, met: 0, still: 0, stopT: 0, zoneSaid: false, prevZone: false, sounds: [], stones: [], dust: [], streaks: [], holes: [], burst: new Set(), whineT: 0, curtainSeen: false }); dropsDirty = true; }
  // Harvestmonth 419 (calendar11: G.day 0 is the sixth): the eleventh, in the afternoon [PROPOSED]
  const DAY = 5, TOD0 = 15.5 / 24;
  function start() {
    paintTextures(); paintSprites();
    G.journal = []; G.day = DAY; G.tod = TOD0; G.noise = 0;
    for (const k of Object.keys(G.flags)) if (/^p180_/.test(k)) delete G.flags[k];
    resetRun();
    try { const n = G.count('pebble'); if (n < 3) G.give('pebble', 3 - n); } catch (e) { warnOnce('pebbles', e); }
    G.maps[MAP] = buildValley(); G.maps[DEPOT] = buildDepot();
    loadMap(MAP, SPAWN); G.state = 'play'; G.keys = {};
    journal('main', TX.journal);
    try {
      showEvent(TX.openTitle, TX.notice + '<br><br>' + TX.notWide + '<br><br>' + TX.combe, [{ t: TX.go, f: () => showEvent(TX.openTitle, TX.rails + '<br><br>' + TX.when, [{ t: TX.go, f: () => say(TX.hintPath, 'warn', 9000) }]) }]);
    } catch (e) { warnOnce('card', e); }
    return true;
  }
  function onLoad() {
    if (!here()) return;
    validate(); paintSprites();
    R.stones.length = 0; R.dust.length = 0; R.streaks.length = 0; R.sounds.length = 0; R.creep = 0;
    if (G.mapId === MAP) {
      applyMode(G.map, true);
      try { if (G.player) { G.player.feet = G.map.groundAt(Engine.cam.x, Engine.cam.y); G.player.fallV = 0; G.player.fallFrom = null; Engine.cam.z = G.player.feet + 0.88; } } catch (e) { /* none */ }
    }
    // (Phase 183) the Valley's own sky: the standing rain, which does not fall (so nothing is drawn falling), no wind on the
    // floor; the HUD names it. Without the weather model, the old hold.
    try {
      if (typeof WEATHER183 !== 'undefined' && WEATHER183.on && WEATHER183.on()) { WEATHER183.own(MAP, { state: 'rain', draw: 'clear', label: WEATHER183.WORDS.standing, rain: 0, snow: 0, wind: 0, fog: 0.1, wet: 0, lying: 0 }); if (Weather.release && Weather.held) Weather.release(); }
      else if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear');
    } catch (e) { /* the sky is the engine's */ }
  }
  function leave() {
    const result = { id: ID, text: fint('p180_thrown') ? TX.resultThrew : TX.result, thrown: fint('p180_thrown') };
    try { if (typeof Weather !== 'undefined' && Weather.release) Weather.release(); } catch (e) { /* none */ }
    try { EXTRAS17.finish(result); } catch (e) { warnOnce('finish', e); }
    return result;
  }

  // ================================================================ walking: the mask, the slow Valley, the creep
  function move(o, dx, dy, orig) {
    if (valleyZone(o.x, o.y)) {
      // nobody hurries in the Valley: a slow walk; keep on walking and it creeps faster by itself; stand and it stops
      const sp = Math.hypot(dx, dy) / Math.max(1e-4, R.lastDt), cap = 1.25 * (1 + R.creep);
      if (sp > cap) { const k = cap / sp; dx *= k; dy *= k; }
    }
    let bx = false, by = false;
    const solid = (x, y) => { try { return solidAt(x, y, null); } catch (e) { return false; } };
    if (dx) { if (walkOk(o.x + dx, o.y) && !solid(o.x + dx, o.y)) o.x += dx; else bx = true; }
    if (dy) { if (walkOk(o.x, o.y + dy) && !solid(o.x, o.y + dy)) o.y += dy; else by = true; }
    if ((bx || by) && o === Engine.cam && o.y > STOP_Y - 0.6 && isViaductCell(Math.floor(o.x), Math.floor(o.y))) { if (R.stopT <= 0) { say(see(3) ? TX.stop : TX.stopAgain, 'warn', 5500); R.stopT = 6; } }
    void orig;
    return { bx, by };
  }

  // ================================================================ the standing rain: where it is
  // the curtain's north face (in cells) at height z (game units) and x; ragged, near-vertical, a little lean in it
  function edgeY(x, z) { const near = smooth(14, 4, Math.abs(x - XV)); return EDGE + (1 - near) * (vn(x * 0.06, z * 0.07, 201) - 0.5) * 14 + (vn(x * 0.21, z * 0.19, 203) - 0.5) * 4 * (1 - near * 0.6) + Math.max(0, z) * 0.05; }
  // a wall of it across the east end: a band astride the viaduct, clear air on either side; its north end crosses the
  // line at the car; it runs to the south wall and up to about a thousand feet
  const CUR = { x0: XV - 34, x1: XV + 38, top: 142, south: 486 };
  function inCurtain(x, y, z) {
    if (x < CUR.x0 + (vn(y * 0.04, z * 0.05, 211) - 0.5) * 6 || x > CUR.x1 + (vn(y * 0.04, z * 0.05, 213) - 0.5) * 6) return false;
    if (y < edgeY(x, z) || y > CUR.south) return false;
    if (z > CUR.top + (vn(x * 0.03, y * 0.03, 215) - 0.5) * 24) return false;
    return z > T(x, y) - 0.5;
  }
  // the nearest drops, as single beads: the fringe at the deck's end, and round the car (static, hashed)
  let DROPS = null, dropsDirty = true;
  const DROP_BOX = { x0: 19.5, x1: 29.5, y0: EDGE - 7, y1: EDGE + 16, z0: -3, z1: 7 };
  function buildDrops() {
    const out = [];
    const st = 0.62;   // a lattice of about two-thirds of a cell: beads hanging with air between them
    for (let z = DROP_BOX.z0; z < DROP_BOX.z1; z += st * 1.4) for (let y = DROP_BOX.y0; y < DROP_BOX.y1; y += st) for (let x = DROP_BOX.x0; x < DROP_BOX.x1; x += st) {
      const ix = Math.round(x / st), iy = Math.round(y / st), iz = Math.round(z / st);
      const px = x + (hh(ix, iy, iz + 301) - 0.5) * st, py = y + (hh(ix, iy, iz + 303) - 0.5) * st, pz = z + (hh(ix, iy, iz + 305) - 0.5) * st * 1.4;
      const e = edgeY(px, pz), into = py - e;
      // the fringe: sparse up to six cells out, then the curtain itself
      const keep = into >= 0 ? 0.5 : smooth(-7, 0, into) * 0.4;
      if (hh(ix, iy, iz + 307) > keep) continue;
      if (pz < DECK + 0.02 && Math.abs(px - XV) < 1.95) continue;                      // nothing stands inside the deck
      if (px > CAR.x - 0.52 && px < CAR.x + 0.52 && py > CAR.y0 - 0.05 && py < CAR.y1 + 0.05 && pz < 2.5) continue;   // nor inside the car
      out.push(px, py, pz, hh(ix, iy, iz + 309));
    }
    DROPS = new Float32Array(out);
    dropsDirty = true;
    return DROPS;
  }

  // ================================================================ the Valley's law: a stone thrown
  const ACC = 0.42, GRAV = 5.33, SOUND_V = 22;   // per second: how fast a moving thing gains; height units a second squared; how slowly sound comes (cells a second)
  function throwStone(id) {
    const c = Engine.cam, a = (() => { try { return R3D.camera && R3D.camera.angle ? R3D.camera.angle() : Math.atan((c.pitch || 0) / 242.42); } catch (e) { return 0; } })();
    const sp = id === 'empty_bottle' ? 7.5 : 6.5, ch = Math.cos(a);
    const s = { x: c.x + Math.cos(c.dir) * 0.45, y: c.y + Math.sin(c.dir) * 0.45, z: (G.player.feet || 0) + 0.72,
      vx: Math.cos(c.dir) * ch * sp, vy: Math.sin(c.dir) * ch * sp, vz: Math.sin(a) * sp * 1.62 + 1.5, t: 0, rolling: false, rain: false, gone: false, trail: [], dustAt: 0, said: 0, bottle: id === 'empty_bottle' };
    R.stones.push(s); if (R.stones.length > 4) R.stones.shift();
    setf('p180_thrown', fint('p180_thrown') + 1);
    return s;
  }
  function stoneStep(s, dt) {
    s.t += dt;
    const k = 1 + ACC * dt;
    if (!s.rolling) s.vz -= GRAV * dt;
    s.vx *= k; s.vy *= k; if (!s.rolling) s.vz *= 1 + ACC * dt * 0.3;
    const sub = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy, s.vz) * dt / 0.5));
    for (let i = 0; i < sub; i++) {
      const h = dt / sub;
      const nx = s.x + s.vx * h, ny = s.y + s.vy * h; let nz = s.z + s.vz * h;
      // the deck under it, on the viaduct and the embankment
      const onDeck = Math.abs(nx - XV) < 1.9 && ny > GATE_Y && ny < AB_S;
      const gz = onDeck ? DECK : T(nx, ny);
      if (!s.rolling && nz <= gz) {
        // it lands, and does not stop: it rolls on along the ground, faster
        nz = gz; s.rolling = true; s.vz = 0;
        sound(nx, ny, nz, 'land');
        if (!s.said) { s.said = 1; say(TX.thrown, '', 7000); }
      }
      if (s.rolling) {
        const ahead = onDeck ? DECK : T(nx, ny), run = Math.max(1e-3, Math.hypot(nx - s.x, ny - s.y));
        if (ahead > s.z + 0.9 || (!onDeck && (ahead - s.z) / run > 0.32)) {
          // the far wall: a hole, and on through it, for ever
          hole(nx, ny, ahead);
          s.gone = true; sound(nx, ny, ahead, 'hole');
          say(TX.hole, '', 6000);
          return;
        }
        nz = ahead;
        if (onDeck && Math.abs(nx - XV) > 1.75) { s.rolling = false; s.vz = 0.4; }       // off the edge of the deck: down it goes
        else if (!onDeck && ahead < s.z - 0.6) { s.rolling = false; }                   // over a drop
      }
      // through a pier: a hole in it, and on
      if (!onDeck && Math.abs(nx - XV) < 2.0 && nz < SPRING + 0.5 && ny > AB_N && ny < AB_S) {
        const kk = Math.round((ny - C0) / PITCH); if (Math.abs(ny - CK(kk)) < PH && kk > 0 && kk < NARCH) { if (!s.pier) { s.pier = 1; hole(nx, ny, nz, true); sound(nx, ny, nz, 'hole'); } }
      }
      // the standing rain: every drop it touches bursts and runs, a line of white
      if (inCurtain(nx, ny, nz)) { if (!s.rain) { s.rain = true; say(TX.thrownRain, '', 7000); } if (s.trail.length < 900) s.trail.push(nx, ny, nz, R.clock); }
      if (s.rolling && s.t >= s.dustAt && fxOn()) { s.dustAt = s.t + clamp(0.5 / Math.max(1, Math.hypot(s.vx, s.vy)), 0.004, 0.2); if (R.dust.length < 2400) R.dust.push(nx, ny, nz, R.clock, (hh(R.dust.length, 1, 9) - 0.5)); }
      s.x = nx; s.y = ny; s.z = nz;
      if (Math.hypot(s.x - XV, s.y - 270) > 9000 || s.t > 90) { s.gone = true; return; }
    }
  }
  function hole(x, y, z, pier) {
    R.holes.push({ x, y, z, pier: !!pier, t: G.time || 0, r: pier ? 0.25 : 0.7 });
    if (R.holes.length > 16) R.holes.shift();
    if (fxOn()) for (let i = 0; i < 40; i++) R.dust.push(x + (hh(i, 3, 7) - 0.5) * 3, y + (hh(i, 5, 7) - 0.5) * 3, z + hh(i, 7, 7) * 3, R.clock, (hh(i, 9, 9) - 0.5) * 3);
  }
  // sound comes a long way after: queued by distance, played when it arrives
  function sound(x, y, z, kind) {
    const c = Engine.cam, d = Math.hypot(x - c.x, y - c.y, (z - c.z) * 0.62);
    R.sounds.push({ at: (G.time || 0) + 3 + d / SOUND_V, kind, d });   // the sound stands still a moment before it remembers to travel
  }
  function playSound(s) {
    try {
      const A = typeof Audio_ !== 'undefined' ? Audio_ : null; if (!A || !A.ctx || A.muted) return;
      const ctx = A.ctx, t = ctx.currentTime, out = A.sfxBus || A.master, vol = clamp(0.5 / (1 + s.d / 40), 0.02, 0.4);
      const len = 0.25, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate), dd = buf.getChannelData(0);
      for (let i = 0; i < dd.length; i++) dd[i] = (hh(i, 1, 77) * 2 - 1) * Math.pow(1 - i / dd.length, 3);
      const n = ctx.createBufferSource(); n.buffer = buf; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = s.kind === 'hole' ? 420 : 900; f.Q.value = 0.8;
      const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      n.connect(f).connect(g).connect(out); n.start(t);
      if (s.kind === 'hole' && s.d > 30) say(TX.heard, '', 5000);
    } catch (e) { warnOnce('sound', e); }
  }
  // a drop met: it runs, it goes, with a thin whine
  function whine(vol) {
    try {
      const A = typeof Audio_ !== 'undefined' ? Audio_ : null; if (!A || !A.ctx || A.muted) return;
      const ctx = A.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f0 = 2600 + hh((t * 1000) | 0, 1, 3) * 1800;
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.6, t + 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.03, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      o.connect(g).connect(A.sfxBus || A.master); o.start(t); o.stop(t + 0.8);
    } catch (e) { warnOnce('whine', e); }
  }
  // (the optimisation of 12 Dec 2026) the lattice by whole cell, across, along and up, built once for the DROPS it was
  // made from. A drop met is within 0.42 of the walker across and along, and from the feet to 1.05 above them, so it lies
  // in the walker's cell or the next one each way, and in the layers from the feet's to the one above feet + 1.05; one
  // layer more each way is asked so no rounding can leave a drop out. Every drop asked meets the old test unchanged, in
  // ascending index order (the order the old walk over all of DROPS met them), so the same drops burst in the same order.
  const NEAR = { of: null, x0: 0, y0: 0, z0: 0, nx: 0, ny: 0, nz: 0, start: null, idx: null, out: new Int32Array(512), n: 0 };
  function dropsNear(x, y, feet) {
    const g = NEAR;
    if (g.of !== DROPS) {
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < DROPS.length; i += 4) { const a = Math.floor(DROPS[i]), b = Math.floor(DROPS[i + 1]), c = Math.floor(DROPS[i + 2]); if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; if (c < z0) z0 = c; if (c > z1) z1 = c; }
      if (!(x1 >= x0)) { x0 = y0 = z0 = 0; x1 = y1 = z1 = -1; }
      const nx = x1 - x0 + 1, ny = y1 - y0 + 1, nz = z1 - z0 + 1, cells = Math.max(0, nx * ny * nz);
      const cellOf = (i) => ((Math.floor(DROPS[i + 2]) - z0) * ny + (Math.floor(DROPS[i + 1]) - y0)) * nx + (Math.floor(DROPS[i]) - x0);
      const start = new Int32Array(cells + 1), idx = new Int32Array(DROPS.length / 4);
      for (let i = 0; i < DROPS.length; i += 4) start[cellOf(i) + 1]++;
      for (let c = 0; c < cells; c++) start[c + 1] += start[c];
      const fill = start.slice(0, cells);
      for (let i = 0; i < DROPS.length; i += 4) idx[fill[cellOf(i)]++] = i;          // ascending within each cell
      Object.assign(g, { of: DROPS, x0, y0, z0, nx, ny, nz, start, idx });
    }
    let out = g.out, n = 0;
    const ax0 = Math.max(0, Math.floor(x) - 1 - g.x0), ax1 = Math.min(g.nx - 1, Math.floor(x) + 1 - g.x0);
    const ay0 = Math.max(0, Math.floor(y) - 1 - g.y0), ay1 = Math.min(g.ny - 1, Math.floor(y) + 1 - g.y0);
    const az0 = Math.max(0, Math.floor(feet) - 1 - g.z0), az1 = Math.min(g.nz - 1, Math.floor(feet + 1.05) + 1 - g.z0);
    for (let az = az0; az <= az1; az++) for (let ay = ay0; ay <= ay1; ay++) for (let ax = ax0; ax <= ax1; ax++) {
      const c = (az * g.ny + ay) * g.nx + ax;
      for (let j = g.start[c], e = g.start[c + 1]; j < e; j++) {
        if (n === out.length) { const o2 = new Int32Array(out.length * 2); o2.set(out); out = g.out = o2; }
        // insertion into ascending order (a few dozen at most)
        const v = g.idx[j]; let k = n++; while (k > 0 && out[k - 1] > v) { out[k] = out[k - 1]; k--; } out[k] = v;
      }
    }
    g.n = n;
    return out;
  }
  // the drops the walker meets at the curtain's edge
  function meetDrops(dt) {
    if (!DROPS) buildDrops();
    const c = Engine.cam; if (c.y < DROP_BOX.y0 - 1 || c.x < DROP_BOX.x0 || c.x > DROP_BOX.x1) return;
    const feet = G.player.feet || 0, r2 = 0.42 * 0.42;
    let n = 0;
    const near = dropsNear(c.x, c.y, feet), nn = NEAR.n;
    for (let q = 0; q < nn; q++) {
      const i = near[q];
      const dx = DROPS[i] - c.x, dy = DROPS[i + 1] - c.y; if (dx * dx + dy * dy > r2) continue;
      const dz = DROPS[i + 2] - feet; if (dz < 0 || dz > 1.05) continue;
      if (R.burst.has(i)) continue;
      R.burst.add(i); dropsDirty = true; n++; R.ran++;
      // it runs off you and away, faster and faster
      const a = Math.atan2(dy, dx) + (DROPS[i + 3] - 0.5) * 1.2;
      R.streaks.push({ x: DROPS[i], y: DROPS[i + 1], z: DROPS[i + 2], vx: Math.cos(a) * 0.6, vy: Math.sin(a) * 0.6, vz: -0.2 - DROPS[i + 3] * 0.4, t: 0 });
    }
    if (n) {
      R.met += n; if (R.whineT <= 0) { whine(0.025); R.whineT = 0.12; }
      if (see(1)) say(TX.met, '', 8000); else if (R.met > 6 && see(2)) say(TX.spark1, '', 9000);
    }
    void dt;
  }

  // ================================================================ per frame
  function tick(dt) {
    R.lastDt = dt > 0 ? dt : R.lastDt;
    if (!inValley()) return;
    R.clock += dt;
    const c = Engine.cam, m = G.map;
    applyMode(m);
    if (R.stopT > 0) R.stopT -= dt;
    if (R.whineT > 0) R.whineT -= dt;
    // the Valley's law on the walker
    const z = valleyZone(c.x, c.y);
    if (z && !R.prevZone && see(0)) say(TX.nobodyHurries + ' ' + TX.throwHint, '', 8000);
    R.prevZone = z;
    if (z) {
      const moving = Math.hypot(G.vel.x, G.vel.y) > 0.2;
      if (moving) { R.creep = Math.min(0.45, R.creep + dt * 0.018); R.still = 0; if (R.creep > 0.2 && !R.creepSaid) { R.creepSaid = 1; say(TX.creep, 'warn', 6000); } }
      else { R.still += dt; if (R.still > 0.6 && R.creep > 0) { if (R.creepSaid === 1 && R.creep > 0.15) { R.creepSaid = 2; say(TX.creepStop, '', 3000); } R.creep = 0; } }
    } else R.creep = 0;
    // first sight of the curtain, from the Combe
    if (!R.curtainSeen && c.y > 150) { R.curtainSeen = true; if (see(4)) say(TX.curtainFirst, '', 8000); }
    if (fxOn() || c.y > STOP_Y - 3) meetDrops(dt);
    // stones, their dust, the streaks of burst drops, sound arriving late
    for (const s of R.stones) if (!s.gone) stoneStep(s, dt);
    for (let i = R.streaks.length - 1; i >= 0; i--) { const s = R.streaks[i]; s.t += dt; const k = 1 + 2.2 * dt; s.vx *= k; s.vy *= k; s.vz *= k; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.t > 2.5) R.streaks.splice(i, 1); }
    const now = G.time || 0;
    for (let i = R.sounds.length - 1; i >= 0; i--) if (now >= R.sounds[i].at) { playSound(R.sounds[i]); R.sounds.splice(i, 1); }
    // the Express's interior lamps are the scene's only moving light: none (the flame stands still)
  }

  // ================================================================ using things
  let trooperI = 0;
  function useOwn(e) {
    if (!e || !here()) return false;
    const u = e.use;
    if (u === 'p180_look') { say(e.text || e.label || '', '', 7000); return true; }
    if (u === 'p180_notice') { try { showEvent(TX.gate.split('.')[0], TX.notice, [{ t: TX.leaveIt, f: null }]); } catch (err) { say(TX.notice, '', 12000); } return true; }
    if (u === 'p180_car') { if (!seen(7)) { see(7); say(TX.express, '', 9000); } else if (!seen(5)) { see(5); say(TX.passengers, '', 10000); } else say(TX.notLooking, '', 6000); return true; }
    if (u === 'p180_trooper') { say(TX.trooperLines[trooperI++ % TX.trooperLines.length], 'voice', 9000); return true; }
    if (u === 'p180_stone') { try { G.give('pebble', 1); } catch (err) { /* no pack */ } say(TX.tookStone, '', 4000); e.hidden = true; e.use = null; return true; }
    if (u === 'p180_leave') { try { showEvent(TX.title, TX.leaveQ, [{ t: TX.leaveYes, f: () => leave() }, { t: TX.leaveNo, f: null }]); } catch (err) { leave(); } return true; }
    return false;
  }

  // ================================================================ the 3D view: the mesh extension
  const VOID_TEX = ['t_p180_void', 't_p180_vside', 't_p180_gateblk'];
  const LAZY = { done: false, pending: false }, MESH = { ms: 0, full: false, tris: 0 };
  function meshExt(m, ctx) {
    if (!m || m.id !== MAP || !m._p180) return 0;
    const { B, tex, MAT } = ctx;
    let tris = 0;
    // 1. drop what the 3D view builds better: the apron, the classic parapets and deck sides, the gate's blocks
    const drop = new Set(VOID_TEX.filter((n) => typeof Engine !== 'undefined' && Engine.textures && Engine.textures[n]).map((n) => tex(n)));
    // and the map's own ground away from where you walk: ring 0 draws it, coarser
    const t0 = now(), n0 = B.ni / 3;
    {
      const v = B.v, I = B.i, S = 12; let w = 0;
      const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && keptCell(x, y);
      for (let r = 0; r < B.ni; r += 3) {
        const a = I[r] * S, b = I[r + 1] * S, c = I[r + 2] * S, L = v[a + 5];
        if (drop.has(L)) continue;
        const cx = (v[a] + v[b] + v[c]) / 3, cy = (v[a + 1] + v[b + 1] + v[c + 1]) / 3, nz = v[a + 11];
        if (Math.abs(nz) < 0.3) { const nx = v[a + 9] * 0.3, ny = v[a + 10] * 0.3; if (!ok(cx + nx, cy + ny) || !ok(cx - nx, cy - ny)) continue; }
        else if (!ok(cx, cy)) continue;
        I[w++] = I[r]; I[w++] = I[r + 1]; I[w++] = I[r + 2];
      }
      B.ni = w;
    }
    tris -= n0 - B.ni / 3;
    const full = LAZY.done;
    if (!full && !LAZY.pending) { LAZY.pending = true; setTimeout(() => { LAZY.done = true; LAZY.pending = false; try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ } }, 30); }
    const q = (a, b, c, d) => { B.quad(a, b, c, d); tris += 2; };
    const V = (x, y, z, u, v, L, nx, ny, nz, mat) => B.vert(x, y, z, u, v, L, -1, mat == null ? MAT.wall : mat, 1, nx, ny, nz);
    const nrmT = (x, y) => { const e = 0.6, gx = (T(x + e, y) - T(x - e, y)) / (2 * e), gy = (T(x, y + e) - T(x, y - e)) / (2 * e), nx = -gx * ZK, ny = -gy * ZK, l = Math.hypot(nx, ny, 1); return [nx / l, ny / l, 1 / l]; };
    const groundTex = (x, y, z, g) => (g > 1.2 ? 't_p180_rock' : x > 70 && z > -10 ? 't_p180_turf' : z > -8 ? 't_p180_turf' : (fbm(x * 0.012, y * 0.012, 7) > 0.52 ? 't_p180_grassv' : 't_p180_grass'));
    // 2. the country past the map's edges, in rings that grow coarser with distance; each ring's grid meets the edge of
    // the one inside it, and hangs a skirt there so no crack shows where a coarse edge meets a fine one
    let inner = null;
    for (const [x0, y0, x1, y1, st] of (full ? RINGS : RINGS.slice(0, 1))) {
      const nx = Math.round((x1 - x0) / st), ny = Math.round((y1 - y0) / st), idx = new Int32Array((nx + 1) * (ny + 1)).fill(-1);
      const zs = new Float32Array((nx + 1) * (ny + 1));
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) zs[j * (nx + 1) + i] = T(x0 + i * st, y0 + j * st);
      const sc = st > 4 ? 1 / Math.max(1, st / 6) : 1;
      const vtx = (i, j) => {
        const k = j * (nx + 1) + i; if (idx[k] >= 0) return idx[k];
        const x = x0 + i * st, y = y0 + j * st, z = zs[k], n = nrmT(x, y), g = Math.hypot(n[0], n[1]) / Math.max(0.2, n[2]) / ZK;
        idx[k] = B.vert(x, y, z, x * sc, y * sc, tex(groundTex(x, y, z, g)), -1, MAT.ground, 1, n[0], n[1], n[2]); return idx[k];
      };
      const inside = (ax, ay, bx, by) => inner && ax >= inner[0] && bx <= inner[2] && ay >= inner[1] && by <= inner[3];
      const fineBlock = (ax, ay) => st === KB6 && keptBlock(Math.floor(ax / KB6), Math.floor(ay / KB6));
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const ax = x0 + i * st, ay = y0 + j * st, bx = ax + st, by = ay + st;
        if (inside(ax, ay, bx, by) || fineBlock(ax, ay)) continue;
        q(vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1));
        // a skirt on any edge that lies along the inner ring, or along a block the map draws fine
        const sk = (xa, ya, za, xb, yb, zb) => { const L = B.v[vtx(i, j) * 12 + 5]; const nn = [0, 0, 1]; q(B.vert(xa, ya, za, xa, ya, L, -1, MAT.ground, 1, nn[0], nn[1], nn[2]), B.vert(xb, yb, zb, xb, yb, L, -1, MAT.ground, 1, nn[0], nn[1], nn[2]), B.vert(xb, yb, zb - 3, xb, yb + 1, L, -1, MAT.ground, 1, nn[0], nn[1], nn[2]), B.vert(xa, ya, za - 3, xa, ya + 1, L, -1, MAT.ground, 1, nn[0], nn[1], nn[2])); };
        const zA = zs[j * (nx + 1) + i], zB = zs[j * (nx + 1) + i + 1], zC = zs[(j + 1) * (nx + 1) + i + 1], zD = zs[(j + 1) * (nx + 1) + i];
        if (inner && by === inner[1] && ax >= inner[0] && bx <= inner[2]) sk(ax, by, zD, bx, by, zC);
        if (inner && ay === inner[3] && ax >= inner[0] && bx <= inner[2]) sk(ax, ay, zA, bx, ay, zB);
        if (inner && bx === inner[0] && ay >= inner[1] && by <= inner[3]) sk(bx, ay, zB, bx, by, zC);
        if (inner && ax === inner[2] && ay >= inner[1] && by <= inner[3]) sk(ax, ay, zA, ax, by, zD);
        if (st === KB6) {
          if (fineBlock(ax, ay - st)) sk(ax, ay, zA, bx, ay, zB);
          if (fineBlock(ax, by)) sk(ax, by, zD, bx, by, zC);
          if (fineBlock(ax - st, ay)) sk(ax, ay, zA, ax, by, zD);
          if (fineBlock(bx, ay)) sk(bx, ay, zB, bx, by, zC);
        }
      }
      inner = [x0, y0, x1, y1];
    }
    // 3. the viaduct: forty arches of grey stone
    const LA = tex('t_p180_ashlar'), LV = tex('t_p180_vous'), LS = tex('t_p180_soffit'), LC = tex('t_p180_cope'), LB = tex('t_p180_ballastv'), LBk = tex('t_p180_ballast');
    const box = (x0, y0, z0, x1, y1, z1, L, topL, nSides) => {
      // four sides and a top (u along the face in cells, v down in height units)
      const sides = [[x0, y0, x1, y0, 0, -1], [x1, y0, x1, y1, 1, 0], [x1, y1, x0, y1, 0, 1], [x0, y1, x0, y0, -1, 0]].slice(0, nSides || 4);
      for (const [ax, ay, bx, by, nx, ny] of sides) {
        const ua = nx ? ay : ax, ub = nx ? by : bx;
        q(V(ax, ay, z0, ua, -z0 * 0.62, L, nx, ny, 0), V(bx, by, z0, ub, -z0 * 0.62, L, nx, ny, 0), V(bx, by, z1, ub, -z1 * 0.62, L, nx, ny, 0), V(ax, ay, z1, ua, -z1 * 0.62, L, nx, ny, 0));
      }
      if (topL != null) q(V(x0, y0, z1, x0, y0, topL, 0, 0, 1, MAT.ground), V(x1, y0, z1, x1, y0, topL, 0, 0, 1, MAT.ground), V(x1, y1, z1, x1, y1, topL, 0, 0, 1, MAT.ground), V(x0, y1, z1, x0, y1, topL, 0, 0, 1, MAT.ground));
    };
    const N_ARC = 14;
    for (let i = 0; i < NARCH; i++) {
      const ya = CK(i) + PH, yb = CK(i + 1) - PH, yc = (ya + yb) / 2;
      // the soffit: a barrel vault, axis across the viaduct
      for (let s = 0; s < N_ARC; s++) {
        const t0 = PI * s / N_ARC, t1 = PI * (s + 1) / N_ARC;
        const p = (t) => [yc + RC * Math.cos(t), SPRING + RZ * Math.sin(t)];
        const [y0, z0] = p(t0), [y1, z1] = p(t1), nm = (t) => [-Math.cos(t) * ZK, -Math.sin(t)];
        const n0 = nm(t0), n1 = nm(t1);
        const a = V(VX0, y0, z0, VX0, t0 * 4, LS, 0, n0[0], n0[1]), b = V(VX1, y0, z0, VX1, t0 * 4, LS, 0, n0[0], n0[1]);
        const c = V(VX1, y1, z1, VX1, t1 * 4, LS, 0, n1[0], n1[1]), d = V(VX0, y1, z1, VX0, t1 * 4, LS, 0, n1[0], n1[1]);
        q(a, b, c, d);
        // both faces: the voussoirs' ring, and the spandrel up to the cornice
        for (const [xf, nx] of [[VX0, -1], [VX1, 1]]) {
          const ring = 0.55;
          const r0 = (t) => [yc + RC * Math.cos(t), SPRING + RZ * Math.sin(t)], r1 = (t) => [yc + (RC + ring) * Math.cos(t), SPRING + (RZ + ring * 1.6) * Math.sin(t)];
          const A0 = r0(t0), A1 = r0(t1), B0 = r1(t0), B1 = r1(t1);
          q(V(xf, A0[0], A0[1], A0[0] * 2.4, t0 * 3, LV, nx, 0, 0), V(xf, A1[0], A1[1], A1[0] * 2.4, t1 * 3, LV, nx, 0, 0), V(xf, B1[0], B1[1], B1[0] * 2.4, t1 * 3 + 0.4, LV, nx, 0, 0), V(xf, B0[0], B0[1], B0[0] * 2.4, t0 * 3 + 0.4, LV, nx, 0, 0));
          const top = -0.55;
          q(V(xf, B0[0], B0[1], B0[0], -B0[1] * 0.62, LA, nx, 0, 0), V(xf, B1[0], B1[1], B1[0], -B1[1] * 0.62, LA, nx, 0, 0), V(xf, B1[0], top, B1[0], -top * 0.62, LA, nx, 0, 0), V(xf, B0[0], top, B0[0], -top * 0.62, LA, nx, 0, 0));
        }
      }
      // the spandrel over the springing between the ring and the pier's centre line, both ends
      for (const [xf, nx] of [[VX0, -1], [VX1, 1]]) for (const [yE, yP] of [[yc - RC - 0.55, CK(i)], [yc + RC + 0.55, CK(i + 1)]]) {
        q(V(xf, yP, SPRING, yP, -SPRING * 0.62, LA, nx, 0, 0), V(xf, yE, SPRING, yE, -SPRING * 0.62, LA, nx, 0, 0), V(xf, yE, -0.55, yE, 0.34, LA, nx, 0, 0), V(xf, yP, -0.55, yP, 0.34, LA, nx, 0, 0));
      }
    }
    // the piers, from the ground to the springing, a little batter and an impost band
    for (let k = 1; k < NARCH; k++) {
      const y = CK(k), g = Math.min(T(VX0 - 0.3, y), T(VX1 + 0.3, y), T(XV, y)) - 1.2;
      if (g >= SPRING) continue;
      box(VX0 - 0.18, y - PH - 0.08, g, VX1 + 0.18, y + PH + 0.08, Math.min(SPRING - 3, g + 3), LA);
      box(VX0, y - PH, g + 3, VX1, y + PH, SPRING - 0.3, LA);
      box(VX0 - 0.07, y - PH - 0.07, SPRING - 0.3, VX1 + 0.07, y + PH + 0.07, SPRING + 0.05, LC);
    }
    // the abutments, masonry from the ground to the deck, with wing walls
    for (const [y0, y1] of [[AB_N - 2, CK(0) + PH], [CK(NARCH) - PH, AB_S]]) {
      const g = Math.min(T(XV, y0), T(XV, y1), T(VX0 - 3, (y0 + y1) / 2), T(VX1 + 3, (y0 + y1) / 2)) - 2;
      box(VX0 - 2.6, y0, g, VX1 + 2.6, y1, -0.55, LA, null);
    }
    // the cornice, the deck and the parapets, the whole length
    const yA = AB_N, yB = AB_S;
    for (let y = yA; y < yB; y += 10) {
      const y2 = Math.min(yB, y + 10);
      for (const [xo, xi, nx] of [[VX0 - 0.12, VX0 + PAR, -1], [VX1 + 0.12, VX1 - PAR, 1]]) {
        // the string course under the parapet
        const xa = Math.min(xo, xi), xb = Math.max(xo, xi);
        box(nx < 0 ? xo : VX1 - 0.02, y, -0.62, nx < 0 ? VX0 + 0.02 : xo, y2, -0.3, LC, LC);
        // the parapet itself
        box(xa + (nx < 0 ? 0.12 : 0), y, -0.3, xb - (nx > 0 ? 0.12 : 0), y2, DECK + PARH, LA, LC);
      }
      // the trackbed between the parapets: the dead stretch
      q(V(VX0 + PAR, y, DECK, VX0 + PAR, y, LB, 0, 0, 1, MAT.ground), V(VX1 - PAR, y, DECK, VX1 - PAR, y, LB, 0, 0, 1, MAT.ground), V(VX1 - PAR, y2, DECK, VX1 - PAR, y2, LB, 0, 0, 1, MAT.ground), V(VX0 + PAR, y2, DECK, VX0 + PAR, y2, LB, 0, 0, 1, MAT.ground));
    }
    // 4. the rails: rusted on the dead stretch, bright on top north of the gate
    const LR = tex('t_p180_rail'), LRb = tex('t_p180_railb');
    for (const tc of TRACKS) for (const sgn of [-1, 1]) {
      const xr = tc + sgn * GAUGE / 2, w = 0.017, hgt = 0.075;
      for (let y = 0; y < yB; y += 10) {
        const y2 = Math.min(yB, y + 10), L = y2 <= GATE_Y ? LRb : LR, zb = DECK - 0.02;
        box(xr - w, y, zb, xr + w, y2, zb + hgt, L, L);
      }
    }
    void LBk;
    // 5. the river, standing still: a silver ribbon on the floor, its ripples drawn
    {
      const LRv = tex('t_p180_river'), pts = full ? RPTS : RPTS.filter((p2) => p2[0] > -160);
      let along = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), tx = (x1 - x0) / L, ty = (y1 - y0) / L;
        const w0 = 1.5 + vn(along * 0.05, 1, 401) * 0.8, w1 = 1.5 + vn((along + L) * 0.05, 1, 401) * 0.8;
        const p = (x, y, s, w, u) => { const px = x - ty * w * s, py = y + tx * w * s, g = surfAt(px, py); return B.vert(px, py, g.z + 0.08 + g.st * 0.03, u, (along + (x === x0 ? 0 : L)) / 3, LRv, -1, MAT.ground, 1, 0, 0, 1); };
        const a = p(x0, y0, -1, w0, 0), b = p(x0, y0, 1, w0, 1), c = p(x1, y1, 1, w1, 1), d = p(x1, y1, -1, w1, 0);
        q(a, b, c, d);
        along += L;
      }
    }
    // 6b. trees on the floor: copses, and the old hedgerows gone wild along the lines of fields nobody has worked since
    // 398 [PROPOSED]; a few up the lower walls. They stand still: there is no wind in them to move.
    if (full) {
      const LL = tex('t_p180_leaf'), LA2 = tex('t_p180_leafa'), LT = tex('t_p180_bark');
      const ca = Math.cos(0.21), sa = Math.sin(0.21);
      let count = 0;
      const tree = (x, y, sz, k, L) => {
        const z = T(x, y) - 0.25, h = 4.2 + 3.6 * sz, r = 0.85 + 0.9 * sz, N6 = 5;
        box(x - 0.1, y - 0.1, z, x + 0.1, y + 0.1, z + h * 0.42, LT, null, 2);
        const ring = (zz, rr) => { const pts = []; for (let i = 0; i < N6; i++) { const a = (i / N6) * TAU + k * 6; const w = rr * (0.8 + hh(i, (k * 977) | 0, 5) * 0.4); pts.push([x + Math.cos(a) * w, y + Math.sin(a) * w, zz, Math.cos(a), Math.sin(a)]); } return pts; };
        const r0 = ring(z + h * 0.32, r * 0.6), r1 = ring(z + h * (0.55 + 0.1 * sz), r), apex = [x + (hh(1, (k * 977) | 0, 9) - 0.5) * 0.4, y, z + h];
        for (let i = 0; i < N6; i++) {
          const a = r0[i], b = r0[(i + 1) % N6], c = r1[(i + 1) % N6], d = r1[i];
          q(V(a[0], a[1], a[2], a[0], a[2] * 0.3, L, a[3] * 0.6, a[4] * 0.6, -0.5, MAT.ground), V(b[0], b[1], b[2], b[0], b[2] * 0.3, L, b[3] * 0.6, b[4] * 0.6, -0.5, MAT.ground), V(c[0], c[1], c[2], c[0] + 1, c[2] * 0.3, L, c[3], c[4], 0.1, MAT.ground), V(d[0], d[1], d[2], d[0] + 1, d[2] * 0.3, L, d[3], d[4], 0.1, MAT.ground));
          const e = V(apex[0], apex[1], apex[2], apex[0], 0, L, 0, 0, 1, MAT.ground);
          B.tri(V(c[0], c[1], c[2], c[0], c[1], L, c[3] * 0.5, c[4] * 0.5, 0.8, MAT.ground), V(d[0], d[1], d[2], d[0], d[1], L, d[3] * 0.5, d[4] * 0.5, 0.8, MAT.ground), e); tris++;
          B.tri(V(a[0], a[1], a[2], a[0], a[1], L, 0, 0, -1, MAT.ground), V(b[0], b[1], b[2], b[0], b[1], L, 0, 0, -1, MAT.ground), V(x, y, r0[0][2], x, y, L, 0, 0, -1, MAT.ground)); tris++;
        }
        count++;
      };
      for (let gx = -640; gx < 90 && count < 720; gx += 4) for (let gy = 30; gy < 620 && count < 720; gy += 4) {
        const ix = gx / 4 | 0, iy = gy / 4 | 0, x = gx + hh(ix, iy, 701) * 4, y = gy + hh(ix, iy, 703) * 4;
        if (Math.abs(x - XV) < 7 && y > 40 && y < 500) continue;            // not on the line, nor under the viaduct
        if (x > 0 && x < W && y > 0 && y < 70) continue;                     // the rim by the cutting is bare
        if (x > 18 && y < 60) continue;
        const P = prof(x), fz = floorZ(x), z = T(x, y);
        if (z > fz + 16 || riverDist(x, y) < 3.2) continue;
        const u = x * ca + y * sa, v = -x * sa + y * ca;
        const hedge = ((((u % 86) + 86) % 86) < 1.6 || (((v % 58) + 58) % 58) < 1.6) && vn(u * 0.05, v * 0.05, 709) > 0.35;
        const copse = fbm(x * 0.009, y * 0.009, 711);
        const onWall = z > fz + 4;
        let p = 0.012;
        if (copse > 0.6) p = 0.5 * smooth(0.6, 0.72, copse); if (hedge) p = Math.max(p, 0.55); if (onWall) p *= 0.5;
        if (hh(ix, iy, 707) > p) continue;
        void P;
        tree(x, y, hh(ix, iy, 713), hh(ix, iy, 715), hh(ix, iy, 717) > 0.8 ? LA2 : LL);
      }
    }
    // 6. the depot's roof: slate, gabled along its length, and its chimney; the gate's stone posts
    {
      const LSl = tex('t_p180_slate'), LW = tex('t_p180_wall');
      const x0 = DEPOT_B.x0 - 0.25, x1 = DEPOT_B.x1 + 1.25, y0 = DEPOT_B.y0 - 0.25, y1 = DEPOT_B.y1 + 1.25, ym = (DEPOT_B.y0 + DEPOT_B.y1 + 1) / 2, zt = DEPOT_B.top, zr = zt + 1.9;
      const sl = (ya, yb, za, zb, ny) => q(V(x0, ya, za, x0, ya * 1.6, LSl, 0, ny * 0.6, 0.8, MAT.ground), V(x1, ya, za, x1, ya * 1.6, LSl, 0, ny * 0.6, 0.8, MAT.ground), V(x1, yb, zb, x1, yb * 1.6, LSl, 0, ny * 0.6, 0.8, MAT.ground), V(x0, yb, zb, x0, yb * 1.6, LSl, 0, ny * 0.6, 0.8, MAT.ground));
      sl(y0, ym, zt - 0.15, zr, -1); sl(y1, ym, zt - 0.15, zr, 1);
      for (const [xg, nx] of [[DEPOT_B.x0, -1], [DEPOT_B.x1 + 1, 1]]) { const a = V(xg, DEPOT_B.y0, zt, DEPOT_B.y0, 0, LW, nx, 0, 0), b = V(xg, DEPOT_B.y1 + 1, zt, DEPOT_B.y1 + 1, 0, LW, nx, 0, 0), c = V(xg, ym, zr, ym, -1.2, LW, nx, 0, 0); B.tri(a, b, c); B.tri(a, c, b); tris += 2; }
      box(DEPOT_B.x1 - 0.2, ym - 0.35, zt, DEPOT_B.x1 + 0.5, ym + 0.35, zr + 0.9, LW, LC);
      // the gate's posts, and the wicket's
      for (const [xp, hw] of [[21.78, 0.22], [26.9, 0.15], [28.08, 0.17]]) box(xp - hw, GATE_Y + 0.3, -0.3, xp + hw, GATE_Y + 0.7, 2.0, LA, LC);
    }
    // 7. keep only the vertices still used (the map's dropped cells made many)
    {
      const S = 12, used = new Int32Array(B.nv).fill(-1); let nv = 0;
      for (let i = 0; i < B.ni; i++) { const k = B.i[i]; if (used[k] < 0) used[k] = nv++; B.i[i] = used[k]; }
      const nvArr = new Float32Array(Math.max(4096, nv) * S);
      for (let k = 0; k < used.length; k++) if (used[k] >= 0) nvArr.set(B.v.subarray(k * S, k * S + S), used[k] * S);
      B.v = nvArr; B.nv = nv;
    }
    MESH.ms = now() - t0; MESH.full = full; MESH.tris = B.ni / 3;
    return tris;
  }

  // ================================================================ the 3D view: the Express, the gate (order 24)
  // vertices: pos(3), nrm(3), col(4: rgb, material), uv(2). Materials: 0 lit by the day; 1 lit, from the atlas; 2 the
  // car's lamp-lit inside; 3 a lamp's standing flame (glows); 4 inside, from the atlas
  const MeshB = () => { const a = []; return { a, v(x, y, z, nx, ny, nz, r, g, b, mt, u, w) { a.push(x, y, z, nx, ny, nz, r, g, b, mt, u || 0, w || 0); }, f32() { return new Float32Array(a); } }; };
  function quadM(M, p, n, c, mt, uv) {
    // p: four [x, y, z(game)]; n: [nx, ny, nz] GL; c: [r, g, b]
    const U = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const k of [0, 1, 2, 0, 2, 3]) M.v(p[k][0], p[k][1], p[k][2], n[0], n[1], n[2], c[0], c[1], c[2], mt, U[k][0], U[k][1]);
  }
  function boxM(M, x0, y0, z0, x1, y1, z1, c, mt, skip) {
    const s = skip || {};
    if (!s.t) quadM(M, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c, mt);
    if (!s.b) quadM(M, [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1], c.map((v) => v * 0.7), mt);
    if (!s.n) quadM(M, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], c, mt);
    if (!s.s) quadM(M, [[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], [0, 1, 0], c, mt);
    if (!s.w) quadM(M, [[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], [-1, 0, 0], c, mt);
    if (!s.e) quadM(M, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0], c, mt);
  }
  // the atlas: the notice on the gate, the Company's crest, the letterboard, the window frames
  const ATL = { w: 1024, h: 512 };
  const ATLAS = { notice: [0, 0, 512, 256], crest: [512, 0, 128, 128], letter: [640, 0, 384, 48], plank: [0, 256, 256, 128] };
  const uvOf = (r, u, v) => [(r[0] + u * r[2]) / ATL.w, (r[1] + v * r[3]) / ATL.h];
  function paintAtlas() {
    return canvas(ATL.w, ATL.h, (x) => {
      // the gate's planks, weathered, iron straps; the notice painted on them, painted over three times and still legible
      const [nx, ny, nw, nh] = ATLAS.notice;
      for (let p = 0; p < 16; p++) { const v = 52 + hh(p, 1, 501) * 18; x.fillStyle = `rgb(${v},${v + 10},${v + 2})`; x.fillRect(nx + p * 32, ny, 32, nh); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(nx + p * 32, ny, 1, nh); }
      for (let i = 0; i < 2600; i++) { const px = hh(i, 3, 503) * nw, py = hh(i, 5, 503) * nh, a = hh(i, 7, 503); x.fillStyle = a > 0.5 ? 'rgba(20,26,20,0.25)' : 'rgba(150,160,140,0.12)'; x.fillRect(nx + px, ny + py, 1 + (a > 0.9 ? 3 : 0), 1); }
      x.fillStyle = '#2a2622'; for (const sy of [20, nh - 30]) x.fillRect(nx, ny + sy, nw, 9);
      for (const sy of [20, nh - 30]) for (let k = 0; k < 16; k++) { x.fillStyle = '#4a4440'; x.fillRect(nx + 14 + k * 32, ny + sy + 3, 3, 3); }
      const lines = [['VELOCITY CORDON.', 'bold 30px Georgia, serif'], ['In the Valley, what is still stays still,', '19px Georgia, serif'], ['and what is moving goes on getting faster.', '19px Georgia, serif'], ['Nobody can tell which a thing is', '19px Georgia, serif'], ['until it is one or the other.', '19px Georgia, serif'], ['Do not throw anything. Do not stand in front', '19px Georgia, serif'], ['of anything you have thrown. Do not fire.', '19px Georgia, serif'], ['THE TRAMWAY COMPANY', 'bold 13px Georgia, serif']];
      x.textAlign = 'center';
      // three older coats first, each a little off, grey-white, then the newest
      for (let coat = 0; coat < 4; coat++) {
        const dx = [3, -2, 1, 0][coat], dy = [2, -1, -3, 0][coat], col = ['rgba(200,196,170,0.22)', 'rgba(214,206,180,0.26)', 'rgba(226,220,196,0.3)', 'rgba(238,234,214,0.95)'][coat];
        x.fillStyle = col; let yy = ny + 58;
        for (const [t, f] of lines) { x.font = f; x.fillText(t, nx + nw / 2 + dx, yy + dy, nw - 24); yy += f.indexOf('30px') >= 0 ? 32 : 22; }
      }
      // weather in the paint: flakes gone back to the wood
      for (let i = 0; i < 900; i++) { const px = hh(i, 11, 505) * nw, py = 40 + hh(i, 13, 505) * (nh - 70); if (hh(i, 15, 505) > 0.55) { const v = 52 + hh(i, 17, 505) * 18; x.fillStyle = `rgba(${v},${v + 10},${v + 2},0.85)`; x.fillRect(nx + px, ny + py, 2, 1 + (hh(i, 19, 505) > 0.8 ? 1 : 0)); } }
      // the crest: a brass ring, a winged wheel, on green
      const [cx, cy, cw] = ATLAS.crest; const ox = cx + cw / 2, oy = cy + cw / 2;
      x.fillStyle = '#17331f'; x.fillRect(cx, cy, cw, cw);
      x.strokeStyle = '#d4b060'; x.lineWidth = 7; x.beginPath(); x.arc(ox, oy, 52, 0, TAU); x.stroke();
      x.lineWidth = 3; x.beginPath(); x.arc(ox, oy, 22, 0, TAU); x.stroke();
      for (let k = 0; k < 8; k++) { const a = k * PI / 4; x.beginPath(); x.moveTo(ox + Math.cos(a) * 6, oy + Math.sin(a) * 6); x.lineTo(ox + Math.cos(a) * 22, oy + Math.sin(a) * 22); x.stroke(); }
      x.fillStyle = '#d4b060'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(ox + s * 24, oy - 4); x.quadraticCurveTo(ox + s * 44, oy - 26, ox + s * 50, oy - 6); x.quadraticCurveTo(ox + s * 40, oy - 2, ox + s * 24, oy + 6); x.fill(); }
      // the letterboard: INLAND EXPRESS in gilt
      const [lx, ly, lw, lh] = ATLAS.letter; x.fillStyle = '#132a1a'; x.fillRect(lx, ly, lw, lh); x.fillStyle = '#d8b766'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('INLAND  EXPRESS', lx + lw / 2, ly + 35, lw - 16);
      x.strokeStyle = '#b8954a'; x.lineWidth = 2; x.strokeRect(lx + 4, ly + 4, lw - 8, lh - 8);
      // plain planks (the gate's south face)
      const [px0, py0, pw, ph] = ATLAS.plank; for (let p = 0; p < 8; p++) { const v = 50 + hh(p, 9, 507) * 16; x.fillStyle = `rgb(${v},${v + 8},${v + 2})`; x.fillRect(px0 + p * 32, py0, 32, ph); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(px0 + p * 32, py0, 1, ph); }
      x.fillStyle = '#2a2622'; for (const sy of [10, ph - 20]) x.fillRect(px0, py0 + sy, pw, 9);
    });
  }
  // the car: seventy-odd feet of green lacquer and brass on two bogies, eleven windows a side, lit within; its people
  function buildCarMesh() {
    const M = MeshB(), cx = CAR.x, hw = 0.47, y0 = CAR.y0, y1 = CAR.y1, zf = DECK + 0.72, zb = zf + 1.28, zr = zb + 0.3;
    const GREEN = [0.1, 0.24, 0.15], DARK = [0.05, 0.11, 0.07], BRASS = [0.78, 0.6, 0.28], IRON = [0.12, 0.12, 0.13], CREAM = [0.95, 0.86, 0.66];
    const xw = cx - hw, xe = cx + hw;
    // the underframe and the bogies
    boxM(M, xw + 0.06, y0 + 0.1, DECK + 0.45, xe - 0.06, y1 - 0.1, zf, IRON, 0);
    for (const yb of [y0 + 1.0, y1 - 1.0]) {
      boxM(M, xw + 0.08, yb - 0.55, DECK + 0.2, xe - 0.08, yb + 0.55, DECK + 0.45, IRON, 0);
      for (const yw of [yb - 0.32, yb + 0.32]) for (const xs of [cx - GAUGE / 2, cx + GAUGE / 2]) boxM(M, xs - 0.04, yw - 0.17, DECK + 0.08, xs + 0.04, yw + 0.17, DECK + 0.42, [0.09, 0.08, 0.08], 0);
    }
    // the sides: panels below and above the windows, piers between; brass beading
    const NW = 11, wz0 = zf + 0.48, wz1 = zf + 1.06, span = (y1 - y0 - 0.5) / NW;
    for (const [xf, nx] of [[xw, -1], [xe, 1]]) {
      const n = [nx, 0, 0], face = (ya, yb, za, zb2, c, mt, uv) => quadM(M, nx < 0 ? [[xf, yb, za], [xf, ya, za], [xf, ya, zb2], [xf, yb, zb2]] : [[xf, ya, za], [xf, yb, za], [xf, yb, zb2], [xf, ya, zb2]], n, c, mt, uv);
      face(y0, y1, zf, wz0, GREEN, 0);
      face(y0, y1, wz1, zb, GREEN, 0);
      face(y0, y0 + 0.25, wz0, wz1, GREEN, 0); face(y1 - 0.25, y1, wz0, wz1, GREEN, 0);
      for (let k = 0; k < NW; k++) { const ya = y0 + 0.25 + k * span; face(ya, ya + 0.12, wz0, wz1, GREEN, 0); face(ya + span - 0.02, ya + span, wz0, wz1, GREEN, 0); }
      // brass beading at the waist, over the windows and at the cant rail
      const bx = xf + nx * 0.012;
      for (const [za, zz] of [[wz0 - 0.05, wz0], [wz1, wz1 + 0.05], [zb - 0.06, zb]]) quadM(M, nx < 0 ? [[bx, y1, za], [bx, y0, za], [bx, y0, zz], [bx, y1, zz]] : [[bx, y0, za], [bx, y1, za], [bx, y1, zz], [bx, y0, zz]], n, BRASS, 0);
      // the crest, mid-flank under the windows
      const ym = (y0 + y1) / 2, cr = 0.22, cz = (zf + wz0) / 2 - 0.02;
      const C = (u, v) => uvOf(ATLAS.crest, u, v);
      quadM(M, nx < 0 ? [[bx, ym + cr, cz - cr * 1.6], [bx, ym - cr, cz - cr * 1.6], [bx, ym - cr, cz + cr * 1.6], [bx, ym + cr, cz + cr * 1.6]] : [[bx, ym - cr, cz - cr * 1.6], [bx, ym + cr, cz - cr * 1.6], [bx, ym + cr, cz + cr * 1.6], [bx, ym - cr, cz + cr * 1.6]], n, [1, 1, 1], 1, [C(0, 1), C(1, 1), C(1, 0), C(0, 0)]);
      // the letterboard over the windows
      const Lr = (u, v) => uvOf(ATLAS.letter, u, v), lz0 = wz1 + 0.07, lz1 = zb - 0.08, lyA = ym - 1.7, lyB = ym + 1.7;
      quadM(M, nx < 0 ? [[bx, lyB, lz0], [bx, lyA, lz0], [bx, lyA, lz1], [bx, lyB, lz1]] : [[bx, lyA, lz0], [bx, lyB, lz0], [bx, lyB, lz1], [bx, lyA, lz1]], n, [1, 1, 1], 1, [Lr(0, 1), Lr(1, 1), Lr(1, 0), Lr(0, 0)]);
    }
    // the ends: a door with a glass, the gangway
    for (const [yf, ny] of [[y0, -1], [y1, 1]]) {
      const n = [0, ny, 0], face = (xa, xb, za, zb2, c, mt) => quadM(M, ny < 0 ? [[xa, yf, za], [xb, yf, za], [xb, yf, zb2], [xa, yf, zb2]] : [[xb, yf, za], [xa, yf, za], [xa, yf, zb2], [xb, yf, zb2]], n, c, mt);
      face(xw, cx - 0.16, zf, zb, GREEN, 0); face(cx + 0.16, xe, zf, zb, GREEN, 0);
      face(cx - 0.16, cx + 0.16, zf, wz0, DARK, 0); face(cx - 0.16, cx + 0.16, wz1, zb, DARK, 0);
      face(cx - 0.12, cx + 0.12, wz0, wz1, [0.95, 0.78, 0.45], 2);
      quadM(M, ny < 0 ? [[xw, yf, zb], [xe, yf, zb], [xe, yf, zr], [xw, yf, zr]] : [[xe, yf, zb], [xw, yf, zb], [xw, yf, zr], [xe, yf, zr]], n, DARK, 0);
      boxM(M, cx - 0.3, yf + (ny < 0 ? -0.18 : 0), zf - 0.1, cx + 0.3, yf + (ny < 0 ? 0 : 0.18), zf, IRON, 0);   // the end platform
    }
    // the roof: a low arc, and a clerestory down the middle
    const RS = 6;
    for (let s = 0; s < RS; s++) {
      const a0 = s / RS, a1 = (s + 1) / RS, X = (a) => xw + (xe - xw) * a, Z = (a) => zb + Math.sin(a * PI) * 0.26, N = (a) => { const dz = Math.cos(a * PI) * 0.26 * PI / (xe - xw); const l = Math.hypot(dz, 1); return [-dz / l * 1, 0, 1 / l]; };
      quadM(M, [[X(a0), y0, Z(a0)], [X(a1), y0, Z(a1)], [X(a1), y1, Z(a1)], [X(a0), y1, Z(a0)]], N((a0 + a1) / 2), [0.16, 0.17, 0.18], 0);
    }
    boxM(M, cx - 0.2, y0 + 0.4, zb + 0.24, cx + 0.2, y1 - 0.4, zb + 0.4, [0.15, 0.16, 0.17], 0, { b: true });
    // ---- inside, lamp-lit (it shows through the windows)
    const IN = (c) => c.map((v) => v * 0.9);
    const xi0 = xw + 0.03, xi1 = xe - 0.03;
    quadM(M, [[xi0, y0, zf + 0.01], [xi1, y0, zf + 0.01], [xi1, y1, zf + 0.01], [xi0, y1, zf + 0.01]], [0, 0, 1], IN([0.34, 0.22, 0.13]), 2);   // the floor
    quadM(M, [[xi0, y0, zb - 0.02], [xi0, y1, zb - 0.02], [xi1, y1, zb - 0.02], [xi1, y0, zb - 0.02]], [0, 0, -1], IN(CREAM), 2);           // the ceiling
    for (const [xf, nx] of [[xi0, 1], [xi1, -1]]) { for (const [za, zz, col] of [[zf, wz0, [0.3, 0.19, 0.11]], [wz1, zb, [0.78, 0.7, 0.52]]]) quadM(M, nx > 0 ? [[xf, y1, za], [xf, y0, za], [xf, y0, zz], [xf, y1, zz]] : [[xf, y0, za], [xf, y1, za], [xf, y1, zz], [xf, y0, zz]], [nx, 0, 0], IN(col), 2); }
    for (const [yf, ny] of [[y0 + 0.02, 1], [y1 - 0.02, -1]]) quadM(M, ny > 0 ? [[xi1, yf, zf], [xi0, yf, zf], [xi0, yf, zb], [xi1, yf, zb]] : [[xi0, yf, zf], [xi1, yf, zf], [xi1, yf, zb], [xi0, yf, zb]], [0, ny, 0], IN([0.42, 0.28, 0.16]), 2);
    for (const [xf, nx] of [[xi0, 1], [xi1, -1]]) {
      const pier = (ya, yb) => quadM(M, nx > 0 ? [[xf, yb, wz0], [xf, ya, wz0], [xf, ya, wz1], [xf, yb, wz1]] : [[xf, ya, wz0], [xf, yb, wz0], [xf, yb, wz1], [xf, ya, wz1]], [nx, 0, 0], IN([0.7, 0.6, 0.42]), 2);
      pier(y0, y0 + 0.25); pier(y1 - 0.25, y1);
      for (let k = 0; k < NW; k++) { const ya = y0 + 0.25 + k * span; pier(ya, ya + 0.12); pier(ya + span - 0.02, ya + span); }
    }
    // seats: pairs either side of the aisle, facing each other in bays; the luggage racks (brass) over the windows
    const PLUSH = [0.16, 0.3, 0.18];
    const seats = [];
    for (let k = 0; k < NW; k++) {
      const ym = y0 + 0.25 + (k + 0.5) * span, face = (k & 1) ? -1 : 1;
      for (const side of [-1, 1]) {
        const xa = side < 0 ? xi0 + 0.02 : cx + 0.12, xb = side < 0 ? cx - 0.12 : xi1 - 0.02;
        const ys = ym - face * span * 0.28;
        boxM(M, xa, ys - 0.13, zf, xb, ys + 0.13, zf + 0.3, IN(PLUSH), 2);
        boxM(M, xa, ys - face * 0.13 - (face > 0 ? 0.06 : 0), zf + 0.3, xb, ys - face * 0.13 + (face < 0 ? 0.06 : 0), zf + 0.82, IN(PLUSH), 2);
        seats.push({ x: (xa + xb) / 2, y: ys, side, face, k });
      }
      // the lamps, one to a bay, on the ceiling: brass, and a flame that has stood still since 398
      if (k % 2 === 0) { const ly = ym; boxM(M, cx - 0.05, ly - 0.05, zb - 0.14, cx + 0.05, ly + 0.05, zb - 0.02, IN(BRASS), 2); boxM(M, cx - 0.03, ly - 0.03, zb - 0.26, cx + 0.03, ly + 0.03, zb - 0.14, [1.6, 1.2, 0.55], 3); }
    }
    for (const side of [-1, 1]) { const xr = side < 0 ? xi0 + 0.02 : xi1 - 0.16; boxM(M, xr, y0 + 0.3, zb - 0.32, xr + 0.14, y1 - 0.3, zb - 0.29, IN(BRASS), 2); }
    // the people. Hats on. All looking out at the rain.
    const COATS = [[0.2, 0.17, 0.15], [0.14, 0.16, 0.22], [0.24, 0.2, 0.14], [0.18, 0.18, 0.18], [0.3, 0.14, 0.18], [0.12, 0.2, 0.16]], SKIN = [[0.86, 0.68, 0.55], [0.74, 0.54, 0.4], [0.6, 0.42, 0.3]];
    const person = (sx, sy, side, face, opts) => {
      const o = opts || {}, coat = IN(COATS[o.coat || 0]), skin = IN(SKIN[o.skin || 0]), hat = IN(o.hatC || [0.08, 0.07, 0.07]);
      const sc = o.child ? 0.6 : 1, z0 = o.z != null ? o.z : zf + 0.3, look = -side;   // they look out of the window on their own side
      const hx = sx + look * 0.04 * sc, w = 0.12 * sc;
      if (!o.child) boxM(M, sx - w, sy + face * 0.02, zf + 0.02, sx + w, sy + face * 0.2, z0, IN([0.1, 0.1, 0.1]), 2);   // legs to the floor
      if (o.reach) {
        // half-way out of his seat, his hand up to the rack
        boxM(M, sx - w, sy - 0.08, z0 + 0.15, sx + w, sy + 0.08, z0 + 0.72, coat, 2);
        boxM(M, sx - 0.07, sy - 0.06, z0 + 0.74, sx + 0.07, sy + 0.08, z0 + 0.92, skin, 2);
        boxM(M, sx - 0.08, sy - 0.07, z0 + 0.92, sx + 0.08, sy + 0.09, z0 + 0.98, hat, 2); boxM(M, sx - 0.05, sy - 0.04, z0 + 0.98, sx + 0.05, sy + 0.06, z0 + 1.06, hat, 2);
        const ax = side < 0 ? xi0 + 0.1 : xi1 - 0.1;
        boxM(M, Math.min(sx, ax) - 0.03, sy - 0.03, z0 + 0.62, Math.max(sx, ax) + 0.03, sy + 0.03, z0 + 0.68, coat, 2);
        boxM(M, ax - 0.03, sy - 0.03, z0 + 0.66, ax + 0.03, sy + 0.03, zb - 0.32, coat, 2);
        return;
      }
      boxM(M, sx - w, sy - 0.07 * sc, z0, sx + w, sy + 0.07 * sc, z0 + 0.5 * sc, coat, 2);                     // body
      boxM(M, sx - w * 0.9, sy - 0.02, z0, sx + w * 0.9, sy + face * 0.2 * sc, z0 + 0.1, coat, 2);            // lap
      boxM(M, hx - 0.065 * sc, sy - 0.06 * sc, z0 + 0.5 * sc, hx + 0.065 * sc, sy + 0.07 * sc, z0 + 0.68 * sc, skin, 2);   // head, turned to the window
      if (o.bonnet) { boxM(M, hx - 0.08 * sc, sy - 0.08 * sc, z0 + 0.62 * sc, hx + 0.08 * sc, sy + 0.06 * sc, z0 + 0.74 * sc, hat, 2); }
      else if (!o.child) { boxM(M, hx - 0.085, sy - 0.08, z0 + 0.67, hx + 0.085, sy + 0.09, z0 + 0.7, hat, 2); boxM(M, hx - 0.06, sy - 0.05, z0 + 0.7, hx + 0.06, sy + 0.07, z0 + 0.8, hat, 2); }
      else boxM(M, hx - 0.05, sy - 0.05, z0 + 0.66 * sc, hx + 0.05, sy + 0.05, z0 + 0.72 * sc, IN([0.6, 0.2, 0.2]), 2);   // a child's cap
    };
    // who sits where [PROPOSED but for the book's two]: fourteen of them, and the woman and the man in the third bay on the east side
    const who = [[0, 1, {}], [0, -1, { coat: 1, bonnet: true, hatC: [0.25, 0.1, 0.14], skin: 1 }], [1, 1, { coat: 2 }], [2, -1, { coat: 3 }], [3, 1, { coat: 4, bonnet: true, hatC: [0.18, 0.12, 0.1] }],
      [4, -1, { coat: 5 }], [5, 1, { coat: 1, skin: 2 }], [6, 1, { coat: 0 }], [6, -1, { coat: 2, bonnet: true, hatC: [0.12, 0.16, 0.24] }], [7, -1, { coat: 3, skin: 1 }], [8, 1, { coat: 4 }], [9, -1, { coat: 5 }], [10, 1, { coat: 2 }]];
    for (const [k, side, o] of who) { const s = seats.find((q2) => q2.k === k && q2.side === side); if (s) person(s.x, s.y, side, s.face, o); }
    { // "A woman had a child on her knee."
      const s = seats.find((q2) => q2.k === 2 && q2.side === 1); if (s) { person(s.x, s.y, 1, s.face, { coat: 4, bonnet: true, hatC: [0.3, 0.12, 0.16] }); person(s.x, s.y + s.face * 0.12, 1, s.face, { child: true, coat: 1, z: zf + 0.42, skin: 0 }); }
      // "A man was half-way out of his seat with his hand up to the luggage rack."
      const t = seats.find((q2) => q2.k === 3 && q2.side === 1); if (t) person(t.x + 0.02, t.y + t.face * 0.12, 1, t.face, { reach: true, coat: 0 });
    }
    return M.f32();
  }
  function buildGateMesh() {
    const M = MeshB(), y = GATE_Y + 0.5, t = 0.06, z0 = DECK + 0.05, z1 = DECK + 1.55;
    const leaf = (xa, xb) => {
      // seen from the north (facing south), east is on your left: the notice runs from x 26.75 (its left) to 22 (its right)
      const ua = (26.75 - xa) / 4.75, ub = (26.75 - xb) / 4.75;
      const N = (u, v) => uvOf(ATLAS.notice, u, v), P = (u, v) => uvOf(ATLAS.plank, u, v);
      quadM(M, [[xa, y - t, z0], [xb, y - t, z0], [xb, y - t, z1], [xa, y - t, z1]], [0, -1, 0], [1, 1, 1], 1, [N(ua, 1), N(ub, 1), N(ub, 0), N(ua, 0)]);   // the north face: the notice
      quadM(M, [[xb, y + t, z0], [xa, y + t, z0], [xa, y + t, z1], [xb, y + t, z1]], [0, 1, 0], [1, 1, 1], 1, [P(0, 1), P(1, 1), P(1, 0), P(0, 0)]);
      boxM(M, xa, y - t, z1, xb, y + t, z1 + 0.06, [0.22, 0.24, 0.2], 0, { b: true, n: true, s: true });
      boxM(M, xa, y - t, z0 - 0.02, xb, y + t, z0, [0.2, 0.2, 0.18], 0, { t: true });
    };
    leaf(22.0, 24.4); leaf(24.4, 26.75);
    // the chain between the leaves, and its padlock
    for (let k = 0; k < 6; k++) boxM(M, 24.44 + (k & 1) * 0.02, y - t - 0.04, z0 + 0.62 + k * 0.05, 24.56 - (k & 1) * 0.02, y - t - 0.01, z0 + 0.66 + k * 0.05, [0.3, 0.27, 0.24], 0);
    boxM(M, 24.46, y - t - 0.06, z0 + 0.5, 24.54, y - t - 0.02, z0 + 0.62, [0.42, 0.34, 0.2], 0);
    // the wicket, open, swung back along the cutting's side
    const wx = 27.98, P = (u, v) => uvOf(ATLAS.plank, u, v);
    quadM(M, [[wx, y, z0], [wx, y + 0.9, z0], [wx, y + 0.9, DECK + 1.15], [wx, y, DECK + 1.15]], [1, 0, 0], [1, 1, 1], 1, [P(0, 1), P(0.4, 1), P(0.4, 0.3), P(0, 0.3)]);
    quadM(M, [[wx - 0.04, y + 0.9, z0], [wx - 0.04, y, z0], [wx - 0.04, y, DECK + 1.15], [wx - 0.04, y + 0.9, DECK + 1.15]], [-1, 0, 0], [1, 1, 1], 1, [P(0, 1), P(0.4, 1), P(0.4, 0.3), P(0, 0.3)]);
    // the platelayers' handcart, the pump and the stacked sleepers in the yard
    boxM(M, 26.25, 43.7, DECK + 0.3, 27.0, 44.7, DECK + 0.42, [0.32, 0.24, 0.16], 0); for (const yy of [43.85, 44.55]) boxM(M, 26.3, yy - 0.06, DECK, 26.95, yy + 0.06, DECK + 0.3, [0.14, 0.13, 0.13], 0);
    boxM(M, 31.1, 45.5, 0, 31.3, 45.7, 0.9, [0.16, 0.16, 0.17], 0); boxM(M, 31.3, 45.25, 0, 32.1, 45.95, 0.35, [0.34, 0.34, 0.33], 0);
    for (let l = 0; l < 4; l++) for (let k = 0; k < 6; k++) { const along = l & 1; if (along) boxM(M, 40.0 + k * 0.15, 45.7, l * 0.09, 40.12 + k * 0.15, 46.6, l * 0.09 + 0.09, [0.2 + (k % 3) * 0.02, 0.15, 0.1], 0); else boxM(M, 39.95, 45.72 + k * 0.15, l * 0.09, 40.85, 45.84 + k * 0.15, l * 0.09 + 0.09, [0.21, 0.15 + (k % 2) * 0.02, 0.1], 0); }
    return M.f32();
  }
  const VS_O = `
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
  const FS_O = `
in vec3 vPos; in vec3 vNrm; in vec3 vCol; flat in float vMat; in vec2 vUV;
uniform sampler2D uP180Atlas;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  int m = int(vMat + 0.5);
  vec3 a = vCol; float em = 0.0;
  if (m == 1 || m == 4) { vec4 t = texture(uP180Atlas, vUV); a *= t.rgb; }
  vec3 c;
  if (m == 2 || m == 4) { vec3 n = normalize(vNrm); float k = 0.42 + 0.5 * clamp(n.z * 0.5 + 0.5, 0.0, 1.0) + 0.12 * abs(n.y); c = a * vec3(1.0, 0.8, 0.55) * k * 1.05; em = 0.0; }
  else if (m == 3) { c = a; em = 1.0; }
  else {
    vec3 n = normalize(vNrm);
    R3DSurf s; s.albedo = a; s.pos = vPos; s.nrm = abs(n.y) > 0.5 ? vec3(-1.0, 0.0, 0.0) : n;   // the car's ends: the engine's occlusion along y reads the deck and goes black, so light them as the west flank, a shade darker s.side = abs(n.x) > 0.5 ? 0.82 : 1.0; s.mat = 4.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
    c = r3dShade(s); if (abs(n.y) > 0.5) c *= 0.86;
    // lacquer and brass take a little of the sky
    if (m == 0 && vCol.g > vCol.r * 1.6 && vCol.g < 0.3) { vec3 vd = normalize(vPos - uEye.xyz); c += vec3(0.05, 0.07, 0.06) * pow(1.0 - abs(dot(vd, n)), 3.0); }
  }
  if (m == 2 || m == 4 || m == 3) {
    // the inside is lit by its own lamps, and the air between still hazes it
    float d = length(vPos - uEye.xyz); float f = clamp(d * uFog.w, 0.0, 1.0); f = f * f;
    c = mix(c, uFogPx.rgb, f * 0.85);
  }
  oColor = vec4(c, 1.0); oAux = vec4((em > 0.5 ? 8.0 : 4.0) / 255.0, em, 0.0, 1.0);
}`;
  const GO = { prog: null, vao: null, vbo: null, n: 0, tex: null, uAt: null, built: false, ms: 0 };
  function initO(gl) {
    try {
      GO.prog = R3D.program(VS_O, FS_O, {});
      GO.vao = gl.createVertexArray(); gl.bindVertexArray(GO.vao);
      GO.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GO.vbo); gl.bufferData(gl.ARRAY_BUFFER, 48, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 24);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 48, 40);
      gl.bindVertexArray(null);
      const at = paintAtlas();
      GO.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, GO.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      GO.built = false;
    } catch (e) { warnOnce('init opaque', e); }
  }
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const passO = {
    name: 'valley180', order: 24,
    init(gl) { initO(gl); },
    enabled(F) { return on() && active() && !!(F.map && F.map.id === MAP); },
    draw(gl, F) {
      const t0 = now();
      if (!GO.prog || !GO.prog.p || !GO.vao) return;
      if (!GO.built) { const a = buildCarMesh(), b = buildGateMesh(), all = new Float32Array(a.length + b.length); all.set(a, 0); all.set(b, a.length); gl.bindBuffer(gl.ARRAY_BUFFER, GO.vbo); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW); GO.n = all.length / 12; GO.built = true; }
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      R3D.use(GO.prog);
      if (GO.uAt === null) GO.uAt = gl.getUniformLocation(GO.prog.p, 'uP180Atlas');
      gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, GO.tex); if (GO.uAt) gl.uniform1i(GO.uAt, 9);
      gl.bindVertexArray(GO.vao); gl.drawArrays(gl.TRIANGLES, 0, GO.n); gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE0);
      GO.ms = now() - t0;
    },
    dispose(gl) { try { if (GO.vbo) gl.deleteBuffer(GO.vbo); if (GO.vao) gl.deleteVertexArray(GO.vao); if (GO.tex) gl.deleteTexture(GO.tex); } catch (e) { /* fine */ } GO.vbo = GO.vao = GO.tex = null; GO.built = false; GO.uAt = null; },
  };

  // ================================================================ the 3D view: the standing rain and what moves (order 36)
  // A curtain with edges: a band of still drops astride the viaduct, clear air either side. Far off it is a veil of
  // silver-grey hung in sheets that stand in the world (so it keeps still as you move), fading out near you so the near
  // air is clear; near to, each drop is its own glass bead (a point drawn as a bead with a dark rim and a bright highlight,
  // placed in the vertex shader on a world-fixed lattice round you: nothing per drop on the CPU), large near you, smaller
  // and fainter with distance, then haze. They hang: no drift ("standing still", Book Three 49). By day silver, at dusk the
  // sunset's colours, faint by night.
  const RAIN_GLSL = `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n21(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
// how far into the band a point stands (game units for z): > 0 inside
float p180Band(vec3 p, vec4 E) {
  float z = p.z / uRight.w;
  float near = smoothstep(14.0, 4.0, abs(p.x - 24.5));
  float edge = E.x + (1.0 - near) * (n21(vec2(p.x * 0.06, z * 0.07)) - 0.5) * 14.0 + (n21(vec2(p.x * 0.21, z * 0.19) + 7.0) - 0.5) * 4.0 * (1.0 - near * 0.6) + max(0.0, z) * 0.05;
  float west = E.z + (n21(vec2(p.y * 0.04, z * 0.05)) - 0.5) * 6.0, east = E.w + (n21(vec2(p.y * 0.04, z * 0.05) + 11.0) - 0.5) * 6.0;
  float top = E.y + (n21(vec2(p.x * 0.03, p.y * 0.03) + 3.0) - 0.5) * 24.0;
  return min(min(p.y - edge, min(p.x - west, east - p.x)), min(top - z, 486.0 - p.y));
}`;
  const VS_C = `
layout(location=0) in vec4 aP;     // x, y, z (game units), the sheet's facing (0: a plane of constant x, 1: of constant y)
out vec3 vPos; flat out float vK;
void main() { vec3 p = vec3(aP.xy, aP.z * uRight.w); vPos = p; vK = aP.w; gl_Position = uViewProj * vec4(p, 1.0); }`;
  const FS_C = RAIN_GLSL + `
in vec3 vPos; flat in float vK;
uniform vec4 uP180Rain;    // rgb the rain's colour by the light, w the veil per sheet
uniform vec4 uP180Edge;    // x the north face by the line, y the top, z the band's west side, w its east side
uniform vec4 uP180Car;     // the car's middle (GL), w how much its lamps show
uniform vec3 uP180Sun;     // the light the beads catch
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  float into = p180Band(vPos, uP180Edge);
  float dens = smoothstep(-1.2, 1.2, into);
  if (dens < 0.01) discard;
  vec3 vd = vPos - uEye.xyz; float dist = length(vd); vd /= dist;
  vec3 nrm = vK < 0.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  // a sheet seen edge-on, or standing close beside you, would draw a bright seam: those fade out
  float facing = abs(dot(vd, nrm)), fade = smoothstep(0.15, 0.55, facing) * smoothstep(4.0, 14.0, abs(dot(vPos - uEye.xyz, nrm)));
  float z = vPos.z / uRight.w;
  vec2 q = vK < 0.5 ? vec2(vPos.y, vPos.z) : vec2(vPos.x, vPos.z);
  // the veil: soft, with broad faint strings of drops running down it; clear in the near air (the beads round you are
  // drawn one by one), thickening into a silver haze with distance
  float strings = 0.8 + 0.4 * n21(vec2(q.x * 0.55 + vK * 9.0, q.y * 0.05));
  float nearClear = smoothstep(6.0, 40.0, dist);
  // near the band, looking down its length, every far cross-sheet lines up behind the next and they would stack into a
  // shaft of light: there the cross-sheets thin out deeper into the band, past its face (from the rim road and the Combe
  // they stay whole)
  if (vK > 0.5) nearClear *= mix(smoothstep(110.0, 25.0, vPos.y - uP180Edge.x), 1.0, max(smoothstep(uP180Edge.x - 60.0, uP180Edge.x - 120.0, uEye.y), smoothstep(30.0, 60.0, abs(uEye.x - 0.5 * (uP180Edge.z + uP180Edge.w)))));
  float veil = uP180Rain.w * dens * fade * nearClear * (0.8 + 0.4 * n21(vec2(q.x * 0.05, z * 0.015)));
  vec3 dc = vPos - uP180Car.xyz; dc.y *= 0.45; float warm = uP180Car.w * exp(-dot(dc, dc) / 7.0);
  float a = veil * strings * (1.0 + warm * 1.2) * (vK > 0.5 ? 1.5 : 1.0);   // the cross-sheets carry the face as you come down the deck
  vec3 col = uP180Rain.rgb * (0.95 + 0.2 * smoothstep(30.0, 160.0, dist)) * strings + warm * vec3(1.0, 0.72, 0.38) * 0.35;
  float fg = clamp(dist * uFog.w, 0.0, 1.0); col = mix(col, uFogPx.rgb, fg * fg * 0.7);
  oColor = vec4(col, clamp(a, 0.0, 0.92)); oAux = vec4(0.0);
}`;
  // a glass bead on a point sprite: nearly clear in the middle, a dark rim, a bright highlight up and to the left and a
  // little caustic opposite; small on screen it is only a soft dot
  const GLASS_GLSL = `
vec4 p180Glass(vec2 q, vec3 tint, vec3 sun, float px) {
  float r = length(q * vec2(1.0, 0.9));
  float body = 1.0 - smoothstep(0.86, 1.0, r);
  float rim = smoothstep(0.7, 0.92, r) * body;
  float hl = smoothstep(0.26, 0.0, length(q - vec2(-0.3, -0.38)));
  float ca = smoothstep(0.4, 0.0, length(q - vec2(0.12, 0.5)));
  float big = smoothstep(2.5, 7.0, px);
  // the world turned upside down inside it: the sky's light low in the bead, the ground's dark high
  float inv = clamp(q.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 inside = mix(tint * 0.38, tint * 1.25 + sun * 0.18, smoothstep(0.2, 0.85, inv));
  vec3 c = mix(inside, tint * 0.2, rim * 0.8) + sun * (hl * 1.7 + ca * 0.55);
  c = mix(tint * 1.05, c, big);
  float a = mix(0.55 * body, 0.55 * body + 0.25 * rim + 0.9 * hl + 0.25 * ca, big);
  return vec4(c, clamp(a, 0.0, 1.0));
}`;
  // the near drops, each its own bead, on a lattice round the camera (no buffer: the vertex id is the drop)
  const BN = { x: 40, y: 40, z: 14, sx: 0.9, sz: 0.9 };   // 22,400 lattice nodes over 36 cells, a bead in about two of five
  const VS_B = RAIN_GLSL + `
uniform vec4 uP180Edge; uniform vec4 uP180Cam; uniform vec4 uP180Box; uniform vec4 uP180Box2; uniform vec4 uP180Car;
out float vA; out float vS; out float vW; out float vF;
uint p180hu(ivec3 c) { uint h = uint(c.x) * 374761393u + uint(c.y) * 668265263u + uint(c.z) * 1442695041u; h = (h ^ (h >> 13u)) * 1274126177u; h ^= h >> 16u; return h; }
float p180hf(ivec3 c, int s) { return float(p180hu(c + ivec3(s * 17, s * 31, s * 7)) & 0xffffffu) / 16777216.0; }
void main() {
  int id = gl_VertexID, NX = ${BN.x}, NY = ${BN.y}, NZ = ${BN.z};
  ivec3 o = ivec3(floor(uP180Cam.x / ${BN.sx}), floor(uP180Cam.y / ${BN.sx}), floor(uP180Cam.z / ${BN.sz})) - ivec3(NX / 2, NY / 2, NZ / 2);
  ivec3 c = o + ivec3(id % NX, (id / NX) % NY, id / (NX * NY));
  vec3 p = (vec3(c) + vec3(0.5 + (p180hf(c, 1) - 0.5) * 0.3, 0.5 + (p180hf(c, 2) - 0.5) * 0.3, 0.5 + (p180hf(c, 3) - 0.5) * 0.5)) * vec3(${BN.sx}, ${BN.sx}, ${BN.sz});
  vec3 gp = vec3(p.xy, p.z * uRight.w);
  bool keep = p180hf(c, 4) < 0.42 && p180Band(gp, uP180Edge) > 0.0;
  if (abs(p.x - 24.5) < 1.95 && p.z < 0.02) keep = false;                                                   // the deck
  if (p.x > uP180Car.x / 1.0 - 0.6 && p.x < uP180Car.x + 0.6 && abs(p.y - uP180Box2.x) < uP180Box2.y && p.z < 2.4) keep = false;   // the car
  if (p.x > uP180Box.x && p.x < uP180Box.y && p.y > uP180Box.z && p.y < uP180Box.w && p.z > uP180Box2.z && p.z < uP180Box2.w) keep = false;   // the fringe: drops of their own
  vec4 cp = uViewProj * vec4(gp, 1.0);
  float d = length(gp - uEye.xyz);
  vA = keep ? smoothstep(${(BN.x * BN.sx * 0.5).toFixed(2)}, ${(BN.x * BN.sx * 0.3).toFixed(2)}, length(p.xy - uP180Cam.xy)) : 0.0;
  vW = p180hf(c, 5);
  float s = (0.075 + 0.04 * p180hf(c, 6)) * 242.42 * uUp.w / max(0.05, cp.w); vS = s / uUp.w;
  vA *= smoothstep(0.5, 1.3, cp.w) * mix(0.35, 1.0, smoothstep(1.5, 5.0, s / uUp.w));
  vF = clamp(d * uFog.w, 0.0, 1.0);
  gl_Position = vA > 0.01 ? cp : vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = clamp(s, 1.0, 16.0 * uUp.w);
}`;
  const FS_B = GLASS_GLSL + `
in float vA; in float vS; in float vW; in float vF;
uniform vec4 uP180Rain; uniform vec3 uP180Sun;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; if (dot(q, q) > 1.0 || vA <= 0.0) discard;
  vec4 g = p180Glass(q, uP180Rain.rgb * (0.85 + 0.3 * vW), uP180Sun, vS);
  g.rgb = mix(g.rgb, uFogPx.rgb, vF * vF * 0.8);
  oColor = vec4(g.rgb, g.a * vA); oAux = vec4(0.0);
}`;
  // what moves, and the fringe drops (a negative size: drawn as glass beads; else round puffs)
  const VS_P = `
layout(location=0) in vec4 aP;     // x, y, z (game units), size (GL units)
layout(location=1) in vec4 aC;     // rgb, alpha
out vec4 vC; out float vS;
out float vB;
void main() {
  vec3 p = vec3(aP.xy, aP.z * uRight.w); vec4 cp = uViewProj * vec4(p, 1.0); gl_Position = cp; float d = max(0.05, cp.w);
  bool bead = aP.w < 0.0; float w = abs(aP.w); float s = w * 242.42 * uUp.w / d; vS = bead ? s / uUp.w : s; vB = bead ? 1.0 : 0.0; vC = aC;
  gl_PointSize = clamp(s, 1.0, (bead ? 16.0 : w < 0.06 ? 7.0 : 40.0) * uUp.w);
  if (bead) vC.a *= smoothstep(0.5, 1.3, cp.w) * smoothstep(18.0, 10.0, cp.w) * mix(0.35, 1.0, smoothstep(1.5, 5.0, s / uUp.w));
  else vC.a *= w < 0.06 ? smoothstep(0.6, 1.6, s) * smoothstep(0.35, 0.9, cp.w) : clamp(s, 0.25, 1.0);
}`;
  const FS_P = GLASS_GLSL + `
in vec4 vC; in float vS; in float vB;
uniform vec3 uP180Sun;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  if (vB > 0.5) { if (dot(q, q) > 1.0) discard; vec4 g = p180Glass(q, vC.rgb, uP180Sun, vS); oColor = vec4(g.rgb, g.a * vC.a); oAux = vec4(0.0); return; }
  float r = dot(q, q); if (r > 1.0) discard; float k = vS > 2.5 ? smoothstep(1.0, 0.2, r) : 1.0; oColor = vec4(vC.rgb, vC.a * k); oAux = vec4(0.0);
}`;
  const GC = { cprog: null, pprog: null, bprog: null, bvao: null, cvao: null, cvbo: null, cn: 0, pvao: null, pvbo: null, dvbo: null, dvao: null, dn: 0, U: {}, lvao: null, lvbo: null, ms: 0 };
  function buildSheets() {
    const out = [], zb = -32, zt = CUR.top + 14, x0 = CUR.x0 - 5, x1 = CUR.x1 + 5, y0 = EDGE - 12, y1 = CUR.south;
    // along the band (planes of constant x), across its thickness
    const sx = fxOn() ? 6 : 12; for (let x = CUR.x0 - 3; x <= CUR.x1 + 3; x += sx) out.push(x, y0, zb, 0, x, y1, zb, 0, x, y1, zt, 0, x, y0, zb, 0, x, y1, zt, 0, x, y0, zt, 0);
    // across it (planes of constant y), down its length
    const sy = fxOn() ? 8 : 16; for (let y = EDGE - 3; y <= y1; y += sy) out.push(x0, y, zb, 1, x1, y, zb, 1, x1, y, zt, 1, x0, y, zb, 1, x1, y, zt, 1, x0, y, zt, 1);
    return new Float32Array(out);
  }
  function initC(gl) {
    try {
      GC.cprog = R3D.program(VS_C, FS_C, {});
      GC.pprog = R3D.program(VS_P, FS_P, {});
      GC.bprog = R3D.program(VS_B, FS_B, {});
      GC.bvao = gl.createVertexArray();
      GC.cvao = gl.createVertexArray(); gl.bindVertexArray(GC.cvao); GC.cvbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GC.cvbo);
      const sh = buildSheets(); gl.bufferData(gl.ARRAY_BUFFER, sh, gl.STATIC_DRAW); GC.cn = sh.length / 4; GC.cFx = fxOn();
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
      const mk = () => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, 32, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); return [vao, vbo]; };
      [GC.dvao, GC.dvbo] = mk(); [GC.pvao, GC.pvbo] = mk(); [GC.lvao, GC.lvbo] = mk();
      gl.bindVertexArray(null);
      GC.U = {}; dropsDirty = true;
    } catch (e) { warnOnce('init rain', e); }
  }
  // the rain's colour by the light: silver by day, the sunset's colours at dusk, faint by night; and the light on the beads
  function rainLight(F) {
    const env = F.env || {}, day = clamp(env.skyDay != null ? env.skyDay : 1, 0, 1);
    let sun = [1, 0.96, 0.88], hor = [0.78, 0.84, 0.92];
    try { if (typeof LIGHT21 !== 'undefined' && LIGHT21.P && LIGHT21.P.sunC) { sun = LIGHT21.P.sunC.slice(0, 3); hor = (LIGHT21.P.hor || hor).slice(0, 3); } } catch (e) { /* the defaults */ }
    const warm = clamp((sun[0] - sun[2]) * 1.8, 0, 1) * day, k = 0.1 + 0.8 * day;
    const silver = [0.8, 0.83, 0.88], dusk = [sun[0] * 0.6 + hor[0] * 0.4, sun[1] * 0.6 + hor[1] * 0.4, sun[2] * 0.6 + hor[2] * 0.4];
    const tint = silver.map((v, i) => mix(v * k, dusk[i] * 0.85, warm * 0.7) + (1 - day) * [0.04, 0.05, 0.08][i]);
    const glint = [0, 1, 2].map((i) => clamp(sun[i] * day * 0.9 + (1 - day) * [0.16, 0.18, 0.24][i], 0, 1.6));
    return { tint, glint, day };
  }
  const uni = (gl, pr, name) => { const k = pr.p; GC.U[name] = GC.U[name] || new Map(); if (!GC.U[name].has(k)) GC.U[name].set(k, gl.getUniformLocation(k, name)); return GC.U[name].get(k); };
  const passC = {
    name: 'valley180-rain', order: 36,
    init(gl) { initC(gl); },
    enabled(F) { return on() && active() && !!(F.map && F.map.id === MAP); },
    draw(gl, F) {
      const t0 = now();
      if (!GC.cprog || !GC.cprog.p || !GC.pprog || !GC.pprog.p) return;
      if (GC.cFx !== fxOn()) { const sh = buildSheets(); gl.bindBuffer(gl.ARRAY_BUFFER, GC.cvbo); gl.bufferData(gl.ARRAY_BUFFER, sh, gl.STATIC_DRAW); GC.cn = sh.length / 4; GC.cFx = fxOn(); }
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      const L = rainLight(F), carW = 0.2 + 0.8 * (1 - L.day), c = Engine.cam;
      const common = (pr) => {
        gl.uniform4f(uni(gl, pr, 'uP180Rain'), L.tint[0], L.tint[1], L.tint[2], fxOn() ? 0.055 : 0.1);
        gl.uniform4f(uni(gl, pr, 'uP180Edge'), EDGE, CUR.top, CUR.x0, CUR.x1);
        gl.uniform4f(uni(gl, pr, 'uP180Car'), CAR.x, (CAR.y0 + CAR.y1) / 2, (DECK + 1.4) * ZK, carW);
        gl.uniform3f(uni(gl, pr, 'uP180Sun'), L.glint[0], L.glint[1], L.glint[2]);
      };
      // the veil
      R3D.use(GC.cprog); common(GC.cprog);
      gl.bindVertexArray(GC.cvao); gl.drawArrays(gl.TRIANGLES, 0, GC.cn);
      // the drops round you, one bead each, when you are near the band
      const nearBand = c.x > CUR.x0 - 12 && c.x < CUR.x1 + 12 && c.y > EDGE - 14;
      if (fxOn() && nearBand && GC.bprog && GC.bprog.p) {
        R3D.use(GC.bprog); common(GC.bprog);
        gl.uniform4f(uni(gl, GC.bprog, 'uP180Cam'), c.x, c.y, (c.z || 0.88), 0);
        gl.uniform4f(uni(gl, GC.bprog, 'uP180Box'), DROP_BOX.x0, DROP_BOX.x1, DROP_BOX.y0, DROP_BOX.y1);
        gl.uniform4f(uni(gl, GC.bprog, 'uP180Box2'), (CAR.y0 + CAR.y1) / 2, (CAR.y1 - CAR.y0) / 2 + 0.1, DROP_BOX.z0, DROP_BOX.z1);
        gl.bindVertexArray(GC.bvao); gl.drawArrays(gl.POINTS, 0, BN.x * BN.y * BN.z);
      }
      // the fringe's drops (they burst when you walk into them): beads too
      R3D.use(GC.pprog); common(GC.pprog);
      if (fxOn()) {
        if (!DROPS) buildDrops();
        const night = 1 - L.day;
        if (dropsDirty || Math.abs((GC.dropNight || 0) - night) > 0.1 || GC.dropT !== L.tint.join()) {
          GC.dropNight = night; GC.dropT = L.tint.join();
          const n = DROPS.length / 4, a = new Float32Array(n * 8); let w = 0;
          for (let i = 0; i < DROPS.length; i += 4) { if (R.burst.has(i)) continue; const v = 0.55 + DROPS[i + 3] * 0.3, dcx = DROPS[i] - CAR.x, dcy = (DROPS[i + 1] - (CAR.y0 + CAR.y1) / 2) * 0.45, dcz = (DROPS[i + 2] - 1.4) * ZK, wm = carW * Math.exp(-(dcx * dcx + dcy * dcy + dcz * dcz) / 4); a.set([DROPS[i], DROPS[i + 1], DROPS[i + 2], -(0.075 + 0.04 * DROPS[i + 3]), L.tint[0] * v + wm * 0.45, L.tint[1] * v + wm * 0.25, L.tint[2] * v, 1], w); w += 8; }
          gl.bindBuffer(gl.ARRAY_BUFFER, GC.dvbo); gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, w), gl.STATIC_DRAW); GC.dn = w / 8; dropsDirty = false;
        }
        if (Math.abs(c.x - XV) < 40 && Math.abs(c.y - EDGE) < 60 && GC.dn) { gl.bindVertexArray(GC.dvao); gl.drawArrays(gl.POINTS, 0, GC.dn); }
      }
      // what moves: streaks of burst drops, the stone and its line of white, its dust, holes, the spark on the head-wall
      const P = [], Ls = [];
      const pt = (x, y, z, s, r, g, b, a) => P.push(x, y, z, s, r, g, b, a);
      const ln = (x0, y0, z0, x1, y1, z1, r, g, b, a) => Ls.push(x0, y0, z0, 0, r, g, b, a, x1, y1, z1, 0, r, g, b, a * 0.2);
      for (const s of R.streaks) { const sp = Math.hypot(s.vx, s.vy, s.vz), k = Math.min(0.6, sp * 0.03); ln(s.x, s.y, s.z, s.x - s.vx * k, s.y - s.vy * k, s.z - s.vz * k, 1.3, 1.35, 1.4, clamp(1 - s.t / 2.5, 0, 1)); pt(s.x, s.y, s.z, 0.012, 1.4, 1.45, 1.5, clamp(1 - s.t / 2.5, 0, 1)); }
      for (const s of R.stones) {
        if (!s.gone) { const sp = Math.hypot(s.vx, s.vy, s.vz), k = Math.min(3, 0.05 + sp * 0.012); pt(s.x, s.y, s.z + 0.08, 0.14, 0.78, 0.76, 0.7, 1); ln(s.x, s.y, s.z + 0.08, s.x - s.vx * k / sp * 2, s.y - s.vy * k / sp * 2, s.z + 0.08 - s.vz * k / sp * 2, 0.95, 0.92, 0.84, 0.85); }
        // the needle through the silk: every drop it touched, burst and running
        for (let i = 0; i + 4 <= s.trail.length; i += 4) { const age = R.clock - s.trail[i + 3]; if (age > 6) continue; const a = clamp(1 - age / 6, 0, 1); const j = (i >> 2); const ox = (hh(j, 1, 601) - 0.5) * age * age * 0.6, oy = (hh(j, 3, 601) - 0.5) * age * age * 0.6, oz = -(age * age) * 0.2; ln(s.trail[i], s.trail[i + 1], s.trail[i + 2], s.trail[i] + ox, s.trail[i + 1] + oy, s.trail[i + 2] + oz, 1.5, 1.55, 1.6, a); }
      }
      for (let i = 0; i < R.dust.length; i += 5) {
        const age = R.clock - R.dust[i + 3];
        const a = age < 0 ? 0 : clamp(1 - age / 9, 0, 1) * 0.5; if (a <= 0.01) continue;
        pt(R.dust[i] + R.dust[i + 4] * age * 0.3, R.dust[i + 1], R.dust[i + 2] + 0.3 + Math.sqrt(Math.max(0, age)) * 0.7, 0.9 + age * 0.55, 0.74, 0.66, 0.52, a * 1.3);
      }
      for (const hl of R.holes) pt(hl.x, hl.y, hl.z + 0.25, hl.r * 2, 0.04, 0.035, 0.03, 0.95);
      // the spire-root's spark, eleven miles off: cold blue, steady
      { const z = T(SPIRE.x, SPIRE.y) + 7, night = 1 - L.day; pt(SPIRE.x, SPIRE.y, z, 26 * (0.6 + night), 0.55 + night, 0.8 + night, 1.6 + night * 2, 0.55 + night * 0.4); }
      if (P.length) { gl.bindVertexArray(GC.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, GC.pvbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, P.length / 8); }
      if (Ls.length) { gl.bindVertexArray(GC.lvao); gl.bindBuffer(gl.ARRAY_BUFFER, GC.lvbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Ls), gl.DYNAMIC_DRAW); gl.drawArrays(gl.LINES, 0, Ls.length / 8); }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND); gl.depthMask(true);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      GC.ms = now() - t0;
    },
    dispose(gl) { try { for (const k of ['cvbo', 'pvbo', 'dvbo', 'lvbo']) if (GC[k]) gl.deleteBuffer(GC[k]); for (const k of ['cvao', 'pvao', 'dvao', 'lvao', 'bvao']) if (GC[k]) gl.deleteVertexArray(GC[k]); } catch (e) { /* fine */ } Object.assign(GC, { cvbo: null, pvbo: null, dvbo: null, lvbo: null, cvao: null, pvao: null, dvao: null, lvao: null, bvao: null, U: {} }); },
  };

  // ================================================================ the depot, lived in (js/lived160.js)
  function rooms() {
    if (typeof LIVED160 === 'undefined' || !LIVED160) return false;
    const { ROOMS, ROLES } = LIVED160;
    if (ROOMS[DEPOT]) return true;
    ROOMS[DEPOT] = { kind: 'work', ceil: 1.45, beam: 'plain', seats: 'chair', own: true, household: true };
    ROLES[DEPOT] = { hours: [[0, 24]], stay: 8, fill: 0.5, looks: ['p180_tr_b', 'p180_tr_a'], set: 'l160report', id: 'p180_trooper', name: TX.trooper, item: 'ledger' };
    try { if (typeof ROOMS162 !== 'undefined' && ROOMS162 && ROOMS162.house) ROOMS162.house(DEPOT, { means: 'work', why: 'a Justiciary barrack in grey stone under slate [PROPOSED]' }); } catch (e) { warnOnce('house', e); }
    ROOMS[DEPOT].ceil = 1.45; ROOMS[DEPOT].beam = 'plain';
    if (typeof NPCS !== 'undefined' && !NPCS.p180_trooper) NPCS.p180_trooper = { name: TX.trooper, sprite: 'p180_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: TX.trooperDesc, normal: TX.trooperDesc, blunt: TX.trooperDesc }, topics: {} };
    return true;
  }

  // ================================================================ the wiring (inert unless this extra runs)
  function wire() {
    const has = (n) => typeof window !== 'undefined' && typeof window[n] === 'function';
    if (has('buildAllMaps')) { const _f = buildAllMaps; buildAllMaps = function () { const maps = _f.apply(this, arguments); try { if (active()) { paintTextures(); paintSprites(); maps[MAP] = buildValley(); maps[DEPOT] = buildDepot(); } } catch (e) { warnOnce('maps', e); } return maps; }; }
    if (has('loadMap')) { const _f = loadMap; loadMap = function () { const r = _f.apply(this, arguments); try { onLoad(); } catch (e) { warnOnce('load', e); } return r; }; }
    if (has('update')) { const _f = update; update = function (dt) { const r = _f.apply(this, arguments); try { if (here() && G.state === 'play') tick(dt || 0); } catch (e) { warnOnce('update', e); } return r; }; }
    if (has('playerMove')) { const _f = playerMove; playerMove = function (o, dx, dy) { try { if (inValley() && o === Engine.cam) return move(o, dx, dy, _f); } catch (e) { warnOnce('move', e); } return _f.apply(this, arguments); }; }
    if (has('useDeco')) { const _f = useDeco; useDeco = function (e) { try { if (here() && e && e.use && /^p180_/.test(e.use) && useOwn(e)) return undefined; } catch (err) { warnOnce('use', err); } return _f.apply(this, arguments); }; }
    if (has('throwDistraction')) {
      const _f = throwDistraction;
      throwDistraction = function (id) {
        try {
          if (inValley() && valleyZone(Engine.cam.x, Engine.cam.y) && G.state === 'play' && !G.dead && (id === 'pebble' || id === 'empty_bottle')) {
            if (!G.has(id)) return _f.apply(this, arguments);
            if (G.time < (G.throwReady || 0)) return false;
            G.take(id); G.throwReady = G.time + 0.75;
            throwStone(id);
            if (!seen(6)) { see(6); say(TX.noticeSays, 'warn', 3500); }
            return true;
          }
        } catch (e) { warnOnce('throw', e); }
        return _f.apply(this, arguments);
      };
    }
    if (has('castSong')) { const _f = castSong; castSong = function () { if (inValley() && valleyZone(Engine.cam.x, Engine.cam.y)) { say(TX.noSong, 'warn', 3500); return undefined; } return _f.apply(this, arguments); }; }
    if (has('travelBlocked')) { const _f = travelBlocked; travelBlocked = function () { if (active()) return TX.noTravel; return _f.apply(this, arguments); }; }
    if (has('travelOpen')) { const _f = travelOpen; travelOpen = function () { if (active()) { G.state = 'play'; say(TX.noTravel, 'warn', 3500); return undefined; } return _f.apply(this, arguments); }; }
    if (typeof R3D !== 'undefined' && R3D && R3D.addPass) {
      try { if (R3D.extendMesh) R3D.extendMesh((m, ctx) => { try { return on() && active() ? meshExt(m, ctx) : 0; } catch (e) { warnOnce('mesh', e); return 0; } }); } catch (e) { warnOnce('extend', e); }
      try { R3D.addPass(passO); } catch (e) { warnOnce('pass', e); }
      try { if (R3D.on) R3D.on('toggle', () => { try { if (inValley()) applyMode(G.map); } catch (e) { warnOnce('toggle', e); } }); } catch (e) { warnOnce('toggle hook', e); }
      try { R3D.addPass(passC); } catch (e) { warnOnce('pass rain', e); }
    }
    rooms();
    // the Options row (the art switch: the extra is listed in Extras)
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-valley180')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optLabel));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSmall; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-valley180'; b.type = 'button'; b.setAttribute('aria-label', TX.optLabel.trim());
            const sync = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX.valley180 = !on(); if (typeof GFX.changed === 'function') GFX.changed(); sync(); };
            sync(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  function register() {
    try {
      if (typeof EXTRAS17 === 'undefined' || !EXTRAS17.register) return false;
      // with the switch off the extra is not listed at all: the Extras menu is as it was
      const x = { id: ID, title: TX.title, tag: TX.tag, blurb: TX.blurb, start, unlocked: () => on() };
      Object.defineProperty(x, 'hidden', { get: () => !on(), enumerable: true });
      return EXTRAS17.register(x);
    } catch (e) { warnOnce('register', e); return false; }
  }
  try { if (typeof SKY !== 'undefined' && SKY && typeof SKY.panorama === 'function') { const _p = SKY.panorama; SKY.panorama = function (id) { if (id === MAP && on()) return []; return _p.apply(this, arguments); }; } } catch (e) { warnOnce('sky', e); }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  register();

  return {
    ID, MAP, DEPOT, TX, TEXTS, CANON, T, natural, pathInfo, inCurtain, edgeY, riverDist, maskAt, walkOk, valleyZone, isViaductCell,
    active, here, on, fxOn, start, leave, applyMode, buildValley, buildDepot, buildMask, buildDrops, throwStone, meshExt, rooms,
    R, GO, GC, passO, passC, LAZY, MESH, keptCell, get DROPS() { return DROPS; },
    // every texture with words on it, painted at once (test/paint185 checks their French; the game paints them as it needs them)
    paintAll() { paintTextures(); paintSprites(); return paintAtlas(); },
    K: { XV, DECK, AB_N, C0, PITCH, NARCH, CK, RC, RZ, CROWN, SPRING, CAR, EDGE, STOP_Y, GATE_Y, YARD, DEPOT_B, PATH, SPAWN, RIVER, SPIRE, W, H, CUR, TRACKS },
  };
})();
if (typeof window !== 'undefined') window.VALLEY180 = VALLEY180;
