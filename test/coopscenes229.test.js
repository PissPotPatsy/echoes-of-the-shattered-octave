// test/coopscenes229.test.js — Phase 229: co-op, what Kaelen and Lyra are doing in the story's scenes (js/scenes229.js, SYNC19.extend 's229d'):
// the guest's page has only their figures; what they do comes from the host.
//   PREVIEW_URL=http://127.0.0.1:3974 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/one-browser.sh timeout 300 node test/coopscenes229.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/coopvoices226.test.js). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3974') + '/?nosw=1';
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
    const H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x === undefined ? null : x, { timeout: ms || 60000 });
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => {
      // every one of the two on this page's map that is seen, and what is seen of him
      window.__two = () => G.map.entities.filter((e) => e && !e.hidden && PEOPLE229.is(e)).map((e) => ({ who: PEOPLE229.is(e), x: e.x, y: e.y, keep: PEOPLE229.kept(e), mv: (PEOPLE229.now(e) || {}).mv || '', wear: PEOPLE229.dress(e) }));
      window.__one = (who) => __two().find((q) => q.who === who) || {};
    });
    await H(() => { window.__go = (f, id, x, y) => { Object.assign(G.flags, f); G.maps[id].entities.forEach((e) => { if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } }); loadMap(id, { x, y, dir: 0 }); G.state = 'play'; G.fadeT = 0; }; });

    // ---- the camp: people the map has, on both pages
    await H(() => __go({ part3: true, part4: true, escaped: true, lyra_dw_met: true }, 'deepwoods', 34, 42.5));
    await until(guest, () => G.mapId === 'deepwoods' && /^(sit|seat)$/.test(__one('lyra').keep) && __one('kaelen').keep === 'sit'); ok(true, 'the camp: the guest sees them both sat');
    ok(await Gu(() => __one('lyra').wear === 'coat' && __one('kaelen').wear === 'bare'), 'in the clothes of the day');
    await until(host, () => __one('lyra').mv === 'slate', undefined, 60000); await until(guest, () => __one('lyra').mv === 'slate', undefined, 6000); ok(true, 'she writes on her slate, and the guest sees it');
    await until(host, () => __one('lyra').mv === ''); await until(guest, () => __one('lyra').mv === '', undefined, 6000); ok(true, 'and sees her stop');

    // ---- by the bow: figures only the scene has
    await H(() => __go({ coda_done: true, lyra_voice: true, herald_come: true, herald_answered: true, h66: 8 }, 'deepwoods', 24, 47.4));
    await until(guest, () => { const l = __two().find((q) => q.who === 'lyra' && q.keep === 'hand'), k = __two().find((q) => q.who === 'kaelen' && q.keep === 'hand'); return !!l && !!k && l.y < k.y && Math.hypot(l.x - k.x, l.y - k.y) < 0.6; }); ok(true, 'by the bow: her hand in his, she at his left, on the guest\'s page too');

    // ---- the Boar: one of her, wherever she is, and the sleeve
    await H(() => { for (const k of ['part3', 'part4', 'escaped', 'coda_done', 'herald_come', 'herald_answered', 'h66', 'lyra_voice']) delete G.flags[k]; G.day = BOAR48.DAY; G.tod = 20.01 / 24; delete G.flags.p48; delete G.flags.davin_gone; window.showEvent = () => { }; __go({ lyra_met: true, kaelen_met: true }, 'tavern', 8.5, 9.4); });
    await until(host, () => BOAR48.stage() === 1); await until(guest, () => G.mapId === 'tavern' && __one('kaelen').wear === 'sleeve'); ok(true, 'the Boar: his sleeve is laced, on the guest\'s page');
    await H(() => { BOAR48.way('kids'); G.state = 'play'; }); await until(guest, () => __one('lyra').keep === 'heart', undefined, 30000);
    ok(await Gu(() => { const L = __two().filter((q) => q.who === 'lyra'); return L.length === 1 && L[0].y > 6 && L[0].y < 7.6; }), 'the count: there is one of her, at the hearth, her hand on his heart');
    await until(host, () => BOAR48.stage() === 3 && BOAR48.R.step >= 2, undefined, 60000); await until(guest, () => __one('kaelen').wear === 'bare', undefined, 6000); ok(true, 'the sleeve is torn off for the guest as for the host');
    await until(guest, () => { const L = __two().filter((q) => q.who === 'lyra'); return L.length === 1 && L[0].y < 2 && L[0].keep === 'hush'; }, undefined, 30000); ok(true, 'and she is behind the bar, and still only one of her');
    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
