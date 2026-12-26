# Phase 221: the Office's men, each with his own fight

25 December 2026. Branch `p221-the-office-men`. The owner, 01:57: "approve all" (the list of 23 foes and its five questions, `Phase 220 - The foes, a look and a way of fighting for each (for ruling).md`; the rulings are in `Rulings of 25 Dec 2026.md`). His rule of 24 Dec, 18:14, is the aim: "as few enemies as possible to have the same attack patterns and moves".

This is the first group off the list: entries 3 to 8. The other seventeen follow in groups.

## What each man does now

| Man | What he does | How you beat him |
|---|---|---|
| **Cutter-Man** | Drops into a crouch, stands, and whirls the hook (0.9 s). It flies along the line he saw you on. Caught, you are hauled in hand over hand with the rope out between you, and chopped when you arrive. | Step aside as he throws, or have a post or a trunk between you. Hauled, any blade cuts the line. While he hauls both his hands are full: strike him and he drops it. |
| **Bosun Teller** | Fights to a count, on an even beat of 0.72 s: three light raps (2 to 4) and a full-arm fourth (10 to 16). No hook any more. | Parry the fourth. He stops, lips moving, for 2.4 s, and starts again at one. |
| **Outrider** | Kneels and aims (1.1 s; the line is fixed for the last quarter-second), looses, then three seconds with his foot in the stirrup. Gives ground when you come on. | Step aside after the line is fixed, then run at him. Against a wall he shoves you off with the stock, and that can be parried. |
| **Hushwarden** | Lifts the bell (1 s) and brings it down on the ground. A grey ring spreads three paces and lies 4.5 s: inside it nobody sings, and you do not hear the others. | Step out of it. Or strike him while the bell is up: it goes over behind him and he is open 1.7 s. |
| **Captain Brennick** | Stands side-on to his guard. A blow from the front is turned and answered at once. | Hold off, sword down. After 2.6 s his guard comes open and he strikes; then he is spent for 1.2 s. Any swing of yours, even at the air, sets his patience back. |
| **Mallow** | Wipes his die, stamps, and if it lands writes it up (1.4 s): a line ruled through your compass, then a Song, then your own name on the screen. | Strike him while he writes. The round-book goes out of his hand and he has to pick it up (2 s). Everything comes back when he falls. |

## The lore it stands on

The list gives each man's lines in full. The ones that settled something while building:

| What the books say | Where | What it settled |
|---|---|---|
| "The first one hit the deck in a crouch, perfectly balanced." | Book One, l.5564 | The Cutter-Man's first move when he sees you |
| Four hundred and thirty-two voices in the *Kestrel*'s hold | Book One, l.4285 | Teller counts |
| "A narrow straight blade … He was very good, and very fast" | Book Three, Part Two, l.229 | Brennick's guard and his quick answer |
| The Office's boarders come down the line with no shouting at all | Book One, l.5562 | The Cutter-Man says nothing as he works; the words on the screen are the game's |

Mallow, the Cutter-Man, Teller, the Outrider, the Hushwarden and Brennick are the game's own men. Their fights are from the approved list.

## Their deaths

None of the Office's men has a bell in him. The Cutter-Man, the Outrider and the Hushwarden go down in the words approved in the list. Teller and Brennick keep the lines they had. No name is spoken for the first three, and none is kept unless you read it to them; Teller's and Brennick's names are known, and are kept. Looked at close, they are described: no voice murmurs in a bell. Brennick is now called Hal Brennick by the Song *Read the Name* too (the game gave him a name out of a hat).

## How it is made

- **`js/office221.js`**: the six fights. `js/game.js` asks it first; it says whether the man is busy with something of his own.
- **`js/moves221.js`**, **`js/men221.js`**: the kit that turns one short sheet per painting (where the joints are, what he holds, his moves by name) into a full set of pictures from every side, and the five sheets. The Proctor took a phase by hand; these are five in one. The kit also mends the cloth behind what is lifted off a painting (a sabre, a coil and hook, a book on a chain).
- **`tools/anim/clips221.js`**: the batch tool. It turned 26 ready-made moves (Quaternius, CC0) into a table of numbers in one go. Of these men only the Cutter-Man's chop uses one, because nobody has recorded a man whirling a grapnel or ruling a line in a round-book. The swordsmen, reapers and brawlers still to come will use more.

## Co-op

The host decides everything and the guest sees it: what each man is doing, the rope, the ring, and what Mallow has struck out (on the page of the one he struck only). They fight the guest as they fight the host: he is hauled, his blade cuts the line, he cannot sing in the ring, Brennick turns his blow. Both need this version (the join refuses an older page with words, as before).

## The paintings

Five of the six are painted and sent to the owner **before anything goes in**: Bosun Teller, the Flambeau, the Lamplighter, Aurel Sant and the Steam Golem (`tools/art/foes221/src/`). None is in the game. They were made on the owner's Hugging Face (the Z-Image-Turbo Space, as the portraits of Phase 124d were), in the same muted oil style:

| Picture | Seed |
|---|---|
| Bosun Teller | 651378 |
| A Flambeau of the Chain | 87999 |
| The Lamplighter | 677152 |
| Aurel Sant | 771429 |
| Steam Golem | 407414 |

- The Space's own filter refused the first wording for the Flambeau (it named a fire-worshipping church and scorched robes); the plainer wording that was used calls him a monk with an incense burner.
- **The Nineteen** came out as a pale mannequin with heads on its chest and was thrown away. The day's free allowance ran out before the second try.
- Until Teller's painting is approved he still wears the Cutter-Man's.

## Found by the two reviews, and put right

- The Cutter-Man stood still, waiting to throw, with a crate between you. He comes on now.
- Two blades did not cut the line. They do.
- Brennick's patience ran out while he was still walking to you, so he usually struck first, and it never looked at whether your sword was down.
- His lantern was swung twice as often as it should be.
- The Hushwarden's bell also hurt you if you stood under it. The list says it comes down "on the ground, not on you".
- The Outrider shoved at the air when shot from far off, and with open ground behind him.
- A net thrown over a Cutter-Man left the rope out.
- Words meant for the host in co-op went to the guest.
- A mod's copy of one of these men had lost his way of fighting.
- Mallow did not wipe his die.
- Parrying one of them struck no sparks.
- Mallow, a man, was "destroyed" when he died. He only has his own line now, and his name is kept.

## Left, and for the owner

- **The Hushwarden cannot hurt you by himself.** That is what the list says and it was approved, but alone he is only a nuisance; he matters beside others. If he should also hit, say so.
- Brennick's lantern is held up beside him, not low behind him: in the painting his upper arm is under his cape and cannot come down.
- Two spoken lines still fit loosely: a companion's "Felted bell. Don't let it touch you before you've sung what you need", and the Cutter-Man's cries ("Line out", "Grapnel cast") as he notices you. Changing them means new recordings.
- Added without being in the list: Brennick's guard does not stop shots or Songs, and a partner can get behind him; the hook itself takes 2; a haul gives up after 5 s; Mallow's lines also come back when you leave the place. Mallow keeps his old chance to cost you voice.
- All the numbers are guesses until he has played them.
- What it costs on a phone was not measured on his phone. Here, a new picture of one of them takes 16 to 22 ms to paint, once, inside the allowance the Legionnaire and the Proctor share, and nothing extra is drawn when none of them is about.

## Checked

67 suites run on this branch, `order158` among them; those the last changes touched were run again. New: `test/office221.test.js` (25) and `test/coopoffice221.test.js` (11, two pages joined). `telegraphs`, `hud11`, `hunters13` and `net19` were taught the new fights. Red, and red the same way on `main` when run beside it today: `sync19`'s phone guest joining within eight seconds (everything before it passes, and the whole suite passed earlier the same night) and `deepwoods190`'s cost check. `arms12`'s two spear checks are red too, as they were on `main` before this phase. The full run was not made. Two reviewers read the change before it was merged.

Skills used: `octave-phase-cycle`, `mattpocock-skills:tdd`, `agentic-council:artisan-motion-design`.
