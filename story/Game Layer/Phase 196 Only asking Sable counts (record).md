# Phase 196: only asking Sable counts (record)

13 Dec 2026. Branch `p196-sable`. The owner's ruling of 13 Dec 2026: **"Only asking Sable counts."** This settles the question Phase 193 left open (its portraits section).

## What was wrong

Sable's subject "The Plaza of the Willows" (Phase 146c, `js/willows146.js`) was a getter, `topicText`. Reading it while her dialogue was open (`DLG.npc === NPCS.sable_wg`) was how the game knew she had been asked. A read moved her census on (`G.flags.p146_census` 0 to 1, with a logbook line; 2 to 3, with a logbook line and twenty experience). So anything that read all her subjects while she was talking counted as asking her: a copy of the dialogue (`JSON.stringify(DLG)`), `Object.values` of her topics, a save of the people, or a debug dump. Phase 193 found the portraits test doing exactly that.

**Evidence (red first).** The new `test/sable196.test.js` reads her subjects with her dialogue open at each of the four census steps. It uses `JSON.stringify` of `DLG` and `NPCS`, `Object.keys`, `Object.values`, `Object.entries`, `Object.assign`, the subject itself, and the subject list drawn three times. On the old code:
- **Step 0:** census moved to 1.
- **Step 2:** census moved to 3, with a logbook line and experience.
- **Steps 1 and 3:** unchanged, since the old getter did nothing there.

Result: 11 passed, 2 failed.

## What changed

- **`js/willows146.js`**
  - `topicText` now only reads. It returns the step's words: request, reminder, thanks, then the closing line.
  - The counting moved into the ask path. `askTopic` is wrapped (the same pattern `edge114`, `stores113` and `life60` use). The wrapper notes the census and the log length, then calls the dialogue's own `askTopic`. Afterwards, the census moves on only if all of these hold:
    - the subject was "The Plaza of the Willows";
    - Sable is the one in the dialogue;
    - her last log line is the answer for that step. A blunt refusal is a different line; a polite blessing added on the end still counts.
  - It moves exactly as before. 0 → 1 writes the same logbook line. 2 → 3 gives `questXp(20)` and the same logbook line. 1 and 3 move nothing.
- **Random draws.** `askTopic` draws for the blunt refusal before reading the answer and for the polite blessing after. Nothing between or after them draws: `questXp`, `checkLevel` and `journal` do not use `Math.random`, and the level-up flourish has its own generator. So the order of the game's random draws is unchanged.
- **`index.html`:** `willows146.js?v=2`. `sw.js` rebuilt. `mast123.js` is still the last script.
- **`test/willows146.test.js`:** its census checks asked by reading with `DLG.npc` set to Sable, which is now (rightly) no longer asking. They now ask through `askTopic`. A new check confirms that `JSON.stringify(DLG)` with her dialogue open moves nothing.
- **`test/sable196.test.js` (new, 13 checks):**
  - reading at each step moves no flag, logbook line or experience, and shows the step's own words;
  - asking through the dialogue's own button gives the same words, logbook lines and experience at steps 0, 1, 2 and 3, and again after the end;
  - a blunt refusal at steps 0 and 2 moves nothing;
  - asking politely with the blessing still counts;
  - a census saved half-way (asked, two counted) loads the same and she still reminds you;
  - a census saved fully counted loads the same, and telling her finishes it.
- **Text:** none new and no wording changed, so no French.

## Other topic getters (grep for `defineProperty` and object-literal getters across `js/`)

| where | what | side effects? | action |
|---|---|---|---|
| `js/willows146.js` | Sable's "The Plaza of the Willows" | yes (this bug) | fixed |
| `js/cordon146.js:208` | Reyes's "reports" subject, `reportsText` | none: it picks the text by `p146_report`, which is set by reading the report on the hut's table | left as is |
| `js/books.js:597` | the bookseller Bastien Corvo's `greet.polite` | none: it reads `rite_started` | left as is |
| `js/shifts176.js` `setProp` | tavern profiles (fill, looks, set, id, name, item) | none: pure, hour-based; not topics or `DLG` | left as is |

No other getter on `topics`, `greet` or `DLG`, and no `Proxy` or `__defineGetter__` in the game's own code. Nothing else to list for the owner.

## Suites (each run alone through `one-browser.sh`, port 4196, after merging main at `4fe3d047`)

| suite | result |
|---|---|
| `sable196` | 13 of 13 (red before the fix: 11 of 13) |
| `willows146` | 23 of 23 |
| `portraits` | 5 runs, all passed |
| `owntopics96` | all passed |
| `order158` | 12 of 12 |
| `story-i18n` | 17 of 17 |
| `saves167` | 9 of 9 |
| `sync19` | 60 checks OK |
| `mast123` | all pass |

`precache.js --check` is current. merge-pairs was re-run after the merge.

## Pictures

None. Nothing on screen changes.

## Open

Nothing.
