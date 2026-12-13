# Phase 191: stable looks (record)

12 December 2026. Branch `p191-dresskey`, **held for the owner's look** (not merged).

**The owner (12 Dec), accepting the proposal:** give each person a stable identity for their look, so a person's clothes never depend on list order, spawn place or clock. "Show me what you have in mind for the festival and synod scenes."

**Skills used:** `octave-phase-cycle`, `tdd` (the test first, seen red, then the fix), `diagnosing-bugs` (a red-capable loop, ranked hypotheses, tagged probes kept out of the repo).

## 1. What was found

The loop: `test/festivals12.test.js` on this branch before any change, and a probe (two pages, one with `js/festivals12.js` blocked, the other with it switched off) listing every lamplighter's sprite, home cell and kit number.

- **festivals12 failed** only on its switch-off comparison: `npc|p157_lamp|d182_oak_jerkin` on one page where the other had `d182_oak_old` or `p60_man_c` (days 4, 6 and 10).
- **The probe showed why.** Oakhaven's two lamplighters (`js/people157.js`) walk a round that starts at whichever hush-lamp is clear when the place is dressed. On one page lamplighter 0 started at (23.4, 36.4), on the other at (53.4, 13.4). Their home cell is part of `js/dress182.js`'s key, so their clothes followed their round.
- **The hypotheses, ranked, and what each predicted:**
  1. the home cell in the key (a walker's start) moves with the round: fixing it fixes the lamplighters. **Confirmed** by the probe above.
  2. the list index in the key (for a place's own people): putting entities in front of the list re-dresses them. **Confirmed** by the new test (red: the Boar's `townsman`, Whisper-Grove's Hollows).
  3. a home cell that changes with the hour or a load (the save fills `homeX` from where a person stands): the same person in other clothes at another hour. **Confirmed** (red: the Chapel's townswoman, plain at one hour and in the dye-works grey at another).
  4. the kit's own count `k` shifts when an earlier spot is blocked. **Confirmed** by the census: Port Cantabile's seller of glass shot was the kit's sixth at 11:00 and its seventh at another hour.
- **synod15 had more than the dress fault.** On main it failed six checks: the lamplighters (as above); flags differing between the two pages (`p86_rain`, `p83_drained`); the eclipse's "same light with the switch off"; and Harrow's flags. On this branch before the weather fix it failed four.
  - `p86_rain`: `js/roads86.js` reads `Weather.state` when a place loads. The weather model's sky moves with the clock, but `Weather.state` caught up only on the next tick, so a page read the last place's or the last day's sky.
  - The eclipse check measured the light at 07:12 and again at noon. Since Phase 183 the weather follows the clock: the sky was rain at 07:12 and cloud at noon (logged: `rain, blend 0.02` then `overcast, blend 0.09`), so the check compared two skies.
  - Harrow: the check compared every flag on the two pages. The page without the module had just come from a storm, so it carried `p83_drained` (the hour the last surge ended) and the other did not. Harrow's own words and flags were the same.

## 2. What changed

### The stable key (`js/dress182.js`, `DRESS182.identity`)

A person's look is drawn from who they are, in this order:

| Who | Their identity | Example |
|---|---|---|
| a person their module names | the module's name for them | `p12f:crew0:townsman` (the Last Sheaf's crew), `p15s:cong3:townswoman` (the Chapel's congregation), `p146:door:hollow`, `p179:…` (the Organum, as before) |
| a traveller (`js/life155.js`) | the journey and their place in its party | `p155:flume0:1:p152_timber`: the same clothes on every map of the road |
| a kit person (`js/people148.js`'s kit) | their id, their talk set, and their place among the module's people of that id and set | `kit:p157_lamp:p157lamp#1` (the second lamplighter) |
| anyone else | their own id; a second or third person of the same id in the same place by their place among those people, the place's own (saved) people counted apart from passing ones | `p60_washer`, `own:townsman#3`, `own:hollow#12` |

- **Never:** the list index, the spawn cell, or the hour. `test/dresskey191.test.js` checks that no identity names a position, and that no two people in one place share one.
- **A passing person alone of their id** keeps the number their id always gave, so Oakhaven's named townsfolk (`p60_*`) keep their clothes.
- **Kept (the owner: "keep everyone with a stable id in the clothes they wear now"):** `DRESS182.KEPT` names the people with a name of their own whose clothes were already the same at every load and whom the new key would have re-dressed. They keep the clothes they wore before:
  - Bell Yard's sweeper (`wg_coat5`), jug-carrier (`wg_coat2`) and shutter-man (his own Hollow picture);
  - the Plaza's doorway Hollow (`wg_coat3`) and the woman with the basket (`wg_apron1`); the Hollow at the Cordon's pole (`wg_apron2`);
  - the man with the broadsheet on the Lantern Yard (`cant_boat`);
  - the Last Sheaf's crew (carter, townswoman, townsman, dye-works grey), the Eel-Run's three trappers (their own pictures) and the Chapel's six in the congregation (townsman, townswoman, old man's cap, heather shawl, townsman, townswoman). These were measured on main on two pages with different histories, the same both times.
- Port Cantabile's seller of glass shot is not kept: on main she wore one look at 11:00 and another at 15:00 (she now wears the sail-woman's, one of the two).

### The weather at a map's load (`js/weather.js`)

`Weather.state` now reads the model's sky when the sky is neither held nor pinned, the same way `Weather.left` already did (Phase 185). The internal variable still follows on the tick, with its message and its fade. Nothing else changed.

### synod15, taught about Phase 183

- The eclipse light checks hold one sky still (`Weather.hold('clear')`, the tool the weather module keeps for tests) and release it after.
- "Harrow says and sets exactly what he did before" now compares his words and the flags his quest call changes, not every flag the page's history left.

### folk14: a re-dressed townsman still sits at the Boar (`js/folk14.js`)

`test/folk14.test.js` went red on this branch, and was green on main: it found no seated plain townsman in the Boar. `js/folk14.js` seated patrons, and pulled up hoods in the rain, only for the plain townsman and townswoman pictures and the named people. So since Phase 182 a crowd figure in a new look stood all evening in the Boar and stayed bare-headed in the rain. With the stable key the Boar's plain townsman is one of the re-dressed. Now a re-dressed figure counts as the townsman or townswoman it was painted from (`human(e)`). folk14 is green.

### Not changed

No person, place, line of text or custom. No French needed (no new words). The pools, the looks and the switch are Phase 182's. No `Math.random`; the game's own random draws are untouched.

## 3. Who changes clothes, against main

Measured by `census2` (a probe, not kept): every place at 11:00 and 19:45 on day 2 at the Reach stage, and at 11:00 in the Third Part; every crowd person, matched to main by their new identity.

| Place | People seen | Changed |
|---|---|---|
| Oakhaven | 45 | 12 |
| Whisper-Grove | 38 | 18 |
| The Willow Walks (`p146_willows`) | 24 | 15 |
| The Deep Woods camp | 27 | 16 |
| Port Cantabile's harbour | 42 | 8 |
| The Stride (`p83_stride`) | 11 | 9 |
| The Pound Stair (`p83_poundstair`) | 12 | 7 |
| The undercroft (`p146_under`) | 4 | 4 |
| Stillwater Landing (`flume_landing`) | 21 | 3 |
| The Boar | 5 | 3 |
| The Chapel, the Greenhall, the mill | 1 each | 1 each |
| **Everywhere** | **793** | **98** |

Every other place (Wethercombe, Bell Yard, the Cordon, the Organum, the roads, the Rift) has no change. In the festival and Chapel scenes nobody with a module's name changes (kept, above).

The 98 are all anonymous: a place's own unnamed townsfolk and Hollows, the camp's refugees and children, the anonymous walkers of the Stride and the Pound Stair, the harbour's Mole and Stair walkers, one Oakhaven lamplighter, and the travellers, who now wear one look along the whole road. They draw from the same Phase 182 pools, so the mix of clothes in each place is the same kind; the clothes land on different people.

The full list (identity: main's look → the new look; `d182_` left off):

- **cantabile_harbour** (8): `kit:p157_mole:p157mole#0` p17c_hand → cant_boat; `kit:p157_mole:p157mole#1` cant_stripe1 → p17c_hand; `kit:p157_mole:p157mole#2` cant_stripe1 → cant_boat; `kit:p157_mole:p157mole#3` cant_captain → cant_sash; `kit:p157_mole:p157mole#4` cant_net1 → cant_sail; `kit:p157_shot:p157shot#0` cant_net2 → cant_sail; `kit:p157_stair:p157stair#0` p17c_hand → cant_captain; `kit:p157_stair:p157stair#1` cant_net2 → cant_net1.
- **chapel** (1): `own:townswoman#0` oak_dyer → townswoman.
- **deepwoods** (16): `kit:p156_child:p156child#0` oak_kid3 → oak_kid1; `kit:p156_child:p156child#1` oak_kid1 → oak_kid2; `kit:p156_child:p156child#3` oak_kid3 → oak_kid1; `kit:p156_child:p156child#5` oak_kid3 → oak_kid1; `kit:p156_child:p156child#7` oak_kid2 → oak_kid3; `kit:p156_dye:p156dye#0` oak_dyer → oak_shawl1; `kit:p156_refugee:p156camp#0` oak_carter → townsman; `kit:p156_refugee:p156camp#3` townswoman → oak_dyer; `kit:p156_refugee:p156camp#6` oak_shawl2 → townswoman; `kit:p156_refugee:p156camp#7` townsman → oak_carter; `kit:p156_refugee:p156camp#8` p60_man_c → oak_old; `kit:p156_refugee:p156camp#9` oak_old → townsman; `kit:p156_refugee:p156camp#10` p60_wom_c → oak_shawl1; `kit:p156_refugee:p156camp#12` townsman → p60_man_c; `kit:p156_refugee:p156camp#13` townsman → oak_carter; `kit:p156_refugee:p156camp#14` townswoman → oak_shawl1.
- **flume_landing** (3): `p155:flume0:0:p152_timber` oak_old → p60_man_c; `p155:flume0:1:p152_timber` oak_old → p60_man_a; `p155:flume2:0:p152_timber` oak_old → townsman.
- **greenhall** (1): `own:townsman#0` oak_old → oak_carter.
- **mill** (1): `own:townsman#0` oak_old → oak_carter.
- **oakhaven** (12): `kit:p157_lamp:p157lamp#0` oak_jerkin → p60_man_b; `own:townsman#0` oak_jerkin → oak_carter; `own:townsman#1` townsman → oak_jerkin; `own:townsman#3` oak_old → townsman; `own:townsman#5` townsman → oak_carter; `own:townsman#7` oak_jerkin → townsman; `own:townswoman#1` townswoman → oak_shawl1; `own:townswoman#2` townswoman → oak_shawl2; `own:townswoman#3` townswoman → oak_shawl1; `own:townswoman#4` oak_shawl1 → townswoman; `own:townswoman#5` townswoman → oak_shawl1; `own:townswoman#6` townswoman → oak_dyer.
- **p146_under** (4): `own:hollow#0` wg_coat5 → hollow; `own:hollow#1` hollow → wg_coat3; `own:hollow#2` wg_coat3 → wg_coat2; `own:hollow#3` wg_apron1 → hollow.
- **p146_willows** (15): `own:hollow#1` wg_apron2 → wg_coat3; `own:hollow#2` wg_apron2 → wg_coat2; `own:hollow#4` hollow → wg_coat2; `own:hollow#5` wg_apron2 → wg_coat1; `own:hollow#7` wg_coat4 → wg_apron1; `own:hollow#8` hollow → wg_coat5; `own:hollow#9` hollow → wg_apron2; `own:hollow#10` hollow → wg_coat3; `own:hollow#11` wg_coat5 → wg_apron2; `own:hollow#12` hollow → wg_coat2; `own:hollow#13` hollow → wg_coat1; `own:hollow#14` hollow → wg_apron1; `own:hollow#16` wg_apron2 → hollow; `own:hollow#18` hollow → wg_apron2; `own:hollow#19` wg_apron2 → hollow.
- **p83_poundstair** (7): `kit:p152_timber:flume#0` still_salv → still_lighter; `kit:p152_timber:flume#1` still_tar → p16f_cutter; `kit:p152_timber:flume#2` still_tar → still_salv; `kit:p152_timber:flume#3` still_tar → p16f_dockman; `kit:p152_traveller:road#1` still_rafter → still_tar; `kit:p152_traveller:road#2` still_lighter → p16f_cutter; `p155:flume0:0:p152_timber` townsman → p60_man_c.
- **p83_stride** (9): `kit:p152_timber:flume#0` still_rafter → still_lighter; `kit:p152_timber:flume#1` p16f_dockman → p16f_cutter; `kit:p152_timber:flume#2` still_lighter → still_salv; `kit:p152_timber:flume#3` p16f_cutter → p16f_dockman; `kit:p152_traveller:road#0` p16f_dockwoman → still_wife; `kit:p152_traveller:road#1` p16f_dockwoman → still_eel; `p155:flume1:0:p152_timber` oak_carter → oak_jerkin; `p155:flume2:0:p152_timber` p60_man_c → townsman; `p155:flume2:1:p152_timber` p60_man_b → oak_old.
- **tavern** (3): `own:townsman#1` townsman → oak_jerkin; `townsman` townsman → oak_old; `townsman#1` townsman → oak_jerkin.
- **whispergrove** (18): `own:hollow#0` wg_coat3 → hollow; `own:hollow#1` hollow → wg_coat3; `own:hollow#2` hollow → wg_coat2; `own:hollow#4` wg_coat3 → wg_coat2; `own:hollow#5` wg_apron1 → wg_coat1; `own:hollow#6` hollow → wg_apron1; `own:hollow#7` wg_coat2 → wg_apron1; `own:hollow#8` hollow → wg_coat5; `own:hollow#9` hollow → wg_apron2; `own:hollow#10` wg_coat2 → wg_coat3; `own:hollow#11` wg_coat1 → wg_apron2; `own:hollow#12` hollow → wg_coat2; `own:hollow#13` wg_apron1 → wg_coat1; `own:hollow#14` hollow → wg_apron1; `own:hollow#16` wg_coat4 → hollow; `own:hollow#17` wg_coat3 → hollow; `own:hollow#18` wg_apron1 → wg_apron2; `own:hollow#19` wg_coat2 → hollow.

## 4. Tests

- **`test/dresskey191.test.js` (new, 14 checks).** Written first and seen red on the old key (5 of 11 then: the same page twice, two pages, a save and a load, entities inserted early, other hours), then green. It checks the same clothes:
  - on two pages, one with `js/festivals12.js` and `js/synod15.js` blocked and six other places and hours visited first;
  - after a save and a load;
  - with a sign, a crate and two people of another kind put at the front of every place's list;
  - at other hours (Oakhaven at 19:00, 20:15 and 21:15, when the lamplighters' rounds start in different places);
  - and that a person alone of their id has the same identity at every hour, the kept people wear their old clothes, and the switch off puts everyone back.
- **Suites, run one at a time, on this branch with main's Phase 190 merged in** (each through `/home/claude/one-browser.sh`):
  - green: dresskey191 (14), people148, people157, life155, lived160 (30), folk14 (after the fix above), festivals12, synod15, dress182 (18), organum179, fixes187 (41), opt12dec (12), order158 (12), story-i18n, mast123.
  - festivals12 and synod15 were red on main. synod15 had six failures on main and is green here; festivals12 is green here.
  - folk14 was red on the branch twice before its fix, and green on main.
  - The first run of people148 and people157 failed because the page server had stopped (`ERR_CONNECTION_REFUSED`). Both passed after the server was restarted.
- `node tools/pwa/precache.js --check` passes, `js/mast123.js` is the last script, and merge-pairs was re-run after each merge of main (Phase 190, then Phase 193).

## 5. Pictures (Cinematic preset, 1280 x 800, same camera and same hour)

Before is main (as of Phase 189, served from a clean main worktree); after is this branch before main's Phase 190 and 193 were merged in. Those touch the Deep Woods, the engine's relief and co-op, none of these scenes, and the dress code is the same. All in `screenshots/p191/`.

| Scene | Before and after | Two fresh loads |
|---|---|---|
| The Last Sheaf, day 2, 10:48, by the harvest table | `p191-sheaf-before-after.jpg` | `p191-sheaf-two-loads.jpg` |
| The dead hour, day 5, 05:00, Dunna's crew in the north field | `p191-crew-before-after.jpg` | `p191-crew-two-loads.jpg` |
| The Synod's sermon in the Chapel, day 4, 18:00 | `p191-synod-before-after.jpg` | `p191-synod-two-loads.jpg` |
| Oakhaven's lamplighting, day 2, 19:45, a lamplighter on his round | `p191-lamps-before-after.jpg` | `p191-lamps-two-loads.jpg` |
| Oakhaven's square at the lamplighting | `p191-square-before-after.jpg` | `p191-square-two-loads.jpg` |
| Wethercombe, day 2, 11:00 | `p191-combe-before-after.jpg` | `p191-combe-two-loads.jpg` |

What they show:
(Who is in view, by identity, was logged with each picture, so these are read from the log as well as by eye.)
- **The crew:** Dunna's four keep their clothes (kept). One Oakhaven woman near the field changes from the plain townswoman's dress to the madder shawl.
- **The Synod:** the six in the congregation keep their clothes (kept). The Chapel's own townswoman changes from the dye-works grey to the plain dress.
- **The lamplighting:** the lamplighter on his round was in the old man's knitted cap; he is now in the leather jerkin, and he wears it whichever round he walks.
- **The square:** two townswomen in the plain dress are now in the madder shawl. The drinkers and the named townsfolk do not change.
- **The Last Sheaf:** two townswomen swap looks (the madder shawl moves from one to the other); of two townsmen, one loses the old man's knitted cap and one gains the carter's felt hat. Harrow, the baker and the named townsfolk do not change.
- **Wethercombe:** no change.
- **Two fresh loads:** the second page visited six other places at other hours first. Every person in view has the same look on both (checked by name, not only by eye). The one person who differs, a lamplighter passing through the square, is there because his round starts elsewhere on that page. He wears his own clothes on both.

The pictures were taken with `tools/dev/shots191.js` (kept: `PREFIX=before|after|load2`; `load2` visits the six places first).

## 5b. What the owner decides

- **Whether these looks ship.** The anonymous 98 change clothes; everyone with a name of their own keeps theirs.
- If any re-dressed person should keep their Phase 182 look, name them and they go into `DRESS182.KEPT`.

## 6. Open

- **The lamplighters' rounds** (`js/people157.js`) still start wherever the hour and the crowd let them, so the same lamplighter walks a different round on two pages. His clothes no longer change with it. The round itself is people157's own behaviour, and it is not fixed here.
- **Own people counted by place in their list.** A place's own unnamed townsfolk and Hollows are told apart by their place among the people of their id. If one of them were taken out of the list (a Hollow restored, say), those after them would change clothes. No module does that for an unnamed person now.
- **Kit people counted within their id and set.** If two modules gave walkers the same id and talk set in one place, the count would run across both. The census found no such collision.
- **The co-op guest's rooms**, sync19, far14 and the portraits flake are as Phase 185 left them.
