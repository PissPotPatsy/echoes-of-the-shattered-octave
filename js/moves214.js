// ============================================================
//  moves214 — Phase 214 (22 Dec 2026): the Catalogue Proctor's full set of moves, and a body that can be searched.
//
//  Decided by Claude (story/Game Layer/Rulings of 20 Dec 2026.md, item 4; the owner: "I will let you decide which
//  characters are up next"): the Proctor is the next figure after the Carillon Legionnaire (js/moves203.js), and "each
//  gets its searchable body as it gets its moves".
//
//  How. The game's Proctor is his painting (Engine.sprites.proctor): a grey hooded robe, a long felted rod in his right
//  hand, the brass press (a squat two-tined fork) in his left. That painting is cut along a skeleton by hand here (a rig
//  for js/paintfolk76.js, under the name 'proctor214', with arms, the rod and the press lifted off the robe they were
//  painted over) and posed by number on a body of his own measures (js/pixelfolk75.js BODIES.proctor214), exactly as the
//  Legionnaire is: every frame is the painting the player already sees, posed. The frames, the paint allowance, the
//  cache, the death and the body's window are js/moves203.js's own, shared (MOVES203.engine.register).
//
//  The books (Book One, quoted in the record; file and line there):
//    STILL       he stands "without once shifting his weight" (14 Entry l.82): the idle and the guard do not breathe
//    SILENT      "moving through knee-deep water without splashing" (15 l.102, l.150): a smooth walk [PROPOSED reading]
//    THE ROD     felted, lead-cored, in one hand; "the proctor reached for it with his free hand" (15 l.104, 108)
//    THE BLOWS   "took Sable across the shoulder-blades" (l.106); "went through the space where her head had been, and
//                the proctor's own momentum took him a stride past her" (l.154)
//    THE PRESS   brass, "a squat two-tined fork with a glass ampoule"; "The proctor struck it against the pillar" (l.116-122)
//    HURT        "came up on one knee ... and he still did not make a sound" (l.112); "went down at last ... and rolled,
//                and got up" (l.160)
//    THE NAME    "The proctor stopped ... an absolute hitch in a machine ... perhaps a second and a half" (l.186-188)
//    DEATH       "the man dropped into" the water (l.136): he drops where he stands
//  Every pose and timing below is [PROPOSED] (the books give the moments, not the frames); the owner, 22 Dec: "the poses
//  work for now", to be revamped before the game is done. Ruled 22 Dec: the death 3.6 s ("the death should be 3.6"); the
//  blow order and the glass-arm press left by the owner to Claude, who decided (Rulings of 22 Dec): the shoulder blow and the head-height
//  swing in turn, the shoulder first; the press only after a blow that lands on a glass arm.
//  The painting has the press in his left hand already; Book One's 419 proctor carries it on his belt until he needs it
//  ("went for his belt", l.112; another proctor has his already in hand, l.168). The painting wins for what is drawn: the press
//  stays in his left hand, held low at the belt in the guard [PROPOSED; open for the owner].
//
//  Rules kept: presentation only (nothing here touches health, blow timing, positions, loot rolls or saves); no
//  Math.random; Reduce motion keeps the guard and the stagger still. The switch is an art flag (GFX.moves214, on in every
//  preset; GFX.plain() turns it off), and it shares the Options row "Figures: Full moves / As before".
// ============================================================
'use strict';

const MOVES214 = (() => {
  if (typeof MOVES203 === 'undefined' || !MOVES203.engine) return null;
  const E = MOVES203.engine, { W, clamp } = E;
  const FLAG = 'moves214', ID = 'proctor214';
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('moves214: ' + k, e); } catch (_) { /* none */ } } };

  // ---------------------------------------------------------------- the rig: his painting cut by hand (painting pixels, x right, y down)
  // The painting is 63 by 160. The rod runs from its knob above his right shoulder (6.5, 17) down through his right fist
  // (10, 59) and across the robe to its foot by his right boot (22, 156) (found by its brown among the robe's greys); the
  // press's two tines rise from his left fist (51, 57) up past the cape to (53, 31) and (57, 32). Both are lifted off the robe (rig.over), and the robe behind them painted
  // back in from either side, so the robe is whole when they move.
  const limbs = (o) => Object.assign({ pri: 0.75, back: 'mirror' }, o);
  const RIG = {
    w: 63, cx: 31, hair: 10,
    J: { root: [31, 82], neck: [31, 38], shR: [17, 38], shL: [45, 38], elbowR: [6, 52], elbowL: [56, 52], handR: [10, 59], handL: [51, 60], hipR: [24, 88], hipL: [38, 88], kneeR: [22, 118], kneeL: [40, 118], ankleR: [17, 152], ankleL: [46, 152] },
    parts: [
      ['head', 'head', [[31, 8, 31, 26, 12]], { ymax: 38, cap: 11, back: 'hair' }],
      ['torso', 'torso', [[31, 36, 31, 70, 17]], { cap: 17, back: 'edge' }],
      ['skirt', 'pelvis', [[31, 76, 31, 140, 25]], { ymin: 66, cap: 18, back: 'edge' }],
      ['armUR', 'armUR', [[17, 38, 6, 52, 7]], limbs({ cap: 6 })], ['armFR', 'armFR', [[6, 52, 10, 59, 6.5], [4, 60, 5, 76, 5]], limbs({ cap: 5 })],
      ['armUL', 'armUL', [[45, 38, 56, 52, 7]], limbs({ cap: 6 })], ['armFL', 'armFL', [[56, 52, 51, 60, 6.5], [57, 60, 57, 76, 5]], limbs({ cap: 5 })],
      ['shinR', 'shinR', [[20, 121, 17, 156, 7]], limbs({ ymin: 147, cap: 6 })], ['shinL', 'shinL', [[41, 121, 46, 156, 7]], limbs({ ymin: 147, cap: 6 })],
    ],
    ghosts: [['thighR', 24, 88, 22, 118, 8.5], ['thighL', 38, 88, 40, 118, 8.5], ['shinR', 22, 118, 18, 146, 8], ['shinL', 40, 118, 45, 146, 8]],
    over: [
      ['weapon', [[6.5, 16, 6.5, 18, 3.6], [8.3, 20, 10.3, 47, 2.3], [10.5, 47, 10.2, 72, 1.6], [10.2, 72, 22.5, 157, 1.8]]],
      ['armFL', [[53, 31, 50.2, 49, 1.5], [57, 32, 54.2, 49, 1.5], [52, 50, 50.2, 57.5, 1.6]]],
    ],
    pose: ID, gen: { stride: 0.18 },
  };
  // his measures, in the skeleton's units (about a painting pixel): the robe makes him tall in the body, the painted arms
  // are short (seen from the front, the forearms come toward you) and the skeleton's arms are given their painted length
  const LEN_R = [17.8, 8.1], LEN_L = [17.8, 9.4];
  const ROD_D = E.N3([-0.083, 0, 0.997]);              // the painted rod, from his fist toward its knob
  const HAND_R0 = [-21, 0, 98], HAND_L0 = [20, 0, 97];  // the painted fists, from the painted shoulders (14 out, at 119)
  const POLE_R0 = [-1, 0, 0], POLE_L0 = [1, 0, 0];
  const BODY = { hipZ: 72, hipW: 7, thigh: 33, shin: 32, foot: 9.5, torso: 50, neck: 14, shW: 14, upper: LEN_R[0], fore: LEN_R[1], s: 1, stride: 0.18 };
  // the rod: M the right fist's place, d from the fist toward the knob, slide how far down the rod he holds it (toward
  // its foot, so the knob end is the longer), one hand only (both 0)
  const R0D = (M, d, slide, pole) => ({ M, d: E.N3(d), both: 0, grip: 0, slide: slide || 0, lenR: LEN_R, pole: pole || null });
  const L0 = (to, pole) => ({ to, pole: E.N3(pole || [0.8, -0.2, -0.5]), len: LEN_L });
  try {
    if (typeof PIXELFOLK !== 'undefined' && PIXELFOLK.BODIES) PIXELFOLK.BODIES[ID] = {
      body: BODY, front: 0,
      weapon() { return R0D(HAND_R0, ROD_D, 0, POLE_R0); },
      // the reference pose the painting stands in: arms as painted, still
      idleArms(P) { P.armR = { to: HAND_R0, pole: POLE_R0, len: LEN_R }; P.armL = { to: HAND_L0, pole: POLE_L0, len: LEN_L }; P.headYaw = 0; P.sway = 0; P.shrug = 0; P.breath = 0; },
    };
    // (built ahead on arriving in a place where he stands, as the Legionnaire's is, only while his moves are on)
    if (typeof PAINTFOLK !== 'undefined' && PAINTFOLK.alias) PAINTFOLK.alias(ID, 'proctor', RIG, () => { try { return !!GFX[FLAG]; } catch (e) { return false; } });
  } catch (e) { warnOnce('rig', e); }

  // ---------------------------------------------------------------- the moves (poses in the skeleton's numbers; see js/moves203.js)
  const REST = R0D(HAND_R0, ROD_D, 0, POLE_R0), REST_L = L0(HAND_L0, POLE_L0);
  const STILL = { wpn: REST, armL: REST_L };
  // (the Commander's review, 22 Dec) the rod is in his right hand, so it starts at the hand and never comes out of his
  // back: at rest it hangs along his right side as painted; in a blow he holds it near its foot (the foot end about a
  // hand's width behind the fist, SLIDE) and swings the long knob end
  const SLIDE = 75, SIDE = (M) => R0D(M, [-0.06, -0.1, 0.99], 0, POLE_R0);   // (its foot a little forward of the fist, never behind him)
  const STANCE = { legL: { a: 0.12, k: 0.12, f: 0 }, legR: { a: -0.1, k: 0.08, f: 0 } };
  // the guard: the rod held down along his right side, a little forward; the left hand with the press at his belt
  const READY = Object.assign({ wpn: SIDE([-19, 8, 98]), armL: L0([13, 12, 94]), twC: 0.12, lean: 0.05, headPitch: 0.12 }, STANCE);
  // across the shoulder-blades: raised high over his right shoulder, brought down across his body to his left
  const SH_UP = { wpn: R0D([-16, -4, 130], [-0.25, -0.55, 0.8], SLIDE), armL: L0([14, 14, 92]), twC: 0.45, twP: 0.12, lean: -0.08, headPitch: 0.05, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.3, k: 0.15, f: 0 } };
  const SH_MID = { wpn: R0D([-10, 14, 122], [0.1, 0.75, 0.62], SLIDE), armL: L0([14, 12, 90]), twC: 0.15, lean: 0.08, fwd: 3, headPitch: 0.1, legL: { a: 0.4, k: 0.4, f: 0 }, legR: { a: -0.35, k: 0.12, f: -0.1 } };
  const SH_HIT = { wpn: R0D([-4, 26, 102], [0.45, 0.8, -0.35], SLIDE), armL: L0([16, 8, 88]), twC: -0.35, twP: -0.1, lean: 0.144, fwd: 7, headPitch: 0.25, legL: { a: 0.55, k: 0.6, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.2 } };
  const SH_OUT = { wpn: R0D([3, 31, 101], [0.75, 0.35, -0.55], SLIDE), armL: L0([18, 4, 88]), twC: -0.6, twP: -0.18, lean: 0.18, fwd: 8, headPitch: 0.3, legL: { a: 0.6, k: 0.65, f: 0 }, legR: { a: -0.45, k: 0.12, f: -0.25 } };
  // at head height: drawn back level to his right, swept flat across to his left
  const SW_BACK = { wpn: R0D([-22, -4, 114], [-0.85, -0.5, 0.15], SLIDE), armL: L0([12, 14, 92]), twC: 0.6, twP: 0.18, lean: -0.05, headPitch: 0.05, legL: { a: 0.25, k: 0.25, f: 0 }, legR: { a: -0.3, k: 0.2, f: 0 } };
  const SW_MID = { wpn: R0D([-14, 16, 116], [-0.25, 0.97, 0.05], SLIDE), armL: L0([14, 10, 90]), twC: 0.2, lean: 0.1, fwd: 4, headPitch: 0.08, legL: { a: 0.42, k: 0.42, f: 0 }, legR: { a: -0.36, k: 0.12, f: -0.12 } };
  const SW_HIT = { wpn: R0D([-2, 28, 114], [0.55, 0.84, 0.02], SLIDE), armL: L0([16, 6, 88]), twC: -0.3, twP: -0.1, lean: 0.096, fwd: 7, headPitch: 0.1, legL: { a: 0.55, k: 0.55, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.22 } };
  const SW_OUT = { wpn: R0D([10, 24, 112], [0.97, 0.2, 0.02], SLIDE), armL: L0([18, 2, 88]), twC: -0.7, twP: -0.22, lean: 0.096, fwd: 7, headPitch: 0.1, legL: { a: 0.55, k: 0.55, f: 0 }, legR: { a: -0.42, k: 0.12, f: -0.22 } };
  // missed: his momentum takes him a stride on (in the picture only; where he stands is the game's)
  const SW_CARRY = Object.assign({}, SW_OUT, { wpn: R0D([10, 40, 110], [0.97, 0.2, 0.02], SLIDE), fwd: 20, lean: 0.144, twC: -0.8, legL: { a: -0.35, k: 0.3, f: 0 }, legR: { a: 0.65, k: 0.6, f: 0 } });
  // the press (only when his blow has landed on a glass arm): the blow lands, the rod is brought upright before him, the
  // press drawn back in the left hand and struck on the rod, then held out to you, ringing
  const PR_DRAW = { wpn: R0D([-6, 18, 104], [0.08, 0.12, 0.99], 30), armL: L0([18, 6, 112], [0.9, -0.3, -0.3]), twC: 0.25, lean: -0.02, headPitch: 0.08, legL: { a: 0.2, k: 0.15, f: 0 }, legR: { a: -0.15, k: 0.1, f: 0 } };
  const PR_STRIKE = { wpn: R0D([-6, 20, 104], [0.08, 0.12, 0.99], 30), armL: L0([-1, 24, 108], [0.8, -0.2, -0.5]), twC: -0.1, lean: 0.06, fwd: 2, headPitch: 0.15, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.2, k: 0.1, f: 0 } };
  const PR_HOLD = { wpn: R0D([-14, 10, 94], [0.05, 0.3, 0.95], 30), armL: L0([6, 30, 112], [0.9, -0.2, -0.4]), twC: 0.05, lean: 0.12, fwd: 4, headPitch: 0.2, legL: { a: 0.4, k: 0.35, f: 0 }, legR: { a: -0.3, k: 0.1, f: -0.1 } };
  // down on one knee (hurt hard), the rod's foot on the ground, the press hand at his belt
  // down on one knee (hurt hard, B1/15:112): the whole figure drops about a third of his height (sink: the legs are under
  // the robe, so the robe gathers on the ground rather than a knee being drawn), leaning in, head down, the left hand on
  // his raised knee, the rod held low with its foot on the ground. (Hands are placed in the standing body's frame.)
  const LEGS_DOWN = { legL: { a: 0.35, k: 0.7, f: 0.1 }, legR: { a: 0.15, k: 0.6, f: 0 } };
  const KNEEL = Object.assign({ wpn: SIDE([-20, 14, 96]), armL: L0([10, 22, 94], [0.9, -0.1, -0.4]), lean: 0.2, headPitch: 0.55, sink: 46 }, LEGS_DOWN);
  const S = (o) => Object.assign({ base: 'stand' }, o);
  const R = (o) => S(Object.assign({}, READY, o));
  const X = (a, o) => S(Object.assign({}, a, o));
  const MOVES = {
    idle: { n: 1, keys: [[0, S(STILL)], [1, S(STILL)]] },
    alert: { n: 3, keys: [[0, S(STILL)], [1, R({})]] },
    ready: { n: 1, keys: [[0, R({})], [1, R({})]] },
    walk: { n: 8, loop: true, keys: [[0, { base: 'walk', bph: 0, wpn: SIDE([-19, 6, 98]), armL: L0([14, 8, 88]), headPitch: 0.06, quiet: 1 }], [1, { base: 'walk', bph: 1, wpn: SIDE([-19, 6, 98]), armL: L0([14, 8, 88]), headPitch: 0.06, quiet: 1 }]] },
    windShoulder: { n: 9, keys: [[0, R({})], [0.45, X(SH_MID, { turn: -0.1, lean: 0.0 })], [1, X(SH_UP, { turn: -0.35 })]] },
    strikeShoulder: { cut: [0, 0.5], n: 14, keys: [[0, X(SH_UP, { turn: -0.35 })], [0.16, X(SH_MID, { turn: -0.15 })], [0.32, X(SH_HIT, { turn: 0.12 })], [0.5, X(SH_OUT, { turn: 0.3 })], [0.72, X(SH_OUT, { turn: 0.32, lean: 0.192 })], [1, R({})]] },
    windSweep: { n: 9, keys: [[0, R({})], [0.45, X(SW_BACK, { turn: -0.2, twC: 0.35 })], [1, X(SW_BACK, { turn: -0.5 })]] },
    strikeSweep: { cut: [0, 0.5], n: 14, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.16, X(SW_MID, { turn: -0.25 })], [0.32, X(SW_HIT, { turn: 0.1 })], [0.5, X(SW_OUT, { turn: 0.4 })], [0.72, X(SW_OUT, { turn: 0.42 })], [0.86, R({ wpn: SIDE([-10, 18, 106]), turn: 0.15 })], [1, R({})]] },
    strikeCarry: { cut: [0, 0.4], n: 16, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.13, X(SW_MID, { turn: -0.25 })], [0.26, X(SW_HIT, { turn: 0.1 })], [0.4, X(SW_OUT, { wpn: R0D([10, 30, 111], [0.97, 0.2, 0.02], SLIDE), turn: 0.45, fwd: 10 })], [0.62, X(SW_CARRY, { turn: 0.55 })], [0.8, X(SW_CARRY, { turn: 0.5, fwd: 18 })], [1, R({ fwd: 6 })]] },
    // the press after the blow across the shoulders, and after the blow at the head (whichever he wound up for)
    strikePressS: { cut: [0, 0.22], n: 18, keys: [[0, X(SH_UP, { turn: -0.35 })], [0.08, X(SH_MID, { turn: -0.15 })], [0.16, X(SH_HIT, { turn: 0.12 })], [0.3, S(PR_DRAW)], [0.42, S(PR_STRIKE)], [0.58, S(PR_HOLD)], [0.86, X(PR_HOLD, { headPitch: 0.24 })], [1, R({})]] },
    strikePressW: { cut: [0, 0.22], n: 18, keys: [[0, X(SW_BACK, { turn: -0.5 })], [0.08, X(SW_MID, { turn: -0.25 })], [0.16, X(SW_HIT, { turn: 0.1 })], [0.3, S(PR_DRAW)], [0.42, S(PR_STRIKE)], [0.58, S(PR_HOLD)], [0.86, X(PR_HOLD, { headPitch: 0.24 })], [1, R({})]] },
    flinchBack: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-18, 2, 100]), armL: L0([13, 4, 94]), lean: -0.096, fwd: -4, headPitch: -0.2, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: -0.1, k: 0.25, f: 0 } })], [1, R({})]] },
    flinchL: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-21, 2, 100]), armL: L0([10, 8, 94]), sway: -5, twC: 0.35, lean: -0.06, headYaw: 0.3, headPitch: -0.1 })], [1, R({})]] },
    flinchR: { n: 4, keys: [[0, R({})], [0.3, R({ wpn: SIDE([-15, 6, 98]), armL: L0([20, 6, 94]), sway: 5, twC: -0.25, lean: -0.06, headYaw: -0.3, headPitch: -0.1 })], [1, R({})]] },
    // hurt hard: down on one knee, and up again, "he still did not make a sound" (B1/15:112) (the game's hurt sound for
    // him is still the core family's bell tone, js/audio.js: left for the owner)
    // (1 s: down in a quarter, held 0.4 s, up again)
    kneel: { n: 12, keys: [[0, R({})], [0.25, S(KNEEL)], [0.65, X(KNEEL, { headPitch: 0.5, lean: 0.18 })], [1, R({})]] },
    // stunned: down, rocked over onto his side, and up (B1/15:160) [PROPOSED: the roll is a rock to his left and back]
    stagger: { n: 8, loop: true, keys: [[0, S(KNEEL)], [0.5, X(KNEEL, { sway: -8, twC: 0.3, lean: 0.18, headPitch: 0.5, headYaw: 0.3 })], [1, S(KNEEL)]] },
    // stopped by his own name: a full stop, the head turning toward the voice (B1/15:186-188)
    stop: { n: 6, keys: [[0, R({})], [0.3, R({ headYaw: 0.5, headPitch: -0.05, twC: 0.05 })], [1, R({ headYaw: 0.55, headPitch: 0 })]] },
    // the death: he drops where he stands, folding straight down (B1/15:136), then over (the toppling frames)
    death: { n: 10, keys: [
      [0, R({ headPitch: -0.1 })],
      [0.3, S(Object.assign({ wpn: R0D([-20, 10, 100], [-0.2, 0.2, 0.96], 0), armL: L0([14, 8, 98]), lean: 0.08, headPitch: 0.35, sink: 22 }, LEGS_DOWN))],
      [0.6, S(Object.assign({ wpn: R0D([-22, 8, 98], [-0.45, 0.2, 0.87], 0), armL: L0([16, 10, 96]), lean: 0.16, headPitch: 0.6, sink: 48 }, LEGS_DOWN))],
      [1, S(Object.assign({ wpn: R0D([-24, 6, 96], [-0.7, 0.2, 0.68], 0), armL: L0([18, 10, 95]), lean: 0.26, headPitch: 0.8, sway: -3, sink: 56 }, LEGS_DOWN))]] },
  };
  const DUR = { Shoulder: 0.42, Sweep: 0.46, Carry: 0.72, PressS: 1.15, PressW: 1.15 };   // the blow after its wind-up, in seconds
  // The order (the owner left it to Claude, who decided; Rulings of 22 Dec): the blow across the shoulders and the blow at
  // the head, in turn, the shoulders first. The press (ruled the same day): a blow that lands on a glass arm (js/game.js
  // sets G.glassLock) is shown as that blow and then the press; against a player with no glass arm he never uses it
  // (in the books it only locks glass). A sweep that strikes nothing carries him a stride on [PROPOSED, B1/15:154].
  const ORDER = ['Shoulder', 'Sweep'];
  const HEAVY = 6;   // [PROPOSED] a blow of this many points or more puts him down on one knee
  const FORCE = { v: null };   // (tools: one blow every time, for films; never set in play)

  // the skeleton's own numbers for a pose (as js/moves203.js poseFn, with the left arm's own length and no breath)
  const NUM = ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn', 'sink'];
  function poseFn(q) {
    return (animate, phase, opt) => {
      const walk = q.base === 'walk', P = animate(walk ? 'walk' : 'idle', walk ? ((q.bph % 1) + 1) % 1 : 0, opt);
      P.breath = 0; P.shrug = 0; P.blink = false;
      if (!walk) { P.sway = 0; P.headYaw = 0; }
      else { P.sway = (P.sway || 0) * 0.3; P.headYaw = 0; P.lean = 0.03; }   // a smooth walk: no roll, no nod (B1/15:102) [PROPOSED]
      for (const key of NUM) if (key !== 'bph' && (q[key] || key in q && !walk)) P[key] = q[key];
      if (walk) { P.twC = (P.twC || 0) * 0.4 + (q.twC || 0); P.twP = (P.twP || 0) * 0.5; P.headPitch = q.headPitch || 0; }
      // (the Commander's review, 22 Dec) short steps under the robe: the boots never come out behind its hem
      if (walk) for (const k of ['legL', 'legR']) if (P[k]) P[k] = Object.assign({}, P[k], { a: (P[k].a || 0) * 0.5, k: (P[k].k || 0) * 0.6 });
      for (const key of ['legL', 'legR']) if (q[key] && !walk) P[key] = Object.assign({ b: 0.07 }, q[key]);
      if (q.armL) P.armL = { to: q.armL.to, pole: q.armL.pole, len: LEN_L };
      P.wpn = q.wpn;
      return P;
    };
  }
  // the death: 3.6 s (the owner, 22 Dec: "the death should be 3.6"), as the Legionnaire's; he drops where he stands, so
  // the fold is quick (a fifth of it) and the rest is him settling, slumped, then over and lying (dieAt)
  const F = E.register({ key: 'proctor', sprite: 'proctor', id: ID, flag: FLAG, MOVES, REST, NUM, poseFn, choose, DIE: 3.6, dieAt: [0.2, 0.55],
    LT: { title: 'The fallen Proctor', lead: 'You search the body. The oilcloth is cold and wet, and the mesh hides nothing now.', empty: 'He carries nothing you can use.', take: 'Take', all: 'Take all', leave: 'Leave', label: 'A fallen Catalogue Proctor (search)' },
    // the blows that can follow each wind-up (js/moves203.js paints their first frames ahead while he winds up)
    follows: (mv) => (mv === 'windShoulder' ? ['strikeShoulder', 'strikePressS'] : mv === 'windSweep' ? ['strikeSweep', 'strikeCarry', 'strikePressW'] : null),
    keepLast: true, dropModel: true,
    onDeath(g) { if (reading && G.flags && G.flags.wg_sable_read) g.m203pre = { mv: 'stop', dur: 1.5 }; } });

  // ---------------------------------------------------------------- what a Proctor is doing
  const reduced = E.reduced;
  let aheadT = -1;
  function choose(e, dt) {
    // his model is queued on arrival (js/paintfolk76.js enqueue) and built here a frame ahead once it heads the queue, so
    // the first frame he is drawn in does not build it (about 0.1 s here)
    try { if (PAINTFOLK.queue && PAINTFOLK.queue[0] === ID && ANIM.T !== aheadT) { aheadT = ANIM.T; PAINTFOLK.ahead(); } } catch (err) { /* built when first painted */ }
    const d = e.def || {}, M = e._m || (e._m = { mv: 'idle', t: 0, blows: 0, var: 'Shoulder', hurt0: 0, ph: 0 });
    M.t += dt;
    const p = typeof G !== 'undefined' && G.player, php = p ? p.hp : 0, lock = typeof G !== 'undefined' ? (G.glassLock || 0) : 0;
    const coop = E.coop();
    const upNext = () => FORCE.v || ORDER[M.blows % ORDER.length];
    const windOf = (v) => (v === 'PressW' || v === 'Carry' ? 'Sweep' : v === 'PressS' ? 'Shoulder' : v);   // the wind-up a blow begins from
    // a blow fell: the new fight's wind-up ended (it landed, or swung at air), or the game's cooldown wound up again
    // (rising edges, so a slow frame cannot miss one; on a co-op guest's copy the host's blow arrives as _atk)
    const atk = e._atk || 0, fell = (M.s200 === 'wind' && e.s200 !== 'wind' && !(e.stun > 0)) || (atk > (M.atk0 || 0) + 0.05) || (M.cool0 != null && (e.cool || 0) > M.cool0 + 0.5 && e.s200 !== 'wind' && M.s200 !== 'wind');
    if (fell && !(M.strikeT > 0)) {
      let v = M.next || upNext();
      // the game's own rule struck home: his blow on a glassed arm sets the lock (js/game.js) and the press is what is shown
      // (per foe: the lock rose during this proctor's own step, js/game.js enemyUpdate, see lockedBy below; a co-op guest
      // has no such step, and its own lock rising is read instead)
      const mine = e._p214lock || (!e._p214step && lock > (M.lock0 || 0) + 0.5);
      e._p214lock = false;
      if (mine && !/^Press/.test(FORCE.v || '')) v = v === 'Sweep' ? 'PressW' : 'PressS';
      // a sweep that took nothing (your health as it was) carries him a stride on (not in co-op: on the host his sweep may
      // have struck the partner, and a guest cannot tell)
      else if (v === 'Sweep' && !coop && M.php != null && php >= M.php && !FORCE.v) v = 'Carry';
      M.var = v; M.next = null; M.blows++; M.dur = DUR[v]; M.strikeT = M.dur; M.mv = 'strike' + v; M.t = 0;
    }
    M.s200 = e.s200; M.cool0 = e.cool || 0; M.atk0 = atk; M.php = php; M.lock0 = lock;
    if (M.strikeT > 0) M.strikeT -= dt;
    // hit: a flinch away from the blow, or (a heavy one) down on one knee and up; never a sound of his own
    if ((e._hurt || 0) > (M.hurt0 || 0) + 0.05) {
      const lost = (M.hp0 != null ? M.hp0 : e.hp) - e.hp;
      if (lost >= HEAVY && !(M.strikeT > 0)) { M.flinch = 'kneel'; M.flinchT = 1.0; }
      else { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = Math.sin(rel); M.flinch = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; M.flinchT = 0.32; }
      M.flinchDur = M.flinchT; M.mv = M.flinch; M.t = 0;
    }
    M.hurt0 = e._hurt || 0; M.hp0 = e.hp;
    if (M.flinchT > 0) M.flinchT -= dt;
    let mv, prog = null;
    if (e.stun > 0) mv = 'stagger';
    else if (M.strikeT > 0) { mv = 'strike' + M.var; prog = 1 - M.strikeT / M.dur; }
    else if (M.flinchT > 0) { mv = M.flinch; prog = 1 - M.flinchT / M.flinchDur; }
    else if (e._p19wind && !(e._strike > 0)) { if (!M.next) M.next = upNext(); mv = 'wind' + windOf(M.next); prog = clamp(M.mv === mv ? M.t / 0.45 : 0, 0, 1); }   // a co-op guest: the host says he is winding up
    else if (e.state === 'chase' && (e.s200 === 'wind' || (d.reach && e.cool != null && e.cool < 0.38 && Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) < d.reach + 0.35 && !(typeof STRIKE200 !== 'undefined' && STRIKE200.S.on)))) {
      if (!M.next) M.next = upNext();
      const Wd = typeof STRIKE200 !== 'undefined' ? STRIKE200.windOf(e) : 0.38;
      mv = 'wind' + windOf(M.next); prog = clamp(1 - (e.cool || 0) / Math.max(0.05, Wd), 0, 1);
    } else if ((e._spd || 0) > 0.25) { mv = 'walk'; M.ph = (M.ph || 0) + (e._spd || 0) * dt / 1.15; prog = M.ph % 1; }   // a stride cycle every 1.15 cells, as the painted walk
    else if (e.state === 'chase') mv = M.mv === 'alert' && M.t < 0.4 ? 'alert' : M.mv === 'idle' ? 'alert' : 'ready';   // (only from standing still: after a walk the rod is already down at his side)
    else mv = 'idle';
    if (mv !== M.mv) { M.mv = mv; M.t = 0; }
    const m = MOVES[mv];
    if (!m) return null;
    if (prog == null) {
      const period = mv === 'stagger' ? 1.4 : mv === 'alert' ? 0.4 : 1;
      prog = m.loop ? (M.t / period) % 1 : clamp(M.t / period, 0, 1);
      if (reduced() && (mv === 'idle' || mv === 'ready' || mv === 'stagger')) prog = 0;
    }
    const i = m.loop ? Math.floor(prog * m.n) % m.n : Math.round(prog * (m.n - 1));
    return { mv, i };
  }

  // ---------------------------------------------------------------- the name (js/grove.js: Sable reads a proctor his own name)
  // The game ends him there and then (killEnemy); his pictures first stand him still a second and a half, his head
  // turning toward the voice, before he drops. Only the reading itself is marked: wgTick sets wg_sable_read just before.
  let reading = false;
  // ---------------------------------------------------------------- whose blow locked the glass
  // G.glassLock is the game's one number; a proctor's own step (enemyUpdate, where js/game.js deals his blow) raising it
  // marks that proctor, so with several about only the one whose blow landed shows the press. Reads only; changes nothing.
  try {
    if (typeof enemyUpdate === 'function') { const _eu = enemyUpdate; enemyUpdate = function (e) {
      if (!e || e.sprite !== 'proctor' || e.kind !== 'enemy') return _eu.apply(this, arguments);
      const before = typeof G !== 'undefined' ? (G.glassLock || 0) : 0; e._p214step = true;
      const r = _eu.apply(this, arguments);
      try { if ((G.glassLock || 0) > before + 0.5) e._p214lock = true; } catch (err) { /* none */ }
      return r;
    }; }
  } catch (e) { warnOnce('lock', e); }
  try {
    if (typeof wgTick === 'function') { const _wg = wgTick; wgTick = function () { reading = !!(G.flags && !G.flags.wg_sable_read); try { return _wg.apply(this, arguments); } finally { reading = false; } }; }
  } catch (e) { warnOnce('name', e); }

  return { MOVES, F, FLAG, ID, RIG, ORDER, DUR, HEAVY, poseFn, choose, LEN_R, LEN_L, force: (v) => { FORCE.v = v || null; }, getFrame: (m, i, o, f) => E.getFrame(F, m, i, o, f) };
})();
if (typeof window !== 'undefined') window.MOVES214 = MOVES214;
