# Phase 194: the graveyard's other details (record)

13 December 2026. Branch `p194-graveyard`. The owner approved all six of Phase 177's open details ("All six").

- **Code:** `js/graves194.js` (GRAVES194, new). Changed: `js/graves177.js` (no pebbles on the famine stones; the barrow's line), `js/maps.js` (the mites), `index.html`, `sw.js`.
- **Tests:** `test/graves194.test.js` (31 checks, new). `test/sync19.test.js`: one count corrected (see Tests).
- **Review of 13 Dec, fixed in the second round:** Orrin in one place at a time; Davin's line and topic; the honey moved off the graves; the Greening's mounds bed-shaped; real drifts of salt along the path; the famine's year; the per-frame path throttled; names and dead code tidied (see "The review's fixes").
- **French:** `tools/i18n/p194-graves.tsv` (19 lines), and one changed line in `tools/i18n/p177-graves.tsv`.
- **Pictures:** `screenshots/p194/`, all in the Cinematic preset.
- **Skills used:** octave-phase-cycle, octave-lived-rooms (the sexton's hours and the story order), tdd, diagnosing-bugs (the two suites that went red), codebase-design (one module with a small interface), skeptic-edge-case-enumeration and craftsman-testing-strategy (the test plan), ux-copy and accessibility-review (the new lines and the Options row), octave-optimisation-pass and tuner-performance-audit (the mounds' cost).

## What the books say

Book One, the full manuscript (`story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md`):

- **MS 308** (Part One): "You stepped around the churchyard, where the graves had begun to heave in the spring. Not opening; only *swelling*, the turf rising in long soft mounds over the dead as if they were growing down there. The sexton had started salting every new grave by the barrow-load, and binding the jaws of the dead with linen, and setting a flat stone on each tongue, so that no corpse in Oakhaven could ring."
- **MS 849** (Aldric): "I buried the Wetherby twins, and the Hale girl, and the miller's three, and eleven more that winter, Kaelen — *eleven* — in ground so hard the sexton had to burn fires on it to get the spade in."
- **MS 1087** (Chapter Three, *Oakhaven. Rootday.*, the afternoon Lyra has no voice): "People came to the door all afternoon. A carter's wife with a feverish baby. The sexton, about a burial on Massday."
- **MS 1947–1951** (Chapter Six, *Oakhaven. Massday.*): "Hetty Bram came to the door at the first hour with Davin Hale's boots. … The Cantor sang the burials. The Cantor took the boots. That was how it had been in Oakhaven for two years. There would be no burial. There was nothing to bury. There would be the boots, and the song, and a stone in the churchyard with a name on it and nothing underneath."
- **MS 3418** (Chapter Eleven, *The Greening*), in full: "The churchyard, heaving. The sexton's salt lay in white drifts along the paths, and it had not mattered at all; the grass over the graves stood waist-high and dark and unnaturally glossy, and the mounds beneath it had risen so that the ground looked like a bed with somebody stretching in it, and out of one of them, in the corner where the paupers went, something pale had come up through the turf that was not grass and not root and was still moving."
- **MS 3612**: "It had the whole north of the town. It had the quarry road and the common and the churchyard."

Book Four, Part One Ch1-4, ll. 1677–1685: "Low mounds of turned earth, a stride long, some shorter. Each had a stone at its head, and each stone had been set the Reach way: flat side up, with a smaller stone on top of it. The stone on the tongue. In the Reach you buried the dead with their jaws bound shut and a flat river-stone laid on the tongue, so that they could not ring. That had been the custom since the law went soft. A body in the Reach, after 417, did not lie still in the ground. … when you filled the grave you set a second stone on the marker to show that it had been done. *Stone on the tongue, stone on the stone.*"

### When Davin Hale dies and gets his stone

- **He dies** at the Boar & Dulcimer on Hearthday evening (Chapter Four, *Oakhaven. Hearthday.*, MS ~1480–1622). He stands up from the settle, sings the harvest home for his mother, and the hounds take him. The Synod clerk writes: "*Hale, D. Carter. Dissonant: self-inflicted. No further action.*" (MS 1622). The game has this already: `js/days35.js` sets `davin_gone` on game day 2 from 20:00, and `js/boar48.js` plays the scene.
- **His stone:** the book never shows it set. On Massday at the first hour (MS 1947–1951) the boots come to Lyra and the stone is still to come: "There would be … a stone in the churchyard". So the stone stands **from Massday (game day 3) at noon** [PROPOSED: the hour].

### The Hale girl and Davin Hale

The book never says how they are related, and nothing here says so either.
- **Davin** is Orla Hale's son (MS 1007, "her son Davin"). His father is mentioned once, as one who "could never hold" the fourth line (MS 3488).
- **"The Hale girl"** is one of the famine dead of "the winter the Spire broke" (MS 849), 412 SR (the prologue's "412 SR", MS 19; "since 412", MS 4345), named only so.
- Not every Hale in the Reach is family: "Hale, B. (no relation)" stands among the pump-men (MS 6355). Trooper Hale at the Cordon is the game's own (Phase 146d).

Davin's stone stands beside hers because the owner asked for it there [PROPOSED].

### The sexton

The book never names him. He comes "about a burial on Massday" (MS 1087), salts the graves (MS 308) and the paths (MS 3418), and burned fires on the ground in the famine winter (MS 849).

**Found:** the game named him long ago. He is **Orrin Pale**: named by the game (R2, the library's chronicle "The Fires on the Ground", `js/data.js` NPCS.orrin); **confirmed by the owner 13 Dec 2026** ("name him"). Not canon from the books. He already stood:
- in the chapel, with its stock (`js/chapel27.js`, and `js/heist16.js` while the Gazette business is live);
- on the chapel paths at dawn, 5:30 to 8 (`js/thin29.js`, NPCS.p29_sexton, in the 'sexton' figure with his own face).

A second, unnamed sexton would have put two in one town. So the man at the graves is this same Orrin Pale: the same name, figure and face, under a new id (`p194_sexton`). Since the review he is one man in one place at every hour (see 5).

## What was built

### 1. The recent dead

- **Where:** seven graves of 417–419 lie in the band between the salted path (y 57) and the eleven's black earth (y 60), with their heads to the path. The oak at (64.5, 58.5) keeps its room.
- **Each grave:**
  - a long soft mound of turf that you can see rise;
  - salt crusted on its crown and drifted on the turf round it;
  - at its head a flat stone, flat side up, with a smaller stone on top, the Reach way.
- **Each one is its own** (seeded, mulberry32 seed 194, as graves177 does it): length, width, heave, how square it lies, the rock of the flat stone (sarsen, granite, slate, sandstone or river stone), its size and turn, and the rock, size and set of the stone on it.
- **Two are short:** children's graves ("some shorter").
- **The seventh is the Massday burial** of MS 1087. It is fresh, salted earth, and it is there only from Massday (game day 3) at 11:00.
- **Sizes (cells and game units):** a grave is 0.6–0.7 cells long and 0.26–0.32 wide (a child's 0.38–0.44 by 0.2), heaved 0.07–0.13. A cell is about 2.8 m, because a person (1.0 game unit tall) stands 0.62 of a cell, so a grave is about 1.8 m long. The flat stones are 0.35–0.5 m across.
- **Look lines** (with French): the recent grave, and the Massday grave.

### 2. No pebbles on the famine stones

The famine dead were buried before the custom of 417. The twins' double stone, the granite fieldstone and the miller's first loaf have lost their pebbles; every other token stays (the ribbons, the flowers, the tin and clay cups). graves177's look lines never mentioned pebbles. Its own barrow line said the sexton salts "every new grave at dawn"; it now says "He salts the paths at dawn and the new graves by day." (French changed with it.) graves177's header comment says why.

### 3. Davin Hale's stone

It stands beside the Hale girl's, at (64.0, 55.2).
- An upright stone of pale new sandstone with a rounded head. "DAVIN HALE" is fresh-cut on the face toward the path, in sharp letters with a line under them.
- The turf in front is flat and level: no mound.
- No smaller stone sits on it, because no stone was laid on a tongue [PROPOSED reading of the custom].
- **When:** only from Massday noon, and only once `davin_gone` is set. It appears while you stand there when noon comes.
- **Look line:** "Davin Hale. The name is fresh-cut, the edges of the letters still sharp. The turf in front of the stone lies flat and level: there is nothing underneath."

### 4. The Greening reaches the churchyard

This shows only in the greened town: the town that `buildOakhaven(true)` builds at `G.flags.greening`, which stays through `escaped`. Phase 177 already kept the graves in every stage.
- **Every grave's mound has risen:** the sixteen famine graves (from each stone, away from the wall or Hedge behind it) and the seven recent ones. They rise higher, not rounder: long and narrow (at least twice as long as wide; the twins' double grave wider), a long level back with a swell at the head and another at the knees, "like a bed with somebody stretching in it" (23 risen mounds). The grass stands on their flanks and ends, so the back shows through it.
- **Grass waist-high, dark and glossy, over the graves only.** It reaches about half a person from the ground, and each blade has a glossy edge.
- **The salt is still in white drifts along the paths.** "It had not mattered at all." (The drifts are real relief, in every stage: see 4b.)
- **In the paupers' corner, out of the mound of the eleven's wooden post:** something pale. It is five pale, waxy shoots, not grass and not root, that slowly stretch and curl and uncurl, each out of step with the others (about seven seconds a curl).
  - It is a thing to look at, not a foe: the book makes it none.
  - Its movement is a pure function of the renderer's clock. It decides nothing.
- **Look lines:** the risen mounds ("…like a bed with somebody stretching in it"), and the pale thing ("…It is not grass and not root, and it is still moving.").
- Davin's stone stays. The sexton is gone with the town's people.

### 4b. The salt in drifts along the paths

MS 3418: "The sexton's salt lay in white drifts along the paths." graves177's salted path was a flat floor texture. Now drifts of salt lie on it in real relief: low, ragged-edged ridges along both edges of the salted path (and a few across it), irregular in length, width and gap (seeded, seed 1957), built once with the world mesh and kept clear of the graves' heads. They are there in every stage.

### 5. The sexton at work

- **One man, one day [PROPOSED hours; the owner's reviewer asked for one place at a time]:**
  - 23:00–5:30: at home asleep (Phase 181's bed at eleven), like the town's people who go in at night;
  - 5:30–8: the chapel paths (thin29);
  - 8:30–12 and 13–16:30: the burying ground;
  - the rest of the day: the chapel, with his stock (chapel27, or heist16's figure while it is live);
  - **while the Gazette business needs him** (learnt of, and neither closed nor done), he stays by the chapel's west door at every hour: the heist wins, and the graves, the dawn round and his bed go without him.
  - Wherever he is not, his other figures are hidden (and shown again when he comes back); one figure everywhere, the 'sexton' painting, and one face (FACES124: own_orrin under all four ids). With this switch off the game is as it was.
- **In the burying ground:** he comes in at the gate, takes the barrow from inside the gate and pushes it along the salted path. At the head of each new grave he stops for 0.3 h (27 s) and shovels salt onto it. A spray of salt flies every two and a half seconds, and his figure winds up and swings with each shovelful. He goes there and back along the row, then takes the barrow back to the gate and goes out.
- **Pure clock:** where he is and what he does are a pure function of the hour. graves177's barrow stands back by the gate while he has his own in hand.
- **Story order:** he is there only while Oakhaven's people are (`LIFE60_OAK.gone()`). He is gone at the Greening.
- **Dress:**
  - dress182 never re-dresses a named person, so he keeps his own 'sexton' figure (Oakhaven's clothes).
  - His identity under Phase 191's `DRESS182.identity` is `p194_sexton`, the same on every entry.
  - FACES124 gives him Orrin's own face.
- **Talk [PROPOSED], with French:**
  - Greetings:
    - "Walk on the salt, not on the mounds. The salt is what the paths are for."
    - "A barrow-load to every new grave, and again when the turf lifts. It always lifts."
    - He goes on shovelling. "If it is a grave you want, come back with the family."
  - Subjects:
    - **The salt:** the jaw, the stone on the tongue, the second stone on the marker; MS 308 and Book Four.
    - **The heaving:** MS 308.
    - **The famine graves:** why they have no stone on a stone.
    - **Davin Hale**, offered only once his stone stands (the subject is added then, not before): "Hale's stone. I cut it myself, on Massday. There was nothing to bury, so there is nothing under it to salt." (The first wording, "The Cantor sang him", claimed what the book only foretells, MS 1951, and is gone.)

### 6. The mites out

The swarm that wandered the burying ground, from `js/maps.js` at (62.5, 57.5), now wanders the clearing outside the Hedge at (12.5, 25.5).

- **In Oakhaven:** saves keep entities by their place in the list, so the slot is kept. It holds the same swarm, dead and hidden at (−9, −9). That is the game's own way of putting a foe out of play (`js/coda.js` does the same).
- **Old saves:** a save from before puts the swarm's place and health back on that slot. graves194 puts it out of play again on every entry. The test loads such a save.
- **In the clearing:** the swarm is added after the clearing's own list (which ends with mast123's pieces, the last script's), so nothing is inserted before them.
  - It is saved with the map's added things: its id, place, health and death.
  - It is added only when the clearing has none, which happens once in a game.
  - Killed, it stays dead.
- **The game's random draws: this changes their order, and could not be avoided.** An idle foe draws from the game's dice every one to four seconds (its wandering, in `enemyUpdate`), so Oakhaven now draws one swarm's worth less and the clearing one swarm's worth more.
  - Entering a place draws nothing new: the test counts the draws on entering the town with the module on and off, and they are the same.
  - The seeded suites still pass: sync19 (its seeded 30-foe scene), order158, mast123 and saves167.

### In 3D, and the classic forms

- **The 3D view (R3D):** every piece is real geometry in the world mesh. It is built with the mesh (`R3D.extendMesh`), lit and fogged by the world's own shader, and casts and takes the light as walls do. The pieces are:
  - the mounds (a 13×8 grid each, the crown uneven), with the salt crust over the crown;
  - the drifts of salt;
  - the flat stones (an irregular slab, its top a little domed, its edge bevelled) and the smaller stones on them;
  - Davin's stone, with the letters cut in its face;
  - the risen mounds and the grass (crossed alpha-tested cards);
  - the pale thing.
- **The classic renderer** has a painted picture of each: a mound with its stone, Davin's stone with his name, a risen mound in its grass, and four frames of the pale thing.
  - Under the 3D view those pictures are not drawn: SPRITES21's list leaves them out while the mesh holds them.
  - The pictures stay the things you look at: their labels, collisions and look lines.
- **Fault found and fixed:** `R3D.active()` reads false inside the frame, so the first filter let the pictures draw as well as the geometry (two Davin stones, one inside the other). The filter now asks whether the mesh was built for this map.

### Cost (measured)

- **Nothing runs per frame unless it moves.** The mesh is built only when the world mesh is (on entering the town, or when the stage changes: Massday at eleven and at noon, the Greening, a switch). Measured triangles:
  - Hearthday: 4,286 (with the path's drifts);
  - Massday afternoon (with the seventh grave and Davin's stone): 4,788;
  - the Greening (with the grass and the pale thing): 11,560.
- **The pale thing** is 175 vertices, rewritten with `R3D.meshUpdate` at most 24 times a second, and only in the Greening, in Oakhaven, within 16 cells of it.
- **The sexton, his barrow and the throw** are three entities whose places are set each frame while he is there; they are made and taken away four times a second, not every frame, and nothing at all runs while the game is paused or outside his shifts. They are found once on entering, not by searching Oakhaven's 400-odd things every frame. His round is worked out once per shift and kept.
- **Measured on this machine** (2 cores, no graphics card; `army/P194/q4.js`):
  - building the pieces into the mesh takes 2.7 ms on Massday (3,160 vertices, with the path's drifts) and 4.5 ms at the Greening (8,978 vertices), once per rebuild;
  - the pale thing's shape takes 13 µs to work out each time it moves;
  - the game's whole update, 2,000 frames with the sexton salting, took 0.588 ms a frame with the module on and 0.609 ms with it off: no cost that can be told from the noise (a first warm-up pass read 0.819 ms).

## The review's fixes (13 Dec, second round)

- **Orrin in two places at once:** chapel27 (and heist16) stood him in the chapel at every hour, all night too, while he was also at the graves and on the dawn round. Now one day, one place (section 5), with a test over every half hour of a day.
- **"The Cantor sang him":** MS 1951 is future tense ("There would be the boots, and the song, and a stone") and the song is never shown. The line now claims nothing the book does not (French too).
- **The honey** (`js/maps.js`) lay among the new graves; it is now at (57.4, 59.6), by the burying ground's west wall, off the worn path. Its place in the list is unchanged, and an old save's honey at the old spot is moved on entry. The placement test now covers pickups.
- **The Greening's mounds** looked like round domes; they are now long and bed-shaped, risen higher, and shown from the side.
- **The salt in drifts along the paths** (MS 3418) is now real relief (4b).
- **Davin's subject** was listed (by `Object.keys`) before the stone stood, with no answer; it is now added only then.
- **The famine's year:** the winter the Spire broke, 412, not 417–418.
- **Tidied:** the sexton's work runs four times a second, not every frame, and nothing while paused or outside his shifts; `moundMesh` takes one options object; the noise and hash helpers, the random draws and the texture layers have honest names (`hash3`, `valueNoise`, `between`, `layerTurf` …); dead code gone.
- **The draw order (kept, the owner's choice):** moving the swarm to the clearing means Oakhaven's dice are drawn one idle swarm's worth less and the clearing's one more (an idle foe draws every 1–4 s). Entering a place draws nothing new, and the seeded suites pass.

## Tests

`test/graves194.test.js`, 31 checks, all pass:
- **Loading:** loaded once, after graves177 and dress182, with mast123 still last; `node --check`; no `Math.random`; every line has its French; graves177 gives no grave a pebble.
- **Before Massday:** six recent graves, no Massday grave, no Davin stone, nothing of the Greening.
- **Placement:** no grave, mound or marker on a road, path, door or wall, nor on the oak or a famine grave.
- **Each grave its own:** every recent grave looks different (seven pictures, seven measures).
- **Story order:**
  - nothing new on Hearthday night;
  - none on Massday at 10:30;
  - the Massday grave at 11:30;
  - Davin's stone at 12:30, with its line, and later;
  - Davin's stone appears while you stand there at noon.
- **The famine stones:** no pebbles; every other token kept.
- **Pickups:** none in a wall or a door, on the burying ground's paths, or on a grave; the honey moved off the graves.
- **The drifts** lie along the salted path, clear of the graves' heads; **the risen mounds** are long, not round.
- **Davin's subject** is offered only once the stone stands, and every subject the sexton offers has an answer.
- **One man:** at every half hour of a day Orrin is in at most one place (chapel, chapel paths, graves) and where his day puts him, in one figure; while the Gazette business needs him he stays by the west door and the graves go without him; one face under every id.
- **The mites:**
  - none in the burying ground; the slot is a dead, hidden swarm;
  - the swarm is in the clearing once, kept by a save, and dead stays dead;
  - an old save cannot put it back.
- **The sexton:**
  - his hours: there at 9, 11:30, 13:30 and 16; not there at 7, 8, 12:30, 17 or 23:30;
  - he is Orrin Pale in his own figure, with a stable identity and his subjects;
  - his round is a pure function of the hour, inside each shift, and never through a wall.
- **The Greening:** only in the greened town (23 risen mounds, the pale thing, which is no foe and moves); Davin's stone kept; the sexton gone.
- **3D:** the pieces follow the stage, are the same on every build, and are none in other maps.
- **Saves and determinism:** nothing saved; the same every build; entering draws no extra random number.
- **Switches:** graves194 off, graves177 off, and `GFX.plain()` each take it all away; on again, it comes back. The Options row is there.
- **Errors:** no page errors.

Other suites, each run alone through `one-browser.sh` (port 4194, checked as this worktree):

| Suite | Result |
|---|---|
| graves177 | 18/18 |
| famine168 | 9/9 |
| order158 | 12/12 |
| settle154 | 8/8 |
| painted20 | pass |
| surfaces | pass |
| text121 | pass |
| story-i18n | pass |
| saves167 | 9/9 |
| dress182 | 18/18 |
| own124 | 12/12 |
| r4thin29 | pass |
| r2canon27 | pass |
| scenery | pass |
| lived160 | 30/30 |
| mast123 | pass (after the fix below) |
| sync19 | 60 checks pass (after the fix below) |
| creatures | pass |

**After the review's fixes, each run again alone:** graves194 31/31, graves177 18/18, famine168 9/9, order158 12/12, r2canon27 (chapel27's suite) pass, heist16 pass, owntopics96 pass, life60 pass, lived160 30/30, saves167 9/9, sync19 60 checks, painted20, surfaces, story-i18n, mast123, r4thin29 and own124 12/12: all pass.

**Two went red; diagnosed and fixed** (the diagnosing-bugs loop: the suite itself, then instrumentation, then the fix):

- **mast123, "the people and things of the town keep their places from it".** The first build turned the old swarm's slot into a decoration. An old save's health then landed on something that does not live, which is what that check forbids. Fix: the slot stays a swarm, dead and hidden. It then passes.
  - Its other red check (the hounds at the mast) passed on the rerun with no change. It counts hounds at the clearing's mast, and the new swarm is not a hound, so this is taken as load.
- **sync19, "the guest sees every enemy of the scene (31)".** The guest saw 31 foes, but the host counted only the 30 chasing ones.
  - Instrumented: the extra one was the new swarm, idle at the scene's edge. It was alive and seen by the host and by the guest alike: `[["mites","p194_mites","idle","12.2","24.6"]]`.
  - The guest was right. The check now compares the guest's foes with the host's live foes, chasing or not.

**Co-op:** the guest sees the same. graves194 loads after sync19, so the guest runs its `loadMap` and `update` with the host's clock, day and flags (Phase 192's way), and everything here is a pure function of those. Its passing things are claimed by the host's census like graves177's. sync19 passes.

## Pictures (Cinematic; the live preset read before every shot and logged: "cinematic", the 3D view on)

| What | File |
|---|---|
| The whole ground by day, from inside the gate | `194-wide-day.jpg` |
| The recent graves close | `194-recent-close.jpg`, `194-recent-row.jpg` |
| Davin's stone before its day (Hearthday afternoon) and after (Massday afternoon) | `194-davin-before.jpg`, `194-davin-after.jpg`, `194-davin-close.jpg` |
| The sexton at work | `194-sexton-work.jpg` |
| The Greening's churchyard | `194-greening-wide.jpg`, `194-greening-beds.jpg` (the risen backs from the side), `194-greening-pale.jpg` |
| The salt's drifts along the path | `194-path-drifts.jpg` |
| GIF: the pale thing moving | `194-pale-thing.gif` |
| GIF: the sexton salting | `194-sexton-salting.gif` |

The first-person hands are in the pictures: turning them off moves the game off the Cinematic preset (its live value reads "custom"), so they were left on.

## [PROPOSED]

- **The recent graves:**
  - how many (seven, two of them children's), where (the band between the path and the eleven), and every look;
  - the Massday grave at 11:00 on day 3;
  - the salt as a crust on the crowns and drifts round them.
- **Davin's stone:**
  - the hour (Massday noon), the place (beside the Hale girl's, the owner's request);
  - an upright stone of new sandstone with his name in capitals;
  - no second stone on it.
- **The Greening:** the risen mounds over every grave, the grass's look, and the pale thing's form (five shoots) and slowness.
- **The sexton:**
  - his hours and round;
  - the swing and the spray;
  - every line he says;
  - his day's other places (home asleep from 23, the chapel otherwise).
- **His name** is not [PROPOSED]: named by the game (R2, library chronicle); confirmed by the owner 13 Dec 2026.
- **The swarm's new ground** in the clearing, at (12.5, 25.5).
- **The new look lines** and the Options row, "The churchyard's other details".

## Open, for the owner

1. **The Massday burial's dead.** The book does not say who was buried on Massday (MS 1087). The grave has no name.
2. **His stock out of hours.** The chapel's stock goes with him: while he is at the graves or asleep it cannot be bought. Keep, or leave the stock with someone else?
3. **North or south-east** (Phase 177's question) is still open: MS 3612 puts the churchyard in the north of the town.
