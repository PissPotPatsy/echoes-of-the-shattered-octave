// Phase 152: the long roads, peopled (7 Dec 2026). The owner's rules of 7 Dec: no place left empty; enough housing.
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/roads152.test.js
// Static: the road lines have French; the module keeps to its canon (quiet roads: the hounds come to a voice).
// Browser: on each of the seven stretches (the Greenroot road's three, the Flume road's two, the drove road's two):
// people by day, walking and at a halt; at night only the halt's people, by a small fire, a bedroll for each; nobody
// within eight cells of a hound or a drone; their talk from their own road; at night no talk; nobody saved; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/people148.js');
const fr = new Map(read('tools/i18n/p148-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/people148.js has its French (' + T.length + ')');
check(/Nobody had heard singing on the\s*\/\/\s*Greenroot road in two years/.test(src) && /You keep a fire small on this road/.test(src), 'the roads keep to their canon: quiet, and a small fire');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people148/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 152; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.removeItem('octave.people148.v1'); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PEOPLE148 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Road Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const P = PEOPLE148, o = { maps: {} }, flags = JSON.stringify(G.flags);
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      const ppl = (m) => m.entities.filter((e) => e && e._p148 && !e._p155 && e.kind === 'npc');
      const vis = (m) => ppl(m).filter((e) => !e.hidden).length;
      const built = buildAllMaps(); o.untouched = Object.keys(P.ROADPLAN).every((id) => built[id] && ppl(built[id]).length === 0);
      for (const id of Object.keys(P.ROADPLAN)) {
        const road = P.roadOf(id), [sx, sy] = road[Math.floor(road.length / 2)];
        G.tod = 0.5; loadMap(id, { x: sx, y: sy, dir: 0 }); G.state = 'play'; update(0.016); const m = G.map;
        const all = ppl(m), hounds = m.entities.filter((e) => e && e.kind === 'enemy');
        const d = { day: vis(m), walk: all.filter((e) => e._p148.walk).length, stay: all.filter((e) => e._p148.night === 'stay').length,
          rolls: m.entities.filter((e) => e && !e._p155 && e.sprite === 'p97_bedroll').length, fire: m.entities.some((e) => e && e.sprite === 'campfire' && e._p148),
          nearHound: all.filter((e) => (e._p148.walk ? e._p148.walk.pts : [[e.homeX, e.homeY]]).some(([x, y]) => hounds.some((h) => Math.hypot(h.x - x, h.y - y) < 8))).length };
        const said = P.lineFor(all[0]); d.line = ['road', 'flume', 'drove'].some((k) => P.TX[k].some((l) => said.indexOf(l) === 0));
        G.tod = 0.97; P.settle(); d.night = vis(m); d.nightLine = P.TX.roadNight.indexOf(P.lineFor(all.find((e) => e._p148.night === 'stay') || all[0])) >= 0;
        o.maps[id] = d;
      }
      const snap = snapshotGame(); o.saved = !Object.values(snap.maps).some((sm) => (sm.extra || []).some((x) => /^p15/.test(x.id || '')));
      G.flags = JSON.parse(flags);
      return o;
    });
    const M = Object.entries(r.maps);
    check(r.untouched && M.length === 7, 'built maps are untouched by the people; seven stretches are dressed');
    check(M.every(([, d]) => d.day >= 5 && d.walk >= 3), 'every stretch is travelled by day: ' + M.map(([id, d]) => id + ' ' + d.day + ' (' + d.walk + ' walking)').join(', '));
    check(M.every(([, d]) => d.rolls >= d.stay && (!d.stay || d.fire)), 'whoever stays on the road overnight has a bedroll by a small fire: ' + M.map(([, d]) => d.stay + '/' + d.rolls).join(' '));
    check(M.every(([, d]) => d.night === d.stay && d.night < d.day), 'at night the walkers have gone in, and only the halts are left (' + M.map(([, d]) => d.night).join(' ') + ')');
    check(M.every(([, d]) => d.nearHound === 0), 'nobody stands or walks within eight cells of a hound or a drone' + (M.some(([, d]) => d.nearHound) ? ': ' + M.map(([id, d]) => id + ' ' + d.nearHound).join(', ') : ''));
    check(M.every(([, d]) => d.line && d.nightLine), 'they talk of their own road by day, and not at all at night');
    check(r.saved, 'nobody is saved');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
