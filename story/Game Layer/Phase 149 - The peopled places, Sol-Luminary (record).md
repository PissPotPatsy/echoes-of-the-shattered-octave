# Phase 149: the peopled places, part two: Sol-Luminary (record)

7 December 2026. The owner: "proceed and remember nothing boring, bring life where there should be life, unless specified no empty areas and buildings and houses can have several rooms, hallways, cellars, walls and doors if it makes sense for that area." The second line of the peopling pass (Phase 148's measure), Sol-Luminary, under that rule.

## 1. What the books give

**The Umbral Tiers** (Book Two, Part Two, ch. 9 and 10):
- The city's lower half lies "in the city's own shadow".
- The hanging houses are "full". People sleep "in hammocks slung under the walkways ... Whole families of them, rolled in black blankets in rows like bats, swinging gently over the drop" (923).
- "Every few walkways there was a hush-lamp on a hook" (925).
- "Every shutter on every hanging house was open a crack" (745).
- "every face in every cracked shutter, every father with a child on his chest" (2217).
- "The Tiers slept in the morning; they lived at night" (2911), and "The Tiers did not speak at night" (925).
- By day they speak "in the Narrow", the harbourmaster's word.
- Black cloth is sold by the bolt (953).

**A hanging house.** The gutted one on the ninth tier is "a dark room with nothing in it, black walls, a black-painted window" (941). A lived-in one has the same walls and windows, with people in it.

**The Anchorage.** The Chain-Yards are "where the sky-chains are maintained by crews on three-month contracts and a 1-in-9 mortality rate" (Vol II). Bardo "Swears beautifully" (Vol II). The notched link is Phase 94's.

**The White Mile.** The Mile is the Bleach. The Glassmarket's Bleached and the Unison are already there (Phase 97), and the living have no business in it. Its edge is another matter: "where the Tiers go up to the line to scavenge" (735).

## 2. What was built

**The Umbral Tiers: 151 people.** About 64 are about by day and 131 by night, because the Tiers live at night.
- Pairs walk the ways up: the first ladders, the market way, the waist and the climb. One of each pair carries a black lantern shuttered to a slit, and some pairs are a father with a child on his chest.
- People stand in twos and threes at the edges of those ways, every few steps.
- People stand at their doors, a grown-up and sometimes a child.
- Pairs and families stand out on the broad planks, most of them by night.
- Hands work the dock, and buyers stand close under the black canvas of the market. Two people wait at the cobbler's.
- **46 hammocks** hang under the walkways over the drop. By day they are full, some with two asleep. By night three in four are empty.
- **360 shutters** are open a crack, with a lamp turned down to a slit behind each. In about one in five there is an eye at the crack.
- **Hush-lamps** hang on hooks near where people stand.
- Nobody stands in the Bleach, above the hounds' ground, near a hound or on the keeper's square. Nobody stands right under a lamp, because a lamp's light washes a black-clad figure white.

**Talking to the Tiers.** By day they whisper ("Barely a breath:"). By night they do not speak: a finger laid on the cloth over the lips, a shake of the head, a child drawn back into the dark.

**The Vells' hanging house (`js/homes149.js`)** [PROPOSED]. Its door, with VELL burned on a board beside it, is on the second tier by the first ladders. Inside, the house has:
- **The hallway**, the width of a man's shoulders, with a window painted black and a crack scratched in the paint.
- **The front room**: the table scrubbed pale, benches and a lamp turned down to a slit. The grandmother sits at the table with a child.
- **The sleeping room**: three hammocks and a cradle on a hook from the beam.
- **The workroom**: black cloth sewn by feel, and bolts of it to the ceiling.
- **The hatch-room**: a chest of the black cloths they go up with, and a hatch with a ladder down to the hold.
- **The hold**, slung under the house over the drop, standing in for a cellar because there is no ground under the city. It has water-jars chalked with yesterday's level, sacks hung off the floor and a bolted trap with two thousand feet of air under it. A boy stands at the jars.

Each room has its own door off the hallway or the next room. By night the father is up with the baby, and someone is at the chest.

**The Anchorage: 10 crewmen.** They wear harness, the notched link and tar-black hands. They work at the winch with Bardo, at the door from the Tiers and by the landing's lamp, and they have their own lamp at the winch. The deep frame is still the mites', the crawlers' and the Nineteen's, and nobody works there now [PROPOSED].

**The White Mile's shelf: 3 scavengers, by night only.**

## 3. Lore

**Canon:** everything quoted in section 1.

**Invented [PROPOSED]:**
- The Vells and their house, its rooms and its hold.
- Every whispered line (9 by day, 3 by night).
- The crews' 5 lines, the scavengers' 2 and the family's 5.
- Where everybody stands, and the shuttered lanterns carried on the ways.
- That nobody works the deep frame now.

**Unchanged:** the White Mile's Unison, its Bleached and its Tallyman (Phase 97); the Tiers' named people, its keeper and its hounds (Phase 92).

## 4. How it is built

- The people are `js/people148.js`'s: new dressers for the Tiers, the Anchorage, the Mile's shelf, the house and the hold. They follow Phase 148's rules: added when you enter a map, never saved, no chance, and Options, "Peopled places".
- New pictures painted in code:
  - six Umbral coats, some with the cloth wound to the eyes;
  - a father with a child, two children, a bolt of cloth, a water-jar, two shuttered lanterns;
  - three crewmen;
  - three hammocks (one, two, none);
  - two shutters.
- The house and the hold are `js/homes149.js`'s. They are built with the other maps, with Math.random held and given back. The door is cut into the nearest hanging house beside the first ladders, by rule.
- One lesson: a figure's name must not contain "lamp". The game's lighting treats any such sprite as a lamp and draws a flame in its face.

## 5. Tests

- `test/sol149.test.js`, 18 checks:
  - the Tiers by day and by night;
  - where nobody may stand;
  - the fathers and the children;
  - the hammocks, the shutters and the hush-lamps;
  - the whisper and the silence;
  - the house: its door, rooms and doors, the family, and the ladder down to the hold and back;
  - the crews and the scavengers;
  - nothing saved;
  - no page errors.
- `test/people148.test.js`: 28 checks, still green.
- `test/own124`: 279 entries now borrow a face (the three new crowd kinds).

## 6. Pictures

`screenshots/p149/`:
- `149-way2night.jpg`, `149-marketnight.jpg`, `149-docksnight.jpg`: the Tiers by night;
- `149-lookp.jpg`: at a door;
- `149-lookc.jpg`: a shutter open a crack;
- `149-home2.jpg`, `149-home3.jpg`, `149-home4.jpg`: the front room, the sleeping room, the workroom;
- `149-hold.jpg`, `149-winch.jpg`, `149-mile.jpg`.

## 7. Next, in the pass's order

1. Wethercombe, Driftwood Cay, the Low Rings: lived-in places, with houses of several rooms where the books allow.
2. The long roads.
3. The Deep Woods, the Watch Downs, the Cross Pool, the Malting, the Cloister and the Moot-house.
4. A second look at Port Cantabile, Oakhaven, Whisper-Grove and Stillwater.

The rooms the measure found empty will each be checked against their book.

## Ruled 7 December 2026

The owner: "I approve of the proposal. proceed". Every [PROPOSED] line and choice above is approved.
