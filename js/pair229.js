// ============================================================
//  pair229 — Phase 229 (30 Dec 2026): what Kaelen and Lyra do beside you, and in a fight.
//
//  The owner, 30 Dec: "keep to the lore Bible". He breaks; she listens. "He did not fight like a soldier. He fought like a man breaking up
//  a wall" (Book One, l.1602); "she was not a fighter and knew it" (l.4499), and she harms nobody here. (In the plaza she does, twice, and is
//  sick after it: l.4481, 4497. That is the story's, and hers; it is not a way of fighting.) Lines are of the manuscript of 30 Dec 2026, the last edit.
//
//    Kaelen's blow   one in a fixed order: into it and through ("into the nearest hound's flank and through it", l.1602); down from above
//                    ("a pale blue fist came down through the middle of it", l.1618); a backhand for the next [PROPOSED]. On anything large, the
//                    knee first ("went under it and hit the thing in the knee-joint", l.3290). As often and as hard as before (js/party.js)
//    drinks it       [PROPOSED: as often as it comes, and the column on the beam does not move] a machine, or a Legionnaire's bell, that has one blow left in it: the hand laid flat, and the sound goes into the arm (l.1891,
//                    3304). It is what he does when he "could not get at the knee", and he knows what it costs (l.3300)
//    looks at it     after the last of them, the arm hanging bright, he looks down at it (l.1654). After hounds and their kind it is dark first, "with no more
//                    light in it than a bottle, like something that has fed and lain down" (l.1630)
//    Dissonant Blade he runs to it over the ground, "at a dead run" (l.6388), and does not simply arrive. He goes round you, and round nobody and
//                    nothing else: a wall or a post stops him. Never into water nor off a drop. A run that ends in no blow costs him little
//    between         one step across, when something comes at you, or at Lyra ("the way he stood between the Cantor and the rest of the world", l.1685)
//    the arm locks   a hand-press struck at him: one knee, and the arm "would not answer him at all" (l.4465). 3 s, once a fight, and never his
//                    death. It lasts as long as the press rings: he "could not have got up for a kingdom until it stopped" (l.5434)
//    hurt, hum       he folds half a beat late (l.4451); below a third of his health he hums (l.1257)
//    Lyra            hums as she goes; gives ground with her face to it (l.4499); whistles, and points at the one it stopped (l.4501, 4507); sings, and it
//                    costs her (l.3592); comes close for the tending breath (l.987, 1149); goes flat when something heavy is drawn back behind her
//                    (l.4491) [PROPOSED: the picture only, she avoids nothing by it]
//    down            seen for a second and a half before they are gone (l.4467, 3816). The rules are done with them at once, as before: what is seen
//                    is a figure left behind, that no save keeps
//    at rest         told to wait, and nothing near, he sits and measures the tideline with his string (l.5974, 6462). He sharpens nothing: he owns no blade
//
//  How it runs: js/party.js partyTick asks tick(e, foe, dt, o) before its own walking. It answers null (as ever), or { x, y, sp } (goes there),
//  or { } (stays where he is), with `face`. What each is doing is kept beside the figure here, never on it and never saved; the pictures are
//  asked for by name (js/people229.js). No random number of its own: the harm is rolled as it lands, by the roll it always had.
//  Co-op: the host's; the guest is sent who, where, which move and how far through ('s229a'). [PROPOSED] every number in B.
//
//  PAIR229.tick · frame(dt) · blade(e) · struck(e, o) · spared(e) · fell(e) · off(e) · unspent() · tend(e, d) · called(e, k, aim) · ring(w, wearer) · ringAfter() · ringOff()
// ============================================================
'use strict';

const PAIR229 = (() => {
  if (typeof partyTick !== 'function') return null;
  const B = {
    every: 1.3, reach: 1.0, over: 0.5, pace: 2.4, arm: 0.7,       // his blow: how often, how near he goes, how far off it still lands, his walk (all but `over` js/party.js's own); and the last step in, to where his arm reaches it
    BLOW: { through: [0.68, 0.357], above: [0.70, 0.4375], back: [0.66, 0.357], knee: [0.80, 0.4375], drink: [1.5, 0.6] },   // seconds, and the part of it at which it lands: where the picture has it land (js/figs229a.js MARKS); what he drinks is gone a moment after his hand is on it
    large: 1.2, last: 8, hold: 0.3,                               // what is large; health that is one blow (and half his level); from where in it the thing is held
    look: 1.6, calm: 0.5, fed: 1.2, breaks: 6.5,                  // looks at the arm; so long after the last of them; or so long, dark, when it was hounds; not if you are further off than this
    RUN: { far: 7, time: 0.5, slow: 5, fast: 12, stop: 0.78, most: 0.9, step: 0.12, near: 0.63, drop: 0.5, hit: [0.7, 0.3125], lands: 1.6, back: 5, wide: 3, reel: 1.5 },
    BET: { from: 7, near: 2.2, out: 1.45, side: 0.5, far: 3.6, dur: 0.5, most: 1.0, sp: 4.6, again: 8 },   // (out in front of you, a little to one side, and not over your sight)
    lock: 3, fight: 10, hurt: 0.5, beat: 0.1, low: 0.35,
    sits: 6, string: [19, 5],
    whistle: [0.8, 1.1], sing: [2.6, 1.4], breathe: 1.6, close: 1.15, waits: 1.4, drop: 0.9, behind: 1.9, dropAgain: 10,
    down: 0.9, gone: 1.5,
    RING: { comes: 1.2, from: 7.5, arrives: 0.4, stop: 0.8, side: [0.45, 0.95], yard: 0.95,
      first: 3.7, short: 2.7, hand: [0.44, 0.16], out: 0.6, pulls: 0.45, cheek: 0.6, turns: 0.35, behind: 1, far: 1.35 },   // stopped by the Aegis: he starts sooner; how short of it he is held; where it stands, off his left arm; how long it is in coming; when he pulls; when the thing's hand comes up; how long it looks from one to the other; how far behind him its blow falls
  };
  const TX = {
    noWay: 'Kaelen looks for a way to it. There is none.',
    short: 'Kaelen pulls up short.',
    nobody: 'It is down before Kaelen gets there. He pulls up.',
    lock: 'The hand-press is struck, and Kaelen\'s arm locks from the fingers to the collarbone. He goes down on one knee.',
    locked: 'Kaelen\'s arm will not answer him.',
  };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('pair229: ' + k, e); } catch (_) { /* no console */ } } };
  const st = { blows: 0, air: 0, drinks: 0, looks: 0, runs: 0, landed: 0, stopped: 0, steps: 0, locks: 0, drops: 0, downs: 0 };
  const hyp = Math.hypot, clampN = (v, a, b) => (v < a ? a : v > b ? b : v), PE = () => (typeof PEOPLE229 !== 'undefined' && PEOPLE229) || null;
  const pic = (k, ...a) => { const p = PE(); if (p && p[k]) try { return p[k](...a); } catch (e) { warnOnce(k, e); } return null; };
  const act = (e, mv, o) => pic('act', e, mv, o), stop = (e, mv) => pic('stop', e, mv), now = (e) => pic('now', e);
  const PS = () => { try { const k = OFFICE221.kit.PS(); return k && !k.paused && !k.down && k.map === G.mapId ? k : null; } catch (e) { return null; } };
  const say = (t, c, ms) => { try { msg(t, c || '', ms || 2500); } catch (e) { /* no HUD */ } };
  const sfx = (k, ...a) => { try { Audio_.sfx[k](...a); } catch (e) { /* silent */ } };
  const foeOk = (o) => !!o && o.kind === 'enemy' && !o.dead && !o.hidden && G.ents.indexOf(o) >= 0;
  const gnd = (x, y) => (G.map.lvls || G.map.smooth ? G.map.groundAt(x, y) : 0);
  const level = (a, b) => Math.abs(gnd(a.x, a.y) - gnd(b.x, b.y)) <= MELEE_RISE;

  // what each is doing: never on the figure, never saved
  const ST = new WeakMap(), of = (e) => { let s = ST.get(e); if (!s) ST.set(e, s = { n: 0, blow: null, run: null, look: 0, fought: false, fed: false, calm: 0, bet: null, betT: 0, lock: 0, locked: false, quiet: 0, hp: null, hurt: 0, wait: 0, str: 0, tend: -9, tendT: 0, round: 0, slow: 0, px: null, py: 0, pt: -9, hold: 0, dropT: 0, t: 0, faced: false }); return s; };
  const low = () => { const P = G.party; return !!P && P.hp < partyMax(P.id) * B.low; };
  const large = (o) => { const d = o.def; return !d.cacophony && !!(d.machine || (o.scale || d.scale || 1) >= B.large); };
  const bell = (o) => !!(o.def.machine || (o.def.core && !o.def.nobell));
  const lvl = () => Math.floor(((G.player && G.player.level) || 1) / 2);

  // ---------------------------------------------------------------- his blow
  const ORDER = ['through', 'above', 'back'], BIG = ['knee', 'through', 'back'];
  const pick = (s, o) => (bell(o) && o.hp <= B.last + lvl() ? 'drink' : (large(o) ? BIG : ORDER)[s.n % 3]);
  function lands(e, s) {
    const b = s.blow, at = (o) => foeOk(o) && hyp(o.x - e.x, o.y - e.y) <= B.reach + B.over && level(e, o); let o = b.foe;
    b.hit = true; e.atkT = B.every;
    if (!at(o)) { o = null; let bd = 1e9; for (const q of G.ents) if (at(q) && q.state === 'chase') { const d = hyp(q.x - e.x, q.y - e.y); if (d < bd) { bd = d; o = q; } } }   // (it fell, or got away: the next one has it)
    if (!o) { st.air++; e.atkT = B.every * 0.5; sfx('swing', {}); return; }
    s.fought = true; s.fed = !!o.def.cacophony; st.blows++; let n = rndi(5, 11) + lvl(); if (b.mv === 'drink') { n = Math.max(n, Math.ceil(o.hp)); st.drinks++; pic('light', e, 0.65, null, 5); }
    partyHit(o, n, false); partyNoise(0.8);
  }
  // his way to it: straight, as ever; and round you, once he has walked up against you (he used to stand there pushing)
  function goes(e, s, foe, dt, x) {
    s.slow = s.px != null && s.t - s.pt < 0.1 && hyp(e.x - s.px, e.y - s.py) < B.pace * dt * 0.3 ? s.slow + dt : 0; s.px = e.x; s.py = e.y; s.pt = s.t;
    if (s.round > 0) s.round -= dt; else if (s.slow > 0.15) { s.round = 0.6; s.slow = e.stuckT = 0; }
    const n = s.round > 0 ? strideTo(e, foe, around(e, foe, true), e.x, e.y, foe.x, foe.y, 0.12) : null, k = n ? 4 : 0; return Object.assign({ sp: B.pace, x: n ? e.x + (n[0] - e.x) * k : foe.x, y: n ? e.y + (n[1] - e.y) * k : foe.y }, x);
  }
  function blows(e, s, foe, d, dt) {
    if (e.atkT == null) e.atkT = 0;
    if (!s.blow) {
      const W = B.BLOW[pick(s, foe)], lead = W[0] * W[1]; if (d > B.reach + B.pace * lead * 0.8) return goes(e, s, foe, dt);
      if (d <= B.reach) e.atkT -= dt; if (e.atkT > lead || !level(e, foe)) return d > B.reach ? goes(e, s, foe, dt) : { };
      const mv = pick(s, foe); s.n++; s.blow = { mv, t: 0, dur: B.BLOW[mv][0], at: B.BLOW[mv][0] * B.BLOW[mv][1], foe, hit: false }; act(e, mv, { dur: s.blow.dur });
    }
    return swings(e, s, dt, foe);
  }
  function swings(e, s, dt, foe) {   // (the time to his next blow runs only with somebody in his reach, as it always did)
    const b = s.blow, o = b.foe; b.t += dt; if (b.hit && foe && hyp(foe.x - e.x, foe.y - e.y) <= B.reach) e.atkT -= dt;
    const ok = foeOk(o), d = ok ? hyp(o.x - e.x, o.y - e.y) : 0, face = ok ? Math.atan2(o.y - e.y, o.x - e.x) : null;
    if (!b.hit && b.mv === 'drink' && ok && b.t >= b.dur * B.hold && d <= B.reach + B.over) o.stun = Math.max(o.stun || 0, 0.12);   // (his hand is on it, and it is held)
    if (!b.hit && b.t >= b.at) lands(e, s);
    if (b.t >= b.dur || (b.hit && ok && d > B.reach + 0.3 && b.t >= b.at + 0.15)) { s.blow = null; if (b.t < b.dur) stop(e, b.mv); }
    return !b.hit && ok && d > B.arm + 0.12 * Math.max(0, (o.scale || 1) - 1) ? goes(e, s, o, dt, { face }) : { face };
  }

  // ---------------------------------------------------------------- Dissonant Blade: the ground he runs over
  // may he go from (x0, y0) to (x, y)? 0 yes, 1 somebody is in the way, 2 something is
  function bars(e, foe, near, x0, y0, x, y) {
    const m = G.map, R = B.RUN, r = 0.24; if (x < 0.5 || y < 0.5 || x > m.w - 0.5 || y > m.h - 0.5) return 2;
    if (m.isBlocked((x - r) | 0, (y - r) | 0) || m.isBlocked((x + r) | 0, (y - r) | 0) || m.isBlocked((x - r) | 0, (y + r) | 0) || m.isBlocked((x + r) | 0, (y + r) | 0)) return 2;   // (deep water is blocked too: js/maps.js)
    const g0 = gnd(x0, y0), g = gnd(x, y); if (g - g0 > STEP_UP || g0 - g > R.drop || (m.smooth && g > g0 + 0.02 && m.gradeAt(x, y) > MAX_GRADE)) return 2;
    let hit = 0; for (const q of near) { const a = hyp(q.x - x, q.y - y); if (a < q.r && a < hyp(q.x - x0, q.y - y0)) { if (!q.who) return 2; hit = 1; } } return hit;
  }
  const around = (e, foe, walks) => {   // (walking, he goes round a trunk or a stone too; it is the run that they stop)
    const L = [{ x: Engine.cam.x, y: Engine.cam.y, r: B.RUN.near, who: 1 }], ps = PS(); if (ps) L.push({ x: ps.x, y: ps.y, r: B.RUN.near, who: 1 });
    for (const q of G.ents) if (q !== e && q !== foe && q.solid && !q.hidden && !q.dead && hyp(q.x - e.x, q.y - e.y) < B.RUN.far + 3) L.push({ x: q.x, y: q.y, r: (q.radius || 0.3) + 0.22, who: walks || q.kind === 'npc' ? 1 : 0 }); return L;
  };
  // the next step of `s` toward (tx, ty): round a person, and stopped by anything else. [x, y] or null
  function strideTo(e, foe, near, x, y, tx, ty, s) {
    const a = Math.atan2(ty - y, tx - x), d = hyp(tx - x, ty - y), go = (b, n) => bars(e, foe, near, x, y, x + Math.cos(b) * n, y + Math.sin(b) * n), ahead = Math.min(0.6, Math.max(s, d - B.RUN.stop));
    const k = go(a, s); if (k === 2) return null; if (!k && go(a, ahead) !== 1) return [x + Math.cos(a) * s, y + Math.sin(a) * s];
    for (const w of [0.4, 0.8, 1.15, 1.5, 1.85, 2.3]) for (const q of [1, -1]) if (!go(a + q * w, s) && !go(a + q * w, 0.5)) return [x + Math.cos(a + q * w) * s, y + Math.sin(a + q * w) * s];
    return null;
  }
  // how far it is to run to this one, or 0: no way
  function way(e, foe) {
    const near = around(e, foe), R = B.RUN; let x = e.x, y = e.y, L = 0; if (!level(e, foe)) return 0;
    for (let i = 0; i < 90; i++) { if (hyp(foe.x - x, foe.y - y) <= R.stop + 0.05) return Math.max(L, 0.01); const n = strideTo(e, foe, near, x, y, foe.x, foe.y, R.step); if (!n) return 0; x = n[0]; y = n[1]; L += R.step; }
    return 0;
  }
  // X. true: he is on his way (or has been refused in words)
  function blade(e) {
    const P = G.party, R = B.RUN, s = of(e); if (s.lock > 0) { say(TX.locked, 'warn', 1800); return false; } if (s.run) return false;
    const L = G.ents.filter((o) => foeOk(o) && o.state !== 'passive' && hyp(o.x - e.x, o.y - e.y) < R.far).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y));
    if (!L.length) { say('Kaelen looks round for something to break and finds nothing.', '', 2000); return false; }
    let foe = null, w = 0; for (const o of L.slice(0, 8)) if ((w = way(e, o))) { foe = o; break; } if (!foe) { say(TX.noWay, 'warn', 2200); return false; }
    P.cd = COMPANIONS.kaelen.ability.cd; s.blow = null; s.look = 0; s.bet = null; s.run = { foe, t: 0, sp: clampN(w / R.time, R.slow, R.fast), hit: false, on: true }; st.runs++; stop(e); act(e, 'run', { dur: 0.5, loop: true }); return true;
  }
  function pullsUp(e, s, line) { s.run = null; stop(e); if (G.party) G.party.cd = Math.min(G.party.cd, B.RUN.back); if (line) say(line, '', 2200); }
  function runs(e, s, dt) {
    const r = s.run, R = B.RUN; let o = r.foe; r.t += dt;
    if (r.on) {
      if (!foeOk(o)) { o = null; let bd = 9; for (const q of G.ents) if (foeOk(q) && q.state === 'chase') { const d = (q.x - r.x) ** 2 + (q.y - r.y) ** 2; if (d < bd && way(e, q)) { bd = d; o = q; } } if (!o) { pullsUp(e, s, TX.nobody); return { }; } r.foe = o; }
      r.x = o.x; r.y = o.y; const near = around(e, o); let left = r.sp * dt, held = false;
      while (left > 1e-6 && hyp(o.x - e.x, o.y - e.y) > R.stop) { const n = strideTo(e, o, near, e.x, e.y, o.x, o.y, Math.min(left, R.step)); if (!n) { held = true; break; } e.facing = Math.atan2(n[1] - e.y, n[0] - e.x); e.x = n[0]; e.y = n[1]; left -= R.step; }
      const d = hyp(o.x - e.x, o.y - e.y);
      if (d <= R.stop || ((held || r.t > R.most) && d <= R.lands * 0.9)) { r.on = false; r.t = 0; stop(e); act(e, 'strike', { dur: R.hit[0] }); }
      else if (held || r.t > R.most) { st.stopped++; sfx('swing', {}); pullsUp(e, s, TX.short); }
      return { run: true };
    }
    const face = foeOk(o) ? Math.atan2(o.y - e.y, o.x - e.x) : null;
    if (!r.hit && r.t >= R.hit[0] * R.hit[1]) {
      r.hit = true; const at = (q) => foeOk(q) && hyp(q.x - e.x, q.y - e.y) <= R.lands && level(e, q); if (!at(o)) o = G.ents.find((q) => at(q) && q.state === 'chase');
      if (!o) { pullsUp(e, s, foeOk(r.foe) ? TX.short : TX.nobody); return { }; }
      st.landed++; s.fought = true; s.fed = !!o.def.cacophony; partyNoise(3); sfx('crack'); const x = o.x, y = o.y, line = `Kaelen's glass arm comes down on ${theName(o.def.name, false)} like a struck bell. Everything near it reels.`;
      partyHit(o, o.def.cacophony ? 40 : 26, true);
      for (const q of G.ents) if (q !== o && foeOk(q) && hyp(q.x - x, q.y - y) < R.wide) q.stun = Math.max(q.stun || 0, R.reel); say(line, 'good', 3000);
    }
    if (r.t >= R.hit[0]) s.run = null; return { face, run: true };
  }

  // ---------------------------------------------------------------- one step across
  function between(e, s) {
    const N = B.BET, L = [[Engine.cam, 'host']], ps = PS(); if (ps) L.push([ps, 'guest']); for (const q of G.ents) if (q.kind === 'npc' && !q.companion && !q.hidden && !q.dead && q.sprite === 'lyra') L.push([q, 'lyra']);
    for (const o of G.ents) {
      if (!foeOk(o) || o.state !== 'chase' || o.stun > 0 || !(o.def.speed > 0)) continue;
      for (const [w, who] of L) {
        const d = hyp(o.x - w.x, o.y - w.y); if (d > N.from || d < N.near + 0.6 || (who === 'lyra' ? d > 3.5 : (o.p19t === 'guest') !== (who === 'guest') && !!ps) || hyp(o.x - e.x, o.y - e.y) < N.near || !los(o.x, o.y, w.x, w.y)) continue;
        const a = Math.atan2(o.y - w.y, o.x - w.x), k = -Math.sin(a) * (e.x - w.x) + Math.cos(a) * (e.y - w.y) >= 0 ? 1 : -1, x = w.x + Math.cos(a) * N.out - Math.sin(a) * N.side * k, y = w.y + Math.sin(a) * N.out + Math.cos(a) * N.side * k, f = hyp(x - e.x, y - e.y);
        if (f > N.far || f < 0.35 || solidAt(x, y, e) || Math.abs(gnd(x, y) - gnd(e.x, e.y)) > STEP_UP) continue; return { x, y, foe: o, t: 0 };
      }
    } return null;
  }

  // two strides to get there, as he got to her at the Boar (l.1594), round you if he was behind you; and then he stands in the way of it a moment
  function across(e, s, foe, dt) {
    const N = B.BET, b = s.bet, d = hyp(b.x - e.x, b.y - e.y), face = foeOk(b.foe) ? Math.atan2(b.foe.y - e.y, b.foe.x - e.x) : null; b.t += dt; if (!foeOk(b.foe) || (foe && hyp(foe.x - e.x, foe.y - e.y) <= B.reach + 0.4)) return null;
    if (b.at == null) { if (d <= 0.15) { b.at = b.t; act(e, 'between', { dur: N.dur }); } else { if (b.t > N.most) return null; const n = strideTo(e, b.foe, around(e, b.foe, true), e.x, e.y, b.x, b.y, Math.min(d, 0.12)); return n ? { x: e.x + (n[0] - e.x) * Math.min(4, d / 0.12), y: e.y + (n[1] - e.y) * Math.min(4, d / 0.12), sp: N.sp } : null; } }
    return b.t - b.at < N.dur ? { face } : null;
  }

  // ---------------------------------------------------------------- each step, asked by js/party.js before its own walking
  function tick(e, foe, dt, o) {
    const P = G.party, s = of(e); s.t += dt;
    if (s.hp != null && P.hp < s.hp - 0.9 && !(s.lock > 0) && !(s.hurt > 0)) s.hurt = B.beat + dt; s.hp = P.hp;
    if (foe) s.quiet = 0; else if ((s.quiet += dt) > B.fight) s.locked = false;
    const r = P.id === 'kaelen' ? kaelen(e, s, foe, dt, o) : lyra(e, s, foe, dt, o);
    if (s.hurt > 0 && (s.hurt -= dt) <= 0) { s.hurt = 0; if (!s.run && !(s.lock > 0) && !(s.blow && !s.blow.hit)) { const n = now(e); if (!n || !/^(whistle|sing|cost|breathe|drop|lock|down)$/.test(n.mv)) { stop(e); act(e, 'hurt', { dur: B.hurt }); } } }
    return r;
  }
  function kaelen(e, s, foe, dt, o) {
    if (s.lock > 0) { if ((s.lock -= dt) <= 0) { s.lock = 0; stop(e, 'lock'); } return { }; }
    if (s.run) return runs(e, s, dt);
    const P = G.party, waits = P.order === 'wait' && !foe && !low(); s.wait = waits ? s.wait + dt : 0; pic('keep', e, low() ? 'hum' : s.wait > B.sits ? 'sit' : null);
    if (waits && s.wait > B.sits + 4 && (s.str -= dt) <= 0) { s.str = B.string[0]; act(e, 'string', { dur: B.string[1] }); } if (!waits && s.str) { stop(e, 'string'); s.str = 0; }
    if (s.blow) return swings(e, s, dt, foe);
    if (P.order === 'quiet') { s.fought = false; s.look = 0; stop(e, 'look'); return null; }
    s.betT -= dt;
    if (s.bet) { const r = across(e, s, foe, dt); if (r) return r; s.bet = null; stop(e, 'between'); }
    if (s.betT <= 0) { s.betT = 0.15; const b = between(e, s); if (b) { s.bet = b; s.betT = B.BET.again; st.steps++; const r = across(e, s, foe, 0); if (r) return r; } }
    if (foe) { if (s.calm && s.fed) pic('light', e, null, null); s.calm = 0; if (s.look) { s.look = 0; stop(e, 'look'); } return blows(e, s, foe, Math.sqrt((foe.x - e.x) ** 2 + (foe.y - e.y) ** 2), dt); }
    if (s.look > 0) { if ((s.look -= dt) > 0 && o.d < B.breaks) return { }; s.look = 0; stop(e, 'look'); return null; }
    if (s.fought) { if (o.d >= B.breaks) s.fought = false; else { if (s.fed && !s.calm) pic('light', e, 0.05, null, B.fed); if ((s.calm += dt) >= (s.fed ? B.fed : B.calm)) { s.fought = false; s.calm = 0; s.look = B.look; st.looks++; if (s.fed) pic('light', e, null, null); act(e, 'look', { dur: B.look }); } } if (s.look || s.fought) return { }; }   // (he stays where it ended)
    return null;
  }
  function lyra(e, s, foe, dt, o) {
    const P = G.party, c = Engine.cam; pic('keep', e, P.order === 'quiet' || !G.flags.lyra_voice ? null : 'hum');   // ("Not a whisper. Not a rasp.", l.3954: until her voice is back she hums nothing)
    const d = foe ? hyp(foe.x - e.x, foe.y - e.y) : 99, close = d < 2.2, n = now(e), k = n && n.mv;
    s.dropT -= dt; if (s.dropT <= 0 && (!k || k === 'ground') && P.order !== 'quiet') for (const q of G.ents) if (foeOk(q) && q.s200 === 'wind' && STRIKE200.heftOf(q) >= 2 && hyp(q.x - e.x, q.y - e.y) < B.behind && Math.abs(normAng(Math.atan2(q.y - e.y, q.x - e.x) - (e.facing || 0))) > 1.9) { s.dropT = B.dropAgain; st.drops++; stop(e); act(e, 'drop', { dur: B.drop }); break; }
    if (s.hold > 0) { s.hold -= dt; if ((close && !(foe.stun > 0) && s.held !== 'breathe') || o.d > (s.held === 'breathe' ? 2.4 : 5)) { s.hold = 0; stop(e, s.held); if (s.held !== 'breathe') { stop(e, 'point'); stop(e, 'cost'); } } else return { face: s.held === 'breathe' ? Math.atan2(c.y - e.y, c.x - e.x) : s.aim && foeOk(s.aim) ? Math.atan2(s.aim.y - e.y, s.aim.x - e.x) : null }; }
    if (s.t - s.tend < 0.1 && o.d > B.close - 0.1) { giving(e, s, false); return { x: c.x, y: c.y, sp: o.sp * 1.35 }; }      // to you, for the breath
    giving(e, s, close && P.order !== 'quiet' && !(k === 'drop' || k === 'hurt') ? foe : null); return null;                  // (the ground she gives is js/party.js's)
  }
  // she backs off with her face to it (l.4499), and never turns her back
  function giving(e, s, foe) { if (foe) { act(e, 'ground', { dur: 0.9, loop: true }); pic('face', e, Math.atan2(foe.y - e.y, foe.x - e.x)); s.faced = true; } else if (s.faced) { s.faced = false; pic('face', e, null); stop(e, 'ground'); } }

  // the tending breath: has she come close enough? She is given a moment to; after that it comes from where she is, as it always did
  function tend(e, d) { const s = of(e); if (s.t - s.tend > 0.5) s.tendT = s.t; s.tend = s.t; if (d > B.close && s.t - s.tendT < B.waits) return false; s.tend = -9; if (!s.hold) { giving(e, s, null); s.hold = B.breathe; s.held = 'breathe'; stop(e); act(e, 'breathe', { dur: B.breathe }); } return true; }
  // X, Lyra: the whistle and then the hand (l.4501, 4507); or the song, and what it costs
  function called(e, sung, aim) {
    const s = of(e), K = sung ? [['sing', B.sing[0]], ['cost', B.sing[1]]] : [['whistle', B.whistle[0]], ['point', B.whistle[1]]]; giving(e, s, null); stop(e); s.aim = aim || null; s.held = K[0][0]; s.hold = K[0][1] + K[1][1];
    if (!sung && !aim) s.hold = K[0][1]; act(e, K[0][0], { dur: K[0][1], then: () => { if (s.hold > 0 && (sung || s.aim)) act(e, K[1][0], { dur: K[1][1] }); } });
  }

  // ---------------------------------------------------------------- struck
  const neck = () => { try { return G.ents.some((q) => q.def && q.def.press && !q.dead && PRESS219.holding(q)); } catch (e) { return false; } };   // (a press is at somebody's neck: that one is struck there, and he is the way out of it)
  function struck(e, o) {   // a blow of this one has landed on him
    const s = of(e); if (!e.companion || G.party.id !== 'kaelen' || !o.def.press || s.locked || neck()) return;
    s.locked = true; s.lock = B.lock; if (s.run && !s.run.hit) pullsUp(e, s); s.run = s.blow = s.bet = null; s.look = 0; st.locks++; stop(e); act(e, 'lock', { dur: B.lock }); sfx('press'); say(TX.lock, 'bad', 4500);
  }
  const spared = (e) => { const s = e && ST.get(e); return !!s && s.lock > 0; };
  // the rules let go of them at once (js/party.js partyDowned). What goes down is a figure, left where they stood
  const ghosts = [];
  function fell(e) {
    if (!e || G.ents.indexOf(e) < 0) return; const s = ST.get(e); if (s) ST.delete(e); pic('face', e, null); pic('keep', e, null); stop(e);
    e.companion = false; e.kind = 'deco'; e.id = 'companion_down'; e.transient = true; e.nopick = true; e.solid = false; e.m229down = { t: 0, who: G.party && G.party.id }; ghosts.push(e); st.downs++; act(e, 'down', { dur: B.down, hold: true });
  }
  const falling = (who) => ghosts.some((g) => g.m229down.who === who);
  function clear(g) { const i = ghosts.indexOf(g); if (i >= 0) ghosts.splice(i, 1); for (const id in G.maps) { const L = G.maps[id].entities, j = L.indexOf(g); if (j >= 0) L.splice(j, 1); } stop(g); }
  function frame(dt) { if (!ghosts.length) return; for (const g of ghosts.slice()) if ((g.m229down.t += dt) >= B.gone || G.ents.indexOf(g) < 0) clear(g); if (!ghosts.length) partyCampNpcs(); }
  // the one who was with you is taken off the map (another map, sent home): a run that never struck costs nothing
  const unspent = () => { const e = partyEnt(), s = e && ST.get(e); return !!(s && s.run && !s.run.hit); };
  function off(e) { const s = ST.get(e); if (!s) return; if (s.run && !s.run.hit && G.party) G.party.cd = 0; ST.delete(e); stop(e); }

  // ---------------------------------------------------------------- the ring of lamps: "Kaelen came out of the dark behind it at a dead run" (l.6388)
  // w: the seconds still to the kill, which js/coda.js alone decides. He is put down in the dark beyond it, and gets there on the stroke
  // With the Aegis there he is stopped at it first (js/coda.js RING.held, RING.opens): "he had got six yards into his run, and nine feet of bronze had stepped
  // out from between the willows and stood in his way. It had its hand shut on the glass arm above the elbow." (l.6362) "Kaelen pulled, once, and his ribs
  // folded him over it." (l.6364) "It put up its hand then" (l.6366). "The great hand opened." (l.6382)
  let R1 = null;
  const stops = () => !!(G.flags && G.flags.aegis_follow && Engine.sprites.aegis);
  function ring(w, thing) {
    const N = B.RING, held = stops(); if (!thing || w > (held ? N.first : N.comes) || !(w > 0) && !R1) return;
    if (!R1) {
      const a0 = Math.atan2(thing.y - RING.by, thing.x - RING.bx); let at = null;
      for (let r = N.from; r > 3 && !at; r -= 0.75) for (const q of [1, 1.6, 0.5, -1, -1.6, -0.5].map((k) => k * N.side[0] * (Math.cos(a0) > 0 ? -1 : 1))) {   // (on the side it leaves open to her, and never straight behind it)
        const x = thing.x + Math.cos(a0 + q) * r, y = thing.y + Math.sin(a0 + q) * r; if (!G.map.isBlocked(x | 0, y | 0)) { at = [x, y, q < 0 ? -1 : 1]; break; } } if (!at) return;
      const e = hydrate({ kind: 'deco', sprite: 'kaelen', x: at[0], y: at[1], scale: 1, solid: false, nopick: true, transient: true }); e.solid = false; e.m229ring = true; e.facing = Math.atan2(thing.y - at[1], thing.x - at[0]); G.ents.push(e);
      R1 = { e, x: at[0], y: at[1], k: at[2], w, mate: null }; const m = partyEnt(); if (m && G.party && G.party.id === 'kaelen' && !m.hidden) { m.hidden = true; R1.mate = m; } act(e, 'run', { dur: 0.5, loop: true }); if (held && w > RING.opens + 0.5) bronze(thing, a0);
    }
    R1.w1 = w; if (R1.a) { stopped(w, thing); return; }
    const e = R1.e, u = clampN((R1.w - w) / Math.max(0.01, R1.w - N.arrives), 0, 1), a = Math.atan2(thing.y - RING.by, thing.x - RING.bx) + N.side[1] * R1.k, tx = thing.x + Math.cos(a) * N.stop, ty = thing.y + Math.sin(a) * N.stop;
    e.x = R1.x + (tx - R1.x) * u; e.y = R1.y + (ty - R1.y) * u; e.facing = Math.atan2(thing.y - e.y, thing.x - e.x); if (w <= N.arrives && !R1.up) { R1.up = true; stop(e); act(e, 'strike', { dur: B.RUN.hit[0], hold: true }); }
  }
  // the Aegis: a picture and no foe, put down between the trees beside his way, on the side of his glass arm
  function bronze(thing, a0) {
    const N = B.RING, dx = thing.x - R1.x, dy = thing.y - R1.y, L = hyp(dx, dy) || 1, ux = dx / L, uy = dy / L, lx = uy, ly = -ux, go = Math.max(1, L - N.short), hx = R1.x + ux * go, hy = R1.y + uy * go;
    const at = [hx + lx * N.hand[0] + ux * N.hand[1], hy + ly * N.hand[0] + uy * N.hand[1]]; let from = at; for (const k of [2.4, 1.6, 0.8]) { const x = at[0] + lx * k, y = at[1] + ly * k; if (!G.map.isBlocked(x | 0, y | 0)) { from = [x, y]; break; } }
    const a = hydrate({ kind: 'deco', sprite: 'aegis', x: from[0], y: from[1], scale: 1.2, solid: false, nopick: true, transient: true, glow: 0.04, lightCol: [22, 17, 30] }); a.solid = false; Object.assign(a, { m229ring: true, m203die: true, m203fig: 'aegis', facing: Math.atan2(hy - from[1], hx - from[0]) }); show(a, 'walk', 0);
    G.ents.push(a); R1.a = a; R1.hold = [hx, hy]; R1.at = at; R1.from = from; R1.camp = G.ents.filter((q) => q.id === 'aegis_dw' && !q.hidden); for (const q of R1.camp) q.hidden = true;
  }
  const show = (a, mv, u) => { a.m203as = mv; a.m203u = u; a.animSkew = a.animLift = 0; };
  const step = (a, x0, y0, x1, y1, u) => { a.x = x0 + (x1 - x0) * u; a.y = y0 + (y1 - y0) * u; show(a, 'walk', (hyp(a.x - x0, a.y - y0) / 1.5) % 1); };
  function stopped(w, thing) {
    const N = B.RING, { e, a, hold: H, at, from } = R1, cl = (v) => clampN(v, 0, 1); R1.thing = [thing.x, thing.y];
    if (w > RING.opens) {   // his run, and the hand on his arm
      const u = cl((R1.w - w) / Math.max(0.01, R1.w - RING.held)); e.x = R1.x + (H[0] - R1.x) * u; e.y = R1.y + (H[1] - R1.y) * u; e.facing = Math.atan2(thing.y - e.y, thing.x - e.x);
      const q = cl((RING.held + N.out - w) / N.out); if (q < 1) step(a, from[0], from[1], at[0], at[1], q); else { a.x = at[0]; a.y = at[1]; show(a, 'arm', 0.375); } a.facing = Math.atan2(H[1] - a.y, H[0] - a.x);
      if (u >= 1 && !R1.stood) { R1.stood = true; stop(e); act(e, 'strike', { dur: 12, hold: true }); }   // (his fist drawn back, as it was when he was taken by the arm)
      if (w <= RING.held - N.pulls && !R1.pulled) { R1.pulled = true; stop(e); act(e, 'hurt', { dur: 2.6, hold: true }); }   // (slow: he stays folded, the arm out in its hand)
      if (w <= RING.held - N.cheek) thing._p19wind = true;                      // (its arms come up, and close on the air before her mouth: js/figs222.js `wind`)
      return;
    }
    if (!R1.let) { R1.let = true; stop(e); act(e, 'run', { dur: 0.5, loop: true }); }
    const u = cl((RING.opens - w) / (RING.opens - N.arrives)), b = Math.atan2(thing.y - RING.by, thing.x - RING.bx), t = b + N.side[1] * R1.k; e.x = H[0] + (thing.x + Math.cos(t) * N.stop - H[0]) * u; e.y = H[1] + (thing.y + Math.sin(t) * N.stop - H[1]) * u; e.facing = Math.atan2(thing.y - e.y, thing.x - e.x);
    if (w <= N.arrives && !R1.up) { R1.up = true; stop(e); act(e, 'strike', { dur: B.RUN.hit[0], hold: true }); }
    after(w);
  }
  // "nine feet of bronze came out of the dark one second behind him and hit it from the other side" (l.6388): the kill is his, and it is on its way; its blow
  // falls while the card is opening, by the picture's clock
  function after(w) {
    const N = B.RING, a = R1.a, T = R1.thing, b = Math.atan2(T[1] - RING.by, T[0] - RING.bx) - N.side[1] * R1.k, x = T[0] + Math.cos(b) * N.far, y = T[1] + Math.sin(b) * N.far, at = R1.at;
    const u = clampN((RING.opens - N.turns - w) / (RING.opens - N.turns + N.behind - 0.4), 0, 1), s = (0.4 - N.behind - w) / 0.55;
    if (u <= 0) { show(a, 'arm', 0.375 * clampN(1 - (RING.opens - w) / 0.12, 0, 1)); if (w < RING.opens - 0.12) show(a, 'stepIn', 0); } else if (u < 1) step(a, at[0], at[1], x, y, u); else { a.x = x; a.y = y; show(a, s < 0.35 ? 'stepIn' : s < 1 ? 'arm' : 'settle', s < 0.35 ? clampN(s / 0.35, 0, 1) : s < 1 ? clampN((s - 0.35) / 0.65, 0, 1) : clampN((s - 1) / 0.8, 0, 1)); }
    if (u > 0) a.facing = Math.atan2(T[1] - a.y, T[0] - a.x);
  }
  // behind the card the rules stand still, and it finishes its blow
  function ringCard(dt) { if (R1 && R1.a && R1.thing && !R1.sat && G.state === 'event' && !(G.flags || {}).ring_fight && R1.w1 > -4) after(R1.w1 -= dt); }
  // "Kaelen got to her and did not touch her and knelt a yard away" (l.6422)
  function ringAfter() { if (!R1) return; const e = R1.e, k = B.RING.yard; stop(e); e.x = RING.bx + k; e.y = RING.by - 0.35; e.facing = Math.atan2(RING.by - e.y, RING.bx - e.x); pic('keep', e, 'kneel');
    // "with a nine-foot automaton standing over the pair of them with its left hand open and nothing in it" (l.6440)
    const a = R1.a; if (a) { R1.sat = true; a.x = RING.bx + 0.2; a.y = RING.by - 1.7; a.facing = Math.PI / 2; show(a, 'stepIn', 0); }
  }
  function ringOff() { if (!R1) return; const r = R1; R1 = null; if (r.mate) r.mate.hidden = false; for (const q of r.camp || []) q.hidden = false; for (const id in G.maps) { const L = G.maps[id].entities; for (const q of [r.e, r.a]) { const i = q ? L.indexOf(q) : -1; if (i >= 0) L.splice(i, 1); } } stop(r.e); }

  // ---------------------------------------------------------------- co-op: the guest's page has their figures already (js/sync19.js); this is what they do
  const MV = ['', 'run', 'through', 'above', 'back', 'knee', 'drink', 'strike', 'between', 'look', 'hurt', 'lock', 'down', 'string', 'whistle', 'point', 'sing', 'cost', 'breathe', 'ground', 'drop'], KEEP = ['', 'hum', 'sit', 'kneel'], WEAR = ['', 'bare', 'sleeve', 'shawl', 'coat', 'shift'];
  const LOOP = { run: 0.5, ground: 0.9 }, q2 = (v) => Math.round(v * 100) / 100, seen = new WeakMap();
  const dur = (mv) => (B.BLOW[mv] ? B.BLOW[mv][0] : { run: 0.5, ground: 0.9, strike: B.RUN.hit[0], between: B.BET.dur, look: B.look, hurt: B.hurt, lock: B.lock, down: B.down, string: B.string[1], whistle: B.whistle[0], point: B.whistle[1], sing: B.sing[0], cost: B.sing[1], breathe: B.breathe, drop: B.drop }[mv] || 1);
  // [who, x, y, the move, how far through it, what is kept, the clothes, the way he looks, how many acts he has begun, how bright, how long the act is]
  function sent() {
    const p = PE(); if (!p) return 0; const L = []; for (const e of G.ents) if ((e.companion || e.m229down || e.m229ring) && !e.hidden && p.is(e)) {
      const n = p.now(e), k = n ? n.mv : '', w = seen.get(e) || { k: '', n: 0, t: 0 }; if (w.k !== k || (n && n.t < w.t - 1e-6)) w.n = (w.n + 1) % 100; w.k = k; w.t = n ? n.t : 0; seen.set(e, w); const s = ST.get(e), f = s && s.faced ? NaN : e.facing;
      const o = k === 'ground' ? G.ents.filter((q) => foeOk(q) && q.state === 'chase').sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))[0] : null, a = o ? Math.atan2(o.y - e.y, o.x - e.x) : Number.isFinite(f) ? f : 0;
      L.push([p.is(e) === 'kaelen' ? 0 : 1, q2(e.x), q2(e.y), Math.max(0, MV.indexOf(k)), n ? q2(n.u) : 0, Math.max(0, KEEP.indexOf(p.kept(e))), Math.max(0, WEAR.indexOf(p.dress(e))), q2(normAng(a)), w.n, p.is(e) === 'kaelen' ? q2(p.lit(e)) : 0, n ? q2(n.dur) : 0]); if (L.length >= 4) break;
    }
    const a = R1 && R1.a; if (a && L.length < 4 && !a.hidden) L.push([2, q2(a.x), q2(a.y), Math.max(0, BR.indexOf(a.m203as)), q2(a.m203u), 0, 0, q2(normAng(a.facing)), 0, 0, 0]);
    return L.length ? L : 0;
  }
  const BR = ['stepIn', 'arm', 'walk', 'settle'], cast = new Set();   // the Aegis at the ring, on the guest's page
  const mine = new Map();                                        // on a guest's page: figure -> what it was last told to do
  function told(v) {
    const p = PE(); if (!p || !G.ents) return; const L = Array.isArray(v) ? v.slice(0, 4).filter((a) => Array.isArray(a) && a.length === 11 && a.every((n) => typeof n === 'number' && Number.isFinite(n))) : [], used = new Set();
    const bz = L.find((a) => a[0] === 2); let bq = null; if (bz) { let bd = 4; for (const q of G.ents) if (q._mirror19 && q.kind === 'deco' && q.sprite === 'aegis' && !q.hidden) { const d = hyp(q.x - bz[1], q.y - bz[2]); if (d < bd) { bd = d; bq = q; } } if (bq) { Object.assign(bq, { m203die: true, m203fig: 'aegis', facing: bz[7] }); show(bq, BR[bz[3]] || 'stepIn', clampN(bz[4], 0, 1)); cast.add(bq); } }
    for (const q of Array.from(cast)) if (q !== bq) { cast.delete(q); q.m203die = false; q.m203u = null; }
    for (const a of L) {
      if (a[0] === 2) continue; const who = a[0] === 0 ? 'kaelen' : 'lyra'; let e = null, bd = 4; for (const q of G.ents) if (q._mirror19 && !q.hidden && !used.has(q) && q.kind !== 'npc' && p.is(q) === who) { const d = hyp(q.x - a[1], q.y - a[2]); if (d < bd) { bd = d; e = q; } } if (!e) continue; used.add(e);
      const mv = MV[a[3]] || '', m = mine.get(e) || { k: '', n: -1 }; p.keep(e, KEEP[a[5]] || null); if (WEAR[a[6]]) p.wear(e, WEAR[a[6]]); p.face(e, a[7]); if (who === 'kaelen') p.light(e, clampN(a[9], 0, 1), null, 1);
      if (!mv) { if (m.k) p.stop(e); } else if (m.k !== mv || m.n !== a[8]) { p.stop(e); const u = LOOP[mv] ? 0 : clampN(a[4], 0, 0.98); const d = LOOP[mv] ? dur(mv) : clampN(a[10], 0, 20) || dur(mv); p.act(e, mv, { dur: Math.max(0.05, d * (1 - u)), loop: !!LOOP[mv], hold: mv === 'down' || mv === 'strike' || d > dur(mv) * 1.5 }); }   // (one already begun is taken up shortened)
      m.k = mv; m.n = a[8]; mine.set(e, m);
    }
    for (const e of Array.from(mine.keys())) if (!used.has(e)) { mine.delete(e); p.stop(e); p.keep(e, null); p.face(e, null); }
  }

  function wire() {
    const sweep = () => { for (const g of ghosts.slice()) clear(g); ringOff(); mine.clear(); };
    const _l = loadMap; loadMap = function () { try { sweep(); } catch (e) { warnOnce('leave', e); } return _l.apply(this, arguments); };
    const _r = restoreGame; restoreGame = function () { try { sweep(); } catch (e) { warnOnce('restore', e); } return _r.apply(this, arguments); };
    if (typeof animFrame === 'function') { const _a = animFrame; animFrame = function () { const r = _a.apply(this, arguments); if (R1) try { ringCard(+ANIM.dt || 0); } catch (e) { warnOnce('ring card', e); } return r; }; }
    if (typeof SYNC19 === 'object' && SYNC19 && SYNC19.extend) SYNC19.extend('s229a', { host: sent, guest: told });
  }
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  const safe = (k, fn, no) => function () { try { return fn.apply(this, arguments); } catch (e) { warnOnce(k, e); return no; } };
  return { tick: safe('tick', tick, null), frame: safe('frame', frame), blade: safe('blade', blade, false), struck: safe('struck', struck), spared, fell: safe('fell', fell), falling, off, unspent, tend: safe('tend', tend, true), called: safe('called', called), ring: safe('ring', ring), ringAfter: safe('ring', ringAfter), ringOff: safe('ring', ringOff), way, large, bell, of, st, B, TX, MV, ghosts, sent, told };
})();
if (typeof window !== 'undefined') window.PAIR229 = PAIR229;
