// stills and gif frames: node shoot2.js still <query> <out> | node shoot2.js frames <query> <dir> <n> <loop>
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [mode, q, out, n, loop] = process.argv.slice(2);
  const W = +(new URLSearchParams(q).get('w') || 1280), H = +(new URLSearchParams(q).get('h') || 800);
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => console.log('ERR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:8790/proto.html?${q}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 600000 });
  if (mode === 'still') { await page.screenshot({ path: out, type: 'jpeg', quality: 90 }); }
  else { require('fs').mkdirSync(out, { recursive: true });
    for (let i = 0; i < +n; i++) { await page.evaluate((t) => window.__setT(t), i * +loop / +n); await page.screenshot({ path: `${out}/f${String(i).padStart(3, '0')}.png` }); if (i % 10 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  console.log('done', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await browser.close();
})();
