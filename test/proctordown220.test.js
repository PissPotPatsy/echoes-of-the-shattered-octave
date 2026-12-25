// test/proctordown220.test.js — Phase 220: the Catalogue Proctor dies as the books have him, and the "Pixel folk (pilot)" row is gone.
//   PREVIEW_URL=http://127.0.0.1:3920 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/proctordown220.test.js
// Seams: killEnemy() / castSong() / interact() (what a player does), msg() (what is said), G.ledger, the Options panel. Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3920') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Held');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0;
      window.__said = []; const _m = msg; window.__cls = []; msg = function (t, c) { __said.push(String(t)); __cls.push(c); return _m.apply(this, arguments); };
      window.__bells = 0; const _b = Audio_.sfx.bellDie; Audio_.sfx.bellDie = function () { __bells++; return _b.apply(this, arguments); };
      window.__put = (type) => {
        loadMap('clearing', { x: 12.5, y: 11.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'item' || (G.ents[i].corpse || G.ents[i].transient)) G.ents.splice(i, 1);
        const e = hydrate({ kind: 'enemy', type, x: 12.5, y: 10.6 }); G.ents.push(e); __said.length = __cls.length = 0; __bells = 0; return e;
      };
    });

    await step('a proctor goes down in silence: no bell, no name spoken, none in the ledger', async () => {
      const r = await Q(() => { const e = __put('proctor'), n = G.ledger.length; killEnemy(e, false); return { said: __said.slice(), cls: __cls[__said.findIndex((t) => /without a sound/.test(t))], bells: __bells, more: G.ledger.length - n, name: e.name, dead: e.dead }; });
      assert.ok(r.dead && r.said.some((t) => /goes down without a sound/.test(t)), JSON.stringify(r));
      assert.ok(!r.said.some((t) => /bell/i.test(t) || t.includes(r.name)), JSON.stringify(r)); assert.equal(r.bells, 0); assert.equal(r.more, 0);
      assert.equal(r.cls, 'voice', 'js/sync19.js sends a co-op guest only what is said as a voice');
    });

    await step('a Legionnaire still says its name three times, and it is kept', async () => {
      const r = await Q(() => { const e = __put('legionnaire'), n = G.ledger.length; killEnemy(e, false); return { said: __said.slice(), bells: __bells, last: G.ledger[G.ledger.length - 1], more: G.ledger.length - n, name: e.name }; });
      assert.ok(r.said.some((t) => t.includes(`"${r.name}." Three times`)), JSON.stringify(r)); assert.equal(r.bells, 1); assert.equal(r.more, 1); assert.equal(r.last.name, r.name);
    });

    await step('read his own surrendered name by the Song, he stops, and that name is kept', async () => {
      const r = await Q(() => { const e = __put('proctor'), n = G.ledger.length, p = G.player; if (!p.songs.includes('name')) p.songs.push('name'); p.fragments = 5; p.voice = p.voiceMax = 60; G.song.t = 0; G.attack.t = 0; p.song = p.songs.indexOf('name'); castSong('name'); return { said: __said.slice(), dead: e.dead, more: G.ledger.length - n, last: (G.ledger[G.ledger.length - 1] || {}).name, name: e.name }; });
      assert.ok(r.dead, JSON.stringify(r)); assert.ok(r.said.some((t) => t.includes(`"${r.name}." It stops`)), JSON.stringify(r));
      assert.equal(r.more, 1); assert.equal(r.last, r.name); assert.ok(!r.said.some((t) => /goes down without a sound|bell goes still/.test(t)), JSON.stringify(r));
    });

    await step('looked at close, he is described; nobody murmurs in a bell he does not have', async () => {
      const r = await Q(() => { const e = __put('proctor'), _p = Engine.pick; e.state = 'idle'; G.player.glassed = false; /* a Glass-Hand's arm would meet his press instead (js/callings126.js) */ Engine.pick = () => e; try { interact(); } finally { Engine.pick = _p; } return { said: __said.slice(), desc: ENEMIES.proctor.desc }; });
      assert.ok(!r.said.some((t) => /murmuring inside the bell/.test(t)), JSON.stringify(r)); assert.ok(r.said.includes(r.desc), JSON.stringify(r));
    });

    await step('listened to, a Legionnaire has a bell\'s echo to play and a proctor has none; the Malting\'s own is heard at its press', async () => {
      const r = await Q(() => { const _p = Engine.pick, out = {}; const at = (type) => { const e = __put(type); e.state = 'idle'; delete G.flags.p6d_e_co_any; Engine.pick = () => e; try { interact(); } finally { Engine.pick = _p; } const n = DREAMS.pending().map((q) => q.id); return n; };
        out.on = DREAMS.on(); out.man = at('proctor'); out.bell = at('legionnaire'); G.flags.p6d_e_co_any = true;
        loadMap('malting', { x: 23, y: 15, dir: 0 }); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = true; } const pr = G.ents.find((e) => e.use === 'press'); useDeco(pr); out.press = DREAMS.pending().filter((q) => q.id !== 'co_any').map((q) => [q.id, q.name]); try { closeModal(); hide('#event'); } catch (x) { /* none */ } G.state = 'play'; return out; });
      assert.ok(r.on, JSON.stringify(r)); assert.deepEqual(r.man, [], JSON.stringify(r)); assert.deepEqual(r.bell, ['co_any'], JSON.stringify(r)); assert.deepEqual(r.press, [['co_mal', 'Sefa Lund']], JSON.stringify(r));
    });

    await step('Emory Wain, whose name Sable reads in the Sunken Court, is in the ledger', async () => {
      const r = await Q(() => { loadMap('whispergrove', { x: 31, y: 5.5, dir: 0 }); G.state = 'play'; const f = G.flags; const e = hydrate({ kind: 'enemy', type: 'proctor', x: 33, y: 6 }); e.ambush = true; G.ents.push(e); f.wg_ambush = true; delete f.wg_ambush_over; delete f.wg_sable_read; f.wg_ambush_t = 30; __said.length = 0; wgTick(0.01); return { dead: e.dead, kept: G.ledger.some((l) => l.name === 'Emory Wain'), said: __said.slice() }; });
      assert.ok(r.dead && r.kept, JSON.stringify(r)); assert.ok(!r.said.some((t) => /bell goes still|without a sound/.test(t)), JSON.stringify(r));
    });

    await step('the "Pixel folk (pilot)" row is gone from the Options, and the painted figures are what is drawn', async () => {
      const r = await Q(() => { let e = null; try { renderAccessibilityMenu(); } catch (x) { e = String(x); } const panel = document.getElementById('modal-panel'); return { e, rows: document.querySelectorAll('#modal-panel .ctl-grid').length, row: !!document.getElementById('gfx-pixelfolk'), txt: /Pixel folk/.test(panel ? panel.textContent : ''), on: GFX.pixelfolk }; });
      assert.ok(r.rows > 0, 'the Options panel opened: ' + JSON.stringify(r)); assert.ok(!r.row && !r.txt && r.on === false, JSON.stringify(r));
    });

    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + String(e && e.stack || e).slice(0, 900)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
