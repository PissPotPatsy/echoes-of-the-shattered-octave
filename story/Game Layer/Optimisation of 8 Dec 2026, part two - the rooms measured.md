# Optimisation of 8 Dec 2026, part two: the rooms measured (Phase 173)

Phases 162 to 168 put shaped ceilings, windows with the day coming through them, the graves and the Pure Note indoors into the game after the morning's optimisation pass. This pass asks one question: did they make the game slower? Skills used: octave-optimisation-pass, tuner-performance-audit and diagnosing-bugs (each guess tested before believing it).

**The answer is no.** Nothing was changed, because nothing found was both worth changing and safe to change. This record keeps the numbers, so the next pass starts from them.

## 1. The measurement

`tools/dev/speed.js` was run with the processor slowed four times (standing for the phone) and 15 seconds' settling, then 5 seconds profiled. It covered the classic and 3D views at Medium, in five places: the Boar (`tavern`), Oakhaven, Wethercombe (`combe`, 2,269 entities), Whisper-Grove and the Cantabile harbour. The figures below are the profiler's milliseconds of processor time over each run (about 6 seconds busy), not frame rates, which swing on this machine.

## 2. What was found, by size

| What | Where | Share | Why |
|---|---|---|---|
| the classic view's floor, wall and ceiling casters (`engine.js` surf, csurf, render, riser) | everywhere, classic | 30–45% | the picture itself; tuned in four earlier passes |
| painting a person's new pose (`paintfolk76.js` render) | the Boar 19%, Oakhaven and the Grove 9–10%, 3D 3% | | **warm-up, not repeated work.** In the Boar, 66 new pictures in 8 seconds, each painted once and none twice, with 176 in a store of 420. In the 3D harbour, 17 in 10 seconds, none twice. These are poses seen for the first time as people walk in and sit. The cost falls away as the store fills. |
| rigging a new kind of person (`bestiary20b.js` inpaint, paintOut) | the Boar, 6% | | once per kind of person per session, when someone new walks in |
| `solidAt`, asked by every mover twice a step | the Grove 4% (254 ms of 6,035), Oakhaven 2% | | 104 asks a frame, each walking all 276 entities, of which 100 are solid |
| **the new rooms** (`lived160`, `rooms162`–`165`, `famine168`) | | **0.3% at most** | `lived160` 18.7 ms of 6,915 in the 3D Boar; the rest too small to appear. The windows' daylight is recomputed four times a second, not every frame. |

## 3. Looked at and left alone

- **`solidAt`'s walk over every entity.** The only way to make it cheaper is to remember which entities are solid between asks, and several modules turn `solid` on and off during a step (seating, doors, the lived-in rooms). A remembered list could give a different answer from the live one. The owner prefers correct to clever, and the cost is 4% in the busiest place.
- **The painted people.** No store thrashing was found in either view, so a larger store would change nothing. On a phone with 4 GB or less the store is 220 pictures; the Boar used 176 in its first half-minute. **Next:** worth measuring on the owner's phone after a few minutes in Oakhaven.
- **The 3D view's "(program)" time and `getBufferSubData`.** This is the processor standing in for a graphics chip (swiftshader). It is not what a real device pays.

## 4. What was changed

Nothing in the game. This record, a line in Vol VIII and the ROADMAP note.

## 5. Next, by what it would give

1. **The owner's phone:** a few minutes in Oakhaven and the Boar with the 3D view on, to see whether the 220-picture store holds (the one thing this machine cannot tell).
2. **`solidAt`:** only with a design that keeps the live answer. One option is a per-step list rebuilt whenever any `solid`, `hidden` or `dead` is written, which would need a setter on entities. That is a larger change, for about 4%.
3. **The classic casters:** no new idea since the 8 Dec pass.
