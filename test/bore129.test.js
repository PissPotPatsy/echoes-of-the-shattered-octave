// Phase 129, the Carrow Bore hung (js/bore129.js). Run:
//   PREVIEW_URL=http://127.0.0.1:4238 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/bore129.test.js
// The owner, 30 Nov 2026: the Bore made to loom, and "each ceiling doesn't just have to be at character height".
// Book One (full manuscript): "a chamber the size of the Chapel of the Pure Note ... rising out of the dark below and away
// into the dark above" (l. 1771); "The Carrow Bore hung in the middle of it on its chains. Its head was buried in the Root to
// the collar ... where it went in, the Root bled. Green-gold glass welled out of the wound" (l. 1775); "a machine the size of
// a barn" (l. 2970); "a drum of brass and glass on the bore's collar" (l. 1817).
// Its own switch, GFX.boreHung: off in the Original preset, and off is the Root-vault exactly as it was.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4238';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

async function game(browser, block) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  if (block) await page.route(/js\/bore129\.js/, (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 240000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
  return page;
}
// the Root-vault as data: its roof, every cell's texture and top, and every thing in it
const DATA = () => {
  const m = G.maps.rootvault;
  return JSON.stringify({ ceilZ: m.ceilZ == null ? null : m.ceilZ, cells: m.cells.map((c) => c ? [c.tex, c.top == null ? null : c.top] : 0),
    ents: m.entities.slice(0, m.baseCount || m.entities.length).filter((e) => e && e.kind === 'deco').map((e) => [e.sprite, e.x, e.y, e.scale == null ? null : e.scale, e.radius == null ? null : e.radius, !!e.solid, e.use || '', e.label || '', e.glow == null ? null : e.glow]) });
};

(async () => {
  const src = (() => { try { return fs.readFileSync(path.join(ROOT, 'js', 'bore129.js'), 'utf8'); } catch (e) { return ''; } })();
  check(!!src, 'js/bore129.js exists');
  check(!!src && !/Math\.random/.test(src.split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n')), 'nothing in it is decided by chance (no Math.random in the source)');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([a-z0-9_-]+)\.js/g)].map((m) => m[1]);
  check(tags.includes('bore129') && tags[tags.length - 1] === 'mast123', 'index.html loads js/bore129.js, and js/mast123.js is still the last script');

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await game(browser, false);
  const r = await page.evaluate((DATAsrc) => {
    const DATA = eval('(' + DATAsrc + ')');
    const out = { api: typeof BORE129 !== 'undefined' };
    if (!out.api) return out;
    try { closeModal(); hide('#event'); } catch (e) { /* none */ }
    out.inFX = GFX.FX.includes('boreHung'); out.per = {};
    for (const p of ['original', 'low', 'medium', 'high', 'ultra']) { PRESETS.apply(p); out.per[p] = !!GFX.boreHung; }
    PRESETS.apply('high');
    loadMap('rootvault', {}); G.state = 'play';
    const m = G.map, bore = G.ents.find((e) => e && e.use === 'bore'), cs = m.casingRoom, sp = Engine.sprites[bore.sprite];
    out.ceilZ = m.ceilZ; out.CEIL = BORE129.CEIL; out.sprite = bore.sprite; out.scale = bore.scale; out.hs = sp && sp.hs; out.w = sp && sp.w; out.h = sp && sp.h;
    out.centre = Math.hypot(bore.x - (cs.cx + 0.5), bore.y - (cs.cy + 0.5)); out.solid = !!bore.solid; out.radius = bore.radius; out.label = bore.label;
    out.wall00 = m.cells[0] && m.cells[0].top;
    if (sp) {
      const px = (x, y) => sp.data[y * sp.w + x] >>> 0, A = (v) => v >>> 24, G_ = BORE129.GEOM;
      out.geom = G_;
      // row 0 (the roof): chains only, so most of it is clear and a few columns are iron
      let top = 0; for (let x = 0; x < sp.w; x++) if (A(px(x, 0)) > 200) top++;
      out.topFrac = top / sp.w; out.topCols = top;
      // every row of the chain run has iron in it: nothing floats
      let gaps = 0; for (let y = 0; y < G_.chain; y++) { let n = 0; for (let x = 0; x < sp.w; x++) if (A(px(x, y)) > 200) n++; if (!n) gaps++; }
      out.gaps = gaps;
      // the foot: green-gold glass, and it glows
      let glass = 0, lit = 0, foot = 0;
      for (let y = sp.h - G_.wound; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const v = px(x, y); if (A(v) < 200) continue; foot++; const R = v & 255, Gc = (v >> 8) & 255, B = (v >> 16) & 255; if (Gc > R + 20 && Gc > B + 40) { glass++; if (sp.emit && sp.emit[y * sp.w + x]) lit++; } }
      out.glass = glass; out.foot = foot; out.lit = lit;
      out.bodyStoreys = G_.body / sp.h * bore.scale * (sp.hs || 1); out.wide = sp.w / sp.h * bore.scale * (sp.hs || 1);
      out.screwRows = G_.srcH - G_.cut;   // rows of the old painting's screw that are not drawn: the head is in the Root
    }
    // dressing again adds nothing and throws no dice
    const rn = Math.random; let calls = 0; Math.random = () => { calls++; return rn(); };
    try { BORE129.sync(G.maps); BORE129.sync(G.maps); } finally { Math.random = rn; }
    out.calls = calls; out.bores = m.entities.filter((e) => e && e.use === 'bore').length;
    out.on = DATA();
    // switch off: the place as it was
    GFX.boreHung = false; if (GFX.changed) GFX.changed();
    out.off = DATA(); out.offSprite = G.ents.find((e) => e && e.use === 'bore').sprite; out.offTop = G.map.maxTop;
    GFX.boreHung = true; if (GFX.changed) GFX.changed();
    out.onAgain = DATA() === out.on; out.onTop = G.map.maxTop;
    // a Root-vault that never went through the wrapped builder (an older save's maps) is dressed when you walk in
    G.maps.rootvault = buildRootVault(); out.raw = G.maps.rootvault.ceilZ == null; loadMap('rootvault', {}); G.state = 'play'; out.rawAfter = G.map.ceilZ;
    out.texts = BORE129.TEXTS.slice();
    loadMap('oakhaven', {});
    return out;
  }, DATA.toString());
  check(r.api, 'BORE129 exists');
  if (r.api) {
    check(r.inFX && r.per.original === false && r.per.low && r.per.medium && r.per.high && r.per.ultra, 'its switch is off in the Original preset and on in the others (it costs nothing a frame) ' + JSON.stringify(r.per));
    check(r.ceilZ === r.CEIL && r.CEIL >= 3 && r.wall00 === r.CEIL, '"away into the dark above": the Root-vault\'s roof is ' + r.ceilZ + ' storeys up, and its walls reach it');
    check(r.sprite === 'p129_bore' && Math.abs(r.scale * (r.hs || 1) - r.ceilZ) < 0.02, '"hung in the middle of it on its chains": the Bore reaches from the floor to the roof (' + (r.scale * (r.hs || 1)).toFixed(2) + ' of ' + r.ceilZ + ')');
    check(r.centre < 0.01 && r.solid && r.radius >= 0.9 && /Siphon Casing/.test(r.label || ''), 'it stands where it stood, in the middle of the casing, solid, with its own name');
    check(r.topCols >= 4 && r.topFrac < 0.3 && r.gaps === 0, 'the chains, and nothing else, go up to the roof, without a break (' + r.topCols + ' columns of iron at the top)');
    check(r.bodyStoreys >= 2.2 && r.wide >= 1.6, '"a machine the size of a barn": the works stand ' + (r.bodyStoreys || 0).toFixed(2) + ' storeys and ' + (r.wide || 0).toFixed(2) + ' paces wide');
    check(r.screwRows >= 60, '"Its head was buried in the Root to the collar": the screw is not drawn (' + r.screwRows + ' rows of the old painting are below the floor)');
    check(r.glass > 150 && r.lit >= r.glass * 0.9, '"Green-gold glass welled out of the wound": glass at the foot, and it glows (' + r.glass + ' pixels, ' + r.lit + ' lit)');
    check(r.calls === 0 && r.bores === 1, 'dressing the place again adds nothing and asks no random number');
    check(r.raw && r.rawAfter === r.CEIL, 'a Root-vault from an older save is dressed when you walk in');
    check(r.offSprite === 'bore' && r.onAgain && r.onTop === r.CEIL && r.offTop < r.CEIL, 'switched off the old Bore is back; switched on again the place is as it was when on, and the engine has read the new height each time (' + r.offTop + ', ' + r.onTop + ')');
  }

  // ------------------------------------------------------------------ off is the game without the module
  if (r.api) {
    const page2 = await game(browser, true);
    const base = await page2.evaluate((DATAsrc) => { const DATA = eval('(' + DATAsrc + ')'); try { closeModal(); hide('#event'); } catch (e) { /* none */ } PRESETS.apply('high'); loadMap('rootvault', {}); G.state = 'play'; const data = DATA(); loadMap('oakhaven', {}); return { api: typeof BORE129 !== 'undefined', data }; }, DATA.toString());
    if (base.data !== r.off) { const A = JSON.parse(base.data), B = JSON.parse(r.off); console.log('  ceilZ', A.ceilZ, B.ceilZ, 'cells differ', A.cells.filter((c, i) => JSON.stringify(c) !== JSON.stringify(B.cells[i])).length, 'ents', A.ents.length, B.ents.length, JSON.stringify(A.ents.filter((e) => !B.ents.some((f) => JSON.stringify(f) === JSON.stringify(e))).slice(0, 3)), JSON.stringify(B.ents.filter((e) => !A.ents.some((f) => JSON.stringify(f) === JSON.stringify(e))).slice(0, 3))); }
    check(!base.api && base.data === r.off, 'switched off, the Root-vault\'s roof, walls and things are those of the game without this module');
    await page2.close();
  }

  // ------------------------------------------------------------------ French for every line
  const tsv = (() => { try { return fs.readFileSync(path.join(ROOT, 'tools', 'i18n', 'p129-bore.tsv'), 'utf8'); } catch (e) { return ''; } })().split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const noFr = (r.texts || []).filter((t) => !tsv.some((row) => row[0] === t && (row[1] || '').trim() && row[1] !== t));
  check((r.texts || []).length > 0 && noFr.length === 0, 'every line has its French in tools/i18n/p129-bore.tsv (' + (r.texts || []).length + ' lines' + (noFr.length ? '; missing: ' + noFr.slice(0, 3).join(' | ') : '') + ')');

  await browser.close();
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
