# Rulings of 30 Nov 2026 (record)

The owner, 7:49 pm: "I will let you decide what to do with the yours to decide. at least for what you can do from there. lets take care of what's owed." and "commit and merge when ready".

So the open decisions that could be settled without him were settled by Claude, under that word. Each is his to overturn.

| Decision | Settled as | Why |
|---|---|---|
| Whether "Cass Yelland" suits (the Root-vault Legionnaire who had been "Mirren Salk") | **The name stands.** | It is in no book, bible or other part of the game; "Mirren Salk" could not stay, since her core is in the Kestrel's hold in the book (MS 4560). Old saves are renamed on load already. |
| The Clerk's serials, WG-30,000 to WG-38,999 | **They stand.** | Every serial the books give is 39,802 or higher (MS 2698 to 2700, 4510, 4556, 4560, 4832), so no bell in the game can wear a book person's number, and `test/callings127` checks it. |
| Whether the 235 script files should be packed into a few | **Not now.** | Once the game is installed the files come from the phone's own store, so packing would save little; it would add a build step and touch every test that reads the script order. To be looked at again only if the load to the title is still slow on the phone after the overlay's numbers are in. |

**Left with the owner, because they need him:**

- Whether the sights are too faint on his phone (it needs his eyes on his screen).
- "Play together" with his brother (it needs the two of them).
- Hugging Face PRO (his account and his money).
- What the Performance overlay reads on his phone and laptop.

## Later the same evening

| When | The owner's words | What it means |
|---|---|---|
| 8:31 pm | "is picture 4 one of the massive drills from the story?" (of the Root-vault picture) | Answered: the machine in that picture is one of the four hand pumps (Book One, MS l. 1777). The drill is the Carrow Bore, which "hung in the middle of it on its chains. Its head was buried in the Root to the collar, turning, turning" (MS l. 1775); it is in the same room and a picture of it was sent. In the game it stands about one storey tall, a large drill and not a massive one. |
| 8:35 pm | "yes add it to the owed list. also each ceiling doesn't just have to be at character height it can vary for more depth and to make things more interesting" | **Ruled: ceilings may differ from place to place.** A room need not be one storey high. **Owed:** the Carrow Bore made to loom as the book has it, in a Root-vault with a roof high enough to hang it from. |

What the engine can do today: each indoor map already has its own ceiling height (`map.ceilZ` in `js/engine.js`; every place leaves it at one storey), and walls reach it. So one height for a whole place is a matter of setting it and checking the place in both views. A ceiling that changes from room to room inside one place is not there yet and would be a piece of engine work in both views.

**"Take care of what's owed"**: see `Owed, 30 Nov 2026 - two games alike, and five small pieces.md`. Done: two fresh games paint the same people; the third pump man; the Kestrel's tanks after dark; the tufts at twice the size; the Redoubt road's line; the shared-game suite's seeded scene. Still owed, and listed there: the mail-cart, Abel Sedge's errand, Greenroot shut up, Kaelen's pinch, the Opus builder's line, the next faces.
