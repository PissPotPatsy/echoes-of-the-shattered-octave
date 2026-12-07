// node bake.js <query> <outprefix>: writes <outprefix>-{col,glow,dist,cry}.png
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [q, out] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  page.on('pageerror', (e) => { if (!/baked/.test(e.message)) console.log('ERR', e.message); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:8790/bake.html?${q}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 1200000 });
  const R = await page.evaluate(() => window.__bake);
  for (const k of Object.keys(R)) require('fs').writeFileSync(`${out}-${k}.png`, Buffer.from(R[k].split(',')[1], 'base64'));
  console.log('baked', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await browser.close();
})();
