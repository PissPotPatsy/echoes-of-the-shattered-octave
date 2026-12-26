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

## Correction, 8 Dec 2026 (second pass): the roof came down days ago, not years

Book Four, Part One Ch1-4 (`story/Books/Book Four/Part One Ch1-4.md`), which Phases 166 and 178 had not read for the room:
- 1240-1242: "a long low building of grey stone, roofless now ... its windows narrow"; "The roof was gone. The *Kestrel* had come down through it in Harvestmonth, holed, when they ran from the Office cutter ... The beams had been rotten for years before that."
- 1252: "The scriptorium was on the first floor, at the east end ... A long room with narrow windows down both sides and desks under them in two rows, sloped, with ink-wells cut into their tops. A stove at each end ... the third desk from the east end on the north side ... the stove at the east end, which was lit by the duty-scribe at the second bell."
- 1260-1262: "The beams that had come down when the *Kestrel* came through the roof lay across the desks on the south side, black and soft ... The stoves had not been lit in three years. Somebody had burned something in the east stove, once, long ago, and the ash had lain there in the cold."
- 1514-1628: she reads the Ledger there "in the roofless scriptorium ... in the snow"; later lights "the first fire in that stove in three years" from "the beams that had come down through the roof".

So the "no roof" of Book One 5680 is the Kestrel's doing, a few days before the game reaches the Mausoleum (Part Four, after the cutter chase). The room now looks like fresh breakage, not years of ruin: the old rafters are black and soft; the roof's boards and slates are still on at both ends; a long torn gash between them lets the sky in; the broken ends are pale where they have just split; scraps of canvas and tarred line hang from them (as from a holed airship); three beams lie across the south row of desks with slates on the lids; no moss, no ivy, no leaf mould, only a few fresh autumn leaves and the rain blowing in. Narrow windows down both sides (three north, four south). Ash in the east stove, both stoves out, the strip of embers the stove draws painted out. The book has snow on all this; the game's own weather decides here, so the room shows rain or sun as the day has it [PROPOSED]. Fourteen desks, Sable's, and the shelves under canvas are unchanged. Changed look-lines (desk, east stove, ledger, pulped sheet) and a new gash line are in `tools/i18n/p178-rooms.tsv`. The 178 text below describes the first pass; this section replaces its look.

## Third pass, 8 Dec 2026: wrecked desks, thirty-two readable books, and rot

**Canon (Book Four 1262):** "the beams that had come down ... lay across the desks on the south side, black and soft." The book gives no count and does not say which desks. Book Four's scenes show snow and dry, cracked ink-wells; the owner wants a fresh ruin a few days old with rain blowing in. That difference is noted here and the owner's version is built.

**Wrecked desks [PROPOSED]:** six of the fourteen, all on the south row (x 4.5, 6, 9, 10.5, 12, 13.5 at y 5.6), each destroyed a different way: crushed flat under a rafter; broken in two with pale wood at the break; a slate driven through the lid; on its side with a leg snapped off; one end smashed to the floor; shoved and wedged against the east stove. The south desk at x 7.5 and all eight north desks stay whole. Inkhorns and loose leaves lie round the wrecks, and six books are thrown beside them. Entities are not moved, so saves are safe.

**Violence of the wrecks:** each wreck has jagged pale shards at its breaks and the thing that did it lying on it (a rafter across the split, heaped slates and lead sheet on the crushed desk, an upright slate in the lid, a snapped leg apart from the tipped desk), and a fan of broken slates, laths, splinters, plaster dust and torn lead flashing round it. The hanging ridge length in the gash is pinned at a splintered joint, not floating.

**Books [PROPOSED text, all of it]:** 32 distinct books (`BK` in `js/rooms178.js`): 7 on desk lids, 4 in the book-wells under four desks' lids (one is Sable's desk, never named), 15 in four shelf stacks (hymnals, Synod rulings with the Office's Letter of Absorption, ledgers, kitchen and lending books, the Rule with notes), 6 thrown beside the wrecks. Each has a look-text and one or two pages. They keep to the library's names and timeline (scribes by colour, the House taken into the Office in 416 SR). The Veil's rules appear as written. All lines have French in `tools/i18n/p178-rooms.tsv` (the repo has no TEXT.md; the marker is here and in Vol VIII).

**Rot (in game days only, no wall clock, no random numbers):** days of rot = days since the breach x a rate by exposure: under the hole 2.0, open 1.0, shelf under the gash 0.6, shelf under roof 0.35, closed desk 0.25, thrown on the floor 2.2. Stages by days of rot: under 1.5 whole; 1.5 to 4 damp and cockled; 4 to 7 mould on the page and the 3D book; 7 to 60 words, then lines, go ("[illegible]" style marks, seeded hash so a day gives the same page); 60 or more pulp, look-text unreadable. Loss share is ((days-7)/53)^0.8. Result: a prompt player reads everything; two weeks on, about a fifth is gone; ninety days on, about four fifths. The curve and the rates are [PROPOSED]. Worked out on entering the map and on reading, not per frame.

**Flags:** `r178d` is the breach day, an integer, set when Book Four's breach is first noticed or the room is first entered. `r178c` holds frozen ages of taken books as `"n:tenths,..."`, checked by `/^\d{1,2}:\d{1,5}(,\d{1,2}:\d{1,5})*$/` and ignored if wrong. A taken book keeps the state it was taken in. `GFX.rot178` (default on) turns rot off alone; the Original preset turns the whole pass off, so books stay as they were.

**Latent bug fixed:** the engine drops a map's transient entities when it is left, so the six added desks were lost on re-entry; the loadMap wrapper now rebuilds them (and the books).

**Pictures (Cinematic, all looked at):** `scriptorium-day.jpg`, `scriptorium-wrecks-close.jpg`, `scriptorium-wrecks-east.jpg`, `scriptorium-worst-wreck-from-above.jpg`, `scriptorium-desk-with-books.jpg`, `scriptorium-page-rot-day0-10-40-120.jpg`, `scriptorium-rain.jpg`, `scriptorium-dusk.jpg`, `scriptorium-gash-from-below.jpg`, `scriptorium-east-stove-ash.jpg`. No GIF of the light this time. The earlier second-pass pictures were re-shot.

**Open:** `rooms178.js?v=` bumped to 3 in `index.html`; `test/rooms178.test.js` now 38 checks; rooms178, rooms165, libraries26, order158, lived160 and rooms162 pass.

## What was built

**The scriptorium (`lib_scriptorium`).** Outdoor sun, sky and weather overhead (rain falls in), no ceiling, walls to 1.5; the roof look is as the correction above gives it. Fourteen sloped desks, seven in each of two rows (6 added, 8 converted), each with a stool (upright, tucked, askew or tipped), inkhorns and pulped sheets; one swollen ledger. Both stoves cold, ash in the east one. Narrow windows on both long walls. The shelves from Phase 26 keep working and are covered by oiled canvas. Sable's desk is "by the second window" and is marked only by place: the third desk from the east end, north row (the label says only that someone sat there for years). She is never named.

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

`scriptorium-day.jpg`, `scriptorium-rain.jpg`, `scriptorium-dusk.jpg`, `scriptorium-gash-from-below.jpg`, `scriptorium-east-stove-ash.jpg`, `tobit-house-night.jpg`, `tobit-goes-in-at-dusk.gif` (3.1 MB).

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

## Fourth pass: the roof as one frame, desks in place, rot that starts somewhere (8 Dec, branch p17x-rooms2)

Owner's review: desks looked thrown, a book lay under a leg, supports floated, the roof had gaps between its members, and the rot did not look like rot.

- **The roof is one joined frame** (`openAbove` in `js/rooms178.js`): wall plates on the walls, tie-beams on the plates, rafters from plate to ridge, purlins lying on the rafters, a ridge beam, boards and slate carried by the purlins. Broken members stay fixed at the sound end and end in a splintered stub; a fallen length hangs from its joint with the far end on the floor. Overlap is allowed; gaps are not.
- **Desks stay where they stood** (rotation 0, never more than 3 degrees). The six wrecks are in place: crushed flat, split in a V, a slate through the lid, a caved-in top with books fallen through, a sagged top with one end on the floor, and all four legs snapped with the top flat on the floor. "Tipped" and "wedged" are gone (labels and French replaced). Floor debris is placed only where no leg stands.
- **Checked from the built boxes**, not by eye: every piece is recorded as it is built (`m._r178parts`) and `test/rooms178-frame.js` checks joints (largest gap 0.015 against 0.04), plates on walls, covers on purlins, every loose piece resting on the floor or a surface, nothing under or through a leg, every desk within its cell. Negative controls prove it fails when a member floats, a piece hovers, or a book sits under a leg.
- **Rot starts somewhere.** Each book and page has 2 to 5 seeds of decay chosen by a seeded hash (a corner, the fore-edge or foot, the spine, one or two in the middle). A seed keeps its place for life and grows outward, lobed, with a darker rim and fuzzy edge, tide-lines round the wet; neighbours merge. Words are lost only under a patch (middle patches eat holes, edge patches eat line ends). Wear (dog-ears, grubby fore-edge, crease, thumb-smudge) is fixed per book from day 0. The same seeds draw the 3D cover; a pulped book is a swollen, furred block. Tests: seed positions identical on every day, covered area never shrinks, a lost word is never restored, every lost word lies under a patch.
- Reader layout: each page is a fixed block (`.r178pg`) with a canvas feathered at its edges.
- Pictures in `screenshots/p178/`, re-shot in Cinematic: wide from the door, gash from below, wrecks (close, east, from above), desk with books, dusk, rain, page and 3D book at days 0/10/40/120, three books at day 40, and `scriptorium-page-rot-growing.gif` (day 0 to 120).
- Not changed: in `index.html` on main, mast123.js is not the last script; the order was left as main has it.

## Fifth pass: the building was not cut in half (8 Dec, branch p17x-rooms2)

The owner: "the building looks like it was cut in half ... maybe one of the walls was broken as well as some of the windows if they were in the line that was hit." The earlier gash ran straight across the whole width, so half the roof was gone along a line. A ship coming down through a roof leaves a gash.

**What Book Four says** (`story/Books/Book Four/Part One Ch1-4.md`, l.1238-1262, Vesper at the Veil): "It was a long low building of grey stone, roofless now, on a rise above a frozen pool. Its walls were thick and its windows narrow." / "The roof was gone. The *Kestrel* had come down through it in Harvestmonth, holed, when they ran from the Office cutter with Jory Quill's footprints on the foredeck. The beams had been rotten for years before that." / "A long room with narrow windows down both sides and desks under them in two rows" / "The beams that had come down when the *Kestrel* came through the roof lay across the desks on the south side, black and soft." / "the roof open to the white sky". The book gives: the ship came down through the roof, in Harvestmonth, holed; beams lay across the south-side desks; the windows are narrow and down both sides. It gives no direction, no wall, and no broken glass.

**[PROPOSED]** (not in the book, for the owner): the Kestrel came in at an angle over the north-east eaves and across the roof into the south side, so the hole is a ragged gash along a crash line (north-east eaves at x 13, y 1 to the south side at x 9.4, y 7), widest (about 5 cells across) where the hull struck the south row; about 40 per cent of the roof is gone and 59 per cent stands, boarded, slated and framed. The hull's forward edge went into the north wall at cells 12 and 13 (x 12 to 14): the top courses knocked out in a ragged V down to 0.95 of 1.5, the stones in a spill inside and a scatter outside, the wall plate over it broken in two stubs, the walls either side standing. The two windows the line crosses (north 14.5, south 10.5) are struck: frames twisted and snapped, a few shards left in the lead, glass on sills and floor; the five off the line are whole. The unbroken roof shades the floor and the gash and the wall breach let the sun in (a per-cell shade height the room gives `js/light21.js`).

**Built:** `openAbove` has a crash axis and a width at each depth; each rafter is cut where the torn edge crosses it (a low piece from the plate, a top piece hanging from the ridge, the middle gone), purlins are broken at uneven points, boards and slates are half-bays so the rim is ragged. The joined-frame checker still reports 0 problems (largest joint gap 0.013). `js/rooms162.js` gained a hook (`window.R162_BREAK`) and a struck-window drawing; `js/light21.js` reads an optional `map.shadeTop`. The wall's two cell objects are copies (the originals are put back when the phase is switched off). Tests (`test/rooms178.test.js`): the roof keeps 55 to 80 per cent of its plan; no straight cut edge over 3 cells (2.7); each struck window and the broken wall lie within 1.5 cells of the crash line; the windows off it are whole.

**Open:** `lived160` fails "every room dressed" for `p180_depot` (Phase 180's room, merged from main), not for this phase.

## Sixth pass: where the Kestrel came down, and the torn earth (8 Dec, branch p17x-rooms2)

The owner: "where did the airship crash at? There should be torn up earth as well where it crashed and stopped."

**Where she is (already in the game, not moved).** `js/maps.js` (`buildDeepWoods`, "the crash") puts the Drift-Kestrel "on her side in the willows" at (23.6, 44.8) on the Deep Woods map, with the camp fire, the holed lift-tank, and the deck-plank with two scorched footprints. That is where she stopped, about 32 cells south of the House. The earlier brief had her stopping just beyond the House; the game already has a place, so the torn earth was laid to it.

**What Book Four says** (`story/Books/Book Four/Part One Ch1-4.md`, l.1240-1244, 1262): the House is "a long low building of grey stone, roofless now, on a rise above a frozen pool"; "The *Kestrel* had come down through it in Harvestmonth, holed, when they ran from the Office cutter with Jory Quill's footprints on the foredeck"; "The beams that had come down when the *Kestrel* came through the roof lay across the desks on the south side"; the scriptorium "was on the first floor, at the east end". Nothing in the books says where she lay afterwards.

**[PROPOSED]** (not in the books, for the owner). One line: the scriptorium's own crash axis (in at the north-east of the roof, out toward the south side) carried onto the Deep Woods map by a rotation about its entry point (the House's east end, matching "at the east end") until it points at the Kestrel, and extended to her. Along it:

- **The House, outside** (a solid block on this map, x 21-34, y 3-12; it has no roof to lose, so the gash and the broken wall are seen from inside, in `lib_scriptorium`): the stepped roof at its east end is bitten away in a ragged V, 24 cells lowered by 0.55 to 1.5 each.
- **In the air, then the ground.** The map is only three cells deep north of the House, so she could not have run in along the ground: she clips two tree crowns (a fallen crown lies under each) and first touches the ground south of the graveyard court and the camp lamps. A short scar (about 2 cells), a skip (a few clods), then a gouge that widens and deepens (0.14 to 0.32 down) for about 14 cells, with raised banks, heaps of raw earth, flipped sods, snapped saplings and flattened bracken.
- **Where she stopped:** a hull-shaped hollow under her (about 7 cells long, 3 wide, bowl 0.2 and a keel trench 0.37 down along its middle), the mud churned and glinting where her stern slewed round to the east, two big heaps of earth shoved up against her far end.
- **Marks of being got off her (modest, days old, nothing green):** four stakes with cut lines on the east side, two ballast sacks (one split, sand run out), a snapped spar, a torn length of gasbag cloth, a plank with tar and caulking, boot-prints and two barrow ruts in the mud between the camp and the hull, one scorched place.

**Built:** `js/crash178.js` (new; loaded after `rooms178.js`, before `mast123.js`). The ground is the map's own vertex heights and per-cell floor textures (six new painted tiles: furrow, thrown soil, mud, flattened bracken, scorch, ruts); the heaps, stakes and the rest are eleven painted sprites placed as transient things (never saved; re-stood when the map is entered again). A seeded generator (mulberry32 178), the same every time. Switch: `GFX.crash178` (an art flag; Options "The torn earth"); off, or `GFX.plain()`, every cell, height, slope and roof cell is put back exactly. Nothing is laid unless the Kestrel is on the map. The marks were checked at the Kestrel's own position, so if she is ever moved the whole path follows.

**Tests:** `test/crash178.test.js` (29): the room's axis, the furrow, the roof bite, the hollow and the first touch on one line within tolerance, in order; the hollow downhill of the House and a long way south; the run deepening toward the hull; the hollow longer than wide with a keel trench; nothing floating (and negative controls); nothing changed off the line; the switch and `GFX.plain()` put it back exactly; the same plan every time; no other map touched; French; no errors.

**Pictures** in `screenshots/p178/` (Cinematic): `crash178-1-furrow-to-the-hull.jpg`, `crash178-2-from-the-hollow-looking-back.jpg`, `crash178-3-from-above.jpg` (the camera raised to 6.5), `crash178-4-the-keel-trench.jpg`, `crash178-5-the-houses-bitten-roof.jpg`, `crash178-6-the-crowns-she-took.jpg`.

**Open:** the House cannot be seen clearly from the hollow (about 35 cells; the Woods' haze takes it), so picture 2 shows the line running back toward it, and picture 5 the bitten roof from the east.

## Eighth pass: the earth as a mesh, the House roofed, no floating boards (9 Dec, branch p17x-rooms2)

The owner, looking at each picture: two big dark boards hung on thin black sticks inside the scriptorium; the shattered window was a lattice with a loose slab and a floating cube in it; the furrow was whole-cell square tiles and stepped pyramids; the House from outside was a plain roofless stone block.

**Inside.** The hanging boards are gone (`openAbove`, `js/rooms178.js`). Torn canvas from the hull is now a skirt of ragged fingers, each fixed along its whole top edge to the side of a broken rafter (a stub too short to hang it from gets none), hanging a little outward. `test/rooms178-frame.js` has a new rule: every `sheet` piece has both ends of its top edge on a roof member; `test/rooms178.test.js` plants a sheet with its edge moved off the member and checks it is caught. The shattered window (`drawWindow`, `js/rooms162.js`) is mostly open: jambs, head and sill; torn, bent leading; big jagged shards fixed along the frame and pointing in; one mullion snapped and leaning from the sill to the floor; glass on the sill and floor; nothing in the middle.

**The torn earth, as a mesh** (`js/crash178m.js`, new; `js/crash178.js` reworked). The Deep Woods map has no mesh of its own, so the earth is drawn in one R3D pass over the ground (the same shaders as `lived160`'s, with an earth material whose rim dissolves into the moss in a dither, so no cell shows). A continuous trench: a point at first touch, narrowing almost to nothing where she skipped, widening and deepening toward the hollow, its line wandering, its two sides unlike; banks of different heights; eleven lumpy heaps of different sizes and lean, a lumpy heap at her far end (no pyramid, no stepped block); twenty-two sods turned grass-side down (root-fibre up, green rim), fourteen torn roots standing from the trench wall, a hundred and twenty clods, five puddles in the bed, flattened bracken, the scorched place, barrow ruts and boot-prints (decals that follow the surface). The cell floor tiles and the heap and sod sprites are gone. The ground the player walks is still the map's own heights: each vertex takes half its own change and half the deepest change around it, and the mesh never lies below it. The stakes, sacks, spar, cloth, board, saplings and crowns stay sprites; where the mesh stands above the walked ground they are lifted exactly onto it (`yOff`). In the classic (non-3D) renderer only the heights and the sprites show.

**The House, roofed** (same file). A pitched slate roof over the block (x 21-34, y 3-12): eaves a little over the walls, one ridge, coursed stone gable ends, boards under the slates, a rafter every metre or so, a fascia. Along the same line as the room's gash the roof is torn by one ragged edge (`holeIn` in `crash178.js`): slates gone first, then boards, rafters cut at the edge (a piece fixed at the eaves, a piece hanging from the ridge with a splintered end), the ridge broken in two, the stepped cells below taken down to a floor, charred, with slates and fallen beams on it. The north wall is broken in a V at the entry (cells 31-34 of row 3, lowest at 33, jagged stone left on top) and thirty stones lie spilled on the ground north of it. Everything rests on something: a sod or a clod's lowest corner is in the ground, a root starts inside the trench wall, a stub is fixed to the ridge or the eaves, a beam lies on the floor, a stone on the ground or on a stone.

**Consistent with the books (owner's ruling, 9 Dec 2026: Book Four over Book One's old line).** Book One's new text has the keel take "the ridge of a long black building ... through its rotten roof at the east end, slates and beams going down under her", and the Veil-house "stood with the *Kestrel*'s wound torn through its roof" (ch. 22). So in Harvestmonth 419 the House's roof stands, rotten and broken through at the east end along the crash line; the other rooms are roofed, rotten and sagging, a few slates gone; by Book Four's winter the whole roof is gone (a later state, not drawn). Built: the outside roof sags (the ridge dips between the gables by up to 0.07, the slopes belly toward it, nothing moves at the eaves or gables, so every member still meets the next, and the roof still clears the stepped cells), slates are missing in nine round patches of bare boards off the line, a third of the slates carry moss. `js/rooms165.js` had only a comment built on the old line (it opens no room to the sky; the scriptorium keeps the ceiling it had), now rewritten to the new text; the header of `js/rooms178.js` likewise. The roof is whole except along the line: the other rooms are roofed as in Harvestmonth 419, days after the crash. Book Four's later winter ("The roof was gone") is the scriptorium after weather and rot have taken what the Kestrel left; nothing here contradicts it.

**Tests:** `test/crash178.test.js` (45): the line; no cell tile changed; the skin never below the walked ground, with no gap along the run; the trench continuous, narrowing and widening, its two sides unlike; scar, skip, gouge and heap; lumpy unlike heaps; the hollow and keel; sods root-side up; roots inside the wall; 383 resting pieces all on what they rest on, with two planted floating ones caught; the pitched roof clearing every cell under it; slates gone along the line only; rafters each fixed, the ridge broken in two; the V and its stones; sprites on the surface; switch off and GFX.plain() restore exactly; the same mesh every time.

**Pictures** (`screenshots/p178/`, Cinematic): `scriptorium-broken-wall-inside`, `scriptorium-shattered-window`, `scriptorium-gash-from-below`; `crash178-1-furrow-to-the-hull`, `-2-from-the-hollow-looking-back`, `-3-from-above`, `-4-the-keel-trench`, `-5-the-house-from-the-south-east`, `-6-the-crowns-she-took`, `-7-the-house-from-the-north`, `-8-the-house-east-gable`, `-9-the-hole-in-the-roof` (the old `-5-the-houses-bitten-roof` is replaced).
