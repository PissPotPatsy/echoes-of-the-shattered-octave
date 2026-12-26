# Phase 205: the Legionnaire seizes, the shield on your arm, and cuts with weight (record)

20 December 2026. Branch `p205-seize`. Rulings: `Rulings of 20 Dec 2026.md` (the second half, from 22:00).

## What the owner asked (20 Dec)

- "the legionnaires should attempt a seize until they are attacked. proceed"
- "the sweep arms out front still clips through the body"
- "another thing that needs work is holding the shield. it appears to be backwards and its held all wrong"
- "look online for reference images and videos for how shields are actually carried and how swords are swung"
- "the straps for the hand on the shield shoulders definitely be more towards the center"
- "the shield placement seems alright. add the reference timing. work on the co op. what about the new combat oh wait I think I got it. it becomes the default"
- "is there a valid reason why the left arm looks so much thinner than the right?"

## The seize (`js/seize205.js`, new)

The books: a Legionnaire "raised its hands ... slowly ... and came toward him to take him by the arms" (Book One, manuscript 1851–1855), and its real weapon is the bell's alarm. Roadmap C9 had it open ("Legionnaires seize and never run").

For a Legionnaire nobody has attacked:
- Its blow is a seize. The game's own blow is made exactly as before (when it falls, the hit roll, every random number in the same order). Where it would hurt you, it takes you by the arms instead: no damage.
- Held, you cannot step or swing. Each swing or new step is a struggle that shortens the hold (more with Strength). A timed parry turns it aside, as it turns a blow.
- If the hold runs out, its bell sounds the alarm: a great noise, and every foe within reach comes. Then it lets go.
- Wrench free, and it reels for a moment.
- Once it loses health to anyone (a blow, a bolt, a partner's swing), it lets go and fights with its halberd from then on.
- Numbers **[PROPOSED]**: hold 1.6 s; a struggle 0.18 s plus Strength/400; the alarm's noise 6 and reach 14 cells; a broken hold stuns it 0.6 s.
- Options → Graphics & access → **Legionnaires: Seize first / Strike**, on by default.
- The pictures are new moves in `js/moves203.js`: `windSeize` (the gauntlets come up), `strikeSeize`, and `holdSeize`, a loop in which it pulls and leans on you. Reduce motion stills the hold.

### Co-op (the owner: "work on the co op")

- **On the host's page.** A Legionnaire's blow at the partner (`js/partner19.js` plays the guest's traveller) seizes the partner the same way. The host stops taking the guest's steps (`SYNC19.setGuestFrozen`) and its swings and Songs, and tells the guest.
- **On the guest's page.** The traveller cannot step: `js/sync19.js` sends no movement while held. Each swing or new step is sent to the host as a struggle (action `p.s205`). Whether the guest is held travels as a sync extension (`s205`).
- **The foe's flags.** Each foe in the host's snapshot now carries three more flags: staggered (128), holding someone (256) and provoked (512). The guest's Legionnaires reel, hold and fight as the host's do. This closes Phase 203's open item, "the stagger is not sent to guests yet". The guest's check on the flags field was widened from < 128 to < 1024.

## The sweep's arms (`js/pixelfolk75.js`, `js/moves203.js`)

The owner: "the sweep arms out front still clips through the body". The fixes:
- The hands are pushed further in front of the breastplate (24 units, was 17).
- Poses can now say which way along the haft the far hand goes. On the sweep's follow-through, the chop's follow-through and the spin, the far hand goes toward the foot. The haft is then carried across in front of him, not through him.
- The elbows hang down under the haft.
- A clearance pass keeps each forearm 18 units clear of the waist-to-neck core. Whichever hand it moves, the other hand on the haft moves with it, so the haft keeps its line.
- Seen from the front and the side, both hands stay in front of the plate through the sweep.

## The shield on your arm (`js/body21.js`, `js/pixelhands110.js`, `js/sculpted112.js`)

**The fault.** The first-person shield showed its painted face to you, with your fingers hooked over its top rim and your forearm behind it. That is backwards.

**What the references say** (looked up 20 Dec, at the owner's request):
- A kite shield is held on enarmes, leather straps riveted through the board (Wikipedia, "Strapped shield").
- On the surviving Szczecin kite shield the enarmes sat low, with the weight above them (Dimicator).
- Holding a shield, the arm is bent at a right angle, the hand is held in toward the middle of the body, and the shield is kept close (Dos Reis, "Shield straps and holding of the shield in the early 13th century").
- A buckler is held in the fist by its centre grip and pushed out toward the opponent (Wikipedia, "Buckler").

**Now:**
- **What you see.** You see the shield's back. Its outline is read from the face's own picture, so every shape matches. Inside are boards and two cross-battens with their nails, the face's rivets come through round the rim, and the rim wraps the edge.
- **The kite.** The grip strap is at the centre (the owner) and the forearm strap lower down, with a quilted pad between them. The fist closes on the grip, and the forearm runs across the back and out of the view to the lower left, through its strap. That strap is drawn over the forearm.
- **The buckler.** Its grip bar crosses the boss's hollow, with the fist in the middle. On guard it is pushed out toward the foe, so it looks smaller.
- **Knocks.** The knocks a shield takes (`js/feel88.js`) show on its back.
- **The fist.** It is the pixel hands' climbing fist seen from behind (`climbArt`). In the sculpted hands it is a new pose, `'b'`: the same fist, with the sleeve kept and the arm running on out of the view.
- **Depth.** The forearm strap is a card nearer the eye (`SCULPTED112.card(canvas, t, dz)`), placed so it projects where it would have been drawn.
- **Arm size.** The owner: "is there a valid reason why the left arm looks so much thinner than the right?" There was none. The shield's picture had set the left fist's size, at about 40% of the sword hand. Now the left fist is drawn at the sword hand's size, and the shields are sized from it: a fist is a quarter of a kite shield's width and two fifths of a buckler's. A kite shield near you fills much of the left of the view.
- The resting, guard and bash places are by eye **[PROPOSED]**; the owner found them alright before the resize.

## The reference timing (`js/anim.js`, `js/feel88.js`, `js/moves203.js`)

The owner: "add the reference timing".
- **The references.** A cut is mostly the blade turning about a pivot. First the body moves and the blade barely does. Then the blade speeds up over a short arc, crosses the target at full speed, and is braked to a stop. Explosive cuts take about 250 to 350 ms from first motion to landing (science-and-fiction.org, "Cutting mechanics"). As the hips turn, the shoulders and arm follow and drive the sword forward (Académie Duello).
- **Your swing.** Of the swing's own clock:
  - the wind-up runs to 0.26, eased, slow off the mark;
  - the cut speeds up at a constant rate to 0.32;
  - it holds full speed to 0.46, and the blow lands at 0.40 (`js/strike200.js`);
  - it brakes to the end of the cut at 0.62;
  - the recovery runs to rest.
  The swing takes exactly as long as before. Ranged weapons keep the old timing. `animSwingWarp` is shared by every swing, the drag's rising cut included.
- **The Legionnaire.** Its sweep, chop, thrust and lunge now run through their cut keys as one motion: speeding up, through the hit at full speed, then braked. Before, the blade came to a standstill at every key.

## The new fight is the default (C13, the owner's word)

`js/strike200.js` now starts **on**. "As before" stays in Options for now; removing it is the rest of C13. Players who chose a setting keep it.

Making it the default exposed one real fault. `js/windbells.js`'s falling leaves drew from the game's `Math.random` while being drawn, so how many leaves were on the screen moved every later blow. `test/motion10` caught it once the new fight's timing made the difference show. The leaves now have their own generator.

## Checks

- `test/seize205.test.js` (new, 9): the seize, struggles, the alarm, the provoked fight, the parry, the switch, the same fight twice the same (no `Math.random` of its own), the co-op partner seized and freed (a burst of struggles counts once), the review's cases (a wounded one after a load, a Song held, carried apart, rooted), and the Options row.
- `test/together19.test.js` (+3, two pages): a Legionnaire takes the guest by the arms and the guest cannot step; the guest's swings, sent as struggles, break the hold; the guest sees the Legionnaire reel.
- `test/shieldback205.test.js` (new, 4): the back has the face's outline and none of its paint; in play the back, then the fist at the grip, then the loop; guard and rest.
- `test/moves203.test.js`: the far hand's side; a fight test with a Legionnaire that has been attacked; a new step for the seize moves.
- `test/pixelhands110`, `test/sculpted112`: taught the shield seen from behind.
- **Taught the new default.** `strike200`'s staging turns the seize off (it has its own test). `gear201`, `motion10`'s parry sparks, `hud11`, `telegraphs`, `partner19`, `look10`, `height-combat`, `kit12`, `ambient199` and `cliffs96` keep the old fight in their setup. Each reads a blow the instant it is thrown and tests something else; the new fight's timing is `test/strike200`'s.
- **`creature-life`** was red on `main` since Phase 203 (the Legionnaire's sprite fidget). The painted moves breathe in their own frames, so the sprite fidget is now checked with them off.
- **Also taught.** `howe79`, `law`, `parish`, `props14`, `rift100`, `rigging12`, `sidequests`, `deep16`'s neighbours `flume16` and `gear114d` keep the old fight for their instant checks too. `height-combat` and `partner19` use Legionnaires that have been attacked. `creature-life` checks the sprites' own life with the painted moves off, and compares its raw trace with the later wrappers off. `net19` pins protocol 3.
- **Under water** the new fight's wind-up was at land speed (`deep16` found it): it now comes slow with the rest of the swing.
- **The leaves' generator** (`js/windbells.js`) starts again from the map's name whenever the leaves do, so one place's leaves always start the same way (`opt12dec` compares two arrivals pixel for pixel).

## The review (two reviewers, 20–21 Dec) and what was fixed

The seize and co-op:
- A guest held when the session ended stayed held in its own game: the hold now ends when the page is nobody's guest.
- A burst of struggle actions freed the partner at once: struggles count at most 12 a second of the host's game time.
- A held partner could still swing or sing by another road, which provoked and freed it: its swing and Song timers are held while it is held.
- The partner leaving rescaled every Legionnaire's health, which read as an attack: provoked is now read as a share of health.
- Being attacked was forgotten on a load: a Legionnaire first seen wounded counts as attacked.
- The holder could walk off holding: it is rooted while it holds, and lets go if carried apart.
- The protocol was not bumped for the new flags: co-op is now version 3, so an older page is turned away at the door.
- A Song while held now counts as a struggle; a swing being wound up when you are seized is dropped.

The shield, timing and arms:
- The clearance pass now measures from one skeleton per pass, moves both hands by one shared shift, and counts only the chest's own width.
- The haft turns toward the hands' line only when the hands are well apart, and the chop's far hand sits within reach.
- The fist is posed before the shield's card, so nothing is left queued if it cannot be posed.
- The full-speed part of the cut is 0.32 to 0.46, so the strike's rounding to a thirtieth stays inside it.
- The old shield code (`drawOffArm`, `rimAlong`) is gone; the back picture's cache is cleared with the others.

## Suites

91 suites in all: the 35 that swing, the ones `tools/dev/suites-for.sh` names for this branch, and the fight's own. After the fixes above every one is green except four that are **red on `main` too** (each run there, 21 Dec):
- `visual`: "same ordinary patrol detects unrobed player".
- `howe79`: the Old Cantor's Staff is no longer the quietest long weapon (the keepers' gear of Phase 201 added quieter ones).
- `deepwoods190`: the fine relief's cost gate (20 ms on main, 6 ms here; the budget is 6).
- `opt12dec`: dress182, "nobody is left unlooked at" (4 steps of 3600).

They go on Stage 1's list.

## Skills used

octave-phase-cycle, tdd, diagnosing-bugs (the motion10 trace: a step-by-step reproduction found the leaves' draws), artisan-motion-design (the cut's timing), research (the references).
