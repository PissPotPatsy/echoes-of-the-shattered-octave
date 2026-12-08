# Phase 178: the scriptorium roofless, and Tobit Dree's house (record)

Built 8 Dec 2026 under the standing rules. Code: `js/rooms178.js` (ROOMS178). Test: `test/rooms178.test.js`. French: `tools/i18n/p178-rooms.tsv` (18 lines). Pictures: `screenshots/p178/`. Switch: `GFX.rooms178 = false` gives the game exactly as before. Original and Low presets keep the 3D pass off, as in lived160.

**Skills used:** octave-phase-cycle; octave-lived-rooms.

## Canon (quoted, with file and line)

Book One, "Book One - The Silenced Province (full manuscript).md":
- 4135: "The scriptorium at the Veil-house. Cold stone, tallow, wet wool, and vinegar ... Fourteen desks. Mine was by the second window."
- 5678: "Fourteen desks. Mine by the second window."
- 5646: "The old Veil-house. Eleven hundred years of records."
- 5680: "the Veil-house itself stood with no roof on it and eleven hundred years of records rotting in its cellars". (Phase 166 cited 5674 for this line; it is 5680.)
- 6000: "an eleven-hundred-year-old Veil-house rotting in the trees".

Game: `js/flume16.js` line 172, Tobit: "I have a drawer of them. Do not ask about the drawer." Phase 163 record, Stillwater: his house had no room; the owner's choice 3 was "Give Tobit Dree a house to go into at night ... His porch stays his by day." Owner ruling for the scriptorium: roofless, with fourteen desks.

## What was built

**The scriptorium (`lib_scriptorium`).** Outdoor sun, sky and weather overhead (rain falls in), no ceiling, walls to 1.5. Broken rafters, a few whole tie-beams, a fallen beam at the east end, slates, plaster, leaf heaps, ragged wet patches, moss and ivy. Fourteen sloped desks, seven in each of two rows (6 added, 8 converted), each with a stool (upright, tucked, askew or tipped), inkhorns and pulped sheets; one swollen ledger. Both stoves cold. Three windows on the north wall. The shelves from Phase 26 keep working and are covered by oiled canvas. Sable's desk is "by the second window" and is marked only by place: the third desk from the east end, north row (the label says only that someone sat there for years). She is never named.

**Tobit Dree's house at Stillwater (`p178_tobit`).** A 10 by 8 room behind the door at (24,7) on `flume_landing`. Bed, stove, table with ledger and candle, clerk's desk with the drawer of keys (look only; it cannot be opened), shelf of ledgers, rack of lock gear, a cask of oil. Lived in through lived160.

| Who | When (game hour) | What |
|---|---|---|
| Tobit, on the porch | 06:40 to 18:30 | as flume16 left him; door shut and locked |
| Tobit walks in | 18:30 | to the door, lantern lit, door opens, he is hidden |
| Tobit in the house | 18:35 to 19:40 | bowl and mug at the table |
| Tobit | to 21:55 | mug and ledger, seated |
| Tobit | 21:55 | to bed; asleep from 22:00 |
| Tobit | 06:00 to 06:30 | breakfast, then out of the door |

Gating: `LIFE155.reachTime()` (before the Greening, the escape, Part 3 and Part 4). After that he and the door stay exactly as flume16 has them. Buying news from him works inside the house (the quest check is widened for that map only, for the length of the call).

## Pictures (all looked at)

`scriptorium-day.jpg`, `scriptorium-rain.jpg`, `scriptorium-dusk.jpg`, `tobit-house-night.jpg`, `tobit-goes-in-at-dusk.gif` (3.1 MB).

## [PROPOSED] (the books do not give these)

All hours above; the 1.5 wall height and rafter layout; the third-from-the-east placement of Sable's desk; the canvas over the shelves; the colours of damp; the house's size, furniture and the contents of the shelf and gear rack; the green lantern (the Flume's lamps are green); the cold east stove (the Phase 165 test now accepts both stoves cold).

## Open

- `test/rooms165.test.js` was edited: the east stove is no longer lit with rooms178 on.
- The room stays flagged outdoor in memory after you leave until the next load re-applies it.
- Tobit's person appears within half a second of entering the house (his sprite is placed by a 0.5 s tick).
- Standing exactly on a cell edge (x = 8.0) shows a one-pixel dark line in the 3D view; it is the renderer's, and also appears with the switch off.
- `?v=` of rooms178.js in index.html may need a bump.
- The house is a map of its own, so saves of visited maps list it (position and solidity only; nothing transient is saved).

## Suites

rooms178 21/21; rooms165 10/10; rooms162, rooms163, lived160, libraries26, flume16 (93), order158, people156, skin124, r5conservatory59, r5grove31, p13madder, roads15 and surfaces all pass.
