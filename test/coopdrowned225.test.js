// test/coopdrowned225.test.js — Phase 225: co-op and the Drowned Hollow (js/drowned225.js). The guest's running, blows and Songs are
// heard as the host's are; it goes for whoever made the last sound; the guest may take the wrist; both pages see every act, and the
// person left standing (the five bits, the direction byte, the extension 's225a', the action 'p.s225').
//   PREVIEW_URL=http://127.0.0.1:3936 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopdrowned225.test.js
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
    // each page keeps the acts its own picture of it goes through
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; window.__faced = 0; const _c = animCreature; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.def && e.def.own === 'drowned' && !e.hidden && !e.dead) { const s = FIGHTS225.show(e), k = s ? (s.mv || s.stand).replace(/^(stop|wrist|cast).*/, '$1') : '-'; if (__acts[__acts.length - 1] !== k) __acts.push(k); if (Number.isFinite(e.m222f)) __faced++; } return r; }; window.__people = () => G.ents.filter((q) => q.m225p); });
    await host.page.evaluate(() => {
      window.__clear = () => { for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].m225p) G.ents.splice(i, 1); for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; if (e.state === 'saved') e.state = 'idle'; } DROWNED225.reset(); window.__foes = []; const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.glassed = false; P.voice = P.voiceMax = 100; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = 9999; G.noise = 1; if (!P.songs.includes('tending')) P.songs.push('tending'); };
      window.__foe = (who, f, s, o) => { const at = who === 'host' ? Engine.cam : PARTNER19.S, a = at.dir, e = hydrate(Object.assign({ kind: 'enemy', type: 'drowned', x: at.x + Math.cos(a) * f - Math.sin(a) * s, y: at.y + Math.sin(a) * f + Math.cos(a) * s }, o || {})); e.hp = e.hpMax = 9999; e.state = (o && o.state) || 'idle'; e._tgSeen = true; G.ents.push(e); __foes.push(e); return __foes.length - 1; };
    });
    const place = async (gx, gdir, hx, hdir) => {
      await host.page.evaluate(() => __clear()); await host.page.evaluate(([gx, gdir, hx, hdir]) => { SYNC19.placeGuest(gx, 23.5, gdir); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = gdir; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = hdir; }, [gx, gdir, hx, hdir]); await guest.page.waitForTimeout(500);
      await guest.page.evaluate((d) => { G.keys = {}; Engine.cam.dir = d; }, gdir); await host.page.waitForFunction((d) => Math.abs(normAng(PARTNER19.S.dir - d)) < 0.1, gdir, { timeout: 8000 }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __acts.length = 0; __faced = 0; });
    };
    const N = -Math.PI / 2, E = 0, W = Math.PI, k0 = () => host.page.evaluate(() => (__foes[0].m225 || {}).k), acts = (pg) => pg.evaluate(() => __acts.slice());

    // ---- the guest's feet, and the guest's blow
    { await place(18.5, W, 8.5, W); await host.page.evaluate(() => __foe('guest', 0, 1.6)); await guest.page.waitForFunction(() => /^loop/.test(__acts[__acts.length - 1] || ''), null, { timeout: 20000 }); await guest.page.evaluate(() => { G.keys = { w: true }; }); await guest.page.waitForTimeout(900); await guest.page.evaluate(() => { G.keys = {}; }); await guest.page.waitForTimeout(500); const h = await acts(host.page); ok(h.every((k) => /^loop/.test(k)) && h.length, 'the guest walks past it, and it does not wake ' + h.join()); ok((await acts(guest.page)).every((k) => /^loop/.test(k)), 'and the guest sees it at its own gesture: ' + (await acts(guest.page)).join()); }
    { await place(18.5, W, 8.5, W); await host.page.evaluate(() => __foe('guest', 1, 2.5)); await host.page.waitForFunction(() => __acts.length > 0, null, { timeout: 20000 }); await guest.page.evaluate(() => { G.keys = { w: true, shift: true }; }); await host.page.waitForFunction(() => __acts.includes('stop'), null, { timeout: 12000 }); await guest.page.evaluate(() => { G.keys = {}; }); ok(true, 'the guest runs, and it stops to listen'); await guest.page.waitForFunction(() => __acts.includes('stop'), null, { timeout: 6000 }); ok(true, 'and the guest sees it stop'); }
    // ---- the guest is the one it goes for, and strikes; the guest sees all of it
    { await place(18.5, E, 9.5, W); await host.page.evaluate(() => { __foe('guest', 1.3, 0); window.__hp0 = PARTNER19.S.pp.hp; window.__hh = G.player.hp; }); await guest.page.waitForFunction(() => __acts.length > 0, null, { timeout: 20000 }); await guest.page.evaluate(() => { window.__sw = setInterval(() => { if (!(G.attack.t > 0)) attack('slash right'); }, 200); }); await host.page.waitForFunction(() => PARTNER19.S.pp.hp < __hp0, null, { timeout: 60000 }); await guest.page.evaluate(() => clearInterval(__sw)); const h = await host.page.evaluate(() => ({ host: G.player.hp === __hh, who: __foes[0].p19t, ear: __foes[0].m225e && __foes[0].m225e.who })); ok(h.host && h.who === 'guest', 'the guest\'s blows wake it, and it is the guest its arms come down on ' + JSON.stringify(h)); await guest.page.waitForTimeout(700); const g = (await acts(guest.page)).join(), f = await guest.page.evaluate(() => __faced); ok(/loop\d/.test(g) && /scream/.test(g) && /cast/.test(g) && /thrown/.test(g) && f > 5, 'and the guest sees it scream, cast about and throw its arms, and the way it faces: ' + g); }
    { await guest.page.waitForTimeout(400); await host.page.waitForFunction(() => (__foes[0].m225 || {}).k === 'loop' || (window.__mv = (window.__mv || 0) + 1, SYNC19.placeGuest(22.5, 23.5, 0), false), null, { timeout: 30000, polling: 400 }); ok(await k0() === 'loop', 'off that spot and quiet, it forgets the guest'); }
    // ---- the guest's hand
    { await place(18.5, E, 9.5, W); await host.page.evaluate(() => { __foe('guest', 1, 0); window.__x0 = [G.player.xp, G.player.level, PARTNER19.S.earned.xp]; }); await guest.page.waitForFunction(() => __acts.length > 0 && DROWNED225.prompt(), null, { timeout: 20000 }); await guest.page.evaluate(() => { window.__g0 = G.ents.filter((e) => e.corpse || e.dying).length; interact(); }); await guest.page.waitForFunction(() => __acts.includes('wrist'), null, { timeout: 8000 }); ok(true, 'the guest takes its wrist, and sees that it has it'); await guest.page.waitForFunction(() => __people().length === 1, null, { timeout: 15000 }); const g0 = await guest.page.evaluate(() => __people()[0].m225p.mv); await guest.page.waitForFunction(() => /^loop/.test(__people()[0].m225p.mv), null, { timeout: 15000 }); await host.page.waitForTimeout(1200); const h = await host.page.evaluate(() => ({ p: __people().length, st: __foes[0].state, dead: __foes[0].dead, at: [__people()[0].x, __people()[0].y, __people()[0].m225p.mv], xp: [G.player.level === __x0[1] ? G.player.xp - __x0[0] : 22, PARTNER19.S.earned.xp - __x0[2]] })), g = await guest.page.evaluate(() => ({ at: [__people()[0].x, __people()[0].y, __people()[0].m225p.mv], foes: G.ents.filter((e) => e.type === 'drowned' && !e.dead && !e.hidden).length, ghosts: Math.max(0, G.ents.filter((e) => e.corpse || e.dying).length - __g0) })); ok(g0 === 'out' && h.p === 1 && h.st === 'saved' && h.dead && Math.hypot(h.at[0] - g.at[0], h.at[1] - g.at[1]) < 0.02 && h.at[2] === g.at[2], 'the thing comes out of it on both pages, and the same person is left standing at the same gesture ' + JSON.stringify([h, g])); ok(g.foes === 0 && g.ghosts === 0, 'the guest\'s page has no foe there, and saw nobody fall'); ok(h.xp[0] === 22 && h.xp[1] === 22, 'as much for each of you as a kill ' + h.xp); }
    // ---- what the guest is told: a wrist refused, and one put down by its own blow
    { await place(18.5, E, 9.5, W); await guest.page.evaluate(() => { window.__said = []; new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) __said.push(String(n.textContent)); }).observe(document.getElementById('msgs'), { childList: true, subtree: true }); });
      const t = await host.page.evaluate(() => { const e = __foes[__foe('guest', 1, 0, { state: 'chase' })]; update(1 / 60); e.m225u = 0; const r = DROWNED225.take('guest'); return [r, e.m225.k]; }); ok(!t[0] && t[1] !== 'wrist', 'just heard, it is not to be taken'); await guest.page.waitForFunction(() => __said.some((q) => /It is listening/.test(q)), null, { timeout: 8000 }); ok(true, 'and the guest is told why');
      await place(18.5, E, 9.5, W); await host.page.evaluate(() => { const e = __foes[__foe('guest', 1, 0)]; e.hp = 1; const S = PARTNER19.S, q = S.rng; S.atkT = S.songT = 0; S.rng = () => 0; PARTNER19.input({ t: 'attack', label: 'chop down' }); S.rng = q; window.__dead = e.dead; }); ok(await host.page.evaluate(() => __dead), 'the guest puts one down'); await guest.page.waitForFunction(() => __said.some((q) => /The Hollow goes down with it/.test(q)), null, { timeout: 8000 }); ok(!(await guest.page.evaluate(() => __said)).some((q) => /destroy/.test(q)), 'and is told what the host is told, and not that it destroyed anybody'); }
    // ---- stepped by hand on the host's page
    { await place(18.5, E, 14.5, E); const r = await host.page.evaluate(() => { const o = {}, S = PARTNER19.S, run = (n, fn) => { for (let i = 0; i < n; i++) { if (fn) fn(); update(1 / 60); } }; const at = (x, y) => { S.x = x; S.y = y; SYNC19.placeGuest(x, y, 0); };
        let e = __foes[__foe('guest', 1, 0)]; run(2); o.took = DROWNED225.take('guest'); run(20); o.k = e.m225.k; PARTNER19.pause(true); run(2); o.paused = [e.m225.k, e.state]; S.held = { f: 1, s: 0, run: true }; S.spd = 4; run(20); o.unheard = e.m225.k; PARTNER19.pause(false); S.held = { f: 0, s: 0, run: false };
        __clear(); at(18.5, 23.5); Engine.cam.x = 17.6; e = __foes[__foe('guest', 1, 0)]; run(2); DROWNED225.take('guest'); run(15); addNoise(2); run(1); o.host = e.m225.k; 
        __clear(); at(18.5, 23.5); e = __foes[__foe('guest', 1, 0)]; run(2); DROWNED225.take('guest'); run(15); PARTNER19.fell('A test'); run(3); o.down = [e.m225.k, e.state]; S.downT = 0.01; run(3); S.down = false; S.pp.hp = 9999;
        // both of you stand where the last sound was
        __clear(); at(18.5, 23.5); Engine.cam.x = 18.2; Engine.cam.y = 23.9; G.player.hp = S.pp.hp = 9999; const R = Math.random, Q = S.rng; Math.random = () => 0.99; S.rng = () => 0.99; e = __foes[__foe('guest', 1, 0, { state: 'chase' })]; run(60 * 3, () => { at(18.5, 23.5); }); Math.random = R; S.rng = Q; o.both = [G.player.hp < 9999, S.pp.hp < 9999]; return o; });
      ok(r.took && r.k === 'wrist' && r.paused.join() === 'loop,idle' && r.unheard === 'loop', 'a partner whose link has dropped lets go of the wrist and wakes nothing, however it was running ' + JSON.stringify(r)); ok(r.host === 'scream', 'the host\'s noise breaks the guest\'s hold'); ok(r.down.join() === 'loop,idle', 'put down with the wrist in hand, the guest leaves it at its loop'); ok(r.both[0] && r.both[1], 'both of you on the spot, its arms come down on both'); await host.page.evaluate(() => __clear()); }
    { await place(18.5, E, 14.5, E); await host.page.evaluate(() => { __foe('host', 1, 0); interact(); }); await guest.page.waitForFunction(() => __people().length === 1, null, { timeout: 20000 }); await guest.page.evaluate(() => SYNC19.leave ? SYNC19.leave() : NET19.leave()); await guest.page.waitForFunction(() => !SYNC19.isGuest(), null, { timeout: 15000 }); await guest.page.waitForTimeout(400); const g = await guest.page.evaluate(() => __people().length); ok(g === 0, 'the guest goes home, and nobody of the host\'s is standing there'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
