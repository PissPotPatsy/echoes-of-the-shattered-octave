// The optimisation of 29 Nov 2026: what the game does when frames are slow. Run:
//   PREVIEW_URL=http://127.0.0.1:4233 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/slowframes.test.js
// The game's world moves in fixed steps of a sixtieth of a second. A frame that took a tenth of a second used to owe
// six steps, so the slower the frames, the more work each one carried, and the slower they got. When a frame has taken
// longer than a twenty-fourth of a second the steps are a thirtieth instead: the world still moves at its true speed
// (the same seconds pass), for half the work. Quick frames step as they always did.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4233';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 240000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });

  const r = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;                                    // the test drives the frames itself
    const steps = []; const u0 = update; update = function (dt) { steps.push(dt); return u0.apply(this, arguments); };
    const run = (gapMs, n) => { let t = 100000; frame(t); steps.length = 0; for (let i = 0; i < n; i++) { t += gapMs; frame(t); } const s = steps.slice(); return { n: s.length / n, sum: s.reduce((a, b) => a + b, 0) / n, max: Math.max(...s) }; };
    const out = { quick: run(1000 / 60, 30), mid: run(30, 30), slow: run(100, 20), verySlow: run(400, 5) };
    update = u0;
    return out;
  });
  const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
  check(near(r.quick.n, 1, 0.05) && r.quick.max <= 1 / 60 + 1e-9 && near(r.quick.sum, 1 / 60, 1e-4), 'a quick frame (a sixtieth of a second) is one step of a sixtieth, as it always was (' + JSON.stringify(r.quick) + ')');
  check(r.mid.max <= 1 / 60 + 1e-9 && near(r.mid.sum, 0.03, 1e-4), 'a frame of thirty milliseconds still steps in sixtieths (' + JSON.stringify(r.mid) + ')');
  check(r.slow.n <= 3.01 && r.slow.max <= 1 / 30 + 1e-9 && near(r.slow.sum, 0.1, 1e-4), 'a slow frame (a tenth of a second) is three steps of a thirtieth, not six of a sixtieth, and the same tenth of a second passes in the world (' + JSON.stringify(r.slow) + ')');
  check(r.verySlow.n <= 3.01 && near(r.verySlow.sum, 0.1, 1e-4), 'a stall is still capped at a tenth of a second of the world (' + JSON.stringify(r.verySlow) + ')');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
