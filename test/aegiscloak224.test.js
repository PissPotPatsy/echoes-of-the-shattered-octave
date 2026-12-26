// test/aegiscloak224.test.js — Phase 224: when the Aegis has the red cloak over its left hand, and when it has not.
//   PREVIEW_URL=http://127.0.0.1:3925 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/aegiscloak224.test.js [picture.png]
// Seams: the choices a player picks (NPCS.aegis_wg / aegis_dw quest), loadMap and update, the sprite of whoever stands there,
// snapshotGame / restoreGame, and the painted figure (PAINTFOLK.frame). Never starts a server.
'use strict';
const assert = require('assert'), fs = require('fs');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3925') + '/index.html?nosw=1', SHOT = process.argv[2];
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/machines222:|cutter68:|herald66:/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Orry');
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
      window.__go = (map, x, y, dir) => { loadMap(map, { x, y, dir: dir || 0 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; };
      window.__step = (n) => { for (let i = 0; i < (n || 1); i++) { G.state = 'play'; G.player.hp = G.player.hpMax; update(1 / 60); } };
      window.__of = (id) => { const e = G.ents.find((q) => q.id === id || (q._h66 || q._c68) === id); return e ? e.sprite : 'nobody'; };
      window.__pick = (npc, re) => { let q = NPCS[npc].quest(G), c = (q.choices || []).find((k) => re.test(k.t)); if (!c) { q = NPCS[npc].quest(G); c = (q.choices || []).find((k) => re.test(k.t)); } return c.f(G); };
      // reds in a figure's picture: the cloak's cloth, which nothing else on it is
      window.__red = (id, o) => { const s = PAINTFOLK.frame(id, 'idle', 0, o); let n = 0; for (const p of s.data) if (p >>> 24) { const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255; if (r > 90 && r > 2.4 * Math.max(g, b)) n++; } return n; };
      window.__shot = (id) => { const e = G.ents.find((q) => q.id === id), c = Engine.cam; const a = e.facing; c.x = e.x + Math.cos(a) * 2.3; c.y = e.y + Math.sin(a) * 2.3; c.dir = a + Math.PI; c.pitch = 0; UPG.tutorial = false; document.querySelectorAll('#log, #hint, #msgs').forEach((q) => { q.style.visibility = 'hidden'; }); };
    });
    const shots = []; const shoot = async (id, words) => { if (!SHOT) return; await Q((k) => { PRESETS.apply('cinematic'); G.tod = 0.45; if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear'); __step(20); document.querySelectorAll('.p_toast, #banner, #toast').forEach((q) => q.remove()); __shot(k); __step(2); __shot(k); render(); }, id); await page.waitForTimeout(600); await Q((k) => { __shot(k); render(); }, id); shots.push([words, (await page.screenshot()).toString('base64')]); };

    await step('the one in the alcove and the one that fights have no cloak', async () => {
      const r = await Q(() => { delete G.flags.aegis_awake; __go('cloister', 9.5, 12); __step(2); const deco = G.ents.find((e) => e.kind === 'deco' && e.sprite === 'aegis'); G.flags.aegis_awake = true; __step(30); const foe = G.ents.find((e) => e.kind === 'enemy' && e.type === 'aegis');
        G.flags.aegis_follow = true; __step(30); const o = { deco: !!deco, foe: foe.sprite, still: deco.sprite }; delete G.flags.aegis_follow; return o; });
      assert.deepStrictEqual(r, { deco: true, foe: 'aegis', still: 'aegis' });
    });
    await step('calmed, by its risers, the cloak is still on the peg', async () => {
      const r = await Q(() => { Object.assign(G.flags, { aegis_calmed: true, aegis_done: true, aegis_how: 'you' }); __go('cloister', 9.5, 6); __step(2); return __of('aegis_wg'); });
      assert.strictEqual(r, 'aegis'); await shoot('aegis_wg', 'Calmed: the cloak is on its peg');
    });
    // (Phase 225) js/data.js says "It kneels by the empty risers", and until it is told to come it does: it used to be drawn standing
    const tall = () => Q(() => animDirectionalSprite(G.ents.find((q) => q.id === 'aegis_wg')).sprite.hs);   // its height as drawn, a standing one's being 1
    let knelt = 0;
    await step('calmed, by its risers, it is on its knee, as the words say', async () => {
      knelt = await tall(); assert.ok(knelt < 0.85, 'its height, a standing one being 1: ' + knelt);
    });
    await step('told to come, it takes the cloak, and has it at the next step', async () => {
      const r = await Q(() => { const said = __pick('aegis_wg', /singers are on the ship/); const before = __of('aegis_wg'); __step(1); return { said: /takes the red cloak off the eleventh peg/.test(said), before, after: __of('aegis_wg') }; });
      assert.deepStrictEqual(r, { said: true, before: 'aegis', after: 'aegis_cloak' });
      const up = await tall(); assert.ok(up > 0.98, 'and it stands: ' + up);
    });
    await step('on the Kestrel, in the camp and in the Herald\'s ring it carries it', async () => {
      const r = await Q(() => { const o = {}, f = G.flags;
        f.part3 = true; KESTREL16.cfg.on = true; f.c68 = 2; __go(CUTTER68.DECK, 16.5, 14); __step(2); o.deck = __of('aegis'); delete f.c68; for (const k of Object.keys(f)) if (/^c68/.test(k)) delete f[k];
        f.part4 = true; __go('deepwoods', 30, 42); __step(2); o.camp = __of('aegis_dw');
        f.h66 = 1; __go('deepwoods', 30, 46); HERALD66.stageMap(G.map); __step(1); o.ring = __of('aegis'); delete f.h66; HERALD66.stageMap(G.map); return o; });
      assert.deepStrictEqual(r, { deck: 'aegis_cloak', camp: 'aegis_cloak', ring: 'aegis_cloak' });
    });
    await step('it keeps it when nobody at the fire can tell it whose it was', async () => {
      const r = await Q(() => { delete G.flags.sable_with; __go('deepwoods', 30, 42); __pick('aegis_dw', /Sit with it/); __step(2); const s = __of('aegis_dw'); delete G.flags.cloak_kept; return s; });
      assert.strictEqual(r, 'aegis_cloak'); await shoot('aegis_dw', 'Following: it carries the cloak');
    });
    await step('a save holds nothing new, and a loaded one shows it with the cloak', async () => {
      const r = await Q(() => { const t = JSON.stringify(snapshotGame()); restoreGame(JSON.parse(t)); G.state = 'play'; return { word: /aegis_cloak/.test(t), after: __of('aegis_dw'), key: 'cloak224' in G.flags }; });
      assert.deepStrictEqual(r, { word: false, after: 'aegis_cloak', key: false });
    });
    await step('the cloth is seen from the front, its left and behind, and never on the bare one', async () => {
      const r = await Q(() => ({ held: [0, 1, 2, 3, 4].map((o) => __red('aegis_cloak', o)), bare: [0, 1, 2, 3, 4, 5, 6, 7].map((o) => __red('aegis', o)), size: [Engine.sprites.aegis.h, Engine.sprites.aegis_cloak.h] }));
      assert.ok(r.held.every((n) => n > 150), 'held ' + r.held); assert.ok(r.bare.every((n) => n < 5), 'bare ' + r.bare); assert.strictEqual(r.size[0], r.size[1]);
    });
    await step('once it has given Sable the cloak it has none, there or anywhere', async () => {
      const r = await Q(() => { G.flags.sable_with = true; __go('deepwoods', 30, 42); const said = __pick('aegis_dw', /Ask Sable/); __step(1); const o = { said: /holds out the red cloak, and she takes it/.test(said), camp: __of('aegis_dw') }; __go('cloister', 9.5, 6); __step(1); o.cloister = __of('aegis_wg'); __go('deepwoods', 30, 42); __step(1); o.again = __of('aegis_dw'); return o; });
      assert.deepStrictEqual(r, { said: true, camp: 'aegis', cloister: 'aegis', again: 'aegis' }); await shoot('aegis_dw', 'Given to Sable: its hands are empty');
    });
    await step('no page errors', async () => assert.deepStrictEqual(errors, []));
    if (SHOT && shots.length === 3) {
      const b = await Q(async (L) => { const c = document.createElement('canvas'); c.width = 3 * 560 + 20; c.height = 530 + 44; const g = c.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, c.width, c.height); g.font = '20px sans-serif'; g.fillStyle = '#eee';
        for (let i = 0; i < 3; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + L[i][1]; await im.decode(); g.drawImage(im, 360, 0, 560, 530, i * 570, 44, 560, 530); g.fillText(L[i][0], i * 570 + 10, 29); } return c.toDataURL('image/png').split(',')[1]; }, shots);
      fs.writeFileSync(SHOT, Buffer.from(b, 'base64'));
    }
  } catch (e) { failed++; console.log('FAIL the run: ' + (e && e.stack || e)); }
  await browser.close(); console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
