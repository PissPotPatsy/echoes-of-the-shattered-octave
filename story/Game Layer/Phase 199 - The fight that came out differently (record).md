# Phase 199: the fight that came out differently (record)

14 December 2026. Fable 5.2. Branch `polish-02-partner19`. The polish run, Stage 1, the first of its four items (`HANDOVER.md` §3 A1), and one more found on the way.

Skills used: `octave-phase-cycle`, `mattpocock-skills:diagnosing-bugs` (the loop first, then the cause), `mattpocock-skills:code-review` before the merge.

## What was wrong

`test/partner19`'s single-player check plays one seeded fight (a legionnaire, a hound and a proctor in the clearing, 360 steps, a swing every twelfth) on a page with co-op loaded and on a page without, and expects the same fight. "Some pages kill the legionnaire and some don't." It failed 2 of 5 on `main` and 4 of 5 on Phase 195's branch.

## The loop

`tools/dev/trace-diff.js` (new, kept). It boots N pages exactly as the suite does, plays the suite's own fight on each, and records at every step the state, the number of `Math.random` draws and where each draw came from (the two frames above it). It prints the first step at which two pages part and the first draw that differs.

On `main`, six runs: 1 of 4, 2 of 4, 0 of 4, 0 of 6, 1 of 6 and 1 of 6 pages killed the legionnaire. The first runs showed the ambient-sound timer firing at a different step on each page (steps 95 and 98). In the last two, compared on the fight alone, both partings were the same:

```
page 0 and page 2 part at step 96  draws 2 against 4
   legionnaire,22,0,chase  /  legionnaire,16,0,chase
   first differing draw: #0
     page 0: game.js:746<sidequests.js:821          (the swing's hit roll)
     page 2: upgrades.js:1544<upgrades.js:1876      (the ambient-sound timer)
```

## The cause

`tickAmbient` in `js/upgrades.js` plays a bird or a rat every 5 to 13 seconds. Its timer, `UPG._ambT`, is never saved and never reset: it runs down by however many frames the page drew while it booted. When it fired, it took two draws from `Math.random` inside `update`, before anything else that step. The suite re-seeds every step, so on most steps that changed nothing. On a step that also held a swing (every twelfth), the swing's hit roll and damage got the third and fourth numbers of the step instead of the first two. A different blow landed, and from there a different fight.

So it was never frame timing in the fight, and Phase 195 did not raise the rate: the samples were small. It was a sound drawing from the fight's stream at a moment set by the wall clock.

In play this broke the rule that the fight is deterministic, though nobody could have seen it: a bird call changed the next blow.

## The fix

`js/upgrades.js`: the ambient sounds draw from a small stream of their own (`soundRnd`, xorshift32, a fixed seed, never `Math.random`, never the clock). The old rain-patter timer beside it drew the same way and was moved to the same stream, though `js/weather.js` has made that path unreachable since Phase 183.

The order of the game's own draws is unchanged wherever a step held no ambient sound. Where one did, the fight now gets the numbers it would have had without the sound. No recorded trace in the suites needed re-recording.

## The second fault, found on the way: `test/arms12`

`arms12` was green in Phase 185 and red on `main` today (2 of 47): "the seeded fight repeats exactly" and "switches on … identical to switches off". The same tool, pointed at two runs on one page:

- **The world moved between runs.** The hour (`G.tod`) advances and the clearing's people walk. In one run a walker stood in the proctor's way (one more draw: the sidestep at `game.js:600`); in the next, nobody did. Each run now starts from one saved world (`restoreGame`), and the two runs are identical.
- **The second check's premise was wrong.** It said a short sword and buckler was gear the three switches could not touch. But a guard raised and a swing inside its 0.55 s is a shield bash whenever a foe is in the shield's reach (`js/arms12.js:280`). The old fight happened never to have a foe in reach at step 120. The check is now two: with the bash switch off the fight is identical; with all three on it may differ only if a bash was thrown (one is).

These are faults in the test. The game's rule is as Phase 12 built it.

## Also seen, not yet traced

- **A drover who is there on some pages and not on others** (`p150_drover`, a `p150_farmwife`, in the clearing at 18.2, 34.4) after the first step from the same save. He did not touch the fight. A person whose presence depends on how the page booted breaks "the guest sees what the host sees", and may be kin to `mast123`'s hound count. Traced with the next Stage 1 item.

## Tests

- `test/ambient199.test.js` (new, 2 checks): with the ambient timer about to fire in a step, the draws inside `update`, the total draws, the legionnaire's health and the player's are the same as with the timer far off. Red before the fix ("draws inside update: 1 with the sound, 0 without"), green after.
- `tools/dev/trace-diff.js` after the fix: 6 pages × 3 runs, and 4 pages mixed (co-op loaded and not): every page the same, draw counts included.
- `test/partner19`: **19 of 19, ten runs in a row, alone** (54 s each).
- `test/arms12`: 47 of 47, three runs in a row.
- The suites the change can reach (`tools/dev/suites-for.sh -f js/upgrades.js`, plus `sync19` and `mast123`): see the pull request.

## Files

`js/upgrades.js` (v36), `index.html`, `sw.js`, `test/ambient199.test.js`, `test/arms12.test.js`, `tools/dev/trace-diff.js`, this record, Vol VIII.

## Still open in Stage 1

`mast123` (the hound count at the mast), `sync19` (load timing), `kit12` (memory beside another browser), and the drover above. Each is to have its cause written down and ten green runs alone.
