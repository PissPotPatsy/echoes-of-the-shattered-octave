# Phase 141 — hand-play checklist

*For the two owner-run gaps in `Phase 141 - The Flambeau Penitent (record).md` §10: a hand-played walk of the whole Penitent column, and the Catalogue Clerk's relief on the line. The record's §1, §2a and §6 give the scenes and text; the thresholds below are the committed module's own.*

**Build:** `p141-penitent` (PR #18), service worker unregistered and caches cleared.
**Two runs:** the column is a **Flambeau Penitent**; the relief is a **Catalogue Clerk**. The relief is not a Penitent scene.
**Cold start:** for the column, load a save **outside Oakhaven** at Dawnday dawn and enter Oakhaven between **06:00 and 07:30** with `church55` stage 0. For the relief, load a save in the Malting's **Relief Station yard** (`p61_yard`) with the queue present and the line clerk (`q_clerk`) visible, `p61_noticed = 0` and `p127_relief = 0`. Do not save or reload during the column; its tail place is not saved.
**Read:** P9 is in the journal/logbook UI. P6 is an `AUDIT54` audit line, not a card. Entries marked `flag:` are console/audit checks, not extra hand-play gates.
**Not in this checklist:** P7, P8, the Bell Yard boards and the Cloister tapes.

---

## A. The Penitent column

### A1. The gate card

- [ ] Turn the calling sight on, then trigger the Dawnday gate card. The title is **"Dawnday, at sunrise"**; the ordinary choices are *Go to the gatehouse, and put your hand over your mouth* and *Watch from where you are*.
- [ ] **Observe:** the third choice is exactly **"Fall in behind the fire, eyes down, as you did for eleven years"**, and only for the Penitent.
- [ ] **Pass:** all three choices appear; a non-Penitent page shows only the first two.

### A2. Fall in

- [ ] Choose the third choice.
- [ ] **Observe:** you are on the gate road at **(24.4, 2.0)** (`ROAD_X + 0.9, 2.0`), facing **south** (`π/2`) down the Greenroot road. The scene does not drive the camera after this. The fall-in line begins *"You go down to the road and wait in the gate's shadow…"* and ends *"…and you walk inside it."*
- [ ] **Observe:** the first fall-in writes the P9 journal line: *"I know the Church from inside: who walks first, who carries, what a stave turned toward you means. For a while I can walk among them and not be looked at."*
- [ ] **In-game pass:** P9 in the journal, camera at `(24.4, 2.0)` facing south, column moving.
- [ ] **Flag check:** `p127_tail = 1`, `p127_j = 1`, `AUDIT54` column bit `1024` with *"A stranger walked into Oakhaven behind the Inquisitor's fire, at a bearer's pace, eyes down. The Church did not notice. I did."*

### A3. Walk the tail

The head runs from `0.6` to `19.2` at `1.0` a second; the tail is **`head − 6.8`**. The test point is `(23.5, head − 6.8)`. The exemption is a **1.6 radius**; the loss is **2.5 Euclidean**.

- [ ] Walk south with the column, keeping the last stave/Flambeaux ahead and staying within **1.6** of `(23.5, head − 6.8)` once the tail is on the road (`tail > 1.5`). The camera moves only because you walk; there is no snap-back.
- [ ] **In-game pass:** the hood line *"A Flambeau's hood turns toward you…"* never appears, all the way to the stop.
- [ ] **Flag check:** `p127_tail = 1`, `p55_heard = 0`.
- [ ] **Fail:** outside the 1.6 radius, noise over **6.5** triggers the hood line, `p55_heard = 1`, `AUDIT54.log('gate')`, `p127_tail = 2`. Straying beyond **2.5** of the tail (after `tail > 1.5`) does the same without noise. Either loses the place; run this probe on a fresh attempt.

### A4. The stop and P5

- [ ] Let the head reach **`19.2`** (`STOP_Y`); the column halts and the Flambeaux ground.
- [ ] **Observe:** P5 plays before the warrant: *"At the square you step out of the line and into the crowd before the herald unrolls the warrant. Nobody in red looks round. Old Harrow, at the gatehouse, saw you go by, and does not say anything at all."* The camera is set to **(21.0, 18.0)**; the ordinary warrant card follows with *"Watch"*; Lyra and the two Legionnaires are present.
- [ ] **In-game pass:** P5 plays once, camera at `(21.0, 18.0)`, warrant/chapel/well-house unchanged.
- [ ] **Flag check:** `p127_tail = 1`, `p55_heard = 0`.
- [ ] **Fail:** if `p127_tail = 2`, the warrant still plays but P5 and the camera move do not.

### A5. The sight (observations, not gates)

The record's staged tail view drew **14–16** marks because the front pip and seal were occluded.

- [ ] The Inquisitor has **one red-gold pip, ringed**; the censer has the dotted arc and **no second pip**. The herald has the white-gold sunburst seal.
- [ ] The choir has gold gorget dots; the column has **six Flambeaux flames**, each with a thin iron line down when stopped. From the tail, the front pip and seal may be hidden; the gorgets and flames are the reliable marks.
- [ ] **Pass:** the censer never gains a pip; the flames ground at the stop; no panel or numbers appear.

---

## B. The Catalogue Clerk's relief on the line

### B1. Open C1

- [ ] E/talk to the line clerk (`q_clerk`).
- [ ] **Observe:** the C1 body is *"You fall in beside him and say it the Office's way: Form Nine, the line every twenty minutes, name, age, trade, and a second clerk at the door. He looks at your hands, which have ink in the right places, and goes in for his tea."* The choices are **"Relieve him on the line"**, **"Not today"**, and **"Ask him about the line"** (his ordinary talk).
- [ ] **Pass:** C1 appears only for the Clerk, and only while `flag: p127_relief = 0`.

### B2. Relieve him

- [ ] Choose **"Relieve him on the line"**.
- [ ] **Observe:** he walks for the front door; his ordinary talk is still offered as the third choice; the journal reads *"I held the line at the Relief Station for ninety seconds. Nobody was noticed."*
- [ ] **Pass:** `flag: p127_relief = 1`, `p127_reliefT = 0`, clerk `away` true. In-game, `tickYard` returns immediately: neither the heard rule nor the empty-bench count can take the yard while he is out.

### B3. Tell four, then wait

- [ ] While he is out, talk to **four queue people who do not stay** and choose **"Tell them what is in the first room."** The old man who stays does not count. Four separate people must leave.
- [ ] **Observe:** the benches empty; no notice line, no bell; the yard is not taken. **Pass:** `flag: p61_told` has at least four counted bits; `toldCount() >= 4`; `p61_noticed = 0`.
- [ ] Be in the **Relief Station yard** when the **90-second** check completes. The clock runs during play anywhere; only the C2/clerk-back lines and the believed visit are yard-gated. Leaving and returning before 90 seconds is allowed; if you are outside when it completes, C2 is not said and the believed visit ends.
- [ ] **Observe at completion:** the clerk returns and counts the benches; C2 plays: *"The clerk comes back from the front door and counts the benches. \"Sent on to transit,\" you tell him, \"per the warrant.\" He believes you. He writes it down."*
- [ ] **Pass:** C2 plays once, when the check completes in the yard, with four or more told. `flag: p127_relief = 3`, `p127_believed = 1`; the yard is not noticed for the rest of that visit.

### B4. End the believed visit

- [ ] Leave the yard.
- [ ] **Observe:** the believed visit ends; `flag: p127_relief` becomes `2`. The clerk is back at his line; re-entering can be noticed normally.
- [ ] **Pass:** C2 is not repeated; `flag: p127_believed` remains `1`; `p127_relief = 2` after leaving.

### B5. Negative probes (fresh save each)

- [ ] **"Not today"**: `p127_relief` stays `0`, no relief journal, C1 can reopen.
- [ ] **"Ask him about the line"**: ordinary talk opens; no relief flag or journal change.
- [ ] **Fewer than four told**: relieve him, tell **three or fewer**, be in the yard at 90 seconds. He returns with *"The clerk comes back to his line and takes up his book again."* `flag: p127_relief = 2`, `p127_believed = 0`; no C2; C1 does not reopen (`p127_relief > 0`).

---

*Sources: Phase 141 record §1, §2a, §6, §10; Phase 127 design §3.3, §3.4, §5; thresholds from `js/callings127b.js`, `js/church55.js`, `js/malting61.js` on `p141-penitent`. This checklist does not claim the run was performed.*
