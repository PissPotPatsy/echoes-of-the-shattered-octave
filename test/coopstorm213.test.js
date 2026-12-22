// test/coopstorm213.test.js — Phase 213: co-op sees the host's storm. A joined guest makes no flashes of its own; each
// flash the host strikes reaches the guest by its number (js/thunder210.js, SYNC19.extend 'storm'), so the same bolt falls
// at the same moment, as far off and in the same direction, with the same thunder.
//   PREVIEW_URL=http://127.0.0.1:3912 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopstorm213.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/sync19.test.js). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4052') + '/?nosw=1';
let passed = 0;
const ok = (cond, text) => { assert.ok(cond, text); passed++; console.log('PASS ' + text); };
{ const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'thunder210.js'), 'utf8');
  ok(/SYNC19\.extend\('storm'/.test(src) && /if \(guesting\(\) && !fromHost\) \{ S\.held\+\+; return true; \}/.test(src), 'the host\'s flashes ride the snapshots, and a guest makes none of its own');
  ok(/SYNC19\.on\('join', \(\) => \{ seen\.clear\(\); sent\.length = 0; \}\)/.test(src), 'a new session clears the flashes seen and sent');
  const w = fs.readFileSync(path.join(__dirname, '..', 'js', 'weather.js'), 'utf8');
  ok((w.match(/if \(!guestLed\(\)\) bolt = 1;/g) || []).length === 2 && /boltNow\(\) \{ bolt = 1; \}/.test(w), 'a guest\'s own weather lights no flash; the host\'s light it (boltNow)'); }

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
  if (!process.env.PREVIEW_URL) { console.log(`${passed} passed, 0 failed (no PREVIEW_URL: the page checks were not run)`); return; }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const errs = [];
  try {
    const relay = new Relay();
    const host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest');
    await newGame(host.page, 'Host Tester'); await newGame(guest.page, 'Guest Tester');
    await host.page.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 14.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 22 / 24; });
    // before joining, a guest's own weather strikes as it always has
    ok(await guest.page.evaluate(() => { const s0 = THUNDER210.stats().strikes; const r = THUNDER210.strike(3); return r === true && THUNDER210.stats().strikes === s0 + 1 && !THUNDER210.guesting(); }), 'alone, a player\'s own storm strikes as before');
    const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    await guest.page.waitForFunction(() => SYNC19.isGuest(), null, { timeout: 15000 });
    await host.page.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 });
    await guest.page.waitForFunction(() => G.mapId === 'clearing', null, { timeout: 15000 });
    ok(await guest.page.evaluate(() => THUNDER210.guesting()) && await host.page.evaluate(() => THUNDER210.hosting()), 'joined: the host leads the storm');
    // the guest's own weather strokes are held: no flash, no thunder of its own
    const held = await guest.page.evaluate(() => { const s0 = THUNDER210.stats(); const r = THUNDER210.strike(4); const s1 = THUNDER210.stats(); return { r, held: s1.held - s0.held, strikes: s1.strikes - s0.strikes }; });
    ok(held.r === true && held.held === 1 && held.strikes === 0, 'a joined guest\'s own weather makes no flash, and leaves no old thunder to sound either');
    // the host strikes: a close ground strike (60, 0.38 km)
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { Audio_.init(); Audio_.ctx.resume(); window.__th = 0; const f = Audio_.sfx.thunder; Audio_.sfx.thunder = function () { window.__th++; return f.apply(this, arguments); }; });
    const g0 = await guest.page.evaluate(() => THUNDER210.stats());
    const tHost = await host.page.evaluate(() => { THUNDER210.strike(60); return performance.now(); });
    await guest.page.waitForFunction((n) => THUNDER210.stats().fromHost > n, g0.fromHost, { timeout: 3000 });
    const g1 = await guest.page.evaluate(() => { const b = THUNDER210.bolt(); return { n: b && b.n, d: b && b.d, az: b && b.az, kind: b && b.kind, fromHost: THUNDER210.stats().fromHost, flash: THUNDER210.flash() }; });
    const h1 = await host.page.evaluate(() => { const b = THUNDER210.bolt(); return { n: b.n, d: b.d, az: b.az, kind: b.kind }; });
    ok(g1.n === 60 && g1.d === h1.d && g1.az === h1.az && g1.kind === h1.kind, 'the guest sees the host\'s bolt: the same flash (' + g1.kind + ', ' + g1.d.toFixed(2) + ' km, the same bearing)');
    // its thunder comes once, at the speed of sound from the host's strike
    await guest.page.waitForTimeout(2600);
    const g2 = await guest.page.evaluate(() => ({ s: THUNDER210.stats(), th: window.__th }));
    ok(g2.s.fromHost === g1.fromHost && g2.s.thunders - g0.thunders === 1 && g2.s.last && g2.s.last.n === 60 && g2.s.last.take === 'near', 'its thunder comes once on the guest, the near one, though every snapshot of 2.5 s carried the flash (' + (g2.s.thunders - g0.thunders) + ')');
    ok(g2.th === 0, 'and no old thunder of the guest\'s own');
    // a cloud flash too (10)
    await host.page.evaluate(() => THUNDER210.strike(10));
    await guest.page.waitForFunction(() => THUNDER210.bolt() && THUNDER210.bolt().n === 10, null, { timeout: 3000 });
    ok(true, 'a cloud flash reaches the guest too');
    // the guest with Weather sound Off gets the original thunder for the host's flash, as alone
    await guest.page.evaluate(() => { SPATIAL.settings.weather = 0; window.__th = 0; });
    await host.page.evaluate(() => THUNDER210.strike(61));
    await guest.page.waitForFunction(() => THUNDER210.bolt() && THUNDER210.bolt().n === 61, null, { timeout: 3000 });
    await guest.page.waitForTimeout(1900);
    ok(await guest.page.evaluate(() => window.__th === 1), 'with Weather sound Off the guest hears the original thunder for the host\'s flash, as it would alone');
    await guest.page.evaluate(() => { SPATIAL.settings.weather = 2; });
    // leaving: the guest's own storm is its own again
    await guest.page.evaluate(() => SYNC19.leave());
    await guest.page.waitForFunction(() => !SYNC19.isGuest(), null, { timeout: 5000 });
    ok(await guest.page.evaluate(() => { const s0 = THUNDER210.stats().strikes; THUNDER210.strike(7); return !THUNDER210.guesting() && THUNDER210.stats().strikes === s0 + 1; }), 'after leaving, the guest\'s own storm strikes again');
    // joining again: a flash the guest saw in the last session (60) is seen again in the new one
    await guest.page.waitForFunction(() => NET19.role() === null, null, { timeout: 5000 }).catch(() => {});
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    await guest.page.waitForFunction(() => SYNC19.isGuest() && THUNDER210.guesting(), null, { timeout: 15000 });
    const r0 = await guest.page.evaluate(() => THUNDER210.stats().fromHost);
    await host.page.evaluate(() => THUNDER210.strike(60));
    await guest.page.waitForFunction((r) => THUNDER210.stats().fromHost > r && THUNDER210.bolt().n === 60, r0, { timeout: 3000 });
    ok(true, 'joined again, a flash with a number seen in the last session reaches the guest');
    errs.push(...host.errors, ...guest.errors);
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) {
    console.error('FAIL', e && e.stack || e); process.exitCode = 1;
  } finally { await browser.close(); }
})();
