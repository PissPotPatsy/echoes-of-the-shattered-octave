# Phase 219: eight seconds, the press at the neck

24 December 2026. Branch `p219-the-eight-seconds`. The owner, 19:48: "yes change the way the proctor fights I like that idea. From now on before a decision is made about the animations or fighting style consult the lore and build off of that".

## The books first

Every line below was read before anything was built (his standing rule).

| What the books say | Where |
|---|---|
| The rods "were made to break a person quietly" | Book One ch. 15 l.104 |
| Hurt, "he went for his belt"; he struck the press against a pillar and the glass arm locked | ch. 15 l.112, l.120 to 126 |
| "eight seconds of contact between him and being nobody" | ch. 15 l.128 |
| "with his rod up and his fork low, the way they were trained" | Book Three, Part Two l.1317 |
| "if one fork touched her neck for eight seconds she would be a core on a felt pad" | l.1327 |
| "his hand-fork pressed to the back of the boy's neck, under the skull" | l.1343 |
| Against Kaelen: the glass arm first, then "At the back of Kaelen's neck" | l.1617 to 1621 |
| The eight seconds: surprise; "a kind of straining"; at four, five, six he "began to look *relieved*"; "At seven he stopped looking like anybody" | Book One ch. 18 l.148 to 150 |
| "you can't move, because the fork's got you, and you can't speak", and "it doesn't hurt" | Book Three, Part One l.1425 to 1427 |
| What interrupts one: Lyra's marble finial as he bent over Kaelen; Nineteen's carbine-butt (too late); Kaelen throwing off a man who had lost his press | ch. 15 l.132 to 136; Part Two l.1353 to 1357; ch. 15 l.176, l.194 |
| His own surrendered name stops him dead, for perhaps a second and a half | ch. 15 l.184 to 188 (in the game since Phase 214) |
| Lyra's whistle, a hair flat, breaks the lock on the arm | Part Two l.1623 to 1637 (after the game's time; not used) |

What the books give differently, and what was done:
- **Its size.** "about the size of a hand" (Book One ch. 15 l.116), "long as a forearm" (Book Three, Part Two l.1313). The painting's stands.
- **Tearing loose.** In the books nobody breaks the hold itself: "you can't move". The owner's ruling lets a player struggle.
- **What is left.** In the books the pressed go on breathing, as Hollows, and Book Three finds a way back for some. Here it is death, as ruled.
- **When it is drawn.** In Book Three they come with it already in hand, as one does in Book One (ch. 15 l.168). The owner's ruling of 18:03 stands for the game: "on his belt until a blow lands".

## How he fights now

1. **The rod,** as before: the blow across the shoulders and the blow at the head, in turn.
2. **A blow lands,** on anyone: he draws the press. Against a glass arm he strikes it first, and the arm locks.
3. **His next blow is the press at your neck,** with the same wind-up as any other: rod up, press low. Slip it, parry it or walk out of it, and it goes back on his belt.
4. **If it lands,** it does no harm of its own. He closes on you and holds you. You cannot walk, swing or sing. The note sounds, 741, held and swelling. Your name stands on the screen and goes letter by letter, from the first second to the seventh.
5. **Break free:** every swing, Song, use or new step is a struggle, and Strength counts. Holding a direction, or the phone's stick, struggles by itself about three times a second. A struggle counts in full for three seconds, half until six, a quarter after that: you begin not to mind.
6. **Or be saved:** anything that hurts him, stuns him or parts you breaks the hold: a partner's blow, a companion's.
7. **At eight seconds you are nobody.** The death screen has its own words. In co-op you go down, as from any blow.

Freed by your own struggles, he reels for 0.9 s and hangs the press back.

**One foe holds you at a time:** a Legionnaire does not take the arms of someone a Proctor has by the neck, and the other way about.

## Co-op

- The host's Proctor can hold the guest. The guest's own page shows its name going and takes its struggles; the host counts them (at most twelve a second).
- Both see the same moves. The foe's packed state carries two more bits (8192 the press at the neck, 16384 the press drawn), and the network version goes from 4 to 5.

## The pictures

New moves in `js/moves214.js`: the blow and the draw (two), standing and walking with the press drawn, the wind-up, the reach, the hold, the miss, and the flinches, kneel and stagger with the press in his hand. Each is painted only when first needed.

## Invented [PROPOSED]

- **The numbers** (`PRESS219.B`): a hold takes 14 struggles' worth to break (0.6 of that on the Narrative difficulty); a struggle is worth 1 plus Strength over 100; the three-second and six-second steps; 0.9 s of reeling.
- **The words** (`PRESS219.TX`), the death screen's among them.
- **The name on the screen losing its letters,** and the lilac at the edges of the view.
- **The guard, the reach and the hold** as posed.
- **The rules round the hold:** a press that fails goes back on his belt; a companion's blow, a stun or distance breaks the hold; torn loose, 2.5 s before another may take you; in co-op the eight seconds put you down, as any blow does, where he approved "dead".

## Seen on the way, for later

When a Proctor dies the game still says "The bell goes still", the Legionnaire's line. He is no bell. Not changed here.

## Two older co-op faults found on the way, and fixed

- **A blow with no wind-up** (`js/strike200.js`, since Phase 200). On the step in which a foe turned from one traveller to the other it could strike at once: the wind-up was reckoned for the one it had been after, and the blow went to the one it turned to. It winds up first now, whoever it turns to. Only in co-op; alone, nothing changes.
- **A blow the guest did not see.** On a slow page the picture of the blow with the press ran on into the next blow, which was then not shown. It is shown now.

## The review (24 Dec) and what was fixed

Two reviewers, one for the code and one for the lore and the documents.
- **The partner might not go down at eight seconds** if the Proctor had turned to the host meanwhile. Now it is done there and then.
- **A guest who dropped out while held** was counted out and came back with no health. He now lets go.
- **The name, the lilac and the note stayed on** over a pause, a panel and the title screen. They now wait, and go on after it; the title or death ends the hold.
- **A host put down by another foe** was still held. He now lets go.
- **A door could be opened while held.** Now that is a struggle, like a swing.
- **No moment's grace** after tearing loose, with a second Proctor near. 2.5 s now.
- **A second Proctor's rod blow** was drawn as the press on the host's page. Fixed.
- **The death text said it did not hurt,** which Book Three keeps for Tessa Wray to tell ("the thing nobody tells you"). Cut.
- **Left:** a host put down by the press, and not lifted in time, reads the game's older death words.

## The checks

- `test/press219.test.js`, new (17 checks): the draw, the hold, the letters, eight seconds (to within 0.15 s), four ways of struggling, the fading, what breaks the hold, the slip and the parry, the glass arm, one hold at a time, the moves drawn, no random numbers, the note.
- `test/coopproctor217.test.js` (18, was 9): the hold on both screens, the guest's name, no step, the partner down at eight seconds, the guest tearing loose.
- **Suites, all green:** press219 (17), coopproctor217 (18), moves214 (37), moves203 (23), net19 (58), order158 (12), seize205 (11), strike200 (20), partner19 (20), sync19 (75), coopstorm213 (17), callings127 (97), callings127b (55), malting61 (24), heist16 (115), cutter68 (23), air93 (19), own124 (12), gear201 (73), gear114d (31), creatures (8), body21 (12), folk20 (16), telegraphs (1), guard (2), fp-feel (12), hunters13 (56), hardcore (2), souls91 (29), daily18 (53), extras17 (65), longnight17 (69), flume16 (93), deep16 (59), slowframes (5), height-combat (1), far14 (14), enemy-fx (1), saves167 (9), paintfolk76 (41), access (47), pwa18 (89), desktop (73), voices (14), spatial-audio (42), air11 (64), bestiary20a (4), dread (18), flourish11 (13), folk14 (25), gear87 (22), ghost18 (17), greening14 (49), hud11 (55), kit12 (75), look10 (81), motion10 (7), night13 (13), props14 (72), rigging12 (108), ripples (31), rules88 (12), security (27), sound207 (29), sprites21 (9), tavern11 (21), together19 (36), callings126 (96), r5grove31 (17), skies14 (51), creature-life (1).
- `together19`, `callings126` and `skies14` failed one check each in the long run and passed in full when run again alone. `callings126`, which has a proctor in it, was run twice more, green both times.
- `arms12` is red in two spear checks, on main alike: not this phase.
- **Tests taught:** `moves214` looks at the rod alone, and `creature-life` compares the raw step of a foe from before every later rule, so both put the press aside with the tests' own switch. `net19` expects co-op version 5.
- **One fault the long run found:** the moment's grace after tearing loose was kept across a reload. It is cleared now, with a test.

## Skills used

`octave-phase-cycle`; `tdd`; `motion-design` for the draw, the guard and the hold; `diagnosing-bugs` for the guest that skipped the reach and the fist that slipped off the rod; `requesting-code-review`.
