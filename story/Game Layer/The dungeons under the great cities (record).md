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

## For the owner's ruling

- **[PROPOSED]** that catacombs and deeps lie under each great city, and their names ("Sol-Luminary: catacomb stair 41"). No book was used as their source, and they are kept out of the story for that reason.
- They have no enemies, no finds and no people: the balance is his to set.

Skills used: octave-phase-cycle, dispatching-parallel-agents, test-driven-development, verification-before-completion.
