// ============================================================
//  homes149 — Phase 149, the peopled places, Sol-Luminary: a hanging house of the Umbral Tiers, with its rooms, its
//  hallway and its hold slung under it (7 Dec 2026).
//
//  The owner, 7 Dec: "nothing boring, bring life where there should be life ... buildings and houses can have several
//  rooms, hallways, cellars, walls and doors if it makes sense for that area."
//
//  CANON (Book Two, Part Two, ch. 9 and 10): the Tiers' hanging houses are "full" (923); "Every shutter on every hanging
//  house was open a crack" (745); a gutted hanging house is "a dark room with nothing in it, black walls, a black-painted
//  window" (941), so a lived-in one has the same black walls and black-painted windows with people in it; black cloth is
//  "sold by the bolt" (953); a lamp is "turned down to a slit" (Brenna's, ch. 9); the Tiers "slept in the morning; they
//  lived at night" (2911); "we speak in the Narrow here" (the harbourmaster). There is no ground under the city, so what a
//  house in the Tiers has under it is not a cellar but a hold slung beneath its floor over the drop [PROPOSED].
//  INVENTED [PROPOSED]: the house (on the second tier, by the first ladders), its rooms (a hallway, the front room, the
//  sleeping room, the workroom where black cloth is sewn, the hatch-room) and its hold; the Vell family in it (named by
//  their door-board only); the thread-and-needle work; the water-jars and the boy at them.
//
//  Maps: p149_home_a (17 x 13: rooms off one hallway, doors between them) and p149_hold_a (10 x 8: the hold). The house's
//  door is cut into a hanging house beside the first ladders (HEIGHTS92's own walkway): found by rule, never by chance.
//  The family is js/people148.js's (its dresser registry): they come when you come in and are never saved. Math.random
//  is held to a fixed seed while these maps are built, and given back.
// ============================================================
'use strict';

const HOMES149 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('homes149: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const HOME = 'p149_home_a', HOLD = 'p149_hold_a', TIERS = 'p92_tiers';
  const HW = 17, HH = 13, OW = 10, OH = 8;
  const TX = {
    home: S('The Umbral Tiers: a hanging house'), hold: S('The Umbral Tiers: the hold under a hanging house'),
    doorIn: S('A door in a hanging house, open a crack, a board nailed beside it with a name burned into it: VELL.'),
    doorOut: S('The door out onto the walkway'),
    hallway: S('A hallway the width of a man\'s shoulders, black-walled, its boards worn pale down the middle.'),
    window: S('A window painted black on the inside. Somebody has scratched a crack in the paint at eye height, to see out by.'),
    lamp: S('A lamp turned down to a slit.'),
    table: S('A table scrubbed pale, four cups turned down on it, and a crust under a cloth.'),
    bench: S('A bench along the wall, worn smooth.'),
    cradle: S('A cradle on a hook from the beam, so it swings with the house.'),
    hammock: S('A hammock across the room, rolled tight in a black blanket. Somebody in it, asleep.'),
    bolts: S('Bolts of black cloth, stacked to the ceiling, and the cut ends hemmed.'),
    loom: S('A frame for black cloth, a length half-sewn on it, a needle left in.'),
    hatch: S('A hatch in the floor, and a ladder down to the hold slung under the house'),
    hatchUp: S('The ladder up to the house'),
    jars: S('Water-jars, stoppered with wax. Somebody has chalked a mark on each for how full it was yesterday.'),
    sacks: S('Sacks of meal, hung off the floor on hooks, where the damp and the rats can\'t get at them.'),
    trap: S('A trap in the floor of the hold, bolted. Under it, two thousand feet of air.'),
    chest: S('A chest, and on it, folded, the black cloths they go up with.'),
    innerDoor: S('A door'),
  };

  // ---------------------------------------------------------------- the rooms
  // the hallway down the west side; off it the front room and the sleeping room; the workroom and the hatch-room east
  const ROOMS = { hall: [1, 1, 2, 11], front: [4, 1, 10, 5], sleep: [4, 7, 10, 11], work: [12, 1, 15, 5], hatch: [12, 7, 15, 11] };
  const DOORS = { out: [1, 12], front: [3, 3], sleep: [3, 9], work: [11, 3], hatch: [11, 9] };
  const SPOT = { in: [1.5, 10.6], hatch: [14.0, 9.5], holdIn: [2.5, 2.6], ladder: [1.8, 1.6] };
  const OROOM = [1, 1, 8, 6];

  const solidCeil = (m) => { m.ceilTextures = ['t_p92_house0', 'c_boards']; m._ceilCellsAll = new Uint8Array(m.w * m.h).fill(1); m._ceilAssigned = true; };
  function buildHome() {
    const m = new GameMap(HOME, TX.home, HW, HH, { floor: 't_p92_plank', ceil: 't_p92_house0', fogDist: 14, ambient: 0.18, fogColor: [6, 6, 9], music: 'inside', danger: 0,
      spawn: { x: SPOT.in[0], y: SPOT.in[1], dir: -PI / 2 } });
    m.rect(0, 0, HW - 1, HH - 1, 't_p92_house0');
    for (const r of Object.values(ROOMS)) m.clear(r[0], r[1], r[2], r[3]);
    for (const k of ['front', 'sleep', 'work', 'hatch']) { const [i, j] = DOORS[k]; m.set(i, j, DOOR({ tex: 't_p92_house1', label: TX.innerDoor })); }
    m.set(DOORS.out[0], DOORS.out[1], DOOR({ tex: 't_p92_house1', label: TX.doorOut, portal: { map: TIERS, x: 0, y: 0, dir: 0 } }));
    solidCeil(m);
    const deco = (sprite, x, y, label, o) => m.deco(sprite, x, y, Object.assign({ radius: 0.35, scale: 1, solid: true, label }, o || {}));
    // the hallway: a lamp at each end, a window
    deco('p16f_lamp', 1.5, 1.6, TX.lamp, { solid: false, radius: 0.05, glow: 0.25, lightCol: [150, 104, 60], scale: 0.7 });
    deco('p31_window', 2.7, 6.5, TX.window, { solid: false, radius: 0.05, nopick: false });
    deco('sign', 1.5, 6.0, TX.hallway, { solid: false, radius: 0.05, scale: 0.01 });
    // the front room: the table and benches, the lamp, two windows
    deco('table', 7.5, 3.2, TX.table, { radius: 0.7 });
    deco('p92_bench', 7.5, 1.6, TX.bench, { radius: 0.4 }); deco('p92_bench', 7.5, 4.8, TX.bench, { radius: 0.4 });
    deco('p16f_lamp', 9.6, 1.6, TX.lamp, { solid: false, radius: 0.05, glow: 0.3, lightCol: [150, 104, 60], scale: 0.7 });
    deco('p31_window', 4.4, 1.3, TX.window, { solid: false, radius: 0.05 }); deco('p31_window', 10.6, 4.6, TX.window, { solid: false, radius: 0.05 });
    // the sleeping room: the hammocks across it, the cradle on its hook
    for (const [x, y] of [[6.0, 8.4], [9.0, 8.4], [6.0, 10.6]]) deco('p149_hammock1', x, y, TX.hammock, { radius: 0.5, yOff: -0.35 });
    deco('p92_cradle', 9.4, 10.6, TX.cradle, { radius: 0.4, scale: 0.42 });
    deco('p16f_lamp', 4.5, 11.4, TX.lamp, { solid: false, radius: 0.05, glow: 0.18, lightCol: [140, 96, 56], scale: 0.6 });
    // the workroom: the frame with a length of black cloth on it, the bolts, a stool
    deco('loom', 13.8, 2.4, TX.loom, { radius: 0.6 });
    deco('p_crate', 15.3, 1.6, TX.bolts, { radius: 0.4 }); deco('p_crate', 15.3, 4.5, TX.bolts, { radius: 0.4 });
    deco('p85_stool', 13.0, 3.8, TX.bench, { radius: 0.3 });
    deco('p16f_lamp', 12.4, 1.5, TX.lamp, { solid: false, radius: 0.05, glow: 0.28, lightCol: [150, 104, 60], scale: 0.7 });
    // the hatch-room: the chest of black cloths, and the hatch with the ladder down
    deco('chest', 15.2, 10.6, TX.chest, { radius: 0.4 });
    deco('p95_ladder', SPOT.hatch[0], SPOT.hatch[1], TX.hatch, { radius: 0.3, solid: false, use: 'p149_down' });
    m.bright = false;
    return m;
  }
  function buildHold() {
    const m = new GameMap(HOLD, TX.hold, OW, OH, { floor: 't_p92_plank', ceil: 't_p92_house0', fogDist: 10, ambient: 0.12, fogColor: [4, 4, 6], music: 'inside', danger: 0,
      spawn: { x: SPOT.holdIn[0], y: SPOT.holdIn[1], dir: 0 } });
    m.rect(0, 0, OW - 1, OH - 1, 't_p92_house2'); m.clear(OROOM[0], OROOM[1], OROOM[2], OROOM[3]);
    solidCeil(m);
    const deco = (sprite, x, y, label, o) => m.deco(sprite, x, y, Object.assign({ radius: 0.35, scale: 1, solid: true, label }, o || {}));
    deco('p95_ladder', SPOT.ladder[0], SPOT.ladder[1], TX.hatchUp, { radius: 0.3, solid: false, use: 'p149_up' });
    for (const [x, y] of [[7.6, 1.6], [8.4, 2.6], [7.6, 3.6]]) deco('p_barrel', x, y, TX.jars, { radius: 0.35, scale: 0.8 });
    for (const [x, y] of [[4.5, 6.3], [6.0, 6.3]]) deco('p60_basket', x, y, TX.sacks, { radius: 0.35, yOff: -0.4 });
    deco('p_crate', 1.6, 6.2, TX.bolts, { radius: 0.4 });
    deco('sign', 5.0, 3.5, TX.trap, { solid: false, radius: 0.3, scale: 0.01 });
    deco('p16f_lamp', 5.0, 1.4, TX.lamp, { solid: false, radius: 0.05, glow: 0.22, lightCol: [140, 96, 56], scale: 0.6 });
    return m;
  }

  // ---------------------------------------------------------------- the door in the Tiers
  // the first hanging-house cell beside a walkway cell, nearest a point on the first ladders, on the second tier
  const DOOR_NEAR = [95, 196];
  function joinTiers(t) {
    if (!t || !t._p92 || t._p149door) return null;
    const d = t._p92, W = t.w, kind = (i, j) => (i < 0 || j < 0 || i >= W || j >= t.h ? -1 : d.kind[j * W + i]);
    let best = null, bd = 1e9;
    for (let j = DOOR_NEAR[1] - 14; j <= DOOR_NEAR[1] + 14; j++) for (let i = DOOR_NEAR[0] - 14; i <= DOOR_NEAR[0] + 14; i++) {
      if (kind(i, j) !== 2) continue;
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        if (kind(i + a, j + b) !== 1 || d.bleach[(j + b) * W + i + a]) continue;
        if (t.entities.some((e) => e && Math.hypot(e.x - (i + a + 0.5), e.y - (j + b + 0.5)) < 1.2)) continue;
        const dd = Math.hypot(i - DOOR_NEAR[0], j - DOOR_NEAR[1]); if (dd < bd) { bd = dd; best = { i, j, a, b }; }
      }
    }
    if (!best) return null;
    const { i, j, a, b } = best, lv = t.lvls ? t.lvls[(j + b) * W + i + a] : 0;
    t.set(i, j, DOOR({ tex: 't_p92_house1', label: TX.doorIn, portal: { map: HOME, x: SPOT.in[0], y: SPOT.in[1], dir: -PI / 2 } }));
    try { t.setLvl(i, j, lv); } catch (e) { warnOnce('lvl', e); }
    t._p149door = { i, j, out: [i + a + 0.5, j + b + 0.5], dir: Math.atan2(b, a) };
    return t._p149door;
  }
  function linkBack(home, t) {
    if (!home || !t || !t._p149door) return;
    const c = home.get(DOORS.out[0], DOORS.out[1]);
    if (c && c.portal) { c.portal.x = t._p149door.out[0]; c.portal.y = t._p149door.out[1]; c.portal.dir = t._p149door.dir; }
  }

  // ---------------------------------------------------------------- the ladder, both ways
  function use(e) {
    if (!e || typeof e.use !== 'string') return false;
    const go = (to) => { try { if (typeof transfer === 'function') transfer(to); else loadMap(to.map, to); } catch (err) { warnOnce('go', err); } return true; };
    if (e.use === 'p149_down') return go({ map: HOLD, x: SPOT.holdIn[0], y: SPOT.holdIn[1], dir: 0 });
    if (e.use === 'p149_up') return go({ map: HOME, x: SPOT.hatch[0] - 1.0, y: SPOT.hatch[1], dir: PI });
    return false;
  }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 1491;
        try {
          if (maps && maps[TIERS] && !maps[HOME]) {
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            try { if (typeof PEOPLE148 !== 'undefined') PEOPLE148.paintSol(); } catch (e) { warnOnce('paint', e); }
            maps[HOME] = buildHome(); maps[HOLD] = buildHold();
            maps[HOME].baseCount = maps[HOME].entities.length; maps[HOLD].baseCount = maps[HOLD].entities.length;
            joinTiers(maps[TIERS]); linkBack(maps[HOME], maps[TIERS]);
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

  return { TX, TEXTS, HOME, HOLD, TIERS, HW, HH, OW, OH, ROOMS, DOORS, SPOT, OROOM, buildHome, buildHold, joinTiers, use };
})();
if (typeof window !== 'undefined') window.HOMES149 = HOMES149;
