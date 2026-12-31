// test/cooppair229.test.js — Phase 229: co-op, Kaelen and Lyra beside the host (js/pair229.js): the guest sees who it is, in what clothes, what
// they do and how bright his arm is; he goes round a partner too, and one who leaves in the middle of it changes nothing.
//   PREVIEW_URL=http://127.0.0.1:3973 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/cooppair229.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/coopvoices226.test.js). Never starts a server.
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
    const H = (fn, x) => host.page.evaluate(fn, x), Gu = (fn, x) => guest.page.evaluate(fn, x), until = (pg, fn, x, ms) => pg.page.waitForFunction(fn, x === undefined ? null : x, { timeout: ms || 60000 });
    await H(() => {
      window.__field = () => { if (window.__F) return __F; const m = G.maps.deepwoods; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.3; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; return best; };
      window.__with = (who, dx, dy, o) => { o = o || {}; for (const q of G.ents) if (q.kind === 'enemy') q.dead = q.hidden = true; G.party = null; partyRemoveEnt(); G.flags.lyra_voice = !!o.voice; partyJoin(who); const e = partyEnt(), F = __field(); Engine.cam.x = F.x; Engine.cam.y = F.y; e.x = F.x + dx; e.y = F.y + dy; for (const k in PARTY_BARKS[who]) G.party.said[who + ':' + k] = true; e.chatT = 1e9; if (o.order) G.party.order = o.order; window.__c = e; G.player.hp = G.player.hpMax = 9999; return e; };
      window.__guestAt = (dx, dy) => { const F = __field(), S = PARTNER19.S; SYNC19.placeGuest(F.x + dx, F.y + dy); S.x = F.x + dx; S.y = F.y + dy; S.pp.hp = S.pp.hpMax = 9999; };
      window.__foe = (type, dx, dy, o) => { const F = __field(), e = hydrate({ kind: 'enemy', type, x: F.x + dx, y: F.y + dy }); e.state = (o && o.state) || 'chase'; e.guard = !!(o && o.state); e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = (o && o.hp) || 9999; if (!(o && o.moves)) e.def = Object.assign({}, e.def, { speed: 0, reach: 0.01 }); G.ents.push(e); window.__e = e; return e; };
      Object.assign(G.flags, { part4: true, party_tip: true, coda_go: false }); const F = __field(); loadMap('deepwoods', { x: F.x, y: F.y, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; for (const q of G.ents) if (q.kind === 'enemy') q.dead = q.hidden = true; else if (q.solid && q.kind === 'deco' && Math.hypot(q.x - F.x, q.y - F.y) < 7.5) { q.solid = false; q.hidden = true; }   // (a clear field)
    });
    await until(guest, () => G.mapId === 'deepwoods');
    // what the guest's page shows: every move of the figure that is not in the map as built, in the order it came, with where it was
    await Gu(() => { window.__fig = (w) => G.ents.filter((q) => q._mirror19 && !q.hidden && q.kind !== 'npc' && PEOPLE229.is(q) === w); window.__seen = []; setInterval(() => { for (const w of ['kaelen', 'lyra']) for (const e of __fig(w)) { const n = PEOPLE229.now(e), k = n ? n.mv : ''; if (e.__k !== k) { e.__k = k; if (k) __seen.push(e.__q = [w, k, +e.x.toFixed(1), +e.y.toFixed(1), 0]); } if (k && e.__q) e.__q[4] = Math.max(e.__q[4], +PEOPLE229.lit(e).toFixed(2)); } }, 12); });
    const where = () => H(() => { const e = partyEnt(), f = window.__e, P = G.party || {}; return JSON.stringify({ st: G.state, id: P.id, map: G.mapId, hp: P.hp, order: P.order, e: e && [e.x, e.y, e.hidden], me: [Engine.cam.x, Engine.cam.y], f: f && [f.x, f.y, f.hp, f.state, f.stun], now: e && PEOPLE229.now(e), s: e && Object.assign({}, PAIR229.of(e), { blow: null, run: !!PAIR229.of(e).run }) }); });
    const seen = async (names, ms) => { await guest.page.waitForFunction((L) => { let i = 0; for (const q of __seen) if (q[1] === L[i]) i++; return i >= L.length; }, names, { timeout: ms || 30000 }).catch(() => { }); const L = await Gu(() => __seen.splice(0)); let i = 0; for (const q of L) if (q[1] === names[i]) i++; if (i < names.length) console.log('  host:', await where()); return [i >= names.length, L]; };

    { await H(() => { __guestAt(3, 0); __with('kaelen', 0, 1.3); }); await until(guest, () => __fig('kaelen').length === 1); const r = await Gu(() => { const e = __fig('kaelen')[0]; return [PEOPLE229.dress(e), PEOPLE229.kept(e), G.ents.filter((q) => q.id === 'kaelen_dw' && !q.hidden).length]; }); ok(r[0] === 'bare' && r[1] === '' && r[2] === 0, 'the guest has him, his arm bare, and nobody at the fire ' + r.join());
      await H(() => { G.party.hp = 10; }); await until(guest, () => PEOPLE229.kept(__fig('kaelen')[0]) === 'hum', undefined, 20000); ok(true, 'below a third of his health the guest sees him hold it and hum'); await H(() => { G.party.hp = 60; }); }
    { await Gu(() => { __seen.length = 0; }); await H(() => { __foe('hound', 0, -3); }); const [f, L] = await seen(['through', 'above', 'back', 'through']); ok(f, 'the guest sees his blows, each in its turn ' + L.map((q) => q[1]).join()); ok(L.some((q) => q[4] > 0.4), 'and the arm bright in them'); await H(() => { __e.dead = __e.hidden = true; }); const [g] = await seen(['look']); ok(g, 'and him look at it after the last'); }
    { await H(() => { __guestAt(0, -1.6); __with('kaelen', 0, 1.2); G.party.order = 'wait'; }); await host.page.waitForTimeout(500); await Gu(() => { __seen.length = 0; }); const r = await H(async () => { const f = __foe('hound', 0, -5.4, { state: 'idle' }), S = PARTNER19.S; partyAbility(); let min = 9, me = 9, n = 0; const t0 = performance.now(); while (performance.now() - t0 < 2500 && f.hp === 9999) { min = Math.min(min, Math.hypot(__c.x - S.x, __c.y - S.y)); me = Math.min(me, Math.hypot(__c.x - Engine.cam.x, __c.y - Engine.cam.y)); n++; await new Promise((q) => setTimeout(q, 5)); } return { min: +min.toFixed(2), me: +me.toFixed(2), took: 9999 - f.hp, d: +Math.hypot(__c.x - f.x, __c.y - f.y).toFixed(2) }; }); ok(r.took === 40 && r.min > 0.5 && r.me > 0.5 && r.d < 1.1, 'he runs round both of you to it ' + JSON.stringify(r)); const [f, L] = await seen(['run', 'strike']); ok(f, 'and the guest sees him run and strike ' + JSON.stringify(L)); }
    { await H(() => { __guestAt(0, 1); __with('kaelen', 0.6, -0.3); Engine.cam.y += 9; __c.x = __field().x + 0.6; __c.y = __field().y + 0.8; G.party.order = 'wait'; const f = __foe('proctor', 0, -4.6, { moves: true }); f.p19t = 'guest'; f.p19r = 99; }); const [f, L] = await seen(['between'], 9000); const r = await H(() => [PAIR229.st.steps, __e.p19t]); ok(f && r[0] >= 1, 'he steps across before the guest too, when it is the guest it comes at ' + JSON.stringify([r, L.slice(0, 3)])); }
    { await H(() => { __guestAt(3, 0); __with('kaelen', 0, -2); const f = __foe('proctor', 0, -2.9); f.def = Object.assign({}, f.def, { reach: 1.1 }); }); let l = 0; for (let i = 0; i < 40 && !l; i++) { l = await H(() => { __c.hurtT = 0; G.party.hp = 60; return __c && PAIR229.of(__c).lock > 0 ? 1 : 0; }); await host.page.waitForTimeout(60); } const [f, L] = await seen(['lock']); const q = L.find((v) => v[1] === 'lock'); ok(l && f, 'his arm locks, and the guest sees it ' + JSON.stringify(q)); await until(guest, () => PEOPLE229.lit(__fig('kaelen')[0]) < 0.2, undefined, 8000); ok(true, 'and it goes dark'); }
    { await H(() => { __guestAt(3, 0); __with('lyra', 0.8, 0.8, { voice: true }); __foe('hound', 0, -5, { state: 'idle' }); }); await until(guest, () => __fig('lyra').length === 1 && PEOPLE229.kept(__fig('lyra')[0]) === 'hum'); const d = await Gu(() => PEOPLE229.dress(__fig('lyra')[0])); ok(d === 'coat', 'Lyra hums, in the captain\'s coat, on the guest\'s page'); await H(() => { __with('lyra', 0.8, 0.8); __foe('hound', 0, -5, { state: 'idle' }); partyAbility(); }); const [f, L] = await seen(['whistle', 'point']); ok(f, 'she whistles and points ' + JSON.stringify(L)); await H(() => { __with('lyra', 0.8, 0.8, { voice: true }); __foe('hound', 0, -5, { state: 'idle' }); partyAbility(); }); const [g, M] = await seen(['sing', 'cost']); ok(g, 'with her voice she sings, and the guest sees what it costs ' + JSON.stringify(M));
      await H(() => { __with('lyra', 0, 1.2); const f = __foe('proctor', 0, 2.9, { moves: true }); f.def = Object.assign({}, f.def, { reach: 0.01, speed: 0.9 }); }); const [h] = await seen(['ground']); const a = await Gu(() => { const e = __fig('lyra')[0], q = G.ents.find((v) => v.kind === 'enemy' && !v.hidden && !v.dead); return e && q ? [e.y, q.y] : null; }); ok(h && a, 'and gives ground ' + JSON.stringify(a)); }
    { await H(() => { __with('kaelen', 0, -1.6); }); await until(guest, () => __fig('kaelen').length === 1); await H(() => { G.party.hp = 1; partyHurt(5); }); const [f] = await seen(['down']); const n = await Gu(() => __fig('kaelen').length); await until(guest, () => __fig('kaelen').length === 0, undefined, 9000); const c = await H(() => [G.party.id, G.ents.some((q) => q.id === 'kaelen_dw' && !q.hidden)]); await until(guest, () => G.ents.some((q) => q.id === 'kaelen_dw' && !q.hidden), undefined, 9000); ok(f && n === 1 && c[0] === null && c[1], 'he goes down before the guest, is gone, and is at the fire ' + JSON.stringify([f, n, c])); }
    { await Gu(() => { __seen.length = 0; }); await H(() => { const f = G.flags; Object.assign(f, { lyra_voice: true, ring_set: true, ring_go: true, coda_go: true, coda_done: false, ring_t: 0.01, ring_w: 0, ring_clock: 0, ring_said: 0, ring_sung: false }); G.party = null; partyRemoveEnt(); SYNC19.placeGuest(RING.cx, RING.cy + 1); const S = PARTNER19.S; S.x = RING.cx; S.y = RING.cy + 1; Engine.cam.x = RING.cx; Engine.cam.y = RING.cy; const w = hydrate({ kind: 'enemy', type: 'wearer_coda', x: RING.bx, y: RING.by - 1.2 }); w.ring = true; w.state = 'passive'; w.passive = true; G.ents.push(w); window.__w = w; f.ring_fight = true; }); const [f, L] = await seen(['run', 'strike'], 20000); ok(f && L[0][3] < 18.5, 'at the ring the guest sees him come out of the dark and strike ' + JSON.stringify(L)); await H(() => { document.querySelector('#event') && closeModal(); hide('#event'); ringReset(true); Object.assign(G.flags, { ring_go: false, coda_go: false, ring_set: false, coda_done: false, wearer_dead: false }); G.state = 'play'; }); }
    { const r = await H(async () => { __guestAt(0, -1.6); __with('kaelen', 0, 1.2); G.party.order = 'wait'; const f = __foe('hound', 0, -5.4, { state: 'idle' }); const n = PAIR229.st.landed; partyAbility(); await new Promise((q) => setTimeout(q, 120)); const on = !!PAIR229.of(__c).run; PARTNER19.pause(true); await new Promise((q) => setTimeout(q, 1500)); PARTNER19.pause(false); return [on, 9999 - f.hp, G.party.id, PAIR229.st.landed - n]; }); ok(r[0] && r[1] >= 40 && r[3] === 1 && r[2] === 'kaelen', 'the partner\'s link drops in the middle of his run, and he finishes it ' + JSON.stringify(r)); }
    { await H(() => { __guestAt(0, -1.6); __with('kaelen', 0, 1.2); G.party.order = 'wait'; __foe('hound', 0, -5.4, { state: 'idle' }); window.__n = PAIR229.st.landed; partyAbility(); }); await guest.page.evaluate(() => { NET19.leave(); }); await host.page.waitForFunction(() => !SYNC19.isHost() || !PARTNER19.S.active, null, { timeout: 20000 }).catch(() => { }); await host.page.waitForTimeout(1200); const r = await H(() => [9999 - __e.hp, G.party.id, PAIR229.st.landed - __n]); ok(r[0] >= 40 && r[2] === 1 && r[1] === 'kaelen', 'and the partner gone altogether ' + JSON.stringify(r)); const g = await Gu(() => { try { PAIR229.told([[0, 1]]); PAIR229.told('x'); PAIR229.told([[0, 0, 0, 999, 9, 99, 99, 9, 1, 9]]); return true; } catch (e) { return String(e); } }); ok(g === true, 'nothing odd that is sent does any harm'); }
    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } catch (e) { console.error('FAIL', e && e.stack || e); process.exitCode = 1; } finally { await browser.close(); }
})();
