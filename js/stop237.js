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
