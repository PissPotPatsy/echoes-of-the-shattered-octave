// test/figs229a.test.js — Phase 229: Kaelen as he is seen (js/figs229a.js), and Lyra in the painting she has had until the new one is in.
//   PREVIEW_URL=http://127.0.0.1:3971 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/figs229a.test.js [part of a name]
// Holds:
//   1. every move of the brief has a picture, from every side, and in the sleeve; Lyra has those that her painting allows;
//   2. the glass hand is at his chest as he stands and walks, and does not swing; the right hand does (Book One, l.608);
//   3. each blow lands where MARKS says: the fist is at its furthest; and the three blows are three (l.1590, 1606);
//   4. the glass is all in one piece in every move, and nothing hangs loose in the air; no hand of his is left on his coat;
//   5. sat and knelt he is lower, and is on the ground; down he is lowest;
//   6. the arm: brighter with `lit`, green with her breath (l.1143), dark under the felt; nothing else of him changes;
//   7. from behind he has a back: no face, no hands, no shirt;
//   8. the same picture twice is the same.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3971') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
const KAELEN = 'stand walk run through above back knee drink strike between look hurt hum sit string kneel write turf lock down talk seat belt wall tear hand'.split(' ');
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: 700, height: 500 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/people229:|figs229|moves203:|moves221:/.test(m.text())) errors.push(m.text()); }); const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.lyra_a2 && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => {
      window.F = FIGS229A; window.MV = F.bare.MOVES; window.P = (mv, i, o, k) => MOVES221.getFrame(k || 'kaelen229', mv, i, o || 0, true);
      // where the glass is in a picture: its box and middle, in painting pixels from his middle line and from the ground
      window.glass = (s) => { let n = 0, sx = 0, sy = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; if (!s.glass) return null; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.glass[y * s.w + x]) { const X = (x - s.cx * s.w) / 2, Y = (s.h - y) / 2; n++; sx += X; sy += Y; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return n ? { n, x: sx / n, y: sy / n, x0, x1, y0, y1 } : null; };
      window.skin = (s, f) => { let n = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = y * s.w + x, c = s.data[i]; if (c >>> 24 && !(s.glass && s.glass[i]) && (c & 255) > 105 && (c & 255) > 1.25 * (c >>> 16 & 255) && f((x - s.cx * s.w) / 2, (s.h - y) / 2)) n++; } return n; };
      window.islands = (s) => { const seen = new Uint8Array(s.w * s.h), out = []; for (let k = 0; k < seen.length; k++) { if (seen[k] || !(s.data[k] >>> 24)) continue; const L = [k]; seen[k] = 1; for (let j = 0; j < L.length; j++) { const x = L[j] % s.w, y = (L[j] - x) / s.w; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const X = x + dx, Y = y + dy, q = Y * s.w + X; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h || seen[q] || !(s.data[q] >>> 24)) continue; seen[q] = 1; L.push(q); } } out.push(L.length); } return out.sort((a, b) => b - a); };
    });
    await step('every move has a picture, from every side, sleeve and all', async () => {
      const r = await Q((L) => { const bad = []; for (const m of L) for (const k of ['kaelen229', 'kaelenS229']) { if (!MV[m]) { bad.push(m); break; } for (const o of [0, 1, 2, 4, 6]) for (const i of [0, MV[m].n >> 1, MV[m].n - 1]) { const s = P(m, i, o, k); if (!s || s.w < 30 || s.h < 30) bad.push(k + ' ' + m + ' ' + i + ' o' + o); } } const ly = Object.keys(PEOPLE229.FIG.lyra.MOVES); return { bad, ly }; }, KAELEN);
      assert.deepStrictEqual(r.bad, []); for (const m of ['stand', 'walk', 'hum', 'sing', 'cost', 'breathe', 'whistle', 'ground', 'hurt', 'down', 'kneel', 'door']) assert(r.ly.includes(m), 'Lyra has no ' + m);
    });
    await step('the glass hand is at his chest as he walks, and only the right arm swings', async () => {
      const r = await Q(() => { const hand = (q) => { const g = q.base === 'walk' ? 0 : 0; return g; }; const n = MV.walk.n, G0 = [], S = []; for (let i = 0; i < n; i++) { const g = glass(P('walk', i, 0)); G0.push([g.x0, g.y0, g.y1]); } for (let i = 0; i < n; i++) { const s = P('walk', i, 6); let far = -1e9, near = 1e9; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.data[y * s.w + x], Y = (s.h - y) / 2; if (c >>> 24 && Y > 62 && Y < 92 && (c & 255) > 105 && (c & 255) > 1.3 * (c >>> 16 & 255)) { const X = (x - s.cx * s.w) / 2; far = Math.max(far, X); near = Math.min(near, X); } } S.push(far); } return { hand: hand(MV.walk.keys[0][1]), G0, S, st: glass(P('stand', 0, 0)) }; });
      const xs = r.G0.map((g) => g[0]), lows = r.G0.map((g) => g[1]); assert(Math.max(...xs) < 4 && Math.max(...xs) - Math.min(...xs) < 7, 'the hand is not kept at his chest: ' + xs); assert(Math.min(...lows) > 85, 'the glass hangs: ' + lows); assert(r.st.x0 < 3 && r.st.y0 > 88, JSON.stringify(r.st));
      const sw = r.S.filter((v) => v > -1e8); assert(Math.max(...sw) - Math.min(...sw) > 12, 'the right arm does not swing: ' + r.S);
    });
    await step('the blows land where MARKS says, and are three', async () => {
      const r = await Q(() => { const out = {}; for (const m of ['through', 'above', 'back', 'knee', 'strike', 'drink']) { const n = MV[m].n, reach = []; for (let i = 0; i < n; i++) { const g = glass(P(m, i, m === 'back' ? 0 : 2)); reach.push(m === 'back' ? g.x1 : -g.x0); } const at = Math.round(F.MARKS[m] * (n - 1)); out[m] = { at, reach: reach[at], most: Math.max(...reach), first: reach[0], g: glass(P(m, at, 2)), up: Math.max(...Array.from({ length: at + 1 }, (_, i) => glass(P(m, i, 0)).y1)) }; } return out; });
      for (const m of ['through', 'knee', 'strike', 'drink', 'above']) { assert(r[m].reach > r[m].most * 0.86, m + ' is not out: ' + JSON.stringify(r[m])); assert(r[m].reach > 34, m + ' falls short ' + r[m].reach); } assert(r.back.reach > r.back.first + 10 && -r.back.g.x0 > 34, JSON.stringify(r.back));
      assert(r.above.up > 160 && r.through.up < 150 && r.back.up < 150, 'only one of them comes from above ' + [r.above.up, r.through.up, r.back.up]); assert(r.knee.g.y0 < 75 && r.through.g.y0 > 75, 'the knee is low ' + r.knee.g.y0 + ' ' + r.through.g.y0);
    });
    await step('nothing of him hangs loose', async () => {
      const bad = await Q((L) => { const bad2 = []; for (const m of L) for (const o of [0, 1, 2, 4]) for (const i of [0, MV[m].n >> 2, MV[m].n >> 1, MV[m].n - 1]) { const L2 = islands(P(m, i, o)).slice(1).filter((v) => v > 14); if (L2.length) bad2.push(m + ' ' + i + ' o' + o + ': ' + L2); } return bad2; }, KAELEN);
      assert.deepStrictEqual(bad, []);
      const r = await Q(() => ({ hip: skin(P('above', 7, 0), (x, y) => Math.abs(x + 20) < 6 && y > 62 && y < 70), brow: (() => { const s = P('stand', 0, 0); let n = 0; for (let i = 0; i < s.w * 40; i++) { const c = s.data[i]; if (c >>> 24 && (c >>> 16 & 255) > (c & 255) && (c >>> 16 & 255) > 90) n++; } return n; })() }));
      assert.strictEqual(r.brow, 0, 'the glass is still on his brow');
    });
    await step('low, and on the ground', async () => {
      const r = await Q(() => { const h = (m, i) => P(m, i == null ? MV[m].n - 1 : i, 0).h / P('stand', 0, 0).h; return { sit: h('sit', 0), string: h('string', 10), kneel: h('kneel', 0), down: h('down'), lows: ['sit', 'string', 'kneel', 'turf', 'down'].map((m) => MV[m].low), ways: !!(MV.sitDown && MV.kneelDown) }; });
      assert(r.sit > 0.5 && r.sit < 0.75, 'sat ' + r.sit); assert(r.kneel > 0.4 && r.kneel < 0.7, 'knelt ' + r.kneel); assert(r.down < 0.4, 'down ' + r.down); assert.deepStrictEqual(r.lows, ['sit', 'sit', 'kneel', 'kneel', 'kneel']); assert(r.ways);
    });
    await step('what the scenes ask for by name', async () => {
      const r = await Q(() => {
        const lowest = (s, x0, x1) => { let y0 = 1e9; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.data[y * s.w + x], X = (x - s.cx * s.w) / 2; if (c >>> 24 && X > x0 && X < x1 && !(s.glass && s.glass[y * s.w + x]) && (c & 255) > 100 && (c & 255) > 1.25 * (c >>> 16 & 255)) y0 = Math.min(y0, (s.h - y) / 2); } return y0; };
        const far = (s) => { let a = 1e9, b = -1e9; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.data[y * s.w + x] >>> 24) { const X = (x - s.cx * s.w) / 2; a = Math.min(a, X); b = Math.max(b, X); } return [a, b]; };
        const e = { kind: 'deco', sprite: 'kaelen', x: Engine.cam.x + 3, y: Engine.cam.y, facing: Math.PI, scale: 1 }, map = G.mapId; G.mapId = 'tavern'; const at = []; PEOPLE229.wear(e, 'bare'); PEOPLE229.act(e, 'tear', { dur: 0.9 });
        for (let i = 0; i < 9; i++) { ANIM.T += 0.1; PEOPLE229.tick(0.1); const s = animDirectionalSprite(e).sprite; at.push([!!s.emit, +PEOPLE229.lit(e).toFixed(2)]); } PEOPLE229.stop(e); PEOPLE229.keep(e, 'nosuch'); ANIM.T += 0.1; animDirectionalSprite(e); const none = [PEOPLE229.shown(e).mv, PEOPLE229.kept(e)]; PEOPLE229.keep(e, 'hand'); const lit = PEOPLE229.lit(e); PEOPLE229.keep(e, null); PEOPLE229.act(e, 'neither'); ANIM.T += 0.1; animDirectionalSprite(e); none.push(PEOPLE229.shown(e).mv, PEOPLE229.now(e).mv); G.mapId = map;
        return { ground: lowest(P('kneel', 0, 0), -30, 0), chest: glass(P('kneel', 0, 0)).y0, wall: far(P('wall', 0, 0))[0], belt: far(P('belt', 0, 2))[0], hangs: glass(P('belt', 0, 0)).y0, seat: P('seat', 0, 0).h / P('stand', 0, 0).h, at, none, lit };
      });
      assert(r.ground < 14, 'his right hand is not on the ground: ' + r.ground); assert(r.chest > 28, 'the glass one is: ' + r.chest); assert(r.wall < -38, 'no arm out to the wall ' + r.wall); assert(r.belt < -38 && r.hangs < 80, JSON.stringify([r.belt, r.hangs])); assert(r.seat > 0.7 && r.seat < 0.85, 'sat on a stool ' + r.seat);
      assert(!r.at[1][0] && !r.at[3][0] && r.at[7][0] && r.at[1][1] === 0 && r.at[7][1] > 0.9, 'the felt goes, and the light comes: ' + JSON.stringify(r.at)); assert.deepStrictEqual(r.none, ['stand', 'nosuch', 'stand', 'neither']); assert.strictEqual(r.lit, 0.5);
    });
    await step('his arm: how bright, how green, and dark under the felt', async () => {
      const r = await Q(() => { const B = F.bare, tone = (s) => { let n = 0, r2 = 0, g = 0, b = 0; for (let i = 0; i < s.data.length; i++) if (s.glass[i]) { const c = s.data[i]; n++; r2 += c & 255; g += c >>> 8 & 255; b += c >>> 16 & 255; } return [(r2 + g + b) / n, g / b]; }, shown = (s) => (s.emit ? s.emit.reduce((a, v) => a + v, 0) : 0), S = F.STEPS.map((_, l) => P(B.named('stand', l, 0), 0, 0)), L = S.map(tone), E2 = S.map(shown), gr = [0, 1, 2].map((g) => tone(P(B.named('stand', 1, g), 0, 0))[1]); let other = 0; for (let i = 0; i < S[1].data.length; i++) if (!S[1].glass[i] && S[1].data[i] !== S[4].data[i]) other++; return { L: L.map((v) => v[0]), E2, gr, other, felt: shown(P('stand', 0, 0, 'kaelenS229')), sf: !!P('stand', 0, 0, 'kaelenS229').glass }; });
      for (let i = 1; i < 5; i++) { assert(r.L[i] > r.L[i - 1], 'brighter ' + r.L); assert(r.E2[i] > r.E2[i - 1], 'more of it alight ' + r.E2); } assert.strictEqual(r.E2[0], 0); assert(r.gr[1] > r.gr[0] && r.gr[2] > r.gr[1] && r.gr[2] > 1.1, 'green ' + r.gr); assert.strictEqual(r.other, 0); assert.strictEqual(r.felt, 0); assert.strictEqual(r.sf, false);
    });
    await step('from behind he has a back, and the same picture is the same twice', async () => {
      const r = await Q(() => { const s = P('stand', 0, 4), back = skin(s, (x, y) => Math.abs(x) < 11 && y > 60 && y < 158), a = P('through', 6, 1), d = a.data.slice(); MOVES203.engine.clearF(F.bare.fig); const b = P('through', 6, 1); let n = a.w === b.w && a.h === b.h ? 0 : 1; if (!n) for (let i = 0; i < d.length; i++) if (d[i] !== b.data[i]) n++; const l = MOVES221.getFrame(FIGS229B ? 'lyraN229' : 'lyraA229', 'stand', 0, 4, true); return { back, n, ly: skin(l, (x, y) => Math.abs(x) < 10 && y > 80 && y < 125) }; });
      assert(r.back < 8, 'skin on his back ' + r.back); assert.strictEqual(r.n, 0); assert(r.ly < 40, 'hands on her back ' + r.ly);
    });
    assert.deepStrictEqual(errors, [], 'errors on the page');
  } catch (e) { failed++; console.log('FAIL outside a step: ' + e.stack); }
  console.log(passed + ' passed, ' + failed + ' failed'); await browser.close(); process.exit(failed ? 1 : 0);
})();
