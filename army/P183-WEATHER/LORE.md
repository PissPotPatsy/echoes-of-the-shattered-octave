# P183 WEATHER: lore brief

What the books and bibles say about the weather, by book, day and place. Quoted with file and line.

Abbreviations:
- **B1** = `story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md` (the chapter files duplicate it);
- **B2** = `story/Books/Book Two - The Great Discord/` (P1a = Part One Ch1-3, P1b = Part One Ch4-7, P2 = Part Two Ch8-14);
- **B3** = `story/Books/Book Three/` (P1, P2, P3);
- **B4** = `story/Books/Book Four/` (P1, P2);
- **SB** = Series Bible (canon); **V1-V7b** = the World Bible volumes.

The manuscript beats the bibles.

## 0. The calendar (Vol VII)

- "The year is 360 days: twelve months of thirty, and forty-five weeks of eight, exactly." (V7 l.10)
- Seasons (V7 l.26-39):
  - Stillmonth: deep winter. Thawmonth: late winter, "Ice off the Flume".
  - Seedmonth: early spring. Lambmonth: spring. Reedmonth: late spring, "The wind-reeds come up".
  - Longsun: midsummer, "Ends on the Longest Day". Dustmonth: high summer, "**Dry.**" Firstfruit: late summer.
  - Sheafmonth: early autumn. **Harvestmonth: autumn.** Ashfall: late autumn.
  - **Frostmonth: early winter, "Ends on the Longest Night. Mild in the Reach until 419."**
- The Longest Day is 30 Longsun; the Longest Night is 30 Frostmonth (V7 l.55-56). 1 Stillmonth is "the morning after" (l.44).
- **The game's clock.** `G.day` 0 is Nullday the sixth of Harvestmonth 419 (js/calendar11.js 6, 63). So:
  - G.day = dom − 6 in Harvestmonth;
  - G.day = 24 + dom in Ashfall;
  - G.day = 54 + dom in Frostmonth (19 Frostmonth = 73, as prologue17 has it).
- **419 is a wrong year:**
  - "In 419 the seasons ran wrong and the eels went down late, inside Harvestmonth." (V7b l.33-34)
  - "Winter has reached every realm, including some that have never had one. The Anchors are tiring all at once ... the cold is coming in through the gaps." (V5 §0, l.13)
- "Ringing-Wood Day — *the first hard frost*" (V7b l.36). "Since 18 Frostmonth 419 wood no longer rings in the Reach." (V7b l.37)

## 1. The prevailing wind: from the west, with one exception

- **The Organum's pipes:** "And when the wind came across the low land from the Woods it went into the mouths of the towers and they sounded. Not loudly. A low, vast, continuous breath, every pipe at once" (B3 P2 l.507); "the pipes breathed in the wind overhead, a low vast chord with no top and no bottom" (B3 P2 l.559); "Wind off the low land sounds them continuously" (V6 l.196).
  - **The Woods lie west of the Organum.** On the game's continent painting the Woods are at x 0.455 and the Organum at 0.615 (`js/travel.js` 15-23).
  - So the wind that sounds the Organum comes from the west. It has crossed the Woods first.
- **The Coast:** "riding the last of the high westerly down out of the cold" (B4 P1 l.626, 20 Frostmonth); storms come "from the south-west, off the open sea" (B2 P1b l.1273); "wind south-west and rising" (B2 P1b l.835); afterwards "the wind in the north-west" (B2 P2 l.447).
- **The Heights:** roofs116 (ruled) puts the Vigil's "weather (west) pitch" under snow (js/roofs116.js 49-55).
- **Book One's Greening** (below): north-west, then round to the north-east by evening.
- **The exception, the Rift:** "It had been a cold wind out of the east all day ... Toward dusk the singing stopped. The wind did not stop. It came on harder, cold and steady and dry, out of the east" (B3 P1 l.737). The wind "came over the obsidian off the edge of the world with no sound in it" (B3 P1 l.857). "wind off the Rift, which has no pitch at all and is the only soundless wind in the world" (V2 l.405). "Null-wind. No pitch." (V2 l.441). "the voiceless wind, which carries nothing and makes no sound of its own" (V6 l.109).
  - So at the Rift the wind blows **from the east, off the edge**, and is pitchless.
- **The Rust Coast never stills:** "The Drift makes winds that never stop and tides that sing." (SB l.221); "the Drift, the endless Velocity wind of the Rust Coast that never stopped" (B3 P2 l.1689); "Carillon rigging harps in the wind" (V2 l.292).

## 2. Climate by place (evidence, not dated)

| place | lines | what it gives the model |
|---|---|---|
| **The Reach** (Oakhaven, the clearing, the Flume) | "a wind that smelled of wet stone and cut timber" at the quarry mast (B1 l.1321); "the wind coming up off the quarry, smelling of wet stone" (B1 l.2646); dew, "The grass all around it was grey with wet" (B1 l.612); "the clearing lay grey and still, and the stumps at the forest's edge stood in the mist like mourners" (B1 l.1887, dawn); "The meadow lay in a long grey slope of wet grass and mist" (B1 l.2089, night); "the iron-oaks ring in the wind" (V8 l.1022); "Apples in the Rain", the orchard song (B1 l.436); the sky "gone pale" since 412 (B1 l.486; a colour, not a weather) | mild, damp autumn; **dawn mist on low ground in calm**; no snow before Frostmonth 419 |
| **The Spectral Woods**, Whisper-Grove | "Lilac mist at ground level, always." (V1 l.311); "silver weeping willows, phosphorescent pools, lilac mist" (SB l.225); "at dusk the water lit itself ... the mist over it glowed too" (B1 l.4087); "The wind off the willows turned and came over the plaza" (B1 l.4189); "The mist at the edge of the Woods was not like any mist Lyra had known" (B3 P2 l.1501) | a fog floor everywhere in the Woods, lit at dusk; sheltered wind |
| **The Organum** | "The Organum came up out of the grey on the morning of the fourth day" (B3 P2 l.501); "the low grey sprawl of the city" (l.507); a "wet afternoon, with the rain on the clerestory" (B3 P1 l.1680, spring 416) | the low plain, exposed to the west wind; **grey** (cloud floor) [the floor's size is PROPOSED]; it does rain |
| **The Rust Coast** | the Drift (above); squalls, "a black wall of it with the rain walking on the water in front" (B2 P1b l.777); "he had sailed through fog by the sound of surf" (B2 P1b l.1369) | always windy; fronts arrive here first and hardest. **Sea-fog: only Vane's habit (l.1369) supports it; no scene has it.** The model gives coastal fog rarely [PROPOSED] |
| **The Dawning Heights** | "snow on their summits even at the end of Ashfall" (B2 P2 l.523); "Book Two has no cloud in the Heights" (cliffs96 l.10, ruled; V1 l.217's "permanent cloud deck" struck); winter night "frost on the cobbles and the stars out over the gulf" (B4 P2 l.471) | high and cold; snow lies on the peaks all year; cloud capped low |
| **The Continental Rift**, Null-Watch | "Light: lead-grey, low, always about to rain." (V2 l.406); "Smell: lead, cold rain, gun-oil" (V2 l.407); the pitchless east wind (§1) | cloud floor high; easterly, pitchless |
| **Bastion Fortis** (not in the game yet) | "its battlements rain-swept" (V1 l.253); "Sound: rain on stone, wind through the Spine" (V2 l.186); "Sleet on the shutters" (V5 l.34); magnetic mist (V2 l.217) | wet mountain; sleet in winter |
| **The Shifting Dunes** (not in the game) | "a storm is a scream in a key" (V1 l.271, V2 l.239, l.284) | dry; sand-storms (future) |
| **The Valley of Velocity** | "a stretch at the east end where the rain's been standing since the year the Valley broke, a mile of it, like a curtain" (B3 P1 l.23); "Every drop of a squall that had come up the Valley on the morning the law went, twenty-one years" (l.49); "There was always a little wind on the Combe. It came over the ridge and down into the Valley and died there" (l.71); "There was no wind under the arch" (l.343) | **its own sky:** standing rain that does not fall; no wind on the floor; the Combe's wind dies at the rim |

## 3. Days with book-given weather

**The standing rule (the story in order): on these days the game has exactly this weather in these places.** The override table in DESIGN §7 lists them as data.

### 3a. Harvestmonth 419, the game's own time (Book One)
Book One gives weekdays, not dates. The Rite is on Hearthday the sixteenth (V7b l.28; js/festivals12.js `RITE_DAY: 10`). The game's Greening follows the `greening` flag (`rite_ready` and day ≥ 10). So these entries are keyed **by story event, with the nominal day as a fallback**.

| when | where | weather | source |
|---|---|---|---|
| Ch4, before Driftday (undated) | the quarry mast | a breeze smelling of wet stone; the ship "turning slowly on her line" | B1 l.1321 |
| Driftday 12 Hm (G.day 6), afternoon to dusk | the quarry, Oakhaven | wind up off the quarry; dry. The Kestrel leaves "By dusk on Driftday" | B1 l.2405, 2527, 2646 |
| Ch2 and Ch5 dawns (undated) | the clearing | dew, wet grass, **mist among the stumps**, still | B1 l.612, 1887 |
| Ch6 night (undated, the night Tam dies) | the meadow outside the Hedge | wet grass and mist; dark sky | B1 l.2089, 2191 |
| **Hearthday 16 Hm (G.day 10, the day of the Greening)**, afternoon | above Oakhaven | "the wind pushing the *Kestrel* south-east": **wind from the north-west**; no rain ("Hearthday afternoon", l.3354) | B1 l.3628 |
| the same, later | above Oakhaven | "The wind came round off the burning of something in the south and pushed her": a gust from the south (the fire's draught; [PROPOSED] reading: local, not the sky's wind) | B1 l.3726 |
| the same, evening | over the Reach | "set a course north-east, into the wind": **wind from the north-east** | B1 l.3806 |
| Massday 17 Hm (G.day 11), dawn | between the Reach and the Woods | "The sun came up somewhere behind the haze, pale as a coin under water." **haze at dawn** | B1 l.4022 |
| Part Three in Whisper-Grove (after the Greening, ch.14-20) | the plaza, the Moot-house | lilac mist; at dusk the water and the mist glow | B1 l.4087-4193 |
| the night of the Voice at the Door (ch.20) | the Cloister's orchard and porch | fog "coming off the orchard"; "the fog had thickened until the orchard wall was a suggestion"; then "The fog went out of the orchard the way a held breath goes" | B1 l.4878, 5338, 5454 |

**No rain falls in any scene of Book One.** The model may rain on the Reach on days the book does not show, but not in these scenes.

### 3b. Ashfall 419 (Books Two and Three): reached only if the player's clock runs on

| date (G.day) | where | weather | source |
|---|---|---|---|
| Stasisday 4 Ashfall (28), dawn | Port Cantabile | wind ("brought her round into the wind"); no rain at dawn | B2 P1a l.19, 228 |
| 4 Ashfall (28), night | Port Cantabile | **rain** ("Vane came in out of the Lantern Yard with rain on his shoulders"); later in the night "the rain stopped" | B2 P1b l.14, 44, 262 |
| Memoryday 7 Ashfall (31), afternoon | the Cay, Port Cantabile | "The weather was coming over the Cay by four o'clock, a black wall of it with the rain walking on the water in front"; rain on the Mole; "The first blow had gone through on Memoryday night" | B2 P1b l.483, 777, 783, 835 |
| Nullday 8 Ashfall (32), first light | the Long Mole | "**wind south-west and rising.** The first blow ... stood off now over the Cay, gathering for a second" | B2 P1b l.831, 835 |
| 8 Ashfall (32), evening | the Salt Stair | "The rain was coming down so hard that the Salt Stair below her was a waterfall" | B2 P1b l.1181, 1197 |
| the dead hour of 8 Ashfall (32/33) | the Long Mole | **storm from the south-west**: "every seventh wave ... came over the top in a single solid sheet of white" | B2 P1b l.1211, 1273 |
| Rootday 9 Ashfall (33), morning | the Mole | "the rope creaked on the derrick in the morning wind" | B2 P2 l.18, 40 |
| Hearthday 10 Ashfall (34), first light | leaving Port Cantabile | "**with the wind in the north-west**" | B2 P2 l.447 |
| 10-11 Ashfall (34-35) | the Dawning Heights | "snow on their summits even at the end of Ashfall"; gusting wind at Sol-Luminary | B2 P2 l.475, 523, 605 |
| Dawnday 13 Ashfall (37), night | the Combe, the Valley | "always a little wind on the Combe", dying into the Valley; the standing rain | B3 P1 l.13, 47-71 |
| 15-21 Ashfall (39-45) | east-south-east to Null-Watch | "a cold wind out of the east all day", then the pitchless wind | B3 P1 l.667, 737 |
| 24-28 Ashfall (48-52) | the edge of the Spectral Woods | lilac mist, still; "the lilac mist going white with the morning" | B3 P2 l.1447-1451, 1519, 1747 |
| Stasisday 28 Ashfall (52), morning | the Organum | "came up out of the grey"; the pipes breathe in the wind (from the Woods, the west) | B3 P2 l.473, 501, 507, 515, 559 |

### 3c. Frostmonth 419 (Books Three and Four): the prologue lives here

| date (G.day) | where | weather | source |
|---|---|---|---|
| Stasisday 6 Fm (60) | the Shelf, the Rift | ice on the water-butt overnight; then "it began to rain, very lightly, out of the grey over the Rift"; rain from noon into the night; later "the rain that had stopped" | B3 P3 l.837, 907, 1027, 1163, 1433, 1653 |
| Driftday 16 Fm (70) | Null-Watch | "**the first snow of the winter**"; the voiceless wind | B4 P1 l.12, 18, 64 |
| 17-18 Fm (71-72) | Bastion Fortis | "Fortis came up out of the sleet"; **sleet** on roofs and shutters; rain off coats; magnetic mist | B4 P1 l.148-160, 174, 380, 454 |
| Memoryday 17 Fm (71), night | the Greenroot road | "The snow had begun on the first night" | B4 P1 l.1653 |
| Nullday 18 Fm (72) | the Greenroot road | snow ("on the Greenroot road, in the snow, the night every leaf in Oakhaven came down") | B4 P2 l.18 |
| **Rootday 19 Fm (73), the prologue's day** | the Greenroot road | "There was snow on the Greenroot road. There had never been snow on the Greenroot road in her life." Ankle-deep, grey; a branch "came down in the wind" | B4 P1 l.1645-1659 |
| 19 Fm (73), dusk | Oakhaven's North Gate | "in front of the North Gate in the dusk with the snow falling on her"; "The wind went through the bare thorn and did not even whistle" | B4 P1 l.1717, 1725 |
| 19 Fm (73) | Whisper-Grove | "It had snowed in the Woods. She had not known it could."; "The mist had frozen"; sound does not carry | B4 P1 l.1088, 1092-1104; V5 l.120-122 |
| Hearthday 20 Fm (74), dawn | the Rust Coast | "the last of the high westerly"; "a thin grey column [of smoke], leaning in the wind"; "the wind off the sea" | B4 P1 l.620, 626, 684, 850-880 |
| 19-21 Fm (73-75) | Oakhaven, now a wood | snow lying in the ring; "the grey afternoon, with the snow coming down on the bare iron-bark oaks" | B4 P1 l.1839-1877, 2585; V5 l.164-166 |
| Stasisday 22 Fm (76) | below and over the Heights | "the ordinary grey snow of the lowlands", falling, going pale near the Heights; at night "frost on the cobbles and the stars out over the gulf" | B4 P2 l.12, 50-72, 471 |

## 4. What the current game contradicts
1. **Snow in Harvestmonth** at Oakhaven, Whisper-Grove and the Deep Woods (weather.js `CLIMATES`). It contradicts B4 P1 l.1649 and l.1092, and V7 l.39.
2. **A sea-fog in the Reach.** The `mist` line reads "A sea-fog walks up the river and sits down in the streets" (weather.js `STATES.mist.say`). Oakhaven is inland orchard country (SB l.201), so this should be a river mist off the Flume.
3. **The Organum is always overcast** (held), but the books let its sky vary ("the grey", and also rain).
4. **The Valley's HUD says clear** over the standing rain.
5. **The Rift's wind blows west-to-east like everywhere else** (in fact it has no direction at all); the books give it **from the east**.

## 5. Things the books leave open (each marked [PROPOSED] in the design)
- How often it rains in the Reach in Harvestmonth, and how strong the fronts are.
- How grey the Organum is on an ordinary day.
- Whether the Rust Coast gets sea-fog.
- Temperatures in degrees (the books never give a number; the model uses °C internally, and the HUD never shows it).
- The shape of 419's cold anomaly between 1 Ashfall and 17 Frostmonth.
