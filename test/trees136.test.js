// The trees grown when a place is first entered, not while the world is built (Phase 136, 4 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4176 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/trees136.test.js
// Holds:
//   1. building the world grows no tree (that was about a tenth of the build on a slow machine);
//   2. a new game's first place has its trees grown before it is shown, and no other place has;
//   3. walking into a place grows its trees before the picture is set (Engine.setMap sees them grown), once;
//   4. the sizes are the ones growing that place's trees in a fresh world gives, tree for tree;
//   5. the switch (GFX.trees83) still puts every tree of a place back as it was;
//   6. a save loaded back (restoreGame) shows the place it was made in with its trees grown.
// test/trees83 keeps the trees themselves (heights, shapes, no crown into a wall).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* */ } });
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });

  // 1. the build grows nothing
  const b = await page.evaluate(() => { const maps = buildAllMaps(); return Object.keys(maps).filter((id) => maps[id]._t83).length; });
  check(b === 0, 'building the world grows no tree (' + b + ' places grown)');

  // 2. a new game
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
  const g = await page.evaluate(() => ({ here: G.mapId, grown: !!(G.map._t83 && G.map._t83.list.length), others: Object.keys(G.maps).filter((id) => id !== G.mapId && G.maps[id]._t83).length }));
  check(g.grown && g.others === 0, 'a new game: ' + g.here + '\'s trees are grown, and no other place\'s (' + g.others + ')');

  // 3 and 4. walking into the beech hanger; its sizes against a fresh world's
  const w = await page.evaluate(() => {
    const ID = 'p22_hanger', m = G.maps[ID]; const before = !!m._t83;
    let atSet = null; const _s = Engine.setMap; Engine.setMap = function (mm) { if (mm === m) atSet = !!(m._t83 && m._t83.applied === TREES83.on()); return _s.apply(this, arguments); };
    try { loadMap(ID); } finally { Engine.setMap = _s; }
    const list = m._t83 ? m._t83.list : [];
    const grown = list.filter((t) => t.k > 1.0001).length, scaled = list.every((t) => Math.abs(t.e.scale - t.s0 * t.k) < 1e-9);
    const fresh = buildAllMaps()[ID]; TREES83.ensure(fresh);
    const same = fresh._t83 && fresh._t83.list.length === list.length && fresh._t83.list.every((t, i) => t.k === list[i].k && JSON.stringify(t.key) === JSON.stringify(list[i].key));
    const k0 = list.map((t) => t.k).join(); loadMap('oakhaven'); loadMap(ID); const again = list.map((t) => t.k).join() === k0 && m._t83.list === list;
    return { before, atSet, n: list.length, grown, scaled, same, again };
  });
  check(!w.before && w.atSet === true, 'the beech hanger\'s trees are grown as it is entered, before its picture is set (before entering: ' + w.before + ')');
  check(w.n > 100 && w.grown > 50 && w.scaled, 'its ' + w.n + ' trees: ' + w.grown + ' grown, each to its size');
  check(w.same, 'the sizes are those growing the place\'s trees in a fresh world gives, tree for tree');
  check(w.again, 'entering again grows nothing anew');

  // 5. the switch
  const s = await page.evaluate(() => {
    const m = G.maps.p22_hanger; GFX.trees83 = false; loadMap('p22_hanger');
    const off = m._t83.list.every((t) => t.e.scale === t.s0 && t.e._t83 === undefined);
    GFX.trees83 = true; loadMap('p22_hanger'); const on = m._t83.list.every((t) => Math.abs(t.e.scale - t.s0 * t.k) < 1e-9);
    return { off, on };
  });
  check(s.off && s.on, 'the switch off puts every tree of the place back as it was, and on grows them again (' + s.off + ', ' + s.on + ')');

  // 6. a save
  const l = await page.evaluate(() => { const snap = snapshotGame(); restoreGame(snap); return { here: G.mapId, grown: !!(G.map._t83 && G.map._t83.list.length && G.map._t83.applied === TREES83.on()) }; });
  check(l.here === 'p22_hanger' && l.grown, 'a save loaded back shows ' + l.here + ' with its trees grown');
  check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails + ' of ' + (fails + passes) : 'ALL ' + passes + ' PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
