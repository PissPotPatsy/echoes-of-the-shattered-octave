# Phase 187: the review's faults fixed

8 December 2026. The review of PRs #66 to #79 (`army/review185.md`) found seven faults and five nits. This phase fixes all of them except fault 5, the scriptorium's damp books (`js/rooms178.js`), which another builder is fixing.

Skills used:
- diagnosing-bugs: the review's probes (`/tmp/r185/`) as the feedback loop;
- tdd: every fault got its test first, seen red on untouched main, then fixed and seen green;
- octave-phase-cycle.

## The test

`test/fixes187.test.js` has one check or more for each fault. It ran twice:
- on an untouched main (a18b6f83) in its own worktree: red, with every fault failing on the symptom the review reported;
- on this branch: green.

## Fault 1: a save made inside the Organum could not be loaded

- **Cause:** `restoreGame` rebuilds the maps with `buildAllMaps()`. The Organum's four maps were built only by its own `start()`, so a save naming `p179_road`, `p179_city`, `p179_chapel` or `p179_recv` was refused: "That save points somewhere that does not exist." In the Extras menu, "Continue from its save" then left the player in a fresh start of the extra, with only a console warning.
- **Fix:**
  - `js/organum179.js` wraps `buildAllMaps`, as `js/valley180.js` does. While the extra runs, it paints its textures and builds its four maps with the rest.
  - `js/extras17.js`: if a resume still fails, the extra is left and the menu says so: "Its save could not be opened. The save is kept; your Book One game is untouched." (French in `tools/i18n/p17-extras.tsv`).
- **Test:**
  - a save in the city and a save in the Chapel each load in the same place;
  - the extra's own Save slot, then Leave, then "Continue from its save" opens the city where the save was made, at the same stage of the day.

## Fault 2: keepers who vanished for good after a night-time save

- **Cause:** `js/shifts176.js` hides the keeper who is off the rota (`hidden`, `solid`) and keeps the old values only in `_s176off`. The save keeps `hidden` and `solid` but not `_s176off`, so after a load nobody ever unhid the keeper. The Cordon road's troopers had the same fault through `_s176o`.
- **Fix:** `snapshotGame` is wrapped as `js/rooms178.js` does for Tobit. For the length of the snapshot, every keeper with `_s176off` and every trooper with `_s176o` is put back as it is by day (`hidden` and `solid`, and for the troopers `x` and `y`). The save holds the day's state, and the rota hides people again from the hour after a load.
- **Test:**
  - a save at 3 am, then a load: at 14:00, Hetty, Gideon and the Tally's sutler are each back at their own bar, with no stand-in;
  - with the shifts switched off after a night-time load, the troopers stand where the switch puts them before any save.

## Fault 3: the congregation lost its Organum clothes after one tick

- **Cause:** the service sets each worshipper's picture every tick from `_base`. `js/dress182.js` marks a figure once (`_d182`) and does not dress it again, so the look lasted a single frame.
- **Fix:** `tickOffice` sets the dressed look itself. It chooses it as dress182 does (`DRESS182.lookFor` on the Chapel, keyed by the figure), standing or seated, and only while dress182's switch is on. It also keeps dress182's mark true to that picture, so switching dress182 off still puts the plain one back.
- **Test:** at the midday office, 29 worshippers are dressed at the load, after 4 ticks and after 44 ticks, and none is undressed.

## Fault 4: the player could sit on a taken seat or in the reserved rows

- **Cause:** any spot inside the pews seated the player where he stood.
- **Fix:** Use in the pews looks for the nearest free place within 2.6 units. A place counts when it is outside the two rows kept for the Synod and no worshipper at this office is coming to it or sitting in it. The player is put on that place. With no free place near, the game says so: "There is no free place in the pews near you, and the front rows are kept for the Synod. Look for a gap further back." [PROPOSED] (French: « Il n'y a pas de place libre sur les bancs près de vous, et les premiers rangs sont réservés au Synode. Cherchez une place plus au fond. »).
- **Test:**
  - at midday, Use on a Synod officer's seat gives the line and does not seat the player;
  - Use on a taken back seat seats the player on a free place, on nobody;
  - at dawn, a free place at the back still seats the player.

## Fault 6: the Lead Cup's bar was never 3D

- **Cause:** the bar was put in by lived160's `structure` hook, which runs once per map. `js/anim.js` takes every other map's transient things away at the first map change, so the bar went with them. `syncKeepers` then put it back after the room had been dressed, as flat pictures.
- **Fix:** `js/shifts176.js` puts the bar in before every load of the room (its `loadMap` seam, before lived160 dresses the room), not at build. If the room is loaded again from inside it, anim.js takes the bar again after it was put back, so the room is dressed again with it.
- **Test:** after the first visit, after leaving and coming back, after a load from another inn, after a load from inside the room, and after the switch off and on, the bar is three tables, each with a 3D piece and in the mesh. With the switch off there is no bar.

## Fault 7: the inns emptied around midnight

- **Cause:** `js/lived160.js` `taken` gives each window an opening margin (patrons arrive up to 1.5 h late) and a closing one (they leave up to 0.75 h early). Phase 176's `[[0, 24]]` was read as opening and closing at midnight.
- **Fix:** a window that runs from 0 to 24 has no margins. Visits run on through midnight on the day's own clock.
- **Test:** seated patrons after a minute of play. The Boar asks for 7.3 at 23:54 and 6.8 at 00:06, and seated 2 and 2 before the fix. The Bellwether seated 0 and 0. Now:

  | Inn | 23:00 | 23:54 | 00:06 |
  |---|---|---|---|
  | Boar | 7 | 5 | 8 |
  | Bellwether | | 3 | 2 |

## Fault 8: leftovers of the hour chord

The owner ruled on 8 Dec that the Organum plays only for a law, never the hour.
- **The midday office:** it read "The midday office, at the noon chord." It now reads "The midday office." (French: « L'office de midi. »). The comment that said the same is corrected too.
- **"A Shepherd's Ear":** its summary, "...the city that plays the hour.", now reads "...the city that plays its laws." The summary is shown on the shelf and in the book's description. It was changed in `tools/library/books/b_lives.json` and rebuilt into `js/library26-books.js` with `node tools/library/build.js`, as Phase 184 did. Its French is in `tools/i18n/p187-fixes.tsv`.
- **Test:** static checks:
  - no "noon chord" in the code;
  - the three midday offices each have their French, with no « accord de midi »;
  - the summary is free of "the hour", has its French, and is built into `js/library26-books.js`.

## The nits

- **The writ's shake carried over into a new visit:** `start()` now resets `WRIT.t`, `hour.t` and the errand.
  - Test: with a writ set shaking, a new visit starts at -1 and 0.
- **The errand card ran on a 6.5 s wall-clock timer:** it opened over whatever session was running by then, and a save made before it came never had it.
  - Fix: the card now comes by the game's clock. It shows at stage 3, in this extra and in play, 0.07 game hours (about 6 s of play) after the clerk sat down to his pages, or after the writ, whichever is later.
  - Test:
    - in its own session the card still comes;
    - quitting at the errand and starting again, waiting 8 s, no card opens;
    - a save made at stage 3 gets its card after the load. It is no longer stuck at stage 3, a fault this phase found.
- **The Cordon's look-labels contradicted the three watches:** with the shifts on, the troopers' labels and the brazier's are now Phase 176's lines, which already had their French. With the shifts off, Phase 146d's lines come back.
  - Test: both ways.
- **Stale lines in Vol VIII:** lines 1580, 2549 and 2602 still described an hourly chord. They are corrected, citing the ruling of 8 Dec.
  - Test: a static check.
- **Old book text in the `js/organum179.js` header:** it now quotes Book Three, Part Two, l.507 and Book Four, Part Two, l.3110 as they now read ("Seventeen hundred of them", the writs' chord). The gate is at l.3204.

## Files

`js/organum179.js`, `js/shifts176.js`, `js/lived160.js`, `js/extras17.js`, `js/library26-books.js` (built), `tools/library/books/b_lives.json`, `tools/i18n/p179-organum.tsv`, `tools/i18n/p17-extras.tsv`, `tools/i18n/p187-fixes.tsv`, `locales/story/fr.json` (merge-pairs), `index.html` (`?v=` bumps; `js/mast123.js` stays last), `sw.js` (precache), `test/fixes187.test.js`, and Vol VIII.
