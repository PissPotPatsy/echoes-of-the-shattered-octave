// Phase 183 pictures, Cinematic, the 3D view: the model's own weather at chosen days and hours (never a held sky).
// PREVIEW_URL=http://127.0.0.1:<port> tools/dev/browser.sh node tools/dev/shots183.js [OUTDIR]
// Each shot sets G.day and G.tod, then pins the model's state for that hour with hold+release (blend 1, no fade-in).
// GIF frames go in OUTDIR/gif-front/; make the GIF with tools/dev/mkgif.py.
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const OUT = process.argv[2] || path.join(__dirname, 'out', 'p183');
fs.mkdirSync(OUT, { recursive: true });
const N = -0.5;   // facing north (x east, y south): a westerly crosses the view to the right
const SHOTS = [
  // name, map, x, y, dir (x PI), day, hour, full (HUD in the picture)
  ['p183-rain-wind', 'oakhaven', 22, 14, N, 2, 12.1, 0],
  ['p183-dry-before', 'oakhaven', 22, 14, N, 7, 13.0, 0],
  ['p183-rain-after', 'oakhaven', 22, 14, N, 7, 14.6, 0],
  ['p183-puddles', 'oakhaven', 22, 14, N, 17, 11.0, 0, { pitch: -34 }],   // an hour and a half after the rain stopped (G.day 17), looking down at the cobbles
  ['p183-seafog', 'cantabile_harbour', null, null, null, 6, 6.6, 0],
  ['p183-westerly', 'oakhaven', 22, 14, -2.28 / Math.PI, 5, 15.6, 0],   // north-west, at the chimneys (test/firesmoke.test.js)
  ['p183-smoke', 'oakhaven', null, null, N, 5, 15.6, 0, { chimney: true, settle: 14, back: 8, side: 3.5, pitch: 22 }],   // a westerly: south of a chimney looking north, the smoke streams east (right)
  ['p183-snow', 'p17p_road', null, null, null, 73, 16.4, 0, { extra: 'prologue', settle: 8 }],   // the book's own snow: Rootday 19 Frostmonth 419 (G.day 73), the Greenroot road at dusk, in the prologue extra
  ['p183-hud', 'oakhaven', 22, 14, N, 2, 12.1, 1],
];
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => { window.__r3d21 = { automation: true }; });
  // the extras open once Book One is finished: the snow picture plays the prologue extra (19 Frostmonth)
  if (SHOTS.some((x) => x[8] && x[8].extra) && (!process.env.ONLY || /snow/.test(process.env.ONLY))) await page.addInitScript((k) => { try { localStorage.setItem(k, JSON.stringify({ v: 2, ack: 1, done: 1, w: 1, res: {} })); } catch (e) { /* none */ } }, 'octave.extras17.v1');
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4175') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => {
    GFX.illustratedScreens = false; PRESETS.apply('cinematic'); GFX.changed();
    if (typeof R3D !== 'undefined') R3D.setMode('on');
    window.requestAnimationFrame = () => 0;
    window.STEP = (ms) => { window.advanceTime(ms); const n = document.querySelector('#msgs'); if (n) n.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; };
    // the model's state for this hour, at once (hold+release leaves the blend at 1)
    window.SKY183 = () => { const w = WEATHER183.at(G.mapId, G.day, G.tod * 24); Weather.hold(w.draw); Weather.release(); Weather.tick(0.016); };
    window.GO = (id, x, y, dir, day, hour) => {
      closeModal(); hide('#event'); G.day = day; G.tod = hour / 24;
      if (x == null) loadMap(id); else loadMap(id, { x, y, dir });
      G.state = 'play'; G.fadeT = 0; UPG.tutorial = false; SKY183();
      for (const e of G.ents) if ((e.kind === 'npc' || e.kind === 'enemy') && Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < 2.2) e.hidden = true;
    };
  });
  const hold = async (x, y, d) => page.evaluate(([x, y, d]) => { const c = G.player; if (x != null) { c.x = x; c.y = y; c.dir = d; Engine.cam.x = x; Engine.cam.y = y; Engine.cam.dir = d; } G.vel.x = G.vel.y = 0; }, [x, y, d]);
  for (let [name, map, x, y, dir, day, hour, full, opt] of SHOTS) {
    opt = opt || {};
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue;
    if (opt.chimney) {
      // the chimney nearest the square, and a spot five cells south of it (x east, y south)
      const p = await page.evaluate(() => { const m = G.maps.oakhaven, cs = (m._fs && m._fs.chimneys) || []; let best = null; for (const c of cs) { const d = Math.hypot(c.x - 22, c.y - 14); if (!best || d < best.d) best = { x: c.x, y: c.y, d }; } return best; });
      if (p) { x = +(p.x + (opt.side || 0)).toFixed(2); y = +(p.y + (opt.back || 5.5)).toFixed(2); dir = Math.atan2(p.y - y, p.x - x) / Math.PI; }   // face the chimney
    }
    if (opt.extra) {
      const r = await page.evaluate((id) => { closeModal(); hide('#event'); const ok = EXTRAS17.start(id); return [ok, G.mapId, Object.keys(G.maps).filter((k) => /^p17p_/.test(k)), G.day]; }, opt.extra);
      console.log('extra', JSON.stringify(r));
      if (r[1] && /^p17p_/.test(r[1])) map = r[1];
    }
    await page.evaluate(([map, x, y, dir, day, hour]) => GO(map, x, y, dir == null ? null : dir * Math.PI, day, hour), [map, x, y, dir, day, hour]);
    if (opt.pitch) await page.evaluate((p) => { Engine.cam.pitch = p; if (G.player) G.player.pitch = p; }, opt.pitch);
    for (let k = 0; k < (opt.settle || 6); k++) { await hold(x, y, dir == null ? null : dir * Math.PI); await page.evaluate(([d, h]) => { G.day = d; G.tod = h / 24; for (let i = 0; i < 6; i++) STEP(1000 / 30); }, [day, hour]); await page.waitForTimeout(450); }
    if (opt.chimney) console.log('smoke', await page.evaluate(() => JSON.stringify({ count: FIRESMOKE.count, stats: FIRESMOKE.stats || null, smoke: GFX.smoke, fs: !!(G.map._fs && G.map._fs.chimneys.length), r3d: R3D.active() })));
    const info = await page.evaluate(() => { const w = WEATHER183.here(); return [G.mapId, G.day, (G.tod * 24).toFixed(2), Weather.state, w.wind.toFixed(2), Math.round(w.dir), w.wet.toFixed(2), w.lying.toFixed(2), weatherLine(), R3D.active()].join(' | '); });
    await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: 0, y: 0, width: 1280, height: full ? 800 : 600 } });
    console.log('shot', name, info);
  }
  // a front arriving at Oakhaven, Memoryday the thirteenth of Harvestmonth (G.day 7): clear, cloud thickening, rain, wind rising
  const gd = path.join(OUT, 'gif-front'); if (!process.env.ONLY) { fs.rmSync(gd, { recursive: true, force: true }); fs.mkdirSync(gd, { recursive: true }); }
  const n = process.env.ONLY ? 0 : +(process.env.FRAMES || 24);
  if (n) await page.evaluate(() => GO('oakhaven', 22, 14, -0.5 * Math.PI, 7, 8));
  for (let i = 0; i < n; i++) {
    const hour = 8 + 9.5 * i / (n - 1);
    await hold(22, 14, -0.5 * Math.PI);
    await page.evaluate((h) => { G.day = 7; G.tod = h / 24; SKY183(); for (let k = 0; k < 4; k++) { G.tod = h / 24; STEP(1000 / 30); } }, hour);
    await page.waitForTimeout(380);
    await page.screenshot({ path: path.join(gd, String(i).padStart(4, '0') + '.png'), clip: { x: 0, y: 0, width: 1280, height: 800 } });
  }
  console.log('gif frames', n, gd);
  if (errs.length) console.log('ERRORS', errs.slice(0, 4));
  await browser.close();
})();
