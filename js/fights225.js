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
//      told(e, n)                 (Phase 226) of a blow of n that has landed, how much it takes: what the message says (js/game.js, js/partner19.js)
//      show(e)                    the picture of it: { mv, u } or { walk } or { stand } or null (js/moves221.js)
//  A fight that has not signed in leaves its foe as it was.
// ============================================================
const FIGHTS225 = (() => {
  const all = Object.create(null);
  const of = (e) => (e && e.def && e.def.own && all[e.def.own]) || null;
  const ask = (e, k, no, ...a) => { const f = of(e); if (!f || !f[k]) return no; const r = f[k](e, ...a); return r == null ? no : r; };
  return {
    add(name, f) { all[name] = f; }, of, names: () => Object.keys(all),
    step: (e, dt, dist, see) => !!ask(e, 'step', false, dt, dist, see),
    code: (e) => ask(e, 'code', 0) & 31,
    heard: (e, n) => { ask(e, 'heard', null, n); },
    show: (e) => ask(e, 'show', null),
    told: (e, n) => ask(e, 'told', n, n),
  };
})();
if (typeof window !== 'undefined') window.FIGHTS225 = FIGHTS225;
