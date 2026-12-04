# Phase 134: Lyra on the stool, and the flat glass hand (built, 4 Dec 2026)

The owner, 4 Dec, answering the open decisions from Phase 133: "yes please make a seated picture of her. approve of 2. yes draw it flat".

## The rulings

1. **A seated picture of Lyra:** yes. Built below.
2. **The two choices the book leaves open:** approved. The needle is held in a pinch of Kaelen's right hand, and the glass hand lets go once the blood comes. Both are now marked as ruled (4 Dec) in the code, Vol VIII and the Phase 133 record.
3. **The flat hand at the "glass" beat:** yes. Built below.

## What the book says

Book One, the full manuscript:

- l. 3044: "And Kaelen Vance came across the platform and knelt down on the boards in front of her stool and picked up the needle".
- l. 3076: "He held it flat against the side of her neck, thumb along the line of the muscle, the way the Tuning Men had done it."
- l. 3086: "Her hands closed on the edges of the stool until the knuckles went white."

The game's own look line already said "Lyra Ashgrove, on the stool". Until now she stood beside it.

## What changed

- **Lyra sits on the stool** (`js/seated134.js`, new) from the descent through the Hold (stages 2 to 5). From the count on (stages 6 and 7) she is up, taking the pumped off the handles by the wrist (l. 3314), and stands as before, with the chair back. Her seated picture is made in code from her own painting, as Kaelen sees her from the front:
  - Her head, shoulders, shawl and clasped hands stay as painted, down to the hips.
  - Her thighs, which come toward you, become a short band of skirt across the lap, lit on top, with the two knees under the cloth and a shadow under them.
  - The skirt then hangs from the knees to the feet, narrower than it falls when she stands.
  - She keeps the same pixels to the unit, so she is shorter by the thighs.
  - Under her, in the same picture, is the book's stool: a plain wooden seat whose ends show either side of her hips, four splayed legs and a stretcher. Its look is **[PROPOSED]**.
  - The vault's high-backed chair is put away while she sits on the stool (**[PROPOSED]**). A figure seen only from the front reads as seated by what she sits on.
  - Her clothes stay her painting's (the shawl and the brown dress), not the white shift of the Rite (l. 3000), as her standing figure there already was.
  - No random numbers; the wood grain is hashed.
- **Kaelen on his knees, close.** In his boots the eye is now three tenths of the way in from where the figure of him stands, close enough that her throat is within reach of his hands. It looks at her throat (pitch -9 instead of -28), not at the floor. Both are **[PROPOSED]**. The eye's height is not lowered. The standing legs that were drawn under the view are gone while he kneels. They had stood between him and her lap: the "boots and board" in the earlier pictures.
- **The needle from the first beat.** He "picked up the needle" as he knelt (l. 3044) and kneels "with the needle in his fingers" (l. 3046), so the right hand holds it in a pinch from the first beat, not only from the "pinch" beat. The ordinary fists no longer come back at the "collar" beat.
- **The flat glass hand.** At the "glass" beat the glass hand lies flat on the side of her neck, fingers up, its back toward you. Before and after it the glass thumb is held ready. From the "pinch" beat on, the hands are those of Phase 133, now set at her throat: the glass pinch at the side of her neck under the jaw, the needle's eye in the right pinch.

No new text, so no French is needed. The seated picture is not a visual effect: it is the book's staging, so it has no switch. The hands keep the switch "Hands in a hero's boots".

## Tests

- `test/boots125`: 75 of 75 pass. New checks:
  - 5d: Lyra's seated picture is at the stool's place and the chair is put away. She is shorter at the same scale, the stool's seat shows either side of her, and the picture is the same when made twice. At stage 6 she stands again and the chair is back.
  - 5e: at the "glass" beat the flat glass hand and the needle in the right; at the "collar" beat the glass thumb ready; no fist; Kaelen kneels, and no standing legs are drawn (the legs counter does not move).
- Also green: `rite43`, `paintfolk76`, `body21`, `fp-hands`, `mast123`, `callings127`, `sculpted112`, `lyra51`, `creatures`, `pwa18`, `light21` (alone).
- The checks were written after the code, not before; this was a staging change I prototyped by eye first.

## Pictures (Cinematic)

- `screenshots/p134-seated.jpg`: Lyra on the stool in the vault.
- `screenshots/p134-glass-flat.jpg`: the glass hand flat on her neck.
- `screenshots/p134-needle.jpg`: the needle at her throat.

## Review (4 Dec)

The same two-part code review ran before merging. Fixed from it: she stood seated through the count and the pour, where the book has her up and walking the line (now seated only through stage 5); the needle was missing from his hand before the "pinch" beat, and the ordinary fists came back at the "collar" beat; the flat hand sat on her shoulder, not her neck; the docs said "half-way" where the code says three tenths; the stool's legs never took their lit edge; a seated picture made from a painting with another centre would have been placed off-centre; the [PROPOSED] marks. Left as they are: the seated picture has no Options switch (it is the book's staging, not an effect), and the eye's height is not lowered.
