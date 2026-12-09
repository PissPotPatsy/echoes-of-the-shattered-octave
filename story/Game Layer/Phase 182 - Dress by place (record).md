# Phase 182: each place dresses its own (record)

8 December 2026.

**The owner:** "Not every place of course has the same people and some places that look wildly different from one another should have people that dress different as well."

He accepted the proposals that keep with the books, and left the small decisions to the coordinator.

**Read with:**
- `army/P182-DRESS/AUDIT.md`: who wore what, where, before this phase;
- `army/P182-DRESS/LORE.md`: every book line on dress, region by region;
- `army/P182-DRESS/DESIGN.md`: the plan.

**Skills used:** `octave-phase-cycle` and `octave-lived-rooms`.

## 1. What the audit found

All 128 maps were loaded, at three hours and the three Book One story stages. The worst finding was that the Watch's lead-plated coats, with their stitched rota-numbers, were worn far from the Rift:
- on Port Cantabile's Lantern Yard and Salt Stair (42 sightings);
- on Stillwater Landing's quay (8 sightings).

This was a default in the code, not a choice. `js/people157.js` made pairs with no look given, and `js/people148.js`'s kit then gave them the Watch's troopers.

The other sharings:
- Oakhaven's six recolours were Port Cantabile's whole crowd.
- Wethercombe's drovers drank in the Boar and drove Oakhaven's timber.
- Oakhaven's children wore the Cantabile child's picture.
- Stillwater's dockers sat in Cantabile's harbour office.
- The Organum's travellers were Oakhaven's townsfolk.
- One Hollow picture served both the quarry's pumps and Whisper-Grove.

## 2. What was built

### The module and the switch

- **`js/dress182.js` (DRESS182).** Each region has a pool of crowd looks, and a fixed rule re-dresses each anonymous crowd figure in its region's clothes.
- **The switch.** `GFX.dress182`, Options, "Each place dresses its own".
  - It is on in every preset but Original: a `GFX.FX` flag, kept across launches by `PRESETS.keep`.
  - Off, every person is put back and the hooks return the old look. That is the game exactly as before, the Watch on the coast included.

### Who is re-dressed

**The anonymous only.** An entity is re-dressed when two things are true:
- its id is a crowd id (`p60_*`, `p152_*`, `p157_*`, `p160_*` and the rest);
- its picture is a crowd picture.

**Named people keep their pictures.** These are not touched:
- everyone with a name and a face;
- the game's named people who wear a generic picture, such as Ambrose, Wenna, Ilse, Odile and the Phase 176 keepers (ruled 8 Dec);
- Bettis's wife in the queue, and the book's lamplighter of Bell Yard.

### How the looks are made

The design meant to extend the drawn-villager generator, `body()` in `js/people148.js`. On a contact sheet those figures are flat blocks beside the game's painted people. So every new look is instead **painted from the game's own townsman or townswoman, zone by zone**:
- the zones are cap, shirt, apron, legs and boots, or scarf, bodice, apron, skirt and shoes;
- each zone takes a new colour in the painting's own light and shade;
- then come patterns: stripes, a sash, a shawl, a coat's V and buttons, a felt hat, a neckerchief, earrings, bare feet, a fleece's curl, tar's sheen, three years' grime, and a Hollow's grey face;
- the face, hair and hands are put back from FACES124's mask of the painting;
- the townswoman's clay jar keeps its clay.

So the new people are paintings like the named ones. `PAINTFOLK` rigs them as it rigs any painting, and LIVED160 seats them as it seats any standing figure.

There are 45 looks and the Grafters' mask. Each is painted the first time its region needs it.

### The regions

All palettes not quoted from the books are **[PROPOSED]**, and were accepted on 8 Dec.

| Region | Before | After |
|---|---|---|
| Oakhaven | townsfolk and six recolours; Wethercombe's drovers in the Boar; Cantabile's child for its children | the same townsfolk, and about two in five of them in new looks: shawls in madder and heather (MS 412), the dye-works' grey apron (MS 4882), a carter's felt hat, an old man's knitted cap (MS 3692), a leather jerkin. Children in brown, fawn and grey wool (MS 4684) |
| The Reach outside the Hedge | Wethercombe's drawn villagers; Oakhaven's recolours on the roads | Wethercombe's own are kept. New: undyed smocks with red and blue neckerchiefs, a sheepskin, hooded farmwives: paler and woollier |
| Stillwater and the Flume | Wethercombe's farmers as timber-carters; two of the Watch on the quay | Stillwater's own dockers kept. New: lightermen in tar-black smocks with knitted caps, a tarred jacket, a rafter's jerkin, a salvager in drowned green, an eel-woman's waxed yellow apron: tarred and river-blue |
| Port Cantabile and Driftwood Cay | Oakhaven's browns; the Watch on the Yard and the Stair; Stillwater's dockers in the office | striped jerseys in white and sea-blue or saffron, sashes, open shirts, a boatman's cap tied down (B2 Ch4-7:425), Free Captains in dark sea-coats with brass, net-women in coral and saffron kerchiefs, coral and brass earrings, barefoot children. The harbour's own hand and child, and the Cay's orphans, are kept |
| Whisper-Grove | one Hollow picture and three tints | about two in three of the Hollows in good coats of faded plum, bottle-green, slate and russet (MS 4093), or in a Whisper-Grove apron (MS 5034), greyed and lilac-cast with a Hollow's grey face. The Malting's queue keeps Oakhaven's clothes (MS 4882) |
| The Deep Woods camp | Oakhaven's, with Cantabile's child | Oakhaven's, with Oakhaven's children |
| The Organum (its own session) | Oakhaven's townsfolk on the road and in the chapel | grey wool, black wool, one blue shawl. The clerks are kept |
| The Tiers, the Bleach, Null-Watch, Redoubt Zero | their own | **no change.** Redoubt Zero is identical to the Watch (ruled 8 Dec) |
| The Cordon | its troopers' own look | **no change** (ruled 8 Dec: the Justiciary's black and silver belongs to another body) |

### Story order

- **Travellers wear their home's clothes on the road.** Oakhaven's timber-carters are in Oakhaven's at the Landing, and Wethercombe's drovers in Wethercombe's at the Hedge gate.
- **People keep the clothes of the time they are shown:**
  - the Malting's queue and the Deep Woods camp are Oakhaven's people, four days out of the Greening;
  - the Hollows are as they were taken in spring 416.
- **Nobody new appears**, so `order158` holds.

### The Grafters, corrected (the book wins, ruled 8 Dec)

- **Before.** Two of hollow30's three Grafters were Rooke's own picture, unmasked. Vol VIII described them in white felt masks over Office grey.
- **Now.** `d182_grafter` follows MS 945: white leather apron over a white smock, white gloves, a shell of stiffened leather over the face, round green glass eyepieces, and a lattice of wire over the mouth.
- **Rooke** (`g0`) keeps his face, because he unbuckles his mask for Lyra (MS 949).
- **Known, and not this phase's:**
  - In the Cinematic 3D view the Hollow's Rootday visitors (the Grafters, and the Legionnaire too) did not show from the view tried. The same was true with the switch off, so it is not this phase's.
  - The new mask is checked on the contact sheet (`screenshots/p182/after-regions-strip.jpg`).

### Fixed, outside the switch (a bug, ruled 8 Dec)

`js/lived160.js` named Oakhaven's women `p60_woman_a/b`, in six places. No painter makes those looks; life60 paints `p60_wom_a/b/c`. `lookOf` dropped them without a word, so they now read `p60_wom_a/b`. The Boar, the surgery, the reading room, the baker's and the chapel seat Oakhaven's madder- and ochre-dressed women again.

### The seams

| File | Change |
|---|---|
| `js/people148.js` | The kit's default look, for a pair or walkers given no look, asks `DRESS182.kitLook`. That is the Watch on the Rift, and the region's crowd anywhere else. The old look is kept in `_d182` so the switch can put it back. |
| `js/lived160.js` | `lookOf` asks `DRESS182.lookFor`, so the seated picture is made from the region's look. Plus the typo fix above. |
| `js/look10.js` | Still treats a re-dressed Hollow as a Hollow (the faint, voiceless look). |
| `js/touches75.js`, `js/touches76.js`, `js/narrow28.js` | Still call a re-dressed woman "she". |
| `index.html` | `js/dress182.js` before `js/mast123.js`, which is the last script again. `?v=` is bumped for every changed script. |

### The French

- `tools/i18n/p182-dress.tsv` holds the option's name and hint.
- No person's name or line changed.

## 3. Measured

**`test/dress182.test.js`: 18 checks, all passing.** It loads every map at 11:00, 19:30 and 23:00 at the three story stages, twice with the switch on and once with it off. It checks that:
- no lead coat of the Watch is worn outside the Rift (0 found);
- every one of 894 re-dressed sightings wears its own region's clothes, travellers their home's;
- the same person wears the same clothes on two loads;
- named people keep their pictures;
- off, every person is put back, and the Lantern Yard's pair is the Watch's again (the game as before);
- on again, Cantabile's people are in Cantabile's clothes;
- the Boar's sitters are seated in Oakhaven's looks;
- the Grafters are masked;
- nothing uses `Math.random`;
- nothing is saved.

**Cost:**
- **Per frame:** one property check per new person after an update. The pass over a place runs at the door.
- **On first entering a region:** its looks are painted (46 looks in all, a few ms each), and `PAINTFOLK` rigs each look the first time it is seen, under the door's fade.
- **Memory:** about 40 KB a look, plus the seated variants LIVED160 makes.

## 4. Pictures (Cinematic)

- **Before and after, the same views:** `screenshots/p182/before-*.jpg` and `after-*.jpg`. The views are Port Cantabile's Lantern Yard, Stillwater Landing, an Oakhaven street, Wethercombe and the Boar.
- **New views:**
  - `after-mole.jpg`: the Long Mole, with Free Captains in sea-coats;
  - `after-willows.jpg`: Whisper-Grove's Hollows in their good coats.
- **The regions side by side:** `after-regions-strip.jpg`. The kept looks are listed first in each row.
- **Film:** `after-quay.gif`, the Long Mole's crowd moving.

## 5. Open

- **[PROPOSED] palettes.** They were accepted on 8 Dec. The owner may still want any region's colours changed, which is a one-line change each.
- **The Valley** was built in Phase 180 (merged from main during this phase), with its own pictures of the Express's passengers (`p180_*`). This module leaves the Valley as Phase 180 dressed it.
