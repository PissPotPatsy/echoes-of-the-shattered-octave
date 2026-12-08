# Phase 151: room for everyone (record)

7 December 2026. The owner accepted Phase 150's proposals and said: "There needs to be enough housing for the amount of people that live in each area." He also asked whether there is a festival for the apple harvest. Asked to choose, he answered "Last Sheaf only, no new one".

## 1. The count

Every map's people were counted against its beds, by day and by night, after Phases 148 to 150. These places fell short:

| Place | People (day / night) | Beds before |
|---|---|---|
| Null-Watch: the Wall and the Talking Halls | 292 / 159 | 19 bunks |
| Redoubt Zero, its taverns and guard-room | 69 / 69 (74 with the named people) | none |
| The Anchorage's chain-crews | 10 / 10 | none |
| Wethercombe and the Bellwether | about 27 by day | 4 beds |
| The Cay's carers | 2 | 1 bed |

The Umbral Tiers passed: they have 360 house fronts, and their hammocks are slung under the walkways (Book Two). The White Mile's scavengers go home to the Tiers. The Hursts' farmhouse already had its beds (Phase 150).

## 2. What the books give

- **The Talking Halls:** "barracks. Line-talk never stops. New arrivals cannot sleep for a month." The garrison numbers "~8,000 under arms, ~2,000 condemned" (Vol II).
- **Redoubt Zero:** "Forward position ... Ninety-day rotations, strictly enforced" (Vol II).
- **The Anchorage:** "crews on three-month contracts and a 1-in-9 mortality rate" (Vol II).
- **The Last Sheaf** is the Reach's harvest festival, and cider is among its foods. In 419 the Church set the Rite for the same week, and the festival "was never held in the open" (Vol VII (b) §2). The books have no apple festival.

## 3. What was built (`js/housing151.js`)

### The long bunk-halls (Null-Watch) [PROPOSED]

A door in the Talking Halls' west wall opens on a corridor with four more halls off it, the Second Hall to the Fifth. Each hall has:
- four rows of bunks, a third of them slept in;
- watchers talking by some of the sleepers, as in the first Hall;
- a mess table, footlockers and lanterns;
- troopers talking in the corridor and the aisles.

That makes 151 bunks with the Halls' own. The Watch sleeps by turns, three to a bunk, which covers the 335 on the Wall and in the Halls by day. A garrison of 8,000 is shown at the scale of its rooms, not a bunk for every trooper.

### Redoubt Zero's two barracks [PROPOSED]

Phase 114's two barrack blocks in the yard had no doors; their doors now open. Each barrack has:
- 22 bunks (44 in the two, three to a bunk by turns for the 74 at the Redoubt and its taverns);
- a stove and a rack of lead coats;
- a slate of days, ninety strokes to a column;
- a watcher and three troopers.

### The crews' berth (the Anchorage) [PROPOSED]

A door in the winch-room's west wall opens on the berth:
- ten bunks and ten sea-chests;
- two lamps;
- a crewman by day and another by night.

### Wethercombe [PROPOSED]

**Three new cottages on the valley floor,** built the way Phase 22 builds (walls to the eaves, then thatch stepping up to a ridge):
- **The Haywards'** (flint): the hearth room, and a bedroom with a bed and two cots.
- **The Cobleys'**: a kitchen at the door with the hearth, the table, the dresser and a fleece waiting to be rolled. Two bedrooms come off it, and a ladder goes up to the children's loft.
- **The Yeos'** (flint): the hearth room with a cot, and a bedroom with two beds.

The families who pick and stook by day are in their cottages by night. Altogether there are 19 places to sleep for the 17 people who go home at night: the three cottages (16) and the Hursts' farmhouse (3).

**The rooms over the Bellwether:** stairs in the taproom go up to a passage under the thatch, with four rooms off it and two beds in each. The drovers who stay the night are in them.

**The Last Sheaf** (ruled 7 Dec). Behind the bales in the tithe barn, wrapped in sacking, is the Last Sheaf, plaited into its figure. A cask of the new cider stands beside it, kept back for the Sheaf. The Church is in Oakhaven, so the figure is here and not on the gate.

### The Cay

The carers' room in Hesper's orphan-house now has the two beds its own label always said it had.

## 4. Repairs found on the way

- **A French word the Watch does not say.** The French for Phase 150's "basket of mending" used *panier*, one of the words the Watch does not say. It is now *corbeille*. `people148` caught it.
- **Older tests taught the cottages.** `eaves82` now counts seven thatched buildings in Wethercombe, and `sheepwalk22` lets the three cottages lead out of the combe.

## 5. Checks

`test/housing151.test.js` has 18 checks. The housing rule is a test now. It checks that there are:
- bunks enough, by turns, for the Watch and for Redoubt Zero;
- a bunk for each man on the chains;
- beds enough for everyone in Wethercombe who goes home at night;
- the families at home by night, and the drovers upstairs;
- every new door there and back, and no ground shut off.

These suites also pass: people148, sol149, village150, anchorage94, battery147, rift100, redoubt114, refusal114, festivals12, fold113, stores113, eaves82, pilgrim95, sheepwalk22, r4thin29, own124, text121, mast123, strangers125, story-i18n, drove83, hanger22, bearings82b, mounts84, cinematic24 and library26.

## 6. Ruled 7 December 2026

The owner: "I approve. proceed." These items, all [PROPOSED] when built, are **approved**:
- the four bunk-halls and their names;
- the Watch sleeping by turns, three to a bunk;
- Redoubt Zero's two barracks inside;
- the crews' berth;
- the Haywards, the Cobleys and the Yeos, and their cottages;
- the rooms over the Bellwether;
- where the Last Sheaf is hidden and the cider beside it;
- every new line.
