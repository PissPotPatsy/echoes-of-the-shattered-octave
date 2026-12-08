// ============================================================
//  organum179 — Phase 179: the Organum, the Synod's capital (Design A of the Phase 171 brief, ruled 8 Dec 2026: the living
//  city, no keeper fight; the player a new clerk on his first day). Stage 1: the city's look. Design and canon:
//  screenshots/p179/DESIGN.md; record: story/Game Layer/Phase 179 - The Organum (record).md.
//
//  CANON (quoted in the record with lines): "The towers were pipes. ... Hundreds of them, rising out of the low grey sprawl
//  of the city in ranks ... Tall and thin and grey, with narrow mouths cut in their sides near the top, and lead caps. ...
//  in rows, in tiers, in sweeping curved banks across the city from end to end. The streets ran between them in straight
//  lines, laid out like the ranks of a keyboard." (B3 P2:507). "from the little ones at the edge no higher than a house to
//  the great ones at the centre over the Choir-Hall, four hundred feet, open at the top" (B4 P2:3110); "the six-hundred-foot
//  giants round the Choir-Hall" (B3 P2:893). The west gate, "an arch of grey stone under a short rank of grey pipes"
//  (B4 P2:3206); the waymark "on the west road, two miles out" (B4 P2:3116). Registry Square (B3 P1:1908-1916, P2:553-603).
//  The owner's pipe heights (8 Dec): house-high at the edge, the great ranks to 400 ft, 600-ft giants round the Choir-Hall.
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
  const plain = () => typeof GFX !== 'undefined' && !!GFX.plain;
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
  const CLOSE = { x0: 68, x1: 108, y0: 106, y1: 143 };      // the Chapel's close
  const CHAP = { x0: 76, x1: 100, y0: 112, y1: 139 };       // the Chapel (walls)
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
            const n = 3 + Math.floor(hh(xa, k, g) * 5), prof = Math.floor(hh(k, g, xa + 3) * 3);
            let placed = 0, prevR = 0;
            for (let i = 0; i < n; i++) {
              const q = n > 1 ? i / (n - 1) : 0.5, a = Math.abs(2 * q - 1);
              const m = prof === 0 ? 0.74 + 0.26 * a : prof === 1 ? 1 - 0.28 * a : 1 - 0.28 * q;
              const hu = (tierFt(x, py) / 6) * m;
              const r = Math.min(radiusOf(hu), cd / 2 - 0.22);
              const cx = x + (i === 0 ? r : prevR + r + 0.28 * (prevR + r) + 0.12);
              if (cx + r > xb + 0.6) break;
              addPipe(cx, py, r, ct, hu, Math.PI + (hh(Math.round(cx * 4), k, 7) - 0.5) * 1.1, false, 0);
              x = cx; prevR = r; placed++;
            }
            x += prevR + (outer ? 18 : 7) + hh(g, k, 11) * (outer ? 22 : 10);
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
    blds.push({ name: 'chapel', x0: CHAP.x0, y0: CHAP.y0, x1: CHAP.x1, y1: CHAP.y1, top: 10, storeys: 0, kind: 'chapel', front: 0, roof: 'glass', seed: 0.3, door: (CHAP.x0 + CHAP.x1 + 1) / 2, plate: false });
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
      const tex = b.kind === 'chapel' ? 'p179_old' : 'p179_ashlar', top = b.kind === 'chapel' ? 10 : b.top;
      for (let y = Math.max(0, b.y0); y <= Math.min(MH - 1, b.y1); y++) for (let x = Math.max(0, b.x0); x <= Math.min(MW - 1, b.x1); x++) m.set(x, y, cellOf(tex, top, 'p179_lead'));
    }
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
  function buildRoad() {
    const m = new GameMap(ROAD, TX.road, ROAD_W, ROAD_H, { outdoor: true, floor: 'p179_turf', floorTextures: ['p179_turf', 'p179_road'], fogDist: 64, fogColor: [138, 144, 152], ambient: 0.5, music: 'town', danger: 0, spawn: { x: 10.5, y: ROAD_Y + 0.5, dir: 0 } });
    // the low land falls gently east from a crest by the waymark: the city lies below in its plain
    const V = m.ensureVerts(), W1 = ROAD_W + 1;
    for (let vy = 0; vy <= ROAD_H; vy++) for (let vx = 0; vx <= ROAD_W; vx++) {
      const u = vx / ROAD_W, side = Math.abs(vy - ROAD_Y) / (ROAD_H / 2);
      const crest = 6.5 * Math.pow(Math.max(0, 1 - u * 1.15), 1.6);
      const roll = 0.6 * Math.sin(vx * 0.05 + vy * 0.11) * side + 0.4 * Math.sin(vx * 0.021 - vy * 0.07) * side;
      V[vy * W1 + vx] = crest + roll * (1 - u * 0.8);
    }
    m.syncSlopes(0, 0, ROAD_W - 1, ROAD_H - 1);
    for (let x = 0; x < ROAD_W; x++) for (let y = ROAD_Y - 2; y <= ROAD_Y + 2; y++) m.setFloor(x, y, 1);
    m.baseCount = 0;
    return m;
  }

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
uniform vec4 uO179b;   // x: sheen, y: lamp brightness, z: haze boost, w: height haze
`;
  const CLIP = `
vec4 o179Clip(vec3 p) {
  vec4 c = uViewProj * vec4(p, 1.0);
  float f = uFwdH.w, n = uFwdH.z, d0 = f * 0.7;
  if (c.w > d0) {
    // beyond 0.7 of the far plane: a compressed distance, so the far city stays in front of the far plane, in order
    float dc = d0 + (c.w - d0) * (0.29 * f) / max(1.0, 2600.0 - d0);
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
  float dc = d < uO179.z ? d : uO179.z + (d - uO179.z) * uO179.w;
  R3DSurf s; s.albedo = alb; s.pos = vec3(uEye.xy + dv * (dc / max(d, 1e-3)), pos.z); s.nrm = nrm;
  s.side = abs(nrm.x) > 0.5 ? 0.9 : 1.0; s.mat = 4.0; s.emissive = em; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  vec3 c = r3dShade(s);
  // the tops of the great ranks go up into the grey: haze grows with height, toward the sky behind them
  vec3 vd = normalize(pos - uEye.xyz);
  float kz = smoothstep(14.0, 105.0, pos.z / uRight.w) * 0.5 * uO179b.w;
  c = mix(c, o179Sky(vd), clamp(kz * (0.35 + 0.65 * smoothstep(4.0, 60.0, d)), 0.0, 0.7));
  // more air than the map's own fog: the far ranks go pale, the tops paler than the feet
  float k = 1.0 - exp(-max(0.0, d - 12.0) * uO179b.z * 0.004);
  k *= 0.75 + 0.25 * smoothstep(0.0, 60.0, pos.z / uRight.w);
  return mix(c, uFogPx.rgb, clamp(k, 0.0, 0.9));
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
  vec3 metal = vec3(0.56, 0.58, 0.61) * (0.88 + 0.22 * seed) + vec3(0.02, 0.0, -0.01) * (seed - 0.5) * 4.0;
  vec3 a = metal;
  // weathering: long vertical streaks, darker toward the foot
  float st = o179n(vec2(u * 2.2 + seed * 31.0, z * 0.06));
  float st2 = o179n(vec2(u * 7.0 + seed * 13.0, z * 0.3));
  a *= 0.82 + 0.2 * st + 0.08 * st2;
  a *= mix(0.86, 1.04, clamp((z - z0) / max(1.0, z1 - z0) * 1.6, 0.0, 1.0));
  if (part == 1) {
    // soldered bands
    float bh = 7.3; float bd = abs(fract((z - z0) / bh) - 0.5) * bh;
    if (bd > bh * 0.5 - 0.09) a *= 0.7; else if (bd > bh * 0.5 - 0.16) a *= 1.1;
    // the seam at the back
    if (abs(abs(ang) - 3.14159) * r < 0.05) a *= 0.72;
    // the mouth near the top (B3 P2:507): a narrow slot, the pressed upper lip above it, the lower lip under
    float zm1 = zc - 0.7 * r, zm0 = zm1 - 1.25 * r, mw = 0.17 * r;
    float au = abs(u);
    if (au < mw && z > zm0 && z < zm1) { a = vec3(0.025, 0.027, 0.03); }
    else if (z >= zm1 && z < zm1 + 1.2 * r && au < mw * 1.25 * sqrt(max(0.0, 1.0 - (z - zm1) / (1.2 * r)))) a *= 1.28;
    else if (z <= zm0 && z > zm0 - 0.9 * r && au < mw * 1.15 * sqrt(max(0.0, 1.0 - (zm0 - z) / (0.9 * r)))) a *= 1.16;
    // rain has run down from the mouth for centuries
    else if (au < mw * 1.8 && z < zm0 && z > zm0 - 14.0 * r) a *= 0.86 + 0.1 * o179n(vec2(u * 9.0, z * 0.4));
  }
  if (part == 0) { a *= 0.86; if (z < z0 + 0.12) a *= 0.6; }
  if (open < 0.5 && (part == 2 || part == 3 || part == 4)) {
    // the lead cap: dull, darker, white-bloomed where the weather comes from
    a = vec3(0.29, 0.30, 0.33) * (0.9 + 0.2 * o179n(vec2(u * 3.0, z * 2.0)));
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
  const MAT = { facade: 0, slate: 1, lead: 2, stone: 3, iron: 4, envelope: 5, wood: 6, ground: 7, old: 8, glass: 9, copper: 10, hallStone: 11, chest: 12 };
  const MESH_VS = COMMON + CLIP + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in vec4 aP; layout(location=4) in vec4 aQ;
out vec3 vPos; out vec3 vNrm; out vec2 vUV; flat out vec4 vP; flat out vec4 vQ; out vec3 vG;
void main() {
  vec3 g = vec3(aPos.xy + uO179.xy, aPos.z);
  vec3 p = vec3(g.xy, g.z * uRight.w);
  vPos = p; vG = g; vNrm = normalize(vec3(aNrm.xy, aNrm.z / uRight.w)); vUV = aUV; vP = aP; vQ = aQ;
  gl_Position = o179Clip(p);
}`;
  const MESH_FS = COMMON + SHADE + `
in vec3 vPos; in vec3 vNrm; in vec2 vUV; flat in vec4 vP; flat in vec4 vQ; in vec3 vG;
uniform vec3 uO179Sky;   // the sky's light for the glass (rgb)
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
    vec3 stoneC = m == 8 ? vec3(0.38, 0.365, 0.34) : (m == 11 ? vec3(0.56, 0.56, 0.56) : vec3(0.47, 0.48, 0.5) * (0.92 + 0.12 * seed));
    a = ashlar(uv, stoneC, seed, m == 8 ? 0.8 : 0.55, m == 8 ? 1.6 : 1.1);
    float top = vQ.w, sh = vP.x;
    if (m == 8) a *= 0.86 + 0.16 * o179n(vec2(uv.x * 0.7, uv.y * 0.12)) - 0.1 * smoothstep(0.6, 1.0, o179n(vec2(uv.x * 3.0, uv.y * 0.2 + 4.0)));
    if (uv.y < 0.6) a *= 0.8;
    if (uv.y > top - 0.55 && uv.y <= top + 0.01) { a = stoneC * (uv.y > top - 0.2 ? 1.12 : (uv.y > top - 0.38 ? 0.95 : 0.62)); }
    if (sh > 0.0 && uv.y < top - 0.6) {
      float s = floor(uv.y / sh), f = fract(uv.y / sh) * sh;
      float bw = vQ.z, bi = floor(uv.x / bw), bu = (fract(uv.x / bw) - 0.5) * bw;
      bool door = vP.w >= 0.0 && abs(uv.x - vP.w) < 0.8 && uv.y < 2.4;
      float ww = m == 11 ? 0.7 : 0.6, w0 = m == 11 ? 0.15 : 0.3, w1 = m == 11 ? 0.88 : 0.76;
      if (door) {
        a = vec3(0.23, 0.17, 0.11) * (0.85 + 0.15 * o179n(uv * vec2(14.0, 2.0)));
        if (abs(uv.x - vP.w) > 0.72 || uv.y > 2.32) a = stoneC * 0.7;
        if (abs(abs(uv.x - vP.w) - 0.36) < 0.03 && uv.y < 2.2) a *= 0.7;
      } else if (abs(bu) < ww && f > sh * w0 && f < sh * w1) {
        bool rim = abs(bu) > ww - 0.08 || f < sh * w0 + 0.08 || f > sh * w1 - 0.08;
        bool bar = abs(bu) < 0.04 || abs(f - sh * (w0 + (w1 - w0) * 0.62)) < 0.04;
        float lit = step(o179h(vec2(bi * 1.7 + seed * 91.0, s * 3.1 + seed * 13.0)), vQ.x);
        if (rim) a = stoneC * 1.12;
        else if (bar) a = vec3(0.16, 0.15, 0.14);
        else if (lit > 0.5) { float k = 0.75 + 0.25 * o179h(vec2(bi, s) + seed); a = vec3(1.0, 0.68, 0.36) * k * (0.6 + 0.25 * smoothstep(sh * w0, sh * w1, f)) * uO179b.y; em = 1.0; }
        else a = vec3(0.07, 0.08, 0.095) + vec3(0.05) * smoothstep(sh * w1, sh * w0, f) * 0.6;
      }
      // the brass plate by the door (B3 P1:1908), none on the Hall of Carriage
      if (vQ.y > 0.5 && vP.w >= 0.0 && uv.x > vP.w + 0.95 && uv.x < vP.w + 1.4 && uv.y > 1.25 && uv.y < 1.62) { a = vec3(0.78, 0.6, 0.28); }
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
  else if (m == 6) { a = vec3(0.28, 0.19, 0.12) * (0.85 + 0.2 * o179n(uv * vec2(1.0, 9.0))); }
  else if (m == 7) {
    // the city's ground and its low roofs, seen from far off
    float n1 = o179n(vG.xy * 0.18), n2 = o179n(vG.xy * 0.9);
    a = vec3(0.3, 0.31, 0.33) * (0.8 + 0.3 * n1 + 0.1 * n2);
  }
  else if (m == 10) { float g = o179n(uv * vec2(0.8, 6.0)); a = mix(vec3(0.22, 0.24, 0.26), vec3(0.28, 0.52, 0.44), smoothstep(0.45, 0.75, g)); }
  else if (m == 9) {
    // the Chapel's roof of stained glass, seen from outside: dark, leaded, a sheen of the sky; lit from inside at night
    vec2 cell = floor(uv / vec2(1.3, 1.6));
    vec3 hue = 0.5 + 0.5 * cos(6.2831 * (o179h(cell + 3.0) + vec3(0.0, 0.33, 0.67)));
    a = mix(vec3(0.07, 0.08, 0.1), hue * 0.3, 0.4);
    vec2 f = fract(uv / vec2(1.3, 1.6)); if (f.x < 0.05 || f.y < 0.05) a = vec3(0.05);
    a += uO179Sky * 0.12;
  }
  vec3 n = normalize(vNrm);
  vec3 col = em > 0.5 ? mix(a, uFogPx.rgb, clamp(1.0 - exp(-max(0.0, length(vPos.xy - uEye.xy) - 12.0) * uO179b.z * 0.004), 0.0, 0.85)) : o179Lit(a, vPos, n, 0.0);
  oColor = vec4(col, 1.0); oAux = vec4((em > 0.5 ? 8.0 : 4.0) / 255.0, em, 0.0, 1.0);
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
      for (let i = 0; i < n; i++) { const t0 = TAU * i / n, t1 = TAU * (i + 1) / n, R = RC + 6; M.tri([CX, CY, z], [CX + Math.cos(t0) * R, CY + Math.sin(t0) * R, z], [CX + Math.cos(t1) * R, CY + Math.sin(t1) * R, z], [0, 0, 1], [0, 0], [0, 0], [0, 0], Pm, Q); } }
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
      if (b.roof === 'pitch') pitchedRoof(M, b, b.top, b.seed);
      else if (forRoad || !b.onMap) flatTop(M, b.x0, b.y0, b.x1 + 1, b.y1 + 1, b.top, MAT.lead, b.seed);
    }
    choirHall(M);
    mastAndCutter(M);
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
    boxWalls(M, { x0: ex - 4, y0: ey - 0.9, x1: ex + 2.5, y1: ey + 0.3, front: 2, door: null, seed: 0.6 }, ez - R * 0.92 - 0.1, MAT.wood, 0, 0, false, 1, 0);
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
  function chapelOutside(M, b, forRoad) {
    const X0 = b.x0 - 0.03, Y0 = b.y0 - 0.03, X1 = b.x1 + 1.03, Y1 = b.y1 + 1.03, zt = 10, rise = 7.5;
    boxWalls(M, Object.assign({}, b, { door: b.door, front: 0 }), zt, MAT.old, 0, 0, false, 4, 0.03);
    // buttresses down both long sides
    for (let y = Y0 + 2.5; y < Y1 - 1; y += 4.5) for (const [x, nx] of [[X0, -1], [X1, 1]]) {
      const bb = { x0: nx < 0 ? x - 1.6 : x, y0: y - 0.6, x1: nx < 0 ? x - 0.01 : x + 1.6 - 1, y1: y + 0.6 - 1, front: -1, seed: 0.1 };
      const xa = nx < 0 ? x - 1.6 : x, xb = nx < 0 ? x : x + 1.6;
      const Pm = [0, MAT.old, 0.1, -1], Q = [0, 0, 4, 8.5];
      M.wall(xa, y + 0.6, xb, y + 0.6, 0, 8.5, 0, 1, Pm, Q); M.wall(xb, y - 0.6, xa, y - 0.6, 0, 8.5, 0, -1, Pm, Q);
      const xo = nx < 0 ? xa : xb; if (nx < 0) M.wall(xo, y - 0.6, xo, y + 0.6, 0, 6.5, -1, 0, Pm, Q); else M.wall(xo, y + 0.6, xo, y - 0.6, 0, 6.5, 1, 0, Pm, Q);
      // a sloped top from the outer face (6.5) to the wall (8.5)
      const zi = 8.5, zo = 6.5, xi = nx < 0 ? xb : xa;
      M.quad([xo, y - 0.6, zo], [xo, y + 0.6, zo], [xi, y + 0.6, zi], [xi, y - 0.6, zi], nrm3([nx * 2, 0, 1.6]), [[0, 0], [1, 0], [1, 1], [0, 1]], Pm, Q);
      void bb;
    }
    // the glass roof: a steep pitch along the nave (north-south), ridge at zt + rise; ribs of copper and steel over it
    const xm = (X0 + X1) / 2, span = X1 - X0, sl = Math.hypot(span / 2, rise);
    const Pg = [0, MAT.glass, 0, -1], Qg = [0, 0, 1, 0];
    M.quad([X0, Y1, zt], [X0, Y0, zt], [xm, Y0, zt + rise], [xm, Y1, zt + rise], nrm3([-rise, 0, span / 2]), [[0, 0], [Y1 - Y0, 0], [Y1 - Y0, sl], [0, sl]], Pg, Qg);
    M.quad([X1, Y0, zt], [X1, Y1, zt], [xm, Y1, zt + rise], [xm, Y0, zt + rise], nrm3([rise, 0, span / 2]), [[0, 0], [Y1 - Y0, 0], [Y1 - Y0, sl], [0, sl]], Pg, Qg);
    // the gable ends: old stone up to the glass
    const Pm = [0, MAT.old, 0.2, -1], Q = [0, 0, 4, zt + rise + 1];
    M.tri([X1, Y0, zt], [X0, Y0, zt], [xm, Y0, zt + rise], [0, -1, 0], [0, zt], [span, zt], [span / 2, zt + rise], Pm, Q);
    M.tri([X0, Y1, zt], [X1, Y1, zt], [xm, Y1, zt + rise], [0, 1, 0], [0, zt], [span, zt], [span / 2, zt + rise], Pm, Q);
    // ribs: every 1.6 units along the nave, a copper rib standing a little proud of the glass
    const Pc = [0, MAT.copper, 0, -1];
    for (let y = Y0 + 0.8; y < Y1; y += 1.6) for (const s of [-1, 1]) {
      const xe = s < 0 ? X0 : X1, n = nrm3([s * rise, 0, span / 2]), o = 0.08, w = 0.09;
      const A = [xe + n[0] * o, y - w, zt + n[2] * o], B = [xe + n[0] * o, y + w, zt + n[2] * o], C = [xm + n[0] * o, y + w, zt + rise + n[2] * o], D = [xm + n[0] * o, y - w, zt + rise + n[2] * o];
      M.quad(A, B, C, D, n, [[0, 0], [0.2, 0], [0.2, sl], [0, sl]], Pc, Qg);
    }
    // the ridge
    M.quad([xm - 0.15, Y0, zt + rise + 0.12], [xm + 0.15, Y0, zt + rise + 0.12], [xm + 0.15, Y1, zt + rise + 0.12], [xm - 0.15, Y1, zt + rise + 0.12], [0, 0, 1], [[0, 0], [0.3, 0], [0.3, 30], [0, 30]], Pc, Qg);
    void forRoad;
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
    const data = buildStatic(id === ROAD);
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
  const FOG = { [CITY]: [70, 0.38], [ROAD]: [60, 0.22] };
  const LOOK = { sheen: 0.75, lamp: 1, haze: 1, roadHaze: 0.22, hz: 1, sky: 1 };
  const grey = () => { try { const w = typeof Weather !== 'undefined' ? Weather.state : 'overcast'; return w !== 'clear'; } catch (e) { return true; } };
  function setU(gl, prog, F, id) {
    const p = prog.p, off = OFF[id];
    if (!prog._u) prog._u = { o: gl.getUniformLocation(p, 'uO179'), b: gl.getUniformLocation(p, 'uO179b'), sky: gl.getUniformLocation(p, 'uO179Sky') };
    const f = FOG[id];
    gl.uniform4f(prog._u.o, off.x, off.y, f[0], f[1]);
    if (prog._u.b) gl.uniform4f(prog._u.b, LOOK.sheen, LOOK.lamp, LOOK.haze * (id === ROAD ? LOOK.roadHaze : 1), grey() ? LOOK.hz : LOOK.hz * 0.4);
    if (prog._u.sky) { const e = F.env || {}; const k = (e.skyDay != null ? e.skyDay : 0.7); gl.uniform3f(prog._u.sky, 0.6 * k, 0.64 * k, 0.7 * k); }
  }
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pass = {
    name: 'organum179', order: 26,
    init(gl) { try { initGL(gl); } catch (e) { warnOnce('init', e); } },
    enabled(F) { return on() && !!F.map && (F.map.id === CITY || F.map.id === ROAD); },
    draw(gl, F) {
      const t0 = now(), id = F.map.id, off = OFF[id];
      if (!GLS.pipeProg || !GLS.pipeProg.p || !GLS.meshProg || !GLS.meshProg.p) return;
      R3D.bindScene(gl, F);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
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
    dispose() { GLS.tpl = {}; GLS.mesh = {}; GLS.inst = { vbo: null, n: 0, data: null, key: '' }; GLS.sortAt = null; },
  };

  // ================================================================================================ THE CLASSIC VIEW
  // Every pipe in front of the eye is cast as an analytic cylinder, column by column, against the frame's own depth. A vertical
  // cylinder's light is one value down a column, so a column of a pipe is one shade and one strip of bands.
  const cpuStats = { ms: 0, px: 0, pipes: 0 };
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
    for (let i = 0; i < P.pipes.length; i++) {
      const p = P.pipes[i];
      const cxw = p.x + off.x, cyw = p.y + off.y, sx = cxw - cam.x, sy = cyw - cam.y;
      const trY = invDet * (-planeY * sx + planeX * sy); if (trY < p.r + 0.1) continue;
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
      const zm1 = zc - 0.7 * p.r, zm0 = zm1 - 1.25 * p.r, mw = 0.17 * p.r, bh = 7.3;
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
        let o = yA * w + x;
        const back = Math.abs(Math.abs(ang) - Math.PI) * p.r < 0.05;
        for (let y = yA; y <= yB; y++, o += w) {
          if (t >= dbuf[o]) continue;
          const z = cam.z - (y - horizon) * t / h;
          let v = alb, k = sh;
          if (z < p.z0 + foot) { const rz = p.r * (0.7 + 0.3 * (z - p.z0) / foot); if (lat > rz) continue; v *= 0.86; }
          else if (z > zc) { v = p.open ? v * 1.05 : 76; }
          else if (!simple) {
            const bd = Math.abs(((z - p.z0) / bh) % 1 - 0.5) * bh;
            if (bd > bh * 0.5 - 0.09) v *= 0.7;
            if (u < mw && z > zm0 && z < zm1) { v = 7; k = 1; }
            else if (u < mw * 1.25 && z >= zm1 && z < zm1 + 1.2 * p.r) v *= 1.25;
            if (back) v *= 0.75;
          }
          const c = v * k, r = (c * 0.96 * f + fr * (1 - f)) * light, g = (c * 0.99 * f + fg * (1 - f)) * light, bl = (c * 1.05 * f + fbB * (1 - f)) * light;
          fb[o] = ((255 << 24) | ((bl > 255 ? 255 : bl | 0) << 16) | ((g > 255 ? 255 : g | 0) << 8) | (r > 255 ? 255 : r | 0)) >>> 0;
          dbuf[o] = t; mbuf[o] = 4; px++;
        }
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
  }
  function start() {
    paintTextures();
    G.journal = []; G.tod = 8 / 24; G.noise = 1;
    buildMaps();
    loadMap(ROAD); G.state = 'play'; G.keys = {};
    try { if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('overcast'); } catch (e) { /* the engine's sky */ }
    return true;
  }
  // walking off the road's east end comes to the city's west edge, and back
  function tick() {
    if (!hasG() || !G.map || !isOurs(G.mapId) || G.state !== 'play') return;
    const c = Engine.cam;
    if (G.mapId === ROAD && c.x > ROAD_W - 1.6) loadMap(CITY, { x: 2.2, y: clamp(c.y - OFF[ROAD].y, 2, MH - 3), dir: c.dir });
    else if (G.mapId === CITY && c.x < 1.4) loadMap(ROAD, { x: ROAD_W - 2.4, y: clamp(c.y + OFF[ROAD].y, 2, ROAD_H - 3), dir: c.dir });
  }
  // the far country round the low land [PROPOSED]: the Spectral Woods a dark line to the west, low swells elsewhere
  function landmarks() {
    if (typeof LANDMARKS === 'undefined') return;
    const L = [
      { a: Math.PI, aw: 0.9, h: 0.05, p: 0.8, ridge: 0.9, seed: 3.3, far: 0.5, c: [62, 70, 74] },
      { a: -1.2, aw: 0.7, h: 0.035, p: 1.2, ridge: 0.4, seed: 1.7, far: 0.8, c: [118, 124, 132] },
      { a: 1.4, aw: 0.8, h: 0.03, p: 1.2, ridge: 0.4, seed: 5.1, far: 0.85, c: [120, 126, 134] },
    ];
    for (const id of [CITY, ROAD]) if (!LANDMARKS[id]) LANDMARKS[id] = L;
  }
  function wire() {
    landmarks();
    if (typeof R3D !== 'undefined' && R3D.addPass) { try { R3D.addPass(pass); } catch (e) { warnOnce('pass', e); } }
    if (typeof Engine !== 'undefined' && Engine.addPostHook) Engine.addPostHook((F) => { try { cpuHook(F); } catch (e) { warnOnce('cpu', e); } }, -9.4);
    if (typeof update === 'function') {
      const _u = update;
      update = function () { const r = _u.apply(this, arguments); try { tick(); } catch (e) { warnOnce('tick', e); } return r; };
    }
    try { if (typeof EXTRAS17 !== 'undefined' && EXTRAS17.register) EXTRAS17.register({ id: ID, title: TX.title, tag: TX.tag, blurb: TX.blurb, start }); } catch (e) { warnOnce('register', e); }
  }
  wire();

  // a way in for the pictures and the tests: build the maps in the current session and stand somewhere
  function goto(id, x, y, dir) {
    if (!G.maps[CITY]) buildMaps();
    loadMap(id, { x, y, dir: dir || 0 });
  }
  return { FOG, LOOK, ID, CITY, ROAD, CHAPEL, TX, TEXTS, plan, buildCity, buildRoad, buildMaps, goto, pass, GLS, cpuStats, OFF, start, tierFt, radiusOf, C: { CX, CY, RC, SQ, PRE, CHAP, CLOSE, PLAZA, HALLR, RING } };
})();
if (typeof window !== 'undefined') window.ORGANUM179 = ORGANUM179;
