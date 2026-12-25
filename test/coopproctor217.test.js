// test/coopproctor217.test.js — Phase 217: co-op sees the host's Proctor blow for blow (the owner, 24 Dec 2026: "yes make the
// change for co op"). js/moves214.js wire() tells the guest which blow it is and what it did, on js/sync19.js's pose bits:
// the press after a blow on a glass arm, the stride past after a sweep that took nothing, whoever he is fighting.
//   PREVIEW_URL=http://127.0.0.1:3917 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopproctor217.test.js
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
    await host.page.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 14.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 99999; G.tod = 0.45; });
    const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    await guest.page.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing', null, { timeout: 30000 });
    await host.page.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 });
    // each page keeps a list of the blows its own pictures of him show
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__blows = []; const _c = animCreature; let last = null, who = null; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.sprite === 'proctor' && !e.hidden && e._m) { if (/^strike/.test(e._m.mv) && (e !== who || e._m.blows !== last)) { who = e; last = e._m.blows; window.__blows.push(e._m.mv); } if (e._m.mv !== window.__lm) { window.__lm = e._m.mv; (window.__log = window.__log || []).push(Math.round(performance.now() / 10) / 100 + ' ' + e._m.mv + (e.p219d ? ' D' : '') + ' b' + e._m.blows); } } return r; }; });
    await host.page.evaluate(() => PRESS219.setOn(false));   // (Phase 219) the rod's blows first; the press at the neck below
    const round = async (name, who, glass, agility, want) => {
      await host.page.evaluate(({ who, glass, agility }) => {
        for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true;
        const P = PARTNER19.S.pp, c = Engine.cam; G.player.glassed = who === 'host' && glass; P.glassed = who === 'guest' && glass; P.hp = P.hpMax = 99999; PARTNER19.S.stats.partnerHits = 0;
        G.player.attrs.Agility = P.attrs.Agility = agility;
        const at = who === 'host' ? { x: c.x, y: c.y } : { x: PARTNER19.S.x, y: PARTNER19.S.y }, o = who === 'host' ? { x: PARTNER19.S.x, y: PARTNER19.S.y } : { x: c.x, y: c.y }, d = Math.hypot(at.x - o.x, at.y - o.y) || 1;
        const e = hydrate({ kind: 'enemy', type: 'proctor', x: at.x + (at.x - o.x) / d * 0.95, y: at.y + (at.y - o.y) / d * 0.95 }); e.hp = e.hpMax = 99999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e.p19t = who; e.p19r = 9999; e.p19th = who === 'guest' ? [0, 60] : [60, 0]; G.ents.push(e); window.__e = e;
        window.__keep && clearInterval(window.__keep); window.__keep = setInterval(() => { e.p19t = who; e.p19r = 9999; e.p19th = who === 'guest' ? [0, 60] : [60, 0]; e.alertT = 9999; }, 50);
      }, { who, glass, agility });
      for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__blows.length = 0; });
      await host.page.waitForFunction(() => window.__blows.length >= 5, null, { timeout: 60000 }); await guest.page.waitForTimeout(500);
      const h = (await host.page.evaluate(() => window.__blows)).slice(0, 5), g = (await guest.page.evaluate(() => window.__blows)).slice(0, 5);
      ok(want(h), name + ', on the host: ' + h.join(' '));
      ok(JSON.stringify(h.slice(0, 5)) === JSON.stringify(g), name + ', the guest sees the same five blows: ' + g.join(' '));
      await host.page.evaluate(() => { clearInterval(window.__keep); window.__e.hidden = true; });
      await guest.page.waitForTimeout(300);
    };
    await round('he strikes the host, who has a glass arm: the press after every blow', 'host', true, 0, (h) => h.filter((m) => /^strikePress[SW]$/.test(m)).length >= 4 && h.some((m) => m === 'strikePressS') && h.some((m) => m === 'strikePressW'));
    await round('the host slips every blow: the sweep carries him past', 'host', false, 9999, (h) => h.includes('strikeCarry') && h.includes('strikeShoulder') && !h.includes('strikeSweep'));
    await round('he strikes the guest, who has no glass arm: his two blows in turn, no press', 'guest', false, 0, (h) => h.includes('strikeShoulder') && (h.includes('strikeSweep') || h.includes('strikeCarry')) && !h.some((m) => /Press/.test(m)));
    await round('he strikes the guest\'s glass arm: the press, on both screens', 'guest', true, 0, (h) => h.some((m) => /^strikePress/.test(m)));
    // (Phase 219) the press at the neck: held, both see it; the guest cannot step, its own name goes, its struggles count on the
    // host; let run, the eight seconds put the partner down
    const neck = async (free) => {
      await host.page.evaluate(() => { PRESS219.setOn(true); PRESS219.reset(); for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; const P = PARTNER19.S.pp, c = Engine.cam; P.glassed = G.player.glassed = false; P.hp = P.hpMax = 99999; P.attrs.Agility = 0; P.attrs.Strength = 30;
        const d = Math.hypot(PARTNER19.S.x - c.x, PARTNER19.S.y - c.y) || 1, e = hydrate({ kind: 'enemy', type: 'proctor', x: PARTNER19.S.x + (PARTNER19.S.x - c.x) / d * 0.95, y: PARTNER19.S.y + (PARTNER19.S.y - c.y) / d * 0.95 }); e.hp = e.hpMax = 99999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; G.ents.push(e); window.__e = e; window.__keep && clearInterval(window.__keep); window.__keep = setInterval(() => { e.p19t = 'guest'; e.p19r = 9999; e.p19th = [0, 60]; e.alertT = 9999; }, 50); });
      for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__blows.length = 0; });
      await host.page.waitForFunction(() => !!PRESS219.G2.by, null, { timeout: 40000 }); await guest.page.waitForFunction(() => PRESS219.S.remote, null, { timeout: 5000 });
      const at = await guest.page.evaluate(() => ({ x: Engine.cam.x, y: Engine.cam.y, name: document.getElementById('p219-name').firstChild.textContent }));
      if (!free) await guest.page.waitForTimeout(2600);
      const see = async (p) => p.evaluate(() => { const e = G.ents.find((q) => q.kind === 'enemy' && q.sprite === 'proctor' && !q.hidden); return { mv: e && e._m203 && e._m203.mv, drawn: !!(e && e.p219d) }; });
      const h = await see(host.page), g = await see(guest.page), blows = [await host.page.evaluate(() => window.__blows.slice()), await guest.page.evaluate(() => window.__blows.slice())];
      if (free) await guest.page.evaluate(() => { window.__fr = setInterval(() => { attack('slash right'); }, 90); }); else await guest.page.evaluate(() => { G.keys.w = false; });
      return { at, h, g, blows, log: await host.page.evaluate(() => __log.slice(-12).join(' | ')) };
    };
    { const r = await neck(false); ok(/^(strikeNeck|holdNeck)$/.test(r.h.mv) && r.g.mv === r.h.mv, 'held by the neck, the host and the guest see the same: ' + r.h.mv + ', ' + r.g.mv);
      ok(JSON.stringify(r.blows[0]) === JSON.stringify(r.blows[1]) && /strikeDraw[SW],strikeNeck$/.test(r.blows[0].join()), 'the blow, the press drawn, the press at the neck, on both screens: ' + r.blows[1].join(' ') + ' (host: ' + r.blows[0].join(' ') + (r.log ? ' ' + r.log : '') + ')');
      ok(r.at.name === 'Guest Tester', 'the guest sees its own name on the screen: ' + r.at.name); const n = await guest.page.evaluate(() => document.getElementById('p219-name').firstChild.textContent); ok(n !== 'Guest Tester' && n.length === 12, 'and it goes, letter by letter: ' + n);
      const still = await guest.page.evaluate(async () => { const x = Engine.cam.x, y = Engine.cam.y; playerMove(Engine.cam, 0.4, 0.2); return Engine.cam.x === x && Engine.cam.y === y; }); ok(still, 'the guest cannot step');
      await host.page.evaluate(() => { clearInterval(window.__keep); const e = window.__e; window.__keep = setInterval(() => { e.p19t = 'host'; e.p19r = 9999; e.p19th = [60, 0]; }, 30); });   // (the review) he turns to the host while he holds the guest: the count goes on
      await host.page.waitForFunction(() => PARTNER19.S.down, null, { timeout: 20000 }); ok(true, 'eight seconds: the partner goes down'); await guest.page.waitForFunction(() => !PRESS219.S.by, null, { timeout: 5000 });
      await host.page.evaluate(() => { clearInterval(window.__keep); window.__e.hidden = true; PARTNER19.S.down = false; PARTNER19.S.pp.hp = 99999; }); await guest.page.waitForTimeout(600); }
    { await neck(true); await host.page.waitForFunction(() => !PRESS219.G2.by, null, { timeout: 12000 }); const o = await host.page.evaluate(() => ({ down: PARTNER19.S.down, frees: PRESS219.S.st.frees, belt: !window.__e.p219d })); await guest.page.evaluate(() => clearInterval(window.__fr)); await guest.page.waitForFunction(() => !PRESS219.S.by, null, { timeout: 5000 });
      ok(!o.down && o.frees === 1 && o.belt, 'the guest\'s own struggles tear it loose, and he reels ' + JSON.stringify(o)); await host.page.evaluate(() => { clearInterval(window.__keep); window.__e.hidden = true; }); }
    { // (Phase 219) a foe that turns to the other traveller in this very step does not strike them without winding up
      const r = await host.page.evaluate(() => { PRESS219.setOn(false); const S = PARTNER19.S; for (const q of G.ents) if (q.kind === 'enemy') q.hidden = true; S.pp.hp = S.pp.hpMax = 99999; S.pp.attrs.Agility = 0; let n = 0, first = 1e9; for (let k = 0; k < 6; k++) { const e = hydrate({ kind: 'enemy', type: 'proctor', x: S.x + 0.8, y: S.y }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e.cool = 0; e.p19t = 'host'; e.p19r = 0; e.p19th = [0, 60]; G.ents.push(e); const h0 = S.pp.hp; let i = 0; for (; i < 90 && S.pp.hp === h0; i++) enemyUpdate(e, 1 / 30); if (S.pp.hp < h0) { n++; first = Math.min(first, i); } e.hidden = true; } PRESS219.setOn(true); return { n, first }; });
      ok(r.n >= 3 && r.first >= 8, 'turning to the other of you, he still winds up first ' + JSON.stringify(r)); }
    { // (the review) the guest gone quiet, or the host put down by someone else: he lets go
      const r = await host.page.evaluate(() => { const S = PARTNER19.S, mk = () => { for (const q of G.ents) if (q.kind === 'enemy') q.hidden = true; const e = hydrate({ kind: 'enemy', type: 'proctor', x: S.x + 0.8, y: S.y }); e.hp = e.hpMax = 9999; e.state = 'chase'; G.ents.push(e); return e; }, out = {};
        PRESS219.reset(); PRESS219.take(mk(), true); out.took = !!PRESS219.G2.by; S.paused = true; update(1 / 60); out.quiet = !PRESS219.G2.by; S.paused = false;
        const e = mk(); e.x = Engine.cam.x + 0.8; e.y = Engine.cam.y; PRESS219.take(e, false); out.mine = !!PRESS219.S.by; const was = S.hostDown; S.hostDown = true; update(1 / 60); out.down = !PRESS219.S.by; S.hostDown = was; e.hidden = true; return out; });
      ok(r.took && r.quiet && r.mine && r.down, 'he lets go of a guest who has dropped out, and of a host another foe has put down ' + JSON.stringify(r)); }
    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
