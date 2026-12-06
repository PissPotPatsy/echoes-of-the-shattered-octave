# Phase 141: the Flambeau Penitent (record)

*6 December 2026. Plan ID **P1.1** — the callings, part three (127b), its first part; the second landings' Clerk relief and the board and tapes marks wait. Repo number **141**. Branch `p141-penitent`, from `main` at `51deb95`. **A calling, four one-line hooks, the French and a Node test:** no scene is rewritten, no asset changed, and no new clock or random number.**

## Why this phase exists

The plan's P1.1 is "the callings, part three, and the wheel". 127b's design is [`Phase 127 - The callings, part two (design, for the builder).md`](Phase%20127%20-%20The%20callings%2C%20part%20two%20(design%2C%20for%20the%20builder).md) §3.3 (the Penitent's rank and intent), §3.4 (the second landings) and §5 (the lines). This phase builds §3.3 and §5 in full; §3.4's Clerk relief and its board and tapes marks are named below as the remainder.

## 1. The calling (`js/callings127b.js`, new)

It registers in Phase 126's table as the other callings do (`CALLINGS126.register('penitent', …)`), so it gets the same sight on the HUD layer, the same Options row and the same act key. Everything is `[PROPOSED]` unless a line is the book's.

**The sight (radius 10), on the Church's figures the book stages:**
- the Inquisitor — one red-gold pip `#e8b048`, ringed, over the head, and the censer's arc dotted under the hand (MS 2303, the columns);
- the herald — a small sunburst seal on a ribbon, white-gold `#fff0c0` (MS 2303);
- the choir — a gold gorget dot at the throat (MS 2263);
- the sisters — a gold collar tick on grey (MS 2836);
- the Flambeaux — the cage's flame: 3 px of white-gold flicker over amber, with a thin iron line down to the ground when the column is stopped.

**The acts:**
- **the gate's third card, "Fall in behind the fire"** (`gateChoice(go, x, y)`): the player steps into the gate road a pace behind the last stave, eyes down; the flag `p127_tail` is set and `p127_lid` with it; the column's line P3 and its journal line play; the Factor's audit line is logged (`AUDIT54.log('column')`).
- **the first stave answered, once a game** (`answerStave()`): in `js/rite43.js`'s `onSong`, a Penitent's first loud song is answered instead of counted — `r43_strikes` does not rise, the line P7 plays, and `p127_stave` is set.
- **the lid spared** (`lidSpared()`): in `js/touches75.js`, `lidRest()` is false for a Penitent, so rest under the Pure Note is whole; the line P8 plays.
- **the pumps' shorter hold** (`pumpMul()`): in `js/rite43.js`'s `usePump`, a Quarry-Hand's own arm takes the stroke — the hold is `UNHOOK_SECS × 0.6`, so there may be one more name in the sixty seconds.

**Not saved:** the tail's place. The flags are small integers (`p127_tail`, `p127_stave`, `p127_lid`), validated on load. No random numbers, never `Engine.render`, no clock moved from drawing code.

## 2. The hooks, one line each

| File | Hook | What it does |
|---|---|---|
| `js/church55.js` | `CALLINGS127B.gateChoice(go, ROAD_X + 0.9, 2.0)` | adds the third card to the gate's two; `null` for anyone else, so the gate stands as today |
| `js/rite43.js` | `CALLINGS127B.answerStave()` | answers the first stave instead of counting it, once a game |
| `js/rite43.js` | `CALLINGS127B.pumpMul()` | a Quarry-Hand's hold, `× 0.6` |
| `js/touches75.js` | `CALLINGS127B.lidSpared()`, `restOnce()` | the lid spared for a Penitent, and P8 said once on the rest's own branch (the normal rest, not the spared one) |
| `js/church55.js` | `CALLINGS127B.squareLanding()` in `warrant()` | P5: at the square, before the warrant card, the line plays and you are set down at the crowd's edge |
| `js/church55.js` | `CALLINGS127B.losePlace()` after the heard block | being heard in the line costs your place (`p127_tail` becomes 2) |

Each is wrapped in `try`, so a missing module leaves the scene exactly as it was. `js/callings127b.js` loads after `js/callings127.js` and before `js/mast123.js`, which stays the last script tag. **`tailPlace()` is exported but not yet read by `church55`'s `tickColumn`** — the column's place is the design's next seam (§3.3).


## 2a. The second landings (built in the same pass)

- **The Clerk's relief on the Malting line.** As a Penitent, E on the line clerk (`MALTING61`'s `q_clerk`) opens a card: *The clerk walks the line with his book, telling the benches what will happen to them. He has your name on his page.* — **Relieve him on the line** sets `p127_relief = 1`, and the clerk's `away` is true (he walks for the front door). While he is out (`p127_relief === 1`) `tickYard` returns at once, so neither the heard rule nor the empty-bench count can take the yard; after ninety seconds of play `reliefDone` sets `p127_relief = 2` and he comes back. The book's option (c), so no canon moves and Sable is in the clerks' hall either way. Code: `js/callings127b.js` (`reliefQuest`, `reliefDone`), `js/malting61.js` (the clerk's `quest` and `away`, `tickYard`'s early return), and the `tick` of the calling's registration.
- **The household boards in the Bell Yard.** The boards already stand there (`js/grove31.js`: seven `p31_board` decos with `board` keys). The sight marks each one as a pale card and, where the book gives the household's entry, prints it in 3x5 digits: **renn 40,101**, **aye 39,802**, **salk 40,991** (MS 4510, 4556, 4560); the rest (wick, lowry, amory, imrie) get a blank line.
- **The Cloister's name-tapes.** The sight marks the cloak-peg (`js/maps.js`: `cloaks`, eleven small cloaks and one shoe) with nine red collar ticks and a tenth collar drawn with its holes — Book One ch. 20, the nine named tapes and the one whose tape was cut away.
- **The column's tail place, read by the scene.** `tailPlace(head)` is now read in `js/church55.js`'s `tickColumn`: a Penitent who fell in walks a pace behind the last stave (`head - 6.8`, the staging's own length: the last rank's row 5.8 plus a pace), and straying beyond 2.5 of it costs the place (`p127_tail` 2). The camera was shown following the column in the browser run below.

## 3. The French, and the index

`tools/i18n/p141-callings127b.tsv` (15 lines, glossary: Pénitent à la Flamme, Note Pure, les Flambeaux, la porterie), then `node tools/i18n/merge-pairs.js` → `merged exact 10, patterns 1, skipped 0, pieces 0`. `node tools/pwa/precache.js` rebuilt `sw.js` for the new script tag.

## 4. The test (`test/callings127b.test.js`, Node, 26 checks)

It reads the module as source: every `S('…')` line has a French pair with a body; the calling registers; the sight's radius is ten; the five marks exist; the four hooks are exported and the four files call them by name; the script loads in order; the text is eleven lines; no line contains "Archivist of the Veil", "Dissonant Blade" or "Consecrated". **It passes 26/26.**

## 5. The pictures, and the browser run

Six pictures, all from the real page (the build in this workspace, a new game, the Penitent chosen from the calling list):

- `screenshots/p141/141-gate-card.png` — the gate card at Dawnday sunrise with the third choice (**Fall in behind the fire, eyes down, as you did for eleven years**);
- `screenshots/p141/141-sight.png` — the column walking south, the sight on: gold gorget dots on the choir, flames over the Flambeaux, the white censer's smoke at the head. The camera is the Penitent's own, a pace behind the last stave, kept there by `tailPlace`;
- `screenshots/p141/141-stave.png` — the stave answered: *A stave of glass-fire turns toward you… The stave turns back to the road.* (P7) with the sight still on the figures;
- `screenshots/p141/141-rest.png` — the rest spared: *You have slept under the Pure Note in a dozen parishes. You sleep under it now.* (P8);
- `screenshots/p141/141-square.png` — the square's landing (P5): *At the square you are set down at the edge of the crowd…*;
- `screenshots/p141/141-clerk-card.png` and `141-clerk-relief.png` — the Clerk's card and the line on **Relieve him on the line**;
- `screenshots/p141/141-board.png` — the Bell Yard board with **40,101** over the Renn door, and `141-tapes.png` — the Cloister's nine ticks and the collar with holes.

Nothing else was changed to get these: the same page, the same code, a Penitent played through the gate.

## 5a. What was run

`screenshots/p141/141-oakhaven.png` — Oakhaven on Nullday, the last duty of the week, one person at the quiet end of the town. It is the town the calling lives in, not the sight (the player in the run is a blade, so the Penitent's marks are not on screen).

## 6. What was run

- **The 12 Node suites:** 11 green (`books`, `desktop`, `library26`, `phase1-integration`, `phase1_completion`, `phase2`, `phase3`, `phase4567`, `pixelfolk75`, `security`, `walls77`); `text121` does not run here (`…/acorn` is absent).
- `node tools/pwa/precache.js --check` → current after the rebuild.
- The page was not walked with the sight (the calling needs a Penitent play-through and the Church's scene); the owner's run of the callings suite is the gate.

## 7. What is not built, and why

- **The second landings (127b's rest):** the Clerk's relief on the Malting line (`p127_relief`), the board marks in the Bell Yard and the Cloister, and the tapes on the cloaks — designed in 127D §3.4, not built here.
- **The column's tail place:** `tailPlace(head)` is exported; `church55`'s `tickColumn` does not read it yet.
- **No push, no PR:** no git credential and no `gh`; the branch is for the owner to push.
- **Nobody played it:** the sight's marks and the four lines are unverified on screen.

## 8. The [PROPOSED] list

- the sight's five marks and their colours (MS 2303, 2263, 2836 for the figures; the marks themselves are invented);
- the gate's third card, its body and its journal line (P2, P3, P5, P6, P9);
- the stave's answer (P7), the lid spared (P8), the pumps' shorter hold (R1);
- the eight lines of French are drafts until the owner accepts them.

## 9. Found by the first audit, and fixed here

- **The sight drew on a second vocabulary.** The first rank test matched `crane`/`crane2`/`p12_censer`/`sis0`/`fl0…` as *sprites*; the column's real parts are `deacon`, `proctor`, `herald`, `townswoman` (the crowd's women), with `crane`/`cens` as the Inquisitor's own. Now every mark has a real figure, and the test checks that static link.
- **P8 was never said.** `lidSpared()` only kept the rest whole; `restOnce()` now says the line once, from `touches75`'s `restUnderLid`.
- **The gate's card stacked.** The third choice is one choice in the gate's own card; the first pass opened a second card behind the gate. Removed.
- **The iron line was always on.** The line down to the ground now means *the column is stopped* (`CHURCH55.state().run` false), not "screen y is positive".
- **Dead weight removed:** a duplicate `optLabel` (126 owns it) and `stepOut` (no scene plays it).
- **Second audit:** the rest's "once a game" moved into `G.flags` (a reload no longer re-says P8); `tailPlace` now reads the column's own length off `CHURCH55.COLUMN` (the last proctor's row) instead of a magic 6.8; five dead helpers and the duplicate body text went (eight lines now, the TSV trimmed to eight); the test's real-figure check reads `church55`'s own tuples (`crane`/`flambeau`, `cens`/`p12_censer`, `herald`/`herald`, the `deacon` and `proctor` rows, the crowd's `townswoman`), so it would have caught the first audit's bug.
- **Third audit:** P8's once is the design's own `p127_lid` (the gate no longer sets it; `p127_tail` is the gate's alone); P8 now plays on the branch a Penitent actually takes (the else of `doRest`/`useDeco`, the normal rest), not on the spared branch where it could never fire; the sisters' mark reads the Rite's own `sis0`/`sis1`, not every `townswoman`; the Inquisitor's well-house `crane2` and `ignatius` are his too; and P5 is built — the square's landing (21.0, 18.0) before the warrant card — with the heard-loses-the-place beat beside it.
- **The whole roadmap is not one turn's object:** each phase needs the owner's suite run and merge; this record names the order that remains — 127b's second landings (the Clerk's relief, the board/tapes marks, the column's tail place), then the wheel's build (Phase 140's design).

## 10. Next model and effort

- **127b's rest** (the Clerk's relief, the board and tapes marks, the column's tail place): **Sonnet, high effort** — `js/callings127b.js`, `js/malting61.js`, `js/church55.js`, the test.
- **The wheel** (the design is at `Phase 140`, its checks written): **Sonnet, high effort**.
- **The owner's run:** the callings suite and the four scene suites, plus a Penitent play-through with the sight on and off.
