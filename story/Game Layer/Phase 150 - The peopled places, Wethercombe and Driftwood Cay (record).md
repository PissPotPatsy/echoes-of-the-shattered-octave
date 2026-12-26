# Phase 150: the peopled places, part three: Wethercombe, Driftwood Cay and the Low Rings (record)

7 December 2026. The owner approved Phase 149 and said "proceed". This is the third line of the peopling pass (Phase 148's measure), built under the owner's rule of 7 December: "nothing boring, bring life where there should be life, unless specified no empty areas and buildings and houses can have several rooms, hallways, cellars, walls and doors if it makes sense for that area."

## 1. What the books give

**Wethercombe.** The books have no Wethercombe. Phase 22 built it as the "farmsteads, barns and orchards round Oakhaven" that are painted on Oakhaven's skyline, and the owner ruled that country into the game (Vol VIII, §Wethercombe and the Sheep-Walk). So everything in it is **[PROPOSED]**, as Wethercombe itself is. The game's date is Harvestmonth 419, so it is apple harvest and the stooks are out. The pylon's ground south of the fold belongs to the hounds (Phase 22), and nobody stands there.

**Driftwood Cay.**
- Hesper's people take in orphans of the wrecks, and have done since the Screaming Year (Book Two, Part One, ch. 1, line 342).
- In the game, Hesper says she has "nine children at supper tonight" (Phase 17).
- Book Four (Part One, line 682) sees the Cay from the sea: a long low island of grey rock and grey scrub, with its burial ground. The game's date never reaches Book Four, and nothing here takes anything from it.

**The Low Rings.** This is Oakhaven's lower town. It flooded when the Flume began to over-pump, and people left it (Vol II; Vol VIII, Phase 16). It is **left empty** because the books leave it empty. The test checks that no one is placed there.

## 2. What was built

**Wethercombe (`js/people148.js`, dressCombe), about 22 people.**
- **The orchard:** eight pickers at the trees, a ladder carried between the rows, a picker with a basket, and two children after the windfalls.
- **The barn:** a man and a girl at the stooks, and two people at the barn door.
- **The Bellwether's yard:** drovers in off the road, one of them at the trough.
- **The farmyard:** a woman and a child by the Hursts' house, and a drover coming down the drove-road from the stile.
- **The fold:** a neighbour leaning on the wall with the Farrants.
- Everyone goes home at night, except the drovers, who stay at the inn.

**The Bellwether (dressBellwether).** Six drovers and farmers sit at the tables.

**The Hursts' farmhouse (`js/homes150.js`)** [PROPOSED]. Phase 29 built the farmhouse as one room with a hearth, a table, a lamp and Mother Hurst. It is now furnished:
- the Hursts' bed and a narrow bed;
- a linen chest;
- sacks of meal and a crate of turnips by the hearth;
- a butter churn and a basket of mending;
- a small window on the yard.

**Steps down to the apple cellar.** From the farmhouse, steps cut into the chalk lead down to the apple cellar (`p150_farmcellar`):
- apples racked in rows on slatted shelves, not touching;
- the cider barrels;
- a child sent down for apples.

The first try built a second farmhouse beside the Hursts'. It was removed, because Phase 29's farmhouse is the one.

**Driftwood Cay (dressCay).**
- **By day:** the children are out on the Cay, round the house and the wash-line, and one is always running. They are never on the burying-ground's hooks.
- **A carer** hangs washing at the line.
- **By night:** they are all indoors.

**Hesper's orphan-house (`js/homes150.js`, `p150_orphans`)** [PROPOSED]. The Cay's orphan-house door now opens, on a house of four rooms:
- **the passage**, with boots by the wall in a row from big to small;
- **the kitchen**, with the long table, the pot and the hearth;
- **the children's room**, with nine cots;
- **the carers' room.**

From the kitchen, steps lead down into a rock cellar (`p150_orphcellar`), where the salt-fish is kept.
- **By night:** six children sit at supper, and two more are in their cots.
- **By day:** a little one and a sick one stay at home.
- **Carers:** one is at the pot, and another is in the carers' room by night. A carer goes down to the cellar for the salt-fish.

**Talking to them.** Every line below is [PROPOSED].
- **Wethercombe:**
  - "a ladder for the high ones, and don't bruise them. A bruised apple is a cider apple"
  - "stook it in sixes, not fives"
  - "the bleating's at the hedge again, after dark. Don't go to the hedge after dark"
- **The Bellwether:**
  - "this is last year's cider. This year's is still on the trees"
  - "mutton six ways"
- **The Cay's children:**
  - "Hesper says count the gulls and come in when you get to a hundred. I've got to forty-one twice"
  - "my da's ship was the Gannet. Was. Hesper says say was. It helps, she says"
  - "don't step on the hooks. You never ever step on the hooks"
- **The carers:** "nine for supper, two that won't sit, one that won't stop singing, and that's a good night"

All the lines have their French.

## 3. Repairs found on the way

**The Weeping Canopy's finger-posts.** Phase 146's ways (the Court, the Willow Walks, the Plaza and the Cordon) were added to Phase 82b's list of eight finger-posts. These posts were never placed, because the Canopy's maps are built after `js/bearings82b.js` places its own. `js/homes150.js` now places them once those maps exist. Phase 84's milestones beside them (`js/mounts84.js`) now go post by post, not map by map. A post placed later gets its milestone, and no post gets two.

**Still failing on main.** `cantabile17` fails there ("the extra never touches a Book One flag: p13_birth"). It comes from Phase 13, not this work.

## 4. Checks

`test/village150.test.js` has 18 checks. It covers:
- the crowds in the Combe, the Bellwether, the Cay and the orphan-house, by day and by night;
- the farmhouse's furniture and its steps to the cellar;
- the orphan-house's rooms, door and cellar;
- the posts and milestones of the Canopy;
- the Low Rings left empty;
- every line's French.

These suites also pass: bearings82b (33), mounts84, willows146, cordon146, canopy146, memories146, people148, sol149, r4thin29, sheepwalk22, own124, text121, mast123, strangers125, story-i18n, flume16, hanger22 and drove83.

## 5. Ruled 7 December 2026

The owner: "I accept proposals." These items, all [PROPOSED] when built, are **approved**:
- every villager's, drover's, child's and carer's line;
- who stands where;
- the Hursts' furniture and the apple cellar;
- the orphan-house's four rooms, nine cots and rock cellar;
- the words on the eight new finger-posts for the Canopy's ways.
