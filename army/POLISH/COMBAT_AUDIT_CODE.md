# Combat audit: how a fight works in the code today (14 Dec 2026)

Repo: `/home/claude/echoes-of-the-shattered-octave`. This is a read-only audit. Nothing was run and nothing was edited.
Every claim cites `file:line`. "Tag #N" means the Nth `<script src="…js">` in `index.html` (images excluded; 284 tags).
Scripts are classic and synchronous, so a wrapper installed at script time by a later tag sits **outside** (runs before)
a wrapper from an earlier tag. A few wrappers install later than their tag: those are noted.

There is **no `damageEnemy` function** anywhere in `js/`. Enemy health is written directly (`e.hp -= …`) in 11 places
(list in §1.5). The enemy AI step is `enemyUpdate(e, dt)` (`js/game.js:563`). Kills go through `killEnemy(e, byGlass)`
(`js/game.js:630`).

---------------------------------------------------------------------------------------------------------------------

## 1. Every wrapper, in load order

The calls go outermost-first. The base function is last.

### 1.1 `attack(dirLabel)`: base `js/game.js:717`. **21 wrappers.**

| tag | file:line | what it adds |
|---|---|---|
| 64 | `js/sidequests.js:818` | On the Clearing, with the Tomas quest at stage 1 and a tree in reach, it hides the "finds nothing but air" message and counts the stroke on the tree (`beforeStrike` `:586`). |
| 74 | `js/hud11.js:347` | Takes an hp snapshot of every live enemy and diffs it afterwards. Damage numbers and enemy bars come from the diff. It calls a blow a "crit" when the damage reaches the top of the range (`:351`). |
| 75 | `js/flourish11.js:126` | Diffs hp the same way. On a "crit" (`isCrit` `:119`: dmg ≥ max + floor(Str/25)) it fires an 80 ms hit-stop (`:113`, `:133`). |
| 79 | `js/arms12.js:275` | A shield bash when the guard is up (`:280`). A two-hander gets dmg ×1.12, reach +0.12 and swing time ×1.1, plus 1 extra fatigue. Dual wield alternates hands at swing time ×0.8 and off-hand dmg ×0.7 (`:42-43`). It does this by **mutating the shared `WEAPONS` entry for the call** (`withMods` `:166`). |
| 80 | `js/rigging12.js:793` | After a swing starts, it checks for a chandelier chain in the swing (`afterSwing` `:432`). |
| 89 | `js/props14.js:891` | After a swing starts, it breaks crates and barrels in front (`onSwing` `:839`). |
| 97 | `js/flume16.js:1272` | In the flume mine it strikes timber props (`beforeStrike` `:957`). |
| 98 | `js/deep16.js:1086` | Under water, the swing time is ×1.6 (`B.WEAPON_SLOW` `:87`). |
| 103 | `js/prologue17.js:1106` | In the prologue it shows a "knock on wood" message. Installed through `W('attack')` `:1104`. |
| 111 | `js/sync19.js:1513` | **Replaces** the function on a co-op guest (`C.on`). The guest only sets its own swing timer and sends `{a:'atk',dir,w}`. When nobody has joined, it calls `ORIG.attack`. |
| 112 | `js/partner19.js:1269` | With a partner joined, it diffs hp and adds threat to each enemy hit (`threat`). If the host is down, it refuses the swing. |
| 192 | `js/lanes85.js:368` | The Punt-Pole (`p85push`) pushes the foe it hit 0.8 tiles away. |
| 196 | `js/mounts84.js:505` | No ranged weapon while mounted. |
| 198 | `js/dryflume85.js:363` | The Lengthsman's Hook (`p85pull`) pulls the foe it hit towards you. |
| 201 | `js/items87.js:569` | Gives new ammo types their own "out of ammo" message and sound. |
| 202 | `js/gear87.js:250` | Set specials: golems take +30% from the "Corps" set, flint/bough +15% from "flint" (diffs hp, then `e.hp -=` again at `:261`). The "deck" set makes ranged reload ×0.67. |
| 202 | `js/gear87.js:192` | The "Free Captains" set (three pieces) gives swing time ×(1−0.1). Installed after `:250` in the same `wire()`, so it sits outside it. |
| 215 | `js/whitemile97.js:610` | After a swing on the White Mile, a "no harm" message near the Unison. |
| 218 | `js/rift100.js:1113` | Refuses glass shot in the rift magazine and its passage. |
| 233 | `js/boots125.js:815` | Refuses the swing while you play in a hero's boots (`window[fn]` loop over attack, castSong, transfer, damagePlayer). |
| 249 | `js/gear114d.js:242` | Phase 114 weapons. A sung weapon (`sung`) costs voice. The bell weapon's mouth is an AoE (`:214`). The carbine swaps in a bayonet within 1.6 (`:255`, it swaps `WEAPONS[id]` for the call). It diffs hp and adds a bonus (`afterHit`, `:230`). |

Seven wrappers find out what a blow did by comparing every enemy's hp before and after: hud11, flourish11, partner19,
gear87:250, lanes85, dryflume85 and gear114d.

### 1.2 Per-frame `update(dt)`: base `js/game.js:2291`. **117 assignments in 116 files.**

`frame()` (`js/game.js:2522`) calls `update` in fixed steps of 1/60 s, or 1/30 s when a frame took more than 1/24 s
(`:2530-2531`). Every step runs all 117 wrappers. These are the ones that touch a fight:

| tag | file:line | what it adds to a fight |
|---|---|---|
| 14 | `js/upgrades.js:1871` | Weather, swimming, ambient sounds, the boss autosave and the tutorial, after the base update. Weather and ambient use `Math.random` (`:1503-1546`). |
| 36 | `js/fp-hands.js:219` | Draw/holster timers, **before** the base update. It costs nothing in play (`:10-12`). |
| 37 | `js/fp-feel.js:220` | Screen shake, dip and roll on a hit (presentation). |
| 43 | `js/gates.js:533` | Clears the keys and the stick for a pending gate. |
| 57 | `js/spatial-audio.js:327` | Sound layers. |
| 65 | `js/parish.js:1033` | Counts down the fret-crawler's sever, the Mire-drone despair (fatigue −6/s × level, `:861`), and drone audio. |
| 68 | `js/motion10.js:589` | Ticks the parry timers itself **only if `GUARD` is missing**. |
| 69 | `js/guard.js:43` | Ticks `UPG.parryWindow` and `UPG.parryCool` by dt. When the cool reaches 0, `blocking` goes off. |
| 72 | `js/hud11.js:308` | Number and bar timers. |
| 73 | `js/flourish11.js:560` | **Hit-stop**: while `HS.left > 0` it returns **without calling the inner chain** (`:566-569`). Tags 1-72 freeze. Tags 74 and later still run. |
| 77 | `js/arms12.js:308` | Bash cooldown and knockback stepping (dt). It enforces the grip rules every frame. |
| 77 | `js/arms12.js:496` | Shows or hides the touch Bash button. |
| 78 | `js/kit12.js:728` | Fire patches (5 dps), damper jars and nets. |
| 86 | `js/hunters13.js:686` | Scent trail and the muffle wave. |
| 97 | `js/flume16.js:1304` | Briar bleed ticking (`UPG.status.bleed`). |
| 105 | `js/longnight17.js:1669` | The Long Night's own foes (`foeTick`, §3.4). |
| 111 | `js/sync19.js:1480` | A guest replaces the whole update with `guestUpdate`. The host side passes through. |
| 112 | `js/partner19.js:1282` | Partner tick: its AI, timers and revive. |
| 202 | `js/gear87.js:194` | Fatigue set bonuses, applied to the frame's fatigue change. |
| 203 | `js/rules88.js:73` | The Free Captains' fall allowance. |
| 203 | `js/rules88.js:128` | Enemies follow you through doors (`tickFollow` `:151`). |
| 204 | `js/feel88.js:132` | Weapon weight lag and shield jolt (presentation). |
| 208 | `js/air93.js:618` | The airship encounter tick. |
| 234 | `js/callings126.js:817` | Calling sight and the ring timer. |

The other update wrappers are module ticks. I only read their first lines, not their full code:
`scenery.js:521, flora.js:280, townsfolk.js:163, smalllife.js:708, firesmoke.js:562, rumours.js:512, tobin.js:338,
ripples.js:310, reedcraft.js:742, sidequests.js:902, dread.js:628, tavern11.js:1048, calendar11.js:591 (perf timing
only), rigging12.js:807, songcraft12.js:669, festivals12.js:1162, nerves13.js:629, night13.js:377, house13.js:871,
greening14.js:911, props14.js:900, folk14.js:605, synod15.js:924, roads15.js:1024, ledger15.js:931, hearth15.js:1409,
deep16.js:1171, heist16.js:1643, kestrel16.js:1348, prologue17.js:1087, cantabile17.js:1838, daily18.js:959,
ghost18.js:1212, playtools.js:462, photo21.js:260, sheepwalk22.js:1439, hanger22.js:922, rite43.js:640,
greening44.js:623, rope45.js:458, boar48.js:311, meadow49.js:311, ash50.js:588, herald66.js:450, grafters67.js:419,
cutter68.js:523, bell69.js:723, thread70.js:497, epigraphs73.js:316, touches76.js:354, road79.js:390, road79b.js:538,
howe79.js:163, flume83.js:392, drove83.js:464, lanes85.js:359, grove85.js:252, boards82b.js:411, mounts84.js:498,
dryflume85.js:359, antler85.js:262, roads86.js:447, souls91.js:477, heights92.js:804, anchorage94.js:571,
pilgrim95.js:810, vigil96.js:531, cliffs96.js:480, school96.js:343, blacksquare96.js:358, whitemile97.js:607,
keepers98.js:75, rift100.js:1108, stores113.js:488, tip113.js:514, boots125.js:792, quarrywork127.js:326,
owed130.js:284, refusal114.js:298, edge114.js:428, redoubt114.js:507, people148.js:1115, life155.js:344,
people156.js:278, people157.js:218, lived160.js:1397, famine168.js:111, shifts176.js:506, rooms178.js:1271,
organum179.js:2181, valley180.js:1641, dress182.js:523, graves194.js:902`.
`gear114d.js` says it deliberately never wraps update (`:285-286`).

### 1.3 `damagePlayer(dmg, src)`: base `js/game.js:625` (hp −= dmg, `hurtT` 0.25, death at ≤0). **17 wrappers.**

Outermost first, which is the order a blow passes through them:

| tag | file:line | what it does |
|---|---|---|
| 249 | `js/gear114d.js:278` | The Mantlet stops a shot if you have stood still ≥0.5 s. The Breastplate glances 1/3 of shots (**`Math.random`**, `:282`). The Apron gives ×2/3 if still. "Shot" is a regex on the *source name* (`:199`, it includes "grapnel"). |
| 233 | `js/boots125.js:815` | Refuses all harm while in a hero's boots. |
| 204 | `js/feel88.js:140` | Jolts and marks the shield after a block or parry (it diffs the `GUARD` counters). |
| 203 | `js/rules88.js:52` | Block fatigue: a parry costs 1, a block costs 3 + round(dmg×0.25). Nothing with a full kite set (`:28-30`, `:57-61`). |
| 202 | `js/gear87.js:230` | "heat" set: ×0.67 against fire or steam sources. "ring" set: after a landed hit, Cacophony within 2.6 takes 3 (`:241`). |
| 196 | `js/mounts84.js:508` | Mounted, every third hit of ≥6 throws you off the pony. |
| 112 | `js/partner19.js:1202` | With a partner, an enemy's blow ×1.1 (`B.DMG_SCALE`). If the blow is the partner's, it is routed to `partnerHurt` and returns. A downed host is not hit. |
| 105 | `js/longnight17.js:1635` | On the Long Night, a lethal blow becomes `fall()` instead of death. It checks the **raw** dmg before the inner guard. |
| 97 | `js/flume16.js:1296` | A briar-sprite hit adds bleed (`briarHit` `:992`). This runs even if the inner guard parried the blow. |
| 80 | `js/rigging12.js:803` | Records `lastHurt`. |
| 77 | `js/arms12.js:340` | A dual-wield block: dmg ×0.9 first, so guard's ×0.5 lands on 0.45. |
| 73 | `js/flourish11.js:141` | A 65 ms hit-stop on a parry. |
| 72 | `js/hud11.js:330` | Numbers for taken, blocked or parry, and the hit marker towards the attacker (`cur`). |
| 69 | `js/guard.js:28` | **The block and parry rule.** See §3.2. |
| 68 | `js/motion10.js:568` | Counts calls (`SPK.hurt`), used to detect a turned blow for sparks. |
| 67 | `js/look10.js:487` | Blood and crack marks where the blow lands (`GFX.fightMarks`). |
| 65 | `js/parish.js:988` | A fret-crawler hit cuts your Songs for 20 s (`SEVER_SECS` `:32`). |

### 1.4 The enemy AI step `enemyUpdate(e, dt)`: base `js/game.js:563`. **13 wrappers.**

Outermost first:

| tag | file:line | what it does |
|---|---|---|
| 202 | `js/gear87.js:214` | The Hush/drove/barrow sets: noise is halved for this enemy's hearing during its step. It sets `inEnemy` for the heat set. |
| 143 | `js/narrow28.js:560` | Routed foes flee. Lured foes walk to the song. A Quiet goes to a lit lantern. In a dead patch noise is −3. |
| 112 | `js/partner19.js:1190` | Chooses a target (host or guest). For the guest it runs the step with the camera, `G.player` and `Math.random` swapped to the partner's (`asPartner` `:376-382`). |
| 99 | `js/heist16.js:1651` | Heist guards take their own patrol turn. |
| 86 | `js/hunters13.js:618` | A hound on the scent follows the trail and skips the base step. |
| 78 | `js/kit12.js:690` | Netted foes are skipped. Slowed foes get dt × the slow factor. Fire makes foes flee. In a silence zone noise is −3. |
| 72 | `js/hud11.js:316` | Sets `cur` (who is attacking), for the hit marker. |
| 69 | `js/guard.js:20` | Sets `st.inMelee = !def.crossbow` for the step. This is what lets a blow be blocked. |
| 68 | `js/motion10.js:572` | Detects "the cooldown reset this tick and nothing hurt" and fires parry/block sparks. |
| 57 | `js/spatial-audio.js:305` (`around` `:297`) | Sets the acting foe for positional sound. |
| 35 | `js/telegraphs.js:116` | Spawn entrance: a new foe is inert and non-solid for 1.5 s. Pressman and Deacon casts are held 0.6 s. |
| 33 | `js/creature-life.js:174` | Startle animation when a foe starts to chase. **It drops the inner return value.** |
| 31 | `js/pathing.js:194` | A* steering when the straight step is blocked. It also wraps `moveWithSlide` (`:137`). |

### 1.5 `killEnemy(e, byGlass)`: base `js/game.js:630`. **12 wrappers.** The enemy hp writers are listed below the table.

Outermost first:

| tag | file:line | what it does |
|---|---|---|
| 212 | `js/cliffs96.js:483` | A remnant can never die (hp is reset to max). |
| 210 | `js/pilgrim95.js:814` | Church men: a held-back "destroyed" line. |
| 200 | `js/roads86.js:448` | Road keeper and column bookkeeping. |
| 143 | `js/narrow28.js:593` | A dead hound leaves a dead patch (no hearing). |
| 115 | `js/playtools.js:506` | Stats. |
| 112 | `js/partner19.js:1228` | Shared XP: the partner gets 100%, or the full kill if the guest landed it. |
| 108 | `js/daily18.js:989` | Daily-run scoring. |
| 105 | `js/longnight17.js:1653` | A Long Night hollow is "stilled" and returns early. Moth and hound counts. |
| 57 | `js/spatial-audio.js:306` | Sets the acting foe for sound. |
| 14 | `js/upgrades.js:1837` | Death sound. |
| 12 | `js/anim.js:406` | **Returns if `e.dead` already** (the only double-kill guard). Spawns the death animation. |
| 11 | `js/party.js:420` | A companion's line 1.4 s after a boss dies (`setTimeout` and `Math.random`). |

The places that write enemy hp directly (there is no shared function): `game.js:758` (the swing), `arms12.js:244`
(bash), `kit12.js:385` (fire), `party.js:203` (companion), `rigging12.js:340` (chandelier), `upgrades.js:139` (composed
Songs), `gear114d.js:214`/`:230`, `partner19.js:510` (guest partner), `gear87.js:241`/`:261`.

Instant kills that skip hp altogether: the Song "Read the Name" (`game.js:791`), the Glass-Hand's "fist" on a bell
(`callings126.js:404`), and Sable's reading in the Whisper-Grove ambush (`grove.js:41`).

### 1.6 Related chains

- **`castSong(id)`**: base `game.js:767`. **32 wrappers**: 31 assignments plus the boots125 loop. In tag order: fp-hands:222, sidequests:838,
  parish:973 (sever blocks), dread:636, kit12:710 (silence), synod15:609, flume16:1282, deep16:1079 (underwater),
  prologue17:1099, sync19:1521 (guest), partner19:1278, playtools:514, narrow28:544, rite43:648, orla65:167, bell69:727,
  thread70:512, touches75:195, flume83:384, gear87:193 (voice −10%), gear87:287 (song duration ×1.34), anchorage94:573,
  pilgrim95:812, cliffs96:481, whitemile97:609, rift100:1110, tip113:518, boots125:815, callings126:836 (Cantor's
  under-murmur), phone131:121 (installed only when the phone layout is first built, at run time), gear114d:263 (hood ½ noise,
  jar −⅓ voice), valley180:1660.
- **`die(src)`**: 8 wrappers (upgrades:1840, screens:616, extras17:534, daily18:1006, partner19:1211 (a fall becomes
  "downed"), cutter68:528, souls91:345, air93:624).
- **`triggerBlock()`**: base `upgrades.js:281`. 1 wrapper: `rules88.js:42` refuses it below 1 fatigue.
- **`animWeaponPose`**: base `anim.js:113`. 1 wrapper: `feel88.js:106` (the drag label picks the arc).
- **`moveWithSlide`**: pathing.js:137.

---------------------------------------------------------------------------------------------------------------------

## 2. The path of one player blow

### 2.1 Melee, from input to hp

1. **Input** (mouse): `mousedown` stores the start (`game.js:2062`). The first click only captures the mouse and does not
   swing (`:2061`). While the button is held in pointer lock, mouse movement adds up as the drag (`:2083`).
   `mouseup` sets dx and dy, with a threshold of 12 canvas px (`:2069-2070`). `swingLabel` (`:2025`) turns them into
   one of five labels: `thrust` (length ≤12), `slash right/left` (|dx|>|dy|), `chop down` (dy>0) or `cut up`.
   **If `G.hintKind` is set and the label is `thrust`, the click uses (`interact()`) instead of striking** (`:2072`).
   Otherwise `attack(label)` runs (`:2073`).
   Touch, controller and phone are in §9.
2. **The wrappers**, outermost first: gear114d → boots125 → rift100 → whitemile97 → gear87(192) → gear87(250) →
   items87 → dryflume85 → mounts84 → lanes85 → partner19 → sync19 → prologue17 → deep16 → flume16 → props14 →
   rigging12 → arms12 → flourish11 → hud11 → sidequests → base. Of these, only arms12 changes the numbers the base
   uses. It does so by temporarily writing `WEAPONS[wid].dmg/.reach/.speed` (`arms12.js:166-175`). With the guard up
   and a shield usable, arms12 bashes instead (`:280`, §2.4).
3. **Base gate** (`game.js:718`): it refuses while `G.attack.t > 0` or `G.song.t > 0`. A glass arm under `glassLock` is refused (`:719`).
4. **Costs, paid on every swing whether it hits or not** (`:724-727`): the swing sound, `exposeDisguise`, and the cooldown
   `G.attack.t = G.attack.dur = w.speed` (seconds, counted down by dt at `:2366`). **Noise** `addNoise(w.noise)`
   (`:726`, clamped 0-10, `:318`). **Fatigue −1** (`:727`). Nothing checks fatigue, so you can swing at 0.
5. **Target** (`:729-740`): the nearest enemy (or, on law maps, a townsperson) that passes four checks. Distance
   ≤ `w.reach + e.radius` (radius 0.35 from `hydrate` `:177`). For melee, the height difference ≤ `MELEE_RISE` 0.7
   (`:300`, `:734`). Angle ≤ **0.55 rad** for melee (`:736`). A clear line of sight (`:738`). With no target: "finds
   nothing but air" (`:741`), and every cost is already paid.
6. **Hit roll**: `hitChance = 0.55 + Agility/250 + Luck/600 (+0.15 ranged)` (`:745`); **`Math.random() > hitChance` misses**
   (`:746`). Examples: Glass-Hand (Ag 45, Lu 40) 0.797; Corsair (65, 55) 0.902.
7. **Damage** (`:747-757`):
   `dmg = rndi(w.dmg[0], w.dmg[1]) + floor(Strength/25)`. Then, in order:
   - shot: ×2 against Cacophony; **0** against a Quiet or Hush-kin (`:748`)
   - iron against a Quiet ×1.5 (`:749`)
   - glass against Cacophony ×1.6, and +0.4 glass to the player (`:750`)
   - iron against Cacophony ×0.6, except bare hands (`:751`)
   - bronze: Cacophony ×1.35, Quiet ×0.5 (`:752`)
   - bolt: Quiet ×1.4, Cacophony ×0.5 (`:753`)
   - cleave against a core ×1.2 (`:754`)
   - armoured: blunt ×1.5, otherwise −3 (min 1) unless glass (`:755-756`)
   - coda bosses: `codaShield` gives 0 until the coda is sung (`coda.js:121-126`)
   Each step floors. **The drag direction changes nothing in the damage**: `DIR_MODS` (`upgrades.js:446-452`: thrust
   +12% hit, slash ×1.12, chop ×1.32 + stagger 0.35, cut ×1.18) is defined and **never read anywhere**. The label only
   changes the picture (§6) and the message text (`:762`).
8. **Apply** (`:758-763`): `e.hp -= dmg`. Flash for 90 ms, by `setTimeout` (wall clock). Hit sound, then the enemy's hurt
   sound. An idle, passive or investigating foe switches to chase with `alertT` 8. A message. At hp ≤ 0,
   `killEnemy(e, w.type === 'glass')`.
   **There is no crit, stagger, knockback or hit-reaction delay on an ordinary swing.** Damage lands the instant
   the mouse is released, at the start of the swing picture, not at its strike frame.
9. **Kill** (`game.js:630-648`, then the §1.5 wrappers): XP and a kill are counted. A glass kill of Cacophony gives +4 hp and
   +3 glass (`:639`, and death at glass 100). Then `dropLoot`: `Math.random` against `LOOT.chance + Luck/1000`, and
   `pickWeighted` (`:701-708`). Then boss-down hooks and `checkLevel`.
10. **After the base**, the wrappers again: hud11 numbers, flourish11 hit-stop if top-of-range, gear87 golem/flint bonus
    hp, lanes85 push, dryflume85 pull, gear114d `afterHit`, partner19 threat, deep16 slow ×1.6, gear87 swing ×0.9,
    props14 / rigging12 world props, sidequests tree.

Numbers on the player's side that the base reads: `w.speed` (the cooldown), `w.reach`, `w.dmg`, `w.noise`, `w.type`,
`w.blunt`, `w.cleave`, `w.ranged`, `w.ammo`. The weapon condition (`p.weapCond`, `upgrades.js:502`) and the enchantments
(`p.weapEnch`, `:579`) are stored and shown in the forge, but **never read by any fight code**. Nothing lowers condition.

### 2.2 A ranged shot

It is the same `attack()`. Only these differ:
- Ammo: refused at 0 with a message. Otherwise `p[w.ammo]--` and a bow or shot sound (`game.js:720-723`). items87 gives
  new ammo (stones, quarrels, harpoons, arrows) its own lines (`items87.js:569`).
- Target: **no height check** (`:734`). The cone is `0.14 + 0.25/max(1,d)` rad (`:736`), so 0.39 rad at 1 tile and 0.168 at 9.
  Line of sight is required. There is **no projectile**: the hit is instant, there is no travel time, and range has
  no effect beyond `reach`.
- With no target, no message (`:741`).
- Hit chance +0.15 (`:745`).
- Cooldown is `w.speed` (pistol 0.9, crossbow 1.1, throwknife 0.32). The "deck" set gives ×0.67 (`gear87.js:263`).
- Noise: pistol 4.5, crossbow 1.4 (`data.js:157,175`). Noise above 7 on a dangerous map spawns hounds at
  `dt × 0.35 × danger` per step (`game.js:334`).
- No ranged weapon while mounted (`mounts84.js:505`). No glass shot in the rift's halls (`rift100.js:1113`).

### 2.3 A Song (`castSong`, `game.js:767-794`)

1. Input: F1-F9 sing your N-th known Song (`game.js:2259`), N is Murmur (`:2253`), Tab opens the Song-book (`:2251`).
   Controller X is Murmur, D-pad up is Tending, D-pad down is Root (`upgrades.js:1711-1723`). Phone Sing (§9).
2. Wrappers: §1.6, 32 of them. Several refuse the Song: sever, silence, underwater, quiet patches, scenes.
3. The base refuses: an unknown id, while `G.song.t > 0` or `G.attack.t > 0` (`:768`), a Quiet within 4 tiles
   (`dist2 < 16`, `:770`), and `wildsSilenced()` (`G.mutedT`, `wilds.js:86`).
4. Murmur costs 0: `G.murmurT = 4`, noise +0.9 (`:772`, `data.js:208`). It raises the noise floor to 2.6 (`game.js:323`).
5. Other Songs: refused if voice < cost (`:773`). Noise ≥ 2.5 exposes a disguise (`:774`). Then voice −cost,
   `addNoise(noise)`, and a **0.7 s lockout** (`G.song.t`, which also blocks attacks) (`:775`).
   - **tending** (8 voice, noise 1.8): +14 hp (`:776`).
   - **root** (10, 2.6): `G.rootWard = 12` s. Cacophony that is not fearless flees within 3.5 (`:590-591`).
   - **fifth** (12, 3.6): every Cacophony within 10 tiles is stunned for [4.5, 2.5, 1.2, 0.5] s by `e.fifthN`. A boss
     with `fifthN > 0` is immune. **50% (`Math.random`) chance of a hound 2500 ms later by `setTimeout`, on wall-clock
     time** if the map is dangerous (`:782`).
   - **name** (6, 1.2): costs a fragment. **Kills** the nearest core within 4 tiles and 0.5 rad outright (`:784-792`).
   - Composed Songs go to `executeCustomSong` (`upgrades.js:105-160`): power from note × cadence × dynamics.
     shatter, sear and stun_core hit every enemy within 8.5 or 5.5 (`:133-143`). **Bug:** the range and cone
     tests compare `s.cadence` to `'aoe'` and `'cone'`, but `s.cadence` holds the cadence *id* (`unison/fifth/third/
     seventh/octave`, `:99`). So the cone test never fires, and only the `fifth` and `octave` ids get the 8.5 range.
     `ward` (`G.songWardAR`), `haste` (`G.hasteT`) and enemy `e.bleed` are written (`:119-141`) and **read by
     nothing**.
6. Voice regenerates at 0.08/s (`game.js:2373`).

### 2.4 Shield bash (`arms12.js`)

Triggers: the `.` key (`:483`), the touch Bash button (`:491`), or guard up + strike (`:280`). It needs a shield on the arm,
no swing in progress and fatigue ≥5. It costs 5 fatigue on a hit and 2 on a whiff. Cooldown is 2.2 s, or 0.9 s on a whiff.
Reach 1.35, cone 0.6, damage `rndi(1,3)` (**`Math.random`**). A light foe is knocked back 1 tile over 0.18 s and
stunned 0.8 s. A heavy foe (scale ≥1.15, hp ≥50, armoured or golem) is only stunned 0.45 s. A boss is not moved at all.
Noise 1.2. Hit-stop 60 ms. All numbers are at `:22-41`.

---------------------------------------------------------------------------------------------------------------------

## 3. The path of one enemy blow

### 3.1 The AI step (`game.js:563-624`)

- Dead or hidden: nothing happens. **Stunned**: `e.stun -= dt`, it flashes, and it does nothing else (`:566`). Passive: nothing (`:567`).
- Sight: distance < 7 × the weather factor, and line of sight (`:573`). Hearing: `1.5 + noise×(0.8, or 1.4 if noiseLure)`
  (`:574`). **idle → chase** if it can see you within 5, or hears you (guards need sight within 4) (`:580`). On that
  change: a shriek if the species has one, and the alert sound.
- Chase: `alertT` 8 while it sees you. It gives up after `alertT ≤ 0` and a distance > 9 (`:586-587`). Then
  `enemyExtra` for mimic, summon, horn, grapnel, dirge and wilds (`:589`). Fear of glass or Root makes Cacophony back
  off (`:590-591`).
- Out of reach (`dist > d.reach`) or out of level: it moves at `speed`. A golem cooling down moves at ×0.3.
  `slowed` gives ×0.6. If blocked, it sidesteps left or right on a **`Math.random`** (`:600`).
- **In reach**: `e.cool -= dt` (`:603`). The cooldown **only counts while in reach**. At `cool ≤ 0` the blow resolves
  **at once** and the cooldown resets to **golem 2.2 s / Cacophony 1.1 s / all others 1.5 s** (`:605`). No species
  sets its own cooldown. **`hydrate` sets `e.cool = 0` (`:178`), so the first blow after a foe reaches you lands on that
  very step, with no wind-up.**
- The roll: `dodge = Agility/400 + 0.08 (Corsair only) + AR × (0.003 against Cacophony, 0.008 otherwise)` (`:608`).
  **`Math.random() > dodge` hits** (`:609`). Damage `rndi(dmg)` (`:610`). Soak
  `floor(AR / (9 Cacophony | 4 others) × (0.6 + 0.4×Math.random()))`, minimum 1 dmg (`:611-612`). Press: `glassLock` 8 if
  glassed (`:613`). Then `damagePlayer(dmg, d.name)` (`:615`). After it: chord 45% (`:616`), and on-hit effects (§3.3).
  On a miss there is a message. If AR ≥ 6, one more **`Math.random`** picks its wording (`:618`).
  Cacophony adds noise +0.8 per attempt, hit or miss (`:620`).

### 3.2 Block and parry (`guard.js`, `upgrades.js:281-288`, `rules88.js`)

- `triggerBlock()`: refused out of play, while dead, while `parryCool > 0`, or below 1 fatigue (rules88). It sets
  `blocking = true`, **`parryWindow = 0.28 s` (0.40 with the parry perk)**, and **`parryCool = 0.55 s`**
  (`upgrades.js:283-286`). Both tick down by dt in `guard.js:44-46`. The guard drops when the cool reaches 0. The guard is up
  for 0.55 s per press, never longer.
- In `damagePlayer` (guard, `:29-37`): if the blow comes from inside an enemy's step (`inMelee`, which excludes
  `def.crossbow`), the guard is up, and play is on: **parry inside the window → no damage at all**, and a swing sound. After the window, a
  **block**: `max(1, round(dmg × 0.5))`, ×0.33 with a usable shield, ×0.45 when dual-wielding (arms12 ×0.9 first).
- Fatigue (rules88): parry −1, block −(3 + round(dmg×0.25)). Nothing with the full kite set.
- Presentation: hit-stop 65 ms (flourish11), sparks (motion10), shield jolt and marks (feel88), numbers (hud11).
- **The parry perk's description ("restores 8 Fatigue and stuns for 2.5s", `upgrades.js:324`) is not implemented.**
  Only the window is widened.
- A grapnel's 2 damage (`coda.js:100`) is called inside the step with no crossbow flag, so it can be parried. Outrider bolts
  (`wilds.js:52`) cannot be blocked. Long Night foes strike from `foeTick`, outside `enemyUpdate`, so they cannot be blocked.

### 3.3 Statuses an enemy blow can put on you

| status | from | numbers | file |
|---|---|---|---|
| web (speed ×0.55) | `web` (weaverling 40%, weaver 60%) | `G.webT = 2.6` s | `grove.js:332`, `game.js:2304` |
| forget (voice −8) | `forget` (Pressman) 35% | | `grove.js:335-338` |
| glass-lock (glass arm refused) | press 8 s, chord 4 s, toll 3 s (glassed only) | | `game.js:613`, `grove.js:140`, `coda.js:116` |
| knock-back (camera moved) | chord (45%), toll (40%), grapnel (pull) | 1.3/1.2/1.6 tiles max | `grove.js:136-141`, `coda.js:94-104,111-119` |
| muted (no Songs) | `mute` 50% → 5 s; Deacon aura 0.4 s refreshed within 6 tiles | `G.mutedT` | `wilds.js:76-80,64-66` |
| voice drain | moth −3 per hit; dirge −2.4/s within 3.2 | | `wilds.js:81-84`, `coda.js:105-109` |
| sever (no Songs but Murmur) | fret-crawler | 20 s | `parish.js:32,790-792,973` |
| bleed | briar-sprite: +4 bleed (cap 8), fatigue −6 | 0.5 hp/s, floor 1 hp | `flume16.js:18-29,70,992-998` |
| despair (fatigue drain) | being near a Mire-drone, Options-gated | up to −6 fatigue/s within 7 | `parish.js:805-861` |
| noise | Cacophony attempt +0.8, shriek +3, chord/toll +1.5 | | `game.js:620`, `grove.js:328` |

Statuses that exist only as fields: `UPG.status.deaf/hushed/fear` (`upgrades.js:38`) are only ever cleared, never set.

### 3.4 Poses and timings

The **CPU sprite poses** are `''` (idle), `_w1`/`_w2` (walk), `_a1` (wind-up), `_a2` (strike), chosen in
`animCreature` (`anim.js:187-227`) on every *render* frame:
- `_a1` shows when chasing, not stunned, the camera is within `reach + 0.35`, and **`e.cool < 0.38`** (`anim.js:219`).
  It is **presentation only**: it reads the AI's cooldown. The 0.38 constant appears again in `sync19.js:446` for the guest.
- `_a2`: when the cooldown jumps up by more than 0.3 (a blow happened), `e._atk = 0.42`; `e._strike ≥ 0.32` (`:179`, `:196`, `:218`).
- Walk frames follow `e._phase` from smoothed speed (`:167`, `:224-225`). Quadrupeds alternate `_w1`/`_w2`. Others use `_w1,∅,_w2,∅`.
- Flinch: `e._hurt = 0.3` on any hp drop (`:232`). enemy-fx swaps in a recoil frame (`enemy-fx.js:1-8`).
- telegraphs: Pressman and Deacon raise their arms (`_a1`) and glow for **0.6 s** before the original step runs
  (`telegraphs.js:27`, `:137-142`). Stepping out of reach dodges it.
- Long Night foes (`longnight17.js:810-880`) have their **own AI**, with a real wind-up: hollow 0.9 s, hound 0.5 s
  (`B.FOE` `:86-87`). The blow lands only if you are still within `reach + 0.45` when it ends, and they use their own seeded
  stream `R.rng()` (`:876`).

**Clocks:**
- **dt (sim steps)**: `e.cool`, `e.stun`, `alertT`, `wanderT`, `G.attack.t`, `G.song.t`, `parryWindow`/`parryCool`, bash
  timers, telegraph cast and entrance, `webT`, `mutedT`, `glassLock`, `rootWard`, Long Night wind-ups, partner timers.
- **Render frames / wall clock (`performance.now`)**: every pose and animation in `anim.js` (`animFrame` `:385` uses
  `performance.now`, so `_atk`, `_strike`, `_hurt` and the walk phase run on real time). Controller polling (`upgrades.js:1630-1632`
  `gdt` from `performance.now`). Phone hold-to-block re-triggers once per rendered frame (`phone131.js:237`, from
  `controlsTick`). Ambient particles.
- **Wall clock with an effect on play**: `game.js:782` hound `setTimeout(spawnHound, 2500)`. `grove.js:93`
  `setTimeout(spawnPack, 1500)`. The hit flash `setTimeout(…, 90)` (`game.js:758`, `arms12.js:244`, `gear114d.js:214`,
  `partner19.js:510`, `upgrades.js:139`), which is sent to a co-op guest as bit 8. The touch tap is a strike only if it is
  < 300 ms (`game.js:2144`). The mouse wheel throttle is 180 ms (`:2094`). The phone long-press opens the Song-book after 450 ms. The co-op
  snapshot clock (`sync19.js:749`, `now()`). Message throttles: `grove.js:329` and `coda.js:124` (performance.now),
  `rules88.js:167`.
- **Counted frames**: none decide a hit. look10 links a mark to a Song if it falls within 3 render frames (`look10.js:274`).

---------------------------------------------------------------------------------------------------------------------

## 4. Randomness

All gameplay randomness is the shared `Math.random`, through `rnd`/`rndi` (`game.js:8-9`).

**One player swing, in order:** hit roll (`game.js:746`), then damage `rndi` (`:747`). This makes 2 draws, or 1 on a miss and 0 when nothing is in
reach. On a kill: `dropLoot` chance (`:704`), then if it passes `pickWeighted` (`:701`) and 2 draws per placement try, up to 8
(`:706`). A boss kill with a companion present adds one later draw in a `setTimeout` (`party.js:422`). Bash: 1 `rndi` (`arms12.js:243`).
gear114d bell mouth: 1 `rndi` per foe (`:214`). A composed Song uses no draws in its hits.

**One enemy step, in order:**
- idle wander: `rnd` ×2 when `wanderT ≤ 0` (`game.js:581`)
- blocked chase: 1 sidestep draw (`:600`)
- `enemyExtra`: mimic `rnd`+`rndi` (`grove.js:351`), summon `rnd` per try and `hydrate`, grapnel `rnd`, crossbow
  `rnd` + roll + `rndi` (`wilds.js:48-52`)
- the blow: dodge roll (`:609`), then on a hit `rndi` dmg (`:610`) and soak (`:611`), chord (`:616`), web (`grove.js:332`), toll
  (`coda.js:112`), mute (`wilds.js:77`), forget (`grove.js:335`)
- on a miss with AR ≥ 6: one wording draw (`:618`)
- outer damagePlayer wrapper gear114d: the Breastplate's 1/3 draw on a "shot" source (`gear114d.js:282`)
- `hydrate` of a core enemy draws a name (`game.js:178`), so every summon, hound or follow spawn of a core type
  shifts the stream. roads86 avoids this on purpose (`roads86.js:222`)

**Other draws on the gameplay stream every step or frame:** hound spawning while loud (`game.js:334`), `spawnHound`
`rnd` ×2 per try (`:340`). NPC wander (`:2386`, `:2391`). Weather and ambient (`upgrades.js:1503-1546`). **The render-time
ambient particles** (`anim.js:355-358`, called from `Engine.render` via `anim.js:418`): on maps with `PART_STYLE`
(clearing, whispergrove, mausoleum, catacombs, belfry, cloister, malting, wickhouse) a live session's fight rolls depend
on how many frames were drawn. `audio.js:10` has its own stream seeded from `Date.now` (sound only).

**Seeded streams already in the code:**
- `partner19` `S.rng` (seed passed to `join`; swapped in as `Math.random` during `asPartner`, `partner19.js:376-386`)
- `longnight17` `R.rng` (`:876`)
- `air93` `roll` (Math.random, injectable by tests, `:193`, `:648`)
- private xorshift streams (presentation): flourish11 `:38`, look10 `:56`, enemy-fx `:50`, kit12 `:83`, air11 `:46`,
  folk14 `:92`, dread `:112`, motion10 `:44`, hunters13 `:98`, firesmoke `:44`
- `mulberry32` (`maps.js:6`) for map building
- modules that **temporarily replace `Math.random`** with an LCG and put it back: body21 `early` (`:1373-1377`, so the early
  drawHUD takes nothing from the stream), battery147 `:271`, canopy146 `:383`, homes149 `:155`, housing151 `:241`,
  cordon146 `:255`, partner19 `withRng` `:386`. If any of these throws between the swap and the `finally`, or nests, the stream is broken.

**How `test/partner19.test.js` records and compares a single-player trace** (`:562-605`): the page is booted with a
seeded `Math.random` (`:32`) and rAF is disabled (`:52`). All three pages restore one base save. `performance.now` and
`Date.now` are pinned (`:572`). Three enemies are spawned (legionnaire, hound, proctor). Then for 360 steps: re-seed (`__seed(7000+i)`
resets the call counter `__rc`), set keys, `update(1/30)`, every 12th step aim and `attack('slash right')`. Every 30th step a row is recorded:
camera x/y, player hp/xp, **`__rc` (the RNG calls that step)**, and each enemy's hp/dead/state/x/y. Rows, save and frame hash
are compared with a page where `js/partner19.js` is blocked.

**What would break such a trace:**
- any added, removed or reordered `Math.random` call in update or attack, because the count `__rc` is compared
- any change to the wrapper order that changes rolls or hp
- flourish11 hit-stop: on by default, and it skips whole updates after a "crit". Changing the crit rule changes positions
- arms12's catalogue mutation
- wall-clock work: the timeouts above do not run inside the synchronous trace but do in play
- the trace uses `update(1/30)` directly while play uses 1/60 steps, so dt-sensitive outcomes differ between trace and play
- attacks driven by input events, which arrive between frames in play. A recorded fight needs an input log stamped with sim steps
- the shared stream being drawn by render particles (above) when the frame is rendered

---------------------------------------------------------------------------------------------------------------------

## 5. Every species: **42 entries in `ENEMIES`**

There are 26 in `data.js` (`:216-232`, `:634`, `:811`, `:884`, `:1070`, `:1125`) and 16 added by modules. `mods.js:502` can add more from user mods,
and there are none by default. The attack cooldown is the same for everyone: golem 2.2, Cacophony 1.1, others 1.5 (`game.js:605`), except Long Night foes.
"reach" is the enemy's strike distance from its centre to the camera.

| id | name | hp | dmg | speed | reach | xp | flags / behaviour | module giving the behaviour |
|---|---|---|---|---|---|---|---|---|
| hound | Cacophony Hound | 18 | 3-7 | 2.3 | 1.0 | 12 | cacophony, noiseLure | game.js (fear of glass/root, shot ×2); hunters13 scent trail; narrow28 dead patch on death; gear87 drove set |
| legionnaire | Carillon Legionnaire | 34 | 4-9 | 1.1 | 1.2 | 25 | core (named) | game.js Read the Name; callings126 Glass-Hand drink/kill (`:390-410`); callings127 Clerk stamp |
| golem | Steam Golem | 52 | 8-16 | 0.9 | 1.4 | 60 | armored | game.js cool 2.2, ×0.3 speed while cooling (`:596`); gear87 Corps +30%; kit12 ¼ fire |
| proctor | Catalogue Proctor | 22 | 3-6 | 1.5 | 1.1 | 20 | press, core | game.js glass-lock 8 s; callings126 press card |
| mites | Cacophony Swarm | 10 | 1-3 | 1.8 | 0.9 | 8 | cacophony | enemy-fx burst |
| wearer | The Wearer | 90 | 6-14 | 1.6 | 1.3 | 150 | cacophony, boss | game.js learns the fifth (`:780`) |
| quiet | A Quiet | 40 | 4-9 | 1.0 | 1.1 | 40 | quiet | game.js shot 0 / iron ×1.5, no Songs within 4; narrow28 lantern; howe79 keeper (hp 110, 7-13) |
| aegis | The Aegis Sentinel | 120 | 6-12 | 1.0 | 1.45 | 120 | armored, chord | grove.js chordBlast 45% |
| weaverling | Weaverling | 14 | 2-5 | 2.1 | 0.9 | 12 | cacophony, noiseLure, web | grove.js web 40% |
| drowned | Drowned Hollow | 26 | 3-8 | 1.4 | 1.0 | 22 | cacophony, shriek | grove.js shriek (noise +3); rigging12 drowned XP ½ |
| pressman | Pressman Mallow | 80 | 6-12 | 1.2 | 1.25 | 90 | press, forget, armored | telegraphs 0.6 s cast; grove.js forget 35% |
| weaver | The Phantom Weaver | 150 | 7-14 | 1.3 | 1.5 | 220 | cacophony, fearless, mimic, summon weaverling, web | grove.js `enemyExtra` (summon every 9-13 s, max 4) |
| horn | Office Listening-Horn | 34 | 0-0 | 0 | 0.01 | 30 | horn, noiseLure, armored | coda.js alarm every 5 s |
| marine | Cutter-Man | 30 | 3-7 | 1.5 | 1.1 | 26 | core, grapnel | coda.js grapnel (2.6-7.5 tiles, every 6-9 s, 2 dmg) |
| bosun | Bosun Teller | 64 | 5-10 | 1.4 | 1.2 | 70 | core, grapnel, armored | coda.js |
| dirge | Dirge | 24 | 2-6 | 1.0 | 1.0 | 24 | cacophony, dirge | coda.js voice drain |
| warden | Chord-Warden | 62 | 6-12 | 0.8 | 1.3 | 60 | armored, toll | coda.js toll 40% |
| requiem | The Unended Office | 170 | 7-15 | 1.25 | 1.5 | 260 | cacophony, fearless, coda, mimic | coda.js shield; enemy-fx cracks at ½ hp (visual) |
| wearer_coda | The Wearer | 140 | 7-15 | 1.5 | 1.4 | 260 | cacophony, fearless, coda, mimic | coda.js shield / ring |
| broodmother | The Brood-Mother | 96 | 5-11 | 1.1 | 1.3 | 120 | cacophony, fearless, web, summon weaverling | grove.js; enemy-fx shedding (visual) |
| tongueless | Tongueless of the Quiet Faith | 30 | 4-9 | 1.5 | 1.1 | 26 | — | woken by the Deacon (`giftGuard`) |
| deacon | The Deacon of the Unrung Bell | 110 | 6-12 | 1.2 | 1.2 | 140 | wilds, deaconAura, wildsBoss | wilds.js aura; telegraphs 0.6 s |
| outrider | Office Outrider | 30 | 3-7 | 1.4 | 1.1 | 30 | core, wilds, crossbow (ranged) | wilds.js bolts 4-8 every 3.0-4.2 s at 2.2-8.5 tiles |
| hushwarden | Office Hushwarden | 48 | 5-10 | 1.0 | 1.3 | 40 | core, armored, mute | wilds.js mute 50%; hunters13 wave |
| hushmoth | Hush-Moths | 12 | 1-3 | 1.9 | 0.9 | 10 | hushkin, moth | wilds.js voice −3 |
| captain | Outrider-Captain Hal Brennick | 130 | 6-13 | 1.3 | 1.25 | 160 | core, wilds, rally (calls allies), wildsBoss | wilds.js rally every 7 s |
| miredrone | Mire-drone | 30 | 3-7 | 0.75 | 1.25 | 26 | drone (despair) | parish.js; dryflume85 keeper (hp 150, 7-14); roads86 "bell" keeper (160, 7-14) |
| fretcrawler | Fret-crawler | 20 | 3-6 | 2.05 | 1.0 | 30 | sever, ambush | parish.js; antler85 keeper (130, 6-12) |
| briarsprite | (flume16 TX) | 7 | 1-2 | 2.4 | 0.8 | 8 | briar (bleed) | flume16.js; roads86 "queen" keeper (110, 5-11) |
| p22_woolwight | Woolwight | 72 | 7-15 | 1.75 | 1.35 | 95 | woolwight | hanger22; rules88 barrow set stops following |
| p22_lambkin | (hanger22) | 12 | 2-5 | 2.3 | 0.9 | 10 | — | hanger22 |
| p22_oldfleece | (hanger22) | 230 | 10-20 | 1.2 | 1.7 | 420 | boss, woolwight | hanger22 |
| p17n_hollow | A Hollow | 8 | 1-2 | 0.95 | 0.95 | 5 | own AI: wind 0.9, cool 2.4, slowed ×0.4 in lamplight, voice −3 | longnight17 |
| p17n_hound | Cacophony Hound | 14 | 2-5 | 2.15 | 1.0 | 9 | cacophony, noiseLure; own AI: wind 0.5, cool 1.5 | longnight17 |
| p17n_moth | Pale Moth | 10 | 0-0 | 1.7 | 0.6 | 4 | hushkin, moth; drinks lamps | longnight17 |
| p94_nineteen | (keeper) | 190 | 7-13 | 1.15 | 1.5 | 280 | — | anchorage94 |
| p95_sant | (keeper) | 200 | 7-13 | 1.3 | 1.7 | 300 | — | pilgrim95 |
| p95_flambeau | (pilgrim95) | 46 | 4-9 | 1.5 | 1.3 | 42 | — | pilgrim95 |
| p92_lamplighter | (keeper) | 170 | 6-12 | 1.2 | 1.35 | 260 | — | heights92 |
| p92_bleachhound | (heights92) | 22 | 3-8 | 2.4 | 1.0 | 16 | cacophony, noiseLure | heights92 |
| p100_stray | (rift100) | 900 | 5-11 | 1.0 | 1.3 | 0 | — | rift100 |
| p96c_remnant | (cliffs96) | 99999 | DMG | 0 | 0 | 0 | cannot die (`killEnemy` override) | cliffs96 `:483` |

Other per-entity overrides that replace `e.def` on a single foe: roads86 keepers `hiss` (hound 120 hp), `dog` (hound 110), `queen`,
and `bell` (`roads86.js:219,328-332`). daily18 elites have hp ×1.5 (`daily18.js:1016`). The arena from wave 3 on is elite with hp ×1.25
(`upgrades.js:795`). The procedural-dungeon `elite` is a **tint and title only** (`upgrades.js:681`). Co-op scales every
foe by hp ×1.6 (bosses ×1.8) and damage ×1.1 (`partner19.js:85-87`).

**There is no weak point, boss phase (except coda shields and visual cracks), morale or surrender anywhere.** The header
of `upgrades.js:7-10,215-221` promises them. "Flees" exists only as Cacophony fear of glass or root, kit12 fire, narrow28 rout,
and Root-warded hounds.

---------------------------------------------------------------------------------------------------------------------

## 6. Every weapon: **57**

Types: iron, glass, bronze, shot, bolt, and from gear114d: song, tile. The base `attack()` only knows the first five, so
**song and tile get no material rule**. 2H means `twoHanded`, which arms12 counts (×1.12 dmg, +0.12 reach, ×1.1 time, +1 fatigue,
stows the shield). Off-hand candidates are `knife, sword, sable_dagger, p12_dirk` (`arms12.js:47`). Data columns: dmg | reach | speed(s) | noise | type.

| id | name | dmg | reach | speed | noise | type | notes (file) |
|---|---|---|---|---|---|---|---|
| sword | Short Sword | 4-10 | 1.4 | 0.42 | 1.6 | iron | data.js:152 |
| glass | Glass Arm | 7-16 | 1.3 | 0.55 | 1.2 | glass | innate (Glass-Hand) |
| pistol | Glass-Shot Pistol | 9-18 | 9 | 0.9 | 4.5 | shot | ranged, pellets |
| hands | Bare Hands | 1-3 | 1.1 | 0.4 | 1.0 | iron | innate |
| knife | Carder's Knife | 2-7 | 1.1 | 0.28 | 0.7 | iron | |
| longsword | Synod Longsword | 6-13 | 1.65 | 0.55 | 1.9 | iron | |
| axe | Boarding Axe | 7-15 | 1.35 | 0.62 | 2.1 | iron | cleave |
| mace | Bell-Bronze Mace | 5-12 | 1.3 | 0.55 | 2.8 | bronze | blunt |
| spear | Tuning-Fork Spear | 5-11 | 2.1 | 0.6 | 1.8 | bronze | 2H |
| maul | Cinderhold Steam-Maul | 12-24 | 1.5 | 1.0 | 3.4 | iron | blunt, 2H |
| crossbow | Rust Coast Crossbow | 8-16 | 10 | 1.1 | 1.4 | bolt | ranged, bolts, 2H |
| tollhammer | Sexton's Toll-Hammer | 7-15 | 1.35 | 0.6 | 3.0 | bronze | blunt (data.js:900) |
| throwknife | Throwing Knives | 5-11 | 7.5 | 0.32 | 0.5 | iron | ranged, tknives (upgrades.js:226) |
| tobin_blade | Tobin's Tuning-Blade | 9-17 | 1.65 | 0.44 | 1.2 | bronze | rare |
| vesper_hook | Vesper's Boarding Axe | 10-19 | 1.45 | 0.52 | 1.8 | iron | cleave |
| sable_dagger | Sable's Ivory Nib-Knife | 6-13 | 1.25 | 0.25 | 0.4 | glass | "devastating from behind" in the description, but **no backstab rule exists** |
| p12_greatmaul | Quarry Great-Maul | 14-28 | 1.6 | 1.2 | 3.8 | iron | blunt, 2H (arms12.js:53) |
| p12_glassblade | Long Glass-Edged Blade | 10-20 | 1.9 | 0.82 | 1.4 | glass | 2H |
| p12_bellglaive | Bell-Bronze Glaive | 8-15 | 2.2 | 0.78 | 2.2 | bronze | 2H |
| p12_dirk | Reed-Guard Dirk | 3-8 | 1.15 | 0.30 | 0.8 | iron | off hand |
| p22_crook | Farrant's Crook | 6-13 | 2.2 | 0.6 | 1.0 | iron | blunt, 2H (hanger22) |
| p22_shears | (hanger22) | 4-9 | 1.1 | 0.26 | 0.6 | iron | |
| p22_leafblade | (hanger22) | 6-14 | 1.45 | 0.46 | 1.5 | bronze | |
| p87_sledge | Night-Shift Sledge | 6-13 | 1.25 | 0.62 | 2.4 | iron | blunt (items87) |
| p87_feltsling | Felted Sling | 4-9 | 8 | 0.85 | 0.4 | iron | blunt, ranged, stones |
| p87_sling | Shepherd's Sling | 5-11 | 9 | 0.9 | 1.0 | iron | blunt, ranged, stones |
| p87_carbine | Office Carbine | 12-22 | 12 | 1.3 | 5.2 | shot | ranged, pellets, 2H |
| p87_handbow | Works Hand-Crossbow | 6-12 | 8 | 1.0 | 1.1 | bolt | ranged, quarrels |
| p87_harpoon | Harpoon Gun | 14-26 | 9 | 1.8 | 3.0 | bolt | ranged, harpoons, 2H |
| p87_hornbow | Hornbow | 7-15 | 13 | 1.05 | 0.8 | bolt | ranged, arrows, 2H |
| p114g_lsword | (gear114d) | 5-11 | 1.45 | 0.5 | 0.6 | iron | |
| p114g_jar | Listening-Jar | 3-8 | 1.6 | 0.5 | 0.8 | song | sung, voice 1/swing |
| p114g_ecarbine | | 8-15 | 11 | 0.75 | 4.0 | shot | ranged, 2H |
| p114g_mallet | | 4-9 | 1.2 | 0.42 | 0.7 | iron | blunt |
| p114g_pole | | 6-13 | 1.9 | 0.62 | 0.9 | iron | blunt, 2H |
| p114g_driver | | 8-16 | 1.4 | 0.75 | 2.2 | iron | blunt, 2H |
| p114g_tile | | 5-11 | 1.3 | 0.5 | 1.0 | tile | |
| p114g_bell | | 3-7 | 7 | 1.0 | 5 | song | sung, voice 4, AoE mouth (stun 3) |
| p114g_rcarbine | | 10-20 | 13 | 1.0 | 5 | shot | ranged, 2H; bayonet 5-11/1.6/0.6 within 1.6 |
| p114g_bar | Crate-Bar | 4-10 | 1.3 | 0.45 | 1.0 | iron | blunt; levers locks |
| p114g_rammer | | 7-15 | 2.1 | 0.7 | 1.8 | iron | blunt, 2H |
| p114g_maul | | 8-17 | 1.45 | 0.8 | 2.6 | bronze | blunt, 2H |
| p85_pick | Antler Pick | 6-13 | 1.3 | 0.6 | 1.2 | iron | blunt (antler85.js:60) |
| p85_knife | Floorstone Knife | 3-9 | 1.1 | 0.24 | 0.3 | glass | |
| p85_hook | Lengthsman's Hook | 4-10 | 2.3 | 0.6 | 1.1 | iron | 2H, pulls (dryflume85.js:76) |
| p85_bough | Fallen Iron-Bough | 6-14 | 1.45 | 0.62 | 1.6 | iron | blunt (grove85.js:58) |
| p85_pole | Punt-Pole | 3-9 | 2.5 | 0.62 | 1.0 | iron | blunt, 2H, pushes (lanes85.js:85) |
| p98_ridge | Ridge-Flint | 5-12 | 1.15 | 0.48 | 0.6 | iron | keepers98.js:30 |
| p98_beamkey | Beam-Key | 6-12 | 1.25 | 0.56 | 1.3 | iron | blunt |
| p94_lever | Brake-Lever | 5-11 | 1.9 | 0.62 | 1.1 | iron | blunt, 2H (anchorage94.js:301) |
| p95_stave | The Dark Stave | 6-12 | 2.0 | 0.66 | 1.0 | iron | blunt, 2H (pilgrim95.js:401) |
| p92_clothpole | Scavenger's Cloth-Pole | 2-7 | 2.4 | 0.7 | 0.7 | iron | blunt, 2H (heights92.js:466) |
| p100_spike | Cable-Spike | 3-7 | 1.2 | 1.25 | 0.9 | iron | rift100.js:616 |
| p100_mallet | Magazine Mallet | 4-10 | 1.3 | 0.95 | 0.9 | bronze | blunt |
| p113_sprag | (tip113) | 4-10 | 1.3 | 0.88 | 1.0 | iron | blunt (tip113.js:238) |
| p97_hook | The Tallyman's Hook | 4-9 | 2.3 | 0.75 | 0.8 | iron | 2H (whitemile97.js:331) |
| p79_staff | Old Cantor's Staff | 6-14 | 2.0 | 0.5 | 0.6 | iron | blunt, 2H (howe79.js:58) |

**How the first-person swing is drawn:**
- `game.js:2424-2441` draws the weapon picture. During `G.attack.t` it takes the pose from `animWeaponPose(w, 1 − t/dur,
  dirLabel)` (`anim.js:113-131`). This is **5 keyframes** at times 0, .24, .48, .74, 1, smoothstepped, in four families:
  ranged, thrust, overhead and sweep. `slash right` mirrors the sweep. Knives, spears, hands and the glass arm always thrust.
- `feel88.js:106-123` makes the drag label pick the family: a thrust is a thrust, chop is overhead, and slashes are sweeps that follow
  the drag. `cut up` gets its own 5-key `RISING` track (`:102`).
- arms12 draws the off-hand weapon mirrored at 0.42 scale (`:395-409`) and the shield thrust out and back (`:411-425`).
- flourish11 draws the trail at progress .16-.92 for melee with speed ≤0.65 (`:183-200`).
- feel88 adds weight lag and dip (`:26-49`).
- The pictures: painted weapons from `fp87.js`, falling back to the shared art in `body21.js`. Hands are `pixelhands110.js`. Draw/holster is
  `fp-hands.js` (0.15 s lower + 0.2 s raise, cancelled by any attack, `:24`). Song hands come from fp-hands.
- The picture is driven by the cooldown clock, while the damage was already dealt at progress 0.

---------------------------------------------------------------------------------------------------------------------

## 7. The six callings: every place fight code branches on the calling

| where | what | calling |
|---|---|---|
| `data.js:10-65` (`CLASSES`) | starting hp (30/20/25/18/26/36), voice, `glass` (Glass-Hand only), weapons, Songs, pellets, attributes. Attributes feed hit (Ag, Lu), damage (Str), dodge (Ag) | all |
| `game.js:608` | **+0.08 dodge** | corsair |
| `game.js:590`, `grove.js:140`, `coda.js:116`, `game.js:613` | `p.glassed`: Cacophony flees you (glass fear); glass-lock from press/chord/toll | blade (`glass: true`) |
| `game.js:750`, `:639`, `:763` | glass arm: +0.4 glass a hit, kill heals +4 and +3 glass, death at 100 | blade |
| `upgrades.js:366-371` | skill bonuses (Blade, Blunt, Firearms…). **The skills do not enter the hit or damage formulas** | all |
| `gear87.js:189` (`KITS`) | starting kit and throwing knives | per calling |
| `gear114d.js:195` | `callingOf` picks a per-calling variant of the Phase 114 gear | per calling (falls back to corsair) |
| `callings126.js:368-415` | Glass-Hand at a Legionnaire within 1.3 (not a boss, and **no check that it is chasing**): E opens a card: kill it (`killEnemy`) or stun it 3 s. A proctor sets glass-lock 8 | blade |
| `callings126.js:572-603, 836-849` | Cantor: the under-murmur (Murmur noise held under the floor), companion hum | cantor |
| `callings126.js:749-800` | Corsair: the chain slip on the airship | corsair |
| `callings127.js:123-150` | Clerk: copy a Legionnaire's name (only when not chasing) | archivist |
| `callings127.js:233-270` | Quarry-Hand carry. Dropped if you are hit, swinging or loud (`:256`) | quarry |
| `callings127b.js:237-281` | Penitent's lid and tail | penitent |
| `callings127b.js:291` | pump effort ×0.6 | quarry |
| `data.js:544, 741` | dialogue only | archivist |

---------------------------------------------------------------------------------------------------------------------

## 8. Co-op (`js/net19.js` transport, `js/sync19.js`, `js/partner19.js`)

- **Host-authoritative** (`sync19.js:1-12`). The guest's page stops simulating (`update` → `guestUpdate`, `:1480`).
- **Guest → host:** `sync.in` inputs at **30 Hz**, one input per 1/30 s step (movement, facing, look, run, block, pose),
  batched 6 to a message, the host accepts up to 60 a second (`B.STEP`, `IN_BATCH`, `IN_RATE`). `sync.act` events are reliable, at most 12
  a second: a strike `{a:'atk', dir, w}` (`:1518`, an unknown label is sent as `thrust`), a Song, use, an item.
- **Host → guest:** `sync.snap` at **15 Hz** (`SNAP_MS` 66.7 ms, `:134`, sent from the wall clock, `:749`), as deltas
  against the last snapshot the guest acknowledged. Up to 64 changed entities within 28 tiles, at most 16 KB. Each entity is
  `"sid,x*32,y*32,bits,hp%,state,dir"`. The bits are 1 dead, 2 hidden, 4 solid, 8 flash, **16 striking, 32 winding up, 64 hurt**
  (`:57`, `poseBits` `:450-462`; wind-up is `cool < 0.38` and within reach + 0.35, `:443-448`). Also the host's figure, the guest's
  authoritative position, doors, flags (1 Hz), messages (at most 4 a second) and the partner's state.
- **The guest draws** the host's world **100 ms behind** (`INTERP_MS`), predicting its own movement and reconciling to the host. Enemy poses come
  from the bits (`:1460-1472` forces `_a1` from bit 32). The guest's own swing only animates locally.
- **The fight itself is the host's**: the guest is `PARTNER19`'s partner. `partnerAttack` (`partner19.js:478-512`)
  **re-implements the whole damage formula** with the partner's seeded stream. It skips every `attack` wrapper (no arms12 grips,
  no sets, no numbers). Enemies choose a target every 0.75 s with stickiness and threat (`:91-96`). An enemy step against the guest runs
  the base AI with the camera and `Math.random` swapped (`asPartner`). The partner's block is a flat ×0.5 for 0.6 s with no parry
  (`:102`, `:422`, `:596`). Revive: 3 s within 1.6 tiles, inside a 25 s window.

---------------------------------------------------------------------------------------------------------------------

## 9. Controls

**Keyboard and mouse** (`game.js`):
- **strike** = drag with the left button and release (`:2053-2074`). The label comes from the drag, threshold 12 px (`:2025`, `:2069`).
  **There is no strike key.**
- block **F** (`motion10.js:600-606`). The key is rebindable (`UPG.keybinds.block`, `upgrades.js:29`), but **it is bound only while
  motion10's "Parry sparks" is on** (`parryOn` `:59`). The Original preset turns that flag off (`presets.js:39`, `:102`).
- bash `.` (`arms12.js:483`)
- weapon 1-9 (`:2256`), wheel (`:2092-2095`, 180 ms throttle), HUD WEAPON button
- Murmur N (`:2253`), Songs F1-F9 (`:2259`), Song-book Tab
- right-drag looks; E/Space use
- throw panel O (kit12 throwables), body G, cover Y, purse P
- companion orders G and ability X (`party.js:428-431`). **G is also `openBody` (`game.js:2241`) and X is also pony and punt**
  (`mounts84`, `lanes85`). Both handlers fire.
- The movement keys in `UPG.keybinds` are not read by `update`, which reads fixed w/a/s/d (`game.js:2306-2310`).

**Controller** (`upgrades.js:1615-1725`, polled once per *rendered* frame through `controlsTick`):
- A use, **B `attack('swing')`** (a label the swing code does not know: the picture falls back to the weapon's own family),
  **RT `attack('thrust')`**, **LT held = `triggerBlock()` every frame** (so the guard re-arms every 0.55 s while held, `:1720`)
- X Murmur, Y Song-book or purse, LB/RB/D-pad left-right weapon, D-pad up Tending, D-pad down Root
- Back cover, L3 body, R3 throw, right stick X turns (`:1635`), right stick Y pitch (`r3d21.js:2289-2295`)
- **Left stick: `G.touch.fy = ay`** (`:1628`). `update` treats +fy as forward (`game.js:2305`), and the stick reports
  −1 when pushed up. Photo mode negates it (`playtools.js:303`). **Pushing the stick forward probably walks you backwards.**
  This comes from reading the code; check it on a real pad.

**Touch** (`game.js:2097-2163`):
- a tap on the right side of the view (< 10 px travel, < 300 ms) strikes `thrust`, or uses if something usable is under the
  crosshair (`:2144`)
- the STRIKE button: swipe to slash (6 px threshold), tap to thrust (`:2156`); Song opens the Song-book (`:2163`)
- the arms12 Bash button (`:488-491`)

**Phone layout (Phase 131, `phone131.js`):**
- Strike, **Block (held: `triggerBlock()` every rendered frame, `:114`, `:237`)**, Use, Sing (tap: the last Song again;
  hold 450 ms: the Song-book, `:118-120`, `:238`), all in an arc at the bottom right (`SPOT` `:166-167`)
- context buttons appear beside it (Bash, Body, Purse, Hook…); the tray holds Weapon, Lantern and Pony
- the bar's HUD buttons are hidden (`game.js:2288`, `:2464`)

---------------------------------------------------------------------------------------------------------------------

## 10. Access settings the fight effects check

- **Reduce motion** (`GFX.reduceMotion`; `GFX.reducedMotion` is an alias, `gfx.js:42-43`):
  - flourish11: no hit-stop (`:49`)
  - feel88: no weight or jolt (`:23`, `:46`)
  - arms12: the shield appears in place instead of thrusting (`:412`)
  - motion10: no parry shake (`:504`)
  - telegraphs: no sway (`:33`)
  - fp-feel: no shake or roll
  - creature-life: off (`:33`)
  - enemy-fx: jumps to the finished variant
  - hud11 (`:69`)
  - access.js dampens creature motion (`:499`)
  - **Hit-stop changes the simulation** (it skips update steps), so Reduce motion changes the timing of play, not only the picture.
- **No flashes** (`GFX.noFlash`):
  - access.js clears `e.flash` on every entity every frame (`:526`) and steadies lamp flicker (`:534`)
  - fp-feel skips the hurt, glass and song CSS flashes (`fp-feel.js:259`)
  - flourish11 dims the trail (`:42`, `:155`)
  - motion10 makes the sparks smaller and drops the hot heads (`:493-525`)
  - fp-hands glow uses `GFX.reduceFlash`, which access ties to No flashes
- **Fight marks** (`GFX.fightMarks`): look10 marks when you are hit (`:489`), and on hits and kills it diffs hp in a post hook (`:453-457`). Turning it off clears the marks (`:495`).
- **Damage numbers, enemy bars, hit marker, still tint** (`GFX.dmgNumbers/enemyBars/hitMarker/stillTint`): hud11 `:275-283`, `:302`, `:332-348`.
- **Hit-stop** and **Flourishes** each have their own switch (`flourish11.js:575-577`). **Parry sparks** (motion10) also gates the F key (§9).
  **Telegraphs** (`GFX.telegraphs`) gates the 0.6 s cast hold and the spawn grace: **gameplay** (`telegraphs.js:35`, `:118`).
  **Mire-drone despair**, an Options row (`parish.js:913`), gates a fatigue drain: **gameplay**.
- **Captions** (access.js `caption` `:483-493`, `CAP_KEYS` `:475`): swing, hit, hurt, shot, bow, glasshit, hound, golem,
  press, quiet and bell are captioned. **`enemy` (every foe's alert and attack sound, `game.js:580,614`) is not in the list**,
  so a foe winding up or striking has no caption. Captions are throttled to one per 900 ms per key on the wall clock.

---------------------------------------------------------------------------------------------------------------------

## 11. What looks wrong or fragile (ranked)

1. **The block key depends on a presentation setting.** F raises the guard only through motion10, and only when "Parry sparks" is
   on (`motion10.js:59,602`). The Original preset turns it off, and then the keyboard has no block. Controller LT and phone Block
   re-arm the guard every frame while held, so they parry every 0.55 s automatically, while keyboard users must tap.
   Three inputs, three rules.
2. **A blow is decided at the click, not at the strike.** Player damage resolves at swing start (`game.js:717-763`). An enemy's blow
   resolves on the step its cooldown ends, with no wind-up for its first blow (`hydrate` `e.cool = 0`, `:178`). The only
   wind-up anyone sees (`_a1`, `cool < 0.38`) is drawn from the AI's clock on the wall-clock animation loop, and the same constant is
   copied in sync19. The drag direction has no effect: `DIR_MODS` is dead code.
3. **Wrapper order decides outcomes.** 21 attack, 17 damagePlayer, 13 enemyUpdate, 117 update and 32 castSong layers.
   Examples:
   - hit-stop skips only the inner 72 update layers, so bash timers, knockback, partner, kit fires and follow keep running during a "freeze"
   - outer damagePlayer layers see the raw blow even when guard parries it: a parried briar still bleeds (`flume16.js:1296`),
     a parried blow still counts towards a pony throw (`mounts84.js:508`), `rigging12` still marks `lastHurt`
   - longnight17 decides death from the pre-guard damage
   - creature-life drops the inner return value
   - arms12 and gear114d write the shared `WEAPONS` catalogue for the length of a call
   - phone131 installs its castSong layer at run time, so its place in the chain is not its tag
4. **Seven wrappers find out what a blow did by diffing every enemy's hp**, and **11 places write `e.hp` directly** with no shared
   damage function. Bonus damage (gear87 `:261`, gear114d `:230`, the ring `:241`) bypasses numbers, partner threat and crit
   detection. The co-op partner (`partner19.js:478-512`) **duplicates the damage formula** and skips every wrapper.
5. **Wall-clock timing with effects on play.**
   - Fifth's hound comes 2.5 s later by `setTimeout` (`game.js:782`); the porch pack by `setTimeout` (`grove.js:93`).
   - The hit flash is cleared by `setTimeout` and is sent to the guest.
   - Animation poses run on `performance.now`.
   - Controller and phone guard re-arm per rendered frame.
   - The touch tap window is 300 ms.
   - The co-op snapshot clock.
6. **One shared `Math.random` stream for everything.** Render-time ambient particles draw from it (`anim.js:355-358`). So do message wording
   (`game.js:618`), name generation in `hydrate`, weather and ambient sound. Seven modules swap `Math.random` out and back. A
   recorded or replayable fight needs its own stream and an input log in sim steps.
7. **Rules that are promised or stored but never read:**
   - `DIR_MODS` (`upgrades.js:446`)
   - weapon condition and enchantments
   - Song ward AR, haste, enemy bleed
   - the parry perk's fatigue and stun
   - the surgeon perk's "critical hits cause Bleeding" (there are no crits)
   - `UPG.status.deaf/hushed/fear`
   - weak points, backstabs, morale, boss phases (promised in the `upgrades.js` header)
   - difficulty `narrow` does nothing (only `narrative` heals on level-up, `game.js:654`)
   - procedural-dungeon elites are a tint only
   - the skills do not enter the hit or damage formulas
8. **The custom Song target bug.** `s.cadence === 'aoe'` and `'cone'` can never match a cadence id (`upgrades.js:133-134`).
9. **Gameplay behind look switches.** Telegraphs (`GFX.telegraphs`) holds casts and makes new spawns inert for 1.5 s. Hit-stop
   freezes the world. The Mire-drone despair drains fatigue. Turning any of these off changes the fight itself.
10. **Inconsistent block coverage.** Grapnel damage can be parried, bolts cannot, Long Night blows cannot. Many harms skip
    `damagePlayer` entirely: falls, unwriting, fire patches in pilgrim95, heights92 and whitemile97, drowning in deep16, the
    anchorage94 throw, companion-on-companion harm in party.js. None of these show numbers, can be blocked, or get set bonuses.
11. **Controls.**
    - Controller left stick Y looks inverted (`upgrades.js:1628`).
    - The controller's B label `'swing'` is not a swing label.
    - G and X each do two things at once.
    - A click with no drag uses instead of striking whenever something usable is under the crosshair (`game.js:2072`).
12. **The trace test does not match play.** Its single-player trace steps at 1/30 while play steps at 1/60, and hit-stop is on in the trace. A change to the
    crit rule moves the recorded positions.
