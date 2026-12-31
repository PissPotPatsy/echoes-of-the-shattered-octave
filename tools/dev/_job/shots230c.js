// pictures of the warnings (Phase 230, C): node shots230c.js OUT [phone=1] name=map:foe:dist:tellkey:u[:opts] ...   (3D view, Cinematic)
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const [OUT, ...A] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const phone = A.includes('phone=1'), SC = A.filter((a) => a !== 'phone=1');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(phone ? { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 960, height: 600 } }), page = await ctx.newPage(); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (/warning|error/.test(m.type()) && /tells230|r3d21|office221|machines222/.test(m.text())) console.log('[console]', m.text().slice(0, 1200)); });
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3983') + '/?nosw=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await page.locator('.classlist button').nth(2).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(500);
  await page.evaluate((phone) => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; GFX.illustratedScreens = false; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); UPG.tutorial = false; UPG._ambT = 99; if (R3D.setSize && phone) R3D.setSize(1);
    try { ACCESS.setCaptions(true); } catch (e) {}
    window.__vt = performance.now(); performance.now = () => window.__vt;
    window.T = {
      lane(map, n) { const m = G.map, ok = (x, y) => !m.isBlocked(x, y) && !G.ents.some((q) => q.solid && Math.hypot(q.x - x - 0.5, q.y - y - 0.5) < 0.9), mid = [m.w / 2, m.h / 2]; let best = null, bd = 1e9;
        for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { let k = 0; while (k <= n && ok(x + dx * k, y + dy * k) && ok(x + dx * k + dy, y + dy * k + dx) && ok(x + dx * k - dy, y + dy * k - dx)) k++; if (k <= n) continue; const d = Math.hypot(x - mid[0], y - mid[1]); if (d < bd) { bd = d; best = [x + 0.5, y + 0.5, Math.atan2(dy, dx)]; } } return best; },
      stage(map, foe, dist, o) {
        G.state = 'play'; G.dead = false; GFX.reduceMotion = !!o.rm; const L = map === 'clearing' ? [16.5, 9.0, -Math.PI / 2] : null; loadMap(map, L ? { x: L[0], y: L[1], dir: L[2] } : undefined); G.fadeT = 0; try { Weather.hold('clear'); } catch (e) {} G.tod = o.tod || 0.45;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        const q = L || T.lane(map, 5) || [G.map.w / 2, G.map.h / 2, 0]; const turn = o.look || 0; T.P = [q[0], q[1], q[2] + turn]; const p = G.player; p.hp = p.hpMax = 4000; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); STRIKE200.setOn(true); STRIKE200.reset(); G.attack.t = 0;
        const a = q[2], e = hydrate({ kind: 'enemy', type: foe, x: q[0] + Math.cos(a) * dist, y: q[1] + Math.sin(a) * dist }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.guard = false; e.hp = 4000; G.ents.push(e); T.e = e; T.dist = dist; return q; },
      put() { const c = Engine.cam; c.x = T.P[0]; c.y = T.P[1]; c.dir = T.P[2]; c.bob = 0; G.vel.x = G.vel.y = 0; if (R3D.camera) R3D.camera.setAngle(T.pitch == null ? -0.09 : T.pitch); },
      step() { T.put(); G.player.hp = 4000; if (SEIZE205.S.by) SEIZE205.reset(); window.__vt += 1000 / 60; update(1 / 60); T.e.alertT = 99; T.put(); },
      frame() { window.__vt += 1; T.put(); const st = G.state; render(); G.state = st; const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; },
      until(key, u) { for (let i = 0; i < 60 * 40; i++) { const t = TELLS230.tell(T.e); if (t && t.key === key && t.u >= u) { return i; } T.step(); animFrame(1 / 60); } return -1; },
    };
  }, phone);
  const clip = phone ? undefined : await page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, z) => z.offsetWidth * z.offsetHeight - a.offsetWidth * a.offsetHeight)[0].getBoundingClientRect(); return { x: Math.max(0, c.x), y: Math.max(0, c.y), width: Math.min(960, c.width), height: Math.min(600, c.height * 0.76) }; });
  for (const s of SC) {
    const [name, rest] = s.split('='), [map, foe, dist, key, u, opt] = rest.split(':'), o = {}; for (const k of (opt || '').split(',')) if (k) { const [a, b] = k.split('~'); o[a] = b == null ? 1 : +b; } const t0 = Date.now();
    try {
      const r = await page.evaluate(([map, foe, dist, key, u, o]) => { const q = T.stage(map, foe, dist, o); T.pitch = o.pitch; if (o.far) { T.e._hold = 1; } T.frame(); T.frame(); const n = T.until(key, u);
        if (o.back) { T.P = [T.P[0] - Math.cos(q[2]) * o.back, T.P[1] - Math.sin(q[2]) * o.back, T.P[2]]; T.put(); } for (let i = 0; i < 14; i++) T.frame(); const t = TELLS230.tell(T.e); return { at: q, n, t: t && [t.kind, t.key, +t.u.toFixed(2)], r3d: R3D.active(), preset: PRESETS.current(), st: TELLS230.stats(), m: T.e._m203, cap: [...document.querySelectorAll('#ac-captions div')].map((d) => d.textContent) }; }, [map, foe, +dist, key, +u, o]);
      await page.waitForTimeout(60); await page.evaluate(() => { for (let i = 0; i < 3; i++) T.frame(); }); await page.screenshot({ path: path.join(OUT, name + '.png'), clip }); console.log(name, JSON.stringify(r), (Date.now() - t0) + 'ms');
      if (o.film) { let k = 0; await page.evaluate(([key]) => { T.until(key, 0.0); }, [key]); for (let i = 0; i < o.film; i++) { await page.evaluate(() => { for (let j = 0; j < 4; j++) { T.step(); animFrame(1 / 60); } T.frame(); }); await page.screenshot({ path: path.join(OUT, name + '-f' + String(k++).padStart(3, '0') + '.png'), clip }); } }
    } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 400)); }
  }
  await b.close();
})();
