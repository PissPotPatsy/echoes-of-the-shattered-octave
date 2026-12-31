// test/coophush226.test.js — Phase 226: co-op, a Quiet, the lanterns and the Stray (js/quiet226.js, js/stray226.js). Whom it settles
// on, whose iron holds it, whose lantern it goes to, and what each page sees of the other's.
//   PREVIEW_URL=http://127.0.0.1:3938 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coophush226.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/sync19.test.js). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3938') + '/?nosw=1';
let passed = 0, relayPages = {};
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
    const relay = new Relay(); relayPages = relay.pages;
    const host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest');
    await newGame(host.page, 'Host Tester'); await newGame(guest.page, 'Guest Tester');
    await host.page.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 0.45; });
    const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    await guest.page.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing', null, { timeout: 30000 });
    await host.page.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 });
    // each page keeps the acts its own picture goes through
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; window.__foeOn = (t) => G.ents.find((q) => q.kind === 'enemy' && q.type === t && !q.hidden && !q.dead); window.__show = (t) => { const e = __foeOn(t); return e ? FIGHTS225.show(e) : null; }; window.__lan = () => G.ents.filter((q) => q.sprite === 'p226_lantern' && !q.hidden).map((q) => ({ x: +q.x.toFixed(2), y: +q.y.toFixed(2), label: q.label, use: !!q.use, glow: q.glow })); setInterval(() => { for (const t of ['quiet', 'p100_stray']) { const s = __show(t), k = s ? s.mv : null; if (k && __acts[__acts.length - 1] !== k) __acts.push(k); } }, 15); });
    await host.page.evaluate(() => {
      window.__clear = () => { for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } LANTERN226.back(true); UPG.lantern = false; QUIET226.reset(); const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = G.player.hpMax = 9999; G.player.armor = {}; P.armor = {}; for (const p of [P, G.player]) for (const w of ['sword', 'mace']) if (!p.weapons.includes(w)) p.weapons.push(w); __arm('sword', 'mace'); G.keys = {}; };
      window.__arm = (h, g) => { const p = G.player, P = PARTNER19.S.pp; p.weapon = p.weapons.indexOf(h); P.weapon = P.weapons.indexOf(g); };
      window.__foe = (x, y, hp) => { for (let r = 0, ok = false; r < 1.5 && !ok; r += 0.15) for (let a = 0; a < 6.2 && !ok; a += 0.5) { const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!solidAt(X, Y, null) && !solidAt(X + 0.2, Y, null) && !solidAt(X - 0.2, Y, null)) { x = X; y = Y; ok = true; } } const e = hydrate({ kind: 'enemy', type: 'quiet', x, y }); e.hp = e.hpMax = hp || 400; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; G.ents.push(e); window.__q = e; window.__alert && clearInterval(__alert); window.__alert = setInterval(() => { e.alertT = 99; }, 50); };
    });
    const H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x || null, { timeout: ms || 30000 });
    // the two of them: the guest at gx, the host at hx, on one line across the field
    const place = async (gx, hx) => {
      await Gu(() => { LANTERN226.back(true); UPG.lantern = false; G.keys = {}; }); await H(() => __clear()); await H(([gx, hx]) => { SYNC19.placeGuest(gx, 23.5, 0); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = 0; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = 0; }, [gx, hx]); await guest.page.waitForTimeout(700);
      await Gu(() => { Engine.cam.dir = 0; }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __acts.length = 0; });
    };

    // ---- the one with no iron
    { await place(18.5, 14.5); await H(() => __foe(16.2, 23.5)); await until(host, () => PARTNER19.S.pp.hp < 9999); const r = await H(() => ({ a: __q.m226a, g: 9999 - PARTNER19.S.pp.hp, h: 9999 - G.player.hp, t: __q.p19t })); ok(r.a.who === 'guest' && r.h === 0 && r.g > 0, 'the host holds iron and the guest does not: it settles on the guest, and takes nothing of the host\'s ' + JSON.stringify(r));
      await until(guest, () => QUIET226.under()); const g = await Gu(() => ({ acts: __acts.slice(), silent: QUIET226.silent(Engine.cam.x, Engine.cam.y), hush: QUIET226.S.quiet, scale: __foeOn('quiet').scale })); ok(g.acts.includes('settle') && g.acts.includes('lean') && g.silent && g.hush, 'the guest sees it hang and lean, and hears nothing ' + JSON.stringify(g));
      const p = await H(() => { const S = PARTNER19.S, e = __q; __arm('mace', 'sword'); e.m226p = 0; const o = e.m226; if (o.k === 'lean') o.t = 2; S.atkT = S.songT = 0; const r = S.rng; S.rng = () => 0.1; S.dir = Math.atan2(e.y - S.y, e.x - S.x); const q = PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = r; return [q.ok, e.m226 && e.m226.k]; }); ok(p[0] && p[1] === 'pinned', 'the guest\'s iron holds it ' + JSON.stringify(p)); await until(guest, () => __acts.includes('pinned'), null, 5000); ok(true, 'and the guest sees it held');
      await until(host, () => __q.m226a && __q.m226a.who === 'host', null, 9000); ok(true, 'now it is the guest who holds iron: it turns to the host');
      const s = await H(() => { __q.hp = 100; return 1; }); await until(guest, () => __foeOn('quiet').scale < 0.75, null, 8000); ok(!!s, 'and the guest sees it small when it is hurt'); }
    // ---- the guest's lantern
    { await place(18.5, 14.5); await H(() => { __arm('sword', 'sword'); }); await Gu(() => { UPG.lantern = true; LANTERN226.setDown(); }); await until(host, () => __lan().length === 1, null, 8000); const a = await Gu(() => __lan()), b = await H(() => __lan()); ok(a.length === 1 && Math.abs(a[0].x - b[0].x) < 0.02 && Math.abs(a[0].y - b[0].y) < 0.02 && a[0].use && !b[0].use && /companion/.test(b[0].label), 'the guest sets a lantern down: both see it, and only the guest can take it up ' + JSON.stringify([a, b]));
      await Gu(() => { G.keys = { s: true }; }); await guest.page.waitForTimeout(700); await Gu(() => { G.keys = {}; }); await H((x) => { __foe(x - 1.6, 23.5); }, a[0].x); await until(host, () => __q.m226 && __q.m226.k === 'lean' && __q.m226a.k === 'light', null, 15000); ok(true, 'it goes to the guest\'s lantern'); await until(guest, () => LANTERN226.S.down.warm < 0.7 && __lan()[0].glow < 0.8, null, 8000); const w = await Gu(() => [LANTERN226.S.down.warm, __lan()[0].glow]); ok(w[1] < 0.8, 'and the guest sees the flame sink ' + JSON.stringify(w));
      await H(() => { __q.dead = __q.hidden = true; }); await Gu(() => LANTERN226.takeUp()); await until(host, () => __lan().length === 0, null, 6000); ok(await Gu(() => UPG.lantern) === true, 'taken up, it is gone from the host\'s page and in the guest\'s hand');
      const lit = await H(() => { __foe(PARTNER19.S.x, PARTNER19.S.y - 6); const l = QUIET226.light(__q.x, __q.y, 10); return l && l.who; }); ok(lit === 'guest', 'a lantern lit in the guest\'s hand draws it too'); }
    // ---- the host's
    { await place(18.5, 14.5); await H(() => { UPG.lantern = true; LANTERN226.setDown(); }); await until(guest, () => __lan().length === 1, null, 8000); const g = await Gu(() => __lan()); ok(!g[0].use && /companion/.test(g[0].label) && g[0].glow > 0.5, 'the host sets one down and the guest sees it burning ' + JSON.stringify(g)); await H(() => LANTERN226.takeUp()); await until(guest, () => __lan().length === 0, null, 8000); ok(true, 'and sees it taken up'); }
    // ---- who has gone
    { await place(18.5, 14.5); await Gu(() => { UPG.lantern = true; LANTERN226.setDown(); }); await until(host, () => __lan().length === 1, null, 8000); await H(() => { const l = __lan()[0], S = PARTNER19.S; for (let a = 0; a < 6.3; a += 0.3) { const x = l.x + Math.cos(a) * 5.6, y = l.y + Math.sin(a) * 5.6; if (!solidAt(x, y, null) && Math.hypot(x - Engine.cam.x, y - Engine.cam.y) > 2) { SYNC19.placeGuest(x, y, 0); S.x = x; S.y = y; return; } } }); await host.page.waitForTimeout(400);
      const r = await H(() => { const o = { off: Math.hypot(__lan()[0].x - PARTNER19.S.x, __lan()[0].y - PARTNER19.S.y) }; __foe(PARTNER19.S.x + 1, PARTNER19.S.y); PARTNER19.pause(true); for (let i = 0; i < 40; i++) update(1 / 60); o.pause = [__lan().length, __q.m226a && __q.m226a.k, 9999 - PARTNER19.S.pp.hp]; __q.dead = __q.hidden = true; PARTNER19.pause(false); return o; }); ok(r.off > 5 && r.pause[0] === 1 && r.pause[1] !== null && r.pause[2] === 0, 'a partner whose link has dropped is not settled on, and their lantern, five cells off, stands there burning ' + JSON.stringify(r)); await guest.page.waitForTimeout(2600); const both = [await H(() => QUIET226.G2.st), await Gu(() => (LANTERN226.S.down ? 2 : UPG.lantern ? 1 : 0))]; ok(both[0] === 2 && both[1] === 2 && (await H(() => __lan().length)) === 1, 'and when they are back both pages say the same of it, and it is not lost ' + JSON.stringify(both));
      await Gu(() => { LANTERN226.back(true); UPG.lantern = false; }); await H(() => { UPG.lantern = false; __arm('sword', 'mace'); __q.dead = __q.hidden = false; __q.hp = 400; SYNC19.placeGuest(18.5, 23.5, 0); PARTNER19.S.x = 18.5; PARTNER19.S.y = 23.5; for (const q of [__q]) { q.x = PARTNER19.S.x + 1; q.y = 23.5; q.m226 = q.m226a = null; } }); await until(host, () => __q.m226 && __q.m226.k === 'lean' && __q.m226a.who === 'guest', null, 12000); const d = await H(() => { PARTNER19.fell('A test'); for (let i = 0; i < 60; i++) update(1 / 60); const o = [__q.m226a && __q.m226a.who, QUIET226.S.near.some((e) => e.m226 && e.m226.k === 'lean' && e.m226a.who === 'guest')]; PARTNER19.S.downT = 0.01; return o; }); ok(d[0] === 'host' && !d[1], 'it leaves one who is down ' + JSON.stringify(d)); await until(host, () => !PARTNER19.S.down, null, 9000); }
    // ---- odd things sent are nothing
    { await place(18.5, 14.5); await Gu(() => { for (const v of [null, [2], [2, 1e9, 1], [2, 'a', 'b'], [9], { x: 1 }]) SYNC19.sendAction({ a: 'p.q226', v }); }); await host.page.waitForTimeout(500); ok(await H(() => __lan().length) === 0, 'a lantern cannot be put where the guest is not'); await Gu(() => { UPG.lantern = true; LANTERN226.setDown(); LANTERN226.S.down.x += 9; }); await until(guest, () => UPG.lantern && !LANTERN226.S.down, null, 8000); ok(true, 'and one the host has no room for is in the guest\'s hand again'); }

    // ---- the Stray
    { await H(() => { __clear(); clearInterval(__alert); for (const k of ['p100_stray', 'p100_kdrop']) G.flags[k] = 0; G.flags.p100_words = 1; for (const e of G.maps[RIFT100.HALLS].entities) if (e._p100 === 'stray') { e.hidden = e.dead = false; e.hp = 900; } loadMap(RIFT100.HALLS, { x: 56.5, y: 30.1, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; RIFT100.sync(); }); await until(guest, () => G.mapId === RIFT100.HALLS && !!__foeOn('p100_stray'), null, 30000);
      await Gu(() => { __acts.length = 0; window.__heard = []; new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) __heard.push(String(n.textContent)); }).observe(document.querySelector('#msgs'), { childList: true }); }); await H(() => { window.__said226 = [];  const m0 = msg; msg = function (t) { __said226.push(String(t)); return m0.apply(this, arguments); }; const e = __foeOn('p100_stray'); e.state = 'chase'; e.alertT = 9999; window.__s = e; window.__at = (g, h) => { const c = Engine.cam, S = PARTNER19.S; SYNC19.placeGuest(e.x + g[0], e.y + g[1], 0); S.x = e.x + g[0]; S.y = e.y + g[1]; c.x = e.x + h[0]; c.y = e.y + h[1]; G.player.hp = S.pp.hp = 9999; }; e.m226 = e.m226w = null; e.m222f = 0; __at([-0.9, 0.7], [0, 1.2]); STRAY226.S.st.hits = 0; RIFT100.setStray(4.15); });
      await until(host, () => STRAY226.S.st.hits > 0, null, 20000); await host.page.waitForTimeout(300); const r = await H(() => [9999 - G.player.hp, 9999 - PARTNER19.S.pp.hp]); ok(r[0] > 0 && r[1] > 0, 'it turns about, and strikes the one behind it and the one on its right ' + JSON.stringify(r)); ok(await until(guest, () => __acts.includes('about'), null, 8000).then(() => true, () => false), 'the guest sees it turn');
      await H(() => { const e = __s; e.m226 = e.m226w = null; e.x = 56.5; e.y = 28.5; e.m222f = 0; __at([0, -0.95], [-3.6, 0.4]); RIFT100.setStray(4.15); }); await until(host, () => (RIFT100.state().sClock % 16) > 7.9, null, 20000); const f = await H(() => [9999 - PARTNER19.S.pp.hp, STRAY226.inRoom(__s, PARTNER19.S.x, PARTNER19.S.y)]); ok(f[0] <= 0 && f[1], 'the guest at its left shoulder: it goes about him, twice, and does not touch him ' + JSON.stringify(f)); await until(guest, () => __heard.includes(STRAY226.TX.room), null, 6000); ok(await H(() => !__said226.includes(STRAY226.TX.room)), 'he is told there is room for him, and the host, who is not there, is not');
      const pl = await Gu(() => { const e = __foeOn('p100_stray'); e.m226 = null; const was = e._m226g; e._m226g = { k: 'about', T0: ANIM.T }; const p = STRAY226.place(e); e._m226g = was; return p && [p.x - e.x, p.y - e.y].map((v) => +v.toFixed(2)); }); ok(pl && Math.abs(Math.hypot(pl[0], pl[1]) - 0.9) < 0.02, 'and the place is marked on the guest\'s floor too ' + JSON.stringify(pl));
      // (Phase 229) it comes looking: for the one it sees, or to the one it heard, whichever page he is on
      await Gu(() => { __heard.length = 0; }); await H(() => { STRAY226.S.told = {}; const e = __s, c = Engine.cam, S = PARTNER19.S; e.m226 = e.m226w = null; e.x = 56.5; e.y = 28.5; e.m222f = 0; c.x = 51.2; c.y = 26; S.x = 56.5; S.y = 33.2; SYNC19.placeGuest(56.5, 33.2, 0); __said226.length = 0; RIFT100.setStray(0); }); await until(host, () => __s.m226 && __s.m226.k === 'beat' && __s.m226.t > 1, null, 9000);
      const to = await H(() => ({ why: __s.m226.why, who: __s.m226.who, turned: +Math.sin(__s.m222f).toFixed(2), host: __said226.includes(STRAY226.TX.come) })); const heardIt = await until(guest, () => __heard.includes(STRAY226.TX.come), null, 6000).then(() => true, () => false); ok(heardIt && to.why === 'come' && to.who === 1 && to.turned > 0.9 && !to.host, 'you hide and your companion does not: it comes to him, and he is told so and you are not ' + JSON.stringify(to));
      await H(() => { const e = __s, S = PARTNER19.S; e.m226 = e.m226w = null; e.x = 56.5; e.y = 28.5; S.x = 61.4; S.y = 26; SYNC19.placeGuest(61.4, 26, 0); STRAY226.S.ear = null; RIFT100.setStray(13); }); await guest.page.waitForTimeout(400); await Gu(() => { attack('chop down'); }); await until(host, () => !!STRAY226.S.ear, null, 6000); const ear = await H(() => { const q = STRAY226.S.ear; RIFT100.setStray(0); return [q.who, Math.hypot(q.x - 61.4, q.y - 26) < 0.8]; }); await until(host, () => __s.m226 && __s.m226.k === 'beat' && __s.m226.t < 3, null, 9000); const go = await H(() => __s.m226.why); await until(guest, () => __heard.includes(STRAY226.TX.ear), null, 6000); ok(ear[0] === 1 && ear[1] && go === 'ear', 'both of you hide, and he strikes at the air: it goes to where it heard him ' + JSON.stringify([ear, go]));
      // each is told on his own page, in whosever turn its step is taken; and it leaves the fallen, and goes on for the one who is in there alone
      const put = (h, g, o) => H(([h, g, o]) => { STRAY226.reset(); const e = __s, c = Engine.cam, S = PARTNER19.S; e.m226 = e.m226w = null; e.x = 56.5; e.y = 28.5; e.m222f = 0; c.x = h[0]; c.y = h[1]; S.x = g[0]; S.y = g[1]; SYNC19.placeGuest(g[0], g[1], 0); S.pp.hp = G.player.hp = 9999; e.p19t = o.after || null; e.p19r = 99; S.hostDown = !!o.down; S.hostDownT = 99; S.hostRevive = 0; __said226.length = 0; RIFT100.setStray(0); }, [h, g, o || {}]);
      const what = () => H(() => ({ k: __s.m226 && __s.m226.k, why: __s.m226 && __s.m226.why, who: __s.m226 && __s.m226.who, host: [STRAY226.TX.come, STRAY226.TX.about, RIFT100.TX.line1].map((t) => __said226.includes(t)), u: +RIFT100.state().sClock.toFixed(1), at: [__s.x, __s.y].map((v) => +v.toFixed(1)) })), clean = () => Gu(() => { __heard.length = 0; }), told = () => Gu(() => [STRAY226.TX.come, STRAY226.TX.about, RIFT100.TX.line1].map((t) => __heard.includes(t))), when = (t) => until(host, (t) => RIFT100.state().sClock > t, t, 20000).then(() => guest.page.waitForTimeout(400));
      await clean(); await put([56.5, 31.2], [51.2, 26], { after: 'guest' }); await when(1.2); { const r = await what(), g = await told(); ok(r.why === 'come' && r.who === 0 && r.host[0] && !g[0], 'its step is taken in the partner\'s turn, and it comes to you: you are told, and he is not ' + JSON.stringify([r, g])); }
      await clean(); await put([56.5, 31.2], [56.5, 24], { after: 'guest', down: true }); await when(1.2); { const r = await what(), g = await told(); ok(r.why === 'come' && r.who === 1 && g[0] && !r.host[0], 'you are down and he is not: it comes to him ' + JSON.stringify([r, g])); }
      await H(() => { PARTNER19.S.hostDown = false; G.player.hp = 9999; }); await clean(); await put([61.5, 12.5], [56.5, 33], {}); await when(4.8); { const r = await what(), g = await told(); ok(r.host.every((v) => !v) && g[0] && g[1] && g[2] && r.at[1] > 28.7, 'he is in there and you are not: it comes to him, he hears the song and is told, and you hear none of it ' + JSON.stringify([r, g])); }
      await H(() => { PARTNER19.pause(true); }); await until(host, () => __s.state === 'idle' && RIFT100.state().sClock === 0, null, 8000); { const r = await H(() => [Math.hypot(__s.x - RIFT100.Q.stray[0], __s.y - RIFT100.Q.stray[1]), __s.m226]); ok(r[0] === 0 && !r[1], 'his link drops: nobody is in there, and it is at its post ' + JSON.stringify(r)); } await H(() => { PARTNER19.pause(false); });
      await put([56.5, 31.2], [54.5, 28.5], {}); await when(0.1);
      await H(() => { RIFT100.setStray(15.9); }); await until(guest, () => __acts.includes('beat') && __acts.includes('about') && __acts.includes('break') && __acts.includes('gap') && __heard.includes(RIFT100.TX.line1), null, 60000); const g = await Gu(() => ({ a: __acts.slice(), l: RIFT100.TX && [RIFT100.TX.line1, RIFT100.TX.line2, RIFT100.TX.line3, RIFT100.TX.lineGap].map((t) => __heard.includes(t)) })); ok(g.l.every(Boolean), 'the guest sees every act of the round and hears every line ' + JSON.stringify(g));
      await H(() => { RIFT100.setStray(12.5); castSong('murmur'); [...document.querySelectorAll('#event-panel button')][1].click(); G.state = 'play'; }); await until(guest, () => { const q = G.ents.find((z) => z._p100 === 'stood'); return q && !q.hidden && q.m225p && q.m225p.mv === 'relieved'; }, null, 9000); ok(true, 'and sees it relieved'); const at = [await H(() => { const q = G.ents.find((z) => z._p100 === 'stood'); return [q.x, q.y]; }), await Gu(() => { const q = G.ents.find((z) => z._p100 === 'stood'); return [q.x, q.y]; })]; ok(Math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1]) < 0.9, 'where it stood ' + JSON.stringify(at)); }

    { await H(() => { STRAY226.S.told = { come0: 1, come1: 1 }; }); await Gu(() => NET19.leave()); await until(host, () => !PARTNER19.S || !PARTNER19.S.active, null, 15000); await host.page.waitForTimeout(500); const t = await H(() => Object.keys(STRAY226.S.told)); ok(t.includes('come0') && !t.includes('come1'), 'he leaves: whoever joins next will be told, and you are not told again ' + JSON.stringify(t)); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); try { for (const n of ['host', 'guest']) console.log(n, JSON.stringify(await relayPages[n].evaluate(() => ({ st: G.state, map: G.mapId, cam: [Engine.cam.x, Engine.cam.y], S: typeof PARTNER19 !== 'undefined' && PARTNER19.S ? [PARTNER19.S.x, PARTNER19.S.y, PARTNER19.S.paused, PARTNER19.S.down, PARTNER19.S.map] : 0, q: window.__q ? { x: __q.x, y: __q.y, st: __q.state, a: __q.m226a, k: __q.m226 && __q.m226.k, stun: __q.stun, hid: __q.hidden, dead: __q.dead, t: __q.p19t, inn: G.ents.includes(__q) } : 0, acts: window.__acts, lan: [UPG.lantern, LANTERN226.S.down && [LANTERN226.S.down.x, LANTERN226.S.down.y, LANTERN226.S.down.map]], g2: [QUIET226.G2.st, QUIET226.G2.x, !!QUIET226.G2.e], clock: QUIET226.S.clock })))); } catch (x) { console.log(String(x)); } process.exitCode = 1; } finally { await browser.close(); }
})();
