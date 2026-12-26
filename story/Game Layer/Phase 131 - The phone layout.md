# Phase 131: the phone layout, the objective on the compass, and Old Harrow's back (3 Dec 2026)

**The owner, 3 Dec 2026, 5:44 pm:** "What can we do about the UI for mobile devices? The section that starts with char and ends with weapon needs some work so that I can play on my phone without touching anything important or covering my phone screen." Earlier the same day: "when you send screenshots send them in the cinematic setting". He plays on a Moto G Power (2026), held sideways, and is building an APK of the game for it.

**A first version** put the touch buttons in the dark strips the picture left at each side. **The owner, 6:26 pm:** "I do not like the black strips on the side it must be a full screen game. Just put the strike, use, block, murmer or sing where its easily reachable with my left thumb. anything else that is not immediately necessary can be a smaller section that expands when clicked on. What is the best format used by mobile game developers maybe that's the route to look in. Also side note old harrow has 3 arms. Also I want current objectives to show up on the compass. one more thing how do I leave oakhaven?" Asked how the thumbs should share the work, he chose **"Stick left, actions above it"** (the walking stick bottom left, Strike and the rest in an arc just above it, the right thumb only turns the view), and for Block, **"Add a real Block"**.

No lore is touched by the layout. The objective's star follows the main road of Book One as the game already tells it.

## What mobile games do (the research, briefly)

The platform guides (Apple's game-controls guidance, Android's) and the large mobile titles (Diablo Immortal, Call of Duty Mobile, Fortnite) agree: the picture fills the screen and the controls sit on it, half see-through; a floating stick under one thumb; one large attack button with three or four smaller ones in an arc around it; only five or six controls showing at once, the rest appearing when they apply or kept behind a small button; and, in the larger games, a layout the player can drag about and mirror. Call of Duty Mobile's "left-side fire button" puts the attack where the left thumb can reach it while it walks, which is what the owner chose.

## What was built

`js/phone131.js` and `js/objective131.js` (loaded just before `js/mast123.js`), a few lines in `js/game.js`, one line each in `js/paintfolk76.js` and `js/people25.js`, `test/phone131.test.js`, `tools/i18n/p131-phone.tsv`.

With the touch controls on and Options, Controls, "Phone layout" on (the default):

**On a phone held sideways** (a screen at least 1.75 times as wide as it is tall):
- **The picture fills the screen.** The view above the stone bar is 320 by 150, almost a phone's own shape (2.13 to 1; the Moto G is 2.22 to 1), so it is scaled to cover the screen and the bar falls below it. On the Moto G about 8 pixels are trimmed at the top and 9 at the bottom. All the picture's layers (the CPU view, both GPU layers, the HUD layer, the Cinematic preset's veil) get the same box, so the 3D view and everything drawn over it line up, and touches land where they did.
- **What the bar showed comes back small over the top of the picture:** the compass across the top middle, with the quest marks and the objective's star and its name under it; the Greening and Hold timers under that; health, stamina, voice (and glass, when it is in you) and the Narrow as thin bars at the top right, with the Narrow's word under them.
- **The thumbs.** The stick floats wherever the left thumb lands on the left of the screen (a faint ring shows its home at the bottom left). At the bottom right, in an arc under the right thumb (**the owner, 7:14 pm: "move the buttons from the left to the right side please"**; they had been in an arc above the stick, as he first chose): **Strike** (the largest; tap to thrust, swipe to slash, as before), **Block** (hold it: the guard stays up), **Use**, and **Sing** (a tap sings the last song again, the Murmur at first, and the button names it; a long press opens the Song-book). The buttons that come and go (Body, Purse, Cover, Hook, Bash, Mode, the fork) appear beside the arc only when they apply. The weapon and the day sit small at the left of the compass.
- **Top left:** **Menu**, a sheet of ten large buttons for what the bar's buttons did (Character, Inventory, Song-book, Logbook, Map, Rest, Names, How to play, Murmur, Save and options), and **+**, a small tray that opens with Run, Throw, Weapon and the Song-book and closes after a choice or six seconds.
- **The right thumb** also turns the view anywhere on the right that is not a button; a tap there uses or strikes, as before.

**On a tablet** a picture cut to the screen's shape would lose a third of its width, so the buttons stay over the letterboxed picture as before; the bar's eleven buttons give way to Menu and Weapon at the picture's top right, and a touch on the bar steers or looks.

**Switched off**, the game is exactly as it was, and the choice is kept between visits (`localStorage` key `octave-phone131`). With a mouse nothing changes.

**Block.** The game already had a guard, which I missed when I told the owner it had none: F raises it (`triggerBlock()`, made to work by `js/guard.js` in Phase 10). For the first instant a blow is turned aside; after that it is halved, or cut to a third with a shield; crossbow bolts, traps, falls and Songs are never blocked. The touch Block button raises the same guard and, while held, keeps raising it. No new rule was needed.

## The objective on the compass

`js/objective131.js` follows the main road of Book One from the story's own flags and puts one star on the compass for the next step: a white star with a gold rim, larger than the quest diamonds. When the place is on another map the star is on the door that leads there.

| Step | The star | Until |
|---|---|---|
| 1 | Old Harrow, at the North Gate | you have met him |
| 2 | Lyra Ashgrove, Cooper's Row (the door of her house) | she has asked you to find Kaelen |
| 3 | Old Harrow: the North Gate | he has unbarred it |
| 4 | Kaelen Vance's hut | you have met him |
| 5 | The coil, in Depot Three (the quarry) | you carry it |
| 6 | Kaelen, with the coil | he has given you the pass |
| 7 | The shaft gate to the Root-vault | Hearthday's Rite has begun |
| 8 | The Siphon Casing | the bit has snapped |
| 9 | The North Gate: the Kestrel's line | Part Two ends |

After that the compass keeps its quest-giver marks as before; no star is invented for later steps. Options "Map Objective Markers" off hides the star with the other marks. On a computer the star is on the bar's compass.

**How to leave Oakhaven** (the owner's question): go to Lyra Ashgrove (Cooper's Row, the green door, south side of the square); she asks you to find Kaelen Vance; then talk to Old Harrow at the North Gate, who unbars it on her word. The star now leads the way.

## Old Harrow's three arms

From the front Old Harrow is his painting. From behind he was drawn by the "moving paintings" (`js/paintfolk76.js`), which rig any painting it is given by eye. On Harrow it found no arms: his lantern hand, his staff hand and his belt knot are one dark mass at his waist, so all three were carried round to his back and showed through the cloak as three arms. `js/people25.js` already had a rig made for him by hand, with the lantern and the staff on their own arms; he now keeps that one (added to the moving paintings' "never" list). Its back is now painted as cloak from side to side, where before only a strip down the middle was. The white point on his hood, seen from every side, is not part of this. No automated check was found that tells his old back from the new one reliably (the lumps were the cloak's own colours), so this was checked by eye, in the pictures below.

| Before, from behind | After, from behind | After, from the side |
|---|---|---|
| ![Before](../../screenshots/p131-harrow-before.jpg) | ![After](../../screenshots/p131-harrow-after.jpg) | ![Side](../../screenshots/p131-harrow-side.jpg) |

## Pictures (Cinematic preset, the Moto G's size, 915 by 412 CSS pixels)

| Before | After, Classic view | After, 3D view |
|---|---|---|
| ![Before](../../screenshots/p131-before.jpg) | ![Classic](../../screenshots/p131-phone.jpg) | ![3D](../../screenshots/p131-phone-3d.jpg) |

| The "+" tray open, and Body beside the arc on the right | The Menu sheet |
|---|---|
| ![Tray](../../screenshots/p131-phone-tray.jpg) | ![Menu](../../screenshots/p131-menu.jpg) |

## Decisions that are the owner's

- **The button positions.** Chosen for the Moto G held sideways: the stick under the left thumb, the fight buttons under the right (the owner moved them there); the bigger mobile games let the player drag them. An Edit-layout screen is the natural next piece if these are not right.
- **Whether a tap on the right should still Use or Strike.** It does, as before.
- **Later objectives.** The star covers Book One's main road to the end of Part Two; the later parts could be added the same way.

## Checks run

`phone131` (all its checks, on the Moto G's size, a tablet and a computer), and the suites that touch the touch controls, the bar, the compass, the moving paintings and the panels (results in the pull request).


## Added 5 Dec 2026: the Lantern and the Pony in the tray

The owner: "yes add the buttons to the phones tray". A check of every keyboard key against the touch controls found two things a phone could not do:
- light the lantern (the U key);
- get up on the pony or down off her (the X key). Tapping her gets you up, but nothing got you down.

The "+" tray now holds Run, Throw, Weapon, Songs, **Lantern** and **Pony**, each closing the tray after use (`screenshots/p131-tray-lantern-pony.jpg`). The test is `test/phone131.test.js`. Every other key either has a button already or belongs to a panel or minigame with its own on-screen buttons.

## Changed 5 Dec 2026: "+" at the bottom, the arc brought down

The owner: "put the + button at the bottom and bring the buttons on the right down close to the bottom but in the same format".
- **The right-hand arc:** Strike, Block, Use and Sing keep their arc but stand 116 pixels lower (on a phone 412 tall); Strike is a thumb's width (30 px) off the bottom edge. The buttons that come and go round the arc moved down with it.
- **"+":** it now sits at the bottom, just right of the stick's home, and its tray opens along the bottom: Run, Throw, Weapon, Songs, Lantern, Pony.
- **The Menu** stays at the top left.

Picture: `screenshots/p131-low.jpg`.
