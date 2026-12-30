# Lore brief: Kaelen and Lyra, for moving figures of their own

For the builders of the next phase. Read from `/home/claude/wt/p228` (commit f9012d86) on 30 Dec 2026. Nothing in the repo was changed and no browser was run.

**How to read it.** The books win over the bibles; the game shows Harvestmonth 419. Quotes are exact; the books' italics (`*`) are left out. **[PROPOSED]** marks what is invented here. **LATER** marks what happens after Harvestmonth 419: it is told here so that nobody shows it by mistake. Code was read, not played, except where it says "drawn": those figures I drew with the game's own `js/pixelfolk75.js` and `js/paintfolk76.js` in Node.

| Short | File |
|---|---|
| B1 | `story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md` |
| B2a, B2b, B2c | `story/Books/Book Two - The Great Discord/` Part One Ch1-3, Part One Ch4-7, Part Two Ch8-14 |
| B3a, B3b, B3c | `story/Books/Book Three/` Part One Ch1-4, Part Two Ch5-8, Part Three Ch9-12 |
| B4a, B4b | `story/Books/Book Four/` Part One Ch1-4, Part Two Ch5-8 |
| SB, V1, V8 | `story/World Bibles/` Series Bible (canon), Vol I, Vol VIII |

**Dates.** All of Book One is Harvestmonth 419, so all of it may be shown. I give the book's own day: Day 1 is a Nullday, the Rite is Hearthday, Day 11, and the herald comes at dawn on Rootday, Day 18 (SB l.637). Leaffall is the country name for Harvestmonth (ruled 8 Dec). Book Two opens on 4 Ashfall, so **every line of Books Two, Three and Four is LATER.**

---

## 0. What to settle before building

1. **Their hurt, limping, chest-holding and singing pictures never reach the screen.** `js/companions.js` and `js/anim.js` ask for them; since Phase 76 `js/paintfolk76.js` draws over them, and `PIXELFOLK.choose` (`js/pixelfolk75.js:544-566`) knows only `_a1`, `_a2`, walk, talk and hurt. I ran it: `kaelen_chest`, `_p20stoop`, `_p20limpA`, `_p20flinch`, `lyra_a1`, `lyra_a2` all come out as `idle`. Lyra sings with her mouth shut and her hands at her waist. The suites pass because they read `e.animSprite`, not the picture.
2. **In the story scenes they do not move at all.** The Boar, the Rite, the Greening, the rope, the night deck, the meadow, the Hollow, the well-house and the herald all put them down as `kind: 'deco'`. The moving paintings take only `kind: 'npc'` (`js/paintfolk76.js:597`). So in the Greening Lyra walks the lanes and the whole singing corridor, about half a minute each, as a still picture that slides. This is where they are seen most outside the woods, and one change to that line (or `paintfolk: true` on the figures) wakes walking and standing in all of them. **The new figures must take decos, or most of the work will not be seen.**
3. **Kaelen sharpens a blade at the fire** (`js/companions.js:284-296`). He has no blade in any book: "The Dissonant Blade" is a title. His own hand-work is the tape, the string and the charcoal. The bodily part of it is already painted over (0.1); the spark is still drawn.
4. **Lyra's painting is not the book's Lyra.** Book: "small and dark and plainly dressed" (B1 l.1396). Painting: a red braid, and as tall as Kaelen. Clothes too: from the Rite on she is in a white shift, then a borrowed coat. See section 3 and question 1.
5. **Kaelen's sleeve.** Whenever he is among people, from Day 2 to the needle on Day 11, the arm is under a laced felt sleeve (B1 l.646, l.2337, l.3096). He tears it off for the fight at the Boar and wears it again that same night, torn across the knuckles (l.1584, l.1709, l.1883). From Day 11 on it is gone (l.3498, l.3688). The painting is bare-armed always.
6. **The Series Bible asks for this:** "Every recurring combatant owns two or three named, repeatable moves that the reader learns" and "Kaelen breaks load paths because he is an engineer" (SB l.99). And "Lyra never picks up a sword." (SB l.85)
7. **He breaks; she listens.** He "did not fight like a soldier" (B1 l.1590). She "was not a fighter and knew it" (B1 l.4379). If their moves look trained, they are wrong.

---

## 1. Kaelen: what the books say

### How he looks

| Day | Quote |
|---|---|
| 3 | B1 l.1394 "Tall. Thirties. Charcoal under his nails and in the creases of his knuckles, and a face that had been handsome before it was made to do something it did not want to do for a very long time." |
| 3 | B1 l.1394 "a thin, high, sweet ringing, faint through the felt of his left sleeve" |
| back story | B1 l.482 "his left arm turned to glass from the fingertips to the shoulder. Glass the color of a winter sky, pale and blue and clear, with the shadows of his own bones visible inside it when the light was right." |
| 2 | B1 l.1129 "inside it she could see the long shadows of his bones, the two bones of the forearm and the little bones of the hand strung like beads" |
| 2 | B1 l.592 "at the shoulder it did not stop cleanly. It gave way in a ragged frost-line, where clear glass clouded to a milky sheen and the sheen faded into skin." |
| 2 | B1 l.646 "put on the one coat he owned that had never carried charcoal, and last of all he drew the felt sleeve up over the glass arm and laced it tight at the shoulder" |
| 2 | B1 l.1113 "His jaw was set so hard she could see the muscle jump." |
| 3 | B1 l.1883 "where the felt was torn across the knuckles" (the sleeve, on again) |
| 11 | B1 l.3688 "with his left sleeve gone and his arm blazing like a lamp with a white-hot wick" |
| 17 | B1 l.5706 "the frost of the tideline had crossed the collarbone and come down onto the chest in a ragged crescent" |
| 18 | B1 l.6176 "past the collarbone, across the top of the chest, and three inches from the notch of the throat" |

- **Bibles.** SB l.304 "Thirty-four. Vanguard. Left arm of cyan Light-glass, Stage Three and spreading." V1 l.119 says "late Stage 4", which Book One contradicts: Heartglass has not come. No source gives his hair, eyes, beard or height in feet.
- **The tideline** (B1 l.6174): one finger at midsummer, two and a half on Rootday, three after the bell, four after the Golem, four and a half at the end.
- **What the arm does by itself:** it rings always; it goes higher near a bell or a press (B1 l.668, l.4319), low and full after it has fed (l.1855, l.1709), and runs green when she breathes on it: "a faint green warmth rising through the pale blue like dye through water, up the wrist and the forearm and into the elbow" (l.1143).

### How he stands, walks, sits, rests

| Day | Quote |
|---|---|
| 2 | B1 l.572 "Kaelen Vance slept with his arm in a trough of sand." and l.574 "lie on his right side with his left arm buried to the shoulder" |
| 2 | B1 l.602 "he walked them in the half-light the way a shepherd walks a fold" |
| 2 | B1 l.608 "The glass hand he kept against his chest. It was no good for fine work anymore. It could still hold, and it could still hit" |
| 2 | B1 l.1111 "He stood in the middle of the room as though he did not know where to put himself." |
| 2 | B1 l.1145 "Kaelen let out a breath that went on for a long time. His shoulders dropped an inch." |
| 2 | B1 l.1245 "At the door he paused, hand on the latch, and looked back at the room" |
| 3 | B1 l.1649 "the way he stood between the Cantor and the rest of the world without seeming to know he was doing it" |
| 3 | B1 l.1717 "He walked down the terraces at an engineer's pace, looking at the things an engineer would look at" |
| 4 | B1 l.1915 "Kaelen sat very still on the edge of the cot, with his glass arm ringing low and full in the dim room, and did not move, and did not breathe." |
| 12 | B1 l.4034 "Kaelen came and stood beside her and did not say anything, because there was nothing to say that she could answer." |
| 17 | B1 l.5704 "sitting against a tree with his coat off and his shirt open, doing something to his own chest with a piece of string" |
| 17 | B1 l.5212 "stood with his back against the shelves and his right hand over the seam at his shoulder, as though he could hold it shut" |
| 17 | B1 l.6132 "Kaelen got to her and did not touch her and knelt a yard away with his arm ringing low and full" |
| 18 | B1 l.6172 "sitting on the keel-block in the grey light with the string and the knots" |

He hums when it hurts: "And under his breath, the way he always did when something hurt and he thought no one was listening, he hummed." (B1 l.1247). "Low. So low it was nearly under the floor." (l.1249)

### His hands at work

| Day | Quote |
|---|---|
| 2 | B1 l.608 "He knelt and packed turf over two of its vents with his right hand and listened until the breathing slowed." |
| 2 | B1 l.594 "He wrote the number on the wall with a nub of charcoal, under all the other numbers" |
| 11 | B1 l.3064 "He knelt on the boards with the needle in his fingers and looked at them as though they belonged to someone else" (and l.3046: they were shaking) |
| 11 | B1 l.3186 "kneeling on the collar walk with the drum's warm brass against his shoulder" |
| 11 | B1 l.3108 "Kaelen had to put the heel of his right hand against the boards for a moment." |
| 12 | B1 l.3934 "Kaelen knelt down and put his hand into the mat of roots." |
| 12 | B1 l.4042 "found a nub of charcoal in his coat pocket and wrote on the underside of the deck-beam over the third crate" |
| 17 | B1 l.5102 "he worked the way he always worked, which was the only thing he had that still functioned properly" |

### How he fights

| Day | What | Quote |
|---|---|---|
| 3 | Bares it | B1 l.1584 "The glass man tore the felt sleeve off his left arm with his teeth." |
| 3 | Pulls her clear | B1 l.1582 "reached her in two strides and took her round the waist with his right arm and pulled her bodily away" |
| 3 | Walks in | B1 l.1588 "Kaelen Vance put Lyra Ashgrove behind him and walked into them." |
| 3 | Through it | B1 l.1590 "He did not fight like a soldier. He fought like a man breaking up a wall. His glass fist went into the nearest hound's flank and through it" ... "His face was perfectly blank. He looked like a man chopping wood." |
| 3 | From above | B1 l.1606 "Then a pale blue fist came down through the middle of it" |
| 3 | After | B1 l.1618 "stood in the middle of the room with his left arm hanging bare at his side, blazing and ringing" ... "He was looking down at the arm as though it belonged to someone else, someone he did not like very much." |
| 3 | Drinks a sound | B1 l.1855 "He laid his glass hand flat against the side of the bronze, the way you lay a hand on a struck bell to stop it ringing" |
| 11 | Under, and the knee | B1 l.3254 "Kaelen went under it and hit the thing in the knee-joint with his glass fist." |
| 11 | Why | B1 l.3256 "He had never fought anything in his life until three days ago, and he did not fight now. He broke things." |
| 11 | Drinks a machine | B1 l.3264 "he got his glass hand flat on the boiler and the arm pulled, the way it had pulled the bell out of a Legionnaire's helmet" |
| 11 | Shields | B1 l.3324 "grabbed Lyra by the arm and put her behind a chain-drum and got the glass arm up over them both" |
| 11 | Out of the air | B1 l.3688 "when the jitter came over the rail he took it out of the air with his glass fist" |
| 16 | Back to a pillar | B1 l.4319 "get his back to the nearest pillar" |
| 16 | A bad blow | B1 l.4331 "His ribs went off like a dropped tray the instant he swung, and the pain folded him a half-beat early" |
| 16 | The shoulder | B1 l.4393 "drove his right shoulder into the man's hips, which is not a technique" |
| 17 | It does not always work | B1 l.4726 "saw Kaelen's whole body stop dead against three hundredweight of standing iron that did not move an inch" |
| 17 | The one strike | B1 l.6098 "Kaelen came out of the dark behind it at a dead run with his left arm bare and blazing and his ribs grinding and he hit it with everything he had left" |

### How he is hurt

- B1 l.3260 (11) "Something went in his ribs. He got up anyway". From here to the end of the book he has cracked, then broken, ribs: l.4427 "two of the three had gone from cracked to broken".
- B1 l.4345 (16) "his left arm locked rigid from fingertip to collarbone like a bar of iron and would not answer him at all"; l.4347 "He went down on one knee in the water with a dead arm".
- B1 l.4738 (17) "the whole limb had gone rigid from fingertip to collarbone with the sound still pouring through it, and he was on his back on the flagstones"; l.4822 "When he could stand, he went out to the porch and was sick in the leaf-mould".
- B1 l.4447 (16) "stood at the top of the steps with his arm hanging ringing and flat".

### LATER: not to be shown

| Where | What |
|---|---|
| B2a l.350 | "with his coat on in warm weather and his collar up" |
| B2a l.471 | "caught the blade and the wrist and the whole man on the flat of the glass and let him break himself on it" |
| B2a l.527 | "He stepped in — one pace, inside the arc" ... "and put his glass hand flat on the man's chest and shoved him into the cliff wall" |
| B2b l.182 | "he stood somewhere with his back to a wall and his collar up and looked at nothing" |
| B2b l.785 | The glass "came up out of his shirt in a sheet of pale cyan along the whole length of the collarbone toward the hollow of his throat"; the green in it is from the Chime |
| B2c l.2629 | He turns and "put his body between her and the falling shape" |
| B2c l.2771 | He holds her: "lying across his chest like a child, limp" |
| B3a l.27 | Asleep against the press, "His left arm lay bare across his chest." The **black canvas sack** over the arm is Books Two to Four |
| B3a l.233 | "The whole arm went green." The Velocity glass |
| B3b l.1619 | "lock out straight from his shoulder, like a bar of glass bolted to his body" (the same lock as at Whisper-Grove, so l.4345 may be shown and this may not) |
| B4a l.596; B4b l.2250 | "his back against the bulkhead and the sack on his arm"; "In the morning he measured the tideline with Lyra's knotted string" |
| B4b l.2866 | Another man's voice out of his mouth |

---

## 2. Lyra: what the books say

### How she looks

| Day | Quote |
|---|---|
| 3 | B1 l.1396 "She was small and dark and plainly dressed, with a rag wrapped round her right hand, and she crossed the room the way certain captains cross a deck." |
| 1 | B1 l.296 "with her shawl pulled close and the tiredness humming in her ribs" |
| 1 | B1 l.448 "She kept her eyes on the path and her hands in her shawl and her mouth closed" |
| 6 | B1 l.2315 "with her shawl around her shoulders and her hands in its folds, with a bruise on her cheekbone that had not been there on Hearthday and a split at the corner of her mouth" |
| 11 | B1 l.2912 "A shift of white wool, new" ... "They took her boots and gave her sandals of pale leather. They took her shawl" |
| 11 | B1 l.2914 "They washed her hair. They combed it out." ... "buckled around her neck a gorget of thin gold" |
| 11 | B1 l.3702 "blood down the front of a white shift that had been white that morning and a hole under her jaw where a copper wire had been" |
| 11 | B1 l.3834 "wrapped in Vane's own coat with her white shift stiff and black down the front" |
| 16 | B1 l.4301 "at the white shift under the borrowed coat, and the mark under her jaw where a wire had been, still scabbed, still weeping a little" |
| 17 | B1 l.5808 "with her hair falling forward" |
| 18 | B1 l.6278 "in a borrowed coat with her hair unbrushed and the mark of a wire under her jaw" |

- **Bibles.** SB l.314 "Thirty-three. Support." SB l.85 "Lyra hears pitch, distance and how many". Her hair's colour is given nowhere but in "dark"; LATER, B2c l.2425 has "the Cantor's small brown fingers".
- **The shawl** is her mother's, eleven years worn (B1 l.2912). It is left in Oakhaven on Day 11 and the town goes under. After that she cannot be wearing it.
- **Her right palm** grows root-hairs she pulls out (l.398, l.1089): that is the rag.

### How she stands, walks, sits, rests

| Day | Quote |
|---|---|
| 1 | B1 l.278 "Lyra sat back on her heels on the rush-matting and discovered that she was shaking." |
| 1 | B1 l.448 "She walked at exactly the pace she had been walking before. She did not hurry and she did not slow." |
| 1 | B1 l.516 "She pulled her shawl tight and drew up her knees and listened to the dark on the other side of the Hedge." (the flat stone, l.510 "sit with her back to the thorn") |
| 3 | B1 l.1404 "She stood at his shoulder with her wrapped hand resting on the back of his stool" |
| 6 | B1 l.2317 "She stood very straight now under three hundred stares and did not look at anyone." |
| 11 | B1 l.3000 "sitting on a stool in a white shift with her hands in her lap" |
| 11 | B1 l.3086 "Her hands closed on the edges of the stool until the knuckles went white." |
| 12 | B1 l.4032 "her hands on the rail did not move" |
| 16 | B1 l.4421 "would sit on the Moot-house steps afterward for a long time with her hands hanging between her knees" |
| 17 | B1 l.5298 "with a slate on her knees" |
| 17 | B1 l.5758 "sitting on the keel-block the crew had chocked under the bow, with a blanket round her shoulders and the slate on her knees" |
| 17 | B1 l.5902 "She sat down on the moss in front of him — not beside him; in front, where he would have to look at her" |
| 17 | B1 l.5998 "Lyra put her head down on her knees." |
| 17 | B1 l.6132 "her legs stopped and she went down on them in the wet moss" |
| 18 | B1 l.6320 "she put her hand in his — the glass one, the left, the cold one with the ringing in it" ... "and stood beside him looking east" |

### Her hands at work, the jar, the slate, the reeds

| Day | Quote |
|---|---|
| 1 | B1 l.248 "knelt at the foot of Ruth Madder's bed with a clay jar pressed to the great tight curve of Ruth's belly and her own lips pressed to the jar's neck, and she hummed" |
| 1 | B1 l.350 "She took his hands in hers, carefully, by the wrists, and turned them to the lamp." |
| 1 | B1 l.504 "She oiled them every month, because he always had." (the seven pipes on their pegs, not played in two years) |
| 2 | B1 l.917 "Lyra knelt beside him, cupped his small hands in hers, and began." |
| 2 | B1 l.977 "She pressed her lips to his hair and breathed the Root note, soundless" |
| 2 | B1 l.1087 "opened her mouth and shook her head, and pointed at her throat, and wrote on a slate" |
| 2 | B1 l.1139 "She lifted his glass hand in both of hers, and bent her head, and set her lips to the inside of the glass wrist, where a pulse would have been, and breathed the Root note into it." |
| 4 | B1 l.1937 "sitting on the edge of the loft bed with a clay jar pressed to the hollow of her own throat" |
| 11 | B1 l.3314 "going along the line and taking them off the handles one at a time by the wrist" |
| 12 | B1 l.3844 "She took it, and the chalk, and held them in her lap for a long moment. Then she wrote four words and turned it around." |
| 12 | B1 l.3854 "She wiped the slate with the heel of her hand" |
| 16 | B1 l.4249 "She wiped the slate with her cuff and wrote again, harder, so the chalk squealed." |
| 16 | B1 l.4297 "came forward through the water then, and held up the slate" |
| 17 | B1 l.5398 "carried it to the door and held it up into the fog with both hands" |
| 17 | B1 l.5768 "Then she wiped the slate with her sleeve and wrote, and turned it round." |

**A single pitch-reed is LATER** (B4b l.1865 "The last wind-reed in the Reach. A hand long"). In Book One she owns seven pipes she does not play. She carries a **tuning key**: B1 l.4375 "four inches of square steel, heavy in the hand, with a socket at the end for a peg".

### How she sings, and what it costs

| Day | Quote |
|---|---|
| 1 | B1 l.280 "Her voice felt scraped. It always did, after." |
| 3 | B1 l.2015 "put her lips together and whistled — very softly, in the Narrow — the falling fifth" |
| 4 | B1 l.2145 "Lyra stood up in the mud of the water-meadow, and opened her mouth, and sang." and l.2155 "It hurt like swallowing glass. She did not stop." |
| 11 | B1 l.3122 "sitting on a stool on a platform four hundred feet under Oakhaven in a white shift with blood on the collar, began to sing" |
| 11 | B1 l.3446 "walked down the middle of her own town singing a corridor open, with sixty people in a line behind her" and l.3440 "a circle perhaps eight feet across" |
| 11 | B1 l.3486 "Her throat tore on the third line and she went on through it" |
| 11 | B1 l.3538 "she got up on the mounting-block by the gatepost with Kaelen holding her by the belt so she could be seen, and she screamed it again" |
| 12 | B1 l.3950 "her whole body went into it, and the third time her hand went up to the hole under her jaw where the wire had been and stayed there" |
| 17 | B1 l.5970 "a cracked, ruined, barely-pitched thing, two tones lower than it had been a fortnight ago and furred like a split reed" |
| 17 | B1 l.6040 "stood in the moss between two silver willows with her hands at her sides" and l.6080 "She lifted her chin and sang her father's name into the dark four times" |

**She sings with her hands at her sides or in her lap. Nowhere does she throw her arms wide to sing.** The painting `lyra_a2` does.

### What she does when there is a fight

| Day | What | Quote |
|---|---|---|
| 3 | A hand on the heart | B1 l.1526 "She laid her wrapped hand flat on his chest, over his heart, and looked up into his face" |
| 3 | The quietest thing | B1 l.1594 "kneeling in the middle of them with two children's faces pressed into her chest" and l.1596 "She was being the quietest thing in the room." |
| 4 | Carries him | B1 l.2167 "she caught him up in her arms" ... "and she turned and ran for the culvert" |
| 16 | The stone | B1 l.4353 "she got it up out of the water with both hands and brought it down on the back of his skull"; then l.4361 "turned and was sick into the water" |
| 16 | Hears him, drops | B1 l.4369 "She heard his breathing" and l.4371 "She dropped flat into the water." |
| 16 | The key | B1 l.4377 "She put it into the side of his knee." |
| 16 | Gives ground | B1 l.4379 "she was already moving backward, because she was not a fighter and knew it" |
| 16 | **The whistle** | B1 l.4381 "She put two fingers in her mouth and whistled." and l.4383 "sharp as a thrown stone" |
| 16 | Points | B1 l.4387 "She pointed. Not at the man in front of her — at the third proctor" |
| 17 | Asks for a note | B1 l.4782 "palms up, thumbs together, the way a Cantor asks a frightened child in a sickroom for a note" |
| 17 | The doorway | B1 l.5432 "put herself in the doorway with her back to the thing that wanted her and her arms out wide across the frame" |

Hurt: B1 l.4734 "Her knees went." ... "She was on the flags with her palms over her ears and her mouth open"; l.5446 "bled from the mouth where something in her throat had torn again, and did not make a sound, and did not move"; l.3702 "came over the rail like a dropped coat".

### LATER: not to be shown

| Where | What |
|---|---|
| B2c l.2367, l.2409 | On Lumina "barefoot in her white shift", her father's reed in its case at her belt |
| B2c l.2597 | "her head thrown back and the cords standing out in her throat": her voice goes for good on 13 Ashfall |
| B3a l.1621, l.1629 | The **burned right hand**, bound in linen; Halla in a sling (B3a l.1900, B3c l.815) |
| B3a l.957 | "with her slate round her neck": on a **cord** from Null-Watch on. In Book Two it is on her belt (B2b l.66). In Book One it is in her hands |
| B3b l.1631 | The whistle that tears her and breaks the lock |
| B4a l.64; B4b l.66 | Hetty Bram's heavy coat |
| B4a l.2325; B4b l.1881 | Conducting with a raised hand; pointing at the woman's mouth over the reed |

(`js/prologue17.js` is an extra set in Frostmonth and may use its own.)

---

## 3. What the game has today

### Where they are

| Scene | Kaelen | Lyra | Made as |
|---|---|---|---|
| The clearing, Part One | `kaelen` (13.5, 16.5), `js/maps.js:537`; "charcoal-burner's hut" behind him | | npc, moves |
| Lyra's house, until the Rite | | `lyra` (8.5, 5.5), `js/maps.js:421` | npc, moves |
| The stone, night 41 | | `js/lyra51.js:103`, **standing**, scale 0.86; the text says knees drawn up | deco, still |
| The Boar, Day 3 | `js/boar48.js:135`, beside Vane | `js/boar48.js:136`, then behind the bar | deco, still |
| The Hollow, Grafters | | `js/grafters67.js:235`, four stages | deco, still |
| The water-meadow | | `js/meadow49.js:140` | deco, still |
| The warrant, the well-house | `js/church55.js:200` | `js/church55.js:180`, between two Legionnaires | deco, still |
| The Rite | `js/rite43.js:412`, **standing** at her stool, then at the drum | `js/rite43.js:404`: `lyra_seated` on the stool, stages 2 to 5; in the column, `:323` | deco, still |
| The Greening | `js/greening44.js:257`, a step behind her, by Orla `:463` | walks the lanes (1.5 cells a second) and the corridor (0.75), `:219, 260, 275`; the mounting-block `:299`; Orla `:462` | deco, **slide** |
| The rope | `js/rope45.js:222`; the jitter struck off-picture, `:318` | `js/rope45.js:223` | deco, still |
| The night deck, the hold | `js/ash50.js:314, 340, 341` | `js/ash50.js:313` | deco, still |
| Whisper-Grove | `kaelen_wg` (19.5, 42), `js/maps.js:885` | `lyra_wg` (27.5, 43.8), `:884` | npc, moves |
| The camp, Part Four | `kaelen_dw` (29.2, 42.6), `:1079` | `lyra_dw` (25.8, 43), `:1078` | npc, moves |
| **As your companion** | `js/party.js:8`, in `deepwoods`, `mausoleum`, `belfry` only | the same | npc, moves |
| The ring of lamps | strikes as **text**: `killEnemy` at `js/coda.js:419`; no Kaelen is put there | `lyra_dw` at `RING.bx`, `js/maps.js:1172`; hidden while the player is in her boots | npc |
| The choir, the Unended Office | your companion, if he is | (14.6, 11), `js/maps.js:1152`; sings 45 s | npc, stands |
| The herald | `js/herald66.js:226`: the ring, the trees, the bow | the same; answers at (27.5, 49.5) | deco, still |

Their words already say what the picture does not: "He is sitting with his back to the wreck, his glass arm across his knees, not looking at Lyra." and "She is sitting on a crate with her slate on her knees, listening to the trees." (`js/data.js`, `kaelen_dw` and `lyra_dw`). Both stand.

### The pictures

| Picture | Real painting? | What it shows, and its faults |
|---|---|---|
| `kaelen` 60 x 160 (`js/assets.js`) | Yes | Front, both arms clear of the body, both hands open and empty, feet whole. **The best base we have.** Faults: a patch of the glass's pale blue on his forehead (a few pixels, also in `_w2`, `_a1`, `_a2`); the glass a stronger cyan than "pale and blue and clear", no bones in it, and it stops at a torn shoulder seam with no frost-line |
| `kaelen_w1`, `_w2` | Yes | Walk steps; not used while the moving painting is |
| `kaelen_a1` 89 x 163 | Yes | Arm up and back, other hand out: the wind-up for "a pale blue fist came down" |
| `kaelen_a2` 78 x 144 | Yes | A lunge, the fist low. Good for the dead run |
| `lyra` 53 x 160 | Yes | **Hands in the way:** both at her waist over the shawl, a small key or pendant in them. Her arms cannot be cut from it, so the rig fixes them (`armsFixed`, `js/paintfolk76.js:79`). Feet whole. Red braid |
| `lyra_w1`, `_w2` | Yes | Hands hold the shawl's edges apart: the book's "hands in its folds". A better base for walking |
| `lyra_a1` 51 x 159 | Yes | Mouth open, one hand on her chest. **Good for the humming and the breath** |
| `lyra_a2` 99 x 159 | Yes | Both arms wide, head back, eyes shut. Arms and hands are clear of the body: **the only picture her arms can be cut from.** As a singing pose it is against the book; as the doorway it is the book |
| `lyra_seated` | Code, from her painting (`js/seated134.js`) | Front only |
| `kaelen_chest`, `*_p20flinch`, `_p20stoop`, `_p20limpA`, `_p20limpB` | Code, from the paintings | Never seen (0.1) |
| `img/p_kaelen.jpg`, `img/p_lyra.jpg` 96 x 96 | Yes | Faces for talk; the same two people |
| The skeleton Kaelen and Lyra | Code, `js/pixelfolk75.js:255, 390` | Off (`GFX.pixelfolk`) |

**Drawn, and looked at:** the moving Kaelen is good from the front and behind. From the side he is a slab with the arm stuck on it. When his arms lift, a scrap of his right hand stays on the coat's hip, a white seam opens under the right arm and two blue specks of the glass hand hang by the left thigh. Lyra from the side is a flat coffin-shaped board with her face folded in half, and whenever she does anything but stand still a one-pixel gap runs across the shawl. **Both need the Phase 218 `shape()` that gives a robed body a waist** (`js/moves221.js`).

### What moves them

- `js/paintfolk76.js:37` (`kaelen`: arms and shins cut, a `skirt` to the knee) and `:78` (`lyra`: head, torso, skirt, shins, no arms).
- Walking: `js/walk206.js`, the recorded walk; strides 0.30 and 0.27.
- Striking: Kaelen's one blow, `js/pixelfolk75.js:282` `attack`, six frames, a round-arm across the body. **Lyra has none**, which is right.
- `js/moves203.js`, `js/moves221.js` and `js/men221.js` have **nothing** for either. That engine takes foes only (`figOf`, `js/moves203.js:206`); for people it can only hold the last frame of one move (`F.still`, `:422`, made for the kneeling Aegis). It must learn `npc` and these `deco`s.
- Footsteps: his ring glass, hers are soft (`js/steps225.js:111`). Her rings of sound, `js/companions.js:257`. His light, `js/engine.js:236`.

### What they do in a fight (`js/party.js`)

| | Today | Picture |
|---|---|---|
| Kaelen, any foe chasing within 7 cells | Walks to 1 cell and hits every **1.3 s** for 5 to 11 and more by your level (`:240-244`); +35% on the Cacophony, 0.4 on a Quiet | the one round-arm |
| Kaelen, X, *Dissonant Blade*, every 25 s (`:176-186`) | He is **put** three quarters of the way to the foe in no time; 26, or 40 on the Cacophony; all within 3 cells reel 1.5 s | the same blow, longer |
| Kaelen below 35% | Hums the Root note | nothing |
| Lyra, a foe within 2.2 | Backs away toward you (`:245`) | walks |
| Lyra, you below 45%, every 18 s (`:277-287`) | The tending breath, or the note once `lyra_voice` | nothing |
| Lyra, X, every 35 s (`:187-201`) | *Whistled Fifth* before her voice, *Calling-Song* after: stops the Cacophony | nothing |
| Hit | up to every 1.6 s; at 0 they go **down** and are back at the camp | the whole body bends back ("hurt"); not with No flash on |

**Co-op, by reading:** the companion's id is `companion`, which is in no list the guest has, so it goes over as a bare sprite (`descOf`, `js/sync19.js:396-401`) and is most likely a still painting there. The guest must see the new acts.

### Which tests hold them

- **By name:** `companions` (chest and hum rise together; flinch; limp; **sharpening strokes and sparks**; rings), `folk20` (the painted hurt frames), `paintfolk76` (`:105` pins a checksum of both models: a new rig changes it), `pixelfolk75` (Kaelen can strike, the glass is on the left), `creatures` (`:253-304`, his arm glows; `:172` turns the moving paintings off), `boots125` (`:155-166`, her seated picture and when she stands), `rite43`, `portraits`, `companion-talk`.
- **By scene:** `boar48`, `lyra51`, `meadow49`, `grafters67`, `church55`, `greening44`, `rope45`, `ash50`, `canon32` (the ring), `herald66`, `unended226` and `coopvoices226` (he may be struck; she sings), `quiet226`, `nineteen226`, `night13`, `r3narrow28` (the aimed whistle), `phase4567`, `epilogue`.
- `tools/dev/suites-for.sh -f` on `companions`, `party`, `seated134`, `paintfolk76` and `pixelfolk75` names more: `air11`, `enemy-fx`, `folk14`, `moves203`, `moves214`, `opt8dec`, `opt12dec`, `walk206`, `visual`, `motion10`.
- **To be taught, not dodged:** `companions` on the whetstone; both hurt suites on what is actually drawn.

---

## 4. Moves worth making

Timings and poses are [PROPOSED]. "Ours" says what else is. Order is by how long I judge a player looks at each, from the code: a companion is beside you through three maps, the camp is come back to often, the Greening walk is long.

### The ten seen most

| # | Who, move | When it is seen | The book | Ours |
|---|---|---|---|---|
| 1 | **Kaelen walks**, the glass hand kept against his chest, only the right arm swinging; after the casing a little short on the left for the ribs | Behind you all through the woods, the House and the belfry; the Greening | B1 l.608 "The glass hand he kept against his chest."; pace, l.1717; ribs, l.3260 | How much the ribs show. It frees him from the common walk at once |
| 2 | **Lyra walks**, hands in the folds, never hurrying, eyes on the path | The same; the lanes, the corridor | l.448, l.2315 | In a coat after Day 11, the hands hold it shut |
| 3 | **Kaelen goes through it:** two strides in, no guard, the fist straight into the side and *through*, a pull back; the face blank | Every 1.3 s of every fight | l.1588, l.1590 "like a man breaking up a wall" | Three ways of one blow, in a fixed order: into the flank; down from above (l.1606); a backhand for the next one |
| 4 | **He looks at the arm.** It hangs, bright, he turns his head down to it, then away | The end of every fight | l.1618 | Its length, about 1.6 s |
| 5 | **Lyra hums:** chin down, one hand flat at her breastbone, the mouth just open | All the time she follows; the camp | l.1249 is his; hers is in the Narrow, l.919, l.921. Picture: `lyra_a1` | The hand |
| 6 | **Kaelen sits**, back to a tree or the wreck, glass arm across his knees; pulls the collar open, thumbnail at the mark, holds up the string | The camp, for all of Part Four; the hold; the keel-block. **In place of the whetstone** | l.5704, l.5706, l.6172 | He stands to go with you |
| 7 | **Lyra sits**, slate on her knees, writes, wipes it with her sleeve, turns it round to you | The camp; Whisper-Grove; every talk before `lyra_voice` | l.5758, l.5768, l.4249 | Standing, she writes with the slate on her forearm |
| 8 | **Lyra sings**, hands at her sides, chin up; the third line costs her and a hand goes to her jaw and comes away | The Greening corridor (long); the choir, 45 s; the ring; *Calling-Song* | l.6040, l.6080, l.3950, l.3486 | One pose for the bars, one for the cost |
| 9 | **Lyra whistles:** two fingers to her mouth, a sharp lean, then **points** with the other hand at the one it stopped | *Whistled Fifth* | l.4381, l.4387 | The two joined into one move. Nobody else in the game does it |
| 10 | **Kaelen hurt:** folds over the left side half a beat after the blow, right hand to the seam at his shoulder, hums | Whenever he is hit; held below 35% | l.4331, l.5212, l.1247 | It takes the place of the unseen chest-hold |

### The rest

| Who, move | When | The book | Ours |
|---|---|---|---|
| **Kaelen: one dead run, one blow** | X, *Dissonant Blade*; **the ring**, where he is now only words | l.6098 "at a dead run"; SB l.306 | He should cross the ground, not be put there: about 0.5 s of running (a rule change; ask). Picture `kaelen_a1`, then `_a2` |
| **Kaelen: under it, and the knee** | On anything large (Golem, Chord-Warden) | l.3254 | Which foes |
| **Kaelen: lays the hand flat and drinks it** | Finishing a Legionnaire-kind or a machine; a Dirge | l.1855, l.3264 | The room goes quiet for a breath; the arm rings low after |
| **Kaelen: puts himself between** | Standing, when Lyra or you are the one hunted | l.1649, l.1588 | One step across |
| **Kaelen: the arm locks** | A 741 fork is struck near him (Proctor, Pressman) | l.4345: one knee, the arm a bar | Whether it happens to him in play |
| **Kaelen kneels** | The needle; the drum; Hob; the moss | l.3064, l.3186, l.3934, l.6132 | |
| **Kaelen writes on the beam** | The hold, the herald's beam | l.4042, l.6180 | |
| **Kaelen and the clamps** | The clearing, Part One | l.602, l.608: kneels, right hand, turf, listens | One round of the four |
| **Lyra breathes on him** (or on you) | The tending breath | l.1139: both hands take the wrist, head bent, green runs up the glass. For you, l.977: close to the ear | On you it cannot be seen in first person beyond her coming close |
| **Lyra kneels to small hands** | The Hollow, Pim, Lissa, Hob | l.350, l.917 | |
| **Lyra on the stone** | Night 41 | l.516: knees drawn up, back to the thorn | |
| **Lyra gives ground** | A foe within 2.2 | l.4379: backwards, facing it, a hand out behind her | |
| **Lyra drops flat** | A wide blow from behind her | l.4369, l.4371 | Whether she may truly avoid it |
| **Lyra holds the door** | Not in the game as her: at the porch it is you | l.5432 | Keep `lyra_a2` for it |
| **Lyra is the quietest thing in the room** | The Boar, behind the bar | l.1594, l.1596 | |
| **Both: the moss** | After the ring; the bow at dawn | l.6132, l.6152, l.6320: a yard apart, and then her hand, sideways, without looking | Text now; the hand at the bow is the glass one |

**Down.** `partyDowned` sends them back to the camp at once. A second of it would be right: he goes to one knee and then over the arm (l.4347); she goes "like a dropped coat" (l.3702). No blood on the screen beyond the mouth (l.5446).

### Whose parts can be reused

| Need | From |
|---|---|
| The body with a waist, long coat, boots | `MOVES221.robe`, `ghosts`, `shape`, `mendHem` (`js/men221.js`, `js/moves221.js`) with Brennick's sheet (`captain`, `js/men221.js:121`), a long-coated man of the same build |
| Sitting, knees up, arms along them | The slag-ghast's `sit` (`js/figs228.js:209`) for Kaelen; the Hollows' seated gestures 18 `count`, 20 `rock`, 21 `sew` (`js/figs225a.js:152-160`) for Lyra's slate |
| Kneeling | Clip `fixKneel`; the kit's own `KNEEL` |
| A blow through, a shove, a run, a flinch | Clips `hook`, `shove`, `knock`, `hitChest` (`js/clips221.js`). There is no run among them; the recorded walk with more stride and lean would do |
| Parts of a second state (sleeve on, glass brighter, green in it) | `states` in `MOVES221.make`, as the Office's crack; brightness by step, as the slag-ghast's `heat` (`js/figs228.js`) |
| Held still for someone who is no foe | `F.still`, as the Aegis on its knee |

**Too near someone else's, so keep apart:** Kaelen's down-stroke and the slag-ghast's hammer or the Golem's fist (his has no wait and goes through); the flat hand and the Proctor's press at the neck; her arms wide and the Office's fifth part; pointing and the Outrider's levelled bow.

### Which painting to build on

- **Kaelen:** his standing one, nothing in the way. In code: mend the brow, take the scraps off the hip and thigh, pale the glass, add the frost-line. The felt sleeve for the town can be made from the arm's own shape as a state. No new painting is needed.
- **Lyra: she cannot be done well from what there is.** Her hands are in the way in the standing picture and the arms can only come from `lyra_a2`. By the book her hair, her size and her clothes after Day 11 are wrong too. A new painting, arms a little out from the body and hands empty and open, shown to the owner first; and a second in the white shift and Vane's coat, since that is what she wears for all of Parts Three and Four, where she is your companion.

---

## 5. For the owner to decide

1. **Lyra's looks.** The book says "small and dark and plainly dressed". The game has had a tall red-haired Lyra from the start, in her painting, her portrait, the prologue and one of the faces at creation. The rule is that the books win. A new, dark Lyra everywhere, or does the red braid stand?
2. **Her clothes after the Rite.** White shift stained black under Vane's coat, the wire's mark under her jaw, no shawl, from the ship to the end of Book One? It is the book's, and it needs its own painting.
3. **Kaelen's sleeve.** Felt sleeve laced on in the town until the Rite, off for the fight at the Boar, and bare from the Greening to the end? That is the book. In the clearing, where you first meet him, he may be bare: he puts it on only to go in (l.646).
4. **The whetstone.** May it go, and the string and the tideline take its place? He owns no blade in the books.
5. **The dead run.** May *Dissonant Blade* have him really run to the foe (about half a second, and he can be stopped on the way), and may he be seen to do it at the ring of lamps, where today it is only told? Both change something that is a rule now.
