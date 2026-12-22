# Phase 209: the harbour's gulls and water, and the rigging's falls (record)

**Date:** 22 Dec 2026. **Branch:** `p209-harbour`.

**The ask.** The owner, 22 Dec (07:49): "the pitch sounds fine. only some will call. ... also you may proceed." The next step named after Phase 208 was the gulls, rigging and rope at Port Cantabile, and a forge's anvil and bellows. His word is recorded in `Rulings of 22 Dec 2026.md`.

**What changed.**
- **Port Cantabile's gulls** are recordings: their calls, not their cries of pain. Each call comes from one of the harbour's gulls on its bollard if one is within 16 cells, else from the air 6 to 16 cells off.
- **Water against the stone.** It laps against the Mole, the jetties and the Cay's edge, from the nearest open water within eight cells of you, every few seconds while you are outdoors.
- **What `js/rigging12.js` brings down or sets moving** plays recordings by what it is, from where it happens:
  - a chain parting, and an iron chandelier crashing down;
  - scaffolding timber groaning, then falling;
  - the grapnel's line drawn taut;
  - your landing from the haul, and a barrel you shove;
  - a foe going into the water;
  - a chandelier's chain creaking, and old timber ticking.
- **Only some calls are in tune.** In the Reach, a fixed half of the bird calls and of Phase 207's hedge chirps are retuned; the rest sing as recorded. "only some will call" (the owner, 22 Dec).

There are 59 takes from 8 CC0 packs, about 420 KB, with no switch, in the offline cache from the install. As before, a group's synth sound stands in until its takes are decoded.

## What the books say

- **"Gulls, rope, bell-buoys"** are among the Rust Coast's sounds (`Vol II - Gazetteer and Bestiary.md` l.292). The gulls are real gulls, so they become recordings. The reef's drone and the chimes are the harbour's lore sound and stay synthesized (Phase 138).
- **The harbour counts.** When Oona Salt rings the Mole-bell, "The gulls, the boats, the chimes: the whole harbour holds still, and counts" (Phase 17's own text, `js/cantabile17.js`). The harbour's own sounds already stop while it counts (`T.count`), and no recorded gull or lap of water starts until the count is done.
- **The rigging** is the game's own (Phase 12): chandeliers on chains, scaffolding, the Office grapnel. Its sounds are physical, so they become recordings.
- **No forge or anvil exists on any map.** The search of every map's sprites found no forge, anvil or smithy, so the forge's sounds wait for a forge. [Found]
- **No rope recording.** No CC0 pack on hand records a rope drawn taut, so the grapnel's line is a sprung metal twang. [PROPOSED]

## The levels

`tools/sound209/levels.js` compares each group's loudest 100 ms with the synth sound it replaces, rendered offline:

| Group | Synth (bus) | Recorded at gain 1 (median) | Gain set |
|---|---|---|---|
| Chain parting | −33.9 dB | −18.4 dB | 0.169 |
| Iron crashing | −19.7 dB | −17.9 dB | 0.814 |
| Timber groaning | −33.9 dB | −19.5 dB | 0.19 |
| Timber falling | −19.8 dB | −18.0 dB | 0.812 |
| The line | −31.7 dB | −20.9 dB | 0.287 |
| A landing, a shove | −27.8 dB | −18.3 dB | 0.336 |
| A splash | −33.1 dB | −21.6 dB | 0.267 |
| A chain creaking | −40.1 dB | −24.2 dB | 0.161 |
| Timber ticking | −40.1 dB | −26.3 dB | 0.205 |
| Gulls | −53.1 dB | −16.7 dB | 0.061 [PROPOSED] |
| Water lapping | none | −20.4 dB | 0.047 [PROPOSED] |

Two exceptions are marked [PROPOSED]:
- **The gulls.** The synth gull peaked at −53 dB on the effects bus, barely there, so the recorded gulls sit where the Reach's bird calls sit, about −41 dB on the bus, 12 dB over the old synth.
- **The water.** The lap had no synth, so it sits 6 dB under a gull.

## How it works

- `js/foley209.js`:
  - `FOLEY209.play(group, { at, dest, gain })` plays one take, never the same one twice running, slightly varied in pitch.
  - Placed sounds use `SPATIAL.mix`, so distance, walls and pan apply. A sound goes to its caller's bus (the harbour's) or the effects bus, so the mute and the muffles apply.
  - It answers false while a group is not decoded, and fetches it, so the caller's synth plays as before. Groups decode at 24 kHz, a group at a time.
  - It has its own random stream: no `Math.random`.
- `js/cantabile17.js` (v10): the gull and the lap.
- `js/rigging12.js` (v5): each sound names what it is (chain or timber, iron or timber) and where it happens.
- `js/ambience208.js` (v2): `inTune` picks the fixed half that is retuned.
- `tools/sound209/build.py` cuts the takes with Phase 207's cutter. `tools/sound209/sources.json` names each take's source. ASSETS.md ("Foley") and CREDITS.md list the packs.

## Cost

- **Download:** about 420 KB once, with the install.
- **Memory:** a group decodes only when first asked for, at 24 kHz. All eleven groups together (44 s of sound) come to about 4.0 MB; a visit to the harbour decodes only the gulls and the water, about 1.7 MB.
- **CPU:** one buffer source a sound.

## Tests

`test/foley209.test.js` has 16 checks in Node and 7 in a page.

In Node:
- the files, sizes, the core cache and the sources;
- that the gulls are calls, not cries;
- ASSETS and CREDITS;
- the script order, and no `Math.random`;
- the harbour and the rigging wired to their groups, each with its caption;
- half the calls and chirps in tune, and each call always the same.

In a page:
- an undecoded group answers no;
- the harbour's gulls and water play by its own clock;
- every group plays, from a place;
- muted, nothing plays;
- every take decodes;
- no draws from the game's numbers;
- no page errors.

SUITES_LINE

## Skills used

- `octave-phase-cycle`: the phase loop, and the books read for the harbour.
- `tdd`: the seams `FOLEY209.play`, `ready`, the callers and `AMBIENCE208.inTune`.
- `code-review`: two reviewers.

## The owner's to judge

- The gulls' level, set where the Reach's birds sit (the old synth gull was all but silent).
- The grapnel's line as a sprung metal twang, until a rope recording turns up.
- Half the calls in tune: more or fewer.

## Next

Phase 210, proper thunder and lightning (the owner, 22 Dec 07:54).
