// node tools/dev/baseline-cams.js make            writes tools/dev/cameras.json: one "arrive" camera per map, plus the named ones below
// node tools/dev/baseline-cams.js shoot [filter]  shoots every camera (or those whose name contains filter) in Cinematic, in the 3D view
//   env: PREVIEW_URL, OUTDIR (default tools/dev/out/baseline), VIEWS=noon,dusk,night,rain (default all four), TAG (file prefix)
// The polish run's fixed cameras (14 Dec 2026). Every "before" and every "after" picture of the run is taken from this list,
// so a pair always shows the same place from the same spot at the same hour. Pictures: OUTDIR/<TAG><camera>-<view>.jpg.
// Before EVERY shot the live preset and R3D.active() are read and printed (the owner's rule of 13 Dec: Cinematic only, and
// Phase 195's first pictures said "cinematic" but drew the flat view). A shot that is not cinematic + 3d is marked WRONG and
// the run exits 2 at the end (so does a FAIL or a SKIP). A look angle past the game's own limit is clamped by R3D.camera.setAngle. Extras' maps (the Organum, the Valley) are not in G.maps until the extra is started: not shot here yet.
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const CAMS = path.join(__dirname, 'cameras.json');
const mode = process.argv[2] || 'shoot', filter = process.argv[3] || '';
if (mode !== 'make' && mode !== 'shoot') { console.error('usage: node tools/dev/baseline-cams.js make | shoot [filter]'); process.exit(2); }
const OUT = process.env.OUTDIR || path.join(__dirname, 'out', 'baseline');
const TOD = { noon: 0.5, dusk: 0.77, night: 0.95, rain: 0.5 };
const VIEWS = (process.env.VIEWS || 'noon,dusk,night,rain').split(',').filter((v) => v in TOD);
// Named cameras beyond the arrival points: the speed scenes (tools/dev/speed.js) and the sights the run's tracks name.
// [name, map, x, y, dir (radians), pitch (look angle in radians: + up, - down)]
const NAMED = [
  ['oakhaven-street', 'oakhaven', 23.5, 6.5, Math.PI / 2, 0], ['oakhaven-graves', 'oakhaven', 64, 51.5, Math.PI / 2, 0],
  ['boar-room', 'tavern', 8.5, 10.5, -1.57, 0], ['deepwoods-camp', 'deepwoods', 27.5, 30.5, -1.57, 0],
  ['deepwoods-furrow', 'deepwoods', 28.35, 24.6, 1.80, 0], ['deepwoods-wreck', 'deepwoods', 26.9, 39.0, 2.05, 0], ['deepwoods-roof', 'deepwoods', 29.5, 17.5, -1.9, 0],
  ['harbour-yard', 'cantabile_harbour', 33.5, 49.5, -Math.PI / 2, 0], ['harbour-mole', 'cantabile_harbour', 60.5, 52.5, 0, 0],
  // the same street from above and at the feet: free look is where flat cards show (track DEPTH)
  ['oakhaven-street-down', 'oakhaven', 23.5, 6.5, Math.PI / 2, -0.35], ['oakhaven-street-up', 'oakhaven', 23.5, 6.5, Math.PI / 2, 0.5],
];
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.__r3d21 = { automation: true, force: true }; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'on', cap: 80 })); } catch (e) { /* none */ } });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3900') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  if (mode === 'make') {
    const arrive = await page.evaluate(() => Object.keys(G.maps).sort().map((id) => { const sp = G.maps[id].spawn || { x: 1.5, y: 1.5, dir: 0 }; return ['arrive-' + id, id, +sp.x.toFixed(2), +sp.y.toFixed(2), +((sp.dir || 0)).toFixed(4), 0]; }));
    const cams = NAMED.concat(arrive).map(([name, map, x, y, dir, pitch]) => ({ name, map, x, y, dir, pitch }));
    fs.writeFileSync(CAMS, JSON.stringify(cams, null, 0).replace(/\},/g, '},\n') + '\n');
    console.log('wrote', cams.length, 'cameras to', CAMS); await browser.close(); return;
  }
  fs.mkdirSync(OUT, { recursive: true });
  const cams = JSON.parse(fs.readFileSync(CAMS, 'utf8')).filter((c) => c.name.includes(filter));
  await page.evaluate(() => {
    GFX.illustratedScreens = false; PRESETS.apply('cinematic'); if (R3D.setMode) R3D.setMode('on');
    window.requestAnimationFrame = () => 0;
    window.PITCH = () => { if (R3D.camera && R3D.camera.setAngle) R3D.camera.setAngle(window.__pitch || 0); };   // pitch is a look ANGLE in radians (+ up, - down), not the engine's rows
    window.CLEAN = () => { const n = document.querySelector('#msgs'); if (n) n.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; };
    // Every camera starts from the same saved world with the same seed, so the same people stand in the same places in the
    // "before" and the "after", whatever was shot earlier in the run and whichever cameras a filter leaves out.
    window.__world = JSON.stringify(snapshotGame());
    window.GO = (c, tod, sky) => {
      closeModal(); hide('#event'); if (!G.maps[c.map]) return null;
      { let s = 20261214; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }
      restoreGame(JSON.parse(window.__world));
      { const r = document.querySelector('#p11c-recap'); if (r) r.remove(); }   // restoring opens the "Previously…" card (js/calendar11.js); it must not be in the picture
      loadMap(c.map, { x: c.x, y: c.y, dir: c.dir });
      G.state = 'play'; G.tod = tod; G.fadeT = 0; if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold(sky);
      UPG.tutorial = false; G.player.hp = G.player.hpMax = 999; G.noise = 0; window.__pitch = c.pitch || 0; PITCH();
      for (const e of G.ents) if (e.kind === 'enemy') e.state = 'idle';
      for (let i = 0; i < 8; i++) { window.advanceTime(1000 / 30); CLEAN(); }
      return { x: Engine.cam.x, y: Engine.cam.y };
    };
  });
  let wrong = 0; const log = [];
  for (const c of cams) for (const v of VIEWS) {
    errs.length = 0; let at;
    try { at = await page.evaluate(([c, tod, sky]) => GO(c, tod, sky), [c, TOD[v], v === 'rain' ? 'rain' : 'clear']); } catch (e) { const l = ['FAIL', c.name, v, String(e.message).slice(0, 160)].join(' '); console.log(l); log.push(l); wrong++; continue; }
    if (!at) { const l = ['SKIP', c.name, v, 'no such map'].join(' '); console.log(l); log.push(l); wrong++; continue; }
    for (let k = 0; k < 3; k++) { await page.evaluate(() => { for (let i = 0; i < 3; i++) { window.advanceTime(1000 / 60); CLEAN(); PITCH(); } }); await page.waitForTimeout(400); }
    const cover = await page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal.on, #event.on')].filter((n) => n.offsetParent !== null).map((n) => n.id || n.className).join(','));
    if (cover) { const l = ['FAIL', c.name, v, 'a panel covers the view: ' + cover].join(' '); console.log(l); log.push(l); wrong++; continue; }
    const live = await page.evaluate(() => ({ preset: PRESETS.current(), r3d: !!(R3D.active && R3D.active()), sky: (typeof Weather !== 'undefined' && Weather.state) || '' }));
    const ok = live.preset === 'cinematic' && live.r3d; if (!ok) wrong++;
    const file = path.join(OUT, (process.env.TAG || '') + c.name + '-' + v + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1280, height: 600 } });
    const line = [ok ? 'shot' : 'WRONG', c.name, v, 'preset=' + live.preset, 'r3d=' + live.r3d, 'sky=' + live.sky, at.x.toFixed(1) + ',' + at.y.toFixed(1), errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 2)) : ''].join(' ');
    console.log(line); log.push(line);
  }
  fs.writeFileSync(path.join(OUT, (process.env.TAG || '') + 'shots.log'), log.join('\n') + '\n');
  await browser.close(); if (wrong) { console.error(wrong + ' shots failed, were skipped, or were not cinematic + 3d'); process.exit(2); }
})().catch((e) => { console.error(e); process.exit(1); });
