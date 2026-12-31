// pictures of the scenes for builder D: node shots229d.js OUT name ... (3D view, Cinematic)
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE); const fs = require('fs'), path = require('path');
const [OUT, ...ONLY] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const want = (k) => !ONLY.length || ONLY.includes(k);
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: { width: 960, height: 600 } }); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (/warning|error/.test(m.type()) && /229|235|malting|life60/.test(m.text())) console.log('[console]', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  if (process.env.NEWLYRA) await page.route(/js\/(figs229b|assets|paintfolk76|portraits|seated134)\.js/i, (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname), f = '/home/claude/wt/p229l' + u; if (fs.existsSync(f)) r.fulfill({ path: f }); else r.continue(); });
  await page.goto(process.env.PREVIEW_URL + '/?nosw=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
    const BASE = JSON.parse(JSON.stringify(G.flags));
    window.T = {
      fresh(o) { for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(BASE)), o || {}); G.day = 1; G.tod = 0.45; G.party = null; G.escapeTimer = 0; G.ledger = []; T.shut(); G.maps = buildAllMaps(); },
      shut() { try { hide('#event'); } catch (e) {} try { closeModal(); } catch (e) {} G.state = 'play'; G.keys = {}; },
      go(id, x, y, d) { G.state = 'play'; loadMap(id, x == null ? undefined : { x, y, dir: d || 0 }); G.fadeT = 0; try { Weather.hold('clear'); } catch (e) {} },
      find(k, v) { return G.map.entities.find((e) => e && e[k] === v) || null; }, npc(id) { return G.map.entities.find((e) => e && e.kind === 'npc' && e.id === id && !e.companion && !e.hidden) || null; },
      cam(x, y, d, p) { const c = Engine.cam; c.x = x; c.y = y; c.dir = d; c.bob = 0; G.vel.x = G.vel.y = 0; if (R3D.camera) R3D.camera.setAngle(p || 0); }, C: null,
      look(e, dx, dy, p) { T.C = () => { const x = e.x + dx, y = e.y + dy; T.cam(x, y, Math.atan2(e.y - y, e.x - x), p == null ? -0.06 : p); }; T.C(); },
      hold(x, y, d, p) { T.C = () => T.cam(x, y, d, p || 0); T.C(); },
      step(n, dt) { for (let i = 0; i < n; i++) { T.shut(); G.player.hp = G.player.hpMax; if (T.C) T.C(); update(dt || 0.05); if (T.C) T.C(); } },
      frame(dt) { if (T.C) T.C(); const st = G.state; render(dt || 0); G.state = st; },
      draw(n) { for (let i = 0; i < (n || 4); i++) T.frame(); const m = document.querySelector('#msgs'); if (m && !window.KEEP) m.innerHTML = ''; },
    };
  });
  await page.evaluate(() => {
    const N=['none','bolts','archive','smoke','tackle','lame','forty','second','rope','cart','yard','done'];
    window.RAID235 = { stage: () => (G.flags.r235 != null ? G.flags.r235 : G.flags.press_taken ? 11 : 0), go: (s) => { const n = typeof s === 'number' ? s : N.indexOf(s); if (n <= RAID235.stage()) return false; G.flags.r235 = n; return true; }, on() {} };
    window.__said=[]; const _m=msg; msg=function(t){__said.push(String(t).slice(0,80)); return _m.apply(this,arguments);};
    window.W=(k)=>{const n=YARD235.YL.findIndex(l=>l.mark===k);for(let i=0;i<4000&&YARD235.S.i<n&&RAID235.stage()===10;i++)T.step(1,0.1);};
    window.A=(k)=>{const n=YARD235.AL.findIndex(l=>l.mark===k);for(let i=0;i<9000&&YARD235.S.i<n&&RAID235.stage()===2;i++)T.step(1,0.1);};
  });
  const SC = require(require('path').resolve(process.env.SCENES));
  const clip = await page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, z) => z.offsetWidth * z.offsetHeight - a.offsetWidth * a.offsetHeight)[0].getBoundingClientRect(); return { x: Math.max(0, c.x), y: Math.max(0, c.y), width: Math.min(960, c.width), height: Math.min(600, c.height) }; });
  for (const [name, fn, more] of SC) {
    if (!want(name)) continue; const t0 = Date.now();
    try { const r = await page.evaluate(fn); const steps = more || [0];
      if (process.env.FILM) {   // FILM=frames,seconds a frame: one png a frame, the page's own clock held to it
        const [N, SEC] = process.env.FILM.split(',').map(Number), dir = path.join(OUT, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
        await page.evaluate(() => T.draw(12));
        for (let i = 0; i < N; i++) { await page.evaluate((s) => { T.step(1, s); ANIM.last = performance.now() / 1000 - s; KEEP=1; T.draw(1); ANIM.last = performance.now() / 1000; T.draw(2); }, SEC); await page.screenshot({ path: path.join(dir, String(i).padStart(3, '0') + '.png'), clip }); }
        console.log(name, 'filmed', N, (Date.now() - t0) + 'ms'); continue;
      }
      const DR = +process.env.DRAWS || 3; for (let i = 0; i < steps.length; i++) { if (steps[i]) await page.evaluate((s) => { T.step(Math.round(s / 0.05)); }, steps[i]); await page.evaluate(() => T.draw(3)); await page.waitForTimeout(120); await page.evaluate(() => T.draw(3)); for (let k = 3; k < DR; k++) { await page.evaluate(() => T.draw(1)); await page.waitForTimeout(20); } await page.screenshot({ path: path.join(OUT, name + (steps.length > 1 ? '-' + i : '') + '.jpg'), type: 'jpeg', quality: 82, clip }); }
      console.log(name, JSON.stringify(r === undefined ? null : r), (Date.now() - t0) + 'ms'); } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 300)); }
  }
  await b.close();
})();
