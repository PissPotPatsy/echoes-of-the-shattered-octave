# Phase 218: the Proctor's waist, the press in his hand, and "Moving paintings" removed

24 December 2026. Branch `p218-press-by-the-book`. The owner's words are in `Rulings of 24 Dec 2026.md` (19:42).

## What was asked, and what was built

**1. "yes just remove the option for moving paintings"**
- The Options row is gone. The people always move; it was never saved, so no old choice lingers.
- `GFX.paintfolk` stays as the test suites' own switch. No preset sets it off.

**2. The waist ("just fix it now so its one less thing down the road")**
- **The fault:** the robe below the belt took in the cloth painted between his body and his sleeves. It began 37 painting pixels wide under a waist of 27, and was as deep at the belt as at the hem. At any twist it stood out like a box's lid.
- **The fix** (`js/moves214.js` `shapeWaist`): that cloth now goes with the sleeve it lies against. The robe widens a little at a time from the waist down, and is shallower at the waist than at the hem, so from the side he has a robe's shape. The belt now goes all the way round.

**3. The press in his hand**
- It used to follow his forearm, so it lay along his sleeve or against his chest. The pose now says which way its tines point (`js/paintfolk76.js`, `P.pdx`, `pdy`, `pdz`; only a rig with `belt.tines` uses it).
- He draws it clear of his body, strikes it on the rod across his chest, and holds it up beside his hood. It shows from the front and from both sides.

## A correction

Phases 214 and 217 said that in the books the press only locks glass. That is wrong, and each place that said so is now marked. The books' lines are in `Rulings of 24 Dec 2026.md` (19:42). In the game he still draws it only after a blow on a glass arm. The owner has ruled (24 Dec, 19:48) that he is to use it as the books do; that is the next phase.

## The checks

- `test/moves214.test.js` (37 checks; two new, both red on the old code), `test/paintfolk76.test.js` (41; one new).
- **Suites, all green:** moves214 (37), moves203 (23), paintfolk76 (41), coopproctor217 (9), order158 (12), pixelfolk75 (38), presets (7), access (47), strike200 (20), seize205 (11), creature-life (1), walk206 (40), bell69 (35), church55 (13), rite43 (34), cinematic24 (6), organum179 (30), townsfolk (4), people148 (28), folk14 (25), horizon20 (9), air11 (64), bestiary20a (4), bestiary20b (5), enemy-fx (1), sprites21 (9), r3d21 (24), creatures (8), gpu18 (20), light21 (21), partner19 (20), sync19 (75), pwa18 (89), desktop (73).
- **The review:** two reviewers. The code: nothing serious; two test names now say what they measure. The documents: the roadmap's order of work moved out of the middle of C10 to C13, three line references corrected, and the older French rule struck. Noted for the owner: the row "Pixel folk (pilot)" in Options now changes almost nothing.

## Skills used

`octave-phase-cycle`; `diagnosing-bugs` for the waist (the two parts measured row by row before anything was changed); `tdd`; `motion-design` for the draw and the hold; `requesting-code-review`.
