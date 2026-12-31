// ============================================================
//  machines222 — Phase 222: the Steam Golem and the Aegis Sentinel, each with a fight of its own.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; 25 Dec (01:57):
//  "approve all" (story/Game Layer/Phase 220 - The foes ... (for ruling).md, 1 and 2). Every number here is [PROPOSED].
//
//    Steam Golem   "haulage machines, not soldiers ... with grapples for hands and a single dim glass eye" (Book One, l.3248).
//                  It never hurries, and it turns slowly: it can only walk and strike the way it faces. One huge sideways
//                  swing; if it catches you, you are thrown across the room (l.3258, "threw him eight feet"). Stood close in front of, it closes
//                  its grapples on you, lifts you, and throws you. Its weak place is the knee, "where the steam-line crosses the
//                  joint" (l.3256): two good blows from the side or behind (no knife's, no bare fist's), or one of a glass fist from anywhere, as Kaelen's,
//                  and it sits down in a cloud of steam and does not get up.
//    The Aegis     "It did not swing at her. It stepped" (l.4718): it sets its weight (Phase 230: half a second, the only
//                  warning), then one quick step, and the arm across, flat and fast. The plates of its chest lift "like the ribs of a fan" (l.4730), slowly, and then the chord:
//                  whoever can hear it, before it, is on the floor. Behind it you are not. Then it makes for the risers, not for
//                  whoever struck it (l.4742), and whoever stands on the risers it goes for first, and does not rest between
//                  blows. A good blow at the back of the knee (l.5572) lames it, once. Hymn 9 ends the fight (js/grove.js), and
//                  it kneels.
//
//  How it runs: as js/office221.js, whose parts of a blow it uses (OFFICE221.kit). js/game.js enemyUpdate asks step(e) first for
//  a foe with def.machine ('golem' or 'aegis'; a mod's copy fights the same way). What it is doing is e.m222 = { k, t, dur, ... };
//  the way it faces is e.m222f, which js/moves221.js gives the picture. Neither is saved. A blow does not interrupt what it is doing.
//  Pictures: js/figs222.js. Co-op: what it is doing goes with the foe in the same five bits (js/sync19.js), the way it faces in the
//  foe's own direction byte, and a guest put on the floor by the extension 's222'.
//
//  MACHINES222.step(e, dt, dist, canSee) · landed(e, w, x, y, guest) · lastWords(e) · show(e) · code(e) · heard(e, n) · kneel(e, then) · floored() · S
//  · G2 · B · TX · reset()
// ============================================================
'use strict';

const MACHINES222 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit) return null;
  const K = OFFICE221.kit, { blow, heading, walk, drag, shove, level, guestTurn, isGuest, say, both, tellG, also, PS, SY, sfx, clamp } = K;
  const B = {
    GOLEM: { turn: 0.95, slow: 0.45, ahead: 0.9, near: 1.7, reach: 2.05, arc: 1.2, wind: 1.1, lock: 0.3, swing: 0.55, at: 0.4, back: 1.4, throwTo: 2.6, budge: 1.0,
      close: 1.25, front: 0.65, open: 0.85, grab: 0.4, grabAt: 0.5, grip: 1.45, hold: 0.9, hurl: 0.55, hurlAt: 0.4, hurlTo: 3.2, pinch: [2, 4], share: 0.75,
      side: 1.0, knees: 2, buckle: 1.0 },
    AEGIS: { turn: 1.5, ahead: 0.7, rise: 2.4, near: 2.5, front: 0.45, brace: 0.5, stepIn: 0.3, stride: 1.15, arm: 0.42, at: 0.3, reach: 1.75, arc: 0.95, throwTo: 3, budge: 0.8, settle: 0.95, keen: 0.3,
      first: 3.5, every: 8, louvres: 1.4, chord: 0.5, chordAt: 0.25, shut: 1.3, hear: 6, before: 1.75, to: 1.6, behind: 1.9, buckle: 1.4, lame: 0.5, keener: 1.45, kneel: 3.4 },
    FLOOR: { down: 0.3, up: 0.6, t: 1.9, dip: 0.56 },
    GOOD: 9,                                                      // the most a blade's blow can do, for it to count as a good one
    LOCK: 4,                                                      // the glass arm caught by the chord, as before (js/grove.js chordBlast)
  };
  const TX = {
    wind: 'The Steam Golem lets off steam and draws one arm back.', thrown: 'The grapple catches you across the chest and throws you.', budge: 'You turn it, and it moves you all the same.',
    open: 'The grapples open.', held: 'The grapples close on you, and your feet leave the ground.', heldP: 'A Steam Golem has your partner in its grapples.', hurled: 'It throws you, as it would a length of chain.', grapples: 'The grapples',
    knee: 'You hit the knee, where the steam-line crosses it, and it starts to scream. Once more and it will sit down.', glass: 'Your glass goes through the brass at its knee, and the line lets go.',
    stops: 'The Golem lets off all its steam at once, sits down where it stands, and does not get up.',
    sits: 'The steam-line lets go. The Golem sits down in a screaming cloud of steam, and does not get up.',
    step: 'It takes one step, a piston lets go in its shoulder, and you are off your feet.', louvres: 'The plates of its chest begin to lift, one after another. Get behind it.',
    chord: 'Its chest opens, and a bronze chord puts you on the floor.', chordGlass: 'Its chest opens, and a bronze chord puts you on the floor. Your glass arm catches it and locks rigid, ringing.', past: 'The chord goes out in front of it. Behind it, it is only loud.',
    risers: 'You are standing where the singers stood. It turns to you, and only you.', lame: 'You find the strut at the back of its knee, and something in it bends. It drags that leg now.',
    floor: 'You are on the floor.', floorP: 'The chord has your partner on the floor.',
  };
  const S = { floor: null, remote: false, told: {}, st: { swings: 0, thrown: 0, grabs: 0, hurls: 0, knees: 0, sat: 0, steps: 0, stepHits: 0, chords: 0, floored: 0, past: 0, lamed: 0, risers: 0, kneels: 0 } };
  const G2 = { floor: null };                                    // the co-op partner on the floor, on the host's page
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('machines222: ' + k, e); } catch (_) { /* no console */ } } };
  const once = (k, fn) => { if (!S.told[k]) { S.told[k] = 1; fn(); } };
  const GO = B.GOLEM, AE = B.AEGIS;

  // ---------------------------------------------------------------- what it is doing
  const LISTS = { golem: ['wind', 'swing', 'back', 'open', 'grab', 'hold', 'hurl', 'buckle'], aegis: ['rise', 'stepIn', 'arm', 'settle', 'louvres', 'chord', 'shut', 'buckle', 'toRisers', 'brace'] };
  const DUR = { golem: { wind: GO.wind, swing: GO.swing, back: GO.back, open: GO.open, grab: GO.grab, hold: GO.hold, hurl: GO.hurl, buckle: GO.buckle },
    aegis: { rise: AE.rise, brace: AE.brace, stepIn: AE.stepIn, arm: AE.arm, settle: AE.settle, louvres: AE.louvres, chord: AE.chord, shut: AE.shut, buckle: AE.buckle, toRisers: AE.to } };
  const kindOf = (e) => (e && e.kind === 'enemy' && e.def && LISTS[e.def.machine] ? e.def.machine : null);
  const act = (e, k, o) => { e.m222 = Object.assign({ k, t: 0, dur: DUR[kindOf(e)][k] }, o || {}); return true; };
  const rest = (e, s) => { e.m222 = null; e.m222w = s || 0; };
  function show(e) {
    const kind = kindOf(e); if (!kind) return null;
    let k, u; const f = e._m222g;
    if (isGuest() && f) { k = f.k; u = (ANIM.T - f.T0) / DUR[kind][k]; } else { const o = e.m222; if (!o || e.state !== 'chase') return null; k = o.k; u = o.t / o.dur; }
    return k === 'toRisers' ? null : { mv: k, u: clamp(u, 0, 1) };   // (making for the risers it walks: the walk is its picture)
  }
  const code = (e) => { const L = LISTS[kindOf(e)], o = e.m222; return L && o && e.state === 'chase' ? L.indexOf(o.k) + 1 : 0; };
  function heard(e, n) {
    const L = LISTS[kindOf(e)]; if (!L) return; const k = L[n - 1] || null, f = e._m222g;
    if (!k) e._m222g = null; else if (!f || f.k !== k) { e._m222g = { k, T0: ANIM.T }; if (k === 'buckle') steam(e, 16); if (k === 'wind') vent(e); if (k === 'chord') wave(e); }
  }

  // ---------------------------------------------------------------- seen and heard: steam, and the chord going out
  // js/firesmoke.js's own puffs (its own fixed stream of numbers, never Math.random)
  const floorAt = (x, y) => { try { return G.map.lvls || G.map.smooth ? G.map.groundAt(x, y) : 0; } catch (e) { return 0; } };
  function steam(e, n) {   // from the knee, out and up: thick enough to hide its legs, never so thick that you lose the room
    try {
      if (!GFX.smoke) return; const c = Engine.cam, sc = e.scale || 2, a = Math.atan2(c.y - e.y, c.x - e.x), z = floorAt(e.x, e.y), k = GFX.reduceMotion ? 0.5 : 1;
      for (let i = 0; i < n * k; i++) { const b = i * 2.39996, r = 0.1 + 0.3 * ((i * 7) % 11) / 11, v = 0.12 + 0.3 * ((i * 5) % 7) / 7; FIRESMOKE.spawn(1, e.x + Math.cos(a) * 0.12 + Math.cos(b) * r, e.y + Math.sin(a) * 0.12 + Math.sin(b) * r, z + (0.12 + 0.2 * ((i * 3) % 5) / 5) * sc, Math.cos(b) * v, Math.sin(b) * v, 0.35 + v, 0.9 + 0.9 * ((i * 11) % 13) / 13, 0.05, 0.2 + 0.12 * ((i * 3) % 4) / 4, 0.5, 0, z + 1.7 * sc); }
    } catch (err) { warnOnce('steam', err); }
  }
  // it lets off steam from its chimney before it swings: "It vents when it is about to swing" (js/data.js)
  function vent(e) { try { if (!GFX.smoke) return; const sc = e.scale || 2, f = Number.isFinite(e.m222f) ? e.m222f : 0, z = floorAt(e.x, e.y) + 0.87 * sc, x = e.x - Math.sin(f) * 0.163 * sc, y = e.y + Math.cos(f) * 0.163 * sc; for (let i = 0; i < (GFX.reduceMotion ? 5 : 11); i++) { const b = i * 2.39996; FIRESMOKE.spawn(1, x, y, z, Math.cos(b) * 0.1, Math.sin(b) * 0.1, 1 + 0.08 * i, 0.7 + 0.05 * i, 0.04, 0.16, 0.6, 0, z + 1.4); } } catch (err) { warnOnce('vent', err); } }
  const wave = (e) => { try { HUNTERS13.startWave(e.x, e.y); } catch (err) { /* no wave */ } };

  // "a row of louvres in the barrel of its torso lifting like the ribs of a fan" (l.4730): drawn over the view, on its chest, while
  // they lift, stand open and shut, and seen only from before it. Both pages draw their own from what it is doing.
  const CHEST = 0.735;                                             // how far up its painting the middle of the chest is
  function drawFan(ctx, e, sh) {
    const c = Engine.cam, f = Number.isFinite(e.m222f) ? e.m222f : e.facing || 0; if (Math.abs(normAng(Math.atan2(c.y - e.y, c.x - e.x) - f)) > 1.2) return;
    const H = (e.scale || 1) * TALL, z = floorAt(e.x, e.y), A = K.toView(e.x, e.y, z + H * CHEST), T = K.toView(e.x, e.y, z + H); if (!A || !T) return;
    try { if (A.x >= 0 && A.x < VW && A.y >= 0 && A.y < VIEW_H && Engine.depthAt(A.x, A.y) < A.depth - 0.8) return; } catch (err) { /* no depth: drawn */ }
    const s = Math.abs(A.y - T.y) / (1 - CHEST), u = sh.mv === 'louvres' ? clamp(sh.u * 1.15, 0, 1) : sh.mv === 'chord' ? 1 : clamp(1 - sh.u * 1.4, 0, 1); if (u <= 0.02 || s < 6) return;
    const x = A.x, y = A.y + s * 0.05, R = s * 0.115, open = u * 1.25, still = GFX.reduceMotion;
    ctx.save(); ctx.lineCap = 'round';
    const g = ctx.createRadialGradient(x, y - s * 0.03, 0, x, y - s * 0.03, s * (0.1 + 0.12 * u)); g.addColorStop(0, 'rgba(236,220,255,' + (0.75 * u).toFixed(2) + ')'); g.addColorStop(1, 'rgba(160,120,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 0.25, y - s * 0.28, s * 0.5, s * 0.5);
    for (const [col, w] of [['#1a120a', 0.016], ['#b98a4a', 0.008]]) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.6, s * w); ctx.beginPath(); for (let i = -4; i <= 4; i++) { const q = i / 4 * open, r = R * (1 + 0.25 * u); ctx.moveTo(x + Math.sin(q) * r * 0.35, y - Math.cos(q) * r * 0.35 + r * 0.3); ctx.lineTo(x + Math.sin(q) * r, y - Math.cos(q) * r + r * 0.3); } ctx.stroke(); }
    if (sh.mv === 'chord') { const n = still ? 1 : 3; for (let i = 0; i < n; i++) { const v = still ? 0.6 : (sh.u * 1.3 + i * 0.22) % 1.3; if (v > 1) continue; ctx.globalAlpha = (1 - v) * 0.7; ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = Math.max(0.8, s * 0.012); ctx.beginPath(); ctx.arc(x, y - s * 0.03, s * (0.12 + 0.75 * v), 0, Math.PI * 2); ctx.stroke(); } }
    ctx.restore();
  }
  const TALL = 1;
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return;
    for (const e of G.ents) if (e.def && e.def.machine === 'aegis' && !e.dead && !e.hidden) { const sh = show(e); if (sh && /^(louvres|chord|shut)$/.test(sh.mv)) { const ctx = Engine.ctx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); drawFan(ctx, e, sh); ctx.restore(); } }
  }

  // ---------------------------------------------------------------- the way it faces, and what stands before it
  const off = (e, a) => normAng(a - e.m222f);
  function turn(e, a, rate, dt) { const d = off(e, a), s = rate * dt; e.m222f = Math.abs(d) <= s ? normAng(a) : normAng(e.m222f + Math.sign(d) * s); return Math.abs(off(e, a)); }
  const cam = () => Engine.cam;
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  const before = (e, reach, arc) => away(e) <= reach && level(e) && Math.abs(off(e, heading(e))) <= arc && los(e.x, e.y, cam().x, cam().y);
  // it walks only the way it faces. Something in the way: the game's own step round it (js/game.js enemyUpdate)
  function comeOn(e, k, dt, arc) {
    if (Math.abs(off(e, heading(e))) > arc) return true;
    const x = e.x, y = e.y, a = e.m222f, sp = e.def.speed * k * (e.slowed ? 0.6 : 1); moveWithSlide(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, e);
    return Math.hypot(e.x - x, e.y - y) > sp * dt * 0.35;
  }

  // ---------------------------------------------------------------- the Steam Golem
  const HAUL = {
    wind(e, o, dt) { if (o.t < o.dur - GO.lock) turn(e, heading(e), GO.turn * 0.7, dt); if (o.t >= o.dur) { S.st.swings++; act(e, 'swing'); sfx('swing', { twoHanded: true }); } },
    // from its right across to its left: whoever stands in the sweep is thrown the way it goes
    swing(e, o) {
      if (!o.hit && o.t >= o.dur * GO.at) {
        o.hit = true; let any = false;
        const sweep = () => {
          if (!before(e, GO.reach, GO.arc)) return false; any = true; const r = blow(e, 9, e.def.dmg[0], e.def.dmg[1], { heavy: true });
          if (r === 'hit' && !G.dead) { S.st.thrown++; shove(e, GO.throwTo, heading(e) - 0.75); say(TX.thrown, 'bad', 2600); } else if (r === 'turned') { e.stun = 0; shove(e, GO.budge, heading(e) - 0.75); say(TX.budge, 'warn', 2000); }
          return true;
        };
        if (!sweep() && !PS()) say('The Steam Golem swings wide.', '', 1400); also(e, sweep);
      }
      if (e.m222 === o && o.t >= o.dur) act(e, 'back');
    },
    back(e, o, dt) { turn(e, heading(e), GO.slow, dt); if (o.t >= o.dur) rest(e, 0.15); },
    open(e, o, dt) { if (o.t < o.dur - GO.lock) turn(e, heading(e), GO.turn * 0.7, dt); if (o.t >= o.dur) act(e, 'grab'); },
    grab(e, o) {
      if (!o.hit && o.t >= o.dur * GO.grabAt) {
        o.hit = true; S.st.grabs++; sfx('hit', { metal: true });
        if (before(e, GO.grip, GO.front) && blow(e, 9, GO.pinch[0], GO.pinch[1], {}) === 'hit' && !G.dead) { if (guestTurn()) both0(TX.heldP); say(TX.held, 'bad', 2400); act(e, 'hold', { who: guestTurn() ? 'guest' : 'host' }); return; }
        e.stun = 0;
      }
      if (e.m222 === o && o.t >= o.dur) act(e, 'back');
    },
    hold(e, o, dt) {
      if ((o.who === 'guest') !== guestTurn() || G.dead) { act(e, 'back'); return; }
      e.p19t = o.who; e.p19r = 1; const c = cam(), x = e.x + Math.cos(e.m222f) * 1.0, y = e.y + Math.sin(e.m222f) * 1.0, d = Math.hypot(x - c.x, y - c.y);
      if (d > 2.2) { act(e, 'back'); return; }
      if (d > 0.03) drag(Math.atan2(y - c.y, x - c.x), Math.min(d, 5 * dt));
      if (o.t >= o.dur) act(e, 'hurl', { who: o.who });
    },
    hurl(e, o) {
      if (!o.hit && o.t >= o.dur * GO.hurlAt) { o.hit = true; if ((o.who === 'guest') === guestTurn() && away(e) < 2.2) { S.st.hurls++; K.unguarded(() => damagePlayer(Math.max(1, Math.round(rndi(e.def.dmg[0], e.def.dmg[1]) * GO.share)), TX.grapples)); if (!G.dead) { shove(e, GO.hurlTo, e.m222f); say(TX.hurled, 'bad', 2600); } } }
      if (e.m222 === o && o.t >= o.dur) act(e, 'back');
    },
    buckle(e, o) { if (o.t >= o.dur) rest(e, 0.2); },
  };
  const both0 = (t) => { try { K.say2(t, 'bad'); } catch (e) { /* no HUD */ } };
  function golem(e, dt, dist, see) {
    if (!see) return false;                                       // it has lost sight of you: the game's own search
    const a = turn(e, heading(e), GO.turn, dt);
    if (level(e) && dist < GO.close && a < GO.front && (e.m222n = e.m222n || 0) % 2 === 1) { e.m222n++; say(TX.open, 'warn', 1600); return act(e, 'open'); }
    if (level(e) && dist < GO.near && a < GO.arc) { e.m222n = (e.m222n || 0) + 1; sfx('golem', e.def); say(TX.wind, 'warn', 1800); vent(e); return act(e, 'wind'); }
    return dist < 0.9 || comeOn(e, 1, dt, GO.ahead);
  }

  // ---------------------------------------------------------------- the Aegis Sentinel
  // the choir risers, where the singers stood: found by what the map calls them (js/maps.js, the Cloister)
  const risers = new WeakMap();
  function risersOf(m) {
    if (!m) return null; if (risers.has(m)) return risers.get(m);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of m.entities || []) if (q && /\briser\b/i.test(String(q.label || ''))) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
    const R = x1 >= x0 ? { x0: x0 - 0.6, y0: y0 - 0.6, x1: x1 + 0.6, y1: y1 + 0.6, x: (x0 + x1) / 2, y: (y0 + y1) / 2 } : null; risers.set(m, R); return R;
  }
  const onRisers = (x, y) => { const R = risersOf(G.map); return !!R && x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1; };
  const CHOIR = {
    rise(e, o) { for (const [i, t] of [[1, 0.02], [2, 0.36], [3, 0.7]]) if (o.t >= o.dur * t && (o.n || 0) < i) { o.n = i; sfx('hit', { metal: true }, { blunt: true }); } if (o.t >= o.dur) { e.m222c = AE.first; rest(e, 0.1); } },
    // (Phase 230) it sets its weight on the hind leg first, and does not turn from there on: half a second, and 0.93 s in all to the blow (it was 0.43)
    brace(e, o) { if (o.t >= o.dur) act(e, 'stepIn'); },
    // the step goes the way it faced as it began; so does the arm
    stepIn(e, o, dt) { const s = AE.stride / o.dur * (e.m222l ? 0.6 : 1) * dt; if (away(e) > 0.95) moveWithSlide(e, Math.cos(e.m222f) * s, Math.sin(e.m222f) * s, e); if (o.t >= o.dur) { S.st.steps++; sfx('swing', { twoHanded: true }); act(e, 'arm'); } },
    arm(e, o) {
      if (!o.hit && o.t >= o.dur * AE.at) {
        o.hit = true; const sweep = () => {
          if (!before(e, AE.reach, AE.arc)) return false; const r = blow(e, 9, e.def.dmg[0], e.def.dmg[1], { heavy: true });
          if (r === 'hit' && !G.dead) { S.st.stepHits++; shove(e, AE.throwTo, heading(e) - 0.35); say(TX.step, 'bad', 2600); } else if (r === 'turned') { e.stun = 0; shove(e, AE.budge, heading(e) - 0.35); say(TX.budge, 'warn', 2000); }
          return true;
        };
        sweep(); also(e, sweep);
      }
      if (e.m222 === o && o.t >= o.dur) act(e, 'settle', { dur: onRisers(cam().x, cam().y) ? AE.keen : AE.settle });
    },
    settle(e, o, dt) { turn(e, heading(e), AE.turn * 0.6, dt); if (o.t >= o.dur) rest(e, 0); },
    louvres(e, o) { if (o.t >= o.dur) act(e, 'chord'); },
    chord(e, o) {
      if (!o.hit && o.t >= o.dur * AE.chordAt) {
        o.hit = true; S.st.chords++; sfx('press'); try { Audio_.sfx.bell(); } catch (err) { /* silent */ } addNoise(1.5); wave(e);
        const hear = () => {
          const c = cam(), d = away(e); if (d > AE.hear || G.dead || !los(e.x, e.y, c.x, c.y)) return false;
          if (OFFICE221.hushed(c.x, c.y)) return false;            // inside a Hushwarden's ring nobody hears anything: "Mags Tennant, who had heard none of it, walked through the middle of the chord" (l.4744)
          if (Math.abs(off(e, heading(e))) > AE.before) { S.st.past++; say(TX.past, 'good', 2400); return false; }
          fall(guestTurn()); return true;
        };
        o.got = hear(); also(e, hear);
      }
      if (o.t >= o.dur) act(e, 'shut', { got: o.got });
    },
    shut(e, o) { if (o.t >= o.dur) { e.m222c = AE.every; const R = risersOf(G.map); if (o.got && R && !onRisers(cam().x, cam().y) && Math.hypot(R.x - e.x, R.y - e.y) > 1.6) act(e, 'toRisers'); else rest(e, 0); } },
    // "it did not go for Kaelen, who had struck it. It went for the risers" (l.4742)
    toRisers(e, o, dt) { const R = risersOf(G.map); if (!R || o.t >= o.dur || Math.hypot(R.x - e.x, R.y - e.y) < 1.5) { rest(e, 0); return; } const a = Math.atan2(R.y - e.y, R.x - e.x); if (turn(e, a, AE.turn * 1.4, dt) < 0.8) { const s = e.def.speed * (e.m222l ? AE.lame : 1) * dt; moveWithSlide(e, Math.cos(e.m222f) * s, Math.sin(e.m222f) * s, e); } },
    buckle(e, o) { if (o.t >= o.dur) rest(e, 0.1); },
  };
  // in co-op, whoever stands on the risers is the one it goes for
  function pickRisers(e) {
    const ps = PS(); if (!ps || !ps.pp || ps.down || ps.hostDown) return; const hx = guestTurn() ? null : cam().x, hy = guestTurn() ? null : cam().y, g = onRisers(ps.x, ps.y);
    if (hx != null && g && !onRisers(hx, hy)) { e.p19t = 'guest'; e.p19r = 1; } else if (hx == null && !g && S.hostOn) { e.p19t = 'host'; e.p19r = 1; } else if (guestTurn() ? g : onRisers(hx, hy)) e.p19r = Math.max(e.p19r || 0, 1);
  }
  function aegis(e, dt, dist, see) {
    if (!e._m222in) { e._m222in = true; return act(e, 'rise'); }
    pickRisers(e);
    const on = onRisers(cam().x, cam().y), a = turn(e, heading(e), AE.turn * (e.m222l ? 0.65 : 1), dt);
    if (on && see) once('risers', () => { S.st.risers++; say(TX.risers, 'bad', 3600); });
    if (e.m222c == null) e.m222c = AE.first;
    if (!see) return false;
    if (e.m222c <= 0 && dist < AE.hear - 1.5 && a < 0.9) { say(TX.louvres, 'warn', 2600); sfx('hit', { metal: true }); return act(e, 'louvres'); }
    if (dist < AE.near && a < AE.front && level(e)) return act(e, 'brace');
    return dist < 0.95 || comeOn(e, (e.m222l ? AE.lame : 1) * (on ? AE.keener : 1), dt, AE.ahead);
  }

  // ---------------------------------------------------------------- on the floor
  function fall(guest) {
    const R = guest ? G2 : S; if (R.floor) return; S.st.floored++; R.floor = { t: 0 };
    if (guest) {
      tellG(TX.chord, 'bad'); K.say2(TX.floorP, 'bad');
      try { SY().setGuestFrozen(true); const ps = PS(); ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; } catch (err) { /* none */ }
      return;
    }
    try { FEEL.deafen(2.4, true); } catch (err) { /* cue only */ }   // the after-ring (l.4734), as the old chord's (js/fp-feel.js)
    G.hurtT = 0.5; if (G.player.glassed) { G.glassLock = Math.max(G.glassLock || 0, B.LOCK); say(TX.chordGlass, 'bad', 4000); } else say(TX.chord, 'bad', 3200);
    try { if (STRIKE200.st.pend) { STRIKE200.st.pend = null; G.attack.t = 0; } } catch (err) { /* none */ }
  }
  function upAgain(guest) { const R = guest ? G2 : S; if (!R.floor) return; R.floor = null; if (guest) { try { if (!(SEIZE205.G2.by || PRESS219.G2.by)) SY().setGuestFrozen(false); } catch (err) { /* none */ } } }   // (someone else may have hold of the partner still)
  const floored = () => !!S.floor;
  // how far down your eyes are, 0 to 1
  function low() { const f = S.floor; if (!f) return 0; const F = B.FLOOR; return f.t < F.down ? f.t / F.down : f.t > F.t - F.up ? clamp((F.t - f.t) / F.up, 0, 1) : 1; }

  // ---------------------------------------------------------------- struck: the knee
  // a blow that has landed on it, and taken health (js/game.js attack, js/partner19.js partnerAttack, past every roll): where from,
  // and with what. True: that was the blow that lets the Golem's line go, and whoever struck it ends it, as with any kill
  const good = (w) => !!w && !w.ranged && (w === WEAPONS.glass || !!w.blunt || (w.dmg && w.dmg[1] >= B.GOOD));   // (a knife or a fist "will not trouble a golem", js/data.js)
  function landed(e, w, x, y, guest) {
    const kind = kindOf(e); if (!kind || e.dead || e.state === 'passive' || !good(w)) return false;
    const a = Math.abs(normAng(Math.atan2(y - e.y, x - e.x) - (Number.isFinite(e.m222f) ? e.m222f : lookOf(e))));
    if (kind === 'golem') {
      const glass = w === WEAPONS.glass, n = glass ? GO.knees : a > GO.side ? 1 : 0; if (!n) return false;
      e.m222k = (e.m222k || 0) + n; S.st.knees++;
      if (e.m222k >= GO.knees) { S.st.sat++; e.m222down = true; if (glass) tell(guest, TX.glass, 'good'); return true; }
      tell(guest, TX.knee, 'good', 3600); sfx('golem', e.def); act(e, 'buckle'); steam(e, 16); return false;
    }
    if (a > AE.behind && !e.m222l) { e.m222l = true; S.st.lamed++; tell(guest, TX.lame, 'good', 4000); sfx('hit', { metal: true }, { blunt: true }); act(e, 'buckle'); }
    return false;
  }
  const tell = (guest, t, k, ms) => { if (guest) tellG(t, k); else { try { msg(t, k, ms || 3000); } catch (e) { /* no HUD */ } } };
  const lastWords = (e) => (e.m222down ? TX.sits : TX.stops);      // (js/game.js killEnemy)

  // ---------------------------------------------------------------- Hymn 9: it kneels where it stands, and then it is by the risers (js/grove.js aegisCalm)
  // The foe itself is gone at once, as before: what kneels is only its picture, so nothing can strike it. In co-op the guest's
  // page is told where, and makes its own.
  let kneeling = null;
  function ghost(x, y, f, scale) { const g = { kind: 'deco', sprite: 'aegis', x, y, scale, facing: f, transient: true, nopick: true, solid: false, m203die: true, m203fig: 'aegis', m203as: 'kneel', m203T0: ANIM.T, _fx19: true, glow: 0.5, lightCol: [120, 96, 160] }; G.ents.push(g); return g; }
  const unghost = () => { if (!kneeling) return; const i = G.ents.indexOf(kneeling.g); if (i >= 0) G.ents.splice(i, 1); };
  function kneel(e, then) {
    S.st.kneels++; e.hidden = true; e.state = 'passive'; e.solid = false; const f = Number.isFinite(e.m222f) ? e.m222f : lookOf(e); e.m222 = null; upAgain(false); upAgain(true);
    unghost(); kneeling = { g: ghost(e.x, e.y, f, e.scale || 1.35), then, t: 0 };
  }

  // ---------------------------------------------------------------- its step
  const KINDS = { golem: [golem, HAUL], aegis: [aegis, CHOIR] };
  function step(e, dt, dist, see) {
    const KD = KINDS[kindOf(e)]; if (!KD) return false;
    e.cool = 1; if (!Number.isFinite(e.m222f)) e.m222f = Number.isFinite(e.gaze) ? e.gaze : heading(e);
    e.gaze = e.m222f;
    if (e.m222c > 0) e.m222c -= dt;                                // (the chord's own time runs on while it does other things)
    if (e.m222) { const o = e.m222; o.t += dt; KD[1][o.k](e, o, dt, dist, see); return true; }
    if (e.m222w > 0) { e.m222w -= dt; turn(e, heading(e), (e.def.machine === 'golem' ? GO.turn : AE.turn) * 0.5, dt); return true; }
    if (!KD[0](e, dt, dist, see)) { if (!see) e.m222f = null; return false; }
    return true;
  }
  function reset() { unghost(); kneeling = null; upAgain(false); upAgain(true); S.remote = false; S.told = {}; try { for (const e of G.ents) if (kindOf(e)) { e.m222 = null; e.m222w = 0; e._m222g = null; e.m222f = null; } } catch (err) { /* no world */ } }
  function tick(dt) {
    S.hostOn = onRisers(cam().x, cam().y);
    if (kneeling && (kneeling.t += dt) >= AE.kneel) { const q = kneeling; unghost(); kneeling = null; try { if (q.then) q.then(); } catch (err) { warnOnce('kneel', err); } }
    if (S.remote && !isGuest()) { S.remote = false; S.floor = null; }
    for (const R of [S, G2]) if (R.floor) { R.floor.t += dt; if (R.floor.t >= B.FLOOR.t && !(R === S && S.remote)) upAgain(R === G2); }
    if (G2.floor) { const ps = PS(); if (!ps || ps.down) upAgain(true); else { ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; ps.atkT = Math.max(ps.atkT || 0, 0.05); ps.songT = Math.max(ps.songT || 0, 0.05); } }
    if (S.floor && G.dead) upAgain(false);
  }

  // ================================================================ the red cloak (Phase 224)
  // "It had the red cloak from the floor of the choir-room hanging over the fingers of its left hand" (Book One, l.4846): from
  // when it follows you until it gives the cloak to Sable (l.5878). Not in the fight, and not while the cloak hangs on its peg.
  // Everyone who stands for it is shown by the two flags the words go by; nothing is kept on it, so nothing is saved.
  const HELD = 'aegis_cloak', PLACES = new Set(['cloister', 'deepwoods', 'p16k_kestrel_deck']), LAST = { m: null, n: -1, want: null, k: 0 };
  const carries = () => { const f = (G && G.flags) || {}; return !!(f.aegis_follow && !f.cloak_given && Engine.sprites[HELD]); };
  const isIt = (e) => !!e && (e.id === 'aegis_wg' || e.id === 'aegis_dw' || e._h66 === 'aegis' || e._c68 === 'aegis');   // the two people; the camp's ring (js/herald66.js); the Kestrel's bow (js/cutter68.js)
  function cloak(now) {
    const m = G.map; if (!m || !PLACES.has(m.id) || !Array.isArray(m.entities)) { LAST.m = null; return; }
    const want = carries() ? HELD : 'aegis', a = m.entities;
    if (!now && m === LAST.m && a.length === LAST.n && want === LAST.want && ++LAST.k < 15) return;   // (every 15th step whoever changed)
    for (const e of a) if (isIt(e) && e.sprite !== want && (e.sprite === 'aegis' || e.sprite === HELD)) e.sprite = want;
    LAST.m = m; LAST.n = a.length; LAST.want = want; LAST.k = 0;
  }

  function wire() {
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.map) cloak(); } catch (e) { warnOnce('cloak', e); } try { if (dt > 0 && G.map && G.player && G.state === 'play') { tick(dt); const u = low(); if (u > 0 && !GFX.reduceMotion) Engine.cam.z -= B.FLOOR.dip * u * (2 - u); } } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { const r = _dh.apply(this, arguments); try { draw(); } catch (e) { warnOnce('draw', e); } return r; };
    const _at = attack; attack = function () { return S.floor ? undefined : _at.apply(this, arguments); };
    const _tb = triggerBlock; triggerBlock = function () { return S.floor ? undefined : _tb.apply(this, arguments); };
    const _cs = castSong; castSong = function () { return S.floor ? undefined : _cs.apply(this, arguments); };
    if (typeof interact === 'function') { const _in = interact; interact = function () { return S.floor ? undefined : _in.apply(this, arguments); }; }
    const _pm = playerMove; playerMove = function (o, dx, dy) { return S.floor && o === Engine.cam ? _pm.call(this, o, 0, 0) : _pm.apply(this, arguments); };
    const dressed = (r) => { try { cloak(true); } catch (e) { warnOnce('cloak', e); } return r; };
    for (const k of ['loadMap', 'restoreGame']) { if (k === 'loadMap') { const _f = loadMap; loadMap = function () { reset(); return dressed(_f.apply(this, arguments)); }; } else { const _f = restoreGame; restoreGame = function () { reset(); return dressed(_f.apply(this, arguments)); }; } }
    try {
      const sy = SY(); if (sy && sy.extend) sy.extend('s222', {
        host: () => (G2.floor || kneeling ? [G2.floor ? 1 : 0].concat(kneeling ? [kneeling.g.x, kneeling.g.y, kneeling.g.facing, kneeling.g.scale].map((q) => Math.round(q * 100) / 100) : []) : 0),
        guest: (v) => {
          const a = Array.isArray(v) && v.every((q) => typeof q === 'number' && Number.isFinite(q)) ? v : [0];
          if (a[0] === 1 && !S.floor) { S.remote = true; S.floor = { t: 0 }; try { FEEL.deafen(2.4, true); } catch (e) { /* cue only */ } } else if (a[0] !== 1 && S.remote) { S.remote = false; S.floor = null; }
          if (a.length === 5 && !kneeling) kneeling = { g: ghost(a[1], a[2], a[3], clamp(a[4], 0.5, 3)), t: 0 }; else if (a.length !== 5 && kneeling) { unghost(); kneeling = null; }
        },
      });
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _in = PARTNER19.input; PARTNER19.input = function (cmd) { if (G2.floor && cmd && (cmd.t === 'attack' || cmd.t === 'song')) return { ok: false, reason: 'floor' }; return _in.apply(this, arguments); }; }
    } catch (e) { warnOnce('co-op', e); }
  }
  const api = { step, landed, open: (e) => !!e.m222 && e.m222.k === 'buckle',   // (Phase 230) down on the knee you have struck (js/blow230.js asks)
    lastWords, show, code, heard, kneel, floored, low, steam, risersOf, onRisers, reset, carries, cloak, S, G2, B, TX, LISTS, DUR, kindOf };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.MACHINES222 = MACHINES222;
