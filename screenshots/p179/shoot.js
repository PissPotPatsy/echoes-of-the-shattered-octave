// Phase 179 pictures: the Organum's views, Cinematic preset, 3D on (or classic per shot).
//   PREVIEW_URL=http://127.0.0.1:39484 tools/dev/browser.sh node screenshots/p179/shoot.js OUTDIR spec.json
// spec.json: [{ name, map, x, y, dir, a (look angle, rad), h (hour), wx ('overcast'|'clear'), classic, film: [[x,y,dir,a],...] }]
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2], SPEC = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || /organum179/.test(m.text())) console.log('[console]', m.text().slice(0, 600)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39484') + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    closeModal(); hide('#event'); G.state = 'play';
    PRESETS.apply('cinematic'); GFX.body21 = false; if (G.player) { G.player.weapons = ['hands']; G.player.weapon = 0; } if (!window.__hud) { drawHUD = function () {}; }
    R3D.setMode('on', { noSave: true });
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.SH = {
      at(s) {
        G.dead = false; if (G.player) G.player.hp = G.player.hpMax;
        G.state = 'paused'; G.tod = s.h / 24;
        if (G.mapId !== s.map) ORGANUM179.goto(s.map, s.x, s.y, s.dir);
        G.fadeT = 0; G.tod = s.h / 24;
        try { Weather.hold(s.wx || 'overcast'); } catch (e) { /* none */ }
        G.state = 'play';
      },
      place(x, y, dir, a) {
        const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = 0; G.vel.x = G.vel.y = 0;
        try { settleFeet(); } catch (e) { /* flat */ }
        if (R3D.mode && R3D.mode() !== 'off' && R3D.camera) R3D.camera.setAngle(a || 0); else c.pitch = Math.max(-110, Math.min(110, 242.42 * Math.tan(a || 0)));
      },
      frame() { G.state = 'play'; try { closeModal(); hide('#event'); } catch (e) { /* none */ } const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; pin(() => render()); pin(() => render()); },
      step(n) { for (let i = 0; i < n; i++) { const t = G.tod; G.state = 'play'; G.keys = {}; pin(() => update(0.05)); G.tod = t; } },
    };
  });
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: Math.round(r.height * (window.__hud ? 1 : 0.75)) }; });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  for (const s of SPEC) {
    const t0 = Date.now();
    await ev((s) => { if (s.classic) R3D.setMode('off', { noSave: true }); else R3D.setMode('on', { noSave: true }); SH.at(s); SH.step(2);
      if (s.near) { const w = ORGANUM179.WALK.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (w) { const fx = Math.cos(w.facing), fy = Math.sin(w.facing); s.x = w.x + fx * s.near - fy * 0.8; s.y = w.y + fy * s.near + fx * 0.8; s.dir = Math.atan2(w.y - s.y, w.x - s.x); } }
      SH.place(s.x, s.y, s.dir, s.a); SH.frame(); }, s);
    const s2 = await ev((s) => s, s); Object.assign(s, await ev(() => ({})));
    for (let i = 0; i < 3; i++) { await page.waitForTimeout(60); await ev((s) => { if (!s.near) SH.place(s.x, s.y, s.dir, s.a); SH.frame(); }, s); }
    const clip = await canvasBox();
    if (s.film) {
      const dir2 = path.join(OUT, s.name + '-film'); fs.mkdirSync(dir2, { recursive: true });
      for (let i = 0; i < s.film.length; i++) {
        const f = s.film[i];
        await ev((f) => { if (f[4] != null) G.tod = f[4] / 24; SH.place(f[0], f[1], f[2], f[3]); SH.frame(); }, f);
        await page.waitForTimeout(20); await ev(() => SH.frame());
        await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
      }
      console.log('film', dir2, s.film.length, Date.now() - t0, 'ms');
    } else {
      const f = path.join(OUT, s.name + '.jpg');
      await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip });
      const st = await ev(() => ({ m: ORGANUM179.measure(), gl: ORGANUM179.GLS.ms, cpu: ORGANUM179.cpuStats, plan: ORGANUM179.plan().stats, r3d: R3D.mode && R3D.mode() }));
      console.log('wrote', f, Date.now() - t0, 'ms', JSON.stringify(st));
    }
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
