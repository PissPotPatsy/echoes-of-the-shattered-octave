# Phase 136: the trees grown on arrival (record, 4 Dec 2026)

The owner, 4 December, after Phase 135: the halfway step towards building each place only when it is first entered, "I think that's the route I want to take lets proceed". Measured before building, the step proved smaller than first said: Phase 135 had already made the grass and the scenery cheap (holding both back saved about 0.17 s of a 3.1 s build on the machine slowed four times, inside the noise). The owner then chose **the trees only**, the one part that could be held back without anything a player sees changing.

## What changed

`js/trees83.js` grew every tree in the world (its height and shape, and drew the shapes' pictures) while the world was built. Now nothing is grown then. Each place's trees are grown the first time the place is entered, just before its picture is set, by `TREES83.ensure` from `loadMap`. A tree's size depends only on the walls round it, so the sizes are the ones the build gave, with one difference, and that one is a mend: where a later part of the build put a wall up beside a tree after it had grown, the tree now keeps clear of it. Today that is Greenroot's two oaks beside the first shut house (Phase 130), the fault `test/trees83` found (also mended on its own in the branch of the failing suites; the two agree tree for tree).

## Checked

- **Every place with trees, tree for tree** (height, shape and scale), Phase 135 against this branch after each place is entered: 33 of 34 the same to the last digit; Greenroot differs in exactly the two oaks above.
- `test/trees136.test.js` (new, 9 of 9): the build grows nothing; a new game grows only its first place; walking into the beech hanger grows its 611 trees before its picture is set, once, to the sizes a fresh world gives; the switch still puts them back; a loaded save shows its place grown.
- Run with the machine's own Playwright: `trees83` 31/31 (its wall check green), `edges107`, `greening14`, `sidequests`, `skies14`, `build135`, `lateart`, `sync19`, `drove83`, `hanger22`, `road79b`, `owed130` all green.
- The places shown without `loadMap` (`js/sync19.js`, `js/partner19.js`, the rail, the Rift wall, the tip, the mods' preview) re-show the place already stood in, or a mod's own map, which was never grown before either.

## Measured (machine slowed four times, quiet, alternating, the machine's own Playwright)

| | Phase 135 | Phase 136 |
|---|---|---|
| The world's cold build, median of 5 | 2.73 s | 2.54 s |
| Starting a new game (plus 2 s of play), median of 3 | 10.8 s | 10.8 s |

The build is 0.2 s quicker, and that is lost in the run-to-run spread of the whole start (a second either way). **The first time a place is entered** it now grows its own trees: Whisper-Grove 0.2 s, Oakhaven 0.1 s, every other place under 0.05 s, on the slowed machine. The gain is small; what it buys for good is that a tree is always grown against its place's finished walls.

## Left, and noted for later

- Holding back the grass, reeds and scenery props: about 0.17 s, and their places would shift; not done (the owner's choice).
- **The full step, each place built only when first entered** (the owner's note of 4 Dec, in the HANDOVER): saves that find things by name, with a converter for older saves; the 77 files that add to the world reworked; the whole-world readers taught to wait. Its own phase.

## Files

`js/trees83.js`, `test/trees136.test.js` (new), `index.html` (one version mark), `sw.js`, Vol VIII, HANDOVER, ROADMAP.
