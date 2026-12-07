# Phase 145: the Weeping Canopy (prototypes, for ruling)

7 December 2026. The owner asked what the Weeping Canopy looks like by the books, then accepted the proposal of a grown willow spire and asked for three prototypes: "It says its weeping and a canopy so lets give it a canopy. The lore says roots thick as towers so I'd imagine its a very very large spire. Make it look beautiful. Remember veins of lilac crystal."

## What the books fix

- A spire of **fused wood and crystal, a kilometre high**, **grown into the forest rather than built on it** (Vol I l. 311; Vol II, Whisper-Grove; Book Four Part One ch. 4).
- It stands among **silver weeping willows in phosphorescent pools**, in **permanent lilac twilight**, with the pools **lighting everything from below**, and **lilac mist at ground level, always** (Vol I; Vol II's sensory palette).
- Its **roots run a kilometre down under the Woods, thick as towers, white and silver**, and hold the archived dead (Vol V, the Stacks; Book Four Part One ch. 4).
- The Grove calls it the first willow; the Church calls it the Spire of Memory (the game's own library, ruled canon as sayings).

Nothing fixes its width, its crown or its colour. **`[PROPOSED]`, in all three:** a weeping crown; a trunk of braided strands of silver fused wood round a core; **veins of lilac crystal** running through the bark, roots and boughs; buttress roots as thick as towers (40–70 m across) arching out through the willows into the pools; fronds silver-green at the bough washing to lilac at the tip, many tipped with beads of lilac crystal.

## The three

All three are drawn at full scale in metres, with the willows (about 30 m) for scale, from the Sunken Court at eye height and from about 3 km off over the willow-tops. The pictures are in `screenshots/p145/`.

| | From the Sunken Court | From 3 km |
|---|---|---|
| **A. The First Willow** | `145-canopy-A-court.jpg` | `145-canopy-A-far.jpg` |
| **B. The Spire that Weeps** | `145-canopy-B-court.jpg` | `145-canopy-B-far.jpg` |
| **C. The Lantern Canopy** | `145-canopy-C-court.jpg` | `145-canopy-C-far.jpg` |
| **D. B's spire under A's canopy** (asked for, 7 Dec) | `145-canopy-D-court.jpg` | `145-canopy-D-far.jpg` |
| **D at night** (asked for, 7 Dec) | `145-canopy-D-court-night.jpg` | `145-canopy-D-far-night.jpg` |

- **A. The First Willow.** It is the Grove's first willow grown to a kilometre. The trunk is about 500 m across at the foot, flaring into the roots, and the crown is one great weeping dome about 1.2 km wide. From under it you see the trunk climbing into a falling curtain hung with crystal.
- **B. The Spire that Weeps.** It is the most "spire": a needle of fused wood 1.15 km high with a crystal point that catches the light. Its crown hangs in three weeping tiers, like a bell-tower of willow. The roots spread widest at the foot, and you can see the most sky round it.
- **C. The Lantern Canopy.** It is the most "canopy": the crown arches out about 1.7 km and pours back down to the pools all round, so the Grove stands *under* it ("the Canopy keeps the whole Grove"). From outside it is a weeping dome; from inside, a cathedral of hanging fronds lit by crystal.

- **D. The Spire under its Canopy** (the owner asked to see B with A's canopy). B's braided needle, 1.15 km with its crystal point, rises clean through the First Willow's single weeping dome (about 1.2 km across, its top near 1 km). The point stands above the dome. The trunk's foot is about 460 m across, and its roots are thick as towers.

- **D at night, and the crystals twinkling** (asked for, 7 Dec). The crystals at the frond tips each flare on their own, slowly: dim, then a bright point for a second or two, then dim, once or twice in a 12-second loop, each at its own moment (`145-canopy-D-twinkle-night.mp4`, `145-canopy-D-twinkle-dusk.mp4`). The night is moonless and follows the game's deep night sky (Phase 113b, approved 22 Nov): the Chord as a river of stars with dust lanes and a bright core low on the horizon, eight faint note-stars along it in the notes' colours, three far galaxies. The twinkle is [PROPOSED]. Make them again with `node tools/dev/canopy145/shoot2.js frames "v=D&view=court&night=1&anim=1" <dir> 96 12`.

## Where the books put it, and who lived by it

- **Where:** "grown into the forest rather than built on it" (Vol I); "at the heart of the Woods" (Book Four Part One ch. 4). In Book Four the frozen path from the House of the Veil forks: the left way goes to the Canopy, the right down into the deep Woods. The Moot clerk's history (in-game library) says it is seen "from any street in the Grove, if you look up past the roofs", and that the House of the Veil is "a long day's walk" away, with the roots coming through its cellars. No book puts it in the plaza.
- **What it is for:** it is the Memory Anchor (741 Hz). Its Echo caught each soul that died within its reach as the soul decayed, and held it in its roots: the old faith's heaven, the Veil's "stacks". The god in it, the Chorister of Memory, has recited the names of the 74,000 Unstrung since 416. Silenced, not destroyed, it archives nothing new, and the dead already in it are aware.
- **Who lived there:** the Grove grew up *around* it ("people like to live near something that remembers"); it was a city of about 74,000, with a Moot, joiners, coopers, lamp-makers, carters and schools, and those 74,000 still live there as the looping Unstrung, in their own homes. No book has anyone living on or in the tree; the only ones in it are the archived dead in its roots.

## What building it in the game would mean

The Sunken Court map is about 110 m across, so any of these is far larger than the map. In the 3D view it would be drawn as one mesh standing beyond and above the map: the court would sit among its roots, and the crown would fill the sky overhead. The classic view, which draws every wall one unit high, would show its foot and a painted silhouette in the sky. The current one-cell column (P1.2) is replaced by whichever the owner picks.

The prototype page is `tools/dev/canopy145/proto.html`, drawn in Three.js: `?v=A|B|C&view=court|far`.
