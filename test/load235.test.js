// node test/load235.test.js        (no browser: the solver is the rule, and it draws nothing here)
// A load that hangs, and a rope that runs (js/load235.js, Phase 235). Book One ch. 19: "Four hundredweight of brass and iron came
// up off the stone a hand at a time, turning"; "The press came down and the rope went up ... loop after loop"; "and the block stopped".
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fails = 0;
const check = (ok, label, got) => { console.log((ok ? 'PASS ' : 'FAIL ') + label + (ok || got === undefined ? '' : '   got ' + JSON.stringify(got))); if (!ok) fails++; };
function fresh() {
  const g = { console, performance: { now: () => { throw new Error('the wall clock was read'); } } };
  g.window = g; vm.createContext(g);
  vm.runInContext("Math.random = () => { throw new Error('Math.random was drawn'); }; Date.now = () => { throw new Error('the date was read'); };", g);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/load235.js'), 'utf8'), g);
  return g.LOAD235;
}
const BEAM = { x0: 7.5, y0: 11.8, x1: 7.5, y1: 3.0, z: 2.1 };
const press = (L) => L.hang({ id: 'press', beam: BEAM, x: 1.3, len: 0.9, kg: 200, bed: 0.3, tall: 0.55, haul: [12.6, 10.5, 0.55], ends: [1.3, 8.2] });
const run = (L, s, dt) => { for (let t = 0; t < s - 1e-9; t += dt || 1 / 60) L.tick(dt || 1 / 60); };

{ const L = fresh(), p = press(L), s0 = p.state();
  check(s0.phase === 'bed' && Math.abs(s0.z - 0.3) < 1e-6 && Math.abs(s0.x - 7.5) < 1e-6 && Math.abs(s0.y - 10.5) < 1e-6, 'she begins on her bed, under the beam', s0);
  run(L, 5); const s1 = p.state();
  check(s1.phase === 'bed' && Math.hypot(...s1.swing) === 0 && s1.z === s0.z, 'and does not stir by herself', s1);
  p.haul(3); run(L, 0.5); const a = p.state().z; run(L, 6); const b = p.state().z;
  check(a > 0.3 && a < 0.6 && b > 0.9, 'three men bring her up a hand at a time', [a, b]);
  const up = p.state(); check(up.turn !== 0, 'and she turns as she comes', up.turn);
  p.hold(); run(L, 0.4); const h0 = p.state().z; run(L, 10); check(Math.abs(p.state().z - h0) < 0.02, 'held, she stays where she is', [h0, p.state().z]);
  p.ease(); run(L, 1); const e1 = p.state().z; check(e1 < h0 - 0.02 && e1 > h0 - 0.35, 'a tired hand lets her sink: she is not dropped', [h0, e1]);
  run(L, 30); check(p.state().phase === 'bed' && Math.abs(p.state().z - 0.3) < 1e-6, 'and she comes to rest on the stone', p.state()); }

{ const L = fresh(), p = press(L); p.haul(1); run(L, 4); const one = p.state().z; const L2 = fresh(), q = press(L2); q.haul(3); run(L2, 4);
  check(q.state().z > one + 0.1 && one < 0.45, 'one boy alone hardly moves four hundredweight; three men do', [one, q.state().z]); }

{ const L = fresh(), p = press(L); p.haul(3); run(L, 8); p.hold(); p.walk(0.5); let most = 0; for (let i = 0; i < 60 * 9; i++) { L.tick(1 / 60); most = Math.max(most, Math.hypot(...p.state().swing)); }
  const s = p.state(); check(Math.abs(s.y - 7.05) < 0.05, 'the block walks along the beam to halfway', s.y);
  check(most > 0.01 && most < 0.35, 'she swings as the shoe is dragged, and not like a bell', most);
  run(L, 40); check(Math.hypot(...p.state().swing) < 0.02, 'and hangs still in the end', p.state().swing);
  p.letGo({ take: [13.15, 10.5] }); L.tick(1 / 60); check(p.state().phase === 'run', 'let go, the line runs', p.state().phase);
  let low = 9, seen = [], loops = p.state().slack; let t = 0, stopAt = 0; const zs = [];
  for (; t < 4; t += 1 / 60) { L.tick(1 / 60); const k = p.taken(); zs.push(p.state().z); low = Math.min(low, p.state().z); if (k) seen.push(Object.assign({}, k)); if (!stopAt && p.state().phase === 'caught') stopAt = t; }
  check(zs.every((z, i) => !i || z <= zs[i - 1] + 0.03), 'she comes down', zs.slice(0, 8));
  check(stopAt > 0.35 && stopAt < 1.6, 'and stops when the block is full, in about a second', stopAt);
  const end = p.state(); check(end.z > 0.03 && end.z < 0.12 && low > 0.0, 'a hand\'s width above the tiles, never through them', [end.z, low]);
  const k0 = seen[0], mid = seen.find((k) => k.u > 0.5), k1 = seen[seen.length - 1];
  check(Math.hypot(k0.x - 13.15, k0.y - 10.5) < 0.6 && k0.z < 0.4, 'the loops take whoever stands in them, from where he stands', k0);
  check(seen.some((k) => k.z < 0.2 && k.x < 11), 'across the tiles on his back', mid);
  check(Math.hypot(k1.x - 7.5, k1.y - 7.05) < 0.12 && k1.z > 1.7 && k1.u === 1, 'and up, by the hip, into the block', k1);
  check(end.slack < loops, 'the loops are gone off the floor', [loops, end.slack]); }

{ const L = fresh(), p = press(L); p.haul(3); run(L, 8); p.letGo(); run(L, 4); check(p.state().phase === 'bed' && Math.abs(p.state().z - 0.3) < 1e-6 && !p.taken(), 'let go with nobody in the loops she falls back on her bed', p.state()); }

{ // the raid tells it where things are; the solver only makes it look so
  const L = fresh(), p = press(L); let h = 0; for (let i = 0; i < 300; i++) { h = Math.min(5, h + 0.02); p.set({ h, along: 0, hold: ['tobiah', 'kaelen'], run: false }); L.tick(1 / 60); }
  check(Math.abs(p.state().z - (0.3 + 5 * 0.175)) < 0.03, 'set to five feet she hangs at five feet', p.state().z);
  for (let i = 0; i < 300; i++) { p.set({ h: 5, along: i / 600, hold: ['tobiah'], run: false }); L.tick(1 / 60); }
  check(Math.abs(p.state().y - 7.05) < 0.08, 'and goes along the beam as it says', p.state().y);
  for (let i = 0; i < 90; i++) { p.set({ h: Math.max(-1.4, 5 - i / 60 * 6.4), along: 0.5, hold: [], run: true }); L.tick(1 / 60); }
  const s = p.state(); check(s.phase === 'caught' && s.z > 0.02 && s.z < 0.12, 'and the fall told is the fall seen', s); }

{ // both players' screens: any frame rate, the same steps
  const A = fresh(), B = fresh(), a = press(A), b = press(B); for (const [L, p, dt] of [[A, a, 1 / 60], [B, b, 1 / 24]]) { p.haul(3); run(L, 6, dt); p.hold(); p.walk(0.5); run(L, 6, dt); }
  const x = a.state(), y = b.state(); check(Math.abs(x.z - y.z) < 1e-3 && Math.abs(x.y - y.y) < 1e-3 && Math.hypot(x.swing[0] - y.swing[0], x.swing[1] - y.swing[1]) < 2e-3 && Math.abs(x.turn - y.turn) < 5e-3, 'the same at sixty frames and at twenty-four', [x, y]);
  const C = fresh(), c = press(C); c.wake(a.snap()); const z = c.state(); check(Math.abs(z.z - x.z) < 1e-6 && Math.abs(z.turn - x.turn) < 1e-6 && z.phase === x.phase, 'and a partner who comes late sees it as it is', z); }

{ // the rope: it never stretches much, hangs under its own weight, and never goes through the floor
  const L = fresh(), p = press(L); p.haul(3); run(L, 8); p.hold(); run(L, 1); const r = p.rope(); let len = 0, low = 9; for (let i = 1; i < r.length; i++) { len += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1], (r[i][2] - r[i - 1][2]) * 0.61875); low = Math.min(low, r[i][2]); }
  const st = Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1], (r[0][2] - r[r.length - 1][2]) * 0.61875);
  check(len >= st - 1e-6 && len < st * 1.08, 'the fall runs from the block to the hands, with a little sag', [len, st]); check(low >= 0, 'above the floor', low);
  const heard = []; L.on((k) => heard.push(k)); p.haul(3); run(L, 3); check(heard.includes('creak'), 'and it creaks to the hands that haul', heard);
  const t0 = process.hrtime.bigint(); for (let i = 0; i < 6000; i++) L.tick(1 / 60); const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 6000; check(ms < 0.3, 'under 0.3 ms a frame (' + ms.toFixed(4) + ')', ms); }

{ const L = fresh(), a = press(L), b = L.hang({ id: 'sack', beam: { x0: 0, y0: 0, x1: 4, y1: 0, z: 2 }, x: 2, len: 1, kg: 60 }); b.haul(1); run(L, 3); check(b.state().z > a.state().z && a.state().phase === 'bed', 'two loads hang apart', [a.state().z, b.state().z]); b.off(); check(L.list().length === 1, 'and one can be taken down'); }

console.log(fails ? '\n' + fails + ' FAILED' : '\nall passed'); process.exit(fails ? 1 : 0);
