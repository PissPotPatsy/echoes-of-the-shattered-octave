# Phase 148: the peopled places, part one (record)

7 December 2026. The owner's standing rule, given the same day: "I do not want any location, region or place even buildings to look and feel empty unless specifically stated or it just makes sense." Then: "proceed", on the proposal to make a peopling pass before the Middle Country, starting where the gap is widest.

## 1. The measure

Every one of the game's 114 maps was loaded at one in the afternoon and its people counted against its open ground (`/home/claude/scratch142/density2.js`, kept out of the repository). Some places are empty on purpose, by a book or a ruling:
- the tip's stage, the Edge and the sally-way (Phase 113 and 114);
- Greenroot, shut up and frightened (ruled);
- the houses after the Silencing;
- the crypts and the catacombs;
- your own house.

Against the books, the widest gaps were:

| Place | People at midday | What the books have |
|---|---|---|
| Null-Watch, the Wall (20,324 open cells) | 25 | "on every wall-walk and tower and stair, there were people, and every one of them was talking" (Book Three); about 8,000 under arms and 2,000 condemned (Vol II, 412) |
| Null-Watch, the Talking Halls | 18 | "in every corridor, on every stair, in the barracks while men slept" (Book Three) |
| Sol-Luminary: the Umbral Tiers, the White Mile, the Anchorage | 11, 2, 1 | a city |
| Redoubt Zero, its taverns | 6, 1 | "the taverns of Redoubt Zero, where the dead don't rot" (Book One) |
| Wethercombe, Driftwood Cay, the Low Rings | 2 to 4 | lived-in villages and quarters |
| The long roads (Greenroot Road, the Flume Road, the drove road) | 2 to 6 on each stretch of about 30,000 cells | travelled roads |

This phase builds the first three rows' worth of Null-Watch and Redoubt Zero. The rest follow, in the order of the table.

## 2. What was built (`js/people148.js`)

**Null-Watch, the Wall: 262 more people.**
- **The wall-walk.** Every stretch between the towers has three pairs walking their beat and two pairs talking at the parapet. Their beat is slow: the lead in their coats makes them "walk like people wading".
- **The batteries.** The four manned batteries each have a crew of four gunners: one with a rammer, one with a slate, two more. The hooded Eight stands empty, as the game has had it since Phase 100.
- **The stairs.** Both stairs have a pair going up or coming down.
- **The main street.** It runs from the west gate to the mooring-yard. Pairs walk short beats along it, and others stand at its edges talking across the way. Now and then a porter goes by alone with a crate, a pail, a loaf or a slate.
- **The yards.** The west gate has two sentries and pairs. The square before the Talking Halls has pairs, a crate going in and a loaf. The magazine lane has a pair at its mouth. The mooring-yard has porters, and Tower Nine's foot has a pair by day. Every other yard has a pair in it.
- **The lanes between the barracks.** A pair stands every so often, chosen by a fixed hash of the cell. No two pairs stand within fourteen cells of each other, and none crowds a way one cell wide.

**The Talking Halls: 30 more.**
- Three more mess tables down the middle of the hall, with three people standing at each, and a third person at each of the old tables.
- A queue of four at the issue-hatch.
- Six pairs standing down the hall.
- A pair on the landing and one more in the squad's barrack.
- Nobody goes into Magazine Four.

**Redoubt Zero: 51 more in the yard, 16 in the taverns, 2 in the guard-room.**
- **The yard.** Pairs walk the flagged path from the Redoubt's door to the mast, and single walkers use the lanes to the taverns. A porter carries crates between the store and the mast. Three people read the rotation board in the sergeant's sight. There are pairs outside each tavern door, at the barrack doors and by the mast, and two sentries at the gate. The rest of the yard has pairs, by the same fixed hash.
- **The top.** Two people keep their backs to the Maw and talk.
- **Nobody on the apron.** When the alarm sends the yard's own people indoors (Phase 114c's encounter), these go with them, and they come back after.
- **The Tally.** Three people stand at the counter, and three sit at each of its other two tables. Forty-Four's table is his. One person sits with him and talks to him, as the sutler says they do: "We talk to him like the rest. Somebody has to."
- **The Lead Cup.** Three people at each table, and a pair by the door.

**Talking to them.** You hear what they are saying to the one beside them, and they do not stop for you. No dialogue panel opens. On the wall it counts as your own talk under Standing Order Nine.
- The five lines the book overhears on the wall are used as written.
- The wall-walk, the Halls, the Redoubt's yard, the taverns and the night each have their own lines.
- At the Refusal's half-hour the wall chants the days of the week together.

**Night.** The streets thin, from 179 people to 46. The wall does not, because the Watch talks "day and night".

**How it is built.**
- **Pictures.** The people use RIFT100's own trooper painter, which now lends itself out as `RIFT100.paintTrooper`. There are thirteen new coats, each with a rota-number chosen clear of every named trooper's.
- **Saves.** People are added when you enter a map, after `baseCount` and marked transient. anim.js tidies transient figures away at every door, so a map is dressed again, the same, each time it is entered. No save changes shape, nothing is saved, and a map as `buildAllMaps` makes it is untouched.
- **No randomness.** No random number is drawn: every choice is a fixed hash.
- **Walkers.** They wait while you stand in their way. They are not solid, so they never block you. Those who stand are solid, and stand clear of every way.
- **Graphics presets.** High and up shows everybody. Medium shows most of the street and yard pairs, and Low a little over half. The same pairs always go, and the wall, the Halls and the taverns keep everybody.
- **The switch.** Options, Graphics & access, "Peopled places" (on). Off is the game exactly as before.
- **Cost.** In the CPU renderer at the busiest street, warmed, it costs about 1 ms a frame.

## 3. Lore

**Canon.**
- Book Three, Part One, ch. 2 (770 to 785): people "on every wall-walk and tower and stair", "in pairs", "in long coats with lead plates sewn into them that made them walk like people wading", talking "about onions and cable-eyes and the days of the week", "day and night, in every corridor, on every stair, in the barracks while men slept", with "Paired watchers ... by the bunks". The four overheard lines are there, and "Now, the thing with gravy" is at 819. A rota-number is stitched on the breast instead of a name (785).
- Vol II, 412, for the garrison's size.
- For Redoubt Zero: Book One, 1367 and 3888; Vol II, 418; Series Bible, 229.

**Invented [PROPOSED].**
- Every other overheard line: 40 of them, in English and French.
- Who stands where.
- The porters, the queue, the carried things.
- The new rota-numbers.
- The one who talks to Forty-Four.

**Changed.** Nineteen's line on the wall stair said "From Seven to Nine there's nobody but you." It now says "From Seven to Nine there's nobody with a bell near enough to fetch you back." That keeps the game's rule (no manned battery's bell between Seven and Nine) without the empty wall, and the French is changed to match.

## 4. Two small fixes found on the way

- **`test/own124`.** Its count of entries that borrow a face had not been raised for Phase 147's sergeant and the woman at the dials (272). It is now 276 with this phase's four crowd entries: a trooper, a gunner, a sentry and a watcher.
- **`test/strangers125`.** It found the name "Esk" in a comment in `js/battery147.js`, where a quotation was cut as "d[esk". The comment now reads "desk".

## 5. Tests

`test/people148.test.js`, 28 checks: the people, where they stand and walk, nobody saved, a built map untouched, the same every time, no random number, the door, walking and waiting, talk, the Refusal, night, the switch, the frame cost, and Redoubt Zero.

Suites run green: people148, rift100, refusal114, battery147, tip113, stores113, edge114, redoubt114, roads128, own124, strangers125, story-i18n, text121, mast123, callings126, fold113, paintfolk76, townsfolk, gear114d, creatures and folk20.

## 6. Pictures

- `screenshots/p148/148-before-after.jpg`: before and after of the main street, the square, the wall-walk and the Halls.
- `148-redoubt.jpg`, `148-tally.jpg`, `148-leadcup.jpg`.
- Films of the walking pairs: `148-gifstreet.mp4` and `148-gifwalk.mp4`.

## 7. Still to do, in this order

1. Sol-Luminary: the Umbral Tiers, the White Mile, the Anchorage.
2. Wethercombe, Driftwood Cay, the Low Rings.
3. The long roads.
4. The Deep Woods, the Watch Downs, the Cross Pool, the Malting, the Cloister, the Moot-house.
5. A second look at Port Cantabile, Oakhaven, Whisper-Grove and Stillwater.

Every place gets its lore brief first. The measure also lists rooms with nobody in them: the Scriptorium, the Wick House, the Bell-Tower, the Oakhaven watch-house and others. Each will be checked against its book before anyone is put there, because most are empty on purpose.
