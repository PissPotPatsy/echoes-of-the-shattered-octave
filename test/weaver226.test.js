// test/weaver226.test.js — Phase 226: the Phantom Weaver (js/weaver226.js): the thread, and how you get out of it.
//   PREVIEW_URL=http://127.0.0.1:3936 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/weaver226.test.js [part of a name]
// Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3936') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/unended226:|weaver226:|office221:|moves221:|figs22/.test(m.text())) errors.push(m.text()); });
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
      window.__k = (e) => { e = e || __e; const s = FIGHTS225.show(e); return e.stun > 0 ? 'stun' : !s ? '-' : s.mv || s.walk || s.stand; };
      // step until fn() is true (or `max` seconds); returns the seconds, or -1
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      // the acts gone through in `s` seconds, each with how long it lasted
      window.__acts = (s, e) => { const L = []; for (let i = 0; i < Math.round(s * 60); i++) { update(1 / 60); const k = __k(e); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return L.map(([k, n]) => [k, +(n / 60).toFixed(2)]); };
      window.__swing = (w) => { if (w) __hold(w); __R = 0; G.attack.t = 0; attack('chop down'); };
      window.__sing = (id) => { G.song.t = 0; G.attack.t = 0; castSong(id); };

      // the loom chamber as it is, with the Weaver awake at its loom, and nobody else
      window.__room = (o) => {
        o = o || {}; const m = buildCatacombs(); m.baseCount = m.entities.length; for (const t of m.triggers) t.done = true; G.maps.catacombs = m; G.flags.weaver_dead = false; G.flags.weaver226 = 0;
        __stage({ map: 'catacombs', x: o.x || 29.6, y: o.y || 15, dir: o.dir == null ? 0 : o.dir, keep: true }); for (const e of G.ents) if (e.kind === 'enemy' && e.type !== 'weaver') e.dead = e.hidden = true;
        const e = window.__e = G.ents.find((q) => q.type === 'weaver'); if (o.ex) { e.x = o.ex; e.y = o.ey; } e.hp = e.hpMax = o.hp || 1000; wgTrigger({ id: 'weaver_room' }); e._tgSeen = true; __said.length = 0; return e;
      };
      window.__tied = () => WEAVER226.tied(__e, false);
      window.__put = (x, y) => { Engine.cam.x = x; Engine.cam.y = y; G.vel.x = G.vel.y = 0; };
      window.__look = () => { Engine.cam.dir = Math.atan2(__e.y - Engine.cam.y, __e.x - Engine.cam.x); };
      window.__lone = () => { for (const q of G.ents) if (q.kind === 'enemy' && q !== __e) q.dead = q.hidden = true; };
      window.__at = (k) => __until(() => { __lone(); return __k() === k; }, 30);
      window.__hit = (w) => { const e = __e, h = e.hp, p = G.player.hp; __look(); __swing(w || 'sword'); __run(0.5); __R = 0.99; return [h - e.hp, p - G.player.hp]; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    await step('it draws a thread for 1.4 s and ties it to you; half of every blow it takes is yours, and none of it when the thread is gone', async () => {
      const r = await Q(() => { const e = __room({ x: 29.9 }); const o = {}; o.first = __until(() => __k() === 'draw', 6); o.tell = __until(() => __k() !== 'draw', 4); o.free = (() => { __room({ x: 29.9 }); __at('draw'); return __hit(); })(); __room({ x: 29.9 }); __until(__tied, 6); __run(0.3); o.maul = __hit('maul'); o.sword = __hit('sword'); o.other = (() => { const p = G.player.hp; __e.hp -= 20; __run(0.05); return p - G.player.hp; })(); o.said = __said.slice(); return o; });
      console.log('  ' + JSON.stringify([r.first, r.tell, r.free, r.maul, r.sword, r.other])); assert.ok(r.first < 0.6 && Math.abs(r.tell - 1.4) < 0.04, JSON.stringify(r)); assert.ok(r.free[0] > 0 && r.free[1] === 0, JSON.stringify(r)); for (const [a, b] of [r.maul, r.sword]) assert.ok(a > 0 && b === Math.max(1, Math.round(a / 2)), JSON.stringify(r)); assert.equal(r.other, 10); assert.ok(said(r, /half of every blow it takes is yours/) && said(r, /comes back to you down the thread/), JSON.stringify(r.said));
    });
    await step('your own blow never puts you down: it leaves you at 1, and at 1 it takes nothing', async () => {
      const r = await Q(() => { __room({ x: 29.9 }); __until(__tied, 6); G.player.hp = 9; __e.hp -= 60; __run(0.1); const a = G.player.hp; __e.hp -= 60; __run(0.1); return [a, G.player.hp, G.dead]; });
      assert.deepEqual(r, [1, 1, false]);
    });
    await step('back away at a walk and it goes, wherever in its room you were tied, facing it all the while: at 4.5, or held out past 2 for a second and a half; webbed too; then it gropes with empty hands for 2.4 s', async () => {
      const r = await Q(() => { const out = []; let snaps = 0; for (const [ex, ey] of [[31, 15], [31, 9], [31, 21.5], [29, 12.8], [34, 18]]) for (let i = 0; i < 6; i++) for (const web of [0, 1]) { const a = i * Math.PI / 3 + 0.2, x = ex + Math.cos(a) * 1.2, y = ey + Math.sin(a) * 1.2; __room({ x: 29.6, y: 15 }); if (solidAt(x, y, null) || !los(x, y, ex, ey)) continue; const e = __room({ x, y, ex, ey }); __until(__tied, 6); let far = 0, t = 0; for (; t < 60 * 20 && __tied(); t++) { __look(); G.keys = { s: true }; if (web) G.webT = 1; far = Math.max(far, __d()); __lone(); update(1 / 60); } G.keys = {}; G.webT = 0; update(1 / 60); snaps += __said.some((t) => /snaps/.test(t)) ? 1 : 0; const g = __k(), n = i ? 2.4 : __until(() => __k() !== 'grope', 5); out.push({ from: [x.toFixed(1), y.toFixed(1), ex, ey].join(), web, t: +(t / 60).toFixed(1), far: +far.toFixed(2), g, n: +n.toFixed(2) }); } return { out, snaps }; });
      const T = r.out.map((q) => q.t); console.log('  ' + r.out.length + ' places, ' + Math.min(...T) + ' to ' + Math.max(...T) + ' s; the furthest ' + Math.max(...r.out.map((q) => q.far))); const bad = r.out.filter((q) => !(q.t < 6 && q.far <= 4.6 && q.g === 'grope' && Math.abs(q.n - 2.4) < 0.1)); assert.ok(r.out.length >= 30 && !bad.length, JSON.stringify(bad)); assert.equal(r.snaps, r.out.length);
    });
    await step('nearer than that it holds for as long as you like', async () => {
      const r = await Q(() => { const e = __room({ x: 29.9 }); __until(__tied, 6); for (let i = 0; i < 60 * 12; i++) { __put(e.x, e.y + 1.8); __lone(); update(1 / 60); } return __tied(); }); assert.ok(r);
    });
    await step('the opening is long enough: from where it snapped, walk back and strike twice before it has another on you', async () => {
      const r = await Q(() => { const e = __room({ x: 31.5, y: 13, ex: 31.5, ey: 12 }); __until(__tied, 6); __look(); G.keys = { s: true }; __until(() => { __lone(); return !__tied(); }, 8); G.keys = { w: true }; const h = e.hp; let n = 0, t = 0; for (; t < 60 * 8 && !__tied(); t++) { __look(); __lone(); if (__d() < 1.3) G.keys = {}; if (__d() < 1.5 && G.attack.t <= 0) { attack('thrust'); n++; } __R = 0; update(1 / 60); } __R = 0.99; G.keys = {}; return { t: +(t / 60).toFixed(1), dealt: h - e.hp, n }; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.n >= 3 && r.dealt > 6, JSON.stringify(r));
    });
    await step('its bare hands find only who goes on standing against it for 1.2 s; step off within that and they do not; it has no other blow, and its thread does not slow you', async () => {
      const r = await Q(() => { const go = (f) => { const e = __room({ x: 29.9 }); __until(__tied, 6); e.m226m.host = false; e.m226 = null; e.m226m.snapped = true; update(1 / 60); let lost = 0, at = null, n = 0; for (let i = 0; i < 60 * 2.3; i++) { const near = f(i / 60), a = Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x); __put(e.x + Math.cos(a) * (near ? 1.05 : 1.9), e.y + Math.sin(a) * (near ? 1.05 : 1.9)); __lone(); const h = G.player.hp; update(1 / 60); if (G.player.hp < h) { lost += h - G.player.hp; at = i / 60; n++; } } return { lost, at, n }; }; const o = { stands: go(() => true), steps: go((t) => t % 1.3 < 1.0) }; const e = __room({ x: 29.9 }); let bad = 0; G.webT = 0; for (let i = 0; i < 60 * 40; i++) { __lone(); __put(e.x - 0.95 > 28.3 ? e.x - 0.95 : e.x + 0.95, e.y); const h = G.player.hp; update(1 / 60); if (G.player.hp < h) bad++; G.player.hp = 400; } o.arms = bad; o.web = G.webT; return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.stands.n === 1 && r.stands.lost >= 7 && r.stands.lost <= 14 && Math.abs(r.stands.at - 1.2) < 0.1, JSON.stringify(r)); assert.ok(r.steps.lost === 0 && r.arms === 0 && r.web === 0, JSON.stringify(r));
    });
    await step('a blade does not cut the thread, and it says so once', async () => {
      const r = await Q(() => { const e = __room({ x: 29.9 }); __until(__tied, 6); __put(29.4, 16); update(1 / 60); const o = {}; for (let i = 0; i < 3; i++) { __look(); __swing('sword'); __run(1); __put(29.4, 16); } o.tied = __tied(); o.n = __said.filter((t) => /goes through the thread/.test(t)).length; __room({ x: 29.9 }); __until(__tied, 6); __put(29.4, 16); __swing('maul'); __run(0.5); o.maul = __said.filter((t) => /goes through the thread/.test(t)).length; return o; });
      assert.ok(r.tied && r.n === 1 && r.maul === 0, JSON.stringify(r));
    });
    await step('it reads you in while it has you: a name out of your Ledger and then your own, on the screen, as letters only; with an empty Ledger, your own', async () => {
      const r = await Q(() => { const L0 = G.ledger, N0 = G.player.name; const go = (ledger, name) => { G.ledger = ledger; G.player.name = name; __room({ x: 29.9 }); __until(__tied, 6); const L = [], els = document.querySelectorAll('*').length; for (let i = 0; i < 60 * 18; i++) { __lone(); update(1 / 60); if (__k() === 'read' && __e.m226.t > 0.4 && __e.m226.t < 0.43) { render(); const x = Engine.ctx, f = x.fillText; const S = []; x.fillText = function (t, X, Y) { if (Y < VIEW_H) S.push([String(t), X - x.measureText(String(t)).width / 2, X + x.measureText(String(t)).width / 2]); return f.apply(this, arguments); }; try { drawHUD(); } finally { x.fillText = f; } const q = S.filter((s) => s[0] === WEAVER226.nameNow(__e)); if (q.length) L.push([q[0][0], q[0][1] > 0 && q[0][2] < VW]); } } return { L, bad: !!document.querySelector('#x226') }; }; const o = { two: go([{ name: 'Nan Fell' }, { name: 'Tam Ashby' }], 'Held'), none: go([], 'Held'), mark: go([{ name: '<img id="x226" src=x onerror=1>' }, null, {}], 'W'.repeat(40)) }; G.ledger = L0; G.player.name = N0; return o; });
      console.log('  ' + JSON.stringify(r)); assert.deepEqual(r.two.L.slice(0, 4).map((q) => q[0]), ['Nan Fell', 'Held', 'Tam Ashby', 'Held']); assert.ok(r.none.L.length >= 3 && r.none.L.every((q) => q[0] === 'Held'), JSON.stringify(r.none)); assert.ok(!r.mark.bad && r.mark.L.length >= 2 && [...r.two.L, ...r.mark.L].every((q) => q[1]), JSON.stringify(r.mark));
    });
    await step('it lets a weaverling run every eleven seconds, four at the most, and speaks in all its voices', async () => {
      const r = await Q(() => { __room({ x: 29.9 }); const at = [], R0 = Math.random; let n = 0, sd = 77; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60 * 70; i++) { G.player.hp = 400; update(1 / 60); const k = G.ents.filter((q) => q.type === 'weaverling' && !q.dead && !q.hidden).length; if (k > n) at.push(+(i / 60).toFixed(1)); n = k; } Math.random = R0; return { at, n, voices: new Set(__said.filter((t) => /^The Weaver speaks/.test(t))).size, shakes: __said.filter((t) => /pulls a thread out of its shroud/.test(t)).length }; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.n === 4 && r.at.length === 4 && r.at[0] < 9 && r.voices === 6 && r.shakes === 4, JSON.stringify(r));
    });
    await step('its young comes out of its shroud, down to the floor beside it, and not from the ceiling; it is harmless until it stands there, and another foe\'s still comes as it did', async () => {
      const r = await Q(() => { const e = __room({ x: 29.9 }); const R0 = Math.random; let sd = 5; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const w = () => G.ents.find((q) => q.type === 'weaverling' && !q.dead && !q.hidden); __until(w, 12); const q = w(); update(1 / 60); const o = { style: q._tg && q._tg.style, d0: Math.hypot(q.x - e.x, q.y - e.y) }; __run(0.45); o.d1 = Math.hypot(q.x - e.x, q.y - e.y); o.solid = q.solid; o.save = (() => { const s = snapshotGame().maps.catacombs; return /_outOf|_tg/.test(JSON.stringify(s)); })(); __until(() => !q._tg, 3); o.d2 = Math.hypot(q.x - e.x, q.y - e.y); o.free = !solidAt(q.x, q.y, q); o.solid2 = q.solid; const z = hydrate({ kind: 'enemy', type: 'weaverling', x: 31, y: 19.5 }); z.state = 'chase'; G.ents.push(z); update(1 / 60); o.other = z._tg && z._tg.style; Math.random = R0; return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.style === 'out' && r.d0 < 0.1 && r.d1 > r.d0 && r.d2 > 0.9 && r.solid === false && r.solid2 && r.free && !r.save && r.other === 'ceiling', JSON.stringify(r));
    });
    await step('its end is seen: what is said of the fall is said at once, and the lines that can wait, and the banner, come two seconds after', async () => {
      const r = await Q(() => { const e = __room({ x: 29.9 }); G.player.level = 3; G.player.xp = 300; const at = [], T = { t: -1 }, box = document.querySelector('#msgs'); const seen = new Set([...box.children]); const look = () => { for (const n of box.children) if (!seen.has(n)) { seen.add(n); at.push([+T.t.toFixed(2), n.textContent.slice(0, 44)]); } }; T.t = 0; e.hp = 0; killEnemy(e, false); look(); for (let i = 0; i < 60 * 3; i++) { T.t = (i + 1) / 60; update(1 / 60); look(); } const o = { at, falling: FIGHTS225.falling() }; const h = __room({ x: 29.9 }); G.player.level = 3; G.player.xp = 300; killEnemy(h, false); const n = box.children.length; loadMap('tavern'); G.state = 'play'; o.map = [...box.children].some((q) => /You have learned enough/.test(q.textContent)); return o; });
      console.log('  ' + JSON.stringify(r)); const wait = r.at.filter((q) => /learned enough|grown quiet|logbook|^Level/.test(q[1])), now = r.at.filter((q) => /comes apart/.test(q[1])); assert.ok(now.length === 1 && now[0][0] === 0 && wait.length >= 1 && wait.every((q) => q[0] >= 1.95 && q[0] <= 2.1) && !r.falling && r.map, JSON.stringify(r));
    });
    await step('out of reach or out of its sight as it ties, nobody is on the end of it, and its hands are as empty', async () => {
      const r = await Q(() => { const go = (x, y) => { __room({ x: 29.9 }); __at('tie'); __put(x, y); __lone(); __run(0.55); return [__tied(), __k()]; }; return { far: go(31, 21.4), wall: go(26, 12.2), near: go(29.2, 16) }; });
      assert.ok(!r.far[0] && r.far[1] === 'grope' && !r.wall[0] && r.near[0], JSON.stringify(r));
    });
    await step('every way off the thread: its death, your death, another map, a save loaded; and nothing of it is saved', async () => {
      const r = await Q(() => { const o = {}, tie = () => { const e = __room({ x: 29.9 }); __until(__tied, 6); return e; }; let e = tie(); const s = snapshotGame(); o.saved = /m226|m222f/.test(JSON.stringify(s)); loadMap('tavern'); G.state = 'play'; __run(0.1); o.map = [!!WEAVER226.mine(), tied2()]; e = tie(); restoreGame(s); G.state = 'play'; o.load = !!WEAVER226.mine(); e = tie(); const h = G.player.hp; killEnemy(e, false); __run(0.1); o.dead = [!!WEAVER226.mine(), h - G.player.hp]; e = tie(); G.player.hp = 1; damagePlayer(9, 'a test'); update(1 / 60); o.you = [G.dead, __tied()]; G.dead = false; G.state = 'play'; document.querySelector('#death').classList.remove('on'); function tied2() { return G.maps.catacombs.entities.some((q) => q.m226m); } return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(!r.saved && !r.map[0] && !r.map[1] && !r.load && !r.dead[0] && r.dead[1] <= 0 && r.you[0] && !r.you[1], JSON.stringify(r));
    });
    await step('staggered, netted, sung to or put to sleep at every act, it is never stuck, and the thread still has only its own ways off', async () => {
      const r = await Q(() => { const bad = []; for (const k of ['draw', 'tie', 'read', 'shake', 'grope']) for (const how of ['stun', 'net', 'fifth', 'idle']) { const e = __room({ x: 29.9 }); if (k === 'grope') { __until(__tied, 6); e.m226m.host = false; e.m226m.snapped = true; } __until(() => __k() === k, 30); const t0 = __tied(); if (how === 'stun') e.stun = 0.6; else if (how === 'net') e._p12netEnt = { x: 0 }; else if (how === 'fifth') __sing('fifth'); else e.state = 'idle'; __run(0.3); if (__tied() !== t0 && k !== 'tie') bad.push([k, how, 'thread', t0]); e._p12netEnt = null; e.state = 'chase'; const s = new Set(); for (let i = 0; i < 60 * 22; i++) { G.player.hp = 400; __lone(); update(1 / 60); s.add(__k()); if (i === 500) { __put(31, 8.6); e.x = 31; e.y = 14.6; } } for (const q of ['read', 'shake', 'grope', 'draw']) if (!s.has(q)) bad.push([k, how, 'no ' + q, [...s].join()]); } return bad; });
      assert.deepEqual(r, []);
    });
    await step('every act has its number and its picture\'s name; tied, it walks; the same fight twice is the same fight, and a mod\'s copy fights as it does', async () => {
      const r = await Q(() => { const L = WEAVER226.LISTS, o = { L: L.join(), codes: L.map((k) => FIGHTS225.code({ def: ENEMIES.weaver, state: 'chase', m226: { k } })), dur: L.every((k) => WEAVER226.DUR[k] > 0) }; const go = () => { const e = __room({ x: 29.9 }); __R = 0.4; const A = []; for (let i = 0; i < 60 * 40; i++) { G.player.hp = Math.max(G.player.hp, 200); G.keys = { w: i % 300 < 60, s: i % 300 > 170 }; __look(); if (i % 53 === 0) attack('slash right'); update(1 / 60); if (i % 15 === 0) A.push([e.x.toFixed(4), e.y.toFixed(4), e.hp, __k(), G.player.hp].join()); } G.keys = {}; __R = 0.99; return A.join(';'); }; go(); const a = go(), b = go(); o.same = a === b; o.len = a.length; o.walk = /walk/.test(a); ENEMIES.p226mod = Object.assign({}, ENEMIES.weaver, { name: 'Spinner', modded: true }); __stage(); __foe('p226mod', 2, 0); o.mod = __until(() => WEAVER226.tied(__e, false), 9); delete ENEMIES.p226mod; return o; });
      assert.equal(r.L, 'draw,tie,read,shake,grope'); assert.deepEqual(r.codes, [1, 2, 3, 4, 5]); assert.ok(r.dur && r.same && r.len > 2000 && r.walk && r.mod > 1, JSON.stringify(r));
    });
    await step('the thread is drawn while it holds, in either view and with motion reduced, and is whiter as it is about to go; when it snaps it is gone', async () => {
      const r = await Q(() => { const look = () => { render(); const x = Engine.ctx, f = x.stroke; const C = {}; x.stroke = function () { C[x.strokeStyle] = (C[x.strokeStyle] || 0) + 1; return f.apply(this, arguments); }; try { drawHUD(); } finally { x.stroke = f; } return Object.keys(C).filter((k) => /^#(bd97ee|f6e6ff|1d1130)$/.test(k)).sort().join(); }; const o = {}; for (const rm of [false, true]) { const was = GFX.reduceMotion; GFX.reduceMotion = rm; __room({ x: 29.9 }); __look(); const a = look(); __until(__tied, 6); __look(); const b = look(); __e.x = 31; __e.y = 15; __put(31, 18.9); __run(0.02); __look(); const c = look(); __put(31, 20.4); __run(0.05); __look(); o[rm] = [a, b, c, look()]; GFX.reduceMotion = was; } return o; });
      console.log('  ' + JSON.stringify(r)); for (const k of ['false', 'true']) assert.deepEqual(r[k], ['', '#1d1130,#bd97ee', '#1d1130,#f6e6ff', '']);
    });
    await step('its death is the story\'s as it was, and a step of it costs next to nothing', async () => {
      const r = await Q(() => { const o = {}, md = (n, f) => { const a = []; for (let i = 0; i < n; i++) { const s = performance.now(); f(i); a.push(performance.now() - s); } a.sort((x, y) => x - y); return +a[n >> 1].toFixed(3); }; const e = __room({ x: 29.9 }); e.hidden = true; const go = () => { __lone(); G.player.hp = 400; update(1 / 60); }; o.without = md(300, go); e.hidden = false; __until(__tied, 6); o.with = md(500, go); __look(); render(); o.hud = md(60, () => drawHUD()); e.hidden = true; o.bare = md(60, () => drawHUD()); e.hidden = false; killEnemy(e, false); o.dead = !!G.flags.weaver_dead; o.said = __said.slice(-3); return o; });
      console.log('  ms: ' + JSON.stringify(r)); assert.ok(r.dead && r.said.some((t) => /comes apart thread by thread/.test(t)) && r.with - r.without < 0.3 && r.hud - r.bare < 1.5, JSON.stringify(r));
    });

    assert.equal(errors.length, 0, errors.slice(0, 3).join(' | ')); console.log('PASS no page errors');
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
