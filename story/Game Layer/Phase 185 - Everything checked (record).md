# Phase 185: everything checked (record)

9 to 12 December 2026. The owner, 8 Dec: "use all available skills and go back over everything we have and make sure its working perfect". Every suite was run, every failure was triaged, the standing rules were checked across the game, and the faults found were fixed where the cause was clear.

Skills used:
- **octave-phase-cycle**: §4 Verify was the procedure (full run, triage, "is a red suite yours?" on a clean main worktree, load-sensitive suites rerun alone);
- **diagnosing-bugs**: a red-capable loop for every real failure (the suite itself or a probe), then hypotheses, instrumentation (`[DEBUG-p185]`, all removed), and `git bisect run` over main's merges four times (creatures, sol149, air11, far14);
- **tdd**: the regression test first, seen red, then the fix (paint185, the sync19 lineage check, folk20, creatures, longnight17);
- **edge-case-enumeration**: for the new systems of 8 Dec (below);
- **testing-strategy**: which suites a change reaches, which to rerun after each merge of main.

## How it was run

- **First run, 9 Dec, on main as it stood after PRs #66 to #79 (`a18b6f83`):** 283 suites (the 282 of the repository and the new `paint185`), two at a time through `tools/dev/browser.sh`. 260 green. Every failure was run again alone.
- **Main then moved five times** (#80 to #86: the scriptorium's crash site, the review's faults, Book One, the optimisations of 9 and 12 Dec, the weather). The machine also restarted three times; the runner was resumed each time from the last suite with a result.
- **Second run, 12 Dec, on the branch with main merged (#83 to #85, then #86 during the run):** all 287 suites, **one browser at a time** (the machine kills a browser when memory runs short: `kit12` crashed beside a second one). 266 green; 281 green at the end. Then every red suite, and every suite a later fix could reach that had run before it, was run again alone (69 suites), with every probe and bisection holding both browser slots (`excl.sh`) so nothing ran beside it.
- `r11core` and `r11look`, named in the brief and in `HANDOVER.md`, do not exist in this repository; there was nothing to run.

## Every suite

**287 suites: 266 green on the one-at-a-time run of 12 Dec, 281 green at the end; 6 red, each triaged below.** "Again, alone" is the rerun of 12 Dec, one browser on the machine (blank: green the first time and not reached by a later fix). Bold notes are faults found and fixed, or still open.

| Suite | One at a time (12 Dec) | Again, alone | Note |
|---|---|---|---|
| `access` | green |  |  |
| `air11` | **red** | green | **the painted folk held out of the two-page frames** (red since #86; test taught) |
| `air93` | green |  |  |
| `aldric63` | green |  |  |
| `anchorage94` | green | green |  |
| `antler85` | green | green |  |
| `arms12` | green |  |  |
| `artorder` | green |  |  |
| `ash50` | green |  |  |
| `audit54` | green |  |  |
| `battery147` | green |  |  |
| `bearings82b` | green |  |  |
| `bell69` | green |  |  |
| `bestiary20a` | green | green |  |
| `bestiary20b` | green | green |  |
| `blacksquare96` | green | green |  |
| `boar48` | green |  |  |
| `body21` | green |  |  |
| `books` | green |  |  |
| `boots125` | green | green |  |
| `bore129` | green |  |  |
| `build135` | green |  |  |
| `calendar11` | green |  |  |
| `callings126` | green | green |  |
| `callings127` | green | green |  |
| `callings127b` | green |  |  |
| `canon32` | green | green |  |
| `canopy146` | green |  |  |
| `cantabile17` | green | green |  |
| `card21` | green |  |  |
| `cargo56` | green |  |  |
| `church55` | green |  |  |
| `cinema14` | green | green |  |
| `cinematic24` | **red** | green | a timing check under load |
| `cliffs96` | green | green |  |
| `companion-talk` | green | green |  |
| `companions` | green |  |  |
| `compass97` | green |  |  |
| `cordon146` | green |  |  |
| `couriers` | **red** | green | the day-turnover flake (Phase 174) |
| `cover105` | green | green |  |
| `crash178` | green | green |  |
| `creature-life` | green |  |  |
| `creatures` | **red** | green | **the mist drifted by the wall clock** (red since #85; fixed in `js/weather.js`) |
| `customsong` | green |  |  |
| `cutter68` | green |  |  |
| `daily18` | green |  |  |
| `deep16` | green | green |  |
| `deepsky113` | **red** | green | the cost gate under load |
| `desktop` | green |  |  |
| `doors` | green |  |  |
| `dread` | **red** | green | **its made-up field had no weather region** (red since #85; fixture given one) |
| `dreams` | green | green |  |
| `dress182` | green | green |  |
| `drove83` | green | green |  |
| `dryflume85` | green | green |  |
| `eaves78` | green | green |  |
| `eaves82` | green |  |  |
| `edge114` | green |  |  |
| `edges107` | green |  |  |
| `enemy-fx` | green | green |  |
| `epigraphs73` | green |  |  |
| `epilogue` | green |  |  |
| `extras17` | green | green |  |
| `famine168` | green |  |  |
| `far14` | **red** | **red** | **red since #80 (crash178's relief in the Deep Woods); not fixed, see below** |
| `festivals12` | **red** | **red** | **dress182 dresses by index and spawn place; not fixed, see below** |
| `firesmoke` | green | green |  |
| `fixes187` | green | green |  |
| `flourish11` | green | green |  |
| `flume16` | green |  |  |
| `flume83` | green | green |  |
| `fold113` | green | green |  |
| `folk14` | green | green |  |
| `folk20` | **red** | green | **the scriptorium's 32 books had no icons** (fixed in `js/rooms178.js`) |
| `foundation` | green |  |  |
| `fp-feel` | green |  |  |
| `fp-hands` | green |  |  |
| `frames` | green |  |  |
| `gates` | green | green |  |
| `gear114d` | green |  |  |
| `gear87` | green |  |  |
| `ghost18` | green |  |  |
| `gpu18` | green | green |  |
| `grade` | green | green |  |
| `grafters67` | green |  |  |
| `graves177` | green |  |  |
| `greening14` | green | green |  |
| `greening44` | green |  |  |
| `grove85` | green | green |  |
| `guard` | green |  |  |
| `hands109p` | green |  |  |
| `hands109s` | green |  |  |
| `hands109x` | green |  |  |
| `hands122` | green | green |  |
| `hanger22` | green |  |  |
| `hardcore` | green |  |  |
| `hearth15` | green |  |  |
| `height-combat` | green |  |  |
| `heights92` | green | green |  |
| `heist16` | green |  |  |
| `herald66` | green |  |  |
| `horizon20` | green | green |  |
| `house13` | green |  |  |
| `housing151` | green |  |  |
| `howe79` | green |  |  |
| `hud11` | **red** | green | ran beside a bisection (two browsers) |
| `hunters13` | green | green |  |
| `icons` | green |  |  |
| `keep110` | green |  |  |
| `kestrel16` | green |  |  |
| `kit12` | **red** | green | the page was killed for memory beside a second browser |
| `lanes85` | green | green |  |
| `lateart` | green |  |  |
| `law` | green |  |  |
| `ledger15` | green |  |  |
| `libraries26` | green | green |  |
| `library26` | green |  |  |
| `life155` | green |  |  |
| `life60` | green |  |  |
| `life62` | green |  |  |
| `life64` | green |  |  |
| `life74` | green |  |  |
| `light21` | green | green |  |
| `lived160` | green | green |  |
| `logmap` | green |  |  |
| `longnight17` | **red** | green | **a save wrote a released hold's hours** (red since #85; fixed in `js/weather.js`) |
| `look10` | green | green |  |
| `lyra51` | green |  |  |
| `malting61` | green |  |  |
| `mast123` | green | green |  |
| `max20` | green |  |  |
| `meadow49` | green |  |  |
| `megaliths153` | green |  |  |
| `memories146` | green |  |  |
| `mods` | green |  |  |
| `motion10` | green | green |  |
| `mounts84` | green | green |  |
| `mouse-capture` | green |  |  |
| `mutton101` | green |  |  |
| `needs` | green | green |  |
| `nerves13` | green | green |  |
| `net19` | **red** | **red** | WebRTC timeouts (red alone once, green alone on 9 Dec) |
| `night13` | green |  |  |
| `opt8dec` | green |  |  |
| `opt9dec` | green |  |  |
| `order158` | green |  |  |
| `organum179` | **red** | green | ran while main was being merged (scripts loaded twice) |
| `origins` | green |  |  |
| `orla65` | green |  |  |
| `owed130` | green |  |  |
| `owed98` | green |  |  |
| `own124` | green |  | (9 Dec) the borrowed-face count taught: 332 |
| `owntopics96` | green |  |  |
| `p12conseq` | green |  |  |
| `p13madder` | green |  |  |
| `paint185` | green |  | new: the painted words' French and fit |
| `painted` | green |  |  |
| `painted20` | green |  |  |
| `paintfolk76` | green |  |  |
| `parish` | green |  |  |
| `partner19` | green |  |  |
| `people148` | green |  |  |
| `people156` | green |  |  |
| `people157` | green |  |  |
| `people159` | green |  |  |
| `phase1-integration` | green |  |  |
| `phase1_completion` | green |  |  |
| `phase2` | green |  |  |
| `phase3` | green |  |  |
| `phase4567` | green |  |  |
| `phone131` | green |  |  |
| `pilgrim95` | green |  |  |
| `pixel3d` | green |  |  |
| `pixelfolk75` | green |  |  |
| `pixelhands110` | green |  |  |
| `pixelhands111` | green |  |  |
| `places97` | green |  |  |
| `playtools` | green |  |  |
| `portraits` | **red** | **red** | "pick never mutates G.flags or DLG": open since Phase 174 |
| `post` | green |  |  |
| `presets` | green |  |  |
| `prologue17` | green |  |  |
| `props14` | green |  |  |
| `pwa18` | **red** | green | **sw.js not rebuilt after a ?v= bump of this phase** (rebuilt) |
| `r1release27` | green |  |  |
| `r2canon27` | green |  |  |
| `r3d21` | green |  |  |
| `r3dsize` | green |  |  |
| `r3narrow28` | green |  |  |
| `r4thin29` | green |  |  |
| `r5conservatory59` | green |  |  |
| `r5governor46` | green |  |  |
| `r5grove31` | green |  |  |
| `r5hollow30` | green |  |  |
| `r5stones47` | green |  |  |
| `reader97` | green |  |  |
| `reading` | green |  |  |
| `redoubt114` | green |  | (9 Dec) "The Lead Cup" given two French forms: fixed |
| `reedcraft` | green |  |  |
| `refusal114` | green |  |  |
| `relief` | green |  |  |
| `rift100` | green |  |  |
| `rigging12` | green |  |  |
| `ripples` | green |  |  |
| `rite43` | green |  |  |
| `road79` | green |  |  |
| `road79b` | green |  |  |
| `roads128` | green |  |  |
| `roads15` | green |  |  |
| `roads152` | green |  |  |
| `roads86` | green |  |  |
| `roofs116` | green |  |  |
| `rooms137` | green |  |  |
| `rooms162` | green |  |  |
| `rooms163` | green |  |  |
| `rooms164` | green |  |  |
| `rooms165` | green |  |  |
| `rooms178` | green |  |  |
| `rope45` | green |  |  |
| `rules88` | green |  |  |
| `rumours` | green |  |  |
| `saves167` | green |  |  |
| `scenery` | green |  |  |
| `school96` | green |  |  |
| `score` | green |  |  |
| `screens` | green |  |  |
| `sculpted112` | green |  |  |
| `security` | green |  |  |
| `settle154` | green |  |  |
| `sharp107` | green |  | (9 Dec) Original loaded as Custom: fixed in `js/valley180.js` |
| `sheepwalk22` | green |  |  |
| `shifts176` | green |  |  |
| `sidequests` | green |  |  |
| `skies14` | green |  |  |
| `skin124` | green |  |  |
| `sky` | green |  |  |
| `slowframes` | green |  |  |
| `smalllife` | green |  |  |
| `sol149` | **red** | green | **the Vells met at 09:36, asleep by the book** (red since #71; test taught) |
| `songcraft12` | green |  |  |
| `souls91` | green |  |  |
| `sounds138` | green |  |  |
| `spatial-audio` | green |  |  |
| `sprites21` | green |  |  |
| `stores113` | green |  |  |
| `story-i18n` | green |  |  |
| `strangers125` | green |  |  |
| `surfaces` | green |  | green (red in Phase 183's record; the Lead Cup's bar left the map build in Phase 187) |
| `sweep106` | green |  |  |
| `sync19` | **red** | **red** | **the census fixed (lineage); still red: the tavern (the guest's rooms are not dressed) and, once in four runs, a guest 5 entities over** |
| `synod15` | **red** | **red** | see "What remains" |
| `tamsin52` | green |  |  |
| `tavern11` | green |  |  |
| `telegraphs` | green |  |  |
| `terrain` | green |  |  |
| `text121` | green |  |  |
| `thread70` | green |  |  |
| `tip113` | green |  |  |
| `titlefly132` | green |  |  |
| `tobin` | green |  |  |
| `together19` | green |  |  |
| `touches71` | green |  |  |
| `touches72` | green |  |  |
| `touches75` | green |  |  |
| `touches76` | green |  |  |
| `touchlink36` | green |  |  |
| `towns108` | green |  |  |
| `townsfolk` | green |  |  |
| `travel` | green |  |  |
| `traversal` | green |  |  |
| `trees136` | green |  |  |
| `trees83` | green |  |  |
| `valley180` | green |  |  |
| `vigil96` | green |  |  |
| `village150` | green |  |  |
| `visual` | green |  |  |
| `voice-acting` | green |  |  |
| `voices` | green |  | (9 Dec) seven people had no voice: added |
| `walls77` | green |  |  |
| `water` | **red** | green | ran beside a bisection; green alone |
| `weather` | **red** | green | **the old sky's rules checked with the model off** (red since #85; test taught) |
| `weather183` | green |  |  |
| `wheel140` | green |  |  |
| `whitemile97` | green |  |  |
| `willows146` | green |  |  |
| `windbells` | green |  |  |


## Failures, causes and fixes

### Fixed in the game

- **The words painted into the Organum and the Valley had no French** (story-i18n's standing rule). `js/story-i18n.js` translates canvas text, but the vault's scrolls, the eight law names, the frieze, the apse's ONE NOTE · ONE LAW · ONE HAND (Phase 179), the Velocity Cordon notice, the Tramway Company and the Inland Express letterboard (Phase 180) had no entries; generic patterns turned some into half-English ("The surplus sur Light,"). 40 lines in `tools/i18n/p185-painted.tsv`, worded as the scenes' own descriptions. The French notice title and the letterboard also ran off their signs (and the English notice's last line by 2 px): each painted line now has a `maxWidth`. New suite `test/paint185.test.js` paints every texture with words in French and in English and checks each line's French and that it stays on its canvas. `VALLEY180.paintAll()` paints them on demand.
- **"The Lead Cup" had two French forms** (redoubt114): `tools/i18n/p176-shifts.tsv` ("La Coupe de Plomb") overwrote Phase 114's ("La Coupe de plomb"); the same file left "the Tally", "Sutler" and "the Boar & Dulcimer" in English where the game says "le Décompte", "cantinier", "le Sanglier & Tympanon". Ten lines corrected.
- **A returning player who chose Original loaded as "Custom"** (sharp107): `js/valley180.js` set its effects switch `GFX.p180fx` on after the startup preset. It now starts as the preset wants (`PRESETS.startValue`): off in Original.
- **Seven of the 8 Dec people had no voice** (voices): Phase 176's Maren Hallam, Corwen Tolle, Ludo Ibb, Nance Tewke, Sutlers Fifty-Nine and Thirty-Eight, and Phase 180's Justiciary trooper. Profiles in `js/voices.js` [PROPOSED].
- **Co-op: the guest's copy of Oakhaven lost its graveyard** (sync19, intermittent, 12 or 13 entities short). Instrumented: the first census snapshot is cut at the 14 KB limit (391 of 405); with the guest's acknowledgements lagging, the host sent 55 full snapshots, built the 56th on the acknowledged 37th and sent the rest, and marked the census done; the late acknowledgements of 38 to 55 then made the 57th build on a base without the graveyard, comparing only entities within 28 tiles, and the guest removed it. `js/sync19.js` now keeps completeness per snapshot (`H.done`): the census stays whole-map until the guest has acknowledged a complete one. The suite has a new check (a snapshot built on a census cut short carries the rest: red with 174 far entities and none sent, green after), and its census and tavern counts now wait for an acknowledged complete census instead of four reconciliations.
- **The scriptorium's 32 books had no pack icons** (folk20): each now has its own in `js/rooms178.js`, shaped by what it is (a ledger, a sheet, a small tied book, a volume), all distinct.
- **The Deep Woods' mist drifted by the wall clock** (creatures, red since #85): with the world model the woods are in their books' mist, and `js/weather.js` drew the mist bands by `performance.now()`, so no two renders matched. They drift by the game's own animation clock (`Engine.getTime()`, new).
- **A save wrote a released hold's hours** (longnight17, red since #85): after `Weather.release()` the facade's `left` kept the hold's 12 hours until the next tick, while the getter already gave the clock's; an extra's restore recomputed it, so Book One's snapshot changed. `save()` writes what the getter gives.
- **`sw.js` out of date** (pwa18): after this phase's own `?v=` bump; rebuilt.

### Tests taught (each pinned a fact the owner has since ruled changed, or a two-page comparison met another module's timing)

- **own124**: the count of NPC entries with a borrowed face is 332 (322 before 8 Dec, checked on `1bd7a283`): Phase 176's eight keepers on the hours the usual ones are off ("a different keeper on the hours the usual one is off", ruled 8 Dec) and Phase 180's trooper borrow a townsfolk face; one more has its own.
- **sol149** (red since #71, bisected): the Vells were looked for at 09:36. Phase 176 gave the hanging house the book's day, "The Tiers slept in the morning; they lived at night" (Book Two, Part Two, l.2911); the game follows the book (28 Oct). The suite meets them at 14:24, every check kept.
- **weather** (red since #85): its clock and save sections test the dice, which `js/weather.js` keeps whole with the model off; with the model on (ruled 8 Dec, "a real weather system") the clock moves the sky and `test/weather183` checks that. Those sections run with `GFX.weather183` off.
- **dread** (red since #85): its made-up outdoor field now says it is in the Reach (`m.wx183`), as every outdoor map has a weather region.
- **hud11**: its seeded fight replays at one hour with no carry-over, as kit12 does since Phase 183 (the clock moves the sky between replays).
- **air11** (red since #86, bisected): the painted folk are drawn rigged or as still paintings by how many pictures each tick of the game loop beside the test allows, which differs between two pages; the lazy rigs of 12 Dec made it differ nearly every run. They are held out of its two-page frames, as horizon20 holds them out.

## What is load-sensitive

Green alone, red beside a second browser or under the other builders' load (`net19` also timed out once alone): `access` (scripts not loaded in time), `cinematic24`, `couriers` (the day turnover), `deep16`, `deepsky113`, `flourish11`, `kit12` (killed for memory), `net19` (WebRTC), `pixelhands110`, `rigging12`, `screens`, `water`, `hud11` before its fix ran beside a bisection, and `organum179`, which ran while main was being merged.

## The standing rules

- **French:** `story-i18n` green; a scan of every string literal in today's modules against `fr.json` found only the painted words (fixed) and the Library's books, whose French is the open roadmap item "French for the books themselves" (P2.4).
- **No `Math.random`** in today's modules (only comments say so).
- **`mast123.js` is the last script**, after every merge.
- **`node tools/pwa/precache.js --check` passes.**
- **Original preset:** the effects switches are off (`p180fx`, `dress182`, `weatherFx`); the content switches (`shifts176`, `graves177`, `valley180`, `organum179`, `lived160`) are on, which is the owner's Phase 20 rule that art is on in every preset. The one fault (`p180fx`) is fixed.
- **order158** green; **desktop** (the CSP) green.
- **Saves:** a game played three in-game days through Oakhaven and the scriptorium, saved as a save code and loaded in a fresh page, came back the same: `r178d` and `r178c` intact; the only differences are values the load fills in (`homeX`/`homeY` equal to the position, `hp` and `state` defaults), play-time counters and the timestamp.

## Edge cases of the 8 Dec systems

- **The hours at their edges** (00:00, 05:59, 06:00, 22:59, 23:00, 23:59:59, and out-of-range clocks) in the Boar, on the Cordon road, in the hut and in Oakhaven: no throw, no warning.
- **Switches off and on again:** the Boar's night keepers 6, 0, 6; a farmhouse's sleepers at 2 a.m. go when shifts176 is off and come back when on; the graveyard 17, 0, 17; dress182's marks stay (by design) and its pictures swap; applying twice changes nothing.
- **A save at 2 a.m.** carries no sleeper or keeper of the night.
- **The Valley started twice** builds its two maps once.

## What remains

- **sync19:** the census fix holds in three runs of four; in the fourth the guest had 5 entities more than the host (410 to 405), townsfolk the host no longer had, a second and rarer mismatch not yet traced.
- **sync19, the tavern:** the guest has 54 entities to the host's 58. The guest enters a map through sync19's own `loadMap`, which the later modules' wrappers never see, so in co-op the guest's rooms are not dressed by `js/lived160.js` at all (checked: host 19 lived-in pieces, guest none); the census cannot carry their sprite-less pieces and window lights. How a co-op guest's rooms should be dressed is a design decision.
- **festivals12 and synod15, the switch-off comparisons:** `js/dress182.js` keys a person's look on their place in the map's list and on their home cell. Another module's entities shift the list, and the lamplighters' home cell is where each page's clock put them, so the same lamplighters wear different clothes on two pages. Dropping the index alone fixed one scene of two and would re-dress many of the people in the Phase 182 pictures, so it was not shipped; this wants a stable key for walkers, and the owner's look at the result.
- **synod15** also reads the weather at a map's load before the model has caught up with a changed day (`p86_rain` written on one page and not the other): the facade follows the clock only on its next tick.
- **far14** (red since #80, bisected): crash178 gives the Deep Woods its first relief, and with it the far look at 1x is no longer invisible there and 3 of 1200 columns of wall depth differ between 1x and 4x. With crash178 off the first check passes. The engine's far mode on relief wants its own look.
- **portraits:** "pick never mutates G.flags or DLG", intermittent and open since Phase 174.
- **Library French** (P2.4), unchanged.
