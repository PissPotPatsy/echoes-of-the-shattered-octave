# Phase 146: The Canopy's Grove (design)

The owner's orders of 7 Dec 2026:
- "put it in the heart of the woods with the homes, buildings, businesses or whatever else is in the Bible around it";
- "stick with the lore except where the 4 fields is concerned" (the Weeping Plaza is now a mile on a side, round the Canopy's foot: `story/World Bibles/Book Rulings of 7 Dec 2026.md`).

Choices made the same morning (and the owner approved the proposals here at 07:08):
- **walk to the trunk too**;
- **design D** (B's needle under A's weeping dome, Phase 145);
- **the crystals twinkle one by one at night and dusk**, off in the Original and Low presets.

The owner added: "this could be a very lore rich area for us to explore". It is. This page gathers what the game already has, what the books give, and what each new piece will be.

Inventions are marked [PROPOSED]. Everything else is quoted from the source named.

## 1. Where everything stands

```
                       the Weeping Canopy: crown ~1.2 km across, point at 1.15 km
                          |      trunk ~460 m across at the foot      |
                ...root.....root.....root.....root.....root.....root....
                :          UNDER THE CANOPY (new): the marble          :
                :          between the root-towers, the basin           :
                :          round the roots, the candles facing in       :
                ......................root path (new)....................
   [the Cloister]  ROOT  ROOT [Cloister road]  ROOT  [the Malting]--[queue-yard]
                         THE SUNKEN COURT (the plaza's south side)
 [Bell Yard &  ]----     the fountain, Halder's table, Sable    ----[Willow Walks]--[Plaza of
 [Ashlane      ]         [the Moot-house] [Sunken Stair]             (new)          the Willows] (new)
 [(Loop Qtrs)  ]                  causeway                                          ..Plaza of the
                               Kestrel's landing                                    Fountains beyond
                                    |
                           [a Cordon checkpoint] (new), on the road out
```

- **The Canopy is north of the Court**, about 800 m to the axis of its trunk (the Court is the mile-wide plaza's south side). Its roots come up through the marble along the Court's north edge, between the Cloister and the Malting, where the Cloister road's dry steps already run.
- **The Court is the plaza's south side.** The Moot-house stands on it, and Book One has "the Moot-house on the fourth".
- **The House of the Silent Veil** (the Mausoleum) stays in the Deep Woods, on its rise with the Canopy's roots under it (Book Four Ch 4).

## 2. What the game already has (built)

| Place | Module | From the books |
| --- | --- | --- |
| The Sunken Court (the Weeping Plaza): fountain, basins, dry lamps, Halder Wick's table, Sable reading, the lamplighter, the cat, proctors | `js/maps.js`, `js/grove.js` | Book One Ch 14–16 |
| The Moot-house: library, gallery, muniment store, cellar with Corwin Aye's barrel | `js/libraries26.js`, `js/grove31.js` | Ch 14, 16 |
| **The Bell Yard and Ashlane**: open doors, meals on the tables, the window-box of dead flowers, carts in the carters' yard, the twice-taken man, the Bell Yard Roll | `js/grove31.js` | Ch 14–15. These are **the Loop Quarters** of Vol II ("People are *in their homes*. Doors are open. Meals are on tables"): no new quarter is needed. |
| The Cloister of the Lost Choir; the Malting (Relief Station Nineteen) and its queue-yard | `js/grove.js`, `js/malting61.js` | Ch 16–18; Vol II |
| The Wick house; the Whisper Catacombs and the Weaver | `js/maps.js` | Ch 15; Vol II |
| The House of the Veil, the Deep Woods | `js/maps.js` and others | Book One Part Four |
| The Canopy as one tall column, candles facing in at its foot (P1.2) | `js/p12conseq.js` | Vol I; Vol VII(b) |
| Eleven library books of the Grove (the Lamp Book of the Bell Yard, the Ashlane midwife's day-book, the Grove Primer, the Basin Table, the Blue Ribbon letters, the Plaza and the Canopy, and the Veil's) | `tools/library/books/g_grove.json` | (written for the game; canon notes in each) |

## 3. The canon to draw on

- **The Canopy.**
  - The Memory Anchor, "a spire of fused wood and crystal a kilometer high", "grown into the forest rather than built on it" (Vol I III.7). It stands "at the heart of the Woods" (Book Four Ch 4).
  - Its roots "ran under everything here, a kilometre down", and come "down through the ceiling" of the stacks "thick as towers" (Book Four Ch 4; Vol V).
- **The Chorister of Memory** under the Canopy.
  - Since 416 it has recited "the names of all 74,000 Unstrung, in order, beginning with *Halder Wick*", and it is losing its place (Vol V §3). Its voice is "low, thin, wavering. Not words, exactly. The shapes of words. Names."
  - It can be heard "through the floor of the Tuning Room at the Malting" (Book Four Ch 4).
- **The Echo.** Every soul that died within its reach was caught and held in its roots, "what the old faith called heaven and what Sable's order calls *the stacks*". Since the Silencing it catches no one (Vol I; Vol V).
- **The Plaza of the Willows.** "A sunken square of white marble, a foot under water in the spring". These are the loops in it, with their Harvestmonth word counts (Book Four Ch 4; Vol V):
  - **the woman in the doorway** on the north side, apparent forty, grey dress, one hand on the frame: "— and I'll fetch the other one" (nine words in 416, four in Harvestmonth 419);
  - **a man by the fountain**: "Mind the step, Wenna, it's wet." (six);
  - **a woman with a basket**: "Two loaves and the small one, please." (seven);
  - **a boy of about twelve** with his back to the fountain: "four, and then we go".
  - Sable's Ledger lists 204 loops for this plaza. **The Plaza of the Fountains** lies "beyond it".
- **The Cordon** (Vol II; Vol I).
  - "Synod containment. 'Restorative administration.' Four checkpoints, no one admitted, no one leaving because no one thinks to."
  - **Cordon-Captain Reyes** (m, 40s) "rotates his troops every three weeks because longer and they stop eating. Files honest reports. They are not read."
  - Synod field manual: "do not establish eye contact; do not respond to looping speech; withdraw."
- **The looting crews** "come monthly and have learned not to speak" (Vol I).
- **"Mira, the kettle"**: "the only loop in the Grove containing a name. Relief workers in 416 tried to find Mira. They did not." (Vol II.)
- **The pools** show strangers' memories (Series Bible). **Animals do not take the Forgetting** (Book One Ch 15).
- **The Drowned Lanterns.** Paper lanterns set on the lit water for the names of the dead, one name each, read aloud by whoever sets it; the Woods' own Canopy (Vol VII(b) §4).

## 4. The pieces, in the order they will be built

### 146a. The Canopy over the Court (and over every Grove street)
- **Design D drawn into the sky** of the Court, the Bell Yard and Ashlane, the Malting's queue-yard and the Cloister road, in both views. It is drawn from the Phase 145 model as a full-sky map seen from the Court: the trunk filling the north, the crown arching overhead, the needle's crystal point above it.
- It takes the hour's light and the mist like the far country.
- **The crystals** at the frond tips twinkle one by one, slowly, at dusk and at night. The switch is "Canopy crystals twinkle", off in Original and Low.
- **Root walls**: the Court's north edge between the Cloister and the Malting becomes roots, silver bark veined with lilac crystal, as tall as the colonnade. The root path north opens there.
- **P1.2's one tall column is taken down.** Its candles and shelf move to the foot of the Canopy (146b), still facing in. Everything P1.2 built (the candles, the Canopy feast night, the names) keeps working.
- Like the deep sky, it is drawn only in the Grove's outdoor maps. The Deep Woods sees it far off to the [PROPOSED] east (a second map, drawn from 3 km away).

### 146b. Under the Canopy [PROPOSED name]
**Getting there.** The root path climbs from the Court's north edge between two roots, a long walk under the crown. It comes out on the band of marble between the root-towers, where the plaza runs up to the trunk.

**What is there:**
- **The trunk**, a wall of braided wood and crystal curving away to both sides, rising out of sight into the crown.
- **The root-towers**, each as thick as a house is wide, coming down into the marble.
- **The basin round the roots**, a foot of lit water, where the city floated its lamps on feast nights.
- **The candles facing in**, set at the foot of the trunk by someone, anyway (P1.2, moved).
- **The Chorister's voice**: stand still by the trunk and it is there, under everything, saying names. "Halder Wick" comes first, and the player knows that name.
- **A pool that shows a stranger's morning.**
- A few Hollows who walked here before 416 and still do.

**To do** [PROPOSED]:
- **Listen**: stand quiet at the trunk, and the names it says that you have met go into your ledger. Halder Wick, Ivo Renn, Corwin Aye, Mirren Salk are in Book One.
- **Set a lantern** on the basin for a name from your logbook. This is the Drowned Lanterns, already canon for the Woods, played here at the Canopy itself.

**Danger:** none. Nothing here is a monster ("No monsters in the foreground", Vol II).

### 146c. The Willow Walks and the Plaza of the Willows
This is the approved world plan's Road 4 (Phase 81), now joined to the Court's east side.
- **The Walks**: a marble causeway half under water, from pool to pool, through **the Long Colonnade** [PROPOSED name, approved 13 Nov].
- **The Plaza**: the doorway on the north side and the four canon loops at their Harvestmonth lengths, and 204 loops in all (enough drawn to feel full). **The Plaza of the Fountains** is seen beyond, not entered [PROPOSED].
- **The junior Veil scribe** [PROPOSED, approved 13 Nov] gives the small task: count the words of three loops for the Ledger, standing still and quiet.
- **At night on the Walks** the Chorister's names carry from the Canopy.
- **What is not shown:** the Choir-That-Eats. This is the Plaza *before*; a reader of Book Four will know what they are looking at.

### 146d. A Cordon checkpoint [PROPOSED: which of the four] (approved 7 Dec: "lets go with His report is on the table and cordon captain Reyes is met. so long as that does not affect anything negatively")
On the road out of the Grove, south past the Kestrel's landing: a barrier, a guard-hut, a brazier, and four Synod troopers three weeks into a rotation, not eating.
- **Cordon-Captain Reyes** is met. He lets nobody in. Nobody leaves, because nobody thinks to.
- **His report** is on the hut's table, honest and unread, readable in full [PROPOSED text].
- The player is a Dissonant. Seen, the troopers raise the alarm, as the Office's proctors already do on the Court.
- Reyes's line on why he rotates them is canon.

## 5. What does not change
- Every quest, flag, door and person already in the Grove.
- The Kestrel's landing, the Court's fountain, Halder Wick's table, Sable's spot.
- The Grove is Harvestmonth 419: the winter of Book Four (the ice, the Shortening, the Choir) is never shown.

## 6. Inventions on this page
- The Canopy's bearing and distance from the Court.
- The root walls and the root path.
- *Under the Canopy* as a name and a map, with its to-dos.
- The pool's memories: sixty strangers' moments, at random (the owner: "How many memories do you think we can cram in there? Each random"), as Phase 146e.
- The two scores (the owner: "this area needs its own score as well as a separate score for when the player is under the spire").
- The twinkle.
- The Long Colonnade and the junior scribe (both approved 13 Nov).
- The Plaza of the Fountains seen, not entered.
- Which checkpoint, the hut, Reyes's report.
