# Phase 157: a second look at the four towns (record)

8 December 2026. The owner approved Phase 156 ("I approve of the proposals. proceed"). This phase is the last item on Phase 148's list: a second look at Port Cantabile, Oakhaven, Whisper-Grove and Stillwater, with the housing check. It follows the rules of 7 December: no place is left empty unless the books say so, and every place has enough housing for its people.

Module: `js/people157.js` (PEOPLE157), built on Phase 148's crowd kit. French: `tools/i18n/p157-people.tsv`. Test: `test/people157.test.js` (13 checks). Pictures: `screenshots/p157/`.

## 1. What was there, measured, and what the books say

| Town | By day | By night | What the books ask for that was missing |
|---|---|---|---|
| Oakhaven (the town map) | 42 | 23 | the lamplighters at dusk |
| The Boar & Dulcimer | 6 | 7 to 9 | a room "a third full" in the late afternoon |
| Port Cantabile (the harbour) | 26 | 11 | the Mole's crowd, the Lantern Yard's trade, the Salt Stair's landings |
| Stillwater Landing | 10 | 11 | a smugglers' town's quay |
| Whisper-Grove (the Court) | 44 Hollows | 44 Hollows | nothing |

**Oakhaven.** Book One gives two things the game did not have:
- "at dusk, the lamplighters came, walking the lanes with their poles and their tapers, lighting the hush-lamps one by one. Each lamp began its thin reed-whistle as it caught" (MS 412);
- the Boar in the late afternoon, "a third full: carters and quarrymen mostly, a few old men by the hearth, a table of women from the dye-works. They drank the way people drank in Oakhaven, which was the way people prayed" (MS 1382).

The streets themselves keep the life of Phase 60, and they are quiet after the Listening Hour, as the book has them.

**Port Cantabile.** Book Two, Part One, gives:
- the Long Mole's people: "the net-women, the girls, the boy with the barrow", and "the old men on the Mole";
- Aether-Glass shot bought "at a sovereign a pellet from a woman in the Lantern Yard";
- the Coast's free press (Vol I: "Cantabile's broadsheets are the reason anyone outside the Synod knows what happened at Whisper-Grove");
- the Salt Stair's "six flights, and every flight was forty-one steps, and every step was wet", with "a lantern on a hook, a washing line, and usually a shop" at each landing, "Rope and tar on the first".

Phase 64's day roster keeps the Yard (net-menders, divers, Hesper's children, the rope-coiler and more). The Mole beyond the Yard, the Yard's trade and the Stair were empty.

**Stillwater Landing.** Vol II: "Smugglers' town. Where Reach timber leaves for Fortis and where Cantabile broadsheets come in. The lockkeeper is bribable and sells the same information to six parties." Book Three: Pennick was hired "off the dock". The game had the lockkeeper's people and the timber carts (Phase 155), but nobody on the quay and no smuggling.

**Whisper-Grove** has been finished since 416. The Hollows keep their loops, and Phases 146c and 156 gave them the Plaza and the Moot-house. The Willow Walks' salvage crew "come monthly". **Nothing is added.**

## 2. What was built

**The Boar & Dulcimer.** From four in the afternoon to half past eleven at night, nine more drinkers fill it to "a third full":
- carters and quarrymen at the long tables;
- two old men along the hearth wall;
- the dye-works women's table.

**Oakhaven's lamplighters.** From half past six to half past nine in the evening, two lamplighters walk from hush-lamp to hush-lamp, each on a round of three to five lamps.

Both the Boar's evening and the lamplighters go when Oakhaven's people go, after the Greening (the same rule as Phase 60's townsfolk).

**Port Cantabile, by day** (seven in the morning to seven at night):
- **The Long Mole:** two pairs of old men at the edge, two girls past the bollards, and the boy with the barrow walking it.
- **The Lantern Yard:** the woman selling glass shot, a broadsheet seller crying the news, and two reading over a sheet.
- **The Salt Stair:** the rope-and-tar seller on the first landing, a woman at the washing line on the third, and people going up and down the first and third flights (until nine at night).

**Port Cantabile, at night:** two pairs talk low, at a door on the Yard and on the third landing, about the Flambeaux and about Oona's price.

**Stillwater Landing, by day:** two dock hands walking the quay, a man reading a Cantabile broadsheet aloud to two others, and a man at the boats looking for a berth.

**Stillwater Landing, by night:** two pairs of smugglers at the two ends of the quay.

**Housing.** Nothing here needs a new bed:
- **Port Cantabile.** Its people go home up the Stair to the terrace houses, and Hesper's children to her four houses on the Yard (Phase 64).
- **Oakhaven.** Its forty-odd go in at its seventeen doors.
- **The Boar.** Its evening drinkers are townsfolk who go home.
- **Stillwater.** Its day people are its own or off the boats, and its smugglers are not from there.
- **Whisper-Grove** has no living people to house.

**Rules for all of it.**
- Every figure is transient, worked out from a fixed hash: nothing is saved and no random number is drawn.
- Each has its hours, applied on top of Phase 148's night rule.
- The crowds' switch in Options turns them off.
- Built maps are untouched.

## 3. New lines (approved 8 Dec)

The Boar, each followed by "They drink the way Oakhaven drinks: as if it were a prayer.":
- "—the quarry's bleeding green again. Two years and it hasn't stopped—"
- "—keep your voice down. The Listening Hour's within the hour—"
- "—my lad's on the night shift at the bore. I don't sleep till he's home—"
- "—four carts to the Hedge gate and four back empty. Nothing comes in now—"
- "—in my day you could sing in here. Sing. Out loud, at the bar—"
- "—the madder's gone short. Everything's grey this year. Even the cloth—"

The lamplighters:
- "—one at a time. Light them all at once and they whistle wrong—"
- "—pole, taper, and don't look at the Hedge. That's the whole trade—"

The Mole:
- "—glass shot, into a thing like that? Might as well throw it sovereigns—"
- "—forty boats in this harbour and every one of them chiming flat. Flat since the Fracture—"
- "—when the bell rings you count. You count, and you don't stop till it does—"
- "—we're not allowed past the bollards. So we go past the bollards—"
- "—mind your feet! Barrow! Barrow coming through!—"

The Lantern Yard:
- "—a sovereign a pellet. Aether-Glass, true-cut. It does for hounds. It doesn't do for everything—"
- "—broadsheet! What happened at Whisper-Grove, set down by a man who saw it! A penny the sheet!—"
- "—it says here the Synod knew. It says they've known for three years—"

The Stair:
- "—forty-one steps a flight, and every one of them wet. Count them once and you'll never stop—"
- "—rope and tar. Tar and rope. Anything else, try the third landing—"
- "—hang it high, or the spray has it back by noon—"

The Yard and the Stair at night:
- "—Flambeaux at the counting-house. They pay for talk. So don't talk—"
- "—Oona's got the sky-ship on the mast and a price on every crate in her. Somebody'll pay it—"

Stillwater by day:
- "—timber for Fortis, and nobody asks what's under the timber—"
- "—'Cantabile, the ninth of the month.' Three weeks old. It's still news here—"
- "—read the bit about Whisper-Grove again. Slowly—"
- "—looking for a berth. Any berth. I'll talk to a ship's tanks if I have to—"

Stillwater by night:
- "—the lockkeeper's sold it twice already. Sell it to him a third time—"
- "—not tonight. The Office has a man on the far bank. Tomorrow—"

Names: one of the Boar's, a lamplighter, one of the Mole, one of the Lantern Yard, the glass-shot seller, a broadsheet seller, one of the Stair, a dock hand, somebody on the quay.

Every line has its French, in the game's established words: le Sanglier & Tympanon, l'Heure d'écoute, la Haie, le Long Môle, la Cour des Lanternes, l'Escalier du Sel, l'Aether-Glass, les Flambeaux.

## 4. For the owner

**Approved 8 Dec** ("keep everything lore accurate but I accept the proposals"; `story/Game Layer/Rulings of 8 Dec 2026.md`). These were proposed:
- who sits where in the Boar;
- the lamplighters' rounds and hours;
- the people on the Mole, in the Yard and on the Stair, and the two pairs at night;
- Stillwater's dock hands, reader, berth-seeker and smugglers;
- every line above.

Whisper-Grove is left as it is.

## 5. Checks

`test/people157.test.js` has 13 checks:
- every line has its French;
- no random numbers;
- built maps are untouched;
- the Boar is a third full in the evening and back to its regulars by day;
- two lamplighters at dusk and none at noon or midnight;
- both gone after the Greening;
- the harbour by day (Mole, glass shot, broadsheet, the Stair) and its two pairs at night;
- Stillwater by day and by night;
- Whisper-Grove untouched;
- the crowds' switch;
- nothing saved;
- no page errors.

`test/own124.test.js`: 308 entries now borrow a face (nine new kinds).

With this phase, Phase 148's list of places to people is done.
