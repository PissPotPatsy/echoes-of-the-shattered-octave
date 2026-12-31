// ============================================================
//  moves203 — Phase 203 (the polish run, 15 Dec 2026): a full set of moves for a figure, the Carillon Legionnaire
//  first.
//
//  The owner, 15 Dec: "why don't we keep the 2D sprites just create a full set of animations for each character. a
//  whole set of animations for each attack pattern", then "yes please replace the 3D figures and lets try this right
//  now". (It replaces the 3D figures of 14 Dec.)
//
//  How. The Phase 20 bestiary (js/bestiary20b.js) already rigs the Legionnaire: its painting cut into a body stack,
//  two legs, a hanging left arm, a right hand and the halberd, turned to any of the five views. Until now it was only
//  ever posed five ways (idle, two walk steps, wind-up, strike). Here the same rig is posed by continuous numbers
//  (where each hand is, which way the halberd points, how far the body leans, sways and sinks, how the bell tilts)
//  and every move is a short list of key poses between which the numbers are eased. A frame is drawn by the rig the
//  first time it is needed and kept; at most a few new frames are drawn in any one animation tick, and until a frame
//  exists the nearest one already drawn stands in. Every frame is the Legionnaire's own painting.
//
//  The moves (from Book One, quoted in the record; every choice of pose and timing is [PROPOSED]):
//    idle       the bell tilted a little to the sky, listening (B1/02:68), the halberd upright
//    alert      the bell tilting down toward you (B1/05:146)
//    ready      in a fight and standing: halberd two-handed, slanted at you, the bell down
//    walk       a slow, heavy walk; it never runs (B1/10:262)
//    the halberd   wind-up (raised back over the shoulder), the chop, the follow-through, the recovery
//    the seize     wind-up (the left gauntlet raised slowly, B1/05:158), the reach and grab, the recovery
//    flinch     away from the blow: back, or to the side it came from
//    stagger    a slow drunken sway, the bell lolling, the halberd's head dipping
//    death      it folds at the knees and goes down slowly, "the way a tent comes down when the pole is pulled"
//               (B1/05:178), then lies
//  Which blow a Legionnaire throws changes nothing in the rules: every blow is the game's one blow. Every third is
//  shown as the seize [PROPOSED], the rest as the halberd.
//
//  Rules kept: presentation only (nothing here touches health, timing of blows, positions or saves); no Math.random;
//  pose time follows the animation clock as every picture does. Reduce motion: the idle and the stagger keep still.
//  (Phase 217, the owner, 24 Dec 2026: "I do not want the moves turned off for any reason") There is no switch: no
//  Options row, no art flag, and no preset or plain look stops them. For tests alone, which
//  compare other things with the game's older pictures, MOVES203.setOn(false) (kept nowhere: a new page starts on).
// ============================================================
'use strict';

const MOVES203 = (() => {
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('moves203: ' + k, e); } catch (_) { /* none */ } } };
  const reduced = () => { try { return !!GFX.reduceMotion; } catch (e) { return false; } };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------------------------------------------------------------- poses
  // The game's Legionnaire is its painting, cut along a skeleton and moved by it (js/paintfolk76.js on the skeleton of
  // js/pixelfolk75.js). A pose here is that skeleton's own numbers, in its units (x to the figure's left, y forward,
  // z up; the hip about 72 above the ground):
  //   base 'stand' or 'walk' (and bph, its phase)   lean, fwd, sway, twC (chest turn), twP (hip turn), headPitch, headYaw
  //   legL, legR { a: thigh forward, k: knee bend, f: foot }    armL { to: [x, y, z], pole } (the left hand held out)
  //   wpn { M: a point on the haft, d: its direction, both: the left hand on it too }   (the right hand holds the haft)
  const N3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // the halberd: M the near hand (the right, held close to the body), d the way the haft runs from it toward the head,
  // both: the far hand on the haft too, grip of the way along from the near one (about half an arm out), slide: how far
  // down the haft the near hand holds it (toward the foot; the painting's own grip is 0)
  // (the painting's right arm is short and bent about the haft, 15.6 and 10.5 of its pixels: the skeleton's right arm is
  // given that length, so the painted hand lands where the skeleton's does and the haft passes through both hands)
  const LEN_R = [15.2, 10.2];
  const W = (M, d, both, grip, slide) => ({ M, d: N3(d), both, grip: grip == null ? 26 : grip, slide: slide == null ? 58 : slide, lenR: LEN_R });
  const REST = W([-23, 6, 66], [0.02, 0.03, 1], 0, 20, 0);
  const STANCE = { legL: { a: 0.16, k: 0.18, f: 0 }, legR: { a: -0.12, k: 0.1, f: 0 } };
  const READY = Object.assign({ wpn: W([-10, 10, 82], [0.12, 0.88, 0.45], 1), twC: 0.22, lean: 0.06, headPitch: 0.14 }, STANCE);
  const SWEEP_BACK = { wpn: W([10, 18, 88], [0.9, -0.32, 0.3], 1, 24), twC: 0.75, twP: 0.2, lean: -0.08, headPitch: 0.1, legL: { a: 0.25, k: 0.2, f: 0 }, legR: { a: -0.32, k: 0.15, f: 0 } };
  const SWEEP_MID = { wpn: W([6, 12, 92], [0.75, 0.65, 0.1], 1), twC: 0.3, twP: 0.05, lean: 0.12, fwd: 4, headPitch: 0.15, legL: { a: 0.45, k: 0.45, f: 0 }, legR: { a: -0.38, k: 0.12, f: -0.15 } };
  const SWEEP_HIT = { wpn: W([-4, 16, 92], [0, 1, 0.04], 1, 28), twC: -0.35, twP: -0.1, lean: 0.22, fwd: 7, headPitch: 0.2, legL: { a: 0.6, k: 0.6, f: 0 }, legR: { a: -0.45, k: 0.12, f: -0.25 } };
  const SWEEP_OUT = { wpn: W([-14, 8, 90], [-0.9, 0.42, 0], 1, 28), twC: -0.95, twP: -0.25, lean: 0.2, fwd: 6, headPitch: 0.15, legL: { a: 0.6, k: 0.6, f: 0 }, legR: { a: -0.45, k: 0.12, f: -0.25 } };
  const CHOP_UP = { wpn: W([6, -4, 118], [0.35, -0.45, 0.82], 1, 22), twC: 0.6, twP: 0.15, lean: -0.14, headPitch: -0.05, legL: { a: 0.22, k: 0.18, f: 0 }, legR: { a: -0.34, k: 0.14, f: 0 } };
  const CHOP_MID = { wpn: W([4, 10, 116], [0.3, 0.7, 0.65], 1, 24), twC: 0.2, lean: 0.08, fwd: 3, headPitch: 0.1, legL: { a: 0.42, k: 0.4, f: 0 }, legR: { a: -0.4, k: 0.12, f: -0.1 } };
  const CHOP_HIT = { wpn: W([-2, 18, 96], [-0.15, 0.9, -0.4], 1, 22), twC: -0.55, twP: -0.15, lean: 0.36, fwd: 8, headPitch: 0.35, legL: { a: 0.66, k: 0.75, f: 0 }, legR: { a: -0.46, k: 0.14, f: -0.25 } };
  const CHOP_OUT = { wpn: W([-10, 12, 80], [-0.55, 0.55, -0.62], 1, 22), twC: -0.85, twP: -0.2, lean: 0.44, fwd: 9, headPitch: 0.42, legL: { a: 0.72, k: 0.9, f: 0 }, legR: { a: -0.48, k: 0.16, f: -0.25 } };
  const THRUST_BACK = { wpn: W([-12, -6, 84], [0.08, 0.97, 0.2], 1, 24), twC: 0.35, lean: -0.06, headPitch: 0.15, legL: { a: 0.2, k: 0.25, f: 0 }, legR: { a: -0.25, k: 0.15, f: 0 } };
  const THRUST_IN = { wpn: W([-8, 22, 88], [0.05, 0.99, 0.1], 1, 30), twC: 0.05, lean: 0.26, fwd: 7, headPitch: 0.2, legL: { a: 0.5, k: 0.5, f: 0 }, legR: { a: -0.4, k: 0.12, f: -0.2 } };
  const LUNGE_BACK = { wpn: W([-14, -14, 92], [0.04, 1, 0.08], 1, 20, 80), twC: 0.45, twP: 0.15, lean: -0.1, headPitch: 0.15, legL: { a: 0.15, k: 0.3, f: 0 }, legR: { a: -0.3, k: 0.25, f: 0 } };
  const LUNGE_IN = { wpn: W([-6, 30, 92], [0.02, 1, 0.02], 0, 20, 80), armL: { to: [20, -18, 92], pole: [0.8, 0.3, -0.4] }, twC: -0.4, twP: -0.2, lean: 0.4, fwd: 12, headPitch: 0.25, legL: { a: 0.85, k: 0.85, f: 0 }, legR: { a: -0.6, k: 0.1, f: -0.3 } };
  // the spin: both hands on the haft, the halberd held out flat at full length to his right, the body leaning against it
  const SPIN_WIDE = { wpn: W([-14, 10, 90], [-0.96, 0.25, -0.05], 1, 22, 70), twC: -0.3, sway: 4, lean: 0.08, headPitch: 0.1, legL: { a: 0.3, k: 0.35, f: 0 }, legR: { a: -0.3, k: 0.3, f: 0 } };
  // the spin's wind-up: the whole body coiled to its right, halberd drawn low and back, knees bent, weight on the back foot
  const SPIN_COIL = { wpn: W([-16, -12, 76], [-0.72, -0.62, 0.3], 1, 24), twC: -1.0, twP: -0.4, lean: 0.16, fwd: -2, headPitch: 0.25, headYaw: 0.3, legL: { a: 0.3, k: 0.65, f: 0 }, legR: { a: -0.3, k: 0.55, f: 0 } };
  const COIL = 0.9;   // how far (radians) the whole body turns away from the spin as it winds up
  const SPIN_STEP_A = Object.assign({}, SPIN_WIDE, { lean: 0.12, legL: { a: 0.45, k: 0.5, f: 0 }, legR: { a: -0.25, k: 0.25, f: 0 } });
  const SPIN_STEP_B = Object.assign({}, SPIN_WIDE, { lean: 0.1, legL: { a: -0.2, k: 0.25, f: 0 }, legR: { a: 0.4, k: 0.5, f: 0 } });
  // (20 Dec) a haft carried out to his right is held with the left hand nearer its foot, between his body and the right
  // hand, so the left arm reaches forward, not across his chest
  SWEEP_HIT.wpn.side = 0; SWEEP_OUT.wpn.side = -1; CHOP_OUT.wpn.side = -1; CHOP_OUT.wpn.grip = 15; SPIN_WIDE.wpn.side = -1; SPIN_COIL.wpn.side = -1;   // (the chop's far hand toward the foot, near enough to reach)
  // (Phase 205) the seize, as the books have it: "It raised its hands — long pewter gauntlets, slowly ... and came toward
  // him to take him by the arms". The halberd stays upright in the right fist; both gauntlets come up and forward.
  const SEIZE_RAISE = { wpn: W([-16, 16, 104], [0.02, 0.12, 1], 0, 20, 0), armL: { to: [12, 24, 112], pole: [0.8, -0.2, -0.5] }, lean: -0.03, headPitch: 0.3, twC: -0.1, legL: { a: 0.12, k: 0.15, f: 0 }, legR: { a: -0.12, k: 0.12, f: 0 } };
  const SEIZE_TAKE = { wpn: W([-12, 30, 98], [0.05, 0.2, 1], 0, 20, 0), armL: { to: [10, 36, 100], pole: [0.8, -0.3, -0.4] }, lean: 0.26, fwd: 8, headPitch: 0.45, twC: 0.15, legL: { a: 0.5, k: 0.5, f: 0 }, legR: { a: -0.35, k: 0.1, f: -0.15 } };
  const SEIZE_HOLD_A = Object.assign({}, SEIZE_TAKE, { lean: 0.18, fwd: 5, headPitch: 0.5, sway: -1.5 });
  const SEIZE_HOLD_B = Object.assign({}, SEIZE_TAKE, { lean: 0.12, fwd: 3, headPitch: 0.4, sway: 1.5, armL: { to: [10, 32, 100], pole: [0.8, -0.3, -0.4] } });
  const S = (o) => Object.assign({ base: 'stand' }, o);
  const R = (o) => S(Object.assign({}, READY, o));

  // Each move: frames (how many pictures), loop or not, and keys [t 0..1, pose].
  const MOVES = {
    alert: { n: 3, keys: [[0, S({ wpn: REST })], [1, R({})]] },
    ready: { n: 4, loop: true, keys: [[0, R({ bph: 0 })], [0.5, R({ bph: 0.5, headPitch: 0.18, lean: 0.08 })], [1, R({ bph: 1 })]] },
    walk: { n: 8, loop: true, keys: [[0, { base: 'walk', bph: 0, wpn: READY.wpn, twC: 0.2, headPitch: 0.1 }], [1, { base: 'walk', bph: 1, wpn: READY.wpn, twC: 0.2, headPitch: 0.1 }]] },
    // Every blow is built the same way: the wind-up gathers (knees bend, the weight goes back, the whole body turns away
    // from the blow: `turn`, radians, + to his right), the blow unwinds through the body and carries past, then a slow
    // recovery to the guard. The wind-up's length is the fight's own (js/strike200.js); the blow's is DUR below.
    // the sweep from his left: drawn back across the body, then a wide flat arc right across, with real reach
    windSweep: { n: 10, keys: [[0, R({})], [0.4, S(Object.assign({}, SWEEP_BACK, { turn: -0.25, twC: 0.4, lean: 0, legL: { a: 0.2, k: 0.35, f: 0 }, legR: { a: -0.2, k: 0.3, f: 0 } }))], [1, S(Object.assign({}, SWEEP_BACK, { turn: -0.6 }))]] },
    strikeSweep: { cut: [0, 0.5], n: 16, keys: [[0, S(Object.assign({}, SWEEP_BACK, { turn: -0.6 }))], [0.16, S(Object.assign({}, SWEEP_MID, { turn: -0.3 }))], [0.32, S(Object.assign({}, SWEEP_HIT, { turn: 0.1 }))], [0.5, S(Object.assign({}, SWEEP_OUT, { turn: 0.45 }))], [0.7, S(Object.assign({}, SWEEP_OUT, { turn: 0.5, lean: 0.24 }))], [1, R({})]] },
    // the chop: the same wide arc, begun overhead over the left shoulder and brought down across to his right
    windChop: { n: 10, keys: [[0, R({})], [0.4, S(Object.assign({}, CHOP_MID, { turn: -0.15, lean: -0.04, legL: { a: 0.2, k: 0.3, f: 0 }, legR: { a: -0.25, k: 0.3, f: 0 } }))], [1, S(Object.assign({}, CHOP_UP, { turn: -0.4 }))]] },
    strikeChop: { cut: [0, 0.5], n: 16, keys: [[0, S(Object.assign({}, CHOP_UP, { turn: -0.4 }))], [0.16, S(Object.assign({}, CHOP_MID, { turn: -0.2 }))], [0.32, S(Object.assign({}, CHOP_HIT, { turn: 0.15 }))], [0.5, S(Object.assign({}, CHOP_OUT, { turn: 0.35 }))], [0.7, S(Object.assign({}, CHOP_OUT, { turn: 0.38, lean: 0.46 }))], [1, R({})]] },
    // close in: the halberd drawn back short, then pushed straight forward into you, the body behind it
    windThrust: { n: 8, keys: [[0, R({})], [1, S(Object.assign({}, THRUST_BACK, { turn: 0.25 }))]] },
    strikeThrust: { cut: [0, 0.28], n: 12, keys: [[0, S(Object.assign({}, THRUST_BACK, { turn: 0.25 }))], [0.28, S(Object.assign({}, THRUST_IN, { turn: -0.1 }))], [0.6, S(Object.assign({}, THRUST_IN, { turn: -0.1 }))], [1, R({})]] },
    // the lunge: gripped at the very end, drawn far back with the weight on the back foot, then one long step and the
    // point driven out at arm's length like a spear
    windLunge: { n: 10, keys: [[0, R({})], [0.4, S(Object.assign({}, LUNGE_BACK, { turn: 0.25, lean: -0.04 }))], [1, S(Object.assign({}, LUNGE_BACK, { turn: 0.5 }))]] },
    strikeLunge: { cut: [0, 0.26], n: 14, keys: [[0, S(Object.assign({}, LUNGE_BACK, { turn: 0.5 }))], [0.26, S(Object.assign({}, LUNGE_IN, { turn: -0.2 }))], [0.62, S(Object.assign({}, LUNGE_IN, { turn: -0.2 }))], [1, R({})]] },
    // the seize (an unprovoked Legionnaire, js/seize205.js): the gauntlets rise slowly, it steps in and takes you by the
    // arms; held, it pulls and leans on you
    windSeize: { n: 10, keys: [[0, R({})], [0.5, S(Object.assign({}, SEIZE_RAISE, { armL: { to: [14, 14, 100], pole: [0.8, -0.2, -0.5] }, lean: -0.05 }))], [1, S(SEIZE_RAISE)]] },
    strikeSeize: { n: 10, keys: [[0, S(SEIZE_RAISE)], [0.35, S(SEIZE_TAKE)], [1, S(SEIZE_TAKE)]] },
    holdSeize: { n: 8, loop: true, keys: [[0, S(SEIZE_HOLD_A)], [0.5, S(SEIZE_HOLD_B)], [1, S(SEIZE_HOLD_A)]] },
    // the spin: the halberd held out wide, one full turn of the body (the frames turn him through the eight sides)
    windSpin: { n: 8, coil: COIL, keys: [[0, R({})], [0.35, S(Object.assign({}, SPIN_COIL, { twC: -0.6, twP: -0.2, lean: 0.08 }))], [1, S(SPIN_COIL)]] },
    // one full turn and a little over, quickening out of the coil and slowing into the recovery (17 frames)
    strikeSpin: { n: 17, spin: [0.04, 0.84], coil: COIL, keys: [[0, S(SPIN_COIL)], [0.1, S(SPIN_WIDE)], [0.3, S(SPIN_STEP_A)], [0.55, S(SPIN_STEP_B)], [0.78, S(SPIN_STEP_A)], [0.86, S(SPIN_WIDE)], [1, R({})]] },
    flinchBack: { n: 4, keys: [[0, R({})], [0.3, S(Object.assign({ wpn: W([-12, 2, 86], [0.05, 0.3, 0.95], 1, 22), lean: -0.24, fwd: -5, headPitch: -0.4, twC: 0.15, legL: { a: 0.22, k: 0.4, f: 0 }, legR: { a: -0.1, k: 0.3, f: 0 } }))], [1, R({})]] },
    flinchL: { n: 4, keys: [[0, R({})], [0.3, S(Object.assign({ wpn: W([-12, 4, 86], [-0.3, 0.35, 0.89], 1, 22), sway: -6, twC: 0.4, lean: -0.1, headYaw: 0.35, headPitch: -0.25, legL: { a: 0.1, k: 0.35, f: 0 }, legR: { a: -0.1, k: 0.12, f: 0 } }))], [1, R({})]] },
    flinchR: { n: 4, keys: [[0, R({})], [0.3, S(Object.assign({ wpn: W([-12, 4, 86], [0.3, 0.35, 0.89], 1, 22), sway: 6, twC: -0.4, lean: -0.1, headYaw: -0.35, headPitch: -0.25, legL: { a: 0.1, k: 0.12, f: 0 }, legR: { a: -0.1, k: 0.35, f: 0 } }))], [1, R({})]] },
    stagger: { n: 8, loop: true, keys: [
      [0, S({ wpn: W([-12, 10, 70], [0.15, 0.7, 0.7], 1, 20), lean: -0.14, sway: -4, twC: 0.22, headPitch: 0.3, headYaw: 0.25, legL: { a: 0.2, k: 0.4, f: 0 }, legR: { a: -0.05, k: 0.3, f: 0 } })],
      [0.5, S({ wpn: W([-10, 12, 66], [0.2, 0.78, 0.6], 1, 20), lean: -0.02, sway: 4, twC: -0.2, headPitch: 0.42, headYaw: -0.3, legL: { a: 0.05, k: 0.3, f: 0 }, legR: { a: -0.15, k: 0.45, f: 0 } })],
      [1, S({ wpn: W([-12, 10, 70], [0.15, 0.7, 0.7], 1, 20), lean: -0.14, sway: -4, twC: 0.22, headPitch: 0.3, headYaw: 0.25, legL: { a: 0.2, k: 0.4, f: 0 }, legR: { a: -0.05, k: 0.3, f: 0 } })]] },
    // the death: the halberd's foot set on the ground, down on one knee, held up by the haft, the head going down; then
    // over onto his side (the toppling and lying frames below)
    death: { n: 10, keys: [
      [0, S({ wpn: W([-12, 2, 86], [0.05, 0.3, 0.95], 1, 22), lean: -0.2, fwd: -4, headPitch: -0.35 })],
      [0.22, S({ wpn: W([-18, 14, 80], [0.02, 0.08, 1], 1, 12, 6), lean: 0.05, headPitch: 0.2, legL: { a: 0.45, k: 0.55, f: 0 }, legR: { a: -0.05, k: 0.5, f: 0 } })],
      [0.45, S({ wpn: W([-18, 14, 72], [0, 0.06, 1], 1, 12, 14), lean: 0.12, headPitch: 0.35, legL: { a: 1.2, k: 1.5, f: 0.2 }, legR: { a: 0.05, k: 1.6, f: -0.4 } })],
      [0.8, S({ wpn: W([-18, 14, 68], [0, 0.04, 1], 1, 10, 18), lean: 0.2, headPitch: 0.6, sway: -2, legL: { a: 1.2, k: 1.5, f: 0.2 }, legR: { a: 0.05, k: 1.6, f: -0.4 } })],
      [1, S({ wpn: W([-20, 16, 62], [-0.15, 0.1, 1], 1, 10, 24), lean: 0.28, headPitch: 0.7, sway: -4, legL: { a: 1.2, k: 1.5, f: 0.2 }, legR: { a: 0.05, k: 1.6, f: -0.4 } })]] },
  };
  // [PROPOSED] the order his blows are shown in (every blow is the game's one blow); close in, the thrust
  const MOVES203_FORCE = { v: null };   // (tools: one blow every time, for films; never set in play)
  function MOVES203_clear() { clearF(null); }
  const ORDER = ['Sweep', 'Chop', 'Lunge', 'Sweep', 'Chop', 'Spin'], CLOSE = 0.85;
  const DUR = { Sweep: 0.48, Chop: 0.48, Thrust: 0.36, Lunge: 0.52, Spin: 0.85, Seize: 0.5 };   // the blow after its wind-up, in seconds

  const NUM = ['bph', 'lean', 'fwd', 'sway', 'twC', 'twP', 'headPitch', 'headYaw', 'turn'];
  // (Phase 214) the moves are drawn for more than one figure (the Catalogue Proctor, js/moves214.js): a figure is its
  // painting's rig name, its moves and its pose function; the frames, the paint allowance and the cache are shared
  const mixV = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const mixO = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) o[k] = lerp((a || {})[k] || 0, (b || {})[k] || 0, u); return o; };
  // Phase 205: the reference timing (owner, 20 Dec 2026). Through a cut (mv.cut: its start and end in the move's own
  // time) the blade does not stop at each key: it speeds up at a constant rate, crosses the hit at full speed and is
  // braked to a stop at the end of the cut, one motion through all the keys between (science-and-fiction.org, "Cutting
  // mechanics"; js/anim.js animSwingWarp is the same rule for your own swing). Outside a cut every key is eased as before.
  const CUT = { acc: 0.2, run: 0.45, brake: 0.35 };
  function cutWarp(c) {
    const D = CUT.acc / 2 + CUT.run + CUT.brake / 2; let d;
    if (c < CUT.acc) d = c * c / (2 * CUT.acc);
    else if (c < CUT.acc + CUT.run) d = CUT.acc / 2 + (c - CUT.acc);
    else { const u = Math.min(c, 1) - CUT.acc - CUT.run; d = CUT.acc / 2 + CUT.run + u - u * u / (2 * CUT.brake); }
    return d / D;
  }
  function poseAt(mv, t, F) {
    const k = mv.keys, NUMS = (F && F.NUM) || NUM, REST0 = (F && F.REST) || REST; t = clamp(t, 0, 1);
    let lin = !!mv.lin;   // (Phase 221) a move sampled from a clip at even moments: straight between them, or it would halt at each
    if (mv.cut && !mv.lin && t > mv.cut[0] && t < mv.cut[1]) { const c0 = mv.cut[0], c1 = mv.cut[1]; t = c0 + (c1 - c0) * cutWarp((t - c0) / (c1 - c0)); lin = true; }
    let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
    const a = k[i], b = k[i + 1], u0 = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1), u = lin ? u0 : ease(u0), A = a[1], B = b[1];
    const o = { base: u < 0.5 ? A.base : B.base };
    for (const key of NUMS) o[key] = lerp(A[key] || 0, B[key] || 0, u);
    for (const key of ['legL', 'legR']) if (A[key] || B[key]) o[key] = mixO(A[key] || { a: 0, k: 0.04, f: 0 }, B[key] || { a: 0, k: 0.04, f: 0 }, u);
    const wa = A.wpn || REST0, wb = B.wpn || REST0;
    o.wpn = { M: mixV(wa.M, wb.M, u), d: N3(mixV(wa.d, wb.d, u)), both: lerp(wa.both, wb.both, u), grip: lerp(wa.grip, wb.grip, u), slide: lerp(wa.slide, wb.slide, u), lenR: wa.lenR || LEN_R,
      side: wa.side == null && wb.side == null ? null : lerp(wa.side == null ? 1 : wa.side, wb.side == null ? 1 : wb.side, u) };
    if (A.armL && B.armL) { o.armL = { to: mixV(A.armL.to, B.armL.to, u), pole: N3(mixV(A.armL.pole, B.armL.pole, u)) }; if (A.armL.len) o.armL.len = A.armL.len; }
    else if (A.armL || B.armL) { const h = A.armL || B.armL, w = A.armL ? 1 - u : u; if (w > 0.35) o.armL = h; }
    return o;
  }

  // ---------------------------------------------------------------- the painting, posed by numbers
  const ID = 'legionnaire';
  function poseFn(q) {
    return (animate, phase, opt) => {
      const P = animate(q.base === 'walk' ? 'walk' : 'idle', q.base === 'walk' ? ((q.bph % 1) + 1) % 1 : 0, opt);
      if (q.base !== 'walk') { P.breath = 0.8 * Math.sin(2 * Math.PI * (q.bph || 0)); P.sway = 0; P.headYaw = 0; P.shrug = 0; P.blink = false; }
      for (const key of NUM) if (key !== 'bph' && (q[key] || key in q && q.base !== 'walk')) P[key] = q[key];
      if (q.base === 'walk') { P.twC = (P.twC || 0) + (q.twC || 0); P.headPitch = q.headPitch || 0; }
      for (const key of ['legL', 'legR']) if (q[key] && q.base !== 'walk') P[key] = Object.assign({ b: 0.07 }, q[key]);
      if (q.armL) P.armL = { to: q.armL.to, pole: q.armL.pole };
      P.wpn = q.wpn;
      return P;
    };
  }
  // ---------------------------------------------------------------- the figures
  // A figure: key (also the death ghost's mark), sprite (the game's), id (its painting's rig for js/paintfolk76.js), on
  // (always; tests alone set it, setOn below), MOVES, poseFn, choose(e, dt) -> { mv, i } or null, DIE (its death's seconds), LT (its body's window).
  // The Carillon Legionnaire is the first; js/moves214.js adds the Catalogue Proctor (register()).
  const FIGS = [];
  const usableF = (F) => { try { if (F.ready) return F.ready(); return typeof PAINTFOLK !== 'undefined' && typeof PIXELFOLK !== 'undefined' && PIXELFOLK.POSED && PAINTFOLK.riggable(F.id); } catch (e) { return false; } };
  const onF = (F) => { try { return F.on !== false && usableF(F); } catch (e) { return false; } };
  // tests only (Phase 217): every figure, or the one of that key
  function setOn(v, key) { for (const F of FIGS) if (!key || F.key === key) { F.on = !!v; if (!v) clearF(F); } }
  const usable = () => usableF(LEG);
  const on = () => onF(LEG);
  const figOf = (e) => { if (!e) return null; for (const F of FIGS) if (e.sprite === F.sprite && (e.kind === 'enemy' || (e.kind === 'deco' && e.m203die && (e.m203fig || ID) === F.key))) return F; return null; };
  const byKey = (k) => { for (const F of FIGS) if (F.key === (k || ID)) return F; return null; };
  // ---------------------------------------------------------------- frames
  // A frame is painted the first time it is needed and kept (least recently used dropped past the cap). At most a few
  // new frames are painted in any one animation tick; until one exists, the nearest of the same move already painted
  // stands in, or the game's own picture. (Phase 214: one store and one allowance for every figure.)
  const CAP = ((typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4) ? 16 : 32) * 1024 * 1024;
  const frames = new Map();   // 'move|i|octant' (a figure after the first: its key and ':' first) -> { sprite, used, F }
  let bytes = 0, stamp = 0, budget = 0, tick = -1, tickNo = 0;
  // the paint allowance, shared by every figure in a frame and set as the painted figures set theirs
  // (js/paintfolk76.js allowance(): two a frame; one every third frame once frames are already slow)
  const allowance = () => { try { const T = ANIM.T; if (T !== tick) { tick = T; tickNo++; budget = ANIM.dt > 0.05 ? (tickNo % 3 === 0 ? 1 : 0) : 2; } } catch (e) { /* no clock */ } };
  const release = (sp) => { try { if (typeof R3D !== 'undefined' && R3D.sprites && R3D.sprites.release && sp) { R3D.sprites.release(sp); if (sp._half) R3D.sprites.release(sp._half); if (sp.glim) R3D.sprites.release(sp.glim); } } catch (e) { /* no atlas */ } };
  const sizeOf = (sp) => sp.data.byteLength + (sp._half ? sp._half.data.byteLength : 0) + (sp.glim && sp.glim.data ? sp.glim.data.byteLength : 0);
  const stats = { drawn: 0, stoodIn: 0, ms: 0, back: 0 };
  // (Phase 225) A picture that has to make room is not thrown away: painting it again costs a hundred times what it costs to keep.
  // With eight Hollows in sight, each at a gesture of its own, and you walking about among them, seven in ten of the pictures painted
  // had been painted before. It is folded away without its empty ground (about a third is ink), every pixel as it was, and unfolded
  // when it is asked for again; that takes nothing from the paint allowance. `runs`: so many clear, so many painted, in turn.
  const folded = new Map(), FOLDS = CAP * 0.75; let foldBytes = 0;
  function fold(key, sp, F) {
    const had = folded.get(key); if (had) { folded.delete(key); folded.set(key, had); return; }
    const d = sp.data, n = d.length; if (n > 65535 * 16) return; let ink = 0, i = 0; const runs = [];
    while (i < n) { const a = i; while (i < n && !d[i] && i - a < 65535) i++; const c = i; while (i < n && d[i] && i - c < 65535) i++; runs.push(c - a, i - c); ink += i - c; }
    let full = true; for (let k = 0, at = 0; k < runs.length && full; k += 2) { at += runs[k]; for (const e = at + runs[k + 1]; at < e; at++) if (d[at] >>> 24 !== 255) { full = false; break; } }   // (all of it solid, as nearly everybody's is: three bytes a pixel)
    const px = full ? new Uint8Array(ink * 3) : new Uint32Array(ink);
    for (let k = 0, at = 0, o = 0; k < runs.length; k += 2) { at += runs[k]; const e = at + runs[k + 1]; if (!full) { px.set(d.subarray(at, e), o); o += e - at; at = e; } else for (; at < e; at++) { const c = d[at]; px[o++] = c; px[o++] = c >>> 8; px[o++] = c >>> 16; } }
    const rest = Object.assign({}, sp); delete rest.data; delete rest._half; delete rest._mips; delete rest._mipsSrc; const b = px.byteLength + runs.length * 2 + (sp.emit ? sp.emit.byteLength : 0);
    while (foldBytes + b > FOLDS && folded.size) { const [ok, ov] = folded.entries().next().value; folded.delete(ok); foldBytes -= ov.b; }
    folded.set(key, { rest, n, px, full, runs: Uint16Array.from(runs), b, F }); foldBytes += b;
  }
  function unfold(key) {
    const f = folded.get(key); if (!f) return null; const d = new Uint32Array(f.n); const q = f.px;
    for (let k = 0, at = 0, o = 0; k < f.runs.length; k += 2) { at += f.runs[k]; const e = at + f.runs[k + 1]; if (!f.full) { d.set(q.subarray(o, o + e - at), at); o += e - at; at = e; } else for (; at < e; at++, o += 3) d[at] = (255 << 24 | q[o + 2] << 16 | q[o + 1] << 8 | q[o]) >>> 0; }
    stats.back++; return Object.assign({}, f.rest, { data: d });
  }
  const frameKey = (F, m, i, o) => F.pre + m + '|' + i + '|' + o;
  function clearF(F) { for (const [k, v] of Array.from(frames)) if (!F || v.F === F) { release(v.sprite); bytes -= v.b; frames.delete(k); } if (!F || !frames.size) bytes = 0; for (const [k, v] of Array.from(folded)) if (!F || v.F === F) { foldBytes -= v.b; folded.delete(k); } for (const G2 of FIGS) if (!F || G2 === F) G2.has = false;
    // (Phase 214) switched off (by a test), a figure with a painting rig of its own (the Proctor's) lets that go too (about 3 MB)
    if (F && F.dropModel) try { if (typeof PAINTFOLK !== 'undefined' && PAINTFOLK.forget) PAINTFOLK.forget(F.id); } catch (e) { /* none */ } }
  function drawFrame(F, m, i, o) {
    const mv = F.MOVES[m], t = mv.n <= 1 ? 0 : i / (mv.loop ? mv.n : mv.n - 1), name = '~m203.' + F.pre + m + '.' + i;
    const q = poseAt(mv, t, F); PIXELFOLK.POSED.set(name, F.poseFn(q));
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    // the turn of the whole body: winding, it turns away by `coil`; spinning, it comes back round through a full turn
    const sp = mv.spin, u = sp ? ease(clamp((t - sp[0]) / (sp[1] - sp[0]), 0, 1)) : 0;
    const turn = sp ? (mv.coil || 0) * (1 - u) - u * 2 * Math.PI : (mv.coil || 0) * ease(t);
    const s = (F.from && F.from(m, i, o)) || PAINTFOLK.render(F.id, name, 0, o * Math.PI / 4 + turn + (q.turn || 0));   // (Phase 229) F.from: a picture made out of another of its own (Kaelen's arm brighter: js/figs229a.js)
    const s2 = s && F.after ? F.after(s, m, i, o) : s;   // (Phase 225) a figure may finish its own picture (the Wearer is thinned to air: js/figs222.js)
    if (t0) stats.ms += performance.now() - t0;
    stats.drawn++;
    return s2;
  }
  // toppling: the death's last frame from this side tipped back about its feet, a third and two thirds of the way down
  // (Phase 214: 3.6 s, the owner, 22 Dec: "the death should be 3.6"; it was 3.2)
  const TIPS = 2, DIE = 3.6;   // the death's pictures, seconds (the game's own fall, js/anim.js, still ends at its own time)
  function tipFrame(F, o, j) {
    const base = getFrame(F, 'death', F.MOVES.death.n - 1, o, true); if (!base) return null;
    const w = base.w, h = base.h, src = base.data, a = -(j / (TIPS + 1)) * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    const px = (base.cx != null ? base.cx : 0.5) * w, py = h - 1, Wd = 2 * h, full = new Uint32Array(Wd * h), qx = Wd / 2;
    let x0 = Wd, x1 = -1, y0 = h;
    for (let y = 0; y < h; y++) for (let x = 0; x < Wd; x++) {
      const dx = x - qx, dy = y - py, sx = Math.round(px + dx * ca + dy * sa), sy = Math.round(py - dx * sa + dy * ca);
      if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const p = src[sy * w + sx]; if ((p >>> 24) > 100) { full[y * Wd + x] = p; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; } }
    }
    if (x1 < 0) return null;
    // cropped to the ink, keeping the feet's point at the same place across (cx) and the ground at the bottom
    const half = Math.max(qx - x0, x1 - qx) + 1, L = Math.max(0, Math.floor(qx - half)), Wc = Math.min(Wd, Math.ceil(qx + half)) - L, Hc = h - y0, data = new Uint32Array(Wc * Hc);
    for (let y = 0; y < Hc; y++) data.set(full.subarray((y + y0) * Wd + L, (y + y0) * Wd + L + Wc), y * Wc);
    return { w: Wc, h: Hc, data, hs: base.hs * Hc / h, cx: (qx - L) / Wc, dy: base.dy || 0, paintfolk: true };
  }
  // a lying body: the death's last frame seen from the side, laid on its back along the ground
  function lyingFrame(F) {
    const base = getFrame(F, 'death', F.MOVES.death.n - 1, 2, true); if (!base) return null;
    const w = base.w, h = base.h, src = base.data;
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((src[y * w + x] >>> 24) > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, Wd = Math.max(bh + 16, 80), Hh = Math.max(bw + 8, 40), data = new Uint32Array(Wd * Hh);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const p = src[y * w + x]; if ((p >>> 24) <= 100) continue;
      const nx = (y - y0) + 8, ny = Hh - 1 - (x - x0) - 4;   // feet to the right, the bell to the left, on its back
      if (nx >= 0 && nx < Wd && ny >= 0 && ny < Hh) data[ny * Wd + nx] = p;
    }
    return { w: Wd, h: Hh, data, hs: Hh / h * (base.hs || 1), cx: 0.5, dy: 0, paintfolk: true };
  }
  function getFrame(F, m, i, o, force) {
    const mv = F.MOVES[m]; if (mv && mv.same && mv.same[i] != null) i = mv.same[i];   // (Phase 225) a move that stands still a while says which of its pictures are one and the same
    const key = frameKey(F, m, i, o), hit = frames.get(key);
    if (hit) { frames.delete(key); frames.set(key, hit); return hit.sprite; }
    let s = unfold(key);
    if (!s && !force && budget <= 0) return null;
    if (!s) budget--;
    if (!s) try { s = m === 'lying' ? lyingFrame(F) : m === 'tip' ? tipFrame(F, o, i) : drawFrame(F, m, i, o); } catch (e) { warnOnce('draw ' + F.pre + m, e); return null; }
    if (!s) return null;
    const b = s.data.byteLength * 1.25;   // with room for its far copy
    // the least recently used go first (the map keeps them in that order: a frame used is moved to its end)
    while (bytes + b > CAP && frames.size) { const [ok, ov] = frames.entries().next().value; bytes -= ov.b; frames.delete(ok); release(ov.sprite); fold(ok, ov.sprite, ov.F); }
    frames.set(key, { sprite: s, b, F }); bytes += b; F.has = true;
    return s;
  }
  // the frame asked for, or the nearest already painted of the same move and side, or none
  function frameOrNear(F, m, i, o) {
    const s = getFrame(F, m, i, o); if (s) return s;
    const n = F.MOVES[m] ? F.MOVES[m].n : 1;
    for (let d = 1; d < n; d++) for (const j of [i - d, i + d]) { if (j < 0 || j >= n) continue; const h = frames.get(frameKey(F, m, j, o)); if (h) { stats.stoodIn++; return h.sprite; } }
    return null;
  }
  // the side a figure is seen from, as the painted figures count it (js/pixelfolk75.js PIXELFOLK.choose): 0 its face
  const octantOf = (e, cam) => {
    const heading = Number.isFinite(e.facing) ? e.facing : Math.atan2(cam.y - e.y, cam.x - e.x);
    const rel = Math.atan2(cam.y - e.y, cam.x - e.x) - heading;
    return ((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8;
  };
  // far off, a smaller smoothed copy (as js/paintfolk76.js gives its own figures): a sharp picture shrunk by skipping pixels sparkles
  const half = (s) => {
    if (s._half) return s._half; const w = s.w >> 1, h = s.h >> 1, d = new Uint32Array(w * h);
    if (s.air) {   // (Phase 225) a figure made of air: its own alpha, averaged with the colour it carries
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, a = 0;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const p = s.data[(y * 2 + j) * s.w + x * 2 + i], k = p >>> 24; r += (p & 255) * k; g += ((p >>> 8) & 255) * k; b += ((p >>> 16) & 255) * k; a += k; }
        if (a > 15) d[y * w + x] = (((a / 4) << 24) | (((b / a) | 0) << 16) | (((g / a) | 0) << 8) | ((r / a) | 0)) >>> 0;
      }
      return (s._half = { w, h, data: d, hs: s.hs, cx: s.cx, dy: s.dy, paintfolk: true, air: true, rim: s.rim, glim: s.glim });
    }
    const em = s.emit ? new Uint8Array(w * h) : null;   // (Phase 229) what gives its own light does so far off too
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0, l = 0;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const k = (y * 2 + j) * s.w + x * 2 + i, p = s.data[k]; if (p >>> 24) { r += p & 255; g += (p >>> 8) & 255; b += (p >>> 16) & 255; n++; if (em && s.emit[k]) l++; } }
      if (n >= 2) { d[y * w + x] = ((255 << 24) | (((b / n) | 0) << 16) | (((g / n) | 0) << 8) | ((r / n) | 0)) >>> 0; if (l >= 2) em[y * w + x] = 1; }
    }
    return (s._half = { w, h, data: d, emit: em, _mask: em, hs: s.hs, cx: s.cx, dy: s.dy, paintfolk: true });
  };
  const sized = (e, s) => { try { const cam = Engine.cam, r3d = typeof R3D !== 'undefined' && R3D.active && R3D.active(); return r3d && Math.hypot(e.x - cam.x, e.y - cam.y) > 3.6 ? half(s) : s; } catch (err) { return s; } };

  // ---------------------------------------------------------------- what a Legionnaire is doing
  const ours = (e) => on() && e && e.sprite === 'legionnaire' && (e.kind === 'enemy' || (e.kind === 'deco' && e.m203die));
  function choose(e, dt) {
    const d = e.def || {}, M = e._m || (e._m = { mv: 'idle', t: 0, blows: 0, var: 'Halberd', hurt0: 0, ph: 0 });
    M.t += dt;
    const set = (mv, keepT) => { if (M.mv !== mv) { M.mv = mv; if (!keepT) M.t = 0; } };
    // a blow fell (js/anim.js saw the cooldown wind again): the strike, its follow-through and recovery
    const near = Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) < CLOSE, unprov = typeof SEIZE205 !== 'undefined' && !SEIZE205.provoked(e), upNext = () => MOVES203_FORCE.v || (unprov ? 'Seize' : near ? 'Thrust' : ORDER[M.blows % ORDER.length]);
    // a blow fell: the new fight's wind-up ended (it landed, or swung at air), or the game's cooldown wound up again
    // (rising edges, so a slow frame cannot miss one; on a co-op guest's copy the host's blow arrives as _atk)
    const atk = e._atk || 0, fell = (M.s200 === 'wind' && e.s200 !== 'wind' && !(e.stun > 0)) || (atk > (M.atk0 || 0) + 0.05) || (M.cool0 != null && (e.cool || 0) > M.cool0 + 0.5 && e.s200 !== 'wind' && M.s200 !== 'wind');
    M.s200 = e.s200; M.cool0 = e.cool || 0; M.atk0 = atk;
    if (fell && !(M.strikeT > 0)) { M.var = M.next || upNext(); M.next = null; M.blows++; M.dur = DUR[M.var]; M.strikeT = M.dur; set('strike' + M.var); M.t = 0; }
    if (M.strikeT > 0) M.strikeT -= dt;
    // hit: a flinch, away from the side the blow came from
    if ((e._hurt || 0) > (M.hurt0 || 0) + 0.05) {
      const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - (Number.isFinite(e.facing) ? e.facing : 0), s = Math.sin(rel);
      M.flinch = Math.abs(s) < 0.45 ? 'flinchBack' : s > 0 ? 'flinchR' : 'flinchL'; M.flinchT = 0.32; set(M.flinch); M.t = 0;
    }
    M.hurt0 = e._hurt || 0;
    if (M.flinchT > 0) M.flinchT -= dt;
    let mv, prog = null;
    if (M.next === 'Seize' && !unprov) M.next = null;
    const held = typeof SEIZE205 !== 'undefined' && SEIZE205.holding(e);
    if (e.stun > 0 && !held) mv = 'stagger';
    else if (M.strikeT > 0) { mv = 'strike' + M.var; prog = 1 - M.strikeT / M.dur; }
    else if (held) mv = 'holdSeize';
    else if (M.flinchT > 0) { mv = M.flinch; prog = 1 - M.flinchT / 0.32; }
    else if (e._p19wind && !(e._strike > 0)) { if (!M.next) M.next = upNext(); mv = 'wind' + M.next; prog = clamp(M.mv === mv ? M.t / 0.45 : 0, 0, 1); }   // a co-op guest: the host says it is winding up
    else if (e.state === 'chase' && (e.s200 === 'wind' || (d.reach && e.cool != null && e.cool < 0.38 && Math.hypot(Engine.cam.x - e.x, Engine.cam.y - e.y) < d.reach + 0.35 && !(typeof STRIKE200 !== 'undefined' && STRIKE200.S.on)))) {
      if (!M.next) M.next = upNext();
      const next = M.next, Wd = typeof STRIKE200 !== 'undefined' ? STRIKE200.windOf(e) : 0.38;
      mv = 'wind' + next; prog = clamp(1 - (e.cool || 0) / Math.max(0.05, Wd), 0, 1);
    } else if ((e._spd || 0) > 0.25) { mv = e.state === 'chase' ? 'walk' : 'walkIdle'; M.ph = (M.ph || 0) + (e._spd || 0) * dt / 1.15; prog = M.ph % 1; }   // a stride cycle every 1.15 cells, as the painted walk
    else if (e.state === 'chase') mv = M.mv === 'alert' && M.t < 0.4 ? 'alert' : (M.mv === 'idle' || M.mv === 'walkIdle') ? 'alert' : 'ready';
    else mv = 'idle';
    if (mv !== M.mv) { M.mv = mv; M.t = 0; }
    const m = MOVES[mv];
    if (!m) return null;   // standing about and walking its rounds: the painted figure's own idle and walk
    if (prog == null) {
      const period = mv === 'idle' ? 3.2 : mv === 'ready' ? 1.6 : mv === 'stagger' ? 0.9 : mv === 'alert' ? 0.4 : mv === 'holdSeize' ? 0.8 : 1;
      prog = m.loop ? (M.t / period) % 1 : clamp(M.t / period, 0, 1);
      if (reduced() && (mv === 'idle' || mv === 'ready' || mv === 'stagger' || mv === 'holdSeize')) prog = 0;
    }
    const i = m.loop ? Math.floor(prog * m.n) % m.n : Math.round(prog * (m.n - 1));
    return { mv, i };
  }
  const LT = { title: 'The fallen Legionnaire', lead: 'You search the body. The plate is still warm, and the bell is silent.', empty: 'He carries nothing you can use.', take: 'Take', all: 'Take all', leave: 'Leave', label: 'A fallen Carillon Legionnaire (search)' };
  const LEG = { key: ID, sprite: 'legionnaire', id: ID, on: true, pre: '', MOVES, REST, poseFn, choose, DIE, LT };
  FIGS.push(LEG);
  function register(F) {
    F = Object.assign({ DIE, on: true, pre: F.key + ':' }, F);
    FIGS.push(F); return F;
  }

  // ---------------------------------------------------------------- hooks
  function wire() {
    const _ac = animCreature;
    animCreature = function (e, dt) {
      const face0 = e && e.facing, ax = e && e._ax, ay = e && e._ay;
      const r = _ac.apply(this, arguments);
      try {
        const F = figOf(e);
        if (F && onF(F) && e.kind === 'enemy') {
          if (e.ring && Number.isFinite(face0)) e.facing = face0;   // (Phase 229) the Wearer at the ring looks at her whichever way it drifts (js/coda.js says where)
          // a foe shoved back by a blow keeps its face to the blow: the game turns a sprite to the way it moves, so every
          // knock-back showed its back for a moment, and a stagger showed it the whole time (the game does not turn a stunned foe)
          if (Number.isFinite(face0) && ax != null && (e.state === 'chase' || e.stun > 0)) {
            const mx = e.x - ax, my = e.y - ay, tx = Math.cos(face0), ty = Math.sin(face0);
            if (mx * tx + my * ty < 0) e.facing = face0;
          }
          allowance();
          e._m203 = F.choose(e, dt || 0);
          // the frames carry the motion: the procedural bounce and squash step back
          e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1;
        } else if (e && (e._m203 || e._m)) { e._m203 = null; e._m = null; }
      } catch (err) { warnOnce('choose', err); e._m203 = null; }
      return r;
    };
    const _dir = animDirectionalSprite;
    animDirectionalSprite = function (e) {
      try {
        // (Phase 225) someone who is no foe, held in the last frame of one of the figure's moves (F.still: the Aegis, on its knee by the risers)
        if (e && e.kind === 'npc') for (const F of FIGS) if (F.still && e.sprite === F.sprite && onF(F)) {
          const mv = F.still(e); if (!mv || !F.MOVES[mv]) break;
          allowance(); const s = getFrame(F, mv, F.MOVES[mv].n - 1, octantOf(e, Engine.cam), true); if (s) return { sprite: sized(e, s), flip: false };
        }
        const F = e && (e._m203 || e.m203die) ? figOf(e) : null;
        if (F && e.m203die && onF(F)) {
          allowance(); if (e.m203T0 == null) e.m203T0 = ANIM.T;
          const o = octantOf(e, Engine.cam), pre = e.m203pre, el = ANIM.T - e.m203T0;
          // (Phase 214) a figure may stand a moment before it falls (the Proctor stopped by his own name): that move first
          if (pre && el < pre.dur && F.MOVES[pre.mv]) { const n = F.MOVES[pre.mv].n, s = getFrame(F, pre.mv, Math.min(n - 1, Math.floor(el / pre.dur * n)), o, true); if (s) return { sprite: sized(e, s), flip: false }; }
          const k = Number.isFinite(e.m203u) && F.sits ? 0.7 * clamp(e.m203u, 0, 1) : clamp((el - (pre ? pre.dur : 0)) / (F.DIE || DIE), 0, 1);   // (Phase 229) m203u: somebody else says how far through its move it is (js/pair229.js, the Aegis at the ring)
          if (k >= 1 && e.corpse && e.loot && e.use !== 'm203corpse') { e.use = 'm203corpse'; e.nopick = false; e.label = F.LT.label; }
          // the death plays over eight tenths of the time, then the body topples (two tipped frames) and lies
          // (painted whatever the allowance: a death is a few pictures, once, and what shows must not hang on the paint queue)
          // (Phase 214) a figure may say its own shares: [the death's frames end, the toppling starts] (the Proctor drops
          // quickly and settles; the Legionnaire's are [0.8, 0.8], as before)
          // (Phase 222) a figure that sits (F.sits: the Steam Golem) does not topple: it stays as its death leaves it
          const K = F.gone ? 1 : F.sits ? 0.7 : F.dieAt ? F.dieAt[0] : 0.8, K2 = F.dieAt ? F.dieAt[1] : K, as = e.m203as && F.MOVES[e.m203as] ? e.m203as : 'death', s = F.sits ? getFrame(F, as, Math.round(Math.min(1, k / K) * (F.MOVES[as].n - 1)), o, true) : k >= 1 ? getFrame(F, 'lying', 0, 0, true)
            : k < K ? getFrame(F, 'death', Math.round(k / K * (F.MOVES.death.n - 1)), o, true)
            : k < K2 ? getFrame(F, 'death', F.MOVES.death.n - 1, o, true)
            : (getFrame(F, 'tip', 1 + Math.min(TIPS - 1, Math.floor((k - K2) / (1 - K2) * TIPS)), o, true) || getFrame(F, 'death', F.MOVES.death.n - 1, o, true));
          if (s) return { sprite: sized(e, s), flip: false };
        } else if (F && e._m203 && onF(F) && e.kind === 'enemy') {
          const o8 = octantOf(e, Engine.cam); let s = frameOrNear(F, e._m203.mv, e._m203.i, o8);
          // the blow is painted ahead while he winds up (what this tick's allowance leaves), so it plays whole
          // (Phase 214) a figure may name every blow that can follow the wind-up (F.follows): the first frame of each is
          // painted first, then the rest of the first-named
          if (/^wind/.test(e._m203.mv) && budget > 0) {
            const list = (F.follows && F.follows(e._m203.mv)) || ['strike' + e._m203.mv.slice(4)];
            for (const sm of list) if (budget > 0 && F.MOVES[sm] && !frames.has(frameKey(F, sm, 0, o8))) getFrame(F, sm, 0, o8);
            const sm = list[0], n = F.MOVES[sm] ? F.MOVES[sm].n : 0; for (let j = 0; j < n && budget > 0; j++) if (!frames.has(frameKey(F, sm, j, o8))) getFrame(F, sm, j, o8);
          }
          // (Phase 214) a figure with no picture of its own to fall back on keeps its last frame until the new one is painted
          // (Phase 217) and the first time he is seen he is painted there and then, whatever the allowance: the game's old
          // picture of him is never shown, not even for a frame
          if (!s && F.keepLast) s = e._pk203 || getFrame(F, e._m203.mv, e._m203.i, o8, true);
          if (s) { e._pk = s; if (F.keepLast) e._pk203 = s; return { sprite: sized(e, s), flip: false }; }
        }
      } catch (err) { warnOnce('sprite', err); }
      // (Phase 217, the review) standing about and walking its rounds, the Legionnaire is the moving painting of
      // js/paintfolk76.js. That too is one of its moves: for a figure here it is drawn whatever GFX.paintfolk
      // (since Phase 218 the tests' switch alone) and "Pixel folk" say, so the old still picture never comes back.
      let F1 = null; try { F1 = e && e.kind === 'enemy' && !e.deathArt ? figOf(e) : null; if (F1 && !onF(F1)) F1 = null; } catch (err) { F1 = null; }
      if (!F1 || (GFX.paintfolk !== false && GFX.pixelfolk === false)) return _dir.apply(this, arguments);
      const pf = GFX.paintfolk, px = GFX.pixelfolk; GFX.paintfolk = true; GFX.pixelfolk = false;
      try { return _dir.apply(this, arguments); } finally { GFX.paintfolk = pf; GFX.pixelfolk = px; }
    };
    const _sd = animSpawnDeath;
    animSpawnDeath = function (src) {
      const g = _sd.apply(this, arguments);
      try { const F = g && src && src.kind === 'enemy' ? figOf(src) : null; if (F && onF(F)) { g.m203die = true; g.m203fig = F.key; g.facing = src.facing; if (F.gone) g.dieDur = F.DIE; else g.dieStyle = 'fall'; g.m203T0 = typeof ANIM !== 'undefined' ? ANIM.T : 0; if (src.m203loot) g.loot = src.m203loot; if (F.onDeath) F.onDeath(g, src); } } catch (err) { warnOnce('death', err); }
      return g;
    };
    // the corpse keeps lying (js/anim.js animDying stops at its last stage)
    const _ad = animDying;
    animDying = function (e, dt) { const r = _ad.apply(this, arguments); if (e && e.m203die) { allowance(); e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1; e.animAlpha = 1; } return r; };
  }

  // ---------------------------------------------------------------- the corpse keeps what he carried
  // The game drops a Legionnaire's loot on the ground as he dies (js/game.js dropLoot: one roll, one item). With the
  // full moves the same roll is made in the same way (the game's own random numbers, in the same order), but the item
  // stays with the body: it lies where he falls, and a search opens a window of what he carries. A save is taken with
  // the item lying out on the ground, as before, so a game loaded later finds it beside where the body was.
  // (Phase 214: every figure with full moves; the window is the same, its words the figure's own.)
  const coop = () => { try { if (typeof PARTNER19 !== 'undefined' && PARTNER19.active && PARTNER19.active()) return true; if (typeof SYNC19 !== 'undefined' && SYNC19._internal && (SYNC19._internal.H.gs || SYNC19._internal.C.on)) return true; } catch (e) { /* none */ } return false; };
  // what a body still holds is let go (it lies on the ground, as the game would have dropped it) when its map is left
  const letGo = () => { try { for (const o of G.ents || []) if (o && o.m203held) { o.hidden = !!o.dead; o.m203held = false; } } catch (e) { /* none */ } };
  const heldOf = (c) => (c && c.loot ? c.loot.filter((it) => it && !it.dead) : []);
  function openCorpse(c) {
    if (G.state !== 'play' && G.openPanel !== 'm203corpse') return;
    if (G.dead) return;
    const T = (byKey(c && c.m203fig) || LEG).LT;
    G.state = 'panel'; G.touch && (G.touch.fx = G.touch.fy = 0);
    const items = G.ents.includes(c) ? heldOf(c) : [];
    openModal('<h2 id="m203-h"></h2><p class="muted" id="m203-lead"></p><ul id="m203-list" class="m203-loot"></ul><div class="btns" id="m203-btns"></div>', 'm203corpse');
    const $$ = (id) => document.getElementById(id);
    $$('m203-h').textContent = T.title; $$('m203-lead').textContent = items.length ? T.lead : T.empty;
    const take = (it) => { if (!G.ents.includes(it) || it.dead) return; it.hidden = false; it.m203held = false; pickUp(it); };
    for (const it of items) {
      const li = document.createElement('li'), name = document.createElement('span'), b = document.createElement('button');
      name.textContent = (ITEMS[it.item] && ITEMS[it.item].name) || it.item; b.className = 'dfbtn small'; b.textContent = T.take;
      b.onclick = () => { take(it); if (G.openPanel === 'm203corpse') openCorpse(c); };
      li.appendChild(name); li.appendChild(document.createTextNode(' ')); li.appendChild(b); $$('m203-list').appendChild(li);
    }
    const btn = (t, f, id) => { const b = document.createElement('button'); b.className = 'dfbtn'; b.id = id; b.textContent = t; b.onclick = f; $$('m203-btns').appendChild(b); };
    if (items.length > 1) btn(T.all, () => { for (const it of heldOf(c)) take(it); if (G.openPanel === 'm203corpse') openCorpse(c); }, 'm203-all');
    btn(T.leave, () => { closeModal(); G.state = 'play'; G.keys = {}; }, 'm203-leave');
  }
  function wireLoot() {
    if (typeof dropLoot !== 'function') return;
    const _dl = dropLoot;
    dropLoot = function (e) {
      // (in co-op the loot falls as before: the guest's copy of the body carries nothing to search)
      const F = e && e.kind === 'enemy' ? figOf(e) : null;
      if (!(F && onF(F) && !F.gone && typeof msg === 'function') || coop()) return _dl.apply(this, arguments);
      const n0 = G.ents.length, _msg = msg; let r;
      msg = function (t) { if (typeof t === 'string' && /^Something falls from/.test(t)) return; return _msg.apply(this, arguments); };
      try { r = _dl.apply(this, arguments); } finally { msg = _msg; }
      const held = G.ents.slice(n0).filter((o) => o && o.kind === 'item');
      for (const it of held) { it.hidden = true; it.m203held = true; }
      e.m203loot = held;
      return r;
    };
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { if (e && e.use === 'm203corpse') { try { openCorpse(e); } catch (err) { warnOnce('corpse', err); } return; } return _ud.apply(this, arguments); }; }
    if (typeof loadMap === 'function') { const _lm = loadMap; loadMap = function () { letGo(); return _lm.apply(this, arguments); }; }
    // a save sees the held items lying on the ground (the body itself is never saved: it passes with the visit)
    if (typeof snapshotGame === 'function') {
      const _sg = snapshotGame;
      snapshotGame = function () {
        const held = []; try { for (const id in G.maps) for (const o of G.maps[id].entities || []) if (o && o.m203held && !o.dead) { held.push(o); o.hidden = false; } } catch (err) { /* none */ }
        try { return _sg.apply(this, arguments); } finally { for (const o of held) o.hidden = true; }
      };
    }
  }
  try { if (typeof animCreature === 'function' && typeof animDirectionalSprite === 'function') { wire(); wireLoot(); } } catch (e) { warnOnce('wire', e); }
  // (Phase 214) the engine, for the figures that follow the Legionnaire (js/moves214.js): register a figure, then its
  // frames, its poses and the shared allowance through these
  const engine = { register, FIGS, onF, figOf, poseAt, cutWarp, getFrame, frameOrNear, frameKey, clearF, allowance, budget: () => budget, octantOf, sized, CAP, W, N3, ease, lerp, clamp, reduced, coop, TIPS };
  return { MOVES, READY, poseAt, poseFn, octantOf, getFrame: (m, i, o, f) => getFrame(LEG, m, i, o, f), frames, stats, choose, ORDER, DUR, LT, force: (v) => { MOVES203_FORCE.v = v || null; }, openCorpse, setOn, clear: () => MOVES203_clear(), bytes: () => bytes, folded: () => ({ n: folded.size, bytes: foldBytes, cap: FOLDS }), engine, LEG };
})();
if (typeof window !== 'undefined') window.MOVES203 = MOVES203;
