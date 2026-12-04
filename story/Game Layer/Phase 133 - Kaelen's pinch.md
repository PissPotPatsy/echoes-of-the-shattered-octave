# Phase 133: Kaelen's pinch (built, 4 Dec 2026)

The owner, 3 Dec: "lets proceed with the next step". The next step on the list was HANDOVER item 4, owed since the cheap wins of 26 Nov: "Kaelen's needle is still the plain right hand with the copper wire running from it to the needle. A pinch is a different hand again (finger and thumb together), in two styles."

## What the book says

Book One, the full manuscript:

- l. 3076: Kaelen keeps his left hand, the glass hand, at her throat, "thumb along the line of the muscle, the way the Tuning Men had done it".
- l. 3086: "caught a pinch of skin along the side of her throat under the shadow of her jaw with the glass thumb, drove the needle through it, brought it out, and drew the copper wire after it".
- l. 3046: his hands shake (the game already shakes the props and the view by one pixel, hashed).

So the glass hand does the pinching. The needle is in the other hand. That the needle is held in a pinch of the right hand is the game's reading: **[PROPOSED]**.

## What changed

In Kaelen's boots at the needle (the "pinch", "needle" and "blood" beats), both of his ordinary fists are gone:

- **The right hand** holds the needle at its eye between finger and thumb. The needle runs from the pinch toward the glass hand, and the copper wire falls from the eye over the back of the hand.
- **The glass hand** waits with its thumb held a finger's breadth off the finger. When the player holds Use ("Hold to pinch"), the thumb closes on the finger. It stays closed while the needle goes through and opens again once the blood comes.
- Both forearms stop at the foot of the view. They no longer cross the stone bar under it.

Both hand styles have the pose:

- **Pixel hands** (`js/pixelhands110.js`): a new curl, `pinch`. The index finger is bent at its first two joints. The thumb's tip is set on the pad of its last joint (the test measures the gap as 0 cm). The other three fingers are curled under, each a little more than the one before. The "ready" form holds the thumb 2.5 cm off. New calls: `pinchArt(look, left, ready)`, `pinchHand(ctx, i, x, y, ready)`, `PN`, `pinchGap()`, and `poses('p', 'L'|'R'|'Lo'|'Ro')`.
- **Sculpted hands** (`js/sculpted112.js`, 3D view only): new poses `pinch` and `pinchReady` at the same angles. Each is anchored where finger and thumb meet, so the needle lands in the same place in both styles. `BODY21.sculptPinch(ctx, i, x, y, ready)` places them.
- **With neither style on** (Original hands), nothing changes: the old fists and the old needle stay.

This uses the existing switch, "Hands in a hero's boots" (`GFX.heroHands`). No new text, so no French is needed.

## Tests

- `test/pixelhands110`: a new step, 14 of 14 pass. It checks the picture's size, that the thumb meets the finger (gap under 0.6 cm), that the fingertips sit at the pinch, that the glass hand is on the left, that the switch turns it off, and that the sculpted hands get the same pinch.
- `test/boots125`: new check 5c, 73 of 73 pass. Before Use is held there is one pinch and one ready hand and no fist; while it is held there are two pinches; the ordinary hands are lowered.
- Also green: `pixelhands111`, `sculpted112`, `hands122`, `body21`, `fp-hands`, `fp-feel`, `light21` (alone) and `pwa18`.

## Pictures (Cinematic)

- `screenshots/p133-before.jpg`
- `screenshots/p133-pinch-ready.jpg`
- `screenshots/p133-pinch-held.jpg`
- `screenshots/p133-pinch-sculpted.jpg`

## Found on the way, not changed (for the owner)

At the needle, Lyra stands beside the stool and the stool is empty. `js/rite43.js` stages her at the stool's place plus 0.35. In the book she is sitting on it, and in the game the needle points at her side, not her throat. A seated Lyra would need a sitting picture of her (her painting is standing), or the stool moved under her. This is a decision for the owner: whether to give her a seated picture.
