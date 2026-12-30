# Where the game must catch up with the books (30 December 2026)

The story audit of 30 December changed small things in all four drafted books. The game is on hold, so nothing in `js/`, `tools/` or `test/` was touched. When game work starts again, begin here.

## Tests that read the manuscript live, and will be red until the game follows

| Test | Why |
| --- | --- |
| `thread70` | Every line of the Echo module must be in Book One word for word. Five no longer are. |
| `boots125` | Its captions name manuscript line numbers. Some wording changed, and the numbers after old line 2422 moved. |
| `callings126` | Cites lines 4335, 4337 and 4345, now 8 lower. The words are unchanged. |
| `callings127` | Cites 2598 and 2698 (now 2 lower) and 4828 (now 8 lower). The words are unchanged. |

How far old line numbers moved in the full manuscript: after 2422, 2; after 3514, 4; after 3704, 6; after 3962, 8; after 5920, 10; after 6196, 12. (A later mend may shift a line more; check with `tools/dev/verify-quotes.py`.)

## Tests that quote old wording but do not read the book
`canon32` 73, 95; `r5grove31` 87; `boots125` 451; `herald66` 82, 85, 91; `thread70` 172, 239; `prologue17` 134, 181, 187, 200.

## Game text with the old wording
About 115 places from Book One, recorded voice lines among them, and a few from the others: `prologue17`, `conservatory59`, `owed130`, `weather183`, `grove`, `willows146`, `cordon146`, `couriers`, `kestrel16`, `pilgrim95`, `data`, and a comment in `refusal114`.

## The Library of the Reach
Nine rows of the audit (LIB-1 to LIB-9) change books that are built from the game's own data (`tools/library/books/*.json`), so they wait with the game. With them waits one line in Book Four that depends on LIB-5 ("any blow on any wood").

## Rulings of 30 December that touch the game
- The two silent cults are one: the Quiet Faith, as built.
- Smalt is the old scribe, Umber the runaway, as built.
- Hew at the pump: he should stop, say his name once, and go back to it (Book One says nobody ever had).
- The Architects' tomb waits until Book Five's first act is drafted.
- The Long Night story (HOLD-6) waits for Book Five.
