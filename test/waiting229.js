'use strict';
// The game's words brought up to the books (Phase 229, 30 Dec 2026): English changed that day and not yet put into French.
// The owner, 16 Dec 2026: "don't worry about doing anything in French anymore, I'll get back to it at some point". Each changed line
// waits here by name, a piece of its new words, so that nothing older can lose its French unseen. (No test of its own: the suites read it.)
const WAITING = {
  'js/ash50.js': [
    "There are twenty-two of them on deck and nowhere",
    "I signed for every one, and I knew what was in the crates by the fourth run, and I kept taking the work, because I owed four hundred and eighty sovereigns on the Kestrel's tanks and had sixty.",
    "and the green running down the Greenroot road",
    "Glass-fire, by the North Gate, burning a ring in the green.",
    "put something in the phase port, and the lock threw.",
    "His voice is shaking slightly, and",
    "I've thought so for ten years.",
    "His voice is shaking slightly, and he is working hard to stop it.",
  ],
  'js/bell69.js': [
    "The fire came along the bottom tier first.",
    "Solenne had lain awake in the dark beside them for three hundred nights and she knew every one of them by her voice, and she knew them now.",
    "There was only the Pure Note, louder than they had sung it on any morning of the three hundred, because they had never before had so much to say.",
    "Solenne saw the joy come into his face, and the tears run down it.",
    "By her left shoulder, under the hem of a white shift, a small hand was still moving.",
  ],
  'js/blacksquare96.js': [
    "is rung at noon, and at the fourth hour.",
    "It rings at noon, and at the fourth hour.",
  ],
  'js/boards82b.js': [
    "The levy notice of the summer of 417",
  ],
  'js/boots125.js': [
    "<i>One.</i> Twenty-two people on the deck.",
    "because she had been ten years at sea and knew exactly",
    "\"They were given out a month before the first drill, off the census, street by street.",
    "Daughter of Lamorna and Tam Sowerby",
    "She is in the stack behind you. This consignment. The eleventh.",
  ],
  'js/canopy146.js': [
    "something is speaking, low and thin and wavering.",
    "The basin round the roots. Two feet of lit water.",
  ],
  'js/coda.js': [
    "DEFEND THE SINGERS is three words long",
    "whole and warm and thirty-three years old",
    "over the pair of them with its left hand open and nothing in it, and the lamps",
  ],
  'js/conservatory59.js': [
    "and a fire of dry water-reed burning low",
    "Dry water-reed, burning low and clean.",
    "A fire of water-reed",
  ],
  'js/couriers.js': [
    "said it herself, in the Ashfall of 416, if",
    "I am told that he stopped, and said his name, once, and went back to the pump.",
    "Hew Callan has been told the year. He took it the way a man takes a blow he saw coming, and then he asked for a pen.",
    "I have two things left in the inventory: the taste of the Veil's bread, and a name.",
  ],
  'js/cutter68.js': [
    "standing over the Malting, and nothing went up out of the willows at the noise, because there was nothing in the Spectral Woods to go up.",
    "over the rail into the mist between the willows without breaking stride, and the man made no sound going down, because he had been trained not to, and then there was the sound of the road.",
    "The hand was closing on the mesh, not hard, as a child closes its hand on a moth that it means to keep.",
    "<i>One</i>, thought Vane, from habit, and found that there was no two.",
  ],
  'js/data.js': [
    "He read it standing up in two feet of water, twice",
    "setting a table that stands in two feet of lit water",
    "in the Ashfall of 416; it is leaf nine",
    "ated fourteen months before the Fracture",
  ],
  'js/game.js': [
    "Then he leans, and the handle goes down, and he goes back to it.",
    "Hew Callan is at the pump, up and down, up and down. He does not stop again.",
    "saying his own name, with Mags Harker's hand in his.",
    "who had his name for as long as it took to say it, is still at the pump.",
    "Leave him to it.",
  ],
  'js/grafters67.js': [
    "She has watched them come every Rootday for three years.",
    "She held the lamp for Bettany at half the births in the Hollow, and she has sung",
  ],
  'js/grove.js': [
    "A Hollow woman in a Whisper-Grove apron that has not been washed in three years stands",
    "in a Whisper-Grove apron that has not been washed in three years, a basket",
    "sunk two feet under its own lit water",
    "Two feet of warm, lit water.",
    "set in two feet of lit water.",
    "set in two feet of water.",
    "dated fourteen months before the Fracture",
  ],
  'js/grove31.js': [
    "74,611 at twenty a night is ten years and a hundred and thirty-one days.",
    "that you can still read: ten years and a hundred and thirty-one days.",
  ],
  'js/heights92.js': [
    "The harbourmaster",
  ],
  'js/herald66.js': [
    "Three and a half at the casing, after a Steam Golem and a boiler's worth of working noise.",
    "had then not looked at the sum since, which was its own kind of arithmetic.",
    "He wrote the number on the deck-beam under the last of the names, in charcoal, and sat looking at the column.",
    "<i>1 · 2½ · 3 · 3½ · 4 · 4½</i>",
    "Nothing had failed to come at them in eighteen days.",
    "He wrote it on the deck-beam under the last of the names:",
    "Charcoal on the deck-beam, under the last of the names:",
    "and he read from a sheet with a black ribbon and the ink hardly dry, in a clear carrying voice, and his hands shook the entire time and he did not let it get into his reading, and Kaelen found that he respected him enormously.",
    "which he had sworn in the spring he would never do again.",
    "The four after those were the ones on the rope above his father, and the fifth was the old man in the knitted cap, who had held his breath.",
    "in the hold of a skyship flying west",
    "Nan Ambry",
    "Eli Purley. Sam Purley.",
    "Joan Loveday. Esau Lidgett. Harrow, at the gate.",
  ],
  'js/kestrel16.js': [
    "down the ladder into two feet of warm, lit water",
  ],
  'js/malting61.js': [
    "in a Whisper-Grove apron that has not been washed in three years, carrying",
  ],
  'js/manifest53.js': [
    "\"Forty thousand, one hundred and nine, Ketter Dell, nineteen, fuller's apprentice, who said he was twenty—",
    "because you had not complained about the noise; and this summer it stopped wasting straw.",
    "They were given out a month before the first drill, off the census, street by street.",
    "Daughter of Lamorna and Tam Sowerby",
    "Your mother is Lamorna and your father is Tam",
    "in the flat clear voice of a woman reading a will:",
  ],
  'js/maps.js': [
    "set in two feet of water.",
  ],
  'js/meadow49.js': [
    "The rusted bars are bent aside, not much wider than a boy.",
    "From the Hedge, from the mouth of the culvert, somebody begins",
  ],
  'js/organum179.js': [
    "a small man, small as a sparrow is small, and neat, in a coat",
  ],
  'js/prologue17.js': [
    "There has been snow on the Greenroot road once before in your life.",
    "The Kestrel set you down on the Greenroot road, two days out, on Memoryday, because the snow had shut every field nearer.",
    "At the fifth milestone a branch comes down",
    "You stopped counting at the fourth milestone, at sixty.",
    "There is cold earth, and a small shape under it that has stopped.",
    "Now the thorn is bare and the wool between the roots is sodden, and",
    "The Hedge spoke out of the thorn in the voices of Oakhaven's dead, and she climbed into it toward one of them, with you standing on the mounting-block screaming at her not to answer.",
    "It is low, and warm, and a little hoarse, as it always was at the end of the day, from singing in the orchards.",
    "But for forty-one nights a thing sat on the other side of this thorn, at the dead hour, and said your name the way he used to say it across the reed-rows.",
    "It takes you some time to write it.",
    "Behind you, through the grey thorn, the voice says your name once more, as it always said it, with",
    "He puts his other hand to it.",
    "He stands in the leaves with the lantern held up, as if he is afraid that if he moves you will not be there.",
    "He stands in front of you, breathing, and then, as you lift something that might break, he puts",
    "Nothing comes out but breath, and a long raw pull low in your throat where the torn place is.",
    "write on it, with your stiff fingers",
    "It is only the two letters.",
    "\"Nobody's said it today, Cantor.",
    "Two days on foot since the Kestrel set us down on the Greenroot road.",
    "The wind goes through the bare thorn and does not even whistle. Good, you think.",
    "An oak-limb as thick as your thigh, across the road in the snow. It is only wood.",
    "\"Nullday night. Last night. At the dead hour. All at once.\"",
    "have called it that since Ashfall, and the name has stuck.",
    "\"Lark. Come round where I can see you.\"",
    "The sixth milestone.",
    "The seventh milestone.",
    "The eighth milestone.",
    "\"Lyra-lark.\"",
    "Lyra-lark.",
    "\"Lyra-lark. Is that you?\"",
    "Through the grey thorn, a man's voice: \"Lyra-lark.\"",
  ],
  'js/refusal114.js': [
    "something turns over, as a sleeper turns over when a door bangs in the house, and settles.",
    "Your arm leans east, very gently, as a compass needle swings toward iron.",
  ],
  'js/rope45.js': [
    "The Drift-Kestrel comes down to a hundred feet and holds there",
    "You go up the knots between two loads of children, a hundred feet with the green",
    "over the rail and down into the mud",
    "she is forty feet lower than she was ten minutes ago, and the iron-oaks on the common are not forty feet lower than",
    "Vane at the wheel, holding her there, counting them",
    "From up at the rail, Vane, counting them onto the deck:",
    "He has seen it coming, and he does what he was taught: he shuts his mouth and holds his breath, his cheeks round with it, like a boy's under water.",
    "She stops, each time, to hear if it is answered.",
    "Twenty-two people on the deck.",
    "and twenty-two people go into the green with you",
    "the Kestrel sheds the better part of eight hundred pounds and",
    "Twenty-two aboard, nine of them children",
    "Esau Lidgett, the old man on the rope",
  ],
  'js/rumours.js': [
    "The ones either side stopped to listen, they say, as if someone had said something rude.",
  ],
  'js/sidequests.js': [
    "the year the old king of the Peaks went into the glass",
  ],
  'js/thread70.js': [
    "practising for seven hundred and twenty nights",
    "It has forty-one of her nights —",
    "that was ever ten years old on a stile",
    "On the fifth a man in grey brings her a chair.",
  ],
  'js/valley180.js': [
    "The Valley of Velocity is not wide.",
  ],
  'js/whitemile97.js': [
    "in four ranks of ten, coming down the white street as a procession comes, step and step and step.",
    "It stands up over the peaks cracked down one side, and the crack is black.",
  ],
};
const ALL = Object.values(WAITING).flat();
const WHOLE = new Set(["Nan Ambry", "Eli Purley. Sam Purley.", "Joan Loveday. Esau Lidgett. Harrow, at the gate.", "The sixth milestone.", "The seventh milestone.", "The eighth milestone.", "\"Lyra-lark.\"", "Lyra-lark.", "\"Lyra-lark. Is that you?\"", "Through the grey thorn, a man's voice: \"Lyra-lark.\"", "The harbourmaster", "A fire of water-reed", "The Valley of Velocity is not wide.", "Esau Lidgett, the old man on the rope", "Leave him to it."]);
const plain = (t) => String(t).replace(/\s+/g, ' ').trim();
const waits = (t) => ALL.some((w) => (w.length < 40 && WHOLE.has(w) ? plain(t) === w : plain(t).includes(w)));
module.exports = { WAITING, waits };
