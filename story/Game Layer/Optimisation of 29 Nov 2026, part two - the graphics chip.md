# The optimisation of 29 Nov 2026, part two: the graphics chip (record)

The owner, late on 29 Nov: "what can be done then to help the framerate? My phone plays Diablo immortal very very well and I feel like that is a much more demanding game than this one." The phone is a 2026 Moto G Power: a MediaTek Dimensity 6300 (two Cortex-A76 cores at 2.4 GHz and six Cortex-A55), a Mali-G57 MC2 graphics chip, a 1080 by 2388 screen at 120 Hz, 8 GB of memory, Android 16. He also chose two items from part one's list: "building the map when you first enter and the step far off people". Both were looked into honestly: the first was profiled and its one large cost mended; the second was built, measured at nothing, and taken out (section 3b). No lore is touched.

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
5. **Far-off people stepping less often was built, measured, and taken out again** (the owner's pick; `js/game.js` is as it was). See section 3b.
6. **The roads' spot search** (`js/roads86.js`). The owner's other pick was building a map when it is first entered. The build was profiled first: one file took between a quarter and a third of it, looking for ten spots along each of eight roads by asking every door and every person about every tile. It now marks the ground near doors and people once and reads the walk in the order it was made, and finds the very same spots.
7. **The Performance overlay** (Options, or F10) has a new first line: which view is drawing, at what size, and what the world's step costs a frame. Those three numbers say whether a slow machine is short of processor or of graphics chip.

## 3. Measured, and not measured

| | before | after |
|---|---|---|
| The world's build (new game or load), quiet desk machine | 1,394 ms | 1,178 ms |
| of which the roads' spot search | 377 ms | 74 ms |

**The graphics chip's half could not be measured here.** This machine has no graphics chip; its 3D numbers are a software stand-in. That the net parked phones in Classic is read from the code and shown by `test/r3dsize`. What the Mali-G57 makes of the 3D view at 600,000 pixels is for the owner's phone to say, by the overlay.

**Building each map when first entered** is not done. It would shorten the start of a game (about a second on a desk machine, four or so on the phone), not raise the frame rate, and about a hundred files add their places inside one chain; it remains a phase of its own.

## 3b. Far-off people stepping less often: built, measured, taken out

The owner asked for it, and part one's list had named it as the other half of the step. It was built test-first: a wanderer, a Hollow on its round or a foe at rest more than sixteen tiles from every traveller took its steps fifteen times a second, each with all the time owed, so its clocks and the ground it covered came out the same.

**What it gave**, with the processor slowed four times, Classic view on Low, settled:

| | without | with |
|---|---|---|
| Oakhaven, frames a second | 19.5 | 18.7 |
| The Deep Woods, frames a second | 27.0 | 27.8 |
| The world's step over six seconds, Oakhaven | 973 ms | 989 ms |
| the same, the Deep Woods (many foes at rest) | 598 ms | 529 ms |

Within the noise in a town; about a tenth off the step (one frame in a hundred) in the woods. The step is spread thin across about a hundred small tickers, and the people's own loop is a sixth of it.

**What it cost.** Two full runs of every suite found that it made the game's random draws fall at moments that depend on how the frames happened to be paced. Nothing a player would see, but three suites compare two games step for step or frame for frame and went red: `folk14` and `partner19` (mended by setting each one's turn by where it stands and beginning afresh in each place), and `deepsky113` (the town at night differed on 2 of 4 runs, never in 9 on main: the count of random draws in the first second and a half of play was 88,445 on every page on main, and 88,442 or 88,444 with far-off stepping). Each mend was a rule added to protect a saving that could not be measured. (`sync19`, the shared-game suite, was first blamed too; it turned out to fail by turns with far-off stepping gone and on main as well: see section 4.)

**So it was taken out.** `js/game.js` is byte for byte as on main and `test/farfolk.test.js` is gone. `deepsky113`'s comparison is steady again (4 of 4). The measurement stands as the answer to "would stepping far-off people less often help?": no, not on this game.

## 4. Tests

- `test/r3dsize.test.js` (new), 18 of 18: an old verdict is tried again; the warm-up is not judged; a slow window takes a notch and the picture is smaller on the next frame; down to the smallest size and no further; two slow windows with no notch left go to Classic, with the notice; the new verdict is kept at the next launch; Classic chosen by hand stays; a phone's screen begins under 600,000 pixels and the notch is remembered; smooth play settles; once settled the size still eases and 3D is never left; a size by hand is not moved; the Options row.
- `test/roads86.test.js`: the old search kept word for word; the new one finds the same spots and the same walk on all eight roads with three sets of marks each, asking under half the distances. 19 of 19.
- `test/calendar11.test.js`: the overlay's new line.
- `test/max20.test.js` 9 of 9 with the longer warm-up.
- **The full runs.** Every suite was run twice on this branch with two runners (233 suites each time, `r3d21` apart). The reds of the second run, each run again alone: `couriers`, `skin124`, `songcraft12`, `cinematic24`, `deep16`, `pixelhands110`, `screens` green alone (time limits under load); `net19` the machine's; `deepsky113`'s cost check 1.0 ms against "under 1 ms" by turns, as on main; `deepsky113`'s town comparison was far-off stepping's and is steady with it gone; `sync19` and `smalllife`, below. After far-off stepping was taken out the suites nearest what is left were run again alone.
- **`sync19` fails by turns, here and on main.** It runs a host and a guest in real time and checks bandwidth, prediction and reconciliation against the clock. Tonight: 1 failure in 13 runs on main, and on this branch 4 in 8 with far-off stepping, 1 in 9 with everyone stepping in a shared game, 3 in 5 with far-off stepping gone altogether (the step then being main's own, byte for byte). Three different checks, never the same one twice running; the failures gather when the machine has just been busy. Nothing in what is left of this branch touches a shared game. It is a suite that needs a steadier clock, noted here so the next red is not a surprise.
- **Owed: two games do not always paint Oakhaven's people alike.** `test/smalllife.test.js` loads two fresh games and compares a frame of Oakhaven and the tavern. It fails about one run in five on main as it stood before any of this (1 of 5 on commit `44f6a2f9`), and about one in two since part one made the start two seconds quicker. Caught in the act: before the probe begins, one page has four of the prologue's people (`p17p_seraphina` and three more) that the other lacks, and eight recoloured townsfolk (`p16f_dockman`, `p16k_pennick`, `p17c_teague` and others) painted differently, from the same base paintings. Something makes or remakes those copies at a moment that depends on timing. Not found tonight. The same fault is the likeliest cause of `r3d21`'s Oakhaven check, which has failed by turns on main since 25 Nov. It is the next thing to find.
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

1. **Why two fresh games paint some of Oakhaven's people differently** (section 4, owed): it makes three suites unreliable.
2. **What the phone's overlay says.** If the step is the larger part: thin the hundred tickers (the largest are `thin29`, `narrow28`, `life60`, `upgrades`, `festivals12`, `kit12`, `smalllife`, `gear87`, a third of the step between them). If the picture is: a lower starting notch, and lighter lighting in the 3D view at Low.
3. **The moving paintings' own cost** (about 6 ms a picture on a desk machine, some 25 ms on the phone): seen edge-on, the painter walks the whole width of a limb for every pixel. This is the largest piece of JavaScript left in the first seconds in either view.
4. The newer places' textures painted on arrival, not at load; the script files packed (the owner's ruling).
5. Building each map when first entered, as a phase of its own.
