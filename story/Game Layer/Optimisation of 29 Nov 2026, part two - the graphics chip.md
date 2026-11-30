# The optimisation of 29 Nov 2026, part two: the graphics chip (record)

The owner, late on 29 Nov: "what can be done then to help the framerate? My phone plays Diablo immortal very very well and I feel like that is a much more demanding game than this one." The phone is a 2026 Moto G Power: a MediaTek Dimensity 6300 (two Cortex-A76 cores at 2.4 GHz and six Cortex-A55), a Mali-G57 MC2 graphics chip, a 1080 by 2388 screen at 120 Hz, 8 GB of memory, Android 16. He also chose two items from part one's list: "building the map when you first enter and the step far off people". No lore is touched.

## 1. Why the phone plays Diablo and not this

The game has two views. **Classic** paints every pixel in JavaScript on one processor core; the graphics chip does nothing. **True 3D** (`js/r3d21.js`) draws with the graphics chip, as Diablo does. One of the phone's two fast cores is roughly what the speed measurement's "processor slowed four times" stands for, so part one's numbers are a fair picture of it: the Classic view gives 15 to 25 frames a second there even after part one.

What was found in the code:

1. **The safety net sent phones and laptops to the Classic view for good.** On a phone the game starts at Medium with True 3D on Auto. R3D's own net then skipped one second, took the median frame over the next four seconds of play, and if that was under 30 frames a second it set the view to Classic and stored the choice as settled. Those are the heaviest seconds of the whole game (people's pictures being painted, shaders and textures first used). One slow window, and the graphics chip was never used again.
2. **The first-launch net did the same before easing anything else.** On a machine with four cores and a real graphics chip (the owner's laptop) the game starts at Cinematic. When frames were slow, `js/max20.js` first sent the 3D view back to Classic, at Cinematic, and only then eased the preset. Its warm-up skip was also one second.
3. **The 3D view drew a large picture.** Three-quarters of the screen's own pixels on Low and Medium, all of them with 4x smoothing on High and above: about 1,790 by 608 on this phone at Medium (1.09 million pixels a frame). Phone games draw a small picture and scale it up.

## 2. What was changed

1. **A drawing size for the 3D view, on a ladder** (`js/r3d21.js`): 100, 80, 65, 50 and 40 percent of the preset's own size. Options has a new row, "3D drawing size": Auto, Full, Three-quarters, Half. On Auto the net moves it down, never up. A small dense screen (a touch screen at two device pixels or more to the point) begins at the first notch that keeps the picture under 600,000 pixels: about 1,160 by 400 on the owner's phone, still sharper than the Classic view's 640 by 300. Once eased below 70 percent there is no smoothing pass.
2. **A fairer net.** Three seconds of warm-up are let pass at the start and after every change of place. A slow window (a median under 30 frames a second over four seconds of play) first takes one notch off the drawing size. Only with no notch left, or a size set by hand, and two slow windows running, does an Auto 3D view go back to Classic. Twenty seconds of smooth play settles the renderer; the size goes on easing for as long as it is on Auto.
3. **A verdict the old net stored is tried once more.** A stored "Classic, settled" that does not carry the new net's mark is read as Auto, not settled. A player who chose Classic by hand after the old net had settled is put back to Auto once by this; choosing Classic again keeps it.
4. **The first-launch net** asks R3D for a smaller picture before it eases a preset, and no longer sends it to Classic. Leaving 3D is R3D's own net's last resort, at Medium. Its warm-up is three seconds.
5. **Far-off people step less often** (`js/game.js`, the owner's pick). A wanderer, a Hollow on its round or a foe at rest more than sixteen tiles from every traveller (the co-op figure counts) takes its steps fifteen times a second, each with all the time that has passed, so its clocks and the ground it covers are the same. Anyone near, and any foe roused, stunned or looking into a noise, steps every time. What is owed is kept beside the entity, never on it, and begins afresh on each change of place; each one's turn is set by where it stands when first seen far off, not by its place in the list, so two games that load the same place step their people alike. A hidden co-op figure is not a traveller. No new draw on `Math.random`.
6. **The roads' spot search** (`js/roads86.js`). The owner's other pick was building a map when it is first entered. The build was profiled first: one file took between a quarter and a third of it, looking for ten spots along each of eight roads by asking every door and every person about every tile. It now marks the ground near doors and people once and reads the walk in the order it was made, and finds the very same spots.
7. **The Performance overlay** (Options, or F10) has a new first line: which view is drawing, at what size, and what the world's step costs a frame. Those three numbers say whether a slow machine is short of processor or of graphics chip.

## 3. Measured, and not measured

| | before | after |
|---|---|---|
| The world's build (new game or load), quiet desk machine | 1,394 ms | 1,178 ms |
| of which the roads' spot search | 377 ms | 74 ms |
| Classic, Low, settled, processor slowed four times: Oakhaven | 19.5 fps | 18.7 fps |
| the same: the Deep Woods | 27.0 fps | 27.8 fps |
| The world's step over six seconds: Oakhaven | 973 ms | 989 ms |
| the same: the Deep Woods (many foes at rest) | 598 ms | 529 ms |

**Far-off stepping is worth almost nothing**: within the noise in a town, about a tenth off the step (one frame in a hundred) in the woods. The step is spread thin across about a hundred small tickers, and the people's own loop is a sixth of it. It is correct and stays, but it is not where frames are.

**The graphics chip's half could not be measured here.** This machine has no graphics chip; its 3D numbers are a software stand-in. That the net parked phones in Classic is read from the code and shown by `test/r3dsize`. What the Mali-G57 makes of the 3D view at 600,000 pixels is for the owner's phone to say, by the overlay.

**Building each map when first entered** is not done. It would shorten the start of a game (about a second on a desk machine, four or so on the phone), not raise the frame rate, and about a hundred files add their places inside one chain; it remains a phase of its own.

## 4. Tests

- `test/r3dsize.test.js` (new), 18 of 18: an old verdict is tried again; the warm-up is not judged; a slow window takes a notch and the picture is smaller on the next frame; down to the smallest size and no further; two slow windows with no notch left go to Classic, with the notice; the new verdict is kept at the next launch; Classic chosen by hand stays; a phone's screen begins under 600,000 pixels and the notch is remembered; smooth play settles; once settled the size still eases and 3D is never left; a size by hand is not moved; the Options row.
- `test/farfolk.test.js` (new), 14 of 14: a near wanderer takes every step, a far one a quarter of them over the same ground with its clock true; a far foe at rest likewise and never with more than a fifteenth of a second at once; a near foe and a roused foe every step; coming near pays what is owed; the co-op figure counts as a traveller.
- `test/roads86.test.js`: the old search kept word for word; the new one finds the same spots and the same walk on all eight roads with three sets of marks each, asking under half the distances. 19 of 19.
- `test/calendar11.test.js`: the overlay's new line.
- `test/max20.test.js` 9 of 9 with the longer warm-up.
- French for the Options row and the overlay line in `tools/i18n/p21b-size.tsv`.

## 4b. Pictures

Taken at the phone's screen size on the build machine (no graphics chip: its frame rate there means nothing).

![The 3D view on the automatic size, with the overlay](../../screenshots/opt2-phone-auto.jpg)

![The smallest size the ladder goes to](../../screenshots/opt2-phone-smallest.jpg)

![The Options row](../../screenshots/opt2-options.jpg)

The overlay's last line, "JS heap", is the browser's own rough figure and is not to be trusted to the megabyte (it read 242 MB in these pictures while the measured heap was 47 MB, with the pictures and maps on top of that). Measured properly on 30 Nov: the game's own heap is 40 MB in play in the Classic view and 47 MB in the 3D view, after 16 MB at the title; pictures, maps and textures add 50 MB and more as the moving paintings' store fills (up to about 70 MB of its own). Between 100 and 200 MB in play, all told; not what slows a phone with 8 GB.

## 5. For the owner's phone

After the update, open the game as before. A stored "Classic for good" is cleared by itself. In Options: the renderer row should read "Auto: True 3D"; "3D drawing size" should read "Auto" with a percentage; turn on "Performance overlay" and read its first two lines in a town. With the world's step on one of the phone's fast cores, a steady thirty or so in towns is the honest aim, more in small places.

## 6. Next, in order of what it would give

1. **What the phone's overlay says.** If the step is the larger part: thin the hundred tickers (the largest are `thin29`, `narrow28`, `life60`, `upgrades`, `festivals12`, `kit12`, `smalllife`, `gear87`, a third of the step between them). If the picture is: a lower starting notch, and lighter lighting in the 3D view at Low.
2. **The moving paintings' own cost** (about 6 ms a picture on a desk machine, some 25 ms on the phone): seen edge-on, the painter walks the whole width of a limb for every pixel. This is the largest piece of JavaScript left in the first seconds in either view.
3. The newer places' textures painted on arrival, not at load; the script files packed (the owner's ruling).
4. Building each map when first entered, as a phase of its own.
