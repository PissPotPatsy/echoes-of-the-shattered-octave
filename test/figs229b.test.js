// test/figs229b.test.js — Phase 229: Lyra as she is seen, by the book (js/figs229b.js).
//   PREVIEW_URL=http://127.0.0.1:3978 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/figs229b.test.js [part of a name]
// Holds:
//   1. her paintings are there, small: 148 to Kaelen's 160 ("small and dark", Book One, l.1406), dark of hair, and nobody's red braid;
//   2. every move of the brief, and those the scenes ask for, has a picture from every side in all three dresses, and nothing hangs loose;
//   3. which dress: the shawl, the shift, the shift with the blood on it from the Greening on, the coat;
//   4. she walks with her hands in the wool (l.458, 2351); she sings with her hands at her sides and her chin up (l.6292, 6332), and walking she sings still;
//   5. at the cost a hand is at her jaw and she does not stop (l.4068, 3592); the whistle, and then the other hand points (l.4501, 4507);
//   6. sat, knelt and down she is lower and on the ground; the slate is written sat if she is sat;
//   7. she is no board: from the side she has a depth, narrowest at the waist; from behind there is no face;
//   8. the rag is on her right hand; the slate turned round has its words on it, and only then;
//  10. the gorget is at her throat in the white shift (l.2944), and a dress she has put off is not kept in memory;
//   9. the same picture twice is the same, no random number is drawn, and no figure is out of room for its pieces.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3978') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
const MOVES = 'stand walk hum sing cost whistle point breathe ground sit slate show wipe kneel drop door hush hurt down talk seat work hand stool heart wrist mouth carry singWalk0 singWalk1 costWalk0 carryWalk slate@seat show@seat wipe@seat slate@sit show@sit hum@seat sing@seat cost@seat hum@kneel talk@seat sitDown seatDown kneelDown'.split(' ');
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: 700, height: 500 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/people229:|figs229|moves203:|moves221:/.test(m.text())) errors.push(m.text()); }); const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.lyra_parts && Engine.sprites.lyra_a2 && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => {
      window.F = FIGS229B; window.P9 = PEOPLE229; window.D = { shawl: 'lyraN229', shift: 'lyraW229', stained: 'lyraS229', coat: 'lyraC229' }; window.P = (mv, i, o, d) => MOVES221.getFrame(D[d || 'shawl'], mv, i, o || 0, true); window.N = (mv) => F.FIG.shawl.MOVES[mv].n;
      window.count = (s, col, at) => { let n = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.data[y * s.w + x]; if (c >>> 24 && at((x - s.cx * s.w) / 2, (s.h - y) / 2) && col(c & 255, c >>> 8 & 255, c >>> 16 & 255)) n++; } return n; };
      window.skin = (r, g, b) => r > 88 && r > 1.32 * b && r > 1.12 * g; window.width = (s, h) => { const y = Math.round(s.h - h * 2); let a = -1, b = -1; for (let x = 0; x < s.w; x++) if (s.data[y * s.w + x] >>> 24) { if (a < 0) a = x; b = x; } return a < 0 ? 0 : (b - a + 1) / 2; };
      window.islands = (s) => { const seen = new Uint8Array(s.w * s.h), out = []; for (let k = 0; k < seen.length; k++) { if (seen[k] || !(s.data[k] >>> 24)) continue; const L = [k]; seen[k] = 1; for (let j = 0; j < L.length; j++) { const x = L[j] % s.w, y = (L[j] - x) / s.w; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const X = x + dx, Y = y + dy, q = Y * s.w + X; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h || seen[q] || !(s.data[q] >>> 24)) continue; seen[q] = 1; L.push(q); } } out.push(L.length); } return out.sort((a, b) => b - a).slice(1); };
      window.same = (a, b) => { if (a.w !== b.w || a.h !== b.h) return 1e6; let n = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) n++; return n; };
      window.put = (o) => Object.assign({ kind: 'deco', sprite: 'lyra', x: Engine.cam.x + 3, y: Engine.cam.y, facing: Math.PI, scale: 1 }, o || {}); window.go = (e, secs, vx, vy) => { const n = Math.round(secs * 30), out = []; for (let i = 0; i < n; i++) { ANIM.T += 1 / 30; ANIM.dt = 1 / 30; P9.tick(1 / 30); e.x += (vx || 0) / 30; e.y += (vy || 0) / 30; animDirectionalSprite(e); out.push(P9.shown(e).m); } return out; };
      window.withFlags = (map, f, fn) => { const m0 = G.mapId, f0 = G.flags; G.mapId = map; G.flags = f; try { return fn(); } finally { G.mapId = m0; G.flags = f0; } };
    });
    await step('small, and dark', async () => {
      const r = await Q(() => { const S = Engine.sprites, s = P('stand', 0, 0), k = MOVES221.getFrame('kaelen229', 'stand', 0, 0, true), red = (c) => { const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255; return c >>> 24 && r > 110 && r > 2.1 * g && r > 2.4 * b; }; let n = 0; for (const q of ['lyra', 'lyra_w1', 'lyra_a1', 'lyra_a2', 'lyra_coat']) for (const c of S[q].data) if (red(c)) n++; return { hs: [S.lyra.hs, s.hs / k.hs], red: n, hair: count(s, (a, b, c) => a + b + c > 260, (x, y) => y > 164), sets: ['w1', 'w2', 'a1', 'a2'].every((q) => S['lyra_' + q] && S['lyra_coat_' + q]) }; });
      assert(Math.abs(r.hs[0] - 0.925) < 0.01 && r.hs[1] > 0.89 && r.hs[1] < 0.96, 'her height ' + r.hs); assert(r.red < 40, 'red ' + r.red); assert(r.hair < 30, 'light hair ' + r.hair); assert(r.sets);
    });
    await step('every move has a picture, in every dress, and nothing hangs loose', async () => {
      const r = await Q((L) => { const bad = [], loose = []; for (const d in D) for (const m of L) { const M = F.FIG[d].MOVES[m]; if (!M) { bad.push(d + ' ' + m); continue; } if (d === 'stained' && !/^(stand|sing|cost|singWalk0)$/.test(m)) continue; for (const [o, i] of d === 'shawl' ? [[0, 0], [1, M.n >> 1], [2, M.n - 1], [4, M.n >> 1]] : [[0, M.n >> 1], [2, M.n - 1]]) { const s = P(m, i, o, d); if (!s || s.w < 30 || s.h < 30) bad.push(d + ' ' + m + ' ' + i + ' o' + o); else { const q = islands(s).filter((v) => v > 26); if (q.length) loose.push(d + ' ' + m + ' ' + i + ' o' + o + ': ' + q); } } } return { bad, loose, as: ['singWalk', 'costWalk', 'carryRun'].filter((n) => !PEOPLE229.FIG.lyra.MOVES[PEOPLE229.FIG.lyra.as[n]]) }; }, MOVES);
      assert.deepStrictEqual(r.bad, []); assert.deepStrictEqual(r.loose, []); assert.deepStrictEqual(r.as, []);
    });
    await step('which dress she is in', async () => {
      const r = await Q(() => { const e = put(), w = (m, f) => withFlags(m, f, () => F.figureOf(e, P9.dress(e)).sheet.key), s = P('sing', 0, 0, 'shift'), t = P('sing', 0, 0, 'stained'), dark = (q) => count(q, (a, b, c) => a + b + c < 270 && a > 1.25 * c, (x, y) => Math.abs(x) < 7 && y > 104 && y < 134); return { k: [w('lyra_house', {}), w('rootvault', { rite_started: true }), w('oakhaven', { greening: true }), w('deepwoods', { escaped: true, part4: true })], d: [dark(s), dark(t)] }; });
      assert.deepStrictEqual(r.k, ['lyraN229', 'lyraW229', 'lyraS229', 'lyraC229']); assert(r.d[1] > r.d[0] + 60, 'the blood ' + r.d);
    });
    await step('the gorget of the Rite; and a dress she has put off is let go', async () => {
      const r = await Q(() => { const gold = (d) => count(P('stand', 0, 0, d), (a, b, c) => a > 90 && a > 1.8 * c && a < 1.9 * b, (x, y) => Math.abs(x) < 9 && y > 137 && y < 145), e = put(), id = (d) => F.FIG[d].fig.id, let0 = PAINTFOLK.forget; let gone = []; PAINTFOLK.forget = (i) => { gone.push(i); return let0(i); };
        try { const g = ['shift', 'stained', 'coat'].map(gold); withFlags('lyra_house', {}, () => go(e, 0.5)); gone = []; withFlags('deepwoods', { escaped: true, part4: true }, () => go(e, 0.5)); return { g, gone: gone.map((i) => i === id('shawl')), kept: !gone.includes(id('coat')), again: !!P('stand', 0, 0) }; } finally { PAINTFOLK.forget = let0; } });
      assert(r.g[0] > 30 && r.g[1] > 15 && r.g[2] < r.g[0] / 2, 'gold ' + r.g); assert.deepStrictEqual([r.gone, r.kept, r.again], [[true], true, true]);
    });
    await step('she walks with her hands in the wool, and sings with them at her sides', async () => {
      const r = await Q(() => { const hands = (s, lo, hi) => count(s, skin, (x, y) => y > lo && y < hi), w = [], dark = (s) => count(s, (a, b, c) => a + b + c < 130, (x, y) => Math.abs(x) < 4 && y > 144 && y < 156); for (let i = 0; i < N('walk'); i++) w.push(hands(P('walk', i, 0), 60, 88)); const s = P('sing', 0, 0); return { w, low: hands(s, 66, 88), wide: [count(s, skin, (x, y) => y > 60 && y < 92 && Math.abs(x) > 36), count(s, skin, (x, y) => y > 104 && y < 128 && Math.abs(x) > 12)], mouth: dark(s) - dark(P('stand', 0, 0)) }; });
      assert(Math.max(...r.w) < 30, 'her hands are out as she walks ' + r.w); assert(r.low > 80, 'her hands are not at her sides ' + r.low); assert(r.wide[0] === 0 && r.wide[1] < 20, 'her arms are thrown wide ' + r.wide);   /* (a few pixels: the rust on her sleeves) */ assert(r.mouth > 3, 'her mouth ' + r.mouth);
    });
    await step('singing as she goes; the third line; the whistle, and then she points', async () => {
      const r = await Q(() => withFlags('oakhaven', { greening: true }, () => { const e = put(); P9.keep(e, 'sing'); const a = go(e, 0.6), b = go(e, 3.6, 0, 0.75); P9.act(e, 'cost', { dur: 1.6 }); const c = go(e, 1.4, 0, 0.75), d = go(e, 1.2, 0, 0.75), at = (m) => count(P(m, 4, 0), skin, (x, y) => y > 118 && y < 146 && Math.abs(x) < 16) - count(P('sing', 0, 0), skin, (x, y) => y > 118 && y < 146 && Math.abs(x) < 16); return { a: [...new Set(a)], b: [...new Set(b.slice(6))], c: [...new Set(c)], d: [...new Set(d.slice(-10))], jaw: at('cost'), wh: at('whistle'), out: [P('point', 4, 2).w, P('stand', 0, 2).w] }; }));
      assert.deepStrictEqual(r.a, ['sing']); assert(r.b.includes('singWalk0') && r.b.includes('singWalk1') && !r.b.includes('walk'), 'sung walking ' + r.b); assert(r.c.length > 2 && r.c.every((m) => /^costWalk\d$/.test(m)), 'the cost, walking ' + r.c); assert(r.d.every((m) => /^singWalk/.test(m)), 'after ' + r.d);
      assert(r.jaw > 60, 'no hand at her jaw ' + r.jaw); assert(r.wh > 40, 'no hand at her mouth ' + r.wh); assert(r.out[0] > r.out[1] + 28, 'she does not point ' + r.out);
    });
    await step('low, and on the ground; and she writes as she sits', async () => {
      const r = await Q(() => { const h = (m, i) => P(m, i == null ? N(m) - 1 : i, 0).h / P('stand', 0, 0).h, floor = (m) => { const s = P(m, N(m) - 1, 2); let n = 0; for (let x = 0; x < s.w; x++) if (s.data[(s.h - 1) * s.w + x] >>> 24) n++; return n; }; const e = put(); P9.keep(e, 'seat'); const a = go(e, 0.4); P9.act(e, 'slate', { dur: 1 }); const b = go(e, 0.8); P9.act(e, 'show', { dur: 1 }); const c = go(e, 0.8), d = go(e, 0.8), q = put({ sprite: 'lyra_seated' }); P9.keep(q, 'seat'); const st = go(q, 0.3); const f = put(); go(f, 0.2); P9.act(f, 'slate', { dur: 1 }); return { sit: h('sit', 0), seat: h('seat', 0), kneel: h('kneel', 0), hush: h('hush', 0), down: h('down'), drop: h('drop'), floor: ['sit', 'seat', 'kneel', 'down', 'drop'].map(floor), a: a.pop(), b: [...new Set(b)], c: [...new Set(c)], d: d.pop(), st: st.pop(), f: go(f, 0.5).pop() }; });
      assert(r.sit > 0.42 && r.sit < 0.62, 'sat ' + r.sit); assert(r.seat > 0.68 && r.seat < 0.84, 'seated ' + r.seat); assert(r.kneel > 0.64 && r.kneel < 0.82, 'knelt ' + r.kneel); assert(r.hush < r.kneel - 0.05, 'hush ' + r.hush); assert(r.down < 0.45, 'down ' + r.down); assert(r.drop < 0.45, 'flat ' + r.drop); assert(r.floor.every((n) => n > 4), 'off the ground ' + r.floor);
      assert.strictEqual(r.a, 'seat'); assert.deepStrictEqual(r.b, ['slate@seat']); assert.deepStrictEqual(r.c, ['show@seat']); assert.strictEqual(r.d, 'seat'); assert.strictEqual(r.st, 'seat'); assert.strictEqual(r.f, 'slate');
    });
    await step('she is no board, and has a back', async () => {
      const r = await Q(() => { const o = {}; for (const d of ['shawl', 'shift', 'coat']) { const s = P('sing', 0, 2, d); o[d] = [width(s, 124), width(s, 107), width(s, 60), width(s, 30), count(P('stand', 0, 4, d), skin, (x, y) => Math.abs(x) < 11 && y > 149)]; } return o; });
      for (const d in r) { const [chest, waist, skirt, hem, face] = r[d]; assert(chest > 14 && waist > 12 && skirt > waist + 6 && hem > skirt, d + ' from the side ' + r[d]); assert(face < 30, d + ': skin on her back ' + face); }
    });
    await step('the rag is on her right hand; the words are on the slate once they are written', async () => {
      const r = await Q(() => { const s = P('sing', 0, 0), rag = (x0, x1) => count(s, (a, b, c) => a > 70 && a < 190 && Math.abs(a - b) < 22 && a - c < 45 && a - c > 0, (x, y) => x > x0 && x < x1 && y > 66 && y < 84), chalk = (m, i) => count(P(m, i, 0), (a, b, c) => a > 170 && b > 170 && c > 165, (x, y) => Math.abs(x) < 12 && y > 86 && y < 126), w = F.FIG.shawl.MOVES; return { rag: [rag(-40, -21), rag(21, 40)], show: chalk('show', 5), blank: chalk('stand', 0), words: [w.slate.keys[0][1].words, w.slate.keys[13][1].words, w.wipe.keys[0][1].words, w.wipe.keys[10][1].words] }; });
      assert(r.rag[0] > 40 && r.rag[0] > 2 * r.rag[1], 'the rag ' + r.rag); assert(r.show > 25 && r.blank < 5, 'the words ' + r.show + ' ' + r.blank); assert.deepStrictEqual(r.words, [0, 1, 1, 0]);
    });
    await step('the same twice, no random number, and room for every piece', async () => {
      const r = await Q(() => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; try { const A = P('cost', 5, 1), a = A.data.slice(); MOVES203.engine.clearF(F.FIG.shawl.fig); const B = P('cost', 5, 1), e = put(); P9.keep(e, 'hum'); go(e, 0.5); return { d: same({ w: A.w, h: A.h, data: a }, B), n, pages: Object.values(F.WEAR).map((w) => (w.laid ? w.pages - w.laid.pages : 0)), own: Object.keys(e).filter((k) => /229/.test(k)) }; } finally { Math.random = R; } });
      assert.strictEqual(r.d, 0); assert.strictEqual(r.n, 0); assert(r.pages.every((v) => v >= 0), 'pages ' + r.pages); assert.deepStrictEqual(r.own, []);
    });
    assert.deepStrictEqual(errors, [], 'errors on the page');
  } catch (e) { failed++; console.log('FAIL outside a step: ' + e.stack); }
  console.log(passed + ' passed, ' + failed + ' failed'); await browser.close(); process.exit(failed ? 1 : 0);
})();
