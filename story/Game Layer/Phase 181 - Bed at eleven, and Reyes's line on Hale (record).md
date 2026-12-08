# Phase 181: bed at eleven, and Reyes's line on Hale

8 December 2026. A small phase carrying two of the owner's rulings from the evening of 8 Dec. He said "yes move the bed time" and "yes change the line if needed".

## Bed at eleven

On 8 Dec the owner set meal hours at 6 am to 11 pm. Phase 176 kept the beds at ten (Phase 160's night), so its late cup had to end by 22:00. The beds now take their sleepers at 23:00.

| What | Before | Now |
|---|---|---|
| `js/lived160.js`: the households' night (sleepers in the beds) | 22:00 to 06:00 | 23:00 to 06:00 |
| `js/shifts176.js`: painted sleepers (classic renderer) | 22:00 | 23:00 |
| The late cup: Wethercombe's and the other households | 20:30 to 21:30 | 20:45 to 22:45 |
| The late cup: the orphanage | 20:30 to 21:15 | 20:30 to 22:30 |
| What is in front of them in the evening (a cup, not a bowl) | 20:15 to 22:00 | 20:15 to 23:00 |
| `js/rooms178.js`: Tobit Dree to bed, his candle | 21:55, lit till 22:12 | 22:55, lit till 23:12 |
| The bed's look-text "asleep" | from 22:00 | from 23:00 |

Unchanged:
- The taverns' keepers and their changes (Phase 176).
- The Cordon's three watches.
- The hanging house of the Umbral Tiers, which keeps the night-folk's day (11:00 to 23:00).

## Reyes's line on Hale

Reyes's weekly return [PROPOSED, Phase 146d] said of Trooper Hale: "I have put him on the brazier where I can see him." Under Phase 176's three watches nobody stands at the brazier between turns, so the line no longer matched the game. It now reads:

> When he is off the pole I keep him in the hut, where I can see him.

French: « Quand il n'est pas à la barrière, je le garde dans la cabane, où je peux le voir. »

It stays true at every hour: off the pole, a trooper is at the hut's table or asleep on its cots, and Reyes stands at the hut's door. Trooper Hale is the game's own (Phase 146d), not Book Three's Orrin Hale.

## Files

- `js/lived160.js`, `js/shifts176.js`, `js/rooms178.js`, `js/cordon146.js`, with their `?v=` bumped.
- `tools/i18n/p146-cordon.tsv`, then `locales/story/fr.json` by merge-pairs, then `sw.js`.
- `test/shifts176.test.js` now checks meals between six and eleven.
- Vol VIII, and the rulings of 8 Dec (evening).

## Tests

shifts176, rooms178, lived160, cordon146, order158 and story-i18n.
