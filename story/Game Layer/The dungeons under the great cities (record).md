# The dungeons under the great cities

> **29 December 2026:** replaced by `Phase 227 - Five small places under three cities (record).md`. Of the twelve below five were made into places, six were taken out and one waits.

25 December 2026. Branch `claude/cymatic-dungeons` (first built 4 December), pull request #3. The owner, 4 December: only a region's largest city is laid out by its note. The owner, 25 December, 23:48, on the four cities the books contradict: **"drop the 4 and keep the rest"**.

## What it is

Four optional packs: two catacomb dungeons and one in the deeps under each of **Oakhaven, Cinderhold, Sandglass Bazaar and Null-Watch**, 12 in all, 40 by 40 cells of 2 m. The Cymatic City Engine 1.8.1 makes them from the city's own note (`tools/cymatic/places.json`: fundamental 48 Hz, seed 1, the city preset, as Phase 89 laid the cities out). They are data only (`mods/cymatic/*.json`), brought in by hand from Options, Mod dungeons. The story, the map and the saves of a player who imports none are as they were.

## Ruled: four cities have none

| City | Why |
|---|---|
| **Sol-Luminary** | It hangs on nine chains, "its narrow bottom dangling far down over a gulf of nothing between the peaks" (Book Two, Part Two Ch8-14, l.545; again Book Four, Part Two Ch5-8, l.98) |
| **Port Cantabile** | The dead "go to the water"; the old burial caves are above the Salt Stair, and long full (Book Two, Part One Ch4-7, l.124) |
| **Bastion Fortis** | "Peak-folk bury their dead standing" (Series Bible, l.213) |
| **Whisper-Grove** | The Whisper Catacombs are canon (Series Bible, l.225) and in the game already (`js/maps.js`) |

`places.json` keeps all eight cities and their notes, and says beside each of these why it has no dungeons, so they are not made again by accident.

## The four kept, against the books

| City | What was found |
|---|---|
| **All eight** | There may be something "under eight cities", with a stair to each, and "the stairs were sealed": Lyra wonders at it, no more (Book Four, Part One, l.2081). The packs do not show it or name it |
| **Cinderhold** | Eleven tiers going down into a volcano (Book Four, Part Two Ch5-8, l.2314), with the Deep Guilds' gallery cut below them (l.2468) |
| **Null-Watch** | "Something is growing in the dark below the wall" (Series Bible, l.229). The packs do not show it <br>**Missed on the 25th, found on the 26th:** "The Watch does not bury and does not mourn aloud." (Vol VI, l.136) |
| **Oakhaven** | The town buries in its churchyard (Book One, l.308 and l.1951). No book speaks of catacombs there, and none rules them out. The Root vault lies "four hundred feet under Oakhaven" (Book One, l.3122); the packs do not come near it or show it |
| **Sandglass Bazaar** | **Put right on the 26th.** The Chrono-Dial, the god of Time, is "set in the bedrock under the Dial Floor" (Book Four, Part Two, l.2776), down a stair of its own (l.2798). The packs do not show it. Burial in the Erg at dusk is the game's own [PROPOSED] (Vol VIII, the library's ghazals) |

That the catacombs exist, and their names ("Oakhaven: catacomb stair 1"), are invented. He kept the four; the names stay **[PROPOSED]**.

The four were read again in full on 26 December: `What the books put under the four cities (for ruling).md`.

## What was put right

- **13 of the 24 dungeons first made could not be finished.** A gallery is one cell wide, every lamp, tomb and heap of bones is solid, and one standing in a gallery shuts it. The game's own check of a mod (`js/mods.js`) asks only whether the cells join up, so it passed them all. The engine's adapter now puts a solid thing only where it shuts nothing off. They had never been on `main`, so no player met this.
- **`test/cymatic.test.js`** (new) installs every pack in the running game and walks every dungeon from the stair by the game's own `solidAt()`. It fails on the packs of 4 December and passes on these.
- **The walls' words.** Looked at, any catacomb wall said "Somebody has strung lilac thread across the skulls", which belongs to the Whisper Catacombs. In a mod dungeon it now says only "Burial niches, five deep." (`js/game.js` v73, `wallLabel`); the Whisper Catacombs keep their own words.
- The two frozen places are untouched: today's plans differ from `js/heights92_grid.js` in 4 of 36,160 cells and from `js/rift100_grid.js` in 26 of 49,476.

## For him

- The dungeons have no enemies, no finds and no people, against the rule of 12 December (nothing empty). The balance is his to set.

Skills used: octave-phase-cycle, dispatching-parallel-agents, test-driven-development, code-review.
