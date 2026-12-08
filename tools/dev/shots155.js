// Phase 155: a living world. Pictures into screenshots/p155/155-*.jpg, films' frames into screenshots/p155/155-gif*/
// (JPEG, q 85), 1280 x 800, in the Cinematic preset.
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/shots152.js [OUTDIR] [PREFIX=before] [name ...]
// Names: fight fight2 hunt hunt2 hunt3 fish fish2 fish3 fish4 fish5 fish6 walk camp relief arrive scav gifight gifwalk join gifjoin (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p155');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : '155';
const ONLY = args.filter((a) => /^[a-z0-9]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /people148|life155/.test(m.text()))) console.log('[console]', m.text().slice(0, 400)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39471') + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    closeModal(); hide('#event'); G.state = 'play';
    PRESETS.apply('cinematic');
    R3D.setMode('on', { noSave: true });
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.SH = {
      at(map, x, y, dir, tod) {
        G.dead = false; try { hide('#death'); } catch (e) { /* none */ } if (G.player) G.player.hp = G.player.hpMax;
        // onto the nearest walkable cell (never over a drop)
        { const m = G.maps[map], ok = (i, j) => i > 0 && j > 0 && i < m.w && j < m.h && m.smooth && m.smooth[j * m.w + i] && !m.isBlocked(i, j) && !(m._p92 && (m._p92.fallCells[j * m.w + i] || m._p92.kind[j * m.w + i] === 0));
          if (m && m._p92 && !ok(x | 0, y | 0)) { let best = null, bd = 1e9; for (let j = (y | 0) - 6; j <= (y | 0) + 6; j++) for (let i = (x | 0) - 6; i <= (x | 0) + 6; i++) if (ok(i, j)) { const dd = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (dd < bd) { bd = dd; best = [i + 0.5, j + 0.5]; } } if (best) { x = best[0]; y = best[1]; } } }
        G.state = 'paused'; G.tod = tod; loadMap(map, { x, y, dir }); G.fadeT = 0; G.tod = tod;
        Engine.cam.pitch = 0; Engine.cam.bob = 0; G.vel.x = G.vel.y = 0; try { Weather.hold('clear'); } catch (e) { /* none */ }
        G.state = 'play';
      },
      step(n) { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; pin(() => update(0.05)); } },
      place(x, y, dir, a) { const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = 0; G.vel.x = G.vel.y = 0; if (a) { if (R3D.mode && R3D.mode() !== 'off' && R3D.camera) R3D.camera.setAngle(a); else c.pitch = Math.min(110, 242.42 * Math.tan(a)); } },
      frame() { G.state = 'play'; pin(() => render()); pin(() => render()); pin(() => render()); },
      clearMsgs() { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; },
    };
  });
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const settle3d = async () => { for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await ev(() => SH.frame()); } };
  const shot = async (name) => { const clip = await canvasBox(); const f = path.join(OUT, PRE + '-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote', f); };

  // look at one of the living world's people: [map, day, hour, test on the entity, distance, angle off its facing]
  const look = async (name, map, day, h, test, dist, off, pitch) => {
    if (!want(name)) return;
    const r = await ev(([map, day, h, test, dist, off, pitch]) => {
      const f = eval(test);   // eslint-disable-line no-eval
      G.day = day; const m = G.maps[map]; SH.at(map, m.spawn.x, m.spawn.y, 0, h / 24); G.day = day; SH.step(1);
      const e = G.ents.find((q) => q && q._p155 && f(q)); if (!e) return { none: true };
      let a = (e.facing || 0) + Math.PI + off, cx, cy; const fl = (x, y) => m.floorTextures[m.floorCells[(y | 0) * m.w + (x | 0)]] || '';
      for (let k = 0; k < 40; k++) { const aa = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.26; const x = e.x + Math.cos(aa) * dist, y = e.y + Math.sin(aa) * dist; const clear = (() => { for (let t = 0.1; t < 1; t += 0.05) { const px = e.x + (x - e.x) * t, py = e.y + (y - e.y) * t; if (m.isBlocked(px | 0, py | 0)) return false; if (m.entities.some((q) => q && !q._p155 && !q.hidden && q.kind !== 'npc' && Math.hypot(q.x - px, q.y - py) < 0.7)) return false; } return true; })(); const lv = (x, y) => (m.lvls ? m.lvls[(y | 0) * m.w + (x | 0)] || 0 : 0); if (clear && Math.abs(lv(x, y) - lv(e.x, e.y)) < 0.6 && x > 1 && y > 1 && x < m.w - 1 && y < m.h - 1 && !m.isBlocked(x | 0, y | 0) && !/water|sea|tide|basin|surf|wave|harbour|brine|shallow/i.test(fl(x, y))) { cx = x; cy = y; break; } }
      if (cx == null) { cx = e.x + Math.cos(a) * dist; cy = e.y + Math.sin(a) * dist; }
      G.day = day; SH.at(map, cx, cy, 0, h / 24); G.day = day; SH.step(1);
      const e2 = G.ents.find((q) => q && q._p155 && f(q)) || e;
      const dir = Math.atan2(e2.y - Engine.cam.y, e2.x - Engine.cam.x); SH.place(Engine.cam.x, Engine.cam.y, dir, pitch || 0); SH.clearMsgs(); SH.frame();
      window.__lk = [map, day, h, test, Engine.cam.x, Engine.cam.y, dir, pitch || 0];
      return { at: [+e2.x.toFixed(1), +e2.y.toFixed(1)], cam: [+Engine.cam.x.toFixed(1), +Engine.cam.y.toFixed(1)], n: G.ents.filter((q) => q && q._p155).length };
    }, [map, day, h, test, dist, off, pitch]);
    console.log(name, JSON.stringify(r));
    await settle3d(); await shot(name);
  };
  // a film after a look: n frames, each `dh` game-hours on, the camera where it is
  const film = async (name, n, dh, from) => {
    if (!want(name)) return;
    await ev(([from]) => { const [map, day, h, test, x, y, dir, pitch] = window.__lk; G.day = day; SH.at(map, x, y, 0, (from != null ? from : h) / 24); G.day = day; SH.step(1); SH.place(x, y, dir, pitch); SH.clearMsgs(); }, [from]);
    await settle3d();
    const dir2 = path.join(OUT, PRE + '-' + name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev((dh) => { const [map, day, h, test, x, y, dir, pitch] = window.__lk; G.tod += dh / 24; const t = G.tod; SH.step(1); G.tod = t; LIFE155.sync(); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame(); }, dh);
      await page.waitForTimeout(40); await ev(() => SH.frame());
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  const fightDay = await ev(() => { let d = 0; while (!LIFE155.evWindow(LIFE155.EV[0], d)) d++; return [d, LIFE155.evWindow(LIFE155.EV[0], d)]; });
  const [fd, fw] = fightDay;
  await look('fight', 'p114_redoubt', fd, fw[0] + 0.03, '(q) => q._crawler', 5.5, 0.5, 0.08);
  await look('fight2', 'p114_redoubt', fd, fw[0] + 0.3, '(q) => q._crawler', 4, -0.9, 0.12);
  const evDay = (key) => ev((key) => { const e = LIFE155.EV.find((q) => q.key === key); let d = 0; while (!LIFE155.evWindow(e, d)) d++; return [d, LIFE155.evWindow(e, d)[0] + 0.6]; }, key);
  { const [d, h] = await evDay('hunt_deepwoods6.5'); await look('hunt', 'deepwoods', d, h, "(q) => q.id === 'p155_hunter'", 3.6, -0.6, 0.06); }
  { const [d, h] = await evDay('hunt_p20_downs16.5'); await look('hunt2', 'p20_downs', d, h, "(q) => q.id === 'p155_hunter'", 4, 0.7, 0.06); }
  { const [d, h] = await evDay('fish_cantabile_cay5'); await look('fish', 'cantabile_cay', d, h + 2.5, "(q) => q.id === 'p155_fisher'", 3.6, 0.5, -0.12); }
  { const [d, h] = await evDay('fish_flume_landing15'); await look('fish2', 'flume_landing', d, h, "(q) => q.id === 'p155_fisher'", 3.6, 0.5, -0.12); }
  { const [d, h] = await evDay('hunt_p79_road_w6.5'); await look('hunt3', 'p79_road_w', d, h, "(q) => q.id === 'p155_hunter'", 3.6, -0.6, 0.06); }
  for (const [n, map, key] of [['fish3', 'p49_meadow', 'fish_p49_meadow5'], ['fish4', 'oakhaven', 'fish_oakhaven15'], ['fish5', 'p83_poundstair', 'fish_p83_poundstair5'], ['fish6', 'p22_combe', 'fish_p22_combe15']]) { const [d, h] = await evDay(key); await look(n, map, d, h + 1.5, "(q) => q.id === 'p155_fisher'", 3.6, 0.5, -0.12); }
  // joining in: the player stands at the fight and strikes the crawler with the troopers
  if (want('join') || want('gifjoin')) {
    await look('join', 'p114_redoubt', fd, fw[0] + 0.02, '(q) => q._crawler', 3.2, 0.3, -0.3);
    if (want('gifjoin')) {
      const dir2 = path.join(OUT, PRE + '-gifjoin'); fs.mkdirSync(dir2, { recursive: true }); const clip = await canvasBox();
      for (let i = 0; i < 70; i++) {
        await ev((i) => { const c = G.ents.find((q) => q && q._crawler && q.kind === 'enemy'); const cam = Engine.cam;
          if (c && !c.dead) { const d = Math.hypot(c.x - cam.x, c.y - cam.y); if (d > 2.1) { cam.x += (c.x - cam.x) / d * 0.1; cam.y += (c.y - cam.y) / d * 0.1; } SH.place(cam.x, cam.y, Math.atan2(c.y - cam.y, c.x - cam.x), -0.32); if (i > 10 && i % 7 === 0) { try { G.player.atkCool = 0; attack(['slash right', 'chop down', 'slash left'][i % 3]); } catch (e) { /* none */ } } }
          G.tod += 0.12 / 90 / 24; const t = G.tod; SH.step(1); G.tod = t; LIFE155.sync(); G.player.hp = G.player.hpMax; SH.clearMsgs(); SH.frame(); }, i);
        await page.waitForTimeout(40); await ev(() => SH.frame());
        await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
      }
      console.log('frames', dir2);
    }
  }
  const jd = await ev(() => { const j = LIFE155.J.find((q) => q.key === 'combe0'); let d = 0; while (!LIFE155.plan(j, d)) d++; return [d, LIFE155.plan(j, d)]; });
  const [cd, segs] = jd; const wseg = segs.find((s) => s.map === 'p83_wethers' && s.pts && !s.camp), camp = segs.find((s) => s.camp);
  await look('walk', 'p83_wethers', cd, wseg.t0 + (wseg.t1 - wseg.t0) * 0.4, "(q) => q.kind === 'npc'", 6, -2.4, 0.05);
  await film('gifwalk', 60, 0.25 / 90 * 3);
  if (camp) await look('camp', camp.map, cd, camp.t0 + 1.5, "(q) => q.sprite === 'campfire'", 4.5, 0.4, 0.1);
  const rj = await ev(() => { const j = LIFE155.J.find((q) => q.key === 'relief0'); let d = 0; while (!LIFE155.plan(j, d)) d++; return d; });
  await look('relief', 'p100_wall', rj, 9.6, "(q) => q.kind === 'npc'", 4.5, 0.8, 0.05);
  await look('arrive', 'p114_redoubt', rj, 12.5, "(q) => q.kind === 'npc' && q.id === 'p148_trooper'", 4.5, 0.6, 0.05);
  await look('scav', 'p92_tiers', 0, 0.9, "(q) => q.kind === 'npc'", 2.6, 0.6, 0.05);
  await look('gifightset', 'p114_redoubt', fd, fw[0] + 0.01, '(q) => q._crawler', 5, 0.5, 0.1);
  await film('gifight', 70, 0.12 / 90, fw[0] + 0.01);
  await film('gifight2', 30, (fw[1] - fw[0]) * 0.012, fw[0] + (fw[1] - fw[0]) * 0.55);
  await browser.close();
})();
