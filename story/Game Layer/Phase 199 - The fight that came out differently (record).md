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

`tickAmbient` in `js/upgrades.js` plays a bird or a rat every 5 to 13 seconds. Its timer, `UPG._ambT`, is never saved and never reset: it runs down by however many frames the page drew while it booted. When it fired, it took one draw from `Math.random` (a bird, by day) or two (a rat, by night, in rain or underground), inside `update`, after the game's own step and before the swing the suite makes next. The suite re-seeds every step, so on most steps that changed nothing. On a step that also held a swing (every twelfth), the swing's hit roll and damage got later numbers than they should have. A different blow landed, and from there a different fight.

So it was never frame timing in the fight, and Phase 195 did not raise the rate: the samples were small. It was a sound drawing from the fight's stream at a moment set by the wall clock.

In play this broke the rule that the fight is deterministic, though nobody could have seen it: a bird call changed the next blow.

## The fix

`js/upgrades.js`: the ambient sounds draw from a small stream of their own (`soundRnd`, xorshift32, a fixed seed, never `Math.random`, never the clock). The old rain-patter timer beside it drew the same way and was moved to the same stream, though that path has been unreachable since `js/weather.js` took over the weather.

`js/cantabile17.js` (found by the standards review): Port Cantabile's chimes and gulls, and the cay's grave-chimes, drew from `Math.random` inside the step the same way, and only while sound was running, so a traveller with sound on got different numbers for the next blow than one with it off. They have their own stream too.

What a player hears is unchanged: the same sounds, as often, by the same rules of day, night and rain.

**What this does to the game's own draws.** No draw is added or reordered; one or two leave the shared stream each time a sound fires. So:
- a test that re-seeds every step (`partner19`, `arms12`) changes only on a step where a sound fired, and there it now gets the numbers it would have had without the sound;
- a test that seeds once and runs on gets different numbers after the first sound than it did before. Those runs already depended on when the sound fell. No suite the change reaches needed re-recording (list below);
- in play nothing is seeded, and nothing can be seen.

This keeps the rule's intent (the fight's numbers belong to the fight). It is not the rule's letter: an old rule's draws did move out of the stream. Said here so the owner can see it.

## The second fault, found on the way: `test/arms12`

`arms12` was green in Phase 185 and red on `main` today (2 of 47): "the seeded fight repeats exactly" and "switches on … identical to switches off". The same tool, pointed at two runs on one page:

- **The world moved between runs.** The hour (`G.tod`) advances and the clearing's people walk. In one run a walker stood in the proctor's way (one more draw: the sidestep at `game.js:600`); in the next, nobody did. Each run now starts from one saved world (`restoreGame`), and the two runs are identical.
- **The second check's premise was wrong.** It said a short sword and buckler was gear the three switches could not touch. But a guard raised and a swing inside its 0.55 s is a shield bash whenever a foe is in the shield's reach (`js/arms12.js:280`). The old fight happened never to have a foe in reach at step 120. The check is now two: with the bash switch off the fight is identical; with all three on it must be identical up to the bash, and exactly one is thrown.

These are faults in the test. The game's rule is as Phase 12 built it.

## Also seen, not yet traced

- **A drover who is there on some pages and not on others** (`p150_drover`, a `p150_farmwife`, in the clearing at 18.2, 34.4) after the first step from the same save. He did not touch the fight. A person whose presence depends on how the page booted breaks "the guest sees what the host sees", and may be kin to `mast123`'s hound count. Traced with the next Stage 1 item.

## Tests

- `test/ambient199.test.js` (new, 3 checks): by day (the bird) and by night (the rat), with the ambient timer about to fire in a step, the draws inside `update`, the total draws, the legionnaire's health and the player's are the same as with the timer far off, and the swing is shown to have rolled. Against `main` it is red ("draws inside update: 1 with the sound, 0 without" by day, "2 … 0" by night); on the branch, green.
- `tools/dev/trace-diff.js` after the fix: 6 pages × 3 runs, and 4 pages mixed (co-op loaded and not): every page the same, draw counts included.
- `test/partner19`: **19 of 19, ten runs in a row, alone** (54 s each).
- `test/arms12`: 47 of 47, three runs in a row, before the review's fixes and again after. The bash check now says: nothing differs before sample 10 (step 120, the first swing after the guard goes up), and exactly one bash is thrown.
- After the review's fixes: `cantabile17` 40 of 40; `partner19` 19 of 19 twice more.
- The suites the change can reach (`tools/dev/suites-for.sh -f js/upgrades.js js/cantabile17.js`, plus `sync19` and `mast123`), all green on the branch: `books`, `callings127`, `epigraphs73`, `hud11`, `kit12` (75), `library26`, `order158`, `phase1-integration`, `r2canon27`, `r3narrow28`, `security`, `story-i18n`, `touches75`, `sync19` (74), `mast123` (67), `cantabile17`, `life64`, `mutton101`, `skin124`, `sounds138`. `kestrel16` exits 0 with no PASS lines (it prints its own format).

## Files

`js/upgrades.js` (v36), `js/cantabile17.js` (v8), `tools/dev/browser.sh`, `tools/dev/one-browser.sh`, `tools/dev/baseline-cams.js`, `index.html`, `sw.js`, `test/ambient199.test.js`, `test/arms12.test.js`, `tools/dev/trace-diff.js`, this record, Vol VIII.

## The code review (two reviewers, standards and spec)

No must-fix. One fix list, all applied: the night (rat) case and a proof that the swing rolled in `ambient199`; the bash check in `arms12` made exact; the harbour's sounds; `one-browser.sh` no longer deadlocks on a script that calls `browser.sh`; the baseline cameras now start every shot from one saved world with one seed, so people stand in the same places before and after; this record's wording on how many draws, when, and what moves.

Seen by the review and left: `js/weather.js:131, 142` (thunder and its flash draw from `Math.random`), reached only with the Phase 183 weather switched off.

## Still open in Stage 1

`mast123` (the hound count at the mast), `sync19` (load timing), `kit12` (memory beside another browser), and the drover above. Each is to have its cause written down and ten green runs alone.
