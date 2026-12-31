// test/yard235.test.js — Phase 235: the Tuning Room played (js/yard235.js), and the queue that sits (js/malting61.js, js/pumps58.js).
//   node test/yard235.test.js [part of a name]      The whole game in node (tools/dev/world230.js), no browser. The clock of the raid is stood
//   in for here by a small one with the same words (stage, go, on), so this suite holds the two scenes whatever js/raid235.js does.
'use strict';
const assert = require('assert'), path = require('path'), fs = require('fs');
const { game } = require('../tools/dev/world230.js'); const ROOT = path.join(__dirname, '..'), ONLY = process.argv[2] || '';
let passed = 0, failed = 0; const step = (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e && e.message || e).slice(0, 1200)); } };
const w = game(ROOT, { cls: 0 }), Q = (code) => JSON.parse(w.run('JSON.stringify((() => {' + code + '})())') || 'null');
w.run(`
  var R0 = { n: 0, NAMES: ['none', 'bolts', 'archive', 'smoke', 'tackle', 'lame', 'forty', 'second', 'rope', 'cart', 'yard', 'done'] };
  window.RAID235 = { stage: () => (G.flags.r235 != null ? G.flags.r235 : G.flags.press_taken ? 11 : 0), go: (s) => { const n = typeof s === 'number' ? s : R0.NAMES.indexOf(s); if (n <= RAID235.stage()) return false; G.flags.r235 = n; return true; }, on() {} };
  var __base = JSON.parse(JSON.stringify(snapshotGame())), __ev = [];
  showEvent = (t, b, c) => { __ev.push({ t, b, c }); };
  var T = {
    fresh(o) { restoreGame(JSON.parse(JSON.stringify(__base))); Object.assign(G.flags, { part3: true, sable_joined: true, wg_plan: true }, o || {}); G.player.glassed = false; G.state = 'play'; __msgs.length = 0; __ev.length = 0; },
    at(map, x, y, d) { loadMap(map, x == null ? undefined : { x, y, dir: d || 0 }); G.state = 'play'; G.fadeT = 0; },
    run(s, dt) { dt = dt || 0.1; for (let t = 0; t < s; t += dt) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; YARD235.tick(dt); if (G.mapId === 'p61_yard') { LIFE60.tick(dt); updateNarrow(dt); } } },
    until(f, max) { let t = 0; while (!f() && t < max) { T.run(0.1); t += 0.1; } return t; },
    said(re) { return __msgs.some((m) => re.test(m)); }, me(k) { return G.map.entities.find((e) => e && e._y235 === k) || null; },
    who(k) { return LIFE60.people(G.map).find((e) => e._life === 'q_' + k); }, seated() { return YARD235.people().filter((e) => YARD235.moodOf(e)); }, shown() { return YARD235.people().filter((e) => !e.hidden && !e._leaving).length; },
    ask(k) { const n = NPCS['p60_q_' + k]; return n.quest(G); },
  }; 0`);

// ---------------------------------------------------------------- the archive
step('archive: nothing before its stage; at its stage it begins when you are in the room', () => {
  const r = Q(`T.fresh({ r235: 1 }); T.at('malting', 13.5, 20.2); T.run(3); const a = YARD235.S.what; G.flags.r235 = 2; T.at('malting', 14.5, 12); T.run(2); const b = YARD235.S.what; Engine.cam.x = 13.5; Engine.cam.y = 20.2; T.run(1); return [a, b, YARD235.S.what, !!T.me('kaelen'), G.flags.t235, G.map.entities.filter((e) => e._y235r).length];`);
  assert.deepStrictEqual(r, ['', '', 'a', true, 1, 13]);
});
step('archive: the whole of it, in the book\'s order, to the bell; and then the raid goes on', () => {
  const r = Q(`T.fresh({ r235: 2 }); T.at('malting', 13.5, 20.2); const seen = []; let li = -1, rise = []; for (let t = 0; t < 900 && G.flags.r235 === 2; t += 0.1) { T.run(0.1); if (YARD235.S.i !== li && YARD235.S.what) { li = YARD235.S.i; seen.push(YARD235.AL[li].mark); } }
    return { seen: seen.filter(Boolean), stage: G.flags.r235, v: G.flags.y235_v, p58: G.flags.p58, names: PUMPS58.NAMES.every((n) => G.ledger.some((l) => l.name === n)), folder: G.flags.folder_read, given: !!G.flags.folder_given, dec: G.flags.folder_decided, item: G.map.entities.some((e) => e.kind === 'item' && e.item === 'folder' && !e.dead), nine: T.said(/nine days' notice of your coil/), men: T.said(/third shelf, grey spine/), own: T.said(/It is not your glass/), take: T.said(/tears that page out/), log: G.journal.some((j) => /nine days' notice/.test(j.text)), ev: __ev.length, t: G.flags.t235 };`);
  assert.deepStrictEqual(r.seen, ['box', 'read', 'steps', 'shirt', 'cores', 'list', 'kneel', 'eighth', 'lost', 'again', 'voice', 'up', 'chair', 'used', 'under', 'out', 'days', 'nine', 'chair', 'tag', 'second', 'bell', 'go', 'men', 'quiet']);
  delete r.seen; assert.deepStrictEqual(r, { stage: 3, v: 1, p58: 2, names: true, folder: 1, given: false, dec: true, item: false, nine: true, men: true, own: false, take: true, log: true, ev: 0, t: 0 });
});
step('archive: Kaelen is where the page has him, and the light in his arm goes with the voice', () => {
  const r = Q(`T.fresh({ r235: 2 }); T.at('malting', 13.5, 20.2); const out = {}, M = (k) => YARD235.AL.findIndex((l) => l.mark === k), at = (k, s) => { T.until(() => YARD235.S.i >= M(k), 600); T.run(s); const e = T.me('kaelen'); return [Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10, PEOPLE229.kept(e)]; };
    out.steps = at('steps', 4); out.kneel = at('kneel', 4); out.up = at('up', 3); T.until(() => YARD235.S.i > M('up') + 1, 60); let lo = 9, hi = 0; for (let i = 0; i < 40; i++) { T.run(0.1); const v = PEOPLE229.lit(T.me('kaelen')); lo = Math.min(lo, v); hi = Math.max(hi, v); } out.light = [lo < 0.4, hi > 0.7]; out.rise = YARD235.S.rise; return out;`);
  assert.deepStrictEqual(r, { steps: [13.5, 20.5, 'sit'], kneel: [13.7, 19.2, 'kneel'], up: [18, 17.6, 'hum'], light: [true, true], rise: 1 });
});
step('archive: walk out and it waits; a save goes on from the same part; one use of Kaelen has the next line now', () => {
  const r = Q(`T.fresh({ r235: 2 }); T.at('malting', 13.5, 20.2); T.until(() => (G.flags.t235 | 0) >= 3, 400); const beat = G.flags.t235; Engine.cam.y = 12; Engine.cam.x = 14; T.run(20); const off = [YARD235.S.what, G.flags.t235]; const save = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(save); G.state = 'play'; T.at('malting', 13.5, 20.2); T.run(0.2); const on = [YARD235.S.what, YARD235.AL[YARD235.S.i].mark, YARD235.S.rise]; T.run(0.6); const i = YARD235.S.i; useDeco(T.me('kaelen')); T.run(0.1); return { beat, off, on, next: YARD235.S.i - i, y: /_y235/.test(JSON.stringify(save)) };`);
  assert.deepStrictEqual(r, { beat: 3, off: ['', 3], on: ['a', 'voice', 1], next: 1, y: false });
});
step('archive: a glassed traveller\'s own arm; one who had the voice before is not told of the eight again; a page already torn stays torn', () => {
  const r = Q(`const go = (o, g) => { T.fresh(Object.assign({ r235: 2 }, o)); G.player.glassed = !!g; T.at('malting', 13.5, 20.2); T.until(() => G.flags.r235 !== 2, 900); return [G.flags.r235, G.flags.p58, T.said(/It is not your glass/), T.said(/third shelf, grey spine/), T.said(/tears that page out/)]; }; return [go({}, true), go({ p58: 1 }), go({ p58: 2 })];`);
  assert.deepStrictEqual(r, [[3, 2, true, true, true], [3, 2, false, false, true], [3, 2, false, false, false]]);
});
step('archive: whoever had the folder gives it up there; an older game with the press gone still has the voice, without the bell', () => {
  const r = Q(`T.fresh({ r235: 2 }); G.give('folder'); T.at('malting', 13.5, 20.2); T.until(() => G.flags.folder_read, 200); const a = [G.has('folder'), G.flags.folder_decided, T.said(/You put the grey folder down/)]; const T1 = NPCS.kaelen_wg || null; T.fresh({ press_taken: true }); T.at('malting', 13.5, 20.2); T.until(() => G.flags.y235_v, 900); return { a, b: [G.flags.p58, G.flags.r235 === undefined, T.said(/shift-bell begins/), T.said(/The glass goes quiet/), T.said(/third shelf/)] };`);
  assert.deepStrictEqual(r, { a: [false, true, true], b: [2, true, false, true, true] });
});
step('the recitation: from the first to the eighth, broken off there, back to an earlier place, and never past it', () => {
  const r = Q(`const o = []; let prev = null, lost = 0, back = 0, past = 0; for (let t = 0; t < 200; t += 0.05) { const a = YARD235.recite(t); if (a.item > 8) past++; if (a.lost && !(prev && prev.lost)) lost++; if (prev && prev.lost && !a.lost) { back++; o.push(a.item); if (a.item >= 8) past++; } if (prev && !prev.lost && !a.lost && a.item !== prev.item && a.item !== prev.item + 1) past++; prev = a; } return { lost: lost > 10, back: back > 10, past, o: o.slice(0, 5), first: YARD235.recite(0).item };`);
  assert.deepStrictEqual(r, { lost: true, back: true, past: 0, o: [5, 3, 7, 1, 6], first: 1 });
});
step('no random number of the game\'s is drawn by either scene', () => {
  const r = Q(`T.fresh({ r235: 2 }); T.at('malting', 13.5, 20.2); __seed(5); for (let i = 0; i < 600; i++) { G.state = 'play'; YARD235.tick(0.1); } const a = __rc; T.fresh({ r235: 10, y235: 1 }); T.at('p61_yard', 26.3, 14.5); __seed(5); for (let i = 0; i < 900; i++) { G.state = 'play'; YARD235.tick(0.1); } return [a, __rc];`);
  assert.deepStrictEqual(r, [0, 0]);
});

// ---------------------------------------------------------------- the queue
step('the queue sits: forty-nine at the first sight, two rows, nobody on anybody\'s knee, every one of them seated', () => {
  const r = Q(`T.fresh(); T.at('p61_yard'); T.run(1); const p = YARD235.people(), min = Math.min(...p.map((a) => Math.min(...p.filter((b) => b !== a).map((b) => Math.hypot(a.x - b.x, a.y - b.y))))); return [p.length, MALTING61.count(), T.seated().length, new Set(p.map((e) => e.y)).size, min > 0.45, G.flags.y235, p.filter((e) => e.scale < 0.7).length, __ev[0].t];`);
  assert.deepStrictEqual(r, [49, 49, 49, 2, true, 1, 3, 'There is a queue under the shelter']);
});
step('told, they stay: every one of them answers, and is on the bench a minute later; no bell; the clerk hears, and is not troubled', () => {
  const r = Q(`T.fresh({ p61_seen: 1, p61: 3 }); T.at('p61_yard'); const c = T.who('clerk'); c.x = 14; c.y = 9.45; c._wait = 1e9; Engine.cam.x = 14; Engine.cam.y = 9.45; let n = 0, diff = 0; for (const p of MALTING61.FOLK) { const q = T.ask(p.key); if (q.choices.length === 2) { const t = q.choices[0].f(); if (t === p.told && t) n++; const again = T.ask(p.key); if (again.text === p.told && again.choices.length === 1) diff++; } } T.run(60); return [n, diff, T.shown(), MALTING61.count(), !!G.flags.p61_noticed, !!G.flags.malting_alarm, MALTING61.toldCount(), T.said(/Nobody had asked him/), G.flags.y235_a, G.flags.y235_b];`);
  assert.deepStrictEqual(r, [49, 49, 49, 49, false, false, 0, true, 2 ** 30 - 1, 2 ** 19 - 1]);
});
step('an older save: those who walked away stay away, the rest move up; the press gone before, the shelter is empty', () => {
  const r = Q(`const told = 2 | 4 | 256 | (1 << 13); T.fresh({ p61_seen: 1, p61: 3, p61_told: told }); T.at('p61_yard'); T.run(2); const a = [T.shown(), MALTING61.count(), MALTING61.toldCount(), !!T.who('dyer').hidden, !!T.who('hay').hidden, !!T.who('old').hidden]; const xs = YARD235.people().filter((e) => !e.hidden).map((e) => e.y + ':' + e.x.toFixed(2)); const uniq = new Set(xs).size; const s = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(s); G.state = 'play'; T.at('p61_yard'); T.run(1); const b = T.shown(); T.fresh({ p61_seen: 1, p61: 3, p61_told: 6, press_taken: true }); T.at('p61_yard'); T.run(1); return { a, uniq, b, gone: YARD235.people().length, line: __ev[0] && /telling them the truth/.test(__ev[0].b) };`);
  assert.deepStrictEqual(r, { a: [46, 46, 3, true, true, false], uniq: 46, b: 46, gone: 0, line: true });
});
step('while the raid is on: they look up at the smoke, three get up, and when it changes they sit down again', () => {
  const r = Q(`const o = {}; for (const s of [1, 3, 5, 7, 9]) { T.fresh({ p61_seen: 1, p61: 2, y235: 1, r235: s }); T.at('p61_yard'); T.run(0.5); const m = {}; for (const p of MALTING61.FOLK) if (!MALTING61.away(p.i)) { const b = YARD235.bench(p); m[b] = (m[b] || 0) + 1; } o[s] = m; } return o;`);
  assert.deepStrictEqual(r, { 1: { sit: 48 }, 3: { look: 48 }, 5: { look: 45, up: 3 }, 7: { sit: 48 }, 9: { sit: 48 } });
});
step('the yard: forty-eight; Vane shouts; the hands; "Softly, sir"; one runs; they move up; forty-seven, and in the ledger', () => {
  const r = Q(`T.fresh({ p61_seen: 1, p61: 2, y235: 1, r235: 10, press_taken: true }); G.ledger = []; T.at('p61_yard', 26.3, 14.5, Math.PI); const seen = [], M = (k) => YARD235.YL.findIndex((l) => l.mark === k); let li = -1, palms = 0, lean = 0, ears = 0, v0 = 0, far = 0; for (let t = 0; t < 300 && G.flags.r235 === 10; t += 0.1) { T.run(0.1); if (YARD235.S.what && YARD235.S.i !== li) { li = YARD235.S.i; seen.push(YARD235.YL[li].mark); } if (li === M('softly') && YARD235.S.t > 1) { const b = MALTING61.FOLK.map((p) => YARD235.bench(p)); palms = b.filter((x) => x === 'palm').length; lean = b.filter((x) => x === 'lean').length; ears = b.filter((x) => x === 'ears').length; const v = T.me('vane'); v0 = [Math.round(v.x), Math.round(v.y)]; } }
    const d = T.who('dyer'), xs = YARD235.people().filter((e) => !e.hidden && !e._leaving); T.run(20);
    return { seen, palms, lean, ears, v0, n: MALTING61.count(), gone: !!d.hidden, at: [Math.round(d.x), Math.round(d.y)], shown: T.shown(), uniq: new Set(YARD235.people().filter((e) => !e.hidden).map((e) => e.y + ':' + e.x.toFixed(2))).size, m48: T.said(/There are forty-eight of them/), m47: T.said(/Forty-seven people sit in front of him/), led: G.ledger.map((l) => l.name), stage: G.flags.r235, y: G.flags.y235, party: ['vane', 'kaelen', 'mags', 'sable', 'tobiah', 'cart'].every((k) => !!T.me(k)), ev: __ev.length };`);
  assert.deepStrictEqual(r, { seen: ['sat', 'runs', 'shout', 'hands', 'softly', 'drill', 'one', 'gap', 'wait'], palms: 44, lean: 1, ears: 1, v0: [25, 10], n: 47, gone: true, at: [2, 8], shown: 47, uniq: 47, m48: true, m47: true, led: ['Forty-seven on the benches, no names'], stage: 11, y: 3, party: true, ev: 0 });
});
step('afterwards they are there still, and each has something to say; nobody is left standing in the yard for ever', () => {
  const r = Q(`T.fresh({ p61_seen: 1, p61: 2, y235: 3, r235: 11, press_taken: true }); T.at('p61_yard'); T.run(2); const t = MALTING61.FOLK.filter((p) => !MALTING61.away(p.i)).map((p) => T.ask(p.key)); return [T.shown(), T.seated().length, t.every((q) => q && q.text && q.choices.length === 1), /in the Narrow/.test(T.ask('old').text), !!T.me('vane'), __ev.length, YARD235.S.what];`);
  assert.deepStrictEqual(r, [47, 47, true, true, false, 0, '']);
});
step('the yard with an older save\'s empty places: the true number, and if she had gone already nobody gets up', () => {
  const r = Q(`T.fresh({ p61_seen: 1, p61: 3, p61_told: 2 | 8, y235: 1, r235: 10, press_taken: true }); T.at('p61_yard', 26.3, 14.5); T.until(() => G.flags.r235 === 11, 300); return [T.said(/There are forty-six of them/), T.said(/Nobody gets up/), T.said(/One gets up/), T.said(/Forty-six people sit/), MALTING61.count(), G.ledger.some((l) => /^Forty-six on the benches/.test(l.name))];`);
  assert.deepStrictEqual(r, [true, true, false, true, 46, true]);
});
step('the yard: leave in the middle, or load after she has run, and it is never told twice nor stuck', () => {
  const r = Q(`T.fresh({ p61_seen: 1, p61: 2, y235: 1, r235: 10, press_taken: true }); T.at('p61_yard', 26.3, 14.5); T.until(() => G.flags.y235 === 3, 200); const s = JSON.parse(JSON.stringify(snapshotGame())); T.at('whispergrove'); T.run(1); const off = YARD235.S.what; restoreGame(s); G.state = 'play'; __msgs.length = 0; T.at('p61_yard', 26.3, 14.5); const t = T.until(() => G.flags.r235 === 11, 200); return [off, t < 60, T.said(/One gets up/), T.said(/Forty-seven people sit/), T.shown(), /_y235/.test(JSON.stringify(s))];`);
  assert.deepStrictEqual(r, ['', true, false, true, 47, false]);
});
step('no music in the yard from the smoke on, and none while the glass speaks; elsewhere as it was', () => {
  const r = Q(`const o = []; T.fresh({ y235: 1 }); T.at('p61_yard'); o.push(YARD235.hushed()); G.flags.r235 = 10; o.push(YARD235.hushed()); T.at('whispergrove'); o.push(YARD235.hushed()); G.flags.r235 = 2; T.at('malting', 13.5, 20.2); T.run(1); o.push(YARD235.hushed()); T.fresh({ press_taken: true }); T.at('p61_yard'); o.push(YARD235.hushed()); return o;`);
  assert.deepStrictEqual(r, [false, true, false, true, false]);
});
step('co-op: the guest\'s page is told the line, says it for itself, and shows the same; a bad word from the host is nothing', () => {
  const r = Q(`T.fresh({ r235: 2 }); T.at('malting', 13.5, 20.2); T.until(() => YARD235.S.i >= 12, 400); const v = YARD235.told(), line = YARD235.AL[v[1]].t; YARD235.hear(v); const g0 = SYNC19.isGuest; SYNC19.isGuest = () => true; T.at('malting', 13.5, 20.2); YARD235.hear(v); __msgs.length = 0; for (let i = 0; i < 5; i++) { G.state = 'play'; YARD235.tick(0.1); } const a = [YARD235.S.what, YARD235.S.i === v[1], __msgs.includes(line)]; const fl = JSON.stringify(G.flags); YARD235.hear([1, 1]); YARD235.tick(0.1); const b = [YARD235.S.what, JSON.stringify(G.flags) === fl]; YARD235.hear([9, 1, 1, 1, 1]); YARD235.hear('x'); YARD235.tick(0.1); T.at('p61_yard'); YARD235.hear([2, 4, 10, -10, 1]); YARD235.tick(0.1); const c = [YARD235.S.what, YARD235.bench(MALTING61.FOLK[8])]; SYNC19.isGuest = g0; YARD235.hear(null); return { a, b, c, small: JSON.stringify(v).length < 60 };`);
  assert.deepStrictEqual(r, { a: ['a', true, true], b: ['', true], c: ['y', 'lean'], small: true });
});
step('the doors: with the kiln floor there, the yard, the press room and the archive all open on it', () => {
  const r = Q(`T.fresh(); const m = G.maps, k = 'p235_kilntest', K0 = window.KILN235; window.KILN235 = Object.assign({}, K0, { MAP: k }); m[k] = { id: k }; MALTING61.syncDoors(m); const P = (a, x, y) => { const c = m[a].get(x, y); return c && c.portal ? c.portal.map : ''; }; const o = [P('p61_yard', 27, 14), P('malting', 29, 15), P('malting', 13, 21), P('p61_yard', 27, 9), P('malting', 0, 11)]; delete m[k]; window.KILN235 = K0; return o;`);
  assert.deepStrictEqual(r, ['p235_kilntest', 'p235_kilntest', 'p235_kilntest', 'malting', 'p61_yard']);
});
step('the end of the queue for the freight door: eight, sat, and three who get up', () => {
  const r = Q(`const l = YARD235.lastBenches(5, 5, 0); YARD235.mood(l, 'up'); const u = l.filter((e) => e._y235s === 'up').length; YARD235.mood(l, 'sit'); return [l.length, u, l.every((e) => e._y235s === 'sit' && e.transient && Engine.sprites[e.sprite] !== undefined)];`);
  assert.deepStrictEqual(r.slice(0, 2), [8, 3]);
});
step('the words: every line of both scenes that is the book\'s is in the book', () => {
  const book = fs.readFileSync(path.join(ROOT, 'story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md'), 'utf8').replace(/[*]/g, '').replace(/[“”]/g, '"').replace(/[’]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  const lines = JSON.parse(w.run('JSON.stringify(YARD235.AL.concat(YARD235.YL).filter((l) => /[VKMS]|men|bell/.test(l.who)).map((l) => l.t))')), bad = [];
  for (const t of lines) for (const q of t.match(/"[^"]+"/g) || []) for (const s of q.replace(/"/g, '').split(/ \.\.\. |(?<=[.?!]) /)) { const k = s.trim().toLowerCase().replace(/[.,—]+$/, '').trim(); if (k.length > 3 && !book.includes(k)) bad.push(s); }
  assert.deepStrictEqual(bad, []);
});
step('the page complained of nothing', () => { const bad = w.warns.filter((x) => /yard235|malting61|pumps58|life60/.test(x)); assert.deepStrictEqual(bad.slice(0, 3), []); assert.deepStrictEqual(w.errs.map((e) => e[0]), []); });
console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
