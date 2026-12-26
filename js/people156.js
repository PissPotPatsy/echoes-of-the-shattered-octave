// ============================================================
//  people156 — Phase 156, the peopled places, part five: the Deep Woods, the Watch Downs, Cross Pool, the Malting,
//  the Cloister and the Moot-house (the owner's rule of 7 Dec 2026: "I do not want any location, region or place even
//  buildings to look and feel empty unless specifically stated or it just makes sense").
//
//  Each place was read in the books first (record: story/Game Layer/Phase 156 - The peopled places, part five (record).md).
//    THE DEEP WOODS. The game's Deep Woods camp is the book's clearing by the Mausoleum of Chords, the Kestrel down in the
//      silver willows (Book One ch. 19 to 21). She came off Oakhaven with "twenty-one refugees and nine children on her
//      deck" (MS 4604): Hetty Bram "had the children in the lee of the deckhouse in a nest of canvas, counted twice an
//      hour" (3830), Bettany, Nell Carder in the sail-locker with the nine (5510), the dye-works women (3444), and Pennick
//      with his leg bound (5652); four hundred and thirty-two murmur in the hold (5658). The game had the crew and none of
//      the twenty-one or the nine. Here they are: the nest of canvas under the sagging envelope, Bettany's sick-place, a
//      second small fire, bedrolls; by night most are asleep under the envelope and Hetty and Bettany are awake.
//    THE WATCH DOWNS. The sheep went into the Hedge's wool and were eaten (canon, delegated); Abel Sedge cuts turf. The
//      Downs stay quiet. What changes: the travellers of Phase 155 are now seen crossing them, on a way from the Grey
//      Wethers' stile to the hurdle in the thorn (LIFE155.ROUTES).
//    CROSS POOL. The Low Rings are left empty as the books leave them (Phase 150); the drowned quarter has its salvagers
//      by day. Two more join the round, and someone sets eel-lines off the weavers' board (the Eel-Run ran late in 419).
//    THE MALTING. "Eleven staff ... Nine of them are clerks and two of them are proctors" (MS 4904); "Nine clerks looked up"
//      (4916). The game's clerks' hall had its desks and no clerks. Nine clerks now keep its desks, by day, until the
//      alarm rings or the press is out; by night they are upstairs (the Malting's lit upper windows, Phase 78).
//    THE CLOISTER. Empty since 416, the door left open, three winters of leaf-mould, eleven small cloaks on the pegs (MS
//      4654 to 4700). Nobody is put there.
//    THE MOOT-HOUSE. Whisper-Grove was "finished in 416"; its Hollows "walking their loops" (MS 4193); Sable alone in the
//      muniment store. A Hollow already shelves the books; two more keep their loops in the hall and one at the gallery's
//      windows [PROPOSED]. The cellar, with Corwin Aye's barrel, is left to the barrel.
//  Every figure is transient, from a fixed hash: nothing saved, no random number drawn. The crowds' switch is theirs.
// ============================================================
'use strict';

const PEOPLE156 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const PI = Math.PI;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('people156: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const P = () => (typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null);

  const TX = {
    // names
    refugee: S('One of the twenty-one'), childName: S('One of the nine'), hettyName: S('Hetty Bram'), bettanyName: S('Bettany'),
    nellName: S('Nell Carder'), pennickName: S('Pennick'), dyeName: S('A woman from the dye-works'),
    clerkName: S('A clerk of the Catalogue'), hollowName: S('A Hollow of Whisper-Grove'),
    salvC: S('A third salvager'), salvD: S('A fourth salvager'),
    // things
    nest: S('A nest of canvas under the sagging envelope. Small shapes in it, counted twice an hour.'),
    sick: S('Bettany\'s sick-place: bedrolls in a row, a lantern, a basin.'),
    roll: S('A bedroll in the moss under the envelope.'),
    fire: S('A second fire, kept small.'),
    // the camp, by day: the twenty-one
    camp: [
      S('"—four hundred and thirty-two, she said. In the hold. Talking in their sleep. I can\'t go down there—"'),
      S('"—the Hedge was grey when we came over it. Grey. I\'d never seen it any colour but green—"'),
      S('"—don\'t sing. Whatever you do, out here, don\'t sing. Not even to the little ones—"'),
      S('"—we threw everything we could over the side, and she still went down sixty feet before she held—"'),
      S('"—Rooke was still pulling people off the lane when the line came down. I never saw him after—"'),
      S('"—my sister was out on the Greenroot road when the green came. Four days on foot to anywhere, if she walked—"'),
      S('"—the Captain says an Office cutter. Inside the hour, he says. He said that four hours ago—"'),
    ],
    // the camp at night: a few awake, keeping their voices down
    campNight: [
      S('"—shh. They\'re asleep. Mostly—"'),
      S('"—can you hear it? The hold. Like a congregation that\'s forgotten the words—"'),
      S('"—don\'t build it up. Small. The Captain says small—"'),
    ],
    dye: [
      S('"—the dye-works shut in the spring. My hands are still blue under the nails. They\'ll be blue when they bury me—"'),
      S('"—we took the old ones by the elbows and we walked. You don\'t think. You take an elbow and you walk—"'),
    ],
    hetty: [
      S('"One. Two. Three. Four. Five. Six. Seven. Eight. Nine." She starts again.'),
      S('"—nine. Nine. Go and count something of your own, love—"'),
    ],
    bettany: [
      S('"—hold that. No, there. Press. Good. You\'ve better hands than the last pair—"'),
      S('"—he\'ll keep the leg. He\'ll walk on it crooked and complain about it for forty years, and I\'ll listen to every word—"'),
    ],
    nell: [
      S('"—he won\'t let go of my sleeve. I don\'t want him to—"'),
      S('"—in the sail-locker, with the door shut, the nine of them and me. You don\'t forget a dark like that—"'),
    ],
    pennick: [
      S('"—don\'t look at the leg. Look at the envelope. She\'ll fly. She\'ll fly if I stitch her with my teeth—"'),
    ],
    child: [
      S('"—is it morning yet?—"'),
      S('"—Hetty, I\'m nine. I\'m number nine—"'),
      S('"—I\'m not crying. It\'s the smoke—"'),
    ],
    // the Malting's clerks: quiet office talk at the desks
    clerk: [
      S('"—form nine, the three questions, in the order printed. Not in the order that seems kind—"'),
      S('"—vinegar, on the last day of the month. Every desk. The Registrar-General looks—"'),
      S('"—forty-one thousand and twelve. Write it out in full. We do not abbreviate a person—"'),
      S('"—they come in quieter if the bench is clean. It\'s in the pamphlet—"'),
      S('"—don\'t look out of the window. The queue is no shorter for being looked at—"'),
      S('"—two of us never came back after the eleven days. He saw to their pensions himself—"'),
    ],
    clerkTail: S('The clerk does not look up.'),
    // Whisper-Grove's Hollows, at their loops in the Moot-house
    moot: [
      S('...the motion is carried... carried... the motion is carried...'),
      S('...forty lamps for the basin... forty... somebody count the lamps...'),
      S('...mind the step... the water\'s up... mind the step...'),
      S('...who has the minutes... the minutes... who has them...'),
    ],
    // the two more salvagers at Cross Pool
    salvCGreet: S('"Lead\'s lead. It doesn\'t care whose roof it was."'),
    salvCWork: S('"Six garrets. Six roofs. We\'re on the fourth. Two more and the Pool\'s picked clean."'),
    salvCPlace: S('"The weavers? Gone up the Ladder, or gone under it. The reeds still sound when the wind\'s right. I\'d sooner they didn\'t."'),
    salvDGreet: S('"Don\'t stand on that board. It\'s holding me up, not you."'),
    salvDWork: S('"Brass off the door-plates. The names come off with them. I put the names in a sack. I don\'t know why."'),
  };

  // ---------------------------------------------------------------- the kinds, their names and their talk
  const KIND = { p156_refugee: 'refugee', p156_child: 'childName', p156_hetty: 'hettyName', p156_bettany: 'bettanyName', p156_nell: 'nellName',
    p156_pennick: 'pennickName', p156_dye: 'dyeName', p156_clerk: 'clerkName', p156_hollow: 'hollowName' };
  function register() {
    const Q = P(); if (!Q) return;
    for (const [id, k] of Object.entries(KIND)) { Q.TX['p156_' + k] = TX[k]; Q.KINDS[id] = 'p156_' + k; }
    try {
      if (typeof NPCS !== 'undefined') for (const [id, k] of Object.entries(KIND)) if (!NPCS[id]) NPCS[id] = { name: TX[k], sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: Q.TX.greet, normal: Q.TX.greet, blunt: Q.TX.greet }, topics: {} };
    } catch (e) { warnOnce('npcs', e); }
    const turn = {};
    const pick = (set, pool, e) => { const n = turn[set] = ((turn[set] == null ? (e._p148.k * 7) : turn[set]) + 1) % pool.length; return pool[n]; };
    const tails = () => [Q.TX.tail0, Q.TX.tail1, Q.TX.tail2];
    Q.EXTRA.p156camp = (e, nt) => nt ? pick('cn', TX.campNight, e) : pick('c', TX.camp, e) + ' ' + tails()[e._p148.k % 3];
    Q.EXTRA.p156dye = (e, nt) => nt ? pick('cn', TX.campNight, e) : pick('d', TX.dye, e) + ' ' + tails()[e._p148.k % 3];
    Q.EXTRA.p156hetty = (e) => pick('h', TX.hetty, e);
    Q.EXTRA.p156bettany = (e) => pick('b', TX.bettany, e);
    Q.EXTRA.p156nell = (e) => pick('n', TX.nell, e);
    Q.EXTRA.p156pennick = (e) => pick('p', TX.pennick, e);
    Q.EXTRA.p156child = (e) => pick('k', TX.child, e);
    Q.EXTRA.p156clerk = (e) => pick('cl', TX.clerk, e) + ' ' + TX.clerkTail;
    Q.EXTRA.p156moot = (e) => TX.moot[e._p148.k % TX.moot.length];
  }

  // ---------------------------------------------------------------- the Deep Woods camp
  const has = (s) => typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[s];
  const spr = (a, b) => (has(a) ? a : b);
  function deco(m, sprite, x, y, label, o) { const e = m.add(Object.assign({ kind: 'deco', sprite, x, y, scale: 1, solid: false, radius: 0.2, label, transient: true, _p148: { set: 'deco' } }, o || {})); return e; }
  const foesNear = (m, x, y, r) => m.entities.some((e) => e && e.kind === 'enemy' && !e.dead && Math.hypot(e.x - x, e.y - y) < r);
  function dressCamp(m) {
    const Q = P(); if (!Q) return 0;
    const K = Q.kit(m, { okCell: (x, y) => !foesNear(m, x, y, 7) }); let n = 0;
    const kestrel = m.entities.find((e) => e && e.sprite === 'kestrel'); if (!kestrel) return 0;
    const kx = kestrel.x, ky = kestrel.y;
    const at = (x, y, facing, sprite, o) => { const r = K.near(x, y, facing, sprite, o); n += r; return r; };
    // the nest of canvas, under the envelope on her lee side, and the nine in it (by night they sleep in it)
    const nx = kx - 2.6, ny = ky + 2.9;
    deco(m, spr('p97_bedroll', 'p22_bedroll'), nx, ny, TX.nest, { scale: 1.3 });
    const kids = [[-0.5, -0.3], [0.1, -0.5], [0.6, -0.2], [-0.6, 0.3], [0.0, 0.2], [0.6, 0.4], [-0.3, 0.8], [0.3, 0.9], [0.9, 0.9]];
    kids.forEach(([dx, dy], i) => {
      // in the nest, or as near it as open ground allows
      let x = nx + dx, y = ny + dy;
      for (let r = 0; r <= 1.5 && K.blocked(x, y); r += 0.25) for (let a = 0; a < 8; a++) { const px = nx + dx + Math.cos(a * PI / 4) * r, py = ny + dy + Math.sin(a * PI / 4) * r; if (!K.blocked(px, py)) { x = px; y = py; break; } }
      K.add({ id: 'p156_child', sprite: i === 4 ? spr('pim', 'p17c_child') : spr('p17c_child', 'pim'), x, y, facing: -PI / 2 + i * 0.7, set: 'p156child', night: 'home' }); n++;
    });
    K.out.slice(-9).forEach((e) => { e.scale = 0.58; e.solid = false; e.radius = 0.16; });
    at(nx + 1.6, ny + 0.3, PI, spr('hetty', 'townswoman'), { id: 'p156_hetty', set: 'p156hetty', night: 'stay' });
    at(nx - 1.4, ny - 0.4, 0, spr('nell', 'townswoman'), { id: 'p156_nell', set: 'p156nell', night: 'home' });
    // Bettany's sick-place, east of the fire: four bedrolls, a lantern, and Pennick with his leg bound
    const sx = kx + 10.2, sy = ky - 2.2;
    for (let i = 0; i < 4; i++) deco(m, spr('p97_bedroll', 'p22_bedroll'), sx + (i % 2) * 1.1, sy + (i >> 1) * 1.3, TX.sick);
    deco(m, 'lamp', sx + 0.55, sy - 0.9, '', { glow: 0.35, scale: 0.6, radius: 0.12 });
    at(sx - 1.0, sy + 0.6, 0, spr('bettany', 'townswoman'), { id: 'p156_bettany', set: 'p156bettany', night: 'stay' });
    for (let i = 0; i < 4; i++) at(sx + (i % 2) * 1.1, sy + (i >> 1) * 1.3 + 0.15, PI / 2, i % 2 ? 'townswoman' : 'townsman', { id: 'p156_refugee', set: 'p156camp', night: 'home' });
    at(kx + 1.9, ky + 2.6, -PI / 2, spr('p16k_pennick', 'townsman'), { id: 'p156_pennick', set: 'p156pennick', night: 'stay' });
    // a second small fire, west of the first, where the dye-works women and the rest of the twenty-one sit
    const fx = kx + 7.6, fy = ky + 3.6;
    deco(m, 'campfire', fx, fy, TX.fire, { scale: 0.55, glow: 0.45, lightCol: [130, 80, 36] });
    const ring = 2.2, folk = ['p150_farmwife', 'p150_farmer', 'townswoman', 'p150_drover', 'p150_picker', 'townsman', 'p150_farmgirl', 'townswoman', 'p150_farmer', 'townsman', 'townswoman'];
    const dyes = 3;
    for (let i = 0; i < folk.length + dyes; i++) {
      const a = i * (2 * PI / (folk.length + dyes)), x = fx + Math.cos(a) * ring * (i % 2 ? 1.35 : 1), y = fy + Math.sin(a) * ring * (i % 2 ? 1.35 : 1);
      const dye = i < dyes, night = i % 5 === 0 ? 'stay' : 'home';
      at(x, y, a + PI, dye ? 'townswoman' : spr(folk[i - dyes], 'townsman'), { id: dye ? 'p156_dye' : 'p156_refugee', set: dye ? 'p156dye' : 'p156camp', night });
      if (night === 'home') deco(m, spr('p97_bedroll', 'p22_bedroll'), x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, TX.roll);
    }
    return n;
  }

  // ---------------------------------------------------------------- the Malting's clerks' hall
  const MALTING_GONE = () => hasG() && (G.flags.press_taken || G.flags.malting_alarm);
  function dressMalting(m) {
    const Q = P(); if (!Q || MALTING_GONE()) return 0;
    const K = Q.kit(m); let n = 0;
    const desks = m.entities.filter((e) => e && e.sprite === 'table' && e.x > 10 && e.x < 19.5 && e.y < 14.5).sort((a, b) => a.y - b.y || a.x - b.x);
    // the clerks wear Office grey: the queue-yard's clerk's picture (js/malting61.js paints it from the townsman's)
    try { if (!has('p61_clerk') && has('townsman') && typeof LIFE60 !== 'undefined' && LIFE60.variant) LIFE60.variant('townsman', 'p61_clerk', 220, 0.22, 0.6); } catch (e) { warnOnce('clerk', e); }
    const clerkSpr = spr('p61_clerk', 'townsman');
    // two clerks to a desk, one each side, and the ninth at the files by the east shelf
    for (const d of desks) for (const sd of [-1, 1]) n += K.near(d.x + sd * 0.95, d.y + 0.55, -PI / 2 - sd * 0.5, clerkSpr, { id: 'p156_clerk', set: 'p156clerk', night: 'home' });
    n += K.near(17.8, 12.4, 0, clerkSpr, { id: 'p156_clerk', set: 'p156clerk', night: 'home' });
    return n;
  }

  // ---------------------------------------------------------------- the Moot-house: Hollows at their loops
  function dressMoot(m) {
    const Q = P(); if (!Q) return 0;
    const K = Q.kit(m); let n = 0;
    n += K.near(7.5, 5.5, -PI / 2, 'hollow', { id: 'p156_hollow', set: 'p156moot' });
    n += K.walkers([[3.2, 7.6], [11.8, 7.6]], 3, { single: true, speed: 0.22, a: spr('ln17_hollow', 'hollow'), extra: { id: 'p156_hollow', set: 'p156moot' } });
    return n;
  }
  function dressGallery(m) {
    const Q = P(); if (!Q) return 0;
    const K = Q.kit(m);
    return K.near(8.0, 3.3, PI / 2, 'hollow', { id: 'p156_hollow', set: 'p156moot' });
  }

  // ---------------------------------------------------------------- the Watch Downs: a way across, for the travellers
  // a breadth-first way over open ground (preferring the drawn track) between the two gates, thinned to every third step
  const WALKED = /path|road|track|chalk_track|flag/i;
  function routeBetween(m, a, b) {
    const W = m.w, H = m.h, N = W * H, cost = new Float32Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const solid = (x, y) => m.entities.some((e) => e && e.solid && !e.hidden && e.kind !== 'npc' && Math.hypot(e.x - x - 0.5, e.y - y - 0.5) < (e.radius || 0.35) + 0.55);
    const open = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && !m.isBlocked(x, y) && !solid(x, y);
    const step = (x, y) => { let t = ''; try { t = m.floorTextures[m.floorCells[y * W + x]] || ''; } catch (e) { /* none */ } return WALKED.test(t) ? 0.45 : 1; };
    const s = (a[1] | 0) * W + (a[0] | 0), g = (b[1] | 0) * W + (b[0] | 0);
    cost[s] = 0; const q = [s];
    while (q.length) {
      let bi = 0; for (let i = 1; i < q.length; i++) if (cost[q[i]] < cost[q[bi]]) bi = i;
      const i = q.splice(bi, 1)[0]; if (done[i]) continue; done[i] = 1; if (i === g) break;
      const x = i % W, y = i / W | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, j = ny * W + nx; if (done[j] || !(open(nx, ny) || j === g)) continue;
        const c = cost[i] + step(nx, ny); if (c < cost[j]) { cost[j] = c; prev[j] = i; q.push(j); }
      }
    }
    if (prev[g] < 0) return null;
    const cells = []; for (let i = g; i >= 0; i = prev[i]) cells.unshift(i);
    const pts = cells.filter((_, k) => k % 3 === 0 || k === cells.length - 1).map((i) => [i % W + 0.5, (i / W | 0) + 0.5]);
    return pts;
  }
  function gateTo(m, to) { let at = null; if (m && m.cells) m.cells.forEach((c, i) => { if (!at && c && c.portal && c.portal.map === to) at = [i % m.w, i / m.w | 0]; }); return at; }
  const routeCache = {};
  function downsWay(m) {
    if (!m) return null; if (routeCache.downs !== undefined) return routeCache.downs;
    const a = gateTo(m, 'p83_wethers'), b = gateTo(m, 'clearing');
    let pts = null;
    if (a && b) {
      const inA = [a[0] + (a[0] === 0 ? 1 : a[0] === m.w - 1 ? -1 : 0), a[1] + (a[1] === 0 ? 1 : a[1] === m.h - 1 ? -1 : 0)];
      const inB = [b[0] + (b[0] === 0 ? 1 : b[0] === m.w - 1 ? -1 : 0), b[1] + (b[1] === 0 ? 1 : b[1] === m.h - 1 ? -1 : 0)];
      try { pts = routeBetween(m, inA, inB); } catch (e) { warnOnce('route', e); }
    }
    routeCache.downs = pts; return pts;
  }

  // ---------------------------------------------------------------- Cross Pool: two more on the salvagers' round
  function moreSalvagers() {
    try {
      if (typeof LANES85 === 'undefined' || typeof LIFE60 === 'undefined' || !LIFE60.add || !Array.isArray(LANES85.SALVAGERS)) return;
      const R = LANES85.SALVAGERS; if (R.some((p) => p.key === 'cp_salv3')) return;
      const SY = R[0].home[1], Gx = (i) => [LANES85.GARRETS[i] + 0.5, SY], st = (from, to, job, at) => ({ from, to, job, at });
      R.push({ key: 'cp_salv3', name: TX.salvC, sprite: 'p60_man_a', home: [45.5, SY],
        day: [st(7, 11, 'reach', Gx(4)), st(11, 13, 'reach', Gx(5)), st(13, 14, 'sit', [39.6, SY]), st(14, 18, 'reach', Gx(1)), st(18, 20, 'sit', [39.6, SY]), { from: 20, to: 7, job: 'home', at: [45.5, SY] }],
        greet: TX.salvCGreet, work: TX.salvCWork, place: TX.salvCPlace, barks: [TX.salvCGreet] });
      R.push({ key: 'cp_salv4', name: TX.salvD, sprite: 'p60_man_b', home: [45.5, SY],
        day: [st(8, 11, 'reach', Gx(5)), st(11, 13, 'reach', Gx(0)), st(13, 14, 'sit', [37.6, SY]), st(14, 17, 'reach', Gx(2)), st(17, 20, 'sit', [37.6, SY]), { from: 20, to: 8, job: 'home', at: [45.5, SY] }],
        greet: TX.salvDGreet, work: TX.salvDWork, place: TX.salvCPlace, barks: [TX.salvDGreet] });
      LIFE60.add(LANES85.POOL, R, {});
    } catch (e) { warnOnce('salvagers', e); }
  }

  // ---------------------------------------------------------------- wiring
  function tick() {
    // the alarm rings, or the press is out: the clerks leave their desks
    try { if (hasG() && G.mapId === 'malting' && MALTING_GONE() && G.ents.some((e) => e && e.id === 'p156_clerk')) for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i] && G.ents[i].id === 'p156_clerk') G.ents.splice(i, 1); } catch (e) { warnOnce('tick', e); }
  }
  function wire() {
    const Q = P(); if (!Q) return;
    register();
    Object.assign(Q.DRESSERS, { deepwoods: dressCamp, malting: dressMalting, lib_moot: dressMoot, p31_gallery: dressGallery });
    try { if (typeof LIFE155 !== 'undefined' && LIFE155.ROUTES) LIFE155.ROUTES.p20_downs = downsWay; } catch (e) { warnOnce('routes', e); }
    moreSalvagers();
    if (typeof update === 'function') { const _u = update; update = function () { const r = _u.apply(this, arguments); tick(); return r; }; }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, KIND, dressCamp, dressMalting, dressMoot, dressGallery, routeBetween, downsWay, MALTING_GONE };
})();
if (typeof window !== 'undefined') window.PEOPLE156 = PEOPLE156;
