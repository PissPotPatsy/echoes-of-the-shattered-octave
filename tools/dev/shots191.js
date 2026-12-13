// Phase 191: stable looks. The owner's four scenes, before (main) and after, same camera and same hour, into
// screenshots/p191/<PREFIX>-*.jpg (JPEG, q 85), 1280 x 800, Cinematic preset. (Made from tools/dev/shots182.js.)
//   PREVIEW_URL=http://127.0.0.1:4191 /home/claude/one-browser.sh node tools/dev/shots191.js [OUTDIR] [PREFIX=after] [name ...]
// Probe (who stands where): ... shots191.js oakhaven@19.75@2
// Names: see the list at the end (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p191');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : 'before';
const PROBE = args.filter((a) => a.includes('@'));
const ONLY = args.filter((a) => /^[a-z0-9]+$/.test(a) && a !== 'off');
const OFF = args.includes('off');
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /people1|life155|lived160/.test(m.text()))) console.log('[console]', m.text().slice(0, 400)); });
  await page.addInitScript((off) => { window.__r3d21 = { automation: true, force: true }; window.__d182off = off; }, OFF);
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
    if (window.__d182off) GFX.dress182 = false;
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

  // a fixed view: [map, day, hour, x, y, dir, pitch]; `wait` seconds of play first (people walk in)
  const view = async (name, map, h, x, y, dir, pitch, wait, day, flags) => {
    if (!want(name)) return;
    const r = await ev(([map, h, x, y, dir, pitch, wait, day, flags]) => {
      for (const k of Object.keys(G.flags)) if (/^p12f_|^p15s_|^(rite_started|greening|part3|kaelen_met|met_harrow)$/.test(k)) delete G.flags[k];
      Object.assign(G.flags, flags || {});
      G.day = day || 2; SH.at(map, x, y, dir, h / 24); G.day = day || 2;
      try { if (window.FESTIVALS12) FESTIVALS12.syncCurrent(); if (window.SYNOD15 && map === 'chapel') SYNOD15.syncChapel(); } catch (e) { /* none */ }
      SH.step(2);
      for (let i = 0; i < Math.round((wait || 0) / 0.05); i++) { const t = G.tod; SH.step(1); G.tod = t; }
      try { closeModal(); hide('#event'); } catch (e) { /* none */ }
      SH.place(x, y, dir, pitch || 0); SH.clearMsgs(); SH.frame();
      const L = G.map._l160;
      const near = G.ents.filter((e) => e && e.kind === 'npc' && !e.hidden && Math.hypot(e.x - x, e.y - y) < 16).map((e) => (DRESS182.identity ? DRESS182.identity(e, G.map) : e.id) + '=' + e.sprite);
      return { map: G.mapId, tod: +(G.tod * 24).toFixed(2), dress: GFX.dress182, r3d: R3D.active ? R3D.active() : null, near: near.join(' '), lamps: G.ents.filter((e) => e && e.id === 'p157_lamp').map((e) => e.sprite + '@' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + (e.hidden ? 'H' : '')).join(' ') };
    }, [map, h, x, y, dir, pitch, wait, day, flags]);
    console.log(name, JSON.stringify(r));
    await settle3d(); await shot(name);
  };
  // a film: from a fixed place, real time running (people walk in, sit, get up, go): n frames, `every` seconds apart
  const film = async (name, map, h, x, y, dir, pitch, n, every) => {
    if (!want(name)) return;
    await ev(([map, h, x, y, dir, pitch]) => { G.day = 2; SH.at(map, x, y, dir, h / 24); G.day = 2; SH.step(2); try { closeModal(); hide('#event'); } catch (e) { /* none */ } SH.place(x, y, dir, pitch); SH.clearMsgs(); }, [map, h, x, y, dir, pitch]);
    await settle3d();
    const dir2 = path.join(OUT, PRE + '-' + name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev(([x, y, dir, pitch, every]) => { for (let k = 0; k < Math.round(every / 0.05); k++) SH.step(1); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame(); }, [x, y, dir, pitch, every]);
      await page.waitForTimeout(30); await ev(() => SH.frame());
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  // probe: map@hour lists every person there (sprite, id, x, y), to aim the views
  for (const pr of PROBE) {
    const [map, h, day] = pr.split('@');
    const r = await ev(([map, h, day]) => { const m = G.maps[map]; G.day = day || 2; SH.at(map, m.spawn.x, m.spawn.y, 0, h / 24); G.day = day || 2; SH.step(8);
      return G.mapId + ' ' + m.entities.filter((e) => e && (e.kind === 'npc' || e._p30 || e._p179) && !e.hidden).map((e) => e.sprite + '/' + (e.id || e._p30 || e._p179) + '@' + e.x.toFixed(1) + ',' + e.y.toFixed(1)).join('  '); }, [map, +h, +day || 0]);
    console.log('PROBE', pr, r);
  }
  if (PROBE.length) { await browser.close(); return; }
  // the second fresh load (PREFIX=load2) first goes elsewhere at other hours, so its page has another history behind it
  if (PRE === 'load2') {
    await ev(() => { for (const [map, day, h] of [['whispergrove', 1, 7], ['oakhaven', 1, 8], ['cantabile_harbour', 3, 22], ['oakhaven', 2, 21.2], ['chapel', 6, 12], ['p22_combe', 4, 17]]) { const m = G.maps[map]; G.day = day; SH.at(map, m.spawn.x, m.spawn.y, 0, h / 24); G.day = day; SH.step(20); } });
    console.log('history: six places at other hours first');
  }
  // the owner's four scenes (12 Dec): the Last Sheaf, the Synod, Oakhaven's lamplighting, Wethercombe
  await view('sheaf', 'oakhaven', 10.8, 16.0, 24.5, -0.63, 0.03, 0, 2);                        // the Last Sheaf, day 2: bunting, the harvest table
  await view('crew', 'oakhaven', 5.0, 57.2, 3.9, 0.0, 0.02, 0, 5, { p12f_q: 1 });             // the dead hour, day 5: Dunna's crew in the north field
  await view('synod', 'chapel', 18, 9.4, 3.3, 2.2, 0.04, 0, 4, { kaelen_met: true });            // a sermon in the Chapel, day 4: the congregation from the front
  await view('lamps', 'oakhaven', 19.75, 52.6, 52.9, -0.93, 0.03, 0, 2);                      // the lamplighting, day 2: a lamplighter on his round
  await view('square', 'oakhaven', 19.75, 26.5, 26.5, -1.75, 0.03, 0, 2);                     // the square at the lamplighting
  await view('combe', 'p22_combe', 11, 39.6, 29.0, 0.0, 0.02, 0, 2);                          // Wethercombe (Phase 182's view)
  await browser.close();
})();
