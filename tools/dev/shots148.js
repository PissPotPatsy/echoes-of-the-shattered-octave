// Phase 148: the peopled places. Pictures of Null-Watch's Wall and the Talking Halls into screenshots/p148/148-*.jpg
// (JPEG, q 85), 1280 x 800, in the Cinematic preset.
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/shots148.js [OUTDIR] [PREFIX=before] [name ...]
// Names: redoubt redoubt2 tally leadcup gifstreet gifwalk street square yard gate walk walk2 stair tower night halls hallsmess (default: all).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(__dirname, '..', '..', 'screenshots', 'p148');
const PRE = args[0] && args[0].startsWith('PREFIX=') ? args.shift().slice(7) : '148';
const ONLY = args.filter((a) => /^[a-z0-9]+$/.test(a));
const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /people148/.test(m.text()))) console.log('[console]', m.text().slice(0, 400)); });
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
  // a scene: where is an expression evaluated in the page returning [map, x, y, dir, pitch, tod]
  const scene = async (name, where) => {
    if (!want(name)) return;
    const r = await ev((src) => {
      const R = RIFT100, pol = R.pol, P = R.P, RC = R.RC; void pol; void P; void RC;
      const [map, x, y, dir, pitch, tod] = eval(src);   // eslint-disable-line no-eval
      SH.at(map, x, y, dir, tod); SH.step(6); SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame();
      const near = G.ents.filter((e) => e && !e.hidden && !e.dead && e.kind === 'npc' && Math.hypot(e.x - x, e.y - y) < 30).length;
      const mine = G.ents.filter((e) => e && e._p148 && !e.hidden).map((e) => [Math.hypot(e.x - x, e.y - y), e]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([dd, e]) => dd.toFixed(1) + '@' + (Math.atan2(e.y - y, e.x - x) - dir).toFixed(2) + (e._screen ? 's' : ''));
      return { map: G.mapId, x: +x.toFixed(1), y: +y.toFixed(1), peopleWithin30: near, ents: G.ents.length, mine };
    }, where);
    console.log(name, JSON.stringify(r));
    await settle3d(); await shot(name);
  };
  // a walking loop: n frames, each a quarter of a second of the game's own time, into OUT/<PRE>-<name>/fNNN.png
  const gif = async (name, where, n) => {
    if (!want(name)) return;
    await ev((src) => { const R = RIFT100, pol = R.pol, P = R.P, RC = R.RC; void pol; void P; void RC; const [map, x, y, dir, pitch, tod] = eval(src); SH.at(map, x, y, dir, tod); SH.step(6); SH.place(x, y, dir, pitch); SH.clearMsgs(); window.__gp = [x, y, dir, pitch]; }, where);   // eslint-disable-line no-eval
    await settle3d();
    const dir2 = path.join(OUT, PRE + '-' + name); fs.mkdirSync(dir2, { recursive: true });
    const clip = await canvasBox();
    for (let i = 0; i < n; i++) {
      await ev(() => { SH.step(5); const [x, y, dir, pitch] = window.__gp; SH.place(x, y, dir, pitch); SH.clearMsgs(); SH.frame(); });
      await page.waitForTimeout(50); await ev(() => SH.frame());
      await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip });
    }
    console.log('frames', dir2);
  };
  await gif('gifstreet', "['p100_wall', 118.5, 110.5, 0, 0.02, 0.55]", 40);
  await gif('gifwalk', "(() => { const [x, y] = pol(RC - 2.9, 1.2); return ['p100_wall', x, y, -(1.2 + 90) * Math.PI / 180, 0.02, 0.55]; })()", 40);
  // the Wall: the main street east from the west of the square; the square; the mooring-yard; the west gate
  await scene('street', "['p100_wall', 130.5, 110.5, 0, 0.02, 0.55]");
  await scene('square', "['p100_wall', 160.5, 112.5, -0.2, 0.03, 0.55]");
  await scene('yard', "['p100_wall', 298.5, 104.5, -0.3, 0.03, 0.55]");
  await scene('gate', "['p100_wall', 24.5, 110.5, Math.PI, 0.02, 0.55]");
  // the wall-walk, looking along it from between Five and Six, and from by Seven
  await scene('walk', "(() => { const [x, y] = pol(RC - 2.9, 1.2); return ['p100_wall', x, y, -(1.2 + 90) * Math.PI / 180, 0.02, 0.55]; })()");
  await scene('walk2', "(() => { const [x, y] = pol(RC - 2.6, 21); return ['p100_wall', x, y, -(21 - 90) * Math.PI / 180, 0.02, 0.55]; })()");
  await scene('stair', "(() => { const [x, y] = pol(RC - 17, 4.5); return ['p100_wall', x, y, -4.5 * Math.PI / 180, 0.1, 0.55]; })()");
  await scene('tower', "(() => { const [x, y] = pol(RC - 3.2, 14.5); return ['p100_wall', x, y, -(14.5 - 90) * Math.PI / 180, 0.02, 0.55]; })()");
  await scene('night', "(() => { const [x, y] = pol(RC - 2.6, 5.5); return ['p100_wall', x, y, -(5.5 + 90) * Math.PI / 180, 0.02, 0.95]; })()");
  // the Talking Halls: the long hall from its west end; the mess tables
  await scene('halls', "['p100_halls', 5.5, 15.5, 0, 0.03, 0.55]");
  await scene('hallsmess', "['p100_halls', 24.5, 19.5, -0.5, 0.03, 0.55]");
  // Redoubt Zero: the yard from the mast, looking north; the Tally; the Lead Cup
  await scene('redoubt', "['p114_redoubt', 31.5, 61.0, -Math.PI / 2 - 0.15, 0.03, 0.55]");
  await scene('redoubt2', "['p114_redoubt', 38.5, 60.5, -Math.PI / 2 - 0.9, 0.03, 0.55]");
  await scene('tally', "['p114_taverns', 9.2, 9.2, -Math.PI / 2 - 0.55, 0.03, 0.75]");
  await scene('leadcup', "['p114_taverns', 13.8, 9.2, -0.45, 0.03, 0.75]");
  await browser.close();
})();
