// test/unended226.test.js — Phase 226: the Unended Office (js/unended226.js): five parts in order, Lyra to keep it from, and an opening after the fifth.
//   PREVIEW_URL=http://127.0.0.1:3936 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/unended226.test.js [part of a name]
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
      // the choir as the story gives it: the door behind you, Lyra in her place, and the office begun
      window.__choir = (o) => {
        o = o || {}; const m = buildMausoleum(); extendMausoleum(m); m.baseCount = m.entities.length; for (const t of m.triggers) if (t.id === 'coda_choir') t.done = true; G.maps.mausoleum = m; Object.assign(G.flags, { part4: true, coda_done: true, lyra_requiem: true, lyra_voice: true, requiem_done: false, coda_fight: false, coda_sung: false, coda_go: false, coda_broke: 0, tombs_rung: true }); G.party = null;
        __stage({ map: 'mausoleum', x: o.x || 19.5, y: o.y || 11.2, dir: o.dir, keep: true }); for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; codaTrigger({ id: 'coda_choir' });
        const e = window.__e = G.ents.find((q) => q.kind === 'enemy' && q.type === 'requiem' && !q.dead); e._tgSeen = true; __said.length = 0; if (o.ex) { e.x = o.ex; e.y = o.ey; } return e;
      };
      // Lyra has got as far as part i (0 to 4), T seconds in
      window.__bar = (i, T) => { G.flags.coda_t = 45 - (i * 9 + (T || 0)); __e.m226 = null; __e.m226m = null; };
      window.__sung = () => { G.flags.coda_t = 0.001; update(1 / 60); };
      window.__L = () => G.ents.find((q) => q.id === 'lyra_dw' && !q.hidden);
      window.__at = (k, u) => __until(() => { const s = FIGHTS225.show(__e); return s && s.mv === k && s.u >= (u || 0); }, 40);
      window.__put = (x, y) => { Engine.cam.x = x; Engine.cam.y = y; G.vel.x = G.vel.y = 0; };
      window.__lost = (fn) => { const h = G.player.hp = G.player.hpMax = 4000; fn(); return h - G.player.hp; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- the order
    await step('while Lyra sings it goes through five parts of nine seconds, always in the same order, and then it waits; Book Two\'s names for the first two', async () => {
      const r = await Q(() => { const e = __choir({ x: 14, y: 3 }); const L = [], T = []; let k0 = null; for (let i = 0; i < 60 * 62; i++) { __put(13, 3); G.player.hp = 400; update(1 / 60); const k = __k(); if (k !== k0) { L.push(k); T.push([k, +(45 - G.flags.coda_t).toFixed(1)]); k0 = k; } } return { L: L.filter((k) => k !== '-'), T, said: __said.slice(), sung: G.flags.coda_sung }; });
      console.log('  ' + JSON.stringify(r.T)); const L = r.L.filter((k) => k !== 'close').join(); assert.ok(/^gone,left,name,lower,rise,lower,rise,cover,wait/.test(L), L); assert.ok(r.sung);
      const by = (k) => r.T.find((q) => q[0] === k)[1]; assert.ok(by('gone') < 9 && by('left') >= 9 && by('left') < 18 && by('name') > 18 && by('name') < 27 && by('lower') > 27 && by('lower') < 36 && by('cover') > 36 && by('cover') < 45, JSON.stringify(r.T));
      assert.ok(said(r, /for the one who is gone/) && said(r, /for the one who is left/) && !r.said.some((t) => /gathering|calling part/i.test(t)), JSON.stringify(r.said));
    });
    await step('it never stands and swings: a minute and a half in its arms, and every loss of health belongs to a part of the office', async () => {
      const r = await Q(() => { const e = __choir({ y: 6 }); const by = {}; let bad = 0; for (let i = 0; i < 5400; i++) { const a = Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x); if (Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) > 1.2) { const x = e.x + Math.cos(a) * 1.1, y = e.y + Math.sin(a) * 1.1; if (!G.map.isBlocked(x | 0, y | 0)) __put(x, y); } G.player.hp = 400; G.player.hpMax = 400; const k = __k(); update(1 / 60); if (G.player.hp < 400) { by[k] = (by[k] || 0) + 1; if (!/^(close|rise|cover)$/.test(k)) bad++; } } return { by, bad, wind: __said.filter((t) => /swings wide/.test(t)).length }; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.bad === 0 && r.wind === 0 && r.by.close >= 2 && r.by.rise >= 1, JSON.stringify(r));
    });
    // ---- the first part
    await step('one: a tell of 1.2 s, then the floor goes for 3 s: somebody who stands still is drawn in and held; one who walks against it, or has a pillar between, is not', async () => {
      const r = await Q(() => {
        const go = (x, y, ex, ey, keys, dir) => { const e = __choir({ x, y, ex, ey, dir }); __bar(0, 0.29); const p0 = [Engine.cam.x, Engine.cam.y]; let first = null; const lost = __lost(() => { for (let i = 0; i < 60 * 6; i++) { G.keys = keys || {}; Engine.cam.dir = Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x); update(1 / 60); if (first == null && __k() === 'gone' && Math.hypot(Engine.cam.x - p0[0], Engine.cam.y - p0[1]) > 0.02) first = +e.m226.t.toFixed(2); } }); G.keys = {}; return { lost, first, moved: +Math.hypot(Engine.cam.x - p0[0], Engine.cam.y - p0[1]).toFixed(2) }; };
        return { still: go(19.5, 9, 19.5, 4.6), walks: go(19.5, 8, 19.5, 4.6, { s: true }), pillar: go(16.5, 10.6, 16.5, 7.4), far: go(26.4, 11.6, 13.4, 2.9) }; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.still.lost >= 18 && r.still.lost <= 26 && r.still.first > 1.15 && r.still.first < 1.3 && r.still.moved > 2, JSON.stringify(r)); assert.ok(r.walks.lost === 0 && r.pillar.lost === 0 && r.pillar.moved < 0.02, JSON.stringify(r)); assert.equal(r.far.lost, 0);
    });
    // ---- the second part
    await step('two: it turns from you to Lyra, and reaches her if you let it, from anywhere in the choir; she is not harmed, and breaks off for four seconds, three times at the most', async () => {
      const r = await Q(() => { const out = []; for (const [ex, ey] of [[19.5, 4.6], [27, 3], [26.5, 11.5], [13, 3], [16.5, 7.6], [23.5, 7], [16.5, 3.6], [24.6, 9.5]]) { const e = __choir({ x: 26.5, y: 7, ex, ey }); __put(ex < 20 ? 26.5 : 13.2, 5.5); __bar(1, 0); const L = __L(), l0 = [L.x, L.y, L.hp]; let t = 0, first = -1, wall = 0, frozen = 0, c = G.flags.coda_t; for (; t < 60 * 30 && G.flags.coda_t > 27; t++) { const was = G.flags.coda_t; update(1 / 60); if (G.flags.coda_t === was) frozen++; if (first < 0 && UNENDED226.holds()) first = t / 60; } out.push({ at: [ex, ey].join(), first: +first.toFixed(2), broke: G.flags.coda_broke, frozen: +(frozen / 60).toFixed(2), took: +(t / 60).toFixed(1), her: L.x === l0[0] && L.y === l0[1] && !L.dead }); } return { out, lost: 400 - G.player.hp, said: __said.slice() }; });
      for (const q of r.out) console.log('  ' + JSON.stringify(q)); for (const q of r.out) assert.ok(q.first > 1 && q.first < 7.5 && q.broke >= 1 && q.broke <= 3 && Math.abs(q.frozen - 4 * q.broke) < 0.15 && q.her, JSON.stringify(q)); assert.ok(said(r, /breaks off/) && r.lost === 0, JSON.stringify(r.said));
    });
    await step('stand in its way and it stops at you: she never breaks off, and you are not harmed; behind it, or beside it, you are in nobody\'s way', async () => {
      const r = await Q(() => { const go = (s) => { const e = __choir({ ex: 21.5, ey: 6 }); __bar(1, 0); const L = __L(); const lost = __lost(() => { for (let i = 0; i < 60 * 8.8; i++) { const a = Math.atan2(L.y - e.y, L.x - e.x) + s; __put(e.x + Math.cos(a) * 0.9, e.y + Math.sin(a) * 0.9); update(1 / 60); } }); return { lost, broke: G.flags.coda_broke, d: +Math.hypot(e.x - L.x, e.y - L.y).toFixed(1), f: Math.abs(normAng(e.m222f - Math.atan2(L.y - e.y, L.x - e.x))) < 0.2 }; }; return { front: go(0), behind: go(Math.PI), beside: go(Math.PI / 2), said: __said.slice() }; });
      console.log('  ' + JSON.stringify([r.front, r.behind, r.beside])); assert.ok(r.front.broke === 0 && r.front.lost === 0 && r.front.d > 6, JSON.stringify(r)); assert.ok(r.behind.broke >= 1 && r.beside.broke >= 1 && r.behind.lost === 0, JSON.stringify(r));
    });
    // ---- the third
    await step('three: a name four times, 1.2 s apart, a stride at each, and then the hands: give ground and they shut on nothing', async () => {
      const r = await Q(() => { const go = (keys, y) => { const e = __choir({ y: y || 8, ex: 19.5, ey: 4.6 }); __bar(2, 0.49); const at = []; let n = -1, x0 = e.y; const lost = __lost(() => { for (let i = 0; i < 60 * 6.5; i++) { G.keys = keys; Engine.cam.dir = Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x); update(1 / 60); const o = e.m226; if (o && o.k === 'name' && o.n !== n) { if (n >= 0) at.push(+(e.y - x0).toFixed(2)); n = o.n; x0 = e.y; } if (o && o.k === 'close' && at.length < 4) at.push(+(e.y - x0).toFixed(2)); } }); G.keys = {}; return { lost, at, said: __said.slice() }; }; return { ground: go({ s: true }, 6.4), stands: go({}, 10) }; });
      console.log('  ' + JSON.stringify([r.ground.lost, r.ground.at, r.stands.lost, r.stands.at])); assert.ok(r.ground.at.length === 4 && r.ground.at.slice(0, 3).every((s) => Math.abs(s - 1.4) < 0.1), JSON.stringify(r)); assert.ok(r.ground.lost === 0 && r.stands.lost >= 18 && r.stands.lost <= 26, JSON.stringify(r));
    });
    await step('one name, sung four times with its count, "which is what the naming is"; the next time round the next of the four on the tombs, from the highest note to the lowest', async () => {
      const r = await Q(() => { const out = []; __choir({ y: 9 }); const hear = () => { const L = []; for (let i = 0; i < 60 * 6; i++) { G.player.hp = 400; update(1 / 60); if (i % 6 === 0 && __k() === 'name') { render(); const x = Engine.ctx, f = x.fillText, g = x.fillRect; const N = new Set(); let on = 0; x.fillText = function (t, X, Y) { if (Y < VIEW_H && /Scribe/.test(t)) N.add(t); return f.apply(this, arguments); }; x.fillRect = function (X, Y, w, h) { if (w === 9 && h === 1.8 && !/rgba/.test(x.fillStyle)) on++; return g.apply(this, arguments); }; try { drawHUD(); } finally { x.fillText = f; x.fillRect = g; } const k = [...N].join('+') + ' ' + on; if (L[L.length - 1] !== k) L.push(k); } } return L; }; for (let v = 0; v < 5; v++) { __bar(2, 0.49); __e.m226m = { c: 0, i: -1, n: 0, v, vo: 0, said: false, sung: false }; out.push(hear()); } return { out, said: __said.slice() }; });
      console.log('  ' + JSON.stringify(r.out)); const W = ['Scribe Lampblack', 'Scribe Sepia', 'Scribe Verdigris', 'Scribe Vermilion', 'Scribe Lampblack']; r.out.forEach((L, i) => assert.deepEqual(L, [1, 2, 3, 4].map((n) => W[i] + ' ' + n))); assert.ok(said(r, /One name, four times, and a stride at each/), JSON.stringify(r.said));
    });
    await step('the next name comes with the next verse', async () => {
      const r = await Q(() => { const e = __choir({ y: 9 }); const a = UNENDED226.nameNow(e); __sung(); const L = []; for (let i = 0; i < 60 * 90; i++) { __put(13.2, 3); G.player.hp = 400; update(1 / 60); if (__k() === 'name' && L[L.length - 1] !== UNENDED226.nameNow(e)) L.push(UNENDED226.nameNow(e)); } return [a, ...L]; });
      assert.deepEqual(r, ['Scribe Lampblack', 'Scribe Sepia', 'Scribe Verdigris']);
    });
    // ---- the fourth
    await step('four: it bows a second, sinks, and comes up where you were when it went down; a step aside is enough, and under the floor there is nothing to hit', async () => {
      const r = await Q(() => { const go = (moves, sung) => { const e = __choir({ x: 21, y: 8, ex: 19.5, ey: 5 }); __bar(3, 0.29); const o = { r0: e.radius }; o.lost = __lost(() => { o.down = __at('lower', UNENDED226.SUNK); if (sung) G.flags.coda_sung = true; e.hp = 170; o.shield = codaShield(e, 10); G.flags.coda_sung = false; o.spot = [e.m226.x, e.m226.y].map((v) => +(v || 0).toFixed(1)); update(1 / 60); o.spot = [e.m226.x, e.m226.y].map((v) => +v.toFixed(2)); o.body = solidAt(e.x + 0.1, e.y + 0.1, null); if (moves) { G.keys = { a: true }; } o.up = __until(() => e.m226 && e.m226.hit, 4); G.keys = {}; o.at = [+e.x.toFixed(2), +e.y.toFixed(2)]; }); o.free = (() => { const x = Engine.cam.x; G.keys = { s: true }; __run(0.8); G.keys = {}; return +Math.hypot(Engine.cam.x - x, Engine.cam.y - e.y).toFixed(2); })(); __run(0.5); o.r = e.radius; return o; }; return { stands: go(false, true), steps: go(true) }; });
      console.log('  ' + JSON.stringify(r)); for (const q of [r.stands, r.steps]) assert.ok(Math.abs(q.down - 1.6) < 0.05 && q.shield === 0 && !q.body && Math.abs(q.at[0] - q.spot[0]) < 0.02 && Math.abs(q.up - 1.25) < 0.05 && q.r === q.r0, JSON.stringify(q)); assert.ok(r.stands.lost >= 14 && r.stands.lost <= 22 && r.stands.free > 1 && r.steps.lost === 0, JSON.stringify(r));
    });
    await step('it comes up on floor it can stand on, wherever in the choir you were, against a wall or a pillar too, and can go on from there', async () => {
      const r = await Q(() => { const bad = []; for (const [x, y] of [[12.3, 2.3], [27.7, 2.3], [12.3, 12.7], [27.7, 12.7], [15.75, 5.5], [17.25, 9.5], [19.5, 2.4], [24.25, 9.2], [14.6, 11.6]]) { const e = __choir({ x, y }); __bar(3, 0.29); __at('rise', 0.5); const r = 0.24, m = G.map, wall = [[-r, -r], [r, -r], [-r, r], [r, r]].some(([a, b]) => m.isBlocked((e.x + a) | 0, (e.y + b) | 0)), d = Math.hypot(e.x - x, e.y - y); __put(19.5, 7); const p = [e.x, e.y]; __bar(0, 5); __run(1.2); const went = Math.hypot(e.x - p[0], e.y - p[1]); if (wall || d > 0.95 || went < 0.4) bad.push([x, y, e.x, e.y, wall, d, went]); } return bad; });
      assert.deepEqual(r, []);
    });
    // ---- the fifth
    await step('five: the lamps dip 1.6 s, the dark comes on, and it reaches everyone four times, but nobody in a corner lamp\'s light or beside Lyra; run for it when they dip and you are there in time', async () => {
      const r = await Q(() => { const go = (x, y) => { __choir({ x, y, ex: 21, ey: 5 }); __bar(4, 0.39); let first = null, n = 0; const lost = __lost(() => { for (let i = 0; i < 60 * 7; i++) { const h = G.player.hp; update(1 / 60); if (G.player.hp < h) { n++; if (first == null) first = +__e.m226.t.toFixed(2); } } }); return { lost, n, first, dark: UNENDED226.dark() }; }, o = { mid: go(19.5, 7), lamp: go(13.6, 3.6), lamp2: go(26.6, 10.6), lyra: go(15.7, 10.6), said: __said.slice() };
        o.run = []; for (const [x, y] of [[19.5, 7], [19.5, 11.5], [21, 3], [18, 7.5]]) { const e = __choir({ x, y, ex: 21.5, ey: 6 }); __bar(4, 0.39); o.run.push(__lost(() => { for (let i = 0; i < 60 * 7; i++) { if (__k() === 'cover') { const c = Engine.cam, Q = UNENDED226.lamps().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; c.dir = Math.atan2(Q.y - c.y, Q.x - c.x); G.keys = Math.hypot(Q.x - c.x, Q.y - c.y) > 1.2 ? { w: true } : {}; } else G.keys = {}; update(1 / 60); } G.keys = {}; })); }
        return o; });
      console.log('  ' + JSON.stringify([r.mid, r.lamp, r.lamp2, r.lyra, r.run])); assert.ok(r.mid.n === 4 && r.mid.lost >= 28 && r.mid.lost <= 44 && Math.abs(r.mid.first - 3.2) < 0.05 && r.mid.dark === 0, JSON.stringify(r.mid)); for (const k of ['lamp', 'lamp2', 'lyra']) assert.equal(r[k].lost, 0, k); assert.ok(r.run.every((v) => v === 0), JSON.stringify(r.run));
    });
    await step('the dark can be seen, and the lamps in it, with motion reduced as well, and it is gone when the part is', async () => {
      const r = await Q(() => { const o = {}, look = () => { const x = Engine.ctx, f = x.fillRect, g = x.createRadialGradient; let a = 0, n = 0; x.fillRect = function (X, Y, W, H) { const m = /rgba\(5, 4, 10, ([\d.]+)/.exec(String(x.fillStyle)); if (m && W >= VW) a = +m[1]; return f.apply(this, arguments); }; x.createRadialGradient = function () { n++; return g.apply(this, arguments); }; try { drawHUD(); } finally { x.fillRect = f; x.createRadialGradient = g; } return [a, n]; }; for (const rm of [false, true]) { const was = GFX.reduceMotion; GFX.reduceMotion = rm; __choir({ x: 19.5, y: 11, ex: 19.5, ey: 5 }); __bar(4, 0.39); render(); const b = look(); __at('cover', 0.6); render(); const d = look(); __until(() => __k() !== 'cover', 5); __run(0.6); o[rm] = [b, d, look()]; GFX.reduceMotion = was; } return o; });
      console.log('  ' + JSON.stringify(r)); for (const k of ['false', 'true']) assert.ok(r[k][0][0] === 0 && r[k][1][0] > 0.6 && r[k][1][1] >= 1 && r[k][2][0] === 0, JSON.stringify(r)); assert.deepEqual(r.false, r.true);
    });
    // ---- the coda, and after
    await step('no blow counts until Lyra has sung the coda; then it stands with its bell bowed for five seconds, and begins again from the first part, a little quicker, and waits again after the fifth', async () => {
      const r = await Q(() => { const e = __choir({ y: 6.4, ex: 19.5, ey: 5 }); const o = {}; __put(19.5, 6.2); e.hp = 170; __swing('sword'); __run(0.6); o.before = e.hp; e.hp -= 23; update(1 / 60); o.falls = e.hp; __put(13.2, 3); __sung(); update(1 / 60); o.k = __k(); e.hp = e.hpMax = 9000; __put(e.x, e.y + 1.1); Engine.cam.dir = -Math.PI / 2; __swing('sword'); __run(0.6); o.after = e.hp; __put(13.2, 3); __R = 0.99; o.wait = +(0.6 + __until(() => __k() !== 'wait', 9)).toFixed(1); const L = []; let t0 = 0; for (let i = 0; i < 60 * 45; i++) { __put(13.2, 3); G.player.hp = 400; update(1 / 60); const k = __k(); if (!L.length || L[L.length - 1][0] !== k) L.push([k, +(i / 60).toFixed(1)]); } o.L = L.filter((q) => q[0] !== '-'); return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.before === 170 && r.falls === 170 && r.k === 'wait' && r.after < 9000 && Math.abs(r.wait - 5) < 0.2, JSON.stringify(r)); assert.ok(/^gone,left,name,(close,)?lower,rise,lower,rise,cover,wait,gone/.test(r.L.map((q) => q[0]).filter((k, i, a) => k !== 'left' || a[i - 1] !== 'left').join()), JSON.stringify(r.L)); const w = r.L.find((q) => q[0] === 'wait'); assert.ok(Math.abs(w[1] - 36) < 0.6 && Math.abs(r.L.filter((q) => q[0] === 'gone')[1][1] - w[1] - 5) < 0.7, JSON.stringify(r.L));
    });
    await step('after the coda its second part is a turned back: nothing is put off, and she comes to no harm', async () => {
      const r = await Q(() => { const e = __choir({ y: 6 }); __sung(); __put(26.5, 5); __until(() => __k() === 'left', 30); const t = __until(() => Math.hypot(e.x - __L().x, e.y - __L().y) < 1.5, 9); __run(0.2); return { t, broke: G.flags.coda_broke, hold: UNENDED226.holds(), said: __said.slice(), lost: 400 - G.player.hp }; });
      assert.ok(r.t > 1 && r.broke === 0 && !r.hold && said(r, /She does not answer it/), JSON.stringify(r));
    });
    // ---- what may go wrong
    await step('staggered, netted, parried, or put to sleep at every act, it is never stuck, the order goes on, and it keeps its body', async () => {
      const r = await Q(() => { const bad = []; const P = { gone: 0, close: 0, left: 1, name: 2, lower: 3, rise: 3, cover: 4 };
        for (const k in P) for (const how of ['stun', 'net', 'fifth', 'idle', 'late']) { const e = __choir({ y: 8 }), r0 = e.radius; __bar(P[k], 0.1); if (k === 'close') __put(19.5, 6); __at(k, how === 'late' ? 0.7 : 0.1); if (how === 'stun' || how === 'late') e.stun = 0.7; else if (how === 'net') e._p12netEnt = { x: 0 }; else if (how === 'fifth') __sing('fifth'); else e.state = 'idle'; __run(0.5); e._p12netEnt = null; e.state = 'chase'; __put(26, 7); const seen = new Set(); for (let i = 0; i < 60 * 58; i++) { G.player.hp = 400; update(1 / 60); seen.add(__k()); } for (const q of ['wait', 'gone', 'left', 'name']) if (!seen.has(q)) bad.push([k, how, 'no ' + q, [...seen].join()]); __until(() => !UNENDED226.under(e) && __k() !== 'rise', 5); __run(0.1); if (e.radius !== r0 || !G.flags.coda_sung) bad.push([k, how, e.radius, G.flags.coda_sung]); }
        return bad; });
      assert.deepEqual(r, []);
    });
    await step('a save in any part takes it up in that part; dying, another map, and its end leave no dark, no hold and nothing on you, and nothing of it is saved', async () => {
      const r = await Q(() => { const o = {}, clean = () => [UNENDED226.holds(), UNENDED226.dark(), G.ents.filter((q) => q.radius < 0).length].join(); __choir({ x: 21, y: 8 }); __bar(3, 0.29); __at('lower', 0.9); const s = snapshotGame(), t = JSON.stringify(s); o.saved = /m226|m222f|-0\.22/.test(t); restoreGame(s); G.state = 'play'; o.load = clean(); __e = G.ents.find((q) => q.type === 'requiem' && !q.dead); o.there = !!__e; __e._tgSeen = true; __until(() => __k() !== '-', 6); o.k = __k();
        __choir({ y: 7 }); __bar(4, 0.39); __at('cover', 0.7); loadMap('tavern'); G.state = 'play'; o.map = clean(); __choir({ ex: 15.5, ey: 9 }); __put(26, 5); __bar(1, 0); __until(() => UNENDED226.holds(), 9); o.held = UNENDED226.holds(); loadMap('tavern'); G.state = 'play'; o.map2 = clean(); const e = __choir({ y: 7 }); __sung(); e.hp = 0; killEnemy(e, false); __run(1); o.end = clean(); o.done = !!G.flags.requiem_done; return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(!r.saved && r.there && /^(lower|cover)$/.test(r.k) && r.held && r.done, JSON.stringify(r)); for (const k of ['load', 'map', 'map2', 'end']) assert.equal(r[k], 'false,0,0', k);
    });
    await step('Kaelen beside you is not struck by a blow it no longer has, and is taken by what takes you', async () => {
      const r = await Q(() => { const o = {}, R = __R; const e = __choir({ y: 8 }); G.party = { id: 'kaelen', order: 'follow', hp: 60, hpById: {}, cd: 0, said: {}, downed: {}, map: 'mausoleum', x: 19.5, y: 6, trail: [], hurtT: 0 }; partySpawn(); __R = 0.3; __bar(0, 5.6); for (let i = 0; i < 60 * 3; i++) update(1 / 60); o.near = 60 - G.party.hp; const q = partyEnt(); G.party.hp = 60; __bar(2, 0.49); __at('close'); q.x = e.x + 0.5; q.y = e.y; __until(() => e.m226 && e.m226.hit, 2); o.close = 60 - G.party.hp; o.shield = (() => { const h = e.hp; partyHit(e, 20, true); return h - e.hp; })(); G.party = null; partyRemoveEnt(); return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.near <= 0 && r.close >= 9 && r.shield === 0, JSON.stringify(r));
    });
    await step('no foe with a fight of its own strikes a companion by the old rule, awake and at it for five seconds; one without still does; and each that ought to harm them does it by its own blow', async () => {
      const r = await Q(() => { const o = { old: {}, own: {} }; const mate = (hp) => { G.flags.part4 = true; G.party = { id: 'kaelen', order: 'follow', hp, hpById: {}, cd: 0, said: {}, downed: {}, map: G.mapId, x: 0, y: 0, trail: [], hurtT: 0 }; partySpawn(); return partyEnt(); };
        // partyTick alone, Kaelen in its arms and you far off, with the die on his side: only the old rule can touch him
        for (const t of ['requiem', 'dirge', 'warden', 'drowned', 'weaver', 'quiet', 'wearer', 'hound', 'outrider']) { const m = G.maps.deepwoods; __stage({ map: 'deepwoods', x: 27.5, y: 40, keep: true }); for (const q of G.ents) if (q.kind === 'enemy') q.dead = q.hidden = true; const q = mate(60), e = hydrate({ kind: 'enemy', type: t, x: 27.5, y: 36 }); e.state = 'chase'; G.ents.push(e); __R = 0.1; for (let i = 0; i < 300; i++) { q.x = e.x + 0.4; q.y = e.y; G.party.hp = Math.min(G.party.hp, 60); e.hp = 999; partyTick(1 / 60); if (!G.party || !G.party.id) break; } o.old[t] = G.party && G.party.id ? Math.round(60 - G.party.hp) : 'down'; e.dead = e.hidden = true; }
        // a Chord-Warden's fork on the spot he stands on, and beside it; a Drowned Hollow's arms where he made the sound
        const fork = (dx) => { __stage({ map: 'deepwoods', x: 27.5, y: 40, keep: true }); for (const q of G.ents) if (q.kind === 'enemy') q.dead = q.hidden = true; const q = mate(60), e = hydrate({ kind: 'enemy', type: 'warden', x: 27.5, y: 36 }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); q.x = 27.5 + dx; q.y = 37.5; e.m225 = { k: 'drive', t: 0.34, dur: 0.35, x: 27.5, y: 37.5 }; enemyUpdate(e, 1 / 30); return Math.round(60 - G.party.hp); }; o.own.warden = [fork(0), fork(1.5)];
        const arms = (dx) => { __stage({ map: 'deepwoods', x: 27.5, y: 40, keep: true }); for (const q of G.ents) if (q.kind === 'enemy') q.dead = q.hidden = true; const q = mate(60), e = hydrate({ kind: 'enemy', type: 'drowned', x: 27.5, y: 36 }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); q.x = 27.5 + dx; q.y = 36.8; e.m225 = { k: 'thrown', t: DROWNED225.B.at - 0.01, dur: 0.7, x: 27.5, y: 36.8 }; enemyUpdate(e, 1 / 30); return Math.round(60 - G.party.hp); }; o.own.drowned = [arms(0), arms(1.8)];
        G.party = null; partyRemoveEnt(); __R = 0.99; return o; });
      console.log('  ' + JSON.stringify(r)); for (const t of ['requiem', 'dirge', 'warden', 'drowned', 'weaver', 'quiet', 'wearer']) assert.equal(r.old[t], 0, t + ' ' + JSON.stringify(r)); for (const t of ['hound', 'outrider']) assert.ok(r.old[t] === 'down' || r.old[t] > 0, t + ' ' + JSON.stringify(r)); assert.ok(r.own.warden[0] >= 6 && r.own.warden[0] <= 12 && r.own.warden[1] === 0 && r.own.drowned[0] >= 3 && r.own.drowned[0] <= 8 && r.own.drowned[1] === 0, JSON.stringify(r));
    });
    await step('every act has its number and its picture\'s name; elsewhere than the choir, with no lamp and no Lyra, it leaves out the two parts that need them', async () => {
      const r = await Q(() => { const L = UNENDED226.LISTS, o = { L: L.join(), codes: L.map((k) => FIGHTS225.code({ def: ENEMIES.requiem, state: 'chase', m226: { k } })), dur: L.every((k) => UNENDED226.DUR[k] > 0) }; __stage(); __foe('requiem', 4, 0); G.flags.coda_fight = G.flags.coda_sung = false; const s = new Set(); for (let i = 0; i < 60 * 60; i++) { G.player.hp = 400; update(1 / 60); s.add(__k()); } o.s = [...s].join(); return o; });
      assert.equal(r.L, 'gone,left,name,lower,rise,cover,wait,close'); assert.deepEqual(r.codes, [1, 2, 3, 4, 5, 6, 7, 8]); assert.ok(r.dur && !/left|cover/.test(r.s) && /gone/.test(r.s) && /wait/.test(r.s), r.s);
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const go = () => { const e = __choir({ y: 8 }); __R = 0.4; const L = []; for (let i = 0; i < 60 * 60; i++) { G.player.hp = 400; G.keys = { w: i % 200 < 40, s: i % 200 > 160 }; if (i % 53 === 0) attack('slash right'); update(1 / 60); if (i % 15 === 0) L.push([e.x.toFixed(4), e.y.toFixed(4), e.hp, __k(), G.player.hp].join()); } G.keys = {}; __R = 0.99; return L.join(';'); }; go(); const a = go(), b = go(), A = a.split(';'), C = b.split(';'), j = A.findIndex((q, i) => q !== C[i]); return [a === b, a.length, j, A[j], C[j]]; });
      assert.ok(r[0] && r[1] > 3000, JSON.stringify(r));
    });
    await step('a step of it, and a frame in the dark, cost next to nothing', async () => {
      const r = await Q(() => { const md = (n, f) => { const a = []; for (let i = 0; i < n; i++) { const s = performance.now(); f(i); a.push(performance.now() - s); } a.sort((x, y) => x - y); return +a[n >> 1].toFixed(3); }, o = {}; __choir({ y: 8 }); const e = __e; e.hidden = true; const go = () => { G.player.hp = 400; update(1 / 60); }; o.without = md(300, go); e.hidden = false; __bar(0, 0); o.with = md(600, go); __bar(4, 0.39); __at('cover', 0.6); render(); o.hudDark = md(60, () => drawHUD()); e.hidden = true; __run(1.5); o.hud = md(60, () => drawHUD()); return o; });
      console.log('  ms: ' + JSON.stringify(r)); assert.ok(r.with - r.without < 0.3 && r.hudDark - r.hud < 3, JSON.stringify(r));
    });

    await step('what it draws over the view lies behind your own hands, under the 3D view too', async () => {
      const b2 = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
      try {
        const p2 = await (await b2.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); await p2.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; }); await p2.goto(URL_); await p2.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
        const hit = (q) => p2.locator(q).first().dispatchEvent('click'); await p2.evaluate(() => { GFX.illustratedScreens = false; }); await hit('#btn-new'); await p2.locator('#cname').fill('Held'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
        for (let i = 0; i < 20 && !(await p2.locator('#c-go').count()); i++) { const c = p2.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await p2.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
        await hit('#c-go'); await hit('#btn-intro-skip'); await p2.waitForFunction(() => G.state === 'play');
        const r = await p2.evaluate(() => { window.requestAnimationFrame = () => 0; PRESETS.apply('cinematic'); R3D.setMode('on'); if (!G.player.weapons.includes('sword')) G.player.weapons.push('sword'); G.player.weapon = G.player.weapons.indexOf('sword'); for (let i = 0; i < 40; i++) { update(1 / 60); render(); } const ctx = Engine.ctx, W = ctx.canvas.width, k = W / VW, H = Math.floor(VIEW_H * k); const cnt = () => { const d = ctx.getImageData(0, 0, W, H).data; let red = 0, right = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const o = (y * W + x) * 4; if (d[o] > 200 && d[o + 1] < 30 && d[o + 2] < 30 && d[o + 3] > 200) { red++; if (y > H * 0.6 && x > W * 0.7) right++; } } return [red / (W * H / 4), right / (W * H * 0.12 / 4)].map((v) => +v.toFixed(3)); }; const paint = (c) => { c.fillStyle = '#ff0000'; c.fillRect(0, 0, VW, VIEW_H); }; ctx.save(); BODY21.under(paint); const a = cnt(); paint(ctx); const b = cnt(); ctx.restore(); const t = []; for (let i = 0; i < 20; i++) { const s = performance.now(); BODY21.under(paint); t.push(performance.now() - s); } t.sort((x, y) => x - y); return { r3d: R3D.active(), under: a, over: b, ms: +t[10].toFixed(2) }; });
        console.log('  ' + JSON.stringify(r)); assert.ok(r.r3d && r.over[0] > 0.99 && r.under[0] > 0.6 && r.under[0] < 0.97 && r.under[1] < 0.75, JSON.stringify(r));
      } finally { await b2.close(); }
    });
    assert.equal(errors.length, 0, errors.slice(0, 3).join(' | ')); console.log('PASS no page errors');
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
