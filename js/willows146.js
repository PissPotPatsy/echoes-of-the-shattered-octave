// ============================================================
//  willows146 — Phase 146c: the Willow Walks and the Plaza of the Willows (the approved world plan's Road 4, Phase 81,
//  joined to the Sunken Court's east side; the owner, 7 Dec 2026: "put it in the heart of the woods with the homes,
//  buildings, businesses or whatever else is in the Bible around it", and "I approve of the proposals").
//
//  THE WILLOW WALKS [PROPOSED name, approved 13 Nov]: a marble causeway half under water, bending from pool to pool,
//    through the Long Colonnade [PROPOSED name, approved 13 Nov] and out into the Plaza. Things to read, nothing to take:
//    a looters' tally scratched inside a doorway, and the chalk mark where a salvage crew stopped and went back ("looted
//    monthly by crews who have learned not to speak near the residents", Vol I). A salvage crew of three who speak only by
//    signs [PROPOSED, approved 13 Nov]. At night, from the north, the Chorister's names (Phase 81: "the wonder ... made
//    audible").
//  THE PLAZA OF THE WILLOWS (Book Four ch. 4; Vol V §3): "a sunken square of white marble, a foot under water in the
//    spring", two hundred Hollows walking their loops through it. The four whose loops the book gives, at their
//    Harvestmonth lengths: the woman in the doorway on the north side, grey dress, apparent forty ("— and I'll fetch the
//    other one": nine words in 416, four in Harvestmonth 419); a man by the fountain ("Mind the step, Wenna, it's wet.",
//    six); a woman with a basket ("Two loaves and the small one, please.", seven); a boy of about twelve with his back to
//    the fountain ("four, and then we go", Vol II, Phase 81). The Plaza of the Fountains "beyond it", seen through an arch,
//    not entered. What is not shown: the Choir-That-Eats; this is the Plaza before, in Harvestmonth.
//  SABLE'S CENSUS. The plan's "junior Veil scribe" is not built: the Series Bible makes Sable the last Veil-sworn scribe,
//    and Book Four has Sable herself taking the Plaza's census in Harvestmonth 419 ("two hundred and four loops for the
//    Plaza of the Willows alone. Each one entered in her small clear hand with the date and the number of words"). So the
//    small task is hers: ask her about the Plaza of the Willows, and she asks you to count three loops for her, standing
//    still and quiet by each. Then tell her.
//  Flags: p146_census (0 not asked, 1 asked, 2 counted, 3 told her), p146_counted (bits 0-2: the doorway, the step, the
//  basket), p146_tally, p146_mark (0/1). No Math.random (the maps are built with it held to a seed of their own).
// ============================================================
'use strict';

const WILLOWS146 = (function () {
  const GROVE = 'whispergrove', WALKS = 'p146_walks', PLAZA = 'p146_willows';
  const GATE = [47, 21];                       // the Court's east side, between two drowned houses
  const WW = 64, WH = 22, PW = 40, PH = 34;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('willows146: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const F = () => G.flags;
  const int = (k) => (hasG() ? Number(F()[k]) | 0 : 0);

  // ---------------------------------------------------------------- text (French: tools/i18n/p146-willows.tsv)
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    walks: S('The Willow Walks'),
    plaza: S('The Plaza of the Willows'),
    toWalks: S('East, along the Willow Walks'),
    toCourt: S('West, back to the Sunken Court'),
    toPlaza: S('On, into the Plaza of the Willows'),
    backWalks: S('Back along the Willow Walks'),
    column: S('A column of the Long Colonnade. Its pair across the causeway fell into the pool a long time ago.'),
    tally: S('Inside the door-frame, scratched with a knife: a row of tallies, one for every month since 416. Under the last one, in a different hand: NOT AGAIN.'),
    tallyAgain: S('The looters\' tally. NOT AGAIN, in a different hand.'),
    mark: S('A chalk mark on a column: a cross, and under it an arrow pointing back the way you came. Someone\'s crew got this far and no farther.'),
    markAgain: S('The chalk cross, and the arrow pointing back.'),
    crew: [
      S('A salvage hand sorting brass from a sack. She puts a finger to her lips, points at you, then at the Plaza, and shakes her head, slowly.'),
      S('A salvage hand with a coil of rope. He taps his own mouth twice and then his ear: they hear you, he means, or you will hear them.'),
      S('The third of the crew is counting the sacks on her fingers. When she sees you she holds up one hand, all five fingers, and then closes it. Five months. Or five of them. She does not explain.'),
    ],
    names: S('From the north, a long way off, low and thin, a voice is saying names, one after another, in order.'),
    door: S('The door stands open on a dark room. A table is laid in there. You do not go in.'),
    arch: S('Through the arch, down three steps: another sunken square, fountains in it, and more of them standing in the water. The Plaza of the Fountains. You do not go on.'),
    fountain: S('The fountain of the Plaza of the Willows. The water still runs. A boy sits with his back to it.'),
    womanName: S('A woman in a doorway'), manName: S('A man by the fountain'), basketName: S('A woman with a basket'), boyName: S('A boy by the fountain'),
    hollow: S('A Hollow'),
    counted: [
      S('You stand still and quiet and count. Four words: "— fetch the other one." You count them twice. Four.'),
      S('You stand still and quiet and count. "Mind the step, Wenna, it\'s wet." Six words. Six.'),
      S('You stand still and quiet and count. "Two loaves and the small one, please." Seven words. Seven.'),
    ],
    tooLoud: S('She stops, between one word and the next, and waits. You are not quiet enough to count by.'),
    allCounted: S('Three loops, counted for Sable\'s census: the doorway four words, the step six, the basket seven. She will want to hear it.'),
    topic: S('The Plaza of the Willows'),
    ask: S('East of the Court, along the Willow Walks. Two hundred and four of them, in the Ledger, each with its loop and its number of words. Count three for me, if you go: the woman in the doorway on the north side, the man by the fountain, the woman with the basket. Stand still. Be quiet. They stop if you breathe on them, and then you have to wait.'),
    remind: S('Three. The doorway, the fountain, the basket. Still and quiet.'),
    told: S('Four, six and seven. The doorway was nine words the spring I first wrote her down, and eight the day after. Four now. Entry: the stranger counted three loops in the Plaza of the Willows, and was quiet. Thank you. Nobody counts them who does not have to.'),
    after: S('Two hundred and four. Three of them counted by you this autumn. I have written that down too.'),
    jAsk: S('Sable asked me to count three loops in the Plaza of the Willows for her census: the woman in the doorway, the man by the fountain, the woman with the basket. Still and quiet by each.'),
    jCounted: S('I counted three loops in the Plaza of the Willows for Sable: the doorway four words, the step six, the basket seven.'),
    jTold: S('I told Sable the three counts. The woman in the doorway said nine words the spring Sable first wrote her down. She says four now.'),
  };
  const CANON_LINES = {
    door: [S('...fetch the other one...'), S('...the other one...')],
    step: [S('...mind the step, Wenna, it\'s wet...')],
    basket: [S('...two loaves and the small one, please...')],
    boy: [S('...four, and then we go...')],
  };
  // the other loops in the Plaza [PROPOSED]: the last things people said, worn short
  const LOOPS = [
    [S('...is that you? is that...')], [S('...I said I would, didn\'t I...')], [S('...hold it, hold it, there...')],
    [S('...not before supper...')], [S('...the blue thread, not the grey...')], [S('...we\'ll be late, we\'ll be...')],
    [S('...tell your father...')], [S('...one more, then...')], [S('...it\'s only the wind...')], [S('...come and look at this...')],
    [S('...where did I put...')], [S('...it was here a moment ago...')],
  ];

  // ---------------------------------------------------------------- the maps
  const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const pathY = (x) => 11 + Math.round(4 * Math.sin(x * 0.12) + 1.5 * Math.sin(x * 0.31 + 1));
  function buildWalks() {
    const m = new GameMap(WALKS, TX.walks, WW, WH, {
      outdoor: true, floor: 't_shallows', floorTextures: ['t_shallows', 't_marble', 't_water'], fogDist: 21, fogColor: [104, 88, 128], ambient: 0.17,
      music: 'grove', danger: 1, spawn: { x: 1.6, y: pathY(1) + 0.5, dir: 0 },
    });
    m.border('t_greymarble');
    // the causeway, three wide, bending from pool to pool
    for (let x = 1; x < WW - 1; x++) { const c = pathY(x); for (let y = c - 1; y <= c + 1; y++) if (y > 0 && y < WH - 1) m.setFloor(x, y, 1); }
    // deep pools off the causeway, lit
    for (const [cx, cy, rx, ry] of [[10, 4, 4, 2], [18, 17, 5, 2.5], [33, 3, 4, 1.6], [40, 18, 6, 2.2], [55, 4, 5, 2]]) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (x < 1 || y < 1 || x >= WW - 1 || y >= WH - 1) continue;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && Math.abs(y - pathY(x)) > 1) m.setFloor(x, y, 2);
      }
    }
    // the Long Colonnade: columns either side of the causeway, every third cell, some fallen
    for (let x = 22; x <= 46; x += 3) for (const side of [-3, 3]) {
      if (hsh(x, side, 7) < 0.3) continue;
      const y = pathY(x) + side; if (y > 0 && y < WH - 1) m.set(x, y, { tex: 't_marble', p146col: 1 });
    }
    // a drowned house with an open doorway: the looters' tally inside
    for (let x = 48; x <= 54; x++) { m.set(x, 1, WALL('t_greymarble')); if (x !== 51) m.set(x, 5, WALL('t_greymarble')); }
    for (let y = 1; y <= 5; y++) { m.set(48, y, WALL('t_greymarble')); m.set(54, y, WALL('t_greymarble')); }
    for (let y = 2; y <= 4; y++) for (let x = 49; x <= 53; x++) m.setFloor(x, y, 1);
    m.set(0, pathY(1), DOOR({ portal: { map: GROVE, x: GATE[0] - 1.4, y: GATE[1] + 0.5, dir: Math.PI }, label: TX.toCourt }));
    m.set(WW - 1, pathY(WW - 2), DOOR({ portal: { map: PLAZA, x: 1.6, y: 17.5, dir: 0 }, label: TX.toPlaza }));
    m.deco('sign', 51.5, 2.2, { radius: 0.2, scale: 0.6, use: 'p146_tally', label: TX.tally });
    { const x = 31, y = pathY(31) + 3; if (m.get(x, y) && m.get(x, y).p146col) m.deco('sign', x + 0.5, y - 0.55, { radius: 0.15, scale: 0.5, use: 'p146_mark', label: TX.mark }); else m.deco('sign', 31.5, pathY(31) + 2.2, { radius: 0.15, scale: 0.5, use: 'p146_mark', label: TX.mark }); }
    // the salvage crew, at work, saying nothing
    [[37.5, pathY(37) - 1.6, 'p16f_dockwoman'], [39.0, pathY(39) - 2.0, 'p16f_dockman'], [36.2, pathY(36) - 2.4, 'p16f_dockwoman']].forEach(([x, y, sp], i) =>
      m.deco(sp, x, y, { radius: 0.3, scale: 0.95, use: 'p146_crew', crew: i, label: TX.crew[i] }));
    m.deco('crates', 38.2, pathY(38) - 3.0, { radius: 0.4, scale: 0.7 });
    // willows, off the causeway and the pools
    for (let k = 0; k < 160; k++) {
      const x = 2 + hsh(k, 1, 11) * (WW - 4), y = 2 + hsh(k, 2, 11) * (WH - 4), ix = x | 0, iy = y | 0;
      if (m.isSolidCell(ix, iy) || m.floorCells[iy * WW + ix] !== 0 || Math.abs(iy - pathY(ix)) < 3) continue;
      if (m.entities.some((e) => (e.x - x) ** 2 + (e.y - y) ** 2 < 6)) continue;
      m.deco('willow', x, y, { scale: 1.6 + hsh(k, 3, 11) * 0.7, radius: 0.4, label: 'A silver weeping willow. The fronds reach the water, and the water lights where they touch.' });
    }
    // what walks the Grove
    m.enemy('proctor', 26.5, pathY(26) - 4.5);
    return m;
  }
  function buildPlaza() {
    const m = new GameMap(PLAZA, TX.plaza, PW, PH, {
      outdoor: true, floor: 't_shallows', floorTextures: ['t_shallows', 't_marble', 't_water'], fogDist: 22, fogColor: [104, 88, 128], ambient: 0.17,
      music: 'grove', danger: 1, spawn: { x: 1.6, y: 17.5, dir: 0 },
    });
    m.border('t_greymarble');
    // the house fronts: a house to every five cells along each side, grey-white marble under lead, each its own height
    for (let x = 0; x < PW; x++) for (const y of [0, PH - 1]) m.set(x, y, WALL(((x / 5) | 0) % 2 ? 't_marble' : 't_greymarble'));
    for (let y = 1; y < PH - 1; y++) for (const x of [0, PW - 1]) m.set(x, y, WALL(((y / 5) | 0) % 2 ? 't_marble' : 't_greymarble'));
    // the steps down into the square: dry marble round the edge
    for (let x = 1; x < PW - 1; x++) for (const y of [1, 2, PH - 3, PH - 2]) m.setFloor(x, y, 1);
    for (let y = 1; y < PH - 1; y++) for (const x of [1, 2, PW - 3, PW - 2]) m.setFloor(x, y, 1);
    // the house fronts: a doorway every few cells, open on dark rooms
    for (let x = 4; x < PW - 3; x += 5) { m.set(x, 0, DOOR({ locked: '__never', lockMsg: TX.door, label: TX.door })); m.set(x, PH - 1, DOOR({ locked: '__never', lockMsg: TX.door, label: TX.door })); }
    for (let y = 5; y < PH - 4; y += 6) if (y !== 17) m.set(PW - 1, y, DOOR({ locked: '__never', lockMsg: TX.door, label: TX.door }));
    m.set(20, 0, DOOR({ locked: '__never', lockMsg: TX.door, label: TX.door }));
    m.set(PW - 1, 17, DOOR({ locked: '__never', lockMsg: TX.arch, label: TX.arch, tex: 't_greymarble' }));
    m.set(0, 17, DOOR({ portal: { map: WALKS, x: WW - 2.4, y: pathY(WW - 2) + 0.5, dir: Math.PI }, label: TX.backWalks }));
    // the fountain, and the deep basin round it
    for (let y = 15; y <= 19; y++) for (let x = 18; x <= 22; x++) if ((x - 20) ** 2 + (y - 17) ** 2 <= 5) m.setFloor(x, y, 2);
    m.deco('basin', 20.5, 17.5, { radius: 0.9, scale: 1.2, glow: 0.5, label: TX.fountain });
    // the four the book gives
    const canon = [
      ['door', TX.womanName, 20.5, 1.7, Math.PI / 2],
      ['step', TX.manName, 17.4, 17.6, 0],
      ['basket', TX.basketName, 23.2, 16.2, Math.PI],
      ['boy', TX.boyName, 20.5, 19.6, Math.PI / 2],
    ];
    for (const [key, name, x, y, dir] of canon) m.add({ kind: 'npc', id: 'hollow', name, sprite: 'hollow', x, y, dir, solid: true, radius: 0.3, loop: true, lines: CANON_LINES[key], p146: key });
    // and the others: two hundred and four in all; enough of them here to fill it
    for (let k = 0; k < 26; k++) {
      const x = 4 + hsh(k, 5, 13) * (PW - 8), y = 4 + hsh(k, 6, 13) * (PH - 8);
      if (((x - 20.5) ** 2 + (y - 17.5) ** 2) < 12) continue;
      if (m.entities.some((e) => (e.x - x) ** 2 + (e.y - y) ** 2 < 4)) continue;
      m.add({ kind: 'npc', id: 'hollow', name: TX.hollow, sprite: 'hollow', x, y, solid: true, radius: 0.3, loop: true, lines: LOOPS[k % LOOPS.length] });
    }
    for (const [x, y] of [[4.5, 4.5], [35.5, 4.5], [4.5, 29.5], [35.5, 29.5], [11.5, 26.5], [29.5, 8.5]]) m.deco('willow', x, y, { scale: 1.8, radius: 0.4, label: 'A silver weeping willow. The fronds reach the water, and the water lights where they touch.' });
    m.enemy('proctor', 33.5, 26.5);
    return m;
  }

  // ---------------------------------------------------------------- the 3D view: columns and house fronts with their height
  // Faces from the wall's top (1) up on every face that looks onto open water or marble, into the map's merged mesh (the
  // cells stay plain walls, so the maps keep their flat renderer): the Long Colonnade's columns, the drowned house on the
  // Walks, the Plaza's house fronts round the square (doors included, so the front runs on above them).
  function tallMesh(m, h) {
    if (!m || !h || !h.B || (m.id !== WALKS && m.id !== PLAZA)) return 0;
    const B = h.B, mat = h.MAT.wall;
    const open = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !m.isSolidCell(x, y);
    let tris = 0;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const c = m.get(x, y); if (!c || !c.tex) continue;
      let z1 = 0;
      if (m.id === WALKS) z1 = c.p146col ? 3.4 : (x >= 48 && x <= 54 && y >= 1 && y <= 5) ? 3.0 : 0;
      else z1 = (x === 0 || y === 0 || x === m.w - 1 || y === m.h - 1) ? 3.4 + hsh(((x === 0 || x === m.w - 1) ? y : x) / 5 | 0, (x === 0 || x === m.w - 1) ? 1 : 2, 21) * 2.2 : 0;
      if (!z1) continue;
      const L = h.tex(c.door ? 't_greymarble' : c.tex), z0 = 1;
      const F = [];
      if (open(x + 1, y)) F.push([x + 1, y, x + 1, y + 1, 0, 1, 1, 0, 1]);
      if (open(x - 1, y)) F.push([x, y, x, y + 1, 1, 0, -1, 0, 1]);
      if (open(x, y + 1)) F.push([x, y + 1, x + 1, y + 1, 1, 0, 0, 1, 0.8]);
      if (open(x, y - 1)) F.push([x, y, x + 1, y, 0, 1, 0, -1, 0.8]);
      for (const [xa, ya, xb, yb, ua, ub, nx, ny, side] of F) {
        const a0 = B.vert(xa, ya, z0, ua, z1 - z0, L, -1, mat, side, nx, ny, 0), b0 = B.vert(xb, yb, z0, ub, z1 - z0, L, -1, mat, side, nx, ny, 0);
        const b1 = B.vert(xb, yb, z1, ub, 0, L, -1, mat, side, nx, ny, 0), a1 = B.vert(xa, ya, z1, ua, 0, L, -1, mat, side, nx, ny, 0);
        B.quad(a0, b0, b1, a1); tris += 2;
      }
    }
    return tris;
  }
  try { if (typeof R3D !== 'undefined' && typeof R3D.extendMesh === 'function') R3D.extendMesh(tallMesh); } catch (e) { warnOnce('mesh', e); }

  // ---------------------------------------------------------------- Sable's census
  const CANON_BIT = { door: 0, step: 1, basket: 2 };
  let stillT = 0, lastNow = 0, nearKey = null, loudSaid = false;
  function say(t, cls, ttl) { try { if (typeof msg === 'function') msg(t, cls || '', ttl || 5200); } catch (e) { /* cosmetic */ } }
  function census() {
    if (!hasG() || G.mapId !== PLAZA || int('p146_census') !== 1 || !G.map) { stillT = 0; return; }
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, dt = lastNow ? Math.min(0.25, now - lastNow) : 0; lastNow = now;
    const c = Engine.cam; let best = null, bd = 2.6;
    for (const e of G.map.entities) { if (!e || !e.p146 || !(e.p146 in CANON_BIT)) continue; const d = Math.hypot(e.x - c.x, e.y - c.y); if (d < bd) { bd = d; best = e; } }
    if (!best) { stillT = 0; nearKey = null; loudSaid = false; return; }
    if (best.p146 !== nearKey) { nearKey = best.p146; stillT = 0; loudSaid = false; }
    const bit = CANON_BIT[best.p146]; if (int('p146_counted') & (1 << bit)) return;
    const moving = G.vel && Math.hypot(G.vel.x || 0, G.vel.y || 0) > 0.05, loud = (G.noise || 0) > 1.6;
    if (moving) { stillT = 0; return; }
    if (loud) { stillT = 0; if (!loudSaid) { loudSaid = true; say(TX.tooLoud); } return; }
    stillT += dt;
    if (stillT < 4) return;
    stillT = 0; F().p146_counted = (int('p146_counted') | (1 << bit)) & 7; say(TX.counted[bit], '', 7000);
    if ((int('p146_counted') & 7) === 7) { F().p146_census = 2; say(TX.allCounted, '', 7000); try { journal('side', TX.jCounted); } catch (e) { warnOnce('journal', e); } }
  }
  // Sable's own subject: what she says depends on how far the count has gone. Reading it only reads (Phase 196, the
  // owner's ruling of 13 Dec 2026, "Only asking Sable counts"): a copy, a save, a log or the subject list never moves it.
  function topicText() {
    if (!hasG()) return TX.ask;
    return [TX.ask, TX.remind, TX.told, TX.after][int('p146_census')] || TX.ask;
  }
  // The asking itself: after the dialogue's askTopic has answered, if it was Sable asked this subject and she gave its
  // answer (not a blunt refusal), the census moves on: 0 -> 1 with a logbook line, 2 -> 3 with twenty experience.
  function asked(t, s, n0) {
    if (t !== TX.topic || typeof DLG === 'undefined' || !DLG || typeof NPCS === 'undefined' || !NPCS.sable_wg || DLG.npc !== NPCS.sable_wg || !hasG()) return;
    if (int('p146_census') !== s) return;
    const L = DLG.log || [], last = L.length > n0 ? L[L.length - 1] : null;
    const ans = [TX.ask, TX.remind, TX.told, TX.after][s] || TX.ask;
    if (!last || last.who !== 'them' || typeof last.t !== 'string' || !last.t.startsWith(ans)) return;
    if (s === 0) { F().p146_census = 1; try { journal('side', TX.jAsk); } catch (e) { warnOnce('journal', e); } }
    else if (s === 2) { F().p146_census = 3; try { if (typeof questXp === 'function') questXp(20); journal('side', TX.jTold); } catch (e) { warnOnce('told', e); } }
  }
  function addTopic() {
    try {
      if (typeof NPCS === 'undefined' || !NPCS.sable_wg || !NPCS.sable_wg.topics) return false;
      const T = NPCS.sable_wg.topics; if (Object.getOwnPropertyDescriptor(T, TX.topic)) return true;
      Object.defineProperty(T, TX.topic, { get: topicText, enumerable: true, configurable: true });
      return true;
    } catch (e) { warnOnce('topic', e); return false; }
  }

  // ---------------------------------------------------------------- the things you read and use
  function use(e) {
    if (!e || !hasG()) return false;
    if (e.use === 'p146_tally') { const seen = int('p146_tally') === 1; F().p146_tally = 1; say(seen ? TX.tallyAgain : TX.tally, '', 7000); return true; }
    if (e.use === 'p146_mark') { const seen = int('p146_mark') === 1; F().p146_mark = 1; say(seen ? TX.markAgain : TX.mark, '', 7000); return true; }
    if (e.use === 'p146_crew') { say(TX.crew[(e.crew | 0) % 3], '', 7000); return true; }
    return false;
  }
  function sanitize() {
    if (!hasG()) return;
    const f = F(), c = Number(f.p146_census); f.p146_census = Number.isInteger(c) && c >= 0 && c <= 3 ? c : 0;
    const b = Number(f.p146_counted); f.p146_counted = Number.isInteger(b) && b >= 0 && b <= 7 ? b : 0;
    for (const k of ['p146_tally', 'p146_mark']) { const v = Number(f[k]); f[k] = v === 1 ? 1 : 0; }
  }
  const isNight = () => typeof G !== 'undefined' && (G.tod < 0.22 || G.tod > 0.8);

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 1146;
        try {
          if (maps) {
            const wg = maps[GROVE];
            if (wg && wg.w === 48 && wg.h === 48) wg.set(GATE[0], GATE[1], DOOR({ portal: { map: WALKS, x: 1.6, y: pathY(1) + 0.5, dir: 0 }, label: TX.toWalks }));
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            if (!maps[WALKS]) maps[WALKS] = buildWalks();
            if (!maps[PLAZA]) maps[PLAZA] = buildPlaza();
          }
        } catch (e) { warnOnce('build', e); } finally { Math.random = rn; }
        return maps;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) { try { if (use(e)) return; } catch (err) { warnOnce('use', err); } return _u.apply(this, arguments); };
    }
    if (typeof askTopic === 'function') {
      const _a = askTopic;
      askTopic = function (t) {
        let s = 0, n0 = 0;
        try { s = int('p146_census'); n0 = typeof DLG !== 'undefined' && DLG && DLG.log ? DLG.log.length : 0; } catch (e) { warnOnce('ask', e); }
        const r = _a.apply(this, arguments);
        try { asked(t, s, n0); } catch (e) { warnOnce('ask', e); }
        return r;
      };
    }
    if (typeof checkTriggers === 'function') {
      const _c = checkTriggers;
      checkTriggers = function () { const r = _c.apply(this, arguments); try { census(); } catch (e) { warnOnce('census', e); } return r; };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () {
        const r = _l.apply(this, arguments);
        try { sanitize(); addTopic(); stillT = 0; lastNow = 0; if (G.mapId === WALKS && isNight()) setTimeout(() => { if (G.mapId === WALKS) say(TX.names, 'voice', 7000); }, 2500); } catch (e) { warnOnce('load', e); }
        return r;
      };
    }
    addTopic();
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { TX, TEXTS, CANON_LINES, LOOPS, WALKS, PLAZA, GATE, pathY, tallMesh, buildWalks, buildPlaza, census, topicText, addTopic, use, sanitize };
})();
if (typeof window !== 'undefined') window.WILLOWS146 = WILLOWS146;
