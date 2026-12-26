// ============================================================
//  dirge225 — Phase 225: the Dirge, which never strikes. It sings.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; "consult the lore and
//  build off of that"; 25 Dec (17:39): "yes change the dirge so it ends on the plates name". The foe is ours ("a Cacophony made of
//  three hundred years of eaten funeral songs"), and the office it sings is the books' (Book One, l.6044 to 6092). Every rule and
//  number here is [PROPOSED].
//
//    It has no claw. It drifts, toward the last voice raised ("a mouth that goes toward a voice", Book One, l.6080), and stops while
//    it sings. A line, and a line, and then a silence where the third should be ("Every third line missing", js/party.js, Lyra). In a
//    line your voice runs out of you if you stand near it. Any Song of yours sung across a line breaks it off, and it must begin
//    again from the first. Any Song, or the Murmur even, sung into the silence is the line it lacks: it sinks, open, and a blow
//    counts twice. Answered three times it has its answer, and comes apart without a blow ("a hole will take a song the way dry
//    ground takes rain", l.5890). Three silences that nobody fills, and it goes on to the third part: "The naming. She lifted her
//    chin and sang her father's name into the dark four times, which is what the naming is" (l.6080). It is your name. At the fourth
//    it takes hold of you. A Song across it, a wall, or enough ground between you, and it does not.
//    It has health enough (115, js/data.js; 24 before) that a sword alone needs until about the second silence, so that it is heard.
//    With nothing to sing with (no voice, a Hushwarden's ring, the Deacon's bell) a blow in the silence counts twice, so there is
//    always an answer. The Falling Fifth is a Song like the rest, and holds it besides: held, and then from the first line again. The tower bell ends it (js/coda.js).
//
//  How it runs: as js/quiet224.js, with the same borrowed parts (OFFICE221.kit), signed in to js/fights225.js. What it is doing is
//  e.m225 = { k, t, dur, n }, what it has in mind e.m225m; neither is saved. Its state is its own and nothing hangs on you, so nothing
//  can be left behind: the name on the screen is only there while a Dirge is naming. js/game.js castSong and js/partner19.js
//  partnerSong tell sung() of every Song. Nothing is drawn by chance but the harm of the fourth naming.
//  Co-op: the host decides. The act goes in the foe's five bits; whose name it is, in the extension 's225b'. Either of you may answer.
//
//  DIRGE225.sung(id, x, y, guest) · naming() · show(e) · code(e) · heard(e, n) · mute(guest) · open(e, guest) · B · TX · LISTS · DUR · st · reset()
// ============================================================
'use strict';

const DIRGE225 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit || typeof FIGHTS225 === 'undefined') return null;
  const K = OFFICE221.kit, { heading, level, guestTurn, isGuest, say, tellG, unguarded, SY, sfx, clamp } = K;
  const B = {
    line: 2.4, lines: 2, gap: 1.2, broke: 2.5, answers: 3, gaps: 3, say: 0.8, sayings: 4, answered: 1.6,
    near: 3.2, drain: 2.4,                                         // how near a line drinks your voice, and how fast
    begins: 4.5, hears: 8, names: 6,                               // how near it begins to sing at you, hears a Song, and can take hold of a name
    dmg: [8, 14], half: 0.5,                                       // the fourth naming: harm, and the share of your voice that goes with it
    between: 1.2, breath: 0.8, after: 2,                           // seconds between verses; after it is broken off, or opened; after the naming
    pace: 0.7, stop: 1.2, voice: 8, off: 3.5,                      // how fast it finds someone silent, how close it comes, how long it goes toward a voice, how far it keeps from glass and from the Root note
    least: 8,                                                      // the least voice a Song asks for
    ear: 9,                                                        // how far off its song is sounded
  };
  const TX = {
    line: 'The Dirge sings a funeral office over you, and your voice runs out of you into the mourning.',
    over: 'You sing across it. It loses its place, and must begin again from the first line.',
    broke: 'Your note goes into the silence, where the line should be, and it folds up round it.', open: 'It is open, and the blow counts twice.',
    gap: 'It stops, and waits. There is a line missing. Sing into the silence.', gapMute: 'It stops, and waits. There is a line missing, and you have no voice to give it. Strike now.',
    naming: 'Nobody has given it the line. It bows, and begins to sing your name.', namingP: 'The Dirge has begun to sing your partner\'s name.',
    named: 'Four times, which is what the naming is. The Dirge has your name in its mouth, and half your voice goes with it.',
    off: 'Your voice goes over your name, and it loses hold of it.', unheard: 'It sings a name into the dark four times, and nobody is there to answer to it.', src: 'Your own name',
    answered: 'It has the line, and it stops singing.',
    last: 'The Dirge has its answer. It comes apart in the air a thread at a time, and makes no sound.',
  };
  const LISTS = ['line', 'gap', 'broke', 'naming', 'answered'];
  const DUR = { line: B.line, gap: B.gap, broke: B.broke, naming: B.say * B.sayings, answered: B.answered };
  const st = { lines: 0, gaps: 0, over: 0, answers: 0, done: 0, namings: 0, named: 0, unheard: 0 };
  const told = {}, once = (k, fn) => { if (!told[k]) { told[k] = 1; fn(); } };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('dirge225: ' + k, e); } catch (_) { /* no console */ } } };
  const cam = () => Engine.cam;
  const kindOf = (e) => !!(e && e.kind === 'enemy' && e.def && e.def.own === 'dirge');
  const alive = (e) => kindOf(e) && !e.dead && !e.hidden;

  // ---------------------------------------------------------------- what it is doing
  const act = (e, k, o) => { e.m225 = Object.assign({ k, t: 0, dur: DUR[k] }, o || {}); return true; };
  const mind = (e) => e.m225m || (e.m225m = { w: 0, miss: 0, ans: 0, sang: 0 });   // seconds until it begins again; silences nobody filled; times answered; since it last said what it does to you
  const rest = (e, s) => { e.m225 = null; mind(e).w = s; };
  const held = (e) => e.stun > 0 || !!e._p12netEnt;
  const doing = (e) => { if (e.dead) return null; if (isGuest()) { const f = e._m225g; return f && !held(e) ? { k: f.k, t: ANIM.T - f.T0 } : null; } return e.m225 && e.state === 'chase' && !held(e) ? e.m225 : null; };
  const second = (o) => o.k === 'line' && (isGuest() ? o.t >= B.line : o.n > 1);
  const two = () => { try { return Object.values(MOVES221.FIGS).some((F) => F.sheet.sprite === 'dirge' && F.MOVES.line2); } catch (e) { return false; } };   // (js/figs225b.js may have the second line as a picture of its own)
  function show(e) { if (!kindOf(e)) return null; const o = doing(e); if (!o) return null; const d = DUR[o.k]; return { mv: second(o) && two() ? 'line2' : o.k, u: o.k === 'line' ? (o.t % d) / d : clamp(o.t / d, 0, 1) }; }
  const code = (e) => (e.m225 && e.state === 'chase' ? LISTS.indexOf(e.m225.k) + 1 : 0);
  function heard(e, n) { const k = LISTS[n - 1] || null, f = e._m225g; if (!k) e._m225g = null; else if (!f || f.k !== k) e._m225g = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- hearing, and singing
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  // is every sound stopped here? (a Hushwarden's ring, the Deacon's bell)
  function hushed(x, y, guest) { try { return OFFICE221.hushed(x, y) || !!(typeof QUIET224 !== 'undefined' && QUIET224 && QUIET224.hushed(x, y, guest)); } catch (e) { return false; } }
  // can the one it is after hear it?
  const hears = (e, r) => away(e) <= r && !hushed(cam().x, cam().y, guestTurn()) && los(e.x, e.y, cam().x, cam().y);

  const whose = () => (guestTurn() ? 'guest' : 'host');
  // has this one nothing to sing with? No voice left for any Song, or no sound to be made here
  function mute(guest) {
    const ps = guest ? K.PS() : null, p = guest ? ps && ps.pp : G.player, x = guest ? ps && ps.x : cam().x, y = guest ? ps && ps.y : cam().y; if (!p) return false;
    if (hushed(x, y, guest) || (!guest && (G.mutedT > 0 || silent()))) return true;
    let least = 1e9; for (const id of p.songs || []) { const s = SONGS[id]; if (s && s.cost > 0) least = Math.min(least, s.cost); }
    if (p.voice < Math.min(least, B.least)) return true;
    for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && e.def.quiet && dist2(e.x, e.y, x, y) < 16) return true;   // (a Quiet eats the air: js/game.js castSong)
    return false;
  }
  const silent = () => { try { return KIT12.playerSilent(); } catch (e) { return false; } };   // a Quiet let out of its jar (js/kit12.js)

  const SONG = {
    line(e, o, dt) {
      if (hears(e, B.near)) {
        const p = G.player, m = mind(e); p.voice = Math.max(0, p.voice - B.drain * dt); m.sang -= dt;
        if (m.sang <= 0) { m.sang = 9; say(TX.line, 'warn', 3500); }
      }
      if (o.t < o.dur) return; st.lines++; if (o.n < B.lines) act(e, 'line', { n: o.n + 1 }); else act(e, 'gap');
    },
    gap(e, o) {
      if (hears(e, B.begins)) once('gap', () => say(mute(guestTurn()) ? TX.gapMute : TX.gap, 'warn', 3600));
      if (o.t < o.dur) return; st.gaps++; const m = mind(e); if (hears(e, B.names)) m.miss++;   // (a silence nobody could hear is held against nobody)
      if (m.miss >= B.gaps && hears(e, B.names) && !all().some((q) => q.m225 && q.m225.k === 'naming')) { st.namings++; m.miss = 0; act(e, 'naming', { who: whose() }); if (guestTurn()) K.say2(TX.namingP, 'warn'); say(TX.naming, 'bad', 3200); } else rest(e, B.between);
    },
    // the third part: the name of the one it is after, four times. The fourth takes hold
    naming(e, o) {
      if (o.who !== whose()) { rest(e, B.breath); return; } if (K.PS()) { e.p19t = o.who; e.p19r = 1; }   // (it does not begin with one name and end with another)
      if (!o.hit && o.t >= B.say * (B.sayings - 1)) {
        o.hit = true; if (!hears(e, B.names)) { st.unheard++; say(TX.unheard, 'good', 2800); } else {
          st.named++; const p = G.player; p.voice *= 1 - B.half; o.took = true; unguarded(() => damagePlayer(rndi(B.dmg[0], B.dmg[1]), TX.src));   // (no shield keeps a name out)
        }
      }
      if (e.m225 === o && o.t >= o.dur) { rest(e, B.after); if (o.took && !G.dead) say(TX.named, 'bad', 3600); }   // (said when the name has gone from the screen, and not across it)
    },
    broke(e, o) { if (o.t >= o.dur) rest(e, B.breath); },
    answered(e, o) { if (o.t >= o.dur && !e.m225d) { e.m225d = true; done.push(e); } },
  };
  const done = [];                                                 // those that have their answer: gone at the end of the step, for the host, whoever sang it (js/game.js killEnemy)
  let V = null;                                                    // the last voice raised: where, and for how long it still goes toward it
  const all = () => { const L = []; for (const e of G.ents) if (alive(e) && e.state === 'chase') L.push(e); return L; };
  // a Song, or the Murmur, has been sung at (x, y), by you or (guest) by your partner
  function sung(id, x, y, guest) {
    if (isGuest() || !G.ents) return; if (id !== 'murmur') V = { x, y, t: B.voice }; const low = id === 'murmur', to = (t) => { if (guest) tellG(t, 'good'); else { try { msg(t, 'good', 3200); } catch (e) { /* no HUD */ } } };
    for (const e of all()) {
      if (Math.hypot(e.x - x, e.y - y) > B.hears) continue; const o = e.m225, m = mind(e); if (!o) continue;
      if (o.k === 'gap') { st.answers++; m.ans++; m.miss = 0; act(e, m.ans >= B.answers ? 'answered' : 'broke'); to(m.ans >= B.answers ? TX.answered : TX.broke); }
      else if (o.k === 'naming' && !low && !o.hit) { rest(e, B.breath); to(TX.off); }
      else if (o.k === 'line' && !low) { st.over++; rest(e, B.breath); to(TX.over); }   // (any Song, the Falling Fifth too: "any Song of yours sung over it stops it and it must begin again from the first line", Phase 220, 16. The Murmur is no Song: it costs nothing, and is too low to stop a line; in the silence it is heard)
    }
  }

  // ---------------------------------------------------------------- open: a blow counts twice
  const open = (e, guest) => alive(e) && !!e.m225 && (e.m225.k === 'broke' || (e.m225.k === 'gap' && mute(guest)));   // (or in the silence, for one with nothing to sing with)
  // while fn deals its blow, one that is open stands at half of what it has: so every rule of a blow, and of a kill, is the game's own
  let within = false;
  function doubled(guest, fn) {
    if (within || isGuest() || !G.ents) return fn(); const L = G.ents.filter((e) => open(e, guest)); if (!L.length) return fn();
    const was = L.map((e) => e.hp); for (const e of L) e.hp /= 2; within = true;
    try { return fn(); } finally { within = false; L.forEach((e, i) => { const hit = e.hp < was[i] / 2 - 1e-9; if (!e.dead) e.hp *= 2; if (hit && !e.dead) { if (guest) tellG(TX.open, 'good'); else say(TX.open, 'good', 1600); } }); }
  }

  // ---------------------------------------------------------------- the name on the screen
  let far = 0;                                                     // on a guest's page: whose name it is, as the host sent it (1 the host's, 2 the guest's)
  const plain = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);   // (drawn as letters, and never put into markup; as long as a name may be, js/game.js cleanName)
  // who is being named, on either page: [{ e, n: the saying it has got to, mine, name }]
  function naming() {
    const L = []; if (!G.ents || !G.map) return L; const g = isGuest(), ps = K.PS();
    for (const e of G.ents) {
      if (!alive(e)) continue; const o = doing(e); if (!o || o.k !== 'naming' || (g && !far)) continue; const guest = g ? far === 2 : o.who === 'guest', mine = guest === g;
      let name = ''; try { name = mine ? OFFICE221.nameOf(G.player) : g ? SYNC19.hostName() : ps && ps.pp && ps.pp.name; } catch (err) { /* nobody */ }
      L.push({ e, n: clamp(Math.floor(o.t / B.say) + 1, 1, B.sayings), u: clamp(o.t % B.say / B.say, 0, 1), over: o.t >= DUR.naming, mine, name: plain(name) });
    }
    return L;
  }
  const still = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  // the part of the view that can be seen (a phone shows less of it than its height: js/phone131.js)
  const seen = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { phone: !!v, x0: Math.max(0, v ? v.x0 : 0) + 2, x1: Math.min(VW, v ? v.x1 : VW) - 2, y0: Math.max(0, v ? v.y0 : 0) + 2, y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  const HEAD = 0.3;                                                // how much of it, from the top, is the ring of faces: the ring is the sign, and nothing is written over it
  // the names stand on its breast, under the ring, the last of them the plainest and the others sinking away below it: clear of the lines
  // of words at the top of the view, and of its own name at the foot
  function drawName(ctx, q) {
    if (!q.name || q.over) return; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let px = q.mine ? 15 : 10; const font = () => { ctx.font = px + 'px "Alegreya SC", serif'; }; font();
    const v = seen(), s = q.e._screen, w = ctx.measureText(q.name).width, most = v.x1 - v.x0 - 12, row = px * 0.8, low = v.phone ? 106 : 86, y0 = clamp(s ? s.y0 + (s.y1 - s.y0) * HEAD + px * 0.6 : 0, low, Math.max(low, VIEW_H - 24 - row * 3));   // (on a phone, a foe's own name is under the middle of the view, js/phone131.js)
    if (w > most) { px = Math.max(5, px * most / w); font(); }
    for (let i = 1; i <= q.n; i++) {
      const back = q.n - i, in_ = back || still() ? 1 : clamp(q.u / 0.25, 0, 1), y = y0 + back * row - (back && !still() ? 0 : (1 - in_) * 4), al = (back ? 0.6 / back : in_) * (q.mine ? 1 : 0.7);
      ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#05040a'; ctx.fillText(q.name, VW / 2 + 0.8, y + 0.9); ctx.globalAlpha = al; ctx.fillStyle = back ? '#b9b3c9' : i === B.sayings ? '#f3d9a4' : '#e9e4f2'; ctx.fillText(q.name, VW / 2, y);
    }
    ctx.globalAlpha = 1;
  }
  // where the mark of the verse goes: over it, clear of all that is painted; too near for that, at its shoulder, on whichever side there is room
  function seat(s, w, h, v) {
    const x = clamp((s.x0 + s.x1) / 2 - w / 2, v.x0, v.x1 - w); if (s.y0 - 3 - h >= v.y0) return [x, s.y0 - 3 - h];
    const y = clamp(s.y0 + (s.y1 - s.y0) * 0.12, v.y0, v.y1 - h), r = s.x1 + 3; return r + w <= v.x1 ? [r, y] : [Math.max(v.x0, s.x0 - 3 - w), y];
  }
  // three strokes by its head, as the lines of a verse: two that fill as they are sung, and one that stays open. The song can be read with the sound off
  function drawVerse(ctx, e, o) {
    const s = e._screen; if ((o.k !== 'line' && o.k !== 'gap') || !s) return; const c = cam(), d = Math.hypot(e.x - c.x, e.y - c.y), v = seen(); if (d > B.ear || s.x1 < v.x0 || s.x0 > v.x1 || s.y0 > v.y1) return;
    try { const X = clamp((s.x0 + s.x1) / 2, 0, VW - 1), Y = clamp(s.y0 + (s.y1 - s.y0) * 0.2, 0, VIEW_H - 1); if (Engine.depthAt(X, Y) < d * 0.7 - 0.5) return; } catch (err) { /* no depth: drawn */ }   // (something stands before it)
    const n = o.k === 'gap' ? 3 : second(o) ? 2 : 1, u = o.k === 'gap' ? 1 : clamp((o.t % B.line) / B.line, 0, 1), w = clamp(30 / Math.max(1, d), 10, 16), h = Math.max(1.6, w * 0.13), [X, Y0] = seat(s, w + 3, h * 7 + 3, v), x = X + 1.5, y = Y0 + 1.5;
    ctx.fillStyle = 'rgba(6,5,12,.5)'; ctx.fillRect(X, Y0, w + 3, h * 7 + 3);
    for (let i = 1; i <= 3; i++) {
      const Y = y + (i - 1) * h * 3; if (i < 3) { ctx.fillStyle = 'rgba(190,184,210,.3)'; ctx.fillRect(x, Y, w, h); const k = i < n ? 1 : i === n ? u : 0; if (k > 0) { ctx.fillStyle = '#c9c2dc'; ctx.fillRect(x, Y, w * k, h); } continue; }
      ctx.strokeStyle = n === 3 ? '#f3d9a4' : 'rgba(190,184,210,.4)'; ctx.lineWidth = n === 3 ? 1.1 : 0.6; ctx.strokeRect(x, Y, w, h);
    }
  }
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title' || G.dead) return; const ctx = Engine.ctx; let on = false; const open_ = () => { if (!on) { on = true; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); } };
    for (const e of G.ents) if (alive(e)) { const o = doing(e); if (o) { open_(); drawVerse(ctx, e, o); } }
    if (on) { for (const q of naming()) drawName(ctx, q); ctx.restore(); }
  }

  // ---------------------------------------------------------------- to the ear
  // the notes of the office as the game has them (the minor of js/score.js's boss_requiem, on 116; the close of js/coda.js, 138, 116,
  // 98): two lines that come down and do not land, and nothing where the third should bring them home. [when, Hz, how long]
  const NOTES = { line1: [[0, 174, 0.9], [0.8, 155, 0.6], [1.3, 138, 1.1]], line2: [[0, 155, 0.9], [0.8, 138, 0.6], [1.3, 130, 1.1]],
    naming: [[0, 116, 0.7], [0.8, 130, 0.7], [1.6, 138, 0.7], [2.4, 174, 0.9]], answered: [[0, 138, 0.8], [0.6, 116, 1.4]] };
  // each page sounds its own, from where the one who hears it stands (js/spatial-audio.js), and counts by the act and not by the clock:
  // held, it stops, and goes on
  function hum() {
    for (const e of G.ents) {
      if (!kindOf(e)) continue; const o = alive(e) ? doing(e) : null; if (!o) { if (!alive(e) || !held(e)) e._m225s = null; continue; }
      const key = o.k === 'line' ? (second(o) ? 'line2' : 'line1') : o.k, N = NOTES[key]; if (!e._m225s || e._m225s.key !== key) e._m225s = { key, i: 0 };
      if (!N) continue; const q = e._m225s, t = o.k === 'line' ? o.t % B.line : o.t;
      while (q.i < N.length && t >= N[q.i][0]) { const [, hz, d] = N[q.i++]; if (away(e) <= B.ear) sound(e, hz, d); }
    }
  }
  function sound(e, hz, d) { let was = null, on = false; try { was = SPATIAL.current; SPATIAL.current = e; on = true; } catch (err) { /* not placed */ } try { sfx('song', hz, d); } finally { if (on) SPATIAL.current = was; } }

  // ---------------------------------------------------------------- how it goes
  const facing = (e, a) => { e.m222f = a; e.gaze = a; };
  function drift(e, a, k, dt) { const s = e.def.speed * k * (e.slowed ? 0.6 : 1) * dt; facing(e, a); return moveWithSlide(e, Math.cos(a) * s, Math.sin(a) * s, e); }
  function step(e, dt, dist, see) {
    if (!kindOf(e)) return false; const m = mind(e), o = e.m225, a = heading(e);
    e.cool = 1;                                                    // (the game's own blow never comes)
    if (o) { o.t += dt; facing(e, a); SONG[o.k](e, o, dt, dist, see); return true; }
    if (m.w > 0) m.w -= dt;
    // it keeps off glass and the Root note, as the rest of the Cacophony does (js/game.js), and sings from where it is
    const p = G.player, fear = (p.glassed && G.glassLock <= 0) || G.rootWard > 0;
    if (fear && dist < B.off) { drift(e, a + Math.PI, 1, dt); facing(e, a); } else if (see) { if (dist > (fear ? B.off + 0.3 : B.stop) || !level(e)) { const v = !fear && V && Math.hypot(V.x - e.x, V.y - e.y) > 0.8 ? V : null; drift(e, v ? Math.atan2(v.y - e.y, v.x - e.x) : a, v ? 1 : B.pace, dt); } } else if (dist > e.def.reach + 0.5) { e.m222f = null; return false; }   // it has lost you: the game's own step looks for you, and never comes within reach
    if (!(m.w > 0) && see && dist <= B.begins && !(fear && dist < B.off)) act(e, 'line', { n: 1 });
    return true;
  }
  // before its step. Held (a net, any stagger), it keeps its place in the song; but it does not stay open for that
  function before(e, dt) { const o = e.m225; if (!o) return; if (e.state !== 'chase') { e.m225 = null; return; } if (held(e) && (o.k === 'broke' || o.k === 'answered')) { o.t += dt; SONG[o.k](e, o); } }
  function tick(dt) {
    if (V && (V.t -= dt) <= 0) V = null; hum();
    while (done.length) { const e = done.shift(); if (!e.dead && G.ents.indexOf(e) >= 0) { st.done++; killEnemy(e, false); } }
  }

  function reset() { done.length = 0; V = null; far = 0; for (const k in told) delete told[k]; try { for (const e of G.ents) if (kindOf(e)) { e.m225 = e.m225m = e._m225g = e._m225s = e.m222f = null; e.m225d = false; } } catch (err) { /* no world */ } }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e, dt) { if (alive(e)) { try { before(e, dt); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.state === 'play' && G.map && G.player) tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _at = attack; attack = function () { return doubled(false, () => _at.apply(this, arguments)); };
    const _ph = typeof partyHit === 'function' ? partyHit : null; if (_ph) partyHit = function () { return doubled(false, () => _ph.apply(this, arguments)); };
    // co-op: the guest's own swing at one that is open; and whose name it is
    if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _in = PARTNER19.input; PARTNER19.input = function (cmd) { return cmd && cmd.t === 'attack' ? doubled(true, () => _in.apply(this, arguments)) : _in.apply(this, arguments); }; }
    const sy = SY(); if (sy && sy.extend) sy.extend('s225b', { host: () => { for (const e of G.ents) if (alive(e) && e.state === 'chase' && e.m225 && e.m225.k === 'naming') return e.m225.who === 'guest' ? 2 : 1; return 0; }, guest: (v) => { far = v === 1 || v === 2 ? v : 0; } });
    const _dh = drawHUD; drawHUD = function () { const r = _dh.apply(this, arguments); try { draw(); } catch (e) { warnOnce('draw', e); } return r; };
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
  }
  FIGHTS225.add('dirge', { step, code, heard, show, LISTS, last: (e) => (e.m225d ? TX.last : null) });
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { sung, naming, mute, open, show, code, heard, reset, kindOf, B, TX, LISTS, DUR, st };
})();
if (typeof window !== 'undefined') window.DIRGE225 = DIRGE225;
