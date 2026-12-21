// ============================================================
//  walk206 — Phase 206, "the walk from life".
//
//  The people drawn from a skeleton (js/pixelfolk75.js, and the moving paintings of js/paintfolk76.js built on it)
//  walked by sine waves: a thigh swinging evenly, one knee bend, the foot tipping a little. This module gives them
//  a walk taken from people walking: four takes from the Carnegie Mellon motion-capture library (02_01, 07_01,
//  16_15 and 35_01, all "walk"; mocap.cs.cmu.edu, created with funding from NSF EIA-0196217), five gait cycles
//  in all, averaged into one by tools/anim/walk206-build.js and kept here as five Fourier terms a curve.
//
//  What the recorded walk has that the sine walk did not:
//    - the heel lands with the knee nearly straight (0.25 rad), the knee gives as the weight comes on (the second
//      bend, to 0.4 rad), straightens almost fully (0.1) as the body passes over, and folds deep (1.1) for the swing;
//    - the toe comes up as the heel lands, and the foot rolls over and points down after it pushes off;
//    - the thigh goes further forward than back (0.55 rad forward, 0.31 back);
//    - the hips ride a little from side to side over the foot that carries them.
//
//  Kept larger than life, so they read at the figure's size [PROPOSED]: the arms swing about one and a half times
//  as far as the recordings (about as far as the old walk), and the turn of hips and shoulders is doubled (still
//  half the old walk's). Each figure's own stride (pixelfolk's body.stride) scales the swing as before: the
//  recorded thigh's half-swing, 0.43 rad, is the game's default stride (0.42), so a default figure walks at life size.
//
//  The phase is the old walk's: the left thigh is furthest forward at a quarter of the cycle, so anything timed to
//  the old walk (js/moves203.js builds its walking moves on it) keeps its beat.
//
//  WALK206.on()            is the recorded walk in use? (GFX.walk206, an art switch: on in every preset;
//                          GFX.plain() and tests that compare pictures with the old walk turn it off)
//  WALK206.pose(ph, A)     the walk's pose at phase ph (0..1) for stride A, in pixelfolk's terms
//  WALK206.GAIT            the curves; WALK206.at(curve, ph) evaluates one
//
//  Pure where it counts: no game random numbers, nothing saved. Works in Node (tests, tools).
// ============================================================
'use strict';

const WALK206 = (() => {
  // node tools/anim/walk206-build.js 02_01.bvh 07_01.bvh 16_15.bvh 35_01.bvh: phase 0 = the left heel strike
  // (the left thigh furthest forward); each curve is [mean, cos1, sin1, cos2, sin2, ... cos5, sin5]; fit error <= 0.030 rad.
  // Each take's straightest knee is set to 0.05 rad (CMU skeletons carry a knee offset of their own) and the takes
  // are turned to match the first before they are averaged (tools/anim/walk206-build.js)
  const GAIT = {
    legA: [0.204, 0.334, 0.235, 0.04, -0.081, -0.037, -0.01, 0.006, -0.003, 0.006, -0.002],      // thigh, forward +
    legK: [0.452, 0.246, -0.187, -0.093, -0.267, -0.091, -0.031, 0.015, -0.021, 0.011, -0.008],     // knee bend
    legF: [0.242, -0.013, -0.516, -0.279, -0.212, -0.086, 0.021, 0.049, -0.005, 0.024, -0.032], // foot pitch, toe down +
    armA: [-0.069, -0.14, -0.133, 0.006, -0.004, -0.004, -0.007, -0.004, 0, 0.002, 0.002],  // upper arm, forward +
    armE: [0.488, -0.128, -0.179, 0.031, 0.035, 0.012, 0.009, 0.004, 0, -0.004, -0.001],  // elbow bend
    twP: [0, 0.054, 0.058, 0, 0, 0.008, 0.002, 0, 0, -0.004, -0.001],                       // hips turned, left forward +
    twC: [0, -0.03, -0.044, 0, 0, 0.006, 0.01, 0, 0, -0.002, -0.001],                     // shoulders turned
    sway: [0, -1.26, 0.7, 0, 0, 0.042, -0.051, 0, 0, -0.004, -0.002],                    // hips to the left +, skeleton units
  };
  const H = 5, TAU = 2 * Math.PI;
  const A0 = 0.42;          // the default stride, and the recorded thigh's half-swing
  const ARMS = 1.5;         // [PROPOSED] arms swing larger than life, to read at the figure's size
  const TURN = 2;           // [PROPOSED] hips and shoulders turn twice the recorded amount
  const SHIFT = 0.25;       // the old walk's left thigh was furthest forward at a quarter of the cycle

  function at(co, ph) {
    let v = co[0];
    for (let h = 1; h <= H; h++) { const t = TAU * h * ph; v += co[2 * h - 1] * Math.cos(t) + co[2 * h] * Math.sin(t); }
    return v;
  }

  function on() {
    try { return typeof GFX === 'undefined' || GFX.walk206 !== false; } catch (e) { return true; }
  }

  // The pose, in the terms of js/pixelfolk75.js animate('walk'): legs {a, b, k, f}, arms {a, b, e}, and the body's
  // turns, lean and sway. A: the figure's stride (body.stride, 0.42 when it has none).
  function pose(ph, A) {
    const g = (A || A0) / A0, gk = 0.4 + 0.6 * g, P = {};
    for (const [k, off] of [['L', 0], ['R', 0.5]]) {
      const d = ph - SHIFT - off;
      P['leg' + k] = { a: at(GAIT.legA, d) * g, b: 0.04, k: 0.1 + (at(GAIT.legK, d) - 0.1) * gk, f: at(GAIT.legF, d) * gk };
      P['arm' + k] = { a: at(GAIT.armA, d) * ARMS * g, b: 0.1, e: at(GAIT.armE, d) };
    }
    const d = ph - SHIFT, f = TAU * ph;
    P.twP = at(GAIT.twP, d) * TURN * g; P.twC = at(GAIT.twC, d) * TURN * g;
    P.sway = at(GAIT.sway, d) * g; P.lean = 0.07;
    P.headYaw = 0.05 * Math.sin(f); P.swing = Math.sin(f);       // as the old walk: the head's glance, the coat's swing
    return P;
  }

  return { GAIT, at, on, pose, A0, ARMS, TURN, SHIFT };
})();

if (typeof globalThis !== 'undefined') globalThis.WALK206 = WALK206;
if (typeof module !== 'undefined' && module.exports) module.exports = WALK206;

// In the game: the switch, and its pictures redrawn when it changes. A walking picture is drawn once and kept, so
// turning the switch must drop the kept ones (both stores; the paintings' too).
if (typeof window !== 'undefined' && typeof GFX !== 'undefined') {
  if (GFX.walk206 === undefined) GFX.walk206 = true;
  if (!Array.isArray(GFX.ART)) GFX.ART = [];
  if (!GFX.ART.includes('walk206')) GFX.ART.push('walk206');
  if (Array.isArray(GFX.FX) && !GFX.FX.includes('walk206')) GFX.FX.push('walk206');
  let was = WALK206.on();
  const drop = () => {
    const now = WALK206.on(); if (now === was) return; was = now;
    try { if (typeof PIXELFOLK !== 'undefined' && PIXELFOLK.cache) PIXELFOLK.cache.clear(); } catch (e) { /* none kept */ }
    try { if (typeof PAINTFOLK !== 'undefined' && PAINTFOLK.cache) PAINTFOLK.cache.clear(); } catch (e) { /* none kept */ }
  };
  WALK206.drop = drop;
  if (Array.isArray(GFX.listeners)) GFX.listeners.push(drop);
}
