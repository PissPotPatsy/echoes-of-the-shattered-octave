// test/coopblow230.test.js — Phase 230 B: the blow with two travellers. The guest swings on his own page; the host deals it by the one rule both go
// by (js/blow230.js), with what the guest has paid for and holds; what stands open he cannot miss; and he is told what the foe lost.
//   PREVIEW_URL=http://127.0.0.1:3982 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopblow230.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/coopslag228.test.js). Never starts a server.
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
    const relay = new Relay(), host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest'), H = host.page, U = guest.page; for (const p of [H, U]) p.setDefaultTimeout(40000);
    await newGame(H, 'Host Tester'); await newGame(U, 'Guest Tester');
    // what the guest owns: a sword with the Sun-Glass edge, a mace, a maul, and Bell-Breaker
    await U.evaluate(() => { const p = G.player; p.weapons = ['sword', 'mace', 'maul']; p.weapon = 0; p.level = 4; p.perks = { bellbreaker: true }; p.weapEnch = { sword: ENCHANTMENTS.find((e) => e.id === 'sun') }; });
    for (const p of [H, U]) await p.evaluate(() => { window.heard = []; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) heard.push(n.textContent); }).observe(document.querySelector('#msgs'), { childList: true }); });
    await H.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 0.45; });
    const code = await H.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code); await U.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, code);
    await U.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing'); await H.waitForFunction(() => SYNC19.isHost() && SYNC19.active()); await H.waitForTimeout(1500);
    const paid = await H.evaluate(() => { const p = PARTNER19.S.pp; return [Object.keys(p.perks).join(), p.weapEnch.sword && p.weapEnch.sword.id, p.weapons.join()].join(' '); }); ok(paid === 'bellbreaker sun sword,mace,maul', 'the guest brings his perk and his light-glass with him: ' + paid);
    // the host keeps a foe before the guest, doing one thing (held) for as long as it is asked to; the guest's own dice are set to miss
    await H.evaluate(() => { window.foe = null; window.hold = null; const _u = update; update = function (dt) { const e = foe; if (e && !e.dead) { e.x = 12.5; e.y = 10.4; e.state = 'chase'; e.alertT = 99; if (hold) hold(e); } PARTNER19.S.pp.hp = PARTNER19.S.pp.hpMax; return _u.apply(this, arguments); };
      window.put = (type, h) => { for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1); const e = hydrate({ kind: 'enemy', type, x: 12.5, y: 10.4 }); e.p205prov = true; e.state = 'chase'; e.alertT = 99; G.ents.push(e); e.hp = e.hpMax = 5000; e.p19s = 1; foe = e; hold = h; PARTNER19.S.rng = () => 0.999; Engine.cam.x = 6.5; Engine.cam.y = 18.5; SYNC19.placeGuest(12.5, 11.4, -Math.PI / 2); return true; }; });
    // one swing of the guest's, on his own page. His last step may still be on the wire when he is put before the foe, and then it finds air: he swings again
    const swing = async (w, miss) => {
      await U.waitForFunction(() => Math.hypot(Engine.cam.x - 12.5, Engine.cam.y - 11.4) < 0.2); await H.waitForFunction(() => Math.hypot(PARTNER19.S.x - 12.5, PARTNER19.S.y - 11.4) < 0.2); await U.evaluate((w) => { heard.length = 0; G.player.weapon = w; Engine.cam.dir = -Math.PI / 2; }, w); await H.evaluate(() => { window.m0 = BLOW230.mark(); });
      for (let i = 0; i < 6; i++) {
        await U.waitForFunction(() => !(G.attack.t > 0)); await U.evaluate(() => { Engine.cam.dir = -Math.PI / 2; attack('chop down'); });
        try { if (miss) { await U.waitForFunction(() => heard.some((t) => /miss|slip/i.test(t)), null, { timeout: 4000 }); return H.evaluate(() => BLOW230.lost(m0, foe)); } await H.waitForFunction(() => BLOW230.since(m0).some((b) => b.e === foe && b.how.by === 'guest'), null, { timeout: 4000 }); break; } catch (e) { if (i === 5) throw new Error('no blow in six swings; the guest heard: ' + JSON.stringify(await U.evaluate(() => heard.slice(-6)))); }
      }
      const lost = await H.evaluate(() => BLOW230.lost(m0, foe)); await U.waitForFunction((n) => heard.some((t) => t.endsWith(' for ' + n + '.')), lost); return lost; };
    await H.evaluate(() => put('bosun', (e) => { e.o221 = { k: 'rap1', t: 0, dur: 9 }; })); ok(await swing(0, true) === 0, 'Teller at his count, and the dice against him: the guest misses');
    await H.evaluate(() => put('bosun', (e) => { e.o221 = { k: 'recount', t: 0, dur: 9 }; })); const a = await swing(0); ok(a > 0, 'his count lost, he cannot be missed, whatever the dice; the guest is told what he lost: ' + a);
    const b = await H.evaluate(() => { const q = BLOW230.since(m0).find((x) => x.how.by === 'guest'); return [q.how.open, q.how.id, q.n].join(); }); ok(b === '1.5,sword,' + a, 'half as much again: ' + b);
    await H.evaluate(() => put('dirge', (e) => { e.m225 = { k: 'broke', t: 0, dur: 9 }; })); ok(await swing(0) > 0 && await U.evaluate(() => heard.some((t) => t === DIRGE225.TX.open)), 'an open Dirge: twice, and he is told so');
    await H.evaluate(() => put('legionnaire', (e) => { e.stun = 2; })); ok(await swing(0) > 0 && await U.evaluate(() => heard.some((t) => t === BLOW230.TX.grille)), 'a bell that has stopped: through the grille, and he is told');
    await H.evaluate(() => { put('proctor', (e) => { e.gaze = 0; }); PARTNER19.S.rng = () => 0.1; }); ok(await swing(1) > 0, 'his mace, at a proctor from the side'); await U.waitForFunction(() => heard.some((t) => t === BLOW230.TX.knee)); ok(await H.evaluate(() => foe.stun > 0 || foe.m230k > 0), 'the knee: he is stopped, and the guest is told');
    await H.evaluate(() => { put('proctor', null); foe.p219d = true; }); ok(await swing(0) > 0, 'struck with the press out, he cannot be missed'); await U.waitForFunction(() => heard.some((t) => t === PRESS219.TX.knocked)); ok(await H.evaluate(() => !foe.p219d), 'and it is out of his hand');
    const slow = await U.evaluate(() => { G.player.weapon = 2; const w = currentWeapon().speed; return [w, ARMS12.grip('maul', () => currentWeapon().speed)]; }); ok(slow[1] > slow[0], 'a two-hander is as slow in his hands as in yours: ' + slow.join(' to '));
    await H.evaluate(() => { put('legionnaire', null); foe.hp = 1; PARTNER19.S.rng = () => 0.1; }); await swing(0); await H.waitForFunction(() => foe.dead); await U.waitForFunction(() => heard.some((t) => /destroy/i.test(t))); ok(true, 'and what he ends, ends on both pages');
    const bad = [...host.errors, ...guest.errors].filter((t) => !/ERR_|Failed to load|favicon/.test(t)); ok(!bad.length, 'no error on either page ' + bad.slice(0, 3).join(' | '));
    console.log(`coopblow230: ${passed} passed, 0 failed`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
