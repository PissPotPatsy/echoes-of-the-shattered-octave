# Phase 204: arms in front, and co-op sees as far as you do (record)

20 December 2026. Branch `p204-arms`. Rulings: `Rulings of 20 Dec 2026.md`.

## The Legionnaire's arms (the owner: "it looks like his arm travels through his body")

The cause: the hands were posed close to the body's centre, and the far (left) hand, reaching across to the haft, took its forearm through the torso. The elbows were posed backwards and down, which drove the upper arm into the chest when the hand crossed.

The fix, in `js/pixelfolk75.js` (the grip path only, so no other figure changes):
- Any hand target inside the chest's depth is moved forward of the breastplate. This is worked out in the chest's own frame, so it turns and leans with him.
- The far hand goes on the haft where the near hand actually ends up, also in front.
- The elbows now point out and a little forward.
- In `js/moves203.js` the sweep's drawn-back hand is moved out of the body.
- The painted right arm is short. Low on the haft, its hand reaches the face of the plate rather than past it, and the test allows exactly that.

## The review (two reviewers, 20 Dec) and what was fixed

- **The halberd flipped** in the spin's wind-up, the start of the sweep and the death. The first fix pushed the far hand forward on its own, so the line between the two hands could turn end over end, and the haft followed that line. Fixed in three parts:
  - the haft now moves with the near hand, so the far hand keeps its place along it;
  - when the haft points back past him (a wind-up), the far hand goes toward the foot of the haft instead, easing through sideways;
  - the haft turns toward the line between his hands only when that line is close to the posed one.
- **Hands jumped** at the edge of the box where they were pushed forward. The push now fades out smoothly at the box's sides, top and bottom.
- **A missing fog distance** would have made the co-op radius NaN. It is now read as 12.
- **The measuring tool** set only the radius's floor once `interest()` existed. It now pins both floor and ceiling. The figures in the table were taken before `interest()` was added, when `B.RANGE` alone was the radius, so they stand.
- **The tests:** the arms check now covers every frame of every move, the spin included, and counts the hands it actually checks. A new check keeps the haft within 0.45 rad of its posed line on every frame. `range204` pins literal values and adds a made-up room (fog 20), the 160 ceiling, and a map with no fog.

## Co-op's interest radius

Measured with the new `tools/dev/coop-range.js` (a host and a guest on two pages, joined by the test relay, in Cinematic, the guest walking):

| map | radius | things in range | host ms per snapshot | to the guest |
|---|---|---|---|---|
| Oakhaven | 16 | 41 | 0.52 | 2.4 KB/s |
| Oakhaven | 28 | 56 | 0.36 | 4.2 KB/s |
| Oakhaven | 56 | 221 | 0.37 | 7.3 KB/s |
| Oakhaven | 120 | 412 (all) | 0.28 | 7.9 KB/s |
| Cantabile harbour | 28 | 42 | 0.23 | 4.2 KB/s |
| Cantabile harbour | 150 | 155 (all) | 0.14 | 6.8 KB/s |

Frame times on both pages did not move with the radius. The snapshot's caps (64 changed things, 16 KB) bound the work whatever the radius. So the theoretical maximum is the whole map; the useful maximum is what the guest can see. Cinematic draws figures to the fog distance × the view setting (2.5) × 1.14: about 63 tiles in Oakhaven, 148 in the harbour.

`js/sync19.js` `interest(map)` now gives that sight distance (indoors the engine's 1.4 cap), between 28 (`B.RANGE`) and 160 (`B.RANGE_MAX`) tiles.

## Checks

- `test/moves203.test.js`, 21 checks (two new: every hand at or in front of the breastplate on every frame; the haft never flips).
- `test/range204.test.js` (new): the radius by map, between its bounds.
- Suites green after the review: moves203, range204, pixelfolk75, paintfolk76, sync19, partner19; together19 green before it. (`sync19` failed once earlier on the known load-timing check "the guest's movement shows at once", which is on Stage 1's list; green on every run since.)

## Skills used

octave-phase-cycle, tuner-performance-audit (measure before deciding the radius), tdd.
