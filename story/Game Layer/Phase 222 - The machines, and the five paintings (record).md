# Phase 222: the machines, and the five paintings

25 December 2026. Branch `p222-the-machines`. The owner, 04:24: "yes the paintings look good. Yes the hushwarden should hurt the player or players." The machines are entries 1 and 2 of the list he approved at 01:57 (`Phase 220 - The foes, a look and a way of fighting for each (for ruling).md`).

## The Steam Golem

| What it does | Where it comes from |
|---|---|
| It turns slowly, and walks and strikes only the way it faces | the approved list; "haulage machines, not soldiers" (Book One, l.3248) |
| One huge sideways swing, drawn back for 1.1 s. Caught, you are thrown | l.3252; the second Golem threw Kaelen "eight feet" (l.3258) |
| Stood close before it, it closes its grapples on you, lifts you, and throws you ahead of it | the approved list |
| Two good blows from the side or behind burst the steam-line at its knee. It sits down in a cloud of steam and never gets up | "where the steam-line crosses the joint" (l.3256) |
| One blow of the glass fist does it, from anywhere | Kaelen did it in one (l.3254 to 3256). Added |

- A knife or a bare fist does not count at the knee: the game's own knife "will not trouble a golem" (`js/data.js`). A blow from in front only dents it, as before.
- You can parry the swing. It takes no health, and it moves you all the same.
- It is twice a man's height now, as the book has it (l.3248). It was 1.15 times. Close to, you look up at it.

## The Aegis Sentinel

| What it does | Where it comes from |
|---|---|
| Stands up in three motions | "in three separate motions" (l.4708) |
| Steps, and the arm is across: under half a second, no other warning. You are thrown three paces | "It did not swing at her. It stepped" (l.4718) |
| The plates of its chest lift like a fan (1.4 s), and then the chord. Whoever is before it is on the floor for 1.9 s: no step, no swing, no Song | l.4730 to 4734 |
| Behind it, the chord is only loud | the approved list |
| After the chord it goes for the risers, not for you | "It went for the *risers*" (l.4742) |
| Stand on the risers and it comes for you, faster, and hardly rests between blows | the approved list |
| One good blow at the back of the knee lames it, once: half its speed | l.5572 |
| At Hymn 9 the plates close, it kneels where it stands, and is then by the risers | l.4798 to 4804 |

- Inside a Hushwarden's grey ring nobody hears the chord. Mags, who is deaf, "walked through the middle of the chord" (l.4744). Added.
- The words round it were put right: on waking it no longer opens its chest at once, and it chimes out of a shut chest, as in the book.

## The Hushwarden

His bell now hurts whoever stands where it comes down (6 to 11), both players if both are there. Step back while it is up, strike him, or parry it.

## The paintings

- Cut out by `tools/art/foes221/cut.py`: shadows, the gaps in the chain, Aurel Sant's white band and the glow round his fire are cleaned by hand-drawn outlines. `tools/art/foes221/bake.js` puts them in the game, with four poses each made from the moving figure.
- **Teller** no longer wears the Cutter-Man's painting. **The Golem** has its grapples and its one eye. It vents from its one chimney.
- **The Flambeau, the Lamplighter and Aurel Sant** have their paintings and move in them, with a plain wind-up and blow. Their own fights are the next phase.
- **The Nineteen** is still to be painted.

## How it is made

- `js/machines222.js`: the two fights. It uses the parts `js/office221.js` lends (`OFFICE221.kit`): a blow, a shove, words to the right page.
- `js/figs222.js`: six sheets for the kit of Phase 221. New in the kit: a body turned as if on a lathe, a lamp or flame that is round from the side, a back taken from a clean patch of the painting, a figure that sits when it falls, and one seen the way it has turned and not toward you.
- Something that falls on both players at once is done to each as a blow of its own (`js/partner19.js` `alsoOn`).

## Co-op

The host decides and the guest sees it: what each machine is doing, which way it has turned, the guest on the floor, and the Aegis kneeling. Both need this version (the join refuses an older page with words).

## Found by the two reviews, and put right

- With certain gear on, a blow that *missed* could have killed the Golem. The knee is now settled only once a blow has landed.
- The Aegis could be struck, and killed, while it knelt.
- Out of sight of you the Golem crawled.
- Two rules read the way the picture faced, not the way the foe looks.
- A blow from behind on a Golem that had not noticed you did not count at the knee.
- Two knife cuts put the Golem down.
- The ringing in your ears after the chord was gone.
- A partner held by someone else was let go when the chord wore off; you could raise your guard lying on the floor; the Golem did not vent before it swung.
- Three texts about the Aegis no longer fitted, and four line numbers were wrong.

## Left, and for the owner

- All the numbers are guesses until he has played.
- The Aegis fights with the red cloak in its hand, because it is in the painting. In the book the cloak is on its peg until afterwards (l.4684).
- The list asked for the Golem's steam-line to show at the knee. The approved painting has a pipe under the belly.

## Checked

86 suites run on this branch after the reviews' fixes, `order158` among them. New: `test/machines222.test.js` (20) and `test/coopmachines222.test.js` (13, two pages joined). `office221` has a new check for the bell; `net19`, `gear201` (it used a Golem as a thing to hit over and over) and `air11` (the taller Golem's heat reaches what stands behind it) were taught, and `locales/en.json` and `en-XA.json` follow the Golem's new caption. `together19` and `pwa18` each failed once in the long run and passed when run again. Red, and red on `main` before this phase: `arms12`'s two spear checks and `deepwoods190`'s cost check. The full run was not made. Two reviewers read the change.

What it costs, here and not on his phone: a new picture of the Golem takes 22 ms to paint once, the others 11 to 16 ms, inside the allowance all the moving figures share. Nothing extra is drawn when none of them is about.

Skills used: `octave-phase-cycle`, `game-ship-loop`, `mattpocock-skills:tdd`, `agentic-council:artisan-motion-design`, `superpowers:verification-before-completion`, `mattpocock-skills:writing-for-agents`. Written from this phase and offered to the owner: a new skill, `octave-foe-fight`, and additions to `octave-phase-cycle`. The contact-sheet tool the last three phases used by hand is in the repo now (`tools/dev/figsheet.js`).
