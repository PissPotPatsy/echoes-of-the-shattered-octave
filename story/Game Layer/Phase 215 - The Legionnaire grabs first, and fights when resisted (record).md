# Phase 215: the Legionnaire grabs first, and fights when resisted (record)

**Date:** 22 Dec 2026. **Branch:** `p215-grab-first`.

**The ask.** The owner wrote on 22 Dec at 19:29 (`Rulings of 22 Dec 2026.md`, "Later in the evening"): "yes grab a should be his first move but if the player resists then yeah he can attack". He was answering the open decision of Phase 203: whether the seize returns. Phase 205 had made an unprovoked Legionnaire seize, but only a blow provoked it, so a player who wrenched free was seized again and again.

## What changed

- **The grab is still its first move.** An unprovoked Legionnaire takes you by the arms (Phase 205: no harm, you cannot step or swing, each swing or step is a struggle).
- **Resisted, it fights.** From then on its blows are the halberd's, as when it is attacked, and a save keeps this. Resisting is (the owner confirmed it at 19:40: "yeah I suppose that beaking free and parying count as resisting"):
  - wrenching free of its hold (it reels a moment, as before, and then attacks);
  - turning its seize aside with a timed parry.

  Already held, a parry turns nothing aside: it is no way out of the hold, and provokes nothing.
- **Not resisted, it grabs again.** If the hold runs out, its bell sounds the alarm and it lets go, as before. That provokes nothing, so its next blow is another grab.
- **Co-op.** The same holds for the guest's traveller on the host's page: the partner wrenching free provokes it, and so does the partner's guard (a 0.6 s block that halves a blow) turning a seize aside before it takes hold. A partner already held escapes only by struggling. The guest's page sees him provoked through the foe's state the host already sends (Phase 205).

## What the books say

- Book One (manuscript l.1851 to 1855; Phase 205's lore brief): "It raised its hands — long pewter gauntlets, slowly, with that small sound of oiled joints — and came toward him to take him by the arms". A Legionnaire takes first, which Phase 205 already followed.
- Nothing in the books has a Legionnaire turn to its halberd when resisted. That is the owner's ruling, and so is how resisting is read (19:40).

## How it works

`js/seize205.js` (v4):
- `release('free')` marks the Legionnaire provoked (`e.p205prov = true`), for the player's hold and for the partner's.
- The two parry paths (the player's parry window and the partner's guard) mark it provoked as they turn the seize aside. Both are now checked after "already held", so a parry or a guard while held frees no one (a reviewer's find).
- `js/game.js`: `p205prov` is saved with the map's foes (`ENT_FIELDS`), only as `true`, so a resisted Legionnaire is still resisted after a load.
- The Options hint says "until it is attacked or resisted".
- Otherwise the numbers are unchanged (a hold of 1.6 s, the struggle, the alarm), no `Math.random`, the same Options row ("Legionnaires: Seize first / Strike").

## Tests

`test/seize205.test.js` has two new page checks (11 in all), and one older check grew:
- resisted, it fights: wrenched free, its next blow is the halberd's and it does not seize again; a parry (through the game's own `triggerBlock`) turns the seize aside and provokes it; held, a parry frees no one and provokes nothing; a save keeps a resisted one resisted;
- not resisted (the hold runs out and the bell sounds), it is not provoked and seizes again;
- (the co-op check) the partner wrenching free provokes it.

These suites were run in a browser against this branch, all green: seize205 (11), moves203 (22), strike200 (20), partner19 (20), together19 (36), order158 (12), creature-life and height-combat (the suites `tools/dev/suites-for.sh` names for `js/seize205.js`). After the reviewers' fixes (which touch `js/game.js`'s save fields), seize205 (11), saves167 (9), sync19 (75), together19 (36), partner19 (20), moves203 (22), strike200 (20) and order158 (12) were run again, all green.

## Skills used

- `octave-phase-cycle`: the loop, the record, Vol VIII, the README and the ROADMAP.
- `tdd`: the checks on what the player sees: its next blow.
- `code-review`: the two reviewers before the merge.

## The owner's open decisions

None: how resisting is read was ruled at 19:40.
