// ============================================================
//  press219 — Phase 219: the Proctor's hand-press, as the books have it. Eight seconds at the back of the neck takes a name.
//
//  The owner, 24 Dec 2026 (19:48): "yes change the way the proctor fights I like that idea. From now on before a decision
//  is made about the animations or fighting style consult the lore and build off of that". And (18:03): "the proctors press
//  should be on his belt until a blow lands". The lines this is built on (all quoted in the phase's record):
//   - the rod first: "made to break a person quietly" (Book One ch. 15 l.104); he "went for his belt" (l.112);
//   - then the press: "eight seconds of contact between him and being nobody" (l.128); "his hand-fork pressed to the back
//     of the boy's neck, under the skull" (Book Three, Part Two l.1343);
//   - "with his rod up and his fork low, the way they were trained" (l.1317);
//   - against a glass arm, the arm is locked first and then "at the back of Kaelen's neck" (l.1617 to 1621);
//   - the eight seconds: at first surprise, the second and third "a kind of straining", at four, five, six the person
//     "began to look relieved", "at seven he stopped looking like anybody" (Book One ch. 18 l.148 to 150);
//   - what interrupts one: a blow from anyone (the marble finial as he bent over Kaelen, B1/15:132 to 136; Nineteen's
//     carbine-butt, too late, B3/P2:1353), and a man on the ground throwing him off (B1/15:194). That a player may tear
//     loose of the hold itself is the owner's ruling, not the books' ("you can't move, because the fork's got you", B3/P1:1427).
//
//  The rule, for a Proctor (any foe drawn as one):
//   - his rod blows are as they were. When one lands (it takes health from you), he draws the press: his next blow is the
//     press at your neck, with the same wind-up as any other, his rod up and the press low.
//   - slipped, parried, or walked out of, it fails, and the press goes back on his belt.
//   - landed, it does no damage. He holds you: you cannot walk, swing or sing, and the note sounds for eight seconds.
//     Each swing or new step you try is a struggle; a direction held down (or the phone's stick) struggles by itself.
//     A struggle counts in full for three seconds, half until six, a quarter after that: you begin not to mind.
//   - anything that hurts him, or puts him down or out of reach, breaks the hold. Freed, he reels.
//   - at eight seconds you are nobody: you die (in co-op you go down, as from any blow).
//  No Math.random; counted in the game's own steps. The pictures are js/moves214.js's. No switch: a test has setOn(false).
//  [PROPOSED] the numbers in B, the words in TX, the name on the screen losing its letters.
//
//  Co-op: as js/seize205.js. On the host the Proctor holds the partner; the host stops taking the guest's steps, tells the
//  guest (SYNC19.extend 's219'), and takes its struggles (action 'p.s219'). Drawn, struck and held go to the guest with the
//  foe (js/sync19.js), so both see the same.
//
//  PRESS219.drawn(e) · holding(e) · held() (this page's traveller) · S · G2 · B · TX · setOn(b, tests only)
// ============================================================
'use strict';

const PRESS219 = (() => {
  const B = { TAKE: 8, NEED: 14, FULL: 3, HALF: 6, K_HALF: 0.5, K_LAST: 0.25, SELF: 3, BUDGET: 12, FREE_STUN: 0.9, EASY: 0.6, NEAR: 0.66, STEP_IN: 2.6, GRACE: 2.5, OFF: 6 };
  const TX = {
    draw: 'The proctor\'s hand goes to his belt. Brass, two tines, and a little glass between them.',
    take: 'He has the press to the back of your neck. Break free!',
    takeP: 'A proctor has the press to the back of your partner\'s neck. Hit him!',
    free: 'You tear loose. Your name is still yours.',
    freeP: 'Your partner is free of the press.',
    gone: 'The note stops.',
    knocked: 'The press goes out of his hand.',   // "The press went out of the proctor's hand and skittered away" (Book One, l.4515)
    hint: 'Strike, or pull away, again and again',
    title: 'Nobody.',
    dead: 'Eight seconds. He lifts the press from the back of your neck, and in the little glass between its tines something small and lilac is saying a name, over and over. You listen to it politely. You do not know whose it is.',
    deadP: 'Eight seconds. You could not say whose name that was.',
    src: 'The press',
  };
  const S = { on: true, by: null, t: 0, grip: 0, keys0: '', cur: null, remote: false, self: 0, grace: 0, st: { draws: 0, holds: 0, frees: 0, struck: 0, taken: 0, fails: 0, guestHolds: 0, guestStruggles: 0, knocked: 0 } };
  const G2 = { by: null, t: 0, grip: 0, froze: false, budget: 0, grace: 0 };
  const isPro = (e) => !!(e && e.kind === 'enemy' && e.sprite === 'proctor' && e.def && e.def.press && !e.dead);
  const drawn = (e) => !!(e && e.p219d);
  const holding = (e) => !!(e && ((S.by && S.by === e) || (G2.by && G2.by === e) || (e.sprite === 'proctor' && e._p205hold)));
  const held = () => !!S.by;
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null);
  const PS = () => { try { return typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.S ? PARTNER19.S : null; } catch (e) { return null; } };
  const guestTurn = () => { const ps = PS(); return !!(ps && ps.pp && G.player === ps.pp); };
  const seized = (guest) => { try { return typeof SEIZE205 === 'object' && SEIZE205 && !!(guest ? SEIZE205.G2.by : SEIZE205.S.by); } catch (e) { return false; } };
  const hostDown = () => { const ps = PS(); return !!(ps && ps.active && ps.hostDown); };
  const say = (t, k, ms) => { try { if (typeof msg === 'function') msg(t, k || '', ms || 2200); } catch (e) { /* no HUD */ } };
  const tellG = (t, k) => { try { const sy = SY(); if (sy && sy.isHost()) sy.tellGuest(t, k); } catch (e) { /* none */ } };
  const need = () => B.NEED * (typeof UPG !== 'undefined' && UPG.difficulty === 'narrative' ? B.EASY : 1);
  const worth = (t, p) => (1 + ((p && p.attrs && p.attrs.Strength) || 0) / 100) * (t < B.FULL ? 1 : t < B.HALF ? B.K_HALF : B.K_LAST);

  // ---------------------------------------------------------------- the note: seven hundred and forty-one, held and swelling
  let note = null;
  function sound(on, from) {
    try {
      if (!on) { if (note) { const n = note, t = n.ctx.currentTime; note = null; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0.0001, t, 0.04); n.o.forEach((o) => o.stop(t + 0.4)); } return; }
      if (note || typeof Audio_ === 'undefined' || !Audio_.ctx || Audio_.muted) return;
      const ctx = Audio_.ctx, t = ctx.currentTime, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); const u = Math.max(0, Math.min(B.TAKE - 0.2, from || 0)); g.gain.exponentialRampToValueAtTime(0.05 + 0.09 * u / B.TAKE, t + 0.05); g.gain.linearRampToValueAtTime(0.14, t + B.TAKE - u);
      const o = [[741, 1], [741 * 2.003, 0.18], [741 * 0.5, 0.12]].map(([f, v]) => { const q = ctx.createOscillator(), a = ctx.createGain(); q.type = 'sine'; q.frequency.value = f; a.gain.value = v; q.connect(a).connect(g); q.start(t); q.stop(t + B.TAKE + 1); return q; });
      g.connect(Audio_.sfxBus || Audio_.master); note = { ctx, g, o };
    } catch (e) { note = null; }
  }

  // ---------------------------------------------------------------- your name, on the screen, going letter by letter
  // (the letters go in an order fixed by the name's own length; from the first second to the seventh, when you stop being
  // anybody)
  let box = null;
  function lost(n, t) { const k = Math.max(0, Math.min(n, Math.floor((t - 1) / 6 * n + 1e-6))), out = new Set(); let step = Math.max(1, Math.round(n * 0.618)); const gcd = (a, b) => (b ? gcd(b, a % b) : a); while (gcd(step, n) !== 1) step++; for (let i = 0; i < k; i++) out.add((i * step + (n >> 1)) % n); return out; }
  function show(t) {
    if (typeof document === 'undefined') return;
    if (t == null) { if (box) box.style.display = 'none'; return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'p219-name'; box.setAttribute('role', 'status');
      box.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;padding-top:14%;box-sizing:border-box;text-align:center;pointer-events:none;z-index:6;font-family:inherit;color:#e9e2f6;text-shadow:0 0 6px #7a5cc0,0 1px 2px #000;';
      const a = document.createElement('div'); a.style.cssText = 'font-size:clamp(20px,5vmin,44px);letter-spacing:.14em;white-space:pre'; const b = document.createElement('div'); b.style.cssText = 'font-size:clamp(12px,2.4vmin,20px);margin-top:.35em;color:#f0c9a0'; b.textContent = TX.hint;
      box.append(a, b); (document.getElementById('game') || document.body).appendChild(box);
    }
    const name = String((G.player && G.player.name) || '').slice(0, 40), gone = lost(name.length || 1, t), txt = [...name].map((c, i) => (gone.has(i) && c !== ' ' ? '\u00b7' : c)).join('');
    if (box.firstChild.textContent !== txt) box.firstChild.textContent = txt; if (box.style.display !== 'flex') box.style.display = 'flex';
    // the edges of what you see go the lilac of the glass, a little more each second (one flat wash, no movement)
    const w = Math.round(Math.min(1, t / B.TAKE) * 8); if (box._w !== w) { box._w = w; box.style.background = 'radial-gradient(ellipse at 50% 45%, rgba(120,92,190,0) ' + (62 - w * 3) + '%, rgba(120,92,190,' + (0.1 + w * 0.055).toFixed(3) + ') 100%)'; }
  }

  // ---------------------------------------------------------------- the hold, and the ways out of it
  function release(why, R) {
    const guest = R === G2, e = R.by; R.by = null; R.t = 0; R.grip = 0; R.grace = B.GRACE;   // (the review: torn loose, you have a moment before another may take you)
    if (guest) { if (G2.froze) { G2.froze = false; try { const sy = SY(); if (sy) sy.setGuestFrozen(false); } catch (err) { /* none */ } } } else { sound(false); show(null); S.keys0 = ''; S.self = 0; }
    if (!e || e.remote) return;
    e.p219d = false; e.s200 = null; e.cool = Math.max(e.cool || 0, 1.2);
    if (why === 'free') { e.stun = Math.max(e.stun || 0, B.FREE_STUN); S.st.frees++; if (guest) { tellG(TX.free, 'good'); say(TX.freeP, 'good', 2000); } else say(TX.free, 'good', 2400); }
    else if (why === 'struck') { S.st.struck++; if (guest) { tellG(TX.gone, 'good'); say(TX.freeP, 'good', 2000); } else say(TX.gone, 'good', 2000); }
  }
  function taken(guest) {
    S.st.taken++; const e = guest ? G2.by : S.by; release('taken', guest ? G2 : S); if (e) e.p219name = true;
    if (guest) { try { PARTNER19.fell(TX.src); } catch (err) { /* no partner */ } tellG(TX.deadP, 'bad'); return; }
    G.player.hp = 0; die('press219');
  }
  function reset() { if (S.by) release('gone', S); if (G2.by) release('gone', G2); S.by = null; S.remote = false; S.cur = null; S.grace = 0; G2.grace = 0; S.self = 0; S.keys0 = ''; S.f = S.f0 = G2.f = G2.f0 = null; sound(false); show(null); }
  function struggle() {
    if (S.remote) { try { const sy = SY(); if (sy) sy.sendAction({ a: 'p.s219', v: 1 }); } catch (e) { /* none */ } return; }
    S.grip -= worth(S.t, G.player); if (S.grip <= 0) release('free', S);
  }
  // (as js/seize205.js: at most so many of the guest's struggles a second of the host's game time)
  function struggleG() { if (!G2.by || G2.budget < 1) return; G2.budget -= 1; S.st.guestStruggles++; const ps = PS(); G2.grip -= worth(G2.t, ps && ps.pp); if (G2.grip <= 0) release('free', G2); }
  function take(e, guest) {
    S.st.holds++; const R = guest ? G2 : S; R.by = e; R.t = 0; R.grip = need(); e.s200 = null; e.cool = 1.2;
    try { Audio_.sfx.press(); } catch (err) { /* silent */ }
    if (guest) {
      S.st.guestHolds++; G2.budget = 1; say(TX.takeP, 'bad', 4000); tellG(TX.take, 'bad');
      try { const sy = SY(); if (sy && sy.isHost()) { sy.setGuestFrozen(true); G2.froze = true; } } catch (err) { /* none */ }
      try { const ps = PS(); ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; } catch (err) { /* none */ }
    } else {
      S.self = 0; S.keys0 = keysNow(); say(TX.take, 'bad', 4000); sound(true); show(0);
      try { if (typeof STRIKE200 === 'object' && STRIKE200.st && STRIKE200.st.pend) { STRIKE200.st.pend = null; G.attack.t = 0; } } catch (err) { /* none */ }
    }
  }
  const DIRS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
  const pulling = () => { const k = G.keys || {}, T = G.touch || {}; return DIRS.some((x) => k[x]) || Math.hypot(T.fx || 0, T.fy || 0) > 0.35; };
  const keysNow = () => { const k = G.keys || {}; return DIRS.filter((x) => k[x]).join(',') + (Math.hypot((G.touch || {}).fx || 0, (G.touch || {}).fy || 0) > 0.35 ? '+' : ''); };
  // a new direction is a struggle; one held down goes on struggling, B.SELF times a second (one hand, or the phone's stick)
  function pull(dt) {
    const now = keysNow(); if (now && now !== S.keys0) { S.keys0 = now; S.self = 0; struggle(); return; } S.keys0 = now;
    if (pulling()) { S.self += dt * B.SELF; if (S.self >= 1) { S.self -= 1; struggle(); } } else S.self = 0;
  }
  // he closes on whoever he has, until he stands over them (a step he could take: never through a wall)
  function closeIn(e, x, y, dt) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d <= B.NEAR) return;
    const k = Math.min(d - B.NEAR, B.STEP_IN * dt) / d, nx = e.x + dx * k, ny = e.y + dy * k; try { if (!solidAt(nx, ny, e)) { e.x = nx; e.y = ny; } } catch (err) { /* he stays */ }
  }
  // not in play: the note and the name wait (a pause, a panel, a card); on the title or dead, he has let go
  function away() { sound(false); show(null); if (S.by && (G.state === 'title' || G.state === 'dead' || G.dead)) release('gone', S); if (G2.by && (G.state === 'title' || G.state === 'dead')) release('gone', G2); }
  const reachOf = (e) => ((e.def && e.def.reach) || 1.1) + 0.6;

  function wire() {
    const _eu = enemyUpdate;
    enemyUpdate = function (e, dt) {
      if (!S.on || !isPro(e)) return _eu.apply(this, arguments);
      const mine = S.by === e || G2.by === e, x0 = e.x, y0 = e.y;
      if (mine) { e.s200 = null; e.cool = 1.2; e.state = 'chase'; }                      // both his hands are full: no blow while he holds
      const was = S.cur, wind = e.s200 === 'wind', cool = e.cool || 0, d0 = !!e.p219d; S.cur = { e, hit: false };
      try { return _eu.apply(this, arguments); } finally {
        const c = S.cur; S.cur = was;
        if (mine && (S.by === e || G2.by === e)) { e.x = x0; e.y = y0; }
        else if (!e.dead && d0 && !c.hit && !holding(e)) {
          // the press swung at nothing (slipped, or you were gone): it goes back on his belt; and if he loses you, too
          const fell = (wind && e.s200 !== 'wind' && !(e.stun > 0)) || (!wind && e.s200 !== 'wind' && !(e.s200miss > 0) && (e.cool || 0) > cool + 0.5);
          if (fell || (e.state !== 'chase' && e.state !== 'investigate')) { e.p219d = false; if (fell) { S.st.fails++; e.p219miss = true; } }
        }
      }
    };
    const _dp = damagePlayer;
    damagePlayer = function (dmg, src) {
      const c = S.cur, e = c && c.e; if (!S.on || !e || !isPro(e) || G.state !== 'play') return _dp.apply(this, arguments);
      const guest = guestTurn(), R = guest ? G2 : S; c.hit = true;
      if (R.by === e) return undefined;
      if (e.p219d) {
        const ps = PS(), parry = guest ? !!(ps && ps.blockT > 0) : typeof UPG !== 'undefined' && UPG.blocking && UPG.parryWindow > 0;
        if (parry) { e.p219d = false; S.st.fails++; e.p219miss = true; return _dp.apply(this, arguments); }    // turned aside, as any blow is
        if (!R.by && !(R.grace > 0) && !seized(guest) && !G.dead && !(guest ? false : hostDown())) { take(e, guest); return undefined; }
        return _dp.apply(this, arguments);                                                 // someone else has you already, or you have only just torn loose: the rod again
      }
      const p = G.player, hp0 = p.hp, r = _dp.apply(this, arguments);
      if (p.hp < hp0 && p.hp > 0 && !G.dead && !(G.time < e.p219off)) { e.p219d = true; S.st.draws++; if (!guest && !S.told) { S.told = true; say(TX.draw, 'warn', 3600); } }
      return r;
    };
    // (Phase 230) struck while he has it in his hand and not yet at anybody's neck, by anyone: it is out of his hand, his next blow with it
    // never comes, and it is a while before he reaches for it again (his rod he has still)
    BLOW230.listen((b) => {
      const e = b.e; if (!S.on || !(b.n > 0) || !isPro(e) || !e.p219d || holding(e) || !/^(swing|shot|bash)$/.test(b.how.kind)) return;
      e.p219d = false; e.p219miss = true; e.p219off = G.time + B.OFF; e.s200 = null; e.s200n = 0; e.cool = Math.max(e.cool || 0, 1.2); S.st.knocked++;
      if (e.hp > 0) { if (b.how.by === 'guest') tellG(TX.knocked, 'good'); else say(TX.knocked, 'good', 2200); }
    });
    // held: no swing, no Song, no step; a swing or a Song is a struggle
    const _at = attack; attack = function () { if (S.by) { struggle(); return undefined; } return _at.apply(this, arguments); };
    if (typeof interact === 'function') { const _in = interact; interact = function () { if (S.by) { struggle(); return undefined; } return _in.apply(this, arguments); }; }   // (the review: no door opened, nobody spoken to, while he has you)
    if (typeof castSong === 'function') { const _cs = castSong; castSong = function () { if (S.by) { struggle(); return undefined; } return _cs.apply(this, arguments); }; }
    const _pm = playerMove; playerMove = function (o, dx, dy) { if (S.by && typeof Engine !== 'undefined' && o === Engine.cam) return _pm.call(this, o, 0, 0); return _pm.apply(this, arguments); };
    const _up = update;
    update = function (dt) {
      const r = _up.apply(this, arguments);
      try {
        if (S.remote) { const sy = SY(); if (!(sy && sy.isGuest())) { S.remote = false; release('gone', S); } }
        if (G.state !== 'play') { away(); return r; }
        if (!(dt > 0)) return r;
        if (S.grace > 0) S.grace -= dt; if (G2.grace > 0) G2.grace -= dt;
        if (S.by && !note) sound(true, S.t);                                             // (back from a pause)
        if (S.by) {
          if (S.remote) { S.t = Math.min(B.TAKE, S.t + dt); show(S.t); pull(dt); return r; }
          const e = S.by, f = e.hpMax > 0 ? e.hp / e.hpMax : 1;
          if (S.f == null || S.f0 !== e) { S.f = f; S.f0 = e; }
          if (!isPro(e) || !G.ents.includes(e) || G.dead || hostDown()) release(e.dead ? 'struck' : 'gone', S);
          else if (f < S.f - 1e-4 || e.stun > 0) release('struck', S);                     // hurt, or put down: his hand comes away
          else if (Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) > reachOf(e)) release('gone', S);
          else { closeIn(e, Engine.cam.x, Engine.cam.y, dt); pull(dt); if (S.by) { S.t += dt; show(S.t); if (S.t >= B.TAKE) taken(false); } }
        }
        if (!S.by) { S.f = null; S.f0 = null; }
        if (G2.by) {
          const e = G2.by, ps = PS(), f = e.hpMax > 0 ? e.hp / e.hpMax : 1; if (G2.f == null || G2.f0 !== e) { G2.f = f; G2.f0 = e; }
          if (!isPro(e) || !G.ents.includes(e) || !ps || !ps.active || ps.down || ps.paused) release(e.dead ? 'struck' : 'gone', G2);
          else if (f < G2.f - 1e-4 || e.stun > 0) release('struck', G2);
          else if (Math.hypot(ps.x - e.x, ps.y - e.y) > reachOf(e)) release('gone', G2);
          else {
            ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; ps.atkT = Math.max(ps.atkT || 0, 0.05); ps.songT = Math.max(ps.songT || 0, 0.05);
            closeIn(e, ps.x, ps.y, dt);
            G2.budget = Math.min(1.5, G2.budget + dt * B.BUDGET); G2.t += dt; if (G2.t >= B.TAKE) taken(true);
          }
        }
        if (!G2.by) { G2.f = null; G2.f0 = null; }
      } catch (err) { try { console.warn('press219: ' + err.message); } catch (x) { /* none */ } }
      return r;
    };
    const _die = die;
    die = function (src) {
      if (src !== 'press219') return _die.apply(this, arguments);
      const r = _die.call(this, TX.src);
      try { if (G.dead && G.state === 'dead') { const t = document.querySelector('#death-title'), x = document.querySelector('#death-text'), hard = x.textContent.indexOf(' Hardcore:'); t.textContent = TX.title; x.textContent = TX.dead + (hard >= 0 ? x.textContent.slice(hard) : ''); } } catch (e) { /* the game's own words */ }
      return r;
    };
    const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); };
    if (typeof restoreGame === 'function') { const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); }; }
    try {
      const sy = SY();
      if (sy && sy.extend) sy.extend('s219', {
        host: () => (G2.by ? 1 : 0),
        guest: (v) => { if (v === 1 && !S.remote) { S.remote = true; S.by = { remote: true }; S.t = 0; S.self = 0; S.keys0 = keysNow(); sound(true); show(0); } else if (v !== 1 && S.remote) { S.remote = false; release('gone', S); } },
      });
      if (sy && sy.onGuestAction) sy.onGuestAction((a) => { if (a && a.a === 'p.s219') struggleG(); });
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') { const _in = PARTNER19.input; PARTNER19.input = function (cmd) { if (G2.by && cmd && (cmd.t === 'attack' || cmd.t === 'song')) { struggleG(); return { ok: true }; } return _in.apply(this, arguments); }; }
    } catch (e) { /* co-op without the hold */ }
  }
  try { wire(); } catch (e) { try { console.warn('press219: ' + e.message); } catch (x) { /* none */ } }
  return { S, G2, B, TX, drawn, holding, held, isPro, reset, lost, worth, take, get sounding() { return !!note; }, setOn(v) { S.on = !!v; if (!S.on) reset(); } };
})();
if (typeof window !== 'undefined') window.PRESS219 = PRESS219;
