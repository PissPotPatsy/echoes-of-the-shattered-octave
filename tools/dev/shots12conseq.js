// P1.2's pictures (6 Dec 2026), Cinematic, 3D, 1280 x 800: the Weeping Canopy by day, and its candles on Canopy night.
//   PREVIEW_URL=http://127.0.0.1:4232 tools/dev/browser.sh node tools/dev/shots12conseq.js screenshots/p12c
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const OUT = process.argv[2];
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  const gameBox = async () => page.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const shoot = async (name, x, y, dir, pitch, tod, setup) => {
    await page.evaluate(([x, y, dir, pitch, tod, setup]) => {
      window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play';
      PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
      Object.assign(G.flags, { part3: true }); G.tod = tod;
      if (setup === 'night') { let d = 25; while (!CALENDAR11.isCanopy(d)) d++; G.day = d; G.ledger.length = 0; G.ledger.push({ name: 'Hal Ransome', where: 'Oakhaven', day: 0 }, { name: 'Edda Quill', where: 'Oakhaven', day: 1 }); }
      loadMap('whispergrove', { x, y, dir }); G.state = 'play'; G.fadeT = 0; G.tod = tod;
      try { Weather.hold('clear'); } catch (e) { /* none */ }
      if (setup === 'night') { G.flags.p12_canopy_lit = 0x2d5b; P12CONSEQ.rebuildCanopy(); }
      for (let i = 0; i < 20; i++) { G.keys = {}; update(0.05); }
      const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = pitch; G.tod = tod;
      const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; render(); render();
    }, [x, y, dir, pitch, tod, setup]);
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(100); await page.evaluate(() => { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; render(); }); }
    await page.screenshot({ path: OUT + '/' + name, type: 'jpeg', quality: 85, clip: await gameBox() });
  };
  
  await shoot('p12-canopy-day.jpg', 27.5, 19.5, Math.atan2(12.5 - 19.5, 31.5 - 27.5), 40, 0.42, '');
  await shoot('p12-canopy-night.jpg', 30.8, 15.6, Math.atan2(13.6 - 15.6, 31.5 - 30.8), 8, 0.9, 'night');
  await browser.close();
})();
