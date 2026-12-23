// node tools/dev/fightfilm.js <outdir> [key=value ...]        env: PREVIEW_URL, PLAYWRIGHT_MODULE
// Films one staged, seeded fight in the Cinematic preset in the 3D view, as PNG frames (for tools/dev/mkgif.py), and
// writes the fight's trace beside them (trace.json: every step's state). The polish run's fight baseline and every
// before-and-after film of the combat overhaul are made with it, so two films differ only in what was changed.
//   foe=legionnaire      the species (ENEMIES id)         calling=2      class button index (0 blade ... 5 quarry)
//   weapon=sword         the weapon held                  combat=old|new the fight (js/strike200.js; old is test-only since P216)
//   map=clearing x=16.5 y=9.0 dir=-90 (degrees)           gap=1.6        how far off the foe starts
//   steps=300            sixtieths to run                 every=3        a frame every this many steps
//   swing=40             swing every this many steps (0: never), from step swingFrom=30;  dirs=chop down,slash right
//   block=0              raise the guard this many steps before each foe's blow is due (0: never)
//   back=0               step back out of reach at this step (0: never)      tod=0.45  hp=400  seed=77
//   eval=EXPR            evaluate EXPR in the page after the last frame and print it (for probing a film)
//   before=EXPR          evaluate EXPR in the page before the first frame (staging a case: LOOT odds, say)
//   shot=FILE            after eval, a screenshot of the whole window (a panel the eval opened, say)
//   dump=1               print the foe's entities (the foe, its death ghost, its body) every frame
//   moves=on|off         the Legionnaire's full set of moves (js/moves203.js); kill=N  the foe's health set to 1 at step N
// Before the first frame the live preset and R3D.active() are read and printed; anything but cinematic + 3d exits 2.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2]; if (!out) { console.error('usage: node tools/dev/fightfilm.js <outdir> [key=value ...]'); process.exit(2); }
const A = { foe: 'legionnaire', calling: '2', weapon: 'sword', combat: 'old', map: 'clearing', x: '16.5', y: '9.0', dir: '-90', gap: '1.6', steps: '300', every: '3', swing: '40', swingFrom: '30', dirs: 'chop down,slash right', block: '0', back: '0', tod: '0.45', hp: '400', seed: '77', moves: 'on', kill: '0', stun: '0' };
for (const kv of process.argv.slice(3)) { const i = kv.indexOf('='); if (i > 0) A[kv.slice(0, i)] = kv.slice(i + 1); }
A.every = String(Math.max(1, +A.every | 0)); A.steps = String(Math.max(+A.every, +A.steps | 0));
(async () => {
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^f\d+\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.__r3d21 = { automation: true, force: true }; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'on', cap: 80 })); localStorage.removeItem('echoes-strike200'); } catch (e) { /* none */ } });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3901') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await page.locator('.classlist button').nth(+A.calling).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  const live = await page.evaluate((A) => {
    GFX.illustratedScreens = false; PRESETS.apply('cinematic'); if (R3D.setMode) R3D.setMode('on'); window.requestAnimationFrame = () => 0;
    window.__seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; };
    window.CLEAN = () => { const h = document.querySelector('#hint'); if (h) h.textContent = ''; };
    __seed(+A.seed); const dir = +A.dir * Math.PI / 180;
    loadMap(A.map, { x: +A.x, y: +A.y, dir }); G.state = 'play'; G.fadeT = 0; G.tod = +A.tod; G.keys = {}; G.noise = 2; UPG.tutorial = false; UPG._ambT = 99;
    if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear');
    for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
    const p = G.player; p.hpMax = p.hp = +A.hp; p.fat = p.fatMax;
    if (!p.weapons.includes(A.weapon)) p.weapons.push(A.weapon); p.weapon = p.weapons.indexOf(A.weapon); const w = currentWeapon(); if (w.ammo) p[w.ammo] = 30;
    if (typeof STRIKE200 !== 'undefined') STRIKE200.setOn(A.combat === 'new');
    if (typeof MOVES203 !== 'undefined') { GFX.moves203 = A.moves !== 'off'; MOVES203.clear(); }
    const e = hydrate({ kind: 'enemy', type: A.foe, x: +A.x + Math.cos(dir) * +A.gap, y: +A.y + Math.sin(dir) * +A.gap }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); window.__e = e;
    window.__trace = []; window.__i = 0;
    // the page's clock is the fight's: a sixtieth of a second per step, so the pictures move at the speed they do in play
    // (rendering and taking a frame take real time, and the animation's clock would otherwise run ahead of the fight)
    window.__vt = performance.now(); const __pn = performance.now.bind(performance); void __pn; performance.now = () => window.__vt;
    window.__run = (n) => { const dirs = A.dirs.split(','); for (let k = 0; k < n; k++) { const i = window.__i++; __seed(+A.seed * 1000 + i);
        if (+A.swing && i >= +A.swingFrom && (i - +A.swingFrom) % +A.swing === 0) attack(dirs[(((i - +A.swingFrom) / +A.swing) | 0) % dirs.length]);
        if (+A.block && e.state === 'chase' && e.cool > 0 && e.cool <= +A.block / 60 && !UPG.blocking && Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) <= e.def.reach) triggerBlock();
        if (+A.kill && i === +A.kill) e.hp = 1;
        if (+A.stun && i === +A.stun) e.stun = 1.6;
        if (+A.back && i === +A.back) { Engine.cam.x -= Math.cos(dir) * 1.6; Engine.cam.y -= Math.sin(dir) * 1.6; }
        window.__vt += 1000 / 60; update(1 / 60); CLEAN();
        window.__trace.push([i, +Engine.cam.x.toFixed(3), +Engine.cam.y.toFixed(3), p.hp, +(+p.fat).toFixed(2), e.hp, e.dead ? 1 : 0, e.state, +e.x.toFixed(3), +e.y.toFixed(3), +(+e.cool).toFixed(3), +(e.stun || 0).toFixed(3), +(G.attack.t > 0 ? 1 - G.attack.t / G.attack.dur : 0).toFixed(2)]); }
      render(); };
    __run(0);
    // the switch under test (moves=off) is read as Cinematic's own value for the preset check, and logged beside it
    const m203 = GFX.moves203; if (typeof MOVES203 !== 'undefined') GFX.moves203 = true; const preset = PRESETS.current(); GFX.moves203 = m203;
    return { moves: m203 ? 'on' : 'off', preset, r3d: !!(R3D.active && R3D.active()), combat: typeof STRIKE200 !== 'undefined' && STRIKE200.S.on ? 'new' : 'old' };
  }, A);
  if (A.before) await page.evaluate((x) => { (0, eval)(x); }, A.before);
  console.log('live', JSON.stringify(live), JSON.stringify(A));
  if (live.preset !== 'cinematic' || !live.r3d) { console.error('NOT cinematic + 3d'); await browser.close(); process.exit(2); }
  let n = 0; const __i0 = (i) => i + +A.every;
  for (let i = 0; i < +A.steps; i += +A.every) {
    await page.evaluate((k) => __run(k), +A.every); await page.waitForTimeout(120);
    if (+A.dump) console.log('dump', __i0(i), await page.evaluate(() => JSON.stringify(G.ents.filter((g) => g.sprite === __e.sprite).map((g) => [g.kind, g.dead ? 'dead' : '', g.dying ? 'dying' : '', g.corpse ? 'corpse' : '', g.m203die ? 'm' : '', +(g.dieT || 0).toFixed(2), g.dieDur, g.dieStyle, +(g.facing || 0).toFixed(2), g.hidden ? 'hid' : '', g.deathStage]))));
    await page.screenshot({ path: path.join(out, 'f' + String(n++).padStart(4, '0') + '.png'), clip: { x: 0, y: 0, width: 1280, height: 600 } });
  }
  if (A.eval) console.log('eval', await page.evaluate((x) => { try { return JSON.stringify((0, eval)(x)); } catch (err) { return 'ERR ' + err.message; } }, A.eval));
  if (A.shot) { await page.waitForTimeout(300); await page.screenshot({ path: A.shot }); }
  const trace = await page.evaluate(() => window.__trace);
  fs.writeFileSync(path.join(out, 'trace.json'), JSON.stringify({ args: A, live, cols: ['step', 'x', 'y', 'hp', 'fatigue', 'foeHp', 'foeDead', 'foeState', 'foeX', 'foeY', 'foeCool', 'foeStun', 'swing'], rows: trace }) + '\n');
  const last = trace[trace.length - 1]; console.log('frames', n, 'end: hp', last[3], 'foe', last[5], last[6] ? 'dead' : last[7], errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 3)) : '');
  await browser.close(); if (errs.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
