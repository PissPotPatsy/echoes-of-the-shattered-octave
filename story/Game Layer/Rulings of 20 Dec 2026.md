# Rulings of 20 December 2026

The owner's words, with what was done or decided. He left the remaining open decisions to Claude ("I will let you make the decisions on the rest"); those are marked *decided by Claude*.

1. **The death's length.** "yes 3.2 seconds for now is good." Kept (Phase 203).
2. **The grip.** "the hand placement looks alright but when the Legionnaire swings the halberd it looks like his arm travels through his body." Fixed in Phase 204: every hand on the haft is held at or in front of the breastplate, in the chest's own frame, and the elbows go out and a little forward.
3. **The blow from behind.** "lets do 3X damage from behind." Ruled: ×3. *Decided by Claude:* the knives (Carder's Knife, the throwing knives, Sable's knife) and the Shadow of the Culvert advantage keep the ×4 the game's own text promises for them ("4x damage instead of 3x"), so what they sell stays true. No code change: Phase 200 already does this.
4. **The next figures.** "I will let you decide which characters are up next." *Decided by Claude:* the Proctor next (the other humanoid foe met early and often), then Kaelen and Lyra (they fight beside you), then the rest of the humanoid foes. Each gets its searchable body as it gets its moves.
5. **The grab** (asked how it would be built). Plan given in the reply of 20 Dec; it is the books' seize (roadmap C9) and will be built next, as a rule with its own tell, unless the owner changes it.
6. **Co-op's view distance.** "what is the maximum tile distance we can theoretically get without losing performance." Measured (`tools/dev/coop-range.js`): the cost does not grow with the radius past what is on the map, because each snapshot is capped (64 changed things, 16 KB). Oakhaven whole (411 things): host about 0.4 ms a snapshot, guest about 8 KB/s; at 28 tiles 0.36 ms and 4 KB/s. The useful limit is what the guest can see: Cinematic draws figures to about 63 tiles in Oakhaven and 148 in Cantabile's harbour. *Decided by Claude:* the radius follows the map (fog × 2.5 outdoors, × 1.4 indoors, × 1.14), between 28 and 160 tiles (Phase 204).
7. **The rest, decided by Claude.**
   - Phase 200's fight: the switch stays until the roll-out step (C13). New becomes the default there, after C2 to C5.
   - Who notices what: kept as built (an unaware foe hears 0.4 as far behind it).
   - The 43 [PROPOSED] road-keeper pieces and the slowed Ridge-Flint and Beam-Key: accepted as built.
   - The order of the Legionnaire's blows: kept; the seize comes back as the grab.
   - Other foes' bodies: searchable, each as it gets its full moves.
   - The preset fold: its plan comes with the LOOK track.
