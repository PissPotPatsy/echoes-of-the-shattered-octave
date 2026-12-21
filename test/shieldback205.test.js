// test/shieldback205.test.js — Phase 205: the shield on your own arm is seen from behind (js/body21.js shieldBackArt and
// drawShield). The owner, 20 Dec 2026: "holding the shield ... it appears to be backwards and its held all wrong".
//   PREVIEW_URL=http://127.0.0.1:3905 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/shieldback205.test.js
// Seams: BODY21.shieldBackArt / shieldArt (the pictures), BODY21.shieldPose, render() with the classic view (what is drawn,
// in what order), PIXELHANDS110.climbArt (the fist). Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3905') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && typeof BODY21 === 'object' && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Shield');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => { window.requestAnimationFrame = () => 0; closeModal && closeModal(); G.state = 'play'; });

    await step('the back has the face\'s own outline, and none of the face: boards, not the red field or the queen', async () => {
      const r = await Q(() => {
        const p = G.player, out = {};
        for (const id of ['a_kite', 'a_buckler']) {
          p.armor = Object.assign({}, p.armor, { shield: id });
          const look = GEARLOOK21.of(p), f = BODY21.shieldArt(look), b = BODY21.shieldBackArt(look);
          const px = (cv) => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
          const F = px(f.canvas), B = px(b.canvas); let same = 0, n = 0, red = 0, ivory = 0, wood = 0;
          for (let i = 0; i < F.length; i += 4) {
            const fa = F[i + 3] > 128, ba = B[i + 3] > 128; n += fa ? 1 : 0; if (fa === ba) same++;
            if (!ba) continue;
            if (B[i] > 110 && B[i + 1] < 50 && B[i + 2] < 50) red++;                         // the kite's red field
            if (B[i] > 190 && B[i + 1] > 180 && B[i + 2] > 160) ivory++;                      // the queen's ivory
            if (B[i] > B[i + 1] && B[i + 1] > B[i + 2] && B[i] - B[i + 2] > 25) wood++;        // brown
          }
          out[id] = { same: same / (F.length / 4), n, red, ivory, wood, loop: !!b.loop, kind: b.kind, again: b === BODY21.shieldBackArt(look) };
        }
        return out;
      });
      for (const id of ['a_kite', 'a_buckler']) {
        const o = r[id];
        assert.ok(o.same > 0.995 && o.n > 1500 && o.again, id + ' outline ' + JSON.stringify(o));
        assert.ok(o.red < o.n * 0.01 && o.ivory < o.n * 0.01 && o.wood > o.n * 0.6, id + ' a back of boards ' + JSON.stringify(o));
      }
      assert.ok(r.a_kite.loop && !r.a_buckler.loop, 'a kite rides on a forearm loop; a buckler is held by its grip alone ' + JSON.stringify(r));
    });

    await step('in play (classic view): the back is drawn, then the fist on its grip, then the loop over the forearm; the fist sits on the grip', async () => {
      const r = await Q(() => {
        const p = G.player; p.weapons = ['sword']; p.weapon = 0; p.armor = Object.assign({}, p.armor, { hands: 'a_gloves', shield: 'a_kite' });
        if (typeof R3D !== 'undefined' && R3D.setMode) R3D.setMode('off');
        Engine.render = () => { Engine.ctx.fillStyle = '#334455'; Engine.ctx.fillRect(0, 0, VW, VIEW_H); };
        if (typeof FPHANDS !== 'undefined') { FPHANDS.st.lower = 0; FPHANDS.st.shown = 'sword'; }
        const l0 = BODY21.set.light; BODY21.setSwitch('light', false);
        const look = GEARLOOK21.of(p), b = BODY21.shieldBackArt(look), fs = PIXELHANDS110.climbArt(look, true).canvas;
        const seen = [], at = {}; const dI = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (img) {
          if (this === Engine.ctx && img && (img === b.canvas || img === fs || img === b.loop)) { const k = img === fs ? 'f' : img === b.loop ? 'l' : 'b'; seen.push(k); const m = this.getTransform(); at[k] = [m.e, m.f]; }
          return dI.apply(this, arguments);
        };
        const n0 = BODY21.stats.drawn.shield;
        try { render(); } finally { CanvasRenderingContext2D.prototype.drawImage = dI; BODY21.setSwitch('light', l0); }
        // where the grip should be on the screen, from the pose
        const art = BODY21.shieldArt(look), q = BODY21.shieldPose(art), sx = q.s * 0.86, sy = q.s, k = Engine.canvas.width / VW;
        const gx = q.x + ((b.gripX - art.hx) * Math.cos(q.r) - (b.gripY - art.hy) * Math.sin(q.r)) * sx, gy = q.y + ((b.gripX - art.hx) * Math.sin(q.r) + (b.gripY - art.hy) * Math.cos(q.r)) * sy;
        return { seen: seen.join(''), shield: BODY21.stats.drawn.shield - n0, fist: at.f && at.b && [at.f[0] - at.b[0], at.f[1] - at.b[1]], grip: [(gx - q.x) * k, (gy - q.y) * k], k };   // both from the shield's centre (the view's own offset aside)
      });
      assert.strictEqual(r.seen, 'bfl', JSON.stringify(r));
      assert.strictEqual(r.shield, 1, JSON.stringify(r));
      assert.ok(r.fist && Math.hypot(r.fist[0] - r.grip[0], r.fist[1] - r.grip[1]) < 3 * r.k, 'the fist is drawn at the grip ' + JSON.stringify(r));
    });

    await step('raised on guard it comes in toward the middle; a buckler on guard is pushed out (smaller), a kite drawn nearer (bigger)', async () => {
      const r = await Q(() => {
        const p = G.player, out = {};
        for (const id of ['a_kite', 'a_buckler']) {
          p.armor = Object.assign({}, p.armor, { shield: id });
          const art = BODY21.shieldArt(GEARLOOK21.of(p)); BODY21.WS.gk = 0; const a = BODY21.shieldPose(art); BODY21.WS.gk = 1; const g = BODY21.shieldPose(art); BODY21.WS.gk = 0;
          out[id] = { rest: [a.x, a.y, a.s], guard: [g.x, g.y, g.s] };
        }
        return out;
      });
      for (const id of ['a_kite', 'a_buckler']) assert.ok(r[id].guard[0] > r[id].rest[0] + 40 && r[id].guard[1] < r[id].rest[1], id + ' ' + JSON.stringify(r));
      assert.ok(r.a_buckler.guard[2] < r.a_buckler.rest[2] && r.a_kite.guard[2] > r.a_kite.rest[2], JSON.stringify(r));
    });

    await step('no page errors', async () => { assert.deepStrictEqual(errors, []); });
  } finally { await browser.close(); }
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
