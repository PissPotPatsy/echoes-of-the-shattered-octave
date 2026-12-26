# Phase 159: interiors at work, part one: Oakhaven (record)

8 December 2026. The owner: "choose the largest next phase and proceed". The largest open item on the ROADMAP is **W5, interiors**: "People at work inside the houses, shops, the Boar, the chapel, the Greenhall; more things on shelves and tables everywhere." It covers every interior in the game, so it is built in parts, in the story's order (Phase 158), beginning where Book One begins: Oakhaven, before the Rite.

Module: `js/people159.js` (PEOPLE159), on Phase 148's crowd kit, with Phase 157's hours. French: `tools/i18n/p159-interiors.tsv`. Test: `test/people159.test.js` (13 checks). Pictures: `screenshots/p159/`.

## 1. What was there, measured

The Reach's 35 interiors were measured for floor space, people and things. The thinnest were these:

| Interior | Before (people, things) |
|---|---|
| Greenhall | 5 people and 10 things in 145 cells |
| the baker's | 1 person, 6 things |
| the chandler's | 1 person, 6 things |
| Rooke's surgery | 1 person, 7 things |
| the tannery | 2 people, 11 things |
| Orla Hale's house | 1 person, 3 things |
| Lyra's house | 1 person, 8 things |
| the Boar | 10 things in 139 cells |

## 2. What the book says, and what was done

**The Greenhall** (Book One, MS 678 to 684). The book describes:
- "a guildhall for the reed-growers of the Reach", with "every beam in it was carved";
- the carvings "hung over now with banners: the Synod's iron-grey and bronze, the Consortium's green and black";
- the Queen's seal behind the Governor's chair "where the Cantor's chair used to stand";
- the Governor's audiences and petitions;
- a Legionnaire walking Kaelen in.

Added:
- two banners;
- two Carillon Legionnaires at the door, drawn as figures you look at, not foes;
- the petitions in a pile on the table;
- three petitioners waiting, from nine in the morning to four in the afternoon.

**The baker's** (MS 652). "The baker's wife, floured to the elbow, stopped in her doorway with a tray of loaves on her hip and stared until her husband pulled her inside." The game had the wife (Agnes Tull) and not the husband. **Tull is at the oven** from four in the morning to seven at night. There are loaves cooling on the boards and a barrel of flour.

**The tannery** (MS 326, 2051). Its reek "covered the smell of green sap", and its runoff goes out under the Hedge "through a stone culvert". Added: **two hands at the pumps** by day, barrels of the tannery's liquor and a basket of scraped hides.

**Rooke's surgery** (MS 2397). The Surgeon-Grafter keeps a census of the burl-sick. Added: **a patient waiting** by day, a cot with a clean sheet, and bottles labelled in a careful hand.

**The chandler's.** A customer by day, tallow candles and rope.

**Orla Hale's house.** Orla is "rooted" in her chair, as the book has her (MS 1015). Added: a kettle, her bed and a basket. Nobody new.

**Lyra's house.** Added: her notebooks (MS 544) and a kettle. Nobody new. Her slate is not here: she takes it up only after she loses her voice, in Part Three.

**The Boar.** Casks behind the bar. Its evening crowd is Phase 157's.

**Left as they are:**
- **The Chapel of the Carillon** keeps its sermons three times a week, with their congregation (Phase 15).
- **The Carders' mill** is idle by canon: "Nobody has carded it since the engine stopped".

**The story in order.** Everything here belongs to the Reach before the Rite. It is gone when Oakhaven's people go (the Greening), and the order test checks it.

## 3. New lines (all [PROPOSED])

The petitioners:
- "—a petition about the well-house. Third time. He'll read it this time—"
- "—the Cantor's chair used to stand there. Now it's glass and a frame—" (the chair and the seal are the book's)
- "—you don't ask the Governor for anything now. You ask the Factor, and she writes it down in green—"

Tull:
- "—a loaf for the night-hummers first. They've had the first loaf since the first autumn of the Hedge—"
- "—proving's slow. Everything's slow since the bore went in—"

The tannery hands:
- "—the reek covers it. That's why they all went down to the Hollow, the first ones—" (the book's reason, MS 328)
- "—runoff's green again. Out through the culvert and under the Hedge, and good luck to it—"

Rooke's patient:
- "—it's only in the wrist. Only the wrist. He'll graft it back, he says—"
- "—he counts us. Every Rootday. He says it's so he knows how many beds. I know what it's for—"

The customer:
- "—tallow, not wax. Wax is for the chapel and the Governor—"

The things' labels: the banners, the Legionnaires, the petitions, the loaves, the flour, the candle, the rope, the bottles, the cot, the kettles, the bed, the notebooks, the casks, the tannery's barrels.

Every line has its French, in the game's words: le Facteur, Racinedi, le Creux, le ponceau, les fredonneurs de nuit, le Légionnaire du Carillon.

## 4. For the owner

These are **[PROPOSED]**:
- who is in each room, and their hours;
- the things on the shelves;
- every line above.

The next parts of W5, in the story's order:
- Wethercombe's interiors and the Reach's other houses;
- then Whisper-Grove's rooms (Part Three, with its Hollows);
- then the extras' interiors (Port Cantabile's shops, the Rift's, Sol-Luminary's).

## 5. Checks

`test/people159.test.js` has 13 checks:
- every line has its French;
- no random numbers;
- built maps are untouched;
- the Greenhall;
- the baker, the hands, the patient and the customer;
- each says something of their own work;
- the things in the two houses and the Boar;
- nothing on a wall or solid across a door;
- the work stops in the evening;
- all of it is gone after the Greening;
- the crowds' switch;
- nothing saved;
- no page errors.

`test/own124.test.js`: 313 entries now borrow a face (five new kinds).
