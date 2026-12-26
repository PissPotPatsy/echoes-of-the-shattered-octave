// Phase 141: the Flambeau Penitent's pictures, into screenshots/p141/141-*.jpg (JPEG, q 85), retaken on 6 Dec 2026
// in the Cinematic preset, landscape (1280 × 800), the 3D view. Each scene is staged as the record describes it.
//   PREVIEW_URL=http://127.0.0.1:4232 tools/dev/browser.sh node tools/dev/shots141.js [OUTDIR] [name ...]
// Names: gate sight clerk board oakhaven (default: all). tools/dev/shots141.sh runs each in a page of its own.
// No Math.random: the game's own is pinned for each frame, as tools/dev/shots127.js pins it.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] && !/^[a-z]+$/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '..', '..', 'screenshots', 'p141');
const ONLY = process.argv.slice(2).filter((a) => /^[a-z]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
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
    PRESETS.apply('cinematic'); GFX.callingSight = true; CALLINGS126.setMode('still');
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
      place(x, y, dir, pitch) { const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = pitch || 0; G.vel.x = G.vel.y = 0; },
      frame() { G.state = 'play'; CALLINGS126.gather(); pin(() => render()); pin(() => render()); pin(() => render()); },
      clearMsgs() { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; },
      drawn() { return CALLINGS126.lastDrawn().map((r) => r.kind); },
    };
  });
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const gameBox = async () => page.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const shot = async (name, whole) => { const clip = whole ? await gameBox() : await canvasBox(); const f = path.join(OUT, '141-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote ' + f); };
  const ev = (fn, arg) => page.evaluate(fn, arg);
  // the 3D view's depth read-back is a frame late and waits on the GPU: a few real pauses between frames
  const settle3d = async () => { for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await ev(() => SH.frame()); } };

  // the gate card at Dawnday sunrise, with the Penitent's third choice
  if (want('gate')) {
    console.log('gate', JSON.stringify(await ev(() => {
      SH.cls('penitent'); SH.at('oakhaven', CHURCH55.ROAD_X, 3.2, -Math.PI / 2, (CHURCH55.FROM + 0.2) / 24, CHURCH55.DAY);
      SH.step(10); SH.place(CHURCH55.ROAD_X, 3.2, -Math.PI / 2, 0); SH.clearMsgs(); SH.frame();
      window.showEvent = window.__realEvent; CHURCH55.begin();
      return { state: G.state, title: (document.querySelector('#event-panel h2') || {}).textContent, choices: [...document.querySelectorAll('#event-panel button')].map((b) => b.textContent) };
    })));
    await settle3d(); await ev(() => { if (document.querySelector('#event')) document.querySelector('#event').classList.remove('hidden'); });
    await shot('gate-card', true);
  }
  // the column walking south, the sight on, from the tail place a pace behind the last stave
  if (want('sight')) {
    console.log('sight', JSON.stringify(await ev(() => {
      window.showEvent = () => {};
      SH.cls('penitent'); SH.at('oakhaven', CHURCH55.ROAD_X, 3.2, Math.PI / 2, (CHURCH55.FROM + 0.5) / 24, CHURCH55.DAY);
      CHURCH55.begin(); CHURCH55.go(); G.flags.p127_tail = 1; hide('#event');
      SH.step(260);
      const head = CHURCH55.state().head, tail = CALLINGS127B.tailPlace(head);
      SH.place(CHURCH55.ROAD_X - 0.3, tail - 0.6, Math.PI / 2 + 0.05, 0); hide('#event'); SH.clearMsgs(); SH.frame();
      return { head, tail, drawn: SH.drawn() };
    })));
    await settle3d(); await ev(() => { SH.clearMsgs(); hide('#event'); }); await shot('sight');
  }
  // the Catalogue Clerk's card at the Malting queue: relieve him on the line
  if (want('clerk')) {
    console.log('clerk', JSON.stringify(await ev(() => {
      SH.cls('archivist'); SH.at(MALTING61.YARD || 'p61_yard', 14.4, 9.45, Math.PI, 10 / 24, 2);
      SH.step(20);
      const c = G.ents.find((e) => e && e.kind === 'npc' && e.sprite === 'p61_clerk' && !e.hidden);
      if (!c) return { error: 'no clerk', npcs: G.ents.filter((e) => e && e.kind === 'npc').map((e) => e.sprite) };
      const dir = Math.atan2(c.y - 9.45, c.x - 14.4); SH.place(c.x - Math.cos(dir) * 1.3, c.y - Math.sin(dir) * 1.3, dir, 0); SH.clearMsgs(); SH.frame();
      window.showEvent = window.__realEvent; interact();
      return { state: G.state, title: (document.querySelector('#event-panel h2') || document.querySelector('#dialogue h2') || {}).textContent };
    })));
    await settle3d(); await shot('clerk-card', true);
    await ev(() => { hide('#event'); try { closeDialogue(); } catch (e) { /* none */ } G.state = 'play'; });
  }
  // the Bell Yard: the Renn board in Ashlane, 40,101 drawn by the Clerk's sight
  if (want('board')) {
    console.log('board', JSON.stringify(await ev(() => {
      SH.cls('archivist'); SH.at('p31_bellyard', 7.0, 16.2, -Math.PI / 2, 15 / 24, 2);
      SH.step(20);
      const b = G.ents.find((e) => e && e.use === 'p31_board' && e.board === 'renn');
      if (!b) return { error: 'no board' };
      const cx = b.x + 0.9, cy = b.y + 2.2; SH.place(cx, cy, Math.atan2(b.y - cy, b.x - cx), 0); SH.clearMsgs(); SH.frame();
      return { board: [b.x, b.y], drawn: SH.drawn() };
    })));
    await settle3d(); await ev(() => SH.clearMsgs()); await shot('board');
  }
  // Oakhaven on Nullday, the late light, the square from the North Gate road
  if (want('oakhaven')) {
    console.log('oakhaven', JSON.stringify(await ev(() => {
      SH.cls('penitent'); SH.at('oakhaven', 23.5, 6.0, Math.PI / 2, 16.8 / 24, 0);
      SH.step(20); SH.place(23.5, 6.0, Math.PI / 2 - 0.1, 0); SH.clearMsgs(); SH.frame();
      return { day: G.day, tod: G.tod };
    })));
    await settle3d(); await ev(() => SH.clearMsgs()); await shot('oakhaven');
  }
  await browser.close();
})();
