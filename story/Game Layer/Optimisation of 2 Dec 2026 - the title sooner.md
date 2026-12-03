# The optimisation of 2 Dec 2026: the title sooner (record)

The owner, 2 December: "all proposals accepted" (the record of 1 December, section 5). Its first recommendation was to paint the newer places' textures in the quiet moments at the title and the character screens, and finish whatever is left when a game starts. Built here, with nothing a player sees changed.

## What was done

Twenty place files (the White Mile, the Pilgrim road, the Vigil, the Rift, the Anchorage, the Cliffs, the tip, the Heights, the Antler Galleries, the Black Square, the stores, the Basilica school, the Deep Grove, the Dry Flume, the mounts, the drove road, the Souls rules, the notice boards, the Sunk Lanes, the Flume road) painted their textures and sprites while the scripts were loading, before the title could appear. Each now hands its painter to `js/lateart.js` instead. The painters then run one at a time in the quiet moments once the title is up. Whatever is still waiting when the world's maps are built (a new game, a loaded game, a shared game) or a place is loaded is painted then, before anything reads it. Every one of these painters already painted again at that moment if its pictures were missing, so nothing new is drawn.

## Measured

On the machine slowed four times to stand for a phone (`tools/dev/speed.js`, Classic, Low), the time to the title:

| | Run 1 | Run 2 |
|---|---|---|
| Before (main) | 9.1 s | 8.6 s |
| After | 6.8 s | 6.5 s |

The painters held back take 0.69 s on this machine at full speed, about 2.8 s slowed (the White Mile 124 ms, the Pilgrim road 105, the Vigil 75, the Rift 69, the Anchorage 68, the rest less). A player at the title and the character screens for a few seconds never waits for them; a game started at once waits for them at the start instead (the speed tool, which starts at once, measured that).

## The same picture

`test/lateart.test.js` (14 checks) loads three games: the old way; with the painters waiting and painted at the title; and with the quiet moments taken away, so the start of the game paints them. All three end with the very same 1,033 sprites and 305 textures, pixel for pixel, and the same 104 maps. Under automation (every other suite) the painters run at once as before; `?lateart=1` turns the waiting on for the test and the speed tool.

## Also looked at, and left

- **The pixel-art hands at the start (1.3 s slowed).** Traced: three pictures are built, the sword in hand, the glass arm and the open left hand, and all three are drawn at once. Nothing to defer without changing what is seen.
- **The moving painted people's models at the start.** Spreading them over the first second would leave some people standing still a moment longer: a quality loss, which the owner ruled out. Left. (The 1 December pass already made each model 32% cheaper.)
- **The start of a game is now mostly the world's 104 maps being built** (about 5.4 s of 13.6 s slowed; `tools/dev/startprof.js`, new, profiles exactly that stretch). Building each map when first entered is the cure; it is a phase of its own (the roadmap's "each map built when first entered").

## The run

The related suites, one at a time: `lateart` 14/14, `artorder` 6/6, `pwa18` 89/89, `desktop` 73/73, and the twenty places' own suites green (`blacksquare96` failed a timing check once in the batch, "row 200 after about ten seconds", and passed 16/16 alone; the suites take the old path under automation). `smalllife`, `r3d21`, `screens`, `presets` green.

**Not done:** a full run of every suite; a look on a real device.

## Files

`js/lateart.js` (new), `test/lateart.test.js` (new), `tools/dev/startprof.js` (new), `tools/dev/speed.js` (`LATEART=1`), the twenty place files (one line each), `index.html`, `sw.js`.
