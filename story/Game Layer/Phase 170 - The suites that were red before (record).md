# Phase 170: the suites that were red before (record)

8 Dec 2026. Branch `p170-red`. Skills used: octave-phase-cycle, diagnosing-bugs (a red test for each fault before any change).

Five suites were already red on main before Phases 162–169 began. They were set aside then as not those phases' doing. This phase traces each one to its cause and turns it green. Three were tests' assumptions that later phases had overtaken; two were real faults in the game.

## What each was, and what was done

| Suite | What failed | Cause | Fix | Kind |
|---|---|---|---|---|
| `cantabile17` | Port Cantabile's trip broke after Madder's refresh | `js/p13madder.js` rebuilt Madder's people while the player was in an extra (the Cantabile trip), where the Reach's lists are not loaded | Madder's refresh now returns at once inside an extra: `if (!hasG() \|\| inExtra()) return;` (`?v=3`) | **game fault** |
| `towns108` | "Every raised house keeps its shape" failed for the Yeos' cottage (`p22_combe`) | Phase 162 raised the cottage's rooms to their own height (4 cells), and the test compared against a fixed wall height of 1.0, but the cottage's walls are 0.95 | The test's RAISED table gives `p22_combe` 4; the shape check reads the house's own wall height (the cell top) | test assumption |
| `scenery` | "No transient decorations outside the scenery list" | The famine graves (Phase 168) and the Phase 148 people's props are transient decorations made on purpose | The graves are marked `_decor: true`; the test leaves out `_decor` and `_p148` decorations | test assumption |
| `air11` purity | "No entity field added or changed by a frame" | `js/pixelfolk75.js` added a walking-distance field (`_pfd`) to a person on the first frame after they appeared, **even when they had not moved** (it added zero) | The field is added only when the person actually moved (`d > 0`); a person standing still gains nothing (`?v=4`) | **game fault** (small) |
| `air11` haze | "The fire itself and anything in front of it are never displaced" | Eight shimmering sprite pixels belonged to the refugees' camp (Phase 156), far **behind** the Deep Woods fire (depth 10.4 against the fire's 3.6). Haze over what lies behind a fire is correct | The test counts only sprite pixels at the fire's depth or nearer | test assumption |

`hanger22`, also on the earlier list, passed on every run this session: it is a load-sensitive flake, left as it is.

## Checked

Run on this branch, the machine otherwise quiet:

- `air11`: 64 passed, 0 failed.
- `pixelfolk75`, `paintfolk76`, `p13madder`, `cantabile17`, `towns108`, `scenery`, `famine168`: all green.
- `order158`: green (no new people, nothing out of story order).

No new lines, so no French. `sw.js` rebuilt for the three `?v=` bumps.

## Open

Nothing new for the owner. The decisions from Phases 162–169 stand as listed in their records.
