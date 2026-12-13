# Phase 193: two old failures traced (record)

12 Dec 2026. Branch `p193-diag`. The owner asked to "find the problem" and "find the cause" of two failures that were left open: `net19` (WebRTC timeouts, red now and then since Phase 174) and `portraits` ("pick never mutates G.flags or DLG", open since Phase 174). Both causes are found, shown with evidence below, and fixed. Fixing `net19` also turned up a real fault in the co-op code, now fixed too.

Each suite was run **alone** (one browser on the machine, `one-browser.sh`) on this 2-core, no-GPU machine.

| suite | before (alone) | after (alone) |
|---|---|---|
| `portraits` | **0 of 10** green (10 of 10 red, all on "pick never mutates") | **10 of 10** green |
| `net19` | **8 of 10** green (both reds timed out at the same line, 371) | **10 of 10** green (138 to 827 s each, most of it waiting for the machine's one browser) |
| `net19` at half CPU speed (Chrome's own throttle, x2) | **0 of 3** green (all timed out at line 371) | **3 of 3** green |

## 1. `portraits`: the test was asking Sable, not the picture

**In plain words.** The check takes a copy of the conversation (`DLG`) with `JSON.stringify` before and after choosing a face, and fails if the copy changed. `JSON.stringify` reads every value, including the ones made by a *getter*. Since Phase 146c, Sable's subject "The Plaza of the Willows" is a getter (`js/willows146.js`, `topicText`): reading it while you are talking to Sable is how the game knows you have asked her, so it moves her census on (`G.flags.p146_census` from 0 to 1) and writes a journal line. So when the test put Sable in `DLG.npc` and took its copy, the copy itself asked her, the flag changed, and the test blamed the picture. `PORTRAITS.pick` writes nothing.

**Evidence.**
- A loop that sets up the game as the test does and repeats the check in one page: red on the first pass, green after (the census is already 1 by then). 1 of 8 passes red in one page; 10 of 10 fresh test runs red.
- A write trap (a Proxy on `G.flags`, setters on every field of `DLG`) during the check caught exactly one write that was not the test's own, and its stack:
  `G.flags.p146_census=1 @ topicText [as The Plaza of the Willows] (js/willows146.js:240) | JSON.stringify | the test's evaluate`.
  No write from `pick`, from `FACES124.portrait`, or from any timer.
- Three changes, one at a time, each turned it green (2 of 2 each): Sable's getter swapped for its plain value; the census set to 1 before the check; Sable left out of the loop.
- Why no clock or tick was to blame: the whole check runs inside one synchronous `page.evaluate`, so no timer, weather, shift or lived-in room can run in the middle of it.
- Why Phase 174's probe found nothing: it watched `pick`. The write happens in the test's `JSON.stringify(DLG)`, outside `pick`, and only on the first look at Sable in a page.

**What changed (`test/portraits.test.js` only; no game code).** The copy now reads each property by its descriptor and writes a getter down as its function, never calling it. A new check proves the copy still catches a `pick` that writes (one `pick` wrapped to set a flag is caught) and that looking at Sable no longer moves her census. Red first: with the old `JSON.stringify` copy both checks failed (`changed: sable_wg/polite …`, `p146_census 1`); with the new copy both pass.

**For the owner (open):** a getter that changes the game when it is read is easy to trip. Anything that ever reads all of Sable's subjects while she is talking (a save of the people, a translation pass, a debug dump) would count as asking her, and at the census's third step it gives experience. Nothing in the game does that today (every reader of `topics` was checked). Moving the asking into `askTopic` would be safer; it changes Phase 146c's design, so it is left for a ruling.

## 2. `net19`: the guest came back on its own, and the test counted wrong

**In plain words.** In the test, the host starts a new game while the guest is connected. Starting a game holds the host's page for about two seconds on this machine, and while it is held it sends nothing. The test sets the heartbeat to call a link lost after 2.2 seconds of silence, checked every 0.4 seconds. So when the hold plus the time since the last heartbeat passes 2.2 seconds, the guest rightly decides the host is gone and comes back with its token, exactly as designed, and the host counts one reconnect. Later the test cuts the guest's link on purpose and waits for the host to have **exactly one** reconnect. After an unplanned one the count is 2, never 1, and the wait ran out after 20 seconds. That is the "WebRTC timeout".

**Evidence (stage times on every run, with a monitor that logs any gap of more than a second in each page's timers).**
- Full speed, 4 instrumented runs: the host's page was held for 1.84 to 2.18 s while the game was created and 1.71 to 2.05 s on its first frames of play. Three runs had no unplanned reconnect and were green; the one with the longest hold (2.18 s) had one and was red, at line 371, with the host `open` and `reconnects: 2`.
- Half speed, 3 runs: holds of 3.8 to 4.3 s and 3.0 to 3.7 s, two unplanned reconnects every time, all three red at line 371 with the host `open` and `reconnects: 3`.
- The baseline's two reds alone both stopped at line 371 as well.
- In every failing run the reconnect itself had **worked**: the guest's hello arrived, the host welcomed it, both sides were `open`.

**The four questions.**
- *The test's timeouts against a slow machine?* Partly. The machine speed starts it (2 s holds against a 2.2 s heartbeat), but the timeout is the test's own counting: lengthening its 20 s wait would never have helped, because the count it waited for could not come.
- *ICE/STUN with no network?* No. The test uses no ICE servers; every WebRTC event channel opened 0.02 to 0.39 s after the guest asked for it at full speed (0.04 to 2.72 s at half speed), there was no connect timeout, and the only PeerJS errors were the two the test makes on purpose ("peer-unavailable" for the wrong code, "network" for the broker drop), and the test's own check that nothing left the machine passes.
- *A race in the game's net code?* Not for the timeout. But see the fault below, which the same unplanned reconnects expose.
- *A page-load race?* No. The failures came 40 s and more after the pages had loaded (loads took 5 to 13 s at half speed, well inside their limits).

**What changed in the test (`test/net19.test.js`).**
- After the host starts its game, the test waits for the link to be up on both sides before it sends anything, and logs how many times the host's start-up made the guest reconnect.
- The drop: it reads each side's reconnect count before cutting the link, and waits for one more than that.
- Fixed sleeps replaced by waits on what they were waiting for: the 800 ms after the snapshots (now: both events arrived, and the last snapshot or a quiet second), the 400 ms after the hostile frames (now: the host's counts of refused frames), and the 3 s after the broker drop (now: the host's new registration at the broker). The sleeps left are before screenshots only.
- No limit was lengthened.

**A fault in the game, found on the way (`js/net19.js`, fixed).** When a guest's heartbeat gives up, its old WebRTC pair is still open on the host. The guest then knocks again with the same id, opening a new event channel ("ev") and a new lossy channel ("st"). The host kept one record per guest id, so if the new "st" happened to open before the new "ev", it was filed under the **old** link; when the host then retired the old link it closed that "st" with it. The session went on with no lossy channel: every state frame went over the reliable, ordered channel (slower on a phone), and the old "st" was left open. Seen in a full-speed run (the check "lossy unordered state channel" failed with 40 of 40 snapshots arriving, because they had arrived over the reliable channel) and in a loop that holds the host's page for 3 s twenty times (1 of 20). The guest always connects "ev" before "st", and the broker delivers them in that order, so the fix is: a new "ev" for an id that already has one starts a new record. A new check in `net19` with a stand-in PeerJS (the test chooses the order the channels open in) was red first (`again: ["open",1,false,true,true,false]`: new "st" closed, old "st" left open, the lossy frame sent over "ev") and is green after (`["open",1,true,false,true,true]`).

**Also seen, not chased (open):** while the host's page starts its game, the guest's page (a separate tab) also stops its timers for 6 to 12 s. Two pages on two cores without a GPU, one of them building a world; it does not affect the results above, but it is why a 2.2 s heartbeat is so tight here.

## Suites run

- `portraits` 10 times alone before (original test) and 10 times after (fixed test): 10 of 10 green.
- `net19` 10 times alone before and 10 times after: 10 of 10 green; 3 times at half speed before (all red) and after (all green); instrumented 4 times at full speed.
- Touching changed code (`js/net19.js`, Sable's getter): `partner19`, `together19`, `willows146` green. `sync19` red on its tavern check only ("54 entities for the host's 58"), the same failure Phase 185 recorded as red on main (the guest's rooms are not dressed); it belongs to the co-op work of Phase 192, not to this change.
- `order158` green, after merging main (Phase 190, `1bf28edf`); `sw.js` rebuilt and `precache.js --check` current; `mast123.js` still the last script.

## What changed

- `test/portraits.test.js`: the copy only looks; a new check that it still catches a write.
- `test/net19.test.js`: waits on events, counts reconnects from before the drop; a new section with a stand-in PeerJS.
- `js/net19.js` (`accept`): a new record for each new "ev" from a returning guest. `index.html` `net19.js?v=7`, `sw.js` rebuilt.
- No game text, so no French. No `Math.random`; no wall clock deciding anything in the game.

## Pictures

None. This phase changes nothing on screen.
