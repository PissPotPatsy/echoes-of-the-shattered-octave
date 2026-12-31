// ============================================================
//  weaver226 — Phase 226: the Phantom Weaver: a thread from it to you.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; 25 Dec: "approve all" (Phase 220, 20). It is in none of the four books. Vol II, l.556: "Tethers transfer 50% of
//  incoming damage to the party. It is weaving something. Three years of work. Sable has seen a corner of the pattern and has written
//  that it is a catalogue, and that the names in it are correct, and that some of them belong to people who are not dead yet." The rest
//  is the game's, and its painting's. The acts and the numbers are [PROPOSED].
//
//    It draws a thread out of its own chest, hand over hand, and ties it to everyone it can reach. While it is tied to you, half of
//    every blow it takes, from whomever, lands on you (never your last: it leaves you at 1). It comes for you on its lower legs, and
//    once it has you it stands and holds on, and now and then it reads you in: a name out of your own Ledger, and then your own.
//    The thread will only go so far, and at its full stretch it frays. Hold your blows and back away, at a walk, until it snaps: then its hands are
//    empty, and it gropes in its shroud for another. That is your opening. Only somebody who goes on standing against it is struck.
//    A blade does not cut the thread ("a blade goes through a voice"): a Cutter-Man's line is cut, and this is not a line.
//    It lets a weaverling run now and then, as it did. Its own contact blow, and the slowness that came with it, are gone; the
//    weaverlings keep theirs (js/grove.js enemyHitFx).
//    The approved 1.2 s of bare hands is a single grope, and it makes two: from where a thread snaps it is a second and more back to it.
//
//  How it runs: as js/dirge225.js, with the parts borrowed from OFFICE221.kit, signed in to js/fights225.js. What it is doing is
//  e.m226 = { k, t, dur, ... }, what it has in mind, and whom it has on a thread, e.m226m; neither is saved. What it takes is read off its
//  health once a step, so a companion's blow, a trap's or a Song's comes down the thread like any other. The thread is off you when it
//  snaps, when it dies, when you are put down, on another map, on a load, and when a partner has gone. Nothing is drawn by chance but the
//  harm of its hands, and where a weaverling is let down.
//  Co-op: the host decides. Each of you has a thread of your own; who has one, and how far it has read, are in the extension 's226b'.
//  For the pictures: u runs evenly from 0 to 1 over DUR[k]; with someone tied and nothing else to do, it is { walk: 'walk' }.
//
//  WEAVER226.tied(e, guest) · mine() · show(e) · code(e) · heard(e, n) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const WEAVER226 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined' || typeof UNENDED226 === 'undefined' || !UNENDED226) return null;
  const K = OFFICE221.kit, { blow, heading, also, level, guestTurn, isGuest, say, tellG, toView, ground, SY, sfx, clamp } = K, go = UNENDED226.go;
  const B = {
    len: 4.5, sees: 4, share: 0.5,                                 // how far the thread goes; how near someone must be before it draws one; how much of a blow comes down it
    full: 2.0, frays: 1.5,                                         // and held out this far, for this long, it frays, and parts
    draw: 1.4, tie: 0.5, knots: 0.3, read: 1.0, shake: 0.8, runs: 0.55, grope: 2.4,
    against: 1.15, holds: 1.2, hands: 1.5,                         // near enough to stand against it, how long before its hands find you, and how far they go
    again: 0.6, reads: 3.4, first: 1.2, sheds: 11, speaks: 9, stop: 1.35,
  };
  const TX = {
    draws: 'The Weaver draws a thread out of its own chest, hand over hand. Back away.',
    tied: 'It has tied a thread to you. While it holds, half of every blow it takes is yours. Back away until it snaps.', tied2: 'It has a thread on you again.',
    half: 'Half of that comes back to you down the thread: {0}.', none: 'It ties the thread, and there is nobody on the end of it.',
    snap: 'The thread snaps, and it gropes in its shroud for another. Strike now.', blade: 'Your blade goes through the thread as it would go through a voice. The thread is still there.',
    hands: 'Its bare hands find you.',
  };
  const LISTS = ['draw', 'tie', 'read', 'shake', 'grope'];
  const DUR = { draw: B.draw, tie: B.tie, read: B.read, shake: B.shake, grope: B.grope };
  const st = { ties: 0, snaps: 0, halves: 0, hands: 0, reads: 0, sheds: 0, none: 0 };
  const told = {}, once = (k, fn, or) => { if (!told[k]) { told[k] = 1; fn(); } else if (or) or(); };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('weaver226: ' + k, e); } catch (_) { /* no console */ } } };
  const cam = () => Engine.cam;
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'weaver');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;
  const PS = () => { const ps = K.PS(); return ps && !ps.paused && ps.map === G.mapId ? ps : null; };
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y), whose = () => (guestTurn() ? 'guest' : 'host');

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m226 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return true; };
  const mind = (e) => e.m226m || (e.m226m = { w: 0, shed: 6, voice: 2, vo: 0, read: 0, n: -1, host: false, guest: false, out: { host: 0, guest: 0 }, hp: e.hp, ps: e.p19s });   // until it draws again, lets one run, speaks, reads; how many names it has read; whom it has
  const any = (m) => m.host || m.guest;
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m226g; return f && !(e.stun > 0) ? { k: f.k, dur: DUR[f.k], t: ANIM.T - f.T0 } : null; } return e.m226 && e.state === 'chase' && !(e.stun > 0) ? e.m226 : null; };
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); if (o) return { mv: o.k, u: clamp(o.t / o.dur, 0, 1) }; return bits(e) && !e.dead && !(e.stun > 0) ? { walk: 'walk' } : null; }
  const code = (e) => (e.m226 && e.state === 'chase' ? LISTS.indexOf(e.m226.k) + 1 : 0);
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m226g; if (!k) e._m226g = null; else if (!f || f.k !== k) e._m226g = { k, T0: ANIM.T }; }
  const facing = (e, a) => { e.m222f = a; e.gaze = a; };

  // who is on a thread of its: 1 the host, 2 the guest, on either page
  let far = [];                                                    // on a guest's page: [[who, how many names, x, y], ...]
  const farOf = (e) => { let b = null, bd = 9; for (const q of far) { const d = Math.hypot(q[2] - e.x, q[3] - e.y); if (d < bd) { bd = d; b = q; } } return b; };
  const bits = (e) => { if (isGuest()) { const q = farOf(e); return q ? q[0] : 0; } const m = e.m226m; return m && !e.dead ? (m.host ? 1 : 0) | (m.guest ? 2 : 0) : 0; };
  const tied = (e, guest) => !!(bits(e) & (guest == null ? 3 : guest ? 2 : 1));
  const me = () => (isGuest() ? 2 : 1);
  // the Weaver that has you on a thread, on this page
  const mine = () => { for (const e of G.ents) if (alive(e) && (bits(e) & me())) return e; return null; };

  const ACT = {
    draw(e, o) { if (o.t >= o.dur) act(e, 'tie'); },
    tie(e, o) {
      if (!o.hit && o.t >= B.knots) {
        o.hit = true; const m = mind(e), on = () => { const k = whose(); if (G.dead || m[k] || away(e) > B.len - 0.1 || !level(e) || !los(e.x, e.y, cam().x, cam().y)) return; m[k] = true; m.out[k] = 0; m.read = B.first; o.got = true; st.ties++; once('tied' + k, () => say(TX.tied, 'bad', 4200), () => say(TX.tied2, 'warn', 2000)); }; on(); also(e, on);
      }
      if (o.t >= o.dur) { if (any(mind(e))) e.m226 = null; else { st.none++; say(TX.none, 'good', 2400); act(e, 'grope'); } }
    },
    read(e, o) { if (o.t >= o.dur) e.m226 = null; },
    shake(e, o) { if (!o.hit && o.t >= B.runs) { o.hit = true; st.sheds++; summonOne(e, e.def, true); } if (o.t >= o.dur) e.m226 = null; },
    // its hands are empty: whoever goes on standing against it, they find
    grope(e, o, dt) {
      const n = o.n || (o.n = { host: 0, guest: 0 }), on = () => { const k = whose(); n[k] = away(e) <= B.against && level(e) && !G.dead ? n[k] + dt : 0; if (n[k] >= B.holds && !o.hit) { o.hit = true; st.hands++; if (blow(e, B.hands, e.def.dmg[0], e.def.dmg[1], { mute: true }) === 'hit' && !G.dead) say(TX.hands, 'bad', 2200); } }; on(); also(e, on);
      if (e.m226 === o && o.t >= o.dur) { e.m226 = null; mind(e).w = B.again; }
    },
  };

  function step(e, dt, dist, see) {
    if (!kindOf(e)) return false; const m = mind(e), o = e.m226; e.cool = 1;   // (the game's own blow never comes)
    if (see || any(m)) e.alertT = Math.max(e.alertT, 8);
    m.voice -= dt; if (m.voice <= 0 && dist < 10) { m.voice = B.speaks; say('The Weaver speaks. ' + WEAVER_VOICES[m.vo++ % WEAVER_VOICES.length](G.player), 'voice', 6000); sfx('voice'); }
    if (see) m.shed -= dt; if (o) { o.t += dt; facing(e, heading(e)); ACT[o.k](e, o, dt); return true; }
    if (m.snapped) { m.snapped = false; return act(e, 'grope'); }
    if (m.shed <= 0 && see && e.def.summon) { m.shed = B.sheds; return act(e, 'shake'); }
    if (any(m)) {
      m.read -= dt; if (m.read <= 0) { m.read = B.reads; m.n++; st.reads++; return act(e, 'read'); }
      if (!m[whose()] && PS()) { e.p19t = m.host ? 'host' : 'guest'; e.p19r = 2; }   // (it follows its thread)
      facing(e, heading(e)); return true;                          // (it stands and holds on: so a walk is enough to be out of it)
    }
    m.w -= dt; if (!see && dist > e.def.reach + 0.5) { e.m222f = null; return false; }   // it has lost you: the game's own step looks for you, and never comes within reach
    facing(e, heading(e)); if (see && level(e) && dist <= B.sees && m.w <= 0) { once('draws', () => say(TX.draws, 'warn', 3000)); return act(e, 'draw'); }
    if (dist > B.stop) go(e, cam().x, cam().y, e.def.speed * (e.slowed ? 0.6 : 1), dt);
    return true;
  }
  // before its step: staggered, it drops what it was doing, but not the thread
  function before(e) { const o = e.m226; if (o && (e.stun > 0 || e.state !== 'chase')) { e.m226 = null; mind(e).w = 0.4; } }

  // ---------------------------------------------------------------- the thread
  let flash = 0;                                                   // a blow has just come down it (for the picture)
  // half of what it has just taken, on somebody's own health: no armour, no guard, and never the last of it
  function half(v, guest) {
    const ps = guest ? PS() : null, p = guest ? ps && ps.pp : G.player; if (!p || (guest ? ps.down : G.dead)) return; const d = Math.min(Math.max(1, Math.round(v * B.share)), Math.floor(p.hp) - 1); if (!(d > 0)) return; p.hp -= d; st.halves++;
    const t = TX.half.replace('{0}', d); if (guest) { ps.hurtT = 0.3; tellG(t, 'bad'); return; } flash = 0.25; G.hurtT = 0.25; try { fx('hurt', 220); } catch (e) { /* no picture */ } sfx('hurt'); try { msg(t, 'bad', 1800); } catch (e) { /* no HUD */ }
  }
  // how long it has been held out at its full stretch by this one; too far, or too long, and it goes
  const parts = (m, k, d, dt) => { m.out[k] = d >= B.full ? m.out[k] + dt : 0; return d > B.len || m.out[k] >= B.frays; };
  function threads(e, dt) {
    const m = e.m226m; if (!m) return; if (e.dead || e.hidden) { m.host = m.guest = false; return; }
    if (m.hp > e.hp && m.ps === e.p19s) { const v = m.hp - e.hp; if (m.host) half(v, false); if (m.guest) half(v, true); } m.hp = e.hp; m.ps = e.p19s;   // (when a partner comes or goes its health is measured again: that is no blow)
    if (!any(m)) return; const ps = PS(), hd = (K.PS() || {}).hostDown; let snap = false;
    if (m.host && (G.dead || hd)) m.host = false; if (m.guest && (!ps || ps.down)) m.guest = false;
    if (m.host && parts(m, 'host', Math.hypot(cam().x - e.x, cam().y - e.y), dt)) { m.host = false; snap = true; st.snaps++; try { msg(TX.snap, 'good', 2600); } catch (err) { /* no HUD */ } }
    if (m.guest && parts(m, 'guest', Math.hypot(ps.x - e.x, ps.y - e.y), dt)) { m.guest = false; snap = true; st.snaps++; tellG(TX.snap, 'good'); }
    if (!any(m)) { if (snap) { m.snapped = true; if (e.m226 && e.m226.k !== 'shake') e.m226 = null; } else m.w = 1.5; }
  }
  // a swing at the thread, and not at it
  function swungAt(w, x, y, guest) {
    if (told.blade || !w || w.ranged || w.blunt || w.innate) return; for (const e of G.ents) if (alive(e) && tied(e, guest) && Math.hypot(e.x - x, e.y - y) > (w.reach || 1.4) + 0.4) { told.blade = 1; if (guest) tellG(TX.blade, 'warn'); else try { msg(TX.blade, 'warn', 3600); } catch (err) { /* no HUD */ } return; }
  }

  // ---------------------------------------------------------------- on each page: what is heard and seen
  const still = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  function from(e, fn) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { fn(); } finally { if (on) SPATIAL.current = was; } }
  let had = false;
  function pages(dt) {
    if (flash > 0) flash -= dt; let w = null;
    for (const e of G.ents) { if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null, k = o ? o.k : null; if (alive(e) && (bits(e) & me())) w = e; if (e._m226s === k) continue; e._m226s = k; if (away(e) < 12) from(e, () => { if (k === 'draw') sfx('song', 155, 1.2); else if (k === 'tie') sfx('song', 233, 0.4); else if (k === 'read') sfx('song', 185, 0.9); else if (k === 'grope') sfx('murmur'); }); }
    if (had && !w && !G.dead) sfx('bow'); had = !!w;               // (a string let go)
  }
  const plain = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);   // (drawn as letters, and never put into markup)
  // the name it is reading you in with: one out of your own Ledger if you have any, and then your own
  function nameNow(e) { const n = isGuest() ? (farOf(e) || [])[1] : e.m226m && e.m226m.n; if (!(n >= 0)) return ''; const L = (G.ledger || []).filter((q) => q && q.name); return plain(n % 2 === 0 && L.length ? L[(n / 2) % L.length].name : G.player.name); }
  const partner = () => { if (!isGuest()) { const ps = PS(); return ps ? [ps.x, ps.y] : null; } try { const f = SYNC19.figures()[0]; return f ? [f.x, f.y] : null; } catch (e) { return null; } };
  function line(ctx, e, x, y, own) {
    const a = Math.atan2(y - e.y, x - e.x), d = Math.hypot(x - e.x, y - e.y), A = toView(e.x + Math.cos(a) * 0.22, e.y + Math.sin(a) * 0.22, ground(e.x, e.y) + 0.92); if (!A) return;
    const Z = own ? { x: VW / 2 - 4, y: VIEW_H + 3, depth: 0.4 } : toView(x, y, ground(x, y) + 0.6); if (!Z) return; if (!own) { try { if (Engine.depthAt(clamp(A.x, 0, VW - 1), clamp(A.y, 0, VIEW_H - 1)) < A.depth - 0.6) return; } catch (err) { /* no depth: drawn */ } }
    const slack = clamp(1 - d / B.len, 0, 1), hot = clamp((d - B.full) / (B.len - B.full), 0, 1), shiver = still() ? 0 : hot * 1.2 * Math.sin(ANIM.T * 46), mx = (A.x + Z.x) / 2 + shiver, my = (A.y + Z.y) / 2 + slack * 26 + shiver, wa = clamp(1.6 / Math.max(0.5, A.depth), 0.5, 1.8), wz = own ? 2.2 : clamp(1.6 / Math.max(0.5, Z.depth), 0.5, 1.8), at = (u) => { const v = 1 - u; return [v * v * A.x + 2 * u * v * mx + u * u * Z.x, v * v * A.y + 2 * u * v * my + u * u * Z.y]; };
    const lit = own && flash > 0; for (const [col, k, al] of [['#1d1130', 2.2, 0.55], [lit ? '#ffffff' : hot > 0.02 ? '#f6e6ff' : '#bd97ee', 1, 1]]) { ctx.strokeStyle = col; ctx.globalAlpha = al; let p = [A.x, A.y]; for (let i = 1; i <= 16; i++) { const u = i / 16, q = at(u); ctx.lineWidth = (wa + (wz - wa) * u) * k * (lit ? 1.5 : 1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); p = q; } }
    if (!still()) { ctx.fillStyle = '#f3e4ff'; for (let i = 0; i < 4; i++) { const u = (ANIM.T * 0.35 + i / 4) % 1, q = at(u), r = 0.6 + u * 0.7; ctx.globalAlpha = 0.8; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); } } ctx.globalAlpha = 1;
  }
  function drawName(ctx, e, u) {
    const name = nameNow(e), s = e._screen; if (!name) return; let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (err) { v = null; } const low = v ? 106 : 86, x0 = Math.max(0, v ? v.x0 : 0) + 6, x1 = Math.min(VW, v ? v.x1 : VW) - 6; let px = 14;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = px + 'px "Alegreya SC", serif'; const w = ctx.measureText(name).width; if (w > x1 - x0) { px = Math.max(5, px * (x1 - x0) / w); ctx.font = px + 'px "Alegreya SC", serif'; while (px > 5 && ctx.measureText(name).width > x1 - x0) { px = Math.max(5, px - 0.5); ctx.font = px + 'px "Alegreya SC", serif'; } }   // (some machines set every letter to a whole pixel, and a long name comes out wider than its share)
    const al = still() ? 1 : clamp(Math.min(u / 0.2, (1 - u) / 0.15), 0, 1), y = clamp(s ? s.y0 + (s.y1 - s.y0) * 0.55 : low, low, VIEW_H - 24); ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#05040a'; ctx.fillText(name, VW / 2 + 0.8, y + 0.9); ctx.globalAlpha = al; ctx.fillStyle = '#e6d4fb'; ctx.fillText(name, VW / 2, y); ctx.globalAlpha = 1;
  }
  const behind = (fn) => { if (typeof BODY21 === 'object' && BODY21 && BODY21.under) BODY21.under(fn); else fn(Engine.ctx); };   // behind your own hands, in either view (js/body21.js)
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title' || G.dead) return; const A = G.ents.filter((e) => alive(e) && bits(e)); if (!A.length) return;
    behind((ctx) => paint(ctx, A));
  }
  function paint(ctx, A) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); ctx.lineCap = 'round';
    for (const e of A) { const b = bits(e), o = doing(e); if (b & (3 - me())) { const q = partner(); if (q) line(ctx, e, q[0], q[1], false); } if (b & me()) { line(ctx, e, cam().x, cam().y, true); if (o && o.k === 'read') drawName(ctx, e, clamp(o.t / o.dur, 0, 1)); } }
    ctx.restore();
  }

  function reset() { far = []; flash = 0; had = false; for (const k in told) delete told[k]; try { for (const e of G.ents) if (kindOf(e)) e.m226 = e.m226m = e._m226g = e._m226s = e.m222f = null; } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (alive(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.map && G.player && (G.state === 'play' || G.dead)) { if (!isGuest()) for (const e of G.ents) if (kindOf(e)) threads(e, dt); pages(dt); } } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };
    const _at = attack; attack = function () { const t0 = G.attack.t, r = _at.apply(this, arguments); try { if (!isGuest() && t0 <= 0 && G.attack.t > 0) swungAt(currentWeapon(), cam().x, cam().y, false); } catch (e) { warnOnce('swung', e); } return r; };
    const inp = typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.input;
    if (typeof inp === 'function') PARTNER19.input = function (cmd) { const r = inp.apply(this, arguments); try { const ps = cmd && cmd.t === 'attack' && r && r.ok ? K.PS() : null; if (ps && ps.pp) swungAt(WEAPONS[ps.pp.weapons[ps.pp.weapon]] || WEAPONS.hands, ps.x, ps.y, true); } catch (e) { warnOnce('swung', e); } return r; };
    const sy = SY(), q2 = (v) => Math.round(v * 10) / 10;
    if (sy && sy.extend) sy.extend('s226b', {
      host: () => { const L = []; for (const e of G.ents) if (alive(e) && bits(e) && L.length < 3) L.push([bits(e), e.m226m.n, q2(e.x), q2(e.y)]); return L.length ? L : 0; },
      guest: (v) => { far = (Array.isArray(v) ? v : []).slice(0, 3).filter((a) => Array.isArray(a) && a.length === 4 && a.every((x) => typeof x === 'number' && Number.isFinite(x))); },
    });
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('weaver', { step, code, heard, show, open: (e) => !!e.m226 && e.m226.k === 'grope', LISTS });   // (Phase 230) groping for another thread, it stands open
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { tied, mine, nameNow, show, code, heard, reset, kindOf, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.WEAVER226 = WEAVER226;
