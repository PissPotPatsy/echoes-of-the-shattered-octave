// test/cooplisten226.test.js — Phase 226: co-op, a Wearer and the Nineteen (js/wearer226.js, js/nineteen226.js). Whose sound it goes to, whose
// voice it takes, what the guest teaches it; and the guest's own weight on the chain, on both pages.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/cooplisten226.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/sync19.test.js). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4052') + '/?nosw=1';
let passed = 0;
const ok = (cond, text) => { assert.ok(cond, text); passed++; console.log('PASS ' + text); };

// The REAL NET19 (team NET) carries the session; only its link is this test's: an injected transport whose frames this
// script relays between the two browser contexts (NET19's injected-transport hook: { name, listen, connect, close }).
// Every frame still goes through NET19's framing, define() specs, sender-role, size and rate checks on both sides.
const RELAY = `(() => {
  const links = new Map(); let onLinkFn = null, waiting = null, n = 0;
  const mk = (id) => { const l = { unreliable: false, open: true, onmessage: null, onclose: null };
    l.send = (s, r) => { if (!l.open) return false; window.__p19send(JSON.stringify({ k: 'm', id, d: s, r: r !== false })); return true; };
    l.close = () => { if (!l.open) return; l.open = false; window.__p19send(JSON.stringify({ k: 'x', id })); setTimeout(() => { if (l.onclose) l.onclose(); }, 0); };
    links.set(id, l); return l; };
  window.__p19deliver = (str) => {
    const m = JSON.parse(str);
    if (m.k === 'knock' && onLinkFn) { const l = mk(m.id); window.__p19send(JSON.stringify({ k: 'accept', id: m.id })); onLinkFn(l); }
    else if (m.k === 'accept' && waiting && waiting.id === m.id) { const w = waiting; waiting = null; w.res(mk(m.id)); }
    else if (m.k === 'm') { const l = links.get(m.id); if (l && l.open && l.onmessage) l.onmessage(m.d, m.r); }
    else if (m.k === 'x') { const l = links.get(m.id); if (l && l.open) { l.open = false; if (l.onclose) l.onclose(); } }
  };
  window.__relayT = () => ({
    name: 'relay',
    listen(code, onLink) { onLinkFn = onLink; return Promise.resolve({ code }); },
    // (an unanswered knock fails after 1.5 s: NET19 only retries a reconnect once the last attempt has settled)
    connect(code) { return new Promise((res, rej) => { const id = 'L' + (++n) + '-' + Date.now(); waiting = { id, res }; window.__p19send(JSON.stringify({ k: 'knock', id })); setTimeout(() => { if (waiting && waiting.id === id) { waiting = null; const e = new Error('no answer'); e.code = 'timeout'; rej(e); } }, 1500); }); },
    close() { onLinkFn = null; for (const l of links.values()) l.close(); },
  });
})();`;

class Relay {
  constructor() { this.pages = {}; this.lat = 0; this.cut = false; }
  from(name, s) {
    if (this.cut) return;
    const to = name === 'host' ? 'guest' : 'host', p = this.pages[to]; if (!p) return;
    const go = () => { if (!this.cut) p.evaluate((m) => window.__p19deliver && window.__p19deliver(m), s).catch(() => { }); };
    if (this.lat) setTimeout(go, this.lat); else go();
  }
}
const NETCFG = { heartbeatMs: 300, lostMs: 1500, reconnectMs: 400, giveUpMs: 60000, joinTimeoutMs: 15000, iceServers: [] };

async function open(browser, relay, name, ctxOpts, block) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 800 }, hasTouch: true }, ctxOpts || {}));
  await ctx.addInitScript(RELAY);
  if (block) await ctx.route(/js\/sync19\.js/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /sync19/i.test(m.text()))) errors.push(name + ' console: ' + m.text()); });
  await page.exposeBinding('__p19send', (src, s) => relay.from(name, s));
  await page.goto(URL_);
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on') && G.state === 'title');
  await page.evaluate((c) => NET19.configure(c), NETCFG);
  relay.pages[name] = page;
  return { ctx, page, errors };
}
async function newGame(page, who) {
  await page.locator('#btn-new').click(); await page.locator('#cname').fill(who);
  await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
  await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
    const choice = page.locator('#create-panel .list button').first();
    if (await choice.count()) await choice.click();
    else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
  }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
  await page.waitForFunction(() => G.state === 'play' && G.map);
  await page.waitForTimeout(300);
}

(async () => {
  if (!process.env.PREVIEW_URL) { console.log('0 passed, 0 failed (no PREVIEW_URL: the page checks were not run)'); return; }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const relay = new Relay();
    const host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest');
    await newGame(host.page, 'Host Tester'); await newGame(guest.page, 'Guest Tester');
    await host.page.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 0.45; });
    const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    await guest.page.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing', null, { timeout: 30000 });
    await host.page.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 });
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__said = []; new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) __said.push(String(n.textContent)); }).observe(document.querySelector('#msgs'), { childList: true }); window.__log = []; setInterval(() => { for (const t of ['wearer', 'p94_nineteen']) { const e = __foeOn(t), q = e && FIGHTS225.show(e), k = q && (q.mv || q.walk); if (e && k !== window.__lk) { window.__lk = k; __log.push([k, +e.x.toFixed(1), +e.y.toFixed(1), Math.round(performance.now() / 100)]); } } }, 30); window.__foeOn = (t) => G.ents.find((q) => q.kind === 'enemy' && q.type === t && !q.hidden && !q.dead); window.__show = (t) => { const e = __foeOn(t); return e ? FIGHTS225.show(e) : null; }; });
    await host.page.evaluate(() => {
      window.__clear = () => { for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } WEARER226.reset(); NINETEEN226.reset(); window.__foes = []; const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.voice = P.voiceMax = 100; P.glassed = G.player.glassed = false; G.rootWard = 0; P.attrs.Agility = 0; P.weapons = ['sword']; P.weapon = 0; for (const s of ['tending', 'fifth', 'murmur']) if (!P.songs.includes(s)) P.songs.push(s); G.player.attrs.Agility = 0; G.player.hp = G.player.hpMax = 9999; G.player.voice = G.player.voiceMax = 100; G.noise = 0; G.keys = {}; Math.random = () => 0.9; PARTNER19.S.rng = () => 0.9; };
      // a foe at (x, y), after whom the game likes
      window.__foe = (type, x, y, still) => { const e = hydrate({ kind: 'enemy', type, x, y }); if (still) e.def = Object.assign({}, e.def, { speed: 0 }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; G.ents.push(e); __foes.push(e); return __foes.length - 1; };
      window.__k = () => __foes[0].m226 && __foes[0].m226.k;
      window.__mind = (o) => { const e = __foes[0]; if (!e.m226m) { e.p19t = 'host'; enemyUpdate(e, 0); } Object.assign(e.m226m, { says: 99, quiet: -99 }, o || {}); };
    });
    // the two of them: the guest at gx looking gdir, the host at hx looking hdir, on one line across the field
    const place = async (gx, gdir, hx, hdir) => {
      await host.page.evaluate(() => __clear()); await host.page.evaluate(([gx, gdir, hx, hdir]) => { SYNC19.placeGuest(gx, 23.5, gdir); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = gdir; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = hdir; }, [gx, gdir, hx, hdir]); await guest.page.waitForTimeout(500);
      await guest.page.evaluate((d) => { Engine.cam.dir = d; G.keys = {}; }, gdir); await host.page.waitForFunction((d) => Math.abs(normAng(PARTNER19.S.dir - d)) < 0.1, gdir, { timeout: 8000 }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __said.length = 0; });
    };
    const N = -Math.PI / 2, E = 0, W = Math.PI, H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x || null, { timeout: ms || 60000 }).catch(async (e) => { for (const q of [host, guest]) console.log('  ' + JSON.stringify(await q.page.evaluate(() => __log.slice(-14)))); throw e; });
    const told = (pg, re) => pg.page.waitForFunction((s) => __said.some((t) => new RegExp(s).test(t)), re.source, { timeout: 8000 }).then(() => true, async () => { console.log('  the page was told: ' + JSON.stringify(await pg.page.evaluate(() => __said))); return false; });

    // ---- a Wearer stops for whoever made the sound, and comes for whoever is nearest, from the other side of its voice
    { await place(18.5, E, 10.5, E); await H(() => { __foe('wearer', 15.5, 20.5); __mind(); }); await Gu(() => { G.attack.t = 0; attack('slash right'); }); await until(host, () => __k() === 'listen', null, 8000); const r = await H(() => { const s = __foes[0].m226m.s; return [s.who, s.x, s.y]; }); ok(r[0] === 'guest' && Math.abs(r[1] - 18.5) < 0.3 && Math.abs(r[2] - 23.5) < 0.3, 'the guest swings, and it stops and turns to where the guest swung ' + JSON.stringify(r));
      await until(guest, () => (__show('wearer') || {}).mv === 'listen', null, 5000); await until(guest, () => WEARER226.marks().length === 1, null, 5000); const m = await Gu(() => WEARER226.marks()[0]); ok(Math.abs(m[0] - 18.5) < 0.3 && Math.abs(m[1] - 23.5) < 0.3 && m[2] === 0, 'the guest sees it listen, and the mark on the ground where the sound was ' + JSON.stringify(m)); ok(await told(guest, /turns its head to the sound/), 'and is told what it is at');
      await until(guest, () => (__show('wearer') || {}).mv === 'call' && WEARER226.marks().some((q) => q[2] === 1), null, 9000); const v = await Gu(() => { const e = __foeOn('wearer'), c = Engine.cam, m = WEARER226.marks()[0], a = Math.atan2(m[1] - c.y, m[0] - c.x), b = Math.atan2(e.y - c.y, e.x - c.x); return { off: Math.abs(normAng(a - b)), side: ['Ahead of you', 'To your right', 'Behind you', 'To your left'][Math.round(((normAng(a - c.dir) + 6.2832) % 6.2832) / 1.5708) % 4], where: WEARER226.where(m[0], m[1]) }; }); ok(v.off > 2.8, 'it calls: the guest has the voice on the one side of him, and it on the other ' + JSON.stringify(v)); ok(await told(guest, new RegExp('^' + v.side + ', somebody says')), 'and is told his own side of it, "' + v.side + '"'); ok(await told(guest, /on the other side of you, and it is coming/), 'and that it is coming');
      await until(guest, () => (__show('wearer') || {}).mv === 'take', null, 15000); ok(true, 'the guest sees its edges reach out'); await until(host, () => PARTNER19.S.pp.hp < 9999, null, 8000); const q = await H(() => ({ g: 9999 - PARTNER19.S.pp.hp, v: 100 - PARTNER19.S.pp.voice, h: 9999 - G.player.hp, hv: 100 - G.player.voice })); ok(q.g > 0 && q.g < 25 && q.v >= 6 && q.h === 0 && q.hv <= 0, 'it takes the guest\'s health and voice, and nothing of the host\'s ' + JSON.stringify(q)); ok(await told(guest, /edges go soft/), 'and says so to the guest'); }
    // ---- the guest meets it
    { await place(16.5, E, 10.5, E); const r = await H(() => { __foe('wearer', 17.6, 23.5, true); __mind(); const e = __foes[0], S = PARTNER19.S; e.gaze = e.m222f = Math.PI; e.m226 = { k: 'take', t: 0.3, dur: 3, a: Math.PI, x: 13, y: 23.5, L: 4, got: {} }; S.dir = 0; S.atkT = S.songT = 0; S.rng = () => 0.1; PARTNER19.input({ t: 'attack', label: 'chop down' }); S.rng = () => 0.9; return [e.m226.k, 9999 - S.pp.hp]; }); ok(r[0] === 'learn' && r[1] <= 0, 'the guest turns and meets it, and it breaks off ' + JSON.stringify(r)); }
    // ---- both in its line
    { await place(16.5, E, 14.5, E); const r = await H(async () => { __foe('wearer', 12.5, 23.5); __mind(); const e = __foes[0], S = PARTNER19.S; Engine.cam.x = 14.5; e.m226 = { k: 'take', t: 0.88, dur: 2.4, a: 0, x: 16.5, y: 23.5, L: 5, got: {} }; for (let i = 0; i < 60; i++) update(1 / 60); return [9999 - G.player.hp, 9999 - S.pp.hp, 100 - S.pp.voice]; }); ok(r[0] > 0 && r[1] > 0 && r[2] >= 6, 'both of you in the line, and it goes through both, once each ' + JSON.stringify(r)); }
    // ---- the nearest sound of two; and a partner who is not there
    { await place(18.5, E, 10.5, E); const r = await H(() => { const S = PARTNER19.S, go = (x) => { __clear(); __foe('wearer', x, 20.5); __mind(); WEARER226.sound(10.5, 23.5, 3, 'host'); WEARER226.sound(18.5, 23.5, 3, 'guest'); const w = __foes[0].m226m.s.who; return w; }; const o = [go(12.5), go(16.5)]; __clear(); __foe('wearer', 16.5, 20.5); __mind({ quiet: 99 }); PARTNER19.pause(true); for (let i = 0; i < 5; i++) update(1 / 60); { const e = __foes[0], q = e.m226, c = Engine.cam; o.push(q && q.k === 'call' && Math.abs(normAng(q.a - Math.atan2(c.y - e.y, c.x - e.x))) < 0.1 ? 'host' : JSON.stringify(q)); } PARTNER19.pause(false); return o; }); ok(r[0] === 'host' && r[1] === 'guest', 'of two sounds at once it takes the nearer, whoever made it ' + JSON.stringify(r)); ok(r[2] === 'host', 'a partner whose link has dropped is not heard breathing ' + r[2]); }
    // ---- what the guest teaches it
    { await place(18.5, E, 10.5, E); const r = await H(() => { const S = PARTNER19.S, hit = () => { const e = __foes[0]; e.m226 = { k: 'circle', t: 0, dur: 4 }; e.m226m.s = null; e.x = S.x + 1; e.y = S.y; e.gaze = e.m222f = Math.PI; S.dir = 0; S.atkT = S.songT = 0; S.rng = () => 0.1; const h = e.hp; PARTNER19.input({ t: 'attack', label: 'chop down' }); S.rng = () => 0.9; return +(h - e.hp).toFixed(2); }; __foe('wearer', 19.5, 23.5, true); __mind(); const L = [hit(), hit(), hit()]; const e = __foes[0]; G.player.weapons = ['sword']; G.player.weapon = 0; return { L, host: WEARER226.worth(e, 'w:sword') }; });
      ok(r.L[0] > 0 && r.L[1] === Math.max(1, Math.round(r.L[0] * 0.6)) && r.L[2] === Math.max(1, Math.round(r.L[0] * 0.3)), 'the guest\'s sword lands whole, six parts in ten, three ' + JSON.stringify(r)); ok(r.host === 0.3, 'and it knows the sound of a sword now, whoever swings it');
      const s = await H(() => { __clear(); __foe('wearer', 18.5, 20.5, true); __mind(); const S = PARTNER19.S, e = __foes[0], sing = () => { S.atkT = S.songT = 0; PARTNER19.input({ t: 'song', id: 'tending' }); }; sing(); const a = e.m226m.song && e.m226m.song.right; sing(); const b = e.m226m.song.right; e.m226m.s = null; e.m226 = { k: 'whistle', t: 0.7, dur: 0.8, id: 'tending', right: true }; S.pp.voice = 60; G.player.voice = 60; e.p19t = 'guest'; e.p19r = 99; for (let i = 0; i < 20; i++) update(1 / 60); return { a, b, g: 60 - S.pp.voice, h: 60 - G.player.voice }; }); ok(s.a === false && s.b === true && s.g > 7 && s.g < 9 && s.h <= 0.1, 'the guest\'s Song comes back wrong, and then right: it is turned on whoever is near enough ' + JSON.stringify(s)); }
    // ---- its end, on both pages
    { await place(16.5, E, 12.5, E); await H(() => { __foe('wearer', 14.5, 23.5, true); __mind(); }); await until(guest, () => !!__foeOn('wearer'), null, 8000); await guest.page.waitForTimeout(300); const x0 = await H(() => [PARTNER19.S.x, Engine.cam.x]); await H(() => killEnemy(__foes[0], false)); await until(guest, () => WEARER226.bursts.length === 1, null, 5000); ok(true, 'the guest\'s page has the bursting too'); await host.page.waitForTimeout(1300); const r = await H(() => [PARTNER19.S.x, Engine.cam.x, 9999 - G.player.hp, 9999 - PARTNER19.S.pp.hp]); ok(r[0] > x0[0] + 0.6 && r[1] < x0[1] - 0.6 && r[2] <= 0 && r[3] <= 0, 'the wall of sound throws each of you back a step, away from it, and harms neither ' + JSON.stringify([x0, r])); }

    // ---- the Nineteen: the guest on the chain
    { await place(18.5, E, 10.5, E); await H(() => { __foe('p94_nineteen', 14.5, 23.5); }); await until(host, () => __foes[0].m226m && __foes[0].m226m.lines.every((q) => q.s >= 1), null, 15000); await until(guest, () => NINETEEN226.lines().length >= 3, null, 5000); const a = [await H(() => NINETEEN226.lines().filter((P) => P.length === 2)), await Gu(() => NINETEEN226.lines().filter((P) => P.length === 2))]; ok(a[1].length === 3 && a[0].every((P, i) => P.every((q, j) => Math.hypot(q[0] - a[1][i][j][0], q[1] - a[1][i][j][1]) < 0.02)), 'the guest sees the chains where the host has them ' + JSON.stringify(a[1]));
      await until(host, () => __k() === 'lean', null, 15000); await until(guest, () => (__show('p94_nineteen') || {}).mv === 'lean', null, 5000); ok(await told(guest, /capstan creaks/), 'the guest sees them lean back, and hears the creak');
      await H(() => { const e = __foes[0], P = NINETEEN226.lines()[0], x = (P[0][0] + P[1][0]) / 2, y = (P[0][1] + P[1][1]) / 2; SYNC19.placeGuest(x, y, 0); PARTNER19.S.x = x; PARTNER19.S.y = y; const c = Engine.cam, m = e.m226m.C; for (let k = 0; k < 24; k++) { const an = k / 24 * 6.283, X = m.x + Math.cos(an) * 4, Y = m.y + Math.sin(an) * 4; if ([-0.3, 0, 0.3].every((q) => !NINETEEN226.onLine(X + q, Y) && !NINETEEN226.onLine(X, Y + q)) && !G.map.isBlocked(X | 0, Y | 0)) { c.x = X; c.y = Y; break; } } });
      await until(host, () => NINETEEN226.weighed(true), null, 8000); const r = await H(() => ({ g: 9999 - PARTNER19.S.pp.hp, h: 9999 - G.player.hp, host: NINETEEN226.weighed(false), pace: QUIET224.pace(true) })); ok(r.g >= 8 && r.h === 0 && !r.host && Math.abs(r.pace - 0.3) < 1e-6, 'the guest on a chain is struck and weighed down, and the host, off it, is not ' + JSON.stringify(r));
      await until(guest, () => NINETEEN226.weighed(false), null, 5000); ok(await Gu(() => Math.abs(QUIET224.pace(false) - 0.3) < 1e-6), 'and the guest\'s own page goes at three tenths too'); ok(await told(guest, /weigh what four of you weigh/), 'and is told why');
      const x0 = await H(() => [PARTNER19.S.x, PARTNER19.S.y]); await Gu(() => { G.keys = { w: true }; }); await guest.page.waitForTimeout(1000); await Gu(() => { G.keys = {}; }); const x1 = await H(() => [PARTNER19.S.x, PARTNER19.S.y]), d = Math.hypot(x1[0] - x0[0], x1[1] - x0[1]); ok(d > 0.1 && d < 1.8, 'a second\'s walk is ' + d.toFixed(2) + ' cells');
      await H(() => killEnemy(__foes[0], false)); await host.page.waitForTimeout(300); ok(await H(() => !NINETEEN226.weighed(true) && QUIET224.pace(true) === 1), 'they stop, and the weight is off the guest at once'); await until(guest, () => QUIET224.pace(false) === 1 && !NINETEEN226.lines().length, null, 5000); ok(true, 'on the guest\'s page too'); }
    { await place(18.5, E, 10.5, E); const r = await H(() => { const S = PARTNER19.S, e = (__foe('p94_nineteen', 14.5, 23.5, true), __foes[0]); update(1 / 60); e.m226m.c = 5; e.x = S.x + 1; e.y = S.y; for (let i = 0; i < 80; i++) { e.x = S.x + 1; e.y = S.y; update(1 / 60); } const o = { g: 9999 - S.pp.hp, h: 9999 - G.player.hp }; const hit = (k) => { e.m226 = { k, t: 0.1, dur: 9 }; e.hp = 5000; S.atkT = S.songT = 0; S.dir = 0; S.rng = () => 0.1; PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = () => 0.9; return 5000 - e.hp; }; o.tramp = hit('tramp'); o.slack = hit('slack'); return o; }); ok(r.g > 0 && r.h === 0, 'the men behind reach for the guest who stands against them ' + JSON.stringify(r)); ok(r.tramp > 0 && Math.abs(r.slack - r.tramp * 2) < 1e-6, 'and the guest\'s blow counts twice when they are bent over the chain'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
