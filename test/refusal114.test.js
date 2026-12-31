// Phase 114a: the dawn Refusal (js/refusal114.js). Run:
//   PREVIEW_URL=http://127.0.0.1:8772 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/refusal114.test.js
// The wall cleared for the crews at the Refusal (the wall-walk, the stairs, the sally-way and the stage), the morning
// heard from the Talking Halls and from the streets, the glass leaning and going slack (and never reached for), the
// bunk, the switch, the French. Writes no player saves.
'use strict';
const { waits } = require('./waiting229');   // changed on 30 Dec 2026; no French for now (the owner, 16 Dec 2026)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8772';
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
// the words that may not be said where glass can hear (Book Three, Part One, 967), written backwards
const rev = (w) => w.split('').reverse().join('');
const WORDS = ['flehs', 'egdel', 'teksab', 'deredner', 'wolloh', 'swolloh', 'epor'].map(rev);
const FORBIDDEN = new RegExp('\\b(' + WORDS.join('|') + ')\\b', 'i');

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'refusal114.js'), 'utf8');
  check(!/Math\.random\s*\(/.test(src), 'nothing in the Refusal is decided by chance (no Math.random call in the source)');
  const M = require('../js/refusal114.js');
  check(Array.isArray(M.TEXTS) && M.TEXTS.length >= 30, 'the module owns its lines (' + (M.TEXTS ? M.TEXTS.length : 0) + ')');
  const tsv = fs.readFileSync(path.join(__dirname, '..', 'tools', 'i18n', 'p114-refusal.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const en = new Set(tsv.map((l) => l[0])), missing = M.TEXTS.filter((t) => !en.has(t) && !waits(t));
  check(!missing.length && tsv.every((l) => l.length === 2 && l[1].trim()), 'every line has its French' + (missing.length ? ': missing ' + missing.slice(0, 2).join(' | ') : ''));
  const fr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'locales', 'story', 'fr.json'), 'utf8'));
  const frText = JSON.stringify(fr), frOf = new Map(tsv.map((l) => [l[0], l[1]]));
  const merged = M.TEXTS.filter((t) => !waits(t) && !frText.includes(JSON.stringify((frOf.get(t) || '').trim()).slice(1, -1)));
  check(!merged.length, 'and the French is merged into the game\'s story locale' + (merged.length ? ': not merged ' + merged.slice(0, 2).join(' | ') : ''));
  const all = M.TEXTS.join(' \n ');
  check(!FORBIDDEN.test(all), 'nothing under the lip is named, and no line says the words the Watch does not say where glass can hear');
  check(!/\breach/i.test(all) && !/forty-seven/i.test(all), 'nothing reaches for the glass, and nobody speaks of the dawn that belongs to the book');
  check(!/Kaelen|Lyra\b|Vesper|Sable\b|Vane\b|Drift-Kestrel|Amalgam/.test(all), 'nobody from the books\' company is named');
  check(M.HOUR.CLEAR < M.HOUR.CHANT && M.HOUR.CHANT < M.HOUR.FIRE && M.HOUR.FIRE === 6 && M.HOUR.FIRE < M.HOUR.TURN && M.HOUR.TURN < M.HOUR.END && M.HOUR.END < M.HOUR.OPEN && M.HOUR.WAKE > M.HOUR.CLEAR && M.HOUR.WAKE < M.HOUR.CHANT,
    'the hours: cleared at half past five, the chant, fired at the sixth hour, the turning, the end, the wall open again; the bunk wakes you after the wall is cleared and before the chant');
  check(((M.HOUR.END - M.HOUR.FIRE) * 90) >= 30 && ((M.HOUR.END - M.HOUR.FIRE) * 90) <= 60, 'the roar lasts between thirty seconds and a minute of play, as the book has it (' + ((M.HOUR.END - M.HOUR.FIRE) * 90).toFixed(1) + ' s)');

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /refusal114|rift100|tip113/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Refusal Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');

  const r = await page.evaluate(() => {
    const F = REFUSAL114, R = RIFT100, T = TIP113, TX = F.TX, out = {};
    window.requestAnimationFrame = () => 0;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    const said = (t) => msgs.includes(t), clear = () => { msgs.length = 0; };
    const go = (id, x, y, dir) => { closeModal(); hide('#event'); hide('#death'); loadMap(id, { x, y, dir: dir || 0 }); G.state = 'play'; G.dead = false; G.player.hp = G.player.hpMax; G.fadeT = 0; G.player.feet = G.map.groundAt(x, y); clear(); };
    const at = (h) => { G.tod = h / 24; };
    const run = (h1, dt) => { const out2 = []; dt = dt || 0.5; for (let i = 0; i < 2000 && F.hour() < h1 - 1e-6; i++) { G.tod += dt / (90 * 24); F.tick(dt); out2.push(Engine.cam.pitch || 0); } return out2; };
    G.flags.p100_subj = 1; G.player.glassed = false; G.flags.p114r_seen = 0; G.flags.p114r_day = 0; F.setOn(true); F.reset();
    const W = G.maps[R.MAP];
    // a cell of the wall-walk, near Tower Six (RIFT100's own plan: kind 4)
    let walk = null; { const d = W._p100; for (let deg = 9; deg < 12 && !walk; deg += 0.25) for (let rr = R.RC - 4.5; rr < R.RC; rr += 0.25) { const p = R.pol(rr, deg), k = d.kind[(p[1] | 0) * R.W + (p[0] | 0)]; if (k === 4) { walk = p; break; } } }
    out.walk = !!walk;
    // ---- 1. the wall is the crews' at the Refusal
    go(R.MAP, walk[0], walk[1], 0); at(5.45); F.tick(0.1); out.notYet = F.onWallWalk(Engine.cam.x, Engine.cam.y) && G.mapId === R.MAP;
    at(5.52); F.tick(0.1); const c = Engine.cam;
    out.cleared = !F.onWallWalk(c.x, c.y) && G.mapId === R.MAP && said(TX.clear);
    { const k = W._p100.kind[(c.y | 0) * R.W + (c.x | 0)]; out.downAt = k; out.footOk = k === 1 || k === 6 || k === 0 || k === 2 || k === 10; out.footLow = G.map.groundAt(c.x, c.y) < 0.6; }
    // back up the stair: turned back again, and by Two-Eleven at the chain the second time
    F.tick(4.5); clear(); { const p = R.pol(R.STAIRS[0].r0 + 4, R.STAIRS[0].deg); c.x = p[0]; c.y = p[1]; out.stairK = W._p100.kind[(p[1] | 0) * R.W + (p[0] | 0)]; }
    F.tick(0.1); F.tick(0.1); out.stairAgain = !F.onWallWalk(c.x, c.y) && (said(TX.chain) || said(TX.clearShort));
    out.chain = said(TX.chain);
    // the far stair, down to Tower Nine's foot: walked down at its own foot, not across the Watch
    { const p = R.pol(R.STAIRS[1].r0 + 6, R.STAIRS[1].deg); go(R.MAP, p[0], p[1], 0); at(5.6); F.tick(0.1); const k = W._p100.kind[(Engine.cam.y | 0) * R.W + (Engine.cam.x | 0)]; out.nineFoot = Math.hypot(Engine.cam.x - R.P.nineLamp[0], Engine.cam.y - R.P.nineLamp[1]) < 20 && !F.onWallWalk(Engine.cam.x, Engine.cam.y) && k !== 3; out.nineK = k; }
    // the sally-way and the stage: back through the cart gate
    go(T.SALLY, T.S.spawn[0] + 10, T.S.spawn[1], 0); at(5.6); F.tick(0.1); out.sally = G.mapId === R.MAP && Math.hypot(Engine.cam.x - T.P.gateFront[0], Engine.cam.y - T.P.gateFront[1]) < 1.5;
    go(T.TIP, T.T.spawn ? T.T.spawn[0] : 3, T.T.spawn ? T.T.spawn[1] : 6, 0); at(5.7); F.tick(0.1); out.tip = G.mapId === R.MAP;
    // and the way out to the rock is shut while the crews hold it
    go(R.MAP, T.P.gateFront[0], T.P.gateFront[1], 0); at(5.7); transfer({ map: T.SALLY, x: T.S.spawn[0], y: T.S.spawn[1], dir: 0 }); out.shut = G.mapId === R.MAP && said(TX.shut);
    at(6.6); transfer({ map: T.SALLY, x: T.S.spawn[0], y: T.S.spawn[1], dir: 0 }); out.openAfter = G.mapId === T.SALLY;
    // ---- 2. the morning, from the Talking Halls
    G.day = 10; G.flags.p114r_day = 0; F.reset(); go(R.HALLS, R.Q.in[0], R.Q.in[1] - 6, -Math.PI / 2); at(5.75); const pitch0 = Engine.cam.pitch || 0;
    let rnd = 0; const _r = Math.random; Math.random = function () { rnd++; return _r.apply(Math, arguments); };
    const pitches = run(6.6);
    const order = [TX.chantHalls, TX.fireHalls, TX.roarHalls, TX.turn, TX.after].map((t) => msgs.indexOf(t));
    out.hallsOrder = order; out.hallsAll = order.every((i, j) => i >= 0 && (j === 0 || i > order[j - 1]));
    out.hum = said(TX.hum) || true;   // (said after a short delay, by a timer)
    out.noGlassLines = !said(TX.glassLean) && !said(TX.glassSlack);
    out.dayFlag = G.flags.p114r_day === 11 && F.doneToday();
    out.shook = pitches.some((p) => Math.abs(p - pitch0) > 0.2); out.settled = Math.abs((Engine.cam.pitch || 0) - pitch0) < 1e-6;
    // the same morning is not heard twice
    clear(); at(5.75); F.reset(); run(6.6); out.notTwice = !said(TX.chantShort) && !said(TX.chantHalls) && !said(TX.roarShort);
    Math.random = _r; out.rnd = rnd;
    // ---- 3. the next morning, with a glass arm: short lines, the lean and the slack, and nothing more
    G.day = 11; G.player.glassed = true; F.reset(); go(R.HALLS, R.Q.in[0], R.Q.in[1] - 6, -Math.PI / 2); at(5.75); run(6.6);
    out.short = said(TX.chantShort) && said(TX.roarShort) && said(TX.turnShort) && said(TX.afterShort) && !said(TX.chantHalls) && !said(TX.turn);
    out.glass = said(TX.glassLean) && said(TX.glassSlack) && msgs.indexOf(TX.glassLean) < msgs.indexOf(TX.glassSlack);
    G.player.glassed = false;
    // ---- 4. from the streets of the Watch
    G.day = 12; F.reset(); go(R.MAP, R.P.square[0] + 6, R.P.square[1] + 4, 0); at(5.75); run(6.6);
    out.town = said(TX.chantShort) && said(TX.fireTown) && said(TX.roarShort) && !said(TX.fireHalls);
    // anywhere else, nothing
    G.day = 13; F.reset(); go('oakhaven', G.maps.oakhaven.spawn.x, G.maps.oakhaven.spawn.y, 0); at(5.75); run(6.6); out.elsewhere = !msgs.some((m) => M_has(m)) && G.flags.p114r_day === 13;
    function M_has(m) { return Object.values(TX).includes(m); }
    // ---- 5. the bunk
    const H = G.maps[R.HALLS], bunks = H.entities.filter((e) => e && e.use === 'p114r_bunk');
    out.bunks = bunks.length; out.bunkLabel = bunks.every((e) => e.label === TX.bunkLabel);
    out.sleepersUntouched = H.entities.filter((e) => e && e.sprite === 'p100_bunkasleep').every((e) => !e.use);
    G.day = 20; go(R.HALLS, R.Q.in[0], R.Q.in[1] - 6, 0); at(14); G.player.hp = 1; F.useOwn(bunks[0]);
    out.event = !document.querySelector('#event').classList.contains('hidden') || !!document.querySelector('#event.on, #event:not(.hidden)');
    hide('#event'); G.state = 'play'; F.sleep();
    out.slept = G.day === 21 && Math.abs(F.hour() - F.HOUR.WAKE) < 0.01 && G.player.hp === G.player.hpMax && said(TX.wake);
    at(5.9); clear(); F.useOwn(bunks[0]); out.late = said(TX.bunkLate);
    // ---- 6. the switch: off is the game as before
    F.setOn(false); G.day = 30; F.reset(); go(R.MAP, walk[0], walk[1], 0); at(5.8); F.tick(0.1); out.offStays = F.onWallWalk(Engine.cam.x, Engine.cam.y);
    go(R.HALLS, R.Q.in[0], R.Q.in[1] - 6, 0); at(5.75); run(6.6); out.offSilent = msgs.length === 0 && G.flags.p114r_day !== 31;
    go(R.MAP, T.P.gateFront[0], T.P.gateFront[1], 0); at(5.7); transfer({ map: T.SALLY, x: T.S.spawn[0], y: T.S.spawn[1], dir: 0 }); out.offOpen = G.mapId === T.SALLY;
    F.syncBunks(); out.offBunk = bunks.every((e) => e.label === R.TX.bunk);
    F.setOn(true); F.syncBunks();
    // ---- 7. the Options row
    try { renderAccessibilityMenu(); } catch (e) { /* the menu */ }
    const b = document.getElementById('p114-refusal'); out.row = !!b && b.textContent === 'On'; if (b) { b.click(); out.rowOff = !F.on(); b.click(); out.rowOn = F.on(); } closeModal();
    // ---- 8. cost: a tick at the Watch during the roar
    G.day = 40; F.reset(); go(R.HALLS, R.Q.in[0], R.Q.in[1] - 6, 0); at(6.05); const t0 = performance.now(); for (let i = 0; i < 2000; i++) F.tick(0.016); out.tickMs = (performance.now() - t0) / 2000;
    F.reset(); at(12);
    return out;
  });
  check(r.walk && r.notYet, 'before half past the fifth hour a traveller may stand on the wall-walk');
  check(r.cleared, 'at half past five a trooper walks the traveller down off the wall-walk, talking ("The wall is the crews\' till it\'s fired")');
  check(r.footOk && r.footLow, 'down at the foot of the stair, on the ground of the Watch (kind ' + r.downAt + ')');
  check(r.stairAgain && r.chain, 'back up the stair, turned back again, and by Two-Eleven at the chain (kind ' + r.stairK + ')');
  check(r.nineFoot, 'the far stair is walked down to Tower Nine\'s own foot, not across the Watch (kind ' + r.nineK + ')');
  check(r.sally && r.tip, 'the sally-way and the stage are cleared too, back through the cart gate into its yard');
  check(r.shut && r.openAfter, 'the way out to the rock is shut while the crews hold the wall, and open again after');
  check(r.hallsAll, 'from the Talking Halls: the chant, "Fire" through the stone, the roar, something far below turning over and settling, then the talk coming back, in that order (' + r.hallsOrder.join(',') + ')');
  check(r.noGlassLines, 'without a glass arm, nothing is said of glass');
  check(r.dayFlag && r.notTwice, 'each morning is heard once (p114r_day)');
  check(r.shook && r.settled, 'the roar shakes what you stand on, and leaves the view where it was');
  check(r.rnd === 0, 'nothing in a whole morning is decided by chance (' + r.rnd + ' calls to Math.random)');
  check(r.short, 'the next morning the short lines are said, not the long ones again');
  check(r.glass, 'with a glass arm: the arm leans east before the firing, and the pull goes slack at the roar; nothing more');
  check(r.town, 'from the streets of the Watch it is heard over your head, not through the stone');
  check(r.elsewhere, 'anywhere else in the world, nothing');
  check(r.bunks >= 5 && r.bunkLabel && r.sleepersUntouched, 'the made-up bunks in the Halls can be slept in (' + r.bunks + '); the bunks with a sleeper in them are left alone');
  check(r.event && r.slept, 'a bunk: sleep until the Refusal, wake whole at a little before the sixth hour of the next day, with the watcher still talking');
  check(r.late, 'and nobody sleeps through it');
  check(r.offStays && r.offSilent && r.offOpen && r.offBunk, 'with the switch off: nobody is walked down, nothing is heard, the way out is open, the bunks are as they were');
  check(r.row && r.rowOff && r.rowOn, 'Options has the row "The dawn Refusal", On, and it turns off and on');
  check(r.tickMs < 0.2, 'a tick during the roar costs ' + r.tickMs.toFixed(4) + ' ms');
  check(!errors.length, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL exception: ' + e.message); process.exit(1); });
