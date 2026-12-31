// pictures of the kiln floor (Phase 235, A): node shots235a.js OUT [phone=1] [perf=1] name=x,y,dir,pitch:opts ...   opts a~b joined by ; : fire smoke draught h along bolts folk hatch lantern day tod film run cart
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const [OUT, ...A] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const phone = A.includes('phone=1'), SC = A.filter((a) => !/^(phone|perf)=/.test(a));
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(phone ? { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 800 } }), page = await ctx.newPage(); page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (/warning|error/.test(m.type()) && !/404|GPU stall|swiftshader/i.test(m.text())) console.log('[console]', m.text().slice(0, 1600)); });
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3985') + '/?nosw=1', { waitUntil: 'domcontentloaded', timeout: 900000 });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await page.locator('.classlist button').nth(2).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(500);
  await page.evaluate((phone) => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; GFX.illustratedScreens = false; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); UPG.tutorial = false; UPG._ambT = 99; if (R3D.setSize) R3D.setSize(1); LIGHT21.lampShadows(true);
    window.__vt = performance.now(); performance.now = () => window.__vt;
    window.FILM = (i, n) => { const o = T.o, u = i / (n - 1), s = u * u * (3 - 2 * u); if (o.up) T.set.h = (o.h || 0) + s * o.up; if (o.go) T.set.along = (o.along || 0) + s * o.go; if (o.pan) T.P[2] = T.P0[2] + s * o.pan; if (o.dx) T.P[0] = T.P0[0] + s * o.dx; if (o.dy) T.P[1] = T.P0[1] + s * o.dy; if (o.tilt) T.P[3] = T.P0[3] + s * o.tilt; if (o.lit) KILN235.fire(s * o.lit, true); if (o.fog) KILN235.smoke(Math.max(0, s * 1.3 - 0.3) * o.fog, true); if (o.drop && u > 0.35) { T.set.run = true; T.set.h = Math.max(-1.4, T.set.h - 0.62); T.set.take = [13.15, 10.5]; } };
    window.T = {
      put() { const c = Engine.cam; c.x = T.P[0]; c.y = T.P[1]; c.dir = T.P[2]; c.bob = 0; G.vel.x = G.vel.y = 0; R3D.camera.setAngle(T.P[3]); },
      step() { T.put(); if (T.each) T.each(); G.player.hp = 100; window.__vt += 1000 / 60; const st = G.state; update(1 / 60); G.state = 'play'; T.put(); },
      frame() { window.__vt += 1; T.put(); render(); const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; },
      stage(v, o) {
        T.P = v.slice(); T.P0 = v.slice(); T.each = null; G.flags.r235 = 0; loadMap('p235_kiln', { x: v[0], y: v[1], dir: v[2] }); for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i]._t) G.ents.splice(i, 1); G.state = 'play'; hide('#event'); closeModal(); G.fadeT = 0; G.tod = o.tod || 0.34; const L = LOAD235.press();
        KILN235.fire(o.fire || 0, true); KILN235.smoke(o.smoke || 0, true); if (o.draught != null) KILN235.draught(o.draught, true); if (o.raker) KILN235.raker(1, true); if (o.steam) KILN235.steam(o.steam, true); if (o.bolts) KILN235.boltsOut(o.bolts); if (o.hatch) KILN235.open('hatch', true); if (o.inner) KILN235.open('inner', true); if (o.lantern != null) KILN235.lantern(!!o.lantern); if (o.cart) KILN235.cart({ x: 7.5, y: 7.1, dir: 0 });
        T.set = { h: o.h || 0, along: o.along || 0, hold: ['tobiah'], run: false }; T.each = () => L.set(T.set); L.put(T.set);
        if (o.folk) { KILN235.shovels(40 - o.folk); const R = KILN235.rows(); let n = 0; for (let i = 0; n < o.folk && i < 400; i++) { const r = R[(i * 5) % 12], x = r.x0 + ((i * 0.618034) % 1) * (r.x1 - r.x0); if (r.gap && x > r.gap[0] && x < r.gap[1]) continue; if (Math.hypot(x - v[0], r.y - v[1]) < 1.1) continue; if (G.ents.some((e) => e._t && Math.hypot(e.x - x, e.y - r.y) < 0.7)) continue; G.ents.push({ kind: 'npc', _t: 1, id: 'hollow', name: 'x', sprite: ['hollow', 'p60_wom_a', 'hollow', 'p60_man_a'][n % 4], x, y: r.y, facing: i % 2 ? 0 : Math.PI, scale: 1, radius: 0.3, solid: false, loop: true, lines: [''] }); n++; } }
        if (o.boy) G.ents.push({ kind: 'npc', _t: 1, id: 'hollow', name: 'x', sprite: NPCS.tobiah ? NPCS.tobiah.sprite : 'townsman', x: 12.6, y: 10.5, facing: Math.PI, scale: 1, radius: 0.3, solid: false, lines: [''] });
        T.who = []; const man = (k, act, x, y, f, i) => { const e = { kind: 'npc', _t: 1, id: 'hollow', name: 'x', sprite: 'hollow', x, y, facing: f || 0, scale: 1, radius: 0.3, solid: false, loop: true, lines: [''], _r235: k, r235: { act, t: (i || 0) * 0.37, i: i || 0 } }; G.ents.push(e); T.who.push(e); return e; };
        if (o.forty) { KILN235.shovels(0); const B = KILN235.BED; for (const q of FIGS235.rows({ x0: 2.2, y0: 5.4, x1: 11.8, y1: 15.8, bed: { x0: B.x0 - 0.3, y0: B.y0 - 0.3, x1: B.x1 + 0.3, y1: B.y1 + 0.3 } }, o.forty)) if (Math.hypot(q.x - v[0], q.y - v[1]) > 1.2) man('hollow', 'sweep', q.x, q.y, q.facing, q.i); man('small', 'sweep', 6.35, 11.35, 0.4, 3); }
        if (o.crew) { man('tobiah', o.crew > 1 ? 'hold' : 'haul', 12.6, 10.5, Math.PI); if (o.crew < 2) { man('kaelen', 'haul', 11.2, 10.5, Math.PI); man('vane', 'haul', 10.2, 10.45, Math.PI); } man('mags', 'door', 8.35, 3.7, Math.PI / 2); }
        const each = T.each; T.each = () => { each(); for (const e of T.who) e.r235.t += 1 / 60; }; T.o = o;
        for (let i = 0; i < (o.run || 40); i++) T.step(); },
    };
  }, phone);
  const clip = phone ? undefined : await page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, z) => z.offsetWidth * z.offsetHeight - a.offsetWidth * a.offsetHeight)[0].getBoundingClientRect(); return { x: Math.max(0, c.x), y: Math.max(0, c.y), width: Math.min(1280, c.width), height: Math.min(800, c.height * 0.76) }; });
  if (A.includes('perf=1')) {
    const r = await page.evaluate(() => { delete performance.now; const out = {}, med = (a) => { a.sort((x, y) => x - y); return +a[a.length >> 1].toFixed(3); };
      const go = (name, n) => { const gl = R3D.frame.gl, a = [], b = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); T.step(); T.frame(); a.push(performance.now() - t0); gl.finish(); b.push(performance.now() - t0); } out[name] = { js: med(a), all: med(b), r3d: +R3D.stats.cpu.toFixed(2), room: +KILN235.stats.ms.toFixed(3), load: +LOAD235.stats.ms.toFixed(3), lamps: +LIGHT21.lampState.ms.toFixed(3) }; };
      const S = (o) => T.stage([3.3, 14.3, -0.72, 0.06], o), base = { fire: 1, smoke: 0.6, h: 5, along: 0.5, folk: 30 };
      LIGHT21.lampShadows(true); S(base); go('warm', 25); go('all of it', 60); LIGHT21.lampShadows(false); go('no lamp shadow', 60); LIGHT21.lampShadows(true); S(Object.assign({}, base, { smoke: 0 })); go('no smoke', 60); S({ folk: 30 }); go('quiet', 60);
      loadMap('malting', { x: 23, y: 16.5, dir: 0 }); G.state = 'play'; T.P = [23, 16.5, 0, 0]; T.each = null; go('press room warm', 15); go('press room', 60);
      const t0 = performance.now(); LOAD235.press; const L = LOAD235.hang({ id: 'perf', beam: { x0: 0, y0: 0, x1: 4, y1: 0, z: 2 }, x: 2, len: 1, kg: 60 }); L.haul(3); const t1 = performance.now(); for (let i = 0; i < 2000; i++) L.tick(1 / 60); out.solver = +((performance.now() - t1) / 2000).toFixed(4); L.off(); return out; });
    console.log('PERF' + (phone ? ' phone size' : ''), JSON.stringify(r, null, 1));
  }
  for (const s of SC) {
    const i0 = s.indexOf('='), name = s.slice(0, i0), [v, opt] = s.slice(i0 + 1).split(':'), o = {}; for (const k of (opt || '').split(';')) if (k) { const [a, c] = k.split('~'); o[a] = c == null ? 1 : +c; } const t0 = Date.now();
    try {
      const r = await page.evaluate(([v, o]) => { T.stage(v, o); LIGHT21.lampState.who = -1; T.frame(); LIGHT21.lampState.fade = 1; for (let i = 0; i < 3; i++) T.frame(); const gl = R3D.frame.gl; return { map: G.mapId, r3d: R3D.active(), preset: PRESETS.current(), glerr: gl.getError(), lamp: [LIGHT21.lampState.who, +LIGHT21.lampState.fade.toFixed(2), LIGHT21.lampState.size, +LIGHT21.lampState.ms.toFixed(2)], kiln: KILN235.stats, load: LOAD235.stats, h: [R3D.frame.w, R3D.frame.h] }; }, [v.split(',').map(Number), o]);
      await page.waitForTimeout(60); await page.evaluate(() => { T.frame(); T.frame(); }); await page.screenshot({ path: path.join(OUT, name + '.png'), clip }); console.log(name, JSON.stringify(r), (Date.now() - t0) + 'ms');
      if (o.film) for (let i = 0; i < o.film; i++) { await page.evaluate(([i, n]) => { if (window.FILM) window.FILM(i, n); for (let j = 0; j < 5; j++) T.step(); T.frame(); }, [i, o.film]); await page.screenshot({ path: path.join(OUT, name + '-f' + String(i).padStart(3, '0') + '.png'), clip }); }
    } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 900)); }
  }
  await b.close();
})();
