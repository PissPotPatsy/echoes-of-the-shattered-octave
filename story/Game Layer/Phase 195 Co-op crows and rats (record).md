# Phase 195: co-op crows and rats (record)

13 December 2026. Branch `p195-critters`. Changed: `js/smalllife.js`, `js/sync19.js`, `js/hunters13.js`, `js/net19.js`, their `?v=` in `index.html` (`smalllife.js?v=41`, `hunters13.js?v=6`, `net19.js?v=8`, `sync19.js?v=13`), `sw.js` rebuilt; tests `test/sync19.test.js`, `test/net19.test.js`, and the new `test/critters195.test.js` with its reference copies in `test/fixtures/p195/`.

**The owner's ruling (13 Dec, following his ruling of 12 Dec):** "in co op the other player should see exactly what the first player sees." Here that means the host's crows and rats on the guest's screen.

Skills used: **octave-phase-cycle** (the loop and the standing rules), **diagnosing-bugs** (a red loop first, then the fix), **tdd** (each new check was run red against the old behaviour before the fix: the version message, reduced motion, the caw, the height in flight), **skeptic-edge-case-enumeration** and **craftsman-testing-strategy** (the edge cases and the test plan below), **tuner-performance-audit** and **octave-optimisation-pass** (the creatures' cost on the link and per frame, measured against main). The coordinator ran **code-review** on the branch; its findings are answered in "After the review" below.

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
- A crow or rat row has a tenth field, its look. This is co-op version 2. A page of the other version is turned away at the door, and both players see "That game is a different version. Both of you reload the page." (`js/net19.js`). The guest makes it with `SMALLLIFE.mirror` as the host made it: the same size, the words "A crow" or "A rat", never picked out by the crosshair. **The bare stand-in path for creatures is gone**: a creature row without a look is refused.
- Its place, frame, height and whether it is hidden go into one buffer and are drawn 100 ms behind the host, as everything else of the host's is. A crow coming back out of sight somewhere else jumps there; it does not streak across the map.
- It faces the way it last went in the world, as the host sent it, seen from the guest's own camera. (On the host it faces the way it goes, seen from the host's camera.)
- A crow that takes off near the guest caws on the guest's page too. A crow already in the air when the guest first hears of it (joining, a new map) does not.
- The guest's own reduced-motion setting governs what it draws: the pecking and sniffing poses are held (a pose at most every 1.2 s, no sniffing), and the wings beat at the slow rate. The places stay the host's.
- Crows and rats are sent wherever they are on the map, not only within 28 tiles: they are few, and Cinematic sees further than that.
- The guest keeps no crows or rats of its own and draws no dice for them. `populate()` and `tick()` do nothing on a guest.

**They take fright at either traveller** (`js/smalllife.js`): on the host, each crow, rat and the cat takes fright at whichever traveller frightens it more (distance against that traveller's fright radius, by their own pace). It flees away from that traveller. New crows are not set down at the guest's feet, landing spots are kept 5 tiles from the guest too, and a crow coming back does so out of the guest's sight as well. The cat darting away now shows on the guest (a bit in its row).

**The carrion crows of `js/hunters13.js`** (they come to bodies) are crows too. They go to the guest the same way, the guest's approach scatters them, and they do not come to a body near the guest.

**Found on the way, and kept under the owner's ruling of 12 Dec** ("in co op the other player should see exactly what the first player sees"): the cat's dart above, and **the animation clock**. Things drawn from the animation clock `ANIM.T` (a tree's sway, a flame's frame, lamps, bells, the moored Kestrel on her rope) ran on each page's own clock. Measured with `army/P195/kestrel.js`: on main the guest's clock was **8.9 s** off the host's, and the Kestrel hung **0.37 tiles** apart on the two screens. The host now sends its clock with the census and about once a second (`at`, 10 bytes). The guest sets its clock to the host's at the moment it draws. Now: within **0.036 s** of the host's (the 0.1 s the guest draws behind taken off), and the Kestrel within **0.008 tiles**.

**Nobody joined: nothing changes.** All the new code asks "is somebody joined?" first. With nobody joined, the numbers, the draws and their order are the same.

## Proof that single player is unchanged

- **`test/critters195.test.js`** (new, in the repo). There are two pages: one runs today's `smalllife.js` and `hunters13.js`, the other is served the copies from main before this phase (`test/fixtures/p195/*.pre195.js`, from 80a72201). Both step the same seeded scenes by hand with every clock pinned, 1,500 steps each in Oakhaven (crows), the Underhedge (rats) and Whisper-Grove (the cat), walking and running at the nearest creature. A 2,400-step scene on the clearing covers the carrion crows: they arrive at a fallen body (the arrival loop) and are scattered from it (`scatterBody`). The scenes reach every state: peck, hop, look, fly, gone; idle, scurry, flee, cower, hide; the cat darting; carrion crows flying in, pecking and flying off. Every creature's place, state, frame and height at every hundredth step is **identical on the two pages**. Neither ever calls the game's `Math.random` itself. 19 checks.
- Earlier, `army/P195/solo_diff.js` gave the same answer against a main worktree, run twice on each.
- `sync19`'s own single-player check (a seeded 600-step fight, the save code and frames against a page without sync19) is green.
- Cost alone: `SMALLLIFE.tick` 0.015 to 0.021 ms a step on both main and branch (noise). In co-op the host's tick measured 0.126 ms against main's 0.068 ms in one run each. That is the guest's position, read once a step, and each creature's second distance. Well inside the 1 ms a frame budget. On the guest, drawing the host's creatures cost 3.3 ms over 1,442 calls in 8 s (2.3 µs a call). Turning the host's crows into rows cost 0.2 ms over 290 calls.

## Tests (`test/sync19.test.js`, new block after the tavern; 74 checks in all)

In Oakhaven by day, after the census is whole:
- the guest has the host's crows, the same ones by number, with the host's size and words, never picked out, and `decoLabel` reads "A crow";
- none is a bare stand-in, and the guest has none of its own;
- the same places: every crow on the ground within half a tile of the host's, looked at every 60 ms for 4 s (256 looks, the furthest 0.16 tiles);
- the same frames: the guest shows a frame the host showed in the last 5 looks, in 100% of 240 looks, pecking and hopping;
- facing the same way: with the two looking the same way, a crow standing after it has gone somewhere faces as the host's does (133 of 133 looks);
- fright from the guest: set down beside a crow 9 tiles from the host, the crow takes off on the host's page, and the guest sees it fly up;
- in the air: the host's page records every crow's place and height every frame, and the guest says which host moment it is drawing. What the guest shows lies between what the host had two snapshots either side of that moment (0.000 tiles and 0.000 height outside that span). The span is two snapshots, not one, because a snapshot can come late: the host's page draws a new view slowly after its camera jumps, and the relay is shared. Against one snapshot either side, the host-walk case was 0.125 tiles and 0.17 height outside;
- fright from the host: the guest sees that one fly up too, in the same place and height;
- reduced motion on the guest: no quick peck changes on the guest (0) while the host's peck (12 to 16);
- the caw: a crow already flying when the guest first hears of it does not caw; one seen to take off does;
- the host's rats in the Underhedge, the same ones in the same places, with their words; their frames (100% of 184 looks); a rat the guest comes up to bolts on the host's page and runs on the guest's; and a guest with reduced motion never sees them sniff.

`test/net19.test.js`: co-op version 2 with the frame byte still 1. An old guest knocking at the host is turned away as another version, and the host is told ("That game is a different version. Both of you reload the page." on the strip). A guest turned away by a host of another version is told so.

Hostile rows added: a crow as a bare stand-in (refused), a look out of range (refused), a look on a foe (refused).

Before the change the probe was red on every one of these (see "What was wrong"). Probes: `army/P195/cat.js` (the cat darts on the guest 17 times in 25 looks while the host runs at her, `cat_run` drawn 15 times), `army/P195/carrion.js` (two carrion crows at a body, the same on the guest, and the guest's approach scatters them on the host).

Edge cases considered (skeptic-edge-case-enumeration):
- a crow hidden at night or "gone" (the hidden bit, in the buffer);
- a crow reappearing far off (a jump, not a slide);
- crows beyond the interest window (sent anyway);
- a change of look on the guest (smalllife's `onChange` clears only its own creatures, which the guest no longer has, so the host's stay);
- a map change mid-flight (new epoch, new census, no caw);
- an older page (turned away at the door with words on both sides);
- a hostile look value, or a look on a non-creature (refused);
- a crow that has never moved (no heading yet: it keeps its first facing);
- a rat with nowhere to go but past the guest (it cowers, as in single player);
- the guest's reduced motion against the host's;
- the cat at her home radius (unchanged rule).

## After the review

The coordinator's code review asked for these, and each is done:
1. **The version mismatch was silent.** NET's door check was still version 1, so an old page just kept knocking. `js/net19.js` now keeps the frame byte at 1 (so the two versions can read each other's refusal) and checks co-op version 2 at the door. The guest gets the panel's existing message. The host is now told as well (`net:refused`, the panel and the message strip). Tested in net19, seen red first.
2. **Reduced motion on the guest**: as above, tested, seen red first.
3. **Caw on joining mid-flight**: the first look at a creature never caws. Tested with two crows of the test's own in snapshots ahead of the host's stream.
4. **Tests in the repo**: `test/critters195.test.js` (with the carrion crows), and in sync19 crows in flight (place and height), rats' frames and their fright from the guest.
5. **Pictures retaken** with the 3D view drawing (below).
6. **Smells**:
   - `SYNC19.guestHere()` replaces smalllife's `partnerHere`/`partnerPace` and hunters13's lookups.
   - `scareR` is used by `tickCrow`, `tickRat` and `tickCat`.
   - One `KINDS` table (size and words) serves smalllife's crows and rats, the guest's copies and hunters13's carrion crows.
   - Honest names: `feared`, `hostDist`, `hostPace`.
   - `makeMirror` reads plainly and calls `mirror` once.
   - hunters13 has one scatter-radius helper and one guest lookup per tick.

**Found while retaking the pictures:** a crow faced left on the host and right on the guest. The guest turned a crow only when it saw it move, so one that had not moved since the guest arrived kept the default. Each crow's and rat's world heading (the way it last went) now rides in the row's direction byte (0: not yet), and the guest faces it that way from its own camera. A facing check was added (above).

**Height in flight** was stepped from one snapshot to the next on the first try. The new flight check showed it 0.27 out just after take-off. It is now drawn between snapshots like the place.

### Suites, each run alone through `/home/claude/one-browser.sh`, port 4195

The last runs are on the final code, after merging main (Phases 194 and 197):

| Suite | Result |
|---|---|
| `sync19` | **green 3 times in a row** after the last change (74 checks each). Before it, two reds came after the merge, both in older checks that this phase does not change, and neither recurred: (1) "the phone guest walks with the touch stick" (moved 0.66 tiles where green runs move about 4): a townsperson stood in the phone's way. The test now turns the phone down a way 4 tiles clear of walls and people (green since, 3.7 to 4.0 tiles). (2) "the guest's movement shows at once" (0.02 tiles in 120 ms), right after the 3D picture runs had loaded the machine. On main, `sync19` was green 4 of 4 (60 checks). |
| `critters195` | green (19), 4 runs |
| `together19` | green (32) |
| `net19` | green, with the new version checks |
| `smalllife` | green |
| `creature-life` | green |
| `hunters13` | green |
| `order158` | green (12) |
| `story-i18n` | green |
| `mast123` | green |
| `partner19` | red on its single-player trace in 4 of its last 5 runs, and red on main as well (below). Its other 18 checks are green. |

**`partner19`'s occasional red is on main too, and it is not about partner19.** Its single-player check compares three pages: A (partner19 loaded) and two reference pages, B and C, both with partner19 blocked. B and C are the same code. A debug copy of the test (`army/P195/p19dbg.js`) prints whether the rows agree. On main, 2 of 5 runs were red, and each time B differed from A and C (B ended with 222 things to the others' 220, and a crow a little elsewhere). On the branch, any of the three pages can be the odd one: the test is red only when it is A or B. The two extra things are the fallen legionnaire's body: on such a page the player kills him, and on the others he lives. The game's own fight rolls come out differently on some pages, independently of partner19, of the creatures (`critters195` shows them identical) and of this branch. The red is the test's, not this phase's. Not fixed here.

## Pictures (Cinematic and the 3D view on both pages; the live state read and logged before every shot)

The first pictures were taken without the 3D view: the probe's browser had no WebGL. They were the flat classic view, so they were retaken. The browser now starts as `tools/dev/shots160.js` starts it (ANGLE on swiftshader), and `R3D.setMode('on')` is set on both pages. Before every shot, `army/P195/shots/presets.json` and `presets-gif.json` log for host and guest: `PRESETS.current()` = `cinematic` (scale 2, view 2.5, particles 1.25) and `R3D.active()` = true (mode on, available). This repo has no `R11.tier()`; the 3D view is `R3D`. The pictures now match Phase 192's `army/P192/shots/sbs-*.jpg`: thatch, beams, cobbles, the 3D trees. Looked at, each one:

- `army/P195/shots/sbs-oak-crows-1.jpg` and `-2.jpg`: host left, guest right, in Oakhaven's lane, the guest standing a tile to the host's side, both screenshots taken at once. On both pages: the same crow, the same size, facing the same way, and the same walker by the barn. Each still waits for the crow to hop with both cameras in place (see below).
- `army/P195/shots/sbs-oak-crows-0.jpg`: the same crow on both, facing opposite ways. The log shows why. The crow last went almost straight along the guest's line of sight (`sin` of the angle 0.008), which is inside the dead zone both pages share, so the guest kept its earlier facing. Kept as an honest example.
- `army/P195/shots/scatter-both.gif`: 10 frames over 5.2 s. Host left, guest right, paired by the host moment each page was drawing (at most 0.2 s apart). Each page recorded its own 3D view right after drawing it, because `page.screenshot` takes about 1.5 s a page with the 3D view on. The world view is shown without the panel. The guest walks at a crow; the host sees the guest come into view and the crow fly up and away; the guest sees the same crow fly up over the house. Live state in `army/P195/shots/presets-gif.json`.

**One thing these pictures show that is the host's own behaviour, left as it is:** a crow turns only when it moves, as seen from the camera of the moment. If the host's camera jumps or turns, the host's crows keep their old facing. The guest's crows face the way they last went in the world, as seen from the guest's camera. With the two looking the same way they agree (the facing check, 133 of 133).

## What is open

- **The interest window (owner's decision).** Everything except the creatures is sent again only within 28 tiles of the guest, but Cinematic draws sprites out to about 34 tiles. Walkers and foes between 28 and 34 tiles away can stand still on the guest's screen. Widening the window costs link bytes.
- **Still each page's own, by design or as small things:** grass at its distance limit (by design), particles (embers, rain drops, smoke puffs and falling leaves, from each page's own dice), and `FLORA`'s own grass-sway clock.
- **Other modules loaded before sync19 that act only inside the game's `update`** (about forty wrap it, from `upgrades.js` to `ghost18.js`) do nothing on the guest. Their visible results reach the guest through the census where they are entities. Anything they draw without an entity is not reached. None was seen in Oakhaven, the Underhedge, the clearing or Whisper-Grove.
