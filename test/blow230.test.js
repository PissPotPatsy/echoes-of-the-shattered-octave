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
  const r = Q(`const v = { hands: 'a_p114g_vambrace' }; const go = (mine, his) => { const f = __field('sword', 'bosun', { hp: 5000, armor: mine }); __partner('glass', { cls: 'blade', armor: his }); f.hp = f.hpMax = 5000; const n = __theirs(f, [0.1, 0.5]).lost; PARTNER19.leave('silent'); return n; }; return [go({}, {}), go(v, {}), go({}, v)];`);
  assert.equal(r[0], r[1]); assert.ok(r[2] > r[0], JSON.stringify(r));
});
// ---------------------------------------------------------------- a foe that stands open
const OPEN = { hushwarden: ['o221', ['lift', 'spill'], 'fall'], bosun: ['o221', ['recount'], 'rap1'], captain: ['o221', ['spent'], 'press'], pressman: ['o221', ['write', 'pick'], 'windStamp'], outrider: ['o221', ['load'], 'aim'], marine: ['o221', ['lost'], 'whirl'],
  golem: ['m222', ['buckle'], 'wind'], aegis: ['m222', ['buckle'], 'louvres'], p92_lamplighter: ['m223', ['spent'], 'draw'], p95_sant: ['m223', ['bow'], 'raise'], deacon: ['m224', ['stoop'], 'offer'], weaver: ['m226', ['grope'], 'draw'], dirge: ['m225', ['broke'], 'line'], p94_nineteen: ['m226', ['slack'], 'lean'] };
step('every fight says itself when its foe stands open: then no blow of yours or your partner\'s can miss it, and it counts half as much again, or twice where it always did', () => {
  for (const t in OPEN) { const [key, ks, shut] = OPEN[t], twice = t === 'dirge' || t === 'p94_nineteen', wid = t === 'golem' || t === 'aegis' ? 'knife' : 'sword';   // (a knife does not trouble a knee)
    const at = (k) => `const e = __field('${wid}', '${t}', { hp: 5000 }); e.${key} = { k: '${k}', t: 0, dur: 9 };`;
    const no = Q(at(shut) + 'const m = __swing(e, [0.999, 0.5]); return { open: BLOW230.open(e), miss: m.lost, hit: __swing(e, [0, 0.5]).lost };');
    assert.equal(no.open, 0, t + ' ' + shut); assert.equal(no.miss, 0, t); assert.ok(no.hit > 0 || t === 'captain', t + ' ' + JSON.stringify(no));
    for (const k of ks) { const r = Q(at(k) + `const o = BLOW230.open(e), a = __swing(e, [0.999, 0.5]); ` + at(k).replace('const e', 'const f').replace('e.' + key, 'f.' + key) + ` __partner('${wid}'); f.hp = f.hpMax = 5000; delete f.p19s; const b = __theirs(f, [0.999, 0.5]); PARTNER19.leave('silent'); return { o, a, b, plain: 0 };`);
      const plain = Q(`const e = __field('${wid}', '${t}', { hp: 5000 }); return __swing(e, [0, 0.5]).lost;`);
      assert.equal(r.o, twice ? 2 : 1.5, t + ' ' + k); assert.ok(r.a.lost > 0, t + ' ' + k + ' cannot be missed'); assert.equal(r.b.lost, r.a.lost, t + ' his is as yours'); if (t !== 'captain') assert.equal(r.a.lost, Math.round(plain * r.o), t + ' ' + k); assert.equal(r.a.nums[0][0], 'crit', t + ' is seen'); } }
});
step('the Unended Office is open with its back turned and while it waits, and not in the rest of its parts', () => {
  const r = Q(`const e = __field('sword', 'requiem', { hp: 5000 }); return ['wait', 'away', 'left', 'name', 'lower', 'cover'].map((k) => { e.m226 = { k, t: 0, dur: 9 }; return BLOW230.open(e); });`); assert.deepEqual(r, [1.5, 1.5, 0, 0, 0, 0]);
});
step('open or shut, the same dice are thrown', () => { const r = Q(`const e = __field('sword', 'bosun', { hp: 5000 }); const a = __swing(e, [0, 0.5]).rc; e.o221 = { k: 'recount', t: 0, dur: 9 }; return [a, __swing(e, [0, 0.5]).rc];`); assert.equal(r[0], r[1]); });
step('it asks nothing of a foe that is dead, hidden, asleep or not one; and asking says nothing and throws nothing', () => {
  const r = Q(`const out = []; for (const t in ENEMIES) { const e = __field('sword', t); __dice([]); const m = __msgs.length; for (const s of ['chase', 'idle', 'passive']) { e.state = s; out.push([t, s, BLOW230.open(e)]); } e.state = 'chase'; e.dead = true; out.push([t, 'dead', BLOW230.open(e)]); if (__rc || __msgs.length !== m) out.push([t, 'noisy', 1]); } out.push(['null', '', BLOW230.open(null)]); return out.filter((q) => q[2]);`); assert.deepEqual(r, []);
});
// ---------------------------------------------------------------- the weak places
step('a bell that has stopped is struck through the grille; one that has not is struck like anybody', () => {
  const r = Q(`const go = (stun) => { const e = __field('sword', 'legionnaire', { hp: 5000 }); e.stun = stun; return [__swing(e, [0.999, 0.5]), __swing(e, [0, 0.5])]; }; return { up: go(0), down: go(2) };`);
  assert.equal(r.up[0].lost, 0); assert.equal(r.down[0].lost, Math.round(r.up[1].lost * 1.5)); assert.equal(r.down[0].msgs.filter((m) => /through the grille/.test(m)).length, 1); assert.ok(!r.down[1].msgs.some((m) => /grille/.test(m)), 'said once of each');
});
step('something blunt and light in the side of a proctor\'s knee stops him, once in a while; not from before him, not with a blade, not with a maul', () => {
  const r = Q(`const go = (id, face, again) => { const e = __field(id, 'proctor', { hp: 5000 }); e.gaze = face; const a = __swing(e, [0, 0.5]).stun; e.stun = 0; const b = __swing(e, [0, 0.5]).stun; return [a || 0, b || 0]; };
    return { side: go('mace', 0), behind: go('mace', -Math.PI / 2), before: go('mace', Math.PI / 2), blade: go('sword', 0), maul: go('maul', 0) };`);
  assert.deepEqual(r, { side: [1, 0], behind: [1, 0], before: [0, 0], blade: [0, 0], maul: [0, 0] });
});
step('a blow while a proctor has the press out knocks it out of his hand: yours, a companion\'s, a shot; and he does not reach for it again at once', () => {
  const r = Q(`const go = (how) => { const e = __field('sword', 'proctor', { hp: 5000 }); damagePlayer; e.p219d = true; e.s200 = 'wind'; const o = BLOW230.open(e), m = __msgs.length; let lost = 0; if (how === 'mate') partyHit(e, 8, false); else if (how === 'song') hurtEnemy(e, 8, { by: 'host', kind: 'song' }); else lost = __swing(e, [0.999, 0.5]).lost; return [o, PRESS219.drawn(e), e.s200, __msgs.slice(m).filter((t) => /out of his hand/.test(t)).length, e.p219off > G.time]; }; return { sword: go('sword'), mate: go('mate'), song: go('song') };`);
  assert.deepEqual(r.sword, [1.5, false, null, 1, true]); assert.deepEqual(r.mate, [1.5, false, null, 1, true]); assert.deepEqual(r.song.slice(0, 3), [1.5, true, 'wind'], 'a Song is no blow');
});
// ---------------------------------------------------------------- what is paid for does what it says
const hit = (id, type, before, dice) => `(() => { const e = __field('${id}', '${type}', { hp: 5000 }); ${before || ''}; return __swing(e, ${JSON.stringify(dice || [0, 0.5])}); })()`;
step('Bell-Breaker: a quarter more against Legionnaires, Wardens, Golems and the armoured, and against nobody else', () => {
  for (const [t, more] of [['legionnaire', 1], ['golem', 1], ['warden', 1], ['bosun', 1], ['hound', 0], ['drowned', 0], ['marine', 0]]) { const r = Q(`return [${hit('axe', t)}, ${hit('axe', t, 'G.player.perks.bellbreaker = true')}];`); const a = r[0].lost, b = r[1].lost; assert.equal(b, more ? a + Math.max(1, Math.round(a * 0.25)) : a, t + ' ' + a + ' ' + b); assert.deepEqual(r[1].nums.map((q) => q[1]), [b]); }
});
step('Keeper of the Narrow: at rest you are never too still, and the unwriting takes twice as long', () => {
  const r = Q(`const go = (on, noise) => { __field('sword', 'hound').dead = true; G.player.perks = on ? { silentstep: true } : {}; G.noise = 2; for (let i = 0; i < 120; i++) updateNarrow(1 / 30, false, false); const rest = G.noise; const was = G.map.siphoned; G.map.siphoned = true; G.stillT = 0; for (let i = 0; i < 60; i++) { G.noise = 0; updateNarrow(1 / 60, false, false); G.noise = 0; } G.map.siphoned = was; const t = G.stillT; G.stillT = 0; return [+rest.toFixed(2), +t.toFixed(2)]; }; return [go(false), go(true)];`);
  assert.equal(r[0][0], 1); assert.equal(r[1][0], 2); assert.ok(Math.abs(r[1][1] / r[0][1] - 0.5) < 0.05, JSON.stringify(r));
});
step('Cantor\'s Lung: the voice comes back twice as fast', () => { const r = Q(`const go = (k) => { __field('sword', 'hound').dead = true; const p = G.player; p.perks = k ? { resonant_lung: true } : {}; p.voice = 10; __seed(3); for (let i = 0; i < 300; i++) update(1 / 60); return p.voice - 10; }; return [go(0), go(1)];`); assert.ok(r[0] > 0.3 && Math.abs(r[1] / r[0] - 2) < 0.02, JSON.stringify(r)); });
step('Heartglass Temper: a glass kill heals 8 and brings the tideline down 2; without it, 4 and up 3', () => {
  const r = Q(`const go = (k) => { const e = __field('glass', 'hound'); const p = G.player; p.perks = k ? { glass_drinker: true } : {}; p.hp = 100; p.glass = 50; e.hp = 1; const m = __msgs.length; __swing(e); return [p.hp - 100, +(p.glass - 50).toFixed(1), __msgs.slice(m).filter((t) => /tideline/.test(t))]; }; return [go(0), go(1)];`);
  assert.deepEqual(r[0].slice(0, 2), [4, 3.4]); assert.deepEqual(r[1].slice(0, 2), [8, -1.6]); assert.ok(/climbs/.test(r[0][2][0]) && !/climbs/.test(r[1][2][0]), JSON.stringify(r));
});
step('hounds never turn a Glass-Hand to the end: the glass stops at 99', () => {
  const r = Q(`const p0 = G.dead; let dead = 0; for (let i = 0; i < 40; i++) { const e = __field('glass', 'hound'); G.player.glass = 60 + i; e.hp = 1; __swing(e); if (G.dead) dead++; G.dead = false; } const e = __field('glass', 'golem', { hp: 5000 }); G.player.glass = 99; for (let i = 0; i < 5; i++) __swing(e); return [dead, G.player.glass];`); assert.deepEqual(r, [0, 99]);
});
step('Grafter\'s Anatomy: a tonic mends half as much again, as a bandage does, and nothing is promised of bleeding', () => {
  const r = Q(`const go = (k) => { __field('sword', 'hound'); const p = G.player; p.perks = k ? { surgeon: true } : {}; p.hp = 10; G.give('tonic', 1); useItem(p.inv.find((s) => s.id === 'tonic')); return p.hp - 10; }; return [go(0), go(1), PERK_LIST.find((q) => q.id === 'surgeon').desc];`); assert.equal(r[1], Math.round(r[0] * 1.5)); assert.ok(!/ritical|leeding/.test(r[2]), r[2]);
});
// (sung away from where the hounds of the tests above burst: nothing carries there, js/narrow28.js)
step('Pitch-Perfect: a Song costs a fifth less Voice, and can be sung on that', () => {
  const r = Q(`const go = (k, v) => { __field('sword', 'hound').dead = true; const p = G.player; p.advantages = k ? { pitch: true } : {}; p.songs = ['tending']; p.voice = v; G.song.t = 0; Engine.cam.x = 6.5; Engine.cam.y = 16.5; castSong('tending'); return +(v - p.voice).toFixed(3); }; const c = SONGS.tending.cost; return [c, go(0, 50), go(1, 50), go(0, c * 0.85), go(1, c * 0.85), go(1, c * 0.7)];`);
  const c = r[0]; assert.deepEqual(r.slice(1), [c, +(c * 0.8).toFixed(3), 0, +(c * 0.8).toFixed(3), 0]);
});
step('Hedge-Step: a quarter less noise on the move, and never so little that the Hush leans in', () => {
  const r = Q(`const go = (k, run, feet) => { __field('sword', 'hound', { armor: feet ? { feet } : {} }).dead = true; G.player.advantages = k ? { hedgestep: true } : {}; G.noise = 0; for (let i = 0; i < 300; i++) updateNarrow(1 / 30, true, run); return +G.noise.toFixed(3); }; return [go(0, false), go(1, false), go(0, true), go(1, true), go(1, false, 'a_softboots')];`);
  assert.ok(Math.abs(r[1] - r[0] * 0.75) < 0.01, JSON.stringify(r)); assert.ok(Math.abs(r[3] - r[2] * 0.75) < 0.01, JSON.stringify(r)); assert.ok(r[4] >= 1.5, JSON.stringify(r));
});
step('the three settings of light-glass, in small numbers', () => {
  const r = Q(`const go = (id, t, n) => { const e = __field('sword', t, { hp: 5000 }), p = G.player; if (id) p.weapEnch = { sword: { id } }; else p.weapEnch = {}; p.hp = 100; const L = [], S = []; for (let i = 0; i < (n || 1); i++) { e.stun = 0; if (e.o221) e.o221 = null; const h = p.hp; const q = __swing(e); L.push(q.lost); S.push([q.stun || 0, p.hp - h]); } return { L, S, lit: GEAR114D.poleLit() }; };
    return { bare: go(null, 'hound'), mend: go('mending', 'hound', 2), mendMan: go('mending', 'legionnaire'), man: go(null, 'legionnaire'), sun: go('sun', 'hound'), un: go('unname', 'legionnaire', 8), unHound: go('unname', 'hound') };`);
  assert.equal(r.mend.L[0], r.bare.L[0] + 2); assert.deepEqual(r.mend.S.map((q) => q[1]), [1, 0], 'one health, once a second at most'); assert.equal(r.mendMan.L[0], r.man.L[0]);
  assert.equal(r.sun.L[0], r.bare.L[0] + 2); assert.ok(r.sun.lit && !r.bare.lit); assert.equal(r.un.L[0], r.man.L[0] + 2); assert.deepEqual(r.un.S.map((q) => q[0]), [0, 0, 0, 1, 0, 0, 0, 1], 'every fourth'); assert.equal(r.unHound.L[0], r.bare.L[0]);
});
step('an edge: a whetstone, or Jabez, makes a blade strike one harder for a day; a mace has none; and nothing speaks of condition', () => {
  const r = Q(`const go = (id, f) => { const e = __field(id, 'hound', { hp: 5000 }); G.player.edge = null; const n = f ? f() : 0; return [__swing(e).lost, n]; }; G.player.inv = [];
    const stone = () => { G.give('whetstone', 1); useItem(G.player.inv.find((s) => s.id === 'whetstone')); return G.count('whetstone'); };
    const out = { bare: go('sword'), stone: go('sword', stone), mace: go('mace'), maceStone: go('mace', stone) }; G.player.inv = []; const e = __field('sword', 'hound', { hp: 5000 }); stone(); G.day += 1; G.tod += 0.01; out.late = __swing(e).lost; G.day -= 1; G.tod -= 0.01; out.desc = [ITEMS.whetstone.desc, KESTREL16 ? 1 : 0].join(); return out;`);
  assert.equal(r.stone[0], r.bare[0] + 1); assert.equal(r.stone[1], 0); assert.equal(r.maceStone[0], r.mace[0]); assert.equal(r.maceStone[1], 1, 'and the stone is kept'); assert.equal(r.late, r.bare[0]); assert.ok(!/condition/i.test(r.desc), r.desc);
});
step('what a new character takes on himself is true: a glass arm locks three seconds longer, and running is louder; an old one is not made weaker', () => {
  const r = Q(`const go = (mark) => { __field('glass', 'hound').dead = true; const p = G.player; p.disadvantages = { glass_sens: true, heavy_foot: true }; if (mark) p.new230 = 1; else delete p.new230; G.glassLock = 0; __seed(2); update(1 / 60); G.glassLock = 8; update(1 / 60); const lock = G.glassLock; for (let i = 0; i < 5; i++) update(1 / 60); const lock2 = G.glassLock; G.glassLock = 0; G.noise = 0; for (let i = 0; i < 300; i++) updateNarrow(1 / 30, true, true); return [+lock.toFixed(1), +(lock - lock2).toFixed(2), +G.noise.toFixed(2)]; }; const a = go(false), b = go(true); delete G.player.new230; return [a, b];`);
  assert.equal(r[0][0], 8); assert.equal(r[1][0], 11); assert.equal(r[1][1], 0.08, 'once'); assert.ok(Math.abs(r[1][2] - r[0][2] - 0.8) < 0.01, JSON.stringify(r));
  const n = Q(`CREATE.adv = {}; CREATE.dis = { heavy_foot: true }; const p = newPlayer(); CREATE.dis = {}; return [p.new230, p.paid230, CLASS_ADVANTAGES.some((a) => a.id === 'smith')];`); assert.deepEqual(n, [1, 1, false]);
});
step('an old save: the points come back once, and it is said once, plainly', () => {
  const old = JSON.stringify(require('./fixtures/save-before-230.json'));
  const r = Q(`const d = ${old}; const say = () => __msgs.filter((t) => /perk point/.test(t)); __msgs.length = 0; restoreGame(JSON.parse(JSON.stringify(d))); const p = G.player, a = { pts: p.perkPoints, smith: !!p.advantages.smith, step: !!p.advantages.hedgestep, surgeon: !!p.perks.surgeon, cond: 'weapCond' in p, ench: p.weapEnch.sword && p.weapEnch.sword.id, said: say(), stones: G.count('whetstone'), neu: p.new230 };
    const again = snapshotGame(); __msgs.length = 0; restoreGame(again); const b = [G.player.perkPoints, say().length]; restoreGame(snapshotGame()); const c = G.player.perkPoints; __msgs.length = 0; restoreGame(JSON.parse(JSON.stringify(d))); const e = [G.player.perkPoints, say().length]; return { a, b, c, e };`);
  assert.equal(r.a.pts, 3, 'one for the smith, one for the bleeding'); assert.deepEqual([r.a.smith, r.a.step, r.a.surgeon, r.a.cond, r.a.ench, r.a.stones], [false, true, true, false, 'mending', 2]); assert.equal(r.a.said.length, 1); assert.ok(r.a.neu == null); console.log('     ' + r.a.said[0]);
  assert.deepEqual(r.b, [3, 0]); assert.equal(r.c, 3); assert.deepEqual(r.e, [3, 1], 'the old file itself is still the old file');
});
step('an old save with nothing to give back is told nothing, and a save cannot put its own words in the forge', () => {
  const old = JSON.stringify(require('./fixtures/save-before-230.json'));
  const r = Q(`const d = ${old}; d.player.advantages = {}; d.player.perks = {}; d.player.weapEnch = { sword: { id: 'sun', name: '<img src=x>' }, axe: { id: 'nonsense' } }; d.player.edge = { w: '<b>', until: 1e12 }; __msgs.length = 0; restoreGame(d); return [G.player.perkPoints, __msgs.filter((t) => /perk point/.test(t)).length, G.player.weapEnch.sword.name, 'axe' in G.player.weapEnch, G.player.edge || null];`);
  assert.deepEqual(r, [1, 0, '528 Hz · Sun-Glass Edge', false, null]);
});
step('your co-op partner brings what he has paid for, and a card cannot claim what he could not have', () => {
  const r = Q(`const p = __field('sword', 'golem', { hp: 5000 }) && G.player; p.perks = { bellbreaker: true, parry: true }; p.advantages = { backstabber: true }; p.weapEnch = { sword: ENCHANTMENTS[1] }; p.weapons = ['sword']; p.edge = null; PAID230.hone(p, 'sword'); p.level = 4; const c = PARTNER19.guest.card(); const card = JSON.parse(JSON.stringify(c));
    const swing = (card) => { const e = __field('sword', 'bosun', { hp: 5000 }); if (PARTNER19.active()) PARTNER19.leave('silent'); const j = PARTNER19.join(card, { seed: 5 }); if (!j.ok) return j; const S = PARTNER19.S; S.x = 12.5; S.y = 11.5; S.dir = -Math.PI / 2; S.feet = 0; Engine.cam.x = 15.5; Engine.cam.y = 14.5; e.hp = e.hpMax = 5000; delete e.p19s; const n = __theirs(e, [0, 0.5]).lost, q = { perks: Object.keys(S.pp.perks), adv: Object.keys(S.pp.advantages), ench: Object.keys(S.pp.weapEnch) }; PARTNER19.leave('silent'); return [n, q]; };
    const plain = Object.assign({}, card, { paid: undefined }), lies = Object.assign({}, card, { level: 1, paid: { k: ['bellbreaker', 'parry', 'surgeon', 'resonant_lung', 'nonsense', '__proto__'], a: ['pitch', 'hedgestep', 'backstabber', 'smith'], s: { sword: 'nonsense', maul: 'sun' }, e: ['maul', 1e9] } });
    return { mine: swing(card), plain: swing(plain), lies: swing(lies), junk: swing(Object.assign({}, card, { paid: 'x' }))[0] };`);
  assert.deepEqual(r.mine[1], { perks: ['bellbreaker', 'parry'], adv: ['backstabber'], ench: ['sword'] }); const n = r.plain[0]; assert.equal(r.mine[0], n + Math.max(1, Math.round(n * 0.25)) + 2 + 1, JSON.stringify(r)); assert.deepEqual(r.lies[1], { perks: ['bellbreaker', 'parry'], adv: ['pitch', 'hedgestep'], ench: [] }); assert.equal(r.junk, n);
});
// ---------------------------------------------------------------- how heavy a foe is, is its own
step('a keeper is as heavy as its own health and size, not as the beast it was made from; and scaling for two changes nobody', () => {
  const r = Q(`const go = (hpMax, scale) => { const e = __field('sword', 'hound'); STRIKE200.setOn(true); if (hpMax) { e.hpMax = e.hp = hpMax; e.scale = scale; } return [STRIKE200.heftOf(e), STRIKE200.windOf(e), ARMS12.classify(e)]; }; const plain = go(), hiss = go(120, 1.8), e = __field('sword', 'legionnaire'), a = STRIKE200.heftOf(e); __partner('sword'); const p19 = [e.hpMax, STRIKE200.heftOf(e)]; PARTNER19.leave('silent'); const def = __field('sword', 'hound'); def.def = Object.assign({}, def.def, { hp: 60 }); return { plain, hiss, a, p19, golem: STRIKE200.heftOf(__field('sword', 'golem')), modded: ARMS12.classify(Object.assign(def, { hpMax: 60 })) };`);
  const W = Q('return STRIKE200.B.WIND;'); assert.deepEqual(r.plain, [0.6, W.light / 30, 'light']); assert.deepEqual(r.hiss, [2.4, W.heavy / 30, 'heavy']); assert.equal(r.p19[1], r.a); assert.ok(r.p19[0] > 34); assert.equal(r.golem, 2.4); assert.equal(r.modded, 'heavy');
});
//NEXT
console.log(passed + ' passed, ' + failed + ' failed' + (w.warns.length ? '; warnings: ' + [...new Set(w.warns)].slice(0, 5).join(' / ') : '')); process.exitCode = failed || w.warns.length ? 1 : 0;
