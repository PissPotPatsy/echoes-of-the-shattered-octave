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
//   - attacked (it loses health to anyone: a blow, a bolt, a partner's swing), it is a soldier from then on: it lets go
//     and fights with its halberd (js/moves203.js draws both).
//  Presentation-free rules (no Math.random; counted in steps); the pictures are js/moves203.js's. Options →
//  Graphics & access → "Legionnaires: Seize first / Strike". On by default.
//
//  SEIZE205.provoked(e) · SEIZE205.holding(e) · SEIZE205.S (state) · SEIZE205.TX · SEIZE205.setOn(b)
//  [PROPOSED] HOLD 1.6 s, a struggle 0.18 s (+ Strength/400 s), the alarm's noise 6 and reach 14 cells, a broken hold
//  stuns it 0.6 s. A co-op partner is struck, not seized, for now (the partner's blows take another road, js/partner19.js).
// ============================================================
'use strict';

const SEIZE205 = (() => {
  const KEY = 'echoes-seize205';
  const B = { HOLD: 1.6, STRUGGLE: 0.18, ALARM_NOISE: 6, ALARM_REACH: 14, BREAK_STUN: 0.6 };
  const TX = {
    take: 'The Legionnaire takes you by the arms.',
    free: 'You wrench free of its gauntlets.',
    alarm: 'Its bell gathers itself, and sounds: one enormous note.',
    struggle: 'You strain against the gauntlets.',
    optLabel: 'Legionnaires', optHint: 'Seize first: a Legionnaire tries to take you by the arms until it is attacked (the books). Strike: it fights with its halberd from the first',
    on: 'Seize first', off: 'Strike',
  };
  const S = { on: true, by: null, hold: 0, presses: 0, keys0: '', cur: null, st: { seizes: 0, frees: 0, alarms: 0, parried: 0 } };
  try { const v = localStorage.getItem(KEY); if (v === '0') S.on = false; } catch (e) { /* no storage */ }
  const isLeg = (e) => !!(e && e.kind === 'enemy' && (e.type === 'legionnaire' || e.sprite === 'legionnaire') && !e.dead);
  const provoked = (e) => !!(e && (e.p205prov || !S.on));
  const holding = (e) => !!(S.by && S.by === e && S.hold > 0);
  const say = (t, k, ms) => { try { if (typeof msg === 'function') msg(t, k || '', ms || 2200); } catch (e) { /* no HUD */ } };
  function release(why) {
    const e = S.by; S.by = null; S.hold = 0; S.presses = 0;
    if (e && why === 'free') { e.stun = Math.max(e.stun || 0, B.BREAK_STUN); S.st.frees++; say(TX.free, 'good', 1800); }
    if (e && why === 'alarm') {
      S.st.alarms++; say(TX.alarm, 'bad', 3200);
      try { addNoise(B.ALARM_NOISE); } catch (err) { /* no noise */ }
      try { for (const o of G.ents) if (o !== e && o.kind === 'enemy' && !o.dead && !o.hidden && !o.passive && o.state !== 'passive' && Math.hypot(o.x - e.x, o.y - e.y) <= B.ALARM_REACH) { o.state = 'chase'; o.alertT = Math.max(o.alertT || 0, 8); } } catch (err) { /* none */ }
      try { if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx.bellDie) Audio_.sfx.bellDie(); } catch (err) { /* no sound */ }
    }
  }
  function reset() { S.by = null; S.hold = 0; S.presses = 0; S.cur = null; }
  const struggle = () => { const p = G.player; S.hold -= B.STRUGGLE + ((p && p.attrs && p.attrs.Strength) || 0) / 400; S.presses++; if (S.hold <= 0) release('free'); };

  function wire() {
    // which foe is acting (its blow reaches damagePlayer inside its own step)
    if (typeof enemyUpdate === 'function') {
      const _eu = enemyUpdate;
      enemyUpdate = function (e) {
        const was = S.cur; S.cur = e;
        try { return _eu.apply(this, arguments); } finally { S.cur = was; }
      };
    }
    if (typeof damagePlayer === 'function') {
      const _dp = damagePlayer;
      damagePlayer = function (dmg, src) {
        const e = S.cur;
        if (S.on && isLeg(e) && !e.p205prov && G.state === 'play' && !G.dead) {
          // a parry turns the seize aside, as it turns a blow (the parry's own code answers)
          if (typeof UPG !== 'undefined' && UPG.blocking && UPG.parryWindow > 0) { S.st.parried++; return _dp.apply(this, arguments); }
          if (S.by) return;   // already held (by this one, or another whose hands leave no room): no second seize, no blow
          S.by = e; S.hold = B.HOLD; S.presses = 0; S.st.seizes++; say(TX.take, 'bad', 2400);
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
    // held: no step (the traveller's own movement only)
    if (typeof playerMove === 'function') {
      const _pm = playerMove;
      playerMove = function (o, dx, dy) { if (S.by && S.hold > 0 && typeof Engine !== 'undefined' && o === Engine.cam) return _pm.call(this, o, 0, 0); return _pm.apply(this, arguments); };
    }
    if (typeof update === 'function') {
      const _up = update;
      update = function (dt) {
        // provoked: any Legionnaire that has lost health since the last step
        try { for (const e of G.ents) if (isLeg(e)) { if (e._p205hp != null && e.hp < e._p205hp - 0.001) e.p205prov = true; e._p205hp = e.hp; } } catch (err) { /* none */ }
        const r = _up.apply(this, arguments);
        try {
          if (S.by) {
            const e = S.by;
            if (!isLeg(e) || e.p205prov || G.dead || !G.ents.includes(e)) release(e && e.p205prov ? 'attacked' : 'gone');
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
    S, B, TX, provoked, holding, reset, isLeg,
    setOn(v) { S.on = !!v; if (!S.on) reset(); try { localStorage.setItem(KEY, S.on ? '1' : '0'); } catch (e) { /* none */ } },
  };
  try { wire(); wireOptions(); } catch (e) { try { console.warn('seize205: ' + e.message); } catch (x) { /* none */ } }
  return api;
})();
if (typeof window !== 'undefined') window.SEIZE205 = SEIZE205;
