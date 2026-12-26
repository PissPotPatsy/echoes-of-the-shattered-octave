// Phase 194 pictures, Cinematic, the 3D view (and one classic): the burying ground's new graves, Davin Hale's stone before
// and after its day, the Greening's churchyard, the sexton at work; GIF frames of the pale thing and of the sexton salting.
// PREVIEW_URL=http://127.0.0.1:<port> /home/claude/one-browser.sh node tools/dev/shots194.js [OUTDIR]   (ONLY=a,b to pick)
// GIF frames go in OUTDIR/gif-<name>/; make the GIFs with tools/dev/mkgif.py.
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const OUT = process.argv[2] || path.join(__dirname, 'out', 'p194');
fs.mkdirSync(OUT, { recursive: true });
const at = (x, y, tx, ty) => [x, y, Math.atan2(ty - y, tx - x)];
// name, [x, y, dir], day, hour, opts { pitch, green, classic, davin }
const SHOTS = [
  ['194-wide-day', at(60.2, 56.4, 66.0, 59.2), 1, 11.0, { pitch: -14 }],
  ['194-recent-close', at(62.2, 56.9, 63.2, 59.3), 3, 14.5, { pitch: -40 }],
  ['194-recent-row', at(60.4, 57.6, 67.5, 58.9), 3, 14.5, { pitch: -18 }],
  ['194-davin-before', at(63.7, 57.0, 63.95, 55.0), 2, 14.0, { pitch: -16 }],
  ['194-davin-after', at(63.7, 57.0, 63.95, 55.0), 3, 14.0, { pitch: -16 }],
  ['194-davin-close', at(64.0, 56.35, 64.06, 55.2), 3, 14.0, { pitch: -22 }],
  ['194-sexton-work', at(66.15, 59.45, 66.85, 57.85), 1, 10.25, { pitch: -20 }],
  ['194-greening-wide', at(59.8, 57.4, 66.5, 59.6), 8, 15.0, { pitch: -10, green: true }],
  ['194-greening-beds', at(60.15, 59.55, 66.5, 59.75), 8, 15.0, { pitch: -14, green: true }],
  ['194-path-drifts', at(59.8, 57.5, 66.5, 57.5), 1, 11.0, { pitch: -24 }],
  ['194-greening-pale', at(64.55, 59.7, 65.85, 60.25), 8, 15.0, { pitch: -22, green: true }],
];
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => { errs.push(e.message); console.log('ERR', e.message); });
  page.on('console', (m) => { if (/graves194/.test(m.text())) console.log('CON', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4194') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 300000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => {
    GFX.illustratedScreens = false; PRESETS.apply('cinematic'); GFX.changed();
    if (typeof R3D !== 'undefined') R3D.setMode('on');
    window.requestAnimationFrame = () => 0;
    window.STEP = (ms) => { window.advanceTime(ms); const n = document.querySelector('#msgs'); if (n) n.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; };
    window.KEEP = G.maps.oakhaven;
    window.GO = (x, y, dir, day, hour, green, classic) => {
      closeModal(); hide('#event'); G.day = day; G.tod = hour / 24;
      if (day >= 3) G.flags.davin_gone = true; else delete G.flags.davin_gone;
      if (green && !G.flags.greening) { G.flags.greening = true; G.maps.oakhaven = buildOakhaven(true); }
      if (!green && G.flags.greening) { G.flags.greening = false; G.maps.oakhaven = KEEP; }
      R3D.setMode(classic ? 'off' : 'on');
      loadMap('oakhaven', { x, y, dir });
      G.state = 'play'; G.fadeT = 0; UPG.tutorial = false;
      try { const w = WEATHER183.at(G.mapId, G.day, G.tod * 24); Weather.hold({ ...w.draw, rain: 0, snow: 0 }); Weather.release(); Weather.tick(0.016); } catch (e) { /* the sky as it is */ }
      for (const e of G.ents) if ((e.kind === 'npc' || e.kind === 'enemy') && e._g194 !== 'sexton' && Math.hypot(e.x - 64, e.y - 58) < 6) e.hidden = true;
    };
  });
  const hold = async (x, y, d, p) => page.evaluate(([x, y, d, p]) => { const c = G.player; c.x = x; c.y = y; c.dir = d; Engine.cam.x = x; Engine.cam.y = y; Engine.cam.dir = d; if (p != null) { Engine.cam.pitch = p; c.pitch = p; } G.vel.x = G.vel.y = 0; }, [x, y, d, p]);
  const shoot = async (name, [x, y, dir], day, hour, opt) => {
    await page.evaluate(([x, y, dir, day, hour, g, c]) => GO(x, y, dir, day, hour, g, c), [x, y, dir, day, hour, !!opt.green, !!opt.classic]);
    for (let k = 0; k < 6; k++) { await hold(x, y, dir, opt.pitch); await page.evaluate(([d, h]) => { G.day = d; for (let i = 0; i < 4; i++) { G.tod = h / 24; STEP(1000 / 30); } }, [day, hour]); await page.waitForTimeout(350); }
    const info = await page.evaluate(() => JSON.stringify({ preset: PRESETS.current(), tier: (window.__r11 && __r11.tier) || null, here: GRAVES194.meshHere(), near: G.map.entities.filter((e) => e && !e.hidden && Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < 3.2).map((e) => (e.sprite || e.id) + (GRAVES194.PIECE.has(e) ? '*' : '') + '@' + e.x.toFixed(1) + ',' + e.y.toFixed(1)).join(' '), r3d: R3D.active(), built: !!(GRAVES194.BUILT.map), tris: GRAVES194.BUILT.tris, stage: GRAVES194.stage(), n: G.map.entities.filter((e) => e._g194).length, sexton: (G.map.entities.find((e) => e._g194 === 'sexton') || {}).x }));
    await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: 0, y: 0, width: 1280, height: 600 } });
    console.log('shot', name, info);
  };
  for (const [name, cam, day, hour, opt] of SHOTS) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue;
    await shoot(name, cam, day, hour, opt || {});
  }
  // GIFs: the pale thing (the 3D view's own time), the sexton salting (the game's clock, a stop at one grave)
  const gif = async (name, cam, day, hour0, hour1, n, opt, tick) => {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) return;
    const gd = path.join(OUT, 'gif-' + name); fs.rmSync(gd, { recursive: true, force: true }); fs.mkdirSync(gd, { recursive: true });
    await page.evaluate(([x, y, dir, day, hour, g]) => GO(x, y, dir, day, hour, g, false), [cam[0], cam[1], cam[2], day, hour0, !!opt.green]);
    for (let i = 0; i < n; i++) {
      const h = hour0 + (hour1 - hour0) * i / Math.max(1, n - 1);
      await hold(cam[0], cam[1], cam[2], opt.pitch);
      await page.evaluate(([d, h, ms]) => { G.day = d; G.tod = h / 24; STEP(ms); }, [day, h, tick]);
      await page.waitForTimeout(250);
      if (name === 'salting') console.log('f', i, await page.evaluate(() => G.map.entities.filter((e) => e._g194 === 'throw').map((e) => e.sprite).join() + ' atk=' + ((G.map.entities.find((e) => e._g194 === 'sexton') || {}).atkT)));
      await page.screenshot({ path: path.join(gd, String(i).padStart(4, '0') + '.png'), clip: { x: 160, y: 0, width: 960, height: 600 } });
    }
    console.log('gif', name, n, 'preset', await page.evaluate(() => PRESETS.current() + ' r3d=' + R3D.active()));
  };
  await gif('pale', at(64.55, 59.7, 65.85, 60.25), 8, 15.0, 15.0, +(process.env.FRAMES || 36), { green: true, pitch: -22 }, 250);
  await gif('salting', at(66.15, 59.45, 66.85, 57.85), 1, 10.25, 10.25 + 5.0 / 90, +(process.env.FRAMES || 40), { pitch: -20 }, 125);
  console.log('errors', errs.length);
  await browser.close();
})();
