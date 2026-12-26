// Phase 167: saves from earlier builds still load into the lived-in rooms (8 Dec 2026; ROADMAP R7 "Saves").
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/saves167.test.js
// The four saves made on the Phase 123 build (test/fixtures/p123-oldsaves.json.gz: at the mast, the gate shut, after the
// Greening, aboard the Kestrel) each load; then every room js/lived160.js dresses (Phases 160 to 165) is walked into: it
// loads without an error, is dressed, and keeps its own entities' count (the save's indexes line up). A save made inside
// a room (the chandler's, his helm moved into the window by Phase 162; a room with a cold hearth, its picture changed)
// records the room's own things where they stand of their own, and loads back the same; nothing the rooms add is saved.
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const OLD = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures', 'p123-oldsaves.json.gz'))).toString('utf8'));

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 167; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof LIVED160 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Save Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate((OLD) => {
      window.requestAnimationFrame = () => 0;
      const o = { loads: {}, rooms: {} };
      const rooms = Object.keys(LIVED160.ROOMS);
      for (const k of Object.keys(OLD)) {
        try { restoreGame(JSON.parse(JSON.stringify(OLD[k]))); G.state = 'play'; } catch (e) { o.loads[k] = 'load: ' + e.message; continue; }
        const bad = [];
        for (const id of rooms) {
          const m = G.maps[id]; if (!m) continue;
          const base = m.baseCount;
          try { G.tod = 0.5; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (x) { /* none */ } } catch (e) { bad.push(id + ': ' + e.message); continue; }
          if (G.mapId === id && !G.map._l160) bad.push(id + ': not dressed');
          if (m.baseCount !== base) bad.push(id + ': baseCount ' + base + ' -> ' + m.baseCount);
        }
        o.loads[k] = bad.length ? bad.slice(0, 4).join('; ') : 'ok';
      }
      // a save made inside the chandler's: the helm saved at its own place, not in the window
      const helmAt = () => { const e = G.maps.cantabile_chandler.entities.find((x) => x && x.sprite === 'p17c_helm'); return e ? [+e.x.toFixed(2), +e.y.toFixed(2)] : null; };
      loadMap('cantabile_chandler'); G.state = 'play'; update(0.05);
      const inWindow = helmAt(), snap = snapshotGame(), afterSnap = helmAt();
      const idx = G.maps.cantabile_chandler.entities.findIndex((x) => x && x.sprite === 'p17c_helm');
      const saved = snap.maps && snap.maps.cantabile_chandler && snap.maps.cantabile_chandler.ents[idx];
      o.helm = { inWindow, saved: saved ? [+saved.x.toFixed(2), +saved.y.toFixed(2)] : null, afterSnap };
      // nothing the rooms add is saved: no transient window, light, seat or sitter among the saved extras
      o.extras = Object.entries(snap.maps || {}).flatMap(([id, mm]) => (mm.extra || []).filter((e) => /r162_win|chimney/.test(String(e.sprite)) || (e.id && /^p16[0-5]_/.test(e.id))).map((e) => id + ':' + (e.sprite || e.id)));
      // and the save loads back, in the room, the same
      try { restoreGame(JSON.parse(JSON.stringify(snap))); G.state = 'play'; update(0.05); o.back = { map: G.mapId, dressed: !!G.map._l160, helm: helmAt() }; } catch (e) { o.back = { err: e.message }; }
      // a room with a cold hearth: its picture is the room's own again in the save
      loadMap('p13h_tarrow'); G.state = 'play'; update(0.05);
      const s2 = snapshotGame(); o.coldSaved = !JSON.stringify(s2.maps.p13h_tarrow.ents).includes('p31_coldhearth');
      return o;
    }, OLD);
    console.log(JSON.stringify(r, null, 1).slice(0, 2500));
    for (const [k, v] of Object.entries(r.loads)) check(v === 'ok', 'the old save "' + k + '" loads, and every lived-in room can be walked into from it, dressed, its own entities unchanged (' + v + ')');
    check(r.helm.inWindow && r.helm.saved && Math.hypot(r.helm.saved[0] - 9.6, r.helm.saved[1] - 2.0) < 0.01 && Math.hypot(r.helm.afterSnap[0] - r.helm.inWindow[0], r.helm.afterSnap[1] - r.helm.inWindow[1]) < 0.01, 'a save made in the chandler\'s records his helm at its own place, and it stays in the window (' + JSON.stringify(r.helm) + ')');
    check(r.extras.length === 0, 'nothing the rooms add is saved (' + r.extras.slice(0, 4).join(', ') + ')');
    check(r.back && r.back.map === 'cantabile_chandler' && r.back.dressed && r.back.helm && Math.hypot(r.back.helm[0] - r.helm.inWindow[0], r.back.helm[1] - r.helm.inWindow[1]) < 0.01, 'the save loads back in the room, dressed, the helm in the window again (' + JSON.stringify(r.back) + ')');
    check(r.coldSaved, 'a cold hearth\'s picture is not saved');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
