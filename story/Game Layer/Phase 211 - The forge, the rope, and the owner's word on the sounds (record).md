# Phase 211: the forge, the rope, and the owner's word on the sounds (record)

**Date:** 22 Dec 2026. **Branch:** `p211-forge`.

**The ask.** On 22 Dec at 11:03 the owner answered the open decisions of Phases 208 to 210. His words are in `Rulings of 22 Dec 2026.md`, "Later the same day". This phase does the sound items:
- forge sounds ("yes add the sounds");
- the bell under the Reach's timber ("make it louder");
- a rope for the grapnel's line ("see if you can find a rope recording");
- fewer bird calls in tune ("fewer bird calls in tune").

He approved Phase 208's open decisions as built ("I approve") and kept the louder gulls ("yes"). His lightning items ("make them look an react as closely to realistic as possible. The closer the thunder is the louder it is.  QAdd bass to the boom.") are Phase 212.

## What changed

- **The forge sounds.** They play at Jabez's Tempering Brazier & Anvil in Oakhaven and at the tempering brazier on your own hearth, where the Forge, Enchanting & Brewing panel opens (`js/forge211.js`):
  - **Opening it:** two pulls of the bellows into the coals.
  - **Forge Repair:** three to five blows of a smith's hammer on the anvil, then the blade hissing into the water as the last ring dies.
  - **The whetstone:** stone drawn along the blade.
  - **Brewing:** the pot bubbling, then poured off.

  Until a group is decoded, the old sound plays (the hammer on the blade, the swing, the pickup). Arriving on a map with a forge (Oakhaven, your house) fetches the recordings, so they are ready by the time you use them. Enchanting keeps its glass note.
- **The grapnel's line is a rope.** When the line is drawn taut, it creaks under load in six takes of rope from Joseph Sardin's recordings for BigSoundBank (CC0). It replaces the sprung metal twang.
- **The Reach's timber rings twice as loud.** The faint bell-tone under falling, groaning and ticking timber in the Reach (Vol II l.18, Phase 209) is 6 dB louder.
- **Fewer birds sing in tune.** One in four of the Reach's bird calls and of Phase 207's hedge chirps is retuned onto the realm's note, down from one in two. Each call always sounds the same. [PROPOSED: a quarter]
- **23 new takes in `sfx/foley/`:** the rope 6, the anvil 5, the quench 3, the bellows 2, the whetstone 3, the bubbling 3, the pour 1. The two old twangs are gone. `sfx/foley/` now holds 80 takes, about 606 KB.

## Where the recordings came from

The shell can reach BigSoundBank, Joseph Sardin's library, and every recording on it is his own, released under CC0 (each page says so). I took:
- **rope:** *Rope* (0554, "Noise of a rope. An arc or hanged."), and *Rope #1* and *Rope #2* (3420, 3421, "Creaking of a rope recorded in a treetop adventure course");
- **the anvil:** *Anvil #1* and *#2* (3589, 3590, "a hammer striking an anvil repeatedly as a blacksmith works the iron"), cut into phrases of three to five blows;
- **the quench:** *Quenching, cooling* (1694 to 1696, "Cooling a hot object with water").

The rest come from OpenGameArt packs already on hand, all CC0:
- the bellows from rubberduck's *100 CC0 SFX #2* (air bursts, low-passed at 1.1 kHz);
- the whetstone and the pour from Vehicle's *Fantasy Sound Effects (Tinysized SFX)*;
- the bubbling pot from LokiF's *Swamp Environment Audio*.

The list is in ASSETS.md ("Foley") and CREDITS.md, and each take's source is in `tools/sound209/sources.json`.

## What the books say

- **Forges in the Reach.** The books know them: Kaelen "had seen a hundred in the Reach and the Peaks and the Valley", each "a red mouth in the dark" (`Book Four/Part Two Ch5-8.md` l.2396). Nineteen's father "had the forge by the bridge" in a Reach village (`Book Three/Part Three Ch9-12.md` l.745).
- **These two are the game's.** "Jabez's Tempering Brazier & Anvil" (`js/upgrades.js` l.1253) and the brazier at your hearth (l.751; your house on Cooper's Row) are upgrades. Jabez Barker is the tanner of Tannery Row (`js/data.js` l.309; renamed from Abner Fenning in the Rulings of 23 Nov, Vol VIII l.2457), and no book puts a smithy in Oakhaven. The sounds are what a Reach forge sounds like, hammer, bellows and water, and no line of the books changes.
- **Rope.** The grapnel is the Office's (Phase 12). A rope's creak is what a line drawn taut does. A Rust Coast saying in Ondine Abara's riggers' handbook says the same: "the line is not a promise; the line is a rope" (`js/library26-books.js` l.38, *Tank and Envelope*, the game's own book).
- **The bellows** are air drawn low, because no recording of leather bellows was on hand. [PROPOSED]

## The levels

- **The forge sounds** are set by each group's loudest 100 ms on the effects bus, as if at arm's length [PROPOSED]: the anvil −20 dB, the quench −24 (set 0.53), the whetstone −26, the pour −28, the bellows −29 (set 0.365, its louder take −27.5) and the bubbling −29.
- **The rope** sits where the old twang sat, −31.7 dB, the level Phase 209 matched to the synth line.

## How it works

- **`js/forge211.js`:**
  - `open`, `repair`, `whet` and `brew` play through `FOLEY209`.
  - `repair` and `brew` each schedule a follow-up (the quench, the pour) from the first take's length (`FOLEY209.lastDur`).
  - A wrapper on `renderCrafting` sounds the bellows only when the panel opens, not when it is redrawn after an action.
  - A wrapper on `loadMap` fetches the groups on a map with a forge.
  - No random numbers are drawn.
- **`js/upgrades.js`:** the three buttons call `FORGE211` and keep their old sound when it cannot play.
- **`js/foley209.js`:** the six new groups' gains, the rope's gain, the louder ring, and `lastDur`.
- **`js/ambience208.js`:** `inTune` takes one in four.
- **`tools/sound209/build.py`** cuts at given times (`at:start:length`) and can low-pass a take. Its output for the old groups is unchanged byte for byte.

## Tests

`test/forge211.test.js` has 5 checks in Node and 11 in a page.

In Node:
- the groups exist;
- the three buttons are wired, with the old sound as the fallback;
- no `Math.random`;
- the ring is twice as loud;
- the script order.

In a page:
- arriving in Oakhaven fetches and decodes the forge's recordings;
- opened away from the coals (from the pack), the panel pumps no bellows;
- opening the forge at Jabez's anvil pumps the bellows twice;
- redrawing the panel does not pump them again;
- Repair plays the anvil, then the quench, not the old hammer;
- the whetstone and a brew (bubbling, then pour) play;
- no draws from the game's numbers;
- muted, nothing plays, not even the quench after it;
- the line plays the rope;
- no page errors.

`test/foley209.test.js` now expects sixteen groups and the pour, the rope's source, under 700 KB, and one call in four in tune.

These suites were run in a browser against this branch, all green: forge211 (16), foley209 (30), ambience208 (49), sound207 (29), rigging12 (108), hearth15 (27), icons (7), reedcraft (20), house13 (71), phase1-integration (7), order158 (12), access (47), kit12 (75) and cantabile17 (40). The first five were run again after the reviewers' fixes.

## Skills used

- `octave-phase-cycle`: the phase loop, and the books checked for the forge and the rope.
- `tdd`: the seams are the panel's buttons, `FORGE211.stats`, `FOLEY209.stats` and the old `Audio_.sfx` sounds.
- `code-review`: two reviewers. Their findings are fixed: the bellows only at the coals (not the workbench, not from the pack, not back from the reeds), a dropped sound no longer mistimes the quench, timers cleared on a new map, the quench's and the bellows' levels, and the figures and citations here.

## The owner's to judge

- One call in four in tune: fewer still, or more?
- The bellows: air bursts drawn low. A recording of real bellows could replace them if one turns up.
- The forge's loudness at arm's length.
