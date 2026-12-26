# Polish run, Stage 0: the baseline, part one (record)

14 December 2026. Fable 5.2. What the game was on `main` at `7d1ba27` (pull request #97), before the run changed anything a player can see. Part one holds the cameras and their pictures, and the suites as far as they got. The fights and the speed numbers are part two.

Skills used: `octave-phase-cycle`.

## 1. The cameras

- **The list:** `tools/dev/cameras.json`, 139 cameras. One "arrive" camera for each of the 128 maps a new game holds (standing where that map says you arrive), and eleven named ones: Oakhaven's street (level, looking down and looking up), the graves, the Boar's room, the Deep Woods' camp, furrow, wreck and torn roof, the harbour's yard and mole.
- **The tool:** `node tools/dev/baseline-cams.js shoot [filter]`. Every "after" picture of the run is taken with it from the same list.
- **What makes a pair comparable:** every shot starts from one saved world with one seed, so the same people stand in the same places; the hour is set (noon 12:00, dusk 18:30, night 22:50, rain at noon); the sky is held (clear, or rain).
- **Cinematic, checked:** before each shot the tool reads the live preset and `R3D.active()` and writes them beside the picture's name. A shot that is not Cinematic in the 3D view, or has a panel over it, fails the run. All 556 passed: `screenshots/polish/baseline/shots.log`.
- **Not covered yet:** the extras' maps (the Organum, the Valley), which are not in a new game's map list until the extra is started.

## 2. The pictures

556 pictures (139 cameras × noon, dusk, night, rain) on fourteen contact sheets: `screenshots/polish/baseline/baseline-01.jpg` to `baseline-14.jpg`. Each row is one camera; its name and hour are over each picture. The full-size pictures are not in the repo (70 MB); the tool makes them again from `main` at the commit above.

Two mistakes were made and caught by looking at the sheets, and the tool now guards against both:
- a look angle was given in the engine's rows where the 3D view wants radians, so "looking down" looked level;
- starting each shot from a saved world brought up the "Previously…" card over every picture.

## 3. The suites on `main`

The whole run takes about five hours on this machine, one browser at a time, and can only go on while a session is at work. It reached 54 of 293 suites (alphabetically, `access` to `dread`) before its time ran out.

| | |
|---|---|
| Green | 52 |
| Red | `arms12` (2 of 46), `critters195` (1 of 14) |
| Not yet run | 239 |

- **`arms12`:** traced and mended in Phase 199 (the test's fight ran in a world that moved between runs).
- **`critters195`:** "oakhaven: every creature's place, state, frame and height as before Phase 195, at every hundredth step." Not yet traced. It joins Stage 1's list.

## 4. Still owed for Stage 0 (part two)

- The other 239 suites.
- Fights: Cinematic GIFs and seeded traces against each enemy family, and one as every calling.
- Speed: frame cost in the scenes `HANDOVER.md` §3 B names (`tools/dev/speed.js`).
