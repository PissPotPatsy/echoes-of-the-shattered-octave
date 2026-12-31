// Phase 230 B: the blow, in the whole game. No browser and no lock (tools/dev/world230.js runs it in node):   node test/blow230.test.js
'use strict';
const path = require('path'), assert = require('node:assert/strict');
const { game } = require('../tools/dev/world230.js');
const ROOT = process.env.BLOW_ROOT || path.join(__dirname, '..');
let passed = 0, failed = 0; const step = (name, fn) => { try { fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n   ' + String(e.message).split('\n').slice(0, 12).join('\n   ')); } };
const HELP = `
  var __arm = (id, o) => { const p = G.player; p.armor = Object.assign({}, (o || {}).armor); p.weapons = [id]; p.weapon = 0; p.pellets = p.bolts = 99; p.voice = p.voiceMax = 99; p.glass = 10; p.fat = p.fatMax = 200; p.hp = p.hpMax = 400; p.perks = {}; p.advantages = {}; p.disadvantages = {}; p.weaponMods = {}; G.glassLock = 0; G.rootWard = 0; p.xp = 0; ARMS12.st.bashT = ARMS12.st.bashCool = 0; FLOURISH11.hitstop.state.left = 0; STRIKE200.setOn(false); GFX.dmgNumbers = GFX.enemyBars = true; };
  var __field = (id, type, o) => { o = o || {}; __seed(o.seed || 1); __stage('clearing', 12.5, 11.5, -Math.PI / 2); __arm(id, o); const e = __spawn(type, 12.5, 12.5 - 1.95, o.state !== 'idle'); e._screen = { x0: 100, x1: 120, y0: 50, y1: 90 }; if (o.state === 'idle') e.gaze = e.facing = o.back ? -Math.PI / 2 : Math.PI / 2; if (o.hp) e.hp = e.hpMax = o.hp; return e; };
  // one swing, with the dice as they are given: [to hit, for harm, then 0.5]
  var __dice = (L) => { let i = 0; __rc = 0; Math.random = () => { __rc++; return i < L.length ? L[i++] : 0.5; }; };
  var __swing = (e, dice) => { G.attack.t = 0; G.song.t = 0; const h = e.hp, m = __msgs.length, n = Math.max(0, ...HUD11.nums.map((q) => q.seq || 0)); __dice(dice || [0, 0.5]); attack('slash right'); return { lost: h - e.hp, msgs: __msgs.slice(m), nums: HUD11.nums.filter((q) => (q.seq || 0) > n).map((q) => [q.kind, q.value]), rc: __rc, stun: e.stun, state: e.state, dead: !!e.dead }; };
  var __partner = (id, o) => { if (PARTNER19.active()) PARTNER19.leave('silent'); const cls = (o || {}).cls || 'corsair'; PARTNER19.join({ v: 1, token: 'Tok3nAbcd1234XYZ', name: 'Brother', cls, face: 3, level: 4, xp: 10, attrs: Object.assign({}, CLASSES.find((c) => c.id === cls).attrs), weapons: ['sword'], weapon: 0, armor: {}, pellets: 9, bolts: 9, glass: 0 }, { seed: 5 }); const S = PARTNER19.S; S.x = 12.5; S.y = 11.5; S.dir = -Math.PI / 2; S.feet = 0; S.pp.weapons = [id]; S.pp.weapon = 0; S.pp.pellets = S.pp.bolts = 99; Object.assign(S.pp.armor, (o || {}).armor); Object.assign(S.pp.attrs, G.player.attrs); Engine.cam.x = 15.5; Engine.cam.y = 14.5; PARTNER19.drainFeed(); return S; };
  var __theirs = (e, dice) => { const S = PARTNER19.S, h = e.hp; S.atkT = S.songT = 0; let i = 0; const L = dice || [0, 0.5]; S.rng = () => (i < L.length ? L[i++] : 0.5); PARTNER19.input({ t: 'attack', label: 'thrust' }); return { lost: h - e.hp, feed: PARTNER19.drainFeed().map((f) => f.t || f.text || String(f)), stun: e.stun, dead: !!e.dead }; };
  0`;
const w = game(ROOT, { cls: 0 }); w.run(HELP);
const Q = (code) => JSON.parse(w.run('JSON.stringify((() => {' + code + '})())'));

// ---------------------------------------------------------------- a blow never lies
step('what a piece adds is in the message and in the number over the head, and is what the foe lost', () => {
  for (const [id, type, more] of [['p114g_tile', 'hound', 1.6], ['p114g_driver', 'golem', 4 / 3], ['p114g_jar', 'hound', 1.5]]) {
    const r = Q(`const e = __field('${id}', '${type}', { hp: 500 }); return __swing(e);`);
    assert.ok(r.lost > 0, id); assert.deepEqual(r.nums.map((n) => n[1]), [r.lost], id + ' ' + JSON.stringify(r)); assert.ok(r.msgs.some((m) => m.endsWith(' for ' + r.lost + '.')), id + ' ' + JSON.stringify(r.msgs)); void more;
  }
});
step('the brass mouth, the ring of plate and a burn show what they take too', () => {
  const r = Q(`const e = __field('p114g_bell', 'hound', { hp: 500 }); return __swing(e);`); assert.deepEqual(r.nums, [['hit', r.lost]], JSON.stringify(r));
});
step('the Dirge open and the Nineteen spent: twice for a blow, a shield and a companion alike, and the number says so', () => {
  for (const [type, set] of [['dirge', "e.m225 = { k: 'broke', t: 0, dur: 99 }"], ['p94_nineteen', "e.m226 = { k: 'slack', t: 0, dur: 99 }"]]) {
    const plain = Q(`const e = __field('sword', '${type}', { hp: 500 }); return __swing(e);`), open = Q(`const e = __field('sword', '${type}', { hp: 500 }); ${set}; return __swing(e);`);
    assert.equal(open.lost, plain.lost * 2, type); assert.deepEqual(open.nums, [['crit', open.lost]]); assert.ok(open.msgs.some((m) => m.endsWith(' for ' + open.lost + '.')));
    const mate = Q(`const e = __field('sword', '${type}', { hp: 500 }); const a = partyHit(e, 10, false), h = e.hp; ${set}; const b = partyHit(e, 10, false); return [a, b, 500 - e.hp];`); assert.equal(mate[1], mate[0] * 2, type); assert.equal(mate[2], mate[0] * 3);
    const song = Q(`const e = __field('sword', '${type}', { hp: 500 }); ${set}; return hurtEnemy(e, 10, { by: 'host', kind: 'song' });`); assert.equal(song, 10, 'an opening is for blows, not for Songs');
  }
});
step('nobody halves health any more: whoever reads it inside a blow reads the truth', () => {
  const r = Q(`const out = []; for (const [t, set] of [['dirge', (e) => { e.m225 = { k: 'broke', t: 0, dur: 99 }; }], ['p94_nineteen', (e) => { e.m226 = { k: 'slack', t: 0, dur: 99 }; }], ['wearer', (e) => { e.m226L = { 'w:sword': 2 }; }]]) { const e = __field('sword', t, { hp: 480 }); set(e); let saw = null; BLOW230.listen((b) => { if (b.e === e && saw == null) saw = b.hp0; }); __swing(e); out.push(saw); } return out;`);
  assert.deepEqual(r, [480, 480, 480]);
});
step('a slag-ghast red-hot loses half to anything, and only a hand near him is burnt', () => {
  const r = Q(`const f = (hot, how) => { const e = __field('knife', 'slagghast', { hp: 500 }); e.m228h = hot; const p = G.player.hp, n = hurtEnemy(e, 10, how); return [n, p - G.player.hp]; };
    return { dark: f(0, { by: 'mate', kind: 'swing' }), mate: f(1, { by: 'mate', kind: 'swing' }), fall: f(1, { by: 'world', kind: 'fall' }), shot: f(1, { by: 'host', kind: 'shot' }), hand: f(1, { by: 'host', kind: 'swing' }) };`);
  assert.deepEqual(r, { dark: [10, 0], mate: [5, 0], fall: [5, 0], shot: [5, 0], hand: [5, 1] });
});
step('the Wearer has learned a sword: six parts, then three, in whole numbers; a companion and a Song are learned too', () => {
  const r = Q(`const e = __field('sword', 'wearer', { hp: 500 }), out = []; for (let i = 0; i < 4; i++) { e.m226 = null; out.push(__swing(e, [0, 0.99]).lost); } const f = __field('sword', 'wearer', { hp: 500 }); const m = []; for (let i = 0; i < 3; i++) m.push(partyHit(f, 20, true)); return [out, m, f.hp];`);
  assert.ok(r[0][0] > r[0][1] && r[0][1] > r[0][2] && r[0].every(Number.isInteger), JSON.stringify(r)); assert.deepEqual(r[1], [20, 12, 6]); assert.equal(r[2], 462);
});
// ---------------------------------------------------------------- one rule for both players
step('with the same arms, the same hands and the same dice, your partner\'s blow is yours: every weapon, every kind of foe, from before and behind', () => {
  const r = Q(`const bad = []; let n = 0; const W = ['sword', 'knife', 'hands', 'glass', 'pistol', 'mace', 'maul', 'crossbow', 'axe', 'p114g_tile', 'p114g_driver', 'p201_crownmaul', 'p201_cutter'].filter((k) => WEAPONS[k]);
    for (const id of W) for (const t of ['hound', 'legionnaire', 'golem', 'quiet', 'p94_nineteen', 'drowned']) for (const back of [false, true]) { const o = { hp: 5000, state: back ? 'idle' : 'chase', back };
      const e = __field(id, t, o), a = __swing(e, [0.1, 0.7]); const f = __field(id, t, o); __partner(id); f.hp = f.hpMax = 5000; delete f.p19s; const b = __theirs(f, [0.1, 0.7]); PARTNER19.leave('silent'); n++; if (a.lost !== b.lost || !(a.lost > 0 || (id === 'pistol' && t === 'quiet')) || (a.stun || 0) !== (b.stun || 0)) bad.push([id, t, back, a.lost, b.lost, a.stun, b.stun]); } return { n, bad };`);
  assert.deepEqual(r.bad, []); assert.ok(r.n >= 140, 'pairs: ' + r.n);
});
step('what he wears counts for him, and what you wear does not', () => {
  const r = Q(`const v = { hands: 'a_p114g_vambrace' }; const go = (mine, his) => { const f = __field('sword', 'golem', { hp: 5000, armor: mine }); __partner('glass', { cls: 'blade', armor: his }); f.hp = f.hpMax = 5000; const n = __theirs(f, [0.1, 0.5]).lost; PARTNER19.leave('silent'); return n; }; return [go({}, {}), go(v, {}), go({}, v)];`);
  assert.equal(r[0], r[1]); assert.ok(r[2] > r[0], JSON.stringify(r));
});
//NEXT
console.log(passed + ' passed, ' + failed + ' failed' + (w.warns.length ? '; warnings: ' + [...new Set(w.warns)].slice(0, 5).join(' / ') : '')); process.exitCode = failed || w.warns.length ? 1 : 0;
