// Phase 150: the peopled places, part three: Wethercombe and Driftwood Cay, and two houses of several rooms (7 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/village150.test.js
// Static: js/homes150.js loaded after js/homes149.js, no chance, French for every line.
// Browser: Wethercombe at the apple harvest (the orchard, the barn, the yard, the drove-road; nobody near the hounds'
// ground at the pylon), the Bellwether's drinkers; R4's farmhouse with steps down to an apple cellar and back; Driftwood Cay's children out by day and in by night, at the long
// table and their cots; the orphan-house's rooms and the rock cellar; the Low Rings left as the books leave them
// (abandoned); built maps untouched, nothing saved, no random number; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const html = read('index.html'), src = read('js/homes150.js');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/homes150\.js\?v=\d+/g) || []).length === 1 && tag('homes149.js') < tag('homes150.js') && tag('homes150.js') < tag('mast123.js'), 'index.html loads js/homes150.js once, after js/homes149.js and before js/mast123.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/homes150.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/homes150.js');
check(!/Math\.random\(\)/.test(src.replace(/\/\/.*$/gm, '')) && !/\beval\(|new Function|innerHTML/.test(src), 'no Math.random draws, eval, new Function or innerHTML in js/homes150.js');
check(['hBed', 'hBunk', 'hChest', 'hMeal', 'hChurn', 'hMend', 'hWindow'].every((k) => new RegExp('TX\\.' + k + '\\b').test(src)) && /BEARINGS82B\.placePosts\(maps\)/.test(src) && /MOUNTS84\.placeMiles\(maps\)/.test(src), 'the Hursts\' farmhouse is furnished; the Canopy\'s posts and milestones are placed after its maps');
const fr = new Map(read('tools/i18n/p148-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const lines = (f) => [...read(f).matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const T = lines('js/homes150.js').concat(lines('js/people148.js'));
check(T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/homes150.js and js/people148.js has its French (' + T.length + ')');
check(/Hesper's people take in wreck-orphans/.test(src) && /after the game's season and none of it is here/.test(src), 'the module names its canon (Book Two) and keeps the orphan-house\'s later story out');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people148|homes150/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 150; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.removeItem('octave.people148.v1'); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof HOMES150 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Village Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const P = PEOPLE148, H = HOMES150, o = {}, flags = JSON.stringify(G.flags);
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      GFX.lived160 = false;   // (Phases 160 and 162 seat the Bellwether's drinkers and Hesper's children: this suite tests Phase 150's own standing people)
      const ppl = (m) => m.entities.filter((e) => e && e._p148 && e.kind === 'npc');
      const vis = (m) => ppl(m).filter((e) => !e.hidden).length;
      const built = buildAllMaps();
      o.untouched = ppl(built.p22_combe).length === 0 && ppl(built.cantabile_cay).length === 0 && [H.FCELLAR, H.ORPH, H.OCELLAR].every((id) => !!built[id]);
      const enter = (id, x, y, tod) => { G.tod = tod; loadMap(id, { x, y, dir: 0 }); G.state = 'play'; update(0.016); return G.map; };
      // Wethercombe by day
      const c = enter('p22_combe', 34.5, 2.5, 0.5), C = ppl(c);
      o.combe = C.length; o.orchard = C.filter((e) => e.x > 40 && e.x < 54 && e.y > 22 && e.y < 36).length;
      const hounds = c.entities.filter((e) => e && e.kind === 'enemy');
      o.combeBad = C.filter((e) => e.y > 40 || hounds.some((h) => Math.hypot(h.x - e.x, h.y - e.y) < 9) || (!e._p148.walk && c.isBlocked(e.x | 0, e.y | 0))).length;
      { const said = P.lineFor(C[0]); o.combeLine = P.TX.combe.some((l) => said.indexOf(l) === 0); }
      G.tod = 0.97; P.settle(); o.combeNight = vis(c);
      // the Bellwether
      const inn = enter('p22_bellwether', 6.5, 8.4, 0.6); o.inn = ppl(inn).length;
      // the farmhouse (R4's, js/thin29.js) keeps its door and its room; steps down from it to the apple cellar, and back
      const door = c.get(37, 23); o.farmDoor = !!door && door.door && door.portal && door.portal.map === H.R4FARM;
      const f = enter(H.R4FARM, 5.5, 1.5, 0.5);
      o.hurst = f.entities.some((e) => e && e.id === 'p29_hurst');
      const steps = f.entities.find((e) => e && e.use === 'p150_fdown'); o.steps = !!steps && !f.isBlocked(steps.x | 0, steps.y | 0);
      o.farmBase = f.entities.indexOf(steps) < f.baseCount;
      useDeco(steps); o.cellar = G.mapId === H.FCELLAR && vis(G.map) === 1;
      useDeco(G.map.entities.find((e) => e && e.use === 'p150_fup')); o.back = G.mapId === H.R4FARM;
      // Driftwood Cay: out by day, in by night
      const k = enter('cantabile_cay', 20.5, 24.0, 0.5); o.cayDay = vis(k); o.cayKids = ppl(k).filter((e) => e.id === 'p150_child').length;
      { const said = P.lineFor(ppl(k).find((e) => e.id === 'p150_child')); o.cayLine = P.TX.cay.some((l) => said.indexOf(l) === 0); }
      o.hooks = ppl(k).filter((e) => k.entities.some((g) => g && (g._grave || g._hook != null) && Math.hypot(g.x - e.x, g.y - e.y) < 0.7)).length;
      G.tod = 0.97; P.settle(); o.cayNight = vis(k);
      const odoor = k.get(11, 16); o.orphDoor = !!odoor && odoor.door && odoor.portal && odoor.portal.map === H.ORPH;
      const oh = enter(H.ORPH, 1.5, 9.0, 0.97); o.orphNight = vis(oh);
      G.tod = 0.5; P.settle(); o.orphDay = vis(oh);
      o.cots = oh.entities.filter((e) => e && e.sprite === 'bed').length;
      useDeco(oh.entities.find((e) => e && e.use === 'p150_odown')); o.rock = G.mapId === H.OCELLAR;
      useDeco(G.map.entities.find((e) => e && e.use === 'p150_oup')); o.rockBack = G.mapId === H.ORPH;
      // the Low Rings: abandoned, as the books leave them (no dresser)
      o.lowRings = !P.DRESSERS.flume_lowrings;
      const snap = snapshotGame(); o.saved = !Object.values(snap.maps).some((sm) => (sm.extra || []).some((x) => /^p15/.test(x.id || '')));
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.untouched, 'built maps are untouched by the people, and the three new rooms-maps are built');
    check(r.combe >= 18 && r.orchard >= 8 && r.combeBad === 0 && r.combeLine, 'Wethercombe at the apple harvest: ' + r.combe + ' (' + r.orchard + ' in the orchard), none near the hounds\' ground, and their own talk' + (r.combeBad || !r.combeLine ? ' [bad ' + r.combeBad + ', line ' + r.combeLine + ']' : ''));
    check(r.combeNight < r.combe / 2, 'by night Wethercombe is indoors (' + r.combeNight + ' out)');
    check(r.inn >= 5, 'the Bellwether\'s drinkers (' + r.inn + ')');
    check(r.farmDoor && r.hurst && r.steps && r.farmBase, 'the farmhouse keeps R4\'s door and Mother Hurst at the hearth, and has steps down in its corner (one of its own things, saved in place)');
    check(r.cellar && r.back, 'steps down to the apple cellar cut into the chalk, a child sent down for apples, and back up');
    check(r.cayKids >= 9 && r.cayDay >= 9 && r.cayLine && r.hooks === 0, 'Driftwood Cay: Hesper\'s children out on the Cay by day (' + r.cayDay + '), never on the graves\' hooks, and their own talk' + (r.hooks || !r.cayLine ? ' [hooks ' + r.hooks + ', line ' + r.cayLine + ', kids ' + r.cayKids + ']' : ' [kids ' + r.cayKids + ']'));
    check(r.cayNight === 0 && r.orphNight >= 8 && r.orphDay < r.orphNight, 'by night the children are in: at the long table (' + r.orphNight + ' in by night, ' + r.orphDay + ' by day)');
    check(r.orphDoor && r.cots === 9 && r.rock && r.rockBack, 'the orphan-house door opens; nine cots; steps down into the rock cellar and back');
    check(r.lowRings, 'the Low Rings left as the books leave them: abandoned');
    check(r.saved, 'nobody is saved');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
