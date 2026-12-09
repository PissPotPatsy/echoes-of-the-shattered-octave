# Phase 182: dress by region (design)

Read with `AUDIT.md`, which says who wears what now, and `LORE.md`, which says what the books give. Everything not quoted in LORE.md is **[PROPOSED]**.

## For the owner, in plain words

Today the same few painted people stand in places that could not be more different:
- Two soldiers of the Null-Watch, in their grey lead coats with numbers stitched on the chest, chat on the Lantern Yard of Port Cantabile, two weeks' sail from the Rift.
- Oakhaven's brown-coated townsfolk mend nets on the Salt Stair.
- Wethercombe's drovers, crook in hand, drink in the Boar.
- Oakhaven's children are copies of the Port Cantabile child.

This phase gives each region its own clothes, from the books where the books say, and from its weather and its trade where they do not. Named people (Lyra, Vane, Oona Salt, Hesper, Reyes, everybody with a name and a face) are not touched.

Three examples:
- **Port Cantabile.** A warm island harbour. "You do not board in good wool" (Book Two). Today it has Oakhaven's browns and the Rift's lead coats. **After:**
  - dockhands in striped jerseys and sashes, sleeves rolled;
  - net-women in head-kerchiefs, with a net over the shoulder;
  - boatmen in the book's knitted caps;
  - Free Captains in long dark sea-coats with brass;
  - coral earrings, barefoot children.
  
  The colours are sea-blue, coral, saffron and sun-bleached white.
- **Stillwater Landing.** A river port on the Flume. Today it has farmers from Wethercombe and two soldiers of the Watch. **After:**
  - lightermen in tarred canvas smocks and knitted caps, with leggings tied at the knee;
  - eel-women in long waxed aprons;
  - rafters in leather jerkins with a boat-hook.
  
  The colours are river-blue, slate, tar-black and waxed yellow.
- **Whisper-Grove.** The Hollows are still in what they wore the morning they were taken, three years ago: "a woman in a good wool coat", "a Whisper-Grove apron three years filthy". Today they look like the quarry's pump-Hollows. **After:** a richer town's coats (faded plum, bottle-green, slate) with linen collars and pinned hair, all of it greyed and lilac-stained by three years of mist.

**What stays as it is**, because the book wants it:
- the Malting's queue and the Deep Woods camp keep Oakhaven's clothes, because they *are* Oakhaven's people;
- Null-Watch and Redoubt Zero keep one uniform, because they are one garrison;
- the Umbral Tiers keep their black, and the Bleach its white.

**The switch.** Options, "Each place dresses its own" (`GFX.dress182`), is on. Off, every person wears exactly what they wear today. The Original preset turns it off.

---

## 1. The regions: palette and garments

The ten regions are those of AUDIT.md, plus the Organum (its own session) and the Valley (not yet built). Each region gets a pool of **crowd looks**: men, women, the old and children, and its trades. The palette is given as the colours the generator may use. All palettes and all garments not quoted in LORE.md are **[PROPOSED]**.

| Region | Palette | Garments | Looks |
|---|---|---|---|
| **Oakhaven** | walnut brown, undyed oatmeal, the dye-works' madder, russet, ochre and heather, dye-works grey; patched and mended | women: skirt, shawl crossed and tied behind (MS 296, 412), apron (MS 2850, 3652), linen cap or kerchief at work. Men: jerkin (MS 1614), shirtsleeves rolled (MS 3652), carters' smock (MS 4882), felt hat, the old in a knitted cap (MS 3692). Children: small brown wool cloaks (MS 4684). A dyer in the grey dye-works apron (MS 4882) | 14: keep `townsman`, `townswoman` and `p60_man_a/b/c`; fix and keep `p60_wom_a/b/c`; new: two shawled women, a dyer, a carter, an old man in a cap, three children in cloaks (brown, fawn, grey) |
| **The Reach outside** (Wethercombe, the Bellwether, the Downs, Greenroot, the drove roads) | undyed fleece white and fawn, oatmeal, a red or blue neckerchief | Phase 150's smocks with smocking, drover's hat and crook, apron, basket and ladder (approved); new: a sheepskin over a drover's shoulder, gaiters of sacking, hooded women, a carter's sacking cape | 12: keep the 7 `p150_*` of Wethercombe; new: sheepskin drover, hooded farmwife, two neckerchief smocks (red, blue), sacking-cape carter |
| **Stillwater and the Flume** | river-blue, slate, tar-black, waxed yellow, wet green for the Low Rings | tarred canvas smock or short jacket, knitted cap, leggings tied at the knee; eel-woman's long waxed apron; rafter's leather jerkin with boat-hook; salvager with lamp and drowned-green patches | 10: keep `p16f_dockman`, `p16f_dockwoman` and `p16f_cutter` (Stillwater's own); new: lighterman, tar-jacket, eel-woman, rafter, two salvagers, a carrier with a yoke |
| **Whisper-Grove** (its Hollows, spring 416) | good wool faded to plum, bottle-green, slate and russet; linen; everything greyed with a lilac cast and hems dark with water | women: good wool coat (MS 4093), Whisper-Grove apron (MS 5034), pinned hair under a cap, a coat over the arm (MS 4510); men: frock coat, waistcoat, linen stock; the lamplighter with his pole (MS 4239) | 10 new Hollows: six "good coat" figures, two in aprons, a woman with a coat over her arm, the lamplighter. Keep `p62_hollow_a/b/c` in the mix. The Malting's queue keeps Oakhaven's looks; the clerks keep `p61_clerk` |
| **The Deep Woods camp** (Part Four) | as Oakhaven | as Oakhaven: they are Oakhaven's people | Oakhaven's pool. Its children wear Oakhaven's cloaks, not `p17c_child` |
| **Port Cantabile and Driftwood Cay** | sea-blue, coral, saffron, sun-bleached white, tar-black; brass and coral | striped jersey; open shirt, rolled sleeves, sash; net-woman's head-kerchief and net over the shoulder; boatman's knitted cap tied down (B2 Ch4-7:425); Free Captain's long dark sea-coat with brass (as Vesper's, B2 Ch4-7:1045); merchant's good waistcoat (B2 Ch4-7:1047); coral earrings; barefoot children | 14: keep `p17c_hand` and `p17c_child` (Cantabile's own) and `p150_cay1-5` (approved); new: two striped dockhands, sash-and-shirt, two net-women, a fishwife with a creel, a boatman, a Free Captain, a merchant, a caulker with tar-pot, a sail-mender, two barefoot children |
| **Sol-Luminary, the Tiers** | black (B2 P2:953) | as built (Phases 92 and 149) | **no change** |
| **Sol-Luminary, the Bleach** | white | as built (Phase 96) | **no change** |
| **Null-Watch and Redoubt Zero** | grey, lead | as built (the book's) | **no change.** Their looks are confined to these two regions |
| **The Organum** (Phase 179's session) | grey, slate, black wool, one blue (Hester's knitting, B3 P2:691) | grey wool coats, grey smocks for carters and graders (V6 212), lead-grey caps | 6 new, for the road's travellers and the chapel's people. The clerks keep `p179_clerk/clerkw` |
| **The Valley** | the Tramway Company's green and brass; 398's travelling dress | hats on (B3 P1:109), travelling cloaks, high collars | **later**, when `js/valley180.js` is built; listed so its builder uses this module |

Ages and sexes are kept: a man is re-dressed as a man of the region, a woman as a woman, a child as a child. A figure carrying a trade's tool keeps a tool of that trade where the region has one: the ladder stays at Wethercombe, the crook on the Downs, the slate and the rammer on the Wall.

## 2. How the looks are made

### The machinery that exists

There are three makers today:
1. **Recolours of the painted figures.**
   - `js/life60.js` `variant(src, dst, hue, sat, lit)`: hue-shifts the townsman and townswoman, and `FACES124.skin` (`js/faces124.js`) gives the face, hair and hands back their own colours.
   - `js/flume16.js:283` and `js/cantabile17.js:527` `tintSprite(src, dst, [r, g, b])`: per-channel tints, with the same skin rule.
   - These keep the painted style of the named people. A recolour has the same outline as its painting, so `js/paintfolk76.js` `rigFor` gives it the base painting's rig (`sameOutline`): it moves like the townsman.
2. **The drawn villagers.**
   - `PEOPLE148.paintVillage()` `body(o)` (`js/people148.js:366-413`) draws a 64 x 160 figure from parts: legs or skirt, boots, top, smock lines, apron, arms, head, hair (short or long), hat, scarf, small (a child), and `fn` for carried things.
   - The `p150_*` (Wethercombe, the Cay, Hesper's carers) are made this way.
3. **Special painters.**
   - `RIFT100.paintTrooper(name, o)` for the Watch: number, hair, skin, crop, coat colour, an arm raised, `fn`.
   - `PEOPLE148.paintSol()` for the Umbral folk.
   - The Organum's own recolour (`js/organum179.js:1350`).

Seated pictures are made from any standing one by `LIVED160.seatedSprite(name)` (`_l160s0` and `_l160s1`). So a new standing look gets its seated look free.

### The plan: extend the generator, not hand-paint

- **New module, `js/dress182.js` (DRESS182).**
  - It moves `body(o)` out of people148 into a shared painter, `DRESS182.body(x, o)`. `PEOPLE148.paintVillage` then calls it with its own options, **byte for byte the same `p150_*` sprites** (a test checks every pixel).
  - It extends the parts. Each is a few lines of `fill`, drawn in the same 64 x 160 frame and the same flat style:
    - **coat**: knee length, with a front edge, buttons and a lapel; `coatLen`, `buttons: 'brass'`;
    - **jacket**: short, to the hip;
    - **jersey**: `stripe: colour, every: px` rows, a ribbed hem;
    - **waistcoat** over a shirt;
    - **sleeves rolled**: bare forearms in skin;
    - **sash** at the waist;
    - **shawl**: a triangle over the shoulders, its ends crossed and tied behind;
    - **cloak** or shoulder cape, with a hood down or **hood up**;
    - **headgear**: knitted cap (round, with a turned cuff), flat cap, felt hat (the existing brim), linen coif, head-kerchief knotted at the nape, veil-hat;
    - **neckerchief**;
    - **gaiters or leggings** tied at the knee;
    - **bare feet**;
    - **hair**: pinned bun, braid, crop;
    - **earrings**: two pixels in coral or brass;
    - **grime**: a final pass that greys and lilac-casts the cloth and darkens the hem, for Whisper-Grove's Hollows;
    - **carried things**, as `fn` already does: creel, net over the shoulder, coil of rope, boat-hook, eel-basket, yoke and pails, tar-pot, lamplighter's pole, a coat over the arm.
- **Pools as data.** `DRESS182.REGIONS[region] = [[name, options], ...]`, written like `paintVillage`'s list. A region's looks are painted the first time a map of that region is entered, not at boot.
- **Oakhaven and Whisper-Grove: painted bases with garment overlays.** They keep the painted style.
  - Their new looks are the townsman or townswoman, recoloured with `LIFE60.variant` (the faces kept by `FACES124.skin`), with garment parts drawn over the painting where it sits: the shawl, the cap, the dye-works apron, the cloak.
  - The anchors come from `FACES124.FACE` (head centre and radius) and the painting's own measured shoulder and hem rows.
  - An overlay that changes the outline (a shawl's point, a hat's brim) gives a new outline. `PAINTFOLK` then rigs it with `autorig` (about 10 ms, once per look, on arrival, under the door's fade).
- **The three new children's cloaks for Oakhaven** are drawn figures (`small: true`), so they never carry the townswoman's clay jar.

### How a person gets their region's look

**`DRESS182.lookFor(mapId, oldLook, key)`** returns the look a crowd member wears in this map's region:
- `oldLook` decides the kind:
  - man, woman or child, from a table of every crowd look (AUDIT.md table 2);
  - carrying, from the old look's carried thing.
- `key` is a fixed hash of the person's id and their place, so a person wears the same look every time they are seen. **No `Math.random` anywhere.**
- If the old look already belongs to the region (`p150_*` at Wethercombe, `p17c_hand` at Cantabile), it is kept.

**Who is re-dressed:**
- **Only anonymous crowd figures:** an entity whose id is a crowd id (`p60_*`, `p148_*`, `p150_*`, `p152_*`, `p155_*`, `p156_refugee`, `p156_child`, `p156_dye`, `p157_*`, `p159_petitioner`, `p159_patient`, `p160_*`, `p161_*`, `p162_*`, and the bare ids `townsman` and `townswoman`) **and** whose look is a crowd look.
- **Never a named person.** Every id that is a person with a name and a face keeps their own picture:
  - Lyra, Vane, Kaelen, Sable, Mags, Hetty, Bettany, Nell, Pim, Pennick, Oona Salt, Hesper, Quain, Vesper, Reyes, the Watch's numbered troopers with their own pictures (`p100_19` and the rest), the Office's clerks, the clerics;
  - the game's named people who wear a generic look, for example Ambrose (`p29_ambrose`), Wenna (`p13h_wenna`), Ilse and Odile in the library, and the Phase 176 keepers Corwen, Nance and Ludo. Their faces and portraits are tied to the look (`FACES124.OWN`).
- **Where it is applied:** in one pass over the map's people, run where people148's own `settle` already runs after every update. Each person is handled once (`e._d182 = { from: oldLook }`).
- **Seated people.** LIVED160's sitters are re-dressed **before** they are seated: one line in `lookOf` (`js/lived160.js:945`) asks `DRESS182.lookFor`, so the seated picture is made from the region's look.
- **Travellers.** LIFE155's travellers get the same one line where they are placed. A traveller wears their **home** region's dress on the road: Wethercombe's drovers in Wethercombe's smocks at the Hedge gate, and Oakhaven's timber-carters in Oakhaven's carters' smocks at Stillwater.
- **The switch.**
  - Off: every `e._d182.from` is put back, and the hooks return the old look. The game is then as it was, the default-look fault of finding 1 included.
  - Nothing is saved. Every crowd figure is transient and dressed again on entry.

### The fixes that come with it, inside the switch

- **Finding 1.** In regions other than the Rift, the Watch's looks are replaced like any other crowd look. People157's figures on the Lantern Yard and the Landing get Cantabile's and Stillwater's dress. `js/people157.js` is not edited, so off is the game as before.
- **Finding 8.** `p60_woman_a/b` become `p60_wom_a/b` **in DRESS182's Oakhaven pool**. With the switch on, LIVED160 asks DRESS182 first, so the women of the Boar, the surgery and the chapel wear Oakhaven's madder, ochre and heather. Whether to correct the typo in `lived160.js` itself (which would change the game with the switch off) is a question for the owner. The recommendation is yes, as a plain bug fix.
- **Finding 6, the Organum.** Its travellers and chapel people are `deco` entities with `_p179`. The pass takes them in by that mark, and only on `p179_*` maps.

## 3. Who keeps their look

- **Every named person**, by id (see above). The book gives the dress of these, and it stays exactly as it is:
  - Oona Salt's admiral's coat; Vesper's sea-coat; Sable's grey; Hetty's apron; Bettany's apron;
  - Rooke in the Grafters' white; the Factor in black with green piping;
  - the Flambeaux in red; Seraphina in white plate; the Patriarch's cassock; Quist's grey coat;
  - the harbourmaster's veil; Hester Vell; the Lead Brothers.
- **The crowds the book dresses already right:**
  - the Watch and the Redoubt;
  - the Umbral folk and the chain-crews;
  - the Bleach's clerics;
  - the Office's clerks (`p61_clerk`, `p179_clerk`) and its proctors;
  - Cantabile's `p17c_hand`, `p17c_child` and the Cay's children;
  - Stillwater's `p16f_*`;
  - Wethercombe's `p150_*`;
  - the Malting's queue and the Deep Woods' refugees, who keep Oakhaven's clothes.
- **The Hollows under Oakhaven** (the quarry's pumps, the Root-vault, the Under-hedge) keep `hollow`. The book gives them "grey smocks" (MS 1777). If `hollow` is not grey, a grey-smock recolour of it is made for them, under the switch. This is checked by eye at build.
- **The Grafters** are a named group with their own sprite (`js/hollow30.js`). The book-versus-game difference in their masks is left for the owner (LORE.md, contradiction 5).

## 4. The switch

- **`GFX.dress182`**, Options, Graphics and access: **"Each place dresses its own"**. Hint: "Crowds wear their own region's clothes: Port Cantabile's jerseys, Stillwater's tar, Whisper-Grove's good coats."
- It is added to `GFX.ART`, so it is **off in the Original preset** and on in all the others (art built once, not a per-frame effect, so it is not in `LOW_OFF`).
- `PRESETS.apply` resets it as it does every art switch. A test that turns it off does so after applying a preset.
- **Off:**
  - no sprite is made;
  - every re-dressed person is put back (`e._d182.from`);
  - LIVED160 and LIFE155 get the old look from the hooks.
  
  Frame hashes with it off must equal main's.
- **French:** the option's name and hint in `tools/i18n/p182-dress.tsv`. No person's name or line changes, so there is nothing else to translate.

## 5. Tests and pictures

**`test/dress182.test.js`:**
- With the switch off: every sprite and every person's look is byte-identical to main.
- The `p150_*` sprites are byte-identical after `body` moves.
- **In every region**, by day, at dusk and by night, at each story stage:
  - no crowd look of another region is worn, except the shared ones the book wants (the queue, the camp, the Watch and the Redoubt);
  - no Rift look outside the Rift;
  - no Oakhaven look at Cantabile, Stillwater or the Organum.
- Every named id keeps its picture.
- The same person wears the same look on two loads, and nothing uses `Math.random` (a seeded trace is unchanged).
- The seated sitters are made from the region's look.
- The Original preset turns it off.
- Nothing is saved.
- The option's French.

**Suites to run:**
- `order158`, `people148`, `village150`, `sol149`, `people156`, `people157`, `people159`, `lived160`, `life155`, `life60` and `townsfolk`;
- the faces and moving-paintings suites (`skin124`, `own124`, `paintfolk76`);
- whatever `tools/dev/suites-for.sh` adds.

Each earlier phase's suite tests its own people with `GFX.dress182 = false`, set after any `PRESETS.apply`.

**Pictures**, in the Cinematic preset (`tools/dev/shots182.js`, PREFIX=after): the same five views as the before-pictures, plus Whisper-Grove's Willows, the Organum's road and the Bellwether. A short GIF of the Salt Stair, people going up and down.

## 6. Cost

**Work:** one solo build. It is one module plus data in machinery that exists, so no teams are needed (octave-phase-cycle, 1b).
- About 5 to 7 hours with Opus at high effort.
- The garment parts and their look-over by eye are most of it. Each region's pool needs a contact sheet checked before it goes in.

**Code:**
- `js/dress182.js`, about 600 to 800 lines, most of it data;
- three one-line hooks: people148's `paintVillage` calls the shared `body`, LIVED160's `lookOf`, and LIFE155's placing;
- `test/dress182.test.js`, about 250 lines;
- `tools/i18n/p182-dress.tsv`, two lines.

**Game cost:**
- **Per frame:** one property check per person in the place (about 100 people, under 0.02 ms). Nothing is drawn that is not drawn today.
- **On first entering a region:**
  - its 10 to 14 looks are painted (about 1 to 2 ms each);
  - the moving-paintings rig is made for each look seen (about 10 ms each, under the door's fade).
  
  That is about 100 to 150 ms once per region per session.
- **Memory:** about 41 KB a standing look, and up to two seated variants where people sit. Under 6 MB if every region is visited.
- **Phone (Moto G Power):** the same once-per-region cost, under the fade.

**Risks:**
- The hand-made rigs of the pilot figures do not fit overlaid outlines, so the overlaid looks rely on `autorig`. Harrow-style three-arm faults are possible: each new look is checked from the side and back before it goes in.
- Seeded traces: the pass must not consume `Math.random`. It uses only the fixed hash.

## 7. Open decisions for the owner

1. **The palettes and garments marked [PROPOSED]**, region by region. Above all:
   - Cantabile's stripes and coral earrings;
   - Wethercombe paler and woollier than Oakhaven;
   - Stillwater tarred and blue;
   - Whisper-Grove's Hollows in faded good coats, greyed and lilac-cast.
2. **The Cordon** (Phase 146): should its troopers wear the Justiciary's "black coats and silver collars" (B3 P3:1247)? The books have no Cordon uniform of its own.
3. **The Grafters' masks and aprons**: the book's white leather, glass eyepieces and wire, or the game's white felt over Office grey (Vol VIII line 651)?
4. **Named game people who wear a generic look** (Ambrose, Wenna, Ilse, Odile, the Phase 176 keepers): keep their pictures (recommended), or dress them by region too?
5. **The `p60_woman_a/b` typo** in `js/lived160.js`: fix it in the file (changes the game with the switch off, as a bug fix; recommended), or only inside the switch?
6. **Redoubt Zero**: keep it identical to the Watch (the book's one garrison; recommended), or add a small mark of its own?
