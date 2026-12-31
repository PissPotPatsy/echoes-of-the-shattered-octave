// pictures of the raid for builder B: PREVIEW_URL=... node shots235b.js OUT [name ...]   (3D view, Cinematic). FILM=frames,secs films the named ones
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE); const fs = require('fs'), path = require('path');
const [OUT, ...ONLY] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
// name, stage, beat, seconds into it, x, y, looking at x, y, pitch
const SC = [
  ['1-bolts', 1, 'bolt', 6, 7.6, 13.4, 6.6, 10.4, -0.1], ['3-smoke', 3, 'up', 5, 11.6, 13.6, 4, 7.6, 0], ['4-tackle', 4, 'lift', 9, 7.2, 14.4, 9.6, 9.6, 0.08], ['4-hands', 4, 'lift', 7, 9.6, 11.1, 9.4, 8.6, 0], ['5-lame', 5, 'strike', 2.5, 7.0, 12.6, 8.0, 17, -0.04], ['5-shot', 5, 'shot', 1.2, 7.4, 9, 8.1, 2.9, 0],
  ['6-in', 6, 'in', 12, 11.8, 12.6, 3, 11, -0.04], ['6-rows', 6, 'queue', 3, 12.4, 15.6, 5, 8, -0.05], ['6-small', 6, 'water', 1, 9.4, 8.9, 7.95, 10.25, -0.12], ['7-count', 7, 'count', 1.6, 10.9, 9.6, 12.9, 10.5, 0.02], ['7-far', 7, 'count', 2.2, 7.4, 8.9, 12.8, 10.5, 0.02],
  ['8-runs', 8, 'runs', 0.5, 10.8, 12.8, 9.2, 8, 0.08], ['8-hung', 8, 'hung', 4, 9.6, 9.4, 7.5, 7.05, 0.14], ['9-strokes', 9, 'strokes', 3.1, 9.2, 9.0, 8.4, 5, 0.12], ['9-under', 9, 'under', 9, 9.4, 10.2, 7.4, 6.6, 0], ['9-step', 9, 'step', 4, 9.6, 12.2, 7.2, 16, -0.03], ['9-out', 9, 'out', 2.5, 9.6, 10.6, 7.6, 4, 0], ['11-ward', 11, '', 5, 11.8, 14.6, 4, 7, -0.04],
];
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 600) } }); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (/warning|error/.test(m.type()) && /235/.test(m.text())) console.log('[console]', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto(process.env.PREVIEW_URL + '/?nosw=1', { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  await page.evaluate(() => { CREATE.name = 'Wren Ashby'; CREATE.face = 1; CREATE.cls = 1; CREATE.bio = []; CREATE.attrs = Object.assign({}, CLASSES[1].attrs); startGame(); document.getElementById('btn-intro-skip').onclick({ stopPropagation() {} }); });
  await page.waitForTimeout(800); await page.addScriptTag({ content: fs.readFileSync(path.join(process.cwd(), 'test/raid235.page.js'), 'utf8') });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); hide('#title'); hide('#create'); hide('#intro'); G.state = 'play'; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); document.querySelectorAll('.intro,#intro').forEach((e) => e.classList.add('hidden'));
    window.CAM = (x, y, tx, ty, p) => { const c = Engine.cam; c.x = x; c.y = y; c.dir = Math.atan2(ty - y, tx - x); c.bob = 0; G.vel.x = G.vel.y = 0; if (R3D.camera) R3D.camera.setAngle(p || 0); };
    window.DRAW = (n) => { for (let i = 0; i < n; i++) { const s = G.state; render(0.033); G.state = s; } }; });
  for (const [name, s, k, t, x, y, tx, ty, p] of SC) {
    if (ONLY.length && !ONLY.includes(name)) continue; const t0 = Date.now();
    try {
      const st = await page.evaluate(([s, k, t, x, y]) => { T.fresh({ r235: s, press_taken: s > 9 }); G.tod = 0.45; T.enter({ x, y, dir: 0 }); const at = () => { Engine.cam.x = x; Engine.cam.y = y; }; T.fast(true); let n = 0; while (k && RAID235.S.k !== k && n++ < 4000) { at(); G.player.hp = G.player.hpMax; T.step(0.1); } T.fast(false); for (let i = 0; i < t * 20; i++) { at(); T.step(0.05, 0.05); } return [RAID235.name(), RAID235.S.k, +RAID235.S.t.toFixed(1), JSON.stringify(RAID235.S.load)]; }, [s, k, t, x, y]);
      if (process.env.FILM) { const [N, SEC] = process.env.FILM.split(',').map(Number), d = path.join(OUT, name); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); for (let i = 0; i < N; i++) { await page.evaluate(([v, sec]) => { CAM(...v); T.step(sec, sec); ANIM.last = performance.now() / 1000 - sec; CAM(...v); DRAW(1); ANIM.last = performance.now() / 1000; DRAW(1); }, [[x, y, tx, ty, p], SEC]); await page.screenshot({ path: path.join(d, String(i).padStart(3, '0') + '.png') }); } }
      else { for (let i = 0; i < 5; i++) { await page.evaluate((v) => { CAM(...v); update(0.02); CAM(...v); ANIM.last = performance.now() / 1000 - 0.03; DRAW(2); }, [x, y, tx, ty, p]); await page.waitForTimeout(200); } await page.screenshot({ path: path.join(OUT, name + '.png') }); }
      console.log(name, st.join(' '), await page.evaluate(() => GFX.preset + ' ' + R3D.active()), Date.now() - t0 + 'ms');
    } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 300)); }
  }
  await b.close();
})();
