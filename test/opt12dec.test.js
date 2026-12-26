// The optimisation of 12 Dec 2026 (record: story/Game Layer/Optimisation of 12 Dec 2026.md).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/opt12dec.test.js
//   (OLD_URL=<main served elsewhere>: the first of the two games is main's own code)
// Each change keeps the game's answers the same, against the old code as the reference:
// (1) dress182's pass after each step (js/dress182.js): the old pass walked every entity of the place every step to find
//     people never looked at. The new one looks only when the list changed: new people at the end are looked at where
//     they stand, anything else (a list replaced, people put in the middle, the place changed) walks the whole list, and a
//     whole walk every fifteenth step is kept as a safety net. Two games played the same way, one with the old pass and
//     one with the new, end with every person in the same clothes, at the same place in the list; after every step no one
//     is left unlooked at; and a quiet step in Wethercombe reads none of its 2,269 things.
// (2) the Chapel's office (js/organum179.js tickOffice): every worshipper every tick where the old sums put them, and the
//     seated pictures' names no longer asked of LIVED160 every tick.
// (3) the Valley's drops (js/valley180.js meetDrops): the same drops burst, in the same order, asking only the cells near.
// (4) arriving at Port Cantabile (js/paintfolk76.js): a look is rigged when first painted (or one a frame ahead), not all on
//     arrival; every frame's pixels the same as the old way's for 150 frames.
'use strict';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4232';

async function newGame(browser, errors, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { let s = 1212; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.setItem('octave.extras17.v1', JSON.stringify({ v: 2, ack: 1, done: 1, w: 1, res: {} })); } catch (e) { /* none */ } });
  await page.goto((url || URL) + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof DRESS182 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Opt Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip');
  await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; try { closeModal(); } catch (e) { /* none */ } });
  return page;
}

// the same play in both games: the peopled places, the hours moving on in jumps (travellers come and go, the lived-in
// rooms fill and empty, the shifts change), and after every step a look for anyone the pass has not looked at
const PLAY = (old) => {
  if (old) DRESS182.stepPass = (m) => DRESS182.apply(m, false);   // the pass as it was: every entity, every step
  const PLACES = [['oakhaven', 6], ['tavern', 17], ['p22_combe', 12], ['p22_bellwether', 18], ['cantabile_harbour', 11], ['whispergrove', 9], ['lib_conservatory', 10], ['oakhaven', 18.5], ['greenhall', 12], ['flume_landing', 8]];
  const seen = new Set(), sig = [], stats = { steps: 0, undressedAfter: 0, dressedInSteps: 0, lookedInSteps: 0, maps: 0 };
  for (const [id, h0] of PLACES) {
    if (!G.maps[id]) continue;
    G.tod = h0 / 24; const sp = G.maps[id].spawn; loadMap(id, { x: sp.x, y: sp.y, dir: sp.dir || 0 }); G.state = 'play'; G.fadeT = 0; stats.maps++;
    seen.add(id);
    for (let s = 0; s < 360; s++) {
      if (s % 30 === 29) G.tod = (G.tod + 0.37 / 24 * (1 + (s % 7))) % 1;     // a jump of the hours
      const prev = new Map(); for (const e of G.map.entities) if (e) prev.set(e, e._d182 === undefined);
      G.state = 'play'; update(1 / 60); stats.steps++;
      let left = 0; for (const e of G.map.entities) { if (!e) continue; if (e._d182 === undefined) left++; }
      for (const e of G.map.entities) if (e && e._d182 !== undefined && (!prev.has(e) || prev.get(e))) { stats.lookedInSteps++; if (e._d182 && e._d182.to) stats.dressedInSteps++; }
      if (left) stats.undressedAfter++;
    }
  }
  for (const id of seen) for (const [i, e] of G.maps[id].entities.entries()) if (e && (e.kind === 'npc' || e._d182 !== undefined)) sig.push(id + '#' + i + ':' + (e.id || '') + ':' + e.sprite + ':' + (e._d182 ? e._d182.from + '>' + e._d182.to : String(e._d182)));
  return { stats, sig };
};

// the old per-worshipper sums of js/organum179.js tickOffice (as at e0da3daf), as a function of the figure, the office's
// time t, LIVED160's seated picture, and the Chapel's id. OLEN, OPRE and AP.x are the module's constants.
const REF_OFFICE = `(function (e, t, seat, CHAPEL) {
  const OLEN = 50 / 60, OPRE = 20 / 60, AP = { x: 16.5 }, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hymn = t > 0.55 && t < 0.72;
  const b = e._base, look = (b !== 'townsman' && b !== 'townswoman') || !DRESS182.on() ? b : (DRESS182.lookFor(CHAPEL, b, e._p179, null) || b);
  const inT = clamp((t + OPRE - e._delay) / 0.08, 0, 1), outT = clamp((t - OLEN - (0.2 - e._delay * 0.5)) / 0.12, 0, 1), k = outT > 0 ? 1 - outT : inT;
  const [sx, sy] = e._seat, L1 = sy - 0.9, L2 = Math.abs(sx - AP.x), d = k * (L1 + L2);
  const o = {};
  o.hidden = k <= 0.001 || (outT >= 1);
  if (d <= L1) { o.x = AP.x; o.y = 0.9 + d; o.facing = outT > 0 ? -Math.PI / 2 : Math.PI / 2; } else { o.x = AP.x + Math.sign(sx - AP.x) * (d - L1); o.y = sy; o.facing = Math.sign(sx - AP.x) > 0 ? 0 : Math.PI; }
  const sitting = k >= 1 && t >= 0 && t <= OLEN && !hymn, plainS = sitting ? seat(e._base) : e._base, want = sitting ? seat(look) : look;
  o.sprite = want; o.yOff = sitting ? -0.27 : 0; if (sitting) o.facing = undefined;
  o.d = want !== plainS ? plainS + '>' + want : null; o.sitting = sitting;
  return o;
})`;
// the old walk of js/valley180.js meetDrops (as at e0da3daf): the indices of the drops met, in the order met
const REF_DROPS = `(function (DROPS, c, feet, burst) {
  const r2 = 0.42 * 0.42, out = [];
  for (let i = 0; i < DROPS.length; i += 4) {
    const dx = DROPS[i] - c.x, dy = DROPS[i + 1] - c.y; if (dx * dx + dy * dy > r2) continue;
    const dz = DROPS[i + 2] - feet; if (dz < 0 || dz > 1.05) continue;
    if (burst.has(i)) continue;
    out.push(i);
  }
  return out;
})`;

// arriving at the Lantern Yard, Port Cantabile, and 150 frames after: turning round once and walking along the quay, the
// figures' poses moving with the clock. Every frame's pixels are hashed (two independent hashes over every byte), and
// the rigging done in each frame is counted and timed. lazy = false is the old way: every look rigged on arrival.
const ARRIVE = async (lazy) => {
  PAINTFOLK.lazy = lazy;
  Engine.setWeather({}); PARTICLES.list = []; ANIM.dt = 1 / 30; ANIM.T = 3; Engine.setTime(3);
  Math.random = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  G.state = 'play'; G.fadeT = 0; G.tod = 11 / 24; Engine.setFlicker(1); Engine.cam.pitch = 0; Engine.cam.bob = 0;
  const m0 = PAINTFOLK.stats().models, t0 = performance.now();
  loadMap('cantabile_harbour', { x: 33.5, y: 49.5, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0;
  const loadMs = performance.now() - t0, atLoad = PAINTFOLK.stats().models - m0;
  Engine.setWeather({}); PARTICLES.list = [];
  const cv = Engine.ctx.canvas, hashes = [], built = [], ms = [];
  for (let f = 0; f < 150; f++) {
    ANIM.T = 3 + f / 30; Engine.setTime(ANIM.T);
    Engine.cam.dir = -Math.PI / 2 + Math.min(1, f / 90) * Math.PI * 2;
    if (f >= 90) { Engine.cam.x = 33.5 + (f - 90) * 0.12; Engine.cam.y = 49.5 - (f - 90) * 0.02; }
    const b0 = PAINTFOLK.stats().models, a = performance.now();
    Engine.render(G.ents, G.tod);
    ms.push(performance.now() - a); built.push(PAINTFOLK.stats().models - b0);
    const d = Engine.ctx.getImageData(0, 0, cv.width, cv.height).data; let h1 = 0, h2 = 2166136261;
    for (let i = 0; i < d.length; i++) { h1 = (Math.imul(h1, 31) + d[i]) | 0; h2 = Math.imul(h2 ^ d[i], 16777619); }
    hashes.push((h1 >>> 0).toString(16) + ':' + (h2 >>> 0).toString(16));
  }
  return { loadMs, atLoad, hashes, built, ms, px: cv.width * cv.height, models: PAINTFOLK.stats().models - m0, people: G.ents.filter((e) => e && e.kind === 'npc').length };
};

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    // ---- 1. dress182's pass after each step: old and new, the same game played twice
    // (OLD_URL: the old game itself, served from main, in place of the old ways kept behind PAINTFOLK.lazy and DRESS182.stepPass)
    let page = await newGame(browser, errors, process.env.OLD_URL);
    const arrA = await page.evaluate(ARRIVE, false);
    const A = await page.evaluate(PLAY, true);
    await page.close();
    page = await newGame(browser, errors);
    const arrB = await page.evaluate(ARRIVE, true);
    const B = await page.evaluate(PLAY, false);
    let firstDiff = -1; for (let i = 0; i < Math.max(A.sig.length, B.sig.length); i++) if (A.sig[i] !== B.sig[i]) { firstDiff = i; break; }
    console.log(JSON.stringify({ old: A.stats, new: B.stats, people: A.sig.length, firstDiff, a: A.sig[firstDiff], b: B.sig[firstDiff] }));
    check(A.sig.length > 100 && firstDiff < 0, 'dress182: the same ' + B.sig.length + ' people in the same clothes at the same places in ten places\' lists, old pass and new, after ' + B.stats.steps + ' steps' + (firstDiff >= 0 ? ' (first different: ' + A.sig[firstDiff] + ' / ' + B.sig[firstDiff] + ')' : ''));
    check(B.stats.lookedInSteps >= 20 && B.stats.lookedInSteps === A.stats.lookedInSteps && B.stats.dressedInSteps === A.stats.dressedInSteps, 'dress182: the people made during the steps were looked at by the step pass, as by the old (' + B.stats.lookedInSteps + ' looked at, ' + B.stats.dressedInSteps + ' re-dressed; old ' + A.stats.lookedInSteps + ', ' + A.stats.dressedInSteps + ')');
    check(B.stats.undressedAfter === 0, 'dress182: after every one of ' + B.stats.steps + ' steps nobody is left unlooked at (' + B.stats.undressedAfter + ' steps with someone left)');

    // ---- 4. arriving at the Lantern Yard (js/paintfolk76.js): the same pictures, frame by frame, with the rigging spread
    let same = 0, firstDiff4 = -1; arrA.hashes.forEach((h, i) => { if (h === arrB.hashes[i]) same++; else if (firstDiff4 < 0) firstDiff4 = i; });
    const sum = (a, n) => a.slice(0, n).reduce((x, y) => x + y, 0), worst = (a) => Math.max(...a);
    console.log(JSON.stringify({ old: { loadMs: +arrA.loadMs.toFixed(0), atLoad: arrA.atLoad, frame0: arrA.built[0], first10: sum(arrA.built, 10), models: arrA.models, ms0: +arrA.ms[0].toFixed(0), worstMs: +worst(arrA.ms).toFixed(0) }, new: { loadMs: +arrB.loadMs.toFixed(0), atLoad: arrB.atLoad, frame0: arrB.built[0], first10: sum(arrB.built, 10), maxBuilt: worst(arrB.built), models: arrB.models, ms0: +arrB.ms[0].toFixed(0), worstMs: +worst(arrB.ms).toFixed(0) }, people: arrB.people, same, firstDiff4 }));
    check(same === arrA.hashes.length && arrA.hashes.length === 150, 'paintfolk76: arriving at the Lantern Yard and 150 frames after (turning round, walking the quay), every frame\'s ' + arrA.px + ' pixels the same, old way and new (' + same + ' of ' + arrA.hashes.length + ' frames' + (firstDiff4 >= 0 ? '; first different: frame ' + firstDiff4 : '') + ')');
    check(arrA.atLoad + arrA.built[0] >= 20 && arrB.atLoad + arrB.built[0] <= (arrA.atLoad + arrA.built[0]) / 2, 'paintfolk76: arrival and the first frame rig ' + (arrB.atLoad + arrB.built[0]) + ' looks, not ' + (arrA.atLoad + arrA.built[0]) + ' (the rest built one a frame ahead, or when first painted)');
    check(arrB.models >= arrA.models - 2, 'paintfolk76: by the 150th frame ' + arrB.models + ' looks are rigged (the old way: ' + arrA.models + ')');

    // the cost: reads of Wethercombe's list by the pass, over thirty quiet steps (the pass on, less the pass off)
    const cost = await page.evaluate(() => {
      G.tod = 0.5; const sp = G.maps.p22_combe.spawn; loadMap('p22_combe', { x: sp.x, y: sp.y, dir: sp.dir || 0 }); G.state = 'play';
      for (let i = 0; i < 20; i++) update(1 / 60);
      const m = G.map, arr = m.entities; let n = 0;
      m.entities = new Proxy(arr, { get(t, p, r) { if (typeof p === 'string' && p.charCodeAt(0) >= 48 && p.charCodeAt(0) <= 57) n++; return Reflect.get(t, p, r); } });
      update(1 / 60); update(1 / 60);                                     // the list's new face is seen once
      const run = (on) => { GFX.dress182 = on; n = 0; for (let i = 0; i < 30; i++) { G.state = 'play'; update(1 / 60); } return n; };
      const off1 = run(false), on1 = run(true), off2 = run(false), on2 = run(true);
      GFX.dress182 = true; m.entities = arr;
      return { ents: arr.length, pass: Math.round((on1 + on2 - off1 - off2) / 2) };
    });
    console.log(JSON.stringify(cost));
    check(cost.pass <= 3.2 * cost.ents, 'dress182: thirty quiet steps in Wethercombe read its ' + cost.ents + ' things at most three times in all (once as the switch comes back on, twice as the safety net), not thirty times (' + cost.pass + ' reads)');

    // the one way past the new pass: someone put in the middle of the list in the same step as someone else is taken out
    // before its end. The safety net finds them; how long it takes, in steps.
    const slip = await page.evaluate(() => {
      G.tod = 0.5; const sp = G.maps.oakhaven.spawn; loadMap('oakhaven', { x: sp.x, y: sp.y, dir: sp.dir || 0 }); G.state = 'play';
      for (let i = 0; i < 5; i++) update(1 / 60);
      const worst = { steps: 0 }, m = G.map;
      for (let k = 0; k < 15; k++) {
        for (let i = 0; i < k; i++) update(1 / 60);
        const e = { kind: 'npc', id: 'p152_slip' + k, sprite: 'townsman', x: 30.5, y: 30.5, homeX: 30.5, homeY: 30.5, transient: true, solid: true, radius: 0.35, scale: 1 };
        const j = m.entities.findIndex((o, i) => i > 10 && o && o.kind === 'deco' && !o.solid);
        const out = m.entities.splice(j, 1)[0]; m.entities.splice(3, 0, e);
        let s = 0; while (e._d182 === undefined && s < 100) { update(1 / 60); s++; }
        worst.steps = Math.max(worst.steps, s);
        m.entities.splice(m.entities.indexOf(e), 1); m.entities.splice(j, 0, out);
      }
      return worst;
    });
    console.log(JSON.stringify(slip));
    check(slip.steps <= 15, 'dress182: a person slipped into the middle of the list (another taken out the same step) is dressed within ' + slip.steps + ' steps (at most 15, a quarter of a second at 60 a second)');

    // ---- 2. the Chapel's office (js/organum179.js tickOffice): every worshipper, every tick, from before the doors open
    // to after the last has gone, against the old sums embedded here; and the seated pictures' names asked of LIVED160
    const ofc = await page.evaluate((REF) => {
      G.state = 'title'; EXTRAS17.start('organum'); try { closeModal(); hide('#event'); } catch (e) { /* none */ }
      const O = ORGANUM179, old = (0, eval)(REF);
      G.day = 3; G.tod = 11.5 / 24; loadMap(O.CHAPEL, { x: 16.5, y: 1.8, dir: Math.PI / 2 }); G.state = 'play';
      const _ss = LIVED160.seatedSprite; let asks = 0; LIVED160.seatedSprite = function () { asks++; return _ss.apply(this, arguments); };
      let ticks = 0, checked = 0, diff = 0, first = null, sitting = 0; const askPerTick = [];
      for (let h = 11.55; h < 13.3; h += 0.004) {
        G.tod = h / 24; G.state = 'play'; asks = 0; update(1 / 60); ticks++;
        const A = O.officeAt(G.tod * 24, G.day | 0); if (!A) continue;
        let seated = 0;
        for (const e of G.map.entities) {
          if (!e || !e._p179 || !e._wor || e._chor) continue;
          const want = old(e, A.t, (n) => _ss(n, false), O.CHAPEL);
          const got = { hidden: e.hidden, x: e.x, y: e.y, facing: e.facing, sprite: e.sprite, yOff: e.yOff, d: want.d ? (e._d182 ? e._d182.from + '>' + e._d182.to : 'none') : null };
          checked++; if (want.sitting) seated++;
          for (const k of Object.keys(got)) if (!Object.is(got[k], want[k])) { diff++; if (!first) first = { h: +h.toFixed(3), id: e._p179, k, got: got[k], want: want[k] }; break; }
        }
        sitting = Math.max(sitting, seated);
        if (seated > 50) askPerTick.push(asks);
      }
      LIVED160.seatedSprite = _ss;
      askPerTick.sort((a, b) => a - b);
      EXTRAS17.quit();
      return { ticks, checked, diff, first, sitting, asksSeatedTick: askPerTick[askPerTick.length >> 1] };
    }, REF_OFFICE);
    console.log(JSON.stringify(ofc));
    check(ofc.checked > 20000 && ofc.diff === 0, 'organum179: the Chapel\'s worshippers where the old sums put them, facing, hidden, seated and dressed the same, ' + ofc.checked + ' worshipper-ticks over ' + ofc.ticks + ' ticks of the midday office' + (ofc.first ? ' (first different: ' + JSON.stringify(ofc.first) + ')' : ''));
    check(ofc.sitting >= 100 && ofc.asksSeatedTick <= 4, 'organum179: a tick with ' + ofc.sitting + ' seated asks LIVED160 for ' + ofc.asksSeatedTick + ' seated pictures\' names (the old code: two for each)');

    // ---- 3. the Valley's drops met (js/valley180.js meetDrops): the camera walked through the whole box of drops, and at
    // every step the drops burst, in the order they burst, are those the old walk over every drop finds
    const val = await page.evaluate((REF) => {
      G.state = 'title'; EXTRAS17.start('valley'); try { closeModal(); hide('#event'); } catch (e) { /* none */ }
      const V = VALLEY180, R = V.R, old = (0, eval)(REF);
      G.tod = 0.5; loadMap('p180_valley', { x: 24.5, y: 268, dir: -Math.PI / 2 }); G.state = 'play'; update(1 / 60);
      const D = V.DROPS; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < D.length; i += 4) { x0 = Math.min(x0, D[i]); x1 = Math.max(x1, D[i]); y0 = Math.min(y0, D[i + 1]); y1 = Math.max(y1, D[i + 1]); }
      x0 = Math.max(x0, 19.5); x1 = Math.min(x1, 29.5);        // (meetDrops looks only inside its box's sides, old and new)
      let steps = 0, met = 0, diff = 0, first = null, row = 0;
      for (let y = y0 - 0.5; y <= y1 + 0.5; y += 0.21, row++) for (let k = 0; k <= 70; k++) {
        const x = row % 2 ? x1 - k * (x1 - x0) / 70 : x0 + k * (x1 - x0) / 70;
        Engine.cam.x = x; Engine.cam.y = y; G.vel.x = G.vel.y = 0; G.state = 'play';
        const burst0 = new Set(R.burst), s0 = new Set(R.streaks);
        update(1 / 60); steps++;
        // (R.burst is a Set: its order is the order the drops burst; the streaks move in the same tick, so not those)
        const got = [...R.burst].filter((i) => !burst0.has(i)).join(';'), nStreaks = R.streaks.filter((s) => !s0.has(s)).length;
        const want = old(D, Engine.cam, G.player.feet || 0, burst0).join(';');
        if (nStreaks !== (want ? want.split(';').length : 0)) { diff++; if (!first) first = { x: +x.toFixed(2), y: +y.toFixed(2), streaks: nStreaks, want }; continue; }
        if (want) met += want.split(';').length;
        if (got !== want) { diff++; if (!first) first = { x: +x.toFixed(2), y: +y.toFixed(2), got, want }; }
      }
      EXTRAS17.quit();
      return { drops: D.length / 4, steps, met, diff, first };
    }, REF_DROPS);
    console.log(JSON.stringify(val));
    check(val.met >= 100 && val.diff === 0, 'valley180: walking the whole box of ' + val.drops + ' drops in ' + val.steps + ' steps, the same ' + val.met + ' drops burst, in the same order, as the old walk over every drop' + (val.first ? ' (first different at ' + val.first.x + ', ' + val.first.y + ')' : ''));

    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { check(false, 'test ran: ' + e.message); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
