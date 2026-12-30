// test/stray226.test.js — Phases 226 and 228: the Stray in Magazine Four (js/stray226.js): its beat, its about-turn, the place at its
// left shoulder, and the line that is missing.
//   PREVIEW_URL=http://127.0.0.1:3938 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/stray226.test.js [part of a name]
//   BENCH=1 prints the health lost to a round of the song; it runs against an older copy of the game too.
// Seams: update(), G.keys, attack(), triggerBlock(), castSong(), the event's buttons, G.player.hp, the foe's place and state, msg(),
// FIGHTS225.show(e), loadMap(). Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3938') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/quiet226:|stray226:|office221:|moves221:|fights225:|narrow28|lighting/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Held');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0;
      window.LAN = typeof LANTERN226 !== 'undefined'; window.LANTERN226 = window.LANTERN226 || null; window.Q2 = typeof QUIET226 !== 'undefined'; window.__said = []; window.__drops = 0; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__R = 0.99; Math.random = () => __R;                          // 0.99: no blow is slipped; 0: every swing of yours lands
      // you in an open field, looking north (or on another map, or another way)
      window.__stage = (o) => {
        o = o || {}; loadMap(o.map || 'clearing', { x: o.x || 12.5, y: o.y || 20.5, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0;
        if (!o.keep) for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; __said.length = 0; window.__e = null; window.__all = [];
        G.rootWard = 0; UPG.lantern = false; G.party = null; if (window.LAN) { LANTERN226.back(true); UPG.lantern = false; } if (window.Q2) QUIET226.reset(); Math.random = () => __R; for (let i = 0; i < 2; i++) update(1 / 60);
      };
      // a foe `f` paces before you and `s` to your right (behind you and to your left, less than nothing)
      window.__foe = (type, f, s, o) => {
        const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o || {}));
        e.state = (o && o.state) || 'idle'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = (o && o.hp) || 1000; G.ents.push(e); __all.push(e); window.__e = __e || e; return e;
      };
      window.__k = (e) => { e = e || __e; if (e.stun > 0) return 'stun'; const s = FIGHTS225.show(e); return s ? s.mv || s.stand || s.walk : '-'; };
      window.__d = (e) => Math.hypot((e || __e).x - Engine.cam.x, (e || __e).y - Engine.cam.y);
      window.__off = (e) => Math.abs(normAng(Math.atan2((e || __e).y - Engine.cam.y, (e || __e).x - Engine.cam.x) - Engine.cam.dir));
      // step until fn() is true (or `max` seconds); returns the seconds, or -1
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__post = (f, s, r) => { const c = Engine.cam, a = c.dir, q = { kind: 'deco', sprite: 'willow', x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s, solid: true, radius: r || 0.4, scale: 1.6, transient: true }; G.ents.push(q); return q; };
      window.__swing = () => { __R = 0; attack('chop down'); __run(0.45); __R = 0.99; G.attack.t = 0; };
      // walk him (f forward, s to the right; run) for `sec` seconds by the game's own keys
      window.__walk = (k, sec, run) => { G.keys = {}; for (const q of k) G.keys[q] = true; if (run) G.keys.shift = true; __run(sec); G.keys = {}; };
      // (the widest open and level ground of the clearing, so that nobody is stopped by a shed)
      window.__field = () => { if (window.__F) return __F; const m = G.maps.clearing; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.1; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; window.__Fn = bn; return best; };
      window.__hold = (w) => { const p = G.player; if (!p.weapons.includes(w)) p.weapons.push(w); p.weapon = p.weapons.indexOf(w); G.attack.t = 0; };
      window.__acts = (s, e) => { const L = []; for (let i = 0; i < Math.round(s * 60); i++) { update(1 / 60); const k = __k(e); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return L.map(([k, n]) => [k, +(n / 60).toFixed(2)]); };
      // the magazine, and the Stray at its post; you `f` cells south of it, looking at it, at the moment `u` of its round
      window.__mag = (f, u, o) => { o = o || {}; for (const k of ['p100_stray', 'p100_kdrop', 'p100_words', 'p100_seen']) G.flags[k] = 0; loadMap(RIFT100.HALLS, { x: RIFT100.Q.stray[0], y: RIFT100.Q.stray[1] + (f || 2), dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; Math.random = () => __R; const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax = 200; p.armor = {}; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; UPG.blocking = false; UPG.parryCool = UPG.parryWindow = 0; G.vel.x = G.vel.y = 0; for (const q of G.ents) if (q.companion) q.hidden = true; RIFT100.sync(); window.__e = G.ents.find((q) => q._p100 === 'stray'); __e.x = RIFT100.Q.stray[0]; __e.y = RIFT100.Q.stray[1]; __e.hp = 900; __e.stun = 0; __e.m222f = null; if (!o.asleep) { __e.state = 'chase'; __e.alertT = 9; } update(1 / 60); RIFT100.setStray(u || 0); __said.length = 0; return __e; };
      window.__u = () => RIFT100.state().sClock % 16;
      // ---- the bench: three rounds of the song (48 s), a stand-in for a player who turns no faster than a thumb does. careless: walks up and
      // swings; careful: falls in at its left shoulder and swings from there; slow: the same at half a walk; idle: stands. Gives the health lost in a round
      window.__go = (x, y) => { const c = Engine.cam, a = normAng(Math.atan2(y - c.y, x - c.x) - c.dir), k = {}; if (Math.cos(a) > 0.4) k.w = true; if (Math.cos(a) < -0.4) k.s = true; if (Math.sin(a) > 0.4) k.d = true; if (Math.sin(a) < -0.4) k.a = true; return k; };
      window.__fall = (e) => {   // the way to its left shoulder: not through it, and not across its front while it walks
        const c = Engine.cam, h = e.m222f, o = e.m226, w = e.m226w; if (!Number.isFinite(h)) return {}; const at = (f, r) => [e.x + Math.cos(h) * f - Math.sin(h) * r, e.y + Math.sin(h) * f + Math.cos(h) * r]; let T = w ? [w.x, w.y] : at(-0.1, -1); const a = normAng(Math.atan2(c.y - e.y, c.x - e.x) - h);
        if (STRAY226.inRoom(e, c.x, c.y) && Math.hypot(T[0] - c.x, T[1] - c.y) < 0.35) return {}; if (Math.sin(a) > -0.2 && Math.abs(a) < 2.7) T = Math.abs(a) < 1.3 && o && o.k !== 'beat' ? at(1.2, -0.7) : at(-1.2, 0.2); return __go(T[0], T[1]);
      };
      window.__bout = (kind, n) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); const e = __mag(2.2 + rnd(), 0), c = Engine.cam, p = G.player; c.x += rnd() * 1.4 - 0.7; Math.random = rnd; let lost = 0;
        for (let t = 0; t < 60 * 48; t++) {
          G.keys = {}; p.hp = p.hpMax = 4000; p.fat = p.fatMax; const d = __d(e), a = Math.atan2(e.y - c.y, e.x - c.x), da = normAng(a - c.dir);
          if (kind !== 'idle') { c.dir += clamp(da, -0.067, 0.067); if (kind === 'slow') G.webT = 0.1; if (kind === 'careless' || typeof STRAY226.inRoom !== 'function') G.keys = d > 1.15 && Math.abs(da) < 0.6 ? { w: true } : {}; else G.keys = __fall(e); if (d < 1.6 && Math.abs(da) < 0.45 && G.attack.t <= 0) attack('slash right'); }
          update(1 / 60); G.state = 'play'; if (p.hp < p.hpMax) lost += p.hpMax - p.hp;
        }
        G.keys = {}; G.webT = 0; Math.random = R0; return Math.round(lost / 3 * 10) / 10;
      };
      window.__table = (seeds) => { const o = {}; for (const k of ['careless', 'careful', 'slow', 'idle']) { const L = []; for (let n = 1; n <= seeds; n++) L.push(__bout(k, n)); o[k] = { round: +(L.reduce((a, q) => a + q, 0) / L.length).toFixed(1), each: L.join() }; } return o; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    if (process.env.BENCH) { const r = await Q(() => __table(8)); for (const k in r) console.log('   ' + k.padEnd(9), JSON.stringify(r[k])); await browser.close(); return; }
    const RT = await Q(() => RIFT100.TX);
    // it, at `at` along its beat and going `way` (1: east), at the moment `u`; you `f` ahead of it and `r` to its right
    await Q(() => { window.__by = (u, way, f, r, o) => { const e = __mag(6, u, o), q = RIFT100.Q.stray; e.x = q[0] + ((o && o.at) || 0); e.y = q[1] + ((o && o.dy) || 0); STRAY226.S.told = {}; e.m222f = way > 0 ? 0 : Math.PI; const c = Engine.cam; c.x = e.x + f * way; c.y = e.y + r * way; c.dir = Math.atan2(e.y - c.y, e.x - c.x); return e; }; window.__rel = () => { const e = __e, a = normAng(Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x) - e.m222f), d = __d(e); return [Math.cos(a) * d, Math.sin(a) * d]; }; });
    await step('one round: its beat, two about-turns, stopped in the middle of a pace, the gap, and from the top the other way', async () => {
      const r = await Q(() => { __by(0, -1, 3, -4, { at: 2.2 }); const x0 = __e.x; let x1 = x0, x2 = x0; const L = []; for (let i = 0; i < 60 * 21; i++) { update(1 / 60); if (Math.abs(i / 60 - 4) < 0.1) x1 = __e.x; if (Math.abs(i / 60 - 20) < 0.1) x2 = __e.x; const k = __k(); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return { L: L.map(([k, n]) => [k, +(n / 60).toFixed(2)]), hp: 400 - G.player.hp, went: x0 - x1, back: x2 - x1, said: __said.slice() }; });
      console.log('   ', JSON.stringify(Object.assign({}, r, { said: 0 }))); const k = r.L.filter((q) => q[0] !== 'stand' && q[0] !== '-' && q[1] > 0.1).map((q) => q[0]).join(' '); assert.ok(/^beat about again break gap beat/.test(k), k); const n = r.L.findIndex((q) => q[0] === 'about'); assert.ok(r.L.slice(n, r.L.findIndex((q) => q[0] === 'break')).every((q) => q[0] !== 'stand' || q[1] <= 0.04), 'nothing between the two turns, and nothing before it stops'); assert.ok(r.went > 4 && r.went < 4.7 && r.back > 3.4, 'nine paces, and nine back ' + JSON.stringify(r)); assert.ok(r.said.includes(RT.line1) && r.said.includes(RT.lineGap) && r.hp === 0, 'well out of its road nothing touches you');
    });
    const lost = (o) => Q(([u, way, f, r, sec, x, key, from]) => { __by(u, way, f, r, x); const h = G.player.hp; let at = -1; for (let i = 0; i < sec * 60; i++) { if (key && i === Math.round((from || 0) * 60)) G.keys = { [key]: true }; if (key && i === Math.round(((from || 0) + 0.35) * 60)) G.keys = {}; update(1 / 60); if (at < 0 && G.player.hp < h) at = +(i / 60).toFixed(2); } G.keys = {}; return { lost: h - G.player.hp, at, off: __d(), said: __said.slice() }; }, o);
    await step('you come in: its waking, the first line of the song and the warning come one after another, each with time to be read; the second time the song does not wait', async () => {
      const r = await Q(() => { const go = (first) => { __mag(3, 0, { asleep: true }); G.flags.p100_seen = first ? 0 : 0xffff; Engine.cam.x = 61.5; Engine.cam.y = 12.5; __run(0.2); STRAY226.S.told = {}; __said.length = 0; Engine.cam.x = 56.9; Engine.cam.y = 31.6; __e.state = 'chase'; __e.alertT = 99; const at = [], T = [RIFT100.TX.strayWake, RIFT100.TX.line1, STRAY226.TX.beat]; for (let i = 0; i < 60 * 4; i++) { update(1 / 60); T.forEach((t, k) => { if (at[k] == null && __said.includes(t)) at[k] = +(i / 60).toFixed(2); }); } return at; }; return [go(true), go(false)]; });
      console.log('   ', JSON.stringify(r)); const [w, l, b] = r[0]; assert.ok(w < 0.1 && l - w > 1.4 && l - w < 2 && b - l > 0.6 && b - l < 1, JSON.stringify(r)); assert.ok(r[1][0] == null && r[1][1] < 0.1, JSON.stringify(r));
    });
    await step('its beat: whoever is in front of it is walked down after 1.4 s, by the shaft, and put back; beside it, behind it or out of its road nobody is', async () => {
      const o = { front: await lost([0, 1, 1.4, 0, 2, { at: -2.2 }]), left: await lost([0, 1, 0, -0.95, 1.8, { at: -2.2 }]), right: await lost([0, 1, 0, 0.95, 1.8, { at: -2.2 }]), behind: await lost([0, 1, -1, 0, 2, { at: -2.2 }]), off: await lost([0, 1, 2, 1.2, 4, { at: -2.2 }]), aside: await lost([0, 1, 1.4, 0, 2, { at: -2.2 }, 'a', 0.9]) };
      console.log('   ', JSON.stringify(Object.entries(o).map(([k, q]) => [k, q.lost, q.at]))); assert.ok(said(o.front, /room at its left shoulder/)); assert.ok(o.front.lost >= 9 && o.front.lost <= 18 && Math.abs(o.front.at - 1.6) < 0.1 && o.front.off > 1.1 && said(o.front, /shaft takes you/), JSON.stringify(o.front)); for (const k of ['left', 'right', 'behind', 'off', 'aside']) assert.equal(o[k].lost, 0, k);
    });
    await step('it turns about: 1.4 s, and whoever is behind it, on its right or before it is struck; at its left shoulder, or out of reach, nobody', async () => {
      const o = {}; for (const [k, f, r] of [['behind', -1.1, 0], ['right', 0, 1.1], ['front', 1.1, 0], ['left', 0, -0.95], ['leftFar', 0, -1.3], ['leftBack', -0.5, -0.9], ['clear', 0, 3.4]]) o[k] = await lost([4.15, 1, f, r, 1.75, { at: 1.2 }]); console.log('   ', JSON.stringify(Object.entries(o).map(([k, q]) => [k, q.lost, q.at])));
      for (const k of ['behind', 'right', 'front']) assert.ok(o[k].lost >= 9 && o[k].lost <= 20 && Math.abs(o[k].at - 1.45) < 0.1 && said(o[k], /round from behind it/), k + JSON.stringify(o[k])); for (const k of ['left', 'leftFar', 'leftBack', 'clear']) assert.equal(o[k].lost, 0, k + JSON.stringify(o[k]));
    });
    await step('fall in: stand at its left shoulder when it turns and it goes round you, twice, and you need not move; it says so once', async () => {
      const r = await Q(() => { const o = []; for (const way of [1, -1]) for (const [f, l] of [[0, 0.8], [0, 1], [0.3, 1], [-0.4, 0.9], [0, 1.3], [0.5, 0.75], [-0.6, 1.2]]) { __by(4.15, way, f, -l, { at: way * 1.4 }); let far = 0, near = 9; const x = Engine.cam.x, y = Engine.cam.y, w = []; for (let i = 0; i < 60 * 3.85; i++) { update(1 / 60); far = Math.max(far, __d()); near = Math.min(near, __d()); w.push(Math.sign(__rel()[1])); } o.push([way, f, l, 400 - G.player.hp, +near.toFixed(2), +far.toFixed(2), w.every((q) => q < 0), Math.hypot(Engine.cam.x - x, Engine.cam.y - y), __said.filter((t) => /makes room for you/.test(t)).length, STRAY226.S.st.abouts]); } return o; });
      console.log('   ', JSON.stringify(r.slice(0, 7))); for (const q of r) assert.ok(q[3] === 0 && q[4] > 0.6 && q[5] < 1.5 && q[6] && q[7] === 0 && q[8] === 1, JSON.stringify(q));
    });
    await step('keep step with it down the whole of its beat, at half a walk, and through both turns: nothing touches you', async () => {
      const r = await Q(() => { const o = []; for (const way of [1, -1]) { __by(0, way, 0, -1, { at: -2.2 * way }); G.keys = {}; let out = 0; for (let i = 0; i < 60 * 8; i++) { G.webT = 0.1; Engine.cam.dir = way > 0 ? 0 : Math.PI; const q = __rel(); G.keys = __u() < 4.2 && q[0] < 0 ? { w: true } : {}; update(1 / 60); if (!STRAY226.inRoom(__e, Engine.cam.x, Engine.cam.y)) out++; } G.keys = {}; G.webT = 0; o.push([400 - G.player.hp, out]); } return o; }); console.log('   ', JSON.stringify(r)); for (const q of r) assert.ok(q[0] === 0 && q[1] < 30, JSON.stringify(r));
    });
    await step('it never shuts you in: from any place in the magazine, a slow player who does no more than step out of its road loses nothing in a round', async () => {
      const r = await Q(() => { const M = RIFT100.Q.mag, bad = []; let n = 0; for (const way of [1, -1]) for (let y = M[1] + 0.5; y <= M[3] + 0.6; y += 1) for (let x = 52.5; x <= 60.6; x += 1) { __by(0, way, 0, 0, { at: -2.2 * way }); const c = Engine.cam; c.x = x; c.y = y; if (G.map.isBlocked(x | 0, y | 0) || __d() < 0.75) continue; n++; for (let i = 0; i < 60 * 8.2; i++) { G.webT = 0.1; const e = __e, q = __rel(); c.dir = Math.atan2(e.y - c.y, e.x - c.x); G.keys = __d() < 2.7 && !STRAY226.inRoom(e, c.x, c.y) ? __u() < 4 ? (q[0] > 0 && Math.abs(q[1]) < 1 ? __go(c.x + Math.cos(e.m222f + (q[1] < 0 ? -1.57 : 1.57)), c.y + Math.sin(e.m222f + (q[1] < 0 ? -1.57 : 1.57))) : {}) : __go(c.x * 2 - e.x, c.y * 2 - e.y) : {}; update(1 / 60); } G.keys = {}; G.webT = 0; if (G.player.hp < 400) bad.push([way, x, y, 400 - G.player.hp]); } return { n, bad }; }); console.log('   ', r.n, 'places', JSON.stringify(r.bad)); assert.ok(r.n > 150 && r.bad.length === 0, JSON.stringify(r));
    });
    await step('in the third line and in the gap it does no harm, however near', async () => { const r = await Q(() => { __mag(0.9, 8.05); __run(7.4); return { hp: G.player.hp, k: __k(), u: __u() }; }); assert.ok(r.hp === 400 && r.k === 'gap' && r.u > 15.4, JSON.stringify(r)); });
    await step('it stops in the middle of a pace, and does not stir till the song goes on', async () => { const r = await Q(() => { __by(4.15, 1, 0, -4, { at: 2.2 }); __until(() => __k() === 'break', 6); const u = __u(), x = __e.x, y = __e.y; __until(() => __u() > 15.4, 9); return { u, d: Math.hypot(__e.x - x, __e.y - y), said: __said.slice() }; }); assert.ok(Math.abs(r.u - 8.35) < 0.1 && r.d < 0.001 && said(r, /one foot in the air/), JSON.stringify(r)); });
    await step('by the kegs it marks time and does not turn; and with the kegs close behind you, on every wall and by the stacks, it stops and does not push', async () => {
      const r = await Q(() => { const M = RIFT100.Q.mag, o = {}; __by(4.15, -1, 0, 1, { at: -4 }); __run(1.8); o.mark = [__k(), 400 - G.player.hp, STRAY226.S.st.marks]; for (const [n, x, y, dx, dy, u] of [['north', 56.5, M[1] + 0.5, 0, 1.5, 4.15], ['west', M[0] + 0.5, 28.5, 1.5, 0, 0], ['stack', 59.5, 26.5, -1.5, 0, 0], ['stack2', 59.3, 26.8, -0.6, 1.2, 4.15], ['open', 56.5, 28.5, -1.5, 0, 0]]) { __mag(1.5, u); Engine.cam.x = x; Engine.cam.y = y; __e.x = x + dx; __e.y = y + dy; __e.m222f = Math.atan2(-dy, -dx); Engine.cam.dir = Math.atan2(dy, dx); __run(2.2); o[n] = 400 - G.player.hp; } o.said = __said.length; return o; }); console.log('   ', JSON.stringify(r)); assert.ok(r.mark[0] === 'mark' && r.mark[1] === 0 && r.north === 0 && r.west === 0 && r.stack === 0 && r.stack2 === 0 && r.open > 0, JSON.stringify(r));
    });
    await step('it never leaves the magazine, or walks into the stacks', async () => {
      const r = await Q(() => { let out = 0, far = 0; for (const [x, y] of [[56.5, 28.5], [63.5, 21.6], [49, 33.5], [51, 25.5], [61.8, 31]]) { __mag(5, 0); __e.x = x; __e.y = y; Engine.cam.x = 63.5; Engine.cam.y = 33.4; for (let i = 0; i < 60 * 34; i++) { update(1 / 60); G.player.hp = 400; const M = RIFT100.Q.mag; if (__e.x < M[0] || __e.x > M[2] + 1 || __e.y < M[1] || __e.y > M[3] + 1 || G.map.isBlocked(__e.x | 0, __e.y | 0)) out++; } if (x < 58 && x > 55) far = Math.abs(__e.x - RIFT100.Q.stray[0]); } return { out, far }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.out === 0 && r.far < 3, JSON.stringify(r));
    });
    await step('at its post, till you come in, it stands: it does not wander, and looks into no noise', async () => { const r = await Q(() => { __mag(3, 0, { asleep: true }); Engine.cam.x = 61.5; Engine.cam.y = 12.5; __e.state = 'investigate'; __e.investigation = { x: 50, y: 22 }; const x = __e.x, y = __e.y; __run(6); return { d: Math.hypot(__e.x - x, __e.y - y), st: __e.state, k: __k() }; }); assert.ok(r.d === 0 && r.st === 'idle' && r.k === 'stand', JSON.stringify(r)); });
    await step('blows never break one of its, never move it far, and never put it down; it lays hold of nobody and calls nobody', async () => {
      const r = await Q(() => { __by(4.15, 1, -1.1, 0, { at: 1.4 }); __until(() => __k() === 'about', 2); __run(0.5); __hold('maul'); __R = 0; attack('chop down'); __run(0.7); __R = 0.99; const k = __k(); G.player.hp = 400; for (let i = 0; i < 14; i++) { __R = 0; G.attack.t = 0; attack('chop down'); __run(0.8); __R = 0.99; G.player.hp = 400; G.player.fat = 200; } const n = G.ents.filter((q) => q.kind === 'enemy' && !q.dead && !q.hidden).length; return { k, dead: __e.dead, hp: __e.hp, stun: __e.stun, held: !!SEIZE205.S.by, n, said: __said.filter((t) => /arms|alarm|bell gathers/i.test(t)) }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.k === 'about' && !r.dead && !(r.stun > 0) && !r.held && r.said.length === 0, JSON.stringify(r));
    });
    await step('a parry turns its blow, does not stagger it, and strikes no spark in there', async () => {
      const r = await Q(() => { __by(4.15, 1, 0, 1.1, { at: 1.4 }); __until(() => __k() === 'about', 2); __run(1.33); const P = MOTION10.parry.state; P.list.length = 0; const f0 = P.stats.fired, h = G.player.hp; triggerBlock(); __run(0.25); return { lost: h - G.player.hp, stun: __e.stun || 0, sparks: P.stats.fired - f0, k: __k(), kept: STRAY226.S.st.sparks }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.lost < 9 && !(r.stun > 0) && r.sparks === 0 && r.k === 'about', JSON.stringify(r));
    });
    await step('Read the Name does not take it', async () => { const r = await Q(() => { __mag(1.5, 9); const p = G.player; if (!p.songs.includes('name')) p.songs.push('name'); p.fragments = 3; p.voice = p.voiceMax = 100; G.song.t = 0; castSong('name'); return { dead: !!__e.dead, f: p.fragments, said: __said.slice() }; }); assert.ok(!r.dead && r.f === 3 && said(r, /no one here whose name/), JSON.stringify(r)); });
    // ---- the song
    const say = (n) => `(() => { G.murmurT = 0; castSong('murmur'); [...document.querySelectorAll('#event-panel button')][${n}].click(); if (G.state !== 'play') G.state = 'play'; })()`;
    await step('a wrong line: eight, at once, the halberd round flat, and from the top', async () => { const r = await Q((s) => { __mag(2, 12.5); G.flags.p100_words = 1; const h = G.player.hp; eval(s); update(1 / 60); const o = { lost: h - G.player.hp, k: __k(), u: __u() }; __run(1); o.k2 = __k(); return o; }, say(0)); assert.ok(r.lost === 8 && r.k === 'wrong' && r.u < 0.1 && r.k2 !== 'wrong', JSON.stringify(r)); });
    await step('the fourth line: it is stood down where it stood, steps back once, and is at its post at ease when you come again', async () => {
      const r = await Q((s) => { __mag(2, 12.5); G.flags.p100_words = 1; __e.x = 55.1; __e.y = 27.2; Engine.cam.x = 55.1; Engine.cam.y = 29.2; eval(s); __run(0.1); const g = G.ents.find((q) => q._p100 === 'stood'), o = { fl: G.flags.p100_stray, hid: __e.hidden, at: Math.hypot(g.x - 55.1, g.y - 27.2), mv: g.m225p && g.m225p.mv }; const h = G.player.hp; __run(8); o.step = Math.hypot(g.x - 55.1, g.y - 27.2); o.free = !solidAt(Engine.cam.x, Engine.cam.y, null); o.lost = h - G.player.hp; loadMap('oakhaven'); loadMap(RIFT100.HALLS, { x: 56.5, y: 31.5, dir: 0 }); G.state = 'play'; __run(0.1); const q = G.ents.find((z) => z._p100 === 'stood'); o.post = [q.x - RIFT100.Q.stray[0], q.y - RIFT100.Q.stray[1]]; o.ease = q.m225p && q.m225p.mv; o.seen = !q.hidden; return o; }, say(1)); console.log('   ', JSON.stringify(r)); assert.ok(r.fl === 1 && r.hid && r.at < 0.05 && r.mv === 'relieved' && r.step > 0.3 && r.step < 0.8 && r.lost === 0 && r.free && r.seen && r.ease === 'relieved', JSON.stringify(r)); assert.ok(Math.abs(r.post[0] - 3.2) < 0.01 && Math.abs(r.post[1] + 3) < 0.01, JSON.stringify(r.post));
    });
    await step('leave the magazine and it is at its post again, and the song from the beginning; nothing of it is saved', async () => { const r = await Q(() => { __mag(1.5, 1); __run(0.5); const j = /m226/.test(JSON.stringify(snapshotGame())); Engine.cam.x = 61.5; Engine.cam.y = 12.5; __run(0.2); return { j, st: __e.state, u: __u(), k: __k(), x: __e.x - RIFT100.Q.stray[0] }; }); assert.ok(!r.j && r.st === 'idle' && r.u === 0 && r.k === 'stand' && r.x === 0, JSON.stringify(r)); });
    await step('every act has a name for the picture, in the order that is sent', async () => {
      const r = await Q(() => { const e = __mag(2, 0), L = STRAY226.LISTS, o = L.map((k) => { e.m226 = { k, t: 0.1, dur: 1 }; return [FIGHTS225.show(e).mv, FIGHTS225.code(e)]; }), F = Object.values(MOVES221.FIGS).find((q) => q.sheet.sprite === 'p100_stray'); return { L, o, no: F ? L.filter((k) => !F.MOVES[k]) : null }; }); assert.deepEqual(r.L, ['stand', 'beat', 'about', 'mark', 'break', 'gap', 'wrong', 'relieved', 'again']); assert.deepEqual(r.o, r.L.map((k, i) => [k, i + 1])); assert.deepEqual(r.no, [], 'its figure, and a picture for every act');
    });
    await step('its place is in view: on the floor, or, when it is by your feet or to one side, at the edge of the view; and not when you are in it', async () => { const r = await Q(() => { __by(1, 1, 0, -3, { at: 0 }); const c = Engine.cam, p = STRAY226.place(__e), go = (d, a) => { c.x = p.x; c.y = p.y - d; c.dir = Math.PI / 2 + a; render(); const q = STRAY226.edgeOf(p); return q && [Math.round(q.x / VW * 100), Math.round(q.y / VIEW_H * 100)]; }; return { far: go(4, 0), feet: go(0.7, 0), left: go(2, 1.2), right: go(2, -1.2), behind: go(2, 3), there: go(0.2, 0) }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.far === null && r.there === null && r.feet[1] === 100 && r.left[0] === 0 && r.right[0] === 100 && r.behind[1] === 100, JSON.stringify(r)); });
    await step('the same fight twice is the same fight', async () => { const r = await Q(() => [__bout('careless', 2), __bout('careless', 2)]); assert.equal(r[0], r[1]); });
    await step('the balance, in short', async () => { const r = await Q(() => __table(3)); console.log('   ', JSON.stringify(r)); assert.ok(r.careful.round <= 3 && r.slow.round <= 6 && r.careless.round > 22 && r.careless.round < 65 && r.idle.round < 40, JSON.stringify(r)); });
    await step('what it costs', async () => { const r = await Q(() => { __mag(1.5, 0); const e = __e, a = []; for (let i = 0; i < 900; i++) { const p = performance.now(); for (let j = 0; j < 10; j++) enemyUpdate(e, 1 / 600); a.push((performance.now() - p) / 10); update(1 / 60); G.player.hp = 400; } a.sort((x, y) => x - y); return [a[450], a[855]].map((v) => +v.toFixed(4)); }); console.log('    ms a step (median, 95th):', JSON.stringify(r)); assert.ok(r[0] < 0.3); });
    await step('no page errors, and nothing said by the module to the console', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL (stopped) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exitCode = failed ? 1 : 0;
})();
