// test/walk206.test.js — Phase 206, "the walk from life": the people drawn from a skeleton walk as people do
// (js/walk206.js, from four CMU motion-capture walks), not by sine waves. The owner, 21 Dec 2026: "If we can update
// walking as well I think we should."
//   node test/walk206.test.js                     (the gait and the pictures: no browser)
//   PREVIEW_URL=http://127.0.0.1:3905 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/walk206.test.js
//                                                 (also the game: the switch, and the kept pictures redrawn)
// Seams: WALK206.pose / at / on, PIXELFOLK.pose / render / frame, GFX.walk206 and GFX.changed in the page.
'use strict';
const path = require('path');
global.GFX = { walk206: true };
const W = require(path.join(__dirname, '..', 'js', 'walk206.js'));
const PF = require(path.join(__dirname, '..', 'js', 'pixelfolk75.js'));
let fails = 0, passes = 0;
const check = (cond, label) => { if (cond) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };
const N = 400, cyc = (fn) => Array.from({ length: N }, (_, i) => fn(i / N));
const legL = (ph, A) => W.pose(ph, A).legL;

// --- the gait (seam: WALK206.pose) -------------------------------------------------------------
{
  const a = cyc((p) => legL(p).a), k = cyc((p) => legL(p).k), f = cyc((p) => legL(p).f);
  const iMax = a.indexOf(Math.max(...a));
  check(Math.abs(iMax / N - 0.25) < 0.02, 'the left thigh is furthest forward at a quarter of the cycle, as in the old walk (moves timed to it keep their beat)');
  check(Math.max(...a) > 0.5 && Math.min(...a) > -0.35 && Math.max(...a) > -Math.min(...a) * 1.6, 'the thigh goes further forward (' + Math.max(...a).toFixed(2) + ') than back (' + Math.min(...a).toFixed(2) + '), as people walk');
  // the knee: two bends a cycle. A bend is counted when the knee rises at least 0.1 rad and then falls at least 0.1
  // (hysteresis, so a held bend is no bend), scanning one whole cycle from its straightest moment.
  const K = (i) => k[((i % N) + N) % N];
  let bends = 0; { const i0 = k.indexOf(Math.min(...k)); let rising = true, hi = K(i0), lo = K(i0);
    for (let i = i0; i <= i0 + N; i++) { const v = K(i);
      if (rising) { if (v > hi) hi = v; if (hi - v >= 0.1) { bends++; rising = false; lo = v; } }
      else { if (v < lo) lo = v; if (v - lo >= 0.1) { rising = true; hi = v; } } } }
  check(bends === 2, 'the knee bends twice each step: as the weight comes on, then deep for the swing (counted ' + bends + ')');
  const strike = f.indexOf(Math.min(...f));   // the heel lands: the toe at its highest
  check(k[strike] < 0.35, 'the heel lands with the knee nearly straight (' + k[strike].toFixed(2) + ' rad)');
  check(strike / N > 0.25 && strike / N < 0.4, 'the heel lands just after the thigh\'s furthest reach (at ' + (strike / N).toFixed(2) + ')');
  check(Math.min(...k) < 0.2, 'the knee straightens almost fully as the body passes over the foot (' + Math.min(...k).toFixed(2) + ' rad)');
  check(Math.max(...k) > 1.0 && Math.max(...k) < 1.3, 'the swing folds the knee deep (' + Math.max(...k).toFixed(2) + ' rad), not past what a knee does');
  check(Math.min(...f) < -0.15 && f[strike] < 0, 'the toe is up as the heel lands');
  check(Math.max(...f) > 0.8, 'after the push-off the foot points down (' + Math.max(...f).toFixed(2) + ' rad)');
}
{
  const ok = cyc((p) => { const P = W.pose(p), Q = W.pose((p + 0.5) % 1);
    return ['a', 'k', 'f'].every((x) => Math.abs(P.legR[x] - Q.legL[x]) < 1e-9) && ['a', 'e'].every((x) => Math.abs(P.armR[x] - Q.armL[x]) < 1e-9); }).every(Boolean);
  check(ok, 'left and right are the same walk half a cycle apart (no limp)');
  const xs = cyc((p) => W.pose(p).legL.a), ys = cyc((p) => W.pose(p).armL.a), mx = xs.reduce((s, v) => s + v) / N, my = ys.reduce((s, v) => s + v) / N;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < N; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  const r = sxy / Math.sqrt(sxx * syy);
  check(r < -0.8, 'each arm swings against its own leg (correlation ' + r.toFixed(2) + ')');
  const P = W.pose(0.25);
  check(P.twP > 0 && P.twC < 0, 'with the left leg forward the left hip leads and the left shoulder falls back');
}
{
  const swing = (A) => { const a = cyc((p) => legL(p, A).a); return Math.max(...a) - Math.min(...a); };
  check(Math.abs(swing(0.42) / swing(0.27) - 0.42 / 0.27) < 0.01, "a figure's own stride scales its swing (a short-strided woman steps shorter, as before)");
  check(Math.abs(swing(0.42) / 2 - 0.42) < 0.03, 'a default figure walks at life size: the recorded thigh swings 0.42 either side, the default stride');
}
{
  // both feet down at the heel strike, from the skeleton itself (the ground rule: the lowest of ankle-6.6 and toe-3.9)
  const low = (J, k, S) => Math.min(J['ankle' + k][2] - 6.6 * S, J['toe' + k][2] - 3.9 * S);
  for (const id of PF.ids()) {
    let landed = true, single = true, worst = 0;
    const hs = W.SHIFT + W.STRIKE;
    for (let i = 0; i < 64; i++) {
      const ph = i / 64, q = PF.pose(id, 'walk', ph, 0), S = q.B.s || 1, L = low(q.J, 'L', S) / S, R = low(q.J, 'R', S) / S;
      for (const [lead, u] of [['L', ((ph - hs) % 1 + 1) % 1], ['R', ((ph - hs - 0.5) % 1 + 1) % 1]]) {
        const me = lead === 'L' ? L : R;
        if (u < 0.15) { worst = Math.max(worst, me); if (me > 0.3) landed = false; }   // from its strike to the other foot's lift
      }
      if (Math.min(L, R) > 1e-6) single = false;
    }
    check(landed, id + ': from the heel strike the front foot is on the ground (highest ' + worst.toFixed(2) + ' units; was about 5 before the back knee bent)');
    check(single, id + ': at every moment some foot carries the body');
  }
  const k0 = W.pose(W.SHIFT + W.STRIKE + 0.1).legR.k;
  check(k0 > 0.45, 'the back knee bends as the weight goes onto the front foot (' + k0.toFixed(2) + ' rad a tenth of a cycle after the strike)');
}
{
  const real = Math.random; let used = 0; Math.random = () => { used++; return real(); };
  for (let i = 0; i < 64; i++) W.pose(i / 64, 0.36);
  PF.render('kaelen', 'walk', 0.3, 1);
  Math.random = real;
  check(used === 0, 'the walk draws no random numbers (the fight stays deterministic)');
  check(Object.values(W.GAIT).every((c) => c.length === 11 && c.every(Number.isFinite)), 'every curve is five Fourier terms and a mean');
}

// --- the pictures (seam: PIXELFOLK) -------------------------------------------------------------
{
  const solid = (s) => { let n = 0; for (let i = 0; i < s.data.length; i++) if (s.data[i] >>> 24) n++; return n; };
  const box = (s) => { let x0 = s.w, x1 = 0, y0 = s.h, y1 = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.data[y * s.w + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1 }; };
  const same = (a, b) => { for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) return false; return true; };
  for (const id of PF.ids()) {
    let ok = true, ground = true, inside = true;
    for (let o = 0; o < 8; o++) for (let f = 0; f < PF.COUNT.walk; f++) {
      const s = PF.render(id, 'walk', f / PF.COUNT.walk, o * Math.PI / 4), b = box(s);
      if (solid(s) < 1500) ok = false;
      if (b.y1 < s.h - 6 || b.y1 > s.h - 1) ground = false;
      if (b.x0 < 1 || b.x1 > s.w - 2 || b.y0 < 1) inside = false;
    }
    check(ok && ground && inside, id + ': every walking picture from all eight sides is whole, inside its frame, and on the ground');
    GFX.walk206 = false; const old = PF.render(id, 'walk', 0.375, Math.PI / 2); GFX.walk206 = true;
    const now = PF.render(id, 'walk', 0.375, Math.PI / 2);
    check(!same(old, now), id + ': the recorded walk is a different picture from the old one');
  }
  // with the switch off, every walking picture is the one a game without js/walk206.js draws
  let exact = true;
  for (const id of PF.ids()) for (const ph of [0, 0.2, 0.45, 0.7, 0.9]) {
    GFX.walk206 = false; const off = PF.render(id, 'walk', ph, 1.1);
    const keep = globalThis.WALK206; delete globalThis.WALK206; const none = PF.render(id, 'walk', ph, 1.1); globalThis.WALK206 = keep;
    if (!same(off, none)) exact = false;
  }
  GFX.walk206 = true;
  check(exact, 'with the switch off the old sine walk comes back exactly: every picture tried is the one drawn without the module');
}

// --- in the game (seams: GFX.walk206, GFX.changed, the kept pictures) ---------------------------
(async () => {
  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    try {
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Engine !== 'undefined' && typeof WALK206 === 'object' && typeof PIXELFOLK === 'object' && G.state === 'title', null, { timeout: 180000 });
      const r = await page.evaluate(() => {
        const out = {};
        out.on = GFX.walk206 === true && WALK206.on() && GFX.ART.includes('walk206') && GFX.FX.includes('walk206');
        const presets = {};
        for (const p of ['original', 'low', 'cinematic']) { PRESETS.apply(p); presets[p] = GFX.walk206; }
        out.presets = presets;
        const a = PIXELFOLK.frame('townsman', 'walk', 3, 2);
        GFX.walk206 = false; GFX.changed();
        const b = PIXELFOLK.frame('townsman', 'walk', 3, 2);
        GFX.walk206 = true; GFX.changed();
        const c = PIXELFOLK.frame('townsman', 'walk', 3, 2);
        const same = (x, y) => x.data.length === y.data.length && x.data.every((v, i) => v === y.data[i]);
        out.redrawn = a !== b && !same(a, b) && same(a, c);
        // the stores the game draws from: the paintings, and the Legionnaire's moves
        const p1 = PAINTFOLK.frame('legionnaire', 'walk', 3, 1); const m0 = MOVES203.frames.size;
        GFX.walk206 = false; GFX.changed();
        out.storesDropped = !PAINTFOLK.cache.has('legionnaire|walk|3|1') && MOVES203.frames.size === 0;
        const p2 = PAINTFOLK.frame('legionnaire', 'walk', 3, 1);
        GFX.walk206 = true; GFX.changed();
        out.paintRedrawn = !!p1 && !!p2 && !same(p1, p2);
        GFX.plain(); out.plain = GFX.walk206 === false; PRESETS.apply('cinematic');
        return out;
      });
      check(r.on, 'in the game the recorded walk is on, an art switch like the other drawn-once pictures');
      check(r.presets.original && r.presets.low && r.presets.cinematic, 'every preset walks the recorded walk, Original and Low included (art costs nothing per frame)');
      check(r.redrawn, 'turning the switch redraws the kept walking pictures (none of the old walk is left showing)');
      check(r.storesDropped && r.paintRedrawn, 'the moving paintings and the Legionnaire\'s moves are redrawn too: their kept pictures are dropped with the switch');
      check(r.plain, 'GFX.plain() (the pixel-exact test switch) turns it off');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
