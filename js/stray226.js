'use strict';
// ============================================================
//  stray226 — Phase 226: the Stray in Magazine Four: its beat, its about-turn, and the line that is missing.
//
//  The owner approved it ("approve all", Phase 220, 23): "It is not trying to kill you, it is trying to finish the song. Its blows
//  break off at the missing line. Those are your moments to say the fourth line. Blows still cannot put it down." Then, 29 Dec 2026,
//  of the four pairs of near-alike moves: "change them now" (Phase 228). Its two sweeps and two chops were Aurel Sant's low and high.
//  A Legion-Stray "Operates normally for weeks, then stops mid-patrol and says a name, or a recipe, or a lullaby" (Vol II, l.508); and
//  "Six years it has walked the same nine paces. Nine days ago it stopped in the middle of them" (js/rift100.js). So it walks them, and
//  the song is what it says on them. What is new is the answer: fall in. The acts and every number here are [PROPOSED].
//
//  Its clock is the round of its song, which js/rift100.js keeps and says aloud. Nothing of this is drawn by chance.
//    line one     "The lamp is low..."           beat: its nine paces, to the other end of them. The shaft comes down level before it in
//                                                the first two (1.4 s), and whoever is in front of it then is walked down and put back
//    line two     "The hens are shut..."         about: it turns about, twice. The halberd goes down on its right shoulder and out behind it
//                                                (1.4 s), and comes round by the right: whoever is behind it, on its right or before it is
//                                                struck. And it goes about as the outer man of two does, round the place at its left
//    fall in      at its left shoulder, level with it, neither touches you: it takes you for whoever used to walk there, and wheels round
//                 you. That place does not move while it turns, so a slow player need only stand in it
//    line three   "Your father's boots..."       break: it stops in the middle of a pace, one foot not yet down
//    the gap      4.1 s                          it waits, with its head over. Murmur the fourth line
//    by the kegs  it does not turn, and does not push: it marks time (mark). With powder close behind you, too
//    wrong        the halberd round flat, at once (the eight is js/rift100.js's), and from the top
//    relieved     the fourth line said: all four lines through, one step back from the powder, the halberd grounded
//  It never strikes the floor and never strikes a spark, not even off your guard; a blow of yours never breaks one of its; a parry turns
//  its blow and does not stagger it; it sounds no alarm and lays hold of nobody (js/seize205.js goes by the Legionnaire's own name).
//
//  What it is doing is e.m226 = { k, t, dur, ... }, never saved. Stood down, it is js/rift100.js's own figure of it (a thing, not a foe), shown
//  by the pictures js/drowned225.js keeps for such (m225p). Co-op: the host decides; the lines are told to the guest too, and 's226f' says
//  how far into its relief it is.
//
//  STRAY226.step(e, dt, dist) · show(e) · code(e) · heard(e, n) · wrong(e) · relieve(e) · powder(e, x, y) · inRoom(e, x, y) · place(e) · S · B · TX · LISTS · DUR · reset()
// ============================================================
const STRAY226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined' || typeof RIFT100 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, also, heading, level, isGuest, say, tellG, SY, sfx, clamp, groundRing } = K, Q = RIFT100.Q, R = RIFT100.B, RT = RIFT100.TX;
  const B = {
    tell: 1.4, word: 0.5, dur: 1.88, wrong: 0.9, relief: 7, grace: 0.35,
    ends: [-2.2, 2.2], line: 4.1, late: 3.2, pace: [0.55, 1.15], again: 1.5, back: 1.1,      // its nine paces: so far to either side of its post, there by the end of the line; how soon the shaft takes you again, and how far it puts you
    slots: [[0.2, 'beat'], [4.2, 'about'], [6.1, 'again'], [8.35, 'break'], [R.GAP0, 'gap']],
    down: { ahead: [0.2, 1.3], wide: 0.75, dmg: [12, 18] }, round: { reach: 2.3, from: -0.72, past: 0.74, dmg: [13, 20] },
    room: { ahead: [-0.65, 0.65], left: [0.35, 1.5], r: [0.78, 1.05], first: 0.6, mark: 0.9, ring: 0.36 }, wheel: 1.3, kegs: 1.45, near: 0.75,   // how close to it, on its left, you are let be; how wide it wheels round you; how long it takes to go about; how near powder it will not turn
  };
  const TX = {
    beat: 'It walks its beat, with the shaft level before it. It will not go round you. There is room at its left shoulder.', down: 'The shaft takes you in the chest and puts you back.', about: 'The halberd goes down on its right shoulder and out behind it. It is going to turn about.', under: 'The halberd comes round from behind it and into you.',
    room: 'It makes room for you on its left, and says nothing about it.', kegs: 'It looks past you at the kegs, and stops where it is.', mark: 'It is too near the kegs to turn. It marks time.', broke: 'It stops with one foot in the air, as if it had thought of something.',
  };
  const LISTS = ['stand', 'beat', 'about', 'mark', 'break', 'gap', 'wrong', 'relieved', 'again'];   // (again: the second turn, begun with the halberd down already)
  const DUR = { stand: 1, beat: 4, about: 1.9, again: 2.25, mark: B.dur, break: R.GAP0 - 8.35, gap: R.GAP1 - R.GAP0, wrong: B.wrong, relieved: B.relief };
  const S = { told: {}, clock: 0, stage: -1, u: 0, relief: null, st: { beats: 0, downs: 0, abouts: 0, rounds: 0, hits: 0, breaks: 0, marks: 0, held: 0, wrongs: 0, sparks: 0 } };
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

  // ---------------------------------------------------------------- its beat
  const face = (e, a) => { e.m222f = normAng(a); e.gaze = e.m222f; };
  const HV = { x: 0, y: 0 }, places = () => { if (!K.guestTurn()) { HV.x = cam().x; HV.y = cam().y; } const ps = PS(); return [HV].concat(ps && !ps.down ? [{ x: ps.x, y: ps.y }] : []); };   // (inside the partner's turn the camera is the partner's)
  // a place as it stands to it: f ahead, r to its right
  const as = (e, x, y) => { const a = normAng(Math.atan2(y - e.y, x - e.x) - e.m222f), d = hyp(x - e.x, y - e.y); return { a, d, f: Math.cos(a) * d, r: Math.sin(a) * d }; };
  const roomy = (q) => q.f >= B.room.ahead[0] && q.f <= B.room.ahead[1] && -q.r >= B.room.left[0] && -q.r <= B.room.left[1];
  const inRoom = (e, x, y) => Number.isFinite(e.m222f) && roomy(as(e, x, y));
  const HITS = { down: (q) => !roomy(q) && q.f >= B.down.ahead[0] && q.f <= B.down.ahead[1] && Math.abs(q.r) <= B.down.wide, round: (q) => !roomy(q) && q.d <= B.round.reach && (q.a >= B.round.from || q.a <= B.round.past - Math.PI) };
  function lands(e, k) {   // (true when there was somebody there)
    if (G.dead || !level(e) || !HITS[k](as(e, cam().x, cam().y)) || !los(e.x, e.y, cam().x, cam().y)) return false; if (powder(e, cam().x, cam().y)) { S.st.held++; every('kegs', 6, () => say(TX.kegs, 'good', 2600)); return 'held'; }
    if (blow(e, 9, B[k].dmg[0], B[k].dmg[1], { heavy: true, light: true, mute: true }) === 'hit') { S.st.hits++; say(TX[k === 'down' ? 'down' : 'under'], 'bad', 1900); if (k === 'down') K.shove(e, B.back); } return true;   // (light: a parry does not stagger it)
  }
  // whoever has fallen in beside it is told once that he may be there
  function beside(e, o, dt) { const w = K.guestTurn() ? 'guest' : 'host', q = o.by || (o.by = {}); if (!inRoom(e, cam().x, cam().y)) { q[w] = 0; return; } q[w] = (q[w] || 0) + dt; if (q[w] >= B.room.first) every('room' + w, 90, () => say(TX.room, 'good', 3600)); }
  const nearKegs = (x, y, r) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const cx = (x | 0) + i, cy = (y | 0) + j; if (keg(cx, cy) && hyp(clamp(x, cx, cx + 1) - x, clamp(y, cy, cy + 1) - y) < r) return true; } return false; };
  const clear = (x, y) => inMag(x, y) && !nearKegs(x, y, B.near - 0.35) && !G.map.isBlocked(x | 0, y | 0);
  function marks(e, dur, why) { S.st.marks++; every('mark', 20, () => say(TX[why || 'mark'], '', 2600)); return act(e, 'mark', { dur }); }
  const ACTS = {
    beat(e, dt, o) {
      e.m226w = null;
      const x = Q.stray[0] + B.ends[o.s > 0 ? 1 : 0], y = Q.stray[1], left = (x - e.x) * o.s, a = Math.atan2(y - e.y, Math.max(left, 1.2) * o.s); face(e, e.m222f + clamp(normAng(a - e.m222f), -6 * dt, 6 * dt)); beside(e, o, dt);
      if (!o.said && o.t >= B.word) { o.said = true; every('beat', 20, () => say(TX.beat, 'warn', 3200)); }   // (after the line of the song, so that both can be read)
      if (o.t >= B.tell) { if (!(o.t < o.next)) { const h = lands(e, 'down'); if (h === 'held') { marks(e, 0.8, 'kegs'); return; } if (h) { S.st.downs++; o.next = o.t + B.again; } } also(e, () => { if (!(o.t < o.next2) && lands(e, 'down')) o.next2 = o.t + B.again; beside(e, o, dt); }); }
      if (left <= 0.05 || !clear(e.x + Math.cos(e.m222f) * 0.5, e.y + Math.sin(e.m222f) * 0.5)) { if (o.dur - o.t > 0.6) act(e, 'mark', { dur: o.dur - o.t }); return; }
      if (Math.abs(normAng(a - e.m222f)) > 0.8) return; const s = o.v * dt; moveWithSlide(e, Math.cos(e.m222f) * s, Math.sin(e.m222f) * s, e);
    },
    // 1.4 s on the spot, the halberd down on its shoulder and out behind; then the blade comes round, and it goes about
    about(e, dt, o) {
      wheels(e, dt); beside(e, o, dt); if (o.hit || o.t < B.tell) { also(e, () => beside(e, o, dt)); return; }
      o.hit = true; S.st.rounds++; sfx('swing', { twoHanded: true }); lands(e, 'round'); const f = [e.x, e.y, e.m222f]; also(e, () => { if (hyp(e.x - f[0], e.y - f[1]) < 0.3) lands(e, 'round'); }); e.m226w = turning(e, e.x, e.y, e.m222f);
    },
    mark(e, dt) { wheels(e, dt); },
  };
  ACTS.again = ACTS.about;
  // round whom it goes about: whoever is at its left shoulder, or the place where nobody is. From (x, y), going h
  function turning(e, x, y, h) {
    const p = { x: e.x, y: e.y, m222f: h }; p.x = x; p.y = y; const w = places().map((c) => as(p, c.x, c.y)).find(roomy), r = w ? clamp(w.d, B.room.r[0], B.room.r[1]) : B.room.r[0], b = w ? h + w.a : h - Math.PI / 2, a0 = b + Math.PI;
    return { x: x + Math.cos(b) * r, y: y + Math.sin(b) * r, r, a0, d: normAng(h - (a0 - Math.PI / 2)), w: 0 };
  }
  function wheels(e, dt) {   // the outer man of two: he goes round, and the inner man does not stir. With somebody in its way it waits for him
    const q = e.m226w; if (!q) return; const w = Math.min(1, q.w + dt / B.wheel), t = q.a0 - Math.PI * w, x = q.x + Math.cos(t) * q.r, y = q.y + Math.sin(t) * q.r; if (solidAt(x, y, e)) return;
    q.w = w; e.x = x; e.y = y; face(e, t - Math.PI / 2 + q.d * (1 - w)); if (w >= 1) e.m226w = null;
  }
  function abouts(e, k, dur) {
    const q = e.m226w, t = q && q.a0 - Math.PI, c = q ? turning(e, q.x + Math.cos(t) * q.r, q.y + Math.sin(t) * q.r, t - Math.PI / 2) : turning(e, e.x, e.y, e.m222f);
    for (let i = 0; i <= 16; i++) { const a = i / 8 * Math.PI; if (!clear(c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r)) return marks(e, dur); }
    S.st.abouts++; every('about', 14, () => say(TX.about, 'warn', 2200)); return act(e, k, { dur });
  }

  function step(e, dt) {
    if (!kindOf(e)) return false; e.cool = 1; let o = e.m226; if (!Number.isFinite(e.m222f)) face(e, heading(e));
    if (o) { o.t += dt; if (ACTS[o.k]) ACTS[o.k](e, dt, o); if (e.m226 && e.m226.t < e.m226.dur) return true; o = e.m226 = null; }
    const u = RIFT100.state().sClock % R.CYCLE, s = B.slots.find((q) => u >= q[0] && u < q[0] + (q[1] === 'beat' ? B.late : B.grace)); if (!s) return true;
    const k = s[1];
    if (k === 'beat') {   // to the other end of its nine paces. From the middle of them, where it stopped: to the end you are nearer
      const at = e.x - Q.stray[0], way = Math.abs(at) > 0.6 ? -Math.sign(at) : Math.sign(cam().x - e.x) || 1, L = Math.abs(Q.stray[0] + B.ends[way > 0 ? 1 : 0] - e.x);
      S.st.beats++; act(e, 'beat', { s: way, dur: 4.2 - u, v: clamp(L / (B.line - u - 0.2), B.pace[0], B.pace[1]) }); return true;
    }
    if (k === 'about' || k === 'again') { abouts(e, k, (k === 'about' ? 6.1 : 8.35) - u); return true; }   // (each runs up to the next, so that the halberd is never put up between them)
    if (k === 'break') { S.st.breaks++; act(e, 'break', { dur: Math.max(0.5, R.GAP0 - u) }); every('broke', 40, () => say(TX.broke, 'good', 2600)); return true; }
    act(e, 'gap', { dur: Math.max(0.5, R.GAP1 - u) }); return true;
  }
  // before its step. At its post it does not wander, and does not look into noises; staggered by something, it loses its place in the line and not its clock
  function before(e) { if (e.investigation) delete e.investigation; if (e.state === 'investigate') e.state = 'idle'; if (e.state === 'idle') { e.wanderT = 1; e.m226 = e.m226w = null; e.m222f = null; } if (e.stun > 0 || e._p12netEnt) e.m226 = null; }
  function wrong(e) { if (!alive(e)) return; S.st.wrongs++; e.m226w = null; face(e, Math.atan2(cam().y - e.y, cam().x - e.x)); act(e, 'wrong'); sfx('swing', { twoHanded: true }); }

  // ---------------------------------------------------------------- the place at its left shoulder, on the floor where somebody used to walk
  // where it is now (on a guest's page too: it goes by the way the Stray is turned), or null when you are not in the magazine with it
  function place(e) {
    const o = alive(e) && doing(e), h = e && e.m222f; if (!o || /^(wrong|relieved)$/.test(o.k) || !Number.isFinite(h) || !inMag(cam().x, cam().y)) return null; const q = e.m226w; return q ? { x: q.x, y: q.y } : { x: e.x + Math.sin(h) * B.room.mark, y: e.y - Math.cos(h) * B.room.mark };
  }
  // it is in view from the first line until you have fallen in: on the floor, brighter as you come near it; and when it is too near your feet to be
  // seen, or out to one side, a short arc at the edge of the view, that way
  // what of the view is shown: a phone crops it (js/phone131.js)
  const seen = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { x0: Math.max(0, v ? v.x0 : 0), x1: Math.min(VW, v ? v.x1 : VW), y0: Math.max(0, v ? v.y0 : 0), y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  function edgeOf(p) {
    const c = cam(), v = seen(), mid = (v.x0 + v.x1) / 2, a = normAng(Math.atan2(p.y - c.y, p.x - c.x) - c.dir), d = hyp(p.x - c.x, p.y - c.y), s = K.toView(p.x, p.y, K.ground(p.x, p.y)); if (d < 0.35 || (Math.abs(a) < 0.7 && (s ? s.x > v.x0 && s.x < v.x1 && s.y < v.y1 - 4 : d > 1.8))) return null;   // (s is null before the first picture is drawn)
    return Math.abs(a) < 0.62 ? { x: clamp(VW * (0.5 + 0.62 * a), v.x0, v.x1), y: v.y1 } : Math.abs(a) > 2.5 ? { x: mid, y: v.y1 } : { x: a < 0 ? v.x0 : v.x1, y: v.y0 + (v.y1 - v.y0) * 0.8, side: true };
  }
  function draw() {
    if (G.mapId !== RIFT100.HALLS || G.state === 'title' || typeof Engine === 'undefined' || !Engine.ctx) return; const e = G.ents.find((q) => q._p100 === 'stray'), p = e && place(e), c = cam(); if (!p || hyp(e.x - c.x, e.y - c.y) > 9) return;
    const ctx = Engine.ctx, d = hyp(p.x - c.x, p.y - c.y), al = clamp(1.15 - d / 5, 0.4, 1), cols = [['#140e05', 3.4 + al, 0.7], ['#fff2c4', 1.2 + al, 1]], k = VIEW_H / 200, q = inRoom(e, c.x, c.y) ? null : edgeOf(p); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); groundRing(ctx, p.x, p.y, B.room.ring, al, cols);
    if (q) for (const [col, w, a] of cols) { ctx.globalAlpha = a * al; ctx.strokeStyle = col; ctx.lineWidth = w * k; ctx.beginPath(); ctx.ellipse(q.x, q.y, (q.side ? 11 : 30) * k, (q.side ? 30 : 11) * k, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore();
  }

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
  function reset() { S.told = {}; S.stage = -1; S.relief = null; try { for (const e of G.ents) { if (kindOf(e)) { e.m226 = e.m226w = null; e.m222f = null; e._m226g = null; } else if (e && e._p100 === 'stood') { e.m225p = null; const p = post(); e.x = p[0]; e.y = p[1]; } } } catch (err) { /* no world */ } }

  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state === 'play' && dt > 0 && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const _lm = loadMap; loadMap = function () { reset(); const r = _lm.apply(this, arguments); reset(); return r; };
    // no spark in a powder magazine, not off your guard either
    try { const f = MOTION10.parry.fire; if (typeof f === 'function') MOTION10.parry.fire = function () { if (G.mapId === RIFT100.HALLS && inMag(cam().x, cam().y)) { S.st.sparks++; return undefined; } return f.apply(this, arguments); }; } catch (e) { /* no sparks to stop */ }
    const sy = SY(); if (sy && sy.extend) sy.extend('s226f', { host: () => (S.relief ? Math.round(S.relief.t * 10) / 10 : 0), guest: (v) => { if (typeof v !== 'number' || !(v > 0) || v > B.relief || G.mapId !== RIFT100.HALLS) return; const g = stood(); if (g && (!g.m225p || Math.abs(DROWNED225.clock - g.m225p.T0 - v) > 1)) pose(g, v); } });
    FIGHTS225.add('stray', { step, code, heard, show, LISTS });
  }
  const api = { step, show, code, heard, wrong, relieve, powder, inRoom, place, edgeOf, reset, kindOf, S, B, TX, LISTS, DUR };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.STRAY226 = STRAY226;
