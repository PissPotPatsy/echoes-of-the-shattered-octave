# Phase 160: rooms lived in (record)

8 December 2026. The owner: "each building, home, business, tavern, library should look and feel loved in with whatever would normally exist in that space. check the structure of each area and build around that including what the ceiling may look like. the tables and benches also need to sit flat and be 3d so that characters can be seen sitting, eating, reading or working on various tasks. People can come and go from places and have real interactions with the people and environment around them." Then: "the fireplaces need to be 3D as well and reach to the ceiling and come out on the roof at the proper spot. tables should have drinks and food on them If people are sitting there. otherwise someone will carry the food and drinks over to them."

Module: `js/lived160.js` (LIVED160). French: `tools/i18n/p160-lived.tsv`. Test: `test/lived160.test.js` (25 checks). Pictures: `screenshots/p160/` (`tools/dev/shots160.js`). Switch: Options, "Rooms lived in" (`GFX.lived160`, art; off gives back every room exactly as built). The people follow the crowds' switch.

All of it is in the Reach before the Rite (Phase 158's story order). Oakhaven's rooms lose their people when Oakhaven's people go. The Reach's other rooms (Wethercombe, the Bellwether, the Bonded Store, the barn) lose theirs when the Reach's own time ends (`LIFE155.reachTime`). The furniture stays.

## 1. The rooms (25 of them)

Oakhaven: the Boar & Dulcimer, the Greenhall, Lyra's house, Orla Hale's house, the Carders' house, the Governor's house and the aired room, the shut-up cottage, the baker's, the chandler's, Rooke's surgery, the tannery, the Carders' mill, the watch-house, the chapel, the Conservatory Reading Room and the reed-hall.

The rest of the Reach: the Bonded Store, the tithe barn, the Bellwether, the Hursts' farmhouse, the Cobleys', Haywards' and Yeos' cottages, and the Chapel of Greenroot.

## 2. What the book says, and what was built

**Every room's structure.** Every ceiling was at the crown of a standing head. Each room now has a height of its own, and what holds the ceiling up is built:
- beams across the short span;
- a summer beam down a long room;
- joists in the houses;
- open rafters in the barn, the mill and the tannery;
- doors kept at a doorway's height.

All heights are [PROPOSED] except the Boar's.

**The Boar & Dulcimer** (MS 1369 to 1382, 1510, 1614). The book gives:
- "Low black beams, a deep hearth, settles worn smooth by generations of Reach backsides";
- "Over the hearth, on two iron hooks, hung the dulcimer ... with its strings cut";
- "The tankards were leather. The tables were covered in felt. Hush-lamps whistled from every beam";
- the rules on "a black-painted board" by the door, "in the landlady's square white capitals";
- "the flags", "the corner settle", "pushed a stool out with his boot".

Built:
- a low ceiling (1.22), with black beams;
- a flagstone floor;
- the bar, which was a wall block a storey high, cut down to a counter;
- settles by the hearth, in the corner and along the west wall;
- felt on every table, and benches and stools at them;
- hush-lamps hung from the beams;
- the dulcimer on its hooks over the hearth;
- the board by the door;
- leather tankards.

The felt's colour, faded green, is [PROPOSED].

**The Greenhall** (MS 682). "Every beam in it was carved: reeds and apple boughs and small singing birds, climbing the posts and running the length of the tie-beams." Built:
- a tall hall (1.9) with carved tie-beams and posts;
- the audience table, cut down from a wall block;
- the Governor's high-backed chair, with the Queen's seal behind it: "the pale green glass of the Queen's seal", "where the Cantor's chair used to stand";
- the petitioners' benches.

**Lyra's house** (MS 500 to 506, 2417). The book gives:
- "His chair still stood by the hearth, the cushion still dented";
- "His books were still on the shelf over the settle, the Cantor's notebooks";
- "on the wall by the door, on their pegs, hung his wind-reed pipes, a set of seven";
- "She sat in her own chair";
- "went up to the loft";
- the table with a cup, a clay jar and a slate.

All of these are built: both chairs (his cushion dented), the settle with the notebooks above it, the seven pipes on their pegs, a ladder to a hatch in the ceiling, and the cup, jar and slate on the table.

**Orla Hale's house** (MS 1221, 1955). "Rooted into it, right down through the floor", with "the shoots along the chair-arms". Built: a pale web of roots from her chair across the floor, and shoots on the chair-arms.

**The Carders' house** (MS 987). "Pim sitting on the hearth-rug with his hands resting on a hot brick wrapped in flannel." Built: the hearth-rug and the brick.

**Every house** (MS 308). "Every household kept a knife by the washbasin." Built: a washstand, its basin and the knife beside it.

**The baker's** (MS 308). "The loaves had started rising past their tins." Built: tins on the table with the bread risen over them, and loaves on a rack.

**The chandler's.** The look line says "Dipped candles, hung by their wicks". Built: rods of dipped candles hung from the beams, and lit candles on the table.

**The shut-up cottage.** A dust sheet over the table [PROPOSED].

**Hearths.** Every hearth is now a stone chimney breast from the floor to the ceiling, with:
- a real opening and the fire in it (logs, embers and flickering tongues of flame);
- a hearthstone in front;
- a mantel with things on it;
- a kettle on its hook in the houses ("the kettle on its hook" is the Wethercombe cottages' own look line).

The bakery's is its bread oven, in brick. The picture of the hearth stays for the classic renderer, and the hearth's light is still its own.

**The chimneys outside.** Oakhaven's houses each had one smoking chimney at a ridge end chosen by a hash. For the Boar, Lyra's house, Orla's house and the baker's, the chimney now stands on the house's roof over the hearth inside. The room's plan is laid onto the roof by its door: door wall to door wall, depth to depth.

The Governor's house, the mill and the Carders' house have no smoking chimney on Oakhaven's skyline to move. Wethercombe's roofs (Phase 151) have no chimneys yet. Both are open below.

## 3. Sitting, eating, reading, working

Under the 3D renderer, everything that is furniture is real geometry standing flat on the floor:
- every table, bench, settle, stool, chair, bed, shelf, desk and barrel;
- what is on them: books by the shelf-full, jars, bottles, plates, loaves, candles, tankards, bowls, ledgers and ink.

A table hides the lap of whoever sits behind it. The painted pictures stay for the classic renderer, and stay what you look at and bump into.

A person sitting is two things:
- their own painting's upper body, resting on the seat;
- legs built in 3D: thighs along the seat, shins to the floor and feet, in the colours of their own painting's lap, legs and shoes. A skirt falls to the floor.

So they sit from every side, not only from the front. Under the classic renderer they have a seated picture made from their painting, as Phase 134 made Lyra's.

In front of each sitter is what they are doing there:
- a tankard at the Boar;
- a tankard, and a bowl at the Bellwether's dinner and supper hours (Gideon serves mutton "six ways" [PROPOSED, Phase 22]);
- a bowl and bread at a Wethercombe supper;
- an open book in the reading rooms;
- a hide at the tannery.

Neighbours at a table nod in turn.

## 4. Coming and going

Each seat, and each standing place at a counter, has its hours. Through those hours people come in at the door, go where they are going, sit, stay a while, get up and go out again, a few at a time (at most four walking in at once).

Nobody sits at an empty table: they fetch it on the way in and carry it to their seat, at the height of their hands.
- At an inn they stop at the bar first. Hetty "drew him a leather mug ... and put it on the bar and took his coin" (MS 1380). They wait there, and carry the tankard to their seat.
- At a Wethercombe supper they take their bowl from the pot at the hearth.
- In the reading rooms they take a book from the nearest shelf.

The empties stay on the table after they go, until the next person sits there or an hour has passed. People wait while you stand in their way, and step round you after a few seconds. The paths are searched through the room around the furniture.

Who comes, and when (all [PROPOSED] except the Boar's evening, which is Phase 157's "third full"):

| Room | Who | Hours |
|---|---|---|
| the Boar | carters, quarrymen and the dye-works women (Phase 157's people, now seated), drinking | 16:00 to 23:30; the old men by the hearth from 11:00 |
| the Bellwether | drovers, drinking and eating | 12:00 to 14:00, 17:00 to 23:30 |
| the Greenhall | petitioners waiting on the benches (Phase 159's, now seated) | 9:00 to 16:00 |
| Rooke's surgery | a patient waiting (Phase 159's, now seated) | 8:00 to 17:00 |
| the reading rooms | readers | 9:00 to 17:30 |
| the tannery | a hand on a stool, scraping a hide | 7:00 to 18:00 |
| the baker's, the chandler's | customers at the counter | morning and late afternoon; the day |
| the chapel | two or three at prayer | 7:00 to 8:30, 17:00 to 18:30 |
| Wethercombe's houses | the household at the table; asleep in the beds at night | 6:30, 12:00, 18:00; 22:00 to 6:00 |

Oakhaven's houses have no invented households: Lyra, Orla, the Carders and the Governor live where the book has them. The standing people that Phases 157 and 159 put in those places (the Boar's drinkers, the petitioners, the patient, the Bellwether's drovers, the chandler's customer) are replaced by the seated ones, who keep their names and their talk.

## 5. Lines

New lines for readers, Wethercombe families at table, customers, people at prayer and the tannery hand, and the things' look text. 36 in all, every one with its French. All [PROPOSED].

## 6. Measured

- The pass costs about 0.1 ms of CPU a frame. One static mesh per room (1,500 to 47,000 vertices; the libraries' shelves of books are the largest), plus a small mesh of the sitters' legs and things, rebuilt only when it changes.
- Nothing is saved. Every person and thing is transient. No random numbers.
- The classic renderer keeps the painted pictures.

## 7. Open

- Wethercombe's roofs need chimneys over their hearths.
- The Governor's house and the mill need smoking chimneys on Oakhaven's skyline.
- The next part of the interiors work (W5) is Whisper-Grove's rooms, then the later books' rooms, in the story's order.
