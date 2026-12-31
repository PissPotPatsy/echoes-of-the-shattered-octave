// test/pair229.test.js — Phase 229: what Kaelen and Lyra do in a fight and beside you (js/pair229.js).
//   PREVIEW_URL=http://127.0.0.1:3973 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/pair229.test.js [part of a name]
//   BENCH=1 prints the balance table alone (kills, seconds, harm); it runs against an older copy of the game too (PREVIEW_URL of main).
// Seams: update(), partyTick(), partyAbility(), partyStruck(), loadMap(), snapshotGame() / restoreGame(), G.party, the companion's
// and the foes' place and health, msg(), PEOPLE229.act / keep / now. Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3973') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/pair229:|people229:|companions .*failed|fights225:/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Beside');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0; window.__camp = G.maps.deepwoods.entities.filter((q) => /_dw$/.test(q.id || '') && !q.ringLyra);
      window.PR = typeof PAIR229 !== 'undefined' && PAIR229 ? PAIR229 : null; window.PP = typeof PEOPLE229 !== 'undefined' && PEOPLE229 ? PEOPLE229 : null;
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__sd = 1; window.__rnd = () => (__sd = (__sd * 16807) % 2147483647) / 2147483647; window.__R = null; Math.random = () => (__R == null ? __rnd() : __R);
      // the widest open and level ground of the Deep Woods, so that nobody is stopped by a trunk
      window.__field = () => { if (window.__F) return __F; const m = G.maps.deepwoods; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.3; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; window.__Fn = bn; return best; };
      // you, looking north, with one of them a pace and a quarter behind you
      window.__stage = (who, o) => {
        o = o || {}; const F = __field(); __R = null; Object.assign(G.flags, { part4: true, party_tip: true }); G.flags.coda_go = G.flags.coda_fight = G.flags.ring_go = G.flags.ring_set = G.flags.ring_fight = false; G.flags.lyra_voice = !!o.voice; G.party = null;
        loadMap(o.map || 'deepwoods', { x: o.x || F.x, y: o.y || F.y, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0; G.tod = 0.45;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal' && !(o.keep && o.keep(G.ents[i]))) G.ents.splice(i, 1);
        const p = G.player; p.level = 1; p.xp = 0; p.hpMax = p.hp = 4000; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; p.attrs.Agility = 0; G.attack.t = 0; G.song.t = 0; G.rootWard = 0; UPG.blocking = false; UPG.lantern = false;
        window.__e = null; window.__all = []; __said.length = 0;
        if (who) { partyJoin(who); const e = partyEnt(); G.party.hp = partyMax(who); for (const k in PARTY_BARKS[who]) G.party.said[who + ':' + k] = true; e.chatT = 1e9; window.__c = e; if (o.at) { e.x = G.party.x = Engine.cam.x + o.at[0]; e.y = G.party.y = Engine.cam.y + o.at[1]; } if (o.order) G.party.order = o.order; return e; }
      };
      // a foe at (dx, dy) from you, already after you
      window.__foe = (type, dx, dy, o) => { const c = Engine.cam, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + dx, y: c.y + dy }, o || {})); e.state = (o && o.state) || 'chase'; e.alertT = 99; e._tgSeen = true; if (o && o.hp) e.hp = e.hpMax = o.hp; G.ents.push(e); __all.push(e); window.__e = __e || e; return e; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      // ---- the bench: you walk a slow small round and do nothing else, and never fall; whoever is with you does what they do. Nobody goes down (harm is counted and
      // given back at once). [seconds, how many of them fell, harm to the one with you, harm to you, health given to you]
      window.__bout = (who, set, n, o) => {
        o = o || {}; const T = typeof set === 'string' ? [set] : set; __sd = 7919 * n + 13; for (let i = 0; i < 5; i++) __rnd(); __stage(who, o); __sd = 104729 * n + 17;
        for (let i = 0; i < T.length; i++) { const a = -Math.PI / 2 + (i - (T.length - 1) / 2) * 0.8 + (__rnd() - 0.5) * 0.3, d = 4.5 + __rnd() * 1.5; __foe(T[i], Math.cos(a) * d, Math.sin(a) * d); }
        const P = G.party, p = G.player; let cl = 0, pl = 0, given = 0, t = 0, k = 0; const mx = partyMax(who); p.hp = p.hpMax = o.low ? 4000 : 4000; if (o.low) p.hp = 1500;
        for (; t < 60 * (o.max || 60); t++) {
          if (o.abil && P.cd <= 0 && __all.some((q) => !q.dead)) partyAbility();
          const h0 = p.hp, c0 = P.hp; playerMove(Engine.cam, Math.cos(t / 70) / 60, Math.sin(t / 70) / 60); update(1 / 60); if (G.party !== P || !P.id) break; if (P.hp < c0) { cl += c0 - P.hp; } P.hp = mx; if (p.hp < h0) pl += h0 - p.hp; else if (p.hp > h0 + 1) given += p.hp - h0; p.hp = o.low ? 1500 : 4000; G.dead = false;
          k = __all.filter((q) => q.dead).length; if (k === __all.length) break;
        }
        return [t / 60, k, cl, pl, given];
      };
      window.__table = (who, sets, N, o) => sets.map(([name, set, oo]) => { const s = [0, 0, 0, 0, 0]; for (let n = 1; n <= N; n++) __bout(who, set, n, Object.assign({}, o, oo)).forEach((v, i) => { s[i] += v; }); return [name, ...s.map((v) => +(v / N).toFixed(2))]; });
    });
    if (process.env.EVAL) { await Q(() => { window.__mv = (e) => { const n = PP.now(e || __c); return n ? n.mv : ''; }; window.__rel = (e) => [+(e.x - Engine.cam.x).toFixed(2), +(e.y - Engine.cam.y).toFixed(2)]; }); console.log(JSON.stringify(await Q(new Function('return (' + require('fs').readFileSync(process.env.EVAL, 'utf8') + ')()')), null, 1)); console.log('errors', errors.slice(0, 5)); return; }
    if (process.env.BENCH) {
      const rows = await Q(() => ({ field: [__field(), __Fn], kaelen: __table('kaelen', [['hounds x2', ['hound', 'hound']], ['hounds x4', ['hound', 'hound', 'hound', 'hound']], ['weaverlings x3', ['weaverling', 'weaverling', 'weaverling']], ['proctors x2', ['proctor', 'proctor']], ['tongueless x2', ['tongueless', 'tongueless']], ['outrider', 'outrider'], ['cutter-man', 'marine'], ['quiet', 'quiet'], ['dirge', 'dirge'], ['warden', 'warden'], ['brood-mother', 'broodmother'], ['golem', 'golem'], ['legionnaires x2', ['legionnaire', 'legionnaire']]], 12, {}),
        blade: __table('kaelen', [['hounds x4, X', ['hound', 'hound', 'hound', 'hound']], ['proctors x2, X', ['proctor', 'proctor']], ['warden, X', 'warden'], ['dirge, X', 'dirge']], 12, { abil: true }),
        lyra: __table('lyra', [['hounds x2', ['hound', 'hound'], { max: 40 }], ['proctors x2', ['proctor', 'proctor'], { max: 40 }], ['hounds x2, you low', ['hound', 'hound'], { max: 40, low: true }], ['the same, with a voice, X', ['hound', 'hound'], { max: 40, low: true, voice: true, abil: true }], ['warden', 'warden', { max: 40 }]], 8, {}) }));
      console.log('field ' + JSON.stringify(rows.field)); console.log('who | against | seconds | fell | harm to them | harm to you | given');
      for (const k of ['kaelen', 'blade', 'lyra']) for (const r of rows[k]) console.log([k, ...r].join(' | '));
      if (errors.length) console.log('errors', errors.slice(0, 5)); return;
    }

    await Q(() => {
      // what one of them is doing; and the moves in the order they came, with the seconds of each
      window.__mv = (e) => { const n = PP.now(e || __c); return n ? n.mv : ''; };
      window.__acts = (s, e, each) => { const L = []; for (let i = 0; i < Math.round(s * 60); i++) { if (each) each(i); update(1 / 60); const k = __mv(e); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return L.map(([k, n]) => [k, +(n / 60).toFixed(2)]); };
      window.__post = (dx, dy, r) => { const q = { kind: 'deco', sprite: 'willow', x: Engine.cam.x + dx, y: Engine.cam.y + dy, solid: true, radius: r || 0.4, scale: 1, transient: true }; G.ents.push(q); return q; };
      window.__still = (o) => { o.def = Object.assign({}, o.def, { speed: 0, reach: 0.01 }); return o; };        // a foe that stays where it is and strikes nobody
      window.__rel = (e) => [+(e.x - Engine.cam.x).toFixed(2), +(e.y - Engine.cam.y).toFixed(2)];
    });
    const J = (r) => console.log('   ', JSON.stringify(r).slice(0, 700));

    // ---- his blow
    await step('one blow becomes three, in their order, as often as ever, and the harm falls where the picture has it land', async () => {
      let r = await Q(() => { const e = __stage('kaelen', { at: [0, -2] }), f = __still(__foe('hound', 0, -4, { hp: 9999 })); const L = []; let h = f.hp, was = ''; for (let i = 0; i < 60 * 9; i++) { update(1 / 60); const n = PP.now(e); if (f.hp < h) { L.push([n && n.mv, +(n ? n.u : -1).toFixed(2), i / 60, h - f.hp]); h = f.hp; } } return { L, marks: FIGS229A.MARKS }; });
      J(r); r.L.marks = r.marks; r = r.L; assert.deepEqual(r.slice(0, 6).map((q) => q[0]), ['through', 'above', 'back', 'through', 'above', 'back']); for (const q of r) assert.ok(Math.abs(q[1] - r.marks[q[0]]) < 0.045 && q[3] >= 6 && q[3] <= 14, JSON.stringify(q)); for (let i = 1; i < r.length; i++) { const d = r[i][2] - r[i - 1][2]; assert.ok(d > 1.2 && d < 1.45, 'every ' + d); } assert.ok(r[0][2] < 0.9, 'and at once ' + r[0][2]);
    });
    await step('straight behind you with the foe straight before you, he comes round you to it and does not stand pushing at your back', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, 1.2] }), f = __still(__foe('hound', 0, -3, { hp: 9999 })); let min = 9; const t = __until(() => { min = Math.min(min, __d(e, Engine.cam)); return f.hp < 9999; }, 8); return [t, +min.toFixed(2)]; });
      J(r); assert.ok(r[0] > 0 && r[0] < 3.6 && r[1] > 0.55, JSON.stringify(r));
    });
    await step('anything large has the knee first, and never a blow from above', async () => {
      const r = await Q(() => ['golem', 'warden', 'broodmother', 'hound', 'proctor'].map((t) => { const e = __stage('kaelen', { at: [0, -2] }), f = __still(__foe(t, 0, -4, { hp: 9999 })); f.def = Object.assign({}, f.def, { own: null, machine: f.def.machine ? 'x' : undefined, press: false }); const a = __acts(6, e).map((q) => q[0]).filter(Boolean); return [t, a.slice(0, 4).join()]; }));
      J(r); for (const [t, a] of r) assert.equal(a, /golem|warden/.test(t) ? 'knee,through,back,knee' : 'through,above,back,through', t);
    });
    await step('a machine or a Legionnaire with one blow left in it is drunk: held while his hand is on it, and it ends there', async () => {
      const r = await Q(() => { const o = {}; for (const t of ['legionnaire', 'golem', 'proctor']) { const e = __stage('kaelen', { at: [0, -2] }), f = __foe(t, 0, -3.4, { hp: 7 }); f.hpMax = 34; f.def = Object.assign({}, f.def, { press: false }); let held = 0, at = -1; const L = __acts(3, e, (i) => { if (__mv(e) === 'drink' && f.stun > 0 && !f.dead) held++; if (f.dead && at < 0) at = PP.now(e) ? PP.now(e).u : 0; }).map((q) => q[0]).filter(Boolean); o[t] = [L.join(), held, +at.toFixed(2), f.dead, +PP.lit(e).toFixed(2)]; } return o; });
      J(r); for (const t of ['legionnaire', 'golem']) assert.ok(/^(between,)?drink/.test(r[t][0]) && r[t][1] > 10 && r[t][2] >= 0.58 && r[t][3], t); assert.ok(!/drink/.test(r.proctor[0]) && r.proctor[3], 'a Proctor is a man, and has no bell');
    });
    await step('a foe that falls to somebody else in the middle of his blow: the next one has it, or the air', async () => {
      const r = await Q(() => { const run = (two) => { const e = __stage('kaelen', { at: [0, -2] }), a = __still(__foe('hound', 0, -3, { hp: 900 })), b = two && __still(__foe('hound', 0.7, -3, { hp: 900 })), k = G.player.kills; __until(() => __mv(e) === 'through', 3); a.dead = a.hidden = true; const air = PR.st.air; __run(1.2); return [b ? 900 - b.hp > 0 : null, PR.st.air - air, a.hp, G.player.kills - k]; }; return [run(true), run(false)]; });
      J(r); assert.deepEqual(r, [[true, 0, 900, 0], [null, 1, 900, 0]]);
    });
    await step('after the last of them he looks at the arm; not between two; and not if you walk away from him', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, -2] }), a = __foe('hound', 0, -3, { hp: 1 }), b = __foe('hound', 0, -6, { hp: 1 }); __still(a); __still(b); const L = __acts(9, e).filter((q) => q[0]); const e2 = __stage('kaelen', { at: [0, -2] }); __still(__foe('hound', 0, -3, { hp: 1 })); __until(() => __mv(e2) === 'look', 5); Engine.cam.y += 5; __run(0.1); return [L, __mv(e2)]; });
      J(r); const k = r[0].map((q) => q[0]); assert.equal(k.filter((q) => q === 'look').length, 1); assert.equal(k[k.length - 1], 'look'); assert.ok(Math.abs(r[0][k.length - 1][1] - 1.6) < 0.1); assert.notEqual(r[1], 'look');
    });
    await step('after hounds the arm is dark a moment, fed and lain down, and then it blazes and he looks at it; after men it is not; another coming ends it', async () => {
      const r = await Q(() => { const go = (t, two) => { const e = __stage('kaelen', { at: [0, -2] }), f = __still(__foe(t, 0, -3, { hp: 1 })); f.def = Object.assign({}, f.def, { press: false }); __until(() => f.dead, 5); __until(() => !PR.of(e).blow, 2); let lo = 9, n = 0, hi = 0; if (two) { __run(0.3); lo = PP.lit(e); const g = __still(__foe('hound', 0, -4, { hp: 900 })); __run(0.05); return [+lo.toFixed(2), +PP.lit(e).toFixed(2) >= 0.3]; } while (__mv(e) !== 'look' && n < 240) { lo = Math.min(lo, PP.lit(e)); n++; update(1 / 60); } hi = PP.lit(e); return [+lo.toFixed(2), +(n / 60).toFixed(1), hi > 0.7]; }; return [go('hound'), go('proctor'), go('hound', true)]; });
      J(r); assert.ok(r[0][0] < 0.1 && r[0][1] > 1 && r[0][1] < 1.4 && r[0][2] && r[1][0] > 0.3 && r[1][1] < 0.7 && r[1][2] && r[2][0] < 0.1 && r[2][1], JSON.stringify(r));
    });

    // ---- Dissonant Blade
    await step('Dissonant Blade: he runs over the ground, about half a second, round you and never through you, and strikes where he arrives', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, 1.2] }), f = __still(__foe('hound', 0, -5, { hp: 900 })), near = __still(__foe('hound', 1.2, -6, { hp: 900 })); f.state = near.state = 'idle'; f.guard = near.guard = true; Engine.cam.dir = Math.PI / 2; partyAbility(); const P = []; let min = 9, jump = 0, px = e.x, py = e.y, t0 = -1, tr = 0; for (let i = 0; i < 120; i++) { update(1 / 60); const d = Math.hypot(e.x - px, e.y - py); jump = Math.max(jump, d); px = e.x; py = e.y; min = Math.min(min, __d(e, Engine.cam)); if (__mv(e) === 'run') tr++; if (t0 < 0 && f.hp < 900) { t0 = i / 60; P.push(__mv(e), +PP.now(e).u.toFixed(2), +__d(e, f).toFixed(2), 900 - f.hp, near.stun > 1); } } return { t0, run: tr / 60, min: +min.toFixed(2), jump: +jump.toFixed(3), P, cd: +G.party.cd.toFixed(1), said: __said.filter((t) => /struck bell/.test(t)).length }; });
      J(r); assert.ok(r.run > 0.4 && r.run < 0.75 && r.t0 < 1 && r.min >= 0.55 && r.jump < 0.35 && r.P[0] === 'strike' && r.P[1] < 0.4 && r.P[2] <= 0.9 && r.P[3] === 40 && r.P[4] && r.cd > 20 && r.said === 1, JSON.stringify(r));
    });
    await step('he does not set out where a wall, a post or water is in the road, and it costs nothing; he takes the next one he can reach', async () => {
      const r = await Q(() => { const o = {}; const go = (fn, two) => { const e = __stage('kaelen', { at: [0, -1] }), f = __still(__foe('hound', 0, -5, { hp: 900 })); f.state = 'idle'; f.guard = true; if (two) { const g = __still(__foe('hound', 5.5, -1, { hp: 900 })); g.state = 'idle'; g.guard = true; } const undo = fn(e, f); partyAbility(); const on = __mv(e), cd = G.party.cd; __run(1.4); const res = [on, cd, 900 - f.hp, two ? 900 - __all[1].hp : 0, __said.some((t) => /there is none he can run/.test(t))]; if (undo) undo(); return res; };
        const cells = (v, wall) => () => { const m = G.map, y = Math.floor(Engine.cam.y - 3), k = []; for (let x = Math.floor(Engine.cam.x) - 7; x <= Math.floor(Engine.cam.x) + 7; x++) { const i = y * m.w + x; k.push([i, wall ? m.cells[i] : m.floorCells[i]]); if (wall) m.cells[i] = { tex: 't_wood' }; else m.floorCells[i] = v; } return () => { for (const [i, q] of k) if (wall) m.cells[i] = q; else m.floorCells[i] = q; }; };
        o.wall = go(cells(0, true)); o.water = go(cells(2)); o.post = go(() => { __post(0, -3); }); o.other = go(cells(2), true); o.free = go(() => { }); return o; });
      J(r); for (const k of ['wall', 'water', 'post']) assert.deepEqual(r[k], ['', 0, 0, 0, true], k); assert.ok(r.other[0] === 'run' && r.other[2] === 0 && r.other[3] >= 40, 'other'); assert.ok(r.free[0] === 'run' && r.free[2] >= 40, 'free');
    });
    await step('never off a drop: a ledge in the road is a wall to him', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, -1] }), f = __still(__foe('hound', 0, -5, { hp: 900 })), g = G.map.groundAt, y0 = Engine.cam.y - 3; f.state = 'idle'; f.guard = true; const smooth = G.map.smooth, lv = G.map.lvls; const go = (dz) => { G.map.groundAt = (x, y) => (y < y0 ? dz : 0); if (!smooth && !lv) G.map.lvls = []; const w = PR.way(e, f); G.map.groundAt = g; if (!smooth && !lv) G.map.lvls = lv; return w > 0; }; return [go(0), go(-0.3), go(-0.65), go(-2), go(0.6)]; });
      J(r); assert.deepEqual(r, [true, true, false, false, false]);
    });
    await step('something put in his road stops him short of it; it costs him five seconds and not twenty-five', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, -1] }), f = __still(__foe('hound', 0, -6, { hp: 900 })); f.state = 'idle'; f.guard = true; partyAbility(); __run(0.1); __post(0, -4, 0.7); __run(0.6); return [900 - f.hp, +G.party.cd.toFixed(1), __mv(e), __d(e, f) > 1.5, __said.filter((t) => /pulls up short/.test(t)).length]; });
      J(r); assert.ok(r[0] === 0 && r[1] < 5.1 && r[1] > 3.5 && r[2] === '' && r[3] && r[4] === 1, JSON.stringify(r));
    });
    await step('a foe that dies in the middle of his run: another by it has the blow; with none he pulls up, and it costs him little', async () => {
      const r = await Q(() => { const go = (two) => { const e = __stage('kaelen', { at: [0, -1] }), f = __still(__foe('hound', 0, -6, { hp: 900 })), g = two && __still(__foe('hound', 1.5, -6.5, { hp: 900 })); partyAbility(); __run(0.15); f.dead = f.hidden = true; const xp = G.player.xp; __run(0.8); return [900 - f.hp, g ? 900 - g.hp >= 40 : null, G.party.cd > 15, __said.some((t) => /pulls up/.test(t)), G.player.xp - xp]; }; return [go(true), go(false)]; });
      J(r); assert.deepEqual(r, [[0, true, true, false, 0], [0, null, false, true, 0]]);
    });
    await step('the map changed, a save, or sent home in the middle of the run: no blow, nothing kept, and the run not spent', async () => {
      const r = await Q(() => { const o = {}; const on = () => { const e = __stage('kaelen', { at: [0, -1] }), f = __still(__foe('hound', 0, -6, { hp: 900 })); partyAbility(); __run(0.15); return [e, f]; };
        let [e, f] = on(); const s = snapshotGame(), t = JSON.stringify(s.party); o.save = [s.party.cd, /run|blow|lock/.test(t), 900 - f.hp]; restoreGame(s); G.state = 'play'; const c = partyEnt(); o.load = [G.party.cd, __mv(c), !!c, G.ents.filter((q) => q.sprite === 'kaelen' && !q.hidden).length];
        [e, f] = on(); loadMap('mausoleum'); G.state = 'play'; o.map = [G.party.cd, __mv(partyEnt()), 900 - f.hp, G.mapId]; __run(0.3);
        [e, f] = on(); partyDismiss(true); __run(1); o.home = [900 - f.hp, G.ents.filter((q) => q.companion).length, G.party.id]; [e, f] = on(); G.dead = true; G.state = 'dead'; for (let i = 0; i < 60; i++) update(1 / 60); o.fell = 900 - f.hp; G.dead = false; G.state = 'play'; __run(1); o.up = 900 - f.hp; return o; });
      J(r); assert.deepEqual(r.save, [0, false, 0]); assert.deepEqual(r.load, [0, '', true, 1]); assert.deepEqual(r.map, [0, '', 0, 'mausoleum']); assert.deepEqual(r.home, [0, 0, null]); assert.equal(r.fell, 0); assert.ok(r.up >= 40);
    });

    // ---- between, hurt, the lock
    await step('something comes at you, and he takes one step across and then goes for it; nothing is said and he is not in your eyes', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0.6, 0.6] }); __foe('proctor', 0, -6, { hp: 900 }); const t = __until(() => __mv(e) === 'between', 2), at = __rel(e), L = __acts(0.6, e)[0]; const s = PR.st.steps; __run(3); const b = __stage('kaelen', { at: [0, 1.9] }); __foe('proctor', 0, -6.5, { hp: 900 }); let min = 9; const t2 = __until(() => { min = Math.min(min, __d(b, Engine.cam)); return __mv(b) === 'between'; }, 2); return [L, at, PR.st.steps - s, t, t2, +min.toFixed(2)]; });
      J(r); assert.ok(r[0][0] === 'between' && r[0][1] <= 0.52 && r[1][1] < -1.2 && Math.abs(r[1][0]) > 0.3 && r[2] === 1 && r[3] >= 0 && r[3] < 0.7 && r[4] > 0 && r[4] < 1.3 && r[5] > 0.55, JSON.stringify(r));
    });
    await step('he folds half a beat after the blow; below a third he hums; and a blow of his own is not broken off by it', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, 1.2] }); __run(0.2); partyHurt(5); update(1 / 60); const a = __mv(e); __run(0.12); const b = __mv(e); __run(0.7); const c = PP.kept(e); G.party.hp = 10; __run(1); const d = PP.kept(e); G.party.hp = 60; __run(0.1); return [a, b, c, d, PP.kept(e)]; });
      J(r); assert.deepEqual(r, ['', 'hurt', '', 'hum', '']);
    });
    await step('a hand-press struck at him locks the arm: three seconds on one knee, no blow, no run, and not his death; once a fight', async () => {
      const r = await Q(() => { const o = {}, e = __stage('kaelen', { at: [0, -2] }), f = __foe('proctor', 0, -3, { hp: 9000 }); f.def = Object.assign({}, f.def, { speed: 0 }); __R = 0.1; const t = __until(() => __mv(e) === 'lock', 8); const h = f.hp, x = e.x; G.party.hp = 3; for (let i = 0; i < 8; i++) partyStruck(e.x, e.y, 1, 5, 9); o.hp = G.party.hp; o.id = G.party.id; partyAbility(); o.no = __said.some((q) => /will not answer/.test(q)) && G.party.cd === 0; __run(2.8); o.still = [f.hp === h, e.x === x, __mv(e)]; __run(0.3); G.party.hp = 60; o.after = __mv(e) !== 'lock'; const n = PR.st.locks; for (let i = 0; i < 60 * 8; i++) { G.party.hp = 60; update(1 / 60); } o.again = PR.st.locks - n; o.blows = f.hp < h; o.t = t; __R = null; return o; });
      J(r); assert.ok(r.t >= 0 && r.hp === 1 && r.id === 'kaelen' && r.no && r.still.join() === 'true,true,lock' && r.after && r.again === 0 && r.blows, JSON.stringify(r));
    });
    await step('told to wait with nothing near he sits, and measures with the string; told to come he is up; told to keep quiet he does nothing at all', async () => {
      const r = await Q(() => { const e = __stage('kaelen', { at: [0, 1.4], order: 'wait' }); __run(5); const a = PP.kept(e); __run(3); const b = PP.kept(e); const L = __acts(30, e).map((q) => q[0]); partyOrder('follow'); __run(0.1); const c = [PP.kept(e), __mv(e)]; const f = __foe('hound', 0, -3, { hp: 900 }); partyOrder('quiet'); __still(f); const q = __acts(3, e).map((k) => k[0]).join(); return [a, b, L.includes('string'), c, q, f.hp]; });
      J(r); assert.deepEqual(r, ['', 'sit', true, ['', ''], '', 900]);
    });

    // ---- Lyra
    await step('Lyra hums as she goes, once she has her voice, and is still when told; gives ground with her face to it, and never harms anything', async () => {
      const r = await Q(() => { let e = __stage('lyra', { at: [0, 1.4] }); __run(0.2); const no = PP.kept(e); e = __stage('lyra', { at: [0, 1.4], voice: true }); __run(0.2); const a = no + PP.kept(e); partyOrder('quiet'); __run(0.1); const b = PP.kept(e); partyOrder('follow'); const f = __foe('proctor', 0, 3, { hp: 900 }); f.def = Object.assign({}, f.def, { reach: 0.01, speed: 1.2 }); __until(() => __mv(e) === 'ground', 5); const y = e.y; __run(0.4); const o = [a, b, __mv(e), e.y < y, f.hp]; for (let i = 0; i < 600; i++) update(1 / 60); return o.concat(f.hp); });
      J(r); assert.deepEqual(r, ['hum', '', 'ground', true, 900, 900]);
    });
    await step('she whistles, and then points at the one it stopped; with her voice she sings, and it costs her', async () => {
      const r = await Q(() => { const go = (voice, foe, cal) => { const e = __stage('lyra', { at: [1, 0.5], voice }); const f = foe && __foe(cal ? 'hound' : 'proctor', 0, -5, { hp: 900, state: 'idle', guard: true }); __run(0.1); partyAbility(); const st = f && f.stun > 1; const L = __acts(5, e).filter((q) => q[0]); return [L, !!st, f ? f.hp : 0, f && f.dead]; }; return [go(false, true, true), go(false, false), go(true, true, true)]; });
      J(r); assert.deepEqual(r[0][0].map((q) => q[0]), ['whistle', 'point']); assert.ok(r[0][1] && r[0][2] === 900); assert.deepEqual(r[1][0].map((q) => q[0]), ['whistle']); assert.deepEqual(r[2][0].map((q) => q[0]), ['sing', 'cost']); assert.ok(r[2][1] && Math.abs(r[2][0][0][1] - 2.6) < 0.1);
    });
    await step('for the tending breath she comes to you first; and if she cannot get to you it still comes', async () => {
      const r = await Q(() => { const go = (dy, wall) => { const e = __stage('lyra', { at: [0, dy], order: wall ? 'wait' : 'follow' }); const p = G.player; p.hpMax = 100; p.hp = 30; e.healT = 0; if (wall) { __post(0, dy - 0.65, 0.5); __post(-0.7, dy - 0.4, 0.5); __post(0.7, dy - 0.4, 0.5); } let d = -1, t = 0, k = ''; for (; t < 240 && d < 0; t++) { update(1 / 60); if (p.hp >= 42) { d = __d(e, Engine.cam); k = __mv(e); } } return [+d.toFixed(2), +(t / 60).toFixed(2), k, p.hp]; }; return [go(4), go(4, true), go(1)]; });
      J(r); assert.ok(r[0][0] <= 1.2 && r[0][1] < 1.4 && r[0][2] === 'breathe' && r[0][3] === 42, 'comes'); assert.ok(r[1][0] > 1.5 && r[1][1] < 1.7 && r[1][2] === 'breathe' && r[1][3] === 42, 'from there'); assert.ok(r[2][1] < 0.1, 'at once');
    });
    await step('something heavy drawn back behind her, and she goes flat: the picture only', async () => {
      const r = await Q(() => { const e = __stage('lyra', { at: [0, 1.4], order: 'quiet' }); G.party.order = 'wait'; e.facing = -Math.PI / 2; const f = __foe('golem', 0, 3, { hp: 900 }); f.def = Object.assign({}, f.def, { machine: null, speed: 0 }); f.s200 = 'wind'; f.s200n = 1e6; const hp = G.party.hp; const n = PR.st.drops; __c.hurtT = 99; for (let i = 0; i < 4; i++) { f.s200 = 'wind'; partyTick(1 / 60); } const g = __stage('lyra', { at: [0, 1.4], order: 'wait' }); g.facing = Math.PI / 2; const h = __foe('golem', 0, 3, { hp: 900 }); h.s200 = 'wind'; const m = PR.st.drops; g.hurtT = 99; partyTick(1 / 60); return [m - n, PR.st.drops - m, hp === 40]; });
      J(r); assert.deepEqual(r, [1, 0, true]);
    });

    // ---- down
    await step('down: the rules let go of them at once, and they are seen to fall for a second and a half; the camp waits for it; no save keeps it, and no other map', async () => {
      const r = await Q(() => { const o = {}; for (const who of ['kaelen', 'lyra']) { const e = __stage(who, { at: [0, -1.5], keep: (q) => __camp.includes(q) }); for (const q of __camp) if (!G.ents.includes(q)) G.ents.push(q); partyCampNpcs(); const camp = __camp.find((q) => q.id === who + '_dw'); G.party.hp = 1; partyHurt(5); const at = [G.party.id, G.party.downed[who], partyEnt(), G.ents.includes(e), __mv(e), camp.hidden]; const s = snapshotGame(), t = JSON.stringify(s); __run(1.2); const mid = [G.ents.includes(e), __mv(e), Engine.pick(G.ents, 3) === e]; __run(0.5); o[who] = [at, /companion_down/.test(t), s.party.id, mid, G.ents.includes(e), !!camp.hidden]; }
        const e = __stage('kaelen', { at: [0, -1.5] }); G.party.hp = 1; partyHurt(5); loadMap('belfry'); G.state = 'play'; loadMap('deepwoods'); G.state = 'play'; o.map = [G.ents.includes(e), PR.ghosts.length]; const e2 = __stage('kaelen', { at: [0, -1.5] }), s = snapshotGame(); G.party.hp = 1; partyHurt(5); restoreGame(s); G.state = 'play'; o.load = [G.party.id, G.ents.filter((q) => q.sprite === 'kaelen' && !q.hidden).length, PR.ghosts.length]; return o; });
      J(r); for (const w of ['kaelen', 'lyra']) { assert.deepEqual(r[w], [[null, true, null, true, 'down', true], false, null, [true, 'down', false], false, false], w); } assert.deepEqual(r.map, [false, 0]); assert.deepEqual(r.load, ['kaelen', 1, 0]);
    });

    // ---- the ring
    await step('at the ring he is seen to come out of the dark at a run and strike on the stroke; the kill is when it was; he kneels a yard off, and is gone with the cards', async () => {
      const r = await Q(() => { const o = {}; const go = (withHim) => { __stage(withHim ? 'kaelen' : null, { x: RING.cx, y: RING.cy, at: [0, 1] }); const f = G.flags, c = codaClose, b = ringBoots; Object.assign(f, { lyra_voice: true, ring_set: true, ring_go: true, coda_go: true, ring_fight: true, coda_done: false, ring_t: 0.01, ring_w: 0, ring_clock: 0, ring_said: 0, ring_sung: false, aegis_follow: false }); const cards = []; const se = showEvent; showEvent = (t, x, ch) => { cards.push([t, ch]); }; const w = hydrate({ kind: 'enemy', type: 'wearer_coda', x: RING.bx, y: RING.by - 1.2 }); w.ring = true; w.state = 'passive'; G.ents.push(w); const mate = withHim ? partyEnt() : null, L = [], him = () => G.ents.find((q) => q.m229ring); let t = 0, first = -1, d0 = 0, big = 0, px = null; for (; t < 60 * 8 && !cards.length; t++) { ringTick(1 / 60); PP.tick(1 / 60); const k = him(); if (k) { if (first < 0) { first = t; d0 = __d(k, w); } const m = __mv(k); if (L[L.length - 1] !== m) L.push(m); if (px) big = Math.max(big, Math.hypot(k.x - px[0], k.y - px[1])); px = [k.x, k.y]; } } const k = him(); const res = { kill: +(t / 60).toFixed(2), seen: +((t - first) / 60).toFixed(2), d0: +d0.toFixed(1), d1: +__d(k, w).toFixed(2), L, big: +big.toFixed(2), mate: mate ? mate.hidden : null, north: k.y < w.y, dead: w.dead }; cards[0][1][0].f(); res.knee = [PP.kept(k), +Math.hypot(k.x - RING.bx, k.y - RING.by).toFixed(2)]; cards[1][1][0].f(); res.gone = !him(); res.back = mate ? mate.hidden : null; showEvent = se; f.ring_fight = f.ring_go = f.coda_go = f.coda_done = false; return res; }; o.alone = go(false); o.with = go(true);
        // a slow machine that steps over the whole of it, and the night put back in the middle
        __stage(null, { x: RING.cx, y: RING.cy }); const w = __still(__foe('hound', 0, -3)); PR.ring(1.1, w); const had = G.ents.some((q) => q.m229ring); ringReset(true); o.reset = [had, G.ents.some((q) => q.m229ring)]; return o; });
      J(r); for (const k of ['alone', 'with']) { const q = r[k]; assert.ok(Math.abs(q.kill - 4.02) < 0.06 && q.seen > 1.1 && q.seen < 1.3 && q.d0 > 5 && q.d1 < 1 && q.L.join() === 'run,strike' && q.big < 0.3 && q.north && q.dead && q.knee[0] === 'kneel' && q.knee[1] > 0.8 && q.knee[1] < 1.2 && q.gone, k + JSON.stringify(q)); } assert.deepEqual([r.with.mate, r.with.back], [true, false]); assert.deepEqual(r.reset, [true, false]);
    });

    await step('and with the Aegis there it stops him six yards into his run, its hand on the glass arm; it lets him go in time, the kill is when it was, and its own blow falls behind the card', async () => {
      const r = await Q(() => { __stage(null, { x: RING.cx, y: RING.cy, at: [0, 1] }); const f = G.flags, c = codaClose, b = ringBoots; Object.assign(f, { lyra_voice: true, ring_set: true, ring_go: true, coda_go: true, ring_fight: true, coda_done: false, ring_t: 0.01, ring_w: 0, ring_clock: 0, ring_said: 0, ring_sung: false, aegis_follow: true, cloak_given: true });
        const cards = [], said = []; const se = showEvent, ms = msg; showEvent = (t, x, ch) => { cards.push([t, ch, x]); G.state = 'event'; }; msg = (t) => said.push(t); const w = hydrate({ kind: 'enemy', type: 'wearer_coda', x: RING.bx, y: RING.by - 1.2 }); w.ring = true; w.state = 'passive'; G.ents.push(w);
        const at = (k) => G.ents.find((q) => q.m229ring && q.sprite === k), L = [], A = []; let t = 0, held = 0, d = 0, da = 0, cheek = 0, big = 0, px = null; for (; t < 60 * 8 && !cards.length; t++) { G.state = 'play'; ringTick(1 / 60); PP.tick(1 / 60); const k = at('kaelen'), a = at('aegis'); if (!k) continue; const m = __mv(k), v = a && a.m203as; if (L[L.length - 1] !== m) L.push(m); if (A[A.length - 1] !== v) A.push(v); if (px) { const q = Math.hypot(k.x - px[0], k.y - px[1]); big = Math.max(big, q); if (q < 1e-6 && v === 'arm') { held++; d = __d(k, w); da = __d(k, a); } } px = [k.x, k.y]; if (w._p19wind) cheek++; }
        const o = { kill: +(t / 60).toFixed(2), L, A, held: +(held / 60).toFixed(2), d: +d.toFixed(2), da: +da.toFixed(2), cheek: cheek > 60, big: +big.toFixed(2), d1: +__d(at('kaelen'), w).toFixed(2), dead: w.dead, text: /stood in his way/.test(cards[0][2]) && /The great hand opened\./.test(cards[0][2]) && /three words long/.test(cards[0][2]), said: said.some((x) => /Nothing came/.test(x)) && said.some((x) => /great hand opened/.test(x)) };
        const a = at('aegis'); let hit = 0; for (let i = 0; i < 180; i++) { ANIM.last = performance.now() / 1000 - 1 / 60; animFrame(); if (!hit && a.m203as === 'arm') hit = i; } o.behind = hit > 0; o.da2 = +Math.hypot(a.x - w.x, a.y - w.y).toFixed(2); cards[0][1][0].f(); o.over = /its left hand open and nothing in it/.test(cards[1][2]) && a.m203as === 'stepIn' && a.m203u === 0 && Math.hypot(a.x - RING.bx, a.y - RING.by) < 2; cards[1][1][0].f(); o.gone = !at('aegis') && !at('kaelen'); showEvent = se; msg = ms; G.state = 'play'; f.ring_fight = f.ring_go = f.coda_go = f.coda_done = f.aegis_follow = false; return o; });
      J(r); assert.ok(Math.abs(r.kill - 4.02) < 0.06 && r.held > 1.3 && r.d > 2.2 && r.da < 1.1 && r.cheek && r.big < 0.3 && r.d1 < 1 && r.dead, JSON.stringify(r)); assert.deepEqual(r.L, ['run', 'strike', 'hurt', 'run', 'strike']); assert.ok(r.A[0] === 'walk' && r.A.includes('arm') && r.text && r.said && r.behind && r.da2 < 1.5 && r.over && r.gone, JSON.stringify(r));
    });

    await step('the same fight twice is the same fight, and no picture has a hand in it', async () => {
      const r = await Q(() => { const go = () => JSON.stringify(__bout('kaelen', ['proctor', 'hound', 'legionnaire'], 3, { abil: true, max: 30 })); go(); const a = go(), b = go(), k = PEOPLE229.act; PEOPLE229.act = () => false; const c = go(); PEOPLE229.act = k; return [a, b, c]; });
      J(r); assert.equal(r[0], r[1]); assert.equal(r[0], r[2]);
    });
    await step('what he does keeps the game as it was: his kills and their time within the bench', async () => {
      const r = await Q(() => __table('kaelen', [['hounds', ['hound', 'hound']], ['golem', 'golem'], ['warden', 'warden']], 6, {})); J(r);   // (before Phase 229, twelve fights each: 7.4, 9.8 and 13.1 seconds)
      for (const [i, lo, hi] of [[0, 5.5, 9.5], [1, 8, 12], [2, 10, 14.5]]) assert.ok(r[i][1] >= lo && r[i][1] <= hi && r[i][2] >= (i ? 1 : 2), JSON.stringify(r[i]));
    });
  } finally { await browser.close(); }
  assert.deepStrictEqual(errors, []);
  console.log(`${passed} passed, ${failed} failed`); if (failed) process.exit(1);
})().catch((e) => { console.error('FAIL pair229: ' + (e.stack || e.message)); process.exit(1); });
