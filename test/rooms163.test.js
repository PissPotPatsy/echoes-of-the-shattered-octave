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

const src = read('js/rooms163.js');
const fr = new Map(read('tools/i18n/p163-rooms.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 1 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/rooms163.js has its French (' + T.length + ')');
check(!/Math\.random|localStorage/.test(src), 'rooms163 uses no random numbers and saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 163; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ROOMS163 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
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
      for (const id of Object.keys(ROOMS163.H)) {
        const m = go(id, 12); if (!m) { o.rooms[id] = 'not loaded'; continue; } run(0.5);
        const W = m._r162w || [], R = LIVED160.ROOMS[id];
        const v = { verts: m._l160 ? m._l160.stat.length / 12 : 0, win: W.length, black: W.filter((w) => w.black).length, lit: W.filter((w) => w.light && w.light.lightCol.reduce((a, b) => a + b, 0) > 60).length, means: W.filter((w) => w.why === 'means').length };
        if (R.shape) { const g = R6.geom(m), f = R6.profile(R, g); let under = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (LIVED160.U.freeAt(m, x + 0.5, y + 0.5)) { const [a, b] = g.ab(x + 0.5, y + 0.5); if (m.ceilH[y * m.w + x] < f(a, b) + 0.02) under++; } v.under = under; }
        o.rooms[id] = v;
      }
      // the hanging house by day
      const h = go('p149_home_a', 12); run(60);
      const sit = LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit');
      o.home = { sit: sit.length, work: sit.filter((e) => e._l160p.place.role && e._l160p.place.role.item === 'mending').length, cups: sit.filter((e) => e._l160p.place.table).length, standing: h.entities.filter((e) => e && e.kind === 'npc' && e.id === 'p149_umbral' && !e._l160p).length };
      GFX.lived160 = false; if (GFX.changed) GFX.changed(); const h2 = go('p149_home_a', 12);
      o.off = { dressed: !!h2._l160, standing: h2.entities.filter((e) => e && e.kind === 'npc' && e.id === 'p149_umbral').length };
      GFX.lived160 = true; if (GFX.changed) GFX.changed();
      o.flags = Object.keys(G.flags).filter((k) => /r16[23]|p16[23]/.test(k));
      return o;
    });
    console.log(JSON.stringify(r, null, 1).slice(0, 2500));
    const R = r.rooms, umbral = ['p149_home_a', 'p149_hold_a', 'p151_berth', 'p97_gutted'];
    check(Object.values(R).every((v) => v !== 'not loaded' && v.verts > 300), 'every room dressed');
    check(umbral.every((id) => R[id].lit === 0 && R[id].means === 0 && R[id].black === R[id].win), 'the Umbral Tiers: every window painted black, no light through it, none cut (' + umbral.map((id) => id + ' ' + R[id].win + '/' + R[id].black).join(', ') + ')');
    check(R.p96_school.lit === 0 && R.p96_school.black >= 2, 'the Basilica school\'s lancets are black glass: nothing comes through');
    check(R.p96_cell.win >= 1 && R.p96_cell.lit >= 1, 'the Vigil\'s one small window lets the day in');
    check(['p95_house', 'p96_school', 'p96_cell'].every((id) => R[id].under === 0), 'the stone vaults stay under the cells\' ceiling');
    check(r.home.sit >= 2 && r.home.work === 1 && r.home.cups >= 1, 'the hanging house\'s family sit to the table, a cup each, and one to the frame for black cloth (' + JSON.stringify(r.home) + ')');
    check(r.home.standing >= 1 && r.off.standing >= 5 && !r.off.dressed, 'the others of Phase 149 stay; with the switch off, the house as Phase 149 built it');
    check(r.flags.length === 0, 'no flags');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
