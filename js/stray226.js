'use strict';
// ============================================================
//  stray226 — Phase 226: the Stray in Magazine Four: a blow to each line, and the line that is missing.
//
//  The owner approved it ("approve all", Phase 220, 23): "It is not trying to kill you, it is trying to finish the song. Its blows
//  break off at the missing line. Those are your moments to say the fourth line. Blows still cannot put it down." A Legion-Stray
//  "Operates normally for weeks, then stops mid-patrol and says a name, or a recipe, or a lullaby" (Vol II, l.508). The magazine, the
//  song and the kegs are the game's own (js/rift100.js); the acts and every number here are [PROPOSED].
//
//  Its clock is the round of its song, which js/rift100.js keeps and says aloud. Nothing of this is drawn by chance.
//    line one     "The lamp is low..."           two sweeps, 1.4 s of warning each, wide and near: step back
//    line two     "The hens are shut..."         two chops, 1.4 s, long and narrow: step aside. It checks the blade above the floor
//    line three   "Your father's boots..."       break: a blow begun, and left hanging in the air
//    the gap      4.1 s                          it waits, with its head over. Murmur the fourth line
//    out of its reach when a blow is due, it goes half a step of the old patrol (beat: two paces, and it forgets) toward you
//    by the kegs  it will not swing toward the powder: with powder close behind you, it stands and waits for the next word
//    wrong        the halberd round flat, at once (the eight is js/rift100.js's), and from the top
//    relieved     the fourth line said: all four lines through, one step back from the powder, the halberd grounded
//  It never strikes the floor and never strikes a spark, not even off your guard; a blow of yours never breaks one of its; a parry turns
//  its blow and does not stagger it; it sounds no alarm and lays hold of nobody (js/seize205.js goes by the Legionnaire's own name).
//
//  What it is doing is e.m226 = { k, t, dur, ... }, never saved. Stood down, it is js/rift100.js's own figure of it (a thing, not a foe), shown
//  by the pictures js/drowned225.js keeps for such (m225p). Co-op: the host decides; the lines are told to the guest too, and 's226f' says
//  how far into its relief it is.
//
//  STRAY226.step(e, dt, dist) · show(e) · code(e) · heard(e, n) · wrong(e) · relieve(e) · powder(e, x, y) · S · B · TX · LISTS · DUR · reset()
// ============================================================
const STRAY226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined' || typeof RIFT100 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, also, heading, level, isGuest, say, tellG, SY, sfx, clamp } = K, Q = RIFT100.Q, R = RIFT100.B, RT = RIFT100.TX;
  const B = {
    tell: 1.4, dur: 1.75, hang: 3.1, wrong: 0.9, beat: 1.0, pace: 1.3, paced: 0.62, relief: 7,
    slots: [[0.2, 'sweep'], [2.1, 'sweep'], [4.2, 'chop'], [6.1, 'chop'], [8.3, 'break'], [R.GAP0, 'gap']], grace: 0.35,
    sweep: { reach: 1.95, arc: 1.6, dmg: [12, 18], turns: 1.0 }, chop: { reach: 2.4, wide: 0.42, dmg: [13, 20], turns: 0.9 }, kegs: 1.45,
  };
  const TX = {
    sweep: 'The halberd goes back, a long way back. Step out of its reach.', chop: 'The halberd goes up over its head. Step aside.', under: 'The halberd comes round into you.', down: 'The halberd comes down on you, and stops a hand above the stone.',
    checks: 'The blade stops a hand above the stone.', wide: 'The halberd goes past in front of you.', kegs: 'It looks past you at the kegs, and does not swing.', broke: 'The blow stops half-way, as if it had thought of something.', beat: 'Two paces of the old patrol, and it forgets.',
  };
  const LISTS = ['stand', 'beat', 'sweep', 'chop', 'break', 'gap', 'wrong', 'relieved'];
  const DUR = { stand: 1, beat: B.beat, sweep: B.dur, chop: B.dur, break: B.hang, gap: R.GAP1 - R.GAP0, wrong: B.wrong, relieved: B.relief };
  const S = { told: {}, clock: 0, stage: -1, u: 0, relief: null, st: { sweeps: 0, chops: 0, hits: 0, breaks: 0, beats: 0, held: 0, wrongs: 0, sparks: 0 } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('stray226: ' + k, e); } catch (_) { /* no console */ } } };
  const every = (k, s, fn) => { if (!(S.clock - S.told[k] < s)) { S.told[k] = S.clock; fn(); } };
  const cam = () => Engine.cam, hyp = Math.hypot, PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'stray'), alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const inMag = (x, y) => x >= Q.mag[0] + 0.3 && x < Q.mag[2] + 0.7 && y >= Q.mag[1] + 0.3 && y < Q.mag[3] + 0.7;
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return e.m226; };

  // ---------------------------------------------------------------- the pictures
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k] } : null; } return e.stun > 0 ? null : e.state === 'chase' && e.m226 ? e.m226 : { k: 'stand', t: S.clock % 1, dur: 1 }; };
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); return o ? { mv: o.k, u: clamp(o.t / o.dur, 0, 1) } : null; }
  const code = (e) => { const o = alive(e) ? doing(e) : null; return o ? LISTS.indexOf(o.k) + 1 : 0; };
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- the powder
  const keg = (x, y) => { const c = G.map.get(x, y); return !!c && c.tex === 't_p100_kegs'; };
  // is there powder close behind whoever stands at (x, y), as the Stray sees them?
  function powder(e, x, y) {
    const a = Math.atan2(y - e.y, x - e.x), ux = Math.cos(a), uy = Math.sin(a), n = Math.ceil(B.kegs) + 1;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const cx = (x | 0) + i, cy = (y | 0) + j; if (!keg(cx, cy)) continue; const nx = clamp(x, cx, cx + 1) - x, ny = clamp(y, cy, cy + 1) - y; if (hyp(nx, ny) <= B.kegs - 0.5 && nx * ux + ny * uy >= -0.05) return true; }
    return false;
  }

  // ---------------------------------------------------------------- its blows
  const face = (e, a) => { e.m222f = normAng(a); e.gaze = e.m222f; };
  const off = (e) => { const c = cam(), a = normAng(Math.atan2(c.y - e.y, c.x - e.x) - e.m222f), d = hyp(c.x - e.x, c.y - e.y); return { a: Math.abs(a), d, side: Math.abs(Math.sin(a)) * d, ahead: Math.cos(a) * d }; };
  const HITS = { sweep: (q) => q.d <= B.sweep.reach && q.a <= B.sweep.arc, chop: (q) => q.ahead > 0 && q.ahead <= B.chop.reach && (q.side <= B.chop.wide || q.d < 0.5) };
  function lands(e, k) {
    if (G.dead || !level(e) || !HITS[k](off(e)) || !los(e.x, e.y, cam().x, cam().y)) return false; if (powder(e, cam().x, cam().y)) { S.st.held++; say(TX.kegs, 'good', 2400); return true; }
    if (blow(e, 9, B[k].dmg[0], B[k].dmg[1], { heavy: true, light: true, mute: true }) === 'hit') { S.st.hits++; say(k === 'chop' ? TX.down : TX.under, 'bad', 1900); } return true;   // (light: a parry does not stagger it)
  }
  function swings(e, o) {
    if (o.t < B[o.k].turns) face(e, heading(e));
    if (o.hit || o.t < B.tell) return; o.hit = true; let q = lands(e, o.k); if (!q) { sfx('swing', { twoHanded: true }); every('wide', 8, () => say(o.k === 'chop' ? TX.checks : TX.wide, 'good', 1800)); } also(e, () => lands(e, o.k));
  }
  function paces(e, dt, o) { if (o.t > B.paced) return; const s = B.pace / B.paced * dt, x = e.x, y = e.y; moveWithSlide(e, Math.cos(o.a) * s, Math.sin(o.a) * s, e); if (!inMag(e.x, e.y) || hyp(cam().x - e.x, cam().y - e.y) < 0.9) { e.x = x; e.y = y; } }

  function step(e, dt, dist) {
    if (!kindOf(e)) return false; e.cool = 1; let o = e.m226; if (!Number.isFinite(e.m222f)) face(e, Number.isFinite(e.gaze) ? e.gaze : heading(e));
    if (o) { o.t += dt; if (o.k === 'sweep' || o.k === 'chop') swings(e, o); else if (o.k === 'beat') paces(e, dt, o); if (o.t < o.dur) return true; o = e.m226 = null; }
    const u = RIFT100.state().sClock % R.CYCLE, s = B.slots.find((q) => u >= q[0] && u < q[0] + B.grace); if (!s) { if (u < R.GAP0) face(e, heading(e)); return true; }
    const k = s[1];
    if (k === 'break') { S.st.breaks++; face(e, heading(e)); act(e, 'break', { dur: Math.max(0.5, R.GAP0 - u) }); every('broke', 40, () => say(TX.broke, 'good', 2600)); return true; }
    if (k === 'gap') { act(e, 'gap', { dur: Math.max(0.5, R.GAP1 - u) }); return true; }
    face(e, heading(e)); if (powder(e, cam().x, cam().y)) { if (dist <= B[k].reach + 0.4) { S.st.held++; every('kegs', 12, () => say(TX.kegs, 'good', 3000)); act(e, 'stand', { dur: B.dur }); return true; } }
    if (dist > B[k].reach - 0.1) { S.st.beats++; act(e, 'beat', { a: heading(e) }); every('beat', 30, () => say(TX.beat, '', 2200)); return true; }
    S.st[k + 's']++; act(e, k); every(k, 14, () => say(TX[k], 'warn', 1800)); return true;
  }
  // before its step. At its post it does not wander, and does not look into noises; staggered by something, it loses its place in the line and not its clock
  function before(e) { if (e.investigation) delete e.investigation; if (e.state === 'investigate') e.state = 'idle'; if (e.state === 'idle') { e.wanderT = 1; e.m226 = null; e.m222f = null; } if (e.stun > 0 || e._p12netEnt) e.m226 = null; }
  function wrong(e) { if (!alive(e)) return; S.st.wrongs++; face(e, Math.atan2(cam().y - e.y, cam().x - e.x)); act(e, 'wrong'); sfx('swing', { twoHanded: true }); }

  // ---------------------------------------------------------------- stood down
  const post = () => [Q.stray[0] + 3.2, Q.stray[1] - 3.0], stood = () => G.ents.find((q) => q && q._p100 === 'stood');
  const pose = (g, t) => { g.m225p = { mv: 'relieved', dur: B.relief, T0: (typeof DROWNED225 !== 'undefined' && DROWNED225 ? DROWNED225.clock : 0) - t, then: null }; };
  // where it stood. One step back from the powder, or from you, when all four lines are through
  function relieve(e) {
    const g = stood(); if (!e || !g) return; g.x = e.x; g.y = e.y; g.facing = g.gaze = Math.atan2(cam().y - e.y, cam().x - e.x); let b = null, bd = 9; for (let y = Q.mag[1] - 1; y <= Q.mag[3] + 1; y++) for (let x = Q.mag[0] - 1; x <= Q.mag[2] + 1; x++) if (keg(x, y)) { const d = hyp(x + 0.5 - e.x, y + 0.5 - e.y); if (d < bd) { bd = d; b = [x + 0.5, y + 0.5]; } }
    const from = bd < 2.5 && b ? b : [cam().x, cam().y]; S.relief = { g, t: 0, x: e.x, y: e.y, a: Math.atan2(e.y - from[1], e.x - from[0]) }; pose(g, 0);
  }
  function tick(dt) {
    S.clock += dt; if (G.mapId !== RIFT100.HALLS) { S.relief = null; return; }
    const g = stood(); if (g && !g.hidden && !g.m225p) pose(g, B.relief);   // (come back to: at ease)
    if (isGuest()) return; const r = S.relief;
    if (r) { r.t += dt; const u = clamp((r.t - B.relief * 0.6) / 0.8, 0, 1); if (u > 0 && u < 1 && r.g) { const s = 0.7 / 0.8 * dt, x = r.g.x + Math.cos(r.a) * s, y = r.g.y + Math.sin(r.a) * s; if (!solidAt(x, y, r.g)) { r.g.x = x; r.g.y = y; } } if (r.t >= B.relief) S.relief = null; }
    const R0 = RIFT100.state(), st = R0.sStage, u0 = S.u; S.u = R0.sClock % R.CYCLE; if (st !== S.stage || S.u < u0) { S.stage = st; const ps = PS(); if (st >= 0 && ps && inMag(ps.x, ps.y)) tellG([RT.line1, RT.line2, RT.line3, RT.lineGap, RT.lineAgain][st], st === 3 ? 'warn' : 'voice'); }
  }
  function reset() { S.told = {}; S.stage = -1; S.relief = null; try { for (const e of G.ents) { if (kindOf(e)) { e.m226 = null; e.m222f = null; e._m226g = null; } else if (e && e._p100 === 'stood') { e.m225p = null; const p = post(); e.x = p[0]; e.y = p[1]; } } } catch (err) { /* no world */ } }

  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state === 'play' && dt > 0 && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _lm = loadMap; loadMap = function () { reset(); const r = _lm.apply(this, arguments); reset(); return r; };
    // no spark in a powder magazine, not off your guard either
    try { const f = MOTION10.parry.fire; if (typeof f === 'function') MOTION10.parry.fire = function () { if (G.mapId === RIFT100.HALLS && inMag(cam().x, cam().y)) { S.st.sparks++; return undefined; } return f.apply(this, arguments); }; } catch (e) { /* no sparks to stop */ }
    const sy = SY(); if (sy && sy.extend) sy.extend('s226f', { host: () => (S.relief ? Math.round(S.relief.t * 10) / 10 : 0), guest: (v) => { if (typeof v !== 'number' || !(v > 0) || v > B.relief || G.mapId !== RIFT100.HALLS) return; const g = stood(); if (g && (!g.m225p || Math.abs(DROWNED225.clock - g.m225p.T0 - v) > 1)) pose(g, v); } });
    FIGHTS225.add('stray', { step, code, heard, show, LISTS });
  }
  const api = { step, show, code, heard, wrong, relieve, powder, reset, kindOf, S, B, TX, LISTS, DUR };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.STRAY226 = STRAY226;
