// test/tells230.test.js — Phase 230, C: the warning before every blow (js/tells230.js), and the times it promises.
//   PREVIEW_URL=http://127.0.0.1:3983 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/tells230.test.js
//   WORLD230=<the folder of game.js> node test/tells230.test.js     the same rules without a browser (no sound, no picture)
// Seams: TELLS230.tell(e), answers(), gather(), edges(), words(); the foes' own fights; the player's health; the captions' box. Never starts a server.
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 900)); } };
const newGame = async (page) => {
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Warned'); await hit('#c-next'); await page.locator('.classlist button').nth(2).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');   // (the Corsair: no glass arm to frighten hounds)
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
};
(async () => {
  let browser = null, page = null, Q; const errors = [], node = process.env.WORLD230;
  if (node) { const w = require(path.join(node, 'game.js')).game(ROOT, { cls: 2 }); Q = async (fn, arg) => { const r = w.run('(() => { const r = (' + fn + ')(' + JSON.stringify(arg === undefined ? null : arg) + '); return r === undefined ? "null" : JSON.stringify(r); })()'); return JSON.parse(r); }; } else {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'); browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
    page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /tells230|office221|machines222|drowned225|quiet224|strike200/.test(m.text())) errors.push(m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3901') + '/index.html?nosw=1'); await newGame(page); Q = (fn, arg) => page.evaluate(fn, arg);
  }
  try {
    await Q(() => {
      window.requestAnimationFrame = () => 0; GFX.illustratedScreens = false; UPG.tutorial = false; UPG._ambT = 1e9;
      window.__rc = 0; window.__sd = (n) => { let s = ((Math.imul(n, 2654435761) >>> 0) % 2147483646) + 1; Math.random = () => { window.__rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
      // the clearing's lane, you at (16.5, 9), and one foe before you (or behind)
      window.__put = (type, d, o) => {
        __sd(7); GFX.reduceMotion = false; loadMap('clearing', { x: 16.5, y: 9.0, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.dead = false; G.rootWard = 0; G.webT = 0; for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        G.player.hpMax = G.player.hp = 9000; STRIKE200.setOn(true); STRIKE200.reset(); SEIZE205.setOn(true); SEIZE205.reset(); PRESS219.reset();
        const back = o && o.behind, e = hydrate({ kind: 'enemy', type, x: 16.5, y: 9.0 + (back ? d : -d) }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.guard = false; e.hp = 4000; G.ents.push(e); window.__e = e; window.__back = back; return e;
      };
      window.__one = (dt) => { const e = __e, c = Engine.cam; G.state = 'play'; G.dead = false; if (G.player.hp < 3000) G.player.hp = 9000; c.x = 16.5; c.y = 9.0; G.vel.x = G.vel.y = 0; e.alertT = 99; if (!__back) c.dir = Math.atan2(e.y - 9.0, e.x - 16.5); ANIM.T += dt; update(dt); };
      window.__till = (key, u, s) => { for (let i = 0; i < (s || 40) * 60; i++) { const t = TELLS230.tell(__e); if (t && t.key === key && t.u >= u) return t; __one(1 / 60); } return null; };
      window.__lists = () => { const L = Object.assign({}, OFFICE221.LISTS, MACHINES222.LISTS, CHURCH223.LISTS, QUIET224.LISTS); for (const n of FIGHTS225.names()) { const f = FIGHTS225.of({ def: { own: n } }); if (f.LISTS) L[n] = Array.isArray(f.LISTS) ? f.LISTS : f.LISTS[n]; } return L; };
    });

    await step('every foe answers for every act: each act of each fight is a warning, or is said to bring no blow', async () => {
      const r = await Q(() => { const L = __lists(), bad = [], kinds = {}; let n = 0; for (const f in L) for (const a of L[f]) { n++; const q = TELLS230.ACTS[f] ? TELLS230.ACTS[f][a] : undefined; if (q === undefined) bad.push(f + '.' + a); else if (q) { kinds[q.kind] = (kinds[q.kind] || 0) + 1; if (!(q.hit > 0) || !TELLS230.KINDS.includes(q.kind)) bad.push(f + '.' + a + ' ' + JSON.stringify(q)); } }
        const lost = Object.keys(TELLS230.ACTS).filter((f) => !L[f] || Object.keys(TELLS230.ACTS[f]).some((a) => !L[f].includes(a))); return { n, bad, lost, kinds, fights: Object.keys(L).length }; });
      assert.deepEqual(r.bad, []); assert.deepEqual(r.lost, [], 'an act the table has and its fight has not'); assert.ok(r.n > 140 && r.fights >= 23, JSON.stringify(r)); for (const k of ['light', 'heavy', 'unguarded', 'grab', 'shot', 'song']) assert.ok(r.kinds[k] > 0, k);
    });
    await step('and every foe in js/data.js and in the modules\' tables: a fight of its own, or the plain blow, or a word why it has none', async () => {
      const r = await Q(() => { const out = { bad: [], own: 0, plain: 0, none: [] }; for (const k in ENEMIES) { const d = ENEMIES[k], f = TELLS230.family(d); if (f) { if (TELLS230.ACTS[f]) out.own++; else out.bad.push(k); continue; } if (TELLS230.NOBLOW[k]) { out.none.push(k); continue; } const q = TELLS230.answers(Object.assign({ type: k }, d), 'blow'); if (q && q.hit > 0) out.plain++; else out.bad.push(k); } return out; });
      assert.deepEqual(r.bad, []); assert.ok(r.own >= 22 && r.plain >= 12, JSON.stringify(r)); assert.deepEqual(r.none.sort(), ['horn', 'p17n_moth', 'p96c_remnant', 'wearer_coda']);
    });
    await step('every heavy, unguarded or grabbing blow gives at least 0.9 s, by the tables', async () => {
      const r = await Q(() => { const out = []; const N = (k, q) => { if (q && /heavy|unguarded|grab/.test(q.kind) && q.hit < TELLS230.LEAST - 1e-6) out.push(k + ' ' + q.hit.toFixed(3)); }; for (const f in TELLS230.ACTS) for (const a in TELLS230.ACTS[f]) N(f + '.' + a, TELLS230.ACTS[f][a]); for (const k in ENEMIES) if (!TELLS230.family(ENEMIES[k]) && !TELLS230.NOBLOW[k]) N(k, TELLS230.answers(Object.assign({ type: k }, ENEMIES[k]), 'blow')); return { out, least: TELLS230.LEAST }; });
      assert.equal(r.least, 0.9); assert.deepEqual(r.out, []);
    });
    await step('and as they are fought: nobody is hurt or taken hold of without the warning, nor sooner after it than that', async () => {
      const R = [['marine', 0.95], ['pressman', 0.95], ['bosun', 0.95], ['hushwarden', 1.2], ['captain', 1.1], ['aegis', 1.4], ['golem', 1.4], ['tongueless', 1.2, { behind: 1 }], ['p22_woolwight', 1.1], ['broodmother', 1.1, { alone: 1 }], ['outrider', 3.6], ['wearer', 3.4, { s: 45, goes: 0.3 }]];
      for (const [type, d, o] of R) {
        const r = await Q(([type, d, o]) => {
          const e = __put(type, d, o), out = { hits: 0, none: 0, least: {}, kinds: {} }; let id = null, t0 = 0, last = null, seen = -9, T = 0;
          for (let i = 0; i < 60 * ((o && o.s) || 24); i++) { if (o && o.alone) for (let k = G.ents.length - 1; k >= 0; k--) if (G.ents[k].kind === 'enemy' && G.ents[k] !== e) G.ents.splice(k, 1);
            const h = G.player.hp; __one(1 / 60); T += 1 / 60; if (G.player.hp < h - 0.5) { out.hits++; if (!last || T - seen > ((o && o.goes) || 0.05)) out.none++; else { const s = Math.min(T, seen + 0.3) - t0; out.kinds[last.kind] = 1; out.least[last.kind] = Math.min(out.least[last.kind] || 9, +s.toFixed(3)); } }
            const t = TELLS230.tell(e); if (t) { if (t.id !== id) { id = t.id; t0 = T - t.u * t.hit; } last = t; seen = T; } else id = null; }
          return out; }, [type, d, o || null]);
        assert.ok(r.hits > 0, type + ' never landed one: ' + JSON.stringify(r)); assert.equal(r.none, 0, type + ' hurt with no warning: ' + JSON.stringify(r));
        for (const k in r.least) if (k === 'heavy' || k === 'unguarded' || k === 'grab') assert.ok(r.least[k] >= 0.88, type + ' ' + k + ' ' + r.least[k]);
      }
    });
    await step('a Legionnaire\'s hands and a Proctor\'s press take 0.9 s to come; resisted, his halberd comes as it did', async () => {
      const r = await Q(() => { const o = {}; const time = () => { let t0 = null, T = 0; for (let i = 0; i < 600; i++) { Math.random = () => 0.995; const t = TELLS230.tell(__e); if (t && t0 == null) { t0 = T; o.kind = t.kind + ':' + t.key; } __one(1 / 60); T += 1 / 60; if (SEIZE205.S.by || PRESS219.S.by || G.player.hp < 9000) return +(T - t0).toFixed(2); } return -1; };
        __put('legionnaire', 0.95); o.seize = time(); o.k1 = o.kind; __put('legionnaire', 0.95); __e.p205prov = true; o.blade = time(); o.k2 = o.kind; __put('proctor', 0.95); __e.p219d = true; o.press = time(); o.k3 = o.kind; return o; });
      assert.equal(r.k1, 'grab:seize'); assert.ok(r.seize >= 0.88 && r.seize < 1.1, JSON.stringify(r)); assert.equal(r.k2, 'light:legionnaire'); assert.ok(r.blade > 0.4 && r.blade < 0.6, JSON.stringify(r)); assert.equal(r.k3, 'grab:press'); assert.ok(r.press >= 0.88 && r.press < 1.1, JSON.stringify(r));
    });
    await step('two of the fights keep what they are by it: the fourth comes on a beat and a half, and the hook\'s line stands still before he lets go', async () => {
      const r = await Q(() => { const o = {}; __put('bosun', 0.95); const at = []; let T = 0, k0 = ''; for (let i = 0; i < 900 && at.length < 4; i++) { const h = __e.o221; __one(1 / 60); T += 1 / 60; const q = __e.o221; if (q && q.hit && q.k !== k0) { k0 = q.k; at.push(+T.toFixed(3)); } } o.beat = at.map((t, i) => (i ? +(t - at[i - 1]).toFixed(2) : 0)).slice(1); o.B = OFFICE221.B.BEAT;
        __put('marine', 3.4); const t = __till('marine.whirl', 0.05); o.whirl = !!t; const A = []; while (__e.o221 && __e.o221.k === 'whirl') { A.push([__e.o221.t, __e.o221.a]); Engine.cam.x += 0; __one(1 / 60); } const L = A.filter((q) => q[0] >= OFFICE221.B.HOOK.whirl - OFFICE221.B.HOOK.lock + 0.02); o.still = L.length > 6 && L.every((q) => q[1] === L[0][1]); o.thrown = __e.o221 && __e.o221.k === 'throwHook' && __e.o221.a === L[0][1]; return o; });
      assert.ok(Math.abs(r.beat[0] - r.B) < 0.03 && Math.abs(r.beat[1] - r.B) < 0.03 && Math.abs(r.beat[2] - r.B * 1.5) < 0.04, JSON.stringify(r)); assert.ok(r.whirl && r.still && r.thrown, JSON.stringify(r));
    });
    await step('the picture: nothing over a light blow; light along the edge of a heavy one that comes to its end as it falls; a ring at open hands; a line; rings; a mark on the ground', async () => {
      const r = await Q(() => { const o = {}, g = () => { __e._m203 = null; animCreature(__e, 1 / 60); return TELLS230.gather(); }, n = (I, k) => I.filter((q) => q.k === k).length;
        __put('p22_lambkin', 0.8); __till('p22_lambkin', 0.5); let q = g(); o.light = [q.I.length, q.Z.length];
        __put('pressman', 0.95); __till('pressman.windStamp', 0.3); q = g(); const a = q.I.find((x) => x.k === 0), a3 = q.I.find((x) => x.k === 3), f = (x, a) => Math.hypot(x.a[0] - a.a[0], x.a[1] - a.a[1], x.a[2] - a.a[2]) / Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1], a.b[2] - a.a[2]); o.h1 = [n(q.I, 0), +f(a3, a).toFixed(2), q.Z.length]; __till('pressman.windStamp', 0.95); q = g(); const b = q.I.find((x) => x.k === 0); o.h2 = +f(q.I.find((x) => x.k === 3), b).toFixed(2);
        __put('legionnaire', 0.95); __till('seize', 0.5); q = g(); o.grab = [n(q.I, 1), n(q.I, 0)];
        __put('outrider', 3.8); __till('outrider.aim', 0.3); q = g(); const l0 = q.I.find((x) => x.k === 0); __one(1 / 60); q = g(); o.sways = l0.b[0] !== q.I.find((x) => x.k === 0).b[0]; __till('outrider.aim', 0.85); q = g(); const l1 = q.I.find((x) => x.k === 0); __one(1 / 60); q = g(); const l2 = q.I.find((x) => x.k === 0); o.still = l2 && l1.b[0] === l2.b[0] && l1.b[1] === l2.b[1]; o.lane = q.Z.map((z) => z.shape).join();
        __put('p95_sant', 1.2); __till('sant.lower', 0.5); q = g(); o.fan = q.Z.map((z) => [z.shape, +z.r.toFixed(2)]); o.reach = CHURCH223.B.SANT.P[0] + CHURCH223.B.SANT.P[1] * CHURCH223.fire(__e); __till('sant.open', 0.5); q = g(); o.halo = q.Z.map((z) => [z.shape, z.r0, +z.r.toFixed(2)]); o.halo0 = [CHURCH223.B.SANT.inner, CHURCH223.shade(__e) + CHURCH223.B.SANT.past];
        __put('aegis', 2.6); __till('aegis.louvres', 0.5); q = g(); o.song = [q.Z.map((z) => z.shape).join(), n(q.I, 1)]; return o; });
      assert.deepEqual(r.light, [0, 0]); assert.ok(r.h1[0] === 1 && Math.abs(r.h1[1] - 0.31) < 0.05 && r.h1[2] === 0, JSON.stringify(r)); assert.ok(r.h2 > 0.93, JSON.stringify(r)); assert.ok(r.grab[0] >= 4 && r.grab[1] === 0, JSON.stringify(r)); assert.ok(r.sways && r.still && r.lane === 'lane', JSON.stringify(r));
      assert.equal(r.fan[0][0], 'fan'); assert.ok(Math.abs(r.fan[0][1] - r.reach) < 0.02, 'the mark is as wide as the blow'); assert.equal(r.halo[0][0], 'ring'); assert.ok(r.halo[0][1] === r.halo0[0] && Math.abs(r.halo[0][2] - r.halo0[1]) < 0.02, JSON.stringify(r)); assert.ok(r.song[0] === 'song' && r.song[1] === 3, JSON.stringify(r));
    });
    await step('the ground is marked where it falls: a step inside the mark and it lands, a step outside and it does not', async () => {
      const r = await Q(() => { const o = {}; for (const [n, off] of [['in', -0.25], ['out', 0.25]]) { __put('p95_sant', 1.2); __till('sant.lower', 0.2); const z = TELLS230.zone(__e, TELLS230.tell(__e)), h = G.player.hp; for (let i = 0; i < 90; i++) { const c = Engine.cam; __one(0); c.x = __e.x; c.y = __e.y + z.r + off; const st = G.player.hp; update(1 / 60); if (!TELLS230.tell(__e)) break; } o[n] = h - G.player.hp > 2; } return o; });
      assert.deepEqual(r, { in: true, out: false });
    });
    await step('with Reduce motion nothing in it moves: it only grows clearer', async () => {
      const r = await Q(() => { const bad = []; for (const [type, d, key, k] of [['pressman', 0.95, 'pressman.windStamp'], ['aegis', 2.6, 'aegis.louvres'], ['outrider', 3.8, 'outrider.aim'], ['legionnaire', 0.95, 'seize']]) {
          __put(type, d); GFX.reduceMotion = true; __till(key, 0.35); __e._m203 = null; animCreature(__e, 0); const P = TELLS230.edge(__e), keep = JSON.stringify(P), at = (u) => { const t = TELLS230.tell(__e); return t; };
          const now = TELLS230.gather(), o = __e.o221 || __e.m222, s0 = o ? o.t : 0; if (o) o.t += 0.12; else __e.s200n -= 700; const then = TELLS230.gather(); if (o) o.t = s0; GFX.reduceMotion = false;
          if (now.I.length !== then.I.length) bad.push(type + ' ' + now.I.length + ' ' + then.I.length); now.I.forEach((q, i) => { const p = then.I[i]; if (p && (q.a.some((v, k) => k < 3 && Math.abs(v - p.a[k]) > 1e-6) || Math.abs(q.w - p.w) > 0.03)) bad.push(type + ' moved ' + q.k); if (p && p.i < q.i - 1e-6) bad.push(type + ' dims'); }); now.Z.forEach((q, i) => { if ((q.t || 0) !== (then.Z[i].t || 0)) bad.push(type + ' rings go'); }); } return bad; });
      assert.deepEqual(r, []);
    });
    await step('nobody is silent but the Quiet Faith: every warning has takes from the game\'s own recordings, and those are on the disk', async () => {
      const r = await Q(() => { const L = {}, quiet = []; for (const f in TELLS230.ACTS) for (const a in TELLS230.ACTS[f]) { const q = TELLS230.ACTS[f][a]; if (!q || q.of) continue; const type = Object.keys(ENEMIES).find((k) => TELLS230.family(ENEMIES[k]) === f), e = { def: type ? ENEMIES[type] : {}, sprite: type && ENEMIES[type].sprite }, t = { key: f + '.' + a, kind: q.kind }, m = TELLS230.made(e, t), R = TELLS230.recipe(m, t); if (!R.length) quiet.push(f); for (const l of R) L[l.g] = 1; }
        for (const k in ENEMIES) if (!TELLS230.family(ENEMIES[k]) && !TELLS230.NOBLOW[k]) { const R = TELLS230.recipe(TELLS230.made({ def: ENEMIES[k], sprite: ENEMIES[k].sprite }), { key: k, kind: 'light' }); if (!R.length) quiet.push(k); }
        const files = Object.keys(L).map((g) => { const [a, b] = g.split('.'); return [g, a === 'foley' ? FOLEY209_CLIPS[b] : (SOUND207_CLIPS[a] || {})[b]]; }); return { quiet: Array.from(new Set(quiet)).sort(), files }; });
      assert.deepEqual(r.quiet, ['deacon', 'tongueless']); assert.ok(r.files.length > 12); for (const [g, L] of r.files) { assert.ok(L && L.length, g); for (const p of L.slice(0, 2)) assert.ok(fs.existsSync(path.join(ROOT, p)), p); }
    });
    await step('the words say what is heard or seen, each has some, and none tells you what to do', async () => {
      const r = await Q(() => { const out = [], miss = []; for (const f in TELLS230.ACTS) for (const a in TELLS230.ACTS[f]) { const q = TELLS230.ACTS[f][a]; if (!q || q.of || q.mute) continue; const t = { key: f + '.' + a, kind: q.kind, q, silent: f === 'tongueless' || f === 'deacon' }, e = { def: {}, sprite: '' }; for (const h of [true, false]) { const w = TELLS230.words(e, t, h); if (!w || (h && !q.cap && !TELLS230.TX.act[t.key])) miss.push(t.key); out.push(w); } } return { out, miss, faith: ['tongueless.crouch', 'tongueless.cut', 'deacon.offer'].map((k) => TELLS230.TX.act[k]), all: Object.values(TELLS230.TX.plain).concat(Object.values(TELLS230.TX.seen), Object.values(TELLS230.TX.actSeen)) }; });
      assert.deepEqual(r.miss, []); for (const w of r.faith) assert.match(w, /^No sound at all/); for (const w of r.out.concat(r.all)) { assert.ok(w && w.length < 48, w); assert.ok(!/^(Step|Dodge|Block|Parry|Guard|Run|Get|Move|Strike|Watch|Look)\b/.test(w) && !/[!\u2013\u2014]/.test(w), w); }
    });
    await step('it comes from its side: the caption says left, right or behind you, and there is a soft mark at that edge of the view, and none when he is before you', async () => {
      const r = await Q(() => { const o = {}; __put('p22_woolwight', 1.0); __till('p22_woolwight', 0.4); const e = __e, c = Engine.cam, a = c.dir; for (const [n, off] of [['ahead', 0], ['right', -1.4], ['left', 1.4], ['behind', Math.PI]]) { c.dir = a + off; o[n] = [TELLS230.side(e).at, TELLS230.edges().map((q) => q.at).join(), TELLS230.edges().map((q) => q.dark).join()]; } __put('tongueless', 1.2, { behind: 1 }); __till('tongueless.crouch', 0.4); o.faith = TELLS230.edges().map((q) => [q.at, q.dark]); return o; });
      assert.deepEqual(r.ahead, ['ahead', '', '']); assert.deepEqual(r.right, ['right', 'right', 'false']); assert.deepEqual(r.left, ['left', 'left', 'false']); assert.deepEqual(r.behind, ['behind', 'behind', 'false']); assert.deepEqual(r.faith, [['behind', true]]);
    });
    await step('an open foe (js/blow230.js) has a still pale ring at its feet, and only while it is open', async () => {
      const r = await Q(() => { const o = {}, open = () => TELLS230.gather().Z.filter((z) => z.shape === 'open').length; __put('hushwarden', 1.4); o.before = open(); let seen = 0, wrong = 0; for (let i = 0; i < 60 * 8; i++) { __one(1 / 60); const w = !!BLOW230.open(__e), n = open(); if (w) seen++; if (n !== (w ? 1 : 0)) wrong++; } o.seen = seen; o.wrong = wrong; __put('bosun', 0.95); __till('bosun.fourUp', 0.1); __e.o221 = { k: 'recount', t: 0.2, dur: 2.4 }; o.lost = [!!BLOW230.open(__e), open()]; return o; });
      assert.equal(r.before, 0); assert.equal(r.wrong, 0, JSON.stringify(r)); assert.deepEqual(r.lost, [true, 1], JSON.stringify(r));
    });
    await step('it draws nothing from the game\'s dice, and leaves nothing on the foe', async () => {
      const r = await Q(() => { __put('golem', 1.4); __till('golem.wind', 0.3); const k0 = Object.keys(__e).join(), n = __rc; for (let i = 0; i < 30; i++) { TELLS230.tell(__e); TELLS230.gather(); TELLS230.edges(); TELLS230.tick(); } return { n: __rc - n, same: Object.keys(__e).join() === k0 }; });
      assert.deepEqual(r, { n: 0, same: true });
    });
    await step('inside a silence nothing is heard, and the caption says what is seen; staggered, dead or hidden, a foe warns of nothing', async () => {
      const r = await Q(() => { const o = {}; __put('pressman', 0.95); __till('pressman.windStamp', 0.2); TELLS230.was.clear(); TELLS230.said.length = 0; TELLS230.tick(); o.a = TELLS230.said.map((q) => q.text).join(); const c = Engine.cam; OFFICE221.rings.push({ x: c.x, y: c.y, t: 1, map: G.mapId }); TELLS230.was.clear(); TELLS230.said.length = 0; TELLS230.tick(); o.b = TELLS230.said.map((q) => [q.text, q.layers]); OFFICE221.rings.length = 0;
        const t = () => !!TELLS230.tell(__e); o.t = t(); __e.stun = 1; o.stun = t(); __e.stun = 0; __e.hidden = true; o.hid = t(); __e.hidden = false; __e.dead = true; o.dead = t(); return o; });
      assert.equal(r.a, '[A heavy press is lifted]'); assert.deepEqual(r.b, [['[A long stroke is drawn back]', 0]]); assert.deepEqual([r.t, r.stun, r.hid, r.dead], [true, false, false, false]);
    });
    await step('How to play is true: the strike, the guard, the parry, the signs, what cannot be blocked, an open foe', async () => {
      const T = await Q(() => HELP_TEXT); for (const w of ['ATTACK', 'GUARD', 'PARRY', 'WARNINGS', 'CANNOT BE BLOCKED', 'AN OPEN FOE']) assert.match(T, new RegExp('^' + w + ' {2}', 'm')); assert.match(T, /the weapon decides/); assert.match(T, /never have to parry/); assert.ok(!/surrender|armou?r-piercing/i.test(T));
    });
    if (page) {
      await step('(sound) the takes are fetched when he is first after you; the warning sounds from his side, and is over before the blow', async () => {
        const r = await page.evaluate(async () => {
          Audio_.init(); try { await Audio_.ctx.resume(); } catch (e) { /* as it is */ } __put('golem', 1.4); __till('golem.wind', 0.02); TELLS230.warm('steam'); for (let i = 0; i < 60 && !(TELLS230.ready('foley.quench') && TELLS230.ready('foley.bellows')); i++) await new Promise((f) => setTimeout(f, 100));
          const O = AudioBufferSourceNode.prototype.stop, S0 = AudioBufferSourceNode.prototype.start, ends = [], starts = []; AudioBufferSourceNode.prototype.stop = function (t) { ends.push(t); return O.apply(this, arguments); }; AudioBufferSourceNode.prototype.start = function (t) { starts.push(t); return S0.apply(this, arguments); };
          TELLS230.was.clear(); TELLS230.said.length = 0; const t = TELLS230.tell(__e), now = Audio_.ctx.currentTime; TELLS230.tick(); const o = { said: TELLS230.said.slice(), left: t.left, ends: ends.map((x) => x - now), starts: starts.map((x) => x - now), live: TELLS230.stats().live }; __put('pressman', 0.95); TELLS230.warm('iron'); for (let i = 0; i < 60 && !(TELLS230.ready('foley.whet') && TELLS230.ready('hit.blunt_metal')); i++) await new Promise((f) => setTimeout(f, 100)); __till('pressman.windStamp', 0.1); TELLS230.was.clear(); TELLS230.tick(); ends.length = 0; __e.stun = 1; TELLS230.tick(); o.cut = ends.map((x) => x - Audio_.ctx.currentTime); AudioBufferSourceNode.prototype.stop = O; AudioBufferSourceNode.prototype.start = S0; return o; });
        assert.equal(r.said.length, 1); assert.equal(r.said[0].text, '[Steam gathers]'); assert.ok(r.said[0].layers === 2 && r.ends.length === 2, JSON.stringify(r)); for (const x of r.ends) assert.ok(x < r.left + 0.05, 'ends ' + x + ' of ' + r.left); assert.ok(Math.min(...r.starts) < 0.1, JSON.stringify(r.starts)); assert.ok(r.cut.length === 2 && r.cut.every((x) => x < 0.2), 'staggered, it stops: ' + JSON.stringify(r.cut));
      });
      await step('(caption) written in the captions\' own box with captions on, once while it stands there, and not with them off', async () => {
        const r = await page.evaluate(() => { const box = () => [...document.querySelectorAll('#ac-captions div')].map((d) => d.textContent).filter((t) => /Horns|horns/.test(t)); const o = {}; __put('p22_woolwight', 1.0); ACCESS.setCaptions(false); __till('p22_woolwight', 0.1); TELLS230.was.clear(); TELLS230.tick(); o.off = box(); ACCESS.setCaptions(true); for (let i = 0; i < 3; i++) { TELLS230.was.clear(); TELLS230.tick(); } o.on = box(); ACCESS.setCaptions(false); return o; });
        assert.deepEqual(r.off, []); assert.deepEqual(r.on, ['[Wet wool drags, and horns lift]']);
      });
    }
    await step('no errors on the page', async () => { assert.deepEqual(errors, []); });
  } finally { if (browser) await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
