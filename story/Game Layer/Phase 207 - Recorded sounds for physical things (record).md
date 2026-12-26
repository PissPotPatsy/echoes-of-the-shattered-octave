# Phase 207: recorded sounds for physical things (record)

**Date:** 21 Dec 2026. **Branch:** `p207-sound`.

**The ask.** The owner, 21 Dec (12:03): "no sounds should sit behind options. all sounds will be saved to the phone or whatever medium that is being used to play the game. i could not listen to any of them so I will leave them up to you for now. Worst case they become a temporary placeholder sounds can change later." Then (13:57): "I will let you decide on those decisions. proceed with the sound phase". After hearing the first set on the listening page (17:41): "The sounds sound great". The review then changed the swings, the thunder, the water steps and a few others (below).

**What changed.** Fourteen of the game's sound keys now play recordings instead of the synthesizer. Every preset gets them, and there is no switch. The recordings are 137 takes from 20 CC0 packs, 496 KB in all, and they are in the offline cache from the install.

| Key | What plays | Groups (takes) |
|---|---|---|
| `step` | a footstep, by the ground underfoot | stone (6), grass (4), wood (3), water (5) |
| `swing` | the weapon through the air | light (12); heavy (8) for two-handed, blunt or slow weapons |
| `hit` | a blow landing | blade on metal (10), blunt on metal (11), blade on flesh (9), blunt on flesh (14) |
| `hurt` | you are struck | body (9) |
| `bow` | the crossbow's release | crossbow (4) |
| `door`, `creak` | doors; a floorboard | open (8); wood (3) |
| `pickup`, `ui` | taking something; a menu click | pack (8); click (3) |
| `shatter` | breaking glass | glass (6) |
| `rat`, `bird` | the hedge's small life | squeak (3); chirp (8) |
| `thunder`, `rain` | the storm's single calls | clap (1); gust (2) |

**What stays synthesized.** The lore sounds stay synthesized, as the sound audit of 5 Dec (Phase 138) ruled. They are the bells, the Songs, the Cacophony, the Quiets, the Murmur, glass struck, the Glass-Shot, the Steam Golem's voice and every foe's cry. The weather's rain loop and the score are not changed.

## How it works

- `js/audio.js` (v37). Each of the fourteen keys first asks a recorder, set with `Audio_.setRecorder`. When the recorder plays a take, the synthesized sound is not made. Until a key's takes are decoded, the synth plays as before. The wrap is made inside `audio.js` before any other module wraps these keys, so the following apply to a recording exactly as to the synth:
  - positional sound (the route `out()` reads at the moment of the call);
  - captions;
  - the weather's own rain;
  - the mute.
- `js/sound207.js`, the recorder.
  - It starts decoding the takes when the game's sound starts (the first click or key), four at a time.
  - It picks the take group from the call's own arguments:
    - a footstep from the surface;
    - a swing is heavy for a two-handed, blunt or slow weapon (speed 0.6 s or more);
    - a hit is blunt for a blunt weapon or a bare fist. It lands on metal when the call says `{ metal: true }` (the smith's anvil, a chain, a crowbar) or the foe is plate, iron or brass, by sprite: a Legionnaire, a golem, the Aegis, a Chord-Warden, a Hushwarden or a Listening-Horn. A bolt counts as a blade, because it pierces;
    - a blow with no target named lands on flesh.
  - It never plays the same take twice running, and varies each one slightly: pitch by up to 6 per cent by key (none for a menu click), level by up to 8 per cent.
  - Those choices come from its own generator, never from `Math.random` or the game's numbers. The fight stays deterministic: a test counts no draws.
- `js/sound207-clips.js` is generated: the list of takes by key and group.
- The callers now name what a blow is:
  - `js/game.js` (v67) passes the weapon to `swing` and the foe and weapon to `hit`;
  - `js/partner19.js` (v5) and `js/sync19.js` (v19) do the same for a companion's and a co-op partner's blows;
  - `js/strike200.js` (v4) gives a metal foe's swing a heavy sound.
- The blows that named nothing now do (`js/upgrades.js` v38, `js/air93.js` v7, `js/gear114d.js` v3, `js/arms12.js` v7, `js/game.js`):
  - metal, blunt: the smith's repair, the chain cut in the air-shaft, the crowbar;
  - blunt, on whatever it struck: the shield bash;
  - blunt, on you: a constable's cudgel.

  Only the prologue's falling limb still names nothing; it plays a dull blow.
- `tools/pwa/precache.js` adds `sfx/*.mp3` to the core set. It is installed with the game and works offline, as the owner ruled. `sw.js` is regenerated (627 core files).

## How the takes were made

`tools/sound207/build.py` cuts each source recording into single takes:
- it finds the sounds by their loudness envelope;
- trims silence, fades the ends;
- levels each to the same loudness;
- high-passes it (90 Hz; the rain 60, the thunder 35), so its level is set on what a phone's speaker can play and not on rumble;
- fades it out over its last 80 ms (the rain over 0.3 s, the thunder over 3.5 s);
- encodes it as mono MP3 at 32 kHz and 56 kbps.

`tools/sound207/sources.json` names the source of every take. ASSETS.md lists the 20 packs with author, licence, page and takes, and CREDITS.md thanks them (CC0 owes no credit; they are thanked all the same).

Picked by ear-proxy, not by ear, because Claude cannot listen. The owner listened on the listening page and approved them (17:41).
- Each source was read for its length, loudness envelope and brightness against its group.
- Kenney's interface clicks were dropped for being 7 to 22 ms long (a tick, not a click); the 51-UI pack's clicks replaced them.

## The level of each sound

Each group's gain (`SOUND207.GAIN`) makes a recording sit as loud as the synthesized sound it replaces, which the Phase 138 audit levelled. `tools/sound207/levels.js` measures both through the game's own master: the loudest 100 ms, four synth calls against six recorded ones.

| Key, group | Synth (dB) | Recording at full gain (dB) | Gain set | Recording in the mix (dB) |
|---|---|---|---|---|
| step, stone | -44.3 | -27.9 | 0.15 | -44.4 |
| step, grass | -49.3 | -28.7 | 0.10 | -48.6 |
| step, wood | -42.8 | -29.8 | 0.22 | -43.0 |
| step, water | -44.7 | -30.9 | 0.20 | -45.0 |
| swing, light | -41.3 | -30.5 | 0.28 | -41.5 |
| swing, heavy | -41.5 | -25.7 | 0.17 | -41.2 |
| hit, blade on metal | -33.4 | -28.2 | 0.55 | -33.4 |
| hit, blunt on metal | -33.5 | -28.1 | 0.54 | -33.5 |
| hit, blade on flesh | -34.0 | -21.2 | 0.24 | -33.6 |
| hit, blunt on flesh | -33.6 | -21.3 | 0.25 | -33.4 |
| hurt, body | -32.5 | -22.7 | 0.34 | -32.1 |
| bow, crossbow | -35.2 | -29.6 | 0.53 | -35.1 |
| door, open | -34.5 | -26.2 | 0.38 | -34.5 |
| creak, wood | -41.6 | -28.3 | 0.21 | -41.8 |
| pickup, pack | -36.2 | -30.9 | 0.54 | -36.4 |
| ui, click | -45.1 | -38.2 | 0.45 | -45.2 |
| shatter, glass | -29.1 | -27.6 | 0.84 | -29.0 |
| rat, squeak | -55.9 | -28.8 | 0.045 | -54.8 |
| bird, chirp | -45.8 | -29.5 | 0.16 | -45.5 |
| thunder, clap | -37.7 | -14.3 | 0.07 | -37.6 |
| rain, gust | -18.5 | -29.2 | 3.4 | -18.6 |

Two runs at full gain agreed within 0.5 dB for every group. With the gains set, every group plays within 0.7 dB of the synth it replaces, except the rat. At the measured gain of 0.05 it played 1.7 dB louder, so its gain was set to 0.045; it sits at about −55 dB either way. The rain's synth reads −42 dB in the mixed run because the weather's own wrapper skips a single rain call while its loop plays (see below). The two full-gain runs measured the rain synth at −18.5 dB, and the recording plays in the mix at −18.6 dB.

## Why only CC0 (the ruling Claude made on the owner's word, `Rulings of 21 Dec 2026.md` item 10)

The owner sent files from the Sonniss GDC 2026 bundle, VADI's *Prime Selection Vol. 2* and HorrorSound.org's free taster.
- **Sonniss.** Its licence lets a game use the sounds freely and without credit. It forbids supplying the files themselves to anyone without written permission, and remade sounds stay licensed material. This repository is public, so every file in it can be downloaded.
- **VADI and HorrorSound.** Their licences have not been checked.

None of these ship. They wait until the repository is private, the game ships only as a packaged build, or permission is given. They are kept outside the repository and listed in the sound list.

## Cost, phone first

- **Download:** 496 KB once, with the install.
- **Memory:** 137 decoded mono buffers. The decoder resamples to the device's rate (48 kHz on most phones), so 4 bytes × 48,000 × 63 s of audio in all ≈ 12 MB (the thunder alone, 8 s, is 1.5 MB). That is less than one 2048-pixel texture (16 MB).
- **CPU:** a recording is one buffer source and one gain node, cheaper than most synthesized sounds (a noise burst plus filters plus oscillators).
- **Decoding:** happens once, in the background, four at a time, after the first click. Until a key is decoded its synth plays.

## Tests

`test/sound207.test.js` (29 checks: 16 in Node, 13 in a page) covers:
- the files: count, size, mono, in the core cache;
- that every source is CC0, and ASSETS and CREDITS name it;
- the callers;
- that every take decodes in a page;
- that all fourteen keys play recordings with no synth while recordings are ready;
- that the lore sounds stay synth;
- no draws from the game's random numbers;
- the mute;
- the fallback before decoding;
- the groups each call picks (in Node too: who rings as metal, and blows that name nothing), and the gains;
- that no take plays twice running;
- no page errors.

`test/sounds138.test.js` was taught one thing. It fires every sound at once, then measures the bell's partials. It waited 3.2 s for the others to die away, but the recorded thunder rolls on, so the thunder's tail was still in the bell's measurement (its third read 0.18 against the needed 0.2). It now waits 8.4 s, for the 8 s thunder. It also waits for the recordings to decode before it measures, so the footsteps' check measures the same thing every run. The bell itself did not change.

The suites the change can reach were run with it.

Run with the change, on this branch: sound207 (29 checks), sounds138, spatial-audio, access, kit12, order158, deep16, dread, flourish11, hunters13, night13, ripples, score, voices, voice-acting, creature-life, motion10, fp-feel, height-combat, strike200, partner19, seize205, telegraphs, gates, house13, nerves13, windbells, companions, air93 and gear114d. All of them are green.

Red, and red on `main` too (run there the same evening):
- `arms12`: the spear's grip-table check strikes and reads the dummy's health at once, but since the new fight a blow lands later, at the strike. It is one of the suites C13 teaches.
- `sync19` and `together19`: the co-op suites. They failed on `main` at other checks: a 3 s wait timed out, and a guest's struggle against a seize. On the branch they failed at a crow's place (0.59 tiles against 0.5) and at a second guest joining. Both are on the roadmap's list of load-timing faults (Stage 1).

## The review (two reviewers, 21 Dec)

One reviewer read the code, the other the files and their licences. What they found, and what was done:
- **The swings were nearly silent on a phone.** The medieval pack's swing recordings are 92 to 99 per cent rumble below 80 Hz, and their level had been set on that rumble. Two CC0 packs of real swooshes replaced them: artisticdude's *Swishes Sound Pack* for a light blade and qubodup's bamboo swooshes for a heavy one. Every take is now high-passed before it is levelled.
- **The thunder and the rain stopped dead.** The thunder is now the clap and its whole roll (8 s, faded over 3.5 s). The rain fades in and out over a quarter of a second.
- **Takes cut off mid-sound.** Every take now fades over its last 80 ms, and the splats run to 0.55 s.
- **Takes that were not their sound:**
  - two 70 to 90 ms knocks among the birds were dropped (a bird call is now at least 0.15 s);
  - one splat was a near copy of another and was dropped;
  - TinyWorlds' dull stone step and its mud step (filed under grass) were dropped;
  - the water steps were whole splashes; they are now rubberduck's short splashes, cut to a step.
- **What rang as metal.** `core` marks the Office's people, most of them in oilcloth. `armored` is a game rule, carried by Pressman Mallow's apron as well. So a sword on a Proctor rang like plate. Metal is now decided by sprite, or said outright by the call.
- **Blows that named nothing played a punch.** Five callers now say what was struck (above).
- **Loading.**
  - A take that failed to load (no network before the offline cache filled) left the synth for the whole session. The recorder now tries again 15 s later.
  - "Never twice running" now remembers the take itself, not its place in a list that grows while takes decode.
- **The weather's bed.** While it plays, its own rain and rumble stand in for the recorded rain and thunder. ASSETS.md and the module now say so.
- **Docs:**
  - memory is counted at the device's rate, not 32 kHz;
  - a reference that said "above" now says "below";
  - the packs' table is rebuilt from the sources.

The owner had heard the first set (17:41: "The sounds sound great"). The listening page was updated with the new set the same evening.

## Skills used

- `octave-phase-cycle`: the phase loop.
- `tdd`: the recorder's seams (group, play, the mute, the fallback) were tested first.
- `diagnosing-bugs`:
  - the rain that measured silent (the weather's own wrapper skips single rain calls while its loop plays);
  - the bell in sounds138.
- `code-review`: two reviewers on the diff and on the files.
- `artisan-motion-design`: carried from Phase 206 for the motion rules.

## The owner's to judge

- Any take he wants changed: each group's files are listed in `js/sound207-clips.js`, and the build can swap one in minutes.
- The thunder is one take, a clap and its 8 s roll. A storm farther off would want another.

## Next

Phase 208 could be the ambient beds: wind, fire, rain on a roof, birdsong by hour, as recordings placed by `spatial-audio`, with the same rule of synthesized lore. Any Sonniss sound waits on the licence question above.
