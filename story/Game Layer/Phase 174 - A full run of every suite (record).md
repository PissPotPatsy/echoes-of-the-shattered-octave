# Phase 174: a full run of every suite (record)

8 Dec 2026. Twelve phases were merged today (162 to 173), each run against the suites it could reach. This phase ran all 276 suites on main, two at a time, then ran every failure again alone on a quiet machine. Each failure that stayed red was also run on the code as it stood before Phase 162 (`4e53c391`), to tell what today's work broke from what was broken already. Skills used: octave-phase-cycle (is a red suite yours?), diagnosing-bugs.

## Result

- **253 of 276 were green** in the two-at-a-time run.
- **Of the 23 that were not:** 12 passed when run alone (9 load-sensitive timing and frame checks, and 3 the run did not reach before its time limit), 1 is fixed in the game (a missing French line), 7 are fixed in their tests, and 3 stay open, all red before Phase 162.

| Suite | What failed | Red before Phase 162? | Cause | Done |
|---|---|---|---|---|
| `story-i18n` | an English line in a French panel: "ceilings and beams, furniture in 3D, people who sit and come and go" | yes (Phase 160) | the Options row of the lived-in rooms had no French | **French added** (`tools/i18n/p160-lived.tsv`: "Pièces habitées"; "plafonds et poutres, meubles en 3D, des gens qui s'assoient, qui vont et viennent") |
| `horizon20` | the Chapel frame in the Original preset differs from a build without the module | **no: Phases 162 to 173** | the lived-in rooms are art, so they are on in Original too; their people come and go by each page's own clock, and Phase 162's window light follows the hour | the two-page comparison is made with the lived-in rooms off, as it already is for the painted people |
| `air11` | the heat haze checks, a different one each run | yes (Phase 156) | the game loop runs beside the test, and the refugees' camp (Phase 156) walks about behind the Deep Woods fire between two renders | the haze section draws only what stands still |
| `folk14` | the Boar's seating "moves nobody"; "nobody else moved" while Hetty serves; the two-page comparison | yes (Phase 160) | the lived-in rooms' own people come, fetch and go | those people and their cups are held out of folk14's own checks; the two-page comparison is made with the rooms off |
| `synod15` | "the tavern on day 7 has the same entities as a game without the module" | yes (Phase 160) | as above | both pages run with the lived-in rooms off |
| `relief` | "interiors without relief keep the flat renderer" (the Boar) | yes (Phase 160) | the Boar lived in has its own ceiling height and beams, which is relief | checked with the rooms off (flat) and on (relief), both as expected |
| `visual` | "revisit does not resurrect corpses" | yes | the living world's people and things (`_p148`) and Tobin's page (`_p154c`) are re-created on each visit by design; none is a corpse | the check leaves them out, as it already left out scenery |
| `own124` | the count of people who borrow a face | yes | Phase 160's seven sitters, and Phase 162's harbour hand and the chandler's buyer, borrow the townsfolk's faces | the count is 322, with the reason written beside it |
| `pixelhands110`, `hands109p`, `kit12`, `cinematic24`, `deepsky113`, `heights92`, `net19`, `screens`, `roads15`, `water`, `wheel140`, `willows146` | timing gates, a crashed page, a frame check, or not reached before the run's time limit | — | load on a two-core machine | **green alone** |

## Still open (all red before Phase 162)

- ~~**`deep16`**~~ **green since Phase 175:** the ducking worked all along. The test looked for its own wrapper on the music request, and the Canopy's music (Phase 146) wraps that request again on top and passes every call through. The test now asks for music under water and reads the volume that reaches the player (`Audio_.music.wantVolume`, a read-only getter added in `js/audio.js`).
- **`portraits`:** "pick never mutates G.flags or DLG". Red before Phase 162, and intermittent. `PORTRAITS.pick` and `FACES124.portrait` were read and are pure, nothing writes to the flags during the loop (checked with a proxy), and three later runs found no change. The cause is not found.
- **`sync19`:** in co-op, the guest receives 396 entities of the host's 404. The host has eight decorations the guest lacks (five reeds, a sign, a milestone `p84_mile`). Red before Phase 162 in a different form.

No game behaviour changed except the one French line.
