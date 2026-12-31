// pictures of the lane and the gate: PREVIEW_URL=... node shots236.js OUT [name ...]   (3D view, Cinematic). FILM=frames,secs films the named ones
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE); const fs = require('fs'), path = require('path');
const [OUT, ...ONLY] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
// name, kind (lane T | gate t | peace hour | grove...), number, x, y, looking at x, y, pitch
const SC = [
  ['p1-lane', 'peace', 11, 17.6, 21.4, 17.4, 40, 0], ['p2-blue', 'peace', 11, 17.6, 38.6, 13.4, 40.8, 0], ['p3-peg', 'peace', 11, 16.9, 25.6, 14.3, 24.5, -0.08], ['p4-lissa', 'peace', 11, 7.6, 10.7, 7.5, 12.4, -0.12], ['p5-bottom', 'peace', 11, 17.5, 50, 17.5, 60, 0], ['p6-till', 'peace', 11, 18.6, 25.6, 20.6, 24.5, -0.05],
  ['l0-top', 'lane', 4, 16.2, 17.4, 18.6, 25, 0], ['l1-tilling', 'lane', 11.5, 17.6, 25.2, 20.8, 24.5, -0.08], ['l2-saw', 'lane', 19, 17.8, 25.6, 20.6, 24.5, -0.12], ['l3-hob', 'lane', 33, 16.4, 28.2, 19.6, 26.4, -0.04], ['l4-right', 'lane', 33, 18.4, 27.6, 14.2, 25.4, -0.02], ['l5-kids', 'lane', 44.5, 17.2, 33.8, 20.6, 32.2, -0.06],
  ['l6-lissa', 'lane', 49.8, 18.6, 30.8, 14.6, 28.6, -0.06], ['l7-rooke', 'lane', 61, 17.4, 37.8, 20.2, 36.4, -0.1], ['l8-line', 'lane', 70, 17.0, 46.4, 19.6, 38, 0.02], ['l9-five', 'lane', 93.4, 18.2, 50.6, 14.4, 52.6, -0.04], ['l10-quiet', 'lane', 104, 17.8, 47, 14.2, 26, 0.02], ['l11-peg', 'lane', 106, 17.0, 25.8, 14.4, 24.5, -0.1], ['l12-orla', 'lane', 116, 18.2, 50.4, 13.6, 47.6, 0],
  ['g1-harrow', 'gate', 4, 23.7, 5.0, 23.45, 1.5, 0.02], ['g2-axes', 'gate', 16, 24.4, 7.4, 23.5, 1.5, 0.06], ['g3-seven', 'gate', 33, 23.7, 5.4, 23.45, 1.5, 0.04], ['g4-near', 'gate', 9, 23.5, 3.6, 23.45, 1.5, -0.02],
];
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 600) } }); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (/warning|error/.test(m.type()) && /236|greening44|hollow30/.test(m.text())) console.log('[console]', m.text().slice(0, 400)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto(process.env.PREVIEW_URL + '/?nosw=1', { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  await page.evaluate(() => { CREATE.name = 'Wren Ashby'; CREATE.face = 1; CREATE.cls = 1; CREATE.bio = []; CREATE.attrs = Object.assign({}, CLASSES[1].attrs); startGame(); document.getElementById('btn-intro-skip').onclick({ stopPropagation() {} }); });
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); document.querySelectorAll('.intro,#intro').forEach((e) => e.classList.add('hidden'));
    window.showEvent = () => { G.state = 'play'; };
    window.CAM = (x, y, tx, ty, p) => { const c = Engine.cam; c.x = x; c.y = y; c.dir = Math.atan2(ty - y, tx - x); c.bob = 0; G.vel.x = G.vel.y = 0; if (R3D.camera) R3D.camera.setAngle(p || 0); };
    window.STEP = (dt) => { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(dt); };
    window.DRAW = (n) => { for (let i = 0; i < n; i++) { const s = G.state; render(0.033); G.state = s; } };
    window.SET = (kind, v, x, y) => { const f = G.flags; for (const k of Object.keys(f)) if (/^(g44|l236|g236|greening|escaped|rite_|bore_)/.test(k)) delete f[k]; f.lyra_met = f.kaelen_met = f.gate_open = true; G.day = 3; G.tod = 0.46;
      if (kind === 'peace') { G.tod = v / 24; loadMap('p30_hollow', { x, y, dir: 0 }); return; }
      f.coil_done = f.rite_started = f.bore_seated = f.bore_broken = f.greening = true; f.r43 = 7; G.day = 10; G.tod = 0.6; G.escapeTimer = 120; G.maps.oakhaven = buildOakhaven(true);
      if (kind === 'lane') { f.g44 = 1; f.l236 = 2; f.l236_t = v; loadMap('p30_hollow', { x, y, dir: 0 }); LANE236.X.T = v; return; }
      f.g44 = 5; f.g44_gate = 1; f.g236 = 1; loadMap('oakhaven', { x, y, dir: 0 }); GREEN44.R.gt = -1; GATE236.begin(); GATE236.X.t = Math.max(0, v - 0.2); for (let i = 0; i < 2; i++) STEP(0.05); }; });
  for (const [name, kind, v, x, y, tx, ty, p] of SC) {
    if (ONLY.length && !ONLY.includes(name)) continue; const t0 = Date.now();
    try {
      await page.evaluate(([k, v, x, y, tx, ty, p]) => { SET(k, v, x, y); CAM(x, y, tx, ty, p); for (let i = 0; i < 6; i++) { STEP(0.03); CAM(x, y, tx, ty, p); } document.getElementById('msgs').innerHTML = ''; }, [kind, v, x, y, tx, ty, p]);
      if (process.env.FILM) { const [N, SEC] = process.env.FILM.split(',').map(Number), d = path.join(OUT, name); fs.mkdirSync(d, { recursive: true }); for (let i = 0; i < N; i++) { await page.evaluate(([w, sec]) => { CAM(...w); STEP(sec / 2); CAM(...w); STEP(sec / 2); ANIM.last = performance.now() / 1000 - sec; CAM(...w); DRAW(1); ANIM.last = performance.now() / 1000; DRAW(1); }, [[x, y, tx, ty, p], SEC]); await page.screenshot({ path: path.join(d, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 88 }); } }
      else { for (let i = 0; i < 6; i++) { await page.evaluate((w) => { CAM(...w); STEP(0.02); CAM(...w); ANIM.last = performance.now() / 1000 - 0.03; DRAW(2); }, [x, y, tx, ty, p]); await page.waitForTimeout(200); } await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88 }); }
      console.log(name, await page.evaluate(() => GFX.preset + ' 3d ' + R3D.active() + ' T ' + LANE236.X.T.toFixed(1) + ' ents ' + G.ents.length + ' err ' + FIGS236.stats.err), Date.now() - t0 + 'ms');
    } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 400)); }
  }
  await b.close();
})();
