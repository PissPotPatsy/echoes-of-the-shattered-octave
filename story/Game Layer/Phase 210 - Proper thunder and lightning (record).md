# Phase 210: proper thunder and lightning (record)

**Date:** 22 Dec 2026. **Branch:** `p210-thunder`.

**The ask.** The owner asked on 22 Dec at 07:49: "quick question does the game have proper thunder and lightning yet?" The answer was: partly. There was a flash of the whole screen and recorded thunder after it. There was no bolt to see, and the flash and the thunder disagreed. At 07:54 he wrote: "I want  proper thunder and lightning in the game. add it as its own phase when these are all done." His words are in `Rulings of 22 Dec 2026.md`. What "proper" covers is Claude's reading [PROPOSED]:
- a fork of lightning drawn in the sky in both views;
- one distance per bolt, setting the flash, the thunder's delay and its direction;
- an occasional close strike with a crack;
- a check of whether the thunder sounded twice for one flash.

## What was there before

- **The flash.** `js/weather.js` gives a storm a stroke every 7 to 17 s, from Phase 183's hashed cadence. The stroke whitened the sky in the renderer and laid a pale wash over the whole screen in the classic view, fading in 0.4 s. No bolt was drawn anywhere.
- **The thunder.** `js/spatial-audio.js` watched the flash and sent thunder after a delay from a distance it picked at random, separate from the flash. It played Phase 207's recorded clap, filtered by that distance. The weather's own thunder, timed by Phase 183's `thunderDelay`, was dropped whenever the spatial thunder had just been sent.
- **Was the thunder doubled?** No. With Weather sound on, the spatial thunder swallowed the weather's own, which always came within 3 s. With Weather sound Off, only the original played. [Found]
- **What was wrong.** The thunder's distance had nothing to do with the flash: a faint flash could bring a loud crack, and a bright one a far rumble. Every thunder was the same recording.
- **A fault in No flashes.** With No flashes on, the renderer dropped its flash, but the classic view's 2D wash still covered the whole screen. Fixed here. [Found]

## What changed

- **One bolt, one distance.** Each stroke is one bolt (`js/thunder210.js`). From the stroke's number alone it gets:
  - a distance, 0.3 to 5 km (most far, about one in seven a close strike within 0.7 km);
  - a bearing;
  - a jagged channel from a 750 m cloud base to the ground, with one to three branches;
  - one to four return strokes in half a second, the first the brightest, with the channel glowing faintly between.

  The number is a hash, the same in every game. Nothing is drawn from the game's random numbers.
- **The bolt in the sky, in both views.** It is drawn behind walls, trees and ridges, and in front of the cloud:
  - in the classic view by a sky hook on sky pixels;
  - in the 3D view by `js/light21.js`'s sky shader, which is given the channel's 32 segments as bearings and elevations.

  A bolt within 900 m is drawn wider, in both views. A close channel's sideways lean is drawn narrower, so it stands over you as a column rather than lying across the sky [PROPOSED].
- **The flash follows the bolt.** Its brightness comes from the distance: a strike close by lights the world, a far one only the cloud. Its flicker comes from the return strokes.
- **The thunder comes at the speed of sound**, about 3 s a kilometre: 0.9 s for the closest, 15 s for the farthest.
  - Which thunder is played depends on the distance: a crack and boom within 0.9 km, a roll to 2.2 km, a low rumble beyond.
  - The further off, the quieter and duller it is.
  - It comes from where the bolt fell, panned as you face when it arrives.
  - A close strike adds a tearing crack over its boom [PROPOSED: how the crack sounds].
  - Indoors it is muffled.
  - It plays at the Weather sound level. With Weather sound Off the original thunder plays, as the original rain does.
- **Seven recordings** from three CC0 packs, about 345 KB, in `sfx/storm/`. They are saved on the device with the install, with no switch.
- **The switch.** `GFX.bolts210` is one of the look's switches (`GFX.FX`), so the Original preset turns it off. It has no Options row of its own. Off, the flash and the wash are exactly as before. The thunder by distance plays in every preset, because no sound sits behind an option (Rulings of 21 Dec).
- **No flashes.** There is no flash of the sky or the screen, now including the 2D wash. The bolt is drawn faint and steady, without its strokes.

## What the books say

- **Storms, but no thunderstorm, in the books.**
  - The books have storms: Port Cantabile's south-westerly, when "the whole cliff was booming with the storm" (`Book Two/Part One Ch4-7.md` l.1197, also l.1215 and l.1273), and the Erg's storms, "a scream in a key" (`Vol II - Gazetteer and Bestiary.md` l.239).
  - None of them has thunder or lightning. "Thunder" and "lightning" appear only as likenesses: a marching column's "long rolling thunder" (`Book Three/Part One Ch1-4.md` l.351); the day the Spire broke, which "didn't sound like thunder" (`Book One/Chapters/03 Burl.md` l.250, l.286); and Jory Quill (below), with his "smell of hot metal and summer storms" (`21 Ten Heartbeats.md` l.130) and "a boy made of lightning" (`Series Bible (canon).md` l.346).
  - The thunderstorms are the game's own (the dynamic weather pass, and Phase 183), so nothing of canon changes.
- **Blue-white.** The one bolt-like thing in the books is Jory Quill: "made of light the colour of a lightning-strike afterimage", "a blue-white line" that "left a crack of thunder behind it" (`Book One/Chapters/21 Ten Heartbeats.md` l.134 and l.144). The game's bolt is blue-white, in keeping with that. [PROPOSED: the colour]
- **Thunder in the Reach.** "everything rings" (Vol II l.18) is not applied to thunder. The line is about the Reach's sounds near at hand ("Axes on timber produce bell-tones"), not the sky's. [PROPOSED: thunder is not retuned]

## The levels

- **Near.** The thunder is set as loud as Phase 208's recorded thunder was at its nearest (the Weather sound level × 1.7, with the same levels: Low 0.5, Normal 1, High 1.5). It falls to about a quarter of that by 5 km, through a low-pass of 9000 / (1 + 1.2 × km) Hz: 6.6 kHz at 300 m, 1.3 kHz at 5 km.
- **The takes.** All are levelled to −18 dBFS RMS, as Phase 207's thunder was (−17).
- **The crack.** It is a burst of noise above 1.4 kHz with two sharp ticks, about a third the boom's level at every Weather sound level.

## How it works

- **`js/thunder210.js`:**
  - `strike(n)` is called by `js/weather.js` for each stroke on both of its paths (Phase 183's model and the old dice).
  - It returns true when the thunder is its own; `js/weather.js` then sends none of its own.
  - `flash()` gives the sky's flash (null when switched off, and `js/weather.js` keeps its own).
  - `channel()` gives how bright the bolt is drawn.
  - `skyGL()` gives the 3D view the bolt.
  - It keeps its own clock, advanced by the weather's tick.
- **`js/spatial-audio.js`** sends no thunder of its own for a flash that is a bolt.
- **`js/light21.js`** has three new uniforms (32 segments, 8 weights, the light), and its sky shader draws the bolt after the cloud and before the painted country. The branch is never taken without a bolt.
- **`tools/sound210/build.py`** cuts the takes with Phase 207's cutter. `tools/sound210/sources.json` gives each cut.

## Cost

- **Download:** about 345 KB once, with the install.
- **Memory:** the seven takes (50 s of sound) decode at 24 kHz on the first stroke, about 4.6 MiB. A fetch that never answers is given up after 20 s, and a take is tried three times in all.
- **CPU:** nothing between bolts. While a bolt shows (under a second, every 7 to 17 s in a storm):
  - the classic view puts a few thousand sky pixels;
  - the 3D view runs a loop of up to 32 segments for each sky pixel of the sky pass.

  Measured below.

Measured on this machine (`tools/dev` style, 40 frames each, alternating with and without a bolt; the 3D view on SwiftShader, a software GPU on two cores, so its figures are far slower than a phone's GPU but show the share):
- **The classic view:** 18.6 ms a frame without a bolt and 18.8 ms with one. No measurable change.
- **The 3D view:** 249 ms a frame without and 265 to 290 ms with a mid-distance bolt across much of the view, 6 to 16 per cent more for under a second.
  - The first version of the shader took every sky pixel through the loop, measuring distances on the sphere: 330 to 356 ms, about 40 per cent more.
  - It now checks the bolt's box first, and measures in the sky's own mapping, as the classic view draws it, so the bolt is as thick in both views.

## Tests

`test/thunder210.test.js` has 24 checks in Node and 12 in a page.

In Node:
- the same bolt for the same number;
- the distances, and about one in seven close;
- the channel unbroken from cloud to ground;
- the flash brighter the nearer;
- close channels wider;
- the thunder's kind by distance;
- the thunder sent at the speed of sound;
- the flash peaking and gone in a second and a half;
- No flashes faint and steady;
- switched off, the old flash;
- no `Math.random`;
- the hooks in `js/weather.js`, `js/spatial-audio.js` and `js/light21.js`;
- the 2D wash obeying No flashes;
- the takes, their size, the cache, the sources (none the siren), ASSETS and CREDITS, and the script order.

In a page:
- the classic view draws the bolt on the sky, and the renderer's flash follows its strokes;
- nothing is drawn looking away;
- no draws from the game's numbers;
- No flashes;
- the 3D view's sky is given the bolt;
- a close strike 0.30 km off: its thunder comes after 0.88 s, not before, near, recorded, with its crack;
- panned ahead and to the left;
- in 30 s of storm the weather's strokes strike, with no old thunder and none of `js/spatial-audio.js`'s own;
- Weather sound Off leaves it to the original;
- the Original preset keeps the old flash;
- no page errors.

After the reviewers' fixes, these suites were run in a browser against this branch, all green: thunder210 (36), gpu18 (20), light21 (21), skies14 (51), deepsky113 (19), weather183 (36), weather (2), spatial-audio (42), access (47), presets (7), order158 (12), sound207 (29), canopy146 (31), cinema14 (12), and earlier sky, synod15 and ambience208. Two frame-equality suites, gpu18 and deepsky113, each went red once while another browser shared the machine, and were green run again alone: the first time on the 3D view's Medium and Cinematic frames in the vault, the second time on one 3D frame of a lamp-lit Oakhaven street with the weather held clear. The skill's notes name both as load-sensitive. The long WebGL suite r3d21 was run on its own: 24 passed.

## Skills used

- `octave-phase-cycle`: the phase loop, the books read for storms.
- `tdd`: the seams `THUNDER210.make`, `strike`, `flash`, `channel`, `skyGL` and `stats`, Weather's flash, the classic frame and the 3D sky.
- `diagnosing-bugs`: whether the thunder was doubled, traced through both paths before changing them.
- The two reviewers' findings are fixed: the bolt as thick in both views, the crack's level, the Weather sound levels, the old dice path's own bolt count, a fetch that never answers, and the figures and citations here.
- `motion-design`: the strokes' timing (a fast flash per stroke, the channel's afterglow, a faint steady bolt for No flashes).
- `code-review`: two reviewers.

## The owner's to judge

- How often a strike is close (about one in seven), and how far the farthest falls (5 km, 15 s of waiting).
- The close strike drawn as a column standing over you, and its tearing crack.
- The bolt's colour, blue-white.
- The cloud base at 750 m, which keeps bolts in a view that looks 17° above the horizon.
- Thunder in the Reach not retuned.
