# Phase 129: The Carrow Bore, hung

1 December 2026. The owner, 30 November: add the Carrow Bore to the owed list, and "each ceiling doesn't just have to be at character height it can vary for more depth and to make things more interesting".

## What the book says (Book One, full manuscript)

- l. 1771: "a chamber the size of the Chapel of the Pure Note ... Its walls were root ... rising out of the dark below and away into the dark above."
- l. 1775: "The Carrow Bore hung in the middle of it on its chains. Its head was buried in the Root to the collar, turning, turning, and where it went in, the Root bled. Green-gold glass welled out of the wound in a slow thick stream and ran down into the channels cut in the platform floor"
- l. 1817: "a drum of brass and glass on the bore's collar, where the head met the shaft"
- l. 2966: "The wall of it curved up and over them like the inside of a bell"
- l. 2970: "Down here it was a machine the size of a barn, and its head was buried in the wall of the Root to the collar"
- l. 2998: "the casing platform, ten feet from the bore's collar, where the chain-drums came down"

## What was wrong

The Root-vault had a roof one storey high, like a cottage. The Bore's painting stood 2.2 storeys tall under it, so in the Classic view it poked through the roof, and in the 3D view the roof cut it off. Its whole screw showed, where the book has the head "buried in the Root to the collar". Nothing held it up.

![Before](../../screenshots/p129-bore-before.jpg)

## What was built

`js/bore129.js`, with its own switch in Options, **"The Carrow Bore on its chains"** (off in the Original preset, on in the others; it is built once and costs nothing per frame). With the switch off the Root-vault is exactly as it was.

- **The roof of the Root-vault is 3.4 storeys up.** The engine already allows each place its own roof height (the Greenroot chapel, the belfry, the quarry and others use it); this place now does too.
- **The Bore hangs.** A new painting, made in code from the old one: the works above the lower collar at twice the detail, four chains running from the works up to the roof, and green-gold glass welling at the foot, which glows. The screw is not drawn: it is in the Root. It reaches from the floor to the roof.
- **Nothing else is touched.** Where it stands, its name, what using it does, and the Rite are as they were.

| Classic view | 3D view |
|---|---|
| ![Classic](../../screenshots/p129-bore-classic.jpg) | ![3D](../../screenshots/p129-bore-3d.jpg) |

## Invented, for the owner's word [PROPOSED]

- The roof's height, 3.4 storeys. The book gives no figure, only "the dark above".
- Four chains. The book says "its chains" and "the chain-drums".
- The glass shown as a mound at the Bore's foot. The book has it run into channels in the floor; the channels are not drawn.

## A correction

On 30 November I told the owner that every indoor place in the game has a roof one storey high. That was wrong. Many places already have their own height: the Greenroot chapel (2.5 and 2.6), the belfry (3.3), the quarry (2.7), the dry flume (2.2), the Hanger (2.1), Longnight (2.6), the Vigil (2.2), the Pilgrim's place (2.2), the Antler (1.3 and 2.1).

What the engine cannot do is change the roof's height from room to room inside one place. The whole Root-vault is therefore 3.4 storeys, the passages included. A roof that steps up and down within one place is engine work in both views and is not done.

## How it was checked

- `test/bore129.test.js`, 17 checks, written first: the roof's height; the Bore reaching it; the chains unbroken to the roof; the screw not drawn; the glass at the foot lit; the switch off giving back the old Root-vault exactly, and matching a game that never loaded this file; on again the same; no dice; French present.
- The related suites, one at a time on a quiet machine: listed with their results in section "The run" below.
- The pictures above were looked at in both views.
- **Not done:** a full run of all 235 suites (the owner needed everything merged so he could change GitHub accounts); a look on the owner's phone or laptop; a Codex review (its allowance is used up).

## The run

Twenty-eight suites, one at a time, on the branch:

| Suite | Passed | Failed |
|---|---|---|
| `bore129` | 17 | 0 |
| `callings127` | 97 | 0 |
| `rite43` | 34 | 0 |
| `greening14` | 49 | 0 |
| `air11` | 64 | 0 |
| `songcraft12` | 1 | 0 |
| `screens` | 60 | 0 |
| `gates` | 41 | 0 |
| `nerves13` | 16 | 0 |
| `presets` | 7 | 0 |
| `text121` | 68 | 0 |
| `strangers125` | 24 | 0 |
| `story-i18n` | 17 | 0 |
| `pwa18` | 88 | 2 |
| `firesmoke` | 1 | 0 |
| `rigging12` | 108 | 0 |
| `score` | 1 | 0 |
| `boots125` | 72 | 0 |
| `doors` | 10 | 0 |
| `sprites21` | 9 | 0 |
| `surfaces` | 3 | 0 |
| `painted` | 26 | 0 |
| `cinema14` | 12 | 0 |
| `smalllife` | 1 | 0 |
| `light21` | 21 | 0 |
| `gpu18` | 19 | 1 |
| `deepsky113` | 19 | 0 |
| `r3d21` | 24 | 0 |

- **`pwa18` (1 of 89 red in that run):** the offline list was stale, because the Bore's file was changed after the list was last made. The list was made again (`node tools/pwa/precache.js`; `--check` says current) and `pwa18` then passed 89 of 89.
- **`gpu18` (1 of 20 red in that run):** the check that compares frames of the Root-vault between two pages. Other jobs were running on the machine at that moment (the offline list being made). Run alone three more times it passed 20 of 20 each time. It is on the list of suites that go red under load (`light21`, `gpu18`). It was red once and the cause was not proven beyond that; if it goes red again in the Root-vault on a quiet machine, look at this phase first.
- **`bore129`** was run again after the last change to the file: 17 of 17.

## French

| English | French |
|---|---|
| The Carrow Bore on its chains | Le Forage Carrow à ses chaînes |
| the Root-vault's high roof, and the Bore hung from it | la haute voûte du caveau de la Racine, et le Forage qui y pend |

## Files

`js/bore129.js` (new), `test/bore129.test.js` (new), `tools/i18n/p129-bore.tsv` (new), `index.html` (one script tag, before `js/mast123.js`, which stays last), `locales/story/fr.json`, `sw.js`, `screenshots/p129-bore-before.jpg`, `p129-bore-classic.jpg`, `p129-bore-3d.jpg`.
