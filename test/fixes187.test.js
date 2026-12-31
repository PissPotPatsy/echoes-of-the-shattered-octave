// Phase 187: the review of 8 Dec (army/review185.md), its faults fixed. One check (or more) for each fault, written red first.
//   PREVIEW_URL=http://127.0.0.1:39494 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/browser.sh node test/fixes187.test.js
// Static: no hour or noon chord left in the Organum's words or "A Shepherd's Ear"'s summary (the owner's ruling of 8 Dec: the
// Organum plays only for a law), each with its French; js/library26-books.js built from its source; Vol VIII corrected.
// Browser:
//   1. a save made inside the Organum (the city, the Chapel) loads, and "Continue from its save" in the Extras menu opens it;
//   2. a save made at night, when Hetty, Gideon and the Tally's sutler are abed, loads with all three at their bars at 14:00;
//      the Cordon road's troopers go back to their own places when the shifts are switched off after a load;
//   3. the Chapel's congregation keeps its Organum clothes tick after tick;
//   4. the player sits only on a free place outside the reserved rows, and is told so when there is none near;
//   6. the Lead Cup's bar is three 3D tables after leaving and coming back;
//   7. the Boar and the Bellwether keep their patrons through midnight;
//   nits: the writ's shake does not carry into a new visit; the errand card never opens in another session (and still opens
//   in its own, by the game's clock); the Cordon's look-labels follow the watches.
'use strict';
const { waits } = require('./waiting229');   // changed on 30 Dec 2026; no French for now (the owner, 16 Dec 2026)
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const { hash, norm } = require(path.join(ROOT, 'tools/i18n/lib.js'));
const cat = JSON.parse(read('locales/story/fr.json'));
const haveFr = new Set(Object.keys(cat.s || {})); for (const pr of cat.p || []) haveFr.add(hash(norm(pr[0])));
const org = read('js/organum179.js');
check(!/noon chord/i.test(org), 'item 8: js/organum179.js no longer has a "noon chord" (the Organum plays only for a law)');
const tsv = (f) => new Map(read(f).split('\n').filter((l) => l.includes('\t') && !l.startsWith('#')).map((l) => l.split('\t')));
const p179 = tsv('tools/i18n/p179-organum.tsv');
const midday = [...org.matchAll(/S\('(The midday office[^']*)'\)/g)].map((m) => m[1]);
check(midday.length === 3 && midday.every((t) => p179.get(t) && !/accord de midi/.test(p179.get(t)) && haveFr.has(hash(norm(t)))), 'item 8: the midday offices\' words have their French, with no "accord de midi"');
const books = JSON.parse(read('tools/library/books/b_lives.json'));
const ear = books.find((b) => b.id === 'lib_b_shepherds_ear');
check(ear && !/the hour/.test(ear.summary), 'item 8: "A Shepherd\'s Ear"\'s summary no longer has the city play the hour');
check(ear && read('js/library26-books.js').includes(JSON.stringify(ear.summary).slice(1, -1)), 'item 8: js/library26-books.js is built from the corrected source');
check(ear && haveFr.has(hash(norm(ear.summary))), 'item 8: the summary has its French');
const V8 = read('story/World Bibles/Vol VIII - The Game Layer.md');
check(!/fires its chord at every in-game hour/.test(V8) && !/; the hour chord;/.test(V8) && !/Choir-Hall sound the hour/.test(V8), 'Vol VIII no longer describes an hourly chord');
const S179 = [...org.matchAll(/\bS\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(S179.every((t) => p179.get(t) || waits(t)), 'every line of js/organum179.js has its French in p179-organum.tsv (' + S179.length + ')');
const x17 = read('js/extras17.js'), p17 = tsv('tools/i18n/p17-extras.tsv');
const x17TX = [...x17.matchAll(/^\s+(\w+): '((?:[^'\\]|\\.)*)',$/gm)].map((m) => m[2].replace(/\\'/g, "'")).filter((t) => /resum|save/i.test(t));
check(x17TX.every((t) => p17.get(t)), 'extras17\'s lines about its save have their French');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /organum179|shifts176|lived160|dress182|cordon146|extras17/.test(m.text())) errors.push('console: ' + m.text().slice(0, 200)); });
    await page.addInitScript(() => { try { localStorage.setItem('octave.extras17.v1', JSON.stringify({ v: 2, ack: 1, done: 1, w: 1, res: {} })); } catch (e) { /* none */ } let s = 187; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39494') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof SHIFTS176 !== 'undefined' && typeof ORGANUM179 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Fix Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    // the page's own loop stops: every test drives update() itself, on a clock it sets
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      window.__go = (id, h, day) => { G.day = day == null ? 2 : day; G.tod = h / 24; G.state = 'paused'; loadMap(id); G.tod = h / 24; G.day = day == null ? 2 : day; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      window.__run = (sec) => { for (let i = 0; i < sec / 0.1; i++) { const t = G.tod, d = G.day; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.1); G.tod = t; G.day = d; } };
      window.__step = (n, dt) => { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(dt || 0.05); } };
    });

    // ------------------------------------------------------------ 2. the keepers abed at a night-time save
    const k = await page.evaluate(() => {
      const o = {};
      const KEEP = { tavern: 'hetty', p22_bellwether: 'p22_gideon', p114_taverns: 'p114z_sutler' };
      const keeper = (id) => G.maps[id].entities.find((e) => e && e.kind === 'npc' && e.id === KEEP[id] && !e._s176);
      for (const id in KEEP) { __go(id, 3); __run(1); }
      o.abed = Object.keys(KEEP).map((id) => keeper(id).hidden === true);
      __go('oakhaven', 3); __run(0.5);
      restoreGame(JSON.parse(JSON.stringify(snapshotGame())));
      o.at14 = {};
      // (the stand-ins of each keeper's own post; the Tally's map also has the Lead Cup's bar, kept by its own sutler)
      const STAND = { tavern: /^p176_(maren|corwen)$/, p22_bellwether: /^p176_(ludo|nance)$/, p114_taverns: /^p176_(s22|s91)$/ };
      for (const id in KEEP) { __go(id, 14); __run(1); const e = keeper(id); o.at14[id] = { hidden: !!e.hidden, solid: e.solid !== false, keepers: G.map.entities.filter((x) => x && x.kind === 'npc' && !x.hidden && (x.id === KEEP[id] || STAND[id].test(x.id))).map((x) => x.id) }; }
      // the Cordon road's troopers: where the switch off puts them, before any save; then a save at 3 am, a load, the switch off
      const tr = () => G.maps.p146_cordon.entities.filter((e) => e.use === 'p146_trooper' && e.trooper !== undefined).map((e) => [e.trooper, !!e.hidden, +e.x.toFixed(2), +e.y.toFixed(2)]).sort((a, b) => a[0] - b[0]);
      o.hasRoad = !!G.maps.p146_cordon;
      G.flags.part3 = 1;   // the Cordon is Part Three's (as test/shifts176.test.js has it)
      GFX.shifts176 = false; GFX.changed && GFX.changed(); __go('p146_cordon', 14); __run(1); o.offBefore = JSON.stringify(tr());
      GFX.shifts176 = true; GFX.changed && GFX.changed();
      __go('p146_cordon', 3); __run(1); o.onAt3 = JSON.stringify(tr());
      restoreGame(JSON.parse(JSON.stringify(snapshotGame())));
      GFX.shifts176 = false; GFX.changed && GFX.changed(); __go('p146_cordon', 14); __run(1); o.offAfterLoad = JSON.stringify(tr());
      GFX.shifts176 = true; GFX.changed && GFX.changed();
      // nit: the look-labels follow the watches (with the shifts on, nobody stands round the brazier)
      __go('p146_cordon', 14); __run(1);
      const ents = G.maps.p146_cordon.entities, trp = (i) => ents.find((e) => e.use === 'p146_trooper' && e.trooper === i), braz = ents.find((e) => e.use === 'p146_brazier');
      o.labOn = [trp(1).label === SHIFTS176.TX.trooperTwo, trp(2).label === SHIFTS176.TX.trooperThree, braz.label === SHIFTS176.TX.brazier];
      GFX.shifts176 = false; GFX.changed && GFX.changed(); __go('p146_cordon', 14); __run(1);
      o.labOff = [trp(1).label === CORDON146.TX.trooper[1], trp(2).label === CORDON146.TX.trooper[2], braz.label === CORDON146.TX.brazier];
      GFX.shifts176 = true; GFX.changed && GFX.changed();
      delete G.flags.part3;
      return o;
    });
    check(k.abed.every(Boolean), 'item 2: at 3 am Hetty, Gideon and the Tally\'s sutler are off (abed)');
    for (const id in k.at14) check(!k.at14[id].hidden && k.at14[id].solid && k.at14[id].keepers.length === 1, 'item 2: after a save at 3 am and a load, at 14:00 ' + id + ' has its own keeper back at the bar (' + JSON.stringify(k.at14[id]) + ')');
    check(k.hasRoad && k.onAt3 !== k.offBefore && k.offAfterLoad === k.offBefore, 'item 2: the Cordon road\'s troopers go back to their own places with the shifts off after a night-time load (' + k.offAfterLoad + ' vs ' + k.offBefore + ')');
    check(k.labOn.every(Boolean), 'nit: with the shifts on, the troopers\' and the brazier\'s look-labels are the watches\' (' + k.labOn + ')');
    check(k.labOff.every(Boolean), 'nit: with the shifts off, the labels are Phase 146d\'s again (' + k.labOff + ')');

    // ------------------------------------------------------------ 6. the Lead Cup's bar, 3D after leaving and coming back
    const lc = await page.evaluate(() => {
      const look = (m) => { const bars = m.entities.filter((e) => e && e._s176bar !== undefined), L = m._l160; return { bars: bars.length, withPiece: bars.filter((b) => LIVED160.PIECE.get(b)).length, inMesh: bars.filter((b) => L && L.pieces.some((p) => p.t === 'table' && Math.hypot(p.x - b.x, p.y - b.y) < 0.05)).length }; };
      const o = {};
      o.first = look(__go('p114_taverns', 14));
      __go('oakhaven', 12); animFrame();
      o.again = look(__go('p114_taverns', 14));
      __go('p22_bellwether', 12); animFrame();
      o.third = look(__go('p114_taverns', 2));
      o.reload = look(__go('p114_taverns', 15));
      GFX.shifts176 = false; GFX.changed && GFX.changed(); o.off = look(G.map);
      GFX.shifts176 = true; GFX.changed && GFX.changed(); o.on = look(G.map);
      return o;
    });
    for (const w of ['first', 'again', 'third', 'reload', 'on']) check(lc[w].bars === 3 && lc[w].withPiece === 3 && lc[w].inMesh === 3, 'item 6: the Lead Cup\'s bar is three 3D tables (' + w + ': ' + JSON.stringify(lc[w]) + ')');
    check(lc.off.bars === 0, 'item 6: with the shifts off the Lead Cup has no bar (as before)');

    // ------------------------------------------------------------ 7. the inns round the clock, through midnight
    const inn = await page.evaluate(() => {
      const sat = (m) => (LIVED160.PEOPLE.map === m ? LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit').length : -1);
      const run = (sec, h) => { for (let i = 0; i < sec / 0.1; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.1); G.tod = h / 24; G.day = 2; } };
      const o = {};
      for (const id of ['tavern', 'p22_bellwether']) for (const h of [23, 23.9, 0.1]) { const m = __go(id, h); run(60, h); o[id + '@' + h] = { sat: sat(m), want: Math.round(SHIFTS176.fillAt(id) * (m._l160.places || []).length * 10) / 10 }; }
      return o;
    });
    for (const h of [23.9, 0.1]) {
      const b = inn['tavern@' + h], w = inn['p22_bellwether@' + h];
      check(b.sat >= Math.max(3, 0.6 * b.want) && b.sat >= 0.45 * inn['tavern@23'].sat, 'item 7: at ' + h + 'h the Boar seats about as many as the hour asks (' + b.sat + ' for ' + b.want + '; ' + inn['tavern@23'].sat + ' at 23h)');
      check(w.sat >= 1, 'item 7: at ' + h + 'h the Bellwether is not empty (' + w.sat + ' for ' + w.want + ')');
    }

    // ------------------------------------------------------------ nit: the writ's shake does not carry into a new visit
    const w0 = await page.evaluate(() => {
      ORGANUM179.WRIT.t = 5; ORGANUM179.hour.t = 3;
      const ok = EXTRAS17.start('organum'); try { closeModal(); hide('#event'); } catch (e) { /* none */ }
      return { ok, inx: EXTRAS17.inExtra(), t: ORGANUM179.WRIT.t, ht: ORGANUM179.hour.t };
    });
    check(w0.ok && w0.inx === 'organum', 'the Organum starts');
    check(w0.t === -1 && w0.ht === 0, 'nit: a new visit starts with no writ shaking and no chord held (' + w0.t + ', ' + w0.ht + ')');

    // ------------------------------------------------------------ nit: the errand card, on the game's clock and in its own session only
    const toOffice = () => page.evaluate(() => {
      loadMap('p179_city', { x: 196.5, y: 115.3, dir: Math.PI / 2 }); G.state = 'play';
      try { if (typeof R3D !== 'undefined' && R3D.camera) R3D.camera.setAngle(0); } catch (e) { /* no 3D */ } try { render(); } catch (e) { /* none */ }
      interact(); const addr = /Every name is a unit/.test(document.querySelector('#event').textContent);
      for (let i = 0; i < 3; i++) { const b = document.querySelector('#event button'); if (b) b.click(); }
      return { addr, stage: ORGANUM179.stage() };
    });
    const e1 = await toOffice();
    const e1b = await page.evaluate(() => { __step(200, 0.05); const ev = document.querySelector('#event'); const r = { open: !ev.classList.contains('hidden') && /buff folder/.test(ev.textContent) }; const b = ev.querySelector('button'); if (r.open && b) b.click(); r.stage = ORGANUM179.stage(); return r; });
    check(e1.addr && e1.stage === 3 && e1b.open && e1b.stage === 4, 'nit: in its own session the errand card still comes, by the game\'s clock (' + JSON.stringify([e1, e1b]) + ')');
    // a save made at stage 3 (the card not yet come) still gets its card after the load
    const e2 = await page.evaluate(() => { EXTRAS17.quit(); const ok = EXTRAS17.start('organum'); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return ok; });
    const e2a = await toOffice();
    await page.evaluate(() => { window.__s3 = snapshotGame(); });
    const e2b = await page.evaluate(() => { EXTRAS17.quit(); const ok = EXTRAS17.start('organum'); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return { ok, stage: ORGANUM179.stage() }; });
    await page.waitForTimeout(8000);
    const e2c = await page.evaluate(() => { const ev = document.querySelector('#event'); return { open: !ev.classList.contains('hidden') && /buff folder/.test(ev.textContent), stage: ORGANUM179.stage(), p179: G.flags.p179 }; });
    check(e2 && e2a.stage === 3 && e2b.ok && !e2c.open && e2c.stage === 1, 'nit: quitting at the errand and starting again, no card opens over the new session (' + JSON.stringify(e2c) + ')');
    const e3 = await page.evaluate(() => {
      try { restoreGame(JSON.parse(JSON.stringify(__s3))); } catch (e) { return { err: e.message }; }
      const s0 = ORGANUM179.stage(); __step(200, 0.05); const ev = document.querySelector('#event'); const open = !ev.classList.contains('hidden') && /buff folder/.test(ev.textContent); const b = ev.querySelector('button'); if (open && b) b.click();
      return { s0, open, stage: ORGANUM179.stage() };
    });
    check(e3.s0 === 3 && e3.open && e3.stage === 4, 'nit: a save made before the errand card came gets the card after the load (' + JSON.stringify(e3) + ')');

    // ------------------------------------------------------------ 1. saves inside the Organum load
    const sv = await page.evaluate(async () => {
      const o = {};
      const at = () => ({ map: G.mapId, x: +Engine.cam.x.toFixed(2), y: +Engine.cam.y.toFixed(2) });
      const load = (d) => { try { restoreGame(JSON.parse(JSON.stringify(d))); return at(); } catch (e) { return { err: e.message }; } };
      loadMap('p179_city', { x: 150.5, y: 100.5, dir: 0 }); G.state = 'play'; __step(2);
      o.city = at(); o.cityLoad = load(snapshotGame());
      loadMap('p179_chapel', { x: 16.5, y: 10.5, dir: Math.PI / 2 }); G.state = 'play'; __step(2);
      o.chapel = at(); o.chapelLoad = load(snapshotGame());
      // the extra's own Save slot, then Leave, then "Continue from its save" in the Extras menu
      loadMap('p179_city', { x: 120.5, y: 99.5, dir: 0 }); G.state = 'play'; __step(2); o.slotAt = at(); o.stage = ORGANUM179.stage();
      renderSave(); await new Promise((r) => setTimeout(r, 30));
      const b = document.getElementById('x17-save-slot'); if (b) b.click(); o.hasSave = EXTRAS17.hasSave('organum');
      try { closeModal(); } catch (e) { /* none */ }
      EXTRAS17.quit(); EXTRAS17.open();
      o.resumed = EXTRAS17.resume('organum'); o.resumeAt = at(); o.inx = EXTRAS17.inExtra(); o.stageAfter = ORGANUM179.stage();
      return o;
    });
    const same = (a, b) => a && b && a.map === b.map && Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05;
    check(same(sv.city, sv.cityLoad), 'item 1: a save in the Organum\'s city loads, in the same place (' + JSON.stringify(sv.cityLoad) + ')');
    check(same(sv.chapel, sv.chapelLoad), 'item 1: a save in the Chapel loads, in the same place (' + JSON.stringify(sv.chapelLoad) + ')');
    check(sv.hasSave && sv.resumed === true && sv.inx === 'organum' && same(sv.slotAt, sv.resumeAt) && sv.stageAfter === sv.stage, 'item 1: "Continue from its save" in the Extras menu opens the save where it was made (' + JSON.stringify([sv.resumed, sv.resumeAt]) + ')');

    // ------------------------------------------------------------ 3. the congregation keeps its clothes
    const dr = await page.evaluate(() => {
      G.day = 0; G.tod = 12.2 / 24; loadMap('p179_chapel', { x: 16.5, y: 10, dir: 0 }); G.tod = 12.2 / 24; G.state = 'play';
      const wor = () => G.map.entities.filter((e) => e && e._wor && !e._chor);
      const dressed = () => wor().filter((e) => e._d182 && e.sprite === e._d182.to).length;
      const o = { on: DRESS182.on(), n: wor().length, atLoad: dressed() };
      __step(4); o.after4 = dressed();
      __step(40); o.after44 = dressed();
      o.undressed = wor().filter((e) => e._d182 && e.sprite !== e._d182.to).length;
      return o;
    });
    check(dr.on && dr.atLoad > 0 && dr.after4 === dr.atLoad && dr.after44 === dr.atLoad && dr.undressed === 0, 'item 3: the congregation keeps its Organum clothes (' + JSON.stringify(dr) + ')');

    // ------------------------------------------------------------ 4. sitting: a free place, never a taken or a reserved one
    const st = await page.evaluate(() => {
      const O = ORGANUM179, wor = () => G.map.entities.filter((e) => e && e._wor && !e._chor);
      const tryAt = (x, y) => {
        O.seat179.on = false; document.getElementById('msgs').innerHTML = '';
        const c = Engine.cam; c.x = x; c.y = y; c.dir = 0; c.pitch = 0; try { if (typeof R3D !== 'undefined' && R3D.camera) R3D.camera.setAngle(0); } catch (e) { /* none */ } G.state = 'play';
        interact();
        const onTop = wor().filter((e) => !e.hidden && Math.hypot(e.x - c.x, e.y - c.y) < 0.3).length;
        const row = Math.round((c.y - 4.42) / 1.5), q = O.NROW - 1 - row;
        return { sat: O.seat179.on, onTop, resv: O.seat179.on && q < O.RESV, msg: document.getElementById('msgs').textContent.trim() };
      };
      const o = {};
      G.day = 0; G.tod = 12.2 / 24; loadMap('p179_chapel', { x: 16.5, y: 10, dir: 0 }); G.tod = 12.2 / 24; __step(1);
      const front = wor().find((e) => e._resv && !e.hidden), back = wor().find((e) => !e._resv && !e.hidden && e._row < 9);
      o.front = tryAt(front._seat[0], front._seat[1]);
      o.back = tryAt(back._seat[0], back._seat[1]);
      // at the dawn office the back of the nave is empty: a place there is free
      G.day = 0; G.tod = 6.8 / 24; loadMap('p179_chapel', { x: 16.5, y: 10, dir: 0 }); G.tod = 6.8 / 24; __step(1);
      o.dawnBack = tryAt(12.2, 4.42 + 1.5 * 1);
      o.noSeat = O.SV.noSeat || '';
      return o;
    });
    for (const w of ['front', 'back']) {
      const r = st[w];
      check(!r.sat || (r.onTop === 0 && !r.resv), 'item 4: Use on a ' + (w === 'front' ? 'reserved' : 'taken') + ' seat at midday does not sit you on anyone, nor in the reserved rows (' + JSON.stringify(r) + ')');
      check(r.sat || (st.noSeat && r.msg.includes(st.noSeat)), 'item 4: ...and either finds a free place near or says there is none (' + JSON.stringify(r) + ')');
    }
    check(st.dawnBack.sat && st.dawnBack.onTop === 0 && !st.dawnBack.resv, 'item 4: at the dawn office a free place at the back still seats you (' + JSON.stringify(st.dawnBack) + ')');
    check(!!st.noSeat && p179.get(st.noSeat), 'item 4: the "no free place" line has its French');

    check(errors.length === 0, 'no page errors or module warnings (' + errors.slice(0, 5).join(' | ') + ')');
  } catch (e) {
    check(false, 'the run finished (' + (e && e.message ? e.message.slice(0, 300) : e) + ')');
  } finally { await browser.close(); }
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
