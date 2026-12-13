# Phase 190: the Deep Woods in the classic view (record)

12 December 2026. Two items: the Kestrel's crash shown in 3D in the classic (raycast) view (the owner ruled yes on 12 Dec), and far14, red since #80. Branch `p190-deepwoods`.

Skills used:
- **octave-phase-cycle**: one module plus an engine change, built solo; every browser job through `/home/claude/one-browser.sh`, the worktree on its own port (4190), a clean main on 4191 for the "before" measurements; pictures in the Cinematic preset, looked at, side by side with the 3D view.
- **diagnosing-bugs** (item 2): a red-capable loop first (far14's two checks replayed alone on a fresh page, with the differing pixels, depths and the eye's height located), hypotheses, then the regression test seen red before the fix. No instrumentation was left in the code.

No lore is involved (no place, person, text or date is new), so there is no Vol VIII entry and no French: the phase adds no line of text and no Options row.

## Item 2: far14

**What was found.** Both red checks had one cause, and it was not the far look.

- `js/crash178.js` lays the torn earth from its wrapper of `loadMap`, after `loadMap` has already run `settleFeet()`. So on the first visit to the Deep Woods the player's feet and eye were set on the ground as it was before the earth was laid; from the second visit on, on the torn ground. far14's camera (27.5, 30.5) stands on the torn ground (0.008 lower), so its first frame put the eye 0.880 over a ground that is now at -0.008 (0.872 would be right).
- "At 1x the far look is invisible" compared a frame with the far look on (the first visit) against one with it off (the second). Replayed alone: frame 1 differed from frames 2, 3 and 4 in 28,770 pixels and 21,220 depths, whatever the far look was; frames 2 to 4 were identical. With the first visit made beforehand, all four were identical. The far look plays no part at 1x (the engine's far mode starts above 1.4x).
- "3 of 1200 columns of wall depth differ between 1x and 4x": the same thing the other way round. The check turns every art switch off by assignment (crash178 among them), so the earth laid by an earlier step was taken up after `settleFeet()`: the 1x frame stood at 0.872, the 4x frame (the earth already gone) at 0.880, and three columns of a wall top 19.5 units away moved by a row. Located: deepwoods, turn 0, columns 280 to 288, 1x depth 19.51 against 4x sky.

**Hypotheses, ranked, and what decided them:** (1) the order of laying and seating (predicts: the first visit differs and the far look does not matter; confirmed by the replay above); (2) stale `maxTop` from `scanRelief` before the lay (ruled out: 4.98 before and after); (3) the far look's distance-average on relief (ruled out: far mode is off at 1x and 1.4x); (4) the ray walk's 160-step cap at 1x against the map-sized cap at 4x (ruled out: the map is 56 x 56).

**The fix (the renderer's inputs, not the test).** `CRASH178.sync` now notes when the laid state changes and then `seat`s the map: the engine's relief scan is redone (`Engine.scanRelief`) and, if it is the map in play, `settleFeet()` runs on the new ground. The Options switch path goes through the same `sync`. Nothing in far14 was changed: no check there guards a lower level that is going away, so the owner's ruling of 12 Dec did not need citing in it.

**The far look on relief at the highest settings.** Cinematic draws with the far look (view distance 2.5). The new fine relief (below) takes part in it like all other ground: past 0.3 base fog lengths its pictures blend to their own average colour (each cell's average is baked once, the engine's `avgOf` rule), so the far ground does not shimmer; far14's shimmer check in the Deep Woods passes.

**Regression test first, seen red:** `test/deepwoods190.test.js`, "the first visit" (red: "the eye is 0.88 over the torn ground (0.8800 vs 0.8716)") and "the switch" (red: "offLive: eye 0.8716 over ground 0.0000"). Both green after the fix. **far14: 14 passed, 0 failed.**

## Item 1: the crash in the classic view

**How the classic view had drawn it.** The Deep Woods map holds the crash as half the change of height at each cell corner (the ground the player walks) and the 3D view draws the rest as one static mesh (`js/crash178m.js`, 176,739 vertices: the furrow, banks, heaps, sods, clods, roots, ruts and prints, the hollow and the heap at her far end; the Veil-house's slate roof torn open, the ridge, rafters, gables, the V in the north wall). The classic view showed only the coarse heights and the flat pictures.

**What other 3D-only pieces did.** Hearths (Phase 154) and lived160's furniture keep a flat picture in the classic view; the megaliths are pictures; the Organum's pipes are cast analytically by a post hook against the frame's depth. None of these fits a torn surface. The classic renderer's own machinery for solid ground is the relief walk (each column walks its ray front to back, drawing ground as straight pieces in exact perspective, rises as faces, block tops as caps, writing the depth everything else tests against). Phase 190 feeds the crash into that walk.

**The engine (`js/engine.js`): a fine relief.** A map may carry `map.fine`: for some cells, a height grid of 8 x 8 steps and a 64 x 64 picture with a normal per texel. The relief walk crosses such a cell by walking its grid and drawing each step as a straight piece (`fmarch`, `fsurf`): every eighth of a cell nearer than 2.2 x sqrt(scale) units, then every quarter, half, and the whole cell past 8.8 x sqrt(scale). A block's top may be fine (the roof): its walls then rise to the fine top at the ray's entry, its own stone to its own top and above that the roof's underside (gable ends in stone to the roof's line), and a closed door under a fine top gets the same. Where two fine cells meet the ray carries its height across, so no seam can open. The faces are lit as the 3D view lights them (`js/light21.js`'s sun arc by the hour and the moon by night, weakened by cloud), divided by flat ground's own share, so flat ground keeps the classic view's light. Without `map.fine` no line of the walk changes (the test compares every Deep Woods frame with the earth off, and Oakhaven and the Clearing with it on, against the engine before this phase, at 1x and 2x: identical).

**The bake (`js/deepwoods190.js`).** Once per laid plan, on the first classic frame (an Engine sky hook, which runs before the walk and never for a 3D frame), crash178m's mesh is seen from above: for each cell it touches, the highest triangle at each grid vertex and at each texel, with the 3D view's own albedo, material grain (its fragment shader's noise, ported) and side shade, the earth's dithered edge over the cell's own floor picture. Open ground takes what lies on the ground; the House's cells (x 21 to 34, y 3 to 12) take the roof; the cells crash178 took down under the tear and in the broken wall take only what lies on their floor, so from the breach you look into the hole as in 3D. A vertex on a cell's edge is read just inside its cell, and two cells of open ground meet at the higher of their two edges. 374 cells, about 1.6 million texels, 10 MB. A pure function of the plan and the map: no random number, no clock, nothing saved. With the earth off (`GFX.crash178`, Options "The torn earth"; Original turns it off) the fine relief is gone.

**R3D's depth port (`js/r3d21.js`).** Under the 3D view, picking and the screen test follow the CPU frame's depth through a port of the relief walk (`reliefDepth`). The port now walks the fine relief exactly as the engine does (and bakes it on demand), so picking stays the same in both views and matches what is drawn.

**Pictures (Cinematic, classic left, 3D right), looked at:**

| | |
|---|---|
| ![](../../screenshots/p190/p190-furrow-classic-vs-3d.jpg) | ![](../../screenshots/p190/p190-furrow-low-classic-vs-3d.jpg) |
| wide along the furrow from the first touch | low, in the furrow |
| ![](../../screenshots/p190/p190-wreck-classic-vs-3d.jpg) | ![](../../screenshots/p190/p190-roof-classic-vs-3d.jpg) |
| at the wreck | the torn roof from the south |
| ![](../../screenshots/p190/p190-breach-classic-vs-3d.jpg) | ![](../../screenshots/p190/p190-in-breach-classic-vs-3d.jpg) |
| the Veil-house breach from the north | standing in the breach |

`screenshots/p190/p190-walk-scar-before-after.gif`: a walk along the scar in the classic view, before this phase above, after below.

What the pictures show: the furrow, its banks, the heaps, the hollow and the heap at her far end are solid in the classic view, at the 3D view's colours and grain, lit by the sun's side; the slate roof with its tear, the rafters seen through it, the fascia and the roof over the door, from the south, as in 3D. What a height seen from above cannot hold: the turned sods and clods are their colour and a slight rise, not slabs with sides; the eaves seen from under them are a dark band on the wall up to the roof's line rather than an overhang; standing in the breach, the tear's edges over the tall stepped cells read as steep slopes where the 3D view shows the roof's cut edge over the rooms' tops.

**The cost, measured on the slowed machine** (`tools/dev/speed.js`, 4x CPU slowdown, Cinematic, the classic view; this machine has 2 cores and no GPU; the same tool on a clean main for the "before"; the per-function figures of the profiler, because frame rates swing more than the change):

| scene | engine.js per frame, main | with Phase 190 | added |
|---|---|---|---|
| Deep Woods (speed.js's own scene, 27.5, 30.5 facing north) | 51.8 ms | 67.1 ms | 15.3 ms |
| along the furrow | 49.7 ms | 71.2 ms | 21.5 ms |
| at the wreck | 46.6 ms | 68.6 ms | 22.0 ms |
| the roof from the south | 33.5 ms | 45.9 ms | 12.4 ms |

Without slowdown the test measures +3.1 to +5.4 ms a Cinematic frame (two runs) (640 x 300) over the same frame with the fine relief set aside (budget in the test: 6 ms). The bake takes 0.44 to 0.52 s without slowdown (about 2 s at 4x), once, on the first classic frame after arriving (under the arrival fade). The 3D view never bakes to draw; it bakes the first time the game asks it for a depth in the Deep Woods (picking, through the port above), which is the same half-second once. A first pass cost twice this: the per-cell pictures defeated the engine's one-entry cache of average colours (15 ms a frame at 4x in `avgOf`), now baked; and the distances of the finer steps were cut to where a step still covers about three rows.

## Tests

New: `test/deepwoods190.test.js` (10 checks): no random numbers, no clock, nothing saved; loaded once in order; the first visit's eye and feet on the torn ground and the first frame equal to every later one; the switch on and off, live and before entering; present (open ground cells, the House's cells and its door, over a million texels, the frame along the furrow places 15%+ of its ground pixels where the coarse heights did not, the roof drawn above the horizon from the south); aligned with the 3D mesh (grid heights equal the mesh's upper envelope computed triangle by triangle, and 93%+ of classic ground pixels on fine cells lie on that envelope within 5 cm + 1%); deterministic (laid again, baked again: the same to the bit; no random number drawn); as before (the engine before this phase, at 1x and 2x: every walk pixel's depth and colour identical with the earth off in the Deep Woods, and with it on elsewhere); the cost within budget.

Run one at a time, each holding the machine's browser lock (`/home/claude/one-browser.sh`), on the branch as committed:

| suite | result |
|---|---|
| `deepwoods190` | 10 passed, 0 failed |
| `far14` | 14 passed, 0 failed (red since #80) |
| `crash178` | 46 passed |
| `rooms178` | 66 passed |
| `r3d21` | 24 passed (picking 640 of 640 identical; relief depth 28,168 samples, 0 mismatched) |
| `relief`, `terrain` | green |
| `horizon20` | 9 passed |
| `light21` | 21 passed |
| `gpu18` | 20 passed |
| `order158` | 12 passed |
| `story-i18n` | 17 passed |
| `mast123` | 66 of 67 on the first run (a hound count at the rim's mast in Oakhaven, after the Greening); 67 of 67 run again on the branch, and 67 of 67 on a clean main: a flake, nothing of this phase's reaches it |
| `presets` | 7 passed |
| `sharp107` | 6 passed |

`node tools/pwa/precache.js` was run after the `?v=` bumps (engine.js 43, r3d21.js 16, crash178.js 3, deepwoods190.js 6); `js/mast123.js` is still the last script.

## What is open

- The cost at 4x (12 to 22 ms of engine time a frame where the crash is in view). If the owner wants it lower, the next step is to bake the light into the pictures once per in-game quarter-hour instead of lighting each pixel (about a quarter of `fsurf`).
- In the breach, the tear's edges over the tall stepped cells are steep slopes, not the roof's cut edge; a height field cannot hold the space under the roof. The 3D view is the reference there.
- The sods and clods are flat in the classic view.
- The wrapper pair `one-browser.sh tools/dev/browser.sh` deadlocked on this machine at the start of the day (the coordinator has since made `one-browser.sh` drop a leading `browser.sh`).
