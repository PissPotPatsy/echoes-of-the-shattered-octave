// test/coopoffice221.test.js — Phase 221: co-op sees the Office's six as the host does, and they fight the guest as they fight the
// host (js/office221.js: the act in five bits on the foe, the rope, the ring and Mallow's lines as the extension 's221').
//   PREVIEW_URL=http://127.0.0.1:3921 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopoffice221.test.js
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
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; const _c = animCreature; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.def && e.def.office && !e.hidden && !e.dead) { const s = OFFICE221.show(e), k = s ? s.mv : '-'; if (__acts[__acts.length - 1] !== k) __acts.push(k); } return r; }; });
    await host.page.evaluate(() => {
      // a man of the Office `d` paces past the one he is after (who: 'host' or 'guest'), on the side away from the other
      window.__foe = (type, who, d) => {
        for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.o221 = null; } OFFICE221.reset();
        const S = PARTNER19.S, P = S.pp, c = Engine.cam; P.hp = P.hpMax = 9999; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = 9999;
        const at = who === 'host' ? c : S, o = who === 'host' ? S : c, L = Math.hypot(at.x - o.x, at.y - o.y) || 1;
        const e = hydrate({ kind: 'enemy', type, x: at.x + (at.x - o.x) / L * d, y: at.y + (at.y - o.y) / L * d }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e._o221in = true; G.ents.push(e); window.__e = e;
        window.__keep && clearInterval(window.__keep); window.__keep = setInterval(() => { e.p19t = who; e.p19r = 9999; e.p19th = who === 'guest' ? [0, 60] : [60, 0]; e.alertT = 9999; }, 30); e.p19t = who; e.p19r = 9999;
      };
    });
    // the two stand a little apart, in the open
    await host.page.evaluate(() => { SYNC19.placeGuest(18.5, 23.5); PARTNER19.S.x = 18.5; PARTNER19.S.y = 23.5; Engine.cam.x = 16.5; Engine.cam.y = 23.5; }); await guest.page.waitForTimeout(600);
    const clear = async () => { for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts.length = 0; }); };
    const strip = (a) => a.filter((k) => k !== '-');
    const same = (h, g, n) => JSON.stringify(strip(h).slice(0, n)) === JSON.stringify(strip(g).slice(0, n));

    { await clear(); await host.page.evaluate(() => __foe('bosun', 'host', 1.0)); await host.page.waitForFunction(() => __acts.filter((k) => k !== '-').length >= 6, null, { timeout: 60000 }); await guest.page.waitForTimeout(500);
      const h = await host.page.evaluate(() => __acts), g = await guest.page.evaluate(() => __acts); ok(same(h, g, 5) && strip(h).slice(0, 5).join() === 'rap1,rap2,rap3,fourUp,fourHit', 'Teller counts at the host, and the guest sees the same count: ' + strip(g).slice(0, 5).join(' ')); }

    { await clear(); await host.page.evaluate(() => { __foe('marine', 'guest', 4.5); __e.hookT = 0.2; window.__x0 = PARTNER19.S.x; }); await host.page.waitForFunction(() => __e.o221 && __e.o221.k === 'haul', null, { timeout: 40000 });
      await guest.page.waitForFunction(() => OFFICE221.lines().some((l) => l[4] === 2), null, { timeout: 5000 }); ok(true, 'the hook is in the guest, and the guest sees the rope to its own coat');
      const w = await host.page.evaluate(() => ({ x: PARTNER19.S.x, hp: PARTNER19.S.pp.hp, mine: !!OFFICE221.S.haul })), g0 = await guest.page.evaluate(() => Engine.cam.x); await guest.page.waitForTimeout(900);
      const w2 = await host.page.evaluate(() => PARTNER19.S.x), g1 = await guest.page.evaluate(() => Engine.cam.x); ok(w2 > w.x + 0.2 && g1 > g0 + 0.2 && w.hp < 9999 && !w.mine, 'the guest is hauled toward him, on both screens ' + JSON.stringify([w.x, w2, g0, g1]));
      const h = await host.page.evaluate(() => __acts), g = await guest.page.evaluate(() => __acts); ok(same(h, g, 3), 'whirl, throw and haul look the same to both: ' + strip(g).slice(0, 3).join(' '));
      await host.page.evaluate(() => { __foe('marine', 'guest', 6); __e.hookT = 0.2; }); await host.page.waitForFunction(() => __e.o221 && __e.o221.k === 'haul', null, { timeout: 40000 });
      const cut = await host.page.evaluate(() => { const P = PARTNER19.S.pp; if (!P.weapons.includes('sword')) P.weapons.push('sword'); P.weapon = P.weapons.indexOf('sword'); PARTNER19.S.atkT = 0; PARTNER19.S.songT = 0; PARTNER19.input({ t: 'attack', label: 'slash right' }); return { k: __e.o221 && __e.o221.k, held: !!OFFICE221.G2.haul }; }); ok(cut.k === 'lost' && !cut.held, 'the guest\'s blade cuts the line ' + JSON.stringify(cut));
      const out = await host.page.evaluate(() => { __foe('marine', 'guest', 5); const S = PARTNER19.S, x = Engine.cam.x; __e.o221 = { k: 'haul', t: 0, dur: 1, who: 'guest', L: 5 }; OFFICE221.G2.haul = __e; clearInterval(__keep); S.paused = true; __e.p19t = 'host'; for (let i = 0; i < 20; i++) update(1 / 60); const r = { held: !!OFFICE221.G2.haul, moved: Math.abs(Engine.cam.x - x) }; S.paused = false; return r; }); ok(!out.held && out.moved < 0.05, 'a guest who drops out is let go, and the host is not hauled in its place ' + JSON.stringify(out)); }

    { await host.page.evaluate(() => { SYNC19.placeGuest(18.5, 23.5); PARTNER19.S.x = 18.5; Engine.cam.x = 14.5; }); await guest.page.waitForTimeout(500); await clear(); await host.page.evaluate(() => __foe('hushwarden', 'guest', 1.7)); await guest.page.waitForFunction(() => OFFICE221.hushed(Engine.cam.x, Engine.cam.y) && G.mutedT > 0, null, { timeout: 40000 });
      await host.page.waitForFunction(() => OFFICE221.hushed(PARTNER19.S.x, PARTNER19.S.y), null, { timeout: 5000 });   // (the ring is still spreading: wait until the host's own has reached the guest)
      const r = await host.page.evaluate(() => { const P = PARTNER19.S.pp, S = PARTNER19.S; if (!P.songs.includes('tending')) P.songs.push('tending'); P.voice = P.voiceMax = 60; S.songT = S.atkT = 0; const a = PARTNER19.input({ t: 'song', id: 'tending' }); return { a, v: P.voice, host: OFFICE221.hushed(Engine.cam.x, Engine.cam.y) }; }); ok(r.v === 60 && !r.host, 'the grey ring lies on the ground for both; the guest inside it cannot sing, the host outside it is not touched ' + JSON.stringify(r)); }

    { const r = await host.page.evaluate(() => { __foe('captain', 'guest', 1.2); const S = PARTNER19.S, P = S.pp; P.weapon = P.weapons.indexOf('sword'); for (let i = 0; i < 4; i++) update(1 / 60); const hp = __e.hp; S.atkT = S.songT = 0; S.dir = Math.atan2(__e.y - S.y, __e.x - S.x); const rg = S.rng; S.rng = () => 0; PARTNER19.input({ t: 'attack', label: 'slash right' }); S.rng = rg; return { k: __e.o221 && __e.o221.k, same: __e.hp === hp }; }); ok(r.same && /^(turnAside|answer)$/.test(r.k), 'Brennick turns the guest\'s blow too ' + JSON.stringify(r)); }

    { await clear(); await host.page.evaluate(() => { __foe('pressman', 'guest', 1.0); PARTNER19.S.pp.songs = ['tending']; }); await guest.page.waitForFunction(() => { const h = Engine && OFFICE221.nameOf(G.player) !== G.player.name; return h; }, null, { timeout: 90000 });
      const g = await guest.page.evaluate(() => ({ name: OFFICE221.nameOf(G.player), song: OFFICE221.refuses('tending', false) })), h = await host.page.evaluate(() => ({ mine: OFFICE221.S.out, name: OFFICE221.nameOf(G.player) === G.player.name })); ok(g.song && h.mine === null && h.name, 'Mallow strikes out the guest\'s compass, Song and name on the guest\'s page only ' + JSON.stringify([g, h]));
      await host.page.evaluate(() => { clearInterval(__keep); killEnemy(__e, false); }); await guest.page.waitForFunction(() => OFFICE221.nameOf(G.player) === G.player.name && !OFFICE221.refuses('tending', false), null, { timeout: 8000 }); ok(true, 'and it all comes back when he falls'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
