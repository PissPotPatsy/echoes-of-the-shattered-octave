// ============================================================
//  quiet224 — Phase 224: the Quiet Faith, each with a fight of his own.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that". (story/Game Layer/Phase 220 - The foes ... (for ruling).md, 9 and 10.) The four books have no Quiet Faith in
//  them: every rule and number here is [PROPOSED], and stands on what the books say of silence and of people who sign.
//
//    A Tongueless    "What was left was hands and eyes" (Book Two, Part One Ch1-3, l.137). Looked at, he stops dead. Come near and he
//                    backs off. Not looked at, he runs, low and soundless, wide round you to a place behind your back. A brother you
//                    are looking at signs to him, one-handed, past you (QUIET, GO, GIVE: js/wilds.js), and that is his cue: he
//                    crouches, and the sickle goes across the back of your knee. You limp. Nothing is ever heard. "In a quiet a
//                    shadow was the only thing that still told the truth" (Ch4-7, l.1387): his falls past your feet while he
//                    crouches. Turn round and he breaks off. Strike the one who signs, or have a post between the two, and there
//                    is no cue. Put your back to a tree, a stone, a wall or your partner and nobody comes behind it. He is not
//                    helpless in front: cornered, or pressed close, he makes one short frightened cut, which can be parried.
//                    None of them comes at your face. When you have all of them in your eye, one at a time breaks and runs for
//                    your back; and one who has waited there long for a cue comes without it. Three or more open by spreading round you at once.
//    The Deacon      never strikes, never runs and never harms. He lifts the bell with no clapper: all sound stops near him, no Song
//                    can be sung, and his brothers, who never needed a word, come faster. He walks to you with it and holds it over
//                    your head, slowly, like a kindness: step away. Or it comes down: "the quiet came down over him like a lid"
//                    (Book Two, Part Two, l.1151). Under it you see a rim of light and hear your own heart "by bone, not by ear"
//                    (l.1153). You can walk; your voice runs out of you. Any swing knocks it off, and it does not ring.
//
//  How it runs: as js/church223.js, with the same borrowed parts (OFFICE221.kit). js/game.js enemyUpdate asks step(e) for a foe with
//  def.faith ('tongueless' or 'deacon'). What one is doing is e.m224 = { k, t, dur, ... }, what he has in mind e.m224m; neither is
//  saved. Nothing is drawn by chance but the blows' own rolls. Pictures: js/figs224.js, which asks show(e). The shadow, the inside
//  of the bell and the bell on the ground are drawn here.
//  Co-op: the host decides. Either traveller's eyes stop a brother; "behind" is behind the one he is after. The act goes in the
//  foe's five bits (js/sync19.js), his heading in the direction byte, and the bell on a guest's head, the guest's limp, a shadow at the
//  guest's feet and the bells on the ground in the extension 's224'. The guest's own swing knocks its own bell off.
//
//  QUIET224.step(e, dt, dist, canSee) · show(e) · code(e) · heard(e, n) · hushed(x, y, guest) · belled() · limping() · pace(guest) · shadows()
//  · still() · S · G2 · B · TX · LISTS · DUR · reset()
// ============================================================
'use strict';

const QUIET224 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit) return null;
  const K = OFFICE221.kit, { blow, heading, level, guestTurn, isGuest, say, tellG, unguarded, toView, ground, SY, sfx, clamp } = K;
  const B = {
    TL: { look: 8, arc: 0.5, group: 9, near: 2.2, backs: 0.4, run: 2.3, wide: 2.5, inner: 1.8, many: 2, spot: 1.0, next: 1.4, place: 1.2, sign: 1, again: 1, sure: 1.3, cue: 6, tired: 3, creep: 1.6,
      crouch: 0.72, reap: 0.45, at: 0.4, behind: 1.75, slack: 0.3, limp: 2.2, slow: 0.5, away: 0.7, post: 0.9,
      stare: 2.5, long: 6, bold: 4, press: 1.1, pressT: 1.2, stuck: 0.25, cut: 0.85, cutAt: 0.5, cutDmg: [3, 6], reapDmg: [8, 14], spread: 3, word: 8, stand: 1, shadow: 2.2 },
    DE: { pace: 0.7, first: 0.6, reach: 6, lift: 0.9, up: 6, lower: 0.7, every: 5, offer: 1.2, near: 1.15, over: 1.25, cover: 0.4, bare: 6, keep: 0.5, drain: 3, stoop: 1.4, gone: 6, quick: 1.35, fade: 0.3, lost: 8 },
  };
  const TX = {
    stops: 'You look at him, and he stops dead. He does not make a sound.', sign: 'He signs, one-handed, to somebody behind you.', lost: 'Nobody could read his hands. The one behind you gets no word.',
    reap: 'A sickle goes across the back of your knee. You can hardly walk.', kept: 'With your back to something, none of them can come in behind you.', cut: 'He makes one short, frightened cut at you.',
    lift: 'The Deacon lifts the bell.', first: 'Nothing rings. Your next song dies in your throat, and the Tongueless come out of the willows without a sound.',
    up: 'Nothing rings. Every sound there was has stopped.', offer: 'He holds the bell out over your head in both hands, slowly, like a kindness. Step away.', away: 'He lets you go, and holds the bell where you were.',
    on: 'The bell comes down over your head, and the quiet comes down with it. Swing, and it will go.', onP: 'The Deacon has put his bell over your partner\'s head.', sing: 'You open your mouth, and nothing comes out of it. Not here.',
    off: 'It goes off your head and away into the moss, and does not ring. Then everything comes back at once.', takes: 'He takes the bell up off your head again. Everything comes back at once.',
  };
  const S = { bell: null, limp: 0, beat: 0, told: {}, st: { signs: 0, cues: 0, lost: 0, crouches: 0, reaps: 0, reapHits: 0, broke: 0, bolds: 0, cuts: 0, cutHits: 0, lifts: 0, offers: 0, spared: 0, covers: 0, knocked: 0, taken: 0 } };
  const G2 = { bell: null, limp: 0 };                             // the co-op partner's, on the host's page
  const lying = new Map();                                       // the bells on the ground, on the host's page: whose -> { x, y, t }
  const HV = { x: 0, y: 0, dir: 0 };                              // the host's own eyes (inside the partner's turn the camera is the partner's)
  let far = null;                                                // on a guest's page: what the host sent { b, l, s, g }
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('quiet224: ' + k, e); } catch (_) { /* no console */ } } };
  const once = (k, fn) => { if (!S.told[k]) { S.told[k] = 1; fn(); } };
  // the partner, if he is here: one whose link has dropped (up to a minute) or who is on another map has no eyes, no back and no bell
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const TL = B.TL, DE = B.DE, cam = () => Engine.cam;

  // ---------------------------------------------------------------- what he is doing
  // (limp is yours and not his: it keeps its place in the list, and is never an act)
  const LISTS = { tongueless: ['stand', 'sign', 'crouch', 'reap', 'cut', 'limp'], deacon: ['lift', 'up', 'lower', 'offer', 'cover', 'bare', 'stoop'] };
  const DUR = { tongueless: { stand: TL.stand, sign: TL.sign, crouch: TL.crouch, reap: TL.reap, cut: TL.cut, limp: TL.limp }, deacon: { lift: DE.lift, up: DE.up, lower: DE.lower, offer: DE.offer, cover: DE.cover, bare: DE.bare, stoop: DE.stoop } };
  const GAITS = { 29: 'walkBare', 30: 'run', 31: 'back' };                        // sent in place of an act
  const RAISED = /^(up|offer|cover)$/;
  const kindOf = (e) => (e && e.kind === 'enemy' && e.def && LISTS[e.def.faith] ? e.def.faith : null);
  const act = (e, k, o) => { e.m224v = null; e.m224 = Object.assign({ k, t: 0, dur: DUR[kindOf(e)][k] }, o || {}); return true; };
  const rest = (e, s) => { e.m224 = null; e.m224w = s || 0; };
  const mind = (e) => e.m224m || (e.m224m = { q: 0, c: 0, s: 0, b: 0, a: 0, p: 0, j: 0, w: 0, x: 0, ht: 0, hq: 0, o: 0, side: 0 });   // seconds until he may sign again, his cue lasts, he has stood looked at, he is bold, he keeps away, he has been pressed, blocked, waited, stuck; how long he keeps to a side, and which; whether he has begun; the way round
  const doing = (e) => { const f = e._m224g; if (isGuest()) return f && !f.v ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[kindOf(e)][f.k] } : null; const o = e.m224; return o && e.state === 'chase' && !(e.stun > 0) ? o : null; };
  const gait = (e) => (isGuest() ? (e._m224g && e._m224g.v) || null : e.state === 'chase' && !(e.stun > 0) && !e.m224 ? e.m224v || null : null);
  // walking with no bell in his hand: a sheet without that walk has him stand empty-handed, and never walk with a bell he has not got
  const bareWalk = () => { try { return Object.values(MOVES221.FIGS).some((F) => F.sheet.sprite === 'deacon' && F.MOVES.walkBare); } catch (e) { return false; } };
  function show(e) {
    if (!kindOf(e)) return null; const o = doing(e);
    if (o) { const u = clamp(o.t / o.dur, 0, 1); return o.k === 'up' ? { stand: 'up', walk: 'walkUp', u } : { mv: o.k, u }; }
    const v = gait(e); return v === 'walkBare' ? (bareWalk() ? { walk: v, stand: 'bare' } : { mv: 'bare', u: 0 }) : v ? { walk: v } : null;
  }
  const code = (e) => { const L = LISTS[kindOf(e)]; if (!L || e.state !== 'chase' || e.stun > 0) return 0; if (e.m224) return L.indexOf(e.m224.k) + 1; for (const n in GAITS) if (GAITS[n] === e.m224v) return +n; return 0; };
  function heard(e, n) { const L = LISTS[kindOf(e)]; if (!L) return; const v = GAITS[n] || null, k = v || L[n - 1] || null, f = e._m224g; if (!k) e._m224g = null; else if (!f || f.k !== k) e._m224g = { k, v, T0: ANIM.T }; }

  // ---------------------------------------------------------------- who is looking, and what stands where
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  const viewDir = () => (guestTurn() ? PS().dir : cam().dir);
  const off = (e) => Math.abs(normAng(Math.atan2(e.y - cam().y, e.x - cam().x) - viewDir()));   // how far off the middle of the view of the one he is after
  function sees(q, dir, e) { const dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy); return d > 0.01 && d <= TL.look && Math.abs(normAng(Math.atan2(dy, dx) - dir)) <= TL.arc && los(q.x, q.y, e.x, e.y); }
  // by either of you: not by one who is down, nor by one with a bell over his eyes
  function lookedAt(e) { const ps = PS(); return (!(ps && ps.hostDown) && !S.bell && sees(HV, HV.dir, e)) || !!(ps && !ps.down && !G2.bell && sees(ps, ps.dir, e)); }
  const stands = (q) => q.solid && !q.hidden && !q.dead && q.kind !== 'enemy' && q.kind !== 'npc' && !q.companion;
  // is something at your back? No floor there, or something standing: a tree, a stone, a wall, your partner
  function kept() {
    const c = cam(), a = viewDir() + Math.PI, ux = Math.cos(a), uy = Math.sin(a), z = ground(c.x, c.y);
    for (const s of [0.45, TL.post]) { const x = c.x + ux * s, y = c.y + uy * s; if (G.map.isBlocked(x | 0, y | 0) || Math.abs(ground(x, y) - z) > MELEE_RISE) return true; }
    const at = (x, y, r) => { const l = (x - c.x) * ux + (y - c.y) * uy; return l > 0 && l <= TL.post + r && Math.abs((x - c.x) * uy - (y - c.y) * ux) <= r + 0.25; };
    for (const q of G.ents) if (stands(q) && at(q.x, q.y, q.radius || 0.3)) return true;
    const ps = PS(); if (!ps) return false; return guestTurn() ? !ps.hostDown && at(HV.x, HV.y, 0.3) : !ps.down && at(ps.x, ps.y, 0.3);
  }
  // can one brother see the other's hands? Not through a wall, nor past a post or a trunk
  function sights(a, b) {
    if (!los(a.x, a.y, b.x, b.y)) return false; const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
    for (const q of G.ents) { if (!stands(q)) continue; const u = ((q.x - a.x) * dx + (q.y - a.y) * dy) / L2; if (u > 0 && u < 1 && Math.hypot(a.x + dx * u - q.x, a.y + dy * u - q.y) < (q.radius || 0.3)) return false; }
    return true;
  }
  const after = (e) => (PS() ? e.p19t || 'host' : 'host');
  const brothers = (e) => { const c = cam(), me = guestTurn() ? 'guest' : 'host', L = []; for (const q of G.ents) if (q !== e && kindOf(q) === 'tongueless' && !q.dead && !q.hidden && q.state === 'chase' && Math.hypot(q.x - c.x, q.y - c.y) <= TL.group && after(q) === me) L.push(q); return L; };
  const quick = () => { for (const q of G.ents) if (q.m224 && kindOf(q) === 'deacon' && !q.dead && !q.hidden && RAISED.test(q.m224.k)) return DE.quick; return 1; };

  // ---------------------------------------------------------------- how he goes
  // floor he can stand on, at his own width, and no drop
  const floor = (e, x, y) => !solidAt(x, y, e) && ground(x, y) >= ground(e.x, e.y) - 0.6;
  // a step toward a, or as near to it as there is floor for: false if there is none
  // (turned a long way aside by something, he keeps to that side of it for a moment, or he would step out and back for ever)
  function go(e, a, k, dt, wide) {
    const s = e.def.speed * k * (e.slowed ? 0.6 : 1) * dt, m = mind(e), g = m.side || 1, L = wide ? [0, 0.5 * g, -0.5 * g, 1.1 * g, -1.1 * g, 1.7 * g, -1.7 * g, 2.3 * g, -2.3 * g] : [0, 0.6 * g, -0.6 * g];
    if (wide && m.ht > 0) { m.ht -= dt; L.unshift(m.hq * 0.7, m.hq, m.hq * 1.3); }
    for (const q of L) { const x = e.x + Math.cos(a + q) * s, y = e.y + Math.sin(a + q) * s; if (floor(e, x, y)) { e.x = x; e.y = y; if (wide && !(m.ht > 0) && Math.abs(q) > 1) { m.hq = q; m.ht = 0.5; } return a + q; } }
    return null;
  }
  const facing = (e, a) => { e.m222f = a == null ? null : normAng(a); if (a != null) e.gaze = e.m222f; };
  const faces = (e) => facing(e, heading(e));                    // toward the one he is after
  function runs(e, a, dt) { const r = go(e, a, TL.run * quick(), dt, true); if (r != null) { e.m224 = null; e.m224v = 'run'; facing(e, r); } return r != null; }
  function stops(e) { faces(e); e.m224v = null; if (!e.m224 || e.m224.k !== 'stand') act(e, 'stand'); return true; }
  const waits = (e) => { faces(e); e.m224v = null; e.m224 = null; return true; };

  // ---------------------------------------------------------------- a Tongueless of the Quiet Faith
  // the blade is heard as it goes ("I can hear the sickles", js/wilds.js), and never the man: js/audio.js gives him no sound
  const limp = () => { (guestTurn() ? G2 : S).limp = TL.limp; };
  const breaks = (e) => { const m = mind(e); m.c = m.w = 0; m.a = TL.away; rest(e, 0); };
  const HANDS = {
    // three signs, one hand. When they are done, the brother behind you has his cue, if he can see them
    sign(e, o, dt, dist) {
      if (dist < TL.sure * 0.8) { mind(e).q = TL.again; rest(e, 0); return; }
      if (dist < TL.near) go(e, heading(e) + Math.PI, TL.backs, dt, false);   // (giving ground as he does it)
      if (o.t < o.dur) return; const m = mind(e); m.q = TL.again; let best = null, bd = 1e9;
      for (const q of brothers(e)) { if (q.m224l || (q.m224 && q.m224.k !== 'stand') || q.stun > 0) continue; const d = away(q) + (Math.PI - off(q)) * 2; if (d < bd && sights(e, q)) { bd = d; best = q; } }
      if (best) { mind(best).c = TL.cue; S.st.cues++; } else { S.st.lost++; once('lost', () => say(TX.lost, 'good', 2600)); }
      stops(e);
    },
    crouch(e, o, dt, dist) {
      if (off(e) <= TL.behind || (e.m224l && !o.bold)) { S.st.broke++; breaks(e); return; }
      if (kept() || dist > e.def.reach + 0.6) { rest(e, 0); return; }
      if (dist > TL.spot) go(e, heading(e), TL.creep * quick(), dt, false);   // (after you, bent low, if you move off slowly: at a walk you leave him)
      if (o.t >= o.dur) { S.st.reaps++; act(e, 'reap', { bold: o.bold }); }
    },
    // from behind only: no guard is there to turn it
    reap(e, o, dt, dist) {
      if (!o.hit && dist > TL.spot) go(e, heading(e), TL.creep * quick(), dt, false);
      if (!o.hit && o.t >= o.dur * TL.at) {
        o.hit = true; if (!(dist <= e.def.reach + TL.slack && off(e) > TL.behind && level(e) && los(e.x, e.y, cam().x, cam().y))) sfx('swing', {}); else if (unguarded(() => blow(e, 9, TL.reapDmg[0], TL.reapDmg[1], {})) === 'hit' && !G.dead) { S.st.reapHits++; limp(); say(TX.reap, 'bad', 2600); }
      }
      if (e.m224 === o && o.t >= o.dur) breaks(e);
    },
    cut(e, o, dt, dist) {
      if (!o.hit && o.t >= TL.cutAt) { o.hit = true; S.st.cuts++; if (!(dist <= e.def.reach + TL.slack && level(e))) sfx('swing', {}); else if (blow(e, 9, TL.cutDmg[0], TL.cutDmg[1], {}) === 'hit') S.st.cutHits++; }
      if (e.m224 === o && o.t >= o.dur) breaks(e);
    },
  };
  function cuts(e) { const m = mind(e); m.p = m.j = 0; faces(e); once('cut', () => say(TX.cut, 'warn', 2000)); return act(e, 'cut'); }
  // the way to go to circle whoever he is after, wide, until the angle `phi` (from where he wants to be) is nothing
  function round(e, at, phi, dist) {
    const m = mind(e); if (!m.side || (Math.abs(phi) < 2.4 && !(m.x < 0))) m.side = phi > 0 ? -1 : 1;
    const k = clamp((dist - TL.wide) / 0.7, -1.2, 1.2); return Math.atan2(m.side * Math.cos(at) - k * Math.sin(at), -m.side * Math.sin(at) - k * Math.cos(at));
  }
  function tongueless(e, dt, dist) {
    const c = cam(), m = mind(e), seen = !!e.m224l; if (dist > TL.look || !level(e) || !los(e.x, e.y, c.x, c.y)) { waits(e); facing(e, null); return false; }   // he has lost you, or is not on your floor: the game's own step finds the way (js/pathing.js)
    const L = brothers(e), wall = kept(), some = L.some((q) => q.m224l), busy = L.filter((q) => q.m224 && /^(crouch|reap)$/.test(q.m224.k)).length >= TL.many, A = off(e), at = Math.atan2(e.y - c.y, e.x - c.x);
    if (seen) once('stops', () => say(TX.stops, '', 2600));
    m.p = dist < TL.press && A < TL.behind ? m.p + dt : Math.max(0, m.p - dt);
    if (m.p >= TL.pressT && dist <= e.def.reach && level(e)) return cuts(e);
    // three or more of them open by spreading round you at once, and have had the word already; all but the one straight before you
    if (!m.o) { m.o = 1; if (L.length + 1 >= TL.spread) { m.c = TL.word; if (L.some((q) => off(q) < A)) m.b = TL.bold; } }
    // all of them in your eye: one at a time, the furthest from the middle of it, runs for it
    m.s = seen && !(m.b > 0) ? m.s + dt : 0;
    if (!wall && ((m.s >= TL.stare && L.every((q) => q.m224l && !(mind(q).b > 0) && off(q) <= A)) || m.s >= TL.long)) { for (const q of L) mind(q).s = 0; m.s = 0; m.b = TL.bold; S.st.bolds++; return true; }
    if (seen && !(m.b > 0)) {
      if (!(m.q > 0) && dist > TL.sure && !(m.a > 0) && !wall && !busy && L.some((q) => !q.m224l && !(q.stun > 0)) && !L.some((q) => mind(q).c > 0 || (q.m224 && q.m224.k === 'sign'))) { S.st.signs++; faces(e); once('sign', () => say(TX.sign, 'warn', 2600)); return act(e, 'sign'); }
      if (dist < (m.a > 0 ? TL.near + 0.4 : TL.near)) {
        const r = go(e, heading(e) + Math.PI, TL.backs, dt, false); if (r != null) { m.j = 0; e.m224 = null; e.m224v = 'back'; faces(e); return true; }
        m.j += dt; if (m.j >= TL.stuck && dist <= e.def.reach && level(e)) return cuts(e); return stops(e);
      }
      m.j = 0;
      return stops(e);
    }
    // ---- not looked at (or bold): round behind you
    const back = viewDir() + Math.PI, phi = normAng(at - back);
    if (m.a > 0 && dist < TL.wide) { if (!runs(e, at, dt)) waits(e); return true; }
    if (wall) { once('kept', () => say(TX.kept, 'good', 3200)); if (dist < TL.inner) { if (!runs(e, at, dt)) waits(e); return true; } if (dist < TL.wide + 0.6) return waits(e); if (!runs(e, at + Math.PI, dt)) waits(e); return true; }
    const taken = busy;   // two at a time, a little to either side: the next waits close by
    if (!taken && Math.abs(phi) < 0.75 && dist <= TL.place && level(e)) {
      if (!some || m.c > 0 || m.w >= TL.tired) { S.st.crouches++; faces(e); return act(e, 'crouch', { bold: m.b > 0 }); }
      m.w += dt; return waits(e);
    }
    let a;
    if (Math.abs(phi) < 0.8) { const R = taken ? TL.next : TL.spot, w = back + (taken || L.some((q) => away(q) < 1.3 && off(q) > TL.behind) ? (phi < 0 ? -0.45 : 0.45) : 0), dx = c.x + Math.cos(w) * R - e.x, dy = c.y + Math.sin(w) * R - e.y; if (Math.hypot(dx, dy) < 0.12) return waits(e); a = Math.atan2(dy, dx); } else {
      a = round(e, at, phi, dist);
    }
    const x = e.x, y = e.y, went = runs(e, a, dt) && Math.cos(Math.atan2(e.y - y, e.x - x) - a) > 0.3;
    if (m.x < 0) m.x += dt; else if (went) m.x = 0; else if ((m.x += dt) > 0.6) { m.side = -(m.side || 1); m.x = -2.5; }   // something in the way: round the other side
    if (!e.m224v) waits(e); return true;
  }

  // ---------------------------------------------------------------- the Deacon of the Unrung Bell
  const wearer = (e) => (S.bell && S.bell.e === e ? S : G2.bell && G2.bell.e === e ? G2 : null);
  const mine = () => (guestTurn() ? G2 : S);
  // he walks, and does not run; false: no way there
  const paces = (e, a, dt) => { faces(e); return go(e, a, DE.pace, dt, true) != null; };
  // toward you by the game's own mover, which js/pathing.js turns along a way it has found; something small in the way he steps round
  function comes(e, dt, dist) {
    faces(e); if (dist <= 0.95 && level(e)) return true; const s = e.def.speed * DE.pace * (e.slowed ? 0.6 : 1) * dt, a = heading(e), x = e.x, y = e.y; moveWithSlide(e, Math.cos(a) * s, Math.sin(a) * s, e);
    let way = null; try { way = PATHING.routes.get(e); } catch (err) { /* no way found */ } if (!(way && way.pts) && Math.hypot(e.x - x, e.y - y) < s * 0.3) go(e, a, DE.pace, dt, true); return true;
  }
  // the one he is holding it over is the one he puts it on (js/partner19.js would have him think again)
  const whose = () => (guestTurn() ? 'guest' : 'host');
  const turned = (e, o) => { if (!o.who || o.who === whose()) return false; act(e, 'up', { t: Math.min(DE.up, o.up + o.t), no: 0.8 }); return true; };   // (the one he held it over is down, or gone: it is not put on the other)
  const keep = (e, o) => { o.who = whose(); if (PS()) { e.p19t = o.who; e.p19r = 1; } };
  function put(e) {
    const R = mine(); R.bell = { e, t: 0 }; S.st.covers++; say(TX.on, 'bad', 4200); if (guestTurn()) both0(TX.onP); else S.beat = 0.3; act(e, 'bare');
  }
  const both0 = (t) => { try { K.say2(t, 'bad'); } catch (err) { /* no HUD */ } };
  const tell = (R, t) => { if (R === G2) tellG(t, 'good'); else say2(t, 'good'); }, say2 = (t, k) => { try { msg(t, k, 3600); } catch (err) { /* no HUD */ } };
  // it comes off: knocked off by a swing of the one who wears it, or slipped off them once he has let them go too far
  function comesOff(R) {
    const b = R.bell; if (!b) return; R.bell = null; S.st.knocked++; const ps = PS(), x = R === G2 && ps ? ps.x : cam().x, y = R === G2 && ps ? ps.y : cam().y, e = b.e, a = Math.atan2(e.y - y, e.x - x), d = Math.hypot(e.x - x, e.y - y);
    let at = [x + Math.cos(a) * Math.min(0.5, d / 2), y + Math.sin(a) * Math.min(0.5, d / 2)];
    if (d <= 1.6) for (const q of [0.32, -0.32]) { const n = d + 1.4, X = x + Math.cos(a + q) * n, Y = y + Math.sin(a + q) * n; if (!G.map.isBlocked(X | 0, Y | 0) && los(x, y, X, Y) && Math.abs(ground(X, Y) - ground(e.x, e.y)) < 0.5) { at = [X, Y]; break; } }   // away past his shoulder, where it can be seen
    lying.set(e, { x: at[0], y: at[1], t: 0 }); e.m224c = DE.gone; if (e.m224 && e.m224.k === 'bare') rest(e, 0); tell(R, TX.off);
  }
  function takesBack(R) { const b = R.bell; R.bell = null; S.st.taken++; b.e.m224c = DE.every; if (b.e.m224 && b.e.m224.k === 'bare') rest(b.e, 0.4); tell(R, TX.takes); }
  const RITE = {
    lift(e, o) { if (o.t >= o.dur) { act(e, 'up'); S.st.lifts++; calls(e); } },
    // he comes to you with it held up. It stays up for six seconds in all, whatever he does with it
    up(e, o, dt, dist) {
      if (o.t >= o.dur) { act(e, 'lower'); return; } o.no = (o.no || 0) - dt;
      if (dist <= DE.near && level(e) && !(o.no > 0) && !mine().bell) { S.st.offers++; say(TX.offer, 'warn', 2600); act(e, 'offer', { up: o.t }); return; }
      comes(e, dt, dist);
    },
    offer(e, o, dt, dist) { if (turned(e, o)) return; keep(e, o); if (o.t < o.dur) return; if (dist <= DE.over && level(e)) act(e, 'cover', { up: o.up, who: o.who }); else { S.st.spared++; once('away', () => say(TX.away, 'good', 2400)); act(e, 'up', { t: o.up + o.dur, no: 0.8 }); } },
    cover(e, o, dt, dist) { if (turned(e, o)) return; keep(e, o); if (o.t < o.dur) return; if (dist <= DE.over + 0.1 && level(e) && !mine().bell) put(e); else { S.st.spared++; act(e, 'up', { t: o.up + DE.offer + o.dur, no: 0.8 }); } },
    lower(e, o) { if (o.t >= o.dur) { e.m224c = DE.every; rest(e, 0); } },
    bare(e, o) { if (!wearer(e)) { rest(e, 0); return; } faces(e); },
    stoop(e, o) { if (o.t >= o.dur * 0.66) lying.delete(e); if (o.t >= o.dur) rest(e, 0.2); },   // (it is in his hand from there on: js/figs224.js)
  };
  // the first time, the brothers who guard the gift come out of the willows (js/wilds.js had this until Phase 224, and these are its words)
  function calls(e) {
    let n = 0; if (!e._m224call) { e._m224call = true; for (const q of G.ents) if (q.giftGuard && q !== e && !q.dead && !q.hidden) { if (q.state !== 'chase') n++; q.state = 'chase'; q.alertT = 10; } }
    if (n) say(TX.first, 'bad', 4500); else once('up', () => say(TX.up, 'bad', 3000));
  }
  function deacon(e, dt, dist) {
    const L = lying.get(e); e.m224v = null; if (wearer(e)) return act(e, 'bare');
    if (L) {   // his bell is on the ground: he goes to it, and stoops
      const d = Math.hypot(L.x - e.x, L.y - e.y); L.t += dt; if (d <= 0.9 || L.t > DE.lost) { facing(e, d > 0.05 ? Math.atan2(L.y - e.y, L.x - e.x) : null); return act(e, 'stoop'); }
      const a = Math.atan2(L.y - e.y, L.x - e.x); paces(e, a, dt); facing(e, a); e.m224v = 'walkBare'; return true;
    }
    if (e.m224c == null) e.m224c = DE.first; if (!level(e) || !los(e.x, e.y, cam().x, cam().y)) { waits(e); facing(e, null); return false; }
    if (e.m224c <= 0 && dist < DE.reach) { faces(e); say(TX.lift, 'warn', 2400); return act(e, 'lift'); }
    return comes(e, dt, dist);
  }

  // ---------------------------------------------------------------- his step
  const KINDS = { tongueless: [tongueless, HANDS], deacon: [deacon, RITE] };
  const ALWAYS = ['q', 'c', 'b', 'a'];
  function step(e, dt, dist, see) {
    const KD = KINDS[kindOf(e)]; if (!KD) return false; const m = mind(e); if (e.m224c > 0) e.m224c -= dt; for (const k of ALWAYS) if (m[k] > 0) m[k] -= dt;
    // (his cooldown is not used: it stands at 1, and only dips while a blow is on its way, so that js/sync19.js sees one fall)
    const o = e.m224; e.cool = o && !o.hit && (o.k === 'reap' || o.k === 'cut') ? 0.6 : o && o.hit ? 1 : Math.min(1, (e.cool || 0) + dt * 2);
    if (o && KD[1][o.k]) { o.t += dt; if (o.k !== 'stoop') faces(e); KD[1][o.k](e, o, dt, dist, see); if (o.hit) e.cool = 1; return true; }
    if (o) o.t += dt;
    if (e.m224w > 0) { e.m224w -= dt; return true; }
    return !!KD[0](e, dt, dist, see);
  }
  // before his step: hurt, staggered, netted, or no longer fighting, he loses what he was doing
  function before(e) {
    const c = cam(); HV.x = c.x; HV.y = c.y; HV.dir = c.dir; if (e._m224s) { e._m224s = false; if (e.s200 === 'wind') e.s200 = null; }
    const f = e.hpMax > 0 ? e.hp / e.hpMax : 1, lost = e._m224h != null && f < e._m224h - 1e-4; e._m224h = f;
    if (kindOf(e) === 'tongueless') {
      e.m224l = e.state === 'chase' && lookedAt(e); const o = e.m224;
      if (o && lost && /^(sign|crouch)$/.test(o.k)) { mind(e).q = TL.again; breaks(e); }
    }
    if ((e.m224 || e.m224v) && (e.stun > 0 || e.state !== 'chase' || e._p12netEnt)) { mind(e).c = 0; mind(e).q = Math.max(mind(e).q, 1); if (kindOf(e) === 'deacon' && e.m224 && /^(lift|up|offer|cover|lower)$/.test(e.m224.k)) e.m224c = DE.every; e.m224 = null; e.m224v = null; e.m224w = 0; }
  }

  // ---------------------------------------------------------------- what it does to you
  const limping = () => (isGuest() ? !!(far && far.l) : S.limp > 0);
  const pace = (guest) => ((guest ? G2.limp > 0 : limping()) ? TL.slow : 1);   // (js/sync19.js moves the guest, on both pages)
  const belled = () => (isGuest() ? !!(far && far.b) : !!S.bell);
  // the shadow of whoever crouches at your back, on your own page only: [{ x, y, a, u, reap }]
  function shadows() {
    const L = [], c = cam(), g = isGuest(); if (g && !(far && far.s)) return L;
    for (const e of G.ents) { if (kindOf(e) !== 'tongueless' || e.dead || e.hidden) continue; const o = doing(e); if (!o || !/^(crouch|reap)$/.test(o.k) || (!g && after(e) === 'guest')) continue; const d = Math.hypot(e.x - c.x, e.y - c.y); if (d <= TL.shadow && d > 0.05 && Math.abs(normAng(Math.atan2(e.y - c.y, e.x - c.x) - c.dir)) > 1.2) L.push({ x: e.x, y: e.y, a: Math.atan2(c.y - e.y, c.x - e.x), u: clamp(o.t / o.dur, 0, 1), reap: o.k === 'reap' }); }
    return L;
  }
  // is there a silence here? Within six of a bell that is up, or under one. guest: the partner's own head is asked about, and not yours
  function hushed(x, y, guest) {
    if (guest ? G2.bell : belled()) return true;
    for (const e of G.ents) { if (kindOf(e) !== 'deacon' || e.dead || e.hidden) continue; const o = doing(e); if (o && RAISED.test(o.k) && Math.hypot(e.x - x, e.y - y) <= DE.reach && (Math.hypot(e.x - x, e.y - y) < 0.1 || los(e.x, e.y, x, y))) return true; }
    return false;
  }
  // the world's own sound, faded out and brought back by the gain js/audio.js keeps for it (a Quiet's dips use the same one, so it is looked at again)
  // (where its own ramp has got to is reckoned, not read back: Firefox gives a gain's value as it was last set)
  let quiet = false, again = 0; const ramp = { a: 1, b: 1, t0: 0, t1: 0 };
  const now = (t) => (t >= ramp.t1 ? ramp.b : ramp.a + (ramp.b - ramp.a) * clamp((t - ramp.t0) / (ramp.t1 - ramp.t0), 0, 1));
  function silence(on) {
    if (on === quiet && !on) return; const c = Audio_.ctx, h = Audio_.hushNode; if (!c || !h) { quiet = false; return; }
    const t = c.currentTime, g = h.gain; if (on && quiet) { if (t < again) return; again = t + 0.5; g.cancelScheduledValues(t); g.setValueAtTime(0, t); return; }
    const from = now(t); ramp.a = from; ramp.b = on ? 0 : 1; ramp.t0 = t; ramp.t1 = t + (on ? DE.fade : 0.05); g.cancelScheduledValues(t); g.setValueAtTime(from, t); g.linearRampToValueAtTime(ramp.b, ramp.t1); again = ramp.t1 + 0.2; quiet = on;
  }
  // "he could hear his own heart, by bone, not by ear" (Book Two, Part Two, l.1153): two low beats, past the silence
  function heart() {
    const c = Audio_.ctx; if (!c || Audio_.muted) return;
    for (const [at, v] of [[0, 0.32], [0.27, 0.2]]) { const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(58, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.14); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.25); }
  }
  const fallen = () => (isGuest() ? (far ? far.g : []) : [...lying.values()]);
  // the scene that ends it (js/wilds.js): no bell on anyone, none on the ground, none up
  function still() { S.bell = G2.bell = null; lying.clear(); silence(false); try { for (const e of G.ents) if (kindOf(e)) { e.m224 = null; e.m224v = null; e.m224w = 0; } } catch (err) { /* no world */ } }
  function reset() {
    still(); S.limp = G2.limp = 0; S.told = {}; far = null;
    try { for (const e of G.ents) if (kindOf(e)) { e.m224m = e.m224c = e._m224g = e.m222f = null; e._m224call = false; } } catch (err) { /* no world */ }
  }
  const gone = (e) => !e || e.dead || e.hidden || e.state === 'passive' || G.ents.indexOf(e) < 0;
  function tick(dt) {
    const ps = PS();
    if (!isGuest()) {
      far = null; for (const R of [S, G2]) if (R.limp > 0) R.limp -= dt;
      for (const e of lying.keys()) if (gone(e)) lying.delete(e);
      if (G.dead || (ps && ps.hostDown)) { S.limp = 0; S.bell = null; } if (!ps || ps.down) { G2.limp = 0; G2.bell = null; }
      for (const R of [S, G2]) {
        const b = R.bell; if (!b) continue; if (gone(b.e)) { R.bell = null; continue; }
        b.t += dt; const g = R === G2, p = g ? ps.pp : G.player; p.voice = Math.max(0, p.voice - DE.drain * dt);
        if (b.t >= DE.bare) { if (Math.hypot((g ? ps.x : cam().x) - b.e.x, (g ? ps.y : cam().y) - b.e.y) <= 1.6 && !(b.e.stun > 0)) takesBack(R); else comesOff(R); }
      }
    }
    const h = hushed(cam().x, cam().y); silence(h); if (h) G.mutedT = Math.max(G.mutedT || 0, 0.25);
    if (belled()) { if ((S.beat -= dt) <= 0) { S.beat = 1.15; heart(); } }
  }
  // not in play: the sound is given back (a card, a menu, the title); and nobody wears a bell on the title or dead
  function aside() { silence(false); if (G.state === 'title' || G.state === 'dead' || G.dead) { S.bell = G2.bell = null; S.limp = G2.limp = 0; lying.clear(); } }

  const inStrike = () => { try { return !!STRIKE200.st.inStrike; } catch (e) { return false; } };
  // ---------------------------------------------------------------- drawn over the view, before the hands: the shadow. And the bell on the ground
  const hid = (q, by) => { try { return q.x >= 0 && q.x < VW && q.y >= 0 && q.y < VIEW_H && Engine.depthAt(q.x, q.y) < q.depth - by; } catch (err) { return false; } };
  // half as wide as the shadow is, `l` of the way from his feet (0) to the point of his hood (1): the skirt, the shoulders, the neck, the hood
  const WIDE = [[0, 0.26], [0.45, 0.2], [0.62, 0.23], [0.68, 0.27], [0.72, 0.25], [0.755, 0.17], [0.78, 0.125], [0.81, 0.15], [0.86, 0.18], [0.91, 0.16], [0.96, 0.09], [1, 0.015]];
  const wide = (l) => { for (let i = 1; i < WIDE.length; i++) if (l <= WIDE[i][0]) { const [a, p] = WIDE[i - 1], [b, q] = WIDE[i]; return p + (q - p) * (l - a) / (b - a); } return 0; };
  // long, and stretched away from him past your feet (his feet are behind you, and the floor is not seen nearer than a pace and a half)
  function drawShadow(ctx, s) {
    const ca = Math.cos(s.a), sa = Math.sin(s.a), k = s.reap ? 1 : s.u * (2 - s.u), long = 3.6 + 0.9 * k, z0 = ground(s.x, s.y);
    const P = (l, w) => { const x = s.x + ca * l - sa * w, y = s.y + sa * l + ca * w; return toView(x, y, (G.map.lvls || G.map.smooth ? ground(x, y) : z0) + 0.012); };
    const quad = (a, b, c, d) => { if (!a || !b || !c || !d || hid({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, depth: (a.depth + c.depth) / 2 }, 0.45)) return; const way = (c.x - a.x) * (d.y - b.y) - (c.y - a.y) * (d.x - b.x) < 0; ctx.moveTo(a.x, a.y); for (const q of way ? [d, c, b] : [b, c, d]) ctx.lineTo(q.x, q.y); ctx.closePath(); };   // (all wound one way, or two that overlap would leave a hole)
    // the arm, up and out from the shoulder, and the hook in its hand; reaping, it comes down and across
    const v = s.reap ? clamp(s.u / TL.at, 0, 1) : 0, b = (1.05 - 0.35 * k) * (1 - v) - 0.5 * v, hx = long * 0.68, hw = 0.2, L = 0.72, wx = hx + Math.cos(b) * L, ww = hw + Math.sin(b) * L, bow = [];
    for (let i = 0; i <= 14; i++) { const q = b + 0.5 - i / 14 * 3.6, R = 0.3; bow.push([wx + Math.cos(b) * 0.3 + Math.cos(q) * R, ww + Math.sin(b) * 0.3 + Math.sin(q) * R, 0.075 * Math.sin(Math.PI * Math.min(1, 0.18 + i / 14 * 0.82)) + 0.008]); }
    for (const [grow, al] of [[0.05, 0.16], [0, 0.4]]) {
      ctx.fillStyle = 'rgba(7,6,11,' + (al * (0.45 + 0.55 * k)).toFixed(3) + ')'; ctx.beginPath(); let p = null;
      for (let i = 0; i <= 34; i++) { const l = i / 34, w = wide(l) + grow, q = [P(l * long, -w), P(l * long, 0), P(l * long, w)]; if (p) { quad(p[0], p[1], q[1], q[0]); quad(p[1], p[2], q[2], q[1]); } p = q; }
      const bar = (ax, aw, bx, bw, t0, t1) => { const d = Math.hypot(bx - ax, bw - aw) || 1, nx = -(bw - aw) / d, nw = (bx - ax) / d; let o = null; for (let i = 0; i <= 5; i++) { const u = i / 5, x = ax + (bx - ax) * u, w = aw + (bw - aw) * u, t = t0 + (t1 - t0) * u + grow, q = [P(x + nx * t, w + nw * t), P(x - nx * t, w - nw * t)]; if (o) quad(o[0], o[1], q[1], q[0]); o = q; } };
      bar(hx, hw - 0.06, wx, ww, 0.085, 0.045); bar(wx, ww, wx + Math.cos(b) * 0.12, ww + Math.sin(b) * 0.12, 0.035, 0.03);
      let o = null; for (let i = 0; i < bow.length; i++) { const [x, w, t] = bow[i], cx = wx + Math.cos(b) * 0.3, cw = ww + Math.sin(b) * 0.3, d = Math.hypot(x - cx, w - cw) || 1, T = t + grow, q = [P(x + (x - cx) / d * T, w + (w - cw) / d * T), P(x - (x - cx) / d * T, w - (w - cw) / d * T)]; if (o) quad(o[0], o[1], q[1], q[0]); o = q; }
      ctx.fill('nonzero');
    }
  }
  // the bell on the ground is a thing in the world, so that the place's own light falls on it (a sprite made once, by sums). Each page
  // makes its own from the list
  const beds = new Map();
  function bellSprite() {
    if (Engine.sprites.p224_bell || typeof document === 'undefined') return; const W = 44, H = 30, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.translate(20, 17); x.rotate(-1.35); const h = 30, g = x.createLinearGradient(-h * 0.42, 0, h * 0.42, 0); g.addColorStop(0, '#24160f'); g.addColorStop(0.45, '#6a4636'); g.addColorStop(0.62, '#8c6350'); g.addColorStop(1, '#301d15'); x.fillStyle = g;
    x.beginPath(); x.moveTo(-h * 0.4, h * 0.42); x.quadraticCurveTo(-h * 0.25, h * 0.2, -h * 0.24, -h * 0.12); x.quadraticCurveTo(-h * 0.2, -h * 0.38, 0, -h * 0.4); x.quadraticCurveTo(h * 0.2, -h * 0.38, h * 0.24, -h * 0.12); x.quadraticCurveTo(h * 0.25, h * 0.2, h * 0.4, h * 0.42); x.closePath(); x.fill();
    x.fillStyle = '#0d0805'; x.beginPath(); x.ellipse(0, h * 0.42, h * 0.38, h * 0.1, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#4a3224'; x.fillRect(-1.2, -h * 0.66, 2.4, h * 0.28);
    const d = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer.slice(0)); for (let q = 0; q < d.length; q++) d[q] = (d[q] >>> 24) > 110 ? (d[q] | 0xff000000) >>> 0 : 0;
    let low = H - 1; while (low > 0 && !d.subarray(low * W, (low + 1) * W).some((v) => v)) low--; Engine.addSprite('p224_bell', { w: W, h: low + 1, hs: 0.3, cx: 0.5, dy: 0, data: d.slice(0, (low + 1) * W) });
  }
  function bed(L) {
    if (!L.length && !beds.size) return; bellSprite(); const now = new Set();
    for (const q of L) { const key = Math.round(q.x * 8) + ',' + Math.round(q.y * 8); now.add(key); const e = beds.get(key); if (e && G.ents.indexOf(e) >= 0) continue; const n = { kind: 'deco', sprite: 'p224_bell', x: q.x, y: q.y, scale: 1, solid: false, radius: 0.05, transient: true, _decor: true, _fx19: true, nopick: true }; G.ents.push(n); beds.set(key, n); }
    for (const [key, e] of beds) if (!now.has(key)) { const k = G.ents.indexOf(e); if (k >= 0) G.ents.splice(k, 1); beds.delete(key); }
  }
  const over = (fn) => { const ctx = Engine.ctx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); try { fn(ctx); } finally { ctx.restore(); } };
  const shown = () => typeof Engine !== 'undefined' && Engine.ctx && G.map && G.state !== 'title' && !G.dead;
  function draw() { if (!shown()) return; bed(fallen()); if (belled()) return; const s = shadows(); if (s.length) over((ctx) => { for (const q of s) drawShadow(ctx, q); }); }
  // ---- over the hands: the inside of the bell. Dark bronze, and a rim of light at the bottom edge
  let since = 0;
  function drawInside() {
    if (!shown() || !belled()) { since = 0; return; } if (!since) since = ANIM.T; const u = GFX.reduceMotion ? 1 : clamp((ANIM.T - since) / 0.22, 0, 1), H = VIEW_H, W = VW;
    over((ctx) => {
      ctx.translate(0, -H * 1.05 * (1 - u * u)); const lip = H - 9, low = (x) => lip - 11 * Math.pow((x - W / 2) / (W / 2), 2);
      const path = (d) => { ctx.beginPath(); ctx.moveTo(-4, -H * 1.1); ctx.lineTo(W + 4, -H * 1.1); ctx.lineTo(W + 4, low(W) + d); for (let x = W; x >= 0; x -= 16) ctx.lineTo(x, low(x) + d); ctx.lineTo(-4, low(0) + d); ctx.closePath(); };
      path(0); const g = ctx.createRadialGradient(W / 2, H * 0.62, 6, W / 2, H * 0.45, W * 0.62); g.addColorStop(0, '#0a0705'); g.addColorStop(0.55, '#150e08'); g.addColorStop(0.85, '#22170c'); g.addColorStop(1, '#0c0805'); ctx.fillStyle = g; ctx.fill();
      ctx.save(); path(0); ctx.clip();
      for (const [y, al] of [[0.2, 0.1], [0.46, 0.13], [0.72, 0.18]]) { ctx.strokeStyle = 'rgba(150,108,58,' + al + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = -4; x <= W + 4; x += 12) { const q = H * y - 7 * Math.pow((x - W / 2) / (W / 2), 2); if (x < 0) ctx.moveTo(x, q); else ctx.lineTo(x, q); } ctx.stroke(); }   // the rings the turner left in it
      const b = ctx.createLinearGradient(0, lip - 40, 0, lip); b.addColorStop(0, 'rgba(190,150,90,0)'); b.addColorStop(1, 'rgba(206,164,100,.34)'); ctx.fillStyle = b; ctx.fillRect(-4, lip - 40, W + 8, 44); ctx.restore();
      ctx.lineCap = 'butt'; for (const [w, col, d] of [[3.2, '#3a2814', -1.4], [0.9, '#e9d9ae', 0.4]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = -4; x <= W + 4; x += 12) { if (x < 0) ctx.moveTo(x, low(x) + d); else ctx.lineTo(x, low(x) + d); } ctx.stroke(); }
    });
  }

  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) {
      const mine = !e.dead && kindOf(e); if (mine) { try { before(e); } catch (err) { warnOnce('before', err); } }
      const r = _eu.apply(this, arguments);
      // a crouch, and a cut being drawn back, are a wind-up to whatever asks between his steps: a blow that lands on him breaks it (js/strike200.js), and the guest is told (js/sync19.js)
      if (mine && !e.dead && e.m224 && (e.m224.k === 'crouch' || (e.m224.k === 'cut' && !e.m224.hit)) && !e.s200) { e.s200 = 'wind'; e._m224s = true; }
      return r;
    };
    const _pm = playerMove; playerMove = function (o, dx, dy) { return o === Engine.cam && !guestTurn() && !isGuest() && S.limp > 0 ? _pm.call(this, o, dx * TL.slow, dy * TL.slow) : _pm.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (G.state !== 'play') aside(); else if (dt > 0 && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } const r = _dh.apply(this, arguments); try { drawInside(); } catch (e) { warnOnce('inside', e); } return r; };
    const _at = attack; attack = function () { try { if (S.bell && !isGuest() && S.bell.t >= DE.keep && !G.dead && G.state === 'play' && (inStrike() || !(G.attack.t > 0 || G.song.t > 0))) comesOff(S); } catch (e) { warnOnce('swing', e); } return _at.apply(this, arguments); };
    const _cs = castSong; castSong = function () { if (G.state === 'play' && !G.dead && hushed(cam().x, cam().y)) { say(TX.sing, 'bad', 1800); return undefined; } return _cs.apply(this, arguments); };
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
    const _af = animFrame; animFrame = function () { try { if (isGuest() && typeof MOVES221 !== 'undefined' && MOVES221) for (const e of G.ents) if (e._p19wind && kindOf(e) && Object.values(MOVES221.FIGS).some((F) => F.sheet && F.sheet.sprite === e.sprite)) e._p19wind = false; } catch (e) { warnOnce('figure', e); } return _af.apply(this, arguments); };   // (a guest: he has a moving figure, and the old flat wind-up frame must not take its place, js/sync19.js)
    try {
      const sy = SY(), c = (v) => Math.round(v * 50) / 50;
      if (sy && sy.extend) sy.extend('s224', {
        host: () => {
          const s = G.ents.some((e) => e.m224 && kindOf(e) === 'tongueless' && !e.dead && !e.hidden && /^(crouch|reap)$/.test(e.m224.k) && after(e) === 'guest'), g = []; for (const L of lying.values()) if (g.length < 8) g.push(c(L.x), c(L.y));
          return G2.bell || G2.limp > 0 || s || g.length ? [G2.bell ? 1 : 0, G2.limp > 0 ? 1 : 0, s ? 1 : 0].concat(g) : 0;
        },
        guest: (v) => { if (!Array.isArray(v) || v.length < 3 || v.length > 11 || !v.every((q) => typeof q === 'number' && Number.isFinite(q))) { far = null; return; } const g = []; for (let i = 3; i + 1 < v.length; i += 2) g.push({ x: v[i], y: v[i + 1] }); if (v[0] === 1 && !(far && far.b)) S.beat = 0.3; far = { b: v[0] === 1, l: v[1] === 1, s: v[2] === 1, g }; },
      });
      // the guest's swing, come to the host: it knocks off the bell the guest wears, and goes on
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _in = PARTNER19.input; PARTNER19.input = function (cmd) { try { const ps = PS(); if (G2.bell && cmd && cmd.t === 'attack' && G2.bell.t >= DE.keep && ps && !ps.down && !(ps.atkT > 0 || ps.songT > 0)) comesOff(G2); } catch (e) { warnOnce('input', e); } return _in.apply(this, arguments); }; }
    } catch (e) { warnOnce('co-op', e); }
  }
  const api = { step, open: (e) => !!e.m224 && e.m224.k === 'stoop',   // (Phase 230) the Deacon, stooping for the bell you have put off your head (js/blow230.js asks)
    show, code, heard, hushed, still, fallen, belled, limping, pace, shadows, lookedAt, kept, reset, S, G2, B, TX, LISTS, DUR, kindOf };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.QUIET224 = QUIET224;
