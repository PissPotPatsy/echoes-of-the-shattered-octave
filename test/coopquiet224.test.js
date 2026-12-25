// test/coopquiet224.test.js — Phase 224: co-op and the Quiet Faith (js/quiet224.js). Either traveller's eyes stop a brother; behind is
// behind the one he is after; the act in five bits, his heading in the direction byte; the bell on a guest's head, the guest's limp and
// the shadow at the guest's feet as the extension 's224'.
//   PREVIEW_URL=http://127.0.0.1:3927 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopquiet224.test.js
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
    // each page keeps the acts its own picture of him goes through, and the shadows it asks for
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; window.__shade = 0; const _c = animCreature; animCreature = function (e) { const r = _c.apply(this, arguments); if (e.kind === 'enemy' && e.def && e.def.faith && !e.hidden && !e.dead) { const s = QUIET224.show(e), k = s ? s.mv || s.stand || s.walk : '-'; if (__acts[__acts.length - 1] !== k) __acts.push(k); if (QUIET224.shadows().length) __shade++; } return r; }; });
    await host.page.evaluate(() => {
      // a foe after `who`, `f` paces before them and `s` to their right (behind: less than nothing)
      window.__clear = () => { window.__keep && clearInterval(window.__keep); window.__keep = null; for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } QUIET224.reset(); window.__foes = []; const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.voice = P.voiceMax = 100; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = 9999; if (!P.songs.includes('tending')) P.songs.push('tending'); };
      window.__foe = (type, who, f, s) => {
        const at = who === 'host' ? Engine.cam : PARTNER19.S, a = at.dir, e = hydrate({ kind: 'enemy', type, x: at.x + Math.cos(a) * f - Math.sin(a) * s, y: at.y + Math.sin(a) * f + Math.cos(a) * s }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e.p19t = who; e.p19r = 9999; e.__who = who; G.ents.push(e); __foes.push(e);
        if (!window.__keep) window.__keep = setInterval(() => { for (const q of __foes) { q.p19t = q.__who; q.p19r = 9999; q.p19th = q.__who === 'guest' ? [0, 60] : [60, 0]; q.alertT = 9999; } }, 30); return __foes.length - 1;
      };
    });
    // the two of them: the guest at gx looking gdir, the host at hx looking hdir, on one line across the field
    const place = async (gx, gdir, hx, hdir) => {
      await host.page.evaluate(() => __clear()); await host.page.evaluate(([gx, gdir, hx, hdir]) => { SYNC19.placeGuest(gx, 23.5, gdir); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = gdir; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = hdir; }, [gx, gdir, hx, hdir]); await guest.page.waitForTimeout(500);
      await guest.page.evaluate((d) => { Engine.cam.dir = d; }, gdir); await host.page.waitForFunction((d) => Math.abs(normAng(PARTNER19.S.dir - d)) < 0.1, gdir, { timeout: 8000 }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __acts.length = 0; __shade = 0; });
    };
    const N = -Math.PI / 2, SO = Math.PI / 2, E = 0, W = Math.PI;
    const strip = (a) => a.filter((k) => k !== '-');

    // ---- either of you
    { await place(18.5, N, 14.5, N); await host.page.evaluate(() => { __foe('tongueless', 'host', 4, 0); }); await host.page.waitForFunction(() => __acts.includes('stand'), null, { timeout: 20000 }); const a = await host.page.evaluate(() => [__foes[0].x, __foes[0].y]); await host.page.waitForTimeout(500); const b = await host.page.evaluate(() => [__foes[0].x, __foes[0].y]); ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02, 'the host looks at him, and he stops'); await guest.page.waitForFunction(() => __acts.includes('stand'), null, { timeout: 6000 }); ok(true, 'and the guest sees him stand'); }
    { await place(18.5, W, 14.5, W); const r = await host.page.evaluate(() => { __foe('tongueless', 'host', -2.2, 0); return QUIET224.lookedAt(__foes[0]); }); await host.page.waitForFunction(() => __acts.includes('stand'), null, { timeout: 20000 }); const h = await host.page.evaluate(() => ({ l: !!__foes[0].m224l, off: Math.abs(normAng(Math.atan2(__foes[0].y - Engine.cam.y, __foes[0].x - Engine.cam.x) - Engine.cam.dir)), k: __acts.slice() })); ok(h.l && h.off > 2.5 && !h.k.includes('crouch'), 'behind the host\'s back but in the guest\'s eye: he stops there too ' + JSON.stringify([r, h])); }

    // ---- the guest is the one he is after
    { await place(18.5, E, 10.5, W); await host.page.evaluate(() => { __foe('tongueless', 'guest', 0.4, 4); window.__hp0 = PARTNER19.S.pp.hp; }); await host.page.waitForFunction(() => PARTNER19.S.pp.hp < __hp0, null, { timeout: 60000 });
      const h = await host.page.evaluate(() => ({ host: G.player.hp, limp: QUIET224.G2.limp > 0, mine: QUIET224.S.limp > 0, shade: __shade, d: Math.abs(normAng(Math.atan2(__foes[0].y - PARTNER19.S.y, __foes[0].x - PARTNER19.S.x) - PARTNER19.S.dir)) })); ok(h.host === 9999 && h.limp && !h.mine && h.d > 1.7, 'he goes round behind the guest, and it is the guest who is cut and limps ' + JSON.stringify(h));
      await guest.page.waitForFunction(() => QUIET224.limping(), null, { timeout: 4000 }); await guest.page.waitForTimeout(700); const g = await guest.page.evaluate(() => ({ acts: __acts.slice(), shade: __shade })); const seq = strip(g.acts).join(); ok(/run/.test(seq) && /crouch,reap/.test(seq), 'the guest sees him run, crouch and reap: ' + seq); ok(g.shade > 0 && h.shade === 0, 'his shadow is asked for on the guest\'s page (' + g.shade + ') and not on the host\'s');
      const f = await guest.page.evaluate(() => new Promise((res) => { let n = 0, bad = 0; const t = setInterval(() => { const e = G.ents.find((q) => q.type === 'tongueless' && !q.hidden && !q.dead); if (e && (QUIET224.show(e) || {}).walk === 'run') { n++; if (!Number.isFinite(e.m222f)) bad++; } if (n > 5) { clearInterval(t); res([n, bad]); } }, 30); setTimeout(() => { clearInterval(t); res([n, bad]); }, 15000); })); ok(f[0] > 3 && f[1] === 0, 'and he is seen the way he runs ' + JSON.stringify(f));
      const lp = await guest.page.evaluate(async () => { const e = QUIET224; const wait = (fn) => new Promise((r) => { const t = setInterval(() => { if (fn()) { clearInterval(t); r(); } }, 20); setTimeout(() => { clearInterval(t); r(); }, 20000); }); await wait(() => e.limping()); const c = Engine.cam, x = c.x, y = c.y, o = { x, y }; const pm = playerMove; pm(c, 0.02, 0); const slow = c.x - x; c.x = x; await wait(() => !e.limping()); pm(c, 0.02, 0); const fast = c.x - x; c.x = x; c.y = y; void o; return [slow, fast]; }); ok(Math.abs(lp[0] - 0.01) < 1e-6 && Math.abs(lp[1] - 0.02) < 1e-6, 'limping, the guest goes at half its pace ' + JSON.stringify(lp)); }
    { await place(18.5, E, 10.5, W); await host.page.evaluate(() => { __foe('tongueless', 'host', -1, 0); }); await host.page.waitForFunction(() => __shade > 0 && G.player.hp < 9999, null, { timeout: 60000 }); const g = await guest.page.evaluate(() => __shade); ok(g === 0, 'and the host\'s own, on the host\'s page alone'); }
    { await place(18.5, E, 17.85, W); const r = await host.page.evaluate(() => { __foe('tongueless', 'guest', 0.5, 3); __foe('tongueless', 'host', 0.5, 3); return 1; }); void r; await host.page.waitForTimeout(6000); const k = await host.page.evaluate(() => ({ acts: __acts.filter((q) => /crouch|reap/.test(q)).length, g: PARTNER19.S.pp.hp, h: G.player.hp })); ok(k.acts === 0, 'back to back, nobody comes in behind either of you ' + JSON.stringify(k)); }

    // ---- the bell
    { await place(18.5, E, 10.5, E); await host.page.evaluate(() => { __foe('deacon', 'guest', 2.5, 0); }); await host.page.waitForFunction(() => __foes[0].m224 && __foes[0].m224.k === 'up', null, { timeout: 30000 });
      const s = await host.page.evaluate(() => { const S = PARTNER19.S; S.atkT = S.songT = 0; const v = S.pp.voice, r = PARTNER19.input({ t: 'song', id: 'tending' }); return { r, v: v - S.pp.voice, h: QUIET224.hushed(Engine.cam.x, Engine.cam.y) }; }); ok(s.r.ok === false && s.r.reason === 'quiet' && !s.h, 'no Song for the guest beside the bell, and the host, far off, still hears ' + JSON.stringify(s));
      await guest.page.waitForFunction(() => QUIET224.hushed(Engine.cam.x, Engine.cam.y) && G.mutedT > 0, null, { timeout: 5000 }); ok(true, 'the guest\'s own page goes silent');
      await guest.page.waitForFunction(() => QUIET224.belled(), null, { timeout: 40000 }); const h = await host.page.evaluate(() => ({ g: !!QUIET224.G2.bell, h: QUIET224.belled() })); ok(h.g && !h.h, 'the bell comes down on the guest\'s head, on the guest\'s page and not the host\'s');
      const v0 = await host.page.evaluate(() => PARTNER19.S.pp.voice); await guest.page.waitForTimeout(700); const v1 = await host.page.evaluate(() => PARTNER19.S.pp.voice); ok(v1 < v0, 'the guest\'s voice runs out of it');
      await guest.page.evaluate(() => { G.attack.t = 0; attack('slash right'); }); await host.page.waitForFunction(() => !QUIET224.G2.bell, null, { timeout: 5000 }); const o = await host.page.evaluate(() => ({ t: QUIET224.S.st.taken, n: QUIET224.S.st.knocked, l: QUIET224.fallen().length })); ok(o.n === 1 && o.l === 1, 'the guest\'s own swing knocks it off ' + JSON.stringify(o)); await guest.page.waitForFunction(() => !QUIET224.belled() && QUIET224.fallen().length === 1, null, { timeout: 5000 }); ok(true, 'and the guest sees it lying there'); await guest.page.waitForFunction(() => __acts.includes('stoop'), null, { timeout: 30000 }); ok(/lift,up/.test(strip(await guest.page.evaluate(() => __acts)).join()), 'and him stoop for it'); }
    { await place(18.5, E, 10.5, E); await host.page.evaluate(() => { __foe('deacon', 'guest', 1.2, 0); }); await guest.page.waitForFunction(() => QUIET224.belled(), null, { timeout: 40000 }); await host.page.evaluate(() => PARTNER19.fell('A test')); await guest.page.waitForFunction(() => !QUIET224.belled(), null, { timeout: 5000 }); ok(await host.page.evaluate(() => !QUIET224.G2.bell), 'put down, the guest is out of the bell'); await host.page.evaluate(() => { __clear(); PARTNER19.S.downT = 0.01; }); await host.page.waitForFunction(() => !PARTNER19.S.down, null, { timeout: 8000 }); }
    { await place(18.5, E, 10.5, E); await host.page.evaluate(() => { __foe('deacon', 'guest', 1.2, 0); }); await guest.page.waitForFunction(() => QUIET224.belled(), null, { timeout: 40000 }); await guest.page.evaluate(() => SYNC19.leave ? SYNC19.leave() : NET19.leave()); await guest.page.waitForFunction(() => !QUIET224.belled() && !SYNC19.isGuest(), null, { timeout: 15000 }); await host.page.waitForFunction(() => !QUIET224.G2.bell, null, { timeout: 15000 }); ok(true, 'the partner leaves with the bell on: it is on nobody, on either page'); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
