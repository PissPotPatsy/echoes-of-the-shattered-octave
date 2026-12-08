# Phase 164: Book Three's rooms, lived in: Redoubt Zero and Null-Watch (record)

Built 8 Dec 2026, while the owner slept, under the standing rules: rooms lived in, the story in order, French, Vol VIII, pictures, merge after CI. The code is `js/rooms164.js` (ROOMS164, data for js/lived160.js and js/rooms162.js). Test: `test/rooms164.test.js`. French: `tools/i18n/p164-rooms.tsv`. Pictures: `screenshots/p164/`.

**Skills used:** octave-phase-cycle (solo); octave-lived-rooms.

## Where this sits in the story

After Book Two's rooms come the Watch on the Wall and the garrison at Redoubt Zero on the Maw's lip, as of Harvestmonth 419 (js/rift100.js, js/redoubt114.js). Only their own people are there; nobody from the Kestrel.

**Canon:**
- "He had drunk in the taverns of Redoubt Zero, where the dead don't rot." (Book One, 1367)
- "Every legionnaire wears lead." (Series Bible, 229)
- Battery Six is "a round room of obsidian at the top of Tower Six" (Book Three, Part One, ch. 3; js/battery147.js).
- The Redoubt is "a squat round tower of obsidian and lead" (Phase 114, ruled).
- Looking at the Maw is "forgetting that you were looking" (Vol II, 406).

## The rooms

Heights, hours and the lead shutters are [PROPOSED]; people are 1.0 tall.

| Room | Ceiling | Windows | People |
|---|---|---|---|
| The taverns, the Tally and the Lead Cup (`p114_taverns`) | flat, black beams, 1.3 | shuttered in lead, no light | See below |
| The guard-room under the Redoubt (`p114_guard`) | an obsidian vault banded in lead, 1.25 / 1.7 | shuttered in lead | As Phase 114 and Phase 148 left it |
| The north and south barracks (`p151_rzb_n`, `p151_rzb_s`) | flat, black beams, 1.3 | shuttered in lead | As Phase 151 left them; the iron stoves now lit, banked low |
| The old garrison's store (`p113_stores`) | an obsidian vault, 1.15 / 1.55 | none: it is deep in the Wall | The quartermaster's cot as Phase 113 left it |
| Battery Six (`p147_battery`) | an obsidian vault banded in lead, 1.45 / 2.2 | open to the day; "The battery is open to the east" (Phase 147) | As Phase 147 left it |
| The Talking Halls (`p100_halls`) | flat, black beams, 1.5 | shuttered in lead | As Phase 100 left them |
| The long bunk-halls (`p151_halls`) | flat, black beams, 1.35 | shuttered in lead | As Phase 151 left them |

**The taverns' people:**
- The off-duty troopers Phase 148 stood about the tables now sit to them on stools, a tankard each.
- They come and go round the clock, because the Redoubt keeps no night: about 1.8 h each, three tables in four taken.
- They keep Phase 148's id, talk and looks.
- The three at the Tally's counter still stand there.
- Forty-Four keeps his table, with a cup now in front of him ("a cup in front of him", Phase 114), and the trooper who talks about him stays.

## Changes to js/rooms162.js and js/lived160.js

- **`shutters`.** A blackout room can still have windows cut by its means, shuttered in lead (grey, no light). Each gets its own look-at line.
- **A lit window-lamp is never adopted as a window.** Phase 100's passage lights are `p100_window` sprites with light of their own; they stay lamps.
- **People come in by the door from which they can reach their seat** (`entryFor` in js/lived160.js). The Tally and the Lead Cup are two rooms, each with its own door. Before, everyone came in by the spawn's door, and the Lead Cup's seats could not be reached.
- **A superseded person can be matched by talk set as well as id and area.** This keeps the trooper who talks about Forty-Four.
- **Obsidian** is a vault finish, with lead bands for ribs.

## Lines

One: the lead shutter's look.

## Tests and suites

**rooms164 (13 checks):**
- every room dressed;
- the Redoubt's and the Wall's windows lead-shuttered with no light, and the store with none;
- Battery Six open to the day;
- the vaults under the cells' ceiling;
- the taverns seated with tankards at noon and at three in the morning, the counter standing, Forty-Four and his talker kept;
- the stoves lit;
- with the switch off, the taverns as Phase 148 left them;
- French, no flags, no page errors.

**Run:** see the PR.

## Open for the owner

- Lead shutters at the Redoubt and in the Wall, or windows that show the not-colour (with the Maw's forgetting)?
- The taverns round the clock.
- The heights.
- A trooper seated right by a lantern shows over-bright under the 3D renderer: a lamp's light on a near sprite, older than this phase.
