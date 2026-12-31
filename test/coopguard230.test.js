// test/coopguard230.test.js — Phase 230 A: a co-op guest's guard is held too, and he parries by the host's own rule (js/guard230.js
// partnerPress / partnerBlow, js/partner19.js, js/sync19.js: the guard's level and a bit that changes with every press).
//   PREVIEW_URL=http://127.0.0.1:3981 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopguard230.test.js
// Seams: the guest's own key, PARTNER19.S on the host, a foe's blow on the partner as the host deals it, and what the guest's page
// shows of it. Two browser contexts joined by sync19's own local relay (copied from test/sync19.test.js). Never starts a server.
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
    const H = host.page, U = guest.page;
    for (const q of [H, U]) await q.evaluate(() => { window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); }; });
    await H.evaluate(() => {
      const S = PARTNER19.S;
      // a foe before (or behind) the partner, and one blow of its on him; 1.1 times the blow with two in the world
      window.__foe = (deg) => { for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; const a = S.dir + (deg || 0) * Math.PI / 180, e = hydrate({ kind: 'enemy', type: 'golem', x: S.x + Math.cos(a), y: S.y + Math.sin(a) }); e.stun = 9999; G.ents.push(e); return e; };
      window.__hit = (e, melee) => { const gs = GUARD.state, w = gs.inMelee, f = gs.foe, h = S.pp.hp; gs.inMelee = melee !== false; gs.foe = e; try { PARTNER19.alsoOn('guest', e, () => damagePlayer(20, 'Test foe')); } finally { gs.inMelee = w; gs.foe = f; } return h - S.pp.hp; };
      window.__whole = () => { S.pp.hp = S.pp.hpMax = 9999; S.pp.fat = S.pp.fatMax = 60; S.pp.armor = {}; S.pp.perks = {}; };
      // do something on the first step in which the partner is parrying (or guarding and not parrying)
      window.__when = null; const _u = update; update = function () { const r = _u.apply(this, arguments); if (__when) { const w = __when; if (w.on()) { __when = null; window.__got = w.go(); } } return r; };
      window.__max = 0; const _p = GUARD230.partnerTick; GUARD230.partnerTick = function (s) { __max = Math.max(__max, s.blockT); return _p.apply(this, arguments); };
      __whole();
    });
    const key = (t) => U.evaluate((t) => { window.dispatchEvent(new KeyboardEvent(t, { key: 'f', code: 'KeyF', bubbles: true })); return GUARD230.up(); }, t);
    const on = (page, fn, arg, ms) => page.waitForFunction(fn, arg === undefined ? null : arg, { timeout: ms || 15000, polling: 30 }).then(() => true, () => false);
    const S = (fn) => H.evaluate(fn);

    // ---- how fast he goes with his guard down (away from the host; guarding, later, back the way he came)
    const free = await U.evaluate(async () => { const t = (ms) => new Promise((r) => setTimeout(r, ms)); Engine.cam.dir = 0; G.keys.s = true; await t(700); const x0 = Engine.cam.x, y0 = Engine.cam.y, q0 = performance.now(); await t(900); const v = Math.hypot(Engine.cam.x - x0, Engine.cam.y - y0) / (performance.now() - q0); G.keys.s = false; await t(500); return v; });
    ok(free > 0, 'he walks');
    // ---- held
    ok(await key('keydown') && await on(H, () => PARTNER19.S.guard && PARTNER19.S.guardOn), 'the guest holds F, and on the host the partner\'s guard is up');
    await H.waitForTimeout(1500);
    const held = await S(() => ({ up: GUARD230.up('guest'), par: GUARD230.parrying('guest') }));
    ok(held.up && !held.par, 'held, it stays up, and it is no parry any more (' + JSON.stringify(held) + ')');
    const b = await S(() => { __whole(); const e = __foe(0), q = __foe(180); e.hidden = q.hidden = false; const f = PARTNER19.S.pp.fat; const o = { front: __hit(e), cost: 0, back: 0, bolt: 0 }; o.cost = f - PARTNER19.S.pp.fat; o.back = __hit(q); o.bolt = __hit(e, false); PARTNER19.S.pp.armor = { shield: 'a_kite' }; o.shield = __hit(e); __whole(); return o; });
    ok(b.front === 11 && b.back === 22 && b.bolt === 22 && b.shield === 7, 'a held guard halves a blow from in front, takes two thirds with a shield, and does nothing from behind or for what no guard stops (' + JSON.stringify(b) + ')');
    ok(b.cost >= 8 && b.cost <= 9, 'and it tires him as it tires the host (' + b.cost + ')');
    // ---- he walks slowly, and both pages agree how slowly
    await S(() => { for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; }); await U.waitForTimeout(500);   // (the two foes stood a pace before and behind him, in his way)
    const walk = await U.evaluate(async () => { const t = (ms) => new Promise((r) => setTimeout(r, ms)); const go = async () => { G.keys.s = true; await t(700); const x0 = Engine.cam.x, y0 = Engine.cam.y, q0 = performance.now(); await t(900); const v = Math.hypot(Engine.cam.x - x0, Engine.cam.y - y0) / (performance.now() - q0); G.keys.s = false; await t(500); return v; }; Engine.cam.dir = Math.PI; const v = await go(); return { v }; });
    await key('keyup'); ok(await on(H, () => !PARTNER19.S.guard), 'he lets go, and it comes down on the host');
    ok(walk.v > 0 && walk.v / free > 0.35 && walk.v / free < 0.75, 'guarding, he walks at about 55% of his pace (' + (walk.v / free).toFixed(2) + ')');
    const apart = await U.evaluate(() => ({ x: Engine.cam.x, y: Engine.cam.y })), there = await S(() => ({ x: PARTNER19.S.x, y: PARTNER19.S.y }));
    ok(Math.hypot(apart.x - there.x, apart.y - there.y) < 0.6, 'and the two pages have him in the same place (' + Math.hypot(apart.x - there.x, apart.y - there.y).toFixed(2) + ')');
    // ---- the press parries
    await S(() => { __whole(); __max = 0; window.__got = null; const e = __foe(0); window.__e = e; __when = { on: () => GUARD230.parrying('guest'), go: () => { const was = STRIKE200.st.striker; e.stun = 0; STRIKE200.st.striker = e; let lost; try { lost = __hit(e); } finally { STRIKE200.st.striker = was; } const o = { lost, stun: e.stun, fat: 60 - PARTNER19.S.pp.fat }; e.stun = 9999; return o; } }; });
    await U.evaluate(() => { __said.length = 0; window.__fired = MOTION10.parry.state.stats.fired; });
    await key('keydown');
    ok(await on(H, () => window.__got), 'the press opens his parry window on the host');
    const par = await S(() => Object.assign({ max: __max }, __got));
    ok(par.lost === 0 && par.stun === 0.9 && par.fat === 1, 'a blow in it is turned for one of tiredness, and staggers the foe 0.9 s, as the host\'s does (' + JSON.stringify(par) + ')');
    ok(par.max > 0.2 && par.max <= 0.2801, 'by the same window (' + par.max + ')');
    ok(await on(U, () => __said.includes('You turn the blow aside.') && MOTION10.parry.state.stats.fired > __fired), 'the guest is told so, with the sparks');
    // let go and pressed again, faster than the wire: a new parry all the same
    await H.waitForTimeout(900); await S(() => { __whole(); __max = 0; window.__got = null; const e = __foe(0); __when = { on: () => GUARD230.parrying('guest'), go: () => __hit(e) + 1 }; });
    await U.evaluate(() => { for (const t of ['keyup', 'keydown']) window.dispatchEvent(new KeyboardEvent(t, { key: 'f', code: 'KeyF', bubbles: true })); });
    ok(await on(H, () => window.__got === 1), 'let go and pressed again within one frame, it is a new parry');
    // ---- no blow of his own from behind it
    const sw = await U.evaluate(() => { __said.length = 0; attack('thrust'); return { t: G.attack.t > 0, said: __said.includes(GUARD230.TX.lower) }; });
    ok(!sw.t && sw.said, 'guarding, he cannot strike, and is told so');
    ok(await S(() => { const r = PARTNER19.input({ t: 'attack', label: 'thrust' }); return r && !r.ok && r.reason === 'guard'; }), 'and the host would refuse it');
    // ---- beaten down
    await U.evaluate(() => { __said.length = 0; });
    const br = await S(() => { __whole(); PARTNER19.S.blockT = 0; PARTNER19.S.pp.fat = 3; const e = __foe(0); const o = { last: __hit(e), broke: GUARD230.broken('guest'), up: GUARD230.up('guest') }; o.next = __hit(e); return o; });
    ok(br.last === 11 && br.broke && !br.up && br.next === 22, 'with no breath left his guard is beaten down, and the next blow lands whole (' + JSON.stringify(br) + ')');
    ok(await on(U, () => __said.includes(GUARD230.TX.broke)), 'his page says so, and his weapon is thrown wide');
    await S(() => { __max = 0; });
    ok(await on(H, () => PARTNER19.S.guard && !(PARTNER19.S.guardBroke > 0)), 'still held, it comes up again');
    ok(await S(() => __max === 0), 'and that is no parry');
    await key('keyup'); await on(H, () => !PARTNER19.S.guard);
    // ---- Riposte of Fortis on the partner's own sheet
    await S(() => { __whole(); PARTNER19.S.pp.fat = 30; PARTNER19.S.pp.perks = { parry: true }; __max = 0; window.__got = null; const e = __foe(0); __when = { on: () => GUARD230.parrying('guest'), go: () => { const was = STRIKE200.st.striker; e.stun = 0; STRIKE200.st.striker = e; try { __hit(e); } finally { STRIKE200.st.striker = was; } return { stun: e.stun, fat: Math.round(PARTNER19.S.pp.fat - 30), max: __max }; } }; });
    await H.waitForTimeout(1100); await key('keydown'); await on(H, () => window.__got); const pk = await S(() => __got);
    ok(pk && pk.stun === 1.5 && pk.fat >= 8 && pk.fat <= 12 && pk.max > 0.28, 'with the perk his window is wider, the stagger 1.5 s, and 8 of tiredness come back (' + JSON.stringify(pk) + ')');
    await key('keyup');
    // ---- the wire
    const w = await U.evaluate(() => { const d = SYNC19._internal.decodeInput; return d ? { ok: !!d([1, 0, 0, 7, 0, 0, 0, 0]), bad: d([1, 0, 0, 8, 0, 0, 0, 0]) } : null; });
    ok(!w || (w.ok && w.bad === null), 'three bits and no more are taken from a guest\'s input');
    ok(host.errors.length === 0 && guest.errors.length === 0, 'no page errors (' + host.errors.concat(guest.errors).slice(0, 3).join(' | ') + ')');
    console.log(passed + ' passed, 0 failed');
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL ' + e.message); process.exit(1); });
