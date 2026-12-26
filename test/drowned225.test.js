// test/drowned225.test.js — Phase 225: the Drowned Hollow (js/drowned225.js). At its loop it notices nobody; what is in it goes by what
// it hears; and it can be taken by the wrist, and the person left standing.
//   PREVIEW_URL=http://127.0.0.1:3936 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/drowned225.test.js [part of a name]
// Seams: update() (the game's own step), G.keys, attack(), castSong(), interact(), throwDistraction(), triggerBlock() (what a player
// does), G.player.hp, the foe's place and state, msg() (what is said), FIGHTS225.show(e) (what the picture is asked for),
// snapshotGame() / restoreGame() / loadMap(). Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3936') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/drowned225:|office221:|moves221:|figs22|fights225/.test(m.text())) errors.push(m.text()); });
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
      window.__said = []; window.__drops = 0; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__R = 0.99; Math.random = () => __R;                          // 0.99: no blow is slipped; 0: every swing of yours lands
      // you in an open field, looking north (or on another map, or another way)
      window.__stage = (o) => {
        o = o || {}; loadMap(o.map || 'clearing', { x: o.x || 12.5, y: o.y || 20.5, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0;
        if (!o.keep) for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; __said.length = 0; window.__e = null; window.__all = [];
        for (const k of ['p225_seen', 'p225_saved']) delete G.flags[k]; G.rootWard = 0; G.murmurT = 0; G.whistleT = 0; G.shriekMsgT = 0; if (window.DROWNED225) DROWNED225.reset();
      };
      // a foe `f` paces before you and `s` to your right (behind you and to your left, less than nothing)
      window.__foe = (type, f, s, o) => {
        const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o || {}));
        e.state = (o && o.state) || 'idle'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = (o && o.hp) || 1000; G.ents.push(e); __all.push(e); window.__e = __e || e; return e;
      };
      window.__k = (e) => { e = e || __e; if (e.stun > 0) return 'stun'; const s = FIGHTS225.show(e), k = s ? s.mv || s.stand || s.walk : '-'; return k.replace(/^(loop|stop|wrist|cast).*/, '$1'); };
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
      window.__people = () => G.ents.filter((q) => q.m225p && !q.hidden);
      // awake, `f` paces before you, its last sound at (x, y) or where you stand
      window.__awake = (f, s, o) => { const e = __foe('drowned', f, s, Object.assign({ state: 'chase' }, o || {})); update(1 / 60); return e; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- at its loop
    await step('at its loop it does not notice you, however near, before its face and in the light', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 0.9, 0); e.gaze = e.facing = Math.PI / 2; __run(6); return { k: __k(), st: e.state, hp: G.player.hp, noise: G.noise, moved: Math.hypot(e.x - 12.5, e.y - 19.6), shows: FIGHTS225.show(e).mv, said: __said.slice() }; });
      assert.ok(r.k === 'loop' && r.st === 'idle' && r.hp === 400 && r.moved < 0.01 && /^loop[0-4]$/.test(r.shows), JSON.stringify(r)); assert.ok(r.said.filter((t) => /has not noticed you/.test(t)).length === 1, JSON.stringify(r.said));
    });
    await step('no two of them do the same thing while there is another left to do', async () => {
      const r = await Q(() => { __stage(); const L = []; const N = FIGS225A.loops; for (let i = 0; i < N + 1; i++) L.push(__foe('drowned', 1 + i * 0.6, 0)); __run(0.1); return { a: L.map((e) => FIGHTS225.show(e).mv), N }; });
      assert.ok(r.N >= 5 && new Set(r.a.slice(0, r.N)).size === r.N && r.a[r.N] === r.a[0], JSON.stringify(r));
    });
    await step('across the whole game as many different gestures are met as there can be; and everything it can be at has its words and its line', async () => {
      const r = await Q(() => { const L = []; for (const id in G.maps) if (G.maps[id].entities.some((e) => e.kind === 'enemy' && (ENEMIES[e.type] || {}).own === 'drowned')) { loadMap(id, G.maps[id].spawn || { x: 3, y: 3, dir: 0 }); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy' && e.def && e.def.own === 'drowned') L.push([id, +FIGHTS225.show(e).mv.slice(4)]); } const T = DROWNED225.TX, N = FIGS225A.names.slice(0, FIGS225A.loops); return { L, N: FIGS225A.loops, no: N.filter((k) => !T.words[k] || !T.left[k]) }; });
      assert.deepEqual(r.no, []); const k = r.L.map((q) => q[1]); assert.equal(new Set(k).size, Math.min(r.N, k.length), JSON.stringify(r.L)); const grove = r.L.filter((q) => q[0] === 'whispergrove').map((q) => q[1]); assert.ok(grove.length === 3 && !grove.includes(1) && !grove.includes(2), 'the Grove has its own table-setter and lamplighter ' + grove);
    });
    await step('a companion\'s fighting is heard where he stands, not at your feet; and a change in what health is, is not a wound', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('drowned', 1, 0); __run(0.1); interact(); __run(0.4); const f = partyEnt; const him = { x: Engine.cam.x, y: Engine.cam.y - 12 }; partyEnt = () => him; partyNoise(0.8); __run(0.1); o.far = __k(); him.y = Engine.cam.y - 3; const g = __foe('drowned', 3, 1); __run(0.1); partyNoise(0.8); o.near = [g.m225e && g.m225e.y]; o.y = him.y; partyEnt = f; __stage(); const h = __foe('drowned', 3, 0, { hp: 26 }); __run(0.1); h.hpMax = 39; __run(0.2); o.rescaled = __k(h); h.hpMax = 26; h.hp = 26; __run(0.2); o.back = __k(h); return o; });
      assert.ok(r.far === 'wrist' && Math.abs(r.near[0] - r.y) < 0.01 && r.rescaled === 'loop' && r.back === 'loop', JSON.stringify(r));
    });
    await step('now and then it says three or four words, to nobody', async () => {
      const r = await Q(() => { __stage(); __foe('drowned', 2, 0); __run(26); const L = __said.filter((t) => Object.values(DROWNED225.TX.words).some((w) => t.includes(w))); return { n: L.length, L: Object.values(DROWNED225.TX.words).map((w) => w.replace(/[^\w' ]/g, '').trim().split(/\s+/).length) }; });
      assert.ok(r.n >= 2 && r.n <= 4 && r.L.length >= 16 && r.L.every((n) => n >= 3 && n <= 4), JSON.stringify(r));
    });
    await step('walking past at arm\'s length wakes nothing; running past does', async () => {
      const r = await Q(() => { const go = (run) => { __stage({ y: 24.5 }); const e = __foe('drowned', 3.5, 0.75); const L = new Set(); G.keys = { w: true, shift: !!run }; for (let i = 0; i < 60 * (run ? 1.1 : 2); i++) { update(1 / 60); L.add(__k()); } G.keys = {}; return [[...L], 24.5 - Engine.cam.y, e.state]; }; return { walk: go(false), run: go(true) }; });
      assert.deepEqual(r.walk[0], ['loop']); assert.ok(r.walk[1] > 4, 'he went right past ' + r.walk[1]); assert.ok(r.run[0].includes('stop'), JSON.stringify(r));
    });
    await step('running is heard within about five paces and not at seven', async () => {
      const r = await Q(() => { const at = (d) => { __stage(); __foe('drowned', -d, 0); let woke = false; G.keys = { a: true, shift: true }; for (let i = 0; i < 24; i++) { update(1 / 60); if (__k() !== 'loop') woke = true; } G.keys = {}; return woke; }; return [at(3), at(4.3), at(7)]; });
      assert.deepEqual(r, [true, true, false]);
    });
    await step('a blow at the air, a Song and a shot beside it are heard', async () => {
      const r = await Q(() => { const o = {}; const go = (fn) => { __stage(); const e = __foe('drowned', 0, 2.2); fn(); let k = 'loop'; for (let i = 0; i < 40; i++) { update(1 / 60); if (__k() !== 'loop') k = __k(); } return k; };
        o.blow = go(() => attack('slash right')); o.murmur = go(() => castSong('murmur')); o.song = go(() => castSong('tending')); o.shot = go(() => { const p = G.player; if (!p.weapons.includes('crossbow')) p.weapons.push('crossbow'); p.weapon = p.weapons.indexOf('crossbow'); p.bolts = 5; attack('thrust'); }); o.none = go(() => { }); return o; });
      assert.deepEqual(r, { blow: 'stop', murmur: 'stop', song: 'stop', shot: 'stop', none: 'loop' });
    });
    await step('struck, it screams at once, and is after the place the blow came from', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 1.1, 0); __R = 0; attack('chop down'); const t = __until(() => __k() === 'scream', 2); const o = { t, st: e.state, hurt: e.hp < 1000, ear: [e.m225e.x, e.m225e.y] }; return o; });
      assert.ok(r.t >= 0 && r.t < 0.4 && r.st === 'chase' && r.hurt && Math.hypot(r.ear[0] - 12.5, r.ear[1] - 20.5) < 0.6, JSON.stringify(r));
    });

    // ---- the stop, and the scream
    await step('the stop is a second: be quiet, and it takes the gesture up again and forgets it', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 0, 2.2); attack('slash right'); const o = {}; o.on = __until(() => __k() === 'stop', 1); o.t = __until(() => __k() !== 'stop', 3); o.k = __k(); o.st = e.state; __run(6); o.k2 = __k(); o.noise = G.noise; o.said = __said.slice(); return o; });
      assert.ok(r.on >= 0 && r.t > 0.95 && r.t < 1.05 && r.k === 'loop' && r.st === 'idle' && r.k2 === 'loop', JSON.stringify(r)); assert.ok(!said(r, /seventy/) && said(r, /goes back to/), JSON.stringify(r.said));
    });
    await step('a new noise in that second: it throws back its head for 0.6 s and screams once, three noise as before', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 0, 2.2); const o = {}; attack('slash right'); __until(() => __k() === 'stop', 1); __run(0.6); G.attack.t = 0; attack('slash left'); o.a = __until(() => __k() === 'scream', 2); __run(0.55); G.noise = 1; const n = G.noise; o.b = __until(() => __k() === 'cast', 2); o.loud = G.noise - n; o.st = e.state; o.said = __said.filter((t) => /seventy voices/.test(t)); for (let i = 0; i < 6; i++) { G.attack.t = 0; attack('slash left'); __run(0.8); } o.n = DROWNED225.S.st.screams; return o; });
      assert.ok(r.a > 0.3 && r.a < 0.5 && r.b < 0.1 && r.loud > 2.7 && r.loud <= 3 && r.st === 'chase' && r.said.length === 1 && !/sees you/.test(r.said[0]) && r.n === 1, JSON.stringify(r));
    });
    // two of them, the first made to scream; what the second does
    await Q(() => { window.__scream = (how) => { __stage(); const a = __foe('drowned', 0, 2), b = __foe('drowned', 0, 9.2); const n0 = DROWNED225.S.st.screams; __run(0.05); a.hp -= 1; __until(() => __k(a) === 'scream', 1); if (how) how(a, b); const L = []; for (let i = 0; i < 60 * 1.3; i++) { update(1 / 60); if (L[L.length - 1] !== __k(b)) L.push(__k(b)); } __run(1.2); return { L, a: __k(a), b: __k(b), n: DROWNED225.S.st.screams - n0, said: __said.slice(), noise: G.noise }; }; });
    await step('its scream makes the others stop and listen, once; if you are quiet they go back to their gestures and do not scream', async () => {
      const r = await Q(() => __scream()); assert.ok(r.L.join() === 'loop,stop' && r.b === 'loop' && r.n === 1, JSON.stringify(r));
    });
    await step('struck in those 0.6 s it does not come; nor in a stagger', async () => {
      const r = await Q(() => ({ hit: __scream((a) => { __run(0.2); a.hp -= 3; }), stun: __scream((a) => { __run(0.2); a.stun = 0.4; }) }));
      for (const k of ['hit', 'stun']) assert.ok(r[k].L.join() === 'loop' && r[k].n === 0 && !said(r[k], /seventy/) && said(r[k], /never comes/), k + JSON.stringify(r[k]));
    });
    await step('under the water nothing comes out of it but silver; with the Lead Ear-Cups it does not carry: nobody is woken by either', async () => {
      const r = await Q(() => { const o = {}; const w = DEEP16.swimming; o.cups = __scream((a) => { if (!G.has('a_p114g_cups')) G.give('a_p114g_cups'); G.player.armor.head = 'a_p114g_cups'; G.noise = 1; }); o.cupsNoise = o.cups.noise; G.player.armor = {}; DEEP16.swimming = () => true; o.water = __scream(); DEEP16.swimming = w; return o; });
      assert.ok(r.cups.L.join() === 'loop' && r.cups.noise < 1.6, JSON.stringify(r.cups)); assert.equal(r.water.L.join(), 'loop');
    });

    // ---- awake
    await step('it goes to the place of your last sound, and flings its arms at it: 0.5 s to see it coming, 3 to 8', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __awake(4, 0); o.t = __until(() => __k() === 'thrown', 8); o.d = __d(); const h = G.player.hp; o.tell = __until(() => G.player.hp < h, 2); o.lost = h - G.player.hp; __until(() => __k() !== 'thrown', 2); return o; });
      assert.ok(r.t > 1.5 && r.t < 3.5 && r.d <= 1.1 && r.tell > 0.45 && r.tell < 0.56 && r.lost >= 3 && r.lost <= 8, JSON.stringify(r));
    });
    await step('off that spot, quietly, and they come down where you were, not on you; and it does not know where you are', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __awake(3, 0); __until(() => __k() === 'thrown', 8); const g = e.m225; __walk('d', 0.45); o.at = [g.x, g.y]; o.me = [Engine.cam.x, Engine.cam.y]; o.d = __d(); __run(5); o.hp = G.player.hp; o.k = __k(); o.st = e.state; o.said = __said.slice(); return o; });
      assert.ok(Math.hypot(r.at[0] - 12.5, r.at[1] - 20.5) < 0.05 && r.hp === 400 && r.k === 'loop' && r.st === 'idle' && said(r, /where you were/), JSON.stringify(r));
    });
    await step('stay where they fell on you, and it has you again; a parry turns the arms aside and staggers it', async () => {
      const r = await Q(() => { const o = {}; __stage(); __awake(1.0, 0); let h = 400, n = 0; const T = []; for (let i = 0; i < 60 * 6; i++) { update(1 / 60); if (G.player.hp < h) { h = G.player.hp; T.push(i / 60); } } o.n = T.length; o.gap = T.length > 1 ? T[1] - T[0] : 0; __stage(); const e = __awake(1.0, 0); __until(() => __k() === 'thrown', 3); __run(0.38); triggerBlock(); __run(0.2); o.par = 400 - G.player.hp; o.stun = e.stun; return o; });
      assert.ok(r.n >= 4 && r.n <= 6 && r.gap > 0.95 && r.gap < 1.4 && r.par === 0 && r.stun > 0.5, JSON.stringify(r));
    });
    await step('three seconds of quiet and it forgets you; its own scream does not count, nor do your footsteps', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __awake(6, 0); e.m225e = null; e.m225q = 0; G.keys = { d: true }; o.t = __until(() => __k() === 'loop', 6); G.keys = {}; o.st = e.state; __stage(); const f = __foe('drowned', 0, 6); __run(0.05); f.hp -= 1; __until(() => __k(f) === 'cast', 2); o.t2 = __until(() => __k(f) === 'loop', 6); return o; });
      assert.ok(r.t > 2.8 && r.t < 3.1 && r.st === 'idle' && r.t2 > 2.8 && r.t2 < 3.1, JSON.stringify(r));
    });
    await step('a thrown stone and the lure reed draw it to where they fall, asleep or awake', async () => {
      const r = await Q(() => { const o = {}; const go = (id, how) => { __stage(); G.give(id, 2); G.throwReady = 0; const e = how(); const p = distractionImpact(id); throwDistraction(id); update(1 / 60); const L = [__k()]; let near = 9; for (let i = 0; i < 60 * 8; i++) { update(1 / 60); near = Math.min(near, Math.hypot(e.x - p.x, e.y - p.y)); if (L[L.length - 1] !== __k()) L.push(__k()); } return { L: L.join(), near, hp: G.player.hp }; };
        o.asleep = go('pebble', () => __foe('drowned', 3, 4)); o.awake = go('pebble', () => { const e = __foe('drowned', 1, 5, { state: 'chase' }); update(1 / 60); e.m225e = null; return e; }); o.lure = go('p9_reed_lure', () => { const e = __foe('drowned', 1, 5, { state: 'chase' }); update(1 / 60); e.m225e = null; return e; }); return o; });
      assert.ok(/^stop,loop$/.test(r.asleep.L) && r.asleep.hp === 400, JSON.stringify(r)); assert.ok(r.awake.near < 1.2 && /thrown/.test(r.awake.L) && r.awake.hp === 400, JSON.stringify(r)); assert.ok(r.lure.near < 1.2 && !/loop/.test(r.lure.L) && r.lure.hp === 400, JSON.stringify(r));
    });
    await step('glass and the Root Note keep it off you, as before; and the Falling Fifth holds it', async () => {
      const r = await Q(() => { const o = {}; __stage(); G.player.glassed = true; let e = __awake(2, 0); let near = 9; for (let i = 0; i < 180; i++) { update(1 / 60); near = Math.min(near, __d()); } o.glass = [near, G.player.hp]; G.player.glassed = false; __stage(); G.rootWard = 12; e = __awake(2, 0); __run(2.5); o.ward = [__d(), G.player.hp]; __stage(); e = __awake(3, 0); G.player.voice = 60; if (!G.player.songs.includes('fifth')) G.player.songs.push('fifth'); castSong('fifth'); update(1 / 60); o.stun = e.stun; const y = e.y; __run(3); o.still = e.y - y; return o; });
      assert.ok(r.glass[0] > 1.5 && r.glass[1] === 400 && r.ward[0] > 2 && r.ward[1] === 400 && r.stun > 4 && Math.abs(r.still) < 0.01, JSON.stringify(r));
    });
    await step('sent at you (the arena, the road, a co-op alarm), it starts awake, and does not scream', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 4, 0, { state: 'chase' }); update(1 / 60); const k = __k(); return { k, hit: __until(() => G.player.hp < 400, 8), n: __said.filter((t) => /seventy/.test(t)).length }; });
      assert.ok(r.k === 'cast' && r.hit > 1 && r.n === 0, JSON.stringify(r));
    });

    // ---- the wrist
    await Q(() => { window.__wrist = (how, sec) => { __stage(); const e = __foe('drowned', 1.0, 0); __run(0.3); interact(); const k = __k(); if (how) { __run(0.5); how(e); } __run(sec == null ? 1.3 : sec); return { k, after: __k(e), hid: !!e.hidden, dead: !!e.dead, st: e.state, people: __people().length, said: __said.slice(), saved: G.flags.p225_saved || 0, e }; }; });
    await step('take its wrist from the loop, hold still for 1.2 s, and the thing comes out of it; the person is left standing at the gesture, for good', async () => {
      const r = await Q(() => { const o = {}; const xp0 = G.player.xp, lv = G.player.level, k0 = G.player.kills; const a = __wrist(null, 0); o.k = a.k; o.t = __until(() => __people().length > 0, 3); const g = __people()[0]; o.mv = g.m225p.mv; o.xp = G.player.level === lv ? G.player.xp - xp0 : -1; o.kills = G.player.kills - k0; o.said = __said.slice(); __run(1.6); o.then = g.m225p.mv; __run(10); o.end = g.m225p.mv; o.n = __people().length; o.saved = G.flags.p225_saved; o.st = __e.state; return o; });
      assert.ok(r.k === 'wrist' && r.t > 1.15 && r.t < 1.25 && r.mv === 'out' && /^loop\d+$/.test(r.then) && r.end === r.then && r.n === 1, JSON.stringify(r)); assert.ok((r.xp === 22 || r.xp === -1) && r.kills === 0 && r.saved === 1 && r.st === 'saved' && said(r, /It is still a Hollow\. It is only that nobody else is in it now\./) && !said(r, /burst/), JSON.stringify(r));
    });
    await step('and from its cast, when it has not heard you for 0.6 s, and not before', async () => {
      const r = await Q(() => { const go = (q) => { __stage(); const e = __awake(1.0, 0.0); e.m225 = { k: 'cast', t: 0, dur: 1 }; e.m225e = { x: 12.5, y: 23, who: 'host', fresh: false }; e.m225u = q; interact(); const k = __k(); __run(1.35); return [k, __people().length]; }; return [go(0.3), go(0.8)]; });
      assert.ok(r[0][0] !== 'wrist' && r[0][1] === 0 && r[1][0] === 'wrist' && r[1][1] === 1, JSON.stringify(r));
    });
    await step('it is broken by a step, by a noise, by a blow, by a second foe; and what is in it wakes', async () => {
      const r = await Q(() => { const o = {}; o.step = __wrist(() => __walk('d', 0.3)); o.noise = __wrist(() => addNoise(1)); o.blow = __wrist((e) => { e.hp -= 4; }); o.foe = __wrist(() => { G.player.hp -= 6; }); o.stun = __wrist((e) => { e.stun = 0.3; }); for (const k in o) delete o[k].e; return o; });
      for (const k in r) assert.ok(r[k].k === 'wrist' && r[k].people === 0 && r[k].st === 'chase' && !r[k].hid, k + ' ' + JSON.stringify(r[k])); assert.ok(said(r.step, /lose the wrist/) && said(r.step, /seventy/), JSON.stringify(r.step));
    });
    await step('out of reach, behind your back, or listening, there is no wrist to take; and the hint at the crosshair says when there is', async () => {
      const r = await Q(() => { const o = {}; const at = (f, s, d) => { __stage(); __foe('drowned', f, s); __run(0.2); if (d) Engine.cam.dir += d; const p = DROWNED225.prompt(); interact(); return [__k(), !!p]; }; o.far = at(2.4, 0); o.back = at(-1, 0); o.near = at(1, 0); __stage(); __foe('drowned', 1, 0); addNoise(1); update(1 / 60); interact(); o.stop = [__k(), !!DROWNED225.prompt()]; o.said = __said.slice(); return o; });
      assert.deepEqual([r.far, r.back, r.near, r.stop], [['loop', false], ['loop', false], ['wrist', true], ['stop', false]]); assert.ok(said(r, /is listening/));
    });
    await step('the Root Note sung within four, and its reed, do the same without the hand', async () => {
      const r = await Q(() => { const o = {}; const go = (d, fn) => { __stage(); const e = __foe('drowned', d, 0); __run(0.1); fn(); __run(0.2); return [__people().length, e.state, __k(e)]; }; if (!G.player.songs.includes('root')) G.player.songs.push('root'); const sing = () => { G.player.voice = 60; castSong('root'); }, reed = () => { G.give('p9_reed_root', 1); useItem({ id: 'p9_reed_root' }); G.state = 'play'; }; o.song = go(3.5, sing); o.songFar = go(4.6, sing); o.reed = go(3, reed); o.reedFar = go(6, reed); return o; });
      assert.ok(r.song[0] === 1 && r.song[1] === 'saved' && r.songFar[0] === 0 && r.reed[0] === 1 && r.reedFar[0] === 0 && r.reedFar[2] === 'loop', JSON.stringify(r));
    });

    // ---- saved, for good
    await step('saved, it cannot be struck, shot, sung at, robbed, counted as a foe, or found as a body', async () => {
      const r = await Q(() => { const a = __wrist(); __run(2); const g = __people()[0], o = { foes: G.ents.filter((q) => q.kind === 'enemy' && !q.dead && !q.hidden).length, kind: g.kind, corpse: !!g.corpse, use: g.use || null, body: !!bodyTarget(), purse: !!pickpocketTarget(), fx: !!g.transient }; __said.length = 0; __R = 0; attack('chop down'); __run(0.6); o.swing = __said.join('|'); G.player.voice = 60; castSong('fifth'); __run(0.2); __said.length = 0; const c = Engine.cam; c.dir = Math.atan2(g.y - c.y, g.x - c.x); o.label = g.label; o.n = __people().length; return o; });
      assert.ok(r.foes === 0 && r.kind === 'deco' && !r.corpse && !r.use && !r.body && !r.purse && /nothing but air/.test(r.swing) && r.n === 1 && /Hollow/.test(r.label), JSON.stringify(r));
    });
    await step('it still stands there when you come back, and after a save and a load, on every map that has one', async () => {
      const r = await Q(() => { __stage(); const bad = []; let maps = 0, n = 0; for (const id of Object.keys(G.maps)) { const m = G.maps[id]; if (!m || bad['_' + id]) continue; bad['_' + id] = 1; const L = m.entities.filter((e) => e.kind === 'enemy' && (ENEMIES[e.type] || {}).own === 'drowned'); if (!L.length) continue; maps++; const e = L[L.length - 1]; if (!e.def) hydrate(e); loadMap(id, { x: e.x, y: e.y + 0.01, dir: 0 }); G.state = 'play'; const num = L.length - 1; DROWNED225.free(e, 'host'); __people().length || bad.push([id, 'nobody']); const x = e.x, y = e.y; n++;
          const ok = (w) => { G.state = 'play'; update(1 / 60); const P = __people(); if (P.length !== 1 || Math.hypot(P[0].x - x, P[0].y - y) > 0.01 || (w && !/^loop\d+$/.test(P[0].m225p.mv))) bad.push([id, w, P.length, P[0] && P[0].m225p.mv, num]); const q = G.ents.filter((z) => z.kind === 'enemy' && z.def && z.def.own === 'drowned' && !z.dead); if (q.length !== L.length - 1) bad.push([id, w, 'alive', q.length]); };
          update(1 / 60); loadMap('clearing'); G.state = 'play'; if (__people().length) bad.push([id, 'came along']); loadMap(id, { x: x, y: y, dir: 0 }); ok('back'); const s = JSON.parse(JSON.stringify(snapshotGame())); if (/m225/.test(JSON.stringify(s))) bad.push([id, 'saved too much']); restoreGame(s); G.state = 'play'; ok('load'); }
        return { bad: bad.slice(0, 8), maps, n }; });
      assert.deepEqual(r.bad, []); assert.ok(r.maps >= 4, 'maps with one: ' + r.maps);
    });
    await step('a save made while the thing is coming out of it is a save of one saved; and a forged word in a save makes nobody', async () => {
      const r = await Q(() => { const o = {}; __stage({ map: 'catacombs', x: 5.5, y: 24, keep: true }); const e = G.ents.find((q) => q.type === 'drowned' && Math.hypot(q.x - 5.5, q.y - 25) < 0.5); DROWNED225.free(e, 'host'); update(1 / 60); const s = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(s); G.state = 'play'; update(1 / 60); o.mid = [__people().length, __people()[0] && __people()[0].m225p.mv]; const s2 = JSON.parse(JSON.stringify(snapshotGame())); s2.flags.p225_saved = '<b>'; for (const q of s2.maps.catacombs.ents) if (q.state === 'saved') q.state = '<img src=x>'; restoreGame(s2); G.state = 'play'; update(1 / 60); o.forged = [__people().length, G.flags.p225_saved]; return o; });
      assert.equal(r.mid[0], 1); assert.ok(/^loop/.test(r.mid[1])); assert.equal(r.forged[0], 0); assert.ok(r.forged[1] === undefined || r.forged[1] === 0, JSON.stringify(r));
    });
    await step('what waits on its death goes on when it is saved instead: the arena\'s wave, whoever set it', async () => {
      const r = await Q(() => { __stage(); let n = 0; const e = __foe('drowned', 1, 0); e.onDeath = () => { n++; }; __run(0.2); interact(); __run(1.4); return { n, foes: G.ents.some((o) => o.kind === 'enemy' && !o.dead && !o.hidden) }; });
      assert.deepEqual(r, { n: 1, foes: false });
    });
    await step('nothing in the game asks for a Drowned Hollow to be dead', async () => {
      const r = await Q(() => { __stage(); const bad = []; for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy' && (ENEMIES[e.type] || {}).own === 'drowned' && (e.onDeath || e.requires || e.ambush || e.restore || e.room)) bad.push([id, e.x, e.y]); return bad; });
      assert.deepEqual(r, []);
    });

    // ---- killing it
    await step('killing it still pays, with its own words: the thing bursts, and the Hollow goes down with it', async () => {
      const r = await Q(() => { __stage(); const e = __foe('drowned', 1.0, 0, { hp: 3 }); const k = G.player.kills, x = G.player.xp, lv = G.player.level; __swing(); __run(0.2); const L = __said.filter((t) => /burst/.test(t)); return { dead: e.dead, k: G.player.kills - k, xp: G.player.level === lv ? G.player.xp - x : 22, L, people: __people().length, def: [e.def.hp, e.def.dmg, e.def.speed, e.def.reach, e.def.xp] }; });
      assert.ok(r.dead && r.k === 1 && r.xp === 22 && r.people === 0 && r.L.length === 1 && /What is in the Drowned Hollow bursts.*The Hollow goes down with it\./.test(r.L[0]), JSON.stringify(r)); assert.deepEqual(r.def, [26, [3, 8], 1.4, 1, 22]);
    });
    await step('its Cacophony rules hold: glass counts more, bronze more, iron less, from behind at its loop three times', async () => {
      const r = await Q(() => { const hit = (w, o) => { __stage(); const p = G.player; if (!p.weapons.includes(w)) p.weapons.push(w); p.weapon = p.weapons.indexOf(w); p.attrs.Strength = 0; const e = __foe('drowned', 1.0, 0); __run(0.05); if (o) e.m225f = e.gaze = e.facing = e.m222f = o; else e.m225f = e.gaze = e.facing = e.m222f = Math.PI / 2; __R = 0; attack('chop down'); __run(0.6); __R = 0.99; return 1000 - e.hp; }; return { sword: hit('sword'), mace: hit('mace'), back: hit('sword', -Math.PI / 2) }; });
      assert.ok(r.sword === 2 && r.mace === 6 && r.back === 6, JSON.stringify(r));
    });
    await step('fire burns it and wakes it; a net does not leave it stuck', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('drowned', 3, 0); __run(0.1); e.hp -= 2; __run(0.2); o.k = __k(); for (const k of DROWNED225.LISTS.drowned.slice(1, 6)) { __stage(); const q = __foe('drowned', 1.2, 0, { state: 'chase' }); update(1 / 60); q.m225 = { k, t: 0.05, dur: 1, x: 12.5, y: 20.5, who: 'host', hx: 12.5, hy: 20.5, hp: 400 }; q._p12net = 1; __run(0.3); q._p12net = 0; __run(4); if (!/loop|cast|thrown|stop/.test(__k(q)) || q.state === 'passive') o[k] = [__k(q), q.state]; } return o; });
      assert.deepEqual(r, { k: 'scream' });
    });

    // ---- the whole of it
    await step('two of them in one room: one is taken by the wrist, and the other never knows', async () => {
      const r = await Q(() => { __stage(); const a = __foe('drowned', 1, 0), b = __foe('drowned', 1.6, 1.4); __run(0.2); interact(); __run(3); return { a: a.state, b: __k(b), p: __people().length, foes: G.ents.filter((q) => q.kind === 'enemy' && !q.dead && !q.hidden).length }; });
      assert.deepEqual(r, { a: 'saved', b: 'loop', p: 1, foes: 1 });
    });
    await step('every act it can be in has its name in the list, and is sent as it is', async () => {
      const r = await Q(() => { __stage(); const bad = [], e = __foe('drowned', 3, 0, { state: 'chase' }); update(1 / 60); for (const k of DROWNED225.LISTS.drowned) { e.m225 = { k, t: 0.1, dur: 1 }; e.state = /loop|stop/.test(k) ? 'idle' : 'chase'; const s = FIGHTS225.show(e), n = s.mv || s.stand, c = FIGHTS225.code(e); if (!n.startsWith(k) || c < 1 || c > 31) bad.push([k, n, c]); const q = { kind: 'enemy', def: e.def }; FIGHTS225.heard(q, c); if (!q._m225g || q._m225g.k !== k) bad.push([k, 'heard', q._m225g]); } return { bad, L: DROWNED225.LISTS.drowned }; });
      assert.deepEqual(r.bad, []); assert.deepEqual(r.L, ['loop', 'stop', 'scream', 'thrown', 'cast', 'wrist', 'out']);
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const go = () => { __stage(); for (const [f, s] of [[4, 0], [3, 3], [-4, 1]]) __foe('drowned', f, s, { state: 'chase' }); for (let i = 0; i < 60 * 12; i++) { Engine.cam.dir += 0.004; if (i % 90 === 0) { G.attack.t = 0; attack('slash left'); } update(1 / 60); } return JSON.stringify([__all.map((e) => [e.x, e.y, __k(e)]), G.player.hp]); }; return [go(), go()]; });
      assert.equal(r[0], r[1]);
    });
    await step('nothing is left on you by any of it: death, another map, a load, in the middle of the wrist', async () => {
      const r = await Q(() => { const o = {}; const move = () => { const x = Engine.cam.x, y = Engine.cam.y; __walk('w', 0.4); __walk('d', 0.4); return Math.hypot(Engine.cam.x - x, Engine.cam.y - y) > 0.5; }; __wrist(null, 0.4); loadMap('clearing', { x: 12.5, y: 20.5, dir: 0 }); G.state = 'play'; o.map = move(); __wrist(null, 0.4); const s = snapshotGame(); restoreGame(s); G.state = 'play'; o.load = move(); __wrist(null, 0.4); G.player.hp = 1; damagePlayer(50, 'a test'); o.dead = G.dead; G.state = 'dead'; update(1 / 60); document.querySelector('#death') && document.querySelector('#death').classList.remove('on'); G.dead = false; G.state = 'play'; G.player.hp = 400; o.after = move(); return o; });
      assert.deepEqual(r, { map: true, load: true, dead: true, after: true });
    });
    await step('it is never in a wall or off the floor: in the Grove, the crypt and the Deep Woods, drawn about by noise', async () => {
      const r = await Q(() => { const bad = []; let n = 0, far = 0; for (const [id, x, y] of [['whispergrove', 36, 28.6], ['catacombs', 15.5, 27.2], ['catacombs', 5.5, 26.5], ['deepwoods', 15.2, 31.4]]) { const m = G.maps[id]; if (m.isBlocked(x | 0, y | 0)) { bad.push([id, 'no floor']); continue; } __stage({ map: id, x, y, keep: true }); const L = G.ents.filter((e) => e.type === 'drowned'); for (const e of G.ents) if (e.kind === 'enemy' && e.type !== 'drowned') e.hidden = true; const at = L.map((e) => [e.x, e.y]); for (const e of L) { e.state = 'chase'; } for (let i = 0; i < 60 * 14; i++) { if (i % 60 === 0) { const a = i / 60 * 1.7; const e = L[0]; for (const q of L) q.m225e = { x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, who: 'host', fresh: true }, q.m225q = 0; } update(1 / 60); G.state = 'play'; G.player.hp = 400; for (const e of L) { n++; if (m.isBlocked((e.x - 0.2) | 0, e.y | 0) || m.isBlocked((e.x + 0.2) | 0, e.y | 0)) bad.push([id, e.x, e.y]); } } L.forEach((e, i) => { if (Math.hypot(e.x - at[i][0], e.y - at[i][1]) > 1) far++; }); for (const e of G.ents) if (e.kind === 'enemy' && e.type !== 'drowned') e.hidden = false; } return { bad: bad.slice(0, 4), n, far }; });
      assert.deepEqual(r.bad, []); assert.ok(r.n > 5000 && r.far >= 4, JSON.stringify(r));
    });
    await step('a wall between it and your last sound does not stop it: it finds the way round', async () => {
      const r = await Q(() => { __stage(); const m = G.map, was = []; for (let x = 9; x <= 15; x++) { was.push([x, m.get(x, 18)]); m.set(x, 18, WALL('t_stone')); } const e = __foe('drowned', 4, 0, { state: 'chase' }); let hit = -1; for (let i = 0; i < 60 * 14 && hit < 0; i++) { if (i % 60 === 0) addNoise(4); update(1 / 60); if (G.player.hp < 400) hit = i / 60; } for (const [x, c] of was) m.set(x, 18, c); return hit; });
      assert.ok(r > 2 && r < 13, String(r));
    });

    // ---- the bench: eight seeded fights each, two of them sent at you; the same players on the page of the old fight (OLD_URL)
    //   careless  goes at the nearest and swings until it is down      careful  strikes when the arms have come down, and steps off the spot first
    //   idle      does nothing                                       kind     goes quietly, waits, and takes the wrist
    const BENCH = () => {
      window.__bench = (kind, n) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
        __stage(__field()); const p = G.player; for (const [f, s] of [[3 + rnd(), rnd() * 2 - 1], [4 + rnd(), 2 + rnd()]]) __foe('drowned', f, s, { hp: 26, state: 'chase' }); Math.random = rnd; let lost = 0, t = 0, off = 0, side = 'd'; const on = (e) => !e.dead && !e.hidden;
        for (; t < 60 * (kind === 'idle' ? 20 : 90) && __all.some(on); t++) {
          G.keys = {}; p.hp = p.hpMax = 4000; let e = null, bd = 1e9; for (const q of __all) if (on(q) && __d(q) < bd) { bd = __d(q); e = q; }
          const k = e.m225 ? e.m225.k : e.s200 === 'wind' ? 'thrown' : '', da = normAng(Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x) - Engine.cam.dir); if (kind !== 'idle') Engine.cam.dir += clamp(da, -0.067, 0.067);
          if (kind === 'careless') { if (bd > 1.1) G.keys = { w: true }; if (bd < 1.55 && Math.abs(da) < 0.4 && G.attack.t <= 0) attack('slash right'); }
          if (kind === 'careful') { if (k === 'thrown' && !(e.m225 && e.m225.hit) && bd < 1.9) off = 0.12; if (off > 0) { off -= 1 / 60; G.keys = { s: true, [side]: true }; } else if (bd > 1.25) G.keys = { w: true }; else if (Math.abs(da) < 0.4 && G.attack.t <= 0) attack('slash right'); }
          if (kind === 'kind') { if (k === 'thrown' && !(e.m225 && e.m225.hit) && bd < 1.9) G.keys = { s: true, d: true }; else if (!e.m225) { if (bd > 1.1) G.keys = { w: true }; else if (G.attack.t <= 0) attack('slash right'); } else if (k !== 'wrist') { const calm = k === 'loop' || (k === 'cast' && e.m225u > 0.7); if (calm && bd < 1.2 && Math.abs(da) < 0.4) { __run(0.15); interact(); } else if (calm && bd > 1.1) G.keys = { w: true }; } }
          update(1 / 60); G.state = 'play'; lost += Math.max(0, 4000 - p.hp); for (const q of G.ents) if (q.kind === 'enemy' && !__all.includes(q)) q.dead = q.hidden = true;
        }
        G.keys = {}; Math.random = R0; return [Math.round(t / 60), __all.filter((e) => !on(e)).length, Math.round(lost)];
      };
    };
    await step('the table: fair, not easy', async () => {
      await Q(BENCH); const r = await Q(() => { const o = {}; for (const k of ['careless', 'careful', 'idle', 'kind']) { o[k] = []; for (let n = 1; n <= 8; n++) o[k].push(__bench(k, n)); } return o; }); const mean = (L, i) => L.reduce((a, q) => a + q[i], 0) / L.length;
      for (const k in r) console.log('  ' + k.padEnd(9) + ' s ' + mean(r[k], 0).toFixed(0).padStart(3) + '  ended ' + mean(r[k], 1).toFixed(1) + '  lost ' + mean(r[k], 2).toFixed(1).padStart(5) + '   ' + r[k].map((q) => q.join('/')).join(' '));
      const lost = (k) => mean(r[k], 2); assert.ok(r.careless.every((q) => q[1] === 2) && r.careful.every((q) => q[1] === 2) && r.kind.every((q) => q[1] === 2)); assert.ok(lost('careless') >= 12 && lost('careless') <= 45, 'careless ' + lost('careless')); assert.ok(lost('careful') < lost('careless') * 0.5 && lost('kind') <= 8, 'careful ' + lost('careful') + ' kind ' + lost('kind')); assert.ok(lost('idle') > 50, 'idle ' + lost('idle'));
    });
    await step('what a step costs, with four of them', async () => {
      const r = await Q(() => { const o = {}; for (const st of ['idle', 'chase']) { __stage(); for (const [f, s] of [[4, 0], [3, 3], [-4, 1], [1, -4]]) __foe('drowned', f, s, { state: st }); const a = []; for (let i = 0; i < 600; i++) { if (st === 'chase' && i % 60 === 0) addNoise(3); const p = performance.now(); for (const e of __all) enemyUpdate(e, 1 / 60); a.push(performance.now() - p); update(1 / 60); G.player.hp = 400; } a.sort((x, y) => x - y); o[st] = [a[300], a[570]].map((q) => +q.toFixed(3)); } return o; });
      console.log('  four of them, ms a step (median, 95th):', JSON.stringify(r)); assert.ok(r.idle[0] < 0.6 && r.chase[0] < 0.8, JSON.stringify(r));
    });
    await step('no page errors, and nothing said by the module to the console', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL (stopped) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exitCode = failed ? 1 : 0;
})();
