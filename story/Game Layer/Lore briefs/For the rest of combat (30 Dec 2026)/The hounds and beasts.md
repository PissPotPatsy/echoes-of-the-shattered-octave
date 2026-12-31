# Combat, Phase 230: the hounds and the beasts

30 Dec 2026. Read from `/home/claude/wt/p229` (commit 7974544c). Nothing in the repo was changed; no browser, no tests, no commits.

**How to read it.** Books beat bibles. The game shows Harvestmonth 419. **LATER** = the line belongs to a time after that: it may tell us what a beast is like, but nothing in it may be shown. **[PROPOSED]** = invented here. Every number (seconds, cells, harm) is a guess until the owner has played. Quotes are word for word, with the books' italics left out; a script checked every one that has a line number beside it (section 14).

| Short | File |
|---|---|
| B1 | `story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md` |
| B2a, B2b, B2c | `story/Books/Book Two - The Great Discord/`: Part One Ch1-3, Part One Ch4-7, Part Two Ch8-14 |
| B3b | `story/Books/Book Three/Part Two Ch5-8.md` |
| B4a | `story/Books/Book Four/Part One Ch1-4.md` |
| SB; V1, V2, V6, V8 | `story/World Bibles/`: the Series Bible (canon); the numbered volumes |
| P89 | `story/Game Layer/Phase 89 - The Continent (lore and great cities, for ruling).md` |
| the brief | `story/Game Layer/Lore briefs/For the figures to come (30 Dec 2026)/Hounds and beasts.md` |

---

## 0. What to know before building

### Ruled since the brief was written

1. **The wolf stays.** The brief's question 1 is answered. 02:33: "The original hound stays as it is painted"; 02:42: as it is, "only better painted"; 04:18: painted again, with the burning white eyes, the light in the body and the crouch. "How it moves, hunts and ends may still follow the book" (`Rulings of 30 Dec 2026.md`). **So the brief's tell, the mouths opening along its back, cannot be used.** The tell here is what the painting has: the crouch, the eyes, the light in the body.
2. Combat comes next, "with the hounds and beasts, whose moves are a part of it" (the same file, 04:17).
3. The brief's questions 2 to 5 (the drone, the sprites, five paintings, the keepers) are not ruled on in any rulings file I read (24 to 30 Dec). They are asked again at the end.

### Where the two briefs are wrong or thin, and what the books say

| The brief | The source | So |
|---|---|---|
| A hound flinches from "a blow of bronze on anything" | The flinch is from **glass** only (B1 l.1598, 2307). Bells and chimes **call** them (B1 l.310, 420), and so does a blow on wood (V2 l.59) | Bronze hurts a hound and calls the rest. Only bare glass and glass-fire make them cringe. The game's own mace already says so (`js/data.js:166`) |
| "In the Narrow, or by fire, it goes on pacing" | An ordinary fire does not keep them off. It draws them (B1 l.5946), and they came down the chimney of an inn (B1 l.1562) whose fire was never let go out (B3b l.1889) | A camp fire is no shelter from hounds. Only V2 l.463 has them circle one all night, and V2 is a bible |
| Never more than two run at once: marked as invented | "two of the hounds were coming for him" (B1 l.1606), of "Five of them. Six." (B1 l.1568) | It has a line. Keep it |
| Titans: "Nothing more" (the older brief, section 12) | SB l.417 has one in full | See section 11. Not for this phase |
| Weaverling: "None" for sources | True of the books. But the game already has a rule in Kaelen's mouth, "Cut the threads, not the spider" (`js/party.js:36`), and nothing in the fight bears it out | Used in section 5 |
| "The bible has no sheep at all" (V8 l.754) | The **book** has raw fleece packed into the Hedge "to swallow the town's sounds" (B4a l.1651, of the summer of 417; B1 l.430) | The Woolwight wears that wool. It gives its wool a rule: it swallows |

Otherwise both briefs stand. Of the brief's 89 quotes that carry a line number, 87 are right to the letter at that line; the two others are true words with the wrong number: a game line that is at `js/grove.js:365`, not `js/data.js:823`, and a sentence that is at V8 l.751, not 754.

### What is true of all of them

- **The books have one beast: the hound.** In all four books there is no mite, leech, swarm, weaverling, crawler, sprite, remnant, wolf or adder; `moth` and `spider` are figures of speech (B2c l.1165; B1 l.3792). Mire-drones, fret-crawlers, briar-sprites and shadow remnants are bible only. Weaverlings, the Brood-Mother, Hush-moths, the Woolwight, the lambkin, the Old Fleece and the Bleach-hound are the game's own.
- **One fight for all of them today** (but the horn, the Remnant and the Longest Night's two). `js/game.js:563` to 634: see or hear you, walk straight at you, stop at arm's length, hit. The draw back is 0.3 s for the Cacophony, 0.47 s for other small ones, 0.6 s for large (`js/strike200.js:88`). "X hits you for N" (`js/game.js:637`).
- **A tap is a thrust** (`js/game.js:2103`, 2222). No beast may need a swipe, a drag or a shot to die.
- **Every Cacophony is made to sound as if it bites or strikes, and to see you with eyes** (`js/game.js:573`: seven cells of clear sight, however quiet you are).
- **The codex tells everyone's weak side by class** (`js/upgrades.js:997`): "Weak to Glass, Bronze & Falling Fifth" for the Cacophony, "Standard steel & shot" for the rest. Each beast below wants its own words there [PROPOSED].

### Answers already taken (none may be used again)

Struggle out (Legionnaire, Proctor); off the line, cut it, a post between (Cutter-Man); parry the fourth (Teller); aside, then run at him (Outrider); out of the ring (Hushwarden); hold off, sword down (Brennick); strike while he writes (Mallow); round behind to the knee (Golem, Aegis); inside the chain (Flambeau); cross the line (Lamplighter); back from the low one, close or far (Sant); turn and look, back to a tree (Tongueless); swing under the bell (Deacon); three seconds of quiet, a hand on the wrist (Drowned Hollow); a Song into the gap (Dirge); stand still (Chord-Warden); keep moving, read the pillar, in the light (Unended Office); a sound elsewhere, back to the voice (Wearer); back off till it snaps (Weaver); walk out, set the lantern down, iron while it leans (Quiet); off the chain, strike the slack (Nineteen); fall in at its shoulder (Stray); take the tool (slag-ghast).

### Answers given here, one each

| Beast | The answer | For slow hands | Nearest to |
|---|---|---|---|
| Cacophony Hound | **Stand in its road and let it run onto your weapon** | Hold your guard up, facing it: no timing. Or be quieter than something else | a Wearer's pass (section 12) |
| Swarm | **Sweep it off** | Put out the steady sound they are feeding on | nobody |
| Hush-moths | **Put your light out; strike when they fold** | the same: there is no hurry in it | a Quiet, turned about |
| Weaverling | **Make it fall on its back** | Step out of the shadow on the floor | the Office's lowering |
| Brood-Mother | **Strike the face that has lit** | They light in order, from the top down | Mallow |
| Mire-drone | **Leave it be** | the same | nobody |
| Fret-crawler | **Find the stone that is not a stone** | the same; or go alone and walk past | nobody |
| Briar-sprite | **Do not stop; run them off** | Pull them off by hand | nobody |
| Woolwight | **Fight from inside a light: only its neck comes in** | Stay by the fire. It cannot come at you | nobody |
| Lambkin | plain, on purpose | one blow | |
| Old Fleece | **Strike the bell, not the beast** | It hangs there three seconds | the Unended Office |
| Listening-horn | **Come up behind it; shout down its mouth** | Walk behind it | nobody |
| Bleach-hound | the hound's, and **mind what is behind you** | Walk in the middle of the shade | the hound, on purpose |
| Shadow Remnant | none: be up before the last stroke | set out earlier | |

---

## 1. The Cacophony Hound (`hound`, `js/data.js:217`)

### 1.1 Every line in the books

**What it is**
- B2a l.99 "Aether-Glass is Spire-blood, and the Cacophony are torn-off pieces of Spire-song and hate it the way a dog hates a whip"
- B1 l.1562 "the way heat comes up off a summer road: a shimmer first, a wrongness in the air" ... "Then the shimmer thickened and had a shape, and the shape was a dog. More or less. A long low hound-shape made of air that jittered like a bad reflection. It had no eyes. It had mouths instead, along the length of its back like the gill-slits of a shark, a row of small wet mouths that opened and closed. Out of every mouth came a different sound."
- B1 l.1564 "A baby laughing. A cartwheel creaking. A church bell, bright and far off" ... "A man screaming run."
- B1 l.1566 "And from the mouth nearest its head, a quarter-tone flat: the last sheaf's in and the barley's high."
- V1 l.498 "Long-bodied, approximately canine, made of overlapping wrong notes that the eye keeps trying to resolve into fur."
- SB l.174 "Static with appetite, seen at the edge of vision as a jitter in the air, like heat-haze with teeth." ... "up close you can hear screaming inside them." ... "Hounds hunt in packs and come to music."

**How big, how many**
- B1 l.624 (its bed) "a rough oval a little longer than a big dog, where the dew had not formed."
- B1 l.1568 "Five of them. Six."
- B1 l.2307 "Dozens of them. More than he had ever seen at once."
- V2 l.462 "Pack, 4–12."

**How it comes**
- B1 l.1552 "from several directions at once — someone began to sing The Last Sheaf back." B1 l.1554 "In Davin Hale's voice." ... "Only wrong. A half-beat behind. A quarter-tone flat."
- B1 l.1562 "Not the door. The door was barred and felted and packed round with wool, and they didn't bother with it. They came in through the gaps — under the sill, down the chimney, through the chinks in the shutters"
- B1 l.3602 "They came into the Hollow through the canopy."
- B1 l.3786 "He heard them before he saw them, because that was how it always was"
- B1 l.3790 "The jitter came out of the crown of the nearest oak and dropped onto the line."
- B1 l.1576 (the Screaming Year) "when the first hounds came in off the harbor and took the girl in the next room"
- B2a l.89 "the same year the hounds came down out of the hills."
- B2b l.292 (LATER, of hounds in general) "in a single shriek, the way a hound comes through a wall"

**How it moves**
- B1 l.494 "on bad nights you could see their jitter in the air among the stumps, like heat shimmering off a summer road."
- B1 l.1606 "two of the hounds were coming for him across the felt tables, low and fast."
- B1 l.2209 "the jitter coming out of the tree-line and across the meadow, low and fast, a sound like rain beginning on a slate roof, and inside it, from a dozen small wet mouths, every sound they had ever eaten."
- B1 l.2211 "the things behind her were faster than anything in the world."
- B1 l.2307 "pacing, keeping pace." ... "And they would not close. They paced along the edge of the fields with the procession, a hundred yards off"
- B1 l.2341 "out along the tree-line the jitter paced and paced." B1 l.2307 "a jitter in the air along the forest's edge like heat above a summer road, pacing, keeping pace."
- B1 l.3792 "The jitter went down the line the way a spider goes down silk, and it did not stop at the old man. It went through him." B1 l.3800 "Then the thing went up the line after the women."

**What it goes for: the loudest thing there is, now**
- B1 l.247 "Too loud brings the hounds, too still brings the Hush"
- B1 l.310 "because hounds loved a chime."
- B1 l.346 "every hound in the pack turned away from the lane and toward the loudest voice in the Reach."
- B1 l.420 "By then everyone knew bells were how the hounds found you."
- B1 l.472 "And every hound between the quarry and the Flume heard him." B1 l.474 "he had kept singing all the way across the yard so that they would follow the song and not the child."
- B1 l.1582 "Every other hound in the room turned toward the gunshot." B1 l.1584 "And toward the laughter." B1 l.1586 "the loudest remaining sound in the Boar & Dulcimer."
- B1 l.1608 "She was being the quietest thing in the room." B1 l.1610 "And he, Vane, was the loudest."
- B1 l.1612 "He could have gone quiet and still, and let the two hounds cast about for the next loudest thing"
- B1 l.1616 "Both hounds turned from the bar and came for him"
- B1 l.2221 "The jitter behind her swerved." B1 l.2223 "like a gust of wind that has changed its mind, the whole pack of them veering away across the meadow toward the louder voice, the nearer voice"
- B1 l.2307 "They had come to the singing the way they always came to singing."
- B1 l.3598 "because by then the hounds had heard her." B1 l.3658 "singing so that the hounds would follow him and not the house."
- B1 l.5946 "no fire because a fire in these woods is a lamp hung out for the Cacophony."
- B2a l.91 "A hound hunts sound. A quiet hunts the opposite."
- V2 l.59 "Any impact on wood produces a bell-tone loud enough to attract Dissonance Hounds. No quiet combat in a forest." B4a l.1603 (LATER, of how it had been since 417) "any blow on wood had rung." ... "It should have brought every hound for a mile."
- One thing besides sound: B1 l.1594 "the hound at Davin's left side turned its eyeless head toward the movement."
- Against this, bible only: V1 l.492 "A scream attracts them. A spoken name attracts them more." The scenes have loudness, every time. The manuscript wins.

**What it does to you**
- B1 l.1588 "They were around him now like dogs around a fallen stag" ... "But the song was changing. It was rising in pitch, and thinning, and breaking into grains" ... "The edges of him were going soft. Grainy. Like a charcoal drawing someone was smudging with a thumb. Vane could see the hearth through his shoulder."
- B1 l.1618 "The first one reached his boots. He felt it the way you feel the moment before you fall asleep: a lurch, a loosening, the sound of his own laughter going grainy in his ears."
- B1 l.2227 "the song was going grainy, and he was going grainy with it, his edges softening and blurring, and still he sang."
- B1 l.2231 "the song — still going, in his voice, a quarter-tone flat — moving away across the grass toward the trees."
- B1 l.3794 (rewritten 30 Dec 2026: he holds his breath, and it takes his heart) "It took that. The front of his jacket jumped twice, out of time, and went in. His face lasted a little longer than the rest of him, holding its breath." B1 l.3798 "Just the hands, gripping the knot, for perhaps a second, before they came off and fell."
- What is left: B1 l.346 "They found his boots in the morning. Only the boots." B1 l.1650 "Davin Hale's boots stood on the flags by the hearth, side by side, still laced. Nothing else." B1 l.3806 "a pair of boots and a knitted cap and nothing else" ... "though there had been no blood"
- V1 l.498 "They do not bite. They harmonize with you, matching your Signature and then dragging it sharp until your body can't hold it. Death by hound looks like a seizure and sounds like a violin being tuned by someone furious." V2 l.462 "They do not bite; they harmonize with you and drag your Signature sharp until your body can't hold it."
- V2 l.463 "they circle a campfire and hum the party's own pitches back at them, slightly wrong, all night, and do not attack."

**What stops it**
- B1 l.494 "The hounds did not touch him. Everyone knew that." ... "But they would not go near the hut. The Grafters said it was the glass."
- B1 l.1572 "The Cacophony did not like glass. Nobody knew why."
- B1 l.1598 "Every hound in the tavern flinched. Every one of them — it was like watching a pack of real dogs cringe from a raised whip — flattened itself and shrank from that clean terrible ringing, and the mouths along their backs clamped shut all together."
- B1 l.2307 "whenever one drifted nearer, a Flambeau on that side raised his stave, and the white-gold fire in its cage flared, and the jitter flinched back into the trees."
- Glass-fire again: B2c l.1599 (of Oakhaven) "It had held back hounds." B2c l.2481 (LATER) "Hounds would not cross it." B2c l.2485 (remembered, the Screaming Year) "the beasts went round the procession in a wide circle whining like dogs in a storm." B2c l.2983 (LATER) "hounds would not cross glass-fire"
- A shut town: B4a l.1779 (LATER) "Hounds, the first fortnight, before we got the river gate shut."
- SB l.174 "All of them avoid Aether-Glass; the glassed can walk where others cannot."

**How it is beaten, and how it ends**
- B1 l.1580 "The glass shot took the nearest hound through its shimmering flank, and the hound came apart like a dropped tray of glasses played backward, a spray of bright falling notes and a shriek that was a dozen stolen voices shrieking at once. The mouths along its back went on singing for a moment after the rest of it was gone."
- B1 l.1602 "His glass fist went into the nearest hound's flank and through it, and where it went through, the hound's jittering substance fell apart into a spray of dying sound — a laugh, a creak, a scrap of hymn — and the glass arm drank it."
- B1 l.1604 "Another hound came apart in a shower of glass-bright notes."
- B1 l.1618 "Then a pale blue fist came down through the middle of it, and it burst into bright falling noise, and the second one broke and fled up the chimney, singing The Last Sheaf in Davin Hale's voice all the way up and out"
- B1 l.3802 "when the jitter came over the rail he took it out of the air with his glass fist and it burst into a spray of bright falling notes and a laugh"
- B1 l.6392 "in a spray of bright falling notes."
- B2b l.681 (LATER) "Hounds went into the glass as a shock, and then heat, and the tideline climbing a little toward his collarbone in a creep of frost."
- SB l.89 "Aether-Glass shot costs a sovereign a pellet and breaks the Cacophony" ... "every loud thing draws more; singing above the Narrow is a weapon that reinforces the enemy; a hound has to be hit with something that rings."
- V2 l.463 "a sustained perfect fifth against the pack leader collapses the whole pack." Bible only; no book has it. In the game already.
- V2 l.458 now has both, as the book does: "Glass shot breaks them. A Cantor or a tuned bell can also resolve them". "Breaking is loud and draws more; resolving is quiet and costs the singer."

**Where it has been**
- B1 l.624 "Inside it the grass was dry, and flattened, and when he dropped a pebble into the middle of it, the pebble struck the earth and made no sound at all."
- B1 l.628 "dead oval patches where no bird would land and no sound would carry for a day" B1 l.1921 "The hound's bed was five paces from his door."
- B1 l.1650 "a patch of hearthstone where the ash had gone dead and flat, and would not, Vane knew from long experience, make a sound when you stepped on it for a day or two."

Only for the record: B2c l.749 (LATER) "Like hounds that have got a scent."; B3b l.1889 (LATER) "Not when the hounds came up the Ladder."

### 1.2 What the game does, and where it breaks the book

| Today | Where | Against |
|---|---|---|
| Stands in front of you and hits, 3 to 7, by touch; "Cacophony Hound hits you for 5." | `js/game.js:605` to 637 | It does not bite and does not stop at you: B1 l.3792; V1 l.498 |
| You can "slip" its blow, or it "skids off your armour" | `js/game.js:628` | It goes through a man; there is nothing to skid |
| Sees you at seven cells however quiet you are | `js/game.js:573` | No eyes; it goes by sound. Quiet hides you: B1 l.1608, 1612 |
| Once after you, it is after you, whoever is louder. A stone turns it only before it has noticed you | `js/game.js:387`, 594 | It turns, in mid-run, to the loudest: B1 l.1582, 2223 |
| Dog's pads are heard | `js/steps225.js:105` | "a sound like rain beginning on a slate roof": B1 l.2209 |
| Is frightened by the fire flask | `js/kit12.js:166` | Only glass-fire: B1 l.2307, 5946. (It may burn; it should not flee) |
| A bed is "Bones, and a torn cloth." | `js/game.js:1554` | Dry flattened grass, nothing else. They leave boots, and no blood: B1 l.624, 346, 3806 |
| Sable: "Do not speak your own name near it." | `js/upgrades.js:950` | V1's rule, not the book's. Loud is what brings them |
| "Hound-Hide Boots" | `js/gear201.js:285` | It is made of air and has no hide. Small. Leave it, or rename the boots [PROPOSED] |

**What is right and stays:** "Static with appetite. Up close you can hear screaming inside it." (`js/data.js:218`); "it only annoys a hound", of iron (`js/data.js:153`); "It rings when it lands, so it hurts the Cacophony like glass does, and calls them like a bell." (`js/data.js:166`); they keep off the glassed (`js/game.js:600`); the glass drinks what it broke; the dead ground where one bursts (`js/narrow28.js:597`); Old Tam's song; the pack that follows a leader and breaks on the fifth (`js/narrow28.js:366`); "Something has heard you. A jitter in the air, like heat-haze with teeth." (`js/game.js:343`); it works your trail (`js/hunters13.js:111`); the Boar, the rope, the meadow and the Greening, which already say it by the book. Kaelen: "They won't touch the glass. Stay near me." (`js/party.js:41`). Lyra: "Stay low. I'll keep us in the Narrow." (`js/party.js:53`).

### 1.3 The fight

**In one line: it is a run, not a bite. It goes to whatever is loudest, straight through it, and comes round again. Stand in its road with something that rings.**

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Paces** | The patter of rain; one stolen sound in it | Five to seven cells off, level with you, side-on, for two seconds. **While you are in the Narrow it never runs.** After eight seconds of that it loses interest | Walk on, quietly | B1 l.2307, 1612; the numbers [PROPOSED] |
| **Goes to the loudest** | The head comes round | Of everything that sounds now: you, a partner, a companion singing, a shot, a rung bell, a struck oak, a bottle, a stone. The loudest; between equals, the nearest. It may change once in mid-run | Let something else be louder | B1 l.1582, 1610, 2223 |
| **The run** | 0.9 s: it goes flat to the ground, the eyes burn up white, the light runs together in its chest, and all its voices stop but one, which climbs | Low, straight, 5 cells a second, through where the sound is and three cells past. Its line is fixed as it leaves the ground | **Face it and let it come onto your weapon.** Or be off the line | B1 l.1606, 3802; the numbers [PROPOSED] |
| **Met** | none | A swing that is out when it reaches you, or **a guard held up toward it (no timing)**. Glass: it bursts. Bronze: three times the blow. Iron: twice, and it is turned aside (iron "only annoys" it, but it has run onto the point). Bare hands: turned aside, no harm to it. You take nothing | | B1 l.1616, 1618; SB l.89; the multiples [PROPOSED] |
| **Goes through you** | none | 3 to 7 as now. Your edges go to grain for a second. **And you are dragged one step sharp** | | B1 l.1618, 1588; V1 l.498 |
| **Sharp** | Your own footsteps and voice sound higher; a thin line frays round the health bar, one notch to a step | Each step adds 2 to the next one's harm. Three at most. Every six seconds without a hound in you, one step comes back | **Murmur (N): your own note, low. All of it comes back at once.** It costs nothing and does not wake a hound (`js/data.js:208`) | V1 l.498; the steps and the murmur [PROPOSED] |
| **Comes round** | It is thin as heat, and slow | 1.5 s to gather itself, its back to you | Turn round and strike, plainly | [PROPOSED] |
| **Cringes** | Every voice in it shuts off | From the glass arm bared, a lump of glass-fire, a Flambeau's stave: it flattens, 1.5 s, and nobody runs | Glass. **Not a bell** | B1 l.1598, 2307; the time [PROPOSED] |
| **Bursts** | none | Bright falling notes; a laugh, a creak, a scrap of hymn. **The eyes and the open jaw hang in the air half a second longer, still singing.** Dead ground, as now | | B1 l.1580, 1602; the eyes and jaw stand for the book's mouths, since the wolf stays [PROPOSED] |

**A careful player without quick hands** has three ways, none of them timed: stay in the Narrow and it never runs; ring a tree or throw a bottle, let the pack go to it, and strike each from behind while it is busy with that (three times the blow, as the game gives on a foe that has not noticed you: extending that to a hound drawn elsewhere is [PROPOSED]); or stand with a wall at the back, guard up, turning to whichever has gone flat, and let them break on it.

**One, and a pack**

| | |
|---|---|
| **One** | Paces, runs, comes round. It gives you all the time there is. Killed, that is the end |
| **A pack** | A ring of jitter, level with you. **Two run at most; the rest pace** (B1 l.1606, 1568). The second runs as the first comes round, so the ring is never still. They go one after the other to whatever is loudest, so a pack can be drawn off whole: "the whole pack of them" (B1 l.2223) |
| **The leader** (the game's: a larger one) | Chooses who runs. Down, or stopped with the fifth, the pack breaks for 7 s, as now |
| **A shot** | Kills one, and every other turns to you at once (B1 l.1582) |
| **The last** | Does not fight. It breaks and runs, singing whatever you sang last, a quarter-tone flat (B1 l.1618). It is worth nothing to chase [PROPOSED] |

**Dying to one.** The death card today: "has you. The last thing you hear is your own voice, coming from somewhere else, saying your name." (`js/game.js:1684`). It is good and may stay. If one line is added, the book's: *They found your boots in the morning. Only the boots.* [PROPOSED; B1 l.346]

### 1.4 What is seen and heard

| | |
|---|---|
| **Eye** | The crouch and the eyes are the tell from in front, where a run is hardest to judge. The new painting has both. On a phone the hound is about a thumb high at five cells, so the light in the chest must be the brightest thing in the picture for those 0.9 s |
| **Ear** | Rain on slate, from its side (left, right, behind). The voices in it. Before a run they cut out, and one climbs. That silence is the warning |
| **Phone** | Guard is a held button, and turning is the other thumb. The window of a swing is the last 1.6 cells, a third of a second, and a tap begun early still counts |
| **Reduce motion** | No shimmer in the air, no grain crawling at your edges, no shake. The crouch is one held picture; the run is six pictures and not a smear; "sharp" is the notches alone |
| **No flashes** | The eyes and chest brighten over 0.4 s and stay; they do not blink. The burst is drifting grains |
| **Captions** | *[Rain on slate, to the left]* pacing · *[The voices stop. One climbs]* a run · *[Something goes through you]* · *[Your voice comes back down]* · *[Falling notes]*. The present one, "[Wrong notes, close by]" (`js/access.js:98`), stays for the first notice |
| **Said once** | *It does not stop at you. It goes through, and comes round.* · *It is running at whatever is loudest. That is you.* · *You are being pulled sharp. Murmur, and find your own note.* [all PROPOSED] |

### 1.5 What must not break

- Scenes that place or kill hounds by hand: `js/boar48.js:199`, `js/meadow49.js`, `js/rope45.js`, `js/greening44.js:405`, 437 (they go for the line of children, and "loudest" fits: Lyra is singing), `js/grove85.js:237`, `js/drove83.js:299`. A hound that runs through must not carry a scene out of its room.
- The trail (`js/hunters13.js`), the lure, the rout, Farrant's Crook, the Common Whistle, the Mist-Horn, the drove gear.
- 78 test files name `hound`, most as the plain foe that walks up and hits. They want the plain fight behind a test's switch, or teaching.
- Holding Block still parries by itself every 0.55 s on a phone (ROADMAP C3). **The held guard needs C3 first.**
- **The Longest Night's hound** (`p17n_hound`, `js/longnight17.js:580`): only the new figure. Its rules are that room's own (slowed by a lamp, 0.5 s to see its blow), and he has said "leave it harder". Its line stays: "It has come for the singer." (`js/longnight17.js:334`)

---

## 2. The hound's kin

### 2.1 The Bleach-hound (`p92_bleachhound`, `js/heights92.js:458`; five, the Umbral Tiers)

**Sources.** No book. P89 l.284 "Dissonance Hounds whose wrong notes have been bleached white and who hunt the edge of the light." (itself [PROPOSED] there; the plan was approved).
**Today.** The hound, whitened, "so it runs and bites as the hound does" (`js/heights92.js:444`). It has the hound's fault, and no edge of the light in its fight at all.

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Lies in the light | White on white, and **no patter**. Only its shadow shows on the boards | Waits for somebody to come within six cells of the edge | Look at the ground, not at the light | P89; the shadow [PROPOSED] |
| **Runs you out** | The hound's crouch; the eyes go dark, not white | The hound's run, always from the shade side toward the light. It carries you two paces with it. If there is light behind you, you are in it | Meet it as you would a hound. **Have a wall, or deep shade, at your back** | [PROPOSED] |
| Will not follow | none | Three paces into deep shade and it stops at the edge and paces | Walk in the middle of the shade: the slow way, and safe | "It hunts the edge of the light." (`js/heights92.js:111`) |

- **A pack:** they never pace in a ring. One lies on each side of a crossing.
- **Death:** it bursts with no notes in it, a dry hiss, and leaves its shadow on the boards for a breath. [PROPOSED]
- **Seen and heard:** it makes no sound, so nothing may be captioned but what happens: *[A hiss. It is gone]*. With Reduce motion the shadow is a plain dark shape. On bright boards the shadow needs a hard edge or a phone will lose it in the sun.
- The Tongueless are also told by a shadow. There it is behind you and means "turn"; here it lies ahead and means "not that way".

### 2.2 The Hiss, and the Hollow Dog (keepers, `js/roads86.js`; one each, back in a week)

**Sources.** None for either. The Hollow Dog stands on the hound's bed (B1 l.624, 628). **Today:** the hound, larger. "a hiss like a kettle left on: the pack's mother, the size of a pony. You heard her before you saw her." (`js/roads86.js:36`); "It does not bark. It has never needed to." (`js/roads86.js:38`). Nothing in either fight bears its words out.

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **The Hiss** calls | The hiss climbs, 1.5 s; rain jumps off her back | While she hisses the patter cannot be heard, and three of hers run at a time, not two. She does not run | **Break the hiss:** a fifth sung across it, glass bared, or two blows on her collar | V2 l.463; the rest [PROPOSED] |
| Alone | The hound's | The hound's run at half its speed and twice its weight | A hound's | [PROPOSED] |
| **The Hollow Dog** lies up | none at all | Goes from bed to bed of dead ground, and comes up out of the one you are standing on | **Listen for your own feet.** When they stop arriving, step off that grass. It comes up into nothing and lies open 2 s | B1 l.624, 628; the act [PROPOSED] |

- With the sound off, the dead ground must be seen: dry flat grass, with no wet and no mist on it. Caption: *[You cannot hear your own feet]*.
- The Hiss's own caption: *[A kettle, hissing. Nothing else can be heard]*.

---

## 3. The Cacophony Swarm (`mites`, `js/data.js:225`; 44 placed, 12 more under Oakhaven)

### 3.1 Sources

- SB l.174 "Swarms of mites and leeches strip a room of sound." That is all.
- V2 l.465 (shriek-motes, its nearest kin) "Fist-sized knots of static that cluster on anything emitting a steady tone. Individually harmless. In the hundreds they strip a bell, a tuning rod, or a Cantor's throat."
- V2 l.466 "silence. Stop making noise and they disperse within minutes." ... "they cluster on a sleeping child's humming."
- No book has one.

### 3.2 Today, and where it breaks

It flies at you and hits, 1 to 3 by touch, like a hound. **It strips nothing:** "They strip a room of sound." (`js/data.js:226`) is true of no sound in the game. It is called a hush-mite in the Carders' cellar (`js/hollow30.js:119`), and V8 l.791 calls that name "new and risky", since the Hush is another thing: call it a swarm there too. What stays true: it can be cut down with any weapon (`js/hollow30.js:119` "a blade finishes them"), and the ninth man in the shut vault is heard when they are driven off (Phase 227).

### 3.3 The fight

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Feeds** | A cloud hanging where something ought to be sounding, and is not: a lamp with no whistle | On the steadiest sound within eight cells: a hush-lamp, a pump, a planted whistle, a hum, your Murmur | Go round it | V2 l.465 |
| Comes for you | It draws in to a dark knot (the painting has it), 0.8 s | Only if yours is the steadiest: you murmur, sing, play, or run for more than two seconds | Stop, and it goes back | V2 l.465, 466; the numbers [PROPOSED] |
| **Settles** | It is about your head and shoulders | **It strips you:** your steps, your blade and your Songs go dull, 2 of your voice a second, 1 of health every two seconds | | SB l.174; V2 l.465 "a Cantor's throat"; the numbers [PROPOSED] |
| **Swept** | A hole opens in it | A slash or a chop takes a third, whatever the weapon and whoever it is on; a thrust, a fist or a bolt a sixth (it says so once). Glass shot bursts it whole. Fire and the fifth, as now | **Sweep across it.** Three will do it. Six taps will do it too | the slash is already the wide blow (`js/upgrades.js:448`); the rest [PROPOSED] |
| Goes out | none | What is left drops in a ring of dust, **and the room's sounds come back one at a time** | | V2 l.466 |

- **For slow hands:** put out what it feeds on, or give it something steadier. A hush-whistle pushed into the ground pipes for a minute (`js/narrow28.js:42`) and takes every swarm in the room to it; then sweep them off it at your leisure. [PROPOSED]
- **One and many:** two on one lamp are one cloud, and one sweep takes from both. They never surround; they pile up. So three are thicker, not three fights.
- **The Hush:** in siphoned places standing silent is itself dangerous after seven seconds (`js/game.js:329`). So the rule is "steadiest", never "keep silent", and it goes back to the lamp within three.

### 3.4 Seen and heard

- **Eye:** a pale cloud with brown leeches in it, and a knot when it means you. **Ear:** the wrong thing is what is missing: go near and the lamp's whistle is gone.
- **Phone:** it fills a third of the screen when it is on you; it must thin to the sides, and never cover the buttons.
- **Reduce motion:** the cloud hangs still and changes between three drawn sizes. **Captions:** *[The lamp has stopped whistling]* · *[Your own steps go dull]* · *[The room can be heard again]*. **Said once:** *A sweep opens it. A stab goes through.* [PROPOSED]

---

## 4. The Hush-moths (`hushmoth`, `js/data.js:1145`; 18 placed)

### 4.1 Sources

- None in any book or numbered bible. V8 l.748 calls them related to quiets that are "drawn to light". The nearest things: SB l.176 "a quiet goes to the light."; B2c l.1165 (LATER, a likeness only) "following it up the house like moths."
- They are the Hush's, not the Cacophony's: glass and the fifth do nothing. V8 l.736 "The fire does not seem to reach it."

### 4.2 Today, and where it breaks the game's own words

"Pale moths of the Hush, drawn to light. They eat the light first and then the sound. Glass shot cannot ring in them." (`js/data.js:1146`). **They go to no light and eat none:** they come at you like a hound and take 3 of your voice at a touch (`js/wilds.js:64`). Only the second half is true. The codex says "Weak to Iron & Bolts" of them (`js/upgrades.js:997`), for no reason but their class.

### 4.3 The fight

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Comes to the light | A pale twist of wings, no sound | To the nearest light within ten cells: your lantern, or a lamp | | `js/data.js:1146` |
| **Eats the light** | Your lantern goes brown, over six seconds | They are all in the air. Three quarters of any blow goes through | Do not chase them | "They eat the light first" (`js/data.js:1146`); the numbers [PROPOSED] |
| Then the sound | They leave the lantern for your mouth, 1.5 s | 3 of your voice at a time, as now | Go dark before it comes to that | `js/wilds.js:66` |
| **Folds** | Your light is out. In 2 s they come down like ash and sit, wings shut | Nothing at all. They are asleep, and stay so while it is dark | **Strike now: it counts whole, and twice** | [PROPOSED] |
| Wakes | A light, or a blow that did not finish it | Up again, out of reach for 2 s | One good blow | [PROPOSED] |

- **For slow hands** it is the easiest fight in the game: put the lantern out (the Lantern button in the phone's tray, or U), wait, walk up, strike. Or walk past.
- **A pack:** all fold together; each blow wakes only the one it hits.
- **Death:** a pinch of grey dust, and whatever light it had drunk comes out of it for a moment. [PROPOSED]
- **A lamp that belongs to the place** cannot be put out: there they stay on the lamp and leave you alone. One stone brings them down off it. They must never be unkillable in daylight or in the Dry Flume's lit root.
- **Beside a Quiet the same act is a mistake** (with no lamp it comes to you). The Howe and the Deep Woods have both. Good, if it is said once: *Not here. Something else is waiting for the dark.* [PROPOSED]
- The Moth-Wing Hood stays: they do not come to you at all.
- **The Longest Night's pale moth** (`p17n_moth`): a rule about lamps, not a fight. The new figure only.

### 4.4 Seen and heard

Nothing is heard: they are silent (`js/voices.js:198`), so the caption tells the light: *[Your lantern is going brown]* · *[Wings, folding]*. In the dark they must still be findable: pale, on dark ground, with the thin rim the game gives a thing you can use. Reduce motion: four still pictures, no flutter. Phone: "dark" may not mean black in daylight; the folded moth keeps a floor of brightness.

---

## 5. The Weaverling and the Brood-Mother (`js/data.js:823`, 1082; 12 placed, more from the Weaver, and one Mother)

### 5.1 Sources

None for either. V2 l.556 and SB l.351 are the Phantom Weaver, and nothing is said of any young. B1 l.3792 is a hound on a rope, "the way a spider goes down silk". So they stand on the game's own words:

- `js/data.js:824` "A spider of static and lilac thread with a cluster of little mouths. Its threads stick, and slow you."
- `js/party.js:36` (Kaelen) "Static on legs. Cut the threads, not the spider." `js/party.js:52` (Lyra) "They're wearing voices. Little ones. Don't listen too closely." `js/upgrades.js:945` (Sable) "They are carrying stolen syllables in the silk."
- `js/data.js:1083` "The queen of the nests. Her egg-sac is full of small faces, and every few breaths one of them gets legs." `js/party.js:37` (Kaelen) "That one's full. I can hear them in her, waiting to hatch." `js/upgrades.js:946` (Sable) "She has eaten half a parish register."
- `js/coda.js:132` "The Brood-Mother folds up on her glass legs and her egg-sac goes dark, face by small face."

### 5.2 Today, and where it breaks its own words

The weaverling runs at you over the floor and hits like a hound; four hits in ten slow you (`js/grove.js:333`). It comes in from the ceiling once, and never again. Kaelen's advice does nothing. The Mother walks up and hits; her faces are paint.

### 5.3 The weaverling

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Runs up | Eight small clicks | Never over the floor at you: to the nearest wall, trunk or web, up it, and out overhead | It can be struck on the way | [PROPOSED]; it comes from the ceiling now |
| **Hangs** | A shadow grows on the floor round you, 1.4 s; the thread ticks | | **Step out of the shadow** | [PROPOSED] |
| Drops | none | On you: 2 to 5, and the threads on your legs as now. **On nothing: it lands on its back, legs going, 2 s** | Strike it there: it counts twice | [PROPOSED] |
| Its thread | A lilac line, seen from the side | Any blade through the line brings it down on its back at once, before it is ready | *Cut the threads, not the spider*: for one that hangs over somebody else | Kaelen's line; the rule [PROPOSED] |
| In the open | It bunches, 0.8 s | One hop at the shins | Step back | [PROPOSED] |

- **One and four:** two may hang at a time; the others climb. Under a roof of less than two cells it hangs by the wall and not over your head.
- **Death:** curls, and one small syllable comes out of it, in a child's voice that is nobody's you know. No name. [PROPOSED; Sable's line]
- Cutting a line is also the Cutter-Man's answer. There you are on the end of it; here the foe is. It is the second way, never the taught one.

### 5.4 The Brood-Mother

Her painting is a sac: rows of small mouths and faces, throat to foot. So the fight is in the sac.

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Sits her web | none | Goes from thread to thread within five cells of the nest's heart. The ground between is web, and slow | Fight from the bare ground | [PROPOSED] |
| **A face lights** | One of nine, lilac, **3 s**; it opens its mouth and says half a name | Then the seam splits, and it has legs. Four alive at most, as now | **Strike that face.** It goes dark for good, and a ninth of her with it | `js/data.js:1083`, `js/coda.js:132`; the nine [PROPOSED] |
| In order | From the top row down, left to right, always | | Be ready at the next one: this is for slow hands | [PROPOSED] |
| Rears | Both front legs up, 0.9 s | 5 to 11, once | Step back, or guard | the painting |
| Turns her back | At a third left | Hides the sac and climbs, 4 s | Wait. She has to come down to light another | [PROPOSED] |
| Folds up | none | Legs in, and the faces that are left go out one by one | | `js/coda.js:132` |

- A blow anywhere else counts half, so nobody is stuck. On a phone a lit face must be a third of her wide to be hit, and a tap at the middle of her counts for the lit one if you face her squarely.
- **Seen and heard:** the lit face also **opens and stands out**, so it is not told by colour alone. The half-name comes from its height. Captions: *[Something ticks overhead]* · *[It lands on its back]* · *[A small voice, high up on the left]*. Reduce motion: the shadow is one ring that is there or not there, not one that grows; she does not sway.

---

## 6. The Mire-drone (`miredrone`, `js/parish.js:265`; 25 placed, 19 lying down)

### 6.1 Sources

- V2 l.473 "Reach wetlands. Low, wallowing, bovine-sized. Emit a continuous 60 Hz drone that induces nausea and despair in a 200m radius. Not aggressive. Not avoidable. Villages downwind of a drone herd have the highest suicide rate in the province and nobody connected the two until 414."
- No book has one.

### 6.2 Today, and where it breaks

- **Struck once, it gets up, follows you and hits** (3 to 7: a blow wakes even one that is lying down, `js/game.js:833`, and the common code does the rest). "Not aggressive" (V2 l.473), and its own words: "It does not hunt." ... "Leave it be, or put it down." (`js/parish.js:266`).
- "the size of a calf" (`js/parish.js:266`) against "bovine-sized" (V2 l.473). Make it a cow's size, in the words and the picture. [PROPOSED]
- The four that are put out "at night or in storms" are hunting foes like any other. They should only be out of the water.
- The weight it puts on you, and the switch "Mire-drone despair" in Options, stay exactly as they are. **Nothing may be added to what the drone says of despair:** no voice, no words, no picture of harm.

### 6.3 The fight: there is none unless you make one

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Lies and hums** | The flanks fill and fall, slowly | The weight, as now | **Leave it be.** Or go by with a wall or a hush-lamp between | V2 l.473; as now |
| Heaves over | It has been struck. It draws breath, 1.5 s, and leans | Rolls one whole turn to one side: 6 to 12, and you are down, if you stand at its flank | **Be at its head or its tail** | "wallowing", V2 l.473; the roll [PROPOSED] |
| Goes to water | Struck three times | Drags itself to the nearest wet ground, humming louder | Let it go | [PROPOSED] |

- It never turns on anybody and never follows. A herd is only heavier; no two roll at once.
- **Death:** the note goes down, and down, and under hearing, and stops; and the birds begin. The road is lighter: that is the reward, as now. [PROPOSED]
- **Seen and heard:** the hum is felt at the edge of the view as now (nothing with Reduce motion). A phone's speaker cannot play a note that low: so on a phone the breath of the flanks and the caption carry it. Captions: *[A low note, under hearing]* · *[It draws a breath]*.

### 6.4 The Standing Note, and the Sunk Bell

**The Standing Note** (`js/dryflume85.js`, once): "Its one note is the note the engine made when it ran, and the iron galleries ring with it." (`js/dryflume85.js:58`). Today: a large drone that hits.

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Draws breath | Its sides fill, 2.5 s | | Get to a column | [PROPOSED] |
| **Sounds** | Dust stands up off the floor; four of the eight iron columns shiver | The note is in the iron. Each column that rings puts weight on you, and mends the Note a little | | `js/dryflume85.js:58`; the rule [PROPOSED] |
| **A hand on the iron** | E at a shivering column, 1 s | It stops, as a struck bell stops under a palm, and stays stopped | **Still all four, and the note has nothing to stand on** | [PROPOSED] |
| Goes out | It lies open, 6 s | Blows count twice | Strike | [PROPOSED] |

No quick hands are needed: the harm is weight, not blows. The shiver must be seen (a double edge on the column; with Reduce motion, a ring of dust at its foot). Caption: *[The iron is ringing: ahead, and to the right]*.

**The Sunk Bell** (`js/roads86.js:39`): plain. A drone over the water; its roll is a wave; off the water it can do nothing. Only one bell in the Reach escaped the Synod (Rulings of 29 Dec 2026, 4) and B1 l.420 has every other gone: this is a drone whose *note* is the bell's, and its words must go on saying so.

---

## 7. The Fret-crawler (`fretcrawler`, `js/parish.js:267`; 9 placed)

### 7.1 Sources

- V2 l.468 "Solitary, ambush. Flat, broad, invisible against stone until they move. They sever intervals, not flesh — a crawler's pass through a group leaves everyone unable to harmonize with each other for hours. Devastating against a coordinated party, trivial against a loner."
- V2 l.469 "kill it like an animal; it's one of the few that bleeds."
- No book has one.

### 7.2 Today, and where it breaks

- **It bites:** "What it bites it cuts" (`js/parish.js:268`), "The bite cuts across your breath." (`js/parish.js:571`). V2 l.468 has a *pass*, and "not flesh". Say *What it passes through, it cuts* and *It goes through you, across your breath.* [PROPOSED]
- It cuts only the one it hits, 20 s. V2: everyone in the group. So it is worst for a loner's songs and no worse for a party, which is the bible upside down.
- It is told of once, within three cells, and then chases like a hound. "You do not see it until it moves." (`js/parish.js:268`) is hardly true of it: it never lies down again.

### 7.3 The fight: a hunt, not a chase

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Lies** | A flagstone whose joints do not meet the others, a finger proud of the floor. It breathes once in six seconds | Nothing, until you are within a pace and a half, or it is struck | **Find it, and strike first:** three times over, from any side (the game gives that only from behind today), and it is on its back | V2 l.468 |
| **The pass** | The frets rattle, 0.8 s | One straight scuttle across: 3 to 6, and it cuts. **Your Songs, and your partner's and your companion's, if they are within three cells of its line** | Off its line. **Do not stand together** | V2 l.468; the numbers [PROPOSED] |
| Lies down again | It stops dead, four to seven cells on, and is a stone | It cannot be told from the floor but by the joints | Mark where it stopped; walk there; hit that stone | V2 l.468; [PROPOSED] |
| The shell | A blow on the ridges skids: half | From in front, or on its back, whole | | [PROPOSED] |

- **For slow hands:** it waits for ever. Look at the floor, walk round, strike the stone. A lantern set down on the floor (Phase 226) throws its raised edge into shadow and shows it from across the room. [PROPOSED]
- **Alone it is little:** "trivial against a loner". With no Songs to lose it is 3 to 6 now and then.
- **There is never a pack:** "Solitary". Where the maps have two or three in one place, only one is up at a time.
- **Death:** it bleeds, dark, and curls like a woodlouse. The only one of the beasts that leaves blood. (V2 l.469)
- **Seen and heard:** it is silent (`js/parish.js`, its voice) until the rattle. It must be painted as the floor it lies on (flags, iron, silt, brick) or it is seen at once. High contrast draws the odd joints a shade darker. Captions: *[Something rattles, like a thumb down a lute's neck]* · *[Your pitch is gone]* · *[A stone settles]*. The hint within three cells stays: "The flagstones here are not quite flat." (`js/parish.js:575`)
- The Watch's crawler (`js/life155.js:250`) is held down by three troopers: no pass, no lying down.

### 7.4 The Flint-Back (`js/antler85.js`, once)

"grown white in the chalk, as long as a boat, flint grown into the ridges of its shell. It is lying in the deepest gallery as if it were part of the floor." (`js/antler85.js:51`)

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Is the floor** | You are standing on it | Gets up under you: thrown, no harm | | its own words |
| Runs | The flints grate, 1.5 s | Straight, wall to wall; 6 to 12. It cannot turn in its own length | **Have the chalk behind you, and step aside:** its head goes in to the first plate, 3 s | [PROPOSED] |
| Stuck | The pale neck is bare | Strike there. On the flint iron only sparks; the Antler Pick knaps a plate off | | its words, "It breaks armour." (`js/antler85.js:52`) |

It learns nothing and does the same again: it is an animal (V2 l.469). It *cannot* use the dead-stone trick: it is too large, and that is how it differs from the small.

---

## 8. The Briar-sprite (`briarsprite`, `js/flume16.js:516`; 26 placed)

### 8.1 Sources

- V2 l.55 "Mutated spore-fauna. Strip leather and boots in under a minute." Nothing else, and no book. (B4a l.1651 is the Hedge's own briar.)

### 8.2 Today, and where it breaks

It runs up and hits, 1 to 2, bleeds you 4 s and tires you. **It strips nothing,** though its words have it do so in under a minute (`js/flume16.js:130`), and "do not stand still" (`js/flume16.js:108`) is no rule of the fight: standing or running is all one. "The briar-sprite hangs on your boot, and your legs go heavy." (`js/flume16.js:132`): it does not hang.

### 8.3 The fight

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Is briar** | A bush with a lamp or two lit, breathing | Nothing, until you stop beside it for two seconds, or brush it | **Do not stand still** | `js/flume16.js:108` |
| Gets on | It gathers, its lamps bright, 0.6 s | Onto a boot. Three at most. You cannot strike what is on your own leg | | `js/flume16.js:132`; the rest [PROPOSED] |
| **Strips** | It says so, by the piece, once each | Each one: heavier legs, the slow bleed (never the last health, as now), and in a minute a point off your boots or gloves **until you next sit at a fire**. Never the last point | | V2 l.55; the point and the fire [PROPOSED] |
| **Falls off** | none | Six cells at a run, or deep water, and all are shaken off behind you, on their backs, lamps up, 2 s | **Run, turn, stamp them out** | [PROPOSED] |
| By hand | E: one comes off, 1 s, and it is in your hand: gone | | **For slow hands,** and for whoever is too tired to run | [PROPOSED] |

- **One and many:** one is a nuisance. Three on you is walking pace; a fourth waits its turn in the verge. They never surround, for they never leave their own verge by more than eight cells.
- **Death:** thorns and a puff of spores; the lamps go out last. As today, one blow.
- **Seen and heard:** a small chewing at your feet, and a picture of the boot at the edge of the screen with a mark for each (you cannot see your feet on a phone). Captions: *[Chewing, at your boots]* · *[They are shaken off]*. Reduce motion: no wobble in your walk; the marks tell it.

### 8.4 The Briar Queen (`js/roads86.js:37`, back in a week)

"In the verge something the size of a cart lifts itself on a thousand thorns, every one with its little lamp lit." (`js/roads86.js:37`). Today: a sprite, twice as large.

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Rooted | Her hem is in the green | A blow puts out a lamp, and the verge lights it again | Do not fight her there | [PROPOSED] |
| Comes after you | The thorns draw up, 2 s | Twelve cells at most from green ground | **Give ground along the bare road** | [PROPOSED] |
| On the road | Lower, slower, her lamps going down | Rolls at you: 5 to 11. Struck, she drops sprites | Now | [PROPOSED] |
| Turns back | After 10 s | For the verge, straight | Stand in her road | [PROPOSED] |

---

## 9. The Woolwight, the lambkin, the Old Fleece (`js/hanger22.js:364`)

### 9.1 Sources

- No book has any of them: V8 l.751. "a night hunter dressed as sheep" and the bull's skull are the owner's own.
- What they are made of **is** the book's. B1 l.430 "They had packed wool into it by the cartload" ... "until it was less a hedge than a wall of wadding." ... "Every small sound Oakhaven made" ... "went into the Hedge and did not come out the other side." B4a l.1651 (planted "in the summer of 417") "with raw fleece packed into the gaps between the roots to swallow the town's sounds" ... "the Consortium's wool coming up by the cartload".
- V8 l.751 "It has been pulling Hedge-wool out from under the Hedge's roots and wearing it."
- **So: its wool swallows.** A blow into it goes in and is not heard, and does nothing.

### 9.2 Today, and where it breaks its own words

- "When it comes at you, the wool splits, and out of it, on a neck of raw meat, comes a bull's skull with the skin gone and the jaw hanging open." (`js/hanger22.js:172`). In the fight it walks up and hits, 7 to 15, at arm's length. There is no neck.
- "It will not come into the firelight. It stands just past it, and bleats." (`js/hanger22.js:77`) is true, and it makes a stalemate: it stands idle at the edge and nobody can do anything.
- The Old Fleece: "a bell at its throat with the clapper wrapped in wool" (`js/hanger22.js:174`) plays no part; it has the plain blow, 10 to 20, and 230 health.

### 9.3 The Woolwight

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Stands as a heap | One bleat, from where it is not | In the dark, still | **Go to a light** | `js/hanger22.js:75`, as now |
| The wool | Your blow makes no sound | In the dark a blow goes into the fleece: a third counts | | the Hedge's wool, B1 l.430; the third [PROPOSED] |
| **The neck** | The wool parts, 1.2 s, and the skull is seen in it | Comes out two and a half cells, straight: 7 to 15 | In the dark: off its line | `js/hanger22.js:172`; the reach [PROPOSED] |
| **Into the light** | If you stand inside a light's edge | Only the neck can come in. In the light it is blind, feels about, and lies along the ground 2.5 s | **Strike the neck. It counts whole and half again** | [PROPOSED]; the light as now |
| Comes apart | none | "wool, and wool, and Hedge-thorn, and nothing in the middle" | | `js/hanger22.js:79` |

- **For slow hands:** stand a pace inside the firelight and wait. It cannot come at you; it can only put its neck in, and that lies there for two and a half seconds. Stay by the fire till dawn and it goes, as now.
- Your own lantern **set down** makes such a light, three cells wide. In the hand it does not, or there is no fight. (To a Quiet a lantern is bait. Here it is ground to stand on. To a moth it is food. Three beasts, three uses of one lamp.)
- **Two** (the Hanger): one bleats behind you while the other parts its wool. Never both necks at once.
- **Seen and heard:** hooves, "a lot of small hooves", from one set of feet (`js/hanger22.js:72`). The false bleat must not be the only sign: the tell is the wool parting, pale inside dark. Captions: *[A bleat, behind you]* (it may be a lie, and the first time it says so: *That was not where it is.*) · *[Wool tears]* · *[Your blow makes no sound]*. Reduce motion: the neck is out or in, three pictures, no whip.

### 9.4 The lambkin

Plain, on purpose: "It bleats, very small, and bites." (`js/hanger22.js:173`) It hops, nips and is gone behind you; one blow. Struck, it bleats, and a Woolwight within twelve cells hears it. [PROPOSED] No more than that: something must be small.

### 9.5 The Old Fleece (once, Ewe Barrow)

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| Fills the chamber | none | No blow on the wool counts at all, and none is heard | | "fleeces to the roof" |
| The three heads | A bleat, each its own pitch and its own side, 1.4 s | Left, right, over the top: 10 to 20. **Always in that order** | Go where the last one was | [PROPOSED] |
| **Leans down** | After the third, for 3 s, the bell swings out from under the chin | The skull comes, slow and heavy | **Strike the bell.** A dull knock; a hank of wool goes out of its mouth | `js/hanger22.js:174`; the rule [PROPOSED] |
| Sheds | At each of the first four | Backs off, and a whole fleece slides off it. It is less, and a little quicker | | [PROPOSED] |
| The fifth | What is left is a skull on a neck and nothing round it | Any blow | | "nothing in the middle" |

- **The bell must not ring until the end:** "Its bell rolls across the floor of the chamber and stops, and for the first time it rings." (`js/hanger22.js:110`)
- **A small clash to know of.** On 29 Dec (4) he ruled that one bell escaped the Synod, the reed-bell in the drains, and no more. This one was under a barrow and not in the Reach's hands, so I read it as outside that; it has stood since Phase 22. The Farrants' tup wears a bell too (V8 l.754).
- A bell struck and muffled is the thing to see and hear: *[A knock, in wool]*, five times, and then *[A bell rings]*.

---

## 10. The Listening-horn (`horn`, `js/data.js:896`; one, the wrecked cutter)

### 10.1 Sources

- B1 l.5776 "It was a listening horn. A sounding-cone with a proctor's ear at the small end of it, the same kit the Office used to walk a street in a dead town and find the one house with somebody breathing in it. In clear air at a thousand yards, a man on that horn could hear a cough on a deck."
- B1 l.5802 "It found them the way you find a hive: by listening until the sound got louder."
- B1 l.5852 "the horn going over the side"
- B3b l.1673 (LATER; the same kit, and its manner may be used) "left, and right, and left, sweeping the mist as a lighthouse sweeps the sea, but backward, to draw something in."
- V6 l.370 "a man with his ear at the narrow end and his eyes shut"

### 10.2 Today, and where it breaks

It cannot be hidden from and does not turn: every five seconds, if it has you, it wakes everybody within sixteen cells (`js/coda.js:91`). "It hunts by sound" (`js/data.js:897`) but the quietest player is told on as fast as the loudest. In the books a man sits at it; the game's "tells everybody" by itself, off a dial, and that is [PROPOSED] and stands.

### 10.3 The fight

| Act | Tell | What it does | Your answer | From |
|---|---|---|---|---|
| **Sweeps** | Ticks round: left, right, left, 4 s a side | Hears only down its mouth, a wedge out to twelve cells, and well | **Cross behind it** | B3b l.1673 |
| Has you | It stops on you. The needle climbs, 3 s | At the top it calls every grey coat, as now | Be still, or out of the wedge, before the top | B1 l.5802; [PROPOSED] |
| **Deafened** | The needle goes round past the stop | Fifteen seconds deaf, from a great noise within two cells of its mouth: a shot, a Song, a bottle, a ringing blow | **Shout down its throat.** | [PROPOSED] |
| Goes over | none | "with a sound like a dropped trumpet" | | `js/coda.js:135` |

- **For slow hands:** its sweep is even and never changes. Walk behind it, and it is a thing on a tripod: three good blows.
- Kaelen's advice comes true: "Kill the horn first." (`js/party.js:35`)
- It is alone. Its "pack" is whoever is asleep near it.
- **Seen and heard:** it ticks. The wedge is not drawn on the floor; the mouth of the horn is the tell, and its five pictures already turn. With Reduce motion it turns in three steps. Captions: *[Ticking. It is turned away]* · *[The ticking stops]*. For a phone the needle is too small to read, so the strip that shows how loud you are fills with it. [PROPOSED]

---

## 11. The Shadow Remnant, and what is not here

**The Shadow Remnant** (`p96c_remnant`, `js/cliffs96.js:242`; eight, the Chalk Cliffs). V2 l.93 "Shadow remnants crawl up them nightly. The Vigil rings a bell at dusk and the bell is the only thing that works." V2 l.112 "Up the chalk cliffs at dusk." The books: nothing. He accepted it as built (V8 l.2350). **No fight, no health, no new act.** Only its picture: it lies *on the rock*, is drawn along it one edge at a time, and at each stroke lets go like a cloth dropped. Captions: *[The dusk bell. Four of twelve]*. Reduce motion: it moves only between strokes.

**Titans: none in the game, and none to be built now.** SB l.174 "Titans are what the Synod makes when it forces a Cacophony into a living body." SB l.417 has the only one, "The Discordant Behemoth": "He is four meters of grey flesh around a skull that never stops ringing, and he holds small things with trembling care." ... "He wants a quiet meadow." He is a man, Maddock Fenn, and one of the Chord to come; no book has reached him. He is not a foe to be put on a road.

**In V2 and not in the game,** for whoever builds those places: beat-wolves (V2 l.471), silica adders (l.475), throat-wraiths (l.482), the tailings-crawl (l.503), feedback angels (l.519), the Terrasque (l.552). The Null-Amalgam is in the game (Redoubt Zero) and is survived, not fought.

**Nobody fights** cats, sheep, ponies, rats and crows.

---

## 12. Which are near each other, honestly

| Two | Alike | What keeps them apart |
|---|---|---|
| A hound's run; a Wearer's pass; the Office's naming | Something comes through you in a straight line | The Wearer goes where a sound **was**, once, and you turn your back to a voice; the naming goes to a pillar. The hound goes to what is loudest **now**, and here you do **not** step aside: you stand and meet it |
| A hound led off by a noise; a Wearer; a Drowned Hollow | A sound elsewhere | All three are the book's rule for the Cacophony. For the hound it is the second way, and it takes a sound that goes on, or is louder |
| The weaverling's drop; the Office's lowering | Be elsewhere | One is overhead and falls helpless; the other comes up and does not |
| The drone's roll; the Golem | Where you stand round it | Turned about: the Golem's flank is safe and the drone's is not |
| The Mother's face; Mallow; the Old Fleece's bell | Strike at the moment | Mallow: when. The Mother: which. The Fleece: what |
| The horn's wedge; the Tongueless | Being in or out of an eye | He must not be behind you; you must be behind it |

---

## 13. For the builders

**What all of them share (small, and first).**
1. `loudest(e)`: one answer to "what is loudest near here now", with its place: you, a partner, a companion, a rung thing, a thrown thing. The Drowned Hollow already keeps where sounds came from (`js/drowned225.js`, `DROWNED225.from`): build it there and let the hound, the swarm (steadiest) and the horn ask.
2. The words: no beast says "hits you for" unless it does. Each gives its own line for the harm.
3. Each signs in by `own: '...'` and `js/fights225.js`, with `code`/`heard` for co-op. The guest's noise counts as his own, and a hound may run through both of you.
4. C3 (one guard on every input) before the hound. C2's drag directions (`DIR_MODS`, `js/upgrades.js:448`) before the swarm: today the sweep's label exists and is read by little.

**The order I would build in,** by how often they are met and what each lends the next: the hound (41 placed, 17 more at the Greening, and at every loud noise); the swarm and the moths (62; one small thing serves both, and they are the cheapest); the sprite and the drone (51); the weaverling and the Mother; the crawler; the Woolwight's three; the horn and the Bleach-hound; the five keepers; the Remnant's picture. Counts are the brief's, made by running the maps; I did not run them again.

**Cost.** The brief reckons eight sides of one hound's run at 43 MB against a store of 16 on a phone, and answers it: the pack in two phases, at half the enlargement, about 11. Two running at a time, as here, helps. Not timed by anybody.

**Paintings.** The hound is being painted again. Good and only to be cut: swarm, moths, weaverling, Mother, horn. Drawn in code, and flat beside the rest: drone, crawler, sprite, Woolwight and Fleece, lambkin.

**Tests that hold them today:** `hunters13`, `r3narrow28`, `parish`, `flume16`, `hanger22`, `heights92`, `cliffs96`, `longnight17`, `roads86`, `dryflume85`, `antler85`, `grove85`, `r5grove31`, `sprites21`, and the 78 that name `hound`.

**Lore that must not slip in:** the thirty-one dead of Oakhaven's first fortnight (B4a l.1779), the silent winter wood (B4a l.1603), and the hounds on the Ladder (B3b l.1889) are all LATER.

---

## 14. How it was checked

- Every quote with a file and line beside it was looked up at that line by a script (`*` and curly marks ignored): 200 and more, all found. Quotes without a line are from the owner's rulings, from the briefs, or repeat a line given a little above.
- The brief's 89 numbered quotes and all the hound quotes of `army/POLISH/LORE_CREATURES_FIGHT.md` were looked up the same way.
- All four books were searched for hound, jitter, Cacophony, mimic, beast, creature, animal, wolf, mite, leech, swarm, moth, spider, web, crawl, briar, bramble, sheep, wool and lamb. The passages were read; the books were not read end to end.
- **Not checked:** anything by playing it. All feel, timing and harm above is reasoning.

---

## 15. For the owner

1. **The hound runs through you instead of biting.** You stand and let it run onto your weapon; it goes to whatever is loudest; stay quiet and it only paces. *I would: it is how the book has it in every scene, and no other foe is fought this way.*
2. **Being pulled sharp.** Each hound that goes through you makes the next one worse, and humming your own note low (Murmur) puts it right. *I would: "dragging it sharp" is the bible's, and it gives you something calm to do in a pack.*
3. **Hounds and fire.** In the book a plain fire brings them, and only the Church's glass-fire keeps them off. Today your fire flask frightens them. *I would let it burn them but not scare them.*
4. **May a Mire-drone never attack?** The bible says "Not aggressive". It would only roll on whoever stands at its side after striking it. *I would.*
5. **May briar-sprites really take something?** A point off your boots or gloves until you sit at a fire. *I would: without it they are only thorns.*
6. **Five new paintings** (the drone, the crawler, the sprite, the Woolwight, the lambkin), which are flat shapes drawn in code beside the painted ones. *I would paint them before moving them, and show you each one first.*
7. **The road's great beasts** (the Hiss, the Hollow Dog, the Briar Queen, the Standing Note, the Flint-Back): a fight each, as above, or the common beast made larger, as now? *I would give those five their own, last, and leave the Sunk Bell plain.*
