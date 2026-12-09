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

## Not done, and why
- **No Options row** for the two switches. The presets carry them, Original and Low included; a row is a small follow-up.
- **Chimney smoke** follows the wind's real direction in code, but no picture shows it: the afternoon scenes had no smoke drawn.
- **Flags, pennants and bunting** do not sway yet. Trees lean only a little (about 2% skew in a fresh westerly), on purpose.
- **Book One's undated scenes** are pinned to nominal days, because the game records no day for its Greening or Tam's night.
- **Frostmonth's Oakhaven picture** shows the town map. By Frostmonth the books' Oakhaven is a wood (the prologue's own maps); the picture shows the weather, not the story's place.
