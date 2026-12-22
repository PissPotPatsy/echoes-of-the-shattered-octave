# Phase 208: the background sounds (record)

**Date:** 21 Dec 2026. **Branch:** `p208-ambience`.

**The ask.** The owner, 21 Dec (20:19): "proceed with the background sounds." This follows his rulings of the same day: no sound sits behind an Options switch, every sound is saved on the device, and the picks are Claude's ("Worst case they become a temporary placeholder sounds can change later").

**What changed.** The sounds that run under a place are now recordings, and they follow the place, the hour and the weather:
- the wind and the rain;
- a river from the nearest running water;
- each hearth, campfire and brazier near you;
- birds by the hour, and crickets at night;
- the drip and the still air under stone;
- the Rust Coast's surf;
- the thunder after a flash.

As with Phase 207, there is no switch. There are 42 files from 9 CC0 packs, about 1.0 MB, all in the offline cache from the install. The lore's sounds are not touched: the bells, the Songs, the drone, the hush-lamps' whistle and the reef.

![What you hear by place and hour](../../screenshots/p208-ambience.jpg)

## What the books say (the lore brief)

Every source is quoted with file and line. [PROPOSED] marks what the books do not settle.

- **The Reach.** "**Sound:** everything rings. Axes on timber produce bell-tones. The Chlorophyll Flume makes a continuous low vowel... Birdsong here is in tune, which visitors find unbearable within a week." (`Vol II - Gazetteer and Bestiary.md` l.18.)
  - So in the Reach every bird call is retuned onto the realm's note, 174 Hz. That covers the new calls and Phase 207's hedge chirps.
  - The scale is a pentatonic on 174 Hz (ratios 1, 9/8, 5/4, 3/2 and 5/3, in five octaves). [PROPOSED]
- **Oakhaven's square has birds by day.** After the iron-oaks ring, "in the silence after it, every bird in the square stopped too." (`Book One/Chapters/04 The Boar & Dulcimer.md` l.243.)
  - So the towns have birds, a little fewer than the open country.
  - Any bell stills them for 12 s. [PROPOSED] The book's bells are the iron-oaks; the game's bell sound also rings when bell-bronze is struck in a fight, and that stills them too.
- **Oakhaven's night belongs to the hush-lamps.** The lamps begin "their thin reed-whistle as it caught, until the whole town was full of a soft high breathing, like a field of crickets that had learned to keep time" (`Book One/Chapters/01 The Tending Note.md` l.181). The charcoal clearing hears the lamps "like crickets in a jar" (`02 Charcoal and Glass.md` l.20).
  - So the towns get no crickets of their own: their night is the lamps' whistle, which stays the synth it is. [PROPOSED: the other realms' towns the same]
  - The open country has crickets on a Harvestmonth night. [PROPOSED: the crickets; the books do not name them outside the simile]
- **Birds go still before the hounds.** This is night-hummer lore in the game's own books ("birds go still before them", `Vol VIII - The Game Layer.md` l.1924), and that line marks the birds [PROPOSED] itself, so this is [PROPOSED] too.
  - Here, a Cacophony hound within 8 cells, or one hunting (chase or investigate) within 20, silences the birds.
  - The clearing's hounds lie among the stumps ("They came down into the clearing some nights", Book One ch. 2 l.56). Lying still and further off, they do not hush the birds, or the clearing would never have birdsong. [PROPOSED: the distances]
- **The Spectral Woods.** "**Sound:** the loops. Human voices... Under it, water dripping into reflecting pools. **No birds.**" (`Vol II` l.349, the palette of the whole realm.)
  - So Whisper-Grove's streets, courts, houses and Walks have no birdsong, and the drip instead.
  - Its pools are still ("a plaza under a foot of lit water", `Series Bible (canon).md` l.605), so they have no river sound.
- **The Spectral Woods' forest keeps its birds.** The manuscript, which beats the bibles, sends "every bird in the Spectral Woods going up out of the willows at once" (`Book One/Chapters/21 Ten Heartbeats.md` l.12).
  - So the Deep Woods have a wood with its birds by day.
  - Those birds are not retuned: only the Reach sings in tune.
  - The bible's "No birds" is read as the city's. [PROPOSED: that reading; the owner may rule otherwise] The chapter's birds rise over the Malting, whose yard the weather counts as the Reach's, so the yard has the Reach's birds.
- **The Rift's wind** "carries nothing and makes no sound of its own" (`Vol VI` l.109, Null-Watch's palette). No wind bed plays on a Rift map. Every Rift map in the game is indoors now.
- **The Dawning Heights.** "Sound dies fast at four thousand meters" (`Vol II` l.77). So no birds and no crickets on the Heights' open maps (the Vigil, the Chalk Cliffs).
- **Which realm a map is in** comes from the weather's own map of regions (`WEATHER183.regionOf`), as `SOULS91.noteOf` names few maps outside the Reach. The Organum's city and road are treated like a realm of their own: birds by day, not retuned. [PROPOSED]
- **The Rust Coast.** "Gulls, rope, bell-buoys", and the reefs that sing (`Vol II` l.292). The surf becomes a recording. The reef's drone, the chimes and the gulls are `js/cantabile17.js`'s own and unchanged. The gulls are a recording to come.
- **Harvestmonth 419** is autumn. An autumn forest recording (yorgen's *Autumn Forest Morasko*) was the first choice for the wood, but the review heard a steady low band like distant traffic in it, so the wood is pauliuw's forest birds (see the review).

## What plays, and where

| Bed | Where | Level at the master (RMS) |
|---|---|---|
| Wind | outdoors, at the weather's wind (Phase 183) | the synth's level (K below) |
| Rain | outdoors, under a roof (low-pass 650 Hz), under stone (300 Hz) | the synth's level (K below) |
| Surf | Port Cantabile and the Cay, at the harbour's own level | the synth's level (K below) |
| River | the nearest running water (`t_water` on an open map, 6 or more cells in a 6-cell square) within 20 cells, from where it runs | −42 dB beside it |
| Fire | the two nearest lit hearths, campfires or braziers within 10 cells, each from where it is | −45 dB beside it (a brazier 3 dB less) |
| Crickets | outdoors, 19:30 to 05:30 (full from 20:30 to 04:30), not in towns, Whisper-Grove, the Coast, the Heights or the Rift; less in rain | −52 dB |
| A wood | the Spectral Woods' forest: its birds by day, a third as loud at night | −50 dB |
| Drip | under stone; Whisper-Grove's streets | −54 dB |
| Still air | under stone (dungeons, vaults, crypts) | −52 dB |
| Bird calls | outdoors, from a spot 5 to 14 cells off, placed and panned. Per second: 1.4 at dawn (05:00 to 07:30), 0.6 in the morning, 0.3 at midday, 0.45 in the evening, none from 20:00 [PROPOSED]. A fifth as many in heavy rain, none in a storm, half in a strong wind, six-tenths in a town | the loudest 100 ms about −46 dB (−48 to −42) |

A footstep on stone peaks at −44 dB, so the beds sit under your own feet.

**The levels of the driven beds.** The weather (`js/spatial-audio.js`) and the harbour (`js/cantabile17.js`) keep their own levels and filters. They hand them to `AMBIENCE208.drive(name, level, cut)`, which answers true once the recording is decoded; the owner then quiets its synth. K is the factor that makes a recording sit where the synth sat through the same filter. `tools/sound208/levels.js` rendered it offline, 6 s each, and two runs agreed:

| Bed | Filter | Synth at gain 1 | Recording at gain 1 | K |
|---|---|---|---|---|
| Rain | 5,200 Hz (outdoors) | −9.4 dB | −22.7 dB | 4.61 |
| Rain | 650 Hz (a roof) | −18.3 dB | −24.9 dB | 2.12 |
| Rain | 300 Hz (under stone) | −24.9 dB | −25.6 dB | 1.09 |
| Wind | none | −18.0 dB | −24.3 dB | 2.05 |
| Surf | 2,400 Hz (out) | −11.0 dB | −24.3 dB | 4.63 |
| Surf | 700 Hz (in) | −12.9 dB | −24.7 dB | 3.89 |

Between the measured filters, K is read on a log scale.

**Thunder.** A flash now plays the recorded clap and its roll (Phase 207's take). It gets duller with distance (a low-pass from 2,600 Hz falling 520 Hz for each unit of the bolt's distance, which runs from 0.3 to 4; halved indoors) and quieter (from a gain of about 1.6 near to 0.7 at the furthest), and is panned as the synth was. The synth rumble stands in until the take is decoded. The level was worked out, not measured: the synth's near rumble (white noise under a 520 Hz low-pass) sits about 4.6 dB over the recorded key's measured level. The owner's ear may move it.

## How it works

- `js/ambience208.js`:
  - **The plan.** Four times a second, it plans what this place and hour ask for. It reads each map's water and fires once, on the first visit.
  - **The beds.** It decodes only the beds a place needs and lets go of any no place has wanted for two minutes, so a phone keeps little decoded. Each bed's takes are chained end to end with a 0.6 s equal-power crossfade, so MP3 padding is never heard at a seam.
  - **The routing.**
    - Placed beds go through `SPATIAL.mix`: the same distance, walls and pan as the game's other placed sounds.
    - Every voice goes to `Audio_.sfxBus`, so the mute, the Hush's muffled rooms, the night's duck and the master all apply.
  - **Randomness.** Its own random stream; no `Math.random` and nothing drawn from the game's numbers (a test counts none).
- `js/sound207.js` (v4) takes a tuner, so the Reach's hedge chirps are retuned too.
- `js/spatial-audio.js` (v33) and `js/cantabile17.js` (v9) hand their rain, wind and surf to the recordings, and the synth carries them until those are decoded.
- `tools/sound208/build.py` cuts the files:
  - the steadiest stretch of each source (the least change in level from half second to half second), so no bed carries a sudden event round and round;
  - calls with a clear pitch, with their pitch stored.
- `tools/sound208/sources.json` names each file's source. ASSETS.md and CREDITS.md list the packs.

## Cost, phone first

- **Download:** about 1.0 MB once, with the install (42 files).
- **Memory:** the beds and calls are decoded at 24 kHz, not the device's 48 kHz: half the memory, and the recordings hold little above 12 kHz. A place needs a few beds at a time.
  - Each bed (two takes of 5 to 10 s, in float) decodes to about 1.7 MB; the 24 calls to about 0.9 MB.
  - A wooded valley by a river at dusk (wind, crickets, river, calls) holds about 5 MB.
  - Beds unwanted for two minutes are let go.
- **CPU:**
  - a tick plans in microseconds: the test measures it with a hearth, the rain and the wind running, and requires it under 300 µs, four times a second;
  - a bed is one or two buffer sources at a time, with one gain, one low-pass and one pan;
  - a bird call is one buffer source.

## Tests

`test/ambience208.test.js` has 34 checks in Node and 15 in a page.

In Node:
- the files, sizes, the core cache and the sources;
- ASSETS and CREDITS;
- the script order, and that the module uses no `Math.random`;
- every rule of place and hour:
  - the dawn chorus in tune, birds by the hour, crickets at night and not by day;
  - Oakhaven's night with no crickets;
  - Whisper-Grove's drip and no birds, with no river at its still pools;
  - the Deep Woods' birds, not retuned;
  - birds stilled by a near or hunting hound, but not by a far one lying still;
  - birds stilled by a bell, and singing again after;
  - under stone, the still air and the drip;
  - the Heights with no crickets and no Reach birds, the Rift's silent wind, and no river underground;
  - the inn's hearth;
  - no birds in a storm;
  - a river from running water;
- the retuning onto the scale, and K by the cut.

In a page:
- nothing is fetched before the sound starts;
- the inn's hearth crackles, from where it is;
- a bed's takes chain with a 0.6 s overlap;
- bird calls at dawn on the Downs, retuned;
- crickets and no birds at night;
- the rain carried by the recording while the weather keeps its level, and the synth rain silent;
- the catacombs' air and drip;
- Whisper-Grove's drip and no birds;
- the harbour's surf;
- the recorded thunder;
- muted, nothing is asked for;
- the tick's cost;
- stale beds let go;
- no draws from the game's numbers;
- no page errors.

`test/sound207.test.js` was taught that `sfx/amb/` is this phase's folder.

Run with the change, on this branch, all green:
- this phase's own suite: ambience208 (49 checks; green again after the review's fixes);
- the sound suites: spatial-audio, sounds138, sound207, ambient199, voices;
- the places and weather whose sound changed: cantabile17, weather, weather183, deep16, house13, longnight17, night13 (the ones the review's fixes touch were run again after them, green: spatial-audio, sounds138, sound207, ambient199, cantabile17, weather183, deep16, house13, order158);
- the story order (every phase): order158;
- the rest the change can reach: access, kit12, ripples, hunters13, flourish11, creature-life, dread, nerves13, life64, mutton101, phase2, skin124, partner19.

## Findings for the owner

- **The drone and a soul's note in Whisper-Grove are the Reach's.** `SOULS91.noteOf` gives 741 Hz only to `whispergrove`, `deepwoods`, `mausoleum`, `catacombs` and two prefixes. Whisper-Grove's other maps get the Reach's 174:
  - the Walks, the Willows, Under the Canopy and the Cordon (`p146_*`);
  - the Bellyard, the gallery and the houses (`p31_*`);
  - the Moot-house (`lib_moot`).

  This phase treats them as Whisper-Grove's own (no birds, the drip). The drone's note is a lore sound and a soul's note a game rule, so neither is changed here. Changing `REALM_NOTES` would set both right.

## The review (two reviewers, 21 Dec)

One reviewer read the code, the other the files, the licences and the lore. What they found, and what was done:
- **The realm of a map.** `SOULS91.noteOf` names few maps outside the Reach, so the Heights' open maps were taken for the Reach: birds in tune by day and crickets by night. The realm now comes from the weather's map of regions, with the Heights' and the Rift's maps named as a fallback.
- **The Rift's wind** now gives way even when the weather drives it.
- **Still water.** Water indoors and underground no longer counts as a river.
- **The dungeon air held designed tones** (about 109, 219, 276, 525 and 588 Hz). A drone is a lore sound, so every steady narrow tone is now notched out of it.
- **Takes that shared material.** The fireplace recording repeats itself, so its two takes shared a stretch; the fire is now yorgen's. The two rain takes now come from two recordings.
- **The wood.** yorgen's autumn forest carried a steady low band like distant traffic; the wood is now pauliuw's forest birds.
- **The bird calls.** A call is kept only if no second peak comes within 6 dB of its pitch, and only if it is not a near-twin of another. Its pitch is measured from the encoded file.
- **Levels.** The fire's and the drip's takes were pulled down unevenly by the peak cap; both now meet one level, and the gains were measured again.
- **The lore's marks.** The hounds' line in Vol VIII is itself [PROPOSED], and the book's bells are the iron-oaks, so both rules are marked [PROPOSED]. Vol II's "No birds" is the whole realm's palette, and that is now said.
- **Memory.** The record's figures were half the truth at 48 kHz. The beds are now decoded at 24 kHz, which halves them, and the figures above are the new ones.
- **Smaller things:**
  - a failed fetch now holds back only its own bed;
  - a thunder that fails to play leaves no nodes behind;
  - a broken take can never put a curve on nothing.

## Skills used

- `octave-phase-cycle`: the phase loop and the lore brief before building.
- `tdd`: the seams `place`, `plan`, `birdRate`, `cricketLevel`, `tuneRate` and `K` were tested in Node first, then the page.
- `diagnosing-bugs`: the clearing's silent dawn. Its hounds lie within 16 cells of the spawn, which gave the rule of a near or hunting hound.
- `octave-optimisation-pass` (its measure-first rule): the tick's cost and what stays decoded.
- `code-review`: two reviewers.

## The owner's to judge

- The scale of the Reach's birds (a pentatonic on 174 Hz), and whether every call should be retuned or only some.
- Reading the bible's "No birds" as Whisper-Grove's city alone, with birds in its forest (Book One ch. 21).
- The hours and rates of the birds; the crickets on a Harvestmonth night; none of either in the towns.
- How near a hound must be, or how it must be hunting, to still the birds.
- Any bed he wants changed: each one's files are listed in `js/ambience208-clips.js`, and the build can swap one in minutes.

## Next

- The gulls, rigging and rope at Port Cantabile as recordings.
- A forge's anvil and bellows.
- A tavern's murmur, which waits on a CC0 recording with no words, or the Sonniss licence.
