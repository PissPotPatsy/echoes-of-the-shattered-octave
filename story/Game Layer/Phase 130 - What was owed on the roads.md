# Phase 130: What was owed on the roads

2 December 2026. Three of the four pieces owed since Phase 128, built as one: Greenroot shut up and frightened (the owner's ruling of 26 November, decision 1), the mail-cart on the Long Common, and Abel Sedge's turf. The owner, 2 December: "all proposals accepted ... proceed with the work still to do in the order that you think is best". The fourth, Kaelen's needle as a pinch, is fine hand art in two styles and is its own piece.

All of it is in `js/owed130.js`; the test is `test/owed130.test.js`.

## 1. Greenroot, shut up and frightened

**What the books say.** Greenroot Hamlet has "Four hundred souls, a mill, a chapel with a silent reed. Primary site of the overgrowth cases. The local physician keeps a locked ward." (Vol II l. 34). Book One never empties it: the mail-cart comes "up from the Greenroot road" in Harvestmonth 419 (MS l. 2622), and the people of Oakhaven walk out down that road after the Greening (l. 4888). Book Four has the Kestrel set Lyra down "at Greenroot Hamlet" in Frostmonth (Part One l. 1653).

**What the game had.** Phase 9's Greenroot is the parish row: seven houses whose thirty-one people went quiet one by one in 417 (`js/parish.js`, the Cantor Mabyn Verrow's register). The game said the whole place was empty: "Tables laid, doors shut, kettles cold, and nobody."

**What was built.** Phase 9 stands as it was: the parish row is still the quiet end. The rest of the hamlet is now there too, at the north of the green, and it is shut.

- Two houses of the mill end, each with one window whose shutter is open a finger's width. By day a face is in the gap (a man in one, a child in the other) and is gone when looked at straight; by night a lamp burns behind it, a thin warm line in the dark.
- One door barred, with somebody "holding very still" behind it.
- One door that opens a hand's width: **Ketty Gorran** [PROPOSED], who will talk from her step and no further. She tells of the parish row going quiet (the Joss house first, as the register has it; the Cantor going down the charnel stair), of the mill end ("Near four hundred of us": the book's four hundred), of the doctor's locked ward (the book's), of why the shutters stay shut, and of the mail-cart.
- The windows are people, not an effect: the decals switch (`js/decals.js`) clears wall decals when it is off, and these are put back after it in every preset.
- **The lines that said "nobody" are reworded** at their source, with their French:
  - the arrival: "Greenroot. Along the parish row: tables laid, doors shut, kettles cold, and nobody home. Past the green the shutters of the mill end are closed too, and behind one of them somebody is watching. ..."
  - Harrow's two answers about the road and the logbook line: "Nobody **from Oakhaven** has gone down it since the summer the third Cantor sent her note", and "only the mail-cart still comes up it";
  - after the Greening: "It is not your road now" (the book's people do walk down it);
  - the finger-post: "Somebody has chalked under it: **shut**."

![Greenroot: a face at the window by day, a lamp at night, Ketty Gorran at her door](../../screenshots/p130-greenroot.jpg)

## 2. The mail-cart on the Long Common

**The book.** "Oh — and the mail-cart brought this up from the Greenroot road. It's been chasing you a fortnight." (Book One, MS l. 2622: the paymaster's clerk to Vane, Driftday night, handing him Oona Salt's letter.)

**What was built.** On the emptiest stretch of the Long Common (32 cells from anything else on the road) a cart with the Office's mark, its bay mare in the shafts, and the carter, **Noll Haskett** [PROPOSED], resting her halfway. Until the clerk climbs the Kestrel's ladder on Driftday night (game day 6, from 19:00, as `js/cargo56.js` has it) he has a letter for "a Captain Vane" that "has been chasing him a fortnight"; after that, he left it with the Office at Oakhaven and a young clerk "said he would carry it up the ladder himself". **The traveller never carries the letter.** The cart is gone after the Greening.

![The mail-cart on the Long Common](../../screenshots/p130-mailcart.jpg)

## 3. Abel Sedge's turf

**The book.** "A clamp was only a heap of cordwood built into a careful dome, packed round with turf and earth" (MS l. 604); Kaelen "packed turf over two of its vents" (l. 608).

**What was built.** Abel Sedge (the game's own, `js/thin29.js`, on the Watch Downs next to the clearing) cuts turf. He asks for a back-load to be set by the charcoal-burner's clamps, at the hearth end (the clamps of `js/touches76.js`). The low stack there takes it and stands full; Abel pays three sovereigns [PROPOSED] when told. Once only, and only before the Greening. Kaelen's own scene is not touched.

## Old saves

A load matches each saved thing to the rebuilt map by its place in the map's list. So what this phase adds is put at the very end of each map's list, after everything every other file adds (the hook goes on once every script has run). The test builds the maps with and without `js/owed130.js` and checks that every other thing keeps its place.

## Invented, for the owner's word [PROPOSED]

Ketty Gorran and her words; Noll Haskett, Old Bess and their words; the mail-cart's twice-a-week round; the two houses and their two watchers; Abel's errand, its words and its three sovereigns.

## How it was checked

- `test/owed130.test.js`, 19 checks. It went red first on a real fault: things added after the maps were built were lost at the start of a new game. They now join each map's saved list, at its end.
- The pictures above, looked at in the Classic view by day and night, and the 3D view.
- The related suites: see "The run".

## The run

Twenty suites in one batch on the branch, then again after the fixes:

| Suite | Passed | Failed |
|---|---|---|
| `owed130` | 19 | 0 |
| `parish` | 94 | 0 |
| `bearings82b` | 33 | 0 |
| `touches76` | 26 | 0 |
| `cargo56` | 15 | 0 |
| `eaves78` | 78 | 0 |
| `greening14` | 49 | 0 |
| `mounts84` | 25 | 0 |
| `road79` | 17 | 0 |
| `road79b` | 28 | 0 |
| `roads86` | 19 | 0 |
| `story-i18n` | 17 | 0 |
| `voice-acting` | 4 | 0 |
| `voices` | 14 | 0 |
| `pwa18` | 89 | 0 |
| `r3d21` | 24 | 0 |
| `smalllife` | 1 | 0 |
| `screens` | 60 | 0 |
| `folk20` | 16 | 0 |
| `lateart` | 14 | 0 |
| `artorder` | 6 | 0 |

- **`voices` and `voice-acting` were red in the first batch, rightly:** Ketty and the carter had no voice profile, and 15 lines from Phase 113 (the Rift trooper, Old Marrable) and the Quartermaster's errand line had never been recorded. All were given voices and recorded (Kokoro, through `tools/voices/`); both suites then passed. Every line in the game is now recorded but the 11 sung or wordless ones.
- **`screens`** stopped in the batch when its browser crashed ("Target crashed", 16 checks in); run again it passed 60 of 60.
- `owed130`, `lateart`, `artorder` and `pwa18` were run again after main (the title-sooner piece and the books) was merged in: all green.
- **The voices.** Ketty's and the carter's greetings and answers are recorded. The carter's letter line and Abel's errand lines come through the quest path, which the voice tools record for nobody; they are read aloud the way every errand line is.

## Files

`js/owed130.js` (new), `test/owed130.test.js` (new), `tools/i18n/p130-owed.tsv` (new), `js/parish.js`, `js/bearings82b.js`, `js/eaves78.js` (the reworded lines; a comment), `tools/i18n/p9-parish.tsv`, `tools/i18n/p82b-bearings.tsv`, `index.html`, `locales/story/fr.json`, `sw.js`, the voices in `voices/` and `js/voice-lines.js`, `screenshots/p130-*.jpg`.
