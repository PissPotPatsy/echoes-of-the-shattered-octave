// pictures and films of Phase 237: node shots237.js OUT scene=from,to,every[:opts] ...   scenes: boar boarword ring ringno camp aegis ear  opts a~b;c  (phone, aim, dir, x, y)
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const [OUT, ...A] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const phone = A.includes('phone=1'), SC = A.filter((a) => !/^phone=/.test(a));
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
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; GFX.illustratedScreens = false; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); UPG.tutorial = false; UPG._ambT = 99; if (R3D.setSize) R3D.setSize(phone ? 0.75 : 1);
    window.__vt = performance.now(); performance.now = () => window.__vt; if (phone) { try { setTouchMode(true); } catch (e) { /* none */ } }
    window.__card = null; const _se = showEvent; showEvent = function (t, body, c) { window.__card = c; return _se.apply(this, arguments); };
    const st = document.createElement('style'); st.textContent = '#msgs .m{animation:none!important;transition:none!important;opacity:1!important}'; document.head.appendChild(st);
    window.pick = (re) => { const c = (window.__card || []).find((o) => re.test(o.t)); hide('#event'); G.state = 'play'; if (c && c.f) c.f(); return !!c; };
    window.T = { t: 0, each: null,
      step() { window.__vt += 1000 / 60; T.t += 1 / 60; if (T.each) T.each(T.t); G.player.hp = Math.max(G.player.hp, 60); if (G.state === 'play') update(1 / 60); },
      frame() { const m = document.querySelector('#msgs'); if (m) while (m.children.length > 1) m.removeChild(m.firstChild); render(); },
      clean() { closeModal(); hide('#event'); G.state = 'play'; G.keys = {}; G.vel.x = G.vel.y = 0; } };
    const aim = (x, y) => { const c = Engine.cam; c.dir = Math.atan2(y - c.y, x - c.x); };
    window.SCENE = {
      boar(o) {
        for (const k of Object.keys(G.flags)) if (/^p48|p237|davin/.test(k)) delete G.flags[k]; G.day = 2; G.tod = 20.01 / 24; loadMap('tavern', { x: 11.9, y: 6.9, dir: 0 }); T.clean(); for (let i = 0; i < 400 && !window.__card; i++) T.step(); pick(/children/);
        for (let i = 0; i < 1200 && BOAR48.stage() !== 3; i++) T.step(); for (let i = 0; i < 900 && BOAR48.stage() !== 4; i++) T.step(); pick(/shout/); pick(/Listen/); const c = Engine.cam; c.x = o.x || 10.6; c.y = o.y || 6.9; c.dir = o.dir === undefined ? 0.02 : o.dir; c.pitch = 0; T.t = 0; T.each = (t) => { if (o.pan) c.dir = (o.dir || 0) + o.pan * Math.min(1, t / (o.for || 30)); if (o.word && t > 6 && t < 12) HUSH237.S.use = true; };
      },
      ring(o) {
        const f = G.flags; for (const k of Object.keys(f)) if (/^(ring_|coda_|p237|wearer|h66|herald)/.test(k)) delete f[k]; Object.assign(f, { part4: true, lyra_voice: true, lyra_dw_met: true, kaelen_dw_done: true, aegis_calmed: true, aegis_follow: !o.no, sable_with: true, sable_joined: true, part3: true, escaped: true, greening: true }); G.party = null; G.day = 17; G.tod = 0.8;
        loadMap('deepwoods'); T.clean(); for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; ringPlan(G); Engine.cam.x = 27.5; Engine.cam.y = 26.5; ringEnter({}); pick(/./); Engine.cam.x = RING.bx; Engine.cam.y = RING.by; Engine.cam.dir = -Math.PI / 2; Engine.cam.pitch = 0; for (let i = 0; i < 30; i++) T.step(); BOOTS125.input('song', true); for (let i = 0; i < 6000 && !STOP237.live(); i++) T.step(); T.t = 0;
        T.each = () => { const q = STOP237.beat(); if (!q) return; BOOTS125.input('song', !!q.sing && STOP237.S.t > 0.7); if (q.k === 'look' && STOP237.S.t > 1.2) { const a = STOP237.target(), c = Engine.cam, d = normAng(Math.atan2(a.y - c.y, a.x - c.x) - c.dir); c.dir += Math.max(-0.02, Math.min(0.02, d)); } };
      },
      ringno(o) { SCENE.ring(Object.assign({}, o, { no: 1 })); },
    };
  }, phone);
  const clip = phone ? undefined : await page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, z) => z.offsetWidth * z.offsetHeight - a.offsetWidth * a.offsetHeight)[0].getBoundingClientRect(); return { x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.width), height: Math.round(c.height) }; });
  for (const s of SC) {
    const i0 = s.indexOf('='), name = s.slice(0, i0), [r, opt] = s.slice(i0 + 1).split(':'), [from, to, every] = r.split(',').map(Number), o = {}; for (const k of (opt || '').split(';')) if (k) { const [a, c] = k.split('~'); o[a] = c == null ? 1 : +c; }
    const file = o.as ? name + o.as : name;
    try {
      console.log(file, JSON.stringify(await page.evaluate(([n, o]) => { SCENE[n](o); T.frame(); return { map: G.mapId, r3d: R3D.active(), preset: PRESETS.current(), state: G.state }; }, [name, o]))); let n = 0;
      for (let t = from; t <= to + 1e-6; t += every) {
        const st = await page.evaluate((t) => { let i = 0; while (T.t < t && i++ < 60000 && G.state === 'play') T.step(); T.frame(); T.frame(); return [G.state, +T.t.toFixed(2), typeof STOP237 !== 'undefined' && STOP237.beat() && STOP237.beat().k, HUSH237.S.ph]; }, t);
        await page.waitForTimeout(40); await page.evaluate(() => T.frame()); await page.screenshot({ path: path.join(OUT, file + '-' + String(n++).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 86, clip }); if (every >= 1) console.log(file, n - 1, st.join(' ')); if (st[0] !== 'play' && !o.through) break;
      }
    } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 900)); }
  }
  await b.close();
})();
