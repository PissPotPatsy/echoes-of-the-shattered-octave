// ============================================================
//  organum179 — Phase 179: the Organum, the Synod's capital (Design A of the Phase 171 brief, ruled 8 Dec 2026: the living
//  city, no keeper fight; the player a new clerk on his first day). Stage 1: the city's look. Design and canon:
//  screenshots/p179/DESIGN.md; record: story/Game Layer/Phase 179 - The Organum (record).md.
//
//  CANON (quoted in the record with lines; the books as they now read, after the owner's rulings of 8 Dec): "The towers were
//  pipes. ... Seventeen hundred of them, near enough, rising out of the low grey sprawl of the city in ranks ... Tall and thin
//  and grey, with narrow mouths cut in their sides near the top, and lead caps. The least of them, at the city's edge, stood
//  no higher than a house; the great ranks rose to four hundred feet; and round the Choir-Hall stood the giants, six hundred
//  feet of grey pipe. They stood in rows, in tiers, in sweeping curved banks across the city from end to end. The streets ran
//  between them in straight lines, laid out like the ranks of a keyboard." (B3 P2:507). "seventeen hundred of them, from the
//  little ones at the edge no higher than a house, through the great ranks of four hundred feet, to the giants round the
//  Choir-Hall, six hundred feet, open at the top" (B4 P2:3110); "the six-hundred-foot giants round the Choir-Hall"
//  (B3 P2:895). "When the Synod spoke, the city played. Every decree, every writ, every verdict of the Arbiterium had a chord"
//  (B4 P2:3110): the city plays for a law, never the hour (the owner, 8 Dec). The west gate, "an arch of grey stone under a
//  short rank of grey pipes" (B4 P2:3204); the waymark "on the west road, two miles out" (B4 P2:3116). Registry Square
//  (B3 P1:1908-1916, P2:553-603).
//
//  SCALE: one unit = six feet (a person is one unit tall). A giant is 100 units, a great rank 67, an edge pipe 4 to 6.
//  MAPS (built only inside the extra's own session): p179_road (the west road, 360 x 64), p179_city (the west half of the
//  city to past the Choir-Hall, 400 x 200), p179_chapel (the Chapel of the Organum, inside). The whole city is one PLAN in
//  city-map coordinates; the road map sees it through an offset.
//  DRAWING: the pipes are drawn as true cylinders by an R3D pass (instanced) and, in the classic view, by a post hook that
//  casts each pipe as an analytic cylinder with the frame's own depth test. Facades, roofs, the wall ring, the gate's arch,
//  the Choir-Hall, the Arbiterium's mast and the moored cutter, and the Chapel's glass roof are a static mesh of this pass.
//  Collision is the map's own cells (the pipes stand on stone chests). Nothing visual uses random numbers; nothing here is
//  saved beyond the extra's own map. Switch: GFX.organum179 (Options, stage 2); off, the pass and the hook draw nothing.
//  Everything not in the books is [PROPOSED].
// ============================================================
'use strict';

const ORGANUM179 = (function () {
  const ID = 'organum', CITY = 'p179_city', ROAD = 'p179_road', CHAPEL = 'p179_chapel';
  const TAU = Math.PI * 2;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('organum179: ' + k, e); } catch (x) { /* none */ } } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const FLAG = 'organum179';
  try { if (typeof GFX !== 'undefined' && GFX[FLAG] === undefined) GFX[FLAG] = true; } catch (e) { /* a tool's page */ }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const plain = () => typeof GFX !== 'undefined' && (GFX.preset === 'original' || GFX.preset === 'plain');
  const isOurs = (id) => id === CITY || id === ROAD || id === CHAPEL;

  const TX = {
    title: S('The Organum'),
    tag: S('An extra — Harvestmonth 419'),
    blurb: S('Rootday, the seventh of Harvestmonth, 419. A new clerk of the Office of the Catalogue comes in by the west road on his first morning, to the Synod\'s capital: a city built as an instrument.'),
    road: S('The west road, two miles out from the Organum'),
    city: S('The Organum'),
    chapel: S('The Chapel of the Organum'),
    toCity: S('The road goes on down to the west gate.'),
    toRoad: S('The west road, back toward the waymark.'),
  };

  // ------------------------------------------------------------------------------------------------ hashing
  function hh(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }

  // ================================================================================================ THE PLAN
  // City-map coordinates: x east, y south; one unit six feet. The Choir-Hall's centre is (CX, CY); the wall's radius RC.
  const MW = 400, MH = 200, CX = 330, CY = 100, RC = 300;
  const SDY = 24;                                   // keyboard streets east-west every 144 ft
  const halfOf = (k) => (k === 0 ? 5 : 4);          // the main street (k 0) is a little wider
  const streetY = (k) => CY + SDY * k;
  const CROSS = [64, 112, 152, 236];                // cross streets north-south (half width 3)
  const PRE = { x0: 156, x1: 232, y0: 57, y1: 143 };        // Registry Square's precinct (its four sides and lanes)
  const SQ = { x0: 178, x1: 214, y0: 84, y1: 116 };         // the square itself
  const CLOSE = { x0: 116, x1: 148, y0: 106, y1: 143 };      // the Chapel's close
  const CHAP = { x0: 116, x1: 148, y0: 108, y1: 143 };       // the Chapel (walls)
  const PLAZA = 60, HALLR = 26, RING = 40;                  // the Choir-Hall precinct, the hall, the giants' ring
  const GATE = { half: 4.5, tower: 8 };
  // the road map: map coords = city coords + OFF[ROAD]
  const OFF = { [CITY]: { x: 0, y: 0 }, [ROAD]: { x: 266, y: -68 } };
  const ROAD_W = 270, ROAD_H = 64, ROAD_Y = 32;

  // pipe heights in feet by distance from the Choir-Hall (the owner's ruling; the knots are [PROPOSED])
  const KNOTS = [[300, 26], [286, 30], [268, 48], [250, 72], [232, 100], [210, 140], [186, 200], [160, 262], [136, 320], [112, 362], [92, 400], [40, 400]];
  function kn(d) {
    if (d >= KNOTS[0][0]) return KNOTS[0][1];
    for (let i = 1; i < KNOTS.length; i++) if (d >= KNOTS[i][0]) { const [d0, h0] = KNOTS[i - 1], [d1, h1] = KNOTS[i]; return h1 + (h0 - h1) * (d - d1) / (d0 - d1); }
    return KNOTS[KNOTS.length - 1][1];
  }
  // tiers in rings round the Choir-Hall, bent into slow curves: from the air the banks sweep (B3 P2:507)
  function tierFt(x, y) {
    const d = Math.hypot(x - CX, y - CY), th = Math.atan2(y - CY, x - CX);
    const dw = d + 7 * Math.sin(th * 4 + 0.7) + 4 * Math.sin(th * 9 + 2.1);
    const tier = Math.max(0, Math.floor((RC - dw) / 22));
    return kn(RC - (tier + 0.5) * 22);
  }
  // organ scaling: diameters grow more slowly than lengths (a 600-ft giant about 30 ft across)
  const radiusOf = (hu) => (30 * Math.pow(Math.max(4, hu * 6) / 600, 0.62)) / 12;

  let PLAN = null;
  function plan() {
    if (PLAN) return PLAN;
    const pipes = [], blds = [], chests = [];
    const inMap = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
    const addPipe = (x, y, r, z0, z1, mouthA, open, kind) => pipes.push({ x, y, r, z0, z1, mouthA, open: open ? 1 : 0, seed: hh(Math.round(x * 8), Math.round(y * 8), 179), kind: kind || 0 });
    // ---- the keyboard blocks: a rank of pipes on its chest along the north side, houses or offices along the south
    const R2 = (RC - 7) * (RC - 7);
    for (let k = -13; k <= 12; k++) {
      const ya = streetY(k) + halfOf(k) + 1, yb = streetY(k + 1) - halfOf(k + 1) - 1;
      const dyMax = Math.max(Math.abs(ya + 0.5 - CY), Math.abs(yb + 0.5 - CY)), dyMin = (ya <= CY && yb >= CY) ? 0 : Math.min(Math.abs(ya + 0.5 - CY), Math.abs(yb + 0.5 - CY));
      if (dyMax * dyMax >= R2) continue;
      const half = Math.sqrt(R2 - dyMax * dyMax);
      let segs = [[Math.ceil(CX - half), Math.floor(CX + half) - 1]];
      const cut = (a, b) => { const out = []; for (const [s, e] of segs) { if (b < s || a > e) { out.push([s, e]); continue; } if (a > s) out.push([s, a - 1]); if (b < e) out.push([b + 1, e]); } segs = out; };
      for (const X of CROSS) cut(X - 3, X + 3);
      if (yb >= PRE.y0 && ya <= PRE.y1) cut(PRE.x0 - 1, PRE.x1 + 1);
      if (yb >= CLOSE.y0 && ya <= CLOSE.y1) cut(CLOSE.x0, CLOSE.x1);
      const pr = PLAZA + 3; if (dyMin < pr) { const hw = Math.sqrt(pr * pr - dyMin * dyMin); cut(Math.floor(CX - hw), Math.ceil(CX + hw)); }
      for (const [xa, xb] of segs) {
        if (xb - xa < 5) continue;
        // the rank's size along this block: the tallest pipe sets the chest's depth
        let hmax = 0; for (let x = xa; x <= xb; x += 4) hmax = Math.max(hmax, tierFt(x, ya + 2) / 6);
        const rmax = radiusOf(hmax);
        const cd = clamp(Math.ceil(2 * rmax + 1.3), 2, 7);
        const ct = clamp(1.1 + 0.75 * rmax, 1.2, 3.0);   // the chest's top
        const outer = Math.hypot((xa + xb) / 2 - CX, ya - CY) > 205;
        const ranked = !outer || (k & 1) === 0;          // in the outer town every other block has a rank
        const depthH = yb - ya + 1 - (ranked ? cd : 0);
        if (ranked) {
          chests.push({ x0: xa, y0: ya, x1: xb, y1: ya + cd - 1, top: ct });
          const py = ya + cd / 2;
          let x = xa + 1, g = 0;
          while (x < xb - 1) {
            const km = Math.abs(2 * k + 1), kind = g % 4;   // mirrored rows share their rhythm: the skyline is one instrument
            const n = kind === 0 || kind === 2 ? 3 : 5 + 2 * Math.floor(hh(xa, km, g) * 2), prof = kind === 0 || kind === 2 ? 3 : kind === 1 ? 0 : 1;
            let placed = 0, prevR = 0;
            for (let i = 0; i < n; i++) {
              const q = n > 1 ? i / (n - 1) : 0.5, a = Math.abs(2 * q - 1);
              const m = prof === 0 ? (0.5 + 0.38 * a) : prof === 1 ? (0.88 - 0.38 * a) : (i === 1 ? 1.08 : 0.94);   // V flat, inverted-V flat, a mitred tower of three
              const hu = Math.min(400 / 6, (tierFt(x, py) / 6) * m);
              const r = Math.min(radiusOf(hu), cd / 2 - 0.22);
              const cx = x + (i === 0 ? r : prevR + r + 0.28 * (prevR + r) + 0.12);
              if (cx + r > xb + 0.6) break;
              addPipe(cx, py, r, ct, hu, Math.PI + (hh(Math.round(cx * 4), k, 7) - 0.5) * 1.1, false, 0);
              x = cx; prevR = r; placed++;
            }
            x += prevR + (outer ? 16 : 5) + hh(g, km, 11) * (outer ? 14 : 4);
            g++;
            if (!placed) x += 4;
          }
        }
        // houses / offices along the south side, fronts to the street south
        const y0 = ranked ? ya + cd : ya;
        if (depthH >= 4) {
          let x = xa;
          while (x <= xb) {
            const dC = Math.hypot(x - CX, y0 - CY);
            const storeys = dC > 232 ? 2 : dC > 165 ? 3 : 4;
            const wmin = storeys === 2 ? 6 : 9, wvar = storeys === 2 ? 5 : 7;
            let w = wmin + Math.floor(hh(x, k, 31) * wvar); if (xb - (x + w) < wmin) w = xb - x + 1;
            const top = storeys * 2.3 + 0.4;
            blds.push({ x0: x, y0, x1: x + w - 1, y1: yb, top, storeys, kind: storeys === 2 ? 'house' : 'office', front: 2, roof: storeys === 2 ? 'pitch' : 'flat', seed: hh(x, y0, 5), plate: storeys > 2, door: x + w / 2 + (hh(x, 3, 9) - 0.5) * (w - 3) * 0.6 });
            x += w;
          }
        }
      }
    }
    // ---- Registry Square's four sides (B3 P1:1908-1916): grey stone, four storeys, no ornament, a brass plate by every door
    const SQB = [
      { name: 'arbiterium', x0: 156, y0: 57, x1: 210, y1: 83, top: 9.6, storeys: 4, front: 2, door: 194, plate: true },
      { name: 'office', x0: 156, y0: 117, x1: 210, y1: 143, top: 9.6, storeys: 4, front: 0, door: 196, plate: true },
      { name: 'treasury', x0: 156, y0: 84, x1: 177, y1: 94, top: 9.6, storeys: 4, front: 1, door: 89, plate: true },
      { name: 'rolls', x0: 156, y0: 106, x1: 177, y1: 116, top: 9.6, storeys: 4, front: 1, door: 111, plate: true },
      // the Hall of Carriage: long and grey, three floors, no plate on its plain grey door (B3 P1:1916, P2:607)
      { name: 'hall', x0: 215, y0: 57, x1: 232, y1: 143, top: 7.4, storeys: 3, front: 3, door: 100, plate: false },
    ];
    for (const b of SQB) blds.push(Object.assign({ kind: 'square', roof: 'flat', seed: hh(b.x0, b.y0, 77) }, b));
    // ---- the Chapel of the Organum (the owner's addition; its look [PROPOSED])
    blds.push({ name: 'chapel', x0: CHAP.x0, y0: CHAP.y0, x1: CHAP.x1, y1: CHAP.y1, top: 14, storeys: 0, kind: 'chapel', front: 0, roof: 'glass', seed: 0.3, door: (CHAP.x0 + CHAP.x1 + 1) / 2, plate: false });
    // ---- the giants round the Choir-Hall: twelve, 600 ft, open at the top (B3 P2:893; B4 P2:3110)
    const giants = [];
    for (let i = 0; i < 12; i++) {
      const a = (15 + 30 * i) * Math.PI / 180, x = CX + Math.cos(a) * RING, y = CY + Math.sin(a) * RING;
      giants.push({ x, y }); addPipe(x, y, 2.5, 3.2, 100, a, true, 2);
    }
    // ---- the gate's short rank (B4 P2:3206)
    const gx = CX - Math.sqrt(RC * RC);
    for (let i = 0; i < 7; i++) { const y = CY - 3.6 + i * 1.2, hu = 7.7 + [5.2, 6.2, 7.4, 8.6, 7.4, 6.2, 5.2][i]; addPipe(gx, y, 0.42, 7.7, hu, Math.PI, false, 1); }
    let onMap = 0; for (const p of pipes) { p.onMap = inMap(p.x, p.y); if (p.onMap) onMap++; }
    for (const b of blds) b.onMap = inMap(b.x0, b.y0) && inMap(b.x1, b.y1);
    for (const c of chests) c.onMap = inMap(c.x0, c.y0) && inMap(c.x1, c.y1);
    PLAN = { pipes, blds, chests, giants, stats: { pipes: pipes.length, onMap, blds: blds.length } };
    return PLAN;
  }

  // ================================================================================================ TEXTURES
  function makeTex(name, fn) {
    if (typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures || Engine.textures[name]) return;
    const d = new Uint32Array(64 * 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const o = fn(x, y); d[y * 64 + x] = ((255 << 24) | ((clamp(o[2], 0, 255) | 0) << 16) | ((clamp(o[1], 0, 255) | 0) << 8) | (clamp(o[0], 0, 255) | 0)) >>> 0; }
    Engine.addTexture(name, d);
  }
  function paintTextures() {
    const g = (v, t) => [v * (t ? t[0] : 1), v * (t ? t[1] : 1), v * (t ? t[2] : 1)];
    // granite setts: rows of small dressed stones, dark joints
    makeTex('p179_sett', (x, y) => {
      const row = y >> 3, off = (row & 1) * 6, sx = ((x + off) % 12), sy = y & 7, id = ((x + off) / 12 | 0) + row * 17;
      let v = 104 + hh(id, row, 1) * 24 + hh(x, y, 2) * 10;
      if (sx === 0 || sy === 0) v = 62; else if (sx === 1 || sy === 1) v -= 10;
      return g(v, [0.98, 1, 1.04]);
    });
    // the square's flags: big grey stones, "The paving was grey."
    makeTex('p179_flag', (x, y) => {
      const bx = x >> 5, by = y >> 5, id = bx + by * 3;
      let v = 122 + hh(id, 4, 3) * 18 + hh(x >> 1, y >> 1, 4) * 8 - 4;
      if ((x & 31) === 0 || (y & 31) === 0) v = 74;
      return g(v, [0.98, 1, 1.03]);
    });
    makeTex('p179_ashlar', (x, y) => {
      const row = y >> 4, off = (row & 1) * 16, bx = ((x + off) >> 5), id = bx + row * 7;
      let v = 112 + hh(id, row, 5) * 20 + hh(x, y, 6) * 9;
      if ((y & 15) === 0 || ((x + off) & 31) === 0) v = 70;
      return g(v, [0.97, 0.99, 1.03]);
    });
    makeTex('p179_chest', (x, y) => {
      const row = y >> 4, off = (row & 1) * 16, bx = ((x + off) >> 5), id = bx + row * 11;
      let v = 92 + hh(id, row, 8) * 16 + hh(x, y, 9) * 8;
      if ((y & 15) === 0 || ((x + off) & 31) === 0) v = 56;
      return g(v, [0.97, 0.99, 1.04]);
    });
    makeTex('p179_lead', (x, y) => { let v = 96 + hh(x >> 3, y, 10) * 10; if ((x & 15) === 0) v = 70; return g(v, [0.95, 0.99, 1.05]); });
    makeTex('p179_old', (x, y) => {   // the Chapel's old stone: bigger blocks, darker, weathered
      const row = y >> 5, off = (row & 1) * 24, bx = ((x + off) / 48 | 0), id = bx + row * 13;
      let v = 90 + hh(id, row, 12) * 22 + hh(x >> 1, y >> 1, 13) * 12 - (hh(x, 0, 14) < 0.2 ? 10 : 0);
      if ((y & 31) === 0 || ((x + off) % 48) === 0) v = 52;
      return g(v, [1.02, 0.99, 0.95]);
    });
    makeTex('p179_nave', (x, y) => {   // the Chapel's inside: dressed ashlar with bevelled joints, lit from above
      const row = y >> 4, off = (row & 1) * 16, bx = ((x + off) >> 5), id = bx + row * 17, jy = y & 15, jx = (x + off) & 31;
      let v = 118 + hh(id, row, 21) * 22 + hh(x >> 1, y >> 1, 22) * 8;
      if (jy === 0 || jx === 0) v = 64; else if (jy === 1 || jx === 1) v += 18; else if (jy === 15 || jx === 31) v -= 22;
      return g(v, [1.03, 0.98, 0.9]);
    });
    makeTex('p179_turf', (x, y) => { const v = hh(x, y, 15), w = hh(x >> 2, y >> 2, 16); return [62 + v * 18 + w * 10, 74 + v * 20 + w * 12, 52 + v * 10]; });
    makeTex('p179_road', (x, y) => { const v = hh(x, y, 17), w = hh(x >> 3, y >> 3, 18); return [104 + v * 20 + w * 10, 96 + v * 18 + w * 8, 84 + v * 14]; });
    makeTex('p179_yard', (x, y) => { const v = hh(x, y, 19); return [96 + v * 22, 96 + v * 22, 98 + v * 20]; });
  }

  // ================================================================================================ MAPS
  const cellCache = {};
  const cellOf = (tex, top, capTex) => { const k = tex + '|' + top + '|' + (capTex || ''); return cellCache[k] || (cellCache[k] = capTex ? { tex, top, capTex } : { tex, top }); };
  function buildCity() {
    const P = plan();
    const m = new GameMap(CITY, TX.city, MW, MH, { outdoor: true, floor: 'p179_sett', floorTextures: ['p179_sett', 'p179_flag', 'p179_turf', 'p179_yard'], fogDist: 64, fogColor: [138, 144, 152], ambient: 0.5, music: 'town', danger: 0, spawn: { x: 3.5, y: CY + 0.5, dir: 0 } });
    // outside the wall: the ground of the low land
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
      if (d > RC + 1.5) { m.setFloor(x, y, 2); continue; }
      if (d >= RC - 1.5) {
        const dy = Math.abs(y + 0.5 - CY);
        if (x < CX && dy <= GATE.half) continue;                                   // the gate's passage
        m.set(x, y, cellOf('p179_ashlar', x < CX && dy <= GATE.tower ? 7.6 : 4.5, 'p179_lead'));
      }
    }
    for (const c of P.chests) for (let y = Math.max(0, c.y0); y <= Math.min(MH - 1, c.y1); y++) for (let x = Math.max(0, c.x0); x <= Math.min(MW - 1, c.x1); x++) m.set(x, y, cellOf('p179_chest', +c.top.toFixed(2), 'p179_chest'));
    for (const b of P.blds) {
      if (b.kind === 'chapel') {
        for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { const lx = x - b.x0, ly = y - b.y0; if (ly < VY1) m.set(x, y, cellOf('p179_old', CZT, 'p179_lead')); else if (Math.hypot(lx + 0.5 - AP.x, ly + 0.5 - AP.y) < AP.r + 0.6) m.set(x, y, cellOf('p179_old', 21, 'p179_lead')); }
        continue;
      }
      for (let y = Math.max(0, b.y0); y <= Math.min(MH - 1, b.y1); y++) for (let x = Math.max(0, b.x0); x <= Math.min(MW - 1, b.x1); x++) m.set(x, y, cellOf('p179_ashlar', b.top, 'p179_lead'));
    }
    // the Chapel's door, on its north side to the close
    m.set(CHAP.x0 + Math.floor(CXM), CHAP.y0, DOOR({ portal: { map: CHAPEL, x: CXM, y: 1.7, dir: Math.PI / 2 }, label: GLASS.door, top: CZT }));
    // the Office's door on the square (the clerk's day) and the Hall's plain door (to Receiving, and no farther)
    m.set(196, 117, DOOR({ label: L.office, p179: 'office' }));
    m.set(215, 100, DOOR({ portal: { map: RECV, x: 11, y: 10.2, dir: -Math.PI / 2 }, label: L.hallDoor }));
    // Registry Square's flags, the Chapel's close and the Choir-Hall precinct in flags too
    for (let y = SQ.y0; y <= SQ.y1; y++) for (let x = SQ.x0; x <= SQ.x1; x++) m.setFloor(x, y, 1);
    for (let y = CLOSE.y0; y <= CLOSE.y1; y++) for (let x = CLOSE.x0; x <= CLOSE.x1; x++) if (!m.get(x, y)) m.setFloor(x, y, 1);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
      if (d < PLAZA + 2) m.setFloor(x, y, 1);
      if (d < HALLR) m.set(x, y, cellOf('p179_ashlar', 20, 'p179_lead'));
    }
    // the giants' plinths
    for (const g of P.giants) for (let y = Math.floor(g.y - 3); y <= Math.floor(g.y + 3); y++) for (let x = Math.floor(g.x - 3); x <= Math.floor(g.x + 3); x++) m.set(x, y, cellOf('p179_chest', 3.2, 'p179_chest'));
    // the Choir-Hall's steps on its west side (B4 P2:3108: "the steps of the Choir-Hall")
    for (let y = CY - 6; y <= CY + 5; y++) for (let x = 0; x < 4; x++) { const cx = Math.floor(CX - HALLR - 4 + x); if (!m.get(cx, y)) m.setLvl(cx, y, 0.3 * (x + 1)); }
    m.baseCount = 0;
    return m;
  }
  // the rise two miles out: the road comes over it and the whole city lies spread below on its plain [PROPOSED height]
  // One smooth hill: flat on top by the waymark, easing down east to the plain (no kink at the crest, no step at the foot), and
  // falling away as gently west and to either side, past the road map's own edges, so the map is not a raised table with
  // cliff sides (their faces, and the heightfield's shadow off them, were the dark wedges either side of the road). The same
  // numbers give the road map's ground and the low land's skirt round it (buildStatic), so the two meet without a seam.
  const RISE = { top: 30, x0: 6, x1: 232, west: 220, side: 210 };
  // east of the crest (just behind the waymark): a short rounded shoulder (6 cells), then a long concave fall that flattens into the plain, so from the
  // waymark the whole slope and the plain below it are in view, lit, down to the walls
  const crestAt = (x) => {
    if (x < 0) return RISE.top * (1 - smoothstep01(0, RISE.west, -x));
    const e = x - RISE.x0; if (e <= 0) return RISE.top;
    const xs = e < 6 ? e * e / 12 : e - 3;
    return RISE.top * Math.pow(Math.max(0, 1 - xs / (RISE.x1 - RISE.x0 - 3)), 1.7);
  };
  const riseLat = (y) => { const d = Math.abs(y - ROAD_H / 2) - ROAD_H / 2; return d <= 0 ? 1 : 1 - smoothstep01(0, RISE.side, d); };
  const riseRoll = (x, y) => { if (x < 0 || x > ROAD_W || y < 0 || y > ROAD_H) return 0; const side = Math.abs(y - ROAD_Y) / (ROAD_H / 2); return (0.6 * Math.sin(x * 0.05 + y * 0.11) + 0.4 * Math.sin(x * 0.021 - y * 0.07)) * Math.sin(Math.PI * Math.min(1, side)) * smoothstep01(14, 40, x) * (1 - smoothstep01(190, ROAD_W, x)); };
  const riseAt = (x, y) => crestAt(x) * riseLat(y) + riseRoll(x, y);   // road-map coordinates, in cells
  const SKIRT = { x0: -RISE.west - 20, x1: ROAD_W, y0: -RISE.side - 16, y1: ROAD_H + 224 };   // road-map coordinates (the skirt grid's own last rows)
  const inSkirt = (wx, wy) => { const x = wx + OFF[ROAD].x, y = wy + OFF[ROAD].y; return x >= SKIRT.x0 && x <= SKIRT.x1 && y >= SKIRT.y0 && y <= SKIRT.y1; };   // world coordinates
  function buildRoad() {
    const m = new GameMap(ROAD, TX.road, ROAD_W, ROAD_H, { outdoor: true, floor: 'p179_turf', floorTextures: ['p179_turf', 'p179_road'], fogDist: 64, fogColor: [138, 144, 152], ambient: 0.5, music: 'town', danger: 0, spawn: { x: 10.5, y: ROAD_Y + 0.5, dir: 0 } });
    // the low land falls gently east from a crest by the waymark: the city lies below in its plain
    const V = m.ensureVerts(), W1 = ROAD_W + 1;
    for (let vy = 0; vy <= ROAD_H; vy++) for (let vx = 0; vx <= ROAD_W; vx++) {
      V[vy * W1 + vx] = riseAt(vx, vy);
    }
    m.syncSlopes(0, 0, ROAD_W - 1, ROAD_H - 1);
    for (let x = 0; x < ROAD_W; x++) for (let y = ROAD_Y - 2; y <= ROAD_Y + 2; y++) m.setFloor(x, y, 1);
    m.baseCount = 0;
    return m;
  }

  // ================================================================================================ THE CHAPEL OF THE ORGANUM
  // Canon gives the name (Book One MS 2345). The owner's ruling (8 Dec): the game's great church of the Pure Note, the oldest
  // building in the city, older than the pipes; its roof all stained glass on ribs of steel and copper (the copper gone green);
  // the glass tells the Church's own story (Series Bible l. 115, 117-122, 179-180), not the truth beneath it. [PROPOSED] look:
  // a hall church of nave and two aisles under one great pointed vault of glass on a lattice of dark steel ribs with green
  // copper bosses, clustered piers and pointed arcades, and an apse at the south end with the choir and the altar; over the
  // altar no cross: the Pure Note's own sign, a single great tuning bar. The inside is its own map, 33 x 36 (the footprint).
  const CW = 33, CH = 36, CZT = 14, VR = 19, VY0 = 1, VY1 = 27, BAYL = 3.25, AP = { x: 16.5, y: 27, r: 8 };
  const CXM = CW / 2, ARC_A = Math.acos((CXM - VR) / VR), ARCH = VR * (Math.PI - ARC_A);   // half the vault's arc, along it
  const VZ = CZT + Math.sqrt(VR * VR - (VR - CXM) * (VR - CXM));                            // the vault's crown
  const PIERX = [8, 25];
  // The panels, north (by the door) to south (by the altar). East: the doctrine in order; west: the eight Spires.
  const GLASS = {
    east: [
      S('The Architects. Two tall figures in white and gold lean down out of a starry sky and pin the round world to eight stone Spires with eight gold nails. The painted scroll at their feet: They made, and they fastened.'),
      S('The Iron Synod. A judge in black with a silver scale, a priest in white and gold and a clerk in grey with a ledger and a key stand before the eight Spires with their hands lifted. The scroll: Stewards of the Spires.'),
      S('Aether-Glass. Out of a Spire\'s crown a sun pours bright crystals like rain, and kneeling people hold up bowls to catch them. Nobody is hurt. The scroll: The surplus of the Light, given freely.'),
      S('Dissonance. A man sings with his mouth wide, and the two notes coming out of him are painted as two red jagged lines; the ground cracks under him and flames lick at his feet. The scroll: The second note is sin.'),
      S('The catechism. A child kneels before a priest who holds an open book. The two scrolls between them can be read from under the glass: What is holiness? One note, held without end. What is sin? The second note.'),
      S('The founding. Men in grey set a great square stone on an empty plain, and behind them the first pipe rises, grey, under its lead cap, with a star over it. The scroll: The Synod at the Organum, in the year nought.'),
      S('The Glass Coronation. A queen sits enthroned with her eyes closed, and in her breast a heart of blue glass shines through her robe; two robed men set the crown on her head and bow. The scroll: The crown restored, about the year 120.'),
      S('The Pure Note. Row on row of singers in white, every mouth open on the same round note, and one gold line runs straight over all their heads from edge to edge of the glass. The scroll: One Note. One Law. One Hand.'),
    ],
    west: [
      S('A Spire of grey stone singing in green and gold: Growth. Vines climb it and wheat bows at its foot, and the glass round it is the green of new leaves.'),
      S('A Spire singing in red and orange: Heat. Flames stand on its crown like a candle\'s, and a forge glows at its foot.'),
      S('A Spire singing in deep amber: Mass. Hills and stones lie heavy round its foot, drawn in thick dark leads.'),
      S('A Spire singing in blue: Time. An hourglass is set in its side, and a ring of stars turns round it.'),
      S('A Spire singing in white and gold: Light. A sun with long straight rays sits on its crown; the glass round it is the palest and brightest in the roof.'),
      S('A Spire singing in green: Velocity. Birds and arrows fly past it in long streaks, all one way.'),
      S('A Spire singing in violet: Memory. Little faces look out of roundels round it, row on row.'),
      S('A Spire singing in grey and violet: Decay. Leaves fall round it and lie at its foot, painted very finely.'),
    ],
    vault: [
      S('Over the first bay, across the whole vault: the Architects, four tall figures in white and gold, lean out of a starry sky over the round green world they have made. The painted scroll at the crown: They made, and they fastened.'),
      S('The second bay: eight Spires in a row across the vault, each with a ring of song over its crown in its law\'s colour, green, red, amber, blue, white, green, violet and grey. The scroll: The Octave: eight Spires, eight laws.'),
      S('The third bay: men in grey raise the first pipes on an empty plain, a great white stone laid at their feet, a star over the tallest pipe. The scroll: The Synod at the Organum.'),
      S('The fourth bay: a judge in black, a priest in white and gold and a clerk in grey stand together before the Spires. The scroll: Stewards of the Spires.'),
      S('The fifth bay: a Justiciar in black holds up a balance with two white pans, and clerks either side of him carry writs as white as the pans. The scroll: The Law given.'),
      S('The sixth bay: a pale sun pours crystals down the crown of the vault, and kneeling people in red, green, amber and blue hold up bowls to catch them. The scroll: The surplus of the Light.'),
      S('The seventh bay: a queen enthroned with a blue glass heart, and eight more crowned figures, one a child, turned toward her from either side of the vault. The scroll: The crown restored.'),
      S('The eighth bay, nearest the altar: a whole choir in white across the vault, every mouth on one note under one gold line, and in the middle a man in brown whose mouth lets out a red jagged second note. The scroll: One Note. One Law. One Hand.'),
    ],
    upper: S('High in the vault the glass is pale grisaille, silver-grey with painted leaves, set with small coloured roundels, and at the crown a band of blue with gold stars.'),
    enter: S('The Chapel of the Organum. Old stone, and over it a whole vault of coloured glass. Look up.'),
    door: S('The door of the Chapel of the Organum'),
    out: S('The door out to the lower town'),
  };

  // ---- painting the glass: sixteen lancets, 160 x 540 each, in an atlas of 8 x 2. The scene is drawn flat; then every colour
  // region is cut into irregular pieces (a Voronoi of the panel), each piece its own streaky glass, the leads following both
  // the shapes and the cuts; then the painted detail (grisaille: faces, folds, foliage, the scroll's letters) goes over it.
  const GW = 160, GH = 540, FRH = 150, ATH = GH * 2 + 8 * FRH;   // the lancets, and the vault's friezes under them
  let glassCanvas = null;
  function paintGlass() {
    if (glassCanvas || typeof document === 'undefined') return glassCanvas;
    const W = GW * 8, H = ATH;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d', { willReadFrequently: true });
    const pv = document.createElement('canvas'); pv.width = W; pv.height = H;
    const p = pv.getContext('2d');   // the painted layer
    const C = { ruby: '#a01822', blue: '#1c3c9a', deep: '#14286e', green: '#2f7a3a', gold: '#e0a82a', white: '#ece6d2', flesh: '#e8c8a8', purple: '#5a2a7a', amber: '#c07a22', grey: '#8a8c90', dgrey: '#5a5c62', black: '#202024', lblue: '#7ab0e0', red: '#d04020', orange: '#f08a20', pale: '#f6eebc', brown: '#6a4224', violet: '#8a4ad0', teal: '#1f6a6a' };
    const T = (n) => n * Math.PI / 180;
    const P = { // the painter's brushes
      fill(c, f) { x.fillStyle = c; x.beginPath(); f(x); x.fill(); },
      paint(w, f, a) { p.strokeStyle = 'rgba(40,22,12,' + (a || 0.85) + ')'; p.lineWidth = w; p.lineCap = 'round'; p.lineJoin = 'round'; p.beginPath(); f(p); p.stroke(); },
      dot(cx, cy, r, a) { p.fillStyle = 'rgba(40,22,12,' + (a || 0.85) + ')'; p.beginPath(); p.arc(cx, cy, r, 0, 7); p.fill(); },
    };
    const rect = (c, x0, y0, w, h) => P.fill(c, (g) => g.rect(x0, y0, w, h));
    const circ = (c, cx, cy, r) => P.fill(c, (g) => g.arc(cx, cy, r, 0, 7));
    const poly = (c, pts) => P.fill(c, (g) => { g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); });
    // a figure: head with painted face, a robe falling in folds, hands; facing slightly left or right
    function figure(cx, top, h, robe, o) {
      o = o || {}; const w = h * 0.3, hr = h * 0.075, hy = top + hr;
      if (o.halo) circ(o.halo, cx, hy, hr * 1.7);
      poly(robe, [[cx - w * 0.28, top + h * 0.17], [cx + w * 0.28, top + h * 0.17], [cx + w * 0.55, top + h], [cx - w * 0.55, top + h]]);
      if (o.mantle) poly(o.mantle, [[cx - w * 0.3, top + h * 0.18], [cx + w * 0.1, top + h * 0.2], [cx - w * 0.15, top + h * 0.75], [cx - w * 0.5, top + h * 0.9]]);
      circ(o.hair || C.brown, cx, hy - hr * 0.15, hr * 1.08); circ(C.flesh, cx + (o.face || 0) * hr * 0.15, hy + hr * 0.12, hr * 0.9);
      if (o.crown) poly(C.gold, [[cx - hr, hy - hr * 0.6], [cx - hr * 0.7, hy - hr * 1.6], [cx - hr * 0.3, hy - hr], [cx, hy - hr * 1.8], [cx + hr * 0.3, hy - hr], [cx + hr * 0.7, hy - hr * 1.6], [cx + hr, hy - hr * 0.6]]);
      // the painted detail: brows, eyes, nose, mouth; the folds of the robe; the hands
      const fx = cx + (o.face || 0) * hr * 0.15, fy = hy + hr * 0.12;
      P.paint(1.2, (g) => { g.moveTo(fx - hr * 0.55, fy - hr * 0.3); g.quadraticCurveTo(fx - hr * 0.3, fy - hr * 0.45, fx - hr * 0.1, fy - hr * 0.3); g.moveTo(fx + hr * 0.1, fy - hr * 0.3); g.quadraticCurveTo(fx + hr * 0.3, fy - hr * 0.45, fx + hr * 0.55, fy - hr * 0.3); g.moveTo(fx, fy - hr * 0.2); g.lineTo(fx - hr * 0.1, fy + hr * 0.25); g.lineTo(fx + hr * 0.08, fy + hr * 0.3); });
      P.dot(fx - hr * 0.32, fy - hr * 0.12, hr * 0.1); P.dot(fx + hr * 0.32, fy - hr * 0.12, hr * 0.1);
      P.paint(1.1, (g) => { if (o.sing) { g.arc(fx, fy + hr * 0.55, hr * 0.17, 0, 7); } else { g.moveTo(fx - hr * 0.22, fy + hr * 0.55); g.lineTo(fx + hr * 0.22, fy + hr * 0.55); } });
      P.paint(1.6, (g) => { for (let k = -2; k <= 2; k++) { g.moveTo(cx + k * w * 0.09, top + h * 0.3); g.quadraticCurveTo(cx + k * w * 0.16 + w * 0.04, top + h * 0.65, cx + k * w * 0.2, top + h * 0.98); } }, 0.6);
      if (o.hands !== false) { circ(C.flesh, cx - w * 0.32, top + h * (o.raise ? 0.18 : 0.45), hr * 0.38); circ(C.flesh, cx + w * 0.32, top + h * (o.raise ? 0.18 : 0.45), hr * 0.38); }
    }
    function spire(cx, base, h, w, c) { poly(c || C.grey, [[cx - w / 2, base], [cx - w * 0.32, base - h * 0.78], [cx, base - h], [cx + w * 0.32, base - h * 0.78], [cx + w / 2, base]]); P.paint(1.2, (g) => { for (let k = 1; k < 8; k++) { const yy = base - h * k / 9, ww = w * (0.5 - 0.18 * k / 9); g.moveTo(cx - ww, yy); g.lineTo(cx + ww, yy); } }, 0.55); }
    // the frame of a lancet: a foliage border on ruby, pearls, a pointed head; the field a blue diaper; a medallion
    function lancet(ox, oy, field, med) {
      rect(C.ruby, ox, oy, GW, GH);
      // the vine of the border, leaves and pearls (painted on the ruby: a green vine is glass of its own)
      for (let j = 0; j < GH; j += 26) { circ(C.green, ox + 9, oy + j + 13, 5); circ(C.green, ox + GW - 9, oy + j + 13, 5); circ(C.white, ox + 9, oy + j, 2.4); circ(C.white, ox + GW - 9, oy + j, 2.4); }
      P.paint(1.4, (g) => { for (const bx of [ox + 9, ox + GW - 9]) { g.moveTo(bx, oy); for (let j = 0; j < GH; j += 13) g.quadraticCurveTo(bx + ((j / 13) & 1 ? 5 : -5), oy + j + 6, bx, oy + j + 13); } }, 0.7);
      // the field inside the border: diaper of small blue lozenges with red at the crossings
      rect(field || C.blue, ox + 18, oy + 18, GW - 36, GH - 36);
      P.paint(1, (g) => { for (let k = -GH; k < GH; k += 18) { g.moveTo(ox + 18, oy + 18 + k); g.lineTo(ox + GW - 18, oy + 18 + k + (GW - 36)); g.moveTo(ox + GW - 18, oy + 18 + k); g.lineTo(ox + 18, oy + 18 + k + (GW - 36)); } }, 0.35);
      // the pointed head of the lancet
      poly(C.deep, [[ox + 18, oy + 18], [ox + GW / 2, oy + 4], [ox + GW - 18, oy + 18], [ox + GW - 18, oy + 60], [ox + GW / 2, oy + 30], [ox + 18, oy + 60]]);
      circ(C.gold, ox + GW / 2, oy + 34, 9); P.paint(1.2, (g) => { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.moveTo(ox + GW / 2 + Math.cos(a) * 3, oy + 34 + Math.sin(a) * 3); g.lineTo(ox + GW / 2 + Math.cos(a) * 8, oy + 34 + Math.sin(a) * 8); } }, 0.6);
      // the medallion: a quatrefoil (or a roundel) with a white pearled rim, its ground ruby or green
      const mx = ox + GW / 2, my = oy + 60 + (GH - 170) / 2, r = (GW - 50) / 2;
      if (med === 'round') { circ(C.white, mx, my, r + 6); circ(field === C.ruby ? C.blue : C.ruby, mx, my, r); }
      else { const lobes = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (const [a, b] of lobes) circ(C.white, mx + a * r * 0.48, my + b * r * 0.48 * 2.2, r * 0.62 + 5); for (const [a, b] of lobes) circ(field === C.ruby ? C.blue : C.ruby, mx + a * r * 0.48, my + b * r * 0.48 * 2.2, r * 0.62); rect(field === C.ruby ? C.blue : C.ruby, mx - r * 0.6, my - r * 1.3, r * 1.2, r * 2.6); }
      return { mx, my, r };
    }
    // a painted scroll (a banderole) with the text in painted letters
    function scroll(ox, oy, lines) {
      const y0 = oy + GH - 66, w = GW - 40;
      P.fill(C.pale, (g) => { g.moveTo(ox + 20, y0); g.bezierCurveTo(ox + 50, y0 - 8, ox + 110, y0 + 8, ox + GW - 20, y0); g.lineTo(ox + GW - 20, y0 + 16 * lines.length + 8); g.bezierCurveTo(ox + 110, y0 + 16 * lines.length + 16, ox + 50, y0 + 16 * lines.length, ox + 20, y0 + 16 * lines.length + 8); g.closePath(); });
      p.fillStyle = 'rgba(40,22,12,0.92)'; p.font = 'italic bold 11px Georgia, serif'; p.textAlign = 'center'; p.textBaseline = 'middle';
      lines.forEach((t, i) => p.fillText(t, ox + GW / 2, y0 + 12 + i * 16, w));
    }
    const SCENES_E = [
      (ox, oy) => { const m = lancet(ox, oy, C.blue); circ(C.lblue, m.mx, m.my + 40, 30); poly(C.green, [[m.mx - 18, m.my + 30], [m.mx + 4, m.my + 22], [m.mx + 16, m.my + 44], [m.mx - 6, m.my + 58]]);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, sx = m.mx + Math.cos(a) * 50, sy = m.my + 40 + Math.sin(a) * 50; spire(sx, sy + 9, 20, 9); P.paint(1.6, (g) => { g.moveTo(m.mx + Math.cos(a) * 30, m.my + 40 + Math.sin(a) * 30); g.lineTo(sx, sy - 5); }, 0.5); circ(C.gold, sx, sy - 6, 2.2); }
        figure(m.mx - 28, m.my - 110, 120, C.white, { halo: C.gold, mantle: C.gold, raise: true, face: 1 }); figure(m.mx + 28, m.my - 110, 120, C.white, { halo: C.gold, mantle: C.gold, raise: true, face: -1 });
        scroll(ox, oy, ['They made,', 'and they fastened.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.ruby, 'round'); for (let i = 0; i < 8; i++) spire(ox + 30 + i * 14, m.my - 20, 50 + (i % 3) * 9, 12);
        figure(m.mx - 34, m.my - 30, 110, C.black, { hair: C.dgrey, face: 1 }); circ(C.white, m.mx - 34, m.my + 30, 7);
        figure(m.mx, m.my - 40, 120, C.white, { halo: C.gold, mantle: C.gold });
        figure(m.mx + 34, m.my - 30, 110, C.dgrey, { face: -1 }); rect(C.amber, m.mx + 40, m.my + 28, 12, 16);
        scroll(ox, oy, ['Stewards of', 'the Spires.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.blue); spire(m.mx, m.my + 20, 150, 30); circ(C.pale, m.mx, m.my - 126, 18);
        for (let i = 0; i < 30; i++) { const px = m.mx - 34 + hh(i, 1, 14) * 68, py = m.my - 100 + hh(i, 2, 14) * 150; poly(i & 1 ? C.lblue : C.pale, [[px, py - 5], [px + 3, py], [px, py + 5], [px - 3, py]]); }
        for (let i = 0; i < 3; i++) { const fx = m.mx - 44 + i * 44; figure(fx, m.my + 30, 70, [C.ruby, C.green, C.purple][i], { raise: true }); P.fill(C.grey, (g) => g.ellipse(fx, m.my + 38, 14, 5, 0, 0, 7)); }
        scroll(ox, oy, ['The surplus of the Light,', 'given freely.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.ruby, 'round'); figure(m.mx - 6, m.my - 90, 170, C.brown, { sing: true, face: 1 });
        for (let k = 0; k < 2; k++) P.fill(C.red, (g) => { let px = m.mx + 6, py = m.my - 62 + k * 16; g.moveTo(px, py); for (let i = 0; i < 6; i++) { px += 8; py += (i & 1 ? -7 : 7); g.lineTo(px, py + 3); } for (let i = 0; i < 6; i++) { px -= 8; py += (i & 1 ? 7 : -7); g.lineTo(px, py); } });
        for (let i = 0; i < 8; i++) poly(i & 1 ? C.orange : C.red, [[m.mx - 60 + i * 15, m.my + 90], [m.mx - 53 + i * 15, m.my + 48 - (i % 3) * 12], [m.mx - 46 + i * 15, m.my + 90]]);
        P.paint(2.6, (g) => { g.moveTo(m.mx - 60, m.my + 70); g.lineTo(m.mx - 20, m.my + 78); g.lineTo(m.mx + 10, m.my + 66); g.lineTo(m.mx + 56, m.my + 80); }, 0.9);
        scroll(ox, oy, ['The second note', 'is sin.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.blue); figure(m.mx + 30, m.my - 80, 170, C.white, { halo: C.gold, mantle: C.gold, face: -1 }); rect(C.ruby, m.mx + 2, m.my - 10, 26, 30); P.paint(1.2, (g) => { g.moveTo(m.mx + 15, m.my - 10); g.lineTo(m.mx + 15, m.my + 20); });
        figure(m.mx - 34, m.my + 10, 80, C.lblue, { face: 1, raise: true });
        P.fill(C.pale, (g) => { g.moveTo(m.mx - 60, m.my - 120); g.bezierCurveTo(m.mx - 20, m.my - 130, m.mx + 20, m.my - 110, m.mx + 60, m.my - 120); g.lineTo(m.mx + 60, m.my - 88); g.bezierCurveTo(m.mx + 20, m.my - 78, m.mx - 20, m.my - 98, m.mx - 60, m.my - 88); g.closePath(); });
        p.fillStyle = 'rgba(40,22,12,0.92)'; p.font = 'italic bold 10px Georgia, serif'; p.textAlign = 'center'; p.fillText('What is holiness?', m.mx, m.my - 111); p.fillText('What is sin?', m.mx, m.my - 97);
        scroll(ox, oy, ['One note, held without end.', 'The second note.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.ruby, 'round'); rect(C.grey, m.mx - 9, m.my - 120, 18, 170); rect(C.dgrey, m.mx - 12, m.my - 130, 24, 12); rect(C.black, m.mx - 3, m.my - 108, 6, 20); circ(C.pale, m.mx + 34, m.my - 130, 7);
        figure(m.mx - 40, m.my - 10, 90, C.dgrey, { face: 1 }); figure(m.mx + 40, m.my - 10, 90, C.dgrey, { face: -1 }); rect(C.white, m.mx - 34, m.my + 80, 68, 18);
        scroll(ox, oy, ['The Synod at the Organum,', 'in the year nought.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.blue); poly(C.gold, [[m.mx - 34, m.my - 40], [m.mx + 34, m.my - 40], [m.mx + 40, m.my + 90], [m.mx - 40, m.my + 90]]);
        figure(m.mx, m.my - 60, 150, C.purple, { crown: true, mantle: C.ruby, hair: C.gold }); circ(C.lblue, m.mx, m.my - 6, 8);
        figure(m.mx - 52, m.my - 30, 100, C.white, { face: 1, raise: true }); figure(m.mx + 52, m.my - 30, 100, C.black, { face: -1, raise: true });
        scroll(ox, oy, ['The crown restored,', 'about the year 120.']); },
      (ox, oy) => { const m = lancet(ox, oy, C.ruby, 'round'); rect(C.gold, ox + 24, m.my - 112, GW - 48, 7);
        for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) figure(ox + 40 + i * 27 + (r & 1) * 8, m.my - 90 + r * 48, 50, C.white, { sing: true, hands: false });
        scroll(ox, oy, ['One Note. One Law.', 'One Hand.']); },
    ];
    const LAW = [[C.green, C.gold], [C.red, C.orange], [C.amber, C.brown], [C.blue, C.lblue], [C.pale, C.gold], [C.green, C.lblue], [C.violet, C.purple], [C.dgrey, C.purple]];
    const NAMES = ['Growth', 'Heat', 'Mass', 'Time', 'Light', 'Velocity', 'Memory', 'Decay'];
    for (let i = 0; i < 8; i++) {
      const ox = i * GW, oy = 0; SCENES_E[i](ox, oy);
      const oy2 = GH, [c0, c1] = LAW[i], m = lancet(ox, oy2, C.deep, i & 1 ? 'round' : 'quatre');
      for (let r = 5; r >= 1; r--) circ(r & 1 ? c0 : c1, m.mx, m.my - 70, r * 11);
      spire(m.mx, m.my + 110, 230, 44);
      const sx = m.mx, sy = m.my;
      if (i === 0) { for (let k = 0; k < 6; k++) poly(C.green, [[sx - 8, sy + k * 22 - 40], [sx - 26, sy + k * 22 - 50], [sx - 10, sy + k * 22 - 32]]); for (let k = 0; k < 5; k++) poly(C.gold, [[m.mx - 50 + k * 22, m.my + 110], [m.mx - 46 + k * 22, m.my + 76], [m.mx - 42 + k * 22, m.my + 110]]); }
      if (i === 1) for (let k = 0; k < 3; k++) poly(k === 1 ? C.pale : C.orange, [[sx - 16 + k * 16, sy - 116], [sx - 8 + k * 16, sy - 150 - (k === 1 ? 10 : 0)], [sx + k * 16, sy - 116]]);
      if (i === 2) for (let k = 0; k < 4; k++) poly(C.brown, [[ox + 20 + k * 32, m.my + 112], [ox + 36 + k * 32, m.my + 80], [ox + 54 + k * 32, m.my + 112]]);
      if (i === 3) { poly(C.pale, [[sx - 12, sy - 14], [sx + 12, sy - 14], [sx, sy], [sx + 12, sy + 14], [sx - 12, sy + 14], [sx, sy]]); for (let k = 0; k < 10; k++) circ(C.gold, sx + Math.cos(k * 0.63) * 40, sy - 70 + Math.sin(k * 0.63) * 40, 2.5); }
      if (i === 4) { circ(C.pale, sx, sy - 160, 18); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; poly(C.gold, [[sx + Math.cos(a) * 20, sy - 160 + Math.sin(a) * 20], [sx + Math.cos(a + 0.12) * 38, sy - 160 + Math.sin(a + 0.12) * 38], [sx + Math.cos(a - 0.12) * 38, sy - 160 + Math.sin(a - 0.12) * 38]]); } }
      if (i === 5) for (let k = 0; k < 5; k++) { const yy = m.my - 110 + k * 36; poly(C.lblue, [[ox + 24, yy], [ox + 56, yy - 3], [ox + 66, yy], [ox + 56, yy + 3]]); poly(C.white, [[ox + GW - 60, yy + 16], [ox + GW - 44, yy + 10], [ox + GW - 30, yy + 16], [ox + GW - 44, yy + 13]]); }
      if (i === 6) for (let k = 0; k < 6; k++) { const fx = ox + 36 + (k % 2) * 88, fy = m.my - 100 + (k >> 1) * 56; circ(C.white, fx, fy, 13); circ(C.flesh, fx, fy, 9); P.dot(fx - 3, fy - 2, 1); P.dot(fx + 3, fy - 2, 1); }
      if (i === 7) for (let k = 0; k < 10; k++) { const lx = ox + 26 + hh(k, 3, 30) * 108, ly = m.my - 120 + k * 22; poly(k & 1 ? C.brown : C.amber, [[lx, ly], [lx + 8, ly + 4], [lx, ly + 8], [lx - 8, ly + 4]]); P.paint(0.8, (g) => { g.moveTo(lx - 7, ly + 4); g.lineTo(lx + 7, ly + 4); }); }
      scroll(ox, oy2, [NAMES[i]]);
    }
    // ---- the vault's eight friezes, one a bay, read from the door to the apse; each runs across the whole vault from the
    // west eave (x 0) over the crown (x 640) to the east eave (x 1280), heads toward the apse (canvas top) [PROPOSED scenes,
    // the Church's own telling: Series Bible l. 115, 117-122, 179-180, 244, 248]
    const FY = GH * 2, FH = FRH;
    const band = (k, field, title) => { const oy = FY + k * FH; rect(C.ruby, 0, oy, W, FH); rect(field, 0, oy + 12, W, FH - 24); P.paint(1, (g) => { for (let i = -FH; i < W; i += 22) { g.moveTo(i, oy + 12); g.lineTo(i + FH - 24, oy + FH - 12); g.moveTo(i + FH - 24, oy + 12); g.lineTo(i, oy + FH - 12); } }, 0.45); for (let i = 0; i < W; i += 24) { circ(i & 16 ? C.gold : C.green, i + 12, oy + 6, 4); circ(i & 16 ? C.green : C.gold, i + 12, oy + FH - 6, 4); }
      for (const tx of [110, 1170]) { P.fill(C.pale, (g) => { g.moveTo(tx - 90, oy + FH - 34); g.lineTo(tx + 90, oy + FH - 34); g.lineTo(tx + 82, oy + FH - 16); g.lineTo(tx - 82, oy + FH - 16); g.closePath(); }); p.fillStyle = 'rgba(40,22,12,0.92)'; p.font = 'italic bold 11px Georgia, serif'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(title, tx, oy + FH - 25, 170); } return oy; };
    const FR = [
      (oy) => { circ(C.lblue, 640, oy + 70, 46); poly(C.green, [[612, oy + 60], [646, oy + 44], [668, oy + 72], [630, oy + 96]]);   // I: the making
        for (const fx of [360, 470, 810, 920]) figure(fx, oy + 18, 106, C.white, { halo: C.gold, mantle: C.gold, raise: true, face: fx < 640 ? 1 : -1 });
        for (let i = 0; i < 16; i++) circ(C.gold, 60 + i * 76 + (i > 7 ? 60 : 0), oy + 30 + (i % 3) * 24, 3); },
      (oy) => { for (let i = 0; i < 8; i++) { const fx = 120 + i * 148 + (i > 3 ? 40 : 0); spire(fx, oy + 124, 100, 26); const c = [C.green, C.red, C.amber, C.blue, C.pale, C.green, C.violet, C.dgrey][i]; for (let r = 1; r <= 3; r++) P.paint(2, (g) => g.arc(fx, oy + 26, r * 9, 0, 7), 0.5); circ(c, fx, oy + 26, 7); } },   // II: the Octave
      (oy) => { rect(C.grey, 600, oy + 18, 30, 108); rect(C.dgrey, 594, oy + 12, 42, 10); rect(C.black, 610, oy + 30, 10, 18); rect(C.grey, 660, oy + 40, 24, 86); rect(C.dgrey, 655, oy + 34, 34, 8);   // III: the founding
        for (const fx of [300, 380, 460, 820, 900, 980]) figure(fx, oy + 40, 86, C.dgrey, { face: fx < 640 ? 1 : -1, raise: fx === 460 || fx === 820 }); rect(C.white, 520, oy + 112, 240, 14); circ(C.pale, 640, oy + 4 + 6, 5); },
      (oy) => { for (let i = 0; i < 8; i++) spire(90 + i * 155 + (i > 3 ? 30 : 0), oy + 124, 70, 18);   // IV: the Synod, stewards
        figure(560, oy + 22, 104, C.black, { face: 1 }); figure(640, oy + 16, 112, C.white, { halo: C.gold, mantle: C.gold }); figure(720, oy + 22, 104, C.dgrey, { face: -1 }); circ(C.white, 560, oy + 70, 6); rect(C.amber, 726, oy + 66, 12, 14); },
      (oy) => { figure(640, oy + 14, 110, C.black, { face: 0, raise: true }); P.paint(2, (g) => { g.moveTo(610, oy + 34); g.lineTo(670, oy + 34); g.moveTo(640, oy + 20); g.lineTo(640, oy + 34); }); circ(C.white, 612, oy + 44, 8); circ(C.white, 668, oy + 44, 8);   // V: the Law given
        for (let i = 0; i < 6; i++) { const fx = i < 3 ? 260 + i * 90 : 840 + (i - 3) * 90; figure(fx, oy + 44, 80, C.purple, { face: i < 3 ? 1 : -1 }); rect(C.pale, fx - 12, oy + 84, 24, 16); }
        for (let i = 0; i < 4; i++) rect(C.pale, 80 + i * 40 + (i > 1 ? 1000 : 0), oy + 40, 26, 40); },
      (oy) => { circ(C.pale, 640, oy + 30, 18); for (let i = 0; i < 30; i++) { const px = 520 + hh(i, 4, 81) * 240, py = oy + 50 + hh(i, 5, 81) * 50; poly(i & 1 ? C.lblue : C.pale, [[px, py - 5], [px + 3, py], [px, py + 5], [px - 3, py]]); }   // VI: the surplus
        for (let i = 0; i < 8; i++) { const fx = i < 4 ? 180 + i * 90 : 840 + (i - 4) * 90; figure(fx, oy + 50, 74, [C.ruby, C.green, C.amber, C.blue][i % 4], { raise: true, face: i < 4 ? 1 : -1 }); P.fill(C.grey, (g) => g.ellipse(fx, oy + 56, 13, 5, 0, 0, 7)); } },
      (oy) => { poly(C.gold, [[600, oy + 50], [680, oy + 50], [686, oy + 128], [594, oy + 128]]); figure(640, oy + 26, 100, C.purple, { crown: true, mantle: C.ruby, hair: C.gold }); circ(C.lblue, 640, oy + 70, 6);   // VII: the Glass Coronation
        for (let i = 0; i < 8; i++) { const fx = i < 4 ? 140 + i * 100 : 840 + (i - 4) * 100; figure(fx, oy + 50, i === 6 ? 56 : 76, [C.purple, C.blue, C.green, C.ruby][i % 4], { crown: true, face: i < 4 ? 1 : -1 }); circ(C.lblue, fx, oy + 50 + 76 * 0.42, 4); } },
      (oy) => { rect(C.gold, 40, oy + 30, W - 80, 6);   // VIII: the Pure Note, and the second note cast out
        for (let i = 0; i < 22; i++) { const fx = 60 + i * 56; if (Math.abs(fx - 640) < 40) continue; figure(fx, oy + 46, 70, C.white, { sing: true, hands: false }); }
        figure(640, oy + 56, 64, C.brown, { sing: true }); P.fill(C.red, (g) => { g.moveTo(652, oy + 70); g.lineTo(676, oy + 62); g.lineTo(662, oy + 76); g.lineTo(690, oy + 70); g.lineTo(664, oy + 84); g.closePath(); }); },
    ];
    const FT = ['They made, and they fastened', 'The Octave: eight Spires, eight laws', 'The Synod at the Organum', 'Stewards of the Spires', 'The Law given', 'The surplus of the Light', 'The crown restored', 'One Note. One Law. One Hand.'];
    const FC = [C.blue, C.deep, C.teal, C.blue, C.deep, C.teal, C.blue, C.deep];
    // the figures are drawn large: each half of a bay's vault carries one great figure lying from the eave to the crown,
    // its head at the crown, the two halves mirrored, and the bay's emblem at the crown between their heads
    const big = (k, oy, left, robe, o) => { for (const c of [x, p]) { c.save(); c.translate(left ? 610 : 670, oy + FH / 2); c.rotate(left ? Math.PI / 2 : -Math.PI / 2); } figure(0, 0, 430, robe, o); x.restore(); p.restore(); };
    const BIG = [
      [C.white, { halo: C.gold, mantle: C.gold, raise: true }, (oy) => { circ(C.lblue, 640, oy + 75, 52); poly(C.green, [[612, oy + 62], [650, oy + 44], [672, oy + 78], [628, oy + 104]]); }],
      [C.grey, null, (oy) => { circ(C.pale, 640, oy + 75, 34); for (let r = 1; r <= 3; r++) P.paint(2.5, (g) => g.arc(640, oy + 75, 34 + r * 12, 0, 7), 0.5); }],
      [C.dgrey, { raise: true }, (oy) => { rect(C.grey, 600, oy + 20, 80, 110); rect(C.dgrey, 594, oy + 14, 92, 12); rect(C.black, 630, oy + 40, 20, 30); }],
      [C.black, { mantle: C.white }, (oy) => { for (let i = 0; i < 3; i++) spire(610 + i * 30, oy + 140, 120, 22); }],
      [C.black, { raise: true }, (oy) => { P.paint(3, (g) => { g.moveTo(590, oy + 50); g.lineTo(690, oy + 50); g.moveTo(640, oy + 20); g.lineTo(640, oy + 120); }); circ(C.white, 596, oy + 70, 16); circ(C.white, 684, oy + 70, 16); }],
      [C.ruby, { raise: true }, (oy) => { circ(C.pale, 640, oy + 75, 40); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; poly(C.lblue, [[640 + Math.cos(a) * 46, oy + 75 + Math.sin(a) * 46], [640 + Math.cos(a + 0.1) * 64, oy + 75 + Math.sin(a + 0.1) * 64], [640 + Math.cos(a - 0.1) * 64, oy + 75 + Math.sin(a - 0.1) * 64]]); } }],
      [C.purple, { crown: true, mantle: C.ruby, hair: C.gold }, (oy) => { poly(C.gold, [[600, oy + 100], [610, oy + 40], [625, oy + 80], [640, oy + 30], [655, oy + 80], [670, oy + 40], [680, oy + 100]]); circ(C.lblue, 640, oy + 112, 10); }],
      [C.white, { sing: true, hands: false }, (oy) => { rect(C.gold, 600, oy + 10, 80, 130); P.paint(2, (g) => { g.moveTo(640, oy + 10); g.lineTo(640, oy + 140); }); }],
    ];
    for (let k = 0; k < 8; k++) {
      const oy = band(k, FC[k], FT[k]), [robe, o, emb] = BIG[k];
      big(k, oy, true, robe, Object.assign({ face: 0 }, o || {})); big(k, oy, false, robe, Object.assign({ face: 0 }, o || {}));
      emb(oy);
      if (k === 7) { for (const c of [x, p]) { c.save(); c.translate(230, oy + FH / 2); c.rotate(Math.PI / 2); } figure(0, 0, 150, C.brown, { sing: true }); x.restore(); p.restore(); }
    }

    // ---- cut the glass: regions by colour, pieces by a jittered Voronoi; leads on both; streaks in every piece
    const img = x.getImageData(0, 0, W, H), d = img.data, out = new Uint8ClampedArray(d.length);
    const CS = 17, gw = Math.ceil(W / CS) + 1, gh = Math.ceil(H / CS) + 1, sx = new Float32Array(gw * gh), sy = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { sx[j * gw + i] = (i + 0.15 + hh(i, j, 51) * 0.7) * CS; sy[j * gw + i] = (j + 0.15 + hh(i, j, 52) * 0.7) * CS; }
    const piece = new Int32Array(W * H);
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const ci = (xx / CS) | 0, cj = (y / CS) | 0; let best = 1e9, bi = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = ci + a, j = cj + b; if (i < 0 || j < 0 || i >= gw || j >= gh) continue; const k = j * gw + i, dx = sx[k] - xx, dy = sy[k] - y, dd = dx * dx + dy * dy; if (dd < best) { best = dd; bi = k; } }
      piece[y * W + xx] = bi;
    }
    const col = (o) => (d[o] << 16) | (d[o + 1] << 8) | d[o + 2];
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const i = y * W + xx, o = i * 4, c = col(o), pc = piece[i];
      let lead = false;
      if (xx > 0 && y > 0) { const cl = col(o - 4), cu = col(o - W * 4); const diff = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255)) > 40; if (diff(c, cl) || diff(c, cu)) lead = true; else if ((pc !== piece[i - 1] || pc !== piece[i - W]) && hh(pc, piece[i - 1] + piece[i - W], 53) < 0.85) lead = true; }
      if (lead) { out[o] = 18; out[o + 1] = 16; out[o + 2] = 18; out[o + 3] = 255; continue; }
      // the glass of this piece: its own shade and tint, streaks across it, seeds and bubbles
      const k1 = hh(pc, c & 4095, 54), ang = hh(pc, 1, 55) * 3.1, st = Math.sin((xx * Math.cos(ang) + y * Math.sin(ang)) * 0.55 + k1 * 20) * 0.5 + 0.5;
      const sh = 0.78 + 0.38 * k1 + 0.12 * (st - 0.5) + (hh(xx, y, 56) - 0.5) * 0.06, tint = (hh(pc, 2, 57) - 0.5) * 18;
      out[o] = clamp(d[o] * sh + tint, 0, 255); out[o + 1] = clamp(d[o + 1] * sh, 0, 255); out[o + 2] = clamp(d[o + 2] * sh - tint, 0, 255); out[o + 3] = 255;
    }
    // thicken the leads by one pixel
    const o2 = new Uint8ClampedArray(out);
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) { const o = (y * W + xx) * 4; if (out[o + 4] === 18 && out[o + 5] === 16 || out[o + W * 4] === 18 && out[o + W * 4 + 1] === 16) { o2[o] = 18; o2[o + 1] = 16; o2[o + 2] = 18; } }
    x.putImageData(new ImageData(o2, W, H), 0, 0);
    // the painted layer over the glass, then the panel's outer lead
    x.globalCompositeOperation = 'multiply'; x.drawImage(pv, 0, 0); x.globalCompositeOperation = 'source-over';
    x.strokeStyle = '#121012'; x.lineWidth = 4; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) x.strokeRect(i * GW + 2, j * GH + 2, GW - 4, GH - 4);
    glassCanvas = cv;
    return cv;
  }
  // ---- the apse's mural [PROPOSED subject, the Church's own telling]: from the statue at its centre the light of the
  // Pure Note radiates in gold over the whole wall; round it the eight Spires, each singing its law as a ray of colour
  // that runs in to the statue; below, rank on rank of choristers in unison, every mouth open on one note; the Synod as
  // steward at either hand; the nine crowned of the Glass Coronation kneeling at the edges; over it all, in the half-dome,
  // stars and the words ONE NOTE · ONE LAW · ONE HAND. 1600 x 1000; u 0 is the apse's east end, the canvas's foot z 0.
  const MURAL = {
    statue: S('The statue at the centre of the apse: one of the celestial Architects, robed to the feet, the hood empty where a face would be, holding a gilded Spire point-down before its breast as though pinning it to the world. Everything painted on the wall runs to it.'),
    spires: S('Round the statue, painted on the curve of the wall, the eight Spires on their clouds, each singing its law as a ray of colour, green, red, amber, blue, white, green, violet and grey, and every ray runs in to the Architect\'s hands.'),
    choir: S('Low across the wall, rank on rank of choristers in white, hundreds of small painted faces, every mouth open on the same round note; a gold line runs over all their heads to the statue\'s feet.'),
    synod: S('At either hand of the statue, larger than the choristers: a judge in black with a silver scale, a patriarch in white and gold with his hands lifted, a registrar in grey with a ledger. Stewards, the painter has made them, standing in the light that comes from the Architect.'),
    crowned: S('At the two ends of the wall, nine crowned figures kneel facing the centre, each with a small heart of blue glass painted shining in the breast. One of them is a child.'),
    dome: S('Over the mural the half-dome is painted night-blue and set with gold stars, and round its foot, in letters as tall as a man: ONE NOTE · ONE LAW · ONE HAND.'),
  };
  let muralCanvas = null;
  function paintMural() {
    if (muralCanvas || typeof document === 'undefined') return muralCanvas;
    const W = 1600, H = 1000, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), VW = 0.68, zy = (z) => H * (1 - z / 21 * VW);
    const cx = W / 2, cy = zy(8.4);
    // the ground: night-blue in the dome, warm ochre at the foot
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1a4a'); g.addColorStop(0.3, '#1c2a66'); g.addColorStop(0.36, '#6a5a3a'); g.addColorStop(1, '#8a6a3a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const sx = hh(i, 1, 71) * W, sy = hh(i, 2, 71) * H * 0.3; x.fillStyle = '#f0d070'; x.beginPath(); x.arc(sx, sy, 1.5 + hh(i, 3, 71) * 2.5, 0, 7); x.fill(); }
    // the radiance, and its rays to every edge
    g = x.createRadialGradient(cx, cy, 20, cx, cy, 700); g.addColorStop(0, 'rgba(220,170,80,0.75)'); g.addColorStop(0.18, 'rgba(200,150,70,0.6)'); g.addColorStop(0.5, 'rgba(210,150,60,0.55)'); g.addColorStop(1, 'rgba(160,100,40,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, w = i & 1 ? 0.012 : 0.022; x.fillStyle = i & 1 ? 'rgba(255,240,180,0.22)' : 'rgba(240,190,90,0.28)'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - w) * 1800, cy + Math.sin(a - w) * 1800); x.lineTo(cx + Math.cos(a + w) * 1800, cy + Math.sin(a + w) * 1800); x.closePath(); x.fill(); }
    x.fillStyle = '#f0c050'; x.beginPath(); x.ellipse(cx, zy(8.6), 132, 246, 0, 0, 7); x.fill();
    g = x.createRadialGradient(cx, zy(8.6), 30, cx, zy(8.6), 240); g.addColorStop(0, '#2a4aa8'); g.addColorStop(1, '#0c1650'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, zy(8.6), 120, 232, 0, 0, 7); x.fill();
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; x.fillStyle = '#f4d878'; x.beginPath(); x.arc(cx + Math.cos(a) * 126, zy(8.6) + Math.sin(a) * 239, 4, 0, 7); x.fill(); }
    // the eight Spires on their clouds, each singing its law in a ray of colour to the centre
    const LAWC = ['#5ab04a', '#e04a24', '#c07a22', '#3a6ad8', '#fff2c0', '#30c070', '#9a5ae0', '#7a7488'];
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8, sxp = 70 + t * (W - 140), syp = zy(15.5) - Math.sin(t * Math.PI) * 160;
      x.fillStyle = LAWC[i].replace('#', '') && 'rgba(' + parseInt(LAWC[i].slice(1, 3), 16) + ',' + parseInt(LAWC[i].slice(3, 5), 16) + ',' + parseInt(LAWC[i].slice(5, 7), 16) + ',0.42)';
      x.beginPath(); x.moveTo(sxp - 10, syp - 110); x.lineTo(sxp + 10, syp - 110); x.lineTo(cx + 18, cy - 20); x.lineTo(cx - 18, cy - 20); x.closePath(); x.fill();
      for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(236,232,224,0.9)'; x.beginPath(); x.ellipse(sxp - 40 + k * 20, syp + 10 + (k % 2) * 6, 30, 16, 0, 0, 7); x.fill(); }
      g = x.createLinearGradient(sxp - 24, 0, sxp + 24, 0); g.addColorStop(0, '#6a6a72'); g.addColorStop(0.5, '#b8b6b8'); g.addColorStop(1, '#5a5a62'); x.fillStyle = g;
      x.beginPath(); x.moveTo(sxp - 26, syp); x.lineTo(sxp - 14, syp - 100); x.lineTo(sxp, syp - 130); x.lineTo(sxp + 14, syp - 100); x.lineTo(sxp + 26, syp); x.closePath(); x.fill();
      x.strokeStyle = LAWC[i]; x.lineWidth = 3; for (let r = 1; r <= 3; r++) { x.beginPath(); x.arc(sxp, syp - 130, r * 14, 0, 7); x.stroke(); }
    }
    // the words round the foot of the half-dome
    x.fillStyle = '#7a1418'; x.fillRect(0, zy(21) - 34, W, 44); x.fillStyle = '#f2d070'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('ONE NOTE  ·  ONE LAW  ·  ONE HAND', W / 2, zy(21) - 12);
    // a painted figure (fresco): robe, head, a round singing mouth if asked
    const fig = (fx, fy, h, robe, o) => { o = o || {}; const w = h * 0.34; x.fillStyle = robe; x.beginPath(); x.moveTo(fx - w * 0.3, fy - h * 0.8); x.lineTo(fx + w * 0.3, fy - h * 0.8); x.lineTo(fx + w * 0.55, fy); x.lineTo(fx - w * 0.55, fy); x.closePath(); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(fx + w * 0.05, fy - h * 0.75, w * 0.06, h * 0.72);
      if (o.halo) { x.fillStyle = '#f4d060'; x.beginPath(); x.arc(fx, fy - h * 0.88, h * 0.13, 0, 7); x.fill(); }
      x.fillStyle = '#e8c8a8'; x.beginPath(); x.arc(fx, fy - h * 0.88, h * 0.09, 0, 7); x.fill();
      if (o.crown) { x.fillStyle = '#f0c040'; x.fillRect(fx - h * 0.09, fy - h * 1.0, h * 0.18, h * 0.05); }
      if (o.sing) { x.fillStyle = '#3a1a10'; x.beginPath(); x.arc(fx, fy - h * 0.85, h * 0.025, 0, 7); x.fill(); }
      if (o.heart) { x.fillStyle = '#6ad0ff'; x.beginPath(); x.arc(fx, fy - h * 0.58, h * 0.05, 0, 7); x.fill(); } };
    // the choristers in their ranks across the foot of the wall, a gold note-line over them to the statue
    for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) { const fx = 30 + i * 34 + (r & 1) * 17, fy = H - 12 - r * 46; if (Math.abs(fx - cx) < 110 + r * 10) continue; fig(fx, fy, 52, r & 1 ? '#f4f0e6' : '#e8e2d2', { sing: true }); }
    x.strokeStyle = '#f4c840'; x.lineWidth = 5; x.beginPath(); x.moveTo(20, H - 196); x.quadraticCurveTo(cx * 0.6, H - 230, cx - 40, zy(3.6)); x.moveTo(W - 20, H - 196); x.quadraticCurveTo(W - cx * 0.6, H - 230, cx + 40, zy(3.6)); x.stroke();
    // the Synod as steward at either hand of the statue, large
    fig(cx - 250, zy(1.0), 300, '#16161c'); x.fillStyle = '#d8d8e0'; x.fillRect(cx - 300, zy(5.2), 100, 6); fig(cx - 160, zy(1.6), 280, '#8a8c92');
    fig(cx + 220, zy(1.0), 310, '#d8ccaa', { halo: true }); x.fillStyle = '#e0b040'; x.fillRect(cx + 170, zy(6.2), 100, 14);
    // the nine crowned of the Glass Coronation kneeling at the edges, facing the centre
    for (let i = 0; i < 9; i++) { const left = i < 4, k = left ? i : i - 4, fx = left ? 60 + k * 58 : W - 60 - k * 58, fy = zy(3.4) + (k % 2) * 20; fig(fx, fy, i === 6 ? 120 : 160, ['#5a2a7a', '#7a1a24', '#1a3a7a', '#2a5a3a'][i % 4], { crown: true, heart: true }); }
    // fresco grain and a soft age to it
    const id = x.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const p = i >> 2, n = (hh(p % W >> 1, (p / W | 0) >> 1, 72) - 0.5) * 18; d[i] = clamp(d[i] + n, 0, 255); d[i + 1] = clamp(d[i + 1] + n, 0, 255); d[i + 2] = clamp(d[i + 2] + n * 0.8, 0, 255); }
    x.putImageData(id, 0, 0);
    muralCanvas = cv; return cv;
  }
  function apseAt() {
    if (!hasG() || G.mapId !== CHAPEL) return null;
    const c = Engine.cam, ang = (typeof R3D !== 'undefined' && R3D.camera && R3D.mode && R3D.mode() !== 'off') ? R3D.camera.angle() : Math.atan((c.pitch || 0) / 242.42);
    const dx = Math.cos(c.dir), dy = Math.sin(c.dir), R = AP.r - 1.2, ox = c.x - AP.x, oy = c.y - AP.y;
    const b = ox * dx + oy * dy, cc = ox * ox + oy * oy - R * R, disc = b * b - cc; if (disc < 0) return null;
    const t = -b + Math.sqrt(disc); if (t < 0) return null;
    const hx = c.x + dx * t, hy = c.y + dy * t, hz = c.z + Math.tan(ang) * t; if (hy < AP.y) return null;
    const u = Math.atan2(hy - AP.y, hx - AP.x) / Math.PI;
    if (Math.abs(u - 0.5) < 0.09 && hz > 2 && hz < 14) return MURAL.statue;
    if (hz > 21) return MURAL.dome; if (hz > 11) return MURAL.spires;
    if (u < 0.2 || u > 0.8) return MURAL.crowned; if (Math.abs(u - 0.5) < 0.24 && hz > 1.5) return MURAL.synod;
    return MURAL.choir;
  }
  // GLSL: the glass of the vault at (side 0 west / 1 east, u along the nave, v along the vault's arc from its springing)
  const GLASS_GLSL = `
uniform sampler2D uO179Glass;
uniform sampler2D uO179Mural;
vec3 o179Glass(float side, float u, float v, float sl) {
  float bayF = (u - ${VY0.toFixed(2)}) / ${BAYL.toFixed(2)}; float bay = floor(bayF); float fu = fract(bayF);
  const float LH = ${(GH * 2 / ATH).toFixed(5)}, RH = ${(FRH / ATH).toFixed(5)};
  if (bay >= 0.0 && bay < 8.0 && v > 1.4 && v < 12.4) {
    vec2 uv = vec2((bay + (side > 0.5 ? fu : 1.0 - fu)) / 8.0, 1.0 - LH + LH * ((side > 0.5 ? 0.5 : 0.0) + ((v - 1.4) / 11.0) * 0.5));
    return min(texture(uO179Glass, uv).rgb, vec3(0.8, 0.74, 0.6));
  }
  if (bay >= 0.0 && bay < 8.0 && v > 13.1) {
    // the frieze of this bay, across the vault from the west eave over the crown to the east eave
    float xf = side < 0.5 ? 1.0 - (v - 13.1) / (sl - 13.1) * 0.5 : (v - 13.1) / (sl - 13.1) * 0.5;
    float top = 1.0 - LH - bay * RH;
    vec3 g = texture(uO179Glass, vec2(xf, top - RH + fu * RH)).rgb; float l = dot(g, vec3(0.3, 0.59, 0.11));
    return l > 0.7 ? mix(g, vec3(0.78, 0.72, 0.58), 0.6) * (0.85 + 0.15 * o179n(vec2(u, v) * 7.0)) : g;
  }
  vec3 c = vec3(0.6, 0.1, 0.12);
  vec2 f = fract(vec2(u, v) * vec2(2.6, 2.4)); if (f.x < 0.06 || f.y < 0.06) c = vec3(0.03);
  return c;
}`;
  // the inside map: the outer walls, the aisles' piers, the apse at the south end, the step up to the choir
  const inApse = (x, y) => y >= VY1 && Math.hypot((x + 0.5 - AP.x) * 1.0, (y + 0.5 - AP.y)) < AP.r - 0.4 && Math.abs(x + 0.5 - AP.x) < AP.r - 0.4;
  function buildChapel() {
    const m = new GameMap(CHAPEL, TX.chapel, CW, CH, { outdoor: false, floor: 'p179_flag', fogDist: 60, fogColor: [34, 32, 36], ambient: 0.55, music: 'inside', danger: 0, spawn: { x: CXM, y: 1.8, dir: Math.PI / 2 } });
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const edge = x === 0 || y === 0 || x === CW - 1 || (y >= VY1 && !inApse(x, y)) || y === CH - 1;
      if (edge) m.set(x, y, cellOf('p179_nave', y >= VY1 ? 18 : CZT, 'p179_lead'));
    }
    for (const px of PIERX) for (let y = VY0 + BAYL; y < VY1 - 0.1; y += BAYL) m.set(px, Math.floor(y), cellOf('p179_old', 15, 'p179_old'));
    m.set(Math.floor(CXM), 0, DOOR({ portal: { map: CITY, x: CHAP.x0 + CXM, y: CHAP.y0 - 1.3, dir: -Math.PI / 2 }, label: GLASS.out, top: CZT }));
    for (let y = VY1 - 4; y < CH; y++) for (let x = 0; x < CW; x++) if (!m.get(x, y) && (y >= VY1 || Math.abs(x + 0.5 - AP.x) < AP.r)) m.setLvl(x, y, y >= VY1 + 1 ? 0.6 : 0.3);
    m.bright = true;   // lit by the glass all day (js/light21.js: a place lit by its own light is never dark)
    m.baseCount = 0;
    return m;
  }
  // the vault's surface: (side, s 0..1 from the springing to the crown) -> [x, z]
  function vaultAt(side, s) { const a = Math.PI - s * (Math.PI - ARC_A); const x = VR + VR * Math.cos(a), z = CZT + VR * Math.sin(a); return side ? [CW - x, z] : [x, z]; }
  // the great vault of glass and its lattice of ribs; from inside (the Chapel's map) or outside (the city, offset ox, oy)
  function chapelVault(M, ox, oy, inside) {
    const N = 14, s = inside ? -1 : 1, Pg = (side) => [0, MAT.glass, side, -1], Q = [0, 0, 1, ARCH];
    for (const side of [0, 1]) for (let i = 0; i < N; i++) {
      const [xa, za] = vaultAt(side, i / N), [xb, zb] = vaultAt(side, (i + 1) / N), va = ARCH * i / N, vb = ARCH * (i + 1) / N;
      const n = nrm3([(side ? 1 : -1) * (zb - za) * s * (side ? -1 : 1) * -1 * (side ? -1 : 1), 0, 0]); void n;
      const mx = (xa + xb) / 2 - (side ? CW - VR : VR), mz = (za + zb) / 2 - CZT, nn = nrm3([mx * s, 0, mz * s]);
      M.quad([ox + xa, oy + VY0, za], [ox + xa, oy + VY1, za], [ox + xb, oy + VY1, zb], [ox + xb, oy + VY0, zb], nn, [[VY0, va], [VY1, va], [VY1, vb], [VY0, vb]], Pg(side), Q);
    }
    // the ribs: transverse at every bay, diagonals across each bay, purlins along the vault; dark steel, a hair inside
    const Pr = [0, MAT.iron, 0, -1], Pc = [0, MAT.copper, 0, -1], Qr = [0, 0, 1, 0], off = inside ? 0.12 : -0.06;
    const pt = (side, t, y, o) => { const [xx, zz] = vaultAt(side, t), cx = side ? CW - VR : VR, l = Math.hypot(xx - cx, zz - CZT); return [ox + xx - (xx - cx) / l * o, oy + y, zz - (zz - CZT) / l * o]; };
    const strip = (A, B, w, P) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], side = nrm3(cross(d, [0, 0, 1])); const sx2 = Math.abs(d[1]) > 0.5 ? [w, 0, 0] : [0, w, 0]; void side; M.quad([A[0] - sx2[0], A[1] - sx2[1], A[2]], [A[0] + sx2[0], A[1] + sx2[1], A[2]], [B[0] + sx2[0], B[1] + sx2[1], B[2]], [B[0] - sx2[0], B[1] - sx2[1], B[2]], [0, 0, -s], [[0, 0], [1, 0], [1, 1], [0, 1]], P, Qr); };
    const K = 12;
    for (let y = VY0; y <= VY1 + 0.01; y += BAYL) for (const side of [0, 1]) for (let i = 0; i < K; i++) strip(pt(side, i / K, y, off), pt(side, (i + 1) / K, y, off), 0.13, Pr);
    for (let y = VY0; y < VY1 - 0.01; y += BAYL) for (const side of [0, 1]) for (const dir of [1, -1]) for (let i = 0; i < K; i++) {
      const t0 = i / K, t1 = (i + 1) / K, ya = dir > 0 ? y + BAYL * 0.5 * t0 : y + BAYL - BAYL * 0.5 * t0, yb = dir > 0 ? y + BAYL * 0.5 * t1 : y + BAYL - BAYL * 0.5 * t1;
      const A = pt(side, t0, ya, off), B = pt(side, t1, yb, off); M.quad([A[0], A[1] - 0.06, A[2]], [A[0], A[1] + 0.06, A[2]], [B[0], B[1] + 0.06, B[2]], [B[0], B[1] - 0.06, B[2]], [0, 0, -s], [[0, 0], [1, 0], [1, 1], [0, 1]], Pr, Qr);
    }
    for (const t of [1.4 / ARCH, 12.4 / ARCH, 0.75, 1]) for (const side of [0, 1]) { const A = pt(side, t, VY0, off), B = pt(side, t, VY1, off); M.quad([A[0], A[1], A[2] - 0.08], [B[0], B[1], B[2] - 0.08], [B[0], B[1], B[2] + 0.08], [A[0], A[1], A[2] + 0.08], [0, 0, -s], [[0, 0], [1, 0], [1, 1], [0, 1]], Pr, Qr); }
    // green copper bosses where the ribs cross: at the crown of every bay line and mid-bay, and on the purlins
    for (let y = VY0; y <= VY1 + 0.01; y += BAYL / 2) for (const side of [0, 1]) for (const t of [1, 0.75, 12.4 / ARCH]) {
      const c = pt(side, t, y, off + (inside ? 0.04 : -0.04)), r = 0.28;
      for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU, a1 = (k + 1) / 8 * TAU; M.tri([c[0], c[1], c[2]], [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r, c[2]], [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r, c[2]], [0, 0, -s], [0, 0], [1, 0], [0, 1], Pc, Qr); }
    }
  }
  // the end walls following the vault's section (north, over the door; south, over the chancel arch)
  function vaultEnds(M, ox, oy, inside) {
    const Pm = [0, MAT.old, 0.2, -1], Q = [0, 0, 4, VZ + 1], N = 14;
    for (const [y, ny] of [[VY0 - (inside ? 0 : 1), inside ? 1 : -1], [VY1, inside ? -1 : 1]]) for (const side of [0, 1]) for (let i = 0; i < N; i++) {
      const [xa, za] = vaultAt(side, i / N), [xb, zb] = vaultAt(side, (i + 1) / N);
      // south end, inside: the chancel arch is open below z 21 between the aisles' piers
      const lo = (y === VY1 && inside) ? (Math.abs((xa + xb) / 2 - AP.x) < AP.r ? 21 : CZT) : CZT;
      if (Math.min(za, zb) <= lo) { M.quad([ox + xa, oy + y, lo], [ox + xb, oy + y, lo], [ox + xb, oy + y, Math.max(lo, zb)], [ox + xa, oy + y, Math.max(lo, za)], [0, ny, 0], [[xa, lo], [xb, lo], [xb, zb], [xa, za]], Pm, Q); continue; }
      M.quad([ox + xa, oy + y, lo], [ox + xb, oy + y, lo], [ox + xb, oy + y, zb], [ox + xa, oy + y, za], [0, ny, 0], [[xa, lo], [xb, lo], [xb, zb], [xa, za]], Pm, Q);
    }
  }
  function chapelInside(M) {
    chapelVault(M, 0, 0, true); vaultEnds(M, 0, 0, true);
    const Po = (k) => [0, MAT.old, 0.3 + k * 0.01, -1], Q = [0, 0, 4, 30];
    // the outer walls inside above the cells' tops, to the springing: nothing (the cells reach 14); a moulded string-course
    for (const x of [1, CW - 1]) { boxSolid(M, x - 0.25, VY0, x + 0.25, VY1, CZT - 0.45, CZT, Po(0), Q); boxSolid(M, x - 0.35, VY0, x + 0.35, VY1, 6.8, 7.1, Po(9), Q); }
    // the aisles' walls: a blind arcade of shafts and pointed heads at every bay
    for (const [x, sx] of [[1, 1], [CW - 1, -1]]) for (let y = VY0; y < VY1 - 0.1; y += BAYL / 2) { shaft(M, x + sx * 0.15, y + 0.2, 0.13, 0, 6.8, Po(10), Q); boxSolid(M, x + (sx > 0 ? 0 : -0.3), y + 0.05, x + (sx > 0 ? 0.3 : 0), y + 0.35, 6.4, 6.8, Po(11), Q); }
    // clustered piers: a square core and four round shafts, with capitals, at every bay of the arcades
    for (const px of PIERX) for (let y = VY0 + BAYL; y < VY1 - 0.1; y += BAYL) {
      const cx = px + 0.5, cy = Math.floor(y) + 0.5;
      boxSolid(M, cx - 0.62, cy - 0.62, cx + 0.62, cy + 0.62, 0, 15, Po(1), Q);
      for (const [dx, dy] of [[0.62, 0], [-0.62, 0], [0, 0.62], [0, -0.62]]) shaft(M, cx + dx, cy + dy, 0.28, 0, 15.2, Po(2), Q);
      boxSolid(M, cx - 0.98, cy - 0.98, cx + 0.98, cy + 0.98, 10.2, 10.6, Po(3), Q);
      // the carved capital: an astragal, a bell of leaves (stepped), the abacus
      boxSolid(M, cx - 0.78, cy - 0.78, cx + 0.78, cy + 0.78, 9.45, 9.6, Po(6), Q); boxSolid(M, cx - 0.84, cy - 0.84, cx + 0.84, cy + 0.84, 9.6, 9.85, Po(7), Q); boxSolid(M, cx - 0.92, cy - 0.92, cx + 0.92, cy + 0.92, 9.85, 10.2, Po(8), Q);
      for (const [dx, dy] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) boxSolid(M, cx + dx - 0.14, cy + dy - 0.14, cx + dx + 0.14, cy + dy + 0.14, 9.55, 10.15, [0, MAT.marble, 0.3, -1], Q);
      boxSolid(M, cx - 0.9, cy - 0.9, cx + 0.9, cy + 0.9, 0, 0.5, Po(3), Q);
    }
    // the arcades: pointed arches between the piers, the wall above them to 15.6, both faces and the soffits
    for (const px of PIERX) for (let y = VY0; y < VY1 - 0.1; y += BAYL) {
      const ya = y + (y === VY0 ? 0 : 0.62) + 0.01, yb = y + BAYL - 0.62, span = yb - ya, n = 12;
      if (y + BAYL > VY1 + 0.01) continue;
      const zs = (t) => { const u = Math.abs(t - 0.5) * 2; return 10.6 + 3.4 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.15 * u); };
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, y0 = ya + span * t0, y1 = ya + span * t1, z0 = zs(t0), z1 = zs(t1);
        for (const [x, nx] of [[px + 0.1, -1], [px + 0.9, 1]]) M.quad([x, y0, z0], [x, y1, z1], [x, y1, 15.6], [x, y0, 15.6], [nx, 0, 0], [[y0, z0], [y1, z1], [y1, 15.6], [y0, 15.6]], Po(4), Q);
        M.quad([px + 0.1, y0, z0], [px + 0.9, y0, z0], [px + 0.9, y1, z1], [px + 0.1, y1, z1], [0, 0, -1], [[0, y0], [1, y0], [1, y1], [0, y1]], Po(4), Q);
      }
      boxSolid(M, px + 0.05, ya - 0.7, px + 0.95, yb + 0.7, 15.6, 15.9, Po(5), Q);
    }
    // pews: two blocks down the nave, oak, with ends; aisles left open for the people's processions
    const Pw = [0, MAT.wood, 0.5, -1], Qw = [0, 0, 1, 0];
    for (let r = 0; r < 12; r++) for (const [xa, xb] of [[10.2, 15.6], [17.4, 22.8]]) {
      const y = 4.2 + r * 1.5, Pt = [0, MAT.wood, 0.75, -1];
      boxSolid(M, xa, y + 0.05, xb, y + 0.48, 0.25, 0.29, Pt, Qw);                       // the seat, a plank at a sitter's knee
      boxSolid(M, xa, y + 0.07, xb, y + 0.11, 0.38, 0.47, Pw, Qw);                       // the back: a rail and a top rail,
      boxSolid(M, xa, y + 0.06, xb, y + 0.12, 0.5, 0.56, Pt, Qw);                        // open below the seat
      for (let i = 0; i <= 4; i++) { const xx = xa + (xb - xa) * i / 4; boxSolid(M, xx - 0.025, y + 0.07, xx + 0.025, y + 0.11, 0.29, 0.5, Pw, Qw); }
      boxSolid(M, xa, y + 0.92, xb, y + 0.98, 0.07, 0.11, Pw, Qw);                       // the kneeler in front
      for (const xe of [xa - 0.06, xb]) { boxSolid(M, xe, y, xe + 0.06, y + 0.55, 0, 0.6, Pw, Qw); boxSolid(M, xe - 0.01, y + 0.02, xe + 0.07, y + 0.14, 0.6, 0.72, Pt, Qw); boxSolid(M, xe, y + 0.0, xe + 0.06, y + 0.06, 0.72, 0.78, Pt, Qw); }   // carved ends, the poppy-head
    }
    // the choir: stalls facing each other on the step before the apse
    for (const [xa, xb] of [[9.4, 10.4], [22.6, 23.6]]) { boxSolid(M, xa, 23.2, xb, 27.4, 0.3, 0.78, Pw, Qw); boxSolid(M, xa < 12 ? xa - 0.15 : xb, 23.2, xa < 12 ? xa : xb + 0.15, 27.4, 0.3, 2.2, Pw, Qw); }
    // the apse (the owner, 8 Dec: "a massive mural that point to the epitome of the religious order ... a large statue
    // attached to the wall in the very center with the mural point to and radiating off of it"): the whole curved wall and
    // the half-dome are one painted mural [PROPOSED: its subject, the Church's own telling]; at its centre on a corbel the
    // statue of a celestial Architect, robed and faceless, holding a gilded Spire point-down as though pinning it to the world
    const nA = 12, R = AP.r - 1.2, PM = (z) => [0, MAT.mural, 0, -1], QM = [0, 0, 1, 0], VW = 0.68;
    for (let k = 0; k < nA; k++) {
      const a0 = k / nA * Math.PI, a1 = (k + 1) / nA * Math.PI, u0 = k / nA, u1 = (k + 1) / nA;
      const A = [AP.x + Math.cos(a0) * R, AP.y + Math.sin(a0) * R], B = [AP.x + Math.cos(a1) * R, AP.y + Math.sin(a1) * R], nn = [-Math.cos((a0 + a1) / 2), -Math.sin((a0 + a1) / 2), 0];
      M.quad([A[0], A[1], 0], [B[0], B[1], 0], [B[0], B[1], 21], [A[0], A[1], 21], nn, [[u0, 0], [u1, 0], [u1, VW], [u0, VW]], PM(), QM);
      for (let j = 0; j < 6; j++) {
        const e0 = j / 6 * Math.PI / 2, e1 = (j + 1) / 6 * Math.PI / 2, r0 = R * Math.cos(e0), r1 = R * Math.cos(e1), z0 = 21 + R * 0.7 * Math.sin(e0), z1 = 21 + R * 0.7 * Math.sin(e1), v0 = VW + (1 - VW) * j / 6, v1 = VW + (1 - VW) * (j + 1) / 6;
        M.quad([AP.x + Math.cos(a0) * r0, AP.y + Math.sin(a0) * r0, z0], [AP.x + Math.cos(a1) * r0, AP.y + Math.sin(a1) * r0, z0], [AP.x + Math.cos(a1) * r1, AP.y + Math.sin(a1) * r1, z1], [AP.x + Math.cos(a0) * r1, AP.y + Math.sin(a0) * r1, z1], [nn[0] * Math.cos(e0 + 0.13), nn[1] * Math.cos(e0 + 0.13), -Math.sin(e0 + 0.13)], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], PM(), QM);
      }
    }
    // the statue, against the wall at the centre of the apse (its back at y = AP.y + R)
    { const sx = AP.x, sy = AP.y + R - 0.05, Pm = [0, MAT.marble, 0.2, -1], Pg = [0, MAT.gilt, 0.9, -1];
      boxSolid(M, sx - 1.6, sy - 1.5, sx + 1.6, sy, 2.4, 3.2, Pm, QM);                 // the corbel
      boxSolid(M, sx - 1.0, sy - 1.0, sx + 1.0, sy, 1.2, 2.4, Pm, QM);
      // the carved figure: a profile turned on the front half of a lathe, the robe falling in folds from the breast
      const PROF = [[3.2, 1.5], [3.7, 1.52], [5.2, 1.38], [6.8, 1.2], [8.0, 1.05], [9.0, 1.12], [9.9, 1.3], [10.5, 1.32], [10.9, 0.9], [11.15, 0.82], [11.7, 0.86], [12.5, 0.72], [13.0, 0.42], [13.35, 0.05]];
      const NA = 22, at = (z, r, a, fold) => { const f = 1 + fold * (0.07 * Math.sin(a * 13) + 0.03 * Math.sin(a * 29)); return [sx + Math.cos(a) * r * f, sy - 0.15 + Math.sin(a) * r * 0.78 * f, z]; };
      for (let j = 0; j < PROF.length - 1; j++) for (let i = 0; i < NA; i++) {
        const [z0, r0] = PROF[j], [z1, r1] = PROF[j + 1], a0 = Math.PI + i / NA * Math.PI, a1 = Math.PI + (i + 1) / NA * Math.PI;
        const f0 = z0 < 9.6 ? (9.6 - z0) / 6 : 0, f1 = z1 < 9.6 ? (9.6 - z1) / 6 : 0, am = (a0 + a1) / 2;
        const n = nrm3([Math.cos(am) + 0.3 * Math.cos(am * 13) * f0, Math.sin(am) / 0.78, (r0 - r1) / Math.max(0.1, z1 - z0)]);
        M.quad(at(z0, r0, a0, f0), at(z0, r0, a1, f0), at(z1, r1, a1, f1), at(z1, r1, a0, f1), n, [[a0, z0], [a1, z0], [a1, z1], [a0, z1]], Pm, QM);
      }
      // the cowl's hollow where a face would be: a dark recess, rimmed by the hood
      for (let i = 0; i < 10; i++) { const a0 = i / 10 * TAU, a1 = (i + 1) / 10 * TAU, cz = 11.95, cyF = sy - 0.15 - 0.86 * 0.78 - 0.02; M.tri([sx, cyF + 0.05, cz], [sx + Math.cos(a0) * 0.36, cyF, cz + Math.sin(a0) * 0.5], [sx + Math.cos(a1) * 0.36, cyF, cz + Math.sin(a1) * 0.5], [0, -1, 0], [0, 0], [1, 0], [0, 1], [0, MAT.iron, 0, -1], QM); }
      // the arms: draped sleeves from the shoulders down and in to the hands, which are clasped round the Spire's grip;
      // the sleeves' cloth hangs in folds below the forearms
      const tube = (A, B, rA, rB, n) => { const d = sub(B, A), L = Math.hypot(d[0], d[1], d[2]) || 1, t = [d[0] / L, d[1] / L, d[2] / L], u0 = nrm3(cross(t, Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), v0 = cross(t, u0);
        for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, o = (r, a) => [u0[0] * Math.cos(a) * r + v0[0] * Math.sin(a) * r, u0[1] * Math.cos(a) * r + v0[1] * Math.sin(a) * r, u0[2] * Math.cos(a) * r + v0[2] * Math.sin(a) * r];
          const p0 = o(rA, a0), p1 = o(rA, a1), q1 = o(rB, a1), q0 = o(rB, a0), nm = nrm3(o(1, (a0 + a1) / 2));
          M.quad([A[0] + p0[0], A[1] + p0[1], A[2] + p0[2]], [A[0] + p1[0], A[1] + p1[1], A[2] + p1[2]], [B[0] + q1[0], B[1] + q1[1], B[2] + q1[2]], [B[0] + q0[0], B[1] + q0[1], B[2] + q0[2]], nm, [[0, 0], [1, 0], [1, 1], [0, 1]], Pm, QM); } };
      for (const sd of [-1, 1]) {
        const sh = [sx + sd * 1.18, sy - 0.62, 10.25], el = [sx + sd * 1.08, sy - 1.05, 8.75], wr = [sx + sd * 0.26, sy - 1.42, 9.0];
        tube(sh, el, 0.34, 0.4, 8);                        // the upper arm in its sleeve
        tube(el, wr, 0.46, 0.3, 8);                        // the forearm, the sleeve widening at the elbow
        // the sleeve's hanging cloth: a fold dropping from under the forearm, deepest at the elbow
        for (let f = 0; f < 3; f++) { const t0 = f / 3, t1 = (f + 1) / 3, P0 = [el[0] + (wr[0] - el[0]) * t0, el[1] + (wr[1] - el[1]) * t0, el[2] + (wr[2] - el[2]) * t0], P1 = [el[0] + (wr[0] - el[0]) * t1, el[1] + (wr[1] - el[1]) * t1, el[2] + (wr[2] - el[2]) * t1], d0 = 1.3 * (1 - t0) + 0.3, d1 = 1.3 * (1 - t1) + 0.3;
          M.quad([P0[0], P0[1] - 0.05, P0[2] - 0.25], [P1[0], P1[1] - 0.05, P1[2] - 0.2], [P1[0] + sd * 0.05, P1[1] - 0.12, P1[2] - d1], [P0[0] + sd * 0.08, P0[1] - 0.15, P0[2] - d0], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], Pm, QM); }
        // the hand, a rounded fist round the grip
        tube([sx + sd * 0.3, sy - 1.45, 8.75], [sx + sd * 0.06, sy - 1.5, 8.85], 0.17, 0.15, 6); tube([sx + sd * 0.06, sy - 1.5, 8.85], [sx + sd * 0.06, sy - 1.52, 9.25], 0.15, 0.12, 6);
      }
      const st = (z0, z1, r0, r1) => { for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU, cy = sy - 1.45; M.quad([sx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0, z0], [sx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0, z0], [sx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1, z1], [sx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1, z1], [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0.1], [[0, z0], [1, z0], [1, z1], [0, z1]], Pg, QM); } };
      st(3.8, 8.4, 0.02, 0.24); st(8.4, 9.3, 0.24, 0.2); st(9.3, 12.4, 0.2, 0.02);
      // candles and lamps at its foot: a long iron stand of candles across the step
      boxSolid(M, sx - 3.4, sy - 2.4, sx + 3.4, sy - 2.2, 0.6, 1.4, [0, MAT.iron, 0, -1], QM);
      for (let i = 0; i < 15; i++) { const cx = sx - 3.2 + i * 6.4 / 14; boxSolid(M, cx - 0.04, sy - 2.34, cx + 0.04, sy - 2.26, 1.4, 1.62 + (i % 3) * 0.06, [0, MAT.marble, 0.1, -1], QM); boxSolid(M, cx - 0.03, sy - 2.33, cx + 0.03, sy - 2.27, 1.62 + (i % 3) * 0.06, 1.74 + (i % 3) * 0.06, [0, MAT.flame, 0, -1], QM); }
    }
    // the altar: plain stone; over it the great tuning bar of dark bronze, on two chains from the half-dome
    boxSolid(M, 13.5, 30, 19.5, 31.8, 0.6, 2.0, [0, MAT.old, 0.6, -1], Q);
    // tall candle stands either side of the altar
    for (const cx of [12, 21]) { boxSolid(M, cx - 0.07, 30.8, cx + 0.07, 30.94, 0.6, 2.8, [0, MAT.iron, 0, -1], Qw); boxSolid(M, cx - 0.05, 30.82, cx + 0.05, 30.92, 2.8, 3.05, [0, MAT.flame, 0, -1], Qw); }
  }
  function shaft(M, cx, cy, r, z0, z1, P, Q) { const n = 8; for (let k = 0; k < n; k++) { const a0 = k / n * TAU, a1 = (k + 1) / n * TAU, nx = Math.cos((a0 + a1) / 2), ny = Math.sin((a0 + a1) / 2); M.wall(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z0, z1, nx, ny, P, Q); } }
  function boxSolid(M, x0, y0, x1, y1, z0, z1, P, Q) {
    M.wall(x1, y0, x0, y0, z0, z1, 0, -1, P, Q); M.wall(x0, y1, x1, y1, z0, z1, 0, 1, P, Q);
    M.wall(x0, y0, x0, y1, z0, z1, -1, 0, P, Q); M.wall(x1, y1, x1, y0, z0, z1, 1, 0, P, Q);
    M.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], P, Q);
  }
  // the sun over the Organum: east at six, south at noon, west at six in the evening; highest about 42 degrees [PROPOSED,
  // Harvestmonth]. In the map's frame: bearing 0 east, PI/2 south.
  function sunDir() {
    const h = (hasG() ? G.tod : 0.5) * 24, az = (h - 6) / 12 * Math.PI, el = Math.sin(clamp((h - 6) / 12, 0, 1) * Math.PI) * 0.73;
    return [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el), el];
  }
  function smoothstep01(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  // how strong the sun through the glass is: full on a clear day, dim and cool on the Organum's grey ones, none at night
  function sunAmt() {
    const s = sunDir(); if (s[3] < 0.04) return { k: 0, grey: 1 };
    const W2 = wx(); if (W2) { const sun = clamp(+W2.sun || 0, 0, 1); return { k: smoothstep01(0.04, 0.25, s[3]) * sun, grey: 1 - sun }; }
    const w = typeof Weather !== 'undefined' ? Weather.state : 'overcast';
    const grey = w === 'clear' ? 0 : w === 'overcast' ? 0.85 : 1;
    return { k: smoothstep01(0.04, 0.25, s[3]) * (grey ? 0.22 : 1), grey };
  }
  // the coloured light: a full-frame pass over what is drawn, finding each point's way to the sun through the vault
  const LIGHT_VS = `
out vec2 vNdc;
void main() { vec2 p = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0); vNdc = p; gl_Position = vec4(p, 0.0, 1.0); }`;
  const LIGHT_FS_SRC = () => COMMON + GLASS_GLSL + `
uniform sampler2D uO179Depth; uniform vec4 uO179Sun; uniform vec4 uO179L;   // sun dir (game), strength; x grey, y shafts
in vec2 vNdc; layout(location=0) out vec4 oColor;
const float ZT = ${CZT.toFixed(1)}, R = ${VR.toFixed(1)}, W = ${CW.toFixed(1)}, Y0 = ${VY0.toFixed(1)}, Y1 = ${VY1.toFixed(1)}, ARCH = ${ARCH.toFixed(3)};
// from a point (game units) toward the sun: the glass it comes through, or nothing (a wall, an end, a rib in the way)
vec3 o179Through(vec3 p, vec3 s) {
  float tB = 1e9, side = 0.0; vec2 d = s.xz; float a = dot(d, d); if (a < 1e-6) return vec3(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 c = vec2(k == 0 ? R : W - R, ZT), o = p.xz - c; float b = dot(o, d), cc = dot(o, o) - R * R, disc = b * b - a * cc;
    if (disc < 0.0) continue; float t = (-b + sqrt(disc)) / a; if (t > 0.0 && t < tB) { tB = t; side = float(k); }
  }
  if (tB > 1e8) return vec3(0.0);
  vec3 h = p + s * tB;
  if (h.z < ZT || h.y < Y0 || h.y > Y1) return vec3(0.0);
  if (abs(fract((h.y - Y0) / ${BAYL.toFixed(2)} + 0.5) - 0.5) * ${BAYL.toFixed(2)} < 0.1) return vec3(0.0);   // a rib's shadow
  float v = side < 0.5 ? R * (3.14159265 - atan(h.z - ZT, h.x - R)) : R * atan(h.z - ZT, h.x - (W - R));
  return o179Glass(side, h.y, v, ARCH);
}
void main() {
  vec2 uv = vNdc * 0.5 + 0.5;
  float dd = texture(uO179Depth, uv).r;
  vec3 s = uO179Sun.xyz; float amt = uO179Sun.w;
  vec3 col = vec3(0.0);
  vec4 w = uInvViewProj * vec4(vNdc, dd * 2.0 - 1.0, 1.0); vec3 pf = w.xyz / w.w; pf.z /= uRight.w;
  if (uO179L.y < 0.5 && dd < 0.99999) { vec3 g = o179Through(pf + vec3(0.0, 0.0, 0.02), s); col = g * (0.35 + g) * 1.05 * amt; }
  if (uO179L.y > 0.5) {
    vec3 pe = vec3(uEye.xy, uEye.z / uRight.w);
    float L = min(length(pf - pe), 40.0); vec3 dir = normalize(pf - pe);
    vec3 acc = vec3(0.0); float jit = o179h(gl_FragCoord.xy) * 0.9;
    for (int i = 0; i < 16; i++) { float t = (float(i) + jit) / 16.0 * L; vec3 q = pe + dir * t; acc += o179Through(q, s) * (0.6 + 0.8 * o179n(q.xy * 0.4 + q.z * 0.3 + uView2.z * 0.05)); }
    col += acc / 16.0 * L * 0.014 * amt;
  }
  float l = dot(col, vec3(0.3, 0.59, 0.11)); col = mix(col, vec3(l) * vec3(0.8, 0.88, 1.05), uO179L.x * 0.55);
  oColor = vec4(col, 1.0);
}`;

  // ================================================================================================ THE 3D PASS
  const ZK0 = 0.61875;
  // ---- the pipe template: six parts (foot, body, cap side, cap top or open throat, cap ledge, open rim), two rings each
  function pipeTemplate(N) {
    const v = [], idx = [];
    for (let p = 0; p < 6; p++) for (let t = 0; t < 2; t++) for (let j = 0; j <= N; j++) v.push(j / N, p, t);
    for (let p = 0; p < 6; p++) { const b = p * 2 * (N + 1); for (let j = 0; j < N; j++) { const a = b + j, c = b + (N + 1) + j; idx.push(a, a + 1, c + 1, a, c + 1, c); } }
    return { v: new Float32Array(v), i: new Uint16Array(idx) };
  }
  const COMMON = `
float o179h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float o179n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(o179h(i), o179h(i + vec2(1.0, 0.0)), f.x), mix(o179h(i + vec2(0.0, 1.0)), o179h(i + vec2(1.0, 1.0)), f.x), f.y); }
uniform vec4 uO179;    // xy: city -> this map offset; z: fog compression start (units); w: its slope
uniform vec4 uO179e;   // x: seconds since the writ's chord (or -1)
uniform vec4 uO179b;   // x: sheen, y: lamp brightness, z: haze boost, w: height haze
`;
  const CLIP = `
vec4 o179Clip(vec3 p) {
  vec4 c = uViewProj * vec4(p, 1.0);
  float f = uFwdH.w, n = uFwdH.z, d0 = f * 0.7;
  if (c.w > d0) {
    // beyond 0.7 of the far plane: a compressed distance, so the far city stays in front of the far plane, in order
    float dc = d0 + 0.295 * f * (1.0 - exp(-(c.w - d0) / 2600.0));
    float zn = (f + n) / (f - n) - 2.0 * f * n / ((f - n) * dc);
    c.z = zn * c.w;
  }
  return c;
}`;
  const SHADE = `
// the even northern grey (B3 P2:553): a flat overcast, a little lighter overhead, soft long folds of stratus
vec3 o179Sky(vec3 vd) {
  float el = clamp(vd.z, -0.2, 1.0);
  vec3 hor = uFogPx.rgb * 1.1 + vec3(0.02), zen = uFogPx.rgb * vec3(1.24, 1.27, 1.33) + vec3(0.05);
  vec3 c = mix(hor, zen, smoothstep(0.0, 0.7, el));
  vec2 q = vd.xy / max(0.12, vd.z + 0.08) * 2.2;
  float n = o179n(q * 0.6 + vec2(uView2.z * 0.004, 0.0)) * 0.6 + o179n(q * 1.7) * 0.4;
  c *= 0.95 + 0.09 * n * smoothstep(0.02, 0.3, el);
  return c;
}
vec3 o179Lit(vec3 alb, vec3 pos, vec3 nrm, float em) {
  vec2 dv = pos.xy - uEye.xy; float d = length(dv);
  // em < 0: ground, lit where it is (the far pipes' light is drawn in toward the eye, which on the rise would put the
  // fields' light under the hill and into its shadow)
  float dc = (d < uO179.z || em < -0.5) ? d : uO179.z + (d - uO179.z) * uO179.w;
  R3DSurf s; s.albedo = alb; s.pos = vec3(uEye.xy + dv * (dc / max(d, 1e-3)), pos.z); s.nrm = nrm;
  s.side = abs(nrm.x) > 0.5 ? 0.9 : 1.0; s.mat = 4.0; s.emissive = max(em, 0.0); s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  vec3 c = r3dShade(s);
  // the tops of the great ranks go up into the grey: haze grows with height, toward the sky behind them
  vec3 vd = normalize(pos - uEye.xyz);
  float zg = pos.z / uRight.w;
  float kz = (smoothstep(14.0, 105.0, zg) * 0.35 + smoothstep(62.0, 96.0, zg) * 0.6) * uO179b.w;   // the cloud base: the giants pierce it
  c = mix(c, uFogPx.rgb * 1.04, clamp(exp(-zg / 5.0) * 0.38 * smoothstep(25.0, 120.0, d) * uO179b.w, 0.0, 0.4));   // mist low in the lower town
  c = mix(c, o179Sky(vd), clamp(kz * (0.45 + 0.55 * smoothstep(4.0, 60.0, d)), 0.0, 0.88));
  // more air than the map's own fog: the far ranks go pale, the tops paler than the feet
  float k = 1.0 - exp(-max(0.0, d - 12.0) * uO179b.z * 0.004);
  k *= 0.75 + 0.25 * smoothstep(0.0, 60.0, pos.z / uRight.w);
  return mix(c, uFogPx.rgb * vec3(0.9, 0.97, 1.12), clamp(k, 0.0, 0.9));
}`;
  const PIPE_VS = COMMON + CLIP + `
layout(location=0) in vec3 aT;
layout(location=1) in vec4 aI0;   // x, y, r, z0 (the chest's top)
layout(location=2) in vec4 aI1;   // z1 (the top), mouth bearing, open (0/1), seed
out vec3 vPos; out vec3 vNrm; out vec3 vLoc; flat out vec4 vI0; flat out vec4 vI1; flat out float vPart;
void main() {
  float a = aT.x * 6.2831853; int part = int(aT.y + 0.5); float t = aT.z;
  float r = aI0.z, z0 = aI0.w, z1 = aI1.x, open = aI1.z;
  float foot = min(1.3 * r, (z1 - z0) * 0.15);
  float capH = open > 0.5 ? 0.3 * r : 0.55 * r;
  float zc = z1 - capH, rc = open > 0.5 ? r : r * 1.07;
  vec2 c = vec2(cos(a), sin(a));
  float rad = r, z = z0; vec3 n = vec3(c, 0.0);
  if (part == 0) { rad = mix(r * 0.7, r, t); z = z0 + foot * t; n = vec3(c, -(r * 0.3) / foot); }
  else if (part == 1) { z = mix(z0 + foot, zc, t); }
  else if (part == 2) { rad = rc; z = mix(zc, z1, t); }
  else if (part == 3) {
    if (open > 0.5) { rad = r * 0.9; z = mix(z1, z1 - 3.0 * r, t); n = vec3(-c, 0.0); }
    else { float hh = 0.42 * r; rad = rc * (1.0 - t); z = z1 + hh * t; n = vec3(c * hh, rc); }
  }
  else if (part == 4) { rad = mix(r, rc, t); z = zc; n = vec3(0.0, 0.0, -1.0); }
  else { rad = open > 0.5 ? mix(r * 0.9, r, t) : rc; z = z1; n = vec3(0.0, 0.0, 1.0); }
  vec3 g = vec3(aI0.xy + uO179.xy + c * rad, z);
  vec3 p = vec3(g.xy, g.z * uRight.w);
  vNrm = normalize(vec3(n.xy, n.z / uRight.w));
  float da = a - aI1.y; da = mod(da + 3.14159265, 6.2831853) - 3.14159265;
  vPos = p; vLoc = vec3(da, z, rad); vI0 = aI0; vI1 = aI1; vPart = float(part);
  gl_Position = o179Clip(p);
}`;
  const PIPE_FS = COMMON + SHADE + `
in vec3 vPos; in vec3 vNrm; in vec3 vLoc; flat in vec4 vI0; flat in vec4 vI1; flat in float vPart;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  int part = int(vPart + 0.5);
  float r = vI0.z, z0 = vI0.w, z1 = vI1.x, open = vI1.z, seed = vI1.w;
  float ang = vLoc.x, z = vLoc.y, u = ang * r;
  float capH = open > 0.5 ? 0.3 * r : 0.55 * r, zc = z1 - capH;
  vec3 metal = mix(vec3(0.44, 0.45, 0.48), vec3(0.62, 0.64, 0.66), smoothstep(0.15, 0.85, seed)) + vec3(0.02, 0.0, -0.01) * (seed - 0.5) * 4.0;
  // spotted metal: a fine mottle of tin and lead
  metal *= 0.94 + 0.1 * smoothstep(0.55, 0.75, o179n(vec2(ang * r * 6.0, z * 2.0) + seed * 40.0));
  vec3 a = metal;
  // weathering: long vertical streaks, darker toward the foot
  float st = o179n(vec2(u * 2.2 + seed * 31.0, z * 0.06));
  float st2 = o179n(vec2(u * 7.0 + seed * 13.0, z * 0.3));
  a *= 0.82 + 0.2 * st + 0.08 * st2;
  a *= mix(0.78, 1.04, clamp((z - z0) / max(1.0, z1 - z0) * 1.6, 0.0, 1.0));   // soot and splash low down
  if (part == 1) {
    // soldered bands
    float bh = 7.3; float bd = abs(fract((z - z0) / bh) - 0.5) * bh;
    if (bd > bh * 0.5 - 0.09) a *= 0.7; else if (bd > bh * 0.5 - 0.16) a *= 1.1;
    // the seam at the back
    if (abs(abs(ang) - 3.14159) * r < 0.05) a *= 0.72;
    // the mouth near the top (B3 P2:507): a narrow slot, the pressed upper lip above it, the lower lip under
    float zm1 = zc - 0.7 * r, zm0 = zm1 - 1.7 * r, mw = 0.24 * r;
    float au = abs(u);
    if (au < mw && z > zm0 && z < zm1) { a = vec3(0.025, 0.027, 0.03); }
    else if (z >= zm1 && z < zm1 + 1.2 * r && au < mw * 1.25 * sqrt(max(0.0, 1.0 - (z - zm1) / (1.2 * r)))) a *= 1.28;
    else if (z <= zm0 && z > zm0 - 0.9 * r && au < mw * 1.15 * sqrt(max(0.0, 1.0 - (zm0 - z) / (0.9 * r)))) a *= 1.16;
    // rain has run down from the mouth for centuries
    else if (au < mw * 2.2 && z < zm0 && z > zm0 - 22.0 * r) a *= 0.7 + 0.18 * o179n(vec2(u * 9.0, z * 0.4)) + 0.12 * (zm0 - z) / (22.0 * r);
  }
  if (part == 0) { a *= 0.86; if (z < z0 + 0.12) a *= 0.6; }
  if (open < 0.5 && (part == 2 || part == 3 || part == 4)) {
    // the lead cap: dull, darker, white-bloomed where the weather comes from
    a = vec3(0.21, 0.22, 0.24) * (0.9 + 0.2 * o179n(vec2(u * 3.0, z * 2.0)));
    a += vec3(0.08) * smoothstep(0.55, 0.9, o179n(vec2(u * 1.3 + 7.0, z * 1.1)));
  }
  if (open > 0.5 && part == 3) a = vec3(0.035, 0.035, 0.04);
  if (open > 0.5 && (part == 5 || part == 2)) a *= 1.08;
  vec3 nn = normalize(vNrm);
  vec3 col = o179Lit(a, vPos, nn, 0.0);
  // the metal takes the grey sky on its flanks (a dull sheen: the pipe reads round, and silver, not painted)
  vec3 vd = normalize(vPos - uEye.xyz);
  float fr = pow(1.0 - abs(dot(vd, nn)), 2.2);
  if (part != 3) col = mix(col, uFogPx.rgb * 1.05, clamp(fr * 0.42 * uO179b.x, 0.0, 0.6));
  oColor = vec4(col, 1.0); oAux = vec4(4.0 / 255.0, 0.0, 0.0, 1.0);
}`;
  // ---- the static mesh: facades, roofs, the wall ring, the gate, the Choir-Hall, the mast, the cutter, the Chapel
  // vertex: pos3 nrm3 uv2 p4 q4 = 16 floats.  p: x storey height (0 none), y material, z seed, w door u (-1 none)
  // q: x share of lit windows, y brass plate (1/0), z bay width, w the wall's top (height of the face)
  const MAT = { facade: 0, slate: 1, lead: 2, stone: 3, iron: 4, envelope: 5, wood: 6, ground: 7, old: 8, glass: 9, copper: 10, hallStone: 11, chest: 12, brass: 13, flame: 14, bird: 15, awning: 16, mural: 17, marble: 18, gilt: 19, plain: 20 };
  const MESH_VS = COMMON + CLIP + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in vec4 aP; layout(location=4) in vec4 aQ;
out vec3 vPos; out vec3 vNrm; out vec2 vUV; flat out vec4 vP; flat out vec4 vQ; out vec3 vG;
void main() {
  vec3 g = vec3(aPos.xy + uO179.xy, aPos.z);
  if (int(aP.y + 0.5) == 15) {
    // a bird of the flocks that wheel round the giants: aQ (centre x, y, radius, height), aP.z phase, aP.w speed
    float t = uView2.z * aP.w + aP.z; vec2 c = aQ.xy + uO179.xy;
    float hd = t + 1.5708 * sign(aP.w); vec2 f = vec2(cos(hd), sin(hd)), sd = vec2(-f.y, f.x);
    float flap = aPos.z * sin(uView2.z * 7.0 + aP.z * 13.0) * 0.35;
    float lift = uO179e.x >= 0.0 ? min(uO179e.x, 8.0) * 3.5 * exp(-uO179e.x / 14.0) : 0.0;
    g = vec3(c + (aQ.z + lift * 0.6) * vec2(cos(t), sin(t)) + f * aPos.x + sd * aPos.y, aQ.w + 3.0 * sin(t * 0.7 + aP.z) + flap + lift);
  }
  vec3 p = vec3(g.xy, g.z * uRight.w);
  vPos = p; vG = g; vNrm = normalize(vec3(aNrm.xy, aNrm.z / uRight.w)); vUV = aUV; vP = aP; vQ = aQ;
  gl_Position = o179Clip(p);
}`;
  const MESH_FS = COMMON + SHADE + GLASS_GLSL + `
in vec3 vPos; in vec3 vNrm; in vec2 vUV; flat in vec4 vP; flat in vec4 vQ; in vec3 vG;
uniform vec3 uO179Sky;   // the sky's light for the glass (rgb)
uniform vec4 uO179c;     // x: inside the Chapel (1/0), y: the sun's strength through the glass
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
vec3 ashlar(vec2 uv, vec3 base, float seed, float course, float blk) {
  float row = floor(uv.y / course); float off = mod(row, 2.0) * blk * 0.5;
  float bx = floor((uv.x + off) / blk);
  vec3 c = base * (0.9 + 0.14 * o179h(vec2(bx, row) + seed * 17.0)) * (0.94 + 0.08 * o179n(uv * 6.0));
  float jy = fract(uv.y / course) * course, jx = fract((uv.x + off) / blk) * blk;
  if (jy < 0.035 || jx < 0.035) c *= 0.66;
  return c;
}
void main() {
  int m = int(vP.y + 0.5); vec2 uv = vUV; float em = 0.0; float seed = vP.z;
  vec3 a = vec3(0.5);
  if (m == 0 || m == 11 || m == 8) {
    // a facade: courses of grey ashlar, a plinth, storeys of windows, a cornice; lamps lit at the eighth hour (B3 P2:553)
    vec3 stoneC = m == 8 ? vec3(0.47, 0.45, 0.42) : (m == 11 ? vec3(0.56, 0.56, 0.56) : vec3(0.47, 0.48, 0.5) * (0.92 + 0.12 * seed));
    a = ashlar(uv, stoneC, seed, m == 8 ? 0.8 : 0.55, m == 8 ? 1.6 : 1.1);
    float top = vQ.w, sh = vP.x;
    if (m == 8) a *= 0.86 + 0.16 * o179n(vec2(uv.x * 0.7, uv.y * 0.12)) - 0.1 * smoothstep(0.6, 1.0, o179n(vec2(uv.x * 3.0, uv.y * 0.2 + 4.0)));
    if (uv.y < 0.6) a *= 0.8;
    if (uv.y > top - 0.55 && uv.y <= top + 0.01) { a = stoneC * (uv.y > top - 0.2 ? 1.12 : (uv.y > top - 0.38 ? 0.95 : 0.62)); }
    if (sh > 0.0 && uv.y < top - 0.6) {
      float s = floor(uv.y / sh), f = fract(uv.y / sh) * sh;
      float bw = vQ.z, bi = floor(uv.x / bw), bu = (fract(uv.x / bw) - 0.5) * bw;
      float dw = m == 8 ? 1.6 : 0.8, dh = m == 8 ? 4.6 : 2.4;
      bool door = vP.w >= 0.0 && abs(uv.x - vP.w) < dw && uv.y < dh + (m == 8 ? dw * sqrt(max(0.0, 1.0 - pow((uv.x - vP.w) / dw, 2.0))) : 0.0);
      float ww = m == 11 ? 0.7 : 0.6, w0 = m == 11 ? 0.15 : 0.3, w1 = m == 11 ? 0.88 : 0.76;
      if (door) {
        a = vec3(0.23, 0.17, 0.11) * (0.85 + 0.15 * o179n(uv * vec2(14.0, 2.0)));
        if (abs(uv.x - vP.w) > dw - 0.08 || (m != 8 && uv.y > dh - 0.08)) a = stoneC * 0.7;
        if (abs(abs(uv.x - vP.w) - dw * 0.45) < 0.03 && uv.y < dh - 0.2) a *= 0.7;
        if (m == 8 && abs(uv.x - vP.w) < 0.04) a *= 0.6;
      } else if (abs(bu) < ww && f > sh * w0 && f < sh * w1) {
        bool rim = abs(bu) > ww - 0.08 || f < sh * w0 + 0.08 || f > sh * w1 - 0.08;
        bool reveal = !rim && (bu < -ww + 0.24 || f > sh * w1 - 0.26);   // the reveal: the window set deep in the wall
        bool bar = abs(bu) < 0.04 || abs(f - sh * (w0 + (w1 - w0) * 0.62)) < 0.04;
        float lit = step(o179h(vec2(bi * 1.7 + seed * 91.0, s * 3.1 + seed * 13.0)), vQ.x);
        if (rim) a = stoneC * 1.12;
        else if (reveal) a = stoneC * 0.42;
        else if (bar) a = vec3(0.16, 0.15, 0.14);
        else if (lit > 0.5) { float k = 0.75 + 0.25 * o179h(vec2(bi, s) + seed); a = vec3(1.0, 0.68, 0.36) * k * (0.6 + 0.25 * smoothstep(sh * w0, sh * w1, f)) * uO179b.y; em = 1.0; }
        else a = vec3(0.07, 0.08, 0.095) + vec3(0.05) * smoothstep(sh * w1, sh * w0, f) * 0.6;
      }
      // the brass plate by the door (B3 P1:1908), none on the Hall of Carriage
      if (sh > 0.0 && f > sh * w0 - 0.2 && f < sh * w0 - 0.02 && abs(bu) < ww + 0.12 && !door) a = stoneC * 1.22;   // the sill
      if (vQ.y > 0.5 && vP.w >= 0.0 && uv.x > vP.w + 0.95 && uv.x < vP.w + 1.55 && uv.y > 1.2 && uv.y < 1.72) { a = vec3(0.82, 0.62, 0.28) * (abs(uv.y - 1.46) < 0.03 ? 0.6 : 1.0); em = 0.0; }
    }
  } else if (m == 1) {
    float row = floor(uv.y / 0.28); float off = mod(row, 2.0) * 0.25;
    a = vec3(0.2, 0.22, 0.25) * (0.86 + 0.2 * o179h(vec2(floor((uv.x + off) / 0.5), row) + seed));
    if (fract(uv.y / 0.28) < 0.12) a *= 0.6;
  } else if (m == 2) { a = vec3(0.34, 0.35, 0.37) * (0.9 + 0.1 * o179n(uv * 2.0)); if (fract(uv.x / 2.5) < 0.03) a *= 0.7; }
  else if (m == 3) { a = ashlar(uv, vec3(0.46, 0.47, 0.49), seed, 0.55, 1.1); }
  else if (m == 12) { a = ashlar(uv, vec3(0.37, 0.38, 0.4), seed, 0.5, 1.0); }
  else if (m == 4) { a = vec3(0.11, 0.11, 0.12) * (0.8 + 0.3 * o179n(uv * 5.0)); }
  else if (m == 5) {
    a = vec3(0.58, 0.59, 0.6) * (0.9 + 0.1 * o179n(uv * vec2(0.4, 3.0)));
    if (fract(uv.x / 3.0) < 0.03) a *= 0.8;
    // the silver scale on the envelope, the Arbiterium's mark (B3 P2:21)
    vec2 q = vec2(uv.x - vQ.x, uv.y - vQ.y);
    if (length(q) < 1.7 && length(q) > 1.45) a = vec3(0.86, 0.87, 0.9);
    if (abs(q.x) < 0.07 && abs(q.y) < 1.2) a = vec3(0.86, 0.87, 0.9);
    if (abs(q.y - 0.7) < 0.06 && abs(q.x) < 1.0) a = vec3(0.86, 0.87, 0.9);
  }
  else if (m == 15) { a = vec3(0.07, 0.07, 0.08); }
  else if (m == 20) {
    // the low land: fields in strips and squares, hedges between them, a second road north-west to the Woods [PROPOSED]
    vec2 w = vG.xy, f = w / vec2(46.0, 34.0); vec2 fi = floor(f), ff = fract(f);
    float k = o179h(fi), n2 = o179n(w * 0.11);
    vec3 crop = k < 0.35 ? vec3(0.27, 0.33, 0.2) : k < 0.6 ? vec3(0.42, 0.38, 0.22) : k < 0.8 ? vec3(0.3, 0.36, 0.22) : vec3(0.36, 0.3, 0.2);
    a = crop * (0.88 + 0.18 * n2);
    if (k > 0.35 && k < 0.6) a *= 0.92 + 0.1 * step(0.5, fract(dot(w, vec2(0.7, 0.7)) * 0.35));   // furrows
    float hedge = min(min(ff.x, 1.0 - ff.x) * 46.0, min(ff.y, 1.0 - ff.y) * 34.0);
    if (hedge < 1.1) a = vec3(0.13, 0.19, 0.1) * (0.8 + 0.4 * o179h(floor(w * 0.7)));
    vec2 rd = normalize(vec2(-0.78, -0.63)); float along = dot(w - vec2(${CX}.0, ${CY}.0), rd), across = abs(dot(w - vec2(${CX}.0, ${CY}.0), vec2(-rd.y, rd.x)));
    if (along > ${RC}.0 && across < 2.6) a = vec3(0.45, 0.41, 0.34) * (0.9 + 0.15 * n2);
  }
  else if (m == 17) {
    // the mural: lit by the day through the vault (warmer and brighter on clear hours), by the candles at its foot on grey ones
    a = texture(uO179Mural, vec2(uv.x, uv.y)).rgb;
    float cand = exp(-max(0.0, vG.z - 1.6) / 3.2) * exp(-pow((uv.x - 0.5) * 6.0, 2.0)) * (0.45 + 0.4 * (1.0 - uO179c.y));
    float glow = exp(-length(vec2((uv.x - 0.5) * 3.0, (uv.y - 0.27) * 2.2)) * 2.4);
    a = a * (0.4 + 0.2 * uO179c.y + 0.08 * glow) + vec3(1.0, 0.7, 0.36) * cand * 0.22;
    em = 1.0;
  }
  else if (m == 19) { a = vec3(0.9, 0.68, 0.26) * (0.8 + 0.3 * o179n(uv * 6.0)); }
  else if (m == 18) { a = vec3(0.7, 0.68, 0.63) * (0.86 + 0.18 * o179n(uv * vec2(3.0, 0.7))); }
  else if (m == 16) { float st = step(0.5, fract(uv.x / 0.5)); a = mix(vec3(0.62, 0.58, 0.5), vec3(0.55, 0.52, 0.5), st) * (0.9 + 0.1 * o179n(uv * 4.0)); }
  else if (m == 13) { a = vec3(0.42, 0.3, 0.16) * (0.8 + 0.4 * o179n(uv * vec2(8.0, 1.0))); }
  else if (m == 14) { a = vec3(1.0, 0.78, 0.42) * 1.6; em = 1.0; }
  else if (m == 6 && vP.z > 0.7) { a = vec3(0.3, 0.2, 0.12) * (0.9 + 0.2 * o179n(uv * vec2(12.0, 1.5))); }   // worn tops
  else if (m == 6) { a = vec3(0.17, 0.11, 0.07) * (0.85 + 0.2 * o179n(uv * vec2(1.0, 9.0))); }
  else if (m == 7) {
    // the city's ground and its low roofs, seen from far off
    float n1 = o179n(vG.xy * 0.18), n2 = o179n(vG.xy * 0.9);
    a = vec3(0.3, 0.31, 0.33) * (0.8 + 0.3 * n1 + 0.1 * n2);
  }
  else if (m == 10) { float g = o179n(uv * vec2(0.8, 6.0)); a = mix(vec3(0.22, 0.24, 0.26), vec3(0.28, 0.52, 0.44), smoothstep(0.45, 0.75, g)); }
  else if (m == 9) {
    // the Chapel's roof of stained glass: from inside it glows with the day behind it; from outside it is dark, leaded,
    // with the sky's sheen on it
    vec3 gl = o179Glass(vP.z, uv.x, uv.y, vQ.w);
    if (uO179c.x > 0.5) { a = gl * gl * (0.42 + 0.5 * uO179c.y) * mix(vec3(0.82, 0.9, 1.05), vec3(1.0), clamp(uO179c.y * 1.5, 0.0, 1.0)); em = 1.0; }
    else { vec3 vd = normalize(vPos - uEye.xyz); float fr = pow(1.0 - abs(dot(vd, normalize(vNrm))), 3.0); a = gl * 0.42 + uO179Sky * (0.12 + 0.9 * fr) + vec3(1.0, 0.85, 0.55) * pow(fr, 6.0) * 0.8; em = fr > 0.85 ? 1.0 : 0.0; }
  }
  vec3 n = normalize(vNrm);
  vec3 col = (em > 0.5 && (m == 9 || m == 17 || m == 19)) ? a : em > 0.5 ? mix(a, uFogPx.rgb, clamp(1.0 - exp(-max(0.0, length(vPos.xy - uEye.xy) - 12.0) * uO179b.z * 0.004), 0.0, 0.85)) : o179Lit(a, vPos, n, m == 20 ? -1.0 : 0.0);
  oColor = vec4(col, 1.0); oAux = vec4((em > 0.5 && m != 17 && m != 19 ? 8.0 : 4.0) / 255.0, em * (m == 9 ? 0.08 : (m == 17 || m == 19) ? 0.0 : 1.0), 0.0, 1.0);
}`;

  // ---- mesh building (JS): quads with the vertex layout above
  function Mesh() { this.a = []; }
  Mesh.prototype.v = function (x, y, z, nx, ny, nz, u, vv, p, q) { this.a.push(x, y, z, nx, ny, nz, u, vv, p[0], p[1], p[2], p[3], q[0], q[1], q[2], q[3]); };
  // a vertical wall face from (x0,y0) to (x1,y1), z from zb to zt, outward normal (nx,ny); u runs left to right from outside
  Mesh.prototype.wall = function (x0, y0, x1, y1, zb, zt, nx, ny, p, q) {
    const L = Math.hypot(x1 - x0, y1 - y0);
    this.v(x0, y0, zb, nx, ny, 0, 0, zb, p, q); this.v(x1, y1, zb, nx, ny, 0, L, zb, p, q); this.v(x1, y1, zt, nx, ny, 0, L, zt, p, q);
    this.v(x0, y0, zb, nx, ny, 0, 0, zb, p, q); this.v(x1, y1, zt, nx, ny, 0, L, zt, p, q); this.v(x0, y0, zt, nx, ny, 0, 0, zt, p, q);
  };
  Mesh.prototype.tri = function (A, B, C, n, uvA, uvB, uvC, p, q) {
    this.v(A[0], A[1], A[2], n[0], n[1], n[2], uvA[0], uvA[1], p, q); this.v(B[0], B[1], B[2], n[0], n[1], n[2], uvB[0], uvB[1], p, q); this.v(C[0], C[1], C[2], n[0], n[1], n[2], uvC[0], uvC[1], p, q);
  };
  Mesh.prototype.quad = function (A, B, C, D, n, uvs, p, q) { this.tri(A, B, C, n, uvs[0], uvs[1], uvs[2], p, q); this.tri(A, C, D, n, uvs[0], uvs[2], uvs[3], p, q); };
  const nrm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  // a box of walls round a cell rectangle (x0..x1 inclusive), its faces each with their own door u
  function boxWalls(M, b, zt, mat, sh, lampFrac, plate, bayW, eps) {
    const X0 = b.x0 - eps, Y0 = b.y0 - eps, X1 = b.x1 + 1 + eps, Y1 = b.y1 + 1 + eps;
    const face = (k) => { const door = b.front === k && b.door != null ? (k === 0 ? X1 - b.door : k === 2 ? b.door - X0 : k === 1 ? Y1 - b.door : b.door - Y0) : -1; return [[sh, mat, b.seed || 0, door], [lampFrac, plate && b.front === k ? 1 : 0, bayW, zt]]; };
    // north (normal -y): from outside, left is east
    let f = face(0); M.wall(X1, Y0, X0, Y0, 0, zt, 0, -1, f[0], f[1]);
    f = face(2); M.wall(X0, Y1, X1, Y1, 0, zt, 0, 1, f[0], f[1]);
    f = face(3); M.wall(X0, Y0, X0, Y1, 0, zt, -1, 0, f[0], f[1]);
    f = face(1); M.wall(X1, Y1, X1, Y0, 0, zt, 1, 0, f[0], f[1]);
  }
  function pitchedRoof(M, b, zt, seed) {
    const X0 = b.x0 - 0.15, Y0 = b.y0 - 0.15, X1 = b.x1 + 1.15, Y1 = b.y1 + 1.15;
    const alongX = (X1 - X0) >= (Y1 - Y0), span = alongX ? (Y1 - Y0) : (X1 - X0), rise = span * 0.42;
    const P = [0, MAT.slate, seed, -1], Q = [0, 0, 1, 0], Pg = [0, MAT.facade, seed, -1], Qg = [0, 0, 3, zt + rise + 1];
    if (alongX) {
      const ym = (Y0 + Y1) / 2, zr = zt + rise;
      const s1 = [X0, Y0, zt], s2 = [X1, Y0, zt], r1 = [X0, ym, zr], r2 = [X1, ym, zr], t1 = [X0, Y1, zt], t2 = [X1, Y1, zt];
      const sl = Math.hypot(span / 2, rise);
      M.quad(s1, s2, r2, r1, nrm3([0, -rise, span / 2]), [[0, 0], [X1 - X0, 0], [X1 - X0, sl], [0, sl]], P, Q);
      M.quad(t2, t1, r1, r2, nrm3([0, rise, span / 2]), [[0, 0], [X1 - X0, 0], [X1 - X0, sl], [0, sl]], P, Q);
      M.tri([X0, Y1, zt], [X0, Y0, zt], r1, [-1, 0, 0], [0, zt], [Y1 - Y0, zt], [span / 2, zr], Pg, Qg);
      M.tri([X1, Y0, zt], [X1, Y1, zt], r2, [1, 0, 0], [0, zt], [Y1 - Y0, zt], [span / 2, zr], Pg, Qg);
    } else {
      const xm = (X0 + X1) / 2, zr = zt + rise;
      const r1 = [xm, Y0, zr], r2 = [xm, Y1, zr], sl = Math.hypot(span / 2, rise);
      M.quad([X0, Y1, zt], [X0, Y0, zt], r1, r2, nrm3([-rise, 0, span / 2]), [[0, 0], [Y1 - Y0, 0], [Y1 - Y0, sl], [0, sl]], P, Q);
      M.quad([X1, Y0, zt], [X1, Y1, zt], r2, r1, nrm3([rise, 0, span / 2]), [[0, 0], [Y1 - Y0, 0], [Y1 - Y0, sl], [0, sl]], P, Q);
      M.tri([X1, Y0, zt], [X0, Y0, zt], r1, [0, -1, 0], [0, zt], [X1 - X0, zt], [span / 2, zr], Pg, Qg);
      M.tri([X0, Y1, zt], [X1, Y1, zt], r2, [0, 1, 0], [0, zt], [X1 - X0, zt], [span / 2, zr], Pg, Qg);
    }
  }
  function flatTop(M, x0, y0, x1, y1, z, mat, seed) { const P = [0, mat, seed, -1], Q = [0, 0, 1, 0]; M.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], P, Q); }
  // a ring (a wall, a drum) of n segments between radii, z from z0 to z1, around (cx, cy), from angle a0 to a1
  function ringWall(M, cx, cy, rad, z0, z1, n, a0, a1, mat, sh, lamp, bayW, inward, skip) {
    for (let i = 0; i < n; i++) {
      const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n;
      if (skip && skip(t0, t1)) continue;
      const x0 = cx + Math.cos(t0) * rad, y0 = cy + Math.sin(t0) * rad, x1 = cx + Math.cos(t1) * rad, y1 = cy + Math.sin(t1) * rad;
      const tm = (t0 + t1) / 2, nx = Math.cos(tm) * (inward ? -1 : 1), ny = Math.sin(tm) * (inward ? -1 : 1);
      const P = [sh, mat, hh(i, n, 3), -1], Q = [lamp, 0, bayW, z1];
      if (inward) M.wall(x0, y0, x1, y1, z0, z1, nx, ny, P, Q); else M.wall(x1, y1, x0, y0, z0, z1, nx, ny, P, Q);
    }
  }
  function buildStatic(forRoad) {
    const P = plan(), M = new Mesh();
    // the city's ground, under everything (the map's own ground covers it where the map is)
    { const n = 72, z = -0.04, Pm = [0, MAT.ground, 0, -1], Q = [0, 0, 1, 0];
      for (let i = 0; i < n; i++) { const t0 = TAU * i / n, t1 = TAU * (i + 1) / n, R = RC - 1.5; M.tri([CX, CY, z], [CX + Math.cos(t0) * R, CY + Math.sin(t0) * R, z], [CX + Math.cos(t1) * R, CY + Math.sin(t1) * R, z], [0, 0, 1], [0, 0], [0, 0], [0, 0], Pm, Q); } }
    // the wall ring, a little proud of the wall's cells so they are hidden in it; the gate passage left open
    const gateGap = Math.asin((GATE.half + 0.2) / RC), towerGap = Math.asin(GATE.tower / RC);
    const nW = 360, isGate = (t0, t1) => { const tm = (t0 + t1) / 2; let d = Math.abs(((tm - Math.PI) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); return d < gateGap; };
    const isTower = (t0, t1) => { const tm = (t0 + t1) / 2; let d = Math.abs(((tm - Math.PI) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); return d < towerGap; };
    for (const [rad, inward] of [[RC + 2.3, false], [RC - 2.3, true]]) {
      ringWall(M, CX, CY, rad, 0, 4.6, nW, 0, TAU, MAT.stone, 0, 0, 3, inward, (a, b) => isGate(a, b) || isTower(a, b));
      ringWall(M, CX, CY, rad, 0, 7.7, nW, 0, TAU, MAT.stone, 0, 0, 3, inward, (a, b) => isGate(a, b) || !isTower(a, b));
    }
    for (let i = 0; i < nW; i++) {   // the wall's walk, leaded
      const t0 = TAU * i / nW, t1 = TAU * (i + 1) / nW; if (isGate(t0, t1)) continue; const z = isTower(t0, t1) ? 7.7 : 4.6;
      const a = [CX + Math.cos(t0) * (RC - 2.3), CY + Math.sin(t0) * (RC - 2.3), z], b = [CX + Math.cos(t1) * (RC - 2.3), CY + Math.sin(t1) * (RC - 2.3), z];
      const c = [CX + Math.cos(t1) * (RC + 2.3), CY + Math.sin(t1) * (RC + 2.3), z], d = [CX + Math.cos(t0) * (RC + 2.3), CY + Math.sin(t0) * (RC + 2.3), z];
      M.quad(a, b, c, d, [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, MAT.lead, 0, -1], [0, 0, 1, 0]);
    }
    // the gate's arch over the passage (B4 P2:3206): a round arch, its face from the curve up to the wall's walk, the soffit
    { const gx0 = CX - RC - 2.3, gx1 = CX - RC + 2.3, y0 = CY - GATE.half - 0.25, y1 = CY + GATE.half + 0.25, Pm = [0, MAT.stone, 0.4, -1], Q = [0, 0, 3, 7.7];
      const n = 24, half = (y1 - y0) / 2, zSpr = 3.6, zs = (yy) => { const k = (yy - CY) / half; return zSpr + half * 0.62 * Math.sqrt(Math.max(0, 1 - k * k)); };
      for (let i = 0; i < n; i++) {
        const ya = y0 + (y1 - y0) * i / n, yb = y0 + (y1 - y0) * (i + 1) / n, za = zs(ya), zb = zs(yb);
        // both faces: a quad from the curve to the top
        M.quad([gx0, yb, zb], [gx0, ya, za], [gx0, ya, 7.7], [gx0, yb, 7.7], [-1, 0, 0], [[yb, zb], [ya, za], [ya, 7.7], [yb, 7.7]], Pm, Q);
        M.quad([gx1, ya, za], [gx1, yb, zb], [gx1, yb, 7.7], [gx1, ya, 7.7], [1, 0, 0], [[ya, za], [yb, zb], [yb, 7.7], [ya, 7.7]], Pm, Q);
        const nn = nrm3([0, -(zb - za), -(yb - ya)]);
        M.quad([gx0, ya, za], [gx1, ya, za], [gx1, yb, zb], [gx0, yb, zb], [0, nn[1], nn[2]], [[0, ya], [4.6, ya], [4.6, yb], [0, yb]], Pm, Q);
      }
      // the jambs down to the ground
      M.wall(gx0, y0, gx1, y0, 0, zSpr, 0, 1, Pm, Q); M.wall(gx1, y1, gx0, y1, 0, zSpr, 0, -1, Pm, Q);
      flatTop(M, gx0, y0, gx1, y1, 7.7, MAT.lead, 0.4);
    }
    // the chests (off the map, or everywhere on the road)
    for (const c of P.chests) {
      if (!forRoad && c.onMap) continue;
      boxWalls(M, c, c.top, MAT.chest, 0, 0, false, 3, 0);
      flatTop(M, c.x0, c.y0, c.x1 + 1, c.y1 + 1, c.top, MAT.chest, 0);
    }
    // the buildings: every facade (on the map too, a hair proud of its cells), roofs, and tops off the map
    for (const b of P.blds) {
      const eps = 0.025;
      if (b.kind === 'chapel') { chapelOutside(M, b, forRoad); continue; }
      const lamp = b.kind === 'house' ? 0.16 : b.kind === 'office' ? 0.3 : 0.42;
      const bay = b.kind === 'house' ? 2.6 : 3.2;
      boxWalls(M, b, b.top, MAT.facade, 2.3, lamp, b.plate, bay, eps);
      if (b.roof === 'flat') {   // the cornice: a plain projecting band at the top, no ornament (B3 P2:553); a string course over the ground floor
        const Pc = [0, MAT.stone, b.seed, -1], Qc = [0, 0, 1, b.top];
        for (const [o, z0, z1] of [[0.32, b.top - 0.55, b.top - 0.12], [0.12, 2.25, 2.4]]) {
          boxSolid(M, b.x0 - o, b.y0 - o, b.x1 + 1 + o, b.y0, z0, z1, Pc, Qc); boxSolid(M, b.x0 - o, b.y1 + 1, b.x1 + 1 + o, b.y1 + 1 + o, z0, z1, Pc, Qc);
          boxSolid(M, b.x0 - o, b.y0, b.x0, b.y1 + 1, z0, z1, Pc, Qc); boxSolid(M, b.x1 + 1, b.y0, b.x1 + 1 + o, b.y1 + 1, z0, z1, Pc, Qc);
        }
      }
      if (b.roof === 'pitch') pitchedRoof(M, b, b.top, b.seed);
      else if (forRoad || !b.onMap) flatTop(M, b.x0, b.y0, b.x1 + 1, b.y1 + 1, b.top, MAT.lead, b.seed);
    }
    choirHall(M);
    mastAndCutter(M);
    // farms on the plain [PROPOSED]: a house and a barn, here and there, never on the roads
    for (let i = 0; i < 60; i++) { const ang = hh(i, 1, 91) * TAU, rr = RC + 60 + hh(i, 2, 91) * 1400, fx = CX + Math.cos(ang) * rr, fy = CY + Math.sin(ang) * rr;
      if (Math.abs(fy - CY) < 40 && fx < CX) continue;
      if (forRoad && inSkirt(fx, fy) || forRoad && inSkirt(fx + 18, fy + 5)) continue;   // not half-buried in the rise
      const hb = { x0: fx, y0: fy, x1: fx + 6, y1: fy + 4, seed: hh(i, 3, 91) }, bb = { x0: fx + 9, y0: fy - 2, x1: fx + 18, y1: fy + 5, seed: hh(i, 4, 91) };
      boxWalls(M, hb, 2.6, MAT.facade, 2.3, 0.1, false, 2.6, 0); pitchedRoof(M, hb, 2.6, hb.seed); boxWalls(M, bb, 3.2, MAT.chest, 0, 0, false, 3, 0); pitchedRoof(M, bb, 3.2, bb.seed); }
    // the low land round the city, out to the horizon: fields in the haze, so the city sits in its plain with no edge
    { const n = 96, z = forRoad ? 0.004 : -0.06, Pm = [0, MAT.plain, 0, -1], Q = [0, 0, 1, 0];
      const inRoad = (x, y) => forRoad && inSkirt(x, y);   // the hill's skirt (below) covers all of its box
      for (let j = 0; j < 4; j++) { const r0 = [RC - 2, RC + 120, RC + 600, RC + 2500][j], r1 = [RC + 120, RC + 600, RC + 2500, RC + 14000][j];
        for (let i = 0; i < n; i++) { const t0 = TAU * i / n, t1 = TAU * (i + 1) / n; if ([[t0, r0], [t1, r0], [t0, r1], [t1, r1], [(t0 + t1) / 2, (r0 + r1) / 2]].every(([t, r]) => inRoad(CX + Math.cos(t) * r, CY + Math.sin(t) * r))) continue; M.quad([CX + Math.cos(t0) * r0, CY + Math.sin(t0) * r0, z], [CX + Math.cos(t1) * r0, CY + Math.sin(t1) * r0, z], [CX + Math.cos(t1) * r1, CY + Math.sin(t1) * r1, z], [CX + Math.cos(t0) * r1, CY + Math.sin(t0) * r1, z], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], Pm, Q); } } }
    // the hill's skirt (from the road only): the low land's fields laid over the rise round the road map and on its lower
    // slopes, so from your feet to the city it is one country of fields and hedges; the pasture on the crest (x < 36, which
    // is a hedge line of the fields' own pattern) and the road stay the map's own ground
    if (forRoad) {
      const ox = -OFF[ROAD].x, oy = -OFF[ROAD].y, Pm = [0, MAT.plain, 0, -1], Q = [0, 0, 1, 0];
      const xs = [], ys = [];
      for (let x = -RISE.west - 20; x < 0; x += 8) xs.push(x); for (let x = 0; x < ROAD_W; x += 6) xs.push(x); xs.push(ROAD_W);
      for (let y = -RISE.side - 16; y < 0; y += 8) ys.push(y); for (let y = 0; y <= ROAD_H; y += 4) { if (y === ROAD_Y) ys.push(ROAD_Y - 2, ROAD_Y + 3); else ys.push(y); }
      for (let y = ROAD_H + 8; y <= ROAD_H + RISE.side + 16; y += 8) ys.push(y);
      ys.sort((a, b) => a - b);
      const lift = (x, y) => (x >= 0 && x <= ROAD_W && y >= 0 && y <= ROAD_H) ? 0.06 + 0.0004 * x : 0.004;   // over the map's ground: just above it
      for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < xs.length; i++) {
        const x0 = xs[i], x1 = xs[i + 1], y0 = ys[j], y1 = ys[j + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        const inMap = mx > 0 && mx < ROAD_W && my > 0 && my < ROAD_H;
        if (inMap && (mx < 36 || (my > ROAD_Y - 2 && my < ROAD_Y + 3))) continue;   // the crest's pasture and the road itself
        const z = (x, y) => riseAt(x, y) + lift(mx, my);
        const z00 = z(x0, y0), z10 = z(x1, y0), z11 = z(x1, y1), z01 = z(x0, y1);
        const n = nrm3([-((z10 - z00) + (z11 - z01)) / (2 * (x1 - x0)), -((z01 - z00) + (z11 - z10)) / (2 * (y1 - y0)), 1]);
        M.quad([ox + x0, oy + y0, z00], [ox + x0, oy + y1, z01], [ox + x1, oy + y1, z11], [ox + x1, oy + y0, z10], n, [[0, 0], [0, 1], [1, 1], [1, 0]], Pm, Q);
      }
    }
    // the flocks round the giants (scale against the 600-footers), rooks or pigeons, wheeling [PROPOSED]
    for (let f = 0; f < 3; f++) for (let i = 0; i < 26; i++) {
      const Pb = [0, MAT.bird, f * 2.1 + i * 0.23 + hh(i, f, 61), (f === 1 ? -1 : 1) * (0.05 + 0.02 * f)], Qb = [CX + (f - 1) * 6, CY + (f - 1) * 4, 44 + f * 9 + hh(i, f, 62) * 7, 52 + f * 14 + hh(i, f, 63) * 10];
      M.tri([0.25, 0, 0], [-0.18, 0, 0], [0, 0.42, 1], [0, 0, 1], [0, 0], [0, 0], [0, 0], Pb, Qb);
      M.tri([0.25, 0, 0], [0, -0.42, 1], [-0.18, 0, 0], [0, 0, 1], [0, 0], [0, 0], [0, 0], Pb, Qb);
    }
    // Ambrose's stall at the square's south-east corner: a counter, the copper urn, the faded striped awning
    { const Pw = [0, MAT.wood, 0.7, -1], Qw = [0, 0, 1, 0];
      boxSolid(M, 211.4, 113.6, 213.0, 114.3, 0, 0.62, Pw, Qw);
      shaft(M, 212.1, 113.95, 0.16, 0.62, 1.05, [0, MAT.brass, 0.3, -1], Qw);
      M.quad([210.9, 113.2, 1.75], [214.6, 113.2, 1.75], [214.6, 116.6, 2.25], [210.9, 116.6, 2.25], nrm3([0, -0.5, 3.4]), [[0, 0], [3.7, 0], [3.7, 3.4], [0, 3.4]], [0, MAT.awning, 0, -1], Qw);
      for (const [px, py] of [[211, 113.3], [214.5, 113.3]]) boxSolid(M, px - 0.03, py - 0.03, px + 0.03, py + 0.03, 0, 1.75, [0, MAT.iron, 0, -1], Qw); }
    // the waymark on the west road (only from the road), two miles out (B4 P2:3116)
    if (forRoad) { const wx = 9.2 - OFF[ROAD].x, wy = ROAD_Y + 3.2 - OFF[ROAD].y, gz = riseAt(9.2, ROAD_Y + 3.2) + 0.45; boxSolid(M, wx - 0.25, wy - 0.18, wx + 0.25, wy + 0.18, gz - 0.5, gz + 0.9, [0, MAT.stone, 0.8, -1], [0, 0, 1, 0]); }
    return new Float32Array(M.a);
  }
  // the Choir-Hall [PROPOSED look: the books give its steps and the bellows under it]: a great round drum of pale stone with
  // tall windows, a shallow lead roof
  function choirHall(M) {
    ringWall(M, CX, CY, HALLR + 0.75, 0, 20, 48, 0, TAU, MAT.hallStone, 6.4, 0.45, 2.6, false, null);
    const n = 48, zt = 20, zr = 28;
    for (let i = 0; i < n; i++) {
      const t0 = TAU * i / n, t1 = TAU * (i + 1) / n, R = HALLR + 1.2;
      const a = [CX + Math.cos(t0) * R, CY + Math.sin(t0) * R, zt], b = [CX + Math.cos(t1) * R, CY + Math.sin(t1) * R, zt], c = [CX, CY, zr];
      M.tri(b, a, c, nrm3(cross(sub(a, b), sub(c, b))), [0, 0], [1, 0], [0.5, 1], [0, MAT.lead, 0, -1], [0, 0, 1, 0]);
    }
  }
  // the Arbiterium's mast on its roof (B3 P2:523): iron, sixty feet, the mooring-ring at its head, the winch-house at its foot;
  // a Justiciary cutter at the ring [PROPOSED: in Harvestmonth "skyships come and go"], riding downwind (east)
  function mastAndCutter(M) {
    const mx = 183.5, my = 70.5, z0 = 9.6, z1 = 19.6, Pi = [0, MAT.iron, 0, -1], Q = [0, 0, 1, 0];
    for (let k = 0; k < 4; k++) {   // a tapering square spire of four legs
      const a = k * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, rb = 1.6, rt = 0.18;
      const A = [mx + Math.cos(a) * rb, my + Math.sin(a) * rb, z0], B = [mx + Math.cos(b) * rb, my + Math.sin(b) * rb, z0];
      const C = [mx + Math.cos(b) * rt, my + Math.sin(b) * rt, z1], D = [mx + Math.cos(a) * rt, my + Math.sin(a) * rt, z1];
      M.quad(A, B, C, D, nrm3(cross(sub(B, A), sub(D, A))), [[0, 0], [1, 0], [1, 1], [0, 1]], Pi, Q);
    }
    ringWall(M, mx, my, 0.55, z1 - 0.2, z1 + 0.25, 16, 0, TAU, MAT.iron, 0, 0, 1, false, null);   // the ring
    boxWalls(M, { x0: mx - 3.5, y0: my - 2, x1: mx - 1.5, y1: my + 1, front: 2, door: null, seed: 0.2 }, z0 + 2.2, MAT.facade, 0, 0, false, 3, 0);
    flatTop(M, mx - 3.5, my - 2, mx - 0.5, my + 2, z0 + 2.2, MAT.lead, 0.2);
    // the cutter: an envelope 22 units long, a gondola under it, the line to the ring
    const ex = mx + 15, ey = my + 1.5, ez = z1 + 1.5, L = 11, R = 3.2, nA = 20, nL = 12;
    const env = (i, j) => { const u = -1 + 2 * i / nL, th = TAU * j / nA, rr = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4))); return [ex + u * L, ey + Math.cos(th) * rr, ez + Math.sin(th) * rr * 0.92]; };
    for (let i = 0; i < nL; i++) for (let j = 0; j < nA; j++) {
      const A = env(i, j), B = env(i + 1, j), C = env(i + 1, j + 1), D = env(i, j + 1);
      const n = nrm3([0, Math.cos(TAU * (j + 0.5) / nA), Math.sin(TAU * (j + 0.5) / nA)]);
      const s = TAU * R / nA, Pq = [0, MAT.envelope, 0, -1], Qq = [5.5 * L / nL * nL / 2 - 0, 0, 0, 0];
      // uv: x along the hull, y round it; the scale's centre on the south flank
      M.quad(A, B, C, D, n, [[i * 2 * L / nL, j * s], [(i + 1) * 2 * L / nL, j * s], [(i + 1) * 2 * L / nL, (j + 1) * s], [i * 2 * L / nL, (j + 1) * s]], Pq, [L, 0.25 * TAU * R, 0, 0]);
    }
    const gz = ez - R * 0.92 - 1.4;
    for (const [x0, x1, y0, y1] of [[ex - 4, ex + 3.5, ey - 0.9, ey + 1.3]]) {
      const P2 = [0, MAT.wood, 0.6, -1], Q2 = [0, 0, 1, 0];
      M.wall(x1, y0, x0, y0, gz, gz + 1.3, 0, -1, P2, Q2); M.wall(x0, y1, x1, y1, gz, gz + 1.3, 0, 1, P2, Q2);
      M.wall(x0, y0, x0, y1, gz, gz + 1.3, -1, 0, P2, Q2); M.wall(x1, y1, x1, y0, gz, gz + 1.3, 1, 0, P2, Q2);
      M.quad([x0, y1, gz], [x1, y1, gz], [x1, y0, gz], [x0, y0, gz], [0, 0, -1], [[0, 0], [1, 0], [1, 1], [0, 1]], P2, Q2);
    }
    // the line from the bow to the ring
    const bx = ex - L, A = [bx, ey - 0.05, ez], B = [bx, ey + 0.05, ez], C = [mx, my + 0.05, z1], D = [mx, my - 0.05, z1];
    M.quad(A, B, C, D, [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, MAT.iron, 0, -1], [0, 0, 1, 0]);
    M.quad(A, B, [C[0], C[1], C[2] - 0.08], [D[0], D[1], D[2] - 0.08], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, MAT.iron, 0, -1], [0, 0, 1, 0]);
  }
  // the Chapel from outside: old massive walls with deep buttresses, and the roof all of glass on copper and steel ribs
  function chapelOutside(M, b) {
    const X0 = b.x0 - 0.03, Y0 = b.y0 - 0.03, X1 = b.x1 + 1.03, Yn = b.y0 + VY1, zt = CZT;
    boxWalls(M, { x0: b.x0, y0: b.y0, x1: b.x1, y1: Yn - 1, front: 0, door: b.door, seed: b.seed }, zt, MAT.old, 99, 0, false, 4, 0.03);
    // deep buttresses down both long sides, stepping in as they rise
    const Pm = [0, MAT.old, 0.1, -1], Q = [0, 0, 4, 12];
    for (let y = b.y0 + VY0 + BAYL; y < Yn - 0.5; y += BAYL) for (const [x, nx] of [[X0, -1], [X1, 1]]) {
      const xa = nx < 0 ? x - 2.2 : x, xb = nx < 0 ? x : x + 2.2, xo = nx < 0 ? xa : xb;
      M.wall(xa, y + 0.7, xb, y + 0.7, 0, 12, 0, 1, Pm, Q); M.wall(xb, y - 0.7, xa, y - 0.7, 0, 12, 0, -1, Pm, Q);
      if (nx < 0) M.wall(xo, y - 0.7, xo, y + 0.7, 0, 8, -1, 0, Pm, Q); else M.wall(xo, y + 0.7, xo, y - 0.7, 0, 8, 1, 0, Pm, Q);
      const xi = nx < 0 ? xb : xa;
      M.quad([xo, y - 0.7, 8], [xo, y + 0.7, 8], [xi, y + 0.7, 12], [xi, y - 0.7, 12], nrm3([nx * 4, 0, 2.2]), [[0, 0], [1, 0], [1, 1], [0, 1]], Pm, Q);
    }
    chapelVault(M, b.x0, b.y0, false); vaultEnds(M, b.x0, b.y0, false);
    // the apse outside: a half-octagon of old stone to 21, its roof a lead half-cone
    const nA = 8, ax = b.x0 + AP.x, ay = b.y0 + AP.y, R = AP.r + 0.6;
    for (let k = 0; k < nA; k++) {
      const a0 = k / nA * Math.PI, a1 = (k + 1) / nA * Math.PI, A = [ax + Math.cos(a0) * R, ay + Math.sin(a0) * R], B = [ax + Math.cos(a1) * R, ay + Math.sin(a1) * R];
      M.wall(B[0], B[1], A[0], A[1], 0, 21, Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), [0, MAT.old, 0.4, -1], [0, 0, 4, 21]);
      M.tri([A[0], A[1], 21], [B[0], B[1], 21], [ax, ay, 27], nrm3([Math.cos((a0 + a1) / 2) * 6, Math.sin((a0 + a1) / 2) * 6, R]), [0, 0], [1, 0], [0.5, 1], [0, MAT.lead, 0, -1], [0, 0, 1, 0]);
    }
  }


  // ---- GL state and the pass
  const SKY_VS = `
out vec2 vNdc;
void main() { vec2 p = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0); vNdc = p; gl_Position = vec4(p, 1.0, 1.0); }`;
  const SKY_FS = COMMON + SHADE.replace(/vec3 o179Lit[\s\S]*$/, '') + `
in vec2 vNdc; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
void main() {
  vec4 a = uInvViewProj * vec4(vNdc, 1.0, 1.0), b = uInvViewProj * vec4(vNdc, -1.0, 1.0);
  vec3 vd = normalize(a.xyz / a.w - b.xyz / b.w);
  oColor = vec4(o179Sky(vd), 1.0); oAux = vec4(1.0 / 255.0, 0.0, 0.0, 1.0);
}`;
  const GLS = { skyProg: null, pipeProg: null, meshProg: null, tpl: {}, inst: { vbo: null, n: 0, data: null, key: '' }, mesh: {}, sortAt: null, ms: 0 };
  function initGL(gl) {
    GLS.pipeProg = R3D.program(PIPE_VS, PIPE_FS, {});
    GLS.skyProg = R3D.program(SKY_VS, SKY_FS, {});
    GLS.skyVao = gl.createVertexArray();
    GLS.meshProg = R3D.program(MESH_VS, MESH_FS, {});
    GLS.tpl = {}; GLS.mesh = {}; GLS.inst = { vbo: null, n: 0, data: null, key: '', big: 0 };
  }
  function templateGL(gl, N) {
    if (GLS.tpl[N]) return GLS.tpl[N];
    const t = pipeTemplate(N), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, t.v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t.i, gl.STATIC_DRAW);
    if (!GLS.inst.vbo) GLS.inst.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, GLS.inst.vbo);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
    gl.bindVertexArray(null);
    return (GLS.tpl[N] = { vao, n: t.i.length, vb, ib });
  }
  // the instances, sorted far to near from where the eye is (re-sorted when it has moved), small ones first then big
  function sortInstances(gl, ex, ey, off) {
    const P = plan(), list = P.pipes.map((p, i) => i);
    const d = P.pipes.map((p) => Math.hypot(p.x + off.x - ex, p.y + off.y - ey));
    list.sort((a, b) => d[b] - d[a]);
    const small = list.filter((i) => P.pipes[i].r < 0.9), big = list.filter((i) => P.pipes[i].r >= 0.9);
    const data = new Float32Array(P.pipes.length * 8); let o = 0;
    for (const i of small.concat(big)) { const p = P.pipes[i]; data.set([p.x, p.y, p.r, p.z0, p.z1, p.mouthA, p.open, p.seed], o); o += 8; }
    gl.bindBuffer(gl.ARRAY_BUFFER, GLS.inst.vbo); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    GLS.inst.n = P.pipes.length; GLS.inst.small = small.length;
  }
  function meshGL(gl, id) {
    if (GLS.mesh[id]) return GLS.mesh[id];
    const data = id === CHAPEL ? (() => { const M = new Mesh(); chapelInside(M); return new Float32Array(M.a); })() : buildStatic(id === ROAD);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const st = 64;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, st, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, st, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, st, 32);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, st, 48);
    gl.bindVertexArray(null);
    return (GLS.mesh[id] = { vao, vb, n: data.length / 16 });
  }
  const FOG = { [CITY]: [70, 0.38], [ROAD]: [60, 0.22], [CHAPEL]: [200, 1] };
  OFF[CHAPEL] = { x: 0, y: 0 };
  function canvasTex(gl, k, paint) {
    GLS.tex = GLS.tex || {}; if (GLS.tex[k]) return GLS.tex[k];
    const cv = paint(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return (GLS.tex[k] = t);
  }
  function glassTex(gl) {
    if (GLS.glassTex) return GLS.glassTex;
    const cv = paintGlass(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return (GLS.glassTex = t);
  }
  const LOOK = { sheen: 0.75, lamp: 1, haze: 1, roadHaze: 0.3, hz: 1, sky: 1 };
  const grey = () => { try { const w = typeof Weather !== 'undefined' ? Weather.state : 'overcast'; return w !== 'clear'; } catch (e) { return true; } };
  function setU(gl, prog, F, id) {
    const p = prog.p, off = OFF[id];
    if (!prog._u) prog._u = { o: gl.getUniformLocation(p, 'uO179'), b: gl.getUniformLocation(p, 'uO179b'), sky: gl.getUniformLocation(p, 'uO179Sky') };
    const f = FOG[id];
    gl.uniform4f(prog._u.o, off.x, off.y, f[0], f[1]);
    if (prog._u.e === undefined) prog._u.e = gl.getUniformLocation(p, 'uO179e');
    if (prog._u.e) gl.uniform4f(prog._u.e, WRIT.t, 0, 0, 0);
    if (prog._u.b) gl.uniform4f(prog._u.b, LOOK.sheen, LOOK.lamp * lampK(), LOOK.haze * (id === ROAD ? LOOK.roadHaze : 1), (grey() ? LOOK.hz : LOOK.hz * 0.4) * (id === ROAD ? 0.45 : 1));
    if (prog._u.c === undefined) { prog._u.c = gl.getUniformLocation(p, 'uO179c'); prog._u.glass = gl.getUniformLocation(p, 'uO179Glass'); prog._u.mural = gl.getUniformLocation(p, 'uO179Mural'); }
    if (prog._u.c) { const sa = sunAmt(); gl.uniform4f(prog._u.c, id === CHAPEL ? 1 : 0, sa.k, 0, 0); }
    if (prog._u.mural) { gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, canvasTex(gl, 'mural', paintMural)); gl.uniform1i(prog._u.mural, 8); gl.activeTexture(gl.TEXTURE0); }
    if (prog._u.glass) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, glassTex(gl)); gl.uniform1i(prog._u.glass, 7); gl.activeTexture(gl.TEXTURE0); }
    if (prog._u.sky) { const e = F.env || {}; const k = (e.skyDay != null ? e.skyDay : 0.7); gl.uniform3f(prog._u.sky, 0.6 * k, 0.64 * k, 0.7 * k); }
  }
  // lamps: lit at the eighth hour of the morning (B3 P2:553), fewer by midday, all of them from dusk
  function lampK() { const h = hasG() ? G.tod * 24 : 8; return h < 9.5 || h > 17.5 ? 1.15 : h < 11 ? 0.8 : h > 16 ? 0.85 : 0.45; }
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pass = {
    name: 'organum179', order: 26,
    init(gl) { try { initGL(gl); } catch (e) { warnOnce('init', e); } },
    enabled(F) { return on() && !!F.map && isOurs(F.map.id); },
    draw(gl, F) {
      const t0 = now(), id = F.map.id, off = OFF[id];
      if (!GLS.pipeProg || !GLS.pipeProg.p || !GLS.meshProg || !GLS.meshProg.p) return;
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      if (id === CHAPEL) {
        const mesh = meshGL(gl, id);
        R3D.use(GLS.meshProg); setU(gl, GLS.meshProg, F, id);
        gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); gl.bindVertexArray(null);
        GLS.ms = now() - t0; return;
      }
      // the grey sky over the city (only where nothing has been drawn: depth 1), on grey days
      if (grey() && LOOK.sky && GLS.skyProg && GLS.skyProg.p) {
        gl.depthMask(false);
        R3D.use(GLS.skyProg); setU(gl, GLS.skyProg, F, id);
        gl.bindVertexArray(GLS.skyVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.depthMask(true);
      }
      // the static mesh
      const mesh = meshGL(gl, id);
      R3D.use(GLS.meshProg); setU(gl, GLS.meshProg, F, id);
      gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
      // the pipes
      const small = templateGL(gl, 12), big = templateGL(gl, 28);
      const c = F.cam, key = id;
      if (GLS.inst.key !== key || !GLS.sortAt || Math.hypot(c.x - GLS.sortAt[0], c.y - GLS.sortAt[1]) > 6) { sortInstances(gl, c.x, c.y, off); GLS.inst.key = key; GLS.sortAt = [c.x, c.y]; }
      R3D.use(GLS.pipeProg); setU(gl, GLS.pipeProg, F, id);
      // the instance attributes start at the right place for each template
      gl.bindVertexArray(small.vao); gl.bindBuffer(gl.ARRAY_BUFFER, GLS.inst.vbo);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      if (GLS.inst.small) gl.drawElementsInstanced(gl.TRIANGLES, small.n, gl.UNSIGNED_SHORT, 0, GLS.inst.small);
      gl.bindVertexArray(big.vao); gl.bindBuffer(gl.ARRAY_BUFFER, GLS.inst.vbo);
      const ob = GLS.inst.small * 32;
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, ob); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, ob + 16);
      const nb = GLS.inst.n - GLS.inst.small; if (nb > 0) gl.drawElementsInstanced(gl.TRIANGLES, big.n, gl.UNSIGNED_SHORT, 0, nb);
      gl.bindVertexArray(null);
      GLS.ms = now() - t0;
    },
    dispose() { GLS.glassTex = null; GLS.tex = {}; GLS.tpl = {}; GLS.mesh = {}; GLS.inst = { vbo: null, n: 0, data: null, key: '' }; GLS.sortAt = null; },
  };

  // the sun through the glass: pools of colour on what is drawn, and shafts in the air (after the people, order 45)
  const LGL = { prog: null, fb: null, depth: null, w: 0, h: 0, vao: null, ms: 0 };
  const lightPass = {
    name: 'organum179light', order: 45,
    init(gl) { try { LGL.prog = R3D.program(LIGHT_VS, LIGHT_FS_SRC(), {}); LGL.vao = gl.createVertexArray(); LGL.fb = null; LGL.depth = null; LGL.w = 0; } catch (e) { warnOnce('light init', e); } },
    enabled(F) { return on() && !plain() && !!F.map && F.map.id === CHAPEL && sunAmt().k > 0.001; },
    draw(gl, F) {
      const t0 = now(); LGL.n = (LGL.n || 0) + 1; if (!LGL.prog || !LGL.prog.p) return;
      const sc = R3D.resolveScene(gl, F) || F.targets.scene;
      if (!LGL.fb || LGL.w !== sc.w || LGL.h !== sc.h) {
        if (LGL.fb) { gl.deleteFramebuffer(LGL.fb); gl.deleteTexture(LGL.depth); }
        LGL.depth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, LGL.depth);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, sc.w, sc.h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        LGL.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, LGL.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, LGL.depth, 0);
        gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
        LGL.w = sc.w; LGL.h = sc.h;
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sc.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, LGL.fb);
      gl.blitFramebuffer(0, 0, sc.w, sc.h, 0, 0, sc.w, sc.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]);
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);
      R3D.use(LGL.prog);
      const P = LGL.prog;
      if (!P._u) P._u = { d: gl.getUniformLocation(P.p, 'uO179Depth'), s: gl.getUniformLocation(P.p, 'uO179Sun'), l: gl.getUniformLocation(P.p, 'uO179L'), g: gl.getUniformLocation(P.p, 'uO179Glass'), o: gl.getUniformLocation(P.p, 'uO179') };
      const sd = sunDir(), sa = sunAmt();
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, LGL.depth); gl.uniform1i(P._u.d, 6);
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, glassTex(gl)); gl.uniform1i(P._u.g, 7); gl.activeTexture(gl.TEXTURE0);
      gl.uniform4f(P._u.s, sd[0], sd[1], sd[2], sa.k);
      gl.bindVertexArray(LGL.vao);
      // the pools: the lit colour of what is there, lifted by the glass's colour (dst + dst * src)
      gl.blendFunc(gl.DST_COLOR, gl.ONE); gl.uniform4f(P._u.l, sa.grey, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the shafts: light added to the air (none in Low)
      if (!(typeof GFX !== 'undefined' && GFX.preset === 'low')) { gl.blendFunc(gl.ONE, gl.ONE); gl.uniform4f(P._u.l, sa.grey, 1, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      LGL.ms = now() - t0;
    },
    dispose() { LGL.fb = null; LGL.depth = null; LGL.w = 0; },
  };

  // ================================================================================================ THE LIFE OF THE CITY
  // Harvestmonth 419, Rootday the 7th [PROPOSED date]: before every scene the books set here (brief §1). The people are
  // transient (never saved), restaged on every load from the stage of the clerk's day (G.flags.p179, a small integer).
  const L = {
    day: S('Rootday, the seventh of Harvestmonth, 419. Your first day.'),
    cardH: S('The west road'),
    card: S('You have walked since before light, with your letter of appointment in your coat: a new clerk of the Office of the Catalogue, to present himself at the Office on the south side of Registry Square on Rootday morning. The road comes over the last low rise, and there it is across the plain: not a city. An instrument. The wind from the Woods is at your back, and it goes on ahead of you into the mouths of the pipes, and the whole plain breathes.'),
    cardGo: S('Walk on to the west gate'),
    j0: S('My first day at the Office of the Catalogue. Present myself on the south side of Registry Square, Rootday morning.'),
    waymark: S('A waymark by the road: THE ORGANUM, II MILES. Someone has scratched the miles out and written under them, very small: you will hear it first.'),
    gate: S('The west gate: an arch of grey stone under a short rank of grey pipes. A proctor in grey oilcloth reads your letter, all of it, and gives it back. "Registry Square. Straight on. The Office is the south side." He does not say anything else.'),
    proctor: S('A proctor: grey oilcloth, silver mesh over the face, a felted rod. He does not look at you.'),
    plaque: S('A brass plaque on a house front, worn dull: IN THIS STREET, IN 389, WHEN THE EDICT OF SYMMETRY WAS PROCLAIMED, THE CITY PLAYED FOR NINE HOURS. Under it someone has put a small bunch of dried lavender, held with a pin.'),
    square: S('Registry Square. Four sides of grey stone, four storeys, no ornament, a brass plate by every door; the paving grey. Clerks cross in twos and threes with ledgers under their arms, and they do not talk. Nobody in Registry Square talks in the open; it is not done.'),
    ambrose: S('Ambrose'),
    ambroseLook: S('A small round man of seventy with white whiskers and a leather apron, behind a copper urn, under a striped awning so faded you cannot tell what colour the stripes were.'),
    coffee: S('Ambrose pours without asking: black, a little sugar, in a thick white cup with a chip on the rim. He does not ask your name, or what you do. The coffee is very hot and very good.'),
    coffee2: S('Ambrose is already reaching for a white cup. He still does not ask your name.'),
    office: S('The Office of the Catalogue'),
    officeDoor: S('A brass plate by the door: OFFICE OF THE CATALOGUE. The new clerks go in at this door on Rootday.'),
    hall: S('A long grey building with no plate on its plain grey door. Nobody in the square looks at it.'),
    hallDoor: S('The door of the long grey building, grey-painted oak, the brass knob worn bright by thousands of hands'),
    addrH: S('The Rootday address'),
    addr: S('Eleven new clerks stand in a row in a room on the ground floor, under lamps lit at the eighth hour. The Registrar-General comes in: a small man, small the way a sparrow is small, neat, in a coat of very good grey cloth, with ink on his right hand to the second knuckle and kind pale tired eyes. He speaks softly and dryly, like a pen moving on paper, for exactly as long as it takes. At the end he says what he says every Rootday: "Every name is a unit." Then he thanks them, and goes back up to the fourth floor.'),
    addrGo: S('Go up to your desk'),
    teaH: S('Tea'),
    tea: S('Your hands are shaking a little at the new desk. A woman in a grey cardigan, with grey hair pinned up and spectacles on a chain, brings you a cup of tea and sits down beside you with her knitting, something long and blue, needles going click, click, click. She talks to you very kindly about nothing at all until your hands stop. "Deputy Registrar Vell, dear," she says when she gets up. "Hester. You\'ll do."'),
    teaGo: S('Rule your first page'),
    ruleH: S('Your first page'),
    rule: S('The clerk at the next desk shows you how the Office rules a page: three-quarters of an inch, and a double rule in red. You rule twenty pages. You are not told what will be written on them.'),
    ruleGo: S('Work on toward the writ'),
    errandH: S('A docket for the Hall'),
    errand: S('A senior clerk gives you a docket in a buff folder. "Across the square. The long grey building on the east side, no plate on the door. Receiving is the counter on the ground floor. Get it stamped and come straight back." He says it as if it were nothing, and it is nothing.'),
    errandGo: S('Take the docket across the square'),
    recv: S('Receiving and Carriage'),
    recvIn: S('A long room under clerestory windows, lamps lit all down it on brass arms, a long counter like a bank\'s; behind it clerks at desks, in front of it crates on the stone floor in rows, nailed shut, stencilled. It smells, under the ink and the floor polish, faintly of honey.'),
    counterWoman: S('The clerk at the counter: a woman of forty with a pen behind her ear and ink on her fingers'),
    stamp: S('The woman at the counter takes your docket, reads it, opens a drawer, and presses a red wax seal onto it with a brass die: a key crossed with a quill, inside a ring. "Thank you," she says, and does not look up again. That is as far as Receiving goes for a clerk of the Office.'),
    crates: S('Wooden crates in rows on the stone floor, nailed shut and stencilled. Some say GLASS — FRAGILE and are packed in straw. Put your ear close to the others and there is something, very faint, like voices a long way off. The clerks at the desks never look up.'),
    stair: S('A stone stair goes up at the end of the room. It is not for you: Receiving is the counter.'),
    back: S('Go back across the square to the Office with the stamped docket.'),
    endH: S('The lamps'),
    end: S('You give in the docket. The afternoon goes by in ruled pages. When the lamps are lit all down the long desks, the senior clerk says, "That will do for a first day," and you put on your coat and go out into Registry Square, where the pipes are breathing in the dusk, and you find you have already stopped hearing them.'),
    endGo: S('Leave the extra'),
    result: S('A first day at the Office of the Catalogue: the address, the tea, the writ, a docket stamped in red wax.'),
    clerk: S('A clerk of the Office with a ledger under his arm. He does not talk; nobody talks in the open here.'),
    clerkW: S('A clerk of the Office, a woman, with a ledger under her arm. She does not look at you.'),
    traveller: S('A traveller on the west road'),
    pray: S('Someone at prayer, very still, under the coloured light.'),
    prayHead: S('The reserved rows at the front: the Synod\'s officers, judges in black and priests in white, and the heads of the Offices in grey behind them. Nobody else sits there.'),
    chapelPriest: S('A priest of the Church at the altar rail, saying the hour\'s office in one long note.'),
    objGate: S('Go in by the west gate'),
    objSquare: S('Registry Square: the Office is on the south side'),
    objHall: S('Take the docket to Receiving, in the long grey building on the east side of the square'),
    objBack: S('Back to the Office with the stamped docket'),
  };
  const fl = (k) => (hasG() ? (G.flags[k] | 0) : 0);
  // the weather (js/weather183.js, another team's, read through a guard): wind 0..1, dir it blows from (270 west), sun 0..1
  const wx = () => { try { if (typeof WEATHER183 !== 'undefined' && WEATHER183.at) return WEATHER183.at(hasG() ? G.mapId : CITY) || null; } catch (e) { /* none */ } return null; };
  const WX0 = { wind: 0.4, dir: 270, rain: 0, cloud: 0.8, sun: 0.2 };
  // the breath is the wind in the pipes' mouths, from the Woods: loud as the wind, and only as it comes from the west
  function breathK() { const w = wx() || WX0; return clamp(+w.wind || 0, 0, 1) * Math.max(0, Math.cos(((+w.dir || 0) - 270) * Math.PI / 180)); }
  // the writ's chord (the owner, 8 Dec: the organ is heard only when a law is passed; B4 P2:3110 "Every decree, every writ,
  // every verdict of the Arbiterium had a chord"; B4 P2:3284 a writ "shaken the coins in his pocket"). On the clerk's day
  // the Arbiterium passes one writ, at the tenth hour [PROPOSED: the hour and the writ].
  const WRIT = { h: 10.5, text: S('The writ\'s chord: every pipe in the city at once, a great chord that shakes the windows in their leads, held and held. Across the square every clerk looks up. The Arbiterium has passed a writ: the rates of carriage on the Cloister road are fixed, from the first of Ashfall.'), t: -1, fired: 0 };
  const setf = (k, v) => { if (hasG()) G.flags[k] = clamp(v | 0, 0, 99); };
  const stage = () => fl('p179');
  // ---- the people's pictures: the clerks in Office grey, Ambrose (made from the game's own people, recoloured)
  function paintPeople() {
    const make = (name, base, fn) => {
      if (typeof Engine === 'undefined' || !Engine.sprites || Engine.sprites[name] || !Engine.sprites[base]) return;
      const sp = Engine.sprites[base], d = new Uint32Array(sp.data);
      for (let i = 0; i < d.length; i++) { const px = d[i]; if ((px >>> 24) < 8) continue; const r = px & 255, g = (px >> 8) & 255, b = (px >> 16) & 255, o = fn(r, g, b, i % sp.w, (i / sp.w) | 0, sp.w, sp.h); d[i] = ((px & 0xff000000) | (clamp(o[2], 0, 255) << 16) | (clamp(o[1], 0, 255) << 8) | clamp(o[0], 0, 255)) >>> 0; }
      Engine.addSprite(name, { w: sp.w, h: sp.h, data: d, hs: sp.hs, cx: sp.cx, dy: sp.dy });
    };
    const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
    const skin = (r, g, b) => r > g + 18 && r > b + 30 && r > 110;
    const grey = (r, g, b, x, y, w, h) => (y < h * 0.24 && skin(r, g, b)) ? [r, g, b] : (() => { const l = lum(r, g, b); return [52 + l * 0.42, 54 + l * 0.42, 60 + l * 0.44]; })();
    make('p179_clerk', 'townsman', grey); make('p179_clerkw', 'townswoman', grey);
    const white = (r, g, b, x, y, w, h) => (y < h * 0.24 && skin(r, g, b)) ? [r, g, b] : (() => { const l = lum(r, g, b); return [150 + l * 0.38, 146 + l * 0.38, 138 + l * 0.36]; })();
    const gold = (r, g, b, x, y, w, h) => (y < h * 0.24 && skin(r, g, b)) ? [r, g, b] : (() => { const l = lum(r, g, b); return Math.abs(x - w / 2) < w * 0.07 && y > h * 0.3 ? [200, 160, 70] : [160 + l * 0.34, 154 + l * 0.34, 140 + l * 0.3]; })();
    const black = (r, g, b, x, y, w, h) => (y < h * 0.24 && skin(r, g, b)) ? [r, g, b] : (() => { const l = lum(r, g, b); return Math.abs(x - w / 2) < w * 0.05 && y > h * 0.3 && y < h * 0.6 ? [170, 172, 178] : [26 + l * 0.22, 26 + l * 0.22, 32 + l * 0.24]; })();
    make('p179_officer', 'townsman', black);   // [PROPOSED] a Synod judge's black, a silver chain of office down the front
    make('p179_chor', 'townswoman', white); make('p179_canon', 'deacon', gold); make('p179_canon_up', 'deacon_a1', gold);
    make('p179_ambrose', 'townsman', (r, g, b, x, y, w, h) => { if (y < h * 0.24) return skin(r, g, b) ? [r, g, b] : [222, 220, 214]; const l = lum(r, g, b); return y > h * 0.35 && y < h * 0.8 && Math.abs(x - w / 2) < w * 0.22 ? [88 + l * 0.3, 60 + l * 0.2, 40 + l * 0.15] : [70 + l * 0.4, 66 + l * 0.4, 62 + l * 0.4]; });
  }
  // ---- walkers: people who go to and fro along fixed rounds (never saved; their place comes from the clock)
  const keyed = (m, k) => (m && m.entities || []).find((e) => e && e._p179 === k);
  function put(m, k, e) { let have = keyed(m, k); if (have) return have; have = Object.assign({ kind: 'deco', solid: false, radius: 0.3, scale: 1 }, e, { transient: true, _p179: k }); m.entities.push(have); return have; }
  function dropAll(m) { if (!m) return; for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._p179) m.entities.splice(i, 1); }
  // a round is a closed list of points; a walker at speed v, offset o along it; posAt gives where it is at a time
  function posAt(R, t) { let tot = 0; const seg = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); tot += l; } let d = ((t % tot) + tot) % tot; for (let i = 0; i < R.length; i++) { if (d <= seg[i]) { const a = R[i], b = R[(i + 1) % R.length], k = d / seg[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= seg[i]; } return [R[0][0], R[0][1], 0]; }
  const WALK = [];
  function walker(m, k, sprite, R, v, o, label, extra) { const e = put(m, k, Object.assign({ sprite, label, look: label, use: 'p179_look' }, extra || {})); e._r = R; e._v = v; e._o = o; WALK.push(e); return e; }
  function stageCity(m) {
    WALK.length = 0;
    // clerks in twos and threes: round the square, along the main street, through the lanes
    const sq = [[180, 86], [212, 86], [212, 114], [180, 114]], mainSt = [[40, 99], [176, 99], [176, 102], [40, 102]];
    const hr = hasG() ? G.tod * 24 : 9, busy = (hr >= 7.5 && hr < 9.5) || (hr >= 12 && hr < 13.5) || (hr >= 17 && hr < 18.5);
    for (let g = 0; g < (busy ? 12 : 6); g++) for (let i = 0; i < 2 + (g % 2); i++) walker(m, 'sq' + g + '_' + i, i === 1 ? 'p179_clerkw' : 'p179_clerk', sq, 1.1, g * (busy ? 10.5 : 21) + i * 0.9, i === 1 ? L.clerkW : L.clerk, { _dy: i * 0.7 });
    for (let g = 0; g < 7; g++) for (let i = 0; i < 2; i++) walker(m, 'ms' + g + '_' + i, i ? 'p179_clerkw' : 'p179_clerk', mainSt, 1.25, g * 40 + i * 0.8, i ? L.clerkW : L.clerk, { _dy: i * 0.8 });
    walker(m, 'proc0', 'proctor', [[182, 90], [210, 90], [210, 110], [182, 110]], 0.8, 10, L.proctor);
    walker(m, 'proc1', 'proctor', [[60, 100.5], [150, 100.5]], 0.7, 0, L.proctor);
    put(m, 'gateproc', { sprite: 'proctor', x: 31.5, y: 96.2, facing: Math.PI / 2, label: L.proctor, look: L.proctor, use: 'p179_look', solid: true });
    // Ambrose at the south-east corner (B3 P2:557, 571)
    put(m, 'ambrose', { sprite: 'p179_ambrose', x: 213.2, y: 115.2, facing: Math.PI * 1.25, label: L.ambrose, look: L.ambroseLook, use: 'p179_coffee', solid: true, scale: 0.9 });
  }
  function stageRoad(m) {
    WALK.length = 0;
    const R = [[12, ROAD_Y + 1.2], [ROAD_W - 4, ROAD_Y + 1.2], [ROAD_W - 4, ROAD_Y - 0.6], [12, ROAD_Y - 0.6]];
    for (let i = 0; i < 6; i++) walker(m, 'tr' + i, i % 3 === 2 ? 'townswoman' : (i % 3 ? 'p179_clerk' : 'townsman'), R, 1.0 + (i % 3) * 0.15, i * 90, L.traveller);
  }
  function stageChapel(m) {
    WALK.length = 0;
    const seat = typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite ? (n) => LIVED160.seatedSprite(n, false) : (n) => n;
    const hr = hasG() ? G.tod * 24 : 10;
    // people at prayer: a few at work hours, more at the morning and evening offices and after the meal hours [PROPOSED]
    const n = hr < 6 || hr > 23 ? 1 : (hr >= 7 && hr < 9) || (hr >= 17 && hr < 20) ? 14 : 6;
    for (let i = 0; i < n; i++) { const blk = i & 1, r = (i * 5 + 3) % 12; put(m, 'pr' + i, { sprite: seat(i % 3 ? 'townswoman' : 'p179_clerk'), x: (blk ? 18.4 : 11.2) + ((i * 7) % 4) * 1.1, y: 4.45 + r * 1.5, facing: Math.PI / 2, label: L.pray, look: L.pray, use: 'p179_look' }); }
    put(m, 'priest', { sprite: 'deacon', x: 16.5, y: 28.6, facing: -Math.PI / 2, label: L.chapelPriest, look: L.chapelPriest, use: 'p179_look', solid: true });
  }
  function stageRecv(m) {
    WALK.length = 0;
    put(m, 'counterw', { sprite: 'p179_clerkw', x: 9.5, y: 3.4, facing: Math.PI / 2, label: L.counterWoman, use: 'p179_stamp', solid: true });
    const seat = typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite ? (n) => LIVED160.seatedSprite(n, false) : (n) => n;
    for (let i = 0; i < 6; i++) put(m, 'desk' + i, { sprite: seat(i & 1 ? 'p179_clerkw' : 'p179_clerk'), x: 3 + i * 3.1, y: 1.7, facing: Math.PI / 2, label: L.clerk, look: L.clerk, use: 'p179_look' });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) put(m, 'crate' + r + '_' + i, { sprite: 'crates', x: 2.5 + i * 3.2 + (r & 1) * 0.8, y: 6.6 + r * 1.3, scale: 0.7, label: L.crates, look: L.crates, use: 'p179_look', solid: true });
  }
  function tickWalkers() {
    if (!WALK.length) return;
    const t = (hasG() ? G.tod * 86400 / 60 : 0);   // a minute of the day is a second of walking
    for (const e of WALK) { const p = posAt(e._r, t * e._v + e._o); const a = p[2]; e.x = p[0] - Math.sin(a) * (e._dy || 0); e.y = p[1] + Math.cos(a) * (e._dy || 0); e.facing = a; }
  }
  // ---- the Receiving room of the Hall of Carriage: as far as the counter, never past it (brief §5)
  const RECV = 'p179_recv';
  function buildRecv() {
    const m = new GameMap(RECV, L.recv, 22, 12, { floor: 'p179_flag', ceil: 't_stone', fogDist: 18, fogColor: [30, 28, 26], ambient: 0.5, music: 'inside', danger: 0, spawn: { x: 11, y: 10.4, dir: -Math.PI / 2 } });
    m.border('p179_ashlar'); m.ceilZ = 2.6; m.bright = true;   // lamps lit all down it on brass arms (B3 P2:615)
    for (let x = 1; x <= 20; x++) m.set(x, 4, cellOf('p179_chest', 0.55, 'p179_lead'));   // the counter like a bank's
    m.set(11, 11, DOOR({ portal: { map: CITY, x: 213.4, y: 100.5, dir: Math.PI }, label: L.back }));
    m.set(20, 2, DOOR({ label: L.stair, locked: '__never', lockMsg: L.stair }));
    m.baseCount = 0;
    return m;
  }
  // ---- the clerk's day
  function objective() { const s = stage(); return s <= 1 ? L.objGate : s === 2 ? L.objSquare : s === 3 || s === 4 ? L.objHall : s === 5 ? L.objBack : ''; }
  function onArea() {
    if (!hasG() || !G.map) return;
    const c = Engine.cam, s = stage();
    if (G.mapId === ROAD && Math.hypot(c.x - 9.2, c.y - ROAD_Y - 3.2) < 4 && !fl('p179w')) { setf('p179w', 1); msg(L.waymark, '', 9000); }
    if (G.mapId === CITY) {
      if (s <= 1 && c.x > 26 && Math.abs(c.y - CY) < 6) { setf('p179', 2); msg(L.gate, '', 10000); }
      if (!fl('p179p') && Math.hypot(c.x - 90.5, c.y - 96.5) < 2.6) { setf('p179p', 1); msg(L.plaque, '', 11000); }
      if (s >= 2 && !fl('p179q') && c.x > SQ.x0 && c.x < SQ.x1 && c.y > SQ.y0 && c.y < SQ.y1) { setf('p179q', 1); msg(L.square, '', 11000); }
    }
  }
  function card(title, html, go, after) { try { showEvent(title, html, [{ t: go, f: () => { try { if (after) after(); } catch (e) { warnOnce('card', e); } } }]); } catch (e) { warnOnce('card', e); } }
  function officeDoor() {
    const s = stage();
    if (s <= 2) {
      card(L.addrH, L.addr, L.addrGo, () => card(L.teaH, L.tea, L.teaGo, () => card(L.ruleH, L.rule, L.ruleGo, () => {
        if (G.tod * 24 < WRIT.h && !fl('p179wr')) G.tod = WRIT.h / 24 - 0.5 / 1440;
        setf('p179', 3); errand.at = G.tod * 24;   // the errand card follows by the game's clock (errandTick), never the wall's
      })));
      return true;
    }
    if (s === 5) { setf('p179', 6); G.tod = Math.max(G.tod, 17.6 / 24); card(L.endH, L.end, L.endGo, () => { try { EXTRAS17.finish({ id: ID, text: L.result }); } catch (e) { warnOnce('finish', e); } }); return true; }
    msg(L.officeDoor, '', 5000); return true;
  }
  // the errand comes a few minutes of the game's day after the clerk sits down to rule his pages, or after the writ, whichever
  // is later (Phase 187: this was a 6.5 s wall-clock timer, which opened over whatever session was running by then, and a
  // save made before it came never had it). Only in this extra, at stage 3, in play; `at` is not saved: after a load, the writ's hour.
  const errand = { at: -1, after: 0.07 };
  function errandTick() {
    if (stage() !== 3 || !active() || G.state !== 'play') return;
    const h = G.tod * 24, from = Math.max(WRIT.h, errand.at);
    if (h >= from + errand.after) card(L.errandH, L.errand, L.errandGo, () => { if (stage() === 3) setf('p179', 4); });
  }
  const USE = {
    p179_look: (e) => msg(e.look || e.label || '', '', 9000),
    p179_sit: () => {},
    p179_hush: (e) => { const A = hasG() && officeAt(G.tod * 24, G.day | 0); msg(A && A.t >= 0 && A.t <= OLEN ? (e._canon ? SV.canon : (e._chor ? SV.hush2 : SV.hush)) : (e.look || ''), '', 6000); },
    p179_coffee: () => { msg(fl('p179c') ? L.coffee2 : L.coffee, '', 9000); setf('p179c', 1); },
    p179_stamp: () => { if (stage() === 4) { setf('p179', 5); msg(L.stamp, '', 12000); } else msg(L.counterWoman, '', 4000); },
  };
  // ---- the breath of the pipes and the writ's chord (B3 P2:507, 511; never on the hour): a slow noise bed and a soft chord with no top and no bottom
  const snd = { on: false, nodes: null, lvl: 0 };
  const hour = { last: -1, t: 0 };
  function soundInit() {
    const A = typeof Audio_ !== 'undefined' ? Audio_ : null; if (!A || !A.ctx || !A.master || snd.nodes) return;
    const ctx = A.ctx, out = ctx.createGain(); out.gain.value = 0; out.connect(A.master);
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    let s1 = 179; for (let i = 0; i < len; i++) { s1 = (s1 * 1664525 + 1013904223) >>> 0; ch[i] = (s1 / 4294967296) * 2 - 1; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const breath = ctx.createGain(); breath.gain.value = 0; breath.connect(out);
    for (const [f, q, g] of [[70, 3, 0.9], [140, 4, 0.6], [290, 6, 0.32], [610, 8, 0.12]]) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; src.connect(bp).connect(gg).connect(breath); }
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 0.22; lfo.connect(lg).connect(breath.gain); lfo.start();
    const chord = ctx.createGain(); chord.gain.value = 0.05; chord.connect(out);
    const writG = ctx.createGain(); writG.gain.value = 0; writG.connect(out);
    // the chord: many pipes a little apart, every octave from the giants down to the small ones
    for (const f of [43.65, 65.4, 87.3, 98, 130.8, 146.8, 174.6, 196, 261.6, 293.7, 349.2, 392, 523.3]) for (const dt of [-0.3, 0.27]) { const o = ctx.createOscillator(); o.type = f < 100 ? 'sine' : 'triangle'; o.frequency.value = f * (1 + dt / 100); const g = ctx.createGain(); g.gain.value = 0.18 / Math.sqrt(f / 40); o.connect(g); g.connect(chord); const g2 = ctx.createGain(); g2.gain.value = 0.5 / Math.sqrt(f / 40); o.connect(g2).connect(writG); o.start(); }
    src.start();
    snd.nodes = { out, chord, writG, ctx, breath, lg };
  }
  function writTick() {
    if (!hasG() || !(isOurs(G.mapId) || G.mapId === RECV)) return;
    const hr = G.tod * 24;
    if (!fl('p179wr') && hr >= WRIT.h && hr < WRIT.h + 0.25 && G.state === 'play') {
      setf('p179wr', 1); WRIT.fired++; WRIT.t = 0; hour.t = 10;
      msg(WRIT.text, 'voice', 12000);
      const n = snd.nodes; if (n) { const t = n.ctx.currentTime, g = n.writG.gain, top = G.mapId === CITY ? 1.4 : G.mapId === ROAD ? 0.8 : 0.6;
        try { g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(top, t + 2.5); g.setValueAtTime(top, t + 10.5); g.linearRampToValueAtTime(0, t + 14); } catch (e) { /* none */ } }
    }
  }
  function soundTick() {
    const ours = hasG() && G.map && (isOurs(G.mapId) || G.mapId === RECV) && G.state !== 'title';
    if (ours) soundInit();
    if (!snd.nodes) return;
    const want = !ours ? 0 : G.mapId === CITY ? 0.55 : G.mapId === ROAD ? 0.3 : 0.16;
    if (Math.abs(want - snd.lvl) > 0.01) { snd.lvl = want; try { snd.nodes.out.gain.setTargetAtTime(want, snd.nodes.ctx.currentTime, 1.2); } catch (e) { /* none */ } }
    if (!ours) return;
    const k = breathK(), n = snd.nodes;
    try { n.breath.gain.setTargetAtTime(0.5 * k, n.ctx.currentTime, 2); n.lg.gain.setTargetAtTime(0.22 * k, n.ctx.currentTime, 2); n.chord.gain.setTargetAtTime(0.05 * k, n.ctx.currentTime, 2); } catch (e) { /* none */ }
    writTick();
  }

  // ================================================================================================ THE OFFICES IN THE CHAPEL
  // The owner (8 Dec): "when the church is in service the place should be filled with people as well as a man up front
  // holding the service, each service should be different". Canon: the dawn office (B4 P2:715), the morning hymn (B4 P2:996),
  // the night office (Series Bible, Book Four ch. 6), censers on iron stands down the aisles (B4 P2:1110), hymns played on
  // feast-days (B3 P2:511; Harvestmonth has none, Vol VII), Hymn 9 (B3 P2:975), the catechism (Series Bible l. 117-120), a
  // canon of the Church (Canon Placidus Sorell, Book Four). [PROPOSED]: the three offices a day here (dawn at 6.5h, midday at
  // noon, evening at 19h), the celebrant Canon Ambrel Voss, the readings, homilies and hymns, the numbers.
  const SV = {
    canon: S('Canon Ambrel Voss, in white and gold, at the altar step before the statue'),
    hush: S('Without turning, very low: "Hush. The office."'),
    sit: S('You sit down at the end of the pew, among the clerks. Move to stand up again.'),
    noSeat: S('There is no free place in the pews near you, and the front rows are kept for the Synod. Look for a gap further back.'),
    hush2: S('A look, and a finger to the lips. Nobody speaks in the Chapel while the note is held.'),
    in: S('The bell for the office: people come in from the lower town and the square and take their places in the pews.'),
    out: S('The office is ended. The people get up and file out in silence.'),
    stand: S('The congregation stands for the hymn.'),
  };
  // nine offices, three a day for three days, then round again; each tied to one bay of the vault in turn
  const OFFICES = [
    ['dawn', 0, S('The dawn office. The reading: the Architects made the world and fastened it to the eight Spires.'), [S('"Look up. Over the first bay they are leaning down out of the stars."'), S('"They did not make it and leave it loose. They fastened it. Every nail is a law."'), S('"So we keep the laws, and the laws keep us."')], S('The morning hymn: "Wake, and be one note with the morning."')],
    ['midday', 1, S('The midday office. The reading: each Spire sings one law, and the eight make the Octave.'), [S('"Eight Spires, eight laws, and not one of them sings two notes."'), S('"The grain grows by one. The fire burns by one. Your heart keeps time by one."'), S('"When you are tempted to add a voice, remember the second bay."')], S('Hymn 9: "One voice from the eight, and the eight from the One."')],
    ['evening', 2, S('The evening office. The reading: the Synod founded at the Organum, in the year nought.'), [S('"They laid a stone on an empty plain, and the first pipe rose behind it."'), S('"Four hundred and nineteen years, and the stone has not moved."'), S('"Go home quietly. The city is breathing for you."')], S('The evening hymn: "Hold the note through the night, and hand it to the dawn."')],
    ['dawn', 3, S('The dawn office. The reading: the Synod made steward of the Spires.'), [S('"A steward does not own the house. He keeps it."'), S('"The judge, the priest and the clerk: three hands on one rope."'), S('"Your desk is a part of that rope. Rule your pages straight."')], S('The morning hymn, second verse: "Every hand on the rope, every voice on the note."')],
    ['midday', 4, S('The midday office. The reading: the Law given, weighed in the balance and written in the writ.'), [S('"The Law is a balance, and the balance is level."'), S('"No verb with a person at the end of it. The Law does not hate you."'), S('"It only weighs."')], S('Hymn 14: "Level the pans, and the world stands still and true."')],
    ['evening', 5, S('The evening office. The reading: Aether-Glass, the surplus of the Light, given freely.'), [S('"The Light gives more than it needs. That is what a gift is."'), S('"We hold up our bowls. Nobody is hurt."'), S('"Give thanks for the glass in the lamps you will light tonight."')], S('The evening hymn: "Out of the brightness, more than enough."')],
    ['dawn', 6, S('The dawn office. The reading: the Glass Coronation, about the year 120, the crown restored.'), [S('"The old realms knelt, and the crown was given back."'), S('"Their names stand on every decree. Their hands are steady."'), S('"Pray for the nine, who sign for us all."')], S('The morning hymn, third verse: "Crowned in the morning, steady in the dark."')],
    ['midday', 7, S('The midday office. The reading: the Pure Note, and the second note cast out.'), [S('"What is holiness? One note, held without end."'), S('"What is sin? The second note."'), S('"Look at the eighth bay, at the man in brown, and do not be him."')], S('Hymn 1, the Unison: one note, held, with no words at all.')],
    ['evening', 0, S('The evening office. The reading: the catechism, as every child learns it.'), [S('"You learned it before you could read. Say it with me."'), S('"One Note. One Law. One Hand."'), S('"Now sleep, and keep it in your mouth like a stone."')], S('The night hymn: "One Note. One Law. One Hand," sung three times, slower each time.')],
  ];
  const OSLOTS = { dawn: 6.5, midday: 12, evening: 19 }, OLEN = 50 / 60, OPRE = 20 / 60, OPOST = 15 / 60;   // hours
  // [PROPOSED] the places: twelve rows of twelve; the two at the altar end kept for the Synod's officers and the Office heads.
  // Midday fills the nave to the back, dawn the front third, evening about half.
  const NROW = 12, PERROW = 12, NSEAT = NROW * PERROW, RESV = 2;
  const NUM = { dawn: 48, midday: 124, evening: 72 };
  function officeAt(hr, day) {   // the office now, or about to be, or just ended: { o, k, t (hours from its start) }
    for (const nm of ['dawn', 'midday', 'evening']) { const t = hr - OSLOTS[nm]; if (t >= -OPRE && t <= OLEN + OPOST) { const k = ((day % 3) * 3 + ['dawn', 'midday', 'evening'].indexOf(nm)) % 9; return { o: OFFICES[k], k, t, nm }; } }
    return null;
  }
  const svc = { key: '', said: {} };
  const seat179 = { on: false, x: 0, y: 0 };
  // the pew places from the FRONT (the altar end, row 11) backwards; past the reserved rows a seat here and there stays empty,
  // a coat on it or nobody, so a full nave still reads as people and not as a grid. [x, y, row, rank from the front]
  function seats(n) {
    const out = [];
    for (let q = 0; q < NROW && out.length < n; q++) {
      const r = NROW - 1 - q;
      for (const [xa, xb] of [[10.2, 15.6], [17.4, 22.8]]) for (let i = 0; i < 6 && out.length < n; i++) {
        const h = ((r * 131 + i * 17 + (xa > 16 ? 7 : 0)) * 2654435761 >>> 0) % 100;
        if (q >= RESV && h < 7) continue;
        out.push([xa + 0.45 + i * (xb - xa - 0.9) / 5, 4.42 + r * 1.5, r, q]);
      }
    }
    return out;
  }
  // the free place in the pews nearest (x, y), within reach: every place of the twelve rows of twelve, outside the rows kept
  // for the Synod, that no one at this office is coming to or sitting in (Phase 187: the player sat on anyone, even in the
  // reserved rows). [x, y], or null.
  const SEAT_REACH = 2.6;
  function freeSeat(x, y) {
    const taken = [];
    for (const e of (G.map && G.map.entities) || []) if (e && e._wor && !e._chor && e._seat) taken.push(e._seat);
    let best = null, bd = SEAT_REACH;
    for (let q = RESV; q < NROW; q++) {
      const r = NROW - 1 - q, sy = 4.42 + r * 1.5;
      for (const [xa, xb] of [[10.2, 15.6], [17.4, 22.8]]) for (let i = 0; i < PERROW / 2; i++) {
        const sx = xa + 0.45 + i * (xb - xa - 0.9) / 5, d = Math.hypot(sx - x, sy - y);
        if (d >= bd || taken.some((s) => Math.abs(s[0] - sx) < 0.05 && Math.abs(s[1] - sy) < 0.05)) continue;
        best = [sx, sy]; bd = d;
      }
    }
    return best;
  }
  function stageOffice(m) {
    dropAll(m); WALK.length = 0;
    const hr = G.tod * 24, A = officeAt(hr, G.day | 0);
    const seat = (n) => (typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite ? LIVED160.seatedSprite(n, false) : n);
    if (!A) { put(m, 'pr0', { sprite: seat('townswoman'), x: 11.1, y: 7.45, facing: Math.PI / 2, label: L.pray, look: L.pray, use: 'p179_look' }); return; }
    const n = NUM[A.nm], S0 = seats(n), who = ['p179_clerk', 'p179_clerkw', 'townsman', 'townswoman', 'p179_clerk', 'p179_clerkw'];
    // the front row the Synod's officers, the second the Office heads in their grey; behind them whoever came. The front rows
    // walk in first (they go farthest up the aisle), and the back rows leave first.
    S0.forEach(([sx, sy, r, q], i) => {
      const sp = q === 0 ? (i % 2 ? 'p179_chor' : 'p179_officer') : q === 1 ? (i % 2 ? 'p179_clerkw' : 'p179_clerk') : who[(i * 7 + q) % who.length];
      put(m, 'w' + i, { sprite: sp, x: sx, y: sy + 0.05, facing: Math.PI / 2, label: q < RESV ? L.prayHead : L.pray, look: q < RESV ? L.prayHead : L.pray, use: 'p179_hush', _wor: true, _seat: [sx, sy], _row: r, _resv: q < RESV, _base: sp, _delay: q * 0.016 + (i % PERROW) * 0.006 });
    });
    for (let i = 0; i < 8; i++) put(m, 'ch' + i, { sprite: 'p179_chor', x: i < 4 ? 10.0 : 23.0, y: 23.7 + (i % 4) * 1.0, facing: i < 4 ? 0 : Math.PI, label: L.pray, look: L.pray, use: 'p179_hush', _wor: true, _chor: true });
    put(m, 'canon', { sprite: 'p179_canon', x: AP.x, y: 28.9, facing: -Math.PI / 2, label: SV.canon, look: SV.canon, use: 'p179_hush', solid: true, _canon: true });
  }
  // a worshipper's own look: the Organum's clothes (js/dress182.js, behind its switch) for the townsfolk, chosen as dress182
  // chooses them, by the figure's key. The service sets the picture every tick (seated, standing, walking), so it sets the
  // dressed one; dress182 marks a figure once and would not dress it again (Phase 187: the clothes lasted one tick).
  function dressed(e) {
    const b = e._base;
    if ((b !== 'townsman' && b !== 'townswoman') || typeof DRESS182 === 'undefined' || !DRESS182.on || !DRESS182.on() || !DRESS182.lookFor) return b;
    if (e._orgLook === undefined || e._orgLookOf !== b) { e._orgLookOf = b; e._orgLook = DRESS182.lookFor(CHAPEL, b, e._p179, null) || b; }
    return e._orgLook;
  }
  // (the optimisation of 12 Dec 2026) a seated picture's name, remembered: LIVED160.seatedSprite(n, false) answers
  // n + '_l160s0' once that picture is painted, and n before. The remembered answer is given only while its picture is
  // there, so the answer is the same; the first ask, and any ask before the painting, go to LIVED160 as before.
  const seatedOf = new Map();
  function seatName(n) {
    if (typeof LIVED160 === 'undefined' || !LIVED160.seatedSprite) return n;
    const k = seatedOf.get(n); if (k !== undefined && typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[k]) return k;
    const r = LIVED160.seatedSprite(n, false); if (r !== n) seatedOf.set(n, r); return r;
  }
  function tickOffice() {
    if (!hasG() || G.mapId !== CHAPEL || !G.map) return;
    const hr = G.tod * 24, A = officeAt(hr, G.day | 0), key = A ? A.k + ':' + (G.day | 0) : 'none';
    if (key !== svc.key) { svc.key = key; svc.said = {}; stageOffice(G.map); }
    if (!A) return;
    const seat = seatName;
    const t = A.t, hymn = t > 0.55 && t < 0.72;
    for (const e of G.map.entities) {
      if (!e || !e._p179) continue;
      if (e._wor && !e._chor) {
        // in through the door, down the middle aisle, along the pew; out again after, the back rows first
        const inT = clamp((t + OPRE - e._delay) / 0.08, 0, 1), outT = clamp((t - OLEN - (0.2 - e._delay * 0.5)) / 0.12, 0, 1), k = outT > 0 ? 1 - outT : inT;
        e.hidden = k <= 0.001 || (outT >= 1);
        // (12 Dec 2026) at the seat (k = 1) the place is the same every tick: worked out once, by the same sums, and kept
        // with the seat it was worked out for. Every field is still set every tick, as before.
        let at = e._ofcAt;
        if (k !== 1 || !at || at.s !== e._seat) {
          const sx = e._seat[0], sy = e._seat[1], L1 = sy - 0.9, L2 = Math.abs(sx - AP.x), d = k * (L1 + L2);
          if (d <= L1) at = { x: AP.x, y: 0.9 + d, f: outT > 0 ? -Math.PI / 2 : Math.PI / 2 }; else at = { x: AP.x + Math.sign(sx - AP.x) * (d - L1), y: sy, f: Math.sign(sx - AP.x) > 0 ? 0 : Math.PI };
          if (k === 1) { at.s = e._seat; e._ofcAt = at; }
        }
        e.x = at.x; e.y = at.y; e.facing = at.f;
        const sitting = k >= 1 && t >= 0 && t <= OLEN && !hymn, look = dressed(e);
        let plainS = e._base, want = look;
        if (sitting) {
          // (12 Dec 2026) the two seated names, remembered on the figure once both pictures are painted (a seated picture
          // is never taken away: only partner19 deletes pictures, and only its own p19fig_ ones); asked in the old order
          const c0 = e._ofcSeat, c = c0 && c0.b === e._base && c0.l === look ? c0 : { b: e._base, l: look, sb: seat(e._base), sl: seat(look) };
          if (c !== c0 && c.sb !== c.b && c.sl !== c.l) e._ofcSeat = c;
          plainS = c.sb; want = c.sl;
        }
        e.sprite = want; e.yOff = sitting ? -0.27 : 0; if (sitting) e.facing = undefined;   // on the seat, not the floor; a seated picture has one face
        // js/dress182.js's mark kept true to the picture set here, so its switch can put the plain one back (Phase 187)
        // (12 Dec 2026: the mark already there is kept when it says the same)
        if (want !== plainS && !(e._d182 && e._d182.from === plainS && e._d182.to === want)) e._d182 = { from: plainS, to: want };
      }
      if (e._canon) { e.hidden = t < -0.05 || t > OLEN + 0.05; const ph = Math.floor(t * 60 / 4) % 3; e.animSprite = ph === 1 && Engine.sprites.deacon_a1 ? null : null; e.facing = ph === 2 ? Math.PI / 2 : -Math.PI / 2; e._gest = ph; e.sprite = ph === 1 ? 'p179_canon_up' : 'p179_canon'; }
    }
    // the words, as the player hears them
    const say = (id, txt, cls) => { if (!svc.said[id]) { svc.said[id] = 1; msg(txt, cls || 'voice', 8000); } };
    if (t > -OPRE && t < -OPRE + 0.05) say('in', SV.in, '');
    if (t > 0.02) say('r', A.o[2]);
    A.o[3].forEach((h, i) => { if (t > 0.15 + i * 0.12) say('h' + i, h); });
    if (hymn) { say('st', SV.stand, ''); say('hy', A.o[4]); }
    try { if (typeof Audio_ !== 'undefined' && Audio_.hum) Audio_.hum(hymn ? 0.5 : 0, [196, 220, 261.6][A.k % 3], 'p179choir'); } catch (e) { /* none */ }
    if (t > OLEN) say('out', SV.out, '');
  }

  // ================================================================================================ THE CLASSIC VIEW
  // Every pipe in front of the eye is cast as an analytic cylinder, column by column, against the frame's own depth. A vertical
  // cylinder's light is one value down a column, so a column of a pipe is one shade and one strip of bands.
  const cpuStats = { ms: 0, px: 0, pipes: 0 };
  const CPU = { order: null, dist: null, covT: new Int16Array(0), covB: new Int16Array(0) };
  function cpuHook(F) {
    if (!on() || !F || !F.map || !F.fb || !F.outdoor) return;
    const id = F.map.id; if (id !== CITY && id !== ROAD) return;
    const t0 = now();
    const P = plan(), off = OFF[id], { fb, dbuf, mbuf, w, h, horizon, dirX, dirY, planeX, planeY, cam } = F;
    const invDet = 1 / (planeX * dirY - dirX * planeY), pl = Math.hypot(planeX, planeY);
    const light = F.light != null ? F.light : 1, fogMul = 1 / Math.max(8, F.fogDist || 64);
    const fr = F.fogR, fg = F.fogG, fbB = F.fogB;
    const fz = FOG[id], D0 = fz[0], K = fz[1], simple = plain();
    let px = 0, np = 0;
    // near pipes first; per column, the rows a nearer pipe's body already covers are skipped (they would fail the depth test)
    const N = P.pipes.length; if (!CPU.order || CPU.order.length !== N) { CPU.order = new Int32Array(N); CPU.dist = new Float32Array(N); }
    if (CPU.covT.length !== w) { CPU.covT = new Int16Array(w); CPU.covB = new Int16Array(w); }
    const covT = CPU.covT, covB = CPU.covB; covT.fill(32767); covB.fill(-1);
    let nv = 0; const fogFar = (1 / fogMul - D0) / K + D0;
    for (let i = 0; i < N; i++) { const p = P.pipes[i], sx = p.x + off.x - cam.x, sy = p.y + off.y - cam.y, ty = invDet * (-planeY * sx + planeX * sy); if (ty < p.r + 0.1 || ty > fogFar) continue; CPU.dist[i] = ty; CPU.order[nv++] = i; }
    const ord = CPU.order.subarray(0, nv); ord.sort((a, b) => CPU.dist[a] - CPU.dist[b]);
    for (let oi = 0; oi < nv; oi++) {
      const p = P.pipes[ord[oi]];
      const cxw = p.x + off.x, cyw = p.y + off.y, sx = cxw - cam.x, sy = cyw - cam.y;
      const trY = CPU.dist[ord[oi]];
      const trX = invDet * (dirY * sx - dirX * sy);
      const scx = (w / 2) * (1 + trX / trY), hw = (w / 2) * (p.r * 1.12 + 0.3) / (pl * trY);
      let xs = Math.floor(scx - hw), xe = Math.ceil(scx + hw); if (xe < 0 || xs >= w) continue;
      if (xs < 0) xs = 0; if (xe > w - 1) xe = w - 1;
      // its whole height on screen (from the nearest point), early out if it is all above or below
      const near = trY - p.r, yTop = horizon + (h / near) * (cam.z - p.z1 - 0.5 * p.r), yBot = horizon + (h / near) * (cam.z - p.z0);
      if (yBot < 0 || yTop >= h) continue;
      np++;
      const ox = cam.x - cxw, oy = cam.y - cyw, cc = ox * ox + oy * oy - p.r * p.r;
      const capH = p.open ? 0.3 * p.r : 0.55 * p.r, zc = p.z1 - capH, foot = Math.min(1.3 * p.r, (p.z1 - p.z0) * 0.15);
      const zm1 = zc - 0.7 * p.r, zm0 = zm1 - 1.7 * p.r, mw = 0.24 * p.r, bh = 7.3;
      const alb = 120 * (0.88 + 0.22 * p.seed);
      for (let x = xs; x <= xe; x++) {
        const camX = 2 * (x + 0.5) / w - 1, rdx = dirX + planeX * camX, rdy = dirY + planeY * camX;
        const a = rdx * rdx + rdy * rdy, b = 2 * (ox * rdx + oy * rdy), disc = b * b - 4 * a * cc;
        if (disc < 0) continue;
        const t = (-b - Math.sqrt(disc)) / (2 * a); if (t < 0.05) continue;
        const hx = ox + rdx * t, hy = oy + rdy * t, nx = hx / p.r, ny = hy / p.r;
        const ia = 1 / Math.sqrt(a), ndv = -(nx * rdx + ny * rdy) * ia;
        const lat = Math.abs(ox * rdy - oy * rdx) * ia;            // the ray's distance from the axis (the foot narrows)
        let ang = Math.atan2(ny, nx) - p.mouthA; ang = ((ang + Math.PI) % TAU + TAU) % TAU - Math.PI; const u = Math.abs(ang * p.r);
        // overcast light: a soft sky from above and the south-west, the rim darker (the pipe reads round)
        const sh = 0.5 + 0.34 * ndv + 0.12 * (nx * -0.5 + ny * 0.6);
        const dc = t < D0 ? t : D0 + (t - D0) * K;
        let f = 1 - dc * fogMul; if (f < 0.04) f = 0.04;
        const yA = Math.max(0, Math.floor(horizon + (h / t) * (cam.z - p.z1))), yB = Math.min(h - 1, Math.ceil(horizon + (h / t) * (cam.z - p.z0)));
        const ct = covT[x], cb = covB[x];
        if (ct <= yA && cb >= yB) continue;
        // this column's colours, worked out once: body, band, mouth, lip, cap, foot (lit and hazed)
        const col = (v) => { const c = v * sh, r = (c * 0.96 * f + fr * (1 - f)) * light, g = (c * 0.99 * f + fg * (1 - f)) * light, bl = (c * 1.05 * f + fbB * (1 - f)) * light; return ((255 << 24) | ((bl > 255 ? 255 : bl | 0) << 16) | ((g > 255 ? 255 : g | 0) << 8) | (r > 255 ? 255 : r | 0)) >>> 0; };
        const back = Math.abs(Math.abs(ang) - Math.PI) * p.r < 0.05;
        const cBody = col(back ? alb * 0.75 : alb), cBand = col(alb * 0.7), cCap = col(p.open ? alb * 1.05 : 76), cFoot = col(alb * 0.86);
        const inMouth = u < mw, inLip = u < mw * 1.25, cMouth = inMouth ? (((255 << 24) | (Math.round(fbB * (1 - f) * light) << 16) | (Math.round(fg * (1 - f) * light) << 8) | Math.round(fr * (1 - f) * light)) >>> 0) : 0, cLip = inLip ? col(alb * 1.25) : 0;
        const detail = !simple && t < 140;
        const k = t / h;
        let o = yA * w + x;
        const yFoot = Math.min(yB, Math.floor(horizon + (h / t) * (cam.z - p.z0 - foot)));
        for (let y = yA; y <= yB; y++, o += w) {
          if (y >= ct && y <= cb) { const sk = cb - y; y += sk; o += sk * w; continue; }
          if (t >= dbuf[o]) continue;
          const z = cam.z - (y - horizon) * k;
          let c;
          if (z < p.z0 + foot) { const rz = p.r * (0.7 + 0.3 * (z - p.z0) / foot); if (lat > rz) continue; c = cFoot; }
          else if (z > zc) c = cCap;
          else if (detail) {
            if (inMouth && z > zm0 && z < zm1) c = cMouth;
            else if (inLip && z >= zm1 && z < zm1 + 1.2 * p.r) c = cLip;
            else { const q = (z - p.z0) / bh; c = Math.abs(q - Math.floor(q) - 0.5) * bh > bh * 0.5 - 0.09 ? cBand : cBody; }
          } else c = cBody;
          fb[o] = c; dbuf[o] = t; mbuf[o] = 4; px++;
        }
        // the body's rows (not the narrowing foot) now cover this column
        const bT = yA, bB = yFoot;
        if (bB >= bT) { if (covB[x] < 0) { covT[x] = bT; covB[x] = bB; } else if (bT <= covB[x] + 1 && bB >= covT[x] - 1) { covT[x] = Math.min(covT[x], bT); covB[x] = Math.max(covB[x], bB); } else if (bB - bT > covB[x] - covT[x]) { covT[x] = bT; covB[x] = bB; } }
      }
    }
    cpuStats.ms = now() - t0; cpuStats.px = px; cpuStats.pipes = np;
  }

  // ================================================================================================ THE EXTRA
  const active = () => hasG() && typeof EXTRAS17 !== 'undefined' && EXTRAS17.inExtra && EXTRAS17.inExtra() === ID;
  function buildMaps() {
    paintTextures();
    G.maps[CITY] = buildCity();
    G.maps[ROAD] = buildRoad();
    G.maps[CHAPEL] = buildChapel();
    G.maps[RECV] = buildRecv();
  }
  // which panel of the glass is over the crosshair (the Chapel's own frame), or null
  function glassAt() {
    if (!hasG() || G.mapId !== CHAPEL) return null;
    const c = Engine.cam, ang = (typeof R3D !== 'undefined' && R3D.camera && R3D.mode && R3D.mode() !== 'off') ? R3D.camera.angle() : Math.atan((c.pitch || 0) / 242.42);
    if (ang < 0.3) return null;
    const s = [Math.cos(c.dir) * Math.cos(ang), Math.sin(c.dir) * Math.cos(ang), Math.sin(ang)], p = [c.x, c.y, c.z];
    let tB = 1e9, side = 0; const a = s[0] * s[0] + s[2] * s[2];
    for (let k = 0; k < 2; k++) { const cx = k ? CW - VR : VR, ox = p[0] - cx, oz = p[2] - CZT, b = ox * s[0] + oz * s[2], cc = ox * ox + oz * oz - VR * VR, d = b * b - a * cc; if (d < 0) continue; const t = (-b + Math.sqrt(d)) / a; if (t > 0 && t < tB) { tB = t; side = k; } }
    if (tB > 1e8) return null;
    const hx = p[0] + s[0] * tB, hy = p[1] + s[1] * tB, hz = p[2] + s[2] * tB;
    if (hy < VY0 || hy > VY1) return null;
    if (hz < CZT) return null;
    const v = side ? VR * Math.atan2(hz - CZT, hx - (CW - VR)) : VR * (Math.PI - Math.atan2(hz - CZT, hx - VR)), bay = Math.floor((hy - VY0) / BAYL);
    if (bay >= 0 && bay <= 7 && v > 13.1) return { text: GLASS.vault[bay], bay };
    if (bay < 0 || bay > 7 || v > 12.4 || v < 1.4) return { text: GLASS.upper };
    return { text: (side ? GLASS.east : GLASS.west)[bay], side, bay };
  }
  function glassLook() { const g = glassAt() || (() => { const t = apseAt(); return t ? { text: t } : null; })(); if (!g) return false; msg(g.text, '', 9000); return true; }
  function start() {
    // a new visit: no writ shaking, no chord held, no errand pending from a visit before (Phase 187)
    WRIT.t = -1; hour.t = 0; errand.at = -1;
    paintTextures();
    // the new clerk carries no blade [PROPOSED]
    if (G.player) { G.player.weapons = ['hands']; G.player.weapon = 0; }
    G.journal = []; G.tod = 8 / 24; G.noise = 1;
    for (const k of Object.keys(G.flags)) if (/^p179/.test(k)) delete G.flags[k];
    buildMaps();
    G.tod = 7.5 / 24; setf('p179', 1);
    loadMap(ROAD); G.state = 'play'; G.keys = {};
    try { journal('main', L.j0); } catch (e) { /* none */ }
    card(L.cardH, L.day + '<br><br>' + L.card, L.cardGo);
    // (Phase 183) the weather model gives the Organum its grey (js/weather183.js, region 'organum'); the old hold without it
    try { if (!(typeof WEATHER183 !== 'undefined' && WEATHER183.on && WEATHER183.on()) && typeof Weather !== 'undefined' && Weather.hold) Weather.hold('overcast'); } catch (e) { /* the engine's sky */ }
    return true;
  }
  // walking off the road's east end comes to the city's west edge, and back
  function tick(dt) {
    try { soundTick(); } catch (e) { warnOnce('sound', e); }
    if (!hasG() || !G.map || !(isOurs(G.mapId) || G.mapId === RECV) || G.state !== 'play') return;
    if (hour.t > 0) hour.t -= dt || 0.05; else tickWalkers();
    if (WRIT.t >= 0) { WRIT.t += dt || 0.05; if (WRIT.t < 12 && !plain()) Engine.cam.bob = Math.sin(WRIT.t * 37) * 0.6 * Math.min(1, WRIT.t / 2.5) * Math.max(0, 1 - (WRIT.t - 9) / 3); if (WRIT.t > 40) WRIT.t = -1; }
    onArea();
    try { errandTick(); } catch (e) { warnOnce('errand', e); }
    try { tickOffice(); } catch (e) { warnOnce('office', e); }
    if (seat179.on) { const c = Engine.cam; if (G.mapId !== CHAPEL || Math.hypot(c.x - seat179.x, c.y - seat179.y) > 0.08) seat179.on = false; else c.z = 0.6; }
    const c = Engine.cam;
    if (G.mapId === ROAD && c.x > ROAD_W - 1.6) loadMap(CITY, { x: 2.2, y: clamp(c.y - OFF[ROAD].y, 2, MH - 3), dir: c.dir });
    else if (G.mapId === CITY && c.x < 1.4) loadMap(ROAD, { x: ROAD_W - 2.4, y: clamp(c.y + OFF[ROAD].y, 2, ROAD_H - 3), dir: c.dir });
  }
  // the far country round the low land [PROPOSED]: the Spectral Woods a dark line to the west, low swells elsewhere
  function landmarks() {
    if (typeof LANDMARKS === 'undefined') return;
    const L = [
      { a: Math.PI, aw: 0.9, h: 0.05, p: 0.8, ridge: 0.9, seed: 3.3, far: 0.5, c: [62, 70, 74] },
    ];
    for (const id of [CITY, ROAD]) if (!LANDMARKS[id]) LANDMARKS[id] = L;
    // the painted panorama (js/sky.js's rolling country and lone trees, a grey band above the horizon) is not drawn round the
    // low land: the Organum's own plain runs out to the haze, as js/valley180.js does for its map
    try { if (typeof SKY !== 'undefined' && SKY && typeof SKY.panorama === 'function' && !SKY.panorama.p179) { const _p = SKY.panorama; SKY.panorama = function (id) { if ((id === ROAD || id === CITY) && on()) return []; return _p.apply(this, arguments); }; SKY.panorama.p179 = true; } } catch (e) { warnOnce('sky', e); }
  }
  const OPT = { label: S('The Organum in 3D '), hint: S('the pipes, fronts, glass and coloured light of the Organum extra; off: its cells alone'), on: S('On'), off: S('Off') };
  function optionsRow() {
    if (typeof renderAccessibilityMenu !== 'function' || typeof document === 'undefined') return;
    const _acc = renderAccessibilityMenu;
    renderAccessibilityMenu = function () {
      const r = _acc.apply(this, arguments);
      try {
        const grid = document.querySelector('#modal-panel .ctl-grid');
        if (grid && !document.getElementById('gfx-organum179')) {
          const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(OPT.label));
          const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = OPT.hint; label.appendChild(sm);
          const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-organum179'; b.type = 'button'; b.setAttribute('aria-label', OPT.label.trim());
          const sync = () => { b.textContent = on() ? OPT.on : OPT.off; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
          b.onclick = () => { GFX[FLAG] = !on(); if (typeof GFX.changed === 'function') GFX.changed(); sync(); };
          sync(); grid.appendChild(label); grid.appendChild(b);
        }
      } catch (e) { /* the menu opens without the row */ }
      return r;
    };
  }
  function wire() {
    landmarks(); optionsRow();
    // a save made inside the extra names the extra's maps: restoreGame rebuilds the maps with buildAllMaps, so while the extra
    // runs they are built with the rest (as js/valley180.js does), or the save is refused as pointing nowhere (Phase 187)
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        try { if (maps && active()) { paintTextures(); maps[CITY] = buildCity(); maps[ROAD] = buildRoad(); maps[CHAPEL] = buildChapel(); maps[RECV] = buildRecv(); } } catch (e) { warnOnce('maps', e); }
        return maps;
      };
    }
    if (typeof R3D !== 'undefined' && R3D.addPass) { try { R3D.addPass(pass); R3D.addPass(lightPass); } catch (e) { warnOnce('pass', e); } }
    // in the Chapel, Use while looking up at the glass reads the panel over you
    if (typeof interact === 'function') {
      const _i = interact;
      interact = function () {
        try {
          if (hasG() && G.map && (isOurs(G.mapId) || G.mapId === RECV)) {
            if (glassLook()) return;
            if (G.mapId === CHAPEL && !seat179.on) { const c = Engine.cam, A = officeAt(G.tod * 24, G.day | 0), inPew = ((c.x > 10.2 && c.x < 15.6) || (c.x > 17.4 && c.x < 22.8)) && c.y > 4 && c.y < 22.5;
              if (A && A.t > -0.1 && A.t < OLEN && inPew) {
                const p = freeSeat(c.x, c.y);
                if (!p) { msg(SV.noSeat, '', 6000); return; }
                seat179.on = true; seat179.x = p[0]; seat179.y = p[1]; c.x = p[0]; c.y = p[1]; c.dir = Math.PI / 2; msg(SV.sit, '', 5000); return;
              } }
            const e = Engine.pick(G.ents, typeof USE_RANGE !== 'undefined' ? USE_RANGE : 1.6);
            if (e && e._p179 && USE[e.use]) { USE[e.use](e); return; }
            const w = Engine.pickWall(2.0);
            if (w && w.cell && w.cell.p179 === 'office') { officeDoor(); return; }
          }
        } catch (e) { warnOnce('use', e); }
        return _i.apply(this, arguments);
      };
    }
    if (typeof Engine !== 'undefined' && Engine.addPostHook) Engine.addPostHook((F) => { try { cpuHook(F); } catch (e) { warnOnce('cpu', e); } }, -9.4);
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function (id) {
        const r = _l.apply(this, arguments);
        try {
          if (hasG() && G.map && (isOurs(id) || id === RECV)) {
            paintPeople(); dropAll(G.map); WALK.length = 0;
            if (id === CITY) stageCity(G.map); else if (id === ROAD) stageRoad(G.map); else if (id === CHAPEL) { svc.key = ''; tickOffice(); if (!fl('p179ch')) { setf('p179ch', 1); msg(GLASS.enter, '', 8000); } } else if (id === RECV) { stageRecv(G.map); if (!fl('p179r')) { setf('p179r', 1); msg(L.recvIn, '', 11000); } }
            tickWalkers();
          }
        } catch (e) { warnOnce('stage', e); }
        return r;
      };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    }
    try { if (typeof EXTRAS17 !== 'undefined' && EXTRAS17.register) EXTRAS17.register({ id: ID, title: TX.title, tag: TX.tag, blurb: TX.blurb, start }); } catch (e) { warnOnce('register', e); }
  }
  wire();

  // a way in for the pictures and the tests: build the maps in the current session and stand somewhere
  function goto(id, x, y, dir) {
    if (!G.maps[CITY]) buildMaps();
    loadMap(id, { x, y, dir: dir || 0 });
  }
  function measure() {
    // the heights the renderer draws, in screen pixels from where the eye is: a person (one unit) at the gate and the
    // nearest giant (600 ft), by R3D's own projection
    if (typeof R3D === 'undefined' || !R3D.project || !hasG()) return null;
    const off = OFF[G.mapId] || { x: 0, y: 0 }, g = plan().pipes.find((p) => p.kind === 2 && Math.abs(p.y - CY) < 12 && p.x < CX), gx = 33 + off.x, gy = CY + off.y;
    const a = R3D.project(gx, gy, 0), b = R3D.project(gx, gy, 1), c = R3D.project(g.x + off.x, g.y + off.y, 0), d = R3D.project(g.x + off.x, g.y + off.y, 100);
    return { person: a && b ? +(a.y - b.y).toFixed(1) : null, giant: c && d ? +(c.y - d.y).toFixed(1) : null, ratio: a && b && c && d ? +(((c.y - d.y) / (a.y - b.y)) * (Math.hypot(g.x - 33, g.y - CY) + 1e-9) / Math.max(1, Math.hypot(g.x - 33, g.y - CY))).toFixed(1) : null };
  }
  return { seat179, seats, NUM, NSEAT, NROW, RESV, breathK, WRIT, officeAt, OFFICES, SV, svc, measure, MURAL, apseAt, paintMural, L, stage, objective, WALK, snd, hour, RECV, glassAt, sunDir, sunAmt, LGL, GLASS, paintGlass, FOG, LOOK, ID, CITY, ROAD, CHAPEL, TX, TEXTS, plan, buildCity, buildRoad, buildMaps, goto, pass, GLS, cpuStats, OFF, start, tierFt, radiusOf, C: { CX, CY, RC, SQ, PRE, CHAP, CLOSE, PLAZA, HALLR, RING } };
})();
if (typeof window !== 'undefined') window.ORGANUM179 = ORGANUM179;
