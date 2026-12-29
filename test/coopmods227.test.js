// test/coopmods227.test.js — Phase 227: a pack's dungeon (format 2, js/mods.js) with two travellers. Refused without the pack and with
// another version of it; the guest uses a thing and does a timed act, counted on the host's page from where the guest stands; both see
// what comes of it; the bell in the host's pack is heard by both; a question is the host's to answer.
//   PREVIEW_URL=http://127.0.0.1:3942 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/coopmods227.test.js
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


const say = text => ({ do: 'say', text }), LONG = 'She was brought here in a hurry. The barrow is still under her. One of its wheels has put out leaves, and the leaves are shivering. '.repeat(2) + 'There was never any wind.';
const PACK = {
  schemaVersion: 2, id: 'two_of_us', version: '2.0.0', name: 'Two of Us', author: 'The suite',
  maps: [{ id: 'vault', name: 'The Shared Vault', w: 16, h: 10, floor: 't_flag', walls: ['t_stone'], rows: ['1'.repeat(16), '1S' + '.'.repeat(13) + '1', ...Array(6).fill('1' + '.'.repeat(14) + '1'), '1' + '.'.repeat(13) + 'X1', '1'.repeat(16)], startDir: 0,
    entities: [
      { kind: 'prop', sprite: 'tomb', id: 'd1', label: 'A shelf', look: LONG, x: 6.5, y: 3.5, if: { flag: 'q1', is: false }, voice: { kind: 'hum', hz: 131 } }, { kind: 'prop', sprite: 'grave', id: 'd1q', label: 'A shelf', look: 'Quiet.', x: 6.5, y: 3.5, if: { flag: 'q1' } },
      { kind: 'prop', sprite: 'crates', id: 'crate', label: 'A crate', look: 'Only a crate.', x: 10.5, y: 3.5 }, { kind: 'prop', sprite: 'crates', id: 'slow', label: 'A long job', x: 4.5, y: 3.5 }, { kind: 'prop', sprite: 'crates', id: 'crate2', label: 'Another', x: 8.5, y: 6.5 }, { kind: 'prop', sprite: 'sign', id: 'hook', label: 'A hook', x: 12.5, y: 5.5 },
    ] }],
  items: [{ id: 'bell', name: 'A bell in wool', desc: 'You feel the tongue move.', kind: 'key', burden: { struck: true, noise: 4, says: 'It speaks.' } }],
  quests: [{ id: 'q', title: 'Two', rules: [
    { id: 'act', when: { type: 'use', thing: 'd1' }, once: false, then: [{ do: 'act', seconds: 2, lines: ['You pass the linen under the jaw.'], flag: 'q1', broken: 'You step back, and it goes on.' }] },
    { id: 'done', when: { type: 'state' }, if: { flag: 'q1' }, then: [say(LONG)] },
    { id: 'ask', when: { type: 'use', thing: 'hook' }, once: false, then: [{ do: 'ask', text: 'What do you hang here?', options: [{ text: 'Nothing.' }] }] },
    { id: 'slow', when: { type: 'use', thing: 'slow' }, once: false, then: [{ do: 'act', seconds: 20, lines: ['You begin.'], flag: 'slow' }] },
    { id: 'still', when: { type: 'use', thing: 'crate2' }, then: [{ do: 'card', title: 'The vault', lines: ['You stand and wait for it to start again.'], after: 2 }] },
  ] }],
};
(async () => {
  if (!process.env.PREVIEW_URL) { console.log('0 passed, 0 failed (no PREVIEW_URL: the page checks were not run)'); return; }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const relay = new Relay(), host = await open(browser, relay, 'host'), guest = await open(browser, relay, 'guest'), H = host.page, U = guest.page;
    await newGame(H, 'Host Tester'); await newGame(U, 'Guest Tester');
    for (const p of [H, U]) await p.evaluate(() => { window.heard = []; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) heard.push(n.textContent); }).observe(document.querySelector('#msgs'), { childList: true }); const _s = Audio_.sfx.song; window.sung = 0; Audio_.sfx.song = function () { sung++; return _s.apply(this, arguments); }; });
    await H.evaluate((p) => { const r = MODS.install(p); if (!r.ok) throw new Error(r.errors.join()); for (const id in G.maps) for (const e of G.maps[id].entities) if (e.kind === 'enemy') e.hidden = true; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 9999; G.tod = 0.45; }, PACK);
    const join = async () => {
      const code = await H.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
      await U.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, code);
      await U.waitForFunction(() => SYNC19.isGuest() && G.mapId === 'clearing', null, { timeout: 40000 }); await H.waitForFunction(() => SYNC19.isHost() && SYNC19.active(), null, { timeout: 15000 }); await H.waitForTimeout(1500);
    };
    const leave = async () => { await U.evaluate(() => SYNC19.leave()); await H.waitForFunction(() => !SYNC19.active(), null, { timeout: 15000 }); await U.evaluate(() => { try { NET19.leave(); } catch (e) { /* gone */ } }); await H.evaluate(() => { try { NET19.leave(); } catch (e) { /* gone */ } }); await H.waitForTimeout(800); };
    const go = () => H.evaluate(() => MODS.enter('two_of_us', 'vault'));

    await join(); let r = await go(); ok(!r.ok && /Both of you need the same file/.test(r.why), 'refused while the companion has not the pack: ' + r.why); ok(await H.evaluate(() => G.mapId) === 'clearing', 'and nobody has moved'); await leave();
    const other = JSON.parse(JSON.stringify(PACK)); other.maps[0].entities[2].look = 'Another crate.'; await U.evaluate((p) => { MODS.install(p); }, other);
    await join(); r = await go(); ok(!r.ok, 'refused with another version of it'); await leave(); await U.evaluate((p) => { MODS.install(p); }, PACK);
    await join(); r = await go(); ok(r.ok, 'with the same file, in: ' + (r.why || '')); await U.waitForFunction(() => G.mapId === 'mod:two_of_us:vault', null, { timeout: 30000 }); ok(true, 'and the companion comes too');

    const standing = p => p.evaluate(() => G.ents.filter(e => e.m227 && /^d1/.test(e.m227.id) && !e.hidden).map(e => e.m227.id).join());
    ok(await standing(H) === 'd1' && await standing(U) === 'd1', 'the same thing stands on both screens');
    const at = async (x, y) => { await H.evaluate(([x, y]) => { SYNC19.placeGuest(x, y, -Math.PI / 2); Engine.cam.x = 2.5; Engine.cam.y = 6.5; G.keys = {}; }, [x, y]); await U.waitForFunction(([x, y]) => Math.hypot(Engine.cam.x - x, Engine.cam.y - y) < 0.3, [x, y], { timeout: 15000 }); await U.evaluate(() => { Engine.cam.dir = -Math.PI / 2; Engine.cam.pitch = 0; heard.length = 0; }); await U.waitForTimeout(400); };
    await at(10.5, 4.6); await U.evaluate(() => interact()); await U.waitForFunction(() => heard.includes('Only a crate.'), null, { timeout: 8000 }); ok(!(await H.evaluate(() => heard.includes('Only a crate.'))), 'the guest looks, and is told; the host is not');
    await at(12.5, 6.6); await U.evaluate(() => interact()); await U.waitForFunction(() => heard.some(t => /for your companion to answer/.test(t)), null, { timeout: 8000 }); ok(await H.evaluate(() => G.state === 'play'), 'a question is the host\'s: nothing opens in his face');
    await at(6.5, 4.6); await U.evaluate(() => interact()); await H.waitForFunction(() => MODS.acting(), null, { timeout: 8000 }); await U.waitForFunction(() => document.getElementById('mods-act'), null, { timeout: 5000 }); ok(true, 'the guest\'s act runs on the host\'s page and is shown on the guest\'s');
    await H.evaluate(() => SYNC19.placeGuest(8.5, 6.5, 0)); await U.waitForFunction(() => heard.includes('You step back, and it goes on.'), null, { timeout: 8000 }); ok(await standing(H) === 'd1', 'the guest steps away: broken');
    await at(6.5, 4.6); await U.evaluate(() => interact()); await H.waitForFunction(() => G.flags['mod:two_of_us:f_q1'] === true, null, { timeout: 20000 }); await U.waitForFunction(() => G.ents.some(e => e.m227 && e.m227.id === 'd1q' && !e.hidden) && !G.ents.some(e => e.m227 && e.m227.id === 'd1' && !e.hidden), null, { timeout: 15000 });
    ok(await standing(H) === 'd1q', 'the guest quiets it, and both see it quiet');
    await U.waitForFunction(() => heard.some(t => /never any wind\.$/.test(t)), null, { timeout: 8000 }); const whole = await U.evaluate(() => heard.filter(t => /barrow|leaves|wind/.test(t)).join(' ')); ok(whole.replace(/\s+/g, ' ').trim() === LONG.trim(), 'a line of ' + LONG.length + ' letters reaches the guest whole');
    ok(await U.evaluate(() => !document.getElementById('mods-act')), 'and the guest\'s bar is gone');
    await U.evaluate(() => { sung = 0; heard.length = 0; }); await H.evaluate(() => { G.give('mod:two_of_us:bell'); sung = 0; G.player.hp -= 50; }); await H.waitForFunction(() => sung > 0, null, { timeout: 8000 }); await U.waitForFunction(() => sung > 0 && heard.includes('It speaks.'), null, { timeout: 8000 }); ok(true, 'the bell is heard by both');
    const parse = await H.evaluate(() => [['ok_one:1z', 1], ['<b>:1z', 0], ['ok_one:zzzzzzzzzz', 0], ['x'.repeat(900), 0], [{}, 0], [null, 0], ['__proto__:1', 0], ['constructor:1', 1]].map(([v, n]) => MODS.theirMods(v).size === n)); ok(parse.every(Boolean), 'what a guest says of its packs is read as names and numbers only');
    await at(8.5, 7.6); await U.evaluate(() => interact()); await U.waitForFunction(() => Audio_.stilled && MODS.still(), null, { timeout: 15000 }); ok(await H.evaluate(() => Audio_.stilled && MODS.still()), 'the guest does the last of it, and both pages go still'); await H.waitForFunction(() => G.state === 'event', null, { timeout: 20000 });
    await U.waitForFunction(() => heard.includes('You stand and wait for it to start again.'), null, { timeout: 8000 }); ok(await U.evaluate(() => Audio_.stilled), 'the card is told to the guest when it comes, in the same silence'); await H.evaluate(() => document.querySelector('#event-panel button').click()); await U.waitForFunction(() => !Audio_.stilled && !MODS.still(), null, { timeout: 15000 }); ok(await H.evaluate(() => !Audio_.stilled), 'and both have their sound again');
    // the host walks out while the guest is in the middle of an act; and the guest goes home in the middle of one: nothing of it stays
    const bob = () => U.evaluate(async () => { await new Promise(r => setTimeout(r, 900)); let b = []; const w = currentWeapon; currentWeapon = function () { b.push(Engine.cam.bob); return w.apply(this, arguments); }; try { drawHUD(); } finally { currentWeapon = w; } return [!!document.getElementById('mods-act'), Math.max(...b) > 60, G.mapId]; });
    const begin = async () => { await at(4.5, 4.6); await U.evaluate(() => interact()); await U.waitForFunction(() => document.getElementById('mods-act'), null, { timeout: 15000 }); await U.waitForTimeout(600); };
    await begin(); await H.evaluate(() => MODS.leave()); await U.waitForFunction(() => G.mapId === 'clearing', null, { timeout: 20000 }); const out = await bob(); ok(!out[0] && !out[1], 'the host walks out in the middle of it: no bar, and the hands are up ' + JSON.stringify(out));
    r = await go(); ok(r.ok, 'in again'); await U.waitForFunction(() => G.mapId === 'mod:two_of_us:vault', null, { timeout: 30000 }); await begin(); await U.evaluate(() => SYNC19.leave()); await U.waitForFunction(() => !SYNC19.isGuest(), null, { timeout: 15000 }); const home = await bob(); ok(!home[0] && !home[1], 'the guest goes home in the middle of one: nor there ' + JSON.stringify(home));
    await H.waitForFunction(() => !SYNC19.active(), null, { timeout: 15000 }); await U.evaluate(() => { try { NET19.leave(); } catch (e) { /* gone */ } }); await H.evaluate(() => { try { NET19.leave(); } catch (e) { /* gone */ } }); await H.waitForTimeout(800);
    // the host stands inside when a guest with another version of the file comes: it is told, and is not left in a place that is not the host's
    await U.evaluate((p) => { MODS.install(p); heard.length = 0; }, other); const code = await H.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host Tester' })).code);
    await U.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest Tester' }); }, code); await U.waitForFunction(() => heard.some(t => /Both of you need the same file/.test(t)) && !SYNC19.isGuest(), null, { timeout: 60000 }); ok(await U.evaluate(() => G.mapId.indexOf('mod:') !== 0), 'a guest with another version leaves a host who stands inside, and is told why');
    const errs = [...host.errors, ...guest.errors]; ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`${passed} passed, 0 failed`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
