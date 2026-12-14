# Phase 200: the blow lands at the strike (record)

14 December 2026. Fable 5.2. Branch `p200-strike`. The owner, 14 Dec: "the 4x damage from behind needs to be added. work on the blow being decided at the tick, there needs to be some windup. every attack, defend and hit should feel like there is weight behind each of them."

Skills used: `octave-phase-cycle`, `mattpocock-skills:tdd` (the test first, red, then the module), `agentic-council:motion-design` (the timings and the Reduce motion forms below), `mattpocock-skills:code-review` (two reviewers before the merge).

## First, for the owner: "4x" and what was built

You wrote "the 4x damage from behind needs to be added". The game's own text promises **three** times from behind, and **four** with a knife or the advantage Shadow of the Culvert, so that is what is built. If you meant four for everyone, it is a one-line change; say so.

Building it showed why it had never worked even on paper: **a foe that had not noticed you saw all round**, and heard you at a blade's length even standing still. You could never get behind one with a blade. So this phase also changes who notices what (below). That is a change to the game in both settings, and it is [PROPOSED].

## What was wrong (read in the code, `army/POLISH/COMBAT_AUDIT_CODE.md` §2, §3, §11)

- **Your blow was decided at the click.** `attack()` in `js/game.js` found the foe, rolled and dealt the harm in the same call that started the swing's picture. The weapon had not moved.
- **A foe's first blow had no wind-up.** Its cooldown starts at nothing (`hydrate`: `e.cool = 0`), so it struck on the first step in reach. Its wind-up pose only ever showed before later blows.
- **A wind-up could not be stepped away from.** The cooldown counts only while you are in reach, so stepping out froze the blow and stepping in again took it.
- **The blow from behind was promised and never read.** The Combat roadmap ticked it; an advantage was sold for it at creation; two weapons' descriptions name it (the Throwing Knives and Sable's Ivory Nib-Knife). Nothing in the code looked at where you stood.

## What is built

### The blow from behind (in both settings; `js/game.js`)

A foe that has not noticed you and is struck from behind takes **three times** the blow; **four times** with the Carder's Knife, the Throwing Knives, Sable's Ivory Nib-Knife, or the advantage Shadow of the Culvert (chosen at creation). A foe already after you takes the plain blow. No random number is drawn for it. Your partner's blow in co-op follows the same rule (`js/partner19.js`).

From the game's own text: the Combat roadmap ("Backstab unaware (`idle`) enemies from behind for 3× critical damage (4× with Carder's Knife or throwing knives)") and the advantage ("Stealth strikes from behind deal 4× damage instead of 3×").

**[PROPOSED], each one mine:**
- "Behind" is the rear third of the circle, the same as the pickpocket's "Behind", from the way the foe is looking by the rules' own reckoning (`e.gaze`: where it was placed facing, or where it last walked of its own accord). That is nearly always what its picture shows, but the picture does not decide it.
- A foe looking into a noise (investigating) counts as unnoticed, as an idle one does.
- Any weapon counts, a fist or a shot included. The text says "stealth strikes" and "critical"; there are no critical hits in the game and no stealth test on the blow, so neither is asked for. (The advantage "critical hits cause Bleeding" still does nothing: roadmap C2.)
- Sable's knife counts as a four ("devastating from behind"); the Carder's Knife counts though its own description does not say so (the roadmap does).
- Bosses and the story's own are left out: the Wearer, the Weaver, the Pressman, the Aegis, the horn, anything marked a boss. Staged, harmless figures too.

### Who notices what (in both settings; `js/game.js` `enemyUpdate`) [PROPOSED]

- A foe that has not noticed you **sees only what is in front of it** (not its rear third). Before, it saw all round within five steps.
- It **hears 40% as far behind it** as in front (`BEHIND_HEAR`). Walking, you can now come within a sword's reach of most foes from behind (they hear you at about 1.4 steps; a short sword reaches 1.75). Running, you are heard. **Hounds still hear you first** (their hearing is longer), which suits the books: they go to sound.
- Nothing else about noticing is changed: a foe that is after you, guards' sight in front, noise, weather, disguise.

### The blow at the strike (`js/strike200.js`, behind the switch)

Options → Graphics & access → **Combat: New / As before**. It is **As before** until the owner says otherwise. Off, the module does nothing.

| | As before | New |
|---|---|---|
| Your swing | Decided at the click | The weapon draws back; the blow is found, rolled and dealt 40% of the way into the swing (20% for a shot), the step the picture shows it coming through |
| How long | The swing's own time | The same. Nothing is slower. A short sword winds up 0.17 s, a knife 0.10 s, a great maul 0.47 s, because their swings are that long |
| A foe that steps away | Already struck | Missed |
| A foe's blow | First one at once; later ones after a 0.38 s pose | Every blow winds up: the Cacophony's light things (hounds and their like) 0.30 s, most 0.47 s, the heavy 0.60 s, a Steam Golem 0.73 s. It is committed and does not follow you while it winds |
| Step out of reach | The blow waits for you | It finds air ("… swings wide.") and the foe is open a third of a second longer |
| Parry | No harm | No harm, and the one who threw it staggers 0.9 s |
| A blow you take | Harm | Harm, and you are shoved back (0.08 to 0.55 of a step, by the share of health lost; half if blocked; never off a ledge). A blow of 12% of your health or more breaks a swing you were winding |
| A blow you land | Harm | Harm; a light foe is shoved (up to 0.6 of a step), a heavy one barely, a boss not at all; a blow heavy enough for the foe breaks its wind-up; the world holds for one to three thirtieths by the weapon's weight (not with Hit-stop switched off, not with a partner in the game); the view jolts |

All the numbers are **[PROPOSED]** and sit in one table at the head of the module (`B`).

**Reduce motion:** no jolt of the view and no hold. **No flashes:** nothing new flashes.

**What does not wind up, and what has no weight yet:** the shield bash and Songs keep their own timing; two blades (dual wield) keep the old timing, because the hand is chosen inside the swing; a shot that lands, a Song, a bash, a rolled miss and a foe's shot shove nothing and hold nothing. The wind-up itself is silent: the swing's sound comes at the strike.

## The rules kept

- **No `Math.random`.** A swing draws exactly the numbers it drew before, at the strike instead of the click (`test/strike200`: "the same blow").
- **Counted in steps.** Every timer is a whole number of ticks of 1/7200 s summed from the step (a sixtieth is 120, a thirtieth 240). Your wind-up is a whole number of thirtieths; a foe's is counted in the same ticks from the step it commits. The test plays your swing, and a foe's first and second blows, in sixtieths and in thirtieths, and each lands on the same instant. (The first build counted a foe's wind-up in the game's own float seconds and was a step apart between the two; the review caught it.)
- **Nothing reads the wall clock; nothing is saved.** A swing in the air is not kept by a save.
- **Co-op: not yet "the guest sees exactly what the host sees".** What holds: the host runs the foes; one that is after the guest winds up against the guest and strikes the guest (tested), and the host is not shoved by it; the guest's own swing winds up on the guest's page before it is sent; the guest is shown the wind-up pose for as long as the host's foe is really winding (`js/sync19.js` now asks the wind-up itself, and no longer shows a "struck" frame when a wind-up begins or is broken). What does not: the guest is never shoved and cannot parry (the host's rules for the partner are `js/partner19.js`'s own copy); a foe's stagger is not sent, so the guest sees it stand still without the wobble; the guest's blows land no shove and no hold; the hold is left out altogether while a partner is in the game; each page has its own switch, and the host's decides what foes do. Roadmap C4 (one place where a blow is dealt) is what mends this properly.
- **With the switch off the fight is the old one,** but for the blow from behind and who notices what, which are in both settings.

## What it changes in the balance (measured, one seeded fight)

`tools/dev/fightfilm.js`, a Corsair with a short sword against a Carillon Legionnaire, 150 steps, the same seed (`screenshots/polish/p200/trace-legionnaire-*.json`):

| | As before | New |
|---|---|---|
| The foe's first blow | step 16 | step 43 |
| Blows taken | 2 (14 health) | 1 (6 health) |
| Blows landed | 2 (19 harm) | 3 (29 harm) |
| Where in the swing the blow fell | 0.00 to 0.04 | 0.40 to 0.44 |

So the new fight is easier for the player as it stands: the first blow can be seen coming, and a landed blow nudges the foe out of reach, where its cooldown does not run. This is one fight, not a tuning. The harness (roadmap C12) will say by how much across foes and weapons, and the numbers are then set against targets.

## The cost

Twelve foes in chase, 3,000 steps, a swing every half second, three runs each way in turn: 0.28, 0.24, 0.35 ms a step with the switch off; 0.33, 0.25, 0.22 ms with it on. No difference that can be told from the noise. The module adds one function call per foe per step and one per step.

## Tests

`test/strike200.test.js`, 20 checks, written first (13 of the first 14 red before the module existed), then widened after the review:
1. off by default, and off the blow lands in the click's own call;
2. on: nothing at the click; the blow lands when the wind-up ends, at 40% of the swing, on the same instant in sixtieths and thirtieths; the swing's picture never jumps back;
3. the same random draws and the same blow, at the strike;
4. a foe out of reach by the strike is missed;
5. knife < sword < great maul in wind-up; a shot looses earlier;
6. a foe's first blow winds up (off: at once);
7. stepping out: the blow finds air, the foe is rooted while it winds and open longer after;
8. a parry staggers the attacker;
9. a blow shoves you, a blocked one half as far, a heavy one breaks your swing;
10. a landed blow shoves a hound, moves a Legionnaire less, holds the world, and a great maul holds it longer;
11. (replaced by 19);
12. (replaced by 20);
13. co-op: a foe after the guest;
14. the Options row; 15. no page errors or warnings;
16. a foe's first and second blows on the same instant at both step sizes;
17. a foe the game is not counting down (a hound under the Root-note's ward) is never committed and never swings at the air;
18. a heavy blow breaks a light foe's wind-up;
19. no hold under Reduce motion, with Hit-stop off, or with a partner in the game;
20. from behind in both settings, with the advantage as creation stores it, and the Wearer left out; and walking up behind an unnoticed foe to a blade's reach (from the front it turns on you at more than three steps).

**Suites run on the final code, one after another, the tree left alone meanwhile** (suite and checks passed): strike200 (20) motion10 (7) creature-life (1) arms12 (47) partner19 (19) hud11 (55) guard (2) rules88 (12) height-combat (1) telegraphs (1) enemy-fx (1) look10 (81) gear87 (22) gear114d (31) hunters13 (56) callings126 (96) callings127 (97) phase1-integration (7) law (7) sidequests (29) companions (1) fp-feel (12) slowframes (5) story-i18n (17) text121 (68) pwa18 (89) desktop (73) order158 (12) security (26) together19 (32) r3narrow28 (27) hardcore (2) parish (94) longnight17 (68) ghost18 (17) mounts84 (25) kit12 (75) sync19 (74) heist16 (its own output, exit 0) roads86 (19) traversal (2) creatures (8) foundation (1) dread (18) ambient199 (3) presets (7).

Two went red in that run and are not this phase's doing:
- `flourish11`, "no swing, no trail": the idle weapon sways on the wall clock, so two pictures taken a moment apart could differ by the sway alone. A by-turns failure that was already there. The check now holds the clock still across the pair; three runs green after.
- `mast123`, the hound count at the mast (the known by-turns failure, `HANDOVER.md` §3 A2): red once, green on two reruns. Its cause is still Stage 1's to write down.

Three suites went red because of this phase and were mended:
- `creature-life` and `motion10` compare the foes' behaviour with the animations on and off. The first build read `e.facing` to decide who was behind whom, and `e.facing` is written by the animations. A rule must not depend on a picture: foes now have a heading of their own that only the rules write (`e.gaze`).
- `motion10`'s lantern trace places three idle foes round the traveller; they now face them, so they see them at once as before.

## Pictures (Cinematic, 3D view; preset and `R3D.active()` read before each film)

- `screenshots/polish/p200/p200-strike-legionnaire.gif`: the same seeded fight, old above, new below.
- `screenshots/polish/p200/p200-greatmaul-hound.gif`: a great maul's wind-up and a hound shoved.
- `screenshots/polish/p200/p200-parry.gif`: a parry staggering a Legionnaire.

`tools/dev/fightfilm.js` (new) films any staged, seeded fight and writes its trace; it is the tool for the fight baseline still owed.

## The code review (two reviewers, standards and spec)

Five must-fix and a dozen should-fix, all applied in one list:
- the advantage is stored in `advantages`, not `perks`: the first build's "four with the perk" still did nothing in play;
- the guest's blow (resolved on the host) had no blow from behind;
- a foe's wind-up was counted in float seconds and fell a step apart between sixtieths and thirtieths;
- a foe could be marked as winding when the game was not counting its blow at all (a hound afraid of glass, a netted or routed foe), and would then stand rooted and swing at the air;
- the guest was shown a "struck" frame where a wind-up began;
- the Wearer took the blow from behind; a wind-up or a shove survived a load or a change of map; the hold ignored the Hit-stop switch and held the host's sending in co-op; your shove went round the game's own way of moving you; and the blow from behind could not in fact be reached with a blade, which is the noticing change above.

The Vol VIII entry went in one commit after the first code commit (a slip against the rule); the review's fixes and its corrected entry are in one commit.

## Not done here, and why

- **Sound.** A foe's wind-up has no sound or caption of its own yet; the whiff uses the swing's sound. Roadmap C5 and C11.
- **The picture of the swing** is the one the game had (four poses per family). The wind-up now means something, but the motion itself is roadmap C10.
- **Ranged foes, casters and bosses' special blows** keep their own timing (`js/telegraphs.js`, `js/wilds.js`). Only blows in reach wind up here.
- **The guard on controller and phone** still re-arms while held (roadmap C3), which with a 0.47 s wind-up makes parrying easy on those inputs.
- **Tuning.** See the balance table.

## For the owner

1. Turn it on (Options → Graphics & access → Combat → New) and play `PLAYTEST.md`'s five-minute script. What feels wrong?
2. Should Sable's Ivory Nib-Knife strike four times from behind? [PROPOSED]
3. Three times from behind (four with a knife or the advantage), or four for everyone? See the top of this record.
4. Who notices what: is seeing only in front, and hearing 40% as far behind, right? It makes creeping up possible for the first time, in both settings.
