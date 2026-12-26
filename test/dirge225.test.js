// test/dirge225.test.js — Phase 225: the Dirge (js/dirge225.js), which never strikes: two lines, a missing third, and your own name.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/dirge225.test.js [part of a name]
// Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3937') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/dirge225:|warden225:|office221:|moves221:|figs22/.test(m.text())) errors.push(m.text()); });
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
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__R = 0.99; Math.random = () => __R;                          // 0.99: no blow is slipped; 0: every swing of yours lands
      window.__field = () => { if (window.__F) return __F; const m = G.maps.clearing; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.1; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; return best; };
      // you on the widest open and level ground of the clearing, looking north (or on another map, or another way)
      window.__stage = (o) => {
        o = Object.assign({}, __field(), o || {}); loadMap(o.map || 'clearing', { x: o.x, y: o.y, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0; G.rootWard = 0; G.glassLock = 0;
        if (!o.keep) for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; for (const w of ['sword', 'maul', 'mace', 'knife']) if (!p.weapons.includes(w)) p.weapons.push(w); __hold('sword'); for (const s of ['murmur', 'tending', 'fifth', 'root']) if (!p.songs.includes(s)) p.songs.push(s); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; __said.length = 0; window.__e = null; window.__all = [];
      };
      window.__hold = (w) => { G.player.weapon = G.player.weapons.indexOf(w); };
      // a foe `f` paces before you and `s` to your right (behind you and to your left, less than nothing)
      window.__foe = (type, f, s, o) => {
        const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o || {}));
        e.state = (o && o.state) || 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = (o && o.hp) || 1000; G.ents.push(e); __all.push(e); window.__e = __e || e; return e;
      };
      window.__d = (e) => Math.hypot((e || __e).x - Engine.cam.x, (e || __e).y - Engine.cam.y);
      window.__k = (e) => { e = e || __e; const s = FIGHTS225.show(e); return e.stun > 0 ? 'stun' : !s ? '-' : __ALIKE[s.mv] || s.mv || s.walk || s.stand; }; window.__ALIKE = { line2: 'line', stepL: 'step', rise: 'ring', breaks: 'still' };   // (pictures of the same act: js/figs225b.js)
      // step until fn() is true (or `max` seconds); returns the seconds, or -1
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      // the acts gone through in `s` seconds, each with how long it lasted
      window.__acts = (s, e) => { const L = []; for (let i = 0; i < Math.round(s * 60); i++) { update(1 / 60); const k = __k(e); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return L.map(([k, n]) => [k, +(n / 60).toFixed(2)]); };
      window.__swing = (w) => { if (w) __hold(w); __R = 0; G.attack.t = 0; attack('chop down'); };
      window.__sing = (id) => { G.song.t = 0; G.attack.t = 0; castSong(id); };
      // ---- the bench: a fight fought by a stand-in for a player, a sword in his hand, who turns no faster than a thumb does (4 radians a second)
      //   careless  walks up to it, and swings until it is down
      //   careful   the same, but steps back from a blow he sees coming; murmurs into the gap; stands while the note goes out, and steps in under a fork that is nearly up
      //   idle      does nothing for half a minute
      // gives [seconds, 1 if it is down, health lost, voice lost]
      window.__bout = (type, kind, n) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
        const own = typeof FIGHTS225 !== 'undefined' && FIGHTS225.of({ def: ENEMIES[type] }), F = __field(); __stage(F); const e = __foe(type, 4 + rnd() * 2, rnd() * 2 - 1, { hp: ENEMIES[type].hp }), c = Engine.cam, p = G.player; let lost = 0, voice = 0, t = 0; Math.random = rnd;
        for (; t < 60 * (kind === 'idle' ? 30 : 120) && !e.dead; t++) {
          G.keys = {}; p.hp = p.hpMax = 4000; p.voice = 50; G.noise = 0; const d = __d(e), a = Math.atan2(e.y - c.y, e.x - c.x), da = normAng(a - c.dir), s = own ? FIGHTS225.show(e) : null, k = s && s.mv;
          if (kind !== 'idle') {
            c.dir += clamp(da, -0.067, 0.067); let go = d > 1.15 && Math.abs(da) < 0.6 ? 'w' : null, hit = d < 1.6 && Math.abs(da) < 0.45;
            if (kind === 'careful') {
              if (e.s200 === 'wind') { go = 's'; hit = false; } if (k === 'gap' && e.m225.t > 0.35 && G.song.t <= 0 && G.attack.t <= 0) castSong('murmur');
              if (k === 'drive' || (k === 'lift' && s.u > 0.6)) { hit = hit && d < 0.78; go = d >= 0.76 ? 'w' : null; } if (k === 'ring') go = null;
            }
            if (go) G.keys = { [go]: true }; if (hit && G.attack.t <= 0) attack('slash right');
          }
          update(1 / 60); G.state = 'play'; if (p.hp < p.hpMax) lost += p.hpMax - p.hp; if (p.voice < 50) voice += 50 - p.voice; for (const q of G.ents) if (q.kind === 'enemy' && q !== e) q.dead = q.hidden = true;   // (nothing the noise has called)
        }
        G.keys = {}; Math.random = R0; return [Math.round(t / 60), e.dead ? 1 : 0, Math.round(lost), Math.round(voice)];
      };
      window.__table = (type, seeds) => { const o = {}; for (const k of ['careless', 'careful', 'idle']) { const L = []; for (let n = 1; n <= seeds; n++) L.push(__bout(type, k, n)); const m = (i) => +(L.reduce((a, q) => a + q[i], 0) / L.length).toFixed(1); o[k] = { s: m(0), down: m(1), hp: m(2), voice: m(3), each: L.map((q) => q[2]).join() }; } return o; };
      window.__walls = (cells, fn) => { const m = G.maps.clearing, was = cells.map(([x, y]) => [x, y, m.get(x, y)]); for (const [x, y] of cells) m.set(x, y, WALL('t_stone')); try { return fn(); } finally { for (const [x, y, c] of was) m.set(x, y, c); } };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- the song
    await step('it never harms by touch, however near: a minute of it in your arms, silent, and not a blow', async () => {
      const r = await Q(() => { __stage(); const e = __foe('dirge', 0.8, 0); let named = 0; for (let i = 0; i < 3600; i++) { const h = G.player.hp; update(1 / 60); if (G.player.hp < h) { if (__k() === 'naming') { named++; G.player.hp = h; } else return { k: __k(), hp: G.player.hp, i }; } } return { ok: true, named, said: __said.filter((t) => /swings wide|slip/.test(t)).length, d: __d() }; });
      assert.ok(r.ok && r.said === 0 && r.d > 0.5, JSON.stringify(r));
    });
    await step('it sings a line of 2.4 s, and a line of 2.4 s, and then there is a gap of 1.2 s where the third should be', async () => {
      const r = await Q(() => { __stage(); __foe('dirge', 2.5, 0); __until(() => __k() === 'line', 5); return __acts(12); });
      const L = r.filter(([k]) => k !== '-'); assert.equal(L[0][0], 'line'); assert.ok(Math.abs(L[0][1] - 4.8) < 0.06, JSON.stringify(r)); assert.equal(L[1][0], 'gap'); assert.ok(Math.abs(L[1][1] - 1.2) < 0.05, JSON.stringify(r)); assert.equal(L[2][0], 'line');
    });
    await step('in a line your voice runs out of you at 2.4 a second within 3.2; further off, in the gap or past a wall, it does not', async () => {
      const r = await Q(() => {
        const rate = (f, k, wall) => { __stage(); const e = __foe('dirge', f, 0); e.def = Object.assign({}, e.def, { speed: 0 }); const go = () => { __until(() => __k() === k, 9); G.player.voice = 50; __run(1); return +(50 - G.player.voice).toFixed(2); }; return go(); };
        const o = { near: rate(3, 'line'), edge: rate(3.5, 'line'), gap: rate(2, 'gap') };
        __stage(); const e = __foe('dirge', 2.6, 0); e.def = Object.assign({}, e.def, { speed: 0 }); __until(() => __k() === 'line', 3); const X = Engine.cam.x | 0, Y = Engine.cam.y | 0, W = []; for (let i = -4; i <= 4; i++) W.push([X + i, Y - 2]); G.player.voice = 50; o.wall = __walls(W, () => { __run(1); return +(50 - G.player.voice).toFixed(2); });
        return o; });
      assert.ok(r.near > 2.2 && r.near < 2.45, JSON.stringify(r)); assert.ok(r.edge <= 0 && r.gap <= 0 && r.wall <= 0, JSON.stringify(r));
    });
    // ---- your Songs
    await Q(() => { window.__still = (f) => { const e = __foe('dirge', f || 2, 0); e.def = Object.assign({}, e.def, { speed: 0 }); return e; }; window.__at = (k, n, x) => { const t = __until(() => __k() === k && (!n || __e.m225.n === n) && __e.m225.t >= (x || 0), 40); return t; }; });
    await step('a Song sung across a line breaks it off, and it begins again from the first line; it costs you your voice', async () => {
      const r = await Q(() => { __stage(); __still(); __at('line', 2, 1); G.player.voice = 60; __sing('tending'); const o = { v: 60 - G.player.voice, k: __k() }; o.wait = __at('line'); o.n = __e.m225.n; o.to = __until(() => __k() === 'gap', 9); o.said = __said.slice(); o.tail = __run(1.3); o.miss = __e.m225m.miss; return o; });
      assert.equal(r.v, 8); assert.equal(r.k, '-'); assert.ok(r.wait > 0.5 && r.wait < 1.2 && r.n === 1 && Math.abs(r.to - 4.8) < 0.05, JSON.stringify(r)); assert.ok(said(r, /begin again from the first/), JSON.stringify(r.said));
    });
    await step('the Murmur is too low to stop a line, and a Song too far off to be heard does not', async () => {
      const r = await Q(() => { __stage(); const e = __still(); __at('line', 2, 1); __sing('murmur'); const o = { mur: [__k(), e.m225.n] }; Engine.cam.y += 7; __sing('tending'); o.far = [__k(), e.m225 && e.m225.n, __d()]; return o; });
      assert.deepEqual(r.mur, ['line', 2]); assert.ok(r.far[0] === 'line' && r.far[1] === 2 && r.far[2] > 8, JSON.stringify(r));
    });
    await step('a Song, or the Murmur, sung into the gap is the line it lacks: it sinks, open for 2.5 s', async () => {
      const r = await Q(() => ['murmur', 'tending', 'root'].map((id) => { __stage(); __still(); __at('gap', 0, 0.3); __sing(id); const k = __k(), t = __until(() => __k() !== 'broke', 5); return [id, k, +t.toFixed(2), __said.some((s) => /where the line should be/.test(s))]; }));
      for (const [id, k, t, s] of r) assert.ok(k === 'broke' && Math.abs(t - 2.5) < 0.05 && s, id + ' ' + JSON.stringify(r));
    });
    await step('while it is open a blow counts twice, and when it has closed, once', async () => {
      const r = await Q(() => { const hit = (k) => { __stage(); const e = __still(1.2); if (k === 'broke') { __at('gap', 0, 0.2); __sing('murmur'); } else __at(k, 0, 0.1); e.hp = e.hpMax = 1000; __swing('sword'); __run(0.5); return +(1000 - e.hp).toFixed(3); }; const o = { broke: hit('broke'), line: hit('line'), gap: hit('gap') }; __stage(); const e = __still(1.2); __at('gap', 0, 0.2); __sing('murmur'); e.hp = 5; const x = G.player.xp, k0 = G.player.kills; __swing('sword'); __run(0.5); o.dead = e.dead; o.kills = G.player.kills - k0; return o; });
      assert.ok(r.line > 0 && r.broke === r.line * 2 && r.gap === r.line, JSON.stringify(r)); assert.ok(r.dead || r.line * 2 < 5, JSON.stringify(r)); 
    });
    await step('answered three times it has its answer and comes apart without a blow, for the same xp and in its own words', async () => {
      const r = await Q(() => { __stage(); const e = __still(); const x = G.player.xp + 0, lv = G.player.level, k0 = G.player.kills; const L = []; for (let i = 0; i < 3; i++) { __at('gap', 0, 0.3); __sing('murmur'); L.push(__k()); if (i < 2) __until(() => __k() !== 'broke', 4); } const hp = e.hp, t = __until(() => e.dead, 5); return { L, hp, t, xp: G.player.level === lv ? G.player.xp - x : 24, kills: G.player.kills - k0, said: __said.slice() }; });
      assert.deepEqual(r.L, ['broke', 'broke', 'answered']); assert.ok(r.hp === 1000 && Math.abs(r.t - 1.6) < 0.1 && r.xp === 24 && r.kills === 1, JSON.stringify(r)); assert.ok(said(r, /has its answer/) && !said(r, /bursts/), JSON.stringify(r.said));
    });
    await step('the Falling Fifth holds it as it did, and it begins again from the first line, as after any Song; sung into the gap it is an answer', async () => {
      const r = await Q(() => { __stage(); const e = __still(); __at('line', 2, 1); const t0 = e.m225.t; __sing('fifth'); const o = { stun: e.stun, k: __k() }; o.t = __until(() => !(e.stun > 0), 6); update(1 / 60); o.idle = !e.m225; o.wait = __at('line'); o.n = e.m225.n; o.t0 = t0; o.v = G.player.voice; __at('gap', 0, 0.3); __sing('fifth'); o.gap = e.m225.k; o.st2 = e.stun; o.open = 1000; e.hp = 1000; __swing('sword'); return o; });
      assert.ok(Math.abs(r.stun - 4.5) < 0.05 && r.k === 'stun' && Math.abs(r.t - 4.5) < 0.1 && r.idle && r.wait < 1 && r.n === 1, JSON.stringify(r)); assert.ok(r.gap === 'broke' && r.st2 > 0, JSON.stringify(r));
    });
    // ---- the naming
    await Q(() => {
      window.__named = (f) => { __stage(); const e = __still(f || 2); const t = __until(() => __k() === 'naming', 40); e.t0 = t; return e; };
      // what is written over the view, as it is drawn
      window.__written = () => { const L = [], x = Engine.ctx, f = x.fillText; x.fillText = function (t, X, Y) { L.push([String(t), X, Y, x.measureText(String(t)).width]); return f.apply(this, arguments); }; try { drawHUD(); } finally { x.fillText = f; } return L; };
    });
    await step('three gaps that nobody fills, and it names you: four times, 0.8 s each, and at the fourth it hurts and takes half your voice', async () => {
      const r = await Q(() => { const o = {}; G.player.name = 'Held'; const e = __named(); o.t = e.t0; o.n = []; o.said = __said.slice(); G.player.voice = 40; let h = 400; const at = []; for (let i = 0; i < 60 * 3.2; i++) { const q = DIRGE225.naming(); if (q.length) o.n[q[0].n] = (o.n[q[0].n] || 0) + 1; update(1 / 60); if (G.player.hp < h) { at.push([+(i / 60).toFixed(2), h - G.player.hp]); h = G.player.hp; o.voice = G.player.voice; } } o.at = at; o.name = (DIRGE225.naming()[0] || {}).name; o.after = __until(() => __k() !== 'naming', 2); o.again = __until(() => __k() === 'line', 5); o.said2 = __said.slice(); return o; });
      assert.ok(r.t > 20 && r.t < 26, JSON.stringify(r)); assert.ok([1, 2, 3, 4].every((n) => Math.abs(r.n[n] - 48) <= 2), JSON.stringify(r)); assert.equal(r.at.length, 1); assert.ok(r.at[0][0] > 2.3 && r.at[0][0] < 2.5 && r.at[0][1] >= 8 && r.at[0][1] <= 14, JSON.stringify(r)); assert.ok(r.voice > 19 && r.voice < 21, JSON.stringify(r)); assert.ok(r.again > 1.5 && r.said.some((t) => /sing your name/.test(t)), JSON.stringify(r));
    });
    await step('the name stands on the screen while it is sung, and is gone with it; a name of markup is only letters, and the longest fits', async () => {
      const r = await Q(() => {
        const o = {}, go = (name) => { __named(); G.player.name = name; __run(2.5); const was = document.querySelectorAll('*').length, L = __written(), msgs = document.querySelector('#msgs').innerHTML; return { L: L.filter((q) => q[2] < 130 && q[0].includes(name.slice(0, 8))), n: document.querySelectorAll('*').length - was, msgs, bad: !!document.querySelector('#x225'), W: VW }; };
        o.plain = go('Wren Ashgrove'); o.mark = go('<img id="x225" src=x onerror="window.__pwn=1"><b>&amp;'); o.long = go('WWWWWWWWWWWWWWWWWWWWWWWW'); o.huge = go('W'.repeat(400)); o.pwn = window.__pwn || 0; G.player.name = 'Held'; __until(() => __k() !== 'naming', 3); o.gone = __written().filter((q) => q[2] < 130 && q[0].includes('Held')).length; return o; });
      assert.ok(r.plain.L.length >= 3 && r.plain.L.some((q) => q[0] === 'Wren Ashgrove'), JSON.stringify(r.plain)); assert.ok(!r.mark.bad && r.pwn === 0 && r.mark.n === 0 && r.mark.L.length > 0 && !/<img id="?x225/.test(r.mark.msgs), JSON.stringify(r.mark)); for (const k of ['plain', 'mark', 'long', 'huge']) for (const [, x, , w] of r[k].L) assert.ok(x - w / 2 >= 2 && x + w / 2 <= r[k].W - 2, k + ' ' + JSON.stringify(r[k].L[0]).slice(0, 200)); assert.equal(r.gone, 0);
    });
    await step('each way out of it: a Song across it, ground between you, a wall; and one who died or was held names nobody', async () => {
      const r = await Q(() => {
        const end = (fn) => { __named(); __run(1.7); const x = fn(); __run(2.5); return [400 - G.player.hp, __k() === 'naming', DIRGE225.naming().length, x]; }, o = {};
        o.none = end(() => 0); o.song = end(() => { __sing('tending'); return __k(); }); o.fifth = end(() => { __sing('fifth'); return __k(); }); o.murmur = end(() => { __sing('murmur'); return __k(); }); o.far = end(() => { Engine.cam.y += 4.5; });
        const F = __field(), W = []; for (let i = -4; i <= 4; i++) W.push([(F.x | 0) + i, (F.y | 0) - 1]); o.wall = __walls(W, () => { __stage(); const m = G.maps.clearing; for (const [x, y] of W) m.set(x, y, 0); const e = __still(2.2); __until(() => __k() === 'naming', 40); for (const [x, y] of W) m.set(x, y, WALL('t_stone')); __run(3); return [400 - G.player.hp, __k() === 'naming', DIRGE225.naming().length]; });
        o.dead = end(() => { killEnemy(__e, false); }); o.net = end(() => { __e.stun = 6; });
        return o; });
      assert.ok(r.none[0] >= 8 && r.murmur[0] >= 8, 'nothing, or the Murmur, does not stop it ' + JSON.stringify(r)); for (const k of ['song', 'fifth', 'far', 'wall', 'dead', 'net']) assert.ok(r[k][0] <= 0, k + ' ' + JSON.stringify(r)); for (const k of ['song', 'fifth', 'dead', 'net']) assert.equal(r[k][2], 0, k + ' ' + JSON.stringify(r));
    });
    await step('nobody is named by a song they could not hear, and an answer starts the count again', async () => {
      const r = await Q(() => { const o = {}; __stage(); __still(); for (let i = 0; i < 60 * 60; i++) { G.map.p225 = 1; if (i % 60 === 0) OFFICE221.rings.length = 0, OFFICE221.rings.push({ x: Engine.cam.x, y: Engine.cam.y, t: 1, map: G.mapId }); update(1 / 60); if (__k() === 'naming') { o.hush = i; break; } } OFFICE221.rings.length = 0; o.voice = G.player.voice;
        __stage(); __still(); for (let i = 0; i < 2; i++) { __at('gap', 0, 0.2); __until(() => __k() !== 'gap', 3); } __at('gap', 0, 0.2); __sing('murmur'); const t = __until(() => __k() === 'naming', 60); o.t = t; return o; });
      assert.ok(r.hush === undefined && r.voice === 60, JSON.stringify(r)); assert.ok(r.t > 22, JSON.stringify(r));
    });

    await step('the mark of the verse never covers its head, near or far, and the names stand below it, clear of the lines at the top', async () => {
      const r = await Q(() => { const out = [];
        for (const d of [1.2, 1.7, 2.3, 3.2, 4.4]) for (const k of ['line', 'gap', 'naming']) {
          __stage({ map: 'arena' in G.maps ? 'arena' : (G.maps.arena = buildArenaMap(), 'arena'), x: 9, y: 13 }); const e = __still(d); update(1 / 60); e.m225 = { k, t: k === 'gap' ? 0.7 : k === 'line' ? 1 : 3, dur: DIRGE225.DUR[k], n: 2, who: 'host', hit: true }; for (let i = 0; i < 3; i++) { ANIM.T += 1 / 60; animFrame(1 / 60); } render();
          const s = e._screen, R = [], x = Engine.ctx, f = x.strokeRect, g = x.fillRect; x.strokeRect = function (a, b, c, h) { R.push([a, b, a + c, b + h]); return f.apply(this, arguments); }; x.fillRect = function (a, b, c, h) { if (x.fillStyle.startsWith('rgba(6, 5, 12')) R.push([a, b, a + c, b + h]); return g.apply(this, arguments); }; G.player.name = 'Wren Ashby'; const T = __written().filter((q) => q[2] < 130 && q[0] === 'Wren Ashby').filter((q, i) => i % 2).map((q) => q[2]); x.strokeRect = f; x.fillRect = g;
          out.push({ d, k, s: s && [s.x0, s.y0, s.x1, s.y1].map((v) => +v.toFixed(1)), R: R.filter((q) => q[2] - q[0] < 40).map((q) => q.map((v) => +v.toFixed(1))), T: [...new Set(T)] }); }
        return { out, H: VIEW_H, W: VW }; });
      for (const q of r.out) {
        assert.ok(q.s, 'drawn ' + JSON.stringify(q)); const [x0, y0, x1, y1] = q.s, head = y0 + (y1 - y0) * 0.3;
        if (q.k === 'naming') { assert.ok(q.T.length === 4 && q.T.every((y) => y - 8 >= Math.min(head, 90) && y >= 80 && y <= r.H - 20), JSON.stringify(q)); continue; }
        assert.ok(q.R.length >= 2, 'a mark ' + JSON.stringify(q)); for (const [a, b, c, h] of q.R) { assert.ok(a >= 0 && b >= 0 && c <= r.W && h <= r.H && c - a >= 8, JSON.stringify(q)); assert.ok(h <= y0 || a >= x1 || c <= x0, 'over it ' + JSON.stringify(q)); }
      }
    });
    await step('what the fourth naming did is said when the naming is over, and not across the name', async () => {
      const r = await Q(() => { __named(); const said = () => __said.some((t) => /Four times, which is/.test(t)); __until(() => G.player.hp < 400, 4); const o = { hit: said() }; __run(0.5); o.during = [said(), __k()]; __until(() => __k() !== 'naming', 2); __run(0.05); o.after = said(); __named(); __until(() => G.player.hp < 400, 4); __sing('tending'); o.cut = said(); return o; });
      assert.ok(!r.hit && !r.during[0] && r.during[1] === 'naming' && r.after, JSON.stringify(r));
    });
    await step('a sword and nothing else needs until about its second silence, so everybody hears it; to answer it is quicker', async () => {
      const r = await Q(() => { const go = (sing) => { const L = []; for (let n = 1; n <= 5; n++) { const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); __stage(); const e = __foe('dirge', 4 + rnd() * 2, rnd() * 2 - 1, { hp: ENEMIES.dirge.hp }), c = Engine.cam; Math.random = rnd; let t = 0, gaps = 0, was = false; for (; t < 60 * 60 && !e.dead; t++) { G.keys = {}; G.player.hp = 400; G.player.voice = 50; G.noise = 0; const d = __d(e), k = __k(e), da = normAng(Math.atan2(e.y - c.y, e.x - c.x) - c.dir); if (k === 'gap' && !was) gaps++; was = k === 'gap'; c.dir += clamp(da, -0.067, 0.067); if (d > 1.15) G.keys = { w: true }; if (sing && k === 'gap' && e.m225.t > 0.35 && G.song.t <= 0) { G.attack.t = 0; castSong('murmur'); } if (d < 1.6 && Math.abs(da) < 0.45 && G.attack.t <= 0) attack('slash right'); update(1 / 60); G.state = 'play'; for (const q of G.ents) if (q.kind === 'enemy' && q !== e) q.dead = q.hidden = true; } G.keys = {}; Math.random = R0; L.push([+(t / 60).toFixed(1), gaps]); } return L; }; return { sword: go(false), sung: go(true), xp: ENEMIES.dirge.xp }; });
      console.log('  ' + JSON.stringify(r)); const m = (L, i) => L.reduce((a, q) => a + q[i], 0) / L.length; assert.equal(r.xp, 24); assert.ok(r.sword.every((q) => q[1] >= 1) && m(r.sword, 1) >= 1.5 && m(r.sword, 1) <= 2.5, JSON.stringify(r)); assert.ok(m(r.sung, 0) < m(r.sword, 0) - 1.5, JSON.stringify(r));
    });

    // ---- with nothing to sing with
    await step('with no voice left, in a Hushwarden\'s ring or under the Deacon\'s bell, a blow in the gap counts twice', async () => {
      const r = await Q(() => {
        const hit = (set) => { __stage(); const e = __still(1.2); __at('gap', 0, 0.2); const un = set(e) || (() => 0); e.hp = e.hpMax = 1000; __swing('sword'); __run(0.4); un(); return [+(1000 - e.hp).toFixed(2), __said.some((t) => /missing/.test(t))]; };
        return { voice: hit(() => { }), none: hit(() => { G.player.voice = 3; }), ring: hit(() => { OFFICE221.rings.push({ x: Engine.cam.x, y: Engine.cam.y, t: 1, map: G.mapId }); return () => { OFFICE221.rings.length = 0; }; }), bell: hit(() => { const d = __foe('deacon', -2, 0); d.m224 = { k: 'up', t: 0.1, dur: 6 }; QUIET224.S.bell = { e: d, t: 0 }; return () => QUIET224.reset(); }) }; });
      const one = r.voice[0]; assert.ok(one > 0, JSON.stringify(r)); for (const k of ['none', 'ring', 'bell']) assert.equal(r[k][0], one * 2, k + ' ' + JSON.stringify(r));
    });
    await step('voiceless, with a sword and nothing else, it can still be beaten before it names you more than once', async () => {
      const r = await Q(() => { __stage(); const e = __foe('dirge', 3, 0, { hp: ENEMIES.dirge.hp }); G.player.voice = 0; let sd = 77; const R0 = Math.random; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let t = 0; for (; t < 60 * 60 && !e.dead; t++) { G.player.voice = 0; G.keys = __d() > 1.15 ? { w: true } : {}; if (__d() < 1.6 && G.attack.t <= 0) attack('slash right'); update(1 / 60); } G.keys = {}; Math.random = R0; return { t: t / 60, lost: 400 - G.player.hp, dead: e.dead }; });
      assert.ok(r.dead && r.lost <= 14, JSON.stringify(r));
    });
    await step('two at once are not made impossible: the one Song serves for both, they do not name you together, and the Murmur is enough for each', async () => {
      const r = await Q(() => {
        const o = {}; __stage(); const a = __still(2), b = __foe('dirge', 1.6, 1.4); b.def = a.def; b.m225m = null; let both = 0, h = 400, hits = 0; for (let i = 0; i < 60 * 70; i++) { if (i === 200) b.stun = 2.2; G.player.voice = 60; update(1 / 60); if (__k(a) === 'naming' && __k(b) === 'naming') both++; if (G.player.hp < h) { hits++; h = G.player.hp; } } o.both = both; o.hits = hits;
        __stage(); const c = __still(2), d = __foe('dirge', 1.6, 1.4); d.def = c.def; d.stun = 1.4; let t = 0; for (; t < 60 * 60 && !(c.dead && d.dead); t++) { if ([c, d].some((e) => !e.dead && __k(e) === 'gap' && e.m225.t > 0.4)) __sing('murmur'); update(1 / 60); } o.t = t / 60; o.lost = 400 - G.player.hp; o.dead = c.dead && d.dead; return o; });
      assert.ok(r.both === 0 && r.hits >= 2, JSON.stringify(r)); assert.ok(r.dead && r.lost === 0 && r.t < 40, JSON.stringify(r));
    });
    // ---- how it goes
    await step('it drifts, toward the last voice raised, and slower toward someone silent; it does not move while it sings', async () => {
      const r = await Q(() => { const o = {}, F = __field();
        __stage(); const e = __foe('dirge', 7, 0); let y = e.y; __run(1); o.silent = e.y - y; o.x = Math.abs(e.x - F.x);
        __stage(); const f = __foe('dirge', 6, 0); __sing('tending'); Engine.cam.x += 5; Engine.cam.y -= 1; const at = [F.x, F.y]; const d0 = Math.hypot(f.x - at[0], f.y - at[1]); __run(1.5); o.voice = d0 - Math.hypot(f.x - at[0], f.y - at[1]); o.off = Math.abs(normAng(f.m222f - Math.atan2(at[1] - f.y, at[0] - f.x)));
        __stage(); const g = __foe('dirge', 3, 0); __until(() => __k() === 'line', 3); const p = [g.x, g.y]; __run(5.5); o.sings = Math.hypot(g.x - p[0], g.y - p[1]); __run(1); o.then = Math.hypot(g.x - p[0], g.y - p[1]); return o; });
      assert.ok(r.silent > 0.6 && r.silent < 0.8 && r.x < 0.05, JSON.stringify(r)); assert.ok(r.voice > 1.35 && r.voice < 1.6 && r.off < 0.1, JSON.stringify(r)); assert.ok(r.sings < 0.01 && r.then > 0.3, JSON.stringify(r));
    });
    await step('it keeps off glass and the Root note, as the rest of the Cacophony does', async () => {
      const r = await Q(() => { __stage(); __foe('dirge', 2, 0); G.player.glassed = true; const v = G.player.voice; __run(6); const o = { glass: __d() }; __stage(); __foe('dirge', 2, 0); G.rootWard = 12; __run(6); o.root = __d(); G.player.glassed = false; return o; });
      assert.ok(r.glass > 3 && r.root > 3, JSON.stringify(r));
    });
    await step('with a wall between you, or on another floor, it finds the way round and still never strikes', async () => {
      const r = await Q(() => { const o = {}, F = __field(), X = F.x | 0, Y = F.y | 0, W = []; for (let i = -6; i <= 5; i++) W.push([X + i, Y - 2]);
        o.wall = __walls(W, () => { __stage(); const e = __foe('dirge', 3.6, 0); const t = __until(() => los(e.x, e.y, Engine.cam.x, Engine.cam.y) && __d() < 3, 60); return [t, 400 - G.player.hp]; });
        __stage({ map: 'belfry', x: 11.4, y: 3.4, dir: 0 }); G.player.feet = G.map.groundAt(11.4, 3.4); const e = __foe('dirge', 0, 0); e.x = 3.5; e.y = 7.5; __run(0.1); o.t = __until(() => Math.abs(feetOf(e) - G.player.feet) < 0.4 && __d(e) < 3, 60); o.hp = 400 - G.player.hp;
        __stage(); __walls([[X, Y - 1]], () => { __foe('dirge', 1.45, 0); let bad = 0; for (let i = 0; i < 900; i++) { const h = G.player.hp; update(1 / 60); if (G.player.hp < h && __k() !== 'naming') bad++; } o.touch = bad; }); return o; });
      assert.ok(r.wall[0] > 2 && r.wall[1] === 0 && r.t > 0 && r.touch === 0, JSON.stringify(r));
    });

    // ---- leaves nothing behind
    await step('staggered, netted, parried, put to sleep or sung to at every act, it is never stuck, and nothing is left on you', async () => {
      const r = await Q(() => { const bad = [];
        for (const k of ['-', 'line', 'gap', 'broke', 'naming', 'answered']) for (const how of ['stun', 'net', 'parry', 'idle', 'tending', 'fifth', 'murmur', 'root']) {
          __stage(); const e = __still(2); update(1 / 60); e.m225 = k === '-' ? null : { k, t: 0.05, dur: DIRGE225.DUR[k], n: 1, who: 'host' }; if (how === 'stun') e.stun = 0.5; else if (how === 'net') e._p12netEnt = { x: 0 }; else if (how === 'idle') e.state = 'idle'; else if (how === 'parry') triggerBlock(); else __sing(how); const old = e.m225;
          __run(0.4); e._p12netEnt = null; if (how === 'idle') { if (e.m225 && e.m225 === old) bad.push([k, how, 'asleep, and at it']); e.state = 'chase'; } G.rootWard = 0; __run(4); if (k === 'answered' || e.dead) { if (!e.dead && how !== 'idle') bad.push([k, how, 'never went']); continue; }
          const seen = new Set(); for (let i = 0; i < 60 * 12; i++) { update(1 / 60); seen.add(__k()); } for (const q of ['line', 'gap']) if (!seen.has(q)) bad.push([k, how, 'no ' + q, [...seen]]);
        }
        return bad; });
      assert.deepEqual(r, []);
    });
    await step('the tower bell ends every one, in the middle of a naming too; another map, a save loaded and your death leave no name on the screen, and nothing is saved', async () => {
      const r = await Q(() => { const o = {}, clean = () => [DIRGE225.naming().length, __written().filter((q) => q[2] < 130 && q[0] === 'Held').length].join(); G.player.name = 'Held';
        __named(); __run(1); o.on = clean(); killEnemy(__e, true); __run(0.05); o.bell = clean(); __named(); __run(1); const s = snapshotGame(); o.saved = /m225|m222f/.test(JSON.stringify(s)); loadMap('tavern'); G.state = 'play'; o.map = clean(); __named(); __run(1); restoreGame(s); G.state = 'play'; o.load = clean();
        __named(); __run(1); G.player.hp = 1; damagePlayer(50, 'a test'); o.dead = [G.dead, __written().filter((q) => q[2] < 130 && q[0] === 'Held').length].join(); G.dead = false; G.state = 'play'; document.querySelector('#death').classList.remove('on');
        const f = G.flags, was = JSON.stringify(f); f.bell_rung = false; __stage({ map: 'belfry', keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = e.type !== 'dirge'; if (e.type === 'dirge') { e.state = 'chase'; e.m225 = { k: 'naming', t: 1, dur: 3.2, who: 'host' }; } } const D = G.ents.filter((e) => e.type === 'dirge'); Engine.cam.x = G.map.w - 1.5; for (const e of D) { e.x = 1.5; e.y = 1.5; } if (!G.player.weapons.includes('tollhammer')) G.player.weapons.push('tollhammer'); const near = G.ents.some((q) => q.kind === 'enemy' && !q.dead && dist2(q.x, q.y, Engine.cam.x, Engine.cam.y) < 36); codaBell({}); const b = [...document.querySelectorAll('button')].find((q) => /Ring it for the dead/.test(q.textContent)); o.card = !!b && !near; if (b) b.click(); G.state = 'play'; o.left = D.filter((e) => !e.dead).length; o.n = D.length; o.after = clean(); for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(r.on.startsWith('1,') && !r.on.endsWith(',0'), JSON.stringify(r)); for (const k of ['bell', 'map', 'load', 'after']) assert.equal(r[k], '0,0', k + ' ' + JSON.stringify(r)); assert.ok(r.dead === 'true,0' && !r.saved && r.card && r.n >= 2 && r.left === 0, JSON.stringify(r));
    });
    await step('the same fight twice is the same fight, and a mod\'s copy of it and the Trial\'s sing as it does', async () => {
      const r = await Q(() => { const fight = () => { __stage(); __R = 0.4; const e = __foe('dirge', 4, 0.5, { hp: 200 }), L = []; for (let i = 0; i < 60 * 40; i++) { if (i % 47 === 0) attack('slash right'); if (i === 700) __sing('tending'); G.keys = { w: i % 200 < 40, s: i % 200 > 160 }; update(1 / 60); if (i % 20 === 0) L.push([e.x.toFixed(4), e.y.toFixed(4), e.hp, __k(), G.player.hp, G.player.voice.toFixed(3)].join()); } G.keys = {}; __R = 0.99; return L.join(';'); };
        const a = fight(), b = fight(), A = a.split(';'), B2 = b.split(';'), j = A.findIndex((q, i) => q !== B2[i]), o = { same: a === b, len: a.length, first: j < 0 ? null : [j, A[j], B2[j]] }; ENEMIES.p225mod = Object.assign({}, ENEMIES.dirge, { name: 'Lament', modded: true, dmg: [1, 2] }); __stage(); __foe('p225mod', 2, 0); o.mod = __until(() => __k() === 'gap', 9); o.touch = 400 - G.player.hp; delete ENEMIES.p225mod;
        if (!G.maps.arena) G.maps.arena = buildArenaMap(); __stage({ map: 'arena', x: 9, y: 12 }); __foe('dirge', 3, 0); o.arena = __until(() => __k() === 'naming', 60); return o; });
      assert.ok(r.same && r.len > 1000 && r.mod > 0 && r.touch === 0 && r.arena > 0, JSON.stringify(r));
    });

    // ---- to the ear and the eye
    await step('its notes are sung with the game\'s own office voice; in the gap nothing sounds; muted, captioned, with positional sound off or motion reduced it can still be read', async () => {
      await Q(() => { Audio_.init(); if (Audio_.resume) Audio_.resume(); });
      const r = await Q(() => { const o = {}, notes = []; const s0 = Audio_.sfx.song; Audio_.sfx.song = function (hz) { notes.push([__k(), Math.round(hz)]); return s0.apply(this, arguments); };
        const go = () => { __stage(); __still(2.5); __until(() => __k() === 'line', 3); notes.length = 0; __run(6); return notes.slice(); };
        o.on = go(); const pos = SPATIAL.settings.positional; SPATIAL.settings.positional = false; o.flat = go().length; SPATIAL.settings.positional = pos; Audio_.toggleMute(); o.muted = go().length; const marks = () => { let n = 0; const x = Engine.ctx, f = x.strokeRect; x.strokeRect = function () { n++; return f.apply(this, arguments); }; try { drawHUD(); } finally { x.strokeRect = f; } return n; }; __stage(); __still(2.5); render(); o.none = marks(); __until(() => __k() === 'gap', 9); render(); o.marks = marks() - o.none; Audio_.toggleMute(); const rm = GFX.reduceMotion; GFX.reduceMotion = true; G.player.name = 'Held'; __named(); __run(1); o.rm = __written().filter((q) => q[2] < 130 && q[0] === 'Held').length; GFX.reduceMotion = rm; Audio_.sfx.song = s0; return o; });
      assert.ok(r.on.length >= 5 && r.on.every(([k]) => k === 'line') && r.on.every(([, hz]) => hz >= 90 && hz <= 240), JSON.stringify(r)); assert.ok(r.flat === r.on.length && r.muted === r.on.length && r.marks > 0 && r.rm >= 2, JSON.stringify(r));
    });
    // ---- the shape of it, and what it costs
    await step('somebody who only swings has lost no more health than he used to, and as much voice; somebody who does nothing is named, and not much worse', async () => {
      const r = await Q(() => __table('dirge', 4)); console.log('  ' + JSON.stringify(r));
      assert.ok(r.careless.down === 1 && r.careless.hp <= 4 && r.careless.voice >= 3, JSON.stringify(r)); assert.ok(r.careful.down === 1 && r.careful.hp <= 2, JSON.stringify(r)); assert.ok(r.idle.hp >= 8 && r.idle.hp <= 30 && r.idle.voice > 30, JSON.stringify(r));
    });
    await step('a step of it costs next to nothing, in the field and in its own hall', async () => {
      const r = await Q(() => { const t = (n) => { const a = []; for (let i = 0; i < n; i++) { G.keys = i % 80 < 40 ? { a: true } : { d: true }; const s = performance.now(); update(1 / 60); a.push(performance.now() - s); } G.keys = {}; a.sort((x, y) => x - y); return +a[n >> 1].toFixed(3); }; const o = {}; __stage(); o.none = t(400); __stage(); for (const [f, s] of [[2, 0], [3, 2], [4, -2]]) __foe('dirge', f, s); o.three = t(400); __stage({ map: 'mausoleum', x: 19.5, y: 24.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = e.type !== 'dirge'; } o.hall = t(400); return o; });
      console.log('  ms a step:', JSON.stringify(r)); assert.ok(r.three - r.none < 0.5 && r.hall < 2, JSON.stringify(r));
    });

    assert.equal(errors.length, 0, errors.slice(0, 3).join(' | ')); console.log('PASS no page errors');
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
