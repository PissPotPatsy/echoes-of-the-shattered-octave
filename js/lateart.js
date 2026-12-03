// ============================================================
//  lateart — the newer places' paintings made after the title is up (2 Dec 2026).
//
//  The optimisation of 1 Dec measured the load to the title at 8.6 s on a machine slowed four times, and about 3.6 s
//  of it was the newer places' files painting their textures and sprites while the scripts were still arriving
//  (the White Mile 0.42 s, the Pilgrim road 0.39, the Vigil 0.32, ...). Nothing at the title shows any of them.
//  The owner, 2 Dec: "all proposals accepted" (the record's section 5, item 1(a)).
//
//  Each of those files asks for its painter to run LATER instead of now. The painters wait, then run one at a time in
//  the quiet moments at the title and the character screens. Whatever is still waiting when the world's maps are
//  built (a new game, a loaded game, a shared game), or when a place is loaded, is painted then, all at once, before
//  anything reads it. Every one of these painters already paints again at that moment if its pictures are missing,
//  so nothing is drawn that was not drawn before, and nothing is drawn differently: test/lateart.test.js loads the game
//  both ways and asks for the very same sprites and textures, pixel for pixel.
//
//  Under automation (navigator.webdriver: every suite in test/) the painters run at once, as before, so the 235 suites
//  see exactly the old order. ?lateart=1 turns the waiting on under automation (test/lateart.test.js, tools/dev/speed.js);
//  ?lateart=0 turns it off anywhere. Nothing is saved; no dice.
// ============================================================
'use strict';

const LATEART = (() => {
  const Q = [];                 // [{ name, fn }] waiting, in the order the scripts asked
  const COST = {};              // name -> ms the painter took (for the record and the test)
  let dripping = false, flushes = 0;
  const flag = () => { try { const m = /[?&]lateart=([01])/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } };
  const EAGER = (() => { const f = flag(); if (f === '1') return false; if (f === '0') return true; try { return !!navigator.webdriver; } catch (e) { return true; } })();
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  function run(job) {
    const t = now();
    try { job.fn(); } catch (e) { try { console.warn('[lateart] ' + job.name, e); } catch (_) { /* */ } }
    COST[job.name] = +((COST[job.name] || 0) + now() - t).toFixed(1);
  }
  // A place's file asks for its painter to run later. Under automation, or with ?lateart=0, it runs now.
  function later(name, fn) {
    if (typeof fn !== 'function') return;
    if (EAGER) { run({ name, fn }); return; }
    Q.push({ name, fn }); drip();
  }
  // Everything still waiting, now (before the maps are built, a place is loaded, or a test asks).
  function flush() {
    if (!Q.length) return 0;
    let n = 0; flushes++;
    while (Q.length) { run(Q.shift()); n++; }
    return n;
  }
  // One painter at a time once the title is up, each in a quiet moment.
  const idle = (cb) => { try { if (typeof requestIdleCallback === 'function') return requestIdleCallback(cb, { timeout: 600 }); } catch (e) { /* */ } return setTimeout(cb, 40); };
  // the title is up: the engine has its paintings and the boot has left the loading screen
  function ready() {
    try { return typeof Engine !== 'undefined' && Engine.sprites && !!Engine.sprites.proctor && typeof G !== 'undefined' && !!G && typeof G.state === 'string' && G.state !== 'loading'; } catch (e) { return false; }
  }
  function step() {
    if (!Q.length) { dripping = false; return; }
    if (!ready()) { setTimeout(step, 120); return; }
    run(Q.shift());
    if (Q.length) idle(step); else dripping = false;
  }
  function drip() { if (dripping) return; dripping = true; setTimeout(step, 0); }

  // The backstop: before the maps are built, a game restored or a place loaded, nothing may still be waiting.
  // Installed once every script has run, so it is the outermost wrapper and runs before any place's own join.
  function wire() {
    const wrap = (name) => {
      try {
        const f = window[name]; if (typeof f !== 'function' || f.__lateart) return;
        const w = function () { flush(); return f.apply(this, arguments); }; w.__lateart = true;
        window[name] = w;
      } catch (e) { /* */ }
    };
    // global functions declared with `function` in classic scripts are properties of window, so they can be replaced here
    for (const n of ['buildAllMaps', 'restoreGame', 'loadMap', 'newGame', 'startGame']) wrap(n);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire, { once: true }); else wire();
  }

  return { later, flush, pending: () => Q.map((j) => j.name), cost: () => Object.assign({}, COST), eager: () => EAGER, flushes: () => flushes };
})();
if (typeof window !== 'undefined') window.LATEART = LATEART;
