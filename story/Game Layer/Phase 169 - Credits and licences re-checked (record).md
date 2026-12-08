# Phase 169: credits and licences re-checked (record)

Done 8 Dec 2026, while the owner slept. This is ROADMAP R7's "Credits and licences re-checked: CREDITS.md and ASSETS.md". Every shipped media folder was compared with the two files and with the in-game Full credits panel (js/voices.js). The voices suite checks all three against the files on disk, and it was red.

**Skills used:** octave-phase-cycle (solo); diagnosing-bugs (the voices suite as the loop).

## What was missing, now recorded

**ASSETS.md:**
- `img/bestiary20a/` (12): baked by `tools/art/bestiary/bake20a.js` from the embedded paintings.
- `img/canopy146/` (6): rendered by `tools/dev/canopy146/bake.js`.
- The app icons (`assets/icons/`, drawn by `tools/pwa/icons.js`) and the desktop app's icons.
- `artifacts/` (57 review captures).
- The rest of `img/painted/`: six more area cards, nine death screens, three endings and four sketches. These were generated locally with DreamShaper 8 LCM by `tools/art/paint.py`, as the in-game panel already said. ASSETS.md had named only the five Canva cards.
- The screenshots' count: 884, not 86.

**`music/canopy.mp3` and `music/undercanopy.mp3`** (Phase 146) were in none of the three:
- Added to ASSETS.md, CREDITS.md and the Full credits panel: composed in `tools/music/pieces/canopy.py` and `undercanopy.py`, rendered by `tools/music/render_cues146.py` with FluidSynth and FluidR3 GM.
- This had turned the voices suite red since Phase 146.

**CREDITS.md:**
- The image counts, the paintings' sources, the voice lines' folder.
- The git counts: 1,523 commits, 1,058 authored as "Claude"; the rest by the owner's accounts and two bots.

## Speakers without a voice, now given one

The voices suite requires an authored voice profile for every person who can be spoken to.
- **Phase 162's two** (one of the Harbour's people; a customer): now registered on the townsman's profile.
- **Cordon-Captain Reyes (Phase 146d):** a profile of his own, an officer's even voice kept low (f0 112) [PROPOSED].

## Still the owner's to confirm

- The origin and licence of `img/` (title, maps, faces, portraits) and `js/assets.js`.
- The licence of the original ten music cues.
- Both are marked unverified, as before.

**Suites run:** voices (14, green again) and rooms162.
