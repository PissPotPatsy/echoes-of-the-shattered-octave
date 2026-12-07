// The Weeping Canopy prototypes' pictures. In this folder: npm i three@0.160.0; python3 -m http.server 8790; mkdir out; node shoot.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const want = process.argv.slice(2);
  for (const v of (process.env.VS || 'A,B,C,D').split(',')) for (const view of ['court', 'far']) {
    if (want.length && !want.includes(v + view)) continue;
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => console.log('ERR', v, view, e.message));
    page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
    const t0 = Date.now();
    await page.goto(`http://127.0.0.1:8790/proto.html?v=${v}&view=${view}`);
    await page.waitForFunction(() => window.__done, null, { timeout: 600000 });
    await page.screenshot({ path: `out/${v}-${view}.jpg`, type: 'jpeg', quality: 88 });
    console.log(v, view, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    await page.close();
  }
  await browser.close();
})();
