// ============================================================
//  guard230 — Phase 230 (A): the guard, the same in every hand.
//
//  The owner's word on 30 Dec 2026 (his ruling 1): holding Block only blocks, a fresh press parries. Until now F gave one
//  guard of 0.55 s however long it was held, and hung on the "Parry sparks" setting; a held trigger or a held Block on the
//  phone raised it again every 0.55 s and so parried by itself half the time; a phone held upright had no Block at all.
//
//    press      opens the parry window (0.28 s, 0.40 with Riposte of Fortis) and raises the guard. Not a new parry sooner
//               than 0.35 s after the last; and within a second of the last, unless that one turned a blow, the window is
//               shorter in the same measure (0.6 s after: six tenths of it). So a hand that only hammers is parrying the
//               same 28 parts in 100 of the time at any pace, and no more [PROPOSED]
//    hold       only blocks: half, or two thirds with a shield (js/guard.js). You walk at 55%, cannot run or strike, and
//               tiredness does not come back; each blocked blow costs some, by its weight (js/rules88.js)
//    break      with none left the guard is beaten down: 0.8 s open, no guard and no blow of your own; then it may be
//               raised again, and still held it comes up by itself, which is no parry
//    front      it stops what comes from the 120 degrees before you, and nothing from behind
//
//  One guard, many hands: press(src) and release(src) for the key (here), the left trigger (js/upgrades.js gamepadTick) and
//  Block on a touch screen (js/phone131.js). triggerBlock() is still the door, so what refuses a guard (js/rules88.js too
//  winded, js/machines222.js thrown to the floor) refuses it for all; called by itself it is a tap.
//
//  UPG.blocking, UPG.parryWindow and UPG.parryCool stay the truth and mean what they did, for all who read them. In co-op the
//  host keeps the partner's guard by the same rule on PARTNER19.S: guard (up), guardOn (held), blockT (> 0 only in the parry
//  window: the fights that read it as a parry are right to), guardBroke. The guest's page keeps its own for the picture and
//  hears from the host what came of it (told()).
//
//  Nothing here draws a random number, nothing is saved, and nothing is timed by the wall clock.
// ============================================================
'use strict';

(function () {
  const TX = {
    lower: 'Lower your guard to strike.',
    broke: 'Your guard is beaten down. For a moment you are open.',
  };
  // for How to play (js/tells230.js writes it; these are the guard's own rules in words)
  const LINES = [
    'Hold to guard. A blow from in front does half its harm, or a third with a shield on your arm.',
    'The moment you raise it, your guard turns a blow aside altogether. Holding it only blocks.',
    'While you guard you walk slowly, cannot strike, and do not get your breath back. Every blow you block tires you.',
    'With no breath left your guard is beaten down, and for a moment you are open.',
    'A guard does nothing for your back.',
  ];
  const B = {
    TAP: 0.55,                // seconds a tap (triggerBlock by itself) keeps the guard up, as it always did
    WINDOW: 0.28, PERK: 0.12, // the parry window, and what Riposte of Fortis adds
    AGAIN: 0.35,              // no new parry sooner than this after the last one began
    FULL: 1,                  // [PROPOSED] seconds after which the window is whole again (sooner: in proportion)
    PACE: 0.55,               // of your walk, while it is up
    ARC: Math.PI / 3,         // to either side of the way you look
    SHARE: 0.5, SHIELD: 0.33, // the part of a blocked blow that comes through, bare and with a shield (js/guard.js share)
    BREAK: 0.8,               // seconds open when it is beaten down
    BACK: 8, STUN: 1.5,       // Riposte of Fortis: tiredness given back, seconds of stagger
    HELD: 0.1,                // UPG.parryCool is kept at this while it is held (old readers ask for > 0)
    SAY: 4,                   // seconds between two tellings that a guard must be lowered to strike
    GUEST_AGAIN: 0.25,        // the partner's 0.35 s, less what the wire may squeeze out of it
  };
  const st = { src: new Set(), raised: false, quiet: false, since: 99, broke: 0, n: 0, ticked: false, code: null, sayT: 0, told: false, k: 0, b: 0, j: 0, cap: null, back: 0, ev: null };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('guard230: ' + k, e); } };
  const has = () => typeof UPG !== 'undefined' && !!UPG && typeof G !== 'undefined';
  const reduced = () => { try { return !!GFX.reduceMotion; } catch (e) { return false; } };
  const PS = () => { try { return PARTNER19.S.active && PARTNER19.S.pp ? PARTNER19.S : null; } catch (e) { return null; } };
  const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const perk = (p) => !!(p && p.perks && p.perks.parry);
  const inHands = () => { try { return !!(SEIZE205.S.by && SEIZE205.S.hold > 0) || !!PRESS219.S.by; } catch (e) { return false; } };
  const floored = () => { try { return !!MACHINES222.S.floor; } catch (e) { return false; } };

  // ---------------------------------------------------------------- what others ask
  function up(who) {
    if (who === 'guest') { const S = PS(); return !!(S && S.guard && !S.down); }
    return has() && !!UPG.blocking && UPG.parryCool > 0 && !(st.broke > 0);
  }
  function parrying(who) { if (who === 'guest') { const S = PS(); return up('guest') && S.blockT > 0; } return up() && UPG.parryWindow > 0; }
  function broken(who) { if (who === 'guest') { const S = PS(); return !!(S && S.guardBroke > 0); } return st.broke > 0; }
  // does a blow of e's come from where the guard is? A blow that is nobody's in particular comes from in front
  function front(e, who) {
    if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.y)) return true;
    const c = who === 'guest' ? PS() : Engine.cam; if (!c) return true;
    const dx = e.x - c.x, dy = e.y - c.y; if (Math.hypot(dx, dy) < 0.2) return true;
    return Math.abs(angle(Math.atan2(dy, dx) - c.dir)) <= B.ARC + 1e-6;
  }
  const stops = (e, who) => up(who) && front(e, who);
  const turns = (e, who) => parrying(who) && front(e, who);
  const pace = (who) => (up(who) ? B.PACE : 1);

  // ---------------------------------------------------------------- raising it, and letting it down
  // the parry window a press opens, so many seconds after the last (null: too soon for a new one)
  function windowFor(since, p, again) { return since < again ? null : (B.WINDOW + (perk(p) ? B.PERK : 0)) * Math.min(1, since / B.FULL); }
  // someone else has let the guard down by hand (a fight, a test): it begins afresh
  function fresh() { st.raised = false; st.since = 99; }
  // the end of js/upgrades.js triggerBlock(), when nothing on the way has refused it
  function raise() {
    if (st.broke > 0) return false;
    if (st.raised && !UPG.blocking) fresh();
    if (st.quiet) { UPG.parryWindow = 0; UPG.blocking = true; UPG.parryCool = B.HELD; st.raised = true; return true; }
    dropSwing();
    const w = windowFor(st.since, G.player, B.AGAIN);
    if (w !== null) { UPG.parryWindow = w; st.since = 0; st.n++; try { Audio_.sfx.swing(); } catch (e) { /* no sound */ } }
    else if (!up()) UPG.parryWindow = 0;
    UPG.blocking = true; UPG.parryCool = B.TAP; st.raised = true;
    return true;
  }
  function lower() { UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0; st.raised = false; }
  // a blow still being drawn back gives way to the guard: the guard always answers
  function dropSwing() { try { if (STRIKE200.st.pend) { STRIKE200.st.pend = null; G.attack.t = 0; } } catch (e) { /* no wind-up */ } }

  function press(src) {
    if (!has() || G.state !== 'play' || G.dead) return;
    if (st.src.has(src)) return;
    st.src.add(src); triggerBlock();
  }
  function release(src) {
    if (!st.src.delete(src) || st.src.size || !has() || !UPG.blocking) return;
    if (UPG.parryWindow > 0) UPG.parryCool = UPG.parryWindow; else lower();   // a quick press still has its whole window
  }
  function drop() { if (!st.src.size) return; st.src.clear(); st.code = null; if (has() && UPG.blocking) lower(); }
  function beat() {
    st.broke = B.BREAK; lower();
    try { Audio_.sfx.hit({ metal: true }, { blunt: true }); } catch (e) { /* no sound */ }
    if (!st.told) { st.told = true; msg(TX.broke, 'bad', 3200); return true; }
    return false;
  }

  // one step of the player's own guard (js/guard.js, inside the game's step; on a guest's page, from the wrapper below)
  function tick(dt) {
    st.ticked = true; if (!has()) return;
    if (G.state !== 'play' || G.dead) { drop(); return; }
    if (!(dt > 0)) return;
    if (st.raised && !UPG.blocking) fresh();
    st.since = Math.min(99, st.since + dt); if (st.sayT > 0) st.sayT -= dt;
    if (UPG.parryWindow > 0) UPG.parryWindow = Math.max(0, UPG.parryWindow - dt);
    if (st.broke > 0) {
      st.broke = Math.max(0, st.broke - dt);
      if (st.broke < 1e-9) { st.broke = 0; const p = G.player; if (p && !(p.fat >= 1)) p.fat = 1; }   // breath enough to raise it once
    } else if (floored()) { if (UPG.blocking) lower(); }
    else if (st.src.size) {
      if (UPG.blocking) UPG.parryCool = Math.max(B.HELD, UPG.parryCool - dt);
      else { st.quiet = true; try { triggerBlock(); } finally { st.quiet = false; } }
    } else if (UPG.parryCool > 0) { UPG.parryCool = Math.max(0, UPG.parryCool - dt); if (UPG.parryCool === 0) lower(); }
    look(dt);
  }

  // ---------------------------------------------------------------- what a blow does to it
  const rules = () => (typeof RULES88 === 'object' && RULES88 ? RULES88.B : { PARRY: 1, BLOCK: 3, BLOCK_PER: 0.25 });
  // what it costs whoever stopped it: tiredness, or with the perk some given back. True: there is none left
  function charge(p, parried, dmg) {
    const R = rules();
    if (parried) { p.fat = perk(p) ? Math.max(p.fat || 0, Math.min(p.fatMax || 0, (p.fat || 0) + B.BACK)) : Math.max(0, (p.fat || 0) - R.PARRY); return false; }
    p.fat = Math.max(0, (p.fat || 0) - R.BLOCK - Math.round((Number(dmg) || 0) * R.BLOCK_PER));
    return p.fat < 1;
  }
  function turned() { st.since = 99; }                                       // a parry that turned a blow: the next is whole at once
  function jolt() { st.j = 1; }

  // ---------------------------------------------------------------- the partner's, on the host
  // on: true a press, false let go, undefined a tap; quiet: up again after it broke, which is no parry
  function partnerPress(S, on, quiet) {
    if (on === false) { S.guardOn = false; if (S.guard) S.guardLeft = S.blockT > 0 ? S.blockT : 0; if (!(S.guardLeft > 0)) S.guard = false; return true; }
    if (S.guardBroke > 0 || !(S.pp.fat >= 1)) { S.guardOn = on === true; return false; }
    const w = quiet ? null : windowFor(S.guardSince == null ? 99 : S.guardSince, S.pp, B.GUEST_AGAIN);
    if (w !== null) { S.blockT = w; S.guardSince = 0; }
    S.guard = true; S.guardOn = on === true; S.guardLeft = B.TAP;
    return true;
  }
  function partnerTick(S, dt) {                                              // (S.blockT itself is counted by js/partner19.js)
    S.guardSince = Math.min(99, (S.guardSince == null ? 99 : S.guardSince) + dt);
    if (S.down) { S.guard = S.guardOn = false; S.blockT = 0; S.guardBroke = 0; return; }
    if (S.guardBroke > 0) { S.guardBroke = Math.max(0, S.guardBroke - dt); if (S.guardBroke < 1e-9) { S.guardBroke = 0; S.pp.fat = Math.max(1, S.pp.fat); } }
    else if (S.guardOn) { if (!S.guard && S.pp.fat >= 1) { S.guard = true; S.blockT = 0; } }
    else if (S.guard) { S.guardLeft -= dt; if (!(S.guardLeft > 0)) { S.guard = false; S.blockT = 0; } }
    if (S.guard && !(S.actT > 0)) S.act = 9;
  }
  function partnerEvent(S, k, e) { S.guardEv = [((S.guardEv ? S.guardEv[0] : 0) + 1) % 1e6, k, Math.round((e ? e.x : S.x) * 32), Math.round((e ? e.y : S.y) * 32)]; }
  // a foe's blow on the partner: what is left of it. (G.player is the partner here: js/partner19.js asPartner)
  function partnerBlow(S, dmg) {
    const gs = GUARD.state, e = gs.foe, p = S.pp;
    if (!gs.inMelee || !stops(e, 'guest')) return dmg;
    if (S.blockT > 0) {
      charge(p, true, dmg); S.guardSince = 99; partnerEvent(S, 1, e);
      try { if (e && STRIKE200.st.striker === e) e.stun = Math.max(e.stun || 0, perk(p) ? B.STUN : STRIKE200.B.PARRY_STUN); } catch (err) { /* the old fight */ }
      return 0;
    }
    const left = Math.max(1, Math.round(dmg * GUARD.share(p)));
    const spent = charge(p, false, dmg);
    if (spent) { S.guardBroke = B.BREAK; S.guard = false; S.blockT = 0; }
    partnerEvent(S, spent ? 3 : 2, e);
    return left;
  }
  // the guest's page: what the host says came of the guest's guard (js/sync19.js applyPartner)
  function told(me) {
    const p = G.player; if (!p || !me) return;
    if (Number.isFinite(me.fatMax) && me.fatMax >= 1 && me.fatMax <= 9999) p.fatMax = me.fatMax;
    if (Number.isFinite(me.fat)) p.fat = Math.max(0, Math.min(p.fatMax, me.fat));
    const ev = me.guard; if (!Array.isArray(ev) || ev.length !== 4 || !ev.every(Number.isInteger)) return;
    const n0 = st.ev; st.ev = ev[0]; if (n0 === ev[0] || (n0 == null && ev[0] > 1)) return;
    const at = { x: ev[2] / 32, y: ev[3] / 32 };
    if (ev[1] === 1) { turned(); msg('You turn the blow aside.', 'good', 1600); try { MOTION10.parry.fire({ x: at.x, y: at.y, kind: 'parry' }); } catch (e) { /* no sparks */ } }
    else { jolt(); shieldKnock(true); if (ev[1] === 3 && !beat()) msg(RULES88.TX.blockTired, 'bad', 1800); }
  }
  function shieldKnock(full) { try { if (G.player.armor && G.player.armor.shield) FEEL88.knock(full); } catch (e) { /* only a picture */ } }

  // ---------------------------------------------------------------- seeing it
  // how the weapon is held (js/game.js drawHUD): across the body while the guard is up, thrown wide when it is beaten down.
  // Behind a shield the weapon only comes in a little: the shield itself comes up (js/body21.js). Null: at rest, as ever
  const HOLD = { blade: [-17, 28, -0.55, 1], fist: [-40, -26, -0.2, 1.04], ranged: [-10, 12, -0.3, 1], shield: [-8, 6, 0.06, 1] }, WIDE = [-4, -8, 0.32, 1];   // [by eye: the hand low and right of the middle, the blade up across it, clear of the lines of words]
  const ease = (v, to, dt, rate) => { const n = v + (to - v) * (1 - Math.exp(-rate * dt)); return Math.abs(n - to) < 0.004 ? to : n; };
  function look(dt) {
    const a = up() ? 1 : 0, b = st.broke > 0 ? 1 : 0;
    if (reduced()) { st.k = a; st.b = b; st.j = 0; return; }
    st.k = ease(st.k, a, dt, a ? 24 : 12); st.b = ease(st.b, b, dt, b ? 26 : 7); st.j = ease(st.j, 0, dt, 11);
  }
  function pose(w) {
    if (!w || !(st.k > 0 || st.b > 0)) return null;
    let H = HOLD.blade;
    try { H = GUARD.shieldWorn() ? HOLD.shield : w.ranged ? HOLD.ranged : (w.img === 'fp_hands' || w.img === 'fp_glass') ? HOLD.fist : HOLD.blade; } catch (e) { warnOnce('pose', e); }
    const m = (i, rest) => rest + (H[i] - rest) * st.k * (1 - st.b) + (WIDE[i] - rest) * st.b;
    return { x: m(0, 0) + st.j * 5, y: m(1, 0) + st.j * 9, rotation: m(2, 0) + st.j * 0.1, scale: m(3, 1) };
  }

  // ---------------------------------------------------------------- the key
  // here, and not among the parry sparks (js/motion10.js), where it went dead with them
  const typing = (t) => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  const key = () => String((UPG.keybinds && UPG.keybinds.block) || 'f').toLowerCase();
  window.addEventListener('keydown', (ev) => {
    try {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || !has() || !ev.key || typing(ev.target)) return;
      if (G.state !== 'play' || G.openPanel || G.dead || UPG.rebinding || ev.key.toLowerCase() !== key()) return;
      release('key'); st.code = ev.code || key(); press('key');   // (a key that comes down again was let go, wherever that was)
    } catch (e) { warnOnce('key', e); }
  });
  window.addEventListener('keyup', (ev) => { try { if (st.src.has('key') && ((ev.code && ev.code === st.code) || (ev.key && ev.key.toLowerCase() === key()))) { st.code = null; release('key'); } } catch (e) { warnOnce('key', e); } });
  window.addEventListener('blur', () => drop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); });

  // ---------------------------------------------------------------- wiring
  function wire() {
    const _at = attack;
    attack = function (label) {
      if (G.state !== 'play' || G.dead || inHands()) return _at.apply(this, arguments);          // (in a foe's hands a swing is a struggle)
      if (st.broke > 0) return undefined;
      if (up() && st.src.size) {
        let can = false; try { can = ARMS12.S.bash && ARMS12.shieldUsable(); if (can && (ARMS12.st.bashT > 0 || ARMS12.bash(false))) return undefined; } catch (e) { can = false; }
        if (!(st.sayT > 0)) { st.sayT = B.SAY; msg(TX.lower, '', 1800); }
        return undefined;
      }
      const r = _at.apply(this, arguments);
      // what is left of a tap does not cover a blow of your own
      try { if (UPG.blocking && (G.attack.t > 0 || (STRIKE200.st && STRIKE200.st.pend))) lower(); } catch (e) { warnOnce('attack', e); }
      return r;
    };
    // Riposte of Fortis: the stagger a parry has given (js/strike200.js) lasts longer. Where a fight gives none, or takes it
    // back when its own step ends, this adds nothing
    const _dp = damagePlayer;
    damagePlayer = function () {
      const gs = GUARD.state, e = gs.foe, q = gs.parried, s0 = e ? e.stun || 0 : 0, r = _dp.apply(this, arguments);
      if (e && gs.parried > q && perk(G.player) && e.stun > s0) e.stun = Math.max(e.stun, B.STUN);
      return r;
    };
    const _up = update;
    update = function (dt) {
      st.ticked = false; const r = _up.apply(this, arguments);
      try { if (!st.ticked && SYNC19.isGuest()) tick(dt); } catch (e) { warnOnce('guest', e); }
      return r;
    };
  }
  function reset() { st.src.clear(); st.code = null; st.broke = 0; st.k = st.b = st.j = st.sayT = 0; st.told = false; if (has()) lower(); fresh(); }

  window.GUARD230 = {
    B, TX, LINES, st, up, parrying, broken, front, stops, turns, pace, press, release, drop, reset, raise, tick, pose,
    charge, beat, turned, jolt, told, partnerPress, partnerTick, partnerBlow,
    get quiet() { return st.quiet; }, get n() { return st.n; },
  };
  try { wire(); } catch (e) { warnOnce('wire', e); }
})();
