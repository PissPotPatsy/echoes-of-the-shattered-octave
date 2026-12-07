# Phase 146d: a Cordon checkpoint, and Cordon-Captain Reyes (record, 7 December 2026)

The owner's approval (7 Dec): "lets go with His report is on the table and cordon captain Reyes is met. so long as that does not affect anything negatively."

Design: `Phase 146 - The Canopy's Grove (design).md`, section 146d. Code: `js/cordon146.js`. Test: `test/cordon146.test.js`. French: `tools/i18n/p146-cordon.tsv`.

## Ruled 7 December 2026

The owner accepted the invented text: "this was the proposal. Text marked [PROPOSED]: all the invented text, including the report, the troopers' lines and the twenty other Hollow loops." Everything marked [PROPOSED] below is **approved**. See `Rulings of 7 Dec 2026.md`.

## What was built

**A door in the Court's south edge** at (20, 47), west of the Kestrel's landing, leads to **the Cordon, on the road out** (28 × 40). The road runs south out of the Grove through the woods.
- **The woods.** Oaks, beeches and willows close on both sides, on open ground, with the thicket at the map's edge lost in the lilac fog. The Canopy is not painted over this sky: under the trees you cannot see it.
- **The barrier** across the road: a striped pole in Synod iron-grey and bronze, chained, between two posts. It reads RESTORATIVE ADMINISTRATION. NO ADMITTANCE.
  - Cut brush is piled from each post out to the woods' edge, so there is no way round.
  - The road south beyond it is shut.
- **Four Synod troopers**, three weeks into a rotation, keeping the field manual: they do not look at you, or at the Hollows. They are the townsfolk recoloured in iron-grey coats, bronze belts and buttons, with their own skin kept (`FACES124.skin`).
  - one at the pole, looking at the pole and the trees;
  - one at the brazier, who tells the fire "Captain's by the hut";
  - one on a crate, counting days on his fingers to nineteen;
  - a very young one, watching the road south.
- **A Hollow** stands at the pole on the Grove's side, till evening: "...I'll only be a minute...".
- **The brazier**, burning, and **the mess**: four bowls of porridge gone cold, untouched since the morning.
- **The board of rotations** on the hut wall: three weeks each since 416, planed down twice. A last mark against each name: ate on the last day, or did not.
- **Cordon-Captain Reyes**, met by his hut door. A talking NPC (`NPCS.p146_reyes`) with four subjects:
  - **The Cordon**: four checkpoints, nobody admitted, nobody leaving because nobody thinks to.
  - **Your men**: three weeks, because longer and they stop eating.
  - **Your reports**: honest, one a week, unread. This week's is on the table, and three years of them are in the crate under the cot. He says "Read it if you like. Somebody should." After you have read it, his answer changes: "You read it. To the end? Then that is one."
  - **The Hollows**: the manual says do not look; he looks.
- **The guard-hut** (7 × 6), under plain boards. Inside:
  - **his report on the table**, readable in full once, then a short line;
  - the crate of carbon copies under the cot;
  - a stove banked low, with a kettle and one cup.

## Nothing negative

- **Nobody is hostile.** No foes, `danger: 0` on both maps (no hounds come for noise), and nobody raises an alarm.
- **Nothing is lost.** No item is taken, nothing is locked by it, and no quest changes.
- **Flags.** Meeting Reyes and reading the report write the logbook and two flags, `p146_reyes` and `p146_report` (0 or 1). `p146_rota` (0 or 1) records the board's first reading. Bad flags are put back to 0.
- **The design changed on one point.** The 146d design said "Seen, the troopers raise the alarm". It was dropped under the owner's condition.

## Lore

**Canon:**
- the Cordon: Synod containment, "restorative administration", four checkpoints, no one admitted, no one leaving because no one thinks to (Vol II);
- Reyes: male, forties, Synod; he rotates his troops every three weeks because longer and they stop eating; he files honest reports, and they are not read (Vol II);
- "Reyes offers the party his unread reports. All three years of them" (Vol II, scene hook 5);
- the field manual on the Hollows: "do not establish eye contact; do not respond to looping speech; withdraw" (Vol I);
- the Synod's iron-grey and bronze (Book Two);
- the looting crews who come monthly and have learned not to speak (Vol II).

**Invented [PROPOSED]:**
- which checkpoint this is. It is left unnamed: Phase 89's "north is Reyes's" was never ruled, and Phase 90 puts the Last Company's recall order in Reyes's reports at the north checkpoint. That stays for later; nothing here pre-empts it.
- the road through the woods south of the Kestrel's landing;
- the barrier and the brush, the hut, the brazier, the mess;
- the board of rotations (Phase 89 proposed one at each checkpoint);
- the four troopers and their lines; Trooper Hale;
- Reyes's words beyond the canon; the report's text;
- the question at the end of every return.

**Not shown:** the Last Company, the recall order, any other checkpoint.

**Reyes's portrait.** He shows the townsman's portrait until he is painted. His prompt is queued in `tools/faces/PROMPTS.tsv`, so he can be painted with the next batch of Faces of their own.

## Verification

- `test/cordon146.test.js`: 20 checks. They cover:
  - the French;
  - the road not under the Canopy's sky;
  - the doors;
  - the barrier holding the whole width of the road, and the brush to the woods' edge;
  - nothing hostile;
  - the troopers, the Hollow and Reyes;
  - the coats painted;
  - the maps the same every build, and Math.random given back;
  - meeting Reyes once, his subjects;
  - the report read once, then short, and his answer changing;
  - the things you read;
  - flags put back;
  - the hut.
- The dialogue was checked on screen: the greeting, the four subjects under "Tell me about…", the answers.
