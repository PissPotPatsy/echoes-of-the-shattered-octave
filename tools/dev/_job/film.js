// node film.js OUT name[,name]   films (dirs of png) and stills, one page, Cinematic + 3D, the page's clock is the film's
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const OUT = process.env.OUT || process.argv[2], only = process.argv[3] ? process.argv[3].split(',') : null, T0 = Date.now(), BUDGET = +(process.env.BUDGET || 1030) * 1000;
const D = {}; for (const [n, f, m] of require('./shots229d-scenes.js')) D[n] = f.toString();
const ALL = require('./scenes.js')(D), SC = {}; for (const k of only && only[0] !== 'all' ? only : Object.keys(ALL)) if (ALL[k]) SC[k] = ALL[k]; else console.log('no scene', k);
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: process.env.SMALL ? { width: 960, height: 600 } : { width: 1280, height: 800 } }); page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message.slice(0, 200))); page.on('console', (m) => { if (/warning|error/.test(m.type()) && /22\d|moves2|TypeError/.test(m.text())) console.log('[console]', m.text().slice(0, 240)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'on', cap: 80 })); } catch (e) { } });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3976') + '/index.html?nosw=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 500 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await page.locator('.classlist button').nth(2).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(500);
  console.log('live', await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; GFX.illustratedScreens = false; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
    window.__vt = performance.now(); performance.now = () => window.__vt; UPG.tutorial = false; UPG._ambT = 99;
    const css = document.createElement('style'); css.id = 'filmcss'; css.textContent = 'body.fclean #party, body.fclean #msgs, body.fclean #hint, body.fclean #fx, body.fclean #lockhint, body.fclean #cover-status { visibility: hidden !important } body.fcard #event { visibility: hidden !important } body.fclean .toast, body.fclean [class*="banner"] { visibility: hidden !important }'; document.head.appendChild(css);
    const BASE = JSON.parse(JSON.stringify(G.flags)); let sd = 77; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; window.__sd = (n) => { sd = n; };
    const _ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t) { if (document.body.classList.contains('fclean') && /in the line|hold on to each|the circle|the lanes|vane.s count|reservoir gates|town hums|green/i.test(String(t))) return; return _ft.apply(this, arguments); };
    window.S = {}; const cl = (v, a, z) => (v < a ? a : v > z ? z : v);
    window.T = {
      fresh(o) { for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(BASE)), o || {}); G.day = 1; G.tod = 0.45; try { if (G.party) { G.party = null; partyRemoveEnt(); } } catch (e) {} G.party = null; G.escapeTimer = 0; G.ledger = []; T.card = false; T.C = T.V = null; T.shut(); G.maps = buildAllMaps(); T.hands(); },
      hands() { const p = G.player; p.hpMax = p.hp = 400; p.glassed = false; p.armor = {}; if (!p.weapons.includes('hands')) p.weapons.push('hands'); p.weapon = p.weapons.indexOf('hands'); G.attack.t = 0; UPG.blocking = false; },
      shut() { if (T.card) return; try { hide('#event'); } catch (e) {} try { closeModal(); } catch (e) {} G.state = 'play'; G.keys = {}; },
      go(id, x, y, d) { G.state = 'play'; loadMap(id, x == null ? undefined : { x, y, dir: d || 0 }); G.fadeT = 0; try { Weather.hold('clear'); } catch (e) {} T.hands(); },
      find(k, v) { return G.map.entities.find((e) => e && e[k] === v) || null; }, npc(id) { return G.map.entities.find((e) => e && e.kind === 'npc' && e.id === id && !e.companion && !e.hidden) || null; },
      cam(x, y, d, p) { const c = Engine.cam; c.x = x; c.y = y; c.dir = d; c.bob = 0; G.vel.x = G.vel.y = 0; if (R3D.camera) R3D.camera.setAngle(p || 0); }, C: null, V: null, card: false,
      look(e, dx, dy, p) { T.C = () => { const x = e.x + dx, y = e.y + dy; T.cam(x, y, Math.atan2(e.y - y, e.x - x), p == null ? -0.06 : p); }; T.C(); },
      hold(x, y, d, p) { T.C = () => T.cam(x, y, d, p || 0); T.C(); },
      step(n, dt) { dt = dt || 0.05; for (let i = 0; i < n; i++) { T.shut(); if (!T.mortal) G.player.hp = G.player.hpMax; if (T.C) T.C(); if (S.drive) S.drive(); __vt += dt * 1000; update(dt); if (T.C) T.C(); } },
      gnd(x, y) { const m = G.map; return m.lvls || m.smooth ? m.groundAt(x, y) : 0; },
      // the film's own camera: only while the picture is drawn
      frame() { if (T.C) T.C(); const c = Engine.cam, k = { x: c.x, y: c.y, z: c.z, dir: c.dir, pitch: c.pitch, bob: c.bob }, st = G.state; if (T.V) { const v = typeof T.V === 'function' ? T.V() : T.V; if (v) { c.z = (c.z == null ? 0.88 : c.z) + T.gnd(v.x, v.y) - T.gnd(k.x, k.y) + (v.up || 0); c.x = v.x; c.y = v.y; c.dir = v.dir; c.bob = 0; R3D.camera.setAngle(v.p || 0); } } render(); Object.assign(c, k); G.state = st; },
      draw(n, ms) { for (let i = 0; i < (n || 3); i++) { __vt += ms || 0; T.frame(); } const h = document.querySelector('#hint'); if (h && document.body.classList.contains('fclean')) h.textContent = ''; },
      at(e, x, y, low) { const d = Math.hypot(e.x - x, e.y - y); return { x, y, dir: Math.atan2(e.y - y, e.x - x), p: -Math.atan((low ? 0.3 : 0.2) / Math.max(0.6, d)) }; },
      heading(e) { const s = PEOPLE229.shown(e), v = T.last || Engine.cam; return s ? Math.atan2(v.y - e.y, v.x - e.x) + s.o * Math.PI / 4 : (e.facing || 0); },
      // a clear place to see them from: L people, d off, `rel` round from the first one's face
      see(L, d, rel, o) {
        o = o || {}; L = L.filter(Boolean); if (!L.length) return null; const m = G.map, cx = L.reduce((a, e) => a + e.x, 0) / L.length, cy = L.reduce((a, e) => a + e.y, 0) / L.length, base = o.abs != null ? o.abs : T.heading(L[0]) + (rel || 0);
        const others = G.map.entities.filter((e) => e && !e.hidden && !L.includes(e) && e.sprite && e._s229 !== 'under' && Math.hypot(e.x - cx, e.y - cy) < 7 && !o.ignore);
        for (const f of [1, 0.85, 1.2, 0.7]) for (const da of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1, 1.5, -1.5, 2, -2, 2.6, -2.6, 3.1]) {
          const a = base + da, r = d * f, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (x < 1 || y < 1 || x > m.w - 1 || y > m.h - 1) continue; let ok = !others.some((e) => Math.hypot(e.x - x, e.y - y) < 0.5); if (Math.abs(T.gnd(x, y) - T.gnd(cx, cy)) > 0.45) ok = false;
          for (let k = 0; ok && k <= r - 0.3; k += 0.12) { const px = x - Math.cos(a) * k, py = y - Math.sin(a) * k; if (k < r - 0.5 && [[.18, 0], [-.18, 0], [0, .18], [0, -.18]].some(([i, j]) => m.isBlocked((px + i) | 0, (py + j) | 0))) ok = false; if (others.some((e) => Math.hypot(e.x - px, e.y - py) < 0.32 && k < r - 0.35)) ok = false; }
          if (ok) { const v = T.at({ x: cx, y: cy }, x, y, o.low); v.da = +da.toFixed(2); v.f = f; return v; }
        } return Object.assign(T.at({ x: cx, y: cy }, cx + Math.cos(base) * d * 0.8, cy + Math.sin(base) * d * 0.8, o.low), { da: 'none' });
      },
      who(e) { if (!e) return null; const s = PEOPLE229.shown(e), n = PEOPLE229.now(e); return [e.sprite, n ? n.mv + ' ' + n.u.toFixed(2) : '-', s && s.mv, s && s.i, s && s.o, PEOPLE229.dress(e), +e.x.toFixed(2), +e.y.toFixed(2)]; },
    };
    // C's open field and its helpers
    window.FIELD = () => { const m = G.maps.deepwoods; let F = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.3; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; F = { x: x + 0.5, y: y + 0.5 }; } } return F; };
    window.W0 = () => { T.fresh({ part3: true, part4: true, escaped: true, party_tip: true, lyra_dw_met: true }); const F = FIELD(); T.go('deepwoods', F.x, F.y, -Math.PI / 2); __sd(77); for (const e of G.ents) if (e.kind === 'enemy' || e.kind === 'npc') e.hidden = true; for (let i = G.ents.length - 1; i >= 0; i--) { const q = G.ents[i]; if (q.kind !== 'portal' && Math.hypot(q.x - Engine.cam.x, q.y - Engine.cam.y) < 7) G.ents.splice(i, 1); } window.O = F; return F; };
    window.__w = (id, dx, dy) => { partyJoin(id); const e = window.__c = partyEnt(); e.x = G.party.x = Engine.cam.x + dx; e.y = G.party.y = Engine.cam.y + dy; for (const k in PARTY_BARKS[id]) G.party.said[id + ':' + k] = true; e.chatT = 1e9; return e; };
    window.__r = (t, dx, dy, hp) => { const e = hydrate({ kind: 'enemy', type: t, x: Engine.cam.x + dx, y: Engine.cam.y + dy }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = hp; G.ents.push(e); return e; };
    window.SM = (k, x, y, r) => { const s = S[k] || (S[k] = { x, y }); s.x += (x - s.x) * r; s.y += (y - s.y) * r; return s; };
    return JSON.stringify([PRESETS.current(), R3D.active()]);
  }));
  const jd = (o) => JSON.stringify(o);
  for (const k of Object.keys(SC)) {
    const s = SC[k]; if (Date.now() - T0 > BUDGET) { console.log(k, 'NO TIME'); continue; } const t0 = Date.now();
    try {
      await page.evaluate(([q, clean, card]) => { window.S = {}; window.STAGED = false; T.mortal = false; T.card = false; T.C = T.V = null; document.body.classList.toggle('fclean', clean); document.body.classList.toggle('fcard', !!card); const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; (0, eval)('(' + q + ')')(); }, [s.set, !s.msgs, s.card]);
      const chk = await page.evaluate(() => [PRESETS.current(), R3D.active()]); if (chk[0] !== 'cinematic' || !chk[1]) { console.log(k, 'NOT cinematic 3d', jd(chk)); }
      if (s.warm) await page.evaluate((n) => T.step(n, 1 / 60), s.warm);
      const Z = process.env.SMALL ? 0.75 : 1, zz = (c) => ({ x: Math.round(c.x * Z), y: Math.round(c.y * Z), width: Math.round(c.width * Z), height: Math.round(c.height * Z) }), C = zz(s.clip || { x: 320, y: 50, width: 640, height: 480 });
      if (s.still) {
        await page.evaluate(() => { T.draw(3, 16); T.last = { x: Engine.cam.x, y: Engine.cam.y }; });
        const L = []; let i = 0; for (const [sec, view] of s.still) {
          if (sec) await page.evaluate((n) => T.step(n, 1 / 30), Math.round(sec * 30));
          const r = await page.evaluate((q) => { T.V = null; T.draw(2, 8); T.last = { x: Engine.cam.x, y: Engine.cam.y }; const [L, d, rel, o] = (0, eval)('(' + q + ')')(); const l = L.filter(Boolean); T.V = l.length ? T.see(l, d, rel, o) : null; return [T.V, l.map(T.who)]; }, view);
          await page.evaluate(() => T.draw(3, 8)); await page.waitForTimeout(150); await page.evaluate(() => T.draw(4, 8)); await page.waitForTimeout(80); await page.evaluate(() => T.draw(1));
          const nm = k + (s.still.length > 1 ? '-' + i : ''); fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'seen'), { recursive: true });
          const who = await page.evaluate((q) => (0, eval)('(' + q + ')')()[0].filter(Boolean).map(T.who), view);
          await page.screenshot({ path: path.join(OUT, 'stills', nm + '.png'), clip: C });
          await page.evaluate(() => { document.body.classList.remove('fclean', 'fcard'); T.V = null; T.draw(3, 8); }); await page.screenshot({ path: path.join(OUT, 'seen', nm + '.jpg'), type: 'jpeg', quality: 80 }); await page.evaluate(([c, d]) => { document.body.classList.toggle('fclean', c); document.body.classList.toggle('fcard', d); }, [!s.msgs, !!s.card]);
          L.push([nm, r[0], who]); i++;
        } console.log(k, L.map(jd).join('\n   '), (Date.now() - t0) + 'ms'); if (s.note) console.log('  note', jd(await page.evaluate((q) => (0, eval)('(' + q + ')')(), s.note)).slice(0, 2500)); continue;
      }
      const dir = path.join(OUT, 'f', k); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const L = [];
      await page.evaluate(() => T.draw(12, 16)); await page.waitForTimeout(300); await page.evaluate(() => T.draw(6, 16));
      const step = +process.env.EVERYNTH || 1, N = +process.env.MAXN ? Math.min(s.n, +process.env.MAXN) : s.n;
      for (let i = 0; i < N; i++) {
        if (s.at && s.at[i]) await page.evaluate((q) => { (0, eval)(q); }, s.at[i]);
        const r = await page.evaluate(([n, w, draw]) => { for (let j = 0; j < n; j += 2) { T.step(Math.min(2, n - j), 1 / 60); T.frame(); } if (!draw) return 0; const L = (0, eval)('(' + w + ')')(); return L.filter(Boolean).map(T.who); }, [s.every, s.who || '() => []', i % step === 0]);
        if (i % step) continue; L.push([i, r, s.note ? await page.evaluate((q) => (0, eval)('(' + q + ')')(), s.note) : 0]); await page.waitForTimeout(30); await page.evaluate(() => T.draw(1)); await page.screenshot({ path: path.join(dir, 'f' + String(i).padStart(4, '0') + '.png'), clip: C });
      }
      fs.writeFileSync(path.join(OUT, 'f', k + '.json'), L.map(jd).join('\n')); console.log(k, N, 'frames', (Date.now() - t0) + 'ms');
    } catch (e) { console.log(k, 'FAILED', String(e.message).slice(0, 500)); }
  }
  await b.close(); console.log('done', Date.now() - T0);
})().catch((e) => { console.error(e); process.exit(1); });
