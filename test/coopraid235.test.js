// test/coopraid235.test.js — Phase 235: the raid on the Malting with two players (js/raid235.js).
//   node test/coopraid235.test.js                         two games in node, the host's word carried by hand: the rules
//   PREVIEW_URL=http://127.0.0.1:3986 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/one-browser.sh timeout 600 node test/coopraid235.test.js
//                                                         and after them the same over the real link, in two pages
'use strict';
const fs = require('fs'), path = require('path');
const { game } = require('../tools/dev/world230.js');
const ROOT = process.env.RAID_ROOT || path.join(__dirname, '..'), KIT = fs.readFileSync(path.join(__dirname, 'raid235.page.js'), 'utf8');
let fails = 0, n = 0; const check = (c, l) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l); } };

function rules() {
  const H = game(ROOT, { cls: 0 }), Gu = game(ROOT, { cls: 1 }); for (const w of [H, Gu]) w.run(KIT);
  const J = (w, code) => JSON.parse(w.run('JSON.stringify((() => {' + code + '})())') || 'null');
  H.run(`var __g = { map: RAID235.map(), x: 9.8, y: 11.2 }, __in = true; SYNC19.isHost = () => __in; SYNC19.guestState = () => (__in ? __g : null); SYNC19.tellGuest = (t) => { __told.push(t); return true; }; var __told = []; PARTNER19.S = PARTNER19.S || {}; PARTNER19.S.pp = JSON.parse(JSON.stringify(G.player)); PARTNER19.S.earned = { xp: 0, kills: 0 }; PARTNER19.S.active = true; PARTNER19.S.down = false; PARTNER19.S.paused = false; 0`);
  Gu.run(`var __sent = []; SYNC19.sendAction = (a) => { __sent.push(a); return true; }; 0`);
  // the guest's page goes where the host's is, with the host's flags, and hears him fifteen times a second
  const follow = () => { const m = J(H, 'return [G.mapId, G.flags]'); if (J(Gu, 'return G.mapId') !== m[0] || !J(Gu, 'return !!SYNC19.isGuest()')) Gu.run(`SYNC19.isGuest = () => true; for (const k in G.flags) delete G.flags[k]; Object.assign(G.flags, ${JSON.stringify(m[1])}); if (!G.maps[RAID235.map()]) G.maps[RAID235.map()] = T.room(); loadMap('${m[0]}', { x: 9.8, y: 11.2, dir: 0 }); T.shut(); 0`); };
  const both = (secs) => { for (let t = 0; t < secs; t += 1 / 15) { H.run('T.step(1 / 15, 1 / 30); 0'); follow(); const w = J(H, 'return RAID235.told() || null'); if (w) { if (JSON.stringify(w).length > 2000) both.big = true; Gu.run(`RAID235.hear(${JSON.stringify(w)}); 0`); } Gu.run('T.step(1 / 15, 1 / 30); 0'); for (const a of J(Gu, 'const s = __sent; __sent = []; return s')) H.run(`{ const c = Engine.cam; __act(${JSON.stringify(a)}); } 0`); } };
  H.run('var __act = (a) => { if (a.a === "p.r235") RAID235.act("guest", String(a.v[0]), a.v[1]); }; 0');
  const see = (w) => J(w, 'const o = {}; for (const e of G.ents) if (e._r235 && !e.hidden && !/bolt|rope|press/.test(e._r235)) o[e._r235 + e.r235.i] = [e.r235.act, +e.x.toFixed(2), +e.y.toFixed(2)]; return o');
  const same = (d) => { const a = see(H), b = see(Gu), bad = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!a[k] || !b[k] || a[k][0] !== b[k][0] || Math.hypot(a[k][1] - b[k][1], a[k][2] - b[k][2]) > (d || 0.35)) bad.push([k, a[k], b[k]]); return bad; };

  H.run('T.fresh(); T.enter(); 0'); both(1);
  { const b = same(0.6); check(J(Gu, 'return RAID235.name()') === 'bolts' && !b.length, 'the guest comes on to the kiln floor and the same people are there, about the same work' + (b.length ? ': ' + JSON.stringify(b) : '')); }
  H.run('T.at(3, 14, 3, 15); 0'); Gu.run('RAID235.S; T.at(6.2, 11.6, 6.8, 10.95); interact(); 0'); H.run('__g.x = 6.2; __g.y = 11.6; 0'); both(3.6);
  check(J(H, 'return RAID235.S.bolts[0]'), 'the guest draws the first bolt');
  H.run('RAID235.go("tackle"); 0'); both(1); H.run('__g.x = 9.6; __g.y = 11; 0'); Gu.run('T.at(9.6, 11.2, 9.6, 10.5); interact(); 0'); const h0 = J(H, 'return RAID235.S.load.h'); both(2);
  const h1 = J(H, 'return RAID235.S.load.h'), gl = J(Gu, 'const e = G.ents.find((q) => q._r235 === "rope"); return [RAID235.held, e.label === RAID235.TX.lRopeMine, RAID235.S.load.h]');
  check(h1 - h0 > 0.45 && gl[0] && gl[1] && Math.abs(gl[2] - h1) < 0.2, 'takes the rope, and she goes up faster; his page says he has it (' + (h1 - h0).toFixed(2) + ' ft in two seconds)');
  H.run('T.at(10.2, 11.2, 10.4, 10.5); if (!RAID235.held) interact(); 0'); both(1); check(J(H, 'return RAID235.S.hold.host && RAID235.S.hold.guest && RAID235.S.load.hold.includes("you") && RAID235.S.load.hold.includes("guest")'), 'both may haul at once');
  // the partner gone, with the rope in his hands
  H.run('__in = false; 0'); H.run('T.step(1); 0'); check(J(H, 'return !RAID235.S.hold.guest && RAID235.S.hold.host && RAID235.stage() === 4'), 'the partner gone: his hands are off it, the host\'s are not, and it goes on');
  H.run('__in = true; 0'); Gu.run('RAID235.hear(null); 0'); both(0.5);
  // down, and off the rope
  H.run('T.use("rope"); if (!RAID235.held) interact(); RAID235.act("guest", "rope"); PARTNER19.S.paused = PARTNER19.S.down = true; T.step(0.2); 0'); check(J(H, 'return !RAID235.S.hold.guest'), 'the partner down: his hands are off it'); H.run('PARTNER19.S.paused = PARTNER19.S.down = false; 0');
  // the forty, a sleeve each, the same on both pages
  H.run('RAID235.go("forty"); 0'); both(24); let bad = same(0.6); check(!bad.length, 'the forty are in the same rows on both pages, each at the same work' + (bad.length ? ': ' + JSON.stringify(bad.slice(0, 3)) : ''));
  const q = J(H, 'const e = T.ent("hollow", 20); T.at(3, 15, 0, 15); __g.x = e.x; __g.y = e.y + 0.8; return [e.x, e.y]'); Gu.run(`T.at(${q[0]}, ${q[1] + 0.8}, ${q[0]}, ${q[1]}); const e = T.ent("hollow", 20); __sent.push({ a: 'p.r235', v: ['sleeve', 20] }); 0`); both(0.4); H.run('__g.x = 11; __g.y = 14.5; 0'); both(2.5);
  const l = J(Gu, 'const e = T.ent("hollow", 20); return [e.r235.act, e.x, e.y, e.label === RAID235.TX.lSleeveMine]'); check(l[0] === 'led' && Math.hypot(l[1] - 11, l[2] - 14.5) < 1.2 && l[3], 'the guest leads one off by the sleeve, and both see it');
  H.run('__in = false; 0'); H.run('T.step(0.5); 0'); check(J(H, 'return !Object.values(RAID235.led).some((e) => e.by === "guest")'), 'the guest gone: she walks back'); H.run('__in = true; 0'); Gu.run('SYNC19.isGuest = () => false; T.step(0.2); 0');
  check(J(Gu, 'return RAID235.act("guest", "rope"), !RAID235.S.hold.guest'), 'his own page, his own game again: nothing of the raid is held');
  // to the end
  follow(); let c = []; H.run('while (RAID235.S.k !== "count" && T.t < 400) T.step(0.1); 0'); both(0.3); for (let i = 0; i < 60; i++) { both(1 / 15); const g = J(Gu, 'return [RAID235.S.count, RAID235.name()]'); if (g[1] === 'second' && g[0] && c[c.length - 1] !== g[0]) c.push(g[0]); }
  check(c.join() === '1,2,3,4', 'the guest sees the four counts (' + c.join() + ')'); both(3); bad = same(0.8).filter((b) => !/hollow/.test(b[0])); check(!bad.length && J(Gu, 'return RAID235.name()') === 'rope', 'and the one in the rope hangs on both pages' + (bad.length ? ': ' + JSON.stringify(bad.slice(0, 3)) : ''));
  H.run('T.play({ help: true, max: 900 }); 0'); follow(); both(0.5);
  const e = J(Gu, 'return [G.mapId, RAID235.name(), G.maps[RAID235.map()].entities.filter((q) => q._r235).length]'); check(e[0] === 'p61_yard' && e[1] === 'yard' && !e[2], 'the host goes out by the freight door and the guest with him: nobody is left behind it');
  const say = J(H, 'return __told.filter((t) => t.length > 200).length + Object.values(RAID235.LINES).filter((t) => t.length > 200).length'); check(!say && !both.big, 'every line and every word of it is short enough to go over');
  const junk = J(Gu, 'SYNC19.isGuest = () => true; const s = RAID235.stage(); for (const v of [null, 5, "x", {}, { s: 44, l: [] }, { s: 3, l: "a" }, { s: 3, i: 0, t: NaN, h: 0, a: 0, r: 0, b: 0, w: 0, p: 0, f: 0, l: [] }]) RAID235.hear(v); return RAID235.stage() === s'); check(junk, 'what is not the host\'s word is not heard');
  const w = [...H.warns, ...Gu.warns].filter((q) => /raid235/.test(q)); check(!w.length, 'nothing went wrong on either page' + (w.length ? ': ' + w.slice(0, 2).join(' || ') : ''));
}

// ================================================================ over the real link (as test/coopscenes229.test.js: sync19's own transport hook, the frames relayed here)
async function pages() {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), URL_ = process.env.PREVIEW_URL + '/?nosw=1';
  const RELAY = fs.readFileSync(path.join(__dirname, 'coopscenes229.test.js'), 'utf8').match(/const RELAY = `([\s\S]*?)`;\n/)[1], P = {};
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), errors = [];
  try {
    for (const name of ['host', 'guest']) {
      const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true }); await ctx.addInitScript(RELAY); const page = await ctx.newPage(); P[name] = page;
      page.on('pageerror', (e) => errors.push(name + ': ' + e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /sync19|raid235/i.test(m.text())) errors.push(name + ': ' + m.text()); });
      await page.exposeBinding('__p19send', (src, s) => { const o = P[name === 'host' ? 'guest' : 'host']; if (o) o.evaluate((m) => window.__p19deliver && window.__p19deliver(m), s).catch(() => {}); });
      await page.goto(URL_); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on') && G.state === 'title', null, { timeout: 120000 });
      await page.evaluate(() => { NET19.configure({ heartbeatMs: 300, lostMs: 4000, reconnectMs: 400, giveUpMs: 60000, joinTimeoutMs: 30000, iceServers: [] }); CREATE.name = 'Tester'; CREATE.face = 1; CREATE.cls = 0; CREATE.bio = []; CREATE.attrs = Object.assign({}, CLASSES[0].attrs); startGame(); document.getElementById('btn-intro-skip').onclick({ stopPropagation() {} }); });
      await page.addScriptTag({ content: KIT });
    }
    const { host, guest } = P, until = (pg, f, ms) => pg.waitForFunction(f, null, { timeout: ms || 60000 });
    await host.evaluate(() => { T.fresh(); G.player.hp = G.player.hpMax = 9999; T.enter(); });
    const code = await host.evaluate(async () => (await NET19.host({ transport: __relayT(), name: 'Host' })).code); await guest.evaluate(async (c) => { await NET19.join(c, { transport: __relayT(), name: 'Guest' }); }, code);
    await until(guest, () => SYNC19.isGuest() && G.mapId === RAID235.map() && RAID235.name() === 'bolts' && !!T.ent('kaelen')); check(true, 'over the link: the guest is on the kiln floor with them');
    check(await guest.evaluate(() => G.ents.filter((e) => /kaelen|tobiah/.test(e.sprite) && !e.hidden && !e.companion).length === 2), 'and there is one Kaelen and one Tobiah on his page, not two');
    await host.evaluate(() => { RAID235.go('tackle'); }); await until(guest, () => RAID235.name() === 'tackle');
    await host.evaluate(() => SYNC19.placeGuest(9.6, 11.3, -Math.PI / 2)); await guest.waitForTimeout(800); await guest.evaluate(() => { Engine.cam.dir = -Math.PI / 2; interact(); });
    await until(host, () => RAID235.S.hold.guest, 15000); await until(guest, () => RAID235.held, 15000); check(true, 'he takes the rope, and the host\'s game has it');
    await host.evaluate(() => { RAID235.go('forty'); RAID235.S.ft = 40; }); await until(guest, () => G.ents.filter((e) => /^(hollow|small|oldman)$/.test(e._r235) && !e.hidden).length === 40); check(true, 'the forty are on his page');
    if (process.env.SHOTS) for (const k of ['host', 'guest']) await P[k].screenshot({ path: path.join(process.env.SHOTS, 'coop-' + k + '.png') });
    await guest.evaluate(() => SYNC19.leave()); await until(host, () => !RAID235.S.hold.guest && !SYNC19.active(), 20000); check(await guest.evaluate(() => !SYNC19.isGuest() && G.mapId !== RAID235.map()), 'he leaves: his hands are off it, and he is back in his own game');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } finally { await browser.close(); }
}
(async () => {
  if (!process.env.PAGES_ONLY) rules();
  if (process.env.PREVIEW_URL) try { await pages(); } catch (e) { check(false, 'over the link: ' + String(e && e.stack || e).slice(0, 400)); }
  console.log(`${n - fails} passed, ${fails} failed`); if (fails) process.exitCode = 1;
})();
