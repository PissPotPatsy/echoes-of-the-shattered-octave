// ============================================================
//  hound232 — Phase 232: the Cacophony Hound, with a fight of its own. It is a run, and not a bite.
//
//  The books: "They do not bite. They harmonize with you ... dragging it sharp" (Vol I, l.496); "it did not stop at the old man. It went through him"
//  (Book One, l.3678); "two of the hounds were coming for him ... low and fast" (l.1594), of five or six; "Every other hound in the room turned
//  toward the gunshot" (l.1572); "She was being the quietest thing in the room ... And he, Vane, was the loudest" (l.1596, 1598); "the whole pack
//  of them veering away ... toward the louder voice" (l.2187); "They paced ... a hundred yards off" (l.2271); "a fire in these woods is a lamp hung out
//  for the Cacophony" (l.5676); from bare glass "every hound in the tavern flinched ... flattened itself and shrank" (l.1586), and not from bells,
//  which bring them (l.300, 410). The owner's rulings of 30 Dec 2026, 4 to 6 and 15. Every number is [PROPOSED].
//
//    pace     five cells off, side on, its head turned to you. While what it goes for is in the Narrow it never runs; eight seconds of that and it
//             loses interest. In a pack ONE HOLDS YOUR EYES (hold): it stands in front of you; the others go round, out of your sight
//    crouch   0.9 s: flat to the ground, the light run together in its breast; every voice in it stops but one, which climbs
//    run      five cells a second along the line it had when it left the ground, through whatever is loudest and three cells past; it may turn once, to
//             something a good deal louder. Two at most are at it at a time, and the second goes when the first is past you
//    met      a swing begun at its run and out when it reaches you, or a guard held up toward it (no timing in that): ringing metal and glass count three times,
//             iron twice, and it is thrown aside (turned). Bare hands turn it and do not hurt it. You take nothing
//    through  otherwise: 3 to 7, and you are pulled one step SHARP: each step adds to the harm of the next (2, 3, 5), three at most. One comes back every six seconds;
//             a murmur, your own note, low, brings them all back
//    round    1.5 s, spent, its back to you: it stands open       worry   at a sound that is nobody (a stone, a bottle, a lantern set down) it takes hold
//             and shakes it, and hears nothing else: a blow counts three times        cringe   from bare glass brought near it: open
//    the last of a pack does not fight: it breaks and runs (l.1606)
//
//  It keeps out of the line between you and whoever is with you, so that they are seen.
//  HOUND232.loudest(e): one answer to "what is loudest near here now", for whoever goes by sound. What it is doing is e.m232 = { k, t, dur, ... },
//  never saved. Co-op: the host decides; the act goes in the foe's five bits, its heading in the direction byte, how sharp the partner is in 's232'.
//  Tests alone have HOUND232.setOn(false): the game's plain blow, for suites that only want something that walks up and strikes.
// ============================================================
'use strict';

const HOUND232 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { level, guestTurn, isGuest, say, tellG, also, ground, SY, sfx, clamp } = K, hyp = Math.hypot, PI = Math.PI;
  const B = {
    ring: 5, near: 2.4, far: 7.5, walk: 1.75, round: 2.6,                  // how far off it paces, the least it keeps, the most it runs from; how fast it paces, and goes round behind
    quiet: 3.2, bored: 8, deaf: 12, first: 1.5, rest: [1.3, 0.55], gap: 0.8, most: 2,   // no louder than this is the Narrow; the seconds until it loses interest, and leaves you be; before its first run, and between runs
    tell: 0.95, lock: 0.12, speed: 5, past: 3, turn: 2.5, wide: 0.55, land: 0.35, spent: 1.5, turned: 0.9, cringe: 1.5, again: 6, worry: 2.6, glass: 2.3,
    met: { glass: 3, shot: 2, bronze: 3, iron: 2, bolt: 1.5 }, swing: 0.4, early: 0.3, arc: PI / 3, soak: 9,
    sharp: { most: 3, more: 1.5, back: 6 }, shy: 3.1, spring: 6, light: 9, lamp: 3.6, lit: 0.8, far2: 0.2, keep: 0.42, hear: 16,
  };
  const TX = {
    run: 'It does not stop at you. It goes through, and comes round.', loud: 'It is running at whatever is loudest. That is you.', sharp: 'You are being pulled sharp. Murmur, and find your own note.',
    through: 'It goes through you, for {0}.', own: 'Your voice comes back down.', met: 'It runs onto it, and is thrown aside.', guard: 'It breaks on your guard, and goes by.', hands: 'You turn it with your hands. It feels nothing.',
    pace: 'It paces, level with you. While you are quiet it will not run.', bored: 'It has lost you. The patter goes off through the grass.', worry: 'It has hold of the sound, and shakes it. It hears nothing else.', cringe: 'Every voice in it shuts. It goes flat, away from the glass.',
    lamp: 'A light, out here, is a lamp hung out for them.', last: 'The last one breaks and runs, singing whatever you sang last, a quarter-tone flat.',
    cap: { pace: 'Rain on slate', through: 'Something goes through you', own: 'Your voice comes back down' },
  };
  const LISTS = { hound: ['paceL', 'paceR', 'hold', 'stalk', 'crouch', 'run', 'leap', 'land', 'round', 'turned', 'worry', 'cringe'] }, L = LISTS.hound;
  const DUR = { paceL: 1, paceR: 1, hold: 1.5, stalk: 1, crouch: B.tell, run: 1, leap: 0.55, land: B.land, round: B.spent, turned: B.turned, worry: 0.5, cringe: B.cringe };
  const S = { on: true, clock: 0, told: {}, spots: [], n: { host: 0, guest: 0 }, sharp: { host: 0, guest: 0 }, sharpT: { host: 0, guest: 0 }, grain: 0, swung: { host: -9, guest: -9 }, mv: [false, false], began: { host: -9, guest: -9 }, was: [0, 0], last: -9, pack: 0, words: null, far: null, st: { runs: 0, through: 0, met: 0, guard: 0, turns: 0, worries: 0, cringes: 0, bored: 0, last: 0 } };
  const HV = { x: 0, y: 0, dir: 0 }, cam = () => Engine.cam, host = () => { if (!guestTurn()) { HV.x = cam().x; HV.y = cam().y; HV.dir = cam().dir; } return HV; };
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const at = (who) => { const ps = PS(); if (who === 'guest') return ps && !ps.down ? { x: ps.x, y: ps.y, dir: ps.dir, p: ps.pp } : null; return G.dead || (ps && ps.hostDown) ? null : Object.assign({ p: guestTurn() ? null : G.player }, host()); };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('hound232: ' + k, e); } catch (_) { /* no console */ } } };
  const every = (k, s, fn) => { if (!(S.clock - S.told[k] < s)) { S.told[k] = S.clock; fn(); } };
  const kindOf = (e) => !!(S.on && e && e.kind === 'enemy' && e.def && e.def.own === 'hound'), alive = (e) => kindOf(e) && !e.dead && !e.hidden, pack = () => G.ents.filter((e) => alive(e) && e.state === 'chase' && !(e._n28rout > 0));
  const tellTo = (who, t, k, ms) => { if (who === 'guest') tellG(t, k); else if (guestTurn()) K.say2(t, k, ms); else say(t, k, ms || 2600); };
  const cap = (t) => { try { if (typeof ACCESS !== 'undefined' && ACCESS.captionWords) ACCESS.captionWords('[' + t + ']', 2600); } catch (e) { /* no captions */ } };
  const act = (e, k, o) => { e.m232 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return e.m232; }, face = (e, a) => { e.m222f = normAng(a); e.gaze = e.facing = e.m222f; };
  const busy = (e) => { const o = e.m232; return !!o && (o.k === 'crouch' || o.k === 'run'); };

  // ---------------------------------------------------------------- what is loudest
  // each of you is as loud as you are (js/game.js G.noise); with two of you, each by what he himself has done. A place where something sounds
  // (a stone, a bottle, a companion's Song, a lantern set down in the dark) is a spot of its own for as long as it lasts
  const loudOf = (who) => (PS() ? S.n[who] : G.noise);
  const dark = () => { try { return !!(G.map.outdoor ? G.tod * 24 < 7 || G.tod * 24 >= 20 : true); } catch (e) { return false; } };
  const lit = (who, floor) => { try { if (!dark()) return null; QUIET226.light(0, 0, 0.01); for (const l of QUIET226.lights()) if (l.who === who && !!l.floor === !!floor) return l; } catch (e) { /* no lantern */ } return null; };
  const inPatch = (x, y) => { try { return NARROW28.inPatch(x, y) || (KIT12.inSilence && KIT12.inSilence(x, y)); } catch (e) { return false; } };
  function sounds() {
    const L1 = []; for (const who of ['host', 'guest']) { const w = at(who); if (!w || inPatch(w.x, w.y)) continue; L1.push({ who, x: w.x, y: w.y, dir: w.dir, loud: loudOf(who) + (lit(who) ? B.lit : 0) }); const l = lit(who, true); if (l) L1.push({ who: 'lamp', x: l.x, y: l.y, loud: B.lamp }); }
    for (const s of S.spots) if (!inPatch(s.x, s.y)) L1.push({ who: 'spot', x: s.x, y: s.y, loud: s.loud, s }); return L1;
  }
  function loudest(e, list) { let b = null, bs = -1e9; for (const c of list || sounds()) { const d = hyp(c.x - e.x, c.y - e.y); if (d > B.hear) continue; const v = c.loud - d * B.far2 + (e.m232q === c.who ? 0.4 : 0); if (v > bs) { bs = v; b = c; } } return b; }
  function spot(x, y, loud, secs) { if (isGuest() || !(loud > 0)) return; const s = S.spots.find((q) => hyp(q.x - x, q.y - y) < 0.5); if (s) { s.loud = Math.max(s.loud, loud); s.left = Math.max(s.left, secs); } else S.spots.push({ x, y, loud, left: secs }); if (S.spots.length > 8) S.spots.shift(); }
  // the glassed they do not touch, nor whoever has the Root Note about him
  const feared = (w, e) => !!(w && w.p && !e.def.fearless && ((w.p.glassed && !(w.who !== 'guest' && G.glassLock > 0)) || G.rootWard > 0));

  // ---------------------------------------------------------------- where it may go. It goes through people, and not through walls
  // (air, that came "in through the gaps — under the sill, down the chimney, through the chinks", l.1552: on the run what stands about does not stop it)
  const free = (x, y, air) => { const m = G.map, r = 0.2; if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) return false; for (const [i, j] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (m.isBlocked((x + i) | 0, (y + j) | 0)) return false; if (!air) for (const o of G.ents) if (o.solid && !o.dead && !o.hidden && o.kind === 'deco' && hyp(o.x - x, o.y - y) < (o.radius || 0.3) + 0.12) return false; return true; };
  const goes = (x0, y0, x, y, air) => free(x, y, air) && Math.abs(ground(x, y) - ground(x0, y0)) <= 0.55;
  function clear(x0, y0, x1, y1) { const d = hyp(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.25)); let x = x0, y = y0; for (let i = 1; i <= n; i++) { const X = x0 + (x1 - x0) * i / n, Y = y0 + (y1 - y0) * i / n; if (!goes(x, y, X, Y, true)) return false; x = X; y = Y; } return true; }
  const mate = () => { try { const c = partyEnt(); return c && !c.hidden && G.party && G.party.map === G.mapId ? c : null; } catch (e) { return null; } };
  const speed = (e) => (e.slowed ? 0.6 : 1) * (e.def.speed / 2.3);
  // toward (x, y) at v; true when it got on
  function step1(e, x, y, v, dt) { const dx = x - e.x, dy = y - e.y, d = hyp(dx, dy); if (d < 0.05) return true; const s = Math.min(d, v * speed(e) * dt), x0 = e.x, y0 = e.y; moveWithSlide(e, dx / d * s, dy / d * s, e); return hyp(e.x - x0, e.y - y0) > s * 0.3; }
  // out of the line from you to whoever is with you: where there is somebody nearer than he is, he is hidden by it
  function shades(w, a, r) { const c = w.who === 'host' ? mate() : null, H = at(w.who === 'guest' ? 'host' : 'guest'); let o = 0; for (const q of [c, H]) { if (!q) continue; const d = hyp(q.x - w.x, q.y - w.y); if (d < 0.6 || d > 9) continue; const g = normAng(a - Math.atan2(q.y - w.y, q.x - w.x)); if (Math.abs(g) < B.keep && r < d + 1.2) o = (g < 0 ? -1 : 1) * (B.keep + 0.08 - Math.abs(g)); } return o; }

  // ---------------------------------------------------------------- the pack: who holds your eyes, who goes round, who runs next
  function roles(w, all) {
    let h = null, hb = 1e9; if (all.length > 1) for (const e of all) { if (busy(e) || (e.m232 && !/^(pace|hold|stalk)/.test(e.m232.k))) continue; const a = Math.abs(normAng(Math.atan2(e.y - w.y, e.x - w.x) - w.dir)) - (e.m232h ? 0.6 : 0); if (a < hb) { hb = a; h = e; } }
    for (const e of all) e.m232h = e === h; return h;
  }
  function mayRun(e, c, all) {
    if (c.who === 'host' || c.who === 'guest') { if (!(c.loud >= B.quiet) && !(e.m232p > 0)) return false; if (feared(Object.assign({ who: c.who }, at(c.who)), e)) return false; }
    if (S.clock < (e.m232n || 0) || (S.clock - S.last < B.gap && !(S.clock < (e.m232a || 0))) || Math.abs(ground(e.x, e.y) - ground(c.x, c.y)) > 0.8) return false; const d = hyp(c.x - e.x, c.y - e.y); if (d > B.far) return false;
    let n = 0; for (const q of all) if (q !== e && busy(q)) { n++; if (!(S.clock < (e.m232a || 0)) && (q.m232.k === 'crouch' || !q.m232.by)) return false; } if (n >= B.most) return false;
    if (e.m232h && all.some((q) => q !== e && !busy(q) && q.m232 && /^pace/.test(q.m232.k) && (q.m232n || 0) - S.clock < 0.6)) return false;   // (whoever holds your eyes goes last)
    return clear(e.x, e.y, c.x, c.y);
  }

  const ACTS = {
    // about you, at its distance: before you, side to side, when it is alone or holds your eyes; round behind you when it does not
    pace(e, dt, o, c, all) {
      const w = c.who === 'host' || c.who === 'guest' ? Object.assign({ who: c.who }, at(c.who)) : null, dx = c.x - e.x, dy = c.y - e.y, d = hyp(dx, dy) || 0.01, to = Math.atan2(dy, dx), R = Math.max(B.near + 0.4, Math.min(B.ring, o.R || B.ring));
      if (w && feared(w, e) && d < B.glass && !(S.clock < (e.m232c || 0)) && level(e)) { e.m232c = S.clock + B.again; cringe(e); return; }
      if (mayRun(e, c, all)) { S.last = S.clock; act(e, 'crouch', { q: c }); face(e, to); sfx('hound'); if (w) every('run', 1e9, () => tellTo(c.who, TX.loud, 'warn', 4200)); return; }
      let gx, gy, v = B.walk;
      if (!w) { if (d > 1) { step1(e, c.x, c.y, B.round, dt); face(e, to); act2(e, o, 'stalk'); } else { worry(e, c); } return; }
      if (d > B.ring + 2.2 || !los(e.x, e.y, c.x, c.y)) { goTo(e, c.x, c.y, B.round, dt); act2(e, o, 'stalk'); return; }
      // "faster than anything in the world" (l.2175), and they do not close (l.2271): come at it, and it springs off, to one side of you and round
      if (d < B.shy && !e.m232k) { const aw = to + PI; let best = null, bs = -1; for (const q of [0.5, -0.5, 1.1, -1.1, 0, 1.6, -1.6]) { const a = aw + q; let r = 0; while (r < 2 && goes(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, e.x + Math.cos(a) * (r + 0.25), e.y + Math.sin(a) * (r + 0.25))) r += 0.25; const v2 = r - Math.abs(q) * 0.12 + ((e.m232s || 0) % 2 < 1 === q > 0 ? 0.1 : 0) + (o.sa != null ? 0.5 * Math.cos(normAng(a - o.sa)) : 0); if (v2 > bs) { bs = v2; best = [a, r]; } }
        if (best && best[1] > 0.5) { o.sa = best[0]; step1(e, e.x + Math.cos(best[0]), e.y + Math.sin(best[0]), B.spring, dt); face(e, best[0]); act2(e, o, 'stalk'); return; }
        if (w && !feared(w, e) && c.loud >= B.quiet * 0.8) { S.last = S.clock; act(e, 'crouch', { q: c }); face(e, to); sfx('hound'); return; } } else o.sa = null;   // (nowhere to go: through you)
      const mine = Math.atan2(e.y - c.y, e.x - c.x), i = all.indexOf(e); let want;
      if (all.length < 2 || e.m232h) want = w.dir + (all.length < 2 ? 0.75 : 0.28) * Math.sin(S.clock * 0.45 + (e.m232s || 0)); else { const n = all.length - 1, j = i - (all.findIndex((q) => q.m232h) < i ? 1 : 0); want = w.dir + PI + (n > 1 ? (j / (n - 1) - 0.5) * 2.6 : (e.m232s || 1) % 2 < 1 ? 0.9 : -0.9); }
      want += shades(w, want, R); const go = clamp(normAng(want - mine), -0.7, 0.7); const a = mine + go + shades(w, mine + go, d) * 0.7; gx = c.x + Math.cos(a) * R; gy = c.y + Math.sin(a) * R; if (Math.abs(go) > 0.5) v = B.round;
      // no way through from where it is: it goes to the nearest place that has one
      if (w && c.loud >= B.quiet && !e.m232h) { o.nc = clear(e.x, e.y, c.x, c.y) ? 0 : (o.nc || 0) + dt; if (o.nc > 0.6 && !(o.gT > S.clock)) { o.gT = S.clock + 1.5; o.gA = null; for (let k = 0; k < 16 && o.gA == null; k++) { const q = mine + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * PI / 8; for (const r of [4.4, 3.4]) { const X = c.x + Math.cos(q) * r, Y = c.y + Math.sin(q) * r; if (free(X, Y) && clear(X, Y, c.x, c.y)) { o.gA = q; o.gR = r; break; } } } } if (o.gT > S.clock && o.gA != null && o.nc > 0) { gx = c.x + Math.cos(o.gA) * o.gR; gy = c.y + Math.sin(o.gA) * o.gR; if (hyp(gx - e.x, gy - e.y) > 0.4) { goTo(e, gx, gy, B.round * 1.2, dt); act2(e, o, 'stalk'); return; } } }
      const off = hyp(gx - e.x, gy - e.y);
      if (off < 0.35) { act2(e, o, 'hold'); face(e, to); return; }
      const moved = goes(e.x, e.y, e.x + (gx - e.x) / off * 0.3, e.y + (gy - e.y) / off * 0.3) && step1(e, gx, gy, v, dt);
      if (!moved) { o.R = Math.max(B.near + 0.4, (o.R || B.ring) - dt * 2.5); o.j = (o.j || 0) + dt; if (d < B.near) step1(e, e.x - dx, e.y - dy, v, dt); act2(e, o, 'hold'); face(e, to); if (o.j > 2) { o.j = 0; e.m232s = (e.m232s || 0) + 1.7; o.R = B.ring; } return; }
      o.R = Math.min(B.ring, (o.R || B.ring) + dt * 0.4); const h = Math.atan2(gy - e.y, gx - e.x), side = normAng(to - h); face(e, h); act2(e, o, Math.abs(side) < 0.6 ? 'stalk' : Math.abs(side) > 2.4 ? 'hold' : side < 0 ? 'paceL' : 'paceR'); if (o.k === 'hold') face(e, to);
    },
    crouch(e, dt, o, c) {
      if (o.t < o.dur - B.lock && c) { o.q = c; face(e, e.m222f + clamp(normAng(Math.atan2(c.y - e.y, c.x - e.x) - e.m222f), -7 * dt, 7 * dt)); }
      if (o.t < o.dur) return; const q = o.q, a = Math.atan2(q.y - e.y, q.x - e.x), d = hyp(q.x - e.x, q.y - e.y); face(e, a); const thing = !(q.who === 'host' || q.who === 'guest');
      act(e, 'run', { a, x: e.x, y: e.y, s: 0, len: thing ? Math.max(0.2, d - 0.3) : d + B.past, d, q, got: {}, dur: 9 }); S.st.runs++; e.m232p = 0;
    },
    run(e, dt, o, c) {
      if (!o.sw && c && c !== o.q && o.s < o.d - 0.8 && c.loud > (o.q.loud || 0) + B.turn && hyp(c.x - o.q.x, c.y - o.q.y) > 0.8) { o.sw = true; S.st.turns++; o.q = c; const d = hyp(c.x - e.x, c.y - e.y); o.a = Math.atan2(c.y - e.y, c.x - e.x); o.d = o.s + d; o.len = o.s + (c.who === 'host' || c.who === 'guest' ? d + B.past : Math.max(0.2, d - 0.3)); }
      face(e, o.a); let left = Math.min(B.speed * speed(e) * dt, o.len - o.s); const ux = Math.cos(o.a), uy = Math.sin(o.a);
      while (left > 1e-6) { const s = Math.min(0.12, left), X = e.x + ux * s, Y = e.y + uy * s; if (!goes(e.x, e.y, X, Y, true)) { o.wall = true; break; } e.x = X; e.y = Y; o.s += s; left -= s; if (reaches(e, o)) return; }
      if (!o.by && o.s >= o.d + 0.4) o.by = true;
      if (o.wall || o.s >= o.len - 1e-4) { if (!(o.q.who === 'host' || o.q.who === 'guest') && !o.wall) worry(e, o.q); else act(e, 'land'); }
    },
    land(e, dt, o) { const s = 1.1 * dt * (1 - o.t / o.dur), X = e.x + Math.cos(e.m222f) * s, Y = e.y + Math.sin(e.m222f) * s; if (goes(e.x, e.y, X, Y)) { e.x = X; e.y = Y; } if (o.t >= o.dur) act(e, 'round'); },
    round(e, dt, o) { if (o.t >= o.dur) rests(e); }, turned(e, dt, o) { if (o.t >= o.dur) act(e, 'round', { dur: B.spent * 0.6 }); }, cringe(e, dt, o) { if (o.t >= o.dur) rests(e); },
    worry(e, dt, o) { o.left -= dt; if (o.left <= 0) rests(e); },
  };
  const act2 = (e, o, k) => { if (o.k !== k && !(o.t < 0.35 && /^(pace|hold|stalk)/.test(o.k))) {   // (a gait is kept a moment: it does not flicker)
    o.k = k; o.t = 0; o.dur = DUR[k]; } };
  // by the way round what is between (js/pathing.js)
  function goTo(e, x, y, v, dt) { let R = e.m232r; if (!R || hyp(R.x - x, R.y - y) > 0.8 || (R.t -= dt) <= 0) { let p = null; try { p = PATHING.path(G.map, e.x, e.y, x, y, { partial: true }); } catch (err) { /* straight at it */ } R = e.m232r = { x, y, t: 0.8, i: 0, p: p && p.length ? p : [{ x, y }] }; } while (R.i < R.p.length - 1 && hyp(R.p[R.i].x - e.x, R.p[R.i].y - e.y) < 0.4) R.i++; const q = R.p[R.i]; face(e, Math.atan2(q.y - e.y, q.x - e.x)); return step1(e, q.x, q.y, v, dt); }
  const rests = (e) => { const n = pack().length; e.m232n = S.clock + B.rest[0] + B.rest[1] * (((e.m232s || 0) * 7) % 3) / 2 + (n < 2 ? 0.5 : 0); act(e, 'hold'); };
  function cringe(e) { S.st.cringes++; act(e, 'cringe'); every('cringe', 12, () => say(TX.cringe, 'good', 3200)); }
  function worry(e, c) { S.st.worries++; act(e, 'worry', { left: Math.max(1.4, Math.min(B.worry, c && c.s ? c.s.left : B.worry)) }); if (hyp(e.x - host().x, e.y - host().y) < 10) every('worry', 20, () => say(TX.worry, 'good', 3600)); }

  // ---------------------------------------------------------------- it reaches somebody
  const weaponOf = (who) => (who === 'guest' ? WEAPONS[PS().pp.weapons[PS().pp.weapon]] || WEAPONS.hands : currentWeapon());
  const metBy = (w) => (w === WEAPONS.hands ? 0 : B.met[w.type] || B.met.iron);
  function reaches(e, o) {
    for (const who of ['host', 'guest']) { const w = at(who); if (!w || o.got[who] || hyp(w.x - e.x, w.y - e.y) > B.wide + (e.scale > 0.85 ? 0.08 : 0)) continue; o.got[who] = true; if (Math.abs((who === 'guest' ? PS().feet || 0 : feetOf(G.player)) - feetOf(e)) > MELEE_RISE) continue;
      if (who === 'guest') { K.also(e, () => { if (alive(e)) comes(e, o, 'guest', w); }); continue; } if (guestTurn()) { K.also(e, () => { if (alive(e)) comes(e, o, 'host', at('host')); }); continue; } if (comes(e, o, 'host', w)) return true; }
    const c = mate(); if (c && !o.got.mate && hyp(c.x - e.x, c.y - e.y) < B.wide) { o.got.mate = true; try { if (G.party.id !== 'kaelen') partyStruck(e.x, e.y, B.wide, e.def.dmg[0], e.def.dmg[1]); } catch (err) { /* nobody */ } }
    return e.m232 !== o;
  }
  // true: it was met, and goes no further
  function comes(e, o, who, w) {
    const back = normAng(o.a + PI), looks = Math.abs(normAng(back - w.dir)), up = GUARD230.stops({ x: e.x - Math.cos(o.a) * 0.4, y: e.y - Math.sin(o.a) * 0.4 }, who), W = weaponOf(who), swing = !W.ranged && looks <= B.arc && S.clock - S.swung[who] <= B.swing && S.began[who] >= S.clock - o.t - B.early;
    if (feared({ p: w.p || G.player, who }, e)) { cringe(e); return true; }
    if (swing || up) {
      const m = metBy(W), hits = m > 0 && !W.ranged; if (up && !swing) { S.st.guard++; try { GUARD230.charge(G.player, GUARD230.parrying(who), e.def.dmg[1]) && who === 'host' && GUARD230.beat(); if (who === 'host') GUARD230.jolt(); } catch (err) { /* no guard */ } } S.st.met++;
      if (hits) { e.m232m = m; const R = BLOW230.swing({ p: G.player, w: W, e, by: who, dir: 'thrust', x: w.x, y: w.y, rng: who === 'guest' ? PS().rng : undefined }); e.m232m = 0; if (R) { sfx('hit', e, W); if (who === 'host') { STRIKE200.st.pend = null; msg(`You hit ${theName(e.def.name, false)} for ${R.n}.`, '', 1400); } if (e.hp <= 0) { if (who === 'guest') PARTNER19.kill(e); else killEnemy(e, W.type === 'glass'); return true; } BLOW230.then(R); } }
      every('met' + who, 14, () => tellTo(who, hits ? (up && !swing ? TX.guard : TX.met) : TX.hands, 'good', 2600)); if (alive(e)) act(e, 'turned', { a: o.a }); return true;
    }
    // through
    S.st.through++; const n = S.sharp[who], AR = armorRating(), dmg = Math.max(1, rndi(e.def.dmg[0], e.def.dmg[1]) + Math.round(n * B.sharp.more) - Math.floor(AR / B.soak * 0.8)); S.words = TX.through; sfx('enemy', e.def, 'attack');
    try { damagePlayer(dmg, e.def.name); } finally { S.words = null; }
    S.sharp[who] = Math.min(B.sharp.most, n + 1); S.sharpT[who] = B.sharp.back; if (who === 'host') { S.grain = 1; cap(TX.cap.through); } every('thr' + who, 1e9, () => tellTo(who, TX.run, 'warn', 4600)); if (n >= 1) every('shp' + who, 40, () => tellTo(who, TX.sharp, 'warn', 4600));
    return false;
  }
  // its own note, low: all of it comes back at once
  function own(who) { if (S.sharp[who] > 0) { S.sharp[who] = 0; tellTo(who, TX.own, 'good', 2600); if (who === 'host') cap(TX.cap.own); } }

  // ---------------------------------------------------------------- its step
  function step(e, dt) {
    if (!kindOf(e)) return false; e.cool = 1; e.alertT = 8; if (!Number.isFinite(e.m222f)) face(e, Math.atan2(cam().y - e.y, cam().x - e.x));
    if (e.m232s == null) { e.m232s = ((e.x * 7.3 + e.y * 3.1) % 6.28 + 6.28) % 6.28; e.m232n = S.clock + B.first; }
    const all = pack(), list = sounds(), c = loudest(e, list); let o = e.m232 || act(e, 'hold'); o.t += dt; if (e.m232p > 0) e.m232p -= dt;
    if (/^(pace|hold|stalk)/.test(o.k)) {
      if (!c) { o.idle = (o.idle || 0) + dt; act2(e, o, 'hold'); if (o.idle > 3) leaves(e); return true; }
      const who = c.who === 'host' || c.who === 'guest'; if (who) roles(at(c.who), all);
      const calm = who && c.loud < B.quiet && !(e.m232p > 0); o.calm = calm ? (o.calm || 0) + dt : 0; if (who && calm && o.calm > 1.5) every('pace', 60, () => tellTo(c.who, TX.pace, 'good', 4200)); if (o.calm > B.bored) { leaves(e, true); return true; }
      if (c.who === 'lamp' || (who && lit(c.who))) every('lamp', 90, () => tellTo(who ? c.who : 'host', TX.lamp, 'warn', 4200));
      if (hyp(e.x - host().x, e.y - host().y) < 9) every('cap', 5, () => cap(TX.cap.pace + side(e)));
      const calmT = o.calm; ACTS.pace(e, dt, o, c, all); if (e.m232 === o) o.calm = calmT;
    } else if (o.k === 'crouch') ACTS.crouch(e, dt, o, c); else if (o.k === 'run') ACTS.run(e, dt, o, loudest(e, list.filter((q) => q === o.q || q.who !== o.q.who || q.who === 'spot'))); else if (ACTS[o.k]) ACTS[o.k](e, dt, o);
    return true;
  }
  function side(e) { const r = normAng(Math.atan2(e.y - host().y, e.x - host().x) - host().dir); return Math.abs(r) > 2.4 ? ', behind you' : Math.abs(r) < 0.35 ? '' : r > 0 ? ', to the right' : ', to the left'; }
  function leaves(e, said) { e.state = 'idle'; e.alertT = 0; e.homeX = e.x; e.homeY = e.y; e.m232 = null; e.m232d = B.deaf; e.m232n = 0; e.m232s = null; if (said) { S.st.bored++; if (hyp(e.x - host().x, e.y - host().y) < 10) every('bored', 8, () => say(TX.bored, 'good', 3600)); } }
  // busy with something, or spent: a blow cannot miss it, and counts for more. Met on the run, for what the metal is
  function open(e, by) { const o = e.m232; if (!kindOf(e) || !o) return 0; if (e.m232m > 0) return e.m232m; if (o.k === 'worry') return 3; if (o.k === 'run' && !o.by) { try { const w = weaponOf(by === 'guest' ? 'guest' : 'host'); return metBy(w) || 0; } catch (err) { return 0; } } return o.k === 'round' || o.k === 'cringe' || o.k === 'turned' ? 1.5 : 0; }

  // ---------------------------------------------------------------- the picture, and what is sent of it
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m232g; return f ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k], q: f } : null; } return e.stun > 0 ? null : e.m232; };
  const picture = (o) => (o.k === 'run' && (o.d != null ? o.s > o.d - 1.7 && o.s < o.d + 1 : false) ? 'leap' : o.k);
  function show(e) { if (!kindOf(e)) return null; const o = e.state === 'chase' || isGuest() ? doing(e) : null; if (!o) return null; const k = picture(o); return { mv: k, u: k === 'leap' && o.d != null ? clamp((o.s - o.d + 1.7) / 2.7, 0, 1) : clamp(o.t / o.dur, 0, 1), face: e.m222f, ph: ((e.m232s || 0) * 0.37) % 1 }; }
  const code = (e) => { if (!alive(e) || e.state !== 'chase') return 0; const o = doing(e); return o ? L.indexOf(picture(o)) + 1 : 0; };
  function heard(e, n) { const k = L[n - 1] || null, f = e._m232g; if (!k) e._m232g = null; else if (!f || f.k !== k) e._m232g = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- each step of the world
  function tick(dt) {
    S.clock += dt; if (S.grain > 0) S.grain = Math.max(0, S.grain - dt); if (isGuest()) return;
    for (let i = S.spots.length - 1; i >= 0; i--) if ((S.spots[i].left -= dt) <= 0) S.spots.splice(i, 1);
    for (const who of ['host', 'guest']) if (S.sharp[who] > 0 && (S.sharpT[who] -= dt) <= 0) { S.sharp[who]--; S.sharpT[who] = B.sharp.back; }
    const ps = PS(); if (ps) { const [hw, run] = S.mv, gm = ps.spd > 0.4, gr = gm && !!(ps.held && ps.held.run); for (const [who, m, r, p] of [['host', hw, run, G.player], ['guest', gm, gr, ps.pp]]) { const f = m ? (r ? 4.2 : 2.4) + armorNoise(p) * (r ? 1.3 : 1) : 1; S.n[who] = S.n[who] > f ? Math.max(f, S.n[who] - dt * 1.4) : Math.min(f, S.n[who] + dt * 3); } } else S.n.host = S.n.guest = G.noise;
    { const a = STRIKE200.st.pend || G.attack.t > 0 ? 1 : 0, w = STRIKE200.st.pend ? 2 : a; if (a) S.swung.host = S.clock; if ((w === 2 && S.was[0] !== 2) || (w === 1 && !S.was[0])) S.began.host = S.clock; S.was[0] = w; const b = ps ? ps.atkT : 0; if (b > 0) S.swung.guest = S.clock; if (b > S.was[1] + 0.02) S.began.guest = S.clock; S.was[1] = b; }
    // the last of a pack does not fight
    const all = pack(); if (all.length > S.pack) S.pack = all.length; if (!all.length) S.pack = 0; else if (S.pack >= 3 && all.length === 1) { const e = all[0]; S.pack = 0; if (!e.transient && !busy(e) && !(e.stun > 0)) { S.st.last++; e._n28rout = 6; e.m232 = null; say(TX.last, 'voice', 5200); } }
  }
  function before(e, dt) {
    if (e.state === 'chase' && e.m232d > 0) e.m232d = 0;
    if (e.m232hp != null && e.hp < e.m232hp) { e.m232p = 4; e.m232n = Math.min(e.m232n || 0, S.clock + 0.2); e.m232a = S.clock + 1.2; if (e.m232 && /^(worry|cringe)$/.test(e.m232.k)) act(e, 'hold', {}), e.m232n = S.clock + 0.6; else if (e.m232 && e.m232.k === 'run' && !e.m232.by) act(e, 'turned'); } e.m232hp = e.hp;   // (it knows where you are; a crouch it has begun it ends, unless the blow staggers it)
    if ((e.stun > 0 || e._p12net > 0 || e._p12netEnt) && busy(e)) { act(e, 'hold'); e.m232n = S.clock + B.rest[0]; }
    if (e.state !== 'idle') return false; e.m232 = null; const c = host(), d = hyp(c.x - e.x, c.y - e.y);
    // a light in the dark is a lamp hung out for them
    if (!(e.m232d > 0) && dark()) { let l = null; try { l = QUIET226.light(e.x, e.y, B.light); } catch (err) { /* no lantern */ } if (l && G.map.outdoor && los(e.x, e.y, l.x, l.y)) { e.state = 'chase'; e.alertT = 8; every('lamp', 90, () => say(TX.lamp, 'warn', 4200)); return false; } }
    if (!(e.m232d > 0)) return false; e.m232d -= dt; if (G.noise >= B.quiet && d < 1.5 + G.noise * 1.4) { e.m232d = 0; return false; }
    if (d < 9) { const a = Math.atan2(e.y - c.y, e.x - c.x); face(e, a); moveWithSlide(e, Math.cos(a) * 1.3 * dt, Math.sin(a) * 1.3 * dt, e); e.homeX = e.x; e.homeY = e.y; } return true;   // it has lost you, and goes off
  }
  function reset() { S.spots = []; S.pack = 0; S.last = -9; S.sharp.host = S.sharp.guest = 0; S.grain = 0; S.swung.host = S.swung.guest = -9; try { for (const e of G.ents) if (e && e.m232s != null) { e.m232 = e.m232r = e.m232s = e._m232g = null; e.m232n = e.m232p = e.m232d = e.m232c = 0; } } catch (err) { /* no world */ } }

  // ---------------------------------------------------------------- seen: how sharp you are, on the health bar and at the edges of the view
  function drawn(ctx) {
    const n = isGuest() ? S.far || 0 : S.sharp.host; const y0 = VH - 50; if (n > 0) for (let i = 0; i < n; i++) { const y = y0 + 12 + i * 11; ctx.fillStyle = '#cdb8ff'; for (let k = 0; k < 5; k++) ctx.fillRect(4 + k * 2, y + ((k * 3 + i) % 3) - 1, 2, 1); ctx.fillRect(3, y - 1, 1, 3); ctx.fillRect(13, y - 1, 1, 3); }
    if (S.grain > 0 && !GFX.noFlash) { const q = S.grain, st = GFX.reduceMotion ? 0 : Math.floor(ANIM.T * 12); for (let i = 0; i < 130; i++) { const h = Math.sin(i * 91.7 + st * 13.1) * 43758.5, u = h - Math.floor(h), h2 = Math.sin(i * 17.3 + st * 7.7) * 9631.7, v = h2 - Math.floor(h2), edge = u * u * 34, s = i % 4; const x = s === 0 ? edge : s === 1 ? VW - edge : v * VW, y = s === 2 ? edge : s === 3 ? VIEW_H - edge : v * VIEW_H; ctx.fillStyle = 'rgba(' + (i % 3 ? '200,186,255' : '30,24,40') + ',' + (0.55 * q).toFixed(2) + ')'; ctx.fillRect(x | 0, y | 0, 2, 1 + (i % 2)); } }
  }

  function wire() {
    let inFoe = 0, from = 'host', place = null;
    const _eu = enemyUpdate; enemyUpdate = function (e, dt) {
      if (!alive(e) || isGuest()) return _eu.apply(this, arguments); inFoe++;
      try {
        try { if (before(e, dt)) return undefined; } catch (err) { warnOnce('before', err); }
        // what it has begun it ends, whatever else would move it (its nose, a song that draws it)
        if (e.state === 'chase' && e.m232 && !/^(pace|hold|stalk)/.test(e.m232.k) && !(e.stun > 0) && !(e._n28rout > 0) && !e._tg && !(e._p12net > 0) && !e._p12netEnt && !guestTurn()) { step(e, dt); return undefined; }
        const r = _eu.apply(this, arguments); return r;
      } finally { inFoe--; if (alive(e)) e.m232hp = e.hp; }
    };
    const _an = addNoise; addNoise = function (n) { const r = _an.apply(this, arguments); try { if (!inFoe && Number(n) > 0) { if (place) spot(place.x, place.y, Math.min(10, 2.4 + Number(n)), 2.4); else S.n[from] = clamp(S.n[from] + Number(n), 0, 10); } } catch (e) { warnOnce('noise', e); } return r; };
    if (typeof DROWNED225 !== 'undefined' && DROWNED225 && DROWNED225.from) { const _f = DROWNED225.from; DROWNED225.from = function (x, y, fn) { const was = place; place = { x, y }; try { return _f.call(this, x, y, fn); } finally { place = was; } }; }
    const _un = updateNarrow; updateNarrow = function (dt, m, r) { S.mv = [!!m, !!r]; return _un.apply(this, arguments); };
    const _td = throwDistraction; throwDistraction = function (id) { let p = null; try { p = distractionImpact(id); } catch (e) { /* none */ } const r = _td.apply(this, arguments); try { if (r === true && p && DISTRACTIONS[id]) spot(p.x, p.y, Math.min(9.5, 3 + DISTRACTIONS[id].hearing * 0.55), DISTRACTIONS[id].duration); } catch (e) { warnOnce('stone', e); } return r; };
    const _cs = castSong; castSong = function (id) { const r = _cs.apply(this, arguments); try { if (id === 'murmur' && G.murmurT > 0 && !isGuest()) own(from); } catch (e) { warnOnce('murmur', e); } return r; };
    const _m = msg; msg = function (t) { if (S.words && typeof t === 'string') { const q = / hits you for (\d+)\.$/.exec(t); if (q) { const a = Array.from(arguments); a[0] = S.words.replace('{0}', q[1]); return _m.apply(this, a); } } return _m.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state === 'play' && dt > 0 && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _lm = loadMap; loadMap = function () { const r = _lm.apply(this, arguments); try { reset(); } catch (e) { warnOnce('arrive', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { const r = _dh.apply(this, arguments); try { if (S.on && (S.grain > 0 || S.sharp.host > 0 || S.far > 0) && G.state !== 'title') drawn(ctx); } catch (e) { warnOnce('hud', e); } return r; };
    try {
      const sy = SY(); if (sy && sy.extend) sy.extend('s232', { host: () => (S.sharp.guest > 0 ? S.sharp.guest : 0), guest: (v) => { const n = Number.isInteger(v) && v >= 0 && v <= B.sharp.most ? v : 0; if (n > (S.far || 0)) { S.grain = 1; cap(TX.cap.through); } S.far = n; } });
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _pi = PARTNER19.input; PARTNER19.input = function (a) { const was = from; from = 'guest'; try { const r = _pi.apply(this, arguments); if (a && a.t === 'song' && a.id === 'murmur' && r && r.ok !== false) own('guest'); return r; } finally { from = was; } }; }
    } catch (e) { warnOnce('co-op', e); }
    FIGHTS225.add('hound', { step, code, heard, show, open, LISTS });
  }
  function setOn(v) { S.on = !!v; reset(); }
  const api = { step, show, code, heard, open, loudest, sounds, spot, own, setOn, reset, S, B, TX, LISTS, DUR, kindOf, get clock() { return S.clock; } };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.HOUND232 = HOUND232;
