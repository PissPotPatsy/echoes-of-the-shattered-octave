# Phase 163: Sol-Luminary's rooms, lived in, and Stillwater's findings (record)

Built 8 Dec 2026, while the owner slept ("work until I either wake up or run out of tokens"), under the standing rules: rooms lived in, the story in order, French, Vol VIII, pictures, merge after CI. The code is `js/rooms163.js` (ROOMS163, data for js/lived160.js and js/rooms162.js), with three changes to `js/rooms162.js` (described below). Test: `test/rooms163.test.js`. French: `tools/i18n/p163-rooms.tsv`. Pictures: `screenshots/p163/`.

**Skills used:** octave-phase-cycle (solo); octave-lived-rooms (the book first, the dump, the HOUSE entry, `tools/dev/roomshots.js`, `tools/dev/suites-for.sh`).

## Where this sits in the story

Book Two's rooms do not end at Port Cantabile. The Kestrel comes up under Sol-Luminary into the Keel Docks, and Kaelen climbs through the Umbral Tiers to the line and the white (Book Two, Part Two, ch. 9 to 12). The game shows these places as of Harvestmonth 419, before the Kestrel's people come (js/whitemile97.js), so the rooms hold the Tiers' own people and never the crew. Stillwater Landing, which the roadmap named, turned out to have no rooms to build.

## Stillwater Landing: findings, nothing built

**What the books give:**
- Vol II: "River port at the Flume's lower lock. Smugglers' town ... The lockkeeper is bribable and sells the same information to six parties."
- Book Three, Part One, 547: Pennick was hired "off the dock at Stillwater Landing".
- No book has a room there.

**What the game has (js/flume16.js):**
- **The lockkeeper's house, door shut by design.** "He does his business on the porch, in the air, where he can see who is listening."
- **The fence's lean-to:** solid.
- **The cooperage:** a walled room on the open map, entered by picking its lock, with no roof.
- **A door into the Bonded Store**, which is already a room (Phase 26, dressed in Phase 160).
- **A strip of barred houses.**
- **Its people:** Phase 157 says they go home to their houses or their boats.

**Nothing is built.** Opening Tobit Dree's house would undo his one character note, and building the cooperage a room of its own would move the stock that saves count on.

**For the owner, three choices:**
1. Leave Stillwater as it is.
2. Give the cooperage a roof by making it its own room. Its stock would move into that room; the saves keep it.
3. Give Tobit Dree a house to go into at night: his drawer of keys, "Do not ask about the drawer" (Phase 16). His porch stays his by day.

## Sol-Luminary's rooms

**Canon (Book Two, Part Two):**
- "the windows painted black and the awnings drawn" (635);
- "shuttered lamps" (741);
- "the hanging houses were full", whole families in hammocks under the walkways (923);
- black cloth sold "by the bolt" (953);
- the gutted house, "a dark room with nothing in it, black walls, a black-painted window" (941);
- the anchor-houses, "squat towers of stone built over the great iron rings" (1243).

**From earlier phases:**
- The Basilica school's "high lancet window of black glass. Nothing comes through it." (Phase 96)
- The Vigil's "small window. Through it, the white peaks" (Phase 96).

**Heights:** all [PROPOSED]; people are 1.0 tall.

| Room | Means | Ceiling | Windows | People |
|---|---|---|---|---|
| A hanging house (`p149_home_a`) | poor | flat, black beams, 1.25 | painted black; no light, none cut | The family sit to the scrubbed table, 06:00 to 22:00, a cup each [PROPOSED]. One sits on a stool at the frame for black cloth. Phase 149's three who stood at the table and the frame are seated now; the father in the hall and the one at the ladder stay. |
| The hold under it (`p149_hold_a`) | work | flat, black beams, 1.15 | none | As Phase 149 left it |
| The crews' berth (`p151_berth`) | work | flat, black beams, 1.25 | none | As Phase 151 left it |
| The gutted house (`p97_gutted`) | poor | bare black beams, 1.25 | the black-painted one | Nobody: the book's "nothing in it" |
| The Seventh Anchor-House (`p95_house`) | civic | a stone vault on ribs, 1.5 / 2.2 | tall windows in the white | As Phase 95 left it |
| The Basilica school (`p96_school`) | civic | a limewashed vault on ribs, 1.6 / 2.4 | the black lancets | The benches and the Cantor's desk in 3D |
| The Abbess's cell (`p96_cell`) | poor, but the window glazed | a low stone vault, 1.3 / 1.62 | her one small window lets the day in | Her cot and desk in 3D |

## Changes to Phase 162's windows

- **Outside walls are found by marching outward.** A wall now counts as outside when every cell from it out to the map's edge is solid, not only when it is in the map's outer ring. Rooms set in a thick mass (the Vigil's cell, the school, the anchor-house) now find their walls. A few Phase 162 rooms with thick outer walls gained a window (the Cordon hut).
- **Painted windows earlier phases left are kept, and black ones stay black.** This covers `_window`, `_lancet` and a sign whose label begins "A window". Any whose label says black, and every window in a room marked `blackout`, is drawn black and lets no light in. A `blackout` room never gets windows cut.
- **`glass`:** a house can have finer or plainer windows than its means (the Vigil's cell).

## Lines

One: the stool at the frame for black cloth.

## Tests and suites

**rooms163 (9 checks):**
- every room dressed;
- the Tiers black, the lancets black, the Vigil's window lit;
- the vaults under the cells' ceiling;
- the family seated with their cups and one at the frame, the others kept, and the house as Phase 149 built it with the switch off;
- French, no flags, no page errors.

**Updated:**
- rooms162: outside walls by marching outward;
- lived160: the gutted house may be almost bare.

**Run:** see the PR.

## Open for the owner

- Stillwater: one of the three choices above.
- The hanging-house family's hours at the table, and the heights and shapes in the table above.
- Whether the anchor-house's windows should let in the Bleach's glare or be shuttered too.
