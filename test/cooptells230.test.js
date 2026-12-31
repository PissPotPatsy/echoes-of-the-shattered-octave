// test/cooptells230.test.js — Phase 230, C: co-op and the warnings (js/tells230.js). Each page makes its own from what it knows a foe is doing:
// the guest sees the kind the host sees, hears it from its own side, and has the same time.
//   PREVIEW_URL=http://127.0.0.1:3983 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/cooptells230.test.js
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
    // each page writes down every warning as it begins, how long it was in hand, and when its own traveller was hurt
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => {
      window.__log = []; window.__hurt = []; let id = null; const _af = animFrame; animFrame = function () { const r = _af.apply(this, arguments); let any = null; for (const e of G.ents) { const t = e.kind === 'enemy' && !e.dead && !e.hidden ? TELLS230.tell(e) : null; if (t) any = { t, e }; }
        if (any && any.t.id !== id) __log.push({ kind: any.t.kind, key: any.t.key, u: any.t.u, hit: any.t.hit, at: ANIM.T, n: 0, mx: 0, marks: 0 }); id = any ? any.t.id : null; if (any) { const L = __log[__log.length - 1]; L.n++; L.mx = Math.max(L.mx, any.t.u); L.to = ANIM.T; const g = TELLS230.gather(); L.marks = Math.max(L.marks, g.I.length + g.Z.length); } return r; };
    });
    await host.page.evaluate(() => {
      window.__clear = () => { window.__keep && clearInterval(window.__keep); window.__keep = null; for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } SEIZE205.reset(); PRESS219.reset(); const P = PARTNER19.S.pp; P.hp = P.hpMax = 99999; P.attrs.Agility = 0; G.player.hp = G.player.hpMax = 99999; };
      window.__foe = (type, f) => { const S = PARTNER19.S, e = hydrate({ kind: 'enemy', type, x: S.x + Math.cos(S.dir) * f, y: S.y + Math.sin(S.dir) * f }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e.guard = false; e.p19t = 'guest'; e.p19r = 9999; G.ents.push(e); window.__keep = setInterval(() => { e.p19t = 'guest'; e.p19r = 9999; e.p19th = [0, 60]; e.alertT = 9999; }, 30); };
    });
    const place = async (gx, gdir, hx, hdir) => {
      await host.page.evaluate(() => __clear()); await host.page.evaluate(([gx, gdir, hx, hdir]) => { SYNC19.placeGuest(gx, 23.5, gdir); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = gdir; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = hdir; }, [gx, gdir, hx, hdir]); await guest.page.waitForTimeout(500);
      await guest.page.evaluate((d) => { Engine.cam.dir = d; }, gdir); await host.page.waitForFunction((d) => Math.abs(normAng(PARTNER19.S.dir - d)) < 0.1, gdir, { timeout: 8000 }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __log.length = 0; TELLS230.said.length = 0; });
    };
    const E = 0, W = Math.PI;
    for (const [type, f, key, kind] of [['pressman', 1.0, 'pressman.windStamp', 'heavy'], ['legionnaire', 1.0, 'seize', 'grab'], ['hound', 0.9, 'hound', 'light'], ['p95_sant', 1.3, 'sant.lower', 'unguarded'], ['aegis', 2.2, 'aegis.brace', 'heavy'], ['outrider', 4, 'outrider.aim', 'shot']]) {
      await place(18.5, E, 12.5, E); await host.page.evaluate(([t, f]) => __foe(t, f), [type, f]);
      await guest.page.waitForFunction((k) => __log.filter((q) => q.key === k && q.mx > 0.8).length > 0 && __log[__log.length - 1].key !== null, key, { timeout: 60000 }); await guest.page.waitForTimeout(300);
      const [h, g] = await Promise.all([host.page, guest.page].map((p) => p.evaluate((k) => ({ L: __log.filter((q) => q.key === k), all: __log.map((q) => q.key), said: TELLS230.said.filter((q) => q.key === k).map((q) => q.text + ' ' + q.at) }), key)));
      const a = g.L.find((q) => q.mx > 0.8), b = h.L[0]; ok(a && b && a.kind === kind && b.kind === kind && Math.abs(a.hit - b.hit) < 1e-6, type + ': the guest has the warning the host has (' + key + ', ' + kind + ', ' + (a && a.hit.toFixed(2)) + ' s)');
      ok(a.u < 0.45 && (kind === 'light' ? a.marks === 0 : a.marks > 0), '  from its beginning (first seen at ' + a.u.toFixed(2) + ' of it), and drawn on the guest\'s own page (' + a.marks + ' marks)'); ok(g.said.length > 0 && !/left|right|behind/.test(g.said[0]) && (h.said.length === 0 || h.said[0].split('[')[1] !== undefined), '  and heard from its own side: ' + g.said[0]);
    }
    { await place(18.5, W, 12.5, E); await host.page.evaluate(() => { const S = PARTNER19.S, d = S.dir; S.dir = 0; __foe('pressman', 1.0); S.dir = d; }); await guest.page.waitForFunction(() => TELLS230.said.some((q) => q.key === 'pressman.windStamp'), null, { timeout: 60000 }); const r = await guest.page.evaluate(() => TELLS230.said.find((q) => q.key === 'pressman.windStamp').text), h = await host.page.evaluate(() => (TELLS230.said.find((q) => q.key === 'pressman.windStamp') || {}).text); ok(/, behind you\]$/.test(r) && h && !/behind/.test(h), 'at the guest\'s back it is behind the guest, and before the host: ' + r + ' ' + h);
      const e = await guest.page.evaluate(() => new Promise((res) => { let n = 0; const t = setInterval(() => { const L = TELLS230.edges(); if (L.length) { clearInterval(t); res(L.map((q) => q.at)); } else if (++n > 300) { clearInterval(t); res([]); } }, 30); })); ok(e.join() === 'behind', 'and the soft mark is at that edge of the guest\'s view'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
