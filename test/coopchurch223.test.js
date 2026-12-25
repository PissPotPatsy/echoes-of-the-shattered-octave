// test/coopchurch223.test.js — Phase 223: co-op sees the Church's three as the host does, and they fight the guest as they fight the
// host (js/church223.js: the act in five bits, the Lamplighter's heading and the censer's place in the foe's direction byte, the fire
// on the ground and a burning coat as the extension 's223').
//   PREVIEW_URL=http://127.0.0.1:3923 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopchurch223.test.js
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
    // each page keeps the acts its own picture of him goes through
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; const _c = animCreature; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.def && e.def.church && !e.hidden && !e.dead) { const s = CHURCH223.show(e), k = s && s.mv ? s.mv : '-'; if (__acts[__acts.length - 1] !== k) __acts.push(k); } return r; }; });
    await host.page.evaluate(() => {
      // a foe `d` paces past the one he is after (who: 'host' or 'guest'), on the side away from the other
      window.__foe = (type, who, d) => {
        for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.m223 = null; } CHURCH223.reset();
        const S = PARTNER19.S, P = S.pp, c = Engine.cam; P.hp = P.hpMax = 9999; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = 9999;
        const at = who === 'host' ? c : S, o = who === 'host' ? S : c, L = Math.hypot(at.x - o.x, at.y - o.y) || 1;
        const e = hydrate({ kind: 'enemy', type, x: at.x + (at.x - o.x) / L * d, y: at.y + (at.y - o.y) / L * d }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true;  G.ents.push(e); window.__e = e;
        window.__keep && clearInterval(window.__keep); window.__keep = setInterval(() => { e.p19t = who; e.p19r = 9999; e.p19th = who === 'guest' ? [0, 60] : [60, 0]; e.alertT = 9999; }, 30); e.p19t = who; e.p19r = 9999;
      };
    });
    // the two stand a little apart, in the open
    await host.page.evaluate(() => { SYNC19.placeGuest(18.5, 23.5); PARTNER19.S.x = 18.5; PARTNER19.S.y = 23.5; Engine.cam.x = 16.5; Engine.cam.y = 23.5; }); await guest.page.waitForTimeout(600);
    const clear = async () => { for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts.length = 0; }); };
    const strip = (a) => a.filter((k) => k !== '-');
    const same = (h, g, n) => JSON.stringify(strip(h).slice(0, n)) === JSON.stringify(strip(g).slice(0, n));

    const place = async (gx, hx) => { await host.page.evaluate(([gx, hx]) => { SYNC19.placeGuest(gx, 23.5); PARTNER19.S.x = gx; PARTNER19.S.y = 23.5; Engine.cam.x = hx; Engine.cam.y = 23.5; }, [gx, hx]); await guest.page.waitForTimeout(500); };
    const theirs = (type) => `G.ents.find((e) => e.kind === 'enemy' && e.type === '${type}' && !e.hidden && !e.dead)`;


    { await clear(); await host.page.evaluate(() => { __foe('p95_flambeau', 'host', 2.2); }); await guest.page.waitForFunction(() => __acts.includes('ring'), null, { timeout: 60000 });
      const c = await guest.page.evaluate(() => new Promise((res) => { const e = G.ents.find((q) => q.type === 'p95_flambeau' && !q.hidden && !q.dead), L = []; const t = setInterval(() => { const q = CHURCH223.censerAt(e); if (q) L.push([Math.atan2(q.y - e.y, q.x - e.x), Math.hypot(q.x - e.x, q.y - e.y)]); if (L.length > 11) { clearInterval(t); res(L); } }, 40); setTimeout(() => { clearInterval(t); res(L); }, 2500); }));
      const turned = c.reduce((a, q, i) => a + (i ? Math.abs(Math.atan2(Math.sin(q[0] - c[i - 1][0]), Math.cos(q[0] - c[i - 1][0]))) : 0), 0); ok(c.length > 5 && turned > 1.5 && Math.max(...c.map((q) => q[1])) > 1.4, 'the guest sees the censer go round on its chain: ' + c.length + ' looks, ' + turned.toFixed(1) + ' radians');
      await host.page.waitForFunction(() => __acts.includes('gather'), null, { timeout: 60000 }); await guest.page.waitForTimeout(500); const h = await host.page.evaluate(() => __acts), g = await guest.page.evaluate(() => __acts); ok(same(h, g, 3) && strip(g).slice(0, 3).join() === 'letOut,ring,gather', 'and each thing he does, as the host does: ' + strip(g).slice(0, 3).join(' ')); }

    { await place(18.5, 14.5); await clear(); await host.page.evaluate(() => { __foe('p95_flambeau', 'guest', 2.1); window.__hp0 = PARTNER19.S.pp.hp; }); await host.page.waitForFunction(() => PARTNER19.S.pp.hp < __hp0, null, { timeout: 60000 }); const r = await host.page.evaluate(() => ({ host: G.player.hp, coat: CHURCH223.G2.coat, mine: CHURCH223.S.coat })); ok(r.host === 9999 && r.coat > 0 && !r.mine, 'the censer finds the guest, and it is the guest\'s coat that burns ' + JSON.stringify(r));
      await guest.page.waitForFunction(() => CHURCH223.burning(), null, { timeout: 6000 }); ok(true, 'and the guest\'s own page shows it'); }

    { await place(18.5, 11.5); await clear(); await host.page.evaluate(() => { __foe('p92_lamplighter', 'guest', 3); __e.m223c = 0; }); await host.page.waitForFunction(() => __e.m223 && __e.m223.k === 'draw' && CHURCH223.fires.length > 8, null, { timeout: 60000 });
      await guest.page.waitForFunction(() => CHURCH223.seen().length > 6 && G.ents.filter((e) => e.m223).length > 6, null, { timeout: 8000 }); const g = await guest.page.evaluate(() => ({ d: CHURCH223.seen().map((f) => Math.hypot(f.x - Engine.cam.x, f.y - Engine.cam.y)), n: G.ents.filter((e) => e.m223).length, own: CHURCH223.fires.length })); ok(g.own === 0 && g.d.every((d) => d > 1.5 && d < 2.6), 'the guest sees the ring of fire being drawn round it: ' + g.d.length + ' flames');
      const who = await host.page.evaluate(() => __e.m223 && __e.m223.who); ok(who === 'guest', 'he finishes it on the one he began it on'); await host.page.evaluate(() => { window.__hp0 = PARTNER19.S.pp.hp; window.__h0 = G.player.hp; }); await host.page.waitForFunction(() => __e.m223 && __e.m223.k === 'spent', null, { timeout: 60000 }); const r = await host.page.evaluate(() => ({ g: __hp0 - PARTNER19.S.pp.hp, h: __h0 - G.player.hp })); ok(r.g >= 5 && r.h === 0, 'closed, it burns the guest and not the host ' + JSON.stringify(r)); await guest.page.waitForFunction(() => __acts.join().includes('lift,flare,spent'), null, { timeout: 6000 }); ok(true, 'and the guest saw him lift the stave and bring it down');
      await host.page.evaluate(() => { CHURCH223.snuff(); __e.hidden = true; clearInterval(__keep); }); await guest.page.waitForFunction(() => !CHURCH223.seen().length && !G.ents.some((e) => e.m223), null, { timeout: 8000 }); ok(true, 'put out, it is out on both pages'); }

    { await place(16.2, 15.6); const r = await host.page.evaluate(() => { __foe('p95_sant', 'guest', 1.6); clearInterval(__keep); const S = PARTNER19.S; __e.x = 15.9; __e.y = 21.6; __e.m223 = { k: 'bless', t: 0, dur: 0.7 }; const a = S.pp.hp, b = G.player.hp, r0 = Math.random, g0 = S.rng; Math.random = () => 0.99; S.rng = () => 0.99; for (let i = 0; i < 30; i++) { __e.p19t = 'guest'; __e.p19r = 9; update(1 / 60); } Math.random = r0; S.rng = g0; return { g: a - S.pp.hp, h: b - G.player.hp }; }); ok(r.g >= 8 && r.h >= 8, 'the Brother-Captain\'s light falls on both of you ' + JSON.stringify(r)); }

    { await host.page.evaluate(() => { __e.m223 = null; __e.m223w = 60; __e.hp = __e.hpMax * 0.2; }); await guest.page.waitForFunction(() => { const e = G.ents.find((q) => q.type === 'p95_sant' && !q.hidden && !q.dead); return e && CHURCH223.fire(e) < 0.25 && CHURCH223.shade(e) < 1.8; }, null, { timeout: 8000 }); ok(true, 'worn down, his shade is as small on the guest\'s page'); }

    { await place(18.5, 14.5); await host.page.evaluate(() => { __foe('p92_lamplighter', 'guest', 3); __e.m223c = 0; }); await host.page.waitForFunction(() => __e.m223 && __e.m223.k === 'draw', null, { timeout: 60000 }); const k = await host.page.evaluate(() => { clearInterval(__keep); CHURCH223.G2.coat = 3; PARTNER19.fell('Glass-fire'); return PARTNER19.S.down; }); await host.page.waitForTimeout(500); const r = await host.page.evaluate(() => ({ k: __e.m223 && __e.m223.k, st: __e.state, coat: CHURCH223.G2.coat })); ok(r.coat === 0, 'down, the guest\'s coat is out'); ok(k && r.k !== 'draw', 'the one he was drawing round goes down, and he stops ' + JSON.stringify(r)); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
