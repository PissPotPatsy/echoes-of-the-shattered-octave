# The townsfolk: who they are, how the books have them move, and a plan for their figures

30 December 2026. Lore read and code survey only; nothing in the repo was changed and no browser was run. Repo read: `/home/claude/wt/p228` at `f9012d86`.

**How to read the sources.** `MS` is Book One's full manuscript (`story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md`). `B2a` is Book Two Part One Ch1-3, `B2b` Part One Ch4-7, `B2c` Part Two Ch8-14; `B3a` is Book Three Part One, `B3b` Part Two, `B3c` Part Three; `B4a` is Book Four Part One, `B4b` Part Two. The number after it is the line. [PROPOSED] marks what is invented here.

**How the census was made.** `townsfolk/host.js` loads the game's own 332 scripts in Node, with a real 2D canvas, and `townsfolk/census.js` starts a game, builds every map and reads who is in it. Day 1; noon, 19:00 and 01:00; each place in its own part of the story (Whisper-Grove and the Malting in Part Three, the Deep Woods in Part Four, the rest before the Rite). `tables.py` and `build.py` write the tables. Raw answers: `townsfolk/census.json`. (`host.js` wants the npm package `@napi-rs/canvas`, now in `/tmp/census`.) Every quotation from the books was checked by script against the line it names.

What it does not hold: the Kestrel's two decks (they turn you out unless you are aboard; two or three crew), and rooms whose people come only in a scene. It ran in the classic view, so a sitter is counted by the look they are made from.

## 0. What matters most

1. **Nobody in the game is seen to work.** The work loops exist (Hetty wiping the bar, the tanner at his beam, Nell carding, sweeping, hammering, hanging washing, kneading) and run every frame. They are squashes and leans of the whole picture, and `js/paintfolk76.js:620` sets all four back to nothing whenever the painting moves, which since Phase 218 is always. Checked on 88 people in six places at a step and a half away: 87 had their loop wiped out. The one left is Old Harrow, whose painting is not rigged. So a person today does one of three things: breathes, walks, or talks.
2. **The Malting's queue stands.** Its people have the job `sit` (`js/life60.js:303`), which was only a squash. The book has them "sitting on her benches with bundles between their feet" (MS 4882). 39 people across the game have that job at noon.
3. **900 of the 1,077 people out at noon cannot move their arms.** The rig found none it could safely cut free, so the arms ride with the chest.
4. **Two paintings are 303 of the 1,077:** the man in the apron (174) and the woman with the jug (129). In Oakhaven they are 89 of 115.
5. **687 of the 1,077 are not paintings at all** but figures drawn in code from rectangles: all of Null-Watch and Redoubt Zero (457), nearly all of Sol-Luminary (125), the drovers and farm people (85) and 20 others.
6. **Every one of the 129 women holds the same jug,** and among them are seven of the refugee children, the baker's boy, and Lissa Merrow, who has no hands.

## 1. The census

### 1.1 By region

| Region | Maps with people | Noon | Evening | Night | Placed | Looks at noon | Walked in 10 s at noon | Arms fixed |
|---|---|---|---|---|---|---|---|---|
| Oakhaven, its houses, clearing and quarry | 26 | 115 | 105 | 79 | 152 | 36 | 25 | 58 |
| Whisper-Grove, the Malting, the Cordon | 9 | 125 | 109 | 109 | 128 | 32 | 61 | 83 |
| The Deep Woods camp | 1 | 42 | 42 | 17 | 47 | 25 | 4 | 31 |
| The roads and Greenroot | 8 | 82 | 64 | 23 | 94 | 23 | 37 | 62 |
| Stillwater, the Low Rings, the Flume Road | 5 | 27 | 22 | 18 | 36 | 12 | 3 | 10 |
| Port Cantabile and the Cay | 7 | 63 | 44 | 24 | 74 | 29 | 10 | 37 |
| Wethercombe and the Downs | 8 | 39 | 51 | 27 | 53 | 12 | 1 | 35 |
| Sol-Luminary and the Vigil | 10 | 127 | 130 | 223 | 224 | 26 | 11 | 127 |
| Null-Watch and Redoubt Zero | 9 | 457 | 460 | 321 | 457 | 30 | 110 | 457 |
| **All** | 83 | 1077 | 1027 | 841 | 1265 | 170 | 262 | 900 |

"Placed" counts those indoors or off shift as well. "Arms fixed": the rig keeps the arms in the painted pose. The Whisper-Grove figure includes one cat. The full list by map is Appendix A, by sprite Appendix B.

### 1.2 What the people are made from (noon)

| Made from | People | Looks | Arms | Where |
|---|---|---|---|---|
| Drawn in code, 64 by 160, 22 to 66 colours in nearly all | 687 | 71 | none move | the Watch 457, Sol-Luminary 125, the roads 56, Wethercombe 34, Cantabile's children and carers 14, one more |
| `townsman`, the man in the apron, and recolours of him | 174 | 35 | free, by a rig laid by hand | Oakhaven 56, Whisper-Grove 41, Cantabile 26, the roads 20, Stillwater 17, the Deep Woods 10, Wethercombe 4 |
| `townswoman`, the woman with the jug, and recolours of her | 129 | 31 | fixed round the jug | Whisper-Grove 43, Oakhaven 33, Cantabile 21, the Deep Woods 17, Stillwater 9, the roads 5, Wethercombe 1 |
| `hollow` and recolours | 39 | 5 | fixed | Whisper-Grove 33, Oakhaven's houses and quarry 6 |
| A painting of their own | 48 | 28 | fixed, but for Kaelen | the named people; the tanner's also serves five others |

Looks shared most: `p100_tr_c` 45, `p100_tr_b` 38, `p148_t6` 38, `p100_tr_d` 36, `p148_t2` 36, `townsman` itself 35, `p100_tr_a` 34, `p148_t5` 32, `p148_t3` 32, `p148_t1` 31, `hollow` 30, `p150_drover` 27, `townswoman` itself 25. 59 looks belong to one person each.

### 1.3 People who are props

These are `deco`, not `npc`: they never walk, turn or talk, and the moving paintings pass most of them by (`js/paintfolk76.js:596` wants an `npc`). Placed, whether or not their scene is on:

| Where | Who | Count |
|---|---|---|
| Oakhaven's side | the men at the pumps (`hollow`): quarry 6, Root-vault 11; the burl-sick on their steps 3; Conservatory students 4; Rooke, Lyra and two Grafters on their round 4; Legionnaires 3; the clerk at the headframe 1 | 32 |
| The Flume Road, the Sunk Lanes | raft-hands 2, the punt-woman 1 | 3 |
| Whisper-Grove | salvage hands 3, the Cordon's troopers 4, the Aegis in its alcove 1 | 8 |
| Sol-Luminary | the Unison 40; the bleached 8 pictures (9 people); clerics' parties 11; Flambeaux of the line 7; polemen 2; Sant kneeling, a polisher | 70 pictures |
| The Watch | Lead Brothers 13, the Stray 1, sleepers in bunks 68 (five of them in Sol-Luminary's berth), troopers in the taverns 3 | 85 |
| The Organum (its own story) | clerks, choristers, officers, proctors: 48 in the city, 57 in the Chapel, 7 in Receiving, 6 on the road, at one moment | 118 |

The 49 hammocks of the Tiers (`js/people148.js:352`) are pictures of sleepers rolled in blankets. Leave them still.

### 1.4 What moves them today

| What | File and line | At noon | What you see |
|---|---|---|---|
| Pairs and beats on a drawn path, there and back | `js/people148.js:1040` `placeWalker` | 164 | a steady walk; they stop while you are in the way |
| Standing pairs and groups | `js/people148.js` (kit from 427) | 460 | breathing. Their talk is words over their heads; their mouths and hands do not move |
| Placed and still | the map builders; `js/game.js` | 263 | breathing; a head turned to you now and then used to be a lean, and is wiped out |
| Coming in, fetching a drink, sitting, leaving | `js/lived160.js:1025` make, `1033` sit, `1042` pose, `1085` walk | 63 sitting | a seated picture; about a sixth of the time it nods by a pixel (`836`, `1140`) |
| A day by the hour, with a job at each stop | `js/life60.js:233` person, `226` walk, `292` the 14 jobs | 105 | a walk between stops; the jobs are wiped out |
| Wandering | `js/game.js:2463` | 16 | drifting at 0.6 of a cell a second |
| Oakhaven's six by the clock | `js/townsfolk.js:43` roster, `177` loops, `202` gestures | 6 | in or out; the loops are wiped out |
| Journeys between places | `js/life155.js:64` | by day and turn | a walk along the road |
| Keepers' and troopers' shifts | `js/shifts176.js` | by the hour | who stands there |
| Hoods in the rain, huddling at a fire | `js/folk14.js:484`, `565` | by weather | a hood; a walk to the brazier |

`js/smalllife.js` moves crows, rats and the cat, not people. `js/men221.js`, `js/figs225a.js` and the rest of the move sheets serve foes only: `js/moves203.js:206` takes `kind === 'enemy'`.

**A breath, a walk, a talk today** (`js/pixelfolk75.js:29`, chosen at `547`): idle 6 pictures at two a second; walk 8 pictures a stride, from recorded people since Phase 206 (`js/walk206.js`); talk 6 pictures at seven a second, and only for the one person you are speaking with (`:564`). A sit is a still. A task is nothing.

**The rig** (`js/paintfolk76.js`): four laid by hand (`36`), every recolour with the same outline borrows its base's (`484`), the rest measured (`405`). At noon: 942 of those placed are rigged as a robe in one piece, 173 borrow the apron man's, 44 as a coat, 44 by hand, 22 in trousers, and 40 not at all (the children of the Cay, the Tiers and Wethercombe; Harrow; Orla; the cat; three small odd pictures). The numbers in this line are of the 1,265 placed.

## 2. What the books say

### 2.1 What everyone in Oakhaven does with their body

Sound rules everything. These belong to the whole town and should be shared by all its figures.

| The gesture | The words | Where |
|---|---|---|
| Measuring a voice | "to lift his hand, palm flat, the way everyone in Oakhaven measured sound now (*a hand's width of voice, no more*)" | MS 258 |
| The ward-sign | "two fingers to the lips and then to the ear. *Mouth shut, ears open.*" | MS 442 |
| The same, at the well | "Two girls at the well made the ward-sign, fingers to lips and fingers to ear, and then, because he was walking beside a Synod soldier, made it again, faster." | MS 652 |
| Looking sideways | "Oakhaven watched him go by the way it always watched him: sideways." | MS 652 |
| Stepping round | "That was how you lived in Oakhaven now. You stepped around things." | MS 306 |
| The knock | "the soft Oakhaven knock, two knuckles, one tap" | MS 1093 |
| A touch for luck | "Three people touched her sleeve as she crossed it — lightly, quickly, the way sailors touch a figurehead for luck" | MS 1396 |
| Weeping | "wept without making any noise at all, which was a thing Oakhaven women had learned to do" | MS 278 |
| Drinking | "quietly, steadily, heads close together" | MS 1382 |
| A shock | "Every head in the Boar & Dulcimer came up and every mouth closed and every hand went flat on the felt" | MS 1500 |
| A new face at the door | "the whole room turned its head without turning its head, the way a flock turns" | MS 1390 |
| Fear, in a crowd | "along the inner bank of the Hedge with their hands over their mouths" | MS 2261 |
| Going home past the fire | "quickly, heads down, not looking at the fire" | MS 2329 |
| Honour | "they did not cheer, because you do not cheer in Oakhaven" | MS 2926 |

**Hand-cant is not Oakhaven's.** It is the Rust Coast's: Mags "spoke Rust Coast hand-cant faster than Vane could follow when she was angry" (MS 1327), and Vane answers in it (MS 2574). The word is nowhere in Books Two to Four, where Mags simply signs. The Series Bible gives it to the Quiet Faith as well (l.264). A townsman of Oakhaven who cannot speak nods, points and writes on a slate, as Lyra does: "opened her mouth and shook her head, and pointed at her throat, and wrote on a slate" (MS 1087). So: hand-cant for Mags and the Faith; the ward-sign and the flat palm for the town.

**The dead and the mourning.**
- "The Cantor sang the burials. The Cantor took the boots." (MS 1949). Vol I has funerals "held in silence" (l.205). The books win: they are sung.
- For one the hounds took: "There would be the boots, and the song, and a stone in the churchyard with a name on it and nothing underneath." (MS 1951)
- "you buried the dead with their jaws bound shut and a flat river-stone laid on the tongue" (B4a 1681), and a second stone on the marker: "*Stone on the tongue, stone on the stone.*" (same line).
- A stool left at a crossing is taken up: "picked up Tam's stool, and set it straight at the crossing, and sat down on it. She pulled her shawl around her. She began to hum." (MS 2205)
- The greeting *Does it ring?* and its answer *True enough* are Vol II's (l.62), and Book Four has the answer: "Nobody's said *true enough* since the leaves came down." (B4a 1825). In Harvestmonth it is still said.

### 2.2 The named ones

| Who | How the books have them | Where | The picture today, and the gap |
|---|---|---|---|
| **Old Harrow**, gate-warden | "stood beside it with his keys in his fist and the look of a man who had been asked to stand next to a lit furnace"; "would come no nearer"; "let him through without a word and did not look at his sleeve" | MS 628, 630, 1883 | cloak, lantern and staff. No keys. Not rigged (`js/paintfolk76.js:466`): a still that sways |
| **Hetty Bram** | "communicated almost entirely with her eyebrows"; "drew him a leather mug ... and put it on the bar and took his coin"; "standing in the doorway of the Boar & Dulcimer with her arms folded"; wiped the board "slowly, line by line"; "Her hand did not shake at all." | MS 1380, 2932, 1624, 1631 | a tankard in one hand, the other on her hip. Fits. Sixty, broad and grey, with "a stumping, heavy run" (B3b 1649) |
| **Old Tam** | "on the bench outside the cooperage in the midday sun, weaving a basket with his long knobbed fingers"; "He pulled a withy tight."; at night "on his stool", "humming ... through his nose", "with his blanket over his knees and his eyes shut"; he smiles "with half his mouth" | MS 1987, 1995, 2053, 2055, 1999 | standing on a stick at every hour. He should sit: basket by day, stool and blanket by night |
| **Nell Carder** | "a small woman with a big jaw and eyes like bruises"; "with a lamp in one hand and the other hand over her mouth"; "nodded, and nodded, and could not stop nodding"; "folded over it" | MS 332, 2031, 935, 1001 | arms folded tight. Near enough. No book gives her wool-carding; the game does |
| **Pim** | "sitting on the hearth-rug ... with his hands resting palm-up on his knees the way Lyra had taught him. So they wouldn't touch anything."; "his hands held out stiff in front of him even in sleep"; the whistle "mostly air and spit" | MS 340, 915, 2019 | hands clasped at his mouth, and sorting fleece at the mill. His hands should touch nothing |
| **Orla Hale** | "pinning her where she sat"; "She could not lift her hands. So she leaned her head sideways instead"; "smiled with half her mouth"; "lifted her eyebrows" | MS 1011, 1045, 1015 | seated and rooted, not rigged. Only her head and her breath may ever move |
| **Aldric Vance** | "a man who filled doorways and argued with weather", now "soft and grey at the edges"; "stood on the Greenhall steps with his hands clasped behind his back" | MS 688, 2321 | hands clasped in front, standing. By day the book has him in his chair (MS 686) |
| **Bettany** | "crouched at Ruth's head with the bite-strap"; "swaddled her with the swift disrespect of long practice"; "gone home and put her head in her apron"; "her knees cracking"; her "hip hurts in the wet" | MS 254, 278, 2850, 3952, 6441 | herbs in one hand, a pot in the other. Good; she is eighty (MS 3828) and should walk like it |
| **Rooke** | "bent over them with his brass lens, one finger at a time"; "went to the door, and drew a green circle on the outside of it"; "peeling off his gloves"; "his knees cracking" | MS 989, 1057, 981, 999 | a saw in his hand |
| **Hob Wendle** | "a field-hand of forty, big-shouldered and sheepish", who had walked on his roots "and left little white threads in the dust of every lane"; "who can't run on those feet" | MS 971, 2453 | the plain apron man, walking as anyone does |
| **Lissa Merrow** | "Her forearms ended in neat white bandages a hand's width below the elbow, and she was holding a tin cup of water between them, pressed carefully from both sides, and drinking from it, slowly, without spilling a drop." | MS 1079 | **the grown woman with the jug, at two thirds size** (`js/hollow30.js:141`). She is eleven and has no hands |
| **Mags** | "splicing line", signing "without looking up from the splice" | MS 1325, 1329 | coat, coil of rope, arm in a sling (she breaks the collarbone only later: MS 4898) |
| **The baker's wife** | "floured to the elbow, stopped in her doorway with a tray of loaves on her hip and stared until her husband pulled her inside"; "punched the dough down every hour through the night and wept with exhaustion into the flour" | MS 652, 308 | the jug; her husband is the plain apron man |
| **Ada Pellow** | fifty-one; "had put a bowl of new milk on Lyra's step every week of the two years since, and never once said why" | MS 3544 | the jug. For once it fits |
| **Tobin's stoop** (for any old orchardman) | "the long-backed forward stoop ... from forty years of bending over reed-rows ... weight on one leg, head a little to one side" | MS 2101 | nobody has it |

**Orrin.** The books' Orrin is Orrin *Hale*, once a tally-clerk at the Hall of Carriage, on the Shelf under the Rift (B3a 1339). He is without fear and "always thought about things properly before he answered them" (B3c 95). He is not the sexton. Book One's sexton has no name; Orrin Pale is the game's.

**Not in any book:** Jabez Barker the tanner, Tull, Vettle, the Fletches, Mother Hurst, Jem Cotter, Marrit Pell, Dessa Quill, Bethan Marl. Alder Mossbrook and Tomas are Vol II's (l.42 onward); Tomas has "three fingers missing" and keeps the fourth "in a glove", which his picture does not show.

### 2.3 The trades and the children

| Trade | The words | Where |
|---|---|---|
| Lamplighters | "walking the lanes with their poles and their tapers, lighting the hush-lamps one by one" | MS 412 |
| Night-hummers | "went out with their stools and their shawls, old men and old women mostly, to sit at every crossing through the dark and hum under their breath"; at the change, "the soft shuffle of stools" | MS 412, 506 |
| The sexton | "salting every new grave by the barrow-load, and binding the jaws of the dead with linen, and setting a flat stone on each tongue" | MS 308 |
| Carters, quarrymen | "a carter's jerkin and hands scarred by rope"; a third of the Boar of an afternoon | MS 1496, 1382 |
| Dye-works women | a table of them in the Boar; they "took the old ones by the elbows"; "the grey apron of a dye-works" | MS 1382, 3444, 4882 |
| The tannery | "the men from the tannery" and "the three Tanner cousins" come out to hum. No line has a tanner at his work | MS 2932 |
| The men at the pumps | "working the long iron handles in pairs, up and down, with a rhythm so perfect it looked like clockwork" | MS 1777 |
| Grafters | "could take a leg off at the hip without making a sound louder than a kettle"; their breath "a soft continuous hiss" | MS 945 |
| Cooper, chandler, hedger, reeve | **Oakhaven has none in the books.** There is Cooper's Row and an old cooperage with Tam's bench outside. The only chandlers are the Organum's, Cantabile's and the Tiers'. *Hedger* and *reeve* are in no book; the whole town planted and packed the Hedge (MS 420) | |

**Children.** "Oakhaven children learned to murmur before they learned to read." (MS 346). They laugh "silently, the way Oakhaven children laughed" (MS 2019). They go for water, "before the Hour, like always" (MS 2033). They wear cut-down clothes: "in his dead father's shirt cut down to fit" (MS 340). On the Kestrel, "a nest of canvas" (MS 3830). Nobody runs and shouts; the one man who shouted left his boots (MS 336). `life60`'s `play` sends them racing at 1.8 times a walk, which is allowed if they make no noise.

### 2.4 Beyond Oakhaven

- **The refugees** at the Malting: "Reach clothes. Homespun and sacking and good boots caked to the ankle in dried green", sitting, bundles between their feet; the queue "shuffled up two feet, patiently" (MS 4882, 4892).
- **Whisper-Grove:** "Hollows always do something: they walk their loop, or wash their plate, or set their table." (MS 4157). A woman walks from pillar to basin and back; a man lifts his hand "to make a point in an argument that had finished three years ago" and another waits, "politely" (MS 4093); a lamplighter touches "the taper to the wick and waiting, and moving on" (MS 4239); an apron woman's hands put "a coat over her arm" (MS 5034). A Hollow never varies. The living never repeat exactly. That difference is the whole of the horror, and it costs nothing.
- **Null-Watch:** "in pairs, on the walls, in long coats with lead plates sewn into them that made them walk like people wading. Every one of them talking to the one beside them, on and on" (B3a 783). The Lead Brothers stand "quite still ... like posts along a field" (B3a 787).
- **The Umbral Tiers:** "always in shade, always exactly, as if the deck were a floor of black and white tiles" (B4b 152), black veil and black gloves (B2c 643), rung by rung on ladders. A mother with a baby "moved her arm a little, so that its sleeping head was in her shadow" (B4b 212).
- **Cantabile:** "dockhands, net-women", "the boy with the barrow" (B2a 45, 79). It is a loud town; its people may point, haul and call.

## 3. The plan

### 3.1 First, the door the work comes in by

Squashing the picture is finished as a way to show work. Give `PIXELFOLK.choose` (`js/pixelfolk75.js:547`) more than idle, walk and talk: it already knows what every job is (`e._stop.job`), who is seated (`e._l160p`), and who is one of a pair (`e._p148`). A pose laid on the apron man's skeleton is at once every recolour's, because all 35 borrow his rig. The move sheets (`js/moves221.js`) stay the better tool for what is held in the hand, and would need `figOf` (`js/moves203.js:206`) to admit people.

### 3.2 The sheets, by how many people each one serves

| Order | Sheet | People at noon | Running share of all 1,077 | Of the 493 who are neither Watch nor Tiers | What it needs |
|---|---|---|---|---|---|
| 1 | **The apron man** | 174 | 16% | 35% | poses only; his arms are free now |
| 2 | **The jug woman** | 129 | 28% | 61% | the jug lifted out of her arms and two forearms painted; the jug kept as a thing she may carry |
| 3 | **The Hollows** | 39 | 32% | 69% | 22 household gestures exist already (`js/figs225a.js:94`), made from this very painting for the Longest Night. Let the plaza's people use them. Another 51 Hollows there wear the looks of sheets 1 and 2, and take the same loops, unvarying |
| 4 | **Farm and drove** | 85 | 40% | 87% | drawn in code (question 1) |
| 5 | **The Watch's pair** | 457 | 82% | | one coat, one wading walk, one talk that never stops. Largest number, least variety |
| 6 | **The Tiers' veil** | 125 | 94% | | one gown: the exact step, the ladder, the hand kept in shade |
| | **The named, one by one** | 48 | 98% | | Harrow, Hetty, Tam, Nell, Pim, Bettany, Aldric, Rooke, Lissa first; two or three moves each |

Order 1, 2, named Oakhaven, 3, 4 follows the story. Sheets 1 and 2 alone give 89 of Oakhaven's 115 something to do.

**Tasks for sheets 1 and 2.** The first five are the books'; the rest are the jobs the game already hands out.

| Task | Who | From |
|---|---|---|
| the flat palm, lowered: *quieter* | everyone, now and then while talking | MS 258 |
| the ward-sign | everyone, at glass, a Legionnaire, a loud noise | MS 442, 652 |
| both hands over the mouth | everyone, when something screams or a bell is heard | MS 2261, 2850 |
| shawl pulled close; humming on a stool | women; the old | MS 296, 2205 |
| a mug lifted, heads close; all hands flat on the table at a shock | the Boar | MS 1382, 1500 |
| sweep, rake, hammer, reach, pick, scrub, knead, hang, carry, sell | whoever has the job | `js/life60.js:292` |
| punch the dough down; a tray on the hip | the baker's two | MS 308, 652 |
| scrape a hide over the beam | the tannery's | [PROPOSED] |
| a pole and taper raised to a lamp, and held | the lamplighters | MS 412 |
| write; count on the fingers | clerks | [PROPOSED] |

Ten to twelve poses each make a loop. Several share a middle: sweep and rake; reach, pick, hang and the lamplighter; scrub, knead and punch. So about six bodies of movement cover sixteen tasks.

### 3.3 Differences that cost no new picture

- **Where in the loop they start, how fast, how long they rest.** From the fixed hash of who they are (`DRESS182.identity`), never `Math.random`. Pace within about an eighth either way; rests of 1 to 5 seconds.
- **The hand they use.** The drawing already turns a picture about (`flip`, `js/engine.js:1081`, `js/r3d21.js:1731`), and `js/paintfolk76.js` always answers `flip: false`. One in eight left-handed [PROPOSED]. The side seen must be turned about too. Not for the named.
- **A stoop or a lean.** `animSkew`, set after line 620, by the same hash: old orchardmen forward (MS 2101), carters back.
- **Height,** already 0.92 to 1.08 (`js/maps.js`, `varyNpcHeight`).
- **Which task, and when.** By trade and hour, so two neighbours are never at the same one. That, more than any second drawing, is "doing something different such as in life".
- **What costs a picture:** another look, another task, another side. Two people in the same clothes at the same task from the same side share theirs.

### 3.4 What the phone can bear

Measured, from the records:

| | Number | Record |
|---|---|---|
| A moving-painting picture, painted once | about 6 ms on a desk machine, "some 25 ms on the phone" | Optimisation of 29 Nov 2026, part two, l.86 |
| The same after 1 December | 3.94 ms on a desk machine (was 5.45) | Optimisation of 1 Dec 2026, l.28 |
| A person's model, once a look | 11.5 ms on a desk machine | same, l.29 |
| A picture from the move sheets | Legionnaire 5.5 ms, Proctor 9.3, the Office's men 16 to 22 | Phase 214, l.127; Phase 221, l.83 |
| New pictures allowed | two a frame; one every third frame under twenty frames a second | `js/paintfolk76.js:592` |
| Kept | 420 pictures (220 on a phone of 4 GB or less); the move sheets 32 MB (16) | `js/paintfolk76.js:555`, `js/moves203.js:212` |
| The owner's phone | 8 GB, so the larger of each | Optimisation of 29 Nov 2026, part two, l.3 |
| A town that let everyone be on their own beat, from every side | 1,700 pictures against that store: an eighth to a third of the time, and 7 frames a second in Oakhaven | Optimisation of 29 Nov 2026, l.17, l.47 |
| Eight Hollows, each at its own gesture | 153 pictures in forty seconds, after sharing and folding (415 before) | Phase 225, l.198 |
| The Watch's crowd, once painted | about 1 ms a frame | Phase 148, l.65 |

**None of it was timed on his phone.** The 25 ms is an estimate from the speed of the machine.

Worked out from those (mine, not measured): after 1 December a picture is about 16 ms on the phone. A painted figure standing in the store costs next to nothing; the cost is new pictures. A twelve-picture loop is 0.2 s of painting for each look, task and side.

The most people within seven cells, the distance inside which a figure is drawn in full, at noon: the Deep Woods camp 25 (16 looks), the queue-yard 23 (12), the Wall 17 (11), the Halls 16, the Greenhall 14, the Boar 12, the Mole 12, Oakhaven's lanes 7 (5 looks).
- **Oakhaven's lanes:** 7 people, 84 pictures from one side. Fits easily; painted in under 1.5 s of work, spread out.
- **The camp:** 25 people, up to 300 pictures from one side. Walk round it and the store of 420 turns over: the November fault again.

So [PROPOSED]:
1. **At most eight people at a task at once near you,** nearest first; the rest breathe. Past seven cells, one picture, as now.
2. **Loops of 8 to 12 pictures, with a rest on one of them** (`same`, `js/moves203.js`), so a person is still half the time. It looks more like life, too.
3. **Three sides for a task, not eight:** someone at a bench or a counter faces it. Only walkers need all eight.
4. **Share a task among those of one look** in a crowd, half a loop apart.
5. **Build for the counts above and test the camp first,** as the worst case, then ask the owner for the overlay's two lines from his phone.

### 3.5 Put right on the way

- Lissa Merrow's hands (section 2.2).
- The refugee children and the baker's boy, who are a grown woman with a jug, made small.
- Pim sorting fleece with hands that must touch nothing.
- The Malting's queue, given `js/lived160.js`'s benches or a sitting picture.
- Harrow's keys.
- Old Tam seated.

## 4. For the owner

1. **The 687 drawn from rectangles** (the Watch, the Tiers, the drovers). Paint one trooper, one Tiers woman and one drover and move those, or move the blocks as they are? Advice: paint first; movement will make the blocks look worse beside the paintings.
2. **The jug.** May it be painted out of the townswoman's arms, so that 129 women get their hands? He is shown her first. Advice: yes. No other single change gives so many people something to do.
3. **Lissa, and the children.** Lissa needs her own picture: eleven, bandaged below the elbow, the tin cup held between. And one boy and one girl for the rest. Three paintings. May they be made, and is Lissa as the book has her?
4. **Where first?** Oakhaven and the Reach, in the story's order, or Null-Watch, where one sheet would move 457 people? Advice: Oakhaven.
5. **What the town does to the traveller.** It looks sideways at Kaelen and makes the ward-sign (MS 652). Should it do so to the player when he is glassed, loud, or beside a Legionnaire, or never? Advice: then, and at no other time.

---

## Appendix A. Every map

`reach`: before the Rite. `part3`, `part4`: that part of the story. The sprites are the noon crowd's, seated or not.

| Map | State | Noon | Evening | Night | Sprites at noon (count) |
|---|---|---|---|---|---|
| `tavern` | reach | 16 | 27 | 12 | d182_oak_jerkin 4, townsman 4, d182_oak_carter 3, townswoman 2, hetty 1, vane 1, p16f_cutter 1 |
| `lyra_house` | reach | 1 | 1 | 1 | lyra 1 |
| `greenhall` | reach | 14 | 5 | 5 | townsman 5, d182_oak_carter 2, d182_oak_shawl1 2, aldric 1, vosk 1, townswoman 1, d182_oak_old 1, d182_oak_jerkin 1 |
| `surgery` | reach | 2 | 1 | 1 | rooke 1, d182_oak_jerkin 1 |
| `mill` | reach | 3 | 3 | 3 | nell 1, pim 1, d182_oak_carter 1 |
| `chapel` | reach | 2 | 2 | 1 | townswoman 1, sexton 1 |
| `tannery` | reach | 5 | 2 | 2 | townsman 3, townswoman 1, d182_oak_carter 1 |
| `orla_house` | reach | 1 | 1 | 1 | orla 1 |
| `underhedge` | reach | 1 | 1 | 1 | hollow 1 |
| `oakhaven` | reach | 38 | 27 | 22 | townswoman 6, d182_oak_carter 5, townsman 4, d182_oak_jerkin 3, d182_oak_shawl1 3, d182_oak_shawl2 3, d182_oak_old 3, p60_wom_a 2, p60_wom_b 2, harrow 1, bettany 1, tam 1, hob 1, d182_oak_kid1 1, p60_man_b 1, p60_wom_c 1 |
| `clearing` | reach | 6 | 6 | 6 | townsman 2, kaelen 1, sable 1, proctor 1, d182_reach_smock1 1 |
| `quarry` | reach | 8 | 7 | 7 | hollow 4, tobiah 1, d182_oak_old 1, p60_man_b 1, townsman 1 |
| `rootvault` | reach | 1 | 1 | 1 | hollow 1 |
| `whispergrove` | part3 | 45 | 45 | 45 | hollow 8, d182_wg_coat2 5, d182_wg_apron1 5, d182_wg_coat3 4, d182_wg_apron2 4, d182_wg_coat1 3, d182_wg_coat4 3, d182_wg_coat5 2, p62_hollow_a 2, vane 1, lyra 1, kaelen 1, sable 1, halder 1, cat 1, townsman 1, p62_hollow_c 1, p62_hollow_b 1 |
| `malting` | part3 | 12 | 3 | 3 | p61_clerk 8, hollow 2, quist 1, townsman 1 |
| `deepwoods` | part4 | 42 | 42 | 17 | mourner 4, d182_oak_kid1 4, townswoman 4, d182_oak_shawl1 4, d182_oak_kid3 3, townsman 3, d182_oak_carter 2, vane 1, tobiah 1, mags 1, lyra 1, kaelen 1, sexton 1, wren 1, d182_oak_kid2 1, pim 1, hetty 1, nell 1, bettany 1, d182_oak_dyer 1, p16k_pennick 1, p60_wom_b 1, p60_man_b 1, d182_oak_old 1, p60_man_c 1 |
| `greenroot` | reach | 1 | 2 | 3 | p130_ketty 1 |
| `flume_road` | reach | 1 | 1 | 1 | townswoman 1 |
| `flume_landing` | reach | 15 | 13 | 14 | p16f_dockman 4, d182_still_lighter 4, p16f_dockwoman 2, p16f_keeper 1, p16f_cutter 1, p16f_rafter 1, d182_still_tar 1, d182_still_wife 1 |
| `flume_lowrings` | reach | 4 | 2 | 2 | p16f_dockman 1, p16f_dockwoman 1, d182_still_salv 1, d182_still_wife 1 |
| `p16h_depot3` | reach | 1 | 1 | 1 | townswoman 1 |
| `cantabile_harbour` | reach | 41 | 15 | 14 | d182_cant_sail 5, p17c_hand 4, d182_cant_net2 4, d182_cant_captain 4, d182_cant_boat 4, d182_cant_stripe2 3, d182_cant_sash 3, p17c_child 2, d182_cant_net1 2, mags 1, p17c_oona 1, p17c_bessa 1, p17c_quain 1, p17c_teel 1, p17c_dunmore 1, p17c_hesper 1, p17c_wife 1, d182_cant_fish 1, d182_cant_stripe1 1 |
| `cantabile_office` | reach | 3 | 1 | 1 | p17c_teague 1, d182_cant_sash 1, d182_cant_stripe2 1 |
| `cantabile_chandler` | reach | 1 | 2 | 1 | p17c_sloe 1 |
| `cantabile_widow` | reach | 1 | 1 | 1 | p17c_tace 1 |
| `cantabile_cay` | reach | 13 | 13 | 3 | p150_cay1 2, p150_cay2 2, p150_cay3 2, p150_cay4 2, p17c_quain 1, p17c_child 1, p17c_hesper 1, p150_cay5 1, p150_carer1 1 |
| `ln17_orchard` | reach | 3 | 3 | 3 | ln17_marl 1, ln17_tansy 1, ln17_jory 1 |
| `ln17_gallery` | reach | 3 | 3 | 3 | ln17_marl 1, ln17_tansy 1, ln17_jory 1 |
| `p20_downs` | reach | 1 | 1 | 1 | townsman 1 |
| `p22_combe` | reach | 23 | 24 | 5 | p150_farmwife 5, p150_picker 4, p150_farmgirl 3, p150_farmer 3, p150_drover 3, p150_farmkid 2, p22_tamar 1, p22_kit 1, p150_farmkid2 1 |
| `p22_bellwether` | reach | 12 | 11 | 5 | p150_farmer 4, p150_picker 3, p150_drover 3, p22_gideon 1, p22_absalom 1 |
| `lib_conservatory` | reach | 2 | 1 | 1 | townswoman 1, townsman 1 |
| `lib_bonded` | reach | 3 | 1 | 1 | townswoman 1, townsman 1, d182_oak_shawl2 1 |
| `lib_moot` | reach | 3 | 3 | 3 | hollow 2, ln17_hollow 1 |
| `p29_bakery` | reach | 2 | 1 | 1 | townswoman 1, townsman 1 |
| `p29_chandler` | reach | 1 | 1 | 1 | townsman 1 |
| `p29_farmhouse` | reach | 1 | 5 | 1 | townswoman 1 |
| `p29_barn` | reach | 1 | 1 | 1 | townsman 1 |
| `p30_hollow` | reach | 2 | 2 | 2 | townswoman 1, townsman 1 |
| `p31_gallery` | reach | 1 | 1 | 1 | hollow 1 |
| `p31_bellyard` | reach | 11 | 4 | 4 | d182_wg_coat5 2, p62_hollow_c 2, d182_wg_coat2 1, hollow 1, p31_seated 1, d182_wg_coat1 1, d182_wg_coat4 1, p62_hollow_a 1, p62_hollow_b 1 |
| `p46_house` | reach | 1 | 1 | 1 | townswoman 1 |
| `p47_stones` | reach | 0 | 0 | 1 |  |
| `p49_meadow` | reach | 0 | 1 | 0 |  |
| `p61_yard` | part3 | 23 | 23 | 23 | d182_oak_shawl2 5, p60_man_a 3, p60_man_b 2, townsman 2, townswoman 2, d182_oak_jerkin 2, p61_clerk 2, d182_oak_shawl1 1, d182_oak_dyer 1, d182_oak_carter 1, d182_oak_old 1, hollow 1 |
| `p79_greenroad` | reach | 16 | 9 | 3 | p150_picker 5, p150_drover 5, p150_farmer 3, d182_reach_wife1 1, d182_reach_sheep 1, p150_farmwife 1 |
| `p79_road_w` | reach | 14 | 11 | 3 | p150_drover 5, p150_farmer 4, p150_farmgirl 2, townsman 1, p150_picker 1, p150_farmwife 1 |
| `p79_road_e` | reach | 10 | 12 | 4 | p150_drover 4, p150_farmer 3, p150_farmwife 2, p150_picker 1 |
| `p83_stride` | reach | 11 | 6 | 2 | p16f_dockman 2, d182_still_lighter 1, p16f_cutter 1, d182_still_salv 1, d182_still_wife 1, d182_still_eel 1, p60_man_c 1, p60_man_a 1, townsman 1, d182_oak_old 1 |
| `p83_poundstair` | reach | 9 | 7 | 2 | p16f_cutter 2, d182_still_salv 2, p16f_keeper 1, d182_still_lighter 1, p16f_dockman 1, d182_still_tar 1, d182_oak_jerkin 1 |
| `p83_wethers` | reach | 13 | 11 | 2 | p150_drover 4, p150_picker 2, p150_farmer 2, p150_farmgirl 2, d182_reach_wife2 1, d182_reach_smock1 1, d182_reach_wife1 1 |
| `p83_hollows` | reach | 8 | 6 | 4 | p150_drover 3, p150_farmer 3, p150_farmgirl 1, p150_farmwife 1 |
| `p85_crosspool` | reach | 4 | 5 | 0 | d182_still_salv 2, p16f_dockman 1, p16f_cutter 1 |
| `p92_tiers` | reach | 96 | 96 | 187 | p92_folk_d 15, p92_folk_b 10, p92_folk_c 10, p149_u3 10, p92_folk_a 8, p149_u1 8, p149_u6 7, p149_u5 7, p149_u2 7, p149_u4 6, p149_slit1 4, p92_veiled 1, p92_brenna 1, p149_bolt 1, p149_jar 1 |
| `p94_anchorage` | reach | 11 | 11 | 11 | p149_crew1 4, p149_crew2 3, p149_crew3 3, p94_bardo 1 |
| `p95_house` | reach | 3 | 3 | 3 | p95_flambeau 2, p95_perpetua 1 |
| `p96_vigil` | reach | 11 | 11 | 11 | p96v_cleric_f 6, p96v_cleric_m 5 |
| `p96_cell` | reach | 1 | 1 | 1 | p96v_coriel 1 |
| `p96_school` | reach | 0 | 2 | 0 |  |
| `p97_mile` | reach | 0 | 0 | 5 |  |
| `p100_halls` | reach | 48 | 48 | 48 | p100_watcher 5, p100_tr_d 5, p100_tr_a 4, p100_tr_c 4, p100_tr_b 4, p148_t6 3, p148_t1 3, p148_t2 3, p148_t3 3, p148_t5 2, p148_t7 2, p148_t8 2, p148_t4 2, p100_issue 1, p100_roster 1, p100_corp 1, p100_51 1, p100_207 1, p148_pail 1 |
| `p100_wall` | reach | 287 | 287 | 154 | p100_tr_c 28, p148_t6 26, p148_t2 23, p148_t3 23, p100_tr_b 22, p100_tr_d 21, p148_t5 21, p100_tr_a 20, p148_t8 19, p148_t1 18, p148_t7 18, p148_t4 16, p148_slate 7, p148_rammer 4, p148_crate 4, p148_pail 4, p148_loaf 4, p100_mastcrew 3, p100_ward 1, p100_94 1, p100_211 1, p100_88 1, p100_19 1, p100_qm 1 |
| `p114_redoubt` | reach | 59 | 60 | 60 | p100_tr_c 7, p148_t2 6, p148_t7 6, p100_tr_a 5, p100_tr_b 5, p148_t1 5, p148_t6 5, p148_t4 5, p100_tr_d 4, p148_t3 4, p148_t8 4, p148_t5 3 |
| `p114_taverns` | reach | 21 | 23 | 17 | p148_t1 4, p100_tr_d 3, p100_tr_c 3, p148_t2 3, p148_t5 3, p100_tr_b 2, p100_tr_a 1, p148_t6 1, p148_t3 1 |
| `p114_guard` | reach | 4 | 4 | 4 | p100_tr_b 2, p100_tr_c 1, p148_t7 1 |
| `p146_under` | reach | 4 | 4 | 4 | hollow 2, d182_wg_coat3 1, d182_wg_coat2 1 |
| `p146_willows` | reach | 24 | 24 | 24 | hollow 7, d182_wg_apron2 4, d182_wg_apron1 4, d182_wg_coat3 3, d182_wg_coat2 3, d182_wg_coat1 2, d182_wg_coat5 1 |
| `p146_cordon` | reach | 2 | 2 | 2 | p146c_reyes 1, d182_wg_apron2 1 |
| `p147_battery` | reach | 12 | 12 | 12 | p100_tr_a 4, p100_tr_b 3, p100_tr_d 3, p100_tr_c 2 |
| `p149_home_a` | reach | 3 | 4 | 2 | p149_child 2, p149_u2 1 |
| `p149_hold_a` | reach | 1 | 1 | 1 | p149_child2 1 |
| `p150_farmcellar` | reach | 1 | 1 | 1 | p150_farmkid 1 |
| `p150_orphans` | reach | 3 | 11 | 4 | p150_cay2 1, p150_cay3 1, p150_carer2 1 |
| `p150_orphcellar` | reach | 1 | 1 | 0 | p150_carer2 1 |
| `p151_halls` | reach | 18 | 18 | 18 | p100_watcher 12, p148_t1 1, p148_t4 1, p148_t2 1, p148_t5 1, p148_t3 1, p148_t6 1 |
| `p151_rzb_n` | reach | 4 | 4 | 4 | p100_watcher 1, p148_t5 1, p148_t8 1, p148_t6 1 |
| `p151_rzb_s` | reach | 4 | 4 | 4 | p100_watcher 1, p148_t5 1, p148_t8 1, p148_t6 1 |
| `p151_berth` | reach | 1 | 1 | 2 | p149_crew2 1 |
| `p151_cot_hay` | reach | 1 | 5 | 4 | p150_farmwife 1 |
| `p151_cot_cob` | reach | 0 | 4 | 4 |  |
| `p151_cot_yeo` | reach | 1 | 5 | 3 | p150_farmwife 1 |
| `p151_bellrooms` | reach | 0 | 0 | 4 |  |
| `p178_tobit` | reach | 0 | 1 | 0 |  |

Nobody placed or out at any of the three hours: `cloister`, `catacombs`, `wickhouse`, `mausoleum`, `belfry`, `cooper_house`, `arena`, `watchhouse`, `greenroot_chapel`, `greenroot_crypt`, `p13h_tarrow`, `p16d_lower`, `p16h_vestry`, `p22_hanger`, `p22_barrow`, `lib_scriptorium`, `p29_cottage`, `p30_carders`, `p30_cellar`, `p31_cellar`, `p31_wick`, `p31_renn`, `p46_room`, `p50_deck`, `p50_hold`, `p59_hall`, `p59_orchard`, `p79_howe`, `p85_sunklanes`, `p85_deepgrove`, `p85_dryflume`, `p85_galleries`, `p85_antlerdeep`, `p95_chain`, `p96_cliffs`, `p96_blacksquare`, `p97_gutted`, `p113_stores`, `p113_sally`, `p113_tip`, `p114_edge`, `p146_walks`, `p146_hut`, `p179_city`, `p179_road`, `p179_chapel`, `p179_recv`. (The four `p179` maps are the Organum's, whose people are props: section 1.3.)

Sprites of people who are placed but not out at noon: `aegis`, `d182_still_kid`, `flambeau`, `herald`, `p113f_marrable`, `p149_father`, `p149_slit2`, `p96c_cantor`, `p96c_treble`, `p97_scav`, `p97_tallyman`.

## Appendix B. Every look, most shared first

"Borrows townsman": the apron man's rig. "Auto": measured from the painting. "None": not rigged; a still.

| Sprite | People at noon | Maps | Made from | Rig | Arms move |
|---|---|---|---|---|---|
| `p100_tr_c` | 45 | 6 | drawn in code | auto robe | no |
| `p100_tr_b` | 38 | 6 | drawn in code | auto robe | no |
| `p148_t6` | 38 | 7 | drawn in code | auto robe | no |
| `p100_tr_d` | 36 | 5 | drawn in code | auto robe | no |
| `p148_t2` | 36 | 5 | drawn in code | auto robe | no |
| `townsman` | 35 | 19 | its own painting | by hand | yes |
| `p100_tr_a` | 34 | 5 | drawn in code | auto robe | no |
| `p148_t5` | 32 | 7 | drawn in code | auto robe | no |
| `p148_t3` | 32 | 5 | drawn in code | auto robe | no |
| `p148_t1` | 31 | 5 | drawn in code | auto robe | no |
| `hollow` | 30 | 11 | its own painting | auto robe | no |
| `p150_drover` | 27 | 7 | drawn in code | auto robe | no |
| `p148_t7` | 27 | 4 | drawn in code | auto robe | no |
| `p148_t8` | 27 | 5 | drawn in code | auto robe | no |
| `townswoman` | 25 | 15 | its own painting | auto robe | no |
| `p148_t4` | 24 | 4 | drawn in code | auto robe | no |
| `p150_farmer` | 22 | 7 | drawn in code | auto coat | no |
| `p100_watcher` | 19 | 4 | drawn in code | auto robe | no |
| `p150_picker` | 16 | 6 | drawn in code | auto trousers | no |
| `d182_oak_carter` | 15 | 7 | recolour of `townsman` | borrows townsman | yes |
| `p92_folk_d` | 15 | 1 | drawn in code | auto robe | no |
| `d182_oak_jerkin` | 12 | 6 | recolour of `townsman` | borrows townsman | yes |
| `p150_farmwife` | 12 | 7 | drawn in code | auto robe | no |
| `d182_oak_shawl1` | 10 | 4 | recolour of `townswoman` | auto robe | no |
| `d182_wg_coat2` | 10 | 4 | recolour of `townswoman` | auto robe | no |
| `p61_clerk` | 10 | 2 | recolour of `townsman` | borrows townsman | yes |
| `p92_folk_b` | 10 | 1 | drawn in code | auto robe | no |
| `p92_folk_c` | 10 | 1 | drawn in code | auto robe | no |
| `p149_u3` | 10 | 1 | drawn in code | auto robe | no |
| `d182_oak_shawl2` | 9 | 3 | recolour of `townswoman` | auto robe | no |
| `d182_wg_apron1` | 9 | 2 | recolour of `townswoman` | auto robe | no |
| `d182_wg_apron2` | 9 | 3 | recolour of `townswoman` | auto robe | no |
| `p16f_dockman` | 9 | 5 | recolour of `townsman` | borrows townsman | yes |
| `d182_oak_old` | 8 | 6 | recolour of `townsman` | borrows townsman | yes |
| `d182_wg_coat3` | 8 | 3 | recolour of `townsman` | borrows townsman | yes |
| `p150_farmgirl` | 8 | 4 | drawn in code | auto robe | no |
| `p92_folk_a` | 8 | 1 | drawn in code | auto robe | no |
| `p149_u1` | 8 | 1 | drawn in code | auto robe | no |
| `p149_u2` | 8 | 2 | drawn in code | auto robe | no |
| `p149_u6` | 7 | 1 | drawn in code | auto robe | no |
| `p149_u5` | 7 | 1 | drawn in code | auto robe | no |
| `p148_slate` | 7 | 1 | drawn in code | auto robe | no |
| `p16f_cutter` | 6 | 5 | recolour of `townsman` | borrows townsman | yes |
| `d182_wg_coat1` | 6 | 3 | recolour of `townswoman` | auto robe | no |
| `d182_still_lighter` | 6 | 3 | recolour of `townsman` | borrows townsman | yes |
| `d182_still_salv` | 6 | 4 | recolour of `townsman` | borrows townsman | yes |
| `p149_u4` | 6 | 1 | drawn in code | auto robe | no |
| `p96v_cleric_f` | 6 | 1 | drawn in code | auto robe | no |
| `d182_oak_kid1` | 5 | 2 | recolour of `townswoman` | auto robe | no |
| `p60_man_b` | 5 | 4 | recolour of `townsman` | borrows townsman | yes |
| `d182_wg_coat5` | 5 | 3 | recolour of `townsman` | borrows townsman | yes |
| `d182_cant_sail` | 5 | 1 | recolour of `townswoman` | auto robe | no |
| `p96v_cleric_m` | 5 | 1 | drawn in code | auto robe | no |
| `p148_pail` | 5 | 2 | drawn in code | auto robe | no |
| `d182_wg_coat4` | 4 | 2 | recolour of `townsman` | borrows townsman | yes |
| `mourner` | 4 | 1 | its own painting | auto robe | no |
| `p17c_hand` | 4 | 1 | recolour of `townsman` | borrows townsman | yes |
| `d182_cant_stripe2` | 4 | 2 | recolour of `townsman` | borrows townsman | yes |
| `d182_cant_net2` | 4 | 1 | recolour of `townswoman` | auto robe | no |
| `d182_cant_captain` | 4 | 1 | recolour of `townsman` | borrows townsman | yes |
| `d182_cant_sash` | 4 | 2 | recolour of `townsman` | borrows townsman | yes |
| `d182_cant_boat` | 4 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p60_man_a` | 4 | 2 | recolour of `townsman` | borrows townsman | yes |
| `p149_slit1` | 4 | 1 | drawn in code | auto robe | no |
| `p149_crew1` | 4 | 1 | drawn in code | auto robe | no |
| `p149_crew2` | 4 | 2 | drawn in code | auto robe | no |
| `p148_rammer` | 4 | 1 | drawn in code | auto robe | no |
| `p148_crate` | 4 | 1 | drawn in code | auto robe | no |
| `p148_loaf` | 4 | 1 | drawn in code | auto robe | no |
| `vane` | 3 | 3 | its own painting | auto coat | no |
| `lyra` | 3 | 3 | its own painting | by hand | no |
| `p60_wom_b` | 3 | 2 | recolour of `townswoman` | auto robe | no |
| `kaelen` | 3 | 3 | its own painting | by hand | yes |
| `p62_hollow_a` | 3 | 2 | recolour of `hollow` | auto robe | no |
| `p62_hollow_c` | 3 | 2 | recolour of `hollow` | auto robe | no |
| `d182_oak_kid3` | 3 | 1 | recolour of `townswoman` | auto robe | no |
| `p16f_dockwoman` | 3 | 2 | recolour of `townswoman` | auto robe | no |
| `d182_still_wife` | 3 | 3 | recolour of `townswoman` | auto robe | no |
| `p17c_child` | 3 | 2 | recolour of `townswoman` | auto robe | no |
| `p150_cay2` | 3 | 2 | drawn in code | none | no |
| `p150_cay3` | 3 | 2 | drawn in code | none | no |
| `p150_farmkid` | 3 | 2 | drawn in code | none | no |
| `p149_crew3` | 3 | 1 | drawn in code | auto robe | no |
| `p100_mastcrew` | 3 | 1 | drawn in code | auto robe | no |
| `hetty` | 2 | 2 | its own painting | auto robe | no |
| `nell` | 2 | 2 | its own painting | auto robe | no |
| `pim` | 2 | 2 | its own painting | auto coat | no |
| `sexton` | 2 | 2 | its own painting | auto robe | no |
| `bettany` | 2 | 2 | its own painting | auto robe | no |
| `p60_wom_a` | 2 | 1 | recolour of `townswoman` | auto robe | no |
| `sable` | 2 | 2 | its own painting | auto robe | no |
| `d182_reach_smock1` | 2 | 2 | recolour of `townsman` | borrows townsman | yes |
| `tobiah` | 2 | 2 | its own painting | auto trousers | no |
| `p62_hollow_b` | 2 | 2 | recolour of `hollow` | auto robe | no |
| `mags` | 2 | 2 | its own painting | auto coat | no |
| `d182_oak_dyer` | 2 | 2 | recolour of `townswoman` | auto robe | no |
| `p60_man_c` | 2 | 2 | recolour of `townsman` | borrows townsman | yes |
| `p16f_keeper` | 2 | 2 | recolour of `hob` | auto coat | no |
| `d182_still_tar` | 2 | 2 | recolour of `townsman` | borrows townsman | yes |
| `p17c_quain` | 2 | 2 | recolour of `townsman` | borrows townsman | yes |
| `p17c_hesper` | 2 | 2 | recolour of `townswoman` | auto robe | no |
| `d182_cant_net1` | 2 | 1 | recolour of `townswoman` | auto robe | no |
| `p150_cay1` | 2 | 1 | drawn in code | none | no |
| `p150_cay4` | 2 | 1 | drawn in code | none | no |
| `ln17_marl` | 2 | 2 | recolour of `hob` | auto coat | no |
| `ln17_tansy` | 2 | 2 | recolour of `townswoman` | auto robe | no |
| `ln17_jory` | 2 | 2 | recolour of `townsman` | borrows townsman | yes |
| `d182_reach_wife1` | 2 | 2 | recolour of `townswoman` | auto robe | no |
| `p95_flambeau` | 2 | 1 | its own painting | auto robe | no |
| `p149_child` | 2 | 1 | drawn in code | none | no |
| `p150_carer2` | 2 | 2 | drawn in code | auto robe | no |
| `aldric` | 1 | 1 | its own painting | auto coat | no |
| `vosk` | 1 | 1 | its own painting | auto coat | no |
| `rooke` | 1 | 1 | its own painting | auto coat | no |
| `orla` | 1 | 1 | its own painting | none | no |
| `harrow` | 1 | 1 | its own painting | none | no |
| `tam` | 1 | 1 | its own painting | auto robe | no |
| `hob` | 1 | 1 | its own painting | auto coat | no |
| `p60_wom_c` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `proctor` | 1 | 1 | its own painting | auto robe | no |
| `halder` | 1 | 1 | its own painting | auto robe | no |
| `cat` | 1 | 1 | its own painting | none | no |
| `quist` | 1 | 1 | its own painting | auto robe | no |
| `wren` | 1 | 1 | its own painting | auto robe | no |
| `d182_oak_kid2` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p16k_pennick` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p130_ketty` | 1 | 1 | drawn in code | none | no |
| `p16f_rafter` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p17c_oona` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p17c_bessa` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p17c_teel` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p17c_dunmore` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p17c_wife` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `d182_cant_fish` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `d182_cant_stripe1` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p17c_teague` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p17c_sloe` | 1 | 1 | recolour of `hob` | auto coat | no |
| `p17c_tace` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p150_cay5` | 1 | 1 | drawn in code | none | no |
| `p150_carer1` | 1 | 1 | drawn in code | auto robe | no |
| `p22_tamar` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p22_kit` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p150_farmkid2` | 1 | 1 | drawn in code | none | no |
| `p22_gideon` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p22_absalom` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `ln17_hollow` | 1 | 1 | recolour of `hollow` | auto robe | no |
| `p31_seated` | 1 | 1 | drawn in code | none | no |
| `d182_reach_sheep` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `d182_still_eel` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `d182_reach_wife2` | 1 | 1 | recolour of `townswoman` | auto robe | no |
| `p92_veiled` | 1 | 1 | drawn in code | auto robe | no |
| `p92_brenna` | 1 | 1 | drawn in code | auto robe | no |
| `p149_bolt` | 1 | 1 | drawn in code | auto robe | no |
| `p149_jar` | 1 | 1 | drawn in code | auto robe | no |
| `p94_bardo` | 1 | 1 | drawn in code | auto robe | no |
| `p95_perpetua` | 1 | 1 | drawn in code | auto robe | no |
| `p96v_coriel` | 1 | 1 | drawn in code | auto robe | no |
| `p100_issue` | 1 | 1 | drawn in code | auto robe | no |
| `p100_roster` | 1 | 1 | drawn in code | auto robe | no |
| `p100_corp` | 1 | 1 | drawn in code | auto robe | no |
| `p100_51` | 1 | 1 | drawn in code | auto robe | no |
| `p100_207` | 1 | 1 | drawn in code | auto robe | no |
| `p100_ward` | 1 | 1 | drawn in code | auto robe | no |
| `p100_94` | 1 | 1 | drawn in code | auto robe | no |
| `p100_211` | 1 | 1 | drawn in code | auto robe | no |
| `p100_88` | 1 | 1 | drawn in code | auto robe | no |
| `p100_19` | 1 | 1 | drawn in code | auto robe | no |
| `p100_qm` | 1 | 1 | drawn in code | auto robe | no |
| `p146c_reyes` | 1 | 1 | recolour of `townsman` | borrows townsman | yes |
| `p149_child2` | 1 | 1 | drawn in code | none | no |
