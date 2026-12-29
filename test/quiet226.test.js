// test/quiet226.test.js — Phase 226: a Quiet (js/quiet226.js), which leans and never strikes, and the lantern that can be set down
// (js/lighting.js LANTERN226).
//   PREVIEW_URL=http://127.0.0.1:3938 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/quiet226.test.js [part of a name]
//   BENCH=1 prints the balance table alone; it runs against an older copy of the game too (PREVIEW_URL of main).
// Seams: update(), G.keys, attack(), the U key and the phone's Lantern button, interact(), snapshotGame() / restoreGame() / loadMap(),
// G.player.hp, the foe's place, health and size, msg(), FIGHTS225.show(e). Never starts a server.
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
      // ---- the bench: a fight fought by a stand-in for a player who turns no faster than a thumb does (4 radians a second)
      //   careless  walks up to it, and swings until it is down
      //   careful   the same, but walks out from under it while it hangs over him or leans, and comes back
      //   lantern   sets his lantern down as it comes, and strikes it while it is at that
      //   idle      does nothing for half a minute
      // gives [seconds, 1 if it is down, health lost]
      window.__bout = (kind, n, o) => {
        o = o || {}; const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
        const own = typeof FIGHTS225 !== 'undefined' && FIGHTS225.of({ def: ENEMIES.quiet }), F = __field(); __stage(F); __hold(o.w || 'sword'); const e = __foe('quiet', 4 + rnd() * 2, rnd() * 2 - 1, Object.assign({ state: 'chase', hp: 40 }, o.old ? { hp: 110, _p79h: 'keeper', _tall: 1.45, scale: 1.45 } : {})), c = Engine.cam, p = G.player; if (o.old) e.def = Object.assign({}, e.def, { name: 'The Long Rest', dmg: [7, 13] }); let lost = 0, t = 0; Math.random = rnd; if (kind === 'lantern') UPG.lantern = true;
        for (; t < 60 * (kind === 'idle' ? 30 : 120) && !e.dead; t++) {
          G.keys = {}; p.hp = p.hpMax = 4000; const d = __d(e), a = Math.atan2(e.y - c.y, e.x - c.x), da = normAng(a - c.dir), s = own ? FIGHTS225.show(e) : null, k = s && s.mv;
          if (kind !== 'idle') {
            c.dir += clamp(da, -0.067, 0.067); let go = d > 1.15 && Math.abs(da) < 0.6 ? 'w' : null, hit = d < 1.6 && Math.abs(da) < 0.45;
            if (kind === 'lantern' && own && UPG.lantern && d < 3 && G.state === 'play') { LANTERN226.setDown(); }
            if (kind !== 'careless') { if (e.s200 === 'wind') { go = 's'; hit = false; } const me = !own || !e.m226a || e.m226a.k !== 'light'; if (me && (/^(lean|swell)$/.test(k) || (k === 'settle' && s.u > 0.55))) go = 's'; }
            if (go) G.keys = { [go]: true }; if (hit && G.attack.t <= 0) attack('slash right');
          }
          update(1 / 60); G.state = 'play'; if (p.hp < p.hpMax) lost += p.hpMax - p.hp; for (const q of G.ents) if (q.kind === 'enemy' && q !== e) q.dead = q.hidden = true;
        }
        G.keys = {}; Math.random = R0; return [Math.round(t / 6) / 10, e.dead ? 1 : 0, Math.round(lost)];
      };
      window.__table = (seeds, o) => { const out = {}; for (const k of ['careless', 'careful', 'idle'].concat(window.LANTERN226 ? ['lantern'] : [])) { const L = []; for (let n = 1; n <= seeds; n++) L.push(__bout(k, n, o)); const m = (i) => +(L.reduce((a, q) => a + q[i], 0) / L.length).toFixed(1); out[k] = { s: m(0), down: m(1), hp: m(2), each: L.map((q) => q[2]).join() }; } return out; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    if (process.env.BENCH) {
      for (const [name, o] of [['a Quiet, a sword', {}], ['a Quiet, a mace of bronze', { w: 'bronze' }], ['the Long Rest, a sword', { old: true }], ['the Long Rest, the Old Cantor\'s Staff', { old: true, w: 'p79_staff' }]]) { const r = await Q((o) => { if (o.w === 'bronze') o.w = Object.keys(WEAPONS).find((k) => WEAPONS[k].type === 'bronze' && !WEAPONS[k].twoHanded && !WEAPONS[k].ranged); return Object.assign({ w: o.w || 'sword' }, __table(8, o)); }, o); console.log(name + ' (' + r.w + ')'); for (const k in r) if (k !== 'w') console.log('   ' + k.padEnd(9), JSON.stringify(r[k])); }
      await browser.close(); return;
    }
    await step('the hush-gift: they still go for the child at their own pace and are left alone till they are called off; lamp out, they turn on you; both can die', async () => {
      const r = await Q(() => { const f = G.flags, was = JSON.stringify(f), o = {}; f.part4 = 1; f.gift_quiets = true; for (const k of ['gift_dark', 'wren_taken', 'wren_saved', 'gift_quiets_dead']) delete f[k]; __stage({ map: 'deepwoods', x: 20.5, y: 12.5, keep: true }); const qs = G.ents.filter((e) => e.giftQ); for (const e of G.ents) if (e.kind === 'enemy' && !e.giftQ) { e.dead = e.hidden = true; } for (const q of qs) { q.hidden = false; q.dead = false; q.hp = q.hpMax; q.state = 'passive'; } const w = G.ents.find((e) => e.id === 'wren'); w.hidden = false; const at = qs.map((q) => Math.hypot(q.x - w.x, q.y - w.y)); UPG.lantern = true; __run(3); o.pace = qs.map((q, i) => +((at[i] - Math.hypot(q.x - w.x, q.y - w.y)) / 3).toFixed(2)); o.st = qs.map((q) => q.state); o.k = qs.map((q) => __k(q)); UPG.lantern = false; wildsLampOut(); __run(0.2); o.dark = qs.map((q) => q.state); for (const q of qs) { Engine.cam.x = q.x; Engine.cam.y = q.y + 1; Engine.cam.dir = -Math.PI / 2; q.hp = 2; q.m226 = null; let n = 0; while (!q.dead && n++ < 6) __swing(); } __run(0.1); o.dead = qs.map((q) => q.dead); o.done = !!f.gift_quiets_dead; o.said = __said.slice(); G.flags = JSON.parse(was); return o; });
      console.log('   ', JSON.stringify([r.pace, r.st, r.dark, r.dead])); assert.ok(r.pace.every((v) => v > 0.25 && v < 0.44), JSON.stringify(r)); assert.deepEqual([r.st, r.k, r.dark, r.dead, r.done], [['passive', 'passive'], ['-', '-'], ['chase', 'chase'], [true, true], true]);
    });
    // ---- it leans
    await step('it never strikes: it hangs over you 1.8 s, then takes one a second, and four a second after three', async () => {
      const r = await Q(() => { __stage(); __foe('quiet', 1.0, 0, { state: 'chase' }); const p = G.player, L = []; const t0 = __until(() => __k() === 'settle', 3), t1 = __until(() => __k() === 'lean', 4), h0 = p.hp; for (let i = 0; i < 6; i++) { __run(1); L.push(h0 - p.hp); } return { t0, t1, h0, L, said: __said.slice(), hits: __said.filter((t) => /hits you|blow|swing/i.test(t)) }; });
      console.log('   ', JSON.stringify({ tell: r.t1, lost: r.L })); assert.ok(r.t0 >= 0 && Math.abs(r.t1 - 1.8) < 0.05 && r.h0 === 400, JSON.stringify(r)); assert.deepEqual(r.L.slice(0, 3).map((v, i) => Math.abs(v - (i + 1)) <= 1), [true, true, true]); assert.ok(Math.abs(r.L[5] - 15) <= 1, JSON.stringify(r.L)); assert.deepEqual(r.hits, []); assert.ok(said(r, /like a shawl/) && said(r, /no trouble to stay/), r.said.join('|'));
    });
    await step('walk out from under it and it stops, and it is slower than you; one step is not enough', async () => {
      const r = await Q(() => { __stage(); __foe('quiet', 1.0, 0, { state: 'chase' }); __until(() => __k() === 'lean', 5); __run(1.2); const h = G.player.hp; __walk(['s'], 0.15); __run(1.2); const step1 = h - G.player.hp, still = __k(); __walk(['s'], 1.6); const h2 = G.player.hp, d = __d(), k = __k(); __walk(['s'], 1); const d2 = __d(); return { step1, still, d, k, d2, after: h2 - G.player.hp, said: __said.slice() }; });
      console.log('   ', JSON.stringify([r.step1, r.still, +r.d.toFixed(2), +r.d2.toFixed(2)])); assert.ok(r.still === 'lean' && r.step1 >= 1, JSON.stringify(r)); assert.ok(r.d > 1.8 && r.d2 > r.d + 1 && r.after === 0 && r.k === '-', JSON.stringify(r)); assert.ok(said(r, /step out from under/));
    });
    await step('it settles on nobody who will not stand still, and comes after them', async () => {
      const r = await Q(() => { __stage(); const e = __foe('quiet', 4, 0, { state: 'chase' }); __run(3); const near = __d(); __until(() => __k() === 'settle', 4); __walk(['s'], 1.0); return { near, k: __k(), hp: G.player.hp }; }); assert.ok(r.near < 1.6 && r.k === '-' && r.hp === 400, JSON.stringify(r));
    });
    await step('it can put you down, and it is a Quiet that did it', async () => {
      const r = await Q(() => { __stage(); const d0 = die, src = []; die = (s) => { src.push(s); G.dead = true; }; try { __foe('quiet', 1, 0, { state: 'chase' }); G.player.hp = 3; __run(6); return { src, hp: G.player.hp }; } finally { die = d0; G.dead = false; } }); assert.deepEqual(r.src, ['A Quiet']);
    });
    // ---- iron
    await step('iron while it leans holds it a second and a half and lifts it off you; glass, bronze and bare hands do not', async () => {
      const r = await Q(() => { const o = {}; for (const w of ['sword', 'glass', 'mace', 'hands']) { __stage(); __foe('quiet', 1, 0, { state: 'chase' }); G.player.glassed = w === 'glass'; __until(() => __k() === 'lean', 5); __run(1); __hold(w); const h = __e.hp; __R = 0; attack('chop down'); let i = 0; while (__e.hp >= h - 0.01 && i++ < 60) update(1 / 60); __R = 0.99; const k = __k(), hp = G.player.hp; const t = k === 'pinned' ? __until(() => __k() !== 'pinned', 3) : 0; o[w] = { k, t, lost: hp - G.player.hp, dealt: +(h - __e.hp).toFixed(1), again: __until(() => __k() === 'lean', 4) }; } return { o, said: __said.slice() }; });
      console.log('   ', JSON.stringify(r.o)); assert.equal(r.o.sword.k, 'pinned'); assert.ok(Math.abs(r.o.sword.t - 1.5) < 0.1 && r.o.sword.lost === 0 && r.o.sword.again >= 0.8 && r.o.sword.again < 1.3, JSON.stringify(r.o.sword)); for (const w of ['glass', 'mace', 'hands']) assert.ok(/lean|swell/.test(r.o[w].k), w + ' ' + JSON.stringify(r.o[w]));
    });
    await step('hanging or coming on, most of a blow goes through it, and nothing pushes it', async () => {
      const r = await Q(() => { const o = {}, hit = () => { const h = __e.hp, x = __e.x, y = __e.y; __R = 0; attack('chop down'); let i = 0; while (__e.hp >= h - 0.01 && i++ < 60) update(1 / 60); __R = 0.99; __run(0.3); return [h - __e.hp, Math.hypot(__e.x - x, __e.y - y)]; }; __stage(); __foe('quiet', 1.0, 0, { state: 'chase' }); __until(() => __k() === 'settle', 3); o.smoke = hit(); __until(() => __k() === 'lean', 5); o.down = hit(); o.told = __said.map((t) => (t.match(/lands on .* for ([\d.]+)\./) || [])[1]).filter(Boolean).map(Number); return Object.assign(o, { said: __said.slice() }); });
      console.log('   ', JSON.stringify([r.smoke, r.down])); assert.ok(Math.abs(r.smoke[0] / r.down[0] - 0.35) < 0.1, JSON.stringify(r)); assert.ok(r.smoke[1] < 0.25 && said(r, /like water/)); assert.ok(r.told.length === 2 && Math.abs(r.told[0] - r.smoke[0]) < 1e-6, 'the number told is the number taken ' + JSON.stringify(r));
    });
    await step('it dies of iron, in its own words, and the sound comes back', async () => {
      const r = await Q(() => { __stage(); const e = __foe('quiet', 1, 0, { state: 'chase', hp: 40 }); __run(0.2); const h0 = QUIET226.silent(Engine.cam.x, Engine.cam.y); e.hp = 1; __swing(); __run(0.2); return { dead: e.dead, h0, h1: QUIET226.silent(Engine.cam.x, Engine.cam.y), q: QUIET226.S.quiet, said: __said.slice() }; }); assert.ok(r.dead && r.h0 && !r.h1 && !r.q, JSON.stringify(r)); assert.ok(said(r, /goes slack/) && !said(r, /is destroyed/));
    });
    await step('leaning unhurt it has its health and its size back; its size is its health', async () => {
      const r = await Q(() => { __stage(); const e = __foe('quiet', 1, 0, { state: 'chase', hp: 40 }); __run(1); const s0 = e.scale; e.hp = 10; __run(1.2); const s1 = e.scale; __until(() => __k() === 'swell', 6); const h1 = e.hp; __run(2); return { s0, s1, h1, h2: e.hp, s2: e.scale, max: e.hpMax, said: __said.slice() }; }); console.log('   ', JSON.stringify([r.s0, r.s1, r.s2, r.h1, r.h2])); assert.ok(r.s0 > 0.98 && r.s1 < 0.72 && r.s2 > r.s1 && Math.abs(r.h2 - r.h1 - 6) < 0.5 && said(r, /growing/), JSON.stringify(r));
    });
    // ---- water
    await step('in water that is not a whole map\'s floor, and at the edge of the deep, it shrinks, cannot lean, and is never wasted to nothing', async () => {
      const r = await Q(() => { const o = {}; const find = (id, f) => { const m = G.maps[id]; for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) if (!m.isBlocked(x, y) && f(m, x, y)) { const L = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => !m.isBlocked(x + a, y + b)); if (L) return [x + 0.5, y + 0.5, x + L[0] + 0.5, y + L[1] + 0.5]; } }; const cell = (m, x, y) => m.floorCells[y * m.w + x];
        for (const [n, id, f] of [['wood', 'deepwoods', (m, x, y) => cell(m, x, y) === 1], ['howe', 'p79_howe', (m, x, y) => cell(m, x, y) === 1], ['grove', 'whispergrove', (m, x, y) => cell(m, x, y) === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cell(m, x + a, y + b) === 2)], ['flooded', 'whispergrove', (m, x, y) => cell(m, x, y) === 0 && Math.abs(x - 5) < 2 && Math.abs(y - 38) < 2]]) { const p = find(id, f); if (!p) { o[n] = null; continue; } __stage({ map: id, x: p[2], y: p[3] }); const e = __foe('quiet', 1, 0, { state: 'chase', hp: 40 }); e.x = p[0]; e.y = p[1]; o.st = G.state; G.state = 'play'; __run(0.05); o['st' + n] = [G.state, e.state, e.hidden, e.dead, __d()]; o[n] = [__k(), QUIET226.cold(e)]; if (n === 'wood') { o.pace = 0; const x = e.x, y = e.y; e.def = Object.assign({}, e.def, { speed: 0 }); __run(12); o.hp = e.hp; o.lost = 400 - G.player.hp; o.dead = e.dead; } } return Object.assign(o, { said: __said }); });
      console.log('   ', JSON.stringify([r.st, r.stwood, r.wood, r.howe, r.grove, r.flooded, r.hp])); assert.equal(r.wood[0], 'shrunk'); assert.equal(r.howe[0], 'shrunk'); assert.equal(r.grove[0], 'shrunk'); assert.ok(r.flooded && !r.flooded[1], 'the drowned village is not one great stream'); assert.ok(r.hp >= 1 && r.hp < 1.01 && !r.dead && r.lost === 0, JSON.stringify(r));
    });
    await step('the water does not redden it, a blow does; it shows a pool, and its edge is never quite lost', async () => {
      const r = await Q(() => { __stage({ map: 'deepwoods' }); const m = G.map; let p = null; for (let y = 3; y < m.h - 3 && !p; y++) for (let x = 3; x < m.w - 3; x++) if (m.floorCells[y * m.w + x] === 1 && !m.isBlocked(x, y) && !m.isBlocked(x + 1, y)) { p = [x + 0.5, y + 0.5]; break; }
        Engine.cam.x = p[0] + 1; Engine.cam.y = p[1]; const e = __foe('quiet', 1, 0, { state: 'chase', hp: 40 }); e.x = p[0]; e.y = p[1]; let red = 0; for (let i = 0; i < 180; i++) { update(1 / 60); animCreature(e, 1 / 60, i / 60); red = Math.max(red, e.animHurt || 0); } const lost = 40 - e.hp, mv = e._m203 && e._m203.mv, s = MOVES221.getFrame('quiet', 'shrunk', 0, 0, true);
        e.hp -= 6; animCreature(e, 1 / 60, 3.1); return { red, lost, mv, hit: e.animHurt, rim: !!s.rim, wide: s.w / s.h }; });
      console.log('   ', JSON.stringify(r)); assert.ok(r.red === 0 && r.lost > 4 && r.mv === 'shrunk' && r.hit > 0.5 && r.rim && r.wide > 2, JSON.stringify(r));
    });
    await step('what leaves neither blood nor a body, all of them; and what a Quiet leaves is no dead man\'s gear', async () => {
      const r = await Q(() => { __stage(); const o = { blood: [], body: [] }; for (const t of ['wearer', 'wearer_coda', 'weaver', 'weaverling', 'p94_nineteen', 'quiet', 'requiem', 'dirge']) { const d = ENEMIES[t]; if (LOOK10.classify({ type: t, sprite: d.sprite, def: d }) !== 'none') o.blood.push(t); const b = { kind: 'deco', sprite: d.sprite, corpse: true, x: Engine.cam.x, y: Engine.cam.y - 1 }; G.ents.push(b); if (bodyTarget()) o.body.push(t); G.ents.pop(); }
        const man = { kind: 'deco', sprite: 'marine', corpse: true, x: Engine.cam.x, y: Engine.cam.y - 1 }; G.ents.push(man); o.man = bodyTarget() === man && LOOK10.classify({ type: 'marine', sprite: 'marine', def: ENEMIES.marine }) !== 'none'; G.ents.pop();
        const n = G.ents.length, e = __foe('quiet', 3, 0), k = G.ents.length; __R = 0; dropLoot(e); const it = G.ents[k]; __R = 0.99; return Object.assign(o, { it: it && [it.kind, it.item, it.sprite], pic: !!Engine.sprites.q226_left, said: __said.slice(-1)[0] }); });
      console.log('   ', JSON.stringify(r)); assert.deepEqual([r.blood, r.body, r.man], [[], [], true]); assert.ok(r.it[0] === 'item' && r.it[1] === 'v_fork' && r.it[2] === 'q226_left' && r.pic && /frost/.test(r.said), JSON.stringify(r));
    });
    // ---- the lantern
    await step('U lights it and puts it out as before; held, it is set down, and E takes it up', async () => {
      await Q(() => { __stage(); LANTERN226.S.told = false; }); const lit = () => Q(() => [UPG.lantern, !!LANTERN226.S.down]); const o = [];
      await page.keyboard.press('u'); o.push(await lit()); await page.keyboard.press('u'); o.push(await lit()); await page.keyboard.press('u'); await page.keyboard.down('u'); await page.waitForTimeout(550); o.push(await lit()); await page.keyboard.up('u'); o.push(await lit());
      const at = await Q(() => { const d = LANTERN226.S.down, c = Engine.cam, e = d.e; return { d: Math.hypot(d.x - c.x, d.y - c.y), glow: e.glow, col: e.lightCol, label: e.label, use: e.use, n: G.ents.filter((q) => q.sprite === 'p226_lantern').length, spr: !!Engine.sprites.p226_lantern, said: __said.slice() }; }); await Q(() => interact()); o.push(await lit());
      console.log('   ', JSON.stringify(o), JSON.stringify(at.col)); assert.deepEqual(o, [[true, false], [false, false], [false, true], [false, true], [true, false]]); assert.ok(at.d < 0.7 && at.glow > 0.8 && at.n === 1 && at.spr && at.use, JSON.stringify(at)); assert.ok(said(at, /Hold U to set it down/) && said(at, /burns where it stands/)); assert.equal(await Q(() => G.ents.filter((q) => q.sprite === 'p226_lantern').length), 0);
    });
    await step('on a phone: the Lantern button, tapped, lights it and says how; held, it is set down; and Use takes it up', async () => {
      await page.setViewportSize({ width: 844, height: 390 }); await Q(() => { __stage(); LANTERN226.S.told = false; G.touchMode = true; window.dispatchEvent(new Event('resize')); PHONE131.layout && PHONE131.layout(); update(1 / 60); if (typeof controlsTick === 'function') controlsTick(); }); await page.waitForTimeout(300);
      const press = (ms) => Q((ms) => new Promise((ok) => { const b = document.querySelector('#p131-lamp'), f = (t) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, clientX: 5, clientY: 5 })); f('pointerdown'); setTimeout(() => { f('pointerup'); ok([UPG.lantern, !!LANTERN226.S.down]); }, ms); }), ms), word = () => Q(() => { controlsTick(); return document.querySelector('#p131-lamp-n').textContent; });
      const o = [await press(60), await word(), await press(560), await word()]; await Q(() => interact()); o.push(await Q(() => [UPG.lantern, !!LANTERN226.S.down])); const heard = await Q(() => __said.slice()); console.log('   ', JSON.stringify(o)); await Q(() => { G.touchMode = false; UPG.lantern = false; window.dispatchEvent(new Event('resize')); }); await page.setViewportSize({ width: 1280, height: 800 });
      assert.deepEqual([o[0], o[2], o[4]], [[true, false], [false, true], [true, false]]); assert.ok(heard.some((t) => /Hold the button to set it down/.test(t)), heard.join('|')); assert.deepEqual([o[1], o[3]], ['hold: set down', 'take up']);
    });
    await step('far from it U says where it is; near it, U takes it up; it is never in two places', async () => {
      const r = await Q(() => { __stage(); UPG.lantern = true; LANTERN226.setDown(); LANTERN226.setDown(); const n = G.ents.filter((q) => q.sprite === 'p226_lantern').length; Engine.cam.y += 4; LANTERN226.toggle(); const a = [UPG.lantern, !!LANTERN226.S.down]; Engine.cam.y -= 4; LANTERN226.toggle(); return { n, a, b: [UPG.lantern, !!LANTERN226.S.down], said: __said.slice() }; }); assert.deepEqual([r.n, r.a, r.b], [1, [false, true], [true, false]]); assert.ok(said(r, /where you set it down/));
    });
    await step('it is given back by a door, a load, and a new game, and no save has it on the floor', async () => {
      const r = await Q(() => { const o = {}, has = () => { let n = 0; for (const id in G.maps) n += G.maps[id].entities.filter((q) => q.sprite === 'p226_lantern').length; return n; }, st = () => [UPG.lantern, !!LANTERN226.S.down, has()]; __stage({ keep: true }); UPG.lantern = true; LANTERN226.setDown(); o.down = st(); const snap = JSON.stringify(snapshotGame()); o.saved = /p226_lantern/.test(snap); loadMap('oakhaven'); o.door = st(); o.said = __said.slice(); __stage({ keep: true }); UPG.lantern = true; LANTERN226.setDown(); restoreGame(JSON.parse(snap)); o.load = st(); G.state = 'play'; __stage({ keep: true }); UPG.lantern = true; LANTERN226.setDown(); G.ents.splice(G.ents.indexOf(LANTERN226.S.down.e), 1); __run(0.05); o.lost = st(); return o; });
      console.log('   ', JSON.stringify([r.down, r.door, r.load, r.lost])); assert.deepEqual(r.down, [false, true, 1]); assert.equal(r.saved, false); for (const k of ['door', 'load', 'lost']) assert.deepEqual(r[k], [true, false, 0], k); assert.ok(said(r, /as you went/));
    });
    await step('it is not set down unlit, nor in the water, and before a wall it stands at your feet', async () => {
      const r = await Q(() => { const o = {}; __stage(); o.dark = LANTERN226.setDown(); const m = G.maps.p79_howe; __stage({ map: 'p79_howe', x: 38.5, y: 14.5 }); UPG.lantern = true; o.wet = LANTERN226.setDown(); o.kept = UPG.lantern; __stage({ map: 'p79_howe', x: 22.5, y: 1.35, dir: -Math.PI / 2 }); UPG.lantern = true; o.wall = LANTERN226.setDown(); o.y = LANTERN226.S.down.y; o.free = !G.map.isBlocked(LANTERN226.S.down.x | 0, LANTERN226.S.down.y | 0); return Object.assign(o, { said: __said.slice() }); }); assert.ok(!r.dark && !r.wet && r.kept && r.wall && r.y >= 1 && r.free, JSON.stringify(r));
    });
    await step('a Quiet turns from you to the lantern you set down, drinks it low in eight seconds, and comes back to you; the flame returns', async () => {
      const r = await Q(() => { __stage(); const o = {}; UPG.lantern = true; LANTERN226.setDown(); const e = __foe('quiet', 4, 0, { state: 'idle' }); __run(0.1); o.woke = e.state; __walk(['s'], 1.2); const L = LANTERN226.S.down; o.at = __until(() => __k() === 'lean', 10); o.d = Math.hypot(e.x - L.x, e.y - L.y); o.hp = G.player.hp; o.drink = __until(() => L.low, 12); o.glow = L.e.glow; o.then = e.m226a; o.me = __until(() => e.m226a && e.m226a.k === 'body', 2); __until(() => __k() === 'lean', 12); o.on = [G.player.hp, __d()]; __run(0.1); o.back = __until(() => !L.low, 20); o.said = __said.slice(); return o; });
      console.log('   ', JSON.stringify([r.woke, r.at, r.drink, r.me, r.back, r.glow])); assert.equal(r.woke, 'chase'); assert.ok(r.d < 0.8 && r.hp === 400 && Math.abs(r.drink - 8) < 0.2 && r.glow > 0.3 && r.glow < 0.45 && r.me >= 0 && r.on[1] < 1.6 && r.back >= 0, JSON.stringify(r)); assert.ok(said(r, /drunk your lantern low/));
    });
    await step('set down while it is over you, it draws it off you; put down and walked away from, it holds it there', async () => {
      const r = await Q(() => { __stage(); const e = __foe('quiet', 1, 0, { state: 'chase' }); UPG.lantern = true; __until(() => __k() === 'lean', 5); __run(1); LANTERN226.setDown(); __run(0.5); const k = __k(); __walk(['s'], 3); const h = G.player.hp; __run(2); return { k, lost: h - G.player.hp, d: __d(), a: e.m226a, said: __said.slice() }; }); assert.ok(/turn/.test(r.k) && r.lost === 0 && r.d > 5 && r.a.k === 'light', JSON.stringify(r)); assert.ok(said(r, /toward your lantern/));
    });
    await step('the Lantern-Pole and the Lamp-Stem light your lantern, and it goes to that light as to any', async () => {
      const r = await Q(() => { const o = {}; for (const w of ['p114g_pole', 'p201_lampstem', 'sword']) { __stage(); __hold(w); update(1 / 60); const e = __foe('quiet', 8, 0, { state: 'idle' }); G.noise = 0; e.gaze = -Math.PI / 2; __run(0.1); o[w] = e.state; } return o; }); assert.deepEqual(r, { p114g_pole: 'chase', p201_lampstem: 'chase', sword: 'idle' });
    });
    await step('every sound comes back only with the last of them; and it is told how you died of one', async () => {
      const r = await Q(() => { __stage(); const a = __foe('quiet', 1, 0, { state: 'chase', hp: 40 }), b = __foe('quiet', 3, 2, { state: 'passive', hp: 40 }); __run(0.1); killEnemy(a); const one = __said[__said.length - 1]; killEnemy(b); const two = __said.filter((t) => /goes slack/.test(t)); __stage(); const d = die; G.dead = false; try { die('A Quiet'); } catch (e) { /* the screen */ } const t = document.getElementById('death-text').textContent; hide('#death'); G.dead = false; G.state = 'play'; G.player.hp = 400; return { two, t }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.two.length === 2 && !/every sound/.test(r.two[0]) && /every sound/.test(r.two[1]) && /took the warm first/.test(r.t), JSON.stringify(r));
    });
    // ---- others
    await step('it leaves you for a companion when you hold iron, takes theirs and not by blows; without iron it is you if you are nearer', async () => {
      const r = await Q(() => { const o = {}; for (const w of ['sword', 'mace']) { __stage(); G.flags.part4 = true; __hold(w); const e = __foe('quiet', 1.2, 0, { state: 'chase' }), was = [partyEnt, partyTick]; const him = { kind: 'npc', companion: true, sprite: 'kaelen', x: Engine.cam.x + 2.2, y: Engine.cam.y - 1.5, solid: false, radius: 0.3 }; G.party = { id: 'kaelen', order: 'wait', hp: 60, map: G.mapId, said: {}, downed: {}, hpById: {}, cd: 0, trail: [] }; G.ents.push(him); partyEnt = () => him; partyTick = () => { }; __run(0.6); const who = e.m226a.who; __until(() => __k() === 'lean', 8); __run(2.5); o[w] = [who, G.party.hp, G.player.hp]; o.said = __said.slice(); partyEnt = was[0]; partyTick = was[1]; G.party = null; delete G.flags.part4; } return o; });
      console.log('   ', JSON.stringify([r.sword, r.mace])); assert.ok(r.sword[0] === 'mate' && r.sword[1] < 60 && r.sword[1] > 50 && r.sword[2] === 400, JSON.stringify(r)); assert.ok(r.mace[0] === 'host' && r.mace[1] === 60 && r.mace[2] < 400, JSON.stringify(r));
    });
    await step('the game\'s own blow at a companion is not a Quiet\'s to give', async () => {
      const r = await Q(() => { __stage({ map: 'deepwoods', x: 27.5, y: 36.5 }); G.flags.part4 = true; partyJoin('kaelen'); partyOrder('wait'); const c = partyEnt(); const e = __foe('quiet', 1, 0, { state: 'chase' }); __hold('mace'); e.x = c.x + 0.8; e.y = c.y; Engine.cam.x = c.x + 9; __R = 0.1; const reach = e.def.reach; G.party.hp = 50; QUIET226.S.near = [e]; c.hurtT = 0; partyTick(0.01); const h1 = G.party.hp; const g = __foe('proctor', 1, 0, { state: 'chase' }); g.x = c.x + 0.8; g.y = c.y; c.hurtT = 0; partyTick(0.01); const h2 = G.party.hp; partyDismiss(true); G.party = null; delete G.flags.part4; return { h1, h2, reach: e.def.reach === reach && e.def.own }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.h1 >= 50 && r.h2 < 50 && r.reach === 'quiet', JSON.stringify(r));
    });
    // ---- silence
    await step('nothing sounds within four cells of one, feet and all, and it is not so at five; it says so once', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('quiet', 3.5, 0, { state: 'passive' }); __run(0.2); o.near = [QUIET226.silent(Engine.cam.x, Engine.cam.y), QUIET224.hushed(Engine.cam.x, Engine.cam.y), QUIET226.S.quiet]; o.said = __said.filter((t) => /gone out of the air/.test(t)).length; e.y -= 1.5; __run(0.2); o.far = [QUIET226.silent(Engine.cam.x, Engine.cam.y), QUIET224.hushed(Engine.cam.x, Engine.cam.y), QUIET226.S.quiet]; const h = Audio_.hushNode; o.ctx = !!Audio_.ctx; return o; });
      assert.deepEqual([r.near, r.far, r.said], [[true, true, true], [false, false, false], 1]);
    });
    await step('the world\'s sound goes out beside one and is given back whole, by walking off and by a menu', async () => {
      await page.mouse.click(640, 300); await Q(() => { Audio_.init(); Audio_.resume(); G.state = 'play'; closeModal(); }); const v = () => Q(() => Audio_.hushNode ? +Audio_.hushNode.gain.value.toFixed(2) : null), run = async (ms) => { const n = Math.round(ms / 50); for (let i = 0; i < n; i++) { await Q(() => update(1 / 60)); await page.waitForTimeout(50); } };
      await Q(() => { __stage(); __foe('quiet', 3, 0, { state: 'passive' }); }); await run(700); const a = await v(); await Q(() => { __e.y -= 4; }); await run(400); const b = await v(); await Q(() => { __e.y += 4; }); await run(700); const c = await v(); await Q(() => { G.state = 'panel'; update(1 / 60); }); await page.waitForTimeout(250); const d = await v(); await Q(() => { G.state = 'play'; }); console.log('   ', a, b, c, d); if (a !== null) assert.deepEqual([a, b, c, d], [0, 1, 0, 1]);
    });
    // ---- what must stand
    await step('it goes round a wall and does not stand in one; it does not follow up a ledge it cannot take', async () => {
      const r = await Q(() => { __stage({ map: 'p79_howe', x: 22.5, y: 11.6 }); G.flags.p79_howe_open = 1; const e = __foe('quiet', 0, 0, { state: 'chase' }); e.x = 16.5; e.y = 18.5; e.alertT = 99; let bad = 0, t = 0; for (; t < 60 * 25 && __k() !== 'lean'; t++) { update(1 / 60); e.alertT = 9; if (G.map.isBlocked(e.x | 0, e.y | 0)) bad++; } return { t: t / 60, k: __k(), bad }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.k === 'lean' && r.bad === 0, JSON.stringify(r));
    });
    await step('stun, a net, a map left and a load all end it; and nothing of it is saved', async () => {
      const r = await Q(() => { const o = {}, on = () => { __stage(); __foe('quiet', 1, 0, { state: 'chase' }); __until(() => __k() === 'lean', 5); }; on(); __e.stun = 1; const h = G.player.hp; __run(0.8); o.stun = h - G.player.hp; on(); __e.state = 'idle'; __e.gaze = Math.PI; const e = __e; o.over = QUIET226.under(); on(); const j = JSON.stringify(snapshotGame()); o.save = /m226|scale/.test(j); loadMap('oakhaven'); o.left = [QUIET226.under(), QUIET226.S.quiet]; return o; }); assert.deepEqual([r.stun, r.save, r.left], [0, false, [false, false]]);
    });
    await step('every act has a name for the picture, in the order that is sent; the five bits come back as the same act', async () => {
      const r = await Q(() => { __stage(); const e = __foe('quiet', 1, 0, { state: 'chase' }), L = QUIET226.LISTS, o = []; for (const k of L) { e.m226 = { k: k === 'swell' ? 'lean' : k, grows: k === 'swell', t: 0.1, dur: 1 }; o.push([FIGHTS225.show(e).mv, FIGHTS225.code(e)]); } const F = Object.values(MOVES221.FIGS).find((q) => q.sheet.sprite === 'quiet'); return { L, o, figure: F ? L.filter((k) => !F.MOVES[k]) : null }; }); assert.deepEqual(r.L, ['settle', 'lean', 'pinned', 'turn', 'swell', 'shrunk']); assert.deepEqual(r.o, r.L.map((k, i) => [k, i + 1])); assert.deepEqual(r.figure, [], 'its figure, and a picture for every act');
    });
    await step('the same fight twice is the same fight', async () => { const r = await Q(() => [__bout('careless', 3), __bout('careless', 3), __bout('careful', 5), __bout('careful', 5)].map((q) => q.join())); assert.ok(r[0] === r[1] && r[2] === r[3], r.join(' ')); });
    await step('the balance, in short: the careful lose next to nothing, the idle lose what they did', async () => {
      const r = await Q(() => ({ sword: __table(4, {}), old: __table(4, { old: true }) })); console.log('   ', JSON.stringify(r)); assert.ok(r.sword.careful.hp <= 2 && r.sword.careful.down === 1 && r.sword.idle.hp > 60 && r.sword.idle.hp < 115 && r.old.idle.hp > 130 && r.old.careless.hp >= 6 && r.old.careful.hp <= 4 && r.old.careless.s >= 5.5, JSON.stringify(r)); });
    await step('what it costs', async () => {
      const r = await Q(() => { const o = {}; for (const n of [0, 4]) { __stage(); for (let i = 0; i < n; i++) __foe('quiet', 2 + i * 0.5, i - 1.5, { state: 'chase' }); const a = []; for (let i = 0; i < 400; i++) { const p = performance.now(); update(1 / 60); a.push(performance.now() - p); G.player.hp = 400; } a.sort((x, y) => x - y); o[n] = +a[200].toFixed(3); } return o; }); console.log('    ms an update, with none and with four:', JSON.stringify(r)); assert.ok(r[4] - r[0] < 1.5, JSON.stringify(r)); });
    await step('no page errors, and nothing said by the module to the console', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL (stopped) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exitCode = failed ? 1 : 0;
})();
