// ============================================================
//  strike200 — Phase 200 (the polish run, 14 Dec 2026): the blow lands at the strike.
//
//  The owner, 14 Dec: "work on the blow being decided at the tick, there needs to be some windup. every attack, defend
//  and hit should feel like there is weight behind each of them."
//
//  Before this, a swing was decided the instant you clicked, before the weapon had moved, and an enemy's first blow
//  landed with no warning at all (its cooldown began at nothing). With the switch on:
//
//    your swing     click, and the weapon draws back (the wind-up); the blow is found, rolled and dealt on the step the
//                   picture shows it coming through, 40% of the way into the swing (20% for a shot). The swing takes as
//                   long as it always did, so nothing is slower; a great maul's wind-up is four times a knife's because its swing is.
//                   A foe that has stepped away by then is missed. A heavy blow taken mid wind-up breaks the swing.
//    their swing    a foe in reach draws back first, for a time set by its weight (counted in the same ticks), and is committed: it does not follow
//                   you while it winds, and the blow comes when the wind-up ends. Step out of reach and it finds air and
//                   is left open a moment longer. Its first blow winds up like every other.
//    the guard      a parried blow staggers the one who threw it. A blocked blow still shoves you back, half as far.
//    weight         a blow that lands shoves a light foe back and can break its wind-up; a heavy foe barely moves and a
//                   boss not at all. A blow you take shoves you. The world holds still for a moment on a landed blow, the
//                   longer the heavier the weapon (hit-stop), and the view jolts.
//
//  The switch is Options, Graphics & access: "Combat: New / As before" (localStorage 'echoes-strike200'), As before
//  until the owner says otherwise (his gate: the rollout waits for his word). Off, this module does nothing at all and
//  the game is exactly as it was.
//
//  Rules kept: nothing here calls Math.random (a swing draws exactly the numbers it drew before, at the strike instead of
//  the click); every timer is counted in whole ticks of 1/7200 s summed from the step (a sixtieth is 120, a thirtieth
//  240); your wind-up is a whole number of thirtieths and a foe's a whole number of sixtieths, so a world stepped in
//  thirtieths strikes on the same instant as one stepped in sixtieths; nothing reads the wall clock; nothing is saved (a swing in the air is not kept by a save).
//  Reduce motion: no jolt of the view and no hold. The hold also obeys the Hit-stop switch (js/flourish11.js) and is
//  left out while a partner is in the game (it would hold the host's sending too).
//  Not here yet: two blades (dual wield) keep the old timing, because the hand is chosen inside the swing.
//
//  Wrapped, never edited: attack, update, enemyUpdate, damagePlayer (this module is the outermost of each but for
//  js/mast123.js). js/anim.js and js/sync19.js ask windOf() how long a foe's wind-up pose shows.
// ============================================================
'use strict';

const STRIKE200 = (function () {
  const KEY = 'echoes-strike200';
  const S = { on: true };   // the owner, 20 Dec 2026 (C13): the new fight is the default; "As before" stays in Options for now
  const U = 7200, STEP = 240;                              // ticks a second; every threshold is a multiple of STEP
  const B = {
    F_MELEE: 0.4, F_RANGED: 0.2,                           // how far into the swing the blow lands
    WIND: { light: 9, mid: 14, heavy: 18, golem: 22 },    // thirtieths of a second a foe draws back, by its weight
    OLD_POSE: 0.38,                                        // the wind-up pose's old fixed lead (js/anim.js)
    WHIFF: 10,                                             // extra thirtieths a foe is open after it finds air
    PARRY_STUN: 0.9,                                       // a parried foe staggers this long
    KNOCK: 0.3, KNOCK_MAX: 0.6, KNOCK_SPEED: 5,            // tiles a landed blow shoves a foe: KNOCK x weapon mass / foe heft
    BREAK_AT: 0.85,                                        // mass / heft at which a blow breaks a foe's wind-up
    BREAK_STUN: 0.3, BREAK_COOL: 20,                       // a broken wind-up: staggered this long, and this many thirtieths before it can wind again
    PUSH: 2.2, PUSH_MIN: 0.08, PUSH_MAX: 0.55, PUSH_SPEED: 3.5,   // tiles a blow shoves you: PUSH x share of health lost
    SWING_BREAK: 0.12,                                     // a blow taking this share of your health breaks your swing
    STOP: 1.5,                                             // hit-stop: round(STOP x mass) steps of a thirtieth
    JOLT: 0.11,                                            // view jolt per unit of weapon mass on a landed blow
  };
  const TX = {
    row: 'Combat', rowHint: 'New: blows land at the strike, after a wind-up, with weight. As before: decided at the click',
    optNew: 'New', optOld: 'As before',
    broke: 'The blow breaks your swing.',
    wide: '{0} swings wide.',
  };
  const st = { pend: null, inStrike: false, stop: 0, striker: null, knocks: [], push: null,
    winds: 0, strikes: 0, enemyWinds: 0, enemyWhiffs: 0, parryStaggers: 0, breaks: 0, swingBreaks: 0, stops: 0, lastNeed: 0 };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('strike200: ' + k, e); } catch (_) { /* no console */ } } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ticks = (dt) => Math.round(dt * U);
  const reduced = () => { try { return typeof GFX !== 'undefined' && !!GFX.reduceMotion; } catch (e) { return false; } };
  const T = (s, a) => (a == null ? s : s.replace('{0}', a));   // msg() and the page's own translator put the French in (tools/i18n/p200-strike.tsv)
  const say = (s, cls, ms) => { try { msg(s, cls || '', ms || 1600); } catch (e) { /* no HUD */ } };

  function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o.on === 'boolean') S.on = o.on; } catch (e) { /* default */ } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  function setOn(v) { S.on = !!v; save(); if (!S.on) reset(); }
  function reset() {
    if (st.pend && typeof G !== 'undefined' && G.attack) G.attack.t = 0;
    st.pend = null; st.stop = 0; st.knocks.length = 0; st.push = null; st.striker = null;
    try { for (const e of G.ents) if (e.s200) { e.s200 = null; e.s200n = 0; } } catch (e) { /* no world yet */ }
  }

  // ---------------------------------------------------------------- weights
  function weaponMass() {
    try { const p = G.player, m = typeof FEEL88 === 'object' ? FEEL88.massOf(p.weapons[p.weapon]) : 1; return m || 0.6; } catch (e) { return 1; }   // a fist or the glass arm: 0.6
  }
  function classOf(e) { try { return typeof ARMS12 === 'object' ? ARMS12.classify(e) : 'light'; } catch (err) { return 'light'; } }
  function heftOf(e) { const c = classOf(e); return c === 'boss' ? Infinity : c === 'heavy' ? 2.4 : clamp(((e.def && e.def.hp) || 20) / 30, 0.6, 1.6); }
  // how long this foe draws back before its blow, in seconds (a whole number of thirtieths)
  function windOf(e) {
    if (!S.on) return B.OLD_POSE;
    const d = (e && e.def) || {};
    if (e && e.type === 'golem') return B.WIND.golem / 30;
    const c = classOf(e);
    return (c === 'boss' || c === 'heavy' ? B.WIND.heavy : d.cacophony ? B.WIND.light : B.WIND.mid) / 30;
  }
  const baseCool = (e) => (e.type === 'golem' ? 2.2 : (e.def && e.def.cacophony ? 1.1 : 1.5));   // js/game.js enemyUpdate's own numbers

  // who this foe is after: the host, or in co-op the guest (js/partner19.js)
  function targetOf(e) {
    try { if (typeof PARTNER19 !== 'undefined' && PARTNER19.S && PARTNER19.S.active && !PARTNER19.S.paused && e.p19t === 'guest') return { x: PARTNER19.S.x, y: PARTNER19.S.y, guest: true, feet: PARTNER19.S.feet || 0 }; } catch (err) { /* host */ }
    return { x: Engine.cam.x, y: Engine.cam.y, guest: false, feet: feetOf(G.player) };
  }

  // ---------------------------------------------------------------- your swing
  function wireAttack() {
    const _at = attack;
    attack = function (dirLabel) {
      if (!S.on || st.inStrike) return _at.apply(this, arguments);
      try {
        if (G.state !== 'play' || G.dead) return _at.apply(this, arguments);
        if (st.pend) return undefined;                                      // already drawing back
        if (G.attack.t > 0 || G.song.t > 0) return _at.apply(this, arguments);
        const p = G.player, w = currentWeapon();
        // what refuses a swing outright is said at once, as before
        if (w.type === 'glass' && G.glassLock > 0) return _at.apply(this, arguments);
        if (w.ammo && !((p[w.ammo] || 0) > 0)) return _at.apply(this, arguments);
        // guard up with a shield: that click is the shield bash (js/arms12.js), which has its own timing
        if (typeof ARMS12 === 'object') {
          if (ARMS12.st.bashT > 0) return undefined;                          // mid-bash: no swing (as js/arms12.js has it)
          if (ARMS12.dualActive()) return _at.apply(this, arguments);         // two blades: the old timing, for now
          if (typeof UPG !== 'undefined' && UPG.blocking && UPG.parryCool > 0 && ARMS12.S.bash && ARMS12.shieldUsable() && ARMS12.bash(false)) return undefined;   // the bash was thrown
        }
        // (Phase 205) what slows the whole swing slows its wind-up too: under water (js/deep16.js) the weapon comes slow
        let slow = 1; try { if (typeof DEEP16 === 'object' && DEEP16 && DEEP16.underwater && DEEP16.underwater()) slow = DEEP16.B.WEAPON_SLOW || 1; } catch (e) { slow = 1; }
        const sp = (w.speed > 0 ? w.speed : 0.4) * slow, f = w.ranged ? B.F_RANGED : B.F_MELEE;
        const need = Math.max(STEP, Math.round(f * sp * 30) * STEP);
        st.pend = { dir: dirLabel, n: 0, need, weapon: p.weapon, speed: sp };
        st.lastNeed = need; st.winds++;
        G.attack.t = sp; G.attack.dur = sp; G.attack.dirLabel = dirLabel;   // the picture begins now; the blow comes at the strike
        return undefined;
      } catch (e) { warnOnce('attack', e); st.pend = null; return _at.apply(this, arguments); }
    };
  }
  function strike() {
    const pd = st.pend; st.pend = null;
    const before = new Map(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) before.set(e, e.hp);
    G.attack.t = 0; st.inStrike = true;
    try { attack(pd.dir); } finally { st.inStrike = false; }
    if (!(G.attack.t > 0)) return;                                           // refused after all (nothing swung)
    st.strikes++;
    G.attack.t = G.attack.dur * (1 - pd.need / U / pd.speed);               // the same motion goes on from where the wind-up left it
    let landed = false; const m = weaponMass();
    for (const [e, hp] of before) {
      if (!(e.hp < hp)) continue; landed = true;
      if (e.dead || e.hp <= 0) continue;
      const heft = heftOf(e); if (heft === Infinity) continue;
      const want = Math.min(B.KNOCK_MAX, B.KNOCK * m / heft);
      if (want >= 0.05 && typeof ARMS12 === 'object') { const k = ARMS12.planKnock(e, want); if (k.dist > 0) st.knocks.push({ e, ux: k.ux, uy: k.uy, left: k.dist }); }
      if (m / heft >= B.BREAK_AT && e.state === 'chase' && e.s200 === 'wind') {           // it was drawing back: the blow breaks it
        e.s200 = null; e.s200n = 0; e.s200miss = 2; e.cool = Math.max(windOf(e) + B.BREAK_COOL / 30, 0); e.stun = Math.max(e.stun || 0, B.BREAK_STUN); st.breaks++;
      }
    }
    if (landed) {
      if (holdAllowed()) { st.stop = Math.max(1, Math.round(B.STOP * m)) * STEP; st.stops++; }
      try { if (!reduced() && typeof FEEL === 'object' && FEEL.state) FEEL.state.shake = Math.max(FEEL.state.shake || 0, clamp(B.JOLT * m, 0, 0.3)); } catch (e) { /* no view feel */ }
    }
  }

  // the hold on a landed blow: not under Reduce motion, not with Hit-stop switched off, not with a partner in the game
  function holdAllowed() {
    try {
      if (reduced() || (typeof GFX !== 'undefined' && GFX.hitstop === false)) return false;
      if (typeof PARTNER19 !== 'undefined' && PARTNER19.S && PARTNER19.S.active) return false;
    } catch (e) { return false; }
    return true;
  }

  // ---------------------------------------------------------------- shoves (a foe's, and yours)
  function tickKnocks(dt) {
    for (let i = st.knocks.length - 1; i >= 0; i--) {
      const k = st.knocks[i], e = k.e; if (e.dead || e.hidden || G.ents.indexOf(e) < 0) { st.knocks.splice(i, 1); continue; }
      const s = Math.min(k.left, B.KNOCK_SPEED * dt), nx = e.x + k.ux * s, ny = e.y + k.uy * s;
      if (solidAt(nx, ny, e)) { st.knocks.splice(i, 1); continue; }
      e.x = nx; e.y = ny; k.left -= s; if (k.left <= 1e-4) st.knocks.splice(i, 1);
    }
    const p = st.push; if (!p) return;
    const c = Engine.cam, s = Math.min(p.left, B.PUSH_SPEED * dt), dx = p.ux * s, dy = p.uy * s;
    let ok = true;
    try { if ((G.map.lvls || G.map.smooth) && G.map.groundAt(c.x + dx, c.y + dy) < feetOf(G.player) - 0.5) ok = false; } catch (e) { /* flat */ }   // never off a ledge
    if (!ok) { st.push = null; return; }
    const hit = playerMove(c, dx, dy);                                        // the game's own way of moving you: walls stop it
    p.left -= s; if (p.left <= 1e-4 || (hit.bx && hit.by)) st.push = null;
  }

  // ---------------------------------------------------------------- the step
  function wireUpdate() {
    const _up = update;
    update = function (dt) {
      if (!S.on || !(dt > 0)) return _up.apply(this, arguments);
      try {
        if (G.state !== 'play' || G.dead || !G.map) { if (st.pend || st.stop || st.push || st.knocks.length) reset(); return _up.apply(this, arguments); }
        if (st.stop > 0) { st.stop = Math.max(0, st.stop - ticks(dt)); return undefined; }        // the hold on a landed blow
        const pd = st.pend;
        if (pd) {
          if (G.player.weapon !== pd.weapon) { st.pend = null; G.attack.t = 0; }                  // changed weapons mid wind-up
          else { pd.n += ticks(dt); if (pd.n >= pd.need) strike(); }
        }
        tickKnocks(dt);
      } catch (e) { warnOnce('update', e); st.pend = null; st.stop = 0; }
      return _up.apply(this, arguments);
    };
  }

  // ---------------------------------------------------------------- their swing
  function wireEnemies() {
    const _eu = enemyUpdate;
    const run = (self, args, e) => { const was = st.striker; st.striker = e; try { return _eu.apply(self, args); } finally { st.striker = was; } };
    enemyUpdate = function (e, dt) {
      if (!S.on || !e || e.kind !== 'enemy' || e.dead || e.hidden || !e.def) return _eu.apply(this, arguments);
      const d = e.def; if (e.s200miss > 0) e.s200miss--;
      if (e.state !== 'chase' || e.stun > 0 || !d.reach) { if (e.s200) { e.s200 = null; e.s200n = 0; } return run(this, arguments, e); }
      let tg, inReach;
      try { tg = targetOf(e); inReach = Math.hypot(tg.x - e.x, tg.y - e.y) <= d.reach && Math.abs(feetOf(e) - tg.feet) <= MELEE_RISE; } catch (err) { warnOnce('reach', err); return run(this, arguments, e); }
      const W = windOf(e);
      if (e.s200 !== 'wind') {
        // not winding yet. A first blow (cooldown at nothing) is given its wind-up; then the game's own step runs, and
        // only if that step really counted the cooldown down (it does not for a hound afraid of glass, a netted or
        // routed foe, one under a disguise's eye...) and it has come within the wind-up is the foe committed.
        if (inReach && e.cool <= 0) { e.cool = W; e.s200miss = 2; }   // (s200miss: not a blow just struck, for the guest's picture, js/sync19.js)
        const c0 = e.cool, r = run(this, arguments, e);
        if (inReach && e.state === 'chase' && !(e.stun > 0) && e.cool < c0 && e.cool > 0 && e.cool <= W + 1e-6) {
          e.s200 = 'wind'; e.s200n = Math.max(1, Math.round(e.cool * 60)) * (STEP / 2); st.enemyWinds++;
        }
        return r;
      }
      // winding: counted here, in ticks, whether you are still there or not
      e.s200n -= ticks(dt);
      if (!inReach) {
        if (e.s200n <= 0) {
          e.s200 = null; e.s200n = 0; e.cool = baseCool(e) + B.WHIFF / 30; e._strike = 0.22; st.enemyWhiffs++;
          try { Audio_.sfx.swing({ twoHanded: typeof SOUND207 !== 'undefined' && SOUND207.metal(e) }); } catch (err) { /* no sound */ }   // (Phase 207) a Legionnaire's halberd, a golem's arm: a heavy swing
          if (!tg.guest) say(T(TX.wide, theName(d.name, true)), '', 1400);
        } else e.cool = e.s200n / U;
        return undefined;                                     // rooted: it does not follow you while it winds
      }
      if (e.s200n > 0) { e.cool = 1; const r = run(this, arguments, e); if (e.s200 === 'wind') e.cool = e.s200n / U; return r; }   // the game's step, with the blow held back
      e.cool = 0; const r = run(this, arguments, e);          // the wind-up ends on this step: the game deals the blow
      e.s200 = null; e.s200n = 0; if (e.cool <= 0) e.cool = baseCool(e);   // (it did not, after all: something stayed its hand)
      return r;
    };
  }

  // ---------------------------------------------------------------- a blow you take, block or turn
  function wireHurt() {
    const _dp = damagePlayer;
    damagePlayer = function (dmg, src) {
      const e = st.striker;
      if (!S.on || !e) return _dp.apply(this, arguments);
      let guest = false; try { guest = targetOf(e).guest; } catch (err) { guest = false; }
      if (guest) return _dp.apply(this, arguments);           // the guest's own page feels its own blows
      const p = G.player, hp0 = p.hp, gs = typeof GUARD !== 'undefined' ? GUARD.state : null, b0 = gs ? gs.blocked : 0, q0 = gs ? gs.parried : 0;
      const r = _dp.apply(this, arguments);
      try {
        if (gs && gs.parried > q0) { e.stun = Math.max(e.stun || 0, B.PARRY_STUN); st.parryStaggers++; return r; }
        const lost = hp0 - p.hp; if (!(lost > 0) || G.dead || !(p.hpMax > 0)) return r;
        const share = lost / p.hpMax, blocked = !!(gs && gs.blocked > b0), c = Engine.cam;
        let ux = c.x - e.x, uy = c.y - e.y; const len = Math.hypot(ux, uy) || 1; ux /= len; uy /= len;
        st.push = { ux, uy, left: clamp(B.PUSH * share, B.PUSH_MIN, B.PUSH_MAX) * (blocked ? 0.5 : 1) };
        if (st.pend && !blocked && share >= B.SWING_BREAK) { st.pend = null; G.attack.t = 0; st.swingBreaks++; say(T(TX.broke), 'bad', 1500); }
      } catch (err) { warnOnce('hurt', err); }
      return r;
    };
  }

  // ---------------------------------------------------------------- the Options row
  function appendRows() {
    const grid = document.querySelector('#modal-panel .ctl-grid');
    if (!grid || document.getElementById('s200-combat')) return;
    const lab = document.createElement('span'); lab.className = 'gfx-label'; lab.textContent = T(TX.row) + ' ';
    const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = T(TX.rowHint); lab.appendChild(sm);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dfbtn small'; b.id = 's200-combat'; b.setAttribute('aria-label', T(TX.row));
    const sync = () => { b.textContent = T(S.on ? TX.optNew : TX.optOld); b.setAttribute('aria-pressed', S.on ? 'true' : 'false'); b.classList.toggle('sel', S.on); };
    b.onclick = () => { setOn(!S.on); sync(); };
    sync(); grid.appendChild(lab); grid.appendChild(b);
  }
  function wireLoads() {
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { try { reset(); } catch (e) { warnOnce('load', e); } return _l.apply(this, arguments); }; }
    if (typeof restoreGame === 'function') { const _r = restoreGame; restoreGame = function () { try { reset(); } catch (e) { warnOnce('restore', e); } return _r.apply(this, arguments); }; }
  }
  function wireOptions() {
    if (typeof renderAccessibilityMenu !== 'function') return;
    const _acc = renderAccessibilityMenu;
    renderAccessibilityMenu = function () { const r = _acc.apply(this, arguments); try { appendRows(); } catch (e) { warnOnce('rows', e); } return r; };
  }

  load();
  try { wireAttack(); wireUpdate(); wireEnemies(); wireHurt(); wireLoads(); wireOptions(); } catch (e) { warnOnce('wiring', e); }
  return { S, B, st, TX, U, STEP, setOn, reset, windOf, heftOf, weaponMass, holdAllowed, appendRows };
})();
if (typeof window !== 'undefined') window.STRIKE200 = STRIKE200;
