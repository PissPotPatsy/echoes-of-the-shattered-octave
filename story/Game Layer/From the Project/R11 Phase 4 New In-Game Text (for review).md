# Game - R11 Phase 4 New In-Game Text (for review)

The Hedge gate and Port Cantabile's harbour (9–19 Nov 2026, repo Echoes-Of-The-Shattered-Octave-3D, branch `claude/r11-phase4`). Teams: GATE (the Hedge and the North Gate), HARBOUR (the Long Mole and its dressing), WATER (the water everywhere). Everything below is new player-facing text or lore-bearing art. Anything invented is marked [PROPOSED] for the author's ruling; the rest is checked against the books, the Library of the Reach or the game's own text.

**Owner's rulings in this phase:**
- 9 Nov 2026: leaves may lie on stream water (kept); the harbour's timber jetty is approved; the Long Mole follows Book Two and the map is changed to match (the harbour on the left walking out, a chest-high granite parapet on the sea side to the right, bollards down the middle); the Mole-bell hangs on an iron bracket on the side of the mast-tower at head height, with the lifebuoy by it, and its game line is rewritten (French included).
- 19 Nov 2026: "blend please". The other session's harbour (PR #6, built with the owner's Forge harbour kit) is blended into this one: this harbour's Book Two Mole and the Hedge gate kept, the Forge boats, lamp posts, casks, coils and roped bollards brought in. The Forge models are [PROPOSED] until approved in the Review Room (their provenance says the licence is "unspecified").

**Still open for the owner:**
- Approve the Forge models (Review Room).
- The [PROPOSED] items below (GATE 1–12, HARBOUR 3–16).
- Old Harrow: the game draws him as a hermit in a deep hood and ragged cloak; picture 2 shows a man in a brown tunic. Kept as the game has him.
- The bench view of the harbour looks out along the Mole as picture 3 does; the town is on the cliff behind, visible from the Mole-head and over the moorings.

Known gaps: the Hedge's thorn face is less ordered than picture 2; Old Harrow reads dark (a flat billboard until the 3D townsfolk of R11 phase 5); a few orange specks drift in the air (source not yet found).

---

# R11 phase 4, team GATE: lore-bearing art and text for review

No new player-facing strings (no labels, no lines): everything below is art a player could read as lore.
Nothing here is in tools/i18n (there is nothing to translate).

## Canon used (verified in the books / the game)
- The Hedge: blackthorn, bramble and hawthorn, three men deep, a great uneven ring; wool packed in by the cartload, felt and
  sacking hung from its branches, straw stuffed in its roots (Book One ch. 1; "The Wool Wall": thorn in a trench, a man's
  height of packed wool either side rammed down with posts, thorn again, wool again). Grey now; bare thorn (Phase 17 text).
- Behind the old cooperage the thorn is thinner and the wadding rotted, a flat stone at its foot (ch. 1; js/lyra51.js
  STONE at 67.25, 40.5): the Hedge is drawn lower, sparser and with darker, rotted wool there.
- The North Gate: "a gap in the thorn with a gate across it, a real gate, oak and iron, always locked" (ch. 1).
- The coin on the gatepost for Kaelen's charcoal (ch. 2); the mounting-block by the gatepost (ch. 11, 12).
- Writs posted on the thorn at the gate, "The thorn has kept them. I cannot get the third one back out." (Digest of the
  Standing Law): four writs on the thorn of the gap, the third pushed deep in, out of reach.
- The Last Sheaf on the Hedge-gate (festivals12, its own [PROPOSED] date): drawn only while festivals12 has its sheaf
  entities at the gate; the plaited figure beside it once p12f_hung is set.

## [PROPOSED]
1. The gate's form: one wide leaf of oak planks (picture 2 shows one), with ledges and a diagonal brace on its town face,
   iron strap hinges with arrow ends on its outer face, nail heads, a ring pull, a lock plate with a keyhole (Harrow's
   key), a timber bar: across the gap in iron staples when shut; when open, laid by in two iron brackets, one on the east
   gatepost's gap face and one on the open leaf (picture 2).
2. The gate stands near the town end of the gap through the Hedge (four-fifths of the way in), hung on the east gatepost;
   it opens inward, toward the town, and stands back along the line of the Hedge's east side (picture 2). Shut and barred
   until the game's flag gate_open (Harrow opens it on Lyra's word); standing open after.
3. A lintel over the gap on the two gateposts (2.75 m), with knee braces. (Book One ch. 7 mentions "the gatehouse" at the North
   Gate: no gatehouse is built; the owner may want one.)
4. The coin lies on a small ledge pegged to the east gatepost (the hinge post) at chest height, on its face toward the gap
   (where Kaelen can reach it).
5. The mounting-block is stone, two steps, in the gap against the Hedge by the east gatepost (the upper step against the thorn).
6. Harrow's three-legged stool by the east gatepost on the town side.
7. The writs: off-white sheets, ruled with writing (unreadable), a dark red seal with a black ribbon tail.
8. The Hedge's height: 2.9-3.9 m of thorn (taller than a man; lower where it is thin), the packed wool about 1.3-2.1 m.
9. The map's two rings of hedge cells: the inner ring (one cell, 3 m: "three men deep") is drawn as the Hedge; the outer
   ring is drawn as trodden earth outside it (seen only through the gate).
10. The tannery culvert (south Hedge) keeps CORE's door, the rusted grate; the thorn is carried on over it from 2 m up,
   with a dark underside over the way down.
11. The Last Sheaf (and the plaited figure) hang from the lintel's town face, over the gateway ("over the Hedge-gate",
   the game's own line); the exact place is [PROPOSED].
12. The gate seen from the clearing side opens too once gate_open is set (Commander's fix after review).

## Not built (owner's call)
- The "inner bank of the Hedge" (ch. 7) where the north side stood to watch the Flambeaux: not modelled.

---

# R11 phase 4, team HARBOUR: new text and lore-bearing art (for review)

## New player-facing strings (French in `tools/i18n/r11p4-harbour.tsv`)

| English | French | Where |
|---|---|---|
| and above | et au-dessus | chalked under the Articles on the derrick's board (canon: Library of the Reach, "Going Up": "somebody has chalked under them: and above") |
| ARTICLES | ARTICLES | the head of the Articles board |
| An iron bollard, mushroom-topped, waist-high. | Une bitte de fer à tête de champignon, à hauteur de taille. | `js/cantabile17.js` TX.harbour.bollard, the label of the five bollards (fix round, 10 Nov 2026; Book Two's words) |
| The Mole-bell, on its iron bracket on the side of the tower, at head height, with a rope hanging down. It is rung once for each soul that goes into the water. Then nobody speaks, so the harbour can count. | La cloche du Môle, sur sa potence de fer au flanc de la tour, à hauteur d'homme, avec une corde qui pend. On la sonne une fois pour chaque âme qui entre dans l'eau. Ensuite personne ne parle, pour que le port puisse compter. | `js/cantabile17.js` TX.harbour.bell (owner's ruling 9 Nov 2026: replaces "The Mole-bell, in its iron frame, with a rope hanging to the stones. …") |

## Map change (owner's ruling 9 Nov 2026: the Long Mole follows Book Two, Part One ch. 7)

`js/cantabile17.js` buildHarbour, map `cantabile_harbour` (still 96×68):
- The Long Mole is two cells wide (y 50–51, "twenty feet wide"), x 53–71; a **parapet** of real wall cells (`moleParapet`, texture p17c_parapet, top 0.7 over the Mole: chest height) runs along the sea side, x 53–72, y 52. R11 draws it as three courses of granite through-stones and a coping, with the Mole's rough outer apron going down to the sea.
- The **Mole-head** is round: every cell within 4.6 cells of (77, 51) (`CANTABILE17.MOLE_HEAD`), about thirty yards across; the **mast-tower stands in the middle** (77, 51); the Kestrel and the rungs moved with it; the unasked-stroke distance uses the new mast.
- The **Mole-bell** hangs on an iron bracket on the side of the tower at head height (entity at 77, 51.66, not solid); the lifebuoy on its bracket by the bell. Its pixel sprite lost the frame (strap, arm, brace).
- **Harbour side** (north, "on the left as you walked out"): the Mole steps' landing (x 54–58, y 49) with the steps down its harbour face; Bessa (55.2, 49.45) and Quain (57.9, 49.4) there; the ferry back from the Cay lands at (57.2, 50.6) facing down the Mole; the ring at (55.6, 49.7); posts at (59.4, 48.6) and (71.2, 49.3); the three boats that lay off the south face now lie in the harbour (61.0, 44.6), (65.6, 45.8), (68.6, 48.75) and (63.8, 48.2) alongside; the ferry boat at (56.6, 46.9).
- The Mole's lamps stand against the parapet (54.6 / 61.0 / 68.0, 51.72); the Mole-head lamps at (78.6, 53.6) and (74.6, 54.3).
- `js/life64-cantabile.js` (townsfolk): the pilot watches the sea over the parapet (66.5, 51.62); the boy sits on the steps' landing; the caulker works the harbour edge (68.9, 50.3), his barrel at (67.9, 50.35); the sail-mender at (74.4, 53.6); the night fisher at (60.6, 50.25).

## Blend round (19 Nov 2026, owner: "blend please"): the Forge harbour kit from PR #6

Built on this harbour (the Book Two Mole and every fix-round item kept). From PR #6 (`claude/r11-harbour-ingame`), copied with their provenance files into `assets/r11/models/forge/`, loaded once when the harbour is first dressed (about 6 MB), each one instanced (one draw per model); until they load, or if one fails, the procedural prop stands. Each is **[PROPOSED] — not yet approved in the owner's Review Room** (their provenance says `approved: false`, recipe licence "unspecified", no third-party parts):

| Forge model | Used for | Replaces |
|---|---|---|
| `rowboat_mast` (mast, furled sail on its boom, a chime on each shroud) | every moored boat (11), as long as the hull it replaces, bow where the old bow was so the painters still reach it, riding the game's swing | the procedural double-enders |
| `lamp_post` | every street lamp of the Yard, the Mole and the landings (27), about 3.4 m, the flame in its lantern at night | the iron post and arm with Poly Haven's lantern |
| `barrel` | every cask (upright or lying) in the odd groups | the lathe casks |
| `coil` | every rope coil | the stacked-torus coils |
| `bollard_rope` | the kerb's [PROPOSED] mooring bollards where the painters are made fast | the procedural kerb bollards and their rope turns |

Not taken: PR #6's gallows bell frame (`mole_derrick`), its two-sided boat layout, its "Old Harrow, gate-warden" label, its mast-tower, `swag` (our painters are true catenaries to the bollards), `crate` (the Poly Haven crates read better at the Mole's root) and the Forge `bollard`: Book Two's bollards down the middle are "iron, mushroom-topped, waist-high", and the Forge one is a waisted, flared post that read as a plain black shape. **The Mole's own five bollards stay procedural** and were fixed: a cast-iron texture (dark grey, mottled, rust in streaks and at the foot), a lighter, rougher iron, and a wider domed cap; 0.97 m high.

Also fixed: the boats never bobbed in the realistic view (the sprite animator resets a billboard's `animLift` before each frame), so the dress now reads the game's own swing from `CANTABILE17.boatLift(e)` (new export, the same formula the pixel boats use).

The town on the cliff is in view from the Mole-head looking north-west and from the Mole looking north over the moorings (`army/R11-P4/HARBOUR/fix1/b1/town.png`, `fix1/b3/kerb.png`); the bench camera keeps picture 3's direction, out along the Mole.

## Fix round (10 Nov 2026, the Commander's reviews; Book Two, Part One ch. 4-7)

- **The drop.** The Long Mole, the Mole steps' landing and the Mole-head now stand at `MOLE_L` = 1.7 (`CANTABILE17.MOLE_L`): the flags are 3.28 m over the harbour water's surface ("a sheer drop of twelve feet at that tide"). The Lantern Yard stays at 0.4 and **a ramp** (`CANTABILE17.RAMP`, Yard cells x 47-52, y 50-51, the Mole's flags, about 1 in 7) climbs to the Mole's root. The townsfolk keep to the Yard and the Mole and go up and down by the ramp.
- **The Mole steps** run down the harbour face of the landing, westward, in steps of about 20 cm to a stone stage a little over the water, where the ferry comes alongside; the approved timber jetty now runs out from that stage (it was at the Mole's height). The ladder-rungs on the Mole and on the head run from the flags to under the water. Water-standing mooring posts are piles about 2 m out of the water.
- **The parapet round the Mole-head**: real wall cells (`headParapet`) in a ring outside the platform from where the straight wall meets the head, round the south (sea) side, to just past east (`HEAD_PARA`); the north (harbour) side stays open (the derrick's boom, the ladder, the rings). R11 draws it as the same granite courses and coping, on an arc.
- **The bollard under the bell**: a bollard entity at the foot of the mast-tower, directly under the Mole-bell ("She was sitting on the bollard at the foot of the mast-tower, under the bell, with her back to the stone"). The bell's bracket is at head height, its body about 1.45-1.92 m over the flags (was 2.1-2.9 m); the lifebuoy hangs beside it on the tower. The pixel bell sprite was raised 0.3 m to match.
- **Bollards in both styles**: the four bollards down the middle (x 56.2, 61.2, 66.2, 71.2 on the centre line, every twenty paces) and the tower's are now map entities (sprite `p17c_bollard`), solid (radius 0.13), so the plain game shows and blocks them too; the walk either side stays open (about 1.2 m each side). One Free Captain moved a pace (65.8, 50.55) to stand clear of a bollard.
- **Boats in the harbour basin**: the four boats that lay off the Yard's sea front and the one off the Mole-head's end were moved inside the Mole: (54.2, 44.6) along the Yard's harbour face, (58.4, 42.8), (73.0, 43.2), (78.6, 44.4), (83.6, 47.0), with four new mooring piles for them. **The Yard steps** (x 20-22, y 58) stay where they are: they go down to the open water of the bight, the salvage divers' way out to the reef at the slack (Article the Sixteenth; life64's divers and the floating crate), not a mooring. Nothing is moored south of the Mole or the Yard now.
- **The Mole is shorter than 412 yards on this map** (the map is 96x68 cells; the Mole is 19 cells, about 58 m, plus the ramp and the head). Owner knows the map size; the proportions (twenty feet wide, a round head thirty yards across, bollards every twenty paces, rungs every forty yards) follow the book.

## Canon used (checked in the books and the game)

- The Long Mole: dressed stone; iron ladder-rungs let into the harbour face; bollards "every twenty paces down the middle, iron, mushroom-topped, waist-high"; a bollard at the foot of the mast-tower; the lifebuoy "off its bracket by the bell" (Book Two, Part One ch. 7).
- "Granite blocks, green at the water, and an iron ring every few paces to make fast to" (game text, `cantabile17` TX.harbour.mole).
- The mast-tower: "sixty feet of iron rungs", a cradle at the top (game text; Library: Going Up). The tower-lantern throwing "a long yellow fan toward the Mole" (Book Two) is drawn as the Mole-light (the shanty's "Keep the Mole-light over your starboard rail").
- The derrick on the Mole-head with the board of the Articles, "painted white on black board, in numbered lines" (game text); "and above" chalked under them; "a rope from my cradle to the Mole-head derrick" (Library: Going Up).
- The Mole-bell on "an iron bracket on the side of the tower at head height" (Book Two; owner's ruling 9 Nov 2026, the game text now says so).
- Moored boats carry "a bar of little bronze tubes at the shroud-head, which the wind plays" (Book Two; game text).
- Hesper's houses: lime-washed, salt-streaked, "a row of small boots by the door" (game text; Vol VIII). Lime-washed houses with slate roofs on the terraces (brief, Vol IV).
- The counting-house: "square stone, a slate roof, iron shutters", "square ashlar, dark with age, with a pale band of coping" (game text and builder). No castle anywhere (owner's ruling).
- The Stair's east rail: "iron stanchions in lead pockets, and two strung cables" (game text).
- "Cliff. Wet, grey, furred with weed at the foot" (game text).

## [PROPOSED]

1. **The timber jetty**: **APPROVED by the owner (9 Nov 2026).** Now off the west end of the Mole steps' landing into the harbour (Book Two's moorings side); scenery on water cells, not walkable.
2. (withdrawn: the extra boat by the old south steps is gone; the map's own boats lie along the harbour side.)
3. **The Articles board's lines numbered I to XVI.** Canon names a Twelfth and a Sixteenth Article; the total is not given. The words are unreadable strokes of paint.
4. **Hull colours**: blue-grey with a pale strake, and tarred brown with an ochre strake (from the map's two boat sprites); the boats are drawn as double-enders with a stubby mast, a furled sail on its boom and the carillon bar.
5. **The lifebuoy** as a ring of tarred canvas (pale), on its bracket on the tower's leg by the bell (Book Two: "off its bracket by the bell").
6. **Crates and casks**: casks by the Harbour office door, crates and casks at the Mole's root (salt fish, salvage), salvage crates under the derrick (the Sixteenth Article), a water cask and coil at the Mole steps for Quain's ferry.
7. **Bracket lanterns** by Hesper's doors and the Harbour office door, and on some terrace houses; the Harbour office's board over its door (no lettering).
8. **The coast across the bight**: low hills to the west and east in the haze, open sea to the south (toward the Cay); boulders and stacks of wet rock in place of the map's square sea-edge blocks.
9. (decided: the owner ruled for Book Two; the parapet is built, see "Map change".)
10. **Kerb bollards**: short iron mushroom bollards on the harbour kerb where a boat is made fast, rope turns round the neck, the painter (a thick three-strand rope) sagging from the bow to it (picture 3). Book Two has the bollards down the middle (kept) and the game text rings on the face (kept); these are added.
11. **The Mole's kerb**: the water's edge as a line of big dressed blocks a hand proud of the flags, the face below dark and weeded with the tide; the Mole-head paved in rings with a kerb ring of the same blocks.
12. **Stacks against the parapet**: fish boxes, salt casks and salvage in odd groups at the parapet's foot, a coil by the wall; the Mole's lamp-posts beside the wall with their arms toward the Mole.
13. **A ladder on the Mole-head's harbour side** as well as the one on the Mole (Book Two: rungs every forty yards on the harbour face).

14. **The ramp** up from the Lantern Yard to the Mole's root (the book does not say how one goes up the twelve feet; a ramp of the Mole's flags in the Yard, about 1 in 7).
15. **The Mole steps' form**: a flight down the landing's harbour face to a low stone stage at the water, with an iron hand-rail; the jetty runs out from the stage.
16. **The new mooring piles** in the basin for the boats moved in (timber, iron-capped, rope turns).

## Flags for the Commander (10 Nov 2026, fix round)

- `test/r11water.test.js` at the bench camera (the Mole raised, r11water ?v=4 merged): **Phone 76.8 vs Ultra 60.8** (limit 25; blend round, 19 Nov: Phone 76.3 vs Ultra 60.7): the "Phone: the water reads the same" check now passes. (Before the fix round and WATER's v4: 87.8 vs 61.3.) No change to js/r11water.js from HARBOUR.
- The same suite's **night check now fails** (night water 64.2 not darker than day 60.8; blend round 62.8 vs 60.7): its fixed `NIGHT_VIEW` (73.5, 52.6, dir 3.5, pitch -12) stands on the Mole-head by the sea side, where the new parapet arc (Book Two) hides the near sea; only distant water at a grazing angle is left (18k pixels, sky-bright). Measured at Ultra, tod 0.92, clear: **proposed `NIGHT_VIEW = { x: 79.5, y: 48.0, dir: -2.3, pitch: -15 }`** (the head's open harbour side, looking north-west over the moorings to the town): water 31k pixels, luma 36.3 (day 60.8), brightest 0.5 % 122 with reflections vs 57 without, max 160: every condition of the check passes. That file is WATER's; HARBOUR did not edit it.
- `HARBOUR_VIEW` (66, 52.7) in that test stands in the parapet; it is only the fallback when no bench camera exists.
- Forge models (blend round): their provenance says recipe licence "unspecified" and `approved: false`; the earlier briefs allowed only CC0 Poly Haven assets. The owner's blend ruling brings them in; they still want his approval in the Review Room.
- Phone draws at the bench with the Forge kit in: 98 (dress 35); Ultra 274.

---

# R11 phase 4, team WATER: player-facing text and [PROPOSED] items

No new player-facing text (js/r11water.js draws water; it adds no strings), so no French TSV.

Nothing lore-bearing was invented. Look choices the owner may want to rule on (not lore):
- The water's green carries into its reflections (picture 3's cast), and the near water is darker than physics would make
  it (an artist's fresnel), so the sky shows mostly at a glance, as in picture 3.
- Rain shows as small rings on the water (R11.wet() > 0: rain or storm only); no splashes, no spray, no foam.
