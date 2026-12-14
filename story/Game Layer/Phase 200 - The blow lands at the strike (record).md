# Phase 200: the blow lands at the strike (record)

14 December 2026. Fable 5.2. Branch `p200-strike`. The owner, 14 Dec: "the 4x damage from behind needs to be added. work on the blow being decided at the tick, there needs to be some windup. every attack, defend and hit should feel like there is weight behind each of them."

Skills used: `octave-phase-cycle`, `mattpocock-skills:tdd` (the test first, red, then the module), `agentic-council:motion-design` (the timings and the Reduce motion forms below), `mattpocock-skills:code-review` (two reviewers before the merge).

## What was wrong (read in the code, `army/POLISH/COMBAT_AUDIT_CODE.md` §2, §3, §11)

- **Your blow was decided at the click.** `attack()` in `js/game.js` found the foe, rolled and dealt the harm in the same call that started the swing's picture. The weapon had not moved.
- **A foe's first blow had no wind-up.** Its cooldown starts at nothing (`hydrate`: `e.cool = 0`), so it struck on the first step in reach. Its wind-up pose only ever showed before later blows.
- **A wind-up could not be stepped away from.** The cooldown counts only while you are in reach, so stepping out froze the blow and stepping in again took it.
- **The blow from behind was promised and never read.** The Combat roadmap ticked it; a perk was sold for it; three weapons' descriptions name it. Nothing in the code looked at where you stood.

## What is built

### The blow from behind (in both settings; `js/game.js`)

A foe that has not noticed you (idle, or looking into a noise) and is struck from behind takes **three times** the blow; **four times** with the Carder's Knife, the Throwing Knives, Sable's Ivory Nib-Knife, or the perk Shadow of the Culvert. "Behind" is the same third of the circle the pickpocket's "Behind" uses, from the heading the foe's picture shows. A foe already after you takes the plain blow. Staged, harmless figures (the `passive` state) are left out. No random number is drawn for it.

These are the game's own numbers, from its own text: the Combat roadmap ("3× critical damage (4× with Carder's Knife or throwing knives)") and the perk ("4× damage instead of 3×"). **[PROPOSED]:** that Sable's knife counts as a four ("devastating from behind" in its description).

### The blow at the strike (`js/strike200.js`, behind the switch)

Options → Graphics & access → **Combat: New / As before**. It is **As before** until the owner says otherwise. Off, the module does nothing.

| | As before | New |
|---|---|---|
| Your swing | Decided at the click | The weapon draws back; the blow is found, rolled and dealt 40% of the way into the swing (20% for a shot), the step the picture shows it coming through |
| How long | The swing's own time | The same. Nothing is slower. A sword winds up 0.17 s, a knife 0.10 s, a great maul 0.45 s, because their swings are that long |
| A foe that steps away | Already struck | Missed |
| A foe's blow | First one at once; later ones after a 0.38 s pose | Every blow winds up: hounds 0.30 s, most 0.45 s, the heavy 0.60 s, a Steam Golem 0.75 s. It is committed and does not follow you while it winds |
| Step out of reach | The blow waits for you | It finds air ("… swings wide.") and the foe is open 0.35 s longer |
| Parry | No harm | No harm, and the one who threw it staggers 0.9 s |
| A blow you take | Harm | Harm, and you are shoved back (0.08 to 0.55 of a step, by the share of health lost; half if blocked; never off a ledge). A blow of 12% of your health or more breaks a swing you were winding |
| A blow you land | Harm | Harm; a light foe is shoved (up to 0.6 of a step), a heavy one barely, a boss not at all; a blow heavy enough for the foe breaks its wind-up; the world holds for one to three thirtieths by the weapon's weight; the view jolts |

All the numbers are **[PROPOSED]** and sit in one table at the head of the module (`B`).

**Reduce motion:** no jolt of the view; the hold is one thirtieth whatever the weapon. **No flashes:** nothing new flashes.

## The rules kept

- **No `Math.random`.** A swing draws exactly the numbers it drew before, at the strike instead of the click (`test/strike200`: "the same blow").
- **Counted in steps.** Every timer is a whole number of ticks of 1/7200 s summed from the step (a sixtieth is 120, a thirtieth 240), and every threshold is a multiple of 240. The test plays the same swing in sixtieths and in thirtieths and the blow lands on the same instant.
- **Nothing reads the wall clock; nothing is saved.** A swing in the air is not kept by a save.
- **Co-op.** The host runs the foes: one that is after the guest winds up against the guest and strikes the guest (tested), and the host is not shoved by it. The guest's own swing winds up on the guest's page before it is sent. The wind-up pose's lead is asked of the same function on both pages (`js/sync19.js`). **Not yet:** the guest does not see the host's hold or shoves as anything but the foe's place changing, and each page has its own switch. If the two differ, the host's decides what foes do.
- **The old game is untouched with the switch off:** `anim.js` and `sync19.js` ask `STRIKE200.windOf()`, which answers the old 0.38 s.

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

`test/strike200.test.js`, 15 checks, written first (13 red before the module existed):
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
11. Reduce motion: the shortest hold, no jolt;
12. from behind: ×3, ×4 with the knife or the perk, ×1 seen or from the side;
13. co-op: a foe after the guest;
14. the Options row; 15. no page errors or warnings.

Suites run on the branch: see the pull request.

## Pictures (Cinematic, 3D view; preset and `R3D.active()` read before each film)

- `screenshots/polish/p200/p200-strike-legionnaire.gif`: the same seeded fight, old above, new below.
- `screenshots/polish/p200/p200-greatmaul-hound.gif`: a great maul's wind-up and a hound shoved.
- `screenshots/polish/p200/p200-parry.gif`: a parry staggering a Legionnaire.

`tools/dev/fightfilm.js` (new) films any staged, seeded fight and writes its trace; it is the tool for the fight baseline still owed.

## Not done here, and why

- **Sound.** A foe's wind-up has no sound or caption of its own yet; the whiff uses the swing's sound. Roadmap C5 and C11.
- **The picture of the swing** is the one the game had (four poses per family). The wind-up now means something, but the motion itself is roadmap C10.
- **Ranged foes, casters and bosses' special blows** keep their own timing (`js/telegraphs.js`, `js/wilds.js`). Only blows in reach wind up here.
- **The guard on controller and phone** still re-arms while held (roadmap C3), which with a 0.45 s wind-up makes parrying easy on those inputs.
- **Tuning.** See the balance table.

## For the owner

1. Turn it on (Options → Graphics & access → Combat → New) and play `PLAYTEST.md`'s five-minute script. What feels wrong?
2. Should Sable's Ivory Nib-Knife strike four times from behind? [PROPOSED]
3. Three times from behind without a knife or the perk, as the game's text has it, or four for everyone? You wrote "the 4x damage from behind"; I built what the game's own text promises (3, and 4 with the knife or the perk) and can make it 4 for all in one line.
