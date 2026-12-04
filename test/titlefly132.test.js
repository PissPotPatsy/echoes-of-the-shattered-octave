// PREVIEW_URL=http://127.0.0.1:4175 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/titlefly132.test.js
// Phase 132: a flight over the game behind the title (js/titlefly132.js). A silent looping video plays while the title
// is up and stops when it goes; the painting is its poster and stays if it cannot play; a switch (off in Original) and
// Reduce motion turn it off; on a phone held sideways it fills the screen. Under automation it is off unless ?titlefly=1.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { hash, norm } = require('../tools/i18n/lib');
const ROOT = path.join(__dirname, '..');
const URL0 = (process.env.PREVIEW_URL || 'http://127.0.0.1:4110').replace(/\/$/, '');

let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
const ready = (page) => page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000, polling: 250 });
const vid = (page) => page.evaluate(() => { const v = document.querySelector('#title video.tf132'); if (!v) return null; const r = v.getBoundingClientRect();
  return { hidden: v.hidden, paused: v.paused, t: v.currentTime, muted: v.muted, loop: v.loop, inline: v.playsInline, poster: v.getAttribute('poster'), src: Array.from(v.querySelectorAll('source')).map((s) => s.getAttribute('src') + '|' + s.type), plays: TITLEFLY132.state.plays, failed: TITLEFLY132.state.failed, x: r.left, y: r.top, w: r.width, h: r.height }; });

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  try {
    // ---- the files
    for (const f of ['video/flyover.webm', 'video/flyover.mp4']) {
      const p = path.join(ROOT, f), ok = fs.existsSync(p), sz = ok ? fs.statSync(p).size : 0;
      check(ok && sz > 500e3 && sz < 9e6, f + ' is there, and small enough to download (' + Math.round(sz / 1e5) / 10 + ' MB)');
    }
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    check(sw.includes('"video/flyover.webm"') && sw.includes('"video/flyover.mp4"') && sw.indexOf('"video/flyover.webm"') > sw.indexOf('const MEDIA = '), 'both are offline media (cached when first played, not at install)');
    // ---- a computer, with the flight asked for
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1&titlefly=1'); await ready(page);
      await page.waitForFunction(() => TITLEFLY132.state.plays > 0 || TITLEFLY132.state.failed, null, { timeout: 30000, polling: 250 }).catch(() => {});
      const v1 = await vid(page);
      check(v1 && !v1.hidden && !v1.failed && v1.plays > 0, 'the flight plays behind the title (' + JSON.stringify(v1 && { plays: v1.plays, failed: v1.failed, hidden: v1.hidden }) + ')');
      check(v1 && v1.muted && v1.loop && v1.inline, 'silent, looping, in the page (never full-screen video on a phone)');
      check(v1 && v1.poster === 'img/title.jpg', 'the title\'s painting is its poster');
      check(v1 && v1.src.join(',') === 'video/flyover.webm|video/webm,video/flyover.mp4|video/mp4', 'WebM first, MP4 for the browsers without it');
      await page.waitForTimeout(1200);
      const t1 = (await vid(page)).t; await page.waitForTimeout(1000); const t2 = (await vid(page)).t;
      check(t2 > t1, 'it moves (' + t1.toFixed(2) + ' s -> ' + t2.toFixed(2) + ' s)');
      const g = await page.evaluate(() => { const t = document.getElementById('title').getBoundingClientRect(); return { x: t.left, y: t.top, w: t.width, h: t.height }; });
      check(Math.abs(v1.w - g.w) < 1 && Math.abs(v1.h - g.h) < 1, 'it fills the title, where the painting was');
      // leaving the title stops it
      await page.evaluate(() => document.querySelector('#btn-new').click());
      await page.waitForTimeout(400);
      const v2 = await vid(page);
      check(v2.paused, 'leaving the title stops the video (nothing plays under the game)');
      await page.evaluate(() => { hide('#create'); show('#title'); G.state = 'title'; });
      await page.waitForTimeout(800);
      check(!(await vid(page)).paused, 'back at the title, it plays again');
      // the switch, Original, Reduce motion
      await page.evaluate(() => TITLEFLY132.toggle()); await page.waitForTimeout(200);
      const off = await vid(page);
      check(off.hidden && off.paused && GFX_off(await page.evaluate(() => GFX.titleFlyover)), 'its switch turns it off: the painting shows');
      await page.evaluate(() => TITLEFLY132.toggle()); await page.waitForTimeout(400);
      check(!(await vid(page)).hidden, 'and on again');
      await page.evaluate(() => PRESETS.apply('original')); await page.waitForTimeout(300);
      check(await page.evaluate(() => GFX.titleFlyover === false && document.querySelector('#title video.tf132').hidden), 'the Original preset has it off');
      await page.evaluate(() => PRESETS.apply('medium')); await page.waitForTimeout(300);
      check(await page.evaluate(() => GFX.titleFlyover === true && !document.querySelector('#title video.tf132').hidden), 'the other presets have it on');
      await page.evaluate(() => { GFX.reduceMotion = true; GFX.changed && GFX.changed(); TITLEFLY132.sync(); }); await page.waitForTimeout(200);
      check(await page.evaluate(() => document.querySelector('#title video.tf132').hidden), 'Reduce motion stops it');
      await page.evaluate(() => { GFX.reduceMotion = false; GFX.changed && GFX.changed(); TITLEFLY132.sync(); });
      // the Options row
      await page.evaluate(() => { if (typeof renderAccessibilityMenu === 'function') renderAccessibilityMenu(); });
      check(await page.evaluate(() => !!document.getElementById('gfx-titleFlyover132')), 'Options carries its switch');
      await ctx.close();
    }
    // ---- a phone held sideways: the flight fills the screen
    {
      const ctx = await browser.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1&titlefly=1'); await ready(page);
      await page.waitForFunction(() => TITLEFLY132.state.plays > 0 || TITLEFLY132.state.failed, null, { timeout: 30000, polling: 250 }).catch(() => {});
      const v = await vid(page);
      check(v && v.x <= 0.5 && v.y <= 0.5 && v.w >= 914.5 && v.h >= 411.5, 'on a phone held sideways it fills the whole screen (' + JSON.stringify(v && { x: v.x, w: v.w, h: v.h }) + ')');
      await ctx.close();
    }
    // ---- under automation, without the address asking, the old title stays (suites compare it)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page);
      check(await page.evaluate(() => !document.querySelector('#title video.tf132')), 'under automation the title is the painting, as before');
      await ctx.close();
    }
    // ---- French
    {
      const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/story/fr.json'), 'utf8')); const bank = fr.s || fr;
      const sb = { document: undefined, navigator: {}, location: { search: '' } };
      require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'js/titlefly132.js'), 'utf8') + ';this.T = TITLEFLY132;', sb);
      const miss = Object.values(sb.T.TX).filter((t) => !bank[hash(norm(t))]);
      check(miss.length === 0, 'every new line has its French (' + (miss.join(' | ') || 'all') + ')');
    }
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } finally { await browser.close(); }
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
  process.exit(fails ? 1 : 0);
})();
function GFX_off(v) { return v === false; }
