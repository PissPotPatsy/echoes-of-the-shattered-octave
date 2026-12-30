# Where the game must catch up with the books (30 December 2026)

Three passes over the books on 30 December 2026 changed what the game follows, or might have: the story audit, which changed small things in all four drafted books; the strengthening that evening, which added and rewrote scenes; and the last edit that night, which mended sentences and changed almost nothing that the game stages (its own section is at the foot). The game is on hold, so nothing in `js/`, `tools/` or `test/` was touched. When game work starts again, begin here.

## Tests that read the manuscript live, and will be red until the game follows

| Test | Why |
| --- | --- |
| `thread70` | Every line of the Echo module must be in Book One word for word. Five no longer are. |
| `boots125` | Its captions name manuscript line numbers. Some wording changed, and nearly every number has moved. |
| `callings126` | Cites lines 4335, 4337 and 4345, which are now 4455, 4457 and 4465. The words are unchanged. |
| `callings127` | Cites 2598, 2698 and 4828, which are now 2628, 2728 and 4948. The words are unchanged. |

Nearly every line number cited anywhere in the game for Book One has moved since the strengthening, and by no single amount. Check each against the page with `tools/dev/verify-quotes.py`. (These tests were not run after either pass.)

## Tests that quote old wording but do not read the book
`canon32` 73, 95; `r5grove31` 87; `boots125` 451; `herald66` 82, 85, 91; `thread70` 172, 239; `prologue17` 134, 181, 187, 200.

## Game text with the old wording
About 115 places from Book One, recorded voice lines among them, and a few from the others: `prologue17`, `conservatory59`, `owed130`, `weather183`, `grove`, `willows146`, `cordon146`, `couriers`, `kestrel16`, `pilgrim95`, `data`, and a comment in `refusal114`.

## The Library of the Reach
Nine rows of the audit (LIB-1 to LIB-9) change books that are built from the game's own data (`tools/library/books/*.json`), so they wait with the game. With them waits one line in Book Four that depends on LIB-5 ("any blow on any wood").

## Rulings of 30 December that touch the game
- The two silent cults are one: the Quiet Faith, as built.
- Smalt is the old scribe, Umber the runaway, as built.
- Hew at the pump: he should stop, say his name once, and go back to it (Book One says nobody ever had).
- The Architects' tomb waited until Book Five's first act was drafted. It is drafted now (30 December 2026, night).
- The Long Night story (HOLD-6) waited for Book Five. That is drafted too. Both should still wait until the author has read the ending, since either would give it away.

**The ending changes nothing in the game's own time.** Book Four, Part Three, and Book Five run from 26 Frostmonth 419 to the end of 420, and the game stands in Harvestmonth 419. Nothing in them asks for a change to what is built. Do not put any of it in the game until he has read it (Series Bible v2.2, the sections marked SPOILERS).

## What the strengthening changed in Book One

**Captions whose words have moved:**

| Where | The book now |
| --- | --- |
| `js/rope45.js`, the old man on the rope (`jitter`) | "He had shut his mouth and was holding his breath ... The front of his jacket jumped twice, out of time, and went in." He has a name now, Esau Lidgett, but only on Kaelen's list (Ch 24). In the game he goes into the ledger unnamed, and may be given it |
| `js/rope45.js`, the last load (`lastLoad`) | The woman is calling *Tansy*, and stops, each time, to hear if it is answered. The caption's own words still stand. The old woman is Nan Ambry, the carters Eli and Sam Purley, the mother Joan Loveday |
| `js/rite43.js`, the cage (`cageUp`) | The caption is still true. The shift-man with the crushed foot is Abel Garrity, whose foot was set in glass and broken off by Kaelen; and the boiler Kaelen drinks, and the eight going back to the pumps, are told more fully |
| `js/touches75.js` and `test/touches75.test.js` | A Chapter 7 phrase is gone from the book. The test checks the game's own text, not the book's |
| `js/data.js` and `js/grove.js`, the grey folder | Paraphrase. The folder's own words still stand, in Ch 19 |

**Scenes the game stages that the book now tells differently:**

- **The Malting** (`malting61.js`). In the game the bell scatters the queue. In the book one woman runs, and forty-seven sit still and ask Vane to be softer. The kiln floor is new: the stone press-bed, the hoist and the freight door, Vane's fire lit and drawn, forty Hollows turning malt that is not there, two dead proctors, Tobiah pressed for four seconds, and Annet Sowerby with a hearth-broom.
- **The Boar & Dulcimer** (`boar48.js`). It has no silence after the hounds: the lamps out, nobody daring to make the first noise, the old man who loses two fingers, Hetty's rag on the bar.
- **The Greening** (`greening44.js`). It has no lane, with a right side and a left, and no Harrow in the thorn.
- **Old Harrow** (`js/data.js`) dies at the North Gate on 16 Harvestmonth. No scene set after the Greening was found that shows him alive, by a search on his name only. Make sure that his standing figure leaves the gate when the town falls.
- **The coda** (`coda.js`). It has no blocked strike: the Aegis stops Kaelen, because it sees two singers, and has to choose.
- **The Prologue** (`prologue17.js`). The burning choir now screams on 528, in perfect tune, and Ignatius weeps for joy at it.
- **Tobiah** has lost the dawns on the Pilgrims' Stair. He must not remember them in any later line.
- **Vaelen** says in the Tuning Room that he had nine days' notice of the coil.

## Books Two to Four: game text that quotes a line now reworded

Comments and captions, found by script. None has a test on it, as far as the script can see.

`battery147`, `church223`, `crash178`, `door228`, `figs226a`, `organum179`, `people148`, `pilgrim95`, `press219`, `refusal114`, `stores113`, `valley180`, `whitemile97`, `willows146` (one line each, two in `battery147`). The epigraph to Book Two's Chapter Twelve, from *The Vance Sequence*, is quoted in the Library (`library26-books`) in its old wording.

## Books Two to Four: facts for any scene not yet built

- The sixth anchor-house has a low place in its south wall, over the drop, hip-high.
- A hound draws the voice and does not bite; the tending note feeds it; the felling-song lies it down; it will not cross the Bleach; canopy silk deafens it.
- A quiet is broken for good by every sound at once, which need not be a gun. Iron is for a deck, not a lap.
- The Shelf ends Book Three at 362 Rendered, and Fen. Tessa Wray dies on 10 Frostmonth, and Thirty-Three is taken on 28 Ashfall. The mimic in the press is the forty-third card.
- The tableau of Merrial at Veridia: she stands on one stone step in the orchard gate, with a shut door behind her and one hand closed.
- Book Four's old Chapter Eight is now Eight, *Lead*, and Nine, *The Rest*, and the file is `Part Two Ch5-9.md`. World Bible Vol VIII and some of the notes in this folder still give the old file name.

## What the last edit changed (30 December 2026, night)

Book Two's Chapters 15 to 28 were line-edited throughout, and small places were mended in Book One (Ch 14 to 17 and 24), Book Two (Ch 2 to 14), Book Three (Ch 12) and Book Four, Parts One and Two. A script looked for every sentence that the edit took away in the text of `js/`, `test/`, `tools/`, `voices/` and `locales/`, and found none that the game quotes from there. (One, "It does not go off.", stands in `vigil96` by chance.) No line was added to Book One or taken out of it, so its line numbers hold. In Book Two, from Chapter 15 on, they may not.

Facts for a scene not yet built, or not yet put right:

- **Kaelen's list on the beam** (Book One Ch 24) has two more names, *Esau Lidgett* and *Harrow, at the gate*. A scene that shows the list wants them, after Joan Loveday.
- **The Aegis** weighs half a ton (Ch 17; it was three hundredweight). Mags drags Kaelen clear with her one good hand. Eleven children sang the alto part, not forty-one.
- **The choir-room at the Cloister.** Sable had stood twice in the trees behind it, and never inside: the Aegis guards it.
- **Kaelen's three ribs** are cracked, not broken, at the plaza fight (Ch 15).
- **The month.** Book Four now calls the visits to Whisper-Grove Leaffall, as Book One does. The game says Harvestmonth, which is the same month by the calendar, and need not change.
- **The Slag-Town cutting** (Book Two Ch 21). The Legion comes in with its halberds slung and its palms up, thirty-eight are broken, and the rest stand still when there is nobody left on the line to lift.
