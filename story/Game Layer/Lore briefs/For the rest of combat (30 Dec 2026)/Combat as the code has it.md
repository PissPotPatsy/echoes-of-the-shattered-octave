# The rest of combat: what is true in the code (30 Dec 2026)

Repo `/home/claude/wt/p229` at `7974544c`. Read only. **Nothing was run:** every claim is from reading; where only a run can settle it, it says so.
All paths are from the repo root. "The audit" is `army/POLISH/COMBAT_AUDIT_CODE.md` (13-14 Dec).
Two things are not in this worktree: the fight side of Kaelen and Lyra (`js/pair229.js` is a 4-line stub here; 300 lines, partly uncommitted, in `/home/claude/wt/p229c`), and the new hound painting (being painted again, Rulings of 30 Dec, 04:18).

---

## 0. The state of each item

| Item | State | In a line |
|---|---|---|
| C2 promises | **Mostly untouched** | Only the blow from behind, the parry stagger and three weak places were made true. The drag still changes nothing but the picture. Far more is promised than C2 lists (1.6) |
| C3 one guard | **Untouched** | The key still hangs on a look setting; pad and phone still parry by themselves |
| C4 one blow | **Untouched, and worse** | 15 damage writes in 12 files (the audit had 11); 15 modules now diff health around a blow (it had 7) |
| C5 tells | **Half** | 20 foes in `data.js` have their own acts and timed tells. The beasts have a wind-up with no sound and no words. There is no common language |
| C6 Timbre, Shatter | **Untouched** | Not in the fight. The only "timbre" in `js/` is the sound of instruments (`js/songcraft12.js:240`) |
| C7 Songs | **Half, by the side door** | Several foes now answer to Songs; the composed Songs still do plain damage |
| C8 callings | **Untouched in the fight** | One line of dodge for the Corsair, and the glass arm |
| C9 foes by the books | **Done for the people, not for the beasts** | |
| C10 motion | **Done for 26 foes and Kaelen; no four-legged or many-legged one** | |
| C11 look and sound | **Sound done, look not** | |
| C12 harness | **A film tool and loose scripts** | No bench in the repo. The film tool's default is the **old** fight |
| C13 roll out | **Switch gone; 24 suites still turn the new fight off** | |

---

## 1. C2: what the game promises, and what it does

### 1.1 The drag's direction

**Promised**
- `js/data.js:581` (How to play): "left-click to thrust · hold the button and move the mouse to slash or chop".
- `js/data.js:595`: "swipe across STRIKE to slash".
- `README.md:1495` "directional mouse swings"; `README.md:1543`.
- `ROADMAP.md:1523`, ticked as done: thrust "high accuracy, armor-piercing", slash "wide arc, bonus vs unarmored", chop and cut "high damage, bonus stagger, lower accuracy".
- So the player's own help promises only that the *motion* differs. The numbers are promised in the roadmap alone.

**Done**
- `swingLabel` makes the five labels (`js/game.js:2103`).
- `DIR_MODS` is defined at `js/upgrades.js:446-452` and read **nowhere**.
- `attack(dirLabel)` uses the label for the picture and the message only (`js/game.js:794`, `:809`, `:835`). The co-op copy uses it for the pose only (`js/partner19.js:476`, `:484`).
- The picture does follow the drag (`js/feel88.js:118-120`).

**Traps for whoever makes it true**
- A plain click, a phone tap and the right trigger are all `thrust` (`js/game.js:2222`, `js/upgrades.js:1736`). On a controller **no** slash or chop can be made: B sends `'swing'` (`js/upgrades.js:1724`), a label nothing knows.
- A click with something usable under the crosshair uses it instead of striking, if the label is `thrust` (`js/game.js:2150`).
- `DIR_MODS` as written makes the thrust worst in damage (1.0, against 1.12 to 1.32). Reading it as it stands would punish phone and pad players.

### 1.2 Weak points

**Promised**
- `ROADMAP.md:1525`, ticked: "Aim high or thrust accurately to strike the Steam Golem's open furnace, the Aegis Sentinel's violet chest-core, or a Proctor's hand-press".
- The header comment `js/upgrades.js:8`, `:221`.
- To the player in play: Kaelen, of the Chord-Warden, "Hit it where it's already cracked: the elbows" (`js/party.js:34`); and of the weaverling, "Cut the threads, not the spider" (`js/party.js:36`).

**Done**
- There is no general rule: no height, no part, no aim.
- Three foes have one of their own, by *where you stand* and *what you hold*, not where you aim:
  - Steam Golem's knee, two good blows from side or back, or one of a glass fist (`js/machines222.js:257-265`)
  - Aegis's knee, once, from behind (`:266`)
  - Chord-Warden's elbow, three heavy blows while it is stopped (`js/warden225.js:140-154`)
- Moments, which do the same work: the Nineteen's slack chain ×2 (`js/nineteen226.js:148`), the Dirge open ×2 (`js/dirge225.js:134-142`), a Quiet pinned by iron (`js/quiet226.js:182`), the slag-ghast gone dark (`js/slag228.js:193-201`).
- The furnace, the chest-core and the Proctor's press: nothing. The weaverling's threads: nothing (it has no fight).

### 1.3 The parry perk

- **Promised:** `js/upgrades.js:324`, "Riposte of Fortis": "Parry window is 40% wider and a successful parry restores 8 Fatigue and stuns for 2.5s." Bought with a perk point.
- **Done:** the window, 0.28 to 0.40 s (`js/upgrades.js:285`). Nothing else. A parry *costs* 1 fatigue with or without it (`js/rules88.js:59`). Every parry staggers for 0.9 s, perk or not (`js/strike200.js:49`, `:254`).
- **Trap:** some fights undo the stagger on purpose (`e.stun = 0` or `s0`): Bosun's raps and fourth (`js/office221.js:123`, count), Golem and Aegis (`js/machines222.js`, `swing`, `arm`). 2.5 s must not reach them.

### 1.4 Morale, fleeing, surrender

- **Promised:** `ROADMAP.md:1533`, ticked: "flee at low health, and may surrender (offering sovereigns, lore, or their name for the Ledger)". The header `js/upgrades.js:9`. I found **no** such promise in any text the player is shown in play.
- **Done:** no morale and no surrender. What runs, runs for another reason:
  - the Cacophony before a glass arm or the Root Note (`js/game.js:600-601`)
  - a hound pack whose leader hears a fifth (`js/narrow28.js:364-375`, `:565`)
  - anything in fire (`js/kit12.js:434-441`)
  - a Woolwight before a light (`js/hanger22.js:748-756`)
  - the brothers walk off when the Deacon falls (`js/wilds.js`, `wildsBossDown`)
- **Before building:** most of the Office are written to die silently, by the book (`js/game.js:640-660`), and Legionnaires "never run". This is the best candidate for *striking from the text* rather than making true.

### 1.5 Composed Songs' cone and burst

**Promised:** the cadence cards shown in the composer (`js/upgrades.js:179`, texts at `:67-71`): Falling Fifth "Spreads outward; stuns nearby Cacophony"; Full Octave "Commands the whole room"; Pure Unison "Focused inward or on a single point"; Dissonant Seventh "Jagged interval that tears static and flesh alike".

**Done** (`js/upgrades.js:128-133`)
- `s.cadence` holds the *id* (`:99`). The code compares it to `'aoe'` and `'cone'` (`:130-131`), which are the values of `target`, a field that is never copied into the Song.
- So the **cone never applies**: the Third and the Seventh hit all round, within 5.5.
- The **burst works by luck** for the Fifth and the Octave, which are named beside `'aoe'` (8.5).
- The Unison, "a single point", also hits everybody within 5.5.
- **Half a fix is easy, but it changes saved Songs.** `sanitizeCustomSong` (`js/upgrades.js:340-358`) keeps `cadence`, so the target can be looked up from the id with no change to saves.

Also promised by the same Songs and not done:
- "+N AR ward" is told (`:119-120`); `G.songWardAR` is read by nobody, and `armorRating` (`js/game.js:721`) does not ask.
- "quickens step" is told (`:122-124`); `G.hasteT` is only lengthened (`js/songcraft12.js:325`), never used by movement (`js/game.js:2382`). The fatigue is given.
- Bleed from the Seventh is stored in `e.bleed` (`:141`) and read by nobody.
- The harm passes walls: no `los` test for foes (`:129-139`), only for townsfolk (`:132`).

### 1.6 Found besides: things a player *pays for* that do nothing

These are worse than the C2 list, because he spends points, light-glass and money.

| Text (all `js/upgrades.js`) | What the code does |
|---|---|
| Perk Bell-Breaker, "+25% damage against ... armoured foes" (`:322`) | **nothing** reads it |
| Perk Keeper of the Narrow (`:323`) | **nothing** |
| Perk Cantor's Lung, +15 voice "and regenerates twice as fast" (`:325`) | the 15 (`:1051`); the rate is a flat 0.08 (`js/game.js:2451`) |
| Perk Heartglass Temper (`:326`) | **nothing**; a glass kill gives 4, not 8 (`js/game.js:678`) |
| Perk Grafter's Anatomy, "critical hits cause Bleeding" (`:327`) | the healing (`:1353`); there are no critical hits, only a gold number and a hold at top damage (`js/flourish11.js:119-133`) |
| Advantages Pitch-Perfect, Hedge-Step, Bore-Smith's Hand (`:307-311`) | **nothing**. Shadow of the Culvert works (`js/game.js:780`); Iron Lungs gives its fatigue only |
| Disadvantages Glass-Sensitive, Heavy Footfalls (`:315-316`) | **nothing**: points gained for free |
| Three weapon enchantments (`:510-514`) | stored (`:581`), shown, **never read by a blow** |
| Weapon condition, whetstones, paid repairs (`:556-575`, `:1372`) | nothing ever lowers it |
| Skills Blade, Blunt, Firearms | rise, and enter no hit or damage formula (`js/game.js:812-817`) |

---

## 2. C3: the guard today, input by input

**The rule** (`js/upgrades.js:281-288`): one press gives 0.55 s of guard. The first 0.28 s (0.40 with the perk) turns a blow for nothing. The rest halves it, or takes two thirds with a shield (`js/guard.js:28-37`). Nothing makes a guard last longer than 0.55 s.

| Input | What happens | Where |
|---|---|---|
| **Keyboard F** | One press, one guard. Holding does nothing (`ev.repeat` returns). It is bound **inside the parry-sparks module** and refused when "Parry sparks" is off, or when the Original preset switches the flag off | `js/motion10.js:59`, `:599-606`; preset loop `js/presets.js:102-105`; asserted by `test/motion10.test.js:41` |
| **Mouse** | **None.** Right button looks (`js/game.js:2136`). `ROADMAP.md:1524` says "Right-Click / F" | |
| **Controller, left trigger** | `triggerBlock()` on every drawn frame while held: it re-arms the instant it lapses | `js/upgrades.js:1735` |
| **Phone, landscape** (wider than 1.75:1) | Block held: the same, every frame | `js/phone131.js:114-117`, `:130`, `:238` |
| **Phone upright, a tablet, or "phone layout" off** | **No Block button at all.** `#p131-hud` shows only under `.p131full` (`js/phone131.js:73`, `:212`); the old touch bar has none (`index.html:24-33`). `ROADMAP.md:1603` ticks one | |
| **Co-op guest** | The guest's press goes as an edge (`js/sync19.js:694`, `:706`). His partner figure gets a flat half for 0.6 s and **never parries** (`js/partner19.js:102`, `:423`, `:611`). Some own fights then treat that guard as a parry (`js/office221.js:123`, `js/seize205.js:113`, `js/press219.js:174`), so the same press is a parry against a Legionnaire's hands and half a block against his halberd | |

**What holding is worth.** 0.28 of every 0.55 s is a parry window: a held trigger turns about **half** of all blows for 1 fatigue each, about **three in four** with the perk (0.40 / 0.55), and halves the rest. Phase 200 then staggers each turned foe 0.9 s. A keyboard player who holds F gets one.

**Text that is untrue today:** `README.md:1543` "a held block halves it" (on the keyboard); `js/upgrades.js:1587` tells of F without the look setting.

**What cannot be guarded, by design or not**
- By design: bolts (`js/office221.js:256`, `unguarded`), a sickle from behind (`js/quiet224.js:154`), Aurel Sant's low pass (`js/church223.js:296`), fires, the Dirge's naming.
- **Not by design, I think:** the Longest Night's hounds. They strike from `foeTick`, called from `update` (`js/longnight17.js:1238`, `strike`), not from `enemyUpdate`, so `GUARD.state.inMelee` is never true.
- The audit says `inMelee` leaves crossbow foes out. **No longer:** it is true for every foe (`js/guard.js:21`).

**Found beside it:** the pad's left stick sends `G.touch.fy = ay` (`js/upgrades.js:1642-1643`). A pad gives −1 for *up*; `update` takes + as forward (`js/game.js:2383-2385`). Every other pad reader in the repo turns the sign (`js/playtools.js:304`, `js/longnight17.js:1022`, `js/reedcraft.js:356`). **By reading, a controller walks backwards when you push forward.** Nobody has said so, which suggests nobody has fought with a pad.

---

## 3. C4: where a blow is dealt

There is still no shared function.

### 3.1 Every place that takes health from a foe

| # | Where | What for | Asks `ownTakes` | Number shown | Partner's threat |
|---|---|---|---|---|---|
| 1 | `js/game.js:829` | your swing or shot | yes (`:828`) | yes | yes |
| 1b | `js/game.js:830` | the machine's knee: health to 0 | | | |
| 2 | `js/partner19.js:515` | the co-op partner's swing: **a second copy of the whole formula** (`:498-514`) | yes | no | yes |
| 2b | `js/partner19.js:516` | the same at the knee | | | |
| 3 | `js/party.js:205` | Kaelen's blow | no: four fights wrap `partyHit` instead | no | no |
| 4 | `js/upgrades.js:139` | a composed Song | no | yes | no |
| 5 | `js/arms12.js:245` | shield bash | no | yes, by hand | no |
| 6 | `js/kit12.js:385` | fire on the ground | no | yes, by hand | no |
| 7 | `js/rigging12.js:343` | chandeliers, scaffolds, falls | no | yes, by hand | no |
| 8 | `js/gear114d.js:214` | the bell's mouth | yes | no | no |
| 9 | `js/gear114d.js:231` | a piece's bonus after a blow | no | **no** | no |
| 10 | `js/gear201.js:476` | the same, the keepers' gear | no | **no** | no |
| 11 | `js/gear201.js:630` | burning and cuts, once a second | no | no | no |
| 12 | `js/gear87.js:241` | the bell-plate set rings (3 to each near) | no | no | no |
| 13 | `js/gear87.js:261` | golem and flint set bonus | no | **no** | no |
| 14 | `js/life155.js:289` | troopers' blows on a crawler | no | no | no |
| 15 | `js/quiet226.js:166` | a Quiet wasting in water | itself | no | no |

**What this costs the player today:** the number over a foe's head is less than what it lost whenever 9, 10 or 13 add to a blow (hud11, and partner19's threat, sit inside them in the chain); the Wearer's learning, the slag-ghast's heat and the Nineteen's slack are not asked by 4 to 7 and 9 to 13.

**Killed with no health taken:** `js/game.js:867` (Read the Name), `js/callings126.js:411`, `js/grove.js:41`, `js/tamsin52.js:151`, `js/longnight17.js:821`, `js/rigging12.js:564` (drowned), `js/dirge225.js:231`, `js/coda.js:419`, `:528`.

**Not blows; must stay as they are:** `hydrate` (`js/game.js:177`); two-player scaling (`js/partner19.js:354`, `:360`, `:1311-1314`); the guest's copy (`js/sync19.js:1039`); a foe that follows you through a door (`js/rules88.js:164`); keepers' dressing (`js/roads86.js:289`, `:332`, `js/antler85.js:233`, `js/dryflume85.js:330`, `js/howe79.js:140`); elites (`js/daily18.js:1016`, `js/upgrades.js:802`); `js/souls91.js:274`, `js/boar48.js:203`, `js/life155.js:253`; what cannot die (`js/cliffs96.js:351`, `:422`, `:483`, `js/rift100.js:1037`, `js/unended226.js:172`, `js/slag228.js:205`, `:274`); healing (`js/wearer226.js:189`, `js/quiet226.js:149`).

### 3.2 Who finds out by comparing health

**Around a blow (15 modules, all wrapping `attack`):**

| Module | Where | What it wants to know |
|---|---|---|
| hud11 | `js/hud11.js:291-307`, `:348-356`, `:358-368` | the number, the bar |
| flourish11 | `js/flourish11.js:126-136` | was it top damage: hold |
| partner19 | `js/partner19.js:1284-1291` | threat |
| gear87 | `js/gear87.js:250-262` | bonus |
| lanes85 | `js/lanes85.js:368-372` | push |
| dryflume85 | `js/dryflume85.js:363-367` | pull |
| gear114d | `js/gear114d.js:257-260` | the piece's effect |
| gear201 | `js/gear201.js:514-523` | the same; re-enacts `behindMult` with the old state |
| strike200 | `js/strike200.js:134-150` | knock, break, hold |
| drowned225 | `js/drowned225.js:311` | where the blow came from |
| warden225 | `js/warden225.js:153-154` | the elbow |
| quiet226 | `js/quiet226.js:182`, `:187` | gives back what went through it |
| dirge225, nineteen226, wearer226 | `js/dirge225.js:138-142`, `js/nineteen226.js:152-154`, `js/wearer226.js:217-228` | **change the foe's health to a half (or a share) while the blow is dealt, and put it back** |

The last row is the most fragile thing in the fight: any code that reads health inside such a blow reads a false number.

**Once a step (12):** `js/seize205.js:150`, `js/press219.js:199`, `:208`, `js/office221.js:359`, `js/quiet224.js:279`, `js/drowned225.js:185`, `js/weaver226.js:127`, `js/quiet226.js` `before`, `js/slag228.js:204-206`, `js/unended226.js:172`, `js/rigging12.js:647`, `js/reedcraft.js:748`.

**In the pictures (4):** `js/anim.js:258` (flinch), `js/look10.js:264-270` (marks), `js/moves214.js:396`, `js/sync19.js:469` (the guest's "hurt" bit).

### 3.3 The smallest safe seam

One function that at first does **only** what the line it replaces does, and writes down that it did it:

```
hurtEnemy(e, n, how)      // how: { by: 'host'|'guest'|'mate'|'world', kind: 'swing'|'shot'|'bash'|'song'|'gear'|'fire'|'fall', w, dir, x, y, behind }
  e.hp -= n;  push { e, n, how, hp0, state0 } on BLOWS;  tell listeners;  return n
```

- **No kill, no flash, no wake, no `ownTakes` inside it at first.** Each caller does those in its own order, and `killEnemy` draws loot numbers: moving it moves the dice.
- **No `Math.random` inside, ever.** `test/partner19.test.js` counts draws per step.
- Live in `js/game.js` beside `ownTakes` (`:784`), so that it exists before every wrapper.
- Listeners read `BLOWS` *after* the inner `attack` returns, exactly where they diff now. Their order in the chain, and so their effects, do not change.

**The order to move in** (each step its own commit; the seeded trace the same to the byte until step 5)
1. `js/game.js:829` and `js/partner19.js:515` together.
2. `js/party.js:205`, `js/upgrades.js:139`, `js/arms12.js:245`, `js/kit12.js:385`, `js/rigging12.js:343`.
3. The bonuses: gear114d, gear201, gear87.
4. The readers, presentation first: hud11, flourish11, lanes85, dryflume85, strike200, partner19's threat; then gear201, gear114d, gear87.
5. **The first change the player can see:** bonuses counted in the number; `ownTakes` asked by every caller; dirge225, nineteen226 and wearer226 use `takes` and no longer halve health.
6. Only then one formula for both players (`rollBlow(p, w, e, rng, x, y)`), replacing `js/game.js:812-828` and `js/partner19.js:498-514`. Draw order: hit, damage; the partner's `rng()` for the partner.

**Leave alone:** `js/anim.js:258`, `js/look10.js`, `js/moves214.js:396`. On a **guest's page** health arrives from the host (`js/sync19.js:1039`) and never passes the seam; those must go on comparing, or the guest sees no flinches. The once-a-step watchers can wait too: they already use shares, so that scaling is not a blow.

**Guard it with a test that needs no browser:** no `.hp -=` on a foe outside `hurtEnemy` and a short list of names.

---

## 4. C5: every foe

### 4.1 What each kind of foe tells you

- **A foe with the plain blow:** picture yes, sound **no**, words **no**. `js/strike200.js:221-223` begins the wind-up with no sound at all. At the *strike* there is a sound (`js/game.js:624`) and, with captions on, "[Something strikes]" (`js/access.js:102`, `:543`): too late to act on.
- **A foe with its own fight:** a figure, often a line in the messages, and sometimes a sound. Whether the line comes every time or once a page is each author's choice.
- Correction to the audit: foes' alerts, blows and deaths **are** captioned now (`js/access.js:543`, except the Quiet Faith, by design). No **wind-up** is.

Wind-ups of the plain blow (`js/strike200.js:46`, `:87-93`): Cacophony 0.30 s, others 0.47, heavy or boss 0.60. Between blows: Cacophony 1.1 s, others 1.5 (`:94`).

### 4.2 The 27 in `js/data.js`

"**Own**" is the word in the def that gives the fight. Seconds are the tell, from the module's own table. "Line" is the message at the tell.

| Foe (line) | Kind | Own fight | Attack: tell in seconds | Picture | Sound at the tell | Line at the tell | The answer |
|---|---|---|---|---|---|---|---|
| **hound** (`:217`) | Cacophony | **NONE** | plain bite, 3-7: **0.30** | five still pictures | **none** | **none** | step back, or guard |
| legionnaire (`:219`) | Office, bell | by name: `js/seize205.js`, `js/moves203.js` | seize, then halberd: 0.47 | figure | none | when taken, not before | parry, struggle |
| golem (`:221`) | machine | `machine` | swing 1.1; grapple 0.85 | figure, steam | its voice; grapple none | each time | behind it, the knee |
| proctor (`:223`) | Office | by sprite: `js/press219.js`, `js/moves214.js` | rod 0.47; press 0.47, then 8 s | figure | none at the wind | press drawn: once | struggle; parry |
| **mites** (`:225`) | Cacophony | **NONE** | plain, 1-3: **0.30** | still pictures | **none** | **none** | as the hound |
| wearer (`:227`) | Cacophony, boss | `own: wearer` | call 1.2, take 0.9 | figure | a voice from the wrong side | each call; "comes" once | away from the voice, or meet it |
| quiet (`:229`) | Hush | `own: quiet` | settle 1.8 (0.9 again) | figure | silence, on purpose | at most every 3 s | walk out; iron |
| slagghast (`:233`) | the works | `own: slagghast` | count 3 s, blow on 4 | figure, ring on the ground | the Beat | the count, aloud | be off the spot; take the tool |
| aegis (`:645`) | machine | `machine` | step 0.3 then arm 0.13; louvres 1.4 | figure, fan | step none; louvres metal | step **none until it hits**; louvres each | behind it; off the risers |
| **weaverling** (`:823`) | Cacophony | **NONE** | plain, 2-5, web 40%: **0.30** | still pictures | **none** | **none** | as the hound |
| drowned (`:825`) | a Hollow | `own: drowned` | scream 0.6, arms 0.5 | figure | the scream | every 5 s | quiet; off the spot; the wrist |
| pressman (`:827`) | Office | `office` | 0.9 | figure | none at the wind | writing: each time | strike him as he writes |
| weaver (`:829`) | Cacophony, boss | `own: weaver` | draws 1.4; hands 1.2 | figure, thread | song | draw: once | back off till it snaps |
| **horn** (`:896`) | a device | **NONE; no blow** | alarm every 5 s (`js/coda.js:88-96`) | five pictures | press thump | each time | kill it first |
| marine (`:898`) | Office | `office` | whirl 0.9; chop 0.47 | figure, rope | swings | each whirl; chop none | aside; a post; a blade |
| bosun (`:900`) | Office | `office` | raps 0.36 each; fourth 0.6 | figure | a tap at each rap | first time only | parry the fourth |
| dirge (`:902`) | Cacophony | `own: dirge` | lines 2.4 ×2, silence 1.2, naming 2.4 | figure | it sings | gap once; naming each | any Song in the gap |
| warden (`:904`) | statue | `own: warden` | fork 1.2 of *your* moving time, drive 0.35 | figure, ring | stone; swing | each lift | stand still; the elbow |
| requiem (`:906`) | Cacophony, boss | `own: unended` | by its parts, 1.0 to 1.6 | figure | song | each part | by part |
| wearer_coda (`:908`) | staged | **NONE, rightly** | none: a story figure (`js/coda.js:409`) | figure | | | |
| **broodmother** (`:1082`) | Cacophony | **NONE** | plain, 5-11, web 40%: **0.60**; a young one every 9-13 s | still pictures | **none** | **none** | step back |
| tongueless (`:1137`) | Quiet Faith | `faith` | crouch 0.6; cut 0.43 | figure, shadow | none, by design | sign: once | turn round; back to a tree |
| deacon (`:1139`) | Quiet Faith | `faith` | lift 0.9, offer 1.2 | figure | none, by design | each time | step away; swing |
| outrider (`:1141`) | Office | `office` | aim 1.1 (fixed for the last 0.25); shove 0.4 | figure | none at the aim | each time | aside late; rush the loading |
| hushwarden (`:1143`) | Office | `office` | lift 1.0 | figure, ring | none at the lift | each time | strike while it is up |
| **hushmoth** (`:1145`) | Hush | **NONE** | plain, 1-3 and 3 voice: **0.47** | still pictures | **none** | **none** | step back |
| captain (`:1147`) | Office | `office` | answer 0.15 after a turned blow; opens 0.7 | figure | none | "tired": each | hold off |

`js/data.js` with **no fight: hound, mites, weaverling, broodmother, hushmoth** (and the horn, a device).

### 4.3 The foes that modules add

| Foe | Fight | What it does instead |
|---|---|---|
| p95_flambeau, p95_sant (`js/pilgrim95.js:393-394`), p92_lamplighter (`js/heights92.js:457`) | `church` | built, Phase 223 |
| p94_nineteen (`js/anchorage94.js:297`), p100_stray (`js/rift100.js:610`), p17n_hollow (`js/longnight17.js:579`) | `own` | built, 225 to 229 |
| **p92_bleachhound** (`js/heights92.js:458`) | **NONE** | the hound, whitened. Not a tracker by scent either (`js/hunters13.js:89`) |
| **p17n_hound** (`js/longnight17.js:580`) | its own old rules | 0.5 s wind; cannot be blocked (section 2) |
| **p17n_moth** (`:581`) | its own old rules | drinks lamps; no blow |
| **miredrone** (`js/parish.js:265`) | **NONE** | lies passive; plain blow 0.47 once struck; drains fatigue near it (switch) |
| **fretcrawler** (`js/parish.js:267`) | **NONE** | plain 0.47; its hit cuts Songs 20 s |
| **briarsprite** (`js/flume16.js:516`) | **NONE** | plain 0.47; bleeds |
| **p22_woolwight** (`js/hanger22.js:364`) | **NONE** | plain 0.60; keeps out of light when it hunts (`:748`) |
| **p22_lambkin, p22_oldfleece** (`:365-366`) | **NONE** | plain 0.47 and 0.60 |
| p96c_remnant (`js/cliffs96.js:242`) | none, rightly | cold, not a fight |
| Keepers: the Hiss, Hollow Dog, Briar Queen, Sunk Bell, Standing Note, Flint-Back (`js/roads86.js:328-333`, `js/dryflume85.js:330`, `js/antler85.js:233`) | **NONE** | the common beast made larger |

**What every beast does** (`js/game.js:579-636`): notices you in front within 5 or by ear; walks straight at you, sidestepping by a coin toss; stops at arm's length; draws back; strikes; again.
What hounds have besides: the scent trail (`js/hunters13.js:249`), packs with a leader and the rout (`js/narrow28.js:333-375`), dead ground where one burst (`:597`), spawning by noise (`js/game.js:334-343`), and Tam's song (`js/narrow28.js:572`).

**Found: the six keepers are staggered like whelps.** `heftOf` and `classify` read `e.def.hp` and `e.def.scale` (`js/strike200.js:85`, `js/arms12.js:187-193`). The keepers' code raises `e.hpMax` and `e.scale` but leaves the def's (`js/roads86.js:332`). So the Hiss, 120 health at 1.8 size, counts as a light beast of 18: a 0.30 s wind-up, thrown up to half a cell by a sword, and its wind-up broken by *any* landed blow, a fist included (0.6 / 0.6 is over `BREAK_AT` 0.85). Two lines to put right, and it should be right before anybody judges these fights.

### 4.4 A small common language: what is there to build on

- `FIGHTS225` (`js/fights225.js`) is the one door: `step, code, heard, show, takes, told, last`. The older four go by their own words in `js/game.js:593-597` and `js/sync19.js:485-489`, `:1029-1033`.
- What is lacking is one more key, `tell(e)` → `{ kind: 'light'|'heavy'|'grab'|'shot'|'song'|'unguarded', u }`, asked once a frame by one module that gives sound, caption and mark. `strike200` can answer it for every plain foe. The fights need not be rewritten: a table from act name to kind will do.
- **Every act that no guard stops should look and sound so.** Today a player finds out by being hit through his guard (Sant's low pass is told only afterwards: `js/church223.js:296`).

---

## 5. C6 to C11, and C13

**C6. Timbre and Shatter.** Nothing in the code. The design (`Game Design Document - Book One Prototype.md` l.66-73) is for turns: rounds, Breath, a turn order. Only "hits on a weakness wear it down; then it is open and takes half as much again" can cross over, and seven own fights already have that moment by the book (knee, elbow, gap, slack, pinned, dark, recount). A bar over all of them would lay a second rule over each. **A design ruling is needed: general, or for the plain foes only, or struck.**

**C7. Songs in a fight.** By the books no Song harms.
- *Built already:* the Dirge is answered by any Song (`js/dirge225.js:125-131`); the Wearer learns them and turns them on you (`js/wearer226.js:189`, `:232`); Root frees a Drowned Hollow (`js/drowned225.js:313`); the fifth stops the Cacophony (`js/game.js:853-859`) and routs a pack; the Unended Office waits for Lyra; the rings and bells that forbid Songs (`js/office221.js:290`, `js/quiet224.js:412`).
- *Against the books:* shatter, sear and stun_core harm, up to about 40 a head all round (`js/upgrades.js:133-139`); Read the Name **kills outright** at four cells (`js/game.js:861-867`; the lore brief: "a second and a half" of stopping, B1 l.4407).
- The partner can sing only three (`js/partner19.js:537`).
- Players may have composed harming Songs in their saves: a change of rule is a change to something he made.

**C8. Six callings.** Every branch on calling that touches a blow: the Corsair's +0.08 dodge, now copied to three places (`js/game.js:618`, `js/office221.js:117`, `js/drowned225.js:124`); the glass arm and fear of it (`js/game.js:600`, `:678`, `:818`); the Glass-Hand at a bell (`js/callings126.js:368-415`). Gear by calling exists and is large (`js/gear201.js:422`). No Laugh, no two-pistols rule, no fire-stave for the player, no name read as a pause. The Cantor has "never picked up a sword" (`js/data.js`, `CLASSES`) and starts with a pistol. Three ideas each, with lines, are in `army/POLISH/LORE_HEROES_FIGHT.md` §12; section 0 of `pair229` shows how Kaelen himself will fight, so the Glass-Hand should be read beside it.

**C9. By the books.** Done: Legionnaires, the Proctor's press, the Wearer's circling. Not done: hounds go straight for *you*, by sight or by the noise meter, not to the loudest thing (`js/game.js:576-590`); and they bite (`:619-626`).

**C10. Motion.** Figures with full moves: legionnaire, proctor, marine, bosun, outrider, hushwarden, captain, pressman, golem, aegis, wearer, flambeau, lamplighter, sant, nineteen, tongueless, deacon, drowned, ln17_hollow, dirge, warden, requiem, weaver, quiet, stray, slagghast (`js/men221.js`, `js/figs222.js` to `js/figs228.js`), and Kaelen (`js/figs229a.js`). Twenty-six. No beast. `MOVES221.make` is a two-legged rig; `lore-beasts.md` §12 lists what a side-on, four-legged one needs. Your own hands: five key poses (`js/anim.js:141-155`). The figure's plain `wind`/`strike` door is there for any foe with those two moves (`js/moves221.js:204-209`).

**C11. Look and sound.** Sound done: blade or blunt, on flesh, metal or stone (`js/sound207.js:74-77`). Look: blood, spark, crack, scorch by *what was struck* (`js/look10.js:277-296`), never by what struck it. Songs as rings: not built; the only ring is the grey wave (`HUNTERS13.startWave`). The seam's `how` gives both what they need.

**C13. Tests that still turn the new fight off (24):** ambient199, arms12, cliffs96, creature-life, flume16, gear114d, gear201, height-combat, howe79, hud11, kit12, law, look10, motion10, moves214, parish, partner19, props14, rift100, rigging12, seize205, sidequests, strike200, telegraphs (moves214 only in single steps, strike200 on purpose, to compare). Two consequences: **the co-op suite's whole fight is run in the old timing**, and dual wield still has the old timing in the game itself (`js/strike200.js:118`).

---

## 6. C12: the harness

**In the repo**
- `tools/dev/fightfilm.js`: one browser, one foe, one weapon, one calling, one seed. Clock and dice are its own; each step re-seeds with `seed*1000+i`, `update(1/60)`, a swing every N steps, a guard N steps before a blow. Writes PNGs and `trace.json` (place, health, fatigue, foe's health, state, cool, stun, swing). **It defaults to `combat=old`** (`:22`, and it calls `setOn(false)`): any film taken without `combat=new` shows a fight no player has seen since 22 Dec. Its header still speaks of the Legionnaire's switch.
- `tools/dev/trace-diff.js`: finds the first step, and the first dice throw, at which pages part.
- `test/strike200.test.js:33-52`: `__stage`, `__foe`, `__steps`, the cleanest small stage to copy.

**Not in the repo:** the scripts the records' tables came from.
- `/home/claude/p206/ra/bench.js`, `/home/claude/p206/d228/bench-unended.js`, `bench-log.js`, `/home/claude/p206/dstray/before_*.js`: two bosses, three hands (careless, careful, idle), eight seeds. Results: Phase 225 record l.183-190, Phase 226 l.133-151.
- `BENCH=1 node test/pair229.test.js` in `/home/claude/wt/p229c`: the companions, 12 bouts a row, medians `army/c229/bench-*.txt`. Not merged.

**How one bout is run (the pattern in all of them):** animation frames off; `setTimeout` off (in the boss bench); a generator seeded by the bout's number; the player at 4,000 health, filled up each step, so that harm is *counted* and nobody dies; steps of 1/60; a small hand-written player; out come seconds, whether it fell, and health lost, by what the foe was doing.

**What is missing**
- One file for all foes, weapons, callings and hands, printing one table.
- A stated target. The records compare before with after; nobody has written what a hound *should* cost a new Clerk of 18 health.
- The guard in the hands: none of the benches blocks, so C3 cannot be judged by any of them.
- The new fight in the trace that guards single play.
- **The trap:** "careless" and "careful" are written per foe. For a table across 27, use one common hand (approach, swing, step back when `tell(e)` says so), and the foe's own answer as a third.

---

## 7. Which of the audit's claims no longer hold

| The audit said | Now |
|---|---|
| A swing is decided at the click | At 40% of the swing (`js/strike200.js:118-131`). Still at the click for two blades, the bash and composed Songs |
| The first blow has no wind-up | It has (`:219-222`) |
| No stagger, knock or hold on an ordinary swing | All three (`:140-157`). Note: a top-damage blow holds **twice**, flourish11's 80 ms and strike200's, by two clocks |
| No blow from behind | ×3, ×4 (`js/game.js:757-781`), and foes see only in front (`:576-580`) |
| No weak point, no phases | Three weak places (1.2); the Nineteen doubles at half health (`js/nineteen226.js:130`) |
| Pressman and Deacon cast through telegraphs | That table is empty (`js/telegraphs.js:36-42`); only the 1.5 s entrance is left behind that switch |
| Foe sounds are not captioned | They are, except wind-ups |
| `inMelee` excludes crossbows | It does not (`js/guard.js:21`) |
| 21 / 13 / 17 / 12 / 32 wrappers | 35 in `attack`, 31 in `enemyUpdate`, 21 in `damagePlayer`, 14 in `killEnemy`, 40 in `castSong`, 142 in `update` |
| 11 health writes, 7 that diff | 15 in 12 files, 15 that diff |
| The partner skips every rule | He now asks `behindMult`, `ownTakes`, `struck`, `landed`; still no grips, no sets, no gear effects, no parry |
| A foe's wind-up is `cool < 0.38` | `e.s200 === 'wind'` (`js/anim.js:245`, `js/sync19.js:458`) |

**Still true:** F and the look setting; the self-parrying hold; the pad's stick and its `'swing'`; `DIR_MODS`; condition, enchantments, ward, haste, bleed; the composed Song's wrong field; the partner's copied formula; one dice stream for all; the fifth's hound by the wall clock (`js/game.js:858`).

---

## 8. A proposed split: five phases

Order chosen for three reasons: the hound's painting is not approved yet; a swarm's answer ("sweep across it") means nothing until the drag does; and the seam must be in before anything new writes health.

### Phase 230. The guard, the same in every hand
*He feels:* a guard he can hold; a parry that is his doing; a pad that walks the right way.
- C3: hold to guard, on every input. The **press** opens the parry window; holding only blocks; letting go and pressing again is a new parry. Block on phones held upright. The key moved out of `motion10`.
- The parry perk made whole. The guest gets a real parry.
- The keepers' heft (4.3). The pad's stick.
- C4 steps 1 and 2 (nothing to see). C12: `tools/dev/bench230.js`, with a hand that blocks; the numbers before.

| Builder | Owns |
|---|---|
| A, the guard | `js/guard.js`, `js/motion10.js` (key only), `js/rules88.js`, `js/upgrades.js:281-288` and `:1625-1760`, `js/phone131.js` |
| B, the seam and co-op | `js/game.js:757-840`, `js/partner19.js:420-530`, `js/party.js:200-209`, `js/sync19.js` (block edge) |
| C, the bench | `tools/dev/`, `test/bench230` |

### Phase 231. What your weapon does
*He feels:* a thrust, a slash, a chop and a rising cut are four different things; what he pays for works.
- C2: the drag, tuned so that a tap is never the worst choice; the pad gets directions (right stick flick, or trigger and stick).
- The perks, enchantments and traits of 1.6: each made true or struck.
- C4 steps 3 to 6. C11's look by material. C6 only if ruled.
- **Owns:** A `js/game.js` attack, `js/partner19.js` attack, `js/upgrades.js:305-330`, `:440-515`; B `js/gear87.js`, `js/gear114d.js`, `js/gear201.js`, `js/hud11.js`, `js/flourish11.js`, `js/strike200.js`; C `js/look10.js`.

### Phase 232. The hound, the swarm and the moths
*He feels:* a pack that circles and takes turns; a rush he swings into; a swarm to sweep.
- C9, C5's common tells (`tell(e)`) for every foe at once, C10's four-legged figure.
- **Owns:** A figure `js/figs232.js` and the side-on rig in `js/moves221.js`; B rules `js/hound232.js`; C `js/swarm232.js`; D `js/tells232.js`, `js/access.js` captions.
- The painting must have his yes first.

### Phase 233. The other beasts
*He feels:* weaverlings that drop, a Brood-Mother with faces, the crawler that is a stone, sprites he runs off.
- Weaverling, Brood-Mother, crawler, sprite, drone, Woolwight, Old Fleece; keepers if he says so. Could be cut in two.
- **Owns:** one new rules file and one figure file a builder; nobody else touches `js/moves221.js`.

### Phase 234. Songs, and six callings
*He feels:* a Cantor's fight is not a Corsair's.
- C7, C8, C11's rings; C12's tuning across callings, against stated targets; the last of C13.
- **Owns:** `js/songs234.js`, `js/callings234.js`, `js/upgrades.js:55-160`, `js/skies14.js` for the colours (read only).

C12 is done a little in every phase, not at the end. C13: each phase teaches the suites of the files it owns.

### Risks

**Co-op**
- The formula stands twice until 231. Anything put in one and not the other is a fight that differs by who you are.
- The wire has five bits for an act, 1 to 31 (`js/fights225.js:9`, `js/sync19.js:485-489`). A new `own` foe is free; a **new kind of guard** is not: today only an edge goes (`js/sync19.js:706`). A held guard needs the level as well, which is already sent (`:694`) and not used. Version 13 is taken (`js/net19.js:85`): raise it.
- `strike200` allows no hold while a partner plays (`:158-165`); flourish11's hold does not ask.
- Watch hounds in number: the snapshot carries 64 changed things, and a pack that circles changes every one, every time.

**Saves**
- Nothing about an act is saved, and should not be: the entity fields are a fixed list (`js/game.js:2683`).
- Composed Songs, perks, traits and enchantments **are** in saves. Making them true changes characters that exist; striking them takes back something paid for. Give the point or the shard back.
- `p.disadvantages` made true makes an old character *weaker* at a stroke.
- Other people's mods may build on hound, mites, weaverling, drowned and 14 more (`js/mods.js:35`): a new hound changes their dungeons. A mod's `hp`, `dmg`, `speed` and `reach` must go on meaning something in the new fight.

**Tests**
- 78 suites name `hound`, and many use it as "the plain foe that walks up and hits". Give them a foe for that (a test-only `HOUND232.setOn(false)`, or a def with no `own`), and do it in the first hour, or the whole phase is spent on it.
- `test/guard.test.js` pins that the guard drops by itself; `test/phone131.test.js:97-101` pins the re-arming hold; `test/motion10.test.js:41` pins that Original switches the parry flag off; `test/rules88.test.js:60-62` the costs. All four must be taught, not worked round.
- `test/partner19.test.js`'s trace counts dice. The seam must not throw one.
- Scenes that place hounds by hand and must come out the same: `js/boar48.js`, `js/meadow49.js`, `js/rope45.js`, `js/greening44.js`, `js/grove.js:93`.

**Feel**
- C3 makes the phone harder. He plays on a Moto G. Today half his blows are turned for him by holding, and he has been told in `PLAYTEST.md:27` that this is known. Whatever is chosen, the bench should say what a phone player loses, and he should be told before he finds out. `PLAYTEST.md` also still tells him to turn on a switch that was removed in Phase 216.
- The lore brief's tell for the hound is the row of mouths along its back opening. **He has ruled those out** (30 Dec, 02:33: the original hound stays). The tell must be made from what the painting has: the eyes, the light in it, the crouch, the ears laid down.

---

## 9. For the owner or the designer to decide

1. **The hold.** Hold blocks and only a fresh press parries (proposed), or keep the phone's easy hold as an option?
2. **Things paid for that do nothing** (1.6): make true, or strike and give the points back? The proposal: true for the perks and enchantments; the two disadvantages true for new characters only.
3. **Surrender and fleeing:** strike from the roadmap? The books are against it for the Office and the Legion.
4. **Songs that harm, and a name that kills.** The books say no to both. How far does the game follow?
5. **Timbre and Shatter:** for every foe, for the plain ones, or not at all?
6. The hound's painting, and the five questions at the end of `/home/claude/p206/army/lore-beasts.md`.
