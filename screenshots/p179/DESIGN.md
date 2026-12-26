# Phase 179: the Organum, design (stage 1)

8 Dec 2026. The owner's ruling: Design A of the Phase 171 brief (the living city, no keeper fight), the player **a new clerk on his first day**, pipe heights "house-high at the edge, the great ranks rising to four hundred feet, six-hundred-foot giants round the Choir-Hall", and "Spend a lot of time on making it look good. Something that large should be awe inspiring."

Canon is quoted with file and line (B3 P2 = `story/Books/Book Three/Part Two Ch5-8.md`, B4 P2 = `story/Books/Book Four/Part Two Ch5-8.md`, the rest as in `story/Game Layer/Phase 171 notes/`). Everything else is **[PROPOSED]**.

## 1. How the player gets there

- **An extra in its own session**, registered with `EXTRAS17.register({ id: 'organum', ... })` like the Prologue (`js/bell69.js`): its own G, its own save, Book One untouched, open once Book One is finished. Its card says when: **Rootday, 7 Harvestmonth 419** [PROPOSED date].
  - Why that day: Quist "addresses incoming clerks every Rootday since 416: *Every name is a unit.*" (B3 P2:469; Vol VI:237). The Rootdays of Harvestmonth 419 are the 7th, 15th and 23rd (the books' Rootday 17 Ashfall counted back on the 8-day week, lore-A §0).
  - The 7th is three days after the writ of the 4th against the *Drift-Kestrel* (B3 P1:2074), so the writ "has just gone out".
  - It is a fortnight before the Malting raid (Book One Day 17 ≈ 22 Harvestmonth, when Quist is away), and long before everything in §5 of the brief.
- **Who:** a new clerk of the Office of the Catalogue, come in by the west road on his first morning [PROPOSED: his name is the player's own; he carries his letter of appointment]. He walks in by the west gate, through the ranks, to Registry Square, to the Office on the south side.
- **When:** the morning. Lamps lit in the windows, "the even northern grey" (B3 P2:553), held overcast [PROPOSED for Harvestmonth: the books give the grey and the lamps for Ashfall].

## 2. The map plan

Scale: **one unit = six feet** (a person is one unit tall; the engine's eye is at 0.88). So a 600-ft giant is 100 units, a 400-ft rank 67, a house-high pipe 4 to 6. Pipe diameters follow organ scaling (they grow more slowly than the lengths): a giant is about 30 ft across, a 400-ft pipe about 23 ft, a house-high one about 5 ft. "Tall and thin and grey" (B3 P2:507).

The city is a circle about **1,800 feet** in radius [PROPOSED: "a great organ the size of a town", B4 P2:3110], centred on the Choir-Hall. North is up (−y).

### 2a. The west road (map `p179_road`, 270 × 64)
- The road comes east over a low crest and runs down across the low land to the gate. At its west end, by the road, **the waymark, two miles out** (B4 P2:3116, 3204). The first sight of the city is from beside it.
- [PROPOSED, for play] The road is drawn **shortened**: the city wall stands about a third of a mile beyond the waymark (the Choir-Hall about two-thirds), not two miles, so that the walk takes a minute and a half and not forty. The waymark still says two miles. If the owner prefers it true to scale, the city is the same, only farther (about 14 px tall from the stone instead of 40).
- Fields of the low land either side, a few thorn trees, carts on the road (stage 2). The wind from the Woods behind you (B3 P2:507).
- The whole city is drawn from the road at its place, in 3D and in the classic view (§3).

### 2b. The city (map `p179_city`, 400 × 200, the west half of the city to just past the Choir-Hall)
1. **Outside the walls**: the end of the west road, thirty units of ground.
2. **The west gate**: "an arch of grey stone under a short rank of grey pipes" (B4 P2:3206), in a low grey city wall [PROPOSED: the wall].
3. **The keyboard streets** (B3 P2:507; B4 P2:3110 "the way the walkways of an organ-loft run between the pipes"): straight streets east–west every 24 units (144 ft), 8 wide. Every block has **a rank of pipes on its stone chest along one side and a row of houses or offices along the other** [PROPOSED], so every street walks between a rank of pipes and a row of doors, like the keys. A few cross streets north–south.
4. **The lower town** (B3 P3:1235: "three people in the lower town bled from the ears"), just inside the gate: two-storey houses with slate roofs and the hundred-footers and house-high pipes. **The 389 plaque** on a house front on the main street [PROPOSED: where].
5. **Registry Square** (B3 P1:1908–1916; B3 P2:553), 37 × 33 units, grey flags, all four sides grey stone, four storeys, no ornament, a brass plate by every door:
   - **N, the Arbiterium**, with its **mast**: "an iron spire sixty feet high with a mooring-ring at its head and a winch-house at its foot" (B3 P2:523) on its roof, and **a ship moored** [PROPOSED: a Justiciary cutter under the silver scale, B3 P2:21].
   - **W, the Treasury and the Rolls**, two buildings; the main street from the gate comes into the square between them [PROPOSED].
   - **S, the Office of the Catalogue** (the Registrar-General's rooms on the fourth floor, B3 P1:1912): the clerk's place.
   - **E, the Hall of Carriage**: long and grey, three floors, no plate on the plain grey oak door (B3 P1:1916; B3 P2:607). Nothing past Receiving, ever.
   - **SE corner: Ambrose's stall**, the striped awning faded past telling, the copper urn (B3 P2:557, 579).
   - Lanes out at the NE and SE corners, between the Hall and its neighbours [PROPOSED].
6. **The great ranks** east of the square, rising to 400 feet.
7. **The Choir-Hall** [its look PROPOSED; the books give only its steps, B4 P2:3108, and the bellows under it, B3 P2:511], in an open precinct, with **twelve six-hundred-foot giants round it** (B3 P2:893). Its doors stay shut (brief §6: the Choir-Hall's inside is for a later book's time).

Pipe heights by distance from the Choir-Hall, in tiers [PROPOSED numbers on the owner's ruling]: at the wall 24 to 36 ft; the lower town 50 to 100 ft; the middle 100 to 250 ft; round the square 250 to 360 ft; the great ranks 360 to 400 ft; the giants 600 ft. Within a rank the pipes are graded in "flats" and "towers" like an organ's front, and the tiers follow circles round the Choir-Hall with a slow wave, so that **seen from the air they stand in sweeping curved banks** while every street is straight (B3 P2:507).

The pipes: grey metal, soldered seams, bands, a conical foot set in a stone socket on the chest, "narrow mouths cut in their sides near the top, and lead caps" (B3 P2:507). The giants are **open at the top** (B4 P2:3110, "four hundred feet, open at the top", read as the giants over the Choir-Hall) [PROPOSED reconciliation: lead caps on the ranks, open tops on the giants].

Beyond the walkable map the rest of the city (north, south and east) is drawn, not walked: the pipes and the low roofs, so the city is whole from every street and from the road.

## 3. How the engine shows pipes of 400 and 600 feet

- **Collision and the classic world** stay map cells: a pipe stands on its **chest**, a block of cells 1.2 to 4 units high (the stone wind-chest of an organ, standing on end). Houses, offices and the square's four buildings are blocks with their own tops (4.5, 7 and 9.5 units).
- **3D (R3D, `js/r3d21.js`)**: a pass of this module (order 25, as `js/lived160.js` does) draws the pipes as **true cylinders** (24 to 32 sides for the giants), with their feet, seams, bands, mouths and caps, the building fronts (storeys, windows with lamps lit, cornices, brass plates, doors), the slate roofs, the gate's arch and its short rank, the Arbiterium's mast and the moored ship. One static buffer per map, built once; lit by the game's own light (`r3dShade`), so it sits in the same light and fog as everything else.
  - **Distance**: the map's fog would swallow a giant a few hundred units away, and R3D's far plane is about the map's diagonal. The pass shades far pipes with a compressed distance (the haze still grows, slowly, so the far ranks go pale blue-grey like mountains) and keeps them in front of the far plane by remapping their depth beyond 0.8 of it. So from the gate the giants stand three hundred units off, pale and enormous, and from the waymark the whole city is there.
  - **The look up**: R3D's free look reaches about 80°, so at the foot of a giant you can look up its whole height to the open mouth.
- **Classic view (CPU raycaster)**: a post hook (like `js/horizon20.js`'s far town) casts every pipe in view as an analytic cylinder, column by column, with the frame's own depth test, so walls, people and nearer pipes hide it properly. A vertical cylinder's light is the same all down a column, so each column of a pipe is one shade and one strip of bands: about the cost of a wall.
- **Light and fog that sell the scale**: overcast held ("the even northern grey"), haze that grows with distance and is thick near the ground (light21's height fog), the tops of the great ranks paler than their feet, lamps lit amber in every office window against the grey.

## 4. The sound

- **The breath** (B3 P2:507): "a low, vast, continuous breath, every pipe at once, a chord with no top and no bottom, felt in the chest and the teeth". A slow noise bed (wind through mouths: band-passed noise at a few low centres, breathing in long swells) under a soft low chord of many detuned sines across four octaves, with no clear root. Louder and lower by the giants, thinner by the house-high pipes at the edge. On `Audio_` (`js/audio.js`: its context and master; a `hum`-like voice set of our own).
- **The hour chord** (B3 P2:511): on the hour a single great chord swells from the Choir-Hall and every rank, held a few seconds, and dies; heard from the road too. **Every clerk in view looks up from his desk and then down again**: stage 2 (the people).
- Nothing from under the city (brief §5).
- The Score (`js/score.js`): the city's piece is the breath itself; no cue over it [PROPOSED].

## 5. The clerk's day (stage 2, outline)

1. **The road and the gate**: the waymark; the city; through the gate. A proctor at the gate looks at the letter and lets him through [PROPOSED].
2. **The streets**: the way to Registry Square (a signpost or a clerk who points and says nothing). The plaque in the lower town.
3. **Ambrose's coffee** (B3 P2:571–603): black, a little sugar, a thick white cup with a chip on the rim; he never asks his name.
4. **The Office**: the brass plate; the Rootday address: Quist, small as a sparrow, "Every name is a unit" (B3 P2:469; Vol VI:237).
5. **Hester Vell's tea for new clerks** (B3 P2:689; she sits with him and knits, and talks kindly about nothing until his hands stop). [PROPOSED: she comes over from the Hall's second floor to the Office's new clerks' room; the player never goes up the Hall.]
6. **His desk**: ruling a page, "three-quarters of an inch, and a double rule in red" (B3 P2:1119).
7. **The hour chord**: the clerks look up, and down again.
8. **An errand** across the square: a docket to the Receiving counter of the Hall of Carriage, where the woman of forty stamps it in red wax and he goes no farther (B3 P2:615–639).
9. The day ends at the lamps; the extra ends.

Never (brief §1 and §5): the Hall beyond Receiving, the Lock, bin seven, the White Room, anything "under the Organum", Orrin Hale, the cabinet, the Concordance, "seed", "Schedule F", "the lip".

## 7. The Chapel of the Organum (the owner's addition, 8 Dec afternoon)

Canon gives only the name: Book One MS 2345, Ignatius: "The High Patriarch would give a great deal to have you kneel in the Chapel of the Organum." The owner rules it the game's great church of the Pure Note (the Choir-Church's teaching: Series Bible l. 115; the Church: l. 246). Everything below but the name is **[PROPOSED]** on his ruling.

- **Site**: the lower town, on the south side of the main street, between the cross streets at x 64 and 112: its close runs from the main street to the next keyboard street south (the street between is not cut there). The chapel stands back from the main street behind a small forecourt, its door on the north. It is the oldest thing in the city: **older than the pipes**, so the ranks round it are the low ones of the lower town and it stands over them, a massive grey hulk with walls sixty feet high and a glass roof rising to a hundred.
- **The building**: nave and aisles north–south, 25 × 30 units (150 × 180 ft), walls of huge old blocks, darker and more weathered than the Office's grey, deep buttresses, a round-headed door, no tower (the city's towers are pipes). **The whole roof is stained glass**, a steep pitched roof of glass on ribs of steel and copper (the copper gone green in streaks), drawn as true geometry with the panels glowing from inside at night.
- **The glass tells the Church's own story**, in ranks of panels up both slopes of the roof, each readable up close (Use on a panel from inside: its look-text, with French):
  1. the celestial Architects pinning reality to eight stone Spires;
  2. each Spire singing one law (eight panels, one a law: Growth, Heat, Mass, Time, Light, Velocity, Memory, Decay, in the Church's figures);
  3. the Iron Synod as the Spires' rightful steward;
  4. Aether-Glass as the Light's generous surplus, harvested as a gift;
  5. dissonance as sin, and the catechism ("Q. What is holiness? A. One note, held without end. Q. What is sin? A. The second note.", Series Bible l. 117–120);
  6. the Synod founded at the Organum, 0 SR (Series Bible l. 179);
  7. the Glass Coronation, c. 120 SR (l. 180);
  8. the Pure Note and unison ("One Note. One Law. One Hand.", l. 122).
  Nothing from the truth beneath (Part III): no Choristers, no throats, no eight gods asking, no Rest, nothing under the Organum, no Rite of 411–412.
- **The light**: on a sunny day the sun comes through the glass and lays its colours on the floor, the pews and the people, moving with the sun; on the Organum's usual grey days the colours are dim and cool. In 3D a pass reads the frame's depth, finds each lit point's way to the sun through the roof, and adds the glass's colour there (and faint coloured shafts in the air); classic view: coloured pools laid on the floor from the same roof. Off in Original; Low: the pools only, no shafts.
- **Inside**: its own map (`p179_chapel`), pews in two blocks, an altar of plain stone under a great glass rose at the south end [PROPOSED], candles, people at prayer at the hours that fit (stage 2 for the people).

## 6. Switches, presets, saves

- The extra and its art run only inside the extra's own session; Book One never sees them.
- GFX flag `organum179` (Options, "The Organum's pipes in 3D"): off, the 3D pass and the classic hook draw nothing extra (the cells alone). Original and Low: the classic hook draws flat-shaded pipes without bands, the far city thinner.
- Nothing saved but the extra's own small flags (stage 2).

## 8. Stage 1 as built (8 Dec 2026)

- `js/organum179.js`: the plan (1,458 pipes in all, 258 of them on the walkable map; 920 buildings), the three maps, the R3D pass (instanced cylinders, facades, roofs, wall ring and gate arch, the Choir-Hall drum, the mast and the cutter, the grey sky on grey days, height haze), the Chapel (inside map, sixteen painted lights, the coloured light pass with pools and shafts, Use under the glass reads the panel), and the classic-view hook (analytic cylinders, about 3 ms for 900 pipes in view at 640 px: over the 1 ms aim, classic only; to be cut in stage 2).
- The extra is registered (`organum`) and starts on the west road; the road's east end walks into the city, the city's west edge back to the road; the Chapel's door in and out.
- Pictures: `p179-*.jpg` here (Cinematic, 3D on; `p179-classic-square.jpg` the classic view), `p179-walk-gate-to-square.gif`, `p179-chapel-light-moving.gif` (9h to 16h, clear). Taken with `shoot.js`.
- Not yet: the people and the clerk's day, the sound, the Options switch row, the French, the test, the record (stage 2).
