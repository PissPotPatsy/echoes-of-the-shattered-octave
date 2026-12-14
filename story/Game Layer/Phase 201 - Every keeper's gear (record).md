# Phase 201: every keeper's gear (record)

14 Dec 2026.

- The owner, 5 Dec, on Phase 114d's fourth question: "yes the other keeps should do the same".
- On the Phase 114f sheets, 5 Dec: "1 yes. 2 no. 3 yes" (the pieces as drawn; the reused set pieces stay; the Reach's four road keepers leave pairs too), and: "although these weapons are good they cannot be the best ones in the game by a long shot".
- 14 Dec: "Build the realm gear for the keepers."

## What was built

- Eleven keepers now leave a weapon and an armour piece chosen by the calling being played, as the Rift's two have since Phase 114d:
  - the seven of Phase 114f: the Flint-Back, the Standing Note, the Lamplighter of the Seventh Chain, the Nineteen, Brother-Captain Aurel Sant, the Tallyman, the Stray;
  - the Reach's four road keepers: the Hiss, the Briar Queen, the Hollow Dog, the Sunk Bell.
- 112 new pieces: 58 weapons and 54 armour pieces. The seven keepers' 69 are the ones on the approved sheets (`tools/dev/gear114e/proto.html`, `screenshots/p114f-*.jpg`). The road keepers' 43 are new and are all **[PROPOSED]**: they were built without prototypes being shown to the owner first (see "For the owner").
- The Cantor's weapon from every keeper is something she sings with. The Standing Note's Reed, until now only a trophy, is hers as a weapon. The trophy is still left for everyone.
- Each keeper's pieces are one set in the inventory, named for the keeper ("What the Flint-Back Left" and so on). The pair together gives nothing more: each piece has its one gift.
- Module `js/gear201.js` (the script tag just before `js/mast123.js`). Test `test/gear201.test.js`, written first. French `tools/i18n/p201-keepers.tsv` (292 lines). Looks `js/gearlook21.js` (written from the module by `tools/dev/gear201/looks.js`). First-person shapes are registered with `js/fp87.js`, which has twenty new paintings for them; sets with `js/gear87.js`. The pictures are taken by `tools/dev/gear201/shots.js`; this record's tables are printed by `tools/dev/gear201/table.js`.

## How a pair is given

- **When and where:** a few breaths after the keeper is dealt with, while you stand within nine steps of the keeper's own spot: where it lies, kneels or stands, or, for a road keeper, where the road puts it out. Nowhere else on its map. The module reads the flag the keeper's own module already sets (`p98_ka`, `p98_kf`, `p92_kdrop`, `p94_kdrop`, `p95_kdrop`, `p97_tally`, `p100_kdrop`, `p86k_<keeper>`).
- **The Tallyman** is met, not fought. His pair comes with his gift: once you have taken his bundle (`p97_tally`), he adds the pair on the White Mile.
- **Once:** each keeper has its own flag, `p201_<keeper>`. A keeper that gets up again after a week leaves nothing a second time.
- **Old saves:** a save in which a keeper was already dealt with loads as before. The pair is given the next time you stand at that keeper's spot. The test saves, loads, checks the pieces arrive once, saves and loads again, and checks nothing more arrives.
- **What a keeper already left** (the Ridge-Flint, the Beam-Key, the Lamplighter's Hood, the Brake-Gloves, the Dark Stave, the Tallyman's Hook, the Magazine Mallet) is that keeper's piece for the calling the sheet marks "already left". It still lies where it always lay, for every calling. See the first question for the owner.
- **A place's own set piece in a pair** (the Winchman's Cap, the Brake-Lever, the Bearer's Cowl, the Pilgrim's Sandals and Robe) is given with the pair if you have none. The Tallyman already hands over the Scavenger's Blacks himself.
- **On the roads** the Hollow Dog's pairs hold three of the Drovers' own pieces and the Sunk Bell's two of the Sunk Lanes' own. The Briar Queen's hold none of the Dry Flume's: an earlier build gave out the Lengthsman's Hook, the Tarred Hat and the Sluice-Boots on the Stride, and three pieces of the Stride's own replace them (the Raft-Pike, the Bootlace Coif, the Lock-Ladder Boots).

## Changed from the sheets, and why

**Numbers.** Every piece is under the limits of 5 Dec: no weapon above 16 damage a second, body armour 7 at most, a helm or shield 3, hands or feet 2.

- Swords drawn at 6–12, 6–13 or 7–13 are 5–11 at 0.5 (16 a second): the Floorstone Blade, the Tether-Cutter, the Bearer's Sword, the Black-Wrapped Blade, the Bell-Bronze Shard Blade. The Piston-Rod Sword is 6–12 at 0.6.
- The Engine Sledge and the Keg-Ram, drawn at 10–19, are 9–19 at 0.9.
- The limit is kept with the gift counted in. The Tally-Knife (and the Peat-Knife) double every third blow, so they are 2–7, not the sheet's 3–8 (15 a second with the gift). The Censer-Lock's burn and the Lengthsman's Bill's bleed are one a second for two seconds, one at a time on a foe; the Bill is 5–10.
- "Twice against the armoured" is twice in all. The game already gives a blunt weapon half as much again against armour, so the five mauls add a third of the blow, not the whole of it. The test measures the real blow.
- No gift rides on the game's blow from behind (Phase 200, three or four times): a gift is worked from the blow as it was before that was counted.
- The Engine-Man's Gauntlet and the Iron-Toed Boots are armour 2, not 3. The Flambeau's Penance-Robe is 7, not 8. **The Stray's Bell-Plate is 7, not 12.**
- Two old leavings were over the limit and were slowed a little, with their damage unchanged: the Ridge-Flint (0.48 to 0.54, 17.7 to 15.7 a second) and the Beam-Key (0.56 to 0.57, 16.1 to 15.8).

**Gifts made to match what the game has.**

- **The Stray's Bell-Plate** was "the best armour of the Rift". At armour 7 it is not, so it has a gift instead **[PROPOSED]**: a blow that lands on it rings, and the Cacophony near you loses a breath.
- **The Chain-Yard Hand-Gun** ("never knocks you off your feet"): no gun in the game does. It hits more often instead.
- **The Tether-Harness Coat:** a tether's jerk weighs on you half as long, the Chain-Yards set's own rule.
- **The Flume-Man's Oilskins** ("water does not slow you"): water slows nobody in the game. The Dry Flume's surge does not sweep you off your feet, the Flume set's own rule.
- **The Velvet Mirror-Coat** and **the Black-Cloth Pole:** leaving shade, the Bleach waits a few breaths before it begins on you, the Pilgrim Chain's own rule.
- **The Line-Walker's Blacks** and **the Flambeau's Penance-Robe** use the White Mile's and the Pilgrim Chain's own rules (the Unison a third nearer; the Flambeaux take you for a bearer).
- **The Umbral Black Coat:** the game has no measure of shade outside the Bleach, so "in shade" is under a roof or by night. There a foe at rest sees you at four steps, not five. It still hears, wanders and recovers as before; so does a Hush-moth under the Moth-Wing Hood, which does not see you at all.
- **The Powder-Monkey's Coat:** the one blast in the game is the Amalgam's burst at Redoubt Zero, and it now asks the coat (`js/redoubt114.js`). The burst does half its harm.
- **The Pure-Note Bowl:** for a few breaths after a hum, glass-fire does you no harm. The patches themselves are left alone.
- **The Counting-Pipe:** for a few breaths foes hear nothing of you, and the Unison hears no noise.
- **The Copper Magazine Pistol** can be fired in Magazine Four. There its shot is plain copper and does not do glass shot's double harm to the Cacophony.
- **The Magazine Felts** and **the Keg-Ram** "strike no spark": nothing in the game is lit by a blow. The Felts halve the noise of your blows; the Ram's gift is its stagger.
- **The Bearer's Sword:** fire does half harm while it is held.
- **Plank-Walker's Boots, Felt-Wrapped Boots, Magazine Overshoes:** the game does not know what you tread on, so each is silent in its own realm's places (Sol-Luminary below the line; the White Mile; the Rift).

## The pieces

Numbers are as built. A weapon line reads: damage, swing time, damage a second, reach, noise. Each piece ends with the file and line its lore comes from.

### The Flint-Back (the Antler Galleries)

Set in the inventory: "What the Flint-Back Left". Given when flag `p98_ka` is set and you stand in `p85_galleries`, `p85_antlerdeep`; flag `p201_flint`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Floorstone Blade**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 0.5. Knapped from the floorstone, the seam of black flint the galleries were cut to reach. Flint parts iron: armour does not blunt it. `js/antler85.js:14` | **Shell Gauntlet**: hands 2. A plate of the Flint-Back's white shell, bound over the glass hand. The glass arm's blows make half the noise. `js/keepers98.js:26` |
| Cantor | **The Rooting Tine** (sung, 1 Voice): 2–6 at 0.5 (8.0 a second), reach 1.6, noise 0.8. A tine off a pick that took root in the chalk and is still putting out roots. Hum down it and the tending note runs through living antler: each hum mends you a little. `js/antler85.js:5` | **Moth-Wing Hood**: head 1, noise -0.2. Grey wings, sewn close. Hush-moths do not come to you while you wear it. `js/antler85.js:13` |
| Corsair | **Floorstone-Lock Pistol**: 9–18 at 1 (13.5 a second), reach 9, noise 4.5. A flintlock with a knapped floorstone in the lock, the best flint there is. It never fails to strike, and hits more often. Takes glass shot. `js/antler85.js:14` | **Shell Buckler**: shield 2. A round of the Flint-Back's shell, a fret-crawler's, grown against the things that sever intervals. The Cacophony's bites do a third less through it. `js/antler85.js:5` |
| Catalogue Clerk | **Tally-Tine**: 3–8 at 0.42 (13.1 a second), reach 1.2, noise 0.7. A short antler tine notched along its length, as a pick-man kept count of his baskets. What it hits staggers. `js/antler85.js:5` | **Lamp-Keeper's Apron**: body 3. A leather apron with pockets of tallow for the niches' cups. In the galleries your lamp burns twice as long. `js/antler85.js:12` |
| Flambeau Penitent | **Antler-Crown Maul**: 8–15 at 0.8 (14.4 a second), reach 1.45, noise 2.2, two hands. The crown of a rooted pick, roots and all, on its own beam. Twice the damage against the armoured. `js/antler85.js:5` | **Chalk-Whitened Habit**: body 6, noise -0.3. A habit for a man who keeps still, whitened with the galleries' chalk. Standing still, the Hush leans in half as fast. `js/antler85.js:14` |
| Quarry-Hand | *Ridge-Flint* (`p98_ridge`): already left by the keeper, as it is | **Knapper's Leathers**: hands 2. A stonecutter's gloves, white with chalk, a flint-scar across each palm. Your blows with flint stagger. `js/antler85.js:14` |

### The Standing Note (the Dry Flume)

Set in the inventory: "What the Standing Note Left". Given when flag `p98_kf` is set and you stand in `p85_dryflume`; flag `p201_note`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Piston-Rod Sword**: 6–12 at 0.6 (15.0 a second), reach 1.65, noise 1.2. Filed from a rod of the beam engine, its gauge-marks still on it. Long as a rod off the beam: it keeps foes at length. `js/dryflume85.js:15` | **Engine-Man's Gauntlet**: hands 2, noise 0.1. Riveted iron for the beam's great nuts. A proctor's hand-press finds nothing in it to ring on: it cannot lock the glass arm rigid. `js/dryflume85.js:15` |
| Cantor | **The Standing Note's Reed** (sung, 1 Voice): 3–8 at 0.5 (11.0 a second), reach 1.6, noise 0.8. The reed out of the Standing Note's throat, hers to sing with now. Held near iron it hums the one note it ever made. While she holds it, the Root note's ward lasts twice as long. `js/keepers98.js:27` | **Pump-Hall Muffler**: head 1, noise -0.3. The engine-men's felt, against two hundred years of one note. Your Songs make a third less noise. `js/dryflume85.js:15` |
| Corsair | **Gauge-Barrel Pistol**: 10–18 at 1 (14.0 a second), reach 10, noise 4.5. A pistol rebored from a gauge-pipe off the engine. Armour does not blunt its shot. Takes glass shot. `js/dryflume85.js:15` | **Flume-Man's Oilskins**: body 4. Oilskins for the flume and the root's great fall. The Dry Flume's surge does not sweep you off your feet. `js/dryflume85.js:15` |
| Catalogue Clerk | *Beam-Key* (`p98_beamkey`): already left by the keeper, as it is | **Engine-Man's Ledger Coat**: body 4. Its pockets are full of drawings of the engine's works. A clerk who reads them reads a lock: Lockpicking +15 while you wear it. `js/keepers98.js:28` |
| Flambeau Penitent | **Sluice-Wheel Spanner**: 8–15 at 0.8 (14.4 a second), reach 1.45, noise 2.2, two hands. The spanner that wound the sluice, as long as a man's leg. It knocks down what it hits. `js/dryflume85.js:15` | **Stoker's Smock, Scorched**: body 7, noise -0.2. The firemen's smock from the engine's boiler-hole, scorched black at the hem. Fire does half harm. `js/dryflume85.js:15` |
| Quarry-Hand | **Engine Sledge**: 9–19 at 0.9 (15.6 a second), reach 1.45, noise 2.2, two hands. The sledge that drove the beam's wedges home. It staggers even the armoured. `js/dryflume85.js:15` | **Iron-Toed Boots**: feet 2, noise 0.1. Boots for the iron galleries on their iron columns, high over the pit. Falls do half harm. `js/dryflume85.js:15` |

### The Lamplighter of the Seventh Chain (the Tiers)

Set in the inventory: "What the Lamplighter Left". Given when flag `p92_kdrop` is set and you stand in `p92_tiers`; flag `p201_lamp`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Chain-Link Flail**: 6–14 at 0.65 (15.4 a second), reach 1.5, noise 1.2. Five links of the Seventh Chain on an iron haft. It comes round a guard: it hits more often. `js/heights92.js:26` | **Soot Wraps**: hands 1, noise -0.2. Black cloth wound over the glass hand and sooted, so that the light does not find it. Glass-fire does not catch on it: fire does half harm. `js/heights92.js:40` |
| Cantor | **The Felt-Clapper Bell** (sung, 1 Voice): 3–8 at 0.5 (11.0 a second), reach 1.6, noise 0.27. The harbourmaster's kind: a bell with a felt clapper. Her hum through it carries no further than the room: a third of the noise. `js/heights92.js:34` | *Lamplighter's Hood* (`a_p92_lamphood`): already left by the keeper, as it is |
| Corsair | **Pole-Man's Gaff**: 6–12 at 0.6 (15.0 a second), reach 2, noise 0.9, two hands. The gaff of one of the two pole-men who walk in the harbourmaster's shadow. It hooks a foe back toward you. `js/heights92.js:34` | **Umbral Black Coat**: body 4, noise -0.2. Black cloth, as the Tiers sell it by the bolt, for those who live under the line. Under a roof or by night, a foe at rest must be a yard nearer to see you. `js/heights92.js:36` |
| Catalogue Clerk | **Wick-Trimmer**: 3–8 at 0.4 (13.8 a second), reach 1.2, noise 0.4. The Lamplighter's scissors-blade for wicks, straightened. Quick, and nearly silent. `js/heights92.js:110` | **Velvet Mirror-Coat**: body 3. Lined with the black velvet the harbourmaster keeps mirrors in. Leaving shade, the Bleach waits a few breaths before it begins on you. `js/heights92.js:22` |
| Flambeau Penitent | **Censer on a Chain**: 6–13 at 0.62 (15.3 a second), reach 1.6, noise 1.2. A Flambeau's censer on its chain. You walked eleven years behind the fire. Its smoke: what it strikes staggers and loses sight of you. `js/pilgrim95.js:35` | **Grey-Sooted Robe**: body 6. The Lamplighter's white robe, gone grey with soot. Glass-fire does half harm. `js/heights92.js:40` |
| Quarry-Hand | **Chain-Hammer**: 9–18 at 0.85 (15.9 a second), reach 1.45, noise 2.2, two hands. The hammer that knocks out a goods-cage's pin. Twice the damage against the armoured. `js/heights92.js:28` | **Plank-Walker's Boots**: feet 2, noise -0.3. Soft black boots for the hanging square and the walkways of black planks. On the planks and chains of Sol-Luminary your footsteps make no sound. `js/heights92.js:26` |

### The Nineteen (the Winch-Deep)

Set in the inventory: "What the Nineteen Left". Given when flag `p94_kdrop` is set and you stand in `p94_anchorage`; flag `p201_nineteen`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Tether-Cutter**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 1.2. A heavy blade for cutting a fouled tether before it jerks. It cuts the Remnant's kind: twice the damage against things of voltage and static. `js/anchorage94.js:35` | *Brake-Gloves* (`a_p94_gloves`): already left by the keeper, as it is |
| Cantor | **The Winch-Room Hailer** (sung, 2 Voice): 0–0 at 1 (0.0 a second), reach 7, noise 3. Bardo's hailing-horn for the Chain-Yards, where the haul goes on a beat. Sing the hauling count through it, for two Voice: every Remnant and every chain-worked thing in front of you stops for three seconds. `js/anchorage94.js:15` | *Winchman's Cap* (`a_p94_cap`): the place's own set piece, as it is; given with the pair if you have none |
| Corsair | **Chain-Yard Hand-Gun**: 10–19 at 1 (14.5 a second), reach 9, noise 4.5. A yard-guard's short gun, made to be fired from a walkway that sways. It hits more often. Takes glass shot. `js/anchorage94.js:35` | **Tether-Harness Coat**: body 5, noise 0.1. A coat with a tether-harness sewn through it. A tether's jerk weighs on you half as long. `js/anchorage94.js:35` |
| Catalogue Clerk | **The Notched Link**: 4–9 at 0.45 (14.4 a second), reach 1.25, noise 0.9. A chain-link with nineteen notches, on a haft. Bardo cut a tally of his nineteen into his winch housing. Each blow counts: the nineteenth blow on one foe does double. `js/anchorage94.js:15` | **Bardo's Tally-Coat**: body 4. A grey coat with the nineteen names in its lining. When your blow lands, you see how hurt the foe is. `js/anchorage94.js:15` |
| Flambeau Penitent | **Capstan Bar**: 8–16 at 0.8 (15.0 a second), reach 1.45, noise 2.2, two hands. A bar out of the old capstan the Nineteen turned. It knocks down what it hits. `js/anchorage94.js:26` | **Grounding Robe**: body 7. A grey robe wired with copper to the ground, as the yards wire their chains. Static and voltage do half harm. `js/anchorage94.js:33` |
| Quarry-Hand | *Brake-Lever* (`p94_lever`): the place's own set piece, as it is; given with the pair if you have none | **Haul-Leathers**: body 7, noise 0.2. A hauling-man's leathers, iron at the shoulder where the chain lies. Standing still, nothing can move you: a third less harm. `js/anchorage94.js:26` |

### Brother-Captain Aurel Sant (the Pilgrim Chain)

Set in the inventory: "What Sant Laid Down". Given when flag `p95_kdrop` is set and you stand in `p95_chain`; flag `p201_sant`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Bearer's Sword**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 1.2. The plain sword a bearer carries behind the fire. While you hold it glass-fire does not take hold on the glass arm: fire does half harm. `js/pilgrim95.js:15` | **Bearer's Mitts**: hands 1. White linen mitts, for carrying the censers. Carrying fire is safe in them: fire does half harm. `js/pilgrim95.js:30` |
| Cantor | **The Pure-Note Bowl** (sung, 1 Voice): 3–8 at 0.5 (11.0 a second), reach 1.6, noise 0.8. A white bowl of the Church's, of the kind the Pure Note is sounded with at the Altar every dawn, sung against itself. Hum round its rim and a Flambeau's fire is held down: for a few breaths glass-fire does you no harm. `js/pilgrim95.js:26` | *Bearer's Cowl* (`a_p95_cowl`): the place's own set piece, as it is; given with the pair if you have none |
| Corsair | **Censer-Lock Pistol**: 9–18 at 1 (13.5 a second), reach 9, noise 4.5. A pistol with a censer's ember-cup for a pan. Its shot carries a spark: what it hits burns for a moment. Takes glass shot. `js/pilgrim95.js:15` | *Pilgrim's Sandals* (`a_p95_sandals`): the place's own set piece, as it is; given with the pair if you have none |
| Catalogue Clerk | **Warrant-Knife**: 3–8 at 0.4 (13.8 a second), reach 1.2, noise 0.4. The folded paper he laid beside the stave is a warrant, and a clerk's knife cut it. Quick, and nearly silent. `js/pilgrim95.js:142` | *Pilgrim's Robe* (`a_p95_robe`): the place's own set piece, as it is; given with the pair if you have none |
| Flambeau Penitent | *The Dark Stave* (`p95_stave`): already left by the keeper, as it is | **Flambeau's Penance-Robe**: body 7. You carried for the Flambeaux eleven years. Fire does half harm, and the Flambeaux of the Chain take you for one of theirs until you are close. `js/pilgrim95.js:166` |
| Quarry-Hand | **Altar-Step Hammer**: 9–18 at 0.85 (15.9 a second), reach 1.45, noise 2.2, two hands. A mason's hammer from the Altar's steps, white with their stone. It staggers even the armoured. `js/pilgrim95.js:26` | **Canopy-Pole Pavise**: shield 3. A pavise of the canopies' poles and black cloth. Stand still behind it and fire does not reach you. `js/pilgrim95.js:26` |

### The Tallyman (the White Mile)

Set in the inventory: "What the Tallyman Gave". Given when flag `p97_tally` is set and you stand in `p97_mile`; flag `p201_tally`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Black-Wrapped Blade**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 0.5. Wrapped black, as the scavengers wrap everything that might shine. On the White Mile its blows make half their noise: the Unison hears it at half the distance. `js/whitemile97.js:19` | *Scavenger's Gloves* (`a_p97_gloves`): already left by the keeper, as it is |
| Cantor | **The Counting-Pipe** (sung, 1 Voice): 3–8 at 0.5 (11.0 a second), reach 1.6, noise 0.8. A black pipe. He counts; she sings the count. Sing through it and what hunts by sound is turned aside for a while: it cannot hear you. `js/whitemile97.js:20` | *Scavenger's Wrap* (`a_p97_wrap`): already left by the keeper, as it is |
| Corsair | *The Tallyman's Hook* (`p97_hook`): already left by the keeper, as it is | *Scavenger's Coat* (`a_p97_coat`): already left by the keeper, as it is |
| Catalogue Clerk | **Tally-Knife**: 2–7 at 0.4 (11.3 a second), reach 1.2, noise 0.5. Five and a bar: the knife that cut the notches. It notches a foe: the third blow on one foe does double. `js/whitemile97.js:141` | **Counter's Coat**: body 4, noise -0.2. He counts the ones still standing. Wearing it, you know how many foes are near, and where. `js/whitemile97.js:25` |
| Flambeau Penitent | **Black-Cloth Pole**: 7–13 at 0.65 (15.4 a second), reach 2, noise 0.9, two hands. A scavenger's ash pole with a black cloth on a crossbar at its head, for finding where the Bleach is too strong. While you hold it, leaving shade, the Bleach waits a few breaths before it begins on you. `js/whitemile97.js:19` | **Line-Walker's Blacks**: body 6, noise -0.3. All black, for under the line. The Unison must be a third nearer to hear you. `js/whitemile97.js:20` |
| Quarry-Hand | **Glassmarket Sledge**: 9–18 at 0.85 (15.9 a second), reach 1.45, noise 2.2, two hands. A sledge gone white, for breaking what the market left standing. Twice the damage against the armoured. `js/whitemile97.js:25` | **Felt-Wrapped Boots**: feet 2, noise -0.4. Black felt over the boots, for the ninth tier's stone. On the White Mile your footsteps make no sound. `js/whitemile97.js:20` |

### The Stray (Magazine Four)

Set in the inventory: "What the Stray Stood Down From". Given when flag `p100_kdrop` is set and you stand in `p100_halls`; flag `p201_stray`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Bell-Bronze Shard Blade**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 1.2. A shard of a Legionnaire's bell-cast plate, ground to an edge. It rings against the Cacophony as a bell does. `js/rift100.js:52` | **Magazine Felts, Hands**: hands 1, noise -0.3. Cut for the hands from the magazines' felt overshoes, grey with powder. Your blows strike no spark, and make half the noise. `js/rift100.js:193` |
| Cantor | **The Cradle-Bell** (sung, 1 Voice): 3–8 at 0.5 (11.0 a second), reach 1.6, noise 0.8. A small bell of the Legion's bronze. The Stray stood down to the fourth line of its cradle-song. While she holds it, a Legion core that hears her sing stands down for a breath. `js/rift100.js:52` | **Powder-Grey Hood**: head 1. Grey wool, grey with powder. The Stray's song is in it: in the Rift your Songs cost a third less Voice. `js/rift100.js:52` |
| Corsair | **Copper Magazine Pistol**: 9–17 at 1 (13.0 a second), reach 9, noise 4.5. Magazine Four's copper, no iron anywhere. Copper strikes no spark: it can be fired in a magazine. Takes glass shot. `js/rift100.js:190` | **Powder-Monkey's Coat**: body 5. A magazine-man's thick grey coat. Blasts do half harm. `js/rift100.js:52` |
| Catalogue Clerk | *Magazine Mallet* (`p100_mallet`): already left by the keeper, as it is | **Magazine-Book Coat**: body 4. The magazine's book is in its pocket. A Legion core says its name to you when you come near. `js/rift100.js:52` |
| Flambeau Penitent | **Bell-Clapper Maul**: 8–16 at 0.8 (15.0 a second), reach 1.45, noise 2.2, two hands. The clapper out of a Legion bell, on a haft. It rings: the Cacophony it strikes stops for a breath. `js/rift100.js:52` | **Stray's Bell-Plate**: body 7, noise 1.4. The Legionnaire's cuirass, bell-cast, and as loud as the Legion's. A blow that lands on it rings, and the Cacophony near you loses a breath. `js/rift100.js:52` |
| Quarry-Hand | **Keg-Ram**: 9–19 at 0.9 (15.6 a second), reach 1.45, noise 2.2, two hands. A copper-shod ram for driving keg-hoops. It staggers even the armoured, and strikes no spark. `js/rift100.js:190` | **Magazine Overshoes, Heavy**: feet 2, noise -0.4. The heavy pair from the rack of felt overshoes for the magazines. On the Rift's stone your footsteps make no sound. `js/rift100.js:193` |

### The Hiss (the Long Common) [PROPOSED]

Set in the inventory: "What the Hiss Lay On". Given when flag `p86k_hiss` is set and you stand in `p79_road_w`; flag `p201_hiss`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Turf-Iron**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 1.2. A turf-cutter's paring iron, long and ground down one edge, green from the Common. Static does not turn it: it cuts the Cacophony as well as it cuts anything. `js/roads86.js:65` | **Collar-Leather Cuff**: hands 2. A dog's collar-leather, buckled over the wrist, from a dog the pack had. The Cacophony's bites do a third less through it. `js/roads86.js:42` |
| Cantor | **The Common Whistle** (sung, 2 Voice): 0–0 at 1 (0.0 a second), reach 7, noise 3. A bone whistle of the kind the turf-cutters call their dogs with. Sing through it, for two Voice: every hound in front of you stops for three seconds. `js/roads86.js:65` | **Rain-Hood of Oiled Wool**: head 1, noise -0.1. An oiled wool hood for the Common in the wet. Your Songs make a third less noise. `js/roads86.js:36` |
| Corsair | **Common-Keeper's Pistol**: 9–17 at 1 (13.0 a second), reach 9, noise 4.5. A long-barrelled pistol kept dry in a turf stack. You hear her before you see her, and this is for the hearing: it hits more often. Takes glass shot. `js/roads86.js:36` | **Hound-Hide Boots**: feet 2, noise -0.3. Boots soled with the hide of something that ran on the Common. Running in them makes no more noise than walking. `js/roads86.js:36` |
| Catalogue Clerk | **Peat-Knife**: 2–7 at 0.4 (11.3 a second), reach 1.2, noise 0.5. A short knife for squaring turves, its handle a knuckle of bog-oak. The third blow on one foe does double. `js/roads86.js:65` | **Turf-Cutter's Sacking Coat**: body 4. A coat of sacking, the colour of the stacks. Wearing it, you know how many foes are near, and where. `js/roads86.js:65` |
| Flambeau Penitent | **Turf-Beetle**: 8–15 at 0.8 (14.4 a second), reach 1.45, noise 2.2, two hands. The great wooden beetle that beats cut turf flat. It knocks down what it hits. `js/roads86.js:65` | **Wet-Wool Habit**: body 6. A habit of undyed wool that has never once been dry. Fire does half harm. `js/roads86.js:36` |
| Quarry-Hand | **Breast-Plough**: 9–17 at 0.85 (15.3 a second), reach 1.45, noise 2.2, two hands. The turf-cutter's breast-plough: a broad iron share on a beam, pushed with the chest. Twice the damage against the armoured. `js/roads86.js:65` | **Bitten Leggings**: feet 2. Leather leggings to the knee, tooth-marked from heel to top and not once through. The Cacophony's bites do a third less. `js/roads86.js:42` |

### The Briar Queen (the Stride) [PROPOSED]

Set in the inventory: "What the Briar Queen Stripped". Given when flag `p86k_queen` is set and you stand in `p83_stride`; flag `p201_queen`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Lengthsman's Bill**: 5–10 at 0.5 (15.0 a second), reach 1.45, noise 1.2. The lengthsman's slashing-hook for the Stride's verges. What it cuts bleeds for a moment. `js/roads86.js:68` | **Lamp-Thorn Cuff**: hands 1. A cuff of briar-leather with three of her pale lamps still lit on it. They show the glass hand its mark: the glass arm hits more often. `js/roads86.js:37` |
| Cantor | **The Lamp-Stem** (sung, 1 Voice): 2–6 at 0.5 (8.0 a second), reach 1.6, noise 0.8. A stem of the Queen's briar with a cluster of her little lamps at its head. Hum to it and they brighten: while you hold it your lantern is lit, and throws its light half as far again. `js/roads86.js:37` | **Bootlace Coif**: head 1, noise -0.1. A close cap knotted from bootlaces, every one of them off a raft-hand's boot and found in her bed. Your Songs make a third less noise. `js/roads86.js:68` |
| Corsair | **Raft-Pike**: 6–12 at 0.6 (15.0 a second), reach 2, noise 0.9, two hands. The pike a raft-hand fends the bank off with, six days at a time: a spike and a blunt spur on a tarred pole. What it hits staggers. `js/roads86.js:57` | **Raft-Hand's Tarred Jacket**: body 4. A raft-hand's short jacket, tarred, six days on the water in it. The Dry Flume's surge does not sweep you off your feet. `js/roads86.js:57` |
| Catalogue Clerk | **Lengthsman's Rule**: 3–8 at 0.45 (12.2 a second), reach 1.25, noise 0.9. A brass-shod measuring rod, marked in Compact lengths. What it hits staggers. `js/roads86.js:68` | **Lengthsman's Waistcoat**: body 3. A waistcoat with the Stride's lengths pencilled inside it. When your blow lands, you see how hurt the foe is. `js/roads86.js:68` |
| Flambeau Penitent | **Verge-Scythe**: 6–12 at 0.6 (15.0 a second), reach 2, noise 0.9, two hands. The long scythe that keeps the towpath clear. It hooks a foe back toward you. `js/roads86.js:68` | **Thorn-Proof Leathers**: body 6. A raft-hand's leathers sewn over with flattened tin, because briar-sprites strip plain leather in under a minute. Standing still, a third less harm. `story/World Bibles/Vol II - Gazetteer and Bestiary.md:55` |
| Quarry-Hand | **Lock-Gate Beetle**: 9–18 at 0.85 (15.9 a second), reach 1.45, noise 2.2, two hands. The beetle that drives the wedges of a lock-gate, green to the haft. It staggers even the armoured. `js/roads86.js:68` | **Lock-Ladder Boots**: feet 2, noise 0.1. A lock-hand's boots, laced with wire since the briar had the laces, cleated for the wet rungs of the lock-ladders. Falls do half harm. `js/roads86.js:78` |

### The Hollow Dog (the Hundred Hollows) [PROPOSED]

Set in the inventory: "What the Hollow Dog Denned On". Given when flag `p86k_dog` is set and you stand in `p83_hollows`; flag `p201_dog`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Drover's Hanger**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 0.5. A drover's short sword, its blade greased grey against the mist. Quiet: it makes less than half a sword's noise. `js/roads86.js:38` | **Den-Bitten Bracer**: hands 2. A bracer gnawed white along one edge. The Cacophony's bites do a third less through it. `js/roads86.js:44` |
| Cantor | **The Mist-Horn** (sung, 2 Voice): 0–0 at 1 (0.0 a second), reach 7, noise 3. A drover's ram's-horn for calling across a hollow in mist. Sing through it, for two Voice: every hound in front of you stops for three seconds. `js/roads86.js:38` | *a_p87_dro_hat* (`a_p87_dro_hat`): the place's own set piece, as it is; given with the pair if you have none |
| Corsair | *p87_sling* (`p87_sling`): the place's own set piece, as it is; given with the pair if you have none | **Hollow-Walker's Gaiters**: feet 2, noise -0.25. Grey gaiters over the boots, for wet grass. Running in them makes no more noise than walking. `js/roads86.js:38` |
| Catalogue Clerk | **Handcart Linchpin**: 3–8 at 0.45 (12.2 a second), reach 1.25, noise 0.9. The iron linchpin of a handcart that did not get home, on its lanyard. What it hits staggers. `js/roads86.js:71` | **Cart-Cover Coat**: body 4. A coat cut from a handcart's canvas cover, the grey of the mist. Under a roof or by night, a foe at rest must be a yard nearer to see you. `js/roads86.js:71` |
| Flambeau Penitent | **Drove-Gate Bar**: 8–15 at 0.8 (14.4 a second), reach 1.45, noise 2.2, two hands. The ash bar off a drove-gate, iron-shod at one end. It knocks down what it hits. `js/roads86.js:38` | **Fleece-Lined Habit**: body 6, noise -0.2. A habit lined with fleece, for standing a long time in a cold hollow. Standing still, the Hush leans in half as fast. `js/roads86.js:38` |
| Quarry-Hand | **Den-Digger's Mattock**: 9–17 at 0.85 (15.3 a second), reach 1.45, noise 2.2, two hands. A mattock for digging out a den. Twice the damage against the armoured. `js/roads86.js:44` | *a_p22_droverboots* (`a_p22_droverboots`): the place's own set piece, as it is; given with the pair if you have none |

### The Sunk Bell (the Sunk Lanes) [PROPOSED]

Set in the inventory: "What the Sunk Bell Lay Under". Given when flag `p86k_bell` is set and you stand in `p85_sunklanes`; flag `p201_bell`.

| Calling | Weapon | Armour |
| --- | --- | --- |
| Glass-Hand | **Roof-Lead Cutter**: 5–11 at 0.5 (16.0 a second), reach 1.45, noise 1.2. A salvager's long knife for cutting lead off the garret roofs. Armour does not blunt it. `js/roads86.js:74` | **Lead-Flashing Cuff**: hands 2. A cuff beaten out of roof-lead, soft and heavy. Over the glass hand: the glass arm's blows make half the noise. `js/roads86.js:74` |
| Cantor | **The Drowned Handbell** (sung, 1 Voice): 3–7 at 0.5 (10.0 a second), reach 1.6, noise 0.8. A hand-bell out of the fallen tower, green with the pool. Hum against it and it answers in the bell's note: what the hum hits staggers. `js/roads86.js:39` | **Bell-Rope Coif**: head 1, noise -0.1. A close cap plaited from the sally of a bell-rope. Your Songs make a third less noise. `js/roads86.js:39` |
| Corsair | *p85_pole* (`p85_pole`): the place's own set piece, as it is; given with the pair if you have none | **Salvager's Cork Jacket**: body 4. A jacket quilted with cork, for working roof to roof over knee-deep green water. The Dry Flume's surge does not sweep you off your feet. `story/World Bibles/Vol VIII - The Game Layer.md:251` |
| Catalogue Clerk | **Sounding-Lead**: 3–8 at 0.45 (12.2 a second), reach 1.5, noise 1.2. A lead weight on a marked line, for finding where the street still has a bottom. What it hits staggers. `story/World Bibles/Vol VIII - The Game Layer.md:251` | **Salvager's Tally-Apron**: body 3. A tarred apron with a slate in its pocket. Salvagers open what the water shut: Lockpicking +15 while you wear it. `js/roads86.js:74` |
| Flambeau Penitent | **Belfry Stay**: 7–14 at 0.7 (15.0 a second), reach 2, noise 0.9, two hands. The ash stay that held a bell at rest, mouth up, until the tower went down. It knocks down what it hits. `js/roads86.js:39` | **Bell-Ringer's Smock**: body 6. A ringer's smock, the cuffs green. Standing still, as a ringer stands, a third less harm. `js/roads86.js:39` |
| Quarry-Hand | **Lead-Dresser**: 9–17 at 0.85 (15.3 a second), reach 1.45, noise 2.2, two hands. A plumber's great dresser for beating sheet lead flat, its head lead-filled. It staggers even the armoured. `js/roads86.js:74` | *a_p85_buckler* (`a_p85_buckler`): the place's own set piece, as it is; given with the pair if you have none |

## The lore each piece is made from

Each line is quoted from the file and line the tables name.

- `js/anchorage94.js:15`: 2 the winch-room (a lamp) the Sky-Dock winch; Winchmaster Bardo (Vol II: "Runs the tether-chains. Swears beautifully.
- `js/anchorage94.js:26`: 8 the Winch-Deep (the keeper) where the nine are made fast, in the keel; the old capstan turns
- `js/anchorage94.js:33`: THE KEEPER: the Nineteen (Phase 89's "Bardo's Nineteen" [PROPOSED]): Vol II's Static Remnant, "human-shaped voltage",
- `js/anchorage94.js:35`: cannot leave its reach; on a beat they haul, and Vol II's tether jerk follows: "Everything on the walkway weighs four
- `js/antler85.js:12`: way through: your lamp burns down, and every niche has a tallow-cup to fill it from and light.
- `js/antler85.js:13`: Hush-moths come for the light; swarms in numbers in the dead ends.
- `js/antler85.js:14`: the deep down a second shaft by a ladder: the white forest, floor to roof, the floorstone (the seam of
- `js/antler85.js:5`: put them down. The wonder [PROPOSED, approved]: in the Reach the picks that were left grew. They took root in the
- `js/dryflume85.js:15`: the pump-hall iron galleries on iron columns round the engine's beam, the root's great fall lighting it, and
- `js/heights92.js:110`: keeperDesc: S('A Flambeau who stayed below the line when his chapter went up, and has been correcting the Tiers for seven years. He carries glass-fire into the dark, and burns what the dark has kept.'),
- `js/heights92.js:22`: mirror and lens into a black velvet bag, "returned when you leave the chains" (canon)
- `js/heights92.js:26`: 7 the hanging square (the keeper, the Lamplighter of the Seventh Chain; slung on four chains, its edges open)
- `js/heights92.js:28`: 10 the seventh chain's goods-cage (the shortcut: knock its pin out at the top and it drops to the docks; then it rides)
- `js/heights92.js:34`: with a felt clapper; named Mother Ysolde Carrow here [PROPOSED, approved 15 Nov]); Brenna Corliss (canon: the Free
- `js/heights92.js:36`: white since the morning of the Fracture; she sells black cloth by the bolt); Anselm Dray, the cobbler of the fourth
- `js/heights92.js:40`: THE GEAR (realm look, Phase 90 rule 5): the Lamplighter drops his soot-black hood (head) and a lump of amber glass (a
- `js/keepers98.js:26`: ridge: S('Ridge-Flint'), ridgeDesc: S('A ridge of black flint off the Flint-Back\'s shell, still set in a fist of white shell for a grip. Nobody knapped it. It grew its edge.'),
- `js/keepers98.js:27`: reed: S('The Standing Note\'s Reed'), reedDesc: S('The reed out of the Standing Note\'s throat, as long as a forearm and the colour of old horn. Held near iron, it hums the one note it ever made.'),
- `js/keepers98.js:28`: key: S('Beam-Key'), keyDesc: S('An engine-man\'s key for the great nuts of the beam: iron, as long as a forearm, its jaw worn bright. The Standing Note lay on it for two hundred years. When it strikes, it rings.'),
- `js/pilgrim95.js:142`: keeperDown: S('The fire in his stave sinks, climbs once with an effort you can almost see, and goes out. Brother-Captain Aurel Sant lays the dark stave down on the stone, and a folded paper beside it. Then he kneels, and does not look up.'),
- `js/pilgrim95.js:15`: * Glass-fire burns on its bearer's faith (Crane's censer gutters as his goes; two dead men's censers burn on "because
- `js/pilgrim95.js:166`: stave: S('The Dark Stave'), staveDesc: S('A Flambeau\'s fire-stave: black iron as tall as a man, an iron cage at its head, and in the cage a fist of amber glass, cold. They say glass-fire burns on its bearer\'s faith. This one is waiting for somebody\'s.'),
- `js/pilgrim95.js:26`: office (Book Three: the Pure Note is "sounded at the Altar every dawn by the Church's choirs"), under one ring of canopies
- `js/pilgrim95.js:30`: 1 the chain's foot the robing-room: white robes in rows, black canopies stacked; Perpetua Lisle [PROPOSED]
- `js/pilgrim95.js:35`: 5 the second span (hazard) no canopies: the Flambeaux of the Chain walk it, each in the shade of his own fire
- `js/rift100.js:190`: mallet: S('Magazine Mallet'), malletDesc: S('A mallet for starting the bungs of powder kegs: a head of green copper on an ash handle, because copper strikes no spark. The squad of Magazine Four gave it to you. It has 4 cut into the handle.'),
- `js/rift100.js:193`: felts: S('Powder-Felts'), feltsDesc: S('Felt overshoes from the magazines, grey with powder. No nails, no iron. You make no sound in them and strike no spark.'),
- `js/rift100.js:52`: lullaby, three lines of four, over and over. It cannot be put down by blows. Say the fourth line and it stands down.
- `js/roads86.js:36`: hiss: S('The Hiss'), hissSeen: S('Out on the Common, in the rain, a hiss like a kettle left on: the pack\'s mother, the size of a pony. You heard her before you saw her.'),
- `js/roads86.js:37`: queen: S('The Briar Queen'), queenSeen: S('In the verge something the size of a cart lifts itself on a thousand thorns, every one with its little lamp lit.'),
- `js/roads86.js:38`: dog: S('The Hollow Dog'), dogSeen: S('Out of the mist in the hollow, the dog that dens deepest. It does not bark. It has never needed to.'),
- `js/roads86.js:39`: bell: S('The Sunk Bell'), bellSeen: S('The pool rings, once, from underneath. A drone grown under a fallen bell-tower comes up, and its note is the bell\'s.'),
- `js/roads86.js:42`: collar: S('The Hiss\'s collar'), collarDesc: S('A collar of static, still crackling. It belonged to a dog once. The turf-cutter will know it.'),
- `js/roads86.js:44`: denbone: S('The Hollow Dog\'s den-bone'), denboneDesc: S('A bone from the deepest den, gnawed white. Nobody has asked whose.'),
- `js/roads86.js:57`: rafthands: S('The raft-hands\' fire. Men walking home from the rafts stop here for the night.'), raftA: S('A raft-hand, walking home: "Sit, if you like. Nobody\'s coming down this road in the dark that we can\'t see coming."'), raftB: S('A raft-hand, his boots off by the fire: "Six days on the water. Two more on my feet."'),
- `js/roads86.js:65`: cutterOffer: S('"There\'s an old dog runs the pack on the Common. Nights, in the wet: you hear her before you see her. She had my own dog, last winter. Bring me the collar and I\'ll pay what I\'ve got."'),
- `js/roads86.js:68`: lengthOffer: S('"There\'s a queen in the briar on the Stride. Comes up the day after rain. She\'s had the bootlaces off every raft-hand on the Flume. Bring me her lamps."'),
- `js/roads86.js:71`: retOffer: S('"There\'s a dog in the hollows, in the mist. It sits on the way to our farm. We\'ve the little one. Can you?"'),
- `js/roads86.js:74`: salvOffer: S('"There\'s a drone sits under the old bell-tower in the deep pool. In a storm it comes up. It\'s on our best roof. Fetch us the clapper and you\'re paid."'),
- `js/roads86.js:78`: lengthWeek: S('"The briar\'s back on the lock-ladders. Eight of the little ones, this week."'),
- `js/whitemile97.js:141`: hook: S('The Tallyman\'s Hook'), hookDesc: S('A scavenger\'s hook on a black ash pole, a rag of black cloth knotted under the iron. The pole is notched from end to end, five and a bar, five and a bar.'),
- `js/whitemile97.js:19`: thing's shadow, lying north of it. The book's kit slows it: black cloth round the face, black gloves.
- `js/whitemile97.js:20`: THE UNISON ("forty bodies, one mind", Vol III; "hunts by sound", the Series Bible). Forty in four ranks of ten walk
- `js/whitemile97.js:25`: THE TALLYMAN [PROPOSED]. A half-white scavenger who comes up every night to count the Glassmarket's people. He is
- `story/World Bibles/Vol II - Gazetteer and Bestiary.md:55`: / 2 / **Briar-sprites.** Mutated spore-fauna. Strip leather and boots in under a minute. /
- `story/World Bibles/Vol VIII - The Game Layer.md:251`: - **The Low Rings** — "Oakhaven's lower town, flooded when the Flume began to over-pump, and left." Roofs and upper floors stand out of knee-deep green water, with boards laid roof to roof and Mire-drones in the lanes. Its rooms:

## Invented here [PROPOSED]

The four road keepers had no drawings. Every piece of theirs is invented from the lines above: its form, its name, its numbers and its gift.

- **The Hiss (the Long Common):** Turf-Iron, Collar-Leather Cuff, The Common Whistle, Rain-Hood of Oiled Wool, Common-Keeper's Pistol, Hound-Hide Boots, Peat-Knife, Turf-Cutter's Sacking Coat, Turf-Beetle, Wet-Wool Habit, Breast-Plough, Bitten Leggings.
- **The Briar Queen (the Stride):** Lengthsman's Bill, Lamp-Thorn Cuff, The Lamp-Stem, Bootlace Coif, Raft-Pike, Raft-Hand's Tarred Jacket, Lengthsman's Rule, Lengthsman's Waistcoat, Verge-Scythe, Thorn-Proof Leathers, Lock-Gate Beetle, Lock-Ladder Boots.
- **The Hollow Dog (the Hundred Hollows):** Drover's Hanger, Den-Bitten Bracer, The Mist-Horn, Hollow-Walker's Gaiters, Handcart Linchpin, Cart-Cover Coat, Drove-Gate Bar, Fleece-Lined Habit, Den-Digger's Mattock.
- **The Sunk Bell (the Sunk Lanes):** Roof-Lead Cutter, Lead-Flashing Cuff, The Drowned Handbell, Bell-Rope Coif, Salvager's Cork Jacket, Sounding-Lead, Salvager's Tally-Apron, Belfry Stay, Bell-Ringer's Smock, Lead-Dresser.

## Pictures

Cinematic, in the 3D view; the tool prints the live preset and `R3D.active()` before every shot (`tools/dev/gear201/shots.js`; every shot `cinematic` and `true`). Each was looked at.

- Every new piece's icon, by keeper and calling: `screenshots/p201-icons-1-reach.jpg`, `p201-icons-2-heights.jpg`, `p201-icons-3-rift.jpg`, `p201-icons-4-roads.jpg`. Green names are pieces the game already had.
- Every new weapon held in first person: `p201-fp-sheet.jpg` (forty: the horns, the heads that have their own painting, the pistols, swords and knives) and `p201-fp-sheet-2.jpg` (the other eighteen).
- One for each calling, full size: `p201-fp-blade-floorstone-blade.jpg`, `p201-fp-cantor-felt-clapper-bell.jpg`, `p201-fp-cantor-pure-note-bowl.jpg`, `p201-fp-corsair-censer-lock-pistol.jpg`, `p201-fp-clerk-notched-link.jpg`, `p201-fp-penitent-bell-clapper-maul.jpg`, `p201-fp-quarry-breast-plough.jpg`.
- The paper doll: `p201-doll-bellplate-mothhood.jpg` (the Stray's Bell-Plate and the Moth-Wing Hood), `p201-doll-penance-pavise.jpg`, `p201-doll-chalkhabit-rainhood.jpg`.

**Each weapon's own shape.** Nineteen weapons have a first-person painting of their own in `js/fp87.js`: the four horns (the Hailer's flared trumpet, the Counting-Pipe, the Common Whistle, the Mist-Horn's ram's horn), the Breast-Plough's share, the Belfry Stay, the Capstan Bar, the Censer on its chain, the Pole-Man's Gaff, the Sluice-Wheel Spanner's ring, the Den-Digger's Mattock, the Turf-Beetle, the Lock-Gate Beetle, the Lead-Dresser, the Keg-Ram, the Drove-Gate Bar, the Chain-Link Flail, the Sounding-Lead and the Pure-Note Bowl. Each of the six pistols has one built feature of its own (a knapped flint and shell frizzen; the engine's gauge and a flange; a bell mouth and lanyard; a pierced ember-cup; copper hoops gone green; a ramrod and cord-bound grip). Each sword and knife has its own blade, guard and pommel.

What the pictures show that is not as good as it should be:

- **Still one shape in different colours:** the three plain sledges (the Engine Sledge, the Chain-Hammer, the Glassmarket Sledge); the four bells (the Felt-Clapper Bell, the Cradle-Bell, the Drowned Handbell, and the Bell-Clapper Maul's head); the two tines; the Notched Link and the Handcart Linchpin (a flanged head).
- The Sounding-Lead's line is thin and its lead reads small.
- Black pieces (the Umbral Black Coat, the Counter's Coat, the Plank-Walker's Boots) are hard to read as icons on the pack's dark ground. They are the sheets' own colours.

## Tests

All through `tools/dev/one-browser.sh`, against this branch (with Phase 200 merged in) served on port 3902. Passed and failed checks, the last run, after the review's faults were fixed:

| Suite | Passed | Failed |
| --- | --- | --- |
| `gear201` (written first; 73 checks) | 73 | 0 |
| `strike200` | 20 | 0 |
| `gear114d` | 31 | 0 |
| `creatures` | 8 | 0 |
| `folk20` | 16 | 0 |
| `body21` | 11 | 0 |
| `card21` | 11 | 0 |
| `gear87` | 22 | 0 |
| `owed98` (the Ridge-Flint and the Beam-Key) | 23 | 0 |
| `order158` | 12 | 0 |
| `story-i18n` | 17 | 0 |
| `pwa18` | 89 | 0 |
| `redoubt114` | 32 | 0 |
| `heights92` | 23 | 0 |
| `pilgrim95` | 24 | 0 |
| `whitemile97` | 30 | 0 |
| `partner19` (the seeded fight) | 19 | 0 |
| `desktop` | 73 | 0 |

- **What the review found, and the checks that now hold it.** Each goes through the game's own function, not the module's answer to itself:
  - twice against the armoured, in all: the same seeded blow on an armoured and an unarmoured foe;
  - nothing rides on the blow from behind: a maul and the Notched Link's nineteenth blow, from behind;
  - the Powder-Monkey's Coat: the Amalgam's real burst at Redoubt Zero, with and without it;
  - the Copper Magazine Pistol: fired in the real Magazine Four, where a pistol is refused;
  - the Iron-Toed Boots: a real fall; the Ledger Coat: the game's own lock;
  - the Moth-Wing Hood and the black coats: a foe at rest does not see you, and its step is still taken (its stun runs down);
  - a pair is given at the keeper's spot and not elsewhere on its map: the Hiss on the real Long Common, the Flint-Back in the real galleries, the Briar Queen on the real Stride;
  - one burn on a foe at a time; the limit with the gift counted in;
  - the Powder-Grey Hood, the Magazine Felts, the Knapper's Leathers, the Lamp-Thorn Cuff, the Black-Wrapped Blade, the Censer's smoke, the Turf-Iron: one check each;
  - Combat: New: a sung weapon spends its Voice at the strike, and a maul's gift is counted once.
- **Red on the way in the first build, and why.** `body21`, `gear87` and `card21` each went red once, rightly: several coats had no sleeve of their own, the Pure-Note Bowl was painted as the Listening-Jar, and three pieces were twins of others on the doll. All were given their own. `gear87`'s count of sets is 32 (eleven new).
- **Not run.** `tools/dev/suites-for.sh` lists about 190 suites for this change, because `js/game.js` changed by one line. The full run was not done. In the first build these also passed and were not run again after the fixes: `souls91` 29, `anchorage94` 17, `rift100` 35, `rules88` 12, `edge114` 32, `deepsky113` 19, `roads128` 9, `flume83` 27, `traversal` 2, `fp-hands` 12, `security` 26.
- Port 3900 no longer serves `main`, so nothing here was compared against `main`. Nothing was red at the end.

## How it is made

- Every gift is worked by wrapping the game's own functions (`attack`, `castSong`, `addNoise`, `updateNarrow`, `damagePlayer`, `enemyUpdate`, `beginLockpick`, `GEAR87.special`, `GEAR114D.poleLit`). Five places ask the module one question each: `fireMul` (`js/heights92.js`, `js/pilgrim95.js`), `deaf` (`js/whitemile97.js`), `fallMul` (`js/game.js`), `blastMul` (`js/redoubt114.js`).
- With Combat: New (Phase 200) a swing is decided at the strike. The gifts are worked inside the same call, so they land at the strike too; a sung weapon spends its Voice then, not at the click. `js/strike200.js` is loaded after this module on purpose.
- No `Math.random` anywhere in the module. "Hits more often" raises the game's own roll for that one blow; no draw is added or moved. Nothing is timed by the wall clock. No entity is added to any map. `update()` is not wrapped.
- With none of the pieces held or worn, each wrapper passes straight through.

## For the owner

1. **Who gets a keeper's old leaving.** The brief for this phase said each keeper's existing leaving "goes to the calling marked 'already left'". I built it so that calling's pair holds the old leaving, and the old leaving still lies by the keeper for every calling, as it has since it was built. I did not take it away from the other five callings, for three reasons: the keepers' own lines name it ("On the nearest bar hang a pair of gloves and a notched link"; "Blacks, and my second hook"; Sant "lays the dark stave down"); old saves of every calling already hold it; and the sheets say "Unchanged". If you want it kept from the other callings, it is one small change.
2. **The road keepers' forty-three pieces were built without prototypes.** `Rulings of 5 Dec 2026.md`, 5.3: "The Reach's four road keepers (the Hiss, the Briar Queen, the Hollow Dog, the Sunk Bell) will leave pairs too. Their prototypes come first." No prototypes were shown to you first: the brief for this phase asked for them to be designed and built, each marked [PROPOSED]. Every one is [PROPOSED]: name, form, numbers, gift. They are yours to change or strike.
3. **Two weapons players already own are slower.** The Ridge-Flint (0.48 to 0.54 a swing) and the Beam-Key (0.56 to 0.57) were over the limit of 16 a second. Their damage is unchanged, but a player who already carries one will find it a little slower after this phase.
4. **The Stray's Bell-Plate's ring** is [PROPOSED] (above).
5. **The gifts changed from the sheets** (above) are yours to overrule.
6. **The sets give no bonus** for wearing a keeper's pair together. The Rift's two give a small one.

## Skills used

- `octave-phase-cycle` (the loop, the lore rule, the suites an item phase must run, the Vol VIII rule).
- `tdd` (the test was written first and run red; the seams are what a player gets, holds, wears and is told).
