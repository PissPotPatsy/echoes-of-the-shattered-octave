// Phase 225 (the owner, 25 Dec 2026, 21:00: "raise the ceilings in the underground areas I notice how the chord warden and dirge are
// floating through the ceiling"). Run:
//   PREVIEW_URL=http://127.0.0.1:3940 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/ceilings225.test.js
//   WITHOUT=1 leaves js/ceilings225.js out, to see it fail.
// Holds:
//   1. nobody placed, generated, or brought by a scene or a wave goes through a ceiling, on any map: the tallest PAINTED row of every
//      picture each can be shown as, against the lowest ceiling it can walk under (tools/dev/ceilings-lib.js; a door's own cell apart);
//   2. the heights js/ceilings225.js keeps (TOP) are those the paintings have now: a new painting or a taller pose is caught here;
//   3. a door keeps a door's height; rooms differ, and a passage is no higher than the least of them;
//   4. a map come back to (an old save's, a guest's) gets the same ceilings, twice over the same, with no random number drawn;
//   5. nothing of it is in a saved game;
//   6. both views draw them; the chandelier hangs from its own room's ceiling.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), L = require('../tools/dev/ceilings-lib.js');
let fails = 0, passes = 0; const check = (ok, t) => { if (ok) { passes++; console.log('PASS ' + t); } else { fails++; console.log('FAIL ' + t); } };
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage(); page.setDefaultTimeout(600000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); if (process.env.WITHOUT) await page.route(/ceilings225\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; }); await L.open(page, process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
  const rows = await page.evaluate(() => C225.everything()), through = rows.filter((r) => r.over > 0), say = (l) => l.slice(0, 8).map((r) => `${r.who} in ${r.map} by ${r.over}`).join('; ');
  check(rows.length > 300 && !through.length, `nobody goes through a ceiling: ${rows.length} kinds in ${new Set(rows.map((r) => r.map)).size} roofed places, ${through.length} through` + (through.length ? ' (' + say(through) + ')' : ''));
  const tight = rows.filter((r) => r.kind === 'enemy' && r.over > -0.12); check(!tight.length, 'and every foe has something to spare over its tallest picture ' + say(tight));
  if (!process.env.WITHOUT) {
    const top = await page.evaluate(() => Object.keys(ENEMIES).map((t) => [t, C225.topOf(C225.foe(t)).top, CEIL225.TOP[t] || 0]).filter(([, a, b]) => a > b + 1e-6 || b > a + 0.06)); check(!top.length, 'the heights kept are the heights painted ' + JSON.stringify(top));
    const d = await page.evaluate(() => { const o = {}; for (const id of ['underhedge', 'catacombs', 'malting', 'mausoleum']) { const m = G.maps[id], doors = [], open = new Set(); for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i], x = i % m.w, y = Math.floor(i / m.w); if (c && c.door) doors.push(+m.ceilAt(x, y).toFixed(2)); else if (!c) open.add(+m.ceilAt(x, y).toFixed(2)); } o[id] = { door: Math.max(...doors), rooms: [...open].sort((a, b) => a - b) }; } return o; });
    check(Object.values(d).every((q) => q.door <= 1.2 && q.rooms.length >= 3 && q.rooms[0] >= 1.45), 'a door keeps a doorway\'s height, and the rooms differ ' + JSON.stringify(d));
    const again = await page.evaluate(() => { const rn = Math.random; let n = 0; Math.random = () => { n++; return rn(); }; const sum = (m) => Array.from(m.ceilH || []).map((v) => v.toFixed(3)).join(); const out = []; try { for (const id of ['underhedge', 'catacombs']) { const m = G.maps[id], a = sum(m); Engine.setMap(m); const b = sum(m); m.ceilH = null; m._c225 = null; CEIL225.fit(m); out.push(a.length > 100 && a === b && a === sum(m)); } } finally { Math.random = rn; } return { out, n }; });
    check(again.out.every(Boolean) && again.n === 0, 'come back to, a place has the same ceilings; no random number is drawn ' + JSON.stringify(again));
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const save = await page.evaluate(() => { window.requestAnimationFrame = () => 0; loadMap('catacombs', G.maps.catacombs.spawn); const t = JSON.stringify(snapshotGame()), m = G.maps.catacombs, bare = m.ceilAt(31, 12); m.ceilH = null; m._c225 = null; loadMap('catacombs', m.spawn); return { n: t.length, held: t.match(/ceilH|_c225/g), bare, back: m.ceilAt(31, 12) }; });
    check(save.n > 1000 && !save.held && save.bare > 2.5 && save.back === save.bare, 'nothing of it is in a saved game, and a place built bare has it again when you come in ' + JSON.stringify(save));
    const view = await page.evaluate(() => { const m = G.maps.catacombs; Engine.setMap(m); Object.assign(Engine.cam, { x: 31.0, y: 17.5, dir: -Math.PI / 2, pitch: 0 }); const lit = () => { const c = Engine.canvas, w = c.width, px = c.getContext('2d').getImageData(0, 0, w, Math.floor(c.height * 0.2)).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 0) n++; return n / (px.length / 4); };
      const o = { relief: !!m.relief }; try { Engine.render([], 0.5); o.classic = +lit().toFixed(2); } catch (e) { o.classic = e.message; } const ch = (m2) => (m2._p12r || []).filter((e) => e._p12r.k === 'chand').map((e) => +(m2.ceilAt(e.x | 0, e.y | 0) - (-e.yOff + e.scale)).toFixed(3)); o.chand = ch(G.maps.mausoleum).concat(ch(G.maps.malting), ch(G.maps.cloister)); return o; });
    check(view.relief && view.classic > 0.5 && view.chand.length >= 3 && view.chand.every((v) => Math.abs(v) < 0.02), 'the classic view draws it, and the chandeliers hang from it ' + JSON.stringify(view));
  }
  check(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(`ceilings225: ${passes} passed, ${fails} failed`); await browser.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
