# Phase 140: the wheel at the shift change (design, for the builder)

6 December 2026. **P1.1's second half.** The first half — the callings, part three (127b) — is designed in full in [`Phase 127 - The callings, part two (design, for the builder).md`](Phase%20127%20-%20The%20callings%2C%20part%20two%20(design%2C%20for%20the%20builder).md) §3.4, §5 and §6.8; this design does not re-decide it, and 127b is built first. **Read-only:** nothing in the repo was changed by this design.

**Abbreviations.** **MS** = `story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md`, by line. **127D** = the Phase 127 design named above. **R26** = `story/Game Layer/Rulings of 26 Nov 2026.md`. Code lines are from main at `51deb95` (P0.1's recount is a patch, unmerged; nothing here depends on it).

**The rule this design keeps.** Nothing is invented. The wheel turns because the owner ruled it (R26, 7:22 am: "decision 1 yes"), and it turns at the shift change because the books' cage does (MS 1767).

---

## 0. The short version, and the cut

- **What turns:** the quarry's headframe wheel — the sheave at the head of the pit-head, the two small quads carrying the `e78_sheave` texture (rim, hub, six spokes) at `js/eaves78.js` ll. 912-913.
- **When:** at the shift change — **down at six**, the code's own change (`js/life74-smallplaces.js` ll. 33-36; `js/quarrywork127.js` l. 10: "the change at six is life74's own"), and **up at the Listening Hour**, the book's and the greet's (`TX.dayGreet`, `js/quarrywork127.js` l. 46), not a shift change in code — **[PROPOSED]**. It is still at every other moment.
- **Where:** **the 3D view only.** The classic view's headframe is a flat picture in the classic map only (eaves78's own quads, `js/eaves78.js` ll. 353, 902-928) and never moves (R26; 127D l. 527).
- **How:** the wheel is **always its own small mesh**, drawn in a new pass at order 25 (between 'world' 20 and 'sprites' 30, §3.3); it turns **a full turn** over 1.6 s at each change (§3.2).
- **The switch:** `GFX.wheel140`, **on in the preset table** (`js/presets.js` ll. 323-337, `startValue`/`fxWanted`), persisted by `PRESETS.keep` (the pattern of `js/quarrywork127.js` ll. 51-58); off gives back today's still wheel exactly.
- **The checks:** with the switch off the merged mesh is main's, and with it on the merged mesh differs by the wheel's two quads only (`meshhash`); the wheel's own mesh is hashed by a **new** `tools/dev/wheelhash.js`; the classic view stays main's (`framehash`, with the quarry's six and noon scenes added); the 3D view is hashed by a **new** `tools/dev/r3dframehash.js` from a screenshot of `#r3d21-gl`. §3.4 owns the list.
- **Order:** after 127b (R26: "A later piece, after Phase 127b"). This design is written now because the owner asked to start P1.1 as Phase 140 with the wheel's checks; the callings, part three, goes first per 127D §6.8.

**The cut, honestly.** This is a small build — one moving part, one switch, four checks — but two of the four checks do not exist yet and are part of the build (§3.4). No new text, no French, no save change.

---

## 1. What exists today

| What | Where |
|---|---|
| The headframe: "four iron legs raked in, braced twice, a wheel at the head; a plank shed at its foot" | `js/eaves78.js` ll. 902-928 |
| The sheave's geometry: `Lsh = L_('e78_sheave')`, `wr = 0.5`, `wz = z1 + wr * 0.72` (`z1 = e.z + 2.7`); two quads at `e.y ± 0.02`, one unit across | `js/eaves78.js` ll. 912-913 |
| The sheave's texture: a pit-head wheel (rim, hub, six spokes) "on nothing" | `js/eaves78.js` ll. 524, 532, 559 (`e78_sheave`) |
| The headframe is a building extra (`b.extras`), and `eaves78` appends its quads to the map's merged mesh through `R3D.extendMesh` | `js/eaves78.js` ll. 353, 890-928, 975-976 |
| The headframe is one building extra, and it is on one map: `clearing` ("Outside the Hedge"), labelled "The quarry headframe", at (20.5, 3), `z` 1, ridge 1 | `EAVES78.planOf(G.maps.clearing)`, probed; `js/eaves78.js` l. 353 |
| The 3D view's mesh: one merged buffer per map, rebuilt when a reference or a cell signature changes; `invalidate()` and `extendMesh(fn)` | `js/r3d21.js` ll. 1150-1174, 2424 |
| The 3D view's passes, sorted by order: 'sky' 0, 'prepass' 10, **'world' 20**, 'sprites' 30, 'body' 40 (free), 'transparent' 50, 'post' 90; `addPass(p)` adds one, a pass with an existing name replaces it | `js/r3d21.js` ll. 69-92, 1388-1448, 2423, 2445 |
| The shifts: "the change at six is life74's own (kept)"; the day and night shifts on the quarry map; the men are LIFE60 walkers | `js/quarrywork127.js` ll. 7-23, 44-48, 147-166; `js/life74-smallplaces.js` ll. 33-36 |
| The quarry's shift switch (`GFX.quarryWork`), the pattern the wheel's switch follows | `js/quarrywork127.js` ll. 51-58 |
| `meshhash` (24 places, every vertex and index) hashes the **merged** buffer, so it includes eaves78's headframe (its extension is registered after the game's) | `tools/dev/meshhash.js` ll. 18-23; `js/eaves78.js` ll. 975-976 |
| `framehash` (14 places) hashes **`Engine.canvas`, the classic view**, even with its `r3d=1` flag; its quarry scene is `['quarry', null, null, 0, 0.4]` (tod 0.4) | `tools/dev/framehash.js` ll. 1-9, 33-44 |
| The hash tools expect Playwright at `/opt/npm-tools/node_modules/playwright`, or `PLAYWRIGHT_MODULE` | both tools, l. 6 (`const { chromium } = require(...)`) |

**What the wheel is not.** It is not a sprite or a decal, and nothing reads it: no light, no shadow, no collision, no save.

**The first half (127b).** The callings, part three, is built from 127D §3.4, §3.5 and §6.8 — the builder reads those sections and builds them before the wheel. This design does not restate them.

---

## 2. What the books give, and what the game must never do

**MS 1713:** "The water was gone. In its place, at the bottom of the bowl, stood the headframe." The pit-head is the quarry's centre; the game's map is built around it.

**MS 1741:** "The night-shift office was a plank shed against the foot of the headframe, full of the tick of instruments and the smell of lamp oil and wet slate." The game draws the shed (`js/eaves78.js` l. 914); the wheel is above it.

**MS 1767** — the reason it turns: "The cage went down on its cable in the dark — a hundred feet, two hundred — the stone walls of the shaft sliding past close enough to touch, lit by the single lamp Tobiah held and by the green glow coming up from below." The wheel turns as the cable pays out, when the cage goes down. In the game nothing rides the cage and nothing is drawn on the cable; the turn is the wheel's alone.

**What must never be done:**
1. **Never turn it in the classic view.** The classic headframe is eaves78's own flat picture in the classic map; R26 limits the piece to "the 3D view only".
2. **Never invent a clock hour.** Six and the Listening Hour are already the game's own (`js/life74-smallplaces.js` ll. 33-36; `js/quarrywork127.js` l. 46).
3. **Never turn it while a fight stands the shift down.** A live enemy in chase stands the shift down (`js/quarrywork127.js` ll. 22-23); the wheel does not turn then.
4. **Never move the cage, the cable or the men.** Only the wheel turns.
5. **Never leave it out of the merged mesh's proof.** With the wheel in its own mesh (§3.3), the merged mesh must equal main's with the switch off and differ by the wheel's two quads only with it on, or the rest of the quarry is unproven.

---

## 3. The turn

### 3.1 When

The change at six is `life74`'s (`js/life74-smallplaces.js` ll. 33-36); the wheel starts turning then and stops when the turn is done. **The up-turn at the Listening Hour** is the book's and `quarrywork127`'s greet (`TX.dayGreet`, `js/quarrywork127.js` l. 46), not a shift change in code — **[PROPOSED]**. It is still before and after both.

### 3.2 How far, which way, how long

- **How far: a full turn (360°) at each change.** A six-spoke wheel is 60°-symmetric, so any multiple of 60° is the same picture, and a *full* turn returns it exactly to itself: every rest frame equals main's byte for byte at every hour, and nothing accumulates over a day. A 90° turn would rest turned after six and every rest frame until the Listening Hour would differ from main's — rejected. **The check samples mid-turn** (six +0.5 s), where the wheel is visibly turned.
- **Which way:** the way the cable runs — one way at six (the cage goes down), the other at the Listening Hour (it comes up). The direction is a question for the owner (§7).
- **How long: 1.6 s** — it ends before a player can reach the headframe from the ladder.

### 3.3 Where the geometry lives — the real design question

The wheel's two quads are appended to the map's merged mesh (`eaves78` → `b.extras` → `R3D.extendMesh`, `js/eaves78.js` ll. 975-976), and the merged buffer cannot turn a part of itself. Three ways:

- **(a) The wheel is always its own small mesh (recommended).** `eaves78` stops appending the wheel's quads to the merged buffer and exports them with their place (`e.x`, `e.y`, `wz`); `js/wheel140.js` draws them with a rotation about the wheel's axis in a **new pass at order 25** (`R3D.addPass({ name: 'wheel140', order: 25, draw })`, between 'world' 20 and 'sprites' 30; it draws into the scene target like 'world'). The merged mesh differs from main's by the wheel's two quads at every hour — a constant difference; with the switch off it equals main's. The rest frames are main's (the wheel is drawn at its start angle), the turn is a real rotation, and its own mesh is hashable by a new tool (§3.4).

**The one seam, and it is not new.** The wheel reads the shift state from three things that exist: `QUARRYWORK127.fight()` (the api, `js/quarrywork127.js` l. 367; the rule ll. 22-23) to know whether a fight stands the shift down, `GFX.quarryWork` (its switch, ll. 51-58's pattern), and `G.tod` (six is 0.25; hour = `G.tod` * 24, `js/aldric63.js` l. 31). No new export is invented. With `quarryWork`'s switch off there are no shifts, and the wheel does not turn.
- **(b)** Keep the wheel in the merged mesh and rebuild the mesh at the change. `meshhash` would prove it, but a rebuild is a jump (or a whole map's mesh rebuilt every frame for 1.6 s — not acceptable), and R26 says "making that part of the mesh move", which a jump is not.
- **(c)** Rotate the wheel's texture coordinates in the shader. The rim would stay and only the spokes would swim — not a wheel turning.

**The switch.** `GFX.wheel140`, **on in the preset table** (`js/presets.js` ll. 323-337, `startValue`/`fxWanted`) and persisted by `PRESETS.keep` (the pattern of `js/quarrywork127.js` ll. 51-58): off draws the wheel's quads into the merged buffer exactly as today, so the frame and the mesh are main's byte for byte. No Options row and no text (§5).

### 3.4 The checks — the four tools

The old tools do not reach the 3D view, so two of the four checks are new files (part of the build, §6.1):

1. **`tools/dev/meshhash.js` (exists):** the quarry's merged hash is the **same at six −10 s, six +0.5 s and noon**; with `GFX.wheel140` off it **equals main's**, and with it on it differs from main's by the wheel's two quads only; every other place's hash equals main's. This is the proof that the rest of the quarry is untouched.
2. **`tools/dev/wheelhash.js` (new):** hashes the wheel's own small mesh (vertex, index) at 0° and at the turn's mid-angles (90°, 180°, 270°); the four differ from one another, and at rest — every hour but the 1.6 s of the two changes — the hash equals the 0° hash. It reports the wheel's angle from the game's hour, not from a stored value.
3. **`tools/dev/framehash.js` (exists; edited):** add the quarry's six (tod 0.25) and noon (0.5) scenes to its scene list; at those times the classic frame **equals main's** — the classic view never moves. The tool renders one frame per scene and has no delta, so the mid-turn frame is the 3D tool's alone.
4. **`tools/dev/r3dframehash.js` (new):** with the 3D view on, screenshots `#r3d21-gl` at the same times and hashes the PNG bytes: six −10 s equals main's, six +0.5 s **differs** (the wheel is turning), six +2 s and noon equal main's (the wheel is back at its start), and with `GFX.wheel140` off six +0.5 s equals main's. The tool has two scenes today (six, noon); the build adds the mid-turn times.

The 3D tool pins what `framehash` pins (every clock, the weather, the animated decos and the camera) so a run is byte-stable: run it three times on main first, as `framehash`'s header requires.

### 3.5 The scenes

- six = `G.tod` 0.25, noon = 0.5 (the engine's tod), six +0.5 s with the turn started at six.
- The camera for the pictures and the 3D frames: the quarry's terrace looking at the headframe; the builder fixes one place and it is recorded in the record, so the hash compares like with like.

---

## 4. The switch, flags and saves

- `GFX.wheel140`, default **on** in the preset table (`js/presets.js` ll. 323-337), persisted by `PRESETS.keep`; off = the wheel in the merged mesh as today.
- No flag is saved: the wheel's angle is the drawing's, not game state.
- Saves: untouched; a save made at six +0.5 s loads at the same map and time as today (the wheel is drawn from the hour, not stored).

---

## 5. All new in-game text (English)

**None.** Nothing is said, printed or read aloud about the wheel; it has no label, no journal line and no dialogue. French: none (nothing to translate).

---

## 6. The build plan

### 6.1 Files the builder owns

- `js/wheel140.js` (new) — the wheel's small mesh, its angle from the hour, its turn, its switch; registered as a pass at order 25.
- `tools/dev/open140.js` (new, written) — the boot guard and the game's own create flow, once, for the four hash tools.
- `tools/dev/wheelhash.js` (new, written) — the wheel's own mesh hash at four angles.
- `tools/dev/r3dframehash.js` (new, written) — the 3D view's frame hash at six and noon today (the build adds the mid-turn times), from `#r3d21-gl`.
- `test/wheel140.test.js` (new).
- The record, `story/Game Layer/Phase 140 - ... (record).md`; the Vol VIII entry; the README section with its pictures; the ROADMAP box; `ASSETS.md` if a picture is added.

### 6.2 Existing files to edit, exactly where

- `tools/dev/meshhash.js`, `tools/dev/framehash.js`: their startup guard `Engine.sprites.proctor` does not exist in this build (`Engine.sprites` holds textures such as `p_barrel`), so they wait forever — wait on the boot (`EAVES78`, `Engine.canvas`, the title) and start a game through the title and its name before they read `G.maps`, as `wheelhash` does.


- `js/eaves78.js` ll. 912-913: export the wheel's quads and their place instead of appending them (behind the switch: off keeps today's path).
- `js/wheel140.js`: `R3D.addPass({ name: 'wheel140', order: 25, draw } )` — the pass draws after 'world' (order 20) and before 'sprites' (order 30) (`js/r3d21.js` ll. 69-92, 2423).
- `index.html`: the script tag, after `js/eaves78.js`.
- `tools/dev/framehash.js` ll. 8: the quarry's six and noon scenes.
- `sw.js`: the precache (via `node tools/pwa/precache.js`).

### 6.3 Failing checks first (written, seen red)

1. The wheel is still at six −10 s, at noon, and while a fight stands the shift down; the 3D frame at those times equals main's.
2. At six +0.5 s the wheel's angle is about 112.5° (a full turn in 1.6 s) and the 3D frame differs from main's.
3. At six +2 s the turn is done, the wheel is back at its start, and the 3D frame equals main's.
4. The classic view's frame at six and at noon equals main's (the tool has no per-scene delta, so the mid-turn classic frame is not a check).
5. `GFX.wheel140` off: the 3D frames at every checked time equal main's, and the merged mesh is main's.
6. The quarry's merged mesh equals main's with the switch off, and differs by the wheel's two quads only with it on — the same difference at every checked time.
7. The wheel's own hash differs at 90°, 180° and 270°, equals 0° at rest, and the wheel does not turn while a fight stands the shift down.
8. A save made at six +0.5 s loads (the save format unchanged).

### 6.4 Suites to run after

`node test/wheel140.test.js` (the 8 checks; like 137's test it runs against a live preview: `PREVIEW_URL=… PLAYWRIGHT_MODULE=… node test/wheel140.test.js`), `test/rooms137.test.js`, `test/eaves78.test.js`, `test/callings127.test.js`, `test/life74.test.js`, the full Node suite run the house way, then `node tools/dev/meshhash.js`, `node tools/dev/wheelhash.js`, `node tools/dev/framehash.js` and `node tools/dev/r3dframehash.js` (see §6.6).

### 6.5 Pictures to take (the owner asked for pictures with each update)

- The wheel before the change (still), at 6 −10 s, from the terrace.
- The wheel halfway through the turn, at 6 +0.5 s.
- The wheel at rest after, at noon.
Three pictures, `screenshots/p140/`; one of them in the README's Phase 140 section.

### 6.6 The hash checks, and what they say today

Both tools are written — `tools/dev/wheelhash.js` and `tools/dev/r3dframehash.js` — and they run the way the old ones do (`PLAYWRIGHT_MODULE=… PLAYWRIGHT_BROWSERS_PATH=… node tools/dev/wheelhash.js <url> <out.json>`), because a browser is needed and this sandbox's Chromium cannot start (`libglib-2.0.so.0` is absent).

**The wheel, today, hashed by `wheelhash`.** It finds the headframe in `clearing` ("Outside the Hedge"), the building labelled "The quarry headframe", at (20.5, 3), `z` 1. The wheel is its two quads at `wz` 4.06 (`wr` 0.5, `wz = z + 2.7 + wr * 0.72`, `js/eaves78.js` ll. 912-913). Its four hashes:

| angle | hash |
|---|---|
| 0° | `1c2f0825` |
| 90° | `ba9da905` |
| 180° | `c2bbf395` |
| 270° | `cdd89c7d` |

All four differ, so the turn is visible. After the build, at rest, the game's own wheel must hash `1c2f0825` at every hour; at six +0.5 s its own frame must differ from main's (the wheel is turning); at six −10 s and at noon it must equal main's.

**The classic view, today, hashed by `framehash`.** At the clearing, six and noon, with the clocks pinned as `framehash` pins them: `b8c697ef 320x200` at six, `1f097dac 320x200` at noon. Both must equal main's after the build, at every hour — the classic view never moves (R26).

**What is not run here.** `r3dframehash` is written but has not been run in this sandbox: it needs a browser for its PNG screenshots. Today, with the wheel in the merged mesh and not turning, every rest frame is identical at rest, which is the baseline it will check.

---

### 6.7 Size

One small module (`js/wheel140.js`, about 90 lines with its comments), one export in `eaves78`, one new pass in `r3d21`'s list (via `addPass`), one test (about 200 lines with its browser harness), two new hash tools (about 40 lines each, from the existing tools' shape), one record, the README section. Half a day's build, a day with the three pictures and the four hashes.

### 6.8 The cut from P1.1

**[PROPOSED]** — the split is this design's, not the plan's. 127b (the callings, part three) lands first as the phase's first half; the wheel is the second half, after it, per R26's "after Phase 127b". The branch names and the split's numbering are for the owner to set.

---

## 7. Questions for the owner

1. **How far does it turn?** Recommended: **a full turn** each change, so the wheel returns to itself and every rest frame is main's (§3.2). A partial turn would rest turned, and the rest frames after six would differ from main's until the Listening Hour.
2. **Which way?** Recommended: the way the cable runs, toward the shaft, at both changes.
3. **How long?** Recommended: 1.6 s.
4. **May the wheel turn while the shift's men are on the ladder** (they arrive at six, `js/quarrywork127.js` ll. 147-166), or only when they are off it? Recommended: the turn starts with the change, men or not.
5. **The two new hash tools** (`wheelhash`, `r3dframehash`) are part of the build, since the old tools cannot see the wheel or the 3D view. Is that the acceptance you want, or do you want the wheel kept in the merged mesh so `meshhash` alone proves it (a jump instead of a turn)?
6. **The pictures:** three, in `screenshots/p140/` (§6.5), taken in the live game — is that right?
