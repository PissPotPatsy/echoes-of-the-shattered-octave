// The optimisation of 29 Nov 2026, part five: the 3D view keeps the graphics chip. Run:
//   PREVIEW_URL=http://127.0.0.1:4234 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/r3dsize.test.js
// The True 3D view draws with the graphics chip; the classic view paints every pixel on one processor core. The old
// safety net judged the first four seconds of play (the heaviest there are) and, on one slow window, sent a phone or a
// laptop back to the classic view for good. Now the warm-up is let pass, a slow window first makes the 3D picture
// smaller (a notch at a time), a small dense screen begins near 600,000 pixels, and only with no notch left and two
// slow windows running does the game leave 3D. A verdict the old net stored is tried once more.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4234';
const KEY = 'octave.r3d21.v1';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

async function open(browser, stored, r3d, viewport, dsf) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 1280, height: 720 }, deviceScaleFactor: dsf || 1 });
  const page = await ctx.newPage(); page.setDefaultTimeout(300000); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(([o, stored, key]) => { window.__r3d21 = o; try { if (stored && !sessionStorage.getItem('t-set')) { localStorage.setItem(key, JSON.stringify(stored)); sessionStorage.setItem('t-set', '1'); } } catch (e) { /* none */ } }, [r3d, stored, KEY]);
  const play = async () => {
    await page.goto(URL0 + '/index.html?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 300000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; PRESETS.apply('medium'); try { closeModal(); } catch (e) { /* none */ } loadMap('tavern', { x: 8.5, y: 10.5, dir: -1.57 }); G.state = 'play'; G.fadeT = 0; render(); render(); });
  };
  await play();
  return { page, errors, play, ctx };
}
const feed = (page, ms, secs) => page.evaluate(([ms, secs]) => { for (let t = 0; t < secs * 1000 - 1e-6; t += ms) R3D.netFeed(ms); render(); return { mode: R3D.mode(), shown: R3D.shown(), size: R3D.size(), settled: R3D.st.settled, net: { playS: R3D.net.playS, skip: R3D.net.skip, windows: R3D.net.windows.slice(-6), n: R3D.net.samples.length }, w: R3D.frame.w, h: R3D.frame.h, msgs: (document.getElementById('msgs') || {}).textContent || '', stored: JSON.parse(localStorage.getItem('octave.r3d21.v1') || 'null') }; }, [ms, secs]);

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const R3 = { automation: true, force: true, autoSoftware: true };

  // ---- A. a machine the old net parked in the classic view: tried once more, and treated fairly
  {
    const { page, errors, play, ctx } = await open(browser, { mode: 'off', cap: 80, settled: true }, R3);
    let s = await feed(page, 100, 0);
    check(s.mode === 'auto' && s.shown && !s.settled, 'a verdict the old net stored (classic, for good) is tried once more: the 3D view is up again (' + s.mode + ', shown ' + s.shown + ')');
    const full = s.w * s.h;
    s = await feed(page, 100, 2.9);
    check(s.shown && s.size.ease === 0, 'the first three seconds of play are the warm-up: nothing is judged');
    s = await feed(page, 100, 4.3);
    check(s.shown && s.mode === 'auto' && s.size.ease === 1, 'a slow window no longer leaves 3D: the picture is drawn a notch smaller (notch ' + s.size.ease + ', still shown ' + s.shown + ')');
    check(s.w * s.h < full * 0.7 && s.w * s.h > full * 0.55, 'and it is smaller on the next frame (' + s.w + ' by ' + s.h + ', ' + Math.round(100 * s.w * s.h / full) + '% of the pixels)');
    for (let i = 0; i < 3; i++) s = await feed(page, 100, 5.1);
    check(s.shown && s.size.ease === 4 && Math.abs(s.size.k - 0.4) < 1e-9, 'slow window after slow window, it steps down to the smallest size and no further (notch ' + s.size.ease + ')');
    s = await feed(page, 100, 5.1);
    check(s.shown && s.mode === 'auto', 'at the smallest size one slow window is not enough to leave 3D');
    s = await feed(page, 100, 4.1);
    check(!s.shown && s.mode === 'off' && /eased to the classic renderer/.test(s.msgs), 'two slow windows running, with no smaller size left: the classic view, and the game says so');
    check(s.stored && s.stored.mode === 'off' && s.stored.net === 2, 'the new verdict is stored as the new net\'s (' + JSON.stringify(s.stored) + ')');
    await play();
    s = await feed(page, 100, 0);
    check(s.mode === 'off' && !s.shown, 'and is kept at the next launch: the new net is not second-guessed');
    check(!errors.length, 'no page errors (A)' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  }

  // ---- B. the player's own choice of Classic is theirs; a small dense screen begins near 600,000 pixels
  {
    const { page, errors, ctx } = await open(browser, { mode: 'off', cap: 80 }, Object.assign({ phone: true }, R3), { width: 900, height: 506 }, 3);
    let s = await feed(page, 16, 0);
    check(s.mode === 'off' && !s.shown, 'Classic chosen by the player (never settled by a net) stays Classic');
    s = await page.evaluate(() => { R3D.setMode('auto'); render(); render(); return { shown: R3D.shown(), size: R3D.size(), w: R3D.frame.w, h: R3D.frame.h, dev: R3D.frame.devW + 'x' + R3D.frame.vpH, stored: JSON.parse(localStorage.getItem('octave.r3d21.v1')) }; });
    check(s.shown && s.size.ease >= 1 && s.w * s.h <= 600000, 'a phone\'s screen (' + s.dev + ' device pixels) begins at a smaller drawing size: ' + s.w + ' by ' + s.h + ', notch ' + s.size.ease);
    check(s.stored && s.stored.ease === s.size.ease, 'and the notch is remembered');
    const e0 = s.size.ease;
    s = await feed(page, 16, 28);
    check(s.settled && s.shown && s.size.ease === e0, 'twenty seconds of smooth play settles the 3D view, at the same size (' + JSON.stringify({ settled: s.settled, shown: s.shown, size: s.size, net: s.net }) + ')');
    for (let i = 0; i < 8; i++) s = await feed(page, 100, 5.1);
    check(s.shown && s.mode === 'auto' && s.size.ease === 4, 'once settled, slow windows still make the picture smaller, and never leave 3D (notch ' + s.size.ease + ', shown ' + s.shown + ')');
    // the size by hand
    s = await page.evaluate(() => { const a = R3D.setSize(0.5); render(); const one = { set: a, size: R3D.size(), eased: R3D.easeSize() }; R3D.setSize('auto'); return one; });
    check(s.set === 0.5 && Math.abs(s.size.scale - 0.75 * 0.5) < 1e-9 && s.eased === false, 'a size set by hand is kept as set: Half is half of the preset\'s size, and the net does not move it');
    s = await page.evaluate(() => { renderAccessibilityMenu(); const b = document.getElementById('r3d-size'), lab = document.getElementById('r3d-size-label'); const seen = [b && b.textContent]; for (let i = 0; i < 4 && b; i++) { b.click(); seen.push(b.textContent); } closeModal(); return { seen, lab: lab && lab.textContent }; });
    check(/3D drawing size/.test(s.lab || '') && /^Auto \(\d+%\)$/.test(s.seen[0] || '') && s.seen.slice(1, 4).join('|') === 'Full|Three-quarters|Half' && /^Auto/.test(s.seen[4] || ''), 'Options has the row "3D drawing size": ' + s.seen.join(' > '));
    check(!errors.length, 'no page errors (B)' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
