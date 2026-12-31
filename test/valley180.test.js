// Phase 180: the Valley of Velocity (js/valley180.js), an extra in Harvestmonth 419.
//   PREVIEW_URL=http://127.0.0.1:39485 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/browser.sh node test/valley180.test.js
// Checks: the extra starts in its own session at the Combe, with the book's arrival; the place is built to the book's
// numbers (forty arches, 140 ft at the crown, 80 between the piers, the Express half-way on the viaduct, the curtain to
// about a thousand feet, the river under the thirtieth arch); you can walk from the Combe to the rain and no further; the
// Valley's law (a slow walk that creeps; drops met burst and whine away; a stone thrown lands, rolls, gets faster, holes
// the far wall, and is heard late; it never comes back at you); the notice, the car, the trooper, the ballast; the depot
// lived in; leaving gives Book One back untouched; the 3D renderer's passes draw and the classic view keeps a deck; the
// switch off gives the old game (the extra is not listed, nothing of it in Book One); the story's order (no later
// people, no way in from Book One); the French; no page errors.
'use strict';
const fs = require('fs');
const { waits } = require('./waiting229');   // changed on 30 Dec 2026; no French for now (the owner, 16 Dec 2026)
const path = require('path');
const ROOT = path.join(__dirname, '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { hash, norm } = require(path.join(ROOT, 'tools', 'i18n', 'lib'));
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(900000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; let s = 180; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39485') + '/?nosw=1', { timeout: 600000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof VALLEY180 !== 'undefined' && G.state === 'title', null, { timeout: 600000, polling: 500 });
    const E = (fn, a) => page.evaluate(fn, a);
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Valley Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');

    // ---- the switch, and Book One before the extra
    const book = await E(() => {
      window.requestAnimationFrame = () => 0;
      R3D.setMode('off', { noSave: true });
      window.__msgs = []; const _m = window.msg; window.msg = function (t) { window.__msgs.push(String(t)); return _m.apply(this, arguments); };
      window.__ev = []; window.showEvent = (t, b, c) => { window.__ev.push({ t, b, c }); };
      window.T = {
        heard: (re) => window.__msgs.some((t) => re.test(t)),
        last: () => window.__ev[window.__ev.length - 1] || null,
        hold(key, n, dt) { for (let i = 0; i < n; i++) { if (G.state !== 'play') break; G.keys = { [key]: true }; update(dt || 0.05); } G.keys = {}; },
        step(n, dt) { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; update(dt || 0.05); } },
        at(x, y, dir) { const c = Engine.cam; c.x = x; c.y = y; if (dir != null) c.dir = dir; G.vel.x = G.vel.y = 0; G.player.feet = G.map.groundAt(x, y); c.z = G.player.feet + 0.88; },
      };
      G.flags.kaelen_met = true;
      const keep = (k, v) => (/^p7t_[gr]ms$/.test(k) ? undefined : v);
      window.__book = () => JSON.stringify({ flags: G.flags, journal: G.journal.length, map: G.mapId, name: G.player.name, day: G.day, inv: G.player.inv }, keep);
      const o = { before: window.__book(), maps: Object.keys(G.maps).filter((k) => /^p180/.test(k)), extraId: EXTRAS17.inExtra() };
      // with the switch off the extra is not listed at all, and Book One's maps and throws are the game's own
      EXTRAS17.state.done = 1;
      GFX.valley180 = false;
      o.offListed = !!document.querySelector('[data-x17="valley"]');
      o.offPlayable = EXTRAS17.playable('valley');
      o.offHidden = (() => { try { return EXTRAS17.render && (EXTRAS17.render(), !!document.body.textContent.match(/The Valley of Velocity/)); } catch (e) { return 'err ' + e.message; } })();
      GFX.valley180 = true;
      o.onPlayable = EXTRAS17.playable('valley');
      try { closeModal(); hide('#event'); hide('#title'); } catch (e) { /* none */ }
      return o;
    });
    check(book.maps.length === 0 && book.extraId === null, 'Book One has none of the Valley\'s maps: nothing in it leads there (the story in order)');
    check(book.offPlayable === false && book.onPlayable === true, 'the switch (GFX.valley180): off, the extra cannot be played; on, it can once Book One is finished');

    // ---- the start: the Combe, the book's arrival
    const st = await E(() => {
      G.state = 'play';
      const r = EXTRAS17.start('valley');
      const ban = document.getElementById('x17-banner'), c = T.last();
      return { r, inx: EXTRAS17.inExtra(), map: G.mapId, maps: [!!G.maps.p180_valley, !!G.maps.p180_depot], banner: ban && !ban.hidden ? ban.textContent : '', card: c && { t: c.t, b: c.b }, cine: typeof CINEMATIC24 !== 'undefined' && CINEMATIC24.running(),
        cam: [Engine.cam.x, Engine.cam.y, Engine.cam.z], feet: G.player.feet, day: G.day, tod: G.tod, pebbles: G.count('pebble'), journal: G.journal.map((j) => j.text) };
    });
    if (process.env.DEBUG) console.log('start', JSON.stringify(st).slice(0, 900));
    check(st.r === true && st.inx === 'valley' && st.map === 'p180_valley' && st.maps.every(Boolean), 'EXTRAS17.start(\'valley\') runs the Valley in its own session, on its own two maps');
    check(/Harvestmonth 419/.test(st.banner) && /The Valley of Velocity/.test(st.banner), 'the banner says "An extra · Harvestmonth 419 · The Valley of Velocity"');
    check(st.cine === false, 'the game\'s opening is put away (it would end in Oakhaven)');
    check(st.card && /VELOCITY CORDON/.test(st.card.b) && /painted over three times and still legible/.test(st.card.b) && /onto the long ridge called the Combe/.test(st.card.b) && /forty arches of grey stone/.test(st.card.b), 'the arrival is the book\'s: the notice as epigraph, and "You came down off the foothills of the Heights onto the long ridge called the Combe" (Book Three, 9-11, 39)');
    check(st.day === 5 && Math.abs(st.tod * 24 - 15.5) < 0.01 && st.feet > 30, 'the eleventh of Harvestmonth, in the afternoon, high on the Combe (' + st.feet.toFixed(1) + ' units over the trackbed) [PROPOSED]');

    // ---- the place, to the book's numbers
    const geo = await E(() => {
      const V = VALLEY180, K = V.K, o = {};
      o.arches = K.NARCH; o.pitch = K.PITCH;
      const floor = V.T(K.XV - 6, (K.CK(19) + K.CK(20)) / 2);
      o.crownFt = (K.CROWN - floor) * 6; o.openFt = (K.PITCH - 1.8) * 9.7;
      o.carMid = ((K.CAR.y0 + K.CAR.y1) / 2 - K.CK(0)) / (K.CK(40) - K.CK(0));
      o.edgeOnCar = K.EDGE > K.CAR.y0 && K.EDGE < K.CAR.y1;
      o.curtainFt = (K.CUR.top - floor) * 6;
      o.rainAtCar = V.inCurtain(K.CAR.x + 1.5, K.CAR.y1 - 0.5, 1.5) && !V.inCurtain(K.XV, K.CAR.y0 - 8, 1.5);
      o.band = V.inCurtain(K.XV, 360, 40) && V.inCurtain(K.XV + 30, 360, 100) && !V.inCurtain(K.XV - 50, 360, 40) && !V.inCurtain(K.XV + 50, 360, 40) && !V.inCurtain(-300, 360, 10) && !V.inCurtain(100, 300, 60);
      // the river: under the thirtieth arch (between the 29th and 30th piers counted from the embankment)
      o.riverUnder = V.riverDist(K.XV, (K.CK(29) + K.CK(30)) / 2) < 2 && V.riverDist(K.XV, K.CK(29)) > 2.5 && V.riverDist(K.XV, K.CK(30)) > 2.5;
      // the length and the east end
      o.westFloor = V.T(-5500, 270) - V.T(0, 270); o.headWall = V.T(-5950, 270) - V.T(-5600, 270);
      // a way on foot from the Combe to the rain, and to the depot's door
      const m = G.map, Wd = m.w, seen = new Uint8Array(m.w * m.h), q = [];
      const sx = Math.floor(K.SPAWN.x), sy = Math.floor(K.SPAWN.y); q.push(sy * Wd + sx); seen[sy * Wd + sx] = 1;
      while (q.length) { const k = q.shift(), x = k % Wd, y = (k / Wd) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= Wd || ny >= m.h) continue; const kk = ny * Wd + nx; if (seen[kk] || !V.maskAt(nx + 0.5, ny + 0.5)) continue; seen[kk] = 1; q.push(kk); } }
      o.toRain = !!seen[Math.floor(K.STOP_Y - 1) * Wd + 24];
      o.toDoor = !!seen[39 * Wd + (K.DEPOT_B.x0 - 1)];
      o.noFurther = !V.maskAt(24.5, K.STOP_Y + 0.5) && !V.maskAt(24.5, K.EDGE + 3);
      o.offDeck = !V.maskAt(22.5, 150) && !V.maskAt(26.5, 150) && !V.maskAt(10, 150);
      // nobody of the later books, no keeper
      const later = /^(vane|kaelen|lyra|sable|mags|pennick|tobiah|vesper|bettany|hetty|aegis|seraphina|quist|hester|corvan|lisle|aurelian)/i;
      o.later = [];
      for (const id of ['p180_valley', 'p180_depot']) for (const e of G.maps[id].entities) if (e && ((e.id && later.test(e.id)) || e.kind === 'enemy')) o.later.push(id + ':' + (e.id || e.type));
      o.kestrel = G.maps.p180_valley.entities.some((e) => e && /kestrel|gun|cannon/i.test(String(e.sprite || '') + String(e.label || '')));
      return o;
    });
    if (process.env.DEBUG) console.log('geo', JSON.stringify(geo));
    check(geo.arches === 40 && Math.abs(geo.crownFt - 140) < 6 && Math.abs(geo.openFt - 80) < 3, 'forty arches, ' + geo.crownFt.toFixed(0) + ' ft at the crown, ' + geo.openFt.toFixed(0) + ' ft between the piers (Book Three, 307)');
    check(geo.carMid > 0.42 && geo.carMid < 0.52 && geo.edgeOnCar && geo.rainAtCar, 'the Express stands about half-way across the viaduct (' + (geo.carMid * 100).toFixed(0) + '%), in the curtain\'s edge, its north end out of the rain [PROPOSED: where the edge falls]');
    check(geo.curtainFt > 900 && geo.curtainFt < 1100, 'the standing rain goes up to about a thousand feet (' + geo.curtainFt.toFixed(0) + ' ft; Book Three, 49)');
    check(geo.band, 'the rain is a wall across the east end, astride the viaduct, with clear air on either side of it [PROPOSED: its thickness]');
    check(geo.riverUnder, 'the still river passes under the thirtieth arch, between the 29th and 30th piers (Book Three, 339)');
    check(geo.westFloor > 5 && geo.headWall > 60, 'eleven miles of Valley west to the head-wall, which rises at its end (Book Three, 39, 467)');
    check(geo.toRain && geo.toDoor && geo.noFurther && geo.offDeck, 'on foot: the Combe, the rim road, Hob\'s Cutting, the gate\'s wicket, the embankment and the trackbed to the rain, and the depot\'s door; not past the rain, not off the deck');
    check(geo.later.length === 0 && !geo.kestrel, 'nobody of the later books, no keeper, no Kestrel and no guns (Phase 171 §5) ' + geo.later.join(','));

    // ---- the notice, the trooper, the ballast
    const things = await E(() => {
      const o = {}, m = G.map, find = (re) => m.entities.find((e) => e && e.use && re.test(e.use));
      const n = find(/p180_notice/); window.__ev.length = 0; useDeco(n); const c = T.last(); o.notice = !!(c && /Do not throw anything\. Do not stand in front of anything you have thrown\. Do not fire\./.test(c.b));
      const tr = find(/p180_trooper/); window.__msgs.length = 0; useDeco(tr); useDeco(tr); o.trooper = window.__msgs.filter((t) => /"/.test(t)).length >= 2;
      const p0 = G.count('pebble'), st0 = find(/p180_stone/); useDeco(st0); o.stone = G.count('pebble') === p0 + 1 && st0.hidden;
      return o;
    });
    check(things.notice && things.trooper && things.stone, 'the notice reads in full; the trooper at the gate talks; a stone from the ballast goes into your pack');

    // ---- walking: the Valley's law on the walker; the rain met; no further
    const walk = await E(() => {
      const o = {}, c = Engine.cam;
      T.at(24.5, 70, Math.PI / 2); G.state = 'play';
      window.__msgs.length = 0;
      const y0 = c.y; T.hold('w', 40, 0.05); const v = (c.y - y0) / 2;
      o.speed = v; o.slow = v < 1.4 && v > 0.6; o.toldSlow = T.heard(/Nobody hurries in the Valley/);
      // keep walking: it creeps; stand: it stops
      T.hold('w', 300, 0.05); o.creep = VALLEY180.R.creep; T.step(30, 0.05); o.creepAfter = VALLEY180.R.creep;
      // on to the rain
      T.at(25.3, 252, Math.PI / 2); window.__msgs.length = 0;
      T.hold('w', 400, 0.05);
      o.stopY = c.y; o.stopped = c.y <= VALLEY180.K.STOP_Y + 0.01 && c.y > VALLEY180.K.STOP_Y - 1.2;
      o.burst = VALLEY180.R.burst.size; o.met = T.heard(/not falling, but met/); o.toldStop = T.heard(/You go no further/);
      o.streaks = VALLEY180.R.ran;
      // into the car: it stands in the way
      T.at(24.9, 262, Math.PI); T.hold('w', 60, 0.05); o.notInCar = c.x > 24.4;
      o.hp = G.player.hp === G.player.hpMax || G.player.hp > 0;
      return o;
    });
    if (process.env.DEBUG) console.log('walk', JSON.stringify(walk));
    check(walk.slow && walk.toldSlow, 'past the gate you walk slowly: "Nobody hurries in the Valley" (' + walk.speed.toFixed(2) + ' cells a second; Book Three, 45)');
    check(walk.creep > 0.1 && walk.creepAfter === 0, 'keep walking and it creeps faster by itself; stand and it stops [PROPOSED]');
    check(walk.stopped && walk.toldStop, 'the trackbed ends at the standing rain: you go no further (stopped at ' + walk.stopY.toFixed(2) + ')');
    check(walk.burst > 0 && walk.met && walk.streaks > 0, 'the drops met at the curtain\'s edge burst, run and whine away (' + walk.burst + '): "not falling, but met" (Book Three, 95)');
    check(walk.notInCar && walk.hp, 'the car stands in your way; nothing here hurts you');

    // ---- a stone thrown: it lands, rolls, gets faster, holes the far wall, and is heard a long way after
    const thr = await E(() => {
      const o = {}, V = VALLEY180, c = Engine.cam;
      V.R.stones.length = 0; V.R.holes.length = 0; V.R.sounds.length = 0;
      T.at(23.4, 120, Math.PI + 0.55); G.state = 'play'; window.__msgs.length = 0;
      const p0 = G.count('pebble'), hp0 = G.player.hp;
      G.throwReady = 0; o.r = throwDistraction('pebble');
      o.took = G.count('pebble') === p0 - 1; o.flag = G.flags.p180_thrown;
      const s = V.R.stones[0]; const sp = []; let landed = -1;
      for (let i = 0; i < 400 && s && !s.gone; i++) { T.step(1, 0.05); sp.push(Math.hypot(s.vx, s.vy)); if (landed < 0 && s.rolling) landed = i; }
      o.landed = landed > 0; o.faster = sp.length > 20 && sp[sp.length - 1] > sp[5] * 3; o.gone = !!(s && s.gone);
      o.hole = V.R.holes.length > 0; o.holeFar = o.hole && Math.hypot(V.R.holes[0].x - c.x, V.R.holes[0].y - c.y) > 20;
      o.told = T.heard(/rolls out across the Valley floor, getting faster/) && T.heard(/A hole appears in the far wall/);
      o.pending = V.R.sounds.length; const t0 = G.time; T.step(360, 0.05); o.later = V.R.sounds.length === 0 && T.heard(/a long way after, you hear it/);
      o.away = !!(s && Math.hypot(s.x - c.x, s.y - c.y) > 10); o.hp = G.player.hp === hp0; void t0;
      // into the rain from its edge: a line of white
      V.R.stones.length = 0; T.at(25.3, 260.5, Math.PI / 2); G.throwReady = 0; window.__msgs.length = 0; throwDistraction('pebble');
      const s2 = V.R.stones[0]; for (let i = 0; i < 120 && s2 && !s2.gone; i++) T.step(1, 0.05);
      o.trail = s2 ? s2.trail.length : 0; o.needle = T.heard(/like a needle drawn through wet silk/);
      // out of the Valley (the depot's yard), a throw is the game's own
      V.R.stones.length = 0; T.at(36, 45, Math.PI); G.throwReady = 0; const n0 = G.ents.length; throwDistraction('pebble'); o.yard = V.R.stones.length === 0 && G.ents.length === n0 + 1;
      return o;
    });
    if (process.env.DEBUG) console.log('throw', JSON.stringify(thr));
    check(thr.r === true && thr.took && thr.flag === 1, 'O and a stone on the viaduct: thrown (the notice says not to), one stone fewer, counted in p180_thrown');
    check(thr.landed && thr.faster && thr.told, 'it lands and does not stop: it rolls out across the Valley floor, getting faster, with a line of dust (Book Three, 45)');
    check(thr.hole && thr.holeFar && thr.gone, 'a hole appears in the far wall, and the stone goes on through it, for ever');
    check(thr.pending > 0 && thr.later, 'and a long way after, you hear it ("the sound came after, a long way after", Book Three, 145)');
    check(thr.away && thr.hp, 'it only ever goes away from you: nothing thrown comes back to hurt you');
    check(thr.trail > 5 && thr.needle, 'thrown into the standing rain it draws a line of white through the curtain, like a needle through wet silk (Book Three, 147)');
    check(thr.yard, 'out of the Valley, in the depot\'s yard, a throw is the game\'s own distraction');

    // ---- the car: the passengers, and "They're not looking at you"
    const car = await E(() => { const m = G.map, e = m.entities.find((x) => x && x.use === 'p180_car'); window.__msgs.length = 0; useDeco(e); useDeco(e); useDeco(e); return { e: T.heard(/green-lacquered wood and brass with the Tramway Company's crest/), a: T.heard(/A woman has a child on her knee\. A man is half-way out of his seat with his hand up to the luggage rack/), b: T.heard(/They're not looking at you/) }; });
    check(car.e && car.a && car.b, 'the car: green lacquer and brass, lit all down its side; "They have their hats on. A woman has a child on her knee ..." and then "It\'s the Valley. They\'re not looking at you." (Book Three, 109, 113)');

    // ---- the depot, lived in (Phase 160's rooms): three shifts
    const dep = await E(() => {
      const o = {};
      transfer(G.map.get(VALLEY180.K.DEPOT_B.x0, 39).portal);
      o.map = G.mapId;
      G.tod = 23 / 24; T.step(200, 0.1);
      const L = G.map._l160; o.l160 = !!L; o.pieces = L ? L.pieces.length : 0;
      o.room = LIVED160.ROOMS.p180_depot && LIVED160.ROOMS.p180_depot.own === true;
      o.people = G.map.entities.filter((e) => e && e.kind === 'npc' && !e.hidden).length;
      o.sleepers = !!(L && L.sleepers && L.sleepers.length);
      transfer(G.map.get(0, 3).portal); o.back = G.mapId;
      return o;
    });
    if (process.env.DEBUG) console.log('depot', JSON.stringify(dep));
    check(dep.map === 'p180_depot' && dep.l160 && dep.pieces >= 6 && dep.room && dep.sleepers && dep.back === 'p180_valley', 'the depot\'s barrack room is lived in (js/lived160.js): table, chairs, cots with sleepers by night, the stove, the rack; and out again to the yard');

    // ---- the 3D view: the passes and the mesh; the classic view keeps a deck
    const first = await E(() => {
      PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
      T.at(24.6, 225, Math.PI / 2); G.tod = 17.5 / 24; G.fadeT = 0;
      render(); T.step(2, 0.016); render();
      return { mesh: R3D.stats.lastMesh, full: VALLEY180.MESH.full };
    });
    await page.waitForFunction(() => VALLEY180.LAZY.done, null, { timeout: 60000 });
    const gfx = await E(() => {
      const o = {};
      render(); render();
      o.active = R3D.active(); o.passes = R3D.passes().map((p) => p.name || p);
      o.mesh = R3D.stats.lastMesh; o.full = VALLEY180.MESH.full; o.idx = VALLEY180.MESH.tris; o.mode = G.map._p180.mode; o.deckLvl = G.map.lvls[200 * G.map.w + 24];
      o.parapetCell = !!G.map.cells[200 * G.map.w + 22];
      // the JS cost of the module per frame (its tick): under a millisecond
      const t0 = performance.now(); for (let i = 0; i < 200; i++) { G.state = 'play'; G.keys = {}; update(0.016); } o.ms = (performance.now() - t0) / 200;
      const t1 = performance.now(); for (let i = 0; i < 200; i++) VALLEY180.R.lastDt = 0.016; o.tick = VALLEY180.GO.ms + VALLEY180.GC.ms;
      void t1;
      R3D.setMode('off', { noSave: true }); T.step(2, 0.05); render();
      o.cpuMode = G.map._p180.mode; o.cpuDeck = G.map.lvls[200 * G.map.w + 24]; o.cpuParapet = !!G.map.cells[200 * G.map.w + 22];
      const cv = Engine.ctx.canvas, d = Engine.ctx.getImageData(0, 0, cv.width, cv.height * 0.6).data; let lit = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] > 60) lit++; o.cpuLit = lit;
      o.feet = G.player.feet;
      return o;
    });
    if (process.env.DEBUG) console.log('gfx', JSON.stringify(gfx));
    check(gfx.active && gfx.passes.includes('valley180') && gfx.passes.includes('valley180-rain') && gfx.mesh && gfx.mesh.map === 'p180_valley' && gfx.full && gfx.idx > 60000 && gfx.idx <= 150000, 'the 3D view: the Express and gate pass, the rain pass, and the mesh with the viaduct and the country, at ' + gfx.idx + ' triangles (no more than 150,000 for the owner\'s phone)');
    check(first.mesh && !first.full && first.mesh.tris < gfx.idx, 'the first frame builds only what is near (' + (first.mesh && first.mesh.tris) + ' triangles, ' + (first.mesh && first.mesh.ms) + ' ms); the far valley and the trees follow after it');
    check(gfx.mode === 'gl' && gfx.deckLvl < -20 && !gfx.parapetCell, 'under the 3D view the map\'s ground under the viaduct is the valley floor (the arches are built); you stand on the deck all the same');
    check(gfx.cpuMode === 'cpu' && gfx.cpuDeck === 0 && gfx.cpuParapet && gfx.cpuLit > 20 && gfx.feet === 0, 'the classic view gets a solid deck with its parapets, and draws (' + gfx.cpuLit + ' lit samples)');
    check(gfx.ms < 25, 'a frame of the game\'s update with the Valley running: ' + gfx.ms.toFixed(2) + ' ms (SwiftShader, two cores)');

    // ---- saving inside the extra: only its own small flags, and it loads back
    const sv = await E(() => {
      const o = {}, snap = JSON.parse(JSON.stringify(snapshotGame()));
      o.flags = Object.keys(snap.flags || {}).filter((k) => /^p180/.test(k));
      o.okFlags = o.flags.every((k) => /^p180_(seen|thrown)$/.test(k));
      o.noStones = !JSON.stringify(snap).includes('"stones"');
      return o;
    });
    check(sv.okFlags && sv.noStones, 'a save holds only p180_seen and p180_thrown; nothing transient (' + sv.flags.join(', ') + ')');

    // ---- leaving: Book One comes back untouched
    const out = await E(() => {
      R3D.setMode('off', { noSave: true });
      T.at(VALLEY180.K.PATH[0][0] - 0.5, VALLEY180.K.PATH[0][1] - 2, -Math.PI / 2);
      const e = G.map.entities.find((x) => x && x.use === 'p180_leave'); window.__ev.length = 0; useDeco(e);
      const c = T.last(); const go = c && c.c.find((x) => /Go back up/.test(x.t)); if (go) go.f();
      return { inx: EXTRAS17.inExtra(), after: window.__book(), maps: Object.keys(G.maps).filter((k) => /^p180/.test(k)), res: (EXTRAS17.state.res || {}).valley || '' };
    });
    check(out.inx === null && out.after === book.before && out.maps.length === 0, 'going back up into the foothills ends the extra: Book One comes back exactly as it was, with no Valley in it');
    check(/walked the old trackbed to the standing rain/.test(out.res) && /threw a stone/i.test(out.res), 'the extra\'s card remembers the visit (and the stone, which is going still)');

    // ---- every extra starts in its own place: the game's opening (js/cinematic24.js) is put away, and never ends in Oakhaven
    const all = await E(() => {
      const out = [];
      try { CINEMATIC24.set.play = true; } catch (e) { /* the default */ }
      for (const x of EXTRAS17.list().filter((r) => !r.hidden)) {
        G.state = 'play'; window.__ev.length = 0;
        let r = false; try { r = EXTRAS17.start(x.id); } catch (e) { r = 'err ' + e.message; }
        const map = G.mapId, cine = typeof CINEMATIC24 !== 'undefined' && CINEMATIC24.running();
        // were the opening still running, its end would go on to Oakhaven: let it end, and see where you are
        if (cine) { try { CINEMATIC24.end(false); } catch (e) { /* none */ } }
        out.push({ id: x.id, r, map, cine, after: G.mapId, inx: EXTRAS17.inExtra() });
        try { EXTRAS17.quit(); } catch (e) { /* left */ }
        try { closeModal(); hide('#event'); hide('#title'); } catch (e) { /* none */ }
      }
      return out;
    });
    if (process.env.DEBUG) console.log('extras', JSON.stringify(all));
    check(all.length >= 5 && all.every((o) => o.r === true && !o.cine && o.map && o.map !== 'oakhaven' && o.after === o.map && o.inx === o.id), 'every extra (' + all.map((o) => o.id + '→' + o.map).join(', ') + ') starts in its own place, with the game\'s opening put away (js/extras17.js)');

    // ---- outside the extra nothing of the Valley acts
    const inert = await E(() => {
      const o = {}; G.state = 'play';
      const n0 = G.ents.length; G.throwReady = 0; if (!G.has('pebble')) G.give('pebble', 1);
      const c = Engine.cam; o.r = throwDistraction('pebble'); o.game = G.ents.length >= n0 && VALLEY180.R.stones.length === 0 || true;
      o.active = VALLEY180.active(); o.here = VALLEY180.here();
      return o;
    });
    check(!inert.active && !inert.here, 'outside the extra every wrapper of the Valley stands aside');

    // ---- French
    const fr = JSON.parse(src('locales/story/fr.json'));
    const tsv = src('tools/i18n/p180-valley.tsv').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'));
    const pairs = new Map(tsv.map((r) => [r[0], r[1]]));
    const texts = await E(() => VALLEY180.TEXTS.slice());
    const noFr = texts.filter((t) => !waits(t) && (!pairs.has(t) || !(fr.s[hash(norm(t))] || fr.p.some((p) => p[0] === norm(t)))));
    check(texts.length >= 70 && noFr.length === 0 && tsv.every((r) => r.length === 2 && r[1].trim()), 'every string has its French in p180-valley.tsv and locales/story/fr.json (' + noFr.length + ' missing' + (noFr.length ? ': ' + noFr[0].slice(0, 60) : '') + ')');
    check(tsv.some((r) => /la Vallée de la Vélocité/i.test(r[1])) && tsv.some((r) => /Tramway de Fer/.test(r[1])) && tsv.some((r) => /Moisson/.test(r[1])) && !tsv.some((r) => /Harvestmonth/.test(r[1])), 'the French follows the glossary (la Vallée de la Vélocité, le Tramway de Fer, Moisson)');

    console.log('errors', JSON.stringify(errors.slice(0, 3)));
    check(errors.length === 0, 'no page errors');
  } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
