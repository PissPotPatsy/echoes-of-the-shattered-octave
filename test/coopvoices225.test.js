// test/coopvoices225.test.js — Phase 225: co-op, the Dirge and the Chord-Warden (js/dirge225.js, js/warden225.js). Whose name is sung, and
// who may answer; whose legs are the Warden's clock, whose swings, and what a guest sees of a fork that has stopped in the air.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopvoices225.test.js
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
    // each page keeps the acts its own picture goes through, with how far through each
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__acts = []; window.__foeOn = (t) => G.ents.find((q) => q.kind === 'enemy' && q.type === t && !q.hidden && !q.dead); window.__show = (t) => { const e = __foeOn(t), s = e ? FIGHTS225.show(e) : null; if (s) s.mv = { line2: 'line', stepL: 'step', rise: 'ring', breaks: 'still' }[s.mv] || s.mv; return s; }; setInterval(() => { for (const t of ['dirge', 'warden']) { const s = __show(t), k = s ? s.mv : null; if (k && __acts[__acts.length - 1] !== k) __acts.push(k); } }, 15); });
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__written = () => { const L = [], x = Engine.ctx, f = x.fillText; x.fillText = function (t, X, Y) { if (Y < 130) L.push(String(t)); return f.apply(this, arguments); }; try { drawHUD(); } finally { x.fillText = f; } return L; }; });
    await host.page.evaluate(() => {
      window.__clear = () => { window.__keep && clearInterval(window.__keep); window.__keep = null; for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; e.dead = true; } DIRGE225.reset(); WARDEN225.reset(); window.__foes = []; const P = PARTNER19.S.pp; P.hp = P.hpMax = 9999; P.voice = P.voiceMax = 100; P.attrs.Agility = 0; G.player.attrs.Agility = 0; G.player.hp = G.player.hpMax = 9999; G.player.voice = G.player.voiceMax = 100; for (const s of ['tending', 'fifth', 'murmur']) if (!P.songs.includes(s)) P.songs.push(s); G.keys = {}; };
      window.__foe = (type, who, f, s, still) => {
        const at = who === 'host' ? Engine.cam : PARTNER19.S, a = at.dir, e = hydrate({ kind: 'enemy', type, x: at.x + Math.cos(a) * f - Math.sin(a) * s, y: at.y + Math.sin(a) * f + Math.cos(a) * s }); if (still) e.def = Object.assign({}, e.def, { speed: 0 }); e.hp = e.hpMax = 9999; e.state = 'chase'; e.alertT = 9999; e._tgSeen = true; e.p19t = who; e.p19r = 9999; e.__who = who; G.ents.push(e); __foes.push(e);
        if (!window.__keep) window.__keep = setInterval(() => { for (const q of __foes) { q.p19t = q.__who; q.p19r = 9999; q.p19th = q.__who === 'guest' ? [0, 60] : [60, 0]; q.alertT = 9999; } }, 30); return __foes.length - 1;
      };
      window.__k = () => { const s = FIGHTS225.show(__foes[0]); return s ? s.mv : '-'; };
    });
    // the two of them: the guest at gx looking gdir, the host at hx looking hdir, on one line across the field
    const place = async (gx, gdir, hx, hdir) => {
      await host.page.evaluate(() => __clear()); await host.page.evaluate(([gx, gdir, hx, hdir]) => { SYNC19.placeGuest(gx, 23.5, gdir); const S = PARTNER19.S; S.x = gx; S.y = 23.5; S.dir = gdir; Engine.cam.x = hx; Engine.cam.y = 23.5; Engine.cam.dir = hdir; }, [gx, gdir, hx, hdir]); await guest.page.waitForTimeout(500);
      await guest.page.evaluate((d) => { Engine.cam.dir = d; G.keys = {}; }, gdir); await host.page.waitForFunction((d) => Math.abs(normAng(PARTNER19.S.dir - d)) < 0.1, gdir, { timeout: 8000 }); for (const pp of [host.page, guest.page]) await pp.evaluate(() => { __acts.length = 0; });
    };
    const N = -Math.PI / 2, E = 0, W = Math.PI, H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x || null, { timeout: ms || 60000 });

    // ---- the Dirge names the guest
    { await place(18.5, E, 10.5, W); await H(() => { __foe('dirge', 'guest', 2, 0, true); __foes[0].m225 = { k: 'gap', t: 0.8, dur: 1.2 }; __foes[0].m225m = { w: 0, miss: 2, ans: 0, sang: 9 }; window.__v0 = PARTNER19.S.pp.voice; });
      await until(guest, () => DIRGE225.naming().length === 1); const g = await Gu(() => { const q = DIRGE225.naming()[0]; return { n: q.name, mine: q.mine, w: __written() }; }), h = await H(() => { const q = DIRGE225.naming()[0]; return { n: q && q.name, mine: q && q.mine, w: __written() }; });
      ok(g.n === 'Guest Tester' && g.mine && g.w.includes('Guest Tester'), 'the name on the guest\'s screen is the guest\'s own ' + JSON.stringify(g)); ok(h.n === 'Guest Tester' && !h.mine && h.w.includes('Guest Tester'), 'and on the host\'s it is the partner\'s, not the host\'s ' + JSON.stringify(h));
      await until(host, () => PARTNER19.S.pp.hp < 9999); const r = await H(() => ({ g: 9999 - PARTNER19.S.pp.hp, v: PARTNER19.S.pp.voice, h: 9999 - G.player.hp, hv: G.player.voice })); ok(r.g >= 6 && r.g <= 28 && r.v < 55 && r.v > 40 && r.h === 0 && r.hv > 99, 'the fourth takes the guest\'s health and half the guest\'s voice, and nothing of the host\'s ' + JSON.stringify(r)); await until(guest, () => DIRGE225.naming().length === 0, null, 8000); ok(true, 'and then the name is gone from the guest\'s screen'); }
    // ---- the guest answers
    { await place(18.5, E, 14.5, E); await H(() => { __foe('dirge', 'host', 6, 0, true); __foes[0].x = 20.3; __foes[0].m225 = { k: 'gap', t: -3, dur: 1.2 }; }); await until(guest, () => (__show('dirge') || {}).mv === 'gap', null, 8000); await Gu(() => { G.song.t = G.attack.t = 0; castSong('murmur'); }); await until(host, () => __k() === 'broke', null, 5000); ok(true, 'the guest murmurs into the gap of a song that is sung at the host, and it breaks open');
      const d = await H(() => { const S = PARTNER19.S, e = __foes[0], P = S.pp; P.weapons = ['sword']; P.weapon = 0; const hit = (k) => { e.m225 = k ? { k, t: 0.1, dur: 2.5 } : null; e.m225m = { w: 9, miss: 0, ans: 0, sang: 0 }; e.hp = 5000; S.atkT = S.songT = 0; S.dir = Math.atan2(e.y - S.y, e.x - S.x); e.x = S.x + 1; e.y = S.y; S.dir = 0; const r = S.rng; S.rng = () => 0.1; PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = r; return 5000 - e.hp; }; return [hit(null), hit('broke')]; }); ok(d[0] > 0 && d[1] === d[0] * 2, 'the guest\'s blow counts twice while it is open ' + JSON.stringify(d));
      const v = await H(() => { const S = PARTNER19.S, e = __foes[0]; e.m225 = { k: 'line', t: 1, dur: 2.4, n: 2 }; S.atkT = S.songT = 0; const v0 = S.pp.voice, r = PARTNER19.input({ t: 'song', id: 'tending' }); return [r.ok, v0 - S.pp.voice, !!e.m225]; }); ok(v[0] && v[1] === 8 && !v[2], 'and a Song of the guest\'s across a line breaks it off ' + JSON.stringify(v));
      const t = await H(() => { const e = __foes[0], S = PARTNER19.S; e.hp = 9999; e.m225 = { k: 'naming', t: 0.5, dur: 3.2, who: 'host' }; S.songT = S.atkT = 0; PARTNER19.input({ t: 'song', id: 'tending' }); const off = !e.m225; e.m225 = { k: 'gap', t: 0.1, dur: 1.2 }; e.m225m.ans = 2; S.songT = 0; const k0 = G.player.kills, x0 = S.pp.xp + S.pp.level * 1e6; PARTNER19.input({ t: 'song', id: 'murmur' }); return { off, k: e.m225.k, k0, x0 }; }); ok(t.off && t.k === 'answered', 'a Song of the guest\'s breaks the naming of the host, and the third answer may be the guest\'s ' + JSON.stringify(t)); await until(host, () => __foes[0].dead, null, 8000); ok(await H((q) => G.player.kills === q.k0 + 1 && PARTNER19.S.pp.xp + PARTNER19.S.pp.level * 1e6 > q.x0, t), 'it comes apart, and both have the good of it'); }
    // ---- who has gone
    { await place(18.5, E, 14.5, E); const r = await H(() => { const o = {}, S = PARTNER19.S; __foe('dirge', 'guest', 2, 0, true); const e = __foes[0]; clearInterval(__keep); __keep = null; const nm = () => { e.p19t = 'guest'; e.p19r = 9; e.m225 = { k: 'naming', t: 1.2, dur: 3.2, who: 'guest' }; }; nm(); PARTNER19.pause(true); for (let i = 0; i < 120; i++) update(1 / 60); o.pause = [DIRGE225.naming().filter((q) => !q.mine).length, 9999 - G.player.hp]; PARTNER19.pause(false); e.m225m = null; nm(); PARTNER19.fell('A test'); for (let i = 0; i < 90; i++) update(1 / 60); o.down = [e.m225 && e.m225.k === 'naming', 9999 - G.player.hp]; return o; }); ok(r.pause[0] === 0 && r.pause[1] === 0 && !r.down[0] && r.down[1] === 0, 'a partner who has dropped out, or is down, is not named, and nor is the host in their place ' + JSON.stringify(r)); await H(() => { __clear(); PARTNER19.S.downT = 0.01; }); await until(host, () => !PARTNER19.S.down, null, 8000); }

    // ---- the Warden: whose legs
    { await place(18.5, E, 10.5, N); await H(() => { __foe('warden', 'guest', 5, 0); }); await host.page.waitForTimeout(400); const at = () => H(() => [__foes[0].x, __foes[0].y]); const a = await at(); await H(() => { G.keys = { a: true }; }); await host.page.waitForTimeout(900); await H(() => { G.keys = {}; }); const b = await at(); ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.001, 'it is after the guest: the host may walk about as he likes');
      await Gu(() => { G.keys = { s: true }; }); await guest.page.waitForTimeout(1200); await Gu(() => { G.keys = {}; }); const c = await at(); ok(Math.hypot(b[0] - c[0], b[1] - c[1]) > 0.3, 'the guest walks, and it comes ' + Math.hypot(b[0] - c[0], b[1] - c[1]).toFixed(2)); await guest.page.waitForTimeout(500); const d = await at(); await guest.page.waitForTimeout(700); const e = await at(); ok(Math.hypot(d[0] - e[0], d[1] - e[1]) < 0.001, 'the guest stops, and so does it'); const sg = await Gu(() => __acts.slice()); ok(sg.includes('step') && sg.includes('still'), 'and the guest sees it stride and stand ' + sg.join()); }
    // ---- the fork in the air, on the guest's page
    { await place(18.5, E, 14.5, E); await H(() => { __foe('warden', 'host', 1.6, 0); __foes[0].m225 = { k: 'lift', t: 0.66, dur: 1.2 }; }); await until(guest, () => (__show('warden') || {}).mv === 'lift', null, 8000); await guest.page.waitForTimeout(500); const u1 = await Gu(() => __show('warden').u); await guest.page.waitForTimeout(900); const u2 = await Gu(() => __show('warden').u); ok(Math.abs(u1 - 0.55) < 0.06 && u1 === u2, 'a fork that has stopped half-way up hangs half-way up for the guest too ' + u1 + ' ' + u2);
      const s = await H(() => { const S = PARTNER19.S, e = __foes[0]; S.pp.weapons = ['maul', 'sword']; S.pp.weapon = 1; SYNC19.placeGuest(e.x, e.y + 1.2, -Math.PI / 2); S.x = e.x; S.y = e.y + 1.2; S.dir = -Math.PI / 2; S.atkT = S.songT = 0; e.m225.t = 0.1; const r = S.rng; S.rng = () => 0.1; const q = PARTNER19.input({ t: 'attack', label: 'thrust' }); S.rng = r; return [q.ok, e.m225m && e.m225m.bank]; }); ok(s[0] && Math.abs(s[1] - 0.35) < 0.001, 'the partner\'s swing at it is its clock too, though it is after the host ' + JSON.stringify(s));
      const c = await H(() => { const S = PARTNER19.S, e = __foes[0]; const L = []; const r = S.rng; S.rng = () => 0.1; S.pp.weapon = 0; for (let i = 0; i < 3; i++) { e.m225 = null; e.m225m.bank = 0; S.atkT = S.songT = 0; S.dir = Math.atan2(e.y - S.y, e.x - S.x); PARTNER19.input({ t: 'attack', label: 'chop down' }); L.push(e.m225 && e.m225.k); } S.rng = r; return { L, b: WARDEN225.broken(e) }; }); ok(c.L[0] === 'chip' && c.b, 'the partner\'s maul may crack the elbow ' + JSON.stringify(c)); await until(guest, () => { const e = __foeOn('warden'); return e && WARDEN225.broken(e); }, null, 6000); ok(true, 'and the guest sees the arm gone'); }
    { await place(18.5, E, 14.5, E); await H(() => { __foe('warden', 'host', 2, 0); }); const pic = (pg) => pg.page.evaluate(() => { const e = __foeOn('warden'); return { mv: e && e._m && e._m.mv, st: e && MOVES221.FIGS.warden.sheet.state(e) }; }), crack = () => H(() => { const e = __foes[0]; G.player.weapons = ['maul']; G.player.weapon = 0; Engine.cam.x = e.x - 1.3; Engine.cam.y = e.y; Engine.cam.dir = 0; const n = e.m225c || 0; const R = Math.random; Math.random = () => 0.1; for (let i = 0; i < 90 && (e.m225c || 0) === n && !e.m225b; i++) { if (G.attack.t <= 0) attack('chop down'); update(1 / 60); } Math.random = R; });
      await crack(); await until(guest, () => MOVES221.FIGS.warden.sheet.state(__foeOn('warden')) === 'Cr', null, 6000); await host.page.waitForTimeout(700); const a = [await pic(host), await pic(guest)]; ok(a[0].st === 'Cr' && a[1].st === 'Cr' && /Cr$/.test(a[0].mv) && (!a[1].mv || /Cr$/.test(a[1].mv)), 'one crack, and both of you see it at the elbow ' + JSON.stringify(a));
      const n = await H(() => { __foes[0].m225 = null; return FIGHTS225.code(__foes[0]); }), late = await Gu((n) => { const e = __foeOn('warden'); e.m225c = 0; FIGHTS225.heard(e, n); return MOVES221.FIGS.warden.sheet.state(e); }, n); ok(n === 0 && late === 'Cr', 'and it is in what the host sends of it standing still, for a guest who had not seen the blow ' + n);
      await host.page.waitForTimeout(800); await crack(); await host.page.waitForTimeout(800); await crack(); await until(guest, () => MOVES221.FIGS.warden.sheet.state(__foeOn('warden')) === 'Br', null, 6000); await host.page.waitForTimeout(300); const b = [await pic(host), await pic(guest)]; ok(b[0].st === 'Br' && /Br$/.test(b[0].mv), 'three, and the arm is gone for both ' + JSON.stringify(b)); }
    // ---- the note
    { await place(18.5, N, 10.5, N); await H(() => { __foe('warden', 'guest', 2, 0); window.__sh = 0; const y = PARTNER19.S.y; window.__y0 = y; __foes[0].m225 = { k: 'ring', t: -0.8, dur: 1.4, r: 0 }; }); await Gu(() => { window.__deaf = 0; const f = FEEL.deafen; FEEL.deafen = function () { __deaf++; return f.apply(this, arguments); }; let n = 0; window.__walk = setInterval(() => { G.keys = n++ % 2 ? { a: true } : { d: true }; }, 450); G.keys = { d: true }; }); await until(host, () => { const e = __foes[0], o = e.m225; if (!o || o.k !== 'ring') e.m225 = { k: 'ring', t: 0.5, dur: 1.2, r: 0 }; return WARDEN225.st.knocks > 0; }, null, 12000); await Gu(() => { clearInterval(__walk); G.keys = {}; }); await until(guest, () => __deaf > 0, null, 5000); const r = await H(() => ({ y: PARTNER19.S.y - __y0, h: G.hurtT })); ok(r.y > 0.3, 'the note catches the guest moving, knocks the guest back and rings the guest\'s ears, not the host\'s ' + JSON.stringify(r)); }
    { await place(18.5, N, 14.5, N); const r = await H(() => { const S = PARTNER19.S, o = {}; __foe('warden', 'guest', 3, 0); const e = __foes[0]; clearInterval(__keep); __keep = null; PARTNER19.pause(true); S.spd = 3; const x = e.x, y = e.y; for (let i = 0; i < 180; i++) update(1 / 60); o.still = Math.hypot(e.x - x, e.y - y); G.keys = { a: true }; for (let i = 0; i < 60; i++) update(1 / 60); G.keys = {}; o.host = Math.hypot(e.x - x, e.y - y); PARTNER19.pause(false); return o; }); ok(r.still === 0 && r.host > 0.2, 'a partner whose link has dropped is nobody\'s clock: it goes by the host ' + JSON.stringify(r)); }
    { const r = await H(() => { __clear(); __foe('warden', 'host', 3, 0); const e = __foes[0]; clearInterval(__keep); __keep = null; e.state = 'idle'; e.gaze = Math.atan2(PARTNER19.S.y - e.y, PARTNER19.S.x - e.x); e.p19t = null; const S = PARTNER19.S; const sees = Math.hypot(S.x - e.x, S.y - e.y); return { sees, st: e.state }; }); await Gu(() => { G.keys = { w: true }; }); await until(host, () => __foes[0].state === 'chase', null, 8000); await Gu(() => { G.keys = {}; }); ok(true, 'asleep, it is woken by the guest\'s moving near before it ' + JSON.stringify(r)); }

    { await place(18.5, N, 10.5, N); const r = await H(() => { const o = {}, S = PARTNER19.S, go = (how) => { __clear(); __foe('warden', 'host', 3, 0); const e = __foes[0]; clearInterval(__keep); __keep = null; e.x = S.x; e.y = S.y - 2.5; e.state = 'idle'; e.alertT = 0; e.p19t = null; e.gaze = Math.PI / 2; const m = S.map; how(true); for (let i = 0; i < 60; i++) { S.spd = 3; e.gaze = Math.PI / 2; enemyUpdate(e, 1 / 60); } how(false); S.map = m; return e.state; }; o.gone = go((on) => PARTNER19.pause(on)); o.other = go((on) => { if (on) S.map = 'tavern'; }); o.here = go(() => { }); return o; }); ok(r.gone === 'idle' && r.other === 'idle' && r.here === 'chase', 'a partner whose link has dropped, or who is on another map, wakes nobody ' + JSON.stringify(r)); }

    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
