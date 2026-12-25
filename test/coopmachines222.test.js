// test/coopmachines222.test.js — Phase 222: co-op sees the Steam Golem and the Aegis as the host does, and they fight the guest as
// they fight the host (js/machines222.js: the act in five bits, the way it has turned in the foe's direction byte, the floor as the
// extension 's222'); and what comes down on both travellers hurts both (js/office221.js also()).
//   PREVIEW_URL=http://127.0.0.1:3922 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopmachines222.test.js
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
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; const _c = animCreature; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.def && (e.def.office || e.def.machine) && !e.hidden && !e.dead) { const s = OFFICE221.show(e) || MACHINES222.show(e), k = s ? s.mv : '-'; if (__acts[__acts.length - 1] !== k) __acts.push(k); } return r; }; });
    await host.page.evaluate(() => {
      // a foe `d` paces past the one he is after (who: 'host' or 'guest'), on the side away from the other
      window.__foe = (type, who, d) => {
        for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.o221 = null; } OFFICE221.reset(); MACHINES222.reset();
        const S = PARTNER19.S, P = S.pp, c = Engine.cam; P.hp = P.hpMax = 9999; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = 9999;
        const at = who === 'host' ? c : S, o = who === 'host' ? S : c, L = Math.hypot(at.x - o.x, at.y - o.y) || 1;
        const e = hydrate({ kind: 'enemy', type, x: at.x + (at.x - o.x) / L * d, y: at.y + (at.y - o.y) / L * d }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e._o221in = e._m222in = true; e.m222f = Math.atan2(at.y - e.y, at.x - e.x); G.ents.push(e); window.__e = e;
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

    { await clear(); await host.page.evaluate(() => __foe('golem', 'host', 1.5)); await host.page.waitForFunction(() => __acts.includes('back'), null, { timeout: 60000 }); await guest.page.waitForTimeout(400);
      const h = await host.page.evaluate(() => __acts), g = await guest.page.evaluate(() => __acts); ok(same(h, g, 3) && strip(g).slice(0, 3).join() === 'wind,swing,back', 'the guest sees the Golem draw back, swing and come round as the host does: ' + strip(g).slice(0, 3).join(' '));
      const f = await host.page.evaluate(() => { __e.m222 = null; __e.m222w = 60; clearInterval(__keep); __e.x = 30; __e.m222f = 2.2; return __e.m222f; }); await guest.page.waitForTimeout(150);
      const fs = [await host.page.evaluate(() => __e.m222f), await guest.page.evaluate(theirs('golem') + '.m222f')]; ok(Math.abs(Math.atan2(Math.sin(fs[0] - fs[1]), Math.cos(fs[0] - fs[1]))) < 0.4, 'and it faces the same way on both pages ' + JSON.stringify([f, ...fs])); }

    { await place(18.5, 14.5); await clear(); await host.page.evaluate(() => { __foe('golem', 'guest', 1.5); window.__x0 = PARTNER19.S.x; window.__y0 = PARTNER19.S.y; window.__hp0 = PARTNER19.S.pp.hp; }); await host.page.waitForFunction(() => PARTNER19.S.pp.hp < __hp0, null, { timeout: 60000 }); await guest.page.waitForTimeout(700);
      const r = await host.page.evaluate(() => ({ far: Math.hypot(PARTNER19.S.x - __x0, PARTNER19.S.y - __y0), host: G.player.hp, x: PARTNER19.S.x, y: PARTNER19.S.y })), g = await guest.page.evaluate(() => [Engine.cam.x, Engine.cam.y]); ok(r.far > 1.6 && r.host === 9999 && Math.hypot(g[0] - r.x, g[1] - r.y) < 0.8, 'its swing throws the guest across the ground, on the guest\'s own page too ' + JSON.stringify([r, g])); }

    { await place(16.2, 15.6); const r = await host.page.evaluate(() => { __foe('golem', 'guest', 1.2); clearInterval(__keep); const S = PARTNER19.S; __e.x = 15.9; __e.y = 22.2; __e.m222f = Math.PI / 2; __e.m222 = { k: 'swing', t: 0, dur: 0.55 }; const a = S.pp.hp, b = G.player.hp, r0 = Math.random, g0 = S.rng; Math.random = () => 0.99; S.rng = () => 0.99; for (let i = 0; i < 30; i++) { __e.p19t = 'guest'; __e.p19r = 9; update(1 / 60); } Math.random = r0; S.rng = g0; return { g: a - S.pp.hp, h: b - G.player.hp }; }); ok(r.g > 0 && r.h > 0, 'both of you in the sweep, and it catches both ' + JSON.stringify(r)); }

    { await place(16.2, 15.6); const r = await host.page.evaluate(() => { __foe('hushwarden', 'guest', 1.2); clearInterval(__keep); const S = PARTNER19.S; __e.x = 15.9; __e.y = 22.4; const a = S.pp.hp, b = G.player.hp, r0 = Math.random, g0 = S.rng; __e.o221 = { k: 'fall', t: 0, dur: 0.6, a: Math.PI / 2 }; Math.random = () => 0.99; S.rng = () => 0.99; for (let i = 0; i < 20; i++) { __e.p19t = 'guest'; __e.p19r = 9; update(1 / 60); } Math.random = r0; S.rng = g0; return { g: a - S.pp.hp, h: b - G.player.hp }; }); ok(r.g > 0 && r.h > 0, 'the owner: "the hushwarden should hurt the player or players": his bell comes down on both ' + JSON.stringify(r)); }

    { await place(18.5, 14.5); await clear(); await host.page.evaluate(() => { __foe('aegis', 'guest', 3); __e.m222c = 0; }); await guest.page.waitForFunction(() => MACHINES222.floored(), null, { timeout: 60000 });
      const x0 = await guest.page.evaluate(() => { const x = Engine.cam.x; for (let i = 0; i < 6; i++) playerMove(Engine.cam, -0.1, 0); return [x, Engine.cam.x, Engine.cam.z - (G.player.feet || 0)]; }), hf = await host.page.evaluate(() => ({ me: MACHINES222.floored(), it: !!MACHINES222.G2.floor, sw: PARTNER19.input({ t: 'attack', label: 'slash right' }) }));
      ok(x0[0] === x0[1] && hf.it && !hf.sw.ok, 'the chord puts the guest on the floor: no step and no swing there ' + JSON.stringify([x0, hf])); await guest.page.waitForFunction(() => !MACHINES222.floored(), null, { timeout: 9000 }); await host.page.waitForFunction(() => !SYNC19._internal.H.frozen, null, { timeout: 4000 });
      ok(true, 'and lets it up again, free to walk'); const g = await guest.page.evaluate(() => __acts); ok(strip(g).join().includes('louvres,chord,shut'), 'the guest saw the chest open, the chord and the plates shut'); }

    { await place(18.5, 14.5); await host.page.evaluate(() => { __foe('golem', 'guest', 1.1); clearInterval(__keep); __e.stun = 9; }); await guest.page.waitForFunction('!!(' + theirs('golem') + ')', null, { timeout: 8000 }); const r = await host.page.evaluate(() => { const S = PARTNER19.S, P = S.pp; if (!P.weapons.includes('sword')) P.weapons.push('sword'); P.weapon = P.weapons.indexOf('sword'); const e = __e, out = []; const kills = PARTNER19.earned && PARTNER19.earned.kills; for (let i = 0; i < 2; i++) { e.m222 = null; e.stun = 9; e.x = S.x + 1; e.y = S.y; e.m222f = 0; S.dir = 0; S.atkT = S.songT = 0; const rg = S.rng; S.rng = () => 0; PARTNER19.input({ t: 'attack', label: 'slash right' }); S.rng = rg; out.push([e.m222k || 0, !!e.dead]); } return { out, kills, now: PARTNER19.earned && PARTNER19.earned.kills }; });
      ok(r.out[0][0] === 1 && !r.out[0][1] && r.out[1][1], 'two of the guest\'s blows from behind and the Golem sits down ' + JSON.stringify(r)); await guest.page.waitForFunction(() => G.ents.some((e) => e.m203die && e.m203fig === 'golem'), null, { timeout: 8000 }); ok(true, 'and it sits down on the guest\'s page too'); }

    { await place(18.5, 14.5); await host.page.evaluate(() => { __foe('aegis', 'host', 4); clearInterval(__keep); __e.stun = 9; }); await guest.page.waitForFunction('!!(' + theirs('aegis') + ')', null, { timeout: 8000 }); await host.page.evaluate(() => { window.__then = 0; MACHINES222.kneel(__e, () => { __then++; }); });
      const kn = () => { const g = G.ents.find((q) => q.m203as === 'kneel'); return !!g && [g.x, g.y]; }; await guest.page.waitForFunction(kn, null, { timeout: 8000 }); const h = await host.page.evaluate(() => [__e.x, __e.y]), g = await guest.page.evaluate(kn); ok(Math.hypot(h[0] - g[0], h[1] - g[1]) < 0.1, 'at the hymn the guest sees it kneel where it stood ' + JSON.stringify([h, g]));
      await host.page.waitForFunction(() => __then === 1 && __e.hidden && !G.ents.some((q) => q.m203as), null, { timeout: 20000 }); await guest.page.waitForFunction(() => !G.ents.some((q) => q.m203as), null, { timeout: 8000 }); ok(!(await guest.page.evaluate('!!(' + theirs('aegis') + ')')), 'and then it is gone from where it knelt, on both pages'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
