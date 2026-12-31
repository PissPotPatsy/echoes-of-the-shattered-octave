// test/quiet224.test.js — Phase 224: the Quiet Faith. The Tongueless (looked at, they stop; behind you, they reap) and the Deacon of
// the Unrung Bell, who never strikes (js/quiet224.js).
//   PREVIEW_URL=http://127.0.0.1:3927 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/quiet224.test.js [part of a name]
// Seams: update() (the game's own step), attack() / castSong() / triggerBlock() (what a player does), Engine.cam (where he stands and
// looks), G.player.hp and voice, the foe's place, msg() (what is said), QUIET224.show(e) (what the picture is asked for),
// QUIET224.shadows(), hushed(), belled(). Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3927') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/quiet224:|office221:|moves221:|figs22/.test(m.text())) errors.push(m.text()); });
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
      // you in an open field, looking north (or on another map, or another way)
      window.__stage = (o) => {
        o = o || {}; loadMap(o.map || 'clearing', { x: o.x || 12.5, y: o.y || 20.5, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0;
        if (!o.keep) for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; __said.length = 0; window.__e = null; window.__all = [];
      };
      // a foe `f` paces before you and `s` to your right (behind you and to your left, less than nothing)
      window.__foe = (type, f, s, o) => {
        const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o || {}));
        e.state = (o && o.state) || 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = (o && o.hp) || 1000; G.ents.push(e); __all.push(e); window.__e = __e || e; return e;
      };
      window.__k = (e) => { e = e || __e; const s = QUIET224.show(e); return e.stun > 0 ? 'stun' : !s ? '-' : s.mv || s.stand || s.walk; };
      window.__d = (e) => Math.hypot((e || __e).x - Engine.cam.x, (e || __e).y - Engine.cam.y);
      window.__off = (e) => Math.abs(normAng(Math.atan2((e || __e).y - Engine.cam.y, (e || __e).x - Engine.cam.x) - Engine.cam.dir));
      // step until fn() is true (or `max` seconds); returns the seconds, or -1
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__post = (f, s, r) => { const c = Engine.cam, a = c.dir, q = { kind: 'deco', sprite: 'willow', x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s, solid: true, radius: r || 0.4, scale: 1.6, transient: true }; G.ents.push(q); return q; };
      window.__swing = () => { __R = 0; attack('chop down'); };
      // ---- the bench: a fight fought by a stand-in for a player, who turns no faster than a thumb does (4 radians a second)
      //   plain     goes at the nearest one he can see, swings, and stays with him until he is down; looks at nobody else
      //   careful   the same, but every second or so he turns to whoever is nearest behind him, and it is that one he fights then; steps back from a held-out bell
      //   tree      stands with his back to a tree and strikes what comes within his reach
      //   idle      does nothing
      // gives [seconds, brothers down (of 4), health lost]
      // (the widest open and level ground of the clearing, so that nobody is stopped by a shed)
      window.__field = () => { if (window.__F) return __F; const m = G.maps.clearing; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.1; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; window.__Fn = bn; return best; };
      window.__bout = (kind, n, deacon) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
        const F = __field(); __stage(F); if (kind === 'tree') __post(-0.85, 0, 0.4); const ring = []; for (let i = 0; i < 4; i++) { const a = (i + 0.2 + rnd() * 0.6) * Math.PI / 2 - 0.8, d = 3 + rnd() * 2; ring.push(__foe('tongueless', Math.cos(a) * d, Math.sin(a) * d, { hp: 30 })); } if (deacon) __foe('deacon', 5, rnd() * 2 - 1, { hp: 110 });
        let lost = 0; const D0 = Engine.cam.dir, cap = kind === 'idle' ? 30 : kind === 'tree' ? 45 : 120; Math.random = rnd; let t = 0, b = null, look = 0, lag = 0; const p224 = typeof QUIET224 !== 'undefined' && QUIET224;
        const on = (e) => e && !e.dead && !e.hidden, near = (f) => { let q = null, bd = 1e9; for (const e of __all) if (on(e) && (!f || f(e)) && __d(e) < bd) { bd = __d(e); q = e; } return q; }, bear = (e) => Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x);
        const turn = (a) => { const da = normAng(a - Engine.cam.dir); Engine.cam.dir += clamp(da, -0.067, 0.067); return Math.abs(da); };
        for (; t < 60 * cap && __all.some(on); t++) {
          G.keys = {}; G.player.hp = G.player.hpMax = 4000; G.noise = 0; const hit = (e, da) => { if (__d(e) < 1.6 && da < 0.45 && G.attack.t <= 0) attack('slash right'); };
          if (kind === 'idle') { /* nothing */ } else if (kind === 'tree') {
            if (p224 && p224.belled() && G.attack.t <= 0) attack('slash right');
            const dx = F.x - Engine.cam.x, dy = F.y - Engine.cam.y; if (Math.hypot(dx, dy) > 0.12) { const q = normAng(Math.atan2(dy, dx) - Engine.cam.dir); G.keys = { w: Math.abs(q) < 1.1, s: Math.abs(q) > 2.04, d: q > 0.5 && q < 2.6, a: q < -0.5 && q > -2.6 }; }   // (shoved off his place, he steps back to it)
            const e = near((q) => __d(q) < 1.6 && Math.abs(normAng(bear(q) - D0)) < 1.9); if (e) hit(e, turn(bear(e))); else turn(D0);
          } else {
            if (p224 && p224.belled() && G.attack.t <= 0) attack('slash right');
            if (!on(b)) { if (++lag > 20) { lag = 0; b = near((q) => __off(q) < 0.8) || near(); } }
            if (kind === 'careful') { if (++look > 70) { look = 0; const q = near((e) => __off(e) > 1.3 && __d(e) < 2.6); if (q) b = q; } const o = p224 && __all.find((q) => on(q) && __k(q) === 'offer'); if (o && __d(o) < 1.6) G.keys = { s: true }; }
            const e = b; if (on(e)) { const da = turn(bear(e)); if (__d(e) > 1.1 && da < 0.6 && !G.keys.s) G.keys = { w: true }; hit(e, da); }
          }
          update(1 / 60); G.state = 'play'; if (G.player.hp < G.player.hpMax) lost += G.player.hpMax - G.player.hp; for (const e of G.ents) if (e.kind === 'enemy' && !__all.includes(e)) { e.dead = e.hidden = true; }   // (nothing the noise has called)
        }
        G.keys = {}; Math.random = R0; return [Math.round(t / 60), ring.filter((e) => e.dead).length, Math.round(lost)];
      };
      window.__table = (kinds, seeds) => { const o = {}; for (const d of [false, true]) for (const k of kinds) { const L = []; for (let n = 1; n <= seeds; n++) L.push(__bout(k, n, d)); o[k + (d ? '+deacon' : '')] = L; } return o; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- the Tongueless
    await step('looked at, he stops dead where he is', async () => {
      const r = await Q(() => { __stage(); const e = __foe('tongueless', 5, 0); __run(0.3); const x = e.x, y = e.y; __run(1.5); return { k: __k(), moved: Math.hypot(e.x - x, e.y - y), hp: G.player.hp, d: __d() }; });
      assert.equal(r.k, 'stand'); assert.ok(r.moved < 0.01 && r.d > 4.3 && r.hp === 400, JSON.stringify(r));
    });
    await step('come near him and he backs off, facing you, slower than you walk', async () => {
      const r = await Q(() => { __stage(); const e = __foe('tongueless', 1.6, 0); const y = e.y; __run(0.5); return { k: __k(), back: (y - e.y) * 2, d: __d(), f: Math.abs(normAng(e.m222f - Math.PI / 2)) }; });
      assert.equal(r.k, 'back'); assert.ok(r.back > 0.6 && r.back < 1.0 && r.f < 0.05, JSON.stringify(r));
    });
    await step('not looked at, he runs wide round you to a place behind your back, never close by in front', async () => {
      const r = await Q(() => { __stage(); const e = __foe('tongueless', 0.5, 5.5); let run = 0, near = 9, sp = 0, px = e.x, py = e.y; const t = __until(() => { if (__k() === 'run') { run++; sp = Math.max(sp, Math.hypot(e.x - px, e.y - py) * 60); if (__off() < 2) near = Math.min(near, __d()); } px = e.x; py = e.y; return __k() === 'crouch'; }, 12); return { t, run, near, sp, off: __off(), d: __d(), snd: e.m222f }; });
      assert.ok(r.t > 1 && r.run > 60 && r.near > 1.75 && r.sp > 3 && r.sp < 3.6, JSON.stringify(r)); assert.ok(r.off > 2.4 && r.d < 1.25, JSON.stringify(r));
    });
    await step('behind you he crouches for 0.72 s, 0.9 in all to the blow (Phase 230), and reaps at your legs: it hurts, and you limp at half speed for 2.2 s', async () => {
      const r = await Q(() => { const o = {}; __stage(); __foe('tongueless', -1, 0); o.c = __until(() => __k() === 'crouch', 2); o.t = __until(() => __k() === 'reap', 2); const h = G.player.hp; o.hit = __until(() => G.player.hp < h, 1); o.lost = h - G.player.hp; o.limp = QUIET224.limping(); o.said = __said.slice();
        G.ents.length = 0; const go = (s) => { G.keys = { w: true }; const y = Engine.cam.y; __run(s); G.keys = {}; return y - Engine.cam.y; }; __run(0.1); o.slow = go(1); __run(1.4); o.after = QUIET224.limping(); o.fast = go(1); return o; });
      assert.ok(r.c >= 0 && r.t > 0.7 && r.t < 0.8 && r.t + r.hit >= 0.88 && r.hit > 0.1 && r.hit < 0.3, JSON.stringify(r)); assert.ok(r.lost >= 8 && r.lost <= 14 && r.limp && !r.after, JSON.stringify(r)); assert.ok(Math.abs(r.slow / r.fast - 0.5) < 0.06, JSON.stringify(r)); assert.ok(said(r, /sickle/));
    });
    await step('turn round and he breaks off at once, and does not reap', async () => {
      const r = await Q(() => { const o = {}; __stage(); __foe('tongueless', -1, 0); __until(() => __k() === 'crouch', 2); __run(0.4); Engine.cam.dir += Math.PI; __run(0.05); o.k = __k(); __run(1); o.k2 = __k(); o.lost = 400 - G.player.hp; o.d = __d(); return o; });
      assert.ok(r.k !== 'crouch' && r.k !== 'reap' && r.lost === 0 && r.d > 1.4, JSON.stringify(r));
    });
    await step('a tree, a post or a wall at your back keeps him out, and it is said once', async () => {
      const r = await Q(() => {
        const o = {}; const go = (setup) => { __stage(); setup(); const e = __foe('tongueless', -2.4, 1.2); let k = 0; for (let i = 0; i < 60 * 3.5; i++) { update(1 / 60); if (/crouch|reap/.test(__k())) k++; } return [k, 400 - G.player.hp, __said.filter((t) => /back to/.test(t)).length, +__d().toFixed(1)]; };
        o.open = go(() => { }); o.tree = go(() => __post(-0.85, 0, 0.4)); o.post = go(() => __post(-0.6, 0.1, 0.15));
        o.wall = (() => { for (const id of ['belfry', 'tavern', 'catacombs', 'quarry', 'cloister', 'mausoleum']) { const m = G.maps[id]; if (!m || m.lvls || m.smooth) continue; for (let y = 5; y < m.h - 2; y++) for (let x = 3; x < m.w - 3; x++) { let ok = m.isBlocked(x, y + 1); for (let j = -4; j <= 0; j++) for (let i = -2; i <= 2; i++) if (m.isBlocked(x + i, y + j)) ok = false; if (!ok) continue; __stage({ map: id, x: x + 0.5, y: y + 0.7 }); const e = __foe('tongueless', 0.2, 2); let k = 0; for (let i = 0; i < 60 * 3.5; i++) { update(1 / 60); if (/crouch|reap/.test(__k(e))) k++; } return [k, 400 - G.player.hp, __said.filter((t) => /back to/.test(t)).length, id, x, y]; } } return null; })();
        return o;
      });
      assert.ok(r.open[0] > 30 && r.open[1] > 0, 'in the open he comes ' + JSON.stringify(r)); for (const k of ['tree', 'post', 'wall']) assert.ok(r[k] && r[k][0] === 0 && r[k][1] === 0 && r[k][2] === 1, k + ' ' + JSON.stringify(r));
    });

    // ---- the cue
    // one in front of you that you look at, and one waiting behind
    await step('a brother you look at signs past you for a second, and that is the cue of the one behind you, who comes then and not before', async () => {
      const r = await Q(() => { const o = {}; __stage(); const a = __foe('tongueless', 4, 0), b = __foe('tongueless', -1, 0); o.sign = __until(() => __k(a) === 'sign', 2); o.early = __k(b); let c = 0; o.t = __until(() => { if (/crouch|reap/.test(__k(b))) c++; return __k(a) !== 'sign'; }, 3); o.before = c; o.after = __until(() => __k(b) === 'crouch', 1); o.hit = __until(() => G.player.hp < 400, 2); o.said = __said.slice(); return o; });
      assert.ok(r.sign >= 0 && r.t > 0.9 && r.t < 1.1 && r.before <= 1 && r.after >= 0 && r.after < 0.2 && r.hit > 0.6, JSON.stringify(r)); assert.ok(said(r, /signs, one-handed/));
    });
    await step('strike the one who signs, or stagger him, and there is no cue: the one behind you does not come', async () => {
      const r = await Q(() => { const go = (how) => { __stage(); const a = __foe('tongueless', 1.9, 0), b = __foe('tongueless', -1, 0); a.m224m = null; __until(() => { a.x = 12.5; a.y = 20.5 - 2.3; return __k(a) === 'sign'; }, 3); let c = 0; for (let i = 0; i < 150; i++) { if (i === 30) how(a); if (__k(a) === 'sign' && i > 32 && i % 20 === 0) how(a); update(1 / 60); if (/crouch|reap/.test(__k(b))) c++; } return [c, 400 - G.player.hp, QUIET224.S.st.cues]; }; const c0 = QUIET224.S.st.cues; const o = { none: go(() => { }), hit: null, stun: null }; const c1 = QUIET224.S.st.cues; o.hit = go((a) => { a.hp -= 5; }); o.stun = go((a) => { a.stun = 0.9; }); o.cues = [c1 - c0, QUIET224.S.st.cues - c1]; return o; });
      assert.ok(r.none[0] > 0 && r.none[1] > 0 && r.cues[0] > 0, JSON.stringify(r)); assert.ok(r.hit[0] === 0 && r.stun[0] === 0 && r.hit[1] === 0 && r.stun[1] === 0 && r.cues[1] === 0, JSON.stringify(r));
    });
    await step('a post or a wall between the two of them, and he signs to nobody', async () => {
      const r = await Q(() => { __stage(); const a = __foe('tongueless', 4, 0), b = __foe('tongueless', -1, 0); __post(2.6, 0, 0.3); let c = 0, s = 0; for (let i = 0; i < 60 * 2.8; i++) { update(1 / 60); if (__k(a) === 'sign') s++; if (/crouch|reap/.test(__k(b))) c++; } return { c, s, said: __said.slice(), hp: G.player.hp }; });
      assert.ok(r.s > 60 && r.c === 0 && r.hp === 400 && said(r, /gets no word/), JSON.stringify(r));
    });
    await step('no more than two of them come at your back at a time', async () => {
      const r = await Q(() => { __stage(); const L = [__foe('tongueless', -1, 0), __foe('tongueless', -1.6, 1), __foe('tongueless', -1.6, -1)]; let most = 0, hits = 0, h = 400; for (let i = 0; i < 60 * 8; i++) { update(1 / 60); most = Math.max(most, L.filter((e) => /crouch|reap/.test(__k(e))).length); if (G.player.hp < h) { hits++; h = G.player.hp; } } return { most, hits }; });
      assert.ok(r.most === 2 && r.hits >= 5 && r.hits <= 14, JSON.stringify(r));
    });

    // ---- the fight never stands still
    await step('one alone stands 2.5 s under your eye, then runs for your back, and needs no cue', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('tongueless', 4, 0); __until(() => __k() === 'stand', 1); o.stood = __until(() => __k() !== 'stand', 5); o.run = __k(); __run(0.2); o.run = __k(); o.hit = __until(() => G.player.hp < 400, 12); return o; });
      assert.ok(r.stood > 2.3 && r.stood < 2.7 && r.run === 'run' && r.hit > 2, JSON.stringify(r));
    });
    await step('all of them in your eye: one at a time breaks and runs for it', async () => {
      const r = await Q(() => { __stage(); const L = [__foe('tongueless', 5, 0), __foe('tongueless', 5, 1.4)]; let most = 0, first = -1; for (let i = 0; i < 60 * 3.2; i++) { update(1 / 60); const n = L.filter((e) => __k(e) === 'run').length; if (n && first < 0) first = L.findIndex((e) => __k(e) === 'run'); most = Math.max(most, n); } return { most, first, hit: __until(() => G.player.hp < 400, 15) }; });
      assert.ok(r.most === 1 && r.first === 1 && r.hit >= 0, JSON.stringify(r));
    });
    await step('cornered, he makes one short cut, half a second in the drawing; parried, he staggers', async () => {
      const r = await Q(() => {
        const o = {}; const pen = () => { __stage(); const e = __foe('tongueless', 0.9, 0); __post(1.55, 0, 0.35); __post(1.4, 0.75, 0.35); __post(1.4, -0.75, 0.35); __post(0.9, 0.95, 0.35); __post(0.9, -0.95, 0.35); return e; };
        pen(); o.t = __until(() => __k() === 'cut', 3); o.tell = __until(() => G.player.hp < 400, 2); o.lost = 400 - G.player.hp; __run(0.6); o.limp = QUIET224.limping();
        const e = pen(); __until(() => __k() === 'cut', 3); __run(0.4); triggerBlock(); __run(0.2); o.par = 400 - G.player.hp; o.stun = e.stun; __run(1); o.k = e.m224 && e.m224.k; return o;
      });
      assert.ok(r.t >= 0 && r.t < 1 && r.tell > 0.4 && r.tell < 0.6 && r.lost >= 3 && r.lost <= 6 && !r.limp, JSON.stringify(r)); assert.ok(r.par === 0 && r.stun > 0.5 && r.k !== 'cut', JSON.stringify(r));
    });
    await step('the shadow at your feet is asked for while one crouches behind you, and not when he is before you or far off', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('tongueless', -1, 0); o.none = QUIET224.shadows().length; __until(() => __k() === 'crouch', 2); __run(0.2); const s = QUIET224.shadows(); o.n = s.length; o.a = s[0] && Math.abs(normAng(s[0].a - Engine.cam.dir)); drawHUD(); Engine.cam.dir += Math.PI; o.front = QUIET224.shadows().length; Engine.cam.dir -= Math.PI; Engine.cam.y -= 3; o.off = QUIET224.shadows().length; o.snd = __said.length; return o; });
      assert.deepEqual([r.none, r.n, r.front, r.off], [0, 1, 0, 0], JSON.stringify(r)); assert.ok(r.a < 0.7, JSON.stringify(r));
    });
    await step('the blade is heard as it goes, and never the man, and nothing at all before it', async () => {
      const r = await Q(() => { const L = []; const was = {}; for (const k of ['swing', 'enemy', 'step', 'bell']) { was[k] = Audio_.sfx[k]; Audio_.sfx[k] = function (d) { if (k !== 'enemy' || !d || !d.faith) L.push(k); }; } __stage(); __foe('tongueless', 0.5, 4); __until(() => __k() === 'reap', 12); const before = L.length; __until(() => G.player.hp < 400, 2); __run(0.5); for (const k in was) Audio_.sfx[k] = was[k]; return { before, L, hp: G.player.hp }; });
      assert.ok(r.hp < 400 && r.before === 0, JSON.stringify(r)); assert.deepEqual(r.L, ['swing']);
    });
    await step('nobody comes at your face: with your back to a post they stand off, however long you stay', async () => {
      const r = await Q(() => { __stage(); __post(-0.85, 0, 0.4); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s); let n = 0; for (let i = 0; i < 60 * 25; i++) { update(1 / 60); n += __all.filter((e) => /cut|crouch|reap/.test(__k(e))).length; } return { n, hp: G.player.hp, near: Math.min(...__all.map((e) => __d(e))), said: __said.filter((t) => t === 'With your back to something, none of them can come in behind you.').length }; });
      assert.ok(r.n === 0 && r.hp === 400 && r.near > 1.2 && r.said === 1, JSON.stringify(r));
    });
    await step('three or more open by spreading round you at once, all but the one before you', async () => {
      const r = await Q(() => { __stage(); const L = [__foe('tongueless', 5, 0), __foe('tongueless', 5, 1.4), __foe('tongueless', 4, 1.7), __foe('tongueless', 6, 0.8)]; __run(0.5); const o = { k: L.map((e) => __k(e)) }; o.hit = __until(() => G.player.hp < 400, 8); return o; });
      assert.deepEqual(r.k, ['sign', 'run', 'run', 'run'], JSON.stringify(r)); assert.ok(r.hit > 0, JSON.stringify(r));
    });

    // ---- the whole fight
    await step('a plain player who walks at the nearest brother and swings puts all four down; one who stands still is hurt', async () => {
      const r = await Q(() => {
        const R0 = Math.random; const seed = (n) => { let s = n; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }; const o = { win: [], still: [] };
        for (const n of [11, 77, 4242]) { __stage(); seed(n); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s, { hp: 30 });
          let t = 0; for (; t < 60 * 150 && __all.some((e) => !e.dead); t++) { const c = Engine.cam; let b = null, bd = 1e9; for (const e of __all) if (!e.dead && __d(e) < bd) { bd = __d(e); b = e; } c.dir = Math.atan2(b.y - c.y, b.x - c.x); G.keys = { w: bd > 1 }; if (bd < 1.6 && G.attack.t <= 0) attack('slash right'); update(1 / 60); } G.keys = {}; o.win.push([+(t / 60).toFixed(0), __all.filter((e) => e.dead).length, 400 - G.player.hp]); }
        for (const n of [11, 77, 4242]) { __stage(); seed(n); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s, { hp: 30 });
          let t = 0, b = null; for (; t < 60 * 150 && __all.some((e) => !e.dead); t++) { const c = Engine.cam; if (!b || b.dead) { let bd = 1e9; for (const e of __all) if (!e.dead && __d(e) < bd) { bd = __d(e); b = e; } } const bd = __d(b); c.dir = Math.atan2(b.y - c.y, b.x - c.x); G.keys = { w: bd > 1 }; if (bd < 1.6 && G.attack.t <= 0) attack('slash right'); update(1 / 60); } G.keys = {}; o.win.push([+(t / 60).toFixed(0), __all.filter((e) => e.dead).length, 400 - G.player.hp]); }
        for (const n of [5, 99]) { __stage(); seed(n); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s, { hp: 30 }); __run(30); o.still.push(400 - G.player.hp); }
        Math.random = R0; return o;
      });
      console.log('  the plain fight [seconds, down, health lost]:', JSON.stringify(r.win), 'standing still 30 s:', JSON.stringify(r.still));
      for (const w of r.win) assert.ok(w[1] === 4 && w[0] < 90, JSON.stringify(r)); for (const h of r.still) assert.ok(h > 30, JSON.stringify(r));
    });
    await step('the table: fair, not easy', async () => {
      const r = await Q((n) => __table(['plain', 'careful', 'tree', 'idle'], n), 8); const mean = (L, i) => L.reduce((a, q) => a + q[i], 0) / L.length;
      for (const k in r) console.log('  ' + k.padEnd(16) + ' s ' + mean(r[k], 0).toFixed(0).padStart(3) + '  down ' + mean(r[k], 1).toFixed(1) + '  lost ' + mean(r[k], 2).toFixed(0).padStart(3) + '   ' + r[k].map((q) => q.join('/')).join(' '));
      const lost = (k) => mean(r[k], 2); for (const k of ['plain', 'careful', 'plain+deacon', 'careful+deacon']) assert.ok(r[k].every((q) => q[1] === 4) && mean(r[k], 0) < 60, k + ' puts all four down, and in good time');
      assert.ok(lost('plain') >= 18 && lost('plain') <= 75 && r.plain.every((q) => q[2] >= 8), 'who looks at one alone is hurt for it: ' + lost('plain'));   // before Phase 224 the same eight fights cost him 29. (Phase 230: at least one sickle finds him in every fight: 8 is the least of one, and it was 10 while he had 0.12 s less to see it coming)
      assert.ok(lost('careful') <= 10 && lost('tree') <= 5 && lost('tree+deacon') <= 5, 'who looks behind him, or keeps his back, hardly at all: ' + lost('careful') + ' ' + lost('tree'));
      assert.ok(lost('plain+deacon') > lost('plain') * 1.3 && lost('careful+deacon') < lost('plain+deacon') * 0.7, 'the Deacon makes it worse, and care still tells');
      assert.ok(lost('idle') > 200, 'who does nothing dies: ' + lost('idle'));
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const go = () => { __stage(); QUIET224.reset(); for (const [f, s] of [[4, 0], [3, 3], [-4, 1]]) __foe('tongueless', f, s); for (let i = 0; i < 60 * 12; i++) { Engine.cam.dir += 0.004; update(1 / 60); } return JSON.stringify([__all.map((e) => [e.x, e.y, __k(e)]), G.player.hp]); }; return [go(), go()]; });
      assert.equal(r[0], r[1]);
    });
    await step('staggered, netted, parried or put to sleep in the middle of anything, he is not left stuck in it', async () => {
      const r = await Q(() => { const bad = [];
        for (const k of QUIET224.LISTS.tongueless.slice(0, 5)) for (const how of ['stun', 'net', 'idle', 'parry']) { __stage(); const e = __foe('tongueless', k === 'crouch' || k === 'reap' ? -1 : 1, 0); update(1 / 60); e.m224 = { k, t: 0.05, dur: QUIET224.DUR.tongueless[k] }; if (how === 'stun') e.stun = 0.5; else if (how === 'net') { e._p12netEnt = { x: 0 }; } else if (how === 'idle') e.state = 'idle'; else triggerBlock(); __run(0.3); if (how === 'stun' && e.m224) bad.push([k, how, e.m224.k]); e._p12netEnt = null; e.state = 'chase'; __run(3); const h = G.player.hp; __run(9); if (G.player.hp === h) bad.push([k, how, 'never came again', __k(), +__d().toFixed(2)]); }
        return bad; });
      assert.deepEqual(r, []);
    });
    await step('a great tree between him and you does not stop him: he goes round it', async () => {
      const r = await Q(() => [0.5, 0.8].map((R) => [0, 0.3, -0.3].map((s) => { __stage(__field()); __post(-2.1, 0, R); __foe('tongueless', -3.4, s); return +__until(() => G.player.hp < 400, 12).toFixed(1); })));
      assert.ok(r.flat().every((t) => t > 0 && t < 6), JSON.stringify(r));
    });
    await step('no foe of theirs ever stands in a wall or off the floor: in the Deep Woods, among the willows, from many places', async () => {
      const r = await Q(() => { const bad = []; let n = 0, came = 0; const m = G.maps.deepwoods;
        for (const [x, y] of [[8.5, 6.5], [13.2, 6.2], [24.5, 24.5], [40.5, 40.5], [30.5, 12.5], [6.5, 9.5]]) { if (m.isBlocked(x | 0, y | 0)) continue; __stage({ map: 'deepwoods', x, y, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) { const e = __foe('tongueless', f, s); if (solidAt(e.x, e.y, e)) { e.dead = true; } }
          const L = __all.filter((e) => !e.dead); for (let i = 0; i < 60 * 14; i++) { Engine.cam.dir += Math.sin(i / 90) * 0.02; update(1 / 60); G.state = 'play'; for (const e of L) { n++; if (m.isBlocked(e.x | 0, e.y | 0) || m.isBlocked((e.x - 0.2) | 0, e.y | 0) || m.isBlocked((e.x + 0.2) | 0, e.y | 0)) bad.push([x, y, e.x, e.y]); } } if (G.player.hp < 400) came++; for (const e of L) e.dead = e.hidden = true; for (const e of G.ents) if (e.kind === 'enemy' && __all.indexOf(e) < 0) e.hidden = false; }
        return { bad: bad.slice(0, 4), n, came }; });
      assert.ok(r.n > 8000 && r.came >= 3, JSON.stringify(r)); assert.deepEqual(r.bad, []);
    });

    // ---- the Deacon
    await Q(() => {
      // the Deacon with his bell already up, a pace off
      window.__up = (f, s) => { __stage(); const e = __foe('deacon', f || 1, s || 0); __until(() => __k() === 'up', 4); return e; };
      window.__bell = () => { const e = __up(1); __until(() => QUIET224.belled(), 5); return e; };
      window.__gain = () => { const h = Audio_.hushNode; return h ? h.gain.value : -1; };
    });
    await step('he comes at a slow walk, lifts the bell for 0.9 s, and for six seconds nothing near him sounds and no Song is sung; then it all comes back', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('deacon', 7.5, 0); const y = e.y; e.m224c = 1; __run(1); o.pace = e.y - y; o.at = __until(() => __k() === 'lift', 5); o.d = __d(); o.sing0 = (() => { G.player.voice = 60; if (!G.player.songs.includes('tending')) G.player.songs.push('tending'); castSong('tending'); const s = G.player.voice < 60; G.song.t = 0; return s; })(); o.lift = __until(() => __k() === 'up', 3); __run(0.05); o.hush = QUIET224.hushed(Engine.cam.x, Engine.cam.y); o.far = QUIET224.hushed(Engine.cam.x, Engine.cam.y + 6); G.player.voice = 50; castSong('tending'); o.sung = G.song.t > 0; e.def = Object.assign({}, e.def, { speed: 0 }); o.up = __until(() => __k() === 'lower', 9); __run(0.1); o.after = QUIET224.hushed(Engine.cam.x, Engine.cam.y); __run(0.4); castSong('tending'); o.sang = G.song.t > 0; __until(() => __k() !== 'lower', 2); o.again = __until(() => __k() === 'lift', 9); o.said = __said.slice(); o.hp = G.player.hp; return o; });
      assert.ok(r.pace > 0.7 && r.pace < 0.95 && r.d <= 6 && r.d > 5.4, JSON.stringify(r)); assert.ok(r.sing0 && r.lift > 0.8 && r.lift < 1 && r.hush && !r.far && !r.sung, JSON.stringify(r)); assert.ok(r.up > 5.7 && r.up < 6.1 && !r.after && r.sang && r.again > 4.7 && r.again < 5.3, JSON.stringify(r)); assert.ok(said(r, /The Deacon lifts the bell\./) && !said(r, /come out of the willows/), JSON.stringify(r.said));
    });
    await step('the world\'s sound is faded to nothing in a third of a second, and comes back whole when the bell is lowered', async () => {
      await Q(() => { Audio_.init(); Audio_.resume && Audio_.resume(); __up(5); __until(() => __k() === 'up', 3); __run(0.05); }); await page.waitForTimeout(600); const a = await Q(() => __gain()); await Q(() => { __e.stun = 0.5; __run(0.1); }); await page.waitForTimeout(400); const b = await Q(() => __gain());
      assert.ok(a >= 0 && a < 0.02 && b > 0.98, a + ' ' + b);
      await Q(() => { __up(5); __run(0.05); }); await page.waitForTimeout(500); const c = await Q(() => __gain()); await Q(() => { G.state = 'title'; update(1 / 60); }); await page.waitForTimeout(400); const d = await Q(() => { G.state = 'play'; return __gain(); }); assert.ok(c < 0.05 && d > 0.98, 'and on the title ' + c + ' ' + d);
    });
    await step('not on your floor, or with a wall between you, both of them find the way round to you, and the bell does not hush through a wall', async () => {
      const r = await Q(() => { const o = {}; const F = __field(), m = G.maps.clearing, X = F.x | 0, Y = F.y | 0;
        const walled = (fn) => { const was = []; for (let x = X - 6; x <= X + 5; x++) { was.push([x, m.get(x, Y - 2)]); m.set(x, Y - 2, WALL('t_stone')); } try { return fn(); } finally { for (const [x, c] of was) m.set(x, Y - 2, c); } };
        o.wall = walled(() => { __stage(F); const e = __foe('deacon', 3.6, 0); e.m224 = { k: 'up', t: 0, dur: 6 }; __run(0.1); const h = QUIET224.hushed(Engine.cam.x, Engine.cam.y); const t = __until(() => los(e.x, e.y, Engine.cam.x, Engine.cam.y) && __d() < 2, 40); return [h, t]; });
        o.up = walled(() => { __stage(F); const e = __foe('deacon', 3.6, 0); const x = e.x; let far = 0; for (let i = 0; i < 330; i++) { if (!e.m224) e.m224 = { k: 'up', t: 0, dur: 6 }; update(1 / 60); far = Math.max(far, Math.abs(e.x - x)); } return far; });
        o.brother = walled(() => { __stage(F); const e = __foe('tongueless', 3.6, 0); return __until(() => G.player.hp < 400, 40); });
        for (const k of ['deacon', 'tongueless']) { __stage({ map: 'belfry', x: 11.4, y: 3.4, dir: 0 }); G.player.feet = G.map.groundAt(11.4, 3.4); const e = __foe(k, 0, 0); e.x = 3.5; e.y = 7.5; __run(0.1); o[k + '_feet'] = [G.player.feet, feetOf(e)]; o[k] = __until(() => Math.abs(feetOf(e) - G.player.feet) < 0.4 && __d(e) < 3, 45); }
        return o; });
      assert.ok(r.wall[0] === false && r.wall[1] > 2 && r.up > 2.5 && r.brother > 2, JSON.stringify(r)); assert.ok(r.deacon_feet[0] > 1.5 && r.deacon_feet[1] < 0.1 && r.deacon > 0 && r.tongueless > 0, JSON.stringify(r));
    });
    await step('the first lift calls out the brothers who guard the gift, in the old words; the next one does not say it again', async () => {
      const r = await Q(() => { __stage(); const e = __foe('deacon', 4, 0), b = __foe('tongueless', -7, 3, { giftGuard: true, state: 'passive' }), c = __foe('tongueless', -7, -3, { state: 'passive' }); __until(() => __k(e) === 'up', 4); const o = { b: b.state, c: c.state }; b.dead = b.hidden = true; __until(() => __k(e) === 'lower', 9); __until(() => __k(e) === 'up', 12); o.first = __said.filter((t) => /the Tongueless come out of the willows without a sound/.test(t)).length; o.lifts = __said.filter((t) => /^The Deacon lifts the bell\.$/.test(t)).length; return o; });
      assert.deepEqual(r, { b: 'chase', c: 'passive', first: 1, lifts: 2 });
    });
    await step('while it is up his brothers come faster: they never needed a word, and you did', async () => {
      const r = await Q(() => { const pace = () => { const b = __all[0], x = b.x, y = b.y; let n = 0; for (let i = 0; i < 20; i++) { update(1 / 60); n++; } return Math.hypot(b.x - x, b.y - y) / n * 60; }; __stage(); __foe('tongueless', -8, 1); const a = pace(); __stage(); const b0 = __foe('tongueless', -8, 1, { state: 'passive' }); const e = __foe('deacon', 5, 0); __until(() => __k(e) === 'up', 4); b0.state = 'chase'; return [a, pace()]; });
      assert.ok(Math.abs(r[1] / r[0] - 1.35) < 0.08, JSON.stringify(r));
    });
    await step('close to you he holds the bell out over your head, slowly: step away, and he does not follow while he does it', async () => {
      const r = await Q(() => { const o = {}; const e = __up(1.0); o.offer = __until(() => __k() === 'offer', 3); __run(0.6); const x = e.x, y = e.y; Engine.cam.y += 1.2; __run(0.3); o.moved = Math.hypot(e.x - x, e.y - y); o.t = __until(() => __k() !== 'offer', 2); o.k = __k(); o.bell = QUIET224.belled(); o.hush = QUIET224.hushed(Engine.cam.x, Engine.cam.y); o.said = __said.slice(); return o; });
      assert.ok(r.offer >= 0 && r.moved === 0 && Math.abs(r.t - 0.3) < 0.05 && r.k === 'up' && !r.bell && r.hush, JSON.stringify(r)); assert.ok(said(r, /like a kindness/));
    });
    await step('stand still and it comes down over your head: you walk, you cannot sing, your voice runs out, and nothing hurts you', async () => {
      const r = await Q(() => { const o = {}; __up(1.0); __until(() => __k() === 'offer', 3); o.offer = __until(() => __k() === 'cover', 3); o.cover = __until(() => QUIET224.belled(), 2); o.k = __k(); const v = G.player.voice; __run(1); o.drain = v - G.player.voice; castSong('tending'); o.sung = G.song.t > 0; G.keys = { a: true }; const x = Engine.cam.x; __run(0.4); G.keys = {}; o.walked = x - Engine.cam.x; o.hush = QUIET224.hushed(Engine.cam.x, Engine.cam.y); o.hp = G.player.hp; o.said = __said.slice(); drawHUD(); return o; });
      assert.ok(r.offer > 1.1 && r.offer < 1.3 && r.cover > 0.3 && r.cover < 0.5 && r.k === 'bare', JSON.stringify(r)); assert.ok(r.drain > 2.7 && r.drain < 3.1 && !r.sung && r.walked > 0.6 && r.hush && r.hp === 400, JSON.stringify(r)); assert.ok(said(r, /bell comes down over your head/));
    });
    await step('one swing knocks it off, once it has been on for half a second: it lies in the moss, he stoops for it, and there is no bell for six seconds', async () => {
      const r = await Q(() => { const o = {}; __bell(); __swing(); update(1 / 60); o.soon = QUIET224.belled(); __until(() => G.attack.t <= 0, 2); __run(0.1); __R = 0.99; attack('slash left'); update(1 / 60); o.off = !QUIET224.belled(); o.lies = QUIET224.fallen().length; o.hush = QUIET224.hushed(Engine.cam.x, Engine.cam.y); o.said = __said.slice(); o.stoop = __until(() => __k() === 'stoop', 3); o.t = __until(() => __k() !== 'stoop', 3); o.left = QUIET224.fallen().length; o.lift = __until(() => __k() === 'lift', 12) + o.stoop + o.t; return o; });
      assert.ok(r.soon && r.off && r.lies === 1 && !r.hush, JSON.stringify(r)); assert.ok(said(r, /does not ring/) && r.stoop >= 0 && r.stoop < 1 && r.t > 1.3 && r.t < 1.5 && r.left === 0 && r.lift > 5.7 && r.lift < 6.6, JSON.stringify(r));
    });
    await step('leave it on, and after six seconds he takes it back himself; walk off with it, and it slips off you and he goes to fetch it', async () => {
      const r = await Q(() => { const o = {}; __bell(); o.t = __until(() => !QUIET224.belled(), 9); o.said = __said.slice(); o.lies = QUIET224.fallen().length; __run(1); o.k = __k(); __bell(); G.keys = { s: true }; __run(3); G.keys = {}; o.t2 = 3 + __until(() => !QUIET224.belled(), 9); o.d = __d(); o.lies2 = QUIET224.fallen().length; __run(0.5); o.bare = QUIET224.show(__e); o.code = QUIET224.code(__e); o.fetch = __until(() => __k() === 'stoop', 15); __run(1.5); o.lies3 = QUIET224.fallen().length; o.hp = G.player.hp; return o; });
      assert.ok(r.t > 5.8 && r.t < 6.1 && said(r, /takes the bell up/) && r.lies === 0 && r.k !== 'stoop', JSON.stringify(r)); assert.ok(r.t2 > 5.8 && r.t2 < 6.1 && r.d > 3 && r.lies2 === 1 && r.fetch > 1 && (r.bare.walk === 'walkBare' || r.bare.mv === 'bare') && r.code === 29 && r.lies3 === 0 && r.hp === 400, JSON.stringify(r));
    });
    await step('every way out of the bell: his death, yours, another map, a save loaded, a stagger that does not end it, and the peace', async () => {
      const r = await Q(() => { const o = {}; const clean = () => [QUIET224.belled(), QUIET224.fallen().length, QUIET224.hushed(Engine.cam.x, Engine.cam.y)].join();
        let e = __bell(); killEnemy(e, false); __run(0.05); o.his = clean(); e = __bell(); e.hidden = true; __run(0.05); o.gone = clean();
        __bell(); loadMap('tavern'); G.state = 'play'; o.map = clean(); __bell(); const s = snapshotGame(); o.saved = /"_?m224|"s200/.test(JSON.stringify(s)); restoreGame(s); G.state = 'play'; o.load = clean();
        e = __bell(); e.stun = 1; __run(0.6); o.stun = QUIET224.belled(); G.attack.t = 0; attack('slash left'); __run(0.1); o.stunOff = QUIET224.belled(); __run(12); o.k = __k(); 
        __bell(); QUIET224.still(); o.still = clean(); __bell(); G.player.hp = 1; damagePlayer(50, 'a test'); o.dead = G.dead; G.state = 'dead'; update(1 / 60); o.mine = [QUIET224.belled(), QUIET224.S.limp].join(); return o; });
      for (const k of ['his', 'gone', 'map', 'load', 'still']) assert.equal(r[k], 'false,0,false', k + ' ' + JSON.stringify(r)); assert.ok(r.dead && r.mine === 'false,0' && !r.saved && r.stun === true && r.stunOff === false, JSON.stringify(r)); assert.ok(/lift|up|offer|cover|bare|lower|-/.test(r.k));
      await Q(() => { document.querySelector('#death') && document.querySelector('#death').classList.remove('on'); G.dead = false; G.state = 'play'; G.player.hp = 400; });
    });
    await step('the peace can be made in the middle of the fight, from the child, with the bell on your head, and leaves nothing behind', async () => {
      const r = await Q(() => { const f = G.flags, was = JSON.stringify(f); f.part4 = 1; f.gift_quiets = true; f.gift_quiets_dead = true; f.mags_cant = true; delete f.gift_peace; delete f.deacon_dead; delete f.wren_gone;
        __stage({ map: 'deepwoods', x: 5.4, y: 6.2, keep: true }); for (const e of G.ents) if (e.giftQ) { e.dead = true; e.hidden = true; } const w = G.ents.find((e) => e.id === 'wren'); w.hidden = false; for (const e of G.ents) if (e.giftGuard) { e.state = 'chase'; e.alertT = 99; } const d = G.ents.find((e) => e.type === 'deacon'); d.x = Engine.cam.x; d.y = Engine.cam.y + 1; if (solidAt(d.x, d.y, d)) d.x += 0.9; d.m224c = 0; G.player.hp = G.player.hpMax = 5000;
        const o = {}; o.bell = __until(() => QUIET224.belled(), 25); G.state = 'play'; o.talk = wildsTalk(w); o.state = G.state; const b = [...document.querySelectorAll('button')].find((q) => /not merciful/.test(q.textContent)); o.card = !!b; if (b) b.click(); const c = [...document.querySelectorAll('button')].find((q) => /Go to the child/.test(q.textContent)); if (c) c.click(); o.off = QUIET224.belled(); o.peace = !!f.gift_peace; G.state = 'play'; __run(0.2); o.hush = QUIET224.hushed(Engine.cam.x, Engine.cam.y); o.left = G.ents.filter((e) => e.giftGuard && !e.dead).length; o.ground = QUIET224.fallen().length; for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(r.bell >= 0 && r.talk && r.card && r.peace && !r.off && !r.hush && r.left === 0 && r.ground === 0, JSON.stringify(r));
    });
    await step('when the Quiet reaches the child the bell is gone with him', async () => {
      const r = await Q(() => { const f = G.flags, was = JSON.stringify(f); f.gift_quiets = f.gift_quiets_dead = true; __stage({ map: 'deepwoods', x: 8.5, y: 6.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') { e.dead = !!e.giftQ; e.hidden = e.type !== 'deacon'; } const d = G.ents.find((e) => e.type === 'deacon'); d.state = 'chase'; d.alertT = 99; d.giftGuard = true; const spot = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Engine.cam.x + Math.cos(i * 0.785) * 1.1, Engine.cam.y + Math.sin(i * 0.785) * 1.1]).find(([x, y]) => !solidAt(x, y, d)); d.x = spot[0]; d.y = spot[1]; d.m224c = 0; const o = {}; o.bell = __until(() => { G.state = 'play'; return QUIET224.belled(); }, 25); wildsWrenTaken(); __run(0.1); o.off = !QUIET224.belled() && !QUIET224.hushed(Engine.cam.x, Engine.cam.y) && !QUIET224.fallen().length; for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(r.bell >= 0 && r.off, JSON.stringify(r));
    });
    await step('the words in the middle of the fight are true of it: who walks away, and who did not have to die', async () => {
      const r = await Q(() => { const f = G.flags, was = JSON.stringify(f), J = []; const _j = journal; journal = (k, t) => { J.push(t); }; const o = {}; const D = () => hydrate({ kind: 'enemy', type: 'deacon', x: 12.5, y: 18 }), T = (dead) => { const e = hydrate({ kind: 'enemy', type: 'tongueless', x: 13.5, y: 18 }); e.giftGuard = true; e.dead = e.hidden = !!dead; e.state = 'chase'; G.ents.push(e); return e; };
        const down = (dead) => { __stage(); T(true); T(dead); const e = D(); e.giftGuard = true; G.ents.push(e); __said.length = 0; J.length = 0; killEnemy(e, false); return __said.concat(J).filter((t) => /Deacon/.test(t)).join(' | '); };
        o.some = down(false); o.none = down(true);
        const card = () => document.body.innerText, press = (re) => { const b = [...document.querySelectorAll('button')].find((q) => re.test(q.textContent)); if (b) b.click(); };
        const peace = (dead, mid) => { __stage(); f.mags_cant = true; T(false).state = mid ? 'chase' : 'passive'; T(dead).state = mid ? 'chase' : 'passive'; const e = D(); e.giftGuard = true; e.state = mid ? 'chase' : 'passive'; G.ents.push(e); J.length = 0; wildsDeacon(); const a = card(); press(/not merciful/); const b = card(); press(/Go to the child/); G.state = 'play'; return [a, b, J.join(' ')]; };
        o.before = peace(false, false); o.mid = peace(true, true); journal = _j; for (const k in f) delete f[k]; Object.assign(f, JSON.parse(was)); return o; });
      assert.ok(/drop their sickles/.test(r.some) && /dropped their sickles/.test(r.some) && !/sickles/.test(r.none) && /You pick up/.test(r.none), JSON.stringify([r.some, r.none]));
      assert.ok(/comes out of the willows/.test(r.before[0]) && /Nobody had to die/.test(r.before[2]) && /in both hands and puts it into yours/.test(r.before[1]), JSON.stringify([r.before[2], r.before[0].slice(-600)])); assert.ok(/The Deacon stops, and his hands begin to move/.test(r.mid[0]) && !/comes out of the willows|Five of them/.test(r.mid[0]) && !/Nobody had to die/.test(r.mid[2]), JSON.stringify([r.mid[2], r.mid[0].slice(-600)]));
    });
    await step('he never does harm, and never runs: a minute of him and nobody else', async () => {
      const r = await Q(() => { __stage(); const e = __foe('deacon', 5, 0); let sp = 0, x = e.x, y = e.y; const L = new Set(); for (let i = 0; i < 3600; i++) { G.player.voice = 60; update(1 / 60); L.add(__k()); sp = Math.max(sp, Math.hypot(e.x - x, e.y - y) * 60); x = e.x; y = e.y; } return { hp: G.player.hp, sp, L: [...L] }; });
      assert.ok(r.hp === 400 && r.sp < 0.9, JSON.stringify(r)); for (const k of ['lift', 'up', 'offer', 'cover', 'bare']) assert.ok(r.L.includes(k), k + ' ' + JSON.stringify(r));
    });
    await step('with the bell on your head your eyes hold nobody: a brother comes round behind you and reaps', async () => {
      const r = await Q(() => { __bell(); __foe('tongueless', 3, 0); __until(() => { if (!QUIET224.belled()) return true; return G.player.hp < 400; }, 7); return { hp: G.player.hp, bell: QUIET224.belled(), limp: QUIET224.limping() }; });
      assert.ok(r.hp < 400 && r.bell && r.limp, JSON.stringify(r));
    });
    await step('the Deacon staggered or netted at any act: the sound comes back, and he goes on after it', async () => {
      const r = await Q(() => { const bad = []; for (const k of QUIET224.LISTS.deacon) for (const how of ['stun', 'net', 'parry']) { __stage(); const e = __foe('deacon', 1.1, 0); update(1 / 60); e.m224 = { k, t: 0.05, dur: QUIET224.DUR.deacon[k] }; if (how === 'stun') e.stun = 0.5; else if (how === 'net') e._p12netEnt = { x: 0 }; else triggerBlock(); update(1 / 60); update(1 / 60); if (how !== 'parry' && QUIET224.hushed(Engine.cam.x, Engine.cam.y)) bad.push([k, how, 'still hushed']); __run(0.6); e._p12netEnt = null; if (__until(() => __k() === 'lift', 25) < 0) bad.push([k, how, 'never lifted it again', __k()]); }
        return bad; });
      assert.deepEqual(r, []);
    });
    await step('every act he can be in has its name in the lists, and is sent as it is', async () => {
      const r = await Q(() => { __stage(); const bad = []; for (const type of ['tongueless', 'deacon']) { const e = __foe(type, 3, 0), L = QUIET224.LISTS[type]; for (const k of L) { e.m224 = { k, t: 0.1, dur: 1 }; const s = QUIET224.show(e), n = s && (s.mv || s.stand); if (n !== k || L[QUIET224.code(e) - 1] !== k || QUIET224.code(e) > 29) bad.push([type, k, s]); } e.m224 = null; } return { bad, L: QUIET224.LISTS }; });
      assert.deepEqual(r.bad, []); assert.deepEqual(r.L, { tongueless: ['stand', 'sign', 'crouch', 'reap', 'cut', 'limp'], deacon: ['lift', 'up', 'lower', 'offer', 'cover', 'bare', 'stoop'] });
    });
    await step('what a step costs, with four brothers and the Deacon', async () => {
      const r = await Q(() => { const t = (n) => { const a = []; for (let i = 0; i < n; i++) { const p = performance.now(); for (const e of __all) enemyUpdate(e, 1 / 60); a.push(performance.now() - p); update(1 / 60); G.state = 'play'; G.player.hp = 400; } a.sort((x, y) => x - y); return [a[n >> 1], a[Math.floor(n * 0.95)]].map((q) => +q.toFixed(3)); }; const o = {}; __stage(); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s); __foe('deacon', 5, 1); o.field = t(600); __stage({ map: 'deepwoods', x: 8.5, y: 6.5, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('tongueless', f, s); __foe('deacon', 5, 1); o.woods = t(600); o.ents = G.ents.length; return o; });
      console.log('  ms a step [median, 95th]:', JSON.stringify(r)); assert.ok(r.woods[0] < 1, JSON.stringify(r));
    });

    assert.deepEqual(errors, []);
  } catch (e) { failed++; console.log('FAIL (the run) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); if (failed) process.exitCode = 1;
})();
