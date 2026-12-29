// ============================================================
//  unended226 — Phase 226: the Unended Office: five parts, always in the same order, and a close it cannot sing alone.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; 25 Dec: "approve all" (Phase 220, 18). The thing is ours (the ruling of 23 Nov 2026: "this is every funeral
//  office ever sung there, still going"); the office is the books': "it was in five parts and one coda, and it was not a beautiful
//  song. It was a working song" (Book One, l.6046). Its first two parts have the names Book Two gives them (Part Two, l.286, 288).
//  Every act and number is [PROPOSED].
//
//    It never stands and swings. While Lyra sings (45 s, js/coda.js) no blow counts, and it goes through its parts, nine seconds each:
//      1  for the one who is gone   its tatters draw in, and so does the floor: you are drawn to it, and its hands close on whoever
//                                   arrives. A pillar between you, or walking against it, and you do not arrive.
//      2  for the one who is left   the bell turns from you to Lyra, and it goes for her. It never harms her; if it reaches her she
//                                   breaks off for four seconds, three times at the most, and the coda is that much later. "HOLD IT
//                                   OFF ME" (js/data.js): stand in its way, and it stops at you.
//      3  the naming                "Third part. The naming" ... "and the thing came closer with every one" (l.6080). One name,
//                                   sung four times, "which is what the naming is", a long stride at each, and at the end its hands come together where it stands. Give ground.
//      4  the lowering              it bows, goes down through the floor (the act is [PROPOSED]; the words are lent by the office's close,
//                                   "the long low close that goes under the floor", l.6044, which is not this part), and comes up where you were when it went down.
//      5  the covering              the lamps dip, and the shroud goes over the whole choir. In the dark it reaches everyone; in the
//                                   light of a corner lamp, or beside Lyra, nobody.
//    Then "it's a two-voice part" (l.6084), and it has no second voice: it waits. The first time Lyra sings the coda, and from then on
//    blows count. After that it begins again from the first part, a little quicker ("Once for the dead. And once in case", Book Two,
//    Part Two, l.294), and waits five seconds after each fifth part. Then its second part is a turned back: she has sung, and nothing
//    it does to her is worth anything to it.
//
//  How it runs: as js/dirge225.js, with the parts borrowed from OFFICE221.kit, signed in to js/fights225.js. Until the coda the place in
//  the order is read off js/coda.js's own count (G.flags.coda_t), so a save, a stagger or a net never puts it out: what it lost, it lost.
//  What it is doing is e.m226 = { k, t, dur, ... }, what it has in mind e.m226m; neither is saved. How often Lyra has broken off is
//  G.flags.coda_broke. Aurel Sant (js/church223.js) has a fixed order too: his answers are high, low and wide. These are place, and Lyra.
//  Chance is in the harm, and in whether a blow is slipped, and in nothing else.
//  Co-op: the host decides. It draws, closes on, comes up under and covers both of you; either of you may stand before Lyra. The act goes
//  in the foe's five bits; whether it is quick, whose name it sings, and where it is coming up, in the extension 's226a'.
//  For the pictures: u runs evenly from 0 to 1 over DUR[k]. `left`: 0 to 1 is the turning, and it stays at 1 while it goes. `lower`: it is
//  under the floor from SUNK on. `rise`: it strikes at UP. `name`: four strides, one in each quarter. `close`: the hands meet at MEET.
//
//  UNENDED226.holds() · shield(e) · under(e) · show(e) · code(e) · heard(e, n) · lit(x, y) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const UNENDED226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, heading, drag, shove, also, level, guestTurn, isGuest, tellG, unguarded, toView, ground, groundRing, SY, sfx, clamp } = K;
  const B = {
    part: 9, parts: 5, song: 45, quick: 0.8, wait: 5,              // seconds a part takes; how much of that when it begins again; how long it waits for the second voice
    draw: 1.2, pull: 3, hard: 2.6, far: 10, grabs: 1.2,            // the tell, how long the floor goes, how fast (cells a second: slower than a walk), how far off it is felt, how near is arriving
    turn: 1.0, comes: 4.2, slow: 1.3, fast: 3.2, near: 1.4, way: 1.3, arc: 0.95, broken: 4, times: 3, back: 2,   // to Lyra: the tell, seconds it means to take, its least and greatest pace, how near is reaching her; how near and how squarely someone stands in its way; how long she breaks off, how often; how far it draws off again
    say: 1.2, names: 4, stride: 1.4, reach: 1.75,
    bow: 1.0, sink: 0.6, below: 0.8, up: 0.45, out: 1.05, spot: 0.9,
    dip: 1.6, dark: 1.6, touch: 0.7, touches: 4, lifts: 0.5, lamp: 1.9, lyra: 1.6,   // the lamps dip, the dark comes on, and then it reaches: so often, so far apart; how far a lamp's light, and hers, will do
    hands: [18, 26], rise: [14, 22], cold: [7, 11], close: 0.9, meet: 0.45,
    pace: 0.7, stop: 1.6,
  };
  const TX = {
    part: ['The first part, for the one who is gone. It draws you in. Get a pillar between you.',
      'The second part, for the one who is left. The bell turns from you to Lyra. Stand in its way.',
      'The third part. The naming. One name, four times, and a stride at each. Give ground.',
      'The fourth part. It goes down through the floor. When it is gone, move.',
      'The fifth part, the covering. The lamps dip. Get into the light of one, or beside Lyra.'],
    again: ['The first part, over again. It draws you in.', 'The second part. The bell turns to Lyra, and its back to you.', 'The third part. One name, four times. Give ground.', 'The fourth part. When it is gone, move.', 'The fifth part. The lamps dip. Get to one.'],
    closes: 'The hands close on you, a great many of them, and none of them warm.', shut: 'Its hands come together on nothing.',
    stops: 'It stops at you. It will not go through anybody to get to her.', broke: 'It has reached Lyra. She breaks off, and has to find her place again.', brokeP: 'It bends its bell to Lyra and sings her the second part. She does not answer it.',
    under: 'It is under the floor. There is nothing there to hit.', up: 'It comes up through the floor where you were standing.',
    cold: 'The shroud goes over you, and it is cold, and there is no end to it.', src: 'The shroud',
    waits: 'The fifth part ends. It stands with its bell bowed, and waits for a second voice. Strike now.',
  };
  const LISTS = ['gone', 'left', 'name', 'lower', 'rise', 'cover', 'wait', 'close'];
  const DUR = { gone: B.draw + B.pull, left: B.turn, name: B.say * B.names, lower: B.bow + B.sink + B.below, rise: B.up + B.out, cover: B.dip + B.dark + B.touch * (B.touches - 1) + B.lifts, wait: B.wait, close: B.close };
  const SUNK = (B.bow + B.sink) / DUR.lower, UP = B.up / DUR.rise, MEET = B.meet / B.close;
  // the order: in each part, what it begins and when
  const ORDER = [[[0.3, 'gone']], [[0.2, 'left']], [[0.5, 'name']], [[0.3, 'lower'], [4.6, 'lower']], [[0.4, 'cover']]];
  const NEEDS = { gone: DUR.gone, left: 3, name: DUR.name + B.close, lower: DUR.lower + DUR.rise, cover: DUR.cover };   // (nothing is begun that the part has no time for)
  const st = { closes: 0, hits: 0, broke: 0, ups: 0, touches: 0, waits: 0, stopped: 0 };
  const told = {}, once = (k, fn) => { if (!told[k]) { told[k] = 1; fn(); } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('unended226: ' + k, e); } catch (_) { /* no console */ } } };
  const cam = () => Engine.cam;
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'unended');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  // words for both of you: said when nobody's turn is being played
  const later = [], tell = (t, k, ms) => { later.push([t, k, ms]); };
  const mine = (t, k, ms) => { if (guestTurn()) tellG(t, k); else later.push([t, k, ms, 1]); };

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return true; };
  const mind = (e) => e.m226m || (e.m226m = { c: 0, i: -1, n: 0, v: 0, vo: 0, said: false, sung: false });   // its own count, once she has sung; the part it is in, and how much of it is begun; how many times it has been through
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f && !(e.stun > 0) ? { k: f.k, dur: DUR[f.k], t: (ANIM.T - f.T0) / (f.k === 'wait' ? 1 : quickG(e)), x: far.x, y: far.y } : null; } return e.m226 && e.state === 'chase' && !(e.stun > 0) ? e.m226 : null; };
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); return o ? { mv: o.k, u: clamp(o.t / o.dur, 0, 1) } : null; }
  const code = (e) => (e.m226 && e.state === 'chase' ? LISTS.indexOf(e.m226.k) + 1 : 0);
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }
  const under = (e) => { const o = doing(e); return !!o && ((o.k === 'lower' && o.t >= B.bow + B.sink) || (o.k === 'rise' && o.t < B.up * 0.5)); };

  // ---------------------------------------------------------------- the count
  const singing = () => !!(G.flags.coda_fight && !G.flags.coda_sung);
  // which part, and how far into it: until the coda, by Lyra's own bars
  function place(e) {
    const m = mind(e); let c = m.c; if (singing()) c = clamp(B.song - (Number.isFinite(G.flags.coda_t) ? G.flags.coda_t : B.song), 0, B.song - 0.001);
    const i = Math.min(B.parts - 1, Math.floor(c / B.part)); return { i, T: c - i * B.part };
  }
  let hold = 0;                                                    // seconds that Lyra has still to find her place in (js/coda.js codaTick does not count them)
  const holds = () => hold > 0;
  const lyra = () => { for (const q of G.ents) if (q.id === 'lyra_dw' && q.kind === 'npc' && !q.hidden && !q.dead) return q; return null; };

  // ---------------------------------------------------------------- where people are
  // the choir is one room, and the shroud goes over all of it; anywhere else it is whoever is near and in sight
  function within(e) { const c = cam(); if (G.mapId === 'mausoleum' && e.y < 13 && e.x > 12 && e.x < 28) return c.y < 13 && c.x > 12 && c.x < 28; return away(e) <= 12 && los(e.x, e.y, c.x, c.y); }
  const lamps = () => G.ents.filter((q) => q.kind === 'deco' && q.sprite === 'lamp' && !q.hidden && !q.dead);
  function lit(x, y) {
    const L = lyra(); if (L && Math.hypot(L.x - x, L.y - y) <= B.lyra) return true;
    for (const q of G.ents) if (q.kind === 'deco' && q.sprite === 'lamp' && !q.hidden && !q.dead && Math.hypot(q.x - x, q.y - y) <= B.lamp && los(q.x, q.y, x, y)) return true; return false;
  }
  // is somebody standing between it and her? Your own place is kept from before the partner's turn began (js/partner19.js puts them in it)
  const you = { x: 0, y: 0 };
  function stood(e, a) {
    const at = (x, y) => { const d = Math.hypot(x - e.x, y - e.y); return d <= B.way && Math.abs(normAng(Math.atan2(y - e.y, x - e.x) - a)) <= B.arc; }, ps = PS();
    if (!(ps && ps.hostDown) && at(you.x, you.y)) return true; return !!(ps && !ps.down && at(ps.x, ps.y));
  }
  // a companion of yours is taken by what takes you (js/party.js), but for the dark: an arm of glass, and a throat that hums, are not put out by it [PROPOSED]
  const friend = (x, y, r, lo, hi) => { if (typeof partyStruck === 'function') partyStruck(x, y, r, lo, hi); };

  // ---------------------------------------------------------------- how it goes
  const facing = (e, a) => { e.m222f = a; e.gaze = a; };
  // toward a place, round whatever stands in the way
  function go(e, x, y, sp, dt) {
    const a = Math.atan2(y - e.y, x - e.x), s = Math.min(sp * dt, Math.hypot(x - e.x, y - e.y)); if (s < 1e-6) return;
    const free = (b) => !solidAt(e.x + Math.cos(b) * s, e.y + Math.sin(b) * s, e), m = mind(e), side = m.side || 1;
    for (const b of [a, a + 0.5 * side, a + 1 * side, a + 1.5 * side, a - 0.5 * side, a - 1 * side, a - 1.5 * side]) if (free(b)) { if (b !== a) m.side = b > a ? 1 : -1; e.x += Math.cos(b) * s; e.y += Math.sin(b) * s; return; }
  }
  const smooth = (q) => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
  // where it may come up: the place itself, if it is floor it can stand on, or the nearest that is
  function floorAt(x, y) {
    const m = G.map, r = 0.3, ok = (X, Y) => !m.isBlocked((X - r) | 0, (Y - r) | 0) && !m.isBlocked((X + r) | 0, (Y - r) | 0) && !m.isBlocked((X - r) | 0, (Y + r) | 0) && !m.isBlocked((X + r) | 0, (Y + r) | 0) && !G.ents.some((q) => q.solid && !q.hidden && !q.dead && q.kind !== 'enemy' && !q.companion && Math.hypot(q.x - X, q.y - Y) < (q.radius || 0.3) + 0.3);
    if (ok(x, y)) return [x, y]; for (let d = 0.15; d < 1.6; d += 0.15) for (let i = 0; i < 16; i++) { const X = x + Math.cos(i * Math.PI / 8) * d, Y = y + Math.sin(i * Math.PI / 8) * d; if (ok(X, Y)) return [X, Y]; } return null;
  }
  // under the floor nobody walks into it, and as it comes up nobody is held in it: it has no body until it stands clear of everyone. (radius is not saved)
  const thin = (e) => { if (e._m226r === undefined) { e._m226r = e.radius || 0.3; e.radius = -0.22; } };
  function thick(e) {
    if (e._m226r === undefined) return; const o = e.m226; if (o && e.state === 'chase' && !e.dead && (o.k === 'lower' && o.t >= B.bow + B.sink || o.k === 'rise' && o.t < B.up)) return;
    const r = e._m226r + 0.24, ps = PS(); if (!e.dead && (Math.hypot(cam().x - e.x, cam().y - e.y) < r || (ps && Math.hypot(ps.x - e.x, ps.y - e.y) < r))) return; e.radius = e._m226r; delete e._m226r;
  }

  // the hands: a blow that may be slipped or parried as any other
  function hands(e, reach, dmg, line) { if (blow(e, reach, dmg[0], dmg[1], { heavy: true, mute: true }) !== 'hit') return false; st.hits++; if (!G.dead) mine(line, 'bad', 2600); return true; }

  // while Lyra sings nothing counts against it, whatever it is that falls on it (a chandelier, js/rigging12.js, does not ask codaShield)
  function whole(e) { const m = mind(e); if (singing() && m.hp > e.hp && m.ps === e.p19s && e.hp > 0) e.hp = m.hp; m.hp = e.hp; m.ps = e.p19s; }

  const PART = {
    // for the one who is gone
    gone(e, o, dt, real) {
      facing(e, heading(e)); if (o.t < B.draw) return; let got = false;
      const pull = () => { const c = cam(), d = away(e); if (d <= B.grabs && level(e)) { got = true; return; } if (d > B.far || !level(e) || !los(e.x, e.y, c.x, c.y)) return; drag(Math.atan2(e.y - c.y, e.x - c.x), Math.min(B.hard * real, d - 1)); };
      const also2 = () => { pull(); if (got) o.got = true; }; pull(); also(e, also2);
      if (got || o.got) { act(e, 'close'); return; } if (o.t >= o.dur) e.m226 = null;
    },
    close(e, o) {
      if (!o.hit && o.t >= B.meet) {
        o.hit = true; st.closes++; const n = st.hits, on = () => hands(e, B.reach, B.hands, TX.closes); on(); also(e, on); friend(e.x, e.y, B.reach, 9, 15); sfx('swing', { twoHanded: true });
        if (st.hits === n && away(e) > B.reach && away(e) < 6) mine(TX.shut, 'good', 1600); if (e.stun > 0) { e.m226 = null; return; }
      }
      if (o.t >= o.dur) e.m226 = null;
    },
    // for the one who is left
    left(e, o, dt, real, P) {
      const L = lyra(); if (!L || P.i !== 1) { e.m226 = null; return; } const a = Math.atan2(L.y - e.y, L.x - e.x), d = Math.hypot(L.x - e.x, L.y - e.y); facing(e, a);
      if (o.off != null) {                                         // it has reached her, and draws off again
        o.off -= real; if (o.off <= 2.4 && o.gone < B.back) { const x = e.x, y = e.y; go(e, e.x - Math.cos(a), e.y - Math.sin(a), 1.2, real); o.gone += Math.max(0.001, Math.hypot(e.x - x, e.y - y)); } if (o.off <= 0) { o.off = null; o.t = 0; o.sp = null; } return;
      }
      if (o.t < B.turn) return; if (o.sp == null) o.sp = clamp((d - B.near) / B.comes, B.slow, B.fast);
      if (d <= B.near) {
        o.off = B.broken; o.gone = 0; if (singing() && (G.flags.coda_broke || 0) < B.times) { G.flags.coda_broke = (G.flags.coda_broke || 0) + 1; hold = B.broken; st.broke++; tell(TX.broke, 'bad', 3600); } else { o.off = 2.4; once('brokeP', () => tell(TX.brokeP, 'voice', 3600)); } sfx('voice'); return;
      }
      if (stood(e, a)) { if (!o.stood) { o.stood = true; st.stopped++; once('stops', () => tell(TX.stops, 'good', 3200)); } return; }
      go(e, L.x, L.y, o.sp, dt);
    },
    // the naming: a stride at each name
    name(e, o, dt) {
      const n = Math.min(B.names - 1, Math.floor(o.t / B.say)), q = (o.t - n * B.say) / B.say; if (o.n !== n) { o.n = n; o.a = heading(e); o.went = 0; } facing(e, o.a);
      const to = B.stride * smooth(q / 0.55), s = to - o.went; o.went = to; if (s > 0 && away(e) > 1) go(e, e.x + Math.cos(o.a) * 5, e.y + Math.sin(o.a) * 5, s / dt, dt);
      if (o.t >= o.dur) act(e, 'close');
    },
    // the lowering
    lower(e, o) {
      if (o.t < B.bow + B.sink) { if (o.t < B.bow) facing(e, heading(e)); return; } thin(e);
      if (o.x == null) { const p = floorAt(cam().x, cam().y) || [e.x, e.y]; o.x = p[0]; o.y = p[1]; } if (o.t >= o.dur) act(e, 'rise', { x: o.x, y: o.y });
    },
    rise(e, o) {
      if (!o.at) { o.at = true; thin(e); e.x = o.x; e.y = o.y; }
      if (!o.hit && o.t >= B.up) { o.hit = true; st.ups++; const on = () => { if (hands(e, B.spot, B.rise, TX.up)) shove(e, 1); }; on(); also(e, on); friend(e.x, e.y, B.spot, 7, 13); if (e.stun > 0) { e.m226 = null; return; } }
      if (o.t >= o.dur) e.m226 = null;
    },
    // the covering
    cover(e, o) {
      facing(e, heading(e)); const t0 = B.dip + B.dark, n = o.n || 0;
      if (n < B.touches && o.t >= t0 + n * B.touch) { o.n = n + 1; const on = () => { if (G.dead || !within(e) || lit(cam().x, cam().y)) return; st.touches++; unguarded(() => damagePlayer(rndi(B.cold[0], B.cold[1]), TX.src)); if (n === 0 && !G.dead) mine(TX.cold, 'bad', 2800); }; on(); also(e, on); }   // (no shield keeps it off)
      if (e.m226 === o && o.t >= o.dur) e.m226 = null;
    },
    wait(e, o) { if (o.t >= o.dur) { e.m226 = null; const m = mind(e); m.c = 0; m.i = -1; m.v++; } },
  };

  function step(e, dt, dist, see) {
    if (!kindOf(e)) return false; const m = mind(e); e.cool = 1;   // (the game's own blow never comes)
    if (within(e)) e.alertT = Math.max(e.alertT, 8);               // (in its own choir it does not lose interest)
    if (G.flags.coda_sung && !m.sung) { m.sung = true; if (e.m226 && e.m226.k !== 'lower' && e.m226.k !== 'rise') e.m226 = null; m.i = 9; }   // Lyra has sung both lines, and it has nothing to answer with
    if (m.i === 9 && !e.m226) { st.waits++; act(e, 'wait'); }
    let o = e.m226; if (o && o.k === 'wait') { o.t += dt; PART.wait(e, o); return true; }
    const q = m.sung ? B.quick : 1, t = dt / q; if (!singing() && m.i !== 9) { m.c += t; if (m.c >= B.part * B.parts) { if (!o) { m.i = 9; tell(TX.waits, 'good', 3600); } else m.c = B.part * B.parts - 0.001; } }
    const P = place(e); if (m.i !== 9 && P.i !== m.i) { m.i = P.i; m.n = 0; m.said = false; }
    if (o) { o.t += t; if (!o.a0) { o.a0 = 1; } PART[o.k](e, o, t, dt, P); return true; }
    if (m.i === 9) return true;
    // the next thing in this part
    const near = see || within(e), L = ORDER[P.i], x = L[m.n];
    if (x && P.T >= x[0] && (near || x[1] === 'left') && !(x[1] === 'left' && !lyra()) && !(x[1] === 'cover' && !lamps().length && !lyra())) {
      if (B.part - P.T >= NEEDS[x[1]]) {
        if (!m.said) { m.said = true; tell((m.sung ? TX.again : TX.part)[P.i], 'warn', 4200); }
        if (x[1] !== 'left') m.n++; act(e, x[1]); return true;   // (held on its way to Lyra, it takes up its way again; anything else it loses)
      }
      if (x[1] !== 'left') m.n++;
    }
    if (P.T > 6.2 && m.vi !== P.i && (P.i === 0 || P.i === 2) && dist < 10) { m.vi = P.i; const V = codaVoices(e); tell(e.def.name + ' sings. ' + V[m.vo++ % V.length](G.player), 'voice', 6000); sfx('voice'); } else if (P.i !== 0 && P.i !== 2) m.vi = -1;
    if (!near && dist > e.def.reach + 0.5) { e.m222f = null; return false; }   // it has lost you: the game's own step looks for you, and never comes within reach
    facing(e, heading(e)); if (dist > B.stop) go(e, cam().x, cam().y, e.def.speed * B.pace, dt);
    return true;
  }
  // before its step. Staggered, it loses what it had begun; under the floor nothing can stagger it
  function before(e) {
    const o = e.m226; if (!guestTurn()) { you.x = cam().x; you.y = cam().y; }
    if (e.state === 'idle' && G.flags.coda_fight && within(e)) { e.state = 'chase'; e.alertT = 8; } if (!o) return; if (e.stun > 0 && (o.k === 'lower' && o.t >= B.bow + B.sink || (o.k === 'rise' && !o.hit) || o.k === 'wait')) { if (o.k !== 'wait') e.stun = 0; return; }
    if (e.stun > 0 || e.state !== 'chase') e.m226 = null;
  }

  // ---------------------------------------------------------------- blows at it (js/coda.js codaShield asks)
  function shield(e) { if (!kindOf(e) || !under(e)) return false; if (!(e._m226u > performance.now())) { e._m226u = performance.now() + 3000; mine(TX.under, 'warn', 1800); } return true; }

  // ---------------------------------------------------------------- on each page: what is heard and seen
  let far = { q: 0, v: 0, x: null, y: null };                            // on a guest's page: what the host sent
  const quickG = () => (far.q ? B.quick : 1);
  const NOTES = { gone: [[0, 174, 1.1], [1.2, 155, 1.4], [2.7, 138, 1.4]], left: [[0, 130, 1.2]], name: [[0, 116, 0.9], [1.2, 130, 0.9], [2.4, 138, 0.9], [3.6, 174, 1]], lower: [[0, 116, 1], [0.9, 87, 1.6]], rise: [[0.3, 98, 1]], cover: [[0, 138, 1.4], [1.6, 98, 2.6]], wait: [[0.2, 116, 2.2]], close: [] };
  function from(e, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  let gloom = 0;                                                   // how dark it is now, 0 to 1, as this page shows it
  function pages(dt) {
    let want = 0;
    for (const e of G.ents) {
      if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null; if (!o) { e._m226s = null; continue; }
      if (!e._m226s || e._m226s.k !== o.k || o.t < e._m226s.t - 0.5) e._m226s = { k: o.k, i: 0, t: 0 }; const s = e._m226s, N = NOTES[o.k]; s.t = o.t;
      while (N && s.i < N.length && o.t >= N[s.i][0]) { const [, hz, d] = N[s.i++]; if (away(e) < 14) from(e, () => sfx('song', hz, d)); }
      if (o.k === 'cover' && within(e)) { const t = o.t, end = o.dur - B.lifts; want = t < B.dip ? 0.4 * t / B.dip : t < B.dip + 1 ? 0.4 + 0.6 * (t - B.dip) : t < end ? 1 : clamp((o.dur - t) / B.lifts, 0, 1); if (t > B.dip && lit(cam().x, cam().y)) want *= 0.6; }
    }
    gloom += clamp(want - gloom, -2 * dt, 2 * dt); if (gloom < 0.004) gloom = 0;
  }
  const still = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  const seen = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { phone: !!v, x0: Math.max(0, v ? v.x0 : 0) + 2, x1: Math.min(VW, v ? v.x1 : VW) - 2, y0: Math.max(0, v ? v.y0 : 0) + 2, y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  function drawLamps(ctx) {
    const L = lamps(), y = lyra(), c = cam();   // (nothing in it moves: it is the same with motion reduced)
    const glow = (q, r, z) => {
      if (Math.hypot(q.x - c.x, q.y - c.y) > 14 || !los(c.x, c.y, q.x, q.y)) return; groundRing(ctx, q.x, q.y, r, gloom, [['#3a2208', 3, 0.5], ['#ffce7a', 1.2, 0.9]]); const p = toView(q.x, q.y, ground(q.x, q.y) + z); if (!p) return;
      const R = clamp(95 / Math.max(1, p.depth), 9, 80), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, 'rgba(255,206,122,' + (0.5 * gloom).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - R, p.y - R, R * 2, R * 2);
    };
    for (const q of L) glow(q, B.lamp, 0.5); if (y) glow(y, B.lyra, 0.6);
  }
  // the floor going: short lines along it toward the hem, or, with motion reduced, rings that stand
  function drawPull(ctx, e, o) {
    const u = clamp((o.t - B.draw * 0.5) / 0.6, 0, 1) * clamp((o.dur - o.t) / 0.3, 0, 1); if (u <= 0) return; if (still()) { for (const r of [1.4, 2.6, 4]) groundRing(ctx, e.x, e.y, r, u, [['#cfc6e2', 0.8, 0.5]]); return; }
    ctx.strokeStyle = '#cfc6e2'; ctx.lineWidth = 0.9;
    for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 6.5 * (1 - ((o.t * 0.42 + i * 0.137) % 1)) + 0.5, X = Math.cos(a), Y = Math.sin(a), z = ground(e.x, e.y) + 0.02, p = toView(e.x + X * r, e.y + Y * r, z), q = toView(e.x + X * (r + 0.5), e.y + Y * (r + 0.5), z); if (!p || !q || p.depth < 0.5 || q.depth < 0.5) continue; try { if (Engine.depthAt(clamp(p.x, 0, VW - 1), clamp(p.y, 0, VIEW_H - 1)) < p.depth - 0.4) continue; } catch (err) { /* no depth */ } ctx.globalAlpha = u * 0.6 * clamp((7 - r) / 2, 0, 1); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // the name it sings, four times, and four strokes that fill. They are the four whose tombs open its door (js/data.js TOMB_NOTES), from the highest note to the lowest, as they were rung: one each time the naming comes round
  const NAMES = (() => { try { return TOMB_NOTES.slice().sort((a, b) => b[1] - a[1]).map((t) => t[0]); } catch (e) { return ['', '', '', '']; } })();
  const nameNow = (e) => NAMES[(isGuest() ? far.v : e.m226m ? e.m226m.v : 0) % NAMES.length];
  function drawName(ctx, e, o) {
    const s = e._screen, v = seen(), n = Math.min(B.names - 1, Math.floor(o.t / B.say)), low = v.phone ? 106 : 86, y = clamp(s ? s.y0 + (s.y1 - s.y0) * 0.42 : low, low, VIEW_H - 26), x = VW / 2, name = nameNow(e);   // (under its bell, clear of the lines of words at the top)
    ctx.font = '13px "Alegreya SC", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#05040a'; ctx.globalAlpha = 0.85; ctx.fillText(name, x + 0.8, y + 0.9); ctx.globalAlpha = 1; ctx.fillStyle = n === 3 ? '#f3d9a4' : '#e9e4f2'; ctx.fillText(name, x, y);
    for (let i = 0; i < B.names; i++) { ctx.fillStyle = i <= n ? (n === 3 ? '#f3d9a4' : '#c9c2dc') : 'rgba(190,184,210,.3)'; ctx.fillRect(x - 21 + i * 11, y + 9, 9, 1.8); }
  }
  const behind = (fn) => { if (typeof BODY21 === 'object' && BODY21 && BODY21.under) BODY21.under(fn); else fn(Engine.ctx); };   // behind your own hands, in either view (js/body21.js)
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title' || G.dead) return; const A = []; for (const e of G.ents) if (alive(e)) { const o = doing(e); if (o) A.push([e, o]); } if (!A.length && !gloom) return;
    if (gloom) { const ctx = Engine.ctx; ctx.save(); ctx.fillStyle = 'rgba(5,4,10,' + (0.8 * gloom).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VIEW_H); ctx.restore(); }   // (the dark is on your hands too)
    behind((ctx) => paint(ctx, A));
  }
  function paint(ctx, A) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); if (gloom) drawLamps(ctx);
    for (const [e, o] of A) {
      if (o.k === 'gone') drawPull(ctx, e, o); else if (o.k === 'name') drawName(ctx, e, o);
      else if (o.x != null && (o.k === 'lower' || (o.k === 'rise' && o.t < B.up))) { const u = o.k === 'lower' ? clamp((o.t - B.bow - B.sink) / (B.below + B.up), 0, 1) : clamp((o.t + B.below) / (B.below + B.up), 0, 1); groundRing(ctx, o.x, o.y, B.spot, 1, [['#140d06', 2.6, 0.55], ['#cfc6e2', 1.1, 0.85]]); groundRing(ctx, o.x, o.y, Math.max(0.08, B.spot * u), 0.9, [['#cfc6e2', 0.8, 0.7]]); }
    }
    ctx.restore();
  }

  function tick(dt) {
    if (hold > 0) hold = singing() ? Math.max(0, hold - dt) : 0;
    while (later.length) { const [t, k, ms, one] = later.shift(); try { msg(t, k || '', ms || 2600); } catch (e) { /* no HUD */ } if (!one && k !== 'voice') tellG(t, k); }   // (msg sends the guest what is in 'voice' already: js/sync19.js)
    for (const e of G.ents) { if (e._m226r !== undefined) thick(e); if (alive(e)) whole(e); }
  }
  function reset() { hold = 0; gloom = 0; later.length = 0; far = { q: 0, v: 0, x: null, y: null }; for (const k in told) delete told[k]; try { for (const e of G.ents) if (kindOf(e)) { if (e._m226r !== undefined) { e.radius = e._m226r; delete e._m226r; } e.m226 = e.m226m = e._m226g = e._m226s = e.m222f = null; } } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) { if (!isGuest()) tick(dt); pages(dt); } } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100;
    if (sy && sy.extend) sy.extend('s226a', {
      host: () => { for (const e of G.ents) if (alive(e) && e.state === 'chase') { const o = e.m226, m = e.m226m, up = o && o.x != null, L = m ? [m.sung ? 1 : 0, m.v % NAMES.length] : [0, 0]; if (up) return L.concat(q2(o.x), q2(o.y)); if (L[0] || L[1]) return L; } return 0; },
      guest: (v) => { const N = (q) => typeof q === 'number' && Number.isFinite(q); far = Array.isArray(v) && (v.length === 2 || v.length === 4) && v.every(N) ? { q: v[0] === 1 ? 1 : 0, v: Math.min(NAMES.length - 1, Math.max(0, v[1] | 0)), x: v.length === 4 ? v[2] : null, y: v.length === 4 ? v[3] : null } : { q: 0, v: 0, x: null, y: null }; },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('unended', { step, code, heard, show, LISTS });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { go, holds, shield, under, show, code, heard, lit, lamps, reset, kindOf, NAMES, nameNow, B, TX, LISTS, DUR, SUNK, UP, MEET, st, dark: () => gloom };
})();
if (typeof window !== 'undefined') window.UNENDED226 = UNENDED226;
