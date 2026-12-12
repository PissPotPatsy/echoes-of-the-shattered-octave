// ============================================================
//  rooms165 — Phase 165: the rooms that slipped through (Book One's, and two cellars), lived in.
//
//  Phases 160 to 164 went through the books' rooms in order; these were missed, all from places already built:
//    YOUR HOUSE ON COOPER'S ROW (Phase 13): the player's own, in Oakhaven; a two-storey house, joists overhead, two small
//      leaded windows; the hearth and brazier, the bench, the bed, the shelf in 3D.
//    THE TARROWS' HOUSE (Phase 13h): "nobody has answered it for two years" (its door); "A tin kettle. There is no fire".
//      Kept as it was left: dust, the hearth cold, no fire in its picture and no firelight.
//    THE WICK HOUSE and THE SCRIPTORIUM OF THE SILENT VEIL (Whisper-Grove, Part Three): "A cold hearth"; "The west stove,
//      cold". Dust; the sloped desks in 3D. (The scriptorium's ceiling stays as built: Phase 166.)
//    THE BELLWETHER'S ROOMS UPSTAIRS (Phase 151): "A passage under the thatch, four doors off it. Somebody is snoring." Open
//      to the thatch; the drovers asleep in the beds at night (the Reach's own time).
//    THE CHAPEL'S VESTRY AND UNDERCROFT, DEPOT THREE (Phase 16h): a low stone undercroft; the depot's clerks' room.
//    THE CARDERS' ROOT-CELLAR, WETHERCOMBE'S APPLE CELLAR ("cut into the chalk"), THE CAY'S ROCK CELLAR: hewn, low, dark.
//  Also (js/lived160.js): a hearth the room's own words call cold ("cold", "no fire") is drawn cold, and its picture and
//  its firelight go out with it.
//  Heights [PROPOSED]. Switch: GFX.lived160. Nothing is saved.
// ============================================================
'use strict';

const ROOMS165 = (function () {
  if (typeof LIVED160 === 'undefined' || typeof ROOMS162 === 'undefined' || !ROOMS162) return null;
  const L6 = LIVED160, R2 = ROOMS162, { ROOMS, ROLES, CONVERT } = L6;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {};

  Object.assign(ROOMS, {
    cooper_house: { kind: 'home', ceil: 1.3, beam: 'joist', seats: 'none' },
    p13h_tarrow: { kind: 'still', ceil: 1.28, beam: 'joist', seats: 'none', cold: true },
    wickhouse: { kind: 'still', ceil: 1.3, beam: 'joist', seats: 'none', grove: true },
    lib_scriptorium: { kind: 'still', ceil: null, beam: null, seats: 'none', grove: true },
    p151_bellrooms: { kind: 'home', ceil: null, beam: null, seats: 'none', household: true },
    p16h_vestry: { kind: 'work', ceil: null, beam: null, seats: 'none' },
    p16h_depot3: { kind: 'work', ceil: 1.5, beam: 'plain', seats: 'none' },
    p30_cellar: { kind: 'work', ceil: null, beam: null, seats: 'none' },
    p150_farmcellar: { kind: 'work', ceil: null, beam: null, seats: 'none' },
    p150_orphcellar: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
  });
  // the Bellwether's drovers sleep upstairs: the household's sleepers, with no meals here (they eat in the taproom)
  ROLES.p151_bellrooms = { hours: [], stay: 1, fill: 0, looks: ['p150_drover'], set: 'bellwether', id: 'p150_drover', name: null };
  const H = {
    cooper_house: { means: 'modest', handy: true, why: 'a two-storey house on Cooper\'s Row, Oakhaven: joists overhead; its keeper makes things' },
    p13h_tarrow: { means: 'poor', why: 'a reed-cutter\'s family, two years gone: "nobody has answered it for two years" (Phase 13h)' },
    wickhouse: { means: 'modest', why: 'a Whisper-Grove house, a floor over; "A cold hearth"' },
    // (Phase 166 read Book One's old line, "stood with no roof on it" (5674/5680), as a roofless House. The owner ruled for Book Four
    //  (8 Dec 2026), and Book One's text now reads: the keel "took the ridge of a long black building in the trees and went through
    //  its rotten roof at the east end, slates and beams going down under her" before she sank clear of it, settling "four hundred
    //  yards from the hole she had made"; and the Veil-house "stood with the Kestrel's wound torn through its roof" (ch. 22). So in
    //  Harvestmonth 419 the House is ROOFED, rotten and sagging, a few slates gone, broken through at the east end along the crash
    //  line (js/rooms178.js, js/crash178m.js); only by Book Four's winter is the whole roof gone, a later state this phase does not
    //  draw. Every other room here keeps its ceiling as built: nothing in this file opens a room to the sky, and the order of the
    //  rooms' story is unchanged.)
    lib_scriptorium: { means: 'civic', why: 'the Veil-house\'s scriptorium, as Phase 26 built it: "Fourteen desks. Mine by the second window." (Book One, 5678)' },
    p151_bellrooms: { means: 'modest', shape: 'open', plate: 1.1, top: 1.95, finish: 'thatch', truss: 'collar', why: '"A passage under the thatch, four doors off it" (Phase 151)' },
    p16h_vestry: { means: 'civic', blackout: true, shape: 'vault', plate: 1.2, top: 1.6, finish: 'stone', ribs: 2.4, why: 'the vestry and undercroft under the chapel: a low stone vault, below ground' },
    p16h_depot3: { means: 'work', why: 'the quarry depot\'s clerks\' room, a floor over' },
    p30_cellar: { means: 'poor', blackout: true, shape: 'rock', plate: 1.02, top: 1.3, why: 'the Carders\' root-cellar, dug under the Hollow' },
    p150_farmcellar: { means: 'work', blackout: true, shape: 'rock', plate: 1.05, top: 1.35, why: '"The cellar is cut into the chalk" (Phase 150)' },
    p150_orphcellar: { means: 'poor', blackout: true, shape: 'rock', plate: 1.05, top: 1.35, why: 'the rock cellar under Hesper\'s house (Phase 150)' },
  };
  for (const id in H) R2.house(id, H[id]);
  void TX; void S;
  return { TX, TEXTS, H };
})();
if (typeof window !== 'undefined') window.ROOMS165 = ROOMS165;
