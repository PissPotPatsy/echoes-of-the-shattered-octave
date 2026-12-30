# Credits

Audit for Echoes of the Shattered Octave, Book One (Phase 7, VOICES team). It lists what the repository itself can show. Where the repository records no author, source or licence, this file says **unverified** and does not guess. File-by-file detail is in `ASSETS.md`; the in-game panel (Options > Graphics & access > Full credits) shows the same content from `js/voices.js`.

## Typefaces

All four are bundled in `fonts/` (Latin subsets cut with the `@fontsource` packages, per `css/fonts.css`) and licensed under the SIL Open Font License 1.1. The full licence texts ship beside them.

| Typeface | Authors (from the OFL text) | Used for | Files |
|---|---|---|---|
| Cinzel | The Cinzel Project Authors, 2020 | capital-letter labels and buttons | `cinzel-latin-500-normal.woff2`, `cinzel-latin-700-normal.woff2`, `OFL-Cinzel.txt` |
| Alegreya | The Alegreya Project Authors, 2011 | body text | `alegreya-latin-400-italic.woff2`, `alegreya-latin-400-normal.woff2`, `alegreya-latin-500-italic.woff2`, `alegreya-latin-500-normal.woff2`, `alegreya-latin-700-italic.woff2`, `alegreya-latin-700-normal.woff2`, `OFL-Alegreya.txt` |
| Alegreya SC | The Alegreya Project Authors, 2011 | small capitals | `alegreya-sc-latin-500-normal.woff2`, `alegreya-sc-latin-700-normal.woff2`, `OFL-AlegreyaSC.txt` |
| UnifrakturMaguntia | j. 'mach' wust (2010) and Peter Wiegel (2009) | blackletter, titles and headings only | `UnifrakturMaguntia.woff2`, `OFL-UnifrakturMaguntia.txt` |

## Music

Ten cues in `music/`: `coda.mp3`, `combat.mp3`, `dungeon.mp3`, `ending.mp3`, `greening.mp3`, `grove.mp3`, `tavern.mp3`, `title.mp3`, `town.mp3`, `wild.mp3`. The README describes them as an original orchestral score and `js/audio.js` as General MIDI orchestra cues. Composer, rendering tool, soundfont and licence are **unverified**.

`music/canopy.mp3` and `music/undercanopy.mp3` are the Weeping Canopy's two cues (Phase 146): original pieces written as Python scores in `tools/music/pieces/canopy.py` and `undercanopy.py`, rendered by `tools/music/render_cues146.py` with FluidSynth and the FluidR3 GM soundfont.

`music/opening.mp3` is the opening cinematic's score (Phase 24): an original piece written as a Python score in `tools/music/pieces/opening.py`, cut to the sequence's shots and spoken lines, and rendered by `tools/music/render_opening.py` the same way as the Extended score below (FluidSynth, the FluidR3 GM soundfont, pedalboard, pyloudnorm, ffmpeg; 112 kbps). It quotes the main theme's tune.

The **Extended score** (Options > Graphics & access > Score: Extended) adds 22 composed recordings in `music/extended/`: seven area pieces (Oakhaven, Whisper-Grove, Deep Woods, Quarry, Root-vault, Catacombs, Mausoleum of Chords), nine boss themes and six main-theme stages. Phase 8 (MUSIC team) wrote them as Python scores with the helper library in `tools/music/` (melody, harmony, orchestration and dynamics are the repository's own work), rendered them through **FluidSynth** with the **FluidR3 GM** soundfont (Frank Wen; **MIT** licence as packaged for Debian/Ubuntu as `fluid-soundfont-gm`), and finished them with `pedalboard` (reverb by a synthetic hall impulse response, gentle compression), `pyloudnorm` (about -17.5 LUFS, like the ten cues) and `ffmpeg` (MP3, stereo, 96 or 112 kbps). The compositions are original to this project; no sample, loop or melody was taken from elsewhere. The game's `js/score.js` falls back to its procedural stand-in pieces if a recording is missing.

## Sound effects and voices

The sounds of physical things (footsteps, swings, blows, doors, creaks, cloth, clicks, glass, the crossbow, rats, birds, thunder, rain) are recordings in `sfx/` (Phase 207), all CC0, from OpenGameArt: the medieval weapon sets by Ben Jaszczak and Brian Nelson, footsteps by Fantozzi and TinyWorlds, doors, punches, impacts and bamboo swooshes by qubodup, swishes by artisticdude, glass and water by rubberduck, hits and splats by Independent.nu, Kenney's RPG and interface sounds, and the rest listed with their pages in ASSETS.md, "Recorded sounds". Thank you all. The background sounds (wind, rain, rivers, the surf, fires, crickets, the woods, the drip under stone, and the bird calls) are in `sfx/amb/` (Phase 208), also CC0 from OpenGameArt: field recordings by yorgen (AustralWaves: the river, the surf and the fire), wind by Luke.RUSTLTD, rain by Ylmir, crickets by Wolfgang_, the dungeon air by JaggedStone, the drip by Independent.nu, and a wood's birds and the bird calls by pauliuw, isaiah658 and syncopika, listed in ASSETS.md, "Background sounds". The harbour's gulls and water and the rigging's falls are in `sfx/foley/` (Phase 209), also CC0: the gulls by Rango Mango, the water by transitking and rubberduck, the falls by rubberduck, Independent.nu, bart and qubodup, and (Phase 211) the grapnel's rope and the forge's anvil and quench by Joseph Sardin of BigSoundBank, the bellows by rubberduck, the whetstone and the pour by Vehicle, the bubbling pot by LokiF, listed in ASSETS.md, "Foley". The thunder by distance is in `sfx/storm/` (Phase 210), also CC0: the close clap and a roll by WuxiaScrub, a roll by rubberduck and the far rumbles by TinyWorlds, listed in ASSETS.md, "Thunder". The lore's sounds (the bells, the Songs, the Cacophony, the Quiets) and every other effect are generated live with WebAudio in `js/audio.js`. Vocal grunts and greetings are formant-synthesised in `js/voices.js` (a profile for every NPC and enemy family; the Quiet, the Tongueless and a voiceless Lyra are silent). Recorded voice lines in `voices/` (greetings, barks, boss and companion lines) were generated offline with the **Kokoro-82M** text-to-speech model and its voices by hexgrad (**Apache-2.0**), run through `kokoro-onnx` (MIT) and treated per character with `pedalboard` (GPL-3.0, a build tool only) and ffmpeg by `tools/voices/build.py`. The words are the game's own text; short barks written for this pass are marked PROPOSED in `voices/script.json`. The optional read-aloud setting uses the player's own browser voices; none are bundled. Licence of the game's own code: **unverified** (no LICENSE file in the repository).

## Art

- Five foes painted new (Phase 222: the Steam Golem, Bosun Teller, a Flambeau, the Lamplighter, Aurel Sant): made on the owner's Hugging Face with the Z-Image-Turbo Space, approved by him 25 Dec 2026; the outputs' licence is **unverified** (`ASSETS.md`).
- The Nineteen painted (Phase 223): made on the owner's SpriteCook account (Nano Banana 3) and put together here, approved by him 25 Dec 2026; the outputs' licence is **unverified** (`ASSETS.md`).
- The Aegis Sentinel without its red cloak, and with it over its left hand (Phase 224): repainted from the game's own painting by `tools/art/foes221/aegis-cloak.py`; nothing new was brought in, and the origin is that painting's, **unverified** (`ASSETS.md`).
- The Wearer painted (Phase 225): made on the owner's SpriteCook account (asset 1846738d-ca8f-4939-828c-b4d061f1ffda) and reworked by hand here (`tools/art/wearer/`), approved by him 25 Dec 2026; the outputs' licence is **unverified** (`ASSETS.md`).
- The slag-ghast painted (Phase 228): made on the owner's Hugging Face with the Z-Image-Turbo Space, touched up by hand, chosen by him 29 Dec 2026; the outputs' licence is **unverified** (`ASSETS.md`).
- Lyra Ashgrove painted again (Phase 229): made on the owner's Hugging Face with the Z-Image-Turbo Space, mended in code, and taken apart by `tools/art/foes221/lyra229.py`; the outputs' licence is **unverified** (`ASSETS.md`).
- `img/`: 65 images at the top (title, ending, four maps, six creation faces, dialogue portraits, and the faces of their own of Phases 124c to 124g). How they were made is **unverified**.
- `img/painted/`: area cards, death and ending screens and logbook sketches (27). Five area cards are Canva AI generations on the owner's account (Oct 2026); the rest were generated locally with DreamShaper 8 LCM by `tools/art/paint.py` (CreativeML OpenRAIL-M).
- `img/bestiary20a/` (12) and `img/canopy146/` (6): rendered by the game's own tools from its own art (Phases 20 and 146).
- `assets/icons/` and `desktop/build/` icons: drawn by `tools/pwa/icons.js` from the game's own sigil.
- `voices/`: about 9,100 recorded lines, neural text-to-speech rendered offline (Kokoro-82M through kokoro-onnx; see ASSETS.md, "Recorded voice lines").
- `js/assets.js`: embedded wall and floor textures, sprites and first-person weapon art. Origin **unverified**.
- Procedural stand-ins, drawn by the game's own code with no files: carved frames and brass corners, item icons and paper doll, mood portraits, logbook sketches, area cards, death and ending pictures, directional enemy views, flinches and poses, sky, weather, light, doors, gates, fire and smoke, small creatures. Each awaits painted art. The module list is in `ASSETS.md`.
- `img/painted20/`: Phase 20b's painted pieces (a barrel, an open barrel, a barrel on its side, a crate, two carts, two broken statues and a fallen stone head, bones, three grass tufts, two reeds, three wall notices, two Synod notices, a moss patch) were generated with Canva's AI image generator on the owner's account (October 2026) on a flat magenta ground and keyed, cut and scaled to the stand-ins' sizes by `tools/art/painted20/key.py`; the sources are in `tools/art/painted20/src/`. Per Canva's terms for AI-generated content. The painted ground, house fronts, stone courses and the re-coloured trees of `js/painted20.js` are the game's own code, painted at load from the embedded tiles' and sprites' own tones.
- `img/painted20/d_moss2`, `d_moss3`, `d_crack1`, `d_crack2`, `d_scorch1`, `d_scorch2`: wall marks rendered by **Blender** (the `bpy` Python module, a build tool only) from procedural noise and Voronoi materials in `tools/art/decals/marks.py`, the game's own work.
- `img/pixel3d/`: the pixel-3D set (Phase 25): the game's own painted sprites extruded into voxel models and rendered to five-view pixel sprites by **Blender** (the `bpy` Python module, GPL-2.0+, a build tool only; nothing of Blender ships) in `tools/art/pixel3d/voxelise.py`; the bestiary, the Proctor, the companions and every named person are turned at run time from their paintings instead (`js/bestiary20a.js`, `js/bestiary20b.js`, `js/people25.js`). No outside asset: every pixel comes from the paintings already credited above.
- The walk (Phase 206, `js/walk206.js`): the gait of the people drawn from a skeleton was taken from four walks in the CMU Graphics Lab Motion Capture Database (takes 02_01, 07_01, 16_15 and 35_01). The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Only a table of curves built from the takes ships; the raw data does not.
- Moves for the painted figures (Phase 221, `js/clips221.js`): sampled from the *Universal Animation Library* 1 and 2 by **Quaternius** (CC0 1.0, https://quaternius.com). No credit is asked for; he has our thanks. Only a table of numbers ships; the packs do not.
- `screenshots/`: captures of the game for the README.

## Tools

- Playwright and Chromium run the browser tests in `test/`. They are not bundled and are not needed to play. Playwright is Apache-2.0 upstream; Chromium carries its own licences.
- `@fontsource` packages supplied the font subsets (the typefaces remain OFL; the packaging licence is **unverified** here).
- Python's `http.server` serves the game locally for play and tests (not bundled).
- `tools/music/` (`lib.py`, `pieces/*.py`, `render_all.py`, `check.py`, `chroma.py`) composes and renders the Extended score offline with FluidSynth (LGPL-2.1+) and the FluidR3 GM soundfont (MIT), mido (MIT), numpy, soundfile, pyloudnorm (MIT), pedalboard (GPL-3.0, a build tool only) and ffmpeg. None ships with the game.
- `tools/voices/build.py` renders the voice lines offline with kokoro-onnx (MIT), onnxruntime (MIT), pedalboard (GPL-3.0) and ffmpeg. None ships with the game.
- Node tooling is checked in as `package.json`: one script, `archil:check`, and one dependency, `disk` 1.8.0, for an Archil disk that keeps files beyond a run. Neither is needed to build or play the game, which has no build step.

## Contributors

- Project owner: the GitHub account in the README's Pages link, `pisspotpatsy`. Design, story and direction are the project's own; the repository cannot verify more than that.
- Code, from git history at the re-check of 8 Dec 2026: 1523 commits, 1058 of them authored as "Claude"; the rest by the owner's own accounts and two bots (Codebuff, freebuff-web). Commit trailers name Claude models (Opus 5, 5.5; Sonnet 5.5; Fable 5, 5.1, 5.2) and Codebuff as co-authors. (The first audit, Phase 7, counted 93 and 1.)

## Keeping this current

Add a row here and in `ASSETS.md` for anything new. If a source or licence is not known, write "unverified".
