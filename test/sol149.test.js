// Phase 149: the peopled places, Sol-Luminary (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/sol149.test.js
// Static: js/homes149.js is loaded after js/people148.js, no chance, every line in French.
// Browser: the Umbral Tiers peopled as Book Two has them (out by night, fewer by day; nobody in the Bleach, on the keeper's
// square or near the hounds; nobody under a lamp), the hammocks under the walkways full by day and mostly empty by night,
// the shutters open a crack, the hush-lamps; the Tiers whisper by day and do not speak at night; the Anchorage's crews at
// the top of the frame and by the landing's lamp; the White Mile's shelf by night only; the Vells' hanging house: its door
// on the first ladders, its five rooms off a hallway with their doors, the hold under it by the ladder and back, the family;
// a built map untouched, nothing saved, no random number; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const html = read('index.html'), src = read('js/homes149.js');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/homes149\.js\?v=\d+/g) || []).length === 1 && tag('people148.js') < tag('homes149.js') && tag('homes149.js') < tag('mast123.js'), 'index.html loads js/homes149.js once, after js/people148.js and before js/mast123.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/homes149.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/homes149.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random\(\)/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random draws, eval, new Function or innerHTML in js/homes149.js (Math.random is only held and given back)');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p148-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 20 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of the hanging house has its French (' + T.length + ')');
check(/Book Two, Part Two, ch\. 9 and 10/.test(src) && /black-painted\s+window/.test(src), 'the module names its canon (Book Two, the gutted house\'s black walls and black-painted window)');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people148|homes149/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 149; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.removeItem('octave.people148.v1'); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof HOMES149 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Tiers Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const P = PEOPLE148, Hm = HOMES149, o = {}, flags = JSON.stringify(G.flags);
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      const ppl = (m) => m.entities.filter((e) => e && e._p148 && e.kind === 'npc');
      // a built map is untouched; people come at the door
      const built = buildAllMaps();
      o.untouched = ppl(built.p92_tiers).length === 0 && !!built[Hm.HOME] && !!built[Hm.HOLD];
      // the Tiers by day
      G.tod = 0.4; loadMap('p92_tiers', { x: 80.5, y: 212.5, dir: -Math.PI / 2 }); G.state = 'play'; update(0.016);
      const t = G.maps.p92_tiers, d = t._p92, kind = (x, y) => d.kind[(y | 0) * t.w + (x | 0)];
      const Tp = ppl(t); o.tiers = Tp.length; o.day = Tp.filter((e) => !e.hidden).length;
      const foes = t.entities.filter((e) => e && e.kind === 'enemy');
      o.badPlace = Tp.filter((e) => d.bleach[(e.y | 0) * t.w + (e.x | 0)] || e.y < 80 || foes.some((f) => Math.hypot(f.x - e.x, f.y - e.y) < 8.5) || (!e._p148.walk && t.isBlocked(e.x | 0, e.y | 0)) || (!e._p148.walk && kind(e.x, e.y) !== 1 && kind(e.x, e.y) !== 5)).length;
      o.underLamp = Tp.filter((e) => !e._p148.walk && t.entities.some((l) => l && l.kind === 'deco' && (l.glow || 0) > 0.2 && !l._p148 && Math.hypot(l.x - e.x, l.y - e.y) < 1.3)).length;
      o.fathers = Tp.filter((e) => e.sprite === 'p149_father').length; o.children = Tp.filter((e) => /p149_child/.test(e.sprite)).length;
      const Hk = t.entities.filter((e) => e && e._p148 && e._p148.set === 'hammock');
      o.hammocks = Hk.length; o.hammocksOverDrop = Hk.every((e) => kind(e.x, e.y) === 0); o.fullByDay = Hk.every((e) => e.sprite !== 'p149_hammock0');
      o.cracks = t.entities.filter((e) => e && /^p149_crack/.test(e.sprite || '')).length;
      o.lamps = t.entities.filter((e) => e && e._p148 && e.sprite === 'p96c_hushlamp').length;
      const one = Tp.find((e) => !e.hidden && !e._p148.walk);
      o.dayLine = /^Barely a breath/.test(P.lineFor(one));
      // by night: out and about, the hammocks mostly empty, and nobody speaks
      G.tod = 0.95; P.settle();
      o.night = Tp.filter((e) => !e.hidden).length;
      o.emptyByNight = Hk.filter((e) => e.sprite === 'p149_hammock0').length;
      o.nightLine = P.TX.tiersNight.includes(P.lineFor(one));
      // the Vells' door on the first ladders, the house and the hold
      const door = t._p149door, cell = door && t.get(door.i, door.j);
      o.door = !!cell && !!cell.door && !!cell.portal && cell.portal.map === Hm.HOME && Math.hypot(door.i - 95, door.j - 196) < 15 && kind(door.out[0], door.out[1]) === 1;
      // the family is met awake: "The Tiers slept in the morning; they lived at night" (Book Two, Part Two, l.2911), and since
      // Phase 176 the house keeps those hours (eat from eleven to eleven); the game follows the book (the owner, 28 Oct).
      // Phase 149 met them at 0.4, in the morning, before the house had the book's hours (Phase 185)
      G.tod = 0.6;
      loadMap(Hm.HOME, { x: Hm.SPOT.in[0], y: Hm.SPOT.in[1], dir: -Math.PI / 2 }); G.state = 'play'; update(0.016);
      const h = G.map;
      o.rooms = Object.values(Hm.ROOMS).every((rr) => { for (let j = rr[1]; j <= rr[3]; j++) for (let i = rr[0]; i <= rr[2]; i++) if (h.isBlocked(i, j)) return false; return true; });
      o.doors = Object.entries(Hm.DOORS).every(([k, [i, j]]) => { const c = h.get(i, j); return c && c.door && (k !== 'out' || (c.portal && c.portal.map === 'p92_tiers' && Math.hypot(c.portal.x - door.out[0], c.portal.y - door.out[1]) < 0.01)); });
      o.family = ppl(h).filter((e) => !e.hidden).length;
      o.homeLine = P.TX.home.includes(P.lineFor(ppl(h)[0]));
      const ladder = h.entities.find((e) => e && e.use === 'p149_down');
      useDeco(ladder); o.down = G.mapId === Hm.HOLD && ppl(G.map).length === 1 && P.lineFor(ppl(G.map)[0]) === P.TX.hold;
      const up = G.map.entities.find((e) => e && e.use === 'p149_up');
      useDeco(up); o.up = G.mapId === Hm.HOME;
      // the Anchorage's crews; the White Mile's shelf by night
      loadMap('p94_anchorage', { x: ANCHORAGE94.P.arrive[0], y: ANCHORAGE94.P.arrive[1], dir: Math.PI / 2 }); G.state = 'play'; update(0.016);
      const A = ppl(G.map); o.crew = A.length; o.crewTop = A.every((e) => e.y < 30 || Math.hypot(e.x - ANCHORAGE94.P.lamp2[0], e.y - ANCHORAGE94.P.lamp2[1]) < 5);
      { const said = P.lineFor(A[0]); o.crewLine = P.TX.chains.some((l) => said.indexOf(l) === 0); }
      loadMap('p97_mile', { x: WHITEMILE97.P.arrive[0], y: WHITEMILE97.P.arrive[1], dir: 0 }); G.state = 'play'; G.tod = 0.4; P.settle();
      const M = ppl(G.map); o.mileDay = M.filter((e) => !e.hidden).length; G.tod = 0.1; P.settle(); o.mileNight = M.filter((e) => !e.hidden).length;
      // nothing saved
      const snap = snapshotGame();
      o.saved = !Object.values(snap.maps).some((sm) => (sm.extra || []).some((x) => /^p14[89]/.test(x.id || '')));
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.untouched, 'a built map is untouched (the people come at the door), and the hanging house and its hold are built');
    check(r.tiers >= 120 && r.day >= 40 && r.night > r.day * 1.5, 'the Umbral Tiers peopled: ' + r.tiers + ', ' + r.day + ' about by day and ' + r.night + ' by night ("The Tiers slept in the morning; they lived at night")');
    check(r.badPlace === 0 && r.underLamp === 0, 'nobody in the Bleach, above the hounds\' ground, near a hound or off the walkways, and nobody under a lamp (' + r.badPlace + ', ' + r.underLamp + ')');
    check(r.fathers >= 3 && r.children >= 8, 'fathers with a child on the chest (' + r.fathers + '), and children (' + r.children + ')');
    check(r.hammocks >= 30 && r.hammocksOverDrop && r.fullByDay && r.emptyByNight >= r.hammocks / 2, 'hammocks slung under the walkways over the drop (' + r.hammocks + '), full by day, ' + r.emptyByNight + ' of them empty by night');
    check(r.cracks >= 200 && r.lamps >= 10, 'shutters open a crack (' + r.cracks + ') and hush-lamps on their hooks (' + r.lamps + ')');
    check(r.dayLine && r.nightLine, 'the Tiers whisper by day, and do not speak at night');
    check(r.door && r.rooms && r.doors, 'the Vells\' door by the first ladders, and the house behind it: a hallway, four rooms, a door to each, the way out back to the walkway');
    check(r.family >= 3 && r.homeLine && r.down && r.up, 'the family at home (' + r.family + ' in the afternoon), their lines, and the ladder down to the hold, the boy at the jars, and back up');
    check(r.crew >= 8 && r.crewTop && r.crewLine, 'the Anchorage\'s chain-crews (' + r.crew + ') at the top of the frame and by the landing\'s lamp, with their own talk');
    check(r.mileDay === 0 && r.mileNight === 3, 'the White Mile\'s shelf: scavengers by night only (' + r.mileDay + ' by day, ' + r.mileNight + ' by night)');
    check(r.saved, 'nobody is saved');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
