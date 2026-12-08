// Phase 160: rooms lived in. Pictures into screenshots/p160/160-*.jpg
// (JPEG, q 85), 1280 x 800, in the Cinematic preset.
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/shots152.js [OUTDIR] [PREFIX=before] [name ...]
// Names: see the list at the end (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p160');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : '160';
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
      G.day = 2; SH.at(map, x, y, dir, h / 24); G.day = 2; SH.step(2);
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
  await film('boarfilm', 'tavern', 16.3, 13.8, 9.6, -2.72, 0.07, 80, 0.35);
  await view('hearth', 'tavern', 19, 12.4, 6.5, 0.0, 0.1);
  await view('lyrahearth', 'lyra_house', 20, 4.6, 4.5, Math.PI, 0.12);
  await view('roof', 'oakhaven', 13, 35.6, 19.6, -2.13, 0.28);
  await view('lyraroof', 'oakhaven', 13, 19.4, 27.0, 0.75, 0.3);
  await film('supperfilm', 'p151_cot_cob', 17.98, 7.0, 7.3, -Math.PI / 2, 0.02, 70, 0.35);
  await view('tavern', 'tavern', 19, 8.4, 9.9, -0.95, 0.12);
  await view('tavern2', 'tavern', 19, 6.2, 6.0, 0.08, 0.05);
  await view('tavern3', 'tavern', 19, 12.6, 3.0, 1.9, 0.0);
  await view('greenhall', 'greenhall', 11, 8.5, 9.6, -Math.PI / 2, 0.06);
  await view('greenhall2', 'greenhall', 11, 14.6, 8.4, Math.PI - 0.5, 0.04);
  await view('lyra', 'lyra_house', 12, 8.6, 6.9, Math.PI + 0.45, 0.08);
  await view('bench', 'greenhall', 11, 12.9, 9.0, Math.PI / 2, -0.05);
  await view('bench2', 'greenhall', 11, 10.9, 9.6, 0.5, -0.05);
  await view('orla', 'orla_house', 12, 7.4, 5.4, Math.PI + 0.4, 0.05);
  await view('cottage', 'p151_cot_cob', 18.6, 4.4, 4.9, -0.12, 0.0);
  await view('cottagenight', 'p151_cot_cob', 23.5, 3.9, 3.6, -2.45, -0.12);
  await view('library', 'lib_conservatory', 11, 6.5, 8.2, -Math.PI / 2, 0.08);
  await view('bellwether', 'p22_bellwether', 20, 6.5, 8.6, -Math.PI / 2 + 0.2, 0.06);
  await view('bakery', 'p29_bakery', 9, 5.5, 5.4, -Math.PI / 2 - 0.3, 0.05);
  await view('chapel', 'chapel', 7.5, 6.5, 10.5, -Math.PI / 2, 0.2);
  if (want('classic')) { await ev(() => R3D.setMode('off', { noSave: true })); await view('classic', 'tavern', 19, 12.6, 3.0, 1.9, 0.0); await ev(() => R3D.setMode('on', { noSave: true })); }
  await browser.close();
})();
