// Phase 157: a second look at Port Cantabile, Oakhaven, Whisper-Grove and Stillwater (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/people157.test.js
// Static: every line has French; no random numbers. Browser: the Boar a third full in the evening (Book One, MS 1382) and
// back to its regulars by day; Oakhaven's lamplighters at dusk (MS 412) and nowhere else in the day; both gone with the
// Greening; Port Cantabile's Mole, the Lantern Yard's trade and the Salt Stair by day (Book Two, Part One), two pairs
// talking low at night; Stillwater's dock hands by day and smugglers by night (Vol II); Whisper-Grove untouched; all
// standing on open ground; the crowds' switch turns them off; nothing saved; built maps untouched; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/people157.js');
const fr = new Map(read('tools/i18n/p157-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length > 30 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/people157.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'people157 uses no random numbers');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people1|life60|life64/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 157; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PEOPLE157 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Town Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, flags = JSON.stringify(G.flags), Q = PEOPLE148, X = PEOPLE157.TX;
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      // (Phase 160 seats these people: this suite tests the standing ones it put there, so the rooms are as built)
      if (typeof LIVED160 !== 'undefined') GFX.lived160 = false;
      const go = (id, h) => { G.tod = h / 24; const m = G.maps[id]; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; update(0.2); Q.settle(); update(0.2); return m; };
      const mine = (m, re) => m.entities.filter((e) => e && e.kind === 'npc' && re.test(e.id || ''));
      const vis = (l) => l.filter((e) => !e.hidden);
      const saysFrom = (e, pools) => { if (!e) return false; const s = Q.lineFor(e); return pools.some((p) => p.some((l) => s.indexOf(l) === 0)); };
      const built = buildAllMaps(); o.untouched = ['tavern', 'oakhaven', 'cantabile_harbour', 'flume_landing', 'whispergrove'].every((id) => !built[id].entities.some((e) => e && /^p157_/.test(e.id || '')));
      const blockedCount = (m, l) => l.filter((e) => m.isBlocked(e.x | 0, e.y | 0)).length;
      // the Boar
      let m = go('tavern', 11); o.boar = { day: vis(mine(m, /^p157_drinker$/)).length };
      m = go('tavern', 18); const bo = vis(mine(m, /^p157_drinker$/)); o.boar.evening = bo.length; o.boar.all = m.entities.filter((e) => e && e.kind === 'npc' && !e.hidden).length; o.boar.talk = saysFrom(bo[0], [X.boar]); o.boar.blocked = blockedCount(m, bo);
      // the lamplighters
      m = go('oakhaven', 11); o.lamp = { day: vis(mine(m, /^p157_lamp$/)).length };
      m = go('oakhaven', 20); const lp = vis(mine(m, /^p157_lamp$/)); o.lamp.dusk = lp.length; o.lamp.talk = saysFrom(lp[0], [X.lamp]);
      m = go('oakhaven', 23); o.lamp.late = vis(mine(m, /^p157_lamp$/)).length;
      G.flags.greening = true; m = go('oakhaven', 20); o.lamp.gone = vis(mine(m, /^p157_/)).length; m = go('tavern', 18); o.boar.gone = vis(mine(m, /^p157_/)).length; delete G.flags.greening;
      // Port Cantabile
      m = go('cantabile_harbour', 11); const hb = vis(mine(m, /^p157_/));
      o.harbour = { day: hb.length, mole: hb.filter((e) => e.id === 'p157_mole').length, shot: hb.filter((e) => e.id === 'p157_shot').length, sheet: hb.filter((e) => e.id === 'p157_sheet').length,
        stair: hb.filter((e) => e.id === 'p157_stair').length, blocked: blockedCount(m, hb), talk: saysFrom(hb.find((e) => e.id === 'p157_shot'), [X.shot]) && saysFrom(hb.find((e) => e.id === 'p157_sheet'), [X.sheet]) };
      m = go('cantabile_harbour', 23); const hn = vis(mine(m, /^p157_/)); o.harbour.night = hn.length; o.harbour.nightTalk = saysFrom(hn[0], [X.yardNight]);
      // Stillwater Landing
      m = go('flume_landing', 11); const sd = vis(mine(m, /^p157_/)); o.landing = { day: sd.length, smug: sd.filter((e) => e.id === 'p157_smuggler').length, blocked: blockedCount(m, sd), talk: saysFrom(sd[0], [X.dock]) };
      m = go('flume_landing', 23); const sn = vis(mine(m, /^p157_/)); o.landing.night = sn.length; o.landing.nightSmug = sn.filter((e) => e.id === 'p157_smuggler').length; o.landing.nightTalk = saysFrom(sn[0], [X.smugglers]);
      // Whisper-Grove untouched
      m = go('whispergrove', 11); o.grove = mine(m, /^p157_/).length;
      // the switch
      Q.setOn(false); m = go('cantabile_harbour', 11); o.off = vis(mine(m, /^p157_/)).length; Q.setOn(true);
      const snap = snapshotGame(); o.saved = JSON.stringify(snap.maps || {}).includes('p157_');
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.untouched, 'built maps are untouched by the new people');
    check(r.boar.evening === 9 && r.boar.day === 0 && r.boar.all >= 15 && r.boar.talk && r.boar.blocked === 0, 'the Boar is a third full in the evening, carters, quarrymen, old men and the dye-works table, and back to its regulars by day (' + JSON.stringify(r.boar) + ')');
    check(r.lamp.dusk === 2 && r.lamp.day === 0 && r.lamp.late === 0 && r.lamp.talk, 'two lamplighters walk the hush-lamps at dusk, and nobody else is doing it at noon or midnight (' + JSON.stringify(r.lamp) + ')');
    check(r.lamp.gone === 0 && r.boar.gone === 0, 'after the Greening, neither the Boar\'s evening nor the lamplighters are there');
    check(r.harbour.mole >= 6 && r.harbour.shot === 1 && r.harbour.sheet === 1 && r.harbour.stair >= 6 && r.harbour.blocked === 0 && r.harbour.talk, 'Port Cantabile by day: the Mole\'s crowd, the glass-shot seller and the broadsheet, the Salt Stair\'s landings and flights (' + JSON.stringify(r.harbour) + ')');
    check(r.harbour.night === 4 && r.harbour.nightTalk, 'at night, two pairs talking low on the Yard and the third landing');
    check(r.landing.day >= 5 && r.landing.smug === 0 && r.landing.blocked === 0 && r.landing.talk && r.landing.night === 4 && r.landing.nightSmug === 4 && r.landing.nightTalk, 'Stillwater: dock hands, a broadsheet read aloud and a man after a berth by day; smugglers by night (' + JSON.stringify(r.landing) + ')');
    check(r.grove === 0, 'Whisper-Grove is left as it is');
    check(r.off === 0, 'the crowds\' switch turns them off');
    check(!r.saved, 'nobody of this is saved');
    check(errors.length === 0, 'no page errors or warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
