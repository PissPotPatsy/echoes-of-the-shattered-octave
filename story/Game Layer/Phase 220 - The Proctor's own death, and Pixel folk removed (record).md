# Phase 220: the Proctor's own death, and the "Pixel folk" row removed

25 December 2026. Branch `p220-the-foes`. The owner, 00:29: "guesing at the numbers is fine for now. you can write him his own. what do you mean pixel folk? proceed".

Read as: the numbers for breaking free of the press stay as they are; the Proctor gets his own death line; the list of foes begins. He asked what "Pixel folk" was before it went, so it was explained and measured first (below).

## The Proctor's death

**The fault.** `js/game.js` killEnemy gave the Legionnaire's death to every foe marked `core`: "The bell goes still. Inside it, a voice says: … Three times." The Proctor is marked so because core-stunning blows and the Song *Read the Name* work on him. He has no bell and no core. He is a man.

| What the books say | Where |
|---|---|
| The terms of service "require the surrender of the name and the family, so that the proctor may not be leveraged" | Book One, l.4411 |
| Thrown from the ship, "the man made no sound going down, because he had been trained not to" | Book One, l.5568 |
| Struck in the jaw, "he *still did not make a sound*" | Book One, l.4331 |
| His own surrendered name, read to him, stops him | Book One, l.4403 to 4411 |

**Now.** "The proctor goes down without a sound. He was trained not to make one. No name comes: he gave it up to the Office when he took the coat." No bell sounds, and no name goes in the ledger, because nobody has said it. If his name was read to him first, by Sable in the Sunken Court or by the Song, it is known, and it is kept.

**The same mistake elsewhere, put right for him:** standing close no longer gives a voice "murmuring inside the bell" (he is described instead); a bell's echo is not played or spent at him; the two coats that name the voice in a core leave him alone. The new flag is `nobell` on `ENEMIES.proctor`.

**Found by the review and put right.** The new line is sent to a co-op guest, as the bell's was (it was not, at first). He no longer gives the old synthetic groan as he dies (`js/voices.js`). The Malting's echo, "Assigned", could only be heard at a foe with a core, and the Malting has only proctors: it is heard at the hand-press there now, once they are dealt with, in the voice of a name from the game's own list (Sefa Lund) [PROPOSED].

**Seen for later:** a bell still sounds when he notices you. It is the only warning you get, so it stays until he has one of his own.

**Not done, and asked:** the Cutter-Man, Bosun Teller, the Outrider, the Hushwarden and Captain Brennick die with the same bell line. The words proposed for them are in the list for ruling.

## "Pixel folk (pilot)"

The pilot of 11 November: Kaelen, Lyra, the orchardmen and the Legionnaires redrawn as pixel art. The owner chose the paintings, and they were given the movement instead. Its switch stayed in the Options, off.

**Measured** on 768 pictures (the four figures, eight sides, standing, walking, hurt and talking, each attack pose, as a person and as a foe), switch on against off: as they appear in the game (Kaelen, Lyra and the townsman as people, the Legionnaire as either), no picture changes. The only 288 that change are Kaelen, Lyra and the townsman drawn *as foes*, which the game never does. The row is gone. The skeletons and poses in that file stay: the paintings move on them.

## The list of foes

`Phase 220 - The foes, a look and a way of fighting for each (for ruling).md`: 23 human-shaped foes, each with what the books say, a look, its moves, how it fights and how it is beaten, and five questions for the owner. Nothing in it is built. The hounds, swarms and beasts are a later list: the books say of the hounds that they "do not bite; they **harmonize with you**" (Vol II, l.462).

## Checked

37 suites run on this branch and passed, `order158` among them. New: `test/proctordown220.test.js` (8), of which four failed on `main` before the change. `callings126` 7b and `gear114d` were taught that a proctor has no bell. The full run was not made: the change reaches little. Every quotation in the list was checked by a reviewer and again by script.

Skills used: `octave-phase-cycle`, `mattpocock-skills:tdd`, `agentic-council:artisan-motion-design`.
