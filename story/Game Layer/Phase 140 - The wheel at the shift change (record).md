# Phase 140: the wheel at the shift change (record)

*6 December 2026. Plan ID **P1.1** — its second half, the wheel; the first half (the callings, part three, 127b) is built separately in Phase 141 (PR #18), not on this branch; 127D §3.4, §3.5 and §6.8 carry its design. Repo number **140**. The design and the tools are on branch `p140-wheel`, from `main` at `51deb95`; the build is on `p140-wheel-build` (§11). **The design phase: a design, two new tools, a shared open and a guard fix in two old ones — no game code, no in-game line, no asset and no test changed. The build: §11, `js/wheel140.js` and its checks.***

## Why this phase exists

The owner asked to start P1.1 as Phase 140 at high effort, "with the wheel's mesh and frame hash checks". P1.1's full section is not in the repo — the plan's text ends at P0.1 — so this phase is the wheel's half: the design for the builder, the two hash tools the old tools cannot be, and the guard fix those old tools need.

## 1. The design

`story/Game Layer/Phase 140 - The wheel at the shift change (design, for the builder).md`, 203 lines: the ruling (R26, 7:22 am: "decision 1 yes"), the books (MS 1713, 1741, 1767), the turn, the switch, the four checks, the build plan, the cut from P1.1, and the owner's questions.

**Changed on 6 December 2026 (the owner's ruling):** the turn is now three slow turns over thirty seconds, eased from rest and to rest (`TURN_S = 30`, `TURNS = 3`), because one turn in 1.6 s was over before anyone could see it. The 1.6 s below is the turn as first built; `test/wheel140.test.js` now checks 80° five seconds in, and the hold and the window's edge at thirty seconds.

In one paragraph: the wheel is the two quads of the `e78_sheave` at the quarry headframe's head (`js/eaves78.js` ll. 912-913). At each shift change it turns **a full turn** over 1.6 s — down at six, the code's own change (`js/life74-smallplaces.js` ll. 33-36), one way; up at the Listening Hour, the book's and the greet's (`TX.dayGreet`, `js/quarrywork127.js` l. 46), the other way, `[PROPOSED]`. It is **3D only**: the classic view never moves (R26; 127D l. 527). It is always its own small mesh, drawn in a new pass at order 25; the switch `GFX.wheel140` is on in the preset table (`js/presets.js` ll. 323-337), persisted by `PRESETS.keep`; its seam is not new (`QUARRYWORK127.fight()`, api l. 367, rule ll. 22-23; `GFX.quarryWork`; six from `G.tod` 0.25). 90° was rejected: a quarter turn would rest turned, and every rest frame after six would differ from main's until the up.

## 2. The guard fix (the two old hash tools)

`tools/dev/meshhash.js` and `tools/dev/framehash.js` waited for `Engine.sprites.proctor`. No such object exists in this build: `Engine.sprites` holds the sprite textures (`p_barrel`, `p_crate`, `crow_stand`, `rat_idle`, … — probed in the live game), so `Engine.sprites.proctor` is undefined and both tools wait forever.

Both now wait on the **boot** — `EAVES78`, `Engine.canvas` and `G.state === 'title'` — and read `G.maps` only after their own create flow (the title's "Begin", the name, out into the game) has started a game: `G.maps` does not exist at the title. The click sequence is unchanged (the game's steps are all present), and the hashes are unchanged: `meshhash` still extends `R3D.extendMesh`; `framehash` still reads `Engine.canvas`.

## 3. The two new tools

| File | What it hashes | Why the old tools cannot |
|---|---|---|
| `tools/dev/wheelhash.js` (43 lines) | the wheel's two quads at 0°, 90°, 180° and 270°, vertex by vertex | `meshhash` hashes the merged mesh, which on main includes the wheel and after the build does not (`Engine.sprites.proctor` is not the only stale bit: `R3D.extendMesh`'s extension runs after eaves78's) |
| `tools/dev/r3dframehash.js` (44 lines) | the 3D view's PNG frame at six and noon, pinned as `framehash` pins its clocks | `framehash` hashes `Engine.canvas`, the 2D canvas (`tools/dev/framehash.js` ll. 35-37) |

Both read the maps' extras through `EAVES78.planOf` — no map load and no separate wheel — so they run on main today, after their own create flow has started a game. The boot guard and that flow live once, in `tools/dev/open140.js` (26 lines), which all four tools require.

## 4. What was measured, on the live game

- The headframe is one building extra on the `clearing` map ("Outside the Hedge"), labelled "The quarry headframe", at (20.5, 3), `z` 1 — and the extra really carries `z` (`js/eaves78.js` l. 353).
- The wheel sits at `wz` 4.06 (`wr` 0.5, `z1 = z + 2.7`, `wz = z1 + wr * 0.72`, ll. 912-913).
- Its four hashes today: `1c2f0825` (0°), `ba9da905` (90°), `c2bbf395` (180°), `cdd89c7d` (270°) — all four differ, so the turn will be visible.
- The classic view at the clearing, in one run from a fresh game, with `framehash`'s own pin — the `deco` entities only (`framehash.js` l. 29), scale 2, the terrace at (14.5, 11), 0.35 rad, pitch 0.15, the scenes `['clearing', 14.5, 11, 0.35, 0.25]` and `['clearing', 14.5, 11, 0.35, 0.5]`, now in its list: `f9c4faf4 640x400` at six and `de839098 640x400` at noon. **These are not absolute**: the frame follows the map's decorations, which follow the game's story flags, so two runs from different games differ (`d04e77ae`/`2991aa10` in the audit's, `a0c826d9`/`623b564a` over all entities in an earlier one). The check compares two builds started the same way, not the bytes.
- The globals the tools use exist: `G.maps`, `EAVES78.planOf`; `Engine` is a global lexical binding (`window.Engine` is undefined — the old probes read `window` and saw nothing); `#r3d21-gl` is the 3D canvas (`js/r3d21.js` l. 248); `Engine.canvas` is the 2D one.

## 5. What was run, and what was not

- **The 12 Node suites (the design phase's run):** 11 are green (`books`, `desktop`, `library26`, `phase1-integration`, `phase1_completion`, `phase2`, `phase3`, `phase4567`, `pixelfolk75`, `security`, `walls77`); `text121` does not run here (`Cannot find module '/opt/npm-tools/node_modules/acorn'`). The build's run is §11.
- **`precache --check` (the design phase):** `sw.js is current (4b3d862f6c8f)` (no `?v=` changed). The build's is §11 (`d25fb8603732`).
- **The tools' Node entry points have not been run here**: this sandbox's Chromium cannot start (`libglib-2.0.so.0` is absent). Their flow was run instead — the boot guard at the title (`G.maps` false), the title's "Begin", the name, play, `G.maps` true, the headframe, `1c2f0825`/`ba9da905`/`c2bbf395`/`cdd89c7d` — in the platform browser, and printed the four hashes; the records above are that run. The classic view's numbers are `framehash`'s own pin, which renders the `deco` entities only, and they follow the game's story flags — one run: `f9c4faf4` and `de839098`, 640x400.
- **`r3dframehash`'s frames are the baseline, not a number**: its PNG screenshots need a browser, and the platform browser was not driven through them in the design phase. The build read them (§11).
- **Pushed, with PR #19**: `p140-wheel-build` is on GitHub, and PR #19 (stacked on #17, `p139-docs-truth`) carries this branch. The older `p140-wheel` branch is the design-phase sibling, not the build; do not merge it.
- **127b is not built on this branch**: the callings, part three, is built in Phase 141 (`p141-penitent`, PR #18); this branch is the wheel only.

## 6. The picture

`screenshots/p140/140-before.png` — the clearing at the foot of the pit-head in the first-person view ("Outside the Hedge · clear"), where the wheel stands above. It does not show the wheel itself: the wheel is at the head of the frame, above the player's eye. The build's four pictures (§11) are taken from the closer view at (16.5, 9.5), not the design's terrace (14.5, 11); the design's terrace view is still §9 Q3.

The build's four pictures are §11: the headframe at six −10 s, six +0.5 s, noon and the up-turn.

## 7. The audits

**The design phase (three passes):**

1. **First:** the mesh proof could not be run as written — `meshhash` includes eaves78's headframe, so the merged hash cannot equal main's once the wheel is separate; the six and noon scenes were missing; a 90° turn was claimed to be "the same picture", and 180° to differ.
2. **Second:** a classic mid-turn scene `framehash` cannot render (no delta per scene), a suite that does not exist (`test/quarrywork127.test.js`), a duplicated pass, and a `shiftChange()` export invented.
3. **Third:** the invented seam replaced by the existing `fight()`/`quarryWork`/`G.tod`; the up-turn marked `[PROPOSED]`; the headframe's map named (`clearing`); the stale guard found and fixed in the old tools; the two new tools written. After that, the acceptance it names — the four hashes — was measured and is in §4.

**The build's audits (three passes):**

4. **First:** a fight starting mid-turn rewound the wheel to rest; the test lacked the design's mesh-at-three-times, classic-at-six-and-noon and fight-frame checks, and its live turn check read only two x values; the record's precache hash, 4240 triangles and "measured as written" were stale. Fixed: the hold, the live 96-float geometry check at four angles, the build/classic/fight frames, the corrected record.
5. **Second:** the hold's release jumped forward to the clock's angle (or snapped to rest); `open140` had no waits and an unconditional intro skip; the record did not carry the build's audits. Fixed: the cancel (held on release, rest at the window's edge), the release checks, the waits and guarded skip, this section. The wheel's corners/UV/relief are still stated in three places (the module, eaves78's off path, the tool); the off path must keep main's bytes, and the tool reads the plan, so the duplication is deliberate for now.
6. **Third:** the up-turn's live 96 floats and the start-of-window hold were in the code but not in the test; the header still said "frozen mid-turn"; the record called the pictures terrace views and had stale line/audit counts. Fixed: the up-turn and start-of-window checks, the header, the pictures' camera, `open140` 26 lines, three audits, 127b's place.

## 8. The [PROPOSED] list

- the up-turn at the Listening Hour — the book's and `TX.dayGreet`'s "up at the Listening Hour", not a shift change in code (design §3.1; record §1);
- the turn's direction (the way the cable runs; reversed at the up) — design §7, question 1. The build takes six = +1 and the up = −1 (the tool's positive rotation); the owner can reverse it by swapping the two signs in `js/wheel140.js`;
- the pictures' three views from the terrace — the design's Q6; the build's four are from the closer view at (16.5, 9.5), which shows the wheel, and the terrace remains the owner's question;
- the in-place route — the wheel keeps its eight vertices in the merged mesh, moved in place, rather than the design's separate mesh/pass (a)/(b); the builder's choice, `[PROPOSED]`; the owner can rule;
- the mid-turn hold and cancel — a fight (or `GFX.quarryWork` off) starting inside the 1.6 s holds the wheel where it is; a release inside the window stays held (no forward jump), and the window's edge returns it to rest in one write; `[PROPOSED]`;
- 127b's lines, when they are built, are listed in 127D's record, not here.

## 9. Rulings needed

1. Is **a full turn** at each change right, or should the wheel return at the Listening Hour instead (design §7, question 1)?
2. Is the up-turn the book's, and is it at the Listening Hour (question 2)?
3. Where are the pictures taken from — the design's terrace (14.5, 11, 0.35 rad, pitch 0.15), with the wheel above the plank shed, or the build's closer view (16.5, 9.5, −0.96 rad, pitch 0)? The four are from the closer view.
4. Is the in-place route right, or the design's (a) or (b)?
5. Does a fight stand the turn down as the build has it — hold the pose, stay held on release, return to rest at the 1.6 s edge — or should the turn resume, or be rewound at once?

## 10. Next model and effort

- **The build** (the wheel's mesh, the switch, the turn and the eight checks): **done, this turn** — §11; `js/wheel140.js`, the eaves78/r3d21 edits, `test/wheel140.test.js`, `tools/dev/wheelhash.js`, `tools/dev/r3dframehash.js`.
- **127b** (the callings, part three) is built in Phase 141 (`p141-penitent`, PR #18), not here — 127D §3.4, §3.5 and §6.8.
- **The owner's run:** `test/wheel140.test.js` (the eight design checks and the extras, §11) with `PREVIEW_URL`/`PLAYWRIGHT_MODULE`; `test/callings127.test.js`, `test/life74.test.js`, `test/eaves78.test.js`, `test/rooms137.test.js`; and the two new tools with a Playwright installed (`PLAYWRIGHT_MODULE`, `PLAYWRIGHT_BROWSERS_PATH`).

## 11. The build (6 December 2026)

The build is on branch `p140-wheel-build`, from `4758249` (the design and the two tools). It is one new file, `js/wheel140.js`; edits to `js/eaves78.js` (the wheel's quads go through the module), `js/r3d21.js` (a twelve-line `meshUpdate` accessor), `index.html` (the script tag) and `sw.js` (the precache); the test; the three tools; and the docs and four pictures. `GFX.wheel140` is pushed into `GFX.FX` and kept by `PRESETS.keep`; the preset rule makes it on in every preset but Original, and off, eaves78's old path is untouched.

**The route, and why it is not the design's (a).** The design put the wheel in its own mesh and a pass at order 25. Built that way, no rest frame could be main's: a separate pass draws the sheave with another program (the world shader's fog, light and detail path is CORE's and not exposed), and appending the quads from a mesh extension moves every vertex eaves78 adds after the headframe. So eaves78 appends the two quads through `WHEEL140.append` **at the wheel's own point in its build**, with the same `B.vert`/`B.quad` calls and the same bytes as before, and the module keeps their eight vertices. At a change it writes that range back with `R3D.meshUpdate`, turned about the axle; at rest it writes the base range back. The merged mesh is byte-identical with the switch on and off, and a rest frame writes nothing at all. This is the builder's route, not the design's (a) or (b); it is recorded here because it is stronger on the design's own acceptance test (every rest frame is main's), and because the merged buffer can turn a part of itself by its vertex range — R26's "making that part of the mesh move" — without a rebuild.

**The turn.** A pure function of `G.tod` while uninterrupted, not a timer: 1.6 s of the game's 90 × 24 s day after six (`tod` 0.25) and after the Listening Hour (`tod` 19/24, `[PROPOSED]`), the six turn one way and the up-turn the other (also `[PROPOSED]`), a full 360° each so every rest hour is the start angle. A fight (`QUARRYWORK127.fight()`) or `GFX.quarryWork` off holds the wheel where it is; a release inside the window stays held, and the window's edge returns it to rest in one write. Nothing is saved: a loaded game, a slept hour or a pinned clock all agree **except during a hold**, which a load does not carry (the load shows the clock's pose).

**Measured.** The wheel's own hashes are the design's, byte for byte: `1c2f0825`, `ba9da905`, `c2bbf395`, `cdd89c7d` at 0°, 90°, 180° and 270°. Half a second in, the angle is 112.5° down and −112.5° up. The clearing's merged mesh is byte for byte the same with the wheel on, off and on again in one run (the run's hash moves with the game state — `c2866173` in the last, `d4bada00` in an earlier one — so the record does not pin it; the wheel's own bytes are the same) — 8008 vertices, 4240 to 4244 triangles — so the switch changes no byte of it. The 3D canvas at six −10 s, six, six +2 s and noon is the switch-off frame; at six +0.5 s it differs; the second draw of the same frame hashes the same. A fight at rest leaves the frame the switch-off frame. Each frame is read twice: the first frame after a rebuild can upload a texture and differ by a pixel, so the test hashes the settled second frame. The live 96 floats are the wheel's geometry at 112.5°, at 90°, 180° and 270°, and at the up-turn's −112.5° (max error 1.3e-7; the texture/material floats unchanged), and a fight starting at 112.5° writes nothing — the wheel holds, it does not rewind; a release at six +1 s writes nothing (no forward jump to 225°), and at six +1.7 s it writes the base once. The classic 2D canvas at six, six +0.5 s and noon is the same with the switch on and off, read with the sky's stars, the windbells' leaves and the flash/motion passes held still: those move by their own clocks (10 to 46 pixels a render) and are not the wheel. Held still, and with the clearing's walkers out of the frame, twelve consecutive classic draws were bit-identical; the test itself compares each pair with the walkers present. So the claim is that the switch does not alter the still classic frame, not that the living classic view is static. A save made at six +0.5 s restores its clock and day and has no wheel field.

**Checks run.** `test/wheel140.test.js` was run end-to-end on 6 December 2026 against a local server on port 4176: the final 28-check form **ALL PASS (28)** in two runs (an earlier 25-check form also passed twice, before the last three checks were added). It ran in a private Playwright 1.65.2 (Chromium 1255) under `$HOME/pw`, with the browser in `$HOME/.cache/ms-playwright` and the base image's missing X/glib libraries unpacked under `$HOME/sysroot` (library path only; no root, and no change to the repo's `package.json` or lockfile):

```
LD_LIBRARY_PATH=$HOME/sysroot/usr/lib/x86_64-linux-gnu:$HOME/sysroot/lib/x86_64-linux-gnu \
PLAYWRIGHT_MODULE=$HOME/pw/node_modules/playwright PREVIEW_URL=http://127.0.0.1:4176 \
node test/wheel140.test.js
```

**The install, if it has to be repeated.** `mkdir -p $HOME/pw && cd $HOME/pw && npm init -y && npm i playwright@1.65.2 && ./node_modules/.bin/playwright install chromium`. This image has no X/glib libraries and no root: with `apt-get`'s lists, state and cache redirected into `$HOME/apt`/`$HOME/debs`, the 17 direct packages (`libx11-6 libxcomposite1 libxdamage1 libxext6 libxfixes3 libxrandr2 libasound2t64 libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libdbus-1-3 libgbm1 libglib2.0-0t64 libnspr4 libnss3 libxcb1 libxkbcommon0`) were fetched with `--download-only --no-install-recommends` and unpacked with `dpkg-deb -x` into `$HOME/sysroot`; nothing was installed system-wide and the repo's manifest was not touched.

The run found and fixed five harness faults, none in the game: (1) the first page-side block used the Node-only `SIX`/`SEC`/`LISTEN`, now passed into `page.evaluate`; (2) in this sandbox the boot view was left on Auto and unshown, so no 3D mesh was ever built — the test now forces the 3D view and waits for its first draw, and the mesh check requires a real hash and vertex count instead of comparing `{error:'no mesh'}` with itself; (3) the rest/turn mesh captures are checked individually and against the off build; (4) the live checks assert the wheel's 96-float range exists, so "no write" cannot pass on a null range; (5) the classic view's stars, windbells leaves and flash/motion passes are held still for the on/off comparison — they animate by their own clocks (10 to 46 pixels a render) and are not the wheel. The merged mesh hashed `c2866173` at 8008 vertices and 4244 triangles in this run; the live 96 floats match the wheel's geometry to 1.3e-7 at 112.5°, 90°, 180°, 270° and −112.5°; the 3D rest frames equal their switch-off frames, the mid-turn frame differs, a fight at rest is the switch-off frame, and a fight at the window's opening holds at rest; the classic view at six, six +0.5 s and noon is byte-identical with the switch on and off in both runs (and both views drew real content: six and noon differ); a live `GFX.wheel140` off at a turn writes nothing; the save keeps its clock and has no wheel field; a switch-off build drops the wheel's range; and there are no page errors.

Twelve Node suites are green on this tree: `books`, `desktop`, `library26`, `phase1-integration`, `phase1_completion`, `phase2`, `phase3`, `phase4567`, `pixelfolk75`, `security`, `walls77`, `eaves78`. `rooms137`, `callings127` and `life74` were not rerun in this pass. `node tools/pwa/precache.js --check` is current (`d25fb8603732`); `node tools/i18n/merge-pairs.js` merged 0 (no new text).

**Pictures** (same camera, 16.5, 9.5, −0.96 rad, pitch 0; the 3D canvas, cropped to the 864 × 432 view):

- `screenshots/p140/140-six-before.png` — six −10 s: still.
- `screenshots/p140/140-six-turn.png` — six +0.5 s: 112.5° into the turn.
- `screenshots/p140/140-noon.png` — noon: still, in full daylight.
- `screenshots/p140/140-up-turn.png` — the Listening Hour +0.5 s: the other way.

**What this changes in the design's checks.** The design's check 1 (the merged mesh main's at six −10 s, six +0.5 s and noon) and check 5 (the on mesh main's) are measured on the **built** mesh, which is main's byte for byte at all three times; check 6's "differs by the wheel's two quads" is measured on the **live buffer** — the 96 floats at the wheel's range, which is the wheel turned and nothing else (the build's own bytes stay main's). Check 4 is measured on the 2D canvas at six, six +0.5 s and noon. Check 7 is measured at rest (the 3D frame is the switch-off frame) and mid-turn (the hold, the release and the window's edge write nothing, nothing, and the base once). Checks 2, 3 and 8 are as written. The in-place route (`[PROPOSED]`) is why check 1 is the build and check 6 the buffer; the design's (a)/(b) cannot make the rest frame main's.
