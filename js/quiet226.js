'use strict';
// ============================================================
//  quiet226 — Phase 226: a Quiet, which never strikes. It leans.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; 25 Dec: "approve all" (Phase 220, 21). The lines are Book Two, Part One, Ch1-3 (B2) and Book Three, Part
//  Three (B3). Every number is [PROPOSED].
//
//    the silence   "you stand in a bubble maybe thirty feet across in which your boots make no noise on the boards" (B2 l.93). Within
//                  four cells nothing sounds, yours included. Nothing will warn you: look round.
//    settle        1.8 s. It "hung in the air over the chair for a moment, the way smoke hangs. Then it settled" (B3 l.987).
//    lean          "It did not lunge; it leaned" (B2 l.141). "They take the warm first, and the warm takes a while" (l.97): one health a
//                  second, and after three seconds four. A face under it goes soft, "and then relieved" (B3 l.995, 997), and so do the
//                  words. Walk out from under it: it is slower than you.
//    turn          it goes to a light ("a quiet goes to the light", Series Bible l.158), and then to the nearest warm thing "that was
//                  not holding iron" (B3 l.1147): a companion, a partner. Iron in your hand only means that it would sooner have another.
//    pinned        a boat-hook through the fringe "Pinned it" and it "drew back off Bridie a little, an inch" (l.1009, 1011). Iron, or a
//                  bolt, while it leans: 1.5 s, and it is off whoever was under it. It has to be down for the iron to nail it: hanging or
//                  coming on, it is only wounded. Your bare hands are not iron to it, though js/data.js types them so.
//                  In the books iron only holds one. Here it dies of it still, as it always has in the game: the hush-gift and the shrine of
//                  the hush-lamp need them gone.
//    smoke         "The body closed over the hole like water over a dropped stone" (B2 l.145). Hanging or coming on, two thirds of what
//                  strikes it goes through, and nothing pushes it; down on someone, on your lantern, or held, it takes the whole.
//    swell         "It began to grow." "It found the warm." (l.1051, 1053): leaning unhurt, it has its health back, and its size.
//    shrunk        "there was too much and it was moving, and it shrank" ... "It did not die. It got smaller, and colder" (B2 l.159). The maps
//                  do not mark which water runs. So: any shallows that are not a whole map's floor, and the edge of any deep water (no foe
//                  can stand in the deep). It cannot lean there, goes at half its pace, and wastes, but never to nothing.
//    your lantern  set down (js/lighting.js LANTERN226), it goes to that, and drinks it: eight seconds, and the flame is too low to draw
//                  it. Left alone the flame comes back. It never goes out.
//  The Long Rest (js/howe79.js) is "the oldest of them and the largest" (OLD below): colder, quicker down, and iron holds it less.
//
//  How it runs: as js/drowned225.js, with the same borrowed parts, signed in to js/fights225.js. What it is doing is
//  e.m226 = { k, t, dur, ... }, what it is after e.m226a; nothing is saved. Its size is its health (e.scale, on each page by itself). One
//  that is staged ('passive': js/wilds.js moves the two of the hush-gift) is left alone, but for its silence and its size.
//  Nothing here is drawn by chance. Co-op: the host decides; the guest's page tells it where its lantern is (the action 'p.q226'), and
//  's226e' carries back the host's lantern, how low the guest's burns, and whether one of them is over the guest.
//
//  QUIET226.step(e, dt, dist) · show(e) · code(e) · heard(e, n) · silent(x, y) · light(x, y, R) · wounded(e, iron) · cold(e) · under()
//  · S · G2 · B · OLD · TX · LISTS · DUR · reset()
// ============================================================
const QUIET226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined' || typeof LANTERN226 === 'undefined') return null;
  const K = OFFICE221.kit, { guestTurn, isGuest, say, tellG, ground, SY, clamp } = K;
  const B = {
    air: 4, light: 10, body: 9, over: 1.15, off: 1.55, atLight: 0.45, creep: 0.6,    // how far the silence goes, a light draws it, a warm body draws it; how near it settles, and how far out you must be
    settle: 1.8, again: 0.9, slow: 1, fast: 4, after: 3, forget: 1.5,  // (again: coming down once more on someone it was just lifted off; forget: this long out from under it and the count begins again)
    pin: 1.5, nails: 0.8, inch: 0.2, iron: 1, turn: 0.9, think: 0.4, stick: 1.2,   // (nails: how long it must have lain before iron finds enough of it to hold; iron: when the pin is out, this long before another can hold it)
    unhurt: 1.5, grow: 3, waste: 4, wade: 0.5, drink: 8, burn: 12, relit: 0.6, small: 0.55, smoke: 0.65,
  };
  const OLD = { settle: 1.5, again: 0.7, slow: 5, fast: 7, pin: 1.0, nails: 1.2, iron: 4, grow: 5, drink: 5 };
  const TX = {
    air: 'Every sound has gone out of the air, your own boots too. Nothing will warn you here. Look round.',
    settle: 'It hangs over you, the way smoke hangs. Walk on.', lean: 'It settles over you like a shawl. You had not known how cold you were.', warm: 'It is very quiet. There is nothing you have to carry any more. It would be no trouble to stay.',
    low: 'You could sit down. Nobody would mind.', out: 'You step out from under it, and the cold comes in all at once.', pinned: 'The iron goes through its fringe and holds it. It flinches along its whole length, and is off you.', pinnedO: 'The iron goes through its fringe and holds it. It flinches along its whole length.',
    turns: 'It turns, slowly, toward your lantern.', drunk: 'It has drunk your lantern low. It turns to look for something warmer.', grows: 'It is growing.', mate: 'It has settled over {0}, and {0}\'s face has gone soft.', mateOff: '{0} shivers, and looks round.',
    smoke: 'Most of it closes behind the blow, like water. There is more of it to strike when it is down on something.',
    water: 'The water takes more from it than it can take from the water. It shrinks.', slack: 'It gets smaller, and colder, and goes slack.', last: 'It gets smaller, and colder, and goes slack. Then every sound in the world comes back at once.',
  };
  const LISTS = ['settle', 'lean', 'pinned', 'turn', 'swell', 'shrunk'];
  const DUR = { settle: B.settle, lean: 3, pinned: B.pin, turn: B.turn, swell: 1.2, shrunk: 1.2 };
  const S = { told: {}, clock: 0, near: [], quiet: false, st: { settles: 0, leans: 0, taken: 0, spared: 0, pins: 0, turns: 0, drunk: 0, grown: 0, wasted: 0, mates: 0 } };
  const G2 = { st: 0, x: 0, y: 0, warm: 1, low: false, e: null };      // the guest's lantern, on the host's page: 0 dark, 1 in the hand, 2 on the floor
  let far = null;                                                  // on a guest's page: { l: the host's lantern, c: one is over me }
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('quiet226: ' + k, e); } catch (_) { /* no console */ } } };
  const every = (k, s, fn) => { if (!(S.clock - S.told[k] < s)) { S.told[k] = S.clock; fn(); } };
  const hyp = Math.hypot, cam = () => Engine.cam, PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'quiet'), alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const old = (e) => e._p79h === 'keeper', num = (e, k) => (old(e) && OLD[k] != null ? OLD[k] : B[k]);
  const ironed = (w) => !!w && !w.innate && (w.type === 'iron' || w.type === 'bolt');
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: num(e, k === 'pinned' ? 'pin' : k) || DUR[k] }, o || {}); return e.m226; };

  // ---------------------------------------------------------------- the pictures
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k] } : null; } return e.state === 'chase' && !(e.stun > 0) ? e.m226 || null : null; };
  // (one that grows is leaning, and shows it: js/figs226a.js)
  const shown = (o) => (o.k === 'lean' && o.grows ? 'swell' : o.k);
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); if (!o) return null; const k = shown(o); return { mv: k, u: k === 'swell' ? (o.t / DUR.swell) % 1 : clamp(o.t / o.dur, 0, 1) }; }
  const code = (e) => { const o = alive(e) ? doing(e) : null; return o ? LISTS.indexOf(shown(o)) + 1 : 0; };
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- what is lit, what is warm
  // the lights it goes to, each with where it is and whose: { x, y, floor: the lantern standing there, who }
  function lights() {
    const L = [], d = LANTERN226.S.down, ps = PS(), c = HV; if (d && d.map === G.mapId && !d.low) L.push({ x: d.x, y: d.y, floor: d, who: 'host' }); if (((UPG.lantern && !d) || HV.pole) && !(ps && ps.hostDown) && !G.dead) L.push({ x: c.x, y: c.y, who: 'host' });
    if (G2.st === 2 && !G2.low) L.push({ x: G2.x, y: G2.y, floor: G2, who: 'guest' }); else if (ps && G2.st === 1 && !ps.down) L.push({ x: ps.x, y: ps.y, who: 'guest' }); return L;
  }
  const HV = { x: 0, y: 0, pole: false };                                     // the host's own place (inside the partner's turn the camera is the partner's)
  const here = () => { if (!guestTurn()) { HV.x = cam().x; HV.y = cam().y; HV.pole = pole(); } };
  const pole = () => { try { return !!GEAR114D.poleLit(); } catch (e) { return false; } };   // the Lantern-Pole and the Lamp-Stem: "while you hold it your lantern is lit" (js/gear114d.js, js/gear201.js)
  // the nearest light to (x, y), within R (js/narrow28.js: what wakes one)
  function light(x, y, R) { here(); let b = null, bd = R || B.light; for (const l of lights()) { const d = hyp(l.x - x, l.y - y); if (d < bd) { bd = d; b = l; } } return b; }
  const mateEnt = () => { const P = G.party; if (!P || !P.id || P.map !== G.mapId) return null; const e = partyEnt(); return e && !e.hidden && G.ents.indexOf(e) >= 0 ? e : null; };
  const same = (a, b) => !!a && !!b && a.k === b.k && a.who === b.who;
  // where what it is after has got to: null when that is gone
  function place(a) {
    if (!a) return null; const ps = PS();
    if (a.k === 'light') { const l = lights().find((q) => q.who === a.who && !!q.floor); return l || null; }
    if (a.who === 'mate') return mateEnt(); if (a.who === 'guest') return ps && !ps.down ? ps : null; return G.dead || (ps && ps.hostDown) ? null : HV;
  }
  // A light first; then whoever is not holding iron; then the nearest. What it is after already it keeps, unless another is a good deal nearer
  function choose(e) {
    const ps = PS(), L = []; for (const l of lights()) { const d = hyp(l.x - e.x, l.y - e.y); if (d < B.light) L.push({ a: l.floor ? { k: 'light', who: l.who } : { k: 'body', who: l.who }, s: d - 200 }); }
    const body = (who, q, iron) => { if (q) { const d = hyp(q.x - e.x, q.y - e.y); if (d < B.body || who !== 'mate') L.push({ a: { k: 'body', who }, s: d + (d < B.body ? 0 : 100) - (iron ? 0 : 50) }); } };
    body('host', place({ k: 'body', who: 'host' }), ironed(WEAPONS[guestTurn() ? G2.hostW : G.player.weapons[G.player.weapon]])); if (ps) body('guest', place({ k: 'body', who: 'guest' }), ironed(WEAPONS[ps.pp.weapons[ps.pp.weapon]])); body('mate', mateEnt(), false);
    let b = null; for (const q of L) { if (same(q.a, e.m226a)) q.s -= B.stick; if (!b || q.s < b.s) b = q; } return b ? b.a : null;
  }

  // ---------------------------------------------------------------- water, silence
  function cold(e) {
    const m = G.map; if (!m.floorCells) return false; const c = m.floorCells[(e.y | 0) * m.w + (e.x | 0)], T = m.floorTextures; if (c && T && /water|shallows|_river$/.test(T[c] || '')) return true;
    for (const [a, b] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) { const x = (e.x + a) | 0, y = (e.y + b) | 0; if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.floorCells[y * m.w + x] === 2) return true; } return false;
  }
  const silent = (x, y) => { for (const e of S.near) if (alive(e) && hyp(e.x - x, e.y - y) < B.air) return true; return false; };
  // the world's own sound, by the gain js/audio.js keeps for it. The Deacon's bell uses the same one (js/quiet224.js): neither gives it back while the other has it
  let again = -1; const bell = () => { try { return QUIET224.belled() || theirs(cam().x, cam().y); } catch (e) { return false; } }; let theirs = () => false;
  function hush(on, loud) {
    if (!on && !S.quiet) return; const c = Audio_.ctx, h = Audio_.hushNode; S.quiet = on; if (!c || !h) return; const t = c.currentTime, g = h.gain;
    if (on) { if (t < again) return; const first = again < 0; again = t + 0.12; g.cancelScheduledValues(t); if (first) { g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.12); } else g.setValueAtTime(0, t); return; }
    again = -1; if (bell()) return; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(loud ? 1.4 : 1, t + 0.05); if (loud) { g.setValueAtTime(1.4, t + 0.35); g.linearRampToValueAtTime(1, t + 1.4); }   // "It came back all at once, and it was the loudest thing she had ever heard." (B2 l.163)
  }

  // ---------------------------------------------------------------- how it goes
  const floor = (e, x, y) => !solidAt(x, y, e) && Math.abs(ground(x, y) - ground(e.x, e.y)) <= 0.6;
  function slide(e, a, s) { const dx = Math.cos(a) * s, dy = Math.sin(a) * s, x = e.x, y = e.y; if (floor(e, x + dx, y)) e.x += dx; if (floor(e, e.x, y + dy)) e.y += dy; return hyp(e.x - x, e.y - y); }
  // toward a place: straight, or by a way round (js/pathing.js finds one, twice a second at the most)
  function goes(e, q, k, dt) {
    const s = e.def.speed * (e.slowed ? 0.6 : 1) * k * dt; let R = e.m226r; if (R && (R.t -= dt) <= 0) R = e.m226r = null;
    if (!R) { if (slide(e, Math.atan2(q.y - e.y, q.x - e.x), s) >= s * 0.35) return; let pts = null; try { pts = PATHING.path(G.map, e.x, e.y, q.x, q.y, { partial: true }); } catch (err) { /* no way found */ } R = e.m226r = { t: pts && pts.length ? 1.2 : 0.5, i: 0, pts: pts && pts.length ? pts : null }; }
    if (!R.pts) return; while (R.i < R.pts.length - 1 && hyp(R.pts[R.i].x - e.x, R.pts[R.i].y - e.y) < 0.35) R.i++; const p = R.pts[R.i], a = Math.atan2(p.y - e.y, p.x - e.x); if (slide(e, a, s) < s * 0.3 && slide(e, a + 0.9, s) < s * 0.3) slide(e, a - 0.9, s);
  }
  function face(e, a, dt) { if (!Number.isFinite(e.m222f)) e.m222f = Number.isFinite(e.gaze) ? e.gaze : a; const d = normAng(a - e.m222f), m = 2.2 * dt; e.m222f = normAng(e.m222f + clamp(d, -m, m)); e.gaze = e.m222f; }

  // ---------------------------------------------------------------- what it takes
  const name1 = () => { try { return COMPANIONS[G.party.id].name.split(' ')[0]; } catch (e) { return ''; } };
  // from whoever it is over. It is no blow: no guard turns it, no mail keeps it out, and it is not heard or felt
  function takes(e, a, n) {
    S.st.taken += n; if (a.who === 'mate') { const P = G.party; P.hp -= n; if (P.hp < partyMax(P.id) * 0.35) partyBark('selfhurt'); if (P.hp <= 0) partyDowned(); return; }
    const p = G.player, was = p.hp; p.hp -= n; if (was >= p.hpMax * 0.35 && p.hp < p.hpMax * 0.35) say(TX.low, 'voice', 4200); if (p.hp <= 0) die(e.def.name);
  }
  const both = (who, t, k, ms) => { if (who === 'guest') tellG(t, k); else msg(t, k, ms); };
  function lets(e, o) { e.m226 = null; e.m226o = B.forget; if (o.k !== 'lean') return; S.st.spared++; const a = e.m226a; if (!a || a.k === 'light') return; if (a.who === 'mate') msg(TX.mateOff.replace('{0}', name1()), '', 2200); else every('out', 5, () => say(TX.out, '', 2600)); }

  const ACTS = {
    settle(e, o, dt, q, d) { if (d > (o.at || B.off)) { lets(e, o); return; } if (o.t < o.dur) return; const a = e.m226a, w = e.m226w || 0; S.st.leans++; act(e, 'lean', { w, acc: 0, at: o.at }); if (a.k === 'light') return; if (a.who === 'mate') { S.st.mates++; msg(TX.mate.split('{0}').join(name1()), 'bad', 3600); } else if (!w) say(TX.lean, 'voice', 3600); },
    lean(e, o, dt, q, d) {
      const a = e.m226a; if (d > (o.at || B.off)) { lets(e, o); return; }
      if (a.k === 'light') { const L = q.floor; if ((L.warm -= dt / num(e, 'drink')) <= 0) { L.warm = 0; L.low = true; S.st.drunk++; both(a.who, TX.drunk, 'warn', 3400); e.m226 = null; e.m226a = null; e.m226c = 0; } L.sip = 0.3; return; }
      const w0 = o.w; o.w += dt; e.m226w = o.w; if (w0 < B.after && o.w >= B.after && a.who !== 'mate') say(TX.warm, 'voice', 4600);
      o.acc += num(e, o.w < B.after ? 'slow' : 'fast') * dt; const n = Math.floor(o.acc); if (n > 0) { o.acc -= n; takes(e, a, n); }
      const g = (e.m226u || 0) >= B.unhurt && e.hp < e.hpMax; if (g && !o.grows) every('grows', 6, () => say(TX.grows, 'warn', 2000)); o.grows = g; if (g) { const h = Math.min(e.hpMax - e.hp, num(e, 'grow') * dt); e.hp += h; S.st.grown += h; e._m226h = e.hp; }
    },
    pinned(e, o) { if (o.t < o.dur) return; e.m226 = null; e.m226p = num(e, 'iron'); e.m226n = true; },
    turn(e, o) { if (o.t >= o.dur) e.m226 = null; },
  };

  function step(e, dt) {
    if (!kindOf(e)) return false; e.cool = 1; let o = e.m226;           // (the game's own blow never comes)
    e.m226u = (e.m226u || 0) + dt; if (e.m226p > 0) e.m226p -= dt; if (e.m226o > 0 && !(o && /^(settle|lean|pinned)$/.test(o.k)) && (e.m226o -= dt) <= 0) { e.m226w = 0; e.m226n = false; }
    if (o) o.t += dt; if (o && o.k === 'pinned') { ACTS.pinned(e, o); return true; }
    if ((e.m226c = (e.m226c || 0) - dt) <= 0) {
      e.m226c = B.think; const a = choose(e), was = e.m226a; if (!same(a, was)) { e.m226a = a; e.m226r = null; if (o && /^(settle|lean)$/.test(o.k)) { lets(e, Object.assign({}, o, { k: 'x' })); o = null; } e.m226w = 0; e.m226n = false; if (was && a && !(o && o.k === 'shrunk')) { S.st.turns++; o = act(e, 'turn'); if (a.k === 'light') every('turns', 6, () => both(a.who, TX.turns, 'good', 2600)); } }
    }
    const a = e.m226a, q = place(a); if (!q) { e.m226a = null; e.m226c = Math.min(e.m226c, 0.1); if (o && o.k !== 'shrunk') e.m226 = null; return true; }
    const d = hyp(q.x - e.x, q.y - e.y); face(e, Math.atan2(q.y - e.y, q.x - e.x), dt); if (a.k === 'light' || a.who === 'mate') e.alertT = 8;
    if (cold(e)) {
      if (!o || o.k !== 'shrunk') { o = act(e, 'shrunk'); every('water', 8, () => { if (hyp(HV.x - e.x, HV.y - e.y) < 8) msg(TX.water, 'good', 3600); }); }
      const n = Math.min(Math.max(0, e.hp - 1), B.waste * (e.hpMax / 40) * dt); e.hp -= n; e._m226h = e.hp; S.st.wasted += n; if (d > B.over) goes(e, q, B.wade, dt); return true;
    }
    if (o && o.k === 'shrunk') o = e.m226 = null;
    if (o) { if (/^(settle|lean)$/.test(o.k) && d > (a.k === 'light' ? 0.25 : 0.7)) goes(e, q, B.creep, dt); ACTS[o.k](e, o, dt, q, d); return true; }   // (it comes with you, more slowly than you walk)
    const lit = a.k === 'light', near = lit ? B.atLight : B.over;
    if (d <= near && Math.abs(ground(e.x, e.y) - ground(q.x, q.y)) <= MELEE_RISE) { S.st.settles++; act(e, 'settle', { dur: num(e, e.m226n ? 'again' : 'settle'), at: lit ? B.atLight + 0.3 : 0 }); if (!lit && a.who !== 'mate') every('settle', 3, () => say(TX.settle, 'warn', 1700)); return true; }
    goes(e, q, 1, dt); return true;
  }

  // ---------------------------------------------------------------- struck
  const thick = (e) => { const o = e.m226; return e.state === 'passive' || !!o && /^(lean|pinned|shrunk)$/.test(o.k); };
  // a blow has landed on it for n; with iron, while it is down, it is held. (What goes through it is given back once the blow has landed: a blow that would have ended it ends it)
  const thin = (e) => 1 - num(e, 'smoke'), whole = (n) => Math.max(1, Math.round(n));
  // what it takes of a blow of n, in whole numbers, and so what is told of it; all of it when that has ended it
  const told = (e, n) => (e.hp <= 0 || thick(e) || S.near.indexOf(e) < 0 ? n : whole(n * thin(e)));
  function wounded(e, iron, n) {
    if (!alive(e)) return; e.m226u = 0; const o = e.m226; if (n > 0) { e.hp += n - whole(n * thin(e)); every('smoke', 12, () => say(TX.smoke, 'warn', 3400)); } if (!iron || !o || o.k !== 'lean' || o.t < num(e, 'nails') || e.m226p > 0) return;
    const a = e.m226a; S.st.pins++; act(e, 'pinned'); e.m226o = B.forget; if (a && a.who === 'mate' && a.k !== 'light') msg(TX.mateOff.replace('{0}', name1()), 'good', 2400); else if (a) both(a.k === 'light' ? 'host' : a.who, a.k === 'light' ? TX.pinnedO : TX.pinned, 'good', 2600);
    const q = place(a); if (q) slide(e, Math.atan2(e.y - q.y, e.x - q.x), B.inch);
  }
  // fn deals a blow with w: whichever of them it lands on
  function dealt(w, fn) { if (!S.near.length || isGuest()) return fn(); const L = []; for (const e of S.near) if (alive(e)) L.push(e, e.hp, thick(e)); try { return fn(); } finally { for (let i = 0; i < L.length; i += 3) if (L[i].hp < L[i + 1] - 1e-9) { try { wounded(L[i], ironed(w), L[i + 2] ? 0 : L[i + 1] - L[i].hp); } catch (err) { warnOnce('wounded', err); } } } }
  // before its step: staggered, netted or called off, it is off you; and it is told whose turn it is
  function before(e) {
    here(); const kn = STRIKE200.st.knocks; for (let i = kn.length - 1; i >= 0; i--) if (kn[i].e === e) kn.splice(i, 1);   // (nothing pushes smoke)
    const f = e.hp; if (e._m226h != null && f < e._m226h - 1e-6) e.m226u = 0; e._m226h = f;
    if (e.m226 && (e.stun > 0 || e.state !== 'chase' || e._p12netEnt)) { lets(e, { k: 'x' }); }
    const a = e.m226a; if (e.state === 'chase' && PS()) { e.p19t = a && a.k === 'body' && a.who === 'guest' ? 'guest' : a && a.k === 'body' && a.who === 'host' ? 'host' : PS().hostDown ? 'guest' : 'host'; e.p19r = 1; }
    if (e.state === 'chase' && !a && (e.m226c = 0) === 0) { const n = choose(e); if (n) e.m226a = n; }
  }

  // ---------------------------------------------------------------- each frame
  const under = () => { if (isGuest()) return !!(far && far.c); for (const e of S.near) if (over(e, 'host')) return true; return false; };
  const over = (e, who) => alive(e) && !!e.m226 && e.m226.k === 'lean' && !!e.m226a && e.m226a.k === 'body' && e.m226a.who === who;
  // its size is its health
  function size(e, dt) { if (!Number.isFinite(e.m226b)) e.m226b = e._tall || e.scale || 1; if (e._tall && e.m226b !== e._tall) e.m226b = e._tall; const f = e.hpMax > 0 ? clamp(e.hp / e.hpMax, 0, 1) : 1, to = e.m226b * (B.small + (1 - B.small) * f); e.scale = e.m226z == null ? to : e.scale + (to - e.scale) * (1 - Math.exp(-dt * 4)); e.m226z = 1; }
  function flames(dt) { for (const L of [LANTERN226.S.down, G2.st === 2 ? G2 : null]) { if (!L) continue; if (L.sip > 0) L.sip -= dt; else if (L.warm < 1) L.warm = Math.min(1, L.warm + dt / B.burn); if (L.low && L.warm >= B.relit) L.low = false; } if (G2.e) LANTERN226.shine(G2.e, G2.warm); }
  function guests(st, x, y) { if (G2.e && (st !== 2 || hyp(G2.x - x, G2.y - y) > 0.01)) { LANTERN226.gone(G2.e); G2.e = null; } if (st === 2 && !G2.e) { G2.x = x; G2.y = y; G2.warm = 1; G2.low = false; G2.e = LANTERN226.thing(x, y, false); } G2.st = st; }
  let sentT = 0, sent = '', seen = null;
  function tick(dt) {
    S.clock += dt; here(); const L = []; for (const e of G.ents) if (alive(e)) L.push(e); const died = S.near.some((e) => e.dead); S.near = L; for (const e of L) size(e, dt);
    if (isGuest()) {                                               // tell the host where my lantern is, when that changes and now and then (the game's own update does not run here, so its flame is seen to too)
      LANTERN226.tick(); const d = LANTERN226.S.down, v = d ? [2, Math.round(d.x * 100) / 100, Math.round(d.y * 100) / 100] : [UPG.lantern || pole() ? 1 : 0], k = v.join(); if (k !== sent || ((sentT -= dt) <= 0 && v[0])) { sent = k; sentT = 2; SY().sendAction({ a: 'p.q226', v }); }
      const h = far && far.l; if (seen && (!h || hyp(seen.x - h[0], seen.y - h[1]) > 0.01 || G.ents.indexOf(seen) < 0)) { LANTERN226.gone(seen); seen = null; } if (h && !seen) seen = LANTERN226.thing(h[0], h[1], false); if (seen) LANTERN226.shine(seen, h[2]);
    } else { sent = ''; if (seen) { LANTERN226.gone(seen); seen = null; } far = null; const p = K.PS(); if (!p || p.map !== G.mapId) { if (G2.st) guests(0); G2.no = false; }   // (not while their link has only dropped: it stands there burning)
       else if (G2.e && G.ents.indexOf(G2.e) < 0) { G2.e = null; G2.st = 0; } G2.hostW = G.player.weapons[G.player.weapon]; flames(dt); }
    const h = silent(cam().x, cam().y); if (h) every('air' + G.mapId, 90, () => msg(TX.air, 'warn', 5200)); hush(h, died);
    if (under() && !G.dead) { try { if (/^(p226-warm)?$/.test(document.getElementById('fx').className)) fx('p226-warm', 260); } catch (e) { /* no overlay */ } }
  }
  function reset() { S.told = {}; S.near = []; far = null; hush(false); if (G2.e) LANTERN226.gone(G2.e); G2.st = 0; G2.e = null; try { for (const e of G.ents) if (kindOf(e)) { e.m226 = e.m226a = e.m226r = e._m226g = e._m226h = e.m222f = null; e.m226w = e.m226o = e.m226p = e.m226u = e.m226c = 0; e.m226n = false; } } catch (err) { /* no world */ } }

  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e) && e.state !== 'passive') { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state === 'play' && dt > 0 && G.map && G.player) tick(dt); else if (G.state !== 'play') { hush(false); if (G.state === 'title') S.near = []; } } catch (e) { warnOnce('tick', e); } return r; };
    const _at = attack; attack = function () { const w = currentWeapon(); return dealt(w, () => _at.apply(this, arguments)); };
    // a companion is taken by the lean, and not by the blow every other foe has for them (js/party.js partyTick): for that they are out of its reach
    const numb = new WeakMap(), _pt = partyTick; partyTick = function () { const L = []; for (const e of S.near) if (alive(e)) { let d = numb.get(e.def); if (!d) { d = Object.assign(Object.create(e.def), { reach: -99 }); numb.set(e.def, d); } L.push(e, e.def); e.def = d; } try { return _pt.apply(this, arguments); } finally { for (let i = 0; i < L.length; i += 2) L[i].def = L[i + 1]; } };
    const _in = interact; interact = function () { try { if (G.state === 'play' && !G.dead && LANTERN226.S.down) { const e = Engine.pick(G.ents, USE_RANGE); if (e && LANTERN226.use(e)) return undefined; if (!e && LANTERN226.near() && Math.abs(normAng(Math.atan2(LANTERN226.S.down.y - cam().y, LANTERN226.S.down.x - cam().x) - cam().dir)) < 0.9) { LANTERN226.takeUp(); return undefined; } } } catch (e) { warnOnce('hand', e); } return _in.apply(this, arguments); };
    // the silence: whoever asks after the Deacon's asks after theirs too (a foot, js/steps225.js; a note)
    if (typeof QUIET224 !== 'undefined' && QUIET224) { theirs = QUIET224.hushed; QUIET224.hushed = function (x, y) { return theirs.apply(this, arguments) || silent(x, y); }; }
    // (nor does it dip the world's sound, which is out already: a dip ends by bringing it back)
    if (typeof Audio_ !== 'undefined' && Audio_.sfx) { const mute = (k, when) => { const f = Audio_.sfx[k]; if (typeof f !== 'function') return; const w = Audio_.sfx[k] = function () { return S.quiet && when(arguments[0]) ? undefined : f.apply(this, arguments); };
      for (const h of ['_orig', '_test', '_p13h', '_p16d']) if (h in f) Object.defineProperty(w, h, { configurable: true, enumerable: true, get: () => f[h], set: (v) => { f[h] = v; } }); };   // (the inner wrappers' hooks handed on, as js/office221.js does)
    mute('enemy', () => true); mute('step', () => true); mute('quiet', () => true); }
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); }; const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100;
    if (sy && sy.onGuestAction) sy.onGuestAction((a) => {
      if (!a || a.a !== 'p.q226' || !PS()) return; const v = a.v, ps = PS(); if (!Array.isArray(v) || !v.every((q) => typeof q === 'number' && Number.isFinite(q))) return;
      if (v[0] === 2 && v.length === 3) { if (G2.st === 2 && hyp(G2.x - v[1], G2.y - v[2]) < 0.05) return; if (hyp(v[1] - ps.x, v[2] - ps.y) <= 2.5 && !G.map.isBlocked(v[1] | 0, v[2] | 0)) { guests(2, v[1], v[2]); G2.no = false; } else { guests(0); G2.no = true; } } else if (v[0] === 1 || v[0] === 0) { guests(v[0]); G2.no = false; }
    });
    if (sy && sy.extend) sy.extend('s226e', {
      host: () => { const d = LANTERN226.S.down, w = G2.st === 2 ? q2(G2.warm) : 1, c = S.near.some((e) => over(e, 'guest')); return d || c || w < 1 || G2.no ? { n: G2.no ? 1 : 0, l: d ? [q2(d.x), q2(d.y), q2(d.warm)] : 0, w, c: c ? 1 : 0 } : 0; },
      guest: (v) => { const ok = v && typeof v === 'object', l = ok && Array.isArray(v.l) && v.l.length === 3 && v.l.every((q) => typeof q === 'number' && Number.isFinite(q)) ? [v.l[0], v.l[1], clamp(v.l[2], 0, 1)] : null; far = ok ? { l, c: v.c === 1 } : null; if (ok && v.n === 1 && LANTERN226.S.down) LANTERN226.back(true);   // (the host has no room for it there: it is in the hand again, and not lost)
        const d = LANTERN226.S.down; if (d) d.warm = ok && typeof v.w === 'number' && Number.isFinite(v.w) ? clamp(v.w, 0, 1) : 1; },
    });
    if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const inp = PARTNER19.input; PARTNER19.input = function (cmd) { const ps = cmd && cmd.t === 'attack' ? K.PS() : null, w = ps && ps.pp ? WEAPONS[ps.pp.weapons[ps.pp.weapon]] : null; return w ? dealt(w, () => inp.apply(this, arguments)) : inp.apply(this, arguments); }; }
    if (typeof document !== 'undefined' && document.head) { const st = document.createElement('style'); st.id = 'p226-style'; st.textContent = '#fx.p226-warm{background:radial-gradient(ellipse at 50% 45%,rgba(190,205,220,0) 38%,rgba(176,194,214,.30) 100%)}'; document.head.appendChild(st); }
    FIGHTS225.add('quiet', { step, code, heard, show, told, last: (e) => (G.ents.some((q) => q !== e && alive(q)) ? TX.slack : TX.last), LISTS });
  }
  const api = { step, show, code, heard, silent, light, lights, choose, wounded, cold, under, reset, kindOf, S, G2, B, OLD, TX, LISTS, DUR };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.QUIET226 = QUIET226;
