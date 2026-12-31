# Handover (13 December 2026): for the polish run

Written at the end of the 8–13 December session for the next one. The owner plans a fresh session on **Fable 5.2, high effort**, for a large polish run. This file says where everything is, what to do first, and how the work is done here. The full list of open boxes is `ROADMAP.md` (start at "Where the work stands (13 December 2026)"). The previous handover (1–6 December) is in git history (`git show 357f8dd8:HANDOVER.md`).

## 1. Where everything is

- **Everything is merged to `main`.** The last game change is pull request #95 (Phase 195); this file's pull request follows it. No working branch holds unmerged work.
- **The repository** is `PissPotPatsy/echoes-of-the-shattered-octave` (moved from the locked-out `dribblejerp-KlunkDunker` account on 4 Dec). The game is published from `main` at `https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/`.
- **The game:** `index.html` (284 script tags), `js/` (283 files), `test/` (293 suites), `locales/`, `img/`, `voices/`.
- **The books' reading app (30 Dec):** `reader/`, published at `https://pisspotpatsy.github.io/echoes-of-the-shattered-octave/reader/`. It has its own page and its own offline copy, and shares nothing with the game. After any change to a manuscript run `python3 story/tools/build_reader.py` (it also remakes the downloads), then `node test/reader.test.js`. It hides the names of chapters the author has not opened: keep it so.
- **The story:** `story/Books/` (the four books; the repo holds the only copies of Book One, Book Two Ch1-3, Book Four Part Two and the Series Bible), `story/World Bibles/` (Vol VIII is the game's own layer, newest entries first), and `story/Game Layer/` (one record per phase).
- **The claude.ai Project "Shattered Octave"** holds a copy of every record (`claude/Game - …`) and the owner's rulings. The latest: `claude/Game - Rulings of 12 Dec 2026.md`, which covers 12 and 13 Dec.

## 2. The owner's standing rules (all still in force)

**The books win:**
- Manuscripts beat bibles. Vol III and III(b) beat Vol I and II. Vol VIII is the game's own layer.
- Read the books for a place before designing it, and quote file and line.
- Anything invented is marked **[PROPOSED]** and listed for his ruling.
- The game shows Harvestmonth 419. What the books do later is never done or pre-empted by the player.
- **How anyone moves or fights comes from the books (24 Dec):** "From now on before a decision is made about the animations or fighting style consult the lore and build off of that." Before choosing a move, a weapon's use or a fight rule, read every line on that person or creature in all four books and the bibles, quote them in the phase's record, and build on them. (Phases 214 and 217 said the hand-press only locks glass, from one chapter; Book Three has it take any person's name.)
- **The story in order (Phase 158):** no person, quest or place before or after its time. Run `test/order158.test.js` every phase.

**The order of work (24 Dec):** the NPCs' motion now, then the entire game designed and built, then the engine upgrades kept in `ROADMAP.md` ("After the game is built").

**One detail level (12 Dec):**
- "The overall goal is to only have one detail level and this is going to be as high as I can get it." Make everything right at the highest level first.
- "The original detail can stay as a choice but do not plan anything in the game around the lower quality level." Original stays in Options; nothing is designed, pictured or held back for it.

**Showing him the work:**
- **Pictures and GIFs only in Cinematic (13 Dec).** Read the LIVE preset (and that the 3D view is drawing, `R3D.active()`) before every shot, and log it. Phase 195's first pictures said "cinematic" but drew the flat view; they were retaken.
- Send pictures as the work goes, and put them in the README.

**How to work:**
- **Use every skill that applies (13 Dec),** name them in each record, and run a code review before every merge (see §5).
- **Every update goes into Vol VIII,** newest first, in the same commit as the code it describes. A record goes in `story/Game Layer/`, and the README and ROADMAP are updated too.
- **No French for now (16 Dec):** "don't worry about doing anything in French anymore, I'll get back to it at some point". Write no `tools/i18n` pairs until he raises it.
- **Merge pull requests after CI succeeds,** and tell him.
- **Keep his decisions list,** and end every report with the model and effort the next step needs.

**What the world must be like:**
- **No empty places, rooms lived in (Phase 160), dress by place (Phase 182), a living world (Phase 155).** Every place is peopled and furnished as the books allow, with enough beds for its people. People go between places a few at a time. Places that look different have people dressed differently.
- **Co-op (12 Dec):** "the other player should see exactly what the first player sees." Co-op stays out of the extras (the Organum, the Valley) for now (13 Dec).
- **The Organum** sounds only when a law is passed (the writ chord), never on the hour.

**Code rules:**
- All art is made in code except the portraits.
- No `Math.random` in anything new. Never change the order of the game's own random draws.
- Nothing that decides game behaviour may be timed by the wall clock.
- Setup never consumes `Math.random`.
- `js/mast123.js` stays the LAST script tag.
- After any `?v=` bump and after merge-pairs, run `node tools/pwa/precache.js` (CI runs `--check`).

## 3. The polish run: what to do, by what it would give

Each item names where it was found. Check each against `main` first: some may move once others are fixed.

**A. Tests that are not reliably green**
1. **`partner19`, the single-player trace check:** some pages kill the legionnaire and some don't. It failed 2 of 5 on main and 4 of 5 on Phase 195's branch, and the other 18 checks are green. It is frame-timing sensitive (the 29 Nov optimisation record). Build a loop and find out whether Phase 195 raised the rate or the sample was small (Phase 195 record).
2. **`mast123`, the hound count at the clearing's mast:** red once, green on rerun (Phases 190 and 194). Find the cause rather than calling it load.
3. **`sync19`:** occasional load-timing checks (Phase 195 record). `net19` is now green (Phase 193), but slow: 138–827 s per run.
4. **`kit12`** passes alone (75/75) but runs out of memory beside another browser.

**B. Speed** (records: `story/Game Layer/Optimisation of 9 Dec 2026.md`, `Optimisation of 12 Dec 2026.md`)
1. **Arriving at Port Cantabile:** worst frame 2.1 s (was 4.3 s). Rig people on the approach.
2. **Starting an extra:** 3.5–5 s. There is a plan in the 12 Dec record §7, and 91 modules wrap `buildAllMaps`.
3. **The Deep Woods crash in the classic view:** +3–5 ms a frame. The owner kept per-pixel lighting (13 Dec), so look elsewhere.
4. **The guest's page stalls 6–12 s** while the host starts a game (Phase 193).
5. **Real devices:** the owner plays on a laptop with no graphics card and a Moto G Power phone. Profile with `tools/dev/speed.js` (see the `octave-optimisation-pass` skill).

**C. Visual seams**
1. **Old block figures** left in places, and **the Hollow's visitors** not shown in 3D.
2. **Flags and pennants** don't sway in the wind (Phase 183's wind is there to drive them). **Smoke** has a gap between puffs.
3. **The classic view's limits at the crash:** standing in the roof breach, the tear's edges read as slopes, and the turned sods are flat (Phase 190).
4. **Oakhaven's lamplighters** start their rounds at different lamps on different pages. Their clothes are now stable, but the rounds aren't (Phase 191).
5. **Co-op's 28-tile window:** things other than critters are sent only within 28 tiles of the guest, but Cinematic draws about 34 tiles out (Phase 195).

**D. Then the plan to put to the owner:** fold Low, Medium, High and Ultra into the one top level, keep Original, and let the picture's sharpness lower itself on slow devices. Show him the plan before building.

**E. Then the content, in his order:**
- W6 (approved 12 Dec; lore brief: Phase 166);
- the voices you can't see;
- the week;
- renaming the Reach's Umber;
- the faces (234 people still borrow a portrait; `tools/faces/PROMPTS.tsv`, about eight a day on the free Hugging Face account).

**Only a person can do these:** play on his phone and laptop (speed, and whether the sights are too faint on a phone); co-op with his brother on two devices on a real network; a full playthrough in English and French.

## 4. Waiting on the owner

Nothing built is waiting on him. Open:
- **The preset fold (§3 D):** the plan has to be shown to him first.
- **Co-op in the extras:** he chose not to for now (13 Dec).
- The older open questions are in `ROADMAP.md` and in each record's "for the owner" section.

## 5. How the work is done here

**The skills** (the owner's own, in `/root/.claude/skills/…`, loaded with the Skill tool):
- `octave-phase-cycle`: the whole loop, from reading the books to shipping.
- `octave-lived-rooms`: furnishing and peopling an interior with `js/lived160.js`.
- `octave-optimisation-pass`: measuring and speeding up.

With them use:
- `mattpocock-skills:tdd`, `diagnosing-bugs`, `code-review` and `codebase-design`;
- `agentic-council:tuner-performance-audit`, `skeptic-edge-case-enumeration` and `craftsman-testing-strategy`;
- `design:ux-copy` and `accessibility-review` for new text or UI.

**The code review before every merge:** two independent reviewers run in parallel.
- **Standards:** the rules in §2 plus Fowler's smells.
- **Spec:** the owner's ruling and the books, checked against the code, not the record.

Send the branch back with one fix list. Twice on 13 Dec this caught real faults: Orrin Pale in two places at once, a silent version mismatch, and reduced motion ignored on the guest.

**The machine:**
- It has 2 cores, about 8 GB and no graphics card.
- **Run one browser at a time.** A second browser gets one of them killed for memory. Wrap every browser job: `/home/claude/one-browser.sh node test/<suite>.test.js` (it holds both of `tools/dev/browser.sh`'s slots). Don't put `tools/dev/browser.sh` inside it: on 12 Dec that deadlocked, and the script now drops it by itself.
- Serve each worktree on its own port: `python3 -m http.server <port> --bind 127.0.0.1`.
- Run tests with `PREVIEW_URL=http://127.0.0.1:<port> PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright` (the machine's own Playwright; a newer one draws differently).
- **Before trusting a result, check the port serves the worktree you mean.** A stale server on a port has fooled two runs.
- Never `pkill -f` a broad pattern; kill only your own pids.
- **Server restarts happen** (four times on 12–13 Dec). They stop servers, background commands and agents, but not worktrees. Resume an agent with SendMessage to its id, and commit and push often.

**Parallel builds:**
- One git worktree per build (`.claude/worktrees/<branch>`), cut from `origin/main`.
- Agents can't spawn agents, so the coordinator spawns every one.
- A shared rules file worked well (on 12–13 Dec it was `/home/claude/army/RULES_12DEC.md`; recreate it).
- Ask each agent for a short report with picture paths, and look at every picture yourself before sending it on.

**Merging:**
- Commit by explicit paths, with the session's attribution lines.
- Open the pull request by the REST route: `gh api repos/PissPotPatsy/echoes-of-the-shattered-octave/pulls -f base=main -f head=<branch> -f title=... -F body=@file --jq .number`. `gh pr create` does not work here.
- Wait until `commits/<sha>/check-runs` shows two `completed:success`, then merge at that sha: `gh api -X PUT .../pulls/<n>/merge -f merge_method=merge -f sha=<sha>`.
- Then run `git fetch origin main && git update-ref refs/remotes/origin/main FETCH_HEAD`.
- Docs-only pull requests have no check runs; merge them directly.

**Merging main into a branch:**
- For `locales/story/fr.json` and `sw.js`, take main's copy, then re-run merge-pairs and precache.
- For `index.html`, keep the highest `?v=` of each script. If both sides changed a script, use the highest plus one. `mast123.js` stays last.
- For Vol VIII, keep both entries, main's first.

**Project docs:** `project_write` with `local_path` needs the file read in full in the conversation after its last edit. Write each record to the Project as `claude/Game - <title> (record).md`.

## 6. Account notes (from the 4 Dec move)

- **Saved games** live in the browser under the game's web address. Don't take the old address down before anyone who plays has moved.
- **Pages** must stay switched on (Settings → Pages → Source "GitHub Actions"). The desktop build's signing secrets do not travel with the repo.
- **Keep a copy of the repo besides GitHub.** It holds the only copies of several books.
