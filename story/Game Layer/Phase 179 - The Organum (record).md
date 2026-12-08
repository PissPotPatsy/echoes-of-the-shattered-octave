# Phase 179: the Organum (record)

8 Dec 2026. Design A of the Phase 171 brief, as ruled: the living city, no keeper fight, the player **a new clerk on his first day**; pipe heights house-high at the edge, great ranks to 400 ft, 600-ft giants round the Choir-Hall; "Spend a lot of time on making it look good." The owner's addition the same afternoon: **the Chapel of the Organum**. Design: `screenshots/p179/DESIGN.md`. Module: `js/organum179.js`. Test: `test/organum179.test.js`. French: `tools/i18n/p179-organum.tsv` (85 lines).

## 1. Canon (with lines)

- "The towers were pipes. ... Hundreds of them, rising out of the low grey sprawl of the city in ranks, like the pipes of an organ standing on end. Tall and thin and grey, with narrow mouths cut in their sides near the top, and lead caps. Some were a hundred feet high and some were six hundred. They stood in rows, in tiers, in sweeping curved banks ... The streets ran between them in straight lines, laid out like the ranks of a keyboard." (B3 P2:507)
- "from the little ones at the edge no higher than a house to the great ones at the centre over the Choir-Hall, four hundred feet, open at the top" (B4 P2:3110); "the six-hundred-foot giants round the Choir-Hall" (B3 P2:893).
- The breath and the hour: "A low, vast, continuous breath ... a chord with no top and no bottom" (B3 P2:507); "Every hour, on the hour ... every clerk in every office in the Organum looked up from his desk and then down again." (B3 P2:511)
- The west road and gate: "a waymark on the west road, two miles out" (B4 P2:3116); "an arch of grey stone under a short rank of grey pipes" (B4 P2:3206).
- Registry Square: four sides, grey, four storeys, no ornament, a brass plate by every door; clerks in twos and threes who do not talk; lamps lit at the eighth hour (B3 P1:1908-1916; P2:553-557). The Arbiterium's mast (P2:523). Ambrose (P2:557, 571-603). The Hall of Carriage, no plate (P1:1916, P2:607); Receiving: the counter like a bank's, the crates, the red-wax stamp, the woman of forty (P2:615-639).
- Quist: "Every name is a unit" every Rootday (B3 P2:469; Vol VI:237); his look (P2:997, 1003, 1023). Hester Vell's tea for new clerks (P2:689). The page ruled "three-quarters of an inch, and a double rule in red" (P2:1119).
- The 389 Edict: "the city played for nine hours and three people in the lower town bled from the ears" (B3 P3:1235).
- The Chapel of the Organum: the name only (Book One MS 2345). The Church's teaching on the glass: Series Bible l. 115, 117-122; 0 SR and c. 120 SR: l. 179-180.

## 2. [PROPOSED] (everything else)

- The date: **Rootday, 7 Harvestmonth 419** (three days after the writ of the 4th; a fortnight before the Malting raid).
- The scale (one unit = six feet), the city's radius (about 1,800 ft), the plan (keyboard streets every 144 ft, a rank on its stone chest along one side of every block and houses or offices along the other), the tiers' heights between the owner's three, the organ rhythm (mitred towers of three and V and inverted-V flats, mirrored about the main axis so the skyline is one instrument), pipe diameters by organ scaling, the mouths facing west into the wind from the Woods, the lead caps on the ranks and the open tops on the giants (reconciling B3 and B4).
- The west road shortened (the waymark still says two miles), its walkers; the proctor at the gate; the plaque's place and words; the Treasury and the Rolls as two buildings either side of the main street; lanes at the square's NE and SE corners; the cutter at the mast; the Choir-Hall's drum and roof; the flocks round the giants; the grey sky, the cloud base the giants pierce, the mist in the lower town; lamps by the hour.
- The clerk's day: the order of the scenes, the eleven new clerks, Hester coming to the Office's new clerks, the docket errand, the end at the lamps.
- **The Chapel** (the owner's addition): the oldest building in the city; a hall church of nave and aisles under one pointed vault of stained glass on a lattice of steel ribs with green copper bosses; clustered piers and pointed arcades; an apse with lancets, choir stalls and the altar; over it a great bronze tuning bar instead of a cross. Sixteen lancets: the doctrine (east) and the eight Spires (west), each a medieval-composed window (foliage border, medallion, figures with painted faces and folds, painted scroll), cut into irregular leaded pieces of streaky glass. The sun's colours move on the floor, piers, pews and people in 3D; dim and cool on grey days.

## 3. What was built

- Three outdoor/indoor maps in the extra's own session (`p179_road` 270 x 64, `p179_city` 400 x 200, `p179_chapel` 33 x 36) and the Hall's Receiving room (`p179_recv`), built only when the extra starts. 1,686 pipes in all (284 on the walkable map).
- 3D (R3D pass, order 26): instanced cylinders with feet, bands, seams, mouths, lead caps or open tops; facades with storeys, lamps, doors and brass plates; pitched slate roofs; the wall ring and the gate's arch; the Choir-Hall; the mast and cutter; Ambrose's stall; the waymark; the birds; the grey sky on grey days; haze, cloud base and mist. Far geometry kept in front of the far plane by a compressed depth.
- The Chapel's light pass (order 45): reads the frame's depth, finds each point's way to the sun through the vault, lifts it by the glass's colour, and adds faint shafts. Off in Original; no shafts in Low.
- Classic view: an analytic cylinder per pipe, near ones first, rows already covered skipped, one colour set per column: **0.8-1.8 ms** (min of eight frames, four views; Cinematic scale 2).
- People (transient): clerks in twos and threes on the main street and round the square, proctors, the gate's proctor, Ambrose, travellers on the road, people at prayer (more at the morning and evening offices), a priest at the altar rail, the counter clerk and the clerks at their desks in Receiving. On the hour the clerks stop; the hour chord sounds.
- Sound: the breath (four band-passed noise bands breathing slowly) under a soft many-voiced chord; the hour chord swells for seven seconds on the hour (a whole city at full, quieter on the road and indoors).
- Options row "The Organum in 3D" (`GFX.organum179`): off, the pass and the hook draw nothing extra.

## 4. Never (brief §1, §5), checked by the test

No Hall beyond Receiving (the stair is shut; no portal past the counter), no Lock, no bin seven, no Sorting, no Concordance, no White Room, nothing under the Organum, no Orrin, no seed, no Schedule F, no lip. The crates' murmur is only "like voices a long way off".

## 5. Pictures (Cinematic, 3D on)

`screenshots/p179/`: road waymark and near (with `-before` from stage 1), road at low sun, gate, street, square, square with people, square at dusk, the mast, Ambrose, the Choir-Hall, the giants from below, Receiving, classic view; the Chapel from outside, nave, sun, grey, glass close, apse (with `-before`); GIFs: the walk from the gate into the square, the coloured light moving 8h to 17h.

## 6. Suites

`organum179` all pass; `order158` 12/12; `extras17` passes. Book One builds no Organum map.

## 7. Open, for the owner

- The road is shortened; true two miles would make the first sight smaller.
- About 1,700 pipes: **ruled 8 Dec, kept; the books now say "seventeen hundred".**
- The people glide (no walk frames for the recoloured clerks); the clerks do not yet look up as figures, the message says so.
- The Chapel's classic view has no coloured pools; the Office's interior is told in cards, not walked.

## 8. Stage 3, the look (8 Dec 2026, evening)

- **The apse mural and the statue** (the owner: "a massive mural that point to the epitome of the religious order and perhaps a large statue attached to the wall in the very center with the mural point to and radiating off of it"). All [PROPOSED], the Church's own telling (Series Bible l. 115, 117-122, 244, 246): the whole apse wall and half-dome painted; at the centre on a corbel a white statue of a celestial Architect, robed and faceless under its hood, holding a gilded Spire point-down as though pinning it to the world, before a blue mandorla with a gold rim; gold rays radiating from it to every edge; the eight Spires on clouds round it, each singing its law as a ray of colour into the Architect's hands; rank on rank of choristers in unison below; the Synod as steward at either hand; the nine crowned of the Glass Court kneeling at the ends, blue glass hearts (one a child: the Boy-King, SB:244); ONE NOTE · ONE LAW · ONE HAND round the dome. Lit brighter and warmer on clear hours, by a row of fifteen candles at its foot on grey ones. Look text and French for the statue and five parts. The bronze bar over the altar is gone: with the statue's Spire it read as a cross.
- **The vault**: every bay above the lancets a jewelled window in tiers (quatrefoils and roundels of ruby and gold on deep blue or green, a quarry border), the crown blue with gold stars; the light pass softened.
- **The nave's stone**: a dressed ashlar with bevelled joints, carved capitals on every pier (astragal, a stepped bell, foliate shafts, abacus), a string course and a blind arcade on the aisle walls.
- **The first sight**: the road comes over a rise of 240 ft [PROPOSED] two miles out, so the walled city lies spread below on its plain; organ flats deeper in their V's so the mitred towers stand out; far pipes paler and bluer; the road's cloud lighter so the giants' bodies show. **Scale, measured with R3D's own projection**: from the gate a one-unit person at the gate is 6.4 px and the nearest giant 52.7 px at twelve times the distance (100 x 24/282 = 8.5 expected, 8.2 drawn); from the road 1.6 px and 42.5 px (expected ratio 26, drawn 26.6). The scale is true; the city reads small from the rise because it is 0.6 mile off.
- **The square**: window reveals and sills, a plain cornice and a string course on every office front, larger brass plates; pictures nearer the clerks at eye height.
- Pictures: `-stage2` copies are the before; `p179-road-rise`, `-road-rise-sun`, `-chapel-from-door`, `-from-door-grey`, `-chapel-mural`, `-chapel-aisle` new.

## 9. Stage 4, the look (8 Dec 2026, night)

- **The vault tells the story.** Over every bay, across the whole vault from eave to eave, a leaded frieze of its own, read from the door to the apse [PROPOSED scenes, the Church's telling: Series Bible l. 115, 117-122, 179-180, 244, 248]: I the Architects over the world they made; II the Octave, eight Spires singing; III the Synod raising the first pipes; IV the stewards of the Spires; V the Law given; VI the surplus of the Light; VII the crown restored; VIII the Pure Note and the second note. Figures and objects in cut leaded pieces like the lancets; deeper jewel tones with light behind them (the glass's glow lowered and no longer blooming); each named by the crosshair with Use (look-text and French); the coloured pools on the floor are cast by the frieze above them.
- **The statue** is now a carved figure turned on a lathe: the robe in folds from the breast, shoulders, the cowl with the dark hollow where a face would be, arms down the sides and forearms in to the hands at the breast holding the gilded Spire point-down; about ten units (sixty feet) on its corbel. The mural is painted gold on plaster, not a flare: no bloom from the mural, the Spire or the flanking figures, whose robes now read.
- **The road**: unchanged in this stage beyond what stage 3 did. Note for the owner: the coordinator asked for mouths "a third up"; the book has them "near the top" (B3 P2:507), so they stay near the top. The scale is true (measured in §8).
- **The square**: busier at the morning, noon and evening hours (twelve groups of clerks instead of six).
- Pictures: `-stage3` are the before; `p179-vault-bay1`, `-vault-bay6`, `-statue`, `-square-busy` new; `p179-chapel-floor-light.gif` (the nave floor 8.5h to 16.5h).

## 10. Stage 5, the look (9 Dec 2026)

- **The vault's figures, large.** Each bay now carries two great figures lying across the vault from the eaves to the crown, heads meeting at the crown, mirrored, with the bay's emblem between their heads (the world, the singing Spire, the first pipe, three Spires, the balance, the sun of crystals, the crown, the gold note-line; in the eighth bay the brown singer of the second note), on a field of diamond quarries; the titles moved to the eaves. Same scenes, look-texts and French as stage 4 [PROPOSED composition].
- **The statue's arms**: draped sleeves from the shoulders down and in, widening at the elbow, with the cloth hanging in folds below each forearm; the hands rounded fists clasped round the Spire's grip.
- **The road**: the mouths stay near the top, as the book has them (B3 P2:507); far ranks fade more into the sky (stronger haze on the road); the Chapel's glass vault now glints at a grazing angle.
- Pictures: `-stage4` are the before; `p179-vault-up` (from mid-nave straight up), `-vault-bay1`, `-vault-bay6`, `-statue`, `-statue-34`, `-chapel-from-door`, `-road-rise` (15.5h, clear), `-road-near` (near the gate).


## Stages 3 to 5 (8 Dec, afternoon and evening)

The owner asked for the look to be awe-inspiring and for a mural and statue on the apse wall. Three more passes followed, each sent back with art direction.

- **Stage 3:**
  - The apse mural: gold rays from the statue across the wall and half-dome, the eight Spires in their laws' colours, the choristers, the Synod and the nine crowned, ONE NOTE · ONE LAW · ONE HAND, fifteen candles. The bar over the altar was taken away, because with the Spire it read as a cross.
  - Jewel-tone windows, dressed ashlar, carved capitals, a blind arcade.
  - A 240-ft rise two miles out on the road. Measured scale: a giant is 8.2 times a person at the gate (8.5 expected) and 26.6 times from the road (26 expected).
  - The square's window reveals, sills and cornices.
- **Stage 4:**
  - The vault tells the Church's own story, bay by bay from the door to the apse: the Architects' making, the eight Spires, the Synod raising the first pipes, the stewards, the Law given, the surplus of the Light, the crown restored, the Pure Note. Each scene has look-text and French, and the floor's coloured pools come from the scene above.
  - The statue is carved: hooded, robed and faceless, holding the gilded Spire.
  - The mural is painted gold, not a glare.
  - The square is busier at morning, noon and evening.
- **Stage 5:**
  - The vault's figures are drawn large: two great figures to a bay, heads meeting at the crown, with the bay's emblem between them.
  - The statue has draped sleeves and hands clasped round the Spire.
  - The road has layered haze, and the Chapel's glass glints.

Open:
- The white robes in the vault glare.
- The city's ground stands on a visible disc against the far plain.
- Services in the Chapel (ruled 8 Dec) are stage 6.

## 11. Stage 6: the offices, the writ's chord, the weather (9 Dec 2026)

- **The offices** (the owner: "when the church is in service the place should be filled with people as well as a man up front holding the service, each service should be different"). Canon: the dawn office (B4 P2:715), the morning hymn (B4 P2:996), the night office (Book Four ch. 6, Series Bible), censers on stands (B4 P2:1110), Hymn 9 (B3 P2:975), the catechism (SB l. 117-120); no feast in Harvestmonth (Vol VII). [PROPOSED]: three offices a day (dawn 6.5h, midday 12h, evening 19h), Canon Ambrel Voss at the altar step in white and gold (reading, arms raised, turning to the statue), nine distinct offices (three a day for three days, by day and hour), each with its reading, a three-line homily on one bay of the vault, its hymn (a choir hum), and its own size (dawn 14, midday 46, evening 28 in the pews; four Synod officers in the front row; eight choristers in the stalls). People file in from the door down the middle aisle and along the pews, sit on the seats (LIVED160's seated pictures), stand for the hymn, file out after. A worshipper spoken to during the office answers in a hush. Not done: the player sitting in a pew.
- **The writ's chord** (the owner: the organ "heard but only when a new law is passed"; B4 P2:3110, 3284). The hourly chord is gone. On the clerk's day the Arbiterium passes one writ at the tenth hour and a half [PROPOSED: the hour and the writ, the carriage rates on the Cloister road from 1 Ashfall]: a loud low chord swelling over 2.5 s and held 8 s, the clerks stop and look up, the birds lift off round the giants, the view shakes a little (not in Original), a message names the writ. The clerk's day now works on toward the writ instead of the hour.
- **The weather** (WEATHER183, read through a guard): the breath is the wind in the mouths, loud as the wind times how westerly it is (none from the east or in a calm); the Chapel's pools follow the sun.
- **Looks**: the vault's white glass brought to cream and ivory; the plain round the city out to the horizon in fields fading into haze, no disc edge; the pews' backs turned to the north side so the people face the altar, seated on the seats.
- Tests: the Chapel fills at the offices and empties after, the canon only in office, nine different offices; the writ once at its hour, no hour chord; the breath with the west wind; the pools with the sun. French: in `tools/i18n/p179-organum.tsv` (not merged into fr.json, as asked).

## 12. Stage 6b: real pews, sitting, the land (9 Dec 2026)

- Pews rebuilt [PROPOSED]: a thin seat plank at 0.27 on carved end-boards with a poppy-head finial, an open back (a rail and a top rail at 0.55, five muntins), a kneeler in front; dark oak with worn tops. The seated people sit on the seat (their pictures lifted to it). The player may sit at the end of a pew during an office (Use in a pew; moving stands you up).
- The land: the city's paving stops inside the wall; round it the low land runs out to the horizon in fields and furrows with hedges between, a second road north-west toward the Woods, sixty farms (house and barn); the far ring is drawn under the haze to the horizon, so no dark band.
- Open: seen from the choir step looking back, the seated people do not show (from the door and the side they do); the cause was not found. From the rise at noon, the slope below the crest still reads as a dark wedge.

## 13. Stage 6c: the nave filled from the altar, the road one lit plain (9 Dec 2026)

- **Seats** [PROPOSED]: twelve rows of twelve, filled from the altar end backwards. The front row is kept for the Synod's officers (judges in black with a chain of office, priests in white), the second for the heads of the Offices in grey; behind them whoever came, a seat here and there left empty. Midday 124 (86 %), dawn 48 (the front third), evening 72 (half). The front rows walk up the middle aisle first, the back rows leave first. The open stage 6b question (people not seen from the choir step) was the seat order: the front rows were empty.
- **The road**: js/sky.js's painted panorama (the grey band with lone trees) is not drawn for the road or the city, as js/valley180.js does (SKY.panorama wrapped); the two grey swells of the far country removed, the Woods line kept. The dark wedges either side of the road were the road map standing as a raised table on the plain: its cliff sides and the heightfield's shadow off them, and the fields' light drawn toward the eye with the far pipes'. Now one hill (`riseAt`): flat at the waymark, a six-cell rounded shoulder, a long concave fall into the plain, and falling as gently west and to the sides past the map's edges; the low land's fields are laid over it (a skirt mesh round the map and over its lower slopes), so from the crest the slope and the plain are in view and lit to the walls. The crest's pasture (to a hedge line) and the road stay the map's own ground.
- Pictures: `-stage6b` are the before; `p179-office-faces` (from the choir step, midday), `-office-dawn`, `-office-evening`, `-road-rise-morning` (8.5h), `-road-rise-noon` (12.5h).
- Tests: the reserved rows full, the first open row at least 80 %, midday at least 80 % of the seats, dawn the front third and nobody behind it, evening about half.
