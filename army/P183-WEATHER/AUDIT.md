# P183 WEATHER: Stage A audit

Branch `p183-weather` from main at `67505083` (8 Dec 2026). Line numbers are main's.
Skills used: octave-phase-cycle, octave-optimisation-pass (the budget), tdd (the seams in DESIGN.md §12).

## 0. The short of it

- **One global sky.** `js/weather.js` keeps one `state` for the whole world. On every roll it reads `CLIMATE_OF[G.mapId]`, which names 11 Book One maps; every other map falls back to `reach`. Neighbouring maps do not agree: each map entry or roll starts again from `Math.random`.
- **Wind is a scalar** (`Weather.wind`, 0..1.08, from the state's table value). Nothing has a direction. `js/firesmoke.js:273` invents one: `a = 0.55 + 0.3*sin(T*0.045)`. The 3D rain shader always leans the same way on screen (`js/light21.js` `weather()`, `p.x += p.y*(0.18 + uWx2.w*0.35)`).
- **No seasons, no temperature.** Snow is a dice roll: `reach` 8%, `spectral` 4%, `moor` 20%.
- **It breaks the books.** In Harvestmonth 419 it can snow on Oakhaven, in Whisper-Grove and in the Deep Woods. Book Four says *"There was snow on the Greenroot road. There had never been snow on the Greenroot road in her life"* (B4 P1 l.1649) and *"It had snowed in the Woods. She had not known it could"* (B4 P1 l.1092). Vol VII l.39 says Frostmonth was *"Mild in the Reach until 419."*
- **It breaks determinism** (§5). `Weather.apply()` draws one `Math.random()` every frame, whether or not lightning flashes.
- **The weather is saved.** `Weather.save()` is in the save file, in extras17's bookmark and in sync19's co-op snapshots. The brief assumed nothing was saved; Stage B keeps the field for old saves (DESIGN §9).
- **The HUD lies in the Valley.** `js/valley180.js` (branch `p17x-valley`, not yet in main) holds `Weather` at `clear` (l.647) so the engine draws no falling rain over its own standing rain. The HUD line (`js/game.js:2484`, `G.map.name + ' · ' + weatherLine()`) then says "clear".
- **A dead reader.** `js/rooms162.js:448` calls `Weather.current()`, which does not exist. The window-dimming for rain never runs (`dim` stays 1).

## 1. The API surface (what must keep working)

`Weather` (js/weather.js, `window.Weather`):

| member | kind | used by (files) |
|---|---|---|
| `state` (getter) | 'clear', 'overcast', 'rain', 'storm', 'mist', 'snow' | 35 uses in js, 15 in tests |
| `wind` (getter) | 0..~1.08 | 20 uses in js |
| `hold(s)` / `release()` | pin / unpin | js 17 + 10; tests: hold in 69 files (168 uses), release in 6 |
| `load(d)` / `save()` | the save | game.js 2624/2667, extras17 195/209/252, sync19 497/585/825/835/1019/1170/1373-1381, cantabile17 1806; tests: 3 files |
| `set(s, hours)` | hand-set | tests: 4 files (24 uses) |
| `STATES[s]` | the table | upgrades.js 1493, fold113.js 525 |
| `tick(dt)` | per frame | upgrades.js 1491 (tickWeather) |
| `advance(h)` | world clock | game.js 1975 passHours |
| `drawOverlay()` | 2D overlay | upgrades.js 1583; wrapped by light21.js 1430 (steps aside under R3D) |
| `exposure() travelFactor() riskFactor() mask() label()` | gameplay | game.js 1968/2358, travel.js 154/162, mounts84 288/294 |
| `left` `blend` `pinned` `held` | getters | game.js 1895 (the rest panel) |
| `weatherLine()` (global fn) | HUD text | game.js 1895, 2484 |

`UPG.weather` / `UPG.weatherT` / `UPG.weatherFx`: written by `tickWeather` (upgrades.js 1489-1511) and by weather.js `flush`/`load`. Read by game.js 573-574 (sight and hearing ranges), hunters13.js 236 and rumours.js 41. Eight test files set `UPG.weather = 'clear'|'fog'|'rain'` by hand, and `tick` adopts it as an override (weather.js `tick`, the `ALIAS` map).

`Engine.setWeather({haze, dark, cloud, tint, flash})` (engine.js 182): the only way weather reaches the renderer (`wxHaze`, `wxDark`, `wxFlash`, `wxCloud`, tint; `ENV.wx`, `F.wx`). It is **wrapped, not edited**, three times:
- `deepsky113.js` 337-345, to keep its own `WX` copy for darkness and the moon;
- `nerves13.js` 163-165;
- `spatial-audio.js` 306-308.

Called directly by 34 test files (54 uses). It must keep its signature.

`WEATHER183` (new): `js/organum179.js` on `p17x-organum` already reads it at l.1567. The guarded read is `WEATHER183.at(G.mapId)`, with fallback `WX0 = {wind:.4, dir:270, rain:0, cloud:.8, sun:.2}`. `breathK()` = wind × max(0, cos(dir − 270°)), so `dir` is degrees **from**, with 270 = west. The Chapel's coloured light scales with `sun`. **Shape to keep: `{wind, dir, rain, cloud, sun}`.** The file it expects is `js/weather183.js`.

## 2. Readers and writers, by what they do

### 2a. The state name (35 readers)
- **Wet ground and roads:** dryflume85 289, road79 320, road79b 431, flume83 41, drove83 38, roads86 122-126, lanes85 313.
  - roads86 already keeps "wet after rain": flag `p86_rain` holds the day it last rained, and the ground is wet for a day after (l.125, l.292). That is the precedent for puddles.
- **Gameplay:** kit12 353 (rain shortens a duration), game.js 1968/2358 (fatigue × `exposure()`), travel.js / mounts84 (travel time and risk), upgrades.js 1522 (climbing drain in rain), 1545 (no birds in rain).
- **Look:**
  - air11 474/597;
  - touches76 210 (`foggy`);
  - folk14 94;
  - light21 152 (`WX()`: fog 212, `P.wet`/`P.snow` 236-237, rain uniform 1417);
  - windbells 270 (`WEATHER_K`);
  - firesmoke 346;
  - fold113 525 (`STATES[state].cloud`);
  - rooms162 448 (dead: `Weather.current`).
- **The Organum:** organum179 813 `sunAmt()` (grey ⇒ sun × 0.22) and 1391 `grey()` (anything but clear is grey; haze uniforms).
- **Sound:** spatial-audio 195-216 (a rain layer by state, muffled indoors and under stone; a wind layer only for `WILLOWS` maps); upgrades.js 1512 (fallback rain sfx).

### 2b. Wind sway (all read the scalar, none a direction)
| file:line | what moves | note |
|---|---|---|
| flora.js 225 | grass tufts | leans with the camera's screen-right (`rx, ry`), not with the wind |
| firesmoke.js 269-275 | chimney and fire smoke | direction made up (a slow sine); speed `0.12 + w*1.5` |
| folk14.js 106, 623 | coats, cloaks, robes ("folkCapes") | `env.wind` scalar |
| windbells.js 48, 241-301 | blown leaves and fluff; wind-bells | particles use **Math.random** (l.247-301); visual only |
| smalllife.js 614-619 | the Kestrel weathervaning on her line, small life | scalar |
| thin29.js 400 | (thin places) | scalar |
| sidequests.js 569 | a side-quest's wind check | scalar |
| drove83.js 39 | `windy()` = wind ≥ 0.42 | gameplay text |
| light21.js 213-215 | cloud drift (`P.cl[1]`) and the rain/snow slant (`uWx2.w`) | speed only |
| spatial-audio.js 208 | willow wind sound | WILLOWS maps only |
| skies14.js 485, 571 | wind in the rigging (own noise) | |

Not wind-driven yet: trees (the iron-oaks, willows) and flags or pennants (Kestrel pennants, festival bunting in festivals12, banners). No module sways a tree with the weather.

### 2c. Rain and snow particles
- **2D:** `Weather.drawOverlay` (weather.js 120-176), on the HUD layer in the classic view; upgrades.js 1582-1600 is the fallback when Weather is absent.
- **3D:** light21.js 967-1001 `weather()`, three depth layers. It stops under roofs using eaves78's roof heights (`uWxRoof`, 542). The uniform is `uWx2 = (rain, snow, time, wind)` (1417).
- **Lying snow:** `WINTER17.apply(mapId, {snow, fall, breath, grade})` (extras17.js 5-57, 553-580). It draws ground snow (post hook 6), roof caps (hook 7) and falling flakes (hook 39) from a seeded noise field. Today only the prologue uses it (prologue17.js 64: `p17p_road` snow .8, `p17p_wood` .4). light21 ports it (`P.win`, 268, 443).
- **Painted snow:** roofs116 (Sun-Peak Vigil: snow on the **west** "weather pitch", l.49-55, 80-83); cliffs96 and vigil96 (painted ground); sky.js 151-167 (the panoramas' peaks).
- **Wet sheen:** light21.js 469, only while it rains (`uL21T.z` from `P.wet`). There are no puddles anywhere.

### 2d. Fog and haze
- engine.js `wxHaze` (from setWeather) thickens distance; deepsky113 copies it.
- post.js `mist`, `softFog` (art flags, not weather).
- light21.js 212: `hf` = flags + (state==='mist' ? .35 : 0) + haze × .6.
- horizon20 `fogF`, deep16 `fogSky`, organum179 `FOG[id]` per map (its road's haze).
- Own mists: drove83 270 `mistNow()` (dawn mist on the drove road, 05:00-08:30, unless wet); telegraphs `mistSwirl`; the Spine's magnetic mist (lore).
- weather.js `drawOverlay` haze and mist bands.

### 2e. Sky and clouds
- sky.js 71, 403-406, 524-544 (`F.wx.cloud/haze/dark/flash`: stars, sky colour, night glow);
- light21 sky pass (`P.cl` cover and drift);
- r3d21.js 1552 (sun strength × cloud) and 1604 (`env.wx` uniforms);
- canopy146 176/232; cinema14 396; gpu18 570/676 (lightning flash cuts the bloom);
- skies14 (aurora, own PRNG); deepsky113 (darkness, moon, `starless` maps over the Rift).

### 2f. Holds (each must keep working)
| file:line | holds | why |
|---|---|---|
| air93.js 386 / 302 | `storm` for an airborne squall, then restores the old state with hold+release | the squall threat (Math.random: "the books' chance", `setRoll` for tests) |
| prologue17.js 996 / 1033 | `overcast` | "no rain on a snow road"; WINTER17 draws the snow |
| daily18.js 708 / 765 | `clear` | a daily scene |
| cinematic24.js 309 / 333 | `clear`, then restores | cinematics |
| thread70.js 460 / 445, bell69.js 682 / 667 | `clear` | scenes |
| organum179.js 1820 | `overcast` at the extra's start, **never released** | the Organum's grey |
| valley180.js 647 / 651 (branch) | `clear` | so no falling rain is drawn over the standing rain |

## 3. Maps with their own weather

| place | where | what it does now |
|---|---|---|
| **The Valley of Velocity** | `js/valley180.js` (branch `p17x-valley`) | Standing rain, "a curtain of glass beads", drawn by the module itself; nothing moves in the wind ("Grass ... does not move in the wind", l.114; "no wind in them", l.1011). Holds `Weather` at `clear`, so the HUD says clear. |
| **The Organum** | `js/organum179.js` | Holds `overcast` for the whole extra. `grey()` and `sunAmt()` read `Weather.state`. On `p17x-organum`, `wx()` reads WEATHER183 for the pipes' breath (wind from 270°) and the Chapel's light (`sun`). |
| **deepsky113** | `js/deepsky113.js` 337-345 | Not a weather source: it copies setWeather for darkness, moonlight and the starless Rift skies. Unaffected if setWeather keeps its signature. |
| **air93's squall** | `js/air93.js` 380-386, 470-482 | A storm in the air on a Kestrel flight (gusts, a forced descent); `G.map.fogDist = 5` while in it. Chance by `roll()` (Math.random, as the books' chance). |
| **The Heights' snow** | vigil96, cliffs96, roofs116, sky.js | Painted, permanent: snow on the peaks and the Vigil's west pitch. No weather call. Book Two: "no cloud" in the Heights (cliffs96 l.10). |
| **The prologue's snow road** | prologue17 64, 996 | WINTER17 snow on 19 Frostmonth (`DAY: 73`), sky held `overcast`. |
| **The drove road's dawn mist** | drove83 270 | Its own `mistNow()` (05:00-08:30, not when wet). |
| **The Rift** | rift100, redoubt114, deepsky113 | Starless nights; nothing weather-driven. Books: lead-grey, pitchless wind (LORE §2). |

## 4. The HUD
- `js/game.js:2484`: the place line `G.map.name · weatherLine()`, outdoors only. `weatherLine()` = `Weather.label()` + " · gale" / " · wind".
- `js/game.js:1895`: the rest panel ("Sky: … N minutes of it left").
- It reads the global state, so it is wrong wherever a place holds a different sky (the Valley) and wherever a map's climate differs from the last roll.

## 5. Where Math.random decides weather today
| file:line | draw | effect |
|---|---|---|
| weather.js 40 `rnd()` | every `set`/`flush`/roll: how long a state lasts | which weather, when |
| weather.js 56 `pick()` | the next state | which weather |
| weather.js 91 | thunder delay | timing of a sound (setTimeout, wall clock) |
| **weather.js 101** | `flash: bolt * (0.55 + 0.45*Math.random())` | **evaluated on every `apply()`, i.e. every frame**, held or not. Every seeded trace's later draws depend on how many frames ran. |
| upgrades.js 1503-1512 | fallback weather and rain sfx | only if `Weather` is missing |
| air93.js 193 | squall chance | the books' chance; has `setRoll` |
| windbells.js 247-301 | leaf particles | visual only |

Also wall-clock: weather.js `tick` trickles real time into the clock (`left -= dt*0.02`), so the same game hour gives different skies.

## 6. Tests that touch weather
70 files. `Weather.hold` in 69 files (168 uses), `Engine.setWeather` in 34, `Weather.set` in 4, `UPG.weather =` in 8, `Weather.state` read in 4, `Weather.wind` in 4, `save`/`load` in 3. Held skies must give exactly today's numbers, or frame-hash suites (light21, gpu18, r3d21, sky, post, grade) and seeded traces shift (DESIGN §9).
