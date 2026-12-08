# Phase 154: fireplaces that bounced and things that floated (record)

7 December 2026. The owner: "ive noticed that fireplaces bounce and objects float so run a game wide check and fix those issues please."

## 1. What the check found

**The fireplaces.** `js/anim.js` stretched every fire's whole picture up and down about eleven times a second, by up to 8%. That covered:
- the hearth (stone chimney and all);
- the campfire's stones and logs;
- braziers and torches;
- the Wethercombe beacon.

The flames inside the picture were already animated in four frames. The stretch moved everything else too, and that was the bounce.

**The floating.** Every placed thing in every map was measured: each decoration and each item, against the ground under its foot and against its own picture. Two kinds of floating turned up:
- **On slopes.** A thing stands at the ground's height under its middle. Where the ground falls away under one side of it, that side hangs in the air. 1,670 things did this by more than a sixteenth of a step. They were mostly oaks, beeches, haws, thorns, yews and grass tufts on the hills of the Hanger, Wethercombe, the Deep Woods and the Downs, the worst by nearly half a step. A few Grey Wethers, rocks, tents, signposts and lamp-posts did it too.
- **Pictures with air under them.** Seventeen pictures end a few pixels above their own foot, so they stood on air wherever they were placed: the fallen logs, pews, the depot's safe, the Kestrel's map-table, helm, board, hatch and mast, the vestry cabinet, the cold stove, the winch and the chain-ends of the Anchorage, the trolleys and the cart on the Wall, the tins, the trough, and the Landing's traps.

## 2. What was fixed

**The fires.** A hearth, a campfire, a brazier, a torch and a beacon keep their height now. Only their flames move, and their light flickers. Only a picture that is nothing but flame (Phase 12's flames) may still breathe a little.

**On slopes** (`js/settle154.js`). Each such thing is set down to the lowest ground under its foot, so it stands into the slope the way a real tree or stone roots into it. 1,496 are settled at every build, and grass tufts are settled as they are laid.

Some things are left alone:
- things on a fall of more than half a step: a terrace's edge or a drop, where they are meant to stand on the high side (the Anchorage's rails and the Tiers' chain-posts among them);
- things already given a height of their own;
- the crowds' people and props;
- things that hang by design: lamps, lanterns, windows, signs on walls, bells on hooks, washing, nets, hammocks, chains, boats on water, the sheaf-figure on the gate.

**The pictures with air under them.** Each of the seventeen is lowered by exactly its empty rows (its own `dy`), so it stands on its foot. Pictures meant to hang (lanterns, hooks, windows, wall-boards, hammocks, sap-marks on a trunk) are not on the list.

## 3. Checks

`test/settle154.test.js` has 8 checks. It checks:
- the hearth, campfire, brazier and torch keep their height while their light flickers;
- across every map, nothing standing hangs over falling ground of less than half a step;
- the seventeen pictures stand on their foot;
- the result is the same every build.

These suites also pass: access, build135, companions, creature-life, deepsky113, far14, flourish11, folk14, hanger22, props14, road79, road79b, roofs116, rooms137, school96, scenery, smalllife, surfaces, telegraphs, tip113, townsfolk, cinema14, sheepwalk22, drove83, light21 and visual.

## 4. For the owner

Nothing here is invented text: no new line, name or event.
