// Phase 147: Battery Six, its stair on the wall-walk, and the Chaplain's Sermon, into screenshots/p147/147-*.jpg (JPEG, q 85), 1280 x 800.
//   PREVIEW_URL=http://127.0.0.1:4232 tools/dev/browser.sh node tools/dev/shots147.js [OUTDIR] [name ...]
// Names: battery batteryside stair stairface halls sermon (default: all). The 3D view in Cinematic.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] && !/^[a-z]+$/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '..', '..', 'screenshots', 'p147');
const ONLY = process.argv.slice(2).filter((a) => /^[a-z]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') { const t = m.text(); if (/canopy|light21|shader/i.test(t)) console.log('[console]', t.slice(0, 400)); } });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    closeModal(); hide('#event'); G.state = 'play';
    window.__realEvent = window.showEvent;
    PRESETS.apply('cinematic'); GFX.canopyTwinkle = true;
    R3D.setMode('on', { noSave: true });
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.SH = {
      cls(id) { const p = G.player; p.cls = CLASSES.find((c) => c.id === id); p.glassed = id === 'blade'; G.glassLock = 0; },
      at(map, x, y, dir, tod, day) {
        G.state = 'paused'; G.tod = tod; if (typeof day === 'number') G.day = day; loadMap(map, { x, y, dir }); G.fadeT = 0; G.tod = tod;
        Engine.cam.pitch = 0; Engine.cam.bob = 0; G.vel.x = G.vel.y = 0; try { Weather.hold('clear'); } catch (e) { /* none */ }
        for (const e of G.ents) if (e && e.kind === 'enemy') { e.state = 'idle'; e.stun = 1e6; }
        G.state = 'play';
      },
      step(n) { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; pin(() => update(0.05)); } },
      place(x, y, dir, a) { const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = 0; G.vel.x = G.vel.y = 0; if (a) { if (R3D.mode && R3D.mode() !== 'off' && R3D.camera) R3D.camera.setAngle(a); else c.pitch = Math.min(110, 242.42 * Math.tan(a)); } },
      frame() { G.state = 'play'; pin(() => render()); pin(() => render()); pin(() => render()); },
      clearMsgs() { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; },
      t(v) { G.animT = v; if (typeof Engine !== 'undefined') Engine.animT = v; },
    };
  });
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const gameBox = async () => page.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const settle3d = async () => { for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await ev(() => SH.frame()); } };
  const shot = async (name, whole) => { const clip = whole ? await gameBox() : await canvasBox(); const f = path.join(OUT, '147-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote', f); };
  const pathY = (x) => 11 + Math.round(4 * Math.sin(x * 0.12) + 1.5 * Math.sin(x * 0.31 + 1));   // js/willows146.js's causeway
  const scene = async (name, map, x, y, dir, pitch, tod, mode) => {
    if (!want(name)) return;
    console.log(name, JSON.stringify(await ev(([map, x, y, dir, pitch, tod, mode]) => {
      if (mode === 'classic') { PRESETS.apply('medium'); R3D.setMode('off', { noSave: true }); } else { PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); }
      GFX.canopyTwinkle = true;
      SH.at(map, x, y, dir, tod); SH.step(4); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame();
      return { map: G.mapId, x: Engine.cam.x, y: Engine.cam.y };
    }, [map, x, y, dir, pitch, tod, mode])));
    if (mode !== 'classic') await settle3d();
    await shot(name);
  };
  // a twinkle loop: N frames over one CANOPY146.LOOP, Engine.setTime moving the clock; frames to OUT/<name>/fNNN.png
  const gif = async (name, map, x, y, dir, a, tod, n) => {
    if (!want(name)) return;
    await ev(([map, x, y, dir, a, tod]) => { PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); GFX.canopyTwinkle = true; SH.at(map, x, y, dir, tod); SH.step(4); SH.place(x, y, dir, a); SH.clearMsgs(); }, [map, x, y, dir, a, tod]);
    const dir2 = path.join(OUT, name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev((t) => { Engine.setTime(t); SH.frame(); }, i * 12 / n);
      await page.waitForTimeout(60); await ev((t) => { Engine.setTime(t); SH.frame(); }, i * 12 / n);
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  await scene('battery', 'p147_battery', 1.7, 5.5, 0, 0.04, 0.55);
  await scene('batteryside', 'p147_battery', 2.2, 8.2, -0.55, 0.04, 0.55);
  { const v = await ev(() => { const m = G.maps.p100_wall, d = m.entities.find((e) => e._p147 === 'stair'), k = (x, y) => m._p100.kind[(y | 0) * m.w + (x | 0)];
      for (const r of [4, 3.5, 3, 2.5]) for (const s of [1, -1]) { const a = BATTERY147.SPOT.out + s * Math.PI / 2, x = d.x + Math.cos(a) * r, y = d.y + Math.sin(a) * r; if (k(x, y) === 4) return { x, y, dir: Math.atan2(d.y - y, d.x - x) }; }
      return { x: BATTERY147.SPOT.x, y: BATTERY147.SPOT.y, dir: BATTERY147.SPOT.out + Math.PI }; });
    await scene('stair', 'p100_wall', v.x, v.y, v.dir, 0.02, 0.55); }
  { const sp = await ev(() => Object.assign({}, BATTERY147.SPOT)); await scene('stairface', 'p100_wall', sp.x + Math.cos(sp.out) * 1.2, sp.y + Math.sin(sp.out) * 1.2, sp.out + Math.PI, 0.1, 0.55); }
  await scene('halls', 'p100_halls', 9.0, 20.2, 2.75, 0.06, 0.55);
  if (want('sermon')) { await ev(() => { G.state = 'play'; window.showEvent = window.__realEvent; BATTERY147.readSermon(); }); await page.waitForTimeout(400); await shot('sermon', true); }
  await browser.close();
})();
