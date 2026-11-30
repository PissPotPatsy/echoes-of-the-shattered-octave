# The optimisation of 29 Nov 2026 (record)

The owner, 29 Nov, 8:23 pm: "when you are done I need you to run a deep game wide optimization. It barely runs on my laptop and my phone", and "use any skills available for this task". Two skills were used: a performance audit (measure a baseline, rank the costs, fix by impact) and a bug-diagnosis loop (build a repeatable measurement first, then change one thing at a time). Nothing here changes how the game looks or plays, with the one exception said plainly in section 3.

## 1. The measurement

`tools/dev/speed.js` (new). It plays the game's own loop in a real browser in fixed scenes, with the processor slowed four times to stand for a phone or an old laptop, and records: frames a second; the time each frame spends in the world's step, the picture and the HUD; and a processor profile that says which file and which function the time went to. It also times the load. One command, the same answer each run to within a few frames a second:

    tools/dev/browser.sh node tools/dev/speed.js http://127.0.0.1:4233 out.json 4 5 classic-low,classic-medium,3d-medium oakhaven,tavern,deepwoods,quarry

The 3D view's numbers from this machine are not to be trusted for the picture itself: it has no graphics card, so the 3D picture is drawn by the processor here and by the graphics chip on a real device. The part of the 3D view that is the game's own code is measured truly.

## 2. What was found, by size

| What | Share of all processor time, before | Why |
| --- | --- | --- |
| **The moving paintings** (`js/paintfolk76.js`) | an eighth to a third, in every preset and both views | A new picture was painted for every person within fog distance, behind the traveller and behind walls too, and for anyone with none yet however many that was. A town needs some 1,700 pictures (every person on their own beat, seen from their own side) against a store of 220 to 420, so two pictures, each among the dearest things the game draws, were repainted every frame for ever. It is an "art" switch, so it is on even in Low. |
| **The slow-frame spiral** (`js/game.js`) | the world's step was a third of a slow frame | The world moves in steps of a sixtieth of a second, and a frame that took a tenth of a second owed six. The slower the frames, the more each carried. |
| **The townsfolk's routines** (`js/townsfolk.js`) | about a twentieth | Every step it walked every entity of every map (thousands) to find the seven people who have routines. |
| **The set count** (`js/gear87.js`) | up to a twentieth in the Deep Woods | Asked many times a frame, it listed every piece of armour in the game each time, to see whether the list had grown. |
| **The collision check** (`js/game.js`) | a twentieth | It built five small lists on every ask. |
| **The mood faces** (`js/portraits.js`) | a sixth of the loading time | Some two hundred pictures were all made at start-up, on the frames the game was starting in. |

## 3. What was changed

Each with a failing check written first, except the collision check, which is the same test in the same order written without the lists and is covered by the movement suites.

1. **A new moving-painting picture is painted only for someone in view** (within two and a half cells, or ahead and within sixty degrees of the middle of the view), never more than two in a frame, and when frames are already slow (under twenty a second) one every third frame. Someone out of view, or waiting their turn, keeps the last picture they had or stands as their painting for a moment. A picture in use is the last to be dropped from the store.
2. **Far off (beyond seven cells, a figure some twenty pixels tall) a standing person keeps to one picture** and a walker or talker to every other one. The breathing of a figure that small cannot be seen; it cost a street six times the pictures.
3. **A slow frame steps the world in thirtieths of a second, not sixtieths.** This is the one change to how the game runs: when a frame has taken longer than a twenty-fourth of a second, the world moves in half as many steps of twice the length. The same seconds pass; a tenth of a second was six steps and is three. Quick frames (above twenty-four a second) step exactly as before.
4. **The routines' tick keeps the list of its seven people.**
5. **The set count compares the pieces worn** and counts the armour again only about once a second.
6. **The collision check builds no lists.**
7. **The mood faces are made when a person is first spoken to.** The first change of face for each person arrives a few milliseconds later, once.

## 4. Before and after

Frames a second in the first seconds after arriving, on the machine slowed four times (a real phone is faster than this; the proportions are what matter).

| Scene | Classic, Low: before | after | Classic, Medium: before | after |
| --- | --- | --- | --- | --- |
| Oakhaven street | 7 | 14 | 8 | 13 |
| The tavern | 24 | 42 | 26 | 30 |
| The Deep Woods | 14 | 24 | 9 | 17 |
| The quarry | 20 | 40 | 14 | 34 |

- Oakhaven once its people's pictures are made (about half a minute in): 20 to 24 frames a second, against 7 before, where it never settled.
- The 3D view, the game's own code for the picture each frame: 116 to 53 ms in Oakhaven, 72 to 29 in the tavern, 102 to 37 in the Deep Woods, 120 to 48 in the quarry.
- The load, to the title: 11.9 s to 9.6 s. Script time 8.3 s to 6.3 s.

## 5. Tests

- `test/paintfolk76.test.js`: five new checks (in view only; a near person with no picture painted at once; far off, two a frame; far-off idle on one picture; the turn on slow frames). 39 of 39.
- `test/slowframes.test.js` (new): quick frames step in sixtieths as before; a slow frame in three thirtieths; the same time passes; a stall is still capped at a tenth of a second. 5 of 5.
- `test/townsfolk.test.js`: a tick reads no map without a roster person, and the routines still turn by tick as by a cut.
- `test/gear87.test.js`: a hundred asks list the armour at most twice; a change of gear is seen at once.
- `test/portraits.test.js`: no mood face before anyone is spoken to; made the moment it is asked for.
- **The full run** (all 231 suites, two runners, 29 Nov late): 217 green in the run; 14 red. `net19` is the machine's (no network between pages here, as on main). Eleven were green when run again alone on a quiet machine (`bestiary20b`, `couriers`, `flume16`, `kit12`, `motion10`, `pixelhands110`, `skin124`, `cinematic24`, `festivals12`, `screens`, `smalllife`: time limits and a browser crash under the load of two runners and my own measuring). `deepsky113`'s cost check read 1.0 ms against a limit of under 1 ms, as it does on main by turns. **One was real: `doors`.** It compares two games frame for frame as a door opens on someone standing behind it. Part three had made a person with no picture yet wait for the frame's allowance like anyone else, so what the first frame showed depended on what had been painted earlier. Mended: someone near (within seven cells) and in view with no picture at all is painted at once, as on main; only far-off people wait their turn. `doors` 10 of 10, and the speed measurement is unchanged by it (Oakhaven 15.2, tavern 37.8, Deep Woods 21.4, quarry 38.6 on Low).

## 6. Not done, and what is next (in order of what it would give)

0. **The whole world is built at the start of a game and kept in memory.** Counted in a running game on 29 Nov: all 104 maps, 8,359 people and things, about 389,000 floor cells, 305 textures and 1,032 sprites, whether the traveller ever goes there or not. Building the maps takes about a second and a half on a desk machine. Memory, measured properly (an earlier figure of 270 MB given to the owner was wrong: the probe had built the world twice): the game's own heap is 16 MB at the title and about 40 MB in play, and with the pictures it comes to 90 to 100 MB all told (sprites about 31 MB, the maps 8.4 MB, textures 4.8 MB, the moving paintings' store 5.5 MB and growing to its cap). Memory is not what slows a phone. Only the map the traveller stands in is stepped and drawn, but within it every person and thing was stepped every step however far off. **Building a map when it is first entered** would shorten the start of a game, not raise the frame rate; about a hundred files add their places inside one chain, so it is a phase of its own. The profile of the build (29 Nov, late) found one file, the roads' spot search, taking a third of it: that is mended in part five. **Stepping far-off people less often** is in part four.
1. **Each newer place paints its own textures and sprites as the game loads** (the White Mile, the Pilgrim road, the Vigil, the Anchorage, the Rift, the Cliffs, the tip: about 2.3 s of the 9.6 s load on the slowed machine). Painting them when the place is first entered would take a quarter off the load. It is a change to seven or more files, each with its own tests.
2. **The game is 235 script files and 16 MB of script**, unpacked. Packing and shrinking them is a change to how the game is built and served (the offline cache and many tests read the files as they are), so it is a ruling for the owner.
3. **The cost of one moving-painting picture** (some 6 ms on a desk machine): far-off figures could be painted at half size directly. It changes how small figures are sampled, so it wants pictures looked at.
4. **The floors of the classic view** are the largest single part of the picture's own cost. They are already tight; halving their detail in Low would show.
5. **The 3D view on a real graphics chip** could not be measured here. If the game is still slow on the owner's phone after this, the next step is the "Performance overlay" (Options, or F10) read off the phone itself: which view it says, which preset, and the frame time.
