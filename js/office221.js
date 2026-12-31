// ============================================================
//  office221 — Phase 221: six of the Office's men, each with a fight of his own.
//
//  The owner, 24 Dec 2026 (18:14): "I do not, if I can help it, [want] as few enemies as possible to have the same attack
//  patterns and moves"; 25 Dec (01:57): "approve all", of the list in story/Game Layer/Phase 220 - The foes ... (for ruling).md.
//  What each man does is that list's, 3 to 8; the books' lines it stands on are quoted there. Every number here is [PROPOSED].
//
//    Cutter-Man    whirls his hook, throws it along the line he saw you on, and hauls you in hand over hand; a short chop when
//                  you arrive. Step aside or put a post in the way and it misses. Hauled, any blade cuts the line. Both his
//                  hands are full while he hauls: strike him then and he drops it.
//    Bosun Teller  fights to a count, on the beat: three light raps, and a full-arm fourth. Parry the fourth and he loses his
//                  count, stands with his lips moving, and has to start again.
//    Outrider      keeps his distance, kneels to aim (the line is fixed a moment before he looses), and then needs three
//                  seconds with his foot in the stirrup. Come on and he gives ground; cornered, he shoves you off with the stock.
//    Hushwarden    lifts his bell and brings it down on the ground: a grey ring three paces across, in which you cannot sing or
//                  hear the others. Struck while it is up, he drops it behind him. Whoever stands where it comes down is hurt by it
//                  (Phase 222, the owner, 25 Dec 04:24: "the hushwarden should hurt the player or players"), and can parry it.
//    Brennick      hardly ever swings first. He turns a blow from the front and answers it. Left alone he grows impatient, and
//                  his own first blow is the only time his guard is open: hold off, sword down, and make him come to you. He turns
//                  with the one he is after, so only a partner gets behind him. Shot, bolt and Song go by his guard.
//    Mallow        a blow he lands is written up: a line ruled through your compass, then a Song, then your own name. Struck
//                  while he writes, he drops the round-book and must pick it up. It all comes back when he falls or you leave.
//
//  How it runs: js/game.js enemyUpdate asks step(e) first. True: he is doing something of his own and the game's step (walk,
//  cooldown, blow) is left out; false: he walks at you as any foe does. What he is doing is e.o221 = { k, t, dur, ... }, never
//  saved, counted in the game's steps. His blows go through damagePlayer inside his own step, so a parry staggers him, a block
//  halves it and the blow shoves you (js/guard.js, js/strike200.js) as with any foe. Rolls are Math.random's, as the game's own
//  blows are: the host's stream for you, the partner's for the partner (js/partner19.js).
//  The pictures are js/men221.js, which asks show(e). The rope, the ring and the ruled line are drawn here, over the view.
//
//  Co-op: the host decides everything. A foe's act goes to the guest with the foe (js/sync19.js, five bits, code()/heard());
//  ropes, rings and what Mallow has struck out go as an extension ('s221'). The guest is hauled by the host moving its traveller.
//
//  OFFICE221.step(e, dt, dist, canSee) · struck(e, w, x, y) · swung(w, guest) · show(e) · code(e) · heard(e, n) · hushed(x, y)
//  · refuses(id, guest) · nameOf(p) · S · G2 · rings · B · TX · reset()
// ============================================================
'use strict';

const OFFICE221 = (() => {
  const B = {
    HOOK: { near: 2.6, far: 7.5, wait: 1.2, stand: 1.5, again: 5, whirl: 0.9, lock: 0.2, speed: 13, reach: 8, catch: 0.42, haul: 2.2, take: 6, dmg: 2, stretch: 0.9, draw: 1.2, max: 5, tie: 12 },
    CHOP: { dur: 1.2, at: 0.75, pic: 0.62, back: 0.35, rest: 0.45, quick: 1.2, lost: 1.1 },   // (Phase 230: 0.9 s from the arm going back to the blow; it was 0.47, and 0.31 for a man just hauled in. at: where in it the blow falls; pic: where in the picture. He rests the less for it)
    BEAT: 0.72, RAP: [2, 4], FOUR: [10, 16], RECOUNT: 2.4, COUNT_REST: 1.0,
    BOW: { near: 2.4, far: 8.5, aim: 1.1, lock: 0.25, shoot: 0.5, load: 3.0, wide: 0.36, dmg: [5, 9], shoveUp: 0.4, shove: 0.5, push: 1.3, pdmg: [1, 3] },
    BELL: { near: 1.9, lift: 1.0, fall: 0.6, at: 0.3, out: 1.2, r: 3, spread: 0.5, last: 4.5, rise: 0.7, rest: 0.7, spill: 1.7, under: 0.8, dmg: [6, 11] },
    CAP: { hold: 1.6, wait: 2.6, turn: 0.25, answer: 0.42, at: 0.35, cut: [4, 8], open: 0.7, press: 0.42, blow: [8, 14], spent: 1.2, signal: 1.0, front: 1.4, reach: 1.75, lunge: 0.7 },
    MAL: { wind: 0.9, stamp: 0.5, at: 0.45, rest: 0.9, write: 1.4, pick: 2.0 },
    BREAK: 0.2, BREAK_STUN: 0.3,   // a blow taking this share of a Cutter-Man's or an Outrider's health breaks what he was winding up
  };
  const TX = {
    whirl: 'The Cutter-Man lets out line and starts to whirl the hook.',
    caught: 'The hook bites into your coat, and he starts to haul. Cut the line, or get something between you.',
    caughtP: 'A Cutter-Man has his hook in your partner.',
    hookMiss: 'The hook goes by you and rings on the ground.', snag: 'The line catches, and goes slack.', cut: 'You cut the line. He staggers with what is left of it.', dropped: 'He drops the line.',
    grapnel: 'grapnel',
    count: 'Bosun Teller taps it off on his fingers: three light, and then the fourth.', lost: 'He stops, lips moving. He has lost his count.',
    aim: 'The Outrider kneels, and the bow comes up.', bolt: 'An outrider\'s bolt', hit: 'A crossbow bolt takes you.', by: 'The bolt goes by you.', load: 'He puts his foot in the stirrup and bends to the string.', stock: 'He shoves you off with the stock.',
    bell: 'The Hushwarden lifts the felted bell in both hands.', under: 'The felted bell comes down on you, and makes no sound at all.', ring: 'The bell comes down on the ground, and a grey silence spreads from it. Inside it you cannot sing.', spill: 'The weight goes over behind him, and the bell with it.', hush: 'You open your mouth inside the grey ring and nothing comes out.',
    aside: 'Brennick turns your blade aside.', tired: 'Brennick has waited long enough. His guard comes open.',
    write: 'Mallow opens his round-book and wets the pencil.', book: 'The round-book goes out of his hand.', ruled: ['He rules a line through your compass.', 'He rules a line through a Song.', 'He rules a line through your name.'],
    gone: 'You reach for the Song, and there is a ruled line where it was.', back: 'What he had struck out comes back to you.',
    compass: 'Your compass', name: '\u2014\u2014\u2014\u2014\u2014\u2014',
    wide: '{0} swings wide.', slip: 'You slip {0}\'s blow.', skid: '{0}\'s blow skids off your armour.',
  };
  const S = { haul: null, out: null, by: null, banner: null, st: { throws: 0, caught: 0, misses: 0, cuts: 0, snags: 0, counts: 0, recounts: 0, shots: 0, shotHits: 0, rings: 0, spills: 0, under: 0, turned: 0, opened: 0, ruled: 0, knocked: 0 } };
  const G2 = { haul: null, out: null, by: null };             // the co-op partner's, on the host's page
  const rings = [];                                            // { x, y, t, map }: the bell's silence on the ground
  let deaf = false, inFoe = 0;                                 // this page's traveller stands in a ring; a foe is taking its step
  let far = null;                                              // on a guest's page: what the host sent { r, l, s }
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('office221: ' + k, e); } catch (_) { /* no console */ } } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null);
  const PS = () => { try { return typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.S && PARTNER19.S.active ? PARTNER19.S : null; } catch (e) { return null; } };
  const guestTurn = () => { const ps = PS(); return !!(ps && ps.pp && G.player === ps.pp); };   // inside js/partner19.js's turn of the partner
  const isGuest = () => { const sy = SY(); return !!(sy && sy.isGuest && sy.isGuest()); };
  const mine = () => (guestTurn() ? G2 : S);
  const tellG = (t, k) => { try { const sy = SY(); if (sy && sy.isHost()) sy.tellGuest(t, k); } catch (e) { /* none */ } };
  const say = (t, k, ms) => { try { if (guestTurn()) tellG(t, k); else msg(t, k || '', ms || 2200); } catch (e) { /* no HUD */ } };
  const sfx = (k, ...a) => { try { Audio_.sfx[k](...a); } catch (e) { /* silent */ } };
  const T1 = (s, a) => s.replace('{0}', a);

  // ---------------------------------------------------------------- what he is doing
  // the acts of each man in the order they are sent to a guest (1 to 31), and how long each lasts there
  const LISTS = {
    marine: ['drop', 'whirl', 'throwHook', 'haul', 'drawIn', 'lost', 'chop', 'chopBack'],
    bosun: ['rap1', 'rap2', 'rap3', 'fourUp', 'fourHit', 'recount'],
    outrider: ['aim', 'shoot', 'load', 'shoveUp', 'shove'],
    hushwarden: ['lift', 'fall', 'rise', 'spill'],
    captain: ['turnAside', 'answer', 'open', 'press', 'spent', 'signal'],
    pressman: ['windStamp', 'stamp', 'write', 'pick'],
  };
  const DUR = { drop: 0.55, whirl: B.HOOK.whirl, throwHook: 0.4, haul: 1, drawIn: 1, lost: B.CHOP.lost, chop: B.CHOP.dur, chopBack: B.CHOP.back, rap1: B.BEAT, rap2: B.BEAT, rap3: 0.48, fourUp: 0.82,   /* (Phase 230: the fourth comes a beat and a half after the third, 0.96 s from the arm going up; it was one beat, 0.6 s) */ fourHit: 0.6, recount: B.RECOUNT,
    aim: B.BOW.aim, shoot: B.BOW.shoot, load: B.BOW.load, shoveUp: B.BOW.shoveUp, shove: B.BOW.shove, lift: B.BELL.lift, fall: B.BELL.fall, rise: B.BELL.rise, spill: B.BELL.spill,
    turnAside: B.CAP.turn, answer: B.CAP.answer, open: B.CAP.open, press: B.CAP.press, spent: B.CAP.spent, signal: B.CAP.signal, windStamp: B.MAL.wind, stamp: B.MAL.stamp, write: B.MAL.write, pick: B.MAL.pick };
  const MOVE = { drawIn: 'haul' };                             // an act shown by another's picture
  const roped = new Set();                                     // the Cutter-Men with a line out
  const act = (e, k, o) => { if (k === 'throwHook') roped.add(e); e.o221 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return true; };
  const rest = (e, s) => { e.o221 = null; e.o221w = s; };       // nothing for a moment: he stands to his guard
  const kindOf = (e) => (e && e.kind === 'enemy' && e.def && LISTS[e.def.office] ? e.def.office : null);   // (a mod's copy of one fights as he does)
  function show(e) {
    if (!kindOf(e)) return null;
    let k, u; const f = e._o221f;
    if (isGuest() && f) { k = f.k; u = (ANIM.T - f.T0) / DUR[k]; } else { const o = e.o221; if (!o || e.stun > 0) return null; k = o.k; u = o.t / o.dur; }
    u = clamp(u, 0, 1); if (k === 'chop') { const a = B.CHOP.at, p = B.CHOP.pic; u = u < a ? p * u / a : p + (1 - p) * (u - a) / (1 - a); }   // (the picture brings the cudgel down where the blow falls)
    return { mv: MOVE[k] || k, u };
  }
  const code = (e) => { const L = LISTS[kindOf(e)], o = e.o221; return L && o && !(e.stun > 0) ? L.indexOf(o.k) + 1 : 0; };
  function heard(e, n) { const L = LISTS[kindOf(e)]; if (!L) return; const k = L[n - 1] || null, f = e._o221f; if (!k) e._o221f = null; else if (!f || f.k !== k) e._o221f = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- the common parts of a blow
  const level = (e) => Math.abs(feetOf(e) - feetOf(G.player)) <= MELEE_RISE;
  const parries = () => { try { return GUARD.state.parried; } catch (e) { return 0; } };
  // a blow thrown now, at whoever he is after: 'air', 'slip', 'turned' (parried) or 'hit'. The game's own rolls (js/game.js)
  function blow(e, reach, lo, hi, o) {
    o = o || {}; const c = Engine.cam, p = G.player, d = e.def, nm = theName(d.name, true);
    sfx('swing', { twoHanded: !!o.heavy });
    if (Math.hypot(c.x - e.x, c.y - e.y) > reach || !level(e)) { if (!o.mute) say(T1(TX.wide, nm), '', 1400); return 'air'; }
    const AR = armorRating(), dodge = p.attrs.Agility / 400 + (p.cls.id === 'corsair' ? 0.08 : 0) + AR * 0.008;
    if (Math.random() <= dodge) { say(AR >= 6 && Math.random() < 0.5 ? T1(TX.skid, nm) : T1(TX.slip, theName(d.name, false)), '', 1500); return 'slip'; }
    const dmg = Math.max(1, rndi(lo, hi) - Math.floor(AR / 4 * (0.6 + Math.random() * 0.4)));
    if (d.press && p.glassed && !guestTurn()) { G.glassLock = 8; say('The proctor strikes your glass with a hand-press tuned to 741. Your arm locks rigid, ringing flat.'.replace('The proctor', nm), 'bad'); sfx('press'); }
    const q = parries(), s0 = e.stun || 0, ps = guestTurn() ? PS() : null; sfx('enemy', d, 'attack');
    damagePlayer(dmg, d.name);
    if (parries() > q || (ps && GUARD230.turns(e, 'guest'))) { if (o.light) e.stun = s0; if (!ps) { try { MOTION10.parry.fire({ x: e.x, y: e.y, kind: 'parry' }); } catch (err) { /* no sparks */ } } return 'turned'; }
    return 'hit';
  }
  // the other traveller too, when something of his falls on both: done after his step (js/partner19.js alsoOn), as a blow is
  const others = [];
  const also = (e, fn) => { if (PS()) others.push([guestTurn() ? 'host' : 'guest', e, fn]); };
  function doOthers() { while (others.length) { const [who, e, fn] = others.shift(); let g = null, was = false, foe = null; try { g = GUARD.state; was = g.inMelee; foe = g.foe; g.inMelee = true; g.foe = e; } catch (err) { g = null; } try { PARTNER19.alsoOn(who, e, fn); } catch (err) { warnOnce('also', err); } finally { if (g) { g.inMelee = was; g.foe = foe; } } } }
  const heading = (e) => Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x);
  const walk = (e, a, k, dt) => moveWithSlide(e, Math.cos(a) * e.def.speed * (e.slowed ? 0.6 : 1) * k * dt, Math.sin(a) * e.def.speed * (e.slowed ? 0.6 : 1) * k * dt, e);
  // whoever he is after is moved by him (hauled in, shoved off), as far as walls let them
  function drag(a, s) {
    const c = Engine.cam, dx = Math.cos(a) * s, dy = Math.sin(a) * s;
    if (!guestTurn()) { if (ground(c.x, c.y) - ground(c.x + dx, c.y + dy) <= 0.5) playerMove(c, dx, dy); return; }   // (never off a ledge)
    // (not solidAt: to it the partner, and the camera standing in for it, are themselves in the way)
    const ps = PS(), m = G.map, r = 0.24, h0 = ground(ps.x, ps.y), free = (x, y) => !m.isBlocked((x - r) | 0, (y - r) | 0) && !m.isBlocked((x + r) | 0, (y - r) | 0) && !m.isBlocked((x - r) | 0, (y + r) | 0) && !m.isBlocked((x + r) | 0, (y + r) | 0) && Math.abs(ground(x, y) - h0) <= STEP_UP && !postAt(x, y, null);
    let x = ps.x, y = ps.y; if (free(x + dx, y)) x += dx; if (free(x, y + dy)) y += dy;
    if (x === ps.x && y === ps.y) return; ps.x = c.x = x; ps.y = c.y = y; try { SY().placeGuest(x, y); } catch (e) { /* none */ }
  }
  function shove(e, tiles, way) {
    const a = way == null ? heading(e) : way;
    if (guestTurn()) { for (let i = 0; i < 6; i++) drag(a, tiles / 6); return; }
    try { STRIKE200.st.push = { ux: Math.cos(a), uy: Math.sin(a), left: tiles }; } catch (err) { drag(a, tiles / 2); }
  }

  // ---------------------------------------------------------------- the Cutter-Man
  const hauling = (R) => !!(R.haul && !R.haul.dead && R.haul.o221 && R.haul.o221.k === 'haul');
  function letGo(e, why) {   // the line is off you
    for (const R of [S, G2]) if (R.haul === e) R.haul = null;
    e.hookT = why === 'cut' ? B.HOOK.tie : B.HOOK.again;
  }
  const HOOK = {
    drop(e, o) { if (o.t >= o.dur) rest(e, 0.1); },
    whirl(e, o, dt, dist, see) {
      if ((o.n = (o.n || 0)) < Math.floor(o.t / 0.3)) { o.n++; sfx('swing', {}); }
      if (!see || dist > B.HOOK.reach) { e.hookT = 1.5; rest(e, 0.2); return; }
      if (o.t < o.dur - B.HOOK.lock || o.a == null) o.a = heading(e);   // (Phase 230: the line he will throw along stops moving a moment before he lets go)
      if (o.t >= o.dur) { S.st.throws++; act(e, 'throwHook', { a: o.a, x: e.x, y: e.y, s: 0.3 }); sfx('swing', { twoHanded: true }); }
    },
    throwHook(e, o, dt) {   // the hook is in the air: along the line he saw you on when he let go
      const c = Engine.cam;
      for (let left = B.HOOK.speed * dt; left > 1e-6;) {
        const s = Math.min(0.15, left); left -= s; o.s += s; o.x = e.x + Math.cos(o.a) * o.s; o.y = e.y + Math.sin(o.a) * o.s;
        if (Math.hypot(c.x - o.x, c.y - o.y) < B.HOOK.catch && level(e)) {
          const q = parries(); damagePlayer(B.HOOK.dmg, theName(e.def.name, true) + '\'s ' + TX.grapnel);
          if (G.dead || parries() > q || mine().haul) { act(e, 'drawIn', { dur: B.HOOK.draw, x: o.x, y: o.y }); return; }
          S.st.caught++; mine().haul = e; if (guestTurn()) say2(TX.caughtP, 'bad'); say(TX.caught, 'bad', 4200);
          act(e, 'haul', { who: guestTurn() ? 'guest' : 'host', L: Math.hypot(c.x - e.x, c.y - e.y), dur: 1 }); return;
        }
        if (o.s >= B.HOOK.reach || G.map.isBlocked(o.x | 0, o.y | 0) || postAt(o.x, o.y, e)) { S.st.misses++; say(TX.hookMiss, '', 1800); act(e, 'drawIn', { dur: B.HOOK.draw, x: o.x, y: o.y }); return; }
      }
    },
    drawIn(e, o, dt) { const k = clamp(1 - dt / Math.max(dt, o.dur - o.t + dt), 0, 1); o.x = e.x + (o.x - e.x) * k; o.y = e.y + (o.y - e.y) * k; if (o.t >= o.dur) { letGo(e); rest(e, 0.2); } },
    haul(e, o, dt, dist) {
      if ((o.who === 'guest') !== guestTurn()) { letGo(e); act(e, 'lost'); return; }   // the one he had is gone (dropped out, or put down by someone else)
      e.p19t = o.who; e.p19r = 1;                               // he keeps hold of the one he has (js/partner19.js)
      const c = Engine.cam, H = B.HOOK;
      if (!los(e.x, e.y, c.x, c.y) || postBetween(e, c)) { S.st.snags++; say(TX.snag, 'good', 2200); letGo(e); act(e, 'lost'); return; }
      o.L = Math.max(0.9, Math.min(o.L, dist + 0.25) - H.haul * dt);
      if (dist > o.L) drag(Math.atan2(e.y - c.y, e.x - c.x), Math.min(dist - o.L, H.take * dt));
      const now = Math.hypot(c.x - e.x, c.y - e.y);
      if (now <= Math.max(1.05, e.def.reach)) { letGo(e); act(e, 'chop', { dur: B.CHOP.quick, quick: true }); return; }
      if (o.t > H.max) { letGo(e); act(e, 'lost'); }
    },
    lost(e, o) { if (o.t >= o.dur) rest(e, 0.2); },
    chop(e, o) { if (!o.hit && o.t >= o.dur * B.CHOP.at) { o.hit = true; const R = o.quick ? 0.35 : 0; blow(e, e.def.reach + R, e.def.dmg[0], e.def.dmg[1]); } if (e.o221 === o && o.t >= o.dur) act(e, 'chopBack'); },
    chopBack(e, o) { if (o.t >= o.dur) rest(e, B.CHOP.rest); },
  };
  // something that stands (a post, a trunk, a crate) on the line between you
  const stands = (q, e) => q.solid && !q.hidden && !q.dead && q !== e && q.kind !== 'enemy' && q.kind !== 'npc' && !q.companion;
  const postAt = (x, y, e) => G.ents.some((q) => stands(q, e) && Math.hypot(q.x - x, q.y - y) < Math.min(0.3, q.radius || 0.3));
  function postBetween(e, c) {
    const dx = c.x - e.x, dy = c.y - e.y, L = Math.hypot(dx, dy); if (L < 1.4) return false;
    for (const q of G.ents) { if (!stands(q, e)) continue; const u = ((q.x - e.x) * dx + (q.y - e.y) * dy) / (L * L); if (u * L < 0.4 || u * L > L - 0.3) continue; if (Math.hypot(e.x + dx * u - q.x, e.y + dy * u - q.y) < Math.min(0.3, q.radius || 0.3)) return true; }
    return false;
  }
  // to the host, whoever's turn it is (inside the partner's, js/partner19.js sends msg() to the guest: those wait for tick)
  const later = [];
  const say2 = (t, k, ms) => { try { if (guestTurn()) later.push([t, k, ms]); else msg(t, k || '', ms || 2600); } catch (e) { /* no HUD */ } };
  const both = (t, k) => { say2(t, k); tellG(t, k); };
  function marine(e, dt, dist, see) {
    if (!e._o221in) { e._o221in = true; if (dist > 1.6) return act(e, 'drop'); }
    if (e.hookT == null) e.hookT = B.HOOK.wait; e.hookT -= dt;
    if (e.hookT <= 0 && see && dist > B.HOOK.near && dist < B.HOOK.far && !mine().haul && level(e) && !postBetween(e, Engine.cam)) { say(TX.whirl, 'warn', 1800); return act(e, 'whirl'); }
    if (dist <= e.def.reach && level(e)) return act(e, 'chop');
    // "They do not chase you. They reel you in" (js/data.js): with the line nearly gathered he stands where he is and waits for it
    return see && e.hookT <= B.HOOK.stand && dist > B.HOOK.near && dist < 6 && !mine().haul && level(e) && !postBetween(e, Engine.cam);
  }

  // ---------------------------------------------------------------- Bosun Teller
  const close = (e, dt, dist, to) => { if (dist > to) walk(e, heading(e), 1, dt); };
  const RAP = (i, next) => (e, o, dt, dist) => {
    close(e, dt, dist, e.def.reach * 0.8);
    if (!o.hit && o.t >= B.BEAT / 2) { o.hit = true; sfx('step', 'wood'); blow(e, e.def.reach + 0.1, B.RAP[0], B.RAP[1], { light: true, mute: true }); }
    if (e.o221 === o && o.t >= o.dur) { if (i < 3 && dist > 3.5) rest(e, 0.4); else act(e, next); }
  };
  const COUNT = {
    rap1: RAP(1, 'rap2'), rap2: RAP(2, 'rap3'), rap3: RAP(3, 'fourUp'),
    fourUp(e, o, dt, dist) { close(e, dt, dist, e.def.reach * 0.8); if (o.t >= o.dur) act(e, 'fourHit'); },
    fourHit(e, o) {
      if (!o.hit && o.t >= 0.14) {
        o.hit = true; S.st.counts++;
        if (blow(e, e.def.reach + 0.15, B.FOUR[0], B.FOUR[1], { heavy: true }) === 'turned') { S.st.recounts++; e.stun = 0; say(TX.lost, 'good', 2600); act(e, 'recount'); return; }
      }
      if (o.t >= o.dur) rest(e, B.COUNT_REST);
    },
    recount(e, o) { if (o.t >= o.dur) rest(e, 0.3); },
  };
  function bosun(e, dt, dist) {
    if (dist > e.def.reach + 0.1 || !level(e)) return false;
    if (!e._o221in) { e._o221in = true; say(TX.count, 'warn', 4000); }
    return act(e, 'rap1');
  }

  // ---------------------------------------------------------------- the Outrider
  const BOW = {
    aim(e, o, dt, dist, see) {
      const W = B.BOW; if (o.t < o.dur - W.lock || o.a == null) o.a = heading(e);
      if (!see || dist < 1.3) { rest(e, 0.1); return; }
      if (o.t >= o.dur) { loose(e, o.a); act(e, 'shoot'); }
    },
    shoot(e, o) { if (o.t >= o.dur) rest(e, 0.1); },
    load(e, o) { if (o.t >= o.dur) { e.o221un = false; rest(e, 0.5); } },
    shoveUp(e, o) { if (o.t >= o.dur) act(e, 'shove'); },
    shove(e, o) {
      if (!o.hit && o.t >= o.dur * 0.3) { o.hit = true; if (blow(e, e.def.reach + 0.35, B.BOW.pdmg[0], B.BOW.pdmg[1]) === 'hit') { shove(e, B.BOW.push); say(TX.stock, 'bad', 1800); } }
      if (e.o221 === o && o.t >= o.dur) rest(e, 0.2);
    },
  };
  // no guard stops a bolt (js/guard.js)
  function unguarded(fn) { let g = null, was = false; try { g = GUARD.state; was = g.inMelee; g.inMelee = false; } catch (e) { g = null; } try { return fn(); } finally { if (g) g.inMelee = was; } }
  function loose(e, a) {
    const c = Engine.cam, p = G.player, dx = c.x - e.x, dy = c.y - e.y, along = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(dx * Math.sin(a) - dy * Math.cos(a));
    e.o221un = true; S.st.shots++; sfx('bow');
    const turned = Math.random() < p.attrs.Agility / 400 + armorRating() * 0.01;
    if (along > 0 && off < B.BOW.wide && los(e.x, e.y, c.x, c.y) && !postBetween(e, c) && !turned) { S.st.shotHits++; unguarded(() => damagePlayer(rndi(B.BOW.dmg[0], B.BOW.dmg[1]), TX.bolt)); if (!guestTurn()) G.hurtT = 0.3; say(TX.hit, 'bad', 2200); } else say(TX.by, '', 1800);
  }
  function outrider(e, dt, dist, see) {
    const W = B.BOW, a = heading(e) + Math.PI;
    if (!see || dist > W.far || (dist > W.near && postBetween(e, Engine.cam))) return false;   // he comes on until he has a clear shot
    if (dist < W.near) {                                        // he gives ground when you come on; cornered, he uses the stock
      const x = e.x, y = e.y; walk(e, a, 0.95, dt); e._o221b = true;
      if (Math.hypot(e.x - x, e.y - y) > e.def.speed * dt * 0.35) return true;
      return dist <= e.def.reach + 0.25 ? act(e, 'shoveUp') : true;
    }
    if (e.o221un) { say(TX.load, 'good', 1800); return act(e, 'load'); }
    say(TX.aim, 'warn', 1500); return act(e, 'aim');
  }

  // ---------------------------------------------------------------- the Hushwarden
  const BELL = {
    lift(e, o) { if (o.t >= o.dur) act(e, 'fall', { a: heading(e) }); },
    fall(e, o) {
      const W = B.BELL;
      if (!o.hit && o.t >= o.dur * W.at) {
        o.hit = true; const x = e.x + Math.cos(o.a) * W.out, y = e.y + Math.sin(o.a) * W.out;   // (out in front of him, along the way he faced as he let it go)
        rings.push({ x, y, t: 0, map: G.mapId }); if (rings.length > 4) rings.shift(); S.st.rings++;
        const under = () => { if (Math.hypot(Engine.cam.x - x, Engine.cam.y - y) > W.under || !level(e)) return; if (blow(e, 9, W.dmg[0], W.dmg[1], { heavy: true, mute: true }) === 'hit') { S.st.under++; say(TX.under, 'bad', 2600); } };
        under(); also(e, under);                                  // whoever stands where it lands, both of you if both do
        sfx('quiet'); say(TX.ring, 'bad', 3200); try { HUNTERS13.startWave(x, y); } catch (err) { /* no wave */ }
      }
      if (e.o221 === o && o.t >= o.dur) act(e, 'rise');
    },
    rise(e, o) { if (o.t >= o.dur) rest(e, B.BELL.rest); },
    spill(e, o) { if (o.t >= o.dur) rest(e, 0.4); },
  };
  function hushwarden(e, dt, dist, see) { if (dist > B.BELL.near || !see || !level(e)) return false; say(TX.bell, 'warn', 1600); return act(e, 'lift'); }
  const ringR = (r) => B.BELL.r * clamp(r.t / B.BELL.spread, 0, 1);
  const allRings = () => (isGuest() && far ? far.r : rings);
  function hushed(x, y) { for (const r of allRings()) if (Math.hypot(x - r.x, y - r.y) < ringR(r)) return true; return false; }

  // ---------------------------------------------------------------- Outrider-Captain Brennick
  const SABRE = {
    turnAside(e, o) { if (o.t >= o.dur) act(e, 'answer'); },
    answer(e, o) { if (!o.hit && o.t >= o.dur * B.CAP.at) { o.hit = true; blow(e, B.CAP.reach, B.CAP.cut[0], B.CAP.cut[1]); } if (e.o221 === o && o.t >= o.dur) rest(e, 0); },
    open(e, o, dt, dist) { close(e, dt, dist, 1.1); if (o.t >= o.dur) act(e, 'press', { from: 0 }); },
    press(e, o, dt, dist) { close(e, dt * 1.6, dist, 0.9); if (!o.hit && o.t >= o.dur * 0.5) { o.hit = true; blow(e, B.CAP.reach, B.CAP.blow[0], B.CAP.blow[1], { heavy: true }); } if (e.o221 === o && o.t >= o.dur) act(e, 'spent'); },
    spent(e, o) { if (o.t >= o.dur) rest(e, 0); },
    signal(e, o) { if (o.t >= o.dur) rest(e, 0); },
  };
  function captain(e, dt, dist, see) {
    const W = B.CAP, r0 = e.rallyT; try { if (e.def.rally) wildsExtra(e, dt, dist, see); } catch (err) { warnOnce('rally', err); }   // the lantern swung twice: his men turn your way (js/wilds.js)
    if (r0 != null && e.rallyT > r0 && dist > 3 && partyNear(e)) return act(e, 'signal');
    if (dist > W.hold || !level(e)) { if (dist > W.hold + 1) e.o221p = 0; return false; }
    waiting.add(e); e.o221p = (e.o221p || 0) + dt;                              // sword down: every swing of yours, at him or at nothing, starts it again (swung)
    if (e.o221p >= W.wait) { e.o221p = 0; S.st.opened++; say(TX.tired, 'warn', 2200); return act(e, 'open'); }
    return true;                                                // he stands to his guard, and waits
  }
  const waiting = new Set();                                    // the captains standing to their guard
  const nearest = (e) => { const ps = PS(), d = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y); return ps ? Math.min(d, Math.hypot(ps.x - e.x, ps.y - e.y)) : d; };   // to either traveller
  const partyNear = (e) => G.ents.some((o) => o.party && o !== e && !o.dead && !o.hidden);
  // a blow about to land on him (js/game.js attack, js/partner19.js partnerAttack): true if he turns it
  function struck(e, w, x, y) {
    if (kindOf(e) !== 'captain' || e.dead || e.state !== 'chase' || e.stun > 0 || (w && w.ranged)) return false;
    const k = e.o221 && e.o221.k; if (k === 'open' || k === 'press' || k === 'spent' || k === 'signal') return false;
    if (Math.abs(normAng(Math.atan2(y - e.y, x - e.x) - (e.o221f == null ? lookOf(e) : e.o221f))) > B.CAP.front) return false;   // not the one he is after, and not in front of him: a partner's blow at his back
    S.st.turned++; e.o221p = 0; sfx('hit', { metal: true }, w && w.blunt ? { blunt: true } : {});
    try { if (guestTurn0(x, y)) tellG(TX.aside, 'warn'); else msg(TX.aside, 'warn', 1600); } catch (err) { /* no HUD */ }
    if (k !== 'turnAside' && k !== 'answer') act(e, 'turnAside');
    return true;
  }
  const guestTurn0 = (x, y) => { const ps = PS(); return !!(ps && ps.x === x && ps.y === y); };

  // ---------------------------------------------------------------- Pressman Mallow
  const TRADE = {
    windStamp(e, o) { if (o.t >= o.dur) act(e, 'stamp'); },
    stamp(e, o) {
      if (!o.hit && o.t >= o.dur * B.MAL.at) { o.hit = true; o.landed = blow(e, e.def.reach + 0.1, e.def.dmg[0], e.def.dmg[1], { heavy: true }) === 'hit'; if (o.landed && !G.dead) enemyHitFx(e, e.def); }
      if (e.o221 === o && o.t >= o.dur) { if (o.landed && nextLine(mine())) { say(TX.write, 'warn', 1600); act(e, 'write', { who: guestTurn() ? 'guest' : 'host' }); } else rest(e, B.MAL.rest); }
    },
    write(e, o) { if (o.t >= o.dur) { rule(e, o.who === 'guest' ? G2 : S); rest(e, 0.4); } },
    pick(e, o) { if (o.t >= o.dur) rest(e, 0.3); },
  };
  function pressman(e, dt, dist) { return dist <= e.def.reach && level(e) ? act(e, 'windStamp') : false; }
  // the next thing he can rule out for this one: 0 the compass, 1 a Song (the last learned, if any is known), 2 the name
  function nextLine(R) { const o = R.out; if (!o) return 1; if (!o.song && songFor(R)) return 2; return o.name ? 0 : 3; }
  const songFor = (R) => { const p = R === G2 ? (PS() || {}).pp : G.player, L = ((p && p.songs) || []).filter((s) => s !== 'murmur' && SONGS[s]); return L.length ? L[L.length - 1] : null; };
  function rule(e, R) {
    const n = nextLine(R); if (!n) return; R.out = R.out || { compass: true }; R.by = e; S.st.ruled++;
    let what = TX.compass; if (n === 2) { R.out.song = songFor(R); what = SONGS[R.out.song].name || R.out.song; } if (n === 3) { R.out.name = true; what = ((R === G2 ? (PS() || {}).pp : G.player) || {}).name || ''; }
    sfx('press'); if (R === G2) tellG(TX.ruled[n - 1], 'bad'); else { msg(TX.ruled[n - 1], 'bad', 3500); S.banner = { t: 0, what }; }
  }
  function giveBack(R, quiet) { if (!R.out) return; R.out = null; R.by = null; if (R === S) S.banner = null; if (!quiet) { if (R === G2) tellG(TX.back, 'good'); else say2(TX.back, 'good'); } }
  const outNow = () => (isGuest() ? (far && far.s) || null : S.out);
  const refuses = (id, guest) => { const o = guest ? G2.out : outNow(); return !!(o && o.song === id); };
  const nameOf = (p) => { const o = outNow(); return o && o.name ? TX.name : p.name; };

  // ---------------------------------------------------------------- his step, and what breaks it
  const KINDS = { marine: [marine, HOOK], bosun: [bosun, COUNT], outrider: [outrider, BOW], hushwarden: [hushwarden, BELL], captain: [captain, SABRE], pressman: [pressman, TRADE] };
  function step(e, dt, dist, see) {
    const kind = kindOf(e), K = KINDS[kind]; if (!K) return false;
    e.cool = 1; e.o221f = heading(e); e._o221b = false;          // (the game's own cooldown never runs: every blow of his is one of these)
    if (e.o221) { const o = e.o221; o.t += dt; K[1][o.k](e, o, dt, dist, see); return true; }
    if (e.o221w > 0) { e.o221w -= dt; if (dist <= e.def.reach + 0.6 || kind === 'outrider') return true; }
    return !!K[0](e, dt, dist, see);
  }
  // before his step: has he been hurt, staggered or lost you since the last?
  function before(e) {
    const f = e.hpMax > 0 ? e.hp / e.hpMax : 1, lost = e._o221hp == null ? 0 : e._o221hp - f; e._o221hp = f;
    const o = e.o221; if (!o) return;
    if (lost > 1e-4) {
      const kind = kindOf(e);
      if (kind === 'hushwarden' && o.k === 'lift') { S.st.spills++; e.stun = 0; both(TX.spill, 'good'); act(e, 'spill'); return; }
      if (kind === 'pressman' && o.k === 'write') { S.st.knocked++; e.stun = 0; both(TX.book, 'good'); act(e, 'pick'); return; }
      if (kind === 'marine' && /^(whirl|throwHook|haul|drawIn)$/.test(o.k)) { both(TX.dropped, 'good'); letGo(e); act(e, 'lost'); return; }
      if (kind === 'outrider' && o.k === 'load' && nearest(e) < B.BOW.near) { rest(e, 0); return; }   // struck by someone beside him: he leaves the string and gives ground
      if ((kind === 'marine' || kind === 'outrider') && !o.hit && /^(chop|aim|shoveUp)$/.test(o.k) && lost >= B.BREAK) { e.o221 = null; e.stun = Math.max(e.stun || 0, B.BREAK_STUN); return; }
    }
    if (e.stun > 0 || e.state !== 'chase' || e._p12net > 0) { if (o.k === 'haul' || o.k === 'throwHook') letGo(e); e.o221 = null; }
  }
  // (Phase 230) when he stands open: a blow cannot miss him, and counts half as much again (js/blow230.js asks)
  const OPEN = { hushwarden: /^(lift|spill)$/, bosun: /^recount$/, captain: /^spent$/, pressman: /^(write|pick)$/, outrider: /^load$/, marine: /^lost$/ };
  const open = (e) => { const o = e.o221, R = OPEN[kindOf(e)]; return !!(o && R && R.test(o.k)); };
  // a swing thrown (whether or not it finds anyone): hauled, a blade cuts the line
  function swung(w, guest) {
    if (w && !w.ranged) for (const e of waiting) { if (gone(e) || e.state !== 'chase') waiting.delete(e); else e.o221p = 0; }
    const R = guest ? G2 : S; if (!hauling(R) || !w || w.ranged || w.blunt || w.innate) return false;
    const e = R.haul; S.st.cuts++; letGo(e, 'cut'); act(e, 'lost'); sfx('swing', {}); if (guest) tellG(TX.cut, 'good'); else say2(TX.cut, 'good'); return true;
  }
  function reset() {
    try { for (const e of G.ents) if (kindOf(e)) { e.o221 = null; e.o221w = 0; e.o221p = 0; e._o221f = null; } } catch (err) { /* no world */ }
    S.haul = G2.haul = null; roped.clear(); waiting.clear(); later.length = others.length = 0; deaf = false; giveBack(S, true); giveBack(G2, true); rings.length = 0; far = null;
  }
  const gone = (e) => !e || e.dead || e.hidden || G.ents.indexOf(e) < 0;
  function tick(dt) {
    doOthers(); while (later.length) say2(...later.shift());
    if (isGuest()) { if (far) for (const r of far.r) r.t += dt; } else {
      far = null;
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > B.BELL.last || rings[i].map !== G.mapId) rings.splice(i, 1); }
      for (const R of [S, G2]) { if (R.haul && gone(R.haul)) R.haul = null; if (R.out && gone(R.by)) giveBack(R); }
      if (!PS()) { G2.haul = null; G2.out = G2.by = null; }
    }
    if (S.banner && (S.banner.t += dt) > 3) S.banner = null;
    deaf = allRings().length > 0 && hushed(Engine.cam.x, Engine.cam.y);
    if (deaf) { if (!(G.mutedT > 0)) sfx('quiet'); G.mutedT = Math.max(G.mutedT || 0, 0.25); }
  }

  // ---------------------------------------------------------------- drawn over the view: the rope, the ring, the ruled line
  // a point of the world on the 320 x 150 view, by either renderer: { x, y, depth } or null
  const FI = { ok: false };
  function toView(x, y, z) {
    try { if (typeof R3D === 'object' && R3D && R3D.active()) return R3D.project(x, y, z); } catch (e) { return null; }
    if (!FI.ok) return null; const sx = x - FI.x, sy = y - FI.y, inv = 1 / (FI.px * FI.dy - FI.dx * FI.py), X = inv * (FI.dy * sx - FI.dx * sy), Y = inv * (-FI.py * sx + FI.px * sy); if (Y <= 0.1) return null;
    return { x: FI.w / 2 * (1 + X / Y) / FI.S, y: (FI.hz + (FI.z - z) * FI.h / Y) / FI.S, depth: Y };
  }
  const ground = (x, y) => { try { return G.map.lvls || G.map.smooth ? G.map.groundAt(x, y) : 0; } catch (e) { return 0; } };
  // the lines that are out: [his hand x, y, the hook x, y, who it is in: 0 nobody, 1 the host, 2 the guest]
  function lines() {
    if (isGuest()) return far ? far.l : []; const out = [];
    for (const e of roped) { const o = !gone(e) ? e.o221 : null; if (!o || !/^(throwHook|haul|drawIn)$/.test(o.k)) { roped.delete(e); continue; } if (o.k === 'throwHook' || o.k === 'drawIn') out.push([e.x, e.y, o.x, o.y, 0]); else if (o.k === 'haul') { const g = o.who === 'guest', ps = PS(); out.push([e.x, e.y, g && ps ? ps.x : Engine.cam.x, g && ps ? ps.y : Engine.cam.y, g ? 2 : 1]); } }
    return out;
  }
  function drawRope(ctx, L) {
    const me = isGuest() ? 2 : 1, a = Math.atan2(L[3] - L[1], L[2] - L[0]), hx = L[0] + Math.cos(a) * 0.25, hy = L[1] + Math.sin(a) * 0.25;
    const A = toView(hx, hy, ground(L[0], L[1]) + 0.62); if (!A) return;
    let Z; if (L[4] === me) Z = { x: VW / 2 + 12, y: VIEW_H + 4, depth: 0.4 }; else { const z = ground(L[2], L[3]) + (L[4] ? 0.55 : 0.5); Z = toView(L[2], L[3], z); if (!Z) return; }
    if (!L[4] || L[4] !== me) { try { if (Engine.depthAt(clamp(A.x, 0, VW - 1), clamp(A.y, 0, VIEW_H - 1)) < A.depth - 0.5) return; } catch (e) { /* no depth: drawn */ } }
    const taut = L[4] ? 2 : 7, mx = (A.x + Z.x) / 2, my = (A.y + Z.y) / 2 + taut, w = (d) => clamp(1.7 / Math.max(0.5, d), 0.45, 2.2), wa = w(A.depth), wz = L[4] === me ? 2.4 : w(Z.depth);
    let px = A.x, py = A.y;
    for (const [col, k] of [['#1c140c', 1.7], ['#a5834f', 1]]) { ctx.strokeStyle = col; px = A.x; py = A.y; for (let i = 1; i <= 14; i++) { const u = i / 14, v = 1 - u, x = v * v * A.x + 2 * u * v * mx + u * u * Z.x, y = v * v * A.y + 2 * u * v * my + u * u * Z.y; ctx.lineWidth = (wa + (wz - wa) * u) * k; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); px = x; py = y; } }
    if (L[4] === me) return;
    const s = clamp(9 / Math.max(0.6, Z.depth), 1.6, 9), b = Math.atan2(Z.y - my, Z.x - mx);   // the hook: a shank and three flukes
    ctx.save(); ctx.translate(Z.x, Z.y); ctx.rotate(b); for (const [col, k] of [['#15110d', 1], ['#6d6256', 0.5]]) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.6, s * 0.34 * k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s, 0); for (const q of [-1, 0, 1]) { ctx.moveTo(s, 0); ctx.quadraticCurveTo(s * 1.25, q * s * 0.55, s * 0.55, q * s * 0.75); } ctx.stroke(); } ctx.restore();
  }
  // a ring on the ground: cols is [[colour, width, strength], ...]
  function groundRing(ctx, x, y, R, fade, cols) {
    const P = [], z = ground(x, y) + 0.01;
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, p = toView(x + Math.cos(a) * R, y + Math.sin(a) * R, z); let ok = !!p; if (ok) { try { if (p.x >= 0 && p.x < VW && p.y >= 0 && p.y < VIEW_H && Engine.depthAt(p.x, p.y) < p.depth - 0.45) ok = false; } catch (e) { /* no depth */ } } P.push(ok ? [p.x, p.y, p.depth] : null); }
    for (const [col, w, al] of cols) {
      ctx.strokeStyle = col; ctx.globalAlpha = al * fade; ctx.lineWidth = w; ctx.beginPath(); let on = false;
      for (let i = 0; i < P.length; i++) { const q = P[i], p = i ? P[i - 1] : null; if (!q || (p && Math.abs(p[0] - q[0]) > 120)) { on = false; if (!q) continue; } if (on) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); on = true; }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawRing(ctx, r) { const R = ringR(r); if (R >= 0.05) groundRing(ctx, r.x, r.y, R, clamp((B.BELL.last - r.t) / 0.8, 0, 1), [['#d8d6de', 3.4, 0.2], ['#c9c7d2', 1, 0.7]]); }
  const rulesOver = (ctx, x, y, w, u) => { ctx.strokeStyle = '#0c0907'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + 0.6); ctx.lineTo(x + w * u, y - 0.6); ctx.stroke(); ctx.strokeStyle = '#7f86a8'; ctx.lineWidth = 0.7; ctx.stroke(); };
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return;
    const ctx = Engine.ctx, L = lines(), RR = allRings(), o = outNow(); if (!L.length && !RR.length && !o && !S.banner) return;
    S.st.draws = (S.st.draws || 0) + 1; ctx.save(); ctx.lineCap = 'round';
    if (L.length || RR.length) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); for (const r of RR) drawRing(ctx, r); for (const l of L) drawRope(ctx, l); ctx.restore(); }
    if (o) {   // the compass: nothing on it, and a line through it
      const ph = typeof PHONE131 === 'object' && PHONE131 && PHONE131.full() ? PHONE131.vis() : null, x = ph ? 112 : 228, y = ph ? ph.y0 + 3 : VIEW_H + 5, w = ph ? 96 : 86, h = ph ? 9 : 14;
      ctx.fillStyle = '#14100c'; ctx.fillRect(x, y, w, h); rulesOver(ctx, x + 3, y + h / 2, w - 6, 1);
    }
    const b = S.banner; if (b) { const u = typeof GFX !== 'undefined' && GFX.reduceMotion ? 1 : clamp((b.t - 0.3) / 0.6, 0, 1); ctx.globalAlpha = clamp((3 - b.t) / 0.5, 0, 1); ctx.font = '13px "Alegreya SC", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(b.what).width + 10; ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillText(b.what, VW / 2 + 0.8, 46.8); ctx.fillStyle = '#d9cfb4'; ctx.fillText(b.what, VW / 2, 46); rulesOver(ctx, VW / 2 - w / 2, 46, w, u); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- wired
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (!e.dead && kindOf(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } inFoe++; try { return _eu.apply(this, arguments); } finally { inFoe--; } };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.map && G.player && G.state === 'play') tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _at = attack; attack = function () { try { if ((S.haul || waiting.size) && !G.dead && G.state === 'play' && (typeof STRIKE200 !== 'object' || STRIKE200.st.inStrike || !STRIKE200.S.on || (typeof ARMS12 === 'object' && ARMS12.dualActive() && G.attack.t <= 0 && G.song.t <= 0))) swung(currentWeapon(), false); } catch (e) { warnOnce('swung', e); } return _at.apply(this, arguments); };
    const _cs = castSong; castSong = function (id) { if (refuses(id, false)) { say2(TX.gone, 'bad'); return undefined; } return _cs.apply(this, arguments); };
    const _dh = drawHUD; drawHUD = function () { const r = _dh.apply(this, arguments); try { draw(); } catch (e) { warnOnce('draw', e); } return r; };
    for (const k of ['loadMap', 'restoreGame']) { if (k === 'loadMap') { const _f = loadMap; loadMap = function () { reset(); return _f.apply(this, arguments); }; } else { const _f = restoreGame; restoreGame = function () { reset(); return _f.apply(this, arguments); }; } }
    // (a foe's alarm, its groan, its step, its weapon drawn back: inside the ring you hear none of them)
    if (typeof Audio_ !== 'undefined' && Audio_.sfx) for (const k of ['enemy', 'swing', 'step', 'bow']) {
      const _s = Audio_.sfx[k]; if (typeof _s !== 'function') continue;
      const w = Audio_.sfx[k] = function () { return deaf && (k === 'enemy' || inFoe) ? undefined : _s.apply(this, arguments); };
      for (const h of ['_orig', '_test', '_p13h', '_p16d']) if (h in _s) Object.defineProperty(w, h, { configurable: true, enumerable: true, get: () => _s[h], set: (v) => { _s[h] = v; } });   // the inner wrappers' hooks handed on (js/house13.js, js/deep16.js), as js/longnight17.js does
    }
    if (typeof COMPASS97 === 'object' && COMPASS97) for (const k of ['seen', 'spoken']) { const _f = COMPASS97[k]; COMPASS97[k] = function () { const o = outNow(); return o ? (k === 'seen' ? [] : '') : _f.apply(this, arguments); }; }
    if (typeof OBJ131 === 'object' && OBJ131) for (const k of ['drawOn', 'spoken']) { const _f = OBJ131[k]; if (typeof _f === 'function') OBJ131[k] = function () { return outNow() ? (k === 'spoken' ? '' : null) : _f.apply(this, arguments); }; }
    if (typeof Engine !== 'undefined' && Engine.addPostHook) Engine.addPostHook((F) => { try { const c = F.cam; FI.x = c.x; FI.y = c.y; FI.z = c.z == null ? 0.5 : c.z; FI.w = F.w; FI.h = F.h; FI.S = F.S || 1; FI.hz = F.horizon; FI.dx = F.dirX; FI.dy = F.dirY; FI.px = F.planeX; FI.py = F.planeY; FI.ok = true; } catch (e) { FI.ok = false; } }, 991);
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100;
    if (sy && sy.extend) sy.extend('s221', {
      host: () => { const L = lines(); return rings.length || L.length || G2.out ? { r: rings.map((r) => [q2(r.x), q2(r.y), q2(r.t)]), l: L.slice(0, 6).map((l) => l.map(q2)), s: G2.out ? [1, G2.out.song || '', G2.out.name ? 1 : 0] : 0 } : 0; },
      guest: (v) => {
        const N = (a, n) => Array.isArray(a) && a.length === n && a.every((x) => typeof x === 'number' && Number.isFinite(x)), was = far && far.s;
        far = v && typeof v === 'object' ? { r: (Array.isArray(v.r) ? v.r : []).slice(0, 4).filter((a) => N(a, 3)).map((a) => ({ x: a[0], y: a[1], t: a[2] })), l: (Array.isArray(v.l) ? v.l : []).slice(0, 6).filter((a) => N(a, 5)), s: Array.isArray(v.s) ? { compass: true, song: typeof v.s[1] === 'string' && SONGS[v.s[1]] ? v.s[1] : null, name: v.s[2] === 1 } : null } : null;
        const s = far && far.s; if (s && (!was || was.song !== s.song || was.name !== s.name)) S.banner = { t: 0, what: s.name ? G.player.name : s.song ? SONGS[s.song].name || s.song : TX.compass };
      },
    });
  }
  // (Phase 222) the parts of a foe's own fight, for the other foes that have one (js/machines222.js, js/church223.js)
  const kit = { blow, heading, walk, drag, shove, level, parries, guestTurn, isGuest, say, say2, both, tellG, also, unguarded, toView, ground, groundRing, postAt, PS, SY, sfx, clamp };
  const api = { kit, step, open, struck, swung, show, code, heard, hushed, refuses, nameOf, reset, S, G2, rings, B, TX, LISTS, DUR, lines };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.OFFICE221 = OFFICE221;
