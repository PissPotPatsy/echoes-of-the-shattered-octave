# Phase 180: the Valley of Velocity (record)

8 December 2026. The owner chose Design A of the Phase 171 brief (§6): the Valley as it stands, no keeper. "Spend a lot of time on making it look good."

Module: `js/valley180.js`. Test: `test/valley180.test.js` (43 checks). French: `tools/i18n/p180-valley.tsv` (92 pairs). Pictures: `screenshots/p180/`.

## 1. How the player gets there

The player comes in an extra of its own, set in Harvestmonth 419. On foot, the player comes down off the foothills of the Heights onto the Combe.

Why not a road from an existing place:
- Sol-Luminary is not an extra. It is reached in the Book One session, after the coda, by the Kestrel's map table (`KESTREL16.addFar`, `js/heights92.js`).
- None of the Heights' maps is in the foothills. The Umbral Tiers, the Anchorage, the Pilgrim Chain, the Chalk Cliffs, the Vigil, the school, the black square and the White Mile are all on Mount Lumina or in the city.
- The flight south already crosses the Valley in the air (`js/air93.js`, `south()`).
- A road would need the Kestrel. In Harvestmonth the Kestrel is a fugitive under the writ, so a road would break the books.

So the extra is registered with `EXTRAS17` (id `valley`, tag "An extra · Harvestmonth 419").
- It opens like the other extras: once Book One is truly finished.
- It is set on the eleventh of Harvestmonth (G.day 5) at half past three [PROPOSED]. That is before the Dread Arbiter's column takes the Tramway (Day 17) and long before 15 Ashfall.
- You leave by going back up the path into the foothills, or with "Leave the extra".

## 2. Canon (Book Three, Part One, ch. 1)

| Line | What the book gives | Built |
|---|---|---|
| 9–11 | "VELOCITY CORDON. In the Valley, what is still stays still, and what is moving goes on getting faster. Nobody can tell which a thing is until it is one or the other. Do not throw anything. Do not stand in front of anything you have thrown. Do not fire." On "the old Tramway gate at Hob's Cutting, painted over three times and still legible" | Painted on the gate, with three older coats showing through. It is the extra's first card. |
| 39 | "the long ridge called the Combe ... a cleft in the country eleven miles long, two across at its widest and less than one at its eastern end, running east and west. Its floor was green ... across its eastern end, from wall to wall on forty arches of grey stone, ran the Iron Tramway" | The arrival card, word for word (the book writes it as "you"). |
| 41 | "Nothing had run on them since 398 ... a single car of the Inland Express with its passengers, standing on the viaduct" | The car, and rusted rails with grass standing between the sleepers. |
| 45 | "five hours to walk a mile, because nobody hurried in the Valley"; Doyle's stone "rolling, getting faster ... then a hole had appeared in the far wall, and a minute later they had heard it" | The slow walk; the thrown stone. |
| 49 | "silver-grey under the stars, from the floor to perhaps a thousand feet ... a curtain of glass beads" | The curtain, up to about 1,000 ft (measured: 1,001). |
| 55, 107, 109 | "lamps along its side, and they were lit ... the flame had stood still"; "green-lacquered wood and brass with the Tramway Company's crest on its flank"; "They had their hats on. A woman had a child on her knee. A man was half-way out of his seat with his hand up to the luggage rack ... all looking out of the windows at the rain" | Built in 3D: the woman and child and the reaching man are in the third and fourth bays. |
| 95–97 | the rain "met"; a drop "running faster than water should ... off the edge ... like a struck spark, with a tiny thin whine" | Drops you walk into at the edge burst and run off, faster and faster, with a thin rising whine. |
| 113 | "Don't look at them. It's the Valley. They're not looking at you." | The car's third look. |
| 123, 303 | the embankment at "the north end of the viaduct, where the Tramway came off the last arch onto the solid ground of the Valley's wall" | Built. |
| 145, 147 | "the sound came after, a long way after"; the ball drew "a line of white straight up the curtain like a needle drawn through wet silk" | Sound arrives late. A stone thrown into the rain leaves a line of burst drops. |
| 307 | "a hundred and forty feet high at the crown and eighty wide between the piers" | 139 ft and 80 ft (measured). |
| 339 | "a little river ... stood still for twenty-one years in a long silver ribbon with its ripples on it like a drawing of a river"; the 29th and 30th piers | The river passes under the thirtieth arch from the embankment. |
| 467, 475 | the head-wall at the west end, the Saddle; "a single spark of cold blue light on its crest where the spire-root stood" | Eleven miles off, steady and blue, brighter at night. |
| Part Two, 133 | "the Justiciary depot at Hob's Cutting" | The depot. |
| Part Two, 27 | the Justiciary: "Black coats. Silver at the collar. The long-barrelled carbines ... bayonets folded back along the stock" | The troopers. |

**Never here** (Phase 171 §5): guns on the embankment, the Kestrel, Pennick, the crate, the column, anyone falling, the Express moving, and the curtain crossed. No keeper. The test checks that the maps hold nobody of the later books and no guns.

## 3. [PROPOSED] (what the book does not give)

**Scale.** A cell is about 9.7 ft; a height unit is 6 ft.
- The deck is 148 ft over the floor.
- Piers are 18 ft thick, the arch a semicircle, the trackbed 31 ft between the parapets, with double track.
- The car is 76 ft long, with eleven windows a side.

**The lie of the land.**
- The Combe is the ridge closing the east end, crest about 240 ft above the deck.
- Its path runs north to the old Tramway road on the north rim.
- Hob's Cutting goes through the rim's shoulder at the north end of the line, beside the embankment.
- The depot stands on a yard cut into the rim.
- The rails north of the gate are bright: the Tramway still runs up to the Cutting.

**The curtain.**
- It is a band astride the viaduct, not a wall across the whole Valley: about 72 cells (some 700 ft) thick, x −10 to 62 with ragged sides, running from the middle of the car south to the south wall (224 cells, about 2,200 ft; the Valley is less than a mile across here). There is clear air on either side of it. From the Combe it reads as a grey-silver veil hanging across the Valley's east end.
- Its north face is near-vertical and ragged. It crosses the deck at the middle of the car, so the car's north end stands just out of the rain and you can stand abreast of its windows.
- The river's course outside the thirtieth arch and the river gorge out through the Combe's south end are also [PROPOSED].

**The Valley's law on the walker.**
- Past the gate you walk at a slow walk (about 1.25 cells a second).
- If you keep walking, it creeps faster by itself (up to +45%). When you stand still, it stops.
- You stop at the curtain's edge: "Beyond here the drops stand as thick as a hedge".

**The stone.** Uses the game's own throw (O, a skipping stone; three in your pack, more in the ballast).
- In the Valley's zone (past the gate) it flies, gains 42% a second, lands, and rolls on faster.
- It holes the first rise steeper than a gentle slope, or any pier it meets, and goes on through.
- Its sound arrives 3 s plus the distance at 22 cells a second ("a minute" in the book; compressed here).
- It never comes back at you. Out of the zone, a throw is the game's own distraction.

**People.**
- The trooper at the gate and his four lines, the depot's room and its contents, the duty board, the carbine rack.
- The trooper's tale of Fenwick Halt, the passengers' looks, and the car's letterboard (INLAND EXPRESS).
- All the short labels.

**Old fields.** Copses and hedgerows gone wild along the lines of fields nobody has worked since 398.

## 4. What was built

**Map p180_valley (124 × 290).**
- The map's relief is the ground: the Combe, the rim, the cutting, the embankment, the floor and the north wall.
- A walk mask keeps you on:
  - the Combe path,
  - the rim road,
  - the yard,
  - the cutting,
  - the wicket,
  - the embankment,
  - the trackbed (cells 23–25) to y 261.
- The deck holds you at its height whichever renderer draws it (`groundAt`).

**The two renderers.**
- **The classic view** has a solid deck with parapet walls and painted pictures of the car and the rain.
- **The 3D view** (`R3D.extendMesh`) gets the valley floor under the viaduct, and builds:
  - the forty arches: soffits, voussoir rings, spandrels, battered piers on plinths, impost bands, abutments with wing walls;
  - the string course, the parapets with coping, the trackbed and four rails;
  - the river ribbon, up to 720 trees (five-sided crowns), and the depot's slate roof and chimney;
  - the gate posts;
  - the country past the map's edges in three rings to the head-wall.
- It drops what the classic view needs and the 3D view replaces (`t_p180_vside`, `t_p180_gateblk`, the apron).
- It keeps the map's own relief only where you can walk or see it close (6-cell blocks within two of the walk mask, off the deck). Everything else is drawn by the rings, which are coarser: 6 cells, then 30, then 120.
- It builds in two stages. The first frame gets the near country only. The far rings, the far river and the trees follow 30 ms after the first frame (`VALLEY180.LAZY`).

**Pass `valley180` (order 24).**
- The Express: green lacquer, brass beading, the crest and letterboard. Inside: plush seats, racks, standing lamp flames, and fourteen passengers.
- The gate leaves with the notice, and the open wicket.
- The yard's pump, handcart and stacked sleepers.

**Pass `valley180-rain` (order 36).**
- The curtain: world-fixed sheets in a shader, across and along the band, fading out at its ragged sides. Far off they add up to a veil. Near you they are clear: they thicken from about 6 cells out into a soft silver haze with distance. Down the band's length the cross-sheets thin out past its first 25 to 110 cells, so they do not stack into a shaft of light; from the rim road and the Combe they stay whole.
- The beads catch the light: silver by day, the sunset's colours at dusk, faint by night (`rainLight`).
- Inside the band, each drop is a glass bead ("a curtain of glass beads", l.49): round, nearly clear, with the world upside down inside it (dark above, the sky's light below), a dark rim, a bright highlight up and to the left and a small caustic opposite. They are point sprites on a world-fixed lattice round you (0.9 cells apart, a bead at about two nodes in five; nothing per drop on the CPU). Near you they are large, up to 16 px; with distance they get smaller and fainter, then haze. They hang still, with no drift. You see the car, the hills and the sky clearly through them.
- The fringe beads at the edge, which burst when you walk into them, use the same glass and are as sparse (a lattice of 0.62 cells). You walk among them up to the stop at the curtain's face.
- The car's lamps light the drops around it, more at night.
- The nearest drops one by one; burst drops running away; the stone, its line of dust, the white line through the rain, the holes; the spire-root's spark.
- The painted panorama ridges are off for this map (its own walls are the horizon).

**Map p180_depot.** The barrack room is lived in through `js/lived160.js` (ROOMS/ROLES):
- a table with a trooper writing the ledger, round the clock;
- five cots with sleepers by night;
- the stove;
- the carbine rack, the duty board, coats on pegs.

## 5. Who and when

| Where | Who | Hours |
|---|---|---|
| The gate | one Justiciary trooper (one of the three shifts, Phase 161's ruling) | always |
| The depot's table | one trooper with the ledger | round the clock, eight-hour sittings |
| The cots | sleepers | by night (Phase 160's rule for households) |
| The car | fourteen passengers | since the morning of 398 |

## 6. Lines

92 strings, every one with its French in `tools/i18n/p180-valley.tsv`, merged into `locales/story/fr.json`:
- la Vallée de la Vélocité, le Tramway de Fer, Moisson;
- la Justiciarie, la racine de flèche, la Selle [PROPOSED terms].

The canon lines are kept word for word; the arrival is in the book's own second person.

## 7. Pictures (Cinematic, 3D renderer on)

| File | What it shows |
|---|---|
| `180-combe-day.jpg` | From the Combe by day, down the Valley: the curtain as a grey-silver veil over the east end, clear air beyond it, the viaduct with the car, the river, the head-wall. |
| `180-combe-dusk.jpg` | The same at sundown: the veil takes the sunset's colours. |
| `180-combe-night.jpg` | The same at night: "silver-grey under the stars", the car lit, the viaduct black on the grey. |
| `180-viaduct-express.jpg` | From the rim road: the forty arches marching into the rain, the car at the far end. |
| `180-deck.jpg` | The trackbed toward the car and the rain at dusk. |
| `180-rain-close.jpg` | At the rain's edge beside the car: passengers in their hats, lamps, beads hanging in rows, lit by them. |
| `180-train-rain.jpg` | The train through the rain by day, softened by the beads. |
| `180-in-band-day.jpg` | Among the beads at the curtain's face, looking along the car, by day. |
| `180-in-band-dusk.jpg` | The same at dusk. |
| `180-night.jpg` | The car at night. |
| `180-river.jpg` | Over the parapet, the still silver river with its ripples. |
| `180-notice.jpg` | The notice on the gate. |
| `180-yard.jpg` | The depot's yard. |
| `180-depot.jpg` | Inside the depot. |
| `180-walk.gif` | Walking the trackbed to the car and into the edge of the rain. |
| `180-stone.gif` | A stone thrown off the viaduct: it lands, rolls on, faster, and draws its line of dust. |

## 8. Measured

- **Weight** (`/tmp` harness on this machine's software renderer, two cores, Cinematic; same views before and after):

| | Before | After |
|---|---|---|
| 3D mesh at the first frame | 619,150 triangles (623,572 vertices), built in 1,429 ms | 68,110 triangles, built in 509 ms |
| 3D mesh after the lazy build | (none) | 100,574 triangles (124,210 vertices), built in 356 ms, after the first frame |
| Starting the extra to the first frame | 3,906 ms, of which the first frame was 2,812 ms | 2,447 ms, of which the first frame was 1,399 ms |
| Frame from the Combe / on the deck / at the rain's edge | 8.5 / 10.7 / 10.5 ms | 2.9 / 6.3 / 4.1 ms; with the glass beads (`?v=3`) 3.5 / 4.7 / 4.0 ms, against 5.8 / 5.8 / 4.5 ms for `?v=2` measured in the same run |

  How: the map's relief is kept only near the walk (above); coarser rings and skirts; trees capped at 720 with five-sided crowns; vertices shared; the rain's near beads are shader points, not buffers; the far parts are built after the first frame. The arches were already one merged mesh. The test holds the full mesh at 60,000 to 150,000 triangles.
- **Per frame:** the game's whole update with the Valley running took 0.76 ms in the test. The module's own work per frame is the walk check, any stones and dust, and the burst drops. The car mesh, the sheets and the near drops are static buffers, so there is nothing per entity per frame.
- **Determinism and saves:** hashes only; nothing visual uses `Math.random`. The save holds only `p180_seen` and `p180_thrown`.

## 9. Suites

- `test/valley180.test.js` — 43 passed. New since the first report: the band has clear air on either side; the first frame builds only the near country and the full mesh stays under 150,000 triangles; every extra starts in its own place with the opening put away.
- `test/order158.test.js` — 12 passed.
- `test/extras17.test.js`, `test/prologue17.test.js`, `test/cantabile17.test.js` (40), `test/longnight17.test.js` (68), `test/bell69.test.js`, `test/thread70.test.js`, `test/rift100.test.js`, `test/sol149.test.js` (18) — all passed.

## 10. Open, for the owner

1. **Fixed: the game's opening no longer plays when an extra starts.** `js/cinematic24.js` wraps `startGame`, and `js/extras17.js`'s `freshSession` hid only the old intro scroll, so the opening ran on and ended in Oakhaven. `freshSession` now puts it away as a skip (one line, for every extra), and this module's own workaround is gone.
2. **The Vol VIII entry** is not written. It is a shared file; the caller can add it from this record.
3. **The deck casts no shadow** on the valley floor in the 3D view. The 3D lighting's shadows come from the map's heights, and under the viaduct those are the floor.
4. **The car's ends** are lit as its west flank, a shade darker: the engine's occlusion along y reads the deck and turned them black. At night they are still nearly black.
5. **Phone timings** above are from this machine's software renderer, not the owner's Moto G Power.
6. **The passengers are block figures** in the game's pixel style.
7. **The depot's sleepers lie only at night** (Phase 160's household rule), not round the clock as the troopers' three shifts would have it.
