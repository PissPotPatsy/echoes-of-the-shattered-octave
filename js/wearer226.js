// ============================================================
//  wearer226 — Phase 226: a Wearer, in the Trial of the Narrow: its voice is on one side of you and it is on the other, and it learns.
//
//  (Phase 228, the owner, 29 Dec 2026, of the pairs of near-alike moves: "change them now". It went through the place of the last sound.)
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; the entry approved (Phase 220, 19). The books have one Wearer, met once, in the clearing (js/coda.js), and
//  nobody fights that. This is another: "Wearers have eaten a person whole and can hold that person's voice and, at night, almost a
//  shape" (Series Bible, l.156). Whom it ate nobody knows: it never says a name, nor a word of Tobin Ashgrove's. Every number here
//  is [PROPOSED].
//
//    circle   "It'll circle, and it'll use voices, and it will do everything it can to make me walk further out" (Book One, l.6028).
//             Six or seven cells off, about the place it last heard somebody, and it says nothing.
//    call     1.2 s. Then the voice, and the voice is never where it is: "it did not need to stand in one place" (l.2213). Somebody
//             speaks on one side of you, and it stands still on the other. You are told which side, and the voice comes from there.
//    take     0.9 s, its edges reaching out, and then it goes to the voice, through you: "The edges of him were going soft ... like a
//             charcoal drawing someone was smudging with a thumb" (l.1578). Walk to the voice, or stand, and you are in its line. Some
//             of your voice, a little health. The answer: go across, or turn your back on the voice and meet it: a blow in the face as it
//             comes breaks it off, while it does not know that blow too well. For a breath afterwards its back is to where it came from.
//    listen   2 s. Lyra made a sound that "was barely a noise", and "the thing stopped talking at once and *listened*" (l.5384). Here it
//             takes more than that [PROPOSED]: a blow, a run, a Song, a stone, the lure, a companion's voice. It stops dead, its head to the sound and its back to whoever threw it well. It does not go to it (that is
//             the Drowned Hollow's, js/drowned225.js). Of two it takes the nearer. One listening, and then it calls. Make no sound for
//             five seconds and it can hear you breathe, and does not wait to call.
//    learn    0.5 s, its head the other way. "It learned, and it kept what it learned forever" (l.6014): a weapon or a Song lands
//             whole once, then six parts in ten, then three, never less. (The entry said "never the same thing twice running"; the
//             books say for good, and the books win.) From behind, while it attends to something else, a blow counts three times,
//             as on anything that has not noticed you (js/game.js): nine feet of bronze "came out of the dark one second behind him",
//             and it had not heard it coming (l.6098).
//    whistle  0.8 s. The first time it hears a Song it whistles it back wrong, "a sixth instead of a fifth" (l.2127), and nothing
//             comes of it. After that it has it exactly right (l.2229), and it is turned on you: the voice it cost you goes again,
//             and what the Song does is undone. Break it off with a blow, or be five cells off; or sing it something new.
//    burst    "all of that came out at once, in the space of about three seconds, in a wall of sound that knocked Tobiah Marsh off his
//             feet" (l.6102). It throws you back a step and does no harm, and then there is nothing there at all (l.6126).
//
//  Left out, and why: "It won't come where people are ... It wants me alone" (l.6024). In the Trial two may stand in the pit
//  together; it takes the nearest sound. It makes no footfall (js/steps225.js): "It was made of the air" (l.2103).
//  How it runs: as js/dirge225.js, with the same borrowed parts (OFFICE221.kit), signed in to js/fights225.js. What it is doing is
//  e.m226 = { k, t, dur, ... } ('go', on its way to you, is shown as its walk), what it has in mind e.m226m, what it has
//  learned e.m226L; none is saved. Nothing is drawn by chance but its blow. Co-op: the host decides; the act goes in the foe's five
//  bits, the place of the voice, or of the sound, in the extension 's226c'. The burst is each page's own (its figure: js/figs226b.js).
//
//  WEARER226.sound(x, y, loud, who, far) · worth(e, key) · another(e) · show(e) · code(e) · heard(e, n) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const WEARER226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, shove, also, level, guestTurn, isGuest, say, both, tellG, ground, groundRing, postAt, SY, sfx, clamp } = K;
  const B = {
    call: 1.2, listen: 2, tell: 0.9, go: 0.4, spent: 1.7, learn: 0.5, whistle: 0.8,
    ring: [6.5, 5.5, 4.5, 3.4], goes: 2.1, breath: 5, speaks: 3.4, first: 2,  // how far off it keeps (the first that has room); how much faster than its circling it comes; how long between one voice and the next
    hears: [2, 3], run: 1.5, least: 0.3,                           // how far a sound is heard: hears[0] + loudness x hears[1]; what a run is worth; the least that is a sound
    fresh: 1,                                                      // for so long a further sound does not draw it off a nearer one
    near: 1.8, wide: 0.6, past: 1.8, beyond: 3.2, over: 0.5, voice: 8,   // where it stops to take; how wide it is; (its speed in the pass); how far beyond you the voice is, and how far past that it goes; the voice it takes
    met: 0.6, aim: 1.1,                                            // a blow it knows no better than this breaks it off as it comes; how near its line you are still the one it stops for
    land: [1, 0.6, 0.3], behind: 3,
    back: 5, stop: 1.5, mends: 14,                                 // how far its whistle is turned on you; how long the Falling Fifth, turned, holds your feet; what the Tending Note, turned, gives it
    burst: 3, bang: 0.36, wall: 5, knock: 1.2, off: 3.5,           // the bursting; when in it the wall of sound comes, how far it goes and how far it throws; how far it keeps from glass and the Root note
  };
  const TX = {
    name: 'A Wearer', desc: 'It has eaten somebody whole, and it has the voice still. The voice is never where it is, and it never forgets a sound.',
    side: ['Ahead of you', 'To your right', 'Behind you', 'To your left'], from: '{0}, somebody says: "{1}"',
    // (somebody nobody knows. "a mimic never asks a question it does not already have the answer to", Volume IV, l.54: so it asks none)
    says: ['It is only a little further.', 'There you are.', 'I have left the lamp lit for you.', 'Nobody is listening but me.', 'You can put that down now.', 'Come where I can hear you.', 'The kettle is on.', 'I never went anywhere.'],
    listen: 'It stops dead, and turns its head to the sound, and listens.', breath: 'You have made no sound for some time. It can hear you breathe.',
    comes: 'It is not where the voice is. It is on the other side of you, and coming. Step across, or turn and strike it.', miss: 'It goes by you, to where the voice was.', met: 'You meet it, and it breaks off.', knows: 'It knows the sound of that, and comes on through it.', took: 'It goes through you. Your edges go soft, and some of your voice goes with it.',
    first: 'It puts its head over the other way. It has learned the sound of that: {0}.', second: 'It has heard that before. Six parts in ten of the blow land.', third: 'It knows that one exactly. Three parts in ten will land from now on, and never fewer.',
    behind: 'It did not hear that coming. The blow counts three times.',
    wrong: 'It whistles your Song back to you, wrong. The last note falls too far.', right: 'It whistles your Song back to you. It has it exactly right.', turned: 'Your own Song, turned on you. The voice you spent on it goes from you again.', cut: 'The whistle breaks off.',
    mend: 'Something in it knits.', feet: 'Your feet stop to listen.', ward: 'The Root note goes out of you.',
    last: 'It comes apart, and everybody it ever ate comes out of it at once.', after: 'There is nothing on the ground where it stood.', hands: 'your bare hands', song: 'your Song', friend: 'the one who is with you',
  };
  const LISTS = ['circle', 'listen', 'take', 'learn', 'whistle', 'burst', 'call'];
  const TAKE = B.tell + B.go + B.spent, DUR = { circle: 4, listen: B.listen, take: TAKE, learn: B.learn, whistle: B.whistle, burst: B.burst, call: B.call, go: 1 };
  const st = { calls: 0, met: 0, listens: 0, takes: 0, hits: 0, misses: 0, breaths: 0, learned: 0, whistles: 0, turned: 0, cuts: 0, behind: 0, bursts: 0 };
  const hyp = Math.hypot, cam = () => Engine.cam;
  const told = {}, once = (k, fn) => { if (!told[k]) { told[k] = 1; fn(); } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('wearer226: ' + k, e); } catch (_) { /* no console */ } } };
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'wearer');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const HV = { x: 0, y: 0 };                                       // the host's own place (inside the partner's turn the camera is the partner's)
  const host = () => { if (!guestTurn()) { HV.x = cam().x; HV.y = cam().y; } return HV; };
  // where a traveller is, or null when there is nobody to ask about
  const at = (who) => { const ps = PS(); if (who === 'guest') return ps && !ps.down ? { x: ps.x, y: ps.y } : null; return G.dead || (ps && ps.hostDown) ? null : host(); };

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return e.m226; };
  const mind = (e) => e.m226m || (e.m226m = { s: null, next: null, due: false, quiet: 0, side: 1, says: B.first, n: 0, song: null, c: null, stuck: 0 });
  const learned = (e) => e.m226L || (e.m226L = Object.create(null));
  const held = (e) => e.stun > 0 || !!e._p12netEnt;
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f && !held(e) ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k] } : null; } return e.m226 && e.state === 'chase' && !held(e) ? e.m226 : null; };
  // the picture's own time in a take: the pass begins where the figure has it begin (js/figs226b.js, `marks`), and the last of it is standing there
  const MARK = 0.65, takeU = (t) => (t < B.tell ? MARK * t / B.tell : t < B.tell + B.go ? MARK + 0.21 * (t - B.tell) / B.go : 0.86 + 0.14 * clamp((t - B.tell - B.go) / B.spent, 0, 1));
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); if (!o) return null; if (o.k === 'go') return { walk: 'walk' }; return { mv: o.k, u: o.k === 'take' ? takeU(o.t) : clamp(o.t / o.dur, 0, 1) }; }
  const code = (e) => { const o = e.m226; return o && e.state === 'chase' ? LISTS.indexOf(o.k) + 1 : 0; };
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }
  const face = (e, a) => { e.m222f = normAng(a); e.gaze = e.m222f; };
  const turns = (e, a, r) => face(e, Number.isFinite(e.m222f) ? e.m222f + clamp(normAng(a - e.m222f), -r, r) : a);

  // ---------------------------------------------------------------- what it hears
  const hushed = (x, y) => { try { return OFFICE221.hushed(x, y) || !!(typeof QUIET224 !== 'undefined' && QUIET224 && QUIET224.hushed(x, y, false)); } catch (e) { return false; } };
  const still = (e) => { try { return (KIT12.inSilence && KIT12.inSilence(e.x, e.y)) || NARROW28.inPatch(e.x, e.y); } catch (err) { return false; } };   // (inside a quiet of your own making nothing hears: js/kit12.js, js/narrow28.js)
  const afraid = () => { const p = G.player; return (p.glassed && G.glassLock <= 0) || G.rootWard > 0; };
  // a sound at (x, y). who: 'host', 'guest', 'friend' (whoever is with you), 'stone' (something thrown), 'breath'; far: heard this far, whatever its loudness
  function sound(x, y, loud, who, far) {
    if (isGuest() || !G.ents || (!far && !(loud >= B.least)) || hushed(x, y)) return;
    for (const e of G.ents) if (alive(e) && e.state === 'chase' && hyp(e.x - x, e.y - y) <= (far || B.hears[0] + loud * B.hears[1]) && !still(e)) hear(e, { x, y, who, t: 0 });
  }
  function hear(e, s) {
    const m = mind(e), o = e.m226; m.quiet = 0; if (o && /^(go|take)$/.test(o.k)) { m.next = s; return; } if (m.due && o && o.k !== 'listen') return;   // (once it is coming it does not stop for a sound; and between one coming and the next it listens once)
    const q = m.s; if (q && q.who !== s.who && q.t < B.fresh && hyp(q.x - e.x, q.y - e.y) < hyp(s.x - e.x, s.y - e.y)) return;   // (of two sounds together, the nearer)
    m.s = s; if (!o || /^(circle|call)$/.test(o.k)) listens(e);
  }
  function listens(e) { mind(e).due = true; st.listens++; act(e, 'listen'); once('listen', () => both(TX.listen, 'warn')); }

  // ---------------------------------------------------------------- what it learns
  // how much of a blow with this lands now; and it is known a little better every time
  const worth = (e, key) => B.land[Math.min(B.land.length - 1, learned(e)[key] || 0)];
  function learns(e, key, name) {
    const L = learned(e), n = L[key] = Math.min(9, (L[key] || 0) + 1); if (n > 3) return;
    if (n > 1) { both(n === 2 ? TX.second : TX.third, 'warn'); return; }
    st.learned++; both(TX.first.replace('{0}', name), 'warn'); const o = e.m226; if (!o || /^(circle|listen|call)$/.test(o.k)) act(e, 'learn', { back: o && o.k === 'listen' ? o.t : null });
  }

  // ---------------------------------------------------------------- how it goes
  const free = (x, y) => { const m = G.map, r = 0.24; return x > 1 && y > 1 && x < m.w - 1 && y < m.h - 1 && !m.isBlocked((x - r) | 0, (y - r) | 0) && !m.isBlocked((x + r) | 0, (y - r) | 0) && !m.isBlocked((x - r) | 0, (y + r) | 0) && !m.isBlocked((x + r) | 0, (y + r) | 0) && !postAt(x, y, null); };
  const floor = (e, x, y) => free(x, y) && Math.abs(ground(x, y) - ground(e.x, e.y)) <= 0.6;
  function slide(e, a, s) { const x = e.x, y = e.y; moveWithSlide(e, Math.cos(a) * s, Math.sin(a) * s, e); return hyp(e.x - x, e.y - y); }
  const pace = (e, dt) => e.def.speed * (e.slowed ? 0.6 : 1) * dt;
  // round the place it last heard somebody, as far off as there is room for
  function circles(e, dt) {
    const m = mind(e), c = m.c || (m.c = nearest(e) || { x: e.x, y: e.y }), th = Math.atan2(e.y - c.y, e.x - c.x), s = pace(e, dt); let P = null;
    for (const r of B.ring) { const a = th + m.side * 0.35, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (free(x, y)) { P = [x, y]; break; } }
    const n = P ? slide(e, Math.atan2(P[1] - e.y, P[0] - e.x), s) : 0; m.stuck = n < s * 0.3 ? m.stuck + dt : 0; if (m.stuck > 0.4) { m.stuck = 0; m.side = -m.side; }
    turns(e, th + Math.PI, 4 * dt);                                // (it has no eyes: it hangs its head toward where it last heard you)
  }
  function nearest(e) { let best = null, bd = 1e9; for (const w of ['host', 'guest']) { const p = at(w); if (!p) continue; const d = hyp(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; best = { x: p.x, y: p.y, who: w }; } } return best; }
  // the voice, at (V.x, V.y): each of you is told which side of him it is on as he stands, and hears it from there
  function speaks(e, V) {
    const m = mind(e), t = TX.says[m.n++ % TX.says.length], side = (x, y, dir) => TX.side[Math.round((((normAng(Math.atan2(V.y - y, V.x - x) - dir)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 2)) % 4], of = (x, y, dir) => TX.from.replace('{0}', side(x, y, dir)).replace('{1}', t), ps = PS();
    const c = ps ? '' : 'voice', mine = of(HV.x, HV.y, HV.dir); if (guestTurn()) K.say2(mine, c); else say(mine, c, 3600); if (ps) tellG(of(ps.x, ps.y, ps.dir), 'voice');   // (a 'voice' of the host's is sent to a guest as it stands, js/sync19.js: each is told his own side)
  }
  // it calls: from beyond whoever is nearest it, on the line it will come by. False when there is something in that line, or nobody
  function calls(e) {
    const m = mind(e), p = nearest(e); if (!p || (!e.def.fearless && afraid()) || !level(e) || !los(e.x, e.y, p.x, p.y)) return false; const d = hyp(p.x - e.x, p.y - e.y), a = d > 0.1 ? Math.atan2(p.y - e.y, p.x - e.x) : e.m222f || 0, ux = Math.cos(a), uy = Math.sin(a); for (let s = 0.3; s < d - 0.4; s += 0.3) if (!floor(e, e.x + ux * s, e.y + uy * s)) return false;
    let L = 0; while (L < B.beyond && !G.map.isBlocked((p.x + ux * (L + 0.4)) | 0, (p.y + uy * (L + 0.4)) | 0)) L += 0.2; if (m.n % 2 === 0) m.side = -m.side;
    m.s = null; m.c = { x: p.x, y: p.y }; m.says = B.speaks; st.calls++; const V = { x: p.x + ux * L, y: p.y + uy * L }; face(e, a); act(e, 'call', { a, x: V.x, y: V.y, x0: e.x, y0: e.y, D: d }); speaks(e, V); return true;
  }
  // how far along its line the first of you is, who is near enough to it to be the one it stops for; nobody, and it is the place where he was
  function ahead(e, o) { let b = null; for (const w of ['host', 'guest']) { const p = at(w); if (!p) continue; const f = (p.x - e.x) * Math.cos(o.a) + (p.y - e.y) * Math.sin(o.a), r = Math.abs((p.y - e.y) * Math.cos(o.a) - (p.x - e.x) * Math.sin(o.a)); if (r < B.aim && f > 0.2 && (b == null || f < b)) b = f; } return b == null ? Math.max(0, o.D - hyp(e.x - o.x0, e.y - o.y0)) : b; }

  const ACTS = {
    circle(e, o, dt) {
      const m = mind(e); circles(e, dt); if ((m.says -= dt) > 0 && m.quiet < B.breath && !m.due) return; if (!e.def.fearless && afraid()) { m.says = 1; m.quiet = 0; m.due = false; return; }
      const breath = m.quiet >= B.breath; if (!calls(e)) { m.says = 0.3; m.due = false; return; } m.quiet = 0; if (breath) { st.breaths++; once('breath', () => both(TX.breath, 'warn')); }
    },
    listen(e, o, dt) {
      const m = mind(e), s = m.s; if (!s) { act(e, 'circle'); return; } turns(e, Math.atan2(s.y - e.y, s.x - e.x), 5 * dt); if (o.t < o.dur && !(m.song && o.t >= B.call)) return;
      if (m.song) { const w = m.song; m.song = null; st.whistles++; act(e, 'whistle', w); if (w.right) both(TX.right, 'bad'); return; } m.s = null; if (!calls(e)) { m.c = { x: s.x, y: s.y }; m.due = false; act(e, 'circle'); }   // (something in the way: it goes round the place, and another sound will stop it)
    },
    call(e, o) { if (o.t < o.dur) return; once('comes', () => both(TX.comes, 'warn')); act(e, 'go', { a: o.a, x: o.x, y: o.y, x0: o.x0, y0: o.y0, D: o.D }); },
    // along its line, till the one it is after is within its reach; or, if he has left the line, till it is where he was
    go(e, o, dt) {
      const m = mind(e), f = ahead(e, o), v = (o.x - e.x) * Math.cos(o.a) + (o.y - e.y) * Math.sin(o.a); face(e, o.a); if (Math.min(f, v) <= B.near) { st.takes++; act(e, 'take', { a: o.a, x: o.x, y: o.y, L: Math.max(v, Math.min(f, B.near)) + B.over, got: {} }); return; }
      const s = pace(e, dt) * B.goes, x = e.x + Math.cos(o.a) * s, y = e.y + Math.sin(o.a) * s; if (floor(e, x, y)) { e.x = x; e.y = y; m.stuck = 0; } else m.stuck += dt; if (m.stuck > 0.5 || o.t > 6) { m.stuck = 0; m.due = false; m.says = 1; act(e, 'circle'); }
    },
    take(e, o, dt) {
      const m = mind(e); face(e, o.a); if (o.t < B.tell) return;
      if (!o.end) {
        const x0 = e.x, y0 = e.y; for (let left = Math.min(o.L, B.past * 2 / B.go * dt); left > 1e-6;) { const s = Math.min(0.12, left), x = e.x + Math.cos(o.a) * s, y = e.y + Math.sin(o.a) * s; left -= s; o.L -= s; if (!floor(e, x, y)) { o.L = 0; break; } e.x = x; e.y = y; }
        const x1 = e.x, y1 = e.y, through = () => { const w = guestTurn() ? 'guest' : 'host', c = cam(); if (o.got[w] || G.dead || !level(e) || off(c.x, c.y, x0, y0, x1, y1) > B.wide) return; o.got[w] = true; smudges(e); };
        through(); also(e, through); if (e.stun > 0) return; if (o.L <= 1e-6 || o.t >= B.tell + B.go * 2.5) { o.end = true; o.t = B.tell + B.go; }
      }
      if (o.t < o.dur) return; if (!o.got.host && !o.got.guest) { st.misses++; once('miss', () => both(TX.miss, 'good')); }
      m.s = m.next; m.next = null; m.due = false; m.quiet = 0; m.says = B.speaks; const p = nearest(e); if (p) m.c = { x: p.x, y: p.y }; if (m.s && m.s.t < 1.6) listens(e); else { m.s = null; act(e, 'circle'); }
    },
    learn(e, o) { if (o.t < o.dur) return; const m = mind(e); if (m.s) { act(e, 'listen').t = o.back || 0; } else act(e, 'circle'); },
    whistle(e, o) { if (o.t < o.dur) return; if (o.right) { turnedOn(e, o); also(e, () => turnedOn(e, o)); } else both(TX.wrong, 'warn'); { const m = mind(e), s = m.s; m.s = null; if (!calls(e)) { if (s) m.c = { x: s.x, y: s.y }; m.due = false; act(e, 'circle'); } } },
  };
  const off = (px, py, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, u = L > 1e-9 ? clamp(((px - x0) * dx + (py - y0) * dy) / L, 0, 1) : 0; return hyp(px - x0 - dx * u, py - y0 - dy * u); };
  // it goes through someone: no steel is in the way of it, and it is as easily slipped as any blow
  function smudges(e) {
    const r = blow(e, 99, e.def.dmg[0], e.def.dmg[1], { heavy: true, mute: true }); if (r !== 'hit') return; st.hits++; const p = G.player; p.voice = Math.max(0, p.voice - B.voice); if (!guestTurn()) try { fx('hurt', 500); } catch (err) { /* no overlay */ }
    if (!G.dead) say(TX.took, 'bad', 2600);
  }
  // your Song again, and you are the one it is sung at
  function turnedOn(e, o) {
    const c = cam(), p = G.player, g = guestTurn(), s = SONGS[o.id]; if (G.dead || hyp(c.x - e.x, c.y - e.y) > B.back || !los(e.x, e.y, c.x, c.y) || hushed(c.x, c.y)) return;
    st.turned++; p.voice = Math.max(0, p.voice - (s && s.cost > 0 ? s.cost : 6)); say(TX.turned, 'bad', 3000); if (o.id === 'tending' && !o.fed) { o.fed = true; e.hp = Math.min(e.hpMax || e.hp, e.hp + B.mends); say(TX.mend, 'bad', 2200); }
    if (g) return; if (o.id === 'fifth') { G.webT = Math.max(G.webT || 0, B.stop); say(TX.feet, 'bad', 2200); } if (o.id === 'root' && G.rootWard > 0) { G.rootWard = 0; say(TX.ward, 'bad', 2200); }
  }

  // ---------------------------------------------------------------- its step
  function step(e, dt, dist) {
    if (!kindOf(e)) return false; const m = mind(e); e.cool = 1; e.alertT = Math.max(e.alertT, 8);   // (the game's own blow never comes; and it does not forget there is somebody here)
    if (!Number.isFinite(e.m222f)) face(e, K.heading(e)); if (m.s) m.s.t += dt; if (m.next) m.next.t += dt; m.quiet += dt; let o = e.m226 || act(e, 'circle');
    // it keeps off glass and the Root note, as the rest of the Cacophony does (js/game.js)
    if (!e.def.fearless && afraid() && o.k !== 'take') { const c = cam(); if (m.s && hyp(m.s.x - c.x, m.s.y - c.y) < B.off) { m.s = null; m.c = { x: c.x, y: c.y }; } if (/^(call|go)$/.test(o.k)) act(e, 'circle'); if (dist < B.off) { slide(e, K.heading(e) + Math.PI, pace(e, dt)); if (o.k !== 'whistle') { if (e.m226.k !== 'circle') act(e, 'circle'); return true; } } }
    o = e.m226; o.t += dt; if (o.k === 'circle') o.t %= DUR.circle; ACTS[o.k](e, o, dt); return true;
  }
  // before its step: thrown back or held, it loses what it was at, and goes on with the last sound it heard
  function before(e) {
    host(); if (!guestTurn()) HV.dir = cam().dir; const o = e.m226; if (e.state !== 'chase') { if (o) e.m226 = null; return; } if (o && held(e) && o.k !== 'circle') { const m = mind(e); if (o.k === 'take') { m.s = m.next; m.next = null; } act(e, 'circle'); if (m.s) act(e, 'listen'); else m.says = Math.max(m.says, 1); }
    // (made of the air: it is in nobody's way while it is over him)
    let over = false; for (const w of ['host', 'guest']) { const p = at(w); if (p && hyp(p.x - e.x, p.y - e.y) < 0.66) over = true; } e.solid = !over;
  }

  // ---------------------------------------------------------------- struck
  // from behind, while it attends to something else: it did not hear it coming
  const unheard = (e, x, y) => { const o = e.m226; return !!o && /^(listen|call|go|whistle|take)$/.test(o.k) && isBehind(e, x, y); };
  // a blow in the face as it comes. It breaks it off, unless it knows the sound of that one too well by now
  function meets(e, key) { const o = e.m226, m = mind(e); if (!o || !(o.k === 'go' || (o.k === 'take' && o.t < B.tell))) return; if (worth(e, key) < B.met) { once('knows', () => both(TX.knows, 'warn')); return; } st.met++; once('met', () => both(TX.met, 'good')); m.s = m.next = null; m.due = false; m.quiet = 0; m.says = B.speaks; act(e, 'learn'); }
  // yours, and your partner's: js/game.js ownTakes asks what it takes of the blow, before the blow is told
  let within = false, blowing = null;
  function takes(e, dmg) { const w = blowing; return w ? Math.max(1, Math.round(dmg * worth(e, w.key) * (w.behind.has(e) ? B.behind : 1))) : dmg; }
  // fn deals a blow. A companion's, and a Song's, tell no number: while fn deals one its health stands at what it would be if all of it landed,
  // so every rule of a kill is the game's own (told: ownTakes has it, and the health is let be)
  function dealt(key, name, x, y, fn, told) {
    if (within || isGuest() || !G.ents) return fn(); const L = G.ents.filter((e) => alive(e) && !e.passive && e.state !== 'passive'); if (!L.length) return fn();
    const Q = L.map((e) => { const b = unheard(e, x, y), f = told ? 1 : worth(e, key) * (b ? B.behind : 1), q = { e, b, f, hp: e.hp }; e.hp /= f; return q; }); within = true; if (told) blowing = { key, behind: new Set(Q.filter((q) => q.b).map((q) => q.e)) };   // (behind it as the swing began: the swing itself it hears)
    try { return fn(); } finally {
      within = false; blowing = null; for (const { e, b, f, hp } of Q) {
        const hit = e.hp < hp / f - 1e-9; if (!e.dead) e.hp = hit ? e.hp * f : hp; if (!hit || e.dead) continue;
        if (b) { st.behind++; once('behind', () => both(TX.behind, 'good')); } if (e.m226 && e.m226.k === 'whistle') { st.cuts++; both(TX.cut, 'good'); act(e, 'circle'); }
          if (!b) meets(e, key);
        try { learns(e, key, name); } catch (err) { warnOnce('learns', err); }
      }
    }
  }
  const nameOf = (w) => (!w || w === WEAPONS.hands ? TX.hands : w.name || TX.hands), keyOf = (p) => 'w:' + (p.weapons[p.weapon] || 'hands');
  // a Song has been sung in its hearing: the first time it has it wrong, and after that exactly right
  function sung(id, x, y) {
    if (isGuest() || id === 'murmur' || hushed(x, y)) return; for (const e of G.ents) { if (!alive(e) || e.state !== 'chase' || still(e) || hyp(e.x - x, e.y - y) > 12) continue; const L = learned(e), k = 'h:' + id, n = L[k] = Math.min(9, (L[k] || 0) + 1); mind(e).song = { id, right: n > 1 }; }
  }

  // ---------------------------------------------------------------- another one, and its end
  let DEF = null;
  // in the Trial it is not the story's: another name, and other words (on either page, and after a load)
  function other() { const d = ENEMIES.wearer; if (!DEF || DEF.of !== d) DEF = { of: d, def: Object.assign({}, d, { name: TX.name, desc: TX.desc }) }; return DEF.def; }
  function another(e) { if (e.def === ENEMIES.wearer) e.def = other(); return e; }
  const bursts = [], live = new Set();
  const VOICES = [0, 0.3, 0.7, 1.05, 1.5, 1.9, 2.4];
  function from(x, y, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = { x, y }; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  function wall(b) {
    const back = () => { const c = cam(); if (!G.dead && hyp(c.x - b.x, c.y - b.y) <= B.wall && los(b.x, b.y, c.x, c.y)) shove(b, B.knock); }, ps = PS(); if (!(ps && ps.hostDown)) back(); also(b.e, back);
  }
  function tick(dt) {
    const pit = G.mapId === 'arena', now = G.ents; host(); for (const e of now) if (e.kind === 'enemy' && e.def && e.def.own === 'wearer' && !e.dead && !e.hidden) { if (pit) another(e); live.add(e); }
    for (const e of live) { if (now.indexOf(e) < 0) live.delete(e); else if (e.dead) { live.delete(e); st.bursts++; bursts.push({ e, x: e.x, y: e.y, t: 0, i: 0, map: G.mapId }); } }
    for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.t += dt; if (b.map !== G.mapId || b.t > B.burst) { bursts.splice(i, 1); if (b.map === G.mapId && !isGuest()) both(TX.after, 'good'); continue; } if (!b.bang && b.t >= B.bang) { b.bang = true; if (!isGuest()) wall(b); } while (b.i < VOICES.length && b.t >= VOICES[b.i]) { const n = b.i++; from(b.x, b.y, () => { sfx('voice'); if (n % 2) sfx('song', 120 + n * 31, 0.8); }); } }
    ears();
  }

  // ---------------------------------------------------------------- to the ear and the eye, on each page by what it is doing
  function ears() {
    for (const e of G.ents) {
      if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null, k = !o ? null : o.k === 'take' && o.t >= B.tell ? 'pass' : o.k, was = e._m226s; if (k === was) continue; const v = k === 'call' ? marks().find((q) => q[2]) : null; if (k === 'call' && !v) continue; e._m226s = k; if (!k || hyp(e.x - cam().x, e.y - cam().y) > 13) continue;
      from(v ? v[0] : e.x, v ? v[1] : e.y, () => { if (k === 'call') sfx('voice'); else if (k === 'take') sfx('enemy', e.def, 'alert'); else if (k === 'pass') sfx('swing', { twoHanded: true }); else if (k === 'learn') sfx('song', 174, 0.3); else if (k === 'whistle') { sfx('song', 349, 0.35); sfx('song', 233, 0.7); } });
    }
  }
  let far = null;                                                  // on a guest's page: the places of the sounds, as the host sent them
  // the place of the voice, or of the sound it is listening to, as a mark on the ground. Which side it is on is the whole of the fight, so it is shown
  function marks() { if (isGuest()) return far || []; const L = []; for (const e of G.ents) { if (!alive(e) || e.state !== 'chase' || held(e)) continue; const o = e.m226, v = o && (/^(call|go)$/.test(o.k) || (o.k === 'take' && !o.end)), s = v ? o : o && /^(listen|whistle|learn)$/.test(o.k) ? mind(e).s : null; if (s) L.push([s.x, s.y, v ? 1 : 0]); } return L; }
  const calm = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  // the voice is out of your sight: three thin rings at the edge of the view, on its side of you (the foot of it, when it is behind)
  function where(x, y) { const c = cam(), a = normAng(Math.atan2(y - c.y, x - c.x) - c.dir); return Math.abs(a) < 0.55 ? null : Math.abs(a) > 2.36 ? 'behind' : a < 0 ? 'left' : 'right'; }
  // what of the view is shown: a phone crops it (js/phone131.js)
  const seen = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { x0: Math.max(0, v ? v.x0 : 0), x1: Math.min(VW, v ? v.x1 : VW), y0: Math.max(0, v ? v.y0 : 0), y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  const rim = (w) => { const v = seen(); return { x: w === 'left' ? v.x0 : w === 'right' ? v.x1 : (v.x0 + v.x1) / 2, y: w === 'behind' ? v.y1 : (v.y0 + v.y1) / 2 }; };
  function edge(ctx, x, y) {
    const w = where(x, y); if (!w) return; const { x: X, y: Y } = rim(w), u = calm() ? 0.5 : (ANIM.T * 0.9) % 1, k = VIEW_H / 200;
    for (let i = 0; i < 3; i++) { const v = (i + u) / 3; ctx.globalAlpha = 0.85 * (1 - v) + 0.1; ctx.strokeStyle = '#f0e4c8'; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.arc(X, Y, (8 + 26 * v) * k, 0, Math.PI * 2); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return; const M = marks(); if (!M.length && !bursts.length) return; const ctx = Engine.ctx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip();
    for (const [x, y, t] of M) { const u = calm() ? 0.5 : (ANIM.T * 0.9) % 1; groundRing(ctx, x, y, B.wide, 1, [['#0c1214', 2.6, 0.45], [t ? '#f0e4c8' : '#b9cfd0', 1.1, 0.85]]); if (t) groundRing(ctx, x, y, B.wide * (0.15 + 0.8 * u), 1 - u * 0.7, [['#f0e4c8', 0.8, 0.55]]); }
    for (const [x, y, t] of M) if (t) edge(ctx, x, y);
    for (const b of bursts) { const t = b.t - B.bang, R = B.wall * clamp(t / 0.5, 0, 1), f = t < 0 ? 0 : clamp(1 - t / 0.9, 0, 1); if (f > 0 && R > 0.1) groundRing(ctx, b.x, b.y, calm() ? B.wall * 0.6 : R, f, [['#dfe8e6', 3.4, 0.3], ['#eef4f2', 1.1, 0.8]]); }
    ctx.restore();
  }

  function reset() { for (const k in told) delete told[k]; far = null; bursts.length = 0; live.clear(); try { for (const e of G.ents) if (kindOf(e)) { e.m226 = e.m226m = e.m226r = e._m226g = e._m226s = e.m222f = null; e.solid = true; } } catch (err) { /* no world */ } }
  function wire() {
    let inFoe = 0, by = 'host', spot = null;
    const _eu = enemyUpdate; enemyUpdate = function (e) { inFoe++; try { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); } finally { inFoe--; } };
    // what is loud, and where: as js/drowned225.js has it (its `from` moves a companion's noise to where the companion stands)
    const _an = addNoise; addNoise = function (n) {
      const n0 = G.noise, r = _an.apply(this, arguments); try { if (!inFoe && Number(n) > 0) { const got = G.noise >= 10 ? Number(n) : G.noise - n0, w = spot || at(by); if (w && got > 0) sound(w.x, w.y, got, spot ? 'friend' : by); } } catch (e) { warnOnce('noise', e); } return r;
    };
    if (typeof DROWNED225 !== 'undefined' && DROWNED225 && DROWNED225.from) { const _f = DROWNED225.from; DROWNED225.from = function (x, y, fn) { const was = spot; spot = { x, y }; try { return _f.call(this, x, y, fn); } finally { spot = was; } }; }
    const steps = (who, p, run, boots) => { if (run && !boots) { const w = at(who); if (w) sound(w.x, w.y, Math.max(0, B.run + armorNoise(p) * 0.4), who); } };
    const _un = updateNarrow; updateNarrow = function (dt, moving, running) { const r = _un.apply(this, arguments); try { if (moving && running && G.noise > 0 && G.state === 'play') steps('host', G.player, true, isWorn('a_p114g_boots')); } catch (e) { warnOnce('steps', e); } return r; };
    const _td = throwDistraction; throwDistraction = function (id) {
      let p = null; try { p = distractionImpact(id); } catch (e) { /* none */ } const r = _td.apply(this, arguments);
      try { const d = typeof DISTRACTIONS !== 'undefined' && DISTRACTIONS[id]; if (r === true && p && d) for (const e of G.ents) if (alive(e) && e.state === 'chase' && !still(e) && hyp(e.x - p.x, e.y - p.y) <= d.hearing * (los(e.x, e.y, p.x, p.y) ? 1 : 0.35)) hear(e, { x: p.x, y: p.y, who: 'stone', t: 0 }); } catch (e) { warnOnce('stone', e); } return r;
    };
    const _at = attack; attack = function () { const a = arguments, p = G.player; return dealt(keyOf(p), nameOf(currentWeapon()), cam().x, cam().y, () => _at.apply(this, a), true); };
    if (typeof partyHit === 'function') { const _ph = partyHit; partyHit = function () { const a = arguments; let e = null; try { e = partyEnt(); } catch (err) { /* nobody */ } e = e || cam(); return dealt('p:' + ((G.party && G.party.id) || ''), TX.friend, e.x, e.y, () => _ph.apply(this, a)); }; }
    const _cs = castSong; castSong = function (id) {
      if (isGuest()) return _cs.apply(this, arguments); const a = arguments, t0 = G.song.t, v0 = G.player.voice, s = SONGS[id], r = dealt('s:' + id, (s && s.name) || TX.song, cam().x, cam().y, () => _cs.apply(this, a)); try { if (s && G.song.t > 0 && G.song.t !== t0 && (G.player.voice < v0 || !(s.cost > 0))) sung(id, cam().x, cam().y); } catch (e) { warnOnce('song', e); } return r;
    };
    if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _in = PARTNER19.input; PARTNER19.input = function (cmd) {
      const a = arguments, was = by, ps = K.PS(); by = 'guest';
      try { if (!cmd || !ps || !ps.pp) return _in.apply(this, a); if (cmd.t === 'attack') return dealt(keyOf(ps.pp), nameOf(WEAPONS[ps.pp.weapons[ps.pp.weapon]]), ps.x, ps.y, () => _in.apply(this, a), true); const r = _in.apply(this, a); if (cmd.t === 'song' && r && r.ok) sung(cmd.id, ps.x, ps.y); return r; } finally { by = was; }
    }; }
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) { tick(dt); const ps = live.size && !isGuest() ? PS() : null; if (ps && !ps.down) { let g = null; try { g = SY().guestHere(); } catch (e) { /* no link */ } steps('guest', ps.pp, g ? g.run : !!(ps.held && ps.held.run) && ps.spd > 0.5, ps.pp.armor && ps.pp.armor.feet === 'a_p114g_boots'); } } } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100; if (sy && sy.extend) sy.extend('s226c', {
      host: () => { const L = marks(); return L.length ? [].concat(...L.slice(0, 4).map((q) => [q2(q[0]), q2(q[1]), q[2]])) : 0; },
      guest: (v) => { far = null; if (!Array.isArray(v) || v.length > 12 || v.length % 3 || !v.every((q) => typeof q === 'number' && Number.isFinite(q))) return; far = []; for (let i = 0; i < v.length; i += 3) far.push([v[i], v[i + 1], v[i + 2] ? 1 : 0]); },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('wearer', { step, code, heard, show, takes, LISTS, last: () => TX.last });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { sound, worth, other, another, marks, where, rim, bursts, show, code, heard, reset, kindOf, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.WEARER226 = WEARER226;
