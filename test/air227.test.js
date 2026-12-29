// node test/air227.test.js            (no browser: the clock, the sand's order, the lees, the knock, who is heard)
// What the air under the cities does (js/air227.js), asked at the seam js/mods.js uses: enter, tick, voices, floor, knocked, leave.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

function world(o) {
  o = o || {};
  const W = 40, H = 40, said = [], caps = [];
  const map = { id: 'mod:under_test:road', w: W, h: H, spawn: { x: 1.5, y: 1.5 }, isSolidCell: () => false, isBlocked: () => false, ceilAt: () => 1 };
  const g = { console, Math, Float32Array, Map, WeakMap, Set, Promise, setTimeout, clearTimeout, performance,
    G: { map, mapId: map.id, flags: {}, ents: [], murmurT: 0, player: {}, state: 'play' }, Engine: { cam: { x: 1.5, y: 1.5, dir: 0 }, textures: {}, sprites: {} },
    GFX: {}, msg: (t) => said.push(t), MODS: { on: (c) => !c || (g.G.flags[c.flag] === true) === (c.is !== false) }, module: { exports: {} } };
  vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'air227.js'), 'utf8') + '\nthis.AIR = AIR227;', g);
  const at = (x, y) => { g.Engine.cam.x = x; g.Engine.cam.y = y; };
  const run = (sec, fn, dt) => { dt = dt || 0.05; for (let i = 0, n = Math.round(sec / dt); i < n; i++) { g.AIR.tick(dt); if (fn) fn((i + 1) * dt); } };
  return { g, A: g.AIR, map, said, at, run, caps };
}
const SAND = { mod: 'under_test', air: { from: [1.5, 1.5], to: [31.5, 1.5], low: 0, high: 3 },
  swell: { every: 15, warn: 3, lasts: 8, order: ['fifth', 'fourth', 'tritone'], lees: [[10, 2, 11, 2]], then: { if: { flag: 'bill' }, every: 12 } } };
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= (e || 1e-6), `${m || ''} ${a} is not ${b}`);

const tests = {
  'the sand tunes, then the chord, in its fixed order and round again'() {
    const w = world(); w.A.enter(w.map, SAND); const seen = []; let last = '';
    w.run(15 * 4 + 0.2, (t) => { const s = w.A.swell(), k = s.ph + ':' + (s.chord || ''); if (k !== last) { seen.push([k, Math.round(t)]); last = k; } });
    assert.deepEqual(seen.map((s) => s[0]).slice(0, 11), ['rest:', 'tune:fifth', 'chord:fifth', 'rest:', 'tune:fourth', 'chord:fourth', 'rest:', 'tune:tritone', 'chord:tritone', 'rest:', 'tune:fifth']);
    assert.deepEqual(seen.map((s) => s[1]).slice(0, 8), [0, 4, 7, 15, 19, 22, 30, 34]);
  },
  'your own note rises along the road, and is nothing at its head'() {
    const w = world(); w.A.enter(w.map, SAND); near(w.A.floor(), 0); w.at(16.5, 1.5); near(w.A.floor(), 1.5); w.at(31.5, 1.5); near(w.A.floor(), 3); w.at(39, 9); near(w.A.floor(), 3);
  },
  'a tritone on the open road at the far end adds six, a third of it at the head, and nothing in a lee'() {
    const w = world(); w.A.enter(w.map, SAND); w.run(38); assert.equal(w.A.swell().chord, 'tritone'); assert.equal(w.A.swell().ph, 'chord');
    w.at(31.5, 1.5); near(w.A.floor(), 9); w.at(1.5, 1.5); near(w.A.floor(), 2); w.at(10.9, 2.9); near(w.A.floor(), 0.94, 0.01, 'in the lee');
    w.at(31.5, 1.5); w.g.G.murmurT = 1; near(w.A.floor(), 7.5, 1e-6, 'the Murmur keeps a note and a half of it');
  },
  'the lines: the tuning, the chord by its name, and what a tritone does in a lee and in the open, once each'() {
    const w = world(); w.A.enter(w.map, SAND); w.at(10.5, 2.5); w.run(45 * 2 + 1);
    const n = (t) => w.said.filter((s) => s === t).length;
    assert.equal(n('One low note, and a thread of sand from the roof. It is tuning.'), 6); assert.equal(n('A fifth.'), 2); assert.equal(n('A fourth.'), 2);
    assert.equal(n('A tritone. Get in.'), 1); assert.equal(n('A tritone.'), 1);
    assert.equal(w.said.filter((s) => /like a wagon/.test(s)).length, 1); assert.equal(w.said.filter((s) => /in your teeth/.test(s)).length, 0); assert.equal(w.said.filter((s) => s === 'The chord goes by outside. You are in the lee.').length, 1, 'said plainly, once'); assert.ok(w.said.indexOf('The chord goes by outside. You are in the lee.') < 3, 'at the first chord');
    w.at(20, 1.5); w.run(45); assert.equal(w.said.filter((s) => /in your teeth/.test(s)).length, 1);
  },
  'after its condition the swells come quicker, from the next one on'() {
    const w = world(); w.A.enter(w.map, SAND); w.run(1); w.g.G.flags.bill = true; const at = []; let was = false;
    w.run(40, (t) => { const c = w.A.swell().ph === 'chord'; if (c && !was) at.push(t + 1); was = c; });
    near(at[1] - at[0], 12, 0.06); near(at[2] - at[1], 12, 0.06);
  },
  'the nearest four are heard, the beat over the whole map among them, and what is hidden or refused is not'() {
    const w = world(), v = []; for (let i = 0; i < 7; i++) v.push({ kind: 'hum', hz: [100 + i], level: 0.5, reach: 9, x: 2 + i, y: 1.5 });
    v[0].ent = { x: 2, y: 1.5, hidden: true }; v[1].if = { flag: 'no' }; v.push({ kind: 'beat', level: 1, reach: 'map', x: 30, y: 30 });
    w.A.enter(w.map, { voices: v }); w.run(0.1); const L = w.A.voices();
    assert.equal(L.length, 4); assert.deepEqual(Array.from(L, (q) => q.kind + (q.hz[0] || '')).sort(), ['beat', 'hum102', 'hum103', 'hum104']);
    assert.ok(L.filter((q) => q.kind === 'hum').every((q, i, a) => !i || a[i - 1].gain > q.gain), 'nearer is louder'); assert.ok(L.every((q) => q.gain <= 1));
  },
  'a hum is on its own side, and out of reach is silent'() {
    const w = world(); w.A.enter(w.map, { voices: [{ kind: 'hum', hz: [131], level: 1, reach: 9, x: 1.5, y: 5.5 }, { kind: 'hum', hz: [55], level: 1, reach: 2, x: 9, y: 1.5 }] }); w.run(0.1);
    let L = w.A.voices(); assert.equal(L.length, 1); assert.ok(L[0].pan > 0.3); assert.equal(L[0].side, 'right'); w.g.Engine.cam.dir = Math.PI; w.run(0.3); L = w.A.voices(); assert.equal(L[0].side, 'left'); assert.equal(w.A.CAP.hiss, 'A hiss', 'the only hiss there is, is sand');
  },
  'a silence is not heard, and hushes the feet within its reach'() {
    const w = world(); w.A.enter(w.map, { voices: [{ kind: 'silence', level: 1, reach: 4, x: 10, y: 1.5, if: { flag: 'q7', is: false } }] }); w.run(0.1);
    assert.equal(w.A.voices().length, 0); assert.equal(w.A.hushed(8, 1.5), true); assert.equal(w.A.hushed(1.5, 1.5), false); w.g.G.flags.q7 = true; w.run(0.3); assert.equal(w.A.hushed(8, 1.5), false);
  },
  'he knocks three times: the first is the warning, the other two are the bronze\'s'() {
    const w = world(), e = { x: 9, y: 1.5 }; w.A.enter(w.map, { voices: [{ kind: 'knock', level: 1, reach: 14, every: 8, x: 9, y: 1.5, ent: e }] }); const hits = [], still = [];
    w.run(18, (t) => { e.x += 0.001; const k = w.A.knocked(); if (k) hits.push([Math.round(t * 10) / 10, k.n]); if (w.A.holds(e)) still.push(t); });
    assert.deepEqual(hits.map((h) => h[1]), [2, 3, 2, 3]); near(hits[2][0] - hits[0][0], 8, 0.11); assert.ok(still[0] < 8 && still.filter((t) => t < 12).pop() > hits[1][0] + 1, 'he stands before it, and listens after');
    w.g.G.ents = [e]; const k = w.A.knocked; assert.equal(typeof k, 'function'); w.A.leave(); assert.equal(w.A.knocked(), null);
  },
  'he never stops to strike within five cells of the stair: the knock is put off until he is past it, and the count goes on by the same clock'() {
    const w = world(), e = { x: 12, y: 1.5 }; w.A.enter(w.map, { voices: [{ kind: 'knock', level: 1, reach: 40, every: 8, x: 12, y: 1.5, ent: e }] }); const at = [], stood = [];   // the stair is at (1.5, 1.5)
    const step = (sec, x) => w.run(sec, () => { if (x !== undefined && !w.A.holds(e)) e.x = x; if (w.A.holds(e)) stood.push(e.x); const k = w.A.knocked(); if (k && k.n === 2) at.push([Math.round(w.A.S.clock * 10) / 10, k.x]); });
    step(12, 12); assert.deepEqual(at, [[8.7, 12]]); step(5.5, 4); assert.equal(at.length, 1, 'due at sixteen, and he is at the stair'); step(2.2, 9); near(at[1][0], 17.5 + 0.9 + 0.7, 0.16, 'put off, and struck as soon as he is past it, standing first'); step(9, 9); near(at[2][0], 24.7, 0.11, 'and the next is in its own place');
    step(20, 3); assert.equal(at.length, 3, 'one that never gets away from the stair is let go'); assert.ok(stood.every((x) => Math.abs(x - 1.5) >= 5), 'and he never stands there'); step(10, 12); const z = at[at.length - 1][0] - 0.7; near(z - Math.round(z / 8) * 8, 0, 0.11, 'the count has not slipped');
    const b = world(), f = { x: 9, y: 1.5 }; b.A.enter(b.map, { voices: [{ kind: 'knock', level: 1, reach: 40, every: 8, x: 9, y: 1.5, ent: f }] }); const a = world(), g = { x: 4, y: 1.5 }; a.A.enter(a.map, { voices: [{ kind: 'knock', level: 1, reach: 40, every: 8, x: 4, y: 1.5, ent: g }] });
    a.run(9); g.x = 9; a.run(0.2); b.run(3); b.A.take(JSON.parse(JSON.stringify(a.A.give()))); const ta = [], tb = []; a.run(4, () => { if (a.A.knocked()) ta.push(a.A.S.clock.toFixed(2)); }); b.run(4, () => { if (b.A.knocked()) tb.push(b.A.S.clock.toFixed(2)); }); assert.ok(ta.length === 2); assert.deepEqual(tb, ta, 'and one put off falls on both screens at once');
  },
  'and not at all while he has hold of somebody: a knock is the wall\'s, and one he had begun is broken off'() {
    const w = world(), e = { x: 12, y: 1.5, state: 'idle' }; w.A.enter(w.map, { voices: [{ kind: 'knock', level: 1, reach: 40, every: 8, x: 12, y: 1.5, ent: e }] }); let n = 0; const go = (sec) => w.run(sec, () => { if (w.A.knocked()) n++; });
    go(7.5); assert.equal(w.A.holds(e), true); e.state = 'chase'; go(20); assert.equal(n, 0); assert.equal(w.A.holds(e), false); e.state = 'idle'; go(8); assert.equal(n, 2, 'and goes back to his round');
  },
  'the boots go out from the stair to their station and come back, and stand while the Beat falls'() {
    const w = world(); w.A.enter(w.map, { voices: [{ kind: 'steps', level: 1, reach: 16, x: 12.5, y: 1.5 }, { kind: 'beat', level: 1, reach: 'map', x: 1, y: 1 }] });
    let lo = 99, hi = 0, falls = 0, n0 = w.A.S.falls; const cell = new Set();
    w.run(120, () => { const s = w.A.places()[0]; lo = Math.min(lo, s.x); hi = Math.max(hi, s.x); cell.add(Math.round(s.x)); });
    assert.ok(lo > 3.4 && lo < 6 && hi > 11.4, `from ${lo} to ${hi}: never at the stair itself`); assert.ok(cell.size > 6); near(w.A.S.falls - n0, 30, 1); falls = w.A.S.feet; assert.ok(falls >= 85 && falls <= 92, 'three steps to a Beat: ' + falls);
  },
  'leaving leaves nothing'() { const w = world(); w.A.enter(w.map, SAND); w.run(40); w.at(31, 1.5); w.A.leave(); near(w.A.floor(), 0); assert.equal(w.A.voices().length, 0); assert.equal(w.A.swell(), null); w.A.tick(0.05); },
  'the same clock on both screens: a state given is a state taken'() {
    const a = world(), b = world(); a.A.enter(a.map, SAND); b.A.enter(b.map, SAND); a.run(23); b.run(2); b.A.take(JSON.parse(JSON.stringify(a.A.give()))); assert.deepEqual({ ...b.A.swell() }, { ...a.A.swell() }); near(b.A.S.clock, a.A.S.clock);
    b.A.take({ n: 1e9, ph: '<b>', left: NaN, clock: 'x' }); assert.equal(b.A.swell().ph, a.A.swell().ph);
  },
  'no draw from the game\'s own chance'() { const w = world(); let n = 0; const M = w.g.Math.random; w.g.Math.random = () => (n++, 0.5); try { w.A.enter(w.map, Object.assign({ voices: [{ kind: 'steps', level: 1, reach: 16, x: 12.5, y: 1.5 }] }, SAND)); w.run(60); } finally { w.g.Math.random = M; } assert.equal(n, 0); },
  'no part of any chord lies at 417 or a multiple of it'() { const w = world(); for (const k of ['tune', 'fifth', 'fourth', 'tritone']) for (const [f] of w.A.partials(k)) for (let m = 417; m < 9000; m += 417) assert.ok(Math.abs(f - m) > 8, `${k}: ${f}`); near(w.A.partials('fifth').map((p) => p[0])[0], 98); },
};
let bad = 0; for (const k in tests) { try { tests[k](); console.log('ok   ' + k); } catch (e) { bad++; console.log('FAIL ' + k + '\n     ' + (e.stack || e).split('\n').slice(0, 4).join('\n     ')); } }
console.log(bad ? `${bad} failed` : `air227: ${Object.keys(tests).length} passed`); process.exit(bad ? 1 : 0);
