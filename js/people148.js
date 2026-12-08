// ============================================================
//  people148 — Phase 148, the peopled places (the owner's standing rule of 7 Dec 2026: "I do not want any location,
//  region or place even buildings to look and feel empty unless specifically stated or it just makes sense").
//
//  A measure of every map at midday (story/Game Layer/Phase 148 - The peopled places (record).md) found Null-Watch the
//  widest gap: twenty-five people on four miles of wall, eighteen in the Talking Halls. This module peoples the places
//  the measure found empty, one dresser to a place, each from its book lines. Part one: Null-Watch's Wall and its Halls.
//
//  CANON (Book Three, Part One, ch. 2, 770 to 781): "And everywhere, on every wall-walk and tower and stair, there were
//  people, and every one of them was talking." "Voices. Hundreds of them. Not shouting. Talking, steadily, in ordinary
//  conversational tones, all at once, all along the wall." "Men and women in grey, in pairs, on the walls, in long coats
//  with lead plates sewn into them that made them walk like people wading. Every one of them talking to the one beside
//  them, on and on, about nothing, about onions and cable-eyes and the days of the week." "It went on day and night, in
//  every corridor, on every stair, in the barracks while men slept. Paired watchers sat by the bunks and talked to the
//  sleepers." "And nobody, anywhere, was silent." The four overheard lines and "Now, the thing with gravy" are the book's
//  own (771 to 779, 819). A rota-number is stitched on the breast instead of a name (785). Vol II has the garrison at
//  about eight thousand under arms and two thousand condemned (V2:412); the manuscript gives no count.
//  INVENTED [PROPOSED]: every other overheard line; who stands where; the porters, the queue at the issue-hatch, the
//  carried things (pails, loaves, slates, rammers, crates); the rota-numbers on the new coats.
//
//  How: each dresser appends its people to the map's own list AFTER baseCount and marked transient, so no save changes
//  shape and nothing is saved: anim.js tidies transient figures away at every door, and the map is dressed again, the
//  same, each time it is entered (loadMap). A map as buildAllMaps makes it is untouched. No random number: every
//  choice is a fixed hash of the cell. Walkers move on a fixed beat (a pair side by side, "like people wading"), stop
//  while you stand in their way, and never block you (they are not solid); those who stand are solid and stand clear of
//  every way. Talking to one of them gives what they are saying to the one beside them: they do not stop for you.
//  At night the streets thin and the wall does not. At the Refusal (REFUSAL114's half-hour) the wall chants the days.
//  Switch: Options, Graphics & access, "Peopled places" (on): off is the game exactly as before (the people are hidden).
// ============================================================
'use strict';

const PEOPLE148 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('people148: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.flags;
  const say = (t, cls, ms) => { try { if (typeof msg === 'function') msg(t, cls || '', ms || 5200); } catch (e) { /* cosmetic */ } };
  // the switch (Options, Graphics & access: "Peopled places"), remembered on this device
  const KEY = 'octave.people148.v1', cfg = { on: true };
  try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(KEY)) || 'null'); if (o && typeof o === 'object') cfg.on = o.on !== false; } catch (e) { /* defaults */ }
  const on = () => cfg.on !== false;
  function setOn(v) { cfg.on = !!v; try { localStorage.setItem(KEY, JSON.stringify({ on: cfg.on })); } catch (e) { /* session only */ } settle(); }

  const TX = {
    trooper: S('A trooper of the Watch'), gunner: S('A gunner of the Watch'), sentry: S('A sentry of the Watch'), watcher: S('A watcher by the bunks'),
    greet: S('"—keep talking, friend, it all counts—"'),
    // what they say after the line (they do not stop)
    tail0: S('They do not stop for you.'), tail1: S('The other one nods at you without stopping: keep talking.'), tail2: S('Neither of them looks round.'),
    // the Watch, by day: the book's own five, then the Watch's other talk
    say: [
      S('"—and then you take your onions, and you want them sliced thin, not chopped, thin, and you want a heavy pan—"'),
      S('"—forty-one, forty-two, forty-three, and that\'s the cable-eyes on the north face of Six done, now the south face, forty-four—"'),
      S('"—told her, I said, you can have the blue or you can have the green, but you can\'t have both and expect your mother not to say something—"'),
      S('"—Rootday, Hearthday, Massday, Stasisday, Dawnday, Driftday, Memoryday, Nullday, Rootday, Hearthday—"'),
      S('"—now, the thing with gravy—"'),
      S('"—five sovereigns the cask, the sutler says, five, for lamp-oil, I said I\'d sooner sit in the dark and talk—"'),
      S('"—a cart has four wheels and a tail-board and a pin for the tail-board, and the pin\'s gone, and that\'s my afternoon—"'),
      S('"—you don\'t name a hen. You number a hen. Everybody knows that—"'),
      S('"—they gave me the boots of a man two sizes bigger, so I wear three socks, and the third sock is a story in itself—"'),
      S('"—barley, then oats, then barley again if the spring\'s wet. That\'s the whole of farming, my uncle said, and then he lost the farm—"'),
      S('"—no, the other Massday. The Massday before the one you mean—"'),
      S('"—two hundred and twelve stairs. I\'ve counted. Everybody\'s counted. Nobody gets the same number twice—"'),
      S('"—so she says a sovereign, and I say a sovereign is robbery, and she says then go and be robbed somewhere else—"'),
      S('"—pastry wants cold hands and a cold slab, and you don\'t talk to it— well. You talk to it here—"'),
      S('"—horn buttons are best. Bone cracks. Brass wants polishing, and who has the time—"'),
      S('"—second sitting, third mess, and if it\'s stew again I\'ll eat it, I\'m not proud—"'),
      S('"—everybody says the seven times table is the hard one. It\'s the eight. Eight sevens. See? Nobody knows—"'),
      S('"—wet wood smokes and green wood spits and old wood goes too fast, so there\'s no good wood. There\'s only wood—"'),
      S('"—my sister kept the bakery with the blue door, and the bell over the door, and the bell had a crack in it—"'),
      S('"—mended it with the grey thread. There is only the grey thread. Everything on the Watch is mended with the grey thread—"'),
    ],
    // up on the wall-walk
    wall: [
      S('"—that\'s the south face of Seven, fifty-one, fifty-two, and one of them\'s rusting, I\'ll put it on the sheet—"'),
      S('"—elevation four and a quarter, she says, every morning, four and a quarter, as if the edge of the world might have moved in the night—"'),
      S('"—don\'t look out there. Look at me. I have a lovely face, my mother always said so—"'),
      S('"—Rootday— your turn— Hearthday— yours— Massday—"'),
      S('"—the wind up here doesn\'t come off anything. It just comes—"'),
      S('"—keep your eyes on the cope-stones and talk about bread, so: bread. Dark rye, with seeds in—"'),
    ],
    // in the Halls, by the bunks and at the tables
    halls: [
      S('"—in, and out, that\'s it. And the calf was a heifer after all, I told you she would be—"'),
      S('"—you\'re breathing like a bellows, Thirty, and I\'m talking like one, so we\'re a pair—"'),
      S('"—deal again. No, deal again. You dealt that one off your sleeve, I saw your sleeve move—"'),
      S('"—who had the last of the salt? Somebody had the last of the salt and didn\'t say. On the Watch. Where everybody says everything—"'),
      S('"—that\'s my two hours, and I\'ve told him the whole of my aunt\'s wedding, twice, and he slept through both—"'),
      S('"—the porridge is grey and the bread is grey and the coats are grey, and I said to the cook, a carrot, once, for the colour—"'),
    ],
    // at night
    night: [
      S('"—stars out. Count them. Out loud. One. Two. No, that one\'s two, I had it already—"'),
      S('"—the fourth hour is the longest hour, everybody knows it, it has extra minutes in it—"'),
      S('"—tell me about the bakery again. The one with the blue door. Start at the door—"'),
    ],
    // Redoubt Zero's yard (the garrison of the ninety-day rotations, Vol II 418)
    redoubt: [
      S('"—ninety days, strictly enforced. I\'ve done sixty-three. Sixty-three is not ninety, whatever the sergeant says—"'),
      S('"—the crates are at it again. Turn your back on them and talk louder, that\'s what Seventy says, so: louder—"'),
      S('"—don\'t look north. Look at the board. The board has numbers on it, and numbers are good company—"'),
      S('"—they flew the beer in with the crates, and it tastes of straw. Everything up here tastes of straw—"'),
    ],
    // the Tally and the Lead Cup
    tavern: [
      S('"—forty-one days to go, and then it\'s back to the wall, which is a holiday by comparison—"'),
      S('"—a round for the table. And one for Forty-Four. He never says no—"'),
      S('"—no, he isn\'t asleep. Leave him be. He\'s been not asleep since the spring—"'),
      S('"—lead in the coats and lead on the roofs and lead in the cups, and I asked was there lead in the beer, and the sutler said only for the flavour—"'),
      S('"—you count the days on the board and the board counts you back—"'),
    ],
    // at Forty-Four's table: "We talk to him like the rest. Somebody has to." (Phase 114)
    fortyFour: S('"—and that\'s the news from the wall, Forty-Four, and you\'re not missing much. The stew\'s the same. Seventy\'s the same—"'),
    // the Refusal: everybody says the days together
    chant: S('With everyone on the wall, not stopping: "Rootday, Hearthday, Massday, Stasisday, Dawnday, Driftday, Memoryday, Nullday—"'),
    // the switch
    optName: S('Peopled places'), optHint: S('The people in the places the books fill: the Watch\'s troopers on its walls, streets and stairs.'),
  };

  // ---------------------------------------------------------------- a fixed hash (no Math.random anywhere)
  const hash = (a, b, c) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- the people of the Watch (RIFT100's own painter)
  // rota-numbers chosen clear of every named trooper's (9 19 33 41 51 57 73 88 94 106 132 142 162 164 207 208 211 302)
  const fill = (x, c, i, j, w, h) => { x.fillStyle = c; x.fillRect(i, j, w || 1, h || 1); };
  const LOOKS = [
    ['p148_t1', { num: 311, hair: '#3a2a1e', skin: '#c4a284' }],
    ['p148_t2', { num: 48, hair: '#7a7268', crop: true, skin: '#e0cab4' }],
    ['p148_t3', { num: 276, hair: '#141210', skin: '#8a6248' }],
    ['p148_t4', { num: 133, hair: '#a07a48', skin: '#d8bea4', coat: '#5e626a' }],
    ['p148_t5', { num: 365, hair: '#2a2420', crop: true, skin: '#6e4a34' }],
    ['p148_t6', { num: 87, hair: '#5c3a24', skin: '#caa88a', coat: '#727680' }],
    ['p148_t7', { num: 254, hair: '#b8b4ac', crop: true, skin: '#d4b8a0' }],
    ['p148_t8', { num: 12, hair: '#241c16', skin: '#a07a5c' }],
  ];
  const CARRY = [
    // a pail, hung from the right hand
    ['p148_pail', { num: 199, hair: '#4a3a2c', skin: '#cdb096', fn: (x, cx) => { fill(x, '#4c4e54', cx + 9, 114, 14, 13); fill(x, '#6a6c72', cx + 9, 114, 14, 2); fill(x, '#2a2c30', cx + 9, 125, 14, 2); fill(x, '#3a3c40', cx + 15, 108, 2, 6); } }],
    // a ration loaf under the left arm
    ['p148_loaf', { num: 340, hair: '#6a4a30', crop: true, skin: '#b89274', fn: (x, cx) => { fill(x, '#8a6234', cx - 24, 82, 14, 9); fill(x, '#a87a44', cx - 23, 82, 12, 3); fill(x, '#6a4826', cx - 24, 89, 14, 2); } }],
    // a slate and chalk (the talk-rosters and the counts)
    ['p148_slate', { num: 61, hair: '#2c2622', skin: '#d6bca2', armL: 40, fn: (x, cx) => { fill(x, '#3a3228', cx - 27, 92, 11, 15); fill(x, '#c8c4b4', cx - 26, 95, 9, 1); fill(x, '#c8c4b4', cx - 26, 99, 7, 1); fill(x, '#c8c4b4', cx - 26, 103, 8, 1); } }],
    // a gunner's rammer, its head up by the shoulder
    ['p148_rammer', { num: 228, hair: '#3e3024', crop: true, skin: '#bd9c80', armR: 44, fn: (x, cx) => { fill(x, '#6a5236', cx + 18, 30, 3, 120); fill(x, '#3a3c42', cx + 15, 24, 9, 9); fill(x, '#5a5c64', cx + 15, 24, 9, 2); } }],
    // a crate held before the chest
    ['p148_crate', { num: 117, hair: '#58402c', skin: '#c49c7c', armL: 32, armR: 32, fn: (x, cx) => { fill(x, '#7a5c38', cx - 16, 82, 32, 22); fill(x, '#5a4228', cx - 16, 82, 32, 2); fill(x, '#5a4228', cx - 16, 92, 32, 2); fill(x, '#5a4228', cx - 16, 102, 32, 2); fill(x, '#5a4228', cx - 2, 82, 3, 22); } }],
  ];
  let painted = false;
  function paint() {
    if (painted) return true;
    if (typeof RIFT100 === 'undefined' || !RIFT100.paintTrooper) return false;
    let ok = true;
    for (const [name, o] of LOOKS.concat(CARRY)) ok = RIFT100.paintTrooper(name, o) && ok;
    painted = ok;
    return ok;
  }
  const LOOK_NAMES = LOOKS.map((l) => l[0]).concat(['p100_tr_a', 'p100_tr_b', 'p100_tr_c', 'p100_tr_d']);
  const look = (k) => LOOK_NAMES[k % LOOK_NAMES.length];

  // the four kinds of person; NPCS entries so every system that reads NPCS[e.id] finds one (their talk is ours, below)
  const KINDS = { p148_trooper: 'trooper', p148_gunner: 'gunner', p148_sentry: 'sentry', p148_watcher: 'watcher' };
  function defs() {
    if (typeof NPCS === 'undefined') return;
    for (const id in KINDS) if (!NPCS[id]) NPCS[id] = { name: TX[KINDS[id]], sprite: 'p100_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: TX.greet, normal: TX.greet, blunt: TX.greet }, topics: {} };
  }

  // ---------------------------------------------------------------- the dressing kit
  // Every person is appended after the map's baseCount and transient. spec: { id, sprite, x, y, facing, walk?, set? }
  // walk: { pts: [[x, y], ...] (a path walked there and back), off: side-step for a pair, speed, t0 } (not solid)
  function kit(m) {
    const out = [];
    const people = () => m.entities.filter((e) => e && e.kind === 'npc');
    const solidNear = (x, y, r) => m.entities.some((e) => e && e.solid && !e.hidden && e.kind !== 'item' && Math.hypot(e.x - x, e.y - y) < r + (e.radius || 0.35));
    const blocked = (x, y) => { try { return m.isBlocked(x | 0, y | 0); } catch (e) { return true; } };
    const clear = (x, y, r) => !blocked(x, y) && !blocked(x - 0.3, y) && !blocked(x + 0.3, y) && !blocked(x, y - 0.3) && !blocked(x, y + 0.3) && !solidNear(x, y, r == null ? 0.45 : r) && !people().some((e) => Math.hypot(e.x - x, e.y - y) < 0.75);
    function add(spec) {
      const e = m.add({ kind: 'npc', id: spec.id || 'p148_trooper', name: TX[KINDS[spec.id || 'p148_trooper']], sprite: spec.sprite, scale: 1, x: spec.x, y: spec.y, facing: spec.facing || 0,
        solid: !spec.walk, radius: 0.28, transient: true, _p148: { set: spec.set || 'say', k: out.length, g: spec.g != null ? spec.g : out.length, walk: spec.walk || null, s: 0, night: spec.night || 'stay' } });
      e.homeX = e.x; e.homeY = e.y; out.push(e); return e;
    }
    // a standing pair at (x, y), facing each other across `ang` (two people one step apart)
    function pair(x, y, ang, k, opts) {
      opts = opts || {}; const dx = Math.cos(ang) * 0.55, dy = Math.sin(ang) * 0.55;
      if (!clear(x - dx, y - dy) || !clear(x + dx, y + dy)) return 0;
      const g = out.length;
      add(Object.assign({ sprite: opts.a || look(k), x: x - dx, y: y - dy, facing: ang, g }, opts));
      add(Object.assign({ sprite: opts.b || look(k + 3), x: x + dx, y: y + dy, facing: ang + PI, g }, opts));
      return 2;
    }
    // one standing person
    function one(x, y, facing, sprite, opts) { if (!clear(x, y)) return 0; add(Object.assign({ sprite, x, y, facing }, opts || {})); return 1; }
    // a walking pair along a path (checked cell by cell: every point of it must be open and clear of solid things)
    function walkers(pts, k, opts) {
      opts = opts || {};
      const off = opts.off == null ? 0.45 : opts.off;
      const len = pathLen(pts); if (len < 3) return 0;
      for (let t = 0; t <= len; t += 0.5) { const [x, y, nx, ny] = along(pts, t); for (const sd of [-off, off]) { const px = x + nx * sd, py = y + ny * sd; if (blocked(px, py) || solidNear(px, py, 0.25)) return 0; } }
      const t0 = hash(k, 7, 148) * len * 2;
      const g = out.length;
      for (const sd of (opts.single ? [0] : [-off, off])) add(Object.assign({ g, sprite: sd < 0 || opts.single ? (opts.a || look(k)) : (opts.b || look(k + 5)), x: pts[0][0], y: pts[0][1], walk: { pts, off: sd, len, speed: opts.speed || 0.5, t0 } }, opts.extra || {}));
      return opts.single ? 1 : 2;
    }
    return { add, pair, one, walkers, clear, blocked, out };
  }
  const pathLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  // the point at distance t along a path, and the unit normal there: [x, y, nx, ny, dirx, diry]
  function along(pts, t) {
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1], L = Math.hypot(bx - ax, by - ay) || 1e-6;
      if (t <= L || i === pts.length - 1) { const u = Math.max(0, Math.min(1, t / L)), dx = (bx - ax) / L, dy = (by - ay) / L; return [ax + (bx - ax) * u, ay + (by - ay) * u, -dy, dx, dx, dy]; }
      t -= L;
    }
    return [pts[0][0], pts[0][1], 0, 1, 1, 0];
  }

  // ---------------------------------------------------------------- Null-Watch: the Wall
  function dressWall(m) {
    const R = RIFT100, d = m._p100; if (!d || !R) return 0;
    const W = m.w, kindAt = (x, y) => { const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= W || j >= m.h ? -1 : d.kind[j * W + i]; };
    const K = kit(m); let k = 0;
    // 1. the wall-walk: between every two towers, two pairs walking their beat and a pair at the parapet; the battery
    //    crews at the four manned guns (the hooded Eight stands empty, as the game has had it since Phase 100)
    const walkArc = (r, a0, a1) => { const pts = []; for (let a = a0; a <= a1 + 1e-6; a += 0.5) pts.push(R.pol(r, a)); return pts; };
    const okArc = (r, a0, a1) => { for (let a = a0; a <= a1 + 1e-6; a += 0.25) { const [x, y] = R.pol(r, a); if (kindAt(x, y) !== 4) return false; } return true; };
    for (const [a0, a1] of [[1.6, 7.4], [10.6, 16.4], [19.6, 25.4], [28.6, 34.4], [37.6, 39.8]]) {
      const t1 = a0 + (a1 - a0) / 3, t2 = a0 + (a1 - a0) * 2 / 3;
      for (const [r, s0, s1] of [[R.RC - 3.4, a0, t2 + 0.8], [R.RC - 2.4, t1 - 0.8, a1], [R.RC - 3.1, a0 + 0.4, a1 - 0.4]]) {
        let b0 = s0, b1 = s1; while (b1 - b0 > 1.5 && !okArc(r, b0, b1)) { b0 += 0.25; b1 -= 0.25; }
        if (b1 - b0 > 1.5) k += K.walkers(walkArc(r, b0, b1), k, { off: 0.42, speed: 0.42, extra: { night: 'stay', set: 'wall' } }) ? 1 : 0;
      }
      for (const am of [a0 + (a1 - a0) * 0.3, a0 + (a1 - a0) * 0.75]) {
        for (const rr of [1.5, 1.9, 4.3]) {
          const [px, py] = R.pol(R.RC - rr, am);
          if (kindAt(px, py) === 4 && K.pair(px, py, -(am - 90) * PI / 180, k + 11, { set: 'wall' })) { k++; break; }
        }
      }
    }
    for (const tw of R.TOWERS) {
      if (!tw.manned || !tw.bell) continue;
      const tx = -Math.sin(tw.deg * PI / 180), ty = -Math.cos(tw.deg * PI / 180), ox = Math.cos(tw.deg * PI / 180), oy = -Math.sin(tw.deg * PI / 180);
      for (const [along_, out_, spr] of [[2.6, -0.6, 'p148_rammer'], [-2.6, -0.6, 'p148_t3'], [1.4, -1.6, 'p148_slate'], [-1.4, -1.6, 'p148_t6']]) {
        const x0 = tw.bell[0] + tx * along_ + ox * out_, y0 = tw.bell[1] + ty * along_ + oy * out_;
        // the nearest open cell of the walk to where a gunner would stand (a tower's foot is not square to the walk)
        let best = null;
        for (let rr = 0; rr <= 3.5 && !best; rr += 0.5) for (let a = 0; a < 12 && !best; a++) { const x = x0 + Math.cos(a * PI / 6) * rr, y = y0 + Math.sin(a * PI / 6) * rr; if (kindAt(x, y) === 4 && K.clear(x, y)) best = [x, y]; }
        if (best) K.one(best[0], best[1], -tw.deg * PI / 180, spr, { id: 'p148_gunner', set: 'wall' });
      }
    }
    // 2. the stairs: a pair coming down and a pair going up, each stair
    for (const st of R.STAIRS) {
      const pts = [R.pol(st.r0 + 1.2, st.deg), R.pol(st.r1 - 1.0, st.deg)];
      if (pts.every((p) => kindAt(p[0], p[1]) === 5)) K.walkers(pts, k++, { off: 0.5, speed: 0.34, extra: { set: 'wall' } });
    }
    // 3. the main street, west gate to mooring-yard: pairs walking short beats and pairs talking at the street's edge
    const main = R.ROUTES.main;
    const mainLen = pathLen(main);
    for (let t = 4, i = 0; t < mainLen - 10; t += 5.5, i++) {
      if (i % 3 !== 2) {
        const seg = []; for (let u = t; u <= t + 10; u += 2) { const [x, y] = along(main, u); seg.push([x + 0.5, y + 0.5]); }
        K.walkers(seg, k++, { off: 0.42, speed: 0.5, extra: { night: i % 2 ? 'home' : 'stay' } });
      } else {
        const [x, y, nx, ny] = along(main, t + 4), side = hash(i, 3, 1) < 0.5 ? -1 : 1;
        K.pair(x + 0.5 + nx * side * 1.05, y + 0.5 + ny * side * 1.05, Math.atan2(main[1][1] - main[0][1], 1), k++, { night: 'home' });
      }
    }
    // and along both edges, people standing at the barrack doors and the corners, talking across the way
    for (let t = 7, i = 0; t < mainLen - 6; t += 4.5, i++) {
      const [x, y, nx, ny] = along(main, t), side = i % 2 ? 1 : -1, f = Math.atan2(-ny * side, -nx * side);
      if (hash(i, 11, 148) < 0.3) continue;
      K.one(x + 0.5 + nx * side * 1.15, y + 0.5 + ny * side * 1.15, f, look(k++), { night: i % 3 ? 'home' : 'stay' });
    }
    // a porter on his own now and then, with something carried, on a longer beat at a brisker pace
    const loads = ['p148_crate', 'p148_pail', 'p148_loaf', 'p148_slate'];
    for (let t = 12, i = 0; t < mainLen - 26; t += 21, i++) {
      const seg = []; for (let u = t; u <= t + 24; u += 2) { const [x, y] = along(main, u); seg.push([x + 0.5, y + 0.5]); }
      K.walkers(seg, k++, { off: 0, single: true, speed: 0.85, a: loads[i % 4], extra: { night: 'home' } });
    }
    // 4. the yards and the square (kind 6): a group in each open yard, by a fixed hash of where it lies
    const P = R.P;
    const spots = [
      // the west gate: two sentries inside the gate, and a pair
      [P.gateDoor[0] + 2.4, P.gateDoor[1] - 1.2, 0, 'sentry'], [P.gateDoor[0] + 2.4, P.gateDoor[1] + 1.4, 0, 'sentry'],
      [P.gate[0] + 7.5, P.gate[1] + 4.5, 0, 'pair'], [P.gate[0] + 10.5, P.gate[1] + 10.5, 1.2, 'pair'],
      // the square before the Talking Halls: pairs and a crate on its way in
      [P.square[0] + 8.5, P.square[1] + 6.5, 0.4, 'pair'], [P.square[0] + 11.5, P.square[1] + 3.5, 1.9, 'pair'], [P.square[0] + 4.5, P.square[1] + 8.5, 2.6, 'pair'],
      [P.square[0] + 12.5, P.square[1] + 8.5, -1.2, 'pair'], [P.hallsOut[0] + 1.6, P.hallsOut[1] + 1.0, -PI / 2, 'crate'], [P.hallsOut[0] - 1.8, P.hallsOut[1] + 1.4, -PI / 2, 'loaf'],
      // the magazine lane's mouth (felts are put on inside: here they only talk)
      [P.lane[0] + 3.5, P.lane[3] - 1.5, 0.3, 'pair'],
      // the mooring-yard: porters and a pair by the windlass
      [P.yard[0] + 4.5, P.yard[1] + 5.5, 0.8, 'pair'], [P.yard[0] + 15.5, P.yard[3] - 3.5, -0.4, 'pair'], [P.yard[0] + 3.5, P.yard[3] - 2.5, 0, 'crate'], [P.yard[0] + 6.2, P.yard[3] - 2.2, 0, 'pail'],
      // Tower Nine's foot, by day only
      [P.nine[0] + 3.5, P.nine[3] - 2.5, 0.5, 'pairday'],
    ];
    for (const [x, y, f, what] of spots) {
      if (what === 'pair') K.pair(x, y, f, k++, {});
      else if (what === 'pairday') K.pair(x, y, f, k++, { night: 'home' });
      else if (what === 'sentry') K.one(x, y, f, look(k++), { id: 'p148_sentry' });
      else K.one(x, y, f, 'p148_' + what, { night: 'home' });
    }
    // the other yards (kind 6 not in a named place): a pair in the middle of each, found by flood-filling the yards
    const named = [P.gate, P.square, P.lane, P.yard, P.nine];
    const inNamed = (i, j) => named.some((r) => i >= r[0] - 2 && i <= r[2] + 2 && j >= r[1] - 2 && j <= r[3] + 2);
    const seen = new Uint8Array(W * m.h);
    for (let j = 0; j < m.h; j++) for (let i = 0; i < W; i++) {
      const c = j * W + i; if (seen[c] || d.kind[c] !== 6) continue;
      const q = [c], cells = []; seen[c] = 1;
      while (q.length) { const v = q.pop(); cells.push(v); const vi = v % W, vj = (v / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = vi + a, nj = vj + b; if (ni < 0 || nj < 0 || ni >= W || nj >= m.h) continue; const n = nj * W + ni; if (!seen[n] && d.kind[n] === 6) { seen[n] = 1; q.push(n); } } }
      if (cells.length < 12) continue;
      let sx = 0, sy = 0; for (const v of cells) { sx += v % W; sy += (v / W) | 0; } sx /= cells.length; sy /= cells.length;
      if (inNamed(sx, sy)) continue;
      K.pair(sx + 0.5, sy + 0.5, hash(sx | 0, sy | 0, 5) * PI, k++, { night: 'home' }) || K.one(sx + 0.5, sy + 0.5, 0, look(k++), { night: 'home' });
    }
    // 5. the lanes between the barracks (kind 1 off the main street): a pair every so often, by a fixed hash, never two
    //    within fourteen cells of each other and never crowding a way one cell wide
    const placed = [];
    for (let j = 2; j < m.h - 2; j++) for (let i = 2; i < W - 2; i++) {
      if (d.kind[j * W + i] !== 1 || hash(i, j, 148) > 0.012) continue;
      if (placed.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 14)) continue;
      let open = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (d.kind[(j + b) * W + i + a] === 1) open++;
      if (open < 7) continue;
      if (K.pair(i + 0.5, j + 0.5, hash(i, j, 9) * PI, k++, { night: 'home' })) placed.push([i, j]);
    }
    return K.out.length;
  }

  // ---------------------------------------------------------------- Null-Watch: the Talking Halls
  function dressHalls(m) {
    if (typeof RIFT100 === 'undefined') return 0;
    const Q = RIFT100.Q, K = kit(m); let k = 40;
    // three more mess tables down the middle of the hall, with people standing at them talking over their bowls
    for (const [x, y] of [[16.5, 15.5], [21.5, 15.5], [26.5, 15.5]]) {
      if (!K.clear(x, y, 0.8)) continue;
      m.deco('p100_table', x, y, { radius: 0.7, scale: 1, solid: true, label: RIFT100.TX.table, transient: true, _p148: { set: 'deco' } });
      K.one(x - 1.25, y, 0, look(k++), { set: 'halls' }); K.one(x + 1.25, y, PI, look(k++), { set: 'halls' });
      K.one(x, y - 1.15, PI / 2, look(k++), { set: 'halls' });
    }
    // the rest of the tables: a third at each
    for (const [x, y] of [[31.5, 14.5], [36.5, 14.5], [40.5, 17.5], [10.5, 15.5]]) K.one(x, y + 1.15, -PI / 2, look(k++), { set: 'halls' });
    // a queue at the issue-hatch
    for (let i = 0; i < 4; i++) K.one(Q.issue[0] + (i % 2 ? 0.15 : -0.1), Q.issue[1] + 1.5 + i * 1.0, -PI / 2, i === 1 ? 'p148_pail' : look(k++), { set: 'halls' });
    // pairs standing down the hall between the lantern-posts
    for (const [x, y, f] of [[19.0, 11.2, 0], [24.0, 11.2, 0.3], [33.5, 20.0, -0.2], [41.5, 11.5, 1.2], [5.5, 13.0, 1.4], [21.5, 20.2, 0]]) K.pair(x, y, f, k++, { set: 'halls' });
    // the landing and the squad's barrack
    K.pair(49.0, 15.0, 1.6, k++, { set: 'halls' });
    K.one(55.0, 7.0, PI, look(k++), { set: 'halls' });
    return K.out.length;
  }

  // ---------------------------------------------------------------- Redoubt Zero (Phase 114c's place)
  // CANON: "the taverns of Redoubt Zero, where the dead don't rot" (Book One, 1367); "the garrison at Redoubt Zero" and its
  // thirteen hundred-odd crates (Book One, 3888); "Forward position. Closest permanent structure to the Maw. Ninety-day
  // rotations, strictly enforced." (Vol II, 418); "Every legionnaire wears lead." (Series Bible, 229). The yard's people
  // are the yard's: when the alarm sounds (redoubt114's encounter) they are gone indoors with the rest (_p114zYard).
  function dressRedoubt(m) {
    if (typeof REDOUBT114 === 'undefined') return 0;
    const Z = REDOUBT114.Z, C = REDOUBT114.C, K = kit(m); let k = 60;
    const yard = (e) => { if (e) e._p114zYard = true; };
    const mark = () => { for (const e of K.out) yard(e); };
    // the flagged path from the Redoubt's door to the mast, walked by pairs, and the lanes to the taverns
    K.walkers([[30.95, 37.5], [30.95, 49.2]], k++, { off: 0.45, speed: 0.45, extra: { set: 'redoubt' } });
    K.walkers([[30.95, 54.0], [30.95, 61.0]], k++, { off: 0.45, speed: 0.45, extra: { set: 'redoubt' } });
    K.walkers([[33.0, 43.5], [41.6, 43.5]], k++, { off: 0, single: true, speed: 0.6, extra: { set: 'redoubt' } });
    K.walkers([[41.6, 53.5], [33.0, 53.5]], k++, { off: 0, single: true, speed: 0.6, extra: { set: 'redoubt' } });
    // a porter or two between the crate store and the mast
    K.walkers([[26.0, 50.0], [27.6, 58.0], [29.0, 62.6]], k++, { off: 0, single: true, speed: 0.55, a: 'p148_crate', extra: { set: 'redoubt' } });
    // reading the rotation board, in the sergeant's sight
    for (const [x, y, f] of [[30.2, 52.2, -PI / 2 - 0.4], [29.3, 51.4, -0.2], [32.4, 53.2, -PI / 2 - 0.9]]) K.one(x, y, f, look(k++), { set: 'redoubt' });
    // outside each tavern door, at the barrack doors, by the mast, at the gate
    for (const [x, y, f] of [[41.6, 45.0, 0.3], [41.4, 55.2, -0.3], [19.6, 45.2, 1.5], [19.6, 58.2, -1.5], [33.5, 63.5, 0.5], [24.5, 56.5, 2.2], [37.5, 47.0, 1.0], [14.5, 51.0, 0], [46.0, 48.0, 0.4]]) K.pair(x, y, f, k++, { set: 'redoubt' });
    for (const [x, y] of [[28.4, 67.6], [32.6, 67.6]]) K.one(x, y, -PI / 2, look(k++), { id: 'p148_sentry', set: 'redoubt' });
    // the rest of the yard, by a fixed hash of the open ground (never on the apron, never under the Redoubt)
    const placed = [];
    for (let j = 37; j <= 66; j++) for (let i = 8; i <= 52; i++) {
      if (hash(i, j, 114) > 0.03 || placed.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 9)) continue;
      if (K.pair(i + 0.5, j + 0.5, hash(i, j, 6) * PI, k++, { set: 'redoubt' })) placed.push([i, j]);
    }
    // on the top, two who keep their backs to the Maw and talk
    K.pair(C.x - 1.6, C.y + 1.4, 0.3, k++, { set: 'redoubt' });
    mark();
    void Z;
    return K.out.length;
  }
  function dressTaverns(m) {
    if (typeof REDOUBT114 === 'undefined') return 0;
    const TQ = REDOUBT114.TQ, K = kit(m); let k = 80;
    const ff = TQ.fortyFour;
    // at the Tally's counter and its two other tables; Forty-Four's table is his, with one who talks to him
    for (const [x, y, f] of [[3.4, 3.3, -PI / 2], [5.0, 3.3, -PI / 2], [7.6, 3.4, -PI / 2]]) K.one(x, y, f, look(k++), { set: 'tavern' });
    K.one(ff[0] + 1.3, ff[1] + 0.2, PI, look(k++), { set: 'fortyfour' });
    for (const [tx, ty] of [TQ.tables[1], TQ.tables[2]]) for (const [dx, dy, f] of [[0, -1.15, PI / 2], [1.2, 0.1, PI], [-1.2, 0.1, 0]]) K.one(tx + dx, ty + dy, f, look(k++), { set: 'tavern' });
    // the Lead Cup: both its tables, and a pair by the door
    for (const [tx, ty] of [TQ.tables[3], TQ.tables[4]]) for (const [dx, dy, f] of [[0, 1.15, -PI / 2], [1.2, 0, PI], [-1.2, 0, 0]]) K.one(tx + dx, ty + dy, f, look(k++), { set: 'tavern' });
    K.pair(15.0, 8.6, 0.2, k++, { set: 'tavern' });
    return K.out.length;
  }
  function dressGuard(m) {
    const K = kit(m);
    K.pair(6.0, 5.6, 1.3, 90, { set: 'redoubt' });
    return K.out.length;
  }

  const DRESSERS = { p100_wall: dressWall, p100_halls: dressHalls, p114_redoubt: dressRedoubt, p114_taverns: dressTaverns, p114_guard: dressGuard };
  function dress(maps) {
    if (!maps) return 0;
    paint(); defs();
    let n = 0;
    for (const id in DRESSERS) n += dressOne(maps[id]);
    return n;
  }
  // (anim.js tidies every transient figure away when you leave a map and at every loadMap, so a map is dressed again,
  // the same, each time it is entered)
  function dressOne(m) {
    if (!m || !DRESSERS[m.id] || m.entities.some((e) => e && e._p148)) return 0;
    if (m.baseCount == null) m.baseCount = m.entities.length;
    paint(); defs();
    try { m._p148 = DRESSERS[m.id](m) || 0; return m._p148; } catch (e) { warnOnce('dress ' + m.id, e); return 0; }
  }

  // ---------------------------------------------------------------- the day: walking, night, the Refusal, the switch
  const tod = () => (hasG() && Number.isFinite(+G.tod) ? +G.tod : 0.5);
  const night = () => { const t = tod(); return t < 5 / 24 || t > 21 / 24; };
  function placeWalker(e, dt) {
    const w = e._p148.walk, c = typeof Engine !== 'undefined' ? Engine.cam : null;
    // they stop while you stand in their way, and go on when you step aside
    const ahead = along(w.pts, pingPong(w, e._p148.s + 0.6));
    const inWay = c && Math.hypot(c.x - (ahead[0] + ahead[2] * w.off), c.y - (ahead[1] + ahead[3] * w.off)) < 0.75;
    if (!inWay) e._p148.s += dt * w.speed;
    const t = pingPong(w, e._p148.s), [x, y, nx, ny] = along(w.pts, t);
    e.x = x + nx * w.off; e.y = y + ny * w.off;
  }
  const pingPong = (w, s) => { const u = (w.t0 + s) % (w.len * 2); return u <= w.len ? u : w.len * 2 - u; };
  // how many of them a frame can afford: all of them from High up, most at Medium, a little over half at Low (the same
  // ones always, by a fixed hash; the wall-walk and the Halls keep everybody, the streets and yards thin first)
  const level = () => { const q = typeof GFX !== 'undefined' && Number.isFinite(+GFX.particles) ? +GFX.particles : 1; return Math.max(0.5, Math.min(1, 0.3 + 0.56 * q)); };
  const keeps = (p, lv) => lv >= 1 || p.set !== 'say' && p.set !== 'redoubt' || hash(p.g, 31, 148) < lv;
  let lastShow = null;
  function tick(dt) {
    if (!hasG() || !G.map || !G.map._p148 || !Array.isArray(G.ents)) return;
    const show = on(), nt = night(), lv = level();
    // (at the Redoubt, while the alarm is up, the yard's own people are indoors: so are ours)
    const alarm = G.mapId === 'p114_redoubt' && G.ents.some((e) => e && e._p114zYard && !e._p148 && e.kind === 'npc' && e.hidden);
    const key = show + ':' + nt + ':' + lv + ':' + alarm;
    for (const e of G.ents) {
      const p = e && e._p148; if (!p || e.kind !== 'npc') continue;
      if (key !== lastShow) e.hidden = !show || (nt && p.night === 'home') || !keeps(p, lv) || (alarm && !!e._p114zYard);
      if (!e.hidden && p.walk && G.state === 'play') placeWalker(e, Math.min(0.1, Math.max(0, Number(dt) || 0)));
    }
    lastShow = key;
  }
  function settle() { lastShow = null; try { tick(0); } catch (e) { warnOnce('settle', e); } }

  // ---------------------------------------------------------------- talk: what they are saying to the one beside them
  const turn = {};
  function lineFor(e) {
    const p = e._p148, set = ['wall', 'halls', 'redoubt', 'tavern'].includes(p.set) ? p.set : p.set === 'fortyfour' ? 'fortyfour' : 'say';
    if (set === 'fortyfour') return TX.fortyFour + ' ' + TX.tail2;
    try { if (set === 'wall' && typeof REFUSAL114 !== 'undefined' && REFUSAL114.on() && REFUSAL114.inWindow(REFUSAL114.hour())) return TX.chant; } catch (x) { /* none */ }
    const pool = night() && set !== 'halls' ? TX.night.concat(TX[set] || TX.say) : set === 'say' ? TX.say : TX[set].concat(TX.say.slice(0, 5));
    const n = turn[set] = ((turn[set] == null ? Math.floor(hash(p.k, 1, 2) * pool.length) : turn[set]) + 1) % pool.length;
    return pool[n] + ' ' + [TX.tail0, TX.tail1, TX.tail2][(p.k + n) % 3];
  }
  function talkTo(e) {
    if (!e || !e._p148 || e.kind !== 'npc') return false;
    say(lineFor(e), 'voice', 6500);
    try { if (typeof RIFT100 !== 'undefined' && RIFT100.talk && (G.mapId === RIFT100.MAP)) RIFT100.talk(); } catch (x) { /* none */ }   // answering counts as talk on the wall
    return true;
  }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof talk === 'function') {
      const _t = talk;
      talk = function (e) { try { if (talkTo(e)) return undefined; } catch (err) { warnOnce('talk', err); } return _t.apply(this, arguments); };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.map) dressOne(G.map); } catch (e) { warnOnce('load', e); } settle(); return r; };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('p148-people')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optName));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'p148-people'; b.type = 'button'; b.setAttribute('aria-label', TX.optName);
            const s = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { setOn(!on()); s(); }; s(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
    defs();
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { TX, TEXTS, on, setOn, level, DRESSERS, LOOKS, CARRY, dress, dressOne, dressWall, dressHalls, dressRedoubt, dressTaverns, dressGuard, tick, settle, talkTo, lineFor, paint, hash, along, pathLen, night };
})();
if (typeof window !== 'undefined') window.PEOPLE148 = PEOPLE148;
