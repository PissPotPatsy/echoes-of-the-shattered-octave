# Phase 124: the portrait prompts, one for each face still to paint

24 November 2026. This page says where the list is and how to use it. The list itself is long (93 named people and 48 pool rows) and lives in the repo:

- `story/Game Layer/Phase 124 - the portrait prompts, one for each face still to paint.md` (to read: each person, their true age, whether the books describe them, and their prompt subject)
- `tools/faces/PROMPTS.tsv` (the same as a table, with what was left out of each and why)
- `tools/faces/MANIFEST.tsv` (the ones already painted, with their seeds)
- `tools/faces/TEMPLATE.txt` (the fixed wording)

Branch `p124e-faces` until the next batch of faces merges; then main.

## How to use a prompt in any picture tool

Ask for a square picture. The whole prompt is the fixed opening, the person's subject, and the fixed closing:

> Close-up head-and-shoulders bust portrait, a muted realistic oil painting for a grim low-fantasy role-playing game. The face fills the upper two thirds of the picture, cropped at the upper chest. Subject: **<the person's subject>** Facing the viewer, centred. Plain, nearly black, dark warm brown background with nothing in it. Soft light from the upper left, earthy muted colours, soft painterly brushwork. No text, no lettering, no border, no frame.

- **Ages are worded older than they are meant**, because the tool that was used (the Z-Image-Turbo Space on Hugging Face) paints people young. The true age is given beside each person. In a tool that paints ages truly, use the true age.
- A bust this size cannot show what is held in the hands, so hand-held things were left out.
- The picture is brought down to 96 by 96 and saved as `img/p_own_<name>.jpg`, with one row in `FACES124.OWN` (`js/faces124.js`); `test/own124.test.js` checks it.
- Before a person is painted, their entry is read once more against the code and, where the books describe them, the book.

## How the list was made and checked

A reader turned the looks brief (`Phase 124 - the looks of everyone who borrows a face (a reader's brief).md`) into one subject per person. The Commander then:

- looked up every book quotation in the brief in the books (63 quotations; the eleven a machine check could not match were read by eye and are the bibles' own lines with their italics, or lines quoted from the game's code);
- listed and read every word in a prompt that its entry in the brief does not contain;
- struck two inventions this world does not have: a wooden cross on Abbess Coriel and a rosary on Sister Clemence;
- set Pennick to about twenty-two ("the boy" in Book One, manuscript l. 1657; twenty-four at his death, Book Three Part One l. 557).

## The pools are held

A pool is many people who share one figure (the Oakhaven townsfolk, the road-walkers, the Hollow loops, the mourners, the night-hummers, the Umbral folk, the mast-crew, the watchers, the Flambeaux of the winch). The reader wrote several faces for each, and that variety is the reader's own [PROPOSED]. The game can show one face per figure today, so a pool needs a small change first: each person in a pool picks one of its faces by a fixed rule, never by chance. That is a later step.

## Where the faces stand

Nine painted and in the game (Phases 124c and 124d). 246 entries still borrow. The owner's free Hugging Face account allows about nine pictures a day.
