// Phase 147 (P4.4): inside Battery Six, and the Chaplain's Sermon in a footlocker (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/battery147.test.js
// Static: the file, the French, the words the Watch does not say where glass can hear (as Phases 113 and 114 test).
// Browser: the stair door on the wall-walk at Tower Six and the battery behind it (the book's room: the gun, the
// cylinder, the bellows, the wheel, the dials, a crew of twelve); going up once writes the logbook; the sergeant and the
// woman at the dials talk; at the Refusal the battery is the crews' (walked down, and the stair shut); the footlocker by
// the stripped bunk, the Sermon read (an event, a flag, the logbook once); the maps the same every build, Math.random
// given back; flags put back; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const rev = (s) => s.split('').reverse().join('');
const WORDS = ['flehs', 'egdel', 'teksab', 'deredner', 'wolloh', 'swolloh', 'epor', 'erif'].map(rev);
const FORBIDDEN = new RegExp('\\b(' + WORDS.join('|') + ')\\b', 'i');

// ---------------------------------------------------------------- static
const src = read('js/battery147.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/battery147\.js\?v=\d+/g) || []).length === 1 && tag('cordon146.js') < tag('battery147.js') && tag('refusal114.js') < tag('battery147.js'), 'index.html loads js/battery147.js once, after the Rift\'s modules');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/battery147.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/battery147.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random\(\)/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random draws, eval, new Function or innerHTML in the module');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p147-battery.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 40 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ' lines)');
{ const bad = T.filter((t) => FORBIDDEN.test(t)).concat([...fr.values()].filter((t) => /\b(corniche|panier|creux|corde)\b/i.test(t)));
  check(!bad.length && FORBIDDEN.test('a ' + WORDS[0] + '.'), 'nothing under the lip is named: none of the words the Watch does not say, in English or in French' + (bad.length ? ': ' + bad[0].slice(0, 80) : '')); }
check(/Book Three, Part One, ch\. 3, 1119/.test(src) && /in every footlocker in the garrison/.test(src), 'the module names its canon: the battery room (Book Three) and the Sermon (Vol II)');

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /battery147/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof BATTERY147 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Battery Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const B = BATTERY147, o = {}, wall = G.maps.p100_wall, halls = G.maps.p100_halls, bat = G.maps[B.BATT];
      const kind = (x, y) => wall._p100.kind[(y | 0) * wall.w + (x | 0)];
      // the stair door on the wall-walk at Tower Six, and the way back down to it
      const door = wall.entities.find((e) => e && e._p147 === 'stair');
      const tw = RIFT100.TOWERS.find((t) => t.n === 6);
      o.stair = !!door && door.use === 'p147_up' && kind(B.SPOT.x, B.SPOT.y) === 4 && Math.hypot(door.x - tw.at[0], door.y - tw.at[1]) < 6;
      const back = bat.get(0, 5); o.back = !!(back && back.door && back.portal && back.portal.map === 'p100_wall' && Math.hypot(back.portal.x - B.SPOT.x, back.portal.y - B.SPOT.y) < 0.01);
      // the book's room
      o.size = [bat.w, bat.h, !!bat.bright];
      const uses = bat.entities.filter((e) => e && e.use).map((e) => e.use);
      o.things = ['p147_gun', 'p147_cylinder', 'p147_bellows', 'p147_wheel', 'p147_dials', 'p147_roster', 'p147_hood'].every((u) => uses.includes(u));
      o.crew = bat.entities.filter((e) => e && e.kind === 'npc').length;
      o.named = ['p147_33', 'p147_41'].every((id) => bat.entities.some((e) => e && e.kind === 'npc' && e.id === id));
      // the same every build, and Math.random given back
      const sig = (m) => m.entities.map((e) => (e.sprite || e.id || '') + Math.round(e.x * 100) + ':' + Math.round(e.y * 100)).join(',');
      const rn = Math.random, maps = buildAllMaps();
      o.same = sig(maps[B.BATT]) === sig(bat) && sig(maps.p100_wall).length === sig(wall).length && maps.p100_wall.entities.filter((e) => e._p147).length === 1;
      o.randBack = Math.random === rn;
      // up the stair, by day
      G.flags.p147_up = 0; G.tod = 14 / 24;
      const said = []; const _m = window.msg; window.msg = function (t) { said.push(t); try { return _m.apply(this, arguments); } catch (e) { return null; } };
      loadMap('p100_wall', { x: B.SPOT.x, y: B.SPOT.y, dir: B.SPOT.out + Math.PI });
      const j0 = G.journal.length;
      B.use({ use: 'p147_up' });
      o.up = G.mapId === B.BATT && G.flags.p147_up === 1 && said.includes(B.TX.arrive) && G.journal.length === j0 + 1;
      loadMap('p100_wall', { x: B.SPOT.x, y: B.SPOT.y, dir: 0 }); B.use({ use: 'p147_up' });
      o.upOnce = G.mapId === B.BATT && G.journal.length === j0 + 1;
      o.painted = ['p147_cylinder', 'p147_bellows', 'p147_wheel', 'p147_dials', 'p147_stairdoor'].every((n) => !!Engine.sprites[n]);
      said.length = 0;
      for (const u of ['p147_gun', 'p147_cylinder', 'p147_bellows', 'p147_wheel', 'p147_dials', 'p147_roster', 'p147_hood']) B.use({ use: u });
      o.reads = JSON.stringify(said) === JSON.stringify([B.TX.gun, B.TX.cylinder, B.TX.bellows, B.TX.wheel, B.TX.dials, B.TX.roster, B.TX.hood]);
      o.notMine = B.use({ use: 'p146_tally' }) === false && B.use({ use: 'nothing' }) === false;
      const n33 = NPCS.p147_33, n41 = NPCS.p147_41;
      o.talk = !!n33 && !!n41 && Object.keys(n33.topics).length === 3 && Object.keys(n41.topics).length === 2 && /four and a quarter/i.test(B.TX.wheel) && /put them on again/.test(n41.topics[B.TX.t41cups]);
      // at the Refusal the battery is the crews': walked down to the wall, and from the wall-walk down off the wall
      G.state = 'play'; G.dead = false; G.tod = 5.6 / 24;
      REFUSAL114.tick(0.1); o.walkedDown = G.mapId === 'p100_wall';
      REFUSAL114.tick(0.1); o.offWall = !REFUSAL114.onWallWalk(Engine.cam.x, Engine.cam.y);
      Engine.cam.x = B.SPOT.x; Engine.cam.y = B.SPOT.y; said.length = 0;
      B.use({ use: 'p147_up' }); o.shut = G.mapId === 'p100_wall' && said.includes(REFUSAL114.TX.shut);
      G.tod = 14 / 24;
      // the footlocker and the Sermon
      const bunk = halls.entities.find((e) => e && e._p147 === 'bunk'), locker = halls.entities.find((e) => e && e._p147 === 'locker');
      o.bunk = !!bunk && bunk.label === B.TX.bunk && !bunk.use && !!locker && locker.use === 'p147_sermon' && Math.hypot(locker.x - bunk.x, locker.y - bunk.y) < 2;
      loadMap('p100_halls', { x: bunk.x + 2, y: bunk.y - 1.5, dir: Math.PI });
      G.flags.p147_sermon = 0; const j1 = G.journal.length; said.length = 0;
      B.readSermon();
      const ev = document.getElementById('event-panel'), txt = ev ? ev.textContent : '';
      o.sermon = G.state === 'event' && txt.includes(B.TX.sermonTitle) && txt.includes('ten thousand years') && txt.includes('No he wasn') && G.flags.p147_sermon === 1;
      const btn = ev && ev.querySelector('button'); if (btn) btn.click();
      o.after = said.includes(B.TX.after) && G.journal.length === j1 + 1 && G.state === 'play';
      B.readSermon(); const b2 = document.querySelector('#event-panel button'); if (b2) b2.click();
      o.afterOnce = G.journal.length === j1 + 1;
      window.msg = _m;
      // flags
      G.flags.p147_up = 4; G.flags.p147_sermon = 'x'; B.sanitize(); o.clamped = [G.flags.p147_up, G.flags.p147_sermon];
      return o;
    });
    check(r.stair && r.back, 'a stair door on the wall-walk at Tower Six, and the battery\'s door back down to the same spot');
    check(JSON.stringify(r.size) === '[11,11,true]' && r.things, 'the book\'s room: round, lit from the open east, with the gun, the cylinder, the bellows, the wheel, the dials, the talk-roster and the hood');
    check(r.crew === 12 && r.named, 'a crew of twelve, all of them talking: the sergeant at the breech and the woman at the dials among them');
    check(r.same && r.randBack, 'the maps come out the same every build (one stair door, not two), and Math.random is given back');
    check(r.up && r.upOnce, 'up the stair by day: into the battery, with a logbook line the first time only');
    check(r.painted && r.reads && r.notMine, 'the battery\'s pictures are painted, its things read, and other uses are left to their own modules');
    check(r.talk, 'Sergeant Thirty-Three (three subjects) and Forty-One at the dials (two), the ear-cups put on again, as the book has them');
    check(r.walkedDown && r.offWall && r.shut, 'at the Refusal the battery is the crews\': walked down to the wall and off it, and the stair shut');
    check(r.bunk, 'One-Sixty-Two\'s bunk is stripped (nobody sleeps in it), with his footlocker beside it');
    check(r.sermon && r.after && r.afterOnce, 'the Sermon of the Chaplain read from the footlocker: the event, the flag, the logbook once, and the voice from the next bunk');
    check(JSON.stringify(r.clamped) === '[0,0]', 'bad flags are put back to 0');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
