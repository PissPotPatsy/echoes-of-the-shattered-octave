// Phase 146c: the Willow Walks and the Plaza of the Willows (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/willows146.test.js
// Static: the file, the French, the Canopy over both maps. Browser: the doors (the Court east to the Walks, the Walks on to
// the Plaza, and back; the arch to the Plaza of the Fountains shut); the four canon Hollows with their book lines; the
// maps the same every build and Math.random given back; Sable's census (asked, counted still and quiet, too loud, told);
// the tally, the chalk mark and the crew; bad flags put back; the 3D faces; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const src = read('js/willows146.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/willows146\.js\?v=\d+/g) || []).length === 1 && tag('memories146.js') < tag('willows146.js'), 'index.html loads js/willows146.js once, after memories146');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/willows146.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/willows146.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random\(\)/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random draws, eval, new Function or innerHTML in the module');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p146-willows.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 45 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ' lines)');
const words = (s) => s.replace(/\.\.\.|[—«».,?!"]/g, ' ').split(/\s+/).filter(Boolean).length;
check(words(fr.get('...fetch the other one...')) === 4 && words(fr.get('...mind the step, Wenna, it\'s wet...')) === 6 && words(fr.get('...two loaves and the small one, please...')) === 7, 'the French canon lines keep the census\'s counts: four, six, seven');
const can = read('js/canopy146.js');
check(/p146_walks: 'court', p146_willows: 'court'/.test(can) && /p146_walks: 'canopy', p146_willows: 'canopy'/.test(can), 'the Canopy hangs over the Walks and the Plaza, and its score plays there');

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /willows146/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof WILLOWS146 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Willow Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const W = WILLOWS146, o = {};
      const portal = (m, x, y) => { const c = m.get(x, y); return c && c.door && c.portal ? c.portal.map : null; };
      const wg = G.maps.whispergrove, wk = G.maps[W.WALKS], pz = G.maps[W.PLAZA];
      o.sizes = [wk && wk.w, wk && wk.h, pz && pz.w, pz && pz.h];
      o.doors = [portal(wg, W.GATE[0], W.GATE[1]), portal(wk, 0, W.pathY(1)), portal(wk, wk.w - 1, W.pathY(wk.w - 2)), portal(pz, 0, 17)];
      const arch = pz.get(39, 17); o.arch = !!(arch && arch.door && arch.lockMsg && !arch.portal);
      o.walkable = !wk.isSolidCell(20, W.pathY(20)) && !wk.isSolidCell(40, W.pathY(40));
      const canon = pz.entities.filter((e) => e && e.p146 && W.CANON_LINES[e.p146]);
      o.canon = canon.map((e) => e.p146).sort();
      o.hollows = pz.entities.filter((e) => e && e.sprite === 'hollow').length;
      // the same every build, and Math.random given back as it was
      const sig = (m) => { let h = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); h = (h * 31 + (c ? (c.tex || '').length + (c.door ? 7 : 0) + (c.p146col ? 3 : 0) : 1)) >>> 0; } return h + ':' + m.entities.map((e) => e.kind + Math.round(e.x * 10) + Math.round(e.y * 10)).join(','); };
      const rn = Math.random, maps = buildAllMaps();
      o.same = sig(maps[W.WALKS]) === sig(wk) && sig(maps[W.PLAZA]) === sig(pz);
      o.randBack = Math.random === rn;
      // the census
      const sable = NPCS.sable_wg; o.topicThere = !!(sable && Object.keys(sable.topics).includes(W.TX.topic));
      G.flags.p146_census = 0; G.flags.p146_counted = 0;
      const j0 = G.journal.length;
      o.peek = sable.topics[W.TX.topic] === W.TX.ask && G.flags.p146_census === 0;
      // only asking counts (Phase 196): asked through the dialogue's own askTopic, her answer is the last line of the log
      const askHer = () => { DLG.npc = sable; DLG.log = []; DLG.tone = 'normal'; askTopic(W.TX.topic); const l = DLG.log[DLG.log.length - 1]; return l && l.who === 'them' ? l.t : null; };
      DLG.npc = sable; JSON.stringify(DLG); o.peekOpen = G.flags.p146_census === 0 && G.journal.length === j0;
      o.ask = askHer().startsWith(W.TX.ask) && G.flags.p146_census === 1 && G.journal.length > j0;
      o.remind = askHer().startsWith(W.TX.remind) && G.flags.p146_census === 1;
      DLG.npc = null;
      const said = []; const _m = window.msg; window.msg = function (t) { said.push(t); try { return _m.apply(this, arguments); } catch (e) { return null; } };
      let clock = 1000; const _now = performance.now.bind(performance); performance.now = () => clock;
      loadMap(W.PLAZA, { x: 20.5, y: 10.5, dir: -Math.PI / 2 });
      const stand = (key, noise, secs) => {
        const e = G.map.entities.find((q) => q && q.p146 === key);
        Engine.cam.x = e.x + 1.2; Engine.cam.y = e.y + 0.6; G.vel = { x: 0, y: 0 };
        for (let i = 0; i < secs * 5; i++) { clock += 200; G.noise = noise; W.census(); }
      };
      stand('door', 3, 6); o.loud = { counted: G.flags.p146_counted, said: said.includes(W.TX.tooLoud) };
      stand('door', 0, 2); o.short = G.flags.p146_counted;
      stand('door', 0, 3); o.door = G.flags.p146_counted;
      stand('boy', 0, 6); o.boy = G.flags.p146_counted;
      stand('step', 0, 5); stand('basket', 0, 5);
      o.all = { counted: G.flags.p146_counted, census: G.flags.p146_census, said: said.includes(W.TX.allCounted) && said.includes(W.TX.counted[0]) };
      performance.now = _now;
      const xp0 = G.player.xp, lv0 = G.player.level;
      o.told = askHer().startsWith(W.TX.told) && G.flags.p146_census === 3 && (G.player.xp > xp0 || G.player.level > lv0);
      o.after = askHer().startsWith(W.TX.after) && G.flags.p146_census === 3;
      DLG.npc = null;
      // what you read
      G.flags.p146_tally = 0; said.length = 0;
      W.use({ use: 'p146_tally' }); W.use({ use: 'p146_tally' }); W.use({ use: 'p146_mark' }); W.use({ use: 'p146_crew', crew: 2 });
      o.reads = JSON.stringify(said) === JSON.stringify([W.TX.tally, W.TX.tallyAgain, W.TX.mark, W.TX.crew[2]]) && G.flags.p146_tally === 1 && G.flags.p146_mark === 1;
      o.notMine = W.use({ use: 'something_else' }) === false;
      window.msg = _m;
      G.flags.p146_census = 9; G.flags.p146_counted = -1; G.flags.p146_tally = 'x'; W.sanitize();
      o.clamped = [G.flags.p146_census, G.flags.p146_counted, G.flags.p146_tally];
      // the 3D view: faces for the columns and the house fronts, nothing elsewhere
      const B = { n: 0, vert() { return this.n++; }, quad() {} }, h = { B, MAT: { wall: 0 }, tex: () => 1 };
      o.mesh = [W.tallMesh(wk, h), W.tallMesh(pz, h), W.tallMesh(wg, h)];
      o.cue = [CANOPY146.cueFor('grove', W.WALKS), CANOPY146.cueFor('grove', W.PLAZA)];
      return o;
    });
    check(JSON.stringify(r.sizes) === '[64,22,40,34]', 'the Walks (64 x 22) and the Plaza (40 x 34) are built');
    check(JSON.stringify(r.doors) === '["p146_walks","whispergrove","p146_willows","p146_walks"]', 'the doors: the Court east to the Walks, the Walks back and on, the Plaza back');
    check(r.arch && r.walkable, 'the arch to the Plaza of the Fountains stays shut; the causeway is walkable');
    check(JSON.stringify(r.canon) === '["basket","boy","door","step"]' && r.hollows >= 20, 'the four Hollows of the book stand in the Plaza, among ' + r.hollows + ' Hollows');
    check(r.same && r.randBack, 'the maps come out the same every build, and Math.random is given back');
    check(r.topicThere && r.peek && r.peekOpen, 'Sable has the subject; reading it, in her dialogue or out of it, changes nothing');
    check(r.ask && r.remind, 'asked: the census begins (with a logbook line), and asking again reminds');
    check(r.loud.counted === 0 && r.loud.said, 'too loud: she stops, and nothing is counted');
    check(r.short === 0 && r.door === 1, 'still and quiet for four seconds: the doorway is counted, not before');
    check(r.boy === 1, 'the boy is not one of the three');
    check(r.all.counted === 7 && r.all.census === 2 && r.all.said, 'all three counted: the census is ready to tell');
    check(r.told && r.after, 'told: Sable takes the counts, pays in experience, and the subject settles');
    check(r.reads && r.notMine, 'the tally (then its short line), the chalk mark, the crew; other things left to the game');
    check(JSON.stringify(r.clamped) === '[0,0,0]', 'bad flags are put back to 0');
    check(r.mesh[0] > 50 && r.mesh[1] > 100 && r.mesh[2] === 0, 'the 3D view: the columns and the house fronts get their height (' + r.mesh.join(', ') + ' triangles); the Court nothing');
    check(JSON.stringify(r.cue) === '["canopy","canopy"]', 'the Canopy\'s score on both maps');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
