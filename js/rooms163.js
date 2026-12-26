// ============================================================
//  rooms163 — Phase 163: Sol-Luminary's rooms, lived in (Book Two, Part Two), and Stillwater's findings.
//
//  In the story's order Book Two's rooms go on past Port Cantabile: the Kestrel comes up under Sol-Luminary into the Keel
//  Docks, and Kaelen climbs through the Umbral Tiers to the line and the white (Book Two, Part Two, ch. 9 to 12). The game
//  shows those places as of Harvestmonth 419, before the Kestrel's people come (js/whitemile97.js), so the rooms hold the
//  Tiers' own people, never the crew.
//    THE UMBRAL TIERS (canon, Book Two Part Two): "the windows painted black and the awnings drawn" (635); "shuttered lamps"
//      (741); "the hanging houses were full", whole families in hammocks under the walkways (923); black cloth sold "by the
//      bolt" (953); "In the Narrow you did not laugh" (635); a hanging house "gutted and left — a dark room with nothing in it,
//      black walls, a black-painted window" (941). So: no window lets the day in; the glass is painted over (the one with a
//      crack scratched at eye height keeps it); the houses are low, timber under black beams, a cradle on a hook.
//    The hanging house (Phase 149): the family at the scrubbed table now sit to it, a cup each, in the Narrow; the one at the
//      frame for black cloth sits to her work. The hold under it, the crews' berth (Phase 151): the same black-out.
//    THE ANCHOR-HOUSE (Phase 95, "squat towers of stone built over the great iron rings", 1243): a stone vault on ribs, in
//      the white, its windows letting in the glare.
//    THE BASILICA SCHOOL (Phase 96): "A high lancet window of black glass. Nothing comes through it." A limewashed vault;
//      the benches and the Cantor's desk in 3D.
//    THE SUN-PEAK VIGIL (Phase 96): the Abbess's cell, a low stone vault; "A small window. Through it, the white peaks" lets
//      the day in; her cot and her desk in 3D.
//    STILLWATER LANDING (findings, no rooms built): the book gives it one line in Vol II and Pennick hired "off the dock"
//      (Book Three); the game's lockkeeper "does his business on the porch, in the air, where he can see who is listening"
//      (Phase 16), so his door stays shut; the Bonded Store is already a room (Phase 26, dressed in Phase 160); the
//      cooperage is a room on the open map, roofless. See the record for the owner's choice.
//  Everything here is data for js/lived160.js and js/rooms162.js. Switch: GFX.lived160. Nothing is saved.
// ============================================================
'use strict';

const ROOMS163 = (function () {
  if (typeof LIVED160 === 'undefined' || typeof ROOMS162 === 'undefined' || !ROOMS162) return null;
  const L6 = LIVED160, R2 = ROOMS162, { ROOMS, ROLES, CONVERT, PIECE } = L6, PI = Math.PI;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    frame: S('A stool at the frame for black cloth, worn to the shape of whoever sits there.'),
  };

  // the rooms (all reachable only with their own places: `own`)
  Object.assign(ROOMS, {
    p149_home_a: { kind: 'home', ceil: null, beam: null, seats: 'bench', own: true },
    p149_hold_a: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
    p151_berth: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true },
    p97_gutted: { kind: 'still', ceil: null, beam: null, seats: 'none', own: true },
    p95_house: { kind: 'hall', ceil: null, beam: null, seats: 'none', own: true },
    p96_school: { kind: 'chapel', ceil: null, beam: null, seats: 'none', own: true },
    p96_cell: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true },
  });
  // the Basilica's benches and desks, the Vigil's cot and desk, the Tiers' benches: 3D
  Object.assign(CONVERT, { p96c_bench: 'pew', p96c_bench1: 'pew', p96c_bench2: 'pew', p96c_bench3: 'pew', p96c_bench4: 'pew', p96c_bench5: 'pew', p96c_bench6: 'pew', p96c_bench7: 'pew', p96c_desk: 'desk', p96v_desk: 'desk', p96v_cot: 'bed', p92_bench: 'pew' });

  // their houses (heights [PROPOSED]; people are 1.0 tall)
  const H = {
    p149_home_a: { means: 'poor', blackout: true, why: 'a hanging house of the Umbral Tiers: timber under black beams, full, "the windows painted black" (Book Two, Part Two, 635)' },
    p149_hold_a: { means: 'work', blackout: true, why: 'the hold under a hanging house: water-jars, meal, black cloth' },
    p151_berth: { means: 'work', blackout: true, why: 'the crews\' berth by the Keel Docks, under the Tiers: no window open' },
    p97_gutted: { means: 'poor', blackout: true, why: '"a dark room with nothing in it, black walls, a black-painted window" (941)' },
    p95_house: { means: 'civic', shape: 'vault', plate: 1.5, top: 2.2, finish: 'stone', ribs: 2.2, why: 'an anchor-house: "squat towers of stone built over the great iron rings" (1243), in the white' },
    p96_school: { means: 'civic', shape: 'vault', plate: 1.6, top: 2.4, finish: 'lime', ribs: 2.0, blackout: true, why: 'the Basilica school: a limewashed vault; "A high lancet window of black glass. Nothing comes through it." (Phase 96)' },
    p96_cell: { means: 'poor', glass: 'modest', shape: 'vault', plate: 1.3, top: 1.62, finish: 'stone', why: 'the Abbess\'s cell at the Sun-Peak Vigil: a low stone vault, one small window on the white peaks' },
  };
  for (const id in H) {
    const R = ROOMS[id], h = H[id];
    R2.house(id, h);
    // a flat room keeps a ceiling of its own height and black beams (the Tiers) or plain ones
    if (!h.shape) { R.ceil = id === 'p149_hold_a' ? 1.15 : 1.25; R.beam = 'black'; }
  }

  // the hanging house: the family at the table now sit to it (Phase 149's three who stood there), a cup each; the one at
  // the frame for black cloth sits to her work
  L6.SUPERSEDED.p149_home_a = [{ id: 'p149_umbral', area: [5.0, 2.2, 10.0, 4.4] }, { id: 'p149_umbral', area: [12.4, 2.0, 13.6, 3.2] }];
  ROLES.p149_home_a = {
    hours: [[6, 22]], stay: 3, fill: 0.85, looks: ['p149_u5', 'p149_child', 'p149_u3'], set: 'home', id: 'p149_umbral', name: null, item: 'cup',
    work: { hours: [[6, 21]], stay: 5, fill: 0.95, looks: ['p149_u2'], set: 'home', id: 'p149_umbral', name: null, item: 'mending' },
  };
  R2.HANDS.push((m, out) => {
    if (m.id !== 'p149_home_a') return;
    const fr = m.entities.find((e) => e && e.sprite === 'p12_table');
    if (fr) { const x = fr.x - 0.75, y = fr.y + 0.55; out.push({ t: 'stool', x, y, label: TX.frame, seats: [{ x, y, f: Math.atan2(fr.y - y, fr.x - x), role: 'work' }] }); }
  });
  void PIECE; void PI;
  return { TX, TEXTS, H };
})();
if (typeof window !== 'undefined') window.ROOMS163 = ROOMS163;
