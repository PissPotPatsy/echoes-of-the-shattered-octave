// test/coopvoices226.test.js — Phase 226: co-op, the Unended Office and the Phantom Weaver (js/unended226.js, js/weaver226.js). Who is
// drawn, who may stand before Lyra, whose place it comes up in, whom the dark reaches; and a thread for each of you.
//   PREVIEW_URL=http://127.0.0.1:3936 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopvoices226.test.js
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
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__written = () => { const L = [], x = Engine.ctx, f = x.fillText; x.fillText = function (t, X, Y) { if (Y < VIEW_H) L.push(String(t)); return f.apply(this, arguments); }; try { drawHUD(); } finally { x.fillText = f; } return L; }; window.__foeOn = (t) => G.ents.find((q) => q.kind === 'enemy' && q.type === t && !q.hidden && !q.dead); window.__acts = []; window.__show = (t) => { const e = __foeOn(t), s = e ? FIGHTS225.show(e) : null; return s ? s.mv || s.walk : null; }; setInterval(() => { for (const t of ['requiem', 'weaver']) { const k = __show(t); if (k && __acts[__acts.length - 1] !== k) __acts.push(k); } }, 15); });
    const H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x === undefined ? null : x, { timeout: ms || 60000 });
    await H(() => {
      window.__whole = () => { const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.attrs.Agility = 0; P.armor = {}; G.player.attrs.Agility = 0; G.player.armor = {}; G.player.hp = G.player.hpMax = 9999; };
      window.__lost = () => [9999 - G.player.hp, 9999 - PARTNER19.S.pp.hp];
      // whom it is after, held to
      window.__after = (who) => { clearInterval(window.__keep); if (who) window.__keep = setInterval(() => { const e = window.__e; e.p19t = who; e.p19r = 9999; e.p19th = who === 'guest' ? [0, 60] : [60, 0]; }, 10); };
      window.__at = (hx, hy, gx, gy) => { Engine.cam.x = hx; Engine.cam.y = hy; G.vel.x = G.vel.y = 0; const S = PARTNER19.S; SYNC19.placeGuest(gx, gy); S.x = gx; S.y = gy; };
      window.__bar = (i, T) => { G.flags.coda_t = 45 - (i * 9 + (T || 0)); __e.m226 = null; __e.m226m = null; };
      window.__L = () => G.ents.find((q) => q.id === 'lyra_dw' && !q.hidden);
    });
    const SC = await H(() => PARTNER19.B.DMG_SCALE), most = (v) => Math.round(v * SC);   // (with two of you every blow is heavier: js/partner19.js)
    // ---- the choir, both of you in it
    await H(() => { const m = G.maps.mausoleum; for (const t of m.triggers) if (t.id === 'coda_choir') t.done = true; Object.assign(G.flags, { part4: true, coda_done: true, lyra_requiem: true, lyra_voice: true, requiem_done: false, coda_sung: false, tombs_rung: true }); G.party = null; loadMap('mausoleum', { x: 19.5, y: 10, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; codaTrigger({ id: 'coda_choir' }); window.__e = G.ents.find((q) => q.type === 'requiem' && !q.dead); __e._tgSeen = true; __whole(); });
    await until(guest, () => G.mapId === 'mausoleum' && !!__foeOn('requiem') && G.ents.some((q) => q.id === 'lyra_dw' && !q.hidden)); ok(true, 'both of you are in the choir, and the guest sees it and Lyra');
    { // (the guest's page must have him in his place before the part begins: on a slow machine its last word of where he stood came after ours)
      const place = async (hx, hy, gx, gy) => { for (let i = 0; i < 8; i++) { await H(([a, b, c, d]) => { __after('host'); __bar(2, 8.2); __at(a, b, c, d); }, [hx, hy, gx, gy]); await guest.page.waitForTimeout(400); if (Math.abs(await Gu(() => Engine.cam.x) - gx) < 0.3 && Math.abs(await H(() => PARTNER19.S.x) - gx) < 0.3) break; } };
      await place(18, 11, 22, 11); await H(() => { __e.x = 19.5; __e.y = 5; __whole(); G.flags.coda_sung = false; __bar(0, 0.2); }); await until(guest, () => __show('requiem') === 'gone');
      await until(guest, () => [18, 22].every((x) => UNENDED226.holes().some((h) => h.open && Math.abs(h.x - x) < 0.4 && Math.abs(h.y - 11) < 0.4)));   // (the first of all, for each, opened before him: Phase 228)
      const g = await Gu(() => UNENDED226.holes().map((h) => [h.x, h.y])), near = (x) => g.some((h) => Math.abs(h[0] - x) < 0.4 && Math.abs(h[1] - 11) < 0.4); ok(near(18) && near(22), 'wherever either of you has stood opens, and the guest sees both ' + JSON.stringify(g));
      await until(host, () => __lost()[0] > 0 && __lost()[1] > 0 && UNENDED226.held(true)); await until(guest, () => UNENDED226.held()); const x0 = await Gu(() => Engine.cam.x); await Gu(() => { G.keys = { w: true, s: false }; Engine.cam.dir = 0; }); await until(guest, () => !UNENDED226.held(), undefined, 60000); const x1 = await Gu(() => Engine.cam.x); await guest.page.waitForTimeout(700); const x2 = await Gu(() => Engine.cam.x); await Gu(() => { G.keys = {}; }); const l = await H(() => __lost());
      ok(l.every((v) => v >= 2 && v <= most(4) * 3), 'each of you who stands still is taken by cold hands ' + JSON.stringify(l)); ok(Math.abs(x1 - x0) < 0.35 && x2 - x0 > 0.6, 'held, the guest does not move; let go, he does ' + JSON.stringify([x0, x1, x2]));
      // (a hole put under him; and the page's own time runs until it takes him, for a blow stops the clock a moment)
      const under = async () => { await H(() => { __bar(0, 0.2); clearInterval(window.__dig); window.__dig = setInterval(() => { const o = __e.m226, S = PARTNER19.S; if (o && o.H && o.t < 7) { o.t = Math.max(o.t, 2); if (!o.H.some((h) => h.t > 4)) o.H.unshift({ x: S.x, y: S.y, t: 5 }); } }, 10); }); await until(host, () => UNENDED226.held(true), undefined, 60000); await H(() => clearInterval(__dig)); };
      await under(); const f = await H(() => { const S = PARTNER19.S, r = S.rng, a = UNENDED226.held(true); S.rng = () => 0.1; S.pp.weapons = ['sword']; S.pp.weapon = 0; S.atkT = S.songT = 0; PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = r; return [a, UNENDED226.held(true)]; }); ok(f[0] && !f[1], 'and a swing of the guest\'s makes them let go ' + JSON.stringify(f));
      await under(); await H(() => PARTNER19.pause(true)); await until(host, () => !UNENDED226.held(true)); const z = await H(() => { PARTNER19.pause(false); __bar(2, 8.5); return UNENDED226.held(true); }); ok(!z, 'nor are they left holding a partner whose link has dropped'); }
    { await H(() => { __whole(); __after('host'); __e.x = 21.5; __e.y = 6; const L = __L(), a = Math.atan2(L.y - 6, L.x - 21.5); window.__a = a; __at(26.5, 9, 21.5 + Math.cos(a) * 1, 6 + Math.sin(a) * 1); __bar(1, 0); }); await host.page.waitForTimeout(6500); const r = await H(() => ({ d: Math.hypot(__e.x - 21.5, __e.y - 6), broke: G.flags.coda_broke, lost: __lost(), k: __e.m226 && __e.m226.k })); ok(r.d < 0.5 && r.broke === 0 && r.k === 'left' && r.lost.every((v) => v === 0), 'the guest stands before Lyra, and it stops at the guest, though it is after the host ' + JSON.stringify(r));
      await H(() => { __at(26.5, 9, 25.5, 9); __bar(1, 0); }); await until(host, () => G.flags.coda_broke === 1, undefined, 60000); ok(true, 'the guest steps out of the way, and it reaches her'); await H(() => { __bar(2, 8.9); }); }
    { await H(() => { __whole(); __after('guest'); __e.x = 21; __e.y = 5; __at(26, 10.5, 18.5, 8); __bar(3, 0.2); }); await until(guest, () => { const e = __foeOn('requiem'), s = e && FIGHTS225.show(e); return s && s.mv === 'lower' && s.u > UNENDED226.SUNK; }); await until(host, () => __e.m226 && __e.m226.k === 'rise' && __e.m226.hit, undefined, 60000); const r = await H(() => ({ at: [__e.x, __e.y], lost: __lost() })); ok(Math.hypot(r.at[0] - 18.5, r.at[1] - 8) < 0.4 && r.lost[1] >= 14 && r.lost[1] <= most(22) && r.lost[0] === 0, 'it comes up where the guest was, and only the guest is there ' + JSON.stringify(r)); const a = await Gu(() => __acts.slice(-3)); ok(a.includes('lower') && a.includes('rise'), 'and the guest sees it go down and come up ' + a.join()); }
    { await H(() => { __whole(); __after('host'); __e.x = 21; __e.y = 5; __at(13.6, 3.6, 19.5, 8); __bar(4, 0.3); }); await until(guest, () => UNENDED226.dark() > 0.9, undefined, 60000); await until(host, () => (__e.m226 || {}).k === 'cover' && __e.m226.n >= 4, undefined, 60000).catch(() => { }); const r = await H(() => ({ lost: __lost(), dark: UNENDED226.dark() })); ok(r.lost[0] === 0 && r.lost[1] >= 28 && r.dark > 0.3 && r.dark < 0.7, 'the dark reaches the guest and not the host, who stands in a lamp\'s light; each page is as dark as its own place ' + JSON.stringify(r)); }
    { await H(() => { __whole(); __after('host'); __e.x = 21; __e.y = 5; __at(26, 9, 25, 9); __bar(4, 8.9); }); await until(guest, () => __show('requiem') === 'wait', undefined, 60000); await H(() => { __e.hp = __e.hpMax = 9999; }); const d = await H(() => { const S = PARTNER19.S, r = S.rng; S.rng = () => 0.1; S.pp.weapons = ['sword']; S.pp.weapon = 0; S.atkT = S.songT = 0; S.x = __e.x + 1; S.y = __e.y; S.dir = Math.PI; const h = __e.hp; PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = r; return h - __e.hp; }); ok(d > 0, 'once she has sung it the guest sees it wait, and the guest\'s blow counts ' + d); await until(guest, () => __show('requiem') === 'gone', undefined, 60000); ok(true, 'and it begins again for both'); await until(guest, () => __show('requiem') === 'away', undefined, 60000); await guest.page.waitForTimeout(1600); const b = await Gu(() => { const e = __foeOn('requiem'); return [Math.abs(normAng(e.m222f - Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x))), __show('requiem')]; }); ok(b[0] > 2 && b[1] === 'away', 'in its second part the guest too sees its back ' + JSON.stringify(b)); }
    { await Gu(() => { window.__heard = []; new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) __heard.push(String(n.textContent)); }).observe(document.getElementById('msgs'), { childList: true }); }); await H(() => { __whole(); __after('host'); G.flags.coda_sung = false; G.flags.coda_fight = true; __e.x = 21; __e.y = 5; __at(26, 9, 25, 9); __bar(2, 6.1); __e.m226m = { c: 0, i: 2, n: 9, v: 0, vo: 0, said: true, sung: false, vi: -1 }; }); await until(guest, () => __heard.some((t) => /The Unended Office sings\./.test(t)), undefined, 60000); await guest.page.waitForTimeout(900); const n = await Gu(() => __heard.filter((t) => /The Unended Office sings\./.test(t)).length); ok(n === 1, 'what it sings reaches the guest once ' + n);
      await H(() => { __whole(); __bar(2, 0.3); __e.m226m = { c: 0, i: -1, n: 0, v: 2, vo: 0, said: false, sung: false }; }); await until(guest, () => __show('requiem') === 'name' && UNENDED226.nameNow(__foeOn('requiem')) === 'Scribe Verdigris', undefined, 60000); { const T = []; for (let i = 0; i < 40 && T.length < 4; i++) { const q = await Gu(() => { return __show('requiem') === 'name' ? UNENDED226.goes() : null; }); if (q && (!T.length || T[T.length - 1].join() !== q.join())) T.push(q); await guest.page.waitForTimeout(150); } ok(T.map((q) => q.join()).join(' ') === '16.5,5.5 23.5,9.5 23.5,5.5 16.5,9.5', 'the guest is shown which pillar it goes to, each in its turn ' + JSON.stringify(T)); await H(() => { __bar(2, 0.1); __e.m226m = { c: 0, i: 2, n: 0, v: 2, vo: 0, said: true, sung: false }; }); await until(guest, () => __show('requiem') === 'name', undefined, 60000); } await guest.page.waitForTimeout(400); const g = await Gu(() => ({ n: __heard.filter((t) => /^The third part/.test(t)).length, w: __written().filter((t) => /Scribe/.test(t)) })), h = await H(() => UNENDED226.nameNow(__e)); ok(h === 'Scribe Verdigris' && g.n === 1 && g.w.length > 0 && g.w.every((t) => t === h), 'the name on the guest\'s screen is the one on the host\'s, and the words of the part come once ' + JSON.stringify([h, g])); }
    { const r = await H(() => { __whole(); clearInterval(__keep); const S = PARTNER19.S, L = __L(); G.flags.coda_sung = false; G.flags.coda_fight = true; G.flags.coda_broke = 0; __e.x = 21.5; __e.y = 6; __at(26.5, 9, 21.5 + Math.cos(__a), 6 + Math.sin(__a)); __bar(1, 0); PARTNER19.pause(true); for (let i = 0; i < 60 * 8; i++) update(1 / 60); const o = [G.flags.coda_broke, __lost()[1]]; PARTNER19.pause(false); return o; }); ok(r[0] >= 1 && r[1] === 0, 'a partner whose link has dropped stands in nobody\'s way, and comes to no harm ' + JSON.stringify(r)); }

    // ---- the loom
    await H(() => { __after(null); G.flags.coda_fight = false; G.flags.weaver_dead = false; for (const t of G.maps.catacombs.triggers) t.done = true; loadMap('catacombs', { x: 29.6, y: 14, dir: 0 }); G.state = 'play'; G.fadeT = 0; for (const e of G.ents) if (e.kind === 'enemy' && e.type !== 'weaver') e.dead = e.hidden = true; window.__e = G.ents.find((q) => q.type === 'weaver'); __e.dead = __e.hidden = false; __e.hp = __e.hpMax = 9999; __e.def = Object.assign({}, __e.def, { summon: null }); __e._tgSeen = true; __whole(); G.player.name = 'Host Tester'; });
    await until(guest, () => G.mapId === 'catacombs' && !!__foeOn('weaver'));
    const tie = async (hx, hy, gx, gy) => { await H(([a, b, c, d]) => { __whole(); __e.x = 31; __e.y = 15; __e.m226 = null; __e.m226m = null; __at(a, b, c, d); __e.state = 'chase'; __e.alertT = 99; __after('host'); }, [hx, hy, gx, gy]); await until(host, () => __e.m226m && __e.m226m.host && __e.m226m.guest, undefined, 60000); };
    { await tie(29.8, 14.4, 29.8, 16); await until(guest, () => !!WEAVER226.mine()); const c = await Gu(() => { render(); const x = Engine.ctx, f = x.stroke; let n = 0; x.stroke = function () { if (x.strokeStyle === '#bd97ee' || x.strokeStyle === '#f6e6ff') n++; return f.apply(this, arguments); }; try { drawHUD(); } finally { x.stroke = f; } return n; }); ok(c >= 16, 'it ties both of you, and the guest sees the thread on itself ' + c);
      const a = await H(() => { const S = PARTNER19.S, hit = (fn) => { __whole(); __e.x = 31; __e.y = 15; const h = __e.hp, l = [G.player.hp, S.pp.hp]; fn(); update(1 / 60); return [h - __e.hp, l[0] - G.player.hp, l[1] - S.pp.hp]; }; return { host: hit(() => { __e.hp -= 12; }), guest: hit(() => { const r = S.rng; S.rng = () => 0.1; S.pp.weapons = ['maul']; S.pp.weapon = 0; S.atkT = S.songT = 0; S.x = __e.x - 1; S.y = __e.y; S.dir = 0; PARTNER19.input({ t: 'attack', label: 'chop down' }); S.rng = r; }) }; }); ok(a.host.join() === '12,6,6' && a.guest[0] > 0 && a.guest[1] === Math.max(1, Math.round(a.guest[0] / 2)) && a.guest[2] === a.guest[1], 'whoever strikes it, half comes down each thread ' + JSON.stringify(a)); }
    { await until(guest, () => { const e = __foeOn('weaver'); return __show('weaver') === 'read' && WEAVER226.nameNow(e) === G.player.name; }, undefined, 60000); const g = await Gu(() => ({ n: WEAVER226.nameNow(__foeOn('weaver')), w: __written() })); ok(g.n === 'Guest Tester' && g.w.includes('Guest Tester') && !g.w.includes('Host Tester'), 'the guest is read in by the guest\'s own name ' + JSON.stringify(g.n)); }
    { await tie(29.8, 14.4, 29.8, 16); await H(() => { __at(29.8, 14.4, 31, 21.4); }); await until(host, () => !__e.m226m.guest); const r = await H(() => [__e.m226m.host, __e.m226 && __e.m226.k]); ok(r[0] && r[1] !== 'grope', 'the guest has gone too far, and only the guest\'s snaps ' + JSON.stringify(r)); await until(guest, () => !WEAVER226.mine(), undefined, 60000); await H(() => { __at(29.4, 8.6, 31, 21.4); __e.x = 31; __e.y = 15.6; }); await until(guest, () => __show('weaver') === 'grope', undefined, 60000); ok(true, 'and when the host\'s has gone too, the guest sees it grope'); }
    { await tie(29.8, 14.4, 29.8, 16); const r = await H(() => { const o = {}; PARTNER19.pause(true); update(1 / 60); update(1 / 60); o.pause = [__e.m226m.guest, __e.m226m.host]; PARTNER19.pause(false); __e.m226m.guest = true; PARTNER19.fell('A test'); update(1 / 60); update(1 / 60); o.down = [__e.m226m.guest, __e.m226m.host]; __whole(); const h = G.player.hp; __e.p19s = 1.5; __e.hp = 6000; update(1 / 60); o.scale = h - G.player.hp; return o; }); ok(!r.pause[0] && r.pause[1] && !r.down[0] && r.down[1] && r.scale === 0, 'a partner who has dropped out, or is down, is let go; and its health measured again for one or for two is no blow ' + JSON.stringify(r)); }
    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
