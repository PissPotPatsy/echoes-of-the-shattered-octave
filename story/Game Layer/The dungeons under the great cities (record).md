# The dungeons under the great cities

25 December 2026. Branch `claude/cymatic-dungeons` (first built 4 December), pull request #3. The owner, 4 December: only a region's largest city is laid out by its note. The owner, 25 December: "use all skills, sub agents and proceed", on the Cymatic City Engine's list, where these packs were first.

## What it is

Eight optional packs, one for each realm's great city: two catacomb dungeons and one in the deeps under each, 24 in all, 40 by 40 cells of 2 m. The Cymatic City Engine 1.8.1 makes them from the city's own note (`tools/cymatic/places.json`: fundamental 48 Hz, seed 1, the city preset, as Phase 89 laid the cities out). They are data only (`mods/cymatic/*.json`), brought in by hand from Options, Mod dungeons. **Nothing in the story, the map or the saves of a player who does not import one changes.**

## What was wrong

As first made, 13 of the 24 could not be finished. A gallery is one cell wide, every lamp, tomb and heap of bones is solid, and one standing in a gallery shuts it. The game's own check of a mod (`js/mods.js`) asks only whether the cells join up, so it passed all 24. The packs were never on `main`, so no player met this.

| | Before | Now |
|---|---|---|
| Dungeons whose way out can be reached | 11 of 24 | 24 of 24 |

## What was done

- The engine's adapter now puts a solid thing only where it shuts nothing off, and what lies beyond the way out is rock. All eight packs were made again.
- `test/cymatic.test.js` (new) installs every pack in the running game and walks every dungeon from the stair by the game's own `solidAt()`. On the packs of 4 December it fails, with 13; on these it passes, 24 of 24, with no error or warning from the validator and no page error.
- The two frozen places are untouched: today's plans differ from `js/heights92_grid.js` in 4 of 36,160 cells and from `js/rift100_grid.js` in 26 of 49,476.

## For the owner's ruling: the books say otherwise in places

The packs were made on 4 December from the cities' notes alone, without reading the books for each place. The review of 25 December read them. **So this is not merged: he rules first.**

| City | What the packs say | What the books say |
|---|---|---|
| **Sol-Luminary** | two catacombs and a shaft into the deeps under it | **It cannot be.** The city hangs on nine chains, "its narrow bottom dangling far down over a gulf of nothing between the peaks" (Book Two, Part Two Ch8-14, l.545; again Book Four, Part Two Ch5-8, l.98). Vol VIII dropped a cavern under it for this reason once already (Phase 94, the Anchorage) |
| **Port Cantabile** | catacombs under it | The dead "go to the water"; the old burial caves are above the Salt Stair, and long full (Book Two, Part One Ch4-7, l.124) |
| **Bastion Fortis** | catacombs with niches | "Peak-folk bury their dead standing" (Series Bible, l.213) |
| **Whisper-Grove** | new catacombs under it | The Whisper Catacombs are canon (Series Bible, l.225) and already in the game (`js/maps.js`) |
| Oakhaven, Cinderhold, Sandglass Bazaar, Null-Watch | catacombs and deeps | no contradiction found by the review; still **[PROPOSED]** |

- **Recommended:** drop Sol-Luminary, Port Cantabile, Bastion Fortis and Whisper-Grove, and keep the other four as [PROPOSED] extras.
- Looked at, any catacomb wall says "Somebody has strung lilac thread across the skulls" (`js/game.js` wallLabel): the Whisper Catacombs' own words, wrong anywhere else. It needs a line of its own if any pack stays.
- The dungeons have no enemies, no finds and no people, against the rule of 12 December (nothing empty). The balance is his to set.

Skills used: octave-phase-cycle, dispatching-parallel-agents, test-driven-development, code-review.
