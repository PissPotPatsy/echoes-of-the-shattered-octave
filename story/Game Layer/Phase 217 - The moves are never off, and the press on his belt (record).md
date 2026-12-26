# Phase 217: the moves are never off, and the press on his belt

24 December 2026. Branch `p217-moves-always`. The owner's words are in `Rulings of 24 Dec 2026.md` (18:03).

## What was asked, and what was built

**1. "I do not want the moves turned off for any reason."**
- The Options row "Figures: Full moves / As before" is gone, and so are the two art flags behind it (`GFX.moves203`, `GFX.moves214`).
- Checked, none of these turns them off: any preset, `GFX.plain()`, the row "Moving paintings: Off", a saved choice from an older version, Reduce motion.
- Reduce motion still holds the idle, the guard and the stagger to one still picture, as before.
- The Proctor used to show the old painting for the frame or two before his first picture was ready. That first picture is now painted on the spot.
- The Legionnaire's standing and walking come from the painted figures (`js/paintfolk76.js`), which "Moving paintings: Off" stops. For him that row, and "Pixel folk", are now ignored. Both rows still work for townsfolk. (Phase 218 removed "Moving paintings" altogether.)
- `MOVES203.setOn(v, key)` remains for the test suites only. Nothing in the game calls it.

**2. "the proctors press should be on his belt until a blow lands"**
- The press is lifted off the painting's left hand and hung at a belt painted on his robe.
- After a blow lands on a glass arm he takes it from the belt, strikes it on the rod, holds it up, and hangs it back (22 pictures, was 18).
- A blow on a player without a glass arm leaves it on the belt. *Claude's reading:* he said "until a blow lands"; the press does nothing to a player with no glass. A blow on someone wearing the press-proof gauntlet (`js/gear201.js`) leaves it there too. **(Corrected 24 Dec, Phase 218: the books do not say this. The press takes any person's name in eight seconds at the neck; see `Rulings of 24 Dec 2026.md`, 19:42.)**
- The proctors who stand about as people show it at the belt too: the game's own picture of him is changed (`MOVES214.hangPress`), and so are the two pictures of him in mid-step that the processions go through (`proctor_w1`, `proctor_w2`). The painting as first made is kept for the rig.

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

**Left:** a dark step at the waist, seen in the wind-ups and more faintly in the press, the kneel and the death, and from side 7. The owner has said the poses are to be revamped before the game is done (22 Dec). In his hand the press is small: from the front its tines point past his sleeve, and from the side it is against his chest, so it reads less clearly than it should.

## The review (24 Dec) and what was fixed

Two reviewers read the phase before it was merged, one the code and one the documents.
- **The Legionnaire could still show the old picture.** Standing or on his rounds, with "Moving paintings: Off". Fixed, with a test.
- **The processions' proctors** had the press up in the hand in their two mid-step pictures, so it would have jumped between hand and belt as they walked. Fixed, with a test.
- **A broken wind-up** told a guest of the blow before it, and showed the tail of a strike after the stagger. Fixed, with a test.
- **Two Proctors striking in the same step:** the second showed a plain blow. Fixed, with a test.
- **The parry test turned nothing aside** (it never raised the guard). It now parries for real. The fault it was thought to hide, the wrong blow next, does not happen.
- **Not changed:** if painting a picture of either figure fails with an error, the game's old drawing is shown rather than nothing.

## The books

- The press on him until used: "went for his belt" is the 419 proctor's own act (Book One, ch. 15 l.112), and he then has "A hand-press." (l.118).
- He makes no sound when hurt: ch. 15 l.112, his jaw broken, "he *still did not make a sound*". The books do give one grunt, at a knee hit (l.160); the owner's ruling is for silence.
- Another proctor has his press "already in his hand" (l.168). The owner's ruling settles it for the game: on the belt.
- **Invented [PROPOSED]:** the look of the belt (plain dark leather), where on it the press hangs, and his hanging it back.

## The checks

- `test/moves214.test.js` (35 checks), `test/moves203.test.js` (23).
- `test/coopproctor217.test.js` (9 checks), new: two joined games, the host's Proctor fighting in four cases (the host with a glass arm, the host slipping every blow, the guest without a glass arm, the guest with one). In each, the guest sees the same five blows in the same order.
- The Legionnaire's 1,552 pictures are the same as main's, pixel for pixel. The Proctor has 1,336 (was 1,272).
- **Cost on the work machine:** a new picture of the Proctor takes 9.0 ms on average (was 8.0 in the same run); one of the Legionnaire 4.8 (was 4.9). The shared allowance of two new pictures a frame stands. Not measured on a phone, which the owner has accepted.
- **Suites, all green:** moves214 (35), moves203 (23), coopproctor217 (9), net19 (58), sync19 (75), together19 (36), partner19 (20), coopstorm213 (17), paintfolk76 (40), pixelfolk75 (38), presets (7), strike200 (20), seize205 (11), order158 (12), creatures (8), body21 (12), sprites21 (9), r3d21 (24), voices (14), voice-acting (4), spatial-audio (42), bestiary20a (4), bestiary20b (5), enemy-fx (1), creature-life (1), bell69 (35), church55 (13), rite43 (34), cinematic24 (6), heist16 (115), organum179 (30), townsfolk (4), people148 (28), dress182 (18), walk206 (40), gpu18 (20), light21 (21), callings126 (96), saves167 (9), own124 (12), longnight17 (69), cutter68 (23), folk14 (25), horizon20 (9), air11 (64), pwa18 (89), desktop (73), access (47).
- `body21` was run before the review's fixes, the rest after them. `sync19` timed out once waiting for a page and passed when run again alone.
- `arms12` is red in two spear checks, on main alike: not this phase.
- **Tests taught:** `bestiary20b`, `enemy-fx`, `folk14`, `horizon20` and `air11` check older art or compare two pages with "Moving paintings" off. They now also put the figures aside with the tests' own switch. `net19` expects co-op version 4.

## Skills used

`octave-phase-cycle`; `tdd` for the three bits and the press rule; `diagnosing-bugs` for the sleeve and the black holes; `motion-design` for the draw and the hanging back; `requesting-code-review`.
