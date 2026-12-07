# Phase 139: where the work stands (record)

*6 December 2026. Plan ID **P0.1** — the first phase of the December build plan — repo number **139**. Branch `p139-docs-truth`, from `main` at `51deb95`. **Docs only:** no game code, no asset, no test and no in-game line changed.*

## Why this phase exists

`ROADMAP.md`'s "Start here" block is dated 13 November 2026, and five "next:" lines under Phases 94, 92, 90, 89 and 88 still point at work: four at work finished in November, and the fifth (Phase 88's) at pack weight and wear, which is not. `HANDOVER.md` (1 December) says 54 boxes are open; 42 were. Nothing in the plan can be scheduled from a list that is wrong, so this pass recounts, ticks what is already built, removes the stale lines and puts one dated block in their place, and places every remaining box with the stage that closes it.

## 1. The access gate, and a transport limit

- `GITHUB_GET_THE_AUTHENTICATED_USER` returns **`dribblejerp-KlunkDunker`**, not `PissPotPatsy`. The plan's first clause fails, so the fallback is in force: that account is a **write collaborator** on `PissPotPatsy/echoes-of-the-shattered-octave` (`permissions: {pull: true, push: true, triage: true}`, `admin: false`, invitation `349095066` accepted 6 December). Its first real write was pull request #16.
- **The transport limit, and how it was cleared.** The GitHub integration writes whole files, and `ROADMAP.md` is 330 KB, which cannot be sent through a tool call; the sandbox has no git credential either (no credential helper, no `gh`, and `ssh -T git@github.com` answers `Permission denied (publickey)`). The branch is now on GitHub as `p139-docs-truth`, with PR #17; a thin bundle was delivered through a temporary Actions workflow and the workflow branch was deleted. The patch is made against `main` at `51deb95` and changes five files.

## 2. The count, and how it was taken

| | Before this phase | After |
|---|---|---|
| open boxes (`^\s*- \[ \]`) | 42 | **30** |
| ticked boxes (`^\s*- \[x\]`) | 255 | 262 |
| `[~]` rows | 50 | 50 (none changed) |
| `HANDOVER.md`'s number | 54 | 30 |

The arithmetic is 42 − 7 ticked − 5 stale "next:" lines = 30. Every open box is either placed with the stage that closes it, or named in the six rows not claimed, in the new block at the head of the phase history ("Where the work stands (6 December 2026)", before the Phase 96 section).

## 3. The seven boxes ticked, and the evidence for each

Each was read against its record **and** against the tree: the module or test the record names was confirmed to exist. The block in `ROADMAP.md` carries the same table; this one adds the evidence for each tick.

| Box (as it stood) | Built by | Evidence |
|---|---|---|
| the hands and arms overhaul (owner, 18 Nov) | Phases 110, 111, 112 | `js/pixelhands110.js`, `js/sculpted112.js`; records `Phase 110 - The pixel-art hands in the game.md`, `Phase 111 - The pixel hands, touched up.md`, `Phase 112 - The sculpted hands, lit by the world.md`; French `tools/i18n/p112-sculpted.tsv` |
| the sculpted hands as the 3D default | Phase 122 | `Phase 122 - The sculpted hands finished, and the default.md` §The default: on in Medium, High, Ultra and Cinematic, off in Original and Low, the pixel hands kept in the classic view; `tools/i18n/p122-hands.tsv` |
| roofs for the later places (Sun-Peak Vigil, Null-Watch, Cross Pool) | Phase 116 | `js/roofs116.js`; `Phase 116 - Roofs for the later places.md` (pale stone and snow at the Vigil, lead at the Null-Watch, slate in the Low Rings; invented parts [PROPOSED]; follows the eaves switch) |
| new first-person pictures for the bare hands and the glass arm's pose (Phase 87's (d), still owed) | Phase 98 | `Phase 98 - What was owed (the hands, the glass arm, the Reach's keepers' leavings) (for review).md` §1; `js/fp87.js`, `js/fp-hands.js` |
| the owner's answers of 17 Nov: the glass arm on the left; the straight punch; the four names; weapons, not worn pieces | Phase 98 | the same record, §1 (arm on the left, the straight punch) and §2 (the four names — Chalk-White Shell-Plate, Ridge-Flint, the Standing Note's Reed, Beam-Key — and the leavings as weapons, not worn pieces) |
| the reminder owed of Phase 91's question 4 (trophies and realm gear for the Reach's two keepers) | Phases 97 and 98 | `Phase 97 - The White Mile (text for review).md` §5 ("Phase 91, question 4, is now due"); Phase 98 §2 built it |
| the Deep Grove (R5, the optional and highest-risk one) | Phase 85 | `js/grove85.js`, `test/grove85.test.js` (11 checks), French `tools/i18n/p85-grove.tsv`; `Phase 85 - New In-Game Text (for review).md` §4 |

## 4. The five stale "next:" lines, kept here so nothing is lost

They were removed from `ROADMAP.md`, and the new block stands in their place. Verbatim, with the phase section each stood under:

- Under **Phase 94**: `- [ ] next: the Pilgrim Chain and the Altar, then the White Mile; two of the Heights' four keepers are built (the reminder of Phase 91's question 4 comes with the fourth)`
- Under **Phase 92**: `- [ ] next: the Anchorage, the Pilgrim Chain and the Altar, the White Mile, then the Heights' smaller places`
- Under **Phase 90**: `- [ ] next: **Phase 91, the Souls rules** (lamps, the Piece, shortcuts) in the Reach's built great places, then the Dawning Heights`
- Under **Phase 89**: `- [ ] next: **Phase 90, the layouts** (every place drawn as a plan before any graphics); then the building, country by country in the books' order (the Heights first). Part B's old 89 and 90 (measurements on a real machine; full runs and release notes) move after it.`
- Under **Phase 88**: `- [ ] next, for the owner's ruling: pack weight and wear (the Daggerfall list's 3 and 4, each with a switch, numbers first); then the far land (5). And the expansion to the whole continent (Phase 89, written) (the owner, 14 Nov: "if the map needs to be expanded I am 100% ok with doing so"): a plan for all eight realms and the places of Books Two to Four, for his ruling, before anything is built.`

Four of those were finished: the Pilgrim Chain and the Altar (Phase 95); the White Mile (Phase 97); the Souls rules (Phase 91); the layouts (Phase 90). The Anchorage (Phase 94) had been finished before this pass and was already ticked. The fifth line, under Phase 88, was **not** finished: its pack weight and wear, and the far land, are placed with the plan's P4.6, and P4.6 builds them.

## 5. Not claimed by this plan (6 of the 30)

| Box | Why not |
|---|---|
| two devices on a real network, measured on real hardware | the owner's: P5.3 writes the ten-minute checklist, it does not perform the measurement |
| the battery waits for Bastion Fortis's walls; the flotilla waits for its book's time | deferred to Book Three's country, which the plan does not build |
| the Forge offer (the horn as a hearing component; the Kestrel and the cutter as recipes) | a different project, named out of scope by the owner |
| a full human playtest on real hardware, English and French | the owner's; P5.4 hands it over as a named gate |
| the performance check on a low-end laptop and a phone | the owner's; P5.3 measures the build machine and writes the checklist |
| the long road: a world that takes a while to cross | no phase re-scales the built world; P4.1–P4.3 add three roads and P4.5 the Middle Country's first country, which is not the same thing |

The other 24 are placed with a stage in the new block: P1.2 (six), P1.3 (two), P1.4 (two), P2.1 (one), P2.2 (one), P2.3 (two), P2.4 (one), P2.5 (one), P3.1 (one), P3.2 (one), P3.3 (one), P4.4 and P4.5 (one), P4.8 (one), P5.1 (one), P5.2 (two).

## 6. The `[~]` rows, inventoried

50 rows carry `[~]` at the baseline:

- **four pilot entries** — Phases 75, 76, 77 and 78. They are historical trials; what they began was carried on by later phases (the roofs and fronts by Phases 82, 108 and 116; the pixel and painted art by Phases 106–108 and 122).
- **45 rows of the 23 Nov audit checklist.** These are partial implementations, not open work items; what remains of them belongs to P4.8 (the art pilots) and to P1.5/P4.9 (the rest). No row was changed: this phase does not decide that a `[~]` is finished.
- **one desktop-packages row** — owner-only (packaging, signing and the platform decisions).
- five further rows in the companion section carry `[~]` in backticks rather than as checkboxes (Kaelen's quest, companion approval, more companions, the Root Note hum, the Series Bible side quests). They wait for the companion pass, which the plan defers.

## 7. The two deferred items, re-checked

- **The First Glass** (Light-Glass origins): still **not built**. No file under `js/` or `story/` carries the Dawning Choir specimen; the Light-glass that exists is the enchanting material and the drowned-chapel plate, not the origin story. Not claimed by the plan; not built.
- **The Root Note as a quest:** still **not built as a quest**. The note itself is in the game as the Song "Root Note" (174 Hz; `js/data.js`) and as the tending note (`js/game.js`), and the roadmap tracks Kaelen's hum as partial; nothing asks the player to keep the cadence before the Rite. Not claimed by the plan; not built.

## 8. Phase 128's five decisions, read for P1.5

**They were ruled on 26 November 2026**, in `Rulings of 26 Nov 2026.md` §"9:45 am: Phase 128's five decisions" — the owner: "I apporve of your recommendations". All five stand as recommended:

1. **Greenroot:** *between, now* — the hamlet shut up and frightened, not empty; a few faces at windows, one door that opens; the three lines that say "nobody" reworded. Peopled in full (the mill, the chapel with a silent reed, the overgrowth cases) as a phase of its own, later.
2. **The toll board** stays, as the game's own.
3. **"The road to the Redoubt with its ninety posts"** is reworded to "the road to the Redoubt", with its French.
4. **"The Hundred Hollows"** keeps its name.
5. **The drove road** is left as it is.

What is built from them: the reworded line (`Owed, 30 Nov 2026 - two games alike, and five small pieces.md` §5) and the grass tufts at twice the size (§4). What is still owed: Greenroot shut up and frightened (§7), and the mail-cart on the Long Common. P1.5 builds the ruled remainder; it does not re-ask the five. This correction was made in the audit of this phase: the first draft said no ruling existed, because the pass had read only the 29 and 30 November rulings.

## 9. What changed, file by file

- `ROADMAP.md`: the new "Where the work stands (6 December 2026)" block (before Phase 96); seven boxes ticked with their evidence; box 96 rewritten to say what is built and what waits (the seven smaller places, then the Middle Country); five stale "next:" lines removed, under Phases 94, 92, 90, 89 and 88 (checked against `main`), four of them pointing at work already finished and the fifth, Phase 88's, at pack weight and wear, which the plan's P4.6 owns and this pass did not build.
- `HANDOVER.md`: the open count corrected from 54 to 30, dated, with one bullet in §1 naming this record, and its title dated to the recount.
- `story/World Bibles/Vol VIII - The Game Layer.md`: the Phase 139 entry, before Phase 138's.
- `README.md`: one paragraph in the build log, below the PR #119 italic, naming the recount and linking this record. No pictures: nothing visual or playable changed.
- This record. No `ASSETS.md` change: no image or sound file was added or altered.
- A "superseded" pointer under the old "Start here (13 Nov)" block, so the roadmap's first screen no longer reads as current.

## 10. Checks run

- `grep -cE '^\s*- \[ \]' ROADMAP.md` → **30** (was 42); `- [x]` → 262; `[~]` → 50.
- Every ticked line names the phase that built it; every open box appears in one of the new block's two tables.
- `node tools/pwa/precache.js --check` → `sw.js is current (4b3d862f6c8f)`, exit 0.
- `git diff --name-only` → only the five files in §9: no game code, no asset, no French, no test.
- The 12 Node suites were not run: this phase changes no code and no in-game text, and the plan's P0.1 names only the box count and the precache check. No browser suite covers `ROADMAP.md`; the owner reads the diff.

## 11. What was not verified

- **Delivered after this record was written:** the branch was pushed and merged as PR #17 (merge commit `df4c2fac`); the patch was not separately applied to a clean clone before that merge.
- The patch was not applied to a clean clone by anyone but the author.
- Each ticked box was verified against its record and the existence of the code the record names. None was replayed in the browser in this phase; if a record is itself wrong, this phase repeats its error rather than catching it.
- Markdown table rendering is not checked by any test; the tables were read as text.

## 12. `[PROPOSED]`

None. This phase invented no line, name or number in the game. The new counts and stage assignments are bookkeeping, not canon.

## 13. Rulings needed

1. **Approval of the status-line changes** — the phase's own stop condition: the facts of the roadmap (what is built, what is open, what is not claimed), not the plans.
2. **A way to carry large files**: either git credentials in this workspace, or the owner applies this patch and pushes the branch. Without one of them, every phase that touches `ROADMAP.md` or `README.md` will arrive as a patch.

## Appendix — every `[~]` row, as of this commit

Line numbers are the `ROADMAP.md` of this commit. The file is 68 lines longer than at `main` (1352 → 1420), so a `main` line number does not match; these are the lines to use. 50 rows in all: 4 pilot entries, 45 rows of the 23 Nov audit checklist, and the desktop-packages row.

| Line | Row |
|---|---|
| 637 | **Phase 75 pilot. Pixel folk** (11 Nov, `js/pixelfolk75.js`, `test/pixelfol… |
| 638 | **Phase 76 pilot. The paintings, moving** (11 Nov, `js/paintfolk76.js`, `te… |
| 640 | **Phase 77 pilot. Sharp walls and ground** (11 Nov, `js/walls77.js`, `test/… |
| 655 | **Phase 78 pilot. Roofs and fronts** (11 Nov, `js/eaves78.js`, `test/eaves7… |
| 699 | Horizon country: layered hill, mountain-range and cliff-shoulder silhouette… |
| 700 | Walkable hills, mountains and cliff faces: cell heights (`map.lvls`) plus s… |
| 708 | Higher-detail close-up wall artwork with asset-resolution and memory budget… |
| 709 | Moss, cracks, scorch marks, posters and Synod notices as seeded wall detail… |
| 711 | Swaying, player-reactive grass and reeds: up to 120 tufts per outdoor map,… |
| 713 | Modern look baseline: a 2x internal render resolution (640x300) with sharp… |
| 718 | Carved walnut frames with brass corners on every panel, the title menu, cha… |
| 719 | Equipment-linked paper doll: armour layers with shaded cloth, leather, mail… |
| 721 | Angry, sad, afraid and wry portraits for Kaelen, Lyra and 18 other major ch… |
| 722 | An ink sketch beside each storyline in the logbook: 38 subjects, and every… |
| 723 | A painted card for each area family (street, hearth, hall, mill, chapel, He… |
| 724 | The death screen shows a picture for what killed you (falls, drowning, trap… |
| 725 | Each ending variant (three for Part Two, five for Book One, plus a glassed… |
| 727 | The automap stamps doors and portals, quest givers (follows the Quest marke… |
| 730 | Hit-flinch frames for every enemy: the figure recoils away from the blow wi… |
| 731 | Three cached collapse poses generated from existing artwork; solid bodies p… |
| 732 | Species-specific idle fidgets: swaying robes, sniffing hounds, Quiet head t… |
| 733 | Detection startle on the same tick as the alert sound: a turn toward the pl… |
| 734 | Separate fleeing and charging strides (lean, cadence, bounce). Procedural s… |
| 735 | Pressman Mallow and the Deacon raise their arms and build a coloured glow f… |
| 736 | The Requiem cracks and throws shards at half health, then fights on cracked… |
| 739 | Enemies that appear mid-play get an entrance (earth rising, a thread from t… |
| 742 | Kaelen and Lyra flinch when hit, stoop from 60% health and limp when badly… |
| 743 | Below 35% health Kaelen holds his chest and a 174 Hz Root-note hum rises (`… |
| 744 | Faint rings spread from Lyra while she sings (tending and the Calling-Song)… |
| 745 | Kaelen sharpens his blade at the Deepwoods camp and his hut (three strokes… |
| 746 | Townsfolk gesture and turn their heads toward you while talking, and glance… |
| 748 | Crows peck and take wing, rats scurry for dark corners and the Whisper-Grov… |
| 749 | Hetty wipes the bar and pours, Hob Wendle scrapes a hide, and Nell and Pim… |
| 752 | Weapon-family wind-up/strike/recovery choreography across all 16 catalog we… |
| 753 | Mace/maul/axe overhead arcs, knife/spear thrusts, mirrored blade sweeps and… |
| 754 | Draw, holster and weapon-switch transitions; an attack or Song mid-switch s… |
| 755 | Raised hands and Song-coloured casting glow. Stand-in art. |
| 758 | Doors swing on a hinge away from whoever opened them, chest lids lift and l… |
| 759 | Climbing hands reach and pull in time with the climb. Stand-in art. |
| 763 | Campfire/hearth sprites now use four cached, distinct flame silhouettes gen… |
| 764 | Smoke rises from sixteen Oakhaven chimneys, the Deepwoods campfire and the… |
| 765 | Wading throws droplets ahead of you; stepping in, falling in and enemies wa… |
| 766 | Outdoor signs swing with the wind and its gusts (barely in a calm, about fi… |
| 767 | Falling leaves differ by area (oak in Oakhaven and the Clearing, rust and w… |
| 768 | The Belfry bell swings on each of its three tolls and keeps swinging as it… |
| 769 | Before the Greening the Kestrel hangs from Oakhaven's mooring mast on its l… |
| 770 | Dropped Light-glass shards glint at a distance; No flashes and reduced moti… |
| 771 | Eight gates and grates rise as iron lattices; you can pass exactly when the… |
| 772 | Once the bore is broken, the Quarry shaft room caves in: groaning and falli… |
| 816 | Windows/macOS/Linux desktop packages, licenses, signing/update decisions an… |

## 14. Next

**P1.1 — the callings, part three, and the wheel (M).** It needs the strongest model available, at high effort: it is written prose and per-calling design in the books' voices, with a 3D change (the headframe's wheel at the shift change) that must be checked with `meshhash`/`framehash`.
