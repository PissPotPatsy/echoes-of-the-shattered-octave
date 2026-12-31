// test/bench230.test.js — Phase 230 (D): the bench (tools/dev/bench230.js) plays the game's real fights, and the same one twice.
//   PREVIEW_URL=http://127.0.0.1:3984 node test/bench230.test.js          Never starts a server.
// Seams: the bench's own (BENCH230 in the page: run, runFor, start, tick, result) and the cells of its tables.
const assert = require('assert'), fs = require('fs'), path = require('path');
const BENCH = require('../tools/dev/bench230.js'), T = require('../tools/dev/bench230-table.js');
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  await step('the cells of a table: a fight counted once, a lost one with nothing left, seconds only of foes that fell', async () => {
    const f = (k, o) => Object.assign({ k, won: 1, left: 0.5, lost: 0.5, s: 10, down: 1, landed: 4, missed: 1, hits: 2, blocked: 0, parried: 0 }, o), C = T.cells([f('hound|blade|careful|1'), f('hound|blade|careful|1', { left: 0 }), f('hound|blade|careful|2', { won: 0, left: 0, lost: 3, s: 75, down: 0 }), { k: 'hound|blade|careful|3', err: 'x' }]);
    const q = C['hound|blade|careful|all']; assert.deepEqual([q.n, q.won, q.ok, q.left, q.lost, q.s], [2, 1, 1, 0.25, 1.75, 10]);
  });
  await step('the film of a fight shows the fight he plays unless it is told otherwise', async () => { assert.ok(/combat: 'new'/.test(fs.readFileSync(path.join(__dirname, '../tools/dev/fightfilm.js'), 'utf8'))); });
  const browser = await BENCH.launch();
  try {
    const page = await BENCH.boot(browser, false), Q = (fn, a) => page.evaluate(fn, a), S = (foe, calling, hand, seed) => ({ foe, calling, hand, seed });
    await step('the same seed is the same fight, step for step, whatever was fought between; another seed is another fight', async () => {
      const L = [S('legionnaire', 'corsair', 'careless', 1), Object.assign(S('golem', 'quarry', 'careful', 2), { gear: 'hand' }), S('hound', 'penitent', 'guard', 3)], M = [S('drowned', 'cantor', 'noparry', 4), S('outrider', 'blade', 'careless', 5)];
      const r = await Q(([L, M]) => { const go = (L) => BENCH230.runFor(L, 1e9), a = go(L); go(M); return [a, go(L.slice().reverse()).reverse(), go(L.map((s) => Object.assign({}, s, { seed: s.seed + 20 })))]; }, [L, M]);
      r[0].forEach((x, i) => { assert.ok(!x.err, x.err); assert.deepEqual(r[1][i], x); assert.notEqual(r[2][i].sum, x.sum); });
    });
    await step('it is the real fight: his own health, his own gear, the new blow; standing still loses to a hound, and nothing is struck', async () => {
      const r = await Q((s) => { const r = BENCH230.run(s); BENCH230.start(s); const p = G.player, o = { hp: p.hp, max: p.hpMax, w: p.weapons, on: STRIKE200.S.on, foes: G.ents.filter((e) => e.kind === 'enemy').length }; BENCH230.result(); return { r, o }; }, S('hound', 'archivist', 'idle', 1));
      assert.equal(r.r.won, 0); assert.equal(r.r.landed + r.r.missed, 0); assert.ok(r.r.lost >= 1 && r.r.died > 1, JSON.stringify(r.r)); assert.ok(r.o.hp === r.o.max && r.o.max < 40 && r.o.w.includes('pistol') && r.o.on && r.o.foes === 1, JSON.stringify(r.o));
    });
    await step('the hands do what they are called: the guard blocks, the careful one parries, the one who never parries never raises it', async () => {
      const r = await Q((H) => H.map((h) => BENCH230.runFor([1, 2, 3, 4].map((n) => ({ foe: 'legionnaire', calling: 'quarry', hand: h, seed: n, gear: 'hand' })), 1e9).reduce((a, q) => [a[0] + q.blocked, a[1] + q.parried], [0, 0])), ['guard', 'careful', 'noparry', 'careless']);
      assert.ok(r[0][0] + r[0][1] > 0, 'guard ' + r[0]); assert.ok(r[1][1] > 0, 'careful ' + r[1]); assert.deepEqual([r[2], r[3]], [[0, 0], [0, 0]]);
    });
    await step('nothing broke on the page', async () => { assert.deepEqual(page.errs, []); });
  } finally { await browser.close(); }
  console.log(`bench230: ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
