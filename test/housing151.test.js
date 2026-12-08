// Phase 151: room for everyone (7 Dec 2026). The owner: "There needs to be enough housing for the amount of people that
// live in each area."
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/housing151.test.js
// Static: js/housing151.js loaded after js/homes150.js, no chance, French for every line.
// Browser: the Talking Halls' door to four more bunk-halls, and bunks enough for the Wall and the Halls by turns; Redoubt
// Zero's two barracks open, bunks enough for the Redoubt; the Anchorage's crews' berth, a hammock for each man; three
// cottages in Wethercombe, with beds for everyone who goes home at night, and the families in them by night; the rooms
// over the Bellwether, the drovers in them by night; the Last Sheaf hidden in the tithe barn; the Cay's carers' two beds;
// every new door goes and comes back; nobody saved; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const html = read('index.html'), src = read('js/housing151.js');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/housing151\.js\?v=\d+/g) || []).length === 1 && tag('homes150.js') < tag('housing151.js') && tag('housing151.js') < tag('mast123.js'), 'index.html loads js/housing151.js once, after js/homes150.js and before js/mast123.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/housing151.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/housing151.js');
check(!/Math\.random\(\)/.test(src.replace(/\/\/.*$/gm, '')) && !/\beval\(|new Function|innerHTML/.test(src), 'no Math.random draws, eval, new Function or innerHTML in js/housing151.js');
const fr = new Map(read('tools/i18n/p151-housing.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 40 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/housing151.js has its French (' + T.length + ')');
check(/barracks\. Line-talk never stops\. New arrivals cannot\s*\/\/\s*sleep for a month/.test(src) && /Last Sheaf only, no new one/.test(src), 'the module names its canon (Vol II, Vol VII (b)) and the ruling of 7 Dec');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people148|housing151|homes150/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 151; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.removeItem('octave.people148.v1'); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof HOUSING151 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Housing Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const P = PEOPLE148, H = HOUSING151, o = {}, flags = JSON.stringify(G.flags);
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      const ppl = (m) => m.entities.filter((e) => e && e._p148 && e.kind === 'npc');
      const vis = (m) => ppl(m).filter((e) => !e.hidden).length;
      const count = (m, re) => m.entities.filter((e) => e && re.test(e.sprite || '')).length;
      const enter = (id, x, y, tod) => { G.tod = tod; loadMap(id, { x, y, dir: 0 }); G.state = 'play'; update(0.016); return G.map; };
      const door = (m, x, y) => { const c = m.get(x, y); return c && c.door && c.portal ? c.portal.map : null; };
      const back = (id) => G.maps[id].cells.some((c) => c && c.door && c.portal && G.maps[c.portal.map]);
      const built = buildAllMaps(), ids = [H.LONG, H.RZN, H.RZS, H.BERTH, H.ROOMS].concat(Object.values(H.COTS));
      o.built = ids.every((id) => !!built[id]);
      { const a = JSON.stringify(ids.map((id) => built[id].entities.map((e) => e.sprite + e.x + e.y))), b = JSON.stringify(ids.map((id) => buildAllMaps()[id].entities.map((e) => e.sprite + e.x + e.y))); o.same = a === b; }
      // the Watch: the Wall and the Halls by day, against every bunk in the Halls and the long halls, slept in by turns (three)
      const wall = enter('p100_wall', 171.5, 106.4, 0.5); const wallDay = ppl(wall).length + wall.entities.filter((e) => e && e.kind === 'npc' && !e._p148).length;
      const halls = enter(H.HALLS, 24.5, 21.4, 0.5); const hallsDay = halls.entities.filter((e) => e && e.kind === 'npc').length;
      o.hallsDoor = door(halls, H.D.halls[0], H.D.halls[1]) === H.LONG;
      const lh = enter(H.LONG, 1.6, 14.5, 0.5);
      o.bunksWatch = count(halls, /^p100_bunk/) + count(lh, /^p100_bunk/); o.watch = wallDay + hallsDay;
      o.longPeople = vis(lh); o.longBack = back(H.LONG);
      // Redoubt Zero: everyone there against its two barracks, by turns
      const rz = enter(H.RZ, 31.5, 61.0, 0.5); const rzPeople = rz.entities.filter((e) => e && e.kind === 'npc').length;
      const tav = enter('p114_taverns', 4.5, 5.5, 0.5); const tavPeople = tav.entities.filter((e) => e && e.kind === 'npc').length;
      o.rzDoors = door(rz, 17, 44) === H.RZN && door(rz, 17, 57) === H.RZS;
      const bn = enter(H.RZN, 8.8, 7.5, 0.5), bs = enter(H.RZS, 8.8, 7.5, 0.5);
      o.bunksRZ = count(bn, /^p100_bunk/) + count(bs, /^p100_bunk/); o.rz = rzPeople + tavPeople; o.rzBack = back(H.RZN) && back(H.RZS);
      // the Anchorage: a hammock for each man on the chains
      const an = enter(H.ANCH, 40.5, 6.6, 0.5); const crew = ppl(an).filter((e) => e.id === 'p149_crew').length;
      o.berthDoor = door(an, H.D.anch[0], H.D.anch[1]) === H.BERTH;
      const be = enter(H.BERTH, 10.0, 4.5, 0.5); o.hammocks = count(be, /^p149_hammock/); o.crew = crew; o.berthBack = back(H.BERTH);
      // Wethercombe: everyone who goes home at night, against the homes in the combe
      const c = enter('p22_combe', 34.5, 2.5, 0.5);
      o.goHome = ppl(c).filter((e) => e._p148.night === 'home' && e.id !== 'p150_drover').length;
      o.stay = ppl(c).filter((e) => e._p148.night === 'stay').length;
      o.cap = ['p151_cot_hay', 'p151_cot_cob', 'p151_cot_yeo', 'p29_farmhouse'].reduce((a, k) => a + H.CAP[k], 0);
      o.cotDoors = Object.keys(H.COTS).every((k) => door(c, H.D.cots[k].door[0], H.D.cots[k].door[1]) === H.COTS[k]);
      o.cotBeds = Object.values(H.COTS).every((id) => count(G.maps[id], /bed$/) >= 2);
      o.cotNight = Object.values(H.COTS).reduce((a, id) => { const m = enter(id, G.maps[id].spawn.x, G.maps[id].spawn.y, 0.97); return a + vis(m); }, 0);
      o.cotDay = Object.values(H.COTS).reduce((a, id) => { const m = enter(id, G.maps[id].spawn.x, G.maps[id].spawn.y, 0.5); return a + vis(m); }, 0);
      o.cotBack = Object.values(H.COTS).every(back);
      if (typeof HORIZON20 !== 'undefined' && HORIZON20.reach) o.reach = HORIZON20.reach(G.maps.p22_combe, 37, 1, 37, 1).stuck === 0; else o.reach = true;
      // the Bellwether's rooms: up the stairs, the drovers in by night, back down
      const inn = enter('p22_bellwether', 6.5, 8.4, 0.97);
      useDeco(inn.entities.find((e) => e && e.use === 'p151_bup')); o.up = G.mapId === H.ROOMS;
      o.roomsNight = vis(G.map); o.roomBeds = count(G.map, /bed$/);
      useDeco(G.map.entities.find((e) => e && e.use === 'p151_bdown')); o.down = G.mapId === 'p22_bellwether';
      // the Last Sheaf, hidden in the tithe barn; the Cay's carers' two beds
      o.sheaf = G.maps.p29_barn.entities.some((e) => e && e.sprite === 'p12_sheaf_fig' && /Last Sheaf/.test(e.label || ''));
      o.carers = G.maps.p150_orphans.entities.filter((e) => e && e.sprite === 'p29_bed').length;
      const snap = snapshotGame(); o.saved = !Object.values(snap.maps).some((sm) => (sm.extra || []).some((x) => /^p15/.test(x.id || '')));
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.built && r.same, 'the eight new maps are built, the same every build');
    check(r.hallsDoor && r.longBack && r.longPeople >= 6, 'a door in the Talking Halls\' west wall to four more bunk-halls, people in them (' + r.longPeople + '), and back');
    check(r.bunksWatch * 3 >= r.watch, 'the Watch sleeps by turns: ' + r.bunksWatch + ' bunks, three to a bunk, for the ' + r.watch + ' on the Wall and in the Halls by day');
    check(r.rzDoors && r.rzBack && r.bunksRZ * 3 >= r.rz, 'Redoubt Zero\'s two barracks open: ' + r.bunksRZ + ' bunks by turns for ' + r.rz);
    check(r.berthDoor && r.berthBack && r.hammocks >= r.crew, 'the crews\' berth: ' + r.hammocks + ' hammocks for ' + r.crew + ' on the chains');
    check(r.cotDoors && r.cotBeds && r.cotBack && r.reach, 'three cottages in the combe, each with its beds, every door there and back, and no ground shut off');
    check(r.cap >= r.goHome, 'everyone in Wethercombe who goes home at night has a bed: ' + r.cap + ' places for ' + r.goHome);
    check(r.cotNight >= 9 && r.cotDay < r.cotNight, 'the families are home by night (' + r.cotNight + '), out by day (' + r.cotDay + ' left in)');
    check(r.up && r.down && r.roomBeds >= 8 && r.roomsNight >= 4, 'stairs up to the Bellwether\'s rooms, ' + r.roomBeds + ' beds, the drovers in them by night, and down');
    check(r.sheaf, 'the Last Sheaf, plaited and hidden behind the bales in the tithe barn');
    check(r.carers >= 2, 'the Cay\'s two carers have two beds');
    check(r.saved, 'nobody is saved');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
