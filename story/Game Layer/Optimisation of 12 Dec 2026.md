# The optimisation of 12 December 2026 (record)

The owner, 8 Dec: "run an optimization once again then commit push and merge". This is the second pass. The first (9 Dec, PR #84) left four proposals for files that were then not to be edited (two builders were at work on them); those files are free now. He plays on a Moto G Power and a laptop. The skills used:
- **octave-optimisation-pass** (the procedure);
- **tuner-performance-audit** (a measured baseline, the costs ranked);
- **diagnosing-bugs**, its performance branch (measure first, a guess with a prediction for each cost, one change at a time, re-measure);
- **tdd** (the new suite red on the old code, then green).

**The machine was loaded the whole time.** It has two cores, and a second builder was running suites on it at the same time. The load stood between 5 and 8, and once the kernel killed a process for lack of memory. Every browser job here ran alone (one at a time). So every figure below is the profiler's own processor time, not a frame rate:
- self time per function, over 5 s profiled after 15 s of settling, or over the first 4 s of an arrival;
- the processor slowed four times to stand for the phone;
- classic view, Medium preset;
- medians of three rounds, before (main, e0da3daf) and after, interleaved: before, after, before, after, before, after.

## 1. The measurement

`tools/dev/speed.js` as it was left on 9 Dec. Steady scenes: `oakhaven` (noon), `combe` (Wethercombe, 2,269 things), `orgchapel` (the Chapel at the midday office, 124 seated), `valband` (the Valley in the rain band). Arrival: `ARRIVE=1 … yard` (the Lantern Yard, Port Cantabile, profiled from the moment of arrival). Before ran from a worktree of main on a second port, after from this branch.

**One fault in reading, not in the tool.** In the first after-round, dress182's `apply` still showed 9 ms in Oakhaven, and its step wrapper 8 ms in the Chapel. A probe counted why the new pass walks: 599 of 601 steps in Oakhaven and 739 of 740 in the Chapel were quiet, and only the 1-in-15 safety net walked. As on 9 Dec, a one-off stall lands on whatever function is running. In the medians of three, dress182 is below the cut-off in both places.

## 2. What was found, by size

| What | Where | Before (median of 3) | Why |
|---|---|---|---|
| paintfolk76 rigging every look within the fog in one frame | arriving at the Lantern Yard | worst frame 4,267 ms; loadMap 2,064 ms; paintfolk76 3,232 ms of 7,395 ms busy (rigging 2,342 ms) | `warm()` at loadMap rigged every look present. Then the first frame's `ready()` rigged every look within the fog, behind the camera too, though a figure out of view (or far and over the frame's allowance) is drawn as its still painting all the same. |
| dress182 `apply`, every step | Wethercombe; Oakhaven | 45.6 ms of the step; 17.7 ms | It walked every entity every step to find the few never looked at. A probe: 958 of 958 steps in Wethercombe, and 983 of 985 in Oakhaven, change nothing in the list. |
| organum179 `tickOffice` with lived160 `seatedSprite` | the Chapel | 43.9 ms of the step | Every seated worshipper, every tick, asked LIVED160 twice for a seated picture's name (248 asks a tick). Each ask built a string, plus an unused path array per worshipper. |
| valley180 `meetDrops` | the rain band | 13.9 ms | It walked all 2,696 drops every step for the few within 0.42 of the walker. |

## 3. Looked at and left alone

- **An extra's start** (3.5–5 s on the slowed machine). `EXTRAS17.start` makes a fresh session the way Begin does: `startGame()` calls `buildAllMaps()`. 91 modules wrap that function to add their maps to Book One's world, and 98 modules read `G.maps[...]`. To build only the extra's maps, every one of those 91 wrappers would have to be audited for what it does besides returning maps (flags, registries, sprites, the people's tables). Then everything that reads a Book One map during an extra would have to be shown never to run, or to run the same without it. That cannot be done safely in this pass. The plan is in section 7.
- **The rest of the arrival at the Yard.** The models that remain in the first frame belong to the figures that frame paints: the near and in-view ones with no picture yet, and two more. The owner's rule is that the first picture must be the same, so they must be rigged by then. Pre-rigging them before arrival is in section 7.
- **`solidAt`**, as on 8 and 9 Dec: seating, doors, revivals and the lived-in rooms turn `solid`, `hidden` and `dead` on and off during a step.
- **Dressing a person where they are made** (the 9 Dec proposal), as distinct from at the end of the step. The look chosen for someone in a map's own list depends on their index in the list at the moment they are dressed (`keyOf`). Dressing them inside the module that makes them, before that module and the others have finished the step, would change the index for some of them, and so their clothes. The pass now dresses them at the same moment as before (the end of the step in which they appear), looking only where the list changed. That keeps the index, and so the answer, the same.

## 4. What was changed

**dress182's pass after each step (js/dress182.js).** First, every module that makes people (`kind: 'npc'`, 35 files) was checked. Each adds them with `Map.add` or `entities.push` (at the end of the list), or with a splice at `baseCount` that also changes `baseCount` (edge114, tip113). partner19's figures are drawn, not listed.

The pass (`stepPass`) now remembers the place, its list, the list's length, its last entity and its `baseCount`:
- a step that changed none of these looks at nothing;
- a step that only added at the end looks at the new ones, at the indices the old walk gave them;
- anything else (a list replaced, a different place, something put in the middle, the list shorter) walks the whole list exactly as before (`apply`, unchanged);
- a whole walk every 15th step is kept as the safety net.

The one way past the new pass is for someone to be put in the middle of the list in the same step as someone else is taken out before its end. No module that makes people does that. The test does it on purpose: the person is dressed within 14 steps, about a quarter of a second at 60 steps a second. In that case alone a person of a map's own list could be given different clothes, because their index may have moved before the safety net reaches them. Turning the switch off resets the remembered list, so turning it on walks once.

**The Chapel's office (js/organum179.js `tickOffice`).**
- A seated picture's name is remembered: per name, while its picture is there, and per worshipper once both of their seated pictures are painted. A seated picture is never taken away: only partner19 deletes pictures, and only its own `p19fig_` ones.
- At the seat (k = 1), the place is worked out once, by the same sums, and kept with the seat it was worked out for.
- The unused path array is gone.
- The dress182 mark is kept when it already says the same.
- Every field is still set every tick, so whatever another module does to a worshipper, the next tick puts it back as before. The service still sets the dressed look each tick (Phase 187, `test/fixes187` 41/41).

**The Valley's drops (js/valley180.js `meetDrops`).** The drop lattice is put into whole cells (across, along and up) once, for the array it was made from. A drop met is within 0.42 of the walker across and along, and from the feet to 1.05 above them, so it lies in the walker's cell or the next one each way. One cell more each way is asked, so no rounding can leave a drop out. Every drop asked meets the old test unchanged, in ascending index order (the order the old walk met them), so the same drops burst in the same order.

A first version used a Map of cells and sorted an array every step. It cost more than the old walk (16.6 ms against 14.9 in one round): the old walk over 2,696 drops was only about 5 µs a step unslowed. It was replaced by a flat grid with no allocation, and an insertion into order.

**Arriving at Port Cantabile (js/paintfolk76.js).** A new `riggable(id)` answers what `ready(id)` answers (a rig can be laid on this painting) without building the model. It does so only for a painting never rigged, and not given by hand. Every other case goes to `ready()` as before; that includes a painting already rigged and since changed, so stale pictures are still dropped as before. The moving-paintings hook asks `riggable`, so it enters its block for exactly the same figures as before, and `PIXELFOLK.choose`, which keeps state on the figure, is called exactly as often. A model is built by `frame()` the first time a picture of it is painted, which is the first time the old code used it.

On arrival the place's looks are queued instead of all rigged, and one queued model a frame is built ahead of need. This is counted in frames, never timed by the clock, and since a model is the same whenever it is built, it changes no picture. A model that fails to build is sent back to `ready()` from then on. `PAINTFOLK.lazy = false` puts back the old way; the test compares the two.

The rest of the change:
- `index.html`: paintfolk76 `?v=14`, organum179 `?v=9`, valley180 `?v=5`, dress182 `?v=2`; `js/mast123.js` is still the last script tag.
- `sw.js` rebuilt with `tools/pwa/precache.js`.
- The game does exactly what it did before, so there is no Vol VIII entry.

## 5. Before and after

Self time on the slowed machine, medians of three, interleaved. "Below the cut-off" means not among the 40 largest functions, which is under 7–10 ms here.

| What | Scene | Before (3 rounds) | After (3 rounds) |
|---|---|---|---|
| dress182's pass | Wethercombe | 45.6 ms (42.2, 50.0, 45.6) | below the cut-off (all three) |
| dress182's pass | Oakhaven | 17.7 ms (9.4, 19.5, 17.7) | below the cut-off (all three) |
| `tickOffice` + `seatedSprite` | the Chapel, 124 seated | 43.9 ms (57.2, 43.9, 30.0) | 25.0 ms (25.3, 18.0, 25.0); `seatedSprite` gone from the profile |
| `meetDrops` | the rain band | 13.9 ms (14.9, 12.2, 13.9) | 8.1 ms (7.7, 11.1, 8.1) |
| worst frame of the arrival | the Lantern Yard | 4,267 ms (3,517, 4,267, 4,667) | 2,133 ms (2,133, 2,050, 2,283) |
| loadMap | the Lantern Yard | 2,064 ms (1,586, 2,139, 2,064) | 481 ms (516, 468, 481) |
| paintfolk76, first 4 s | the Lantern Yard | 3,232 ms (2,793, 3,232, 3,237) | 2,135 ms (2,135, 2,049, 2,493) |
| busy, first 4 s | the Lantern Yard | 7,395 ms (6,761, 7,395, 7,871) | 5,937 ms (5,798, 5,937, 6,397) |

The arrival's total rigging is not removed, only spread: looks out of view are rigged one a frame, or when first painted. Some of it falls after the 4 s profiled. The whole step moved inside the machine's swing (for example Wethercombe 1,455 → 1,513 ms, Oakhaven 1,532 → 1,431 ms), so read only the lines above.

## 6. Tests

`test/opt12dec.test.js` (new), 12 checks:
- **dress182.** Two games played the same way through ten peopled places, with the hours jumping (3,600 steps): the old pass in one, the new in the other. They end with the same 616 people in the same clothes at the same places in the lists. The same 97 people made during the steps were looked at (8 re-dressed), and after every step nobody was left unlooked at. Thirty quiet steps in Wethercombe read its 2,269 things 5,731 times: three walks (once as the switch comes back on, twice as the safety net), not 69,205. A person slipped into the middle of the list is dressed within 14 steps.
- **organum179.** 43,896 worshipper-ticks over 438 ticks of the midday office: placed, facing, hidden, seated and dressed as the old sums embedded in the test put them. A tick with 124 seated asks LIVED160 for 0 names (the old code: 248).
- **valley180.** The camera walked through the whole box of 2,696 drops in 8,094 steps: the same 476 drops burst, in the same order, as the old walk embedded in the test.
- **paintfolk76.** Arriving at the Lantern Yard and 150 frames after (turning round, walking the quay, the poses moving): every frame's 64,000 pixels the same, old way and new, 150 of 150. Arrival and the first frame rig 6 looks, not 26 (20 in main's own game).
- With `OLD_URL` set to main, the first game is main's own code: the same 616 people, and the same pixels in 150 of 150 frames.
- Red on main (e0da3daf): the dress182 reads (69,205), the 248 asks, and the arrival's rigging count.

Every suite that touches a changed module (`tools/dev/suites-for.sh`), and those named for this pass:
- paintfolk76 40/40, doors 10/10, dress182 18/18, fixes187 41/41, organum179 30/30, valley180 43/43;
- lived160 30/30, folk14 25/25, people148 28/28, people157 13/13, life155 18/18, extras17 (all checks);
- opt8dec 5/5, sprites21 9/9, townsfolk 4/4, order158 12/12, story-i18n 17/17, mast123 67/67;
- bestiary20a 4/4, bestiary20b 4/4, enemy-fx 1/1, horizon20 9/9, desktop 73/73;
- `precache --check`: current.

## 7. Next, by what it would give

1. **An extra's start (3.5–5 s).** A plan, not yet safe to do:
   - run `tools/dev/buildprof.js` to rank the 91 `buildAllMaps` hooks by cost;
   - for each costly hook, list everything it does besides returning maps;
   - build a lazy `G.maps` for an extra: the extra's own maps given directly, and any read of a Book One map, or a walk over all of them, building the whole set once, synchronously, exactly as today. With that, the answer is the same whenever a module asks, and the cost is paid only if one does.
   - The audit's question is whether any hook's other work must happen at the start for the extra to play the same. Those hooks would have to keep running at the start.
2. **The rest of the arrival at Cantabile** (the worst frame is still about 2.1 s on the slowed machine). The looks the first frame paints could be rigged before arrival, while the traveller is on the approach (the Tiers, the Long Mole), one a frame, by frames counted. A model is the same whenever it is built, as long as its painting is the same then. The case to rule out is late art replacing the townsman or townswoman after the look was painted from it (dress182 paints from them); a rule could be to pre-rig only once the late art is in.
3. **`tickOffice`** still costs 25 ms in the Chapel: the clamps and assignments for 124 worshippers every tick. Skipping a seated worshipper entirely would mean caching fields that other modules may write (`hidden`, `sprite`, `x`), so it was not done.
4. **`solidAt`**, only with a design that keeps the live answer (as on 8 and 9 Dec).
