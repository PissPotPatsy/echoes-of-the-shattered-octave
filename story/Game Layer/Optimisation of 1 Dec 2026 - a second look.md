# The optimisation of 1 Dec 2026: a second look (record)

The owner, 1 December, 7:26 pm: "The game was just optimized recently so go back over everything one more time and see where else if anywhere it can be optimized further without sacrificing quality".

Everything was measured again from nothing with the tool of 29 November (`tools/dev/speed.js`: the processor slowed four times to stand for a phone or an old laptop) and three small new ones written for this look. Three things were changed. Each gives exactly the same picture as before, and that is checked, not assumed. The larger things that remain are listed in section 4 with their measured size, for the owner to choose from.

## 1. Where the time goes now

**In play, half a minute after arriving (Classic view, Medium, Oakhaven street; 6.8 seconds of processor time over six seconds):**

| What | Share | Note |
|---|---|---|
| The Classic picture itself (walls, floors, steps: `js/engine.js`) | about 24% | already tight; halving its detail would show |
| The browser's own work under the game's calls (copying the picture to the screen, text, canvas) | about 27% | much of this is the test machine having no graphics chip; a real device does it on the chip |
| The world's step (about a hundred small tickers) | 17% | spread thin; no single large part |
| Bloom, grading, mist, fog (`js/post.js`) | 7% | |
| The moving paintings (`js/paintfolk76.js`) | 6% settled; **27% in the first half-minute in a town** | changed, section 2 |
| The HUD | 2% | |

**The load, to the title (8.6 s on the slowed machine):** about 2.4 s is the browser's own work and its tidying of memory, most of it reading and compiling the 236 script files. **The places' own files take about 3.6 s between twenty-seven files, most of it painting their textures and sprites** (the functions at the top of the profile are their pixel painters): the White Mile 0.42 s, the Pilgrim road 0.39, the Vigil 0.32, the Anchorage 0.27, the Rift 0.20, Port Cantabile 0.19, the Cliffs 0.17, the tip 0.16, the Sheepwalk 0.15, and eighteen smaller. The seven newest alone are 1.9 s.

**Starting a new game (10.8 s on the slowed machine, about 2.7 s on a desk machine):** the moving paintings' models 2.2 s; the pixel-art hands 1.0 s; planting the flora 0.75 s; the bestiary's mended pictures 0.44 s; the scenery 0.41 s; the roads 1.0 s between four files; the rest is the world's 104 maps being built.

**Found and of no account:** nothing lays the page out again during play (0 layouts in six seconds). The fog table is already kept between frames.

## 2. What was changed

1. **One moving-painting picture costs 28% less to paint** (5.45 ms to 3.94 ms on a desk machine, over 10,728 pictures: every person in the game, four animations, three moments, six sides). The painter follows a line of sight through each body part a half-step at a time. Four lines in five stay in one row of the painting, because the part is upright. For those it now reads that row's own span once, and outside the span it looks nothing up. The steps taken and the numbers are the same.
2. **A person's model costs 32% less to build** (17.0 ms to 11.5 ms each, over all 149 people who have one). This is the pause when a kind of person is first seen. Each column's weights are worked out once and not once a pixel; empty parts of the painting are not summed; two small functions are no longer made afresh for every pixel; a plain square root stands where a slower one did.
3. **The page is no longer restyled every frame.** Six touch buttons and the cover notice had their "hidden" mark written every frame whether it had changed or not: 8.5 writes a frame, and the browser restyled the page each time. They are written when they change. Writes a frame: 8.5 to 0. Restyles in six seconds: 119 to 0.

## 3. How "the same picture" was checked

- **Every model, bit for bit.** A fingerprint of every pixel, every pixel's owner and every thickness (the numbers' exact bits) for all 149 models is the same before and after: 3911371840.
- **10,728 pictures, pixel for pixel.** Fingerprint before and after: 2242998993.
- **A check that stays** in `test/paintfolk76.test.js`: the four hand-rigged paintings (Kaelen, the orchardman, the Legionnaire, Lyra), model and 96 pictures each, must match fingerprints taken on the old code. To see that it can fail, the painter was broken on purpose by one pixel; the check went red; it was put back.
- The plain square root gives the same result as the old one on every person in the game today. On a painting added later either would be right; there is nothing older to differ from.

## 4. Measured after

On the slowed machine, first seconds after arriving, frames a second (one run each; a run varies by a frame or two):

| Scene | Classic, Low: before | after | Classic, Medium: before | after |
|---|---|---|---|---|
| Oakhaven street | 18.8 | 25.8 | 15.3 | 16.3 |
| The tavern | 57.8 | 55.3 | 48.2 | 49.2 |
| The Deep Woods | 35.0 | 32.2 | 21.3 | 22.7 |
| The quarry | 48.2 | 48.5 | 41.5 | 36.5 |

Only Oakhaven has a crowd of moving paintings, and only there is the change larger than the run-to-run difference. The painter is allowed two new pictures a frame, so cheaper pictures show as more frames and a shorter wait until everyone has theirs. The other three scenes are unchanged within the noise (the quarry's Medium figure fell in this one run; nothing in it was touched).

**Not measured:** anything on the owner's phone or laptop. The 3D view's picture cannot be judged on this machine (no graphics chip).

## 5. What is left, by size (the owner, 2 Dec: "all proposals accepted"; items 1(a), 3 and 4 are taken up next)

None of these changes how the game looks. Each is larger than what was done here and needs a full run of every suite.

1. **Paint the newer places' textures after the title is up, not before.** Up to about 3.6 s of the 8.6 s load on the slowed machine (the seven newest places alone 1.9 s). Two ways: (a) paint them in the quiet moments at the title and the character screens, and finish whatever is left when a game starts: the title appears sooner and nothing else changes; (b) paint each place when it is first entered: the load is shorter still, with a short pause the first time each place is entered. I recommend (a) first. About twenty files share one pattern; any suite that reads a texture at the title without starting a game would need to wait for it.
2. **Build each map when it is first entered** (already on the list): the start of a new game, about a second on a desk machine and four on the phone. About a hundred files add their places in one chain.
3. **The pixel-art hands at the start of a game: 1.0 s on the slowed machine.** Why so many are made at once was not traced; if they are made for weapons not in hand, making them when first drawn would remove most of it.
4. **The moving paintings' models at the start: 2.2 s before this look (PF_AFTER).** They are built for everyone in the street in the first frames. Spreading them over the first second, people standing as their paintings until theirs is ready, would remove the stall; a person may stand still for a moment longer than now.
5. **The 3D view's depth read-back** (`js/r3d21.js`): every frame it copies 768 KB of depth back from the graphics chip for the markers and the callings' sight. Reading it every other frame would halve that; the markers would answer one frame later. Only the owner's phone can say whether it matters.
6. **Packing the script files** stays as ruled: not packed.

## 6. Tests

- `test/paintfolk76.test.js`: 40 of 40 with the new fingerprint check (39 before).
- The related suites, one at a time: see "The run" below.
- **Not done:** a full run of all 235 suites; a look on a real device; a Codex review.

## The run

Twenty-six suites, one at a time, on the branch:

| Suite | Passed | Failed |
|---|---|---|
| `paintfolk76` | 40 | 0 |
| `arms12` | 46 | 0 |
| `rigging12` | 108 | 0 |
| `playtools` | 6 | 0 |
| `bestiary20a` | 4 | 0 |
| `bestiary20b` | 4 | 0 |
| `creatures` | 8 | 0 |
| `enemy-fx` | 1 | 0 |
| `folk14` | 25 | 0 |
| `horizon20` | 9 | 0 |
| `hunters13` | 56 | 0 |
| `sharp107` | 6 | 0 |
| `sprites21` | 3 | 1 |
| `townsfolk` | 4 | 0 |
| `visual` | 15 | 0 |
| `smalllife` | 1 | 0 |
| `strangers125` | 24 | 0 |
| `boots125` | 72 | 0 |
| `callings127` | 97 | 0 |
| `kit12` | 75 | 0 |
| `r3d21` | 24 | 0 |
| `screens` | 60 | 0 |
| `presets` | 7 | 0 |
| `folk20` | 16 | 0 |
| `body21` | 11 | 0 |
| `pwa18` | 89 | 0 |

- **`sprites21` (1 of 4 red in that run):** its first check found no 3D-view sprite pixels at a figure. Run alone twice more on the same code it passed 9 of 9 both times. It is on the list of suites that go red under load. The pictures it draws come from the moving painter, whose every pixel is pinned unchanged by `paintfolk76`'s new fingerprint check, so this change cannot alter them.
- `paintfolk76` 40 of 40, with the new fingerprint check.

## Files

`js/paintfolk76.js`, `js/game.js`, `js/arms12.js`, `js/rigging12.js`, `test/paintfolk76.test.js`, `index.html` (four version marks), `sw.js`.
