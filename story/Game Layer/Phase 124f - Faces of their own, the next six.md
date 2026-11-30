# Phase 124f: Faces of their own, the next six

29 November 2026. Six more people have painted portraits of their own, made as Phase 124e's were (the owner's Hugging Face, the Z-Image-Turbo Space, through its own page in his Chrome; the fixed prompt in `tools/faces/TEMPLATE.txt`). 240 NPC entries still borrow (263 before, counting Phase 127's five quarrymen; 23 served now).

- **The allowance** stopped after eight pictures (the ninth, Steward Merrin Oake, was refused). Two of the eight were second tries.
- **Bethan Marl is in.** She was held from Phase 124e because "shadowed by sleepless nights" painted her with bruises. Painted again with "tired eyes, clear unmarked skin": she is weary and nothing more.
- **Two lessons for the prompts.** Say "woman" or "man" outright: "a thin, wide-awake letter-writer" came out a man. And leave out any object the tool can misplace on the face: "a green eyeshade pushed up on her forehead" came out as green goggles over the eyes; the eyeshade was the prompt-writer's own, in no game line, so it was dropped.
- **Next in the list:** Steward Merrin Oake, Reeds-Miner Tomas, Ilse Brennan, Lissa Merrow (`tools/faces/PROMPTS.tsv`). The crowds' faces (the rows whose id ends in `#1`, `#2`, ...) can now be used as well: the rule for them went in on 26 Nov (`FACES124.POOL`).

## The six

| Person | NPC id | Portrait | Seed |
|---|---|---|---|
| Bethan Marl, neighbour to the Tarrows | `p13h_wenna` | `img/p_own_bethan.jpg` | 429219 |
| Moll Fletch, tannery hand | `p29_moll` (js/thin29.js) | `img/p_own_moll.jpg` | 423351 |
| Anselm Fenn, Consortium clerk | `p15l_clerk` (js/ledger15.js) | `img/p_own_fenn.jpg` | 23259 |
| Dessa Quill, letter-writer | `p16h_dessa` | `img/p_own_dessa.jpg` | 212148 |
| Reeve Alder Mossbrook | `p16h_mossbrook` | `img/p_own_mossbrook.jpg` | 313703 |
| Ines Tarn, night clerk | `p16h_ines` | `img/p_own_ines.jpg` | 705189 |

![The six](../../screenshots/p124f-faces.jpg)

## Each one: the source, and the subject as worded

### Bethan Marl
- **Source:** Not in the books; the game's own (her entry's id is `p13h_wenna`, her name Bethan Marl).
- **Subject as worded:** a stooped, guarded neighbour woman in her early sixties, lined and weary. Grey-brown hair in two thin plaits pinned flat over a dark kerchief. Heavy-lidded, tired eyes, clear unmarked skin, a downturned mouth, a long chin. A faded blue shawl drawn shut at the neck, and a small iron door-key hanging on a cord round her neck.

### Moll Fletch
- **Source:** Not in the books. Her hair came out tied back and not cropped to the jaw, and no rag shows: kept.
- **Subject as worded:** a solid, stern tannery woman of about thirty-five, her head tilted slightly as if hearing something through a wall. Black hair cropped to the jaw and tied back in a stained rag. Strong dark brows, steady brown eyes that are unsurprised, a straight mouth, a square set to the shoulders in a plain work shirt.

### Anselm Fenn
- **Source:** Not in the books.
- **Subject as worded:** a neat, bloodless clerk of about forty-five. Fair, thinning hair combed flat with oil. Clean-shaven, with a long upper lip and a pale, narrow face, round steel spectacles that make his pale eyes smaller. A high-collared grey coat with a stock tied tight at the throat.

### Dessa Quill
- **Source:** Not in the books. The first try, worded without "woman", painted a man and was thrown away. "Violet shadows under her eyes" was changed to "tired eyes and clear unmarked skin" before painting.
- **Subject as worded:** a thin, wide-awake woman of about forty, a letter-writer, with tired eyes and clear unmarked skin. Her very dark hair is pulled back hard and pinned, a quill tucked behind one ear. A sharp nose, a determined thin mouth, steady grey eyes. A black wool shawl over a plain grey bodice.

### Reeve Alder Mossbrook
- **Source:** World Bible Vol II, l. 42: "Reeve Alder Mossbrook (m, 60s) — Head of the Reeve-Moot. Signed the quarry lease in 404 for a price that looked excellent. Has not slept properly since 412. Decent, ruined". No book or bible gives his hair or his chin. He came out with a full white beard and long hair where the wording asked for side-whiskers and hair brushed back: kept, since nothing says otherwise.
- **Subject as worded:** a heavy, careful old man, a village reeve in his mid-seventies, wrinkled and tired. Thick white hair brushed back from a high forehead, with wide white side-whiskers. Heavy, drooping lids over tired brown eyes, a slow mouth, loose jowls. A dark broadcloth coat with a plain pewter chain of office across the chest.

### Ines Tarn
- **Source:** Not in the books. The first try painted green goggles over her eyes (the "eyeshade") and a door behind her, and was thrown away; "eyes ringed with fatigue" was changed to "tired eyes and clear unmarked skin" before painting.
- **Subject as worded:** a gaunt young woman of twenty-eight, a night clerk, with tired eyes and clear unmarked skin, her eyes glancing a little to one side. Mouse-brown hair tied low at the nape, strands escaping. A small, pale, pointed face, chapped lips. A thin grey bodice with a plain collar.

## Tests

`test/own124.test.js`: the six added to its list first and seen failing (4 of 12 red), then the files and the rows. 12 of 12. Suites run: own124, skin124, portraits, companion-talk, text121, strangers125.
