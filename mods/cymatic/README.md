# The dungeons under the great cities

Four data-only mods: the catacombs and the deeps under four of the realms' great cities, made by the Cymatic City
Engine from the city's own note (`tools/cymatic/places.json`: fundamental 48 Hz, seed 1, the city preset, as Phase 89
laid the cities out). Only a realm's largest city is laid out by its note.

| File | City | Note |
|---|---|---|
| `under_oakhaven.json` | Oakhaven | 174 Hz |
| `under_cinderhold.json` | Cinderhold | 285 Hz |
| `under_sandglass_bazaar.json` | Sandglass Bazaar | 417 Hz |
| `under_null_watch.json` | Null-Watch | 852 Hz |

Sol-Luminary, Port Cantabile, Bastion Fortis and Whisper-Grove have none: the books say otherwise of what lies under them
(the owner, 25 December 2026; the lines are in `places.json`).

Each holds three dungeons of 40 × 40 cells, a cell 2 m: two catacomb stairs (`t_catacomb` walls, `t_stone` ceiling)
and one shaft into the deeps (`t_stone`, `c_rock`). You go in at the stair and out at the nearest other stair, or the
far end of the passage. There are lamps where three ways meet, tombs and bones at the dead ends, and no enemies (the
game's balance is the owner's to set).

Every way out can be walked to: `test/cymatic.test.js` walks all 12 dungeons in the running game.

**Play one:** Options (Esc) → Mod dungeons → Import a mod → choose the file → Enter.

**Remake them:** `CYMATIC=/path/to/cymatic-city-engine node tools/cymatic/regen.mjs` (add `--check` to change nothing
and fail if any byte would change). It also reports how far today's plans have moved from the two frozen cut places,
the Umbral Tiers and Null-Watch.
