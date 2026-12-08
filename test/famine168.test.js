// Phase 168: the famine graves, and the Pure Note through the walls (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/famine168.test.js
// Static: French; no random numbers. Browser: (Phase 177's switch off) sixteen stones beside the chapel for the book's seventeen dead (the twins in
// one grave, the Hale girl, the miller's three, eleven more), never in a wall, never solid, never saved, placed once;
// the Pure Note heard indoors in Oakhaven's houses (muffled) and in the chapel (full) from the Church's coming to the Rite,
// not before, not after, not elsewhere; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const src = read('js/famine168.js');
const fr = new Map(read('tools/i18n/p168-famine.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length === 4 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ')');
check(!/Math\.random|localStorage/.test(src), 'no random numbers, nothing saved');
check(/Wetherby twins/.test(src) && /miller's three/.test(src.replace(/\\'/g, "'")) && /eleven more/.test(src), 'the book\'s dead, as Aldric counts them (MS 849)');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /famine168/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof FAMINE168 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Grave Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      const go = (id) => { G.state = 'paused'; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } };
      // Phase 177: the graves stand in js/graves177.js's burying ground; with its switch off they stand here, as Phase 168 put them
      GFX.graves177 = false; GFX.changed();
      go('oakhaven'); go('tavern'); go('oakhaven');
      const g = G.map.entities.filter((e) => e && e._p168);
      o.graves = { n: g.length, inWall: g.filter((e) => G.map.get(e.x | 0, e.y | 0)).length, solid: g.filter((e) => e.solid).length, transient: g.every((e) => e.transient), labels: new Set(g.map((e) => e.label)).size, near: g.every((e) => Math.hypot(e.x - 48.5, e.y - 7) < 11) };
      const snap = snapshotGame(); o.saved = JSON.stringify(snap.maps.oakhaven).includes('p168');
      GFX.graves177 = true; GFX.changed(); go('tavern'); go('oakhaven');
      o.moved = { p168: G.map.entities.filter((e) => e && e._p168).length, p177: G.map.entities.filter((e) => e && e._p177 && e._p177 !== 'barrow').length };
      // the note: record what is asked of the 528 voice
      const calls = []; const _h = Audio_.hum; Audio_.hum = function (lvl, hz, id) { if (id === 'p168_note') calls.push(lvl); return _h.apply(this, arguments); };
      const lvl = (id, flags) => { Object.assign(G.flags, { church_come: false, rite_started: false, greening: false }, flags); calls.length = 0; go(id); update(0.05); return calls.length ? calls[calls.length - 1] : 0; };
      o.note = { before: lvl('lyra_house', {}), house: lvl('lyra_house', { church_come: true }), chapel: lvl('chapel', { church_come: true }), town: lvl('oakhaven', { church_come: true }), elsewhere: lvl('p22_bellwether', { church_come: true }), afterRite: lvl('lyra_house', { church_come: true, rite_started: true }), greened: lvl('tavern', { church_come: true, greening: true }) };
      Audio_.hum = _h; Object.assign(G.flags, { church_come: false, rite_started: false, greening: false });
      return o;
    });
    console.log(JSON.stringify(r));
    check(r.graves.n === 16 && r.graves.inWall === 0 && r.graves.solid === 0 && r.graves.transient && r.graves.labels === 4 && r.graves.near, 'sixteen stones beside the chapel, placed once, never in a wall, never in the way (' + JSON.stringify(r.graves) + ')');
    check(!r.saved, 'the graves are never saved');
    check(r.moved.p168 === 0 && r.moved.p177 === 16, 'with Phase 177 on, the sixteen stand in the burying ground instead (' + JSON.stringify(r.moved) + ')');
    const n = r.note;
    check(n.before === 0 && Math.abs(n.house - 0.06) < 1e-6 && Math.abs(n.chapel - 0.3) < 1e-6, 'the Pure Note through the walls of a house (muffled) and in the chapel (full), only after the Church comes (' + JSON.stringify(n) + ')');
    check(n.town === 0 && n.elsewhere === 0 && n.afterRite === 0 && n.greened === 0, 'not out in the town (Phase 55 has that), not elsewhere, not after the Rite or the Greening');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
