// test/band229.test.js — Phase 229: the dark band behind the lines at the top of the view and behind the name under the crosshair: the
// same in every place, and on a phone clear of the compass, the day, the objective and the buttons.
//   PREVIEW_URL=http://127.0.0.1:3975 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/band229.test.js
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3975').replace(/\/$/, '') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 900)); } };
(async () => {
  await step('one rule makes it: css/style.css, and no place has one of its own', async () => {
    const own = fs.readdirSync(path.join(__dirname, '../js')).filter((f) => /\.js$/.test(f)).flatMap((f) => (fs.readFileSync(path.join(__dirname, '../js', f), 'utf8').match(/[^{}'"`\n]*#(msgs \.m|hint)[^{}\n,]*\{[^}]*background/g) || []).map((s) => f + ':' + s.trim().slice(0, 50)));
    assert.deepEqual(own.filter((s) => !/^access\.js:html\.ac-hc/.test(s)), []);
  });
  if (!process.env.PREVIEW_URL) { console.log(passed + ' passed, ' + failed + ' failed (no PREVIEW_URL)'); process.exitCode = failed ? 1 : 0; return; }
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), errors = [];
  const open = async (o) => {
    const page = await (await browser.newContext(o)).newPage(); page.on('pageerror', (e) => errors.push(e.message)); await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
    const hit = (s) => page.locator(s).first().dispatchEvent('click'); await page.evaluate(() => { GFX.illustratedScreens = false; }); await hit('#btn-new'); await page.locator('#cname').fill('Band'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; UPG.tutorial = false; const box = document.querySelector('#msgs'), hint = document.querySelector('#hint');
      window.__at = (map) => { G.flags.p100_seen = 0xffff; loadMap(map); G.state = 'play'; G.fadeT = 0; for (let i = 0; i < 3; i++) update(1 / 60); G.state = 'play'; };
      // what is behind each kind of line, how wide the words are, and how wide what is behind them
      window.__look = () => {
        box.innerHTML = ''; const L = ['', 'warn', 'bad', 'good', 'voice'].map((c) => { msg('The hens are shut.', c, 60000); return box.lastElementChild; }); msg('It walks its beat, with the shaft level before it. It will not go round you. There is room at its left shoulder.', 'warn', 60000); const long = box.lastElementChild; hint.textContent = 'A low door';
        const wide = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }, alpha = (e) => { const s = getComputedStyle(e), m = (s.backgroundImage + s.backgroundColor).match(/rgba?\([^)]*\)/g) || []; return Math.max(...m.map((q) => { const n = q.match(/[\d.]+/g).map(Number); return n.length > 3 ? n[3] : 1; })); };
        const o = { kinds: L.slice(1).map((e) => [alpha(e), e.getBoundingClientRect().width - wide(e)]), long: [alpha(long), long.getBoundingClientRect().width - box.getBoundingClientRect().width], hint: [alpha(hint), hint.getBoundingClientRect().width - wide(hint)], shown: getComputedStyle(box).opacity }; hint.textContent = ''; o.none = alpha(hint); return o;
      };
    }); return page;
  };
  const good = (r) => { for (const [a, w] of r.kinds) assert.ok(a >= 0.6 && a < 0.88 && w > 2 && w < 60, JSON.stringify(r)); assert.ok(r.long[0] >= 0.6 && r.long[1] <= 0.5 && r.hint[0] >= 0.6 && r.hint[1] > 2 && r.hint[1] < 60 && r.none === 0, JSON.stringify(r)); };
  try {
    const page = await open({ viewport: { width: 1280, height: 800 } });
    await step('above ground, in the choir, in the magazine and on the White Mile: every line has it, as wide as its words, and the name under the crosshair; nothing is there when there is no name', async () => { for (const m of ['oakhaven', 'mausoleum', 'p100_halls', 'p97_mile']) good(await page.evaluate((k) => { __at(k); return __look(); }, m)); });
    await step('in a dungeon under a city it is the same one', async () => { const r = await page.evaluate(async () => { const a = JSON.stringify(__look()); await MODS.addOurs('under_cinderhold'); const m = MODS.list().find((q) => q.id === 'under_cinderhold'); __at('mod:' + m.id + ':' + m.maps[0]); return { map: G.mapId, a, b: JSON.stringify(__look()) }; }); assert.ok(/^mod:/.test(r.map)); assert.equal(r.a, r.b); });
    await step('in every preset', async () => { const r = await page.evaluate(() => { const o = {}; for (const id of ['original', 'low', 'medium', 'high', 'ultra', 'cinematic']) { PRESETS.apply(id); o[PRESETS.current()] = __look(); } return o; }); assert.ok(Object.keys(r).length === 6, Object.keys(r).join()); for (const k in r) good(r[k]); });
    await step('high contrast keeps its own', async () => { const r = await page.evaluate(() => { document.documentElement.classList.add('ac-hc'); const o = __look(), e = document.querySelector('#msgs .m'), q = getComputedStyle(e); o.b = [q.borderLeftWidth, q.backgroundImage, q.backgroundColor]; document.documentElement.classList.remove('ac-hc'); return o; }); assert.deepEqual(r.b, ['3px', 'none', 'rgba(0, 0, 0, 0.88)'], JSON.stringify(r)); assert.ok(r.hint[0] === 0.88); });
    await page.context().close();
    for (const [w, h] of [[844, 390], [915, 412], [740, 360]]) {
      const ph = await open({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
      await step('on a phone, ' + w + ' by ' + h + ': five lines, the longest there are, lie under the compass, the day and the objective, and over no button and no bar', async () => {
        const r = await ph.evaluate(() => {
          const o = [], ctx = Engine.ctx;
          for (const [map, timer] of [['oakhaven', 0], ['oakhaven', 65], ['p100_halls', 0]]) {   // (in the last there is no objective over the compass)
            __at(map); controlsTick(1 / 60);
            G.escapeTimer = timer; G.whistleT = 0; const top = [], _f = ctx.fillText; ctx.fillText = function (t, x, y) { top.push([String(t), x, y]); return _f.apply(this, arguments); }; PHONE131.hudOver(); ctx.fillText = _f; __look(); for (let i = 0; i < 5; i++) msg(STRAY226.TX.come, 'warn', 60000);
            const v = document.querySelector('#view').getBoundingClientRect(), k = v.width / 320, R = (e) => e.getBoundingClientRect(), L = [...document.querySelectorAll('#msgs .m')].map(R), lo = Math.max(...top.filter((q) => q[1] < 260).map((q) => v.top + (q[2] + 3) * k)), bars = v.left + (PHONE131.vis().x1 - 50) * k;
            const hit = [...document.querySelectorAll('#p131-hud .tb')].filter((b) => R(b).width > 0).filter((b) => L.some((q) => q.left < R(b).right && q.right > R(b).left && q.top < R(b).bottom && q.bottom > R(b).top)).map((b) => b.id);
            o.push({ full: PHONE131.full(), top: Math.min(...L.map((q) => q.top)), lo, right: Math.max(...L.map((q) => q.right)), bars, left: Math.min(...L.map((q) => q.left)), bottom: Math.max(...L.map((q) => q.bottom)), hit, said: top.map((q) => q[0]).join('|') });
          } G.escapeTimer = 0; return o;
        });
        for (const q of r) assert.ok(q.full && q.top >= q.lo - 0.5 && q.top < q.lo + 30 && q.right < q.bars && q.left >= 0 && q.hit.length === 0 && q.bottom < h * 0.66, JSON.stringify(r)); assert.ok(/GREENING/.test(r[1].said), r[1].said);
      });
      await ph.context().close();
    }
    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL (stopped) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exitCode = failed ? 1 : 0;
})();
