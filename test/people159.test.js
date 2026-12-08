// Phase 159: interiors at work, part one: Oakhaven's workplaces (ROADMAP W5; 8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/people159.test.js
// Static: every line has French; no random numbers. Browser: the Greenhall's banners, Legionnaires and petitioners
// (Book One, MS 682 to 684); the baker at his oven (MS 652); two tannery hands; a patient at Rooke's; a customer at the
// chandler's; things on the shelves at Orla Hale's, Lyra's and the Boar; everyone at work by day and gone in the evening
// (the Boar's evening is Phase 157's); nothing on a wall or across a door; all gone with the Greening (the story in order);
// the crowds' switch; nothing saved; built maps untouched; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/people159.js');
const fr = new Map(read('tools/i18n/p159-interiors.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length > 25 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/people159.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'people159 uses no random numbers');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people1/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 159; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PEOPLE159 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Room Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      // (Phase 160 seats these people: this suite tests the standing ones it put there, so the rooms are as built)
      if (typeof LIVED160 !== 'undefined') GFX.lived160 = false;
      const o = {}, flags = JSON.stringify(G.flags), Q = PEOPLE148, X = PEOPLE159.TX;
      const go = (id, h) => { G.tod = h / 24; const m = G.maps[id]; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; update(0.2); Q.settle(); update(0.2); try { closeModal(); hide('#event'); } catch (x) { /* none */ } return m; };
      const mine = (m) => m.entities.filter((e) => e && e.kind === 'npc' && /^p159_/.test(e.id || '') && !e.hidden);
      const things = (m) => m.entities.filter((e) => e && e._p159);
      const saysFrom = (e, pools) => { if (!e) return false; const s = Q.lineFor(e); return pools.some((p) => p.some((l) => s.indexOf(l) === 0)); };
      const built = buildAllMaps(); const ROOMS = ['greenhall', 'p29_bakery', 'tannery', 'surgery', 'p29_chandler', 'orla_house', 'lyra_house', 'tavern'];
      o.untouched = ROOMS.every((id) => !built[id].entities.some((e) => e && (e._p159 || /^p159_/.test(e.id || ''))));
      o.rooms = {};
      for (const id of ROOMS) {
        let m = go(id, 11); const day = mine(m), th = things(m);
        // nothing on a wall, and nothing solid within a step of a door
        const doors = []; m.cells.forEach((c, i) => { if (c && c.portal) doors.push([i % m.w + 0.5, (i / m.w | 0) + 0.5]); });
        const bad = th.concat(day).filter((e) => m.isBlocked(e.x | 0, e.y | 0) || (e.solid && doors.some(([x, y]) => Math.hypot(x - e.x, y - e.y) < 1.4))).length;
        m = go(id, 20.5); const eve = mine(m).length;
        o.rooms[id] = { day: day.length, things: th.length, bad, eve, talk: day.length ? saysFrom(day[0], [X.petition, X.bake, X.tan, X.patientTalk, X.shop]) : null };
      }
      G.flags.greening = true; o.gone = ROOMS.filter((id) => { const m = go(id, 11); return mine(m).length || things(m).length; }); delete G.flags.greening;
      Q.setOn(false); let m = go('greenhall', 11); o.off = mine(m).length; Q.setOn(true);
      const snap = snapshotGame(); o.saved = JSON.stringify(snap.maps || {}).includes('p159_');
      G.flags = JSON.parse(flags);
      return o;
    });
    const R = r.rooms;
    check(r.untouched, 'built maps are untouched');
    check(R.greenhall.day === 3 && R.greenhall.things === 5 && R.greenhall.talk, 'the Greenhall: two banners, two Legionnaires at the door, the petitions, and three petitioners by day (' + JSON.stringify(R.greenhall) + ')');
    check(R.p29_bakery.day === 1 && R.p29_bakery.things === 3 && R.p29_tannery !== null && R.tannery.day === 2 && R.surgery.day === 1 && R.p29_chandler.day === 1, 'the baker at his oven, two tannery hands, a patient at Rooke\'s, a customer at the chandler\'s');
    check(['p29_bakery', 'tannery', 'surgery', 'p29_chandler'].every((id) => R[id].talk), 'each says something of their own work');
    check(R.orla_house.things === 3 && R.lyra_house.things === 2 && R.tavern.things === 2 && R.orla_house.day === 0 && R.lyra_house.day === 0, 'things on the shelves at Orla Hale\'s, Lyra\'s and the Boar, and nobody new in the two houses');
    check(Object.values(R).every((x) => x.bad === 0), 'nothing on a wall, and nothing solid across a door (' + JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v.bad]))) + ')');
    check(['greenhall', 'p29_bakery', 'tannery', 'surgery', 'p29_chandler'].every((id) => R[id].eve === 0), 'the work stops in the evening');
    check(r.gone.length === 0, 'after the Greening, none of it is there (the story in order): ' + JSON.stringify(r.gone));
    check(r.off === 0, 'the crowds\' switch turns them off');
    check(!r.saved, 'nothing of this is saved');
    check(errors.length === 0, 'no page errors or warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
