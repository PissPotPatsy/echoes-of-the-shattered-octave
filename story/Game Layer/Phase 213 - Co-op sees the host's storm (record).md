# Phase 213: co-op sees the host's storm (record)

**Date:** 22 Dec 2026. **Branch:** `p213-coop-storm`.

**The ask.** The owner wrote on 22 Dec at 18:28 (`Rulings of 22 Dec 2026.md`, "In the evening"): "yeah if its a close strike it can be a column. I approve of everything else and yes that's fine. Bring co op up to speed then poceed". Phase 212's lightning was built for one player. In co-op the guest runs its own copy of the weather to draw the sky (`js/sync19.js` l.1252 to 1257), so host and guest saw flashes at different moments, of different bolts, and heard different thunder. A review in Phase 210 had already found this.

## What changed

- **The host's storm is the guest's.** A joined guest makes no flashes of its own. Each flash the host strikes goes to the guest by its number, so the guest sees the same flash:
  - cloud flash or ground strike;
  - the same distance and bearing;
  - the same strokes, the same branches and the same afterimage.

  The guest's thunder comes at the speed of sound from the moment the host's flash struck. It is panned the way the guest is facing, with the same bass, the shake and the birds going quiet.
- **How it travels.** The host's last 2.5 seconds of flashes ride on the snapshots it sends 15 times a second (`SYNC19.extend('storm')`), each as its number and how long ago it struck. The guest strikes each number it has not seen, set back by that age, so a flash that reaches it a tenth of a second late still keeps the host's time, and its thunder comes no later. A flash is a few bytes, and only while one is recent.
- **The guest's own weather holds its strokes.** The guest still runs its own weather, to draw the sky as the host has it (cloud, rain, darkness). When that weather would strike, the stroke is held, with no flash and no thunder. When the host's flash arrives, the sky's flash overlay is lit (`Weather.boltNow`).
- **Weather sound Off on the guest.** The guest hears the original thunder for the host's flash, as it would alone.
- **Leaving.** Once the guest leaves, its own storm strikes again. Joining again starts its list of seen flashes afresh.
- **Ruled, 18:28:** the close strike stays drawn as a column. Everything else in Phases 210 to 212 is approved:
  - 55 in 100 flashes in the cloud;
  - the leader slowed to a tenth of a second;
  - the afterimage, the bass and the thump, the shake;
  - one bird call in four in tune;
  - the bellows and the forge's loudness;
  - the bolt's blue-white colour;
  - the Reach's thunder not retuned;
  - the cloud base at 750 m.

## What the books say

Nothing about co-op, which is the game's own (Phase 19). The storms are the game's own too (Phase 210).

## How it works

- **`js/thunder210.js` (v3):**
  - `hosting()` and `guesting()` read `SYNC19`.
  - `strike(n, opt)`: while guesting, a stroke not from the host is counted (`held`) and answered as this module's, so `js/weather.js` sends no thunder of its own for it.
  - A stroke from the host (`opt.host`, `opt.ago`) is struck with its age taken off its start and off its thunder's delay. It lights the overlay (`Weather.boltNow`), and with Weather sound Off it sends the original thunder.
  - While hosting, each stroke is kept, the last eight.
  - `SYNC19.extend('storm', { host, guest })`: the host sends `[number, ms ago]` for its flashes of the last 2.5 s. The guest strikes those it has not seen (at most eight a snapshot, numbers checked as finite; the 64 latest kept). The list of seen numbers is cleared at each join.
- **`js/weather.js` (v37):** the flash overlay is lit by a stroke only when the guest does not follow the host (`guestLed()`). `boltNow()` lights it for the host's flash.
- Nothing draws from the game's random numbers. A bolt is made from its number alone (`make(n)`, hashed), so both sides draw the same one.

## Cost

- **On the wire:** a flash's number and age, about 12 bytes in the snapshot for 2.5 s after each flash; nothing otherwise.
- **On the guest:** the same bolt and thunder as the host's, and fewer of them than its own weather would have made, since its own are held.
- **The host:** one small list of eight numbers.

## Tests

`test/coopstorm213.test.js`: 2 checks in Node and 10 in two joined pages (the local relay of `test/sync19.test.js`).

In Node:
- the host's flashes ride the snapshots, and a guest makes none of its own;
- a guest's own weather lights no flash, and the host's does.

In the pages:
- alone, a player's own storm strikes as before;
- joined, the host leads the storm;
- a joined guest's own weather makes no flash and leaves no old thunder to sound;
- the guest sees the host's bolt: the same flash, distance and bearing;
- its thunder comes once, the near one, though every snapshot for 2.5 s carried the flash;
- no old thunder of the guest's own;
- a cloud flash reaches the guest too;
- with Weather sound Off the guest hears the original thunder for the host's flash;
- after leaving, the guest's own storm strikes again;
- no page errors.

SUITES_LINE

## Skills used

- `octave-phase-cycle`: the loop, the record, Vol VIII, the README and the ROADMAP.
- `tdd`: the co-op test written alongside the change, at the seam the player sees (the bolt and the thunder on each side).
- `code-review`: the two reviewers before the merge.

## The owner's open decisions

None of this phase's. Earlier ones still open are listed in the report.
