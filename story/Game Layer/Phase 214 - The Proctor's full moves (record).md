# Phase 214: the Catalogue Proctor's full moves (record)

**Date:** 22 Dec 2026. **Branch:** `p214-proctor`. Module `js/moves214.js`; the moves engine shared out of `js/moves203.js`; small hooks in `js/paintfolk76.js` and `js/pixelfolk75.js`; test `test/moves214.test.js` (28 checks).

## What the owner asked

- 20 Dec (`Rulings of 20 Dec 2026.md`, item 4): "I will let you decide which characters are up next." Decided then: the Proctor next, then Kaelen and Lyra, then the other humanoid foes. "Each gets its searchable body as it gets its moves."
- 22 Dec, 19:29, relayed by Claude while this phase was being built: "the hand position is ok for now and the death should be 3.6. I'll let you decide the order of the proctoras blows. I will let you decide the glass arm blow thing. the poses work for now. before the game is done, done I will go back and revamp them. proceed".

## Ruled (22 Dec)

- **The death is 3.6 s** ("the death should be 3.6"), the Legionnaire's (it was 3.2 s); the Proctor's too, which is Claude's reading. The game's own fall, which the rules read, is unchanged.
- **The blow order** (left to Claude: *decided by Claude*): the blow across the shoulders and the blow at the head, in turn, the shoulders first.
- **The press** (left to Claude: *decided by Claude*): a blow that lands on a player with a glass arm (where `js/game.js` sets `G.glassLock`) is shown as that blow and then the press. Against a player with no glass arm he never uses it, since in the books it only locks glass. The "every third blow" idea of the brief is dropped. **(Corrected 24 Dec, Phase 218: the books do not say this. The press takes any person's name in eight seconds at the neck; see `Rulings of 24 Dec 2026.md`, 19:42.)**
- **The poses** "work for now"; the owner will revamp them before the game is done.

## What was built

**The figure.** The game's Proctor is his painting (`Engine.sprites.proctor`, 63 by 160): a grey hooded robe, a long felted rod in his right hand, the brass press, a squat two-tined fork, in his left. Before this phase it was drawn as that painting from the front and as the Phase 25 hand-built views from the sides and back (`js/people25.js`); `js/paintfolk76.js` did not move enemy Proctors. The cheapest sound way to pose his own painting is the Legionnaire's (Phase 203):

- **A rig laid by hand on his painting** (`MOVES214.RIG`, given to `js/paintfolk76.js` as `'proctor214'` with `PAINTFOLK.alias`): head, cape and chest, robe, both arms, boots, cloth legs under the robe. The rod and the press were painted over the robe and cape, so they are lifted onto pages of their own (`rig.over`, new): the rod moves with its own bone, the press with his left forearm. The robe behind them is painted back in from either side. Where they stood clear of the body, the robe is left empty, and stray specks left on the first page are cleared. The rod's line was found by its brown among the robe's greys.
- **A body of his measures** (`PIXELFOLK.BODIES.proctor214`, new): tall in the body under the robe, with his painted arm lengths (the forearms are short, seen coming toward you). His reference pose is the painting's own, so seen from the front and standing still he is his painting.
- **The game's own `'proctor'`** (the robed rig made by eye for the proctors who stand about as people), every other painted person and the pixel-folk pilot are untouched: the alias has a name of its own, and a pose-only body is not seen by `PIXELFOLK.has`, `frame` or `render`.
- **The moves engine is shared.** `js/moves203.js` now keeps a list of figures (`MOVES203.engine.register`): one frame store, one paint allowance and one cache for both figures, with one death, one body and one search window. The Legionnaire's 1,552 frames were checked identical, pixel for pixel, to `main`'s, and so were the painted people's.

**The moves** (frames per move):

| Move | Frames | What he does |
|---|---|---|
| `idle` | 1 | Utterly still, his painting. |
| `alert` | 3 | From still to the guard. |
| `ready` (guard) | 1 | Rod down along his right side, a little forward; press at his belt; still. |
| `walk` | 8 | Smooth, no roll and no nod; short steps that keep his boots under the robe. |
| `windShoulder`, `strikeShoulder` | 9, 14 | Rod raised high over his right shoulder, brought down across to his left. |
| `windSweep`, `strikeSweep` | 9, 14 | Drawn back level to his right, swept flat at head height across to his left. |
| `strikeCarry` | 16 | The sweep that takes nothing: his momentum carries him a stride on (in the picture only). |
| `strikePressS`, `strikePressW` | 18 each | The shoulder blow or the sweep lands, then the press. The rod comes upright, the press is struck on it, then held out toward you, ringing. |
| `flinchBack`, `flinchL`, `flinchR` | 4 each | Small, and no motion of the voice. |
| `kneel` | 12 | Hurt hard (6 points or more), down on one knee over 1 s: the whole figure drops a third of his height, the robe gathering on the ground, leaning in, head down, the left hand on his knee, the rod low with its foot on the ground; held 0.4 s, then up. |
| `stagger` | 8 | Stunned: down, rocking over to his left and back. |
| `stop` | 6 | Stopped by his own name: a full stop, his head turning toward the voice. |
| `death` | 10 | He drops where he stands, folding straight down, then settles, topples and lies. |

About 1,250 pictures in all from eight sides, each painted the first time it is needed.

- **Blows.** Every blow is the game's one blow: which is shown changes nothing in the rules.
  - Wind-ups are the fight's own length (`js/strike200.js`). The strikes take 0.42 s (shoulder), 0.46 s (sweep), 0.72 s (the carry) and 1.15 s (with the press), cut with 205's reference timing (they speed up through the hit and brake to a stop).
  - The press is chosen at the moment the blow falls, when `G.glassLock` has just risen. The carry is chosen when the sweep falls and your health has not dropped.
- **The name.** `js/grove.js` ends the proctor whose name Sable reads (`killEnemy`). `wgTick` is wrapped so that his death, and only that one, first plays `stop` for 1.5 s before he drops.
- **The body.** With the moves on, his death plays over 3.6 s on its own clock:
  - the fold takes a fifth of it;
  - he stays slumped until 0.55 of it (`dieAt: [0.2, 0.55]`);
  - then he topples and lies.

  The lying body stays where he fell, in place of the old instant vanish, as the Legionnaire's does. His loot roll is the game's own, the same numbers in the same order. The item stays with the body. Using the body opens "The fallen Proctor" with Take, Take all and Leave. A save shows the item lying on the ground; leaving the map lets it go; in co-op it falls as before.
- **Co-op.** A guest's copy shows the host's wind-up (`_p19wind`), blow (`_atk`), flinch (`_hurt`) and stagger (`stun`), as the Legionnaire's does. The guest cannot tell a miss or a glass lock on the host's side, so it shows the plain blows (open below).
- **The switch** (removed in Phase 217, 24 Dec: the moves are never off)**.** `GFX.moves214` is an art flag in `GFX.ART`: on in every preset, off with `GFX.plain()`. It shares the Options row **Figures: Full moves / As before**, which now turns both figures on and off together. Off, the game draws and drops his loot exactly as before.
- **Reduce motion.** The idle and the guard are one still frame each; the stagger stands still.

## The Commander's review (22 Dec) and what was fixed

- **Stray pieces under his feet.** They were the next row's rods overflowing up into the row above on the contact sheet, and his back boot stepping out behind the robe's hem when he walked side-on. The sheet's cells are now clipped and taller. His steps are halved, so the boots stay under the robe.
- **The rod through his body, side-on.** The guard held the rod low with its foot end running back through him. The blows held it two-thirds of the way down, so the foot end passed through the chest. Now:
  - At rest (idle, guard, stop, flinches, walk), the rod hangs along his right side as painted, its foot a little forward of the fist.
  - In a blow he holds it near its foot (`SLIDE` 75), so the foot end is a hand's width behind the fist and he swings the long knob end.
- **The kneel was not a kneel.** He drops now: a `sink` of 46 (of 160), new in `js/paintfolk76.js`, lowers the whole figure below the ground line. The legs are under the robe, so it reads by the drop and the robe gathering at the ground. The death drops the same way (to 56).
- Before: `/home/claude/p206/army/P214/before/`. After: `/home/claude/p206/army/P214/p214-contact-all.png` and `p214-proctor-moves.jpg`.

## The code review (22 Dec) and what was fixed

- **The blow painted ahead.** While he winds up, `js/moves203.js` painted only `strike` plus the wind-up's name. His real blow is often the carry or the blow with the press. A figure now names the blows that can follow its wind-up (`F.follows`), and the first frame of each is painted ahead. A figure with no picture of its own to fall back on (`F.keepLast`, the Proctor) keeps its last frame until the new one is painted. Before, it showed the old drawing of the proctor for a frame.
- **The press, per foe.** `G.glassLock` is shared. `enemyUpdate` is now wrapped, and it only reads: a proctor whose own step raised the lock is marked, and only he shows the press. On a co-op guest, which runs no such step, its own lock rising is read as before.
- **No carry in co-op.** On a host his sweep may have struck the partner, so in co-op (host or guest) the sweep is shown, never the carry.
- **His rig built ahead.** `js/paintfolk76.js` now queues his rig on arrival in a place where a proctor stands, while his moves are on. Its `ahead()` reads the painting through the rig's own name (`srcOf`), and his `choose()` builds the rig when it heads the queue.
- **His rig let go.** Switching him off frees his rig with his pictures (`PAINTFOLK.forget`, about 3 MB).
- **No pop after a walk.** Stopping after a walk in a chase goes to the guard. Only standing still goes through the alert, whose first frame is his rest.
- `test/moves214.test.js` gains five checks for these (28 in all).
- Run again after these fixes, green: moves214 (28), moves203 (22), sync19 (74, alone and again), together19 (35), partner19 (19), paintfolk76 (40), strike200 (20), order158 (12), pwa18 (89). sync19's red run (the phone guest's 8 s join) did not come back: green twice alone on this branch.

## The last run (22 Dec, after a restart of the work machine)

Claude ran these again on the final code, all green: moves214 (28), moves203 (22), paintfolk76 (40), pixelfolk75 (38), together19 (36), partner19 (20), strike200 (20), seize205 (11), order158 (12), creatures (8), body21 (12), pwa18 (89), desktop (73). sync19 went red once in that run, on its co-op crow check (a crow's height on the guest), and was green (74) run alone right after, as it was twice for the builder: the load-timing trouble Stage 1 lists. `js/moves214.js` wraps `enemyUpdate` outside `js/strike200.js` now (it only reads the glass lock around each proctor's step), so strike200's note that it is the outermost wrapper but for mast123 no longer holds for that one function.

## Canon and invention

Book One, *The Silenced Province* (`story/Books/Book One - The Silenced Province/Chapters/`):

- **Still.** "standing still in the way that only Catalogue field staff stand still" (14 Entry l.82): the idle and the guard do not breathe.
- **Silent.** "nobody was shouting, nobody had a sword" (15 Statistical Anomaly l.102); "he moved through water without splashing" (l.150): the walk without roll or nod [PROPOSED reading].
- **The rod.** "The rods were lead-cored and wrapped in felt. They were made to break a person quietly." (l.104). It is held in one hand; the free hand reaches for the Ledger (l.108).
- **The blows.** "The first blow took Sable across the shoulder-blades" (l.106): the shoulder blow. "The rod went through the space where her head had been, and the proctor's own momentum took him a stride past her" (l.154): the head-height sweep and the carry.
- **The press.** "shaped like a squat two-tined fork with a glass ampoule seated between the tines" (l.116); "The proctor struck it against the pillar." (l.120); "a clean bright seven hundred and forty-one" (l.122).
- **Hurt.** Down on one knee and silent (l.112). "He went down at last with a sound ... and rolled, and got up" (l.160): the stagger [PROPOSED: the roll is a rock to the side].
- **The name.** "The proctor stopped." (l.186); "a full stop, an absolute hitch in a machine, and it lasted perhaps a second and a half" (l.188).
- **Death.** "the man dropped into" the water (l.136): he drops where he stands.

Where the game parts from the books:

- **Phase 25's drawing loses.** Its Proctor (Vol VIII, the attack table) raises "staff raised overhead in both hands". The books give one hand on the rod, and the books win: every blow here is one-handed.
- **The painting wins for what is drawn.** It shows the press in his left hand. Book One's 419 proctor carries it on his belt ("went for his belt", l.112) (another proctor has his already in hand, l.168). He keeps it in hand, held low at the belt in the guard [PROPOSED; open].
- **[PROPOSED]:** every pose and timing, the guard (rod along his right side), the carry's length, the kneel's threshold (6 points), the stop's 1.5 s, and the rod held near its foot in the blows (slide 75), the press struck on the rod (the book: on a pillar, l.120).
- **Not changed.** His hurt sound is the core family's bell tone (`js/audio.js`, `Audio_.sfx.enemy` 'hurt'), not a voice. Book One gives one grunt, at a knee hit (l.160). Changing it is sound, not motion, so it is left for the owner.

## How it works

- **`js/moves214.js` (new):**
  - the rig, the body, the moves and `choose()`, which says what he is doing (blows on rising edges, as 203: the new fight's wind-up ending, the cooldown winding, or a guest's `_atk`);
  - the press and carry decided at the blow;
  - the kneel by health lost;
  - the `wgTick` wrap for the name.
- **`js/moves203.js` (v9):** the frame store, allowance, death, toppling, lying body, loot and window are now per figure (`F`):
  - `register(F)`;
  - `getFrame(F, …)`;
  - the frame keys of figures after the first carry their key;
  - switching a figure off frees only its pictures.

  The Legionnaire's death is 3.6 s, and its test checks it.
- **`js/paintfolk76.js` (v16):** `PAINTFOLK.alias(id, src, rig)`, and `rig.over` (lifted parts, the robe painted back in, specks cleared). Rigs without `over` build exactly as before.
- **`js/pixelfolk75.js` (v20):** `PIXELFOLK.BODIES` (pose-only bodies), and a body's own `front` for the Phase 204 push, which the Proctor sets to 0 so his painted rest pose is kept.
- Nothing draws from the game's random numbers; there is no `Math.random`. Nothing touches health, blow timing, positions, loot rolls or saves.

## Cost (measured on the work machine, headless, `test`-style page)

| What | The Proctor | The Legionnaire (same run) |
|---|---|---|
| Model built once (enlarge, cut, lift) | 101 ms | 60 ms |
| Each new picture | 9.3 ms (worst 48) | 5.5 ms |
| Picture size (average) | 217 KB | 243 KB |
| Pictures from all sides, every move | 1,256 | 1,552 |

- **The paint allowance is 203's, shared:** at most two new pictures a frame for both figures together (about 19 ms on average here; the worst single picture 48 ms), one every third frame once frames are slow; checked with three of each at once.
- **The cache is 203's** (32 MB, 16 MB on a phone of 4 GB or less, least recently used dropped).
  - One fight's worth of his moves from one side is about 59 pictures, 15.6 MB, with the far copies.
  - On a phone the store holds about one side's fight and repaints when he is circled, as the Legionnaire's does (his is 20 MB for the same).
- **Not measured on a real phone:** this machine has no phone. The Proctor's pictures cost about 1.7 times the Legionnaire's to paint (his robe is deep, and there are two more parts), so on a phone two in a frame may take about 40 ms. Open below.

## Tests and the suites run

`test/moves214.test.js`, 28 checks after the code review (23 before it), green:

- the switch, and the shared row turning both figures;
- every move from all eight sides;
- the idle seen from the front is his painting (same height, the same ink less the rod's lifted edge);
- the frame counts;
- the rod in his right fist on every frame, never two hands on it, hands on their own sides at rest;
- everyone else untouched: no pixel-folk Proctor, the game's `'proctor'` rig still the robe made by eye, the four hand rigs, the Legionnaire's skeleton idle;
- the blows alternate, the shoulders first, and no press without a glass arm;
- the carry when every blow is slipped;
- the press when his blow locks a glass arm;
- **the same seeded fight step for step with the moves on or off, the same random numbers drawn**;
- off, drawn as before;
- Reduce motion;
- flinch, kneel and stagger;
- a co-op guest's wind-up and blow;
- the death and the body;
- the window and Take;
- the save, and leaving the map;
- off, the loot as before;
- the name stop (through the real `wgTick`);
- the shared allowance (three Proctors and three Legionnaires, at 60 and 15 frames a second);
- switching him off frees only his pictures;
- script order;
- no errors.

`test/moves203.test.js` gains the 3.6 s check (22 checks, green). `test/creature-life.test.js` measures the sprites' own stretch and skew on Proctors, so it now turns `GFX.moves214` off beside `GFX.moves203` (as Phase 203 did).

Suites run in a browser against this branch, all green:

- moves214 (23), moves203 (22), paintfolk76 (40), pixelfolk75 (38);
- sprites21 (9), strike200 (20), order158 (12), creatures (8), folk20 (16), body21 (11);
- sync19 (74), partner19 (19), pwa18 (89, after the last precache), desktop (73), air11 (64);
- bestiary20a (4), bestiary20b (4), creature-life (1), enemy-fx (1), folk14 (25), horizon20 (9);
- opt8dec (5), townsfolk (4), walk206 (40), r3d21 (24).

`opt12dec` is red on the branch and on `main` alike (dress182, "4 steps with someone left"), as Phase 203's record found: not this phase.

The Legionnaire's 1,552 frames, and a sample of the painted people's, were hashed on `main` and on the branch: identical.

Pictures (Cinematic, the 3D view, swiftshader): the fight film `tools/dev/fightfilm.js foe=proctor combat=new`, a glassed player, the press shown, and the death; the contact sheets from `MOVES214.getFrame`. Kept under `/home/claude/p206/army/P214/`; the README's pictures were replaced in Phase 217 and again in Phase 218 (`screenshots/p218-proctor-moves.jpg`, `p218-proctor-press.gif`).

## Skills used

- `octave-phase-cycle`: the loop, the record, Vol VIII, the README and the ROADMAP.
- `artisan-motion-design`: the motion language, kept from 203. Wind-up, blow and recovery; the stillness of the idle and the guard; a quick drop and a slow settle.
- `tdd`: the test written at the seams the player sees. The fight's numbers and random draws on and off, the frames, the body, the window.

## Open for the owner

*(Answered 24 Dec, built in Phase 217: the press on his belt until a blow lands; his hurt sound silent; the stagger stands; the co-op change made; "that is fine", read by Claude as the phone's cost. The lines above on the press in his hand, its 18 pictures, his bell tone, what a guest cannot tell and the carry left out of co-op describe Phase 214 as it was merged, and are replaced by Phase 217.)*

- The press in his hand from the start (the painting), or on his belt until a blow lands (Book One, 419).
- His hurt sound: the core family's bell tone is played when he is hit, though the books keep him silent.
- The stagger's roll, shown as a rock to his side.
- On a co-op guest, the carry and the press after a glass lock show as plain blows (the guest cannot tell). Sending one more bit would fix it.
- His cost on a real phone (two new pictures in one frame may take about 40 ms there).
- The guard: the rod down along his right side [PROPOSED]; Book Three's "rod up and his fork low" is a later book's.
