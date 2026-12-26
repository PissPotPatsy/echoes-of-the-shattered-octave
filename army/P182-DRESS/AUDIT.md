# Phase 182, Stage A: who wears what, where (audit)

The owner, 8 Dec 2026: "Not every place of course has the same people and some places that look wildly different from one another should have people that dress different as well."

## How it was measured

`tools/dev/dress182-audit.js` loads every map in the game (128 maps) and lists every person's sprite:
- **Loads.** Each map is loaded by day, at dusk and by night (11:00, 19:30, 23:00), at each of the three Book One story stages:
  - the Reach before the Rite;
  - Part Three;
  - Part Four.
  
  The people of the place are given a second and a half of play to come in.
- **What is listed:**
  - the map's own npc entities;
  - the crowds of Phases 148, 150, 156, 157 and 159;
  - LIFE155's travellers;
  - LIVED160's sitters, under the standing look their seated picture is made from.
- **The written pools** are read straight from the code, for people the clock did not bring in: `LIVED160.ROLES[].looks` and `LIFE155.J[].who`.
- **Grouping.** `tools/dev/dress182-table.js` groups the places into ten regions by the game's map list and its doors. An interior goes with the place its door opens on.
- **Raw data** is in `army/P182-DRESS/audit.json`.

**Not swept:**
- The Organum (`p179_city`, `p179_road`, `p179_chapel`) is built only inside its own session. It was read from `js/organum179.js` instead (see finding 6).
- The Valley (`js/valley180.js`) is still a stub, with no people.

A **crowd look** is a picture worn by anonymous people. A **named person's** own picture (Lyra, Vane, Oona Salt, Hesper, Reyes, the Watch's numbered troopers with their own pictures, and so on) is listed per region but is not a candidate for change.

## The findings, worst first

**1. Null-Watch's lead coats are worn at Port Cantabile and on Stillwater Landing.** The worst sharing.
- **The looks.** Eight looks of the Watch, and 50 sightings:
  - `p148_t1` to `p148_t8`, `p100_tr_c` and `p100_tr_d`: grey long coats with lead plates and a stitched rota-number on the breast;
  - 42 sightings at Port Cantabile: the Lantern Yard's talking pair, the two walking pairs on the Salt Stair, and the night pairs at a Yard door and on the third landing;
  - 8 sightings at Stillwater Landing: the dockers' pair on the quay, and both pairs of "smugglers" by night.
- **Canon.** The lead coats are the Rift garrison's alone (B3 P1:783, 797; SB 229). Port Cantabile is a warm island harbour (B2 P1:350).
- **Cause.** This is a default in the code, not a choice:
  - `js/people157.js` calls the people148 kit's `pair`/`walkers` without `a`/`b` at lines 173, 177, 179, 180, 193, 196 and 197, and calls `kit(m, { avoidLamps: true })` with no `look`;
  - so the kit falls back to `look()`, the Watch's trooper list (`js/people148.js:416-417`, used at `:430`, `:448-449` and `:467`).
- **Picture.** `screenshots/p182/before-cantabile.jpg` (two troopers in lead coats on the Lantern Yard) and `screenshots/p182/before-landing.jpg` (the pair on the quay).

**2. Oakhaven's six recolours are the crowd of five regions.**
- **The looks.** `p60_man_a/b/c` and `p60_wom_a/b/c` are Oakhaven's townsman and townswoman tinted slate-blue, moss, russet, madder, ochre and heather (`js/life60.js:103-108`).
- **Where they are worn:**
  - Oakhaven;
  - the Reach's roads;
  - Stillwater (dockers, the rope-man, the gauger, the eel-woman);
  - Whisper-Grove, where that is right: the Malting's queue is Reach people (MS 4882);
  - **Port Cantabile**: the net-menders, the fishwife, the rope-coiler, the caulker, the sail-mender, the pilot, a Free Captain, the water-carrier, the reader, the lamplighter, and the Mole's old men and girls. That is 60 sightings at Cantabile.
- **Cause.** `js/life64-cantabile.js:32-116`, `js/people157.js:166-176` and `js/life74-smallplaces.js`.

**3. Wethercombe's farm figures dress Oakhaven's timber-carters, its tavern, its hall and its chapel.**
- **The looks.** `p150_farmer`, `p150_drover`, `p150_farmwife` and `p150_picker` are Wethercombe's painted smocks, drover's hat and crook, and apple basket.
- **Where they are worn:**
  - the Oakhaven-to-Stillwater timber journeys and the Flume road's travellers, 103 sightings on the Flume road and at the Landing (85 of them the timber-carters) (`LIFE155.J` `flume0-2`, `js/life155.js`);
  - the Greenroot carters;
  - the Boar's drinkers, the Greenhall's petitioners, the Bonded Store's readers, and the bakery's and chapel's women (`js/lived160.js:911-931`, `js/people157.js:125-128`).
- **Why it matters.** The drover with his crook reads as a man of the Downs wherever he is. Wethercombe loses its own look, and Oakhaven gets one it should not have.
- **The exception.** The Deep Woods camp's refugees are rightly Reach people (B2 P1:218).

**4. Oakhaven's children wear Port Cantabile's child picture.**
- **The look.** `p17c_child` is the townswoman tinted for Hesper's children (`js/cantabile17.js:885-889`).
- **Where it is worn:**
  - Oakhaven's children: `kidA-C`, Tull's boy and Vettle's lad (`js/life60-oakhaven.js:24, 93-101, 150`);
  - the Hollow's children (`js/life74-smallplaces.js:154, 158`);
  - the boy at the Landing (`:83`);
  - the Deep Woods camp's children, 48 sightings (`js/people156.js:158`).
- **Canon.** The Reach's children wear "cloaks, small ones, wool, mostly brown" (MS 4684, 5306).
- **Picture.** `screenshots/p182/before-oakhaven.jpg`.

**5. Stillwater's dockers stand in Port Cantabile's harbour office and chandler's.**
- **The looks.** `p16f_dockman` and `p16f_dockwoman` are tints made for Stillwater Landing (`js/flume16.js:506`).
- **Where they are worn at Cantabile:**
  - the sitters and buyers in the harbour office and the chandler's (`LIVED160.ROLES.cantabile_office`, `.cantabile_chandler`);
  - the salvage diver, a Free Captain, the night watch and a net-mender (`js/life64-cantabile.js:38, 48, 90, 120`).
- **Count.** 24 sightings at Cantabile.

**6. The Organum's travellers and its chapel are Oakhaven's townsfolk.** It is not in the sweep (its own session); read from the code.
- **Where.** The six travellers on the west road wear plain `townsman` and `townswoman` four times in six (`js/organum179.js:1385`). So do two-thirds of the chapel's congregation (`:1393`).
- **Canon.** The city is grey: "her grey Office coat" (B3 P2:701), "men in grey" (B4 P2:3114).

**7. Two different crowds of Hollows wear one picture.**
- **The look.** `hollow` is worn by the Hollows under Oakhaven (54 sightings: the quarry's pumps 36, the Root-vault 9, the Under-hedge 9) and by Whisper-Grove's Hollows (579).
- **Canon.** The book dresses the first in "grey smocks" (MS 1777, 2972) and the second in "a Whisper-Grove apron three years filthy" or "a good wool coat" (MS 5034, 4093, 4239).
- **The recolours.** Whisper-Grove's three tints (`p62_hollow_a/b/c`) are 126 sightings against the plain `hollow`'s 579.

**8. Three of Oakhaven's women's looks do not exist** (a defect found on the way).
- **The fault.** `js/lived160.js:912` lists `p60_woman_a` and `p60_woman_b`, but `js/life60.js` paints `p60_wom_a/b/c`.
- **What happens.** `lookOf` (`js/lived160.js:945`) drops the missing names without a word. So the women seated in the Boar, the surgery, the reading room, the baker's and the chapel are only ever `townswoman` or Wethercombe's `p150_farmwife`, never Oakhaven's madder, ochre or heather.
- **Fix.** A one-word fix each, in the build.

## Sharings that are right and must stay

- **The Malting's queue-yard and the Deep Woods camp wear Oakhaven's and the Reach's clothes.** They are Oakhaven's and the Reach's people, four days out of the Greening (MS 4882; B2 P1:218).
- **Null-Watch and Redoubt Zero share every trooper look.** It is one garrison on ninety-day rotations, and "Every legionnaire wears lead" (SB 229; Vol VIII, Phase 155).
- **The Tiers' scavengers on the White Mile** wear the Tiers' black: they walk there from the Tiers (`LIFE155.J` `scav*`).
- **Named people keep their own pictures everywhere they go:** Vane, Mags, Pennick, Hetty, Bettany, Nell, Pim and the rest.

## Regions that already look their own

- **Sol-Luminary below the line**: black hooded coats, cloth to the eyes, the chain-crews. These are Phases 92 and 149, and match B2 P2:923, 953.
- **Sol-Luminary above the line**: Phase 96's white clerics.
- **The Rift**: the book's lead coats and numbers.

None of these shares a crowd look with any region outside the Rift and the Heights, except where finding 1 leaks the Rift's coats.

## Table 1. Every place, by region: the crowd looks worn there

Counts are sightings: each map was loaded at 11:00, 19:30 and 23:00 at each of the three story stages that reach it (the Reach before the Rite; Part Three; Part Four), and every visible person counted once per load. Seated people (`_l160sN`) are counted under the look they stand in. Named people (their own pictures) are listed apart and are not to be changed.

### Oakhaven (inside the Hedge)

Maps: `tavern`, `lyra_house`, `greenhall`, `surgery`, `mill`, `chapel`, `tannery`, `orla_house`, `underhedge`, `oakhaven`, `quarry`, `rootvault`, `cooper_house`, `arena`, `watchhouse`, `p13h_tarrow`, `p16h_vestry`, `p16h_depot3`, `ln17_orchard`, `ln17_gallery`, `lib_conservatory`, `lib_bonded`, `p29_bakery`, `p29_chandler`, `p30_hollow`, `p30_carders`, `p30_cellar`, `p46_house`, `p46_room`, `p49_meadow`, `p59_hall`, `p59_orchard`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `townsman` | 159 | 11 | n28_hummer, p11_dicer, p157_drinker, p159_baker, p159_petitioner, p15l_clerk, p160_reader, p16h_mossbrook, +6 | lived160, map, p148, transient |
| `townswoman` | 146 | 10 | lib_ilse, lib_odile, n28_hummer, p12_baker, p13h_wenna, p157_drinker, p15_dealer, p160_reader, +9 | lived160, map, transient |
| `hollow` | 54 | 3 | hollow | map |
| `p60_man_a` | 18 | 5 | p157_drinker, p159_hand, p159_petitioner, p160_buyer, p176_hummer, p60_appleB, p60_fuller, p60_oldman, +1 | lived160, p148, transient |
| `p60_man_c` | 13 | 3 | p157_drinker, p157_lamp, p159_hand, p176_corwen, p176_hummer, p60_carpenter, p60_drinkB, p60_watchA, +1 | lived160, p148, transient |
| `p60_man_b` | 10 | 4 | p157_drinker, p157_lamp, p160_hand, p60_drinkA, p60_gossipM, p60_hayman, p60_hw_turf, p60_thatcher, +1 | lived160, p148, transient |
| `p60_wom_b` | 7 | 3 | p176_hummer, p60_appleA, p60_chandlerwife, p60_fishgirl, p60_hw_water | lived160, transient |
| `p17c_child` | 7 | 2 | p60_hw_kidA, p60_hw_kidB, p60_kidA, p60_kidB, p60_kidC, p60_tullboy, p60_wicker | transient |
| `p150_farmwife` | 4 | 3 | p157_drinker, p159_petitioner, p160_reader | lived160 |
| `p60_man_drab` | 4 | 1 | p60_q127_dayA, p60_q127_dayC, p60_q127_nightB | transient |
| `p60_wom_c` | 3 | 2 | p60_grafterwife, p60_hw_air, p60_washer | transient |
| `p60_man_drab2` | 3 | 1 | p60_q127_dayB, p60_q127_nightA | transient |
| `p150_drover` | 2 | 1 | p157_drinker | lived160 |
| `p150_farmer` | 2 | 2 | p157_drinker, p159_petitioner | lived160 |
| `p60_wom_a` | 2 | 1 | p60_dyer, p60_farmwife | transient |

Named people here (their own pictures, kept): `aldric`, `bettany`, `harrow`, `hetty`, `hob`, `ln17_jory`, `ln17_marl`, `ln17_tansy`, `lyra`, `nell`, `orla`, `p16f_cutter`, `pim`, `rooke`, `tam`, `tobiah`, `vane`, `vosk`.

### The Reach outside the Hedge (Wethercombe, the Bellwether, the Downs, Greenroot, the drove roads)

Maps: `clearing`, `greenroot`, `greenroot_chapel`, `greenroot_crypt`, `p20_downs`, `p22_combe`, `p22_bellwether`, `p22_hanger`, `p22_barrow`, `p29_farmhouse`, `p29_barn`, `p29_cottage`, `p47_stones`, `p79_greenroad`, `p79_road_w`, `p79_road_e`, `p79_howe`, `p83_wethers`, `p83_hollows`, `p150_farmcellar`, `p151_cot_hay`, `p151_cot_cob`, `p151_cot_yeo`, `p151_bellrooms`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p150_drover` | 120 | 9 | p150_drover, p152_carter, p152_traveller, p160_patron, p176_drover | life155, lived160, p148 |
| `p150_farmer` | 72 | 9 | p150_combe, p150_drover, p152_carter, p152_traveller, p160_patron | life155, lived160, p148 |
| `p150_farmwife` | 60 | 11 | p150_combe, p150_drover, p152_carter, p152_traveller, p176_nance | life155, p148, transient |
| `p150_picker` | 45 | 6 | p150_combe, p152_carter, p152_traveller, p160_patron, p176_drover | life155, lived160, p148 |
| `p150_farmgirl` | 43 | 6 | p150_combe, p150_drover, p152_traveller | p148 |
| `townsman` | 27 | 4 | p130_carter, p16h_steward, p29_abel, p29_jem, p9_tomas | map, transient |
| `p150_farmkid` | 24 | 3 | p150_combe | p148 |
| `p150_farmkid2` | 9 | 2 | p150_combe | p148 |
| `townswoman` | 9 | 1 | p29_hurst | map |
| `p60_wom_c` | 9 | 2 | p60_dr_old, p60_rd_antiq | transient |
| `p60_man_b` | 8 | 3 | p60_dr_man, p60_rd_cutter, p60_rd_mender | transient |
| `p60_man_a` | 7 | 3 | p60_cl_hedge, p60_dr_cut, p60_rd_digger | transient |
| `p60_wom_a` | 6 | 1 | p60_dr_wom | transient |
| `p60_man_c` | 4 | 2 | p60_dr_boy, p60_rd_drover | transient |

Named people here (their own pictures, kept): `kaelen`, `p113f_marrable`, `p130_ketty`, `p22_absalom`, `p22_gideon`, `p22_kit`, `p22_tamar`, `proctor`, `sable`.

### Stillwater and the Flume (the Landing, the Low Rings, the Stride, the Pound Stair)

Maps: `flume_road`, `flume_landing`, `flume_lowrings`, `p16d_lower`, `p83_stride`, `p83_poundstair`, `p85_sunklanes`, `p85_crosspool`, `p85_deepgrove`, `p85_dryflume`, `p85_galleries`, `p85_antlerdeep`, `p178_tobit`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p150_farmer` | 48 | 3 | p152_timber | life155, p148 |
| `p150_drover` | 34 | 3 | p152_timber, p152_traveller | life155, p148 |
| `p60_man_b` | 15 | 2 | p157_dock, p60_cp_salv, p60_cp_salv4, p60_ld_rope | p148, transient |
| `p16f_dockman` | 13 | 2 | p157_dock, p16f_hand, p29_corvin, p29_gil | map, p148, transient |
| `p60_man_a` | 12 | 3 | p157_dock, p60_cp_salv3, p60_fl_gauger, p60_ld_barrel | p148, transient |
| `p150_farmwife` | 12 | 1 | p152_traveller | p148 |
| `p16f_dockwoman` | 9 | 2 | p16f_madge, p29_prue, p29_ysolde | map, transient |
| `p150_picker` | 9 | 3 | p152_timber, p152_traveller | life155, p148 |
| `p60_man_c` | 7 | 2 | p60_cp_salv2, p60_lr_salvage | transient |
| `p60_wom_b` | 4 | 2 | p60_fl_runner, p60_ld_eel | transient |
| `townswoman` | 3 | 1 | p29_ennis | transient |
| `p100_tr_b` | 2 | 1 | p157_dock | p148 |
| `p148_t1` | 2 | 1 | p157_dock | p148 |
| `p100_tr_d` | 1 | 1 | p157_smuggler | p148 |
| `p148_t3` | 1 | 1 | p157_smuggler | p148 |
| `p148_t2` | 1 | 1 | p157_smuggler | p148 |
| `p148_t5` | 1 | 1 | p157_smuggler | p148 |
| `p60_wom_a` | 1 | 1 | p60_lr_boards | transient |

Named people here (their own pictures, kept): `p16f_cutter`, `p16f_keeper`, `p16f_rafter`.

### Whisper-Grove (Part Three: the Sunken Court, the Malting, Bell Yard, the Willows, the Cordon)

Maps: `whispergrove`, `cloister`, `malting`, `catacombs`, `wickhouse`, `p16k_kestrel_deck`, `p16k_kestrel_below`, `lib_moot`, `p31_gallery`, `p31_cellar`, `p31_bellyard`, `p31_wick`, `p31_renn`, `p50_deck`, `p50_hold`, `p61_yard`, `p146_under`, `p146_walks`, `p146_willows`, `p146_cordon`, `p146_hut`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `hollow` | 579 | 9 | bettis, hollow, lamplighter, lib_shelver, p156_hollow, p31_jugs, p31_shutters, p31_sweeper, +7 | map, p148, transient |
| `p62_hollow_a` | 42 | 2 | p60_bucket, p60_by_plank, p60_by_rug, p60_coat, p60_moot, p60_mother | transient |
| `p62_hollow_b` | 42 | 2 | p60_argB, p60_by_hoop, p60_by_horse, p60_clock, p60_letter, p60_stall | transient |
| `p62_hollow_c` | 42 | 2 | p60_by_basket, p60_by_grease, p60_gather, p60_plate, p60_shawl, p60_wash | transient |
| `p60_man_a` | 36 | 1 | p60_q_ansel, p60_q_old, p60_q_orchard, p60_q_x3 | transient |
| `townswoman` | 36 | 1 | p60_q_row, p60_q_washer, p60_q_x1, p60_q_x4 | transient |
| `townsman` | 27 | 3 | p156_clerk, p15l_veil, p60_q_carter, p60_q_x7 | lived160, transient |
| `p60_man_c` | 27 | 1 | p60_q_cooper, p60_q_fuller, p60_q_x6 | transient |
| `p61_clerk` | 25 | 2 | p156_clerk, p60_q_clerk, p60_q_ticket | lived160, transient |
| `p60_wom_c` | 18 | 1 | p60_q_dyer, p60_q_mother | transient |
| `p60_man_b` | 18 | 1 | p60_q_hay, p60_q_x2 | transient |
| `p60_wom_b` | 18 | 1 | p60_q_vettle, p60_q_x5 | transient |
| `p60_wom_a` | 9 | 1 | p60_q_x0 | transient |
| `p146c_tr_b` | 2 | 1 | p161_trooper | lived160 |
| `p146c_tr_a` | 1 | 1 | p161_trooper | lived160 |

Named people here (their own pictures, kept): `cat`, `halder`, `kaelen`, `ln17_hollow`, `lyra`, `mags`, `p146c_reyes`, `p16k_pennick`, `p31_seated`, `quist`, `sable`, `vane`.

### The Deep Woods and the Mausoleum (Part Four)

Maps: `deepwoods`, `mausoleum`, `belfry`, `lib_scriptorium`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `townswoman` | 57 | 1 | p156_dye, p156_refugee | p148 |
| `p17c_child` | 48 | 1 | p156_child | p148 |
| `mourner` | 36 | 1 | mourner | map |
| `townsman` | 24 | 1 | p156_refugee | p148 |
| `p150_farmer` | 12 | 1 | p156_refugee | p148 |
| `p150_farmwife` | 6 | 1 | p156_refugee | p148 |
| `p150_drover` | 6 | 1 | p156_refugee | p148 |
| `p150_picker` | 6 | 1 | p156_refugee | p148 |
| `p150_farmgirl` | 6 | 1 | p156_refugee | p148 |

Named people here (their own pictures, kept): `bettany`, `hetty`, `kaelen`, `lyra`, `mags`, `nell`, `p16k_pennick`, `pim`, `sexton`, `tobiah`, `vane`, `wren`.

### Port Cantabile and Driftwood Cay (the coast)

Maps: `cantabile_harbour`, `cantabile_office`, `cantabile_chandler`, `cantabile_widow`, `cantabile_cay`, `p150_orphans`, `p150_orphcellar`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p17c_child` | 24 | 2 | p157_mole, p17c_child, p60_kidA, p60_kidB, p60_kidC, p60_sluice | map, p148, transient |
| `p16f_dockman` | 21 | 3 | p162_buyer, p162_harbour, p60_capB, p60_diverA, p60_watch | lived160, transient |
| `p150_cay2` | 21 | 2 | p150_child | p148 |
| `p150_cay3` | 21 | 2 | p150_child | p148 |
| `p17c_hand` | 18 | 2 | p162_harbour, p17c_hand, p60_diverB, p60_nightfish | lived160, map, transient |
| `p60_man_b` | 15 | 1 | p157_mole, p157_sheet, p157_stair, p60_caulk, p60_rope | p148, transient |
| `p150_carer2` | 15 | 2 | p150_carer | p148 |
| `p60_man_a` | 12 | 1 | p157_mole, p60_capA, p60_water | p148, transient |
| `p150_cay1` | 12 | 1 | p150_child | p148 |
| `p150_cay4` | 12 | 1 | p150_child | p148 |
| `p60_wom_a` | 9 | 1 | p157_stair, p60_netA, p60_sail | p148, transient |
| `p60_wom_c` | 9 | 1 | p157_mole, p60_washgirl | p148, transient |
| `p60_man_c` | 9 | 1 | p157_mole, p60_lamp, p60_pilot | p148, transient |
| `p100_tr_c` | 9 | 1 | p157_stair, p157_yard | p148 |
| `p150_carer1` | 9 | 2 | p150_carer | p148 |
| `p60_wom_b` | 6 | 1 | p157_shot, p60_fish | p148, transient |
| `p148_t4` | 6 | 1 | p157_stair | p148 |
| `p148_t1` | 6 | 1 | p157_stair | p148 |
| `p148_t6` | 6 | 1 | p157_stair | p148 |
| `p150_cay5` | 6 | 1 | p150_child | p148 |
| `p16f_dockwoman` | 3 | 1 | p60_netB | transient |
| `p148_t8` | 3 | 1 | p157_yard | p148 |
| `p100_tr_d` | 3 | 1 | p157_yard | p148 |
| `p148_t3` | 3 | 1 | p157_yard | p148 |
| `p148_t2` | 3 | 1 | p157_stair | p148 |
| `p148_t5` | 3 | 1 | p157_stair | p148 |

Named people here (their own pictures, kept): `mags`, `p17c_bessa`, `p17c_dunmore`, `p17c_hesper`, `p17c_oona`, `p17c_quain`, `p17c_sloe`, `p17c_tace`, `p17c_teague`, `p17c_teel`, `p17c_wife`.

### Sol-Luminary below the line (the Umbral Tiers, the Anchorage, the crews' berth)

Maps: `p92_tiers`, `p94_anchorage`, `p95_chain`, `p149_home_a`, `p149_hold_a`, `p151_berth`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p92_folk_d` | 152 | 1 | p149_umbral, p92_folk | map, p148 |
| `p149_u3` | 102 | 2 | p149_umbral | lived160, p148 |
| `p92_folk_c` | 97 | 1 | p149_umbral, p92_joss | map, p148 |
| `p92_folk_a` | 95 | 1 | p149_umbral, p92_anselm | map, p148 |
| `p149_u6` | 93 | 1 | p149_umbral | p148 |
| `p92_folk_b` | 92 | 1 | p149_umbral, p92_canvas | map, p148 |
| `p149_u1` | 73 | 1 | p149_umbral | p148 |
| `p149_u2` | 70 | 2 | p149_umbral | lived160, p148 |
| `p149_u5` | 67 | 2 | p149_umbral | lived160, p148 |
| `p149_u4` | 61 | 1 | p149_umbral | p148 |
| `p149_crew1` | 39 | 2 | p149_crew | p148 |
| `p149_crew2` | 36 | 2 | p149_crew | p148 |
| `p149_slit1` | 27 | 1 | p149_umbral | p148 |
| `p149_crew3` | 27 | 1 | p149_crew | p148 |
| `p149_child2` | 26 | 2 | p149_umbral | p148 |
| `p149_child` | 20 | 1 | p149_umbral | p148 |
| `p149_father` | 18 | 2 | p149_umbral | p148 |
| `p149_bolt` | 9 | 1 | p149_umbral | p148 |
| `p149_jar` | 9 | 1 | p149_umbral | p148 |
| `p149_slit2` | 3 | 1 | p149_umbral | p148 |

Named people here (their own pictures, kept): `p92_brenna`, `p92_veiled`, `p94_bardo`.

### Sol-Luminary above the line (the Vigil, the Basilica school, the White Mile, the anchor-houses)

Maps: `p95_house`, `p96_vigil`, `p96_cell`, `p96_cliffs`, `p96_school`, `p96_blacksquare`, `p97_gutted`, `p97_mile`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p96v_cleric_f` | 54 | 1 | p96v_clemence, p96v_domitia, p96v_honoria, p96v_liviana, p96v_ottavia, p96v_prisca | map |
| `p96v_cleric_m` | 45 | 1 | p96v_albinus, p96v_fabian, p96v_galen, p96v_marcellin, p96v_quintin | map |
| `p149_u4` | 3 | 1 | p149_scav | p148 |
| `p149_u2` | 3 | 1 | p149_scav | p148 |
| `p149_bolt` | 3 | 1 | p149_scav | p148 |

Named people here (their own pictures, kept): `p95_flambeau`, `p95_perpetua`, `p96c_cantor`, `p96c_treble`, `p96v_coriel`, `p97_scav`, `p97_tallyman`.

### The Rift: Null-Watch (the Wall, the Halls, Battery Six, the bunk-halls)

Maps: `p100_halls`, `p100_wall`, `p113_stores`, `p113_sally`, `p113_tip`, `p147_battery`, `p151_halls`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p100_tr_c` | 255 | 3 | p100_tr_c, p114e_trooper, p148_trooper | map, p148 |
| `p148_t6` | 240 | 3 | p148_gunner, p148_trooper | p148 |
| `p100_tr_a` | 234 | 3 | p100_tr_a, p147_33, p148_trooper | map, p148 |
| `p100_tr_d` | 216 | 3 | p100_tr_d, p148_trooper | map, p148 |
| `p100_tr_b` | 210 | 3 | p100_tr_b, p113_trooper, p147_41, p148_sentry, p148_trooper | map, p148 |
| `p148_t3` | 204 | 3 | p148_gunner, p148_trooper | p148 |
| `p148_t2` | 201 | 3 | p148_trooper | p148 |
| `p148_t8` | 162 | 2 | p148_trooper | p148 |
| `p148_t1` | 159 | 3 | p148_trooper | p148 |
| `p100_watcher` | 153 | 2 | p100_watcher | map |
| `p148_t5` | 150 | 3 | p148_trooper | p148 |
| `p148_t7` | 141 | 2 | p148_trooper | p148 |
| `p148_t4` | 123 | 3 | p148_trooper | p148 |
| `p148_slate` | 54 | 1 | p148_gunner, p148_trooper | p148 |
| `p148_rammer` | 36 | 1 | p148_gunner | p148 |
| `p148_pail` | 33 | 2 | p148_trooper | p148 |
| `p148_crate` | 18 | 1 | p148_trooper | p148 |
| `p148_loaf` | 12 | 1 | p148_trooper | p148 |

Named people here (their own pictures, kept): `p100_19`, `p100_207`, `p100_211`, `p100_51`, `p100_88`, `p100_94`, `p100_corp`, `p100_issue`, `p100_mastcrew`, `p100_qm`, `p100_roster`, `p100_ward`.

### The Rift: Redoubt Zero (the Redoubt, the taverns, the guard-room, the barracks, the Edge)

Maps: `p114_edge`, `p114_redoubt`, `p114_taverns`, `p114_guard`, `p151_rzb_n`, `p151_rzb_s`.

| Look | Sightings | Maps | Worn by (ids) | Placed by |
|---|---:|---:|---|---|
| `p100_tr_b` | 87 | 3 | p100_tr_b, p114z_clerk, p148_trooper, p176_s91 | life155, lived160, map, p148, transient |
| `p100_tr_c` | 87 | 3 | p100_tr_c, p148_trooper, p176_s63 | life155, lived160, map, p148, transient |
| `p148_t6` | 69 | 4 | p148_sentry, p148_trooper | lived160, p148 |
| `p100_tr_d` | 66 | 2 | p100_tr_d, p114z_sutler, p148_trooper | life155, lived160, map, p148 |
| `p148_t2` | 66 | 2 | p148_trooper | lived160, p148 |
| `p148_t7` | 63 | 2 | p148_sentry, p148_trooper | p148 |
| `p148_t1` | 60 | 2 | p148_trooper | lived160, p148 |
| `p100_tr_a` | 54 | 2 | p100_tr_a, p114z_serg, p148_trooper | lived160, map, p148 |
| `p148_t8` | 51 | 4 | p148_trooper | lived160, p148 |
| `p148_t4` | 45 | 1 | p148_trooper | p148 |
| `p148_t5` | 45 | 3 | p148_trooper | p148 |
| `p148_t3` | 33 | 2 | p148_trooper, p176_s38 | lived160, p148, transient |
| `p100_watcher` | 18 | 2 | p100_watcher | map |

Named people here (their own pictures, kept): none.

## Table 2. Crowd looks worn in more than one region

Sightings per region. A blank is none.

| Look | OAK | REACH | STILL | WG | DW | CANT | TIERS | BLEACH | NW | RZ | Regions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `townswoman` | 146 | 9 | 3 | 36 | 57 |  |  |  |  |  | 5 |
| `p60_man_a` | 18 | 7 | 12 | 36 |  | 12 |  |  |  |  | 5 |
| `p60_man_b` | 10 | 8 | 15 | 18 |  | 15 |  |  |  |  | 5 |
| `p60_man_c` | 13 | 4 | 7 | 27 |  | 9 |  |  |  |  | 5 |
| `p60_wom_a` | 2 | 6 | 1 | 9 |  | 9 |  |  |  |  | 5 |
| `p100_tr_d` |  |  | 1 |  |  | 3 |  |  | 216 | 66 | 4 |
| `p148_t2` |  |  | 1 |  |  | 3 |  |  | 201 | 66 | 4 |
| `p148_t3` |  |  | 1 |  |  | 3 |  |  | 204 | 33 | 4 |
| `townsman` | 159 | 27 |  | 27 | 24 |  |  |  |  |  | 4 |
| `p148_t1` |  |  | 2 |  |  | 6 |  |  | 159 | 60 | 4 |
| `p148_t5` |  |  | 1 |  |  | 3 |  |  | 150 | 45 | 4 |
| `p150_drover` | 2 | 120 | 34 |  | 6 |  |  |  |  |  | 4 |
| `p150_farmer` | 2 | 72 | 48 |  | 12 |  |  |  |  |  | 4 |
| `p150_farmwife` | 4 | 60 | 12 |  | 6 |  |  |  |  |  | 4 |
| `p60_wom_c` | 3 | 9 |  | 18 |  | 9 |  |  |  |  | 4 |
| `p60_wom_b` | 7 |  | 4 | 18 |  | 6 |  |  |  |  | 4 |
| `p100_tr_c` |  |  |  |  |  | 9 |  |  | 255 | 87 | 3 |
| `p148_t6` |  |  |  |  |  | 6 |  |  | 240 | 69 | 3 |
| `p100_tr_b` |  |  | 2 |  |  |  |  |  | 210 | 87 | 3 |
| `p148_t8` |  |  |  |  |  | 3 |  |  | 162 | 51 | 3 |
| `p148_t4` |  |  |  |  |  | 6 |  |  | 123 | 45 | 3 |
| `p17c_child` | 7 |  |  |  | 48 | 24 |  |  |  |  | 3 |
| `p150_picker` |  | 45 | 9 |  | 6 |  |  |  |  |  | 3 |
| `hollow` | 54 |  |  | 579 |  |  |  |  |  |  | 2 |
| `p100_tr_a` |  |  |  |  |  |  |  |  | 234 | 54 | 2 |
| `p148_t7` |  |  |  |  |  |  |  |  | 141 | 63 | 2 |
| `p100_watcher` |  |  |  |  |  |  |  |  | 153 | 18 | 2 |
| `p149_u2` |  |  |  |  |  |  | 70 | 3 |  |  | 2 |
| `p149_u4` |  |  |  |  |  |  | 61 | 3 |  |  | 2 |
| `p150_farmgirl` |  | 43 |  |  | 6 |  |  |  |  |  | 2 |
| `p16f_dockman` |  |  | 13 |  |  | 21 |  |  |  |  | 2 |
| `p149_bolt` |  |  |  |  |  |  | 9 | 3 |  |  | 2 |
| `p16f_dockwoman` |  |  | 9 |  |  | 3 |  |  |  |  | 2 |

Region keys: **OAK** Oakhaven; **REACH** The Reach outside the Hedge; **STILL** Stillwater and the Flume; **WG** Whisper-Grove; **DW** The Deep Woods and the Mausoleum; **CANT** Port Cantabile and Driftwood Cay; **TIERS** Sol-Luminary below the line; **BLEACH** Sol-Luminary above the line; **NW** The Rift: Null-Watch; **RZ** The Rift: Redoubt Zero.

## Table 3. The look pools written in the code (not only what was seen)

| Pool | Where it is used | Looks |
|---|---|---|
| LIVED160.ROLES.`tavern` (p157_drinker) | Oakhaven | `townsman`, `p60_man_a`, `p60_man_c`, `p150_drover`, `p150_farmer`, `p60_man_b`, `townswoman`, `p150_farmwife`, `p60_woman_a` (no such sprite), `p60_woman_b` (no such sprite) |
| LIVED160.ROLES.`tavern.hearth` (same id) | Oakhaven | `p60_man_c`, `townsman`, `p60_man_a` |
| LIVED160.ROLES.`p22_bellwether` (p160_patron) | The Reach outside the Hedge | `p150_drover`, `p150_farmer`, `p150_drover`, `p150_picker` |
| LIVED160.ROLES.`greenhall` (p159_petitioner) | Oakhaven | `townsman`, `townswoman`, `p150_farmer`, `p60_man_a`, `p150_farmwife` |
| LIVED160.ROLES.`surgery` (p159_patient) | Oakhaven | `townswoman`, `townsman`, `p60_woman_a` (no such sprite) |
| LIVED160.ROLES.`lib_conservatory` (p160_reader) | Oakhaven | `townswoman`, `townsman`, `p60_man_a`, `p60_woman_b` (no such sprite) |
| LIVED160.ROLES.`lib_bonded` (p160_reader) | Oakhaven | `p150_drover`, `townsman`, `p150_farmwife` |
| LIVED160.ROLES.`tannery.work` (p160_hand) | Oakhaven | `p60_man_b`, `townsman` |
| LIVED160.ROLES.`household` (p160_family) | The households | `p150_farmer`, `p150_farmwife`, `p150_farmgirl`, `p150_drover`, `p150_picker`, `p150_farmkid`, `p150_farmkid2` |
| LIVED160.ROLES.`malting` (p156_clerk) | Whisper-Grove | `p61_clerk`, `townsman` |
| LIVED160.ROLES.`p146_hut` (p161_trooper) | Whisper-Grove | `p146c_tr_d` |
| LIVED160.ROLES.`p29_bakery` (p160_buyer) | Oakhaven | `townswoman`, `p150_farmwife`, `p60_woman_a` (no such sprite), `p60_woman_b` (no such sprite), `townsman` |
| LIVED160.ROLES.`p29_chandler` (p160_buyer) | Oakhaven | `townsman`, `townswoman`, `p60_man_a` |
| LIVED160.ROLES.`chapel` (p160_worship) | Oakhaven | `townswoman`, `p150_farmwife`, `p60_woman_a` (no such sprite), `p60_woman_b` (no such sprite), `townsman`, `p60_man_c` |
| LIVED160.ROLES.`cantabile_office` (p162_harbour) | Port Cantabile and Driftwood Cay | `p16f_dockman`, `p17c_hand`, `p16f_dockwoman` |
| LIVED160.ROLES.`cantabile_chandler` (p162_buyer) | Port Cantabile and Driftwood Cay | `p16f_dockman`, `p16f_dockwoman`, `p17c_hand` |
| LIVED160.ROLES.`p150_orphans` (p150_child) | Port Cantabile and Driftwood Cay | `p150_cay1`, `p150_cay2`, `p150_cay3`, `p150_cay4`, `p150_cay5` |
| LIVED160.ROLES.`p149_home_a` (p149_umbral) | Sol-Luminary below the line | `p149_u5`, `p149_child`, `p149_u3` |
| LIVED160.ROLES.`p149_home_a.work` (p149_umbral) | Sol-Luminary below the line | `p149_u2` |
| LIVED160.ROLES.`p114_taverns` (p148_trooper) | The Rift: Redoubt Zero | `p100_tr_a`, `p100_tr_b`, `p100_tr_c`, `p100_tr_d`, `p148_t1`, `p148_t2`, `p148_t3`, `p148_t4`, `p148_t5`, `p148_t6`, `p148_t8` |
| LIVED160.ROLES.`p151_bellrooms` (p150_drover) | The Reach outside the Hedge | `p150_drover` |
| LIVED160.ROLES.`p178_tobit` (p16f_pellam) | Stillwater and the Flume | `p16f_keeper` |
| LIFE155.J `combe0` (p150_drover) | p22_combe to clearing | `p150_drover`, `p150_farmer` |
| LIFE155.J `combe1` (p150_drover) | p22_combe to clearing | `p150_farmwife` |
| LIFE155.J `combe2` (p150_drover) | p22_combe to clearing | `p150_farmgirl`, `p150_picker` |
| LIFE155.J `combe3` (p150_drover) | p22_combe to clearing | `p150_farmer` |
| LIFE155.J `flume0` (p152_timber) | oakhaven to flume_landing | `p150_farmer`, `p150_drover` |
| LIFE155.J `flume1` (p152_timber) | oakhaven to flume_landing | `p150_drover` |
| LIFE155.J `flume2` (p152_timber) | oakhaven to flume_landing | `p150_picker`, `p150_farmer` |
| LIFE155.J `green0` (p152_carter) | clearing to greenroot | `p150_drover`, `p150_farmwife` |
| LIFE155.J `green1` (p152_carter) | clearing to greenroot | `p150_picker` |
| LIFE155.J `green2` (p152_carter) | clearing to greenroot | `p150_farmer`, `p150_drover` |
| LIFE155.J `scav0` (p149_scav) | p92_tiers to p97_mile | `p149_u4`, `p149_u2` |
| LIFE155.J `scav1` (p149_scav) | p92_tiers to p97_mile | `p149_bolt` |
| LIFE155.J `scav2` (p149_scav) | p92_tiers to p97_mile | `p149_u2` |
| LIFE155.J `relief0` (p148_trooper) | p100_wall to p114_redoubt | `p100_tr_a`, `p100_tr_c` |
| LIFE155.J `relief1` (p148_trooper) | p100_wall to p114_redoubt | `p100_tr_b`, `p100_tr_d` |
| LIFE155.J `relief2` (p148_trooper) | p100_wall to p114_redoubt | `p100_tr_c` |
