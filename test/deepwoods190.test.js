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
// what the fine relief may add to one Cinematic classic frame (640 x 300) on the test machine without slowdown; measured at 4x slowdown in the record
const BUDGET_MS = +(process.env.BUDGET190 || 6);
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

    // ============================================================ the crash in the classic view
    const VIEWS = { furrow: [28.35, 24.6, 1.80], low: [27.2, 33.0, 1.82], wreck: [26.9, 39.0, 2.05], roof: [29.5, 17.5, -1.9], spawn: [27.5, 30.5, -1.57] };
    await step('present: on the first classic frame the crash is baked into the fine relief (the furrow\'s ground, the House\'s roof and door), and the frame shows it', async () => {
      const r = await Q((V) => {
        PRESETS.apply('medium'); GFX.crash178 = true; GFX.changed();
        P190.go('deepwoods', V.furrow[0], V.furrow[1], V.furrow[2]);
        const m = G.map, before = !!m.fine;
        const a = P190.pinned(P190.still(), 0.5), fa = { fb: Uint32Array.from(a.fb), db: Float32Array.from(a.db), mb: Uint8Array.from(a.mb) };
        const f = m.fine, n = [0, 0, 0, 0]; if (f) for (let i = 0; i < f.mask.length; i++) n[f.mask[i]]++;
        // what the same eye sees with the fine relief put aside (the map's own coarser heights only)
        const keep = m.fine; m.fine = null; DEEPWOODS190.hold(true);
        Engine.scanRelief(m); const b = P190.pinned(P190.still(), 0.5); DEEPWOODS190.hold(false); m.fine = keep; Engine.scanRelief(m);
        let changed = 0, ground = 0; for (let i = 0; i < b.fb.length; i++) { if (fa.mb[i] === 5) ground++; if (fa.mb[i] === 5 && Math.abs(fa.db[i] - b.db[i]) > 0.05) changed++; }
        // the roof: a column through the House's middle, seen from the south, reaches higher than the walls' own tops
        P190.go('deepwoods', V.roof[0], V.roof[1], V.roof[2]); const c = P190.pinned(P190.still(), 0.5);
        let roofRows = 0; for (let y = 0; y < c.hz; y++) { const o = y * c.w + (c.w >> 1); if (c.mb[o] === 5 && c.db[o] < 30) roofRows++; }
        return { before, has: !!f, n, cells: f && f.cells, texels: f && f.texels, R: f && f.R, under: !!(f && f.under), changed, ground, roofRows, maxTop: m.maxTop, maxZ: f && f.maxZ };
      }, VIEWS);
      assert.equal(r.has, true, 'the Deep Woods carry a fine relief once the crash is laid and a classic frame is drawn');
      assert.ok(r.n[1] >= 200, 'open ground cells: ' + r.n[1]); assert.ok(r.n[2] >= 100, 'the House\'s cells: ' + r.n[2]); assert.equal(r.n[3], 1, 'and its door');
      assert.ok(r.texels > 1e6, 'the mesh is in the pictures (' + r.texels + ' texels)');
      assert.ok(r.maxTop >= r.maxZ - 1e-6, 'the relief walk knows how high it reaches');
      assert.ok(r.changed > r.ground * 0.15, 'along the furrow, ' + r.changed + ' of ' + r.ground + ' ground pixels stand where the coarse heights did not put them');
      assert.ok(r.roofRows > 0, 'from the south, the roof is drawn above the horizon (' + r.roofRows + ' rows)');
    });
    await step('aligned with the 3D mesh: the fine heights are the mesh seen from above, and every classic ground pixel in it lies on that surface', async () => {
      const r = await Q((V) => {
        const m = G.map, P = m._p178c.plan, M = P.mesh, f = m.fine, NT = M.length / 36, DW = DEEPWOODS190;
        // the mesh's upper envelope at a point, the hard way (every triangle), for what a cell of that kind takes
        const env = (x, y, kind, base) => { let z = -Infinity; const lim = kind === 1 ? m.groundAt(Math.floor(x) + 0.5, Math.floor(y) + 0.5) + 0.9 : Infinity;
          for (let t = 0; t < NT; t++) { const o = t * 36, ax = M[o], ay = M[o + 1], bx = M[o + 12], by = M[o + 13], qx = M[o + 24], qy = M[o + 25];
            if (x < Math.min(ax, bx, qx) - 1e-6 || x > Math.max(ax, bx, qx) + 1e-6 || y < Math.min(ay, by, qy) - 1e-6 || y > Math.max(ay, by, qy) + 1e-6) continue;
            const az = M[o + 2], bz = M[o + 14], qz = M[o + 26]; if (Math.min(az, bz, qz) > lim) continue;
            const det = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax); if (Math.abs(det) < 1e-7) continue;
            const l1 = ((x - ax) * (qy - ay) - (y - ay) * (qx - ax)) / det, l2 = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / det, l0 = 1 - l1 - l2;
            if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue; const pz = az * l0 + bz * l1 + qz * l2; if (pz > z) z = pz; }
          return Math.max(z, base); };
        // 1. heights: grid vertices of sampled cells, away from the seams (where two cells take the higher of the two)
        let n = 0, bad = 0, worst = 0; const R = f.R;
        const cells = []; for (let i = 0; i < f.mask.length; i++) if (f.mask[i]) cells.push(i);
        for (let k = 0; k < cells.length; k += 9) { const ci = cells[k], cx = ci % m.w, cy = (ci / m.w) | 0, kind = f.mask[ci], c = m.get(cx, cy);
          for (const [i, j] of [[2, 3], [5, 5], [3, 6], [6, 2]]) { const x = cx + i / R, y = cy + j / R;
            const base = kind === 1 ? DW.ownGround(m, cx, cy, i / R, j / R) : kind === 3 ? m.groundAt(cx + 0.5, cy + 0.5) + 1 : (typeof c.top === 'number' ? c.top : m.groundAt(cx + 0.5, cy + 0.5) + 1);
            const e = env(x, y, kind, base), z = f.z[ci][j * (R + 1) + i], d = Math.abs(e - z); n++; if (d > 1e-3) bad++; if (d > worst) worst = d; } }
        // 2. the classic frame: a ground pixel's distance and row put it at a height; the mesh's envelope there is that height
        const out = { n, bad, worst, px: 0, near: 0, far: [] };
        for (const v of ['low', 'wreck']) {
          P190.go('deepwoods', V[v][0], V[v][1], V[v][2]); const c = P190.pinned(P190.still(), 0.5), cam = Engine.cam;
          const dx = Math.cos(cam.dir), dy = Math.sin(cam.dir), px0 = -dy * 0.66, py0 = dx * 0.66;
          for (let y = c.hz + 4; y < c.h; y += 7) for (let x = 3; x < c.w; x += 11) { const o = y * c.w + x; if (c.mb[o] !== 5) continue;
            const t = c.db[o] - Engine.SURF_BIAS; if (t > 8) continue; const camX = 2 * x / c.w - 1, wx = cam.x + t * (dx + px0 * camX), wy = cam.y + t * (dy + py0 * camX);
            const ci = Math.floor(wy) * m.w + Math.floor(wx); if (f.mask[ci] !== 1) continue;
            // exact perspective: the row's height at that distance (the engine solves the same equation per row)
            const zr = cam.z - (y + 0.5 - c.hz) * t / c.h, ze = env(wx, wy, 1, DW.ownGround(m, Math.floor(wx), Math.floor(wy), wx - Math.floor(wx), wy - Math.floor(wy)));
            out.px++; if (Math.abs(zr - ze) < 0.05 + 0.01 * t) out.near++; else if (out.far.length < 5) out.far.push([v, x, y, +t.toFixed(2), +zr.toFixed(3), +ze.toFixed(3)]); } }
        return out;
      }, VIEWS);
      assert.ok(r.n >= 100 && r.bad === 0, r.bad + ' of ' + r.n + ' grid heights are not the mesh\'s (worst ' + r.worst.toFixed(4) + ')');
      assert.ok(r.px >= 150, 'enough ground pixels on fine cells to judge (' + r.px + ')');
      assert.ok(r.near >= r.px * 0.93, r.near + ' of ' + r.px + ' classic ground pixels lie on the mesh within 5 cm + 1%: ' + JSON.stringify(r.far));
    });
    await step('deterministic: taken up and laid again, or laid on another visit, the bake is the same to the bit, and it draws no random number', async () => {
      const r = await Q(() => {
        const m = G.map, f = m.fine, hashOf = (f) => { let x = 2166136261; const mix = (v) => { x ^= v; x = Math.imul(x, 16777619); };
          for (let i = 0; i < f.mask.length; i++) { if (!f.mask[i]) continue; mix(i); mix(f.mask[i]); for (const v of new Uint32Array(f.z[i].buffer)) mix(v); for (const v of f.tex[i]) mix(v); for (const v of new Uint32Array(f.nrm[i].buffer.slice(0))) mix(v); } return x >>> 0; };
        const h0 = hashOf(f);
        GFX.crash178 = false; GFX.changed(); P190.go('deepwoods', 27.5, 30.5, -1.57); P190.pinned(P190.still(), 0.5); const gone = !G.map.fine;
        GFX.crash178 = true; GFX.changed(); P190.go('oakhaven'); P190.go('deepwoods', 27.5, 30.5, -1.57); P190.pinned(P190.still(), 0.5);
        const h1 = hashOf(G.map.fine);
        // the module's own work, alone: a bake, a fresh sync and the hook's light (laying and loading are crash178's and the game's)
        let rolls = 0; const rn = Math.random; Math.random = () => { rolls++; return rn(); };
        const t0 = performance.now(); const again = DEEPWOODS190.bake(G.map, G.map._p178c.plan.mesh), ms = performance.now() - t0;
        G.map.fine.serial = -1; DEEPWOODS190.sync(G.map); DEEPWOODS190.lightOf(0.3, { cloud: 0.5 });
        Math.random = rn;
        return { h0, h1, h2: hashOf(again), gone, rolls, ms };
      });
      assert.equal(r.gone, true, 'off, the fine relief is gone');
      assert.equal(r.h1, r.h0, 'laid again, the same bake'); assert.equal(r.h2, r.h0, 'baked again, the same');
      assert.equal(r.rolls, 0, 'no random number drawn while laying, baking and drawing (' + r.rolls + ')');
      console.log('NOTE bake ' + r.ms.toFixed(0) + ' ms');
    });
    const baseSrc = baseSource('js/engine.js');
    if (baseSrc) {
      await step('as before: with the torn earth off, the Deep Woods (and, with it on, every other place) draw exactly what the engine before this phase drew', async () => {
        const r = await Q(({ src, V }) => {
          const realR = Math.random; Math.random = () => 0.5; const E2 = new Function(src + '\nreturn Engine;')(); Math.random = realR;
          for (const k in Engine.textures) E2.textures[k] = Engine.textures[k]; for (const k in Engine.sprites) E2.sprites[k] = Engine.sprites[k];
          const out = [];
          const cases = [['deepwoods', false, V.furrow], ['deepwoods', false, V.wreck], ['deepwoods', false, V.spawn], ['oakhaven', true, [23.5, 20.5, -1.57]], ['clearing', true, [20.5, 32.5, -1.5708]]];
          for (const scale of [1, 2]) for (const [id, crash, v] of cases) {
            PRESETS.apply('medium'); GFX.scale = scale; Engine.setScale(scale); E2.setScale(scale);
            for (const k of GFX.FX) GFX[k] = false; GFX.crash178 = crash; GFX.changed();
            P190.go(id, v[0], v[1], v[2]);
            const wx = { haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 };
            Engine.setWeather(wx); Engine.setTime(3.25); Engine.setFlicker(1); E2.setWeather(wx); E2.setMap(G.map); Object.assign(E2.cam, Engine.cam); E2.setTime(3.25); E2.setFlicker(1); E2.setLook({ fogK: 1 }); Engine.setLook({ fogK: 1 });
            // the sky hooks of this page draw over the sky, some with a depth (the old engine alone has none), so the frames are compared
            // where the walk draws: the depth and the colour of every ground and wall pixel of either
            Engine.render([], 0.5); const a = Uint32Array.from(window.__p190.fb), ad = Float32Array.from(window.__p190.db), am = Uint8Array.from(window.__p190.mb), W = 320 * scale;
            E2.render([], 0.5); const px = new Uint32Array(Engine.ctx.getImageData(0, 0, W, 150 * scale).data.buffer);
            let nd = 0, nc = 0, walk = 0;
            for (let i = 0; i < a.length; i++) {
              const x = (i % W + 0.25) / scale, y = ((i / W | 0) + 0.25) / scale, d2 = E2.depthAt(x, y), m2 = E2.materialAt(x, y);
              if ((am[i] === 4 || am[i] === 5 || m2 === 4 || m2 === 5) && !(ad[i] === d2 || (ad[i] >= 1e8 && d2 >= 1e8))) nd++;
              if ((am[i] === 4 || am[i] === 5) && am[i] === m2) { walk++; if (a[i] !== px[i]) nc++; } else if ((am[i] === 4 || am[i] === 5) !== (m2 === 4 || m2 === 5)) nc++;
            }
            out.push({ c: id + (crash ? '' : '/off') + '/' + scale, nd, nc, walk, fine: !!G.map.fine });
          }
          PRESETS.apply('medium');
          return out;
        }, { src: baseSrc, V: VIEWS });
        const bad = r.filter((x) => x.nd || x.nc || x.walk < 1000 || (x.c.startsWith('deepwoods') && x.fine));
        assert.equal(bad.length, 0, JSON.stringify(bad));
      });
    } else console.log('NOTE git history for ' + BASE + ' not available: the "as before" comparison was skipped');
    await step('the cost: along the furrow, at the wreck and before the roof, the fine relief adds at most its budget to a Cinematic classic frame', async () => {
      const r = await Q((V) => {
        PRESETS.apply('cinematic'); GFX.crash178 = true; GFX.changed();
        const out = {};
        for (const v of ['furrow', 'wreck', 'roof', 'spawn']) {
          P190.go('deepwoods', V[v][0], V[v][1], V[v][2]); P190.pinned(P190.still(), 0.5);
          const m = G.map, keep = m.fine, ents = P190.still();
          const time = (fine) => { m.fine = fine; DEEPWOODS190.hold(!fine); Engine.scanRelief(m); const ts = []; for (let i = 0; i < 9; i++) { const t0 = performance.now(); Engine.render(ents, 0.5); ts.push(performance.now() - t0); } DEEPWOODS190.hold(false); m.fine = keep; Engine.scanRelief(m); ts.sort((a, b) => a - b); return ts[4]; };
          const a = [], b = [];
          for (let k = 0; k < 3; k++) { b.push(time(null)); a.push(time(keep)); }
          a.sort((x, y) => x - y); b.sort((x, y) => x - y);
          out[v] = { with: +a[1].toFixed(2), without: +b[1].toFixed(2), add: +(a[1] - b[1]).toFixed(2) };
        }
        PRESETS.apply('medium');
        return out;
      }, VIEWS);
      console.log('NOTE cost (ms, median, this machine, no slowdown) ' + JSON.stringify(r));
      for (const v of Object.keys(r)) assert.ok(r[v].add <= BUDGET_MS, v + ': the fine relief adds ' + r[v].add + ' ms (budget ' + BUDGET_MS + ')');
    });

    if (errors.length) console.log('ERRORS ' + JSON.stringify(errors.slice(0, 6)));
    ok(errors.length === 0, 'no page errors or warnings from the engine, crash178 or deepwoods190');
  } catch (e) { failed++; console.log('FAIL the run -- ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
