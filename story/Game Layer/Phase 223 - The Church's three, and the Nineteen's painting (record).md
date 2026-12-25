# Phase 223: the Church's three, and the Nineteen's painting

25 December 2026. Branch `p223-the-churchs-three`. The owner, 07:09, shown the Nineteen's painting: "I approve and you can proceed". The three are entries 11 to 13 of the list he approved at 01:57 (`Phase 220 - The foes, a look and a way of fighting for each (for ruling).md`).

## A Flambeau of the Chain

| What he does | Where it comes from |
|---|---|
| Marches at you, and runs if you run | "coming at a run" (Book Two, Part Two, l.3047) |
| Never flinches, gives ground or stops for a wound. A parry stops his blow but does not stagger him. A Song that holds a man for longer still holds him | the approved list |
| Lets out chain (0.85 s), and the censer goes round him three times. It finds you at the end of the chain | "their censers swinging" (l.3029) |
| Close against him the chain is too long to touch you | the approved list |
| Stay there and he winds the chain round his fist (1 s) and strikes with what is left: step out | Crane "with the chain wrapped around his fist" (Book One, l.181). Added |
| Every third time he lifts it over his head and brings it down in a line before him: step aside | the approved list. The small fire it leaves is added |
| Put down, he sits with his censer in his lap | Book Four, Part One, l.758 |

The chain round the fist was added because without it the safe place inside the swing would have ended the fight.

## The Lamplighter of the Seventh Chain

| What he does | Where it comes from |
|---|---|
| Sets the lit end of the stave on the boards, and runs a ring of fire round you (about 4 s) | the approved list |
| Closes it, lifts the stave, brings it down, and everything inside burns | added, from the Flambeaux who "raised" a stave and its fire "flared" (Book One, l.2271) |
| Cross the line first, and he has drawn it round nobody: he leans on his stave for 1.5 s | crossing it is in the approved list; the leaning is added |
| Will not cross his own fire. Over it he pushes you with the shaft | the approved list |
| Near him, sweeps the stave round before him and leaves fire along it | the sweep is in the approved list; the fire along it is added |

- He used to drop fire where you stood every five and a half seconds. That is gone: he only burns what he draws.
- He begins a ring only where there is floor for him all the way round. Near an edge or a wall he fights you with the stave alone.

## Brother-Captain Aurel Sant

| What he does | Where it comes from |
|---|---|
| Always the same order: the stave high and down in a line; the stave low and round; both hands wide, and the fire climbs; then he bows | "almost a service" (the approved list). The bow is added |
| The low one goes under a guard: only a step back saves you | added, so that it is not the Lamplighter's sweep over again |
| When his hands open, stand close to him or stand off: the light falls in the ring between, and the ring is drawn on the ground | added, from the list's "both hands wide" |
| His fire is his life. As he fails it sinks into its cage, his reach shortens, and the shade that holds the white off you both draws in | Crane's fire, as high as a forearm, then guttering (Book Two, Part Two, l.1581 to 1595); "burning as long as faith did" (Book Four, Part One, l.790) |
| Where his stave comes down it burns, and the white stands off it for a while | as before (Phase 95), but where he strikes |
| His fire goes out, and he kneels where he is | as before; now he is seen to do it |

A thin line on the ground shows how far his shade goes.

## Glass-fire

- Fire on the ground burns whoever stands in it (5 a second). Fire that has hit you takes in your coat for three seconds more ("Her coat was on fire", Book Four, Part One, l.762).
- What is fire-proof (Phase 201) counts against both.
- In the book glass-fire burns until its bearer's faith goes (Book Four, Part One, l.796 and 810). Here it burns out in seconds, so that it can be fought. [PROPOSED]

## The Nineteen

- Painted with SpriteCook, which the owner connected at 05:55. The first try had the electric look and the second the better crowd, but as living men. The two lined up, so they were put together by hand (`tools/art/foes221/nineteen-mix.py`), with seven more men in the back row: nineteen.
- It moves in the painting, with a plain blow for now. Its own fight comes with the far places.
- It gives off its own cold light in the Winch-Deep.

## How it is made

- `js/church223.js`: the three fights, the fire on the ground, and the censer at the end of its chain. It uses the parts `js/office221.js` lends.
- `js/figs223.js`: the three men's moves, moved out of `js/figs222.js`, and the Nineteen's sheet. New in the kit: a flame that is a part of its own and can sink; a second state of every move (Sant with his fire low); a thing let out to the length of its chain.
- `js/heights92.js` and `js/pilgrim95.js` no longer have fire of their own.

## Co-op

The host decides and the guest sees it: what each is doing, the censer going round, the ring as it is drawn, whose coat is burning, and Sant's shade as small as it is. The Lamplighter finishes a ring on the one he began it round. Aurel Sant's light can fall on both. Both need this version (the join refuses an older page with words).

## Left, and for the owner

- All the numbers are guesses until he has played.
- These are Claude's and not in the approved list: the chain round the fist; the small fire where the censer comes down; the flare when the ring is closed; the Lamplighter leaning on his stave after it; the fire his sweep leaves; the burning coat; standing close or far when Sant opens his hands; the low stroke that goes under a guard; and Sant's bow.
- Two of the moves are alike in one way: the Flambeau's censer brought down and Sant's high stroke are both a line you step out of.

## Checked

- Two new suites: `test/church223` (25) and `test/coopchurch223` (14, two pages playing together).
- Two reviewers read it, one the code and one the books and the words. What they found was put right. The chief faults were these:
  - The Lamplighter could walk out over the gulf as he drew.
  - Staggered while spent, he began again at once.
  - A parry made Sant say the same part of his service twice.
  - A blow could push a Flambeau back.
  - A burning coat outlasted being put down.
- `paintfolk76` found another: the new flame part had every weapon moved twice when a figure was stood on the ground, the Legionnaire's halberd too.
- 61 other suites were run, not the whole set of about 300. Three are red, and the same three are red on `main`: `arms12` (two spear checks), `opt12dec` (one), `visual` (one).
- `sync19` and `together19` failed at first on timing. `sync19` then passed twice here and twice on `main`. `together19` failed twice here at the guest's struggle against the Legionnaire's hold, and one time in two on `main` at the same place, so it is a weak test and wants mending.
- Cost: a ring of 36 flames adds nothing that can be measured to a step of the game (0.42 ms without, 0.40 with). A new picture of the Nineteen takes about 49 ms on this machine, where the Church's three take 15 to 26. They are painted a few at a time and kept.

Skills used: `octave-foe-fight`, `octave-phase-cycle`, `game-ship-loop`, `spritecook-generate-sprites`, `spritecook-workflow-essentials`, `gamegene:game-design-consult` (its guide only: its search tools are not connected in this chat), `mattpocock-skills:tdd`, `agentic-council:artisan-motion-design`, `superpowers:verification-before-completion`.
