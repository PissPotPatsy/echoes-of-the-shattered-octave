# Phase 162: ceilings to the house, windows to the day, and Book Two's rooms (record)

Built 8 Dec 2026, in `js/rooms162.js` (ROOMS162), with small seams in `js/lived160.js` (`HOOKS`, `U`, `CONVERT` and `SUPERSEDED` exported; area-scoped superseding; the window-glass materials 9 to 11 and the `uL160Sky` uniform; `stoveLit`; `own` rooms). Test: `test/rooms162.test.js`. French: `tools/i18n/p162-rooms.tsv`. Pictures: `screenshots/p162/`. Tools: `tools/dev/roomshots.js` (the camera picked for you) and `tools/dev/suites-for.sh` (the suites a change reaches).

**The owner, 8 Dec:** "make the improvements please. lighting through windows is an excellent idea. decide the ceiling heights and shapes by what the building looks like and by how rich or wealthy and handy that person may be. proceed with the roadmap and use the skills available".

**Skills used:**
- octave-phase-cycle (solo, as its new section says for a one-module phase);
- octave-lived-rooms;
- diagnosing-bugs, for the ceiling's z-fighting and the Kestrel's low deck: a picture as the loop, one change at a time;
- skill-creator's improvements, as one card for the two skills.

## 1. Ceilings by building and means

Each room has a house (the `HOUSE` table): what its people could afford and make (`means`, `handy`), and the shape its building gives the ceiling. People are 1.0 tall and the eye is at 0.88. *plate / top* is the height at the eaves or the spring, and at the ridge or the crown.

| Room | Means | Shape | Plate / top | Why |
|---|---|---|---|---|
| `tavern` | modest | flat | as built | an inn with rooms over it; "low black beams" (Book One) |
| `greenhall` | civic | open (boards) | 1.9 / 3.1 | the reed-growers' guildhall, one great room to the roof; "every beam in it was carved ... the length of the tie-beams" (Book One, MS 682) |
| `lyra_house` | modest (handy) | flat | as built | a Cantor's widow's two-storey house, the loft over |
| `orla_house` | modest | flat | as built | a two-storey house in the square |
| `p30_carders` | poor | open (thatch) | 1.12 / 1.9 | the Hollow: one storey, back to back under one long thatch (eaves78 p30_hollow); the poorest in the Reach |
| `p46_house` | rich | coved | 1.38 / 1.65 | the Governor's house: plaster coved to a cornice, a rose for the candles |
| `p46_room` | rich | coved | 1.2 / 1.42 | the aired room, in the Governor's house |
| `p29_cottage` | poor | open (thatch) | 1.15 / 1.95 | a one-storey cottage, shut up |
| `p29_bakery` | modest (handy) | flat | as built | a shop with the baker's rooms over |
| `p29_chandler` | modest | flat | as built | a shop with rooms over |
| `surgery` | well | coved | 1.3 / 1.48 | the physician keeps a plastered room: clean, white, coved |
| `tannery` | work | flat | as built | a jettied workshop, the loft over (eaves78) |
| `mill` | work | flat | as built | the mill's floors over |
| `watchhouse` | civic | flat | as built | the Watch's room, the cells over |
| `chapel` | civic | vault (lime) | 1.55 / 2.45 | a chapel: a limewashed barrel vault on stone ribs |
| `lib_conservatory` | well | coved | 1.42 / 1.62 | the Conservatory's reading room, plastered for the books |
| `lib_bonded` | work | open (boards) | 1.45 / 2.5 | a bonded store: a warehouse, open to its roof |
| `p59_hall` | civic | flat | as built | as built |
| `greenroot_chapel` | civic | flat | as built | as built |
| `p29_barn` | work | open (straw) | 1.6 / 3.3 | the tithe barn: one long room to the thatch, its trusses king-posted |
| `p22_bellwether` | modest | flat | as built | an inn with rooms over (p151_bellrooms) |
| `p29_farmhouse` | well (handy) | flat | as built | the Hursts' two-storey farmhouse; their joists planed and chamfered |
| `p151_cot_cob` | modest (handy) | open (thatch) | 1.18 / 2.0 | Wethercombe: flint and thatch, one storey (eaves82) |
| `p151_cot_hay` | modest | open (thatch) | 1.18 / 2.0 | Wethercombe: flint and thatch, one storey (eaves82) |
| `p151_cot_yeo` | poor | open (thatch) | 1.14 / 1.92 | Wethercombe: flint and thatch, one storey; the poorest of the three |
| `cloister` | civic | flat | as built | as built: "tall dark arched windows" (eaves78) |
| `malting` | work | flat | as built | as built (Phase 137) |
| `lib_moot` | civic | flat | as built | the Moot-house, a floor over |
| `p31_gallery` | civic | flat | as built | the gallery, a floor over |
| `p31_cellar` | work | flat | as built | a cellar |
| `p31_wick` | modest | flat | as built | a marble house, a floor over |
| `p31_renn` | modest | flat | as built | a marble house, a floor over |
| `p146_hut` | work | open (boards) | 1.12 / 1.6 | a plank guard-hut, a lean roof of boards |
| `cantabile_office` | civic | flat | as built | the Harbour's office on the quay, timber-walled: limewashed beams, a floor over |
| `cantabile_chandler` | modest | rock | 1.1 / 1.45 | "a shop cut back into the rock" (Book Two, Part One Ch1-3, 427) |
| `cantabile_widow` | poor | rock | 1.06 / 1.36 | "A room cut into the rock" (Phase 17) |
| `p150_orphans` | poor (handy) | open (driftwood) | 1.15 / 1.95 | Driftwood Cay: a stone house against the rock, roofed with what the sea brings |
| `p16k_kestrel_below` | ship | deck | 1.42 / 1.47 | below the Kestrel's deck: headroom under the beams for a tall man |
| `p50_hold` | ship | deck | 1.34 / 1.39 | the Kestrel's hold, under her deck |

**Shapes:**
- **open:** rafters to a ridge, purlins, wall-plates; collars in a cottage, tie-beams and king-posts in a barn, the Greenhall's carved trusses with their posts; poles not quite straight in a poor house.
- **vault:** a barrel vault on stone ribs.
- **rock:** hewn, low and uneven.
- **deck:** close beams, hanging knees, the hull's frames on the walls.
- **coved:** plaster coved to a cornice, a rose in the Governor's house.

Each cell's own ceiling (the classic renderer's, and the 3D view's under the shape) is set as high as the shape over the whole cell, with a margin, and as high as its neighbours. The 3D view smooths between cells, so a lower value cut through the shape and flickered against it; this was found in the first pictures and fixed.

The way out keeps a doorway's height (1.06). An inner door under an open roof is open to the roof (a black lintel hung there in the first pictures).

**Changed after the first pictures (the owner: "the ceiling in the second image you sent me looks wrong"):**
- The Kestrel's deck was at 1.18 below and 1.1 in the hold, so the beams filled the view like slabs. It is now 1.47 and 1.39, with lighter beams and no carlings.
- The Harbour office's vault sat on plank walls; the office is timber, so it has limewashed beams and joists instead.
- The vault's lime is toned down (it glared).

## 2. Windows and daylight

**How many and what kind, by means:**

| Means | Windows | Kind |
|---|---|---|
| poor | 1 | a shuttered opening, oiled cloth or horn |
| modest | 2 | small square leads |
| well | 3 | diamond quarrels, curtains |
| rich | 4 | tall diamond panes, curtains |
| civic | 3 | tall windows |
| work | 2 | — |
| ship | 2 | round brass scuttles |

**Where:**
- Windows are only in the map's outer ring of walls, never on or beside a door, a hearth (1.25 clear), a shelf, a bed or a board, and always under the ceiling at that wall. They stand at least 2.4 apart.
- Rooms cut into rock and back-to-back rows (`front`) have windows only on the door's wall.
- Windows an earlier phase painted (homes150, governor46, grove31) are kept where they were.

**The book's windows:**
- Marrin Tace's "one window onto the harbour" is at the front of her rock-cut room, and the look-at line moves to it.
- The chandler's "diving-helm in the window" (Book Two, Part One Ch1-3, 427): the helm moves from the back wall onto the sill of his front window, and goes back when the room is undressed.

**Daylight:**
- Each window has a point light 1.35 cells inside: cool by day, warm at dawn and dusk, a little moonlight at night, dimmed in rain and fog. Its strength is set by the window's size.
- The glass shows the sky by the hour (`uL160Sky`). Lead lines are square or diamond, and horn and cloth are mottled.
- The classic renderer has a painted window and the same light.

## 3. Book Two's rooms

**When:** js/cantabile17.js's day, Memoryday the seventh of Ashfall 419: the Kestrel on the Harbour's bench, the Oakhaven farmers ashore. Each room is reachable only in its own session (`own`).

| Room | Who, and when | What |
|---|---|---|
| The Harbour office | The Harbour's hands at the long table, 07:00 to 19:00, about 1.4 h each, tin cups [PROPOSED] | Benches either side of the long table, a slate on it, the ledger and a cup on Oona's desk ("the box under Oona's desk", Book Two, Ch1-3, 57) |
| The chandler's | A customer at his counter, 07:00 to 20:00 | A tin, a candle and a jar on the counter; the helm in the window |
| Marrin Tace's room | Herself (Phase 17) | Her plate and cup on the table laid for one; her chair and "the second chair" with its worn mark; her window |
| Hesper's orphan-house | The children seated at the long tables at 07:00, 12:00 and 18:00, with bowls fetched from the stove (lit: "the stove, and a pot of fish broth"); asleep in their cots at night | Phase 148's standing children at the tables are replaced, by area; the two sick ones in the cots stay |
| The Kestrel below-decks and the hold | The crew as js/kestrel16.js has them | The deck, knees, frames and scuttles; the mess table's tin cups |

**Stillwater Landing** has no rooms to walk into yet: its doors are Phase 157's. Building its interiors is a later phase, in the story's order.

## Lines (9, all [PROPOSED], with French)

- The Harbour's hands (5): the slack, the board and the dues, the cold tea, the farmers on the Mole, the Articles.
- The chandler's customers (4): wick and tar, lamp-oil, the Harbour's receipt, the helm "from the next landing down".
- Looks: windows (5 kinds), the laid table, the second chair, the mess table.

## Cost

About 1,000 to 5,000 more vertices for each room's ceiling, and three to four more point lights. Both are built once, at load. The lights are updated four times a second.

## Tests and suites

**rooms162 (17 checks):**
- every room has a house;
- each shaped ceiling stays under its cells' ceiling, and the way out keeps a doorway's height;
- windows only where allowed, and no more than the means allow;
- the book's windows and the helm, put back on undress;
- daylight at noon at least four times the light at night, and the sky in the glass;
- the Kestrel boarded in Part Three: her deck at least 1.45, her scuttles;
- the Harbour's hands, the chandler's customer, Hesper's children at supper with the cot children kept;
- the switch, nothing saved, no page errors.

**lived160:** taught about shaped ceilings and the Kestrel's flag.

**Run:** see the PR.

## Open for the owner

- Every means, shape and height in the table, above all the Greenhall (open to its carved trusses), the Governor's coved plaster, the Hollow's and Wethercombe's thatch, and Driftwood Cay's driftwood roof.
- The window counts and styles by means; how strong the daylight is.
- Marrin Tace's window style: she is down as `poor`, a shuttered cloth window. Glass would be the other choice.
- The Harbour office: timber with limewashed beams.
- Hesper's meal hours.
- The nine lines.
