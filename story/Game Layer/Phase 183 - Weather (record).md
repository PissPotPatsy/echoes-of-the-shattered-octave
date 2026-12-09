# Phase 183: Weather (record)

8 December 2026. Branch `p183-weather` (from `main`). Built solo by one agent: one module plus data, and the effects edited file by file (octave-phase-cycle §1b).
Skills used: octave-phase-cycle, octave-optimisation-pass (the budget and the measurement), tdd (the seams in `army/P183-WEATHER/DESIGN.md` §12; `test/weather183.test.js`).

> The owner, 8 Dec 2026: "lets bring the function of the organs to reality. that means this game needs a real weather system built."
> Book Three: "when the wind came across the low land from the Woods it went into the mouths of the towers and they sounded" (B3 P2 l.507).

Stage A (audit, lore, design) is in `army/P183-WEATHER/`:
- `AUDIT.md`: every reader and writer of the weather;
- `LORE.md`: every weather line in the books, by day and place;
- `DESIGN.md`: the model, the API and the rules.

The coordinator answered the design's open questions on the owner's behalf (8 Dec). Those answers are what was built.

## What was built

**`js/weather183.js`: the world's weather, a pure function of (place, day, hour).** There is no `Math.random`, no wall clock and nothing saved, and every save has the same weather calendar.
- **Fronts.** A pressure system is born off the west coast about every 26 game hours, hashed from a fixed seed (418, chosen so the first evening in the Reach is fair). It crosses the continent east on the prevailing westerly. In the suite, a front rains on the Coast first, then the Reach, the Woods and, after the Woods, the Organum: 8 of 8 fronts in the first 40 days.
- **Regions** are placed on the game's own continent painting (`js/travel.js`). Every outdoor map resolves to one; the extras resolve by prefix; a room takes the region of the street it opens on.
- **Climates:**
  - the Coast: the Drift's wind never drops, and morning sea-fog comes in light onshore wind, burning off by late morning;
  - the Reach: dawn mist off the low ground in calm;
  - the downs: cloud on the hill;
  - the Woods: lilac mist always;
  - the Organum: grey, about 70% of hours overcast, with rare clear spells;
  - the Rift: lead-grey, and its wind from the east, off the edge, pitchless;
  - the Heights: snow lying, no cloud deck;
  - the Valley: still.
- **Seasons and cold.** Seasons follow Vol VII's 360-day year, and 419's cold comes in from 1 Ashfall. No snow falls on the Reach, the downs or the Woods in Harvestmonth 419, as Book Four requires.
- **The books' own days** are rows in `BOOK` (27 rows, each citing its lines; LORE.md §3). They override the model:
  - Book One's misty dawns, Tam's night and the Cloister's fog;
  - the Greening's north-west wind going round to the north-east, and the haze at the next sunrise;
  - the Rust Coast, 4 to 10 Ashfall;
  - the Shelf's light rain;
  - the first snow at Null-Watch, Fortis's sleet, the Greenroot road's snow, and the prologue's day, 19 Frostmonth.
- **The clerk's bright break.** The clerk's day at the Organum (Rootday 7 Harvestmonth) has one bright break in the afternoon, so the Chapel's glass can show [PROPOSED, the coordinator].
- **The API:** `WEATHER183.at(mapId, day?, hour?)` returns `{wind, dir, temp, cloud, rain, snow, fog, sun, state, kind, wet, lying, pitchless, indoors, label, draw, region, src}`.
  - This is the shape the Organum (`p17x-organum`) already reads: `{wind, dir, rain, cloud, sun}`, with `dir` in degrees from, 270 = west.
  - The rest: `here()`, `forecast(region, hours)`, `regionOf`, `windVec`, `across(camDir)`, `register(mapIdOrPrefix, fn)` / `own(id, spec)` (a place's own sky), `hudLine()`, `keep()` (who stays out), `left()`.

**`js/weather.js`: the façade.** Every module that read `Weather` keeps reading it.
- **With the model on** (`GFX.weather183`, on in every preset):
  - the sky here follows the model, with no dice and no wall-clock trickle;
  - lightning runs on a hashed cadence;
  - `Weather.windDir` is new;
  - `Weather.left` is the hours until the sky here changes.
- **Holds keep their meaning:**
  - `hold`, `release` and `UPG.weather` set by hand are today's numbers exactly, including the arguments to `Engine.setWeather`;
  - `set(state, hours)` pins the sky for its game hours;
  - `load()` follows the clock, unless the save carries a held sky (`h: 1`, a co-op host's scene).
- **With the switch off,** every path is today's, `Math.random` included.
- **The per-frame `Math.random()` in `apply()` is gone** when the model is on (the coordinator's ruling 7: determinism).

**The look** (`GFX.weatherFx`, a preset flag: off in Original, in Low's `LOW_OFF` and the presets test's cheapOff):
- **Rain and snow slant with the wind's direction:**
  - in the 3D view, `uWx3` in light21 carries the wind's component across the view, so the slant flips when you turn round;
  - in the 2D view, the same component drives `drawOverlay`.
- **Things lean downwind:** grass (flora), the oaks' crowns (anim.js, `ANIM.treeLean`) and cloaks (folk14). Chimney smoke follows the wind's real direction (firesmoke). The moored Kestrel lies downwind of her mast, nose into the wind (smalllife).
- **After rain:** the ground stays wet, darker, with puddles that hold the sky (light21 `uL21Wet`, from the model's 12-hour wetness).
- **Snow lies** where the model says (WINTER17, only on maps nobody else has dressed for winter).
- **Clouds drift downwind** (light21 `uL21Wd`, integrated so a change of wind does not jump the sky).
- **Sound:** the rain is as loud as it is heavy, and the wind plays on every outdoor map (spatial-audio).

**People.** `LIFE155.wanted` keeps fewer walkers on the roads in rain (85%, 60% in heavy rain, 35% in a storm, 75% in snow), always the same ones. folk14's hoods-up and running for the eaves were already driven by `Weather.state`, so they now follow the model. Story order is untouched: weather only keeps people in, and never adds anyone (order158 green).

**The HUD.** `weatherLine()` names the place's real weather: "rain · wind from the west", "sea-fog · a breeze from the west", "grey" at the Organum, "lilac mist" in the Woods, "wind off the edge, without a sound" at the Rift. In the Valley it says "the standing rain". All of it is in French (`tools/i18n/p183-weather.tsv`, 48 lines; the weather words already in the catalogue keep theirs).

## Coordination (the coordinator's ruling 6)
- **The Valley** (`js/valley180.js`, on main) registers its own sky with `WEATHER183.own('p180_valley', …)`: the standing rain, nothing falling, no wind. The HUD says so. The old `hold('clear')` is kept only for the switch off.
- **The Organum** (`js/organum179.js` on main, stage 5): the lasting `hold('overcast')` is gone with the model on; the Organum's grey climate drives it. The stage-6 branch (`p17x-organum`) already reads `WEATHER183.at(mapId)`. When it merges, its line 1820 needs the same guard (a one-line conflict at most).
- **The prologue** (`js/prologue17.js`): its `hold('overcast')` became the book row `b4-19fm` (overcast, snow lying, WINTER17 drawing the fall, exactly the old look).
- **The hook for other teams:** `WEATHER183.register(mapIdOrPrefix, fn)`, where `fn(w, {mapId, day, hour})` returns the fields to override.

## Tests
- **`test/weather183.test.js`: all passed** (35 checks).
  - At() is a pure function of map, day and hour, with no `Math.random` anywhere.
  - Neighbours agree; fronts order Coast, then Reach, then Woods, then Organum (8 of 8).
  - Every book row holds; the lore checks pass (no Harvestmonth snow, the Organum grey, the Rift's east wind, the Heights' snow, the Coast's sea-fog, a fair first evening).
  - The façade: hold, release, set, load, UPG, the switch off.
  - The HUD, the registered sky, the look's switches by preset, people in a storm, the cost.
- **The sweep:** 48 suites, the coordinator's required suites and 41 of the 70 sky-pinning ones, then reruns after both merges of main.
  - **Green:** order158, story-i18n, mast123, folk14, life155, lived160, presets, firesmoke, smalllife, spatial-audio, extras17, road79, road79b, drove83, lanes85, dryflume85, needs, hunters13, rumours, sidequests, skies14, sky, deepsky113, organum179, cinematic24, together19, phase1-integration, townsfolk, companions, gates, telegraphs, enemy-fx, water, fold113, look10, horizon20, post, grade, creature-life, cover105, valley180, prologue17, flume83, roads86, rooms162.
  - **Taught (every suite touched):**
    - `test/presets.test.js`: `weatherFx` in cheapOff.
    - `test/kit12.test.js`: the stage holds the sky at `clear`.
  - **Also fixed:** `js/weather183.js` became a window property only, so the Organum suite's stub of `WEATHER183` replaces it.
  - **folk14:** its timing check (a full tavern under 1 ms) failed once under load; it is green rerun quiet.
  - **skies14:** failed once under load; it is green rerun.
  - **lived160:** green after the second merge of main.
- **Red on main too (checked on a clean `origin/main` worktree served on its own port), not this phase's:**
  - `sync19`: the census, 10 graveyard pieces of Phase 177;
  - `surfaces`: `p114_taverns`' entities change between builds.
- **`kit12`'s "seeded fight": found and fixed (the diagnosing-bugs skill, 9 Dec).**
  - **The loop.** A script (`/tmp/p183/dbg/k12loop*.js`, not committed) boots once and runs the test's three replays in the page.
    - It went red on the first pass, and green with `Weather.apply()`'s old per-frame `Math.random()` put back (a probe, not shipped).
    - An eight-replay version snapshotted the game's state before each replay. Replay 0 alone sent the hound the other way.
  - **Cause 1: `G.glassLock` carried over.** Its value was 0, then 6.917, then 3.967.
    - A proctor's hand-press in one replay set `G.glassLock = 8`.
    - A Cacophony foe (the hound) fears a glassed player only while `G.glassLock <= 0` (js/game.js:590).
    - The test's stage reset every other timer but not this one (the game's own reset, js/game.js:156, does).
    - Resetting `glassLock` alone made all eight replays identical; resetting the attack fields alone did not (the control).
  - **Cause 2: the clock carried over.**
    - After the first fix, the last replay still parted from the first at frame 240 (four seconds in, when the test's `UPG._ambT = 4` plays the ambient sound).
    - The replays started at 17:58 and `G.tod` ran on. Once a replay crossed 18:00, the ambient took the rat branch, which draws `Math.random()` only after dusk (js/upgrades.js:1545-1546).
    - Pinning every replay to the first replay's hour made both passes identical, the fresh page's first pass included.
  - **Why it was hidden before.** The removed per-frame draw shifted the seeded stream, so neither difference reached the trace.
  - **The fix, at the test's seam** (the game resets both on a new life; the replays are the test's construct):
    - the stage resets `G.glassLock` and `G.rootWard`;
    - each replay starts at the same hour;
    - the stage holds the sky.
  - No draw put back, no check loosened.

## The cost (the octave-optimisation-pass skill; `tools/dev/speed.js`, settle 15 s, 4x throttle)
- **First run:**
  - `weather183.js`'s self time was 51 ms over about 6 s of profile on the Combe (classic view, 17.8 fps, about 0.48 ms a frame at 4x), and 22 ms at Oakhaven. Nearly all of it was `here()`, which built a string key on every call; many readers call it each frame.
  - `weather.js` was 21 ms at Oakhaven.
  - In the 3D view, `weather183.js` was 8 ms (Oakhaven, harbour) and 27 ms (Combe), and `light21.js` 20 to 23 ms.
- **Changed:** `here()` compares the map, day, minute and hold directly.
- **Re-measured:** `weather183.js` falls out of the Combe's profile, and is 17.6 ms over about 95 frames at Oakhaven: about 0.19 ms a frame at 4x, about 0.05 ms at 1x.
- **Unchanged:** the 3D view's puddles, slant and cloud drift are one uniform each and a few shader lines (the graphics chip's work on a phone). Lying snow uses WINTER17, already budgeted by the prologue. In the paper run, a model call costs about 3 to 7 µs uncached and is cached per game minute.

## Files
- **New:**
  - `js/weather183.js`
  - `test/weather183.test.js`
  - `tools/i18n/p183-weather.tsv`
  - `tools/dev/shots183.js`
  - `screenshots/p183/`
  - `army/P183-WEATHER/` (AUDIT, LORE, DESIGN)
- **Edited:**
  - `js/weather.js`, `js/light21.js`, `js/flora.js`, `js/anim.js`, `js/folk14.js`, `js/firesmoke.js`, `js/smalllife.js`, `js/spatial-audio.js`, `js/life155.js`
  - `js/valley180.js`, `js/organum179.js`, `js/prologue17.js`
  - `js/presets.js`, `test/presets.test.js`
  - `index.html`: the tag after `gfx.js`, before `presets.js`; `mast123.js` stays last; `?v=` bumped
  - `README.md`, `ROADMAP.md`, Vol VIII

## Added 9 Dec (the coordinator's four points)
- **Options rows.** Options, then Difficulty, Visuals & Accessibility, now has two rows, with their French in `tools/i18n/p183-weather.tsv`:
  - "Weather from the world": the model (`GFX.weather183`);
  - "Weather by the wind": the look (`GFX.weatherFx`).
  - A choice is kept (`octave.weather183.v1`). Choosing a preset afterwards hands the look back to the preset (off in Original and Low).
- **Puddles.** They now cover about 30% of level ground when fully wet, fewer as it dries over the following hours, and hold the sky (light21).
  - Water lies only on near-level ground (normal z above 0.94), so a pitched roof shows wet slates, not puddles.
  - The picture is G.day 17 at 11:00, about an hour and a half after the rain stopped, looking down at the cobbles.
- **Snow.** The snow picture is the prologue extra's own day, Rootday 19 Frostmonth 419 (G.day 73), on its Greenroot road at dusk: the book's snow, in the game.
  - The earlier picture forced G.day 75 on the Harvestmonth town. By the books, Oakhaven is a wood by then.

- **Smoke.** The smoke always existed and followed the wind; it did not show because the 3D view coloured chimney smoke a light grey (168, 164, 168), close to an overcast sky.
  - With the new look on, chimney smoke is wood smoke: darker (104, 100, 106) and a third denser (js/sprites21.js `collectSmoke`). With the look off it is as before.
  - The picture is a westerly at Oakhaven (G.day 5, 15:36), from south-east of a chimney: the plume streams east.

## Not done, and why
- **Smoke's emit height.** firesmoke's puffs start a little above eaves78's brick stack (`_fsTop`), so a short gap shows between stack and plume. That predates this phase and is left alone.
- **Flags, pennants and bunting** do not sway yet. Trees lean only a little (about 2% skew in a fresh westerly), on purpose.
- **Book One's undated scenes** are pinned to nominal days, because the game records no day for its Greening or Tam's night.
