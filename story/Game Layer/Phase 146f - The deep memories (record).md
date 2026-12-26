# Phase 146f: the deep memories (record, 7 December 2026)

The owner, 7 Dec 2026:

> "When the player looks into the pool if its been collecting memories for 10 thousand years have it at random show memories from times long lost to time including entirely different buildings, structures etc. Things that no longer exist in this world, erased by time.. I accept your proposal."

The code is `js/memories146.js` (the 146e module, grown), with its test in `test/memories146.test.js` (20 checks) and its French added to `tools/i18n/p146-memories.tsv`.

## The canon it rests on

- **The Canopy holds the dead.** For ten thousand years every soul that died within the Memory Anchor's reach was caught and held in the Canopy's roots (Vol V §3).
- **The Long Octave.** Before the Synod's year 0 there were "eight crowned realms" (Series Bible, Part V).
- **The Weeping Plaza** was laid "in the time of the crowns, before the Reckoning, by masons who were paid in nothing but supper for forty years" (the Moot clerk's history in the game's library).
- **The dead civilizations.** Sable's marginal note: "I have catalogued the deaths of nine civilizations. Not one of them went quietly, and not one of them wrote down the reason" (Vol I §1.4).

So the pool can show the lives of peoples nobody remembers, in buildings that stand nowhere now. None is named, because nobody wrote them down.

**Kept out on purpose:**
- the Architects, the First Compact and any spire. The Architects' becoming the flesh lands in Book Five, and the pool does not pre-empt it.
- names and dates;
- the Unstrung's memories, as before.

## What was built

**Forty-eight deep memories**, added after the first seventy-six. Those keep their numbers, so a save's seen set still means the same. The pool now holds 124, drawn at random with none repeated until all are seen. The seen set has two more flags, `p146_mem_d` and `p146_mem_e`.

They come from three depths:
1. **The time of the crowns** (16), before the Reckoning:
   - a crowned realm's hall, with banners and a throne;
   - **the masons laying the Weeping Plaza**, paid in supper, with a treadwheel crane (from the canon line);
   - a city of canals with green bulb roofs;
   - a water-bridge of two tiers of arches;
   - a city of white domes and bell-towers.
2. **The long middle of the Octave** (18):
   - a city cut into a red cliff;
   - two stone giants at a valley gate;
   - a stepped mountain of brick with its long ramp;
   - a roofless hall of carved pillars;
   - fields stepping down a mountain into the clouds;
   - a town built up in the trees.
3. **The oldest** (14):
   - round houses on stilts over a lake;
   - a ring of earth bank and palisade round a thatched round house;
   - a wall of stones bigger than houses, with a corbelled gate;
   - a painted cave by firelight;
   - a dugout boat pushed out at dawn;
   - "a whole people asleep on a hillside under the stars, nobody keeping watch, nothing yet to watch for".

**In the water, depth shows.**
- A deeper memory comes up more slowly and stays fainter.
- Its colours go toward old gold, and silt rises past it.
- Its line comes later, in old gold rather than lilac.
- Under the long middle: *It came up from far down.* Under the oldest: *It came up from very far down, and slowly.*
- Reduce motion still holds the picture still.

**What was added to paint them:**
- fifteen new places;
- people in robes and hoods, and with staffs;
- a running beast and a hand stencil in ochre.

## Invented [PROPOSED]

Every place, scene and line, and the three depths.

The canon behind the masons' supper, the crowned realms and the nine civilizations is quoted above.

## About "the proposal"

The owner's "I accept your proposal" was about the invented text of 146c and 146d, not about this phase. He said so the same evening ("this was the proposal. Text marked [PROPOSED]: all the invented text, including the report, the troopers' lines and the twenty other Hollow loops"). That approval is recorded in `Rulings of 7 Dec 2026.md`. The deep memories' own text stays [PROPOSED] until he rules on it.

## Pictures

All are in `screenshots/p146/`:
- `146f-deep-1.jpg` and `146f-deep-2.jpg`: all forty-eight, as painted;
- `146f-water.jpg`: one memory from each depth in the water;
- `146f-deep-98.mp4` and `146f-deep-110.mp4`: a long-middle memory and an oldest one, rising and sinking.

## Verification

`test/memories146.test.js`, 20 checks. On top of 146e's sixteen:
- the forty-eight deep memories exist at all three depths, in fifteen new places;
- the first seventy-six keep their numbers, and the flags hold all 124;
- the depth line comes under the oldest, and none comes under the time of the crowns;
- a deep memory rises more slowly than a near one.

Also run: canopy146, text121, pwa18.
