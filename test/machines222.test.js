// test/machines222.test.js — Phase 222: the Steam Golem and the Aegis Sentinel, each with a fight of its own (js/machines222.js,
// js/figs222.js), and the five new paintings (tools/art/foes221).
//   PREVIEW_URL=http://127.0.0.1:3922 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/machines222.test.js
// Seams: update() (the game's own step), attack() / castSong() / triggerBlock() (what a player does), G.player.hp, the foe's hp
// and place, msg() (what is said), MACHINES222.show(e) (what the picture is asked for), the sync19 tuple. Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3922') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/machines222:|office221:|moves221:|figs222/.test(m.text())) errors.push(m.text()); });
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
      window.__said = []; const _m = msg; window.__cls = []; msg = function (t, c) { __said.push(String(t)); __cls.push(c); return _m.apply(this, arguments); };
      window.__bells = 0; const _b = Audio_.sfx.bellDie; Audio_.sfx.bellDie = function () { __bells++; return _b.apply(this, arguments); };
      window.__R = 0.99; Math.random = () => __R;                          // 0.99: no blow is slipped; 0: every swing of yours lands
      // a foe `d` paces north of you in an open field, already after you
      window.__put = (type, d, o) => {
        loadMap('clearing', { x: 12.5, y: 20.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; if (!p.weapons.includes('sword')) p.weapons.push('sword'); if (!p.weapons.includes('mace')) p.weapons.push('mace'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0;
        const e = hydrate(Object.assign({ kind: 'enemy', type, x: 12.5, y: 20.5 - (d || 1) }, o || {})); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 1000; e._m222in = true; e.m222f = o && o.f != null ? o.f : Math.PI / 2; G.ents.push(e); __said.length = __cls.length = 0; __bells = 0; window.__e = e; return e;
      };
      window.__k = () => (__e.m222 ? __e.m222.k : __e.stun > 0 ? 'stun' : '-');
      // step until fn() is true (or `max` seconds); returns the seconds, or -1; the acts passed through go to __path
      window.__until = (fn, max) => { window.__path = []; for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); const k = __k(); if (__path[__path.length - 1] !== k) __path.push(k); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__swing = () => { __R = 0; attack('chop down'); };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));


    // ---- the Steam Golem
    await step('the Golem turns slowly: from behind it cannot strike you until it has come round, and it walks only the way it faces', async () => {
      const r = await Q(() => { const o = {}; const e = __put('golem', 1.5, { f: -Math.PI / 2 }); const x = e.x, y = e.y; __run(0.5); o.moved = Math.hypot(e.x - x, e.y - y); o.k = __k(); o.wind = __until(() => __k() === 'wind', 6); return o; });
      assert.ok(r.moved < 0.05 && r.k === '-', JSON.stringify(r)); assert.ok(r.wind > 0.8, 'it had to turn first: ' + JSON.stringify(r));
    });
    await step('its swing is drawn back for over a second; caught, you are thrown eight feet; walked round, it finds nothing', async () => {
      const r = await Q(() => { const o = {}; let e = __put('golem', 1.5); o.wind = __until(() => __k() === 'wind', 3); o.swing = __until(() => __k() === 'swing', 3); const h = G.player.hp, x = Engine.cam.x, y = Engine.cam.y; o.hit = __until(() => G.player.hp < h, 1); o.lost = h - G.player.hp; __run(0.8); o.thrown = Math.hypot(Engine.cam.x - x, Engine.cam.y - y); o.said = __said.slice();
        e = __put('golem', 1.5); __until(() => __k() === 'wind', 3); __run(0.85); Engine.cam.x = e.x; Engine.cam.y = e.y - 1.2; const h2 = G.player.hp; __until(() => __k() === 'back', 3); o.round = h2 - G.player.hp; return o; });
      assert.ok(r.swing > 1 && r.hit >= 0 && r.lost >= 6, JSON.stringify(r)); assert.ok(r.thrown > 2 && r.thrown < 3.2, 'thrown ' + r.thrown); assert.ok(said(r, /throws you/)); assert.equal(r.round, 0);
    });
    await step('parried, the swing moves you all the same, and does not stagger a haulage machine', async () => {
      const r = await Q(() => { const e = __put('golem', 1.5); __until(() => __k() === 'swing', 4); const y = Engine.cam.y, x = Engine.cam.x, h = G.player.hp; __run(0.1); triggerBlock(); __run(0.5); return { lost: h - G.player.hp, moved: Math.hypot(Engine.cam.x - x, Engine.cam.y - y), stun: e.stun || 0, said: __said.slice() }; });
      assert.ok(r.lost <= 0 && r.moved > 0.4 && r.stun === 0, JSON.stringify(r)); assert.ok(said(r, /moves you all the same/));
    });
    await step('stood close before it, it closes its grapples on you, lifts you, and throws you', async () => {
      const r = await Q(() => { const o = {}; const e = __put('golem', 1.1); e.m222n = 1; o.open = __until(() => __k() === 'open', 2); o.hold = __until(() => __k() === 'hold', 3); __run(0.4); playerMove(Engine.cam, 0, 0.5); __run(0.3); o.d = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); const h = G.player.hp; __until(() => __k() === 'back', 3); __run(0.8); o.lost = h - G.player.hp; o.far = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); o.said = __said.slice();
        __put('golem', 1.1).m222n = 1; __until(() => __k() === 'grab', 3); const h2 = G.player.hp; Engine.cam.y += 0.7; __until(() => __k() === 'back', 3); o.back = h2 - G.player.hp; return o; });
      assert.ok(r.open >= 0 && r.hold > 0.6 && r.d < 1.4, JSON.stringify(r)); assert.ok(r.lost >= 5 && r.far > 3, JSON.stringify(r)); assert.ok(said(r, /feet leave the ground/)); assert.equal(r.back, 0, 'a step back and the grapples close on nothing');
    });
    await step('two good blows from the side or behind and it sits down for good; from in front they only dent it', async () => {
      const r = await Q(() => { const o = {}; const hit = (a) => { const e = __e; Engine.cam.x = e.x + Math.cos(a) * 1.1; Engine.cam.y = e.y + Math.sin(a) * 1.1; Engine.cam.dir = a + Math.PI; e.m222f = Math.PI / 2; G.attack.t = 0; if (typeof STRIKE200 === 'object') STRIKE200.reset(); __swing(); __run(0.5); };
        __put('golem', 1.1); for (let i = 0; i < 4; i++) hit(Math.PI / 2); o.front = { dead: !!__e.dead, k: __e.m222k || 0, lost: 1000 - __e.hp };
        __put('golem', 1.1); const xp = G.player.xp + 0, lv = G.player.level; hit(-Math.PI / 2); o.one = { k: __e.m222k, dead: !!__e.dead, hp: __e.hp, said: __said.slice() }; hit(0); o.two = { dead: !!__e.dead, xp: G.player.xp - xp || G.player.level - lv, said: __said.slice(), kills: G.player.kills };
        __put('golem', 1.1); __e.m222k = 1; __e.hp = 700; const e = __e; Engine.cam.x = e.x; Engine.cam.y = e.y - 1.1; Engine.cam.dir = Math.PI / 2; e.m222f = Math.PI / 2; G.attack.t = 0; Math.random = () => 0.999; attack('chop down'); Math.random = () => __R; o.miss = { hp: e.hp, dead: !!e.dead }; return o; });
      assert.ok(!r.front.dead && r.front.k === 0 && r.front.lost > 0, JSON.stringify(r.front)); assert.ok(r.one.k === 1 && !r.one.dead && r.one.hp > 900 && r.one.said.some((t) => /steam-line/.test(t)), JSON.stringify(r.one));
      assert.ok(r.two.dead && r.two.xp > 0 && r.two.said.some((t) => /sits down in a screaming cloud/.test(t)) && !r.two.said.some((t) => /is destroyed/.test(t)), JSON.stringify(r.two)); assert.ok(r.miss.hp === 700 && !r.miss.dead, 'a miss changes nothing: ' + JSON.stringify(r.miss));
    });
    await step('a glass fist does it in one, from anywhere, as Kaelen\'s did (Book One, l.3254 to 3256); a bolt does not find the knee', async () => {
      const r = await Q(() => { const o = {}; if (WEAPONS.glass) { __put('golem', 1.0); const p = G.player; if (!p.weapons.includes('glass')) p.weapons.push('glass'); p.weapon = p.weapons.indexOf('glass'); p.glassed = true; G.glassLock = 0; Engine.cam.dir = -Math.PI / 2; if (typeof STRIKE200 === 'object') STRIKE200.reset(); __swing(); __run(0.5); o.glass = !!__e.dead; p.glassed = false; } else o.glass = 'none';
        const e = __put('golem', 2); o.bolt = MACHINES222.landed(e, { ranged: true, type: 'bolt', dmg: [9, 20] }, e.x, e.y - 2) || (e.m222k || 0); return o; });
      assert.ok(r.glass === true, JSON.stringify(r)); assert.equal(r.bolt, 0);
    });
    await step('(review) a knife or a bare fist does not trouble it (js/data.js); a good blow from behind counts though it has not noticed you; with set gear on, a miss still changes nothing', async () => {
      const r = await Q(() => { const o = {}; const p = G.player, back = (w, st) => { const e = __put('golem', 1.0); if (!p.weapons.includes(w)) p.weapons.push(w); p.weapon = p.weapons.indexOf(w); Engine.cam.x = e.x; Engine.cam.y = e.y - 1.0; Engine.cam.dir = Math.PI / 2; e.m222f = Math.PI / 2; e.gaze = Math.PI / 2; if (st) { e.state = st; e.m222f = null; } STRIKE200.reset(); return e; };
        let e = back('knife'); __swing(); __run(0.4); o.knife = [1000 - e.hp, e.m222k || 0]; e = back('hands'); __swing(); __run(0.4); o.fist = [1000 - e.hp, e.m222k || 0]; e = back('sword', 'idle'); e.guard = true; __swing(); __run(0.4); o.idle = e.m222k || 0;
        const sp = GEAR87 && GEAR87.special; e = back('mace'); e.m222k = 1; e.hp = 700; o.seen = []; const h = Object.getOwnPropertyDescriptor(e, 'hp'); let v = 700; Object.defineProperty(e, 'hp', { get: () => v, set: (n) => { o.seen.push(n); v = n; }, configurable: true }); Math.random = () => 0.999; attack('chop down'); for (let i = 0; i < 40; i++) update(1 / 60); Math.random = () => __R; void h; void sp; o.hp = v; return o; });
      assert.ok(r.knife[0] > 0 && r.knife[1] === 0 && r.fist[1] === 0, JSON.stringify(r)); assert.equal(r.idle, 1); assert.deepEqual([r.hp, r.seen], [700, []], 'nothing touches its health on a miss');
    });

    // ---- the Aegis
    await step('the Aegis stands up in three motions before it does anything', async () => {
      const r = await Q(() => { const e = __put('aegis', 2); e._m222in = false; const h = G.player.hp; __run(0.1); const k = __k(); const up = __until(() => __k() !== 'rise', 5); return { k, up, lost: h - G.player.hp }; });
      assert.ok(r.k === 'rise' && r.up > 2 && r.lost === 0, JSON.stringify(r));
    });
    await step('it steps, and the arm is across: under half a second from the step to the blow, and you are thrown', async () => {
      const r = await Q(() => { const o = {}; const e = __put('aegis', 2.2); e.m222c = 99; __until(() => __k() === 'stepIn', 4); const h = G.player.hp, y = Engine.cam.y; o.t = __until(() => G.player.hp < h, 2); __run(0.9); o.thrown = Engine.cam.y - y; o.said = __said.slice(); return o; });
      assert.ok(r.t > 0.2 && r.t < 0.55, JSON.stringify(r)); assert.ok(r.thrown > 2, JSON.stringify(r)); assert.ok(said(r, /takes one step/));
    });
    await step('its chest opens slowly, and the chord puts whoever is before it on the floor: no step, no swing, no Song, for a moment; behind it you hear it and stand', async () => {
      const r = await Q(() => { const o = {}; let e = __put('aegis', 3); e.m222c = 0; __until(() => __k() === 'louvres', 2); o.open = __until(() => __k() === 'chord', 4); __until(() => MACHINES222.floored(), 1); o.floor = MACHINES222.floored(); const y = Engine.cam.y, x = Engine.cam.x, n = G.attack.t; playerMove(Engine.cam, 0.4, 0); attack('chop down'); o.held = Engine.cam.x === x && Engine.cam.y === y && G.attack.t === n; __run(0.6); o.z = Engine.cam.z - (G.player.feet || 0); o.up = __until(() => !MACHINES222.floored(), 4); __run(0.1); o.z2 = Engine.cam.z - (G.player.feet || 0); o.said = __said.slice();
        e = __put('aegis', 3); e.m222c = 0; __until(() => __k() === 'louvres', 2); __run(0.3); Engine.cam.x = e.x; Engine.cam.y = e.y - 1.2; __until(() => __k() === 'shut', 3); o.behind = MACHINES222.floored(); o.said2 = __said.slice(); return o; });
      assert.ok(r.open > 1.2 && r.floor && r.held, JSON.stringify(r)); assert.ok(r.z < 0.5 && r.z2 > 0.85 && r.up > 0.5 && r.up < 2, JSON.stringify(r)); assert.ok(said(r, /Get behind it/) && said(r, /on the floor/)); assert.ok(!r.behind && r.said2.some((t) => /it is only loud/.test(t)), JSON.stringify(r));
    });
    await step('inside a Hushwarden\'s ring nobody hears the chord', async () => {
      const r = await Q(() => { const e = __put('aegis', 3); e.m222c = 0; OFFICE221.rings.push({ x: 12.5, y: 20.5, t: 1, map: G.mapId }); __until(() => { OFFICE221.rings.forEach((q) => { q.t = 1; }); return __k() === 'shut'; }, 5); const f = MACHINES222.floored(); OFFICE221.rings.length = 0; return { f, chords: MACHINES222.S.st.chords }; });
      assert.ok(!r.f && r.chords > 0, JSON.stringify(r));
    });
    await step('one good blow at the back of the knee lames it, once: it walks half as fast; Hymn 9, not the knee, ends it', async () => {
      const r = await Q(() => { const o = {}; const sp = () => { const e = __put('aegis', 6); e.m222c = 99; __run(0.2); const y = e.y; __run(1); return e.y - y; }; o.v0 = sp(); const e = __put('aegis', 1.1); e.m222c = 99; Engine.cam.x = e.x; Engine.cam.y = e.y - 1.1; Engine.cam.dir = Math.PI / 2; e.m222f = Math.PI / 2; if (typeof STRIKE200 === 'object') STRIKE200.reset(); __swing(); __until(() => e.m222l, 1); o.l = e.m222l; o.k = __k(); o.dead = !!e.dead; o.said = __said.slice(); __run(0.4); o.k2 = __k(); e.y = 14.5; Engine.cam.y = 20.5; e.m222 = null; e.m222f = Math.PI / 2; e.stun = 0; const y = e.y; __run(1); o.v1 = e.y - y; return o; });
      assert.ok(r.l && !r.dead && r.k === 'buckle', JSON.stringify(r)); assert.ok(said(r, /drags that leg/)); assert.ok(r.v1 > 0.2 && r.v1 < r.v0 * 0.65, JSON.stringify(r));
    });
    await step('in the Cloister: on the risers it comes for you and does not rest; after the chord it makes for the risers; at Hymn 9 it kneels where it is, and is then by the risers', async () => {
      const r = await Q(() => { const o = {}; loadMap('cloister', { x: 9.5, y: 6.2, dir: 0 }); G.state = 'play'; G.fadeT = 0; const p = G.player; p.hpMax = p.hp = 900; __R = 0.99; o.risers = !!MACHINES222.risersOf(G.map); o.on = MACHINES222.onRisers(9.5, 6.2); o.off = MACHINES222.onRisers(16, 9);
        G.flags.aegis_awake = false; aegisWake(); const e = __e = G.ents.find((q) => q.type === 'aegis' && q.kind === 'enemy'); o.there = !!e && !e.hidden; __until(() => e.m222 && e.m222.k === 'rise', 3); __until(() => !e.m222, 5); __said.length = 0; o.come = __until(() => { p.hp = 900; return __k() === 'settle'; }, 20); o.settle = e.m222 && e.m222.dur; o.said = __said.slice();
        Engine.cam.x = 14; Engine.cam.y = 9.5; for (const [x, y] of [[14, 8], [13.5, 7.5], [14.5, 9], [15, 8.5]]) if (!solidAt(x, y, e)) { e.x = x; e.y = y; break; } e.m222 = { k: 'shut', t: 1.29, dur: 1.3, got: true }; e.m222f = Math.PI / 2; const d = () => Math.hypot(e.x - 9.5, e.y - 6.1), d0 = d(); __run(0.1); o.kk = __k(); __run(1.1); o.to = d0 - d(); o.at = [e.x, e.y, e.m222f, e.state];
        G.flags.sable_joined = false; aegisCalm('you'); const kn = () => G.ents.find((q) => q.m203as === 'kneel'); o.k = kn() ? 'kneel' : '-'; ANIM.T += 1.5; o.vis = !!(kn() && animDirectionalSprite(kn()).sprite.w > 60); o.hid = e.hidden; __until(() => false, 0.2); const hp0 = e.hp, c0 = Engine.cam; c0.x = kn().x; c0.y = kn().y + 1; c0.dir = -Math.PI / 2; STRIKE200.reset(); __swing(); __run(0.4); o.safe = !e.dead && e.hp === hp0 && !G.flags.aegis_destroyed; const n = G.ents.find((q) => q.id === 'aegis_wg'); o.n0 = !!(n && !n.hidden); __run(3.6); o.gone = e.hidden && !kn(); o.n1 = !!(n && !n.hidden); return o; });
      assert.ok(r.risers && r.on && !r.off && r.there, JSON.stringify(r)); assert.ok(r.come > 0 && r.settle < 0.5 && said(r, /where the singers stood/), JSON.stringify(r)); assert.ok(r.to > 0.5, 'toward the risers ' + JSON.stringify(r));
      assert.ok(r.k === 'kneel' && r.vis && r.hid && r.safe && !r.n0 && r.gone && r.n1, JSON.stringify(r));
    });
    await step('left in the middle of kneeling, it is by the risers when you come back', async () => {
      const r = await Q(() => { loadMap('cloister', { x: 14, y: 9.5, dir: 0 }); G.state = 'play'; const f = G.flags; f.aegis_calmed = f.aegis_done = false; for (const q of G.ents) { if (q.type === 'aegis' && q.kind === 'enemy') { q.hidden = false; q.state = 'chase'; q.dead = false; } if (q.id === 'aegis_wg') q.hidden = true; } aegisCalm('you'); loadMap('whispergrove'); loadMap('cloister', { x: 14, y: 9.5, dir: 0 }); return { foe: G.ents.filter((q) => q.type === 'aegis' && q.kind === 'enemy' && !q.hidden).length, by: G.ents.filter((q) => q.id === 'aegis_wg' && !q.hidden).length }; });
      assert.ok(r.foe === 0 && r.by === 1, JSON.stringify(r));
    });

    // ---- both, and the paintings
    await step('every act has its picture, and the picture faces the way the machine has turned', async () => {
      const r = await Q(() => { const o = { bad: [] }; for (const k of ['golem', 'aegis']) for (const a of MACHINES222.LISTS[k]) if (a !== 'toRisers' && !MOVES221.FIGS[k].MOVES[a]) o.bad.push(k + ' ' + a); const e = __put('golem', 5, { f: 0 }); animCreature(e, 1 / 60); o.f = e.facing; const s = animDirectionalSprite(e); o.fig = !!(e._m203 && s && s.sprite && s.sprite.w > 60); return o; });
      assert.deepEqual(r.bad, []); assert.equal(r.f, 0); assert.ok(r.fig);
    });
    await step('the five paintings are in: each is the foe\'s own sprite in five poses, and each has its moving figure', async () => {
      const r = await Q(() => { const o = {}; for (const [k, id, fig] of [['golem', 'golem', 'golem'], ['bosun', 'bosun', 'teller'], ['p92_lamplighter', 'p92_lamplighter', 'lamplighter'], ['p95_flambeau', 'p95_flambeau', 'flambeau'], ['p95_sant', 'p95_sant', 'sant']]) { const d = ENEMIES[k]; o[k] = { sprite: d && d.sprite === id, poses: ['', '_w1', '_w2', '_a1', '_a2'].filter((p) => { const s = Engine.sprites[id + p]; return s && s.h > 90 && s.data.some((v) => (v >>> 24) > 200); }).length, src: !!ASSETS.spr[id], fig: MOVES221.FIGS[fig] && MOVES221.FIGS[fig].sheet.sprite === id }; } return o; });
      for (const k in r) assert.deepEqual(r[k], { sprite: true, poses: 5, src: true, fig: true }, k);
    });
    await step('the Church\'s three draw back and strike with what they hold (their own fights come next)', async () => {
      const r = await Q(() => { const o = {}; for (const k of ['p95_flambeau', 'p92_lamplighter', 'p95_sant']) { const e = __put(k, 1.1); const seen = new Set(); for (let i = 0; i < 240; i++) { update(1 / 60); ANIM.T += 1 / 60; G.player.hp = 400; animCreature(e, 1 / 60); if (e._m203) seen.add(e._m203.mv); } o[k] = [...seen]; } return o; });
      for (const k in r) assert.ok(r[k].includes('wind') && r[k].includes('strike'), k + ' ' + r[k]);
    });
    await step('what it is doing, and the way it faces, go to a guest\'s page and come out the same', async () => {
      const r = await Q(() => { const o = []; for (const k of ['golem', 'aegis']) MACHINES222.LISTS[k].forEach((a, i) => { const e = __put(k, 3); e.m222 = { k: a, t: 0, dur: 1 }; const n = MACHINES222.code(e); const g = { kind: 'enemy', def: e.def }; MACHINES222.heard(g, n); if (n !== i + 1 || n > 31 || g._m222g.k !== a) o.push(k + a); }); return o; });
      assert.deepEqual(r, []);
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const go = () => { let s = 7; __put('golem', 3); Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let out = ''; for (let i = 0; i < 900; i++) { update(1 / 60); if (i % 30 === 0) out += __e.x.toFixed(4) + ',' + __e.y.toFixed(4) + ',' + __k() + ',' + G.player.hp + ';'; } Math.random = () => __R; return out; }; return [go(), go()]; });
      assert.equal(r[0], r[1]);
    });
    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + String(e && e.stack || e).slice(0, 900)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
