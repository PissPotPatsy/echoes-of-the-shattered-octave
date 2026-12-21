// ============================================================
//  walk206 — Phase 206, "the walk from life".
//
//  The people drawn from a skeleton (js/pixelfolk75.js, and the moving paintings of js/paintfolk76.js built on it)
//  walked by sine waves: a thigh swinging evenly, one knee bend, the foot tipping a little. This module gives them
//  a walk taken from people walking: four takes from the Carnegie Mellon motion-capture library (02_01, 07_01,
//  16_15 and 35_01, all "walk"; mocap.cs.cmu.edu, created with funding from NSF EIA-0196217), five gait cycles
//  in all (about 1.15 s each), averaged into one by tools/anim/walk206-build.js and kept here as five Fourier terms a curve.
//
//  What the recorded walk has that the sine walk did not:
//    - the heel lands with the knee nearly straight (0.22 rad) and the toe up; the knee gives as the weight comes on
//      (the second bend, to 0.41), straightens (0.16) as the body passes over, and folds deep (1.10) for the swing;
//    - both feet are down from the heel strike until the back foot lifts: the back knee bends (to 0.44 and on) and
//      the back foot tips onto its toe (to 1.22) as the weight goes forward (see land() below);
//    - the thigh goes further forward than back (0.55 rad forward, 0.31 back);
//    - the hips ride a little from side to side over the foot that carries them.
//
//  Kept larger than life, so they read at the figure's size [PROPOSED]: the arms swing one and a half times as far
//  as the recordings (about as far as the old walk, ±0.30), and the turn of hips and shoulders is doubled (hips
//  ±0.16 where the old walk had ±0.11; shoulders ±0.13 where it had ±0.16). Each figure's own stride (pixelfolk's
//  body.stride) scales the swing as before: the recorded thigh's half-swing, 0.43 rad, is the game's default stride
//  (0.42), so a default figure walks at life size.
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
  // node tools/anim/walk206-build.js 02_01.bvh 07_01.bvh 16_15.bvh 35_01.bvh: phase 0 = the left thigh furthest
  // forward (the heel lands 0.083 of a cycle later, STRIKE below); each curve is [mean, cos1, sin1, cos2, sin2, ... cos5, sin5]; fit error <= 0.030 rad.
  // Each take's straightest knee is set to 0.05 rad (three of the four CMU skeletons carry a knee offset of
  // their own, 0.17 to 0.30) and the takes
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

  // Both feet down at the heel strike. The skeleton stands on whichever foot point is lowest (js/pixelfolk75.js,
  // skeleton(): the ankle less 6.6, the toe less 3.9, in body units). With the recorded angles on this skeleton the
  // back foot's toe, pointed down for the push-off, is lower than the front heel when the heel lands, so the front
  // foot would hang some 5 units in the air (the review of 21 Dec). The body's own answer: the back knee bends as the
  // weight goes forward. From the heel strike until the back foot would lift of itself, the back knee is bent just
  // enough to bring its lowest point level with the front heel; it eases in over the last 0.06 of the cycle before
  // the strike, so the body settles onto the front foot instead of dropping. Legs of every figure share these
  // proportions (pixelfolk's BODY: thigh 33, shin 30, foot 9.5), scaled alike, so the units cancel.
  const LEG = { thigh: 33, shin: 30, foot: 9.5 };
  function lowest(g) {           // the leg's lowest point below the hip, in body units (negative)
    const ankle = -(LEG.thigh * Math.cos(g.a) * Math.cos(g.b || 0) + LEG.shin * Math.cos(g.a - g.k) * Math.cos((g.b || 0) * 0.5));
    return Math.min(ankle - 6.6, ankle - LEG.foot * Math.sin(g.f || 0) - 2.5 - 3.9);
  }
  // where the heel lands: the toe at its highest, in the recorded cycle (found once)
  const STRIKE = (() => { let best = Infinity, at0 = 0; for (let i = 0; i < 720; i++) { const v = at(GAIT.legF, i / 720); if (v < best) { best = v; at0 = i / 720; } } return at0; })();
  const EASE = 0.06;
  // the legs as recorded at a phase, for stride g
  function legsAt(ph, g, gk) {
    const out = {};
    for (const [k, off] of [['L', 0], ['R', 0.5]]) {
      const d = ph - SHIFT - off;
      out[k] = { a: at(GAIT.legA, d) * g, b: 0.04, k: 0.1 + (at(GAIT.legK, d) - 0.1) * gk, f: at(GAIT.legF, d) * gk };
    }
    return out;
  }
  // the back knee that brings the back foot level with the front heel at this phase (or its own bend, if more)
  function bent(ph, lead, back, g, gk, w) {
    const L = legsAt(ph, g, gk), F = L[lead], B = L[back], gap = lowest(F) - lowest(B);
    if (!(gap > 0)) return B.k;
    const want = lowest(B) + gap * w;
    let lo = B.k, hi = B.k + 1.2;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (lowest({ a: B.a, b: B.b, k: mid, f: B.f }) < want) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const weight = (u) => (u >= 0 ? 1 : (1 + u / EASE) * (1 + u / EASE) * (1 - 2 * u / EASE));   // eases in from 0 to 1
  function land(P, lead, back, ph, g, gk) {
    const s = SHIFT + STRIKE + (lead === 'R' ? 0.5 : 0);
    let u = ((ph - s) % 1 + 1) % 1;                    // the cycle's phase since this leg's strike
    if (u > 0.5) u -= 1;                               // just before it: negative
    if (u < -EASE || u > 0.35) return;
    // a back knee rolling off its toe does not straighten again: it keeps the most bend needed since the ease began
    const B = P['leg' + back], F = P['leg' + lead], rec = B.k;
    let k = rec;
    for (let j = 0; j <= 16; j++) { const v = -EASE + (u + EASE) * j / 16; k = Math.max(k, bent(s + v, lead, back, g, gk, weight(v))); }
    B.k = k;
    // ...and its toe stays down while the recorded foot would still be down: where the held bend lifts it above the
    // front heel, the foot tips further onto its toe (as a foot does at the push-off) until the toe meets the ground
    const level = lowest(F);
    if (u >= 0 && lowest({ a: B.a, b: B.b, k: rec, f: B.f }) < level && lowest(B) > level) {
      let lo = B.f, hi = Math.min(B.f + 0.8, 1.45);
      if (lowest({ a: B.a, b: B.b, k: B.k, f: hi }) <= level) {
        for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (lowest({ a: B.a, b: B.b, k: B.k, f: mid }) > level) lo = mid; else hi = mid; }
        B.f = (lo + hi) / 2;
      }
    }
  }

  // The pose, in the terms of js/pixelfolk75.js animate('walk'): legs {a, b, k, f}, arms {a, b, e}, and the body's
  // turns, lean and sway. A: the figure's stride (body.stride, 0.42 when it has none).
  function pose(ph, A) {
    const g = (A || A0) / A0, gk = 0.4 + 0.6 * g, P = {};
    const legs = legsAt(ph, g, gk);
    for (const [k, off] of [['L', 0], ['R', 0.5]]) {
      const d = ph - SHIFT - off;
      P['leg' + k] = legs[k];
      P['arm' + k] = { a: at(GAIT.armA, d) * ARMS * g, b: 0.1, e: at(GAIT.armE, d) };
    }
    land(P, 'L', 'R', ph, g, gk); land(P, 'R', 'L', ph, g, gk);
    const d = ph - SHIFT, f = TAU * ph;
    P.twP = at(GAIT.twP, d) * TURN * g; P.twC = at(GAIT.twC, d) * TURN * g;
    P.sway = at(GAIT.sway, d) * g; P.lean = 0.07;
    P.headYaw = 0.05 * Math.sin(f); P.swing = Math.sin(f);       // as the old walk: the head's glance, the coat's swing
    return P;
  }

  return { GAIT, at, on, pose, lowest, A0, ARMS, TURN, SHIFT, STRIKE, EASE };
})();

if (typeof globalThis !== 'undefined') globalThis.WALK206 = WALK206;
if (typeof module !== 'undefined' && module.exports) module.exports = WALK206;

// In the game: the switch, and its pictures redrawn when it changes. A walking picture is drawn once and kept, so
// turning the switch must drop the kept ones: the pixel folk's, the paintings', the Legionnaire's moves', and the
// picture each painted figure last showed.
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
    try { if (typeof MOVES203 !== 'undefined' && MOVES203.clear) MOVES203.clear(); } catch (e) { /* none kept */ }   // the Legionnaire's walking moves
    // and the picture each painted figure last showed (js/paintfolk76.js keeps it on the figure, e._pk)
    try { if (typeof G !== 'undefined' && G.ents) for (const e of G.ents) if (e && e._pk) e._pk = null; } catch (e) { /* none */ }
  };
  WALK206.drop = drop;
  if (Array.isArray(GFX.listeners)) GFX.listeners.push(drop);
}
