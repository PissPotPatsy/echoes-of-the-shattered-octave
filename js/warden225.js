// ============================================================
//  warden225 — Phase 225: the Chord-Warden, a statue that moves only while you do.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that". The foe is ours ("a marble choirmaster who has stood at the Mausoleum's graves so long it has started to keep
//  them"), and no book has it. Every rule and number here is [PROPOSED], from the approved entry (Phase 220, 17) and its painting.
//
//    It has a clock, and the clock is you. While whoever it is after moves, it moves: a stride for each of theirs, two if they run,
//    and it turns with them at once, so going round is no answer. Every swing at it is worth a third of a second. Stand still, and it
//    is stone, even with the fork over your head. Noise is nothing to it.
//    Near you the fork goes up; it takes 1.2 s of its clock, and stops wherever it is when you stop. Then it comes down, and that it
//    finishes whether you move or not: straight down, tines to the floor, on the spot where you were as it began. Off the spot you are
//    safe, and close against it the staff is too long to touch you. In the floor it hums, and then the note goes out four cells:
//    whoever is moving as it reaches them is knocked back a stride, ears ringing (js/coda.js codaHitFx). Stand still through it.
//    "Marble. Hit it where it's already cracked: the elbows" (js/party.js, Kaelen). A heavy blow, struck while it is stopped, cracks
//    the elbow; three, and the arm comes down with the fork. After that it only walks, and does no harm. Blades skid.
//
//  How it runs: as js/quiet224.js, with the same borrowed parts (OFFICE221.kit), signed in to js/fights225.js. What it is doing is
//  e.m225 = { k, t, dur, ... }, what it has in mind e.m225m, how often its elbow has been cracked e.m225c, the broken arm e.m225b (js/figs225b.js shows both); none is saved. Asleep it is a statue too: it wakes
//  if someone moves before it, near, if it is struck, or if a tomb is rung wrong. Nothing is drawn by chance but its blow.
//  The entry's "fork swept low" is left out: its painting drives straight down, and Aurel Sant has the low stroke (js/church223.js).
//  Co-op: the host decides. It goes by the movement of whoever it is after; a swing at it by either of you is its clock, and either of
//  you may crack the elbow. How far up the fork is, how far into a stride, and the broken arm are all in the foe's five bits.
//
//  WARDEN225.busy(e) · broken(e) · show(e) · code(e) · heard(e, n) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const WARDEN225 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, shove, also, heading, level, guestTurn, isGuest, say, both, tellG, ground, groundRing, SY, sfx, clamp } = K;
  const B = {
    stride: 0.7, long: 0.56, at: 0.6,                              // a stride: how much of its clock it takes, how far it goes, and the part of it that moves
    runs: 1.25, moves: 0.3,                                        // faster than this share of a walk is running; slower than this (cells a second) is standing still
    swing: 0.35, most: 0.7, arc: 0.9, over: 0.8,                   // what a swing at it is worth of its clock, and how much of that it can have in hand; what counts as at it
    near: 2.2, lets: 3, lift: 1.2, reach: 2.3,                     // the fork goes up within `near`, and is lowered again if they get further off than `lets`
    drive: 0.35, spot: 0.6, close: 0.8,                            // how near the spot is under the tines, and how near it is too near
    hum: 0.8, spread: 0.5, far: 4, ring: 1.4, knock: 1.2,
    chip: 0.45, chips: 3, stop: 1.0,
    sees: 5, guard: 4,                                             // asleep: how near someone must move before it
  };
  const TX = {
    moves: 'The statue has moved. Stop, and it stops.', lift: 'The Chord-Warden\'s fork begins to rise.', hangs: 'The fork stops when you stop. It hangs over you.',
    under: 'The tines come down on you.', hum: 'The fork hums in the floor. Stand still.', past: 'The note goes through you and past. You were standing still, and it had nothing to push.',
    knockP: 'The fork\'s note catches you moving, and knocks you back a stride. Your ears ring.',
    chip: 'The marble cracks at the elbow.', chip2: 'The marble cracks at the elbow. Once more, and the arm will not hold.', arm: 'The arm comes down, and the fork with it. The Chord-Warden goes on without them.',
    last: 'The Chord-Warden comes down in pieces, one stone at a time. The fork goes on ringing after the last of them has stopped.', lastBr: 'The Chord-Warden comes down in pieces, one stone at a time. There is nothing left to ring.',
  };
  const LISTS = ['still', 'step', 'lift', 'drive', 'ring', 'chip'];
  const DUR = { still: 1, step: B.stride, lift: B.lift, drive: B.drive, ring: B.ring, chip: B.chip };
  const st = { strides: 0, lifts: 0, drives: 0, hits: 0, rings: 0, knocks: 0, chips: 0, arms: 0 };
  const told = {}, once = (k, fn) => { if (!told[k]) { told[k] = 1; fn(); } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('warden225: ' + k, e); } catch (_) { /* no console */ } } };
  const cam = () => Engine.cam;
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'warden');
  // the partner, if he is here: one whose link has dropped (up to a minute), or who is on another map, wakes nothing and is nobody's clock
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m225 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return true; };
  const mind = (e) => e.m225m || (e.m225m = { c: 0, bank: 0 });              // how fast its clock ran for their movement in the last step; what their swings have still to give it
  const broken = (e) => !!e.m225b;
  const awake = (e) => e.state === 'chase' && !(e.stun > 0);
  // on a guest's page: what the host sent. The fork and the stride stand where they are, so that is sent; the rest runs by the clock
  const near01 = (f) => f.p + (f.u - f.p) * clamp((ANIM.T - f.T0) / 0.12, 0, 1);
  const doing = (e) => { if (e.dead) return null; if (!isGuest()) return e.m225 && awake(e) ? e.m225 : null; const f = e._m225g; if (!f || e.stun > 0) return null; const d = DUR[f.k]; return { k: f.k, dur: d, t: f.u == null ? ANIM.T - f.T0 : near01(f) * d }; };
  // the pictures js/figs225b.js may have besides (every other stride with the other foot; coming up out of the floor; the arm coming down)
  const has = (k) => { try { return Object.values(MOVES221.FIGS).some((F) => F.sheet.sprite === 'warden' && F.MOVES[k]); } catch (e) { return false; } };
  const BR = 0.9, UP = 0.3;                                        // seconds the arm takes to come down, and of the ring's end it takes to stand up again, in the picture
  function show(e) {
    if (!kindOf(e) || e.dead || e.stun > 0) return null; const o = doing(e);
    if (e._m225br > 0 && has('breaks')) return { mv: 'breaks', u: 1 - e._m225br / BR }; if (!o) return { mv: 'still', u: 0 }; const u = clamp(o.t / o.dur, 0, 1);
    if (o.k === 'step' && e._m225l && has('stepL')) return { mv: 'stepL', u }; if (o.k === 'ring' && o.t > o.dur - UP && has('rise')) return { mv: 'rise', u: clamp((o.t - o.dur + UP) / UP, 0, 1) };
    return { mv: o.k, u };
  }
  // the five bits: 0 still, with a crack in the elbow; 1 to 6 as in LISTS; 7 to 18 the fork, that far up; 19 to 24 that far into a stride; 25 still, and 26 to 31 a stride, with the arm gone
  function code(e) {
    const o = doing(e), b = broken(e); if (!o) return b ? 25 : alive(e) && e.m225c ? 0 : 1; const u = clamp(o.t / o.dur, 0, 1);
    return o.k === 'lift' ? 7 + Math.round(u * 11) : o.k === 'step' ? (b ? 26 : 19) + Math.min(5, Math.floor(u * 6)) : LISTS.indexOf(o.k) + 1;
  }
  function heard(e, n) {
    if (n >= 25) e.m225c = B.chips; else if ((n === 0 || n === 6) && !e.m225c) e.m225c = 1; const b = n >= 25; if (b && !e.m225b && n > 0) e._m225br = BR; e.m225b = b; const f = e._m225g; let k = null, u = null;
    if (n >= 26) { k = 'step'; u = (n - 26 + 0.5) / 6; } else if (n >= 19 && n <= 24) { k = 'step'; u = (n - 19 + 0.5) / 6; } else if (n >= 7 && n <= 18) { k = 'lift'; u = (n - 7) / 11; } else if (n > 1 && n <= LISTS.length) k = LISTS[n - 1];
    if (!k) e._m225g = null; else if (!f || f.k !== k || (u != null && u < f.u)) { e._m225g = { k, u, p: u, T0: ANIM.T }; if (k === 'step') e._m225l = !e._m225l; } else if (u !== f.u) { f.p = near01(f); f.u = u; f.T0 = ANIM.T; }
  }
  // is its fork over someone, coming down, or ringing? (js/coda.js: nobody knocks on a tomb under that)
  const busy = (e) => { if (!alive(e)) return false; const o = doing(e); return !!o && /^(lift|drive|ring)$/.test(o.k); };

  // ---------------------------------------------------------------- its clock
  // how fast someone is going by their own legs (not shoved, not hauled): cells a second
  const pace = (guest) => { if (guest) { const ps = PS(); return ps && !ps.down ? ps.spd || 0 : 0; } return G.vel ? Math.hypot(G.vel.x, G.vel.y) : 0; };
  // nothing, a stride for a stride, or two for someone running
  function rate(guest) {
    const v = pace(guest); if (v <= B.moves) return 0; const ps = guest ? PS() : null, p = guest ? ps.pp : G.player;
    return v > (2.6 + ((p.attrs && p.attrs.Speed) || 0) / 60) * B.runs ? 2 : 1;
  }

  // ---------------------------------------------------------------- how it goes
  const facing = (e, a) => { e.m222f = a; e.gaze = a; };
  const goes = (u) => { const q = clamp(u / B.at, 0, 1); return q * q * (3 - 2 * q); };   // all at once, and then dead still
  const strides = (e, dist) => dist > B.stop && level(e);
  function stride(e, o, c) {
    const u0 = o.t / o.dur; o.t += c; const s = B.long * (goes(o.t / o.dur) - goes(u0)) * (e.slowed ? 0.6 : 1), a = heading(e), x = e.x, y = e.y;
    if (s > 0) { moveWithSlide(e, Math.cos(a) * s, Math.sin(a) * s, e); if (Math.abs(ground(e.x, e.y) - ground(x, y)) > 0.4) { e.x = x; e.y = y; } }   // (it never leaves its floor)
    if (o.t >= o.dur) { st.strides++; e.m225 = null; }
  }
  // ---------------------------------------------------------------- the fork
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  // what it has begun it finishes, on its own time
  const FORK = {
    drive(e, o) {
      if (o.t < o.dur) return; st.drives++;
      const under = () => { if (Math.hypot(cam().x - o.x, cam().y - o.y) > B.spot || away(e) <= B.close || !level(e)) return; if (blow(e, 9, e.def.dmg[0], e.def.dmg[1], { heavy: true, mute: true }) === 'hit') { st.hits++; say(TX.under, 'bad', 2200); } };
      under(); also(e, under); { const q = typeof partyEnt === 'function' && partyEnt(); if (q && Math.hypot(q.x - e.x, q.y - e.y) > B.close) partyStruck(o.x, o.y, B.spot, e.def.dmg[0], e.def.dmg[1]); }   // (Phase 226) and whoever of yours is under it (js/party.js)
      if (e.stun > 0) return;             // (parried: it is thrown back, and rings nothing)
      act(e, 'ring', { r: 0 }); st.rings++; if (away(e) <= B.far + 1) say(TX.hum, 'warn', 1500);
    },
    ring(e, o) {
      const r0 = o.r || 0, r1 = B.far * clamp((o.t - B.hum) / B.spread, 0, 1); o.r = r1;
      if (r1 > r0) { const hear = () => { const d = away(e); if (d > r0 && d <= r1) note(e); }; hear(); also(e, hear); }
      if (o.t >= o.dur) e.m225 = null;
    },
    chip(e, o) { if (o.t >= o.dur) e.m225 = o.back || null; },
  };
  // the note reaches someone
  function note(e) {
    const c = cam(), g = guestTurn(); if (G.dead || !level(e) || !los(e.x, e.y, c.x, c.y) || hushed(c.x, c.y, g)) return;
    if (pace(g) <= B.moves) { once('past', () => say(TX.past, 'good', 3200)); return; }
    st.knocks++; if (!g) { codaHitFx(e, e.def, true); return; }
    shove(e, B.knock); tellG(TX.knockP, 'bad'); addNoise(1.5); deafN = (deafN + 1) % 1000;
  }
  const hushed = (x, y, g) => { try { return OFFICE221.hushed(x, y) || !!(typeof QUIET224 !== 'undefined' && QUIET224 && QUIET224.hushed(x, y, g)); } catch (e) { return false; } };
  let deafN = 0;                                                   // how many times the note has caught the partner: the guest's page rings its own ears (s225c)

  // ---------------------------------------------------------------- struck, and struck at
  // a swing thrown at it by either of you, whether it lands or not
  function swung(w, x, y, dir) {
    for (const e of G.ents) {
      if (!alive(e) || e.state !== 'chase') continue; const d = Math.hypot(e.x - x, e.y - y); if (d > (w.reach || 1.4) + B.over || Math.abs(normAng(Math.atan2(e.y - y, e.x - x) - dir)) > (w.ranged ? 0.3 : B.arc)) continue;
      const m = mind(e); m.bank = Math.min(B.most, m.bank + B.swing);
    }
  }
  // "Marble. Hit it where it's already cracked: the elbows": a heavy blow has landed. While it is stopped, that is: nobody it is after is moving, and the fork is not on its way down or in the floor
  const heavy = (w) => !!w && ((!!w.blunt && !w.innate && !w.ranged) || w.type === 'glass');
  function struck(e) {
    const m = mind(e), o = e.m225; if (broken(e) || m.c > 0 || (o && /^(drive|ring|chip)$/.test(o.k))) return;
    e.m225c = (e.m225c || 0) + 1; st.chips++; if (e.m225c >= B.chips) { e.m225b = true; e._m225br = BR; e.m225 = null; m.bank = 0; st.arms++; both(TX.arm, 'good'); sfx('hit', { metal: true }, { blunt: true }); return; }
    both(e.m225c === B.chips - 1 ? TX.chip2 : TX.chip, 'good'); act(e, 'chip', { back: o && o.k !== 'chip' ? o : null });   // (the fork stays as far up as it was)
  }
  // fn deals a blow: whichever of them it lands on, with something heavy, is cracked
  function dealt(w, fn) {
    if (!heavy(w) || isGuest() || !G.ents) return fn(); const L = []; for (const e of G.ents) if (alive(e)) L.push(e, e.hp);
    try { return fn(); } finally { for (let i = 0; i < L.length; i += 2) if (L[i].hp < L[i + 1] - 1e-9 && !L[i].dead) { try { struck(L[i]); } catch (err) { warnOnce('struck', err); } } }
  }

  function step(e, dt, dist, see) {
    if (!kindOf(e)) return false; e.cool = 1;                      // (the game's own blow never comes)
    const m = mind(e); let o = e.m225; if (!Number.isFinite(e.m222f)) facing(e, Number.isFinite(e.gaze) ? e.gaze : heading(e));
    const r = rate(guestTurn()); m.c = r; if (o && FORK[o.k]) { m.bank = 0; o.t += dt; FORK[o.k](e, o); return true; }
    const s = Math.min(m.bank, dt), c = r * dt + s; m.bank -= s;
    if (c <= 0) {                                                  // they have stopped, and so has it
      if (o && o.k === 'lift' && o.t > 0.2) once('hangs', () => say(TX.hangs, 'warn', 3200)); return true;
    }
    facing(e, heading(e));
    if (o && o.k === 'lift' && (dist > B.lets || !see || !level(e))) o = e.m225 = null;
    if (!o && !broken(e) && see && dist <= B.near && level(e)) { st.lifts++; act(e, 'lift'); o = e.m225; say(TX.lift, 'warn', 1800); }
    if (!o && strides(e, dist)) { act(e, 'step'); o = e.m225; e._m225l = !e._m225l; once('moves', () => say(TX.moves, 'warn', 3600)); }   // (said as it moves for the first time: it is the whole of the fight)
    if (!o) return true; if (o.k === 'step') { stride(e, o, c); return true; }
    o.t += c; if (o.t >= o.dur) { const a = heading(e), d = Math.min(dist, B.reach); act(e, 'drive', { x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d }); }
    return true;
  }
  // before its step: thrown back or no longer fighting, it loses what it was doing
  function before(e) { if ((e.m225 || (e.m225m && e.m225m.bank)) && (e.stun > 0 || e.state !== 'chase' || e._p12netEnt)) { e.m225 = null; if (e.m225m) e.m225m.bank = 0; } }

  // ---------------------------------------------------------------- asleep: a statue among the statues
  // it does not wander, and does not look into noises. Whoever moves before it, near, wakes it (a blow and a sour tomb do too: js/game.js, js/coda.js)
  function wakes(e) {
    if (e.investigation) delete e.investigation; e.state = 'idle'; const r = e.guard ? B.guard : B.sees, ps = PS(), down = (K.PS() || {}).hostDown;
    const seen = (x, y, g) => pace(g) > B.moves && Math.hypot(x - e.x, y - e.y) < r && los(e.x, e.y, x, y) && !isBehind(e, x, y);
    const h = !down && !disguiseProtects(e) && seen(cam().x, cam().y, false), g = !h && !!ps && !ps.down && seen(ps.x, ps.y, true); if (!h && !g) return;
    e.state = 'chase'; e.alertT = 8; if (g) { e.p19t = 'guest'; e.p19r = 1; } sfx('enemy', e.def, 'alert');
  }

  // ---------------------------------------------------------------- to the ear and the eye, on each page by what it is doing
  // the body is stone (js/audio.js, js/sound207.js); only the fork rings
  function from(e, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  function hear(dt) {
    for (const e of G.ents) {
      if (!kindOf(e)) continue; if (e._m225br > 0) e._m225br -= dt; const o = alive(e) ? doing(e) : null, k = o ? o.k : null, was = e._m225s || { k: null, n: 0 }; if (!o && !was.k) continue; const n = !o ? 0 : k === 'step' ? (o.t / o.dur >= B.at ? 1 : 0) : k === 'ring' ? (o.t >= B.hum ? 1 : 0) : 0;
      if (k === was.k && n === was.n) continue; e._m225s = { k, n }; if (Math.hypot(e.x - cam().x, e.y - cam().y) > 12) continue;
      from(e, () => {
        if (k === 'step') { if (n && typeof STEPS225 === 'undefined') sfx('enemy', e.def, 'step'); }   // (js/steps225.js sounds every foot that comes down)
        else if (k === 'lift' && was.k !== 'lift' && was.k !== 'chip') sfx('enemy', e.def, 'turn');
        else if (k === 'drive') sfx('swing', { twoHanded: true }); else if (k === 'ring' && !n) { sfx('enemy', e.def, 'step'); sfx('hit', { metal: true }, { blunt: true }); sfx('song', 110, 0.9); } else if (k === 'ring') sfx('bell');
      });
    }
  }
  let far = null;                                                  // on a guest's page: { n, s: the spots under the forks that are coming down }
  const spots = () => { if (isGuest()) return far ? far.s : []; const L = []; for (const e of G.ents) if (alive(e) && e.m225 && e.m225.k === 'drive' && Number.isFinite(e.m225.x)) L.push([e.m225.x, e.m225.y]); return L; };
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return; const W = [], P = spots(); for (const e of G.ents) if (alive(e)) { const o = doing(e); if (o && o.k === 'ring') W.push([e, o]); } if (!W.length && !P.length) return;
    const ctx = Engine.ctx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip();
    for (const [x, y] of P) groundRing(ctx, x, y, B.spot, 1, [['#140d06', 2.4, 0.5], ['#d9b26a', 1, 0.8]]);
    for (const [e, o] of W) { const u = (o.t - B.hum) / B.spread; if (u < 0) { if (!GFX.reduceMotion) groundRing(ctx, e.x, e.y, 0.3 + 0.12 * Math.abs(Math.sin(o.t * 22)), 0.7, [['#d9b26a', 1, 0.7]]); continue; } if (u <= 1) { groundRing(ctx, e.x, e.y, Math.max(0.2, B.far * u), 1 - 0.5 * u, [['#5a3f1c', 3, 0.35], ['#f0cf8a', 1.1, 0.85]]); } }
    ctx.restore();
  }

  function reset() { for (const k in told) delete told[k]; far = null; try { for (const e of G.ents) if (kindOf(e)) { e.m225 = e.m225m = e._m225g = e._m225s = e._m225br = e.m222f = null; e.m225b = false; e.m225c = 0; } } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) {
      if (alive(e)) { try { before(e); if ((e.state === 'idle' || e.state === 'investigate') && !(e.stun > 0)) { e.flash = false; wakes(e); return undefined; } } catch (err) { warnOnce('before', err); } }
      return _eu.apply(this, arguments);
    };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) hear(dt); } catch (e) { warnOnce('hear', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    // your swing: its clock from the moment it is thrown; what it lands on, at the strike (js/strike200.js calls this twice)
    const inStrike = () => { try { return !!STRIKE200.st.inStrike; } catch (e) { return false; } };
    const _at = attack; attack = function () {
      const t0 = G.attack.t, w = currentWeapon(), r = dealt(w, () => _at.apply(this, arguments)); try { if (!isGuest() && !inStrike() && t0 <= 0 && G.attack.t > 0) swung(w, cam().x, cam().y, cam().dir); } catch (e) { warnOnce('swung', e); } return r;
    };
    if (typeof partyHit === 'function') { const _ph = partyHit; partyHit = function (o, dmg, big) { if (alive(o) && o.state === 'chase') { const m = mind(o); m.bank = Math.min(B.most, m.bank + B.swing); } return big ? dealt({ type: 'glass' }, () => _ph.apply(this, arguments)) : _ph.apply(this, arguments); }; }   // a companion's blow is its clock too; and Kaelen's arm, brought down with his whole weight, may crack it
    // co-op: the guest's swing, and what it lands on; and on the guest's page its own ears, and the spots under the forks
    const inp = typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.input;
    if (typeof inp === 'function') PARTNER19.input = function (cmd) {
      const ps = cmd && cmd.t === 'attack' ? K.PS() : null, w = ps && ps.pp ? WEAPONS[ps.pp.weapons[ps.pp.weapon]] || WEAPONS.hands : null; if (!w) return inp.apply(this, arguments);
      const r = dealt(w, () => inp.apply(this, arguments)); try { if (r && r.ok) swung(w, ps.x, ps.y, ps.dir); } catch (e) { warnOnce('swung', e); } return r;
    };
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100;
    if (sy && sy.extend) sy.extend('s225c', {
      host: () => { const L = spots(); return deafN || L.length ? [deafN].concat(...L.slice(0, 4).map((q) => q.map(q2))) : 0; },
      guest: (v) => {
        if (!Array.isArray(v) || v.length > 9 || v.length % 2 !== 1 || !v.every((q) => typeof q === 'number' && Number.isFinite(q))) { far = { n: far ? far.n : 0, s: [] }; return; } const was = far; far = { n: v[0], s: [] }; for (let i = 1; i < v.length; i += 2) far.s.push([v[i], v[i + 1]]);
        if (was && far.n && far.n !== was.n) { G.hurtT = 0.45; try { FEEL.deafen(1.9, false); } catch (e) { /* no view feel */ } }
      },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('warden', { step, code, heard, show, LISTS, last: (e) => (broken(e) ? TX.lastBr : TX.last) });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { busy, broken, show, code, heard, reset, kindOf, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.WARDEN225 = WARDEN225;
