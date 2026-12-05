# Phase 135: the world built faster (record, 4 Dec 2026)

The owner, 4 December: "I only have access to opus 5.5 until Sunday so lets choose work that that model will excellent in", then "proceed" on the speed pass (HANDOVER section 3, item 9). The rule of every speed pass holds: nothing a player sees changes, and that is shown, not assumed.

## Where the time was

The start of a new game, on the machine slowed four times to stand for a phone (`tools/dev/startprof.js`): about 15 seconds from pressing Begin to standing in the world with two seconds of play, of which building the world's 104 maps (`buildAllMaps`) was the largest single part. A new tool, `tools/dev/buildprof.js`, times that build alone and splits it by the file that did the work: on a cold start (the first build after the page loads, as a player gets it) the long roads and what grows and stands on them were half of it: the Greenroot road's three stretches, the Flume road and the drove road; the grass and reeds (`js/flora.js`); the scenery's props (`js/scenery.js`), whose walk-check flooded the whole map again and again; the signposts (`js/bearings82b.js`); the beech hanger's trees (`js/hanger22.js`).

## What was changed

Each change gives exactly the same answer as the code it replaces, for a reason that holds for any map, not only for today's:

1. **The scenery's walk-check** (`js/scenery.js`). Before a prop is set down, the placer checks that the walker can still reach every door, person and thing to use. It did that by flooding the map from every way in. (a) When it started on a map it flooded once for every door, person and thing to use, though nothing changed between those floods; it now floods once. (b) For each solid prop it flooded again. A prop that covers only ground the walker could not reach anyway cannot change what the flood reaches (every flood starts on ground it reaches), so for those the flood is not run again. Same props, same places.
2. **The grass and reeds** (`js/flora.js`). Each cell's floor and whether it is blocked are read once, not thousands of times; the tufts already placed, and the doors, solid things and props a tuft keeps clear of, are filed by the cells they reach, so each try looks only near itself; "is there road within two cells" and "water within one" are read from running totals; each list's total weight is summed once, in the same order, so to the same last bit. The random stream (the map's own seeded one) is drawn exactly as before.
3. **The signposts** (`js/bearings82b.js`): the ways between places were read afresh, from every cell of every outdoor map, for every post. A post is a thing standing on the ground, never a way, so they are read once a build.
4. **"How far to the road"** on the long roads (`js/road79.js`, `js/road79b.js`, `js/flume83.js`, `js/drove83.js`): measured against every point along the road, tens of thousands of times a build. `nearestOf` (new, `js/maps.js`) cuts the road into runs of sixteen points with a box round each, reads the nearest run first, and passes over any run whose box is further off than the best found (its distance taken a hair short, so rounding can never pass over a nearer point). The answer is the same `Math.hypot` of the same pair. Fuzzed against the full scan: 150,900 asks, none differ; `test/build135` keeps 24,640 of them.
5. **The beech hanger's trees** (`js/hanger22.js`): the spots already taken are filed by cell, so each try looks only at the cells within the gap.

## How "the same" was checked

`tools/dev/mapprint.js` (new) fingerprints the whole world as it is built: every map walked as a graph, every property in its order, typed arrays byte for byte, every number by its exact bits, shared objects by the order they were first met. It also counts the calls to `Math.random` while the world is built, and fingerprints all 1,032 sprites.

| | main | this branch |
|---|---|---|
| The world (104 maps) | `aeed73e8` | `aeed73e8` |
| The maps' order | `ad40baab` | `ad40baab` |
| `Math.random` calls while building | 0 | 0 |
| Sprites | 1,032, `ebcda01` | 1,032, `ebcda01` |

It was run after each change, not only at the end; every run matched.

**A check that stays**, `test/build135.test.js` (9 checks): `nearestOf` against a full scan to the last bit; the world built twice in one page the same, map by map and number by number (the second build takes the scenery's and the grass's saved placements, so the saved and the freshly worked placements are held to each other); no `Math.random` in the build; every map with props still reachable by the scenery's own check; the signposts standing.

## Measured

On a quiet machine, alternating main and this branch, each run a fresh page:

| | main | this branch | |
|---|---|---|---|
| **Starting a new game** (pressing Begin to standing in the world, plus two seconds of play; slowed four times; three runs each, `tools/dev/startprof.js`) | 16.9, 15.2, 14.9 s (median 15.2) | 13.5, 13.8, 13.2 s (median 13.5) | 1.7 s sooner |
| the processor's busy time in that stretch | median 18.2 s | median 15.6 s | 14% less |
| **The world's build alone, cold** (the first after the page loads, as a player gets it; slowed four times; five runs each) | median 4.34 s | median 2.89 s | a third less |
| the build again in the same page (saved placements) | median 2.01 s | median 1.49 s | a quarter less |
| the cold build at a desk machine's full speed (four runs each) | median 1.46 s | median 1.04 s | |

**Loading a saved game** builds the world the same way first (`restoreGame`), so it gains the same.

A run varies: the same code gave 2.6 to 3.6 s for the cold build here. The medians, taken alternately on a quiet machine, are what to read. **Not measured:** anything on the owner's phone or laptop.

## Looked at, and left

- **Building each map only when it is first entered.** It would remove most of the build, but 77 files add to the world after it is made, many reaching into several maps at once (a door into Oakhaven from a road, a post that reads every way out), and a saved game finds things in each map by their place in its list. Making that lazy is a rebuild of all 77, and the world could no longer be shown to be the same. Left for now; this pass took what could be taken without that.
- **The world's step during play.** About a fifth of the work in play (Oakhaven, Classic, Medium). Its largest part is the walk check, `solidAt`, which looks at every solid thing in the place for every mover several times a step (some 370 things in Oakhaven). It cannot be filed by cell the way the build's checks were: things move between one ask and the next within a frame, so a filing made once a frame could give a different answer. Left as it is.
- **Drawing** (the Classic picture, about three fifths of a frame in Oakhaven) was gone over on 1 December; nothing further without a visible change.

## Tests

- `test/build135.test.js`: 9 of 9.
- **Every suite, the whole set of 240**, on the branch, in two halves at once (that is, under load), with a newer Playwright than the machine's own (1.65.2, Chromium 1255; see `story/Game Layer/The failing suites, 4 Dec 2026 (record).md`): 227 green the first time; 5,353 checks passed, 15 failed, in 13 suites.
  - **Every one of the thirteen was traced** (the same record). Run again with the machine's own Playwright (`/opt/npm-tools`, 1.63.0), one at a time, on this branch: `cinematic24` 6/6, `net19` 52/52, `sync19` 56/56, `flume16` 93/93, `hands109p` 8/8, `pixelhands110` 14/14, `light21` 21/21, `hands122` 9/9, `screens` 60/60, `build135` 9/9; `air11` 64/64 twice (one more run before that had failed a timing check, as it does on main now and then).
  - **Three were faults in main itself, not this pass's**, and are mended on their own branch: `trees83` (two Greenroot oaks reaching into Phase 130's houses), `own124` (Phase 130's two people who borrow faces), `kit12` (the birds' and rats' timer, and the sounds drawing from the game's random stream).
- **Not done:** a look on a real device; a Codex review (not installed on the new account).

## Files

`js/maps.js` (`nearestOf`), `js/scenery.js`, `js/flora.js`, `js/bearings82b.js`, `js/road79.js`, `js/road79b.js`, `js/flume83.js`, `js/drove83.js`, `js/hanger22.js`; `tools/dev/mapprint.js` (new); `test/build135.test.js` (new); `index.html` (nine version marks), `sw.js`.
