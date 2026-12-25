// test/church223.test.js — Phase 223: a Flambeau of the Chain, the Lamplighter and Brother-Captain Aurel Sant, each with a fight of
// his own (js/church223.js, js/figs223.js), and the Nineteen's new painting (tools/art/foes221).
//   PREVIEW_URL=http://127.0.0.1:3923 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/church223.test.js
// Seams: update() (the game's own step), attack() / triggerBlock() (what a player does), G.player.hp, the foe's hp and place, msg()
// (what is said), CHURCH223.show(e) (what the picture is asked for), CHURCH223.seen() (fire on the ground). Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3923') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/church223:|machines222:|office221:|moves221:|figs22|pilgrim95:|heights92:/.test(m.text())) errors.push(m.text()); });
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
        const e = hydrate(Object.assign({ kind: 'enemy', type, x: 12.5, y: 20.5 - (d || 1) }, o || {})); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 1000;  G.ents.push(e); __said.length = __cls.length = 0; __bells = 0; window.__e = e; return e;
      };
      window.__k = () => (__e.m223 ? __e.m223.k : __e.stun > 0 ? 'stun' : '-');
      // step until fn() is true (or `max` seconds); returns the seconds, or -1; the acts passed through go to __path
      window.__until = (fn, max) => { window.__path = []; for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); const k = __k(); if (__path[__path.length - 1] !== k) __path.push(k); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__swing = () => { __R = 0; attack('chop down'); };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));



    // ---- a Flambeau of the Chain
    await step('he lets out chain for the better part of a second, and the censer goes round three times: it finds you at the end of the chain, and never inside it', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_flambeau', 2.2); o.tell = __until(() => __k() === 'ring', 4); const h = G.player.hp; e.def = Object.assign({}, e.def, { speed: 0 }); o.ring = __until(() => __k() !== 'ring', 5); o.lost = h - G.player.hp; o.hits = CHURCH223.S.st.ringHits; o.said = __said.slice();
        e = __put('p95_flambeau', 2.2); __until(() => __k() === 'ring', 4); Engine.cam.x = e.x; Engine.cam.y = e.y + 0.9; const h2 = G.player.hp; __until(() => __k() !== 'ring', 5); o.in = h2 - G.player.hp; o.said2 = __said.slice(); return o; });
      assert.ok(r.tell > 0.7 && r.ring > 2.2 && r.ring < 2.6, JSON.stringify(r)); assert.ok(r.hits === 3 && r.lost >= 9, 'once each time round ' + JSON.stringify(r)); assert.ok(said(r, /lets out chain/)); assert.equal(r.in, 0); assert.ok(r.said2.some((t) => /too long to touch you/.test(t)));
    });
    await step('stay close and he winds the chain round his fist: a second to get clear, or he strikes you with what is left', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_flambeau', 1.0); o.k = __until(() => __k() === 'wrap', 1); const h = G.player.hp; o.t = __until(() => __k() === 'short', 3); __run(0.4); o.lost = h - G.player.hp; o.said = __said.slice(); e = __put('p95_flambeau', 1.0); __until(() => __k() === 'short', 3); Engine.cam.y = e.y + 1.8; const h2 = G.player.hp; __run(0.45); o.clear = h2 - G.player.hp; return o; });
      assert.ok(r.k >= 0 && r.t > 0.9 && r.lost >= 4, JSON.stringify(r)); assert.ok(said(r, /round his fist/)); assert.equal(r.clear, 0);
    });
    await step('every third time he brings it down before him in a line, and it burns where it falls: a step to the side and it misses', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_flambeau', 2); e.m223n = 2; o.k = __until(() => __k() === 'lift', 1); const h = G.player.hp; o.t = __until(() => __k() === 'down', 3); __run(0.35); o.lost = h - G.player.hp; o.fire = CHURCH223.fires.length; e = __put('p95_flambeau', 2); e.m223n = 2; __until(() => __k() === 'down', 3); Engine.cam.x += 1; const h2 = G.player.hp; __run(0.5); o.side = h2 - G.player.hp; return o; });
      assert.ok(r.k >= 0 && r.t > 0.7 && r.lost >= 6 && r.fire === 1, JSON.stringify(r)); assert.equal(r.side, 0);
    });
    await step('nothing makes him flinch or stop: struck or parried, he goes on with what he is doing; what holds a man longer still holds him', async () => {
      const r = await Q(() => { const o = {}; const e = __put('p95_flambeau', 1.6); __until(() => __k() === 'letOut', 2); __run(0.1); const t = e.m223.t; __swing(); __run(0.3); o.hurt = 1000 - e.hp; o.k = __k(); o.on = e.m223 && e.m223.t > t; __run(0.05); e.stun = 0.9; const y = e.y; __run(0.2); o.k2 = __k(); o.stun = e.stun; o.moved = Math.abs(e.y - y); e.stun = 3; __run(0.3); o.song = e.stun > 2 && __k() === 'stun'; return o; });
      assert.ok(r.hurt > 0 && r.k === 'letOut' && r.on, JSON.stringify(r)); assert.ok(r.stun === 0 && r.k2 !== 'stun' && r.moved > 0.05, JSON.stringify(r)); assert.ok(r.song, JSON.stringify(r));
    });
    await step('he comes at a march, and at a run if you run', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_flambeau', 4); let y = e.y; __run(0.5); o.march = (e.y - y) * 2; e = __put('p95_flambeau', 3.4); __run(0.1); y = e.y; for (let i = 0; i < 30; i++) { Engine.cam.y += 3 / 60; update(1 / 60); } o.run = (e.y - y) * 2; e._spd = 3; o.show = CHURCH223.show(e); return o; });
      assert.ok(r.march > 0.9 && r.march < 1.6 && r.run > 2.4, JSON.stringify(r)); assert.deepEqual(r.show, { walk: 'run' });
    });

    // ---- the Lamplighter
    await step('he runs a ring of fire round you with the lit end of his stave, and when it is closed everything inside it burns', async () => {
      const r = await Q(() => { const o = {}; const e = __put('p92_lamplighter', 3); e.m223c = 0; o.plant = __until(() => __k() === 'draw', 3); const h = G.player.hp; let far = 0, near = 9; o.t = __until(() => { const d = Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y); if (e.m223 && e.m223.on) { far = Math.max(far, d); near = Math.min(near, d); } return __k() === 'lift'; }, 8); o.r = [near, far]; o.n = CHURCH223.fires.length; o.before = h - G.player.hp; o.gaps = (() => { const a = CHURCH223.fires.map((f) => Math.atan2(f.y - 20.5, f.x - 12.5)).sort((p, q) => p - q); let g = a[0] + 2 * Math.PI - a[a.length - 1]; for (let i = 1; i < a.length; i++) g = Math.max(g, a[i] - a[i - 1]); return g; })(); o.lift = __until(() => __k() === 'flare', 3); __run(0.3); o.lost = h - G.player.hp; o.said = __said.slice(); __until(() => __k() === 'spent', 2); o.spent = __until(() => __k() !== 'spent', 4); return o; });
      assert.ok(r.plant > 0.7 && r.t > 2.5 && r.t < 6, JSON.stringify(r)); assert.ok(r.r[0] > 1.8 && r.r[1] < 2.2 && r.n > 24 && r.gaps < 0.45, 'a ring with no way through ' + JSON.stringify(r)); assert.equal(r.before, 0); assert.ok(r.lift > 0.7 && r.lost >= 9, JSON.stringify(r)); assert.ok(said(r, /drawing a ring round you/) && said(r, /everything inside the ring burns/)); assert.ok(r.spent > 1.2);
    });
    await step('cross the line before he closes it and he has drawn it round nobody: he leans on his stave, and you may strike him', async () => {
      const r = await Q(() => { const o = {}; const e = __put('p92_lamplighter', 3); e.m223c = 0; __until(() => __k() === 'draw', 3); __run(1); const h = G.player.hp; Engine.cam.y += 2.9; __run(0.3); o.k = __k(); o.lost = h - G.player.hp; o.said = __said.slice(); o.t = __until(() => __k() !== 'spent', 4); o.again = e.m223c; return o; });
      assert.ok(r.k === 'spent' && r.lost === 0 && r.t > 1 && r.again > 5, JSON.stringify(r)); assert.ok(said(r, /over the line/));
    });
    await step('through the fire, not round it: it burns you, and your coat burns on for a moment', async () => {
      const r = await Q(() => { const o = {}; __put('p92_lamplighter', 6).state = 'passive'; CHURCH223.lay(12.5, 20.5, { t: 9 }); const h = G.player.hp; __run(1); o.on = h - G.player.hp; Engine.cam.y += 3; CHURCH223.S.coat = 0; const h2 = G.player.hp; __run(1); o.off = h2 - G.player.hp; o.ents = G.ents.filter((q) => q.m223).length; CHURCH223.S.coat = 3; const h3 = G.player.hp; __run(4); o.coat = h3 - G.player.hp; return o; });
      assert.ok(r.on >= 4 && r.on <= 6 && r.off === 0 && r.ents === 1 && r.coat >= 3 && r.coat <= 5, JSON.stringify(r));
    });
    await step('fire on the ground is a wall to him too: he will not cross it, and only pushes at you over it with the shaft', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p92_lamplighter', 4); e.m223c = 99; for (let i = -9; i <= 9; i++) CHURCH223.lay(12.5 + i * 0.4, 18.4, { t: 30 }); __run(5); o.y = e.y; o.said = __said.slice(); e = __put('p92_lamplighter', 1.6); e.m223c = 99; for (let i = -6; i <= 6; i++) CHURCH223.lay(12.5 + i * 0.4, 19.4, { t: 30 }); const y = Engine.cam.y, h = G.player.hp; __until(() => __k() === 'push', 3); __run(0.9); o.moved = Engine.cam.y - y; o.lost = h - G.player.hp; o.y2 = e.y; return o; });
      assert.ok(r.y < 18.2 && said(r, /will not cross his own fire/), JSON.stringify(r)); assert.ok(r.moved > 0.8 && r.lost >= 1 && r.lost <= 4 && r.y2 < 19.3, JSON.stringify(r));
    });
    await step('near him he sweeps the stave round before him, and leaves fire along it; from behind him it finds nothing', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p92_lamplighter', 1.6); e.m223c = 99; o.t = __until(() => __k() === 'sweep', 3); const h = G.player.hp; __run(0.3); o.lost = h - G.player.hp; o.fires = CHURCH223.fires.length; e = __put('p92_lamplighter', 1.6); e.m223c = 99; __until(() => __k() === 'sweep', 3); Engine.cam.y = e.y - 1.4; const h2 = G.player.hp; __run(0.5); o.back = h2 - G.player.hp; return o; });
      assert.ok(r.t > 0.75 && r.lost >= 6 && r.fires === 4 && r.back === 0, JSON.stringify(r));
    });

    // ---- Aurel Sant
    await step('almost a service: high, low, open, and then he bows; always in that order', async () => {
      const r = await Q(() => { const e = __put('p95_sant', 1.9); __until(() => (__path.filter((k) => k === 'raise').length > 1), 40); void e; return __path.filter((k) => k !== '-' && k !== 'stun'); });
      assert.deepEqual(r.slice(0, 8), ['raise', 'bring', 'lower', 'pass', 'open', 'bless', 'bow', 'raise']);
    });
    await step('the stave comes down in a line (a step aside), goes round low (a step back), and the light falls in a ring (stand close, or stand off)', async () => {
      const r = await Q(() => { const o = {}; const go = (n, at, dx, dy) => { const e = __put('p95_sant', 1.7); e.m223n = n; __until(() => __k() === at, 4); __run(0.02); const h = G.player.hp; Engine.cam.x += dx; Engine.cam.y += dy; __run(0.55); return h - G.player.hp; };
        o.line = go(0, 'bring', 0, 0); o.aside = go(0, 'bring', 1.0, 0); o.mark = CHURCH223.fires.length; o.low = go(1, 'pass', 0, 0); o.back = go(1, 'pass', 0, 1); o.ring = go(2, 'bless', 0, 0); o.close = go(2, 'bless', 0, -0.8); o.said = __said.slice(); o.off = go(2, 'bless', 0, 2.2); return o; });
      assert.ok(r.line >= 7 && r.aside === 0 && r.mark === 1, JSON.stringify(r)); assert.ok(r.low >= 5 && r.back === 0, JSON.stringify(r)); assert.ok(r.ring >= 8 && r.close === 0 && r.off === 0 && said(r, /not on you/), JSON.stringify(r));
    });
    await step('his fire is his life: worn down, his reach shortens, the shade draws in, and the picture\'s flame sinks into its cage', async () => {
      const r = await Q(() => { const o = {}; const e = __put('p95_sant', 2.3); o.s = [CHURCH223.shade(e)]; o.L = [CHURCH223.reachOf(e, CHURCH223.B.SANT.L)]; animCreature(e, 1 / 60); o.mv = [e._m203 && e._m203.mv]; e.hp = 200; o.s.push(CHURCH223.shade(e)); o.L.push(CHURCH223.reachOf(e, CHURCH223.B.SANT.L)); __run(0.1); animCreature(e, 1 / 60); o.mv.push(e._m203 && e._m203.mv); o.said = __said.slice(); e.dead = true; o.s.push(CHURCH223.shade(e));
        const f = (m) => { const s = MOVES221.getFrame('sant', m, 0, 0, true); let n = 0; for (const v of s.data) if ((v >>> 24) && (v & 255) > 215 && (v >>> 8 & 255) > 140 && (v >>> 16 & 255) < 170) n++; return n; }; o.lit = [f('ready'), f('readyLo')]; return o; });
      assert.ok(Math.abs(r.s[0] - 2.8) < 0.01 && r.s[1] < 1.8 && r.s[2] === 0 && r.L[1] < r.L[0] * 0.7, JSON.stringify(r)); assert.ok(!/Lo$/.test(r.mv[0]) && /Lo$/.test(r.mv[1]) && r.lit[1] < r.lit[0] * 0.8, JSON.stringify(r)); assert.ok(said(r, /gutters, and sinks/));
    });
    await step('on the Pilgrim Chain: the white takes you a step outside his shade; as he fails it reaches you where you stood; where the stave came down the white stands off', async () => {
      const r = await Q(() => { const o = {}; const A = PILGRIM95; loadMap(A.MAP, { x: 33, y: 210, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; const kp = G.ents.find((q) => q._p95 === 'keeper'); o.kp = !!kp && kp.def.church === 'sant'; kp.x = 33; kp.y = 212; o.in = A.shadeAt(33, 209.6); o.out = A.shadeAt(33, 209.0); kp.hp = kp.hpMax * 0.15; o.low = A.shadeAt(33, 209.6); CHURCH223.lay(33, 208, { k: 1, t: 5 }); o.mark = A.shadeAt(33, 209.0); o.church = G.ents.filter((q) => q._p95 === 'sentry').every((q) => q.def.church === 'flambeau');
        kp.state = 'chase'; __said.length = 0; G.player.hp = 400; killEnemy(kp); __run(0.1); o.said = __said.slice(); o.fires = (__run(0.6), CHURCH223.fires.length); const kn = G.ents.find((q) => q._p95 === 'kneel'); o.kn = [kn.hidden]; void kn; loadMap('clearing'); loadMap(A.MAP, { x: 33, y: 210, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; __run(0.2); o.kn.push(G.ents.find((q) => q._p95 === 'kneel').hidden); return o; });
      assert.ok(r.kp && r.church && r.in === 'fire' && r.out === '' && r.low === '' && r.mark === 'fire', JSON.stringify(r)); assert.ok(said(r, /goes out/) && !r.said.some((t) => /is destroyed/.test(t)) && r.fires === 0 && r.kn[1] === false, JSON.stringify(r));
    });

    await step('he will not be broken off his feet: a blow moves him not at all, and a long hold holds him to its end', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_flambeau', 1.4); e.def = Object.assign({}, e.def, { speed: 0 }); const y = e.y; __swing(); __run(0.8); o.hurt = 1000 - e.hp; o.y = Math.abs(e.y - y); o.bash = ARMS12.planKnock(e, 1).dist; e = __put('p95_flambeau', 2.2); e.stun = 3; o.held = __until(() => __k() !== 'stun', 5); return o; });
      assert.ok(r.hurt > 0 && r.y < 0.01 && r.bash === 0 && r.held > 2.8, JSON.stringify(r));
    });
    await step('staggered at any part of his drawing, the Lamplighter does not begin again at once', async () => {
      const r = await Q(() => ['plant', 'draw', 'lift', 'flare', 'spent'].map((k) => { const e = __put('p92_lamplighter', 3); e.m223c = 0; __until(() => __k() === k, 12); G.player.hp = 400; const at = __k(); e.stun = 0.5; __run(0.1); const c = e.m223c; return [at === k, c > 5]; }));
      assert.deepEqual(r, r.map(() => [true, true]));
    });
    await step('he draws only where there is floor for him all the way round: wherever you stand on the Tiers, no part of him is ever over the gulf or in a wall', async () => {
      const r = await Q(() => { const o = { rings: 0, no: 0, bad: [], broke: 0 }; loadMap('p92_tiers', { x: 80.5, y: 33.5, dir: -Math.PI / 2 }); const pts = []; for (let y = 22; y < 44; y += 1.9) for (let x = 72; x < 92; x += 1.9) pts.push([x, y]);
        const kp = G.ents.find((q) => q.type === 'p92_lamplighter'); o.kp = [kp.x, kp.y]; o.z0 = G.map.groundAt(kp.x, kp.y); const floor = (x, y) => !G.map.isBlocked(x | 0, y | 0) && Math.abs(G.map.groundAt(x, y) - o.z) < 1.2;
        for (const [x, y] of pts) { loadMap('p92_tiers', { x, y, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 400; o.z = G.map.groundAt(x, y); const e = G.ents.find((q) => q.type === 'p92_lamplighter'); if (!floor(x, y) || Math.abs(o.z - o.z0) > 1) continue; let at = null; for (let a = 0; a < 6.28 && !at; a += 0.4) { const ex = x + Math.cos(a) * 3, ey = y + Math.sin(a) * 3; if ([[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].every(([p, q]) => floor(ex + p, ey + q)) && los(ex, ey, x, y)) at = [ex, ey]; } if (!at) continue;
          for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' && G.ents[i] !== e) G.ents.splice(i, 1); e.x = at[0]; e.y = at[1]; e.hidden = false; e.passive = false; e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 999; e.m223c = 0; let drew = false, closed = false;
          for (let i = 0; i < 420; i++) { Engine.cam.x = x; Engine.cam.y = y; G.player.hp = 400; update(1 / 60); const k = e.m223 && e.m223.k; if (k === 'draw') { drew = true; if (![[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]].every(([p, q]) => floor(e.x + p, e.y + q))) { o.bad.push([x, y, e.x.toFixed(2), e.y.toFixed(2)].join(',')); break; } } if (k === 'lift') { closed = true; break; } if (drew && k === 'spent') break; if (!drew && i > 60) break; }
          (o.map = o.map || []).push([x, y, closed ? 'O' : drew ? 'x' : '.']); if (closed) o.rings++; else if (drew) { o.broke++; o.at = [x, y]; } else o.no++; }
        const ys = [...new Set(o.map.map((q) => q[1]))]; o.map = ys.map((y) => { let l = y.toFixed(1) + ' '; for (let x = 72; x < 92; x += 1.9) { const q = o.map.find((v) => v[1] === y && Math.abs(v[0] - x) < 0.01); l += q ? q[2] : ' '; } return l; }); return o; });
      console.log('     ' + JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.ok(r.rings > 5 && r.no > 0 && r.broke === 0, JSON.stringify(r));
    });
    await step('turned aside, the Brother-Captain goes on to the next part of his service; and the low one goes under a guard', async () => {
      const r = await Q(() => { const o = {}; let e = __put('p95_sant', 1.6); __until(() => __k() === 'bring', 4); __until(() => e.m223 && e.m223.hit, 2); e.stun = 0.9; o.next = (__until(() => e.m223 && e.m223.k !== 'bring', 6), __k()); e = __put('p95_sant', 1.6); e.m223n = 1; __until(() => __k() === 'pass', 4); UPG.blocking = true; UPG.parryCool = 1; UPG.parryWindow = 1; const h = G.player.hp; __until(() => __k() !== 'pass', 2); o.lost = h - G.player.hp; UPG.blocking = false; o.said = __said.slice(); return o; });
      assert.ok(r.next === 'lower' && r.lost >= 5 && said(r, /under your guard/), JSON.stringify(r));
    });
    await step('to one who is proof against fire it is nothing: no harm, no burning coat, and no word of either', async () => {
      const r = await Q(() => { const o = {}, f0 = GEAR201.fireMul; GEAR201.fireMul = () => 0; try { const e = __put('p95_sant', 1.9); e.m223n = 2; __until(() => __k() === 'bow', 6); CHURCH223.lay(12.5, 20.5, { t: 5 }); const h = G.player.hp; __run(1); o.lost = h - G.player.hp; o.coat = CHURCH223.S.coat; o.said = __said.slice(); } finally { GEAR201.fireMul = f0; } return o; });
      assert.ok(r.lost === 0 && r.coat === 0 && !said(r, /coat has caught|standing in it/), JSON.stringify(r));
    });

    // ---- all three, and the pictures
    await step('every act has its picture; a gait too', async () => {
      const r = await Q(() => { const bad = []; for (const k in CHURCH223.LISTS) for (const a of CHURCH223.LISTS[k]) if (!MOVES221.FIGS[k].MOVES[a]) bad.push(k + ' ' + a); if (!MOVES221.FIGS.flambeau.MOVES.run) bad.push('run'); for (const a of CHURCH223.LISTS.sant) if (!MOVES221.FIGS.sant.MOVES[a + 'Lo']) bad.push(a + 'Lo'); for (const k of ['p95_flambeau', 'p92_lamplighter', 'p95_sant']) { const e = __put(k, 1.6); const seen = new Set(); for (let i = 0; i < 420; i++) { G.player.hp = 400; update(1 / 60); ANIM.T += 1 / 60; animCreature(e, 1 / 60); if (e._m203) seen.add(e._m203.mv); } if (seen.size < 4) bad.push(k + [...seen]); } return bad; });
      assert.deepEqual(r, []);
    });
    await step('what each is doing goes to a guest\'s page and comes out the same', async () => {
      const r = await Q(() => { const o = []; for (const [t, k] of [['p95_flambeau', 'flambeau'], ['p92_lamplighter', 'lamplighter'], ['p95_sant', 'sant']]) CHURCH223.LISTS[k].forEach((a, i) => { const e = __put(t, 3); e.m223 = { k: a, t: 0, dur: 1 }; const n = CHURCH223.code(e), g = { kind: 'enemy', def: e.def }; CHURCH223.heard(g, n); if (n !== i + 1 || n > 31 || g._m223g.k !== a) o.push(k + a); }); return o; });
      assert.deepEqual(r, []);
    });
    await step('leaving the place puts out every fire, and your coat; none of it is saved', async () => {
      const r = await Q(() => { const e = __put('p92_lamplighter', 3); e.m223c = 0; __until(() => __k() === 'draw', 3); __run(1.5); CHURCH223.S.coat = 3; const n = CHURCH223.fires.length, snap = JSON.stringify(snapshotGame()); loadMap('whispergrove'); return { n, f: CHURCH223.fires.length, c: CHURCH223.S.coat, ents: G.ents.filter((q) => q.m223).length, act: e.m223, saved: /m223|p223_flame/.test(snap) }; });
      assert.ok(!r.saved && r.n > 5 && r.f === 0 && r.c === 0 && r.ents === 0 && !r.act, JSON.stringify(r));
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const run = (t) => { __put(t, 2.4); let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const o = []; for (let i = 0; i < 700; i++) { update(1 / 60); if (i % 50 === 0) o.push(__k() + G.player.hp + ':' + __e.x.toFixed(4) + ',' + __e.y.toFixed(4)); } Math.random = () => __R; return o.join('|'); }; return ['p95_flambeau', 'p92_lamplighter', 'p95_sant'].filter((t) => run(t) !== run(t)); });
      assert.deepEqual(r, []);
    });
    await step('the Nineteen has its painting: the foe\'s own sprite in five poses, lit by itself, and a moving figure', async () => {
      const r = await Q(() => { const d = ENEMIES.p94_nineteen; return { sprite: d && d.sprite, poses: ['', '_w1', '_w2', '_a1', '_a2'].filter((p) => { const s = Engine.sprites['p94_nineteen' + p]; return s && s.h > 140 && s.w < 100 && ASSETS.spr['p94_nineteen' + p]; }).length, fig: !!MOVES221.FIGS.nineteen && MOVES221.FIGS.nineteen.sheet.sprite === 'p94_nineteen' }; });
      assert.deepEqual(r, { sprite: 'p94_nineteen', poses: 5, fig: true });
    });
    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + String(e && e.stack || e).slice(0, 900)); }
  await browser.close();
  console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
