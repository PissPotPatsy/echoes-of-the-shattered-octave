// ============================================================
//  rooms164 — Phase 164: Book Three's rooms, lived in: Redoubt Zero and Null-Watch.
//
//  In the story's order, after Book Two's: the Watch on the Wall, and the garrison at Redoubt Zero on the Maw's lip, as of
//  Harvestmonth 419 (js/rift100.js, js/redoubt114.js). Their own people only; never the Kestrel's.
//    CANON. "He had drunk in the taverns of Redoubt Zero, where the dead don't rot." (Book One, 1367.) "Every legionnaire
//      wears lead." (Series Bible, 229.) Battery Six: "a round room of obsidian at the top of Tower Six" (Book Three, Part
//      One, ch. 3; js/battery147.js). The Redoubt: "a squat round tower of obsidian and lead" (Phase 114, ruled). Looking at
//      the Maw is "forgetting that you were looking" (Vol II, 406).
//    BUILT. The taverns (the Tally and the Lead Cup): the off-duty troopers Phase 148 stood about the tables now sit to them
//      on stools, a tankard each, coming and going round the clock (the Redoubt keeps no night); the ones at the Tally's
//      counter still stand there; Forty-Four keeps his table and his cup. The barracks: their stoves lit, banked low. The
//      guard-room, the old garrison's store and Battery Six: obsidian vaults banded in lead. Null-Watch's Talking Halls and
//      long bunk-halls: low black beams. Every window at the Redoubt and in the Wall is shuttered in lead against the Maw
//      [PROPOSED]: no daylight, nothing to look out at. Battery Six's east side is open (Phase 147) and keeps its light.
//  Heights, hours and the lead shutters are [PROPOSED]. Switch: GFX.lived160. Nothing is saved.
// ============================================================
'use strict';

const ROOMS164 = (function () {
  if (typeof LIVED160 === 'undefined' || typeof ROOMS162 === 'undefined' || !ROOMS162) return null;
  const L6 = LIVED160, R2 = ROOMS162, { ROOMS, ROLES } = L6, PI = Math.PI;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    shutter: S('A window shuttered in lead, the bolts painted over. Nobody here wants to see out.'),
  };

  Object.assign(ROOMS, {
    p114_taverns: { kind: 'inn', ceil: null, beam: null, seats: 'stool', own: true },
    p114_guard: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
    p151_rzb_n: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true, stoveLit: true },
    p151_rzb_s: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true, stoveLit: true },
    p113_stores: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
    p147_battery: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
    p100_halls: { kind: 'work', ceil: null, beam: null, seats: 'none', own: true },
    p151_halls: { kind: 'home', ceil: null, beam: null, seats: 'none', own: true },
  });
  const H = {
    p114_taverns: { means: 'work', blackout: true, flat: 1.3, why: 'two rooms in a lead-roofed block in the garrison\'s yard (Phase 114); "the taverns of Redoubt Zero" (Book One, 1367)' },
    p114_guard: { means: 'work', blackout: true, shape: 'vault', plate: 1.25, top: 1.7, finish: 'obsidian', ribs: 1.6, why: 'under "a squat round tower of obsidian and lead" (Phase 114)' },
    p151_rzb_n: { means: 'work', blackout: true, flat: 1.3, why: 'a barrack in a lead-roofed block' },
    p151_rzb_s: { means: 'work', blackout: true, flat: 1.3, why: 'a barrack in a lead-roofed block' },
    p113_stores: { means: 'work', blackout: true, shape: 'vault', plate: 1.15, top: 1.55, finish: 'obsidian', ribs: 2.2, why: 'the old garrison\'s store, in the Wall' },
    p147_battery: { means: 'work', shape: 'vault', plate: 1.45, top: 2.2, finish: 'obsidian', ribs: 1.8, why: '"a round room of obsidian at the top of Tower Six" (Book Three, Part One, ch. 3), open to the east' },
    p100_halls: { means: 'work', blackout: true, flat: 1.5, why: 'the Talking Halls, in the Wall' },
    p151_halls: { means: 'work', blackout: true, flat: 1.35, why: 'the long bunk-halls, in the Wall' },
  };
  for (const id in H) {
    const R = ROOMS[id], h = H[id];
    if (h.blackout && id !== 'p113_stores') { h.shutters = true; h.shutterLabel = TX.shutter; }   // (the store is deep in the Wall: no window at all)
    R2.house(id, h);
    if (h.flat) { R.ceil = h.flat; R.beam = 'black'; }
  }

  // the taverns: the troopers about the tables sit now (the counter's stand as they did; Forty-Four keeps his table)
  L6.SUPERSEDED.p114_taverns = [{ id: 'p148_trooper', set: 'tavern', area: [0.5, 4.2, 10.6, 9.8] }, { id: 'p148_trooper', set: 'tavern', area: [12.5, 3.5, 23.5, 9.8] }];
  ROLES.p114_taverns = { hours: [[0, 24]], stay: 1.8, fill: 0.72, looks: ['p100_tr_a', 'p100_tr_b', 'p100_tr_c', 'p100_tr_d', 'p148_t1', 'p148_t2', 'p148_t3', 'p148_t4', 'p148_t5', 'p148_t6', 'p148_t8'], set: 'tavern', id: 'p148_trooper', name: null, item: 'mug', leave: true };
  R2.HANDS.push((m, out, F) => {
    if (m.id === 'p114_taverns') {
      // Forty-Four's cup, in front of him
      const ff = m.entities.find((e) => e && e.sprite === 'p114z_fortyfour'), T = ff && F.tables.slice().sort((a, b) => Math.hypot(a.x - ff.x, a.y - ff.y) - Math.hypot(b.x - ff.x, b.y - ff.y))[0];
      if (T) out.push({ t: 'item', k: 'cup', x: ff.x + (T.x - ff.x) * 0.45, y: ff.y + (T.y - ff.y) * 0.45, z: 0.42 });
    }
  });
  void PI;
  return { TX, TEXTS, H };
})();
if (typeof window !== 'undefined') window.ROOMS164 = ROOMS164;
