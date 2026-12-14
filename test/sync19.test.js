// PREVIEW_URL=http://127.0.0.1:4052 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/sync19.test.js
// Phase 19 SYNC: the host-authoritative shared world. Two browser contexts (host + guest) joined by a LOCAL loopback
// transport (this test relays the messages between the pages; nothing touches the PeerJS broker or the internet).
// Checks: single-player byte-identical with nobody connected (seeded trace, save code, frame hash vs a page with
// js/sync19.js blocked); join; the guest's movement predicted at once and reconciled to the host; the host's RNG
// untouched by the guest's movement; the guest follows the host across a map change and cannot leave alone;
// snapshots bounded (bytes, entities, < 20 KB/s to the guest in a 30-enemy scene); untrusted input rejected on both
// sides; the guest gets its own world back byte-identical on leaving; a phone guest (devices['iPhone 14'], touch)
// joins from the title screen and walks with the touch stick; no page errors. Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4052') + '/?nosw=1';
const SHOTS = process.env.SHOTS_DIR || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
// a deterministic stage and a seeded trace (the loop is stopped so only this script steps the world)
const TRACE = () => {
  window.__seed = (n) => { let s = n || 777; Math.random = () => { window.__rc++; if (window.__rlog) window.__rlog.push((new Error().stack.split('\n')[2] || '').replace(/^.*\/js\//, '').replace(/\?v=\d+/, '').slice(0, 90)); return (s = (s * 16807) % 2147483647) / 2147483647; }; };
  window.__stopLoop = () => { if (!window.__raf) window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; };
  window.__startLoop = () => { window.requestAnimationFrame = window.__raf; requestAnimationFrame(frame); };
  window.__stage = () => {
    __freeze(); __seed(4242); window.__rc = 0;
    if (typeof UPG !== 'undefined') UPG._ambT = 4;   // the ambience timer survives from before the stage
    G.maps = buildAllMaps(); G.flags = {}; G.tod = 0.5; G.day = 1; G.time = 0; G.noise = 2; G.keys = {}; G.vel.x = G.vel.y = 0; G.turnV = 0;
    G.attack.t = 0; G.song.t = 0; G.hurtT = 0; G.escapeTimer = 0; G.rootWard = 0; G.glassLock = 0;
    if (typeof Weather !== 'undefined') Weather.load({ s: 'clear', left: 5 });
    G.player.hp = G.player.hpMax = 9999; G.player.fat = G.player.fatMax; G.player.voice = G.player.voiceMax;
    loadMap('clearing', { x: 12.5, y: 11.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0;
    for (const [t, x, y] of [['hound', 12.5, 7.5], ['hound', 14.5, 8.5], ['proctor', 10.5, 8.5]]) { const e = hydrate({ kind: 'enemy', type: t, x, y }); e.state = 'chase'; e.alertT = 99; G.ents.push(e); }
    __thaw();
  };
  // real time is frozen while the script steps the world (the game's own modules read the clock), and thawed after
  window.__freeze = (t) => { if (!window.__realNow) { window.__realNow = performance.now.bind(performance); window.__realDate = Date.now; } const v = t == null ? window.__realNow() : t; performance.now = () => v; Date.now = () => 1700000000000 + Math.floor(v); };
  window.__thaw = () => { if (window.__realNow) { performance.now = window.__realNow; Date.now = window.__realDate; } };
  window.__trace = (from, to) => {
    __freeze(); try {
    for (let i = from; i < to; i++) {
      __seed(1000 + i);
      Engine.cam.dir = -Math.PI / 2 + Math.sin(i / 40) * 0.5;
      update(1 / 60);
      if (i % 30 === 0) attack('slash right');
    }
    } finally { __thaw(); }
    return window.__rc;
  };
  window.__state = () => {
    const h = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16); };
    const ents = G.ents.filter((e) => e.kind === 'enemy').map((e) => [e.type, e.x.toFixed(4), e.y.toFixed(4), e.hp, e.state, !!e.dead].join(':')).join('|');
    const d = snapshotGame(); delete d.when;
    return { ents: h(ents), cam: [Engine.cam.x.toFixed(5), Engine.cam.y.toFixed(5)].join(','), hp: G.player.hp, xp: G.player.xp, save: h(JSON.stringify(d)), noise: G.noise.toFixed(5) };
  };
  window.__frame = () => {
    __freeze(123456); try { render(); } finally { __thaw(); }
    const c = Engine.canvas || document.getElementById('view'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let x = 2166136261; for (let i = 0; i < d.length; i += 3) { x ^= d[i]; x = Math.imul(x, 16777619) >>> 0; } return x.toString(16);
  };
};

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const allErrors = [];
  try {
    // ================================================================ 1. single-player unchanged (module vs blocked)
    {
      const relay = new Relay();
      const A = await open(browser, relay, 'solo', {}, process.env.P19_A === 'blk');
      const Bk = await open(browser, new Relay(), 'blocked', {}, process.env.P19_B !== 'mod');
      if (!process.env.P19_A && !process.env.P19_B) {
        ok(await A.page.evaluate(() => typeof SYNC19 === 'object' && !SYNC19.active()), 'SYNC19 loads and is idle with nobody connected');
        ok(await Bk.page.evaluate(() => typeof SYNC19 === 'undefined'), 'the comparison page runs with js/sync19.js blocked');
      }
      const res = [];
      for (const P of [A, Bk]) {
        await newGame(P.page, 'Solo Tester');
        await P.page.evaluate(TRACE); if (process.env.P19_RNGLOG) await P.page.evaluate(() => { window.__P19LOG = true; });
        await P.page.evaluate(() => { __stopLoop(); });
        await P.page.waitForTimeout(100);
        res.push(await P.page.evaluate(() => {
          if (window.__P19LOG) window.__rlog = [];
          __stage(); const rc = __trace(0, 600); const s = __state(); s.rc = rc;
          if (window.__P19LOG) { const d = snapshotGame(); delete d.when; s.raw = JSON.stringify(d); }
          if (window.__rlog) { s.rlog = window.__rlog; window.__rlog = null; }
          // frames: particles and idle motion carry state from each page's own real-time history, so they are off here
          GFX.particles = 0; GFX.reduceMotion = true; if (GFX.changed) GFX.changed();
          if (typeof ANIM !== 'undefined') { ANIM.T = 5; ANIM.last = 123456; ANIM.dirLast = Engine.cam.dir; }   // the animators' own clocks too (as test/light21.test.js and test/firesmoke.test.js pin them)
          if (typeof FLORA !== 'undefined') { FLORA.hold(true); FLORA.T = 5; }
          s.frames = {};
          // seed the stream as well as the clock: the staged scenes are off from each page's own history too
          for (const id of ['mill', 'greenhall', 'underhedge']) { __seed(123456); __freeze(123456); loadMap(id, G.maps[id].spawn); G.fadeT = 0; __thaw(); s.frames[id] = __frame(); }
          __seed(123456); PRESETS.apply('original'); s.frames.original = __frame(); PRESETS.apply('medium');
          s.frame = Object.values(s.frames).join('.');
          return s;
        }));
      }
      if (res[0].rlog) { const a = res[0].rlog, b = res[1].rlog; let i = 0; while (i < a.length && a[i] === b[i]) i++; console.log('  RNG diverges at', i, 'of', a.length, b.length); for (let k = Math.max(0, i - 4); k < i + 6; k++) console.log('   ', k, a[k], ' || ', b[k]); delete res[0].rlog; delete res[1].rlog; }
      console.log('  trace with module:', JSON.stringify(res[0]));
      if (res[0].raw && res[1].raw) { const a = JSON.parse(res[0].raw), b = JSON.parse(res[1].raw); const walk = (x, y, p) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else console.log('  DIFF', p, JSON.stringify(x)?.slice(0, 200), JSON.stringify(y)?.slice(0, 200)); }; walk(a, b, ''); delete res[0].raw; delete res[1].raw; }
      console.log('  trace blocked    :', JSON.stringify(res[1]));
      ok(res[0].rc === res[1].rc && res[0].rc > 0, 'single player: the same number of Math.random calls in a 600-step seeded fight (' + res[0].rc + ')');
      ok(res[0].ents === res[1].ents && res[0].cam === res[1].cam && res[0].hp === res[1].hp && res[0].noise === res[1].noise, 'single player: enemies, camera, health and noise identical after the trace');
      ok(res[0].save === res[1].save, 'single player: the save code is identical');
      ok(res[0].frame === res[1].frame, 'single player: rendered frames identical in three places (Medium) and in Original (' + res[0].frame + ')');
      allErrors.push(...A.errors, ...Bk.errors.filter((e) => !/Failed to load resource/.test(e)));   // the blocked page's own aborted script
      await A.ctx.close(); await Bk.ctx.close();
    }

    // ================================================================ 2. join, predict, reconcile, follow, bounds, RNG
    const relay = new Relay();
    const host = await open(browser, relay, 'host');
    const guest = await open(browser, relay, 'guest');
    await newGame(host.page, 'Host Tester'); await newGame(guest.page, 'Guest Tester');
    await host.page.evaluate(TRACE); await guest.page.evaluate(TRACE);
    // the guest's own world, to compare after leaving
    await guest.page.evaluate(() => { loadMap('tavern', { x: 8.5, y: 10.5, dir: -Math.PI / 2 }); G.state = 'play'; });
    await guest.page.waitForTimeout(200);
    // (the clock of the guest's own world runs while it is on screen, before joining and after coming home: tod and the
    // play-time counters are left out, and so is the noise you make, which settles a little more each frame it is on
    // screen (under load that is more frames); everything else must come back exactly)
    const OWN = () => { const d = snapshotGame(); delete d.when; delete d.tod; delete d.noise; for (const k of Object.keys(d.flags)) if (/^p7t_/.test(k)) delete d.flags[k]; return JSON.stringify(d); };
    const ownBefore = await guest.page.evaluate(`(${OWN})()`);
    // host stands in Oakhaven's street
    await host.page.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; });
    await host.page.evaluate(() => { window.__lv = []; const t0 = performance.now(); for (const ev of ['join', 'leave']) SYNC19.on(ev, (e) => __lv.push([ev, e && e.why, Math.round(performance.now() - t0)])); for (const ev of ['net:lost', 'net:closed', 'net:peer', 'net:back']) NET19.on(ev, (e) => __lv.push([ev, e && (e.reason || e.id), Math.round(performance.now() - t0)])); });
    const CODE = await host.page.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    for (const pp of [host.page, guest.page]) await pp.evaluate(() => { window.__gaps = []; let last = performance.now(); const t0 = last; const f = () => { const t = performance.now(); if (t - last > 400) __gaps.push([Math.round(last - t0), Math.round(t - last)]); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await guest.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, CODE);
    ok(await guest.page.evaluate(() => NET19.role() === 'guest' && NET19.connected()), 'the guest is connected through NET19 (code ' + CODE + ')');
    await guest.page.waitForFunction(() => SYNC19.isGuest(), null, { timeout: 8000 });
    await host.page.waitForFunction(() => SYNC19.isHost());
    await guest.page.waitForFunction(() => SYNC19.stats().recon > 3, null, { timeout: 5000 });
    // the census goes over in chunks and must be acknowledged whole before the guest's copy is complete (Phase 185):
    // a slow guest takes longer than a few reconciliations
    await host.page.waitForFunction(() => { const H = SYNC19._internal.H, gs = H.gs; return !!gs && gs.ackEp === H.ep && H.done.has(gs.ackQ); }, null, { timeout: 15000 });
    {
      const h = await host.page.evaluate(() => ({ map: G.mapId, n: G.ents.length, vis: G.ents.filter((e) => !e.hidden && !e.dead).length }));
      const g = await guest.page.evaluate(() => ({ map: G.mapId, n: G.ents.length, vis: G.ents.filter((e) => !e.hidden && !e.dead).length, st: G.state, figs: SYNC19.figures().length, msgs: document.getElementById('msgs').textContent }));
      ok(g.map === h.map && g.map === 'oakhaven', 'the guest joins on the host\'s map (' + g.map + ')');
      console.log('  census host', JSON.stringify(h), 'guest', g.n, g.vis);
      if (g.n !== h.n) {
        console.log('  guest unmatched', await guest.page.evaluate(() => JSON.stringify(G.ents.filter((e) => !SYNC19._internal.C.applied.has(e._sid19)).map((e) => [e._sid19, e.kind, e.sprite, e.x.toFixed(1), e.y.toFixed(1), !!e.hidden]).slice(0, 12))));
        console.log('  host', await host.page.evaluate(() => JSON.stringify({ base: G.map.baseCount, n: G.ents.length, extras: G.ents.filter((e, i) => i >= G.map.baseCount).map((e) => [e.kind, e.sprite, e.x.toFixed(1), e.y.toFixed(1)]).slice(0, 10) })));
        console.log('  guest base', await guest.page.evaluate(() => G.map.baseCount));
        { const H = await host.page.evaluate(() => G.ents.map((e) => [e.kind, e.sprite].join(' ')));
          const Gs = await guest.page.evaluate(() => G.ents.map((e) => [e.kind, e.sprite, e.x.toFixed(1), e.y.toFixed(1), e._sid19 == null ? 'nosid' : 'sid', e.transient ? 'transient' : '', e._sl ? 'critter' : '', Object.keys(e).filter((k) => k[0] === '_').join(',')].join(' ')));
          const hc = new Map(); for (const k of H) hc.set(k, (hc.get(k) || 0) + 1);
          const extra = []; for (const g0 of Gs) { const k = g0.split(' ').slice(0, 2).join(' '); if (hc.get(k) > 0) hc.set(k, hc.get(k) - 1); else extra.push(g0); }
          const missing = []; for (const [k, n] of hc) if (n > 0) missing.push(k + ' x' + n);
          console.log('  guest has, host has not:', JSON.stringify(extra.slice(0, 14))); console.log('  host has, guest has not:', JSON.stringify(missing.slice(0, 14))); }
      }
      // Phase 185: a census is complete only in the lineage the guest acknowledges. A slow guest acknowledges a full
      // census snapshot cut short by the size limit AFTER the host has sent the rest on another base; what the host
      // builds on that acknowledgement must still carry what it lacks (Oakhaven's graveyard, the far end of the map),
      // or the guest's copy drops them for good (the census came up 12 short, intermittently)
      {
        relay.cut = true;   // the snapshot built here is the test's own: the guest never receives it
        const r = await host.page.evaluate(() => {
          const I = SYNC19._internal, H = I.H, gs = H.gs, ring = H.ring.get(gs.ackQ);
          if (!ring) return { err: 'no acknowledged base' };
          const sids = G.map.entities.filter((e) => e && H.sid.has(e)).map((e) => [e, H.sid.get(e)]);
          const far = sids.filter(([e, s]) => ring.has(s) && Math.hypot(e.x - gs.x, e.y - gs.y) > 40).map(([, s]) => s);
          const cut = new Map(ring); for (const s of far) cut.delete(s);
          const was = [gs.ackQ, gs.ackEp];
          const qF = ++H.q; H.ring.set(qF, cut); gs.ackQ = qF; gs.ackEp = H.ep;   // the guest acknowledges a cut-short census
          H.lastSnap = 0; I.hostTick();
          const next = H.ring.get(H.q), q = H.q;
          // and back as it was: the real lineage goes on (the relay held this snapshot back from the guest)
          for (const k of [qF, q]) { H.ring.delete(k); H.done.delete(k); } [gs.ackQ, gs.ackEp] = was;
          return { far: far.length, back: far.filter((s) => next && next.has(s)).length, q, qF };
        });
        relay.cut = false;
        ok(!r.err && r.far > 0 && r.back === r.far, 'a snapshot built on a census cut short carries the rest of the map (' + JSON.stringify(r) + ')');
      }
      ok(g.n === h.n && g.vis === h.vis, 'the census gives the guest the host\'s entities (' + g.n + ' / ' + g.vis + ' visible)');
      ok(g.st === 'play' && g.figs === 1 && (await host.page.evaluate(() => SYNC19.figures().length)) === 1, 'each side sees one remote traveller');
      const gs = await host.page.evaluate(() => SYNC19.guestState());
      const gc = await guest.page.evaluate(() => [Engine.cam.x, Engine.cam.y]);
      ok(Math.hypot(gs.x - gc[0], gs.y - gc[1]) < 0.05 && Math.hypot(gs.x - 23.5, gs.y - 6.5) < 2, 'the guest is set down beside the host and both agree where');
    }
    // ---- prediction and reconciliation, with 80 ms each way
    relay.lat = 120;
    {
      // somewhere open: a spot with 4 clear tiles ahead, away from the host
      const spot = await host.page.evaluate(() => {
        const m = G.map, c = Engine.cam;
        for (let r = 2; r < 14; r++) for (let a = 0; a < 16; a++) {
          const x = c.x + Math.cos(a / 16 * 6.283) * r, y = c.y + Math.sin(a / 16 * 6.283) * r;
          for (const d of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
            let clear = true; for (let t = 0; t <= 4.5 && clear; t += 0.25) { const px = x + Math.cos(d) * t, py = y + Math.sin(d) * t; for (const [ox, oy] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) if (m.isBlocked((px + ox) | 0, (py + oy) | 0) || (m.lvls || m.smooth) && Math.abs(m.groundAt(px, py) - m.groundAt(x, y)) > 0.2) clear = false; if (Math.hypot(px - c.x, py - c.y) < 1.5) clear = false; for (const e of G.ents) if (e.solid && !e.hidden && !e.dead && Math.hypot(px - e.x, py - e.y) < 0.8) clear = false; }
            if (clear) return { x, y, d };
          }
        }
        return null;
      });
      ok(!!spot, 'found open ground to walk on');
      await host.page.evaluate((s) => SYNC19.placeGuest(s.x, s.y, s.d), spot);
      await guest.page.waitForTimeout(500);
      await guest.page.evaluate((s) => { Engine.cam.dir = s.d; }, spot);
      await guest.page.waitForTimeout(300);
      await guest.page.evaluate(() => SYNC19.resetStats());   // the set-down above was a deliberate jump
      const p0 = await guest.page.evaluate(() => [Engine.cam.x, Engine.cam.y]);
      const h0 = await host.page.evaluate(() => { const g = SYNC19.guestState(); return [g.x, g.y]; });
      const seq0 = await guest.page.evaluate(() => SYNC19._internal.C.seq);
      await guest.page.keyboard.down('w');
      await guest.page.waitForTimeout(120);
      const p1 = await guest.page.evaluate(() => [Engine.cam.x, Engine.cam.y, SYNC19._internal.C.lastAck]);
      const h1 = await host.page.evaluate(() => { const g = SYNC19.guestState(); return [g.x, g.y]; });
      await guest.page.waitForTimeout(900);
      await guest.page.keyboard.up('w');
      await guest.page.waitForTimeout(900);
      const p2 = await guest.page.evaluate(() => ({ cam: [Engine.cam.x, Engine.cam.y], st: [SYNC19._internal.C.st.x, SYNC19._internal.C.st.y], stats: SYNC19.stats() }));
      const h2 = await host.page.evaluate(() => { const g = SYNC19.guestState(); return [g.x, g.y]; });
      const moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), hostMoved1 = Math.hypot(h1[0] - h0[0], h1[1] - h0[1]);
      console.log(`  predicted after 120 ms: ${moved.toFixed(3)} tiles (host had ${hostMoved1.toFixed(3)}); after release guest ${p2.st.map((v) => v.toFixed(3))} host ${h2.map((v) => v.toFixed(3))}; recon err max ${p2.stats.reconErrMax}`);
      const built = await guest.page.evaluate(() => (__gaps[0] || [0, 0])[1]), lv = await host.page.evaluate(() => window.__lv);
      console.log('  the guest built the host\'s world in', built, 'ms of silence (this test calls a link lost after 1500); the host\'s link log:', JSON.stringify(lv));
      ok(!lv.some((e) => e[0] === 'net:lost' || e[0] === 'leave'), 'the host does not take a newcomer\'s silence while it builds the world for a lost link');
      ok(moved > 0.15 && p1[2] <= seq0 + 1, 'the guest\'s movement shows at once (predicted: ' + moved.toFixed(2) + ' tiles), before the host has answered for any of it (240 ms round trip)');
      ok(Math.hypot(h2[0] - h0[0], h2[1] - h0[1]) > 1.5, 'the host moved the guest\'s traveller from the inputs');
      ok(Math.hypot(p2.st[0] - h2[0], p2.st[1] - h2[1]) < 0.02 && Math.hypot(p2.cam[0] - h2[0], p2.cam[1] - h2[1]) < 0.05, 'reconciled: the guest ends exactly where the host says');
      ok(p2.stats.reconErrMax < 0.3, 'prediction errors stay small (max correction ' + p2.stats.reconErrMax + ' tiles)');
    }
    relay.lat = 0;
    // ---- doors: the guest opens an ordinary door; a portal does not take the guest anywhere
    {
      const r = await host.page.evaluate(() => {
        // an ordinary door (not a portal, not locked) somewhere in the province, with open floor beside it
        for (const id in G.maps) {
          const m = G.maps[id];
          for (const k in m.doors) {
            const c = m.cells[k]; if (!c || c.portal || c.locked || c.lockDifficulty) continue;
            const x = (k % m.w), y = Math.floor(k / m.w);
            for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!m.isBlocked(x + dx, y + dy) && !m.isBlocked(x + 2 * dx, y + 2 * dy) && !(m.lvls || m.smooth)) {
              loadMap(id, { x: x + 2 * dx + 0.5, y: y + 2 * dy + 0.5, dir: Math.atan2(-dy, -dx) }); G.state = 'play'; G.fadeT = 0;
              return { map: id, k: +k, x: x + dx + 0.5, y: y + dy + 0.5, dir: Math.atan2(-dy, -dx), t: m.doors[k].target };
            }
          }
        }
        return null;
      });
      if (r) {
        await guest.page.waitForFunction((r) => G.mapId === r.map, r, { timeout: 5000 });
        await guest.page.waitForTimeout(300);
        await guest.page.evaluate((r) => { SYNC19.sendAction({ a: 'door', k: r.k }); }, r);
        await host.page.waitForFunction((r) => G.map.doors[r.k].target !== r.t, r, { timeout: 3000 });
        await guest.page.waitForFunction((r) => G.map.doors[r.k].target !== r.t, r, { timeout: 3000 });
        ok(true, 'the guest opens an ordinary door on the host (' + r.map + ') and sees it open');
        await host.page.evaluate(() => { loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; });
        await guest.page.waitForFunction(() => G.mapId === 'oakhaven', null, { timeout: 5000 });
      } else ok(false, 'found a plain door to test');
      const portalTry = await guest.page.evaluate(() => { const before = G.mapId; transfer({ map: 'tavern', useSpawn: true }); return before === G.mapId && G.mapId === 'oakhaven'; });
      ok(portalTry, 'the guest cannot take a portal alone (come-with-me rule)');
    }
    // ---- the host's RNG: SYNC never draws from it. With the host's loop stopped (so only SYNC's own handlers and ticks
    // run), the guest walks, strikes, sings and opens a door; every Math.random call made from inside sync19.js counts.
    {
      await host.page.evaluate(() => {
        __stopLoop();
        const R = Math.random; window.__syncRng = 0; window.__allRng = 0;
        Math.random = function () { window.__allRng++; const st = new Error().stack || ''; if (/sync19\.js/.test(st) && /partner19\.js/.test(st)) window.__partnerRng = (window.__partnerRng || 0) + 1; else if (/sync19\.js/.test(st)) { window.__syncRng++; if (!window.__rs) window.__rs = st.split('\n').slice(1, 12).map((l) => l.replace(/^.*\/js\//, '').replace(/\?v=\d+/, '')).join(' < '); } return R(); };
        window.__restoreRng = () => { Math.random = R; };
      });
      await host.page.evaluate(() => { const e = hydrate({ kind: 'enemy', type: 'hound', x: Engine.cam.x + 2, y: Engine.cam.y }); e.state = 'idle'; G.ents.push(e); });
      await guest.page.keyboard.down('d');
      for (let c = 0; c < 15; c++) {
        await host.page.waitForTimeout(80);
        await host.page.evaluate(() => SYNC19._internal.hostTick());
        if (c === 5) await guest.page.evaluate(() => attack('slash right'));
        if (c === 9) await guest.page.evaluate(() => castSong('tending'));
      }
      await guest.page.keyboard.up('d');
      await host.page.waitForTimeout(200);
      const r = await host.page.evaluate(() => { window.__restoreRng(); return { stack: window.__rs, partner: window.__partnerRng || 0, sync: window.__syncRng, all: window.__allRng, inputs: SYNC19.guestState().inputs, acts: SYNC19.stats().acts }; });
      console.log('  host Math.random while serving the guest:', JSON.stringify(r));
      ok(r.inputs > 20 && r.acts >= 2 && r.sync === 0, 'serving the guest (inputs, snapshots, a strike and a Song) never draws from the host\'s Math.random in SYNC\'s own code (' + r.sync + ' calls; PARTNER, acting on the guest\'s real actions: ' + r.partner + ')');
      await host.page.evaluate(() => __startLoop());
      // a drop: the host carries on alone, PARTNER's partner steps out (paused) until the guest is back
      relay.cut = true;
      await host.page.waitForFunction(() => !SYNC19.active(), null, { timeout: 8000 });
      ok(await host.page.evaluate(() => typeof PARTNER19 !== 'object' || !PARTNER19.active() || PARTNER19.S.paused), 'the host carries on alone when the connection drops (the partner is paused)');
      await host.page.waitForTimeout(500);
      relay.cut = false;
      await host.page.waitForFunction(() => SYNC19.isHost(), null, { timeout: 15000 });
      await guest.page.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'oakhaven' && SYNC19.stats().recon > 0, null, { timeout: 8000 });
      ok(await host.page.evaluate(() => typeof PARTNER19 !== 'object' || (PARTNER19.active() && !PARTNER19.S.paused)), 'after a drop the guest asks again and is welcomed back into the same world, the same partner');
    }
    // ---- map change: the guest comes along
    {
      // Phase 192, the co-op headcount: the guest's own modules put things down as it enters (the chimneys where its
      // own firesmoke put them, a traveller on its own clock); what the host's census does not claim was swept every
      // twelve frames, and a guest drawing few frames after building the world still held them when the census was
      // acknowledged whole (410 to 405, one run in four). Here a module puts down a barrel the host does not have; at
      // the moment the guest applies the snapshot that completes the census, nothing the host could name is left
      // unclaimed. Recorded on the guest's 'snap' event, so the guest's frame rate plays no part.
      await guest.page.evaluate(() => {
        window.__whole = null;
        SYNC19.on('map', (e) => { if (e.map === 'tavern' && !window.__planted) { window.__planted = { kind: 'deco', sprite: 'p_barrel', x: 1.5, y: 10.5, scale: 0.6, transient: true }; G.map.entities.push(window.__planted); } });
        SYNC19.on('snap', (q) => {
          if (window.__whole || G.mapId !== 'tavern' || !window.__planted || !SYNC19._internal.C.whole) return;
          const left = G.map.entities.filter((e) => e && e._sid19 == null && !e._fx19 && typeof e.sprite === 'string' && Engine.sprites[e.sprite]);
          window.__whole = { q, unclaimed: left.map((e) => e.kind + ' ' + e.sprite + ' ' + e.x.toFixed(1) + ',' + e.y.toFixed(1)), planted: G.map.entities.includes(window.__planted) };
        });
      });
      await host.page.evaluate(() => { transfer({ map: 'tavern', useSpawn: true }); G.state = 'play'; });
      await guest.page.waitForFunction(() => G.mapId === 'tavern', null, { timeout: 5000 });
      await guest.page.waitForTimeout(400);
      // the census goes over in chunks and must be acknowledged whole before the guest's copy is complete (Phase 185):
      // a slow guest takes longer than a few reconciliations
      await host.page.waitForFunction(() => { const H = SYNC19._internal.H, gs = H.gs; return !!gs && gs.ackEp === H.ep && H.done.has(gs.ackQ); }, null, { timeout: 15000 });
      const hp = await host.page.evaluate(() => [Engine.cam.x, Engine.cam.y]);
      const gp = await guest.page.evaluate(() => [Engine.cam.x, Engine.cam.y, G.ents.length]);
      const hn = await host.page.evaluate(() => G.ents.length);
      const whole = await guest.page.evaluate(() => window.__whole);
      ok(!!whole && whole.unclaimed.length === 0 && !whole.planted, 'when the census is whole on the guest, nothing the host could name is left unclaimed there (' + JSON.stringify(whole) + ')');
      ok(Math.hypot(hp[0] - gp[0], hp[1] - gp[1]) < 2 && gp[2] === hn, 'the guest follows the host into the tavern and lands beside them (' + Math.hypot(hp[0] - gp[0], hp[1] - gp[1]).toFixed(2) + ' tiles; ' + gp[2] + ' entities for the host\'s ' + hn + ')');
      // Phase 192, the owner's ruling of 12 Dec ("in co op the other player should see exactly what the first player
      // sees"): the guest enters through the same map entry as the host, so its rooms are dressed as the host's are
      {
        const dressed = (p) => p.evaluate(() => { const L = G.map._l160; return L ? { pieces: L.pieces.length, things: L.things.length, seats: L.seats.length, stat: L.stat.length } : null; });
        const hl = await dressed(host.page), gl = await dressed(guest.page);
        ok(!!hl && JSON.stringify(hl) === JSON.stringify(gl), 'the guest\'s tavern is lived in as the host\'s is (host ' + JSON.stringify(hl) + ', guest ' + JSON.stringify(gl) + ')');
      }
      // Phase 192: one of the guest's own things that stands for one of the host's, taken away by a module of the guest's
      // page (smalllife clears its crows when the look changes, lived160 undresses a room): the host's thing is shown again.
      // The host sends a row again only when it changes, so without this it was gone from the guest for good
      {
        const took = await guest.page.evaluate(() => {
          const e = G.map.entities.find((x) => x._sid19 >= 100000 && !x._mirror19 && x.transient && typeof x.sprite === 'string' && Engine.sprites[x.sprite] && !x.hidden);
          if (!e) return null; G.map.entities.splice(G.map.entities.indexOf(e), 1); return { sid: e._sid19, what: e.kind + ' ' + (e.id || e.sprite) };
        });
        await guest.page.waitForFunction((t) => !t || G.map.entities.some((x) => x._sid19 === t.sid), took, { timeout: 5000 }).catch(() => { });
        const hostHas = await host.page.evaluate((t) => !!t && G.map.entities.some((x) => SYNC19._internal.H.sid.get(x) === t.sid), took);
        const back = await guest.page.evaluate((t) => !!t && G.map.entities.some((x) => x._sid19 === t.sid), took);
        ok(!!took && back === hostHas, 'a thing of the host\'s that the guest showed by one of its own comes back when a module takes that one away (' + JSON.stringify(took) + ', host has it: ' + hostHas + ', shown again: ' + back + ')');
      }
      await host.page.evaluate(() => { loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; });
      await guest.page.waitForFunction(() => G.mapId === 'oakhaven', null, { timeout: 5000 });
      ok(true, 'and back out into Oakhaven');
    }
    // ---- Phase 195, the owner's ruling of 13 Dec ("in co op the other player should see exactly what the first player
    // sees"): the host's crows and rats on the guest. Before, the guest drew each as a bare stand-in (a still picture at
    // full size, no words), the host's crows and the guest's own dice apart; now they are the host's own, made as the host
    // made them, with the host's frame and height of the moment, and they take fright at either traveller.
    {
      const HOSTC = () => G.ents.filter((e) => e._sl || e._c13).map((e) => ({ sid: SYNC19._internal.H.sid.get(e), x: e.x, y: e.y, fr: e.hidden ? '-' : (e.animSprite || e.sprite), lift: (e._sl || e._c13).lift || 0, st: (e._sl || e._c13).st, label: e.label, scale: e.scale, nopick: !!e.nopick, flip: !!e.animFlip, went: Number.isFinite((e._sl || e._c13).hd) }));
      const GUESTC = () => G.ents.filter((e) => e._slm || e._sl || /^(crow|rat)_/.test(String(e.sprite))).map((e) => ({ sid: e._sid19, x: e.x, y: e.y, fr: e.hidden ? '-' : (e.animSprite || e.sprite), lift: e._slm ? e._slm.lift : -1, label: e.label, scale: e.scale, nopick: !!e.nopick, mirror: !!e._slm, own: !!e._sl, text: e._slm ? decoLabel(e) : '', flip: !!e.animFlip }));
      const both = async () => { const [h, g] = await Promise.all([host.page.evaluate(`(${HOSTC})()`), guest.page.evaluate(`(${GUESTC})()`)]); return { h, g, gm: new Map(g.map((x) => [x.sid, x])) }; };
      // the host's page keeps each crow's place and height every frame for the last three seconds, on its own clock
      await host.page.evaluate(() => {
        window.__crh = {}; const u = update;
        update = function () { const r = u.apply(this, arguments); try { const t = performance.now(); for (const e of G.ents) { if (!e._sl && !e._c13) continue; const sid = SYNC19._internal.H.sid.get(e); if (sid == null) continue; const l = (__crh[sid] = __crh[sid] || []); l.push([t, e.x, e.y, (e._sl || e._c13).lift || 0]); while (l.length && l[0][0] < t - 3000) l.shift(); } } catch (err) { /* the record is the test's */ } return r; };
      });
      await host.page.evaluate(() => { G.tod = 0.45; loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; });
      await host.page.waitForFunction(() => { const H = SYNC19._internal.H, gs = H.gs; return !!gs && gs.ackEp === H.ep && H.done.has(gs.ackQ); }, null, { timeout: 15000 });
      await sleep(1500);
      let s = await both();
      const same = s.h.length > 0 && s.h.every((c) => { const q = s.gm.get(c.sid); return q && q.mirror && q.label === c.label && q.scale === c.scale && q.nopick === c.nopick && q.text === c.label; });
      ok(same && s.g.length === s.h.length, 'the guest has the host\'s crows, the same ones (' + s.h.length + ' on each side), made as the host made them: size, words when looked at ("' + (s.g[0] && s.g[0].text) + '"), never picked out');
      ok(s.g.every((q) => q.mirror && !q.own), 'none of them is a bare stand-in, and the guest keeps no crows of its own (' + JSON.stringify(s.g.filter((q) => !q.mirror || q.own).slice(0, 3)) + ')');
      // where they are and what they are doing, every 60 ms for four seconds (the guest draws the host's world 100 ms behind).
      // The guest looks the way the host looks, so a crow that has gone somewhere faces the same way on both screens
      await guest.page.evaluate((d) => { Engine.cam.dir = d; G.turnV = 0; }, await host.page.evaluate(() => Engine.cam.dir));
      const hseq = [], gseq = []; let far = 0, n = 0, worst = 0, fl = 0, flSame = 0;
      for (let i = 0; i < 64; i++) {
        s = await both(); hseq.push(new Map(s.h.map((c) => [c.sid, c.fr]))); gseq.push(new Map(s.g.map((c) => [c.sid, c.fr])));
        for (const c of s.h) { const q = s.gm.get(c.sid); if (!q || !c.went || c.st === 'hop' || c.st === 'fly' || c.fr === '-') continue; fl++; if (q.flip === c.flip) flSame++; }
        for (const c of s.h) { const q = s.gm.get(c.sid); if (!q || c.fr === '-' || c.st === 'fly') continue; const d = Math.hypot(q.x - c.x, q.y - c.y); n++; worst = Math.max(worst, d); if (d > 0.5) far++; }
        await sleep(60);
      }
      ok(n > 20 && far === 0, 'the same places: every crow on the ground is within half a tile of the host\'s (' + n + ' looks, the furthest ' + worst.toFixed(2) + ' tiles)');
      ok(fl > 20 && flSame / fl >= 0.95, 'facing the same way: a crow standing after it has gone somewhere faces as the host\'s does, the two looking the same way (' + flSame + ' of ' + fl + ' looks)');
      let match = 0, tot = 0; const seen = new Set();
      for (let i = 4; i < gseq.length; i++) for (const [sid, fr] of gseq[i]) { tot++; seen.add(fr); let hit = false; for (let k = i - 4; k <= i; k++) if (hseq[k].get(sid) === fr) hit = true; if (hit) match++; }
      ok(tot > 0 && match / tot >= 0.9 && seen.has('crow_peck') && (seen.has('crow_w1') || seen.has('crow_w2')), 'the same frames: the guest shows the frame the host showed a moment before in ' + Math.round(100 * match / tot) + '% of ' + tot + ' looks, pecking and hopping (' + [...seen].join(' ') + ')');
      // fright: a crow far from the host, and the guest set down beside it. The host's crow takes off, on both screens
      const scare = async (who) => {
        const t = await host.page.evaluate((who) => {
          const c = Engine.cam, g = SYNC19.guestState();
          const l = G.ents.filter((e) => e._sl && e._sl.kind === 'crow' && !e.hidden && e._sl.st !== 'fly' && Math.hypot(e.x - c.x, e.y - c.y) > 9 && Math.hypot(e.x - g.x, e.y - g.y) > 9);
          for (const e of l) for (const [dx, dy] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) {
            const x = e.x + dx, y = e.y + dy; if (G.map.isBlocked(x | 0, y | 0)) continue;
            if (who === 'guest') SYNC19.placeGuest(x, y, 0); else { Engine.cam.x = x; Engine.cam.y = y; }
            return { sid: SYNC19._internal.H.sid.get(e), x: e.x, y: e.y };
          }
          return null;
        }, who);
        if (!t) return null;
        let h = null, g = null; const looks = [];
        for (let i = 0; i < 40 && !(h && g && looks.length >= 4); i++) {
          await sleep(50);
          const [a, b] = await Promise.all([host.page.evaluate((sid) => { const e = G.ents.find((x) => SYNC19._internal.H.sid.get(x) === sid); return e && /^crow_fly/.test(e.animSprite || '') ? (e._sl.lift || 0) : null; }, t.sid),
            guest.page.evaluate((sid) => { const e = G.ents.find((x) => x._sid19 === sid), C = SYNC19._internal.C; return e && !e.hidden && /^crow_fly/.test(e.animSprite || '') && e._slm.lift > 0 ? { lift: e._slm.lift, x: e.x, y: e.y, at: performance.now() - C.offset - SYNC19.B.INTERP_MS } : null; }, t.sid)]);
          if (a != null && h == null) h = a; if (b) { if (!g) g = b; looks.push(b); }
        }
        // the host's crow around each moment the guest showed (its own record of every frame): the guest draws between
        // snapshots 1/15 s apart, and one can come late (the host's page draws a new view slowly after its camera jumps;
        // the relay is shared), so what it shows must lie between what the host had two snapshots either side of that
        // moment; how far outside that span it is, is the error
        const air = await host.page.evaluate((o) => {
          const H = (window.__crh || {})[o.sid] || [], W = 2000 / 15; let n = 0, worst = 0, lift = 0;
          const at = (t) => { const i = H.findIndex((r) => r[0] >= t); if (i <= 0) return null; const a = H[i - 1], b = H[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; };
          const out = (v, lo, hi) => (v < lo ? lo - v : v > hi ? v - hi : 0);
          for (const l of o.looks) {
            const a = at(l.at - W), b = at(l.at + W); if (!a || !b) continue;
            const span = [a, b, ...H.filter((r) => r[0] > l.at - W && r[0] < l.at + W).map((r) => [r[1], r[2], r[3]])];
            const lo = [0, 1, 2].map((k) => Math.min(...span.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...span.map((p) => p[k])));
            n++; worst = Math.max(worst, Math.hypot(out(l.x, lo[0], hi[0]), out(l.y, lo[1], hi[1]))); lift = Math.max(lift, out(l.lift, lo[2], hi[2]));
          }
          return { n, worst: +worst.toFixed(3), lift: +lift.toFixed(3) };
        }, { sid: t.sid, looks });
        return { sid: t.sid, host: h != null, guest: !!g, guestLift: g && +g.lift.toFixed(2), air };
      };
      const byGuest = await scare('guest');
      ok(!!byGuest && byGuest.host && byGuest.guest, 'the guest walks up to a crow far from the host: it takes off on the host\'s page, and the guest sees it fly up (' + JSON.stringify(byGuest) + ')');
      // in flight, the guest's crow is where the host's was at the moment the guest is drawing (B.INTERP_MS behind, on the
      // host's clock): the host's page keeps every frame's place and height, the guest says which host moment it shows
      const AIR = (r) => !!r && r.air.n >= 3 && r.air.worst < 0.15 && r.air.lift < 0.1;
      ok(AIR(byGuest), 'in the air the same place and height as the host\'s crow, within what the host had two snapshots either side of that moment (' + JSON.stringify(byGuest && byGuest.air) + ')');
      const back = await host.page.evaluate(() => [Engine.cam.x, Engine.cam.y]);
      const byHost = await scare('host');
      await host.page.evaluate((b) => { Engine.cam.x = b[0]; Engine.cam.y = b[1]; }, back);
      ok(!!byHost && byHost.host && byHost.guest && AIR(byHost), 'and the host walks up to another: the guest sees that one fly up too, in the same place and height (' + JSON.stringify(byHost) + ')');
      // the guest's own wish for less motion governs what the guest draws: the host's crows peck on the host's screen, and on
      // a guest who asked for reduced motion they hold each pose (the places stay the host's)
      {
        await guest.page.evaluate(() => { GFX.reduceMotion = true; });
        await sleep(400);
        const hs = [], gsq = [];
        for (let i = 0; i < 70; i++) { s = await both(); const t = Date.now(); hs.push([t, new Map(s.h.map((c) => [c.sid, c.fr]))]); gsq.push([t, new Map(s.g.map((c) => [c.sid, c.fr]))]); await sleep(60); }
        const quick = (seq) => { let n = 0; const last = new Map(); for (let i = 1; i < seq.length; i++) for (const [sid, fr] of seq[i][1]) { const was = seq[i - 1][1].get(sid); if (!/^crow_(peck|stand)$/.test(fr) || !/^crow_(peck|stand)$/.test(was || '') || was === fr) continue; if (last.has(sid) && seq[i][0] - last.get(sid) < 900) n++; last.set(sid, seq[i][0]); } return n; };
        const hq = quick(hs), gq = quick(gsq);
        await guest.page.evaluate(() => { GFX.reduceMotion = false; });
        ok(hq > 0 && gq === 0, 'a guest who asked for reduced motion sees the host\'s crows hold each pose: no peck flicker on the guest (' + gq + ' quick changes) while the host\'s peck (' + hq + ')');
      }
      // a crow already in the air when the guest first hears of it (joining, a new map) does not caw: only one seen to take
      // off does. Two crows of the test's own, in snapshots ahead of the host's stream, a tile from the guest
      {
        const r = await guest.page.evaluate(() => ({ q: SYNC19._internal.C.lastQ, ep: SYNC19._internal.C.ep, x: Engine.cam.x, y: Engine.cam.y }));
        const sendSnap = (o) => host.page.evaluate((o) => NET19.send('sync.snap', Object.assign({ t: performance.now(), rm: '', d: '' }, o), { reliable: true }), o);
        const q1 = Math.max(r.q, await host.page.evaluate(() => SYNC19._internal.H.q)) + 40;
        const X = Math.round((r.x + 1) * 32), Y = Math.round(r.y * 32), FLY = 4 + 16 * 32;
        await sendSnap({ q: q1, b: r.q, ep: r.ep, e: ['9999600,' + X + ',' + Y + ',0,-1,4,0,2,crow_stand,' + FLY] });
        await sleep(300);
        await sendSnap({ q: q1 + 1, b: q1, ep: r.ep, e: ['9999601,' + X + ',' + (Y + 32) + ',0,-1,4,0,2,crow_stand,0'] });
        await sleep(300);
        await sendSnap({ q: q1 + 2, b: q1 + 1, ep: r.ep, e: ['9999601,' + (X + 8) + ',' + (Y + 32) + ',0,-1,4,0,2,crow_stand,' + (FLY + 1)] });
        await sleep(600);
        const c = await guest.page.evaluate(() => [9999600, 9999601].map((sid) => { const e = G.ents.find((x) => x._sid19 === sid); return e ? { fr: e.animSprite, cawed: e._slm.lastCaw > -1e8 } : null; }));
        ok(c[0] && c[1] && !c[0].cawed && c[1].cawed && /^crow_fly/.test(c[0].fr), 'a crow already flying when the guest first hears of it does not caw; one seen to take off does (' + JSON.stringify(c) + ')');
      }
      // rats, below the town: the same ones, the same frames, and they bolt from the guest too
      await host.page.evaluate(() => { loadMap('underhedge', G.maps.underhedge.spawn); G.state = 'play'; G.fadeT = 0; });
      await guest.page.waitForFunction(() => G.mapId === 'underhedge', null, { timeout: 5000 });
      await host.page.waitForFunction(() => { const H = SYNC19._internal.H, gs = H.gs; return !!gs && gs.ackEp === H.ep && H.done.has(gs.ackQ); }, null, { timeout: 15000 });
      await sleep(800);
      s = await both();
      ok(s.h.length > 0 && s.g.length === s.h.length && s.h.every((c) => { const q = s.gm.get(c.sid); return q && q.mirror && q.label === 'A rat' && q.text === 'A rat' && q.scale === c.scale && Math.hypot(q.x - c.x, q.y - c.y) < 0.5; }), 'and the host\'s rats in the Underhedge, the same ones in the same places, with their words (' + s.h.length + ' on each side)');
      {
        const hseqR = [], gseqR = [];
        for (let i = 0; i < 50; i++) { s = await both(); hseqR.push(new Map(s.h.map((c) => [c.sid, c.fr]))); gseqR.push(new Map(s.g.map((c) => [c.sid, c.fr]))); await sleep(60); }
        let m = 0, t = 0; const seenR = new Set();
        for (let i = 4; i < gseqR.length; i++) for (const [sid, fr] of gseqR[i]) { t++; seenR.add(fr); let hit = false; for (let k = i - 4; k <= i; k++) if (hseqR[k].get(sid) === fr) hit = true; if (hit) m++; }
        ok(t > 0 && m / t >= 0.9 && seenR.has('rat_idle'), 'the rats\' frames: the guest shows the frame the host showed a moment before in ' + Math.round(100 * m / t) + '% of ' + t + ' looks (' + [...seenR].join(' ') + ')');
        // the guest set down beside a rat far from the host: it bolts on the host's page, and the guest sees it run. (A rat
        // with nowhere to go but past you stays put and cowers, as it does in single player: then the next one is tried)
        let rt = null, hb = null, gb = null;
        for (let k = 0; k < 8 && !(hb === 'flee' && gb); k++) {
          rt = await host.page.evaluate((k) => {
            const c = Engine.cam, l = G.ents.filter((e) => e._sl && e._sl.kind === 'rat' && !e.hidden && e._sl.st !== 'flee' && Math.hypot(e.x - c.x, e.y - c.y) > 6);
            const e = l[k % Math.max(1, l.length)]; if (!e) return null;
            const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (let j = 0; j < 4; j++) { const [dx, dy] = sides[(j + k) % 4], x = e.x + dx * 0.9, y = e.y + dy * 0.9; if (G.map.isBlocked(x | 0, y | 0)) continue; SYNC19.placeGuest(x, y, 0); return { sid: SYNC19._internal.H.sid.get(e), x: e.x, y: e.y }; }
            return null;
          }, k);
          hb = null; gb = null;
          for (let i = 0; i < 14 && rt && !(hb === 'flee' && gb); i++) {
            await sleep(80);
            const [a, b] = await Promise.all([host.page.evaluate((sid) => { const e = G.ents.find((x) => SYNC19._internal.H.sid.get(x) === sid); return e && (e._sl.st === 'flee' || e._sl.st === 'cower') ? e._sl.st : null; }, rt.sid), guest.page.evaluate((r) => { const e = G.ents.find((x) => x._sid19 === r.sid); return e && Math.hypot(e.x - r.x, e.y - r.y) > 0.3 && /^rat_(w1|w2|run)$/.test(e.animSprite || '') ? e.animSprite : null; }, rt)]);
            if (a && hb !== 'flee') hb = a; if (b && !gb) gb = b;
          }
          if (!(hb === 'flee' && gb)) await sleep(1500);   // (let it settle before the next try)
        }
        ok(!!rt && hb === 'flee' && !!gb, 'the guest comes up to a rat far from the host: it bolts on the host\'s page, and the guest sees it run (' + JSON.stringify({ rat: rt && rt.sid, host: hb, guest: gb }) + ')');
        // reduced motion on the guest: no sniffing
        await guest.page.evaluate(() => { GFX.reduceMotion = true; }); await sleep(300);
        let gs2 = 0, hs2 = 0; for (let i = 0; i < 40; i++) { s = await both(); if (s.g.some((q) => q.fr === 'rat_sniff')) gs2++; if (s.h.some((c) => c.fr === 'rat_sniff')) hs2++; await sleep(60); }
        await guest.page.evaluate(() => { GFX.reduceMotion = false; });
        ok(gs2 === 0 && hs2 > 0, 'and a guest who asked for reduced motion never sees them sniff (the host\'s did in ' + hs2 + ' of 40 looks)');
      }
      await host.page.evaluate(() => { loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; });
      await guest.page.waitForFunction(() => G.mapId === 'oakhaven', null, { timeout: 5000 });
    }
    // ---- bounded snapshots: a 30-enemy scene around the host
    {
      await host.page.evaluate(() => {
        // (30 Nov 2026) the scene's dice are seeded: thirty foes chasing by unseeded dice gave 10 to 18 KB/s from one run
        // to the next against the 20 KB/s the check allows, and the suite failed by turns. The limit is not moved.
        { let sd = 19190; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; }
        loadMap('clearing', { x: 14.5, y: 14.5, dir: 0 }); G.state = 'play'; G.player.hp = G.player.hpMax = 99999;
        for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, e = hydrate({ kind: 'enemy', type: i % 3 ? 'hound' : 'proctor', x: 14.5 + Math.cos(a) * 5, y: 14.5 + Math.sin(a) * 5 }); e.state = 'chase'; e.alertT = 99; G.ents.push(e); }
      });
      await guest.page.waitForFunction(() => G.mapId === 'clearing', null, { timeout: 5000 });
      await guest.page.waitForTimeout(1500);
      await host.page.evaluate(() => SYNC19.resetStats()); await guest.page.evaluate(() => SYNC19.resetStats());
      await guest.page.waitForTimeout(4200);
      const hs = await host.page.evaluate(() => SYNC19.stats()), gs = await guest.page.evaluate(() => SYNC19.stats());
      const chasing = await host.page.evaluate(() => G.ents.filter((e) => e.kind === 'enemy' && !e.dead && e.state === 'chase').length);
      console.log('  30-enemy scene (' + chasing + ' chasing): host', JSON.stringify(hs));
      console.log('  guest', JSON.stringify(gs));
      if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'sync19-stats.json'), JSON.stringify({ host: hs, guest: gs }, null, 1));
      ok(hs.outRate < 20000 && gs.inRate < 20000 && hs.peakOut < 20000, `bandwidth to the guest under 20 KB/s (${hs.outRate} B/s, peak ${hs.peakOut})`);
      ok(hs.snapMax <= SYNC_B_SNAP_MAX && hs.snapEntsMax <= 64, `snapshots bounded (largest ${hs.snapMax} B, at most ${hs.snapEntsMax} entities after the census)`);
      ok(gs.outRate < 8000, `the guest's uplink is small (${gs.outRate} B/s)`);
      ok(hs.msPerSec < 120 && gs.msPerSec < 120, `CPU: host ${hs.msPerSec} ms/s, guest ${gs.msPerSec} ms/s`);
      // every foe the host has in the scene, chasing or not (since Phase 194 a swarm of mites wanders the clearing, idle
      // and out of the fight at the scene's edge: the guest must see it too)
      const ge = await guest.page.evaluate(() => G.ents.filter((e) => e.kind === 'enemy' && !e.dead && !e.hidden).length);
      const he = await host.page.evaluate(() => G.ents.filter((e) => e.kind === 'enemy' && !e.dead && !e.hidden).length);
      ok(ge === he && he >= chasing, 'the guest sees every enemy of the scene (' + ge + ' of the host\'s ' + he + ', ' + chasing + ' chasing)');
      await host.page.evaluate(() => { for (const e of G.ents) if (e.kind === 'enemy') { e.dead = true; e.hidden = true; e.solid = false; } });
    }
    // ---- screenshots: host and guest side by side, Medium and Cinematic
    async function sideBySide(name) {
      await host.page.evaluate(() => { const g = SYNC19.guestState(); Engine.cam.dir = Math.atan2(g.y - Engine.cam.y, g.x - Engine.cam.x); Engine.cam.pitch = 0; });
      await guest.page.waitForTimeout(400);
      await guest.page.evaluate(() => { const f = SYNC19.figures()[0]; if (f) Engine.cam.dir = Math.atan2(f.y - Engine.cam.y, f.x - Engine.cam.x); Engine.cam.pitch = 0; });
      await guest.page.waitForTimeout(500);
      if (!SHOTS) return;
      const a = (await host.page.screenshot()).toString('base64'), b = (await guest.page.screenshot()).toString('base64');
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 440 } }); const p = await ctx.newPage();
      await p.setContent(`<body style="margin:0;background:#111;display:flex;gap:8px;font:14px sans-serif;color:#ddd"><figure style="margin:0"><img style="width:636px" src="data:image/png;base64,${a}"><figcaption>host</figcaption></figure><figure style="margin:0"><img style="width:636px" src="data:image/png;base64,${b}"><figcaption>guest</figcaption></figure></body>`);
      await p.waitForTimeout(200); await p.screenshot({ path: path.join(SHOTS, name) }); await ctx.close();
    }
    await host.page.evaluate(() => { loadMap('oakhaven', { x: 29.5, y: 19.5, dir: Math.PI / 2 }); G.state = 'play'; G.tod = 0.45; });
    await guest.page.waitForFunction(() => G.mapId === 'oakhaven', null, { timeout: 5000 });
    await host.page.evaluate(() => SYNC19.placeGuest(Engine.cam.x + 2.6, Engine.cam.y + 0.4, Math.PI));
    await guest.page.waitForTimeout(600);
    await sideBySide('sync19-medium.png');
    await host.page.evaluate(() => { if (typeof PRESETS !== 'undefined') PRESETS.apply('cinematic'); });
    await guest.page.evaluate(() => { if (typeof PRESETS !== 'undefined') PRESETS.apply('cinematic'); });
    await sideBySide('sync19-cinematic.png');
    await host.page.evaluate(() => { if (typeof PRESETS !== 'undefined') PRESETS.apply('medium'); });
    await guest.page.evaluate(() => { if (typeof PRESETS !== 'undefined') PRESETS.apply('medium'); });
    ok((await guest.page.evaluate(() => SYNC19.figures()[0])) != null, 'the guest draws the host\'s figure (stand-in until PARTNER draws its own)');

    // ---- untrusted input: hostile messages to the host (as if from the guest) and to the guest (as if from the host)
    {
      const before = await host.page.evaluate(() => ({ flags: JSON.stringify(Object.keys(G.flags).filter((k) => !/^p7t_/.test(k)).map((k) => [k, G.flags[k]])), hp: G.player.hp, gs: SYNC19.guestState(), imgs: document.querySelectorAll('img').length }));
      // sent from the guest's page through its own NET19, exactly as a tampered client would
      const pre = await host.page.evaluate(() => {
        const g = SYNC19.guestState(), m = G.map; let far = null, portal = null;
        for (const k in m.doors) { const c = m.cells[k]; const x = (k % m.w) + 0.5, y = Math.floor(k / m.w) + 0.5; if (c.portal && portal == null) portal = +k; if (!c.portal && !c.locked && Math.hypot(x - g.x, y - g.y) > 6 && far == null) far = +k; }
        return { x: g.x, y: g.y, seq: SYNC19._internal.H.gs.lastSeq, ep: SYNC19._internal.H.ep, far, portal };
      });
      await guest.page.evaluate((pre) => {
        const D = (t, p, r) => NET19.send(t, p, { reliable: r !== false });
        let seq = pre.seq;
        // speed hack: 40 messages of 12 fresh full-speed running inputs (16 s of movement) in one go
        for (let m = 0; m < 40; m++) { const i = []; for (let k = 0; k < 12; k++) i.push([++seq, 100, 0, 1, 0, 0, 0, 0]); D('sync.in', { k: [pre.ep, -1], i }, false); }
        // nonsense values and shapes
        D('sync.in', { k: [0, 0], i: [[++seq, 1e9, 0, 0, 0, 0, 0, 0]] }); D('sync.in', { k: [0, 0], i: [[++seq, 0, 0, 0, 'north', 0, 0, 0]] });
        D('sync.in', { k: [0, 0], i: [[++seq, 0, 0, 255, 0, 0, 0, 0]] }); D('sync.in', { k: [0, 0], i: [[++seq, 0, 0, 0, 0, 999, 0, 0]] });
        D('sync.in', { k: 'x', i: [] }); D('sync.in', { k: [0, 0], i: new Array(50).fill([1, 0, 0, 0, 0, 0, 0, 0]) });
        D('sync.in', { k: [0, 0], i: [[seq + 5000, 0, 0, 0, 0, 0, 0, 0]] });
        // actions
        D('sync.act', { a: 'door', k: pre.far == null ? 1 : pre.far }); D('sync.act', { a: 'door', k: pre.portal == null ? 2 : pre.portal }); D('sync.act', { a: 'door', k: -5 });
        D('sync.act', { a: 'use', sid: 99999999 }); D('sync.act', { a: 'atk', dir: '<img src=x onerror="window.__pwned=1">', w: 0 });
        D('sync.act', { a: 'p.big', v: 'x'.repeat(800) }); D('sync.act', { a: 'constructor' }); D('sync.act', { a: 'eval', v: 'alert(1)' }); D('sync.act', { a: 'song', id: '../../x' });
        D('sync.act', { a: 'item', id: 'not_an_item' });
        D('sync.hello', { v: 99 });
        // a type only the host may send, and an oversize frame: NET drops both before SYNC sees them
        D('sync.snap', { q: 1 }); D('sync.act', { a: 'p.x', v: 'y'.repeat(5000) });
      }, pre);
      await host.page.waitForTimeout(1200);
      const res = await host.page.evaluate((pre) => { const g = SYNC19.guestState(); return { moved: Math.hypot(g.x - pre.x, g.y - pre.y), rej: SYNC19.stats().rejected, lastSeq: SYNC19._internal.H.gs.lastSeq, net: NET19.stats().reasons }; }, pre);
      console.log('  NET dropped on the host:', JSON.stringify(res.net));
      const after = await host.page.evaluate(() => ({ flags: JSON.stringify(Object.keys(G.flags).filter((k) => !/^p7t_/.test(k)).map((k) => [k, G.flags[k]])), hp: G.player.hp, imgs: document.querySelectorAll('img').length, pwned: window.__pwned, proto: ({}).polluted }));
      console.log('  hostile to host:', JSON.stringify(res.rej), 'speed-hack moved', res.moved.toFixed(2), 'tiles');
      ok(res.moved < 4, 'a speed hack (16 s of inputs at once) moves the guest no further than real time allows (' + res.moved.toFixed(2) + ' tiles)');
      ok(res.rej['in-budget'] > 0 && res.rej['in-value'] >= 4 && res.rej['in-shape'] >= 2 && res.rej['in-jump'] >= 1 && Object.keys(res.net || {}).length > 0, 'bad inputs are rejected (budget, values, shapes, sequence jumps; wrong-sender and oversize frames already by NET19)');
      ok((res.rej['door-far'] >= 1 || pre.far == null) && res.rej['door-locked'] >= 1 && res.rej.door >= 1 && res.rej['use-far'] >= 1 && res.rej.atk >= 1 && res.rej['p-size'] >= 1 && res.rej['act-unknown'] >= 2 && res.rej.song >= 1 && res.rej.item >= 1 && res.rej['hello-version'] >= 1, 'bad actions are rejected (far or portal doors, unknown things, oversize values, markup)');
      ok(after.flags === before.flags && after.hp === before.hp && after.imgs === before.imgs && after.pwned === undefined && after.proto === undefined, 'the host\'s flags (bar the play-time clock), health and page are untouched by them');
      // the guest's real inputs carry on after the hostile burst (their sequence catches up)
      await guest.page.evaluate((s) => { SYNC19._internal.C.seq = s + 10; }, res.lastSeq);
      const hostMap = await host.page.evaluate(() => G.mapId);
      const gq = await guest.page.evaluate(() => { const C = SYNC19._internal.C; return { q: C.lastQ, ep: C.ep, n0: G.ents.length }; });
      await host.page.evaluate((g) => {
        const D = (t, p, r) => NET19.send(t, p, { reliable: r !== false });
        D('sync.snap', { q: Math.max(g.q, SYNC19._internal.H.q) + 2, b: g.q, ep: g.ep,   // ahead of the host's own stream, with ids no host hands out: a host world that moves (R3's lamplighter) keeps sending and numbering
           t: performance.now(), tod: 0, day: 0, e: ['9999500,400,400,4,-1,0,0,2,<img src=x onerror="window.__pwned=1">', '9999501,400,400,4,-1,0,0,0,constructor', 'x,1,2',
             // (Phase 195) a crow as a bare stand-in (the old way: refused), a crow with a look out of range, a foe with a look
             '9999502,400,400,0,-1,4,0,2,crow_stand', '9999503,400,400,0,-1,4,0,2,crow_stand,99999', '9999504,400,400,4,-1,0,0,0,hound,5'], rm: '', d: '-1:1,5:7' });
        D('sync.msg', { t: '<img src=x onerror="window.__pwned=1">Hello', c: 'evil' });
        D('sync.flags', { f: JSON.parse('{"__proto__": {"polluted": 1}, "x": true}') });
        D('sync.flags', { f: { ok_flag: true, obj: { a: 1 }, '<b>': true } });
        D('sync.snap', { q: 'nope' }); D('sync.map', { ep: -1, map: '../x', x: 0, y: 0, dir: 0 }); D('sync.map', { ep: g.ep + 50, map: 'nowhere', x: 0, y: 0, dir: 0 });
        D('sync.in', { k: [0, 0], i: [] });   // a guest-only type from the host: NET drops it
      }, gq);
      await guest.page.waitForTimeout(800);
      const gh = await guest.page.evaluate((gq) => ({ n0: gq.n0, n1: G.ents.length, hostile: G.ents.filter((e) => (e._sid19 >= 9999500 && e._sid19 <= 9999504) || /[<>]/.test(String(e.sprite || ''))).length, imgs: document.querySelectorAll('#msgs img').length, pwned: window.__pwned, proto: ({}).polluted, okFlag: G.flags.ok_flag, objFlag: 'obj' in G.flags, badKey: '<b>' in G.flags, rej: SYNC19.stats().rejected, map: G.mapId, msgs: document.getElementById('msgs').textContent, x: 'x' in G.flags }), gq);
      console.log('  hostile to guest:', JSON.stringify(gh.rej));
      // (Phase 192: the guest's own world lives now, its crows scattered again after the change of look above, so its count
      // may settle in this time; what matters is that none of the hostile rows became a thing)
      ok(gh.hostile === 0 && gh.rej['ent-kind'] >= 1 && gh.rej['snap-ent'] >= 1, 'the guest refuses entities it cannot name from its own catalogue (' + gh.n0 + ' entities before, ' + gh.n1 + ' after, none of the hostile ones)');
      ok(gh.imgs === 0 && gh.pwned === undefined && gh.proto === undefined && /Hello/.test(gh.msgs) && !/</.test(gh.msgs), 'markup from the network is shown as plain text, never HTML; no prototype pollution');
      ok(gh.okFlag === true && !gh.objFlag && !gh.badKey, 'only plain world flags with plain names are taken');
      ok(gh.map === hostMap && gh.rej['map-shape'] >= 1 && gh.rej['map-unknown'] >= 1 && gh.rej['snap-shape'] >= 1, 'bogus map changes and snapshots are refused');
      await guest.page.waitForTimeout(600);
      ok(await guest.page.evaluate(() => SYNC19.isGuest() && SYNC19.stats().recon > 0), 'the session survives the hostile burst');
    }
    // ---- leave: the guest's own world comes back exactly
    {
      await guest.page.evaluate(() => SYNC19.leave());
      await guest.page.waitForFunction(() => !SYNC19.active() && G.state === 'play', null, { timeout: 6000 });
      const g = await guest.page.evaluate(`({ save: (${OWN})(), map: G.mapId, st: G.state, active: SYNC19.active() })`);
      ok(!g.active && g.map === 'tavern' && g.st === 'play', 'leaving puts the guest back in their own tavern');
      if (g.save !== ownBefore) { const a = JSON.parse(ownBefore), b = JSON.parse(g.save); const walk = (x, y, p) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else console.log('  OWN DIFF', p, JSON.stringify(x)?.slice(0, 160), JSON.stringify(y)?.slice(0, 160)); }; walk(a, b, ''); }
      if (g.save !== ownBefore) console.log('  places marked on the guest:', await guest.page.evaluate(() => JSON.stringify(typeof PLACES97 !== 'undefined' ? PLACES97.marks : [])));
      ok(g.save === ownBefore, 'the guest\'s own save is byte-identical before joining and after leaving (' + ownBefore.length + ' bytes)');
      await host.page.waitForFunction(() => !SYNC19.active(), null, { timeout: 3000 });
      ok(true, 'the host is told and carries on alone');
      await guest.page.waitForFunction(() => NET19.role() === null, null, { timeout: 3000 });   // the transport session ends on the 50 ms deferral in finishLeave
      ok(true, 'leaving ends the guest\'s NET19 session too');
    }
    allErrors.push(...host.errors, ...guest.errors);
    await guest.ctx.close();

    // ================================================================ 3. a phone guest joins from the title screen
    {
      const phone = Object.assign({}, devices['iPhone 14']); delete phone.defaultBrowserType;
      const pg = await open(browser, relay, 'guest', phone);
      ok(await pg.page.evaluate(() => G.state === 'title' && !G.player), 'the phone guest is on the title screen with no traveller');
      await pg.page.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Phone' }); }, CODE);
      await pg.page.waitForFunction(() => SYNC19.isGuest() && G.state === 'play', null, { timeout: 8000 });
      await pg.page.waitForFunction(() => SYNC19.stats().recon > 3, null, { timeout: 5000 });
      const m = await pg.page.evaluate(() => ({ map: G.mapId, title: document.getElementById('title').classList.contains('hidden'), p: !!G.player }));
      ok(m.map === (await host.page.evaluate(() => G.mapId)) && m.title && m.p, 'the phone guest joins straight from the title screen with a stand-in traveller');
      // (a phone drawing its first frames can go quiet for longer than this test's 1.5 s limit: the host lets go, the phone
      // knocks again and is welcomed back. Walk once the two are steadily in step: the host is taking this guest's steps)
      const inStep = async () => {
        const h = await host.page.evaluate(() => { const H = SYNC19._internal.H; return H.gs ? [H.ep, H.gs.inputs] : null; });
        const g = await pg.page.evaluate(() => SYNC19._internal.C.ep);
        return h && h[0] === g ? h[1] : -1;
      };
      { let last = -1, steady = 0; for (let i = 0; i < 150 && steady < 6; i++) { const n = await inStep(); steady = n > 12 && n > last && last > 0 ? steady + 1 : 0; last = n; await sleep(150); }
        ok(steady >= 6, 'the host is taking the phone guest\'s steps'); }
      // walk with the touch stick: a thumb down on the left of the view, pushed up
      const box = await pg.page.locator('#view').boundingBox();
      // face away from the host (PARTNER sets the newcomer down just behind them)
      // (Phase 195: and of the ways away from them, one with 4 tiles clear of walls and of people. A townsperson standing in
      // the way stopped the phone after 0.66 tiles in 2 of 16 runs: the walkers are where the clock has them by then)
      await pg.page.evaluate(() => {
        const f = SYNC19.figures()[0], c = Engine.cam, m = G.map; if (!f) return;
        const away = Math.atan2(c.y - f.y, c.x - f.x); let best = away, bs = -1;
        for (let k = 0; k < 16; k++) {
          const a = away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8; if (Math.cos(a - away) < 0.2) continue;
          let clear = 0; for (let t = 0.3; t <= 4.5; t += 0.2) { const x = c.x + Math.cos(a) * t, y = c.y + Math.sin(a) * t; if (m.isBlocked(x | 0, y | 0) || G.ents.some((e) => e.solid && !e.hidden && !e.dead && Math.hypot(e.x - x, e.y - y) < 0.9)) break; clear = t; }
          if (clear > bs + 0.01) { bs = clear; best = a; } if (clear >= 4.5) break;
        }
        c.dir = best;
      });
      const start = await pg.page.evaluate(() => [Engine.cam.x, Engine.cam.y]);
      await pg.page.evaluate((b) => {
        const cv = document.getElementById('view'); const ev = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 7, clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true }));
        const x = b.x + b.width * 0.2, y = b.y + b.height * 0.45; ev('pointerdown', x, y); ev('pointermove', x, y - b.height * 0.12); window.__touchUp = () => ev('pointerup', x, y - b.height * 0.12);
      }, box);
      await pg.page.waitForTimeout(1200);
      const mid = await pg.page.evaluate(() => ({ touch: G.touchMode, fy: G.touch.fy, cam: [Engine.cam.x, Engine.cam.y] }));
      if (SHOTS) await pg.page.screenshot({ path: path.join(SHOTS, 'sync19-phone-guest.png') });
      await pg.page.evaluate(() => window.__touchUp());
      await pg.page.waitForTimeout(800);
      const end = await pg.page.evaluate(() => [SYNC19._internal.C.st.x, SYNC19._internal.C.st.y]);
      const hg = await host.page.evaluate(() => { const g = SYNC19.guestState(); return [g.x, g.y]; });
      console.log('  phone: start', JSON.stringify(start), 'touch', JSON.stringify(mid), 'end', end, 'host has', hg, 'moved', Math.hypot(mid.cam[0] - start[0], mid.cam[1] - start[1]).toFixed(2), 'then', Math.hypot(end[0] - start[0], end[1] - start[1]).toFixed(2));
      ok(mid.touch && mid.fy > 0.3 && Math.hypot(mid.cam[0] - start[0], mid.cam[1] - start[1]) > 0.8, 'the phone guest walks with the touch stick');
      ok(Math.hypot(end[0] - hg[0], end[1] - hg[1]) < 0.05, 'and the host agrees where the phone guest stands');
      // ---- the link drops for a moment (longer than the 1.5 s limit) and comes back: the guest stands where it stood
      {
        const ep0 = await host.page.evaluate(() => SYNC19._internal.H.ep);
        ok((await host.page.evaluate(() => NET19._state.holdUntil || 0)) === 0, 'the time a newcomer is given ends with its first step');
        await pg.page.evaluate(() => { NET19._state.holdUntil = 0; });
        relay.cut = true; await sleep(2300); relay.cut = false;
        let back = false;
        for (let i = 0; i < 120 && !back; i++) { await sleep(150); const h = await host.page.evaluate(() => { const H = SYNC19._internal.H; return H.gs ? [H.ep, H.gs.inputs] : null; }); back = !!h && h[0] > ep0 && h[1] > 6 && (await pg.page.evaluate(() => SYNC19._internal.C.ep)) === h[0]; }
        const at = await pg.page.evaluate(() => [SYNC19._internal.C.st.x, SYNC19._internal.C.st.y]);
        const hh = await host.page.evaluate(() => { const g = SYNC19.guestState(); return [g.x, g.y, Engine.cam.x, Engine.cam.y]; });
        console.log('  after a dropped link: guest at', at.map((v) => v.toFixed(2)), 'was', end.map((v) => v.toFixed(2)), 'host has', hh.slice(0, 2).map((v) => v.toFixed(2)));
        ok(back, 'a link that drops for a moment comes back by itself (the phone knocks again and is welcomed)');
        ok(Math.hypot(at[0] - end[0], at[1] - end[1]) < 0.3 && Math.hypot(hh[0] - end[0], hh[1] - end[1]) < 0.3 && Math.hypot(end[0] - hh[2], end[1] - hh[3]) > 2, 'and the guest stands where it stood, not back at the host\'s heels');
      }
      const saveTry = await pg.page.evaluate(() => { try { const d = snapshotGame(); return d.flags && d.flags.p17x_on === 1 && d.mapId !== G.mapId + '_' ? 'isolated:' + d.player.name : 'saved'; } catch (e) { return e.message; } });
      const hostName = await host.page.evaluate(() => G.player.name);
      ok(saveTry !== 'saved' && !saveTry.includes(hostName), 'saving on the phone while joined never saves the host\'s world (' + saveTry + ')');
      // ---- the guest says goodbye while the link is down (PR #40): the host, paused after the drop, still sends it
      // home with what it earned, as soon as the link is back, and keeps no place for it
      await host.page.evaluate(() => { window.__pl = []; const P = PARTNER19, l = P.leave; P.leave = function (w) { window.__pl.push([w, !!SYNC19._internal.H.gs]); return l.apply(this, arguments); }; });
      await pg.page.evaluate(() => { NET19._state.holdUntil = 0; });
      relay.cut = true;
      await host.page.waitForFunction(() => !SYNC19._internal.H.gs && SYNC19._internal.H.pausedAt > 0, null, { timeout: 8000 });
      await pg.page.evaluate(() => SYNC19.leave());
      ok(await pg.page.evaluate(() => SYNC19.active() && SYNC19._internal.C.leaving > 0), 'a guest who chooses to leave while the link is down waits for it to come back');
      const tBack = Date.now(); relay.cut = false;
      await pg.page.waitForFunction(() => !SYNC19.active(), null, { timeout: 14000 });
      const took = Date.now() - tBack;
      const hb = await host.page.evaluate(() => ({ pl: window.__pl, paused: SYNC19._internal.H.pausedAt, keep: SYNC19._internal.H.keep, gs: !!SYNC19._internal.H.gs, partner: PARTNER19.active() }));
      console.log('  goodbye during a drop:', JSON.stringify(hb), 'home in', took, 'ms');
      ok(hb.pl.some((x) => x[0] === 'bye') && !hb.partner && !hb.paused && !hb.keep && !hb.gs && took < 12000, 'and when it is back the host sends it home with what it earned (not after the 15 s wait), and keeps no place for it');
      ok(await pg.page.evaluate(() => G.state === 'title' && !G.player && !document.getElementById('title').classList.contains('hidden')), 'leaving takes the phone guest back to the title screen');
      allErrors.push(...pg.errors);
      await pg.ctx.close();
    }
    allErrors.push(...host.errors.filter((e) => !allErrors.includes(e)));
    ok(allErrors.length === 0, 'no page errors' + (allErrors.length ? ': ' + allErrors.slice(0, 5).join(' | ') : ''));
    console.log(`OK sync19: ${passed} checks`);
  } catch (e) {
    console.error('FAIL', e && e.stack || e);
    if (allErrors.length) console.error('page errors:', allErrors.slice(0, 10));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
const SYNC_B_SNAP_MAX = 16000;

