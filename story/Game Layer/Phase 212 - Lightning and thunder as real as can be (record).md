# Phase 212: lightning and thunder as real as can be (record)

**Date:** 22 Dec 2026. **Branch:** `p212-storm`.

**The ask.** The owner wrote on 22 Dec at 11:03, of Phase 210's lightning (`Rulings of 22 Dec 2026.md`, "Later the same day"): "that's fine. make them look an react as closely to realistic as possible. The closer the thunder is the louder it is.  QAdd bass to the boom." Phase 210's distances and how often a strike is close stand ("that's fine").

## What changed

**How a flash looks** (both views, unless marked):
- **Most flashes stay in the cloud**, as in a real storm: 55 in 100 [PROPOSED]. The cloud is lit from inside in a slow ripple of three to seven pulses. Two in five of these show a faint channel crawling along the cloud base and forking as it goes [PROPOSED]. Their thunder is a long low roll that comes from up in the cloud (2.5 km up [PROPOSED]), so it is later and softer than a ground strike's at the same distance.
- **A ground strike comes down as one does:**
  - a faint stepped leader feels its way down from the cloud, branching, in a tenth of a second (the real one takes about 30 ms; slowed a little so it can be seen);
  - the return stroke lights the whole channel and its branches at once;
  - the later strokes (up to three more) come down the main channel alone, because the branches are lit by the first stroke only;
  - in one flash in four a continuing current holds the channel lit a fifth of a second longer [PROPOSED; real storms: about a third to a half of ground flashes].

  The channel has thirty legs, zigzagging at two sizes, with two to five branches and sometimes a twig: 34 to 48 segments, 48 being the 3D view's cap (up from 32).
- **The cloud round the bolt's top is lit** by its flash, most for a cloud flash (the 3D view only; in the classic view's coarse steps of light the patch showed as a disc).
- **The eye's afterimage.** A strike within 1.2 km leaves a faint line where the channel was, held about a second and a half, as a bright line does in the eye. It is not shown with Reduce motion or No flashes. [PROPOSED] (The books speak of the courier Quill, Jory Quill of Book Four, as "made of light the colour of a lightning-strike afterimage", Book One, `21 Ten Heartbeats.md` l.134.)

**How it sounds:**
- **The closer, the louder.** Thunder is about 4.8 dB quieter each time the distance doubles [PROPOSED; sound from a point falls about 6 dB, a long channel less]: at Normal, 2.35 on the bus at 300 m and 0.25 at 5 km, 19.5 dB apart. Phase 210's law fell only 11.8 dB over the same span, flattening out close in. Measured whole (below, 0.38 to 3.75 km, bass included), a close strike is about 3 dB louder than in Phase 210, and the gap from nearest to farthest is 11 to 16 dB, against 7 dB before.
- **Bass under the boom.**
  - a shelf under 120 Hz: +10.6 dB at 300 m, +5 dB far;
  - a sub-bass rumble of noise under 70 Hz, shaped like the thunder (sharp close, slow far);
  - within 2 km, a falling thump from 58 to 30 Hz at the boom, the harder the closer.

  The rumble and the thump run through a gentle saturation, so a phone's small speaker, which cannot play 40 Hz, hears their harmonics as bass. They join the thunder after the shelf, not through it [PROPOSED: the amounts]. Measured, a close strike has 8 dB more under 120 Hz than in Phase 210.
- **Far thunder rolls lower and longer:** played at 86 to 94% speed, against 96 to 104% close.
- **One limiter and a soft ceiling** take all thunder, so the loudest close strike never clips. The limiter acts only above −2 dB (ratio 20), so it does not flatten the distance. Measured, the loudest peak is −0.8 dB (0.92).

**How the world reacts** to a ground strike within 1.5 km, when its thunder arrives (heard or not: muted or with Weather sound Off too; not if you have left the map or paused):
- the ground shakes a little underfoot (not with Reduce motion, not indoors);
- the birds go quiet (30 s within 800 m, 15 s further).

## What the books say

- **No thunderstorm.** The books have storms (Book Two, Part One Ch4-7 l.1197; Vol II l.239) but none with thunder or lightning (Phase 210's record), so the realism is the world's own physics.
- **The afterimage.** Book One, "21 Ten Heartbeats" (l.134) describes Jory Quill as "made of light the colour of a lightning-strike afterimage". The afterimage drawn here is that eye's effect, in keeping with it.
- **Thunder in the Reach** is still not retuned (Phase 210, unanswered by the owner).

## The figures

`/home/claude/p206/t210/loud.js` (kept outside the repo) renders each bolt's thunder offline in the page: an `OfflineAudioContext` at 48 kHz, 10 s from the strike, Weather sound Normal, outdoors, facing the bolt. It measures:
- the peak of either channel;
- the loudest 100 ms (RMS of the mid signal, in dBFS);
- the RMS under 120 Hz over the whole 10 s (a one-pole low-pass at 120 Hz; leading silence included, so far bolts read lower).

"Before" is the Phase 210 code on main (merge 1d06265), "after" this branch with the reviewers' fixes. Each run picks its own take of the thunder's kind, and the takes are not forced to match, so a single row moves by the take: bolt 2's "under 120 Hz" is lower after because it drew the duller mid take. Read the near and far ends.

| Bolt | Distance | Loudest 100 ms, before | after | Under 120 Hz, before | after | Peak after |
|---|---|---|---|---|---|---|
| 60 | 0.38 km | −8.2 dB | −5.0 dB | −19.6 dB | −11.3 dB | −0.8 dB |
| 17 | 0.42 km | −8.2 | −5.2 | −19.7 | −11.9 | −0.8 |
| 2 | 1.43 km | −10.9 | −16.6 | −23.2 | −34.0 | −5.9 |
| 25 | 1.54 km | −13.6 | −11.1 | −33.2 | −22.6 | −3.6 |
| 37 | 3.10 km | −14.0 | −18.3 | −30.7 | −33.9 | −9.3 |
| 6 | 3.75 km | −15.0 | −20.8 | −32.1 | −35.5 | −12.7 |

Nearest to farthest, the loudest 100 ms spread 6.8 dB before and 15.8 dB after. Two cloud flashes after: bolt 10 (2.1 km, its thunder from 3.3 km) is −21.4 dB; bolt 12 (0.34 km, from 2.5 km) is −23.3 dB. The test renders bolts 60 and 6 the same way and found 11.3 dB between them, with the peak 0.92.

## How it works

- **`js/thunder210.js` (v2):**
  - `make(n)` gives each flash its kind (`cg` or `ic`), its strokes, the continuing current, the channel with each segment's depth (for the leader) and whether it is the main channel, and `far` (where the thunder comes from).
  - `segWeight` gives each segment's light at any moment: the leader's reach, the first stroke's branches, the later strokes' main channel.
  - `afterimage()` and `cloudGlow()`.
  - `loudAt` and `bassDb`.
  - `bass()` makes the sub rumble and the thump; `bus()` is the shared limiter and ceiling; `react()` is the shake and the hush.
- **`js/light21.js` (v22):** the sky shader takes 48 segments, and draws the cloud glow (uniform `uL21BoltB.w`) round the top before the box test.
- Nothing draws from the game's random numbers (the thunder's own stream, `rnd`, is its own).

## Cost

- **Memory:** a 4 s brown-noise buffer, made once (about 0.75 MB at 48 kHz).
- **The 3D view:** while a bolt shows, the loop is up to 48 segments instead of 32, and only inside the bolt's box. The cloud glow is a few operations for each sky pixel, only during a flash.
- **The classic view:** unchanged.
- **The thunder:** two filters, a gain, a pan, a sub source and two filters, an oscillator, and two wave-shapers per thunder, all freed when it ends.

## Tests

`test/thunder210.test.js` now has 36 checks in Node and 16 in a page.

In Node:
- most flashes stay in the cloud;
- one ground strike in seven is close;
- 30 legs and branches;
- the first stroke after the leader;
- unbroken to the ground;
- the cloud flashes' strokes, crawl and height;
- brighter nearer;
- wider within 900 m;
- louder nearer by more than 18 dB;
- bass more nearer;
- the leader halfway shows the top and not the foot;
- the branches lit by the first stroke only;
- thunder at the speed of sound from the ground or from the cloud;
- the leader's faint flicker, the stroke's flash, gone in two seconds;
- the cloud glow;
- the afterimage, and none with Reduce motion or No flashes or after a farther strike;
- No flashes steady;
- switched off.

In a page:
- the classic and 3D views draw it;
- no draws;
- a close strike's thunder: when it comes, near, recorded, with its crack;
- the thump and +10.5 dB of bass, and louder than Phase 210 ever was;
- rendered whole offline: never past full scale, and a close strike more than 10 dB louder than a far one;
- the shake and the hush;
- panning;
- a storm's own strokes;
- Weather sound Off;
- Original;
- no errors.

These suites were run in a browser against this branch, all green: thunder210 (52), light21 (21), gpu18 (20), deepsky113 (19), skies14 (51), weather183 (36), weather (2), spatial-audio (42), ambience208 (49), fp-feel (12), motion10 (7), access (47), presets (7), order158 (12), cinema14 (12), canopy146 (31), sky (8) and synod15 (1). The first five were run again after the reviewers' fixes. gpu18 went red once while other work shared the machine, on the vault's frames, which this phase does not touch, and was green alone, as in Phase 210. skies14's aurora timing check went red once, also green when run again: a timing check, noisy on a shared machine, of the aurora, which this phase does not touch.

## Skills used

- `octave-phase-cycle`: the phase loop.
- `tdd`: the seams `make`, `segWeight`, `loudAt`, `bassDb`, `afterimage`, `cloudGlow`, `stats` and the offline render.
- `motion-design`: the leader, the strokes, the continuing current, the afterimage's fade.
- `code-review`: two reviewers. Their findings are fixed:
  - the bass no longer goes through the shelf twice;
  - the limiter no longer flattens the distance;
  - the afterimage fades out rather than stopping;
  - the world reacts when muted too;
  - the cloud glow is centred on the top;
  - the brown noise is made ahead of time;
  - the figures and claims here.

## The owner's to judge

- 55 flashes in 100 in the cloud.
- The leader slowed to a tenth of a second so it can be seen.
- The afterimage.
- The amount of bass, and the thump. On a phone they come through as harmonics.
- The shake underfoot within 1.5 km.
