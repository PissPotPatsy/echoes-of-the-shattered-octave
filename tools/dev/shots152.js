// Phase 152: the long roads peopled. Pictures into screenshots/p152/152-*.jpg
// (JPEG, q 85), 1280 x 800, in the Cinematic preset.
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/shots152.js [OUTDIR] [PREFIX=before] [name ...]
// Names: redoubt redoubt2 tally leadcup gifstreet gifwalk street square yard gate walk walk2 stair tower night halls hallsmess (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p152');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : '152';
const ONLY = args.filter((a) => /^[a-z0-9]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /people148/.test(m.text()))) console.log('[console]', m.text().slice(0, 400)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39471') + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    closeModal(); hide('#event'); G.state = 'play';
    PRESETS.apply('cinematic');
    R3D.setMode('on', { noSave: true });
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.SH = {
      at(map, x, y, dir, tod) {
        G.dead = false; try { hide('#death'); } catch (e) { /* none */ } if (G.player) G.player.hp = G.player.hpMax;
        // onto the nearest walkable cell (never over a drop)
        { const m = G.maps[map], ok = (i, j) => i > 0 && j > 0 && i < m.w && j < m.h && m.smooth && m.smooth[j * m.w + i] && !m.isBlocked(i, j) && !(m._p92 && (m._p92.fallCells[j * m.w + i] || m._p92.kind[j * m.w + i] === 0));
          if (m && m._p92 && !ok(x | 0, y | 0)) { let best = null, bd = 1e9; for (let j = (y | 0) - 6; j <= (y | 0) + 6; j++) for (let i = (x | 0) - 6; i <= (x | 0) + 6; i++) if (ok(i, j)) { const dd = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (dd < bd) { bd = dd; best = [i + 0.5, j + 0.5]; } } if (best) { x = best[0]; y = best[1]; } } }
        G.state = 'paused'; G.tod = tod; loadMap(map, { x, y, dir }); G.fadeT = 0; G.tod = tod;
        Engine.cam.pitch = 0; Engine.cam.bob = 0; G.vel.x = G.vel.y = 0; try { Weather.hold('clear'); } catch (e) { /* none */ }
        G.state = 'play';
      },
      step(n) { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; pin(() => update(0.05)); } },
      place(x, y, dir, a) { const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = 0; G.vel.x = G.vel.y = 0; if (a) { if (R3D.mode && R3D.mode() !== 'off' && R3D.camera) R3D.camera.setAngle(a); else c.pitch = Math.min(110, 242.42 * Math.tan(a)); } },
      frame() { G.state = 'play'; pin(() => render()); pin(() => render()); pin(() => render()); },
      clearMsgs() { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; },
    };
  });
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const settle3d = async () => { for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await ev(() => SH.frame()); } };
  const shot = async (name) => { const clip = await canvasBox(); const f = path.join(OUT, PRE + '-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote', f); };
  // a scene: where is an expression evaluated in the page returning [map, x, y, dir, pitch, tod]
  const scene = async (name, where) => {
    if (!want(name)) return;
    const r = await ev((src) => {
      
      const [map, x, y, dir, pitch, tod] = eval(src);   // eslint-disable-line no-eval
      SH.at(map, x, y, dir, tod); SH.step(6); SH.place(Engine.cam.x, Engine.cam.y, dir, pitch); SH.clearMsgs(); SH.frame();
      const near = G.ents.filter((e) => e && !e.hidden && !e.dead && e.kind === 'npc' && Math.hypot(e.x - x, e.y - y) < 30).length;
      const mine = G.ents.filter((e) => e && e._p148 && !e.hidden).map((e) => [Math.hypot(e.x - x, e.y - y), e]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([dd, e]) => dd.toFixed(1) + '@' + (Math.atan2(e.y - y, e.x - x) - dir).toFixed(2) + (e._screen ? 's' : ''));
      return { map: G.mapId, x: +x.toFixed(1), y: +y.toFixed(1), peopleWithin30: near, ents: G.ents.length, mine };
    }, where);
    console.log(name, JSON.stringify(r));
    await settle3d(); await shot(name);
  };
  // a walking loop: n frames, each a quarter of a second of the game's own time, into OUT/<PRE>-<name>/fNNN.png
  const gif = async (name, where, n) => {
    if (!want(name)) return;
    await ev((src) => {  const [map, x, y, dir, pitch, tod] = eval(src); SH.at(map, x, y, dir, tod); SH.step(6); SH.place(x, y, dir, pitch); SH.clearMsgs(); window.__gp = [x, y, dir, pitch]; }, where);   // eslint-disable-line no-eval
    await settle3d();
    const dir2 = path.join(OUT, PRE + '-' + name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev(() => { SH.step(5); const [x, y, dir, pitch] = window.__gp; SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame(); });
      await page.waitForTimeout(50); await ev(() => SH.frame());
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  await scene('common', "(() => { const M = buildAllMaps(), m = M['p79_road_w']; PEOPLE148.DRESSERS['p79_road_w'](m); const f = m.entities.find((e) => e && e.sprite === 'campfire' && e._p148), c = m.entities.filter((e) => e && e._p148 && e.kind === 'npc' && !e._p148.walk).reduce((a, e) => [a[0] + e.x, a[1] + e.y, a[2] + 1], [0, 0, 0]); const tx = c[2] ? c[0] / c[2] : f.x, ty = c[2] ? c[1] / c[2] : f.y, d = Math.atan2(ty - f.y, tx - f.x) + 1.9; const x = tx - Math.cos(d) * 4.2, y = ty - Math.sin(d) * 4.2; return ['p79_road_w', x, y, Math.atan2(ty - y, tx - x), 0.02, 0.45]; })()");
  await scene('commonnight', "(() => { const M = buildAllMaps(), m = M['p79_road_w']; PEOPLE148.DRESSERS['p79_road_w'](m); const f = m.entities.find((e) => e && e.sprite === 'campfire' && e._p148), c = m.entities.filter((e) => e && e._p148 && e.kind === 'npc' && !e._p148.walk).reduce((a, e) => [a[0] + e.x, a[1] + e.y, a[2] + 1], [0, 0, 0]); const tx = c[2] ? c[0] / c[2] : f.x, ty = c[2] ? c[1] / c[2] : f.y, d = Math.atan2(ty - f.y, tx - f.x) + 1.9; const x = tx - Math.cos(d) * 3.4, y = ty - Math.sin(d) * 3.4; return ['p79_road_w', x, y, Math.atan2(ty - y, tx - x), 0.02, 0.96]; })()");
  await scene('stride', "(() => { const M = buildAllMaps(), m = M['p83_stride']; PEOPLE148.DRESSERS['p83_stride'](m); const f = m.entities.find((e) => e && e.sprite === 'campfire' && e._p148), c = m.entities.filter((e) => e && e._p148 && e.kind === 'npc' && !e._p148.walk).reduce((a, e) => [a[0] + e.x, a[1] + e.y, a[2] + 1], [0, 0, 0]); const tx = c[2] ? c[0] / c[2] : f.x, ty = c[2] ? c[1] / c[2] : f.y, d = Math.atan2(ty - f.y, tx - f.x) + 1.9; const x = tx - Math.cos(d) * 4.2, y = ty - Math.sin(d) * 4.2; return ['p83_stride', x, y, Math.atan2(ty - y, tx - x), 0.02, 0.45]; })()");
  await scene('wethers', "(() => { const M = buildAllMaps(), m = M['p83_wethers']; PEOPLE148.DRESSERS['p83_wethers'](m); const f = m.entities.find((e) => e && e.sprite === 'campfire' && e._p148), c = m.entities.filter((e) => e && e._p148 && e.kind === 'npc' && !e._p148.walk).reduce((a, e) => [a[0] + e.x, a[1] + e.y, a[2] + 1], [0, 0, 0]); const tx = c[2] ? c[0] / c[2] : f.x, ty = c[2] ? c[1] / c[2] : f.y, d = Math.atan2(ty - f.y, tx - f.x) + 1.9; const x = tx - Math.cos(d) * 4.4, y = ty - Math.sin(d) * 4.4; return ['p83_wethers', x, y, Math.atan2(ty - y, tx - x), 0.02, 0.55]; })()");
  await scene('hollowsnight', "(() => { const M = buildAllMaps(), m = M['p83_hollows']; PEOPLE148.DRESSERS['p83_hollows'](m); const f = m.entities.find((e) => e && e.sprite === 'campfire' && e._p148), c = m.entities.filter((e) => e && e._p148 && e.kind === 'npc' && !e._p148.walk).reduce((a, e) => [a[0] + e.x, a[1] + e.y, a[2] + 1], [0, 0, 0]); const tx = c[2] ? c[0] / c[2] : f.x, ty = c[2] ? c[1] / c[2] : f.y, d = Math.atan2(ty - f.y, tx - f.x) + 1.9; const x = tx - Math.cos(d) * 3.6, y = ty - Math.sin(d) * 3.6; return ['p83_hollows', x, y, Math.atan2(ty - y, tx - x), 0.02, 0.95]; })()");
  await browser.close();
})();
