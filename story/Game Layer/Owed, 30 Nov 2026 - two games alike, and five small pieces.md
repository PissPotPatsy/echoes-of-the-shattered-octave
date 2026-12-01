# Owed, 30 Nov 2026: two games alike, and five small pieces (record)

The owner, 30 Nov, 7:49 pm: "I will let you decide what to do with the yours to decide. at least for what you can do from there. lets take care of what's owed." and "commit and merge when ready". The decisions are in `Rulings of 30 Nov 2026.md`. This is what was owed and is now built.

## 1. Two fresh games paint the same people

**Owed from** the optimisation's second record: `test/smalllife` failed about one run in two, `test/r3d21`'s Oakhaven check had failed by turns since 25 Nov, and on a failing run eight recoloured townsfolk differed between two pages.

**The cause.** The game's boot (`js/game.js`, the 97th of 235 script tags) decoded the paintings one at a time and wrote each into `Engine.sprites` as it went, while the later scripts were still arriving. A module that dresses people in other colours makes its copies the moment it finds its base painting. On a slow line the paintings were in before the later scripts ran, so the copies were made at once, before `js/faces124.js` (Phase 124, "recoloured people keep their skin") existed. On a quick line they were made later, with it. So:

- **Thirty-one people came out two ways**: the Flume's five dockers, Pennick, the Cantabile's twelve passengers, the Long Night's three, Phase 22's four, and Oakhaven's six townsfolk. The prologue's four people existed or did not.
- **It was a fault in the game, not only in the tests.** A phone on a slow first load would have painted those thirty-one without their skin kept. On the build machine, two games loaded back to back on main differed.
- Measured at the moment the last script ran: 22 of 193 paintings already in on a quick load, 162 on one held back six seconds.

**The mend** (`js/engine.js`, `loadAll`): the sprites' paintings are still decoded one at a time, but written in all together, and only once every script tag has run and every `DOMContentLoaded` handler with it. No module ever sees a person's painting, or half of them, before all the modules are there. The textures and the first-person hands are written as before: they come first, and the extras (the Long Night, the Flume, the Cantabile, Phase 22) paint their own walls from them as their scripts load. Holding the textures back too was tried and left 76 of the extras' textures unmade.

**The look is unchanged.** All 2,682 sums of every sprite and texture, at new game and again after visiting every map, are the same in the mended game as in main's usual (quick-load) game.

**Tests.** `test/artorder.test.js` (new, 6 checks): one game loaded quickly and one with the scripts after the boot held back six seconds have the very same 1,032 sprites and 305 textures; no painting is in `Engine.sprites` while scripts are running. `smalllife` 6 of 6 (it failed about one in two). `r3d21` 24 of 24 three times running, the Oakhaven check among them. `deepsky113` 19 of 19, `doors`, `folk14`, `skin124`, `own124`, `paintfolk76`, `pixelfolk75`, `creatures`, `body21` green.

## 2. The third pump man changes places [PROPOSED]

**Owed from** Phase 127 (the design's line: "the third man of each set changes places with one on the handle every 40 strokes; reduce motion: no change"). The book has the dozen "working the long iron handles in pairs" (MS 1777); that a third stands ready is `js/rite43.js`'s own, and that he takes a turn is the game's.

In the Root-vault casing (`js/quarrywork127.js`), every forty strokes one man steps back from the handle and the ready man steps up, the left hand and the right by turns. Each set is a third of the way round from the last, so the room never changes all at once. The two pass each other, each keeping to his own left. Where each man stands is a pure function of the game's clock: nothing is kept, nothing is saved, no dice are thrown. Under Reduce motion nobody changes places. `test/callings127` 97 of 97 (five new checks, 25b).

![The pumps at the change](../../screenshots/owed30-pumps.jpg)

## 3. The Kestrel's tanks after dark

**Owed from** the cheap wins of 26 Nov ("The tanks do not yet glow after dark. The book says they glow."). Book One, MS l. 674: "four lift-tanks slung beneath her keel glowing the faint cobalt of drift-glass".

After dark the four tanks keep their cobalt while the hull dims with the sky, in both views (`js/sky.js`, `js/light21.js`). By day nothing changes. A new check in `test/sky`.

![The Kestrel after dark, 3D view](../../screenshots/owed30-kestrel-night.jpg)

## 4. The grass tufts at twice the size

**Owed from** Phase 128a ("The grass tufts drawn again at twice the size": the findings had them reading as blocks at arm's length at 40 by 34). The three painted tufts are cut again at 80 by 68 from the same sources with the project's own tool (`tools/art/painted20/key.py`). The engine sizes a sprite by its place in the world, so they stand as tall as before. Top row before, bottom row after:

![The tufts before and after](../../screenshots/owed30-tufts.jpg)

## 5. The road to the Redoubt

**Owed from** the ruling of 26 Nov (the roads' findings, decision 3). The wall's west gate said "the road to the Redoubt with its ninety posts"; no book has ninety posts. It now says "the road to the Redoubt", with its French (`js/rift100.js`, `tools/i18n/p100-rift.tsv`).

## 6. The shared-game suite's thirty-foe scene

`test/sync19` failed by turns. Its bandwidth check ran thirty foes chasing by unseeded dice and measured 10 to 18 KB/s from one run to the next against the 20 KB/s it allows. The scene's dice are now seeded in the test; the limit is not moved. Five runs: 13.2, 13.6, 13.2 and 16.1 KB/s on the four that reached it. **Not mended:** the suite's prediction check ("max correction under 0.3 tiles") still fails when the build machine stalls while a key is held (one run in five tonight, 0.78 tiles). That is the machine, not the game, and it is noted so the next red is not a surprise.

## 7. Still owed

Each of these is a build with its own reading of the books, not a small piece:

- **The Carrow Bore made to loom** (the owner, 30 Nov, 8:35 pm: "yes add it to the owed list"). The book: "The Carrow Bore hung in the middle of it on its chains. Its head was buried in the Root to the collar, turning, turning, and where it went in, the Root bled." (Book One, MS l. 1775). In the game it is about one storey tall under a one-storey roof. With it, the owner's ruling of the same minute: **ceilings may differ from place to place**, for depth. The Root-vault is the first place to raise (`map.ceilZ` is already there, one height for a whole place); a roof that changes from room to room is engine work in both views.
- **The mail-cart and its carter** on the Long Common (Book One, MS l. 2622: "the mail-cart brought this up from the Greenroot road. It's been chasing you a fortnight.").
- **An errand for Abel Sedge**: turf for the clearing's charcoal clamps (Book One l. 604, 608). Abel is the game's own (in no book).
- **Greenroot shut up and frightened** (the owner's ruling of 26 Nov): a few faces at windows, one door that opens, the three "nobody" lines reworded.
- **Kaelen's needle as a pinch** (finger and thumb together, in two hand styles).
- **The Opus builder's line**: Phase 127b (the Flambeau Penitent, the Clerk, the Quarry-Hand at the Rite pumps), the headframe's wheel at the shift change (3D view), Phase 126b, Phase 114.
- **The next faces**: six were painted the same night (Merrin Oake, Tomas, Ilse Brennan, Lissa Merrow, Hob Wendle, Umber) and go in as Phase 124g on their own branch. The lamplighter and the crowds wait for the next day's allowance on the owner's Hugging Face.

## 8. The full run of every suite

All 234 suites were run on this branch: 233 two at a time, and the 3D suite (`r3d21`, 24 of 24) alone. 222 of the 233 were green in the two-at-a-time run. Each of the eleven that was not was run again alone with the machine quiet, and all eleven were green alone: `air11`, `greening14`, `deepsky113`, `partner19`, `sprites21`, `deep16`, `flume16`, `kit12`, `screens`, `net19`, and `sync19` (green on two of three runs alone; the third was its prediction check, as in section 6).

**One thing learned, for the next full run.** `air11`, `greening14` and `deepsky113` each compare a frame of Oakhaven between two games, and each went red only while two suites shared the machine. The cause is the first optimisation's rule for slow frames (`js/paintfolk76.js`: when a frame takes over a twentieth of a second, fewer walking people are repainted in it, and the rest keep their last picture). A loaded build machine makes slow frames, so the two games being compared can be a walking-step apart. That is the rule working as meant on a slow machine, not a fault in the game; these three join the suites best run alone.
