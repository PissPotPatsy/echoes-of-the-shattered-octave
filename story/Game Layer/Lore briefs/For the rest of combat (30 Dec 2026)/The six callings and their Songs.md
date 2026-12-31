# Combat, the player's side: six fighters, the Songs, Timbre, and what to strike

Read-only brief, 30 December 2026, for roadmap items C2, C5, C6, C7, C8, C11 and C12 (`ROADMAP.md:80-90`). Nothing in the repo was changed; no browser and no tests were run.

## 0. How to read this

- **B1** = Book One, full manuscript. **B2a, B2b, B2c** = Book Two (`Part One Ch1-3`, `Part One Ch4-7`, `Part Two Ch8-14`). **B3a, B3b** = Book Three, Parts One and Two. **B4a, B4b** = Book Four, Parts One and Two. **SB** = Series Bible. **V1, V2, V4** = World Bible volumes. **GDD** = `story/Game Layer/Game Design Document - Book One Prototype.md`.
- Every book quote was read at its line today, then checked by machine (last section). Code was read in `/home/claude/wt/p229`.
- **LATER** = after Harvestmonth 419, when the game is set. It may shape a feeling; it must not be shown or named.
- **[PROPOSED]** = invented by me. Every number of mine is [PROPOSED].
- Books One to Four are the authority. Books Two to Four were searched and their fights read, not read end to end, so "I found none" means that.

**The six things that matter most**

1. The six callings differ in numbers and starting gear. In a fight only two differ in kind: hounds will not attack a Glass-Hand, and a Clerk can kill by name three times in a whole game.
2. **"Read the Name" kills outright** (`js/game.js:867`). In the book it stops a man for "perhaps a second and a half" (B1 4527).
3. **Five kinds of Song in the game do harm, and no Cantor's Song in the books is a weapon.** They are three notes in the Song composer, Read the Name, and the Cantor's humming weapons (section 2).
4. **A Glass-Hand who fights with his arm dies of it after about 17 hounds** (from 42, at 3.4 a hound, dead at 100). Nothing in the game brings the glass down except dying (`js/game.js:148, 678, 819, 1712`).
5. **Timbre and Shatter are already half built under other names.** Most foes given a fight of their own since Phase 221 have an opening. They need one look, one sound and one rule, not a new meter.
6. **A careful player can wait for the right moment and still miss by a dice roll,** about one time in five (`js/game.js:813-815`). That breaks the fairness rule more than anything else here.

---

## 1. The six callings

### 1.0 What each gets today

Only six callings exist (`js/data.js:10-64`); the Flambeau Penitent and the Quarry-Hand are two of them.

| Calling | Health / Voice | Chance to hit (blow) | Starts with (`js/gear87.js:117-124`) | What is truly its own in a fight |
|---|---|---|---|---|
| Glass-Hand | 30 / 10 | 80% | short sword, glass arm, 4 pellets | hounds back off and never bite (`js/game.js:600-601`); arm ×1.6 on Cacophony; one hit of glass at a Golem's knee ends it; takes a bell by hand, on a card (`js/callings126.js:393-416`) |
| Cantor | 20 / 40 | 80% | bare hands, pistol, 9 pellets, four Songs | murmurs under the Narrow; nothing else |
| Corsair | 25 / 12 | 90% | boarding axe, pistol, 12 pellets | dodges 8 in a hundred more (`js/game.js:618`) |
| Catalogue Clerk | 18 / 30 | 81% | 6 throwing knives, pistol, 7 pellets | Read the Name, three times a game |
| Flambeau Penitent | 26 / 25 | 77% | bell-bronze mace, bare hands | nothing |
| Quarry-Hand | 36 / 8 | 82% | night-shift sledge | nothing |

**What the creation cards say that is not so** (`js/data.js`, the `summary` lines):

| Card | Says | In fact |
|---|---|---|
| Corsair (33) | "a short sword and a pistol" | an axe and a pistol |
| Quarry-Hand (60) | "with a sword"; skill "Axe" | a sledge |
| Penitent (51) | "glass-fire caster"; "Doctrine to hold a party together" | no fire of any kind; Doctrine does nothing |
| Clerk (42) | "songs that name what is hunting you" | one Song, on men and bells only, three times |

The owner's word: "I also want each class to act and feel different from the others" (`Rulings of 23 Nov 2026.md:37`).

**One shape for all six [PROPOSED].** One new button, the same for every calling: **your trade's move**. It sits beside Block on the phone, and needs one free key on the keyboard and a place on the pad (the pad's buttons are full today). It is something you *start*, never something you must do in answer inside half a second.

### 1.1 Glass-Hand

**The books.** The model is Kaelen; the traveller is not him.
- B1 1602: "He did not fight like a soldier. He fought like a man breaking up a wall."
- B1 3292: "he did not fight now. He broke things. He had spent ten years learning exactly where machines wish to fail"
- B1 1598, the arm bared: "Every hound in the tavern flinched." They "flattened itself and shrank from that clean terrible ringing".
- B1 1891: "He laid his glass hand flat against the side of the bronze" and "felt the glass drink it". B1 1893: "The bell made no sound at all."
- B1 3302: "He drank the second Golem."
- B1 494: "The hounds did not touch him."
- What stops him: B1 4465: "his left arm locked rigid from fingertip to collarbone like a bar of iron". The Aegis's chord does the same (B1 4858).
- The price, B1 6464: "At midsummer it had been one finger from the point of the shoulder." A bell took him from two and a half to three; a Golem and its boiler to four. A hound is only "the tideline climbing a little" (B2b 681, LATER in the telling).

**Today.** The bell is taken from a card, with the world stopped, even while it is fighting you. A Golem cannot be drunk. A hound costs as much glass as a bell (about 3.4 against 3), and the book has it far less.

**To make it feel its own [PROPOSED]**

| | |
|---|---|
| First move | **Lay the hand on.** Within reach of a thing that sounds, hold the button: the arm drinks. A Legionnaire's alarm goes dumb and it stands for 3 s. A Golem taken from the side or behind goes dead. Held in a Legionnaire's gauntlets, it frees you without a struggle. **With nothing in reach you bare the arm:** hounds within six paces flatten for 2 s, and you are the loudest thing there. |
| Strength | Breaks what others chip at. The drink is silent. |
| Cost | The glass: a hound 1, a bell 3, a Golem 6. After a drink you ring, and what listens can hear you. |
| Cannot | Be quiet once the arm is bare. Use the arm while a press or a chord has it locked. Shift standing iron: he hit the Aegis and "Kaelen's whole body stop dead" (B1 4846). |
| Careful way to win | Wait for the slow gauntlets to open, then lay the hand on. No parry needed. |

**A fault to mend with it:** cap the glass at 99 for hounds, as Phase 126 already does for bells ("never Heartglass by this alone", `js/callings126.js:407`). The owner's confirmed thresholds, 15 and 40, are not touched (`Phase 20-21 - Author Rulings.md:126`).

### 1.2 Cantor

**The books.** The model is Lyra; her order carries the same things.
- SB 87: "Lyra never picks up a sword."
- B1 4479: "She had never in her life hurt anything larger than an apple-grub."
- B1 4495: "Not a knife. A tuning key: four inches of square steel, heavy in the hand". B1 4497: "She put it into the side of his knee."
- B1 4499: "she was already moving backward, because she was not a fighter and knew it"
- B1 4487: "she had spent thirty-three years learning to hear a room the way other people see one". B1 4489: she hears "a man working hard through a mesh mask", at "about eleven feet".
- B1 3498: "a circle of stillness in a world that had stopped being able to stop — and where she walked, the circle walked with her"
- B1 1608: "She was being the quietest thing in the room."

**Today.** She has a pistol, which no book gives a Cantor. Her Songs stand still and go off at once. She hears nothing that others do not.

**To make it feel its own [PROPOSED]**

| | |
|---|---|
| First move | **Let it down.** Hold the button and hum the falling fifth low. A circle, a pace and a half each way, walks with you while you hum. In it, whatever grips lets go and whatever grows stops: webs, briars, roots, a limp. It costs Voice slowly. It hurts nobody. |
| Strength | **She hears the room.** Whenever she is not singing or running, the breath of any foe near her is drawn at the edge of the view on the side it comes from, and it catches just before he strikes. A Quiet has no breath: the gap in the sound is what she is shown. |
| Cost | Voice, which comes back at 0.08 a second. Full voice is heard by everything. |
| Cannot | Kill with a Song. Carry a blade. Outlast anything. |
| Weapon | **The tuning key:** 1 to 3, close, low; it stops a man for a second and she steps back. The pistol goes from her hand to her pack until the numbers show she can win without it. |
| Careful way to win | Hear it coming, step away, let it down or stop it, then the key. |

She must not have the Calling-Song: it is Lyra's.

### 1.3 Corsair

**The books.** The model is Vane.
- B1 1570: "Vane had his pistols out." B1 1572: "They were loaded, as they were always loaded now, with glass shot".
- B1 1578 and 1582: the shot went off "like the end of the world", and "Every other hound in the room turned toward the gunshot."
- B1 1612: "He had emptied both pistols and there was no time to reload."
- B1 1614 to 1616: "He threw back his head and laughed." "Both hounds turned from the bar and came for him".
- He counts: B1 1556: "knew exactly which number came next".
- He wins by weight and place, not strength: the cutter tied to him "was a terrier tied to a cart-horse" (B1 5848).
- LATER: one pistol glass and one lead (B2b 1225); in Book One both are glass. Firing behind you to be thrown forward is LATER too: leave it out.

**Today.** One pistol, fired every 0.9 s until the pouch is empty. No laugh, no count.

**To make it feel its own [PROPOSED]**

| | |
|---|---|
| First move | **Both pistols.** Two shots, one after the other, and neither can miss within four paces. Then they are empty until the fight is over, or until you have stood unhurt for 4 s. |
| Second move, once they are empty | **The Laugh.** Every hound in hearing leaves whoever it was after and comes to you. In company it saves a life; alone it brings them down one line, at your axe. |
| Strength | **The count.** Small marks over a foe show how many beats are left before he strikes. Any foe, always. |
| Cost | A sovereign a pellet, and the loudest noise in the game twice over. |
| Cannot | Reload with anything near. Sing. Hold a narrow place: weight beats him. |
| Careful way to win | Read the count, step out on the last beat, the axe, away again. The shots are for when it goes wrong. |

### 1.4 Catalogue Clerk

**The books.** The model is Sable.
- B2a 499 (LATER in the telling, true of her always): "she could not fight at all, and that she had just done the only useful thing available to her"
- B1 4525 to 4527: "The proctor stopped." "It was a full stop, an absolute hitch in a machine, and it lasted perhaps a second and a half".
- Someone else must use it: B1 4533: "Kaelen got his knee up between them and threw the man off".
- She holds that name because "the clerk was me" (B1 4531).
- She reads stamps: "the serial stamped in the bronze beside it" (B1 4948).
- The price: B1 4245: "to keep a thing, the scribe gives up a thing of her own, and the Ledger decides what".
- In Book Two reading the law aloud makes one man in eight hesitate (B2a 497 to 499, LATER).

**Today.** Read the Name kills the nearest bell or Office man within four paces, a captain included. It costs one of three fragments, and nothing in the game gives one back. So her trade is three free kills, then nothing.

**To make it feel its own [PROPOSED]**

| | |
|---|---|
| First move | **Read it aloud.** A name you hold stops its owner dead for a second and a half. A blow in that time cannot miss, and counts as one from behind. A bell already below half its health does not start again: it says its name three times and stands down. |
| What makes it hers | **She fights before the fight.** You hold only what you have copied: off the bronze (built in Phase 127), or for the Office's men off an intake sheet, a pay-list, a letter found on another man. |
| Strength | **She reads the room.** Standing still, she sees in one word over each foe what it will do next: *seizes*, *aims*, *rings*, *presses*. |
| Cost | No fragments. Each name read costs a little of the most Voice you can have, until you sleep. The three fragments are kept for the story. |
| Cannot | Stop what has no name: a hound, a Quiet, a machine with nobody in it. Win a trade of blows. |
| Careful way to win | Copy first, read when he is close, one sure blow, away. |

Her knives and pistol have no book behind them; they are the game's, and can stay.

### 1.5 Flambeau Penitent

**The books.**
- B1 2303: "each carrying a fire-stave: a staff of black iron as tall as a man, topped with an iron cage"
- B1 2307: "a Flambeau on that side raised his stave, and the white-gold fire in its cage flared, and the jitter flinched back into the trees"
- B1 2365: "The Flambeaux had grounded their staves at the four corners of the square, so that the glass-fire burned in its cages like four small suns"
- B1 4092: "Glass-fire, by the North Gate, burning a ring in the green."
- It burns people too: "the fire took the risers" (B1 207).
- SB 409, of Crane: "His fire is fed by faith, and as his faith dies his flame gutters". The scenes that show it are LATER (B2c 1613; B3b 1901: "burned as long as faith did").
- It is no help against the Hush: "Glass-fire does not hold it." (V4 102)
- They wear robes. No book gives a Flambeau armour, a mace or a helm. In Book One the censer is the Inquisitor's alone (B1 2311); every Flambeau has one LATER.

**Today.** A mace and nothing else. The one calling whose trade is fire has none.

**To make it feel its own [PROPOSED]**

| | |
|---|---|
| First move | **Raise it, or ground it.** Tap: the fire flares before you and drives the Cacophony back three paces. Hold: you set the stave down, and it is a post of fire nothing of the Cacophony will cross, two paces each way. While it stands there you have only your hands. |
| Weapon | A bearer's short stave, black iron with a small cage, its amber glass nearly dark. (You "held no rank", `js/data.js:49`, so not a Flambeau's own.) The mace stays in the pack. |
| Strength | The only calling that can *make* a safe place, for others too. |
| Cost | The fire has three heights. It sinks when you strike with it and climbs when you stand by it and strike nobody. Low, it holds nothing. |
| Cannot | Sing the Pure Note: "you say none of them". Hold off the Hush, or a man who is not afraid of fire. Be hard to see. |
| Careful way to win | Ground it, let them come to its edge, step out, strike, step back. |

Keep it unlike the Lamplighter of the Seventh Chain, who draws rings of fire and runs (Phase 223). The Penitent's fire stands still.

### 1.6 Quarry-Hand

**The books never show a quarryman fight.** I searched all four again. What they do show:
- B1 3348: "the shift-men had run for the service-stair, and the Church had run after them, and the Legionnaires had walked"
- B1 3362: "a shift-man with a crushed foot, that was all, if anybody asked"
- B1 3244: "A chain-drum ran away with a shriek", and "came down through the scaffolding, and the scaffolding went with it".
- B1 2974: they "stood along the rails in their drab with their caps off".
- LATER, and not quarrymen: "Every structure fails where the load finds it." (B2a 519); "four feet wide is a door, and a door only has to be held by one person at a time" (B2a 487).

So all of this is the game's own, built from the works, as C8 says.

**[PROPOSED]**

| | |
|---|---|
| First move | **Find the line, and split it.** Set your feet for just over a second, then one blow. On iron, bronze, stone or timber it counts double and opens the thing at once: bell-plate, a Golem, a Chord-Warden, a prop, a stack. On a hound it is only a slow blow. |
| Strength | **He is not moved.** No shove, throw or haul shifts him once his feet are set. He can lift a fallen companion and carry them out. |
| Cost | Tired sooner than anyone, and the loudest blow without powder. |
| Cannot | Sing (one murmur). Be quick. Do much to a thing made of sound: iron does six parts in ten to it (`js/game.js:820`). |
| Careful way to win | Stand where only one can come at you, set your feet, let him swing and miss, split him. |

---

## 2. Songs in a fight (C7)

### 2.1 What the books say

**No Cantor's Song in the four books is used as a weapon.** What Songs do:

| It | Line |
|---|---|
| brings on and closes: "births and seedlings and wounds that needed closing" | B1 374 |
| lets down: "Growth can be sung back, a little." | B1 374 |
| makes a vast thing let go: "it let go of the question" | B1 3276 |
| calls: "loud enough to go through the fever and find the child" | B1 468 |
| lures: "a mouth that goes toward a voice" | B1 6332 |
| warns: "The falling fifth, sharp as a thrown stone" | B1 4503 |
| stops a machine by its own orders: "The Aegis Sentinel stopped with its arm at the top of its swing." | B1 4912 |

**Four exceptions, all LATER, so that nobody is misled.**
- The felling-song lets the rooted die, as a mercy: "It was the hardest mercy there was." (B4a 1909)
- A note a hair flat breaks a unison (B2c 2125, 2153), and four of the forty died when the note stopped (B2c 2167 to 2173).
- Solenne's void voice empties a man (B3b 1857 to 1863). She is no Cantor.
- The drowned bells of Book Two call men over the side. That is the enemy's song.

**On singing above the Narrow.** The Series Bible has it in so many words: "singing above the Narrow is a weapon that reinforces the enemy" (SB 89). The manuscripts show *how*, and it is in two ways only:
1. **More come.** B1 472: "And every hound between the quarry and the Flume heard him." B1 3598: "by then the hounds had heard her".
2. **Mimics learn it.** B1 2193: it sang "matching her, in her own voice, perfect and sweet and unbroken". B1 6266: "it kept what it learned forever".

I found no scene where a hound grows stronger or heals from a Song. "Feeds" should mean *more of them, and they know you*, not health.

### 2.2 What each Song does today

| Song | Today | The book |
|---|---|---|
| **Murmur** (free) | keeps the Hush off, inside the Narrow | right |
| **Tending Note** (8 Voice) | +14 health at once | right in kind. The book's is slow, and goes "into" a body (B1 260) |
| **Root Note** (10) | for 12 s hounds are afraid of you (`js/game.js:600`) | **not in the books.** Hounds fear glass and glass-fire. See 2.3 |
| **Falling Fifth** (12) | stops every Cacophony within ten paces, 4.5 s the first time, then less; routs a pack through its leader; then a coin-toss brings a hound 2.5 s later (`js/game.js:858`) | the manuscript never stops a hound with it. Vol II does: "a sustained perfect fifth against the pack leader collapses the whole pack" (V2 463). **Keep it, on the bible's word.** The coin-toss should go |
| **Read the Name** (6 and a fragment) | **kills** a bell or an Office man | **breaks the book:** a stop of a second and a half |
| **The Miller's Daughter** (10) | draws every hound to where you sang it | right, and the best Song in the game: Old Tam's end (B1 2221 to 2223) |
| **The Last Sheaf** (12) | brings a hound; in the Greening, the second voice | right |
| **Composed Songs, 396, 528, 741** | "shatter", "sear" and "stun" **take health** from everything near (`js/upgrades.js:126-147`) | **breaks the book** three times |
| **Composed Songs, 285, 639** | promise armour and speed; both numbers are written and never read | an empty promise, sold for Voice |
| **Composed Songs, the shapes** | the cone never works: the code tests for the word "cone" against names like "third" (`js/upgrades.js:131`), so a Song sold as a narrow one strikes all round you | |
| **Seventh cadence** | "tears static and flesh alike"; its bleeding is written on the foe and never read | breaks the book, and does not work |
| **The Cantor's humming weapons** (Rooting Tine, Felt-Clapper Bell and others) | a hum **takes 2 to 8 health** a swing (`js/gear201.js:82-84, 162`; `js/gear114d.js:81, 87`) | **breaks the book.** But the owner ruled they must be "something she sings with" (`Rulings of 5 Dec 2026.md:7`). Three others already only stop what hears them and harm nothing: that is the pattern |
| **Lyra's own** (whistle, Calling-Song) | stops them, harms nothing | right in kind |

### 2.3 Three whole designs

**A. To the letter.** No Song touches health.
- Read the Name stops for a second and a half.
- 396 opens stone and nothing else, 528 holds the Cacophony back, 741 stops a named thing.
- Humming weapons stop and turn aside, as three of them do already.
- The least work. Its weakness: the Cantor and the Clerk may have no way to *finish* a fight.

**B. Songs let down, blows finish. (Recommended.)** Design A, and more:
- Every foe has a **note** that holds it together (section 3). **A Song takes from the note and never from the health. A blow takes from the health.** When the note is gone the foe stands open, and one blow then is worth a great deal.
- So a Cantor's hums do real work and have harmed nobody; the tuning key, a companion or a partner ends it.
- **Three loudnesses for any Song,** by how long you hold the button: *breath* (into yourself or someone you touch, unheard), *the Narrow* (the circle that walks with you), *full voice* (the whole place). The books use exactly these three: B1 987 "only air in the shape of the note"; B1 376 "In the Narrow. Into the hollow of her own cupped hands"; B1 2187 "It was the loudest sound she had ever made in her life."
- **Full voice always has its price, never by chance.** One more hound comes, always. You hear and see the side it comes from three seconds before. Any mimic there has the Song from then on (built for the Wearer in Phase 226).
- **The Root Note, put on book ground:** it goes into your own body as through the jar, "into a body instead of into the air" (B1 260), so for 12 s hounds *lose* you rather than fear you. The player keeps the same 12 s.

**C. The loud voice is a weapon, and it feeds them.** The composed Songs keep their harm, as SB 89 literally says, but each at full voice makes every foe that lives through it stronger.
- It keeps every Song players have made.
- It goes against the manuscripts, which show no such weapon. It also punishes a player who is already losing. I advise against it.

**Recommendation: B, in two steps.** Step one is A, which is true to the books by itself. Step two adds the note and the three loudnesses.

### 2.4 How a Song looks (C11)

Rings on the ground in the colour of the note, one ring for each step it reaches; a sounding foe's own ring breaks when it is let down.

The game has two colour sets that disagree, `js/skies14.js:92-101` and the Organum's glass, `js/organum179.js:348-355`. Use the first for fights: it is nearer the books, with cyan for Light (SB 367, "cyan Light-glass"), cobalt for Velocity (B1 1331) and lilac for Memory (B1 1911). The Organum's is the Church's own window and can stay as it is. The books are silent on Mass and Time. Under No flashes the rings are drawn steady.

---

## 3. Timbre and Shatter (C6)

**What the design doc promises** (GDD 69 to 73), for a game of turns:
- "every enemy has a Timbre count and hidden weaknesses, shown as `?`", one off for each hit on a weakness;
- at none, "**Shattered**": it loses this round and the next and "takes +50% damage", then gets it all back;
- Breath, up to five, spent to strengthen a blow or a Song.

**What the books support.**
- The word *timbre* is in none of the books or bibles. *Shatter* is used only of glass and bore-heads, and in the title.
- The idea is there. V1 453: "Dissonance shatters what sympathy moves." V2 458: they are resolved, "a consonant interval until they stop being an error".
- In Book One a thing has a place or a moment where it lets go, and one blow then is enough: the knee of a Golem (B1 3292), the grille of a bell once it is dumb (B1 1893 to 1897), a man stopped by his name (B1 4527).
- Breaking a note by singing a hair flat is Book Two's great discovery: LATER. **Do not use it or hint at it.**

**What the game has.** No Timbre, no Breath, no `?`. The bestiary prints a "Weak to" line outright (`js/upgrades.js:997`). But the fights built since Phase 221 are full of openings, each with its own rule:

| Foe | Its opening today |
|---|---|
| Steam Golem | two good blows at the knee |
| Aegis | one good blow behind the knee |
| Hushwarden | struck while the bell is up: 1.7 s |
| Bosun Teller | his fourth blow parried: 2.4 s |
| Captain Brennick | his patience gone: 1.2 s |
| Mallow | struck while he writes: 2 s |
| Dirge | answered in its silence: 2.5 s, a blow counts twice |
| The Nineteen | the slack chain: 1.6 s, a blow counts twice |
| Unended Office | when its part is over |
| Lamplighter | the ring drawn round nobody |

**The smallest version worth making [PROPOSED].**
1. **One rule for every opening:** an open foe cannot be missed, and a blow counts half as much again (the GDD's +50%). Where a foe already has "twice", that stays.
2. **One look and one sound:** its outline goes still and pale, and its own sound drops out for as long as it is open. A caption says so.
3. **A note of three steps** (whole, flat, open) **only for foes with no fight of their own yet:** hounds, swarms, weaverlings, Legionnaires, proctors and the beasts that come next. The right thing takes a step off: what rings, on the Cacophony; a heavy blow, on iron; a name, on whoever has one; a Song, on anything that sings or grips. Open for 2 s, then whole again.
4. No number and no bar. You hear the note go flat and see it.
5. **No Breath.** It belongs to turns. Voice and tiredness already do that work.

A plain name for the player: **its note**, and **open**. Not "Timbre" or "Shatter".

---

## 4. Weak points, the four cuts, morale and surrender (C2)

### 4.1 Weak points: make true, but few

| Place | Book | Verdict |
|---|---|---|
| Golem's knee | "at the knee, where the steam-line crosses the joint" (B1 3292) | true since Phase 222 |
| Aegis's knee | "into the back of the Aegis's knee-strut hard enough to bend something" (B1 5824) | true since Phase 222 |
| A bell's grille | "drew back his fist and put it through the grille" (B1 1895) | make true: only once it is dumb or stopped |
| A proctor's knee | "She put it into the side of his knee." (B1 4497) | make true for the tuning key and other light, blunt things |
| A proctor's press | "The press went out of the proctor's hand and skittered away." (B1 4515) | make true: a blow while he reaches for it knocks it away |
| Golem's "open furnace", Aegis's "violet chest-core" (`ROADMAP.md:1525`) | neither is struck in any book | **strike from the text** |

A weak place should be reached by **where you stand and when**, never by aiming high or low with a thumb.

### 4.2 Thrust, slash, chop and cut up: strike the numbers

- No book names a cut or a style. Kaelen's way "is not a technique" (B1 4513).
- The table that gives each a bonus is read by nothing (`js/upgrades.js:446-452`).
- To make it true would be unfair: a tap on the phone is always a thrust, and a pad can only thrust or swing.

**Keep the four pictures, delete the table, and strike `ROADMAP.md:1523`.** The *weapon* decides what a blow does.

### 4.3 Who runs, who yields, who never does

| Foe | The books | In the game |
|---|---|---|
| **Hounds** | flinch from bare glass (B1 1598) and from fire (B1 2307); the last of a pack "broke and fled up the chimney" (B1 1618) | **make true:** the last hound of a pack breaks off and goes |
| **Legionnaires** | "the Legionnaires walked" (B1 3348) | **never run, never yield** |
| **Steam Golems** | stop only on the Factor's word (B1 3306 to 3308) | never |
| **Proctors** | never yield, and make no sound. Boarding, two "had the sense to go for the rope rather than the deck" (B1 5824), though one of them still struck at the Aegis. LATER they go "over the rail after their cutter" (B3b 1857) | never yield. **[PROPOSED] for the Cutter-Men only:** the last one left goes for his line |
| **The Aegis** | does not yield; kneels to a hymn (B1 4920) | true now |
| **Flambeaux** | LATER some pull up short (B2c 3125), and one lowers his censer when he is made to look (B4b 1092 to 1094) | never give ground, as approved in Phase 220. Sant's fire going out is the right end |
| **The Wearer** | "it will simply go away and come back in a week" (B1 6280) | leaves; it never yields |
| **Hired men** | LATER, on the Rust Coast: one "hesitated" at the law read aloud, then "turned and ran up the stair" (B2a 497, 541) | none in the game yet. If hired men come, they run |

**Nobody in the four books asks for quarter, that I could find.** So **strike surrender, and the bribe of coin, lore or a name** (`ROADMAP.md:1533`), and strike "Morale & Surrender" from the head of `js/upgrades.js:7-10`.

### 4.4 Other promises the player is shown and does not get

Each is on a card the player chooses from (`js/upgrades.js:306-328, 507-581`), and nothing reads it.

| Promise | Do |
|---|---|
| Perk *Bell-Breaker*, +25% on armoured foes | make true (one line) |
| Perk *Riposte of Fortis*: 8 tiredness back, a 2.5 s stagger | make true, at 1.5 s (a parry gives 0.9) |
| Perk *Keeper of the Narrow* | make true |
| Perk *Heartglass Temper*: +8 health, glass down 2 | make true: the only thing that would ever lower the tideline |
| Perk *Cantor's Lung*: Voice returns twice as fast | make true (the +15 works) |
| Perk *Grafter's Anatomy*: critical hits cause bleeding | strike that half |
| *Pitch-Perfect*, *Hedge-Step*, *Bore-Smith's Hand* | make the first two true; strike the third with weapon wear |
| *Glass-Sensitive*, *Heavy Footfalls*: points for a drawback that does nothing | make true, or it is free points |
| The three forge enchantments, paid for with a shard | make true in small numbers, or stop selling them |
| Weapon condition: shown, never falls | strike |
| Skills *Blade*, *Blunt*, *Firearms*: never rise, change nothing | see the numbers, section 6 |

---

## 5. The fairness rule: "Fair, not easy"

The tests already hold new fights to it: a careful player loses less than half what a careless one does (`test/drowned225.test.js:265-268`). A careful player without quick hands must be able to win. Where this brief's subjects threaten that:

| Threat | How to keep it fair |
|---|---|
| **The dice.** After waiting for the opening, 10 to 23 blows in a hundred miss (77% to 90%, section 1.0) | An open foe cannot be missed. **Do this first, whatever else is chosen** |
| **The coin-toss hound** after a Falling Fifth. It runs on the wall clock, so it can even come after a pause | Always one, or never; always with three seconds' notice; counted in the game's time |
| **A second and a half** is short for slow hands | You choose the moment, the blow cannot miss, and a knife or a short weapon lands well inside it. If the numbers say no, 2 s |
| **Parrying.** The window is 0.28 s; held Block on phone and pad parries by itself every 0.55 s (C3) | Nothing above may *need* a parry. Each calling's careful way to win has none. C3 first, so all hands play the same game |
| **Three kills a game, then nothing** (the Clerk) | No fragments spent in fights |
| **Heartglass by hounds** | Cap at 99 |
| **Empty pistols, no Voice, dark fire** | Each calling keeps a plain thing that always works: axe, key, knife, mace, sledge, arm |
| **Openings that go by a count or a sound** | Also shown as a picture and a caption. The Corsair's count and the Cantor's breath are *extra* sight, never the only sign |
| **Mashing.** Struggling out of a hold wants fast fingers | Holding the button counts the same as tapping |
| **Mimics learning** your weapon | Keep the floor of three parts in ten (built), and never let it learn the last thing you have |

**One small language for blows (C5) [PROPOSED].** The same for every foe, always picture and sound and caption:
- *light:* he draws back;
- *heavy:* he draws back and holds;
- *cannot be blocked:* the ground is marked where it will fall;
- *a grab:* open hands;
- *a shot:* a line that stops moving before he looses;
- *a Song:* rings.

Every heavy, unblockable or grabbing blow gives at least 0.9 s. Checked against the built fights, most already do; Mallow, the Cutter-Man and the beasts should be looked at.

---

## 6. The numbers to aim at (C12) [PROPOSED]

Seeded fights: six callings, their own starting gear, each foe family; eight fights each; four players (careless, careful, standing still, and **careful who never parries**).

1. The careful one who never parries wins with a third of his health left, against any one ordinary foe, in every calling.
2. Careful loses less than half of careless.
3. No calling takes more than half as long again as the quickest against a man.
4. Each calling has one family it is best at, and one it dreads:

| Calling | Best against | Dreads |
|---|---|---|
| Glass-Hand | hounds, bells, Golems | the Office's press |
| Cantor | whatever grips and grows; packs | a man in iron; a Quiet |
| Corsair | the lone hunter; anything with a rhythm | a narrow room |
| Clerk | bells, the Office | hounds |
| Penitent | hounds and mimics; holding ground | the Hush; moving foes |
| Quarry-Hand | iron, bronze, stone | swarms and hounds |

5. Skills *Blade*, *Blunt* and *Firearms*: once the targets hold, let each rise with use and add a little to the chance to hit, never to harm. Or strike them.

**Co-op.** The partner's blows are worked out in a second copy of the rules, and he can sing only three Songs (`js/partner19.js:478-512, 536`). Every rule above has to reach that copy, or the two players fight different games. It is one more reason for C4 (one place where a blow is dealt) to come first.

**Order I would build in:**
1. The dice at an opening, the Heartglass cap, the coin-toss hound, and the cards' false words. Small, and good by themselves.
2. Songs, step one (design A), and Read the Name.
3. One rule for openings, and the note for foes without a fight.
4. The six moves, two callings a phase: Glass-Hand and Clerk; Corsair and Cantor; Penitent and Quarry-Hand.
5. The numbers after each, not at the end.

---

## 7. For the owner

1. **Songs: may I make it so that no Song takes health, and Songs wear a foe's note down so that a blow can finish it?** The Songs players have composed and the Cantor's humming weapons go with it; she still sings with every one. *Recommended: yes (design B).*
2. **Read the Name: should it stop a man for a second and a half, as in the book, instead of killing him?** In return a Clerk could use it all game and not three times. *Recommended: yes.*
3. **The Cantor's pistol: may a tuning key take its place in her hand,** as in the book, with the pistol in her pack? *Recommended: yes.*
4. **The Penitent: may they carry a small fire-stave,** though they held no rank? Today they have no fire at all. *Recommended: yes, a bearer's, nearly dark.*
5. **The Glass-Hand: should killing hounds ever turn him to glass and end him?** Today about 17 will. *Recommended: no. It climbs and it shows, but only the story may finish it.*
6. **The Quarry-Hand has no fight in the books. Is "sets his feet, finds the line, and is not moved" the man you want?** *Recommended: yes.*
7. **May I strike surrender and the four cuts' bonuses from the game's promises?** Nobody in the books asks for quarter, and phones and pads cannot make the four cuts. *Recommended: yes. The pictures of the four stay.*

---

## 8. What was checked, and what was not

- Quotes: `tools/dev/verify-quotes.py` read 94 passages of four words or more. All those from the books and bibles stand at their lines. The 13 it could not place are the game's own words, the owner's, or mine. Shorter quotes I checked by eye.
- `army/POLISH/LORE_HEROES_FIGHT.md` stands, with these to add. Blows from behind now count three or four times (Phase 200). Openings exist (Phases 221 to 228). The exceptions in 2.1 were not in it.
- `army/POLISH/COMBAT_AUDIT_CODE.md` is of 14 December: its "no weak points" and "no backstab" are out of date.
- Not run: any fight. The 17 hounds and the chances to hit are worked out from the code, not played.
- Where I found "Fair, not easy" written down is in the tests; I did not find the owner's own sentence in the rulings files.
