# Phase 147: the Rift's smaller places (P4.4) (record, 7 December 2026)

The owner said "proceed" on the next item of the list: the Continental Rift's seven smaller places (P4.4), from the Phase 89 plan.

The code is `js/battery147.js`, with its test in `test/battery147.test.js` (18 checks) and its French in `tools/i18n/p147-battery.tsv`.

## Ruled 7 December 2026

The owner: "I accept your proposal." Everything marked [PROPOSED] below is **approved**. See `Rulings of 7 Dec 2026.md`.

## The seven, checked against the books and against what is built

| The plan's place (Phase 89) | What the books and the game already say | Built now? |
| --- | --- | --- |
| **The Shelf**, "a haven" | Book Three, Part One makes it the book's own reveal: the ledge two hundred feet down the Rift wall where the tipped live, reached in Ashfall. Phase 113's rule (ruled 22 Nov) is that the traveller never goes past the lip and is never told what is down there. The owner's ruling of 23 Nov keeps the sleeper under it unshown. | **No.** Nothing to build in Harvestmonth 419. |
| **The Discharge yard**, "where the General lays her hand; no graves" | The Discharge is a rite, not a yard: "The Watch does not bury and does not mourn aloud" (Vol VI). It is built (Phase 114c: a rota-patch taken to General Ward). | **No.** Already in the game. |
| **The batteries**, "forty, each its own small post with a talk-roster" | On the wall since Phase 100 (the guns, the bells, the pairs, the talk-rosters). The inside of one is in the book, whole: Battery Six (Book Three, Part One, ch. 3). Vol II's scene hook 1 is "The Morning Refusal, written from the inside of the battery". | **Yes: Battery Six, by day.** |
| **The Quartermaster's stores** | Built (Phase 113, design A). | **No.** Already in the game. |
| **The Chaplain's cell**, "under Tower Three, sealed since 318" | No book has a cell. Vol II has the Sermon itself: "his text is in every footlocker in the garrison, and command knows, and command stopped confiscating it in 411". Scene hook 4: "The party finds the Hollow Sermon in a dead man's footlocker and reads it, and it is good, and that is the problem." Phase 100 already mentions it in Fifty-One's footlocker, unread. | **Yes, as the book has it:** the Sermon in a dead man's footlocker. No sealed cell. |
| **The plain's camp**, "four miles out, the mooring-field" | The only camp four miles out is the Arbiter's ship *Equity*, tethered to an iron stake in Ashfall (Book Three, Part Three), after the game's season. The Watch's own mooring-yard is built (Phase 100). | **No.** |
| **The rotation road**, "ninety posts, one for each day" | Ruled out on 26 Nov (no book has it). The Redoubt is reached by air, as the book's crates went (Phase 114). | **No.** Already ruled. |

## What was built

**Battery Six, by day.** A stair door on the wall-walk at Tower Six goes up into the battery. As the book has it, it is "a round room of obsidian at the top of Tower Six, open to the east under its lead hood". It holds:
- the gun, a flared brass mouth nine feet across, on its carriage on the rail round the room, pointing out over the edge of the world;
- the long brass cylinder in its nest of pipes;
- the bellows the size of a cart, on a treadle;
- the elevation-wheel, with "four and a quarter" chalked on the rim (the book's laying);
- the little brass desk of dials, with the lead ear-cups on it;
- the battery's talk-roster;
- the open east, where there is nothing to look at and you find you are looking at your own feet.

**The crew** is twelve, all of them talking:
- **Sergeant Thirty-Three** at the breech, with three subjects: the gun, the Refusal, his crew;
- **Forty-One** at the dials, with two: the dials and the ear-cups ("Then I put them on again. It's quieter.", after the book);
- ten troopers of the Watch.

The room is lit by its own daylight, under a plain lead ceiling.

**At the Refusal the battery is the crews'.** It is registered with the Refusal module (Phase 114a, approved 5 Dec). In the half-hour before the Refusal, a stranger in the battery is walked down to the wall and off it with everyone else, and the stair is shut. There is no Refusal from inside: that is the book's, in Ashfall, with Dawning glass on the wall.

**The Sermon of the Chaplain.** In the Talking Halls, at the west end of the south row, One-Sixty-Two's bunk is stripped to the boards; nobody sleeps in it. His footlocker is beside it, with 162 burned into the lid, and nobody has cleared it. He went to listen, so nothing came back to be Discharged.

Inside are his coat, a tin cup, a darned sock, and the Sermon, copied in a dozen hands, with the name at the top scraped thin. It reads in a scrolling panel. Under it, in pencil: "he was right about the tired", and under that, "No he wasn't. Keep talking."

On the Watch it is called **the Sermon of the Chaplain**, as Phase 100 calls it. The Sermon's other name has one of the words the Watch does not say where glass can hear. The test checks that none of those words is in any line, English or French.

The Sermon argues what Vol I says the Chaplain preached in 318: that the eighth "is not a law but a mercy", and the world's suffering "a sustain that ought to be released". It is written to be good, because the hook says that is the problem.

## Invented [PROPOSED]

- Sergeant Thirty-Three and Forty-One, and all their words;
- the room's layout and the talk-roster;
- the chalk on the wheel;
- One-Sixty-Two, his bunk, his footlocker and what is in it;
- every word of the Sermon, and the two pencil lines under it;
- the voice from the next bunk;
- the logbook lines.

## Flags

- `p147_up`: the battery seen, 0 or 1.
- `p147_sermon`: the Sermon read, 0 or 1.

Both are put back to 0 if bad. Nothing is hostile, and nothing is decided by chance.

## Pictures

All are in `screenshots/p147/`:
- `147-battery.jpg` and `147-batteryside.jpg`: the battery;
- `147-stairface.jpg`: the stair door at Tower Six;
- `147-halls.jpg`: the bunk and the footlocker;
- `147-sermon.jpg`: the Sermon.

## Verification

`test/battery147.test.js`, 18 checks. They cover:
- the French;
- the forbidden words, in both languages;
- the stair door and the way back;
- the book's room and its twelve;
- the maps the same every build, and Math.random given back;
- going up once by day;
- the things you read;
- the two who talk;
- the Refusal's half-hour;
- the stripped bunk;
- the Sermon read, and its logbook line once;
- flags put back.

Also run: rift100, refusal114, stores113, tip113, edge114, redoubt114, owntopics96, text121.

## Next

P4.5, the Middle Country, from its own lines in the books.
