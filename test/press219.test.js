// test/press219.test.js — Phase 219: the Proctor's hand-press at the back of the neck, eight seconds (js/press219.js).
//   PREVIEW_URL=http://127.0.0.1:3919 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/press219.test.js
// Seams: update() / attack() / playerMove() / G.keys / G.touch (what a player does), G.player.hp, the death screen, the name
// on the screen, MOVES214's choice of picture, PARTNER19 (the co-op partner on the host's page). Never starts a server.
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3919') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/press219|moves214/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.addInitScript(() => { try { localStorage.removeItem('echoes-seize205'); localStorage.removeItem('echoes-strike200-test'); } catch (e) { /* none */ } let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PRESS219 === 'object' && G.state === 'title', null, { timeout: 180000 });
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
      window.__seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; window.__rc = 0; Math.random = () => { window.__rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
      window.__stage = () => {
        __seed(5); PRESS219.setOn(true); PRESS219.reset(); SEIZE205.reset();
        loadMap('clearing', { x: 12.5, y: 11.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 0;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1);
        try { closeModal(); hide('#event'); hide('#death'); } catch (e) { /* none */ }
        const p = G.player; p.hpMax = p.hp = 400; UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0; G.attack.t = 0; p.glassed = false; G.glassLock = 0; p.attrs.Agility = 0; p.attrs.Strength = 30; UPG.difficulty = 'standard'; G.touch.fx = G.touch.fy = 0;
      };
      window.__leg = (x, y) => { const e = hydrate({ kind: 'enemy', type: 'legionnaire', x, y }); e.state = 'chase'; e.alertT = 99; G.ents.push(e); return e; };
      window.__pro = (x, y) => { const e = hydrate({ kind: 'enemy', type: 'proctor', x: x || 12.5, y: y || 10.6 }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); return e; };
      window.__held = () => { const e = __pro(); __run(900, () => PRESS219.S.by === e); return e; };
      window.__txt = () => { const b = document.getElementById('p219-name'); return b && b.style.display !== 'none' ? b.firstChild.textContent : null; };
      window.__run = (n, fn) => { for (let i = 0; i < n; i++) { if (fn && fn(i)) return i; update(1 / 30); } return -1; };
    });

    await step('his press stays on his belt until a rod blow lands; then his next blow is the press at your neck, and it does no harm of its own', async () => {
      const r = await Q(() => { __stage(); const e = __pro(), p = G.player, out = {}; out.d0 = !!e.p219d; let hp = p.hp; __run(400, () => p.hp < hp); out.lost = hp - p.hp; out.drawn = !!e.p219d; hp = p.hp; out.at = __run(400, () => PRESS219.S.by === e); out.harm = hp - p.hp; out.holding = PRESS219.holding(e); return out; });
      assert.ok(!r.d0 && r.lost > 0 && r.drawn, JSON.stringify(r)); assert.ok(r.at > 0 && r.harm === 0 && r.holding, JSON.stringify(r));
    });

    await step('held, you cannot walk or swing, he strikes no blow, and the letters of your name go one by one', async () => {
      const r = await Q(() => { __stage(); const e = __held(), c = Engine.cam, x0 = c.x, y0 = c.y, hp = G.player.hp, names = []; playerMove(c, 0.3, 0.3); const still = c.x === x0 && c.y === y0; for (let i = 0; i < 7; i++) { names.push(__txt()); __run(30); } return { by: PRESS219.S.by === e, still, hp: G.player.hp === hp, names, t: PRESS219.S.t }; });
      assert.ok(r.by && r.still && r.hp, JSON.stringify(r)); assert.equal(r.names[0], 'Held', JSON.stringify(r)); assert.ok(r.names[3] !== 'Held' && /[A-Za-z]/.test(r.names[3]), JSON.stringify(r)); const left = r.names.map((n) => n.replace(/\u00b7/g, '').length); assert.ok(left.every((n, i) => !i || n <= left[i - 1]) && left[6] < 2, JSON.stringify(r));
    });

    await step('eight seconds, and no less, and you are nobody: the death screen says so', async () => {
      const r = await Q(() => { __stage(); __held(); let n = 0; while (!G.dead && n < 400) { update(1 / 30); n++; } return { secs: n / 30, dead: G.dead, state: G.state, title: document.querySelector('#death-title').textContent, text: document.querySelector('#death-text').textContent, name: __txt() }; });
      assert.ok(r.dead && r.state === 'dead' && Math.abs(r.secs - 8) < 0.15, JSON.stringify(r)); assert.equal(r.title, 'Nobody.'); assert.ok(/Eight seconds/.test(r.text) && !/is not defined|undefined/.test(r.text), r.text); assert.equal(r.name, null);
      await Q(() => { document.querySelector('#btn-wake').click(); });
    });

    await step('you break free by swinging, by new steps, or by holding a direction (the phone\'s stick too); he reels, and hangs the press back', async () => {
      const r = await Q(() => { const out = {}; const run = (k, f) => { __stage(); const e = __held(); let n = 0; while (PRESS219.S.by && !G.dead && n < 240) { f(n); update(1 / 30); n++; } out[k] = { free: !PRESS219.S.by && !G.dead, secs: n / 30, stun: e.stun > 0, belt: !e.p219d, name: __txt() }; G.keys = {}; G.touch.fx = G.touch.fy = 0; };
        run('swing', (n) => { if (n % 6 === 0) attack('slash right'); }); run('steps', (n) => { G.keys = { [n % 12 < 6 ? 'a' : 'd']: true }; }); run('hold', () => { G.keys.s = true; }); run('stick', () => { G.touch.fy = -1; }); return out; });
      for (const k in r) assert.ok(r[k].free && r[k].stun && r[k].belt && r[k].name === null, k + ' ' + JSON.stringify(r)); assert.ok(r.swing.secs < 3.2 && r.hold.secs > 2 && r.hold.secs < 6, JSON.stringify(r));
    });

    await step('you begin not to mind: the same struggle is worth half after three seconds and a quarter after six, so one who waits too long only holding on is lost', async () => {
      const r = await Q(() => { const W = PRESS219.worth, p = { attrs: { Strength: 0 } }, out = { w: [W(1, p), W(4, p), W(7, p)] }; __stage(); __held(); __run(150); G.keys = { s: true }; let n = 0; while (PRESS219.S.by && !G.dead && n < 200) { update(1 / 30); n++; } out.late = G.dead; G.keys = {}; return out; });
      assert.deepEqual(r.w, [1, 0.5, 0.25]); assert.equal(r.late, true, JSON.stringify(r)); await Q(() => { document.querySelector('#btn-wake').click(); });
    });

    await step('anything that hurts him, puts him down, or parts you breaks the hold', async () => {
      const r = await Q(() => { const out = {}; const t = (k, f) => { __stage(); const e = __held(); __run(5); f(e); __run(2); out[k] = !PRESS219.S.by && !G.dead && !e.p219d; }; t('hurt', (e) => { e.hp -= 3; }); t('stunned', (e) => { e.stun = 1; }); t('killed', (e) => { killEnemy(e); }); t('parted', () => { Engine.cam.y += 3; }); t('left', () => { loadMap('oakhaven'); }); return out; });
      assert.deepEqual(r, { hurt: true, stunned: true, killed: true, parted: true, left: true });
    });

    await step('slipped, or turned aside by a parry, the press fails and goes back on his belt: his next blow is the rod', async () => {
      const r = await Q(() => { const out = {}; for (const k of ['slip', 'parry']) { __stage(); const e = __pro(), p = G.player; __run(400, () => !!e.p219d); const f0 = PRESS219.S.st.fails; const hp = p.hp;
          const at = __run(400, () => { if (k === 'slip') p.attrs.Agility = 9999; else if (e.s200 === 'wind') { UPG.blocking = true; UPG.parryWindow = 0.3; UPG.parryCool = 0.3; } return PRESS219.S.st.fails > f0; }); out[k] = { at, belt: !e.p219d, by: !PRESS219.S.by, hp: p.hp === hp }; UPG.blocking = false; UPG.parryWindow = UPG.parryCool = 0; p.attrs.Agility = 0; const h = p.hp; __run(400, () => p.hp < h); out[k].rod = p.hp < h; } return out; });
      for (const k in r) assert.ok(r[k].at >= 0 && r[k].belt && r[k].by && r[k].hp && r[k].rod, k + ' ' + JSON.stringify(r));
    });

    await step('against a glass arm he locks the arm first, and then goes for the neck, as the books have it', async () => {
      const r = await Q(() => { __stage(); const e = __pro(), p = G.player; p.glassed = true; __run(400, () => !!e.p219d); const lock = G.glassLock; __run(400, () => PRESS219.S.by === e); const by = PRESS219.S.by === e; p.glassed = false; return { lock, by }; });
      assert.ok(r.lock > 7 && r.by, JSON.stringify(r));
    });

    await step('one foe has you at a time: held by a Legionnaire he uses the rod, and held by him no Legionnaire takes you', async () => {
      const r = await Q(() => { __stage(); const L = __leg(12.5, 10.4); __run(300, () => SEIZE205.S.by === L); const e = __pro(13.3, 11.5); e.p219d = true; SEIZE205.S.hold = 99; const hp = G.player.hp; __run(200, () => G.player.hp < hp); const a = { rod: G.player.hp < hp, notHeld: !PRESS219.S.by }; __stage(); const q = __held(), M = __leg(13.3, 11.5); __run(150); a.still = PRESS219.S.by === q; a.noArms = !SEIZE205.S.by; return a; });
      assert.deepEqual(r, { rod: true, notHeld: true, still: true, noArms: true });
    });

    await step('what is drawn: the rod blow and the draw, the rod up and the press low, the wind-up, the reach, the hold; and the miss that puts it away', async () => {
      const r = await Q(() => { const see = (f, n) => { __stage(); STRIKE200.setOn(true); PRESETS.apply('cinematic'); const e = __pro(), seen = []; let t = ANIM.T; const _p = performance.now; let vt = _p.call(performance); performance.now = () => vt; for (let i = 0; i < n; i++) { f && f(e, i); vt += 1000 / 60; update(1 / 60); animFrame(); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); if (G.dead) break; } performance.now = _p; return seen.join(' '); };
        return { hold: see(null, 420), miss: see((e) => { G.player.attrs.Agility = e.p219d ? 9999 : 0; }, 420) }; });
      assert.ok(/strikeDraw[SW] (readyP )?windNeck strikeNeck holdNeck/.test(r.hold), r.hold); assert.ok(/strikeDraw[SW] (readyP )?windNeck strikeNeckMiss ready /.test(r.miss), r.miss);   // (Phase 230: a grab gives 0.9 s of warning, js/strike200.js, so the reach may begin as soon as the press is out, with no standing between)
      await Q(() => { if (G.dead) document.querySelector('#btn-wake').click(); });
    });

    await step('nothing of it draws a random number, and with it off the fight is the old one', async () => {
      const r = await Q(() => { const go = (on) => { __stage(); PRESS219.setOn(on); const e = __pro(), log = []; __seed(9); G.player.hp = G.player.hpMax = 4000; let held = 0; for (let i = 0; i < 500; i++) { update(1 / 30); if (PRESS219.S.by) held++; log.push(G.player.hp); } PRESS219.setOn(true); return { held, end: log[499] }; }; const off = go(false); __stage(); const e = __held(); __seed(3); const n0 = window.__rc; PRESS219.S.by && attack('slash right'); return { off, draws: window.__rc - n0 }; });
      assert.ok(r.off.held === 0 && r.off.end < 4000 - 20, JSON.stringify(r)); assert.equal(r.draws, 0);
    });

    await step('the note sounds for as long as he holds you, and stops when he lets go', async () => {
      const r = await Q(() => { Audio_.init(); __stage(); const e = __held(); const on = PRESS219.sounding, ctx = !!Audio_.ctx; e.hp -= 2; __run(2); return { ctx, on, off: !PRESS219.sounding }; });
      assert.deepEqual(r, { ctx: true, on: true, off: true });
    });

    await step('(the review) a pause or a panel stops the note, the name and the count, and they go on after it; the title, or death, ends the hold', async () => {
      const r = await Q(() => { Audio_.init(); const out = {}; __stage(); const e = __held(); __run(40); const t0 = PRESS219.S.t; G.state = 'panel'; for (let i = 0; i < 300; i++) update(1 / 30); out.paused = { by: PRESS219.S.by === e, same: Math.abs(PRESS219.S.t - t0) < 0.05, name: __txt(), note: PRESS219.sounding }; G.state = 'play'; __run(2); out.back = { name: !!__txt(), note: PRESS219.sounding }; G.state = 'title'; update(1 / 30); out.title = { by: !!PRESS219.S.by, name: __txt(), note: PRESS219.sounding }; G.state = 'play'; __stage(); __held(); die('unwrite'); update(1 / 30); out.dead = { by: !!PRESS219.S.by, name: __txt(), note: PRESS219.sounding, title: document.querySelector('#death-title').textContent }; document.querySelector('#btn-wake').click(); return out; });
      assert.deepEqual(r.paused, { by: true, same: true, name: null, note: false }); assert.deepEqual(r.back, { name: true, note: true }); assert.deepEqual(r.title, { by: false, name: null, note: false }); assert.deepEqual(r.dead, { by: false, name: null, note: false, title: 'Too still.' });
    });

    await step('(the review) held, you open no door and speak to nobody: that too is a struggle; and torn loose, you have a moment before another may take you', async () => {
      const r = await Q(() => { __stage(); const e = __held(); const g0 = PRESS219.S.grip; interact(); const out = { struggle: PRESS219.S.grip < g0, play: G.state === 'play' }; while (PRESS219.S.by) attack('slash right'); e.hidden = true; const q = __pro(); q.p219d = true; q.cool = 0; let at = -1, hp = G.player.hp; for (let i = 0; i < 70 && at < 0; i++) { q.p219d = true; q.cool = Math.min(q.cool, 0.05); update(1 / 30); if (PRESS219.S.by) at = i; } out.at = at; out.rod = G.player.hp < hp; for (let i = 0; i < 200 && at < 0; i++) { q.p219d = true; update(1 / 30); if (PRESS219.S.by) at = 70 + i; } out.later = at; return out; });
      assert.ok(r.struggle && r.play && r.at === -1 && r.rod && r.later > 70, JSON.stringify(r));
    });

    await step('(the review) a whole hold, from the reach to the eighth second, draws not one random number of its own', async () => {
      const r = await Q(() => { __stage(); const e = __held(); let n = 0; const _r = Math.random; const src = []; Math.random = function () { const s = new Error().stack; if (/press219\.js/.test(s.split('\n')[2] || '')) n++; return _r.call(Math); }; __run(200); Math.random = _r; return n; }); assert.equal(r, 0);
    });

    await step('a loaded game starts clean: the same fight from the same save comes out the same, whatever was going on before it', async () => {
      const r = await Q(() => { const play = () => { const e = __pro(), log = []; __seed(41); G.player.hp = G.player.hpMax = 4000; for (let i = 0; i < 420; i++) { update(1 / 30); log.push([+(+e.cool).toFixed(3), G.player.hp, PRESS219.S.by ? 1 : 0].join()); } return log.join(' '); }; __stage(); const a = play(); __stage(); __held(); while (PRESS219.S.by) attack('slash right'); __stage(); const b = play(); return { same: a === b, held: / \S+,1( |$)/.test(a) }; });
      assert.deepEqual(r, { same: true, held: true });
    });

    await step('no page errors, and no Options row: it is how he fights', async () => {
      const r = await Q(() => { renderAccessibilityMenu(); const t = document.querySelector('#modal-panel').textContent; closeModal(); return /press/i.test(t.match(/Proctor[^.]*/i) || ''); });
      assert.equal(r, false); assert.deepStrictEqual(errors, []);
    });
  } finally { await browser.close(); }
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
