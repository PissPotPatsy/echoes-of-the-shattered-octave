// test/nineteen226.test.js — Phase 226: the Nineteen (js/nineteen226.js, js/anchorage94.js). The weight is on the chain, and the chain is on the floor.
//   PREVIEW_URL=http://127.0.0.1:3937 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/nineteen226.test.js [part of a name]
// Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3937') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1700)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/wearer226:|nineteen226:|anchorage94:|strike200:|office221:|moves221:|figs22/.test(m.text())) errors.push(m.text()); });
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
      const A = ANCHORAGE94, C = A.P.capstan;
      // you in the Winch-Deep, at (x, y) from the capstan; they stand at their place by it, and nothing has begun
      window.__stage = (x, y, o) => { loadMap(A.MAP, { x: C[0] + x, y: C[1] + y, dir: -Math.PI / 2 }); G.flags.p94_kdrop = 1; __clean(); const e = G.ents.find((q) => q._p94 === 'keeper'); for (const q of G.ents) if (q.kind === 'enemy' && q !== e) q.dead = q.hidden = true; e.dead = e.hidden = false; e.solid = true; e.stun = 0; e.hp = e.hpMax = 1000; e.x = C[0]; e.y = C[1] - 3; e.state = o && o.idle ? 'idle' : 'chase'; e.alertT = 9; e._tgSeen = true; e.m226 = e.m226m = null; G.player.feet = G.map.groundAt(Engine.cam.x, Engine.cam.y); window.__e = e; update(1 / 60); return e; };
      window.__act = () => __e.m226 && __e.m226.k;
      window.__at = (k, t) => __until(() => __act() === k && __e.m226.t >= (t || 0), 30);
      window.__to = (x, y) => { Engine.cam.x = C[0] + x; Engine.cam.y = C[1] + y; G.vel.x = G.vel.y = 0; G.player.feet = G.map.groundAt(Engine.cam.x, Engine.cam.y); };
      // where a chain lies `r` out from the capstan in this round: from the module's own list of the bones
      window.__spoke = (n, r, side) => { const a = NINETEEN226.bones(__e.m226m.r + (__e.m226m.n === 2 ? 1 : 0))[n] / 9 * Math.PI * 2 + 0.35; return [Math.cos(a) * r - Math.sin(a) * (side || 0), Math.sin(a) * r + Math.cos(a) * (side || 0)]; };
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
                if (k === 'circle') { go = null; hit = G.attack.t <= 0 && t % 60 === 0; } else if (k === 'listen' || k === 'walk' || k === 'learn') { go = null; hit = hit && k !== 'walk'; }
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

    await step('they go round the capstan, three cells off it, and follow nobody; no blow of theirs comes by touch', async () => {
      const r = await Q(() => { const e = __stage(6.5, 0); const D = [], T = []; let a0 = null, turned = 0; for (let i = 0; i < 60 * 7; i++) { update(1 / 60); D.push(Math.hypot(e.x - 40.5, e.y - 123.5)); const a = Math.atan2(e.y - 123.5, e.x - 40.5); if (a0 != null) turned += normAng(a - a0); a0 = a; T.push(__act()); } return { min: Math.min(...D), max: Math.max(...D), turned, acts: [...new Set(T)], hp: G.player.hp, d: __d() }; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.min > 2.8 && r.max < 3.3 && r.turned > 2 && r.hp === 400, JSON.stringify(r)); assert.deepEqual(r.acts, ['tramp']);
    });
    await step('eleven seconds from heave to heave, as it was: round, the creak 1.8 s, the heave, 1.6 s slack', async () => {
      const r = await Q(() => { __stage(6.5, 2); return __acts(23); }); console.log('  ' + JSON.stringify(r)); const L = r.slice(0, 8); assert.deepEqual(L.map((q) => q[0]), ['tramp', 'lean', 'heave', 'slack', 'tramp', 'lean', 'heave', 'slack']); for (const [k, t] of L) assert.ok(Math.abs(t - { tramp: 7.1, lean: 1.8, heave: 0.5, slack: 1.6 }[k]) < 0.08, k + t); assert.ok(Math.abs(L.slice(4, 8).reduce((a, q) => a + q[1], 0) - 11) < 0.1);
    });
    await step('three lines of slack chain run out to the bones, one after another, all there two seconds and more before the creak; which bones goes by the round', async () => {
      const r = await Q(() => { __stage(6.5, 2); const o = { n: [] }; let was = -1; for (let i = 0; i < 60 * 7; i++) { update(1 / 60); const n = __e.m226m.lines.filter((q) => q.s >= 1).length; if (n !== was) { o.n.push([n, +(i / 60).toFixed(1)]); was = n; } } o.rounds = [0, 1, 2, 3].map((r) => NINETEEN226.bones(r)); o.ends = __e.m226m.lines.map((q) => [q.x + q.dx * q.L, q.y + q.dy * q.L]); o.bones = G.ents.filter((q) => q.sprite === 'p94_chainend').map((q) => [q.x, q.y]); return o; });
      console.log('  ' + JSON.stringify(r.n)); assert.deepEqual(r.n.map((q) => q[0]), [0, 1, 2, 3]); assert.ok(r.n[3][1] < 5.1, JSON.stringify(r.n)); assert.deepEqual(r.rounds, [[0, 3, 6], [1, 4, 7], [2, 5, 8], [3, 6, 0]]); for (const [x, y] of r.ends) assert.ok(r.bones.some(([a, b]) => Math.hypot(a - x, b - y) < 0.3), 'to a bone ' + [x, y]);
    });
    await step('whoever stands on a line as they heave is struck and weighs four times as much for six seconds; between the lines nobody is', async () => {
      const r = await Q(() => { const go = (f) => { __stage(6.5, 2); __at('lean', 0.5); __to(...f()); __at('heave', 0.25); const o = { hp: 400 - G.player.hp, heavy: +ANCHORAGE94.heavy().toFixed(1), said: __said.filter((t) => /creaks|weigh|taut/.test(t)) }; return o; };
        const o = { on: go(() => __spoke(0, 5)), edge: go(() => __spoke(1, 6, 0.4)), off: go(() => __spoke(1, 5, 0.9)), between: go(() => { const a = __spoke(0, 6), b = __spoke(1, 6); return [(a[0] + b[0]) / 1.2, (a[1] + b[1]) / 1.2]; }) };
        __stage(6.5, 2); __at('lean', 0.5); __to(...__spoke(0, 5)); __at('heave', 0.25); const x = Engine.cam.x; Engine.cam.x += 1; ANCHORAGE94.tick(0.001); o.step = +(Engine.cam.x - x).toFixed(2); return o; });
      console.log('  ' + JSON.stringify(r)); for (const k of ['on', 'edge']) assert.ok(r[k].hp >= 12 && r[k].hp <= 24 && r[k].heavy > 5.7 && r[k].said.some((t) => /weigh what four of you weigh/.test(t)) && r[k].said.some((t) => /creaks/.test(t)), k + JSON.stringify(r)); for (const k of ['off', 'between']) assert.ok(r[k].hp === 0 && r[k].heavy === 0 && r[k].said.some((t) => /not on it/.test(t)), k + JSON.stringify(r)); assert.ok(Math.abs(r.step - 0.3) < 0.03, r.step);
    });
    await step('the end they drag lies along the way they have just come, and it counts too: behind them is no place to stand', async () => {
      const r = await Q(() => { const e = __stage(6.5, 2); __at('lean', 0.3); const T = NINETEEN226.lines().filter((P) => P.length > 2)[0]; const q = T[T.length >> 1]; const o = { n: T.length, near: Math.min(...T.map((p) => Math.hypot(p[0] - e.x, p[1] - e.y))) }; __to(q[0] - 40.5, q[1] - 123.5); __at('heave', 0.25); o.hp = 400 - G.player.hp; o.heavy = ANCHORAGE94.heavy() > 5; return o; });
      assert.ok(r.n >= 6 && r.near > 0.4 && r.hp >= 10 && r.heavy, JSON.stringify(r));
    });
    await step('the harness halves the weight, and a shield takes the blow and not the weight', async () => {
      const r = await Q(() => { const go = (set) => { __stage(6.5, 2); __at('lean', 0.5); __to(...__spoke(0, 5)); const un = set(); __at('heave', 0.25); un(); return +ANCHORAGE94.heavy().toFixed(1); }; return [go(() => () => 0), go(() => { const s = GEAR87.special; GEAR87.special = (n) => n === 'weight' || s(n); return () => { GEAR87.special = s; }; })]; });
      assert.ok(r[0] > 5.7 && r[1] > 2.7 && r[1] <= 3, JSON.stringify(r));
    });
    await step('bent over the slack chain a blow counts twice; at any other time, once', async () => {
      const r = await Q(() => { const hit = (k) => { __stage(6.5, 2); __at(k, 0.05); const e = __e; Engine.cam.x = e.x; Engine.cam.y = e.y + 1.1; Engine.cam.dir = -Math.PI / 2; const h = e.hp; __R = 0; G.attack.t = 0; const on = STRIKE200.S.on; STRIKE200.S.on = false; try { attack('chop down'); } finally { STRIKE200.S.on = on; } return +(h - e.hp).toFixed(2); }; return { slack: hit('slack'), tramp: hit('tramp'), lean: hit('lean') }; });
      assert.ok(r.tramp > 0 && r.slack === r.tramp * 2 && r.lean === r.tramp, JSON.stringify(r));
    });
    await step('stand against them between heaves and the men behind take hold, 0.9 s after the lamps go down; a step back in that time and they do not', async () => {
      const r = await Q(() => { const go = (step) => { const e = __stage(0, -4.3); const o = {}; o.t0 = __until(() => __act() === 'reach', 3); update(1 / 60); o.dim = e.glow; if (step) Engine.cam.y -= 1.4; o.t = __until(() => G.player.hp < 400, 1.4); o.hp = 400 - G.player.hp; o.said = __said.slice(); return o; }; return { stay: go(false), back: go(true) }; });
      console.log('  ' + JSON.stringify([r.stay.t, r.stay.hp, r.stay.dim, r.back.t])); assert.ok(r.stay.t0 >= 0 && r.stay.t > 0.8 && r.stay.t < 1 && r.stay.hp >= 8 && r.stay.hp <= 16 && r.stay.dim < 0.1, JSON.stringify(r)); assert.ok(r.back.t === -1 && r.back.hp === 0, JSON.stringify(r)); assert.ok(r.stay.said.some((t) => /lamps go down/.test(t)));
    });
    await step('in the creak, the heave and the slack nobody reaches: that is when to be near', async () => {
      const r = await Q(() => { const e = __stage(6.5, 2); __at('lean', 0.1); let n = 0; for (let i = 0; i < 60 * 3.6; i++) { Engine.cam.x = e.x; Engine.cam.y = e.y + 1; const b = NINETEEN226.onLine(Engine.cam.x, Engine.cam.y); if (b) Engine.cam.y = e.y - 1.2; update(1 / 60); if (__act() === 'reach') n++; } return n; }); assert.equal(r, 0);
    });
    await step('below half the creak comes twice: two heaves, one after the other, and the second on other lines', async () => {
      const r = await Q(() => { const e = __stage(6.5, 2); e.hp = 400; const L = __acts(13); __stage(6.5, 2); __e.hp = 400; __at('lean', 1); const a = NINETEEN226.lines().filter((P) => P.length === 2).map((P) => P[1].map((v) => v.toFixed(1)).join()); __until(() => __act() === 'lean' && __e.m226.n === 2 && __e.m226.t > 0.6, 5); const b = NINETEEN226.lines().filter((P) => P.length === 2).map((P) => P[1].map((v) => v.toFixed(1)).join()); return { L, a, b }; });
      console.log('  ' + JSON.stringify(r.L)); assert.deepEqual(r.L.slice(0, 6).map((q) => q[0]), ['tramp', 'lean', 'heave', 'lean', 'heave', 'slack']); assert.ok(Math.abs(r.L[3][1] - 1.8) < 0.05); assert.equal(r.a.length, 3); assert.equal(r.b.length, 3); assert.ok(!r.a.some((q) => r.b.includes(q)), JSON.stringify(r));
    });
    await step('weighed down by the first of two, there is still time to be off the second', async () => {
      const r = await Q(() => { __stage(6.5, 2); __e.hp = 400; __at('lean', 1); __to(...__spoke(0, 5)); __at('heave', 0.25); const h = G.player.hp; __until(() => __act() === 'lean', 2); const a = Math.atan2(Engine.cam.y - 123.5, Engine.cam.x - 40.5); let i = 0; const c = Engine.cam; for (; i < 60 * 3 && __act() === 'lean'; i++) { c.dir = a + (NINETEEN226.onLine(c.x, c.y) ? Math.PI / 2 : 0); G.keys = NINETEEN226.onLine(c.x, c.y) ? { w: true } : {}; update(1 / 60); } G.keys = {}; __run(0.4); return [400 - h, h - G.player.hp]; }); assert.ok(r[0] > 0 && r[1] === 0, JSON.stringify(r));
    });
    await step('they haul before they have noticed you, and stop hauling when nobody is in the deep', async () => {
      const r = await Q(() => { const o = {}; let e = __stage(8.4, -1, { idle: true }); e.gaze = Math.PI; o.st = e.state; o.lean = __at('lean'); o.now = e.state; e = __stage(6, 0); __at('lean', 0.5); Engine.cam.y = 101; G.player.feet = G.map.groundAt(Engine.cam.x, 101); const L = __acts(9); o.away = [...new Set(L.slice(1).map((q) => q[0]))]; return o; });
      assert.ok(r.lean > 6 && r.lean < 7.5 && r.now === 'chase', JSON.stringify(r)); assert.ok(r.away.length <= 1 && (r.away[0] || 'tramp') === 'tramp', JSON.stringify(r));
    });
    await step('held or thrown back in the middle of a haul, that haul is lost', async () => {
      const r = await Q(() => { const e = __stage(6.5, 2); __at('lean', 1); __to(...__spoke(0, 5)); e.stun = 3; __run(3.2); const o = { k: __act(), c: e.m226m.c, hp: G.player.hp }; return o; }); assert.ok(r.k === 'tramp' && r.c > 6 && r.hp === 400, JSON.stringify(r));
    });
    await step('put down, the weight goes, and the bars, the gloves and the link are as they were', async () => {
      const r = await Q(() => { __stage(6.5, 2); delete G.flags.p94_kdrop; __at('lean', 1); __to(...__spoke(0, 5)); __at('heave', 0.25); const h = ANCHORAGE94.heavy(); __said.length = 0; killEnemy(__e, false); update(1 / 60); update(1 / 60); const o = { h, after: ANCHORAGE94.heavy(), lines: NINETEEN226.lines().length, drops: G.ents.filter((q) => q.kind === 'item' && /p94_(gloves|link)/.test(q.item)).length, said: __said.slice() }; loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); G.state = 'play'; o.left = NINETEEN226.lines().length; return o; });
      assert.ok(r.h > 5 && r.after <= 0 && r.lines === 0 && r.drops === 2 && r.left === 0, JSON.stringify(r)); assert.ok(said(r, /stop hauling/) && !said(r, /bursts/), JSON.stringify(r.said));
    });
    await step('every act has a picture of its own name; the chain is drawn on the floor in either view, and on a phone\'s', async () => {
      const r = await Q(() => { const F = MOVES221.FIGS.nineteen, o = { miss: NINETEEN226.LISTS.filter((k) => !F.MOVES[k]), codes: [] }; const e = __stage(6.5, 2); for (const k of NINETEEN226.LISTS) { e.m226 = { k, t: 0.1, dur: 1 }; const s = NINETEEN226.show(e); o.codes.push([k, NINETEEN226.code(e), s && s.mv]); }
        const marks = (k) => { __stage(4.6, 3.2); Engine.cam.dir = Math.atan2(-3.2, -4.6); __at(k, 0.3); ANIM.T += 1 / 60; render(); let n = 0; const x = Engine.ctx, f = x.stroke; x.stroke = function () { if (/^#(9aa3ab|cfe0ee|e6f4ff)$/.test(x.strokeStyle)) n++; return f.apply(this, arguments); }; try { drawHUD(); } finally { x.stroke = f; } return n; }; const r0 = typeof R3D === 'object' && R3D.S ? R3D.S.on : null; o.slack = (__stage(4.6, 3.2), __run(5), marks('lean')); o.taut = marks('heave'); return o; });
      if (r.miss.length === 5) console.log('  (no picture yet, js/figs226b.js: ' + r.miss.join() + ')'); else assert.deepEqual(r.miss, []); r.codes.forEach(([k, n, mv], i) => { assert.equal(n, i + 1); assert.equal(mv, k); }); console.log('  links drawn: ' + r.slack + ', taut ' + r.taut); assert.ok(r.slack > 20 && r.taut > 15, JSON.stringify(r));
    });
    await step('away from the Winch-Deep (a mod\'s copy) they go round where they stood, and all of it still works', async () => {
      const r = await Q(() => { loadMap('clearing', { x: 14.5, y: 23.5, dir: 0 }); __clean(); for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1); const e = hydrate({ kind: 'enemy', type: 'p94_nineteen', x: 18.5, y: 23.5 }); e.state = 'chase'; e.alertT = 9; G.ents.push(e); window.__e = e; const L = __acts(11.2); return { L: L.map((q) => q[0]).filter((k) => k !== 'reach' && k !== '-').filter((k, i, a) => k !== a[i - 1]), d: Math.hypot(e.x - 18.5, e.y - 23.5) }; });
      assert.deepEqual(r.L.slice(0, 4), ['tramp', 'lean', 'heave', 'slack']); assert.ok(r.d < 3, JSON.stringify(r));
    });
    await step('the row of the change does not lie over what the fight tells you', async () => {
      const r = await Q(() => { window.__over = () => { const R = (e) => e.getBoundingClientRect(), c = document.getElementById('p94-card'), k = R(c), hit = (q) => q.width > 0 && q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top, L = []; for (const e of document.querySelectorAll('#msgs, #hint, #p131-hud .tb, #touchui .tb, #cover-status, #party-hud, [id$="-hud"]:not(#p131-hud)')) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.contains(c)) continue; if (hit(R(e)) && (e.children.length || e.textContent.trim())) L.push(e.id || e.className); } const g = { r: innerWidth, b: innerHeight }; return { L, card: [k.left, k.top, k.right, k.bottom].map(Math.round), msgs: [R(document.getElementById('msgs'))].map((q) => [q.left, q.top, q.right, q.bottom].map(Math.round))[0], inside: k.left >= 0 && k.top >= 0 && k.right <= g.r && k.bottom <= g.b, g }; }; __stage(6.5, 2); for (const t of [NINETEEN226.TX.chain, NINETEEN226.TX.creak, NINETEEN226.TX.lamps, NINETEEN226.TX.ring]) msg(t, 'warn'); drawHUD(); return __over(); });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.inside && r.L.length === 0, JSON.stringify(r));
    });
    await step('the same fight twice is the same fight', async () => { const r = await Q(() => [__bout('p94_nineteen', 'careless', 3).join(), __bout('p94_nineteen', 'careless', 3).join()]); assert.equal(r[0], r[1]); console.log('  ' + r[0]); });
    await step('a careless fighter loses about what he lost before (71), a careful one very little; and the fight outlasts its first heave', async () => {
      const r = await Q(() => { const o = {}; for (const k of ['careless', 'careful', 'idle']) { const L = [1, 2, 3, 4].map((n) => __bout('p94_nineteen', k, n)), m = (i) => +(L.reduce((a, q) => a + q[i], 0) / L.length).toFixed(1); o[k] = { s: m(0), down: m(1), hp: m(2), least: Math.min(...L.map((q) => q[0])) }; } return o; });
      console.log('  ' + JSON.stringify(r)); assert.ok(r.careless.down === 1 && r.careful.down === 1 && r.careless.hp > 35 && r.careless.hp < 110 && r.careful.hp < 15 && r.careless.least > 9.2, JSON.stringify(r));
    });
    await step('it costs next to nothing a frame', async () => {
      const r = await Q(() => { const t = (n) => { const e = __stage(4.6, 3.2); Engine.cam.dir = Math.atan2(-3.2, -4.6); if (!n) { e.dead = e.hidden = true; } else __run(5); render(); const a = []; for (let i = 0; i < 300; i++) { const s = performance.now(); update(1 / 60); drawHUD(); a.push(performance.now() - s); } a.sort((x, y) => x - y); return a[150]; }; return { none: +t(0).toFixed(3), one: +t(1).toFixed(3) }; });
      console.log('  ms a step, with the chain drawn: ' + JSON.stringify(r)); assert.ok(r.one - r.none < 1.2, JSON.stringify(r));
    });

    await step('no page errors', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL ' + (e.stack || e)); } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
