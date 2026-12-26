# Phase 176: Taverns round the clock, meal hours and the Cordon's shifts (record)

8 Dec 2026, afternoon. Module `js/shifts176.js`, test `test/shifts176.test.js`, French `tools/i18n/p176-shifts.tsv`, pictures `screenshots/p176/`. Switch: Options "Shifts round the clock" (`GFX.shifts176`, an art flag, on in every preset). Off, every role, keeper and trooper is exactly as before. Nothing is saved (no flags; every entity added is `transient`); no random numbers; the hour is the game's (`G.tod`, `G.day`).

## The owner's rulings (8 Dec, afternoon)

- "Taverns should be around the clock with a new person working at different times during the day when others would normally be off."
- "Meal hours between 6 am and 11 pm."
- The Cordon troopers' hours: the owner was unsure; the recommendation he was given: three shifts round the clock, one at the barrier, one at the hut table writing, the rest asleep on cots. Reyes stays as he is.

## Canon (the books), and what it does not say

Book One manuscript (`story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md`):

- 1367: "The Boar & Dulcimer stood on the corner of the square across from the Greenhall ... He had drunk in the taverns of Redoubt Zero, where the dead don't rot." (The taverns of Redoubt Zero exist in the book; the Tally and the Lead Cup are the game's names, Phase 114.)
- 1369, 1371: "Low black beams, a deep hearth, settles worn smooth ... The tankards were leather. The tables were covered in felt. Hush-lamps whistled from every beam." The rules of the house on the black board.
- 1380: "The landlady was Hetty Bram ... she drew him a leather mug of the dark Reach ale without being asked and put it on the bar and took his coin." 1382: "It was late afternoon, and the room was a third full: carters and quarrymen mostly, a few old men by the hearth, a table of women from the dye-works."
- 1514: "Hetty Bram was out from behind the bar." 1624: "Then Hetty Bram, who had not said a word all night, went to the black board by the door." (Hetty is at the Boar through the whole of the night of Hearthday; the game's Davin scene runs 20:00 to 23:00, `js/boar48.js`. Her shift keeps her there to 23:00.)
- 408, 412: the Listening Hour: "with lamplight, and the sound of people closing doors softly"; "the lamplighters came ... lighting the hush-lamps ... And the night-hummers went out with their stools and their shawls, old men and old women mostly, to sit at every crossing through the dark and hum under their breath." So the town is up through the night, and its old people are out at the crossings: the Boar's night patrons are the hummers coming in off their crossings.
- Hetty's own greeting in the game (`js/data.js` 395): "Beer's a copper. Rooms are a sovereign." (so the Boar lets rooms, and there is someone upstairs to wake.)
- Vol VIII (`story/World Bibles/Vol VIII - The Game Layer.md`) 205, 370, 570: Gideon Thrale "had it from his uncle, shut it the night the Hedge closed, and reopened it the week Tamar came back"; the Bellwether's room upstairs "for three sovereigns, with Gideon's lamp on the stair". The Bellwether Book's "THE LOW SONG ... Best sung by three or four, so there's always one breathing in while another breathes out" is the night keeper's topic.
- Book Two, Part Two 2911: "The Tiers slept in the morning; they lived at night." (The clash with the owner's meal window is below.)

**The books do not say that any of these houses shuts, or ever keeps a night keeper, or who works behind any bar.** All of the following is [PROPOSED].

## [PROPOSED]: what was built

### 1. The taverns, round the clock

Each tavern has a post behind its bar and three watches. Whoever is off is not there (Hetty and Gideon "abed upstairs"; the Tally's sutler off the rota): the usual keeper is hidden and unsolid at those hours and returned at their own. Whoever is on stands behind the bar. The new keepers are added to the map as transient people of `NPCS` (they can be talked to, and sell what the one they stand in for sells; the same `shop` list), and are taken away again at the change.

| Tavern (map) | Early watch | Usual keeper | Night watch |
|---|---|---|---|
| The Boar & Dulcimer (`tavern`, Oakhaven) | 05 to 10: Maren Hallam, p60_wom_a | 10 to 23: Hetty Bram | 23 to 05: Corwen Tolle, p60_man_c |
| The Bellwether (`p22_bellwether`, Wethercombe) | 05 to 09: Ludo Ibb, p150_farmer | 09 to 22: Gideon Thrale | 22 to 05: Nance Tewke, p150_farmwife |
| The Tally (`p114_taverns`) | 04 to 10: Sutler Twenty-Two, p100_tr_a | 10 to 22: the sutler of the Tally (Phase 114) | 22 to 04: Sutler Ninety-One, p100_tr_b |
| The Lead Cup (`p114_taverns`) | 04 to 10: Sutler Fifty-Nine, p148_t5 | 10 to 22: Sutler Sixty-Three, p100_tr_c | 22 to 04: Sutler Thirty-Eight, p148_t3 |

- **Names, checked.** Maren Hallam, Corwen Tolle, Ludo Ibb and Nance Tewke appear nowhere in the books, the bibles, the Game Layer or the code. (Wat Ibb was the first thought; "Wat" is Wat Wick of the Cloister, Phase 27, so he became Ludo.) The Redoubt's people go by numbers (Forty-Four, Seventy, One-Twelve); Twenty-Two, Thirty-Eight, Fifty-Nine, Sixty-Three and Ninety-One are in none of the books (Nineteen, Sixty, Thirty-Three and Eighty-Eight are the Book Three troopers, and are not used).
- **The look** is an existing sprite each (above). **The place** is behind the bar: the Boar (4.5, 1.55) behind the felt bar; the Bellwether's keeper's own spot (2.6, 3.4); the Tally (5.5, 1.6).
- **The Tally's counter** was a block 1.05 high (Phase 114), over the head of the sutler behind it: nobody in the 3D view could see him. It is cut down to 0.5, as the Boar's is (Phase 160's `lower`), while the switch is on.
- **The Lead Cup had no keeper and no counter.** It now has a bar of three scrubbed tables in a row (solid, made 3D with the room's other tables) at (20.2, 2.75), and a keeper behind it at (20.2, 1.95). (The lantern is kept clear of the keeper, who otherwise blows out white.)
- **Patrons, round the clock.** The Boar's role (`ROLES.tavern`), the Bellwether's and the Redoubt's taverns' are open at every hour; how full they are follows a table by hour (Boar 0.74 at eight in the evening, 0.10 at four in the morning; Bellwether 0.62 and 0.07; the Redoubt 0.76 and 0.30 at three). The hearth's seats are copies of the room's role and are kept up with it each half second. At night the Boar's sitters are night-hummers in off the crossings ("A night-hummer, in off the crossing", id `p176_hummer`) and the Bellwether's are drovers up late (`p176_drover`), each with three lines of talk. They fetch their mugs at the bar, as before, from whoever keeps it. The ones at the tables have a drink in front of them at every hour; the sitters on the settle by the hearth do not (Phase 160 puts nothing in front of those at any hour).
- **Gated by the story**: the Boar's by `!LIFE60_OAK.gone()`, the Bellwether's by `LIFE155.reachTime()` (both through `LIVED160.peopled`); the Redoubt's are the Redoubt's own.

### 2. Meal hours, 06:00 to 23:00

Every household that sits to eat now does so inside 06:00 to 22:00. The owner's window runs to 23:00; the beds take their sleepers at 22:00 (`js/lived160.js`, `dynMesh`), so the last cup ends before they do.

| Household | Before | After |
|---|---|---|
| Wethercombe's houses, Cobb, Hay and Yeo's cots (`ROLES.household`) | 06:30-07:30, 12-13, 18-19:15 | the same, and a late cup 20:30-21:30 |
| Hesper's orphan-house (`p150_orphans`) | 07-07:45, 12-12:45, 18-19:15 | the same, and a late cup 20:30-21:15 |
| The Vells' hanging house (`p149_home_a`) | the family sits 06:00 to 22:00, one at the frame 06:00 to 21:00 | the family sits to eat 11:00 to 23:00 and the one at the frame works 11:00 to 21:00 (the night-folk's day) |

The hanging house of the Umbral Tiers keeps the night-folk's day: "The Tiers slept in the morning; they lived at night" (Book Two, Part Two, 2911). Its family therefore sit to eat only from 11:00 to 23:00 (the owner's ruling of 8 Dec, after the first pass), not from six. The other households keep 06:00 to 22:00 with a late cup. The households' items read the clock: a bowl at the meals, a cup at the late cup. The Bellwether's food is served 06-09, 12-14 and 17-21.

### 3. The Cordon's three watches

The troopers of Phase 146d (four, and Reyes: "Strength: four, and myself") keep three watches, 00 to 08, 08 to 16, 16 to 24. In each, one stands at the barrier (the road map, the post at (12.4, 26.6)), one sits writing at the hut's table (the Phase 161 seat, with the ledger), and the other two sleep on cots in the hut (the hut's own cot, and a second against the south wall; each with a sleeper in it). At the change the one who stood goes to the cots, and the one who wrote takes the pole: trooper *s* mod 4 has the barrier in watch *s*, the next one the table (watch *s* = day * 3 + the third of the day). So each trooper has the pole, then two watches of sleep, then the table. At the change the writer gets up and leaves the hut and the next one comes in (the role's meal windows), and on the road the man at the pole is swapped for the next.

- The troopers' own lines in the game still hold; the two who were at the brazier (the woman with the missing button, the one counting days) have new lines for when they have the pole, and the brazier has a line without troopers round it ("with nobody round it").
- Reyes stays by his hut door, where Phase 146d put him, at every hour.
- Gated as Phase 161 gated them (`part3 && !part4`): before and after Part Three, the four stand on the road as before.

## Clashes found, and what was done

1. **The Tiers sleep in the morning (Book Two, 2911)** against meals from six: the hanging house's family sit to eat only from 11:00 to 23:00, the night-folk's day (see above).
2. **22:00 sleepers (Phase 160)** against meals to 23:00: the last cup ends at 22:00 at the latest.
3. **Hetty "out from behind the bar" (MS 1514)** while the game's Hetty stands in front of the bar at (4.5, 3.6): the map's position is kept, because the book has her out from behind the bar only in that scene, and the scene is not played in the map; if the scene is ever played, she comes out from behind the bar there and goes back. The new keepers stand behind the bar.
4. **Hale on the brazier (Reyes's report, Phase 146d [PROPOSED])**: "I have put him on the brazier where I can see him" is no longer true as a standing scene; the trooper who has the barrier warms his hands at the brazier when the watch turns. For the owner: should the report be changed?
5. **The Tally's counter was over every head (Phase 114)**: cut down, above.
6. `js/lived160.js` (not edited) names `p60_woman_a` and `p60_woman_b` in the Boar's role; the sprites are `p60_wom_a` and `p60_wom_b`, so those looks fall back to the townswoman. For the owner.
7. **Quests.** Hetty is not at the Boar from 23:00 to 10:00, Gideon not from 22:00 to 09:00, and the Tally's sutler not from 22:00 to 10:00. Hetty's quest (`js/data.js`) and the others are given in the day; the night keepers' words send the player to them.

## Who and when, lines

Every new line, with its French, is in `tools/i18n/p176-shifts.tsv` (50 lines: nine names, nine greetings, nine topics with their labels, six lines of the late patrons' talk, three Cordon lines, the Options row). The Boar's night talk is the set `p176boarNight`, the Bellwether's `p176bellNight`.

## Sleepers, and the Boar's beam (second pass, 8 Dec)

- **Sleepers read as people.** js/lived160.js drew a bare hump and a head-box. With the switch on, `DRAW.bed` is wrapped: the bed is drawn as before, then a head on the pillow (skull, hair, closed eyes, nose, mouth), a bare shoulder, the cover turned down under the chin, a body under folds with shoulders, waist, hip, knees drawn up and feet, and one arm out over the edge. The cover is not the quilt's own colour, so it reads against the bed. In the classic renderer the bed's picture is swapped for one with the same figure painted in (`p176_sl_bed`, `p176_sl_p29_bed`, `p176_sl_p96v_cot`), by night in every household and all day in the Cordon's hut; the second cot of the hut, which had no picture, now has one (with a label). With the switch off they are as before.
- Where people sleep with the module on: Wethercombe's houses (`p29_farmhouse`, the three cots) and Hesper's orphan-house (every bed, at night), the bell-rooms (night), the hut (two cots, all day). The Redoubt's bunk halls (`js/housing151.js`, `js/rift100.js`) place their own painted sleepers (`p100_bunkasleep`) and are not drawn by this module; they were left as they are.
- **The Boar at 02:00, the black wedge.** A beam overhead drew as a black wedge in the lamplight. It is the Boar's summer beam seen from underneath: any player standing under it and looking along it sees it, so it was real, not a picture fault. The beams (Phase 160, "low black beams", MS 1369) are `C.black`, 0.12 0.095 0.075, which under the lamps shades to nothing. With the switch on the Boar's beams are smoked oak (0.30 0.22 0.15): still black beams, dark wood, no longer a hole. The bakery's beams, which already used that colour name, change with it. The Boar is redressed when the switch changes.

## Pictures (`screenshots/p176/`, Cinematic, 3D on)

- Taverns at 14:00, 02:00, 06:00: boar-tavern-*, bellwether-p22_bellwether-*, tally-p114_taverns-*, leadcup-p114_taverns-*. The keeper differs by hour in each.
- The Boar by night: boar-night-wide-02 (the room with its patrons), boar-night-near-02 (a patron at a table with a drink), boar-tavern-2 (Corwen Tolle at the bar, 02:00) and boar-tavern-6 (Maren Hallam at the bar, 06:00), boar-night-shift.gif (1.5 MB).
- Breakfast: breakfast-p150_orphans-7_3, breakfast2-p29_farmhouse-7_1 (and -near).
- Cordon hut: hut-p146_hut-2 (the table trooper writing at night), hut-p146_hut-10 (and -near), barrier-p146_cordon-2 and -10 (the trooper at the barrier by night and day).
- Sleepers, 3D: sleeper-hut-3d, sleeper-farm-3d, sleeper-orphans-3d, sleeper-cot-3d; classic: sleeper-hut-classic, sleeper-farm-classic, sleeper-orphans-classic.


## Cost

Per frame: nothing (no draw). Every half second, one pass over the room's places and its two or three keepers; nothing is built per frame.

## Open

- The change of watch at a bar and on the road is a swap behind the bar or at the pole, not a walk in front of you (the hut's writer does walk out and the next walk in).
- Phase 157's standing "townsman" at the Boar's bar (5.5, 3.5) and the other map-placed standing people are not on a rota: they are there at night as before.
- The Redoubt's own bunk-hall sleepers (`p100_bunkasleep`) are older painted pictures; they were not redrawn.
- The Listening Hour (MS 408): the Boar at night has hummers; no one is turned out at the hour's start.
