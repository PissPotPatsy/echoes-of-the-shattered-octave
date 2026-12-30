// ============================================================
//  slag228 — Phase 228: the slag-ghast's own fight, which is about the tool in his hand and not about you.
//
//  "Workers killed in thermal inversions, re-formed in cooling slag. Human-shaped, red-hot, and they walk the shift pattern they died
//  on." "They are not hostile until approached, at which point they attempt to hand you a tool." (Vol II, l.501). The hammer of
//  Cinderhold falls "once every four seconds" (Book Four, Part Two, l.2314). Every rule and number here is [PROPOSED] (DESIGN228, B).
//
//    round    from his station to the mouth of the stair foot and back, a step to a second, and he stands while the Beat falls. He does
//             not look at you. At most two of them are within ten cells of the stair; a third turns round before he gets there.
//    offer    come within 2.2 cells, in sight: he stops, turns, and holds his tool out for 8 s, two falls. E takes it. From then on he is
//             never hostile and nothing of yours harms him, and he goes on his round with an empty hand.
//    angry    if you strike him; or walk off beyond 3.5 cells while he holds it out, twice (the first is forgotten after 30 s without you near); or stand in his road for 1.5 s as he walks.
//    count    he does not chase. He comes on at his working pace and keeps the count: one, two, three, a pull of the hammer at each, and on
//             four, with the Beat, it comes down where you stood at three. After it, until three, his left hand is out with the tool
//             again: E takes it, and it is over.
//    slag     cools. Just after a blow, and as he puts the hammer up, he is red-hot: half of what you strike him with is lost, and a hand or a short blade is singed.
//             By three he has gone dark, and it counts whole.
//    Out of sight for 8 s, or on another map, he is back on his round and has forgotten it. Killed, he goes cold, and the tool falls
//    where he stood (js/mods.js dropGift).
//    rest     his tool hung, the next time nobody can see him he is sat at his own hook, black: a thing, and no foe (`rest` in the pack).
//
//  The count is the Beat's own clock (js/air227.js); where there is no Beat, one of the same length kept here.
//  What he is doing is e.m228 = { k, t, dur }, his bar e.m228b, his heat e.m228h; none is saved. That the tool is given is the pack's own
//  flag (MODS.given). Co-op: the host decides. The act goes in the foe's five bits, the heading in the direction byte; heat, the given
//  tool, who sits and the places under the hammers in the extension 's228a'; the guest's hand comes as the action 'p.s228'.
//
//  SLAG228.heat(e) 0 to 1 · tool(e) 't1'.. or '' · given(e) · show(e) · code(e) · heard(e, n) · take(who) · prompt() · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';
const SLAG228 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, also, level, guestTurn, isGuest, say, tellG, ground, groundRing, SY, sfx, clamp } = K;
  const B = {
    beat: 4, from: 0.35, to: 3, pace: 0.62,                          // the Beat; the part of it he walks in; cells a second on his round (a step to a second)
    see: 2.2, off: 3.5, offer: 8, again: 5, twice: 2, forgive: 30, about: 7,                // he holds it out; you have walked off; for how long; how soon he may offer again; how often before he minds; and the first is forgotten after this long with nobody so near
    road: 0.9, ahead: 1.1, crowd: 1.5,                               // in his road: how near, how far to the side of straight on (radians), how long
    hand: 1.7, aim: 0.75, opens: 0.4,                                // your reach to his hand; how long after a blow it is held out again
    stand: 1.15, far: 1.9, spot: 0.6, wide: 2.8, edge: 2, swing: 0.3, join: 2.4, forget: 8,          // he comes no nearer; how far the hammer goes; how wide it falls; how wide the ring round it is as it begins to close, and as it stays; the fall begins so long before the Beat, and ends on it; after this much of a bar he waits for the next; out of sight
    rest: 0.35, hot: 0.4, cools: 0.3, singe: 1, burns: 1.5,                    // his heat on the round; hot; how fast it goes; what it takes from you
    stair: 10, most: 2, unseen: 0.4,
  };
  // (three of the six are women, and all wear one face: to whoever meets one, it is "it". Only Muty knows them, by what they carry)
  const TX = {
    prompt: 'E: take it', again: 'The tool is held out to you.', took: 'It looks at its empty hand, and goes back to work.', over: 'The hammer comes down to its side, and it goes back to work.', plain: 'You take it out of its hand.',
    left: 'You walk off, and leave it holding the tool.', road: 'You are standing in its road.', noharm: 'That does it no harm. It goes on with its round.',
    angry: 'It puts the hammer up, and begins to count.', teach: 'On four the hammer comes down where you stood at three.', hand: 'Its other hand is still held out to you.', count: ['', 'One.', 'Two.', 'Three.'],
    under: 'The hammer comes down on you.', miss: 'The hammer comes down where you were.', hot: 'It is red-hot. Your blow sinks in, and half is lost.', dark: 'It has gone dark. All of that one counted.', singe: 'The slag singes your hand.',
    last: 'The red goes out of it, hands first. What is left is only slag.',
  };
  const LISTS = { slagghast: ['offer', 'keep', 'count', 'blow', 'shift', 'sit', 'cold'] }, L = LISTS.slagghast;
  const DUR = { offer: B.offer, keep: 1, count: 3, blow: 0.8, shift: 0.9, sit: 1, cold: 2 };
  const st = { offers: 0, taken: 0, left: 0, angry: 0, blows: 0, hits: 0, hot: 0, whole: 0, calmed: 0, killed: 0 };
  const S = { clock: 0, told: {}, who: 'host' }, HV = { x: 0, y: 0, dir: 0, feet: 0 };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('slag228: ' + k, e); } catch (_) { /* no console */ } } };
  const once = (k, fn) => { if (!S.told[k]) { S.told[k] = 1; fn(); } }, every = (k, s, fn) => { if (!(S.clock - S.told[k] < s)) { S.told[k] = S.clock; fn(); } };
  const hyp = Math.hypot, cam = () => Engine.cam;
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'slagghast'), alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const host = () => { if (!guestTurn()) { const c = cam(); HV.x = c.x; HV.y = c.y; HV.dir = c.dir; HV.feet = feetOf(G.player); } return HV; };
  // where a traveller is, or null
  const at = (who) => { const ps = PS(); if (who !== 'guest') return G.dead || (ps && ps.hostDown) ? null : host(); return ps && !ps.down ? { x: ps.x, y: ps.y, dir: ps.dir, feet: ps.feet || 0 } : null; };
  const both = (t, k, ms) => { try { msg(t, k || '', ms || 2600); } catch (e) { /* no HUD */ } tellG(t, k); };   // (a line marked `voice` crosses by itself)
  const tellTo = (who, t, k, ms) => { if (who === 'guest') tellG(t, k); else if (guestTurn()) K.say2(t, k); else say(t, k, ms); };

  // ---------------------------------------------------------------- the Beat
  const air = () => { try { const A = typeof AIR227 !== 'undefined' ? AIR227.S : null; return A && A.on && A.list.some((q) => q.kind === 'beat') ? A : null; } catch (e) { return null; } };
  const clock = () => { const A = air(); return A ? A.clock : S.clock; }, phase = () => ((clock() % B.beat) + B.beat) % B.beat;

  // ---------------------------------------------------------------- what he is doing
  const act = (e, k) => { e.m228 = { k, t: 0, dur: DUR[k] }; return e.m228; };
  const given = (e) => { if (e.m228g == null) { let g = false; try { g = !isGuest() && !!(e.m227 && e.m227.gift && MODS.given(e)); } catch (err) { g = false; } if (isGuest()) return false; e.m228g = g; } return e.m228g; };
  const tool = (e) => (!e || e.dead || given(e) ? '' : (e.m227 && e.m227.gift) || 't1');
  const doing = (e) => { if (isGuest()) { const f = e._m228g; return f ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k] } : null; } return e.m228 || null; };
  const heat = (e) => (!kindOf(e) || e.dead || e.m228s ? 0 : e.m228h == null ? B.rest : e.m228h);
  function show(e) {
    if (!alive(e) || e.stun > 0) return null; const o = doing(e);
    if (!o ? e.state === 'chase' : o.k === 'count') return { mv: 'count', u: (isGuest() ? o : e.m228b) ? clamp((phase() - 1) / 2.5, 0, 1) : 0 }; if (!o) return null;   // a pull at One, at Two and at Three, whether he stands or comes on (js/figs228.js)
    return { mv: o.k, u: clamp(o.t / (o.k === 'offer' ? 0.7 : o.dur), 0, 1) };
  }
  const code = (e) => { const o = alive(e) && !(e.stun > 0) ? doing(e) : null; return o ? L.indexOf(o.k) + 1 : alive(e) && !(e.stun > 0) && e.state === 'chase' && e.m228b ? L.indexOf('count') + 1 : 0; };   // (he keeps the count as he comes on too; with no count sent, the guest's page leaves the hammer at rest)
  function heard(e, n) { const k = L[n - 1] || null, f = e._m228g; if (!k) e._m228g = null; else if (!f || f.k !== k) e._m228g = { k, T0: ANIM.T }; }
  function face(e, a, dt) { const was = Number.isFinite(e.m222f) ? e.m222f : a; e.m222f = dt == null ? normAng(a) : normAng(was + clamp(normAng(a - was), -4 * dt, 4 * dt)); e.gaze = e.m222f; }

  // ---------------------------------------------------------------- how he goes
  // over the map's own floor. His kind pass each other, shoulder to shoulder; he never walks into you, or on to a person
  const walls = (x, y) => { const m = G.map, r = 0.24; return !(m.isBlocked((x - r) | 0, (y - r) | 0) || m.isBlocked((x + r) | 0, (y - r) | 0) || m.isBlocked((x - r) | 0, (y + r) | 0) || m.isBlocked((x + r) | 0, (y + r) | 0)); };
  const thing = (e, x, y) => G.ents.some((q) => { if (q === e || !q.solid || q.hidden || q.dead || kindOf(q)) return false; const d = hyp(q.x - x, q.y - y); return d < (q.radius || 0.3) + 0.2 && d < hyp(q.x - e.x, q.y - e.y); });   // something that stands there
  function floor(e, x, y) {
    if (!walls(x, y) || Math.abs(ground(x, y) - ground(e.x, e.y)) > 0.6) return false;
    for (const w of ['host', 'guest']) { const q = at(w); if (q) { const d = hyp(q.x - x, q.y - y); if (d < 0.64 && d < hyp(q.x - e.x, q.y - e.y)) return false; } }
    return !thing(e, x, y);
  }
  function slide(e, a, s) { const dx = Math.cos(a) * s, dy = Math.sin(a) * s, x = e.x, y = e.y; if (floor(e, x + dx, y)) e.x += dx; if (floor(e, e.x, y + dy)) e.y += dy; return hyp(e.x - x, e.y - y); }
  // the way there, a cell to a step: over the walls, and what stands on the floor. right: he keeps to the right of it
  function way(e, tx, ty, right) {
    const m = G.map, W = m.w, H = m.h, n = W * H, from = new Int32Array(n).fill(-1), shut = new Uint8Array(n), id = (x, y) => (y | 0) * W + (x | 0), s = id(e.x, e.y), t = id(tx, ty), q = [s];
    for (const o of G.ents) if (o.kind !== 'enemy' && o.solid && !o.hidden && !o.dead) for (let y = Math.floor(o.y) - 1; y <= o.y + 1; y++) for (let x = Math.floor(o.x) - 1; x <= o.x + 1; x++) if (x >= 0 && y >= 0 && x < W && y < H && hyp(x + 0.5 - o.x, y + 0.5 - o.y) < (o.radius || 0.3) + 0.22) shut[y * W + x] = 1; shut[t] = shut[s] = 0; from[s] = s;
    for (let k = 0; k < q.length && from[t] < 0; k++) { const c = q[k], x = c % W, y = (c - x) / W; for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const X = x + a, Y = y + b, d = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || from[d] >= 0 || shut[d] || m.isBlocked(X, Y)) continue; from[d] = c; q.push(d); } }
    if (from[t] < 0) return [[tx, ty]]; const C = []; for (let c = t; c !== s; c = from[c]) C.unshift([c % W + 0.5, Math.floor(c / W) + 0.5]); C.unshift([(s % W) + 0.5, Math.floor(s / W) + 0.5]);
    const P = C.map(([x, y], i) => { const u = C[Math.max(0, i - 1)], v = C[Math.min(C.length - 1, i + 1)], a = Math.atan2(v[1] - u[1], v[0] - u[0]), k = right && C.length > 1 ? 0.2 : 0; const X = x - Math.sin(a) * k, Y = y + Math.cos(a) * k; return k && thing({ x: 1e9, y: 1e9 }, X, Y) ? [x, y] : [X, Y]; }); P[P.length - 1] = [tx, ty]; return P;
  }
  const clear = (e, x, y) => { const d = hyp(x - e.x, y - e.y), n = Math.ceil(d / 0.15); for (let i = 1; i <= n; i++) { const X = e.x + (x - e.x) * i / n, Y = e.y + (y - e.y) * i / n; if (!walls(X, Y) || thing(e, X, Y)) return false; } return true; };
  // toward a place. How much of the step he made, or -1 when he is there
  function goes(e, x, y, s, dt, right) {
    if (hyp(x - e.x, y - e.y) < 0.3) { e.m228w = null; return -1; } let R = e.m228w;
    if (!R || hyp(R.x - x, R.y - y) > 0.6 || (!right && (R.t -= dt) <= 0)) R = e.m228w = { x, y, t: 0.8, i: 0, look: 0, T: 0, x0: e.x, y0: e.y, pts: way(e, x, y, right) };
    if ((R.T += dt) > 2.5) { if (hyp(e.x - R.x0, e.y - R.y0) < 0.3) { e.m228w = null; return 0; } R.T = 0; R.x0 = e.x; R.y0 = e.y; }
    if ((R.look -= dt) <= 0) { R.look = 0.25; for (let i = Math.min(R.pts.length - 1, R.i + 5); i > R.i; i--) if (clear(e, R.pts[i][0], R.pts[i][1])) { R.i = i; break; } } while (R.i < R.pts.length - 1 && hyp(R.pts[R.i][0] - e.x, R.pts[R.i][1] - e.y) < 0.15) R.i++;
    const p = R.pts[R.i], d = hyp(p[0] - e.x, p[1] - e.y), a = Math.atan2(p[1] - e.y, p[0] - e.x); e.m228a0 = a; face(e, a, dt); return slide(e, a, Math.min(s, d)) / s;
  }
  const stairOf = () => (G.map && G.map.spawn) || { x: -99, y: -99 }, toStair = (e) => { const p = stairOf(); return hyp(e.x - p.x, e.y - p.y); };
  function round(e, dt) {
    const R = (e.m227 && e.m227.round) || null; if (!R) { return false; }
    if (e.m228l == null) { let bd = 1e9; R.forEach((p, i) => { const d = hyp(p[0] - e.x, p[1] - e.y); if (d < bd) { bd = d; e.m228l = i; } }); e.m228t = R[e.m228l][2] || 0; }
    if (e.m228t > 0) { e.m228t -= dt; return false; } const p = phase(); if (p < B.from || p >= B.to) return false;
    const to = R[e.m228l], d = toStair(e), S0 = stairOf();   // a third does not come near the stair: he turns round, as if that were the end of it. Whoever has been turned oftenest goes before the others
    if (d <= B.stair + 0.6 && d > B.stair && hyp(to[0] - S0.x, to[1] - S0.y) < d) { let n = 0; for (const q of G.ents) if (q !== e && alive(q) && toStair(q) <= B.stair + 0.6 && (toStair(q) <= B.stair || G.ents.indexOf(q) < G.ents.indexOf(e))) n++; if (n >= B.most || (n === B.most - 1 && G.ents.some((q) => q !== e && alive(q) && q.m228l === 1 && (q.m228y || 0) > (e.m228y || 0) + 1))) { e.m228y = (e.m228y || 0) + 1; e.m228l = 0; e.m228w = null; return false; } }
    if (goes(e, to[0], to[1], B.pace * dt, dt, true) < 0) { if (e.m228l) e.m228y = 0; e.m228l = (e.m228l + 1) % R.length; e.m228t = R[e.m228l][2] || 0; }
    return true;
  }

  // ---------------------------------------------------------------- the offer
  const inSight = (e, w) => !!w && Math.abs(feetOf(e) - w.feet) <= MELEE_RISE && los(e.x, e.y, w.x, w.y);
  function nearest(e, r) { let best = null, bd = r; for (const who of ['host', 'guest']) { const w = at(who); if (!w) continue; const d = hyp(w.x - e.x, w.y - e.y); if (d <= bd && inSight(e, w)) { bd = d; best = who; } } return best; }
  function offer(e, who) {
    st.offers++; const o = act(e, 'offer'); o.who = who; const look = e.m227 && e.m227.look;
    if (look && !e.m228q0) { e.m228q0 = true; both(look, 'voice', 7000); } else both(TX.again, 'voice', 3000);
  }
  function turnsBack(e, wait) { act(e, 'shift'); e.m228n = wait == null ? B.again : wait; e.m228w = null; }
  const ACTS = {
    offer(e, o, dt) {
      const w = at(o.who); if (!w) { turnsBack(e); return; } const d = hyp(w.x - e.x, w.y - e.y);
      if (d > B.off) {
        const other = nearest(e, B.see); if (other) { o.who = other; return; }
        st.left++; e.m228o = (e.m228o || 0) + 1; if (e.m228o >= B.twice) angry(e, o.who); else { tellTo(o.who, TX.left, 'warn', 3200); turnsBack(e, 1); } return;
      }
      face(e, Math.atan2(w.y - e.y, w.x - e.x), dt); if (o.t >= o.dur) turnsBack(e);
    },
    keep(e, o) { if (o.t >= o.dur) turnsBack(e, 0); },
    shift(e, o, dt) { if (Number.isFinite(e.m228a0)) face(e, e.m228a0, dt); if (o.t >= o.dur) e.m228 = null; },
  };
  // somebody stands in his road as he walks
  function crowded(e, dt) {
    const p = phase(); if (p < B.from || p >= B.to || !Number.isFinite(e.m228a0)) return false; let who = null;
    for (const k of ['host', 'guest']) { const w = at(k); if (w && hyp(w.x - e.x, w.y - e.y) < B.road && Math.abs(normAng(Math.atan2(w.y - e.y, w.x - e.x) - e.m228a0)) < B.ahead && inSight(e, w)) who = k; }
    if (!who) { e.m228c = Math.max(0, (e.m228c || 0) - dt); return false; }
    e.m228c = (e.m228c || 0) + dt; if (e.m228c > 0.4) every('road', 8, () => tellTo(who, TX.road, 'warn', 2600)); if (e.m228c < B.crowd) return false; angry(e, who); return true;
  }
  function angry(e, who) {
    st.angry++; e.state = 'chase'; e.alertT = 8; e.m228 = null; e.m228b = null; e.m228x = true; e.m228o = 0; e.m228c = 0; e.m228u = 0; e.m228w = null; if (who && PS()) { e.p19t = who; e.p19r = 1; }
    e.m228h = 1; both(TX.angry, 'warn', 3200); from(e, () => sfx('hit', { metal: true }, { blunt: true }));
  }
  function calm(e) { e.state = 'idle'; e.alertT = 0; e.m228x = false; e.m228b = null; e.m228o = 0; e.m228c = 0; e.m228u = 0; e.m228w = null; e.m228 = null; st.calmed++; }
  // not after anybody: his round
  function works(e, dt) {
    if (e._p12net > 0 || e._p12netEnt) return; host(); e.homeX = e.x; e.homeY = e.y; if (e.m228n > 0) e.m228n -= dt; const o = e.m228, has = !given(e);
    if (e.m228o) { if (['host', 'guest'].some((k) => { const w = at(k); return w && hyp(w.x - e.x, w.y - e.y) < B.about; })) e.m228i = 0; else if ((e.m228i = (e.m228i || 0) + dt) >= B.forgive) e.m228o = 0; }
    if (o) { o.t += dt; if (ACTS[o.k]) { ACTS[o.k](e, o, dt); return; } e.m228 = null; }
    if (has && !(e.m228n > 0)) { const who = nearest(e, B.see); if (who) { offer(e, who); return; } }
    if (has && crowded(e, dt)) return; round(e, dt);
  }

  // ---------------------------------------------------------------- the count
  function step(e, dt, dist, see) {
    if (!kindOf(e)) return false; e.cool = 1; const c = cam(), p = phase(), k = Math.floor(p), o = e.m228; host();
    if (see || ['host', 'guest'].some((w) => { const q = at(w); return q && hyp(q.x - e.x, q.y - e.y) < 7 && inSight(e, q); })) e.m228u = 0; else if ((e.m228u = (e.m228u || 0) + dt) >= B.forget) { calm(e); turnsBack(e); return true; }
    e.alertT = 8; if (o) o.t += dt;
    let b = e.m228b; if (!b) { if (p >= B.join) { if (o && o.k !== 'blow') e.m228 = null; if (dist > B.stand && p < B.to) goes(e, c.x, c.y, pace(e) * dt, dt); return true; } b = e.m228b = { n: k, x: null, y: null }; }   // he takes the count up where it is
    if (k !== b.n) {
      b.n = k; const a = Math.atan2(c.y - e.y, c.x - e.x);
      if (k) { say(TX.count[k], 'warn', 900); from(e, () => { sfx('swing', { twoHanded: true }); if (k === 3) sfx('hit', { metal: true }, { blunt: true }); }); }
      if (k === 1) once('teach', () => say(TX.teach, 'warn', 5200)); else if (k === 2 && !given(e)) once('hand', () => say(TX.hand, 'warn', 5200));
      if (k === 3) { const d = Math.min(dist, B.far); b.x = e.x + Math.cos(a) * d; b.y = e.y + Math.sin(a) * d; } else if (k === 0 && b.x != null) { falls(e, b); if (e.m228b !== b) return true; }
    }
    b.on = k === 2 && dist < 3 ? [e.x + Math.cos(Math.atan2(c.y - e.y, c.x - e.x)) * Math.min(dist, B.far), e.y + Math.sin(Math.atan2(c.y - e.y, c.x - e.x)) * Math.min(dist, B.far)] : null;   // from two to three: where it would be
    const now = e.m228; if (now && now.k === 'blow') { if (now.t < now.dur) return true; e.m228 = null; }
    if (p >= B.beat - B.swing && b.x != null) { act(e, 'blow'); return true; }                            // so that it is on the floor when the Beat falls
    if (p >= B.to) { if (b.x != null) face(e, Math.atan2(b.y - e.y, b.x - e.x), dt); if (!e.m228) act(e, 'count'); return true; }
    if ((dist > B.stand || !level(e) || !see) && (!now || now.k !== 'count' || dist > B.stand + 0.25)) { e.m228 = null; goes(e, c.x, c.y, pace(e) * dt, dt); return true; }   // he comes on, and counts as he comes
    face(e, Math.atan2(c.y - e.y, c.x - e.x), dt); if (!e.m228) act(e, 'count'); return true;
  }
  const pace = (e) => e.def.speed * (e.slowed ? 0.6 : 1);
  function falls(e, b) {
    st.blows++; const x = b.x, y = b.y, d = e.def.dmg; b.x = b.y = null; e.m228h = 1; if (!e.m228 || e.m228.k !== 'blow') act(e, 'blow').t = B.swing; let hit = false;
    const under = () => { if (G.dead || hyp(cam().x - x, cam().y - y) > B.spot || !level(e)) return; hit = true; if (blow(e, 9, d[0], d[1], { heavy: true, mute: true }) === 'hit') { st.hits++; say(TX.under, 'bad', 2200); } };
    under(); also(e, under); if (typeof partyStruck === 'function') partyStruck(x, y, B.spot, d[0], d[1]); if (!hit) every('miss', 9, () => say(TX.miss, 'good', 1800));
    from(e, () => { sfx('hit', { metal: true }, { blunt: true }); sfx('golem'); });
  }

  // ---------------------------------------------------------------- struck
  const nearHand = (w) => !!w && !w.ranged && !w.twoHanded && !w.blunt && !w.cleave && (w.reach || 1.4) <= 1.4;
  // what he takes of a blow of n (js/game.js ownTakes: yours, and your partner's)
  function takes(e, n) {
    if (given(e)) { if (!e.m228m) { e.m228m = true; tellTo(S.who, TX.noharm, '', 3200); } return 0; }
    if (e.state !== 'chase') return n;
    if (!(heat(e) > B.hot)) { if (S.told.hot) once('dark', () => tellTo(S.who, TX.dark, 'good', 3200)); st.whole++; return n; }
    st.hot++; once('hot', () => tellTo(S.who, TX.hot, 'warn', 4200)); const ps = S.who === 'guest' ? K.PS() : null, p = ps ? ps.pp : G.player;
    if (p && nearHand(WEAPONS[p.weapons[p.weapon]] || WEAPONS.hands) && p.hp > B.singe) every('burn' + S.who, B.burns, () => { p.hp -= B.singe; every('singe', 6, () => tellTo(S.who, TX.singe, 'bad', 1800)); });
    return Math.max(1, Math.round(n / 2));
  }
  const strayed = (e) => !(e.m227 && (e.m227.gift || e.m227.round));   // put down somewhere by hand: sent at you, he works at you
  function before(e) {
    host(); if (e.investigation) delete e.investigation; if (e.state === 'investigate') e.state = 'idle';
    const f = e.hpMax > 0 ? e.hp / e.hpMax : 1; if (e._m228m !== e.hpMax) { e._m228m = e.hpMax; e._m228f = null; }   // (a partner come or gone: his health is counted another way)
    if (given(e)) { if (e._m228f != null && f < e._m228f) e.hp = e._m228f * e.hpMax; else e._m228f = f; e.state = 'idle'; e.m228x = false; e.stun = 0; return; }
    const lost = e._m228f != null && f < e._m228f - 1e-4; e._m228f = f;
    if (lost && !e.m228x) angry(e, S.by || 'host'); else if (e.state === 'chase' && !e.m228x) { if (strayed(e)) angry(e); else e.state = 'idle'; } else if (e.state === 'idle' && e.m228x) calm(e);
    if (e.stun > 0) { e.m228b = null; e.m228 = null; }              // staggered, he has lost the count
  }

  // ---------------------------------------------------------------- the hand
  const holds = (e) => { if (!alive(e) || e.stun > 0 || given(e)) return false; const o = doing(e); if (e.state === 'chase') { const p = phase(); return p >= B.opens && p < B.to; } return !!o && o.k === 'offer' && o.t >= 0.25; };
  function inHand(w) {
    if (!w) return null; let best = null, bd = B.hand;
    for (const e of G.ents) { if (!holds(e)) continue; const d = hyp(e.x - w.x, e.y - w.y); if (d > bd || Math.abs(normAng(Math.atan2(e.y - w.y, e.x - w.x) - w.dir)) > B.aim || !inSight(e, w)) continue; bd = d; best = e; }
    return best;
  }
  function take(who) {
    const e = inHand(at(who)); if (!e || isGuest()) return false; const fight = e.state === 'chase'; let ok = false; try { ok = MODS.gift(e); } catch (err) { warnOnce('gift', err); }
    if (who === 'guest') tellG(TX.plain, 'good'); if (!ok && who !== 'guest') say(TX.plain, 'good', 2600);
    st.taken++; e.m228g = true; e.solid = false; if (fight) calm(e); both(fight ? TX.over : TX.took, 'good', 4200); act(e, 'keep'); const w = at(who); if (w) face(e, Math.atan2(w.y - e.y, w.x - e.x)); return true;
  }
  const self = () => { const c = cam(); return { x: c.x, y: c.y, dir: c.dir, feet: feetOf(G.player) }; };
  const prompt = () => { try { return G.state === 'play' && !G.dead && inHand(self()) ? TX.prompt : ''; } catch (err) { warnOnce('prompt', err); return ''; } };

  // ---------------------------------------------------------------- sat down at his own hook
  const looksAt = (x, y) => ['host', 'guest'].some((k) => { const w = at(k); if (!w) return false; const d = hyp(x - w.x, y - w.y); return d < 1.8 || (d < 16 && Math.abs(normAng(Math.atan2(y - w.y, x - w.x) - w.dir)) < 1.2 && los(w.x, w.y, x, y)); });
  const stood = new Map(), wants = (c) => { try { return !!c && MODS.on(c); } catch (e) { return false; } };
  function sit(e) { const r = e.m227.rest; e.m228s = true; e.m227.sat = true; e.x = r.at[0]; e.y = r.at[1]; e.hidden = true; e.solid = false; e.m228 = null; e.state = 'idle'; }
  function seats() {
    for (const e of G.map.entities) {
      if (!kindOf(e) || e.dead || !e.m227 || !e.m227.rest) continue; const r = e.m227.rest;
      if (!isGuest() && !e.m228s && wants(r.if) && e.state !== 'chase') { if (hyp(e.x - r.at[0], e.y - r.at[1]) < 0.02) sit(e); else if (e.hidden || looksAt(e.x, e.y) || looksAt(r.at[0], r.at[1])) e.m228v = 0; else if ((e.m228v = (e.m228v || 0) + 0.2) >= B.unseen) sit(e); }
      const on = e.m228s && (!e.m227.if || wants(e.m227.if)), g = stood.get(e); if (e.m228s) { e.hidden = true; e.solid = false; }
      if (on && !(g && G.ents.indexOf(g) >= 0)) { const q = { kind: 'deco', sprite: e.def.sprite, x: r.at[0], y: r.at[1], scale: e.scale || 1, yOff: e.def.yOff || 0, facing: (r.face || 0) * Math.PI / 180, gaze: (r.face || 0) * Math.PI / 180, solid: false, radius: 0.28, nopick: true, transient: true, _fx19: true, _own19: true, _decor: true, m228sit: true, m225p: { mv: 'sit', dur: 1, T0: -9, then: null } }; G.ents.push(q); stood.set(e, q); }
      else if (!on && g) { const i = G.ents.indexOf(g); if (i >= 0) G.ents.splice(i, 1); stood.delete(e); }
    }
  }

  // ---------------------------------------------------------------- each step
  function from(e, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  let look = 0, far = [];
  function tick(dt) {
    S.clock += dt; let any = false;
    for (const e of G.ents) { if (!kindOf(e)) continue; any = true; if (isGuest() || !alive(e)) continue; const h = heat(e); e.m228h = e.state === 'chase' ? Math.max(0.08, h - B.cools * dt) : h + clamp(B.rest - h, -0.2 * dt, 0.1 * dt); e.solid = !given(e); }
    if (any && (look -= dt) <= 0) { look = 0.2; seats(); } else if (any) for (const e of stood.keys()) { e.hidden = true; e.solid = false; }
  }
  // the places under the hammers: [x, y, 1 while it is still closing on whoever it is for]. The place itself is at your feet, below what you
  // see when you look him in the face. So there are two rings about it: the small one is where it hurts; the wide one, whose far edge lies on
  // the floor in front of you, closes in from two to three and then stays till the hammer is down. It is red as long as you stand under
  // the hammer, and goes grey the moment you are clear
  const spots = () => { if (isGuest()) return far; const P = []; for (const e of G.ents) { const b = alive(e) && e.state === 'chase' && !(e.stun > 0) ? e.m228b : null; if (b && b.x != null) P.push([b.x, b.y, 0]); else if (b && b.on) P.push([b.on[0], b.on[1], 1]); } return P; };
  const ringOf = (closing) => { if (!closing || GFX.reduceMotion) return B.edge; const u = clamp(phase() - 2, 0, 1); return B.wide + (B.edge - B.wide) * u * u; };
  const under = (x, y) => { const c = cam(); return hyp(c.x - x, c.y - y) <= B.spot; };
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return; const P = spots(); if (!P.length) return;
    const paint = (ctx) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); for (const [x, y, on] of P) { const hot = !!on || under(x, y); groundRing(ctx, x, y, ringOf(on), 1, hot ? [['#160a05', 3, 0.55], ['#f08a3c', 1.4, 0.95]] : [['#0d0b0a', 2.6, 0.5], ['#8f8880', 1, 0.7]]); if (!on) groundRing(ctx, x, y, B.spot, 1, [['#160a05', 3, 0.55], ['#f08a3c', 1.4, 0.95]]); } ctx.restore(); };
    if (typeof BODY21 === 'object' && BODY21 && BODY21.under) BODY21.under(paint); else paint(Engine.ctx);   // on the floor: behind your own hands, in either view (js/body21.js)
  }
  function reset() {
    S.told = {}; look = 0; far = []; stood.clear();
    try { for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].m228sit) G.ents.splice(i, 1); for (const e of G.ents) if (kindOf(e)) { for (const k of ['m228', 'm228a0', 'm228b', 'm228c', 'm228g', 'm228h', 'm228i', 'm228l', 'm228m', 'm228n', 'm228o', 'm228q0', 'm228t', 'm228u', 'm228v', 'm228w', 'm228y', '_m228f', '_m228g', '_m228m', 'm222f']) e[k] = null; e.m228x = e.m228s = false; if (e.m227) e.m227.sat = false; if (e.hpMax > 0) { e._m228m = e.hpMax; e._m228f = e.hp / e.hpMax; } } } catch (err) { /* no world */ }
  }

  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e, dt) {
      if (!alive(e) || e.passive || e.state === 'passive') return _eu.apply(this, arguments);
      try { before(e); } catch (err) { warnOnce('before', err); } if (e.state === 'chase') return _eu.apply(this, arguments);
      e.state = 'passive'; let r; try { r = _eu.apply(this, arguments); } finally { if (e.state === 'passive') e.state = 'idle'; }   // the game runs its staggers, its nets and its fires, and he notices nobody
      if (alive(e) && e.state === 'idle' && !(e.stun > 0)) try { works(e, dt); } catch (err) { warnOnce('works', err); } return r;
    };
    const _ke = killEnemy; killEnemy = function (e) {
      if (!kindOf(e) || isGuest()) return _ke.apply(this, arguments);
      if (given(e)) { e.hp = Math.max(1, (e._m228f || 1) * e.hpMax); return undefined; }
      st.killed++; e.m228h = 0; const m = msg; msg = function (t, k, ms) { return t === TX.last ? m.call(this, t, 'voice', 7000) : m.apply(this, arguments); }; try { return _ke.apply(this, arguments); } finally { msg = m; }   // nothing cheers
    };
    const _in = interact; interact = function () {
      try { if (G.state === 'play' && !G.dead) { const e = inHand(self()), q = e && Engine.pick(G.ents, USE_RANGE); if (e && !(q && q !== e && (q.kind === 'npc' || q.kind === 'item' || (q.kind === 'deco' && q.use)) && hyp(q.x - cam().x, q.y - cam().y) < hyp(e.x - cam().x, e.y - cam().y))) { if (isGuest()) { SY().sendAction({ a: 'p.s228', v: 1 }); return undefined; } if (take('host')) return undefined; } } } catch (e) { warnOnce('hand', e); }
      return _in.apply(this, arguments);
    };
    const _up = update; update = function (dt) {
      const r = _up.apply(this, arguments);
      try { if (G.map) for (const [e, q] of stood) if (e.m227.if && !wants(e.m227.if)) { const i = G.ents.indexOf(q); if (i >= 0) G.ents.splice(i, 1); stood.delete(e); } if (G.state === 'play' && dt > 0 && G.map && G.player) { tick(dt); if (isGuest()) { const p = prompt(); if (p && G.hint != null && G.hint.indexOf(p) < 0) { G.hint += (G.hint ? ' · ' : '') + p; const el = document.getElementById('hint'); if (el) el.textContent = G.hint; } } } } catch (e) { warnOnce('tick', e); } return r;
    };
    if (typeof DROWNED225 !== 'undefined' && DROWNED225 && DROWNED225.prompt) { const _p = DROWNED225.prompt; DROWNED225.prompt = function () { return prompt() || _p.apply(this, arguments); }; }   // (js/game.js asks it for the line under the crosshair)
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const _lm = loadMap; loadMap = function () { const r = _lm.apply(this, arguments); try { reset(); if (!isGuest()) seats(); } catch (e) { warnOnce('arrive', e); } return r; };
    const _rg = restoreGame; restoreGame = function () { const r = _rg.apply(this, arguments); try { reset(); if (!isGuest()) seats(); } catch (e) { warnOnce('restore', e); } return r; };
    const _at = attack; attack = function () { S.who = S.by = 'host'; return _at.apply(this, arguments); };
    if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _pi = PARTNER19.input; PARTNER19.input = function () { S.who = S.by = 'guest'; try { return _pi.apply(this, arguments); } finally { S.who = 'host'; } }; }
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100, mine = () => (G.map ? G.map.entities.filter((e) => kindOf(e) && e.m227) : []);
    if (sy && sy.onGuestAction) sy.onGuestAction((a) => { if (a && a.a === 'p.s228' && G.state === 'play') take('guest'); });
    if (sy && sy.extend) sy.extend('s228a', {
      host: () => { const M = mine(); return M.length ? { g: M.slice(0, 40).map((e) => (given(e) ? 1 : 0) + (e.m228s ? 2 : 0) + 4 * Math.round(heat(e) * 20)), p: [].concat(...spots().slice(0, 6).map((q) => q.map(q2))) } : 0; },
      guest: (v) => {
        const num = (a) => Array.isArray(a) && a.every((n) => typeof n === 'number' && Number.isFinite(n)), P = v && num(v.p) && v.p.length % 3 === 0 && v.p.length <= 18 ? v.p : []; far = []; for (let i = 0; i < P.length; i += 3) far.push([P[i], P[i + 1], P[i + 2] ? 1 : 0]); if (!v || !num(v.g)) return;
        mine().forEach((e, i) => { const n = v.g[i]; if (!Number.isInteger(n) || n < 0 || n > 87) return; e.m228g = !!(n & 1); e.m228h = (n >> 2) / 20; const s = !!(n & 2); if (s !== !!e.m228s) { e.m228s = s; e.m227.sat = s; look = 0; } });
      },
    });
  }
  FIGHTS225.add('slagghast', { step, code, heard, show, takes, last: () => TX.last, LISTS });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { heat, tool, given, show, code, heard, step, take, prompt, holds, phase, calm, reset, kindOf, doing, spots, ringOf, under, seated: () => [...stood.values()], S, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.SLAG228 = SLAG228;
