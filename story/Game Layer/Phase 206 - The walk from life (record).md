# Phase 206: the walk from life (record)

**Date:** 21 Dec 2026. **Branch:** `p206-walk`.

**The ask.** The owner, 21 Dec: "If we can update walking as well I think we should. Ill take wins across all avenues it leaves less for us to have to do." Then, the same day: "proceed with the next phase."

**What changed.** The people drawn from a skeleton used to walk by sine waves. That covers the moving paintings (`js/paintfolk76.js`), the pixel figures (`js/pixelfolk75.js`) and the Legionnaire's walking moves (`js/moves203.js`). They now walk as four recorded people walk.

## The source

Four takes from the Carnegie Mellon motion-capture library (mocap.cs.cmu.edu), all labelled "walk": 02_01, 07_01, 16_15 and 35_01. They give five whole gait cycles of about 1.15 s each. The library is free to use; its data may not be resold, "directly, even in converted form", and it asks for the credit "created with funding from NSF EIA-0196217" (now in CREDITS.md). The raw files are not in the repo; the table built from them is.

The Quaternius Universal Animation Library (CC0) was read the same way, as a check. Its `Walk_Loop` is a stylized walk: a long stride (thigh 0.83 forward) and a 0.20 lean. It was not used.

## How the walk was taken

The tools, in `tools/anim/`:
- `bvh.js` reads a BVH file and gives each joint's position per frame.
- `glbanim.js` does the same for a glTF animation (the Quaternius file).
- `walk206-extract.js` turns one take into the skeleton's own angles. Its comment lists them.
  - Thigh: from straight down, forward positive.
  - Knee: thigh angle minus shin angle.
  - Foot: pitch, toe down positive, 0 when flat while carrying the weight.
  - Upper arm, and elbow bend.
  - Hips' and shoulders' turn, left forward positive.
  - Sideways sway, in the skeleton's units (a leg is 63).
  - One cycle is averaged over every whole cycle, from the left thigh's furthest reach to the next (the heel lands a little after it). Left and right are folded into one symmetrical curve.
- `walk206-build.js` averages the takes and fits each curve with five Fourier terms. The fit error is at most 0.030 rad. It prints the table that `js/walk206.js` carries.

Two things went wrong on the first pass; the test caught both:
- **Three of the four CMU skeletons carry a knee offset of their own.** The straightest knee in a walk reads 0.17, 0, 0.30 and 0.25 rad for 02_01, 07_01, 16_15 and 35_01. The build now sets each take's straightest knee to 0.05 rad, as a person's at mid-stance.
- **The takes sat a few samples apart.** Each cycle starts at the thigh's furthest reach, a broad peak. Averaging takes that sat a few samples apart smeared the knee's second bend to almost nothing. Each take is now turned to match the first (the best match of thigh, knee and foot together, searched over ±10 samples): 07_01 moved 4 samples, 16_15 moved 2. The averaged cycle is then turned so the thigh's furthest reach is at phase 0 again.

## What the walk does now

Measured from `WALK206.pose`; `test/walk206.test.js` holds each.

| | The sine walk | The walk from life |
|---|---|---|
| Thigh | even swing, about 0.42 each way | 0.55 forward, 0.31 back |
| Heel strike | knee bent | knee nearly straight (0.22), toe up, 0.08 of a cycle after the thigh's furthest reach |
| Both feet down | the back foot carried the body until the front foot came down flat | from the heel strike until the back foot lifts, 0.2 of a cycle: the back knee bends (0.44 and on) and the back foot tips onto its toe |
| Knee | one bend a step | two: it gives as the weight comes on (to 0.41), straightens (0.16) as the body passes over, folds deep (1.10) for the swing |
| Foot | tips at most 0.32 | rolls off the toe and points down after the push-off (1.22) |
| Arms | ±0.30 | ±0.30 about a slightly backward mean (−0.40 to 0.20), against their own leg (correlation −0.95), lagging it a little as real arms do |
| Hips and shoulders turned | ±0.11, ±0.16 | ±0.16, ±0.13 (twice the recording) |

**Made larger than life [PROPOSED], so the walk reads at the figure's size:**
- The arms swing 1.5 times the recordings.
- The turn of hips and shoulders is doubled.

**Kept from the old walk:**
- **The beat.** The left thigh is furthest forward at a quarter of the cycle, so the Legionnaire's walking moves keep their timing.
- **Each figure's stride.** The recorded thigh swings 0.43 either side, the game's default stride (0.42), so a default figure walks at life size. A shorter-strided figure, such as Lyra (0.27), steps shorter; thigh, knee and foot scale with the stride, and the knee and foot only partly.
- **The lean, the head's glance and the coat's swing.**

## The switch

`GFX.walk206` is an art switch, like the other drawn-once pictures. It is on in every preset, Original and Low included: a walking picture is drawn once and kept, so it costs nothing per frame. There is no Options button.

`GFX.plain()`, the pixel-exact test switch, turns it off. Turning it off brings the old sine walk back exactly. When it changes, every kept walking picture is dropped so the other walk is drawn: the pixel folk's store, the paintings' store, the Legionnaire's moves' store, and the picture each painted figure last showed.

## Cost

Nothing per frame: a walking picture is posed and painted once, then kept. Posing one costs the curves and the landing (a short search for the back knee and foot). Measured in Node: about 17 µs a pose, in a picture that takes milliseconds to paint.

## Tests

- **New: `test/walk206.test.js`.** In Node:
  - the beat;
  - the thigh's reach;
  - the knee's two bends, measured;
  - the heel strike: knee nearly straight, toe up, just after the thigh's reach;
  - the knee straightening, and the swing bend;
  - the foot after the push-off;
  - left and right half a cycle apart;
  - arms against legs;
  - hips and shoulders turned;
  - the stride's scaling;
  - life size at the default stride;
  - no random numbers;
  - every walking picture, from all eight sides and for all four rigged figures: whole, inside its frame and on the ground;
  - for each figure, from the heel strike the front foot is on the ground, and some foot always carries the body;
  - the back knee bends as the weight goes forward;
  - the old walk back exactly with the switch off: every picture tried is the one drawn without the module.

  In the game:
  - the switch is on in every preset;
  - turning it redraws the kept pictures, in the pixel folk's, the paintings' and the Legionnaire's moves' stores;
  - `GFX.plain()` turns it off;
  - no page errors.

  40 checks (34 in Node, 6 in the game). Without the landing (below) five of them fail, the front foot 3 to 5 units up.
- **Taught: `test/paintfolk76.test.js`.** Its fingerprint of the four paintings guards the painter, not the pose, so it is now taken with the old walk (restored in a `finally`).
- Suites run are listed in the pull request.

## The review (two reviewers, 21 Dec)

One read the code and tests, one the extraction's maths and every stated number (it rebuilt the table from the four takes and recomputed each figure). What they found, and what was done:

1. **The heel never landed.** The skeleton stands on whichever foot point is lowest (`js/pixelfolk75.js`, `skeleton()`). With the recorded angles, the back foot's toe, pointed down for the push-off, was lower than the front heel, so from the heel strike the front foot hung 3 to 5 units in the air (about 5 for the men, 3 for Lyra) until the back foot lifted. Fixed in `land()`: from the heel strike until the back foot would lift of itself, the back knee bends just enough to bring the back foot level with the front heel. It eases in over the 0.06 of a cycle before the strike, so the body settles onto the front foot instead of dropping. It keeps the most bend it has needed so far, since a knee rolling off its toe does not straighten again. Where that held bend would lift the back toe, the back foot tips further onto it until it meets the ground. This is what a body does; real gait has the back knee at about 0.6 rad when the other heel lands, and the walk now reaches 0.44 there and 0.92 as the toe leaves. New checks hold it, and fail without it.
2. **A third store kept the old pictures.** The Legionnaire's moves (`js/moves203.js`) build their walking moves on the walk and keep their own pictures. The switch now drops them too, and the picture each painted figure last showed.
3. **Weak checks.** "The old walk back exactly" compared one number; it now compares whole pictures with ones drawn without the module. The browser check looked only at the pixel folk's store, which the game does not draw by default; it now checks the paintings' and the moves' stores. The bend counter counted flat stretches; it now counts bends with hysteresis.
4. **A hidden fault in the build.** Re-centring the cycle would read past the start of its samples had the thigh's reach fallen just before sample 0. Fixed.
5. **Wrong words.** The foot reaches 1.22, not 1.07. The turns are not "half the old walk's": the hips turn ±0.16 where the old walk had ±0.11, the shoulders ±0.13 where it had ±0.16. Only three of the four skeletons had a knee offset (0.17, 0.30, 0.25; 07_01 none). Phase 0 is the thigh's furthest reach; the heel lands 0.08 of a cycle later. The five cycles average about 1.15 s. The CMU terms forbid resale "even in converted form"; shipping the derived table in the game is use, not resale. All corrected here, in `js/walk206.js` and in the tools.

## Skills used

`octave-phase-cycle` (the loop), `mattpocock-skills:tdd` (the test first held the gait's facts and went red on the first build), `mattpocock-skills:diagnosing-bugs` (the knee offset and the takes out of step, traced from the red checks), `agentic-council:artisan-motion-design` (keeping the motion larger than life where the figure's size needs it).

## Lore

Nothing of the books changes. How people walk is not in the books. The invented part is the exaggeration of arms and turns [PROPOSED].

## Next

The same tools can give the game a run (`Jog_Fwd_Loop` and `Sprint_Loop`, or CMU runs), sitting down and getting up, picking things up, hurt and death, and swimming. These are listed in `Sounds and animations we could use (21 Dec 2026).md`.
