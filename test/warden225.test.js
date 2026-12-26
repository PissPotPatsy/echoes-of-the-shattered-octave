// test/warden225.test.js — Phase 225: the Chord-Warden (js/warden225.js), a statue that moves only while you do.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/warden225.test.js [part of a name]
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

    await Q(() => {
      window.__go = (keys, s) => { G.keys = keys; __run(s); G.keys = {}; };      // walking
      window.__calm = () => { G.keys = {}; __run(0.4); };                         // and quite still again
      // the fork over your head: `u` of the way up, and both of you still. `f` paces off
      window.__lifted = (u, f) => { __stage(); const e = __foe('warden', f || 1.6, 0); update(1 / 60); e.m225 = { k: 'lift', t: 1.2 * (u == null ? 0.9 : u), dur: 1.2 }; __calm(); return e; };
      // the drive begun, with you where you are
      window.__drives = (f, s) => { __stage(); const e = __foe('warden', f || 1.6, s || 0); update(1 / 60); e.m225 = { k: 'drive', t: 0, dur: 0.35, x: Engine.cam.x, y: Engine.cam.y }; return e; };
      window.__rings = (f) => { __stage(); const e = __foe('warden', f || 2, 0); update(1 / 60); e.m225 = { k: 'ring', t: 0, dur: 1.4, r: 0 }; return e; };
    });

    // ---- its clock
    await step('stand still, and it is a statue: a minute of it, noise and all, and it has not moved', async () => {
      const r = await Q(() => { __stage(); const e = __foe('warden', 4, 1); __run(0.3); const x = e.x, y = e.y, f = e.m222f; const K = new Set(); for (let i = 0; i < 3600; i++) { G.noise = 6; if (i % 300 === 0) Engine.cam.dir += 0.4; update(1 / 60); K.add(__k()); } return { moved: Math.hypot(e.x - x, e.y - y), k: [...K], hp: G.player.hp, turned: Math.abs((e.m222f || 0) - (f || 0)) }; });
      assert.ok(r.moved === 0 && r.hp === 400 && r.turned === 0, JSON.stringify(r)); assert.deepEqual(r.k, ['still']);
    });
    await step('walk, and it comes, a stride for each of yours; run, and it is two; stop, and it stops', async () => {
      const r = await Q(() => { const go = (keys) => { __stage(); const e = __foe('warden', 5.5, 0); __run(0.2); const x = e.x, y = e.y; __go(keys, 1.4); const d = Math.hypot(e.x - x, e.y - y), k = __k(); __calm(); const x2 = e.x, y2 = e.y; __run(2); return [d, Math.hypot(e.x - x2, e.y - y2)]; }; return { walk: go({ a: true }), run: go({ a: true, shift: true }), turn: go({ arrowright: true }) }; });
      assert.ok(r.walk[0] > 0.8 && r.walk[0] < 1.3 && r.walk[1] < 0.01, JSON.stringify(r)); assert.ok(r.run[0] / r.walk[0] > 1.7 && r.run[0] / r.walk[0] < 2.3 && r.run[1] < 0.01, JSON.stringify(r)); assert.equal(r.turn[0], 0, 'looking about is not moving ' + JSON.stringify(r));
    });
    await step('what it is is said at its first stride, before any fork', async () => {
      const r = await Q(() => { __stage(); __foe('warden', 5, 0); __run(1); const own = () => __said.filter((t) => /statue|fork|Warden/.test(t)), o = { before: own().length }; G.keys = { a: true }; o.t = __until(() => __k() === 'step', 3); update(1 / 60); G.keys = {}; o.said = own(); __go({ a: true }, 1.5); __calm(); o.n = __said.filter((t) => /statue has moved/.test(t)).length; return o; });
      assert.ok(r.before === 0 && r.t >= 0 && r.said.length === 1 && /The statue has moved/.test(r.said[0]) && r.n === 1, JSON.stringify(r));
    });
    await step('it turns with you at once, so going round it is no answer', async () => {
      const r = await Q(() => { __stage(); const e = __foe('warden', 2.6, 0); let worst = 0; for (let i = 0; i < 180; i++) { Engine.cam.dir = Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x); G.keys = { d: true }; update(1 / 60); if (i > 10) worst = Math.max(worst, Math.abs(normAng(e.m222f - Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x)))); if (e.m225 && !/step/.test(e.m225.k)) e.m225 = null; } G.keys = {}; return worst; });
      assert.ok(r < 0.2, r);
    });
    // ---- the fork
    await step('near you the fork goes up, in 1.2 s of your moving and no other time; stop, and it hangs there for a minute and nothing falls', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('warden', 2, 0); __run(0.3); o.k0 = __k(); let n = 0; for (let i = 0; i < 600 && !(e.m225 && e.m225.k === 'lift' && e.m225.t > 0.6); i++) { G.keys = i % 60 < 30 ? { a: true } : { d: true }; update(1 / 60); if (e.m225 && e.m225.k === 'lift') n++; } o.n = n; __calm(); o.k = __k(); o.u = FIGHTS225.show(e).u; const x = e.x, y = e.y; __run(60); o.k2 = __k(); o.u2 = FIGHTS225.show(e).u; o.moved = Math.hypot(e.x - x, e.y - y); o.hp = G.player.hp; o.said = __said.slice(); return o; });
      assert.ok(r.k0 === 'still' && r.k === 'lift' && r.u > 0.4 && r.u < 0.95 && r.u2 === r.u && r.k2 === 'lift' && r.moved === 0 && r.hp === 400, JSON.stringify(r)); assert.ok(r.n >= 30 && r.n <= 50, 'the clock is the player\'s ' + r.n); assert.ok(said(r, /stops when you stop|hangs/), JSON.stringify(r.said));
    });
    await step('every swing at it is a third of a second of its clock: three and a half of them bring it down on someone who stands', async () => {
      const r = await Q(() => { const o = {}; __lifted(0.05, 1.5); const t0 = __e.m225.t; __hold('sword'); G.attack.t = 0; attack('chop down'); __run(0.6); o.one = __e.m225.t - t0; Engine.cam.dir += Math.PI; attack('chop down'); __run(0.6); o.air = __e.m225.t - t0 - o.one; Engine.cam.dir -= Math.PI; let n = 1; for (; n < 12 && __k() === 'lift'; n++) { attack('chop down'); __run(0.6); } o.n = n; o.k = __k(); o.t = __until(() => G.player.hp < 400, 2); o.lost = 400 - G.player.hp; return o; });
      assert.ok(Math.abs(r.one - 0.35) < 0.03 && r.air === 0, JSON.stringify(r)); assert.ok(r.n >= 3 && r.n <= 5 && r.lost >= 6 && r.lost <= 12, JSON.stringify(r));
    });
    await step('it comes down on the spot where you were, whether you move or not; off the spot you are safe, and so you are close against it', async () => {
      const r = await Q(() => { const go = (f, fn) => { const e = __drives(f); if (fn) fn(e); const t = __until(() => __k() !== 'drive', 2); __run(0.1); return [400 - G.player.hp, +t.toFixed(2), __k()]; };
        return { stood: go(1.6), aside: go(1.6, () => { Engine.cam.x += 0.8; }), back: go(1.6, () => { Engine.cam.y += 0.8; }), into: (() => { __drives(1.6); G.keys = { a: true }; __run(0.35); G.keys = {}; __run(0.1); return [400 - G.player.hp]; })(), close: go(0.75), stepped: go(1.4, (e) => { Engine.cam.y = e.y + 0.7; }) }; });
      assert.ok(r.stood[0] >= 6 && r.stood[0] <= 12 && Math.abs(r.stood[1] - 0.35) < 0.03 && r.stood[2] === 'ring', JSON.stringify(r)); for (const k of ['aside', 'back', 'into', 'close', 'stepped']) assert.equal(r[k][0], 0, k + ' ' + JSON.stringify(r));
    });
    await step('walk away from a lifted fork and it is lowered again', async () => {
      const r = await Q(() => { const e = __lifted(0.5, 1.8); G.keys = { s: true }; const t = __until(() => __d() > 3.3 || __k() === 'drive', 4); __run(0.1); G.keys = {}; return { t, k: __k(), d: __d(), l: !!(e.m225 && e.m225.k === 'lift') }; });
      assert.ok(r.d > 3 && !r.l && /still|step/.test(r.k), JSON.stringify(r));
    });
    await step('the fork hums 0.8 s in the floor, and the note goes out four cells: it knocks back whoever is moving as it reaches them, and nobody else', async () => {
      const r = await Q(() => {
        const go = (f, how) => { const e = __rings(f); const o = { glass: 0 }; G.player.glassed = !!(how && how.glass); let t = -1; G.keys = how && how.keys || {}; const y0 = Engine.cam.y; let y = y0; for (let i = 0; i < 100; i++) { if (how && how.keys) { Engine.cam.x = __field().x; } const v = Engine.cam.y; update(1 / 60); if (how && how.stop && i === 40) G.keys = {}; if (t < 0 && G.hurtT > 0.4) { t = i / 60; o.back = Engine.cam.y - v; o.glass = G.glassLock; o.deaf = FEEL.state.deafT; } } G.keys = {}; G.player.glassed = false; o.t = +t.toFixed(2); o.lost = 400 - G.player.hp; o.said = __said.filter((s) => /fork/.test(s)); return o; };
        return { stood: go(2), moving: go(2, { keys: { a: true } }), glass: go(2, { keys: { a: true }, glass: true }), stopped: go(2, { keys: { a: true }, stop: true }), far: go(4.6, { keys: { a: true } }) }; });
      assert.ok(r.stood.t < 0 && r.stopped.t < 0 && r.far.t < 0, JSON.stringify(r)); assert.ok(r.moving.t > 0.95 && r.moving.t < 1.2 && r.moving.back > 0.5 && r.moving.lost === 0 && r.moving.deaf > 1 && r.moving.glass === 0 && r.moving.said.length > 0, JSON.stringify(r)); assert.ok(r.glass.glass > 2.8 && /glass/.test(r.glass.said.join()), JSON.stringify(r)); assert.ok(!/mouth opens on a funeral bell/.test(r.moving.said.join()), 'it is the fork that rings');
    });

    // ---- the elbow
    await step('three heavy blows while it is stopped bring the arm down with the fork; from then on it only walks, and does no harm', async () => {
      const r = await Q(() => { const o = {}; const e = __lifted(0.02, 1.4); const seq = []; for (let i = 0; i < 3; i++) { __swing('maul'); __run(0.45); seq.push(__k()); __run(1.2); } o.seq = seq; o.b = WARDEN225.broken(e); o.said = __said.slice(); o.hp = 400 - G.player.hp; o.k = __k(); const K = new Set(); for (let i = 0; i < 1800; i++) { G.keys = i % 90 < 45 ? { a: true } : { d: true }; update(1 / 60); K.add(__k()); } G.keys = {}; o.K = [...K]; o.lost = 400 - G.player.hp; __e = __foe('warden', 5, 0); return o; });
      assert.ok(r.seq[0] === 'chip' && r.seq[1] === 'chip' && r.b && r.hp === 0, JSON.stringify(r)); assert.ok(r.K.includes('step') && !r.K.some((k) => /lift|drive|ring/.test(k)) && r.lost === 0, JSON.stringify(r)); assert.ok(r.said.filter((t) => /cracks/.test(t)).length >= 1 && r.said.some((t) => /arm comes down/.test(t)), JSON.stringify(r.said));
    });
    await step('a blade skids and cracks nothing, and neither does a heavy blow struck while you are moving, or while the fork is coming down', async () => {
      const r = await Q(() => { const n = () => __e.m225c || 0; const o = {}; __lifted(0.02, 1.4); for (let i = 0; i < 2; i++) { const h = __e.hp; __swing('sword'); __run(0.6); o.sword = h - __e.hp; } o.blade = n(); __lifted(0.02, 1.4); __hold('maul'); __R = 0; G.attack.t = 0; G.keys = { a: true }; __run(0.2); attack('chop down'); __run(0.45); G.keys = {}; o.moving = n(); const e = __rings(1.5); __swing('maul'); __run(0.45); o.ring = n(); __lifted(0.02, 1.4); const h = __e.hp; __swing('maul'); __run(0.45); o.maul = h - __e.hp; o.crack = n(); o.said = __said.slice(); return o; });
      assert.ok(r.blade === 0 && r.sword >= 1 && r.sword <= 4 && r.moving === 0 && r.ring === 0 && r.crack === 1 && r.maul >= 18, JSON.stringify(r));
    });
    await step('the picture shows it: whole, then cracked at the elbow from the first blow, then with the arm gone', async () => {
      const r = await Q(() => { const o = {}; const e = __lifted(0.02, 1.4), pic = () => { for (let i = 0; i < 3; i++) { ANIM.T += 1 / 60; animCreature(e, 1 / 60); } return e._m && e._m.mv; }; o.p0 = pic(); for (let i = 1; i <= 3; i++) { __swing('maul'); __run(1.7); o['p' + i] = pic(); } o.sheet = MOVES221.FIGS.warden.sheet.state(e); o.m = Object.keys(MOVES221.FIGS.warden.MOVES).filter((k) => /^(lift|still)/.test(k)); loadMap('tavern'); o.after = e.m225c; return o; });
      assert.ok(/^(lift|still)$/.test(r.p0) && /Cr$/.test(r.p1) && /Cr$/.test(r.p2) && /Br$/.test(r.p3) && r.sheet === 'Br' && !r.after, JSON.stringify(r));
    });
    await step('the fork is what rings: one line for one blow, and no mouth in it', async () => {
      const r = await Q(() => { const go = (glass) => { __stage(); G.time += 60; G.player.glassed = glass; __said.length = 0; codaHitFx({ x: Engine.cam.x, y: Engine.cam.y - 2, def: {} }, { toll: true }, true); __run(0.2); G.player.glassed = false; return __said.slice(); }; return [go(false), go(true)]; });
      assert.deepEqual(r, [['The fork\'s note catches you moving, and knocks you back a stride. Your ears ring.'], ['The fork\'s note catches you moving, and knocks you back a stride. Your glass arm takes it up and locks rigid.']]);
    });
    await step('every picture it asks for is there', async () => {
      const r = await Q(() => { const no = [], M = (k) => MOVES221.FIGS[k].MOVES; for (const k of WARDEN225.LISTS.concat('stepL', 'rise', 'breaks')) for (const s of ['', 'Cr', 'Br']) if (!M('warden')[k + s] && !(s === 'Br' && /lift|drive|ring|rise|chip/.test(k))) no.push(k + s); for (const k of DIRGE225.LISTS.concat('line2')) if (!M('dirge')[k]) no.push(k); return no; });
      assert.deepEqual(r, []);
    });
    await step('it dies in its own words, broken or whole, and is never "destroyed"', async () => {
      const r = await Q(() => { const go = (b) => { __stage(); const e = __foe('warden', 2, 0); e.m225b = b; const x = G.player.kills; killEnemy(e, false); return __said.slice(); }; return [go(false), go(true)]; });
      assert.ok(r.every((s) => !s.some((t) => /is destroyed/.test(t)) && s.some((t) => /comes down in pieces/.test(t))) && r[0].join() !== r[1].join(), JSON.stringify(r));
    });

    // ---- asleep, and in its own hall
    await step('asleep it is a statue too: noise does not wake it, nor your standing before it; moving near before it does, and a blow', async () => {
      const r = await Q(() => { const o = {}; const go = (f, how) => { __stage(); const e = __foe('warden', f, 0, { state: 'idle' }); e.alertT = 0; e.gaze = how.back ? -Math.PI / 2 : Math.PI / 2; const x = e.x, y = e.y; for (let i = 0; i < 60 * (how.s || 3); i++) { if (how.noise) G.noise = 8; G.keys = how.move ? (i % 60 < 30 ? { a: true } : { d: true }) : {}; update(1 / 60); } G.keys = {}; return [e.state, Math.hypot(e.x - x, e.y - y)]; };
        o.noise = go(3, { noise: 1, s: 20 }); o.move = go(3, { move: 1 }); o.far = go(6.5, { move: 1 }); o.back = go(3, { move: 1, back: 1 }); __stage(); const e = __foe('warden', 1.4, 0, { state: 'idle' }); __swing('maul'); __run(0.6); o.blow = e.state; __stage(); const g = __foe('warden', 4, 0, { state: 'investigate' }); g.investigation = { x: 1, y: 1 }; __run(3); o.inv = [g.state, __d(g)]; return o; });
      assert.deepEqual(r.noise, ['idle', 0]); assert.equal(r.move[0], 'chase'); assert.deepEqual(r.far, ['idle', 0]); assert.equal(r.back[0], 'idle'); assert.equal(r.blow, 'chase'); assert.ok(r.inv[0] === 'idle' && Math.abs(r.inv[1] - 4) < 0.01, JSON.stringify(r));
    });
    await step('the tombs: a wrong one wakes them; they can be rung with a stopped Warden beside you, and not under a lifted fork, nor with something else after you', async () => {
      const r = await Q(() => {
        const f = G.flags, was = JSON.stringify(f), o = {}; delete f.tombs_rung; f.tomb_seq = []; __stage({ map: 'mausoleum', x: 19.5, y: 25.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = !(e.type === 'warden' && e.x < 28); e.state = 'idle'; } const W = G.ents.filter((e) => e.type === 'warden' && !e.dead), T = [0, 1, 2, 3].map((i) => G.ents.find((e) => e.use === 'tomb' && e.tomb === i)), order = [1, 3, 0, 2]; o.n = W.length;
        codaTomb(T[2]); o.woke = W.every((e) => e.state === 'chase'); o.seq0 = f.tomb_seq.length; __run(1);
        const at = (t, fx) => { Engine.cam.x = t.x + (t.x < 20 ? 1.1 : -1.1); Engine.cam.y = t.y; W[0].x = Engine.cam.x + (t.x < 20 ? 1.2 : -1.2); W[0].y = t.y; W[0].m225 = fx || null; W[1].x = 19.5; W[1].y = 19; __run(0.2); };
        __said.length = 0; at(T[1], { k: 'lift', t: 0.6, dur: 1.2 }); codaTomb(T[1]); o.under = [f.tomb_seq.length, __said.filter((t) => /Not with a Warden's fork/.test(t)).length]; at(T[1]); const d = __foe('mites', 0, 0); d.x = Engine.cam.x; d.y = Engine.cam.y - 2; codaTomb(T[1]); o.other = f.tomb_seq.length; d.dead = d.hidden = true;
        for (const i of order) { at(T[i]); for (const e of W) { e.state = 'chase'; e.alertT = 99; } codaTomb(T[i]); __run(0.3); } o.rung = !!f.tombs_rung; o.k = W.map((e) => __k(e)); for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(r.n === 2 && r.woke && r.seq0 === 0 && r.under[0] === 0 && r.under[1] === 1 && r.other === 0 && r.rung, JSON.stringify(r));
    });
    await step('the tower bell stands it down, with the fork over your head', async () => {
      const r = await Q(() => { const f = G.flags, was = JSON.stringify(f); f.bell_rung = false; const e = __lifted(0.9, 1.6); const o = {}; e.x = Engine.cam.x; e.y = Engine.cam.y - 7; if (!G.player.weapons.includes('tollhammer')) G.player.weapons.push('tollhammer'); const list = G.maps.clearing.entities; codaBell({}); const b = [...document.querySelectorAll('button')].find((q) => /Ring it for the dead/.test(q.textContent)); if (b) b.click(); G.state = 'play'; o.state = e.state; e.y = Engine.cam.y - 1.5; __go({ a: true }, 3); o.k = __k(); o.hp = G.player.hp; o.in = list.includes(e); for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(r.in && r.state === 'passive' && r.k === 'still' && r.hp >= 400, JSON.stringify(r));
    });
    await step('it never stands in a wall or on a tomb, and never leaves its floor', async () => {
      const r = await Q(() => { const bad = [], o = {}; let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; __stage({ map: 'mausoleum', x: 19.5, y: 22.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = !(e.type === 'warden' && e.x < 28); e.state = 'chase'; e.alertT = 99; } const W = G.ents.filter((e) => e.type === 'warden' && !e.dead), T = G.ents.filter((e) => e.use === 'tomb'), m = G.map; let far = 0;
        for (let i = 0; i < 60 * 90; i++) { if (i % 45 === 0) G.keys = [{ w: true }, { a: true }, { d: true }, { s: true, shift: true }, { w: true, shift: true }][(rnd() * 5) | 0]; if (i % 30 === 0) Engine.cam.dir += rnd() * 2 - 1; G.player.hp = 400; update(1 / 60); G.state = 'play'; for (const e of W) { e.alertT = 99; far = Math.max(far, Math.abs(e.x - 19.5)); for (const [a, b] of [[-0.2, 0], [0.2, 0], [0, -0.2], [0, 0.2]]) if (m.isBlocked((e.x + a) | 0, (e.y + b) | 0)) bad.push(['wall', e.x, e.y]); for (const t of T) if (Math.hypot(t.x - e.x, t.y - e.y) < 0.5) bad.push(['tomb', e.x, e.y]); } if (m.isBlocked(Engine.cam.x | 0, Engine.cam.y | 0)) bad.push(['you']); } G.keys = {}; o.bad = bad.slice(0, 3); o.far = far;
        __stage({ map: 'belfry', x: 11.4, y: 3.4, dir: 0 }); const e = __foe('warden', 0, 0); e.x = 3.5; e.y = 7.5; const z = feetOf(e); let dz = 0; for (let i = 0; i < 60 * 40; i++) { G.keys = i % 60 < 30 ? { a: true } : { d: true }; update(1 / 60); dz = Math.max(dz, Math.abs(feetOf(e) - z)); } G.keys = {}; o.dz = dz; o.you = G.player.feet - z; return o; });
      assert.deepEqual(r.bad, []); assert.ok(r.far > 1 && r.you > 1.5 && r.dz <= 0.4, JSON.stringify(r));
    });

    // ---- leaves nothing behind
    await step('staggered, parried, netted, put to sleep or sung to at every act, it is never stuck', async () => {
      const r = await Q(() => { const bad = [];
        for (const k of ['still', 'step', 'lift', 'drive', 'ring', 'chip']) for (const how of ['stun', 'parry', 'net', 'idle', 'fifth', 'tending']) {
          __stage(); const e = __foe('warden', 1.6, 0); update(1 / 60); e.m225 = k === 'still' ? null : { k, t: 0.05, dur: WARDEN225.DUR[k], x: Engine.cam.x, y: Engine.cam.y, r: 0 }; if (how === 'stun') e.stun = 0.5; else if (how === 'net') e._p12netEnt = { x: 0 }; else if (how === 'idle') e.state = 'idle'; else if (how === 'parry') triggerBlock(); else { __sing(how); }
          __run(0.5); e._p12netEnt = null; e.state = 'chase'; __run(3); if (/drive|ring|chip/.test(__k())) bad.push([k, how, 'stuck in', __k()]);
          let lift = 0; const h = G.player.hp; for (let i = 0; i < 60 * 12; i++) { G.keys = i % 80 < 40 ? { a: true } : { d: true }; update(1 / 60); if (__k() === 'drive') lift++; } G.keys = {}; if (!lift) bad.push([k, how, 'never again', __k(), __d()]);
        }
        return bad; });
      assert.deepEqual(r, []);
    });
    await step('parry the fork as it lands and it is thrown back, and rings no note', async () => {
      const r = await Q(() => { __drives(1.6); __run(0.25); triggerBlock(); update(1 / 60); const t = __until(() => __k() !== 'drive', 1); const o = { k: __k(), stun: __e.stun, hp: 400 - G.player.hp }; __run(2); o.k2 = __k(); UPG.blocking = false; return o; });
      assert.ok(r.k === 'stun' && r.stun > 0.5 && r.hp <= 1 && r.k2 === 'still', JSON.stringify(r));
    });
    await step('nothing of it is saved, and the same fight twice is the same fight; the Trial\'s and a mod\'s copy are statues too', async () => {
      const r = await Q(() => { const o = {}; const e = __lifted(0.5); e.m225b = true; o.saved = /m225|m222f/.test(JSON.stringify(snapshotGame()));
        const fight = () => { __stage(); __R = 0.4; const e = __foe('warden', 4, 0.5), L = []; for (let i = 0; i < 60 * 30; i++) { if (i % 57 === 0) attack('slash right'); G.keys = { w: i % 200 < 60, a: i % 200 > 120 && i % 200 < 160 }; update(1 / 60); if (i % 20 === 0) L.push([e.x.toFixed(4), e.y.toFixed(4), e.hp, __k(), G.player.hp].join()); } G.keys = {}; __R = 0.99; return L.join(';'); }; const a = fight(); o.same = a === fight(); o.drives = /drive|ring/.test(a);
        ENEMIES.p225mod = Object.assign({}, ENEMIES.warden, { name: 'Sexton in Stone', modded: true }); __stage(); const m = __foe('p225mod', 1.5, 0); const x = m.x; __run(10); o.mod = [400 - G.player.hp, __k()]; delete ENEMIES.p225mod;
        if (!G.maps.arena) G.maps.arena = buildArenaMap(); __stage({ map: 'arena', x: 9, y: 12 }); const w = __foe('warden', 4, 0); __run(5); o.arena = [__k(), __d()]; __go({ a: true }, 1); o.woke = __d() !== o.arena[1]; return o; });
      assert.ok(!r.saved && r.same && r.drives && r.mod[0] === 0 && r.mod[1] === 'still' && r.arena[0] === 'still' && Math.abs(r.arena[1] - 4) < 0.01 && r.woke, JSON.stringify(r));
    });
    // ---- the shape of it, and what it costs
    await step('somebody who only swings is hurt by it; somebody who watches it hardly at all; somebody who stands still, never', async () => {
      const r = await Q(() => __table('warden', 4)); console.log('  ' + JSON.stringify(r));
      assert.ok(r.careless.down === 1 && r.careless.hp >= 9 && r.careless.hp <= 34, JSON.stringify(r)); assert.ok(r.careful.down === 1 && r.careful.hp <= 5 && r.careful.s < 40, JSON.stringify(r)); assert.ok(r.idle.hp === 0, JSON.stringify(r));
    });
    await step('a step of it costs next to nothing, in the field and in its own hall', async () => {
      const r = await Q(() => { const t = (n) => { const a = []; for (let i = 0; i < n; i++) { G.keys = i % 80 < 40 ? { a: true } : { d: true }; const s = performance.now(); update(1 / 60); a.push(performance.now() - s); } G.keys = {}; a.sort((x, y) => x - y); return +a[n >> 1].toFixed(3); }; const o = {}; __stage(); o.none = t(400); __stage(); for (const [f, s] of [[2, 0], [3, 2], [4, -2]]) __foe('warden', f, s); o.three = t(400); __stage({ map: 'mausoleum', x: 19.5, y: 24.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = e.type !== 'warden'; } o.hall = t(400); return o; });
      console.log('  ms a step:', JSON.stringify(r)); assert.ok(r.three - r.none < 0.5 && r.hall < 2, JSON.stringify(r));
    });

    assert.equal(errors.length, 0, errors.slice(0, 3).join(' | ')); console.log('PASS no page errors');
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
