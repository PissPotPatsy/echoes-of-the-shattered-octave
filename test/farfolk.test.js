// The optimisation of 29 Nov 2026, part four: far-off people step less often. Run:
//   PREVIEW_URL=http://127.0.0.1:4234 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/farfolk.test.js
// Every step of the world used to step every wanderer and every foe on the map, however far away. Now a wanderer, a
// Hollow on its round or a foe at rest more than sixteen tiles from every traveller takes its steps fifteen times a
// second, each with all the time that has passed since its last: its clocks and the ground it covers come out the
// same. Anyone near steps every time, and so does any foe that is roused.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4234';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 240000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });

  const r = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;                                    // the test drives the steps itself
    try { closeModal(); } catch (e) { /* none open */ }
    loadMap('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.maxHp = 9999;
    const c = Engine.cam, d2 = (e) => (e.x - c.x) * (e.x - c.x) + (e.y - c.y) * (e.y - c.y);
    const wand = G.ents.filter((e) => e && e.kind === 'npc' && e.wander && !e.lawGuard && !e.hidden);
    // stand two tiles from one wanderer; the far one is the wanderer farthest from there
    const near = wand[0]; if (!near) return { err: 'no wanderers to test with' };
    const CX = near.x + 2, CY = near.y; c.x = CX; c.y = CY;
    const far = wand.slice().sort((p, q) => d2(q) - d2(p))[0];
    if (!far || d2(far) < 20 * 20) return { err: 'no wanderer far enough off to test with' };
    // a foe at rest far away, one near, and one far away but roused: put there for the test (hidden from no one)
    const foe = (x, y, state) => { const e = hydrate({ kind: 'enemy', type: 'hound', x, y }); e.state = state; e.homeX = x; e.homeY = y; e.alertT = 8; G.ents.push(e); return e; };
    const fx = far.x, fy = far.y;
    const farFoe = foe(fx + 0.5, fy + 0.5, 'idle'), nearFoe = foe(c.x + 30, c.y, 'idle'), roused = foe(fx - 12, fy + 0.5, 'chase');
    nearFoe.x = c.x + 3; nearFoe.y = c.y + 3; nearFoe.state = 'passive';
    // watch who is stepped, and with how much time
    const log = new Map(), note = (e, k, v) => { let o = log.get(e); if (!o) log.set(e, o = { moves: 0, ground: 0, calls: 0, dt: 0, max: 0 }); if (k === 'move') { o.moves++; o.ground += v; } else { o.calls++; o.dt += v; o.max = Math.max(o.max, v); } };
    const m0 = moveWithSlide; moveWithSlide = function (e, dx, dy) { note(e, 'move', Math.hypot(dx, dy)); return m0.apply(this, arguments); };
    const e0 = enemyUpdate; enemyUpdate = function (e, dt) { note(e, 'step', dt); return e0.apply(this, arguments); };
    const walk = (e) => { e.moving = true; e.wanderT = 99; e.homeX = e.x; e.homeY = e.y; e.dir = 0.3; };
    const fx0 = far.x, fy0 = far.y;
    walk(far); walk(near);
    const T0 = far.wanderT, N = 120, DT = 1 / 60;
    const hold = () => { c.x = CX; c.y = CY; near.x = CX - 2; near.y = CY; G.vel.x = G.vel.y = 0; roused.state = 'chase'; roused.alertT = 8; roused.x = fx - 12; roused.y = fy + 0.5; farFoe.state = 'idle'; farFoe.x = fx + 0.5; farFoe.y = fy + 0.5; far.x = fx0; far.y = fy0; nearFoe.state = 'passive'; nearFoe.x = CX + 3; nearFoe.y = CY + 3; if (G.state !== 'play') G.state = 'play'; };
    for (let i = 0; i < N; i++) { hold(); far.moving = near.moving = true; update(DT); }
    const get = (e) => log.get(e) || { moves: 0, ground: 0, calls: 0, dt: 0, max: 0 };
    const out = { N, secs: N * DT, far: get(far), near: get(near), farTimer: T0 - far.wanderT, nearTimer: 99 - near.wanderT, farFoe: get(farFoe), nearFoe: get(nearFoe), roused: get(roused), farD: Math.sqrt(d2(far)) };
    // someone far who is now near: stepped every time from the first step, and paid what was owed
    log.clear(); const before = far.wanderT;
    const sx = fx0, sy = fy0; c.x = sx + 2; c.y = sy; const hold2 = () => { c.x = sx + 2; c.y = sy; far.x = sx; far.y = sy; G.vel.x = G.vel.y = 0; if (G.state !== 'play') G.state = 'play'; };
    for (let i = 0; i < 30; i++) { hold2(); far.moving = true; update(DT); }
    out.cameNear = get(far); out.cameNearTimer = before - far.wanderT; out.farFoeNear = get(farFoe);
    // a second traveller (the co-op figure) standing by far-off people: they step every time for that traveller's sake
    log.clear(); const fig = { kind: 'npc', p19fig: 'guest', nopick: true, transient: true, scale: 1, x: fx0 + 1, y: fy0, sprite: 'kaelen' }; G.ents.push(fig);
    for (let i = 0; i < 30; i++) { hold(); far.moving = true; update(DT); }
    out.byFigure = get(far); G.ents.splice(G.ents.indexOf(fig), 1);
    // and with the figure gone they are far again
    log.clear(); for (let i = 0; i < 60; i++) { hold(); far.moving = true; update(DT); }
    out.farAgain = get(far);
    moveWithSlide = m0; enemyUpdate = e0;
    return out;
  });
  if (r.err) { check(false, r.err); } else {
    const near = (a, b, e) => Math.abs(a - b) <= e;
    check(r.farD > 16, 'the far wanderer of the test is beyond sixteen tiles (' + r.farD.toFixed(1) + ')');
    check(r.near.moves === r.N, 'a wanderer near you takes every step, as before (' + r.near.moves + ' of ' + r.N + ')');
    check(r.far.moves > 0 && r.far.moves <= r.N / 3, 'a wanderer far off takes a third of the steps or fewer (' + r.far.moves + ' of ' + r.N + ')');
    // (the near wanderer's own clock is the measure of the time the world was given: on a loaded machine a module may
    // hand the core a longer step now and then, and near and far alike are given it)
    const T = r.nearTimer;
    check(near(T, r.secs, 0.1) && near(r.far.ground, 0.6 * T, 0.06) && near(r.near.ground, 0.6 * T, 0.01), 'and covers the same ground in the same time (far ' + r.far.ground.toFixed(3) + ', near ' + r.near.ground.toFixed(3) + ', due ' + (0.6 * T).toFixed(3) + ' tiles)');
    check(near(r.farTimer, T, 0.07), 'its own clock keeps true time (far ' + r.farTimer.toFixed(3) + ' s, near ' + r.nearTimer.toFixed(3) + ' s, of ' + r.secs.toFixed(3) + ' asked)');
    check(r.farFoe.calls > 0 && r.farFoe.calls <= r.N / 3 && near(r.farFoe.dt, T, 0.07), 'a foe at rest far off is stepped a third as often or less, with all the time that passed (' + r.farFoe.calls + ' steps, ' + r.farFoe.dt.toFixed(3) + ' s)');
    check(r.farFoe.max <= 0.07 + 1e-9, 'and never with more than a fifteenth of a second at once (' + r.farFoe.max.toFixed(4) + ')');
    check(r.nearFoe.calls === r.N && near(r.nearFoe.dt, T, 1e-6), 'a foe near you is stepped every time (' + r.nearFoe.calls + ')');
    check(r.roused.calls === r.N && near(r.roused.dt, T, 1e-6), 'a foe that is roused is stepped every time, however far (' + r.roused.calls + ')');
    check(r.cameNear.moves === 30 && near(r.cameNearTimer, 0.5, 0.1) && r.cameNearTimer >= 0.5 - 1e-6, 'when you come near, the far-off wanderer steps every time at once, and is paid what it was owed (' + r.cameNear.moves + ' steps, ' + r.cameNearTimer.toFixed(3) + ' s)');
    check(r.farFoeNear.calls === 30, 'and so does the foe beside it (' + r.farFoeNear.calls + ')');
    check(r.byFigure.moves === 30, 'people near a second traveller (the co-op figure) step every time (' + r.byFigure.moves + ')');
    check(r.farAgain.moves > 0 && r.farAgain.moves <= 20, 'and less often again once that traveller has gone (' + r.farAgain.moves + ' of 60)');
  }
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
