// Rooms of their own height (Phase 137, 4 Dec 2026): ceilings that change height room to room. Run:
//   PREVIEW_URL=http://127.0.0.1:4176 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/rooms137.test.js
// Holds:
//   1. the map's per-cell ceiling (GameMap.ceilAt / setCeil; 0 = the map's own ceilZ) and that it makes a map relief;
//   2. the Classic view draws each room's ceiling at its own height: in the Cloister's choir-room the ceiling at the
//      top of the view is at the depth a 2.3 ceiling gives, and in the vestry at the depth a 1.55 ceiling gives (1.2 until
//      Phase 225: the Aegis can walk in, and stands 1.36, js/ceilings225.js);
//   3. a wall reaches the ceiling of the room it is seen from, and a step down shows its face (no row of the view is
//      left unfilled between the ceilings and the ground);
//   4. the 3D view's mesh has ceilings at each room's height and the faces of the steps;
//   5. the switch off gives back the place exactly as it was before (one storey, flat: frame byte for byte the same
//      as the place built with no room heights), and on again gives the rooms back;
//   6. the chandeliers hang from the ceiling of their own room;
//   7. the Options row, with French.
// tools/dev/framehash.js and tools/dev/meshhash.js compare every other place's frames and meshes with main's.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { window.__r3d21 = { automation: true }; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* */ } });
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });

  // 1. the data
  const d = await page.evaluate(() => {
    const m = new GameMap('t137', 'test', 8, 6, { ceil: 't_stone', spawn: { x: 1.5, y: 1.5, dir: 0 } });
    const a = [m.ceilAt(2, 2), m.ceilH === undefined || m.ceilH === null];
    m.ceilZ = 1.5; m.setCeil(1, 1, 3, 3, 2.4);
    const b = [m.ceilAt(2, 2), m.ceilAt(5, 2), m.ceilAt(-1, 0), m.ceilH instanceof Float32Array];
    Engine.setMap(m); const relief = !!m.relief;
    return { a, b, relief };
  });
  check(d.a[0] === 1 && d.a[1], 'a map with one ceiling has no per-cell ceilings; ceilAt gives its ceilZ (1)');
  check(d.b[0] === Math.fround(2.4) && d.b[1] === 1.5 && d.b[2] === 1.5 && d.b[3] && d.relief, 'setCeil gives a room its own height; elsewhere ceilAt is ceilZ; the map then takes the relief walk ' + JSON.stringify(d.b));

  // a game, for the places
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    window.__pin = (fn) => { const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now; let sd = 7; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000; try { return fn(); } finally { Math.random = rn; performance.now = pn; Date.now = dn; } };
    window.__frame = (id, x, y, dir, pitch) => __pin(() => {
      closeModal(); G.state = 'paused'; G.day = 3; G.tod = 0.5; loadMap(id, { x, y, dir }); G.fadeT = 0; Engine.cam.pitch = pitch || 0; Engine.cam.bob = 0; Weather.hold('clear');
      for (const k of ['coldBreath', 'windSigns', 'dyingLights']) GFX[k] = false;
      const ents = G.ents.filter(e => e.kind === 'deco');
      for (const e of ents) { for (const k of Object.keys(e)) if (k.startsWith('anim') && typeof e[k] === 'number') e[k] = (k === 'animSX' || k === 'animSY' || k === 'animAlpha') ? 1 : 0; e.animSprite = null; e.animFlip = false; e._fb = 0; }
      PARTICLES.mapId = null; ANIM.dirLast = Engine.cam.dir;
      Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
      Engine.render(ents, G.tod);
      const c = Engine.canvas, px = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
      let h = 0x811c9dc5 | 0; for (let i = 0; i < px.length; i++) h = Math.imul(h ^ px[i], 16777619);
      return (h >>> 0).toString(16);
    });
  });

  // 2 and 3. the Classic view in the Cloister (the frame's own depth and material, through a post hook)
  const c = await page.evaluate(() => {
    let cap = null; Engine.addPostHook((FI) => { if (window.__cap137) { const { dbuf, mbuf, w, h, horizon, cam } = FI; cap = { dbuf: dbuf.slice(), mbuf: mbuf.slice(), w, h, horizon, camZ: cam.z }; } }, 999);
    const look = (x, y, dir, z) => {
      window.__cap137 = true; __frame('cloister', x, y, dir, 0); window.__cap137 = false;
      const { dbuf, mbuf, w, h, horizon, camZ } = cap, col = w >> 1;
      let unfilled = 0, best = null;
      for (let yy = 0; yy <= horizon; yy++) { const o = yy * w + col; if (mbuf[o] === 0 && dbuf[o] >= 1e9) unfilled++; }
      for (let yy = 2; yy < horizon - 4; yy++) { const o = yy * w + col; if (mbuf[o] === 7) { best = { y: yy, t: +dbuf[o].toFixed(3), want: +(h * (z - camZ) / (horizon - yy)).toFixed(3) }; break; } }
      return { best, unfilled };
    };
    const choir = look(9.5, 8.5, -Math.PI / 2, 2.3), vestry = look(2.5, 13.5, -Math.PI / 2, 1.55), across = look(8.5, 12.5, Math.PI, 2.3);
    return { m: { relief: !!G.map.relief, ceilH: !!G.map.ceilH, choir: G.map.ceilAt(9, 8), vestry: G.map.ceilAt(2, 12) }, choir, vestry, across };
  });
  check(c.m.relief && c.m.ceilH && Math.abs(c.m.choir - 2.3) < 1e-6 && Math.abs(c.m.vestry - 1.55) < 1e-6, 'the Cloister: the choir-room under a 2.3 ceiling, the vestry under 1.55, drawn by the relief walk ' + JSON.stringify(c.m));
  const near = (b) => b && Math.abs(b.t - b.want) / b.want < 0.03;
  check(near(c.choir.best), 'the choir-room\'s ceiling is drawn at 2.3 (depth at the top of the view ' + JSON.stringify(c.choir.best) + ')');
  check(near(c.vestry.best), 'the vestry\'s ceiling is drawn at 1.55 (' + JSON.stringify(c.vestry.best) + ')');
  check(c.choir.unfilled === 0 && c.vestry.unfilled === 0 && c.across.unfilled === 0, 'no row above the horizon is left unfilled, looking along the choir-room, in the vestry, and across into the vestry from the choir-room (' + [c.choir.unfilled, c.vestry.unfilled, c.across.unfilled] + ')');

  // 5. the switch (the Cloister's sun-shaft motes drift with the frames since a place was first lit, so they are off here:
  // a place built afresh starts them again, and the comparison is of the rooms, not of where a mote has got to)
  const s = await page.evaluate(() => {
    GFX.sunShafts = false;
    const on1 = __frame('cloister', 9.5, 12.5, -Math.PI / 2, 0.15);
    GFX.rooms137 = false; ROOMS137.refresh();
    const off = __frame('cloister', 9.5, 12.5, -Math.PI / 2, 0.15), offState = { ceilH: !!G.map.ceilH, relief: !!G.map.relief };
    // the place as built with no room heights at all: a fresh world, the module not applied
    // (each place keeps some state of its own from being visited, the same on main: so the fresh one is visited once
    // too, as the switched one was, before the frame that is compared)
    const fresh = buildAllMaps().cloister; G.maps.cloister = fresh;
    __frame('cloister', 9.5, 12.5, -Math.PI / 2, 0.15); const plain = __frame('cloister', 9.5, 12.5, -Math.PI / 2, 0.15);
    GFX.rooms137 = true; ROOMS137.refresh(); const on2 = __frame('cloister', 9.5, 12.5, -Math.PI / 2, 0.15);
    GFX.sunShafts = true;
    return { on1, off, plain, on2, offState, back: !!G.map.ceilH };
  });
  check(s.off === s.plain && !s.offState.ceilH && !s.offState.relief, 'the switch off: the Cloister one storey and flat again, its frame byte for byte the frame of the place built with no room heights (' + s.off + ')');
  check(s.on1 !== s.off && s.back, 'the switch on again: the rooms have their heights back (' + s.on1 + ' / ' + s.on2 + ')');

  // 4. the 3D view's mesh
  const r = await page.evaluate(async () => {
    if (typeof R3D === 'undefined') return null;
    window.__m137 = null;
    R3D.extendMesh((m, h) => { if (m.id !== 'cloister') return 0; const B = h.B, zs = new Map(); for (let i = 0; i < B.nv; i++) { const z = Math.round(B.v[i * 12 + 2] / (h.ZK || 1) * 100) / 100; zs.set(z, (zs.get(z) || 0) + 1); } window.__m137 = Object.fromEntries(zs); return 0; });
    R3D.setMode('on'); closeModal(); loadMap('cloister', { x: 9.5, y: 12.5, dir: -Math.PI / 2 }); G.state = 'play'; R3D.invalidate();
    for (let i = 0; i < 4 && !window.__m137; i++) { try { render(); } catch (e) { return { err: e.message }; } await new Promise((res) => setTimeout(res, 250)); }
    R3D.setMode('off');
    return window.__m137;
  });
  console.log('  3D mesh heights: ' + JSON.stringify(r).slice(0, 300));
  if (r && !r.err) check((r['2.3'] || 0) > 100 && (r['1.55'] || 0) > 10, 'the 3D mesh: ceilings (and walls) at 2.3 over the choir-room and at 1.55 over the vestry, with the step between (' + (r['2.3'] || 0) + ' and ' + (r['1.55'] || 0) + ' vertices)');
  else check(false, 'the 3D mesh was built (' + JSON.stringify(r) + ')');

  // 6. the chandeliers
  const ch = await page.evaluate(() => {
    const out = [];
    for (const id of ['cloister', 'malting']) { const m = G.maps[id]; for (const e of (m._p12r || [])) if (e._p12r && e._p12r.k === 'chand') out.push([id, +(e.scale + e._p12r.drop).toFixed(3), +m.ceilAt(Math.floor(e.x), Math.floor(e.y)).toFixed(3), e.sprite]); }
    return out;
  });
  check(ch.length >= 2 && ch.every(([, top, ceil]) => Math.abs(top - ceil) < 1e-3), 'the chandeliers hang from the ceiling of their own room ' + JSON.stringify(ch));

  // 7. the Options row
  const o = await page.evaluate(() => { try { renderAccessibilityMenu(); } catch (e) { return { err: e.message }; } const b = document.getElementById('gfx-rooms137'); const r = { row: !!b, text: b && b.textContent }; closeModal(); return r; });
  const fr = require('fs').readFileSync(require('path').join(__dirname, '..', 'tools', 'i18n', 'p137-rooms.tsv'), 'utf8');
  check(o.row && o.text === 'On' && /Des pièces à leur propre hauteur/.test(fr), 'the Options row "Rooms of their own height" is there and on, with its French');
  check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails + ' of ' + (fails + passes) : 'ALL ' + passes + ' PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
