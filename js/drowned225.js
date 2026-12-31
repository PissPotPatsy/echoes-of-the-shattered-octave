// ============================================================
//  drowned225 — Phase 225: the Drowned Hollow, with a fight of its own, and a way to leave the person standing.
//
//  The owner, 25 Dec 2026 (17:39): "yes the player can" (save one as well as kill it). "as few enemies as possible to have the same
//  attack patterns and moves"; "consult the lore and build off of that". A Hollow is "a person with the top layer lifted off, and
//  what is left underneath keeps working, the way a mill keeps turning when the miller has gone" (Book One, l.4157). Nothing in the
//  books puts a Cacophony in one: the thing in it is the game's own, and so is every number here [PROPOSED].
//
//    loop     until something wakes what is in it, it does its one household gesture (washing a plate, laying a table, lighting lamps:
//             Book One l.4093, 4095, 4239; a coat over the arm: l.5034; pumping: l.1777; and the rest of them, js/figs225a.js; no two
//             on a map the same) and says three or four words now and then
//             (Book Three, Part Two, l.1505). It does not see you at all: "He did not look up. They never did." (Book One, l.4101)
//    stop     1 s. It is what is in it that hears: running within about five paces, a blow, a shot, a Song. The gesture breaks off
//             half-way (l.4313). Make no new noise in that second, and it takes the gesture up again.
//    scream   0.6 s, its head back, and then seventy voices: three noise, as before, once each waking, and every other one in hearing
//             stops to listen. Struck in the 0.6 s it does not come. Under water, silver; with the Lead Ear-Cups it does not carry.
//    thrown   its arms are flung, 0.5 s after they go up, at the PLACE of the last sound you made: "a mouth that goes toward a voice"
//             (l.6080). Be off that spot, quietly.
//    cast     it goes toward the last sound, turning its head about for the next. A thrown stone or the lure reed draws it. After 3 s
//             without a sound it goes back to its gesture and forgets you.
//    wrist    E, held still for 1.2 s: "each of them stopping when she touched him, the way a cart stops when you unhook the horse"
//             (l.3314). From its loop, or while it casts about and has not heard you for 0.6 s. Move or make a noise and what is in
//             it wakes. The Root Note sung within four (l.2984), or its reed, does the same without the hand.
//    out      1.5 s: the thing comes out of its mouth and comes apart. The person is left standing, and takes the gesture up again.
//
//  Asleep (loop, stop, a wrist taken from the loop) it is 'idle' to the rest of the game, and its step is taken here; awake it is
//  'chase', and js/game.js asks FIGHTS225. What it is doing is e.m225 = { k, t, dur, ... }, never saved. One that is saved is
//  state 'saved', dead and hidden, which every save already carries and checks (js/game.js ENT_FIELDS); the person who stands there
//  is a thing of this page, put back from that word whenever the map is.
//  Co-op: the host decides. What it does goes in the foe's five bits (js/sync19.js), its heading in the direction byte, the people
//  left standing in the extension 's225a'; the guest's hand comes as the action 'p.s225'.
//
//  DROWNED225.step(e, dt, dist) · show(e) · code(e) · heard(e, n) · sound(x, y, loud, who) · prompt() · free(e, who) · note(x, y)
//  · lastWords(e) · S · B · TX · LISTS · DUR · reset()
// ============================================================
'use strict';

const DROWNED225 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { level, guestTurn, isGuest, say, tellG, also, ground, SY, sfx, clamp } = K;
  const B = {
    stop: 1, grace: 0.3, scream: 0.6, thrown: 0.7, at: 0.5, rest: 0.6, beaten: 0.7, quiet: 3, wrist: 1.2, settle: 0.2, unheard: 0.6, out: 1.5, loop: 4,
    ears: [1.5, 0.8], min: 0.3, run: 4.2, guard: 4, hear: 10,          // how far a sound is heard: ears[0] + loudness x ears[1]; the least that is a sound; as loud as a run; one on guard hears no further; how far a scream carries to its own kind
    close: 1.05, spot: 0.75, off: 3.5, stuck: 0.8,                       // how near it goes to the place of a sound; how wide the arms come down; how far it keeps from glass and the Root
    hand: 1.35, aim: 0.6, still: 0.22, sing: 4, near: 5, says: [6, 10], crowd: 10,
  };
  const TX = {
    seen: 'It has not noticed you, and may not. What is in it goes by what it hears.', stop: 'Its hands stop half-way. Something in it is listening.', again: 'It goes back to what it was doing.',
    scream: 'What is in the Drowned Hollow screams in seventy voices at once. Everything in the mist hears it.', broke: 'The scream never comes.',
    miss: 'Its arms come down where you were.', take: 'You take its wrist. Keep still, and make no sound.', slip: 'You lose the wrist, and what is in it wakes.', listen: 'It is listening. Wait until its hands move again.',
    out: 'Something comes up out of its mouth, and comes apart in the air.', free: 'It is still a Hollow. It is only that nobody else is in it now.', prompt: 'E: take its wrist',
    burst: 'What is in {0} bursts, and everything it ever ate comes out at once. The Hollow goes down with it.', to: 'It says, to nobody: "{0}"',
    // by the gesture's name (js/figs225a.js FIGS225A.names): what it says, three or four words, and what is seen of it when it is alone in there
    words: { plate: 'One more plate.', table: 'Four of us tonight.', lamp: 'One more to light.', coat: 'I won\'t be long.', pump: 'Your turn, then mine.', basket: 'And the small one.', argue: 'That is not so.', knock: 'Are you at home?', sweep: 'It never stays clean.', knead: 'A little more flour.', child: 'There now, little one.', wave: 'Mind how you go.', chop: 'Enough for the night.', sow: 'Before the rain comes.', stir: 'It wants more salt.', brush: 'Nearly done now, love.', card: 'Best of the fleece.', cup: 'It has gone cold.' },
    left: {
      plate: 'A Hollow, washing a plate that is not there.', table: 'A Hollow, laying a table that is not there.', lamp: 'A Hollow, lighting a lamp that is not there.', coat: 'A Hollow, putting a coat that is not there over its arm.', pump: 'A Hollow, at a pump that is not there.', basket: 'A Hollow, giving loaves out of a basket that is not there.',
      argue: 'A Hollow, making its point to somebody who is not there.', knock: 'A Hollow, knocking at a door that is not there.', sweep: 'A Hollow, sweeping with a broom that is not there.', knead: 'A Hollow, kneading bread that is not there.', child: 'A Hollow, rocking a child that is not there.', wave: 'A Hollow, waving off somebody who is not there.',
      chop: 'A Hollow, chopping wood that is not there.', sow: 'A Hollow, sowing seed that is not there.', stir: 'A Hollow, stirring a pot that is not there.', brush: 'A Hollow, brushing its hair with a brush that is not there.', card: 'A Hollow, carding wool that is not there.', cup: 'A Hollow, setting down a cup that is not there, and picking it up.',
    },
    leftAny: 'A Hollow, busy with something that is not there.',
  };
  const LISTS = { drowned: ['loop', 'stop', 'scream', 'thrown', 'cast', 'wrist', 'out'] }, L = LISTS.drowned;
  const DUR = { drowned: { loop: B.loop, stop: B.stop, scream: B.scream, thrown: B.thrown, cast: 1.6, wrist: B.wrist, out: B.out } }, D = DUR.drowned;
  const LOOP0 = 10;                                                // sent for the loop: ten and its number
  const S = { told: {}, clock: 0, lures: [], done: [], st: { stops: 0, screams: 0, broken: 0, thrown: 0, hits: 0, wrists: 0, slips: 0, saved: 0 } };
  const HV = { x: 0, y: 0, dir: 0, feet: 0, hp: 0 };               // the host's own place (inside the partner's turn the camera is the partner's)
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('drowned225: ' + k, e); } catch (_) { /* no console */ } } };
  const every = (k, s, fn) => { if (!(S.clock - S.told[k] < s)) { S.told[k] = S.clock; fn(); } };
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'drowned');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const hyp = Math.hypot, cam = () => Engine.cam, host = () => { if (!guestTurn()) { const c = cam(); HV.x = c.x; HV.y = c.y; HV.dir = c.dir; HV.feet = feetOf(G.player); HV.hp = G.player.hp; } return HV; };
  // where a traveller is: null when there is nobody to ask about
  const at = (who) => { if (who !== 'guest') { const ps = PS(); return G.dead || (ps && ps.hostDown) ? null : host(); } const ps = PS(); return ps && !ps.down ? { x: ps.x, y: ps.y, dir: ps.dir, feet: ps.feet || 0, hp: ps.pp.hp } : null; };

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m225 = Object.assign({ k, t: 0, dur: D[k] }, o || {}); return e.m225; };
  const asleep = (e) => !e.m225 || e.m225.k === 'loop' || e.m225.k === 'stop' || !!e.m225.bed;
  // each keeps one gesture, by its place among its own kind on this map, counted from the map's own number: they do not begin again in
  // every place, or most of them would never be seen. (In the Grove Halder lays his table and another lights the lamps already: numbers 1 and 2)
  const FROM = { whispergrove: 3, catacombs: 6, p16d_lower: 9, deepwoods: 12, procdungeon: 14 };
  // (the owner, 25 Dec 2026, 17:52: "make as many as you can be doing something different such as in life"): no two on a map have the
  // same while there are others left, and no two are at the same moment of it
  let loops = 0; const total = () => { if (loops) return loops; let n = 5; try { const g = FIGS225A.loops; n = Array.isArray(g) ? g.length : g | 0; } catch (err) { /* no figures */ } return (loops = clamp(n || 5, 1, 31 - LOOP0)); };
  const PLAIN = ['plate', 'table', 'lamp', 'coat', 'pump'], nameOf = (n) => { try { return FIGS225A.names[n]; } catch (err) { return PLAIN[n]; } };
  function place(e) { if (e.m225i == null) { let i = 0; for (const q of G.ents) if (kindOf(q)) { if (q.m225i == null) q.m225i = i; i++; } if (e.m225i == null) e.m225i = 0; } return e.m225i; }
  const numberOf = (e) => (e.m225n != null ? e.m225n : (e.m225n = ((FROM[G.mapId] || 0) + place(e)) % total())), phase = (e) => (place(e) * 0.618) % 1;
  function sleep(e) { e.state = 'idle'; e.alertT = 0; e.m225e = e.m225r = null; e.m225q = e.m225u = e.m225w = 0; e.m225s = false; act(e, 'loop'); face(e, e.m225f); }
  function listen(e) { S.st.stops++; act(e, 'stop'); if (hyp(e.x - host().x, e.y - host().y) < 8) every('stop', 5, () => say(TX.stop, 'warn', 2400)); }
  // it is awake: it screams, if it has not already in this waking
  function wake(e, k) { e.state = 'chase'; e.alertT = 8; e.m225q = e.m225u = e.m225w = 0; if (k === 'scream' && !e.m225s) { e.m225s = true; act(e, 'scream'); unrolled(() => sfx('enemy', e.def, 'alert')); } else act(e, 'cast'); }
  const face = (e, a) => { e.m222f = a == null ? null : normAng(a); if (a != null) e.gaze = e.m222f; };

  // ---------------------------------------------------------------- what it hears
  // keep: this long it goes on after it, over and above the three seconds (a thrown stone, as long as it holds others)
  function hear(e, x, y, who, keep) {
    e.m225e = { x, y, who, fresh: true }; e.m225q = -(keep || 0); if (who === 'host' || who === 'guest') e.m225u = 0; const o = e.m225;
    if (!o || (e.state !== 'chase' && o.k === 'loop')) { if (e.state !== 'chase') listen(e); } else if (o.k === 'stop') { if (o.t >= B.grace) o.heard = true; } else if (o.k === 'wrist') slips(e, o);
  }
  const still = (e) => { try { return (KIT12.inSilence && KIT12.inSilence(e.x, e.y)) || NARROW28.inPatch(e.x, e.y); } catch (err) { return false; } };   // inside a quiet of your own making nothing hears (js/kit12.js, js/narrow28.js)
  // a sound at (x, y). who: 'host', 'guest', 'friend' (whoever is with you), or 'stone' (something thrown); far: heard this far, whatever its loudness
  function sound(x, y, loud, who, far) {
    if (isGuest() || (!far && !(loud > 0))) return; let r = far;
    if (!far) { try { if (who === 'host' && GEAR87.special('hush')) loud = Math.max(0, (loud - 1.9) * 0.5); } catch (err) { /* no such gear */ } r = (B.ears[0] + loud * B.ears[1] + (G.flags.thread_kept ? 0.8 : 0)) * (typeof UPG !== 'undefined' && UPG.weatherFx ? UPG.weatherFx.hear : 1); }
    for (const e of G.ents) { if (!alive(e) || e.state === 'passive' || e._tg) continue; const d = hyp(e.x - x, e.y - y); if (d <= (e.guard && asleep(e) && !far ? Math.min(r, B.guard) : r) && !still(e)) hear(e, x, y, who); }
  }

  // ---------------------------------------------------------------- how it goes
  const floor = (e, x, y) => !solidAt(x, y, e) && ground(x, y) >= ground(e.x, e.y) - 0.6;
  function slide(e, a, s) { const dx = Math.cos(a) * s, dy = Math.sin(a) * s, x = e.x, y = e.y; if (floor(e, x + dx, y)) e.x += dx; if (floor(e, e.x, y + dy)) e.y += dy; return hyp(e.x - x, e.y - y); }
  const pace = (e, dt) => e.def.speed * (e.slowed ? 0.6 : 1) * dt;
  // toward a place, by a way round what is in between (js/pathing.js finds it); how far it got
  function goes(e, x, y, dt) {
    let R = e.m225r; if (!R || hyp(R.x - x, R.y - y) > 0.6 || (R.t -= dt) <= 0) { let pts = null; try { pts = PATHING.path(G.map, e.x, e.y, x, y, { partial: true }); } catch (err) { /* straight at it */ } R = e.m225r = { x, y, t: 0.7, i: 0, pts: pts && pts.length ? pts : [{ x, y }] }; }
    while (R.i < R.pts.length - 1 && hyp(R.pts[R.i].x - e.x, R.pts[R.i].y - e.y) < 0.35) R.i++;
    const p = R.pts[R.i], a = Math.atan2(p.y - e.y, p.x - e.x), s = pace(e, dt); face(e, a); let n = slide(e, a, s);
    if (n < s * 0.3) for (const q of [0.9, -0.9]) if ((n = slide(e, a + q, s)) >= s * 0.3) break; return n / s;
  }

  // ---------------------------------------------------------------- the arms
  // the game's own blow of a thing that is all sound (js/game.js enemyUpdate): it goes through steel, and is as easily slipped as it was
  function arms(e) {
    const c = cam(), p = G.player, d = e.def, who = guestTurn() ? 'guest' : 'host', AR = armorRating(); hear(e, c.x, c.y, who);   // it has found you, whether they hurt you or not: it knows where you are until you are off that spot
    if (Math.random() <= p.attrs.Agility / 400 + (p.cls.id === 'corsair' ? 0.08 : 0) + AR * 0.003) { say(AR >= 6 && Math.random() < 0.5 ? `${theName(d.name, true)}'s blow skids off your armour.` : `You slip ${theName(d.name, false)}'s blow.`, '', 1800); return; }
    const dmg = Math.max(1, rndi(d.dmg[0], d.dmg[1]) - Math.floor(AR / 9 * (0.6 + Math.random() * 0.4))), hp = p.hp; sfx('enemy', d, 'attack'); damagePlayer(dmg, d.name); if (p.hp < hp) S.st.hits++;
  }
  const under = (o) => { const c = cam(); return hyp(c.x - o.x, c.y - o.y) <= B.spot; };
  function falls(e, o) { if (!under(o) || !level(e) || G.dead || !los(e.x, e.y, cam().x, cam().y)) return false; arms(e); return true; }

  const ACTS = {
    scream(e, o) { if (o.t >= o.dur) { act(e, 'cast'); e.m225q = e.m225u = 0; voice(e); } },
    thrown(e, o) {
      face(e, Math.atan2(o.y - e.y, o.x - e.x));
      if (!o.hit && o.t >= B.at) { o.hit = true; S.st.thrown++; sfx('swing', { twoHanded: true }); if (!falls(e, o)) every('miss', 4, () => say(TX.miss, 'good', 1800)); also(e, () => falls(e, o)); if (typeof partyStruck === 'function') partyStruck(o.x, o.y, B.spot, e.def.dmg[0], e.def.dmg[1]); addNoise(0.8); }
      if (o.t >= o.dur) { act(e, 'cast'); e.m225w = B.rest; }
    },
    cast(e, o, dt) {
      if (e.m225q >= B.quiet) { sleep(e); if (hyp(e.x - host().x, e.y - host().y) < 8) every('again', 5, () => say(TX.again, 'good', 2400)); return; }
      const c = cam(), p = G.player, q = e.m225e, dp = hyp(c.x - e.x, c.y - e.y);
      const fear = !e.def.fearless && ((p.glassed && G.glassLock <= 0) || G.rootWard > 0), look = (a) => face(e, a + Math.sin(o.t * 1.7) * 0.9);
      if (fear && dp < B.off) { const a = Math.atan2(e.y - c.y, e.x - c.x); slide(e, a, pace(e, dt)); face(e, a + Math.PI); return; }   // glass, and the Root Note, keep it off as they did
      if (e.m225w > 0) { e.m225w -= dt; return; }
      if (!q || (fear && hyp(q.x - c.x, q.y - c.y) < B.off)) { look(e.m225g != null ? e.m225g : (e.m225g = e.m222f || 0)); return; }
      const d = hyp(q.x - e.x, q.y - e.y), a = Math.atan2(q.y - e.y, q.x - e.x); if (d > 0.1) e.m225g = a;
      if (d > B.close) { o.j = goes(e, q.x, q.y, dt) < 0.3 ? (o.j || 0) + dt : 0; if (o.j < B.stuck || o.j == null) return; if (d > B.close + 0.6) { q.fresh = false; look(a); return; } }
      if (q.fresh) { q.fresh = false; act(e, 'thrown', { x: q.x, y: q.y }); return; }
      look(e.m225g || a);
    },
    stop(e, o) { if (o.t < o.dur) return; if (o.heard) wake(e, 'scream'); else { sleep(e); if (hyp(e.x - host().x, e.y - host().y) < 8) every('again', 5, () => say(TX.again, 'good', 2400)); } },
    wrist(e, o) {
      const w = at(o.who); if (!w) { sleep(e); return; }              // whoever had it is gone, or down: nobody woke it
      if (o.t < B.settle && hyp(w.x - o.hx, w.y - o.hy) < 0.5) { o.hx = w.x; o.hy = w.y; }   // (come to a stop with your hand already on it)
      if (hyp(w.x - o.hx, w.y - o.hy) > B.still || w.hp < o.hp - 1e-4) { slips(e, o); return; } o.hp = w.hp;
      face(e, Math.atan2(w.y - e.y, w.x - e.x)); if (o.t >= o.dur && !o.over) { o.over = true; S.done.push([e, o.who]); }
    },
    loop(e) {
      if (e.m225f == null) e.m225f = Number.isFinite(e.gaze) ? e.gaze : normAng(numberOf(e) * 2.4 + 0.6); face(e, e.m225f);
    },
  };
  const both = (t, k, ms) => { say(t, k, ms); if (!guestTurn()) tellG(t, k); };
  // a sound or a word of its own that may or may not come, by the clock on the wall (js/grove.js says the scream once in eight
  // seconds), must not use up the fight's dice: they are given back as they were
  let die = 7919; function unrolled(fn) { const R = Math.random; Math.random = () => (die = (die * 16807) % 2147483647) / 2147483647; try { fn(); } catch (err) { warnOnce('sound', err); } finally { Math.random = R; } }
  // the scream itself: js/grove.js has the noise and the words, js/deep16.js the silver, js/gear114d.js the Ear-Cups
  function voice(e) {
    S.st.screams++; let wet = false, cups = false; try { wet = DEEP16.swimming(); } catch (err) { /* dry */ } try { cups = isWorn('a_p114g_cups'); } catch (err) { /* none */ }
    unrolled(() => drownedShriek(e)); if (wet) return; if (!guestTurn()) tellG(TX.scream, 'bad'); if (cups) return;
    for (const q of G.ents) if (q !== e && alive(q) && q.state === 'idle' && q.m225 && q.m225.k === 'loop' && hyp(q.x - e.x, q.y - e.y) <= B.hear && !still(q)) listen(q);
  }
  function slips(e, o) {
    const w = at(o.who); S.st.slips++; if (o.who === 'guest') tellG(TX.slip, 'bad'); else if (guestTurn()) K.say2(TX.slip, 'bad'); else say(TX.slip, 'bad', 2600);
    if (w) e.m225e = { x: w.x, y: w.y, who: o.who, fresh: true }; wake(e, 'scream');
  }

  // ---------------------------------------------------------------- its step, awake (js/game.js asks), and asleep (here)
  function step(e, dt) {
    if (!kindOf(e)) return false; const o = e.m225 || act(e, 'cast'); e.m225q = (e.m225q || 0) + dt; e.m225u = (e.m225u || 0) + dt; o.t += dt; (ACTS[o.k] || ACTS.cast)(e, o, dt);
    e.cool = e.m225 && e.m225.k === 'thrown' && !e.m225.hit ? 0.6 : 1;   // (not used: it stands at 1, and dips while the arms are up, so that js/sync19.js sees one fall)
    return true;
  }
  const pinned = (e) => e._p12net > 0 || !!e._p12netEnt;
  // before the game's step: struck, staggered, netted, sent at somebody, or called off
  function before(e) {
    host(); if (e._m225w) { e._m225w = false; if (e.s200 === 'wind') e.s200 = null; }
    const f = e.hpMax > 0 ? e.hp / e.hpMax : 1; if (e._m225m !== e.hpMax) { if (e._m225m != null && e._m225h !== 2) e._m225h = null; e._m225m = e.hpMax; }   // (a partner come or gone: js/partner19.js counts its health another way, and that is not a wound)
    const lost = e._m225h != null && f < e._m225h - 1e-4; e._m225h = f; let o = e.m225;
    if (e.state === 'investigate') { const v = e.investigation; delete e.investigation; e.state = 'idle'; if (v && Number.isFinite(v.x) && Number.isFinite(v.y)) hear(e, v.x, v.y, 'stone'); o = e.m225; }   // a stone, as it draws others
    if (!o) o = act(e, 'loop');
    if (e.state === 'chase' && asleep(e) && !lost) {                 // sent at you: it starts awake, and knows where you are
      const g = at('guest'), h = at('host'), w = g && (!h || hyp(g.x - e.x, g.y - e.y) < hyp(h.x - e.x, h.y - e.y)) ? 'guest' : 'host', p = at(w); if (p) e.m225e = { x: p.x, y: p.y, who: w, fresh: true }; e.m225s = true; wake(e, 'cast');
    } else if (e.state === 'idle' && !asleep(e)) sleep(e);            // called off (the reed: js/reedcraft.js)
    if (lost) { const k = e.m225.k; if (k === 'scream') { S.st.broken++; act(e, 'cast'); every('broke', 1, () => say(TX.broke, 'good', 2000)); } else if (k === 'wrist') slips(e, e.m225); else if (asleep(e)) wake(e, 'scream'); }
    if ((e.stun > 0 || pinned(e)) && !asleep(e) && /^(scream|thrown)$/.test(e.m225.k)) { if (e.m225.k === 'thrown') e.m225w = B.beaten; else { S.st.broken++; every('broke', 1, () => say(TX.broke, 'good', 2000)); } act(e, 'cast'); }
    if ((e.stun > 0 || pinned(e)) && e.m225.k === 'wrist') slips(e, e.m225);
    if (e.state === 'chase') { e.alertT = 8; const q = e.m225e; if (q && PS() && (q.who === 'guest' || q.who === 'host') && at(q.who)) { e.p19t = q.who; e.p19r = 1; } }   // (it is after whoever made the sound)
  }
  function sleeps(e, dt) {
    const o = e.m225; if (e.stun > 0 || pinned(e) || e._tg) return; o.t += dt; (ACTS[o.k] || ACTS.loop)(e, o, dt); if (e.m225 !== o || o.k !== 'loop') return;
    const h = host(), d = hyp(h.x - e.x, h.y - e.y); if (d > B.near) { const g = at('guest'); if (!g || G.flags.p225_seen || hyp(g.x - e.x, g.y - e.y) > B.near) return; }
    if (!G.flags.p225_seen) { G.flags.p225_seen = true; both(TX.seen, 'warn', 5200); e.m225t = B.says[0]; return; }
    if ((e.m225t = (e.m225t == null ? B.says[0] * 0.5 + place(e) % 5 : e.m225t) - dt) <= 0) { e.m225t = B.says[1] + place(e) % 5; const w = TX.words[nameOf(numberOf(e))]; if (w && (los(e.x, e.y, h.x, h.y) || d > B.near)) every('says', 3, () => say(TX.to.replace('{0}', w), 'voice', 3200)); }
  }

  // ---------------------------------------------------------------- the hand, and the note
  // the one that `w` (a place and a way of looking) could take by the wrist; [it, whether it may be taken now]
  function inHand(w) {
    if (!w) return null; let best = null, bd = B.hand;
    for (const e of G.ents) { if (!alive(e) || e.stun > 0 || e._tg) continue; const d = hyp(e.x - w.x, e.y - w.y); if (d > bd || d < 0.01 || Math.abs(normAng(Math.atan2(e.y - w.y, e.x - w.x) - w.dir)) > B.aim || Math.abs(feetOf(e) - w.feet) > MELEE_RISE || !los(w.x, w.y, e.x, e.y)) continue; bd = d; best = e; }
    return best ? [best, takeable(best)] : null;
  }
  const doing = (e) => { if (isGuest()) { const f = e._m225g; return f ? { k: f.k, g: f.g, f: f.f, t: ANIM.T - f.T0, dur: D[f.k] } : null; } return e.m225 || (e.state === 'idle' ? { k: 'loop', t: 0, dur: 1 } : null); };
  const takeable = (e) => { const o = doing(e); return !!o && (o.k === 'loop' || (o.k === 'cast' && (isGuest() || (e.m225u || 0) >= B.unheard))) && e.state !== 'passive'; };
  function take(who) {
    const h = inHand(at(who)); if (who === 'guest' && !(h && h[1])) { if (at(who)) tellG(TX.listen, 'warn'); return false; } if (!h) return false; const e = h[0], w = at(who); if (!h[1]) { if (e.m225 && e.m225.k === 'stop') { say(TX.listen, 'warn', 2200); return true; } return false; }
    S.st.wrists++; act(e, 'wrist', { who, hx: w.x, hy: w.y, hp: w.hp, bed: e.state !== 'chase' }); if (who === 'guest') tellG(TX.take, 'warn'); else say(TX.take, 'warn', 2400); return true;
  }
  const self = () => { const c = cam(); return { x: c.x, y: c.y, dir: c.dir, feet: feetOf(G.player) }; };
  const prompt = () => { try { if (G.state !== 'play' || G.dead) return ''; const h = inHand(self()); return h && h[1] ? TX.prompt : ''; } catch (err) { warnOnce('prompt', err); return ''; } };
  // the Root Note, or its reed, at (x, y): the thing comes out of every one within four that is not, just then, screaming or after you
  const near4 = (x, y) => G.ents.filter((e) => alive(e) && hyp(e.x - x, e.y - y) <= B.sing && !(e.stun > 0) && e.state !== 'passive' && e.m225 && (e.m225.k === 'stop' || e.m225.k === 'wrist' || takeable(e)));
  const note = (x, y) => { const L = isGuest() ? [] : near4(x, y); for (const e of L) free(e, 'host'); return L.length; };

  // ---------------------------------------------------------------- the thing is out of it
  function free(e, who) {
    if (!alive(e)) return; const n = e.def.xp | 0, f = G.flags; S.st.saved++; numberOf(e); f.p225_saved = Math.min(999, (Number.isInteger(f.p225_saved) && f.p225_saved > 0 ? f.p225_saved : 0) + 1);
    if (e.m225f == null) e.m225f = Number.isFinite(e.m222f) ? e.m222f : 0; if (e.m225 && e.m225.k === 'wrist') e.m225f = e.m222f; e.m225 = e.m225e = e.m225r = null;
    e.state = 'saved'; e.solid = false; e.hidden = true; e.m225o = S.clock;   // (dead a moment later, so that a guest's page does not see it fall)
    // as much as a kill, to each of you; and whatever waited on its death goes on
    try { const ps = K.PS(); if (ps && ps.active && ps.map === G.mapId && ps.pp) { const more = n - Math.floor(n * PARTNER19.B.QUEST_XP_SHARE); ps.pp.xp += more; ps.earned.xp += more; } } catch (err) { /* alone */ }
    questXp(n); stand(e, true); both(TX.out, 'good', 2600); say(TX.free, 'voice', 7000); try { Audio_.sfx.song(174, 1.2); } catch (err) { /* silent */ } void who; if (e.onDeath) try { e.onDeath(); } catch (err) { warnOnce('after', err); }
  }
  const lastWords = (e) => TX.burst.replace('{0}', theName(e.def.name, false));

  // ---------------------------------------------------------------- the person left standing: a thing of this page
  // m225p: { mv, dur, T0, then, next, ph }: a move kept up for `dur` from T0, then the one after it (which takes `next`); ph: how far into a loop it begins
  function person(x, y, f, n, out, def) {
    const room = [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => !G.map.isBlocked((x + i) | 0, (y + j) | 0)));   // (solid only where there is a way round)
    const g = { kind: 'deco', sprite: def ? def.sprite : 'drowned', x, y, scale: def && def.scale || 1, yOff: def && def.yOff || 0, facing: f, gaze: f, solid: room, radius: 0.28, transient: true, _fx19: true, _own19: true, _decor: true, label: TX.left[nameOf(n)] || TX.leftAny, m225p: out ? { mv: 'out', dur: B.out, T0: S.clock, then: 'loop' + n, ph: (n * 0.618) % 1 } : { mv: 'loop' + n, dur: B.loop, T0: 0, then: null, ph: (n * 0.618) % 1 } }; G.ents.push(g); return g;
  }
  const stood = new Map();                                            // the saved foe (or, on a guest's page, its place) -> the person
  function stand(e, out) { const g = stood.get(e); if (g && G.ents.indexOf(g) >= 0) return; stood.set(e, person(e.x, e.y, e.m225f != null ? e.m225f : normAng(numberOf(e) * 2.4 + 0.6), numberOf(e), out, e.def)); }
  function people(now) {
    for (let i = G.ents.length - 1, e; i >= 0; i--) if ((e = G.ents[i]).state === 'saved' && kindOf(e)) { if (!e.dead && (now || !(S.clock - e.m225o < 1))) e.dead = true; e.hidden = true; e.solid = false; stand(e, false); }
    for (const [e, g] of stood) if (G.ents.indexOf(g) < 0) stood.delete(e);
  }
  // on a guest's page they come from the host: [x, y, which, way, out], five numbers each
  function told(v) {
    const L = Array.isArray(v) && v.length % 5 === 0 && v.length <= B.crowd * 5 && v.every((q) => typeof q === 'number' && Number.isFinite(q)) ? v : [], now = new Set();
    for (let i = 0; i < L.length; i += 5) { const n = L[i + 2] | 0, k = L[i] + ',' + L[i + 1]; if (n < 0 || n >= total()) continue; now.add(k); const g = stood.get(k); if (g && G.ents.indexOf(g) >= 0) continue; stood.set(k, person(L[i], L[i + 1], L[i + 3] / 100, n, L[i + 4] === 1, ENEMIES.drowned)); }
    for (const [k, g] of stood) if (!now.has(k)) { const i = G.ents.indexOf(g); if (i >= 0) G.ents.splice(i, 1); stood.delete(k); }
  }
  function crowd() { const v = []; for (const g of stood.values()) if (v.length < B.crowd * 5 && G.ents.indexOf(g) >= 0) v.push(Math.round(g.x * 100) / 100, Math.round(g.y * 100) / 100, +String((g.m225p.then || g.m225p.mv)).slice(4), Math.round(normAng(g.facing) * 100), g.m225p.then ? 1 : 0); return v.length ? v : 0; }

  // ---------------------------------------------------------------- the picture of it
  const or = (e, a, b) => (hasMove(e.sprite, a) ? a : b);           // (its figure has a stop for each gesture, js/figs225a.js; without it, the plain word)
  // a gesture that goes on for ever begins `ph` of the way into itself, so that no two move together (js/moves221.js counts it in e._m)
  function inTime(e, mv, ph) { const M = e._m, F = M && figureOf(e), m = F && F.MOVES[mv]; if (m && (M.mv !== mv || GFX.reduceMotion)) { M.mv = mv; M.t = ph * (m.period || 1); } }
  function show(e) {
    if (!kindOf(e) || e.stun > 0) return null; const o = doing(e); if (!o || o.k === 'loop') { const n = o && o.g != null ? o.g : isGuest() ? 0 : numberOf(e); inTime(e, 'loop' + n, isGuest() ? (n * 0.618) % 1 : phase(e)); return { mv: 'loop' + n, u: 0 }; }
    const u = clamp(o.t / o.dur, 0, 1), n = o.g != null ? o.g : isGuest() ? 0 : numberOf(e); if (o.k === 'cast') return { walk: 'cast', stand: or(e, 'castStand', 'cast'), u: (o.t / o.dur) % 1 };
    return { mv: o.k === 'stop' ? or(e, 'stop' + n, 'stop') : o.k === 'wrist' && !(o.bed || o.f === 'loop') ? or(e, 'wristCast', 'wrist') : o.k, u };
  }
  const code = (e) => { if (!alive(e)) return 0; const o = e.m225; return !o || o.k === 'loop' ? LOOP0 + numberOf(e) : L.indexOf(o.k) + 1; };
  function heard(e, n) { const g = n >= LOOP0 && n < LOOP0 + total() ? n - LOOP0 : null, k = g != null ? 'loop' : L[n - 1] || null, f = e._m225g; if (!k) e._m225g = null; else if (!f || f.k !== k || (g != null && f.g !== g)) e._m225g = { k, g: g != null ? g : f ? f.g : null, f: f && f.k === k ? f.f : f && f.k, T0: ANIM.T }; }
  // a thing of ours that is not a foe (a person left standing; one of the Longest Night's sitting down: js/longnight17.js), drawn from its figure
  const known = new Map(); function figureOf(e) { if (known.has(e.sprite)) return known.get(e.sprite); try { for (const k in MOVES221.FIGS) if (MOVES221.FIGS[k].sheet.sprite === e.sprite) { known.set(e.sprite, MOVES221.FIGS[k]); return MOVES221.FIGS[k]; } } catch (err) { /* no figures */ } return null; }
  const hasMove = (sprite, mv) => { const F = figureOf({ sprite }); return !!(F && F.MOVES[mv]); };
  let painted = -1;
  function picture(e) {
    const F = figureOf(e), p = e.m225p; if (!F) return null; const mv = p.mv; let u = (/^loop/.test(p.mv) ? ANIM.T : S.clock - p.T0) / p.dur;
    const m = F.MOVES[mv]; if (!m) return null; const n = m.n; if (m.loop) u = (GFX.reduceMotion ? 0 : ANIM.T / (m.period || B.loop)) + (p.ph || 0); const i = m.loop || /^(loop|gesture)/.test(mv) ? Math.floor((u % 1) * n) % n : Math.round(clamp(u, 0, 1) * (n - 1));
    // (one new picture a frame at most: the figures' own allowance is only counted while a foe with a figure is in sight, js/moves203.js)
    const o = MOVES203.octantOf(e, cam()); let s = MOVES221.getFrame(F.sheet.key, mv, i, o, false); if (!s && (painted !== ANIM.T || !e._pk225)) { painted = ANIM.T; s = MOVES221.getFrame(F.sheet.key, mv, i, o, true); } s = s || e._pk225; if (!s) return null; e._pk225 = s; return { sprite: s, flip: false };
  }

  // ---------------------------------------------------------------- each step
  function footfalls(p, who, moving, run, boots) {                    // a walk is not heard: only a run, or armour as loud as one
    if (!moving) return; const an = armorNoise(p), loud = run && !boots ? B.run + an * 1.3 : 2.4 + an; if ((run && !boots) || loud >= B.run) { const w = at(who); if (w) sound(w.x, w.y, loud, who); }
  }
  function tick(dt) {
    S.clock += dt; for (const g of G.ents) { const p = g.m225p; if (p && p.then && S.clock - p.T0 >= p.dur) { p.mv = p.then; p.then = null; p.T0 = S.clock; p.dur = p.next || B.loop; } }
    if (isGuest()) return; const ps = PS();
    while (S.done.length) { const [e, who] = S.done.shift(); if (e.m225 && e.m225.over) free(e, who); }
    if (ps && !ps.down) { let g = null; try { const sy = SY(); g = sy && sy.isHost() ? sy.guestHere() : null; } catch (err) { /* no link */ } const run = g ? g.run : !!(ps.held && ps.held.run) && ps.spd > 0.5; footfalls(ps.pp, 'guest', g ? g.moving : ps.spd > 0.5, run, ps.pp.armor && ps.pp.armor.feet === 'a_p114g_boots'); }
    for (const l of S.lures) if ((l.left -= dt) > 0 && (l.next -= dt) <= 0) { l.next = 1.6; sound(l.x, l.y, 0, 'stone', l.r); }
    if (S.lures.length) S.lures = S.lures.filter((l) => l.left > 0);
    people();
  }
  function reset() { S.told = {}; S.lures = []; S.done = []; stood.clear(); try { for (const e of G.ents) if (kindOf(e)) { e.m225 = e.m225e = e.m225r = e.m225n = e.m225i = e.m225f = e.m225g = e.m225t = e._m225g = e._m225h = e.m222f = null; e.m225q = e.m225u = e.m225w = 0; e.m225s = false; } } catch (err) { /* no world */ } }
  const tidy = () => { const f = G.flags; if (!f) return; if (f.p225_saved !== undefined && !(Number.isInteger(f.p225_saved) && f.p225_saved >= 0 && f.p225_saved <= 999)) delete f.p225_saved; if (f.p225_seen !== undefined && f.p225_seen !== true) delete f.p225_seen; };

  function wire() {
    let inFoe = 0, from = 'host', spot = null;
    const _eu = enemyUpdate; enemyUpdate = function (e, dt) {
      const mine = alive(e) && e.state !== 'passive'; inFoe++;
      try {
        if (!mine) return _eu.apply(this, arguments);
        try { before(e); } catch (err) { warnOnce('before', err); }
        if (e.state !== 'chase') {   // asleep: the game runs its stagger, its nets and its fires, and it notices nobody
          e.state = 'passive'; let r; try { r = _eu.apply(this, arguments); } finally { if (e.state === 'passive') e.state = 'idle'; } if (alive(e) && e.state === 'idle') { try { sleeps(e, dt); } catch (err) { warnOnce('loop', err); } } return r;
        }
        const r = _eu.apply(this, arguments), o = e.m225;
        if (alive(e) && o && !e.s200 && (o.k === 'scream' || (o.k === 'thrown' && !o.hit))) { e.s200 = 'wind'; e._m225w = true; }   // (a heavy blow breaks it, js/strike200.js, and a guest is told, js/sync19.js)
        return r;
      } finally { inFoe--; }
    };
    const _an = addNoise; addNoise = function (n) { const r = _an.apply(this, arguments); try { if (!inFoe && Number(n) >= B.min && G.noise > 0) { const w = spot || at(from); if (w) sound(w.x, w.y, G.noise, spot ? 'friend' : from); } } catch (e) { warnOnce('noise', e); } return r; };
    api.from = (x, y, fn) => { const was = spot; spot = { x, y }; try { return fn(); } finally { spot = was; } };   // what is done in fn sounds from there
    const _un = updateNarrow; updateNarrow = function (dt, moving, running) { const r = _un.apply(this, arguments); try { if (moving && G.noise > 0 && G.state === 'play') footfalls(G.player, 'host', true, running, isWorn('a_p114g_boots')); } catch (e) { warnOnce('steps', e); } return r; };
    // a blow that lands: it is after the place it came from, however far that was
    const struck = (who, fn) => { const was = []; for (const e of G.ents) if (alive(e) && e.state !== 'passive') was.push([e, asleep(e) ? e.state : null]); const m = BLOW230.mark(), r = fn(), hit = BLOW230.foes(m); for (const [e, st] of was) if (alive(e) && hit.get(e) > 0) { const w = at(who); if (st) e.state = st; if (w) e.m225e = { x: w.x, y: w.y, who, fresh: true }; e.m225q = e.m225u = 0; e._m225h = 2; } return r; };
    const _at = attack; attack = function () { return isGuest() ? _at.apply(this, arguments) : struck('host', () => _at.apply(this, arguments)); };
    const _cs = castSong; castSong = function (id) { if (id !== 'root' || isGuest()) return _cs.apply(this, arguments); const L = near4(cam().x, cam().y), w0 = G.rootWard || 0, r = _cs.apply(this, arguments); try { if (G.rootWard > w0 && G.song.t > 0) for (const e of L) free(e, 'host'); } catch (e) { warnOnce('root', e); } return r; };
    const _td = throwDistraction; throwDistraction = function (id) {
      let p = null; try { p = distractionImpact(id); } catch (e) { /* none */ } const r = _td.apply(this, arguments);
      try { if (r === true && p && typeof DISTRACTIONS !== 'undefined' && DISTRACTIONS[id]) { const d = DISTRACTIONS[id]; for (const e of G.ents) if (alive(e) && e.state === 'chase' && hyp(e.x - p.x, e.y - p.y) <= d.hearing * (los(e.x, e.y, p.x, p.y) ? 1 : 0.35)) hear(e, p.x, p.y, 'stone', d.duration - B.quiet); if (id === 'p9_reed_lure') S.lures.push({ x: p.x, y: p.y, left: d.duration, next: 1.6, r: d.hearing }); } } catch (e) { warnOnce('stone', e); } return r;
    };
    const _in = interact; interact = function () {
      try {
        if (G.state === 'play' && !G.dead) { const h = inHand(self()), q = h && Engine.pick(G.ents, USE_RANGE); if (h && !(q && q !== h[0] && (q.kind === 'npc' || q.kind === 'item' || (q.kind === 'deco' && q.use)))) { if (isGuest()) { if (h[1] || (h[0]._m225g && h[0]._m225g.k === 'stop')) { SY().sendAction({ a: 'p.s225', v: 1 }); return undefined; } } else if (take('host')) return undefined; } }
      } catch (e) { warnOnce('hand', e); } return _in.apply(this, arguments);
    };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state === 'play' && dt > 0 && G.map && G.player) { tick(dt); if (isGuest()) { const p = prompt(); if (p && G.hint && G.hint.indexOf(p) < 0) { G.hint += ' · ' + p; const el = document.getElementById('hint'); if (el) el.textContent = G.hint; } } } } catch (e) { warnOnce('tick', e); } return r; };
    const _lm = loadMap; loadMap = function () { const r = _lm.apply(this, arguments); try { reset(); tidy(); if (!isGuest()) people(true); } catch (e) { warnOnce('arrive', e); } return r; };
    const _ds = animDirectionalSprite; animDirectionalSprite = function (e) { if (e && e.m225p) { try { const s = picture(e); if (s) return s; } catch (err) { warnOnce('picture', err); } } return _ds.apply(this, arguments); };
    try {
      const sy = SY(); if (sy && sy.extend) sy.extend('s225a', { host: crowd, guest: told });
      if (sy && sy.onGuestAction) sy.onGuestAction((a) => { if (a && a.a === 'p.s225' && G.state === 'play') take('guest'); });
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _pi = PARTNER19.input; PARTNER19.input = function () { const a = arguments, was = from; from = 'guest'; try { return struck('guest', () => _pi.apply(this, a)); } finally { from = was; } }; }
    } catch (e) { warnOnce('co-op', e); }
    FIGHTS225.add('drowned', { step, code, heard, show, last: lastWords, LISTS });
  }
  const api = { step, show, code, heard, sound, prompt, take, inTime, free, note, lastWords, person, hasMove, reset, S, B, TX, LISTS, DUR, kindOf, get clock() { return S.clock; } };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.DROWNED225 = DROWNED225;
