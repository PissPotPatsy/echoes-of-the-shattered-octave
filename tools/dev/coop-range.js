// node tools/dev/coop-range.js   env MAP=oakhaven RANGES=16,28,40 PREVIEW_URL PLAYWRIGHT_MODULE
// Measures co-op cost (host ms per snapshot, bytes a second each way, frame times on both pages) with the interest radius
// pinned to each of RANGES (B.RANGE and B.RANGE_MAX both set, so js/sync19.js interest() returns it). Phase 204.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4052') + '/?nosw=1';
const SHOTS = process.env.SHOTS_DIR || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const relay = new Relay();
  const host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest');
  await newGame(host.page, 'Host'); await newGame(guest.page, 'Guest');
  const map = process.env.MAP || 'oakhaven';
  const info = await host.page.evaluate((map) => {
    loadMap(map, G.maps[map].spawn); G.state = 'play';
    let maxDiag = 0, big = ''; for (const id in G.maps) { const m = G.maps[id]; const d = Math.hypot(m.w, m.h); if (d > maxDiag) { maxDiag = d; big = id + ' ' + m.w + 'x' + m.h; } }
    PRESETS.apply('cinematic');
    return { ents: G.ents.length, w: G.map.w, h: G.map.h, fog: G.map.fogDist, maxDiag: +maxDiag.toFixed(1), big, viewDist: GFX.viewDist };
  }, map);
  console.log('map', map, JSON.stringify(info));
  const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host' })).code);
  await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest' }); }, CODE);
  await guest.page.waitForFunction(() => SYNC19.isGuest() && SYNC19.stats().recon > 3, null, { timeout: 20000 });
  await guest.page.waitForTimeout(4000);
  for (const R of (process.env.RANGES || '16,28,40,56,80,120').split(',').map(Number)) {
    await host.page.evaluate((R) => { SYNC19._internal.B.RANGE = R; SYNC19._internal.B.RANGE_MAX = R; SYNC19.resetStats(); window.__ft = []; let l = performance.now(); const f = () => { const t = performance.now(); __ft.push(t - l); l = t; if (__ft.length < 100000) requestAnimationFrame(f); }; requestAnimationFrame(f); }, R);
    await guest.page.evaluate(() => { SYNC19.resetStats(); window.__ft = []; let l = performance.now(); const f = () => { const t = performance.now(); __ft.push(t - l); l = t; if (__ft.length < 100000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    // the guest walks about so its interest moves
    await guest.page.evaluate(() => { G.keys = { w: true }; setTimeout(() => { G.keys = { d: true }; }, 3000); setTimeout(() => { G.keys = { s: true }; }, 6000); });
    await host.page.waitForTimeout(9000);
    const pick = (P) => P.evaluate(() => { const s = SYNC19.stats(); const ft = __ft.slice(10).sort((a, b) => a - b); const med = ft[ft.length >> 1], p95 = ft[Math.floor(ft.length * 0.95)]; const inR = (() => { const g = SYNC19.guestState ? SYNC19.guestState() : null; if (!g) return null; const R2 = SYNC19._internal.interest(G.map) ** 2; return G.ents.filter((e) => (e.x - g.x) ** 2 + (e.y - g.y) ** 2 <= R2).length; })(); return { ms: s.msPerSec, perTick: s.msPerTick, peak: s.msPeak, outRate: s.outRate, inRate: s.inRate, snapAvg: s.snapAvg, frameMed: +med.toFixed(1), frameP95: +p95.toFixed(1), inRange: inR }; });
    const h = await pick(host.page), g = await pick(guest.page);
    console.log('RANGE', R, 'host', JSON.stringify(h), 'guest', JSON.stringify(g));
    await guest.page.evaluate(() => { G.keys = {}; });
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
