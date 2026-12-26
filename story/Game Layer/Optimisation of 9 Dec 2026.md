# The optimisation of 9 December 2026 (record)

The owner, 8 Dec: "run an optimization once again then commit push and merge". He plays on a Moto G Power and a laptop. The skills used:
- **octave-optimisation-pass** (the procedure);
- **tuner-performance-audit** (a measured baseline, the costs ranked);
- **diagnosing-bugs**, its performance branch (measure first, ranked guesses each with a prediction, one change at a time);
- **tdd** (the new suite red on the old code, then green).

**tuner-caching-strategy** was not needed: nothing was cached.

**The machine was loaded the whole time.** It has two cores, and its two browser slots were shared with full suite runs, two builders and other teams' tests. The load stood between 5 and 16. Every figure below is therefore the profiler's own processor time (self time per function, over 5 seconds profiled after 15 seconds of settling), or the game's own update / render / HUD split. None is a frame rate. Every scene was measured at least three times, before and after interleaved, and the medians are given. The processor was slowed four times to stand for the phone.

## 1. The measurement, and two faults found in it

`tools/dev/speed.js` gained the places of 8 December, each standing where the brief asked:

| Scene | Map, place and hour |
|---|---|
| `orgroad` | the Organum's west road from the rise, noon |
| `orgcity` | the square at noon |
| `orgoffice` | the Office door, where `test/organum179` reads its classic timing |
| `orgchapel` | the Chapel at the midday office, 124 seated |
| `valcombe` | the Valley from the Combe |
| `valband` | the Valley inside the rain band |
| `scriptorium` | the scriptorium |
| `yard` | the Lantern Yard, Port Cantabile |
| `mole` | the Long Mole, Port Cantabile |
| `boarsup` | the Boar at 18.5h |
| `oaksup` | Oakhaven at 18.5h |
| `graves` | Oakhaven's burying ground |

A scene can now name the extra its map belongs to (the tool starts it, quitting another first). `ARRIVE=1` profiles the arrival itself instead of the settled place.

**Fault 1: no scene's hour was ever set.** On 8 Dec the line `G.state = 'play'; G.fadeT = 0; G.tod = tod; …` had slipped onto the end of a comment. Every scene since, the 8 Dec "Boar in the evening" included, ran at whatever hour the new game began. The line is back on its own, and each scene's hour is printed with it.

**Fault 2 (in reading, not the tool): one-off stalls land on whatever function is running.** Two single rounds showed large costs that the other rounds did not: `mounts84 padNow` at 643 ms at the Office, and `thin29 placeFor`, a one-line function, at 309 ms at the burying ground. On a loaded machine a stall lands on the function that happens to be running. That is why only medians of three are given.

## 2. What was found, by size

Shares are of the game's step (classic, Medium) or of the busy time, per 5 s profiled, medians of three.

| What | Where | Cost | Why |
|---|---|---|---|
| `solidAt` (game.js and kit12's wrapper) | the Grove; Oakhaven | 330 of 1,264 ms of step (26%); 220 of 1,600 ms (14%) | every mover asks it several times a step, and each ask walks every entity |
| the painted people rigging new looks (`paintfolk76` model, enlarge, render) | arriving at the Lantern Yard | about 2.4 s of 7.1 s busy, in the 4 s after arrival | dress182's 45 new looks are each rigged as a moving painting the first time they are seen. dress182's own painting of them is 116 ms. |
| starting an extra (`maps.js`, `road79b` buildStage, `rift100` build, `pixelhands` shadeScene) | arriving at the Organum | 3.5–5.1 s wall time; the Organum's own code 345–477 ms of 8.3–10.5 s busy | EXTRAS17's fresh session rebuilds the whole map set |
| **thin29's tick** | Oakhaven, every hour | 59 ms (classic), 46 ms (Low) of step | ten walks over Oakhaven's 394 things every step (seven placements, the tanker's three) to put or drop what was nearly always there already, and three more to find the three named routines |
| organum179 (`tickWalkers`, `tick`, `cpuHook`) | the city | 123 ms of 6,228 busy (2%) | the walkers are a pure function of the hour; the pipe caster 46 ms |
| organum179 `tickOffice`, with lived160 `seatedSprite` | the Chapel | 24 + 17 ms of 844 ms of step (5%) | every worshipper, every step, re-derives a seated picture's name |
| dress182 `apply` | Oakhaven, Wethercombe | 21–26 ms of step (1.3%); 39–44 ms (3%) | walks every entity every step to find new people |
| valley180 `meetDrops`, its 3D `draw` | the rain band | 15 ms; 23 ms | walks all the drop lattice every step inside the box |
| weather.js `drawOverlay` | the Organum | 12–16 ms of 6,200 busy (0.2%) | |
| rooms178 (the scriptorium) | the scriptorium | not among the 40 largest | |

**The Organum's 18.6 ms "classic-view check" is not real.** That check is `ORGANUM179.cpuStats.ms`, the pipe caster's own clock over one frame, read at the Office door in `test/organum179`. The Chapel itself runs no pipe caster. A probe drew 60 frames with the camera still, four times (twice unslowed, twice slowed four times):

| | Pixels cast | Caster's clock, median | Caster's clock, worst |
|---|---|---|---|
| the square | 1,628 every frame (6 pipes) | 0.1–0.6 ms | 17.7–22.2 ms |
| the Office door | none every frame | 0.1–0.2 ms | 3.7–5.8 ms |

At the Office door, whole frames of the same picture took up to 1.7 s. The Chapel's whole classic frame with 124 seated has a median of 21–23 ms (slowed four times). The work is the same every frame; the clock is not. The test should not judge by it, and does not: it checks pixels.

**Did the work of 8 Dec make the old places slower?** The old scenes were measured against the Phase 173 merge (3b555e23), three rounds each, interleaved. Busy time changed by +1 to +7%, inside this machine's swing. The only new cost that appears in every round is dress182's per-step pass: 0 to 21 ms in Oakhaven's classic step, and about 40 ms in Wethercombe. No other module of 8 Dec shows.

## 3. Looked at and left alone

- **`solidAt`.** It is the largest cost of the step in the Grove and Oakhaven. The loop already asks the cheap questions first. The only faster way is to remember which entities are solid, and seating, doors, revivals and the lived-in rooms turn `solid`, `hidden` and `dead` on and off during a step. Left alone, as on 8 Dec.
- **The Organum, dress182, shifts176, rooms178 and the weather.** These were not to be edited (two builders were at work on them). They are reported here with numbers, and with proposals in section 6.
- **The rigging on arrival at Cantabile**, and **an extra's fresh session.** Both are one-time costs, and they are real. Neither can be made smaller without changing what is drawn first, or when.
- **firesmoke's drawing at supper** (Oakhaven: 181–363 ms of the render). It is per-pixel blending of the smoke you can see; more chimneys smoke at supper. It is already tight.
- **A walk grid shared by all the walks the lived-in rooms start at once** (js/lived160.js). Tried, proved exact, and undone. The guess was that `pathTo` rebuilds the same grid for each leg and each door of a walk; in the evening Boar one round had shown it at 23 ms. The change was checked against the old code embedded in the test. Over 99 walks in seven rooms it gave the same paths point for point and the same doors, and its cell reads per walk start fell from about 1.5 grids to 1.0. But one grid in the Boar costs 0.6–1.0 ms (median, slowed four times), so the saving is under a millisecond each time someone starts a walk. It did not show in any steady profile. The guess was right about the work and wrong about its size: undone, as the owner prefers correct to clever.

## 4. What was changed

**Oakhaven's placements and routines (js/thin29.js, every step).** One walk over the town's things notes which placement keys are there. A put of a key already there, and a drop of one that is not, change nothing, so they are skipped. Every other put and drop is made exactly as before, in the same order. The three named routines are found in one walk (each the first that answers, as three `find`s gave). A quiet step now reads Oakhaven's list of things 463 times, not 6,857.

The rest of the change:
- `index.html`: thin29 `?v=4`; `js/mast123.js` is still the last script tag.
- `sw.js` rebuilt with `tools/pwa/precache.js`.
- The game does exactly what it did before, so there is no Vol VIII entry.

## 5. Before and after

thin29's self time, per 5 s profiled, medians of three. "Below 7" means under the profile's cut-off.

| Scene | Before | After |
|---|---|---|
| Oakhaven, classic Medium | 59 ms | 24 ms |
| the burying ground, classic Medium | 71 ms | 29 ms |
| Oakhaven at supper, classic Medium | 60 ms | 28 ms |
| Oakhaven, classic Low (the phone) | 46 ms | 21 ms |
| Oakhaven at supper, classic Low | 62 ms | 23 ms |
| Oakhaven, 3D | 19 ms | below 7 |
| the burying ground, 3D | 23 ms | 10 ms |

The whole step moved inside the machine's swing (Oakhaven classic: 1,368 to 1,165 ms; Low: 1,275 to 904 ms). That is more than this change can account for, so read only the thin29 line.

## 6. Proposed for the builders of the files not touched

1. **dress182, the per-step pass** (21–44 ms of step in Oakhaven and Wethercombe). Today it walks every entity to find ones never seen. The proposal: dress a person where they are made (people148's kit, LIVED160's lookOf and LIFE155 already ask), and keep the walk as a safety net four times a second instead of every step. The risk: someone added by a module that does not ask would wear the old clothes for up to a quarter of a second.
2. **organum179 `tickOffice`** (5% of the Chapel's step). It re-derives each worshipper's seated picture name every step. The proposal: remember `seat(e._base)` on the entity once, and skip the walk-in sums for a worshipper who is already seated and not in the hymn.
3. **valley180 `meetDrops`** (15 ms in the band). Bucket the drop lattice by cell once and look only in the walker's cell and its neighbours, in ascending index order so the streaks come in the same order.
4. **Arrival at Cantabile.** Rig the new looks over several frames rather than all on first sight.

## 7. Tests

- `test/opt9dec.test.js` (new):
  - red on the old code (a18b6f83): the quiet step read Oakhaven's things 6,857 times;
  - green on the new: 4 of 4;
  - over 1,601 steps (a whole day by small steps, then 400 jumps; the town greened for a while; the camera walking), the old and the new left the same things, in the same order, at the same places, with 368 of the steps changing something.
- Every suite that names thin29: canon32 43/43, r4thin29 28/28, sheepwalk22 11/11, village150 18/18, visual (see the merge's report).
- Run before the lived160 change was undone; they also hold for the undone version, which is main's own: folk14 25/25, people148 28/28, people157 13/13, rooms162 20/20, rooms164 13/13, dress182 18/18, rooms165 10/10, rooms178 54/54, saves167 9/9.
- order158, story-i18n, mast123 and `precache --check`: in the merge's report.

## 8. Next, by what it would give

1. **dress182's per-step pass** (section 6, proposal 1): 1–3% of the step in the busiest places, from a file built on 8 Dec.
2. **An extra's start** (3.5–5 s on the slowed machine): build only the maps the extra uses, not the whole of Book One's.
3. **The rigging on arrival at Cantabile** (about 2.4 s of processor in the first seconds): spread over frames.
4. **`solidAt`**, only with a design that keeps the live answer (as on 8 Dec).
