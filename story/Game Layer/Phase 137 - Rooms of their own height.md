# Phase 137: rooms of their own height (record, 4 Dec 2026)

The owner, 30 November: "each ceiling doesn't just have to be at character height it can vary for more depth and to make things more interesting" (ruled that day: ceilings may differ from place to place). HANDOVER item 6 carried the rest: "a roof that changes height from room to room inside one place ... engine work in both views". On 4 December, with Opus 5.5 to hand until Sunday, the owner chose this work ("proceed").

## What the books give

Two places of Book One describe rooms of different height under one roof. Every height below is [PROPOSED]; which room is tall and which is low is the book's.

- **The Cloister of the Lost Choir.** The choir-room "went back forty feet"; "It was a good room ... high and narrow with a barrel ceiling of plastered lath" (MS l. 4678 to 4680). The Aegis, "nine feet of Office ironwork" (l. 4708), stands "against the west wall ... head bowed under the barrel ceiling" (l. 5324). In the game every room of the Cloister was one storey, a person's height, and the Aegis (drawn 1.35 tall) stood up through its ceiling.
- **The Malting, Relief Station Nineteen.** "A long brick range with two kiln-chimneys at the north end" (l. 4874); Pressing Room I "was the old malt-store: whitewashed, clean, well lit by two high windows" (l. 4966); the kiln floor's malt-hoist beam, "oak, ten by ten" (l. 5100); and "The archive was a long low room under the kiln" (l. 5124), which in the game is the Tuning Room.

## What was built

**The engine, both views.** A map may now give any cell its own ceiling height (`map.ceilH`; `GameMap.ceilAt` and `setCeil` in `js/maps.js`; 0 means the map's own `ceilZ`). A map that has one is drawn by the relief walk.
- **Classic** (`js/engine.js`): the walk, which filled each column from the bottom up, now also fills it from the top down where a map has room heights. Each cell's ceiling is drawn at its own height, a wall reaches the ceiling of the room it is seen from, a doorway keeps its own ceiling and its lintel, and where a ceiling steps down the face of the step is drawn (in the map's `ceilEdgeTex`).
- **3D** (`js/r3d21.js`): a ceiling quad per cell at its own height; the face of each step, seen from the taller room; a wall as tall as the tallest ceiling beside it (the lower room's ceiling hides the rest); each face of a lintel up to the ceiling of the room it faces.
- **Read by:** the lights' wall heights (`js/light21.js`), the chandeliers (`js/rigging12.js`, which now also take their drop from the room's height when it changes), and the ceiling marks (`js/sprites21.js`). `js/r3d21.js`'s CPU stand-in for a pixel's depth (`reliefDepth`, used for the markers) still takes a ceiling at the map's one height: in these two places a marker high on a wall may answer as if the ceiling were lower. Left.

**The two places** (`js/rooms137.js`):
- **The Cloister:** the choir-room and the Aegis's alcove at 2.3, under the painted vault; the vestry at 1.2; its door a doorway's height. The chandelier now hangs from the vault.
- **The Malting:** Pressing Room I at 2.4, the clerks' hall at 1.7, registration and the Registrar-General's office at 1.4; the Tuning Room archive and every doorway stay at one storey, "a long low room".

**The switch:** Options, "Rooms of their own height" (`GFX.rooms137`, with its French). Off gives back every room at one storey. It is part of the art, on in every preset; `GFX.plain()` turns it off.

## How "nothing else changed" was checked

- **Classic:** `tools/dev/framehash.js` (new) renders fourteen places with every clock pinned and hashes the frame byte for byte. Run three times on main, eight places gave the same frame every time (the tavern twice, the chapel, the Greenhall, the quarry, the Anchorage, a Pilgrim house, the mill; three of them relief maps). On this branch all eight are byte for byte the same as main's, in two runs. The other six differ between runs on main itself (sun-shaft motes, clocks not pinned) and cannot be compared this way.
- **3D:** `tools/dev/meshhash.js` (new) hashes the static mesh of 24 places, every vertex and index. 22 are identical to main's. The other two are the Cloister and the Malting, as they should be.
- `test/rooms137.test.js` (new, 12 of 12):
  - the data;
  - the choir-room's and the vestry's ceilings at the depths 2.3 and 1.2 give;
  - no row of the view left unfilled, looking along the choir-room, inside the vestry, or across into it from the choir-room;
  - the 3D mesh at both heights;
  - the switch off: the Cloister's frame byte for byte that of the place built with no room heights (each visited once, since a place keeps some state of its own from being visited, on main too);
  - the chandeliers;
  - the Options row with its French.

## Measured

At a quarter of a desk machine's speed, the Classic frame in these two places costs more, because they now take the relief walk: the Cloister's choir-room about 18 ms against 15, the Malting's hall about 18 against 12 (the spread between runs is large). No other place is slower. The 3D view draws a few more quads.

## Pictures (Cinematic)

`screenshots/p137-cloister-choir.jpg` and `-3d`, `p137-cloister-vestry-3d.jpg`, `p137-malting-hall-3d.jpg`, `p137-malting-archive.jpg`, `p137-malting-press-3d.jpg`.

## For the owner

- The heights (2.3, 1.2, 2.4, 1.7, 1.4) are [PROPOSED]: say if a room should be taller or lower.
- More places could take this. The Boar's cellar, Lyra's house ("two rooms and a loft", l. 498), the Catacombs' low passages against their ossuaries. Each would start from its own lines in the books.

## Tests

- `test/rooms137.test.js`: 12/12. It checks the heights in the data, the Classic depth at 2.3 and 1.2 with no unfilled rows, the switch off giving a frame byte-identical to a fresh map, the 3D mesh heights, the chandeliers, the Options row and the French.
- Classic frames: the 8 scenes that are stable across three runs of main are byte-identical on this branch (`tools/dev/framehash.js`).
- 3D meshes: 22 of 24 places are identical to main (`tools/dev/meshhash.js`). The two that changed are the Cloister and the Malting, as intended.
- Full suite: all 242 suites ran in two shards on the branch. `rigging12` had 2 checks that expected the short chandelier picture at the Malting. The clerks' hall is now 1.7 high, so it takes the tall picture, and the test now accepts either one (108/108). Six suites failed under the two-shard load and passed when run alone: air11 64/64, blacksquare96 16/16, flume16 93/93, kit12 75/75, owed98 23/23, net19 52/52.
- Frame cost (throttled Classic): the Cloister is about 18 ms against 15 ms, the Malting hall about 18 ms against 12 ms, and every other place is unchanged.

## Files

`js/maps.js`, `js/engine.js`, `js/r3d21.js`, `js/light21.js`, `js/rigging12.js`, `js/sprites21.js`, `js/rooms137.js` (new), `test/rooms137.test.js` (new), `tools/dev/framehash.js`, `tools/dev/meshhash.js` (new), `tools/i18n/p137-rooms.tsv` (new), `locales/story/fr.json`, `index.html` (version marks and the new script), `sw.js`, the pictures, Vol VIII, HANDOVER, ROADMAP, README.
