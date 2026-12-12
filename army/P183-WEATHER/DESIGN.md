# P183 WEATHER: design (Stage A, for review; nothing is built yet)

> The owner, 8 Dec 2026: "lets bring the function of the organs to reality. that means this game needs a real weather system built."
> Book Three: "when the wind came across the low land from the Woods it went into the mouths of the towers and they sounded" (B3 P2 l.507).

Read with AUDIT.md (what exists) and LORE.md (what the books say).

The numbers below were checked with a throwaway paper prototype (`/tmp/p183/proto.js`, not committed). The prototype is not the build. Stage B writes the module test-first, and these numbers become the first tests' known-good values (§12), or are corrected there.

## 1. Shape

- One new module, `js/weather183.js`, holds the world model, the API and the adapter that makes the old `Weather` read it. Everything else is wrapped from there or edited in small, named places (§10).
- **The model is a pure function of (place, day, hour).** There is no state, no `Math.random`, no wall clock and nothing saved.
- `Weather` stays the façade every module already reads (`state`, `wind`, `hold`, `release`, `load`, `save`, `set`, `tick`, `apply`, `drawOverlay`, `exposure`...). With the switch on, it asks the model about `G.mapId` instead of rolling dice.

## 2. Geography

**Continent position.** The realms' centres come from the game's own painting (`js/travel.js` `TRAVEL_REALMS`): x runs west to east and y north to south, both 0..1.

| region | x, y | kind |
|---|---|---|
| `coast` (Tempest Archipelago, the Rust Coast) | 0.06, 0.50 | sea |
| `reach` (Resonant Reach, lowland) | 0.225, 0.45 | orchard lowland, the Flume |
| `downs` (the Reach's high ground: Watch Downs, Wethercombe, the Hanger, the stones, the drove road) | 0.27, 0.40 | upland [PROPOSED split] |
| `woods` (the Spectral Woods) | 0.455, 0.46 | lilac mist, sheltered |
| `organum` (the low plain round the Organum) | 0.615, 0.45 | open plain, grey |
| `peaks` (Fortis; no maps yet) | 0.735, 0.48 | wet mountain |
| `rift` (Null-Watch, Redoubt Zero, the Maw) | 0.93, 0.45 | the edge |
| `heights` (Sol-Luminary, the Vigil, the Chalk Cliffs) | 0.50, 0.85 | high, cold, no cloud deck |
| `dunes`, `caldera` | 0.47, 0.12 / 0.82, 0.12 | for later realms |

**Map to region.** Three layers, first hit wins:
1. `map.wx183 = { region, own }`, set by a map's own module (the Valley's, for instance);
2. a table `REGION_OF` in weather183.js;
3. a prefix table for the extras' lazily built maps.

The fallback is `reach`, with a one-time console warning. A test walks every outdoor map in `G.maps` and asserts it resolves (§12).

| region | maps (from a live dump of the 38 outdoor maps at boot, plus the extras' prefixes) |
|---|---|
| reach | oakhaven, clearing, greenroot, flume_road, flume_landing, flume_lowrings, ln17_orchard, p30_hollow, p31_bellyard, p49_meadow, p59_orchard, p61_yard, p79_greenroad, p79_road_w, p79_road_e, p83_stride, p83_poundstair, p85_sunklanes, p85_crosspool, `p17p_*` (the prologue) |
| downs | p20_downs, p22_combe, p22_hanger, p47_stones, p83_wethers, p83_hollows |
| woods | whispergrove, deepwoods, p85_deepgrove, `p146_*` (Under the Canopy, the Willow Walks, the Plaza, the Cordon) |
| coast | cantabile_harbour, cantabile_cay |
| organum | `p179_*` |
| heights | p96_vigil, p96_cliffs, the Sol-Luminary and Bleach extras (`p92_*`, `p95_*`, `p97_*`, `p149_*`) |
| rift | `p100_*`, `p113*_*`, `p114*_*`, `p147_*` |
| valley (own sky) | `p180_*` |
| where the Kestrel is | p16k_kestrel_deck, p50_deck, the Kestrel's own maps: the region of the story place she is at (`travelChapter()`), else `reach` |

Stage B confirms the extras' prefixes against a dump taken with each extra started (the prefixes above come from grepping ids).

**Within a region,** each map has a small offset (x ± 0.02) taken from its position in the region painting (`TRAVEL_REGIONS[..].maps[id].rect`) where one exists. A front's edge therefore crosses Oakhaven a little before the clearing, and the two never disagree by more than the front's own slope (§12, the neighbour test).

**Compass.** Maps draw x east and y south (js/game.js 1815; heading = `cam.dir + π/2`, 0 = north).
- `dir` is the bearing the wind blows **from**: 0 north, 90 east, 270 west (the Organum's reader already assumes 270 = west).
- The world vector it blows **toward**, in map coordinates: `vx = sin(dir+180°)`, `vy = −cos(dir+180°)`.
- A map drawn turned against true north would carry `map.wx183.north` (degrees). None is known; Stage B checks the road maps' finger-posts (bearings82b).

## 3. Seasons and temperature

- **Day of year:** `CALENDAR11.dateOf(G.day).doy` (G.day 0 = 6 Harvestmonth = doy 276).
- **Season:** `Tmean(doy) = 10.5 + R.t0 + R.amp · cos(2π(doy − 200)/360)` °C. The warmest point is mid-Dustmonth ("high summer. Dry."); the coldest is early Stillmonth.
  - Reach: about 12° in Harvestmonth and 3° in an ordinary Frostmonth ("Mild in the Reach until 419").
  - Coast: smaller swing (amp 6).
  - Heights: t0 = −19, so snow lies on the peaks all year.
- **Day and night:** `+ R.dAmp · (1 − 0.6·cloud) · (1.2·daylight − 0.55)`, where `daylight` is the engine's `skyDay` for G.tod. The sun the weather uses is therefore the sun the renderer draws.
- **419's anomaly:** from 1 Ashfall 419 (G.day 25) the mean falls by up to 7° by 17 Frostmonth (V5 §0, "the cold is coming in through the gaps"). This gives the first snow at Null-Watch on 16 Fm and on the Greenroot road from the night of the 17th, which the book-day table also pins. Before Ashfall, **no Reach, downs or Woods map can reach snow**: the coldest Harvestmonth hour in the paper run is 5°.
- **Precipitation kind:** snow below 0.5°, sleet 0.5° to 2.5°, rain above.

## 4. Fronts: the world clock of weather

- **Systems.** A new pressure system is born off the west coast about every 26 game hours (k = ⌊t/26⌋, t = G.day·24 + hour).
  - Each system's properties are hashed from `(WORLD_SEED, k)`: birth jitter, speed (0.45 to 0.75 of the continent a day), width, strength, track latitude, and whether it is a **low** (fronts) or a **high** (fair, calm).
  - Lows are likelier in the cold half of the year: `p(low) = 0.6 + 0.25·winterness`.
  - `WORLD_SEED` is a constant, so every playthrough has the same weather calendar (open question 2).
- **Steering.** Systems move east on the prevailing westerly. A point's local coordinate `s = (x − centre)/width` (positive means the system has not reached it yet) gives the passage of a low:
  1. high cloud thickening (s from 2.2 to 0.6);
  2. the warm front's steady rain (s ≈ 0.35);
  3. the warm sector;
  4. the cold front's short, heavy band with the strongest wind (s ≈ −0.2);
  5. showers, clearing and cooling behind (s from −0.4 to −1.3).
- **Wind direction through a low:** from the SSE ahead (150°), backing to SSW in the rain (210°), WSW at the cold front (250°), then veering to WNW behind it (300°).
- **Wind speed** sums vectors: the prevailing westerly (0.2) plus each system's own wind. A high damps both wind and cloud, and lets nights go calm and clear, which gives dawn mist and frost.
- **Only systems born in the last five slots can be over the continent,** so each `at()` sums at most six. The paper run costs about 3 µs per call in node.
- **The order is built in.** One front in the paper run starts raining on the Coast at hour 174, the Reach at 182, the Woods at 194 and the Organum at 202. **It reaches the Organum after it crosses the Woods**, so the pipes sound loudest just behind a front, in the veering west wind.
- **Showers** behind a cold front come and go on a 2-hour grid, hashed by (hour bucket, map x). They are deterministic and differ between places.

## 5. Local climates (multipliers on the front field)

| region | wind | cloud | fog | precip | note, source |
|---|---|---|---|---|---|
| coast | × 1.3, floor 0.30 (the Drift never stops, SB l.221) | | sea-fog 0.45 at night and morning under cloud without rain [PROPOSED] | × 1.5, plus showers under cloud | fronts arrive first and hardest (B2) |
| reach | × 0.9 | | **dawn river-mist** up to 0.6 in calm (wind < 0.3) and fair skies, 04:00-10:00; 0.3 at night (B1 l.1887, l.2089) | × 1.0 | mild; no snow before Ashfall 419 |
| downs | × 1.2 | + 0.05 | hill mist when cloud > 0.75 (the cloud is on the hill) | × 1.1 | colder by 2° |
| woods | × 0.55 under the willows | | **lilac floor 0.46 always** (V1 l.311); frozen to rime below −2° (V5 l.121) | × 1.0 | the mist's colour stays lilac (tint) |
| organum | × 1.15 (open low land, B3 P2 l.507) | floor 0.66 ± 0.1 ("the grey", B3 P2 l.501) [PROPOSED size] | | × 0.95 | |
| peaks | × 1.1 | + 0.15 | magnetic mist is lore, not weather | × 1.3 | sleet early in winter (V5 l.34) |
| rift | **from 90° (the edge), 0.55 ± 0.15, pitchless** (B3 P1 l.737, V2 l.405) | floor 0.65 ("lead-grey, low, always about to rain", V2 l.406) | | × 1.1 | `pitchless: true` in `at()` |
| heights | × 1.2 | **capped at 0.35** (no cloud deck, cliffs96 l.10) | | × 0.8 | t0 −19: snow lies (B2 P2 l.523) |
| valley | **own sky** (§7c) | | | | |

## 6. The quantities

`at(mapId, day?, hour?)` → a frozen object:

```
{ wind, dir, temp, cloud, rain, snow, fog, sun, state,        // the brief's shape; the Organum reads {wind, dir, rain, cloud, sun}
  kind, wet, lying, gust, pitchless, indoors, label, src }     // extras, all optional for readers
```

- `wind` 0..1. `dir` degrees **from**, 0 = N, 270 = W. `temp` °C (never shown in degrees).
- `cloud` 0..1. `rain`, `snow` 0..1, the rate of what is falling; sleet is half each. `kind`: 'rain', 'sleet', 'snow' or null.
- `fog` 0..1, fog and haze.
- `sun` 0..1, direct sunlight at the ground: `daylight · (1 − 0.9·cloud^1.5) · (1 − 0.7·fog)`, from the engine's skyDay.
- `state`, the old six names, derived:
  - storm if rain + snow > 0.55 and wind > 0.55;
  - else snow if snow > 0.15; else rain if rain > 0.12;
  - else mist if fog > 0.42; else overcast if cloud > 0.6; else clear.
  - The state is evaluated on a half-hour grid of game time, so it cannot flicker frame to frame at a threshold. The continuous values (for the look) are interpolated between grid points.
- `wet` 0..1, ground wetness (puddles). It integrates the last 12 game hours of rain, sampled hourly, and decays with sun and wind.
- `lying` 0..1, snow cover. It integrates the last 72 hours of snow every 3 hours, minus melt above 1°.
  - Both are deterministic sums over the past. They are cached per (map, game hour), so they cost about 30 model calls once an hour.
- `gust` is a deterministic flutter for sway, from a hash of (game seconds bucket, x), never `Math.random`.
- `label` is the HUD words (§11). `src` is 'model', 'book', 'held' or 'own'.

**Indoors:** `at(indoorMap)` returns its region's outdoor sky with `indoors: true`, so sounds on the roof and the light at windows agree with the street outside.

## 7. Overrides, in order of strength

### 7a. Hold (strongest): unchanged meaning
`Weather.hold(s)` pins **here** (`G.mapId`) to the legacy state `s`. While held, `at(G.mapId)` returns the legacy numbers of `STATES[s]`:
- `wind = STATES[s].wind` exactly as today;
- `cloud = STATES[s].cloud`; `dir = 270`;
- rain is 0.7 for `rain`, 1 for `storm`, else 0; snow is 1 for `snow`;
- fog is 0.6 for `mist`;
- sun is derived; `src: 'held'`.

`Engine.setWeather` receives exactly today's `{haze, dark, cloud, tint}`, so every capture and frame-hash suite sees today's frame.

Other places are still modelled while held, so the Organum's pipes still answer at(…) for a map that is not the held one. `UPG.weather = x` set by hand is adopted as a hold, as today. `release()` hands back to the model.

### 7b. Book-given days
The `BOOK` table is data, one row per LORE §3 line:

```
{ id, days:[g0,g1] | event:'greening', hours:[h0,h1], where:['reach','woods'] | maps:[...],
  set:{ wind?, dir?|dirTo?, cloud?, rain?, snow?, fog?, kind? }, src:'B1 l.3628' }
```

- `event` rows follow the story flag instead of the date. Book One's Greening fires on the day `G.flags.greening` is set (nominally G.day 10), and its morning-after haze on the next dawn. Tam's night mist and the Cloister fog follow the scenes' own flags [names confirmed in Stage B].
- A row overrides only the fields it names; the model fills the rest. It blends in and out over one game hour.
- **In the paper run, Hearthday 16 Hm at Oakhaven reads `clear, NW 0.55` at 15:00, as the book has it.**

### 7c. A place's own sky
`WEATHER183.own(mapIdOrPrefix, spec)` registers a map whose weather is not the sky's:
- **The Valley:** `{ state:'clear', label:'the standing rain', wind:0, rain:0, fog:0.1 }`.
  - The legacy `state` stays `clear`, so the engine and the 3D shader draw no falling rain over the curtain.
  - The HUD says "the standing rain".
  - Nothing sways, and the grass "does not move in the wind".
  - On the Combe above, the sky's wind is cut to a third at the rim ("came over the ridge and down into the Valley and died there", B3 P1 l.71).
  - The Valley's own `hold('clear')` can then go (handoff to the Valley team; it keeps working if it stays).
- **The Bleach** (p97) may register its glare in the same way [Stage B, if its module wants it].

## 8. The API

```
window.WEATHER183 = {
  on(),                                   // GFX.weather183 !== false
  at(mapId, day?, hour?),                 // §6; day/hour default to G.day and G.tod·24; cached per (map, game minute)
  here(),                                 // at(G.mapId), cached per frame
  forecast(region, hours),                // [{ h, state, wind, dir, temp, cloud, rain, snow, fog }] hourly from now
  regionOf(mapId), REGIONS, BOOK, own(mapIdOrPrefix, spec),
  windVec(mapId?),                        // { x, y, k }: the world vector it blows toward, × wind; for sway and smoke
  label(w), TEXTS                         // HUD words; every line in tools/i18n/p183-weather.tsv
};
```

`at()` never throws and never returns null for a string id. An unknown id gives `reach` (with a warning once). A reader's guard stays `typeof WEATHER183 !== 'undefined' && WEATHER183.at`, as the Organum's already is.

**Script order:** `js/weather183.js` loads right after `js/weather.js` and before every reader that wraps it. Its tag goes in index.html among the P183 stubs, **before `js/mast123.js`, which must stay the last script.**

## 9. The rules

- **The switch `GFX.weather183`:**
  - Off: today's behaviour exactly. `Weather` keeps its dice, `WEATHER183.at` still answers (so guarded readers work) but the façade ignores it.
  - Proposal (open question 1): split it in two.
    - `GFX.weather183` is the world model: on in every preset, **Original included**. That is the safest: the old one snows on Oakhaven in Harvestmonth and draws from `Math.random`.
    - `GFX.weather183fx` is the new look (slant, sway direction, puddles, lying snow, hoods): off in Original. Per-frame parts go in presets.js `LOW_OFF` and the tests' cheapOff list.
  - **A test that turns either off does so after `PRESETS.apply`.**
- **Saves:** nothing new is saved.
  - `Weather.save()` keeps returning `{ s, left }` so old readers (extras17's bookmark, sync19's snapshots) keep their shape.
  - With the model on, `Weather.load(d)` clears holds and otherwise ignores `d`: the sky is the clock's. Old saves load into whatever the model says for their day and hour.
  - Co-op (sync19) already sends `day` and `tod`, so guests derive the same sky.
- **The clock:** `advance(hours)` does nothing when the model is on; time itself moves the weather. The real-time trickle (`left -= dt·0.02`) goes, so the same game hour always has the same sky.
- **`Weather.set(s, hours)`** (4 test files) becomes a hold that releases itself after `hours` of game time.
- **Determinism:** with the model on, no weather code draws `Math.random`.
  - Lightning bolt times and the flash's flicker come from a hash of game seconds, and thunder's delay from a hash of the bolt.
  - **This removes the one-draw-per-frame of AUDIT §5, held or not.** Seeded suites that ran frames outdoors may shift.
  - Stage B runs the 70 weather-touching suites on main and on the branch side by side and teaches any that counted on the draw (octave-phase-cycle §4).
  - The fallback, if that is too wide, is to keep exactly one draw per `apply()` while held. Not recommended.
- **Gameplay is not rebalanced in this phase.** Perception (`UPG.weatherFx`), exposure, travel, risk, mask and climb drain keep the six-state table, read from the **derived state of the place you stand in**.
- **Budget** (octave-optimisation-pass): about 1 ms a frame at 1x, measured with `tools/dev/speed.js` (SETTLE=15000, 4× throttle) on oakhaven, harbour, combe and grove, with rain, storm and lying snow forced.
  - Expected: the model is a few µs a frame (cached); `wet` and `lying` take about 0.1 ms once a game hour; the HUD string is cached on change; sway and slant are one vector a frame.
  - The two real costs to measure are WINTER17's ground and roof hooks in the classic view, and the puddle pass. If either is over budget, it goes in `LOW_OFF`.

## 10. Effects: what changes where

| effect | where | how | cost |
|---|---|---|---|
| rain and snow slant with the wind's direction | light21 `weather()` (3D); weather.js `drawOverlay` (2D) | a new uniform: the wind's component across the view (`dot(windVec, camRight)`) sets the slant's sign and size, and its component toward the camera shortens the streaks. 2D: the same two numbers replace `wind*40` and `wind*4`. Snow drifts the same way. | 0 (one uniform) |
| trees, grass, smoke, flags, cloaks sway with strength and direction | flora 225 (tufts lean along `windVec` instead of the camera's right); firesmoke 271-275 (`windX/windY` from `windVec`, its made-up sine removed); folk14 106 (`env.wind` + `env.windDir`, capes stream downwind); windbells; smalllife 614 (the Kestrel weathervanes **into** `dir`: her nose points where the wind comes from); new: the iron-oaks' and willows' crowns and the Kestrel's pennants, festival bunting | `Weather.windDir` (a new getter: radians in map frame) next to `Weather.wind` | 0 |
| puddles and a wet sheen after rain | light21 469 (sheen keyed on `wet`, not on raining now); a puddle term on flat ground in hollows (low `groundAt`), from a world-space noise mask × `wet`; 2D view: static puddle decals stamped on map entry and at whole-hour changes of `wet` | roads86's `p86_rain` becomes redundant when on (left as is) | GPU: one texture fetch; CPU: decals at most hourly |
| snow lying when cold enough | `WINTER17.apply(mapId, { snow: lying, fall: snow, breath: temp < 3, grade })` at map entry and when `lying` changes by > 0.05 | roofs116's Vigil snow stays painted | **measure** (classic-view hooks) |
| fog | `Engine.setWeather.haze` from `fog` (and rain's grey); light21 `hf` from `fog`; the Woods' tint stays lilac; mist bands in `drawOverlay` scale with `fog` | | 0 |
| clouds follow the wind | light21 `P.cl` = (cover, speed, dark, on), plus a new direction pair; sky.js's panorama clouds drift along `dir` | | 0 |
| sounds by strength | spatial-audio `weatherTargets()`: the rain gain follows `rain + 0.5·sleet`; snow is hushed. **The wind layer plays on every outdoor map** (not only WILLOWS), gain from `wind`. The Rift's is noise with no tone (`pitchless`). | | WebAudio gains |
| lightning | a deterministic bolt schedule in storms; thunder delay from the bolt's hash; GFX.noFlash still wins | | 0 |

## 11. People and the HUD

**People** (story order untouched: weather only keeps people in or moves them under cover, and never adds anyone; `test/order158.test.js` runs):

| hook | what happens | source of the hook |
|---|---|---|
| `LIFE155.wanted(m, day, h)` (route walkers on the roads) | a walker is skipped when `hash(j.key, day, ⌊h⌋) > keep`. keep is 1 in fair weather, 0.85 in light rain, 0.6 in heavy rain (rain > 0.5), 0.35 in a storm, 0.75 in falling snow. Those out walk 15% faster [PROPOSED]. | js/life155.js 212 |
| `LIFE60` (Oakhaven's people by the hour) | in rain, an outdoor job's spot moves to the nearest roofed cell beside it (eaves78's roof heights, as the rain shader uses); in a storm they go home | js/life60.js `spot`, `hour`, `stopAt` |
| `PEOPLE148` dressers (standing extras outdoors: dressCombe, dressCay, dressMile...) | the same `keep` hash thins them; the ones kept in move under eaves | precedent: redoubt114's yard folk go indoors on the alarm (`_p114zYard`) |
| `LIVED160` rooms | taverns and halls take the people the street lost: their `placesFor`/`taken` seats fill first [PROPOSED] | js/lived160.js |
| **hoods up** | outdoors, in rain or snow > 0.15, a person's picture swaps to a hooded variant: people148's `kit` already draws hoods (the Umbral folk); one variant per kind, built once on first need | people148 `kit`, `dressOne` |

**The HUD.** `weatherLine()` with the model on reads `here()`:
- "rain · wind from the west", "storm · gale from the south-west", "mist", "clear · still", "snow".
- In the Valley it reads "the standing rain"; at the Rift, "wind off the edge" [PROPOSED words].
- The rest panel's "N minutes of it left" (there is no timer now) becomes a forecast phrase: "Rain, clearing by evening." [PROPOSED].
- Every line goes in `tools/i18n/p183-weather.tsv`.

## 12. Tests (TDD seams, to confirm before any test is written)

One suite, `test/weather183.test.js`, in vertical slices, red before green:
1. **`at()` is a pure function of (map, day, hour):** the same answer twice, and `Math.random` is not called (a counting spy).
2. **Neighbours agree:** oakhaven, clearing and flume_road are within ε on every hour of G.day 0..24.
3. **Fronts move east:** for the first five lows, rain onset at the Coast < Reach < Woods < Organum.
4. **Book days:** every `BOOK` row yields its fields at its place and hours, including the event-keyed Greening.
5. **Lore:** no snow on any reach, downs or woods map from G.day 0 to 24; snow on p17p maps on G.day 73; Heights `lying` > 0.5 always; Rift `dir` = 90 and `pitchless`.
6. **The façade:**
   - switch off gives today's `Weather` sequence bit for bit under a seeded `Math.random`, and today's `Engine.setWeather` arguments;
   - with the switch on, `hold`/`release`/`load`/`set`/`UPG.weather` behave as §7a;
   - `at()` has the Organum's shape.
7. **The HUD:** the Valley says the standing rain; a raining map says rain.
8. **Effects:** the slant uniform's sign flips when the camera turns 180°; smoke's vector is parallel to `windVec`.
9. **People:** in a storm hour `LIFE155.wanted` returns fewer walkers, the same ones every run.
10. **Budget:** `opt` checks that 1,000 frames call the model at most once per (map, game minute).

Then the suites the change reaches (`tools/dev/suites-for.sh`), and the 70 weather-touching suites side by side with main (§9).

## 13. Build plan (Stage B, when approved)

1. **Commander:** add the stub `js/weather183.js` and its tag (before mast123.js); `GFX.weather183` / `weather183fx` in gfx.js, presets.js and the Options menu.
2. **The model and façade, solo** (one module plus data; skill §1b), tests 1-6 first.
3. **Effects** (light21, the sway readers, audio, WINTER17, puddles): one builder on Opus, or solo after the model. They touch many files, so commit each file by name.
4. **People and the HUD**, tests 7-9.
5. Measure; record `story/Game Layer/Phase 183 - Weather (record).md`; Vol VIII entry; French; precache; pictures in Cinematic (a GIF of rain slanting and smoke leaning, a puddled lane, Oakhaven under a front).

## 14. For the owner (plain words)

The game gets real weather. Weather moves across the whole world from the west, the way it does in the books. A storm comes in off the sea at Port Cantabile, crosses the Reach a few hours later, goes over the Woods, and reaches the Organum about a day after it hit the coast. When it gets there, the wind from the Woods blows into the pipes and the city breathes louder. Neighbouring places always agree about the sky. Every day has the same weather however many times you play it. On days the books describe, the game has exactly the book's weather: the north-west wind the day Oakhaven greened, the haze the next dawn, the snow on the Greenroot road on the nineteenth of Frostmonth.

What you will see:
- rain and snow that slant with the wind;
- grass, smoke, cloaks and the Kestrel's pennants all leaning the same way;
- puddles and wet stone after rain, and snow that settles when it is cold enough;
- dawn mist on the Flume, the Woods' lilac mist, the Organum's grey;
- people pulling their hoods up, sheltering under the eaves, and fewer of them about in a storm;
- a HUD that tells the truth: in the Valley it says "the standing rain", not "clear".

Two things change because the books say so. It no longer snows in Oakhaven or the Woods in Harvestmonth ("There had never been snow on the Greenroot road in her life"), and the wind at the Rift blows off the edge, from the east, with no sound in it.

**A week in Harvestmonth 419** (from the paper run of this design; the built game will match it or this table will be corrected; morning / afternoon / night):

| day | Oakhaven | Port Cantabile | the Organum |
|---|---|---|---|
| Stasisday 10th | rain from the south-west, clearing by noon, breezy / clear / clear, cool | rain and a fresh west wind / clear / clear (the Drift never drops) | pale grey, light west wind / grey / rain comes in |
| Dawnday 11th | clear, still / clear / clear | clear, steady breeze all day | grey, **a fresh west wind: the pipes loud** / grey / grey |
| Driftday 12th | clear / clear / clear (the Kestrel leaves at dusk) | clear / clear / cloud building from the south-west | overcast all day, light west wind |
| Memoryday 13th | cloud building / **rain** / rain, the wind rising to a gale | rain / **storm from the south-west** / rain, the wind going round to the west | grey, light wind all day |
| Nullday 14th | clear, a fresh west wind behind the front / clear / clear, cold | clear, breezy all day | overcast / **rain and a strong south-west wind** (the same front, a day after the coast) / overcast, strong west wind |
| Rootday 15th | clear, cool / clear / clear (the night before the Rite) | clear, breezy | overcast / overcast / pale grey |
| **Hearthday 16th** | clear / **north-west wind, strong: the Greening (book)** / the wind gone round to the north-east, then still | clear, breezy | pale grey, light west wind |
| Massday 17th | **haze at sunrise, "pale as a coin under water" (book)** / clear / clear, cold | clear, breezy | pale grey / grey / overcast |

## 15. Open questions

**For the owner:**
1. **The switch.** Should the new weather (the sky itself) be on even in the Original preset, with only the new effects off there (recommended)? Or should Original keep today's random weather?
2. **One weather calendar for everyone** (recommended: the same storm on the same day in every playthrough, nothing saved)? Or a different sky per save, which would save one number?
3. **The Rust Coast's sea-fog:** no book scene has it, only Vane's habit of sailing through fog. Allow it rarely, or never?
4. **How grey is the Organum?** The proposal is overcast about half of the hours, pale grey otherwise, and it can rain.
5. **Book One's undated misty dawns** (the dead oval at Kaelen's hut, Tam's night in the meadow): pin each to its scene, or let the model's dawn mist supply them?

**For the coordinator and the other teams:**

6. The **Organum** (`organum179.js` 1820) holds `overcast` for the whole extra. With the model on it should not, or its pipes never feel the model's wind: `at()` while held returns the legacy 0.32 wind and 270°. Recommend the Organum team drops the hold when `WEATHER183.on()`.
7. The **Valley** should register `WEATHER183.own('p180_', …)` (§7c); its `hold('clear')` can then go.
8. The **prologue's** `hold('overcast')` ("no rain on a snow road") can become the book row for 19 Frostmonth (light snow at dusk). Keep the hold until Stage B shows the row looks right.
9. **air93's squall** keeps its own chance (the books'). Should a squall be likelier when the model's wind on the route is strong? Later, not this phase.
10. **Determinism:** removing the per-frame `Math.random` draw (§9) may shift seeded suites. Stage B triages them side by side with main.
11. `rooms162.js:448` calls a `Weather.current()` that does not exist. Fix it in Stage B by reading `Weather.state` (one line, another phase's file).
