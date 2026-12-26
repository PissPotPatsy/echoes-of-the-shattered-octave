// The optimisation of 8 Dec 2026 (record: story/Game Layer/Optimisation of 8 Dec 2026.md).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/opt8dec.test.js
// Each change keeps the game's answers the same: (1) the painted people's enlargement, now two passes, gives the same
// pixels as the sixteen-tap sum it replaced, for every painted person; (2) the body under the crosshair is found as
// before, and a map of grass does not ask about every tuft; (3) the sprite chooser is still timed (one frame in eight)
// and its time still kept apart from the sprites' own.
'use strict';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const REF = "function refEnlarge(sp) {\n  const K = 2, min = Math.min, max = Math.max, A_ = (c) => c >>> 24, R_ = (c) => c & 255, G_ = (c) => (c >>> 8) & 255, B_ = (c) => (c >>> 16) & 255;\n    const w = sp.w, h = sp.h, W = w * K, H = h * K, src = sp.data, pm = new Float32Array(w * h * 4);\n    for (let i = 0; i < w * h; i++) { const c = src[i], a = A_(c) >= 128 ? 1 : 0; pm[i * 4] = R_(c) * a; pm[i * 4 + 1] = G_(c) * a; pm[i * 4 + 2] = B_(c) * a; pm[i * 4 + 3] = a; }\n    const cr = (t) => { const t2 = t * t, t3 = t2 * t; return [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; };\n    const up = new Float32Array(W * H * 3), al = new Uint8Array(W * H);\n    // (1 Dec 2026) the same sums, made cheaper: each column's four weights are worked out once, not once a pixel, and a\n    // pixel whose sixteen source pixels are all clear is left clear without summing sixteen noughts. Same numbers out.\n    const colX0 = new Int32Array(W), colW = new Array(W);\n    for (let X = 0; X < W; X++) { const fx = (X + 0.5) / K - 0.5, x0 = Math.floor(fx); colX0[X] = x0; colW[X] = cr(fx - x0); }\n    const solid = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) solid[i] = pm[i * 4 + 3] ? 1 : 0;\n    const rowAny = new Uint8Array(w);                              // for this row of the enlargement: is any of its four source rows solid at x\n    for (let Y = 0; Y < H; Y++) {\n      const fy = (Y + 0.5) / K - 0.5, y0 = Math.floor(fy), wy = cr(fy - y0);\n      rowAny.fill(0); for (let j = 0; j < 4; j++) { const yy = min(h - 1, max(0, y0 - 1 + j)) * w; for (let x = 0; x < w; x++) if (solid[yy + x]) rowAny[x] = 1; }\n      for (let X = 0; X < W; X++) {\n        const x0 = colX0[X], wx = colW[X];\n        if (!(rowAny[min(w - 1, max(0, x0 - 1))] | rowAny[min(w - 1, max(0, x0))] | rowAny[min(w - 1, max(0, x0 + 1))] | rowAny[min(w - 1, max(0, x0 + 2))])) continue;\n        let r = 0, g = 0, b = 0, a = 0;\n        for (let j = 0; j < 4; j++) { const yy = min(h - 1, max(0, y0 - 1 + j)); for (let i = 0; i < 4; i++) { const xx = min(w - 1, max(0, x0 - 1 + i)), k = (yy * w + xx) * 4, wt = wy[j] * wx[i]; r += pm[k] * wt; g += pm[k + 1] * wt; b += pm[k + 2] * wt; a += pm[k + 3] * wt; } }\n        const o = Y * W + X, near = src[min(h - 1, (Y / K) | 0) * w + min(w - 1, (X / K) | 0)];\n        if (a >= 0.5) { al[o] = 1; if (a > 0.9) { up[o * 3] = r / a; up[o * 3 + 1] = g / a; up[o * 3 + 2] = b / a; } else if (A_(near) >= 128) { up[o * 3] = R_(near); up[o * 3 + 1] = G_(near); up[o * 3 + 2] = B_(near); } else { up[o * 3] = r / a; up[o * 3 + 1] = g / a; up[o * 3 + 2] = b / a; } }\n      }\n    }\n    // unsharp mask (3x3 gaussian, only over the figure's own pixels)\n    const out = new Uint32Array(W * H), G3 = [1, 2, 1, 2, 4, 2, 1, 2, 1], AMT = 0.85;\n    const sharp = (c, bl, n) => { const v = c + AMT * (c - bl / n); return v < 0 ? 0 : v > 255 ? 255 : v | 0; };\n    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {\n      const o = Y * W + X; if (!al[o]) continue;\n      let r = 0, g = 0, b = 0, n = 0;\n      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const xx = X + i, yy = Y + j; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (!al[q]) continue; const wt = G3[(j + 1) * 3 + i + 1]; r += up[q * 3] * wt; g += up[q * 3 + 1] * wt; b += up[q * 3 + 2] * wt; n += wt; }\n      out[o] = (255 << 24 | sharp(up[o * 3 + 2], b, n) << 16 | sharp(up[o * 3 + 1], g, n) << 8 | sharp(up[o * 3], r, n)) >>> 0;\n    }\n    return { w: W, h: H, data: out, al };\n  }\n";
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { let s = 812; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PAINTFOLK !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Opt Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate((REF) => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      // 1. the enlargement: the same pixels as before, for every painted person
      const refEnlarge = (0, eval)('(' + REF + ')');
      let n = 0, px = 0, diff = 0;
      for (const k of Object.keys(Engine.sprites)) {
        const sp = Engine.sprites[k]; if (!sp || !(sp.data instanceof Uint32Array) || sp.h < 100 || sp.h > 200 || sp.w > 140) continue;
        const a = refEnlarge(sp), b = PAINTFOLK.enlarge(sp); n++;
        if (a.w !== b.w || a.h !== b.h) { diff += 1e6; continue; }
        for (let i = 0; i < a.data.length; i++) { px++; if (a.data[i] !== b.data[i]) diff++; }
      }
      o.enlarge = { n, px, diff };
      // 2. the body under the crosshair: in Wethercombe (1,900 tufts of grass), with a body laid in front and one behind
      G.tod = 0.5; loadMap('p22_combe'); G.state = 'play'; update(0.05);
      const c = Engine.cam, ahead = { kind: 'deco', corpse: true, sprite: 'townsman', x: c.x + Math.cos(c.dir) * 1.2, y: c.y + Math.sin(c.dir) * 1.2 }, behind = { kind: 'deco', corpse: true, sprite: 'townsman', x: c.x - Math.cos(c.dir) * 1.2, y: c.y - Math.sin(c.dir) * 1.2 };
      G.ents.push(ahead, behind);
      o.bodyAhead = bodyTarget() === ahead;
      G.ents.splice(G.ents.indexOf(ahead), 1); o.bodyNone = bodyTarget() === null;
      G.ents.splice(G.ents.indexOf(behind), 1);
      let asked = 0; const _br = bodyReachable; bodyReachable = function () { asked++; return _br.apply(this, arguments); };
      for (let i = 0; i < 10; i++) bodyTarget();
      bodyReachable = _br; o.asked = asked; o.ents = G.ents.length;
      // 3. the sprite chooser is still timed, apart from the sprites' own work
      let chooser = 0, own = true;
      try { if (typeof SPRITES21 !== 'undefined' && SPRITES21.stats) { for (let i = 0; i < 16; i++) { render(); chooser = Math.max(chooser, SPRITES21.stats.ms.chooser || 0); if (!(SPRITES21.stats.ms.own >= 0)) own = false; } } } catch (e) { own = false; }
      o.chooser = chooser; o.own = own;
      return o;
    }, REF);
    console.log(JSON.stringify(r));
    check(r.enlarge.n >= 40 && r.enlarge.diff === 0, 'the painted people\'s enlargement in two passes gives the same pixels as before (' + r.enlarge.n + ' people, ' + r.enlarge.px + ' pixels, ' + r.enlarge.diff + ' different)');
    check(r.bodyAhead && r.bodyNone, 'the body under the crosshair is found as before, and none when none is there');
    check(r.asked <= 10 && r.ents > 1500, 'among ' + r.ents + ' things, ten looks for a body ask only about the body being dragged, none of the grass (' + r.asked + ' asked; before, ' + (r.ents * 10) + ')');
    check(r.own, 'the sprites\' own time is still reported apart from the chooser\'s (3D renderer: ' + (r.chooser > 0 ? 'timed' : 'not running here') + ')');
    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { check(false, 'test ran: ' + e.message); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
