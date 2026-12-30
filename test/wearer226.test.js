// test/wearer226.test.js — Phase 226: and 228: a Wearer in the Trial of the Narrow (js/wearer226.js). Its voice is on one side of you and
// it comes from the other; it stops for a sound; and it learns.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/wearer226.test.js [part of a name]
// Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3937') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/wearer226:|nineteen226:|strike200:|office221:|moves221:|figs22/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Held');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0;
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__R = 0.99; Math.random = () => __R;                          // 0.99: no blow is slipped; 0: every swing of yours lands
      window.__clean = (o) => {
        G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; __R = 0.99; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0; G.rootWard = 0; G.glassLock = 0;
        const p = G.player; p.hpMax = p.hp = 400; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.attrs.Agility = 0; p.armor = {}; p.glassed = false; for (const w of ['sword', 'maul', 'mace', 'knife']) if (!p.weapons.includes(w)) p.weapons.push(w); __hold('sword'); for (const s of ['murmur', 'tending', 'fifth', 'root']) if (!p.songs.includes(s)) p.songs.push(s); G.attack.t = 0; G.song.t = 0;
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; __said.length = 0;
      };
      window.__hold = (w) => { G.player.weapon = G.player.weapons.indexOf(w); };
      window.__d = (e) => Math.hypot((e || __e).x - Engine.cam.x, (e || __e).y - Engine.cam.y);
      window.__k = (e) => { e = e || __e; const s = FIGHTS225.show(e); return e.stun > 0 ? 'stun' : !s ? '-' : s.mv || s.walk; };
      // step until fn() is true (or `max` seconds); returns the seconds, or -1
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return +(i / 60).toFixed(3); update(1 / 60); } return -1; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      // the acts gone through in `s` seconds, each with how long it lasted
      window.__acts = (s, e) => { const L = []; for (let i = 0; i < Math.round(s * 60); i++) { update(1 / 60); const k = __k(e); if (L.length && L[L.length - 1][0] === k) L[L.length - 1][1]++; else L.push([k, 1]); } return L.map(([k, n]) => [k, +(n / 60).toFixed(2)]); };
      window.__swing = (w) => { if (w) __hold(w); __R = 0; G.attack.t = 0; attack('chop down'); };
      window.__sing = (id) => { G.song.t = 0; G.attack.t = 0; castSong(id); };
      // you in the pit, looking north, with nobody else in it
      window.__stage = (o) => { o = o || {}; if (!G.maps.arena) G.maps.arena = buildArenaMap(); loadMap('arena', { x: o.x || 9, y: o.y || 12, dir: o.dir == null ? -Math.PI / 2 : o.dir }); for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].m203die) G.ents.splice(i, 1); __clean(); };
      // it stands `f` paces before you and `s` to your right, in the middle of circling
      window.__foe = (f, s, o) => { const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ kind: 'enemy', type: 'wearer', x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o || {})); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 1000; G.ents.push(e); window.__e = e; update(1 / 60); if (e.m226m && !(o && o.calls)) { e.m226m.says = 99; e.m226m.quiet = -99; } return e; };   // (it does not call by itself, unless told)
      window.__call = () => { __e.m226m.says = 0; update(1 / 60); };
      // where the voice is, and where it is, from where you stand: how far ahead, and to your right
      window.__sees = (x, y) => { const c = Engine.cam, dx = x - c.x, dy = y - c.y; return [dx * Math.cos(c.dir) + dy * Math.sin(c.dir), -dx * Math.sin(c.dir) + dy * Math.cos(c.dir)].map((v) => +v.toFixed(1)); };
      window.__act = () => __e.m226 && __e.m226.k;
      window.__at = (k, t) => __until(() => __act() === k && __e.m226.t >= (t || 0), 20);
      // it has heard you where you stand, and is about to go through that place: `x` cells you step aside in that time
      window.__taken = (x, t) => { __swing(); __R = 0.99; __at('take', t || 0.1); Engine.cam.x += x; __until(() => __act() !== 'take' || __e.m226.end, 4); return 400 - G.player.hp; };
      // ---- the bench: a fight fought by a stand-in for a player with a sword, who turns no faster than a thumb does (4 radians a second)
      //   careless  walks up to it, and swings until it is down
      //   careful   does what beats it (below); two: the same, with a second weapon turn about
      //   idle      does nothing for half a minute
      // gives [seconds, 1 if it is down, health lost, voice lost]
      window.__bout = (type, kind, n) => {
        const R0 = Math.random; let sd = 7919 * n + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
        const N = type === 'p94_nineteen', own = typeof FIGHTS225 !== 'undefined' && FIGHTS225.of({ def: ENEMIES[type] }), p = G.player, c = Engine.cam; G.keys = {}; for (let i = 0; i < 40; i++) { G.state = 'play'; update(1 / 60); }   // (what a blow of the last fight still held: gone)
        if (N) { loadMap('p94_anchorage', { x: 40.5 + (rnd() - 0.5) * 3, y: 116, dir: Math.PI / 2 }); } else { G.maps.arena = buildArenaMap(); loadMap('arena', { x: 9, y: 11.5, dir: -Math.PI / 2 }); }
        G.state = 'play'; G.dead = false; G.keys = {}; G.fadeT = 0; G.webT = 0; G.rootWard = 0; G.noise = 0; G.vel.x = G.vel.y = 0; G.song.t = 0; p.level = 1; p.xp = 0; p.armor = {}; p.glassed = false; p.hp = p.hpMax = 4000; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; for (const w of ['sword', 'mace']) if (!p.weapons.includes(w)) p.weapons.push(w); const hold = (w) => { p.weapon = p.weapons.indexOf(w); }; hold('sword'); G.attack.t = 0; UPG.blocking = false; p.attrs.Agility = 40;
        let e; if (N) { e = G.ents.find((q) => q._p94 === 'keeper'); e.dead = e.hidden = false; e.hp = e.hpMax = ENEMIES[type].hp; e.x = 40.5; e.y = 120.4; e.state = 'idle'; e.stun = 0; e.m222f = null; e.gaze = Math.PI / 2; } else { e = hydrate({ kind: 'enemy', type, x: 9 + rnd() - 0.5, y: 5 }); e.state = 'chase'; e.alertT = 20; e.elite = true; e.hp = e.hpMax = Math.round(e.hp * 1.25); G.ents.push(e); }
        Math.random = rnd; let lost = 0, voice = 0, t = 0, side = 1, sp = 0; const N0 = {};
        for (; t < 60 * (kind === 'idle' ? 30 : 200) && !e.dead; t++) {
          G.keys = {}; p.hp = 4000; p.voice = 50; const d = Math.hypot(e.x - c.x, e.y - c.y), a = Math.atan2(e.y - c.y, e.x - c.x), da = normAng(a - c.dir), s = own ? FIGHTS225.show(e) : null, k = s && (s.mv || s.walk);
          if (kind !== 'idle') {
            c.dir += clamp(da, -0.067, 0.067); const R = currentWeapon().reach + 0.2; let go = d > 1.15 && Math.abs(da) < 0.6 ? 'w' : null, hit = d < R && Math.abs(da) < 0.45;
            if (kind !== 'careless') {
              if (e.s200 === 'wind') { go = 's'; hit = false; }
              if (own && !N) { const o = e.m226; if (kind === 'two' && G.attack.t <= 0 && t % 90 === 0) hold(currentWeapon() === WEAPONS.sword ? 'mace' : 'sword');
                if (k === 'circle') { go = null; hit = G.attack.t <= 0 && t % 60 === 0; } else if (k === 'call' || k === 'walk') { hit = false; const off = -(c.x - o.x) * Math.sin(o.a) + (c.y - o.y) * Math.cos(o.a); side = off >= 0 ? 1 : -1; go = Math.abs(off) < 1.0 ? (side * Math.cos(normAng(c.dir - o.a)) > 0 ? 'd' : 'a') : null; }   // (across its line, whichever side the voice is on)
                else if (k === 'take' && !o.end) { hit = false; const off = -(c.x - o.x) * Math.sin(o.a) + (c.y - o.y) * Math.cos(o.a); side = off >= 0 ? 1 : -1; go = Math.abs(off) < 1.0 ? (side * Math.cos(normAng(c.dir - o.a)) > 0 ? 'd' : 'a') : null; } }
              if (own && N) { const m = e.m226m; const near = d < 2.15;
                if (k === 'lean' || k === 'heave') { const on = NINETEEN226.onLine(c.x, c.y) || [0.4, -0.4].some((q) => NINETEEN226.onLine(c.x + q, c.y) || NINETEEN226.onLine(c.x, c.y + q)); go = on ? (d > 1.7 ? 'w' : 'a') : null; }
                else if (k === 'slack') go = d > 1.25 && Math.abs(da) < 0.6 ? 'w' : null; else if (k === 'reach') { go = 's'; hit = hit && e.m226.t < 0.35; } else go = d > 2.3 && Math.abs(da) < 0.6 ? 'w' : d < 2.05 && !(m && m.rest > 0) ? 's' : m && m.rest > 0.5 && d > 1.5 && Math.abs(da) < 0.6 ? 'w' : null; }
            }
            if (go) G.keys = { [go]: true }; if (hit && G.attack.t <= 0) attack('slash right');
          }
          const hx = p.hp; update(1 / 60); G.state = 'play'; if (p.hp < hx) { lost += hx - p.hp; } if (p.voice < 50) voice += 50 - p.voice; for (const q of G.ents) if (q.kind === 'enemy' && q !== e) q.dead = q.hidden = true;
        }
        G.keys = {}; Math.random = R0; return [+(t / 60).toFixed(1), e.dead ? 1 : 0, Math.round(lost), Math.round(voice)];
      };
    });
    const said = (r, re) => r.said.some((t) => re.test(t));

    // ---- where it is, and where it is not
    await step('it is "A Wearer", in the fifth wave of the Trial alone, and killing it does not kill the story\'s', async () => {
      const r = await Q(async () => { const o = {}; __stage(); G.flags.arena_wave = 4; delete G.flags.wearer_dead; delete G.flags.wearer_other; delete G.flags.wearer_coda_dead; startArenaWave(); const e = G.ents.find((q) => q.kind === 'enemy' && !q.dead); o.name = e.def.name; o.type = e.type; o.best = GHOST18.bossName('wearer'); o.desc = e.def.desc; o.story = ENEMIES.wearer.name; o.coda = [ENEMIES.wearer_coda.name, ENEMIES.wearer_coda.own]; o.hp = e.hp; __run(0.1); __said.length = 0; const x = G.player.kills; killEnemy(e, false); __run(4); o.kills = G.player.kills - x; o.flag = !!G.flags.wearer_dead; o.other = !!G.flags.wearer_other; UPG.bestiary.wearer = UPG.bestiary.wearer || { seen: true, kills: 1 }; renderCodexModal('bestiary'); o.book = [...document.querySelectorAll('#modal-panel .slot')].map((q) => q.textContent).filter((t) => /Wearer/.test(t) && !/^\?/.test(t)); closeModal(); G.state = 'play'; o.said = __said.slice(); await new Promise((r) => setTimeout(r, 400)); o.title = __said.some((t) => /Trial Wave 5 cleared/.test(t)); o.trophy = HEARTH15.TROPHIES ? 1 : 0;
        const c = hydrate({ kind: 'enemy', type: 'wearer_coda', x: 4, y: 9 }); o.codaKeeps = !FIGHTS225.of(c); return o; });
      assert.equal(r.name, 'A Wearer'); assert.equal(r.story, 'The Wearer'); assert.equal(r.best, 'A Wearer', 'the line for your best time names no Wearer of the story\'s'); assert.ok(!/Tobin|Ashgrove|orchard/i.test(r.desc)); assert.deepEqual(r.coda, ['The Wearer', undefined].slice(0, r.coda.length)); assert.equal(r.hp, 113); assert.equal(r.kills, 1); assert.equal(r.flag, false, 'wearer_dead is the story\'s own'); assert.ok(r.other, 'it has a flag of its own'); assert.ok(r.book.length === 1 && /A Wearer/.test(r.book[0]) && !/Tobin/.test(r.book[0]), JSON.stringify(r.book)); assert.ok(r.title && r.codaKeeps, JSON.stringify(r)); assert.ok(said(r, /everybody it ever ate/), JSON.stringify(r.said)); console.log('  ' + JSON.stringify({ name: r.name, hp: r.hp }));
    });
    await step('it never says a name of the story\'s, and it asks nothing', async () => {
      const r = await Q(() => WEARER226.TX.says.concat(WEARER226.TX.desc)); for (const t of r) assert.ok(!/Tobin|Ashgrove|Lyra|orchard|reed|apple|\?/i.test(t), t); assert.ok(r.length >= 7);
    });
    // ---- circling
    await step('left alone it circles, five to seven cells off, and says nothing till it calls; it strikes nobody by touch', async () => {
      const r = await Q(() => { __stage({ y: 9 }); __foe(5, 0, { calls: true }); const D = [], o = {}; o.first = __until(() => { if (__act() === 'circle') D.push(__d()); return __act() !== 'circle'; }, 9); o.k = __act(); o.says = __said.filter((t) => /somebody says/.test(t)).length; o.min = Math.min(...D.slice(60)); o.max = Math.max(...D); __stage({ y: 9 }); __foe(5, 0); __run(2); __e.x = Engine.cam.x + 0.9; __e.y = Engine.cam.y; __run(3); o.touch = G.player.hp; return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.first > 1.8 && r.first < 2.4 && r.k === 'call' && r.says === 1 && r.min > 4 && r.max < 7.4 && r.touch === 400, JSON.stringify(r));
    });
    await step('the voice is never where it is: it is on the other side of you, you are told which, and it is so on the ground and to the ear', async () => {
      const r = await Q(() => { __stage({ y: 9 }); const heard = [], v = Audio_.sfx.voice; Audio_.sfx.voice = function () { const c = SPATIAL.current; heard.push(c && __sees(c.x, c.y)); return v.apply(this, arguments); }; const L = [[4, 0], [0, 4], [-4, 0], [0, -4], [3, 3]].map(([f, s]) => { const e = __foe(f, s); __said.length = 0; heard.length = 0; __call(); const m = WEARER226.marks()[0], q = [(/^[^,]*/.exec(__said.find((t) => /somebody says/.test(t)) || '') || [''])[0], __act(), __sees(e.x, e.y), m && __sees(m[0], m[1]), heard[0]]; G.ents.splice(G.ents.indexOf(e), 1); return q; }); Audio_.sfx.voice = v; return L; });
      console.log('  ' + JSON.stringify(r)); assert.deepEqual(r.slice(0, 4).map((q) => q[0]), ['Behind you', 'To your left', 'Ahead of you', 'To your right']); for (const [, k, e, m, h] of r) { assert.equal(k, 'call'); const a = Math.atan2(e[1], e[0]), b = Math.atan2(m[1], m[0]); assert.ok(Math.abs(Math.abs(a - b) - Math.PI) < 0.06 && Math.hypot(m[0], m[1]) > 2.8, JSON.stringify([e, m])); assert.deepEqual(h, m); }
    });
    await step('a voice out of sight is shown at the edge of the view, on its own side; one in sight is not', async () => { const r = await Q(() => { __stage({ y: 9 }); const c = Engine.cam; return [[3, 0], [0, 3], [0, -3], [-3, 0]].map(([f, s]) => WEARER226.where(c.x + Math.cos(c.dir) * f - Math.sin(c.dir) * s, c.y + Math.sin(c.dir) * f + Math.cos(c.dir) * s)); }); assert.deepEqual(r, [null, 'right', 'left', 'behind']); });
    await step('and on a phone, which shows only a part of the view, it is on the edge of what is shown', async () => { const r = await Q(() => { const P = PHONE131, f = P.full, v = P.vis; P.full = () => true; P.vis = () => ({ x0: 12, x1: 300, y0: 9, y1: 137.3 }); try { return ['left', 'right', 'behind'].map((w) => WEARER226.rim(w)); } finally { P.full = f; P.vis = v; } }); const n = (a, b) => Math.abs(a - b) <= 2; assert.ok(n(r[0].x, 12) && n(r[1].x, 300) && n(r[2].y, 137.3) && r[0].y > 40 && r[0].y < 100, JSON.stringify(r)); });
    // ---- it comes
    const come = (o) => Q((o) => { __stage({ y: 9, x: 9 }); const e = __foe(o.f == null ? 4 : o.f, o.s || 0); Engine.cam.dir += o.turn || 0; __said.length = 0; __call(); const V = [e.m226.x, e.m226.y], c = Engine.cam, r = { still: 0, tell: 0 }; const p = [e.x, e.y]; let t = 0, tk = -1; for (; t < 60 * 9; t++) { const k = __act(); if (k === 'call') r.still = Math.max(r.still, Math.hypot(e.x - p[0], e.y - p[1])); if (k === 'take' && tk < 0) tk = t; if (G.player.hp < 400 && r.hit == null) { r.hit = +(t / 60).toFixed(2); r.tell = +((t - tk) / 60).toFixed(2); } if (k === 'circle' || k === 'learn') break; const go = o.go, w = { voice: [V[0] - c.x, V[1] - c.y], away: [c.x - e.x, c.y - e.y], across: [-(V[1] - c.y), V[0] - c.x] }[go]; G.keys = {}; if (w && t >= (o.at || 0) * 60 && t < ((o.at || 0) + (o.sec || 9)) * 60 && Math.hypot(w[0], w[1]) > 0.2) { if (r.dir == null) r.dir = Math.atan2(w[1], w[0]); c.dir = go === 'across' ? r.dir : Math.atan2(w[1], w[0]); G.keys = { w: true }; } update(1 / 60); } G.keys = {}; r.lost = 400 - G.player.hp; r.voice = 60 - G.player.voice; r.took = +(t / 60).toFixed(2); r.end = [e.x, e.y]; r.V = V; r.said = __said.slice(); return r; }, o);
    await step('it stands still for 1.2 s, and then it comes to the voice, through you: stand, or walk to the voice, and it has you; go across, and it goes by', async () => {
      const o = {}; for (const [k, q] of [['stand', {}], ['voice', { go: 'voice', at: 0.3 }], ['across', { go: 'across', at: 0.8, sec: 0.5 }], ['late', { go: 'across', at: 2.0, sec: 0.5 }], ['side', { f: 1, s: 4 }]]) o[k] = await come(q); console.log('  ' + JSON.stringify(Object.entries(o).map(([k, r]) => [k, r.lost, r.hit, r.tell, r.took])));
      for (const k of ['stand', 'voice', 'side']) { assert.ok(o[k].lost >= 6 && o[k].lost <= 14 && o[k].voice > 7 && o[k].hit > 2.1 && o[k].tell > 0.88 && o[k].still === 0, k + JSON.stringify(o[k])); } for (const k of ['across', 'late']) assert.equal(o[k].lost, 0, k + JSON.stringify(o[k])); assert.ok(Math.hypot(o.stand.end[0] - o.stand.V[0], o.stand.end[1] - o.stand.V[1]) < 1.2, 'to the voice ' + JSON.stringify(o.stand)); assert.ok(said(o.stand, /not where the voice is.*Step across, or turn and strike it/) && said(o.across, /goes by you/), JSON.stringify(o.across.said));
    });
    await step('turn your back on the voice and meet it: a blow in the face as it comes breaks it off; when it knows that blow too well it comes on', async () => {
      const r = await Q(() => { const go = (n, turn) => { __stage({ y: 9 }); const e = __foe(4, 0); e.m226L = { 'w:sword': n }; __said.length = 0; __call(); __at('take', 0.15); Engine.cam.y -= 0.6; __swing('sword'); __until(() => !(G.attack.t > 0) || __act() !== 'take', 1); __R = 0.99; __until(() => __act() !== 'take' || e.m226.end, 3); return [__act(), 400 - G.player.hp, __said.some((t) => /You meet it/.test(t)), __said.some((t) => /comes on through it/.test(t))]; }; return [go(0), go(1), go(2)]; });
      console.log('  ' + JSON.stringify(r)); assert.deepEqual(r[0], ['learn', 0, true, false]); assert.equal(r[1][1], 0); assert.ok(r[2][1] > 0 && !r[2][2] && r[2][3], JSON.stringify(r));
    });
    // ---- listening
    await step('a swing within its hearing stops it dead for 2 s with its head to the sound; it does not go to it, but calls, and comes from the other side of the voice', async () => {
      const r = await Q(() => { __stage(); const e = __foe(6, 0); __said.length = 0; __swing(); const o = {}; o.k = (__until(() => __act() === 'listen', 1), __act()); const p = [e.x, e.y]; __run(0.6); o.face = Math.abs(normAng(e.m222f - Math.atan2(12 - e.y, 9 - e.x))); Engine.cam.x += 4; o.t = 0.6 + __until(() => __act() !== 'listen', 4); o.still = Math.hypot(e.x - p[0], e.y - p[1]); o.next = __act(); o.line = Math.abs(normAng(e.m226.a - Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x))); o.said = __said.slice(); return o; });
      assert.equal(r.k, 'listen'); assert.ok(Math.abs(r.t - 2) < 0.06 && r.still < 0.01 && r.face < 0.05 && r.next === 'call' && r.line < 0.03, JSON.stringify(r)); assert.ok(said(r, /turns its head to the sound/), JSON.stringify(r.said));
    });
    await step('one listening to a coming: swing without a stop and it comes all the same; and no sound stops it once it is coming', async () => {
      const r = await Q(() => { __stage({ y: 9 }); const e = __foe(5, 0); const o = { L: [] }; let last = null; for (let i = 0; i < 60 * 9; i++) { if (i % 20 === 0) WEARER226.sound(9, 9, 3, 'host'); update(1 / 60); const k = __act(); if (k !== last) { o.L.push(k); last = k; } } o.hp = 400 - G.player.hp; return o; }); console.log('  ' + JSON.stringify(r)); assert.deepEqual(r.L.slice(0, 5), ['listen', 'call', 'go', 'take', 'listen']); assert.ok(r.hp > 0);
    });
    await step('what it hears: a sword from six cells and not a knife; a run and not a walk; a Song further than either; nothing inside a silence', async () => {
      const r = await Q(() => { const go = (f, fn) => { __stage({ y: 14 }); __foe(f, 0); fn(); for (let i = 0; i < 30; i++) { update(1 / 60); if (__act() !== 'circle') return true; } return false; };
        const keys = (run) => () => { G.keys = run ? { a: true, shift: true } : { a: true }; };
        const o = { sword: go(6, () => __swing('sword')), knife: go(6, () => __swing('knife')), knifeNear: go(3.6, () => __swing('knife')), song: go(9, () => __sing('fifth')), far: go(11, () => __swing('sword')), walk: go(3, keys(false)) }; OFFICE221.rings.push({ x: 9, y: 14, t: 1, map: 'arena' }); o.hush = (() => { __stage({ y: 14 }); __foe(5, 0); OFFICE221.rings.push({ x: 9, y: 14, t: 1, map: G.mapId }); __swing('sword'); for (let i = 0; i < 20; i++) update(1 / 60); const k = __act(); OFFICE221.rings.length = 0; return k !== 'circle'; })();
        o.run = (() => { __stage({ y: 14 }); __foe(5, 0); updateNarrow(1 / 60, true, true); return __act() !== 'circle'; })(); return o; });
      assert.deepEqual(r, { sword: true, knife: false, knifeNear: true, song: true, far: false, walk: false, hush: false, run: true });
    });
    await step('a stone thrown past it turns its back to you, and so do the lure and a companion\'s voice; of two sounds together it takes the nearer', async () => {
      const r = await Q(() => { const o = {}; __stage({ y: 11 }); let e = __foe(4, 0); G.give('pebble', 2); G.throwReady = 0; Engine.cam.dir = 0; o.threw = throwDistraction('pebble'); Engine.cam.dir = -Math.PI / 2; o.stone = [__act(), e.m226m.s && e.m226m.s.who, +(e.m226m.s ? e.m226m.s.x : 0).toFixed(1)];
        __stage({ y: 11 }); e = __foe(3, 0); WEARER226.sound(9, 4, 3, 'stone'); __run(0.8); o.back = [__act(), isBehind(e, Engine.cam.x, Engine.cam.y)]; Engine.cam.y = e.y + 1.1; const h = e.hp; __swing('sword'); __until(() => e.hp < h, 1); o.three = h - e.hp; __stage({ y: 11 }); e = __foe(1.1, 0); const h2 = e.hp; __swing('sword'); __until(() => e.hp < h2, 1); o.one = h2 - e.hp;
        __stage({ y: 14 }); e = __foe(5, 0); DROWNED225.from(6, 11, () => addNoise(3)); o.friend = [__act(), e.m226m.s.who, e.m226m.s.x, e.m226m.s.y];
        WEARER226.sound(9, 14, 3, 'host'); o.further = e.m226m.s.who; __run(1.1); WEARER226.sound(9, 14, 3, 'host'); o.later = e.m226m.s.who; __stage({ y: 14 }); e = __foe(5, 0); WEARER226.sound(9, 14, 3, 'host'); WEARER226.sound(9, 10, 3, 'stone'); o.nearer = e.m226m.s.who; return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.threw && r.stone[0] === 'listen' && r.stone[1] === 'stone' && r.stone[2] > 12, JSON.stringify(r)); assert.deepEqual(r.back, ['listen', true]); assert.equal(r.three, r.one * 3); assert.deepEqual(r.friend, ['listen', 'friend', 6, 11]); assert.deepEqual([r.further, r.later, r.nearer], ['friend', 'host', 'stone']);
    });
    await step('with a post between, it cannot call after it has listened: it circles where the sound was, and a stone still stops it', async () => {
      const r = await Q(() => { __stage({ x: 11.5, y: 4.5, dir: 0 }); const e = __foe(4, 0); e.def = Object.assign({}, e.def, { speed: 0 }); e.m226m.c = { x: 3, y: 15 }; const o = { see: los(e.x, e.y, 11.5, 4.5) }; WEARER226.sound(11.5, 4.5, 3, 'host'); o.k = __act(); __run(2.1); o.then = __act(); o.c = [e.m226m.c.x, e.m226m.c.y]; __run(1); WEARER226.sound(15.5, 8, 3, 'stone'); o.stone = __act(); return o; });
      assert.deepEqual(r, { see: false, k: 'listen', then: 'circle', c: [11.5, 4.5], stone: 'listen' });
    });
    await step('put back to its circling by a blow after it has listened, with a post between, it is not deaf', async () => {
      const r = await Q(() => { __stage({ x: 11.5, y: 4.5, dir: 0 }); const e = __foe(4, 0); e.def = Object.assign({}, e.def, { speed: 0 }); e.m226 = { k: 'circle', t: 0, dur: 4 }; e.m226m.s = null; e.m226m.due = true; __run(0.5); WEARER226.sound(15.5, 8, 3, 'stone'); return [los(e.x, e.y, 11.5, 4.5), __act()]; }); assert.deepEqual(r, [false, 'listen']);
    });
    await step('five seconds without a sound, and it can hear you breathe, and does not wait to call: standing still is no answer', async () => {
      const r = await Q(() => { __stage({ y: 9 }); const e = __foe(5, 0); e.m226m.quiet = 0; const o = { t: __until(() => __act() === 'call', 9), said: __said.slice() }; o.hit = __until(() => G.player.hp < 400, 9); return o; });
      assert.ok(Math.abs(r.t - 5) < 0.1 && r.hit > 2 && said(r, /hear you breathe/), JSON.stringify(r));
    });
    // ---- taking
    await step('afterwards it stands where the voice was, 1.7 s, with its back to you', async () => {
      const r = await Q(() => { __stage(); const e = __foe(4, 0); __call(); __at('take'); __until(() => e.m226.end, 3); const o = { past: e.y - Engine.cam.y, behind: isBehind(e, 9, 12) }, p = [e.x, e.y]; o.spent = __until(() => __act() !== 'take', 3); o.moved = Math.hypot(e.x - p[0], e.y - p[1]); o.said = __said.slice(); return o; });
      console.log('  ' + JSON.stringify(Object.assign({}, r, { said: 0 }))); assert.ok(r.past > 2.5 && r.past < 4.2 && r.behind && Math.abs(r.spent - 1.7) < 0.1 && r.moved < 0.01, JSON.stringify(r)); assert.ok(said(r, /edges go soft/), JSON.stringify(r.said));
    });
    await step('step off its line in the tell and it goes by; a step along the line is no good; it does not turn', async () => {
      const r = await Q(() => { const one = (dx, dy) => { __stage(); __foe(4, 0); __call(); __at('take', 0.1); Engine.cam.x += dx; Engine.cam.y += dy; __until(() => __act() !== 'take', 4); return 400 - G.player.hp; }; return { stay: one(0, 0), little: one(0.4, 0), left: one(-0.8, 0), right: one(0.8, 0), back: one(0, 1) }; });
      assert.ok(r.stay > 0 && r.little > 0 && r.back > 0 && r.left === 0 && r.right === 0, JSON.stringify(r));
    });
    await step('a wall stops it, it never ends inside one, and you can always walk out from under it', async () => {
      const r = await Q(() => { const out = []; for (const [x, y] of [[9, 16.3], [1.5, 9], [16.4, 9], [3.4, 4.5], [14.6, 13.5], [9, 9]]) { __stage({ x, y }); const a = Math.atan2(9 - y, 9.01 - x); Engine.cam.dir = a; const e = __foe(3.4, 0); __call(); const k = __act(); __at('take'); __until(() => __act() !== 'take', 5); const c = Engine.cam, m = G.map, x0 = c.x, y0 = c.y; let best = 0; for (const q of ['w', 'a', 's', 'd']) { c.x = x0; c.y = y0; G.keys = { [q]: true }; __run(0.5); G.keys = {}; best = Math.max(best, Math.hypot(c.x - x0, c.y - y0)); } out.push([m.isBlocked(e.x | 0, e.y | 0), +best.toFixed(1), k]); } return out; });
      console.log('  ' + JSON.stringify(r)); for (const [b, d, k] of r) assert.ok(!b && d > 0.8, JSON.stringify([r, k]));
    });
    await step('it finds a line to call from wherever you stand in the pit', async () => {
      const r = await Q(() => { const bad = []; let n = 0; for (let y = 2.5; y < 16; y += 3.2) for (let x = 2.5; x < 16; x += 3.2) { __stage({ x, y }); if (solidAt(x, y, null)) continue; const e = __foe(0, 0, { calls: true }); e.x = 9; e.y = x === 9 && y === 9 ? 5 : 9; n++; const t = __until(() => __act() === 'take', 14); if (t < 0) bad.push([x, y, __act()]); } return { n, bad }; }); console.log('  ' + JSON.stringify(r)); assert.ok(r.n > 15 && r.bad.length === 0, JSON.stringify(r));
    });
    // ---- learning
    await step('the same weapon lands whole once, then six parts in ten, then three, and never less; another weapon begins again', async () => {
      const r = await Q(() => { __stage(); const e = __foe(1.1, 0), hit = (w) => { e.m226 = { k: 'circle', t: 0, dur: 4 }; e.m226m.s = null; e.x = 9; e.y = 10.9; e.m222f = e.gaze = Math.PI / 2; e.stun = 0; const h = e.hp; __swing(w); __until(() => e.hp < h || !(G.attack.t > 0), 2); const d = h - e.hp; __until(() => !(G.attack.t > 0), 2); return +d.toFixed(2); }; __said.length = 0; const o = { sword: [1, 2, 3, 4, 5].map(() => hit('sword')), mace: [1, 2].map(() => hit('mace')), again: hit('sword') }; o.said = __said.slice(); o.told = __said.map((t) => / lands on .* for (\d+)\.$/.exec(t)).filter(Boolean).map((m) => +m[1]); return o; });
      const w = r.sword[0]; console.log('  ' + JSON.stringify({ sword: r.sword, mace: r.mace })); assert.ok(w > 0); for (const [i, k] of [[1, 0.6], [2, 0.3], [3, 0.3], [4, 0.3]]) assert.equal(r.sword[i], Math.max(1, Math.round(w * k)), i + ' ' + JSON.stringify(r)); assert.ok(r.mace[1] === Math.round(r.mace[0] * 0.6) && r.again === Math.max(1, Math.round(w * 0.3)), JSON.stringify(r)); assert.deepEqual(r.told, r.sword.concat(r.mace, r.again), 'the number told is the number taken'); assert.ok(said(r, /learned the sound of that: Short Sword/) && said(r, /Six parts in ten/) && said(r, /never fewer/), JSON.stringify(r.said));
    });
    await step('a blow that misses teaches it nothing and leaves its health as it was', async () => {
      const r = await Q(() => { __stage(); const e = __foe(1.1, 0); e.m226m.quiet = -9; e.hp = 777.7; e.m226L = { 'w:sword': 2 }; __swing('sword'); __R = 0.99; __until(() => !(G.attack.t > 0), 2); return [e.hp, e.m226L['w:sword'], __said.some((t) => /You miss/.test(t))]; });
      assert.deepEqual(r, [777.7, 2, true]);
    });
    await step('it tilts its head the other way for half a second when it learns, and then goes on to the sound', async () => {
      const r = await Q(() => { __stage(); __foe(1.1, 0); __swing('sword'); __at('learn'); const t = __until(() => __act() !== 'learn', 2); return [t, __act()]; }); assert.ok(Math.abs(r[0] - 0.5) < 0.05 && r[1] === 'listen', JSON.stringify(r));
    });
    await step('struck from behind while it attends to a sound elsewhere, the blow counts three times; from the front, or while it circles, it does not', async () => {
      const r = await Q(() => { const hit = (k, g, n = 5) => { __stage(); const e = __foe(1.1, 0); e.m226 = { k, t: 0, dur: 9, a: g, L: 0, end: true, got: {} }; e.m226m.s = k === 'circle' ? null : { x: 9, y: 4, who: 'stone', t: 0 }; e.m226m.quiet = -9; e.m226L = { 'w:maul': n }; __hold('maul'); e.m222f = e.gaze = g; const h = e.hp; if (k === 'go') e.def = Object.assign({}, e.def, { speed: 0 }); __R = 0; attackNow(); return +(h - e.hp).toFixed(2); }; window.attackNow = () => { G.attack.t = 0; const on = STRIKE200.S.on; STRIKE200.S.on = false; try { attack('chop down'); } finally { STRIKE200.S.on = on; } };
        const N = -Math.PI / 2, F = Math.PI / 2; return { listen: hit('listen', N), call: hit('call', N), go: hit('go', N), take: hit('take', N), front: hit('listen', F), circle: hit('circle', N), whole: hit('listen', F, 0) }; });
      console.log('  ' + JSON.stringify(r)); for (const k of ['listen', 'call', 'go', 'take']) assert.equal(r[k], Math.round(r.whole * 0.9), k + JSON.stringify(r)); assert.ok(r.circle === r.front && r.front === Math.round(r.whole * 0.3) && r.front > 0, JSON.stringify(r));
    });
    // ---- its whistle
    await step('a Song: the first time it whistles it back wrong and nothing comes of it; the second it has it right, and the voice it cost you goes again', async () => {
      const r = await Q(() => { const o = {}; __stage({ y: 9 }); const e = __foe(3.5, 0); __said.length = 0; __sing('tending'); __at('whistle'); o.t = __until(() => __act() !== 'whistle', 2); o.after = __act(); o.v1 = G.player.voice; o.s1 = __said.slice(); __said.length = 0; e.m226 = null; e.m226m.s = null; e.m226m.due = false; G.player.voice = 60; e.hp = 500; __sing('tending'); __at('whistle'); o.heard = __said.some((t) => /exactly right/.test(t)); __until(() => __act() !== 'whistle', 2); o.v2 = G.player.voice; o.hp = e.hp; o.said = __said.slice(); return o; });
      assert.ok(Math.abs(r.t - 0.8) < 0.05 && r.v1 >= 52 && r.s1.some((t) => /back to you, wrong/.test(t)), JSON.stringify(r)); assert.ok(r.heard && Math.abs(r.v2 - 44) < 1 && r.hp === 514, JSON.stringify(r)); assert.ok(said(r, /Your own Song, turned on you/), JSON.stringify(r.said));
    });
    await step('the Falling Fifth turned holds your feet, the Root note turned takes its ward from you; a blow breaks the whistle off, and five cells is far enough', async () => {
      const r = await Q(() => { const go = (id, o) => { __stage({ y: 9 }); const e = __foe(o.f || 2, 0); e.m226L = { ['h:' + id]: 1 }; if (id === 'root') G.rootWard = 12; G.player.voice = 60; e.m226m.song = { id, right: true }; e.def = Object.assign({}, e.def, { fearless: true, speed: 0 }); e.m226m.s = { x: 9, y: 9, who: 'host', t: 0 }; e.m226 = { k: 'listen', t: 1.19, dur: 1.2 }; __at('whistle', 0.2); if (o.hit) { e.x = 9; e.y = 7.9; __R = 0; attackNow(); } __until(() => __act() !== 'whistle', 2); return [60 - G.player.voice, G.webT > 1, G.rootWard > 0]; };
        return { fifth: go('fifth', {}), root: go('root', {}), hit: go('fifth', { hit: true }), far: go('fifth', { f: 5.6 }) }; });
      assert.deepEqual(r.fifth, [12, true, false]); assert.deepEqual([r.root[0], r.root[2]], [10, false]); assert.deepEqual(r.hit, [0, false, false]); assert.deepEqual(r.far, [0, false, false]);
    });
    await step('the Falling Fifth stops it once, as it did, and never again', async () => {
      const r = await Q(() => { __stage(); const e = __foe(4, 0); __sing('fifth'); const a = e.stun; __until(() => !(e.stun > 0), 6); G.player.voice = 60; __said.length = 0; __sing('fifth'); return [a, e.stun > 0, __said.some((t) => /does not stop for it again/.test(t))]; }); assert.deepEqual(r, [4.5, false, true]);
    });
    await step('it keeps off glass and the Root note, as the rest of the Cacophony does', async () => {
      const r = await Q(() => { const go = (set) => { __stage({ y: 9 }); __foe(2, 0); set(); let m = 9; for (let i = 0; i < 60 * 14; i++) { if (i % 60 === 0) { set(); WEARER226.sound(9, 9, 3, 'host'); } update(1 / 60); if (i > 150) m = Math.min(m, __d()); } const h = G.player.hp; G.player.glassed = false; G.rootWard = 0; return [+m.toFixed(1), h]; }; return { glass: go(() => { G.player.glassed = true; }), root: go(() => { G.rootWard = 12; }) }; });
      assert.ok(r.glass[0] > 3 && r.root[0] > 3 && r.glass[1] === 400 && r.root[1] === 400, JSON.stringify(r));
    });
    // ---- its end
    await step('it bursts: three seconds of voices, a wall of sound that throws you back a step and does you no harm, and then bare ground', async () => {
      const r = await Q(() => { __stage({ y: 9 }); const e = __foe(2, 0); let v = 0; const s = Audio_.sfx.voice; Audio_.sfx.voice = function () { v++; return s.apply(this, arguments); }; __said.length = 0; const y = Engine.cam.y; killEnemy(e, false); const o = {}; update(1 / 60); o.n = WEARER226.bursts.length; o.t = __until(() => Engine.cam.y > y + 0.1, 3); __run(1); o.back = Engine.cam.y - y; o.hp = G.player.hp; o.end = __until(() => !WEARER226.bursts.length, 5); update(1 / 60); Audio_.sfx.voice = s; o.v = v; o.said = __said.slice(); o.left = G.ents.filter((q) => q.sprite === 'wearer' && q.corpse).length; return o; });
      console.log('  ' + JSON.stringify(Object.assign({}, r, { said: 0 }))); assert.ok(r.n === 1 && r.t > 0.3 && r.t < 0.6 && r.back > 0.7 && r.back < 1.6 && r.hp === 400 && r.v >= 6 && r.left === 0, JSON.stringify(r)); assert.ok(said(r, /nothing on the ground/), JSON.stringify(r.said));
    });
    // ---- it is held, it is left, it is seen
    await step('staggered in its tell it loses the take; and nothing is left of the fight on you when the map changes, or you die', async () => {
      const r = await Q(() => { const o = {}; __stage(); let e = __foe(4, 0); __call(); __at('take', 0.5); e.stun = 0.5; __run(0.7); o.k = __act(); o.hp = G.player.hp; __call(); __at('take', 0.2); loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; o.marks = WEARER226.marks().length; o.m = e.m226; __stage(); e = __foe(3, 0); G.dead = true; for (let i = 0; i < 300; i++) enemyUpdate(e, 1 / 60); o.dead = G.player.hp; G.dead = false; return o; });
      assert.ok(r.k !== 'take' && r.hp === 400 && r.marks === 0 && r.m === null && r.dead === 400, JSON.stringify(r));
    });
    await step('every act has a picture of its own name, and the mark on the ground is where the sound was, or the voice is', async () => {
      const r = await Q(() => { __stage(); const e = __foe(4, 0), F = MOVES221.FIGS.wearer, o = { miss: WEARER226.LISTS.filter((k) => !F.MOVES[k]), codes: [] }; for (const k of WEARER226.LISTS) { e.m226 = { k, t: 0.1, dur: 1 }; const s = WEARER226.show(e); o.codes.push([k, WEARER226.code(e), s && s.mv]); } e.m226 = { k: 'go', t: 0, dur: 1 }; o.go = [WEARER226.show(e), WEARER226.code(e)]; e.m226 = null; __swing(); __at('listen'); o.marks = WEARER226.marks(); return o; });
      if (r.miss.length === 7) console.log('  (no picture yet, js/figs226b.js: ' + r.miss.join() + ')'); else assert.deepEqual(r.miss, []);
      r.codes.forEach(([k, n, mv], i) => { assert.equal(n, i + 1); assert.equal(mv, k); }); assert.deepEqual(r.go, [{ walk: 'walk' }, 0]); assert.deepEqual(r.marks, [[9, 12, 0]]);
    });
    await step('the same fight twice is the same fight', async () => {
      const r = await Q(() => { const go = () => __bout('wearer', 'careless', 3).join(); const a = go(), b = go(); return [a, b]; }); assert.equal(r[0], r[1]); console.log('  ' + r[0]);
    });
    await step('two at once: each has its own mind, and what one learns the other has not heard', async () => {
      const r = await Q(() => { __stage(); const a = __foe(1.1, 0), b = __foe(6, 2); a.m226m.quiet = b.m226m.quiet = -9; __R = 0; attackNow(); return [a.m226L['w:sword'], !!(b.m226L && b.m226L['w:sword'])]; }); assert.deepEqual(r, [1, false]);
    });
    // ---- the measure of it
    await step('one weapon can still win; a careless fighter loses about what he lost before (93), a careful one very little, and a second weapon is quicker', async () => {
      const r = await Q(() => { const o = {}; for (const k of ['careless', 'careful', 'two', 'idle']) { const L = [1, 2, 3, 4].map((n) => __bout('wearer', k, n)), m = (i) => +(L.reduce((a, q) => a + q[i], 0) / L.length).toFixed(1); o[k] = { s: m(0), down: m(1), hp: m(2), voice: m(3) }; } return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.careless.down === 1 && r.careful.down === 1 && r.two.down === 1, JSON.stringify(r)); assert.ok(r.careless.hp > 45 && r.careless.hp < 130 && r.careful.hp < 15 && r.two.s < r.careful.s && r.careless.s < 60 && r.idle.hp > 0, JSON.stringify(r));
    });
    await step('it costs next to nothing a frame', async () => {
      const r = await Q(() => { const t = (n) => { __stage({ y: 9 }); if (n) __foe(5, 0); const a = []; for (let i = 0; i < 400; i++) { if (i % 90 === 0) WEARER226.sound(9, 9, 3, 'host'); const s = performance.now(); update(1 / 60); drawHUD(); a.push(performance.now() - s); } a.sort((x, y) => x - y); return a[200]; }; return { none: +t(0).toFixed(3), one: +t(1).toFixed(3) }; });
      console.log('  ms a step, with the view\'s marks: ' + JSON.stringify(r)); assert.ok(r.one - r.none < 0.5, JSON.stringify(r));
    });

    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
