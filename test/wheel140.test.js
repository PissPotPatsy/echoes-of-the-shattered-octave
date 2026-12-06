// The wheel at the shift change (Phase 140, 6 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4176 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/wheel140.test.js
// Holds (design §6.3):
//   1. the wheel is still at six −10 s, at noon, at six +2 s and while a fight stands it down, and the 3D frame at
//      those times is the frame with GFX.wheel140 off (the path main takes);
//   2. at six +0.5 s the angle is 112.5° (a full turn in 1.6 s) and the 3D frame differs from the off frame;
//   3. the turn is done at six +2 s and the wheel is back at its start (its four hashes: the wheel as main has it);
//   4. the classic view does not move: its frame at six +0.5 s is the same with the switch on and off;
//   5. with the switch off the merged mesh is main's; with it on the merged mesh is main's too, byte for byte
//      (the wheel's eight vertices are the ones eaves78 used to append, and at rest nothing rewrites them);
//   6. the wheel's own hash differs at 90°, 180° and 270°, equals 0° at rest;
//   7. a fight stands the wheel down; GFX.quarryWork off stands it down;
//   8. a save made at six +0.5 s loads (the save format unchanged).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';
const ROOT = require('path').join(__dirname, '..');
const open140 = require(ROOT + '/tools/dev/open140');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const SEC = 90 * 24;   // js/game.js l. 2290: G.tod += dt / (90 * 24)
const SIX = 0.25, LISTEN = 19 / 24, TURN = 1.6;

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.removeItem('octave.switch.wheel140'); localStorage.removeItem('octave.switch.quarryWork'); } catch (e) { /* no storage */ } });
  await page.goto(URL0 + '/index.html?nosw=1');
  await open140(page);
  await page.evaluate(() => { GFX.wheel140 = true; GFX.quarryWork = true; if (R3D.invalidate) R3D.invalidate(); });

  // ---- 1/6. the module, the plan's wheel, its four hashes and the angle as a function of the clock
  const g = await page.evaluate(() => {
    let h = null;
    for (const id of Object.keys(G.maps)) {
      try {
        const plan = EAVES78.planOf(G.maps[id]);
        for (const b of plan.houses || []) for (const x of b.extras || []) if (x.kind === 'headframe' && !h) h = { map: id, x: x.x, y: x.y, z: x.z };
      } catch (e) { /* no plan, no headframe */ }
    }
    if (!h) return { error: 'no headframe' };
    const wr = 0.5, wz = h.z + 2.7 + wr * 0.72, spec = { x: h.x, y: h.y, wz, wr, layer: -1 };
    const angle = (tod) => (WHEEL140 ? WHEEL140.angleAt(tod) : null);
    return {
      headframe: h, spec,
      built: typeof WHEEL140 !== 'undefined', on: typeof WHEEL140 !== 'undefined' && WHEEL140.on(),
      hashes: typeof WHEEL140 !== 'undefined' ? { 0: WHEEL140.hash(0, spec), 90: WHEEL140.hash(90, spec), 180: WHEEL140.hash(180, spec), 270: WHEEL140.hash(270, spec) } : null,
      angles: {
        before: angle(SIX - 10 / SEC), six: angle(SIX), half: angle(SIX + 0.5 / SEC), done: angle(SIX + 2 / SEC),
        noon: angle(0.5), up: angle(LISTEN + 0.5 / SEC), upDone: angle(LISTEN + 2 / SEC),
      },
      deg: typeof WHEEL140 !== 'undefined' ? { half: WHEEL140.angleAt(SIX + 0.5 / SEC) * 180 / Math.PI, up: WHEEL140.angleAt(LISTEN + 0.5 / SEC) * 180 / Math.PI } : null,
    };
  });
  if (g.error) { console.log('FAIL ' + g.error); await browser.close(); process.exit(1); }
  check(g.built && g.on, 'WHEEL140 is loaded and the switch is on at the boot preset');
  check(g.hashes && g.hashes[0] === '1c2f0825' && g.hashes[90] === 'ba9da905' && g.hashes[180] === 'c2bbf395' && g.hashes[270] === 'cdd89c7d',
    'the wheel\'s four hashes are the design\'s: ' + JSON.stringify(g.hashes));
  check(g.angles.before === 0 && g.angles.six === 0 && g.angles.done === 0 && g.angles.noon === 0 && g.angles.upDone === 0,
    'still at six −10 s, at six, at six +2 s, at noon and 2 s after the up-turn');
  check(Math.abs(g.deg.half - 112.5) < 1e-6 && Math.abs(g.deg.up + 112.5) < 1e-6,
    'half a second in: 112.5° down at six and −112.5° up at the Listening Hour (' + g.deg.half.toFixed(3) + '°, ' + g.deg.up.toFixed(3) + '°)');

  // ---- 5. the merged mesh, byte for byte, with the switch on and off
  const mesh = await page.evaluate(async (h) => {
    const capture = (id) => new Promise((resolve) => {
      const key = '__mesh_' + id;
      R3D.extendMesh((m, b) => {
        if (m.id !== 'clearing') return 0;
        const v = new Uint8Array(b.B.v.buffer, b.B.v.byteOffset, b.B.nv * 12 * 4);
        const ix = new Uint8Array(b.B.i.buffer, b.B.i.byteOffset, b.B.ni * b.B.i.BYTES_PER_ELEMENT);
        let hh = 0x811c9dc5 | 0;
        for (const a of [v, ix]) for (let i = 0; i < a.length; i++) hh = Math.imul(hh ^ a[i], 16777619);
        window[key] = { hash: (hh >>> 0).toString(16), verts: b.B.nv, tris: b.B.ni / 3 };
        return 0;
      });
      const go = () => {
        G.tod = 0.5; Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
        closeModal(); loadMap('clearing'); G.state = 'play'; G.fadeT = 0; R3D.invalidate();
        const t0 = performance.now();
        const wait = () => {
          if (window[key]) { const r = window[key]; delete window[key]; resolve(r); }
          else if (performance.now() - t0 > 30000) resolve({ error: 'no mesh' });
          else requestAnimationFrame(wait);
        };
        wait();
      };
      go();
    });
    const on = await capture('on');
    GFX.wheel140 = false; R3D.invalidate();
    const off = await capture('off');
    const rangeOff = WHEEL140.range();
    GFX.wheel140 = true; R3D.invalidate();
    const on2 = await capture('on2');   // the on mesh again, after the off build, so the wheel's range is the current one
    return { on, off, on2, rangeOff: rangeOff === null };
  });
  check(mesh.on && mesh.off && mesh.on2 && mesh.on.hash === mesh.off.hash && mesh.on2.hash === mesh.on.hash && mesh.on.verts === mesh.off.verts && mesh.on.tris === mesh.off.tris,
    'the clearing\'s merged mesh is byte for byte main\'s with the switch on and off, and stable on again (' + JSON.stringify(mesh.on) + ')');
  check(mesh.rangeOff, 'a build with the switch off drops the wheel\'s range, so nothing later writes into a buffer it does not own');

  // ---- 2/3/7. the live vertices: rest writes nothing, the half-second writes the turn, the end writes the base back
  const live = await page.evaluate(async (S) => {
    const calls = [], orig = R3D.meshUpdate;
    R3D.meshUpdate = (v0, data) => { calls.push({ v0, data: Array.from(data) }); return orig(v0, data); };
    const at = (tod) => { G.tod = tod; WHEEL140.frame(); };
    G.tod = 0.5; calls.length = 0; WHEEL140.frame();
    const restCalls = calls.length;
    at(S.six + 0.5 / (90 * 24));
    const half = calls.slice();
    at(S.six + 2 / (90 * 24));
    const end = calls.slice(-1)[0];
    const base = WHEEL140.range() && Array.from(WHEEL140.range().base);
    QUARRYWORK127.fight = () => true;
    calls.length = 0; G.tod = S.six + 0.5 / (90 * 24); WHEEL140.frame();
    const fightCalls = calls.length;
    QUARRYWORK127.fight = () => false;
    GFX.quarryWork = false; calls.length = 0; WHEEL140.frame();
    const offCalls = calls.length;
    GFX.quarryWork = true;
    R3D.meshUpdate = orig;
    return { restCalls, half: half.map((c) => ({ v0: c.v0, n: c.data.length, x: c.data[0], x2: c.data[12], z: c.data[2] })), end: end && end.data.length, same: !!end && !!base && end.data.every((v, i) => v === base[i]), fightCalls, offCalls };
  }, { six: SIX });
  check(live.restCalls === 0, 'a rest frame writes nothing to the merged buffer');
  check(live.half.length === 1 && live.half[0].v0 >= 0 && live.half[0].n === 96 && live.half[0].x !== 20 && live.half[0].x2 !== 20,
    'at six +0.5 s the wheel\'s eight vertices are written turned (' + JSON.stringify(live.half[0]) + ')');
  check(live.end === 96 && live.same, 'at six +2 s the base bytes are written back, so the rest frame is main\'s');
  check(live.fightCalls === 0 && live.offCalls === 0, 'a fight, or GFX.quarryWork off, stands the wheel still');

  // ---- 1/2/3/4. the frames: 3D at rest equals the off frame, mid-turn differs; the classic view never moves
  // The 3D view draws in the game's global render() (js/r3d21.js wires it), not Engine.render: the canvas is read
  // in the same task as the draw, so nothing else can render between the frame and its PNG.
  const f = await page.evaluate(() => {
    const S = 90 * 24, T = { before: 0.25 - 10 / S, six: 0.25, half: 0.25 + 0.5 / S, done: 0.25 + 2 / S, noon: 0.5 };
    const m = G.maps.clearing; G.map = m; G.mapId = 'clearing'; G.ents = m.entities; Engine.setMap(m);
    Engine.cam.x = 14.5; Engine.cam.y = 11; Engine.cam.dir = -0.93; Engine.cam.pitch = 0.15; Engine.cam.bob = 0;
    G.fadeT = 0; if (R3D.setMode) R3D.setMode('on');
    const hash = (url) => { let h = 0x811c9dc5 | 0; const s = url.slice(url.indexOf(',') + 1); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
    // pin what a frame can vary by (prey, motes, a clock): the same scene must hash the same twice
    const pin = (fn) => {
      const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now; let sd = 7;
      Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000;
      try { return fn(); } finally { Math.random = rn; performance.now = pn; Date.now = dn; }
    };
    // Two renders per reading: the first frame after a rebuild can upload a texture and differ by a pixel; the
    // second is the settled frame the switch has to leave unchanged.
    const draw = (tod, wheel, warm) => {
      const at = warm ? 0.5 : tod;
      const once = () => pin(() => {
        GFX.wheel140 = wheel; R3D.invalidate(); G.fadeT = 0;
        G.tod = at; Engine.setTime(5);
        Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
        render(G.ents, G.tod);
        return hash(document.getElementById('r3d21-gl').toDataURL('image/png'));
      });
      once(); return once();
    };
    draw(0.5, true, true);
    const on = {}; for (const k of Object.keys(T)) on[k] = draw(T[k], true, false);
    draw(0.5, false, true);
    const off = {}; for (const k of Object.keys(T)) off[k] = draw(T[k], false, false);
    // the classic view: the 2D canvas, at the mid-turn time, with the switch on and off
    if (R3D.setMode) R3D.setMode('off'); G.tod = T.half; G.fadeT = 0;
    const classic = (wheel) => { const once = () => pin(() => { GFX.wheel140 = wheel; render(G.ents, G.tod); return hash(Engine.canvas.toDataURL('image/png')); }); once(); return once(); };
    const cOn = classic(true), cOff = classic(false);
    if (R3D.setMode) R3D.setMode('on'); GFX.wheel140 = true; R3D.invalidate(); G.fadeT = 0;
    return { on, off, rest: ['before', 'six', 'done', 'noon'].every((k) => on[k] === off[k]), half: on.half !== off.half, classic: cOn === cOff, cOn, cOff };
  });
  check(f.rest, 'the 3D frames at rest (six −10 s, six, six +2 s, noon) are the off frames: ' + JSON.stringify(f.on));
  check(f.half, 'the 3D frame at six +0.5 s differs from the off frame (the wheel is turning)');
  check(f.classic, 'the classic view at six +0.5 s is the same with the switch on and off (' + f.cOn + ')');

  // ---- 8. a save made during the turn
  const save = await page.evaluate(() => {
    G.tod = 0.25 + 0.5 / (90 * 24); G.day = 3;
    const d = snapshotGame(), copy = JSON.parse(JSON.stringify(d));
    restoreGame(copy);
    return { tod: G.tod, day: G.day, keys: Object.keys(d).filter((k) => /wheel/i.test(k)), ok: true };
  }).catch((e) => ({ ok: false, err: String(e && e.message || e) }));
  check(save.ok && Math.abs(save.tod - (0.25 + 0.5 / SEC)) < 1e-9 && save.keys.length === 0,
    'a save made at six +0.5 s loads, its clock and day kept, and it holds no wheel field (' + JSON.stringify(save) + ')');

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAILED ' + fails + ' of ' + (passes + fails) : 'ALL PASS (' + passes + ')');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
