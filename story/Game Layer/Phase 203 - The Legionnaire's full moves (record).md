# Phase 203: the Carillon Legionnaire's full moves (record)

15–16 December 2026. Branch `p203-anim2d`. Module `js/moves203.js`; small hooks in `js/pixelfolk75.js` and `js/paintfolk76.js`; test `test/moves203.test.js` (19 checks).

## What the owner asked

- 15 Dec: "why don't we keep the 2D sprites just create a full set of animations for each character. a whole set of animations for each attack pattern", then "yes please replace the 3D figures and lets try this right now". The 3D figures of 14 Dec are set aside (see `Rulings of 15 Dec 2026.md`).
- 15 Dec, the blows: "when swinging the halberd each swing from the left should be a wide arc with real distance. A chop should be from overhead in the same wide arc. if the player is close have the legionair push the blade forward in to the player. There should be a lunging stab where he grabs the halberd from the end and stabbing it forward like a spear. One more move would be a spinning wide slash where he spins in a circle. the attacks motions need to be faster."
- 15 Dec, the death and the body: "him setting the bottom of the halberd on the ground where he kneels on one knee using the halberd to hold himself up before he slowly falls down on his side. When he's dead he should not immediately disappear just let the player search the corpse for whatever loot he's holding that open in a separate window."
- 15 Dec, the spin: "add 8 more frames to the spin and put weight behind it, like a visible wind up"; "smooth animation is key".
- 16 Dec, the grip: "he should be holding onto the halberd with 2 hands and he should be holding it farther down closer to the end of the hilt with one hand held close to his body and one stretched out about halfway the full length of his arm".
- 16 Dec: "don't worry about doing anything in French anymore". This phase has no French.

## What was built

**The figure.** The game draws a Legionnaire as its own painting cut along a skeleton (`js/paintfolk76.js` on `js/pixelfolk75.js`). The moves are poses of that skeleton given by number, so every frame is the painting, posed. A first try on the Phase 20 bestiary rig was dropped: it drew an older, thinner painting than the one players see.

**The moves** (frames per move): alert 3, guard 4 (loops), walk 8; wind-up and blow for the sweep from the left (10 and 16), the overhead chop (10 and 16), the close thrust (8 and 12), the spear lunge (10 and 14) and the spin (8 and 17); flinch back, left and right (4 each); stagger (8, loops); death (10, then two toppling frames and the body lying). About 1,000 pictures in all from the eight sides, each painted the first time it is needed (about 8 ms each on the work machine), at most two in a frame. While he winds up, his blow is painted ahead.

- Every blow has a wind-up that gathers (knees bend, weight back, the whole body turned away) and a blow that unwinds through the body, carries past and holds, then a recovery. The blow takes 0.36 to 0.85 s after the wind-up; the wind-up's length stays the fight's own (`js/strike200.js`).
- The order of blows, [PROPOSED]: sweep, chop, lunge, sweep, chop, spin; the thrust whenever you are within 0.85 of a cell. Every blow is the game's one blow; which is shown changes nothing in the rules.
- The grip: the right hand near the body, the left half an arm out along the haft; the halberd slides through the hands so it is held low (longer reach). The painted right arm is short and bent about the haft, so the skeleton's right arm is given its length; where the left hand cannot reach its place, the haft turns to pass through both hands. The lunge grips the very end and lets go with the left hand.
- The spin turns the whole figure through a full circle out of a coiled wind-up.
- A foe shoved back by a blow now keeps facing the blow (it used to show its back for a moment, and through a whole stagger).
- Reduce motion: the guard and the stagger stand still.

**The body and its loot.** With the moves on, a Legionnaire's death pictures play over 3.2 s on their own clock (3.6 s from Phase 214: the owner, 22 Dec, "the death should be 3.6") (the game's own fall, which the rules read, still ends at its own time) and the body stays. The game's own loot roll is made as before (same numbers, same order, same place); the item stays with the body instead of lying out. Using the body opens "The fallen Legionnaire" (the game holds while it is open): each item with Take, Take all, Leave. A save made before the search writes the item lying on the ground where it fell, as before; leaving the map lets it go onto the ground too; in co-op the loot falls as before. Nothing is ever lost.

**The switch** (removed in Phase 217, 24 Dec 2026: the moves are never off)**.** `GFX.moves203`, an art flag (on in every preset, as the painted figures are; `GFX.plain()` turns it off), and Options → Graphics & access → **Figures: Full moves / As before**. Off, the game is as before, the loot falling to the ground included.

## Canon and invention

- Book One (manuscript, line 1851): a Legionnaire "raised its hands — long pewter gauntlets, slowly". Line 1871: "The Legionnaire folded at the knees and went down onto the plank floor, slowly, the way a tent comes down when the pole is pulled, and lay there." Line 1877: the body is dragged out afterwards by its feet: a body that stays is canon.
- Invented [PROPOSED], ruled by the owner's words above: the halberd's five blows, the grip, the kneeling on the haft, the searchable body. The books' Legionnaires seize rather than cut (roadmap C9); the seize pose from the first draft is out of the rotation and can come back.

## The review (two reviewers, 16 Dec) and what was fixed

- Loot held by a body was hidden for good once the map was left: now let go onto the ground on leaving.
- The death had lengthened the game's own fall (0.8 s to 3.2 s), which guards, hunters and body-hiding read: the game's fall is back as it was; the pictures run on their own clock.
- Flinches and blows were missed below 50 frames a second (a falling timer was read instead of its rise): now rising edges. A co-op guest now sees the host's wind-up (`_p19wind`) and blow (`_atk`); the stagger is not sent to guests yet.
- The search window did not hold the game: it does now, and Take checks the body is still there.
- The paint allowance is now shared and follows the painted figures' own (two a frame, one every third when frames are slow); the cache is 16 MB on a phone of 4 GB or less, counts its far copies, and gives the 3D view's atlas back the room of pictures it drops (`R3D.sprites.release`, new in `js/r3d21.js`); toppling frames are cropped to their ink; switching off frees everything.
- Not changed: Reduce motion still plays the spin's turn and the death's fall (they carry the fight's meaning).

## Checks

- `test/moves203.test.js`, 19 checks, green (the three added after the review: the map change, the shared allowance with six Legionnaires at 60 and 15 frames a second, the spin shown whole): every move from all eight sides; the frame counts; both hands on the haft; untouched poses for everyone else; the blows play in order under the new fight; the thrust close in; **the same seeded fight comes out the same step for step with the moves on or off, the same random numbers drawn**; off draws as before; Reduce motion; the death, the body, the window and Take; the save; loot as before when off; script order.
- After the review's fixes, rerun green: moves203, r3d21, sprites21, paintfolk76, pixelfolk75, strike200, order158, pwa18, desktop, sync19, partner19, creatures, hunters13, body21.
- Suites green on the branch before the review: moves203, paintfolk76, pixelfolk75, order158, strike200, sprites21, desktop, air11, bestiary20a, bestiary20b, enemy-fx, folk14, horizon20, townsfolk, creatures, folk20, body21, partner19, pwa18, story-i18n, opt8dec, sync19 (green on the rerun; red once on the dress-up crow check, the known load-timing flake on Stage 1's list).
- `opt12dec` is red on the branch and on `main` alike (dress182, "4 steps with someone left"): not this phase.
- Films: `tools/dev/fightfilm.js` now keeps the page's clock with the fight (it ran the pictures at double speed before), and takes `moves=`, `kill=`, `stun=`, `back=`, `dump=`, `before=`, `eval=` and `shot=`.

## Skills used

octave-phase-cycle, artisan-motion-design (the wind-up, blow and recovery language), tdd, diagnosing-bugs (the facing flip, the missing blows, the film clock).

## Open for the owner

- The blow order, and whether the seize returns.
- The death's length (3.2 s; ruled 3.6 s on 22 Dec, Phase 214), and whether other foes' bodies should be searchable.
- Whether the far hand reaches further or the near hand sits lower.
- The next figures for full moves.
