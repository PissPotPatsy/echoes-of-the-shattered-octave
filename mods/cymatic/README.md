# The dungeons under the great cities

Three data-only packs, five dungeons (Phase 227). The ground plans were made by the Cymatic City Engine from each city's own
note (`tools/cymatic/places.json`: fundamental 48 Hz, seed 1, the city preset, as Phase 89 laid the cities out); what is
there, who is there and every word is written by hand.

| File | City | Note | Dungeons |
|---|---|---|---|
| `under_oakhaven.json` | Oakhaven | 174 Hz | The shut vault; The town drains |
| `under_cinderhold.json` | Cinderhold | 285 Hz | The Nine Hundred's Wall; The Warm Wall |
| `under_sandglass_bazaar.json` | Sandglass Bazaar | 417 Hz | The sand-way |

On the Wall's six rounds, since 2.1.0 (Phase 228), walk its slag-ghasts, each with a tool of Number-four head in his hand: take it
from him, or come to blows (`js/slag228.js`). In 2.0.0 they were only heard, and the tools stood on the floor; `GHASTS = false` in
`tools/cymatic/under/wall.mjs` makes that again. A save made inside at 2.0.0 opens at the stair's top, with all you had done kept.

Null-Watch, Sol-Luminary, Port Cantabile, Bastion Fortis and Whisper-Grove have none: the books say otherwise of what lies
under them (the owner, 25 and 28 December 2026; the lines are in `places.json`).

Each is 40 by 40 cells. You go in and out by the one stair. Every open cell, thing, person and foe can be walked to:
`tools/cymatic/furnish.mjs` checks it in Node, and `test/cymatic.test.js` again in the running game, by the game's own rule.

**Play one:** Options (Esc), then Dungeons under the cities.

**Make them:** `node tools/cymatic/furnish.mjs` puts a plan (`tools/cymatic/plans/`) and a dungeon file
(`tools/cymatic/under/`) together, through the game's own checker, into a file here. `--check` changes nothing and fails if
one letter would change; `--draft --plan` draws the plan and lists what is wrong. Edit the dungeon files, not these.

**The plans themselves:** `CYMATIC=/path/to/cymatic-city-engine node tools/cymatic/regen.mjs` (add `--check` to change
nothing). It also reports how far today's plans have moved from the two frozen cut places, the Umbral Tiers and Null-Watch.
