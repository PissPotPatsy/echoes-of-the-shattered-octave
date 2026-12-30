// test/coopdoor228.test.js — Phase 228: the low door in the burying ground (js/door228.js) with two travellers. The guest's page fetches the
// pack by itself; he presses the door and is told; the host goes and both go; Orrin is one man; up again at the door; a guest who joins while
// the host is below is let in; a guest whose game has another version is not waited for, and the host is told.
//   PREVIEW_URL=http://127.0.0.1:3965 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopdoor228.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/sync19.test.js). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4052') + '/?nosw=1';
let passed = 0;
const ok = (cond, text) => { assert.ok(cond, text); passed++; console.log('PASS ' + text); };
const same = (a, b, text) => { assert.deepEqual(a, b, text); passed++; console.log('PASS ' + text); };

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

const VAULT = 'mod:under_oakhaven:unbound', IDS = ['orrin', 'p16h_orrin', 'p29_sexton', 'p194_sexton', 'mod:under_oakhaven:orrin'];
(async () => {
  if (!process.env.PREVIEW_URL) { console.log('0 passed, 0 failed (no PREVIEW_URL: the page checks were not run)'); return; }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const relay = new Relay(), host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest'), H = host.page, U = guest.page;
    await newGame(H, 'Host Tester'); await newGame(U, 'Guest Tester');
    for (const p of [H, U]) await p.evaluate(() => { window.heard = []; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) heard.push(n.textContent); }).observe(document.querySelector('#msgs'), { childList: true }); });
    const quiet = () => H.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; G.player.hp = G.player.hpMax; });
    const to = async (x, y) => { await quiet(); await H.evaluate(([x, y]) => { G.day = 1; G.tod = 10 / 24; loadMap('oakhaven', { x, y, dir: 0 }); G.state = 'play'; G.keys = {}; }, [x, y]); await quiet(); };
    const join = async (map) => {
      const code = await H.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
      await U.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, code);
      await U.waitForFunction((m) => SYNC19.isGuest() && G.mapId === m, map, { timeout: 60000 }); await H.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 }); await H.waitForTimeout(1200);
    };
    const leave = async () => { await U.evaluate(() => SYNC19.leave()); await H.waitForFunction(() => !SYNC19.active(), null, { timeout: 15000 }); for (const p of [U, H]) await p.evaluate(() => { try { NET19.leave(); } catch (e) { /* gone */ } }); await H.waitForTimeout(800); };
    const list = (p) => p.evaluate(() => MODS.list().map((m) => m.id + ' ' + m.on).join()), orrins = (p) => p.evaluate((ids) => G.ents.filter((e) => e.kind === 'npc' && ids.includes(e.id) && !e.hidden).length, IDS);
    const press = () => H.evaluate(() => { heard.length = 0; Engine.cam.x = DOOR228.FRONT.x; Engine.cam.y = DOOR228.FRONT.y; Engine.cam.dir = 0; G.keys = {}; interact(); });
    const pic = (p) => p.evaluate(() => { const e = G.ents.filter((q) => q.use === 'door228' && !q.hidden); return e.length + ' ' + (e[0] || {}).sprite; });

    // ---- the guest finds it
    await to(61.0, 57.5); await join('oakhaven'); await quiet();
    await H.evaluate(() => SYNC19.placeGuest(66.6, 54.9, 0)); await U.waitForFunction(() => Math.abs(Engine.cam.x - 66.6) < 0.3, null, { timeout: 15000 });
    await U.waitForFunction(() => heard.includes(DOOR228.TX.felt), null, { timeout: 8000 }); ok(await U.evaluate(() => DOOR228.humming()), 'the guest comes near it: he hears it, and feels it in his boots');
    await H.waitForFunction(() => G.flags.door228_seen === true, null, { timeout: 8000 }); ok(!(await H.evaluate(() => heard.includes(DOOR228.TX.felt))), 'so it is found, though the host has not been near it');
    const p0 = await pic(H); ok(/^1 p228_door$/.test(p0) && p0 === await pic(U), 'one door on both screens, shut');
    await U.evaluate(() => { heard.length = 0; Engine.cam.dir = 0; interact(); }); await U.waitForFunction(() => heard.includes(DOOR228.TX.shut), null, { timeout: 8000 }); ok(true, 'the guest presses it, and is told it is shut');
    ok(await list(H) === '' && await list(U) === '', 'nobody has fetched anything');

    // ---- it opens, and both go
    await H.evaluate(() => { G.flags.door228_told = true; }); await H.waitForTimeout(900); const p1 = await pic(H); ok(/open$/.test(p1), 'Orrin asked, it stands open: ' + p1); await U.waitForFunction((w) => { const e = G.ents.filter((q) => q.use === 'door228' && !q.hidden); return e.length + ' ' + (e[0] || {}).sprite === w; }, p1, { timeout: 8000 }); ok(true, 'on the guest\'s screen too');
    await U.evaluate(() => { heard.length = 0; interact(); }); await U.waitForFunction(() => heard.includes(DOOR228.TX.guest), null, { timeout: 8000 }); ok(await H.evaluate(() => G.mapId) === 'oakhaven', 'the guest presses it: it is for both of them to go');
    await press(); await U.waitForFunction((v) => G.mapId === v, VAULT, { timeout: 40000 }); ok(await H.evaluate(() => G.mapId) === VAULT, 'the host goes, and the guest with him, though neither had it');
    ok(await list(U) === 'under_oakhaven true' && await list(H) === 'under_oakhaven true', 'the guest\'s page has fetched the same by itself');
    await H.waitForTimeout(1500); same([await orrins(H), await orrins(U)], [1, 1], 'Orrin is at the foot of the stair, one of him on each screen');
    same(await H.evaluate((ids) => ['oakhaven', 'chapel'].map((m) => G.maps[m].entities.filter((e) => e && e.kind === 'npc' && ids.includes(e.id) && !e.hidden && !e.transient).length), IDS), [0, 0], 'and none above'); ok(await H.evaluate(() => GRAVES194.orrinAt(10)) === 'below', 'nor does his day say so');
    await H.evaluate(() => MODS.leave()); await U.waitForFunction(() => G.mapId === 'oakhaven', null, { timeout: 20000 }); await H.waitForTimeout(1500); const at = await U.evaluate(() => Math.hypot(Engine.cam.x - DOOR228.FRONT.x, Engine.cam.y - DOOR228.FRONT.y)); ok(at < 2, 'up again, both by the door (' + at.toFixed(1) + ')');
    same([await orrins(H), await orrins(U)], [1, 1], 'and he is at his graves again, on both'); await leave();

    // ---- a guest who has taken it out joins while the host is below
    await U.evaluate(() => { MODS.remove('under_oakhaven'); }); await to(66.7, 54.9); await press(); ok(await H.evaluate(() => G.mapId) === VAULT, 'the host goes down alone'); await quiet();
    await join(VAULT); ok(await list(U) === 'under_oakhaven true', 'a friend who joins him there, and has not the place, is let in'); await leave(); await H.evaluate(() => MODS.leave());

    // ---- another version of the game: not waited for, and said
    await U.evaluate(() => { MODS.remove('under_oakhaven'); window._v = MODS.oursVersion; MODS.oursVersion = () => '9.0.0'; }); await to(64.5, 57.5); await join('oakhaven'); await quiet(); await press(); await H.waitForFunction(() => heard.some((t) => /Both of you need the same file/.test(t)), null, { timeout: 20000 });
    ok(await H.evaluate(() => G.mapId) === 'oakhaven' && await list(U) === '', 'a friend with another version of the game: the host is told, and nobody goes'); await U.evaluate(() => { MODS.oursVersion = _v; });
    await U.waitForFunction(() => MODS.list().length === 1, null, { timeout: 20000 }); await press(); await U.waitForFunction((v) => G.mapId === v, VAULT, { timeout: 30000 }); ok(true, 'with the same version again, down they go');
    const errs = [...host.errors, ...guest.errors].filter((e) => !/map-unknown/.test(e)); ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
