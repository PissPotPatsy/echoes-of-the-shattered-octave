// PREVIEW_URL=http://127.0.0.1:3965 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/door228.test.js
// Phase 228: the shut vault's own door, in Oakhaven's burying ground (js/door228.js). Where it stands and that nothing is under it; found, shut,
// asked about, open; the pack that comes by itself (none, switched off, older, no network, no room, taken out); up again at the door; a save
// inside; Orrin in one place at every hour and through the Gazette's business; hardcore; after Oakhaven; the switch off. DOOR228_ONLY=node stops before the browser.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let passed = 0; const ok = (c, t) => { assert.ok(c, t); passed++; console.log('PASS ' + t); }, same = (a, b, t) => { assert.deepEqual(a, b, t); passed++; console.log('PASS ' + t); };
const src = read('js/door228.js'), PACK = read('mods/cymatic/under_oakhaven.json');
execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/door228.js')]);
ok(!/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'no chance in it');
ok(/^  const DOOR = true;/m.test(src), 'one word shuts it again');
{ const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1]); ok(T.length >= 8 && T.every((t) => !/[\u2014\u2013!]/.test(t)), 'its words: ' + T.length + ', no dashes, nobody shouts'); }
{ const L = require(path.join(ROOT, 'tools/pwa/precache.js')).buildLists(); ok(L.core.includes('mods/cymatic/under_oakhaven.json'), 'the pack is among the files the game keeps for playing offline'); ok(!L.core.some((f) => /under_(cinderhold|sandglass)/.test(f)), 'and the other two are not'); }
same(require(path.join(ROOT, 'tools/pwa/precache.js')).stageExtra().filter((f) => /^mods/.test(f)).length, 3, 'and the published site carries all three');
if (process.env.DOOR228_ONLY === 'node') { console.log(passed + ' passed, 0 failed'); process.exit(0); }

const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3965') + '/?nosw=1';
async function begin(ctx, errors, before) {
  const page = await ctx.newPage(); page.setDefaultTimeout(180000);
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /door228|mods|graves194|air227/.test(m.text())) errors.push(m.text()); });
  if (before) await before(page);
  await page.goto(URL_); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title');
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.heard = []; const _m = msg; msg = function (t) { heard.push(String(t)); return _m.apply(this, arguments); };
    const V = 'mod:under_oakhaven:unbound';
    window.T = {
      V, run(s) { for (let i = 0; i < Math.round(s / 0.05); i++) { const c = Engine.cam, k = [c.x, c.y, c.dir]; G.keys = {}; G.player.hp = G.player.hpMax; if (G.state === 'play') update(0.05); [c.x, c.y, c.dir] = k; } },
      go(id, x, y, dir) { try { closeModal(); hide('#event'); } catch (e) { /* none */ } G.state = 'paused'; loadMap(id, x === undefined ? undefined : { x, y, dir: dir || 0 }); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; T.run(0.6); },
      door: () => (G.map ? G.map.entities.filter((e) => e && e.use === 'door228' && !e.hidden && !e.dead) : []),
      at(h, day) { G.day = day || 1; G.tod = h / 24; T.go('oakhaven', DOOR228.FRONT.x - 0.2, DOOR228.FRONT.y, 0); G.tod = h / 24; },
      press() { heard.length = 0; const e = T.door()[0]; Engine.cam.x = DOOR228.FRONT.x; Engine.cam.y = DOOR228.FRONT.y; Engine.cam.dir = 0; useDeco(e); },
      wait: (f, ms) => new Promise((res) => { const t0 = Date.now(), k = () => { if (f()) return res(true); if (Date.now() - t0 > (ms || 6000)) return res(false); if (G.state === 'play') { const c = Engine.cam, q = [c.x, c.y, c.dir]; update(0.05); [c.x, c.y, c.dir] = q; } setTimeout(k, 30); }; k(); }),
      in: () => G.mapId === V, spot: () => [G.mapId, +Engine.cam.x.toFixed(2), +Engine.cam.y.toFixed(2)],
      clean() { if (G.mapId.indexOf('mod:') === 0) MODS.leave(); for (const k of Object.keys(G.flags)) if (/^mod:|^door228/.test(k)) delete G.flags[k]; for (const m of MODS.list()) MODS.remove(m.id); },
      ask(id, map, tone) { DLG.tone = tone || 'normal'; const e = G.map.entities.find((q) => q && q.kind === 'npc' && q.id === id && !q.hidden); if (!e) return 'nobody'; talk(e); renderDialogue('tell'); const b = [...document.querySelectorAll('[data-topic]')].find((q) => q.textContent === DOOR228.TX.subject); if (!b) { closeModal(); G.state = 'play'; return 'no subject'; } b.click(); const t = DLG.log[DLG.log.length - 1].t; closeModal(); G.state = 'play'; return t; },
    };
  });
  return page;
}

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), page = await begin(ctx, errors), ev = (f, a) => page.evaluate(f, a);

    // ---------------------------------------------------------------- where it stands
    const w = await ev(() => {
      T.clean(); T.at(10); const m = G.map, D = DOOR228, e = T.door()[0], o = { n: T.door().length }; if (!e) return o;
      const Y = GRAVES177.YARD; o.yard = e.x > Y.x0 && e.x < Y.x1 && e.y > Y.y0 && e.y < Y.y1; o.free = !m.get(e.x | 0, e.y | 0) && !m.get(D.FRONT.x | 0, D.FRONT.y | 0);
      const f = m.floorTextures[m.floorCells[(e.y | 0) * m.w + (e.x | 0)]] || m.floor; o.path = /track|salt|cobble|water/.test(f);
      const R = D.BANK; o.near = m.entities.filter((q) => q && q !== e && !q.hidden && (q.solid || q.kind === 'npc' || q.kind === 'item' || q._p177 || q._g194) && q.x > R.x0 - 0.35 && q.x < R.x1 + 0.35 && q.y > R.y0 - 0.35 && q.y < R.y1 + 0.35).map((q) => q.sprite);
      o.graves = GRAVES194.footprint().concat(GRAVES177.SPECS.map((s) => ({ k: 's' + s.i, x: s.x, y: s.y, r: 0.3 }))).filter((p) => p.x > R.x0 - 0.3 && p.y > R.y0 - 0.3 && p.y < R.y1 + 0.3).map((p) => p.k);
      let near = 9; for (let h = 5; h < 23; h += 0.05) { const s = GRAVES194.sextonAt(h); if (s) near = Math.min(near, Math.hypot(s.x - e.x, s.y - e.y)); } o.sexton = near;
      o.folk = LIFE60_OAK.ROSTER.filter((r) => r.day.some((d) => [d.at, d.to2].some((p) => p && Math.hypot(p[0] - e.x, p[1] - e.y) < 3))).length;
      o.saved = /door228|p228_/.test(JSON.stringify(snapshotGame().maps.oakhaven)); o.solid = e.solid; o.label = e.label; { const K = 5, W = m.w * K, free = (x, y) => !m.isBlocked(x | 0, y | 0) && !m.entities.some((q) => q && q.solid && !q.hidden && !q.dead && q !== e && Math.hypot(q.x - x, q.y - y) < (q.radius || 0.3) + 0.25), s0 = Math.round(57.5 * K) * W + Math.round(59.5 * K), seen = new Set([s0]), q = [s0]; for (let k = 0; k < q.length; k++) { const i = q[k] % W, j = (q[k] - i) / W; if (Math.hypot(i / K - D.FRONT.x, j / K - D.FRONT.y) < 0.2) { o.hall = true; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b) * W + i + a; if (!seen.has(n) && (i + a) / K > 58 && free((i + a) / K, (j + b) / K)) { seen.add(n); q.push(n); } } } }
      const count = () => { let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); }; try { G.state = 'paused'; loadMap('tavern'); loadMap('oakhaven'); G.state = 'play'; } finally { Math.random = R0; } return n; }; count(); o.dice = count() - count();
      return o;
    });
    same([w.n, w.yard, w.free, w.path], [1, true, true, false], 'one door, in the burying ground, on open grass and on no path');
    same([w.near, w.graves], [[], []], 'nothing stands where it stands, and nobody lies there'); ok(w.sexton > 1.5 && w.folk === 0, 'nobody walks there; the sexton comes no nearer than ' + w.sexton.toFixed(1) + ' cells');
    ok(!w.saved, 'it is never saved'); ok(w.hall, 'and there is a way to it on foot from the gate of the ground'); same(w.dice, 0, 'no draw of the game\'s chance');

    // ---------------------------------------------------------------- found, shut, asked, open
    const f = await ev(async () => {
      const o = {}, X = DOOR228.TX; T.clean(); heard.length = 0; T.go('oakhaven', 60.6, 57.5, 0); T.run(1); o.far = [heard.includes(X.felt), DOOR228.humming()];
      T.go('oakhaven', 63.5, 57.0, 0); T.run(1); o.mid = [heard.includes(X.felt), DOOR228.humming()];
      G.tod = 20 / 24; T.go('chapel'); o.before = T.ask('p16h_orrin');
      heard.length = 0; T.at(20); T.run(1); o.felt = heard.filter((t) => t === X.felt).length; T.at(20); T.run(1); o.once = heard.filter((t) => t === X.felt).length; o.flag = G.flags.door228_seen === true;
      T.press(); T.run(1); o.shut = heard.slice(); o.still = G.mapId; o.pic = T.door()[0].sprite; o.lib0 = MODS.list().length;
      T.at(23.7); T.press(); o.night = heard[0]; return o;
    });
    same([f.far, f.mid], [[false, false], [false, true]], 'from the gate, nothing; nearer, it is heard and not yet felt'); same(f.before, 'no subject', 'Orrin has nothing to say of a door you have not found');
    same([f.felt, f.once, f.flag], [1, 1, true], 'close by you feel it in your boots, and are told once'); ok(f.shut.length === 1 && /pulled it to/.test(f.shut[0]) && /salt/.test(f.shut[0]) && /hums/.test(f.shut[0]), 'pressed, it is shut, and hums: ' + f.shut[0]);
    same([f.still, f.lib0], ['oakhaven', 0], 'nothing has moved, and nothing was fetched'); ok(f.night === f.shut[0], 'at midnight the same');
    const who = await ev(() => {
      const o = {}, X = DOOR228.TX, back = () => { delete G.flags.door228_told; };
      T.at(10); o.graves = T.ask('p194_sexton'); o.told = G.flags.door228_told === true; o.open = T.door()[0].sprite !== undefined && DOOR228.open(); back();
      T.at(6.5); o.paths = T.ask('p29_sexton'); back();
      G.tod = 20 / 24; T.go('chapel'); o.chapel = T.ask('p16h_orrin'); back(); o.rude = 0; for (let i = 0; i < 40; i++) { const a = T.ask('p16h_orrin', 0, 'blunt'); const said = a.indexOf(X.answer) === 0; if (said !== (G.flags.door228_told === true)) o.rude++; back(); }
      G.flags.p16h_l_q = 1; G.flags.p16h_l_br = true; T.go('chapel'); o.asleep = T.ask('p16h_orrin'); delete G.flags.p16h_l_br; delete G.flags.p16h_l_q; back();
      T.at(10); T.ask('p194_sexton'); T.run(0.6); o.pic = T.door()[0].sprite; o.n = T.door().length; return o;
    });
    ok(who.graves === who.paths && who.chapel === who.graves && who.told && who.open, 'by the graves, on the paths and in the chapel he says the same, and it is open: ' + who.graves);
    same(who.rude, 0, 'if he will not answer your tone, it is not open'); ok(who.asleep !== who.graves && who.asleep.endsWith(who.graves), 'feigning sleep for the Gazette he answers all the same'); ok(who.pic !== f.pic && who.n === 1, 'it stands a hand open');

    // ---------------------------------------------------------------- down, with nothing installed; Orrin; up again
    const d = await ev(async () => {
      const o = {}; T.at(10); const e0 = G.map.entities.find((q) => q && q.id === 'p194_sexton'); o.above = !!e0; T.press(); o.went = await T.wait(T.in); o.said = heard.slice(); o.list = MODS.list().map((m) => [m.id, m.on, m.version]); o.box = G.openPanel; o.start = [Engine.cam.x, Engine.cam.y];
      o.where = GRAVES194.orrinAt(10); o.below = G.ents.filter((e) => e.kind === 'npc' && /orrin|sexton/i.test(e.id) && !e.hidden).length; o.oak = G.maps.oakhaven.entities.filter((e) => e && e.id === 'p194_sexton').length;
      for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true; T.run(0.5); heard.length = 0; const x = G.map.cells.findIndex((c) => c && c.portal && c.portal.modExit); transfer(G.map.cells[x].portal); o.up = T.spot(); o.dir = Engine.cam.dir; o.upsaid = heard.slice(); T.run(1); o.again = T.door().length;
      T.press(); o.quick = T.in(); MODS.leave(); return o;
    });
    ok(d.above && d.went, 'and down you go, though nothing was ever added'); same(d.list, [['under_oakhaven', true, '2.0.0']], 'the pack is there, as if you had added it'); ok(!d.box, 'without the box');
    same([d.where, d.below], ['below', 1], 'Orrin is at the foot of the stair, and his day says so'); same(d.up, ['oakhaven', ...(await ev(() => [DOOR228.FRONT.x, DOOR228.FRONT.y]))], 'you come up at the door'); ok(Math.cos(d.dir) < -0.9 && d.upsaid.some((t) => /among the graves/.test(t)), 'with your back to it'); ok(d.again === 1 && d.quick, 'and may go down again at once');

    // ---------------------------------------------------------------- the pack: off, older, no network, no room, taken out
    const older = JSON.parse(PACK); older.version = '1.9.0'; older.maps.find((m) => m.id === 'unbound').name = 'An older vault'; const oldText = JSON.stringify(older);
    const p1 = await ev(async (old) => {
      const o = {}; T.at(21); MODS.setEnabled('under_oakhaven', false); T.press(); o.off = await T.wait(T.in) && MODS.list()[0].on; MODS.leave();
      MODS.remove('under_oakhaven'); T.at(21); o.gone = MODS.list().length; T.press(); o.back = await T.wait(T.in); MODS.leave();
      MODS.remove('under_oakhaven'); MODS.install(old); T.at(21); T.press(); o.old = await T.wait(T.in) && [G.map.name, MODS.list()[0].version]; MODS.leave(); T.at(21); return o;
    }, oldText);
    same([p1.off, p1.gone, p1.back, p1.old], [true, 0, true, ['The shut vault', '2.0.0']], 'switched off, it is switched on; taken out, it is put back; an older one is made new');
    await page.route(/under_oakhaven\.json/, (r) => r.abort());
    const p2 = await ev(async (old) => {
      const o = {}, X = DOOR228.TX; MODS.remove('under_oakhaven'); T.at(21); T.press(); await T.wait(() => heard.some((t) => t === X.net)); o.net = heard.slice(-1)[0]; o.map = G.mapId; o.lib = MODS.list().length;
      MODS.install(old); T.at(21); T.press(); o.old = await T.wait(T.in) && G.map.name; MODS.leave(); MODS.remove('under_oakhaven'); return o;
    }, oldText);
    ok(/online/.test(p2.net) && p2.map === 'oakhaven' && p2.lib === 0, 'no network and never had: ' + p2.net); same(p2.old, 'An older vault', 'an older one does, when the new one cannot come');
    await page.unroute(/under_oakhaven\.json/);
    const p3 = await ev(async () => {
      const o = {}, X = DOOR228.TX, _s = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (k === MODS.KEY) throw new Error('QuotaExceededError'); return _s.apply(this, arguments); };
      T.at(21); T.press(); await T.wait(() => heard.some((t) => t === X.full)); o.full = heard.slice(-1)[0]; o.map = G.mapId; o.lib = MODS.list().length; Storage.prototype.setItem = _s;
      const tiny = (i) => ({ schemaVersion: 1, id: 'tiny_' + i, version: '1.0.0', name: 'Tiny', author: 'x', maps: [{ id: 'a', name: 'A', w: 8, h: 8, walls: ['t_stone'], rows: ['11111111', '1S.....1', '1......1', '1......1', '1......1', '1......1', '1.....X1', '11111111'] }] });
      for (let i = 0; i < MODS.LIM.mods; i++) { const r = MODS.install(tiny(i)); if (!r.ok) o.bad = r.errors; } o.many = MODS.list().length; T.at(21); T.press(); await T.wait(() => heard.some((t) => t === X.full)); o.full2 = heard.slice(-1)[0]; o.kept = MODS.list().length;
      T.clean(); G.flags.door228_seen = G.flags.door228_told = true; T.at(21); T.press(); o.after = await T.wait(T.in); MODS.leave();
      // two presses are one; and a step away while it comes is a change of mind
      MODS.remove('under_oakhaven'); T.at(21); T.press(); T.press(); Engine.cam.x = 61; await new Promise((r) => setTimeout(r, 900)); Engine.cam.x = 61; T.run(0.5); o.away = G.mapId; return o;
    });
    ok(/room/.test(p3.full) && p3.map === 'oakhaven' && p3.lib === 0, 'no room in the browser: ' + p3.full + ' Nothing is half kept'); same([p3.bad, p3.many, p3.full2 === p3.full, p3.kept, p3.after], [undefined, 12, true, 12, true], 'nor in a full list; and with room again, in'); same(p3.away, 'oakhaven', 'walk off while it comes, and you are not taken');

    // ---------------------------------------------------------------- the hum stops with the nine; the list; a save
    const h = await ev(async () => {
      const o = {}, K = (f) => 'mod:under_oakhaven:f_' + f; T.clean(); await MODS.addOurs('under_oakhaven');
      G.flags[K('u_met')] = true; T.at(21); o.known = DOOR228.open(); T.press(); o.straight = T.in(); MODS.leave(); T.go('chapel'); o.sub = T.ask('p16h_orrin');
      T.at(21); T.run(0.3); o.hum = DOOR228.humming(); G.flags[K('u_nine')] = true; T.run(0.3); o.quiet = DOOR228.humming(); T.press(); o.quietIn = T.in(); MODS.leave();
      delete G.flags[K('u_nine')]; T.at(21); T.run(0.3); T.go('tavern'); o.left = AIR227.S.on;
      // by the list: from the street and from a room of the town, up at the door; from outside the Hedge, back where he stood
      T.go('oakhaven', 30.5, 20.5, 0); MODS.enter('under_oakhaven', 'unbound'); MODS.leave(); o.street = T.spot(); T.go('tavern'); MODS.enter('under_oakhaven', 'unbound'); MODS.leave(); o.room = T.spot();
      T.go('clearing', 14.5, 23.5, 0); MODS.enter('under_oakhaven', 'unbound'); MODS.leave(); o.out = T.spot(); T.go('oakhaven', 30.5, 20.5, 0); MODS.enter('under_oakhaven', 'drains'); MODS.leave(); o.drains = T.spot(); return o;
    });
    same([h.known, h.straight, h.sub], [true, true, 'no subject'], 'whoever has met him below finds it open, and he has no more to say of it above'); same([h.hum, h.quiet, h.quietIn, h.left], [true, false, true, false], 'it hums until the nine are quiet, and the way stays open; gone from the street, nothing sounds');
    const F = await ev(() => ['oakhaven', DOOR228.FRONT.x, DOOR228.FRONT.y]); same([h.street, h.room, h.out[0], h.drains], [F, F, 'clearing', ['oakhaven', 30.5, 20.5]], 'by the list, you come up at the door too; from outside the Hedge you go back outside; the drains are as they were');
    const s = await ev(async () => {
      const o = {}; T.at(21); T.press(); await T.wait(T.in); G.flags['mod:under_oakhaven:f_q1'] = true; Engine.cam.x = 20.5; Engine.cam.y = 19.5; const d = JSON.stringify(snapshotGame()); MODS.leave(); T.go('tavern');
      restoreGame(JSON.parse(d)); o.inside = T.spot(); o.where = GRAVES194.orrinAt(21); MODS.leave(); o.up = T.spot(); MODS.remove('under_oakhaven');
      restoreGame(JSON.parse(d)); o.gone = T.spot(); o.kept = G.flags['mod:under_oakhaven:f_q1'] === true; T.run(0.6); T.press(); o.back = await T.wait(T.in); o.quiet = !!G.ents.find((e) => e.m227 && e.m227.id === 'd1q' && !e.hidden); MODS.leave(); return o;
    });
    same([s.inside, s.where, s.up], [['mod:under_oakhaven:unbound', 20.5, 19.5], 'below', F], 'a save inside opens inside, and the way up is the door'); same([s.gone, s.kept, s.back, s.quiet], [F, true, true, true], 'with the pack gone you wake at the door; it puts the place back, and Martha Cobbold is still quiet');

    // ---------------------------------------------------------------- where it may sound: in play, and under a panel as the game's own air does; nowhere else
    const so = await ev(() => {
      const o = {}; T.clean(); for (const st of ['title', 'create', 'intro', 'dead', 'ending', 'panel', 'dialogue', 'paused']) { T.at(21); T.run(0.3); const was = DOOR228.humming(); G.state = st; update(0.05); update(0.05); o[st] = [was, DOOR228.humming(), AIR227.S.on].join(); G.state = 'play'; T.run(0.2); if (!DOOR228.humming()) o[st] += ' lost'; }
      T.at(21); T.run(0.3); G.state = 'panel'; G.openPanel = 'loadtitle'; update(0.05); o.loadtitle = DOOR228.humming(); G.openPanel = null; G.state = 'play'; T.run(0.2); o.voices = AIR227.voices().map((v) => v.hz.join('+')); return o;
    });
    same(['title', 'create', 'intro', 'dead', 'ending'].map((k) => so[k]), Array(5).fill('true,false,false'), 'it stops with the title, the making of a character, the intro, a death and the ending, and comes back with play'); same([so.panel, so.dialogue, so.paused, so.loadtitle], [...Array(3).fill('true,true,true'), false], 'and goes on under a panel or a talk, but not where a game is loaded from the title');
    same(so.voices, ['73+98', '147+220'], 'two of the nine, and the first of them again higher, for a speaker that has no low notes');

    // ---------------------------------------------------------------- Orrin, every hour, before and after; the Gazette; hardcore; the town in danger; the end of Oakhaven
    const or = await ev(() => {
      const o = {}, IDS = ['orrin', 'p16h_orrin', 'p29_sexton', 'p194_sexton'], count = () => G.map.entities.filter((e) => e && e.kind === 'npc' && IDS.includes(e.id) && !e.hidden).length, day = () => { const out = []; for (let h = 0.25; h < 24; h += 1) { let n = 0; for (const m of ['chapel', 'oakhaven']) { G.day = 1; G.tod = h / 24; T.go(m); G.tod = h / 24; T.run(0.3); n += count(); } out.push(n); } return out.join(''); };
      T.clean(); o.a = day(); G.flags.door228_seen = true; o.b = day(); G.flags.door228_told = true; G.flags['mod:under_oakhaven:f_u_met'] = true; o.c = day(); G.flags.p16h_l_q = 1; o.gaz = day(); T.go('chapel'); const e = G.map.entities.find((q) => q && q.id === 'p16h_orrin'); talk(e); o.pay = DLG.choices && DLG.choices.length; closeModal(); G.state = 'play'; delete G.flags.p16h_l_q; return o;
    });
    ok(or.a === or.b && or.b === or.c && /^[01]+$/.test(or.a), 'above, his day is what it was, one man at most at any hour: ' + or.a); ok(/^1+$/.test(or.gaz) && or.pay === 2, 'while the Gazette needs him he is by the west door at every hour, and his bargain is there');
    const x = await ev(async () => {
      const o = {}; T.clean(); G.flags.door228_seen = G.flags.door228_told = true; const bad = JSON.parse(JSON.stringify(await (await fetch('mods/cymatic/under_oakhaven.json')).json())); bad.maps[0].name = 'Altered'; if (bad.maps[1]) bad.maps[1].name = 'Altered'; MODS.install(bad); G.player.hardcore = true; T.at(21); T.press(); o.hard = await T.wait(T.in) && G.map.name; MODS.leave(); T.at(21); o.list = MODS.enter('under_oakhaven', 'unbound').ok; G.player.hardcore = false;
      G.escapeTimer = 50; G.mapId = 'oakhaven'; T.press(); o.danger = [G.mapId, heard.slice(-1)[0]]; G.escapeTimer = 0;
      const mesh = (m) => { const B = { v: new Float32Array(1 << 20), nv: 0, ni: 0, vert() { return this.nv++; }, tri() { this.ni += 3; }, quad() { this.ni += 6; } }; return DOOR228.meshExt(m, { B, tex: () => 0, MAT: Engine.MAT, ZK: 0.61875 }); };
      o.mesh = [mesh(G.maps.oakhaven) > 100, mesh(G.maps.tavern)];
      GFX.graves177 = false; GFX.changed(); T.at(21); o.noyard = T.door().length; GFX.graves177 = true; GFX.changed();
      G.flags.greening = true; const keep = G.maps.oakhaven; G.maps.oakhaven = buildOakhaven(true); T.at(12, 8); T.run(0.5); o.green = [T.door().length, DOOR228.humming(), mesh(G.maps.oakhaven), DOOR228.open()]; G.flags.greening = false; G.maps.oakhaven = keep; return o;
    });
    same([x.hard, x.list], ['The shut vault', false], 'a hardcore run may use the door, and gets our own copy; the list stays shut to it'); ok(x.danger[0] === 'oakhaven' && /danger/.test(x.danger[1]), 'not while the town is in danger');
    same([x.mesh, x.noyard, x.green], [[true, 0], 1, [0, false, 0, false]], 'it stands in the 3D town and nowhere else, whatever the pictures are set to; after Oakhaven there is no door and no hum');
    await page.close();

    // ---------------------------------------------------------------- the switch
    const off = await begin(await browser.newContext({ viewport: { width: 1280, height: 800 } }), errors, (p) => p.route(/js\/door228\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: src.replace('const DOOR = true;', 'const DOOR = false;') })));
    const z = await off.evaluate(async () => { T.at(10); T.run(1); const o = { doors: T.door().length, hum: DOOR228.humming(), sub: T.ask('p194_sexton') }; await MODS.addOurs('under_oakhaven'); T.go('oakhaven', 30.5, 20.5, 0); o.in = MODS.enter('under_oakhaven', 'unbound').ok; MODS.leave(); o.up = T.spot(); return o; });
    same(z, { doors: 0, hum: false, sub: 'no subject', in: true, up: ['oakhaven', 30.5, 20.5] }, 'with DOOR false there is no door, and the list is as it was');
    same(errors, [], 'no page errors'); console.log(passed + ' passed, 0 failed');
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
