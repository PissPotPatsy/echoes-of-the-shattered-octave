// test/words224.test.js — Phase 224: the Quiet Faith's words made true (js/game.js faithDown, js/hearth15.js, js/data.js LOOT).
//   PREVIEW_URL=http://127.0.0.1:3928 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/words224.test.js
// Seams: killEnemy() (a death as the game deals it), msg() (what is said), the ledger, what is left on the ground, ITEMS (what a
// trophy says of itself). Never starts a server. (That the Deacon has no voice is test/voices.test.js and voice-acting.test.js.)
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3928') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Quiet Words'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      window.__said = []; const _m = msg; msg = function (t, c) { __said.push([String(t), c]); return _m.apply(this, arguments); };
      let s = 224; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      loadMap('clearing', { x: 12.5, y: 20.5, dir: 0 }); G.state = 'play';
      window.__kill = (type) => { const e = hydrate({ kind: 'enemy', type, x: 12.5, y: 19.5 }); e.state = 'chase'; G.ents.push(e); __said.length = 0; const n = G.ledger.length; killEnemy(e, false); return { said: __said.slice(), kept: G.ledger.length - n }; };
    });

    await step('a dead brother is a man and not a thing "destroyed": one line of his own, sent as the other men\'s are, and no name', async () => {
      const r = await page.evaluate(() => __kill('tongueless'));
      assert.ok(!r.said.some(([t]) => /destroyed/.test(t)), JSON.stringify(r.said));
      const own = r.said.filter(([t]) => /lays his sickle down flat/.test(t));
      assert.equal(own.length, 1, JSON.stringify(r.said)); assert.equal(own[0][1], 'voice'); assert.equal(r.kept, 0);
    });
    await step('the Deacon has only the words js/wilds.js gives him', async () => {
      const r = await page.evaluate(() => { const o = __kill('deacon'); o.bell = G.has('unrungbell'); return o; });
      assert.ok(!r.said.some(([t]) => /destroyed|lays his sickle/.test(t)), JSON.stringify(r.said));
      assert.equal(r.said.filter(([t]) => /goes down without a sound, which is what he wanted/.test(t)).length, 1, JSON.stringify(r.said)); assert.ok(r.bell);
    });
    await step('a mod\'s man made from either is not "destroyed", and is not said to be the Deacon', async () => {
      const r = await page.evaluate(() => { const o = {}; for (const t of ['tongueless', 'deacon']) { const id = 'mod:t:' + t; ENEMIES[id] = Object.assign({}, ENEMIES[t], { name: 'Brother Test', modded: true, wildsBoss: false }); try { o[t] = __kill(id).said; } finally { delete ENEMIES[id]; } } return o; });
      for (const t in r) assert.ok(r[t].length >= 1 && !r[t].some(([s]) => /destroyed|Unrung Bell/.test(s)), t + JSON.stringify(r[t]));
    });
    await step('a hound and the hush-moths are still told as they were', async () => {
      const r = await page.evaluate(() => [__kill('hound').said, __kill('hushmoth').said]);
      assert.ok(r[0].some(([t]) => /bursts/.test(t)) && r[1].some(([t]) => /destroyed/.test(t)), JSON.stringify(r));
    });
    await step('no brother carries a Hush-Whistle, which keeps off the thing he prays to; honey and coin come as often as before', async () => {
      const n = await page.evaluate(() => { const c = { n: 0 }; for (let i = 0; i < 1500; i++) { const from = G.ents.length; __kill('tongueless'); c.n++; for (const e of G.ents.splice(from)) if (e.kind === 'item') c[e.item] = (c[e.item] || 0) + 1; } return c; });
      assert.ok(!n.whistle, JSON.stringify(n));
      for (const id of ['honey', 'sovereigns']) assert.ok(n[id] / n.n > 0.09 && n[id] / n.n < 0.16, 'about 12 in a hundred each: ' + JSON.stringify(n));
    });
    await step('the Felted Clapper does not say the bell has one: it was taken out, and kept in its felt', async () => {
      const d = await page.evaluate(() => [ITEMS.p15_t_deacon.name, ITEMS.p15_t_deacon.desc, ITEMS.unrungbell.desc]);
      assert.equal(d[0], 'The Felted Clapper'); assert.ok(/taken out/.test(d[1]) && /kept/.test(d[1]) && /grey felt/.test(d[1]), d[1]); assert.ok(/no clapper/.test(d[2]));
    });
    await step('(Phase 225) Mags was born deaf (Book One l.1327): neither she nor you, to the Deacon, say that she stopped hearing', async () => {
      const r = await page.evaluate(() => {
        const keep = G.flags, _s = showEvent; let sign = ''; G.flags = Object.assign({}, G.flags, { gift_heard: true, mags_met: true, mags_cant: false });
        try { const teach = NPCS.mags_dw.quest(G).text; showEvent = (t, b) => { sign = b; }; wildsPeace(); return { teach, sign }; } finally { showEvent = _s; G.flags = keep; }
      });
      assert.ok(/near enough\. I was born deaf\. I had it before I had my letters\."/.test(r.teach), r.teach); assert.ok(/You sign: <i>A WOMAN WHO HAS NEVER HEARD A SOUND\.<\/i>/.test(r.sign), r.sign);
      assert.ok(!/stopped hearing/i.test(r.teach + r.sign));
    });
    await step('(the Aegis) before it has taken the cloak its hand is over the eleventh peg; after, the cloak is over the fingers of its left hand (Book One l.4846), and none is held to its chest', async () => {
      const r = await page.evaluate(() => {
        const keep = G.flags, o = {}, wg = (f) => { G.flags = Object.assign({ aegis_calmed: true, aegis_spoke: true }, f); return NPCS.aegis_wg.quest(G); }, dw = (f) => { G.flags = Object.assign({ aegis_calmed: true, aegis_follow: true, part4: true }, f); return NPCS.aegis_dw.quest(G); };
        try { o.left = wg({}).choices[1].f(G); o.follow = wg({ aegis_follow: true }).text; o.fire = dw({}).text; o.kept = dw({ cloak_kept: true }).text; o.given = [wg({ aegis_follow: true, cloak_given: true }).text, dw({ cloak_given: true }).text]; } finally { G.flags = keep; }
        return o;
      });
      assert.ok(/eleventh peg/.test(r.left) && !/empty peg/.test(r.left), r.left);
      for (const k of ['follow', 'fire', 'kept']) assert.ok(/over the fingers of its left hand/.test(r[k]) && !/chest/.test(r[k]), k + ': ' + r[k]);
      assert.ok(r.given.every((t) => !/red cloak/.test(t)), JSON.stringify(r.given));
    });
    await step('(the Aegis) the end of Part Three and the start of Part Four say the same: folded in its left fist on the ladder (l.5502), and the cloak still on its peg if it was left', async () => {
      const r = await page.evaluate(() => {
        const o = {}, page_ = () => document.body.textContent.replace(/\s+/g, ' '), keep = Object.assign({}, G.flags), end = (f) => { Object.assign(G.flags, { aegis_calmed: false, aegis_follow: false, aegis_destroyed: false }, f); G.state = 'play'; bookOneEnd1(); return page_(); };
        o.follow = end({ aegis_calmed: true, aegis_follow: true }); o.left = end({ aegis_calmed: true }); G.flags = keep; return o;
      });
      assert.ok(/coming up the mast-ladder with a red cloak folded in its left fist/.test(r.follow) && !/held to its chest/.test(r.follow));
      assert.ok(/kneels by the eleventh peg, where the red cloak hangs/.test(r.left) && !/eleven empty pegs/.test(r.left));
    });
    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
