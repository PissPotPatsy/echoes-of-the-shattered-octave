# Phase 168: the famine graves, and the Pure Note through the walls (record)

Built 8 Dec 2026, while the owner slept. This is ROADMAP R6's last two open items from P1.2, "The Pure Note drone from `rite_ready`. Famine graves." The code is `js/famine168.js` (FAMINE168). Test: `test/famine168.test.js`. French: `tools/i18n/p168-famine.tsv`. Picture: `screenshots/p168/`.

**Skills used:** octave-phase-cycle (solo); `tools/dev/roomshots.js` gained `--at x,y,dir[,pitch]` for an outdoor view.

## The famine graves

**Canon (Book One, MS 849, Aldric to Kaelen):** "The orchards went in an hour ... By midwinter we'd eaten the seed-corn. By Candlefast we were boiling harness leather. I buried the Wetherby twins, and the Hale girl, and the miller's three, and eleven more that winter, Kaelen — eleven — in ground so hard the sexton had to burn fires on it". The game already has the sexton's own account of that winter, Orrin Pale's "The Fires on the Ground" (Phase 26, the chapel's pile).

**Built:**
- Sixteen stones on the grass east of the chapel, for the seventeen dead: the twins in one grave, the Hale girl, the miller's three side by side, and eleven more in rows.
- The earth at their feet is black where the fires were.
- They stand in every stage of the story. They are never solid, never in a wall, and never saved.

**[PROPOSED]:** the place beside the chapel; the stones' look; the twins sharing one grave; the four lines.

## The Pure Note through the walls

**Canon:** "ordered that the Pure Note be held over the town of Oakhaven without end, by day and by night, until the Rite" (MS 2311). "The choir filed into the Chapel of the Pure Note, still singing, and did not stop ... The note went up out of the empty belfry and settled over Oakhaven like a lid." (MS 2323)

**What was there:** Phase 55 already hums the note (528) over the town, from the Church's coming at sunrise on Dawnday until the Rite or the Greening. That is the book's start, better than the roadmap's `rite_ready`. But it stopped at every door.

**Built:**
- The note is now heard through the walls of every Oakhaven house, muffled (0.06).
- It is heard in the chapel itself, where the choir is singing it, at full strength (0.3).
- The same hours apply, and the dungeons under the town (the Under-hedge, the Under-Pit) are left out.

## Tests and suites

**famine168 (8 checks):**
- French, no random numbers, the book's count;
- sixteen stones, placed once, never in a wall, never solid, never saved;
- the note's level indoors and in the chapel, only after the Church comes;
- not in the town (Phase 55's), not elsewhere, not after the Rite or the Greening;
- no page errors.

**Run:**
- order158, church55, sounds138, callings126 and eaves78;
- saves167, people157, people159, lived160 and p12conseq.

## Open for the owner

- The graves' place and look.
- Whether the note indoors should be louder, or only in the houses nearest the chapel.
