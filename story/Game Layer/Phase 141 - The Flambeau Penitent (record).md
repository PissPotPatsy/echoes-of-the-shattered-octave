# Phase 141: the Flambeau Penitent (record)

*6 December 2026. Plan ID **P1.1** — the callings, part three (127b), in full: the Penitent's sight and four acts, and the Catalogue Clerk's second landings (the relief on the Malting line, the Bell Yard's boards, the Cloister's tapes) with the column's tail place read by the scene. Repo number **141**. Branch `p141-penitent`, from `main` at `51deb95`; one branch and one PR for the phase.*

## Why this phase exists

The plan's P1.1 is "the callings, part three, and the wheel". 127b's design is [`Phase 127 - The callings, part two (design, for the builder).md`](Phase%20127%20-%20The%20callings%2C%20part%20two%20(design%2C%20for%20the%20builder).md): §3.3 the Flambeau Penitent's rank and intent, §3.4 the second landings (the Clerk's), §5 the lines. The book evidence is in that design (MS 2273, 2275, 2303, 2263, 2836, 2265-2271, 2329, 4075, 4868, 4944, 4510, 4556, 4560; Book One ch. 20 for the tapes).

## 1. The calling (`js/callings127b.js`, new)

It registers in Phase 126's table as the other callings do (`CALLINGS126.register('penitent', …)`), so it gets the same sight on the HUD layer, the same Options row and the same act key. Everything is `[PROPOSED]` unless a line says it is the book's.

**The sight (radius 10), on the Church's figures the book stages:**
- the Inquisitor — one red-gold pip `#e8b048`, ringed, over the head (MS 2303). He is recognised as `_p55 'crane'/'crane2'`, `_r43 'crane'` (`js/rite43.js` stages him so) and the `ignatius` npc. **The censer is a separate figure** (`_p55 'cens'`) and carries only the arc dotted under the hand, never a second pip;
- the herald — a small sunburst seal on a ribbon, white-gold `#fff0c0` (MS 2303);
- the choir — a gold gorget dot at the throat (MS 2263);
- the sisters — a gold collar tick on grey (MS 2836). They are `_r43 'sis0'/'sis1'` in the Rite (`sprite 'townswoman'`); the first pass matched only sprite names, so this mark and the Inquisitor's pip never drew in the scene P7 is written for — fixed;
- the Flambeaux — the cage's flame: 3 px of white-gold flicker over amber, with a thin iron line down to the ground when the column is stopped.

**The acts:**
- **the gate's third card, "Fall in behind the fire"** (`gateChoice(go, x, y)`): it sets `p127_tail` and puts you on the gate road at `(ROAD_X + 0.9, 2.0)`, facing south down the Greenroot road (`dir = π/2`; the first pass faced west, fixed). The other two cards and everything after them are untouched.
- **the first stave answered, once a game** (`answerStave()`): in `js/rite43.js`'s `onSong`, a Penitent's first loud song is answered instead of counted — `r43_strikes` does not rise, the line P7 plays, and `p127_stave` is set. The second loud song counts as now.
- **the lid spared** (`lidSpared()`): in `js/touches75.js`, `lidRest()` is false for a Penitent, so rest under the Pure Note is whole; the line P8 plays once (`p127_lid`), from the normal rest's branch.
- **the pumps' shorter hold** (`pumpMul()`): in `js/rite43.js`'s `usePump`, a Quarry-Hand's own arm takes the stroke — the hold is `UNHOOK_SECS × 0.6`, so there may be one more name in the sixty seconds. R1 is said once (`pumpStarted`, `p127_pump`).

**The column's tail place:** `tailPlace(head)` is the point a pace behind the last stave, `head − (the staging's last row + 1)`, read off `CHURCH55.COLUMN` (not a magic number). In `tickColumn`: while a Penitent who fell in is within **1.6** of it, the LOUD rule does not catch you ("unchallenged for a while"); stray beyond **2.5** and the place is lost (`p127_tail` 2); being heard also costs it. The camera is not moved by the scene; walking the column is the player's.

**Not saved:** the tail's place. The flags are small integers (`p127_tail`, `p127_stave`, `p127_lid`, `p127_pump`, `p127_relief`, `p127_reliefT`, `p127_believed`), validated on load. No random numbers, never `Engine.render`, no clock moved from drawing code.

## 2. The hooks, one line each

| File | Hook | What it does |
|---|---|---|
| `js/church55.js` | `CALLINGS127B.gateChoice(go, ROAD_X + 0.9, 2.0)` | adds the third card to the gate's two; `null` for anyone else, so the gate stands as today |
| `js/church55.js` | the tail block in `tickColumn` | `tailPlace(head)`: the 1.6 exemption, the 2.5 loss; `losePlace()` after the heard block |
| `js/church55.js` | `CALLINGS127B.squareLanding()` in `warrant()` | P5: at the square, before the warrant card, the line plays and you are set down at the crowd's edge |
| `js/rite43.js` | `CALLINGS127B.answerStave()` | answers the first stave instead of counting it, once a game |
| `js/rite43.js` | `CALLINGS127B.pumpMul()`, `pumpStarted()` | a Quarry-Hand's hold, `× 0.6`, and R1 once |
| `js/touches75.js` | `CALLINGS127B.lidSpared()`, `restOnce()` | the lid spared for a Penitent, and P8 said once on the rest's own branch |
| `js/callings127.js` | `CALLINGS127B.clerkMarks`, `MARKS`, `boardAppend`, `clerkTick` | the Catalogue Clerk's registration reads the second landings: the boards and tapes targets/draws, C3 on the board's card, the relief's clock |
| `js/malting61.js` | `reliefQuest(TX.clerkGreet)` as the line clerk's `quest`; `away` | C1 when a Clerk talks to him; `away` is `p61_noticed || p127_relief === 1` (he is back at 2 and 3) |
| `js/malting61.js` | `tickYard` | skips while the clerk is out (`p127_relief` 1) and for a believed visit (3) |
| `js/grove31.js` | `useBoard` | C3 appended to the household board's own card for the Clerk |
| `js/audit54.js` | `BITS.column = 1024`, `TX.heard.column` | P6, the Factor's line, now has its bit and can be heard on her walk |

Each is wrapped in `try`, so a missing module leaves the scene exactly as it was. `js/callings127b.js` loads after `js/callings127.js` and before `js/mast123.js`, which stays the last script tag. The boards and tapes are decos and carry no `_screen` under the 3D view, so they are `free: true` targets and the module projects their bodies itself (`g.toView`, the same as the ranks).

## 2a. The second landings (the Catalogue Clerk's, §3.4)

- **The relief on the Malting line (C1/C2).** As the **Clerk**, E on the line clerk (`MALTING61`'s `q_clerk`) opens C1: *You fall in beside him and say it the Office's way: Form Nine, the line every twenty minutes, name, age, trade, and a second clerk at the door. He looks at your hands, which have ink in the right places, and goes in for his tea.* — **Relieve him on the line** sets `p127_relief = 1` and he walks for the front door; his talk is still offered (a third choice, his own greeting). While he is out `tickYard` returns at once, so neither the heard rule nor the empty-bench count can take the yard. After ninety seconds of play `reliefDone` decides (the clock is play's own; the two lines are said only if you are in the yard): with **four or more told** the clerk counts the benches and C2 plays — *The clerk comes back from the front door and counts the benches. "Sent on to transit," you tell him, "per the warrant." He believes you. He writes it down.* — `p127_relief = 3`, and the yard is not noticed for the rest of that visit (leaving the yard ends it); with fewer told he simply comes back (2). The book's option (c), so no canon moves and Sable is in the clerks' hall either way.
- **The household boards in the Bell Yard.** The boards already stand there (`js/grove31.js`: seven `p31_board` decos with `board` keys, `use: 'p31_board'`). The Clerk's sight marks each as a pale card and, where the book gives the household's entry, prints it in 3x5 digits: **renn 40,101**, **aye 39,802**, **salk 40,991** (MS 4510, 4556, 4560); the rest (wick, lowry, amory, imrie) get a blank line. C3 is appended to the board's own card (*Entry {0}, in the Whisper-Grove run.*).
- **The Cloister's name-tapes.** The Clerk's sight marks the cloak-peg (`js/maps.js`: `cloaks`, eleven small cloaks and one shoe) with nine red collar ticks and a tenth collar drawn with its holes — Book One ch. 20, the nine named tapes and the one whose tape was cut away.
- **The column's tail place, read by the scene.** A Penitent who fell in walks a pace behind the last stave (`head − 6.8`); within 1.6 the LOUD rule does not catch him; stray beyond 2.5 and the place is lost. The gate's placement faces south (`π/2`) and the scene does not drive the camera.

## 3. The French, and the index

`tools/i18n/p141-callings127b.tsv` (16 lines, glossary: Pénitent à la Flamme, Note Pure, les Flambeaux, la porterie), then `node tools/i18n/merge-pairs.js` → `merged exact 15, patterns 1, skipped 0, pieces 0`. P6's one line went to the audit's own pair file: `tools/i18n/p54-audit.tsv` → `merged exact 29, patterns 1, skipped 0, pieces 0`.

## 4. The test (`test/callings127b.test.js`, Node, 51 checks)

It reads the module as source, and now also **runs it in a bare `vm` context** (no browser): the calling registers; the sight's radius is ten; the five marks exist; the four hooks are exported and the files call them by name; every `S('…')` line has a French pair; the ranks recognise the Rite's own `_r43` figures; the relief is the **Clerk's** (`reliefQuest` non-null for `archivist`, null for `penitent`) and its card keeps the talk; **the clock itself is run**: ninety seconds gives 2, four told gives 3 and `p127_believed`, leaving the yard ends it; C3 is `Entry 40,101, in the Whisper-Grove run.` for the Clerk and empty for the Penitent; P8 is gated to the town and the note (`lidPlace`); the boards and tapes are added only by `clerkMarks`; `BITS.column` and P6's line exist; R1 is asked of the module from `usePump`; straying beyond 2.5 runs the old rule (`Math.hypot`, `AUDIT54.log('gate')`) and the camera-snap is gone.

## 5. The pictures, and the browser run

Nine pictures from the real page (this workspace's build served on the chat's preview port):

- `screenshots/p141/141-gate-card.png` — the gate card at Dawnday sunrise with the third choice (**Fall in behind the fire, eyes down, as you did for eleven years**);
- `screenshots/p141/141-sight.png` — the column walking south at a bearer's pace, the sight on: gold gorget dots on the choir, flames over the Flambeaux, the censer's light at the head. The camera is at the tail place (`head − 6.8`) facing south, looking into the ranks from behind;
- `screenshots/p141/141-stave.png` — the stave answered: *A stave of glass-fire turns toward you… The stave turns back to the road.* (P7) with the sight still on the figures;
- `screenshots/p141/141-rest.png` — the rest spared in town, with the note holding: *You have slept under the Pure Note in a dozen parishes. You sleep under it now.* (P8). Before the note holds and outside the town the line is not said at all;
- `screenshots/p141/141-square.png` — the square's landing (P5, the design's line): *At the square you step out of the line and into the crowd before the herald unrolls the warrant. Nobody in red looks round. Old Harrow, at the gatehouse, saw you go by, and does not say anything at all.*;
- `screenshots/p141/141-clerk-card.png` — the **Clerk's** C1 card on the Malting line, with *Relieve him on the line*, *Not today* and *Ask him about the line* (his talk);
- `screenshots/p141/141-clerk-relief.png` — the card after choosing **Relieve him on the line**, with the journal line written (`p127_relief = 1`, the clerk's `away` true);
- `screenshots/p141/141-board.png` — the Bell Yard's Renn board with **40,101** above the door, as the Clerk sees it;
- `screenshots/p141/141-tapes.png` — the Cloister's nine collar ticks and the tenth collar with its holes, as the Clerk sees it.

The run was staged from the console on the committed build, with the service worker unregistered and its caches cleared first (the earlier tab had been serving a cached pre-fix build). The gate scene and the column are the game's own, but the camera was placed at the tail rather than walked there with the keys, and the act lines were called through the module at the point in play each belongs to (the gate card and the Clerk's card and choice were clicked on screen). The card, the relief and the marks are the real screens; nothing in the code was bypassed for them.

`screenshots/p141/141-oakhaven.png` — Oakhaven on Nullday, from the earlier part of the phase: the town the calling lives in, not the sight.

## 6. What was run

- **The 12 Node suites:** 11 green (`books`, `desktop`, `library26`, `phase1-integration`, `phase1_completion`, `phase2`, `phase3`, `phase4567`, `pixelfolk75`, `security`, `walls77`); `text121` does not run here (the environment has no acorn at `/opt/npm-tools/node_modules/acorn`).
- `node test/callings127b.test.js` → **51 pass, 0 fail**.
- `node tools/pwa/precache.js --check` → current after the rebuild.
- **In the browser, as the Catalogue Clerk:** the clerk's C1 card opens from E on him; **Relieve him on the line** sets `p127_relief = 1` and `away` true; the ninety-second return gives 2 and `away` false; with four told it gives C2, `p127_relief = 3`, `p127_believed = 1`, and leaving the yard ends the believed visit; the Bell Yard board draws **40,101**; the Cloister's tapes draw nine ticks and the collar with holes. The Penitent's board/tapes count is **0**.
- **In the browser, as the Penitent:** the gate card shows the third choice; the sight draws **14–16** marks on the column (the choir's gorgets and the Flambeaux's flames; from the tail view the front figures' pip and seal were occluded, so the 14 recorded were the choir and the Flambeaux); the four act lines play (P2, P5, P7, P8). P8 is not said before the Church comes (`p127_lid` stays 0 on a rest in Oakhaven with `church_come` false, then 1 with it true), and the P5 line is the design's.
- **The two scene hooks were run, not merely called:** keeping the tail place to the stop, `CHURCH55.warrant()` fired and its own `squareLanding()` moved the camera to (21.0, 18.0) with the P5 line; and in the Rite, `RITE43.begin()` then `RITE43.onSong('fifth')` set `p127_stave` while `r43_strikes` stayed 0 — the real integrations, through the games' own entry points.
- The owner's run of the callings suite is still the gate before merge.

## 7. What is not built, and why

- **No push, no PR yet:** `git push` exits 128 (no credential, no `gh`). The integration's account has **write** and its branch API works — a probe branch at `51deb95` was created, given an 89-byte file commit (`694c92a`, left dangling) and deleted — but its tools carry whole files in the call and this branch is about 13.2 MB (ten pictures 9,047,218; French 2,098,894), a size no write was tested at, so `GITHUB_CREATE_A_PULL_REQUEST` answered 422 `head invalid` while the branch is absent. **Unblock:** a fine-grained token with contents write, saved under Settings → Project settings → Secrets as `GITHUB_TOKEN` (never in chat), then `git -c credential.helper='!f() { echo username=x-access-token; echo password=$GITHUB_TOKEN; }; f' push -u origin p141-penitent`; or install `gh`, sign the cloud browser in (it is signed out today), `gh auth login` and `gh auth setup-git`. The PR text is in `p141-penitent-pr.md`, and `git fetch ./p141-penitent.bundle p141-penitent:p141-penitent` gives the branch's three commits.
- **Nobody walked it with the keys:** the camera was placed at the tail for the picture; a hand-played walk of the whole column is the owner's run's job.
- **The wheel** is Phase 140's design, not this branch.

## 8. The [PROPOSED] list

- the sight's five marks and their colours (MS 2303, 2263, 2836 for the figures; the marks themselves are invented);
- the gate's third card (P2, its body and its journal line), the square's landing (P5) and the heard cost (P6, `BITS.column` [PROPOSED: 1024]);
- the stave's answer (P7), the lid spared (P8);
- the few extras around the design's C1/C2/R1/P9: the relief's journal line, the talk choice's label; P9's journal line is the design's and is now written on the first fall-in;
- the French is drafts until the owner accepts it.

## 9. Found by the audits, and fixed here

- **First audit: the second landings were on the wrong calling.** §3.4 gives the relief and the board/tapes sight to the **Catalogue Clerk**. Moved: `reliefQuest` gates on `archivist`; `js/callings127.js`'s registration adds `clerkMarks`/`MARKS`; `boardAppend` gives C3; `js/malting61.js` passes the talk and the `away` is `p127_relief === 1`; the relief's clock moved to the Clerk's own `tick` (it had stayed in the Penitent's, so a real Clerk's relief could never end).
- **C2 was missing.** It now needs four told at the ninety-second return, plays the design's line, and holds the yard for the rest of that visit.
- **P6 was a silent no-op.** `BITS.column` (1024) and `TX.heard.column` were missing; added, and the gate's `AUDIT54.log('column')` now logs.
- **The Rite's own figures were unmarked.** `RANK` now reads `_r43 'crane'`, `'sis0'`, `'sis1'` as well as the column's sprites.
- **R1 was unsaid.** `pumpStarted` says the design's line once when a Quarry-Hand starts the stroke.
- **The tail snapped the camera and ignored its own rule.** The snap is gone; within 1.6 the LOUD rule is exempt, beyond 2.5 the place is lost. The gate's placement faces south (`π/2`, not west).
- **The test could not catch any of it.** It now runs the module in a bare context and asserts the ranks on the Rite's figures, the Clerk's gate, C2, the bit, R1 and the tail rule.
- **Dead weight removed:** `boardLine`'s blank branch and its export; `squareLanding`'s `lidSpared()` (it meant "is a Penitent").
- **The record's own stale counts and claims** (nine/fifteen lines, 21/26 checks, "not walked", "second landings wait") are corrected above.
- **Second audit: P8 was not gated to the town and the note.** `touches75` now has `lidPlace()` (the note holding, in town, not in an extra) and both rest wrappers call `restOnce()` only within it; checked live before and after `church_come`.
- **P5 was an invented short line; P9 was dead.** P5 is §5's text verbatim (French re-merged), and P9 is journaled on the first fall-in.
- **Straying was silent and box-shaped.** Beyond 2.5 (Euclidean) it now runs the old rule — `TX.heard`, `p55_heard`, `AUDIT54.log('gate')` — and the queued heard is dropped while the clerk is out.
- **The clock ran anywhere.** The relief's ninety seconds are the yard's own; the C2/clerkBack lines cannot play across the map, and the believed visit ends when the yard is left.
- **Dead scaffolding removed:** the Penitent's unused board/tapes draw entries, the `_entry` branch, the duplicate relief confirmation line.
- **Third audit: the censer drew a second Inquisitor pip.** It is now its own `censer` kind (arc only), and the crane keeps the single pip; the test asserts the three cases. The 1.6 exemption is a radius (`Math.hypot`), like the 2.5 loss. The relief clock is play's own, with its two lines said only in the yard. README/ROADMAP now name the run as staged and the Penitent's hooks as more than four, and this record's sight claim names what the picture actually drew.

## 10. Next model and effort

- **The owner's run:** the callings suite and the four scene suites, plus a hand-played Penitent walk of the column and a Clerk's relief on the line.
- **The wheel** (the design is at `Phase 140`, its checks written): **Sonnet, high effort**.
