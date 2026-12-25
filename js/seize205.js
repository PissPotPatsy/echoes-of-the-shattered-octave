// ============================================================
//  seize205 — Phase 205: a Carillon Legionnaire seizes before it strikes.
//
//  The owner, 20 Dec 2026: "the legionnaires should attempt a seize until they are attacked". The books (Book One,
//  manuscript 1851-1855; the lore brief army/POLISH/LORE_CREATURES_FIGHT.md §3): "It raised its hands — long pewter
//  gauntlets, slowly, with that small sound of oiled joints — and came toward him to take him by the arms"; its real
//  weapon is the alarm, the bell gathering "for the one enormous note that would have woken every soul in the quarry".
//
//  The rule, for a Legionnaire that has not been attacked:
//   - its blow is a seize. The game's own blow is made exactly as before (when it falls, the hit roll, every random
//     number in the same order); where it would hurt you, it takes you by the arms instead: no damage.
//   - held, you cannot move or swing for HOLD seconds. Every swing or new step you try is a struggle that shortens the
//     hold (more with Strength). A well-timed parry still turns it aside, as it turns a blow.
//   - if the hold runs out, the bell sounds its alarm: a great noise that brings every foe in earshot. Then it lets go.
//   - if you wrench free, it reels a moment.
//   - (Phase 215, the owner, 22 Dec 19:29: "grab a should be his first move but if the player resists then yeah he can
//     attack") resisted, it is a soldier from then on: wrenching free of its hold, or turning its seize aside with a
//     parry, provokes it as a blow does. Left to run out (the alarm), the hold provokes nothing: it seizes again.
//   - attacked (it loses health to anyone: a blow, a bolt, a partner's swing), it is a soldier from then on: it lets go
//     and fights with its halberd (js/moves203.js draws both).
//  Presentation-free rules (no Math.random; counted in steps); the pictures are js/moves203.js's. Options →
//  Graphics & access → "Legionnaires: Seize first / Strike". On by default.
//
//  SEIZE205.provoked(e) · SEIZE205.holding(e) · SEIZE205.S (state) · SEIZE205.TX · SEIZE205.setOn(b)
//  [PROPOSED] HOLD 1.6 s, a struggle 0.18 s (+ Strength/400 s), the alarm's noise 6 and reach 14 cells, a broken hold
//  stuns it 0.6 s.
//  Co-op (owner, 20 Dec: "work on the co op"): on the host a Legionnaire's blow at the partner (js/partner19.js plays the
//  guest's traveller) seizes the partner the same way: the host stops taking the guest's steps (SYNC19.setGuestFrozen)
//  and swings, and tells the guest (SYNC19.extend 's205'); on the guest's page the traveller cannot step or swing, and
//  each swing or new step is sent to the host as a struggle (action 'p.s205'). The host's figures carry, per foe,
//  whether it is staggered, holding someone and provoked (js/sync19.js entTuple), so the guest's Legionnaires are drawn
//  as the host's are.
// ============================================================
'use strict';

const SEIZE205 = (() => {
  const KEY = 'echoes-seize205';
  const B = { HOLD: 1.6, STRUGGLE: 0.18, ALARM_NOISE: 6, ALARM_REACH: 14, BREAK_STUN: 0.6 };
  const TX = {
    take: 'The Legionnaire takes you by the arms.',
    takeP: 'A Legionnaire takes your partner by the arms.',
    free: 'You wrench free of its gauntlets.',
    alarm: 'Its bell gathers itself, and sounds: one enormous note.',
    struggle: 'You strain against the gauntlets.',
    optLabel: 'Legionnaires', optHint: 'Seize first: a Legionnaire tries to take you by the arms until it is attacked or resisted (the books). Strike: it fights with its halberd from the first',
    on: 'Seize first', off: 'Strike',
  };
  const S = { on: true, by: null, hold: 0, presses: 0, keys0: '', cur: null, remote: false, st: { seizes: 0, frees: 0, alarms: 0, parried: 0, guestSeizes: 0, guestStruggles: 0 } };
  const G2 = { by: null, hold: 0, presses: 0, froze: false, budget: 0 };   // the co-op partner held (on the host's page); budget: struggles the guest may make (12 a second, counted in game time)
  try { const v = localStorage.getItem(KEY); if (v === '0') S.on = false; } catch (e) { /* no storage */ }
  const isLeg = (e) => !!(e && e.kind === 'enemy' && (e.type === 'legionnaire' || e.sprite === 'legionnaire') && !e.dead);
  const provoked = (e) => !!(e && (e.p205prov || !S.on));
  const holding = (e) => !!(e && ((S.by && S.by === e && S.hold > 0) || (G2.by && G2.by === e) || e._p205hold));
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null);
  const PS = () => { try { return typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.S ? PARTNER19.S : null; } catch (e) { return null; } };
  // inside PARTNER19's turn of the partner (asPartner), the player is the partner's
  const guestTurn = () => { const ps = PS(); return !!(ps && ps.pp && G.player === ps.pp); };
  const tellG = (t, k) => { try { const sy = SY(); if (sy && sy.isHost()) sy.tellGuest(t, k); } catch (e) { /* none */ } };
  const say = (t, k, ms) => { try { if (typeof msg === 'function') msg(t, k || '', ms || 2200); } catch (e) { /* no HUD */ } };
  function release(why, R) {
    R = R || S; const guest = R === G2, e = R.by; R.by = null; R.hold = 0; R.presses = 0;
    if (guest && G2.froze) { G2.froze = false; try { const sy = SY(); if (sy) sy.setGuestFrozen(false); } catch (err) { /* none */ } }
    // (Phase 215) wrenched free, it has been resisted: from now on it fights (the owner, 22 Dec 19:29)
    if (e && why === 'free') { e.stun = Math.max(e.stun || 0, B.BREAK_STUN); e.p205prov = true; S.st.frees++; if (guest) tellG(TX.free, 'good'); else say(TX.free, 'good', 1800); }
    if (e && why === 'alarm') {
      S.st.alarms++; say(TX.alarm, 'bad', 3200); if (guest) tellG(TX.alarm, 'bad');
      try { addNoise(B.ALARM_NOISE); } catch (err) { /* no noise */ }
      try { for (const o of G.ents) if (o !== e && o.kind === 'enemy' && !o.dead && !o.hidden && !o.passive && o.state !== 'passive' && Math.hypot(o.x - e.x, o.y - e.y) <= B.ALARM_REACH) { o.state = 'chase'; o.alertT = Math.max(o.alertT || 0, 8); } } catch (err) { /* none */ }
      try { if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx.bellDie) Audio_.sfx.bellDie(); } catch (err) { /* no sound */ }
    }
  }
  function reset() {
    S.by = null; S.hold = 0; S.presses = 0; S.cur = null; S.remote = false;
    if (G2.froze) { try { const sy = SY(); if (sy) sy.setGuestFrozen(false); } catch (e) { /* none */ } }
    G2.by = null; G2.hold = 0; G2.presses = 0; G2.froze = false;
  }
  const strengthOf = (p) => ((p && p.attrs && p.attrs.Strength) || 0) / 400;
  // a struggle: on the guest's page it is sent (the host keeps the hold); on the host, the partner's comes from there
  const struggle = () => {
    if (S.remote) { S.presses++; try { const sy = SY(); if (sy) sy.sendAction({ a: 'p.s205', v: 1 }); } catch (e) { /* none */ } return; }
    S.hold -= B.STRUGGLE + strengthOf(G.player); S.presses++; if (S.hold <= 0) release('free');
  };
  // (review) a guest's struggles are counted at most 12 a second of the host's game time: a burst of actions frees nobody
  const struggleG = () => { if (!G2.by || G2.budget < 1) return; G2.budget -= 1; const ps = PS(); G2.hold -= B.STRUGGLE + strengthOf(ps && ps.pp); G2.presses++; S.st.guestStruggles++; if (G2.hold <= 0) release('free', G2); };
  function seizeGuest(e) {
    G2.by = e; G2.hold = B.HOLD; G2.presses = 0; G2.budget = 1; S.st.seizes++; S.st.guestSeizes++;
    say(TX.takeP, 'bad', 2400); tellG(TX.take, 'bad');
    try { const sy = SY(); if (sy && sy.isHost()) { sy.setGuestFrozen(true); G2.froze = true; } } catch (err) { /* none */ }
    try { const ps = PS(); if (ps) { ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0; ps.hurtT = 0.12; } } catch (err) { /* none */ }
  }

  function wire() {
    // which foe is acting (its blow reaches damagePlayer inside its own step)
    if (typeof enemyUpdate === 'function') {
      const _eu = enemyUpdate;
      enemyUpdate = function (e) {
        const was = S.cur; S.cur = e;
        // (review) one that holds someone stays where it is: it does not walk off holding (nor turn to another)
        const root = !!(e && ((S.by === e && S.hold > 0) || G2.by === e)), x0 = e && e.x, y0 = e && e.y;
        try { return _eu.apply(this, arguments); } finally { S.cur = was; if (root && e) { e.x = x0; e.y = y0; } }
      };
    }
    if (typeof damagePlayer === 'function') {
      const _dp = damagePlayer;
      damagePlayer = function (dmg, src) {
        const e = S.cur;
        // (Phase 219) one a Proctor holds by the neck is not taken by the arms as well
        try { if (S.on && isLeg(e) && !e.p205prov && typeof PRESS219 === 'object' && PRESS219 && (guestTurn() ? PRESS219.G2.by : PRESS219.S.by)) return; } catch (err) { /* no press */ }
        if (S.on && isLeg(e) && !e.p205prov && G.state === 'play' && guestTurn()) {
          // the partner: its guard turns the seize aside as it turns a blow; held already, no second seize and no blow
          // (review) held already: no second seize and no blow; a guard raised while held turns nothing aside (no escape by guarding)
          if (G2.by) return;
          const ps = PS(); if (ps && ps.blockT > 0) { S.st.parried++; e.p205prov = true; return _dp.apply(this, arguments); }
          seizeGuest(e); return;
        }
        if (S.on && isLeg(e) && !e.p205prov && G.state === 'play' && !G.dead) {
          // a parry turns the seize aside, as it turns a blow (the parry's own code answers)
          if (S.by) return;   // already held (by this one, or another whose hands leave no room): no second seize, no blow; (review) and a parry while held frees no one
          if (typeof UPG !== 'undefined' && UPG.blocking && UPG.parryWindow > 0) { S.st.parried++; e.p205prov = true; return _dp.apply(this, arguments); }
          S.by = e; S.hold = B.HOLD; S.presses = 0; S.st.seizes++; say(TX.take, 'bad', 2400);
          // (review) a swing being wound up is dropped: taken by the arms, it never lands (nor becomes a struggle unpressed)
          try { if (typeof STRIKE200 === 'object' && STRIKE200.st && STRIKE200.st.pend) { STRIKE200.st.pend = null; G.attack.t = 0; } } catch (err) { /* none */ }
          try { G.hurtT = 0.12; } catch (err) { /* none */ }
          return;
        }
        return _dp.apply(this, arguments);
      };
    }
    // held: no swing (a swing is a struggle)
    if (typeof attack === 'function') {
      const _at = attack;
      attack = function () { if (S.by && S.hold > 0) { struggle(); return; } return _at.apply(this, arguments); };
    }
    // held: no Song either (a Song is a struggle, as a swing is)
    if (typeof castSong === 'function') {
      const _cs = castSong;
      castSong = function () { if (S.by && S.hold > 0) { struggle(); return; } return _cs.apply(this, arguments); };
    }
    // held: no step (the traveller's own movement only)
    if (typeof playerMove === 'function') {
      const _pm = playerMove;
      playerMove = function (o, dx, dy) { if (S.by && S.hold > 0 && typeof Engine !== 'undefined' && o === Engine.cam) return _pm.call(this, o, 0, 0); return _pm.apply(this, arguments); };
    }
    if (typeof update === 'function') {
      const _up = update;
      update = function (dt) {
        // provoked: any Legionnaire that has lost health since the last step
        // (review) read as a share of its health, so co-op scaling its health up or down is not an attack; and one first seen
        // wounded has been attacked (a save does not keep the flag)
        try { for (const e of G.ents) if (isLeg(e)) { const f = e.hpMax > 0 ? e.hp / e.hpMax : 1; if (e._p205f == null ? f < 0.999 : f < e._p205f - 1e-4) e.p205prov = true; e._p205f = f; } } catch (err) { /* none */ }
        const r = _up.apply(this, arguments);
        try {
          // (review) no longer anyone's guest (left, dropped, or this page now hosts): the host's hold no longer binds here
          if (S.remote) { const sy = SY(); if (!(sy && sy.isGuest())) { S.remote = false; S.by = null; S.hold = 0; } }
          if (S.remote) {
            // the guest's page: the host keeps the hold; a new step pressed is a struggle, sent
            const k = G.keys || {}, now = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].filter((x) => k[x]).join(',');
            if (now && now !== S.keys0) struggle(); S.keys0 = now;
            return r;
          }
          if (G2.by) {
            const e = G2.by, ps = PS();
            if (!isLeg(e) || e.p205prov || !G.ents.includes(e) || !ps || !ps.active || ps.down) release(e && e.p205prov ? 'attacked' : 'gone', G2);
            else if (G.state === 'play' && dt > 0) {
              ps.held = { f: 0, s: 0, run: false }; ps.vx = ps.vy = 0;
              ps.atkT = Math.max(ps.atkT || 0, 0.05); ps.songT = Math.max(ps.songT || 0, 0.05);   // (review) held: no swing or Song by any road
              G2.budget = Math.min(1.5, G2.budget + dt * 12);   // (a burst counts once)
              const reach = ((e.def && e.def.reach) || 1.2) + 0.6;
              if (Math.hypot(ps.x - e.x, ps.y - e.y) > reach) release('gone', G2);              // (review) carried off by anything: let go
              else { G2.hold -= dt; if (G2.hold <= 0) release('alarm', G2); }
            }
          }
          if (S.by) {
            const e = S.by;
            const reach = ((e && e.def && e.def.reach) || 1.2) + 0.6;
            if (!isLeg(e) || e.p205prov || G.dead || !G.ents.includes(e)) release(e && e.p205prov ? 'attacked' : 'gone');
            else if (Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) > reach) release('gone');   // (review) pushed or carried apart: let go
            else if (G.state === 'play' && dt > 0) {
              // a new step key pressed is a struggle
              const k = G.keys || {}, now = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].filter((x) => k[x]).join(',');
              if (now && now !== S.keys0) struggle(); S.keys0 = now;
              if (S.by) { S.hold -= dt; if (S.hold <= 0) release('alarm'); }
            }
          } else S.keys0 = '';
        } catch (err) { /* none */ }
        return r;
      };
    }
    if (typeof loadMap === 'function') { const _lm = loadMap; loadMap = function () { reset(); return _lm.apply(this, arguments); }; }
    // co-op: the host says whether the guest is held; the guest's struggles come back; the partner cannot swing held
    try {
      const sy = SY();
      if (sy && sy.extend) sy.extend('s205', {
        host: () => (G2.by ? 1 : 0),
        guest: (v) => { if (v === 1 && !S.remote) { S.remote = true; S.by = { remote: true }; S.hold = 1e9; S.presses = 0; } else if (v !== 1 && S.remote) { S.remote = false; S.by = null; S.hold = 0; } },
      });
      if (sy && sy.onGuestAction) sy.onGuestAction((a) => { if (a && a.a === 'p.s205') struggleG(); });
      if (typeof PARTNER19 === 'object' && PARTNER19 && typeof PARTNER19.input === 'function') {
        const _in = PARTNER19.input;
        PARTNER19.input = function (cmd) { if (G2.by && cmd && (cmd.t === 'attack' || cmd.t === 'song')) { struggleG(); return { ok: true }; } return _in.apply(this, arguments); };
      }
    } catch (e) { /* co-op without the seize */ }
    if (typeof restoreGame === 'function') { const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); }; }
  }

  // ---------------------------------------------------------------- Options (Graphics & access)
  function wireOptions() {
    if (typeof renderAccessibilityMenu !== 'function' || typeof document === 'undefined') return;
    const _acc = renderAccessibilityMenu;
    renderAccessibilityMenu = function () {
      const r = _acc.apply(this, arguments);
      try {
        const grid = document.querySelector('#modal-panel .ctl-grid');
        if (grid && !document.getElementById('s205-seize')) {
          const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optLabel + ' '));
          const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; label.appendChild(sm);
          const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 's205-seize'; b.type = 'button';
          const sync = () => { b.textContent = S.on ? TX.on : TX.off; b.setAttribute('aria-pressed', S.on ? 'true' : 'false'); };
          b.onclick = () => { api.setOn(!S.on); sync(); };
          sync(); grid.appendChild(label); grid.appendChild(b);
        }
      } catch (e) { /* the menu opens without the row */ }
      return r;
    };
  }
  const api = {
    S, B, TX, G2, provoked, holding, reset, isLeg, struggleGuest: struggleG,
    setOn(v) { S.on = !!v; if (!S.on) reset(); try { localStorage.setItem(KEY, S.on ? '1' : '0'); } catch (e) { /* none */ } },
  };
  try { wire(); wireOptions(); } catch (e) { try { console.warn('seize205: ' + e.message); } catch (x) { /* none */ } }
  return api;
})();
if (typeof window !== 'undefined') window.SEIZE205 = SEIZE205;
