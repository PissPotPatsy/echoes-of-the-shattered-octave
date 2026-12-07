# Phase 146a and b: the Weeping Canopy over the Grove, and under it (record)

Built 7 Dec 2026.

The owner's orders:
- "put it in the heart of the woods with the homes, buildings, businesses or whatever else is in the Bible around it";
- walk to the trunk too;
- design D;
- the crystals "individualy and slowly twinkled", at night and dusk;
- "the tree and spire as well as the trunk need good detail so it doesn't just look like a white or grey and black mass";
- "this area needs its own score as well as a separate score for when the player is under the spire".

The lore ruling it rests on is `story/World Bibles/Book Rulings of 7 Dec 2026.md`: the Weeping Plaza is a mile on a side, round the Canopy's foot. The design is `Phase 146 - The Canopy's Grove (design).md`.

Module `js/canopy146.js` (CANOPY146); tests in `test/canopy146.test.js`; French in `tools/i18n/p146-canopy.tsv`.

## What is built

**The Canopy in the sky.**
- Design D, the Phase 145 model, is baked offline into full-sky maps from two spots, then packed into three opaque images per spot:
  - the colour, lit by a low raking dusk light with real shadows, so the braided strands stand apart, with bark relief and the lilac seams faint in it;
  - the glow: veins, fronds and crystals;
  - an aux map: the distance to each pixel, and each crystal's own phase.
- The images are `img/canopy146/court-*.png` and `under-*.png`.
- The two spots:
  - **The Court.** The Sunken Court is the Weeping Plaza's south side, 800 m south of the trunk's axis. This spot serves the Court, the Bell Yard and Ashlane, and the Malting's queue-yard.
  - **The foot.** In the gap between two great roots, about 50 m from the trunk.
- Both views draw the Canopy over the sky, in front of the painted far country:
  - the classic view, as an Engine sky hook;
  - the 3D view, in `js/light21.js`'s sky pass, on texture unit 13, the one free unit.
- It takes the hour's light, the air and the haze as the far country does. The veins and fronds glow more as the light goes.
- Switch: `GFX.canopySky`, an art flag, on in every preset.

**The crystals twinkle.**
- Each crystal at a frond's tip is dim. It swells to a bright point for about a second and fades, once or twice in a 12-second round, each at its own moment. The flare blooms in the 3D view.
- It runs from dusk through the night.
- Switch: `GFX.canopyTwinkle`, Options > Graphics "Canopy crystals twinkle", off in Original and Low. Off, the crystals glow steady.

**The roots at the Court.**
- The Court's north edge between the Cloister and the Malting is now roots: (27,0), (28,0), (30,0) and (31,0). They are silver bark veined with lilac, and in the 3D view they rise about two and a half times a wall's height.
- Between them, at (29,0), the root path opens.

**Under the Canopy** [PROPOSED name; map `p146_under`, 40 by 30, danger 0]:
- **The trunk** is a wall of braided bark along the north. In the 3D view it rises nine times a wall's height into the painted trunk above it.
- **Two root-towers** frame the band of marble, and small roots break it.
- **The basin round the roots** is a foot of lit water at the trunk's foot, with deeper hollows between the strands.
- **P1.2's candle shelf** now stands here, at the foot, still facing in. Canopy night, the names and the flames all work as before.
- **A seam of crystal at hand height.** Put your hand on it and you hear the Chorister: "Low, thin, wavering. Not words, exactly. The shapes of words. Names." Halder Wick comes first (Vol V §3; Book Four ch. 4). The first time writes a logbook line; flag `p146_listen`.
- **A pool between the roots** shows a stranger's morning (Series Bible; flag `p146_pool`). Phase 146e turns this into sixty memories, drawn at random.
- **Four Hollows** with loops [PROPOSED], papery lanterns caught against roots, and willows.

**The one tall column of P1.2 is not built any more.** `js/p12conseq.js` reads the foot's map and shelf from CANOPY146.

**The scores.**
- `music/canopy.mp3` (3:16) plays on the Court and the streets round it. Awe before grief:
  - a horn theme that climbs as the eye does up the trunk (F# C# E F#, then A G# F# C#);
  - the crystals as celesta and glockenspiel notes let fall one at a time;
  - the choir reciting the Grove's litany in the middle;
  - an ending on the 741 note.
- `music/undercanopy.mp3` (2:40) plays at the foot:
  - an organ drone from the roots;
  - low voices reciting on one note, the Chorister, with the Phrygian ache;
  - a cello lament;
  - the 741 note at the end.
- Both are composed in `tools/music/pieces/canopy.py` and `undercanopy.py` and rendered by `tools/music/render_cues146.py`: FluidSynth with FluidR3 GM, as the Extended score. Both sit at -17.9 LUFS against the Grove cue's -17.5.
- The Grove's maps keep music 'grove' for their ambience; the cue they ask for is turned into the new one. In the Extended score the Whisper-Grove piece still takes turns with it.

## Pictures

All are in `screenshots/p146/`:
- `146-courtlevel.jpg`: the trunk between the Cloister and the Malting at dusk.
- `146-court.jpg` and `146-courtnight.jpg`: looking up from the Court.
- `146-courtc.jpg`: the classic view.
- `146-yard.jpg`: from the Bell Yard.
- `146-under.jpg` and `146-underlevel.jpg`: at the trunk's foot.
- `146-court-twinkle.mp4`: the twinkle loop.

Retake them with `tools/dev/shots146.js`.

## How to remake the Canopy's maps

1. In `tools/dev/canopy146/`, install Three.js 0.160.0: `npm install three@0.160.0`.
2. Serve the folder and run `node bake.js "v=D&bake=1&cz=800&ey=1.7&bw=3072&face=1536" out/court`. The foot's spot is `cx=-70&cz=353&veins=0`.
3. Pack the result: `python3 pack.py out/court ../../../img/canopy146/court`.

## Invented here [PROPOSED]

- The Court's distance from the trunk (800 m, from the ruled mile).
- The root walls and the root path.
- *Under the Canopy* as a name and a place, and its loops.
- The seam where the Chorister is heard.
- The twinkle.
- Both scores.
