// Phase 163: Sol-Luminary's rooms, lived in (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/rooms163.test.js
// Static: French; no random numbers; nothing saved. Browser: the Umbral Tiers' windows are painted black and let no light
// in, and none is cut; the Basilica school's lancets are black glass; the Vigil's one window lets the day in; the stone
// vaults stay under their cells' ceilings; the hanging house's family sit to the table with a cup each, and one sits to
// the frame for black cloth, by day; Phase 149's standing people elsewhere in the house stay; the switch; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/rooms164.js');
const fr = new Map(read('tools/i18n/p164-rooms.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 1 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/rooms164.js has its French (' + T.length + ')');
check(!/Math\.random|localStorage/.test(src), 'rooms164 uses no random numbers and saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 164; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ROOMS164 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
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
      for (const id of Object.keys(ROOMS164.H)) {
        const m = go(id, 12); if (!m) { o.rooms[id] = 'not loaded'; continue; } run(0.5);
        const W = m._r162w || [], R = LIVED160.ROOMS[id];
        const v = { verts: m._l160 ? m._l160.stat.length / 12 : 0, win: W.length, black: W.filter((w) => w.black).length, lit: W.filter((w) => w.light && w.light.lightCol.reduce((a, b) => a + b, 0) > 60).length, means: W.filter((w) => w.why === 'means').length };
        if (R.shape) { const g = R6.geom(m), f = R6.profile(R, g); let under = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (LIVED160.U.freeAt(m, x + 0.5, y + 0.5)) { const [a, b] = g.ab(x + 0.5, y + 0.5); if (m.ceilH[y * m.w + x] < f(a, b) + 0.02) under++; } v.under = under; }
        o.rooms[id] = v;
      }
      // the taverns, at noon and at three in the morning
      for (const hh of [12, 3]) { const t = go('p114_taverns', hh); run(60); const sit = LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit'); o['tav' + hh] = { sit: sit.length, mugs: sit.filter((e) => e._l160p.place.table).length, counter: t.entities.filter((e) => e && e.kind === 'npc' && e.id === 'p148_trooper' && !e._l160p && e.y < 4).length, ff: t.entities.filter((e) => e && e._p148 && e._p148.set === 'fortyfour').length, ffDeco: t.entities.filter((e) => e && e.sprite === 'p114z_fortyfour').length, standingAtTables: t.entities.filter((e) => e && e.kind === 'npc' && e._p148 && e._p148.set === 'tavern' && !e._l160p && e.y > 4.2).length }; }
      const bk = go('p151_rzb_n', 12); o.stove = !!(bk && bk._l160 && bk._l160.pieces.some((p) => p.t === 'hearth' && p.lit !== false));
      GFX.lived160 = false; if (GFX.changed) GFX.changed(); const t2 = go('p114_taverns', 12);
      o.off = { dressed: !!t2._l160, standing: t2.entities.filter((e) => e && e.kind === 'npc' && e._p148 && e._p148.set === 'tavern').length };
      GFX.lived160 = true; if (GFX.changed) GFX.changed();
      o.flags = Object.keys(G.flags).filter((k) => /r16[23]|p16[23]/.test(k));
      return o;
    });
    console.log(JSON.stringify(r, null, 1).slice(0, 2500));
    const R = r.rooms, shut = ['p114_taverns', 'p114_guard', 'p151_rzb_n', 'p151_rzb_s', 'p100_halls', 'p151_halls'];
    check(Object.values(R).every((v) => v !== 'not loaded' && v.verts > 300), 'every room dressed');
    check(shut.every((id) => R[id].lit === 0 && R[id].black === R[id].win) && shut.filter((id) => R[id].win > 0).length >= 4, 'the Redoubt\'s and the Wall\'s windows are shuttered in lead: no light (' + shut.map((id) => id + ' ' + R[id].win).join(', ') + ')');
    check(R.p113_stores.win === 0, 'the old store, deep in the Wall, has no window');
    check(R.p147_battery.lit >= 1, 'Battery Six is open to the day');
    check(['p114_guard', 'p113_stores', 'p147_battery'].every((id) => R[id].under === 0), 'the obsidian vaults stay under the cells\' ceiling');
    check(r.tav12.sit >= 4 && r.tav3.sit >= 4 && r.tav12.mugs === r.tav12.sit && r.tav12.standingAtTables === 0, 'the taverns: troopers sit to the tables with a tankard, by day and at three in the morning (' + JSON.stringify(r.tav12) + ' / ' + JSON.stringify(r.tav3) + ')');
    check(r.tav12.counter >= 2 && r.tav12.ff === 1 && r.tav12.ffDeco === 1, 'the counter\'s drinkers still stand; Forty-Four keeps his table, and the one who talks about him');
    check(r.stove, 'the barracks\' stoves are lit, banked low');
    check(!r.off.dressed && r.off.standing >= 12, 'with the switch off, the taverns as Phase 148 left them');
    check(r.flags.length === 0, 'no flags');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
