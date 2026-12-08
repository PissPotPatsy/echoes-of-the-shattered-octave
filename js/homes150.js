// ============================================================
//  homes150 — Phase 150, the peopled places, part three: houses of several rooms in Wethercombe and on Driftwood Cay
//  (7 Dec 2026). The owner: "buildings and houses can have several rooms, hallways, cellars, walls and doors if it makes
//  sense for that area." Phase 149's hanging house was the first; this makes the pattern a small builder (house()) and
//  builds two more with it, behind doors that were shut.
//
//  THE FARRANTS' FARMHOUSE, Wethercombe (Phase 22, all [PROPOSED] there and here). A flint house on the chalk: a cross-
//  passage from the door, the kitchen with its hearth and settle, the best room nobody sits in, the dairy, and a cellar
//  under the kitchen, cut into the chalk, where the orchard's apples are racked for the winter and the cider stands. It is
//  Harvestmonth: the apples are coming in. Tamar and Kit are at the fold (their note says so); Ada Farrant, Tamar's mother
//  [PROPOSED], keeps the kitchen; a farm girl churns in the dairy.
//  HESPER'S ORPHAN-HOUSE, Driftwood Cay. CANON: "Hesper's people take in wreck-orphans; they've been doing it since the
//  Screaming Year" (Book Two, Part One, ch. 1 to 3, 342); in the game (Phase 17) Hesper says "nine children at supper
//  tonight", and "the town is cut into rock". The house's rooms are [PROPOSED]: a passage, the kitchen with the long table
//  laid for nine, the children's room with two rows of cots, the carers' room, and a cellar cut into the Cay's rock with
//  the cistern and the salt-fish. The orphan-house's later story (Nell Carder, the nine from Oakhaven, Bettany, Book Two
//  and the Series Bible) is after the game's season and none of it is here.
//
//  Doors: the farmhouse's north door (37, 23) and the orphan-house's north door (11, 16) were shut (locked '__never'); each
//  now opens into its house. Rebuilt the same every build, Math.random held and given back. The people are
//  js/people148.js's dressers (never saved).
// ============================================================
'use strict';

const HOMES150 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('homes150: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const COMBE = 'p22_combe', CAY = 'cantabile_cay';
  const FARM = 'p150_farm', FCELLAR = 'p150_farmcellar', ORPH = 'p150_orphans', OCELLAR = 'p150_orphcellar';
  const TX = {
    farm: S('Wethercombe: the Farrants\' farmhouse'), fcellar: S('Wethercombe: the apple cellar'),
    orph: S('Driftwood Cay: Hesper\'s orphan-house'), ocellar: S('Driftwood Cay: the rock cellar'),
    farmDoor: S('The Farrants\' door, on the latch. A note pinned to it: AT THE FOLD. Somebody has added underneath, in another hand: MOTHER IS IN.'),
    farmOut: S('Out to the yard'),
    orphDoor: S('Hesper\'s orphan-house. The door is on the latch, and through it, voices, a lot of them, small.'),
    orphOut: S('Out onto the Cay'),
    door: S('A door'),
    passage: S('A cross-passage, flagged, with boots by the wall in a row from big to small.'),
    hearth: S('The kitchen hearth, the fire banked, a kettle on the crane.'),
    settle: S('A high-backed settle by the fire, out of the draught.'),
    table: S('The kitchen table, scrubbed white, a loaf and a knife on a board.'),
    bestRoom: S('The best room: a clock that has stopped, a good chair nobody sits in, and the window shut against the light.'),
    churn: S('A churn, and the dasher in it. The dairy smells of cold stone and cream.'),
    cheese: S('Cheeses on a shelf, turned and dated in chalk.'),
    hatch: S('Steps down to the cellar, cut into the chalk'),
    up: S('The steps up'),
    racks: S('Apples racked in rows on slatted shelves, not touching, so one rotten one cannot spoil the rest.'),
    cider: S('Cider in the barrel, last year\'s, and a mark chalked on the stave for how much is left.'),
    chalk: S('The cellar is cut into the chalk itself. It is cold in here all the year round.'),
    longTable: S('The long table, laid for nine: nine bowls, nine spoons, and a tin cup with each one\'s mark scratched on it.'),
    cots: S('Cots in two rows, each with a blanket folded at its foot, and on each blanket a small bell, like the bells on the graves.'),
    carers: S('Hesper\'s people\'s room: two beds, a mending basket, and a slate with the children\'s names, and a tally by each.'),
    ladle: S('The stove, and a pot of fish broth on it that would feed twenty.'),
    stepsRock: S('Steps cut down into the rock'),
    cistern: S('The cistern, cut into the rock, and the rainwater in it black and still.'),
    saltfish: S('Salt-fish in barrels, and nets hung up to mend.'),
    rockCellar: S('The Cay\'s rock, cut into a cellar. Every foot of the Coast is cut into rock somewhere.'),
    window: S('A small deep window, and the sea beyond it.'),
  };

  // ---------------------------------------------------------------- a house: rooms off a passage, doors between them
  // spec: { id, name, w, h, wall, door, floor, ceil, rooms: { k: [x0, y0, x1, y1] }, doors: [[i, j, label, portal?]],
  //         decos: [[sprite, x, y, label, opts]], spawn: [x, y, dir], ambient, fog }
  function house(spec) {
    const m = new GameMap(spec.id, spec.name, spec.w, spec.h, { floor: spec.floor, ceil: spec.ceil, fogDist: spec.fog || 14, ambient: spec.ambient || 0.3, fogColor: [6, 5, 4], music: 'inside', danger: 0,
      spawn: { x: spec.spawn[0], y: spec.spawn[1], dir: spec.spawn[2] } });
    m.rect(0, 0, spec.w - 1, spec.h - 1, spec.wall);
    for (const r of Object.values(spec.rooms)) m.clear(r[0], r[1], r[2], r[3]);
    for (const [i, j, label, portal] of spec.doors) m.set(i, j, DOOR(Object.assign({ tex: spec.door, label }, portal ? { portal } : {})));
    m.ceilTextures = [spec.ceil, 'c_boards']; m._ceilCellsAll = new Uint8Array(m.w * m.h).fill(1); m._ceilAssigned = true;
    for (const [sprite, x, y, label, o] of spec.decos) m.deco(sprite, x, y, Object.assign({ radius: 0.35, scale: 1, solid: true, label }, o || {}));
    m.baseCount = m.entities.length;
    return m;
  }
  const LAMP = (x, y, label, g) => ['p16f_lamp', x, y, label, { solid: false, radius: 0.05, glow: g || 0.32, lightCol: [170, 120, 70], scale: 0.7 }];
  const LOOK = (x, y, label) => ['sign', x, y, label, { solid: false, radius: 0.3, scale: 0.01 }];

  // ---------------------------------------------------------------- the Farrants' farmhouse and its apple cellar
  // the door in the south wall opens on a cross-passage (x 6-7); west, the kitchen; north-east, the best room; south-
  // east, the dairy; in the kitchen, steps down to the cellar
  const FARM_SPEC = {
    id: FARM, w: 14, h: 11, wall: 't_p22_flint', door: 't_door', floor: 't_wood', ceil: 't_wood', ambient: 0.32,
    rooms: { passage: [6, 5, 7, 9], kitchen: [1, 1, 4, 9], best: [6, 1, 12, 3], dairy: [9, 5, 12, 9] },
    doors: [[6, 10, null, true], [5, 7, null], [7, 4, null], [8, 7, null]],
    spawn: [6.5, 9.0, -PI / 2],
  };
  function buildFarm() {
    const s = Object.assign({}, FARM_SPEC, { name: TX.farm });
    s.doors = [[6, 10, TX.farmOut, { map: COMBE, x: 37.5, y: 21.9, dir: -PI / 2 }], [5, 7, TX.door], [7, 4, TX.door], [8, 7, TX.door]];
    s.decos = [
      LOOK(6.5, 7.0, TX.passage),
      ['hearth', 1.5, 1.6, TX.hearth, { radius: 0.4, glow: 0.6, lightCol: [190, 120, 60] }], ['chair', 3.2, 2.4, TX.settle, { radius: 0.3, scale: 0.9 }],
      ['table', 2.6, 5.4, TX.table, { radius: 0.6, scale: 0.85 }], ['p85_stool', 1.6, 6.6, TX.table, { radius: 0.25 }], ['shelf', 4.4, 8.6, TX.table, { radius: 0.25, scale: 0.9 }],
      ['p123_ladderfoot', 1.6, 8.6, TX.hatch, { solid: false, radius: 0.3, use: 'p150_fdown' }],
      ['chair', 11.6, 1.6, TX.bestRoom, { radius: 0.3, scale: 0.9 }], ['chest', 8.0, 1.5, TX.bestRoom, { radius: 0.35 }], ['p31_window', 12.6, 2.4, TX.window, { solid: false, radius: 0.05 }], LAMP(9.5, 1.4, TX.bestRoom, 0.2),
      ['p_barrel', 12.2, 5.6, TX.churn, { radius: 0.3, scale: 0.55 }], ['shelf', 12.4, 8.4, TX.cheese, { radius: 0.25, scale: 0.9 }], ['p12_basket', 9.6, 8.6, TX.churn, { radius: 0.3 }], LAMP(10.5, 5.4, TX.churn, 0.26),
      LAMP(4.4, 1.4, TX.table, 0.28),
    ];
    return house(s);
  }
  function buildFarmCellar() {
    return house({ id: FCELLAR, name: TX.fcellar, w: 9, h: 7, wall: 't_p20_chalk', door: 't_door', floor: 't_p20_chalk', ceil: 't_p20_chalk', ambient: 0.22, fog: 10,
      rooms: { cellar: [1, 1, 7, 5] }, doors: [], spawn: [1.6, 1.8, 0],
      decos: [['p123_ladderfoot', 1.5, 1.4, TX.up, { solid: false, radius: 0.3, use: 'p150_fup' }], LOOK(4.5, 3.0, TX.chalk),
        ...[[4.0, 1.4], [5.4, 1.4], [6.8, 1.4], [4.0, 5.5], [5.4, 5.5], [6.8, 5.5]].map(([x, y]) => ['p_crate', x, y, TX.racks, { radius: 0.4, scale: 0.75 }]),
        ['p_barrel', 7.4, 3.2, TX.cider, { radius: 0.35, scale: 0.7 }], ['p_barrel', 7.4, 4.3, TX.cider, { radius: 0.35, scale: 0.7 }], LAMP(2.6, 5.4, TX.chalk, 0.24)] });
  }

  // ---------------------------------------------------------------- Hesper's orphan-house and its rock cellar
  // the door in the south wall opens on a passage (x 1-2); the kitchen with the long table; the children's room; the
  // carers' room; steps down from the kitchen into the rock
  function buildOrphans() {
    return house({ id: ORPH, name: TX.orph, w: 16, h: 11, wall: 'p17c_plaster', door: 't_door', floor: 'p17c_plank', ceil: 't_wood', ambient: 0.34,
      rooms: { passage: [1, 1, 2, 9], kitchen: [4, 1, 10, 4], children: [4, 6, 14, 9], carers: [12, 1, 14, 4] },
      doors: [[1, 10, TX.orphOut, { map: CAY, x: 11.5, y: 14.9, dir: -PI / 2 }], [3, 2, TX.door], [3, 8, TX.door], [11, 3, TX.door]],
      spawn: [1.5, 9.0, -PI / 2],
      decos: [
        LOOK(1.5, 5.0, TX.passage), LAMP(1.5, 1.4, TX.passage, 0.22),
        ['table', 6.5, 2.6, TX.longTable, { radius: 0.6, scale: 0.85 }], ['table', 8.4, 2.6, TX.longTable, { radius: 0.6, scale: 0.85 }],
        ['p31_coldhearth', 10.4, 1.4, TX.ladle, { radius: 0.35, glow: 0.5, lightCol: [190, 120, 60] }], ['p_barrel', 4.4, 1.4, TX.cistern, { radius: 0.3, scale: 0.55 }],
        ['p95_ladder', 4.5, 4.3, TX.stepsRock, { solid: false, radius: 0.3, use: 'p150_odown' }], LAMP(7.5, 1.3, TX.longTable, 0.3),
        ...[[5.0, 6.5], [7.0, 6.5], [9.0, 6.5], [11.0, 6.5], [13.4, 6.5], [5.0, 9.2], [7.0, 9.2], [9.0, 9.2], [11.0, 9.2]].map(([x, y]) => ['bed', x, y, TX.cots, { radius: 0.4, scale: 0.6 }]),
        LAMP(13.6, 9.4, TX.cots, 0.18), ['p31_window', 14.6, 7.8, TX.window, { solid: false, radius: 0.05 }],
        ['p29_bed', 13.6, 1.6, TX.carers, { radius: 0.45, scale: 0.8 }], ['p12_basket', 12.4, 3.6, TX.carers, { radius: 0.3 }], LAMP(14.4, 3.6, TX.carers, 0.24),
      ] });
  }
  function buildOrphCellar() {
    return house({ id: OCELLAR, name: TX.ocellar, w: 9, h: 7, wall: 'p17c_cliff', door: 't_door', floor: 'p17c_flags', ceil: 'p17c_cliff', ambient: 0.2, fog: 10,
      rooms: { cellar: [1, 1, 7, 5] }, doors: [], spawn: [1.6, 1.8, 0],
      decos: [['p95_ladder', 1.5, 1.4, TX.up, { solid: false, radius: 0.3, use: 'p150_oup' }], LOOK(4.5, 3.0, TX.rockCellar),
        ['p_barrel', 6.6, 1.6, TX.saltfish, { radius: 0.35, scale: 0.7 }], ['p_barrel', 7.2, 2.7, TX.saltfish, { radius: 0.35, scale: 0.7 }], ['p_crate', 4.0, 5.4, TX.saltfish, { radius: 0.4, scale: 0.7 }],
        ['p_barrel', 6.8, 5.2, TX.cistern, { radius: 0.4, scale: 0.9 }], LAMP(3.0, 5.5, TX.rockCellar, 0.22)] });
  }

  // ---------------------------------------------------------------- the doors that were shut
  function openDoors(maps) {
    const c = maps[COMBE];
    if (c && !c._p150) { c.set(37, 23, DOOR({ tex: 't_door', label: TX.farmDoor, portal: { map: FARM, x: 6.5, y: 9.0, dir: -PI / 2 } })); c._p150 = true; }
    const k = maps[CAY];
    if (k && !k._p150) { k.set(11, 16, DOOR({ tex: 't_door', label: TX.orphDoor, portal: { map: ORPH, x: 1.5, y: 9.0, dir: -PI / 2 } })); k._p150 = true; }
  }
  function use(e) {
    if (!e || typeof e.use !== 'string' || e.use.indexOf('p150_') !== 0) return false;
    const go = (to) => { try { if (typeof transfer === 'function') transfer(to); else loadMap(to.map, to); } catch (err) { warnOnce('go', err); } return true; };
    switch (e.use) {
      case 'p150_fdown': return go({ map: FCELLAR, x: 2.4, y: 2.2, dir: 0 });
      case 'p150_fup': return go({ map: FARM, x: 2.5, y: 8.4, dir: -PI / 2 });
      case 'p150_odown': return go({ map: OCELLAR, x: 2.4, y: 2.2, dir: 0 });
      case 'p150_oup': return go({ map: ORPH, x: 5.5, y: 3.6, dir: 0 });
      default: return false;
    }
  }
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 1501;
        try {
          if (maps) {
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            if (maps[COMBE] && !maps[FARM]) { maps[FARM] = buildFarm(); maps[FCELLAR] = buildFarmCellar(); }
            if (maps[CAY] && !maps[ORPH]) { maps[ORPH] = buildOrphans(); maps[OCELLAR] = buildOrphCellar(); }
            openDoors(maps);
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

  return { TX, TEXTS, FARM, FCELLAR, ORPH, OCELLAR, COMBE, CAY, FARM_SPEC, house, buildFarm, buildFarmCellar, buildOrphans, buildOrphCellar, openDoors, use };
})();
if (typeof window !== 'undefined') window.HOMES150 = HOMES150;
