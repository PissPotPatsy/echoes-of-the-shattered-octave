# Phase 216: one fight, "As before" removed (record)

**Date:** 22 Dec 2026. **Branch:** `p216-one-fight`.

**The ask.** The owner wrote on 22 Dec at 19:40 (`Rulings of 22 Dec 2026.md`, "At 19:40"): "remove the as before option". Since Phase 200 the fight had a switch in Options → Graphics & access, "Combat: New / As before". Phase 205 made New the default and left As before in place until he said otherwise (roadmap C13).

## What changed

- **One fight.** The Options row "Combat: New / As before" is gone. Blows land at the strike after a wind-up, with weight (Phase 200), for everyone. Two blades, the shield bash and Songs keep their own timing, as they did under New.
- **An old choice is dropped.** A player who chose As before in an earlier version gets the new fight all the same. The old setting (`echoes-strike200` in the browser's storage) is removed when the game starts.
- **For tests only.** Some suites check something else (a light, a trap, a law, a shop) with a blow decided the instant it is thrown, and the new fight's timing is checked in `test/strike200.test.js`. These suites still turn the new fight off, now through a key only tests set (`echoes-strike200-test`) or through `STRIKE200.setOn(false)`. No player can reach either.

## What the books say

Nothing; the fight's timing is the game's own (Phase 200).

## How it works

`js/strike200.js` (v5):
- `load()` removes the old key and reads only the test key.
- The Options row (`appendRows`) and its wiring are gone, with the row's strings.
- Everything else is unchanged.

21 suites' setup scripts now use the test key in place of the old one: 18 set it to turn the new fight off, and strike200, moves203 and seize205 clear it. They are listed with the results below.

## Tests

`test/strike200.test.js`: the check that the Options row switched the fight is replaced by one that checks there is no Combat row in Options (the row Figures kept its own "As before" until Phase 217 removed it). A page whose storage holds an old "As before" choice starts with the new fight, and the old choice is gone.

These suites were run in a browser against this branch: strike200 (20), the 20 others whose setup changed (ambient199, cliffs96, flume16, gear114d, gear201, height-combat, hud11, kit12, law, look10, moves203, parish, partner19, props14, rift100, rigging12, seize205, sidequests, telegraphs and howe79) and order158, all green but howe79. howe79 is red, as it is on main (Stage 1's list: the Old Cantor's Staff is no longer the quietest long weapon), not this phase's. strike200's new check first failed because other Options rows (Figures) keep their own "As before"; it was narrowed to the Combat row and is green.

## What is left of C13

Teaching the suites that still turn the new fight off its timing, so that none needs the test switch. It is test work and changes nothing a player sees. It stays on the roadmap.

## Skills used

- `octave-phase-cycle`: the loop, the record, Vol VIII, the README and the ROADMAP.
- `tdd`: the check of what a player meets (no row, an old choice dropped).
- `code-review`: the two reviewers before the merge.

## The owner's open decisions

None.
