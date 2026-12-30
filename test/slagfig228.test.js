// test/slagfig228.test.js — Phase 228: the slag-ghast as he is seen (js/figs228.js): the tool in his hand, the red in his cracks, and his end.
//   PREVIEW_URL=http://127.0.0.1:3961 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/slagfig228.test.js [part of a name]
// Holds:
//   1. his def (Vol II l.501) and his paintings are there; he leaves neither blood nor a body, and no gold;
//   2. every act of his fight has a picture from every side, and a guest's page draws the same;
//   3. each of the six tools is seen in his hand, each its own, and none once it is given;
//   4. the red goes up with the heat and down to nothing; it is in the slag and never in the leather; its light on the place goes with it;
//   5. cold: it goes out from the hands inward; he stands black; then he is down, in pieces;
//   6. the hammer lands in the picture where MARKS says; no pose is higher than js/ceilings225.js keeps for him;
//   7. the same picture twice is the same, and no random number is drawn.
// The rules (js/slag228.js) have a suite of their own: here what he is doing is given by hand.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3961') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/moves203:|moves221:|figs228|slag228:/.test(m.text())) errors.push(m.text()); }); const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    // until the rules are in, their two answers are given by a stand-in
    await page.route(/js\/slag228\.js/, async (r) => { const q = await r.fetch(), t = await q.text(); await r.fulfill({ response: q, body: /const SLAG228 = null/.test(t) ? t.replace('const SLAG228 = null', "const SLAG228 = { tool: (e) => (e ? 't1' : ''), heat: () => 0.35, LISTS: null }") : t }); });
    await page.goto(URL_, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.slagghast_back && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => {
      window.F = FIGS228; window.SG = () => (typeof SLAG228 !== 'undefined' && SLAG228 ? SLAG228 : null); window.ACTS = ['offer', 'keep', 'count', 'blow', 'shift', 'sit', 'cold'];
      window.P = (mv, i, o, tool, h) => MOVES221.getFrame('slagghast', F.named(mv, tool == null ? 1 : tool, h == null ? 2 : h), i, o || 0, true); window.N = (mv) => MOVES221.FIGS.slagghast.MOVES[mv].n;
      window.lights = (s) => (s.emit ? s.emit.reduce((a, v) => a + v, 0) : 0); window.red = (s) => { let n = 0; for (let i = 0; i < s.data.length; i++) { const c = s.data[i]; if (c >>> 24 && s.emit && s.emit[i]) n += (c & 255) + (c >>> 8 & 255); } return n; };
      window.differ = (a, b) => { if (a.w !== b.w || a.h !== b.h) return 1e6; let n = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) n++; return n; };
      // one of them before you, doing what is asked, with a tool and a heat, whatever js/slag228.js has to say
      window.withFight = (e, act, tool, heat, fn) => { const f = FIGHTS225.show, s = SG(), t0 = s && s.tool, h0 = s && s.heat; FIGHTS225.show = (q) => (q === e ? act : f(q)); if (s) { s.tool = () => tool; s.heat = () => heat; } try { return fn(); } finally { FIGHTS225.show = f; if (s) { s.tool = t0; s.heat = h0; } } };
      window.foe = (o) => hydrate(Object.assign({ kind: 'enemy', type: 'slagghast', x: 5, y: 5 }, o || {}));
    });
    await step('his def, his paintings, and nothing left of him', async () => {
      const r = await Q(() => { const d = ENEMIES.slagghast, S = Engine.sprites; return { d: [d.name, d.own, d.sprite, d.hp, d.dmg.join(), d.speed, d.reach, d.scale], loot: !!LOOT.slagghast, xp: d.xp, desc: /hand you a tool/.test(d.desc), leaves: leavesOf(foe()), spr: ['', '_w1', '_w2', '_a1', '_a2'].map((k) => !!S['slagghast' + k]), big: [S.slagghast.w, S.slagghast.h, S.slagghast_big.w, S.slagghast_big.h, S.slagghast_back.w, S.slagghast_back.h], poses: ['_w1', '_w2', '_a1', '_a2'].every((k) => differ(S.slagghast, S['slagghast' + k]) > 200) }; });
      assert.deepStrictEqual(r.d, ['A slag-ghast', 'slagghast', 'slagghast', 110, '5,9', 0.9, 1.3, 1]); assert(!r.loot && r.xp <= 20 && r.desc, JSON.stringify(r)); assert.strictEqual(r.leaves, ''); assert(r.spr.every(Boolean) && r.poses); assert.deepStrictEqual(r.big, [81, 170, 162, 340, 162, 340]);
    });
    await step('every act has a picture, from every side', async () => {
      const r = await Q(() => { const L = (SG() && SG().LISTS && SG().LISTS.slagghast) || ACTS, bad = []; for (const m of [...new Set([...L, ...ACTS, 'walk', 'idle', 'ready', 'countW', 'death'])]) { if (!MOVES221.FIGS.slagghast.MOVES[m]) { bad.push(m + ': none'); continue; } for (const o of [0, 1, 2, 4, 6]) for (const i of [0, N(m) - 1]) { const s = P(m, i, o); if (!s || s.w < 30 || s.h < 30) bad.push(m + ' ' + i + ' o' + o); } } return { bad, L }; });
      assert.deepStrictEqual(r.bad, []); assert.deepStrictEqual(r.L, ['offer', 'keep', 'count', 'blow', 'shift', 'sit', 'cold']);
    });
    await step('the act that he is in is the picture shown, his heat and tool with it', async () => {
      const r = await Q(() => { const e = foe(), c = MOVES221.FIGS.slagghast.fig.choose, out = []; for (const [mv, u] of [['offer', 1], ['keep', 0.5], ['count', 1], ['blow', 0.5], ['shift', 1], ['sit', 0]]) { const q = withFight(e, { mv, u }, 't3', 0.35, () => c(e, 0.016)); out.push(q.mv + ':' + q.i); } e._spd = 0.62; out.push(withFight(e, { mv: 'count', u: 0.5 }, 't3', 1, () => c(e, 0.016)).mv, withFight(e, null, 't3', 0.35, () => c(e, 0.016)).mv, withFight(e, null, '', 0.35, () => c(e, 0.016)).mv); return out; });
      const n = await Q(() => ({ o: N('offer') - 1, k: Math.round(0.5 * (N('keep') - 1)), c: N('count') - 1, b: Math.round(0.5 * (N('blow') - 1)), s: N('shift') - 1 }));
      assert.deepStrictEqual(r, ['offer@32:' + n.o, 'keep@32:' + n.k, 'count@32:' + n.c, 'blow@32:' + n.b, 'shift@32:' + n.s, 'sit@32:0', 'countW@35', 'walk@32', 'walk@02']);
    });
    await step('each tool is its own, and none is in the open hand', async () => {
      const r = await Q(() => { const i = N('offer') - 1, out = []; for (const o of [0, 2]) { const S = [0, 1, 2, 3, 4, 5, 6].map((t) => P('offer', i, o, t)); for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) out.push([o, a, b, differ(S[a], S[b])]); } for (const m of ['flinchBack', 'flinchL', 'flinchR', 'stagger', 'walk', 'ready']) out.push([m, 1, 5, differ(P(m, 1, 0, 1), P(m, 1, 0, 5))]); const keep = [1, 4].map((t) => P('keep', 3, 0, t)), none = differ(keep[0], P('keep', 3, 0, 0)); return { least: out.sort((a, b) => a[3] - b[3])[0], keep: differ(keep[0], keep[1]), none, of: [FIGS228.toolOf({ m227: {} }), FIGS228.toolOf(null)] }; });
      assert(r.least[3] > 120, 'two hands look alike ' + r.least); assert.strictEqual(r.keep, 0); assert.strictEqual(r.none, 0); assert.deepStrictEqual(r.of.slice(1), [0]);
    });
    await step('the red: up with the heat, out at nought, and only in the slag', async () => {
      const r = await Q(() => { const o = {}; for (const oc of [0, 4]) { const S = F.STEPS.map((_, h) => P('idle', 0, oc, 1, h)); o[oc] = S.map(red); o['n' + oc] = lights(S[5]) / S[5].data.reduce((a, c) => a + (c >>> 24 ? 1 : 0), 0); } const s = P('idle', 0, 0, 1, 5), x0 = Math.round(s.cx * s.w), y0 = s.h - 340; let lea = 0, slag = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.emit[y * s.w + x]) { const X = (x - x0) / 2, Y = (y - y0) / 2; if (Y > 44 && Math.abs(X) < 11) lea++; else slag++; if (Y > 104) lea++; } o.lea = lea; o.slag = slag;
        const e = foe(), c = MOVES221.FIGS.slagghast.fig.choose, L = [0, 0.35, 1].map((h) => withFight(e, null, 't1', h, () => { c(e, 0.016); return e.lightCol.slice(); })); o.L = L; const f = P('idle', 0, 0, 1, 2); o.half = !!(f._half && f._half.emit && f._half.w === f.w >> 1); return o; });
      for (const k of [0, 4]) { assert.strictEqual(r[k][0], 0); for (let i = 1; i < 6; i++) assert(r[k][i] > r[k][i - 1] * 1.05, 'heat ' + i + ' from ' + k + ': ' + r[k]); assert(r['n' + k] < 0.16, 'too much of him glows ' + r['n' + k]); }
      assert.strictEqual(r.lea, 0, 'the leather glows: ' + r.lea); assert(r.slag > 300); assert(r.half, 'far off, the light is kept'); assert.deepStrictEqual(r.L[0], [0, 0, 0]); assert(r.L[1][0] > 4 && r.L[1][0] < 30 && r.L[2][0] > r.L[1][0] * 2 && r.L[2][0] <= 60, JSON.stringify(r.L));
    });
    await step('sat at his hook he is black, both hands open, and low', async () => {
      const r = await Q(() => { const s = P('sit', 0, 0, 3, 5), b = P('idle', 0, 0, 1, 2); return { red: red(s), h: s.h / b.h, same: differ(s, P('sit', 0, 0, 0, 0)), still: MOVES221.FIGS.slagghast.fig.still({ m228s: 1 }), not: MOVES221.FIGS.slagghast.fig.still({}) }; });
      assert.strictEqual(r.red, 0); assert(r.h > 0.45 && r.h < 0.78, 'how high he sits: ' + r.h); assert.strictEqual(r.same, 0); assert(/^sit@/.test(r.still) && r.not === null);
    });
    await step('cold: from the hands inward, black, and then in pieces', async () => {
      const r = await Q(() => { const n = N('cold'), S = []; for (let i = 0; i < n; i++) S.push(P('cold', i, 0, 0, 5)); const reach = (s) => { let far = 0, k = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.emit && s.emit[y * s.w + x]) { far = Math.max(far, Math.abs(x - s.cx * s.w)); k++; } return [far, k]; }; return { n, R: S.map(red), H: S.map((s) => s.h), W: S.map((s) => s.w), reach: S.map(reach), death: MOVES221.FIGS.slagghast.MOVES.death === MOVES221.FIGS.slagghast.MOVES.cold }; });
      const dark = r.R.findIndex((v) => v === 0), falls = r.H.findIndex((h) => h < r.H[0] * 0.93); assert(r.R[0] > 0 && dark > 3 && r.R.slice(dark).every((v) => v === 0), 'goes out and stays out: ' + r.R); for (let i = 1; i <= dark; i++) assert(r.R[i] <= r.R[i - 1] + 1, 'and never comes back: ' + r.R);
      const mid = Math.floor(dark * 0.6); assert(r.reach[mid][1] > 0 && r.reach[mid][0] < r.reach[0][0] * 0.8, 'the hands first: ' + JSON.stringify(r.reach.slice(0, dark))); assert(falls - dark >= 2, 'he stands black a moment: ' + dark + ', ' + falls); assert(r.H[r.n - 1] < r.H[0] * 0.33 && r.W[r.n - 1] > 70, 'down: ' + r.H[r.n - 1]); assert(r.death);
    });
    await step('the hammer: up by three pulls, down at the mark, and under the ceiling', async () => {
      const r = await Q(() => { const top = (s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.data[y * s.w + x] >>> 24 > 100) return (s.h - y) / 340; return 0; }, at = (mv, u) => Math.round(u * (N(mv) - 1)), U = [0, 1 / 6 + 0.02, 1 / 3, 0.5 + 0.02, 2 / 3, 5 / 6 + 0.02, 1].map((u) => +top(P('count', at('count', u), 2)).toFixed(3)); let hi = 0, who = ''; for (const m in MOVES221.FIGS.slagghast.MOVES) for (let i = 0; i < N(m); i++) for (const o of [0, 2]) { const t = top(P(m, i, o)); if (t > hi) { hi = t; who = m + ' ' + i; } }
        return { U, hi, who, kept: CEIL225.TOP.slagghast, mark: F.MARKS.blow, low: [0, F.MARKS.blow].map((u) => +top(P('blow', at('blow', u), 0)).toFixed(3)), listed: Object.keys(MOVES221.FIGS.slagghast.MOVES).filter((k) => /@/.test(k)).length }; });
      assert(r.U[2] >= r.U[0] && r.U[4] > r.U[2] + 0.05 && r.U[6] > 1.15, 'up by pulls: ' + r.U); assert(r.low[1] < r.low[0] - 0.3, 'and down: ' + r.low); assert(r.kept >= r.hi - 1e-6 && r.kept < r.hi + 0.06, `kept ${r.kept}, painted ${r.hi} (${r.who})`); assert.strictEqual(r.listed, 0);
    });
    await step('the same picture twice, and nothing left to chance', async () => {
      const r = await Q(() => { const R0 = Math.random; let n = 0; Math.random = () => { n++; return R0(); }; try { const L = [['walk', 3, 1], ['count', 20, 0], ['cold', 24, 0], ['offer', 9, 2]], a = L.map(([m, i, o]) => P(m, i, o).data.slice()); MOVES203.engine.clearF(MOVES221.FIGS.slagghast.fig); PAINTFOLK.forget('slagghast221'); return { same: L.every(([m, i, o], k) => { const d = P(m, i, o).data; return d.length === a[k].length && d.every((v, j) => v === a[k][j]); }), n }; } finally { Math.random = R0; } });
      assert.deepStrictEqual(r, { same: true, n: 0 });
    });
    await step('no page or console errors', async () => { assert.deepStrictEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL harness: ' + e.message); }
  console.log(`${passed} passed, ${failed} failed`); await browser.close(); process.exitCode = failed ? 1 : 0;
})();
