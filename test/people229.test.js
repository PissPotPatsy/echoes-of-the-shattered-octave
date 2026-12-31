// test/people229.test.js — Phase 229: Kaelen and Lyra drawn by figures of their own, as people, companions and figures of a scene (js/people229.js).
//   PREVIEW_URL=http://127.0.0.1:3971 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/people229.test.js [part of a name]
// Holds:
//   1. who they are, whatever they were put down as, and nobody else is touched;
//   2. a figure of a scene (a deco) that is moved walks: her pictures change as she goes, and she is seen the way that she goes;
//   3. an act: it begins, does not begin again while it runs, tells how far through it is, ends, and says so once; loop, hold and stop;
//   4. what is kept gives way to an act and to walking, and comes back; he goes down to a seat and up from it;
//   5. the clothes by the day (sleeve in the town until the Rite, bare in the clearing and from the Greening on; shawl, shift, coat), and a scene's own word;
//   6. the light: shine is 1 at rest and bare, small under the sleeve, more in a blow, and what a scene sets it to;
//   7. nothing of it is on the figure itself, in a save or in the game's random numbers; the still paintings are there for tests that ask;
//   8. far off his arm still gives its own light; reduce motion keeps them still where they stand.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3971') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/people229:|figs229|moves203:|moves221:/.test(m.text())) errors.push(m.text()); }); const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.lyra_a2 && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => {
      window.P9 = PEOPLE229; window.cam0 = Object.assign({}, Engine.cam);
      window.put = (kind, sprite, o) => Object.assign({ kind, sprite, x: Engine.cam.x + 3, y: Engine.cam.y, facing: Math.PI, scale: 1 }, o || {});
      // the picture's clock moved on by hand, a frame at a time (the page's own frames are few, and slow)
      window.go = (e, secs, vx, vy, each) => { const n = Math.round(secs * 30); for (let i = 0; i < n; i++) { ANIM.T += 1 / 30; ANIM.dt = 1 / 30; P9.tick(1 / 30); e.x += (vx || 0) / 30; e.y += (vy || 0) / 30; const r = animDirectionalSprite(e); if (each) each(r, P9.shown(e)); } return P9.shown(e); };
      window.withFlags = (map, f, fn) => { const m0 = G.mapId, f0 = G.flags; G.mapId = map; G.flags = f; try { return fn(); } finally { G.mapId = m0; G.flags = f0; } };
      window.lights = (s) => (s && s.emit ? s.emit.reduce((a, v) => a + v, 0) : 0);
    });
    await step('who they are, whatever they were put down as', async () => {
      const r = await Q(() => [put('npc', 'kaelen'), put('deco', 'kaelen'), put('npc', 'lyra', { companion: true }), put('deco', 'lyra_seated'), put('enemy', 'kaelen'), put('item', 'lyra'), put('deco', 'townsman'), put('deco', 'kaelen', { deathArt: 'x' }), null].map((e) => P9.is(e)));
      assert.deepStrictEqual(r, ['kaelen', 'kaelen', 'lyra', 'lyra', '', '', '', '', '']);
    });
    await step('a figure of a scene walks, and is seen the way it goes', async () => {
      const r = await Q(() => { const out = {}; for (const who of ['lyra', 'kaelen']) for (const kind of ['deco', 'npc']) { const e = put(kind, who, { y: Engine.cam.y - 2 }), seen = new Set(); go(e, 0.4); const a = P9.shown(e).mv; go(e, 2.4, 0, 1.5, (q, s) => { if (s.mv === 'walk') seen.add(s.i + '/' + s.o); }); const b = P9.shown(e).mv; go(e, 0.8); out[who + kind] = [a, b, [...new Set([...seen].map((s) => s.split('/')[0]))].length, P9.shown(e).mv, [...new Set([...seen].map((s) => +s.split('/')[1]))].every((o) => (kind === 'deco' ? o >= 1 && o <= 3 || o >= 5 : true)), !!animDirectionalSprite(e).sprite.paintfolk]; } return out; });
      for (const k in r) { assert.strictEqual(r[k][0], 'stand', k); assert.strictEqual(r[k][1], 'walk', k); assert(r[k][2] >= 7, k + ' steps ' + r[k][2]); assert.strictEqual(r[k][3], 'stand', k); assert(r[k][4] && r[k][5], k + ' ' + JSON.stringify(r[k])); }
    });
    await step('an act: once, how far through, its end said once; loop, hold, stop', async () => {
      const r = await Q(() => { const e = put('npc', 'kaelen'), o = []; let n = 0; o.push(P9.act(e, 'through', { dur: 1, then: () => n++ }), P9.act(e, 'through', { dur: 1 })); go(e, 0.5); o.push(Math.round(P9.now(e).u * 10) / 10, P9.now(e).mv, P9.act(e, 'through')); go(e, 0.7); o.push(P9.now(e), n); go(e, 1); o.push(n); P9.act(e, 'hum', { loop: true, dur: 1 }); go(e, 2.25); o.push(P9.now(e).mv, P9.now(e).u < 0.5); P9.stop(e, 'sit'); o.push(!!P9.now(e)); P9.stop(e); o.push(P9.now(e)); P9.act(e, 'sit', { hold: true, dur: 0.5 }); go(e, 3); o.push(P9.now(e).u); P9.act(e, 'look', { dur: 1 }); o.push(P9.now(e).mv); o.push(P9.act(put('enemy', 'kaelen'), 'look')); return o; });
      assert.deepStrictEqual(r, [true, false, 0.5, 'through', false, null, 1, 1, 'hum', true, true, null, 1, 'look', false]);
    });
    await step('what is kept gives way to an act and to walking, and comes back', async () => {
      const r = await Q(() => { const e = put('npc', 'lyra'), o = []; P9.keep(e, 'hum'); go(e, 0.3); o.push(P9.shown(e).mv, P9.now(e), P9.kept(e)); P9.act(e, 'cost', { dur: 0.6 }); go(e, 0.3); o.push(P9.shown(e).mv); go(e, 0.5); o.push(P9.shown(e).mv); go(e, 1, 0, 1); o.push(P9.shown(e).mv); go(e, 1); o.push(P9.shown(e).mv); P9.keep(e, null); go(e, 0.2); o.push(P9.shown(e).mv); return o; });
      assert.deepStrictEqual(r, ['hum', null, 'hum', 'cost', 'hum', 'walk', 'hum', 'stand']);
    });
    await step('the clothes, by the day', async () => {
      const r = await Q(() => { const k = put('deco', 'kaelen'), l = put('deco', 'lyra'), D = (m, f) => withFlags(m, f, () => P9.dress(k) + ' ' + P9.dress(l)), o = [D('clearing', {}), D('tavern', {}), D('oakhaven', {}), D('rootvault', { rite_started: true }), D('oakhaven', { rite_started: true, greening: true }), D('kestrel', { escaped: true, greening: true }), D('deepwoods', { part4: true })]; P9.wear(k, 'bare'); o.push(D('tavern', {})); P9.wear(k, null); o.push(D('tavern', {})); return o; });
      assert.deepStrictEqual(r, ['bare shawl', 'sleeve shawl', 'sleeve shawl', 'sleeve shift', 'bare shift', 'bare coat', 'bare coat', 'bare shawl', 'sleeve shawl']);
    });
    await step('his light, and her breath in it', async () => {
      const r = await Q(() => withFlags('deepwoods', { part4: true }, () => { const e = put('npc', 'kaelen'), t0 = G.tod, m0 = G.map; G.map = { outdoor: true, entities: [] }; G.tod = 0.5; const noon = P9.shine(e); G.map.outdoor = false; const within = P9.shine(e); G.map.outdoor = true; G.tod = 0.95; const night = P9.shine(e); G.map.outdoor = false; window.__sky = [noon < 0.15, within, night]; const o = [P9.shine(e), P9.shine(put('npc', 'lyra')), P9.lit(e)]; P9.act(e, 'through', { dur: 1 }); go(e, 0.45); o.push(P9.lit(e) > 0.7, P9.shine(e) > 1.15); go(e, 1); P9.light(e, 0.1, 0.8, 1); o.push(P9.lit(e), P9.green(e), P9.shine(e) < 0.6); go(e, 1.2); o.push(P9.lit(e), P9.green(e)); P9.wear(e, 'sleeve'); o.push(P9.shine(e) < 0.3); G.map = m0; G.tod = t0; return o; }));   // (at the title there may be no map yet)
      assert.deepStrictEqual(r, [1, 1, 0.35, true, true, 0.1, 0.8, true, 0.35, 0, true]); assert.deepStrictEqual(await Q(() => window.__sky), [true, 1, 1]);   // by day under the sky it hardly shows
    });
    await step('nothing is kept on the figure, and no random number is drawn', async () => {
      const r = await Q(() => { const R = Math.random; let n = 0; const e = put('deco', 'kaelen'), before = Object.keys(e); Math.random = () => { n++; return R(); }; try { P9.keep(e, 'sit'); P9.act(e, 'look', { hold: true }); P9.light(e, 1); go(e, 1, 0, 1); } finally { Math.random = R; } const pf = GFX.paintfolk; GFX.paintfolk = false; const still = animDirectionalSprite(put('deco', 'kaelen')).sprite === Engine.sprites.kaelen; GFX.paintfolk = pf; return { n, more: Object.keys(e).filter((k) => !before.includes(k) && !/^anim|^_seed$/.test(k)), still }; });
      assert.deepStrictEqual(r, { n: 0, more: [], still: true });
    });
    await step('far off his arm is lit still; reduce motion keeps them still', async () => {
      const r = await Q(() => withFlags('deepwoods', { part4: true }, () => { const e = put('npc', 'kaelen', { x: Engine.cam.x + 1.5 }); go(e, 0.2); const near = animDirectionalSprite(e).sprite, half = MOVES203.engine.sized; const f = Object.assign({}, near); delete f._half; const cam = Engine.cam, far = put('npc', 'kaelen', { x: cam.x + 6 }); go(far, 0.2); const fs = animDirectionalSprite(far).sprite, r3 = R3D.active && R3D.active(); const m0 = GFX.reduceMotion; GFX.reduceMotion = true; const seen = new Set(); const q = put('npc', 'kaelen'); go(q, 3, 0, 0, (a, s) => seen.add(s.i)); GFX.reduceMotion = m0; const sl = put('npc', 'kaelen'); P9.wear(sl, 'sleeve'); go(sl, 0.2); return { near: lights(near) > 60, far: lights(fs) > 30, still: seen.size, felt: lights(animDirectionalSprite(sl).sprite) }; }));
      assert.deepStrictEqual(r, { near: true, far: true, still: 1, felt: 0 });
    });
    assert.deepStrictEqual(errors, [], 'errors on the page');
  } catch (e) { failed++; console.log('FAIL outside a step: ' + e.stack); }
  console.log(passed + ' passed, ' + failed + ' failed'); await browser.close(); process.exit(failed ? 1 : 0);
})();
