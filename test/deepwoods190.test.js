// Phase 190: the Deep Woods in the classic view. The Kestrel's crash (js/crash178.js, js/crash178m.js) drawn in the classic (raycast) view as solid
// shapes, from the same mesh the 3D view draws (js/deepwoods190.js bakes it into the engine's fine relief, js/engine.js), and the eye seated on
// the torn ground the first time the Deep Woods are entered (the cause of far14's two red checks since #80).
//   PREVIEW_URL=http://127.0.0.1:4190 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/deepwoods190.test.js
// Optional: BASE190=<commit> is the engine the "as before" frames come from (default 14dd93c1, main before this phase); skipped without git.
'use strict';
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let passed = 0, failed = 0;
function ok(cond, text) { if (cond) { passed++; console.log('PASS ' + text); } else { failed++; console.log('FAIL ' + text); } }
async function step(text, fn) { try { await fn(); passed++; console.log('PASS ' + text); } catch (e) { failed++; console.log('FAIL ' + text + ' -- ' + (e && e.message ? String(e.message).split('\n')[0] : e)); } }

const BASE = process.env.BASE190 || '14dd93c1';
function baseSource(file) {
  try { return cp.execFileSync('git', ['show', BASE + ':' + file], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; }
}

// ---------------------------------------------------------------- source
const html = read('index.html'), src = fs.existsSync(path.join(ROOT, 'js/deepwoods190.js')) ? read('js/deepwoods190.js') : '';
ok(src && !/Math\.random|localStorage|Date\.now|performance\.now/.test(src), 'deepwoods190 uses no random numbers, no clock and saves nothing');
ok((html.match(/js\/deepwoods190\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/deepwoods190.js') > html.indexOf('js/crash178m.js') && html.indexOf('js/deepwoods190.js') < html.indexOf('js/mast123.js'), 'index.html loads deepwoods190.js once, after crash178m.js and before mast123.js');

// ---------------------------------------------------------------- in the page
const PIN = () => {
  window.requestAnimationFrame = () => 0;
  const cap = window.__p190 = {};
  Engine.addPostHook((F) => { cap.fb = Uint32Array.from(F.fb); cap.db = Float32Array.from(F.dbuf); cap.mb = Uint8Array.from(F.mbuf); cap.w = F.w; cap.h = F.h; cap.hz = F.horizon; }, -1000);
  // one frame with every clock and random number pinned (as test/far14.test.js pins them)
  window.P190 = {
    pinned(ents, tod) {
      const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now;
      let sd = 7; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000;
      try {
        if (typeof FLORA !== 'undefined') { FLORA.hold(true); FLORA.T = 5; }
        for (const e of ents) { for (const k of Object.keys(e)) if (k.startsWith('anim') && typeof e[k] === 'number') e[k] = (k === 'animSX' || k === 'animSY' || k === 'animAlpha') ? 1 : 0; e.animSprite = null; e.animFlip = false; e._fb = 0; }
        PARTICLES.mapId = null; ANIM.dirLast = Engine.cam.dir; Engine.setTime(3.25); Engine.render(ents, tod);
      } finally { Math.random = rn; performance.now = pn; Date.now = dn; }
      return cap;
    },
    hash(d) { let x = 2166136261; for (let i = 0; i < d.length; i++) { x ^= d[i]; x = Math.imul(x, 16777619); } return x >>> 0; },
    still: () => G.ents.filter((e) => e.kind !== 'npc' && e.kind !== 'enemy' && (!e.transient || e._flora || e._p178c)),
    go(id, x, y, dir) { loadMap(id, x == null ? undefined : { x, y, dir }); G.state = 'play'; G.fadeT = 0; G.tod = 0.5; Weather.hold('clear'); Engine.cam.pitch = 0; Engine.cam.bob = 0; },
  };
  return true;
};

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function boot() {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(600000);
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if ((m.type() === 'warning' || m.type() === 'error') && /deepwoods190|crash178|engine|render hook/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 190; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4190') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof CRASH178 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Woods Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Next|Begin|Done|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => { try { closeModal(); hide('#event'); } catch (e) { /* none */ } });
    await page.evaluate(PIN);
    return page;
  }
  try {
    let page = await boot();
    const Q = (fn, arg) => page.evaluate(fn, arg);

    // ============================================================ the eye on the torn ground (far14's two red checks)
    await step('the first visit: the eye and the feet stand on the torn ground, and the first frame is the frame of every later visit', async () => {
      const r = await Q(() => {
        // as far14 does it: a fresh page, the preset it starts with, nothing switched
        const o = { visits: [] };
        for (let i = 0; i < 3; i++) {
          P190.go('deepwoods', 27.5, 30.5, -1.57); G.tod = 0.6;
          const c = P190.pinned(P190.still(), G.tod), g = G.map.groundAt(Engine.cam.x, Engine.cam.y);
          o.visits.push({ h: P190.hash(c.fb), d: P190.hash(new Uint32Array(c.db.buffer)), z: Engine.cam.z, g, feet: G.player.feet, laid: !!(G.map._p178c && G.map._p178c.laid) });
        }
        PRESETS.apply('medium');
        return o;
      });
      const v = r.visits;
      assert.ok(v.every((x) => x.laid), 'the earth is laid on every visit');
      assert.ok(v[0].g < -0.004, 'the camera stands in the torn ground at far14\'s own place (ground ' + v[0].g.toFixed(3) + ')');
      for (const x of v) { assert.ok(Math.abs(x.z - (x.g + 0.88)) < 1e-6, 'the eye is 0.88 over the torn ground (' + x.z.toFixed(4) + ' vs ' + (x.g + 0.88).toFixed(4) + ')'); assert.ok(Math.abs(x.feet - x.g) < 1e-6, 'the feet are on it'); }
      assert.equal(v[0].h, v[1].h, 'the first visit draws what the second does'); assert.equal(v[0].d, v[1].d, 'and to the same depth'); assert.equal(v[1].h, v[2].h);
    });
    await step('the switch: turned off or on while standing in the Deep Woods, or before entering them, the eye follows the ground', async () => {
      const r = await Q(() => {
        PRESETS.apply('medium'); GFX.crash178 = true; GFX.changed(); P190.go('deepwoods', 27.5, 30.5, -1.57);
        const at = () => ({ z: Engine.cam.z, g: G.map.groundAt(Engine.cam.x, Engine.cam.y), feet: G.player.feet });
        const o = { on: at() };
        GFX.crash178 = false; GFX.changed(); o.offLive = at();
        GFX.crash178 = true; GFX.changed(); o.onLive = at();
        GFX.crash178 = false; P190.go('deepwoods', 27.5, 30.5, -1.57); o.offLoad = at();   // flipped without telling anyone, then the map loaded
        GFX.crash178 = true; P190.go('oakhaven'); P190.go('deepwoods', 27.5, 30.5, -1.57); o.onLoad = at();
        PRESETS.apply('medium');
        return o;
      });
      for (const k of Object.keys(r)) { assert.ok(Math.abs(r[k].z - (r[k].g + 0.88)) < 1e-6, k + ': eye ' + r[k].z.toFixed(4) + ' over ground ' + r[k].g.toFixed(4)); assert.ok(Math.abs(r[k].feet - r[k].g) < 1e-6, k + ': feet'); }
      assert.ok(Math.abs(r.offLive.g) < 1e-6 && Math.abs(r.offLoad.g) < 1e-6, 'off, the ground there is flat again');
      assert.ok(r.on.g < -0.004 && Math.abs(r.onLive.g - r.on.g) < 1e-9 && Math.abs(r.onLoad.g - r.on.g) < 1e-9, 'on, it is the trench every time');
    });

    if (errors.length) console.log('ERRORS ' + JSON.stringify(errors.slice(0, 6)));
    ok(errors.length === 0, 'no page errors or warnings from the engine, crash178 or deepwoods190');
  } catch (e) { failed++; console.log('FAIL the run -- ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
