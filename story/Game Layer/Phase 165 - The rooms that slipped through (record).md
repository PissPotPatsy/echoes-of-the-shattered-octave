# Phase 165: the rooms that slipped through, lived in (record)

Built 8 Dec 2026, while the owner slept, under the standing rules. The code is `js/rooms165.js` (ROOMS165), plus one rule in `js/lived160.js`. Test: `test/rooms165.test.js`. Pictures: `screenshots/p165/`.

**Skills used:** octave-phase-cycle (solo); octave-lived-rooms.

Phases 160 to 164 went through the books' rooms in the story's order. These rooms, all from places already built, were missed. Each is set as its earlier phase or the book has it.

| Room | What it is | Ceiling (heights [PROPOSED]) | Windows | Hearth |
|---|---|---|---|---|
| Your house on Cooper's Row (`cooper_house`) | the player's own, Oakhaven, two storeys | joists, 1.3 | two, small leads | lit |
| The Tarrows' house (`p13h_tarrow`) | "nobody has answered it for two years" (Phase 13h); kept as left, dusty | joists, 1.28 | as a poor house | cold: "A tin kettle. There is no fire" |
| The Wick House (`wickhouse`) | Whisper-Grove, Part Three; dusty | joists, 1.3 | two | cold: "A cold hearth" |
| The Scriptorium of the Silent Veil (`lib_scriptorium`) | Whisper-Grove; dusty, the sloped desks in 3D | as Phase 26 built it (corrected in Phase 166: the Veil-house "stood with no roof on it", Book One, 5674) | three | west "cold"; east lit ("The duty-scribe lit this one first") |
| The Bellwether's rooms upstairs (`p151_bellrooms`) | "A passage under the thatch, four doors off it. Somebody is snoring." (Phase 151) | open to the thatch, 1.1 / 1.95 | two | — |
| The chapel's vestry and undercroft (`p16h_vestry`) | below ground | a low stone vault, 1.2 / 1.6 | none | — |
| Depot Three (`p16h_depot3`) | the clerks' room at the quarry | plain beams, 1.5 | two | — |
| The Carders' root-cellar (`p30_cellar`) | — | hewn, 1.02 / 1.3 | none | — |
| Wethercombe's apple cellar (`p150_farmcellar`) | "cut into the chalk" | hewn, 1.05 / 1.35 | none | — |
| The Cay's rock cellar (`p150_orphcellar`) | — | hewn, 1.05 / 1.35 | none | — |

**The Bellwether's drovers** are asleep in the beds upstairs at night, in the Reach's own time. They eat in the taproom, so nobody sits up here.

**A new rule for cold hearths (js/lived160.js).** A hearth the room's own words call cold ("cold", "no fire"), or one in a room marked `cold`, is drawn without fire. Its picture becomes a cold hearth, so its firelight goes out too, and the picture comes back when the room is left.

**Phase 14's mirrors work again (js/lived160.js, js/rooms162.js).** props14 had been red on main since Phase 160. The engine draws a tall mirror only on a map without relief, and a ceiling that changes from cell to cell counts as relief. Lyra's house has had such a ceiling since Phase 160, and its mirror stopped drawing.
- Now a room with one of Phase 14's mirrors keeps a single ceiling height for the whole room (`map.ceilZ`). The cost is the lower doorway: those rooms' doors keep the room's height.
- No window is cut where a mirror is set in the wall.
- props14 passes in full again.

**Tests and suites:** rooms165 (10 checks: every room dressed; the cold hearths cold with no light and the picture restored; the scriptorium's two stoves; no windows below ground; the shapes under the cells' ceiling; the drovers asleep; no flags; no page errors). Run: see the PR.

**Open for the owner:**
- The heights.
- Whether the Tarrows' and the Wick House's dust should be as grey as Halder Wick's.
- Whether the scriptorium's east stove should still be lit in Part Three.
