// Phase 132: renders the title's flight (video/flyover.webm and .mp4) from the game itself.
//   PREVIEW_URL=http://127.0.0.1:4175 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node tools/title/flyover.js tools/title/shots.json OUTDIR
//   python3 tools/title/compose.py OUTDIR video/flyover   (crossfades, fades, and the two encodings)
// The Cinematic preset, the 3D view, the HUD not drawn (drawHUD held empty), photo mode holding the world's time but for
// the step given; each shot glides the camera from a to b ([x, y, eye height, facing in turns of pi, pitch]) with an
// ease, thirty frames a second. A shot with a null x starts at the map's own spawn point.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const OUT = process.argv[3] || 'flyover-frames';
const JOBS = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => { window.__r3d21 = { automation: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4175') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000, polling: 250 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { polling: 250 });
  await page.evaluate(() => { PRESETS.apply('cinematic'); R3D.setMode('on'); window.requestAnimationFrame = () => 0; closeModal(); window.__dh = window.drawHUD; window.drawHUD = function () {}; });
  const fs = require('fs'); let n = 0;
  for (const shot of JOBS) {
    const { name, map, tod, a: A, b: B, frames } = shot; fs.mkdirSync(OUT + '/' + name, { recursive: true });
    const sp = await page.evaluate((map) => { if (G.mapId !== map) loadMap(map); const s = G.map.spawn || { x: G.map.w / 2, y: G.map.h / 2 }; return [s.x, s.y]; }, map);
    if (A[0] == null) { A[0] = B[0] = sp[0]; A[1] = B[1] = sp[1]; }
    await page.evaluate(([map, tod, A]) => { if (G.mapId !== map) loadMap(map); G.state = 'play'; G.tod = tod; G.fadeT = 0; for (const s of ['#msgs', '#hint']) { const n = document.querySelector(s); if (n) n.innerHTML = ''; }
      if (!PLAYTOOLS.photo.on) PLAYTOOLS.enter(); const c = Engine.cam; [c.x, c.y, c.z] = A; c.dir = A[3] * Math.PI; c.pitch = A[4]; G.player.x = c.x; G.player.y = c.y; for (let i = 0; i < 30; i++) window.advanceTime(1000 / 30); }, [map, tod, A]);
    await page.waitForTimeout(800);
    const box = await page.evaluate(() => { const r = document.querySelector('#game').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height * 0.75 }; });
    for (let f = 0; f < frames; f++) {
      await page.evaluate(([A, B, f, frames, tod]) => { const t = f / (frames - 1), e = t * t * (3 - 2 * t) * 0.6 + t * 0.4; const c = Engine.cam; const L = (i) => A[i] + (B[i] - A[i]) * e;
        c.x = L(0); c.y = L(1); c.z = L(2); c.dir = L(3) * Math.PI; c.pitch = L(4); G.player.x = c.x; G.player.y = c.y; G.tod = tod; window.advanceTime(1000 / 30); c.x = L(0); c.y = L(1); c.z = L(2); c.dir = L(3) * Math.PI; c.pitch = L(4); window.advanceTime(1); }, [A, B, f, frames, tod]);
      await page.screenshot({ path: OUT + '/' + name + '/' + String(f).padStart(4, '0') + '.jpg', clip: box, type: 'jpeg', quality: 92 });
      n++;
    }
    console.log('shot', name, frames, 'frames');
    await page.evaluate(() => PLAYTOOLS.leave());
  }
  console.log(errs.slice(0, 3).join('\n')); await b.close();
})();
