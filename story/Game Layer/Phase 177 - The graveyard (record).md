# Phase 177: the graveyard (record)

Built 8 Dec 2026 (afternoon). The owner, on Phase 168's famine graves: "the family graves should all be on the far edge of town in their own area connected by a path. place all grave stones off the road way and make them all look different from one another."

- **Code:** `js/graves177.js` (GRAVES177). It takes over `js/famine168.js`, which now stands its stones only when this switch is off.
- **Test:** `test/graves177.test.js` (18 checks). `test/famine168.test.js` was updated.
- **French:** `tools/i18n/p177-graves.tsv`.
- **Pictures:** `screenshots/p177/`.

Only Oakhaven has these graves, so only Oakhaven was changed.

## Canon

Book One, the full manuscript:
- **MS 308:** "You stepped around the churchyard, where the graves had begun to heave in the spring … The sexton had started salting every new grave by the barrow-load, and binding the jaws of the dead with linen, and setting a flat stone on each tongue, so that no corpse in Oakhaven could ring."
- **MS 849** (Aldric): "I buried the Wetherby twins, and the Hale girl, and the miller's three, and eleven more that winter … in ground so hard the sexton had to burn fires on it to get the spade in."
- **MS 1949–1951:** "The Cantor sang the burials … a stone in the churchyard with a name on it and nothing underneath."
- **MS 3418:** "The churchyard, heaving. The sexton's salt lay in white drifts along the paths … in the corner where the paupers went".
- **MS 3612:** "It had the whole north of the town. It had the quarry road and the common and the churchyard."

Book Four, Part One Ch1-4, ll. 1677–1685, the Reach way: a stone at the head, "flat side up, with a smaller stone on top". The custom dates "since the law went soft", after 417.

There is no Church gravestone custom in the books. The Reach's dead were sung by the Cantor, so no marker has a cross.

## What was built

**The ground (map cells):**
- The burying ground is in Oakhaven's far south-east corner, across the Flume, against the Hedge. Its inside is cells 60–67 by 54–61.
- A knee-high dry-stone wall (0.36) runs along the north side (y 53) and the west side (x 59). The Hedge closes the other two sides.
- The gate is a gap at (59, 57), between two gateposts (0.62).
- A worn path (`t_p20_track`) runs from Carders' Lane at (55, 55) to the gate.
- Inside, a salted path (`p177_salt`) runs east across the ground.
- Under the row of eleven, the earth is burnt black (`p177_char`).
- The two oaks that already grew there stay.

**The markers (transient entities, never saved):**
- North of the path: the twins' double stone (with two pebbles), the Hale girl's granite stone (with a blue ribbon and a cut bell), and the miller's three, small as loaves (one with a pebble, one with dried flowers, one with a clay cup).
- South of the path: the eleven in one row along the Hedge.
  - Seven are stone: pointed slate, square slab with a tin cup, granite fieldstone with three pebbles, shouldered, a ledger laid flat, a sheared top, and a tall slate.
  - Four are wooden, in the paupers' corner: a board with a red ribbon, a post, a little gabled board, and a split plank leaning hard.
- The sexton's barrow of salt stands inside the gate.

**How they differ:**
- Each marker has its own shape, size, lean, rock (sarsen, granite, slate or sandstone), weathering, lichen, moss and cut name-lines. Some carry a small cut sign: a bell, an oak leaf or a reed.
- The variety comes from a seeded stream (mulberry32, seed 177), so every build is the same. Nothing calls `Math.random`.
- The pictures are painted on first entry to Oakhaven, in about 80–130 ms. Nothing runs per frame.

**Placement:**
- The stones are solid and stand on flat ground. Each foot is on the last row of its picture.
- No marker is on a road, a path, a door or a wall. The test checks this for every marker.

**Lines:** every marker keeps its Phase 168 line. The French is unchanged.

**New lines** (with French):
- The barrow's look text.
- The Options row: "The burying ground".

**The switch:**
- GFX `graves177` is an art flag, on in every preset, with an Options row.
- With it off, or under `GFX.plain()`, no ground is laid and Phase 168's sixteen stones stand by the chapel exactly as before. Turning it on again brings the burying ground back.

**Story order:** the graves stand in every stage, as in Phase 168. The greened town keeps them.

## [PROPOSED]

- **The south-east corner.** MS 3612 suggests the churchyard lies in the north of the town. But the north edge inside the Hedge is the north field (Phase 12) and the North Gate. The owner asked for the far edge, joined to the town by a path.
- The wall, the path and the salt on it (MS 3418 has salt along the paths).
- The burnt earth (from MS 849).
- Where each grave stands, every marker's look and token, and the cut signs.
- The paupers' corner as the place of the wooden markers.
- The barrow (MS 308 has the barrow-load) and its line.

## Pictures (all looked at)

| What | File |
|---|---|
| Wide, inside the ground (3D and classic) | `177-wide-inside.jpg`, `177-wide-inside-classic.jpg` |
| Wide, from the lane | `177-wide-from-the-lane.jpg` |
| Close views (3D and classic) | `177-close-twins-and-hale.jpg`, `177-close-twins-and-hale-classic.jpg`, `177-close-the-eleven.jpg`, `177-close-paupers-corner.jpg` |
| Dusk | `177-dusk-salted-path.jpg`, `177-dusk-the-row.jpg`, `177-dusk-inside.jpg`, `177-dusk-from-the-lane.jpg` |
| Every marker | `177-every-marker.jpg` |
| GIF: from Carders' Lane over the bridge, along the path, through the gate, to the row | `177-walk-to-the-graves.gif` (2.4 MB) |

## Suites run (all pass)

graves177 (18/18), famine168 (9/9), settle154, scenery, order158, painted20, surfaces, text121, eaves78, saves167, gates, visual, folk14, smalllife, synod15 and church55.

`test/painted20.test.js` was updated to allow the three new floor tiles in Oakhaven.

## Open for the owner

- **North or south-east?** The book hints the churchyard is in the north. Is the south-east right?
- **Other graves.** The ground holds only the famine graves. The churchyard could also take the town's other dead, such as the heaving mounds of MS 308.
- **Hold back the custom on these stones?** The famine dead predate the "stone on the stone" custom of after 417. Should the pebbles on the twins' stone and the fieldstone stay?
- **The mites.** A swarm of mites (a base-map enemy) wanders in the ground.
