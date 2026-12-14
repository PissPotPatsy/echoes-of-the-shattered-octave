# Polish run: what I read and what it changes (record)

14 December 2026. Fable 5.2. Written before any plan or change, as the run's prompt asks (`claude/Game - Prompt for the polish and overhaul run (13 Dec 2026).md`, §1). `main` was at `95f16dc` (pull request #96, the handover).

Skills loaded so far: `octave-phase-cycle`. The others are loaded as each piece of work begins and named in that piece's record.

## 1. What I read

**Read in full**
- `HANDOVER.md` (13 Dec), all six sections.
- `ROADMAP.md`: "Where the work stands (13 December 2026)"; "Next expansion: art, animation, simulation and tools" down to the Gameplay checklist; "Domain Roadmaps", "2. Combat".
- `claude/Game - Rulings of 12 Dec 2026.md` (12 and 13 Dec).
- The audit of 23 Nov, §7 (fun, and the six callings), with its table of what each calling could know, say, see and do.
- The Game Design Document, §4.3 to §4.6 and the §6 enemy roster (Timbre, Shatter, Breath, the Narrow in battle, the tideline, Voice).
- `Phase 106 - The visual sweep.md`.
- The owner's standing preferences kept for this Project.

**Read by its headings only, to be read in full before the track that leans on it**
- Phase 183 (weather), before LOOK's sky and MIRROR's rain.
- Phases 126 and 127 (the callings), Phase 87 (gear and the first-person view), Phases 10, 11 and 88 (the guard, the feedback, the rules and feel), before COMBAT's audit.
- `claude/Graphics - Reaching the Benchmark Pictures (research report).md`, before LOOK's light and MIRROR.

**Not yet read**
- The books' fights (`story/Books/`). They are read creature by creature and hero by hero at COMBAT step 2, and quoted by file and line in the design.

## 2. The rules that bind this run

From HANDOVER §2, the rulings and the prompt's §2. Nothing here is new.

1. **The books win.** Manuscripts beat bibles; Vol III and III(b) beat Vol I and II. Read before designing, quote file and line, mark every invention **[PROPOSED]**. The game shows Harvestmonth 419. `test/order158.test.js` runs every phase.
2. **One look: the 3D view in Cinematic.** Everything is designed, tested and pictured there. Original stays a choice; nothing is planned around it or any lower level.
3. **Every picture and GIF sent is Cinematic,** with the live preset and `R3D.active()` read and logged before each shot.
4. **The fight stays deterministic.** No `Math.random` in new code; its own seeded stream. The game's own draws keep their order where the old rule still runs. Outcomes are counted in simulation steps, and come out the same at thirtieths as at sixtieths. Setup never consumes `Math.random`.
5. **Co-op: the guest sees exactly what the host sees,** in a fight as anywhere.
6. **Access settings** (Reduce motion, No flashes, Head bob, Jump scares, Sound captions, Fight marks) are honoured by everything new; each effect has its calm version.
7. **Taste:** rich light, bloom only on what glows, god rays, ground fog, a deep grade, a long view. No blur, no depth of field, no clouds of particles. Nothing empty. Every weapon and worn piece has its own look.
8. **All art is made in code,** portraits excepted.
9. **Cost is measured** (`tools/dev/speed.js`, the Performance overlay), and the phone is the first device.
10. **Every phase** has its record, its Vol VIII entry in the same commit as its code, its French, its README pictures, and the two-reviewer code review before merge.
11. **Four gates only:** the combat slice; the preset fold's plan; any new control on the phone screen; anything that changes what the books say.
12. **Keeper and boss rulings stand:** the Amalgam is survived; the Unison's blow never kills; the Wearer cannot be killed in Book One; keepers stay behind their doors; keeper gear stays well below the best.
13. **House rules of the code:** `js/mast123.js` stays the last script tag; `node tools/pwa/precache.js` after any `?v=` bump or merge-pairs; one browser at a time on this machine.

## 3. Where the prompt and the repo disagree

The repo and the rulings win. Each line of the prompt that was wrong or loose:

| Prompt | Repo | What I will do |
|---|---|---|
| §7: "nobody has ever written down how a fight feels (`PLAYTEST.md` is empty)" | `PLAYTEST.md` has 531 lines and some thirty sections of things to try, newest first. None is about how a fight feels, and not one "Notes:" line has been filled in. | The point stands; the file is not empty. The run's scripts are added at the top, and nothing there is removed. |
| §7: the callings "Glass-Hand, Cantor, Corsair, Catalogue Clerk, Flambeau Penitent, Quarry-Hand; check the names in code" | The shown names match (Phases 126 and 127). The ids in code are still `blade`, `cantor`, `corsair`, `archivist`, `penitent`, `quarry`. | Use the shown names in text and the ids in code. No id is renamed: saves hold them. |
| §1: HANDOVER §5 names the skills `agentic-council:tuner-performance-audit`, `skeptic-edge-case-enumeration`, `craftsman-testing-strategy` | This session lists them both that way and as `agentic-council:performance-audit`, `edge-case-enumeration`, `testing-strategy`. | Either name loads the same skill. |
| HANDOVER §1: "`js/` (283 files), `test/` (293 suites)" | `js/` has 284 files; `test/` has 297 files, 293 of them suites. `index.html` has 284 script tags, as said. | Corrected when the handover is rewritten at the end. |
| HANDOVER §5: wrap browser jobs in `/home/claude/one-browser.sh` | That script is not on this machine (a new server). `tools/dev/browser.sh` and the machine's Playwright are. | Recreated before Stage 0, and its text put in the repo under `tools/dev/` so the next server has it. |
| §7: "twenty-six at the first count, more since" (species) | Not yet counted: species are added to `ENEMIES` from several modules. | Counted in COMBAT step 1, with the list in the audit. |

Nothing else in the prompt was contradicted by what I read. Everything it names exists: the 3D modules, the fight modules, `tools/dev/sweep106.js`, `tools/dev/speed.js`, `R3D.cpuHooks()`, the four suites of Stage 1, and the 0.28 s parry window (0.40 s with Parry Master) in `js/guard.js`.

## 4. The owner's open decisions (kept in every report)

- **The preset fold** (gate 2): the plan is owed to him before building.
- **The combat slice** (gate 1): his word before the rollout.
- **Co-op's 28-tile window:** a recommendation with its measured link cost is owed.
- **Co-op in the extras:** he chose not to, for now (13 Dec).
- **Trophies and realm gear for the Reach's keepers:** he asked to be reminded once the Dawning Heights' keepers are all built.
- Older questions stay in `ROADMAP.md` and each record's "for the owner" section.
