// Phase 156: the peopled places, part five (8 Dec 2026). The owner's rule of 7 Dec: no place left empty unless the
// books say so. PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/people156.test.js
// Static: every line has French; no random numbers. Browser: the Deep Woods camp has the Kestrel's twenty-one and her
// nine (Book One, MS 4604) and Pennick, clear of every foe, Hetty and Bettany awake by night and the children asleep;
// the Malting's nine clerks (MS 4904) at their desks by day, gone by night, gone once the alarm rings or the press is
// out; the Cloister left empty (MS 4654); Hollows at their loops in the Moot-house and its gallery, none in the cellar;
// four salvagers on Cross Pool's board by day, none by night; a way across the Watch Downs from stile to hurdle on open
// ground, with Wethercombe's travellers seen on it; the crowds' switch turns them off; nothing saved; built maps untouched.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/people156.js');
const fr = new Map(read('tools/i18n/p156-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length > 40 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/people156.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'people156 uses no random numbers');
check(/twenty-one refugees and nine children/.test(src) && /Nine of them are clerks/.test(src), 'the counts are the book\'s: twenty-one and nine at the camp, nine clerks at the Malting');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people1|life155|life60|lanes85/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 156; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PEOPLE156 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Camp Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, flags = JSON.stringify(G.flags), Q = PEOPLE148, X = PEOPLE156.TX;
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      // (Phase 161 seats the Malting's clerks: this suite tests the standing ones it put there, so the rooms are as built)
      if (typeof LIVED160 !== 'undefined') GFX.lived160 = false;
      const go = (id, h) => { G.tod = h / 24; const m = G.maps[id]; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; update(0.2); Q.settle(); return m; };
      const mine = (m, re) => m.entities.filter((e) => e && e.kind === 'npc' && re.test(e.id || ''));
      const vis = (l) => l.filter((e) => !e.hidden);
      const saysFrom = (e, pools) => { const s = Q.lineFor(e); return pools.some((p) => p.some((l) => s.indexOf(l) === 0)); };
      // built maps are untouched
      const built = buildAllMaps(); o.untouched = ['deepwoods', 'malting', 'lib_moot', 'p31_gallery', 'cloister'].every((id) => !built[id].entities.some((e) => e && (/^p156_/.test(e.id || '') || e._p148)));
      // the Deep Woods camp
      let m = go('deepwoods', 11); const all = mine(m, /^p156_/), foes = m.entities.filter((e) => e && e.kind === 'enemy' && !e.dead);
      const count = (re) => vis(all).filter((e) => re.test(e.id)).length;
      o.camp = { twentyone: count(/^p156_(refugee|dye|hetty|bettany|nell)$/), nine: count(/^p156_child$/), pennick: count(/^p156_pennick$/),
        nearFoe: all.filter((e) => foes.some((f) => Math.hypot(f.x - e.x, f.y - e.y) < 7)).length, blocked: all.filter((e) => m.isBlocked(e.x | 0, e.y | 0)).length,
        talk: saysFrom(all.find((e) => e.id === 'p156_refugee'), [X.camp]) && saysFrom(all.find((e) => e.id === 'p156_hetty'), [X.hetty]) && saysFrom(all.find((e) => e.id === 'p156_child'), [X.child]) };
      m = go('deepwoods', 23); const night = vis(mine(m, /^p156_/));
      o.campNight = { hetty: night.some((e) => e.id === 'p156_hetty'), bettany: night.some((e) => e.id === 'p156_bettany'), kids: night.filter((e) => e.id === 'p156_child').length, awake: night.length,
        rolls: m.entities.filter((e) => e && e._p148 && /bedroll/.test(e.sprite || '')).length, talk: saysFrom(night.find((e) => e.id === 'p156_refugee' || e.id === 'p156_dye') || night[0], [X.campNight, X.hetty, X.bettany, X.pennick]) };
      // the Malting
      m = go('malting', 10); const clerks = vis(mine(m, /^p156_clerk$/)), desks = m.entities.filter((e) => e && e.sprite === 'table' && e.x > 10 && e.x < 19.5 && e.y < 14.5);
      o.malting = { day: clerks.length, atDesks: clerks.filter((c) => desks.some((d) => Math.hypot(d.x - c.x, d.y - c.y) < 1.6) || Math.hypot(c.x - 17.8, c.y - 12.4) < 1.6).length, inHall: clerks.every((c) => c.x > 9.5 && c.x < 19.5 && c.y < 14.6), talk: clerks.length && saysFrom(clerks[0], [X.clerk]) };
      m = go('malting', 23); o.malting.night = vis(mine(m, /^p156_clerk$/)).length;
      m = go('malting', 10); G.flags.malting_alarm = true; update(0.2); o.malting.alarm = mine(m, /^p156_clerk$/).length;
      m = go('malting', 10); o.malting.alarmLoad = mine(m, /^p156_clerk$/).length; delete G.flags.malting_alarm;
      // the Cloister, empty as the book leaves it
      m = go('cloister', 11); o.cloister = m.entities.filter((e) => e && e.kind === 'npc' && !e.hidden).length;
      // the Moot-house
      m = go('lib_moot', 14); const mh = vis(mine(m, /^p156_hollow$/)); o.moot = { hall: mh.length, talk: mh.length && saysFrom(mh[0], [X.moot]), walk: mh.some((e) => e._p148.walk) };
      m = go('p31_gallery', 14); o.moot.gallery = vis(mine(m, /^p156_hollow$/)).length;
      m = go('p31_cellar', 14); o.moot.cellar = m.entities.filter((e) => e && e.kind === 'npc' && !e.hidden).length;
      // Cross Pool
      m = go('p85_crosspool', 10.5); o.pool = { day: m.entities.filter((e) => e && /^p60_cp_salv/.test(e.id || '') && !e.hidden).length };
      m = go('p85_crosspool', 23); o.pool.night = m.entities.filter((e) => e && /^p60_cp_salv/.test(e.id || '') && !e.hidden).length;
      // the Watch Downs: a way from the stile to the hurdle, on open ground, and travellers on it
      const D = G.maps.p20_downs, way = LIFE155.ROUTES.p20_downs(D);
      o.downs = { pts: way ? way.length : 0, open: !!way && way.every(([x, y]) => !D.isBlocked(x | 0, y | 0)) };
      const j = LIFE155.J.find((q) => q.key === 'combe0'); let d = 0; while (!LIFE155.plan(j, d)) d++;
      const seg = LIFE155.plan(j, d).find((s) => s.map === 'p20_downs' && s.pts && !s.camp);
      if (seg) { G.day = d; m = go('p20_downs', (seg.t0 + seg.t1) / 2); o.downs.seen = m.entities.filter((e) => e && e._p155 && e.kind === 'npc').length; }
      // the switch
      Q.setOn(false); m = go('deepwoods', 11); o.off = vis(mine(m, /^p156_/)).length; Q.setOn(true);
      const snap = snapshotGame(); o.saved = JSON.stringify(snap.maps || {}).includes('p156_');
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.untouched, 'built maps are untouched by the new people');
    check(r.camp.twentyone === 21 && r.camp.nine === 9 && r.camp.pennick === 1, 'the Deep Woods camp has the Kestrel\'s twenty-one, her nine, and Pennick (' + JSON.stringify(r.camp) + ')');
    check(r.camp.nearFoe === 0 && r.camp.blocked === 0 && r.camp.talk, 'nobody within seven cells of a foe or in a wall, and each talks of the night they had (' + JSON.stringify(r.camp) + ')');
    check(r.campNight.hetty && r.campNight.bettany && r.campNight.kids === 0 && r.campNight.awake <= 8 && r.campNight.rolls >= 10 && r.campNight.talk, 'by night Hetty and Bettany are awake, the nine asleep in the canvas, the rest under the envelope on bedrolls (' + JSON.stringify(r.campNight) + ')');
    check(r.malting.day === 9 && r.malting.atDesks === 9 && r.malting.inHall && r.malting.talk, 'the Malting\'s nine clerks at their desks in the clerks\' hall by day (' + JSON.stringify(r.malting) + ')');
    check(r.malting.night === 0 && r.malting.alarm === 0 && r.malting.alarmLoad === 0, 'gone by night, gone when the alarm rings, and not there after it');
    check(r.cloister === 0, 'the Cloister is left empty, as the book leaves it');
    check(r.moot.hall === 2 && r.moot.gallery === 1 && r.moot.cellar === 0 && r.moot.talk && r.moot.walk, 'Hollows at their loops in the Moot-house hall and gallery, the cellar left to the barrel (' + JSON.stringify(r.moot) + ')');
    check(r.pool.day === 4 && r.pool.night === 0, 'four salvagers on Cross Pool\'s board by day, none by night (' + JSON.stringify(r.pool) + ')');
    check(r.downs.pts >= 8 && r.downs.open && r.downs.seen >= 1, 'a way across the Watch Downs from stile to hurdle on open ground, with Wethercombe\'s travellers on it (' + JSON.stringify(r.downs) + ')');
    check(r.off === 0, 'the crowds\' switch turns them off');
    check(!r.saved, 'nobody of this is saved');
    check(errors.length === 0, 'no page errors or warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
