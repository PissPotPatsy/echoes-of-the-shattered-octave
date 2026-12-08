# Phase 167: saves and the lived-in rooms (record)

Built 8 Dec 2026, while the owner slept. This is the roadmap's R7 item "Saves: saves from earlier builds still load", checked against everything Phases 160 to 166 changed in rooms.

**Skills used:** octave-phase-cycle (solo); diagnosing-bugs (a failing check first, then the fix).

**What a save keeps.** js/game.js keeps the x, y, hit points, dead, hidden, state, name, solid, home and passive of each map's own entities (those below its `baseCount`). It keeps other entities only when they are not transient.
- **Safe already:** everything the rooms add (furniture you can bump into, windows, window lights, sitters, chimneys, stacks) is transient. The furniture and windows hide old pictures by a renderer-side map, not by `hidden`. A cold hearth's picture is a sprite, which is not saved.

**One fault, found and fixed.**
- Phase 162 moves two of a room's own things into its window while you are there: the chandler's diving-helm ("in the window", Book Two), and Marrin Tace's window sign.
- A save made in one of those rooms recorded them where they stood. With the switch later off, the helm would have stayed in the window for good.
- Now `snapshotGame` is wrapped: for the snapshot, every such thing goes back to its own place, and it returns to the window after.

**Test: `test/saves167.test.js` (9 checks).**
- The four saves made on the Phase 123 build (`test/fixtures/p123-oldsaves.json.gz`: at the mast, the gate shut, after the Greening, aboard) each load.
- From each, all 59 lived-in rooms can be walked into, dressed, with their own entity counts unchanged.
- A save made in the chandler's records the helm at its own place (9.6, 2.0) and leaves it in the window. It loads back in the room, dressed, with the helm in the window again.
- Nothing the rooms add is saved. A cold hearth's picture is not saved. No page errors.

**Still open (R7):** saves from builds older than Phase 123. No fixture exists for them.
