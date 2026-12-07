// The wheel at the shift change (Phase 140, 6 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4176 PLAYWRIGHT_MODULE=/path/to/playwright node test/wheel140.test.js
// A host without the browser's X/glib libraries needs LD_LIBRARY_PATH too; the Phase 140 record §11 has the local install.
// Holds (design §6.3):
//   1. the wheel is still at six −10 s, at noon and at six +32 s, and the 3D frame at those times is the frame with
//      GFX.wheel140 off (the path main takes); a fight at rest leaves that same frame;
//   2. at six +5 s the angle is 80° (three eased turns in 30 s, the owner's ruling of 6 Dec 2026) and the 3D frame
//      differs from the off frame;
//   3. the turn is done at six +32 s and the wheel is back at its start (its four hashes: the wheel as main has it);
//   4. the classic view does not move: its frame at six, six +5 s and noon is the same with the switch on and off;
//   5. with the switch off the merged mesh is main's; with it on the built merged mesh is main's too, byte for byte,
//      at six −10 s, six +5 s and noon (the wheel's eight vertices are the ones eaves78 used to append, and at rest
//      nothing rewrites them);
//   6. the wheel's own hash differs at 90°, 180° and 270°, equals 0° at rest, and the live 96 floats (all eight
//      vertices) are the wheel's geometry at 80°, 90°, 180°, 270° and the up-turn's −80°;
//   7. a fight stands the wheel down (at rest, and frozen mid-turn); GFX.quarryWork off stands it down;
//   8. a save made at six +5 s loads (the save format unchanged).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';
const ROOT = require('path').join(__dirname, '..');
const open140 = require(ROOT + '/tools/dev/open140');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const fmt = (x) => (typeof x === 'number' ? x.toExponential(1) : 'n/a');
const goodCapture = (x) => !!x && !x.error && typeof x.hash === 'string' && x.verts > 0 && x.tris > 0;
const SEC = 90 * 24;   // js/game.js l. 2290: G.tod += dt / (90 * 24)
const SIX = 0.25, LISTEN = 19 / 24;

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.removeItem('octave.switch.wheel140'); localStorage.removeItem('octave.switch.quarryWork'); } catch (e) { /* no storage */ } });
  await page.goto(URL0 + '/index.html?nosw=1');
  await open140(page);
  // The boot preset leaves the 3D view on Auto, and Auto boots to the classic view; nothing builds a 3D mesh until
  // the view is shown. The mesh and frame checks need the world pass, so turn it on and wait for its first draw.
  await page.evaluate(() => { if (R3D.setMode) R3D.setMode('on'); GFX.quarryWork = true; if (R3D.invalidate) R3D.invalidate(); });
  await page.waitForFunction(() => !!(R3D.active && R3D.active()), null, { timeout: 120000 });

  // ---- 1/6. the module, the plan's wheel, its four hashes and the angle as a function of the clock
  const g = await page.evaluate((S) => {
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
        before: angle(S.six - 10 / S.sec), six: angle(S.six), half: angle(S.six + 5 / S.sec), done: angle(S.six + 32 / S.sec),
        noon: angle(0.5), up: angle(S.listen + 5 / S.sec), upDone: angle(S.listen + 32 / S.sec),
      },
      deg: typeof WHEEL140 !== 'undefined' ? { half: WHEEL140.angleAt(S.six + 5 / S.sec) * 180 / Math.PI, up: WHEEL140.angleAt(S.listen + 5 / S.sec) * 180 / Math.PI } : null,
    };
  }, { six: SIX, listen: LISTEN, sec: SEC });
  if (g.error) { console.log('FAIL ' + g.error); await browser.close(); process.exit(1); }
  check(g.built && g.on, 'WHEEL140 is loaded and the switch is on at the boot preset');
  check(g.hashes && g.hashes[0] === '1c2f0825' && g.hashes[90] === 'ba9da905' && g.hashes[180] === 'c2bbf395' && g.hashes[270] === 'cdd89c7d',
    'the wheel\'s four hashes are the design\'s: ' + JSON.stringify(g.hashes));
  check(g.angles.before === 0 && g.angles.six === 0 && g.angles.done === 0 && g.angles.noon === 0 && g.angles.upDone === 0,
    'still at six −10 s, at six, at six +32 s, at noon and 32 s after the up-turn');
  check(!!g.deg && Math.abs(g.deg.half - 80) < 1e-6 && Math.abs(g.deg.up + 80) < 1e-6,
    'five seconds in: 80° down at six and −80° up at the Listening Hour (' + (g.deg ? g.deg.half.toFixed(3) + '°, ' + g.deg.up.toFixed(3) + '°' : 'no module') + ')');
  // the boot preset has been read; the rest of the checks choose the switch themselves
  await page.evaluate(() => { GFX.wheel140 = true; if (R3D.invalidate) R3D.invalidate(); });

  // ---- 5. the merged mesh, byte for byte, with the switch on and off
  const mesh = await page.evaluate(async () => {
    const S = 90 * 24;
    const capture = (id, tod) => new Promise((resolve) => {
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
        G.tod = tod; Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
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
    const on = await capture('on', 0.5);
    GFX.wheel140 = false; R3D.invalidate();
    const off = await capture('off', 0.5);
    const rangeOff = WHEEL140.range();
    GFX.wheel140 = true; R3D.invalidate();
    const on2 = await capture('on2', 0.5);   // the on mesh again, after the off build, so the wheel's range is the current one
    // the design's check 1: the merged mesh at six −10 s and at six +0.5 s as well. The build is static; the
    // turn is the buffer write proved below, not a rebuild.
    const beforeOn = await capture('b-on', 0.25 - 10 / S);
    GFX.wheel140 = false; const beforeOff = await capture('b-off', 0.25 - 10 / S);
    GFX.wheel140 = true; const halfOn = await capture('h-on', 0.25 + 5 / S);
    GFX.wheel140 = false; const halfOff = await capture('h-off', 0.25 + 5 / S);
    GFX.wheel140 = true; R3D.invalidate();
    const on3 = await capture('on3', 0.5);
    return { on, off, on2, on3, at: { before: beforeOn, half: halfOn, beforeOff, halfOff }, atSame: { before: beforeOn.hash === beforeOff.hash, half: halfOn.hash === halfOff.hash }, rangeOff: rangeOff === null };
  });
  check([mesh.on, mesh.off, mesh.on2, mesh.on3].every(goodCapture) && [mesh.on, mesh.on2, mesh.on3].every((x) => x.hash === mesh.off.hash && x.verts === mesh.off.verts && x.tris === mesh.off.tris),
    'the clearing\'s merged mesh is byte for byte main\'s with the switch on and off, and stable on and on again (' + JSON.stringify(mesh.on) + ')');
  check([mesh.at.before, mesh.at.half, mesh.at.beforeOff, mesh.at.halfOff].every(goodCapture) && mesh.atSame.before && mesh.atSame.half,
    'the built merged mesh is main\'s at six −10 s and at six +5 s too (the turn is a buffer write, not a rebuild)');
  check(mesh.rangeOff, 'a build with the switch off drops the wheel\'s range, so nothing later writes into a buffer it does not own');

  // ---- 2/3/6/7. the live vertices: rest writes nothing, the turn is the wheel's 96 floats, the end rewrites the base,
  // and a fight starting mid-turn holds the wheel where it is
  const live = await page.evaluate(async (S) => {
    const SEC = 90 * 24, calls = [], orig = R3D.meshUpdate;
    R3D.meshUpdate = (v0, data) => { calls.push({ v0, data: Array.from(data) }); return orig(v0, data); };
    const at = (tod) => { G.tod = tod; WHEEL140.frame(); };
    const base = WHEEL140.range() && Array.from(WHEEL140.range().base), spec = WHEEL140.spec(), v0 = WHEEL140.range() && WHEEL140.range().v0;
    const ZK = (typeof R3D !== 'undefined' && R3D.ZK) || 1;
    const turnCheck = (deg, list) => {
      if (!base || list.length !== 1 || list[0].data.length !== 96) return { deg, ok: false, n: list.length };
      const exp = WHEEL140.mesh(deg, spec), d = list[0].data;
      let max = 0, tex = 0;
      for (let i = 0; i < 8; i++) {
        const o = i * 12;
        max = Math.max(max, Math.abs(d[o] - exp[i * 3]), Math.abs(d[o + 1] - exp[i * 3 + 1]), Math.abs(d[o + 2] - exp[i * 3 + 2] * ZK));
        for (let k = 3; k < 12; k++) if (d[o + k] !== base[o + k]) tex++;
      }
      return { deg, ok: max < 1e-6 && tex === 0, max, tex, n: d.length, v0: list[0].v0 };
    };
    G.tod = 0.5; calls.length = 0; WHEEL140.frame();
    const restCalls = calls.length;
    at(S.six + 5 / SEC);
    const half = calls.slice();
    const halfC = turnCheck(80, half);
    // the clock time the eased turn reaches deg (the angle only rises through the window, so halve the interval)
    const todFor = (deg) => { let lo = 0, hi = WHEEL140.TURN_S; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (WHEEL140.angleAt(0.25 + mid / SEC) * 180 / Math.PI < deg) lo = mid; else hi = mid; } return 0.25 + hi / SEC; };
    const turns = [90, 180, 270].map((deg) => { G.tod = todFor(deg); deg = WHEEL140.angleAt(G.tod) * 180 / Math.PI; calls.length = 0; WHEEL140.frame(); return turnCheck(deg, calls.slice()); });
    G.tod = S.listen + 5 / SEC; calls.length = 0; WHEEL140.frame(); const up = turnCheck(-80, calls.slice());
    at(S.six + 32 / SEC);
    const end = calls.slice(-1)[0];
    // the design's interruption: a fight at 80° holds; a release inside the window stays held (no forward
    // jump); when the window is out the wheel returns to rest once
    at(S.six + 5 / SEC);
    QUARRYWORK127.fight = () => true;
    calls.length = 0; G.tod = S.six + 5 / SEC; WHEEL140.frame();
    const frozen = calls.length;
    QUARRYWORK127.fight = () => false;
    calls.length = 0; G.tod = 0.25 + 10 / SEC; WHEEL140.frame();
    const heldInside = calls.length;
    calls.length = 0; G.tod = 0.25 + 31 / SEC; WHEEL140.frame();
    const heldEnd = calls.slice(-1)[0];
    // a fight already on when the window opens holds at rest: a late start at six +10 s would write a turned wheel
    calls.length = 0; G.tod = 0.25 + 0.01 / SEC; QUARRYWORK127.fight = () => true; WHEEL140.frame(); const startA = calls.length;
    QUARRYWORK127.fight = () => false; calls.length = 0; G.tod = 0.25 + 10 / SEC; WHEEL140.frame(); const startB = calls.length;
    calls.length = 0; G.tod = 0.25 + 31 / SEC; WHEEL140.frame(); const startC = calls.length;
    QUARRYWORK127.fight = () => true;
    calls.length = 0; G.tod = S.six + 5 / SEC; WHEEL140.frame();
    const fightCalls = calls.length;
    QUARRYWORK127.fight = () => false;
    GFX.quarryWork = false; calls.length = 0; WHEEL140.frame();
    const offCalls = calls.length;
    GFX.quarryWork = true;
    GFX.wheel140 = false; calls.length = 0; G.tod = S.six + 5 / SEC; WHEEL140.frame();
    const wheelOffCalls = calls.length;
    GFX.wheel140 = true;
    R3D.meshUpdate = orig;
    return { hasRange: !!(base && base.length === 96 && typeof orig === 'function' && v0 !== null && v0 !== undefined), restCalls, half: half.map((c) => ({ v0: c.v0, n: c.data.length })), halfC, turns, up, frozen, heldInside, heldEnd: heldEnd && heldEnd.data.length, heldSame: !!heldEnd && !!base && heldEnd.data.every((v, i) => v === base[i]), startA, startB, startC, v0, end: end && end.data.length, same: !!end && !!base && end.data.every((v, i) => v === base[i]), fightCalls, offCalls, wheelOffCalls };
  }, { six: SIX, listen: LISTEN });
  check(live.hasRange, 'the wheel holds its 96-float range in the built clearing mesh');
  check(live.restCalls === 0, 'a rest frame writes nothing to the merged buffer');
  check(live.half.length === 1 && live.half[0].v0 === live.v0 && live.half[0].n === 96,
    'at six +5 s the wheel\'s eight vertices are written at its range (' + JSON.stringify(live.half[0]) + ')');
  check(live.halfC.ok, 'the live 96 floats are the wheel turned to 80° (all 8 vertices, z in the renderer\'s scale; max ' + fmt(live.halfC.max) + ', ' + live.halfC.tex + ' texture floats changed)');
  check(live.turns.every((t) => t.ok), 'the live buffer at 90°, 180° and 270° is the wheel\'s geometry too (' + JSON.stringify(live.turns.map((t) => ({ deg: t.deg, max: +fmt(t.max), v0: t.v0 }))) + ')');
  check(live.up.ok, 'the live buffer at the up-turn is the wheel turned −80° (max ' + fmt(live.up.max) + ')');
  check(live.frozen === 0, 'a fight starting mid-turn holds the wheel where it is: no write, no rewind');
  check(live.heldInside === 0, 'a fight released inside the 30 s stays held: no forward jump to the clock');
  check(live.heldEnd === 96 && live.heldSame, 'when the window is out the held wheel returns to rest in one write');
  check(live.startA === 0 && live.startB === 0 && live.startC === 0, 'a fight already on when the window opens holds at rest: no late start at six +10 s');
  check(live.end === 96 && live.same, 'at six +32 s the base bytes are written back, so the rest frame is main\'s');
  check(live.fightCalls === 0 && live.offCalls === 0, 'a fight at rest, or GFX.quarryWork off, stands the wheel still');
  check(live.wheelOffCalls === 0, 'GFX.wheel140 off leaves the wheel\'s range alone (no write at a turn)');

  // ---- 1/2/3/4. the frames: 3D at rest equals the off frame, mid-turn differs; the classic view never moves
  // The 3D view draws in the game's global render() (js/r3d21.js wires it), not Engine.render: the canvas is read
  // in the same task as the draw, so nothing else can render between the frame and its PNG.
  const f = await page.evaluate(() => {
    const S = 90 * 24, T = { before: 0.25 - 10 / S, six: 0.25, half: 0.25 + 5 / S, done: 0.25 + 32 / S, noon: 0.5 };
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
    // check 7's 3D frame: a fight at rest leaves the frame the switch-off frame
    QUARRYWORK127.fight = () => true;
    const fightOn = draw(T.six, true, false), fightOff = draw(T.six, false, false);
    QUARRYWORK127.fight = () => false;
    // the classic view: the 2D canvas at six, six +5 s and noon, with the switch on and off. The frame has
    // its own life that is nothing to do with the wheel: the clearing's screen-space leaves are cleared, and
    // the stars, the windbells' leaves and the flash/motion passes are switched off for the comparison. Held
    // still, the classic frame is bit-identical from render to render (verified over twelve draws); the two
    // switch states are then comparable byte for byte.
    if (R3D.setMode) R3D.setMode('off'); G.fadeT = 0;
    const QUIET = { stars: false, leaves: false, reduceMotion: true, noFlash: true }, wasQuiet = {};
    for (const k of Object.keys(QUIET)) { wasQuiet[k] = GFX[k]; GFX[k] = QUIET[k]; }
    const classic = (tod, wheel) => { G.tod = tod; const once = () => pin(() => {
      GFX.wheel140 = wheel;
      try { if (typeof PARTICLES !== 'undefined' && PARTICLES.list) PARTICLES.list.length = 0; } catch (e) { /* no particles */ }
      render(G.ents, G.tod); return hash(Engine.canvas.toDataURL('image/png'));
    }); once(); return once(); };
    const cpair = (tod) => { const a = classic(tod, true), b = classic(tod, false); return { on: a, off: b, same: a === b }; };
    const cHalf = cpair(T.half), cSix = cpair(T.six), cNoon = cpair(T.noon);
    for (const k of Object.keys(QUIET)) GFX[k] = wasQuiet[k];
    if (R3D.setMode) R3D.setMode('on'); GFX.wheel140 = true; R3D.invalidate(); G.fadeT = 0;
    return { on, off, rest: ['before', 'six', 'done', 'noon'].every((k) => on[k] === off[k]), half: on.half !== off.half, fightSame: fightOn === fightOff, classic: cHalf.same && cSix.same && cNoon.same, cHalf, cSix, cNoon };
  });
  check(f.rest, 'the 3D frames at rest (six −10 s, six, six +2 s, noon) are the off frames: ' + JSON.stringify(f.on));
  check(f.half, 'the 3D frame at six +5 s differs from the off frame (the wheel is turning)');
  check(f.fightSame, 'a fight at rest leaves the 3D frame the switch-off frame');
  // a frame that never drew anything would make every on/off pair equal: six and noon must not be equal
  check(f.on.six !== f.on.noon, 'the 3D view drew a real frame: six and noon differ (' + f.on.six + ' / ' + f.on.noon + ')');
  check(f.cSix.on !== f.cNoon.on, 'the classic view drew a real frame: six and noon differ (' + f.cSix.on + ' / ' + f.cNoon.on + ')');
  check(f.classic, 'the classic view at six, six +5 s and noon is the same with the switch on and off (' + JSON.stringify({ half: [f.cHalf.on, f.cHalf.off], six: [f.cSix.on, f.cSix.off], noon: [f.cNoon.on, f.cNoon.off] }) + ')');

  // ---- 8. a save made during the turn
  const save = await page.evaluate(() => {
    G.tod = 0.25 + 5 / (90 * 24); G.day = 3;
    const d = snapshotGame(), copy = JSON.parse(JSON.stringify(d));
    restoreGame(copy);
    return { tod: G.tod, day: G.day, keys: Object.keys(d).filter((k) => /wheel/i.test(k)), ok: true };
  }).catch((e) => ({ ok: false, err: String(e && e.message || e) }));
  check(save.ok && Math.abs(save.tod - (0.25 + 5 / SEC)) < 1e-9 && save.keys.length === 0,
    'a save made at six +5 s loads, its clock and day kept, and it holds no wheel field (' + JSON.stringify(save) + ')');

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAILED ' + fails + ' of ' + (passes + fails) : 'ALL PASS (' + passes + ')');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
