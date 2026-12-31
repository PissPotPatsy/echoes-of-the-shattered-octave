// node tools/dev/blowtrace230.js <root> <out.json>, and then node tools/dev/blowtrace230.js cmp <a.json> <b.json> [how many to show] [pattern] : every way a foe loses health, 2430 seeded scenes, in node (Phase 230).
// Record a tree before a change and after it, and compare: the seam must be the same to the byte unless the player is meant to see it.
const { game } = require('./world230.js'); const fs = require('fs'); const root = process.argv[2];
if (root === 'cmp') { compare(process.argv[3], process.argv[4]); process.exit(0); }
function compare(A0, B0) {
  const a = JSON.parse(fs.readFileSync(A0)), b = JSON.parse(fs.readFileSync(B0)); let n = 0; const by = {}; const show = +process.argv[5] || 5; const pat = process.argv[6] && new RegExp(process.argv[6]);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (pat && !pat.test(k)) continue; if (JSON.stringify(a[k]) === JSON.stringify(b[k])) continue; n++; const g = k.split(' ')[0]; by[g] = (by[g] || 0) + 1; if (n <= show) { const A = [].concat(a[k]), B = [].concat(b[k]); const i = A.findIndex((x, i) => JSON.stringify(x) !== JSON.stringify(B[i])); console.log('DIFF', k, 'step', i, '\n  -', JSON.stringify(A[i]).slice(0, 700), '\n  +', JSON.stringify(B[i] === undefined ? null : B[i]).slice(0, 700)); } }
  console.log(n ? n + ' scenes differ ' + JSON.stringify(by) : 'SAME, to the byte: ' + Object.keys(a).length + ' scenes');
}
const CODE = `(() => {
  const out = {}; GFX.dmgNumbers = GFX.enemyBars = GFX.hitMarker = true;
  const mark = () => ({ m: __msgs.length, n: HUD11.nums.length ? Math.max(0, ...HUD11.nums.map((q) => q.seq || 0)) : 0 });
  const seen = (e) => { e._screen = { x0: 100, x1: 120, y0: 50, y1: 90 }; return e; };
  const row = (e, k) => { const p = G.player; return { hp: +(+e.hp).toFixed(4), dead: !!e.dead, st: e.state, stun: +(+e.stun || 0).toFixed(3), x: +e.x.toFixed(3), y: +e.y.toFixed(3), rc: __rc, p: [+p.hp.toFixed(2), +p.fat.toFixed(2), +p.voice.toFixed(2), +(p.glass || 0).toFixed(2), p.xp, p.kills, +G.noise.toFixed(2)].join(), msgs: __msgs.slice(k.m), nums: HUD11.nums.filter((q) => (q.seq || 0) > k.n).sort((a, b) => a.seq - b.seq).map((q) => q.kind + ':' + q.value) }; };
  const arm = (id) => { const p = G.player; p.armor = {}; ARMS12.st.bashT = ARMS12.st.bashCool = 0; FLOURISH11.hitstop.state.left = 0; STRIKE200.reset(); p.weapons = [id]; p.weapon = 0; p.pellets = p.bolts = 99; p.voice = p.voiceMax = 99; p.glass = 10; p.fat = p.fatMax; G.glassLock = 0; p.xp = 0; p.kills = 0; };
  const wait = (n) => { for (let i = 0; i < n; i++) { __seed(9000 + i); update(1 / 30); } };
  const TYPES = ${JSON.stringify(['hound', 'legionnaire', 'proctor', 'golem', 'quiet', 'slagghast', 'wearer', 'drowned', 'dirge', 'requiem', 'warden', 'hushmoth', 'aegis', 'weaver', 'broodmother', 'captain', 'marine', 'p94_nineteen', 'p100_stray', 'mites', 'horn', 'deacon', 'wearer_coda'])}.filter((t) => ENEMIES[t]);
  const W = ['sword', 'knife', 'hands', 'glass', 'pistol', 'mace', 'maul', 'crossbow', 'axe'];
  const G1 = Object.keys(WEAPONS).filter((k) => /^p114g_|^p85_|^p98_|^p87_/.test(k)), seenG = {}, G2 = Object.keys(WEAPONS).filter((k) => { const g = /^p201_/.test(k) && WEAPONS[k].g; if (!g || seenG[g]) return false; seenG[g] = 1; return true; });
  const swing = (id) => { G.attack.t = 0; ARMS12.st.bashT = 0; G.song.t = 0; attack('slash right'); if (STRIKE200.st.pend) { for (let i = 0; i < 40 && STRIKE200.st.pend; i++) { const ents = G.ents; update(1 / 60); } } };
  const one = (name, f) => { let r; try { r = f(); } catch (e) { r = 'ERR ' + e.stack.split('\\n').slice(0, 3).join('|'); } out[name] = r; };
  STRIKE200.setOn(false);
  // states of the fights: the slack, the gap, the hot ghast
  const setup = { slack: ['p94_nineteen', (e) => { e.m226 = { k: 'slack', t: 0, dur: 99 }; }], gap: ['dirge', (e) => { e.m225 = { k: 'broke', t: 0, dur: 99 }; }], thin: ['quiet', (e) => { __seed(8); update(1 / 60); e.x = 12.5; e.y = 10.55; }], comes: ['wearer', (e) => { update(1 / 60); e.m226 = { k: 'go', t: 0, dur: 99, a: 0 }; e.x = 12.5; e.y = 10.55; }], hot: ['slagghast', (e) => { e.m228h = 1; }], dark: ['slagghast', (e) => { e.m228h = 0; }] };
  for (const s in setup) for (const how of ['sword', 'mate', 'song', 'bash', 'fire', 'fall', 'glass']) one('state ' + s + ' ' + how, () => {
    __seed(12); __stage('clearing', 12.5, 11.5, -Math.PI / 2); arm(how === 'glass' ? 'glass' : 'sword'); G.player.hp = G.player.hpMax = 400; const e = seen(__spawn(setup[s][0], 12.5, 10.55, true)); setup[s][1](e); const rows = [];
    for (let i = 0; i < 3 && !e.dead; i++) { const k = mark(); __seed(200 + i); deal(how, e); rows.push(row(e, k)); } return rows; });
  function deal(how, e) {
    if (how === 'mate') partyHit(e, 8, false); else if (how === 'big') partyHit(e, 26, true);
    else if (how === 'song') executeCustomSong({ name: 'x', effects: ['shatter'], power: 9, noise: 1, freq: 396, cadence: 'third', stun: 0, bleed: 0 });
    else if (how === 'sear') executeCustomSong({ name: 'x', effects: ['sear'], power: 9, noise: 1, freq: 528, cadence: 'fifth', stun: 2.5, bleed: 4 });
    else if (how === 'core') executeCustomSong({ name: 'x', effects: ['stun_core'], power: 9, noise: 1, freq: 741, cadence: 'unison', stun: 0, bleed: 0 });
    else if (how === 'bash') { G.player.inv.push({ id: 'a_buckler', n: 1 }); G.player.armor.shield = 'a_buckler'; ARMS12.st.bashCool = 0; ARMS12.st.bashT = 0; G.attack.t = 0; ARMS12.bash(true); }
    else if (how === 'fire') { const f = KIT12.startFire(e.x, e.y); if (f && f.dealt) KIT12.burn(f, e, 4); KIT12.endAll(); }
    else if (how === 'fall') RIGGING.crush(e.x, e.y, 1.2, 14, 1, 0, 'x', 1);
    else swing(how);
  }
  // the sets, and the ring
  for (const sp of ['ring', 'golem', 'flint']) for (const t of ['hound', 'golem', 'legionnaire', 'dirge']) one('set ' + sp + ' ' + t, () => { __seed(3); __stage('clearing', 12.5, 11.5, -Math.PI / 2); const set = GEAR87.SETS.find((q) => JSON.stringify([q.t, q.f]).includes(sp)) || {}; arm(sp === 'flint' ? 'p85_knife' : 'maul'); const p = G.player; for (const a of set.armor || []) { const id = [].concat(a)[0]; if (ARMOR[id]) { p.armor[ARMOR[id].slot] = id; if (!p.inv.some((q) => q.id === id)) p.inv.push({ id, n: 1 }); } } for (const w of set.weapons || []) if (!p.weapons.includes(w)) p.weapons.push(w); if (sp === 'ring') p.weapon = p.weapons.indexOf('mace'); GEAR87.counts(p); G.player.hp = G.player.hpMax = 400; const e = seen(__spawn(t, 12.5, 10.55, true)), rows = [set.id, GEAR87.special(sp)]; for (let i = 0; i < 3 && !e.dead; i++) { const k = mark(); __seed(500 + i); if (sp === 'ring') damagePlayer(5, 'A thing'); else swing('x'); rows.push(row(e, k)); } return rows; });
  for (const id of Object.keys(WEAPONS).filter((k) => WEAPONS[k].g === 'burn').slice(0, 2)) for (const t of ['hound', 'golem', 'slagghast', 'dirge']) one('burning ' + id + ' ' + t, () => { __seed(4); __stage('clearing', 12.5, 11.5, -Math.PI / 2); arm(id); G.player.hp = G.player.hpMax = 400; const e = seen(__spawn(t, 12.5, 10.55, true)), rows = []; __seed(501); swing(id); for (let i = 0; i < 80 && !e.dead; i++) { const k = mark(); __seed(600 + i); GEAR201.tick(1 / 30); if (i % 10 === 0) rows.push(row(e, k)); } return rows; });
  for (const on of [false, true]) {
    STRIKE200.setOn(on); const T = on ? 'new ' : 'old ';
    for (const id of W.concat(on ? [] : G1, on ? [] : G2)) for (const t of (W.includes(id) ? TYPES : ['hound', 'legionnaire', 'golem', 'quiet', 'wearer', 'p94_nineteen', 'dirge'])) for (const back of [false, true]) one(T + id + ' ' + t + (back ? ' behind' : ''), () => {
      __seed(11); __stage('clearing', 12.5, 11.5, -Math.PI / 2); arm(id); G.player.hp = G.player.hpMax = 400; const e = seen(__spawn(t, 12.5, 10.55, !back)); if (back) { e.gaze = e.facing = -Math.PI / 2; } const rows = [];
      for (let i = 0; i < (back ? 1 : 4); i++) { const k = mark(); __seed(100 + i * 7); if (!e.dead) { e.x = 12.5; e.y = 10.55; e.stun = back ? 0 : 0; } swing(id); rows.push(row(e, k)); if (e.dead) break; }
      return rows; });
  }
  for (const how of ['mate', 'big', 'song', 'sear', 'core', 'bash', 'fire', 'fall']) for (const t of TYPES) for (const st0 of ['chase', 'idle']) one(how + ' ' + t + ' ' + st0, () => {
    __seed(13); __stage('clearing', 12.5, 11.5, -Math.PI / 2); arm('sword'); G.player.hp = G.player.hpMax = 400; const e = seen(__spawn(t, 12.5, 10.55, st0 === 'chase')); const rows = [];
    for (let i = 0; i < 4 && !e.dead; i++) { const k = mark(); __seed(300 + i); deal(how, e); rows.push(row(e, k)); } return rows; });
  // a partner's
  const attrs = Object.assign({}, CLASSES.find((c) => c.id === 'corsair').attrs);
  for (const id of W) for (const t of TYPES) for (const back of [false, true]) one('guest ' + id + ' ' + t + (back ? ' behind' : ''), () => {
    __seed(14); __stage('clearing', 14.5, 13.5, -Math.PI / 2); arm('sword'); G.player.hp = G.player.hpMax = 400; if (PARTNER19.active()) PARTNER19.leave('silent');
    const cls = id === 'glass' ? 'blade' : 'corsair'; const j = PARTNER19.join({ v: 1, token: 'Tok3nAbcd1234XYZ', name: 'Brother', cls, face: 3, level: 4, xp: 10, attrs: Object.assign({}, CLASSES.find((c) => c.id === cls).attrs), weapons: [id], weapon: 0, armor: {}, pellets: 9, bolts: 9, glass: 0 }, { seed: 5 });
    if (!j.ok) return j; const S = PARTNER19.S; S.x = 12.5; S.y = 11.5; S.dir = -Math.PI / 2; S.feet = 0; S.pp.weapons = [id]; S.pp.weapon = 0; S.pp.pellets = S.pp.bolts = 99;
    const e = seen(__spawn(t, 12.5, 10.55, !back)); if (back) e.gaze = e.facing = -Math.PI / 2; const rows = [];
    for (let i = 0; i < (back ? 1 : 3) && !e.dead; i++) { const k = mark(); __seed(400 + i); S.atkT = 0; S.songT = 0; const r = PARTNER19.input({ t: 'attack', label: 'thrust' }); const q = row(e, k); q.r = r; q.feed = PARTNER19.drainFeed().map((f) => f.t || f.text || JSON.stringify(f)); q.th = [e.p19th && JSON.stringify(e.p19th), e.p19t]; rows.push(q); }
    PARTNER19.leave('silent'); return rows; });
  // a long fight, stepped
  for (const on of [false, true]) one('long ' + on, () => { STRIKE200.setOn(on); __seed(5); __stage('clearing', 12.5, 11.5, -Math.PI / 2); arm('sword'); G.player.hp = G.player.hpMax = 400; const es = [__spawn('legionnaire', 12.5, 9, true), __spawn('hound', 14.5, 9.5, true), __spawn('proctor', 10.5, 9.5, true)].map(seen), rows = [];
    for (let i = 0; i < 360; i++) { __seed(7000 + i); G.keys = i % 90 < 30 ? { w: true } : i % 90 < 50 ? { a: true } : {}; const k = mark(); update(1 / 30); if (i % 12 === 0) { Engine.cam.dir = -Math.PI / 2 + Math.sin(i / 30) * 0.4; attack('slash right'); } if (i % 6 === 0) rows.push(es.map((e) => { const r = row(e, k); return r; })); } G.keys = {}; return rows; });
  return JSON.stringify(out);
})()`;
const t = Date.now(), w = game(root, { cls: 0 }); const r = w.run(CODE); fs.writeFileSync(process.argv[3], r);
const o = JSON.parse(r), ks = Object.keys(o); console.log(ks.length, 'scenes', Date.now() - t, 'ms; errors', ks.filter((k) => String(o[k]).startsWith('ERR')).length, ks.filter((k) => String(o[k]).startsWith('ERR')).slice(0, 5).map((k) => k + ' ' + o[k]).join('\n')); console.log('warns', [...new Set(w.warns)].slice(0, 8).join('\n'));
