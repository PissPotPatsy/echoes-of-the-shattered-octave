# Phase 192: co-op sees what the host sees (record)

12 December 2026. Branch `p192-coop`. One module changed (`js/sync19.js`) and its suite (`test/sync19.test.js`); `index.html` (`sync19.js?v=9`) and `sw.js` rebuilt.

**The owner's ruling (12 Dec):** "in co op the other player should see exactly what the first player sees."

Skills used: **octave-phase-cycle** (the loop, verify, the standing rules) and **diagnosing-bugs** (for item 2: a red loop, minimised, ranked hypotheses, tagged instrumentation `[DEBUG-p192]` all removed, a regression test seen red before the fix, cleanup).

## 1. The guest's world is the host's

### What was wrong

A co-op guest entered every map through sync19's own copy of `loadMap`. That copy was taken when `js/sync19.js` loaded (script 113 of 281), so it held only the 52 modules loaded before it. **133 modules wrap `loadMap`, and 81 of them load after sync19**, so the guest never ran any of them. Among the 81: lived160 (the lived-in rooms, the chimneys on the houses), rooms178 (the scriptorium's open roof, desks and books), graves177, crash178, dress182, people148, life155, organum179, valley180 and the window glass of rooms162.

On main, measured host against guest with the same probe (`army/P192/compare.js`):

| Place | Host | Guest on main |
|---|---|---|
| The Boar & Dulcimer at noon | 51 things, 26 lived-in pieces | 37 things, not dressed |
| The Boar in the evening | 60, 17 drinkers sitting | 37, no drinkers |
| The scriptorium | 54; roof open, the sky in | 14; roof on, the room an indoor one |
| Oakhaven | the graveyard, chimneys on the houses | 9 graves and the 4 crow stands as bare stand-ins (no words when looked at) |

The census couldn't make up the difference. It can only carry things the guest can name from its own catalogue, so it can't carry 3D pieces with no picture or window glass. And the people the host's modules painted on arrival (seated pictures, region clothes) didn't exist on the guest.

### What changed (`js/sync19.js`)

1. **The guest enters through the same `loadMap` as the host:** the global one, with every wrapper in the same order. The host's state goes in first:
   - **Flags:** the host now sends its flags *ahead of* the welcome (`sync.flags` with `pre`), and the changed flags ahead of every map change.
   - **Clock, day and weather:** `sync.map` now carries them (its frame cap went from 512 to 4096 bytes, the size of the welcome's).
   - **Timing:** the host tells the guest about a new map on its next tick, so every module's wrapper on the host has finished first.
2. **Map-built things are numbered by the outermost `buildAllMaps`.** `libraries26.js` rebuilds the scriptorium in its own wrapper, after sync19's, so sync19 had numbered a map the game threw away. The guest's scriptorium then lost its 8 desks, 4 shelves and 2 cold hearths: the census could not find them, and the sweep removed them. The guest also numbers a map before entering it, as the host does.
3. **What the census can't name stays.** A 3D piece with no picture or a pane of glass is built by the guest's own entry from the same state, so the sweep leaves it.
4. **A person is claimed by who they are, not by their picture of the moment.** A sitter's picture flips between two seated frames on each page's own clock, so an exact-picture match missed them. A claimed person or thing now takes the host's picture when the host's changes (region clothes, seated frames).
5. **Things the guest built are let go, not thrown away, while the census is going over.** The census goes over in chunks cut at a size limit, nearest first, and two consecutive cuts can differ at the edge. The guest applied one with Oakhaven's far graves and then one without them, and threw its own graves away. graves177 lays its graves only when none are there, so the next census could only bring bare stand-ins. A thing the guest built itself is now hidden and released for the next claim, and swept if still unclaimed once the census is whole.
6. **The weather's look.** The guest held the host's rain but drew a bright, still sky. The look is drawn by `Weather.tick()`, which runs inside the game's own `update` (`js/upgrades.js`), and the guest doesn't run that update. The guest now ticks the weather itself. The state is the host's (a held sky is held), and with the weather model on (every preset) the tick follows the host's clock with no dice.
7. **A thing already where the host has it keeps its exact place.** The census sends positions in 1/32 of a tile. Overwriting the guest's Kestrel with the rounded place moved her a hair, so crash178 laid the Deep Woods' crash again from there. After main's Phase 190 (merged here), deepwoods190's classic bake of the torn earth then came out slightly different: 1,595,846 texels to the host's 1,596,535, with different relief. Now the two bakes are identical (the same cells, texels and relief, baked once on each page).

### Verified: host against guest, place by place

Same probe, after the changes. The probe counts the guest's things the host doesn't have, matched by kind, picture and id within 0.75 tiles. It also counts bare stand-ins and compares cells, relief (`verts`, `lvls`), the roof and window plan (EAVES78) and the weather.

| Place | Host | Guest | Different | Bare stand-ins |
|---|---|---|---|---|
| The Boar at noon | 51, 26 pieces | 51, 26 pieces | 0 | 0 |
| The Boar in the evening | 60 | 60 | 0 (6 drinkers on the move) | 0 |
| Oakhaven | 406 | 406 | only walkers a step apart (the two pages are read about a second apart), and the crows | 4 (crows) |
| The scriptorium | 54, 6 pieces, roof open | 54, the same | 0 | 0 |
| Oakhaven's chapel | 33, 16 pieces | 33, 16 pieces | 0 | 0 |
| Oakhaven in rain | 406 | 406 | walkers, crows; weather the same | 4 (crows) |
| The Deep Woods (the crash) | 408, the scar laid | 408, the same scar and relief | crows; 4 grass tufts at the grass's distance limit (`flora.js` hides tufts by each page's own camera) | 3 (crows) |
| Oakhaven at night | 404, lit windows | 404, the same windows | walkers, crows | 7 (crows) |

The suite now checks the tavern by count (58 for the host's 58; Phase 185 had 54 against 58) and by its lived-in dressing (26 pieces, 17 things, 23 seats, the same mesh on both).

**The Chapel during a service, and the Valley in rain, can't be seen in co-op.** They are in two extras, the Organum and the Valley, and PARTNER refuses a guest while the host is in any extra (`js/partner19.js:273`, `host-in-extra`, since Phase 19). Oakhaven's own chapel and Oakhaven in rain were checked instead. Whether co-op should reach the extras is a question for the owner (below).

### Pictures (Cinematic, the 3D renderer on, the guest placed at the host's camera; host left, guest right)

Looked at, each one: `army/P192/shots/sbs-crash190-classic.jpg` (the classic view, after the merge), `sbs-boar-evening.jpg`, `sbs-scriptorium.jpg`, `sbs-oakhaven-rain.jpg`, `sbs-oakhaven-night.jpg`, `sbs-crash.jpg`, `sbs-tavern-noon.jpg`, `sbs-oakhaven.jpg`, `sbs-chapel.jpg`.

- **The Boar:** the same black beams, hush-lamps, felt tables and drinkers.
- **The scriptorium:** the same open roof, rafters, desks and books.
- **Oakhaven in rain:** the same dark sky, slanting rain and "rain · wind".
- **Oakhaven at night:** the same lit window.
- **The crash site:** the same hull, stakes and boards.
- **What differs:** the drifting embers (particles), and walkers a step apart. In the scriptorium the host's picture shows the guest's own figure at the edge, because the probe stands the guest at the host's camera.

## 2. The co-op headcount

### The loop

`army/P192/loop_fresh.js`: each round opens fresh host and guest pages in one browser and repeats the suite's setup (the guest in its own tavern, the host in Oakhaven with the foes hidden). Between rounds it varies the delay on the guest's messages, which carry its acknowledgements (0, 40, 90, 160 or 250 ms, with jitter), and whether `Math.random` is seeded. It compares at the moment the census is acknowledged whole, as the suite does, and again 2.5 s later.

- **Leaving and re-entering a map, or parting and rejoining in the same pages** (`loop_headcount.js`): 20 rounds, none red. Those aren't the suite's moment.
- **Fresh pages, the suite's join:** red in **2 of 8** rounds, and again in 1 of 8. Each time the guest had 410 (or 409) to the host's 405, 5 (or 4) more and all visible. Exactly Phase 185's symptom.

**Which code that was.** Those red runs were served from another team's worktree (`p193-diag`). Port 4193 was already theirs, so my own server on it never started, and I only found out afterwards. Its `sync19.js` was byte-identical to main's (checked by md5). Its only other difference from main is six lines of `net19.js` in the PeerJS link, which the loopback relay never touches.

**On a clean main worktree** (port 41921, checked as mine) the same loop was green: **0 of 12** rounds, then **0 of 8** with the guest's CPU throttled four times. The rate follows how busy the machine is: Phase 185's suite runs met it one in four, and these runs met it 3 in 16 and then 0 in 20. **The deterministic proof of the fault is the regression test below**, red before the fix and green after.

### What the extras were

**None of them was a thing the host had removed.** None carried a host number. A lost removal, a snapshot built on a stale base, and a removal outside the 28-tile window would each have left a host-numbered thing on the guest, so all three were ruled out by the first red round. A census not complete would show things missing, not extra.

They were the guest's own things, traced with a tagged hook on every push into the guest's map (`[DEBUG-p192]`, removed):

- **4 chimney stacks**, where the guest's own `firesmoke.js` had put them. On the host, lived160's `loadMap` wrapper had moved the same 4 stacks onto the houses, about 2 tiles away. The guest never ran that wrapper, so the census couldn't claim its stacks. It made bare copies of the host's ones (`sync19.js`, the stand-in push), and the guest's own stayed alongside.
- **1 traveller (`p155_fisher`)**, put down again by the guest's own life155 tick after it entered.

### Why only one run in four

The guest removes leftover things like these in its sweep, which ran every 12 *frames*. A guest that has just built the whole world draws few frames, so its sweep could come after the moment the host saw a whole census acknowledged. That is the moment the suite counts.

### In plain words

The guest briefly kept some of its own things that it hadn't matched up with the host's. It cleared them out on a timer counted in frames, and a slow guest's timer hadn't gone off yet when the count was taken.

### The fix

- **The guest sweeps the moment it applies the snapshot that completes the census** (the host marks it `c: 1`). When the host sees that snapshot acknowledged, the guest's copy holds nothing unclaimed that the host could name, however few frames the guest draws.
- **Things the guest puts down later get adopted.** lived160's people sit down on each page's own first tick, after the census, and on the evening Boar they had become 17 bare stand-ins. Now a person or moving thing the guest puts down later takes its stand-in's place: the same person by id, or the nearest same thing within 1.5 tiles.
- **Item 1 removes the main source.** The guest now runs lived160's wrapper too, so its chimneys stand where the host's do.

**A second fault found on the way, and fixed.** If one of the guest's own things stands for a host thing and a guest module then takes it away (smalllife clears its crows when the look changes, lived160 undresses a room), the host's thing was gone from the guest for good: the host sends a row again only when it changes. Probe `army/P192/probe_takeaway.js` proves it in the tavern: with the fix the host's dealer was shown again, without it he stayed gone. Each sweep now forgets a host number whose stand-in is no longer in the map, and the next snapshot shows it again.

### The regression tests (`test/sync19.test.js`)

- **The census check:** a module of the guest's page puts down a barrel the host doesn't have as the guest enters the tavern. At the moment the guest applies the snapshot that completes the census, nothing the host could name may be left unclaimed. This is recorded on the guest's own `snap` event, so frame rate plays no part.
  - **Red before the fix:** the barrel and 17 of the guest's own sitters unclaimed.
  - **Green after.**
- **The take-away check:** a guest module takes away one of its own things that stands for a host thing, and the host's thing must be shown again. This was red without the fix (the probe above).
- **The tavern by its lived-in dressing**, host against guest.
- **One check reworded:** "the guest refuses entities it cannot name". It compared the guest's whole count before and after a hostile snapshot. The guest's own world lives now (its crows are scattered again after the suite's change of look just before), so its count can settle in that time. It now checks that none of the hostile rows became a thing, and that each was refused.

### Loop afterwards

The fresh-page loop on the branch: **0 of 12** rounds differ (the same lags, unseeded).

## Suites

Each run one at a time, through `/home/claude/one-browser.sh`, on port 4192.

**Before the merge of main** (branch at `746d94cd`):

| Suite | Result |
|---|---|
| `sync19` | green **5 times in a row** (60 checks each) |
| `together19` | green (32) |
| `net19` | green; it did not time out this time (it is another team's, and load-sensitive) |
| `lived160` | green (30) |
| `rooms178` | green (66) |
| `graves177` | green (18) |
| `dress182` | green (18) |
| `saves167` | green (9) |
| `order158` | green (12) |
| `story-i18n` | green |
| `mast123` | green |
| the headcount loop | 0 of 12 rounds differ |

**After merging main (Phase 190, `1bf28edf`) and the Kestrel fix:** `sync19` green **3 times in a row** (60 checks each), `together19` green (32), `net19` green, and the Deep Woods' classic bake identical on both pages.

**After merging main again (Phase 193, `1a83fb69`):** `net19` green (54 checks), `sync19` green (60). In all, sync19 was green 9 times running across the three states of the branch.

Merging main conflicted in `sw.js` (rebuilt), in `index.html`'s script versions (the highest of each kept: `net19.js?v=7`, `sync19.js?v=10`), and in Vol VIII (both phases' entries kept, newest first). `merge-pairs` and `precache` were re-run, `mast123.js` is still the last script. No new player-facing text, so no French was needed.

## What is open

- **Co-op in the extras (owner's decision).** The Organum and the Valley can't be shared: PARTNER refuses a guest while the host is in an extra. Sharing them would mean carrying the extra's own session and maps to the guest.
- **Crows and rats (`smalllife.js`) are each page's own.** They are scattered by the page's own dice, seeded by how many maps that page has entered, kept 6 tiles from that page's camera, and scaled by its graphics density. On the guest the host's critters show as plain stand-ins in the host's places, with no pecking frames and no look text. Making them match would mean carrying the host's critter seed and placement.
- **Grass at its distance limit** (`flora.js`) is hidden by each page's own camera, which is right for each viewer.
- **Beyond 28 tiles** the host sends new things only when the guest comes near (the interest window, by design). A whole-map count can differ for that reason alone, for example after the host's crows are scattered again on the far side of the map.
- **I briefly stopped another team's server.** While cleaning up I stopped the server on port 4193, thinking it was my clean-main one. It was serving `worktrees/p193-diag`, and I restarted it there within about a minute.
- **The guest runs every module's map entry, but not the game's own `update`.** That update is the world's simulation (foes, the law, quests), which is the host's. The weather's look is the one piece of it the guest now draws itself. Anything else drawn only from inside that update would still be missing; none was seen in the eight places checked.
