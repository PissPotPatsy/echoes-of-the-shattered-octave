// ============================================================
//  housing151 — Phase 151, room for everyone (7 Dec 2026). The owner: "There needs to be enough housing for the amount
//  of people that live in each area." Phases 148 to 150 peopled the Wall, Redoubt Zero, the Anchorage, Wethercombe and
//  the Cay; this gives the people there somewhere to sleep.
//
//  THE TALKING HALLS (Null-Watch). CANON: "The Talking Halls — barracks. Line-talk never stops. New arrivals cannot
//  sleep for a month"; the garrison is "~8,000 under arms" (Vol II). The game shows a garrison at the scale of its rooms:
//  a door in the Hall's west wall opens on a corridor and four more bunk-halls [PROPOSED], bunks down both walls, a third
//  of them slept in at any hour (the Watch sleeps by turns), a watcher talking by some of the sleepers, as in the Hall.
//  REDOUBT ZERO. CANON: "Forward position ... Ninety-day rotations" (Vol II). Phase 114 built two barrack blocks in the
//  yard with no door; their doors open now, on two bunk-rooms [PROPOSED].
//  THE ANCHORAGE. CANON: "crews on three-month contracts" (Vol II). The crews' berth [PROPOSED]: ten bunks, ten
//  sea-chests, two lamps, behind a door in the west wall of the winch-room.
//  WETHERCOMBE (Phase 22, [PROPOSED] country, ruled in). Three cottages [PROPOSED], the Haywards', the Cobleys' and the
//  Yeos', for the families who pick and stook by day and go home at night; rooms over the Bellwether for the drovers
//  who stay. THE LAST SHEAF (Vol VII (b) §2, canon): the Reach's harvest festival, with cider among its foods; in 419 the
//  Church set the Rite for the same week and it was never held in the open. Wethercombe's sheaf-figure is plaited and
//  hidden in the tithe barn behind the bales [PROPOSED; ruled 7 Dec: "Last Sheaf only, no new one"].
//
//  Rebuilt the same every build, Math.random held and given back. The people are js/people148.js's dressers.
// ============================================================
'use strict';

const HOUSING151 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('housing151: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const HALLS = 'p100_halls', RZ = 'p114_redoubt', ANCH = 'p94_anchorage', COMBE = 'p22_combe', INN = 'p22_bellwether', BARN = 'p29_barn';
  const LONG = 'p151_halls', RZN = 'p151_rzb_n', RZS = 'p151_rzb_s', BERTH = 'p151_berth', ROOMS = 'p151_bellrooms';
  const COTS = { hay: 'p151_cot_hay', cob: 'p151_cot_cob', yeo: 'p151_cot_yeo' };
  // where the doors are cut (each checked against the built maps: wall on this side, open ground on the other)
  const D = {
    halls: [2, 15], hallsIn: [3.6, 15.5],
    rz: [[17, 44], [17, 57]], rzOut: [[18.6, 44.5], [18.6, 57.5]],
    anch: [29, 13], anchIn: [30.6, 13.5],
    stairs: [12.4, 8.9],
    // the cottages on Wethercombe's valley floor: footprint, door, the cell before the door
    cots: {
      hay: { r: [36, 15, 39, 18], door: [37, 18], out: [37.5, 19.6, PI / 2], wall: 't_p22_flint', eave: 1.0 },
      cob: { r: [27, 9, 30, 12], door: [30, 10], out: [31.6, 10.5, 0], wall: 't_house', eave: 1.0 },
      yeo: { r: [26, 26, 29, 29], door: [27, 26], out: [27.5, 24.6, -PI / 2], wall: 't_p22_flint', eave: 0.95 },
    },
  };
  // who each home sleeps (a bed for two, a cot or a pallet for one, a loft for three children): the housing rule's count
  const CAP = { p151_cot_hay: 4, p151_cot_cob: 7, p151_cot_yeo: 5, p29_farmhouse: 3, p151_bellrooms: 8, p151_berth: 10 };
  const TX = {
    long: S('Null-Watch: the long bunk-halls'), rzn: S('Redoubt Zero: the north barrack'), rzs: S('Redoubt Zero: the south barrack'),
    berth: S('Sol-Luminary: the crews\' berth'), rooms: S('The Bellwether: the rooms upstairs'),
    hay: S('Wethercombe: the Haywards\' cottage'), cob: S('Wethercombe: the Cobleys\' cottage'), yeo: S('Wethercombe: the Yeos\' cottage'),
    // the Watch
    hallsDoor: S('More bunk-halls, through here. The talk goes on in there too.'), hallsBack: S('Back to the Hall'),
    hallName: [S('The Second Hall'), S('The Third Hall'), S('The Fourth Hall'), S('The Fifth Hall')],
    bunk: S('A bunk, made up tight, a numbered tag on the frame.'),
    sleeper: S('A trooper asleep, the felt over the ears. The Watch sleeps by turns, so a bunk is never cold for long.'),
    longLook: S('Bunks down both walls as far as the lanterns go. Somebody is always talking in here. New arrivals cannot sleep for a month, they say, and then they cannot sleep without it.'),
    locker: S('A footlocker, its rota number stencilled on the lid.'), stove: S('An iron stove, banked low.'),
    // Redoubt Zero
    rzDoor: S('A barrack. Ninety days in here, then home, if home is still there.'), rzOut: S('Out to the yard'),
    rzLook: S('Two rows of bunks, a stove, a rack of lead coats. On the wall a slate of days, ninety strokes to a column, and most columns crossed through.'),
    coats: S('Lead coats on pegs, the plates sewn in, heavy enough to bend the pegs.'),
    // the Anchorage
    berthDoor: S('The crews\' berth'), berthOut: S('Out to the winch'),
    hammock: S('A bunk, a blanket rolled at its foot. Three months on the chains, then paid off.'),
    chest: S('A sea-chest with a name burned in the lid, and a tally of days cut beside it.'),
    berthLook: S('Bunks in two rows, close enough to touch. It smells of tar and wet rope and sleep.'),
    // Wethercombe
    cotDoor: { hay: S('The Haywards\' cottage'), cob: S('The Cobleys\' cottage'), yeo: S('The Yeos\' cottage') },
    cotOut: S('Out to the combe'),
    hearth: S('The hearth, the kettle on its hook, and the fire kept in all day.'),
    table: S('A scrubbed table, the bowls set out for supper.'),
    bed: S('A bed, the quilt pulled straight.'), cot: S('A child\'s cot by the wall.'), dresser: S('A dresser of plates, and a jug of milk under a cloth.'),
    pickers: S('Picking baskets stacked by the door, and the ladders\' feet still green from the orchard.'),
    shears: S('Shears hung up on a nail, and a fleece on the floor waiting to be rolled.'),
    loft: S('A ladder up to the loft where the children sleep.'),
    // the Bellwether's rooms
    stairs: S('Stairs up to the rooms'), down: S('The stairs down to the taproom'),
    room: S('A drovers\' room: two beds, a jug and basin, boots by the door.'),
    roomsLook: S('A passage under the thatch, four doors off it. Somebody is snoring.'),
    // the Last Sheaf
    sheaf: S('Behind the bales, wrapped in sacking: the Last Sheaf, plaited into its figure. It should be hanging on the gate. The Church is in Oakhaven, so it is here.'),
    sheafCider: S('A cask of the new cider, kept back for the Sheaf, with a sprig of the stand tied to its tap.'),
    door: S('A door'),
  };

  // ---------------------------------------------------------------- a house: rooms cleared out of a rect
  function house(spec) {
    const m = new GameMap(spec.id, spec.name, spec.w, spec.h, { floor: spec.floor, ceil: spec.ceil, fogDist: spec.fog || 14, ambient: spec.ambient || 0.3, fogColor: spec.fogColor || [6, 5, 4], music: 'inside', danger: 0,
      spawn: { x: spec.spawn[0], y: spec.spawn[1], dir: spec.spawn[2] } });
    m.rect(0, 0, spec.w - 1, spec.h - 1, spec.wall);
    for (const r of spec.rooms) m.clear(r[0], r[1], r[2], r[3]);
    for (const [i, j, label, portal, tex] of spec.doors) m.set(i, j, DOOR(Object.assign({ tex: tex || spec.door, label }, portal ? { portal } : {})));
    m.ceilTextures = [spec.ceil, 'c_boards']; m._ceilCellsAll = new Uint8Array(m.w * m.h).fill(1); m._ceilAssigned = true;
    for (const [sprite, x, y, label, o] of spec.decos) m.deco(sprite, x, y, Object.assign({ radius: 0.35, scale: 1, solid: true, label }, o || {}));
    for (const [id, x, y, f] of spec.npcs || []) m.npc(id, x, y, { facing: f });
    m.baseCount = m.entities.length;
    return m;
  }
  const LAMP = (x, y, label, g) => ['p16f_lamp', x, y, label, { solid: false, radius: 0.05, glow: g || 0.3, lightCol: [170, 120, 70], scale: 0.7 }];
  const LANT = (x, y, label) => ['p100_lantern', x, y, label, { radius: 0.1, scale: 1, solid: false, glow: 0.7, lightCol: [240, 196, 120], nopick: true }];
  const LOOK = (x, y, label) => ['sign', x, y, label, { solid: false, radius: 0.3, scale: 0.01 }];

  // ---------------------------------------------------------------- Null-Watch: the long bunk-halls
  // a corridor (y 13-15) from the Hall's west door, two halls north of it and two south; bunks down both long walls
  function buildLong() {
    const decos = [], npcs = [], halls = [[2, 1, 21, 11], [24, 1, 43, 11], [2, 17, 21, 28], [24, 17, 43, 28]];
    let b = 0;
    halls.forEach((r, h) => {
      const north = h < 2, yA = r[1] + 0.7, yB = r[3] - 0.3, cyA = (r[1] + r[3]) / 2 + 0.5;
      for (const y of [yA, yB]) for (let x = r[0] + 1.6; x <= r[2] - 0.6; x += 2.0) {
        if (Math.abs(x - (r[0] + r[2]) / 2 - 0.5) < 1.4 && (north ? y === yB : y === yA)) continue;   // the doorway stays clear
        const asleep = (b++ % 3) === 1;
        decos.push([asleep ? 'p100_bunkasleep' : 'p100_bunk', +x.toFixed(2), y, asleep ? TX.sleeper : TX.bunk, { radius: 0.6 }]);
        if (asleep && b % 2 === 0) npcs.push(['p100_watcher', +(x + 0.2).toFixed(2), y === yA ? y + 1.3 : y - 1.3, y === yA ? -PI / 2 : PI / 2]);
      }
      // a third row down the hall, head to the wall of lockers (the Watch is thousands; it sleeps by turns, three to a bunk)
      for (const yC of [yA + 2.6, yB - 2.6]) for (let x = r[0] + 2.2; x <= r[2] - 1.0; x += 2.0) { const asleep = (b++ % 3) === 0; decos.push([asleep ? 'p100_bunkasleep' : 'p100_bunk', +x.toFixed(2), +yC.toFixed(2), asleep ? TX.sleeper : TX.bunk, { radius: 0.6 }]); }
      const cx = (r[0] + r[2]) / 2 + 0.5, cy = cyA;
      decos.push(['p100_table', cx - 4, cy, TX.locker, { radius: 0.7 }], ['p100_locker', cx + 3.5, cy - 0.6, TX.locker, { radius: 0.3 }], ['p100_locker', cx + 4.4, cy + 0.6, TX.locker, { radius: 0.3 }],
        LANT(cx - 7, cy, TX.longLook), LANT(cx + 7, cy, TX.longLook), LANT(cx, cy, TX.longLook), LOOK(cx - 1.5, cy + 0.5, TX.hallName[h]));
    });
    decos.push(LANT(6.5, 14.5, TX.longLook), LANT(22.5, 14.5, TX.longLook), LANT(38.5, 14.5, TX.longLook), LOOK(12, 14.5, TX.longLook), ['p114z_coats', 43.3, 14.5, TX.coats, { radius: 0.3, solid: false }]);
    return house({ id: LONG, name: TX.long, w: 46, h: 30, wall: 't_p100_hall', door: 't_p100_door', floor: 't_p100_boards', ceil: 't_p100_vault', ambient: 0.7, fog: 30, fogColor: [30, 27, 24],
      rooms: halls.concat([[1, 13, 44, 15]]),
      doors: [[0, 14, TX.hallsBack, { map: HALLS, x: D.hallsIn[0], y: D.hallsIn[1], dir: 0 }], [11, 12, TX.hallName[0]], [33, 12, TX.hallName[1]], [11, 16, TX.hallName[2]], [33, 16, TX.hallName[3]]],
      spawn: [1.6, 14.5, 0], decos, npcs });
  }

  // ---------------------------------------------------------------- Redoubt Zero: two barracks
  function buildRZ(id, name, back) {
    const decos = [];
    let b = 0;
    for (const x of [1.7, 9.3]) for (let y = 1.9; y <= 12.4; y += 1.75) { const asleep = (b++ % 3) === 2; decos.push([asleep ? 'p100_bunkasleep' : 'p100_bunk', x, +y.toFixed(2), asleep ? TX.sleeper : TX.bunk, { radius: 0.6 }]); }
    for (const x of [4.9, 6.1]) for (let y = 3.0; y <= 10.2; y += 1.8) { const asleep = (b++ % 3) === 0; decos.push([asleep ? 'p100_bunkasleep' : 'p100_bunk', x, +y.toFixed(2), asleep ? TX.sleeper : TX.bunk, { radius: 0.55 }]); }
    decos.push(['p114z_coats', 5.5, 1.3, TX.coats, { radius: 0.3, solid: false }], ['p100_locker', 4.0, 12.6, TX.locker, { radius: 0.3 }], ['p100_locker', 7.0, 12.6, TX.locker, { radius: 0.3 }],
      ['p31_coldhearth', 5.5, 12.6, TX.stove, { radius: 0.35, glow: 0.4, lightCol: [190, 120, 60] }], ['p114z_slate', 9.8, 7.0, TX.rzLook, { solid: false, radius: 0.05 }], LANT(3.3, 2.0, TX.rzLook), LANT(7.7, 11.4, TX.rzLook), LOOK(3.3, 7.0, TX.rzLook));
    return house({ id, name, w: 11, h: 14, wall: 't_p100_obsidian', door: 't_p100_door', floor: 't_p100_boards', ceil: 't_p100_vault', ambient: 0.6, fog: 20, fogColor: [30, 28, 26],
      rooms: [[1, 1, 9, 12]], doors: [[10, 7, TX.rzOut, back]], spawn: [8.8, 7.5, PI], decos,
      npcs: [['p100_watcher', 3.0, 5.6, PI]] });
  }

  // ---------------------------------------------------------------- the Anchorage: the crews' berth
  function buildBerth() {
    const decos = [];
    // ten bunks for ten men on the chains, and a sea-chest each
    for (const y of [1.8, 6.2]) for (const x of [1.8, 3.7, 5.6, 7.5, 9.4]) decos.push([(x + y) % 3 > 1.5 ? 'p100_bunkasleep' : 'p100_bunk', x, y, TX.hammock, { radius: 0.6 }]);
    for (const y of [3.3, 4.8]) for (const x of [1.8, 4.6, 7.4]) decos.push(['chest', x, y, TX.chest, { radius: 0.3, scale: 0.55 }]);
    decos.push(LAMP(10.2, 3.0, TX.berthLook, 0.3), LAMP(1.0, 4.0, TX.berthLook, 0.26), LOOK(5.5, 4.0, TX.berthLook));
    return house({ id: BERTH, name: TX.berth, w: 12, h: 9, wall: 't_p94_plate', door: 't_p94_door', floor: 't_p94_plank', ceil: 't_wood', ambient: 0.5, fog: 14,
      rooms: [[1, 1, 10, 7]], doors: [[11, 4, TX.berthOut, { map: ANCH, x: D.anchIn[0], y: D.anchIn[1], dir: 0 }]], spawn: [10.0, 4.5, PI], decos });
  }

  // ---------------------------------------------------------------- Wethercombe: three cottages and the Bellwether's rooms
  const out = (k) => { const c = D.cots[k]; return { map: COMBE, x: c.out[0], y: c.out[1], dir: c.out[2] }; };
  function buildCot(k) {
    const id = COTS[k], name = TX[k], common = { wall: 'p17c_plaster', door: 't_door', floor: 't_wood', ceil: 't_wood', ambient: 0.32 };
    if (k === 'hay') return house(Object.assign({ id, name, w: 10, h: 8, rooms: [[1, 1, 5, 6], [7, 1, 8, 6]],
      doors: [[3, 7, TX.cotOut, out(k)], [6, 3, TX.door]], spawn: [3.5, 6.2, -PI / 2],
      decos: [['hearth', 1.5, 1.6, TX.hearth, { radius: 0.45, scale: 0.85, glow: 0.6 }], ['table', 3.5, 3.4, TX.table, { radius: 0.5, scale: 0.7 }], ['p_crate', 5.4, 5.8, TX.pickers, { radius: 0.3, scale: 0.55 }],
        ['shelf', 5.5, 1.4, TX.dresser, { radius: 0.3 }], ['p29_bed', 7.8, 1.8, TX.bed, { radius: 0.45, scale: 0.8 }], ['p29_bed', 7.8, 3.6, TX.cot, { radius: 0.35, scale: 0.6 }], ['p29_bed', 7.8, 5.2, TX.cot, { radius: 0.35, scale: 0.6 }], LAMP(8.6, 6.4, TX.bed, 0.16)] }, common));
    if (k === 'cob') return house(Object.assign({ id, name, w: 11, h: 9, rooms: [[5, 1, 9, 7], [1, 1, 3, 3], [1, 5, 3, 7]],
      doors: [[10, 3, TX.cotOut, out(k)], [4, 2, TX.door], [4, 6, TX.door]], spawn: [9.2, 3.5, PI],
      decos: [['hearth', 7.0, 1.4, TX.hearth, { radius: 0.45, scale: 0.85, glow: 0.6 }], ['table', 7.0, 4.4, TX.table, { radius: 0.5, scale: 0.7 }], ['shelf', 9.4, 6.6, TX.dresser, { radius: 0.3 }],
        ['p22_hurdle', 5.6, 6.6, TX.shears, { radius: 0.3, scale: 0.5 }], ['p95_ladder', 5.4, 1.3, TX.loft, { solid: false, radius: 0.3 }],
        ['p29_bed', 1.8, 1.8, TX.bed, { radius: 0.45, scale: 0.8 }], ['p29_bed', 1.6, 6.6, TX.cot, { radius: 0.35, scale: 0.6 }], ['p29_bed', 3.0, 6.6, TX.cot, { radius: 0.35, scale: 0.6 }],
        LAMP(1.4, 5.2, TX.cot, 0.16), LAMP(3.0, 1.3, TX.bed, 0.16)] }, common));
    return house(Object.assign({ id, name, w: 9, h: 8, rooms: [[1, 1, 7, 4], [1, 6, 7, 6]],
      doors: [[2, 0, TX.cotOut, out(k)], [4, 5, TX.door]], spawn: [2.5, 1.6, PI / 2],
      decos: [['hearth', 6.6, 1.5, TX.hearth, { radius: 0.45, scale: 0.85, glow: 0.6 }], ['table', 4.0, 2.8, TX.table, { radius: 0.5, scale: 0.7 }], ['p_crate', 1.5, 3.9, TX.pickers, { radius: 0.3, scale: 0.55 }],
        ['p29_bed', 1.8, 6.4, TX.bed, { radius: 0.45, scale: 0.8 }], ['p29_bed', 6.4, 6.4, TX.bed, { radius: 0.45, scale: 0.75 }], ['p29_bed', 1.6, 2.4, TX.cot, { radius: 0.35, scale: 0.6 }], LAMP(4.5, 6.6, TX.bed, 0.18), LAMP(1.4, 1.4, TX.table, 0.22)] }, common));
  }
  function buildRooms() {
    // a passage under the thatch (y 1-2), four rooms off it (y 4-7), the stairs at the east end
    const decos = [LOOK(6.5, 1.5, TX.roomsLook), LAMP(1.4, 1.4, TX.roomsLook, 0.2), ['p123_ladderfoot', 12.6, 1.6, TX.down, { solid: false, radius: 0.3, use: 'p151_bdown' }]];
    [[1, 2], [4, 5], [7, 8], [10, 11]].forEach(([a, c]) => { decos.push(['p29_bed', a + 0.5, 4.6, TX.room, { radius: 0.4, scale: 0.75 }], ['p29_bed', c + 0.5, 6.6, TX.room, { radius: 0.4, scale: 0.75 }]); });
    decos.push(LAMP(11.6, 6.8, TX.room, 0.14), LAMP(2.4, 6.8, TX.room, 0.14));
    return house({ id: ROOMS, name: TX.rooms, w: 14, h: 9, wall: 'p17c_plaster', door: 't_door', floor: 't_wood', ceil: 't_wood', ambient: 0.28,
      rooms: [[1, 1, 12, 2], [1, 4, 2, 7], [4, 4, 5, 7], [7, 4, 8, 7], [10, 4, 11, 7]],
      doors: [[1, 3, TX.door], [4, 3, TX.door], [7, 3, TX.door], [10, 3, TX.door]], spawn: [11.8, 1.6, PI], decos });
  }

  // ---------------------------------------------------------------- cut into the maps that were there
  const TREEISH = /^p22_(beech|ash|yew|haw|elder|bellash|glassthorn)$|^willow$|^oak$|^p20_thorn$/;
  function removeAt(m, test) {
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && test(e)) { m.entities.splice(i, 1); if (m.baseCount != null && i < m.baseCount) m.baseCount--; } }
  }
  function addDecos(m, list) {
    const n0 = m.entities.length;
    for (const [sp, x, y, label, o] of list) m.deco(sp, x, y, Object.assign({ radius: 0.3, scale: 1, solid: true, label }, o || {}));
    if (m.baseCount != null) { const add = m.entities.splice(n0); m.entities.splice(m.baseCount, 0, ...add); m.baseCount += add.length; }
  }
  // Phase 22's own way of building in the combe: walls to the eaves, then thatch stepping up to a ridge
  function cottage(m, k) {
    const c = D.cots[k], [x0, y0, x1, y1] = c.r, alongX = (x1 - x0) >= (y1 - y0), half = ((alongX ? y1 - y0 : x1 - x0) + 1) / 2;
    removeAt(m, (e) => TREEISH.test(e.sprite || '') && e.x > x0 - 1 && e.x < x1 + 2 && e.y > y0 - 1 && e.y < y1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === y0 || y === y1, inward = alongX ? Math.min(y - y0, y1 - y) : Math.min(x - x0, x1 - x);
      const gz = m.groundAt(x + 0.5, y + 0.5), gable = alongX ? (x === x0 || x === x1) : (y === y0 || y === y1);
      const top = gz + c.eave + (gable ? 0.42 * Math.min(inward, half - 0.5) : 0.42 * Math.min(inward + 1, half + 0.5) - (edge ? 0.42 : 0));
      m.block(x, y, edge ? c.wall : 't_p22_thatch', top, { capTex: 't_p22_thatch' });
    }
    const sp = cotSpawn(k);
    m.set(c.door[0], c.door[1], DOOR({ tex: 't_door', label: TX.cotDoor[k], portal: { map: COTS[k], x: sp[0], y: sp[1], dir: sp[2] } }));
  }
  const cotSpawn = (k) => (k === 'hay' ? [3.5, 6.2, -PI / 2] : k === 'cob' ? [9.2, 3.5, PI] : [2.5, 1.6, PI / 2]);
  function cut(maps) {
    const h = maps[HALLS];
    if (h && !h._p151) { h.set(D.halls[0], D.halls[1], DOOR({ tex: 't_p100_door', label: TX.hallsDoor, portal: { map: LONG, x: 1.6, y: 14.5, dir: 0 } })); h._p151 = true; }
    const rz = maps[RZ];
    if (rz && !rz._p151) {
      [[RZN, 0], [RZS, 1]].forEach(([id, n]) => { const [i, j] = D.rz[n]; rz.set(i, j, DOOR({ tex: 't_p100_door', label: TX.rzDoor, portal: { map: id, x: 8.8, y: 7.5, dir: PI } })); if (rz.setLvl) rz.setLvl(i, j, 0); });
      rz._p151 = true;
    }
    const a = maps[ANCH];
    if (a && !a._p151) { a.set(D.anch[0], D.anch[1], DOOR({ tex: 't_p94_door', label: TX.berthDoor, portal: { map: BERTH, x: 10.0, y: 4.5, dir: PI } })); a._p151 = true; }
    const c = maps[COMBE];
    if (c && !c._p151) { for (const k of Object.keys(D.cots)) cottage(c, k); c._p151 = true; }
    const inn = maps[INN];
    if (inn && !inn._p151) { addDecos(inn, [['p123_ladderfoot', D.stairs[0], D.stairs[1], TX.stairs, { solid: false, use: 'p151_bup' }]]); inn._p151 = true; }
    const barn = maps[BARN];
    if (barn && !barn._p151) {
      addDecos(barn, [['p12_sheaf_fig', 10.9, 5.3, TX.sheaf, { radius: 0.25, scale: 0.75, solid: false }], ['p_barrel', 8.4, 6.6, TX.sheafCider, { radius: 0.3, scale: 0.5 }]]);
      barn._p151 = true;
    }
  }
  function use(e) {
    if (!e || typeof e.use !== 'string' || e.use.indexOf('p151_') !== 0) return false;
    const go = (to) => { try { if (typeof transfer === 'function') transfer(to); else loadMap(to.map, to); } catch (err) { warnOnce('go', err); } return true; };
    if (e.use === 'p151_bup') return go({ map: ROOMS, x: 11.8, y: 1.6, dir: PI });
    if (e.use === 'p151_bdown') return go({ map: INN, x: D.stairs[0] - 1.0, y: D.stairs[1] - 0.4, dir: PI });
    return false;
  }
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 1511;
        try {
          if (maps) {
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            if (typeof PEOPLE148 !== 'undefined') { try { PEOPLE148.paintSol(); } catch (e) { warnOnce('paint', e); } }
            if (maps[HALLS] && !maps[LONG]) maps[LONG] = buildLong();
            if (maps[RZ] && !maps[RZN]) { maps[RZN] = buildRZ(RZN, TX.rzn, { map: RZ, x: D.rzOut[0][0], y: D.rzOut[0][1], dir: 0 }); maps[RZS] = buildRZ(RZS, TX.rzs, { map: RZ, x: D.rzOut[1][0], y: D.rzOut[1][1], dir: 0 }); }
            if (maps[ANCH] && !maps[BERTH]) maps[BERTH] = buildBerth();
            if (maps[COMBE]) for (const k of Object.keys(COTS)) if (!maps[COTS[k]]) maps[COTS[k]] = buildCot(k);
            if (maps[INN] && !maps[ROOMS]) maps[ROOMS] = buildRooms();
            cut(maps);
          }
        } catch (e) { warnOnce('build', e); } finally { Math.random = rn; }
        return maps;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) { try { if (use(e)) return; } catch (err) { warnOnce('use', err); } return _u.apply(this, arguments); };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, D, CAP, LONG, RZN, RZS, BERTH, ROOMS, COTS, HALLS, RZ, ANCH, COMBE, INN, BARN, house, buildLong, buildRZ, buildBerth, buildCot, buildRooms, cut, use };
})();
