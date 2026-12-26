# Phase 114d: the Rift keepers' gear (record)

5 Dec 2026.
- On the Phase 114 record's question, the owner said: "yes a weapon and armor. A good weapon that drops depending on the character being used specialized for them as well as the armor ... match the region and land that you find them in. Use lore for those decisions".
- On the prototypes (`Phase 114d - The Rift keepers' gear (prototypes, for ruling).md`), the owner said: "I accept. yes the player should get both. anything the cantor gets weapon wise should be something she sings with".

## What was built

- Each of the Rift's two keepers leaves a weapon and an armour piece. The calling being played decides which pair. A player who deals with both keepers gets both pairs.
  - **The Edge:** the pair comes when the third well is pegged and the Drift of Wells is crossed.
  - **Redoubt Zero:** the pair comes a few breaths after the door is unbarred and the Null-Amalgam has been survived.
- In a save where a keeper is already done, the pair is waiting the next time you stand in that keeper's place.
- Each keeper's six weapons and six armour pieces form a set in the inventory: "What the Wells Kept" and "What the Amalgam Gave Back". Their pair together is the full set: footsteps 20% quieter for the Edge, +2 armour for the Redoubt.
- Module: `js/gear114d.js`. Test: `test/gear114d.test.js`. French: `tools/i18n/p114-gear.tsv`. Looks on the paper doll: `js/gearlook21.js`. Sets: `js/gear87.js`. The pictures: `tools/dev/gear114d/proto.html`.

## The pieces

**Numbers changed the same day** under the owner's rule that keeper gear cannot be "the best ones in the game by a long shot" (`Rulings of 5 Dec 2026.md`): every weapon is at most 16 damage a second, body armour at most 7. The tables below show the numbers as first built. Now:
- **Weapons:** the Lead-Bound Sword is 5–11 at 0.5; the Carbine 8–15 at 0.75; the Lantern-Pole 6–13; the Peg-Driver 8–16; the Black-Tile Edge 5–11 at 0.5; the Watch Carbine 10–20; the Rammer 7–15; the Maul 8–17.
- **Armour:** the Habit, the Breastplate and the Penal Coat are 7; the Apron and the Store-Keeper's Coat 6; the Vambrace 2; the Mantlet 3.
- **Set:** "What the Amalgam Gave Back" is +1 armour.

**The Edge (what the Wells kept):**

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | Lead-Bound Sword: 6–13, noise 0.6 (a sword is 1.6) | Lead Mitten: hands 2. The tideline climbs a third slower. |
| Cantor | **The Listening-Jar** (sung): a hum costs one Voice, 3–8, more against the Cacophony. While held, Songs cost a third less Voice. | A Lead Brother's Hood: head 2. Songs make half the noise. |
| Corsair | Relief's Carbine, Well-Aged: shot 10–19, fires twice as often as a pistol | Relief's Lead-Soled Boots: feet 2. Running is no louder than walking. |
| Catalogue Clerk | Peg-Mallet: 4–9, staggers | Chart-Keeper's Oilcloth: body 4. On the Edge, a gravewell close by is named with where it lies. |
| Flambeau Penitent | Relief's Lantern-Pole: 7–14, two hands. While held, your lantern is lit and reaches half as far again. | A Lead Brother's Habit: body 9, noise −0.3 |
| Quarry-Hand | Peg-Driver: 9–18, two hands, twice against the armoured | Relief's Kneeling Apron: body 7. Standing still, a third less harm. |

**Redoubt Zero (what the Amalgam gave back):**

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | Black-Tile Edge: 7–14. Breaks the Cacophony like glass, and the glass does not climb for it. | Tile Vambrace: hands 3. The glass arm cuts the armoured as it breaks the Cacophony. |
| Cantor | **The Bell-Mouth** (sung): four Voice. White noise in a cone: every Cacophony in front loses its song for three seconds and takes 3–7. No person is harmed. | Tuner's Lead Ear-Cups: head 1. A Drowned Hollow's scream does not give you away; the Amalgam's white noise does half its harm. |
| Corsair | Watch Carbine: shot 11–21, reach 13. Close to, it thrusts with the bayonet and spends no shot. | Dented Breastplate: body 9. One shot in three glances off. |
| Catalogue Clerk | Crate-Bar: 4–10. Held ready, it levers a lock open (doors, crates, chests) loudly, and never a trap's trigger. | Store-Keeper's Lead Coat: body 7. Close to a bell, you hear whose voice is in it. |
| Flambeau Penitent | Battery Rammer: 8–16, reach 2.1, two hands. It knocks down. | Penal Lead Coat, Numbered (163): body 10. The Amalgam's white noise breaks on it. |
| Quarry-Hand | Cannon-Brass Maul: 10–20, two hands. It staggers even the armoured. | Lead Mantlet: shield 4. Standing still behind it, shot does not reach you. Like every shield, it does nothing while a two-handed weapon is held. |

## Changed from the prototypes, and why

- **The Cantor's Edge weapon** is now the Listening-Jar (the owner: "something she sings with"). It replaces the reliefs' crook. Canon: Lyra tests her voice "with a clay jar pressed to the hollow of her own throat, the way Cantors had tested themselves for three hundred years" (Book One, ch. 6). The reliefs' jar, lined with lead, for listening to the rock, is [PROPOSED].
- **The Bell-Mouth** is sung into, not fired.
- **The Peg-Mallet's three spare pegs** were left out. Marking where unseen deaths lie is the Oilcloth's gift and the Edge's own quest's; a third way would have repeated them.
- **Five effects** were made to match what the game has:
  - The game has no crouch, so the Kneeling Apron counts "standing still at your work".
  - Every traveller already carries a lantern, so the Lantern-Pole lights it and lengthens its reach.
  - The Ear-Cups and the Penal Coat act on the Drowned Hollows' scream and on the Amalgam's white noise. Those are the only shrieks and white noise in the game.
  - The Oilcloth names a well's direction; "bad air" is not in the game.
  - The Store-Keeper's Coat names the voice in a bell.

## Invented here [PROPOSED]

- Every piece's form, name and gift. The listening-jar, the lantern-pole and the kneeling apron of the reliefs. The penal coat's number, 163, chosen because 211 is Two-Eleven's.
- Book Three shows the Watch's standing kit in use in Ashfall: lead coats, carbines and bayonets, rammers, the intercept-tuner's lead ear-cups, the reliefs' lantern. The game is set a month earlier. No piece names a person or an event from those chapters.

## For the owner

- **Answered, 5 Dec:** "yes the other keeps should do the same" (question 4: the other realms' keepers will leave a pair chosen by calling, from their own lands; their prototypes come first). "yes do a proper jar in hand picture": done. The Listening-Jar is painted in first person (`js/fp87.js`, head `jar`), a grey clay jar with a lead-lined mouth held in the hand with no handle (`screenshots/p114d-jar.jpg`).
