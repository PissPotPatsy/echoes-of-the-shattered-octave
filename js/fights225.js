'use strict';
// ============================================================
//  fights225 — Phase 225: one place where a foe's own fight is asked for.
//
//  Phases 221 to 224 each added a line to js/game.js, js/sync19.js and js/moves221.js for their own foes. From here a fight signs
//  itself in under the word in its foe's def (js/data.js: `own: 'dirge'`), and those three files ask here, once.
//
//    FIGHTS225.add('dirge', { step, code, heard, show, LISTS });
//      step(e, dt, dist, canSee)  true when the foe's own rules moved it this step (js/game.js enemyUpdate)
//      code(e) / heard(e, n)      what it is doing, as a number from 0 to 31, for a co-op guest (js/sync19.js)
//      takes(e, n, how)           (Phase 226, 230) what it takes of anything that hurts it, of n (js/blow230.js): in whole numbers
//      open(e, by)                (Phase 230) true while it stands open (a blow cannot miss it, and counts half as much again), or by how much
//      show(e)                    the picture of it: { mv, u } or { walk } or { stand } or null (js/moves221.js)
//
//  (Phase 226) And its end is seen. For two seconds after one of them falls, the lines that can wait do: that you have reached a level,
//  that your best time and its ghost are kept, that a trophy is yours, that the logbook has been written in; and the banner of a quest
//  that is done (js/flourish11.js asks falling()). What is said of the fall itself is said at once. Then they come, in their order.
//  A fight that has not signed in leaves its foe as it was.
// ============================================================
const FIGHTS225 = (() => {
  const all = Object.create(null);
  const of = (e) => (e && e.def && e.def.own && all[e.def.own]) || null;
  const ask = (e, k, no, ...a) => { const f = of(e); if (!f || !f[k]) return no; const r = f[k](e, ...a); return r == null ? no : r; };
  const FALL = 2, CAN_WAIT = /^You have learned enough from your travels|^You have grown quiet enough|^Level [^.]{1,20}\. Open Character|Your ghost is kept|is yours to keep\b|^Your logbook has been updated/;
  let left = 0; const kept = [];
  const letGo = () => { left = 0; while (kept.length) { const [f, me, a] = kept.shift(); try { f.apply(me, a); } catch (e) { /* no HUD */ } } };
  if (typeof killEnemy === 'function' && typeof msg === 'function') {
    const _ke = killEnemy; killEnemy = function (e) { const f = of(e); if (f && f.step) left = FALL; return _ke.apply(this, arguments); };
    const _m = msg; msg = function (t) { if (left > 0 && !G.dead && CAN_WAIT.test(String(t))) { kept.push([_m, this, arguments]); return undefined; } return _m.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); if (left > 0 && ((left -= dt) <= 0 || G.dead)) letGo(); return r; };
    const _l = loadMap; loadMap = function () { letGo(); return _l.apply(this, arguments); };
    const _r = restoreGame; restoreGame = function () { kept.length = 0; left = 0; return _r.apply(this, arguments); };
    if (typeof startGame === 'function') { const _s = startGame; startGame = function () { kept.length = 0; left = 0; return _s.apply(this, arguments); }; }   // (nor in another game)
  }
  return {
    falling: () => left > 0,
    add(name, f) { all[name] = f; }, of, names: () => Object.keys(all),
    step: (e, dt, dist, see) => !!ask(e, 'step', false, dt, dist, see),
    code: (e) => ask(e, 'code', 0) & 31,
    heard: (e, n) => { ask(e, 'heard', null, n); },
    show: (e) => ask(e, 'show', null),
  };
})();
if (typeof window !== 'undefined') window.FIGHTS225 = FIGHTS225;
