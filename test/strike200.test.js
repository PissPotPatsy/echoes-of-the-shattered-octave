// test/strike200.test.js — Phase 200: the blow lands at the strike (js/strike200.js), and the blow from behind (js/game.js).
//   PREVIEW_URL=http://127.0.0.1:3901 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/strike200.test.js
// Seams: attack(), update(), triggerBlock(), the foe's and the player's health and place, and the Options switch. Never
// starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3901') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /strike200/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.addInitScript(() => { try { localStorage.removeItem('echoes-strike200'); } catch (e) { /* none */ } let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Striker');
    await page.locator('#c-next').click(); await page.locator('.classlist button').nth(2).click();     // the Corsair: no glass arm to frighten hounds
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
      window.__world = JSON.stringify(snapshotGame());
      // a clean stage in the clearing: the player at (16.5, 9.0), a clear lane looking north, no other foes
      window.__stage = (weapon) => {
        __seed(1); restoreGame(JSON.parse(window.__world)); const r = document.querySelector('#p11c-recap'); if (r) r.remove();
        loadMap('clearing', { x: 16.5, y: 9.0, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2; G.tod = 0.4;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax; p.perks = p.perks || {}; delete p.perks.backstabber;
        if (!p.weapons.includes(weapon || 'sword')) p.weapons.push(weapon || 'sword'); p.weapon = p.weapons.indexOf(weapon || 'sword');
        UPG.blocking = false; UPG.parryCool = 0; UPG.parryWindow = 0; G.attack.t = 0; G.song.t = 0; UPG._ambT = 99; STRIKE200.reset();
        for (const k of ['winds', 'strikes', 'whiffs', 'enemyWinds', 'enemyWhiffs', 'parryStaggers', 'breaks', 'swingBreaks', 'stops']) STRIKE200.st[k] = 0;
      };
      window.__foe = (type, x, y, state) => { const e = hydrate({ kind: 'enemy', type, x, y }); e.state = state || 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); return e; };
      // a seed whose first draw passes the swing's hit roll: found once, by trying
      window.__hitSeed = (() => { for (let n = 1; n < 200; n++) { __seed(n); if (Math.random() < 0.5) return n; } return 1; })();
      // step the world n times; fn(i) before each step
      window.__steps = (n, dt, fn) => { for (let i = 0; i < n; i++) { __seed(5000 + i); if (fn) fn(i); update(dt); } };
    });

    await step('the switch is off by default, and off the blow is decided at the click, as before', async () => {
      const r = await Q(() => { __stage(); const e = __foe('legionnaire', 16.5, 7.9, 'passive'); __seed(__hitSeed); attack('slash right'); return { on: STRIKE200.S.on, lost: e.hpMax - e.hp, winds: STRIKE200.st.winds }; });
      assert.equal(r.on, false); assert.ok(r.lost > 0, 'the blow landed in the same call'); assert.equal(r.winds, 0);
    });

    await step('on: a click starts the wind-up and deals nothing; the blow lands at 40% of the swing, on the same instant in sixtieths and in thirtieths', async () => {
      const r = await Q(() => {
        const run = (dt) => {
          __stage(); STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 7.9, 'passive');
          __seed(__hitSeed); attack('slash right'); const atClick = e.hpMax - e.hp, sp = currentWeapon().speed; let at = -1, prog = [], t = 0;
          for (let i = 0; i < 60 && at < 0; i++) { __seed(__hitSeed); update(dt); t += dt; prog.push(+(1 - G.attack.t / G.attack.dur).toFixed(3)); if (e.hp < e.hpMax) at = t; if (STRIKE200.st.stop > 0) break; }
          return { atClick, at: +at.toFixed(4), sp, need: STRIKE200.st.lastNeed / STRIKE200.U, prog, strikes: STRIKE200.st.strikes };
        };
        const a = run(1 / 60), b = run(1 / 30); STRIKE200.setOn(false); return { a, b };
      });
      assert.equal(r.a.atClick, 0, 'nothing is dealt at the click');
      assert.ok(r.a.at > 0, 'the blow lands later'); assert.equal(r.a.strikes, 1);
      assert.ok(Math.abs(r.a.need - 0.4 * r.a.sp) <= 1 / 30, 'the wind-up is about 40% of the swing (' + r.a.need + ' s of ' + r.a.sp + ')');
      assert.equal(r.a.at, +r.a.need.toFixed(4), 'it lands exactly when the wind-up ends');
      assert.equal(r.a.at, r.b.at, 'the same instant at both step sizes (' + r.a.at + ' / ' + r.b.at + ')');
      for (let i = 1; i < r.a.prog.length; i++) assert.ok(r.a.prog[i] >= r.a.prog[i - 1] - 1e-6, 'the swing\'s picture never jumps back: ' + r.a.prog.join(','));
      const last = r.a.prog[r.a.prog.length - 1]; assert.ok(last > 0.3 && last < 0.5, 'at the strike the picture is where the wind-up left it (' + last + ')');
    });

    await step('on: the swing draws exactly the random numbers it drew before, at the strike and not at the click', async () => {
      const r = await Q(() => {
        __stage(); const e0 = __foe('legionnaire', 16.5, 7.9, 'passive'); __seed(__hitSeed); attack('slash right'); const old = { draws: window.__rc, lost: e0.hpMax - e0.hp };
        __stage(); STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 7.9, 'passive'); __seed(__hitSeed); attack('slash right'); const atClick = window.__rc;
        let draws = 0; for (let i = 0; i < 30 && e.hp === e.hpMax; i++) { __seed(__hitSeed); update(1 / 60); draws = window.__rc; }
        STRIKE200.setOn(false); return { old, atClick, draws, lost: e.hpMax - e.hp };
      });
      assert.equal(r.atClick, 0, 'no draw at the click'); assert.equal(r.lost, r.old.lost, 'the same blow (' + r.lost + ' / ' + r.old.lost + ')');
      assert.ok(r.draws >= r.old.draws, 'the swing\'s own draws happen in the strike\'s step');
    });

    await step('on: a foe that has stepped out of reach by the strike is missed', async () => {
      const r = await Q(() => {
        __stage(); STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 7.9, 'passive'); __seed(__hitSeed); attack('slash right');
        e.y = 6.5; for (let i = 0; i < 30; i++) { __seed(__hitSeed); update(1 / 60); }
        STRIKE200.setOn(false); return { lost: e.hpMax - e.hp, strikes: STRIKE200.st.strikes };
      });
      assert.equal(r.strikes, 1); assert.equal(r.lost, 0);
    });

    await step('on: a heavier weapon winds up longer, and a shot looses sooner than a blade', async () => {
      const r = await Q(() => {
        const need = (wid) => { __stage(wid); STRIKE200.setOn(true); if (currentWeapon().ammo) G.player[currentWeapon().ammo] = 9; __foe('legionnaire', 16.5, 7.9, 'passive'); attack('slash right'); return [STRIKE200.st.lastNeed / STRIKE200.U, currentWeapon().speed, STRIKE200.st.winds]; };
        const o = { knife: need('knife'), sword: need('sword'), maul: need('p12_greatmaul'), pistol: need('pistol') }; STRIKE200.setOn(false); return o;
      });
      for (const k of Object.keys(r)) assert.equal(r[k][2], 1, k + ' wound up');
      assert.ok(r.knife[0] < r.sword[0] && r.sword[0] < r.maul[0], 'knife ' + r.knife[0] + ' < sword ' + r.sword[0] + ' < great maul ' + r.maul[0]);
      assert.ok(r.pistol[0] / r.pistol[1] < r.sword[0] / r.sword[1], 'a shot looses earlier in its motion');
    });

    await step('on: a foe\'s first blow winds up; off, it lands on the first step in reach', async () => {
      const r = await Q(() => {
        const run = (on) => {
          __stage(); STRIKE200.setOn(on); const e = __foe('legionnaire', 16.5, 8.1); let at = -1, t = 0, pose = 0;
          for (let i = 0; i < 90 && at < 0; i++) { __seed(900); update(1 / 60); t += 1 / 60; if (e.cool < STRIKE200.windOf(e) && e.cool > 0) pose++; if (G.player.hp < 400) at = t; }
          return { at: +at.toFixed(3), wind: STRIKE200.windOf(e), pose, winds: STRIKE200.st.enemyWinds };
        };
        const off = run(false), on = run(true); STRIKE200.setOn(false); return { off, on };
      });
      assert.ok(r.off.at > 0 && r.off.at <= 0.04, 'as before: struck at once (' + r.off.at + ' s)');
      assert.ok(r.on.at >= r.on.wind - 0.02 && r.on.at <= r.on.wind + 0.06, 'new: struck when the wind-up ends (' + r.on.at + ' s, wind-up ' + r.on.wind + ')');
      assert.ok(r.on.pose >= 10, 'the wind-up pose has time to show (' + r.on.pose + ' steps)'); assert.equal(r.on.winds, 1);
    });

    await step('on: step out of reach during a foe\'s wind-up and its blow finds air; it does not follow you while it winds, and is open longer', async () => {
      const r = await Q(() => {
        __stage(); STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 8.1);
        for (let i = 0; i < 8; i++) { __seed(900); update(1 / 60); }
        const committed = e.s200, x0 = e.x, y0 = e.y; Engine.cam.y = 10.6;                       // step well back
        let moved = 0; for (let i = 0; i < 40 && STRIKE200.st.enemyWhiffs === 0; i++) { __seed(900); update(1 / 60); moved = Math.max(moved, Math.hypot(e.x - x0, e.y - y0)); }
        const o = { committed, moved, whiffs: STRIKE200.st.enemyWhiffs, hp: G.player.hp, cool: e.cool }; STRIKE200.setOn(false); return o;
      });
      assert.equal(r.committed, 'wind'); assert.equal(r.whiffs, 1); assert.equal(r.hp, 400, 'no harm');
      assert.ok(r.moved < 0.01, 'rooted while it winds (moved ' + r.moved + ')'); assert.ok(r.cool > 1.5, 'open longer than after a blow that lands (' + r.cool + ')');
    });

    await step('on: a parried blow staggers the one who threw it', async () => {
      const r = await Q(() => {
        __stage(); STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 8.1); const W = STRIKE200.windOf(e); let raised = false;
        for (let i = 0; i < 90 && GUARD.state.parried === (window.__p0 = window.__p0 == null ? GUARD.state.parried : window.__p0); i++) {
          __seed(900); if (!raised && e.s200 === 'wind' && e.cool < 0.2) { triggerBlock(); raised = true; } update(1 / 60);
        }
        const o = { parried: GUARD.state.parried - window.__p0, stun: e.stun, hp: G.player.hp, staggers: STRIKE200.st.parryStaggers, W }; STRIKE200.setOn(false); return o;
      });
      assert.equal(r.parried, 1); assert.equal(r.hp, 400); assert.equal(r.staggers, 1); assert.ok(r.stun > 0.5, 'staggered (' + r.stun + ' s)');
    });

    await step('on: a blow you take shoves you back, a blocked one half as far, and a heavy one breaks your swing', async () => {
      const r = await Q(() => {
        const run = (block, swing) => {
          __stage(); G.player.hpMax = G.player.hp = 60; STRIKE200.setOn(true); const e = __foe('legionnaire', 16.5, 8.1); const y0 = Engine.cam.y; let done = false;
          for (let i = 0; i < 120; i++) {
            __seed(900);
            if (block && e.s200 === 'wind' && e.cool < 0.02 && !UPG.blocking) { triggerBlock(); UPG.parryWindow = 0; }      // guard up, past the parry window: a block
            if (swing && e.s200 === 'wind' && e.cool < 0.1 && !STRIKE200.st.pend && !done) { attack('chop down'); done = true; }
            update(1 / 60); if (G.player.hp < 60 && !STRIKE200.st.push) break;
          }
          return { back: +(Engine.cam.y - y0).toFixed(3), lost: 60 - G.player.hp, breaks: STRIKE200.st.swingBreaks, pend: !!STRIKE200.st.pend };
        };
        const open = run(false, false), blocked = run(true, false), mid = run(false, true); STRIKE200.setOn(false); return { open, blocked, mid };
      });
      assert.ok(r.open.lost > 0 && r.open.back > 0.05, 'shoved back ' + r.open.back + ' for ' + r.open.lost);
      assert.ok(r.blocked.lost > 0 && r.blocked.lost < r.open.lost && r.blocked.back > 0 && r.blocked.back < r.open.back, 'blocked: ' + JSON.stringify(r.blocked) + ' against ' + JSON.stringify(r.open));
      assert.equal(r.mid.breaks, 1, 'the swing was broken: ' + JSON.stringify(r.mid)); assert.equal(r.mid.pend, false);
    });

    await step('on: a landed blow shoves a light foe back, barely moves a heavy one, holds the world a moment, and the heavier weapon holds it longer', async () => {
      const r = await Q(() => {
        const run = (wid, type) => {
          __stage(wid); STRIKE200.setOn(true); const e = __foe(type, 16.5, 8.0, 'passive'); const y0 = e.y; __seed(__hitSeed); attack('chop down');
          let stop = 0, held = 0, back = 0; for (let i = 0; i < 80; i++) { __seed(__hitSeed); const t0 = G.tod, s = STRIKE200.st.stop; update(1 / 60); back = Math.max(back, y0 - e.y); if (s > 0) { stop = Math.max(stop, s); if (G.tod === t0) held++; } }
          return { back: +back.toFixed(3),   // the farthest it was shoved (struck, it comes back at you)
 lost: e.hpMax - e.hp, stop, held, heft: STRIKE200.heftOf(e), dead: !!e.dead };
        };
        const o = { hound: run('sword', 'hound'), legion: run('sword', 'legionnaire'), maul: run('p12_greatmaul', 'legionnaire') }; STRIKE200.setOn(false); return o;
      });
      assert.ok(r.hound.lost > 0 && !r.hound.dead && r.hound.back > 0.15, 'the hound is shoved: ' + JSON.stringify(r.hound));
      assert.ok(r.legion.lost > 0 && r.legion.back < r.hound.back, 'the legionnaire moves less: ' + JSON.stringify(r.legion) + ' against ' + JSON.stringify(r.hound));
      assert.ok(r.legion.stop > 0 && r.legion.held > 0, 'the world holds on a landed blow: ' + JSON.stringify(r.legion));
      assert.ok(r.maul.stop > r.legion.stop, 'the great maul holds longer (' + r.maul.stop + ' against ' + r.legion.stop + ' ticks)');
    });

    await step('Reduce motion: the hold is at its shortest and the view does not jolt', async () => {
      const r = await Q(() => {
        __stage('p12_greatmaul'); STRIKE200.setOn(true); const was = GFX.reduceMotion; GFX.reduceMotion = true; FEEL.state.shake = 0;
        __foe('legionnaire', 16.5, 8.0, 'passive'); __seed(__hitSeed); attack('chop down'); let stop = 0;
        for (let i = 0; i < 40; i++) { __seed(__hitSeed); update(1 / 60); stop = Math.max(stop, STRIKE200.st.stop); }
        const o = { stop, shake: FEEL.state.shake, step: STRIKE200.STEP }; GFX.reduceMotion = was; STRIKE200.setOn(false); return o;
      });
      assert.ok(r.stop > 0 && r.stop <= r.step, 'one step at most (' + r.stop + ')'); assert.equal(r.shake, 0);
    });

    await step('from behind, on a foe that has not noticed you: three times the blow, four with a knife or the perk; a foe that has seen you takes the plain blow (both settings)', async () => {
      const r = await Q(() => {
        const hit = (wid, state, facing, perk) => {
          __stage(wid); if (perk) G.player.perks.backstabber = true; const e = __foe('legionnaire', 16.5, 8.0, state); e.hpMax = e.hp = 5000; e.facing = facing; e.guard = true;
          __seed(__hitSeed); attack('thrust'); return e.hpMax - e.hp;
        };
        const N = -Math.PI / 2, Sx = Math.PI / 2;                 // the foe stands north of you: facing north, its back is to you
        return { front: hit('sword', 'idle', Sx), behind: hit('sword', 'idle', N), seen: hit('sword', 'chase', N), perk: hit('sword', 'idle', N, true),
          knifeFront: hit('knife', 'idle', Sx), knife: hit('knife', 'idle', N), side: hit('sword', 'idle', 0) };
      });
      assert.ok(r.front > 0, 'the plain blow lands');
      assert.equal(r.behind, r.front * 3, 'three times from behind (' + r.behind + ' / ' + r.front + ')');
      assert.equal(r.seen, r.front, 'a foe in chase takes the plain blow'); assert.equal(r.side, r.front, 'from the side, the plain blow');
      assert.equal(r.perk, r.front * 4, 'four with Shadow of the Culvert'); assert.equal(r.knife, r.knifeFront * 4, 'four with the Carder\'s Knife');
    });

    await step('co-op, on: a foe after the guest winds up against the guest (not the host, who is far off), strikes the guest when it ends, and never shoves the host', async () => {
      const r = await Q(() => {
        const card = { v: 1, token: 'Tok3nAbcd1234XYZ', name: 'Brother', cls: 'corsair', face: 3, level: 4, xp: 10, attrs: Object.assign({}, CLASSES.find((c) => c.id === 'corsair').attrs), weapons: ['sword', 'pistol'], weapon: 0, armor: { body: 'a_jerkin', feet: 'a_hobnails' }, pellets: 5, bolts: 0, glass: 0 };
        __stage(); STRIKE200.setOn(true); PARTNER19.join(card, { seed: 6 });
        const S = PARTNER19.S; S.x = 16.5; S.y = 7.0; S.dir = -Math.PI / 2; S.feet = 0; S.prox.x = S.x; S.prox.y = S.y; S.vx = S.vy = 0;
        const hp0 = S.pp.hp, e = __foe('legionnaire', 16.5, 6.1); e.p19t = 'guest'; e.p19r = 99; const cy = Engine.cam.y; let at = -1, t = 0;
        for (let i = 0; i < 120 && at < 0; i++) { __seed(900); update(1 / 60); t += 1 / 60; if (S.pp.hp < hp0) at = t; }
        const o = { at: +at.toFixed(3), wind: STRIKE200.windOf(e), winds: STRIKE200.st.enemyWinds, whiffs: STRIKE200.st.enemyWhiffs, hostMoved: Math.abs(Engine.cam.y - cy), hostHp: G.player.hp, target: e.p19t };
        try { PARTNER19.leave(); } catch (err) { /* none */ } STRIKE200.setOn(false); return o;
      });
      assert.equal(r.target, 'guest'); assert.equal(r.whiffs, 0, 'it did not swing at the air where the host is not');
      assert.ok(r.at >= r.wind - 0.05, 'the guest is struck after the wind-up (' + r.at + ' s, wind-up ' + r.wind + '): ' + JSON.stringify(r));
      assert.equal(r.hostHp, 400); assert.ok(r.hostMoved < 1e-6, 'the host is not shoved');
    });

    await step('the Options row switches the fight and is remembered', async () => {
      const r = await Q(() => { renderAccessibilityMenu(); const b = document.getElementById('s200-combat'); const t0 = b && b.textContent; if (b) b.click(); const t1 = b && b.textContent, on = STRIKE200.S.on, kept = localStorage.getItem('echoes-strike200'); if (b) b.click(); try { closeModal(); } catch (e) { /* none */ } return { t0, t1, on, kept, off: STRIKE200.S.on }; });
      assert.equal(r.t0, 'As before'); assert.equal(r.t1, 'New'); assert.equal(r.on, true); assert.ok(/true/.test(r.kept)); assert.equal(r.off, false);
    });

    await step('no page errors and no warnings from the module', async () => { assert.deepEqual(errors, []); });
  } finally { await browser.close(); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
