// test/stray226.test.js — Phase 226: the Stray in Magazine Four (js/stray226.js): a blow to each line of its song, and none to the line
// that is missing.
//   PREVIEW_URL=http://127.0.0.1:3938 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/stray226.test.js [part of a name]
//   BENCH=1 prints the health lost to a round of the song; it runs against an older copy of the game too.
// Seams: update(), G.keys, attack(), triggerBlock(), castSong(), the event's buttons, G.player.hp, the foe's place and state, msg(),
// FIGHTS225.show(e), loadMap(). Never starts a server.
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
      // the magazine, and the Stray at its post; you `f` cells south of it, looking at it, at the moment `u` of its round
      window.__mag = (f, u, o) => { o = o || {}; for (const k of ['p100_stray', 'p100_kdrop', 'p100_words', 'p100_seen']) G.flags[k] = 0; loadMap(RIFT100.HALLS, { x: RIFT100.Q.stray[0], y: RIFT100.Q.stray[1] + (f || 2), dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; Math.random = () => __R; const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax = 200; p.armor = {}; if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword'); G.attack.t = 0; UPG.blocking = false; UPG.parryCool = UPG.parryWindow = 0; G.vel.x = G.vel.y = 0; for (const q of G.ents) if (q.companion) q.hidden = true; RIFT100.sync(); window.__e = G.ents.find((q) => q._p100 === 'stray'); __e.x = RIFT100.Q.stray[0]; __e.y = RIFT100.Q.stray[1]; __e.hp = 900; __e.stun = 0; __e.m222f = null; if (!o.asleep) { __e.state = 'chase'; __e.alertT = 9; } update(1 / 60); RIFT100.setStray(u || 0); __said.length = 0; return __e; };
      window.__u = () => RIFT100.state().sClock % 16;
      // ---- the bench: three rounds of the song (48 s), a stand-in for a player who turns no faster than a thumb does. careless: walks up and
      // swings; careful: steps back from what goes back, and aside from what goes up; idle: stands. Gives the health lost in a round
      window.__bout = (kind, n) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); const e = __mag(2.2 + rnd(), 0), c = Engine.cam, p = G.player; c.x += rnd() * 1.4 - 0.7; Math.random = rnd; let lost = 0; const side = rnd() < 0.5 ? 'a' : 'd';
        for (let t = 0; t < 60 * 48; t++) {
          G.keys = {}; p.hp = p.hpMax = 4000; const d = __d(e), a = Math.atan2(e.y - c.y, e.x - c.x), da = normAng(a - c.dir), s = typeof STRAY226 !== 'undefined' ? FIGHTS225.show(e) : null, k = s && s.mv, before = s && s.u < 0.8;
          if (kind !== 'idle') { c.dir += clamp(da, -0.067, 0.067); let go = d > 1.15 && Math.abs(da) < 0.6 ? 'w' : null, hit = d < 1.6 && Math.abs(da) < 0.45; if (kind === 'careful') { if (e.s200 === 'wind') { go = 's'; hit = false; } if (k === 'sweep' && before && d < 2.3) go = 's'; if (k === 'chop' && before) go = s.u > 0.45 ? side : go; if (k === 'sweep' && before && d >= 2.3) go = null; } if (go) G.keys = { [go]: true }; if (hit && G.attack.t <= 0) attack('slash right'); }
          update(1 / 60); G.state = 'play'; if (p.hp < p.hpMax) lost += p.hpMax - p.hp;
        }
        G.keys = {}; Math.random = R0; return Math.round(lost / 3 * 10) / 10;
      };
      window.__table = (seeds) => { const o = {}; for (const k of ['careless', 'careful', 'idle']) { const L = []; for (let n = 1; n <= seeds; n++) L.push(__bout(k, n)); o[k] = { round: +(L.reduce((a, q) => a + q, 0) / L.length).toFixed(1), each: L.join() }; } return o; };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    if (process.env.BENCH) { const r = await Q(() => __table(8)); for (const k in r) console.log('   ' + k.padEnd(9), JSON.stringify(r[k])); await browser.close(); return; }
    const RT = await Q(() => RIFT100.TX);
    await step('one round: two sweeps, two chops, a blow that breaks off, the gap, and from the top; stand at its reach and each lands once', async () => {
      const r = await Q(() => { __mag(1.6, 0); __e.def = Object.assign({}, __e.def, { speed: 0 }); const L = __acts(17), hp = 400 - G.player.hp; return { L, hp, said: __said.slice() }; });
      console.log('   ', JSON.stringify(r.L), 'lost', r.hp); const k = r.L.filter((q) => q[0] !== 'stand' && q[0] !== '-').map((q) => q[0]); assert.deepEqual(k.slice(0, 6), ['sweep', 'sweep', 'chop', 'chop', 'break', 'gap']); assert.ok(/sweep|beat/.test(k[6]), k[6]); assert.ok(r.said.includes(RT.line1) && r.said.includes(RT.lineGap));
      const n = await Q(() => STRAY226.S.st); assert.equal(n.sweeps >= 2 && n.chops === 2 && n.hits >= 4, true, JSON.stringify(n));
    });
    const until = (k) => `(() => { for (let i = 0; i < 60 * 9; i++) { if (__k() === '${k}') return i / 60; update(1 / 60); } return -1; })()`;
    for (const [k, u, good, bad] of [['sweep', 0, 's', 'd'], ['chop', 4, 'd', null]]) await step(`the ${k}: 1.4 s of warning; ${k === 'sweep' ? 'a step back beats it, a step aside does not' : 'a step aside beats it'}`, async () => {
      const r = await Q(([k, u, good, bad, un]) => { const o = {}; for (const [n, key] of [['still', null], ['good', good], ['bad', bad]]) { if (n === 'bad' && !bad) continue; __mag(1.5, u - 0.05); eval(un); const h = G.player.hp; let t = 0; if (key) { __run(1.0); G.keys = { [key]: true }; __run(0.3); G.keys = {}; } for (let i = 0; i < 120 && __k() === k && G.player.hp === h; i++) { update(1 / 60); t += 1 / 60; } o[n] = [h - G.player.hp, +(t).toFixed(2)]; } o.back = (() => { __mag(1.5, u - 0.05); eval(un); __run(k === 'chop' ? 1.05 : 0.9); G.keys = { s: true }; __run(k === 'chop' ? 0.2 : 0.3); G.keys = {}; const h = G.player.hp; __run(0.5); return h - G.player.hp; })(); return o; }, [k, u, good, bad, until(k)]);
      console.log('   ', JSON.stringify(r)); assert.ok(r.still[0] >= 9 && Math.abs(r.still[1] - 1.4) < 0.06, JSON.stringify(r)); assert.equal(r.good[0], 0, JSON.stringify(r)); if (r.bad) assert.ok(r.bad[0] > 0, JSON.stringify(r)); if (k === 'chop') assert.ok(r.back > 0, 'the chop is long: a step back does not clear it ' + JSON.stringify(r)); else assert.equal(r.back, 0);
    });
    await step('in the third line and in the gap it does no harm, however near', async () => { const r = await Q(() => { __mag(0.9, 8.05); __run(7.8); return { hp: G.player.hp, k: __k(), u: __u() }; }); assert.ok(r.hp === 400 && r.u > 15.4, JSON.stringify(r)); });
    await step('it will not swing toward the powder: with the kegs at your back it stands, on every wall and by the stacks', async () => {
      const r = await Q(() => { const M = RIFT100.Q.mag, o = {}; for (const [n, x, y, dx, dy] of [['north', 54.5, M[1] + 0.5, 0, 1.5], ['south', 54.5, M[3] + 0.5, 0, -1.5], ['west', M[0] + 0.5, 28.5, 1.5, 0], ['stack', 53.5, 26, 1.5, 0], ['open', 56.5, 28.5, 0, -1.5]]) { __mag(1.5, 0); Engine.cam.x = x; Engine.cam.y = y; __e.x = x + dx; __e.y = y + dy; Engine.cam.dir = Math.atan2(dy, dx); __run(8); o[n] = 400 - G.player.hp; } o.said = __said.length; return o; }); console.log('   ', JSON.stringify(r)); assert.ok(r.north === 0 && r.south === 0 && r.west === 0 && r.stack === 0 && r.open > 0, JSON.stringify(r));
    });
    await step('step to the powder with the blade already on its way, and it checks it', async () => { const r = await Q((un) => { __mag(1.5, 0); Engine.cam.x = 54.5; Engine.cam.y = 33.0; __e.x = 54.5; __e.y = 31.4; eval(un); G.keys = { s: true }; __run(0.4); G.keys = {}; __e.y = Engine.cam.y - 1.5; __run(1.4); return { hp: G.player.hp, y: Engine.cam.y, said: __said.slice() }; }, until('sweep')); assert.ok(r.hp === 400 && said(r, /does not swing/), JSON.stringify(r)); });
    await step('out of its reach it comes two paces and forgets; it never leaves the magazine', async () => {
      const r = await Q(() => { __mag(5, 0); const y = __e.y; const L = __acts(1.9), d = Math.abs(__e.y - y); Engine.cam.x = 63.5; Engine.cam.y = 21.4; let out = 0; for (let i = 0; i < 60 * 40; i++) { update(1 / 60); G.player.hp = 400; const M = RIFT100.Q.mag; if (__e.x < M[0] || __e.x > M[2] + 1 || __e.y < M[1] || __e.y > M[3] + 1 || G.map.isBlocked(__e.x | 0, __e.y | 0)) out++; } return { L, d, out }; }); console.log('   ', JSON.stringify(r)); assert.ok(r.L.some((q) => q[0] === 'beat' && Math.abs(q[1] - 1) < 0.05) && r.d > 0.9 && r.d < 1.5 && r.out === 0, JSON.stringify(r));
    });
    await step('at its post, till you come in, it stands: it does not wander, and looks into no noise', async () => { const r = await Q(() => { __mag(3, 0, { asleep: true }); Engine.cam.x = 61.5; Engine.cam.y = 12.5; __e.state = 'investigate'; __e.investigation = { x: 50, y: 22 }; const x = __e.x, y = __e.y; __run(6); return { d: Math.hypot(__e.x - x, __e.y - y), st: __e.state, k: __k() }; }); assert.ok(r.d === 0 && r.st === 'idle' && r.k === 'stand', JSON.stringify(r)); });
    await step('blows never break one of its, never move it far, and never put it down; it lays hold of nobody and calls nobody', async () => {
      const r = await Q((un) => { __mag(1.3, 0); eval(un); __hold('maul'); __R = 0; attack('chop down'); __run(0.7); __R = 0.99; const k = __k(); G.player.hp = 400; for (let i = 0; i < 14; i++) { __R = 0; G.attack.t = 0; attack('chop down'); __run(0.8); __R = 0.99; G.player.hp = 400; G.player.fat = 200; } const n = G.ents.filter((q) => q.kind === 'enemy' && !q.dead && !q.hidden).length; return { k, dead: __e.dead, hp: __e.hp, stun: __e.stun, held: !!SEIZE205.S.by, n, said: __said.filter((t) => /arms|alarm|bell gathers/i.test(t)) }; }, until('sweep')); console.log('   ', JSON.stringify(r)); assert.ok(r.k === 'sweep' && !r.dead && !(r.stun > 0) && !r.held && r.said.length === 0, JSON.stringify(r));
    });
    await step('a parry turns its blow, does not stagger it, and strikes no spark in there', async () => {
      const r = await Q((un) => { __mag(1.5, 0); eval(un); __run(1.33); const P = MOTION10.parry.state; P.list.length = 0; const f0 = P.stats.fired, h = G.player.hp; triggerBlock(); __run(0.25); return { lost: h - G.player.hp, stun: __e.stun || 0, sparks: P.stats.fired - f0, k: __k(), kept: STRAY226.S.st.sparks }; }, until('sweep')); console.log('   ', JSON.stringify(r)); assert.ok(r.lost < 9 && !(r.stun > 0) && r.sparks === 0 && r.k === 'sweep', JSON.stringify(r));
    });
    await step('Read the Name does not take it', async () => { const r = await Q(() => { __mag(1.5, 9); const p = G.player; if (!p.songs.includes('name')) p.songs.push('name'); p.fragments = 3; p.voice = p.voiceMax = 100; G.song.t = 0; castSong('name'); return { dead: !!__e.dead, f: p.fragments, said: __said.slice() }; }); assert.ok(!r.dead && r.f === 3 && said(r, /no one here whose name/), JSON.stringify(r)); });
    // ---- the song
    const say = (n) => `(() => { G.murmurT = 0; castSong('murmur'); [...document.querySelectorAll('#event-panel button')][${n}].click(); if (G.state !== 'play') G.state = 'play'; })()`;
    await step('a wrong line: eight, at once, the halberd round flat, and from the top', async () => { const r = await Q((s) => { __mag(2, 12.5); G.flags.p100_words = 1; const h = G.player.hp; eval(s); update(1 / 60); const o = { lost: h - G.player.hp, k: __k(), u: __u() }; __run(1); o.k2 = __k(); return o; }, say(0)); assert.ok(r.lost === 8 && r.k === 'wrong' && r.u < 0.1 && r.k2 !== 'wrong', JSON.stringify(r)); });
    await step('the fourth line: it is stood down where it stood, steps back once, and is at its post at ease when you come again', async () => {
      const r = await Q((s) => { __mag(2, 12.5); G.flags.p100_words = 1; __e.x = 55.1; __e.y = 27.2; Engine.cam.x = 55.1; Engine.cam.y = 29.2; eval(s); __run(0.1); const g = G.ents.find((q) => q._p100 === 'stood'), o = { fl: G.flags.p100_stray, hid: __e.hidden, at: Math.hypot(g.x - 55.1, g.y - 27.2), mv: g.m225p && g.m225p.mv }; const h = G.player.hp; __run(8); o.step = Math.hypot(g.x - 55.1, g.y - 27.2); o.free = !solidAt(Engine.cam.x, Engine.cam.y, null); o.lost = h - G.player.hp; loadMap('oakhaven'); loadMap(RIFT100.HALLS, { x: 56.5, y: 31.5, dir: 0 }); G.state = 'play'; __run(0.1); const q = G.ents.find((z) => z._p100 === 'stood'); o.post = [q.x - RIFT100.Q.stray[0], q.y - RIFT100.Q.stray[1]]; o.ease = q.m225p && q.m225p.mv; o.seen = !q.hidden; return o; }, say(1)); console.log('   ', JSON.stringify(r)); assert.ok(r.fl === 1 && r.hid && r.at < 0.05 && r.mv === 'relieved' && r.step > 0.3 && r.step < 0.8 && r.lost === 0 && r.free && r.seen && r.ease === 'relieved', JSON.stringify(r)); assert.ok(Math.abs(r.post[0] - 3.2) < 0.01 && Math.abs(r.post[1] + 3) < 0.01, JSON.stringify(r.post));
    });
    await step('leave the magazine and it is at its post again, and the song from the beginning; nothing of it is saved', async () => { const r = await Q(() => { __mag(1.5, 1); __run(0.5); const j = /m226/.test(JSON.stringify(snapshotGame())); Engine.cam.x = 61.5; Engine.cam.y = 12.5; __run(0.2); return { j, st: __e.state, u: __u(), k: __k(), x: __e.x - RIFT100.Q.stray[0] }; }); assert.ok(!r.j && r.st === 'idle' && r.u === 0 && r.k === 'stand' && r.x === 0, JSON.stringify(r)); });
    await step('every act has a name for the picture, in the order that is sent', async () => {
      const r = await Q(() => { const e = __mag(2, 0), L = STRAY226.LISTS, o = L.map((k) => { e.m226 = { k, t: 0.1, dur: 1 }; return [FIGHTS225.show(e).mv, FIGHTS225.code(e)]; }), F = Object.values(MOVES221.FIGS).find((q) => q.sheet.sprite === 'p100_stray'); return { L, o, no: F ? L.filter((k) => !F.MOVES[k]) : null }; }); assert.deepEqual(r.L, ['stand', 'beat', 'sweep', 'chop', 'break', 'gap', 'wrong', 'relieved']); assert.deepEqual(r.o, r.L.map((k, i) => [k, i + 1])); console.log('   ', r.no ? 'pictures missing: ' + (r.no.join() || 'none') : 'its figure is not in this copy yet'); if (r.no) assert.deepEqual(r.no, []);
    });
    await step('the same fight twice is the same fight', async () => { const r = await Q(() => [__bout('careless', 2), __bout('careless', 2)]); assert.equal(r[0], r[1]); });
    await step('the balance, in short', async () => { const r = await Q(() => __table(3)); console.log('   ', JSON.stringify(r)); assert.ok(r.careful.round <= 6 && r.careless.round > 20 && r.careless.round < 65 && r.idle.round > 20 && r.idle.round < 65, JSON.stringify(r)); });
    await step('what it costs', async () => { const r = await Q(() => { __mag(1.5, 0); const e = __e, a = []; for (let i = 0; i < 900; i++) { const p = performance.now(); for (let j = 0; j < 10; j++) enemyUpdate(e, 1 / 600); a.push((performance.now() - p) / 10); update(1 / 60); G.player.hp = 400; } a.sort((x, y) => x - y); return [a[450], a[855]].map((v) => +v.toFixed(4)); }); console.log('    ms a step (median, 95th):', JSON.stringify(r)); assert.ok(r[0] < 0.3); });
    await step('no page errors, and nothing said by the module to the console', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL (stopped) ' + (e && e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exitCode = failed ? 1 : 0;
})();
