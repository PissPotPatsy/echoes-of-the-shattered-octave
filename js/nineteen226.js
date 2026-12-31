// ============================================================
//  nineteen226 — Phase 226: the Nineteen: the weight is on the chain, and the chain is on the floor.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; the entry approved (Phase 220, 22): the weight is on the chain. Bardo "has lost nineteen men to jerking
//  gravity tethers and keeps their tally cut into his winch housing" (Volume II, l.98). "A gravity tether slips. Everything on the
//  walkway weighs four times normal for six seconds" (l.109): here, whoever stands on a chain [PROPOSED: kinder than the walkway].
//  Nobody jumps in this game, so the answer is not to be on the line. Every number is [PROPOSED] but the haul's eleven seconds, the
//  creak's 1.8 and the weight's six, which were the game's own (js/anchorage94.js).
//
//    tramp    round the old capstan and round it, whoever is by. Three lines of slack chain run out over the floor from the bars to
//             the bones, one after another, and the end they drag lies along the way they have just come. Which bones, goes by the round.
//    lean     1.8 s. The capstan creaks, and all nineteen lean back. Nothing yet. Get off the chain.
//    heave    "The chains came up taut and rang like a struck anvil" (Book One, l.3240). Whoever stands on one is struck, and weighs
//             four times what he weighs for six seconds (half that in the Yards' harness: js/gear87.js, js/gear201.js).
//    slack    1.6 s. "Out across the gulf the cable went slack" (Book Two, l.3003). They are bent over it, spent: a blow counts twice.
//    reach    0.9 s, and "Every lamp on the deck went out" (Book One, l.5874): stand against them between heaves and the men behind
//             take hold, a shock. Step back from it.
//    Below half the creak comes twice: two heaves, one after the other, and the second on other lines.
//
//  They strike no other blow, and follow nobody. When they stop it is as it was: the bars go round once more by themselves.
//  How it runs: as js/dirge225.js, with the same borrowed parts (OFFICE221.kit), signed in to js/fights225.js. What it is doing is
//  e.m226 = { k, t, dur, ... }, the round, the count and the chain e.m226m; neither is saved. No chance in it but the blows' rolls.
//  Away from the Winch-Deep (a mod's copy) they go round the place where they stood. The weight itself is js/anchorage94.js's.
//  Co-op: the host decides. The act goes in the foe's five bits; the chain, and whether the guest is weighed down, in 's226d'.
//  The guest is slowed through QUIET224.pace, which js/sync19.js asks on both pages.
//
//  NINETEEN226.lines() · onLine(x, y) · weighed(guest) · dim(e) · show(e) · code(e) · heard(e, n) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const NINETEEN226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { blow, also, level, guestTurn, isGuest, say, both, toView, ground, SY, sfx, clamp } = K;
  const PI2 = Math.PI * 2;
  const B = {
    tramp: 7.1, lean: 1.8, heave: 0.5, snap: 0.2, slack: 1.6, reach: 1.25, at: 0.9, again: 0.7,   // seconds: 11 from heave to heave, as before; the shock, and how long before they reach again
    ring: 3, own: 1.8, deep: 9.7, far: 7, bones: 9, first: 0.35, out: [1.3, 8], short: 5,          // how far from the capstan they tramp; how far off somebody must be for them to stop hauling; the bones' places, as js/anchorage94.js has them
    lays: [0.6, 1.9, 3.2], lay: 0.8, quick: 0.5,                    // when each line runs out, and how long it takes; how long in a second creak
    wide: 0.5, trail: [0.5, 4.2], step: 0.3,                        // half the width of what is "on" a chain; how near behind them the dragged end begins, and how far back it lies
    near: 1.9, heavy: 6, pace: 0.3, open: 2, half: 0.5, hard: 1.5,   // how close the hands behind can reach; the weight's seconds, and what it leaves of a step; hard: the heave's blow, by the shock's
  };
  const words = (k, t) => { try { return ANCHORAGE94.TX[k] || t; } catch (e) { return t; } };   // (the Yards' own lines, js/anchorage94.js)
  const TX = {
    chain: 'Slack chain lies out over the floor, from the bars to the bones. When the capstan creaks, do not be standing on it.',
    creak: words('creak', 'The capstan creaks. Get off the chain.'), again: 'The capstan creaks again.',
    haul: words('haul', 'They haul. For a few seconds you weigh what four of you weigh.'), ring: 'They haul, and every chain comes up taut and rings. You were not on it.',
    slack: 'The chain falls. They are bent over it, spent.', twice: 'They cannot straighten in time. The blow counts twice.',
    lamps: 'The lamps go down. The men behind are reaching. Step back.', shock: 'The men behind take hold of you, and it goes through you like a struck sheet of tin.',
  };
  const LISTS = ['tramp', 'lean', 'heave', 'slack', 'reach'];
  const DUR = { tramp: B.tramp, lean: B.lean, heave: B.heave, slack: B.slack, reach: B.reach };
  const st = { heaves: 0, weighed: 0, reaches: 0, shocks: 0, doubled: 0, seconds: 0 };
  const hyp = Math.hypot, cam = () => Engine.cam;
  const told = {}, once = (k, fn) => { if (!told[k]) { told[k] = 1; fn(); } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('nineteen226: ' + k, e); } catch (_) { /* no console */ } } };
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'nineteen');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const HV = { x: 0, y: 0 };
  const people = () => { const L = [], ps = PS(); if (!G.dead && !(ps && ps.hostDown)) L.push(HV); if (ps && !ps.down) L.push(ps); return L; };

  // ---------------------------------------------------------------- what they are doing
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return e.m226; };
  const mind = (e) => e.m226m || (e.m226m = { r: 0, c: B.tramp, trail: [], rest: 0, C: centre(e) });
  const held = (e) => e.stun > 0 || !!e._p12netEnt;
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f && !held(e) ? { k: f.k, t: ANIM.T - f.T0, dur: DUR[f.k] } : null; } return e.m226 && !held(e) ? e.m226 : null; };
  // the picture's own time: the chain snaps, and the hands close, where the figure has them do it (js/figs226b.js, `marks`)
  const MARK = { heave: [B.snap, 0.28], reach: [B.at, 0.68] };
  function show(e) {
    if (!kindOf(e)) return null; const o = doing(e); if (!o) return null; const k = MARK[o.k];
    return { mv: o.k, u: o.k === 'tramp' ? o.t / o.dur % 1 : !k ? clamp(o.t / o.dur, 0, 1) : o.t < k[0] ? k[1] * o.t / k[0] : k[1] + (1 - k[1]) * clamp((o.t - k[0]) / (o.dur - k[0]), 0, 1) };
  }
  const code = (e) => (e.m226 ? LISTS.indexOf(e.m226.k) + 1 : 0);
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }
  // the lamps go down while the men behind reach (js/anchorage94.js lights them by this)
  const dim = (e) => { const o = e && kindOf(e) ? doing(e) : null; return o && o.k === 'reach' ? 0.25 : 1; };

  // ---------------------------------------------------------------- the chain
  // what they go round: the capstan, in the Winch-Deep; anywhere else, the place where they first stood
  function centre(e) { try { const A = ANCHORAGE94; if (G.mapId === A.MAP) return { x: A.P.capstan[0], y: A.P.capstan[1], r: B.ring, out: B.out, deep: B.deep }; } catch (err) { /* no such place */ } return { x: e.x, y: e.y, r: B.own, out: [0.6, B.short], deep: B.far }; }
  // the three bones of this round: a third of the way round from one another, and the next round's the next three
  const bones = (r) => [0, 3, 6].map((q) => (r + q) % B.bones);
  function lay(m, r, at) { const C = m.C; return bones(r).map((i, n) => { const a = i / B.bones * PI2 + B.first; return { x: C.x + Math.cos(a) * C.out[0], y: C.y + Math.sin(a) * C.out[0], dx: Math.cos(a), dy: Math.sin(a), L: C.out[1] - C.out[0], t: at ? 0 : B.lays[n], d: at || B.lay, s: 0 }; }); }
  // every chain on the floor: a list of its corners. The spokes as far as they have run out, and the end that is dragged
  function chainsOf(e) {
    if (!alive(e) || !e.m226m || !e.m226m.lines) return []; const m = e.m226m, L = []; for (const q of m.lines) if (q.s > 0) L.push([[q.x, q.y], [q.x + q.dx * q.L * q.s, q.y + q.dy * q.L * q.s]]);
    const T = []; let far = 0, p = [e.x, e.y]; for (let i = m.trail.length - 1; i >= 0 && far < B.trail[1]; i--) { const q = m.trail[i]; far += hyp(q[0] - p[0], q[1] - p[1]); p = q; if (far >= B.trail[0]) T.push(q); } if (T.length > 1) L.push(T); return L;
  }
  function lines() { if (isGuest()) return far ? far.L : []; const L = []; if (G.ents) for (const e of G.ents) if (kindOf(e)) L.push(...chainsOf(e)); return L; }
  const off = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, u = L > 1e-9 ? clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L, 0, 1) : 0; return hyp(px - a[0] - dx * u, py - a[1] - dy * u); };
  const on = (L, x, y) => { for (const P of L) for (let i = 1; i < P.length; i++) if (off(x, y, P[i - 1], P[i]) <= B.wide) return true; return false; };
  const onLine = (x, y) => on(lines(), x, y);

  // ---------------------------------------------------------------- the weight
  const W = { guest: 0 };                                          // the partner's, on the host's page, in seconds
  function weigh() {
    if (!guestTurn()) { try { ANCHORAGE94.weigh(); } catch (e) { /* not in the Yards */ } return; }
    let k = 1; try { k = GEAR87.special('weight') ? 0.5 : 1; } catch (e) { /* no such gear */ } W.guest = B.heavy * k;
  }
  const weighed = (guest) => (guest ? W.guest > 0 : isGuest() ? !!(far && far.w) : (() => { try { return ANCHORAGE94.heavy() > 0; } catch (e) { return false; } })());

  // ---------------------------------------------------------------- what they do
  const facing = (e, a) => { e.m222f = normAng(a); e.gaze = e.m222f; };
  // round the bars, whoever is by: always the same way about, and back out to the ring if they have been moved off it
  function tramps(e, dt) {
    const m = mind(e), C = m.C, a = Math.atan2(e.y - C.y, e.x - C.x), b = a + 0.3, s = e.def.speed * (e.slowed ? 0.6 : 1) * dt, w = Math.atan2(C.y + Math.sin(b) * C.r - e.y, C.x + Math.cos(b) * C.r - e.x), x = e.x, y = e.y; facing(e, w);
    if (hyp(e.x - C.x, e.y - C.y) < 0.05) e.x += 0.01; moveWithSlide(e, Math.cos(w) * s, Math.sin(w) * s, e); if (hyp(e.x - x, e.y - y) < 1e-6) return;
    const q = m.trail[m.trail.length - 1]; if (!q || hyp(e.x - q[0], e.y - q[1]) >= B.step) { m.trail.push([e.x, e.y]); if (m.trail.length > 24) m.trail.shift(); }
  }
  function lays(m, dt, on_) { for (const q of m.lines) { if (q.t > 0) { q.t -= dt; if (q.t <= 0) on_(); continue; } if (q.s < 1) q.s = Math.min(1, q.s + dt / q.d); } }
  const ACTS = {
    tramp(e, o, dt) {
      const m = mind(e); tramps(e, dt); lays(m, dt, () => once('chain', () => both(TX.chain, 'warn'))); if (m.rest > 0) m.rest -= dt; m.c -= dt;
      if (m.c <= 0) { leans(e, 1); return; }
      if (e.state === 'chase' && !(m.rest > 0) && m.c > 0.4 && people().some((p) => hyp(p.x - e.x, p.y - e.y) <= B.near)) { st.reaches++; act(e, 'reach'); m.rest = B.again; once('lamps', () => both(TX.lamps, 'warn')); }
    },
    reach(e, o, dt) {
      const m = mind(e); lays(m, dt, () => { }); m.c -= dt; if (!o.hit && o.t >= B.at) { o.hit = true; const f = () => { if (!G.dead && hyp(cam().x - e.x, cam().y - e.y) <= B.near && level(e) && blow(e, B.near, e.def.dmg[0], e.def.dmg[1], { heavy: true, mute: true }) === 'hit') { st.shocks++; if (!G.dead) say(TX.shock, 'bad', 2200); } }; f(); also(e, f); if (e.stun > 0) return; }
      if (o.t >= o.dur) act(e, 'tramp');
    },
    lean(e, o, dt) { const m = mind(e); lays(m, dt, () => { }); if (o.t >= o.dur) act(e, 'heave', { n: o.n }); },
    heave(e, o) {
      const m = mind(e); if (!o.hit && o.t >= B.snap) {
        o.hit = true; st.heaves++; const L = chainsOf(e), f = () => {
          if (G.dead || !level(e) || hyp(cam().x - m.C.x, cam().y - m.C.y) > m.C.deep) return; if (!on(L, cam().x, cam().y)) { once('ring', () => say(TX.ring, 'good', 3000)); return; }
          blow(e, 99, Math.round(e.def.dmg[0] * B.hard), Math.round(e.def.dmg[1] * B.hard), { heavy: true, mute: true }); st.weighed++; if (G.dead) return; weigh(); say(TX.haul, 'bad', 3500);   // (a shield, or a quick step, may take the blow off you; nothing takes the weight)
        }; f(); also(e, f); if (e.stun > 0) return;
      }
      if (o.t < o.dur) return; if (o.n === 1 && e.hp <= (e.hpMax || e.hp) * B.half) { st.seconds++; leans(e, 2); return; } act(e, 'slack'); once('slack', () => both(TX.slack, 'good'));
    },
    slack(e, o) { if (o.t < o.dur) return; next(e); },
  };
  function next(e) { const m = mind(e); m.r += m.n === 2 ? 2 : 1; m.n = 0; m.c = B.tramp; m.trail.length = 0; m.rest = 0.6; m.lines = lay(m, m.r); act(e, 'tramp'); }
  function leans(e, n) { const m = mind(e); m.n = n; if (n === 2) m.lines = lay(m, m.r + 1, B.quick); act(e, 'lean', { n }); if (e.state !== 'chase') { e.state = 'chase'; e.alertT = 8; } both(n === 2 ? TX.again : TX.creak, 'warn'); }
  // one step of it, whether or not they have noticed anybody: the haul does not wait for you. Nobody in the deep, and they only go round
  function goes(e, dt) {
    const m = mind(e); if (!m.lines) m.lines = lay(m, m.r); const o = e.m226 || act(e, 'tramp');
    if (!people().some((p) => hyp(p.x - m.C.x, p.y - m.C.y) <= m.C.deep)) { if (o.k !== 'tramp') act(e, 'tramp'); m.c = B.tramp; m.lines = lay(m, m.r); tramps(e, dt); return; }
    o.t += dt; ACTS[o.k](e, o, dt);
  }
  function step(e, dt) { if (!kindOf(e)) return false; e.cool = 1; goes(e, dt); if (people().some((p) => hyp(p.x - mind(e).C.x, p.y - mind(e).C.y) <= mind(e).C.deep)) e.alertT = Math.max(e.alertT, 4); return true; }   // (the game's own blow never comes, and they go to nobody)
  // before its step: thrown back or held in the middle of a haul, that haul is lost and the count begins again
  function before(e) { const c = cam(); if (!guestTurn()) { HV.x = c.x; HV.y = c.y; } const o = e.m226; if (o && held(e)) { if (/^(lean|heave)$/.test(o.k)) next(e); else if (o.k === 'reach') act(e, 'tramp'); } }

  // ---------------------------------------------------------------- struck: bent over the chain, a blow counts twice
  // yours, and your partner's (js/game.js ownTakes, which tells the number)
  function takes(e, dmg) { if (!spent(e)) return dmg; st.doubled++; once('twice', () => both(TX.twice, 'good')); return dmg * B.open; }
  // a companion's, which tells none: while fn deals it their health stands at half, so every rule of a kill is the game's own
  const spent = (e) => alive(e) && !!e.m226 && e.m226.k === 'slack' && !(e.stun > 0);
  let within = false;
  function doubled(fn) {
    if (within || isGuest() || !G.ents) return fn(); const L = G.ents.filter(spent); if (!L.length) return fn(); const was = L.map((e) => e.hp); for (const e of L) e.hp /= B.open; within = true;
    try { return fn(); } finally { within = false; L.forEach((e, i) => { const hit = e.hp < was[i] / B.open - 1e-9; if (!e.dead) e.hp *= B.open; if (hit) { st.doubled++; if (!e.dead) once('twice', () => both(TX.twice, 'good')); } }); }
  }

  // ---------------------------------------------------------------- to the ear, on each page by what they are doing
  function from(e, fn) { let was = null, k = false; try { was = SPATIAL.current; SPATIAL.current = e; k = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (k) SPATIAL.current = was; } }
  function ears() {
    for (const e of G.ents) {
      if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null, k = !o ? null : o.k === 'heave' && o.t >= B.snap ? 'taut' : o.k, was = e._m226s; if (k === was) continue; e._m226s = k; if (!k || hyp(e.x - cam().x, e.y - cam().y) > 13) continue;
      from(e, () => { if (k === 'lean') sfx('door'); else if (k === 'taut') { sfx('hit', { metal: true }, { blunt: true }); sfx('bell'); sfx('golem'); } else if (k === 'slack') sfx('hit', { metal: true }, {}); else if (k === 'reach') sfx('song', 466, 0.8); });
    }
  }
  function tick(dt) {
    if (W.guest > 0) { W.guest -= dt; const ps = PS(); if (!ps || ps.down || !G.ents.some(alive)) W.guest = 0; }
    if (isGuest() && far && far.w) try { fx('p94-heavy', 200); } catch (e) { /* no overlay */ } ears();
  }

  // ---------------------------------------------------------------- drawn: the chain on the floor
  let far = null;                                                  // on a guest's page: { w: he is weighed down, L: the chains }
  const calm = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  // slack it lies in curves; creaking it trembles and brightens; taut it is straight, off the floor, and lit
  function drawChain(ctx, P, how) {
    const pts = [], jit = how === 'lean' && !calm() ? 0.03 : 0; let k = 0;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], d = hyp(bx - ax, by - ay); if (d < 1e-4) continue; const n = Math.max(1, Math.round(d / 0.28)), nx = -(by - ay) / d, ny = (bx - ax) / d;
      for (let j = i === 1 ? 0 : 1; j <= n; j++, k++) { const u = j / n, w = how === 'taut' ? 0 : Math.sin(k * 0.9 + ax) * 0.09 + (jit ? Math.sin(ANIM.T * 46 + k * 2.1) * jit : 0), x = ax + (bx - ax) * u + nx * w, y = ay + (by - ay) * u + ny * w, q = toView(x, y, ground(x, y) + (how === 'taut' ? 0.22 : 0.03)); let ok = !!q && q.x > -60 && q.x < VW + 60 && q.y < VIEW_H + 60; if (ok) { try { if (q.x >= 0 && q.x < VW && q.y >= 0 && q.y < VIEW_H && Engine.depthAt(q.x, q.y) < q.depth - 0.35) ok = false; } catch (e) { /* no depth: drawn */ } } pts.push(ok ? q : null); }
    }
    const c = how === 'taut' ? ['#1b2a3c', '#e6f4ff'] : how === 'lean' ? ['#120f0c', '#cfe0ee'] : ['#0b0a0c', '#9aa3ab'];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (!a || !b) continue; const w = clamp(6 / Math.max(0.6, b.depth), 1.1, 6); ctx.strokeStyle = c[0]; ctx.lineWidth = w * 1.7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    // link after link: one on its edge, one lying flat
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (!a || !b) continue; const w = clamp(6 / Math.max(0.6, b.depth), 1.1, 6); ctx.strokeStyle = c[1]; ctx.lineWidth = i % 2 ? w * 0.95 : w * 0.45; ctx.beginPath(); ctx.moveTo(a.x + (b.x - a.x) * 0.08, a.y + (b.y - a.y) * 0.08); ctx.lineTo(a.x + (b.x - a.x) * 0.92, a.y + (b.y - a.y) * 0.92); ctx.stroke(); if (i % 2 && w > 2) { ctx.strokeStyle = c[0]; ctx.lineWidth = w * 0.35; ctx.stroke(); } }
  }
  const behind = (fn) => { if (typeof BODY21 === 'object' && BODY21 && BODY21.under) BODY21.under(fn); else fn(Engine.ctx); };   // behind your own hands, in either view (js/body21.js)
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return; let e = null; for (const q of G.ents) if (alive(q)) { e = q; break; } if (!e) return; const L = lines(); if (!L.length) return;
    const o = doing(e), how = o && o.k === 'heave' && o.t >= B.snap ? 'taut' : o && (o.k === 'lean' || o.k === 'heave') ? 'lean' : 'slack'; behind((ctx) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); ctx.lineCap = 'butt'; for (const P of L) drawChain(ctx, P, how); ctx.restore(); });
  }

  function reset() { for (const k in told) delete told[k]; far = null; W.guest = 0; try { for (const e of G.ents) if (kindOf(e)) e.m226 = e.m226m = e._m226g = e._m226s = e.m222f = null; } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e, dt) {
      if (alive(e)) { try { before(e); if ((e.state === 'idle' || e.state === 'investigate') && !held(e)) { e.wanderT = 1; delete e.investigation; e.state = 'idle'; goes(e, dt); if (e.state === 'chase') return undefined; } } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments);
    };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    if (typeof partyHit === 'function') { const _ph = partyHit; partyHit = function () { const a = arguments; return doubled(() => _ph.apply(this, a)); }; }
    if (typeof QUIET224 !== 'undefined' && QUIET224 && QUIET224.pace) { const _p = QUIET224.pace; QUIET224.pace = (host) => _p(host) * ((host ? W.guest > 0 : isGuest() && far && far.w) ? B.pace : 1); }
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };   // (before the hands: the floor is behind them)
    const sy = SY(), q2 = (v) => Math.round(v * 100) / 100, num = (v) => typeof v === 'number' && Number.isFinite(v); if (sy && sy.extend) sy.extend('s226d', {
      host: () => { const L = lines(), w = W.guest > 0 ? 1 : 0; return L.length || w ? { w, l: L.slice(0, 5).map((P) => [].concat(...P.filter((q, i) => P.length < 4 || i % 3 === 0 || i === P.length - 1).slice(0, 8).map((q) => [q2(q[0]), q2(q[1])]))) } : 0; },
      guest: (v) => { far = null; if (!v || typeof v !== 'object') return; const l = (Array.isArray(v.l) ? v.l : []).slice(0, 5).filter((a) => Array.isArray(a) && a.length >= 4 && a.length <= 16 && a.length % 2 === 0 && a.every(num)); far = { w: v.w === 1, L: l.map((a) => { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i], a[i + 1]]); return P; }) }; },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('nineteen', { step, code, heard, show, takes, LISTS });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { lines, onLine, weighed, dim, bones, show, code, heard, reset, kindOf, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.NINETEEN226 = NINETEEN226;
