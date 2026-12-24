# Phase 217: the moves are never off, and the press on his belt

24 December 2026. Branch `p217-moves-always`. The owner's words are in `Rulings of 24 Dec 2026.md` (18:03).

## What was asked, and what was built

**1. "I do not want the moves turned off for any reason."**
- The Options row "Figures: Full moves / As before" is gone, and so are the two art flags behind it (`GFX.moves203`, `GFX.moves214`).
- Checked, none of these turns them off: any preset, `GFX.plain()`, the row "Moving paintings: Off", a saved choice from an older version, Reduce motion.
- Reduce motion still holds the idle, the guard and the stagger to one still picture, as before.
- The Proctor used to show the old painting for the frame or two before his first picture was ready. That first picture is now painted on the spot.
- `MOVES203.setOn(v, key)` remains for the test suites only. Nothing in the game calls it.

**2. "the proctors press should be on his belt until a blow lands"**
- The press is lifted off the painting's left hand and hung at a belt painted on his robe.
- After a blow lands on a glass arm he takes it from the belt, strikes it on the rod, holds it to you, and hangs it back (22 pictures, was 18).
- A blow on a player without a glass arm leaves it on the belt.
- The proctors who stand about as people show it at the belt too: the game's own picture of him is changed (`MOVES214.hangPress`), and the painting as first made is kept for the rig.

**3. "keep his hurt sound silent"**
- He made two sounds when struck: a tone (`js/audio.js`) and a synthesized grunt (`js/voices.js`). Both are gone for every foe drawn as the Proctor. The blow landing on him is still heard.

**4. "yes make the change for co op"**
- The host now decides which blow it was from what the blow did, foe by foe, whoever he struck: `press` (a glass arm), `hit`, or `miss`.
- Three bits of the foe's packed state carry it (`js/sync19.js`: 1024 the press, 2048 a miss, 4096 the sweep), so nothing is sent more often.
- The network version goes from 3 to 4 (`js/net19.js`): two players must be on the same version of the game, as with every such change.
- The stride past after a miss used to be left out in co-op, because a guest could not tell. It is shown now on both screens.

## Faults of Phase 214 found on the way, and fixed

Seen when the figure was looked at again at full size:
- the rod sinking into the robe in some blows;
- the right sleeve twisted (`poseAt` dropped the elbow's direction);
- a brown slab on the robe where the rod had been painted;
- the waist deep as a box under the wide sleeves;
- black holes in the hood from behind.

The last was in the shared painter, so other figures had it too. Of 131 figures compared standing with main's own, six changed, by 2 to 14 pixels each. Every one of those pixels was pure black before and none is now. The fingerprints of Kaelen and the townsman in `test/paintfolk76.test.js` were taken again for this reason.

**Left:** a small dark step at the waist on the side away from a wind-up, and from side 7. The owner has said the poses are to be revamped before the game is done (22 Dec). In his hand the press is small, and from straight in front partly behind his fingers.

## The books

- The press on him until used: "went for his belt" is the 419 proctor's own act (Book One, ch. 15 l.112), and he then has "A hand-press." (l.118).
- He makes no sound when hurt: ch. 15 l.112, his jaw broken, "he *still did not make a sound*". The books do give one grunt, at a knee hit (l.160); the owner's ruling is for silence.
- Another proctor has his press "already in his hand" (l.168). The owner's ruling settles it for the game: on the belt.
- **Invented [PROPOSED]:** the look of the belt (plain dark leather), where on it the press hangs, and his hanging it back.

## The checks

- `test/moves214.test.js` (32 checks), `test/moves203.test.js` (22).
- `test/coopproctor217.test.js`, new: two joined games, the host's Proctor fighting in four cases (the host with a glass arm, the host slipping every blow, the guest without a glass arm, the guest with one). In each, the guest sees the same five blows in the same order.
- SUITES_HERE

## Skills used

`octave-phase-cycle`; `tdd` for the three bits and the press rule; `diagnosing-bugs` for the sleeve and the black holes; `motion-design` for the draw and the hanging back; `requesting-code-review`.
