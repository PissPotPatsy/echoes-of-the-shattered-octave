// P1.3's pictures (6 Dec 2026), Cinematic, 1280 x 800: the Madders' door card, Here she comes, A good Narrow cry.
//   PREVIEW_URL=http://127.0.0.1:4232 tools/dev/browser.sh node tools/dev/shots143.js screenshots/p143
// (the third picture of the door alone is a dusk wall, kept out of the README)
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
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
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play';
    PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
    G.tod = 0.735; Engine.cam.x = 9.2; Engine.cam.y = 29.6; Engine.cam.dir = Math.PI; Engine.cam.pitch = 0;
    for (let i = 0; i < 20; i++) { G.keys = {}; update(0.05); }
    Engine.cam.x = 9.2; Engine.cam.y = 29.6; Engine.cam.dir = Math.PI; render(); render();
  });
  for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await page.evaluate(() => render()); }
  await page.evaluate(() => { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; render(); });
  await page.screenshot({ path: process.argv[2] + '/143-door.jpg', type: 'jpeg', quality: 85, clip: await gameBox() });
  await page.evaluate(() => { Engine.cam.x = 7.0; Engine.cam.y = 29.5; checkTriggers(); });
  await page.screenshot({ path: process.argv[2] + '/143-door-card.jpg', type: 'jpeg', quality: 85, clip: await gameBox() });
  await page.evaluate(() => { document.querySelector('#event-panel button[data-i="0"]').click(); P13MADDER.finish(0.8); });
  await page.screenshot({ path: process.argv[2] + '/143-here-she-comes.jpg', type: 'jpeg', quality: 85, clip: await gameBox() });
  await page.evaluate(() => { document.querySelector('#event-panel button[data-i="0"]').click(); });
  await page.screenshot({ path: process.argv[2] + '/143-narrow-cry.jpg', type: 'jpeg', quality: 85, clip: await gameBox() });
  await browser.close();
})();
