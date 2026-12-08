# Phase 152: the long roads peopled (record)

7 December 2026. The owner approved Phase 151 and said "proceed". This is the fourth line of the peopling pass (Phase 148's measure), the long roads. It is built under his rules of 7 December: no place left empty, nothing boring, and enough housing for the people.

## 1. What the books give

- **The roads are travelled, but quietly.**
  - Book One: "Nobody had heard singing on the Greenroot road in two years. Nobody had heard singing anywhere — aloud, in the open, in daylight — and lived."
  - Hounds watch the tree-line on both sides of the road, and "they had come to the singing the way they always came to singing".
  - The game's own Phase 79 line, approved 13 Nov: "You keep a fire small on this road. A big one says come and look."
- **Carters.** Oakhaven's taproom is "carters and quarrymen mostly" (Book One). The Consortium came "up the Greenroot road with forty wagons of grain" in 413. The mail-cart is on the road (Phase 130).
- **Timber.** Stillwater Landing is "where Reach timber leaves for Fortis and where Cantabile broadsheets come in. The lockkeeper is bribable and sells the same information to six parties" (Vol II).
- **The fourth milestone.** Book Four has a hay-barn at the fourth milestone of the Greenroot road. The game only names it in a traveller's line; the barn is not built.
- **What stays out** (Phase 128): no refugees, no returners, no Church column, no wayside graves, no snow. All of those come later in the books.
- **The drove road** is the game's own (Phases 83 and 113). Wethercombe's Bellwether once saw "eight hundred sheep a fair-day" (Phase 22).

## 2. What was built (`js/people148.js`)

All seven stretches already have people from earlier phases: the turf-cutter, the packman, the antiquarian, the runner, the gauger and the lengthsman. This phase adds:

| Stretch | By day | At night |
|---|---|---|
| The Greenroot road: the Long Common | 10 (8 walking) | 2 at the carters' halt |
| The Greenroot road: the middle stretch | 9 (7 walking) | 2 |
| The Greenroot road: Greenroot Wood | 8 (6 walking) | 2 |
| The Flume road: the Stride | 6 (3 walking) | 2 at the timber wagon |
| The Flume road: the Pound Stair | 7 (5 walking) | 2 |
| The drove road: the Grey Wethers | 6 (4 walking) | 2 with the ewes |
| The drove road: the Hundred Hollows | 6 (4 walking) | 2 with the ewes |

The people are:
- **Travellers on foot**, in twos or alone.
- **Carters at a halt** on the verge: the cart with its load roped under a tarpaulin, a small fire in a ring of stones, and a bedroll for each carter.
- **On the Flume road, timber wagons** of iron-bough going down to the Landing.
- **On the drove road, drovers** resting with a few ewes on the verge, on their way up to Wethercombe.

**Housing.** By night the walkers have gone in. Only the halts' people stay on the road, at the small fire, one bedroll each.

**Kept away from the danger.** Nobody stands within ten cells of a hound or a drone, and nobody walks within eight. Where a planned stretch was too close, its walkers go to the nearest safe stretch of the same road.

**Talk** [PROPOSED]. By day they talk low:
- **The Greenroot road:**
  - "keep it low. Low. They come to a voice on this road, not to feet"
  - "the fourth milestone has a hay-barn. We sleep there and not before"
  - "small fire tonight. A big one says come and look"
  - "Greenroot's shut up. Doors latched in the day"
- **The Flume road:**
  - "timber for the Landing, and the Landing sends it on to Fortis"
  - "the lockkeeper wants paying twice: once to open, once to forget he did"
  - "don't hum by the gates. The wood remembers a note"
- **The drove road:**
  - "forty ewes and a lame one, up to Wethercombe"
  - "you don't whistle the dog on this road"
  - "eight hundred a fair-day, my father drove. Forty's a fair-day now"

At night nobody talks. They are asleep by the fire, or awake with a hand up for quiet: "Sit if you like. Don't talk."

All the lines have their French. Three new kinds of person (a traveller, a carter, a timber-carter) take the townsman's portrait, so `own124`'s count is now 286.

## 3. Found on the way

`people148`'s check of the words the Watch does not say flagged a drove line that named "the Hollows", and its French, *Creux*. That line now says "the pits", in French *fosses*.

## 4. Checks

`test/roads152.test.js` has 10 checks. It checks that on all seven stretches:
- people are walking and at a halt by day;
- at night only the halts are left, each person with a bedroll by a small fire;
- nobody stands or walks near a hound or a drone;
- they talk of their own road by day, and not at all at night;
- nobody is saved.

These suites also pass: people148, own124, housing151, village150, road79, road79b, roads86, roads128, roads15, drove83, flume83, fold113, life60, mounts84, owed130, text121, strangers125 and story-i18n.

## 5. Ruled 7 December 2026

The owner: "I accept your proposals." These items, all [PROPOSED] when built, are **approved**:
- who is on each road;
- the halts and their carts, timber wagons and ewes;
- every new line.
