// Phase 161: Whisper-Grove's rooms, and Wethercombe's chimneys. Pictures into screenshots/p161/161-*.jpg
// (JPEG, q 85), 1280 x 800, in the Cinematic preset.
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/shots152.js [OUTDIR] [PREFIX=before] [name ...]
// Names: see the list at the end (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p161');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : '161';
const ONLY = args.filter((a) => /^[a-z0-9]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /people1|life155|lived160/.test(m.text()))) console.log('[console]', m.text().slice(0, 400)); });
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

  // a fixed view: [map, day, hour, x, y, dir, pitch]; `wait` seconds of play first (people walk in)
  const view = async (name, map, h, x, y, dir, pitch, wait) => {
    if (!want(name)) return;
    const r = await ev(([map, h, x, y, dir, pitch, wait]) => {
      G.day = 2; G.flags.part3 = map !== 'p22_combe' && map !== 'tavern'; SH.at(map, x, y, dir, h / 24); G.day = 2; SH.step(2);
      for (let i = 0; i < Math.round((wait || 0) / 0.05); i++) { const t = G.tod; SH.step(1); G.tod = t; }
      try { closeModal(); hide('#event'); } catch (e) { /* none */ }
      SH.place(x, y, dir, pitch || 0); SH.clearMsgs(); SH.frame();
      const L = G.map._l160;
      return { people: LIVED160.PEOPLE.list.map((e) => e._l160p.state).join(','), verts: L ? L.stat.length / 12 : 0, ms: +LIVED160.GLS.ms.toFixed(2), r3d: R3D.active ? R3D.active() : null };
    }, [map, h, x, y, dir, pitch, wait]);
    console.log(name, JSON.stringify(r));
    await settle3d(); await shot(name);
  };
  // a film: from a fixed place, real time running (people walk in, sit, get up, go): n frames, `every` seconds apart
  const film = async (name, map, h, x, y, dir, pitch, n, every) => {
    if (!want(name)) return;
    await ev(([map, h, x, y, dir, pitch]) => { G.day = 2; SH.at(map, x, y, dir, h / 24); G.day = 2; SH.step(2); try { closeModal(); hide('#event'); } catch (e) { /* none */ } SH.place(x, y, dir, pitch); SH.clearMsgs(); }, [map, h, x, y, dir, pitch]);
    await settle3d();
    const dir2 = path.join(OUT, PRE + '-' + name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev(([x, y, dir, pitch, every]) => { for (let k = 0; k < Math.round(every / 0.05); k++) SH.step(1); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame(); }, [x, y, dir, pitch, every]);
      await page.waitForTimeout(30); await ev(() => SH.frame());
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  await view('wick', 'p31_wick', 13, 3.5, 4.2, -Math.PI / 2, -0.3);
  await view('renn', 'p31_renn', 13, 3.0, 3.9, -Math.PI / 2, -0.3);
  await view('cloister', 'cloister', 21, 9.5, 11.2, -Math.PI / 2, 0.12);
  await view('malting', 'malting', 11, 14.5, 13.2, -Math.PI / 2, 0.05);
  await view('hut', 'p146_hut', 14, 5.2, 3.6, Math.PI, 0.0);
  await view('cellar', 'p31_cellar', 21, 7.6, 3.6, Math.PI, 0.0);
  await view('gallery', 'p31_gallery', 21, 8.5, 2.6, 0.1, 0.0);
  await view('combe', 'p22_combe', 11, 36.5, 6.5, 2.68, 0.22);
  await browser.close();
})();
