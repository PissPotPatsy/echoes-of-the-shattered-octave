# Phase 155: a living world (record)

7 December 2026. The owner: "Im looking for the living breathing world feel so npcs can move between areas with their own lives but not all at the same time if that makes sense, I don't want everyone leaving at once and leaving an entire area empty. Check the lore please but there should be on occasion guards fighting beasts or hunters out hunting and scavengers scavenging, explorers exploring, farmers farming, people fishing."

Asked three questions, he answered:
- **Who fights:** "Watch at the Rift (Recommended)". Only the Watch fights, and only at the Rift.
- **What the hunters take:** "Small game only (Recommended)". Hares, rabbits, pigeons.
- **Which journeys:** all four offered. Wethercombe to Oakhaven; Oakhaven and its roads; the Tiers to the White Mile; the Wall to Redoubt Zero.

Module: `js/life155.js` (LIFE155). New lines in `js/people148.js`, with French in `tools/i18n/p148-people.tsv`. Test: `test/life155.test.js` (18 checks). Pictures: `screenshots/p155/`.

## 1. What the lore says

- **Book One has no hunters, fishers or scavengers at work.** Everything here is new, so all of it is **[PROPOSED]** except what follows.
- **Scavenging is canon at the White Mile.** It is where "the Tiers go up to the line to scavenge" (Book Two). Phase 149 already set scavengers on the Mile's shelf. Now two of them come up from the Tiers on the waist stair at the dead hour and go back down before five.
- **The Watch's relief is canon.** Redoubt Zero runs "Ninety-day rotations, strictly enforced" (Vol II). The relief comes and goes by the mast.
- **The Watch's work at the Rift is canon in kind.** Fret-crawlers are "Solitary, ambush. Flat, broad, invisible against stone until they move" (Vol II, the Rift's bestiary). The fight itself is invented.
- **Fishing is canon in kind.** On the Coast there is a fisherman from the Cape. In 419 the Eel-Run came down the Flume late.
- **The hounds come to singing.** So the hunters set their snares with wire, not string (string sings in the wind), and stay well away from the hounds.
- **Reach timber leaves Stillwater Landing for Fortis** (Vol II). That is why Oakhaven's carters go that way.
- **Explorers and farmers were already in the game.** The explorers are the antiquarian and her digger at the Howe (Phase 79). The farmers are Wethercombe's harvest (Phase 150).

## 2. What was built

**Journeys.** A few people of each place have a journey they make on their own days:
- They set out at an hour of their own.
- They are seen walking each stretch of road at a walking pace (80 cells a game hour).
- They spend a few hours at the far end, then walk back.
- Where a place has no road drawn through it (a town's streets, the clearing, the Downs), they pass through unseen.
- Each place's travellers take turns. As first built, one group set out every two or three days; after the ruling of 8 Dec (section 4) it is a group or two each day, and over twelve days the test never finds more than five groups of one place away at the same time.
- The place's own people (Phases 148 to 152) never leave.

The journeys as first built (section 4 has how often they go now):

| From | To | Way | Who | How often |
|---|---|---|---|---|
| Wethercombe | Oakhaven's gate | the Hollows, the Grey Wethers, the Downs, the clearing | a drover and a farmer; a farmwife; a girl and a picker | one of the three each day |
| Oakhaven | Stillwater Landing | the Flume road, the Stride, the Pound Stair | timber-carters | every other day |
| the clearing | Greenroot | the Greenroot road's three stretches | carters | every other day |
| the Tiers | the White Mile | up the waist at the dead hour | scavengers | every other night |
| the Wall | Redoubt Zero | by the mast | the relief, two troopers | waiting in the mooring-yard, then standing in the Redoubt's mast-yard |

**By night.** Nobody walks a road between nine at night and five in the morning. A traveller still out camps where they are, by a small fire, with a bedroll each, and walks on at five. Anyone arriving after five in the evening stays the night and sets out in the morning. The scavengers are the exception: they go at the dead hour.

**At work, now and then.**
- **The Watch at the Rift.** About one day in two, at an hour of its own, a fret-crawler comes up on Redoubt Zero's apron. Three troopers close on it and strike in turn, talking all the while. It writhes, then lies flat and still, and is gone.
- **Hunters.** Small game only. They work in the Deep Woods, the Hanger and on the Downs, morning and evening, on most days. One kneels at a snare (a stake and a wire loop) and another holds a brace of hares on a stick. They stand off the roads, at least fourteen cells from any hound, and on ground the player can walk to.
- **Fishing.** On Driftwood Cay (the Narrow), the Port Cantabile mole and Stillwater's basin, someone stands at the water's edge with a rod, a basket beside them, morning and afternoon.

**Rules for all of it.**
- Everything is worked out from the day and the hour. Nothing is saved.
- No random numbers are used, so every seeded test trace stays as it was.
- The crowds' switch in Options turns this off too.

## 3. Lines (all [PROPOSED])

Hunters:
- "—hares, only hares. The other things on this hill you leave to themselves—"
- "—wire, not string. String sings in the wind, and you know what comes to singing—"
- "—two this morning, and a pigeon. That's a pot for three days—"
- "—still, now. A hare hears you think—"

Fishing:
- "—nothing bites while the grave-bells are going. Wait for the wind to drop—"
- "—eels, down from the Flume. They ran late this year. Everything runs late this year—"
- "—a line, a hook, and the patience of the dead. I've two of the three—"
- "—gurnard if the tide's kind, crab if it isn't—"

The relief:
- "—ninety days. I counted every one of them on the slate, and I'll count the next ninety—"
- "—relief's on the mast. Keep talking till they're down the ladder, then keep talking—"
- "—the Redoubt for ninety, the Wall for ninety. Nobody asks which is worse. Everybody knows—"

Names and labels:
- A hunter
- Someone fishing
- A snare: a stake, a loop of wire set low where the hares run.
- A brace of hares on a stick.
- A rod and a line in the water.
- A fret-crawler, flat against the stone until it moved.

Every line has its French.

## 4. The owner's rulings (8 Dec)

Shown the pictures, he ruled (`story/Game Layer/Rulings of 8 Dec 2026.md`):
- **"More often."** The journeys were doubled:
  - Wethercombe sends four groups, two a day;
  - Oakhaven sends two groups out to Wethercombe, one a day;
  - three groups of carters go each way to Stillwater Landing and Greenroot;
  - three groups of scavengers go up every night;
  - the relief comes three times a day.
  
  No place has more than five small groups away at once.
- **"Keep the camps."** As built.
- **"Let me join in."** The fret-crawler is now a real foe, fought the game's own way:
  - it is half-seen until it moves or is struck (Vol II);
  - the troopers' blows wear it down and show it, and left to them they kill it at about three-fifths of its window;
  - the player may fight it; if the player kills it, the reward and the loot are the player's;
  - once dead, it stays dead for that day, even after the player leaves and comes back.
- **"Keep, more places."** The lines are approved. Hunters were added on the Long Common, in Greenroot Wood and on the Stride. Fishing was added in the water-meadow (canon by Oakhaven, Book One), the Flume's Pound Stair, Oakhaven and Wethercombe. Greenroot's water was tried and dropped: there is no ground there far enough from its hounds.

## 5. Checks

`test/life155.test.js` (18 checks):
- the French;
- no random numbers;
- small game only;
- the four journeys are there;
- more often, but at most five groups of a place away at once over twelve days;
- nobody on a road by night;
- walkers on each stretch at its hour;
- open ground at the far end;
- the camp has a fire and a bedroll each;
- leaving a place takes its travellers with it;
- the relief in the mooring-yard and the mast-yard;
- the fight on the apron: a real foe with three troopers; their blows tell; left to them it ends dead and still, then gone; the player may kill it, and it stays dead;
- the hunters and fishers are reachable, off the roads, away from hounds, the fishers at the water, and talking of their work;
- nothing saved;
- no page errors.

`test/people148.test.js` and `test/roads152.test.js` now count only their own crowds. `test/own124.test.js`: 288 entries borrow a face (the hunter and someone fishing).
