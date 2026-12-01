# Phase 124g: Faces of their own, the next six

30 November 2026. Six more people have painted portraits of their own, made as Phase 124f's were (the owner's Hugging Face, the Z-Image-Turbo Space, through its own page in his Chrome; the fixed prompt in `tools/faces/TEMPLATE.txt`). 234 NPC entries still borrow (263 before; 29 served now).

- **The allowance** stopped after eight pictures (the ninth was refused). Two of the eight are not in this batch: Hob Wendle's first try, and the lamplighter (see below).
- **A lesson for the prompts: keep the list's older age.** The list words each person some years older than they are, because the tool paints young. Hob Wendle, "a field-hand of forty" in the book, was first typed as "a man of forty" and came out about thirty; typed as "a man in his late forties, weathered and lined by sun" he came out forty. The first try was thrown away.
- **Godwin Pettigrew the lamplighter is held.** For the same reason ("a man of sixty" typed where the list says "late sixties") he came out about fifty. The allowance refused the second try. He is painted again with the next batch; his first picture is not in the game.
- **Hob Wendle's file is `p_own_wendle.jpg`.** `p_hob.jpg` is an older portrait, worn by Jabez Barker the tanner and by the hand on the Kestrel's deck.
- **Umber keeps Sable's figure in the world** (`sprite: 'sable'`, the game's own choice for a junior of the same house); only the face in the talk window is new.
- **Next in the list:** Godwin Pettigrew again, then the night-hummers (the first of the crowds: the rows whose id ends in `#1`, `#2`, ...), Bastien Corvo, Abel Sedge, Mother Hurst (`tools/faces/PROMPTS.tsv`).

## The six

| Person | NPC id | Portrait | Seed |
|---|---|---|---|
| Steward Merrin Oake, Timber Compact | `p16h_steward` (js/heist16.js) | `img/p_own_merrin.jpg` | 665563 |
| Reeds-Miner Tomas, timber-cutter | `p9_tomas` (js/sidequests.js) | `img/p_own_tomas.jpg` | 955503 |
| Ilse Brennan, Cantor-Master | `lib_ilse` (js/libraries26.js) | `img/p_own_ilse.jpg` | 99423 |
| Lissa Merrow | `p30_lissa` (js/hollow30.js) | `img/p_own_lissa.jpg` | 838495 |
| Hob Wendle, field-hand | `p30_hob` (js/hollow30.js) | `img/p_own_wendle.jpg` | 530389 |
| Umber, a runaway of the Veil | `umber` (js/data.js) | `img/p_own_umber.jpg` | 265560 |

![The six](../../screenshots/p124g-faces.jpg)

## Each one: the source, and the subject as worded

For Merrin Oake and Tomas the words typed were not kept; their rows here and in the manifest give the list's wording with "a man" said outright, which is how they were typed. The other four are the words as typed.

### Steward Merrin Oake
- **Source:** Not in the books; the game's own (`js/heist16.js`).
- **Subject as worded:** a weather-cured timber steward, a man in his late fifties, lined and weathered, with a short square grey-brown beard cut straight across. Grizzled, clipped hair. Dark, level eyes under heavy brows, a thin clenched mouth. A worn wool coat with a leather yoke at the shoulders, sawdust at the collar, a ribbon of green on the lapel.

### Reeds-Miner Tomas
- **Source:** World Bible Vol II, l. 43: "Reeds-Miner Tomas (m, 40s) ... Timber-cutter. The one who tells you the logs ring like bronze bells. Blunt, kind, three fingers missing — the fourth grew back wrong and he keeps it in a glove." He is in no manuscript. The glove is not in the picture: a portrait is head and shoulders, and a hand asked for at that height is painted over the face.
- **Subject as worded:** a blunt, kind-faced timber-cutter, a man in his early fifties, weathered, with sawdust in his eyebrows. Dark brown hair going grey under a shapeless wool cap. A broken-veined nose, a short bristled beard, brown eyes that look straight at you without a flicker. A coarse canvas coat.

### Ilse Brennan
- **Source:** Book Four, Part One (`Part One Ch1-4.md`, l. 2005 and 2011): "Ilse Brennan was seventy-eight. She had been Cantor-Master of the Reedside Conservatory for forty years ... She had lost her voice in 408." "She was small, and bent, and white-haired, and her face had gone thin with the winter." The linen cap, the eyes' colour and the gown are the picture's, in no book. The book's line is of Frostmonth; the game shows her in Harvestmonth, three months earlier, and nothing in the picture says winter.
- **Subject as worded:** a small, bent old choir-master, a woman of eighty-six, wrinkled, her face worn thin as paper. Thin white hair drawn back under a plain linen cap. Long lines run down from the nose, with sharp, patient grey-blue eyes and a mouth closed for good. A dark gown with a plain white collar.

### Lissa Merrow
- **Source:** Book One (full manuscript, l. 1079): "Lissa Merrow sat in the sun. She was eleven. Her forearms ended in neat white bandages a hand's width below the elbow ... She watched the Grafters go by with an expression of perfect, terrible calm." Her hair, her eyes and her pinafore are the picture's. The bandaged forearms and the tin cup are below a portrait's edge and were left out of the wording.
- **Subject as worded:** a child of about eleven, a thin girl, very still. Straw-fair hair in a single plait over one shoulder. A serious face, unafraid grey eyes, and an expression of perfect, terrible calm, the mouth quiet and level. A faded blue pinafore over a plain shirt, the collar neat.

### Hob Wendle
- **Source:** Book One, ch. 3 (`Chapters/03 Burl.md`, l. 74): "Hob Wendle first: a field-hand of forty, big-shouldered and sheepish, whose roots had come out through the soles of his feet in the summer, so that for weeks he had walked on them without knowing it and left little white threads in the dust of every lane." The book puts his roots at his feet, below a portrait's edge. The list's wording (25 Nov) carried them up as "a few fine white root-threads showing at the collar" and gave him a blanket at the shoulders; in the picture the threads are one pale wisp at the shirt's collar, which reads as a frayed thread. Both are the picture's, not the book's: the book's blanket is "over his knees" and belongs to a later night on the Kestrel's deck (MS l. 3918), which the game does not show. Left for the owner to say if he wants him painted without them. His hair and eyes are the picture's.
- **Subject as worded (second try):** a big-shouldered field-hand, a man in his late forties, weathered and lined by sun, sheepish, looking down and slightly away. Thick, sun-bleached brown hair in need of a cut, greying at the temples. A broad, open, freckled face with crow's feet, soft hazel eyes, an embarrassed half-smile. A rough shirt open at the neck with a few fine white root-threads showing at the collar, a blanket pulled up around the shoulders.

### Umber
- **Source:** Not in the books; the game's own (Sable's junior by the game's line, `js/data.js`). She came out with her hair parted in the middle where the wording asked for a ruler-straight fringe: kept, since the fringe was the prompt-writer's own and is in no game line.
- **Subject as worded:** a young record-keeper in a dark robe, a woman of twenty-five, pale, careful, a little hunted. Ash-brown hair in a straight chin-length bob with a ruler-straight fringe, damp with mist. Ink-dark eyes, a precise thin mouth. The robe cowl pushed back, loose pages showing under her coat at the breast.

## Tests

`test/own124.test.js`: the six added to its list first and seen failing (3 of 12 red), then the files and the rows. Suites run: own124, skin124, portraits, companion-talk, text121, strangers125, voices, pwa18.

`ASSETS.md`: the six files listed; its total was stale (48 files) and is now the count on disk (65 files, about 1,549 KB).
