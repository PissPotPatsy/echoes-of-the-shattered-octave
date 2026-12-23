// test/ambient199.test.js — the polish run, Stage 1 (14 Dec 2026): sounds never draw from the fight's random stream.
//   PREVIEW_URL=http://127.0.0.1:3900 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/ambient199.test.js
// The cause of test/partner19's single-player trace failing by turns: the ambient-sound timer (UPG._ambT, js/upgrades.js)
// is never saved or reset, so it runs down by however many frames the page drew while it booted, and when it fired it took
// one draw (a bird) or two (a rat) from Math.random INSIDE update, before the swing the next line of a test or the next input
// makes. When it fell on a step with a swing, the swing got later numbers than it should have: some pages killed the legionnaire and some did not. It now draws
// from a stream of its own. (The old rain-patter timer beside it drew the same way, but js/weather.js has made that path
// unreachable since js/weather.js took over the weather; it was moved to the same stream and cannot be exercised here.) Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3900') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 400)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.addInitScript(() => { try { if (localStorage.getItem('echoes-strike200-test') == null) localStorage.setItem('echoes-strike200-test', JSON.stringify({ on: false })); } catch (e) { /* none */ } });   // (Phase 205) this suite reads a blow the instant it is thrown, so it keeps the old fight; the new one, now the default, is test/strike200's
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await page.evaluate(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Solo');
    await page.locator('#c-next').click(); await page.locator('.classlist button').nth(0).click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      window.__seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; window.__rc = 0; Math.random = () => { window.__rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
      // one seeded swing at a legionnaire in the clearing, with the sound timers either far off or about to fire in this very step
      window.__swing = (amb, tod) => {
        const base = window.__base || (window.__base = (() => { const s = snapshotGame(); s.when = 0; return JSON.stringify(s); })());
        __seed(5); restoreGame(JSON.parse(base));
        loadMap('clearing', { x: 12.5, y: 11.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.dead = false; G.noise = 2; G.tod = tod; if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear');
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1);
        const e = hydrate({ kind: 'enemy', type: 'legionnaire', x: 12.5, y: 10.4 }); e.state = 'chase'; e.alertT = 99; G.ents.push(e);
        for (let i = 0; i < 3; i++) { __seed(100 + i); UPG._ambT = 99; UPG._rainT = 99; update(1 / 30); }
        UPG._ambT = amb;
        __seed(7096); update(1 / 30); const inStep = window.__rc; attack('slash right');
        return { inStep, draws: window.__rc, hp: e.hp, php: G.player.hp, amb: UPG._ambT };
      };
    });
    // by day in the clearing the timer plays a bird (it took one draw); by night a rat (two draws: the timer, then the 65-in-100)
    for (const [name, tod] of [['by day (the bird)', 0.4], ['by night (the rat)', 0.95]]) {
      await step('the ambient-sound timer firing in a step takes nothing from the fight\'s stream, ' + name + ', and the swing lands the same', async () => {
        const quiet = await page.evaluate((tod) => __swing(99, tod), tod), fired = await page.evaluate((tod) => __swing(0.001, tod), tod);
        assert.ok(fired.amb > 4, 'the timer did fire and was wound again (' + fired.amb + ')');
        assert.ok(quiet.draws > quiet.inStep, 'the swing did roll (' + quiet.draws + ' draws, ' + quiet.inStep + ' of them inside update)');
        assert.equal(fired.inStep, quiet.inStep, 'draws inside update: ' + fired.inStep + ' with the sound, ' + quiet.inStep + ' without');
        assert.deepEqual([fired.draws, fired.hp, fired.php], [quiet.draws, quiet.hp, quiet.php], 'the swing: draws, the legionnaire\'s health, the player\'s');
      });
    }
    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
