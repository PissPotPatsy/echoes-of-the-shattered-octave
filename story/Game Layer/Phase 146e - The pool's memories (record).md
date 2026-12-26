# Phase 146e: the pool's memories (record)

Built 7 Dec 2026, at the owner's request:

> "Do very careful work when a memory is shown so that it looks as though you really are looking into the water into someone elses life at random. How many memories do you think we can cram in there? Each random"

The module is `js/memories146.js` (MEMORIES146), with its test in `test/memories146.test.js` (16 checks) and its French in `tools/i18n/p146-memories.tsv`. The pool at the Canopy's foot (`js/canopy146.js`) hands its use to this module.

## The canon it rests on

- **The reflecting pools show strangers' memories** (Series Bible).
- **The Moot clerk's history** in the game's library explains why: the Canopy "drinks from them, and dreams into them, and that is why a pool will sometimes show you a stranger's kitchen, or a stranger's morning. Children are taught to look and not to stare."
- **Whose they are.** The Canopy holds every soul that died within the Anchor's reach for ten thousand years (Vol I; Book Four ch. 4).
- So the memories are anyone's, from any age:
  - **never the Unstrung's**, whose memories were drawn into glass cores;
  - **never a clue, a name or a date.**

## What you see

- **The water.**
  - Using the pool opens a framed oval of dark water at the game's own pixel scale, over everything.
  - Lilac light comes up from the bottom first, then the picture, rippling as the surface settles. Frond-shadows drift across it, and motes turn in the light.
  - After about six seconds a drop falls. A ring goes out, and the picture breaks and sinks.
  - One plain line of what you saw stays under it. Escape, Enter, Space, E or a click steps back.
- **Reduce motion** gives the same picture without the ripple.
- **The memories.** There are seventy-six, each composed and written by hand: one place, one hour, people and things, and one line. Each is painted in code at 160 by 100 pixels from a kit:
  - **sixteen places**: a kitchen, a bedroom, a workshop, a street, an orchard, a field, a riverbank, the shore, the Weeping Plaza before 416, a market, a hill, a wood, an old long hall, a doorway, a snow lane, a boat's deck;
  - **ten hours and weathers**;
  - **people**, standing, sitting, kneeling, old and young, lit from one side, with dogs, cats, a horse, a goose and sheep;
  - **forty-odd things**, from cups and bread to a crown too big for the boy under it.
  - Indoors, the weather shows only through the window or the open door.
- **At random.**
  - A private random stream draws one not yet seen. It never uses `Math.random`, so no seeded trace shifts.
  - When all seventy-six have been seen the bag fills again, and the last one seen is never the first one shown.
  - The first look writes one logbook line.

## Flags

- `p146_mem_a`, `p146_mem_b` and `p146_mem_c`: the seen set, thirty memories to each flag.
- `p146_pool`: the looks, counted 0 to 999.
- All are clamped on load, and a save keeps them.

## Pictures

All are in `screenshots/p146/`:
- `146e-pool-ingame.jpg`: a memory in the water, in the game;
- `146e-memory-0.mp4`, `-6`, `-25` and `-46`: four memories, start to finish;
- `146e-memories-1.jpg` to `-3.jpg`: every memory as painted, before the water.

The tools are `tools/dev/memories146/sheet.html` (every memory on one sheet) and `water.html` (the water at any moment).

## Invented here [PROPOSED]

Every scene and every line. Line 76 (the boy with his ear to the great tree's root, hearing his own blood) answers the Moot clerk's history, where he tried it when he was eight.
