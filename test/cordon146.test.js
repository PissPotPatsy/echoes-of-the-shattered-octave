// Phase 146d: a Cordon checkpoint, Cordon-Captain Reyes met, his report on the hut's table (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/cordon146.test.js
// Static: the file, the French, the road not under the Canopy's sky. Browser: the doors (the Court south to the road and
// back, the hut in and out, the road south shut); the barrier holds across the road and the brush either side; nothing
// hostile and no hounds; the troopers, the Hollow at the pole; the coats painted; the maps the same every build and
// Math.random given back; meeting Reyes (once, a logbook line); his subjects; the report (read once in full, then short;
// a logbook line; his answer changes); the things you read; bad flags put back; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const src = read('js/cordon146.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/cordon146\.js\?v=\d+/g) || []).length === 1 && tag('willows146.js') < tag('cordon146.js'), 'index.html loads js/cordon146.js once, after willows146');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/cordon146.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/cordon146.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random\(\)/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random draws, eval, new Function or innerHTML in the module');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p146-cordon.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 35 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ' lines)');
check(!/p146_cordon/.test(read('js/canopy146.js')), 'the road runs under the trees: the Canopy\'s sky is not painted over it');
check(/Rotates his troops every three weeks because longer and they stop eating\. Files honest reports\. They are not read\./.test(read('story/World Bibles/Vol II - Gazetteer and Bestiary.md')), 'the canon the place is built on still reads as it did (Vol II)');

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /cordon146/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof CORDON146 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Cordon Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const C = CORDON146, o = {};
      const cell = (m, x, y) => m.get(x, y) || {};
      const wg = G.maps.whispergrove, rd = G.maps[C.ROAD], hut = G.maps[C.HUT];
      o.sizes = [rd && rd.w, rd && rd.h, hut && hut.w, hut && hut.h];
      o.doors = [cell(wg, C.GATE[0], C.GATE[1]).portal, cell(rd, 13, 0).portal, cell(rd, 8, 18).portal, cell(hut, hut.w - 1, 3).portal].map((p) => p && p.map);
      const south = cell(rd, 13, rd.h - 1); o.southShut = !!(south.door && !south.portal && south.lockMsg === C.TX.south);
      o.danger = [rd.danger, hut.danger];
      o.foes = rd.entities.concat(hut.entities).filter((e) => e && e.kind === 'enemy').length;
      o.troopers = rd.entities.filter((e) => e && e.use === 'p146_trooper').map((e) => e.sprite).join(',');
      o.hollow = rd.entities.some((e) => e && e.id === 'hollow' && e.p146c === 'pole' && e.y < C.BAR);
      o.reyesEnt = rd.entities.some((e) => e && e.kind === 'npc' && e.id === 'p146_reyes');
      // the maps are the same every build, and Math.random is given back
      const sig = (m) => { let h = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); h = (h * 31 + (c ? (c.tex || '').length + (c.door ? 7 : 0) : 1)) >>> 0; } return h + ':' + m.entities.map((e) => (e.sprite || '') + Math.round(e.x * 100) + Math.round(e.y * 100)).join(','); };
      const rn = Math.random, maps = buildAllMaps();
      o.same = sig(maps[C.ROAD]) === sig(rd) && sig(maps[C.HUT]) === sig(hut);
      o.randBack = Math.random === rn;
      // on the road
      loadMap(C.ROAD, { x: 13.5, y: 20.5, dir: Math.PI / 2 });
      o.painted = ['p146c_pole', 'p146c_reyes', ...C.TROOPERS.map((t) => t[0])].every((n) => !!Engine.sprites[n]);
      let gap = 0; for (let x = 10.02; x < 16.99; x += 0.04) if (!solidAt(x, C.BAR + 0.5)) gap++;
      o.barGap = gap;
      o.brush = [2, 5, 9, 10, 16, 20, 25].every((x) => G.map.isSolidCell(x, C.BAR));
      // meeting Reyes
      G.flags.p146_reyes = 0; G.flags.p146_report = 0;
      const said = []; const _m = window.msg; window.msg = function (t) { said.push(t); try { return _m.apply(this, arguments); } catch (e) { return null; } };
      const j0 = G.journal.length, reyes = G.ents.find((e) => e && e.id === 'p146_reyes');
      try { talk(reyes); } catch (e) { o.talkErr = e.message; }
      o.met = G.flags.p146_reyes === 1 && G.journal.length === j0 + 1;
      const n = NPCS.p146_reyes;
      o.npc = !!n && n.name === C.TX.reyesName && [C.TX.tCordon, C.TX.tMen, C.TX.tReports, C.TX.tHollows].every((k) => Object.keys(n.topics).includes(k));
      o.men = n.topics[C.TX.tMen] === C.TX.aMen && /stop eating/.test(n.topics[C.TX.tMen]);
      o.reportsBefore = n.topics[C.TX.tReports] === C.TX.aReports;
      try { if (typeof closeDialogue === 'function') closeDialogue(); } catch (e) { /* none */ }
      G.state = 'play';
      try { talk(reyes); } catch (e) { /* none */ }
      o.metOnce = G.journal.length === j0 + 1;
      try { if (typeof closeDialogue === 'function') closeDialogue(); } catch (e) { /* none */ }
      G.state = 'play';
      // the report, on the table in the hut
      const j1 = G.journal.length; said.length = 0;
      C.use({ use: 'p146_report' }); C.use({ use: 'p146_report' });
      const mine = said.filter((t) => !/logbook/i.test(String(t)));
      o.report = mine[0] === C.TX.report && mine[1] === C.TX.reportAgain && G.flags.p146_report === 1 && G.journal.length === j1 + 1;
      o.reportsAfter = n.topics[C.TX.tReports] === C.TX.aReportsRead;
      said.length = 0;
      C.use({ use: 'p146_rota' }); C.use({ use: 'p146_rota' }); C.use({ use: 'p146_mess' }); C.use({ use: 'p146_trooper', trooper: 3 }); C.use({ use: 'p146_copies' }); C.use({ use: 'p146_barrier' });
      o.reads = JSON.stringify(said) === JSON.stringify([C.TX.rota, C.TX.rotaAgain, C.TX.mess, C.TX.trooper[3], C.TX.copies, C.TX.barrier]);
      o.notMine = C.use({ use: 'p146_tally' }) === false && C.use({ use: 'something_else' }) === false;
      window.msg = _m;
      // nothing taken, nothing lost
      o.hp = G.player.hp > 0;
      G.flags.p146_reyes = 7; G.flags.p146_report = 'x'; G.flags.p146_rota = -2; C.sanitize();
      o.clamped = [G.flags.p146_reyes, G.flags.p146_report, G.flags.p146_rota];
      // the hut
      loadMap(C.HUT, { x: hut.w - 1.6, y: 3.5, dir: Math.PI });
      o.hutThings = ['p146_report', 'p146_copies', 'p146_stove'].every((u) => G.map.entities.some((e) => e && e.use === u));
      o.hutCeil = G.map.ceilTextures && G.map.ceilTextures[1] === 'c_boards';
      return o;
    });
    check(JSON.stringify(r.sizes) === '[28,40,7,6]', 'the road (28 x 40) and the guard-hut (7 x 6) are built');
    check(JSON.stringify(r.doors) === '["p146_cordon","whispergrove","p146_hut","p146_cordon"]' && r.southShut, 'the doors: the Court south to the road and back, into the hut and out; the road south shut');
    check(r.barGap === 0 && r.brush, 'the barrier holds all the way across the road, and the brush either side runs to the woods\' edge');
    check(JSON.stringify(r.danger) === '[0,0]' && r.foes === 0, 'nothing hostile: no foes, and no hounds come for noise');
    check(r.troopers === 'p146c_tr_a,p146c_tr_b,p146c_tr_c,p146c_tr_d' && r.hollow && r.reyesEnt, 'four troopers, a Hollow at the pole on the Grove side, and Reyes');
    check(r.painted, 'the troopers\' coats, Reyes\'s and the pole are painted when the road is loaded');
    check(r.same && r.randBack, 'the maps come out the same every build, and Math.random is given back');
    check(r.met && r.metOnce && !r.talkErr, 'meeting Reyes: once, with a logbook line' + (r.talkErr ? ' (' + r.talkErr + ')' : ''));
    check(r.npc && r.men, 'his subjects: the Cordon, his men (three weeks, "they stop eating"), his reports, the Hollows');
    check(r.reportsBefore && r.report && r.reportsAfter, 'the report: read in full once (a logbook line), short after; and his answer about his reports changes');
    check(r.reads && r.notMine, 'the rota (then short), the mess, a trooper, the copies, the barrier; other things left to their own modules');
    check(r.hp && JSON.stringify(r.clamped) === '[0,0,0]', 'nothing lost; bad flags put back to 0');
    check(r.hutThings && r.hutCeil, 'in the hut: the report, the copies, the stove; plain boards overhead');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
