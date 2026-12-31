# Assets and licences

Every audio, font and image asset in the repository, with where it came from, its licence and its status. Written for the Phase 7 credits audit (VOICES team). The in-game "Full credits" panel (Options > Graphics & access) is built from the same audit (`js/voices.js`); the narrative version is `CREDITS.md`.

**Rule of this file:** nothing here claims authorship or a licence the repository cannot show. *Unverified* means the repository records no author, source or licence for it, so the answer must come from the project owner before any public release.

| Status | Meaning |
|---|---|
| verified | A licence text ships in the repository and names the authors |
| own code | Generated at run time by the game's own JavaScript; no external asset involved |
| procedural stand-in | Drawn or synthesised by the game's code as a placeholder for final art or recordings |
| unverified | The repository does not record the source, author or licence |

## Fonts (fonts/, css/fonts.css)

Latin subsets cut with the `@fontsource` packages (stated in the css/fonts.css header). Licence for all four families: SIL Open Font License 1.1, texts in `fonts/OFL-*.txt`.

| File | Family | Size | Copyright holder (from the OFL text) | Licence | Status |
|---|---|---|---|---|---|
| `OFL-Alegreya.txt` | Alegreya | 4 KB | The Alegreya Project Authors (2011) | OFL 1.1 text | verified |
| `OFL-AlegreyaSC.txt` | Alegreya SC | 5 KB | The Alegreya Project Authors (2011) | OFL 1.1 text | verified |
| `OFL-Cinzel.txt` | Cinzel | 4 KB | The Cinzel Project Authors (2020) | OFL 1.1 text | verified |
| `OFL-UnifrakturMaguntia.txt` | UnifrakturMaguntia | 4 KB | j. 'mach' wust (2010), Peter Wiegel (2009) | OFL 1.1 text | verified |
| `UnifrakturMaguntia.woff2` | UnifrakturMaguntia | 26 KB | j. 'mach' wust (2010), Peter Wiegel (2009) | OFL 1.1 | verified |
| `alegreya-latin-400-italic.woff2` | Alegreya | 23 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-latin-400-normal.woff2` | Alegreya | 22 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-latin-500-italic.woff2` | Alegreya | 24 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-latin-500-normal.woff2` | Alegreya | 24 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-latin-700-italic.woff2` | Alegreya | 24 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-latin-700-normal.woff2` | Alegreya | 24 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-sc-latin-500-normal.woff2` | Alegreya SC | 30 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `alegreya-sc-latin-700-normal.woff2` | Alegreya SC | 30 KB | The Alegreya Project Authors (2011) | OFL 1.1 | verified |
| `cinzel-latin-500-normal.woff2` | Cinzel | 15 KB | The Cinzel Project Authors (2020) | OFL 1.1 | verified |
| `cinzel-latin-700-normal.woff2` | Cinzel | 15 KB | The Cinzel Project Authors (2020) | OFL 1.1 | verified |

UnifrakturMaguntia is used for titles and panel headings only (readable Cinzel fallback). Its OFL names a Reserved Font Name; whether the packaged subset counts as a modified version is unverified.

## Music (music/)

Ten MP3 cues streamed by `Audio_.music` (js/audio.js). The README calls the score "an original orchestral score" and js/audio.js comments describe General MIDI orchestra cues. The repository records no composer, no rendering tool and no soundfont.

| File | Used for | Size | Source | Licence | Status |
|---|---|---|---|---|---|
| `coda.mp3` | Part Four, Deep Woods and Mausoleum | 2490 KB | not recorded (README: original score) | unverified | unverified |
| `combat.mp3` | combat loop | 824 KB | not recorded (README: original score) | unverified | unverified |
| `dungeon.mp3` | dungeons and crypts | 2453 KB | not recorded (README: original score) | unverified | unverified |
| `ending.mp3` | ending screens | 2534 KB | not recorded (README: original score) | unverified | unverified |
| `greening.mp3` | the Greening loop | 753 KB | not recorded (README: original score) | unverified | unverified |
| `grove.mp3` | Whisper-Grove | 2773 KB | not recorded (README: original score) | unverified | unverified |
| `tavern.mp3` | taverns | 1709 KB | not recorded (README: original score) | unverified | unverified |
| `title.mp3` | title screen | 2419 KB | not recorded (README: original score) | unverified | unverified |
| `town.mp3` | Oakhaven streets | 1928 KB | not recorded (README: original score) | unverified | unverified |
| `wild.mp3` | wilderness and the Reach | 2766 KB | not recorded (README: original score) | unverified | unverified |
| `opening.mp3` | the opening cinematic (Phase 24) | 1423 KB | composed in `tools/music/pieces/opening.py`, rendered with FluidSynth + FluidR3 GM (see CREDITS.md) | original; soundfont MIT | verified |
| `canopy.mp3` | the Grove under the Weeping Canopy (Phase 146) | 2677 KB | composed in `tools/music/pieces/canopy.py`, rendered by `tools/music/render_cues146.py` (FluidSynth + FluidR3 GM, see CREDITS.md) | original; soundfont MIT | verified |
| `undercanopy.mp3` | at the Canopy's foot (Phase 146) | 2183 KB | composed in `tools/music/pieces/undercanopy.py`, rendered by `tools/music/render_cues146.py` | original; soundfont MIT | verified |

If a General MIDI soundfont was used to render these, its licence also applies to the audio. Check this before any release.

### Extended score (music/extended/)

Phase 8. Twenty-two recorded pieces used only when Options > Score is Extended (js/score.js falls back to its procedural pieces if a file is missing). Each is written as Python in `tools/music/pieces/`, rendered with `python3 tools/music/render_all.py`, checked with `check.py` (duration, loudness, peak, silence, spectrogram) and `chroma.py` (key). The folder is about 28.8 MB. All pieces are normalised to about -17.5 LUFS with peaks under -2.5 dBFS; boss themes loop (the reverb tail is folded onto the start); area pieces end by fading to silence.

| File | Used for | Size | Source | Licence | Status |
|---|---|---|---|---|---|
| `extended/oakhaven.mp3` | Oakhaven (Growth, F lydian, 76 bpm) | 1802 KB | composed in `tools/music/pieces/oakhaven.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/whispergrove.mp3` | Whisper-Grove (Memory, F# minor, 50 bpm) | 1812 KB | composed in `tools/music/pieces/whispergrove.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/deepwoods.mp3` | Deep Woods (F phrygian, 46 bpm) | 1924 KB | composed in `tools/music/pieces/deepwoods.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/quarry.mp3` | Quarry (C phrygian, 60 bpm) | 1719 KB | composed in `tools/music/pieces/quarry.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/rootvault.mp3` | Root-vault and Under-hedge (F pentatonic, 40 bpm) | 1640 KB | composed in `tools/music/pieces/rootvault.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/catacombs.mp3` | Catacombs (E dorian, 44 bpm) | 1560 KB | composed in `tools/music/pieces/catacombs.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/mausoleum.mp3` | Mausoleum and Belfry (G minor, 42 bpm) | 1650 KB | composed in `tools/music/pieces/mausoleum.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_requiem.mp3` | the Requiem (Bb minor, in six) (looped) | 1085 KB | composed in `tools/music/pieces/boss_requiem.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_broodmother.mp3` | the Brood-Mother (A phrygian) (looped) | 1045 KB | composed in `tools/music/pieces/boss_broodmother.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_weaver.mp3` | the Phantom Weaver (F# pentatonic) (looped) | 1069 KB | composed in `tools/music/pieces/boss_weaver.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_aegis.mp3` | the Aegis Sentinel (G minor) (looped) | 1055 KB | composed in `tools/music/pieces/boss_aegis.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_pressman.mp3` | Pressman Mallow (A phrygian) (looped) | 1044 KB | composed in `tools/music/pieces/boss_pressman.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_deacon.mp3` | the Deacon of the Unrung Bell (A minor) (looped) | 1023 KB | composed in `tools/music/pieces/boss_deacon.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_wearer.mp3` | the Wearer (F) (looped) | 954 KB | composed in `tools/music/pieces/boss_wearer.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_golem.mp3` | the Steam Golem (A phrygian) (looped) | 1055 KB | composed in `tools/music/pieces/boss_golem.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/boss_captain.mp3` | Outrider-Captain Brennick (A mixolydian) (looped) | 1049 KB | composed in `tools/music/pieces/boss_captain.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_0.mp3` | main theme, stage 0 (alone); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_1.mp3` | main theme, stage 1 (harmonised); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_2.mp3` | main theme, stage 2 (shadowed); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_3.mp3` | main theme, stage 3 (broken); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_4.mp3` | main theme, stage 4 (re-forming); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |
| `extended/maintheme_5.mp3` | main theme, stage 5 (restored); replaces the title and ending cue in turns | 1108 KB | composed in `tools/music/pieces/maintheme.py`, FluidSynth + FluidR3 GM | MIT soundfont; composition original | verified |

The soundfont is FluidR3 GM (Frank Wen), MIT licence per its Debian packaging (`fluid-soundfont-gm`); the licence text ships with that package, not with the game.

## Generated sounds (js/audio.js)

Run-time WebAudio: `Audio_.sfx.*` (footsteps by surface, hit, swing, bow, shot, hound, bell, golem, hurt, door, pickup, ui, song, fifth, murmur, press, quiet, crack, voice, thunder, rain, bird, rat; since Phase 207 fourteen of them, the physical ones, play recordings from sfx/ instead, and the synth stands in only until those are decoded: see "Recorded sounds" below), the drone and wind beds, the hush-lamp whistle and the `Audio_.hum` Root-note hum.

| Item | Module | Status |
|---|---|---|
| Sound effects, drone, wind, hum | js/audio.js | own code |
| Grunts and greetings | js/voices.js | own code, procedural stand-in |

Licence of the game's own code: **unverified** (the repository contains no LICENSE file).

## Voices (js/voices.js)

Formant-synthesised vocal sounds: a sawtooth buzz through three band-pass formants plus breath noise. No recordings and no text-to-speech voices are bundled. The optional "Grunts + spoken" setting uses the browser's own `speechSynthesis` (through the game's `speakLine` in js/upgrades.js); those voices belong to the player's device and are never shipped.

| Voice set | Profiles | Style | Status |
|---|---|---|---|
| NPCs (every key of `NPCS`, plus the generic Hollow) | 31 people; the _wg and _dw versions share a person | human, gravel (Kaelen, Hob), brass (Herald), breathy (Hollows, Mourner), chord (Aegis), cat | procedural stand-in |
| Enemies (every key of `ENEMIES`) | 26 families | brass (Legion, Office), beast (hound, Brood-Mother, weaverling), swarm (mites), golem, multi (Wearer, Weaver, Requiem, Dirge), breathy (Drowned, Deacon), chord (Aegis) | procedural stand-in |
| Silent | the Quiet, Hush-moths, the Tongueless, the Hushwarden (marked mute), and Lyra when her slate flags say she has no voice | none | by design |

## Recorded voice lines (voices/, js/voice-lines.js, js/voice-acting.js)

Neural text-to-speech, rendered offline by `tools/voices/build.py` from `voices/script.json`; casting in `tools/voices/cast.py`. Since Phase 102 every person's own greetings and topic answers are in it too: `tools/voices/dump-dialogue.js` takes them from the running game, `tools/voices/extract.py` adds them (marked `auto`) and casts whoever `cast.py` does not, into `tools/voices/cast_auto.json`. Since Phase 103 the shared answers too: `tools/voices/shared.py` puts everyone in a voice group (`voices/groups.json`) and adds each group's recordings of the shared topics, rumours, refusals and blessings (kind `shared`); since Phase 104 in each person's own casting, the speech made once per Kokoro voice and time-stretched to each person. 9,078 lines, 404 MB.

| Item | Source | Licence | Status |
|---|---|---|---|
| `voices/<speaker>/*.mp3` (mono, 24 kHz, 40 kbps) | Kokoro-82M (hexgrad) voices through kokoro-onnx, then per-character treatment (age waver, gravel, Hollow breath, Kaelen's 528 Hz glass ring, bell, many-voiced chorus, rooms) | Kokoro-82M and its voices: Apache-2.0 | generated; recorded actors could replace any file with the same name |
| `voices/script.json` | the words: game text (greetings, topic answers, mimicry, companions, the Aegis), plus short barks for speaking enemies marked PROPOSED | game text | for the author's review |
| `tools/voices/cast_auto.json` | which Kokoro voice each of 122 people has, worked out from their profile in `js/voices.js` and their portrait | game source | generated; a hand entry in `cast.py` replaces any of it |
| `js/voice-lines.js` | generated manifest | game source | generated |

Not voiced: the player's own lines, lines that need the player's name, sung passages with no words in the game, the Deacon's hand-cant, stage directions ("She does not stop singing."), the shared answers anyone gives (`TOPICS`), and every silent character, except General Ward, whose iron-cant Ninety-Four says aloud.

## Paintings (img/painted/)

Generated paintings shown in place of the procedural stand-ins when present (js/painted.js; Options → Painted art). The list of files is img/painted/README.md, generated by tools/art/manifest.py.

| Files | Source | Licence | Status |
|---|---|---|---|
| area/hedge, street, hall, hearth, mill | Canva AI image generation (text-to-image), owner's Canva account, Oct 2026; resized to 1280x720 | Per Canva's terms for AI-generated content on the owner's account | generated |
| area/belfry, chapel, crypt, grove, root, woods; death/ (9: bolt, drown, fall, found, greening, heartglass, quiet, unwrite, wearer); ending/ (3: b1_herald, p2_answered, p2_silent); sketch/ (4: gate, greening, hedge, tam) | generated locally with DreamShaper 8 LCM by `tools/art/paint.py` (as the in-game Full credits panel states) | CreativeML OpenRAIL-M (the model's licence) | generated |

## Painted pieces (img/painted20/)

Phase 20b (js/painted20.js, Options → Painted pieces): paintings swapped in under the stand-ins' own sprite and texture names. Sources in tools/art/painted20/src/ (200x200, Canva AI image generation on a flat magenta ground, owner's Canva account, Oct 2026), keyed, cut and scaled to the stand-in's size by tools/art/painted20/key.py.

| Files | Replaces | Source | Licence | Status |
|---|---|---|---|---|
| p_barrel, p_barrel_open, p_barrel_side, p_crate, p_cart, p_cart_broken, p_statue_broken, p_statue_broken2, p_statue_head, p_bones_small | scenery props (js/scenery.js); each keeps its stand-in's dithered contact shadow | Canva AI image generation, keyed by tools/art/painted20/key.py | Per Canva's terms for AI-generated content on the owner's account | generated |
| p_grass1, p_grass2, p_grass3, p_reed1, p_reed2 | grass tufts and reeds (js/flora.js); p_grass3 is toned down at keying to sit with the others. Since 30 Nov 2026 the three tufts are cut at 80 by 68, twice the stand-ins' size, from the same sources (they read as blocks at arm's length at 40 by 34) | the same | the same | generated |
| d_poster1, d_poster2, d_poster3, d_synod1, d_synod2, d_moss1 | three wall notices, two Synod notices, a moss patch (js/decals.js) | the same | the same | generated |
| d_moss2, d_moss3, d_crack1, d_crack2, d_scorch1, d_scorch2 | the other mosses, the cracks and the scorch marks (js/decals.js) | rendered by Blender (bpy) from procedural materials, tools/art/decals/marks.py | game source | done |

## Pixel-3D set (img/pixel3d/)

Phase 25 (js/pixel3d.js, Options → Pixel-3D models): one atlas per extruded model, four sides in five poses for a creature, one view for a prop. The models are the painted sprites themselves, extruded into voxels and rendered by Blender's bpy module at the painting's own density (tools/art/pixel3d/voxelise.py); the game's own work, no outside asset. The bestiary and the rigged people (js/people25.js) ship no atlas: their views are built at run time from their paintings, as in Phase 20.

| Files | Replaces | Source | Licence | Status |
|---|---|---|---|---|
| hollow | the painted sprite's every view and pose while the switch is on | the painting, extruded and rendered | game source | done |
| orla, cutter | the enthroned Orla and the wrecked Cutter, not people shapes | the same | game source | done |
| (no file) proctor, kaelen, lyra, townsman, townswoman, hetty, rooke, sable, hob, nell, flambeau, vane, pim, vosk, harrow, tobiah, aldric, bettany, tam, quist, halder, sexton, herald, mags, mourner, wren, burlsick | rigged at run time from their paintings by js/people25.js, like the bestiary | the paintings, cut and turned in code | game source | done |
| the props (crates, chest, table, bed, loom, press, tomb, grave, hearth, chair, bore, gear, lever, coil, cloaks, cocoon, lifttank, kestrel, bones, loot, lamp, pump, bigbell, cores, basin, sign, hymnboard, grate, web, ladder, shelf, p_barrel, p_crate) | the scenery props | the same | game source | done |

## Bestiary views (img/bestiary20a/)

Phase 20 (js/bestiary20a.js): one atlas per species, every view of every pose, baked by `tools/art/bestiary/bake20a.js` from the recipes in `tools/art/bestiary/recipes20a.js`, which cut each view from the species' own embedded painting (js/assets.js) and turn and re-light it. Deterministic.

| Files | Source | Licence | Status |
|---|---|---|---|
| aegis, briarsprite, broodmother, captain, deacon, dirge, drowned, fretcrawler, golem, horn, hound, hushwarden (12 PNG) | baked by the game's own tool from the embedded paintings | game source (the paintings' own origin is that of js/assets.js: unverified) | own render |

## The Weeping Canopy (img/canopy146/)

Phase 146a/b (js/canopy146.js): the canopy over the Grove and under it, baked into the sky by `tools/dev/canopy146/bake.js` (the game's own renderer, captured) and packed by `tools/dev/canopy146/pack.py`.

| Files | Source | Licence | Status |
|---|---|---|---|
| court-col, court-glow, court-aux, under-col, under-glow, under-aux (6 PNG) | rendered by the game itself | game source | own render |

## Recorded sounds (sfx/)

Phase 207 (js/sound207.js): the recorded sound effects for physical things, played instead of the synth with no switch, in the offline cache's core set (on the device from the install). Built by `tools/sound207/build.py`: each source recording cut into single takes, trimmed, faded, levelled, mono MP3 at 32 kHz and 56 kbps. `tools/sound207/sources.json` names the source of every take. Every pack is CC0, so no credit is owed; they are listed here, and thanked in CREDITS.md, all the same.

The weather's own sound (js/spatial-audio.js) skips a single call for rain or thunder while its rain bed plays. Since Phase 208 that bed is the recorded rain in `sfx/amb/`, and a flash plays this folder's recorded thunder, duller with distance (see "Background sounds" below).

The owner's own files of 21 Dec (from the Sonniss GDC bundle, VADI and HorrorSound.org) are not here: the Sonniss licence bars supplying the sound files themselves without its written permission, and this repository is public; the others' licences are unchecked.

| Pack | Author | Licence | Page | Used for | Takes |
|---|---|---|---|---|---|
| *Medieval sound effects - Weapon impacts* (`medieval-sound-effects-weapon-impacts`) | Ben Jaszczak & Brian Nelson | CC0 | https://opengameart.org/content/medieval-sound-effects-weapon-impacts | hit | 20 |
| *37 hits/punches* (`37-hitspunches`) | Independent.nu | CC0 | https://opengameart.org/content/37-hitspunches | hit, hurt | 18 |
| *50 RPG sound effects* (`50-rpg-sound-effects`) | Kenney | CC0 | https://opengameart.org/content/50-rpg-sound-effects | creak, pickup | 11 |
| *Swish - bamboo stick weapon swhoshes* (`swish-bamboo-stick-weapon-swhoshes`) | qubodup | CC0 | https://opengameart.org/content/swish-bamboo-stick-weapon-swhoshes | swing | 11 |
| *Swishes Sound Pack* (`swishes-sound-pack`) | artisticdude | CC0 | https://opengameart.org/content/swishes-sound-pack | swing | 9 |
| *Door Open, Door Close Set* (`door-open-door-close-set`) | qubodup | CC0 | https://opengameart.org/content/door-open-door-close-set | door | 8 |
| *Fantozzi's Footsteps (Grass/Sand & Stone)* (`fantozzis-footsteps-grasssand-stone`) | Fantozzi | CC0 | https://opengameart.org/content/fantozzis-footsteps-grasssand-stone | step | 8 |
| *8 wet squish, slurp impacts* (`8-wet-squish-slurp-impacts`) | Independent.nu | CC0 | https://opengameart.org/content/8-wet-squish-slurp-impacts | hit | 7 |
| *75 CC0 breaking / falling / hit sfx* (`75-cc0-breaking-falling-hit-sfx`) | rubberduck | CC0 | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx | shatter | 6 |
| *40 CC0 water / splash / slime SFX* (`40-cc0-water-splash-slime-sfx`) | rubberduck | CC0 | https://opengameart.org/content/40-cc0-water-splash-slime-sfx | step | 5 |
| *Different steps on wood, stone, leaves, gravel and mud* (`different-steps-on-wood-stone-leaves-gravel-and-mud`) | TinyWorlds | CC0 | https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud | step | 5 |
| *Punch* (`punch`) | qubodup | CC0 | https://opengameart.org/content/punch | hit | 5 |
| *Ambient Bird Sounds* (`ambient-bird-sounds`) | isaiah658 | CC0 | https://opengameart.org/content/ambient-bird-sounds | bird | 4 |
| *Bird chirping sounds* (`bird-chirping-sounds`) | syncopika | CC0 | https://opengameart.org/content/bird-chirping-sounds | bird | 4 |
| *Medieval sound effects - Weapon Textures* (`medieval-sound-effects-weapon-textures`) | Ben Jaszczak & Brian Nelson | CC0 | https://opengameart.org/content/medieval-sound-effects-weapon-textures | bow | 4 |
| *51 UI sound effects (buttons, switches and clicks)* (`51-ui-sound-effects-buttons-switches-and-clicks`) | Kenney | CC0 | https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks | ui | 3 |
| *Impact* (`impact`) | qubodup | CC0 | https://opengameart.org/content/impact | hit | 3 |
| *Squeaky Rat* (`squeaky-rat`) | qubodup | CC0 | https://opengameart.org/content/squeaky-rat | rat | 3 |
| *Rain (loopable)* (`rain-loopable`) | Ylmir | CC0 | https://opengameart.org/content/rain-loopable | rain | 2 |
| *Rain + Long Thunder* (`rain-long-thunder`) | WuxiaScrub | CC0 | https://opengameart.org/content/rain-long-thunder | thunder | 1 |

Phase 225 (js/steps225.js) plays no new file: everyone else's footsteps are mixed in the browser from the takes above, `sfx/step/*` (stone and grass: *Fantozzi's Footsteps*; wood and some grass: *Different steps on wood, stone, leaves, gravel and mud*; water: *40 CC0 water / splash / slime SFX*) and `sfx/hit/blunt_metal-01` to `-05` (*Medieval sound effects, weapon impacts*), all CC0, retuned and filtered, with low layers made by the module.

## Background sounds (sfx/amb/)

Phase 208 (js/ambience208.js): the sounds that run under a place, recorded, with no switch, in the offline cache's core set. Built by `tools/sound208/build.py`:
- **Beds** (wind, rain, a river, the surf, a fire, crickets, a wood, a cave's drip, the air under stone): the steadiest stretches of each source recording, two takes of 5 to 10 s each (from two recordings where one recording repeats itself), high-passed, levelled, soft at both ends. The dungeon air has its steady designed tones notched out: a drone is a lore sound. The game chains a bed's takes end to end with a 0.6 s crossfade, so no seam is a loop point.
- **Bird calls:** single calls of 0.12 to 0.9 s with one clear pitch (no second peak within 6 dB), no two alike. Each call's pitch is stored, so in the Reach the game can retune it onto the realm's note ("Birdsong here is in tune", Vol II).
- Mono MP3, 32 kHz, 48 kbps: 42 files, about 1.0 MB.

Each file's source is in `tools/sound208/sources.json`, and each bed's level is in the Phase 208 record (measured with `tools/sound208/levels.js`). Every pack below is CC0 on its OpenGameArt page, so no credit is owed; they are thanked in CREDITS.md all the same. The owner's GDC, VADI and HorrorSound files are not used, as with Phase 207.

| Pack | Author | Licence | Page | Used for | Files |
|---|---|---|---|---|---|
| *Forest bird sounds* (`forest-bird-sounds`) | pauliuw | CC0 | https://opengameart.org/content/forest-bird-sounds | bird calls, woods | 18 |
| *Ambient Bird Sounds* (`ambient-bird-sounds`) | isaiah658 | CC0 | https://opengameart.org/content/ambient-bird-sounds | bird calls | 7 |
| *CC0 Nature, Rain & Water Ambiences (11 Long Field Recordings · 52 min)* (`cc0-nature-rain-water-ambiences-11-long-field-recordings-%C2%B7-52-min`) | yorgen | CC0 | https://opengameart.org/content/cc0-nature-rain-water-ambiences-11-long-field-recordings-%C2%B7-52-min | fire, river, sea | 6 |
| *Crickets Ambient Noise - loopable* (`crickets-ambient-noise-loopable`) | Wolfgang_ | CC0 | https://opengameart.org/content/crickets-ambient-noise-loopable | crickets | 2 |
| *Dripping water loop* (`dripping-water-loop`) | Independent.nu | CC0 | https://opengameart.org/content/dripping-water-loop | drip | 2 |
| *Loopable Dungeon Ambience* (`loopable-dungeon-ambience`) | JaggedStone | CC0 | https://opengameart.org/content/loopable-dungeon-ambience | deep | 2 |
| *Rain (loopable)* (`rain-loopable`) | Ylmir | CC0 | https://opengameart.org/content/rain-loopable | rain | 2 |
| *wind1* (`wind1`) | Luke.RUSTLTD | CC0 | https://opengameart.org/content/wind1 | wind | 2 |
| *Bird chirping sounds* (`bird-chirping-sounds`) | syncopika | CC0 | https://opengameart.org/content/bird-chirping-sounds | bird calls | 1 |

## Thunder (sfx/storm/)

Phase 210 (js/thunder210.js) plays thunder by how far off the bolt fell, with no switch. The takes are in the offline cache's core set, built by `tools/sound210/build.py` with Phase 207's cutter (high-passed at 35 Hz, faded, levelled to -18 dBFS RMS; mono MP3, 32 kHz, 56 kbps). There are 7 takes, about 345 KB:
- **near** (within 0.9 km): the close clap and its roll, 13 s;
- **mid** (0.9 to 2.2 km): two rolls without the crack (the second the clap's tail, low-passed at 1.8 kHz);
- **far** (beyond 2.2 km): four low rumbles, low-passed at 700 Hz to take off the rain they were recorded under. None of them is from the siren at the end of that recording.

Each take's source and cut are in `tools/sound210/sources.json`. All three packs are CC0.

| Pack | Author | Licence | Page | Used for | Takes |
|---|---|---|---|---|---|
| *Rain + Long Thunder* (`rain-long-thunder`) | WuxiaScrub | CC0 | https://opengameart.org/content/rain-long-thunder | near, mid | 2 |
| *100 CC0 SFX #2* (`100-cc0-sfx-2`) | rubberduck | CC0 | https://opengameart.org/content/100-cc0-sfx-2 | mid | 1 |
| *Storm & Siren* (`storm-siren`) | TinyWorlds | CC0 | https://opengameart.org/content/storm-siren | far | 4 |

## Foley (sfx/foley/)

Phases 209 and 211 (js/foley209.js, js/forge211.js) play single recorded takes with no switch. They are in the offline cache's core set and built by `tools/sound209/build.py` with Phase 207's cutter: high-passed, faded and levelled; mono MP3, 32 kHz, 56 kbps; 80 takes, about 606 KB. What they are for:
- Port Cantabile's gulls (their calls, not their cries of pain), heard from the gulls on the bollards;
- water against the Mole, the jetties and the Cay's edge;
- what `js/rigging12.js` brings down or sets moving: a chain parting, an iron chandelier falling, scaffolding timber groaning and falling, the grapnel's line drawn taut (a rope creaking under load, since Phase 211), a landing, a foe shoved off the bank, a splash, a chain creaking and timber ticking;
- (Phase 211) the forge at Jabez's anvil and your hearth: the hammer on the anvil, the quench, the bellows, the whetstone, the brewing pot bubbling and poured.

Each take's source is in `tools/sound209/sources.json`, and each group's level is in the Phase 209 and Phase 211 records (measured with `tools/sound209/levels.js` and its rule). Every pack is CC0. Joseph Sardin's recordings for BigSoundBank are his own, released under CC0 on their pages.

| Pack | Author | Licence | Page | Used for | Takes |
|---|---|---|---|---|---|
| *100 CC0 metal and wood SFX* (`100-cc0-metal-and-wood-sfx`) | rubberduck | CC0 | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | chain_snap, timber_fall, timber_groan, timber_tick | 11 |
| *75 CC0 breaking / falling / hit sfx* (`75-cc0-breaking-falling-hit-sfx`) | rubberduck | CC0 | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx | chain_snap, iron_crash, timber_fall | 10 |
| *Solo Seagull Sound Effects* (`solo-seagull-sound-effects`) | Rango Mango | CC0 | https://opengameart.org/content/solo-seagull-sound-effects | gull | 10 |
| *Anvil #1 and #2; Quenching, cooling* (`bsb-forge`) | Joseph Sardin (BigSoundBank) | CC0 | https://bigsoundbank.com/anvil-1-s3589.html, https://bigsoundbank.com/anvil-2-s3590.html, https://bigsoundbank.com/quenching-cooling-1-s1694.html, -2-s1695, -3-s1696 | anvil, quench | 8 |
| *12 wet towel hitting/falling/punching floor sounds* (`12-wet-towel-hittingfallingpunching-floor-sounds`) | qubodup | CC0 | https://opengameart.org/content/12-wet-towel-hittingfallingpunching-floor-sounds | thud | 6 |
| *35 wooden cracks/hits/destructions* (`35-wooden-crackshitsdestructions`) | Independent.nu | CC0 | https://opengameart.org/content/35-wooden-crackshitsdestructions | timber_groan | 6 |
| *40 CC0 water / splash / slime SFX* (`40-cc0-water-splash-slime-sfx`) | rubberduck | CC0 | https://opengameart.org/content/40-cc0-water-splash-slime-sfx | splash | 6 |
| *Rope; Rope #1; Rope #2* (`bsb-rope`) | Joseph Sardin (BigSoundBank) | CC0 | https://bigsoundbank.com/rope-s0554.html, https://bigsoundbank.com/rope-1-s3420.html, https://bigsoundbank.com/rope-2-s3421.html | line | 6 |
| *Chain winch sounds* (`chain-winch-sounds`) | bart | CC0 | https://opengameart.org/content/chain-winch-sounds | chain_creak | 4 |
| *Fantasy Sound Effects (Tinysized SFX)* (`fantasy-sound-effects-tinysized-sfx`) | Vehicle | CC0 | https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx | pour, whet | 4 |
| *Water Waves* (`water-waves`) | transitking | CC0 | https://opengameart.org/content/water-waves | lap | 4 |
| *Swamp Environment Audio* (`swamp-environment-audio`) | LokiF | CC0 | https://opengameart.org/content/swamp-environment-audio | brew | 3 |
| *100 CC0 SFX #2* (`100-cc0-sfx-2`) | rubberduck | CC0 | https://opengameart.org/content/100-cc0-sfx-2 | bellows | 2 |

## The walk (js/walk206.js)

Phase 206: the gait of the people drawn from a skeleton, a table of eight curves of five Fourier terms each, built by `tools/anim/walk206-build.js` from four recorded walks. No recording ships.

| Files | Source | Licence | Status |
|---|---|---|---|
| the `GAIT` table in js/walk206.js | CMU Graphics Lab Motion Capture Database, takes 02_01, 07_01, 16_15, 35_01 ("walk"), mocap.cs.cmu.edu | free to use; the raw data may not be resold; credit "created with funding from NSF EIA-0196217" (in CREDITS.md) | derived data, credited |

Phase 221: moves for the painted figures, as short rows of whole numbers (`js/clips221.js`), sampled by `tools/anim/clips221.js` from two packs of ready-made animations. No model, texture or animation file ships.

| Files | Source | Licence | Status |
|---|---|---|---|
| the `CLIPS221` table in js/clips221.js (26 clips) | *Universal Animation Library* and *Universal Animation Library 2*, Standard editions, by Quaternius, https://quaternius.com | CC0 1.0 (the packs' License.txt) | derived data |

Phase 222: five foes painted new. The paintings (`tools/art/foes221/src/`) were made on the owner's Hugging Face (the Z-Image-Turbo Space) and approved by him on 25 Dec 2026; the seeds are in the Phase 221 record. Cut out by `tools/art/foes221/cut.py`, put in by `bake.js`.

| Files | Source | Licence | Status |
|---|---|---|---|
| `golem`, `bosun`, `p92_lamplighter`, `p95_flambeau`, `p95_sant` (and `_w1`, `_w2`, `_a1`, `_a2` of each) in js/assets.js; `img/bestiary20a/golem.png` | made with a picture-making tool by the owner's ruling of 25 Dec | outputs' licence unverified, as with the faces of Phase 124d | in use |

Phase 223: the Nineteen painted. Two tries made on the owner's SpriteCook account (Nano Banana 3, 25 Dec 2026, 12 credits each), put together by `tools/art/foes221/nineteen-mix.py`; approved by him at 07:09. The flames on the ground are drawn by the code (`js/church223.js`).

| Files | Source | Licence | Status |
|---|---|---|---|
| `p94_nineteen` (and `_w1`, `_w2`, `_a1`, `_a2`), `p95_sant_kneel` in js/assets.js | the Nineteen: SpriteCook; Aurel Sant kneeling: posed from his Phase 222 painting | outputs' licence unverified | in use |

Phase 224: the Aegis without the red cloth in its hand, and `aegis_cloak`, the same painting with that cloth over its left hand. Both are made from the painting the game had by `tools/art/foes221/aegis-cloak.py`; nothing new was brought in.

| Files | Source | Licence | Status |
|---|---|---|---|
| `aegis` (and `_w1`, `_w2`, `_a1`, `_a2`), `aegis_cloak` in js/assets.js; `img/bestiary20a/aegis.png` | repainted by our own tool from the game's own painting, kept in `tools/art/foes221/src/aegis*-before.png` | as that painting's (js/assets.js: unverified) | in use |

Phase 225: the Wearer painted new, as the book has it: made of air, stooped, with no face (Book One l.2101 to 2105, 6072). One picture made on the owner's SpriteCook account (Gemini 3 Pro image, asset 1846738d-ca8f-4939-828c-b4d061f1ffda), reworked by hand with `tools/art/wearer/` (`cut.py`, `paint.py`, `air.py`); approved by him on 25 Dec 2026. Put in by `tools/art/wearer/bake.js`. The thinning to air, the bending edge and the water of the face are drawn by the code (`js/figs222.js`).

| Pictures | How made | Licence | Status |
|---|---|---|---|
| `wearer` (and `_w1`, `_w2`, `_a1`, `_a2`), `wearer_solid` in js/assets.js | SpriteCook, reworked by our own tools; the source is `tools/art/wearer/wearer-raw.png` | outputs' licence unverified | in use |

Phase 228: the slag-ghast painted (World Bible, Volume II, l.501). One picture made on the owner's Hugging Face (the Z-Image-Turbo Space, seed 77120, 28 Dec 2026), its seams turned to coal-red by hand; chosen by him of three on 29 Dec 2026. Kept as `tools/art/foes221/src/slagghast.png`; cut out by `cut.py`, his back put together out of his own front by `slagghast-back.py`, put in by `bake.js still slagghast` and `bake.js poses slagghast`. The crew's six tools in his hand, and the red in the cracks, are drawn by the code (`js/figs228.js`).

| Files | Source | Licence | Status |
|---|---|---|---|
| `slagghast` (and `_w1`, `_w2`, `_a1`, `_a2`), `slagghast_big`, `slagghast_back` in js/assets.js | made with a picture-making tool, chosen by the owner | outputs' licence unverified | in use |

Phase 229: Lyra painted again, by the book ("small and dark and plainly dressed, with a rag wrapped round her right hand", Book One, l.1406). Two pictures were made on the owner's Hugging Face (the Z-Image-Turbo Space, seed 229101, 30 Dec 2026). Kept as `tools/art/foes221/src/lyra.png` and `lyra_coat.png`, each with its outline; taken apart into pieces by `tools/art/foes221/lyra229.py` and put in by `tools/art/foes221/lyra229.sh`, which is the one command to run when a painting is changed. The white shift, the sandals, the gorget, her back, her slate and the stool are made by that script and are in no painting. Both were painted again the same day over the same poses, on this project's own machine (Z-Image-Turbo, 4-bit; shawl seed 229411, coat seed 229421; mended by hand in code, the notes are in the phase's record). Those are what `lyra.png` (approved by the owner) and `lyra_coat.png` hold. The white shift is still made in code from the shawl painting, under the coat painting's head.

| File | Origin | Licence | Status |
|---|---|---|---|
| `lyra`, `lyra_coat` (and `_w1`, `_w2`, `_a1`, `_a2` of each), `lyra_parts`, `lyra_seated` in js/assets.js; `img/p_lyra.jpg`, `img/p_lyra_coat.jpg`, `img/face_7.jpg` | made with a picture-making tool, mended in code | outputs' licence unverified | in use |
| `golem_fine`, `bosun_fine`, `p95_flambeau_fine`, `p92_lamplighter_fine`, `p95_sant_fine`, `p94_nineteen_fine` in js/assets.js | the same six paintings as Phases 222 and 223, cut by the same crop at twice the height (`tools/art/foes221/cut.py --fine`, `bake.js fine`) | as those paintings | in use: colours only, under the old outline (FINE in js/moves221.js) |

## App icons (assets/icons/, desktop/build/)

| Files | Source | Licence | Status |
|---|---|---|---|
| assets/icons/apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png | drawn by `tools/pwa/icons.js` (Phase 18): the game's own sigil, every pixel computed, written with node's zlib | game source | own render |
| desktop/build/icon.png, icon.ico | the desktop app's icon (the same sigil) | game source | own render |

## Review captures (artifacts/)

57 PNG captures of the game made for reviews (character creation, likeness casts, NPC height and standing eye checks). The game does not load them. Status: own capture.

## Images (img/)

None of these has a recorded author, tool or licence in the repository. How they were produced is **unverified**.

| Group | Files | Status |
|---|---|---|
| Screens and paintings | `ending.jpg`, `title.jpg` | unverified |
| Maps | `map.jpg`, `map_continent.jpg`, `map_reach.jpg`, `map_woods.jpg` | unverified |
| Creation faces | `face_1.jpg`, `face_2.jpg`, `face_3.jpg`, `face_4.jpg`, `face_5.jpg`, `face_6.jpg` | unverified |
| Dialogue portraits | `p_aegis.jpg`, `p_aldric.jpg`, `p_bettany.jpg`, `p_flambeau.jpg`, `p_halder.jpg`, `p_harrow.jpg`, `p_herald.jpg`, `p_hetty.jpg`, `p_hob.jpg`, `p_kaelen.jpg`, `p_lyra.jpg`, `p_mags.jpg`, `p_nell.jpg`, `p_orla.jpg`, `p_pim.jpg`, `p_proctor.jpg`, `p_quist.jpg`, `p_rooke.jpg`, `p_sable.jpg`, `p_tam.jpg`, `p_tobiah.jpg`, `p_tongueless.jpg`, `p_townsman.jpg`, `p_townswoman.jpg`, `p_vane.jpg`, `p_vosk.jpg`, `p_wren.jpg` | unverified |
| Faces of their own (Phases 124c, 124d, 124e, 124f, 124g) | `p_own_ada.jpg`, `p_own_agnes.jpg`, `p_own_ambrose.jpg`, `p_own_bethan.jpg`, `p_own_brenna.jpg`, `p_own_dessa.jpg`, `p_own_dunna.jpg`, `p_own_fenn.jpg`, `p_own_garrow.jpg`, `p_own_ilse.jpg`, `p_own_ines.jpg`, `p_own_lissa.jpg`, `p_own_marrable.jpg`, `p_own_marrit.jpg`, `p_own_merrin.jpg`, `p_own_moll.jpg`, `p_own_mossbrook.jpg`, `p_own_nessa.jpg`, `p_own_orrin.jpg`, `p_own_perpetua.jpg`, `p_own_sim.jpg`, `p_own_tallyman.jpg`, `p_own_tomas.jpg`, `p_own_umber.jpg`, `p_own_watch132.jpg`, `p_own_wendle.jpg` | made with a picture-making tool by the owner's ruling of 24 Nov; the next six on the owner's Hugging Face (the Z-Image-Turbo Space), prompts and seeds in `story/Game Layer/Phase 124d - Faces of their own, the next six.md`; the first three per `Phase 124c - Faces of their own, the first three.md`; the next five per `Phase 124e - Faces of their own, the next five.md` and `tools/faces/MANIFEST.tsv`. Licence of the outputs unverified. (Listed in Phase 125b, where `test/voices` found them missing here.) |

Total 65 files, about 1549 KB.

## Video (video/)

The title's flight (Phase 132, `js/titlefly132.js`): rendered from the game itself, the 3D view on the Cinematic preset with the camera steered through six of its own places (`tools/title/flyover.js` renders the frames from `tools/title/shots.json`; `tools/title/compose.py` crossfades and encodes them). No outside footage, music or art. 43 seconds, 960 by 450, 30 frames a second, silent.

| File | Size | Format | Status |
|---|---|---|---|
| `flyover.webm` | 5.2 MB | VP9 | own capture |
| `flyover.mp4` | 3.9 MB | H.264 (for browsers without VP9) | own capture |

## Embedded art (js/assets.js)

One 2.4 MB JavaScript file of base64 PNGs: `tex` (19 wall and floor textures), `spr` (193 sprites for creatures, people and props), `fp` (11 first-person weapons) and `meta` (110 entries for directional views and similar). Author, tool and licence **not recorded: unverified**. Side and back views, flinches, death poses and similar variants are derived from these sprites at run time.

## Procedural stand-ins by module

All drawn or generated by the game's own code at run time; they ship no files. Each is a placeholder for painted art.

| Module | What it makes |
|---|---|
| js/directions.js, enemy-fx.js, creature-life.js, telegraphs.js | enemy side and back views, flinches, startles, strides, casting tells |
| js/fp-hands.js, fp-feel.js | first-person hands, head bob, landing dip, hit shake |
| js/sky.js, weather.js, post.js, lighting.js, water.js | sky, stars, panoramas, weather, fog, bloom, light, reflections |
| js/ceilings.js, decals.js, scenery.js, flora.js, windbells.js, firesmoke.js, gates.js, doors.js, smalllife.js | ceilings (hand-built tiles since Phase 20), wall decals, props, grass, banners, fire and smoke, gates, doors, crows, rats, the cat. Since Phase 20b the barrel, crate, both carts, broken statue, bones, two grass tufts, one reed, one notice, one Synod notice and one moss patch are paintings (img/painted20/); the open and side barrels, the second statue, the stone head, the third tuft, the second reed, the other mosses, cracks, scorch and the other posters are still drawn |
| js/painted20.js | hand-built ground tiles (four grasses, two mosses), house fronts and stone courses, re-coloured oaks and willows: painted at load from the embedded tiles' and sprites' own tones; no files |
| js/companions.js, townsfolk.js | companion and townsfolk motion on existing sprites |
| js/frames.js, icons.js, portraits.js, logmap.js, screens.js | carved frames and brass corners, item icons and paper doll, mood portraits, logbook sketches and automap stamps, loading, death and ending pictures |
| js/reading.js, rumours.js, couriers.js, dreams.js, tobin.js, epilogue.js | held books, Gazette pages, letters, dream and memory-echo pictures |
| js/voices.js | vocal grunts and greetings (audio) |

## Screenshots (screenshots/)

884 files (JPG, PNG, GIF) captured from the game itself, for the README and the phase records (counted 8 Dec 2026). The game does not load them. Status: own capture.

## Maintaining this file

When an asset is added, add a row with its source, author and licence. If any of these is unknown, write *unverified* rather than guessing. `test/voices.test.js` fails if a font, a music file or an image in the folders above is missing from this file.
