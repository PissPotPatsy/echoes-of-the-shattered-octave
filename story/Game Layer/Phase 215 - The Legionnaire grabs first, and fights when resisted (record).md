# Phase 215: the Legionnaire grabs first, and fights when resisted (record)

**Date:** 22 Dec 2026. **Branch:** `p215-grab-first`.

**The ask.** The owner wrote on 22 Dec at 19:29 (`Rulings of 22 Dec 2026.md`, "Later in the evening"): "yes grab a should be his first move but if the player resists then yeah he can attack". He was answering the open decision of Phase 203: whether the seize returns. Phase 205 had made an unprovoked Legionnaire seize, but only a blow provoked it, so a player who wrenched free was seized again and again.

## What changed

- **The grab is still his first move.** An unprovoked Legionnaire takes you by the arms (Phase 205: no harm, you cannot step or swing, each swing or step is a struggle).
- **Resisted, he fights.** From then on his blows are the halberd's, as when he is attacked. Resisting is read as [PROPOSED]:
  - wrenching free of his hold (he reels a moment, as before, and then attacks);
  - turning his seize aside with a timed parry.
- **Not resisted, he grabs again.** If the hold runs out, his bell sounds the alarm and he lets go, as before. That provokes nothing, so his next blow is another grab.
- **Co-op.** The same holds for the guest's traveller on the host's page: the partner wrenching free, or its guard turning the seize aside, provokes him. The guest's page sees him provoked through the foe's state the host already sends (Phase 205).

## What the books say

- Book One (manuscript l.1851 to 1855; Phase 205's lore brief): "It raised its hands — long pewter gauntlets, slowly, with that small sound of oiled joints — and came toward him to take him by the arms". A Legionnaire takes first, which Phase 205 already followed.
- Nothing in the books has a Legionnaire turn to its halberd when resisted. That is the owner's ruling, and how resisting is read is [PROPOSED].

## How it works

`js/seize205.js` (v4):
- `release('free')` marks the Legionnaire provoked (`e.p205prov = true`), for the player's hold and for the partner's.
- The two parry paths (the player's parry window and the partner's guard) mark it provoked as they turn the seize aside.
- Nothing else changes: the same rule numbers (a hold of 1.6 s, the struggle, the alarm), no `Math.random`, the same Options row ("Legionnaires: Seize first / Strike").

## Tests

`test/seize205.test.js` has two new page checks (11 in all):
- resisted, it fights: wrenched free, its next blow is the halberd's and it does not seize again; a parry provokes it too;
- not resisted (the hold runs out and the bell sounds), it is not provoked and seizes again.

These suites were run in a browser against this branch, all green: seize205 (11), moves203 (22), strike200 (20), partner19 (20), together19 (36), order158 (12), creature-life and height-combat (the suites `tools/dev/suites-for.sh` names for `js/seize205.js`).

## Skills used

- `octave-phase-cycle`: the loop, the record, Vol VIII, the README and the ROADMAP.
- `tdd`: the two checks at the seam the player meets (what his next blow is).
- `code-review`: the two reviewers before the merge.

## The owner's open decisions

- How resisting is read (wrenching free, or a parry) [PROPOSED].
