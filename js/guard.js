// guard — what a guard does to a blow (Phase 10; Phase 230: held, and before you only).
// How it is raised, held, let down and beaten down is js/guard230.js, the same for every input. Here:
//   - inside the parry window a melee blow is turned aside: no damage;
//   - while the guard is up after that it is blocked: half damage, a third with a shield worn. Bolts, traps, falls and
//     Songs are never blocked (whoever deals them clears inMelee: js/office221.js unguarded);
//   - both only for a blow from in front (GUARD230.front); from behind it lands whole.
// state.foe is whose step is running (or whose blow it is, when a fight deals it outside its own step).
'use strict';

const GUARD = (() => {
  const st = { inMelee: false, foe: null, parried: 0, blocked: 0 };
  function shieldWorn() {
    try { return typeof worn === 'function' && !!worn('shield') && !(typeof shieldBlocked === 'function' && shieldBlocked()); } catch (e) { return false; }
  }
  // the part of a blocked blow that comes through, for the player or, in co-op, for the partner (js/guard230.js)
  function share(p) { let s; try { s = p && p !== G.player ? !!(p.armor && p.armor.shield) : shieldWorn(); } catch (e) { s = shieldWorn(); } return s ? GUARD230.B.SHIELD : GUARD230.B.SHARE; }
  function wire() {
    if (typeof enemyUpdate === 'function') {
      const _eu = enemyUpdate;
      enemyUpdate = function (e) {
        const melee = !!(e && e.kind === 'enemy' && e.def);
        const was = st.inMelee, foe = st.foe; st.inMelee = melee; st.foe = melee ? e : null;
        try { return _eu.apply(this, arguments); } finally { st.inMelee = was; st.foe = foe; }
      };
    }
    if (typeof damagePlayer === 'function') {
      const _dp = damagePlayer;
      damagePlayer = function (dmg, src) {
        if (st.inMelee && G.state === 'play' && GUARD230.stops(st.foe)) {
          if (UPG.parryWindow > 0) {
            st.parried++; GUARD230.turned();
            try { msg('You turn the blow aside.', 'good', 1600); Audio_.sfx.swing(); } catch (e) { /* no HUD */ }
            return;
          }
          st.blocked++; GUARD230.jolt();
          dmg = Math.max(1, Math.round(dmg * share(G.player)));
        }
        return _dp.call(this, dmg, src);
      };
    }
    if (typeof update === 'function') {
      const _up = update;
      update = function (dt) {
        if (typeof GUARD230 === 'object') GUARD230.tick(dt);
        return _up.apply(this, arguments);
      };
    }
  }
  wire();
  return { state: st, shieldWorn, share };
})();
if (typeof window !== 'undefined') window.GUARD = GUARD;
