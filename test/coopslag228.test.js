// test/coopslag228.test.js — Phase 228: the slag-ghast (js/slag228.js) with two travellers. The host decides; the guest sees what he does, whose
// tool he has, how hot he is, where the hammer will fall and who sits; the guest can take the tool too, out of a fight as well.
//   PREVIEW_URL=http://127.0.0.1:3962 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopslag228.test.js
// Two browser contexts joined by sync19's own local relay (copied from test/coopmods227.test.js). Never starts a server.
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



const no = (flag) => ({ flag, is: false }), PACK = {
  schemaVersion: 2, id: 'slag_yard', version: '1.0.0', name: 'The Slag Yard', author: 'The suite',
  maps: [{ id: 'yard', name: 'The Slag Yard', w: 34, h: 13, walls: ['t_stone'], startDir: 0, rows: ['1'.repeat(34), ...Array(4).fill('1' + '.'.repeat(32) + '1'), '1S' + '.'.repeat(31) + '1', ...Array(5).fill('1' + '.'.repeat(32) + '1'), '1' + '.'.repeat(31) + 'X1', '1'.repeat(34)], voices: [{ kind: 'beat', level: 0.5, reach: 'map' }],
    entities: [1, 2, 3].map((n) => ({ kind: 'enemy', type: 'slagghast', id: 'g' + n, x: 10.5 + n * 5, y: 3.5, round: [[10.5 + n * 5, 3.5], [10.5 + n * 5, 7.5]], gift: 't' + n, look: `The tool of ${n}. It is held out to you.`, if: no('off'), rest: { at: [30.5, 1.5 + n * 2], face: 180, if: { flag: 'hung' + n } } })).concat([{ kind: 'prop', sprite: 'sign', id: 'rail', label: 'A rail', x: 2.5, y: 9.5, solid: false }]) }],
  items: [1, 2, 3].map((n) => ({ id: 't' + n, name: 'Tool ' + n, desc: 'A tool.', kind: 'key', sprite: 'gear' })),
  quests: [{ id: 'q', title: 'The yard', rules: [1, 2, 3].map((n) => ({ id: 'take' + n, when: { type: 'pickup', modItem: 't' + n }, then: [{ do: 'setFlag', flag: 'have' + n }, { do: 'setFlag', flag: 'hung' + n }] })).concat([{ id: 'off', when: { type: 'use', thing: 'rail' }, then: [{ do: 'setFlag', flag: 'off' }] }]) }],
};
(async () => {
  if (!process.env.PREVIEW_URL) { console.log('0 passed, 0 failed (no PREVIEW_URL: the page checks were not run)'); return; }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const relay = new Relay(), host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest'), H = host.page, U = guest.page; for (const p of [H, U]) p.setDefaultTimeout(40000);
    await newGame(H, 'Host Tester'); await newGame(U, 'Guest Tester');
    for (const p of [H, U]) await p.evaluate((pk) => { const r = MODS.install(pk); if (!r.ok) throw new Error(r.errors.join()); window.heard = []; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) heard.push(n.textContent); }).observe(document.querySelector('#msgs'), { childList: true }); window.gh = (n) => G.map.entities.find((e) => e.m227 && e.m227.id === 'g' + n); window.k = (n) => { const o = SLAG228.doing(gh(n)); return o ? o.k : ''; }; }, PACK);
    await H.evaluate(() => { for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy' && !id.startsWith('mod:')) e.hidden = true; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 0.45; });
    const code = await H.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code); await U.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, code);
    await U.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing'); await H.waitForFunction(() => SYNC19.isHost() && SYNC19.active()); await H.waitForTimeout(1500);
    const r = await H.evaluate(() => MODS.enter('slag_yard', 'yard')); ok(r.ok, 'in: ' + (r.why || '')); await U.waitForFunction(() => G.mapId === 'mod:slag_yard:yard'); await H.evaluate(() => { PARTNER19.S.pp.hp = PARTNER19.S.pp.hpMax = 9999; });
    // the guest at ghast n's side, the host far off (or the other way about)
    const at = (n, d) => H.evaluate(([n, d]) => { const e = gh(n); SYNC19.placeGuest(e.x - d, e.y, 0); Engine.cam.x = 2.5; Engine.cam.y = 10.5; G.keys = {}; }, [n, d]), turn = (n) => U.evaluate((n) => { const e = gh(n), c = Engine.cam; c.dir = Math.atan2(e.y - c.y, e.x - c.x); }, n);
    ok(await U.evaluate(() => [1, 2, 3].map((n) => SLAG228.tool(gh(n))).join()) === 't1,t2,t3', 'each has his own tool on the guest\'s page');
    await at(1, 1.4); await H.waitForFunction(() => k(1) === 'offer'); await U.waitForFunction(() => k(1) === 'offer' && heard.some((t) => /The tool of 1/.test(t))); ok(true, 'he holds it out to the guest, and the guest sees it and is told');
    await U.waitForTimeout(900); await turn(1); ok(await U.evaluate(() => { const e = gh(1); return Math.abs(normAng(e.m222f - Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x))) < 0.35; }), 'turned to the guest on both pages');
    await U.waitForFunction(() => /E: take it/.test(document.getElementById('hint').textContent)); ok(true, 'the guest is shown the key'); await U.evaluate(() => interact());
    await H.waitForFunction(() => G.has('mod:slag_yard:t1')); await U.waitForFunction(() => heard.includes(SLAG228.TX.took) && SLAG228.tool(gh(1)) === ''); ok(true, 'the guest takes it: it is in the pocket you share, and his hand is empty on both pages');
    // (a sitter is put up by each page for itself. Sent as one of the host's things too, the guest's own was taken for it, and thrown away for a moment by the next snapshot built on an older one)
    await U.evaluate(() => { window.lost = 0; const sp = Array.prototype.splice; Array.prototype.splice = function () { const r = sp.apply(this, arguments); for (const x of r) if (x && x.m228sit) lost++; return r; }; });
    // tool 1 is hung at once in this yard: nobody looking, he sits
    await H.evaluate(() => { SYNC19.placeGuest(4.5, 10.5, Math.PI); Engine.cam.dir = Math.PI; }); await U.evaluate(() => { Engine.cam.dir = Math.PI; }); await H.waitForFunction(() => G.ents.filter((e) => e.m228sit).length === 1, null, { timeout: 60000 }); await U.waitForFunction(() => G.ents.filter((e) => e.m228sit).length === 1 && gh(1).hidden); ok(await U.evaluate(() => { const s = G.ents.find((e) => e.m228sit); return s.x === 30.5 && s.y === 3.5; }), 'sat at his own hook on both pages'); await U.waitForTimeout(1500); ok(await U.evaluate(() => { const L = G.ents.filter((e) => e.sprite === 'slagghast' && e.kind === 'deco' && !e.dying); return lost === 0 && L.length === 1 && L[0]._sid19 == null; }), 'and he is the guest\'s own, put up once and never taken away');
    // struck by the guest, he counts, and it comes down on the guest
    await at(2, 1.2); await turn(2); await H.waitForFunction(() => k(2) === 'offer'); await H.evaluate(() => { const e = gh(2); PARTNER19.S.atkT = 0; const R = PARTNER19.S.rng; PARTNER19.S.rng = () => 0.01; PARTNER19.S.dir = 0; PARTNER19.input({ t: 'attack', label: 'chop down' }); PARTNER19.S.rng = R; }); await H.waitForFunction(() => gh(2).state === 'chase'); ok(await H.evaluate(() => gh(2).p19t) === 'guest', 'struck by the guest, it is the guest he works at');
    await U.waitForFunction(() => heard.includes('One.') && heard.includes('Two.') && heard.includes('Three.')); await U.waitForFunction(() => SLAG228.spots().length === 1); ok(true, 'the guest hears the count and sees the place'); await U.waitForFunction(() => k(2) === 'blow'); await U.waitForFunction(() => SLAG228.heat(gh(2)) > 0.6); ok(await H.evaluate(() => SLAG228.heat(gh(2)) > 0.3), 'sees it come down, and the red in him');
    await U.waitForFunction(() => heard.some((t) => t === SLAG228.TX.under || /hits you for/.test(t)), null, { timeout: 60000 }); ok(await H.evaluate(() => PARTNER19.S.pp.hp < 9999), 'who stands there is struck, guest or no');
    await H.evaluate(() => { SYNC19.placeGuest(gh(2).x - 1.2, gh(2).y, 0); }); let took = false; for (let i = 0; i < 60 && !took; i++) { await turn(2); took = await U.evaluate(() => { const p = SLAG228.prompt(); if (p) interact(); return !!p; }); if (!took) await U.waitForTimeout(120); }
    await H.waitForFunction(() => G.has('mod:slag_yard:t2') && gh(2).state === 'idle'); await U.waitForFunction(() => heard.includes(SLAG228.TX.over)); ok(true, 'the guest takes the tool in the middle of it, and it is over');
    // both struck by one hammer; and killed by the guest
    await H.evaluate(() => { const e = gh(3); SYNC19.placeGuest(e.x - 1.1, e.y, 0); Engine.cam.x = e.x - 1.1; Engine.cam.y = e.y + 0.45; Engine.cam.dir = 0; e.hp -= 5; SLAG228.B.spot0 = SLAG228.B.spot; SLAG228.B.spot = 1.2; G.player.hp = 9999; PARTNER19.S.pp.hp = 9999; }); await H.waitForFunction(() => G.player.hp < 9999 && PARTNER19.S.pp.hp < 9999, null, { timeout: 60000 }); ok(true, 'one hammer, two of you under it'); await H.evaluate(() => { SLAG228.B.spot = SLAG228.B.spot0; });
    await U.evaluate(() => { heard.length = 0; }); await H.evaluate(() => { const e = gh(3), S = PARTNER19.S; e.hp = 1; e._m228f = e.hp / e.hpMax; SYNC19.placeGuest(e.x - 1.1, e.y, 0); S.atkT = 0; S.songT = 0; S.dir = 0; const R = S.rng; S.rng = () => 0.01; PARTNER19.input({ t: 'attack', label: 'chop down' }); S.rng = R; }); await H.waitForFunction(() => gh(3).dead); await U.waitForFunction(() => gh(3).dead && heard.includes(SLAG228.TX.last)); ok(await U.evaluate(() => !heard.some((t) => /destroy/i.test(t))), 'killed by the guest: his own line, and nobody is destroyed'); ok(await H.evaluate(() => G.ents.some((e) => e.kind === 'item' && e.item === 'mod:slag_yard:t3' && !e.dead)), 'and the tool lies there');
    await H.evaluate(() => { Engine.cam.x = 2.5; Engine.cam.y = 9; G.flags['mod:slag_yard:f_off'] = true; }); await U.waitForFunction(() => !G.ents.some((e) => e.m228sit), null, { timeout: 20000 }); ok(await H.evaluate(() => !G.ents.some((e) => e.m228sit)), 'the shift knocked off, they are gone from both');
    const bad = [...host.errors, ...guest.errors].filter((t) => !/ERR_|Failed to load|favicon/.test(t)); ok(!bad.length, 'no error on either page ' + bad.slice(0, 3).join(' | '));
    console.log(`coopslag228: ${passed} passed, 0 failed`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
