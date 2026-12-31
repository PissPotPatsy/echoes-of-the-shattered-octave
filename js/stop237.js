// ============================================================
//  stop237 — Phase 237 (30 Dec 2026): the close of the office, when the wrong one is stopped (Book One, l.6348 to 6382); and below it, SIDE237,
//  the calmed Aegis at your side in Part Four, and what is found in the camp after.
//
//  "There are two lines to the close. The upper one goes up, and waits, and the lower comes in beneath it and takes the weight. Lyra sang the upper one.
//  Where the other should have come in she stopped, and left it room, to the beat, and went on."
//  In her boots, past the last lamp: you sing the upper line, and stop, and leave it room; twice it leans in over the lamps and draws back; the third time it
//  comes over them. Then Kaelen does not come. The Aegis has him by the arm, because it hears two singers. The thing lays its hand along her cheek, and
//  her left side is gone (js/ear237.js). It sings her line for her, better than she can. The bronze head goes from one to the other. The last line is yours,
//  and at the end of it the choice: leave the room, and look at him. "The great hand opened."
//    Two things to do, and both are hers: sing, and stop. Nothing here is a slip and nothing can be lost by being slow; stuck, it is said again what
//    to do, and after that it plays itself.
//    THE AEGIS NEVER FOLLOWED [PROPOSED]: nobody catches his arm. His ribs, that "folded him over it" (l.6364), do it by themselves, six yards into the run;
//    he is down on one knee, and it is he who hears two of her. The same last line, the same room, and it is Kaelen she looks at.
//
//  How: Phase 229's figures (js/pair229.js ring) read one number, G.flags.ring_w, the seconds left to the blow, and js/coda.js asks close(dt, w) for it. It is
//  held still here while the beats are played, and let run when they are done; where they stand and what they do at each second is theirs, unchanged.
//  Without js/boots125.js it goes by itself. Nothing of it is saved (a save in it starts at the lamps, as ever). Co-op: the host's; the lines go across.
//  Flag: p237_ring (1 you looked at him yourself, 2 it was played for you). No random number. Every length is [PROPOSED].
// ============================================================
'use strict';

const STOP237 = (function () {
  const TEXTS = [], S_ = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('stop237: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags && !!G.map, F = () => G.flags;
  // the book's lines (Book One; in brackets where they are)
  const TX = {
    two: S_('There are two lines to the close. The upper one goes up, and waits, and the lower comes in beneath it and takes the weight.'),   // 6348
    room: S_('Where the other should have come in she stopped, and left it room, to the beat, and went on.'),
    pupil: S_('It is the first mistake a pupil makes. It would have set the teeth on edge of any second voice in the Reach.'),   // 6350
    lean: S_('She watched it try. The crawling edge of it leaned in over the lamps they had set round her, and drew back.'),   // 6356
    left: S_('"Lark," it said. "Lark, you\'ve left—"'),   // 6352
    again: S_('She went up again, and waited.'),   // 6354
    mouth: S_('It was a mouth, and it went toward a voice; but there was one thing it went to harder, and that was the place where its own voice ought to have been and was not.'),   // 6356
    over: S_('At the third entry it came in. It came a fifth below, warm and hoarse, a little late, as he always was, and it came over the lamps to do it, and it was standing in front of her.'),
    kael: S_('Now, she thought. Kael.'), nothing: S_('Nothing came.'),   // 6358, 6360
    see: S_('She could see him. She could see him through its shoulder. He had gone round by the trees while it sang, and he had got six yards into his run, and nine feet of bronze had stepped out from between the willows and stood in his way.'),   // 6362
    arm: S_('It had its hand shut on the glass arm above the elbow. There were two people singing in that clearing, and there was a man running at one of them with his fist up, and it had been told what to do about that a long time ago.'),
    pulled: S_('Kaelen pulled, once, and his ribs folded him over it. He did not shout. If he shouted the thing would go. He looked at her across the wet moss, and she saw that he had no more idea what to do than she had.'),   // 6364
    cheek: S_('It put up its hand then. It had the place where a hand would be, and it laid that along her cheek, as he used to when she was small and hot, and the side of her face went away.'),   // 6366
    half: S_('She sang the next word. Half of it came out of her mouth, and the other half came out of its.'),   // 6368
    horrible: S_('So that was how it was done. It did not even hurt. She went on with what was left to go on with, and the noise that made was horrible, and the thing heard that it was horrible, and helped.'),   // 6370
    hers: S_('It left the lower line and came up on to hers. It sang it for her, over the top of her, in her own whole voice, as she would have sung it two summers ago in the churchyard with the sun on the stones, and it was so beautiful that her eyes stung.'),
    tick: S_('Tick.'), head: S_('The bronze head had come round. The lilac light went to the thing in front of her, and it went to her, and back.'),   // 6372, 6374
    perfect: S_('There were two of her again. One of them was perfect. The other sounded like a gate. And only one of them had ever stood in a doorway in front of him with her arms out.'),
    ticktick: S_('Tick-tick.'), field: S_('She had seen that look before, on a small white face, turning, in the middle of a wet field.'),   // 6376, 6378
    last: S_('She had no breath to whistle with. She sang the last line in what voice she had,'),   // 6380
    looked: S_('and at the end of it, where the other should come in, she left the room, and looked at him.'), opened: S_('The great hand opened.'),   // 6382
    // without the Aegis [PROPOSED]
    seeNo: S_('She could see him. She could see him through its shoulder. He had gone round by the trees while it sang, and he had got six yards into his run, and his ribs had folded him over. He was down on one knee in the wet moss with the glass arm under him.'),
    pulledNo: S_('He did not shout. If he shouted the thing would go. He looked at her across the wet moss, and she saw that he had no more idea what to do than she had.'),
    headNo: S_('He had got his head up. There were two of her. One of them was perfect. The other sounded like a gate. He had one blow in him, and he could not tell, through it, where it stopped and she began.'),
    openedNo: S_('He got up.'),
    // what may be done
    sing: S_('Sing the upper line'), singHint: S_('hold'), leave: S_('Leave it room'), leaveHint: S_('stop singing'), go: S_('Go on singing'), next: S_('Sing the next word'), lastLine: S_('Sing the last line'),
    look: S_('Leave the room, and look at him'), lookHint: S_('stop singing, and turn to him'),
  };
  const B = { out: 2.6, lean: 1.75, front: 1.2, in: 2.2, aside: 0.42, park: 2.42, touch: 2.2, noStart: 1.2, noPark: 0.86, stuck: 5, auto: 9, autoLook: 12, face: 0.3, dwell: 0.6 };

  // the beats: say [[seconds in, a line]], min (the least it lasts), and what it asks: sing (seconds of it), room (seconds of none), look
  const HEAD = [
    { k: 'up1', say: [[0, 'two']], min: 3.2, sing: 1.5, ask: 'sing', hint: 'singHint' }, { k: 'room1', say: [[0.2, 'room']], min: 3, room: 0.9, ask: 'leave', hint: 'leaveHint' },
    { k: 'up2', say: [[0, 'pupil']], min: 3.2, sing: 1.5, ask: 'sing', hint: 'singHint' }, { k: 'room2', say: [[0.2, 'lean'], [4, 'left']], min: 6.2, room: 0.9, ask: 'leave', hint: 'leaveHint' },
    { k: 'up3', say: [[0, 'again']], min: 2.6, sing: 1.5, ask: 'sing', hint: 'singHint' }, { k: 'room3', say: [[0.2, 'mouth'], [5, 'over']], min: 9.5, room: 0.9, ask: 'leave', hint: 'leaveHint' },
  ];
  const TAIL = [
    { k: 'cheek', say: [[0.3, 'cheek']], min: 6 }, { k: 'half', say: [[0, 'half']], min: 4, sing: 1.2, ask: 'next', hint: 'singHint' },
    { k: 'hers', say: [[0, 'horrible'], [5.6, 'hers']], min: 12, sing: 2.5, ask: 'go', hint: 'singHint' },
  ];
  const WITH = HEAD.concat([
    { k: 'kael', say: [[0, 'kael'], [2.6, 'nothing']], min: 4.6 }, { k: 'held', say: [[0, 'see'], [5.2, 'arm'], [10.8, 'pulled']], min: 16 }], TAIL, [
    { k: 'tick', say: [[0, 'tick'], [1.5, 'head'], [6.4, 'perfect'], [12, 'ticktick'], [13.4, 'field']], min: 17 },
    { k: 'last', say: [[0, 'last']], min: 3.2, sing: 1.8, ask: 'lastLine', hint: 'singHint' }, { k: 'look', say: [], min: 0.3, room: 0.3, look: true, ask: 'look', hint: 'lookHint' }, { k: 'open', say: [[0, 'looked'], [3.4, 'opened']], min: 3.5 }]);
  const WITHOUT = HEAD.concat([
    { k: 'kael', say: [[0, 'kael'], [2.6, 'nothing']], min: 4.6 }, { k: 'held', say: [[0, 'seeNo'], [6.4, 'pulledNo']], min: 12 }], TAIL, [
    { k: 'tick', say: [[0, 'headNo']], min: 7 },
    { k: 'last', say: [[0, 'last']], min: 3.2, sing: 1.8, ask: 'lastLine', hint: 'singHint' }, { k: 'look', say: [], min: 0.3, room: 0.3, look: true, ask: 'look', hint: 'lookHint' }, { k: 'open', say: [[0, 'looked'], [2, 'openedNo']], min: 2.9 }]);

  const S = { on: false, done: false, i: 0, t: 0, said: 0, sung: 0, still: 0, eyes: 0, r: B.out, L: null, stuck: 0, auto: false, own: true, gaze: 0, fold: false, wash: 0, her: 0, its: 0, clock: 0 };
  const boots = () => { try { return typeof BOOTS125 === 'object' && !!BOOTS125 && BOOTS125.active() === 'coda'; } catch (e) { return false; } };
  const live = () => S.on, played = () => S.done, beat = () => (S.on && S.L ? S.L[S.i] : null);
  const singing = () => { try { return boots() && !!(BOOTS125.S.input.song || BOOTS125.S.input.use); } catch (e) { return false; } };
  const say = (t) => { try { if (boots()) BOOTS125.coda.caption(t); else msg(t, 'voice', 7000); } catch (e) { warnOnce('say', e); } };
  const ringer = (sp) => (G.ents || []).find((e) => e && e.m229ring && e.sprite === sp) || null;
  const bronze = () => !!(F().aegis_follow && Engine.sprites.aegis), target = () => ringer(bronze() ? 'aegis' : 'kaelen');

  function begin() { Object.assign(S, { on: true, done: false, i: -1, t: 0, r: B.out, L: bronze() ? WITH : WITHOUT, own: boots(), gaze: 0, fold: false, wash: 0, her: 0, its: 0 }); next(); }
  function next() { S.i++; S.t = 0; S.said = 0; S.sung = 0; S.still = 0; S.eyes = 0; S.stuck = 0; S.auto = !boots(); const b = beat(); if (!b) { S.on = false; S.done = true; hush(); return; } if (b.k === 'cheek') touch(); if (b.k === 'open') lastLook(); }
  function reset() { const mid = S.on; S.on = false; S.done = false; S.L = null; S.r = B.out; hush(); if (mid || !F().coda_done) try { if (typeof EAR237 !== 'undefined' && EAR237) EAR237.give(true); } catch (e) { warnOnce('ear', e); } }
  // "and the side of her face went away" (l.6366): the left goes now
  function touch() { try { EAR237.lose(); } catch (e) { warnOnce('ear', e); } }
  function lastLook() { const f = F(); f.p237_ring = S.own && !S.autoLook ? 1 : 2; }

  // how far off it stands: outside the lamps till the third entry; leaning in at the second and drawing back
  function near(r) {
    if (!S.on) return S.done ? B.front : Math.max(r, B.out); const b = beat(), k = b ? b.k : ''; let to = B.out;
    if (k === 'room2') to = B.out + (B.lean - B.out) * Math.sin(Math.PI * Math.max(0, Math.min(1, (S.t - 0.4) / 3.4))); else if (k === 'room3') to = S.t < 4.8 ? B.out - 0.3 * Math.min(1, S.t / 4.8) : B.out - 0.3 + (B.front - B.out + 0.3) * Math.min(1, (S.t - 4.8) / B.in); else if (!/^(up|room)/.test(k)) to = B.front;
    return (S.r = to);
  }

  // and on which side of straight ahead: it wavers as it comes; once it is over the lamps it stands a little to her right, so that he is seen past it and
  // to look at him is to look away from it
  function side(a, dt) { const b = beat(), k = b ? b.k : S.done ? 'open' : '', in_ = k === 'room3' ? S.t > 4.8 : k && !/^(up|room)/.test(k); S.a = S.a === undefined || !in_ ? (in_ ? B.aside : a) : S.a + Math.max(-0.5 * dt, Math.min(0.5 * dt, B.aside - S.a)); return S.a; }

  // the seconds left to the blow, as the figures are to have them (js/coda.js ringTick asks once a frame)
  function close(dt, w) {
    try {
      const b = beat(); if (!b) return w - dt; S.t += dt; S.clock += dt; while (S.said < b.say.length && S.t >= b.say[S.said][0]) { const k = b.say[S.said++][1]; say(TX[k]); if (/^tick/.test(k)) click(k === 'ticktick' ? 2 : 1); }
      asks(b, dt); if (b.k === 'cheek' && S.t < 1.4) turnTo(dt, ringWearer()); sound(b, dt); figures(b, dt); if (done(b)) next();
      const k = b.k; if (/^(up|room)/.test(k)) return 4;
      if (bronze()) return k === 'open' && S.t > 2.4 ? w - dt : k === 'kael' || k === 'held' ? Math.max(B.park, w - dt) : Math.max(B.touch, w - dt);
      if (k === 'open' && S.t > 2.4) return w - dt * 0.8; if (k === 'kael') return S.t < 0.5 ? 4 : Math.max(B.noPark, Math.min(B.noStart, w) - dt * 0.4); return B.noPark;
    } catch (e) { warnOnce('close', e); S.on = false; S.done = true; hush(); return Math.min(w, RING.held) - dt; }   // (whatever goes wrong, the night goes on)
  }
  function asks(b, dt) {
    const s = singing(); if (s) S.sung += dt; S.still = s ? 0 : S.still + dt; if (b.look) S.eyes = !s && looks() ? S.eyes + dt : Math.max(0, S.eyes - dt * 2);
    if (!b.ask || met(b)) { S.stuck = 0; return; } S.stuck += dt; const last = b.look ? B.autoLook : B.auto; if (S.stuck > last && !S.auto) S.auto = true; S.autoLook = b.look && S.auto;
    if (S.auto && b.look) turnTo(dt);
  }
  const met = (b) => (!b.sing || S.sung >= b.sing) && (!b.room || S.still >= b.room) && (!b.look || S.eyes >= B.dwell);
  const done = (b) => S.t >= b.min && (!b.ask || (S.auto ? S.t >= b.min + (b.look ? 1.6 : b.sing || 0) && (!b.look || S.eyes >= 0 && off(target()) < B.face) : met(b)));
  // is it him she is looking at, and not the thing in front of her?
  const off = (e) => (e ? Math.abs(normAng(Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x) - Engine.cam.dir)) : 0);
  function looks() { const a = target(); if (!a) return true; const o = off(a), t = typeof ringWearer === 'function' ? ringWearer() : null; return o < B.face && (!t || o < off(t) + 0.02); }
  function turnTo(dt, e) { const a = e || target(); if (!a) return; const c = Engine.cam, d = normAng(Math.atan2(a.y - c.y, a.x - c.x) - c.dir), s = 1.1 * dt; c.dir += Math.abs(d) < s ? d : Math.sign(d) * s; if (c.pitch) c.pitch *= Math.max(0, 1 - 3 * dt); }

  // ---------------------------------------------------------------- the figures: only what js/pair229.js does not do
  function figures(b, dt) {
    const t = ringWearer(); if (t) { const lit = S.gaze < 0 && /^(tick|last|look)$/.test(b.k) && bronze(); t.lightCol = lit ? [58, 40, 86] : null; t.glow = lit ? 0.35 : 0; }
    if (bronze()) {
      // "The lilac light went to the thing in front of her, and it went to her, and back." -1 it, 1 her
      if (b.k === 'tick') S.gaze = S.t < 2.6 ? -1 : S.t < 4.4 ? 1 : S.t < 6.4 ? -1 : (Math.floor((S.t - 6.4) / 2.2) % 2 ? -1 : 1); else if (b.k === 'last') S.gaze = Math.floor(S.t / 1.9) % 2 ? 1 : -1; else if (b.k === 'look') S.gaze = singing() || off(target()) > B.face ? (Math.floor(S.t / 1.4) % 2 ? 1 : -1) : 1; else if (b.k === 'open') S.gaze = 1; else S.gaze = 0;
      const a = ringer('aegis'); if (a && S.gaze && t && S.on && b.k !== 'open') S.face = Math.atan2((S.gaze > 0 ? RING.by : t.y) - a.y, (S.gaze > 0 ? RING.bx - 0.9 : t.x + 0.5) - a.x); else S.face = null;
      const to = S.gaze > 0 && b.k !== 'open' ? 1 : 0; S.wash += (to - S.wash) * Math.min(1, dt * 4);
    } else if (b.k !== 'kael' || S.t > 1.6) {
      const e = ringer('kaelen'); if (e && typeof PEOPLE229 !== 'undefined' && PEOPLE229) { const down = b.k !== 'open' || S.t < 2; if (down && !S.fold) { S.fold = true; PEOPLE229.stop(e); PEOPLE229.act(e, 'hurt', { dur: 1.2, then: () => { if (S.fold) PEOPLE229.keep(e, 'kneel'); } }); } else if (!down && S.fold) { S.fold = false; PEOPLE229.stop(e); PEOPLE229.keep(e, null); PEOPLE229.act(e, 'run', { dur: 0.5, loop: true }); } }
    }
  }
  // after js/pair229.js has set them down for this frame
  function after() { if (!S.on || S.face == null) return; const a = ringer('aegis'); if (a) a.facing = S.face; }

  // ---------------------------------------------------------------- heard: her line, and the other's. Two held notes, no melody (the lower a fifth below)
  function sound(b, dt) {
    const s = S.auto && b.sing ? S.t < b.sing : singing() && !b.look, k = b.k, late = /^(cheek|half|hers|tick|last|look|open)$/.test(k), its = k === 'room3' && S.t > 5 ? 0.5 : /^(kael|held|cheek)$/.test(k) ? 0.5 : k === 'half' ? 0.4 : /^(hers|tick|last)$/.test(k) ? 0.85 : k === 'look' && s ? 0.85 : 0;
    try { Audio_.hum(s ? (late ? 0.35 : 0.7) : 0, late ? 169 : 174, 'p237_her'); Audio_.hum(its, /^(hers|tick|last|look)$/.test(k) ? 174 : 116, 'p237_its'); } catch (e) { /* silent */ }
  }
  function hush() { try { Audio_.hum(0, 0, 'p237_her'); Audio_.hum(0, 0, 'p237_its'); } catch (e) { /* silent */ } }
  function click(n) { for (let i = 0; i < n; i++) setTimeout(() => { try { Audio_.sfx.ui(); } catch (e) { /* silent */ } }, i * 240); }

  // ---------------------------------------------------------------- seen: what may be done, and the lilac light when it is on her
  function draw() {
    if (!S.on || !hasG() || G.state !== 'play' || !Engine.ctx) return; const ctx = Engine.ctx, b = beat(), W = typeof VW === 'number' ? VW : 320, H = typeof VIEW_H === 'number' ? VIEW_H : 150; if (!b) return;
    if (S.wash > 0.02) { const a = ringer('aegis'); let x = W / 2, y = H * 0.4; try { const p = a && OFFICE221.kit.toView(a.x, a.y, 1.05); if (p) { x = p.x; y = p.y; } } catch (e) { /* the middle */ } ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); const g = ctx.createRadialGradient(x, y, 2, x, y, W * 0.75); g.addColorStop(0, 'rgba(206,176,255,' + (0.42 * S.wash).toFixed(3) + ')'); g.addColorStop(0.25, 'rgba(170,140,232,' + (0.17 * S.wash).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,120,220,' + (0.07 * S.wash).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (!boots() || !b.ask || S.auto || met(b)) return; let t = TX[b.ask]; const u = b.look ? S.eyes / B.dwell : b.sing ? S.sung / b.sing : S.still / b.room;
    if (b.look) { const a = target(), c = Engine.cam, d = a ? normAng(Math.atan2(a.y - c.y, a.x - c.x) - c.dir) : 0; if (Math.abs(d) > B.face) t = d < 0 ? '◂ ' + t : t + ' ▸'; }
    HOLD237.prompt(ctx, t, TX[b.hint], u, Math.min(1, (S.t + 0.2) / 0.6));
  }

  function validate(f) { const v = f.p237_ring; if (v !== undefined && v !== 0 && v !== 1 && v !== 2) f.p237_ring = 0; }
  function wire() {
    const _d = drawHUD; drawHUD = function () { const r = _d.apply(this, arguments); try { draw(); } catch (e) { warnOnce('draw', e); } return r; };
    if (typeof codaTick === 'function') { const _c = codaTick; codaTick = function () { const r = _c.apply(this, arguments); try { after(); } catch (e) { warnOnce('after', e); } return r; }; }
    const _r = restoreGame; restoreGame = function () { S.on = false; S.done = false; hush(); const r = _r.apply(this, arguments); try { if (hasG()) validate(F()); } catch (e) { warnOnce('restore', e); } return r; };
  }
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { S, B, TX, TEXTS, WITH, WITHOUT, begin, close, near, side, live, played, beat, reset, draw, target, looks, validate };
})();
if (typeof window !== 'undefined') window.STOP237 = STOP237;

// ================================================================ SIDE237: the calmed Aegis beside you, and the camp after
//  THE AEGIS (js/party.js holds the party; this is what it does). It "defends the singers": whoever sings is one, and so you are when you hum it its line
//  [PROPOSED]. It keeps between you, or your partner, or Lyra when she sings in the choir, and what comes; it does not run after anything. "It was
//  not a fight. There was no exchange" (l.5806): one step in, and the arm (l.4718), slow, and what it hits is thrown. X: the chord (l.4730 to 4734), that puts
//  on the ground all who are before it, and you if you are. Its light goes to a thread when it is told not now. Down, it sits on the cracked knee, and is
//  at the bow again. While it still has the red cloak it stays at the bow with it: its hands are full (with nobody at the fire to give it to, it comes).
//  APPROVAL (js/companion-talk.js keeps what talk has earned): somebody who thinks well of you lets you do one thing for them, and says two more things. No number.
//  THE CAMP: Tobiah on the hatch-coaming with the stair he has lost (l.5910 to 5918); the list on the beam, from the first night (l.6640), and Hetty, who
//  was asked for the names (l.6660).
//  Flags: p237_ap (bits: 1 Kaelen's string, 2 Lyra's rag, 4 Sable's line, 8 the place on her right), p237_hatch (1 to be heard, 2 heard, 3 spoken of), p237_names.
//  SIDE237.may() · tick(e, dt, o) · chord(e) · fell(e) · left() · liked(who) · TX
const SIDE237 = (function () {
  const TEXTS = [], S_ = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('side237: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags && !!G.map, F = () => G.flags, hyp = Math.hypot;
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19 && !!SYNC19.isGuest(); } catch (e) { return false; } };
  const say = (t, c, ms) => { try { msg(t, c === undefined ? 'voice' : c, ms || 5500); } catch (e) { /* no HUD */ } };
  const TX = {
    ask: S_('Hum it the alto line, and walk.'), holds: S_('It has the red cloak over the fingers of its left hand. It does not put that down to walk with anybody.'),
    join: S_('You hum it the alto line of Hymn 9, as much of it as you have. The bronze head comes round. The lilac light goes to your mouth, and stays there for some time. Then the Aegis takes one step, and the moss sinks under it, and it is standing between you and the trees.'),
    leave: S_('The Aegis goes back to the bow of the Kestrel, and turns round, and faces the way you came.'),
    follow: S_('It comes after you. You can feel each step through the ground.'), wait: S_('It stops where it is, and turns its back to the place, and faces out.'), quiet: S_('The light in its helm goes down to a thread. It will not lift a hand.'),
    ring: S_('The Aegis stops. Then it goes back through the trees to the others, where Lyra said that all of you were to be.'),
    stair: S_('The stair was not made for nine feet of bronze. It stands at the foot of it, and faces out.'),
    down: S_('Something in the cracked knee goes, and the Aegis sits down on it, slowly, with one hand on the ground. It will get itself back to the bow of the ship. It will walk no further than that until you have rested.'),
    notYet: S_('It is standing with its weight on one leg. It will not come away from the ship tonight.'),
    louvres: S_('The plates of its chest begin to lift, one after another. Get behind it.'), out: S_('Its chest opens, and a bronze chord puts everything before it on the ground.'), none: S_('Its chest opens, and a bronze chord goes out between the trees, and there is nobody before it.'),
    dumb: S_('Its chest opens, and nothing comes out. Not here.'), fells: S_('The Aegis puts {0} down, and opens its hand, and looks at the palm.'),
    rain: S_('The rain comes on. Nine feet up, a bronze hand opens and is put out over your head, and the drops ring on the back of it.'),
    // approval [PROPOSED]
    stringAsk: S_('"Give me the end of that."'),
    string: S_('He looks at the string, and at you. Then he gives you the end of it, and you hold it at the point of his shoulder while he counts the knots down. He counts them twice. He does not say what they come to. You do not ask, and he nods, as if that had been the right answer.'),
    ragAsk: S_('"Let me do that."'),
    rag: S_('She has one end of the rag in her teeth. You take it from her and tie it off, across the back of the hand, not too tight. She turns it over and looks at the knot. "He tied it like that," she says.'),
    ragSlate: S_('She has one end of the rag in her teeth. You take it from her and tie it off, across the back of the hand, not too tight. She turns it over and looks at the knot. Then she writes: <b>HE TIED IT LIKE THAT.</b>'),
    lineAsk: S_('"What is that line for?"'),
    line: S_('Sable turns the Ledger round so that you can see it. The page is ruled, and full, and on the last of the lines there is nothing. "I do not enter the living," she says. "I have ruled it. I have left it empty. I intend that it should go on being empty for a very long time, and I look at it most nights, to be sure."'),
    right: S_('She turns her head as you come up, and moves along the crate, and pats the place on her right. "This side," she says. "I can hear you on this side." So you sit there.'),
    // the camp
    h0: S_('Tobiah Marsh is sitting on the hatch-coaming beside the glass man, with a hand to the side of his neck.'),
    h1: S_('Tobiah: "Only I had it on the tip of my tongue, sir. I was telling you about a stair."'),
    h2: S_('Kaelen, after a time: "You used to go and hear the choir. On the Pilgrims\' Stair, at dawn. Your mother took you."'),
    h3: S_('Tobiah: "Did she?" He thinks about it. "That was nice of her."'),
    hatch: S_('The hatch-coaming, with a piece of the deck still on it'), tobiah: S_('Tobiah Marsh'), kaelen: S_('Kaelen Vance'),
    stairAfter: S_('He has written something small in chalk along the seam of the tank. HEARD THE CHOIR. DAWN. PILGRIMS\' STAIR. MOTHER. "Mr. Vance gave it me back," he says. "I thought I\'d better put it where I\'ll see it. It doesn\'t feel like mine yet. It\'s a nice one, though."'),
    names: S_('"He came and asked me who they were," Hetty says. "On the rope. Above his father." She does not look up from the pot. "Nan Ambry. The Purleys, Eli and Sam. Joan Loveday, and Esau Lidgett. And Harrow, at the gate. He\'s only Harrow. I never heard him called anything else." She goes back to her pots.'),
  };
  const WELL = {
    kaelen: [S_('If the arm goes, get behind me and not beside me. I\'d say that to Lyra. I\'m saying it to you.'), S_('Sleep. If it\'s anything I can\'t break, I\'ll wake you.')],
    lyra: [S_('You breathe before you speak. Most people don\'t. It\'s how I know it\'s you.'), S_('Wake me if you dream. I\'d rather know.')],
    sable: [S_('Entry: I have stopped walking behind you. I note it only because I do not remember deciding to.'), S_('I read your line last, before I sleep. It is still empty.')],
  };
  // what it does, told: it says nothing (js/party.js asks for these by the same names as for the others)
  const BARK = {
    'map:mausoleum': S_('The Aegis stops inside the door. The tombs are holding a chord under the floor, and it chimes back at them, very softly: the alto line.'),
    hound: S_('The lilac light goes along the hounds, one after another, and comes back to you.'), dirge: S_('The Aegis turns its head to the Dirge, and listens to it, and does not take it for a singer.'),
    horn: S_('The Aegis steps between you and the listening-horn, and the horn turns to it, and ticks.'), broodmother: S_('The small faces all open their mouths at once. The Aegis looks from one to the next, and there are a great many of them.'),
    rest: S_('It does not sleep. When you wake it is standing where it stood, facing the other way.'), selfhurt: S_('Something grinds in its knee.'),
  };
  const CHAT = [S_('The Aegis chimes four notes, and waits, and chimes them again, as if somebody ought to have come in.'), S_('It lifts its feet over the roots one at a time, like a man carrying somebody asleep.'), S_('Its head turns toward the camp every time a child laughs there.'), S_('It stops by a footprint in the moss, a small one, and goes round it.')];
  const BOSS = [S_('The Aegis opens its hand, and looks at the palm, and shuts it.'), S_('The Aegis turns its back on what is left, and faces out again.')];
  try { PARTY_BARKS.aegis = BARK; PARTY_CHAT.aegis = CHAT; PARTY_BOSS.aegis = BOSS; } catch (e) { warnOnce('lines', e); }

  // ---------------------------------------------------------------- the Aegis: every number [PROPOSED]
  const B = { turn: 1.9, walk: 2.1, arc: 0.95, front: 0.5, reach: 1.8, from: 1.75, guard: 5.6, leash: 7, post: 1.25, stepIn: 0.36, stride: 0.85, arm: 0.55, at: 0.36, settle: 1.05, dmg: [13, 21], fling: 1.1, flung: 0.24, stun: 0.7,
    louvres: 1.4, chord: 0.5, chordAt: 0.25, shut: 1.1, hear: 7, you: 6, before: 1.75, down: 3.4, big: 1.35 };
  const A = { k: '', t: 0, hit: false, ph: 0, x: null, y: null, u: 0, mv: 'stepIn', thrown: [], ghost: null, rainDay: -1, st: { blows: 0, hits: 0, chords: 0, floored: 0 } };
  const busy = () => { try { return typeof HERALD66 !== 'undefined' && HERALD66.active(); } catch (e) { return false; } };
  const may = () => { if (!hasG()) return false; const f = F(); return !!(f.part4 && f.aegis_follow && !(f.ring_go && !f.coda_done) && !busy()); };
  const free = () => { const f = F(); return !!(f.cloak_given || !f.sable_with); };
  const partner = () => { try { const p = OFFICE221.kit.PS(); return p && !p.paused && !p.down && p.map === G.mapId ? p : null; } catch (e) { return null; } };
  // the singers: you, your partner, and Lyra where she is singing
  function wards() { const L = [Engine.cam]; const p = partner(); if (p) L.push(p); if (F().coda_fight && !F().requiem_done) { const l = G.ents.find((e) => e.id === 'lyra_dw' && !e.hidden); if (l) L.unshift(l); } return L; }
  const ok = (o) => !!o && o.kind === 'enemy' && !o.dead && !o.hidden && G.ents.indexOf(o) >= 0;
  function threat(e) {
    let best = null, bd = 1e9; const W = wards();
    for (const o of G.ents) { if (!ok(o) || o.state !== 'chase' || o.ring) continue; for (let i = 0; i < W.length; i++) { const w = W[i], d = hyp(o.x - w.x, o.y - w.y); if (d > B.guard) continue; const v = d + 0.35 * hyp(o.x - e.x, o.y - e.y) - (i === 0 && W.length > 1 ? 1.5 : 0); if (v < bd && Math.abs(gz(o.x, o.y) - gz(w.x, w.y)) < 1.2) { bd = v; best = { o, w, d }; } } }
    return best;
  }
  const gz = (x, y) => { try { return G.map.lvls || G.map.smooth ? G.map.groundAt(x, y) : 0; } catch (e) { return 0; } };
  const go = (k) => { A.k = k; A.t = 0; A.hit = false; };
  // asked by js/party.js before its own walking: null (follows, as they all do), or where it goes and which way it faces
  function tick(e, dt, o) {
    const P = G.party, quiet = P.order === 'quiet'; fling(dt); if (A.x == null) { A.x = e.x; A.y = e.y; } A.t += dt;
    if (A.k) { const r = acts(e, dt); pic(e, dt); return r; }
    const h = quiet ? null : threat(e); let out = null;
    if (h) {
      const d = hyp(h.o.x - e.x, h.o.y - e.y), a = Math.atan2(h.o.y - e.y, h.o.x - e.x), off = turn(e, a, dt), far = hyp(e.x - h.w.x, e.y - h.w.y) > B.leash;
      if (d <= B.from + 0.12 * ((h.o.scale || 1) - 1) && off < B.front && Math.abs(gz(h.o.x, h.o.y) - gz(e.x, e.y)) < 0.8) { go('stepIn'); A.st.blows++; sfx('swing', { twoHanded: true }); pic(e, dt); return { face: e.facing }; }
      // near enough to its singer, it goes for it; otherwise it goes to stand between them
      const near = h.d < 3.4 && !far, q = Math.atan2(h.o.y - h.w.y, h.o.x - h.w.x), tx = near ? h.o.x : h.w.x + Math.cos(q) * B.post, ty = near ? h.o.y : h.w.y + Math.sin(q) * B.post, dd = hyp(tx - e.x, ty - e.y);
      out = off > 1.1 && dd < 2 ? { face: e.facing } : dd < 0.25 ? { face: e.facing } : { x: tx, y: ty, sp: Math.max(B.walk, dd > 3 ? o.sp : 0), face: near ? e.facing : undefined };
    } else if (P.order === 'wait') { if (A.out == null) A.out = Math.atan2(e.y - Engine.cam.y, e.x - Engine.cam.x); turn(e, A.out, dt); out = { face: e.facing }; }
    if (P.order !== 'wait') A.out = null; if (!h && P.order === 'follow') rain(e, o);
    pic(e, dt); return out;
  }
  function turn(e, a, dt) { const d = normAng(a - (e.facing || 0)), s = B.turn * dt; e.facing = Math.abs(d) <= s ? normAng(a) : normAng((e.facing || 0) + Math.sign(d) * s); return Math.abs(normAng(a - e.facing)); }
  const sfx = (k, ...a) => { try { Audio_.sfx[k](...a); } catch (e) { /* silent */ } };
  function acts(e, dt) {
    const f = e.facing || 0;
    if (A.k === 'stepIn') { if (A.t >= B.stepIn) go('arm'); return { x: e.x + Math.cos(f), y: e.y + Math.sin(f), sp: B.stride / B.stepIn, face: f }; }
    if (A.k === 'arm') { if (!A.hit && A.t >= B.arm * B.at) { A.hit = true; sweep(e); } if (A.t >= B.arm) go('settle'); return { face: f }; }
    if (A.k === 'settle') { if (A.t >= B.settle) go(''); return { face: f }; }
    if (A.k === 'louvres') { if (A.t >= B.louvres) go('chord'); return { face: f }; }
    if (A.k === 'chord') { if (!A.hit && A.t >= B.chord * B.chordAt) { A.hit = true; sound(e); } if (A.t >= B.chord) go('shut'); return { face: f }; }
    if (A.k === 'shut') { if (A.t >= B.shut) go(''); return { face: f }; }
    go(''); return { };
  }
  // the arm goes across in front of it: whatever is there
  function sweep(e) {
    let any = 0; const lv = Math.floor(((G.player && G.player.level) || 1) / 2);
    for (const o of G.ents.slice()) {
      if (!ok(o) || o.ring || o.state === 'passive') continue; const d = hyp(o.x - e.x, o.y - e.y); if (d > B.reach + 0.2 * ((o.scale || 1) - 1) || Math.abs(normAng(Math.atan2(o.y - e.y, o.x - e.x) - e.facing)) > B.arc || !los(e.x, e.y, o.x, o.y)) continue;
      any++; A.st.hits++; const n = rndi(B.dmg[0], B.dmg[1]) + lv, a = Math.atan2(o.y - e.y, o.x - e.x) - 0.35, large = !!o.def.boss || (o.scale || o.def.scale || 1) >= B.big; partyHit(o, n, true);
      if (ok(o)) { o.stun = Math.max(o.stun || 0, large ? 0.2 : B.stun); if (!large) A.thrown.push({ o, x: Math.cos(a), y: Math.sin(a), t: 0 }); }
    }
    partyNoise(1.6); return any;
  }
  function fling(dt) { for (const q of A.thrown.slice()) { if (!ok(q.o) || (q.t += dt) >= B.flung) { A.thrown.splice(A.thrown.indexOf(q), 1); continue; } const s = B.fling / B.flung * dt; try { moveWithSlide(q.o, q.x * s, q.y * s, q.o); } catch (e) { A.thrown.length = 0; } } }
  // X
  function chord(e) { if (A.k && A.k !== 'settle') return; G.party.cd = COMPANIONS.aegis.ability.cd; go('louvres'); say(TX.louvres, 'warn', 2800); sfx('hit', { metal: true }); }
  function sound(e) {
    A.st.chords++; let hushed = false; try { hushed = OFFICE221.hushed(e.x, e.y); } catch (err) { /* none */ } if (G.mutedT > 0 || hushed) { say(TX.dumb, 'warn', 3500); return; }
    sfx('press'); sfx('bell'); partyNoise(4); try { HUNTERS13.startWave(e.x, e.y); } catch (err) { /* no wave */ }
    const front = (x, y, r) => hyp(x - e.x, y - e.y) <= r && Math.abs(normAng(Math.atan2(y - e.y, x - e.x) - e.facing)) <= B.before && los(e.x, e.y, x, y); let n = 0;
    for (const o of G.ents) if (ok(o) && !o.ring && o.state !== 'passive' && !o.def.quiet && !o.def.hushkin && front(o.x, o.y, B.hear)) { n++; o.stun = Math.max(o.stun || 0, o.def.boss ? 1.4 : 3.4); }
    A.st.floored += n; say(n ? TX.out : TX.none, n ? 'good' : '', 4000);
    try { if (front(Engine.cam.x, Engine.cam.y, B.you)) MACHINES222.fall(false); const p = partner(); if (p && front(p.x, p.y, B.you)) MACHINES222.fall(true); } catch (err) { warnOnce('fall', err); }
  }
  // how it is seen: js/figs222.js's figure, told what to show (as js/pair229.js tells it at the ring). Standing about with the cloak, its painting
  function pic(e, dt) {
    const m = hyp(e.x - A.x, e.y - A.y); A.x = e.x; A.y = e.y; if (m < 1) A.ph += m; A.mvT = m > 0.2 * dt ? 0 : (A.mvT || 0) + dt;
    if (A.k) { A.mv = A.k; A.u = Math.min(1, A.t / B[A.k]); } else if (A.mvT < 0.15) { A.mv = 'walk'; A.u = (A.ph / 1.5) % 1; } else { A.mv = 'stepIn'; A.u = 0; }
    show(e, A.mv, A.u); if (A.mv === 'walk') { const n = Math.floor(A.ph / 0.75); if (n !== A.foot) { A.foot = n; if (hyp(e.x - Engine.cam.x, e.y - Engine.cam.y) < 9) try { SPATIAL.current = e; Audio_.sfx.enemy(ENEMIES.aegis, 'step'); } catch (err) { /* silent */ } finally { try { SPATIAL.current = null; } catch (err) { /* none */ } } } }
  }
  function show(e, mv, u) { const f = F(), holds = f.aegis_follow && !f.cloak_given && Engine.sprites.aegis_cloak && mv === 'stepIn' && u === 0 && (A.mvT || 0) > 1; e.sprite = holds ? 'aegis_cloak' : 'aegis'; e.m203die = !holds; e.m203fig = 'aegis'; e.m203as = mv; e.m203u = u; e.animSkew = e.animLift = 0; }
  function rain(e, o) {
    if (A.rainDay === G.day || !G.map.outdoor || o.d > 2.4 || !F().cloak_given) return; let r = 0; try { r = typeof WEATHER183 !== 'undefined' && WEATHER183.here ? (WEATHER183.here() || {}).rain || 0 : Weather.state === 'rain' || Weather.state === 'storm' ? 1 : 0; } catch (err) { r = 0; }
    if (r > 0.25) { A.rainDay = G.day; say(TX.rain, 'voice', 6500); }
  }
  // it sits down on the knee, and is seen to, a while; then it is at the bow
  function fell(e) { go(''); A.thrown.length = 0; if (!e || G.ents.indexOf(e) < 0) return; ghostOff(); const g = { kind: 'deco', sprite: 'aegis', x: e.x, y: e.y, scale: e.scale, facing: e.facing, solid: true, radius: 0.4, transient: true, nopick: true, m203die: true, m203fig: 'aegis', m203as: 'kneel', m203u: 0, _p237g: true }; try { hydrate(g); } catch (err) { /* as it is */ } A.ghost = { g, t: 0 }; G.ents.push(g); }
  function ghostOff() { if (!A.ghost) return; const g = A.ghost.g; A.ghost = null; for (const id in G.maps) { const L = G.maps[id].entities, i = L.indexOf(g); if (i >= 0) L.splice(i, 1); } campBow(); }
  function campBow() { const m = G.maps && G.maps.deepwoods; if (!m) return; for (const e of m.entities) if (e.id === 'aegis_dw') { if (A.ghost) { e.hidden = true; e._p237hid = true; } } if (!A.ghost) try { partyCampNpcs(); } catch (e) { warnOnce('bow', e); } }
  function frame(dt) { const q = A.ghost; if (!q) return; q.t += dt; q.g.m203u = Math.min(1, q.t / 1.6); campBow(); if (q.t > 20 && (hyp(q.g.x - Engine.cam.x, q.g.y - Engine.cam.y) > 9 || q.t > 90)) ghostOff(); }
  let leftSaid = '';
  function left() { if (G.party && G.party.id === 'aegis' && leftSaid !== G.mapId) { leftSaid = G.mapId; if (G.mapId === 'belfry') say(TX.stair, 'voice', 5500); } }

  // ---------------------------------------------------------------- who thinks well of you, and what they let you do
  const LIKE = 6;
  const liked = (who) => { try { return COMPANION_TALK.bankOf(who) >= LIKE; } catch (e) { return false; } };
  const done = (b) => !!((F().p237_ap | 0) & b), mark = (b) => { F().p237_ap = (F().p237_ap | 0) | b; };
  const DEEDS = { kaelen_dw: ['kaelen', 1, 'stringAsk', () => TX.string], lyra_dw: ['lyra', 2, 'ragAsk', () => (F().lyra_voice ? TX.rag : TX.ragSlate)], sable_dw: ['sable', 4, 'lineAsk', () => TX.line] };
  function deed(id, r) {
    const D = DEEDS[id]; if (!D || !hasG() || !F().part4 || done(D[1]) || !liked(D[0]) || busy() || (id === 'sable_dw' && !F().sable_with)) return r;
    const own = (r && r.choices) || []; if (own.length && !own.some((c) => /Come with me/.test(c.t))) return r;   // (never among the story's own choices)
    const c = { t: TX[D[2]], f: () => { mark(D[1]); return D[3](); } }; return { text: r ? r.text : '', choices: [c].concat(own.length ? own : []) };
  }

  // ---------------------------------------------------------------- the camp
  const HATCH = { x: 25.6, y: 46.3 }, KEYS = ['tobiah', 'kaelen'];
  const C = { t: -1, i: 0 }, LINES = [[0, 'h0'], [5, 'h1'], [10.5, 'h2'], [17, 'h3']];
  const hatchDue = () => hasG() && F().part4 && (F().p237_hatch | 0) === 1 && !F().ring_night && !F().herald_come;
  function hatchOn(m) {
    if (!m || m.id !== 'deepwoods' || !hatchDue() || m.entities.some((e) => e && e._p237h)) return;
    const P = (k, o) => { const e = Object.assign({ kind: 'deco', solid: false, radius: 0.28, transient: true, _decor: true, _p237h: k, use: 'p237_hatch' }, o); try { hydrate(e); } catch (x) { /* as it is */ } e.solid = !!o.solid; m.entities.push(e); return e; };
    P('coaming', { sprite: Engine.sprites.p178_board ? 'p178_board' : 'crates', x: HATCH.x, y: HATCH.y, scale: 0.6, label: TX.hatch, use: undefined });
    let sat = 'tobiah'; try { if (typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite) sat = LIVED160.seatedSprite('tobiah', true) || sat; } catch (e) { warnOnce('sat', e); }
    P('tobiah', { sprite: sat, x: HATCH.x + 0.36, y: HATCH.y + 0.12, scale: 0.94, facing: Math.PI * 0.75, label: TX.tobiah }); const k = P('kaelen', { sprite: 'kaelen', x: HATCH.x - 0.36, y: HATCH.y + 0.1, scale: 1, facing: Math.PI * 0.6, label: TX.kaelen });
    try { if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) PEOPLE229.keep(k, 'sit'); } catch (e) { warnOnce('kaelen', e); }
    hide2(m, true); C.t = -1; C.i = 0;
  }
  function hide2(m, v) { for (const e of m.entities) if (e && (e.id === 'tobiah_dw' || e.id === 'kaelen_dw')) { if (v) { e.hidden = true; e._p237hh = true; } else if (e._p237hh) { delete e._p237hh; e.hidden = false; } } }
  function hatchOff() { const m = G.maps && G.maps.deepwoods; if (!m) return; let n = 0; for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (e && e._p237h && e._p237h !== 'coaming') { m.entities.splice(i, 1); n++; } } if (n) { hide2(m, false); try { partyCampNpcs(); } catch (e) { warnOnce('camp', e); } } }
  const hear = () => { if (C.t < 0) { C.t = 0; C.i = 0; } };
  function hatchTick(dt) {
    if (G.mapId !== 'deepwoods' || !G.map.entities.some((e) => e && e._p237h === 'tobiah')) return; const d = hyp(Engine.cam.x - HATCH.x, Engine.cam.y - HATCH.y);
    if ((F().p237_hatch | 0) !== 1) { if (d > 6.5) hatchOff(); return; } if (F().ring_night || F().herald_come) { hatchOff(); return; } if (C.t < 0) { if (d < 3.8) hear(); return; }
    C.t += dt; while (C.i < LINES.length && C.t >= LINES[C.i][0]) say(TX[LINES[C.i++][1]], 'voice', 6500); if (C.t > 21) F().p237_hatch = 2;
  }
  function useHatch(e) { if (!e || e.use !== 'p237_hatch') return false; if ((F().p237_hatch | 0) === 1 && C.t >= 0 && C.i < LINES.length) return true; if ((F().p237_hatch | 0) === 1 && C.t < 0) { hear(); return true; } F().p237_hatch = Math.max(2, F().p237_hatch | 0); const id = e._p237h + '_dw'; hatchOff(); const n = G.ents.find((q) => q.id === id && !q.hidden); if (n) talk(n); return true; }

  // ---------------------------------------------------------------- co-op: how the Aegis beside the host is to be drawn (its figure is on the guest's page already)
  const MV = ['stepIn', 'arm', 'settle', 'walk', 'louvres', 'chord', 'shut', 'kneel'], q2 = (v) => Math.round(v * 100) / 100; const cast = new Set();
  function sent() { if (A.ghost) return [q2(A.ghost.g.x), q2(A.ghost.g.y), 7, q2(A.ghost.g.m203u), q2(normAng(A.ghost.g.facing || 0))]; if (!hasG() || !G.party || G.party.id !== 'aegis') return 0; const e = partyEnt(); if (!e || e.hidden || G.ents.indexOf(e) < 0 || !e.m203die) return 0; return [q2(e.x), q2(e.y), Math.max(0, MV.indexOf(e.m203as)), q2(e.m203u || 0), q2(normAng(e.facing || 0))]; }
  function told(v) {
    const a = Array.isArray(v) && v.length === 5 && v.every((n) => typeof n === 'number' && Number.isFinite(n)) ? v : null; let q = null;
    if (a && G.ents) { let bd = 3; for (const e of G.ents) if (e._mirror19 && e.kind === 'deco' && e.sprite === 'aegis' && !e.hidden) { const d = hyp(e.x - a[0], e.y - a[1]); if (d < bd) { bd = d; q = e; } } if (q) { Object.assign(q, { m203die: true, m203fig: 'aegis', m203as: MV[a[2]] || 'stepIn', m203u: Math.max(0, Math.min(1, a[3])), facing: a[4], animSkew: 0, animLift: 0 }); cast.add(q); } }
    for (const e of Array.from(cast)) if (e !== q) { cast.delete(e); e.m203die = false; e.m203u = null; }
  }

  function validate(f) { for (const [k, m] of [['p237_ap', 15], ['p237_hatch', 3], ['p237_names', 1]]) { const v = f[k]; if (v !== undefined && !(Number.isInteger(v) && v >= 0 && v <= m)) f[k] = 0; } }
  function wire() {
    const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { if (hasG() && !guest() && G.state === 'play') { frame(dt); hatchTick(dt); } } catch (e) { warnOnce('tick', e); } return r; };
    const clean = () => { go(''); A.x = null; A.thrown.length = 0; A.out = null; A.ghost && ghostOff(); };
    const _l = loadMap; loadMap = function (id) { try { clean(); if (id !== 'belfry') leftSaid = ''; } catch (e) { warnOnce('leave', e); } const r = _l.apply(this, arguments); try { if (!guest()) hatchOn(G.map); } catch (e) { warnOnce('hatch', e); } return r; };
    const _r = restoreGame; restoreGame = function () { try { clean(); } catch (e) { warnOnce('clean', e); } const r = _r.apply(this, arguments); try { if (hasG()) { validate(F()); if (!guest()) hatchOn(G.map); } } catch (e) { warnOnce('restore', e); } return r; };
    if (typeof part4Land === 'function') { const _p = part4Land; part4Land = function () { try { if (hasG() && (Number(F().r235) || 0) >= 8 && !F().p237_hatch) F().p237_hatch = 1; } catch (e) { warnOnce('land', e); } return _p.apply(this, arguments); }; }
    const _ud = useDeco; useDeco = function (e) { try { if (useHatch(e)) return undefined; } catch (err) { warnOnce('use', err); } return _ud.apply(this, arguments); };
    if (typeof NPCS !== 'undefined') {
      const wrap = (id, fn) => { const n = NPCS[id]; if (!n) return; const q = n.quest; n.quest = function (g) { const r = q ? q.apply(this, arguments) : null; try { return guest() ? r : fn(r, g); } catch (e) { warnOnce('quest ' + id, e); return r; } }; };
      wrap('kaelen_dw', (r) => deed('kaelen_dw', r)); wrap('sable_dw', (r) => deed('sable_dw', r));
      wrap('lyra_dw', (r) => { // while her left side is gone she brings the other round to you, once
        let deaf = false; try { deaf = EAR237.lost(); } catch (e) { /* none */ } if (deaf && F().coda_done && !done(8) && F().lyra_voice) { mark(8); const t = liked('lyra') ? TX.right : EAR237.TX.lyra; return { text: t + (r && r.text ? '<br><br>' + r.text : ''), choices: r && r.choices }; } return deed('lyra_dw', r); });
      wrap('tobiah_dw', (r) => { if ((F().p237_hatch | 0) === 2 && !(r && r.choices && r.choices.length)) { F().p237_hatch = 3; return { text: TX.stairAfter + (r && r.text ? '<br><br>' + r.text : '') }; } return r; });
      wrap('aegis_dw', (r) => {
        if (!F().part4 || !may() || !r) return r; const P = G.party || {}, own = r.choices || []; if (P.downed && P.downed.aegis) return own.length ? r : { text: r.text + '<br><br>' + TX.notYet };
        if (!free()) return { text: r.text + '<br><br>' + TX.holds, choices: own }; return { text: r.text, choices: own.concat([{ t: TX.ask, f: () => partyJoin('aegis') }]) };
      });
    }
    // Hetty, at her pots, after the ring
    if (typeof talk === 'function') { const _t = talk; talk = function (e) { try { if (e && e.id === 'p156_hetty' && hasG() && !guest() && F().coda_done && !F().p237_names) { F().p237_names = 1; say(TX.names, 'voice', 12000); return undefined; } } catch (err) { warnOnce('hetty', err); } return _t.apply(this, arguments); }; }
    // two more things that somebody who thinks well of you says: on the road, and at the fire
    if (typeof partyChat === 'function') { const _c = partyChat; partyChat = function () { try { const P = G.party, id = P && P.id; if (id && WELL[id] && liked(id) && !P.said[id + ':well']) { P.said[id + ':well'] = true; partySay(WELL[id][0]); return undefined; } } catch (e) { warnOnce('chat', e); } return _c.apply(this, arguments); }; }
    if (typeof doRest === 'function') { const _d = doRest; doRest = function () { const r = _d.apply(this, arguments); try { const P = G.party, id = P && P.id; if (id && WELL[id] && liked(id) && P.said['' + id + ':rest'] && !P.said[id + ':wellrest']) { P.said[id + ':wellrest'] = true; setTimeout(() => { try { if (G.party && G.party.id === id) partySay(WELL[id][1]); } catch (e) { /* gone */ } }, 2600); } } catch (e) { warnOnce('rest', e); } return r; }; }
    if (typeof SYNC19 === 'object' && SYNC19 && SYNC19.extend) SYNC19.extend('s237', { host: sent, guest: told });
  }
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { A, B, TX, TEXTS, WELL, C, HATCH, may, free, tick, chord, fell, left, liked, threat, wards, sent, told, hatchOn, hatchOff, validate, MV, LIKE };
})();
if (typeof window !== 'undefined') window.SIDE237 = SIDE237;
