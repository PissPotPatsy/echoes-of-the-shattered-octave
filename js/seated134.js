// ============================================================
//  seated134 — Phase 134: Lyra on the stool.
//
//  The owner, 4 Dec: "yes please make a seated picture of her". At the Rite she sits on the stool from the collar to the
//  end of the Hold: "Her hands closed on the edges of the stool until the knuckles went white" (Book One, MS l. 3086);
//  the game's own look line already says "Lyra Ashgrove, on the stool". Until then she stood beside it.
//
//  (Phase 229) The seated picture was made here in code out of her old standing one, in shawl and brown dress. Now she is a moving figure
//  (js/figs229b.js: `seat`, in the white shift of that day, l. 2912, 3000, with the stool under her), and `lyra_seated` is that figure's
//  own picture, seen from the front, put in js/assets.js with her others (tools/art/foes221/lyra229.sh). The scene goes on asking here
//  for its name; js/people229.js draws whoever wears it. (The vault's high-backed chair is put away while she sits [PROPOSED].)
//
//  SEATED134.sprite()   the seated picture's name ('lyra_seated'); 'lyra' if it is not loaded yet
// ============================================================
'use strict';

const SEATED134 = (() => {
  const SRC = 'lyra', NAME = 'lyra_seated';
  const sprite = () => (typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[NAME] ? NAME : SRC);
  return { NAME, SRC, sprite };
})();
if (typeof window !== 'undefined') window.SEATED134 = SEATED134;
