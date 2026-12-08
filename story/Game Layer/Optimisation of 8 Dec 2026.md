# The optimisation of 8 December 2026 (record)

The owner, 8 Dec: "run an optimization across the entire game then push commit and merge", and "for whatever is next use all skills available". The skills used:
- the performance audit: a measured baseline, then the costs ranked by size;
- diagnosis: a repeatable measurement first, ranked guesses each with a prediction, one change at a time, the measurement again.

## 1. The measurement, and a fault in it

`tools/dev/speed.js` (29 Nov) plays the game's own loop in a real browser, the processor slowed four times, and profiles where the time goes. Six places peopled since then were added to its scenes: Port Cantabile's harbour, the Talking Halls, Whisper-Grove, Wethercombe, Redoubt Zero, and the Boar in the evening.

**The fault.** A scene with no position of its own called `loadMap(id, {})`, which left the camera at no number at all (NaN). The first baseline therefore showed the far-country painter (`horizon20` farGround) at a third of Wethercombe's time, because it was painting the whole screen as haze. Rewriting it changed nothing (1,758 ms before, 1,818 ms after), which is how the fault was found. The tool now stands at the map's own spawn point. The rewrite was undone, and every figure below comes from the corrected tool, settled 15 seconds after arriving.

## 2. What was found, by size

| What | Where | Before | Why |
|---|---|---|---|
| **The body under the crosshair** (`bodyTarget`, js/game.js) | Wethercombe, classic | the largest single cost of the world's step (115 ms of 1,360 ms of step) | With no body in reach, the best distance never improves, so every one of the 2,264 things in Wethercombe was asked "is this a reachable body?" on every look. 1,900 of them are tufts of grass. |
| **Timing the sprite chooser** (js/sprites21.js) | Wethercombe, 3D | about as much as the sprite batch itself | Two clock reads for every visible sprite of every frame, only to report how long the chooser took. |
| **Enlarging the painted people** (js/paintfolk76.js) | arriving anywhere, 3D | a fifth to a quarter of the first seconds in Whisper-Grove and Wethercombe | Every kind of person in a place is rigged on arrival, and each rig enlarges its painting with a sixteen-tap sum for every pixel. |

**Looked at and left alone:**
- **The collision check.** It is 1 to 5% of the step. Several modules make an entity solid again later (revivals, a felled tree, the telegraphs), so a cached list of solid things could miss one.
- **The depth read-back of the 3D view.** It is 2 to 3%. The HUD's markers, the callings' sight and the photo mode read it every frame, and halving it would make them a frame staler.
- **The moving paintings' cache.** It is not thrashing: 156 different pictures in Oakhaven, against room for 420.

## 3. What was changed

Each change gives the same answers as before, and each is held by `test/opt8dec.test.js`.

1. **A look for a body asks only about bodies.** Same result; in Wethercombe, ten looks ask one question each (about the body being dragged) instead of 2,264.
2. **The sprite chooser is timed on one frame in eight**, and the last measured figure stands for the frames between.
3. **The enlargement is two passes,** four taps across each source row once and then four down. That is eight multiplies a pixel where there were thirty-two. Same weights, and the same pixels: compared on all 392 painted people, 17.3 million pixels, none different. It is 1.5 times as fast (60 people: 327 ms to 219 ms).

## 4. Before and after

| | Before | After |
|---|---|---|
| Wethercombe, classic: the world's step | 20.4 ms a frame | 15.5 ms a frame |
| Wethercombe: time in `bodyReachable`, 5 s profiled | 115 ms | 0 |
| Wethercombe, 3D: time in the chooser's clock, 5 s profiled | 10 ms (self) | 0 |
| Enlarging 60 painted people | 327 ms | 219 ms |

Frame rates on this machine (two cores, no graphics card) swing by more than these changes, so only the profiler's own figures are given.

## 5. Tests

- `test/opt8dec.test.js` (new): 5 of 5.
- sprites21: 9 of 9. paintfolk76: 40 of 40. lived160: 25 of 25.
- The full run is in the merge's report.

## 6. Next, by what it would give

- The 3D view's depth read-back every other frame, if the HUD's markers can take a frame more of lag.
- Wethercombe's 1,900 tufts of grass kept out of the entity list (drawn by the flora module itself), which would shorten every loop over the place's things.
- The arrival hitch in the 3D view (1.2 to 1.4 s at the 95th percentile in the first seconds) is no longer the enlargement. What remains needs a real graphics card to measure.
