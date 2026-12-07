// Phase 146: the Weeping Canopy over the Grove and under it, into screenshots/p146/146-*.jpg (JPEG, q 85), 1280 x 800.
//   PREVIEW_URL=http://127.0.0.1:4232 tools/dev/browser.sh node tools/dev/shots146.js [OUTDIR] [name ...]
// Names: walks colonnade walksnight plaza doorway gifcourt court courtnight courtc under undernight underlevel courtlevel yard (default: all). Each is the 3D view in Cinematic but courtc (classic, Medium).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] && !/^[a-z]+$/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '..', '..', 'screenshots', 'p146');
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
  const shot = async (name, whole) => { const clip = whole ? await gameBox() : await canvasBox(); const f = path.join(OUT, '146-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote', f); };
  await page.waitForFunction(() => CANOPY146.skies().court && CANOPY146.skies().court.ready && CANOPY146.skies().under && CANOPY146.skies().under.ready, null, { timeout: 120000 });
  const pathY = (x) => 11 + Math.round(4 * Math.sin(x * 0.12) + 1.5 * Math.sin(x * 0.31 + 1));   // js/willows146.js's causeway
  const scene = async (name, map, x, y, dir, pitch, tod, mode) => {
    if (!want(name)) return;
    console.log(name, JSON.stringify(await ev(([map, x, y, dir, pitch, tod, mode]) => {
      if (mode === 'classic') { PRESETS.apply('medium'); R3D.setMode('off', { noSave: true }); } else { PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); }
      GFX.canopyTwinkle = true;
      SH.at(map, x, y, dir, tod); SH.step(4); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame();
      return { map: G.mapId, stats: Object.assign({}, CANOPY146.stats) };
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
  await gif('gifcourt', 'whispergrove', 26.5, 12.5, -Math.PI / 2 + 0.25, 0.45, 0.93, 72);
  await scene('court', 'whispergrove', 24.5, 36.5, -Math.PI / 2, 0.78, 0.76);
  await scene('courtnight', 'whispergrove', 24.5, 36.5, -Math.PI / 2, 0.78, 0.95);
  await scene('courtc', 'whispergrove', 24.5, 36.5, -Math.PI / 2, 0.42, 0.76, 'classic');
  await scene('under', 'p146_under', 20.5, 24.5, -Math.PI / 2, 0.78, 0.76);
  await scene('undernight', 'p146_under', 20.5, 24.5, -Math.PI / 2, 0.78, 0.95);
  await scene('underlevel', 'p146_under', 20.5, 22.5, -Math.PI / 2, 0.12, 0.8);
  await scene('courtlevel', 'whispergrove', 26.5, 12.5, -Math.PI / 2 + 0.25, 0.3, 0.77);
  await scene('walks', 'p146_walks', 14.5, pathY(14) + 0.5, 0.15, 0.06, 0.77);
  await scene('colonnade', 'p146_walks', 24.5, pathY(24) + 0.5, 0.05, 0.04, 0.8);
  await scene('walksnight', 'p146_walks', 34.5, pathY(34) + 0.5, 0.0, 0.08, 0.95);
  await scene('plaza', 'p146_willows', 3.5, 17.5, 0, 0.05, 0.76);
  await scene('doorway', 'p146_willows', 20.5, 4.6, -Math.PI / 2, 0.02, 0.74);
  await scene('cordon', 'p146_cordon', 13.5, 15.5, Math.PI / 2, 0.04, 0.62);
  await scene('barrier', 'p146_cordon', 13.0, 23.2, Math.PI / 2 + 0.15, 0.02, 0.74);
  await scene('reyes', 'p146_cordon', 12.6, 20.6, Math.PI + 0.35, 0.02, 0.62);
  await scene('hut', 'p146_hut', 5.3, 3.4, Math.PI - 0.12, 0.08, 0.62);
  await scene('cordonnight', 'p146_cordon', 13.5, 20.5, Math.PI / 2 - 0.25, 0.04, 0.95);
  await scene('yard', 'p31_bellyard', 31.5, 11.5, -Math.PI / 2 - 0.4, 0.5, 0.74);
  await browser.close();
})();
