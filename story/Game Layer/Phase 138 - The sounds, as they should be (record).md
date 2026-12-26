# Phase 138: the sounds, as they should be (record)

5 Dec 2026. The owner: "I approve of the proposals. before we move to phase 115 I want to make sure all the sounds in this game sound like they are supposed to".

Every sound in the game was recorded from what the game itself sends out, measured, and checked against what the books say it is. Four groups were checked: the engine's own sounds (`js/audio.js`), the thirty-odd modules that make their own, the 33 music files, and the 9,125 voice lines. The measuring tools are `tools/dev/sndlab/lab.html` (one sound at a time) and `tools/dev/sndlab/field.js` (every place in turn, for its loudness, clipping, clicks and drone note).

## What was wrong, and what it is now

**Leaks: sound where there should be silence.**
- The lamp's whistle. Its flutter was wired straight into its volume, so it sounded at 1,760 Hz, about -53 dB, whenever the game was quiet. It now rides on a gain of its own, and silence measures as silence.
- The harbour's reef and surf (`js/cantabile17.js`) had the same fault, worse. Their shimmer swung ±0.35 around a level of 0.05, so the reef was seven times louder than meant, and it still sounded when the harbour stopped to count. The shimmer now rides on its own gain around 1, and the harbour's hush is silent.

**Sounds that were asked for and never made.** The floorboard's creak (`js/boards82b.js`) and breaking glass (`js/boar48.js`) called sounds that did not exist, so both were silent. Both are made now: a board giving under a foot, and glass going in a scatter of high rings.

**Sounds against the books.**
- **The Glass-Shot Pistol** was a "pew", a falling whistle. It is a flintlock: "The pan flashed and the pistol kicked his wrist back" (Book Two, Part One, ch. 4 to 7, l. 1365); "the shot was a physical blow" (Book One, MS l. 1570). Now the pan's flash, then the report and a low thump.
- **The bells** were pure octaves, a beep. A bell rings with a bell's partials: the hum under it, the minor third, the fifth, the bright upper ones dying first, and the clapper on the bronze. The cracked bell (`bellDie`) sags as it dies.
- **The Cacophony** (the hounds, the swarm, the Wearer, the weaverlings, the drowned, the dirges, the Weaver, the Unended Office, the Brood-Mother) were bursts of noise, a bark. The bestiary: "built of overlapping wrong notes ... they harmonize with you and drag your Signature sharp", and "Death ... sounds like a violin being tuned by someone furious" (Vol II). Now they are bowed wrong notes, a semitone and a tritone off one another. Their attack leans sharp, and their death is a string wrenched up and down until it lets go. The caption changes from "[A hound bays]" to "[Wrong notes, close by]" (French: "[Des notes fausses, tout près]").
- **The Quiets** hissed. "Nothing says anything at all, and then you cannot hear your own kitchen" (Vol IV). Now the world's sound goes out when a Quiet finds you, with only a faint ring in the ears, and comes back. This runs on a gain of its own after the master (the hush), so it never fights the master's own dips (`js/dread.js`) or the mute.
- **The Steam Golem** had no steam. Now it has iron and steam let off. The rest of the armoured (the Aegis, the Chord-Wardens, the Pressman, the Listening-Horn) are iron and stone, and none of them hiss.
- **Footsteps.** Stone was 16 dB under grass, and grass was a hiss. Both are levelled now: stone is a little louder than grass, grass is a soft brush, and wood is a hollow knock.
- **Clicks.** Every noise burst started at full volume and clicked. Each now rises over 3 ms.

**The drone takes the realm's note.** The drone under the world was 174 Hz everywhere. It now takes the note of the realm you stand in, as `SOULS91.noteOf` names it (Phase 89's figures, ruled 15 Nov): the Reach 174, the Heights 528, the Woods 741, the Coast 639, the Rift 852. Each note is folded down into the drone's own octave (174, 132, 185, 160, 213 Hz), with its quarter-tone-wrong partner and its sub following. The field recorder checked all 108 places: each one's drone is its realm's note.

**One voice cast against the books.** Sergeant Vause of the Quarry Gate is "(f, 30s, Synod)" (Vol II) and "She counts heads in and out" (Vol VIII). The automatic casting gave her a man's voice, because her profile's pitch was 184 Hz, one short of its line. She has a woman's voice now (`af_river`, in `tools/voices/cast.py`), and all 63 of her lines were recorded again. Her median pitch was 143 Hz and is now 172 Hz. Every other casting was checked against the books' pronouns for its character, and every other one fits. Children are deliberately cast in a child's voice.

## What was checked and is right

- **Every place** (`field.js`, all 108 maps): no clipping, no clicks, no peak over -17 dB, and the drone on the realm's note.
- **The music:** 33 files. All are loudness-matched at about -17.5 LUFS, except "The Deacon of the Unrung Bell", which is meant to be almost silent ("almost silent", in its score). The boss themes' loop seams were played across in the browser, and none drops out. The long silences at the ends of the area pieces fall in the gaps the score leaves between pieces, not in a loop.
- **The voices:** 9,125 lines. Every line has its file and every file has its line. None is cut short or overlong for its words, every character's loudness sits within 5 dB of the rest, and none clips.

## Files

`js/audio.js` (the sounds, the hush, `setNote`); `js/sounds138.js` (new: tunes the drone on every `loadMap`); `js/cantabile17.js` (the shimmer); `js/access.js` and the three locales (the hound's caption); `tools/voices/cast.py` and `voices/p16h_vause/` (Vause); `test/sounds138.test.js` (new); `tools/dev/sndlab/` (new: the lab and the field recorder).

## Invented here

- The sounds themselves are the game's own making, from the books' descriptions: no book writes down a bell's partials or a pistol's waveform.
- The ring in the ears under a Quiet [PROPOSED]: the books give the silence, not the ring.
- Sergeant Vause's voice is new. Her sex is the bible's.

## For the owner

Nothing in this phase needs a ruling. If any sound is not how you hear it in your head, name it and it will be changed.
