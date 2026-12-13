# Phase 195: co-op crows and rats (record)

13 December 2026. Branch `p195-critters`. Changed: `js/smalllife.js`, `js/sync19.js`, `js/hunters13.js`, their `?v=` in `index.html` (`smalllife.js?v=39`, `hunters13.js?v=4`, `sync19.js?v=11`), `sw.js` rebuilt, and `test/sync19.test.js`.

**The owner's ruling (13 Dec, following his ruling of 12 Dec):** "in co op the other player should see exactly what the first player sees." Here that means the host's crows and rats on the guest's screen.

Skills used: **octave-phase-cycle** (the loop and the standing rules), **diagnosing-bugs** (a red loop first, then the fix), **tdd** (the new checks were written against the failing behaviour first), **skeptic-edge-case-enumeration** and **craftsman-testing-strategy** (the test plan below), **tuner-performance-audit** and **octave-optimisation-pass** (the critters' cost on the link and per frame, measured against main).

## What was wrong

Phase 192 left this open. Measured on the branch before any change, with `army/P195/critters.js` (Cinematic on both pages, the host in Oakhaven by day, five crows):

| | Host | Guest, before |
|---|---|---|
| The crows | 5, by the host's dice | 5 bare stand-ins in the host's places |
| Size | 0.36 | **1** (a full-size picture) |
| Words | "A crow", never picked out by the crosshair | **none**, and pickable ("Something." when used) |
| Frames | stand, peck, two hop frames, three wing frames | **`crow_stand` only**, in all 60 looks at each crow |
| Height in flight | up to about 2 tiles | **on the ground** (the stand-in slid along it) |
| Places | | up to **2.3 tiles out**: crows more than 28 tiles from the guest were not sent again (the interest window), though Cinematic draws sprites out to about 34 tiles |
| Fright | from the host only | the guest set down 1.2 tiles from a crow: **it went on hopping** |

On the link these stand-ins cost 144 bytes a second (rows sent only when a crow hopped somewhere).

**Why.** The guest does not run the game's own `update`: sync19's wrapper is outside smalllife's (sync19 loads later) and returns before it on the guest. So the guest's smalllife never ticks, never animates and never takes fright. The host's census could only send each crow as "a deco with the picture `crow_stand`" (picture, place, hidden), and the guest made a plain stand-in from that. The host's crows took fright only at the host's camera.

## The design, and why

The brief suggested carrying the host's critter seed and placement inputs so that the guest's own smalllife makes the same crows and animates them itself. Measured against what the census already carried, that design would not be exact:

- All of a page's crows draw from **one** private generator, at moments set by summed frame steps (`s.t -= dt`), and where they land is chosen relative to the camera. The two pages' frame steps differ, so the first draw that comes a frame early or late shifts every later draw of every crow on the map. They would part within seconds and need constant correction, so corrections would be the picture.
- Fright from the guest has to be decided by the host anyway (the host's crow must fly on the host's screen too).

So the host stays the only place crows and rats live. The census already carries each one's place, and whether it is hidden, at 15 snapshots a second. It now also carries **one small number**: the crow's frame of the moment and its height in the air (`SMALLLIFE.wire`: frame index in the low 4 bits, height in 1/32 tile above). A row goes only when that number or the place changes.

| | Before | After |
|---|---|---|
| Crow rows on the link, Oakhaven, Cinematic (5 crows) | 144 B/s (but wrong) | **724 B/s** |
| Whole link to the guest, same scene (`army/P195/perf.js`, one 8 s run each) | 2,726 B/s (main) | 4,937 B/s (branch; walkers vary from run to run) |
| Limit the suite holds (30 foes chasing) | 20,000 B/s | 14,710 B/s measured, unchanged |

## What changed

**The guest shows the host's own crows and rats** (`js/sync19.js`, `js/smalllife.js`):
- A crow or rat row has a tenth field, its look (protocol version 2, so pages of different versions refuse each other at hello). The guest makes it with `SMALLLIFE.mirror` as the host made it: the same size, the words "A crow" or "A rat", never picked out by the crosshair. **The bare stand-in path for creatures is gone**: a creature row without a look is refused.
- Its place, frame, height and whether it is hidden go into one buffer and are drawn 100 ms behind the host, as everything else of the host's is. A crow coming back out of sight somewhere else jumps there; it does not streak across the map.
- It faces the way it is seen to move, from the guest's own camera (on the host it faces the way it goes from the host's camera).
- A crow that takes off near the guest caws on the guest's page too.
- Crows and rats are sent wherever they are on the map, not only within 28 tiles: they are few, and Cinematic sees further than that.
- The guest keeps no crows or rats of its own and draws no dice for them. `populate()` and `tick()` do nothing on a guest.

**They take fright at either traveller** (`js/smalllife.js`): on the host, each crow, rat and the cat takes fright at whichever traveller frightens it more (distance against that traveller's fright radius, by their own pace). It flees away from that traveller. New crows are not set down at the guest's feet, landing spots are kept 5 tiles from the guest too, and a crow coming back does so out of the guest's sight as well. The cat darting away now shows on the guest (a bit in its row).

**The carrion crows of `js/hunters13.js`** (they come to bodies) are crows too. They go to the guest the same way, the guest's approach scatters them, and they do not come to a body near the guest.

**Found on the way: the animation clock.** Things drawn from the animation clock `ANIM.T` (a tree's sway, a flame's frame, lamps, bells, the moored Kestrel on her rope) ran on each page's own clock. Measured with `army/P195/kestrel.js`: on main the guest's clock was **8.9 s** off the host's, and the Kestrel hung **0.37 tiles** apart on the two screens. The host now sends its clock with the census and about once a second (`at`, 10 bytes). The guest sets its clock to the host's at the moment it draws. Now: within **0.036 s** of the host's (the 0.1 s the guest draws behind taken off), and the Kestrel within **0.008 tiles**.

**Nobody joined: nothing changes.** All the new code asks "is somebody joined?" first. With nobody joined, the numbers, the draws and their order are the same.

## Proof that single player is unchanged

- `army/P195/solo_diff.js`: the host alone, seeded, 1,500 steps in each of Oakhaven (crows), the Underhedge (rats) and Whisper-Grove (the cat), walking and running at the nearest creature. It covers every state: peck, hop, look, fly, gone; idle, scurry, flee, cower, hide; the cat darting. Every hash of every creature's place, state, frame and height every 100 steps, and the count of `Math.random` calls, is **identical on main and on the branch**, run twice on each.
- `sync19`'s own single-player check (a seeded 600-step fight, the save code and frames against a page without sync19) is green.
- Cost alone: `SMALLLIFE.tick` 0.015 to 0.021 ms a step on both main and branch (noise). In co-op the host's tick measured 0.126 ms against main's 0.068 ms in one run each. That is the guest's position, read once a step, and each creature's second distance. Well inside the 1 ms a frame budget. On the guest, drawing the host's creatures cost 3.3 ms over 1,442 calls in 8 s (2.3 µs a call). Turning the host's crows into rows cost 0.2 ms over 290 calls.

## Tests (`test/sync19.test.js`, new block after the tavern)

In Oakhaven by day, after the census is whole:
- the guest has the host's crows, the same ones by number, with the host's size and words, never picked out, and `decoLabel` reads "A crow";
- none is a bare stand-in, and the guest has none of its own;
- the same places: every crow on the ground within half a tile of the host's, looked at every 60 ms for 4 s (256 looks, the furthest 0.16 tiles);
- the same frames: the guest shows a frame the host showed in the last 5 looks, in 100% of 240 looks, pecking and hopping;
- fright from the guest: set down beside a crow 9 tiles from the host, the crow takes off on the host's page, and the guest sees it fly up (height 0.5);
- fright from the host: the guest sees that one fly up too;
- the host's rats in the Underhedge, the same ones in the same places, with their words.

Hostile rows added: a crow as a bare stand-in (refused), a look out of range (refused), a look on a foe (refused).

Before the change the probe was red on every one of these (see "What was wrong"). Probes: `army/P195/cat.js` (the cat darts on the guest 17 times in 25 looks while the host runs at her, `cat_run` drawn 15 times), `army/P195/carrion.js` (two carrion crows at a body, the same on the guest, and the guest's approach scatters them on the host).

Edge cases considered (skeptic-edge-case-enumeration): a crow hidden at night or "gone" (the hidden bit, in the buffer); a crow reappearing far off (a jump, not a slide); crows beyond the interest window (sent anyway); a change of look on the guest (smalllife's `onChange` clears only its own creatures, which the guest no longer has, so the host's stay); a map change mid-flight (new epoch, new census); an older page (protocol 2 refuses protocol 1 at hello); a hostile look value or a look on a non-creature (refused); the cat at her home radius (unchanged rule).

### Suites, each run alone through `/home/claude/one-browser.sh`, port 4195

| Suite | Result |
|---|---|
| `sync19` | **green 5 times in a row** on the final code (67 checks each). One earlier run, before the clock change, failed once on "the phone guest walks with the touch stick" (moved 0.00), in the phone section, which this phase does not touch. It did not come back in the 6 runs since. |
| `together19` | green (32) |
| `net19` | green |
| `smalllife` | green |
| `creature-life` | green |
| `lived160` | green (30) |
| `order158` | green (12) |
| `story-i18n` | green |
| `mast123` | green |
| `hunters13` | green |
| `partner19` | red once, then green 3 times in a row (19). Green on main once. The red was its single-player trace, a page with partner19 against one without, which the 29 Nov optimisation record found sensitive to frame pacing. Both pages run the same smalllife here, with nobody joined. |

## Pictures (Cinematic on both pages; the live preset read and logged before every shot)

`army/P195/shots/presets.json` logs `PRESETS.current()` = `cinematic` on host and guest (scale 2, view 2.5, particles 1.25) for every file. Looked at, each one:
- `army/P195/shots/sbs-oak-crows-0.jpg`, `-1.jpg`, `-2.jpg`: host left, guest right, in Oakhaven's narrow lane, the guest standing a tile to the host's side. The same crow on both, the same size, pecking. The frame names in the caption were read just before each pair of shots, so a peck can show as a stand.
- `army/P195/shots/scatter-both.gif` (7 frames, 2.3 s; still: `scatter-frame2.jpg`): the guest runs at a crow. On the host's screen the guest's figure comes up and the crow flies up over him. On the guest's screen the same crow flies up overhead.

## What is open

- **The interest window (owner's decision).** Everything except the creatures is sent again only within 28 tiles of the guest, but Cinematic draws sprites out to about 34 tiles. Walkers and foes between 28 and 34 tiles away can stand still on the guest's screen. Widening the window costs link bytes.
- **Reduced motion on the guest.** The guest shows the host's frames, so a guest who asked for reduced motion still sees a host's crows peck if the host did not ask for it.
- **Still each page's own, by design or as small things:** grass at its distance limit (by design), particles (embers, rain drops, smoke puffs and falling leaves, from each page's own dice), and `FLORA`'s own grass-sway clock.
- **Other modules loaded before sync19 that act only inside the game's `update`** (about forty wrap it, from `upgrades.js` to `ghost18.js`) do nothing on the guest. Their visible results reach the guest through the census where they are entities. Anything they draw without an entity is not reached. None was seen in Oakhaven, the Underhedge, the clearing or Whisper-Grove.
