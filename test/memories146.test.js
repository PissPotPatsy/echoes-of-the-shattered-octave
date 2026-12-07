// Phase 146e: the pool's memories (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/memories146.test.js
// Static: the file, no Math.random, the French. Browser: every memory paints; the pool at the Canopy's foot opens the
// water, the line comes, a key closes it and play resumes; the first look writes the logbook; looks never repeat until
// all have been seen, and the bag refills without the last one first; the flags are clamped; reduce motion draws
// without a ripple; a save keeps the seen set; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/memories146.js'), html = read('index.html');
check((html.match(/js\/memories146\.js\?v=\d+/g) || []).length === 1, 'index.html loads js/memories146.js once, with a version');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/memories146.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/memories146.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random (a private stream draws the memory), eval, new Function or innerHTML');
const lines = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'")).concat([...src.matchAll(/^  mem\('[a-z]+', '[a-z]+', (?:'[a-z]+'|null), '((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1].replace(/\\'/g, "'")));
const fr = new Map(read('tools/i18n/p146-memories.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(lines.length >= 63 && lines.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + lines.length + ')');
check(!/\bChristmas|Noël|carol/i.test(src + read('tools/i18n/p146-memories.tsv')), 'no feast the world does not keep');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /memories146|canopy146/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 99; window.__rand = 0; Math.random = () => { window.__rand++; return (s = (s * 16807) % 2147483647) / 2147483647; }; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof MEMORIES146 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Pool Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const a = await page.evaluate(() => {
      const M = MEMORIES146, o = {};
      o.n = M.N; o.painted = 0; for (let i = 0; i < M.N; i++) { const p = M.paint(i); if (p && p.length === M.W * M.H * 4) o.painted++; }
      o.distinct = new Set(Array.from({ length: M.N }, (_, i) => { const p = M.paint(i); let h = 2166136261; for (let k = 0; k < p.length; k++) h = Math.imul(h ^ p[k], 16777619) >>> 0; return h; })).size;
      loadMap(CANOPY146.UNDER, { x: 11.5, y: 21.0, dir: 0 }); G.state = 'play';
      for (const k of M.KEYS) G.flags[k] = 0; G.flags.p146_pool = 0;
      const pool = G.map.entities.find((e) => e.use === 'p146_pool'); const j0 = G.journal.length, r0 = window.__rand;
      useDeco(pool);
      const host = document.getElementById('mem146');
      o.open = { shown: !!host && host.style.display === 'flex', state: G.state, panel: G.openPanel, line: (document.getElementById('mem146-line') || {}).textContent, cv: !!document.getElementById('mem146-cv') };
      o.idx = M.ui.i; o.lineIs = M.M[o.idx].line === o.open.line;
      o.rand = window.__rand - r0;
      return o;
    });
    check(a.n >= 60 && a.painted === a.n && a.distinct === a.n, 'all ' + a.n + ' memories paint, each a different picture');
    check(a.open.shown && a.open.cv && a.open.state === 'panel' && a.open.panel === 'mem146' && a.lineIs, 'using the pool opens the water with a memory and its line');
    check(a.rand === 0, 'the draw takes nothing from Math.random');
    await page.waitForTimeout(2600);
    await page.screenshot({ path: '/tmp/mem146-open.png' });
    await page.keyboard.press('Escape');
    const b = await page.evaluate(() => {
      const M = MEMORIES146, o = {};
      o.closed = document.getElementById('mem146').style.display === 'none' && G.state === 'play' && !G.openPanel;
      o.journal = (G.journal[0] || {}).text || ''; o.looks = G.flags.p146_pool;
      // look until the bag is empty: no repeats, then it refills without the last one first
      const seen = [M.ui.last]; let rep = 0;
      for (let k = 1; k < M.N; k++) { M.look(); if (seen.includes(M.ui.i)) rep++; seen.push(M.ui.i); M.ui.close(); }
      o.all = new Set(seen).size; o.rep = rep; const last = M.ui.last;
      M.look(); o.refillFirst = M.ui.i; o.lastBefore = last; M.ui.close();
      o.looks2 = G.flags.p146_pool;
      // the flags clamp
      G.flags.p146_mem_a = -4; G.flags.p146_mem_b = 1e12; G.flags.p146_pool = 'x'; M.sanitize(); o.clamped = [G.flags.p146_mem_a, G.flags.p146_mem_b, G.flags.p146_pool];
      // reduce motion: no ripple, the same picture at two moments
      GFX.reduceMotion = true; const cv = document.createElement('canvas'); cv.width = M.VW; cv.height = M.VH; M.frameAt(cv, 3, 4.0, null); const p1 = cv.getContext('2d').getImageData(60, 40, 60, 40).data.join(',');
      M.frameAt(cv, 3, 4.0, null); o.rmSame = p1 === cv.getContext('2d').getImageData(60, 40, 60, 40).data.join(','); GFX.reduceMotion = false;
      // a save keeps the seen set
      G.flags.p146_mem_a = 5; G.flags.p146_mem_c = 3; const snap = JSON.parse(JSON.stringify(snapshotGame())); G.flags.p146_mem_a = 0; G.flags.p146_mem_c = 0; restoreGame(snap); o.saved = [G.flags.p146_mem_a, G.flags.p146_mem_c];
      return o;
    });
    check(b.closed, 'Escape steps back from the water: the panel closes and play resumes');
    check(/stranger's morning/.test(b.journal) && b.looks === 1, 'the first look writes the logbook, and the looks are counted');
    check(b.all === a.n && b.rep === 0, 'looking again and again, none repeats until all ' + a.n + ' have been seen');
    check(b.refillFirst !== b.lastBefore && b.looks2 === a.n + 1, 'then the bag fills again, and the last one seen is not the first one shown');
    check(JSON.stringify(b.clamped) === '[0,0,0]', 'bad flags are put back to 0');
    check(b.rmSame, 'reduce motion: the water does not ripple');
    check(JSON.stringify(b.saved) === '[5,3]', 'a save keeps the seen set');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
