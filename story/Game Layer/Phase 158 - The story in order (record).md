# Phase 158: the story in order (record)

8 December 2026. The owner approved Phase 157 and gave a standing rule:

> "keep everything lore accurate but I accept the proposals. make sure that everything happens in order based off the lore and the story so that we don't get a weird bleed effect where characters show up before they are supposed to and the same goes for quests and maybe certain locations."

This phase checks the whole Book One game against that rule. It fixes what was out of order and adds a test that keeps it in order.

## 1. How the game keeps the story's order

The Book One session moves through four stages. The extras (Port Cantabile, the Rift, Sol-Luminary) are separate sessions that open after Book One, each set at its own time.

| Stage | Flags | Where the player can be |
|---|---|---|
| The Reach before the Rite (Parts One and Two) | none, `rite_ready`, `rite_started` | the places reachable by their doors from Oakhaven: 57, from the town to Wethercombe, Greenroot, Stillwater and the Low Rings |
| The escape | `greening`, `escaped` | Oakhaven, then the Kestrel |
| Part Three | `part3` | Whisper-Grove and what opens from it: the Cloister, the Malting, the Moot-house, the Plaza of the Willows |
| Part Four | `part4` | the Deep Woods and the Mausoleum |

The later places cannot be walked to early. Whisper-Grove, the Malting, the Cloister, the Deep Woods, the Moot-house and every extra are reached only by the story's own passages (`startPart3`, `startPart4`).

Each named person of the later parts is in a later place, or hidden behind its flag:
- the Part Three crew;
- Sable, Quist and Bettis;
- the Aegis and the herald;
- the Part Four crew.

**Measured.** At each stage, every place the player can reach was loaded by day, at dusk and by night. Nobody of a later stage was found in an earlier place. The quests' journal entries were read too: each names only places of its own stage.

## 2. What was out of order, and what was done

**1. The journeys and the Hedge.** In Phase 155:
- Wethercombe's drovers walked into Oakhaven;
- Oakhaven's people walked out to Wethercombe;
- after the Greening, the Reach's journeys went on.

Book One says otherwise:
- The Hedge gate is "a real gate, oak and iron, always locked" (MS 472).
- Old Harrow opens it for the charcoal barrows and the Consortium's freight (MS 626, 1705, 1883).
- "Nobody walked outside the Hedge in the Listening Hour" (MS 492).

**Done:**
- Wethercombe's people come as far as the gate and wait outside it, in the charcoal clearing.
- The Oakhaven-to-Wethercombe journey (added on 8 Dec for "More often") is **withdrawn**.
- The Timber Compact's carters keep the Flume road and the Greenroot road.
- When the Greening comes, none of these journeys is made.

**2. Hunters in the Deep Woods.** Book One: "There was nobody left in the Spectral Woods to stand in a queue" (MS 4878). The Deep Woods are the Spectral Woods by the Mausoleum. **Done:** the hunters there are removed. Small game is still hunted in the Hanger, on the Downs, on the Long Common, in Greenroot Wood and on the Stride.

**3. Sea fish inland.** The fishing talk was one pool everywhere: the Cay's grave-bells and gurnard and crab were heard at Oakhaven's pond and in the water-meadow. **Done:**
- The sea lines are now said only at Driftwood Cay and the Cantabile mole.
- Everywhere else has fresh-water lines: the eels of the Flume, and a new line: "—roach, and a perch with ideas above its station. The water's tired, like everything—".

**4. A refugee's line out of time.** At the Deep Woods camp, one of the twenty-one said her sister "went down the Greenroot road in the spring" and was "in that queue". But the queue at the Malting is the people who walked out of the Greening, four days before, and the refugees have not seen it. **Done:** the line now reads "—my sister was out on the Greenroot road when the green came. Four days on foot to anywhere, if she walked—".

All the new and changed lines have their French.

## 3. The test that keeps it in order

`test/order158.test.js` has 12 checks:
- **Before the Rite:** none of the later places can be walked to, and nobody of Part Three or Four is in any reachable place, by day, at dusk or at night.
- **The Hedge:** Wethercombe's people come only to the gate and wait outside it; Oakhaven's do not walk out.
- **The Greening:** the Reach's journeys stop.
- **Part Three:** Oakhaven and the Deep Woods are out of reach, and nobody of Part Four is at Whisper-Grove, the Cloister or the Malting.
- **Part Four:** the camp is there, and nobody of Part Three is left behind.
- **The rest:** nobody hunts in the Spectral Woods, and sea fishing is the Coast's only.

Any later phase that puts someone in the wrong part of the story turns this test red.

`test/life155.test.js` now expects thirteen hunting and fishing places, and checks the sea and fresh-water lines.

## 4. The standing rule

From now on, every phase checks its people, quests and places against the story's order as well as its lore. The order test is run with it.
