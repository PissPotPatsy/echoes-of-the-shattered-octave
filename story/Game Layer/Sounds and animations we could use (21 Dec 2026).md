# Sounds and animations we could use (21 Dec 2026)

The owner asked (21 Dec): "come up with a comprehensive list of all of the sounds effects that we could use. Download the ones that you are able to get a hold of and make a list of the ones that you cannot and make note of it. I'll get to it at a later date". He also said: "If we can update walking as well I think we should."

This is that list. Nothing in the game has changed yet. It is a shopping list and a plan.

## How the game sounds now

- **Synthesized, with no sound files.** Every sound effect is made live in WebAudio:
  - `js/audio.js` has 28 sound keys: step, enemy, bird, rat, rain, thunder, swing, hit, glasshit, bow, shot, hound, bell, bellDie, golem, hurt, door, creak, shatter, pickup, ui, song, fifth, murmur, press, quiet, crack, voice.
  - About 34 other modules make their own sounds: weather and positional sound (`js/spatial-audio.js`), the score (`js/score.js`), grunts (`js/voices.js`), harbour and gulls (`js/cantabile17.js`), diving and gasps (`js/deep16.js`), tavern dice and hiss (`js/tavern11.js`), bells (`js/blacksquare96.js`, `js/drove83.js`), rigging creaks and crashes (`js/rigging12.js`), sheep (`js/sheepwalk22.js`), crows (`js/hunters13.js`), the Organum (`js/organum179.js`) and others.
  - CREDITS.md says so: "no sample files ship".
- **Recorded voices.** The only recorded sound is the 9,125 spoken lines in `js/voice-acting.js`.
- **Phase 138's audit (5 Dec) set the rule we keep:** lore sounds stay designed and synthesized. That covers the Songs, the bells and their death, the Cacophony, the Quiets, the Murmur, the Tending Note and the drone on each realm's note. Recorded sounds are for physical things: steel, wood, cloth, feet, water, fire, animals and doors.

So everything below is a candidate to **replace or layer under** a physical sound. A lore sound never changes.

## How recorded sounds would come in

This is the plan, as the owner ruled it on 21 Dec: no switch, everything saved on the device.

- Each recorded sound goes behind the same key the synth uses, so `sfx('hit')` keeps working. There is no switch: the recordings replace the synthesized physical sounds in every preset.
- Several takes of each sound, picked with the presentation generator, never the game's stream, so the fight stays deterministic.
- A shipped sound is cut to its useful part, mono, 32 kHz, Opus or MP3, about 5 to 15 KB. It is listed in ASSETS.md with its source and licence, and CREDITS.md changes.
- Phone first: measure what it adds to the offline cache. Every sound is cached at install (the owner's ruling), so each file is kept small.
- Combat by material (roadmap C11) is what we gain most from: what struck what decides the sound (blade, haft, fist or shield on flesh, mail, plate, bell-bronze, wood or stone).

## Where the downloaded files are

- **CC0 packs from OpenGameArt:** 158 packs (308 files), sorted into eight areas. They were sent to the owner in the chat of 21 Dec as one zip per area: `sfx-combat.zip`, `sfx-steps.zip`, `sfx-foley.zip`, `sfx-world.zip`, `sfx-creatures.zip`, `sfx-people.zip`, `sfx-ui.zip` and `sfx-magic.zip`.
  - `manifest.json`, sent with them, lists every pack with its page, author, licence and files.
  - `sfx-earlier.zip` holds the first combat packs: StarNinjas sword and clash, 150 game effect sounds, Kenney's RPG sounds and the medieval weapon-on-weapon set.
  - The files are not in this repo: about 900 MB of WAVs would weigh down every clone. A pre-release on this repo, which a clone doesn't fetch, was tried, and auto mode refused it as a change to the repo. It awaits the owner's word.
- **The listening page:** "Fight sounds to choose from", https://claude.ai/artifact/GhjNB9aaqazoY8YUrosdSW. It holds 57 clips cut from the fetched combat packs, in four groups, with Keep and Copy my picks.
- **Animation:**
  - Quaternius Universal Animation Library (CC0) and the MoCap Online sword pack are the owner's own downloads.
  - The CMU motion-capture takes for sword play, punching, grabbing, lunges and a wounded walk were sent as `anim-cmu-mocap.zip`. They are free to use, but the raw data may not be resold. Credit "mocap.cs.cmu.edu, created with funding from NSF EIA-0196217".

Every pack was found with OpenGameArt's search, filtered to sound effects under CC0. Each pack's page was read again at download time to record its licence. A pack that also lists another licence is CC0 by its author's choice, and we use it under CC0.

## The list

**Now** names what makes the sound today. **Found** names the downloaded packs that cover it (folder `area/pack`). **To get** marks what we could not fetch, with where to find it (the next section has the details).

### 1. Combat (C11: the sound of a blow by material)

| Sound | Where in the game | Now | Found | To get |
|---|---|---|---|---|
| Light swing (sword, knife, short sword) | every melee swing | `swing` | combat/swishes-sound-pack (4 light), combat/swish-bamboo-stick-weapon-swhoshes, combat/20-sword-sound-effects, earlier StarNinjas sword set | |
| Heavy swing (halberd, maul, boarding axe, two hands) | Legionnaire sweep, chop, spin; Steam-Maul | `swing` (one sound for all) | combat/swishes-sound-pack (9 heavy), combat/medieval-sound-effects-weapon-textures | a deeper halberd "woomph" layer: Sonniss GDC |
| Spin (several turns of air) | Legionnaire spin | `swing` repeated | swish packs (chain 2 to 3) | |
| Blade on blade (parry, clash, bind, scrape) | parry, blocks, duels | `hit` + `glasshit` | combat/medieval-sound-effects-weapon-impacts, combat/20-sword-sound-effects, earlier StarNinjas sword_clash | |
| Blade on mail | Synod Chainmail, Mail Gauntlets | `hit` | combat/medieval-sound-effects-weapon-impacts, combat/metal-impact-sounds | |
| Blade on plate / helm | Iron Kettle Helm, Iron Greaves | `hit` | combat/medieval-sound-effects-weapon-impacts, combat/metal-interactions | |
| Blade on Carillon bell-bronze (Bell-Helm, Bell-Plate) | Carillon Legionnaire | `hit` | metal impacts as the thud only | **keep the bell partial synthesized** (Phase 138), layered over a recorded thud |
| Blade on flesh / cloth (cut, stab) | any unarmoured foe or person | `hit` | combat/ripping-into-meat, combat/8-wet-squish-slurp-impacts, combat/squish-sounds-effects | |
| Blunt on body (mace, haft, pommel, fist, kick) | Bell-Bronze Mace, halberd butt, unarmed | `hit` | combat/37-hitspunches, combat/punch, combat/battle-sound-effects, combat/12-wet-towel | |
| Weapon on wood (shield, door, table, haft) | kite shield, buckler, haft parry | `hit` / `crack` | combat/35-wooden-cracks, combat/10-impactshield-blocks | |
| Shield block, kite and buckler | the shield's guard | `hit` | combat/10-impactshield-blocks, medieval weapon impacts | |
| Shield bash | the shield's bash | `hit` | combat/37-hitspunches + wood | |
| Seize: grab, cloth tug, struggle, throw off | Legionnaire seize (Phase 205) | `hurt` / grunts | cloth in combat/rpg-sound-pack and the earlier Kenney RPG set (cloth1–4), people/male-grunt packs | |
| Draw and sheathe (sword, knife) | equip, the first blow | none | earlier Kenney RPG (drawKnife1–3), combat/fantasy-weapons-and-apparel-sfx-library | |
| Weapon drop, clatter on stone | death, disarm, loot | none | combat/75-cc0-breaking-falling-hit-sfx, foley/big-and-small-item-fall-sounds2 | |
| Body fall, armoured fall, kneel to death | Legionnaire death kneel, any death | none | combat/12-wet-towel (falls), combat/75-cc0-breaking-falling-hit-sfx | an armoured body fall (mail on stone): Sonniss GDC |
| Bow: draw, release, arrow flight, arrow in wood / flesh / stone | bows, Rust Coast Crossbow | `bow` | combat/swishes-sound-pack (arrow whoosh), combat/fantasy-sound-effects-tinysized-sfx | **a CC0 bow set: not found**; Sonniss GDC, or freesound (CC0 filter) |
| Crossbow: crank, load, release, bolt hit | Rust Coast Crossbow, Crossbow Bolts | `bow` | combat/medieval-sound-effects-weapon-textures (crossbow) | |
| Glass-Shot Pistol: lock click, pan flash, shot, glass shatter | "The pan flashed and the pistol kicked his wrist back" (Book Two l.1365) | `shot` + `shatter` | combat/gunshots, combat/gunshot-sounds (modern; use the body only), foley/small-metal-clasp (lock), glass in combat/75-cc0-breaking | **a real flintlock: not found**; Sonniss GDC, or freesound "flintlock" CC0 |
| Steam-Maul hiss and thud | Cinderhold Steam-Maul | `golem` steam | world/steam-release-sounds + medieval impacts | |
| Hurt and death cries, man and woman | player, people, Legionnaires | `hurt` + `voices.js` formant grunts | people/male-gruntyelling-sounds, people/grunts-male-death-and-pain, people/female-hurt-grunts-groans, people/15-vocal-male-strain | the recordings replace the synth grunts (no switch, 21 Dec) |
| Effort breath (heavy swing, struggle) | wind-ups, seize | none | people/breathing-tired, people/15-vocal-male-strain | |
| Dodge, roll, jump, land | movement in a fight | `step` | steps/jump-landing, steps/jump-landing-sound | |
| Hit stop, crit, back-strike sting | the 3x blow from behind | synth | none: **keep synthesized** (a game sound, not a world one) | |

### 2. Footsteps and moving

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Steps on stone (streets, keeps, chapels) | most towns | `step` (Phase 138 levels stone, grass and wood) | steps/fantozzis-footsteps-grasssand-stone, steps/different-steps-on-wood-stone-leaves-gravel-and-mud, earlier Kenney footstep00–09 | |
| Steps on wood floors and stairs | inns, houses, ships' decks | `step` | steps/different-steps-on-wood-stone-…, earlier Kenney | wooden stairs going up and down: freesound |
| Steps on grass, leaves, forest floor | the Reach, Whisper-Grove, Deep Woods | `step` | steps/fantozzis (grass), steps/different-steps-… (leaves) | |
| Steps on gravel, dirt and mud | roads, the Downs, the Combe | `step` | steps/42-snow-and-gravel-footsteps, steps/25-cc0-mud-sfx | |
| Steps in sand and shallow water | the Rust Coast, the harbour, fords | `step` | steps/water-splash-and-sand-footsteps | |
| Steps in snow (dry, wet) | the Heights in winter, high passes | `step` | steps/42-snow-and-gravel, steps/9-wet-snow-steps, steps/4-dry-snow-steps, steps/41-snow-shoe-steps | |
| Steps on metal grates and decking | Cinderhold, Null-Watch, Redoubt Zero | `step` | combat/metal-interactions (makeshift) | metal footsteps: freesound "metal footsteps" CC0 |
| What the walker wears: hobnail boots, soft boots, bare feet, mail jingle, plate clank | Hobnail Boots, Soft Boots, Synod Chainmail, Iron Greaves | none | steps/footsteps-leather-cloth-armor, combat/rpg-sound-pack (chainmail) | |
| Ladder and rope climbing | `js/rigging12.js`, `js/cliffs96.js` | none | none | **ladder and rope creak: not found**; freesound |
| Swimming, diving, surfacing, gasp | `js/deep16.js` | synth gasp | world/40-cc0-water-splash, world/water-waves | underwater swim strokes: freesound |
| Horse and mule hooves (road, cobbles), cart wheels | droves, the Valley road, the Outriders | none | steps/horse-trotting | **cart wheels on cobbles: not found**; freesound |
| Boat: oars, hull creak, sail flap, rope | the ferry, the harbour, the Cay | synth creak | world/battle-at-sea (creak), world/ship-sinking | oars in water, sail flapping: freesound |

### 3. Doors, furniture and the lived-in rooms (Phase 160)

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Wooden doors: open, close, slam, knock | every house and inn | `door` | foley/door-open-door-close-set, foley/door-open-door-close, earlier Kenney doorOpen/Close 1–4 | |
| Creaking door, shutter, floorboard | old houses, the scriptorium | `creak` | earlier Kenney creak1–3, foley/202-more-sound-effects | |
| Iron gate, portcullis, cell door | keeps, the Cordon, crypts | `door` | foley/chain-winch-sounds, foley/mechanical-sounds | a heavy iron gate: Sonniss GDC |
| Lock, unlock, latch, key | strongboxes, locked doors | none | foley/small-metal-clasp, earlier Kenney metalLatch, foley/87-clickety-clips | |
| Chest, drawer, cupboard, strongbox open and close | loot, lived rooms | `pickup` | foley/open-chest-sfx, foley/202-more-sound-effects | |
| Chair scrape, bench, bed creak, table knock | people who sit (Phase 160) | none | foley/100-cc0-sfx, foley/100-cc0-metal-and-wood-sfx | **a chair scraping on boards: not found**; freesound |
| Hearth: crackle, a log settling, the poker | every hearth and chimney | synth | world/fireplace-sound-loop, world/fire-crackling | |
| Candle, lantern squeak, lamp-oil flask | lanterns (`js/motion10.js`), Flask of Lamp-Oil | none | foley/liquid-bottle-drink-set (flask) | a swinging lantern's squeak: freesound |
| Cooking: pot on the boil, stirring, chopping | kitchens, `js/hearth15.js` | none | foley/boiling-water-loops, foley/adding-salt, foley/cutlery-sounds | |
| Plates, cutlery, tankards on tables, pouring | taverns (`js/tavern11.js`) | synth clatter | foley/cutlery-sounds, foley/liquid-bottle-drink-set, foley/202-more-sound-effects | a pewter tankard set down: freesound |
| Eating and drinking | meals, potions | none | foley/7-eating-crunches, foley/apple-bite, foley/liquid-bottle-drink-set | |
| Books, pages, scrolls, a ledger shut | the scriptorium, the Catalogue, the Mausoleum Register | none | foley/10-book-page-flips, foley/book-flip-sounds, earlier Kenney bookFlip/Open/Close/Place | **a quill scratching: not found**; freesound |
| Coins and purse | shops, Sovereigns, `js/flourish11.js` coin run | synth clink | earlier Kenney handleCoins, foley/sack-of-gold | |
| Dice on a table | tavern dice (`js/tavern11.js`) | synth | foley/2-dice-roll, foley/wooden-dice-on-wo… | |
| Cards dealt and turned | the hearth card game (`js/hearth15.js`) | synth | Kenney casino pack (on OpenGameArt; not fetched, listed) | |
| Forge: hammer on anvil, quench hiss, bellows, grindstone | smiths, Cinderhold | none | foley/hammer-on-anvil, foley/blacksmiths-hammer, foley/fast-hammer-sfx, foley/68-workshop-sounds, world/steam-release-sounds (quench) | **bellows and grindstone: not found**; freesound |
| Woodwork: saw, chop, axe in a log, a tree falling | woodcutters, the Combe | none | foley/tree-chop-fall-thud, foley/saw-or-wood-impact, foley/68-workshop-sounds | |
| Mechanisms: levers, chains, winches, gears, valves | the Brass Governor-Gear, the Relief Valve, mills, Valley cars | synth | foley/chain-winch-sounds, foley/mechanical-sounds, foley/87-clickety-clips, foley/stove-switch | |
| Bells: hand, door, chapel, tower | Black Square, the droves, the harbour, the Unrung Bell | synth | none needed | **keep synthesized** (lore; Phase 138) |

### 4. World, weather and water

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Wind: light, gusty, high and cold, at a cave mouth | everywhere outdoors, the Heights | synth (`spatial-audio`) | world/wind, world/wind1, world/short-wind-sound, world/wind-whoosh-loop | |
| Rain: light, heavy, on roofs, in gutters, on water | the weather (Phase 183) | `rain` | world/rain-loopable, world/rain-gutter-loop, world/30-cc0-sfx-loops, world/cc0-nature-rain-water-ambiences | |
| Thunder, near and far | storms | `thunder` | world/rain-long-thunder, world/storm-siren (thunder only) | |
| Snow hush, hail on slate | winter | none | none | hail: freesound |
| Rivers, brooks, a waterfall, a mill race | the Woods, the Downs, the Valley | synth | world/cc0-nature-rain-water-ambiences (field recordings) | a waterfall: freesound |
| The sea, waves on a beach, the harbour lapping | the Rust Coast, the Cay | `cantabile17` surf | world/beach-ocean-waves, world/water-waves | water slapping a jetty: freesound |
| Dripping caves, rumbles, a cave-in | the wilds' caves, crypts and dungeons | none | world/loopable-dungeon-ambience, world/dripping-water-loop, world/cave-in, world/dark-ambiences | |
| Fire: campfire, torch, brazier, a building burning | camps, the Bleach, sieges | none | world/fire-crackling, world/fireplace-sound-loop | a big fire: freesound |
| Steam and industry: hiss, whistle, pistons, gears | Cinderhold, the Steam Golem | `golem` | world/steam-release-sounds, world/steam-whistle | |
| A distant blast or fall of rock | Book Three's war, quarries | none | world/muffled-distant-explosion | |
| Leaves and branches in the wind, trees creaking | the Deep Woods, Whisper-Grove | none | world/20-rustles-dry-leaves, world/tree-creaking | |

### 5. Creatures

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Birdsong by day, by region | the Reach, the Woods, the Downs | `bird` | world/ambient-bird-sounds, world/forest-bird-sounds, world/bird-chirping-sounds | |
| Night: crickets, frogs, an owl | every night | synth | world/crickets-ambient-noise-loopable, world/birdcricketfrog-… | an owl: freesound |
| Gulls | the harbour, the Coast | synth gull | world/solo-seagull-sound-effects | |
| Crows | `js/hunters13.js`, graveyards | synth crowNoise | creatures/crow-caw, creatures/crows-singing, creatures/crow | |
| Rats | cellars, the Cordon | `rat` | creatures/squeaky-rat | |
| Dogs and hounds (real dogs, not the Cacophony Hound) | farms, the Outriders | `hound` | creatures/dog-sounds, creatures/dog-barking-mono, creatures/dog-grunt | |
| Cats | "A cat" in houses | none | creatures/cat-purr-meow | |
| Sheep, lambs | the Combe, `js/sheepwalk22.js` | synth bleat | creatures/sheep-baa | lambs: freesound |
| Horses | the Outriders, droves | none | steps/horse-trotting | a horse's whinny and snort: freesound |
| Bats, moths (Hush-Moths: wings) | caves, the Office | none | none | wing flutter: freesound |
| Cacophony Hound, Cacophony Swarm | the Cacophony | `hound`, synth | creatures/monster-snarls, creatures/16-monster-growls (paws and breath only) | **keep the wrong-note voice synthesized** |
| Weaverling, the Phantom Weaver, the Brood-Mother (spider things) | the Weaver's places | synth | creatures/insect-or-alien-scream, creatures/80-cc0-creature-sfx, creatures/80-cc0-creture-sfx-2 | legs skittering on stone: freesound |
| Drowned Hollow (wet, gurgling) | the drowned places | synth | creatures/zombie-skeleton-monster, creatures/zombies-sound-pack, creatures/ghost-breath | |
| Steam Golem (steam, iron feet) | Cinderhold | `golem` | world/steam-release-sounds, combat/metal-interactions | |
| The Quiets, the Murmur, Dirge, the Tending Note, the Unrung Bell | lore foes | synth | none | **keep synthesized** |

### 6. People and crowds

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Grunts, effort, being hurt, dying (man, woman) | fights, work | `voices.js` | people/male-gruntyelling-sounds, people/grunts-male-death-and-pain, people/female-hurt-grunts-groans, people/15-vocal-male-strain | children: freesound |
| Breathing when tired, after a climb | climbs, sprints, the seize | none | people/breathing-tired | |
| A crowd murmuring, a market, a tavern full | towns, taverns, festivals | synth `murmur` | people/crowd-shoutingspeaking-ambience, people/applause-in-a-large-hall-or-church | **a tavern's chatter (no music): not found**; Sonniss GDC, freesound |
| Laughter, a cheer | taverns, festivals (`js/festivals12.js`) | none | people/applause-in-a-large-hall-or-church | laughter in a room: freesound |
| War drums, a horn | the Cordon, sieges | synth | people/horde-war-drums-loop, people/their-coming-generic-horn-sound | |
| Spoken lines | everyone | 9,125 recorded lines | none | keep |

### 7. Menus and the screen

| Sound | Where | Now | Found | To get |
|---|---|---|---|---|
| Move, select, back, error | every menu | `ui` | ui/51-ui-sound-effects-buttons-switches-and-clicks (Kenney), ui/interface-sounds (Kenney), ui/click-ui-menu-sfx, ui/gui-sound-effects | |
| Open and close the journal, map, book | journal, map | `ui` | earlier Kenney bookOpen/Close, foley/10-book-page-flips | |
| Pick up, drop, equip (cloth, metal, weapon) | inventory | `pickup` | earlier Kenney (cloth, beltHandle, dropLeather, metalPot), ui/50-rpg-sound-effects | |
| Quest got, quest done, level up | quests | synth flourish | ui/chimey-ui-sounds, ui/new-thing-get, ui/up-3x | **better kept synthesized on the realm's note** (it belongs to the score) |

### 8. Songs and magic

Songs, the Falling Fifth, the Root Note, the Tending Note, the Pure Note and Read the Name stay synthesized: they *are* the lore. The magic packs (magic/…) were fetched only as references for anything that isn't a Song, such as a potion's fizz or a healing glow.

### 9. Places

| Place | Sounds it wants | Found | To get |
|---|---|---|---|
| The harbour (`js/cantabile17.js`) | gulls, water lapping, rigging, hull creak, a ship's bell (synth) | world/solo-seagull, world/water-waves, world/battle-at-sea | rope and rigging creak: freesound |
| Forges and Cinderhold | anvils, bellows, quench, steam | foley/hammer-on-anvil, foley/68-workshop-sounds, world/steam-release-sounds | bellows: freesound |
| Quarries | picks on stone, rock falling, carts | world/cave-in | **pick on stone: not found**; freesound |
| Mills (water and wind) | the wheel, gears, the stones grinding | foley/mechanical-sounds | a mill wheel turning: freesound |
| Taverns (`js/tavern11.js`) | chatter, tankards, dice, the hearth | foley packs above | tavern chatter: Sonniss GDC |
| Chapels, crypts and graveyards | echoing steps, the creak of a crypt door, crows | steps, foley/door packs, creatures/crow packs | |
| The Organum, the bells | synth | | **keep synthesized** |
| The Valley of Velocity (`js/valley180.js`) | cars on rails, wind past the ear | world/wind packs | iron wheels on rails: freesound |

## What we could not fetch, and where to get it

| Source | Why not | What it would give | How the owner gets it |
|---|---|---|---|
| **Sonniss GDC Game Audio Bundle** (yearly, tens of GB, royalty-free for commercial use, no credit needed) | sonniss.com refuses this workspace (403) | the best single source: bows, flintlocks, armoured falls, gates, tavern crowds, heavy weapons | download a year's bundle from sonniss.com/gameaudiogdc and send the folders for bows, guns, foley and crowds, or just the files picked |
| **freesound.org** (filter to "Creative Commons 0") | downloads need a login | everything marked "freesound" above | search with the CC0 licence filter, download the best take of each, send them over; note each sound's page link for ASSETS.md |
| **kenney.nl** audio packs (CC0) | kenney.nl refuses this workspace (403) | the same Kenney packs, newer versions; most are mirrored on OpenGameArt and three are already here | not needed unless a newer pack is wanted |
| **Kenney "54 Casino sound effects"** (cards, dice, chips) | reachable but not fetched (only the cards are wanted) | card shuffling and dealing for the hearth game | on OpenGameArt; I can fetch it when the hearth game's sound is done |
| **itch.io packs** (Ovani, JDSherbert, Helton Yan and others) | auto mode refuses fetching itch's download links | more CC0 and royalty-free packs | the owner downloads them from itch and uploads the zip |
| **Pixabay sound effects, Zapsplat** | both refuse this workspace (403); Zapsplat needs a login and credit | many foley sounds | only if freesound lacks something |
| **BBC Sound Effects** | reachable, but its licence (RemArc) is for personal and non-commercial use only | | **do not use** |
| **Mixamo** (Adobe sign-in) | needs an Adobe login | sword and shield moves, deaths, hits, climbing | the owner downloads FBX "without skin" and uploads them |
| **MoCap Online T.C. Sword free pack** | the owner has it. Converting its FBX files here needs a prebuilt converter, and auto mode refused to run one | walk, run, ready idle, a sword combo | open each FBX in Blender (File → Import FBX, then Export glTF 2.0 .glb) and upload the four GLBs. Its licence allows use in the game but not sharing the raw files: keep them out of the public repo |
| **Bandai Namco motion dataset** | licence CC BY-NC-ND (no commercial use, no changes) | | **do not use** |

## The animation wins

The **Quaternius Universal Animation Library (CC0)** reads cleanly here. Its file `UAL1_Standard.glb` has a 65-bone skeleton and 43 animations. The tool `tools/anim/glbanim.js` (added with this list) samples any of them into joint positions per frame.

The game's people are drawn from a skeleton in `js/pixelfolk75.js`, and the walk is a set of sine waves (`animate('walk')`). Sampling Quaternius's `Walk_Loop` at 16 points per step shows three things the sine walk lacks:

- **A second knee bend.** The knee bends about 0.55 rad as each foot takes the weight, besides the swing bend of about 1.5 rad. The sine walk has only the swing bend.
- **A push off the toe.** The foot rolls up onto the toe at the end of each stance.
- **A pelvis bob tied to the stride.** It is about 6% of leg length, rising as the legs pass each other.

**The plan (Phase 206, "the walk from life"):**
- Take the leg, arm, twist and bob curves from `Walk_Loop` and CMU subject 135's walks.
- Store each curve as a few Fourier terms, so they're small and smooth at any frame count.
- Drive `animate('walk')` from those curves, keeping each figure's `stride`. Old and new go side by side in GIFs.
- The same tool gives the moves the game lacks or fakes:
  - `Jog_Fwd_Loop` and `Sprint_Loop`: a run, which has no animation now.
  - `Idle_Loop`, `Idle_Talking_Loop` and `Idle_Torch_Loop`: lantern carriers.
  - `Hit_Chest` and `Hit_Head`: hurt.
  - `Death01`.
  - `Sitting_Enter`, `Sitting_Idle_Loop` and `Sitting_Exit`: the people who sit, Phase 160.
  - `PickUp_Table` and `Interact`: fetch and carry.
  - `Crouch`, `Push_Loop`, `Swim_Fwd_Loop` (diving, `js/deep16.js`) and `Roll`.
- `Sword_Attack` and the CMU sword takes become timing references for the Proctor's and Kaelen's moves.

Expected cost: nothing worth measuring at run time. The curves are a few numbers per joint, computed the same way as now; Phase 206 will measure it.

## Owner's decisions: ruled 21 Dec (`Rulings of 21 Dec 2026.md`)

1. ~~Recorded sounds behind a switch?~~ **No switch**: "no sounds should sit behind options." The recordings replace the synthesized physical sounds; the lore sounds stay synthesized.
2. ~~Load when needed, or cache at install?~~ **Saved on the device** with the rest of the game: "all sounds will be saved to the phone or whatever medium that is being used to play the game."
3. ~~Which clips?~~ **Claude picks**; any can be swapped later.
4. **The Sonniss GDC bundle:** the owner sent the torrent for 2026 part 9 (350 files, 8 GB). This workspace cannot reach BitTorrent, so he downloads it himself. The packs worth having (about 2 GB), by what they fill:
   - **Combat:** 344 Audio *Historical Weapons Vol. 2* and David Dumais *Melee Weapons Pack 2* (bows, the flintlock, heavy weapons).
   - **Locks and gates:** Epic Stock Media *HD Lock And Mechanism*.
   - **People:** Sonic Bat *Bars & Restaurants Ambience* (the tavern chatter), Epic Stock Media *Crowds Walla*, Jake Fielding *British Walla and Crowd*, SoundBits *Vox Hominis* (effort voices).
   - **Creatures:** SoundBits *Vox Bestiae* and Epic Stock Media *Humanoid Creatures Vol 4*.
   - **Paper and cards:** 344 Audio *Antique Books*, Cinematic Sound Design *Paper Foley*, 344 Audio *Casino Cards* (for the hearth game).
   - **Fire:** Ivo Vicic *Campfire FX*.
   - **Weather:** 344 Audio *Extreme Winds*, InMotionAudio *Chimney Wind*, Jake Fielding *Interior Wind Rain and Storms*, Sonic Bat *Stormy Night*, The Noisery *City Rain*.
   - **Metal and works:** The Noisery *Moaning Metal* and Victor Ermakov *Ship Repair Factory* (for Cinderhold).

   Ivo Vicic's *Church Bells* is a reference only: the bells stay synthesized.
5. ~~Start Phase 206?~~ **Done:** `Phase 206 - The walk from life (record).md`.

**The owner's uploads (21 Dec).** 45 files in five batches; six arrived twice (the four long VADI files, the anorak and the PDF). Copies are kept in the workspace beside the downloads. None ships until a clip is cut from it in the sound phase, with its source in ASSETS.md.

| Sent | What | Length | From | Use here |
|---|---|---|---|---|
| 10:38 | Universal Animation Library (Standard), zip | | Quaternius, CC0 | animation (a check on the walk; runs, sitting, deaths to come) |
| 10:38 | T.C. Sword Free Pack, zip | | MoCap Online, standard licence | sword moves; FBX, needs converting |
| 12:03 | Sonniss GDC 2026 part 9, torrent | 8 GB | Sonniss | the owner to download (BitTorrent) |
| 12:03 | Prime Selection Vol. 2 sound list, PDF | | VADI | the list of the sampler |
| 12:03 | Dawn chorus: wren, robin, wood warbler | 5:01 | VADI Prime Selection Vol. 2 | morning birds in the Reach and the Woods |
| 12:03 | Autumn forest: leaves falling, branches breaking, windy | 2:50 | VADI | the Deep Woods, Whisper-Grove |
| 12:03 | Room tone: empty top floor of a stone house, distant street | 2:33 | VADI | inside town houses |
| 12:03 | Old chair rattling and dragging | 1 s | VADI | people who sit (fills "a chair scraping") |
| 12:03 | Dusting a polyester anorak | 1 s | VADI | cloth: the seize, equipping a coat |
| 12:03 | Dry ice squeaking on a metal plate | 3 s | VADI | no use here |
| 12:03 | FREE Taster, zip: 96 stingers, drones, hits | | HorrorSound.org | the darker game; a few hits under blows |
| 12:17 | Buckler spinning on the floor | 36 s | 344 Audio, Medieval Weapons Vol. 2 (GDC) | a dropped shield |
| 12:17 | Spear and stick impacts, wooden | 11 s | 344 Audio, Medieval Weapons Vol. 2 (GDC) | haft parry; a blow on a shield's boards |
| 12:17 | Sword slide cuts, metallic | 12 s | 344 Audio, Medieval Weapons Vol. 2 (GDC) | blade on blade, the bind |
| 12:54 | Rain storm, first thunder crash | 2:12 | Epic Stock Media, Storms Lakes Parks (GDC) | storms (Phase 183) |
| 12:54 | Lake dock: gentle ripples and wake, distant | 1:42 | Epic Stock Media (GDC) | the harbour lapping, lakes |
| 12:54 | Medium rain on concrete, city traffic | 2:37 | The Noisery, City Rain (GDC) | rain on stone streets (the traffic cut out) |
| 12:54 | Light rain and hail, heard indoors | 1:23 | The Noisery, City Rain (GDC) | rain heard from inside; hail (fills "hail") |
| 12:54 | Strong wind, metal rattling | 53 s | The Noisery, City Rain (GDC) | Cinderhold, shutters and signs in a gale |
| 12:54 | Hurricane gusts, vents rattling | 2:42 | The Noisery, City Rain (GDC) | the Heights, storms |
| 12:54 | Low ringing metal thud | 5 s | The Noisery, Moaning Metal (GDC) | Steam Golem footfalls, a heavy blow on iron |
| 12:54 | Bowed metal screech, tonal | 20 s | The Noisery, Moaning Metal (GDC) | Cinderhold's works; not a bell (bells stay synthesized) |
| 12:54 | Low metal scrape | 6 s | The Noisery, Moaning Metal (GDC) | gates, the portcullis, armour dragged |
| 12:54 | Carabiner screw lock | 3 s | 344 Audio, Climbing Gear Foley Vol. 1 (GDC) | buckles, latches, harness |
| 12:54 | Carabiner flicked on rope | 6 s | 344 Audio, Climbing Gear Foley Vol. 1 (GDC) | rigging and rope (`js/rigging12.js`; fills part of "rope") |
| 12:54 | Ice field cracking and drifting, wide | 1:23 | ice library (Kopeikin's *100 kHz Designed Ice*, GDC, by its names) | frozen water in winter |
| 12:54 | Heavy block of ice crushed | 2 s | the same | glass and crystal breaking (the greening's glass) |
| 12:54 | Ice block snapping | 5 s | the same | the Glass Arm, glass cracking |
| 12:54 | Surface cracking, fast hard fissure | 5 s | the same | crystal spreading (glassSpread) |
| 12:54 | Energy flow, "astral travel" | 1:01 | magic library (Kopeikin's *Emotion and Magic*, GDC, by its names) | not a Song (Songs stay synthesized); a portal or the Rift's air |
| 12:54 | Energy flow, "astonishment" | 19 s | the same | the same |
| 12:54 | Evil presence, "onslaught" | 38 s | the same | the Cacophony's approach, under its synthesized voice |
| 12:54 | Tension drone, "spellbound" | 1:03 | the same | dread beds in the Quiet's places |
| 12:54 | Newspaper rummage | 5 s | paper foley (source to confirm) | papers, ledgers, the Catalogue |
| 12:56 | Campfire: fresh pine branches dropped in, crackling and sizzling, close | 2:00 | Ivo Vicic, Campfire FX (GDC) | camps, hearths flaring, the Bleach |
| 12:56 | Campfire: put out with water from a bottle | 30 s | Ivo Vicic, Campfire FX (GDC) | a fire doused; the quench at a forge |
| 12:56 | Chimney wind | 1:55 | InMotionAudio, Chimney Wind (GDC) | wind heard indoors by a hearth (the lived rooms' chimneys) |
| 12:56 | Hail on a door and window, indoors | 1:05 | Jake Fielding, Interior Wind Rain and Storms (GDC) | hail heard from inside |
| 12:56 | Heavy rain on a window, constant | 30 s | Jake Fielding, Interior Wind Rain and Storms (GDC) | rain heard from inside a house or inn |
| 12:56 | Thunder rumble, heard indoors | 18 s | Jake Fielding, Interior Wind Rain and Storms (GDC) | storms heard from inside |

The 12:54 and 12:56 batches' names match packs in the GDC bundle (Ivo Vicic's *Campfire FX*, InMotionAudio's *Chimney Wind* and Jake Fielding's *Interior Wind Rain and Storms* among them): The Noisery's *City Rain* and *Moaning Metal*, Epic Stock Media's *Storms Lakes Parks*, and Alexander Kopeikin's *100 kHz Designed Ice* and *Emotion and Magic* and 344 Audio's *Climbing Gear Foley Vol. 1* are all in part 9. If so, they are under the bundle's licence: royalty-free, no credit needed. The newspaper's source is unknown, to be confirmed. The licences of the VADI and HorrorSound files are to be checked before anything of theirs ships.
