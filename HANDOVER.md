# What is still to be done (1 December 2026; recount and Phase 139 added 6 December 2026)

Written for the owner before he changes GitHub accounts, and for whoever picks the work up next. Everything built so far is merged to `main`. This file lists what is not done, what is waiting on the owner, what is at risk in an account change, and how the work is done here.

The full list of every unticked item is `ROADMAP.md` (**29 open boxes**, recounted 6 December 2026 by Phase 139, less the headframe wheel built by Phase 140; the 54 this file carried until that recount). This file puts the live ones first.

## 1. Everything is on main

- Latest pieces merged: the owed work of 30 November (pull request #178), six more faces (#179), and the Carrow Bore hung (Phase 129; the pull request that carries this file).
- No working copy on the build machine held unpushed or uncommitted work when this was written, apart from that last pull request.
- Phase 139 (6 December 2026) recounted the roadmap against the records: seven built boxes ticked with the phase that built each, five stale "next:" lines removed and one dated block standing in their place ("Where the work stands, 6 December 2026"), and the open count brought to 30; Phase 140 ticked the wheel and brought it to **29**. Record: `story/Game Layer/Phase 139 - Where the work stands (record).md`. Docs only; no code, asset or French changed.
- Eight old branches on GitHub hold commits that are **not** on main. They are old trials whose pull requests were closed unmerged, or that never had one. Nothing here should be merged without looking, and nothing should be deleted without the owner's word:

| Branch | Commits not on main | What it is |
|---|---|---|
| `ccr-06142350-eauaj2` | 6 | Phase 15; its files reached main by another route |
| `claude/life-small-places` | 1 | pull request #105, closed; `js/life66-small.js` is not on main |
| `graphics/oakhaven-benchmark` | 3 | a North Gate picture trial, no pull request |
| `p21-ground` | 11 | pull request #44, closed; unfinished ground art |
| `phase6-story-reactivity` | 1 | no file changes |
| `phase11-feel` | 1 | no file changes |
| `phase-23-living-figures` | 2 | pull request #48, closed; a trial |
| `wanted-posters` | 1 | old |

## 2. The books and the World Bible: what was checked on 1 December

All of it is in `story/` on main (286 files).

**Books (`story/Books/`), with word counts**

| Book | Files | Words |
|---|---|---|
| Book One, *The Silenced Province* | the full manuscript, and 26 chapter files | 90,404 |
| Book Two, *The Great Discord* | Part One Ch1-3; Part One Ch4-7; Part Two Ch8-14 | 8,153; 27,983; 54,431 |
| Book Three, *The Hall of Carriage* | Part One Ch1-4; Part Two Ch5-8; Part Three Ch9-12 | 37,117; 30,540; 27,448 |
| Book Four, *The Relief Shift* | Part One Ch1-4; Part Two Ch5-8 (Chapter Eight, *The Rest*, added 2 Dec in another conversation, pull request #183: the end of Part Two) | 39,246; 52,927 |

**World Bible (`story/World Bibles/`)**: the Series Bible (canon, v1.7 since 2 Dec), the Book Rulings of 2 Dec 2026, Vol I, II, III, III(b), IV, V, VI, VII, VII(b) and VIII. **Source Material**: 01 to 04. **The Library of the Reach**: the 65 in-game books and the serial. **Game Layer**: every phase's record.

**How it was checked against the claude.ai Project**

- Book Two, Part Two: compared word for word with the Project's copy. They differ in three small places, all in one sentence about Lyra's wind-reed, and the repo has the later, corrected wording ("one of the last wind-reeds", "the last he ever cut").
- Book Two Part One (Ch4-7), Book Three (all three parts), Book Four Part One: opening, closing and middle passages taken from the Project's copy were all found in the repo's copy. This is a check by sample, not word for word.
- World Bible Vol I, II, III, III(b), IV, V, VI, VII, VII(b), the three Source documents and the Game Design Document: passages taken from the Project's copy (three to five each) were all found in the repo's copy. By sample, not word for word.
- **Only in the repo, not in the Project:** Book One, Book Two Part One Ch1-3, Book Four Part Two, the Series Bible, Source 04, the Library of the Reach. The repo is the only home of these. Keep a copy of the repo somewhere besides GitHub (see section 5).
- **Only in the Project, not in the repo** (none is a book or a bible volume; all copied into `story/Game Layer/From the Project/` on 2 December):
  - `claude/Graphics - Reaching the Benchmark Pictures (research report).md` (9 Nov)
  - `claude/Game - Roadmap and handover (13 Nov 2026).md` (overtaken by the later roadmaps)
  - `claude/Game - R11 Phase 1 / Phase 2 / Phase 4 New In-Game Text (for review).md` (the lines themselves are in the game's code and French files)
  - `claude/Game - Phase 124 The portrait prompts (where they are and how to use them).md` (a pointer; the prompts are in `tools/faces/`)
  - The Project's three rulings of 14 and 17 November had no file of their own in the repo; they are copied in now as `story/Game Layer/Rulings of 14 Nov 2026 (Phases 89 and 90).md` and `Rulings of 17 Nov 2026 (Phases 95 and 96).md`.

The Project lives on claude.ai and does not depend on the GitHub account.

**2 December: making the Project match the repo exactly.** Every book and bible copy in the Project is older than the repo's. The changes since are small but real: the 29 October books check altered one to four lines in Book Two (both parts), Book Three Parts Two and Three, and Book Four Part One; the ruling of 5 November altered a line of Vol III(b); the date fixes of 20 October altered Vol I and Vol II. Claude's tools can put a file into the Project only after reading every word of it in the conversation, and the full set is about 1.9 MB, so the exact copies were handed to the owner instead: `Shattered Octave books and bible (2 Dec 2026).zip`, 24 files (9 book files, 11 World Bible volumes, 4 sources), each checked byte for byte against the repo. Once he adds them to the Project, the 21 older copies there are deleted (on his word) and the two match.

**3 December.** Another conversation wrote Book Four Chapter Eight, *The Rest*, and the book rulings of 2 December (Series Bible v1.7) into the Project and to GitHub as pull request #183, which is merged. The zip was made again from main: `Shattered Octave books and bible (3 Dec 2026).zip`, 25 files, and replaces the first. The Project's own copies of Chapter Eight (in two halves) and of the Series Bible (still v1.6 there, as its own note says) are older than these.

## 3. Work still to do, in the order I would take it

**Owed (small, each has its book lines found)**

1. **Done 2 Dec (Phase 130):** ~~Greenroot shut up and frightened~~ (the owner's ruling of 26 Nov, decision 1c): faces at windows, one door that opens; the three lines that say "nobody" reworded. Findings: `story/Game Layer/Phase 128 - The roads filled (findings and options, for ruling).md`.
2. **Done 2 Dec (Phase 130):** ~~The mail-cart and its carter~~ on the Greenroot road (Book One manuscript l. 2622). The carter must not be Davin Hale (he is in the Boar on Hearthday and dead by the clerk's ledger, l. 1496, 1622).
3. **Done 2 Dec (Phase 130):** ~~Abel Sedge's errand~~: turves for a charcoal clamp (l. 604, 608). Kaelen's scene is not touched.
3a. **Done 3 Dec (Phase 131):** ~~the phone layout~~ (the picture full screen on a phone, the stick left, Strike, Block, Use and Sing at the bottom right, Menu and a "+" tray), the objective's star on the compass (Book One to the Kestrel's line), Old Harrow's back. Record: `story/Game Layer/Phase 131 - The phone layout.md`. Next, if asked: a screen to drag the buttons about; the star for the later parts.
3b. **Done 3 Dec (Phase 132):** ~~the title's flight~~, a forty-three-second flight over six places behind the title, made by the game itself. Record: `story/Game Layer/Phase 132 - The title's flight.md`. To add a place: a line in `tools/title/shots.json`, then `tools/title/flyover.js` and `tools/title/compose.py`.
4. **Done 4 Dec (Phase 133):** ~~Kaelen's pinch for the needle~~, in the pixel hands and the sculpted hands; the glass thumb closes while Use is held. Record: `story/Game Layer/Phase 133 - Kaelen's pinch.md`. **Done 4 Dec (Phase 134):** Lyra sits on the stool (a seated picture made from her painting, the book's stool under her), Kaelen kneels close, the glass hand lies flat on her neck at the "glass" beat; the Phase 133 choices were ruled. Record: `story/Game Layer/Phase 134 - Lyra on the stool.md`.
5. **The faces.** 29 people have a portrait of their own; 234 entries still borrow one. Next: Godwin Pettigrew the lamplighter again (his first picture came out ten years too young and is not in the game), then the night-hummers, Bastien Corvo, Abel Sedge, Mother Hurst. The list is `tools/faces/PROMPTS.tsv`. **Type the list's ages as written**: it words people older on purpose because the tool paints young. The free allowance is about eight pictures a day.

**Larger**

6. **Done 4 Dec (Phase 137):** ~~a roof that changes height from room to room inside one place~~. Any cell may have its own ceiling (`map.ceilH`), drawn in both views; the Cloister's choir-room and the Malting's pressing room and hall are raised from the books, the vestry and the archive stay low (heights [PROPOSED]; Options, "Rooms of their own height"). Record: `story/Game Layer/Phase 137 - Rooms of their own height.md`. Next, if wanted: more places (the Boar's cellar, Lyra's loft, the Catacombs), each from its own lines in the books.
7. **Done 4 to 5 Dec (Phase 114):** ~~Redoubt Zero and the Edge, the dawn Refusal heard inside Null-Watch~~. The Refusal at every dawn, heard from the Halls or the streets, the wall the crews' at that hour so no glass is on it; the Edge through Tower Six's postern with the Lead Brothers and the Drift of Wells; Redoubt Zero by Kestrel, its taverns, its apron, the look, and the Null-Amalgam lived through; the rota-patch and General Ward's Discharge. Record: `story/Game Layer/Phase 114 - Redoubt Zero, the Edge and the dawn Refusal (record).md`. Owed: four new people's voices; the [PROPOSED] list for the owner.
8. **Phase 127b and 126b**: the rest of the callings. ~~The headframe wheel.~~ **Done 6 Dec (Phase 140):** the quarry headframe's sheave turns a full 360° over 1.6 s at six and at the Listening Hour, 3D only, with every rest frame main's byte for byte and a fight mid-turn holding it until the turn's 1.6 s is out, then rest (`js/wheel140.js`; story/Game Layer/Phase 140 - The wheel at the shift change (record).md §11). **Done 6 Dec (Phase 141):** the callings' part three is built (`js/callings127b.js`; record: `story/Game Layer/Phase 141 - The Flambeau Penitent (record).md`); the owner's hand-play remains the gate.
9. **Speed.** **Done 4 Dec (Phase 135):** ~~the world built faster~~, a third off building the 104 maps, the world the same to the last bit (record: `story/Game Layer/Phase 135 - The world built faster.md`). Still open, each looked at there and left for a reason: each map built only when first entered (77 files reach across maps); the hundred tickers (the walk check cannot be filed by cell without changing answers); the moving paintings' own cost (ruled out: people would stand still longer); the script files stay unpacked (the owner's ruling of 30 Nov). **Done 4 Dec (Phase 136):** ~~the trees grown on arrival~~, the halfway step as the owner chose it once measured (the grass and scenery were already cheap after Phase 135: about 0.17 s, and their places would shift; not done). Record: `story/Game Layer/Phase 136 - The trees grown on arrival.md`. **Later, the owner's note of 4 Dec:** the full step, each place built only when first entered; it needs saves that find things by name (with a converter for older saves), each of the 77 files that add to the world reworked to say which places it touches, and the whole-world readers (the travel map, quests, wanted posters, co-op) taught to wait. Several sessions; its own phase.
10. The later Rift places, then the Middle Country; then Fortis, Cinderhold and the Dunes; then the Coast and the Woods (the building order ruled on 14 Nov).

**Only a person can do these**

- Play it on the owner's phone and laptop: the 3D view's speed, and whether the sights are too faint on a phone.
- "Play together" with his brother, two devices on a real network (two phones should work: the hosting phone runs the world and must keep its screen on).
- A full playthrough in English and French for feel, pacing, loudness and difficulty.

## 4. Waiting on the owner's word

**Ruled 2 December ("all proposals accepted", `story/Game Layer/Rulings of 2 Dec 2026.md`):** the Carrow Bore's roof, chains and glass; Hob Wendle's collar thread and blanket; the pump men changing places; the four Project-only documents (now in `story/Game Layer/From the Project/`); the 1 December optimisation record's first recommendation.

Still his, because only he can do them:
- **The phone layout on his own phone** (Phase 131): whether the buttons sit where his thumb wants them.
- **The numbers on the phone overlay**, read on his phone.
- **Whether the sights are too faint** on a phone.
- **Hugging Face PRO**, if more than eight faces a day are wanted.
- The older open questions are in `ROADMAP.md` and in each record's own "for the owner" section.

## 5. Changing GitHub accounts: what is tied to the present one

**4 December 2026: the move is done.** The repository is now `PissPotPatsy/echoes-of-the-shattered-octave`; every pull request and merge goes there. The old repository, `dribblejerp-KlunkDunker/echoes-of-the-shattered-octave`, stays readable but its owner is locked out (2FA), so it was copied, not transferred: `main` was pushed with its full history (1,349 commits, up to `e614048f`, Phase 133). The old pull requests and their discussion stay on the old repository only; its 169 other branches were not copied (the eight in section 1 can still be fetched from there). Phase 134's reviewed branch `p134-seated` comes from the owner's bundle file, because its fix never reached GitHub; pull request #190 on the old repository is not to be merged.

- **The game's web address** is now `https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/` (it was `https://dribblejerp-klunkdunker.github.io/echoes-of-the-shattered-octave/`). The README's play buttons, the phone link and its QR picture (`tools/readme/qr.py`, then `node tools/readme/capture.js buttons`), `CREDITS.md` (l. 49), the credits in `js/voices.js` (l. 483, `?v=43`) and the pinned QR matrix in `test/net19.test.js` (l. 158 and `QR_GOLD`) were changed with it on 4 December.
- **Saved games live in the browser, under that address.** A game installed on a phone from the old address keeps working from the old address for as long as that address is published; a new address starts with no saves. Do not take the old address down before anyone who plays has moved.
- **GitHub's own "Transfer repository"** keeps the history, branches, pull requests and issues. A fresh upload to a new account keeps only what is pushed, and loses the pull requests and their discussion.
- **The checks' workflow files** (`.github/workflows/`: `books-tests`, `expansion-tests`, `pages`, `desktop`) travel with the repo. Any check that comes from an app on the account (a security scan, a review bot) has to be set up again on the new one. **Pages** must be switched on again under Settings → Pages → Source "GitHub Actions". **The desktop build's signing secrets** (`APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`, `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD`, `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`) do not travel and must be entered again if they were ever set.
- **Claude and Codex** reach the repo through apps installed on the GitHub account. The new account must install them and allow this repo before a session can push or a review can run.
- **Keep one more copy.** Before the change, download the repo as a ZIP from GitHub (Code → Download ZIP) or clone it to a computer. It holds the only copy of Book One, Book Two Ch1-3, Book Four Part Two and the Series Bible.

## 6. How the work is done here

- **No place is left empty (the owner, 7 Dec 2026):** "I do not want any location, region or place even buildings to look and feel empty unless specifically stated or it just makes sense." Build and check every place against it.
- **Nothing boring; houses with rooms (the owner, 7 Dec 2026):** "nothing boring, bring life where there should be life, unless specified no empty areas and buildings and houses can have several rooms, hallways, cellars, walls and doors if it makes sense for that area." Phase 149's hanging house (`js/homes149.js`) is the pattern: rooms off a hallway, a door to each, and below it what the place has (a hold over the drop in the Tiers; a cellar where there is ground).
- **Enough housing for the people (the owner, 7 Dec 2026):** "There needs to be enough housing for the amount of people that live in each area." Count the people of a place by day and by night against its beds, bunks and hammocks; everyone who goes home at night needs a home there. Thousands in the books are shown at the scale of their rooms.
- **A living, breathing world (the owner, 7 Dec 2026):** people move between areas with lives of their own, a few at a time and never all at once (no place may empty); now and then guards fighting beasts, hunters, scavengers, explorers, farmers and fishers at work, each checked against the books.

**Running the suites:** use the machine's own Playwright, `PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright`. A newer one (installed with `npm i playwright`) draws a little differently, and `hands122` and `screens` go red with nothing wrong (`story/Game Layer/The failing suites, 4 Dec 2026 (record).md`). On a host without that install, point `PLAYWRIGHT_MODULE` at any Playwright install: the Phase 140 wheel test ran from `$HOME/pw/node_modules/playwright`, with the image's missing X/glib libraries unpacked under `$HOME/sysroot` and reached by `LD_LIBRARY_PATH` (record §11). Heavy suites one at a time: the session's processes share a 6 GB memory ceiling.

**Rules that may not be broken**

- The books win. Manuscripts beat bibles; Vol III and III(b) beat Vol I and II; Vol VIII is the game's own layer. Read the books before designing anything. What the books do later is never done by the player. The game shows Harvestmonth 419. Every invention is marked [PROPOSED].
- All art is made in code except the portraits. Nothing visual uses random numbers (hashed noise is fine). Setup never consumes `Math.random`. Never a second `Engine.render` in a frame. Drawing code never moves a module's clock. `js/mast123.js` stays the last script tag.
- French for every new in-game line: `tools/i18n/p<N>-<name>.tsv`, then `node tools/i18n/merge-pairs.js tools/i18n/p*-*.tsv`, then `node tools/pwa/precache.js` (also after any `?v=` change).
- Every visual effect has a switch in Options, off in the Original preset; per-frame ones off in Low.
- Every update goes into `story/World Bibles/Vol VIII - The Game Layer.md`, a record in `story/Game Layer/`, the README (with pictures), `ROADMAP.md`, and `ASSETS.md` for new image or sound files.
- A failing test first. Never skip or disable a test, never force-push, never push an empty commit to start the checks.

**Running the tests**

- Serve the folder: `python3 -m http.server <port> --bind 127.0.0.1`. Run suites: `PORT=<port> tools/dev/runsuites.sh <outdir> <suite> <suite> ...`. Every browser job goes through `tools/dev/browser.sh`.
- Run these alone, on a quiet machine, or they go red for no fault of the code: `air11`, `greening14`, `deepsky113`, `light21`, `gpu18`, `r11core`, `r11look`.
- Known to flicker: `net19`; the prediction check in `sync19` (about one run in four); time-limit suites under load (`deep16`, `flume16`, `kit12`, `screens`, `partner19`, `sprites21`). Run again once before touching anything.

**Merging**

- Commit by explicit paths. Open the pull request through the REST route (`gh api repos/<owner>/<repo>/pulls -f base=main -f head=<branch> -f title=... -F body=@file`); `gh pr create` does not work from the build machine. Merge with `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=merge -f sha=<head>` once the checks are green.
- The owner's standing word: Claude may merge without a Codex review when the other checks and its own runs are green, and says so. If the security scan times out, try once more with the next real commit; if it times out again, merge and tell him. A real finding stops the merge.

**Where things are**

- The game: `index.html`, `js/` (236 script tags in `index.html`), `test/` (235 suites), `locales/`, `img/`.
- The skill that describes the whole loop is the owner's `/octave-phase-cycle`.
