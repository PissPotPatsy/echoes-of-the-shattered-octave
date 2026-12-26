// test/seize205.test.js — Phase 205: a Carillon Legionnaire seizes before it strikes (js/seize205.js), and in co-op it
// seizes the partner too.
//   PREVIEW_URL=http://127.0.0.1:3905 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/seize205.test.js
// Seams: SEIZE205 (state and switch), update() / attack() / playerMove() / damagePlayer (the fight), PARTNER19.join /
// input (the co-op partner on the host's page), the Options row. Never starts a server.
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3905') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/seize205/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.addInitScript(() => { try { localStorage.removeItem('echoes-seize205'); localStorage.removeItem('echoes-strike200-test'); } catch (e) { /* none */ } let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.legionnaire && typeof SEIZE205 === 'object' && G.state === 'title', null, { timeout: 180000 });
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
        __seed(5); SEIZE205.setOn(true); SEIZE205.reset();
        loadMap('clearing', { x: 12.5, y: 11.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 0;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1);
        try { closeModal(); hide('#event'); hide('#death'); } catch (e) { /* none */ }
        const p = G.player; p.hpMax = p.hp = 400; UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0; G.attack.t = 0;
      };
      window.__leg = (x, y) => { const e = hydrate({ kind: 'enemy', type: 'legionnaire', x, y }); e.state = 'chase'; e.alertT = 99; G.ents.push(e); return e; };
      window.__run = (n, fn) => { for (let i = 0; i < n; i++) { if (fn && fn(i)) return i; update(1 / 30); } return -1; };
    });

    await step('an unprovoked Legionnaire takes you by the arms: no harm, no step, a swing is a struggle', async () => {
      const r = await Q(() => {
        __stage(); const e = __leg(12.5, 10.4), p = G.player, hp0 = p.hp;
        const at = __run(300, () => SEIZE205.S.by === e);
        const held = { at, by: SEIZE205.S.by === e, hp: p.hp === hp0, holding: SEIZE205.holding(e) };
        const c = Engine.cam, x0 = c.x, y0 = c.y; playerMove(c, 0.3, 0.3); held.still = c.x === x0 && c.y === y0;
        const h0 = SEIZE205.S.hold; G.attack.t = 0; attack('slash right'); held.struggled = SEIZE205.S.hold < h0 && !(G.attack.t > 0);
        return held;
      });
      assert.ok(r.at >= 0 && r.by && r.hp && r.holding, JSON.stringify(r));
      assert.ok(r.still && r.struggled, JSON.stringify(r));
    });

    await step('struggling enough breaks the hold, and the Legionnaire reels', async () => {
      const r = await Q(() => {
        __stage(); const e = __leg(12.5, 10.4); __run(300, () => SEIZE205.S.by === e);
        const f0 = SEIZE205.S.st.frees; let n = 0; while (SEIZE205.S.by && n < 40) { attack('slash right'); n++; }
        return { free: !SEIZE205.S.by, n, frees: SEIZE205.S.st.frees - f0, stun: e.stun };
      });
      assert.ok(r.free && r.frees === 1 && r.n >= 3 && r.stun >= 0.59, JSON.stringify(r));
    });

    await step('held too long, its bell sounds the alarm: a great noise, and foes nearby come running', async () => {
      const r = await Q(() => {
        __stage(); const e = __leg(12.5, 10.4); const o = hydrate({ kind: 'enemy', type: 'legionnaire', x: 20.5, y: 11.5 }); o.state = 'idle'; o.p205prov = true; G.ents.push(o);
        __run(300, () => SEIZE205.S.by === e);
        const a0 = SEIZE205.S.st.alarms; __run(90, () => !SEIZE205.S.by);
        return { alarms: SEIZE205.S.st.alarms - a0, free: !SEIZE205.S.by, other: o.state, noise: G.noise };
      });
      assert.ok(r.alarms === 1 && r.free && r.other === 'chase' && r.noise >= 3, JSON.stringify(r));
    });

    await step('(Phase 215) resisted, it fights: wrenched free, its next blow is the halberd; a parry provokes it too', async () => {
      const r = await Q(() => {
        __stage(); let e = __leg(12.5, 10.4); const p = G.player; __run(300, () => SEIZE205.S.by === e);
        let n = 0; while (SEIZE205.S.by && n < 40) { attack('slash right'); n++; }
        const freed = !SEIZE205.S.by, prov = SEIZE205.provoked(e), s0 = SEIZE205.S.st.seizes, hp0 = p.hp;
        __run(600, () => p.hp < hp0 || SEIZE205.S.st.seizes > s0);
        const after = { hurt: p.hp < hp0, seizedAgain: SEIZE205.S.st.seizes > s0 };
        __stage(); e = __leg(12.5, 10.4); const pr0 = SEIZE205.S.st.parried, hpP = p.hp;
        __run(400, () => { if (SEIZE205.S.st.parried > pr0) return true; if (UPG.parryCool <= 0) triggerBlock(); });
        const parried = SEIZE205.S.st.parried > pr0, provP = SEIZE205.provoked(e), heldP = !!SEIZE205.S.by;
        // held, a parry frees no one: it is no resistance, and the hold runs on (review)
        __stage(); e = __leg(12.5, 10.4); __run(300, () => SEIZE205.S.by === e); const prH = SEIZE205.S.st.parried;
        __run(40, () => { if (!SEIZE205.S.by) return true; if (UPG.parryCool <= 0) triggerBlock(); });
        const parryHeld = { still: !!SEIZE205.S.by || SEIZE205.S.st.alarms > 0, prov: SEIZE205.provoked(e), counted: SEIZE205.S.st.parried > prH };
        UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0;
        // a save keeps it: resisted but unhurt, it is still resisted after a load
        __stage(); e = __leg(12.5, 10.4); e.p205prov = true; const d = snapshotGame(); restoreGame(d);
        const back = G.ents.find((o) => o.kind === 'enemy' && o.type === 'legionnaire' && !o.dead && !o.hidden);
        return { freed, prov, after, parried, provP, heldP, hpP: p.hp === hpP, parryHeld, saved: !!(back && SEIZE205.provoked(back) && back.hp === back.hpMax) };
      });
      assert.ok(r.freed && r.prov && r.after.hurt && !r.after.seizedAgain && r.parried && r.provP && !r.heldP, JSON.stringify(r));
      assert.ok(!r.parryHeld.prov && !r.parryHeld.counted, 'a parry while held frees no one and provokes nothing ' + JSON.stringify(r.parryHeld));
      assert.ok(r.saved, 'a save keeps a resisted Legionnaire resisted ' + JSON.stringify(r));
    });

    await step('(Phase 215) not resisted (the hold runs out and the bell sounds), it seizes again', async () => {
      const r = await Q(() => {
        __stage(); const e = __leg(12.5, 10.4); __run(300, () => SEIZE205.S.by === e);
        const a0 = SEIZE205.S.st.alarms; __run(90, () => !SEIZE205.S.by);
        const alarmed = SEIZE205.S.st.alarms > a0, prov = SEIZE205.provoked(e), s0 = SEIZE205.S.st.seizes;
        __run(600, () => SEIZE205.S.st.seizes > s0);
        return { alarmed, prov, again: SEIZE205.S.st.seizes > s0 };
      });
      assert.ok(r.alarmed && !r.prov && r.again, JSON.stringify(r));
    });

    await step('attacked, it lets go and fights with the halberd: its blows hurt from then on', async () => {
      const r = await Q(() => {
        __stage(); const e = __leg(12.5, 10.4), p = G.player; __run(300, () => SEIZE205.S.by === e);
        e.hp -= 5; __run(2);
        const let_ = !SEIZE205.S.by, prov = SEIZE205.provoked(e), hp0 = p.hp;
        __run(400, () => p.hp < hp0);
        return { let: let_, prov, hurt: p.hp < hp0, held: !!SEIZE205.S.by };
      });
      assert.ok(r.let && r.prov && r.hurt && !r.held, JSON.stringify(r));
    });

    await step('a timed parry turns the seize aside; with the switch on Strike it fights from the first', async () => {
      const r = await Q(() => {
        __stage(); let e = __leg(12.5, 10.4); const pr0 = SEIZE205.S.st.parried;
        __run(400, () => { UPG.blocking = true; UPG.parryWindow = 0.2; return SEIZE205.S.st.parried > pr0; });
        const parried = SEIZE205.S.st.parried > pr0 && !SEIZE205.S.by;
        __stage(); SEIZE205.setOn(false); e = __leg(12.5, 10.4); const p = G.player, hp0 = p.hp; __run(400, () => p.hp < hp0);
        const off = { hurt: p.hp < hp0, held: !!SEIZE205.S.by, prov: SEIZE205.provoked(e) }; SEIZE205.setOn(true);
        return { parried, off };
      });
      assert.ok(r.parried && r.off.hurt && !r.off.held && r.off.prov, JSON.stringify(r));
    });

    await step('the same fight twice, step for step, ends the same (no Math.random of its own)', async () => {
      const r = await Q(() => {
        const one = () => { __stage(); const e = __leg(12.5, 10.4); const t = []; __run(240, (i) => { if (i % 40 === 39) attack('slash right'); t.push([+e.x.toFixed(4), +e.y.toFixed(4), SEIZE205.S.hold.toFixed(4), G.player.hp].join(',')); }); return { t: t.join(';'), rc: window.__rc }; };
        const a = one(), b = one(); return { same: a.t === b.t && a.rc === b.rc, rc: a.rc };
      });
      assert.ok(r.same, JSON.stringify(r));
      const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'seize205.js'), 'utf8').replace(/\/\/.*$/gm, '');
      assert.ok(!/Math\.random/.test(src), 'seize205 never calls Math.random');
    });

    await step('co-op: a Legionnaire seizes the partner (no harm, the partner cannot swing); its struggles free it', async () => {
      const r = await Q(() => {
        __stage(); const p = G.player;
        const card = { v: 1, token: 'Tok3nAbcd1234XYZ', name: 'Brother', cls: 'corsair', face: 3, level: 4, xp: 10, attrs: Object.assign({}, CLASSES.find((c) => c.id === 'corsair').attrs), weapons: ['sword'], weapon: 0, armor: {}, pellets: 0, bolts: 0, glass: 0 };
        const j = PARTNER19.join(card, { seed: 9 }); const S = PARTNER19.S;
        Engine.cam.x = 4.5; Engine.cam.y = 18.5;                                         // the host away from it
        S.x = 12.5; S.y = 11.5; S.prox.x = 12.5; S.prox.y = 11.5; S.vx = S.vy = 0; S.feet = 0;
        const e = __leg(12.5, 10.4); e.p19t = 'guest'; e.p19r = 99;
        const php = S.pp.hp, hhp = p.hp;
        const at = __run(400, () => SEIZE205.G2.by === e);
        const o = { j: !!j, at, guestHeld: SEIZE205.G2.by === e, hostHeld: !!SEIZE205.S.by, php: S.pp.hp === php, hhp: p.hp === hhp, holding: SEIZE205.holding(e) };
        const h0 = SEIZE205.G2.hold, ehp = e.hp; const res = PARTNER19.input({ t: 'attack', label: 'slash right' }); __run(20); o.struggle = SEIZE205.G2.hold < h0 && e.hp === ehp && !!(res && res.ok);   // (no swing lands: the Legionnaire takes no harm)
        // (the guest may struggle at most 12 times a second of game time: a burst of 9 at once frees nobody)
        const h1 = SEIZE205.G2.hold; for (let i = 0; i < 9; i++) SEIZE205.struggleGuest(); o.burst = SEIZE205.G2.by === e && SEIZE205.G2.hold > h1 - 0.5;
        let n = 0; while (SEIZE205.G2.by && n < 60) { __run(1); SEIZE205.struggleGuest(); n++; } o.free = !SEIZE205.G2.by; o.stun = e.stun; o.frees = SEIZE205.S.st.frees; o.prov = SEIZE205.provoked(e);   // (Phase 215) resisted
        try { PARTNER19.leave(); } catch (err) { /* none */ }
        return o;
      });
      assert.ok(r.j && r.at >= 0 && r.guestHeld && !r.hostHeld && r.php && r.hhp && r.holding, JSON.stringify(r));
      assert.ok(r.struggle && r.burst && r.free && r.stun >= 0.5 && r.prov, JSON.stringify(r));
    });

    await step('(review) a wounded one is known as attacked after a load; a Song while held is a struggle; carried apart, it lets go; it does not walk off holding', async () => {
      const r = await Q(() => {
        __stage(); let e = __leg(12.5, 10.4); e.hp = e.hpMax - 3; __run(1); const wounded = SEIZE205.provoked(e);
        __stage(); e = __leg(12.5, 10.4); e.hpMax *= 2; e.hp *= 2; __run(1); const scaled = !SEIZE205.provoked(e);   // co-op scaling, not an attack
        __stage(); e = __leg(12.5, 10.4); __run(300, () => SEIZE205.S.by === e);
        const x0 = e.x, y0 = e.y; __run(5); const rooted = e.x === x0 && e.y === y0 && !!SEIZE205.S.by;
        const h0 = SEIZE205.S.hold; G.song.t = 0; castSong('fifth'); const sang = SEIZE205.S.hold < h0 && !!SEIZE205.S.by;
        e.x += 4; __run(1); const apart = !SEIZE205.S.by;
        return { wounded, scaled, rooted, sang, apart };
      });
      assert.ok(r.wounded && r.scaled && r.rooted && r.sang && r.apart, JSON.stringify(r));
    });

    await step('Options carries the row; no page errors', async () => {
      const r = await Q(() => { try { renderAccessibilityMenu(); } catch (e) { return { err: e.message }; } const b = document.getElementById('s205-seize'); const t = b && b.textContent; try { closeModal(); } catch (e) { /* none */ } return { row: !!b, t }; });
      assert.ok(r.row && r.t === 'Seize first', JSON.stringify(r));
      assert.deepStrictEqual(errors, []);
    });
  } finally { await browser.close(); }
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
