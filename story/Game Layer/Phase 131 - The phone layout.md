# Phase 131: the phone layout (3 Dec 2026)

**The owner, 3 Dec 2026, 5:44 pm:** "What can we do about the UI for mobile devices? The section that starts with char and ends with weapon needs some work so that I can play on my phone without touching anything important or covering my phone screen." Earlier the same day: "when you send screenshots send them in the cinematic setting". He plays on a Moto G Power (2026), held sideways, and is building an APK of the game for it.

No lore is touched. This is the game's own screen furniture.

## What was wrong

On a phone held sideways the picture keeps its own shape (8 by 5), so a Moto G's long screen leaves a dark strip about 2 cm wide at each side. The touch buttons (Strike, Use, Run, Throw, Songs) sat on the picture instead of in those strips. The bar's eleven buttons (CHAR, INV, SONG, LOG, MAP, REST, NAMES, HELP, MURMUR, SAVE, WEAPON) sat where the left thumb rests, and any touch on one opened its panel at once. Strike sat on top of the compass.

![Before](../../screenshots/p131-before.jpg)

## What was built

`js/phone131.js` (loaded just before `js/mast123.js`), a few lines in `js/game.js`, `test/phone131.test.js` (41 checks), `tools/i18n/p131-phone.tsv`.

With the touch controls on and the new switch on (Options, Controls, "Phone layout", on by default):

- **The bar's eleven buttons give way to two.** They are not drawn and do not answer a touch. **Menu** opens a sheet of ten large buttons that do what the bar's did: Character, Inventory, Song-book, Logbook, Map, Rest, Names, How to play, Murmur, Save and options. **Weapon** changes to the next weapon in one tap, for a fight. Things picked up now fly to the Menu button, where the inventory lives.
- **The bar is safe to touch.** A thumb on its left half is the stick, on its right half turns the view, as the picture above it does.
- **On a phone held sideways the controls move into the dark strips.** The left strip: Menu and Weapon at the top, and the stick everywhere below them (a faint ring shows where the thumb goes). The right strip: Strike across the bottom, Use above it on the right, Run, Throw and Songs, and above them the buttons that come and go (Body, Cover, Purse, Hook, Bash, the fork, Mode). When many show at once they all shrink to fit. A drag anywhere in the right strip turns the view; a tap there does nothing, so a resting thumb never strikes. Nothing sits on the picture.
- **On a tablet** there are no strips: the buttons stay over the picture as before, and Menu and Weapon sit at its top right.
- **Switched off**, the game is exactly as it was, and the choice is kept between visits (`localStorage` key `octave-phone131`). With a mouse nothing changes.

Cut-scenes hide Menu and Weapon as they hide the other buttons, and all of them are away while a panel is open.

| The owner's phone, 3D view | Every button that can come at once |
|---|---|
| ![3D view](../../screenshots/p131-phone-3d.jpg) | ![All buttons](../../screenshots/p131-phone-all-buttons.jpg) |

| The Menu sheet | A tablet |
|---|---|
| ![Menu](../../screenshots/p131-menu.jpg) | ![Tablet](../../screenshots/p131-tablet.jpg) |

All pictures on the Cinematic preset, at the Moto G's size (915 by 412 CSS pixels) and a 1024 by 768 tablet.

## Sizes

On the Moto G each strip is 127 CSS pixels (about 2.2 cm). The buttons are 54 pixels (about 9 mm), Strike 114 by 65. With all eleven right-hand buttons showing they shrink to about 44.

## Decisions that are the owner's

- **The empty stone where the bar's buttons were.** It is left plain. It could hold larger health, stamina and voice bars, or their names.
- **Which buttons belong in which strip.** Menu and Weapon on the left (the left thumb is free between steps), everything that acts on the world on the right.
- **Whether a tap in the right strip should Use or Strike** as a tap on the picture does. It does nothing now, so a resting thumb is safe.

## Checks run

`phone131` 41 of 41; the suites that touch the touch controls, the bar or the panels: `touchlink36`, `frames`, `playtools`, `flourish11`, `arms12`, `rigging12`, `origins`, `motion10`, `needs`, `hardcore`, `law`, `roads15`, `weather`, `travel`, `story-i18n`, `pwa18` (results in the pull request).
