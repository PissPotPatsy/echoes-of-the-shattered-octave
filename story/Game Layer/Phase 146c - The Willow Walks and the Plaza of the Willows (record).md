# Phase 146c: the Willow Walks and the Plaza of the Willows (record, 7 December 2026)

Design: `Phase 146 - The Canopy's Grove (design).md`, section 146c. Code: `js/willows146.js`. Test: `test/willows146.test.js`. French: `tools/i18n/p146-willows.tsv`.

## Ruled 7 December 2026

The owner accepted the invented text: "this was the proposal. Text marked [PROPOSED]: all the invented text, including the report, the troopers' lines and the twenty other Hollow loops." Everything marked [PROPOSED] below is **approved**. See `Rulings of 7 Dec 2026.md`.

## What was built

**The Court's east door** (47, 21) opens on **the Willow Walks**, the world plan's Road 4 (Phase 81).
- **The Walks** (64 × 22): a marble causeway three cells wide, half under water, bending from pool to pool under willows.
  - **The Long Colonnade** [PROPOSED name, approved 13 Nov]: columns every three cells, in pairs across the causeway. Some pairs have lost a column to the pool.
  - **A drowned house**: inside its door-frame the looters' tally, one stroke a month since 416, and under the last one, in another hand, NOT AGAIN.
  - **A chalk cross** on a column, with an arrow pointing back: a crew that got this far and no farther.
  - **A salvage crew of three**, who do not speak, because the looting crews "come monthly and have learned not to speak" (Vol I). They tell you about the Plaza with their hands.
  - **At night**, a few seconds after you arrive, a voice from the north says names in order: the Chorister, heard from the Walks (Vol V §3).
- **The Plaza of the Willows** (40 × 34): a sunken square of white marble a foot under water, with dry steps round the edge.
  - **House fronts** all round, each house about five cells wide and its own height in the 3D view, with their doors shut. One stands open on a laid table; you do not go in.
  - **The fountain** in a deep basin, still running.
  - **The four Hollows of the book** at their places, with the book's lines:
    - the woman in the doorway on the north side, "— fetch the other one" (four words);
    - the man by the fountain, "Mind the step, Wenna, it's wet" (six);
    - the woman with the basket, "Two loaves and the small one, please" (seven);
    - the boy with his back to the fountain, "four, and then we go".
  - **Twenty more Hollows** with short loops of their own [PROPOSED lines], standing in the water.
  - **The arch on the east side** looks down three steps into **the Plaza of the Fountains**, which you do not enter [PROPOSED].
- **The Canopy** hangs over both maps, as it does over the Court and its streets, and its score, *The Canopy*, plays on both.

## Sable's census (the small task)

The design gave the task to "a junior Veil scribe". Canon makes Sable the last Veil-sworn scribe (Series Bible), so a second scribe could not stand. The task is now Sable's own, and it matches what she does in Book Four: she keeps "a list of them in the Ledger from Harvestmonth, two hundred and four loops for the Plaza of the Willows alone. Each one entered in her small clear hand with the date and the number of words" (Book Four, Part One ch. 4).

1. **Ask Sable** about *The Plaza of the Willows* (a new subject of hers). She asks you to count three loops: the doorway, the fountain, the basket. You get a logbook line.
2. **Count them.** Stand within a few steps of each, still and quiet, for four seconds.
   - Move, and the count starts again.
   - Make noise (the game's noise level over 1.6), and the Hollow stops between one word and the next, and nothing is counted.
   - The boy is not one of the three.
3. **When all three are counted**, a line and a logbook entry.
4. **Tell Sable.** "Four, six and seven. The doorway was nine words the spring I first wrote her down, and eight the day after. Four now." The nine and the eight are the book's. Twenty experience.

**No negative effects.** Nothing can be lost, nothing is locked by it, and nobody is hostile.
- Reading her subject outside her dialogue does not move the count.
- A blunt refusal from her leaves the count where it was.
- Bad flags are put back to 0.

## Lore

**Canon:**
- the Plaza of the Willows, sunken, white marble, a foot under water;
- the doorway on the north side;
- the four loops and their Harvestmonth counts (six, seven; the boy's four words);
- the doorway's nine words in spring 416 and eight the next day;
- 204 loops in the Ledger;
- the Plaza of the Fountains beyond;
- the Chorister's names;
- the looting crews who have learned not to speak.

Sources: Book Four, Part One ch. 4; Vol I; Vol V.

**Invented:**
- the doorway's four words in Harvestmonth 419 (from the design; the book has nine in 416 and two by Frostmonth 419, so four sits in that decay);
- the Walks' layout and the Long Colonnade (name approved 13 Nov);
- the tally, the chalk mark and the crew's gestures;
- the twenty other loops;
- the open door with the laid table;
- the census as a task.

**Not shown:** the Choir-That-Eats and the winter. This is the Plaza before.

## Flags

- `p146_census`: 0 not asked, 1 asked, 2 counted, 3 told.
- `p146_counted`: bits for the doorway, the fountain and the basket (0–7).
- `p146_tally`, `p146_mark`: 0 or 1.

## Verification

- `test/willows146.test.js`: 23 checks. They cover:
  - the French, with the census's counts kept in the French lines;
  - the doors;
  - the four canon Hollows;
  - the maps the same every build, and Math.random given back;
  - the census: asked, too loud, too short, counted, the boy not counted, told;
  - the readable things;
  - flags put back;
  - the 3D faces;
  - the score.
- Suites run alongside it: canopy146, memories146, r5grove31, malting61, text121, p12conseq, festivals12, owntopics96.
