// test/office221.test.js — Phase 221: six of the Office's men, each with a fight of his own (js/office221.js, js/men221.js),
// and a death of his own (js/game.js officeDown).
//   PREVIEW_URL=http://127.0.0.1:3921 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/office221.test.js
// Seams: update() (the game's own step), attack() / castSong() / triggerBlock() (what a player does), G.player.hp, the foe's hp
// and place, msg() (what is said), OFFICE221.show(e) (what the picture is asked for), the sync19 tuple. Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3921') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/office221:|moves221:|men221/.test(m.text())) errors.push(m.text()); });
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
        const e = hydrate(Object.assign({ kind: 'enemy', type, x: 12.5, y: 20.5 - (d || 1) }, o || {})); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 1000; e._o221in = true; G.ents.push(e); __said.length = __cls.length = 0; __bells = 0; window.__e = e; return e;
      };
      window.__k = () => (__e.o221 ? __e.o221.k : __e.stun > 0 ? 'stun' : '-');
      // step until fn() is true (or `max` seconds); returns the seconds, or -1; the acts passed through go to __path
      window.__until = (fn, max) => { window.__path = []; for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); const k = __k(); if (__path[__path.length - 1] !== k) __path.push(k); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__swing = () => { __R = 0; attack('chop down'); };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- the Cutter-Man
    await step('the Cutter-Man whirls before he throws, the hook takes a moment to reach you, and then you are hauled in, not beside him at once', async () => {
      const r = await Q(() => { const e = __put('marine', 5); const o = {}; o.whirl = __until(() => __k() === 'whirl'); o.hp0 = G.player.hp; o.throwAt = __until(() => __k() === 'throwHook'); o.hpT = G.player.hp;
        o.caught = __until(() => __k() === 'haul', 2); o.d0 = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); __run(0.5); o.d1 = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); o.line = OFFICE221.lines().length;
        o.arrive = __until(() => __k() === 'chop', 4); o.d2 = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); const h = G.player.hp; o.chopHit = __until(() => G.player.hp < h, 2); o.said = __said.slice(); return o; });
      assert.ok(r.whirl >= 0 && r.throwAt > 0.8 && r.hpT === r.hp0, JSON.stringify(r)); assert.ok(r.caught > 0.15, 'the hook flies: ' + JSON.stringify(r));
      assert.ok(r.d0 > 4 && r.d1 < r.d0 - 0.7 && r.d1 > 2, 'hauled a hand at a time: ' + JSON.stringify(r)); assert.equal(r.line, 1); assert.ok(r.arrive > 0.5 && r.d2 < 1.3 && r.chopHit > 0.1, JSON.stringify(r)); assert.ok(said(r, /whirl the hook/) && said(r, /Cut the line/), JSON.stringify(r.said));
    });
    await step('a step aside while the hook is in the air, and it misses; a post in the way stops the haul', async () => {
      const r = await Q(() => { const o = {}; let e = __put('marine', 5); __until(() => __k() === 'throwHook'); Engine.cam.x += 0.9; o.miss = __until(() => __k() === 'drawIn', 2); o.hp = G.player.hp;
        e = __put('marine', 5); __until(() => __k() === 'haul'); G.ents.push({ kind: 'deco', sprite: 'crate', x: 12.5, y: 18.0, solid: true, radius: 0.3 }); o.snag = __until(() => __k() === 'lost', 1); o.haul = !!OFFICE221.S.haul; o.said = __said.slice(); return o; });
      assert.ok(r.miss >= 0 && r.hp === 400, JSON.stringify(r)); assert.ok(r.snag >= 0 && !r.haul && said(r, /goes slack/), JSON.stringify(r));
    });
    await step('hauled, a blade cuts the line and he staggers; a mace does not; and struck while his hands are full he drops it', async () => {
      const r = await Q(() => { const o = {}; let e = __put('marine', 6.5); __until(() => __k() === 'haul'); __swing(); __run(0.4); o.cut = __k(); o.free = !OFFICE221.S.haul; o.wait = e.hookT; o.said = __said.slice();
        e = __put('marine', 6.5); G.player.weapon = G.player.weapons.indexOf('mace'); __until(() => __k() === 'haul'); __swing(); __run(0.4); o.mace = __k();
        e = __put('marine', 6.5); __until(() => __k() === 'haul'); e.hp -= 5; __run(0.05); o.hit = __k(); o.free2 = !OFFICE221.S.haul; return o; });
      assert.ok(r.cut === 'lost' && r.free && r.wait > 8 && said(r, /You cut the line/), JSON.stringify(r)); assert.equal(r.mace, 'haul'); assert.ok(r.hit === 'lost' && r.free2, JSON.stringify(r));
    });

    await step('(review) with a crate between you he does not stand and wait to throw: he comes on; netted, he drops the line; two blades cut it too', async () => {
      const r = await Q(() => { const o = {}; let e = __put('marine', 5); G.ents.push({ kind: 'deco', sprite: 'crate', x: 12.5, y: 18.0, solid: true, radius: 0.3 }); const d = () => Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y), d0 = d(); __run(2.5); o.came = d0 - d(); o.threw = OFFICE221.S.st.throws;
        e = __put('marine', 6.5); __until(() => __k() === 'haul'); e._p12net = 1; __run(0.1); o.net = __k(); o.held = !!OFFICE221.S.haul; o.lines = OFFICE221.lines().length; e._p12net = 0;
        e = __put('marine', 6.5); __until(() => __k() === 'haul'); const _d = ARMS12.dualActive; ARMS12.dualActive = () => true; try { __R = 0; attack('chop down'); } finally { ARMS12.dualActive = _d; } o.dual = __k(); return o; });
      assert.ok(r.came > 1, 'he came on: ' + JSON.stringify(r)); assert.ok(r.net !== 'haul' && !r.held && r.lines === 0, JSON.stringify(r)); assert.equal(r.dual, 'lost');
    });

    // ---- Bosun Teller
    await step('Teller fights to a count: three light on the beat, and a heavy fourth a beat and a half after them', async () => {
      const r = await Q(() => { __put('bosun', 1); const at = [], dmg = []; let hp = G.player.hp; for (let i = 0; i < 60 * 5 && at.length < 4; i++) { Engine.cam.x = 12.5; Engine.cam.y = __e.y + 1; update(1 / 60); if (G.player.hp < hp) { at.push(i / 60); dmg.push(hp - G.player.hp); hp = G.player.hp; } } return { at, dmg }; });
      const gap = r.at.slice(1).map((t, i) => t - r.at[i]); assert.equal(r.at.length, 4, JSON.stringify(r)); gap.forEach((g, i) => assert.ok(Math.abs(g - (i < 2 ? 0.72 : 1.08)) < 0.07, 'on the beat: ' + JSON.stringify(gap)));   // (Phase 230: the fourth was on the beat too, 0.6 s from his arm going up; every heavy blow now gives 0.9)

      assert.ok(Math.max(...r.dmg.slice(0, 3)) <= 4 && r.dmg[3] >= 10, JSON.stringify(r));
    });
    await step('parry the fourth and he loses his count and starts again at one; parrying a light one does not stop him', async () => {
      const r = await Q(() => { const o = {}; const hold = () => { Engine.cam.x = 12.5; Engine.cam.y = __e.y + 1; }; __put('bosun', 1); __until(() => { hold(); return __k() === 'rap1' && __e.o221.t > 0.25; }); triggerBlock(); __until(() => { hold(); return __k() !== 'rap1'; }, 2); o.light = __k(); o.hp1 = G.player.hp;
        __until(() => { hold(); return __k() === 'fourHit'; }); UPG.parryCool = 0; UPG.blocking = false; const h = G.player.hp; triggerBlock(); __run(0.3); o.k = __k(); o.dealt = h - G.player.hp; o.open = __until(() => __k() !== 'recount', 5); const p = __until(() => { hold(); return /^rap/.test(__k()); }, 3); o.next = __k(); o.p = p; o.said = __said.slice(); return o; });
      assert.equal(r.light, 'rap2', JSON.stringify(r)); assert.ok(r.k === 'recount' && r.dealt === 0 && r.open > 1.5, JSON.stringify(r)); assert.equal(r.next, 'rap1'); assert.ok(said(r, /lost his count/), JSON.stringify(r.said));
    });

    // ---- the Outrider
    await step('the Outrider kneels to aim, looses along the line he fixed, then needs three seconds to load', async () => {
      const r = await Q(() => { const o = {}; __put('outrider', 6); o.aim = __until(() => __k() === 'aim'); o.shot = __until(() => __k() === 'shoot'); __run(0.05); o.lost = 400 - G.player.hp; __until(() => __k() === 'load'); o.load = __until(() => __k() !== 'load'); o.y = __e.y; o.said = __said.slice();
        __put('outrider', 6); __until(() => __k() === 'aim'); __run(0.95); Engine.cam.x += 0.8; __until(() => __k() === 'shoot'); o.side = 400 - G.player.hp; return o; });
      assert.ok(r.aim >= 0 && r.shot > 0.9 && r.lost >= 4, JSON.stringify(r)); assert.ok(Math.abs(r.load - 3) < 0.1, JSON.stringify(r)); assert.equal(r.side, 0, 'a step aside after the line is fixed'); assert.ok(said(r, /stirrup/));
    });
    await step('he gives ground when you come on; cornered he shoves you off, and the shove can be parried; the bolt cannot', async () => {
      const r = await Q(() => { const o = {}; const wall = () => { for (const x of [11.7, 12.1, 12.5, 12.9, 13.3]) G.ents.push({ kind: 'deco', sprite: 'crate', x, y: __e.y - 0.75, solid: true, radius: 0.3 }); };
        const e = __put('outrider', 2); const y0 = e.y; __run(0.6); o.back = y0 - e.y; o.k = __k();
        __put('outrider', 1); __run(0.4); o.open = __k();
        __put('outrider', 1); wall(); __until(() => __k() === 'shove', 3); const h = G.player.hp, y = Engine.cam.y; __run(0.7); o.hurt = h - G.player.hp; o.pushed = Engine.cam.y - y;
        __put('outrider', 1); wall(); __until(() => __k() === 'shove', 3); triggerBlock(); __run(0.3); o.parried = G.player.hp;
        __put('outrider', 6); __until(() => __k() === 'aim'); __until(() => __e.o221.t > 1.0); triggerBlock(); __until(() => __k() === 'load', 2); o.bolt = 400 - G.player.hp; return o; });
      assert.ok(r.back > 0.4 && r.open === '-', 'with room behind him he only backs away: ' + JSON.stringify(r)); assert.ok(r.hurt >= 1 && r.pushed > 0.7, JSON.stringify(r)); assert.equal(r.parried, 400, JSON.stringify(r)); assert.ok(r.bolt >= 4, JSON.stringify(r));
    });
    await step('(review) shot from far off while he loads he goes on loading; struck from close by he leaves the string', async () => {
      const r = await Q(() => { const o = {}; __put('outrider', 6); __until(() => __k() === 'load'); __run(1); __e.hp -= 5; __run(0.1); o.far = __k(); o.t = __e.o221 && __e.o221.t; __e.y = 20.5 - 1.5; __e.hp -= 5; update(1 / 60); update(1 / 60); o.near = __k(); return o; });
      assert.ok(r.far === 'load' && r.t > 1, JSON.stringify(r)); assert.notEqual(r.near, 'load');
    });

    // ---- the Hushwarden
    await step('the owner, 25 Dec: the Hushwarden hurts you: stand where the bell comes down and it lands on you; step back out from under it and it does not; parried, it does nothing', async () => {
      const r = await Q(() => { const o = {}; const go = (fn) => { __put('hushwarden', 1.3); __until(() => __k() === 'fall', 5); if (fn) fn(); const h = G.player.hp; __until(() => OFFICE221.rings.length > 0, 2); __run(0.1); return h - G.player.hp; };
        o.under = go(); o.said = __said.slice(); o.back = go(() => { Engine.cam.y += 1.2; }); o.aside = go(() => { Engine.cam.x += 1.2; }); o.parry = go(() => { __run(0.12); triggerBlock(); }); return o; });
      assert.ok(r.under >= 4 && r.under <= 11, 'under it: ' + JSON.stringify(r)); assert.ok(said(r, /comes down on you/), JSON.stringify(r.said)); assert.equal(r.back, 0); assert.equal(r.aside, 0); assert.ok(r.parry <= 0, 'parried: ' + r.parry);
    });
    await step('the Hushwarden\'s bell comes down on the ground: inside the grey ring you cannot sing, a step out of it you can', async () => {
      const r = await Q(() => { const o = {}; const p = G.player; const e = __put('hushwarden', 1.8); if (!p.songs.includes('tending')) p.songs.push('tending'); p.voice = p.voiceMax = 60; o.lift = __until(() => __k() === 'lift'); o.fall = __until(() => OFFICE221.rings.length > 0, 3); Engine.cam.y = 20.5; __run(0.6);
        o.in = OFFICE221.hushed(Engine.cam.x, Engine.cam.y); __e.x = 40; castSong('tending'); o.v1 = p.voice; Engine.cam.y = 24.5; __run(0.5); o.out = OFFICE221.hushed(Engine.cam.x, Engine.cam.y); G.song.t = 0; castSong('tending'); o.v2 = p.voice; __run(5); o.left = OFFICE221.rings.length; o.said = __said.slice(); return o; });
      assert.ok(r.lift >= 0 && r.fall > 0.9 && r.in && r.v1 === 60, JSON.stringify(r)); assert.ok(!r.out && r.v2 < 60 && r.left === 0, JSON.stringify(r)); assert.ok(said(r, /grey silence/));
    });
    await step('struck while the bell is up, he drops it behind him and no ring comes', async () => {
      const r = await Q(() => { const o = {}; const e = __put('hushwarden', 1.2); __until(() => __k() === 'lift'); __run(0.3); __swing(); __run(0.4); o.k = __k(); __run(1); o.rings = OFFICE221.rings.length; o.hp = G.player.hp; o.lost = 1000 - e.hp; o.said = __said.slice(); return o; });
      assert.ok(r.k === 'spill' && r.rings === 0 && r.hp === 400 && r.lost > 0, JSON.stringify(r)); assert.ok(said(r, /the bell with it/));
    });

    // ---- Brennick
    await step('Brennick turns a blow from the front and answers it; from behind it lands', async () => {
      const r = await Q(() => { const o = {}; const e = __put('captain', 1.4); __run(0.1); __swing(); __R = 0; __run(0.35); __R = 0.99; o.hp = e.hp; o.k = __k(); const h = G.player.hp; o.ans = __until(() => G.player.hp < h, 1); o.dealt = h - G.player.hp; o.said = __said.slice();
        const e2 = __put('captain', 1.2); __run(0.05); __R = 0; e2.o221f = -Math.PI / 2; e2.stun = 0; o.back = OFFICE221.struck(e2, WEAPONS.sword, Engine.cam.x, Engine.cam.y); o.front = (e2.o221f = Math.PI / 2, OFFICE221.struck(e2, WEAPONS.sword, Engine.cam.x, Engine.cam.y)); o.shot = OFFICE221.struck(e2, WEAPONS.pistol, Engine.cam.x, Engine.cam.y); return o; });
      assert.ok(r.hp === 1000 && said(r, /turns your blade aside/), JSON.stringify(r)); assert.ok(r.ans >= 0 && r.dealt >= 4 && r.dealt <= 8, JSON.stringify(r)); assert.ok(!r.back && r.front && !r.shot, JSON.stringify(r));
    });
    await step('left alone he grows impatient: his guard comes open, he strikes, and he is there to be hit', async () => {
      const r = await Q(() => { const o = {}; const e = __put('captain', 1.4); o.open = __until(() => __k() === 'open', 6); const h = G.player.hp; o.hit = __until(() => G.player.hp < h, 3); o.dealt = h - G.player.hp; __until(() => __k() === 'spent', 2); __R = 0; attack('chop down'); __run(0.4); o.lost = 1000 - e.hp; o.path = __path; return o; });
      assert.ok(r.open > 2 && r.open < 3.5, JSON.stringify(r)); assert.ok(r.dealt >= 8, JSON.stringify(r)); assert.ok(r.lost > 0, 'spent, he can be hit: ' + JSON.stringify(r));
    });

    await step('(review) coming at you from afar he does not strike first, and every swing of yours, even at the air, keeps him waiting', async () => {
      const r = await Q(() => { const o = {}; const e = __put('captain', 5); o.arrive = __until(() => Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) <= 1.6, 8); o.open = __until(() => __k() === 'open', 6);
        __put('captain', 1.4); let opened = false; for (let i = 0; i < 6 * 60; i++) { if (i % 90 === 0) { __R = 0; Engine.cam.dir = Math.PI / 2; attack('chop down'); } update(1 / 60); if (__k() === 'open') opened = true; } Engine.cam.dir = -Math.PI / 2; o.opened = opened; return o; });
      assert.ok(r.arrive > 1 && r.open > 2.2, JSON.stringify(r)); assert.equal(r.opened, false);
    });
    await step('(review) his lantern is swung to his men every seven seconds, not oftener', async () => {
      const r = await Q(() => { const e = __put('captain', 6); let n = 0, last = null; for (let i = 0; i < 60 * 16; i++) { e.x = 12.5; e.y = 14.5; update(1 / 60); if (last != null && e.rallyT > last + 1) n++; last = e.rallyT; } return n; });
      assert.ok(r >= 2 && r <= 3, 'in sixteen seconds: ' + r);
    });

    // ---- Mallow
    await step('Mallow rules a line through your compass, then a Song, then your name, and it all comes back when he falls', async () => {
      const r = await Q(() => { const o = { outs: [] }; const p = G.player; const e = __put('pressman', 1); p.songs = ['murmur', 'root', 'tending']; p.voice = p.voiceMax = 60; const hold = () => { p.hp = 400; Engine.cam.x = 12.5; Engine.cam.y = __e.y + 1.0; };
        for (let n = 1; n <= 3; n++) { __until(() => { hold(); return OFFICE221.S.st.ruled >= n + (o.base = o.base == null ? OFFICE221.S.st.ruled : o.base); }, 12); const u = OFFICE221.S.out; o.outs.push(u ? [!!u.compass, u.song || null, !!u.name] : null); }
        __e.x = 40; G.mutedT = 0; G.song.t = 0; G.attack.t = 0; castSong('tending'); o.v1 = p.voice; castSong('root'); o.v2 = p.voice; o.name = OFFICE221.nameOf(p); o.marks = COMPASS97.seen().length; __said.length = 0; killEnemy(e, false); __run(0.1); o.out = OFFICE221.S.out; o.name2 = OFFICE221.nameOf(p); o.real = p.name; o.said = __said.slice(); return o; });
      assert.deepEqual(r.outs, [[true, null, false], [true, 'tending', false], [true, 'tending', true]], JSON.stringify(r)); assert.ok(r.v1 === 60 && r.v2 < 60, JSON.stringify(r)); assert.notEqual(r.name, r.real); assert.equal(r.out, null); assert.equal(r.name2, r.real); assert.ok(said(r, /comes back to you/), JSON.stringify(r.said));
    });
    await step('struck while he writes, the book goes out of his hand and that line is not ruled; leaving gives back the rest', async () => {
      const r = await Q(() => { const o = {}; const e = __put('pressman', 1); __until(() => __k() === 'write', 6); e.hp -= 4; __run(0.05); o.k = __k(); o.out = OFFICE221.S.out; __run(1.8); o.still = __k(); __until(() => { G.player.hp = 400; return !!OFFICE221.S.out; }, 12); o.ruled = !!OFFICE221.S.out; loadMap('oakhaven', { x: 20, y: 20, dir: 0 }); o.left = OFFICE221.S.out; return o; });
      assert.ok(r.k === 'pick' && !r.out && r.still === 'pick' && r.ruled && r.left === null, JSON.stringify(r));
    });

    await step('the rope, the ring and the ruled line are really drawn over the view, and nothing is when none of them is there', async () => {
      const r = await Q(() => { const o = {}, px = () => { const c = Engine.ctx.canvas, d = Engine.ctx.getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; return h; }, draws = () => OFFICE221.S.st.draws || 0;
        const both = () => { const f = drawHUD, a = draws(); render(); const with_ = draws() - a; return with_; };
        __put('outrider', 6); o.none = both(); __put('marine', 6); __until(() => __k() === 'haul'); o.rope = both(); const h1 = px(); const keep = __e.o221; __e.o221 = null; render(); o.ropeSeen = h1 !== px(); __e.o221 = keep;
        __put('hushwarden', 1.8); __until(() => OFFICE221.rings.length > 0, 3); __run(0.5); o.ring = both(); OFFICE221.rings.length = 0; __put('pressman', 1); __until(() => { G.player.hp = 400; return !!OFFICE221.S.out; }, 12); o.line = both(); return o; });
      assert.equal(r.none, 0, JSON.stringify(r)); assert.ok(r.rope > 0 && r.ropeSeen && r.ring > 0 && r.line > 0, JSON.stringify(r));
    });

    // ---- their pictures, their deaths, co-op
    await step('every act has its picture in the man\'s sheet', async () => {
      const r = await Q(() => { const bad = []; for (const k in OFFICE221.LISTS) { const F = MOVES221.FIGS[k === 'bosun' ? 'marine' : k]; for (const a of OFFICE221.LISTS[k]) { const mv = a === 'drawIn' ? 'haul' : a; if (!F || !F.MOVES[mv]) bad.push(k + ':' + a); if (!(OFFICE221.DUR[a] > 0)) bad.push('dur ' + a); } if (OFFICE221.LISTS[k].length > 31) bad.push(k); } return bad; });
      assert.deepEqual(r, []);
    });
    await step('they go down each in his own way: no bell in any of them, no name spoken; Teller and Brennick are kept by name', async () => {
      const r = await Q(() => { const o = {}; for (const t of ['marine', 'outrider', 'hushwarden', 'bosun', 'captain']) { const e = __put(t, 2), n = G.ledger.length; e.name = t === 'bosun' ? 'Bosun Teller' : 'Tam Pell'; killEnemy(e, false); if (G.state !== 'play') { try { closeModal(); } catch (x) { /* none */ } G.state = 'play'; } o[t] = { said: __said.slice(), bells: __bells, kept: G.ledger.slice(n).map((l) => l.name), cls: __cls[0] }; } return o; });
      for (const t in r) { assert.equal(r[t].bells, 0, t); assert.ok(!r[t].said.some((s) => /bell goes still|Three times|Tam Pell/.test(s)), t + JSON.stringify(r[t])); }
      assert.ok(r.marine.said.some((s) => /lets go of the line/.test(s)) && r.marine.cls === 'voice' && !r.marine.kept.length); assert.ok(r.outrider.said.some((s) => /sits down in the road/.test(s))); assert.ok(r.hushwarden.said.some((s) => /comes down on its side in the moss/.test(s)));
      assert.ok(r.bosun.said.some((s) => /count unfinished/.test(s)) && r.bosun.kept.includes('Bosun Teller'), JSON.stringify(r.bosun)); assert.ok(r.captain.said.some((s) => /lantern goes out/.test(s)) && r.captain.kept.includes('Hal Brennick'), JSON.stringify(r.captain));
    });
    await step('(review) Mallow is not "destroyed", he is a man; and a mod\'s copy of one of them fights as he does under its own name', async () => {
      const r = await Q(() => { const o = {}; let e = __put('pressman', 2); killEnemy(e, false); o.mallow = __said.slice(); if (G.state !== 'play') { try { closeModal(); } catch (x) { /* none */ } G.state = 'play'; }
        ENEMIES['mod:t:cap'] = Object.assign({}, ENEMIES.captain, { name: 'Ser Test', modded: true, wildsBoss: false }); try { e = __put('mod:t:cap', 1.4); o.open = __until(() => __k() === 'open', 6); const n = G.ledger.length; killEnemy(e, false); o.kept = G.ledger.slice(n).map((l) => l.name); } finally { delete ENEMIES['mod:t:cap']; } return o; });
      assert.ok(!r.mallow.some((t) => /destroyed/.test(t)), JSON.stringify(r.mallow)); assert.ok(r.open > 1, JSON.stringify(r)); assert.ok(!r.kept.includes('Hal Brennick'), JSON.stringify(r));
    });
    await step('looked at close, nobody murmurs in a bell they do not have', async () => {
      const r = await Q(() => { const o = {}; for (const t of ['marine', 'outrider', 'hushwarden']) { const e = __put(t, 1), _p = Engine.pick; e.state = 'idle'; Engine.pick = () => e; try { interact(); } finally { Engine.pick = _p; } o[t] = [__said.slice(), e.def.desc]; } return o; });
      for (const t in r) assert.ok(r[t][0].includes(r[t][1]) && !r[t][0].some((s) => /murmuring/.test(s)), JSON.stringify(r[t]));
    });
    await step('what he is doing goes to a guest\'s page in five bits and comes out the same', async () => {
      const r = await Q(() => { const o = []; for (const k in OFFICE221.LISTS) for (const a of OFFICE221.LISTS[k]) { const e = __put(k, 3); e.o221 = { k: a, t: 0, dur: 1 }; const n = OFFICE221.code(e); const g = hydrate({ kind: 'enemy', type: k, x: 1, y: 1 }); OFFICE221.heard(g, n); if (!(n > 0 && n < 32 && g._o221f && g._o221f.k === a)) o.push(k + a); OFFICE221.heard(g, 0); if (g._o221f) o.push('off ' + k + a); } return o; });
      assert.deepEqual(r, []);
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const run = () => { let s = 4242; __put('marine', 5); Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const h = []; for (let i = 0; i < 600; i++) { update(1 / 60); if (i % 20 === 0) h.push([__k(), +__e.x.toFixed(4), +__e.y.toFixed(4), G.player.hp, +Engine.cam.y.toFixed(4)].join()); } Math.random = () => __R; return h.join('|'); }; const a = run(), b = run(); return a === b; });
      assert.ok(r);
    });

    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + String(e && e.stack || e).slice(0, 900)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
