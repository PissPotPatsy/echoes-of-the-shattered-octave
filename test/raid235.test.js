// test/raid235.test.js — Phase 235: the raid on the Malting, played (js/raid235.js). The whole game in node (tools/dev/world230.js), no browser:
//   node test/raid235.test.js
// By every road: played well, hurried, slow, in the wrong order, the rope let go, dead, gone away, loaded at every stage, and with old saves.
'use strict';
const fs = require('fs'), path = require('path');
const { game } = require('../tools/dev/world230.js');
const ROOT = process.env.RAID_ROOT || path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, n = 0; const check = (c, l) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l); } };
const FULL = !!process.env.FULL;   // every flag in every room, and three moments of every stage: an hour of it
const KIT = src('test/raid235.page.js');

// ---- the words: the book's, in the book's order
{
  const book = src('story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md').split('\n').slice(5210, 5512).join('\n');
  const norm = (t) => t.replace(/[*\\]/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
  const S = src('js/raid235.js'), said = [...S.matchAll(/\bQ\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'")), B = norm(book);
  const bad = said.filter((t) => !norm(t).split(/\s*\|\s*/).every((p) => B.includes(p)));
  check(said.length >= 22 && !bad.length, said.length + ' spoken lines, every one of them the page\'s, word for word' + (bad.length ? '; not: ' + bad.join(' / ') : ''));
  let at = 0, order = true, where = ''; for (const t of said) { const i = B.indexOf(norm(t).split(/\s*\|\s*/)[0], at); if (i < 0) { order = false; where = t; break; } at = i; }
  check(order, 'and they are written in the order the page has them' + (order ? '' : ' (' + where + ')'));
  check(!/Math\.random|Date\.now|performance\.now|setTimeout/.test(S.replace(/\/\/.*/g, '')), 'no dice, no wall clock');
}

const w = game(ROOT, { cls: 0 }); w.run(KIT);
check(!w.errs.length, 'every script loads' + (w.errs.length ? ': ' + w.errs.slice(0, 2) : ''));
const J = (code) => JSON.parse(w.run('JSON.stringify((() => {' + code + '})())') || 'null');

// ---- 1. played as the page has it
{
  const r = J('T.fresh(); T.enter(); const s0 = RAID235.stage(); T.play({ help: true }); return { s0, log: T.log, st: RAID235.stage(), press: !!G.flags.press_taken, has: G.has("press741"), over: T.over, order: T.order, spoke: T.spoke.length, t: T.t }');
  check(r.s0 === 1, 'coming on to the kiln floor with the plan made begins it');
  check(r.order.join(' ') === 'bolts archive smoke tackle lame forty second rope cart yard', 'the stages come in the page\'s order (' + r.order.join(' ') + ')');
  check(r.press && r.has, 'the press is on the cart, and it is the press the story asks for');
  check(r.over === 0, 'no line is spoken over another (' + r.spoke + ' lines, ' + Math.round(r.t) + ' s)');
}

// ---- 2. he only stands there: it is the book's raid all the same
{
  const r = J('T.fresh(); T.enter(); T.play({ help: false, max: 600 }); return { st: RAID235.stage(), press: !!G.flags.press_taken, over: T.over, t: T.t, hp: G.player.hp, shown: T.spoke.filter((l) => l === RAID235.TX.take || l === RAID235.TX.bolts).length, kael: T.spoke.includes(RAID235.TX.drewHis) }');
  check(r.st === 10 && r.press && r.kael, 'he who only stands there is brought through: Kaelen draws the bolt, three men lift her (' + Math.round(r.t) + ' s)' + (r.kael ? '' : ' ' + JSON.stringify(r)));
  check(r.over === 0 && r.shown >= 3 && r.hp > 0, 'and somebody there shows him again what his hands are for');
}
// ---- 3. in a hurry: everything used at every step, whatever it is, and struck at
{
  const r = J(`T.fresh(); T.enter(); let n = 0, bad = [], k = 0; const keys = ['rope', 'bolt', 'lame', 'mags', 'second', 'small', 'hollow', 'tobiah'];
    const s0 = RAID235.step0; while (RAID235.stage() < 10 && T.t < 500) { const key = keys[k++ % keys.length]; if (RAID235.stage() !== 2) { if (!RAID235.held || k % 40 === 0) T.use(key); if (k % 5 === 0) attack(); } else { G.flags.p58 = 1; RAID235.go(3); }
      if (RAID235.S.k === 'ready') loadMap('p61_yard', { x: 26, y: 14.5, dir: 0 }); T.step(0.2, 0.05); const L = RAID235.S.load; if (!(L.h >= -1.41 && L.h <= 5.001 && L.along >= 0 && L.along <= 1)) bad.push(L.h); n++; }
    return { st: RAID235.stage(), over: T.over, bad, order: T.order, t: T.t }`);
  check(r.st === 10 && !r.bad.length && r.over === 0, 'in a hurry, using everything and striking at everybody: it holds together (' + Math.round(r.t) + ' s)');
  check(r.order.join(' ') === 'bolts archive smoke tackle lame forty second rope cart yard', 'and no stage is skipped');
}
// ---- 4. the wrong order
{
  const r = J(`T.fresh(); T.enter(); const out = {}; T.use('rope'); T.step(0.2); out.early = RAID235.S.hold.host; RAID235.act('host', 'bolt', 5); out.fifth = !!RAID235.S.work.host; RAID235.act('host', 'between'); RAID235.act('host', 'sleeve', 3); out.led = Object.keys(RAID235.led).length;
    out.back = [RAID235.go('forty'), RAID235.go('bolts'), RAID235.go(6), RAID235.go('nothing'), RAID235.go(99), RAID235.stage()];
    T.fresh(); const e = { use: 'press', hidden: false }; G.maps.malting.entities.forEach((o) => { if (o.kind === 'enemy') o.dead = true; }); loadMap('malting', { x: 24, y: 14, dir: 0 }); T.shut(); wgPress(e); out.bench = [!!G.flags.press_taken, G.state, __msgs[__msgs.length - 1] === RAID235.TX.kPress]; return out`);
  check(!r.early && !r.fifth && r.led === 0, 'the rope before the bolts, the fifth bolt before the first, a sleeve before there is one: nothing comes of it');
  check(JSON.stringify(r.back) === '[true,false,false,false,false,6]', 'the clock goes forward only, and only to a stage there is');
  check(!r.bench[0] && r.bench[1] === 'play' && r.bench[2], 'the press on the bench is not the one: it sends you to the kiln floor');
}
// ---- 5. the rope let go
{
  const r = J(`T.fresh(); G.flags.r235 = 4; T.enter(); T.step(3); const S = RAID235.S, o = {}; const a0 = S.load.h; T.step(2); o.alone = (S.load.h - a0) / 2; T.use('rope'); o.took = S.hold.host; const a1 = S.load.h; T.step(2); o.with = (S.load.h - a1) / 2;
    const h = S.load.h; interact(); o.let = !S.hold.host; let min = h; for (let i = 0; i < 60; i++) { const p = S.load.h; T.step(1 / 30); min = Math.min(min, S.load.h); o.jump = Math.max(o.jump || 0, p - S.load.h); } o.sank = h - min; o.up = S.load.h > min;
    T.use('rope'); T.at(3, 14, 3, 15); T.step(0.2); o.walked = !S.hold.host; o.said = T.spoke.includes(RAID235.TX.let) || !!T.busy; return o`);
  check(r.took && r.with > r.alone * 2.5 && r.alone > 0, 'with your hands on it she goes up faster (' + r.alone.toFixed(2) + ' and ' + r.with.toFixed(2) + ' feet a second)');
  check(r.let && r.sank > 0.3 && r.sank < 0.8 && r.jump < 0.05 && r.up, 'let go, she sinks a little and is held: she is never dropped (' + r.sank.toFixed(2) + ' ft)');
  check(r.walked, 'to walk off is to let go');
}
// ---- 6. the sleeve, and that he walks back
{
  const r = J(`T.fresh(); G.flags.r235 = 6; T.enter(); T.step(30); const o = {}; const e = T.ent('hollow', 12), h = [e.x, e.y]; T.at(e.x, e.y + 0.9, e.x, e.y); RAID235.act('host', 'sleeve', 12); o.led = !!RAID235.led[12]; T.step(0.1); o.act = e.r235.act;
    for (let i = 0; i < 40; i++) { Engine.cam.x += (3 - Engine.cam.x) * 0.06; Engine.cam.y += (15 - Engine.cam.y) * 0.06; T.step(0.1); } o.near = Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y); o.far = Math.hypot(e.x - h[0], e.y - h[1]); o.label = e.label === RAID235.TX.lSleeveMine;
    interact(); T.step(0.1); o.let = e.r235.act; const t0 = T.t; while (RAID235.led[12] && T.t - t0 < 40) T.step(0.2); o.home = Math.hypot(e.x - h[0], e.y - h[1]); o.sweeps = e.r235.act; o.took = T.t - t0;
    const k = T.ent('small'); o.kid = k.r235.act; o.on = [k.x, k.y, k.yOff]; o.n = G.ents.filter((q) => /^(hollow|small|oldman)$/.test(q._r235) && !q.hidden).length; return o`);
  check(r.led && r.act === 'led' && r.near < 0.8 && r.far > 2 && r.label, 'a Hollow comes with you by the sleeve, off the tiles');
  check(r.let === 'walk' && r.home < 0.6 && r.sweeps === 'sweep', 'let go, he walks back to his row and sweeps (' + r.took.toFixed(1) + ' s)');
  check(r.n === 40, 'there are forty of them');
}
// ---- 7. four counts, whatever you do
{
  const run = (what) => J(`T.fresh(); G.flags.r235 = 7; T.enter(); let c = [], on = 0, off = 0, k = 0; const S = RAID235.S; while (S.k !== 'count' && T.t < 60) T.step(0.05); const t0 = T.t; ${what === 'rope' ? "T.use('rope');" : ''} while (S.k === 'count' && T.t - t0 < 30) { ${what === 'between' ? "if (k++ % 10 === 0) T.use('second');" : what === 'strike' ? "const z = T.ent('second'); if (k++ % 10 === 0) { T.at(z.x - 0.9, z.y, z.x, z.y); attack(); }" : ''} const e = T.ent('tobiah'), p = T.ent('second'); if (p && p.r235.act === 'press') on += 1 / 30; else off += 1 / 30; if (S.count && c[c.length - 1] !== S.count) c.push(S.count); T.step(1 / 30, 1 / 30); }
    return { c, pt: S.pt, off, on, t: T.t - t0, st: RAID235.name(), held: S.hold.host, dead: !!G.dead, said: T.spoke.filter((l) => /Marsh! Let go|Let go of the rope/.test(l)).length, over: T.over }`);
  const a = run(''), b = run('between'), c = run('strike'), d = run('rope');
  check(a.c.join() === '1,2,3,4' && Math.abs(a.t - 4) < 0.4 && a.said === 2, 'One, two, three, four, a second each, and Kaelen calls to him twice (' + a.t.toFixed(1) + ' s)');
  check(b.c.join() === '1,2,3,4' && b.off > 0.8 && b.t < 9, 'get between them and the press comes off for a count; it is four counts all the same (' + b.t.toFixed(1) + ' s)');
  check(c.off > 0.8 && c.st === 'rope', 'a blow does the same');
  check(d.st === 'rope' && !d.held && d.c.join() === '1,2,3,4', 'with your hands on the rope as well: he lets go at four, and it goes through your hands');
  check([a, b, c, d].every((q) => q.over === 0), 'and no two lines at once');
}
w.run('T.fast(true); 0');
// ---- 8. dead, at every stage, and woken by the lamp
{
  const bad = []; for (let s = 1; s <= 9; s++) { const r = J(`T.fresh({ r235: ${s} }); T.enter(); T.step(${s} === 7 ? 1.2 : 6); if (RAID235.stage() !== ${s}) return { moved: true }; T.use('rope'); T.use('hollow', 20); die('the fall'); T.step(1); const h = [RAID235.S.hold.host, RAID235.S.work.host, Object.values(RAID235.led).some((q) => q.by === 'host')]; document.getElementById('btn-wake').onclick(); T.step(0.2);
    const k = RAID235.S.k, st = RAID235.stage(); T.play({ help: true, max: 500 }); return { h, k, st, end: RAID235.stage(), press: !!G.flags.press_taken }`); if (r.moved || r.h.some(Boolean) || r.st !== s || r.end !== 10 || !r.press) bad.push([s, r]); }
  check(!bad.length, 'dead at any stage, you wake, the stage begins again, and it is played to its end' + (bad.length ? ': ' + JSON.stringify(bad).slice(0, 400) : ''));
}
// ---- 9. gone away, at every stage, by either door, and back
{
  const bad = []; for (let s = 1; s <= 9; s++) for (const to of ['p61_yard', 'malting', 'whispergrove']) { const r = J(`T.fresh({ r235: ${s} }); T.enter(); T.step(5); const s0 = RAID235.stage(); T.use('rope'); loadMap('${to}'); T.shut(); T.step(1); const m = RAID235.S, left = G.maps[RAID235.map()].entities.filter((e) => e._r235).length, h = m.hold.host || Object.keys(RAID235.led).length; const st = RAID235.stage(); T.enter(); T.step(1); if ('${to}' === 'malting') T.play({ help: true, max: 500 }); return { s0, st, left, h, end: RAID235.stage() }`); if (r.left || r.h || r.st !== r.s0 || (to === 'malting' && r.end !== 10)) bad.push([s, to, r]); }
  check(!bad.length, 'gone by the yard, the pressing room or farther, at any stage: nobody is left standing there, nothing is held, and it waits for you' + (bad.length ? ': ' + JSON.stringify(bad).slice(0, 400) : ''));
  const r = J(`T.fresh(); G.flags.r235 = 9; G.flags.press_taken = true; T.enter(); T.step(0.3); const k = RAID235.S.k; loadMap('malting', { x: 26, y: 15, dir: 0 }); T.shut(); return [k, RAID235.name()]`);
  check(r[0] === 'name' && r[1] === 'yard', 'with the press on the cart, any door is the way out');
}
// ---- 10. saved and loaded at every stage, in the middle of it
{
  const bad = []; for (let s = 1; s <= 11; s++) for (const secs of FULL ? [0.5, 9, 26] : [9]) { const r = J(`T.fresh({ r235: ${s}, press_taken: ${s >= 10} }); T.enter(${s >= 10} ? { x: 7, y: 6, dir: 0 } : null); T.step(${secs}); T.use('rope'); T.use('hollow', 15); const st = RAID235.stage(), n = snapshotGame(), code = JSON.stringify(n), ex = (n.maps[RAID235.map()] || { extra: [] }).extra.length;
      delete G.flags.r235; ${''}const room = G.maps[RAID235.map()]; if (!buildAllMaps()[RAID235.map()]) { const _b = buildAllMaps; buildAllMaps = function () { const m = _b.apply(this, arguments); m[RAID235.map()] = m[RAID235.map()] || T.room(); return m; }; } restoreGame(JSON.parse(code)); const st2 = RAID235.stage(), hold = RAID235.S.hold.host; T.shut(); T.step(0.3); const twice = G.ents.filter((e) => e._r235 === 'tobiah').length; if (st2 < 10 && ${secs} === 9) T.play({ help: true, max: 500 }); return { st, st2, ex, hold, twice, end: RAID235.stage() }`); if (r.st !== r.st2 || r.ex || r.hold || r.twice > 1 || (secs === 9 && r.end < 10)) bad.push([s, secs, r]); }
  check(!bad.length, 'loaded at any stage, at its first word or in the middle: the same stage, nobody twice, and on to the end' + (bad.length ? ': ' + JSON.stringify(bad).slice(0, 400) : ''));
}
// ---- 11. saves from before this
{
  const F0 = { 'before the plan': { wg_plan: undefined, sable_joined: undefined, p61: undefined, p61_seen: undefined }, 'the plan made': { p61: undefined, p61_seen: undefined }, 'seen the queue': { p61: undefined }, 'in at the front': { p61: 1 }, 'the kiln end': { p61: 2 }, 'in the queue': { p61: 3, p61_told: 7 }, 'noticed': { p61: 3, p61_noticed: 1, malting_alarm: true }, 'heard the voice': { p58: 1 }, 'has the page': { p58: 2 }, 'Bettis kept': { bettis_awake: true, bettis_kept_awake: true }, 'Bettis put back': { bettis_awake: true, bettis_put_back: true },
    'has the press': { press_taken: true, malting_alarm: true }, 'has it and has gone': { press_taken: true, malting_alarm: true, part4: true }, 'no part three': { part3: undefined, wg_plan: undefined } };
  const ROOMS = [['whispergrove', 31, 5.5], ['p61_yard', 20, 14.5], ['malting', 1.6, 11.5], ['malting', 14, 8], ['malting', 15, 18], ['malting', 24, 4], ['malting', 25, 16.5], ['malting', 28.2, 15.5]], bad = []; let c = 0;
  for (const k in F0) for (const [m, x, y] of ROOMS) { if (!FULL && k !== 'the kiln end' && ROOMS.findIndex((q) => q[1] === x) !== Object.keys(F0).indexOf(k) % ROOMS.length) continue; c++; const drop = Object.keys(F0[k]).filter((q) => F0[k][q] === undefined); const r = J(`T.fresh(${JSON.stringify(F0[k])}); for (const q of ${JSON.stringify(drop)}) delete G.flags[q]; loadMap('${m}', { x: ${x}, y: ${y}, dir: 0 }); T.shut(); const d = snapshotGame(); delete d.maps[RAID235.map()]; delete d.flags.r235; restoreGame(JSON.parse(JSON.stringify(d))); const at = [G.mapId, G.state]; T.shut(); T.step(0.5); const s0 = RAID235.name();
      T.enter(); T.step(0.5); const s1 = RAID235.name(), who = G.ents.filter((e) => e._r235 && !e.hidden).map((e) => e._r235), n = new Set(who).size; return { at, s0, s1, n, ward: who.filter((q) => q === 'hollow').length }`);
    const done = /has/.test(k) && !/page/.test(k), none = /before|no part/.test(k), want = done ? 'done' : none ? 'none' : 'bolts'; if (r.at[0] !== m || r.s1 !== want || (none && r.n) || (done && (r.ward !== 38 || r.n !== 3)) || (!none && !done && r.n < 5)) bad.push([k, m, x, r]); }
  check(!bad.length, c + ' old saves, every flag in every room: before the plan nobody is there; after it the raid begins; with the press taken it is over, and only the ward is there' + (bad.length ? ': ' + JSON.stringify(bad.slice(0, 3)).slice(0, 500) : ''));
  const r = J(`T.fresh({ bettis_awake: true, bettis_kept_awake: true, r235: 9 }); T.enter(); const seen = new Set(); while (RAID235.S.k !== 'ready' && T.t < 200) { T.step(0.2); for (const e of G.ents) if (e._r235 && !e.hidden) seen.add(e._r235 + ' ' + e.r235.act); } return [[...seen], T.spoke.includes(RAID235.TX.bettis)]`);
  check(r[1] && ['bettis heels', 'sable backing', 'quist door', 'quist step', 'kaelen carry', 'mags axe', 'second laid', 'kaelen under'].every((q) => r[0].includes(q)), 'where Bettis Renn was woken and kept, she is brought through, and he carries her out');
}
w.run('T.fast(false); 0');
// ---- 12. nothing thrown, no dice, and what a step costs
{
  const r = J(`T.fresh({ r235: 6 }); T.enter(); T.step(25); const D = Math.random; let n = 0; const d0 = Math.random; const upd = RAID235.sweeper; for (let i = 0; i < 400; i++) upd(i % 40, i / 3); return 1`);
  const ms = (() => { w.run('T.fresh({ r235: 6 }); T.enter(); T.step(25); 0'); const f = (c) => { const t = process.hrtime.bigint(); w.run(c); return Number(process.hrtime.bigint() - t) / 1e6; }; f('for (let i = 0; i < 300; i++) RAID235.tick(1e-4)'); return f('for (let i = 0; i < 600; i++) RAID235.tick(1e-4)') / 600; })();
  check(r === 1 && ms < 0.35, 'a step with all forty takes ' + ms.toFixed(3) + ' ms');
  const warns = w.warns.filter((q) => /raid235|step failed/.test(q)); check(!warns.length, 'nothing went wrong in all of it' + (warns.length ? ': ' + warns.slice(0, 3).join(' || ') : ''));
}
console.log(`${n - fails} passed, ${fails} failed`);
if (fails) process.exitCode = 1;
