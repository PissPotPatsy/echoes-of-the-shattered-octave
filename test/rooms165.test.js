// Phase 165: the rooms that slipped through, lived in (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/rooms165.test.js
// Static: no random numbers; nothing saved. Browser: every room dressed; the cold hearths are cold (the Tarrows', the
// Wick House's, the scriptorium's west stove: no fire drawn, the picture a cold hearth, no firelight) and the east stove
// lit; the picture comes back when the room is left; the cellars and the undercroft have no windows; the shaped ceilings
// stay under the cells' ceiling; the Bellwether's drovers asleep upstairs at night; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/rooms165.js');
check(!/Math\.random|localStorage/.test(src), 'rooms165 uses no random numbers and saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 165; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ROOMS165 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Room Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, R6 = ROOMS162;
      const go = (id, h) => { G.tod = h / 24; G.state = 'paused'; loadMap(id); G.tod = h / 24; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      const run = (sec) => { for (let i = 0; i < sec / 0.1; i++) { const t = G.tod; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.1); G.tod = t; } };
      o.rooms = {};
      for (const id of Object.keys(ROOMS165.H)) {
        const m = go(id, 12); if (!m) { o.rooms[id] = 'not loaded'; continue; } run(0.5);
        const W = m._r162w || [], R = LIVED160.ROOMS[id];
        const v = { verts: m._l160 ? m._l160.stat.length / 12 : 0, win: W.length, black: W.filter((w) => w.black).length, lit: W.filter((w) => w.light && w.light.lightCol.reduce((a, b) => a + b, 0) > 60).length, means: W.filter((w) => w.why === 'means').length };
        if (R.shape) { const g = R6.geom(m), f = R6.profile(R, g); let under = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (LIVED160.U.freeAt(m, x + 0.5, y + 0.5)) { const [a, b] = g.ab(x + 0.5, y + 0.5); if (m.ceilH[y * m.w + x] < f(a, b) + 0.02) under++; } v.under = under; }
        o.rooms[id] = v;
      }
      const hearths = (id) => { const m = go(id, 12); return m ? m._l160.pieces.filter((p) => p.t === 'hearth').map((p) => (p.lit === false ? 'cold' : 'lit') + ':' + (p.ent ? p.ent.sprite : '-')) : null; };
      o.tarrow = hearths('p13h_tarrow'); o.wick = hearths('wickhouse'); o.scr = hearths('lib_scriptorium'); o.scr178 = typeof ROOMS178 !== 'undefined' && ROOMS178 && ROOMS178.on();
      { const m = go('p13h_tarrow', 12); o.tarrowLight = (Engine && typeof G !== 'undefined') ? m.entities.filter((e) => e && e.sprite === 'hearth' && !e.hidden).length : -1; go('cooper_house', 12); o.tarrowBack = G.maps.p13h_tarrow.entities.filter((e) => e && e.sprite === 'hearth').length; }
      { const m = go('p151_bellrooms', 23.5); LIVED160.dynMesh(m, m._l160); o.sleepers = /\|1$/.test(m._l160.dynKey); }
      o.flags = Object.keys(G.flags).filter((k) => /r165|p165/.test(k));
      return o;
    });
    console.log(JSON.stringify(r, null, 1).slice(0, 2500));
    const R = r.rooms;
    check(Object.values(R).filter((v) => v !== 'not loaded').every((v) => v.verts > 200) && Object.values(R).filter((v) => v === 'not loaded').length <= 1, 'every room dressed (' + Object.entries(R).map(([k, v]) => k + ' ' + (v.verts || v)).join(', ') + ')');
    check(r.tarrow && r.tarrow.every((h) => h === 'cold:p31_coldhearth') && r.wick.every((h) => h === 'cold:p31_coldhearth') && r.tarrowLight === 0, 'the Tarrows\' and the Wick House\'s hearths are cold: no fire, the picture cold, no firelight (' + r.tarrow + ' / ' + r.wick + ')');
    check(r.scr && r.scr.some((h) => h.startsWith('cold')) && (r.scr.some((h) => h.startsWith('lit')) || r.scr178), 'the scriptorium: the west stove cold, the east one lit (both cold once Phase 178 has taken the roof off) (' + r.scr + ')');
    check(r.tarrowBack >= 1, 'the hearth\'s picture comes back when the room is left');
    check(['p16h_vestry', 'p30_cellar', 'p150_farmcellar', 'p150_orphcellar'].every((id) => !R[id] || R[id] === 'not loaded' || R[id].win === 0), 'the cellars and the undercroft have no windows');
    check(Object.values(R).every((v) => v === 'not loaded' || v.under === undefined || v.under === 0), 'the shaped ceilings stay under the cells\' ceiling');
    check(r.sleepers, 'the Bellwether\'s drovers asleep upstairs at night');
    check(r.flags.length === 0, 'no flags');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
