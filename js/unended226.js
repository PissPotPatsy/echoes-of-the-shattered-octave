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
//      1  for the one who is gone   (Phase 228) wherever you have stood is gone: "The song is not for the dead. It is for the hole the dead left"
//                                   (l.5890), "You sang it to make the hole the right shape" (l.6298). The place you stood opens behind
//                                   you, the size of a grave's end. (The first of them opens a few steps before you, so that you see what
//                                   is meant.) They stay open until the part ends, twelve at the most: after that the oldest closes. Step
//                                   in one and cold hands hold you a moment. Keep walking, and never turn back.
//      2  for the one who is left   the bell turns from you to Lyra, and it goes to her voice, the loudest in the room: "a mouth that goes
//                                   toward a voice" (l.6080). It sings her nothing. It never harms her; if it reaches her she breaks off
//                                   for four seconds, three times at the most, and the coda is that much later. "HOLD IT OFF ME"
//                                   (js/data.js): stand in its way, and it stops at you.
//      3  the naming                "Third part. The naming" (l.6332). One name, sung four times, "which is what the naming is". (Phase 228) It
//                                   does not come for you. It sings the name once to each corner of the choir, for whoever is buried there,
//                                   and goes with it, from pillar to pillar and through the middle; its hands come together round each,
//                                   and trail behind it on the way. See where it goes next, and stand where it has been: it goes to none of them twice.
//      4  the lowering              it bows, goes down through the floor (the act is [PROPOSED]; the words are lent by the office's close,
//                                   "the long low close that goes under the floor", l.6044, which is not this part), and comes up where you were when it went down.
//      5  the covering              the lamps dip, and the shroud goes over the whole choir. In the dark it reaches everyone; in the
//                                   light of a corner lamp, or beside Lyra, nobody.
//    Then "it's a two-voice part" (l.6084), and it has no second voice: it waits. The first time Lyra sings the coda, and from then on
//    blows count. After that it begins again from the first part, a little quicker ("Once for the dead. And once in case", Book Two,
//    Part Two, l.294), and waits five seconds after each fifth part. Then it leaves its second part out: it turns its back and stands with
//    its bell down for as long as the part is, and that is an opening. (The owner, 29 Dec 2026: what it might sing her there is kept for
//    Book Two, Part One Ch4-7, l.312, where something else does it. Nothing here may say that it does.)
//
//  How it runs: as js/dirge225.js, with the parts borrowed from OFFICE221.kit, signed in to js/fights225.js. Until the coda the place in
//  the order is read off js/coda.js's own count (G.flags.coda_t), so a save, a stagger or a net never puts it out: what it lost, it lost.
//  What it is doing is e.m226 = { k, t, dur, ... }, what it has in mind e.m226m; neither is saved. How often Lyra has broken off is
//  G.flags.coda_broke. Aurel Sant (js/church223.js) has a fixed order too: his answers are high, low and wide. These are place, and Lyra.
//  Chance is in the harm, and in whether a blow is slipped, and in nothing else.
//  Co-op: the host decides. Both of you leave holes, and either may fall in the other's; it goes through, comes up under and covers both of
//  you; either of you may stand before Lyra. The act goes in the foe's five bits; whether it is quick, whose name it sings, whether the
//  guest is held, and where it is coming up, which pillar it goes to or where the holes are, in the extension 's226a'.
//  For the pictures: u runs evenly from 0 to 1 over DUR[k]. `left`: 0 to 1 is the turning, and it stays at 1 while it goes. `lower`: it is
//  under the floor from SUNK on. `rise`: it strikes at UP. `name`: nth(t) says which pillar, and how many seconds into it; it is there at B.there, and the hands meet at B.shut.
//
//  UNENDED226.holds() · holes() · held(guest) · shield(e) · under(e) · show(e) · code(e) · heard(e, n) · lit(x, y) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const UNENDED226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, heading, shove, also, level, guestTurn, isGuest, tellG, unguarded, toView, ground, groundRing, SY, sfx, clamp } = K;
  const B = {
    part: 9, parts: 5, song: 45, quick: 0.8, wait: 5,              // seconds a part takes; how much of that when it begins again; how long it waits for the second voice
    draw: 1.2, ring: 0.9, every: 0.8, apart: 0.9, most: 12, hole: 0.42, her: 1.3, holds: 0.8, grace: 1.4,   // the tell; from the ring to the hole; one so often, or so far on; how many at once; how wide (from the middle); how far from Lyra; how long the hands hold, and leave you then
    turn: 1.0, comes: 4.2, slow: 1.3, fast: 3.2, near: 1.4, way: 1.3, arc: 0.95, broken: 4, times: 3, back: 2,   // to Lyra: the tell, seconds it means to take, its least and greatest pace, how near is reaching her; how near and how squarely someone stands in its way; how long she breaks off, how often; how far it draws off again
    say: 1.9, names: 4, lead: 0.5, sets: 0.4, there: 1.35, shut: 1.6, round: 2.2, wide: 0.75, trail: 1, top: 12,   // to each pillar (and a little longer before the first): the name first, and it sets off after it; there by then, the hands together by then, and how far round it they reach; how wide it goes, and how far its hands trail; never faster (cells a second)
    bow: 1.0, sink: 0.6, below: 0.8, up: 0.45, out: 1.05, spot: 0.9,
    dip: 1.6, dark: 1.6, touch: 0.7, touches: 4, lifts: 0.5, lamp: 1.9, lyra: 1.6,   // the lamps dip, the dark comes on, and then it reaches: so often, so far apart; how far a lamp's light, and hers, will do
    hands: [9, 14], rise: [14, 22], cold: [7, 11], floor: [2, 4],
    pace: 0.7, stop: 1.6,
  };
  const TX = {
    part: ['The first part, for the one who is gone. Wherever you have stood, the floor opens. Keep walking, and do not turn back.',
      'The second part, for the one who is left. It goes to Lyra\'s voice, the loudest in the room. Stand in its way.',
      'The third part. The naming. One name, four times, once to each pillar. Keep out of its way, and stand where it has been.',
      'The fourth part. It goes down through the floor. When it is gone, move.',
      'The fifth part, the covering. The lamps dip. Get into the light of one, or beside Lyra.'],
    again: ['The first part, over again. Keep walking, and do not turn back.', 'It leaves the second part out, and turns its back. Strike now.', 'The third part. One name, four times. Stand where it has been.', 'The fourth part. When it is gone, move.', 'The fifth part. The lamps dip. Get to one.'],
    closes: 'The hands close on you, a great many of them, and none of them warm.', shut: 'Its hands come together on nothing.',
    stops: 'It stops at you. It will not go through anybody to get to her.', broke: 'It has reached Lyra. She breaks off, and has to find her place again.',
    held: 'Cold hands come up out of the floor and take you by the boots. Swing, and they let go.', hole: 'A cold hand', way: 'You are in its road, and its hands trail after it.', listens: 'It is listening to Lyra. Your blow goes through it like a hand through a voice.',
    under: 'It is under the floor. There is nothing there to hit.', up: 'It comes up through the floor where you were standing.',
    cold: 'The shroud goes over you, and it is cold, and there is no end to it.', src: 'The shroud',
    waits: 'The fifth part ends. It stands with its bell bowed, and waits for a second voice. Strike now.',
  };
  const LISTS = ['gone', 'left', 'name', 'lower', 'rise', 'cover', 'wait', 'away'];
  const DUR = { gone: B.part - 0.5, left: B.turn, name: B.lead + B.say * B.names, lower: B.bow + B.sink + B.below, rise: B.up + B.out, cover: B.dip + B.dark + B.touch * (B.touches - 1) + B.lifts, wait: B.wait, away: B.part - 0.4 };
  const SUNK = (B.bow + B.sink) / DUR.lower, UP = B.up / DUR.rise;
  // the order: in each part, what it begins and when
  const ORDER = [[[0.3, 'gone']], [[0.2, 'left']], [[0.3, 'name']], [[0.3, 'lower'], [4.6, 'lower']], [[0.4, 'cover']]];
  const NEEDS = { gone: 3, left: 3, away: 1, name: DUR.name, lower: DUR.lower + DUR.rise, cover: DUR.cover };   // (nothing is begun that the part has no time for)
  const st = { opened: 0, held: 0, caught: 0, closes: 0, hits: 0, broke: 0, ups: 0, touches: 0, waits: 0, stopped: 0 };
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
  // the pillar it is naming to: the middle of the ring, on either page
  const goes = () => { for (const e of G.ents) if (alive(e)) { const o = doing(e); if (o && o.k === 'name' && o.x != null) return [o.x, o.y]; } return null; };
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
  // straight there, through whoever is in the way, and round a pillar if there is one: only the walls of the place count (solidAt has people in it)
  const FACE = 0.3, clear = (x, y) => { const m = G.map, r = FACE; return !m.isBlocked((x - r) | 0, (y - r) | 0) && !m.isBlocked((x + r) | 0, (y - r) | 0) && !m.isBlocked((x - r) | 0, (y + r) | 0) && !m.isBlocked((x + r) | 0, (y + r) | 0); };
  function fly(e, o, x, y, s) {
    const a = Math.atan2(y - e.y, x - e.x); s = Math.min(s, Math.hypot(x - e.x, y - e.y)); if (s < 1e-6) return; const k = o.side || 1;
    for (const d of [0, 0.4, 0.8, 1.2, 1.6, 2, -0.4, -0.8, -1.2, -1.6, -2]) { const b = a + d * k, X = e.x + Math.cos(b) * s, Y = e.y + Math.sin(b) * s; if (clear(X, Y)) { if (d) o.side = d > 0 ? k : -k; e.x = X; e.y = Y; return; } }
  }
  // the corners it names to: the four pillars of the choir (js/maps.js), crossing between them; anywhere else, four places round where it stands.
  // [the middle of the ring x, y, where it stands for it x, y]
  const nth = (t) => { t = Math.max(0, t - B.lead); const n = Math.min(B.names - 1, Math.floor(t / B.say)); return [n, t - n * B.say]; };   // which name it is at, and how far into it
  const PILLARS = [[16, 5], [23, 9], [23, 5], [16, 9]];
  function corners(e) {
    if (G.mapId === 'mausoleum' && e.y < 13 && e.x > 12 && e.x < 28) return PILLARS.map(([x, y]) => { x += 0.5; y += 0.5; const a = Math.atan2(7.5 - y, 20 - x); return [x, y, x + Math.cos(a), y + Math.sin(a)]; });
    return [[-1, -1], [1, 1], [1, -1], [-1, 1]].map(([i, j]) => { let x = e.x, y = e.y; for (let n = 1; n <= 12 && clear(e.x + i * n * 0.22, e.y + j * n * 0.16); n++) { x = e.x + i * n * 0.22; y = e.y + j * n * 0.16; } return [x, y, x, y]; });
  }
  // under the floor nobody walks into it, and as it comes up nobody is held in it: it has no body until it stands clear of everyone. (radius is not saved)
  const thin = (e) => { if (e._m226r === undefined) { e._m226r = e.radius || 0.3; e.radius = -0.22; } };
  function thick(e) {
    if (e._m226r === undefined) return; const o = e.m226; if (o && e.state === 'chase' && !e.dead && (o.k === 'lower' && o.t >= B.bow + B.sink || o.k === 'rise' && o.t < B.up || o.k === 'name' && o.on)) return;
    const r = e._m226r + 0.24, ps = PS(); if (!e.dead && (Math.hypot(cam().x - e.x, cam().y - e.y) < r || (ps && Math.hypot(ps.x - e.x, ps.y - e.y) < r))) return; e.radius = e._m226r; delete e._m226r;
  }

  // the hands: a blow that may be slipped or parried as any other
  function hands(e, reach, dmg, line) { if (blow(e, reach, dmg[0], dmg[1], { heavy: true, mute: true }) !== 'hit') return false; st.hits++; if (!G.dead) mine(line, 'bad', 2600); return true; }

  // while Lyra sings nothing counts against it, whatever it is that falls on it (a chandelier, js/rigging12.js, does not ask codaShield)
  function whole(e) { const m = mind(e); if (singing() && m.hp > e.hp && m.ps === e.p19s && e.hp > 0) e.hp = m.hp; m.hp = e.hp; m.ps = e.p19s; }

  // ---------------------------------------------------------------- the holes
  // They are the act's own, so whatever ends it closes them. A ring where you stand, and 0.9 s after it the floor is not there
  // (the act's own list, and not a copy: it is asked for several times a frame)
  const NONE = [], holes = () => { if (isGuest()) return far.h; for (const e of G.ents) if (alive(e) && e.m226 && e.m226.k === 'gone' && e.state === 'chase') { const H = e.m226.H || NONE; for (const h of H) h.open = h.t >= B.ring; return H; } return NONE; };
  // not by Lyra, nor in a doorway or a passage, where there would be no way round it
  function floorGoes(x, y) {
    const L = lyra(), m = G.map, X = Math.floor(x), Y = Math.floor(y), no = (a, b) => m.isBlocked(X + a, Y + b); if (L && Math.hypot(L.x - x, L.y - y) < B.her) return false;
    return !no(0, 0) && [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => !no(a, 0) && !no(0, b) && !no(a, b));
  }
  // where one of you is now: the next ring, if it is time for one
  function leaves(o, dt) {
    const c = cam(), k = guestTurn() ? 'guest' : 'host', L = o.L[k] || (o.L[k] = { x: c.x, y: c.y, t: B.every }); L.t += dt; if (L.t < B.every && Math.hypot(c.x - L.x, c.y - L.y) < B.apart) return;
    L.x = c.x; L.y = c.y; L.t = 0; if (level({ x: c.x, y: c.y }) && floorGoes(c.x, c.y) && !o.H.some((h) => Math.hypot(h.x - c.x, h.y - c.y) < B.hole)) o.H.push({ x: c.x, y: c.y, t: 0 });   // (only what would have him already will do instead: beside a hole nobody stands safe)
  }
  // the hands: they hold for a moment, and whatever happens they let go (a swing; the part, or it, ending; death; another map; a partner gone)
  const HOLD = { host: { t: 0, g: 0 }, guest: { t: 0, g: 0, froze: false } };
  const held = (guest) => (isGuest() ? far.held && !guest : HOLD[guest ? 'guest' : 'host'].t > 0);
  function letGo(k) {
    const R = HOLD[k]; R.t = 0; R.g = B.grace; if (!R.froze) return; R.froze = false;
    try { if (!(SEIZE205.G2.by || PRESS219.G2.by)) SY().setGuestFrozen(false); } catch (err) { /* none */ }   // (someone else may have hold of the partner still)
  }
  // the first of the part opens where he can see it, a few steps before him and to the left, while he is told of it: so far off that at a walk he has not passed it when it opens
  function first(e, o) {
    const c = cam(), k = guestTurn() ? 'guest' : 'host'; if (o.F[k]) return; o.F[k] = 1;
    for (const r of [4.4, 3.8, 5, 3.2, 2.5, 1.9]) for (const a of [-0.2, -0.3, 0.12, -0.42]) { const x = c.x + Math.cos(c.dir + a) * r, y = c.y + Math.sin(c.dir + a) * r; if (clear(x, y) && floorGoes(x, y) && los(c.x, c.y, x, y) && Math.hypot(x - e.x, y - e.y) > 0.9) { o.H.push({ x, y, t: 0 }); return; } }
  }
  function fallsIn(o) {
    const k = guestTurn() ? 'guest' : 'host', R = HOLD[k], c = cam(); if (R.t > 0 || R.g > 0 || G.dead || !o.H.some((h) => h.t >= B.ring && Math.hypot(h.x - c.x, h.y - c.y) <= B.hole)) return;
    if (!level({ x: c.x, y: c.y })) return; R.t = B.holds; st.held++;   // (not somebody in the air over it)
    if (k === 'guest') { try { SY().setGuestFrozen(true); R.froze = true; const ps = PS(); ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; } catch (err) { /* none */ } } else G.vel.x = G.vel.y = 0;
    unguarded(() => damagePlayer(rndi(B.floor[0], B.floor[1]), TX.hole)); if (!G.dead) once('held' + k, () => mine(TX.held, 'bad', 3200));   // (a shield is no use against the floor)
  }
  function grip(dt) {
    const any = holes().length > 0, ps = PS();
    for (const k of ['host', 'guest']) { const R = HOLD[k]; if (R.t > 0) { R.t -= dt; if (R.t <= 0 || !any || (k === 'host' ? G.dead : !ps || ps.down)) letGo(k); } else if (R.g > 0) R.g -= dt; }
  }

  const PART = {
    // for the one who is gone
    gone(e, o, dt, real, P) {
      facing(e, heading(e)); if (!o.H) { o.H = []; o.L = {}; o.F = {}; } let open = 0; for (const h of o.H) { const was = h.t; h.t += real; if (h.t >= B.ring) { open++; if (was < B.ring) st.opened++; } } for (; open > B.most; open--) o.H.shift();
      if (P.i !== 0 || o.t >= o.dur) { e.m226 = null; return; }
      const on = () => { if (e.m226 !== o || G.dead || !within(e)) return; if (o.t < B.draw) first(e, o); else leaves(o, dt); fallsIn(o); }; on(); also(e, on);
    },
    // for the one who is left
    left(e, o, dt, real, P) {
      const L = lyra(); if (!L || P.i !== 1) { e.m226 = null; return; } const a = Math.atan2(L.y - e.y, L.x - e.x), d = Math.hypot(L.x - e.x, L.y - e.y); facing(e, a);
      if (o.off != null) {                                         // it has reached her, and draws off again
        o.off -= real; if (o.off <= 2.4 && o.gone < B.back) { const x = e.x, y = e.y; go(e, e.x - Math.cos(a), e.y - Math.sin(a), 1.2, real); o.gone += Math.max(0.001, Math.hypot(e.x - x, e.y - y)); } if (o.off <= 0) { o.off = null; o.t = 0; o.sp = null; } return;
      }
      if (o.t < B.turn) return; if (o.sp == null) o.sp = clamp((d - B.near) / B.comes, B.slow, B.fast);
      if (d <= B.near) {
        o.off = 2.4; o.gone = 0; if ((G.flags.coda_broke || 0) < B.times) { o.off = B.broken; G.flags.coda_broke = (G.flags.coda_broke || 0) + 1; hold = B.broken; st.broke++; tell(TX.broke, 'bad', 3600); } return;   // (no sound: hers is the only voice in this part)
      }
      if (stood(e, a)) { if (!o.stood) { o.stood = true; st.stopped++; once('stops', () => tell(TX.stops, 'good', 3200)); } return; }
      go(e, L.x, L.y, o.sp, dt);
    },
    // and when she has sung: the part it leaves out. Its back to you, its bell down, and nothing begun
    away(e, o, dt, real, P) { if (P.i !== 1 || o.t >= o.dur) { e.m226 = null; return; } if (o.a == null) { o.a0 = lookOf(e); o.a = normAng(heading(e) + Math.PI - o.a0); } facing(e, o.a0 + o.a * smooth(o.t / B.turn)); },
    // the naming: once to each corner, and it goes with it
    name(e, o, dt, real) {
      if (!o.P) o.P = corners(e); const [n, q] = nth(o.t), [px, py, sx, sy] = o.P[n], got = (k) => o.got[k || (guestTurn() ? 'guest' : 'host')];
      if (o.n !== n) { o.n = n; o.x = px; o.y = py; o.x0 = e.x; o.y0 = e.y; o.got = {}; o.shut = false; o.side = 1; }
      const D = Math.hypot(sx - e.x, sy - e.y), take = (line) => { o.got[guestTurn() ? 'guest' : 'host'] = 1; st.caught++; hands(e, 99, B.hands, line); };
      o.on = D > 0.02 && !o.shut && q >= B.sets; if (q < B.sets) { if (D > 0.1) facing(e, Math.atan2(sy - e.y, sx - e.x)); } else if (o.on) {
        thin(e); const x = e.x, y = e.y; fly(e, o, sx, sy, Math.min(B.top * real, D * dt / Math.max(dt, B.there - q))); const X = e.x - x, Y = e.y - y, m = Math.hypot(X, Y); if (m > 1e-5) facing(e, Math.atan2(Y, X));
        // whoever is before it, or in the hands that trail after it; not somebody standing where it set off from
        const on = () => { if (got() || !level(e) || m < 1e-5) return; const c = cam(), ux = X / m, uy = Y / m, went = Math.hypot(e.x - o.x0, e.y - o.y0), k = clamp((c.x - e.x) * ux + (c.y - e.y) * uy, -Math.min(B.trail, went), 0), gx = sx - o.x0, gy = sy - o.y0, g = Math.hypot(gx, gy) || 1; if (((c.x - o.x0) * gx + (c.y - o.y0) * gy) / g < 0.3 || Math.hypot(c.x - e.x - ux * k, c.y - e.y - uy * k) > B.wide) return; take(TX.way); }; on(); also(e, on);
      } else if (Math.hypot(px - e.x, py - e.y) > 0.1) facing(e, Math.atan2(py - e.y, px - e.x));
      if (!o.shut && q >= B.shut && e.m226 === o) {
        o.shut = true; o.on = false; st.closes++; const h0 = st.caught, on = () => { if (!got() && level(e) && Math.hypot(cam().x - px, cam().y - py) <= B.round) take(TX.closes); }; on(); also(e, on); friend(px, py, B.round, 9, 15); sfx('swing', { twoHanded: true });
        if (st.caught === h0 && Math.hypot(cam().x - px, cam().y - py) < B.round + 1.5) once('shut', () => tell(TX.shut, 'good', 1600));
      }
      if (e.m226 === o && (o.t >= o.dur || e.stun > 0)) e.m226 = null;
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
    const near = see || within(e), L = ORDER[P.i], x0 = L[m.n], x = x0 && x0[1] === 'left' && !singing() ? [x0[0], 'away'] : x0;
    if (x && P.T >= x[0] && (near || x[1] === 'left') && !(x[1] === 'left' && !lyra()) && !(x[1] === 'cover' && !lamps().length && !lyra())) {
      if (B.part - P.T >= NEEDS[x[1]]) {
        if (!m.said) { m.said = true; tell((m.sung ? TX.again : TX.part)[P.i], 'warn', 4200); }
        const again = x[1] === 'left' || x[1] === 'away'; if (!again) m.n++; act(e, x[1], x[1] === 'gone' || again && x[1] === 'away' ? { dur: Math.min(DUR[x[1]], B.part - P.T - 0.1) } : null); return true;   // (held on its way to Lyra, it takes up its way again, and struck while its back is turned it turns it again; anything else it loses)
      }
      if (x[1] !== 'left' && x[1] !== 'away') m.n++;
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
  function shield(e) { if (!kindOf(e)) return false; const o = doing(e), hush = !!o && o.k === 'left' && singing(); if (!hush && !under(e)) return false; if (!(e._m226u > performance.now())) { e._m226u = performance.now() + 3000; mine(hush ? TX.listens : TX.under, 'warn', 1800); } return true; }

  // ---------------------------------------------------------------- on each page: what is heard and seen
  const none = () => ({ q: 0, v: 0, x: null, y: null, held: false, h: [] });
  let far = none();                            // on a guest's page: what the host sent
  const quickG = () => (far.q ? B.quick : 1);
  const NOTES = { gone: [[0, 174, 1.1], [1.2, 155, 1.4], [2.7, 138, 1.4], [4.2, 174, 1.1], [5.4, 155, 1.4], [6.9, 116, 1.4]], left: [], away: [], name: [0, 1, 2, 3].flatMap((n) => [[n && B.lead + n * B.say, 174, 0.5], [(n && B.lead + n * B.say) + 0.4, 138, 1]]), lower: [[0, 116, 1], [0.9, 87, 1.6]], rise: [[0.3, 98, 1]], cover: [[0, 138, 1.4], [1.6, 98, 2.6]], wait: [[0.2, 116, 2.2]] };
  function from(e, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  let gloom = 0;                                                   // how dark it is now, 0 to 1, as this page shows it
  // while it names it has a little light about it, the colour of the ring at the pillar's foot: the far corners are as black as it is. Most as its hands come together
  const SHINE = [0, 0, 0]; function shine(o) { const q = nth(o.t)[1], k = 0.55 + 0.45 * smooth((q - B.there + 0.25) / 0.35) * (1 - smooth((q - B.shut - 0.12) / 0.18)); SHINE[0] = 66 * k; SHINE[1] = 53 * k; SHINE[2] = 30 * k; return SHINE; }
  function pages(dt) {
    let want = 0;
    for (const e of G.ents) {
      if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null; e.lightCol = o && o.k === 'name' ? shine(o) : null; if (!o) { e._m226s = null; continue; }
      if (!e._m226s || e._m226s.k !== o.k || o.t < e._m226s.t - 0.5) e._m226s = { k: o.k, i: 0, t: 0 }; const s = e._m226s, N = NOTES[o.k]; s.t = o.t;
      while (N && s.i < N.length && o.t >= N[s.i][0]) { const [, hz, d] = N[s.i++]; if (away(e) < 14) from(o.k === 'name' && o.x != null ? { x: o.x, y: o.y } : e, () => sfx('song', hz, d)); }   // (the name is sung to a pillar, and is heard from there)
      if (o.k === 'cover' && within(e)) { const t = o.t, end = o.dur - B.lifts; want = t < B.dip ? 0.4 * t / B.dip : t < B.dip + 1 ? 0.4 + 0.6 * (t - B.dip) : t < end ? 1 : clamp((o.dur - t) / B.lifts, 0, 1); if (t > B.dip && lit(cam().x, cam().y)) want *= 0.6; }
    }
    if (isGuest()) for (const h of far.h) h.t = h.open ? Math.max(B.ring, h.t + dt) : Math.min(B.ring - 0.01, h.t + dt);
    for (const h of holes()) { if (h.open && !h.heard) { h.heard = true; if (Math.hypot(h.x - cam().x, h.y - cam().y) < 8) from(h, () => { sfx('song', 131, 0.2); sfx('song', 98, 0.5); }); } }
    gloom += clamp(want - gloom, -2 * dt, 2 * dt); if (gloom < 0.004) gloom = 0;
  }
  const seen = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { phone: !!v, x0: Math.max(0, v ? v.x0 : 0) + 2, x1: Math.min(VW, v ? v.x1 : VW) - 2, y0: Math.max(0, v ? v.y0 : 0) + 2, y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  function drawLamps(ctx) {
    const L = lamps(), y = lyra(), c = cam();   // (nothing in it moves: it is the same with motion reduced)
    const glow = (q, r, z) => {
      if (Math.hypot(q.x - c.x, q.y - c.y) > 14 || !los(c.x, c.y, q.x, q.y)) return; groundRing(ctx, q.x, q.y, r, gloom, [['#3a2208', 3, 0.5], ['#ffce7a', 1.2, 0.9]]); const p = toView(q.x, q.y, ground(q.x, q.y) + z); if (!p) return;
      const R = clamp(95 / Math.max(1, p.depth), 9, 80), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, 'rgba(255,206,122,' + (0.5 * gloom).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - R, p.y - R, R * 2, R * 2);
    };
    for (const q of L) glow(q, B.lamp, 0.5); if (y) glow(y, B.lyra, 0.6);
  }
  // a hole: the edge of the floor, the near end of what is under it, and then nothing. Whatever stands before it hides it
  const dim = (d) => clamp(1.3 - d / 11, 0.2, 1);
  // (twelve of them may be open: the edge is laid out in the same few lists every time)
  const NP = 24, PX = new Float32Array(NP), PY = new Float32Array(NP), PD = new Float32Array(NP), ST = new Float32Array(360), CO = Array.from({ length: NP }, (_, i) => Math.cos(i / NP * Math.PI * 2)), SI = Array.from({ length: NP }, (_, i) => Math.sin(i / NP * Math.PI * 2)), ORDERED = [], further = (a, b) => b.d - a.d;
  function oval(x, y, z) { let n = 0; for (let i = 0; i < NP; i++) { const p = toView(x + CO[i] * B.hole, y + SI[i] * B.hole, z); if (p && p.depth > 0.12) { PX[n] = p.x; PY[n] = p.y; PD[n++] = p.depth; } } return n; }
  function trace(ctx, n) { ctx.beginPath(); for (let i = 0; i < n; i++) if (i) ctx.lineTo(PX[i], PY[i]); else ctx.moveTo(PX[i], PY[i]); ctx.closePath(); }
  const hid = (x, y, d) => { try { return Engine.depthAt(x, y) < d; } catch (err) { return false; } };
  function drawHole(ctx, h) {
    const d = h.d, z = ground(h.x, h.y) + 0.01, R = B.hole; if (d > 11) return;
    if (!h.open) { const u = clamp(h.t / B.ring, 0, 1); groundRing(ctx, h.x, h.y, R, dim(d), [['#0b0810', 2.2, 0.6], ['#cfc6e2', 1, 0.9]]); groundRing(ctx, h.x, h.y, Math.max(0.05, R * u), dim(d), [['#cfc6e2', 0.7, 0.6]]); return; }
    const n = oval(h.x, h.y, z); if (n < 10) return; let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, dn = 1e9, df = 0; for (let i = 0; i < n; i++) { const x = PX[i], y = PY[i], k = PD[i]; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (k < dn) dn = k; if (k > df) df = k; }
    x0 = Math.max(0, x0); x1 = Math.min(VW, x1); const Y0 = Math.max(0, y0), Y1 = Math.min(VIEW_H, y1), close = d < 5; if (x1 <= x0 || Y1 <= Y0) return;
    // the strips of it that nothing stands before
    const sx = Math.max(1, (x1 - x0) / (close ? 16 : 10)), sy = Math.max(1, (Y1 - Y0) / (close ? 6 : 3)); let all = true, m = 0;
    for (let y = Y0; y < Y1 && m < ST.length - 60; y += sy) { const k = clamp((y + sy / 2 - y0) / Math.max(0.1, y1 - y0), 0, 1), far2 = 1 / ((1 - k) / df + k / dn); let a = -1; for (let x = x0; x < x1 + sx; x += sx) { let ok = x < x1; if (ok && hid(Math.min(VW - 1, x + sx / 2), Math.min(VIEW_H - 1, y + sy / 2), far2 - 0.3)) ok = all = false; if (ok && a < 0) a = x; else if (!ok && a >= 0) { ST[m++] = a; ST[m++] = y; ST[m++] = Math.min(x, x1) - a; a = -1; } } }
    if (!m) return; ctx.save(); if (!all) { ctx.beginPath(); for (let i = 0; i < m; i += 3) ctx.rect(ST[i], ST[i + 1], ST[i + 2], sy + 0.05); ctx.clip(); }
    trace(ctx, n); ctx.globalAlpha = dim(d); ctx.strokeStyle = '#0b0810'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = close ? '#2c2535' : '#0d0a12'; ctx.fill();
    if (close) {   // near by, the end of the floor and what is under it; from further off it is only dark
      ctx.save(); ctx.clip(); let q = oval(h.x, h.y, z - 0.1); if (q > 9) { trace(ctx, q); ctx.fillStyle = '#130f18'; ctx.fill(); }
      q = oval(h.x, h.y, z - 0.24); if (q > 9) { trace(ctx, q); ctx.fillStyle = '#030205'; ctx.fill(); } ctx.restore(); trace(ctx, oval(h.x, h.y, z));
    }
    ctx.globalAlpha = 0.8 * dim(d); ctx.strokeStyle = '#b9b0cc'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore();
  }
  // the name it sings, four times, and four strokes that fill. They are the four whose tombs open its door (js/data.js TOMB_NOTES), from the highest note to the lowest, as they were rung: one each time the naming comes round
  const NAMES = (() => { try { return TOMB_NOTES.slice().sort((a, b) => b[1] - a[1]).map((t) => t[0]); } catch (e) { return ['', '', '', '']; } })();
  const nameNow = (e) => NAMES[(isGuest() ? far.v : e.m226m ? e.m226m.v : 0) % NAMES.length];
  // at the foot of the pillar it goes to: a ring as wide as its hands reach, closing as they do, and the name. Turned from it, the name is at the side it lies on
  function drawName(ctx, e, o, edge) {
    if (o.x == null) return; const q = nth(o.t)[1], u = clamp(q / B.shut, 0, 1), fade = q < B.shut ? 1 : clamp(1 - (q - B.shut) / (B.say - B.shut), 0, 1); if (!edge) { groundRing(ctx, o.x, o.y, B.round, fade, [['#140d06', 2.8, 0.6], ['#f3d9a4', 1.3, 0.95]]); groundRing(ctx, o.x, o.y, Math.max(0.6, B.round * (1 - 0.7 * u)), fade, [['#f3d9a4', 0.8, 0.6]]); }
    const c = cam(), a = Math.atan2(c.y - o.y, c.x - o.x), d = Math.hypot(c.x - o.x, c.y - o.y), near = Math.min(1.1, d * 0.5), v = seen(), p = toView(o.x + Math.cos(a) * near, o.y + Math.sin(a) * near, ground(o.x, o.y) + 0.12), name = nameNow(e), turn = normAng(Math.atan2(o.y - c.y, o.x - c.x) - c.dir);
    const on = p && Math.abs(turn) < 1.2 && p.x > v.x0 && p.x < v.x1; if (on === !!edge) return; const size = on ? clamp(52 / Math.max(1, p.depth), 9, 15) : 10; ctx.font = size.toFixed(1) + 'px "Alegreya SC", serif'; ctx.textBaseline = 'middle'; ctx.textAlign = on ? 'center' : turn < 0 ? 'left' : 'right';
    // clear of your sword hand, and of a phone's buttons: out of the right third below the middle. It slides along the ring, and no further than it must
    const w = ctx.measureText(name).width / 2, lim = v.x0 + (v.x1 - v.x0) * 0.66 - w; let at = p, x = turn < 0 ? v.x0 + 9 : v.x1 - 9, y = v.y0 + (v.y1 - v.y0) * (turn < 0 ? 0.56 : 0.36), aside = !on;
    if (on) { for (let i = 1; at.x > lim && i <= 14; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.22, z = toView(o.x + Math.cos(b) * near, o.y + Math.sin(b) * near, ground(o.x, o.y) + 0.12); if (z && z.x < at.x) at = z; } x = clamp(at.x, v.x0 + w, lim); y = clamp(at.y, v.y0 + 40, v.y1 - 22); aside = at.x - x > 24; }
    ctx.globalAlpha = 0.85 * fade; ctx.fillStyle = '#05040a'; ctx.fillText(name, x + 0.7, y + 0.8); ctx.globalAlpha = fade; ctx.fillStyle = '#f3d9a4'; ctx.fillText(name, x, y);
    if (aside) { const k = turn < 0 && !on ? -1 : 1, X = on ? x + w + 8 : k < 0 ? v.x0 + 2 : v.x1 - 2; ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X - k * 4.5, y - 3.5); ctx.lineTo(X - k * 4.5, y + 3.5); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1;
  }
  const behind = (fn) => { if (typeof BODY21 === 'object' && BODY21 && BODY21.under) BODY21.under(fn); else fn(Engine.ctx); };   // behind your own hands, in either view (js/body21.js)
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title' || G.dead) return; const A = []; for (const e of G.ents) if (alive(e)) { const o = doing(e); if (o) A.push([e, o]); } if (!A.length && !gloom) return;
    if (gloom) { const ctx = Engine.ctx; ctx.save(); ctx.fillStyle = 'rgba(5,4,10,' + (0.8 * gloom).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VIEW_H); ctx.restore(); }   // (the dark is on your hands too)
    behind((ctx) => paint(ctx, A)); for (const [e, o] of A) if (o.k === 'name') { const ctx = Engine.ctx; ctx.save(); drawName(ctx, e, o, true); ctx.restore(); }   // (what tells you to turn round lies over your hands)
  }
  function paint(ctx, A) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); if (gloom) drawLamps(ctx);
    for (const [e, o] of A) {
      if (o.k === 'gone') { const c = cam(); ORDERED.length = 0; for (const h of holes()) { h.d = Math.hypot(h.x - c.x, h.y - c.y); ORDERED.push(h); } ORDERED.sort(further); for (const h of ORDERED) drawHole(ctx, h); } else if (o.k === 'name') drawName(ctx, e, o);
      else if (o.x != null && (o.k === 'lower' || (o.k === 'rise' && o.t < B.up))) { const u = o.k === 'lower' ? clamp((o.t - B.bow - B.sink) / (B.below + B.up), 0, 1) : clamp((o.t + B.below) / (B.below + B.up), 0, 1); groundRing(ctx, o.x, o.y, B.spot, 1, [['#140d06', 2.6, 0.55], ['#cfc6e2', 1.1, 0.85]]); groundRing(ctx, o.x, o.y, Math.max(0.08, B.spot * u), 0.9, [['#cfc6e2', 0.8, 0.7]]); }
    }
    ctx.restore();
  }

  function tick(dt) {
    grip(dt); if (hold > 0) hold = singing() ? Math.max(0, hold - dt) : 0;
    while (later.length) { const [t, k, ms, one] = later.shift(); try { msg(t, k || '', ms || 2600); } catch (e) { /* no HUD */ } if (!one && k !== 'voice') tellG(t, k); }   // (msg sends the guest what is in 'voice' already: js/sync19.js)
    for (const e of G.ents) { if (e._m226r !== undefined) thick(e); if (alive(e)) whole(e); }
  }
  function reset() { hold = 0; gloom = 0; later.length = 0; far = none(); for (const k of ['host', 'guest']) { letGo(k); HOLD[k].g = 0; } for (const k in told) delete told[k]; try { for (const e of G.ents) if (kindOf(e)) { if (e._m226r !== undefined) { e.radius = e._m226r; delete e._m226r; } e.lightCol = e.m226 = e.m226m = e._m226g = e._m226s = e.m222f = null; } } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) { if (!isGuest()) tick(dt); pages(dt); } } catch (e) { warnOnce('tick', e); } return r; };
    // held: no step; and a swing makes them let go. (The guest's page is told that he is held, and takes no step either: his keys are put by for the length of it)
    const _pm = playerMove; playerMove = function (c, dx, dy) { return HOLD.host.t > 0 && c === cam() && !guestTurn() && !isGuest() ? _pm.call(this, c, 0, 0) : _pm.apply(this, arguments); };
    const _at = attack; attack = function () { if (!isGuest() && !guestTurn() && HOLD.host.t > 0) letGo('host'); return _at.apply(this, arguments); };
    const _sw = OFFICE221.swung; OFFICE221.swung = function (w, guest) { if (guest && HOLD.guest.t > 0) letGo('guest'); return _sw.apply(this, arguments); };
    const _u2 = update; update = function () { if (!isGuest() || !far.held) return _u2.apply(this, arguments); const k = G.keys, T = G.touch, f = [T.fx, T.fy]; G.keys = {}; T.fx = T.fy = 0; try { return _u2.apply(this, arguments); } finally { if (!Object.keys(G.keys).length) G.keys = k; T.fx = f[0]; T.fy = f[1]; } };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100;
    if (sy && sy.extend) sy.extend('s226a', {
      // [quick and held, whose name, then nothing; or a place, x and y; or the holes, x, y and whether it is open]
      host: () => { for (const e of G.ents) if (alive(e) && e.state === 'chase') { const o = e.m226, m = e.m226m, L = [(m && m.sung ? 1 : 0) + (HOLD.guest.t > 0 ? 2 : 0), m ? m.v % NAMES.length : 0]; if (o && o.k === 'gone' && o.H && o.H.length) { for (const h of o.H) L.push(q2(h.x), q2(h.y), h.t >= B.ring ? 1 : 0); return { h: L }; } if (o && o.x != null) return L.concat(q2(o.x), q2(o.y)); if (L[0] || L[1]) return L; } return 0; },
      guest: (v) => {
        const N = (q) => typeof q === 'number' && Number.isFinite(q), H = v && typeof v === 'object' && Array.isArray(v.h) ? v.h : null, A = H || v, was = far; far = none(); if (!Array.isArray(A) || !A.every(N) || A.length > 2 + 3 * 40 || (H ? (A.length - 2) % 3 : A.length !== 2 && A.length !== 4)) return;
        far.q = A[0] & 1; far.held = !!(A[0] & 2); far.v = Math.min(NAMES.length - 1, Math.max(0, A[1] | 0)); if (!H) { if (A.length === 4) { far.x = A[2]; far.y = A[3]; } return; }
        for (let i = 2; i < A.length; i += 3) { const p = was.h.find((q) => q.x === A[i] && q.y === A[i + 1]); far.h.push({ x: A[i], y: A[i + 1], t: p ? p.t : 0, open: !!A[i + 2], heard: !!p && !!p.heard }); }
      },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('unended', { step, code, heard, show, open: (e) => !!e.m226 && (e.m226.k === 'wait' || e.m226.k === 'away') && !singing(), LISTS });   // (Phase 230) its back turned, or waiting for the second voice, it stands open
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { go, holds, shield, under, show, code, heard, lit, lamps, reset, kindOf, NAMES, nameNow, B, TX, LISTS, DUR, SUNK, UP, nth, PILLARS, goes, holes, held, st, dark: () => gloom };
})();
if (typeof window !== 'undefined') window.UNENDED226 = UNENDED226;
