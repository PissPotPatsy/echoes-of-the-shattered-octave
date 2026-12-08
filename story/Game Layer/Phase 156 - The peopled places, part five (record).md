# Phase 156: the peopled places, part five (record)

8 December 2026. The owner: "awesome lets proceed". This is the next item on the list in Phase 148's record: the Deep Woods, the Watch Downs, Cross Pool, the Malting, the Cloister and the Moot-house. It follows the standing rule of 7 December: no place is left empty unless the books say so or it just makes sense.

Module: `js/people156.js` (PEOPLE156). It uses Phase 148's crowd kit, which `js/people148.js` now exports, together with a hook so other modules bring their own talk. It also adds a way across the Watch Downs to `js/life155.js` (`LIFE155.ROUTES`).

French: `tools/i18n/p156-people.tsv`. Test: `test/people156.test.js` (16 checks). Pictures: `screenshots/p156/`.

## 1. What the books say, place by place

**The Deep Woods.** The game's Deep Woods camp is the book's clearing by the Mausoleum of Chords: the *Kestrel* is down in the silver willows (Book One, ch. 19 to 21).
- She came off Oakhaven with "twenty-one refugees and nine children on her deck" (MS 4604).
- Hetty Bram "had the children in the lee of the deckhouse in a nest of canvas, counted twice an hour" (3830).
- Bettany kept the sick. Nell Carder was shut in the sail-locker with the nine (5510). The dye-works women came out "and took the old ones by the elbows" (3444).
- Pennick's leg was bound (5652).
- "Four hundred and thirty-two people went on talking in their sleep" in the hold (5658).
- Sable's line in the game counts the camp: "One wreck, twenty-six souls, a press, and me."

The game had the crew, and none of the twenty-one or the nine. **The book wants them here.**

**The Watch Downs.** The Watch Downs are a game place (Phase 20, ruled a region).
- Their sheep "went into the Hedge's wool" and were eaten while Oakhaven was shut in (canon, delegated).
- Abel Sedge cuts turf there (Phase 29).
- Phase 155 added hunters.

**The Downs are meant to be quiet.** The one thing missing was the travellers of Phase 155: they crossed the Downs unseen.

**Cross Pool.** Cross Pool is a game place (Phase 85) in the Low Rings, Oakhaven's flooded lower quarter.
- The Low Rings were left empty in Phase 150, as the books leave them.
- The weavers' garret doors are swollen shut.
- Two salvagers work the board by day.

**The drowned quarter stays empty by night.** By day there is room for more of the salvage.

**The Malting.** The book gives its staff: "Eleven staff ... Nine of them are clerks and two of them are proctors" (MS 4904), and "Nine clerks looked up" (4916). The game's clerks' hall had its four desks and its proctors, and no clerks.

**The Cloister of the Lost Choir.** The Cloister has been empty since 416: "the door had been left open. Three winters had come in through it", with eleven small cloaks on their pegs (MS 4654 to 4700). **It is empty on purpose. Nobody is put there.**

**The Moot-house.** The Moot-house is on the fourth side of the Weeping Plaza.
- Whisper-Grove was "finished in 416", and its Hollows go on "walking their loops" (MS 4193, 4878).
- Sable lives alone in the muniment store (4195).
- Corwin Aye's barrel is in the cellar (4556).
- A Hollow already shelves the books (Phase 26).

## 2. What was built

**The Deep Woods camp**, round the *Kestrel*:
- **The nine children.** They are in a nest of canvas under her sagging envelope, with Hetty Bram counting them ("One. Two. Three ... Nine." She starts again). Nell Carder is beside them.
- **Bettany's sick-place.** Four bedrolls in a row, a lantern, four of the hurt, and Bettany.
- **Pennick.** His leg is bound and he is staring at the envelope.
- **The rest of the twenty-one.** They sit round a second small fire west of the first: three women from the dye-works and eleven more Reach folk.

The count matches the book: 21 and 9, and Pennick. The camp sits clear of every foe in the woods, at least seven cells away.

By night the nine sleep in the canvas and most of the twenty-one sleep under the envelope on bedrolls. Hetty, Bettany, Pennick and two others stay awake, keeping their voices down.

**The Watch Downs.** There is now a way across the Downs, over open ground and along the drawn track where there is one, from the Grey Wethers' stile to the hurdle in the thorn. Phase 155's travellers walk it: Wethercombe's drovers and Oakhaven's people going the other way. Nothing else is added.

**Cross Pool.**
- Two more salvagers join the round on the weavers' board: lead off the roofs, brass off the door-plates. They are in at night.
- Eel-lines are set off the board, morning and afternoon. Cross Pool joins Phase 155's fishing places.

**The Malting.** Nine clerks of the Catalogue keep the clerks' hall by day: two at each of the four desks and one at the files. They wear Office grey (the queue-yard clerk's picture, Phase 61).
- By night they are upstairs. The Malting's upper windows are lit after dusk (Phase 78).
- When the alarm rings or the press is out, they leave their desks, and they are not there after.
- The proctors and the stealth are unchanged.

**The Cloister.** Nothing is added.

**The Moot-house.** There are now four Hollows in the Moot-house:
- the shelver among the books, as before;
- one standing among the moot benches;
- one walking the length of the hall and back;
- one at the gallery's three windows.

The cellar is left to Corwin Aye's barrel.

**Rules for all of it.**
- Every figure is transient, worked out from a fixed hash: nothing is saved and no random number is drawn.
- The crowds' switch in Options turns them off.
- Built maps are untouched.

## 3. New lines (approved 8 Dec)

The camp, by day:
- "—four hundred and thirty-two, she said. In the hold. Talking in their sleep. I can't go down there—"
- "—the Hedge was grey when we came over it. Grey. I'd never seen it any colour but green—"
- "—don't sing. Whatever you do, out here, don't sing. Not even to the little ones—"
- "—we threw everything we could over the side, and she still went down sixty feet before she held—"
- "—Rooke was still pulling people off the lane when the line came down. I never saw him after—"
- "—my sister went down the Greenroot road in the spring. If she walked, she's in that queue. Was—"
- "—the Captain says an Office cutter. Inside the hour, he says. He said that four hours ago—"

The camp, at night:
- "—shh. They're asleep. Mostly—"
- "—can you hear it? The hold. Like a congregation that's forgotten the words—"
- "—don't build it up. Small. The Captain says small—"

The dye-works women:
- "—the dye-works shut in the spring. My hands are still blue under the nails. They'll be blue when they bury me—"
- "—we took the old ones by the elbows and we walked. You don't think. You take an elbow and you walk—"

Hetty Bram:
- "One. Two. Three. Four. Five. Six. Seven. Eight. Nine." She starts again.
- "—nine. Nine. Go and count something of your own, love—"

Bettany:
- "—hold that. No, there. Press. Good. You've better hands than the last pair—"
- "—he'll keep the leg. He'll walk on it crooked and complain about it for forty years, and I'll listen to every word—"

Nell Carder:
- "—he won't let go of my sleeve. I don't want him to—"
- "—in the sail-locker, with the door shut, the nine of them and me. You don't forget a dark like that—"

Pennick:
- "—don't look at the leg. Look at the envelope. She'll fly. She'll fly if I stitch her with my teeth—"

The nine:
- "—is it morning yet?—"
- "—Hetty, I'm nine. I'm number nine—"
- "—I'm not crying. It's the smoke—"

The Malting's clerks, each followed by "The clerk does not look up.":
- "—form nine, the three questions, in the order printed. Not in the order that seems kind—"
- "—vinegar, on the last day of the month. Every desk. The Registrar-General looks—" (the vinegar is the book's, MS 4912)
- "—forty-one thousand and twelve. Write it out in full. We do not abbreviate a person—"
- "—they come in quieter if the bench is clean. It's in the pamphlet—"
- "—don't look out of the window. The queue is no shorter for being looked at—"
- "—two of us never came back after the eleven days. He saw to their pensions himself—" (Quist's pensions are the book's, MS 4942)

The Moot-house Hollows:
- ...the motion is carried... carried... the motion is carried...
- ...forty lamps for the basin... forty... somebody count the lamps...
- ...mind the step... the water's up... mind the step...
- ...who has the minutes... the minutes... who has them...

The two salvagers:
- "Lead's lead. It doesn't care whose roof it was."
- "Six garrets. Six roofs. We're on the fourth. Two more and the Pool's picked clean."
- "The weavers? Gone up the Ladder, or gone under it. The reeds still sound when the wind's right. I'd sooner they didn't."
- "Don't stand on that board. It's holding me up, not you."
- "Brass off the door-plates. The names come off with them. I put the names in a sack. I don't know why."

Names and labels:
- One of the twenty-one
- One of the nine
- A woman from the dye-works
- A clerk of the Catalogue
- A Hollow of Whisper-Grove
- A third salvager
- A fourth salvager
- The nest of canvas, Bettany's sick-place, a bedroll, the second fire

Every line has its French. The French follows the game's established words: le coffre à voiles, le Registraire général, Greenroot.

## 4. For the owner

**Approved 8 Dec** ("I approve of the proposals. proceed"; `story/Game Layer/Rulings of 8 Dec 2026.md`). These were proposed:
- where the twenty-one and the nine sit, and who stays awake at night;
- the clerks' hours (upstairs by night);
- the three Hollows in the Moot-house and its gallery;
- the two salvagers and the eel-lines;
- the way across the Downs;
- every line above.

The Cloister is left empty, as the book leaves it, and so is the Moot-house cellar.

## 5. Checks

`test/people156.test.js` has 16 checks:
- every line has its French;
- no random numbers;
- the book's counts;
- built maps are untouched;
- the camp's 21, 9 and Pennick, clear of foes and walls, each talking;
- the camp by night;
- the nine clerks at their desks by day, gone by night, and gone at and after the alarm;
- the Cloister empty;
- the Moot-house Hollows (hall 2, gallery 1, cellar none);
- Cross Pool's four salvagers by day and none by night;
- the Downs' way on open ground, with travellers on it;
- the crowds' switch;
- nothing saved;
- no page errors.

Other tests changed:
- `test/life155.test.js` counts fourteen fishing and hunting places (28 windows).
- `test/own124.test.js`: 299 entries now borrow a face (nine new kinds and two salvagers).
