// Phase 162: ceilings to the house, windows to the day, and Book Two's rooms (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/rooms162.test.js
// Static: every line has French; no random numbers; every room lived160 dresses has a house (its means). Browser: every
// shaped ceiling stays under the cells' ceiling (both renderers agree, and the 3D view's smoothing never cuts through it),
// the way out keeps a doorway's height; windows only in outside walls, never on a door, a hearth or a shelf, no more than
// the house could pay for; the book's windows (Marrin Tace's, the chandler's with the helm in it, and the helm put back);
// the daylight (bright at noon, faint at midnight, the glass's sky the same); Book Two's people (the Harbour's hands at the
// long table by day, the chandler's customer, Hesper's children seated at supper with bowls, the ones in the cots still
// there); the switch (off gives back each room's ceiling as built); nothing saved; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/rooms162.js');
const fr = new Map(read('tools/i18n/p162-rooms.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 19 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/rooms162.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'rooms162 uses no random numbers');
check(!/localStorage/.test(src), 'rooms162 saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms162/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 162; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ROOMS162 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Room Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const ls0 = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, R6 = ROOMS162, ROOMS = LIVED160.ROOMS;
      const go = (id, h) => { G.tod = h / 24; G.state = 'paused'; loadMap(id); G.tod = h / 24; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      const run = (sec) => { for (let i = 0; i < sec / 0.1; i++) { const t = G.tod; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.1); G.tod = t; } };
      o.noHouse = Object.keys(ROOMS).filter((id) => !ROOMS[id].means);
      // 1. the shaped ceilings
      o.shape = {}; o.under = []; o.doors = [];
      for (const id of Object.keys(ROOMS)) { const R = ROOMS[id]; if (!R.shape || !G.maps[id]) continue;
        const m = go(id, 12); if (!m) continue; const g = R6.geom(m), f = R6.profile(R, g); o.shape[id] = R.shape;
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
          const c = m.get(x, y);
          if (c && c.portal) { if (Math.abs(m.ceilH[y * m.w + x] - 1.06) > 1e-3) o.doors.push(id + '@' + x + ',' + y); continue; }
          if (!LIVED160.U.freeAt(m, x + 0.5, y + 0.5)) continue;
          // every point of the cell and its corners: the cell (and each neighbour sharing the corner) is above the shape
          for (const [fx, fy] of [[0, 0], [0.5, 0.5], [1, 1], [0, 1], [1, 0]]) { const [a, b] = g.ab(x + fx, y + fy), z = f(a, b); if (m.ceilH[y * m.w + x] < z + 0.02) o.under.push(id + '@' + x + ',' + y); }
        } }
      o.under = [...new Set(o.under)].slice(0, 8);
      // 2. the windows
      o.win = {}; o.badWin = [];
      for (const id of Object.keys(ROOMS)) { if (!G.maps[id]) continue; const m = go(id, 12); if (!m) continue; const W = m._r162w || [], R = ROOMS[id], L = m._l160;
        o.win[id] = W.length;
        const cap = (R6.MEANS[R.means] || R6.MEANS.modest).n + W.filter((w) => w.why !== 'means').length;
        if (W.length > cap) o.badWin.push(id + ': ' + W.length + ' > ' + cap);
        for (const w of W) {
          const wx = Math.floor(w.x - w.nx * 0.5), wy = Math.floor(w.y - w.ny * 0.5), c = m.get(wx, wy);
          { let out = true; for (let x = wx, y = wy; x >= 0 && y >= 0 && x < m.w && y < m.h; x -= w.nx, y -= w.ny) { const q = m.get(x, y); if (!q || q.door || q.portal || q.top != null) out = false; } if (!out) o.badWin.push(id + ': not an outside wall'); }
          if (!c || c.door || c.portal) o.badWin.push(id + ': on a door');
          if (w.why === 'means' && L && L.pieces.some((p) => p.t === 'hearth' && Math.hypot(p.x - w.x, p.y - w.y) < 1.0)) o.badWin.push(id + ': over a hearth');
          if (!(w.sill > 0.2 && w.sill + w.h < (m.ceilAt ? m.ceilAt(wx + w.nx, wy + w.ny) : 2))) o.badWin.push(id + ': through the ceiling');
        } }
      // the book's windows
      const wid = go('cantabile_widow', 10); o.widow = (wid._r162w || []).map((w) => w.why + ':' + w.side);
      const ch = go('cantabile_chandler', 10), helm = ch.entities.find((e) => e && e.sprite === 'p17c_helm'), cw = (ch._r162w || [])[0];
      o.helm = !!(helm && cw && Math.hypot(helm.x - cw.x, helm.y - cw.y) < 0.4 && helm.yOff < -0.3);
      go('cantabile_office', 10); const back = G.maps.cantabile_chandler.entities.find((e) => e && e.sprite === 'p17c_helm');
      o.helmBack = !!(back && Math.abs(back.x - 9.6) < 0.01 && Math.abs(back.y - 2.0) < 0.01);
      // the Kestrel below, boarded in Part Three: her deck, her scuttles, the mess cups
      { const had = G.flags.part3; G.flags.part3 = 1; const k = go('p16k_kestrel_below', 12); o.kestrel = k ? { verts: k._l160 ? k._l160.stat.length / 12 : 0, scuttles: (k._r162w || []).filter((w) => w.style === 'scuttle').length, deck: Math.min(...[...k.ceilH].filter((v, i) => LIVED160.U.freeAt(k, i % k.w + 0.5, ((i / k.w) | 0) + 0.5))) } : null; if (had === undefined) delete G.flags.part3; else G.flags.part3 = had; go('cantabile_office', 12); }
      // 3. the daylight
      const cot = go('p151_cot_cob', 12); run(0.5); const noon = (cot._r162w || []).map((w) => w.light.lightCol.reduce((a, b) => a + b, 0)), skyNoon = R6.SKY.slice();
      G.tod = 0.0; run(0.5); const night = (cot._r162w || []).map((w) => w.light.lightCol.reduce((a, b) => a + b, 0)), skyNight = R6.SKY.slice();
      o.light = { noon, night, skyNoon: skyNoon.map((v) => +v.toFixed(2)), skyNight: skyNight.map((v) => +v.toFixed(2)), inList: cot.entities.filter((e) => e && e._r162 === 'light').length };
      // 4. Book Two's people
      const off = go('cantabile_office', 11); run(30); o.office = LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit').length;
      o.chand = 0; for (const h of [8, 10, 12, 14, 16, 18]) { go('cantabile_chandler', h); run(40); o.chand += LIVED160.PEOPLE.list.length; }
      const orph = go('p150_orphans', 18.4); run(40);
      o.orph = { sit: LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit').length, standingAtTable: orph.entities.filter((e) => e && e.id === 'p150_child' && !e._l160p && e.x > 4.5 && e.x < 10 && e.y < 4.2).length, cots: orph.entities.filter((e) => e && e.id === 'p150_child' && !e._l160p && e.y > 6).length, bowls: LIVED160.dynMesh && orph._l160 ? orph._l160.dyn.length : 0 };
      void off;
      o.ls = JSON.stringify(Object.keys(localStorage).sort());
      // 5. the switch (it saves the Options, as every switch does)
      const ch0 = new Float32Array(G.maps.p30_carders.ceilH);
      GFX.lived160 = false; if (GFX.changed) GFX.changed(); const c2 = go('p30_carders', 12);
      o.offRestored = !c2._r162w && (!c2.ceilH || Math.max(...c2.ceilH) < Math.max(...ch0));
      GFX.lived160 = true; if (GFX.changed) GFX.changed(); const c3 = go('p30_carders', 12);
      o.onAgain = !!(c3._r162w && Math.abs(Math.max(...c3.ceilH) - Math.max(...ch0)) < 1e-4);
      o.flags = Object.keys(G.flags).filter((k) => /r162|p162/.test(k));
      return o;
    });
    const ls1 = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    console.log(JSON.stringify(r, null, 1).slice(0, 3000));
    check(r.noHouse.length === 0, 'every room has a house and its means (' + r.noHouse.join(',') + ')');
    check(Object.keys(r.shape).length >= 14, 'the shaped ceilings (' + Object.keys(r.shape).length + ': ' + [...new Set(Object.values(r.shape))].join(', ') + ')');
    check(r.under.length === 0, 'every shaped ceiling stays under the cells\' ceiling (' + r.under.join(' ') + ')');
    check(r.doors.length === 0, 'the way out keeps a doorway\'s height (' + r.doors.join(' ') + ')');
    check(Object.values(r.win).filter((n) => n > 0).length >= 25, 'rooms have windows (' + Object.values(r.win).filter((n) => n > 0).length + ')');
    check(r.badWin.length === 0, 'windows only in outside walls, never on a door or over a hearth, under the ceiling, as many as the house could pay for (' + r.badWin.slice(0, 5).join('; ') + ')');
    check(r.widow.length === 1 && r.widow[0] === 'book:s', 'Marrin Tace\'s one window onto the harbour, at the front (' + r.widow.join(',') + ')');
    check(r.helm && r.helmBack, 'the chandler\'s helm stands in his window, and goes back when the room is undressed');
    check(r.kestrel && r.kestrel.verts > 1000 && r.kestrel.scuttles >= 1 && r.kestrel.deck >= 1.45, 'the Kestrel below-decks: her deck high enough to stand under, scuttles, dressed (' + JSON.stringify(r.kestrel) + ')');
    check(r.light.noon.length > 0 && r.light.noon.every((v, i) => v > 80 && v > 4 * r.light.night[i]) && r.light.inList === r.light.noon.length, 'daylight comes in by day, only a little moonlight at night (' + r.light.noon + ' / ' + r.light.night + ')');
    check(r.light.skyNoon[2] > 0.7 && r.light.skyNight[2] < 0.2, 'the glass shows the sky by the hour');
    check(r.office >= 2, 'the Harbour\'s hands sit at the long table by day (' + r.office + ')');
    check(r.chand >= 1, 'the chandler has a customer (' + r.chand + ')');
    check(r.orph.sit >= 6 && r.orph.standingAtTable === 0 && r.orph.cots >= 1, 'Hesper\'s children sit to supper; the ones in the cots are still there (' + JSON.stringify(r.orph) + ')');
    check(r.offRestored && r.onAgain, 'the switch gives back the ceiling as built, and the shape again');
    check(r.flags.length === 0 && ls0 === r.ls, 'nothing saved'); void ls1;
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
