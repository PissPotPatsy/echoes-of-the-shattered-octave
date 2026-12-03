# Echoes of the Shattered Octave: roadmap and handover (13 Nov 2026)

*The top of `ROADMAP.md` in the repository, saved here so a new session can start from it. The repository's copy is the one to keep current.*

## Start here (handover, 13 Nov 2026)

**Where the work is.** Branch `phase-75-pixel-folk`, pull request #119 (mergeable; merging is the owner's click, and it is what updates the GitHub Pages play links). Everything is committed and pushed.

**Done on this branch:** Phases 75 to 82. The Greenroot road in three stretches with Singers' Howe (79, 80); the world plan, approved by the owner on 13 Nov (81); the building style of every region (78 and 82).

**Next: Phase 82b, on Opus 5.5 at high effort.** Build it from `story/Game Layer/Phase 82b - The map, finger-posts and notice boards (brief and text).md`, which has the measurements, the rule for laying every place into the travel map, the test to write, all 23 finger-posts and every notice-board line. Its text is [PROPOSED] until the owner rules; build it and mark it so in the review record.

**After that.** Part B below (87 to 90) is Opus 5.5 work. Phases 83 to 86 want Fable 5.2 at high effort.

**Waiting on the owner:**
- Phase 82b's text (three questions at the end of its brief).
- Phase 82's three questions (the Cay under thatch; the one lit window in the Low Rings; thatch on Wethercombe's fold walls).
- The four words of the woman in the doorway in the Plaza of the Willows (until then she is seen and not heard).
- The Long Rest, the keeper of Singers' Howe: its name and numbers.
- The Greenroot road's music: a new recording, or a piece in the procedural score.
- Merging pull request #119.

**The standing rules** (the owner's, in his words where quoted):
- Book canon wins. Anything invented is marked [PROPOSED] and listed for his ruling.
- He is not an artist: all art is made in code. Pictures and GIFs as the work goes, and into the README.
- Everything committed and pushed. No subagents unless he asks.
- Each region has something of its own.
- On every stretch of road: something to find, someone to meet with a small task, something that only happens at night or in bad weather.
- Roads: never a straight line, with lakes, streams and cliffs; "not too close to each other so its claustrophobic"; "take inspiration from real world areas and then add a fantasy element for that wow factor".
- "Make sure that each location is exactly where it is on the map with roads leading in the proper directions with signposts. Each town or city should have signposts for notices and extra bits of lore and side quests."
- Nothing new joins Oakhaven (the Hedge is a story boundary); a new road goes only between places already joined, or to a dead end off a place already reachable (rulings of 22 Oct).
- Nothing visual may use random numbers. Every new line gets French (`tools/i18n/*.tsv`, then `node tools/i18n/merge-pairs.js`). After any `?v=` change run `node tools/pwa/precache.js`.
- End every report with the model and effort the next step needs.

**Not yet done, and known:** a full run of every test suite since 13 Nov (only the suites each phase touched were rerun); the three two-player suites (`sync19`, `net19`, `together19`) fail in the build container and need a real machine; in the picture tool a pale rectangle sometimes sits in the middle of the view after moving between places, and nobody has checked whether a player sees it.

**Tools.** `tools/dev/` holds the scripts for taking pictures, filming walks, and running suites, with a README.

## What is left: the world, in phases (13 Nov 2026)

Owner, 13 Nov: "create a road map with the different phases of things that we have left and then begin", and "be sure to do everything that fable 5.2 is needed for first". So the phases are in two parts. **Part A needs Fable 5.2 at high effort** (new country, new art, new writing, new systems: work where the judgement is the work) and is done first, in this order. **Part B can be done on Opus 5.5 at high effort** (building from a finished plan with the tools Part A leaves behind, tests, French from finished English, pictures, measurements). Every phase keeps the standing rules: book canon wins; invented things are marked [PROPOSED] for the owner; each region has something of its own; every road follows the three road rules (not straight; room to breathe; a real country and one fantasy element); every place is where the map says it is, every road leaves in the right direction, every way out has a finger-post and every town a notice board (owner, 13 Nov) and carries the three kinds of thing (to find, to meet with a small task, only at night or in bad weather); pictures and GIFs as the work goes; everything committed and pushed.

### Part A: Fable 5.2 first

| Phase | What | Done when |
|---|---|---|
| **79** (done) | The Greenroot road: three stretches, travellers, old places, Singers' Howe. | Built, approved 13 Nov. |
| **80** (done, but for music) | **Finish the Greenroot road.** The middle stretch opened out to match the other two; a named keeper for the Howe in place of the ordinary Quiet; an arrival card for each stretch. Its own music is the owner's call (see the Phase 80 entry). | One road, one scale, start to finish; the Howe has a face. |
| **81** (done; approved by the owner 13 Nov, "approve all") | **The world plan:** `story/Game Layer/Phase 81 - The World Plan.md`, with the chart `screenshots/world81/world-plan.jpg`. One page for each road and big place: what it joins, the canon it keeps, the real country it is drawn from, its one wonder, the three kinds of thing on it, and what is invented. **Three countries, each walked inside itself, with the Kestrel between them** (the books have no walking road from the Reach to the Woods or the Coast, so the two named here before are dropped). *The Reach:* the Flume down to Stillwater (the Stride, the Pound Stair); the Sunk Lanes to the Low Rings; the drove road (the Grey Wethers, the Hundred Hollows). *The Woods:* the Willow Walks to the Plaza of the Willows; the road to the Stump. *The Coast:* the Cliff Walk. *Big places:* the Dry Flume (dungeon), the Antler Galleries (mine), the Low Rings grown (old town), the Deep Grove (lost place). Twelve questions for the owner, each with a recommendation; all twelve recommendations approved. Still his to give: the four words of the woman in the doorway (until then she is seen and not heard). | The owner has ruled on every page; Part B can build from them without inventing. |
| **82** (done 13 Nov; three questions for the owner) | **Building styles for the six regions not yet shaped** (`js/eaves82.js`; record and questions in `story/Game Layer/Phase 82 - The other six regions' buildings.md`). *Stillwater Landing:* black-tarred board under reed thatch, blind backs (every window looks at the water), the lockkeeper's porch, the Bonded Store's hoist-house, the cooperage's louvre. *The Low Rings:* a tide-line on every wall, upper floors standing out of the water, holed roofs, one lit loft. *Wethercombe:* flint under deep thatch, thatched yard walls, a straw ram on the Bellwether's ridge. *The Watch Downs:* nothing roofed; cock-and-hen coping. *Driftwood Cay:* marram thatch roped down and weighted with stones, a driftwood porch, the kitchen window lit. *The Flume Road:* the ribs, living hoops over the water with a bead of sap-light at each crown after dusk. | Each has its roofs, its windows and its landmark, with a GIF. |
| **82b** (next; the brief and all its text are written, so it can be built on Opus 5.5) | **The map agrees with the ground; finger-posts; notice boards.** Brief, measurements and every line of new text: `story/Game Layer/Phase 82b - The map, finger-posts and notice boards (brief and text).md`. Owner, 13 Nov: "make sure that each location is exactly where it is on the map with roads leading in the proper directions with signposts. Each town or city should have signposts for notices and extra bits of lore and side quests." (1) *One layout.* Every outdoor place is given its position on its region's map from the side each road leaves by, and the travel map shows them all with the roads drawn (today it lays in only Oakhaven and the clearing). (2) *A test that keeps it true:* for every road, the side you leave one place by is the opposite of the side you arrive at the next by, and the two places sit on the map in that direction. (3) *Finger-posts* at every way out and every fork, each arm naming the next place and the place at the end of the road, pointing the way the road goes. (4) *A notice board in every town,* with notices, bits of lore, and side quests to take: Stillwater Landing, Wethercombe, Port Cantabile, the Hollow, the Low Rings, Greenroot (its last notices, weathered), beside the boards Oakhaven, Whisper-Grove and the Deep Woods camp already have. Every later road and place is built to the same rule. | No road leaves by the wrong side; no way out is without a post; no town is without a board. |
| **83** | **The first two new roads, built by hand as patterns:** the Flume down to Stillwater (the Stride and the Pound Stair), and one of a different kind, the drove road (the Grey Wethers and the Hundred Hollows). Each with its art (tiles, landmark, fantasy element), its people and lines, its off-road place. | Two more roads at the Greenroot road's standard. |
| **84** | **Mounts and fast travel.** A pony to hire at the gates (its picture, how it rides, where it will not go); a punt for the Sunk Lanes [PROPOSED]; waypoints at milestones; the world map knowing the roads. Design first, for the owner's ruling, then built. | You can ride the Greenroot road, and travel by the map to any milestone you have touched. |
| **85** | **The big places between,** from the world plan: the Dry Flume (dungeon), the Antler Galleries (mine), the Low Rings grown into the old town with the Sunk Lanes to reach it, and the Deep Grove (lost place) last: their rooms, their keepers, their special gear, their writing. | Four places worth leaving the road for. |
| **86** | **Danger and reward on the roads:** what walks each road by region, hour and weather; camps; named keepers; bounties given by the people already on the roads. | The roads are not safe in the same way twice. |

### Part B: Opus 5.5 can do these

| Phase | What |
|---|---|
| **87** | Build the remaining roads from the world plan with the road builder (`js/road79b.js`), one at a time, each with its test: the Cliff Walk, the Willow Walks and the Plaza of the Willows, the road to the Stump. |
| **88** | French for every new line; the review documents; the world-map painting redrawn with the roads on it. |
| **89** | Measurements on a real machine: what the moving paintings and the large maps cost per frame; the three two-player suites (`sync19`, `net19`, `together19`) that fail in the build container. |
| **90** | A full run of every suite after each phase, triaged; the README kept current with pictures, GIFs and the play links; release notes. |

**The play links.** The README's buttons open the game GitHub publishes from `main` on every push. This work is on the branch `phase-75-pixel-folk` (pull request #119), so the link carries it from the moment the owner merges that pull request; merging is the owner's click.


