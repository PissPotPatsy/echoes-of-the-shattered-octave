// test/guard230.test.js — Phase 230 A: the guard, the same in every hand (js/guard230.js, js/guard.js).
//   PREVIEW_URL=http://127.0.0.1:3981 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/guard230.test.js
// Seams: the real inputs (a key event, a faked controller, a finger on the Block button), update() stepped by hand,
// damagePlayer() as a foe's blow deals it, G.player's health and tiredness, msg() (what is said). Never starts a server.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3981') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 700)); } };

async function begin(page) {
  await page.goto(URL_);
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on') && G.state === 'title', null, { timeout: 180000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Held'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; closeModal();
    window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
    window.__R = 0.99; Math.random = () => __R;
    // an open field, nobody in it, the traveller whole; a foe if one is asked for, `a` radians off the way he looks
    window.__stage = () => {
      loadMap('clearing', { x: 12.5, y: 20.5, dir: -Math.PI / 2 }); G.state = 'play'; G.openPanel = null; G.dead = false; G.fadeT = 0; G.keys = {}; G.noise = 0; G.vel.x = G.vel.y = 0; G.touch.fx = G.touch.fy = 0; G.touch.run = false; __R = 0.99;
      for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal') G.ents.splice(i, 1);
      const p = G.player; p.hpMax = p.hp = 400; p.fat = 20; p.fatMax = 40; p.armor = {}; p.perks = {}; p.glassed = false; p.attrs.Agility = 0; G.attack.t = 0; G.song.t = 0; UPG.tutorial = false; UPG._ambT = 99;
      if (!p.weapons.includes('sword')) p.weapons.push('sword'); p.weapon = p.weapons.indexOf('sword');
      GUARD230.reset(); __said.length = 0; return p;
    };
    window.__foe = (type, d, a) => { const c = Engine.cam, t = c.dir + (a || 0), e = hydrate({ kind: 'enemy', type, x: c.x + Math.cos(t) * d, y: c.y + Math.sin(t) * d }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.hp = e.hpMax = 1000; G.ents.push(e); return e; };
    window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
    // a blow as a foe's own step deals it (e: whose; none: from in front)
    window.__blow = (dmg, e) => { const h = G.player.hp, gs = GUARD.state, w = gs.inMelee, f = gs.foe; gs.inMelee = true; gs.foe = e || null; try { damagePlayer(dmg, 'Test foe'); } finally { gs.inMelee = w; gs.foe = f; } return h - G.player.hp; };
    window.__key = (type, o) => window.dispatchEvent(new KeyboardEvent(type, Object.assign({ key: 'f', code: 'KeyF', bubbles: true }, o || {})));
    window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__padOn = (v) => { Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => (v ? [__pad] : []) }); };
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/guard230|guard:/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await begin(page);

    await step('F held keeps the guard up as long as it is held; let go, it comes down', async () => {
      const r = await Q(() => { __stage(); const o = {}; __key('keydown'); o.at0 = GUARD230.up(); __run(0.1); o.par = GUARD230.parrying(); __run(2); __key('keydown', { repeat: true }); __run(0.5); o.late = GUARD230.up(); o.latePar = GUARD230.parrying(); o.old = UPG.blocking && UPG.parryCool > 0; __key('keyup'); __run(1 / 30); o.down = !GUARD230.up() && !UPG.blocking; return o; });
      assert.deepEqual(r, { at0: true, par: true, late: true, latePar: false, old: true, down: true });
    });
    await step('the press parries, holding only blocks: half, or two thirds with a shield', async () => {
      const r = await Q(() => { const o = {}; let p = __stage(); __key('keydown'); __run(0.1); o.parry = __blow(12); __run(0.4); o.block = __blow(12); __run(3); o.later = __blow(12); __key('keyup'); p = __stage(); p.armor = { shield: 'a_kite' }; __key('keydown'); __run(0.6); o.shield = __blow(12); __key('keyup'); __run(0.1); o.open = __blow(12); return o; });
      assert.equal(r.parry, 0); assert.equal(r.block, 6); assert.equal(r.later, 6, 'held for seconds it still only blocks'); assert.equal(r.shield, 4); assert.equal(r.open, 12);
    });
    await step('it works in every preset, sparks or no sparks', async () => {
      const r = await Q(() => { const o = {}; for (const id of ['original', 'medium', 'cinematic']) { try { PRESETS.apply(id); } catch (e) { o[id] = String(e); continue; } __stage(); if (id !== 'medium') MOTION10.setSwitch('parry', false); __key('keydown'); __run(1); o[id] = GUARD230.up(); __key('keyup'); __run(0.1); MOTION10.setSwitch('parry', true); } PRESETS.apply('medium'); return o; });
      assert.deepEqual(r, { original: true, medium: true, cinematic: true });
    });
    await step('the key as it is rebound; not in a panel; a panel, a lost window or a rebinding lets it go', async () => {
      const r = await Q(() => { const o = {}, k0 = UPG.keybinds.block; __stage(); UPG.keybinds.block = 'g'; __key('keydown'); o.f = GUARD230.up(); __key('keydown', { key: 'g', code: 'KeyG' }); o.g = GUARD230.up(); __key('keyup', { key: 'G', code: 'KeyG' }); __run(0.6); o.gUp = GUARD230.up(); UPG.keybinds.block = k0;
        __stage(); G.state = 'panel'; __key('keydown'); o.panel = GUARD230.up(); G.state = 'play'; __stage(); __key('keydown'); __run(0.5); G.state = 'panel'; update(1 / 60); G.state = 'play'; __run(0.1); o.after = GUARD230.up(); __key('keyup');
        __stage(); __key('keydown'); __run(0.5); window.dispatchEvent(new Event('blur')); __run(0.1); o.blur = GUARD230.up(); __key('keyup'); return o; });
      assert.deepEqual(r, { f: false, g: true, gUp: false, panel: false, after: false, blur: false });
    });
    await step('letting go and pressing again is a new parry, but not sooner than 0.35 s after the last began; hammering turns no more than timing', async () => {
      const r = await Q(() => {
        const o = {}; const tap = () => { __key('keyup'); __key('keydown'); };
        __stage(); __key('keydown'); __run(0.2); tap(); o.soon = UPG.parryWindow; __run(0.2); tap(); __run(1 / 60); o.again = GUARD230.parrying(); __key('keyup');
        // what part of the time a hand that only hammers is parrying, at several paces, with the perk and without
        o.share = {}; for (const perk of [false, true]) for (const every of [6, 12, 22, 26, 36, 60, 90]) { const p = __stage(); if (perk) p.perks = { parry: true }; let n = 0; for (let i = 0; i < 1800; i++) { if (i % every === 0) tap(); update(1 / 60); if (GUARD230.parrying()) n++; } __key('keyup'); __run(0.1); o.share[(perk ? 'perk ' : '') + every] = n / 1800; }
        // a parry that turned a blow leaves the next one whole
        __stage(); __key('keydown'); __run(0.1); __blow(10); __run(0.3); tap(); o.after = UPG.parryWindow; __key('keyup'); return o;
      });
      assert.ok(r.soon <= 0.09, 'inside 0.35 s no new window: ' + JSON.stringify(r)); assert.ok(r.again, JSON.stringify(r));
      for (const [k, v] of Object.entries(r.share)) assert.ok(v <= (/perk/.test(k) ? 0.43 : 0.31), 'hammering every ' + k + ' frames parries ' + v + ' of the time: ' + JSON.stringify(r.share));
      assert.ok(Math.abs(r.after - 0.28) < 0.001, JSON.stringify(r));
    });
    await step('held, you walk at 55% and do not run, and tiredness does not come back', async () => {
      const r = await Q(() => { const go = (hold, run) => { const p = __stage(); G.keys = { w: true }; if (run) G.keys.shift = true; if (hold) __key('keydown'); __run(0.6); const y = Engine.cam.y; __run(0.5); const d = y - Engine.cam.y; __key('keyup'); G.keys = {}; __run(0.1); return d; };
        const o = { walk: go(false), held: go(true), ran: go(true, true) }; const rest = (hold) => { const p = __stage(); if (hold) __key('keydown'); const f = p.fat; __run(2); __key('keyup'); return p.fat - f; }; o.rest = rest(false); o.restHeld = rest(true); return o; });
      assert.ok(Math.abs(r.held / r.walk - 0.55) < 0.02, JSON.stringify(r)); assert.ok(Math.abs(r.ran / r.walk - 0.55) < 0.02, JSON.stringify(r)); assert.ok(r.rest > 2 && r.restHeld === 0, JSON.stringify(r));
    });
    await step('held, you cannot strike, and are told so; let go, you can; a tap that has turned a blow does not hold the answer back', async () => {
      const r = await Q(() => { const o = {}; __stage(); __foe('golem', 1); __key('keydown'); __run(0.5); attack('thrust'); __run(0.5); o.heldSwing = G.attack.t > 0 || !!STRIKE200.st.pend; o.said = __said.filter((t) => t === GUARD230.TX.lower).length; attack('thrust'); o.once = __said.filter((t) => t === GUARD230.TX.lower).length; __key('keyup'); __run(1 / 60); attack('thrust'); o.free = G.attack.t > 0; o.dropped = !GUARD230.up();
        __stage(); triggerBlock(); __run(0.05); __blow(10); attack('thrust'); o.riposte = G.attack.t > 0 && !GUARD230.up(); return o; });
      assert.deepEqual(r, { heldSwing: false, said: 1, once: 1, free: true, dropped: true, riposte: true });
    });
    await step('raised while a blow is only drawn back, the guard takes its place; the shield bash still goes from behind it', async () => {
      const r = await Q(() => { const o = {}; __stage(); const e = __foe('golem', 1); e.stun = 99; attack('chop down'); o.pend = !!STRIKE200.st.pend; __key('keydown'); __R = 0; __run(1); o.hurt = 1000 - e.hp; __key('keyup');
        const p = __stage(); p.armor = { shield: 'a_kite' }; const q = __foe('legionnaire', 1); q.stun = 99; __key('keydown'); __run(0.5); const n = ARMS12.st.bashes; attack('thrust'); o.bash = ARMS12.st.bashes - n; __run(1); __key('keyup'); return o; });
      assert.deepEqual(r, { pend: true, hurt: 0, bash: 1 });
    });
    await step('a blocked blow costs tiredness once, by its weight; with none left the guard breaks for 0.8 s, then comes up again', async () => {
      const r = await Q(() => { const o = {}; let p = __stage(); __key('keydown'); __run(0.5); let f = p.fat; __blow(8); o.light = f - p.fat; f = p.fat; __blow(20); o.heavy = f - p.fat; p.fat = 2; o.last = __blow(12); o.broken = GUARD230.broken(); o.up = GUARD230.up(); o.said = __said.filter((t) => t === GUARD230.TX.broke).length; o.full = __blow(12);
        attack('thrust'); o.arms = G.attack.t > 0; let t = 0; while (GUARD230.broken() && t < 200) { update(1 / 60); t++; } o.secs = t / 60; __run(0.1); o.back = GUARD230.up(); o.par = GUARD230.parrying(); __blow(12); o.said2 = __said.filter((x) => x === GUARD230.TX.broke).length; __key('keyup'); return o; });
      assert.equal(r.light, 5); assert.equal(r.heavy, 8); assert.equal(r.last, 6, 'the blow that breaks it is still blocked'); assert.ok(r.broken && !r.up); assert.equal(r.full, 12, 'open: the next lands whole'); assert.equal(r.arms, false);
      assert.ok(Math.abs(r.secs - 0.8) < 0.05, JSON.stringify(r)); assert.ok(r.back && !r.par, 'still held, it comes up again, and that is no parry: ' + JSON.stringify(r)); assert.ok(r.said === 1 && r.said2 === 1, 'told once: ' + JSON.stringify(r));
    });
    await step('it stops what comes from the front 120 degrees, and nothing from behind, parry or block', async () => {
      const r = await Q(() => { const at = (deg, wait) => { __stage(); const e = __foe('golem', 1, deg * Math.PI / 180); e.stun = 99; __key('keydown'); __run(wait); const d = __blow(12, e); __key('keyup'); return d; };
        const o = {}; for (const d of [0, 55, -55, 65, -65, 180]) { o['p' + d] = at(d, 0.1); o['b' + d] = at(d, 0.5); } return o; });
      assert.deepEqual(r, { p0: 0, b0: 6, p55: 0, b55: 6, 'p-55': 0, 'b-55': 6, p65: 12, b65: 12, 'p-65': 12, 'b-65': 12, p180: 12, b180: 12 });
    });
    await step('a foe\'s own step deals it so: a hound behind you bites through a held guard, one before you does not', async () => {
      const r = await Q(() => { const at = (a) => { const p = __stage(); const e = __foe('hound', 0.8, a); __key('keydown'); __run(0.45); let lost = 0, h = p.hp; const n = GUARD.state.blocked; for (let i = 0; i < 240 && !lost; i++) { e.x = Engine.cam.x + Math.cos(Engine.cam.dir + a) * 0.8; e.y = Engine.cam.y + Math.sin(Engine.cam.dir + a) * 0.8; update(1 / 60); lost = h - p.hp; } __key('keyup'); return { lost, blocked: GUARD.state.blocked - n }; }; return { front: at(0), back: at(Math.PI) }; });
      assert.ok(r.front.blocked === 1 && r.front.lost > 0, JSON.stringify(r)); assert.ok(r.back.blocked === 0 && r.back.lost > r.front.lost, JSON.stringify(r));
    });
    await step('what no guard stops goes through a held guard', async () => {
      const r = await Q(() => { __stage(); __key('keydown'); __run(0.5); const d = OFFICE221.kit.unguarded(() => { const h = G.player.hp; GUARD.state.inMelee = false; damagePlayer(12, 'A bolt'); return h - G.player.hp; }); __key('keyup'); return d; });
      assert.equal(r, 12);
    });
    await step('Riposte of Fortis: a wider window, 8 tiredness back and a stagger of 1.5 s; without it 0.9 s, and a parry costs one', async () => {
      const r = await Q(() => { const go = (perk) => { const p = __stage(); if (perk) p.perks = { parry: true }; const e = __foe('legionnaire', 1); e.p205prov = true; __R = 0.99; let raised = 0, f = 0; for (let i = 0; i < 400; i++) { if (!raised && e.s200 === 'wind' && e.cool < 0.15) { __key('keydown'); raised = 1; f = p.fat; window.__w = UPG.parryWindow; } const q = GUARD.state.parried; update(1 / 60); if (GUARD.state.parried > q) break; } const o = { stun: Math.round(e.stun * 100) / 100, fat: p.fat - f, w: Math.round(__w * 100) / 100, lost: 400 - p.hp }; __key('keyup'); return o; }; return { plain: go(false), perk: go(true) }; });
      assert.deepEqual(r, { plain: { stun: 0.9, fat: -1, w: 0.28, lost: 0 }, perk: { stun: 1.5, fat: 8, w: 0.4, lost: 0 } });
    });
    await step('the perk\'s long stagger does not reach a fight that undoes the stagger on purpose (Bosun Teller\'s raps)', async () => {
      const r = await Q(() => { const p = __stage(); p.perks = { parry: true }; const e = __foe('bosun', 1); let i = 0; for (; i < 900 && !(e.o221 && e.o221.k === 'rap1' && e.o221.t > 0.2); i++) { Engine.cam.x = 12.5; Engine.cam.y = e.y + 1; update(1 / 60); } const q = GUARD.state.parried; __key('keydown'); for (let j = 0; j < 30 && GUARD.state.parried === q; j++) update(1 / 60); __key('keyup'); return { got: GUARD.state.parried - q, stun: e.stun || 0, i }; });
      assert.ok(r.got === 1 && r.stun < 0.1, JSON.stringify(r));
    });
    await step('the Longest Night\'s hounds bite into the guard like any foe: a held guard still costs at least a third', async () => {
      const r = await Q(() => { const p = __stage(); const e = __foe('hound', 0.8); const d0 = { dmg: [12, 12] }; const bite = () => { const h = p.hp; const r0 = LONGNIGHT17.R; LONGNIGHT17.setRun(Object.assign({}, r0, { rng: () => 0.5 })); try { LONGNIGHT17.bite(e, d0); } finally { LONGNIGHT17.setRun(r0); } return h - p.hp; }; const o = { open: bite() }; __key('keydown'); __run(0.5); o.held = bite(); p.armor = { shield: 'a_kite' }; o.shield = bite(); __key('keyup'); return o; });
      assert.ok(r.open === 12 && r.held === 6 && r.shield >= 4 && r.shield < 6, JSON.stringify(r));
    });
    await step('the controller: the left trigger held is one press and a held guard, and pushing the stick up walks forward', async () => {
      const r = await Q(() => { const o = {}; __stage(); __padOn(true); const tick = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { controlsTick(); update(1 / 60); } };
        __pad.buttons[6] = { pressed: true, value: 1 }; tick(0.1); o.par = GUARD230.parrying(); tick(1.5); o.held = GUARD230.up(); let n = 0; for (let i = 0; i < 120; i++) { controlsTick(); update(1 / 60); if (GUARD230.parrying()) n++; } o.selfParry = n; __pad.buttons[6] = { pressed: false, value: 0 }; tick(0.1); o.down = !GUARD230.up();
        __stage(); const y = Engine.cam.y; __pad.axes[1] = -1; tick(0.5); o.north = y - Engine.cam.y > 0.5; __pad.axes[1] = 0; tick(0.3); const x = Engine.cam.x; __pad.axes[0] = 1; tick(0.5); o.right = Engine.cam.x - x > 0.5; __pad.axes[0] = 0; tick(0.1); __padOn(false); controlsTick(); return o; });
      assert.deepEqual(r, { par: true, held: true, selfParry: 0, down: true, north: true, right: true });
    });
    await step('you see it: the weapon comes across the body and stays there, thrown wide when the guard breaks; at rest it lies as it did', async () => {
      const r = await Q(() => { const o = {}; const p = __stage(); const z = (q) => ({ x: Math.round(q.x), r: Math.round(q.rotation * 100) }); o.rest = GUARD230.pose(currentWeapon()); __key('keydown'); __run(0.5); o.up = z(GUARD230.pose(currentWeapon())); __run(1); o.held = z(GUARD230.pose(currentWeapon())); p.fat = 1; __blow(12); __run(0.15); o.broke = z(GUARD230.pose(currentWeapon())); __key('keyup'); __run(2); o.end = GUARD230.pose(currentWeapon()); return o; });
      assert.equal(r.rest, null); assert.equal(r.end, null); assert.deepEqual(r.up, r.held); assert.ok(r.up.x < -10 && r.up.r < -40, 'leaned in across the body: ' + JSON.stringify(r)); assert.ok(r.broke.r > 15, 'and thrown out the other way: ' + JSON.stringify(r));
    });
    await step('nothing in the guard draws from the game\'s dice', async () => {
      const r = await Q(() => { __stage(); let n = 0; const m = Math.random; Math.random = () => { n++; return 0.5; }; Audio_.sfx.swing(); const swing = n; n = 0; GUARD230.press('t'); const a = n - swing; n = 0; GUARD230.tick(1 / 60); __blow(12); GUARD230.release('t'); GUARD230.tick(1 / 60); const b = n; Math.random = m; return { a, b }; });
      assert.ok(r.a <= 0 && r.b === 0, JSON.stringify(r));
    });
    assert.deepEqual(errors, [], 'no page errors');
  } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
