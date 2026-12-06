# Phase 140: the wheel at the shift change (record)

*6 December 2026. Plan ID **P1.1** — its second half, the wheel; the first half (the callings, part three, 127b) is not built, and 127D §3.4, §3.5 and §6.8 carry it. Repo number **140**. Branch `p140-wheel`, from `main` at `51deb95`. **A design, two new tools, a shared open and a guard fix in two old ones:** no game code, no in-game line, no asset and no test changed.*

## Why this phase exists

The owner asked to start P1.1 as Phase 140 at high effort, "with the wheel's mesh and frame hash checks". P1.1's full section is not in the repo — the plan's text ends at P0.1 — so this phase is the wheel's half: the design for the builder, the two hash tools the old tools cannot be, and the guard fix those old tools need.

## 1. The design

`story/Game Layer/Phase 140 - The wheel at the shift change (design, for the builder).md`, 203 lines: the ruling (R26, 7:22 am: "decision 1 yes"), the books (MS 1713, 1741, 1767), the turn, the switch, the four checks, the build plan, the cut from P1.1, and the owner's questions.

In one paragraph: the wheel is the two quads of the `e78_sheave` at the quarry headframe's head (`js/eaves78.js` ll. 912-913). At each shift change it turns **a full turn** over 1.6 s — down at six, the code's own change (`js/life74-smallplaces.js` ll. 33-36), one way; up at the Listening Hour, the book's and the greet's (`TX.dayGreet`, `js/quarrywork127.js` l. 46), the other way, `[PROPOSED]`. It is **3D only**: the classic view never moves (R26; 127D l. 527). It is always its own small mesh, drawn in a new pass at order 25; the switch `GFX.wheel140` is on in the preset table (`js/presets.js` ll. 323-337), persisted by `PRESETS.keep`; its seam is not new (`QUARRYWORK127.fight()`, api l. 367, rule ll. 22-23; `GFX.quarryWork`; six from `G.tod` 0.25). 90° was rejected: a quarter turn would rest turned, and every rest frame after six would differ from main's until the up.

## 2. The guard fix (the two old hash tools)

`tools/dev/meshhash.js` and `tools/dev/framehash.js` waited for `Engine.sprites.proctor`. No such object exists in this build: `Engine.sprites` holds the sprite textures (`p_barrel`, `p_crate`, `crow_stand`, `rat_idle`, … — probed in the live game), so `Engine.sprites.proctor` is undefined and both tools wait forever.

Both now wait on the **boot** — `EAVES78`, `Engine.canvas` and `G.state === 'title'` — and read `G.maps` only after their own create flow (the title's "Begin", the name, out into the game) has started a game: `G.maps` does not exist at the title. The click sequence is unchanged (the game's steps are all present), and the hashes are unchanged: `meshhash` still extends `R3D.extendMesh`; `framehash` still reads `Engine.canvas`.

## 3. The two new tools

| File | What it hashes | Why the old tools cannot |
|---|---|---|
| `tools/dev/wheelhash.js` (43 lines) | the wheel's two quads at 0°, 90°, 180° and 270°, vertex by vertex | `meshhash` hashes the merged mesh, which on main includes the wheel and after the build does not (`Engine.sprites.proctor` is not the only stale bit: `R3D.extendMesh`'s extension runs after eaves78's) |
| `tools/dev/r3dframehash.js` (44 lines) | the 3D view's PNG frame at six and noon, pinned as `framehash` pins its clocks | `framehash` hashes `Engine.canvas`, the 2D canvas (`tools/dev/framehash.js` ll. 35-37) |

Both read the maps' extras through `EAVES78.planOf` — no map load and no separate wheel — so they run on main today, after their own create flow has started a game. The boot guard and that flow live once, in `tools/dev/open140.js` (12 lines), which all four tools require.

## 4. What was measured, on the live game

- The headframe is one building extra on the `clearing` map ("Outside the Hedge"), labelled "The quarry headframe", at (20.5, 3), `z` 1 — and the extra really carries `z` (`js/eaves78.js` l. 353).
- The wheel sits at `wz` 4.06 (`wr` 0.5, `z1 = z + 2.7`, `wz = z1 + wr * 0.72`, ll. 912-913).
- Its four hashes today: `1c2f0825` (0°), `ba9da905` (90°), `c2bbf395` (180°), `cdd89c7d` (270°) — all four differ, so the turn will be visible.
- The classic view at the clearing, in one run from a fresh game, with `framehash`'s own pin — the `deco` entities only (`framehash.js` l. 29), scale 2, the terrace at (14.5, 11), 0.35 rad, pitch 0.15, the scenes `['clearing', 14.5, 11, 0.35, 0.25]` and `['clearing', 14.5, 11, 0.35, 0.5]`, now in its list: `f9c4faf4 640x400` at six and `de839098 640x400` at noon. **These are not absolute**: the frame follows the map's decorations, which follow the game's story flags, so two runs from different games differ (`d04e77ae`/`2991aa10` in the audit's, `a0c826d9`/`623b564a` over all entities in an earlier one). The check compares two builds started the same way, not the bytes.
- The globals the tools use exist: `G.maps`, `EAVES78.planOf`; `Engine` is a global lexical binding (`window.Engine` is undefined — the old probes read `window` and saw nothing); `#r3d21-gl` is the 3D canvas (`js/r3d21.js` l. 248); `Engine.canvas` is the 2D one.

## 5. What was run, and what was not

- **The 12 Node suites:** 11 are green (`books`, `desktop`, `library26`, `phase1-integration`, `phase1_completion`, `phase2`, `phase3`, `phase4567`, `pixelfolk75`, `security`, `walls77`); `text121` does not run here (`Cannot find module '/opt/npm-tools/node_modules/acorn'`).
- **`precache --check`:** `sw.js is current (4b3d862f6c8f)` (no `?v=` changed).
- **The tools' Node entry points have not been run here**: this sandbox's Chromium cannot start (`libglib-2.0.so.0` is absent). Their flow was run instead — the boot guard at the title (`G.maps` false), the title's "Begin", the name, play, `G.maps` true, the headframe, `1c2f0825`/`ba9da905`/`c2bbf395`/`cdd89c7d` — in the platform browser, and printed the four hashes; the records above are that run. The classic view's numbers are `framehash`'s own pin, which renders the `deco` entities only, and they follow the game's story flags — one run: `f9c4faf4` and `de839098`, 640x400.
- **`r3dframehash`'s frames are the baseline, not a number**: its PNG screenshots need a browser, and the platform browser was not driven through them this turn.
- **No push and no PR**: there is no git credential and no `gh`; `ROADMAP.md` is 337 KB and the GitHub integration writes whole files, so this branch (or a patch bundle) is for the owner to apply.
- **127b is not built**: the callings, part three, is pointed at 127D §3.4, §3.5 and §6.8, not restated or built here.

## 6. The picture

`screenshots/p140/140-before.png` — the clearing at the foot of the pit-head in the first-person view ("Outside the Hedge · clear"), where the wheel stands above. It does not show the wheel itself: the wheel is at the head of the frame, above the player's eye, and the three terrace pictures (§6.5 of the design) are the build's to take.

## 7. The audits (three passes this turn)

1. **First:** the mesh proof could not be run as written — `meshhash` includes eaves78's headframe, so the merged hash cannot equal main's once the wheel is separate; the six and noon scenes were missing; a 90° turn was claimed to be "the same picture", and 180° to differ.
2. **Second:** a classic mid-turn scene `framehash` cannot render (no delta per scene), a suite that does not exist (`test/quarrywork127.test.js`), a duplicated pass, and a `shiftChange()` export invented.
3. **Third:** the invented seam replaced by the existing `fight()`/`quarryWork`/`G.tod`; the up-turn marked `[PROPOSED]`; the headframe's map named (`clearing`); the stale guard found and fixed in the old tools; the two new tools written. After that, the acceptance it names — the four hashes — was measured and is in §4.

## 8. The [PROPOSED] list

- the up-turn at the Listening Hour — the book's and `TX.dayGreet`'s "up at the Listening Hour", not a shift change in code (design §3.1; record §1);
- the turn's direction (the way the cable runs; reversed at the up) — design §7, question 1;
- the pictures' three views from the terrace — design §6.5 and §7, question 6;
- 127b's lines, when they are built, are listed in 127D's record, not here.

## 9. Rulings needed

1. Is **a full turn** at each change right, or should the wheel return at the Listening Hour instead (design §7, question 1)?
2. Is the up-turn the book's, and is it at the Listening Hour (question 2)?
3. Where are the three pictures taken from — the terrace, with the wheel above the plank shed (question 6)?

## 10. Next model and effort

- **The build** (the wheel's mesh, the switch, the pass and the eight checks): **Sonnet, high effort** — `js/wheel140.js`, `js/presets.js`, the pass list, `test/wheel140.test.js`, against the design's §3.4 checks.
- **Before it, 127b** (the callings, part three): **Sonnet, high effort** — 127D §3.4, §3.5 and §6.8.
- **The owner's run:** `test/wheel140.test.js` (the 8 checks) with `PREVIEW_URL`/`PLAYWRIGHT_MODULE`; `test/callings127.test.js`, `test/life74.test.js`, `test/eaves78.test.js`, `test/rooms137.test.js`; and the two new tools with a Playwright installed (`PLAYWRIGHT_MODULE`, `PLAYWRIGHT_BROWSERS_PATH`).
