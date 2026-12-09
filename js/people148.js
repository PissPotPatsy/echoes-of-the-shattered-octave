// ============================================================
//  people148 — Phase 148, the peopled places (the owner's standing rule of 7 Dec 2026: "I do not want any location,
//  region or place even buildings to look and feel empty unless specifically stated or it just makes sense").
//
//  A measure of every map at midday (story/Game Layer/Phase 148 - The peopled places (record).md) found Null-Watch the
//  widest gap: twenty-five people on four miles of wall, eighteen in the Talking Halls. This module peoples the places
//  the measure found empty, one dresser to a place, each from its book lines. Part one: Null-Watch's Wall and its Halls.
//
//  CANON (Book Three, Part One, ch. 2, 770 to 781): "And everywhere, on every wall-walk and tower and stair, there were
//  people, and every one of them was talking." "Voices. Hundreds of them. Not shouting. Talking, steadily, in ordinary
//  conversational tones, all at once, all along the wall." "Men and women in grey, in pairs, on the walls, in long coats
//  with lead plates sewn into them that made them walk like people wading. Every one of them talking to the one beside
//  them, on and on, about nothing, about onions and cable-eyes and the days of the week." "It went on day and night, in
//  every corridor, on every stair, in the barracks while men slept. Paired watchers sat by the bunks and talked to the
//  sleepers." "And nobody, anywhere, was silent." The four overheard lines and "Now, the thing with gravy" are the book's
//  own (771 to 779, 819). A rota-number is stitched on the breast instead of a name (785). Vol II has the garrison at
//  about eight thousand under arms and two thousand condemned (V2:412); the manuscript gives no count.
//  INVENTED [PROPOSED]: every other overheard line; who stands where; the porters, the queue at the issue-hatch, the
//  carried things (pails, loaves, slates, rammers, crates); the rota-numbers on the new coats.
//
//  How: each dresser appends its people to the map's own list AFTER baseCount and marked transient, so no save changes
//  shape and nothing is saved: anim.js tidies transient figures away at every door, and the map is dressed again, the
//  same, each time it is entered (loadMap). A map as buildAllMaps makes it is untouched. No random number: every
//  choice is a fixed hash of the cell. Walkers move on a fixed beat (a pair side by side, "like people wading"), stop
//  while you stand in their way, and never block you (they are not solid); those who stand are solid and stand clear of
//  every way. Talking to one of them gives what they are saying to the one beside them: they do not stop for you.
//  At night the streets thin and the wall does not. At the Refusal (REFUSAL114's half-hour) the wall chants the days.
//  Switch: Options, Graphics & access, "Peopled places" (on): off is the game exactly as before (the people are hidden).
// ============================================================
'use strict';

const PEOPLE148 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('people148: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.flags;
  const say = (t, cls, ms) => { try { if (typeof msg === 'function') msg(t, cls || '', ms || 5200); } catch (e) { /* cosmetic */ } };
  // the switch (Options, Graphics & access: "Peopled places"), remembered on this device
  const KEY = 'octave.people148.v1', cfg = { on: true };
  try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(KEY)) || 'null'); if (o && typeof o === 'object') cfg.on = o.on !== false; } catch (e) { /* defaults */ }
  const on = () => cfg.on !== false;
  function setOn(v) { cfg.on = !!v; try { localStorage.setItem(KEY, JSON.stringify({ on: cfg.on })); } catch (e) { /* session only */ } settle(); }

  const TX = {
    trooper: S('A trooper of the Watch'), gunner: S('A gunner of the Watch'), sentry: S('A sentry of the Watch'), watcher: S('A watcher by the bunks'),
    umbral: S('One of the Umbral folk'), combeName: S('One of Wethercombe'), drover: S('A drover'), childCay: S('One of Hesper\'s children'), carerName: S('One of Hesper\'s people'), traveller: S('A traveller'), carter: S('A carter'), timberName: S('A timber-carter'), crew: S('A chain-crewman'), scavName: S('A scavenger of the Tiers'),
    hammock: S('A hammock slung under the walkway, and in it, rolled in black blankets, somebody asleep. A row of them, like bats.'),
    hammockEmpty: S('A hammock slung under the walkway, empty. Whoever sleeps in it is up and about in the dark.'),
    hushlamp: S('A hush-lamp on a hook, with a reed-whistle in its chimney, so the walkway is never entirely silent.'),
    crack: S('A shutter, open a crack. Behind it, a lamp turned down to a slit.'),
    crewLamp: S('The crew\'s lamp, hung low on a length of chain.'),
    crackFace: S('A shutter, open a crack, and an eye at the crack, watching you go by. It does not blink first.'),
    greet: S('"—keep talking, friend, it all counts—"'),
    // what they say after the line (they do not stop)
    tail0: S('They do not stop for you.'), tail1: S('The other one nods at you without stopping: keep talking.'), tail2: S('Neither of them looks round.'),
    // the Watch, by day: the book's own five, then the Watch's other talk
    say: [
      S('"—and then you take your onions, and you want them sliced thin, not chopped, thin, and you want a heavy pan—"'),
      S('"—forty-one, forty-two, forty-three, and that\'s the cable-eyes on the north face of Six done, now the south face, forty-four—"'),
      S('"—told her, I said, you can have the blue or you can have the green, but you can\'t have both and expect your mother not to say something—"'),
      S('"—Rootday, Hearthday, Massday, Stasisday, Dawnday, Driftday, Memoryday, Nullday, Rootday, Hearthday—"'),
      S('"—now, the thing with gravy—"'),
      S('"—five sovereigns the cask, the sutler says, five, for lamp-oil, I said I\'d sooner sit in the dark and talk—"'),
      S('"—a cart has four wheels and a tail-board and a pin for the tail-board, and the pin\'s gone, and that\'s my afternoon—"'),
      S('"—you don\'t name a hen. You number a hen. Everybody knows that—"'),
      S('"—they gave me the boots of a man two sizes bigger, so I wear three socks, and the third sock is a story in itself—"'),
      S('"—barley, then oats, then barley again if the spring\'s wet. That\'s the whole of farming, my uncle said, and then he lost the farm—"'),
      S('"—no, the other Massday. The Massday before the one you mean—"'),
      S('"—two hundred and twelve stairs. I\'ve counted. Everybody\'s counted. Nobody gets the same number twice—"'),
      S('"—so she says a sovereign, and I say a sovereign is robbery, and she says then go and be robbed somewhere else—"'),
      S('"—pastry wants cold hands and a cold slab, and you don\'t talk to it— well. You talk to it here—"'),
      S('"—horn buttons are best. Bone cracks. Brass wants polishing, and who has the time—"'),
      S('"—second sitting, third mess, and if it\'s stew again I\'ll eat it, I\'m not proud—"'),
      S('"—everybody says the seven times table is the hard one. It\'s the eight. Eight sevens. See? Nobody knows—"'),
      S('"—wet wood smokes and green wood spits and old wood goes too fast, so there\'s no good wood. There\'s only wood—"'),
      S('"—my sister kept the bakery with the blue door, and the bell over the door, and the bell had a crack in it—"'),
      S('"—mended it with the grey thread. There is only the grey thread. Everything on the Watch is mended with the grey thread—"'),
    ],
    // up on the wall-walk
    wall: [
      S('"—that\'s the south face of Seven, fifty-one, fifty-two, and one of them\'s rusting, I\'ll put it on the sheet—"'),
      S('"—elevation four and a quarter, she says, every morning, four and a quarter, as if the edge of the world might have moved in the night—"'),
      S('"—don\'t look out there. Look at me. I have a lovely face, my mother always said so—"'),
      S('"—Rootday— your turn— Hearthday— yours— Massday—"'),
      S('"—the wind up here doesn\'t come off anything. It just comes—"'),
      S('"—keep your eyes on the cope-stones and talk about bread, so: bread. Dark rye, with seeds in—"'),
    ],
    // in the Halls, by the bunks and at the tables
    halls: [
      S('"—in, and out, that\'s it. And the calf was a heifer after all, I told you she would be—"'),
      S('"—you\'re breathing like a bellows, Thirty, and I\'m talking like one, so we\'re a pair—"'),
      S('"—deal again. No, deal again. You dealt that one off your sleeve, I saw your sleeve move—"'),
      S('"—who had the last of the salt? Somebody had the last of the salt and didn\'t say. On the Watch. Where everybody says everything—"'),
      S('"—that\'s my two hours, and I\'ve told him the whole of my aunt\'s wedding, twice, and he slept through both—"'),
      S('"—the porridge is grey and the bread is grey and the coats are grey, and I said to the cook, a carrot, once, for the colour—"'),
    ],
    // at night
    night: [
      S('"—stars out. Count them. Out loud. One. Two. No, that one\'s two, I had it already—"'),
      S('"—the fourth hour is the longest hour, everybody knows it, it has extra minutes in it—"'),
      S('"—tell me about the bakery again. The one with the blue door. Start at the door—"'),
    ],
    // Redoubt Zero's yard (the garrison of the ninety-day rotations, Vol II 418)
    redoubt: [
      S('"—ninety days, strictly enforced. I\'ve done sixty-three. Sixty-three is not ninety, whatever the sergeant says—"'),
      S('"—the crates are at it again. Turn your back on them and talk louder, that\'s what Seventy says, so: louder—"'),
      S('"—don\'t look north. Look at the board. The board has numbers on it, and numbers are good company—"'),
      S('"—they flew the beer in with the crates, and it tastes of straw. Everything up here tastes of straw—"'),
    ],
    // the Tally and the Lead Cup
    tavern: [
      S('"—forty-one days to go, and then it\'s back to the wall, which is a holiday by comparison—"'),
      S('"—a round for the table. And one for Forty-Four. He never says no—"'),
      S('"—no, he isn\'t asleep. Leave him be. He\'s been not asleep since the spring—"'),
      S('"—lead in the coats and lead on the roofs and lead in the cups, and I asked was there lead in the beer, and the sutler said only for the flavour—"'),
      S('"—you count the days on the board and the board counts you back—"'),
    ],
    // at Forty-Four's table: "We talk to him like the rest. Somebody has to." (Phase 114)
    fortyFour: S('"—and that\'s the news from the wall, Forty-Four, and you\'re not missing much. The stew\'s the same. Seventy\'s the same—"'),
    // the Umbral Tiers, in the Narrow (Book Two: "we speak in the Narrow here"), by day
    tiers: [
      S('Barely a breath, to the one beside them: "—hush. The row\'s asleep. Don\'t wake the row—"'),
      S('Barely a breath: "—black thread, black needle, black cloth. You\'d think we\'d lose the needle. We never do—"'),
      S('Barely a breath: "—seven years in the shade. My boy\'s never seen his own shadow. He doesn\'t know he has one—"'),
      S('Barely a breath: "—a hammock\'s warmer than a house, if you\'ve the blanket for it and the row either side of you—"'),
      S('Barely a breath: "—the gulls had my washing again. White gulls. Everything that comes down from up there is white—"'),
      S('Barely a breath: "—the fourth tier\'s selling water by the cup again. By the cup—"'),
      S('Barely a breath: "—don\'t look up past the line, love. Look at me. Look at the dark—"'),
      S('Barely a breath: "—Anselm says new soles by Dawnday. Anselm always says Dawnday—"'),
      S('Barely a breath: "—count the ladders, not the rungs. Counting rungs is how you fall—"'),
    ],
    // the Tiers by night: "The Tiers did not speak at night." (Book Two, ch. 10)
    tiersNight: [
      S('They look at you, and lay a finger on the black cloth over their lips.'),
      S('A small shake of the head, and their eyes go down. The Tiers do not speak at night.'),
      S('A child looks at you from behind a coat, and a black-gloved hand draws it back into the dark.'),
    ],
    // the Chain-Yards' crews (Vol II: "crews on three-month contracts and a 1-in-9 mortality rate")
    chains: [
      S('"—three months and out, that\'s the contract. One in nine don\'t get the out—"'),
      S('"—grease the pins, not the links. Grease a link and she slides out from under you—"'),
      S('"—Bardo swore at that winch for a full minute and never said the same word twice. You have to admire it—"'),
      S('"—you hear the seventh? Count it. Seven\'s the one that throws you—"'),
      S('"—my notch is for Dacre. Everybody wears one. Some wear three—"'),
    ],
    // the White Mile's shelf, at the dead hour (Book Two: "where the Tiers go up to the line to scavenge")
    scav: [
      S('Barely a breath: "—the noble houses had silver in the walls. Not on them. In them. You have to know which wall—"'),
      S('Barely a breath: "—cloth on the pole. If the cloth goes white, you come back. You don\'t argue with the cloth—"'),
    ],
    // the Vells, in their hanging house (Phase 149 [PROPOSED]): they see you come in, and say so in the Narrow
    home: [
      S('Barely a breath: "—shut the door behind you. Quietly. The row\'s asleep—"'),
      S('Barely a breath: "—you came up the ladders? Then you\'ve come far enough. Sit, if you\'re sitting—"'),
      S('Barely a breath: "—three hammocks, five of us, and the baby on the hook. We sleep in turns—"'),
      S('Barely a breath, not looking up from the needle: "—black on black. You sew by feel. You stop looking after the first year—"'),
    ],
    hold: S('Barely a breath: "—Mam chalks the jars every night. If a mark\'s lower in the morning, somebody drank. It\'s always me—"'),
    // Wethercombe at the apple harvest (Phase 22's hamlet; Harvestmonth)
    combe: [
      S('"—a ladder for the high ones, and don\'t bruise them. A bruised apple is a cider apple—"'),
      S('"—two years shut, and the trees bore anyway. Nobody to pick them. We let them drop and the wasps had them—"'),
      S('"—Rust Coast ewes, she says. They\'ll not take to the chalk. Sheep like what they\'re born to—"'),
      S('"—the Ram wants scouring before Frostmonth, or he goes green and nobody sees him from the road—"'),
      S('"—stook it in sixes, not fives. Sixes stand. Fives fall over and you look a fool—"'),
      S('"—the bleating\'s at the hedge again, after dark. Don\'t go to the hedge after dark—"'),
    ],
    bellwether: [
      S('"—this is last year\'s cider. This year\'s is still on the trees—"'),
      S('"—a drover\'s thirst is a long road\'s thirst, Gideon, and the road was long—"'),
      S('"—mutton again. Mutton six ways. I\'ve had five of the ways this week—"'),
    ],
    // Driftwood Cay: the orphan-house's children and Hesper's people (Book Two: "Hesper's people take in wreck-orphans")
    cay: [
      S('"—that one\'s my bell. No it isn\'t. Yes it is, it rings lower than yours—"'),
      S('"—Hesper says count the gulls and come in when you get to a hundred. I\'ve got to forty-one twice—"'),
      S('"—I\'m the reef and you\'re the boat, and the boat has to get past me without singing—"'),
      S('"—my da\'s ship was the Gannet. Was. Hesper says say was. It helps, she says—"'),
      S('"—don\'t step on the hooks. You never ever step on the hooks—"'),
    ],
    // the long roads (Phase 152) [PROPOSED]: the Reach's roads are travelled, quietly. "Nobody had heard singing on the
    // Greenroot road in two years" (Book One); the hounds come to singing; "You keep a fire small on this road" (Phase 79)
    road: [
      S('"—keep it low. Low. They come to a voice on this road, not to feet—"'),
      S('"—the fourth milestone has a hay-barn. We sleep there and not before—"'),
      S('"—flour for the Boar, dye for the works, and a crate I\'m not to ask about—"'),
      S('"—small fire tonight. A big one says come and look—"'),
      S('"—Greenroot\'s shut up. Doors latched in the day. Nobody would sell me so much as a cup of water—"'),
      S('"—the mail went by this morning. Didn\'t stop. Never does, past the Delph—"'),
    ],
    flume: [
      S('"—timber for the Landing, and the Landing sends it on to Fortis, and Fortis never sends the wagon back—"'),
      S('"—the lockkeeper wants paying twice: once to open, once to forget he did—"'),
      S('"—don\'t hum by the gates. The wood remembers a note—"'),
      S('"—broadsheets up from the Landing, a month old, every one of them about the Church—"'),
    ],
    drove: [
      S('"—forty ewes and a lame one, up to Wethercombe, and the Bellwether at the end of it—"'),
      S('"—you don\'t whistle the dog on this road. You keep it close and you point—"'),
      S('"—eight hundred a fair-day, my father drove. Forty\'s a fair-day now—"'),
      S('"—the mist comes up off the pits at dusk. Be at the pinfold by then—"'),
    ],
    // a living world (Phase 155) [PROPOSED]: hunters after small game only (ruled 7 Dec), people fishing, and the
    // Watch's relief coming and going by the mast
    hunt: [
      S('"—hares, only hares. The other things on this hill you leave to themselves—"'),
      S('"—wire, not string. String sings in the wind, and you know what comes to singing—"'),
      S('"—two this morning, and a pigeon. That\'s a pot for three days—"'),
      S('"—still, now. A hare hears you think—"'),
    ],
    // at sea (the Cay, the harbour) and in fresh water (the Flume, the ponds, the drowned quarter): not the same fish
    // and not the same bells (Phase 158, the story in order: the grave-bells are the Cay's)
    fish: [
      S('"—nothing bites while the grave-bells are going. Wait for the wind to drop—"'),
      S('"—a line, a hook, and the patience of the dead. I\'ve two of the three—"'),
      S('"—gurnard if the tide\'s kind, crab if it isn\'t—"'),
    ],
    fishFresh: [
      S('"—eels, down from the Flume. They ran late this year. Everything runs late this year—"'),
      S('"—a line, a hook, and the patience of the dead. I\'ve two of the three—"'),
      S('"—roach, and a perch with ideas above its station. The water\'s tired, like everything—"'),
    ],
    relief: [
      S('"—ninety days. I counted every one of them on the slate, and I\'ll count the next ninety—"'),
      S('"—relief\'s on the mast. Keep talking till they\'re down the ladder, then keep talking—"'),
      S('"—the Redoubt for ninety, the Wall for ninety. Nobody asks which is worse. Everybody knows—"'),
    ],
    hunterName: S('A hunter'), fisherName: S('Someone fishing'),
    snare: S('A snare: a stake, a loop of wire set low where the hares run.'), brace: S('A brace of hares on a stick.'),
    rod: S('A rod and a line in the water.'), crawler: S('A fret-crawler, flat against the stone until it moved.'),
    roadNight: [
      S('Asleep by the small fire, rolled in a blanket, boots on.'),
      S('Awake, a hand up for quiet: "Sit if you like. Don\'t talk."'),
    ],
    cart: S('A carter\'s cart, the load roped under a tarpaulin, the shafts down.'),
    timberCart: S('A wagon of Reach timber, iron-bough, chained down, for the Landing.'),
    smallFire: S('A small fire, kept small, in a ring of stones.'),
    bedroll: S('A bedroll laid out by the fire.'),
    sheep: S('Ewes resting on the verge, close together, the drovers near them.'),
    carer: [
      S('"—nine for supper, two that won\'t sit, one that won\'t stop singing, and that\'s a good night—"'),
      S('"—peg it low, or the wind has it out to the harbour mouth, and Quain won\'t fetch it back—"'),
    ],
    // the Refusal: everybody says the days together
    chant: S('With everyone on the wall, not stopping: "Rootday, Hearthday, Massday, Stasisday, Dawnday, Driftday, Memoryday, Nullday—"'),
    // the switch
    optName: S('Peopled places'), optHint: S('The people in the places the books fill: the Watch\'s troopers on its walls, streets and stairs.'),
  };

  // ---------------------------------------------------------------- a fixed hash (no Math.random anywhere)
  const hash = (a, b, c) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- the people of the Watch (RIFT100's own painter)
  // rota-numbers chosen clear of every named trooper's (9 19 33 41 51 57 73 88 94 106 132 142 162 164 207 208 211 302)
  const fill = (x, c, i, j, w, h) => { x.fillStyle = c; x.fillRect(i, j, w || 1, h || 1); };
  const LOOKS = [
    ['p148_t1', { num: 311, hair: '#3a2a1e', skin: '#c4a284' }],
    ['p148_t2', { num: 48, hair: '#7a7268', crop: true, skin: '#e0cab4' }],
    ['p148_t3', { num: 276, hair: '#141210', skin: '#8a6248' }],
    ['p148_t4', { num: 133, hair: '#a07a48', skin: '#d8bea4', coat: '#5e626a' }],
    ['p148_t5', { num: 365, hair: '#2a2420', crop: true, skin: '#6e4a34' }],
    ['p148_t6', { num: 87, hair: '#5c3a24', skin: '#caa88a', coat: '#727680' }],
    ['p148_t7', { num: 254, hair: '#b8b4ac', crop: true, skin: '#d4b8a0' }],
    ['p148_t8', { num: 12, hair: '#241c16', skin: '#a07a5c' }],
  ];
  const CARRY = [
    // a pail, hung from the right hand
    ['p148_pail', { num: 199, hair: '#4a3a2c', skin: '#cdb096', fn: (x, cx) => { fill(x, '#4c4e54', cx + 9, 114, 14, 13); fill(x, '#6a6c72', cx + 9, 114, 14, 2); fill(x, '#2a2c30', cx + 9, 125, 14, 2); fill(x, '#3a3c40', cx + 15, 108, 2, 6); } }],
    // a ration loaf under the left arm
    ['p148_loaf', { num: 340, hair: '#6a4a30', crop: true, skin: '#b89274', fn: (x, cx) => { fill(x, '#8a6234', cx - 24, 82, 14, 9); fill(x, '#a87a44', cx - 23, 82, 12, 3); fill(x, '#6a4826', cx - 24, 89, 14, 2); } }],
    // a slate and chalk (the talk-rosters and the counts)
    ['p148_slate', { num: 61, hair: '#2c2622', skin: '#d6bca2', armL: 40, fn: (x, cx) => { fill(x, '#3a3228', cx - 27, 92, 11, 15); fill(x, '#c8c4b4', cx - 26, 95, 9, 1); fill(x, '#c8c4b4', cx - 26, 99, 7, 1); fill(x, '#c8c4b4', cx - 26, 103, 8, 1); } }],
    // a gunner's rammer, its head up by the shoulder
    ['p148_rammer', { num: 228, hair: '#3e3024', crop: true, skin: '#bd9c80', armR: 44, fn: (x, cx) => { fill(x, '#6a5236', cx + 18, 30, 3, 120); fill(x, '#3a3c42', cx + 15, 24, 9, 9); fill(x, '#5a5c64', cx + 15, 24, 9, 2); } }],
    // a crate held before the chest
    ['p148_crate', { num: 117, hair: '#58402c', skin: '#c49c7c', armL: 32, armR: 32, fn: (x, cx) => { fill(x, '#7a5c38', cx - 16, 82, 32, 22); fill(x, '#5a4228', cx - 16, 82, 32, 2); fill(x, '#5a4228', cx - 16, 92, 32, 2); fill(x, '#5a4228', cx - 16, 102, 32, 2); fill(x, '#5a4228', cx - 2, 82, 3, 22); } }],
  ];
  let painted = false;
  function paint() {
    if (painted) return true;
    if (typeof RIFT100 === 'undefined' || !RIFT100.paintTrooper) return false;
    let ok = true;
    for (const [name, o] of LOOKS.concat(CARRY)) ok = RIFT100.paintTrooper(name, o) && ok;
    painted = ok;
    return ok;
  }
  // the Umbral folk (Phase 149): black hooded coats and shawls, pale faces kept down, as js/heights92.js draws them; some
  // with the black cloth wound over the face to the eyes (Book Two: "until only your eyes showed"); a father with a child
  // on his chest (Book Two: "every father with a child on his chest"); children; the chain-crews' harness and notched
  // link (Vol II; Phase 94); the hammocks slung under the walkways (Book Two: "rolled in black blankets in rows like bats")
  let paintedSol = false;
  function paintSol() {
    if (paintedSol) return true;
    if (typeof Engine === 'undefined' || !Engine.addSprite || typeof document === 'undefined') return false;
    const add = (name, w, h, hs, fn, glowTest) => {
      if (Engine.sprites[name]) return;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x);
      const px = x.getImageData(0, 0, w, h).data;
      Engine.addSprite(name, { w, h, hs, cx: 0.5, dy: 0, data: new Uint32Array(px.buffer.slice(0)) });
      if (glowTest && Engine.setEmissive) { const mask = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) mask[i] = glowTest(px[i * 4], px[i * 4 + 1], px[i * 4 + 2], px[i * 4 + 3]) ? 1 : 0; Engine.setEmissive(name, mask); }
    };
    const folk = (x, o) => {
      const cx = 32, top = o.top || 0, sc = o.small ? 0.7 : 1, Y = (v) => top + v * sc, X = (v) => cx + v * sc;
      x.fillStyle = o.coat; x.beginPath(); x.moveTo(X(-16), Y(158)); x.lineTo(X(-12), Y(52)); x.lineTo(X(12), Y(52)); x.lineTo(X(16), Y(158)); x.closePath(); x.fill();
      fill(x, o.trim, X(-1), Y(56), 2, 100 * sc);
      if (o.belt) fill(x, o.belt, X(-13), Y(92), 26 * sc, 4);
      if (o.harness) { x.strokeStyle = '#2a1c12'; x.lineWidth = 3; x.beginPath(); x.moveTo(X(-11), Y(56)); x.lineTo(X(11), Y(96)); x.moveTo(X(11), Y(56)); x.lineTo(X(-11), Y(96)); x.stroke(); fill(x, '#6a6e74', X(-3), Y(74), 6, 5); }
      if (o.link) { fill(x, '#6a6e74', X(-4), Y(64), 8, 6); for (let k = 0; k < o.link; k++) fill(x, '#1a1a1e', X(-4 + k * 2), Y(64), 1, 1); }
      fill(x, o.coat, X(-20), Y(58), 7 * sc, 54 * sc); fill(x, o.coat, X(13), Y(58), 7 * sc, 54 * sc);
      fill(x, o.hands || o.skin, X(-19), Y(110), 5 * sc, 6 * sc); fill(x, o.hands || o.skin, X(14), Y(110), 5 * sc, 6 * sc);
      fill(x, o.skin, X(-7), Y(30), 14 * sc, 18 * sc); fill(x, '#1a1416', X(-4), Y(37), 2, 2); fill(x, '#1a1416', X(2), Y(37), 2, 2);
      if (o.wound) fill(x, '#0c0b10', X(-8), Y(40), 16 * sc, 10 * sc); else fill(x, '#5a4040', X(-2), Y(43), 4 * sc, 1);
      x.fillStyle = o.hood; x.beginPath(); x.moveTo(X(-12), Y(54)); x.lineTo(X(-11), Y(26)); x.quadraticCurveTo(X(0), Y(12), X(11), Y(26)); x.lineTo(X(12), Y(54)); x.lineTo(X(7), Y(50)); x.lineTo(X(8), Y(30)); x.quadraticCurveTo(X(0), Y(22), X(-8), Y(30)); x.lineTo(X(-7), Y(50)); x.closePath(); x.fill();
      if (o.shawl) fill(x, o.shawl, X(-15), Y(52), 30 * sc, 10 * sc);
      fill(x, '#0a0808', X(-14), Y(152), 10 * sc, 6 * sc); fill(x, '#0a0808', X(4), Y(152), 10 * sc, 6 * sc);
      if (o.fn) o.fn(x, cx);
    };
    const F = (name, o, h, glow) => add(name, 64, h || 160, undefined, (x) => folk(x, o), glow);
    // a black lantern shuttered to a slit, carried low (the harbourmaster's, Book Two ch. 9) (not lit as a light: the moving
    // paintings' rig carries an emissive mask onto the wrong parts of a figure)
    const slit = (x, cx) => { fill(x, '#141416', cx + 12, 112, 10, 15); fill(x, '#1e1e22', cx + 13, 110, 8, 2); fill(x, '#ffcc70', cx + 16, 115, 2, 8); };
    const slitGlow = (r, g, b, a) => a > 200 && r > 240 && g > 190 && b < 140;
    F('p149_slit1', { coat: '#18171c', hood: '#0d0c11', trim: '#2a2830', skin: '#dccfc4', fn: slit });
    F('p149_slit2', { coat: '#1e1b21', hood: '#110f15', trim: '#3a2e30', skin: '#e0d4ca', shawl: '#2c242a', wound: true, fn: slit });
    void slitGlow;
    F('p149_u1', { coat: '#17161b', hood: '#0d0c11', trim: '#2a2830', skin: '#dccfc4' });
    F('p149_u2', { coat: '#1d1a21', hood: '#110f15', trim: '#3a2e30', skin: '#e4d8ce', shawl: '#2c242a', wound: true });
    F('p149_u3', { coat: '#201e1a', hood: '#13110f', trim: '#3a342a', skin: '#cbbba9', belt: '#5a4a34' });
    F('p149_u4', { coat: '#141318', hood: '#0b0a0e', trim: '#26242c', skin: '#b89e86', wound: true });
    F('p149_u5', { coat: '#1a1820', hood: '#0f0e14', trim: '#4a3a24', skin: '#d8cabc', shawl: '#1e1a22' });
    F('p149_u6', { coat: '#22201f', hood: '#151312', trim: '#2a2622', skin: '#a8866c', belt: '#3a2a1e' });
    // a father with a child on his chest, wrapped in black, a small pale face showing
    F('p149_father', { coat: '#1a181d', hood: '#0e0d12', trim: '#2a2830', skin: '#d0c2b4', fn: (x, cx) => { fill(x, '#0f0e12', cx - 11, 64, 22, 28); fill(x, '#0f0e12', cx - 8, 60, 16, 6); fill(x, '#e2d8cc', cx - 4, 66, 8, 8); fill(x, '#1a1416', cx - 2, 69, 1, 1); fill(x, '#1a1416', cx + 1, 69, 1, 1); } });
    // a bolt of black cloth on the shoulder (Brenna sells it by the bolt)
    F('p149_bolt', { coat: '#1c1a1e', hood: '#100f13', trim: '#3a2e30', skin: '#d4c6b8', fn: (x, cx) => { fill(x, '#08080a', cx + 6, 44, 26, 12); fill(x, '#1c1c22', cx + 6, 47, 26, 1); fill(x, '#1c1c22', cx + 6, 51, 26, 1); } });
    // a water-jar on the hip (water is sold by the cup on the fourth tier [PROPOSED])
    F('p149_jar', { coat: '#201c1c', hood: '#131010', trim: '#3a2a24', skin: '#c6b2a0', shawl: '#2a2224', fn: (x, cx) => { fill(x, '#6a5a48', cx + 12, 92, 14, 20); fill(x, '#8a7860', cx + 14, 88, 10, 5); fill(x, '#4a3e30', cx + 12, 108, 14, 3); } });
    // children: smaller, hooded, standing to a grown-up's hip
    F('p149_child', { coat: '#19171c', hood: '#0d0c10', trim: '#2a2830', skin: '#e6dcd2', small: true, top: 48 });
    F('p149_child2', { coat: '#1f1c1a', hood: '#12100e', trim: '#3a3028', skin: '#c8b4a2', small: true, top: 48, shawl: '#2a2420' });
    // the chain-crews: harness straps, a notched link at the breast, tar-black hands; a grease-pot, a spanner
    F('p149_crew1', { coat: '#2a2620', hood: '#1c1914', trim: '#4a3e2c', skin: '#c4a88c', hands: '#141210', harness: true, link: 3 });
    F('p149_crew2', { coat: '#24211d', hood: '#181510', trim: '#3a3226', skin: '#b4967c', hands: '#141210', harness: true, link: 1, fn: (x, cx) => { fill(x, '#3a3226', cx + 12, 112, 12, 10); fill(x, '#141210', cx + 13, 110, 10, 3); } });
    F('p149_crew3', { coat: '#2c2822', hood: '#1e1a16', trim: '#4a4030', skin: '#d0b49a', hands: '#141210', harness: true, link: 2, fn: (x, cx) => { fill(x, '#5a5e66', cx - 24, 96, 4, 22); fill(x, '#5a5e66', cx - 27, 94, 10, 4); } });
    // the hammocks: two posts' worth of tarred cord and a sag of black blanket; one, two or none asleep in it
    const hammock = (x, n) => {
      x.strokeStyle = '#3a2e22'; x.lineWidth = 2; x.beginPath(); x.moveTo(2, 4); x.lineTo(16, 20); x.moveTo(94, 4); x.lineTo(80, 20); x.stroke();
      x.fillStyle = '#121116'; x.beginPath(); x.moveTo(14, 18); x.quadraticCurveTo(48, 44, 82, 18); x.lineTo(82, 24); x.quadraticCurveTo(48, 50, 14, 24); x.closePath(); x.fill();
      for (let k = 0; k < n; k++) { const bx = 26 + k * 24; x.fillStyle = '#0a090d'; x.beginPath(); x.ellipse(bx + 10, 26, 13, 8, 0, 0, Math.PI * 2); x.fill(); fill(x, '#1c1b22', bx, 24, 20, 1); if (k === 0) { fill(x, '#d8ccc0', bx - 4, 22, 5, 4); } }
    };
    add('p149_hammock1', 96, 52, 0.5, (x) => hammock(x, 1));
    add('p149_hammock2', 96, 52, 0.5, (x) => hammock(x, 2));
    add('p149_hammock0', 96, 52, 0.5, (x) => hammock(x, 0));
    // a shutter open a crack, a lamp turned down to a slit behind it; and one with somebody's eye at the crack
    const crack = (x, face) => { fill(x, '#0c0b0e', 0, 0, 14, 44); fill(x, '#ffc468', 6, 6, 2, 32); fill(x, '#ffd890', 6, 14, 2, 12); if (face) { fill(x, '#e4d6c8', 5, 16, 4, 8); fill(x, '#141012', 6, 18, 2, 2); } };
    const crackGlow = (r, g, b, a) => a > 200 && r > 240 && g > 180;
    add('p149_crack', 14, 44, 0.42, (x) => crack(x, false), crackGlow);
    add('p149_crackface', 14, 44, 0.42, (x) => crack(x, true), crackGlow);
    paintedSol = true;
    return true;
  }
  // the country and the Coast (Phase 150): a body in a smock or a jersey, trousers or a skirt and apron, a hat or a
  // bare head; the same at a child's height
  let paintedVil = false;
  function paintVillage() {
    if (paintedVil) return true;
    if (typeof Engine === 'undefined' || !Engine.addSprite || typeof document === 'undefined') return false;
    const add = (name, w, h, fn) => {
      if (Engine.sprites[name]) return;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x);
      Engine.addSprite(name, { w, h, cx: 0.5, dy: 0, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)) });
    };
    const body = (x, o) => {
      const cx = 32, top = o.small ? 56 : 0, k = o.small ? 0.65 : 1, X = (v) => cx + v * k, Y = (v) => top + v * k;
      // legs: trousers or a skirt
      if (o.skirt) { x.fillStyle = o.skirt; x.beginPath(); x.moveTo(X(-14), Y(150)); x.lineTo(X(-10), Y(96)); x.lineTo(X(10), Y(96)); x.lineTo(X(14), Y(150)); x.closePath(); x.fill(); }
      else { fill(x, o.legs, X(-10), Y(96), 9 * k, 54 * k); fill(x, o.legs, X(1), Y(96), 9 * k, 54 * k); }
      fill(x, o.boots || '#2a2018', X(-11), Y(148), 10 * k, 10 * k); fill(x, o.boots || '#2a2018', X(1), Y(148), 10 * k, 10 * k);
      // the body: smock, jersey or coat
      x.fillStyle = o.top; x.beginPath(); x.moveTo(X(-14), Y(102)); x.lineTo(X(-12), Y(52)); x.lineTo(X(12), Y(52)); x.lineTo(X(14), Y(102)); x.closePath(); x.fill();
      if (o.smock) for (let j = 58; j < 80; j += 4) fill(x, o.smock, X(-8), Y(j), 16 * k, 1);
      if (o.apron) fill(x, o.apron, X(-10), Y(84), 20 * k, 50 * k);
      fill(x, o.top, X(-20), Y(56), 7 * k, 42 * k); fill(x, o.top, X(13), Y(56), 7 * k, 42 * k);
      fill(x, o.skin, X(-19), Y(98), 6 * k, 6 * k); fill(x, o.skin, X(13), Y(98), 6 * k, 6 * k);
      // the head
      fill(x, o.skin, X(-8), Y(30), 16 * k, 20 * k); fill(x, '#1c1614', X(-4), Y(37), 2, 2); fill(x, '#1c1614', X(3), Y(37), 2, 2); fill(x, '#6a4436', X(-2), Y(44), 4 * k, 1);
      fill(x, o.hair, X(-9), Y(25), 18 * k, 7 * k); if (o.long) { fill(x, o.hair, X(-10), Y(30), 3 * k, 18 * k); fill(x, o.hair, X(7), Y(30), 3 * k, 18 * k); }
      if (o.hat) { fill(x, o.hat, X(-13), Y(25), 26 * k, 4 * k); fill(x, o.hat, X(-8), Y(15), 16 * k, 11 * k); }
      if (o.scarf) fill(x, o.scarf, X(-9), Y(24), 18 * k, 8 * k);
      if (o.fn) o.fn(x, cx);
    };
    const B = (name, o) => add(name, 64, 160, (x) => body(x, o));
    // Wethercombe: smocks, aprons, a drover's hat and crook, an apple basket on the hip, a ladder on the shoulder
    B('p150_farmer', { top: '#b8ac8a', smock: '#9a8e6e', legs: '#4a3e30', skin: '#c89e80', hair: '#5a3e26', hat: '#6a5a3a' });
    B('p150_farmwife', { top: '#6a4a3a', skirt: '#4a3a30', apron: '#d8d0bc', skin: '#d8b8a0', hair: '#7a5a3a', scarf: '#8a3a2a' });
    B('p150_picker', { top: '#7a8a5a', legs: '#4a4030', skin: '#c8a888', hair: '#3a2a1e', fn: (x, cx) => { fill(x, '#8a6a3a', cx + 12, 90, 16, 12); fill(x, '#b83a2a', cx + 14, 87, 4, 4); fill(x, '#c84a2a', cx + 19, 86, 4, 4); fill(x, '#a83020', cx + 24, 88, 3, 3); } });
    B('p150_ladder', { top: '#9a9a7a', smock: '#7a7a5a', legs: '#3e3428', skin: '#b89070', hair: '#2a2018', fn: (x, cx) => { fill(x, '#8a6a40', cx + 14, 6, 3, 120); fill(x, '#8a6a40', cx + 24, 6, 3, 120); for (let j = 14; j < 124; j += 14) fill(x, '#8a6a40', cx + 14, j, 13, 2); } });
    B('p150_drover', { top: '#5a4a3a', legs: '#3a3026', skin: '#b08a6a', hair: '#4a3a2a', hat: '#2e2620', fn: (x, cx) => { fill(x, '#6a5236', cx - 24, 20, 3, 132); x.strokeStyle = '#6a5236'; x.lineWidth = 3; x.beginPath(); x.arc(cx - 28, 22, 5, Math.PI * 1.9, Math.PI * 0.6, true); x.stroke(); } });
    B('p150_farmgirl', { top: '#8a5a4a', skirt: '#5a4a3a', apron: '#d0c8b4', skin: '#e0c0a8', hair: '#a07040', long: true });
    B('p150_farmkid', { top: '#9a6a4a', legs: '#4a3e30', skin: '#d8b49a', hair: '#8a6030', small: true });
    B('p150_farmkid2', { top: '#6a7a8a', skirt: '#4a4a5a', skin: '#e0c4ac', hair: '#3a2a1e', long: true, small: true });
    // Driftwood Cay: jerseys and oilskins, the Coast's children; Hesper's people in aprons
    B('p150_cay1', { top: '#3a4a5a', legs: '#2a2a30', skin: '#c8a080', hair: '#2a1e16', small: true });
    B('p150_cay2', { top: '#8a3a2a', skirt: '#3a3a44', skin: '#e2c8b0', hair: '#b08050', long: true, small: true });
    B('p150_cay3', { top: '#c8a83a', legs: '#3a3428', skin: '#9a7050', hair: '#141010', small: true });
    B('p150_cay4', { top: '#4a5a3a', legs: '#2e2a26', skin: '#d8b898', hair: '#5a3a22', small: true, hat: '#2a3a4a' });
    B('p150_cay5', { top: '#6a5a7a', skirt: '#2e2e3a', skin: '#b88a68', hair: '#2a1a12', long: true, small: true });
    B('p150_carer1', { top: '#3a4450', skirt: '#2a2e36', apron: '#d8d4c8', skin: '#d4b498', hair: '#6a6660', scarf: '#5a6a7a' });
    B('p150_carer2', { top: '#5a3a30', skirt: '#3a2e2a', apron: '#cfc8b8', skin: '#a07858', hair: '#1a1410', long: true });
    paintedVil = true;
    return true;
  }
  const UMBRAL = ['p149_u1', 'p149_u2', 'p149_u3', 'p149_u4', 'p149_u5', 'p149_u6', 'p92_folk_a', 'p92_folk_b', 'p92_folk_c', 'p92_folk_d'];
  const umbral = (k) => UMBRAL[k % UMBRAL.length];
  const LOOK_NAMES = LOOKS.map((l) => l[0]).concat(['p100_tr_a', 'p100_tr_b', 'p100_tr_c', 'p100_tr_d']);
  const look = (k) => LOOK_NAMES[k % LOOK_NAMES.length];

  // the four kinds of person; NPCS entries so every system that reads NPCS[e.id] finds one (their talk is ours, below)
  const KINDS = { p148_trooper: 'trooper', p148_gunner: 'gunner', p148_sentry: 'sentry', p148_watcher: 'watcher', p149_umbral: 'umbral', p149_crew: 'crew', p149_scav: 'scavName', p150_combe: 'combeName', p150_drover: 'drover', p150_child: 'childCay', p150_carer: 'carerName', p152_traveller: 'traveller', p152_carter: 'carter', p152_timber: 'timberName', p155_hunter: 'hunterName', p155_fisher: 'fisherName' };
  function defs() {
    if (typeof NPCS === 'undefined') return;
    for (const id in KINDS) if (!NPCS[id]) NPCS[id] = { name: TX[KINDS[id]], sprite: 'p100_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: TX.greet, normal: TX.greet, blunt: TX.greet }, topics: {} };
  }

  // ---------------------------------------------------------------- the dressing kit
  // Every person is appended after the map's baseCount and transient. spec: { id, sprite, x, y, facing, walk?, set? }
  // walk: { pts: [[x, y], ...] (a path walked there and back), off: side-step for a pair, speed, t0 } (not solid)
  function kit(m, opt) {
    const avoidLamps = !!(opt && opt.avoidLamps), L0 = (opt && opt.look) || null, okCell = (opt && opt.okCell) || (() => true);
    // a figure given no look: the Watch's troopers on the Rift (look), the region's own crowd anywhere else (Phase 182,
    // js/dress182.js, behind its switch; the old look is kept in _d182 so the switch can put it back)
    const L = (k, given) => {
      if (given) return { sprite: given };
      if (L0) return { sprite: L0(k) };
      const s = look(k), t = typeof DRESS182 !== 'undefined' && DRESS182.kitLook ? DRESS182.kitLook(m, s, k) : s;
      return t === s ? { sprite: s } : { sprite: t, _d182: { from: s, to: t } };
    };
    const out = [];
    const people = () => m.entities.filter((e) => e && e.kind === 'npc');
    const solidNear = (x, y, r) => m.entities.some((e) => e && e.solid && !e.hidden && e.kind !== 'item' && Math.hypot(e.x - x, e.y - y) < r + (e.radius || 0.35));
    const blocked = (x, y) => { try { return m.isBlocked(x | 0, y | 0); } catch (e) { return true; } };
    // (and never right under a lamp: a lamp's light washes a figure beside it white)
    const lampNear = (x, y) => m.entities.some((e) => e && e.kind === 'deco' && (e.glow || 0) > 0.2 && !e._p148 && Math.hypot(e.x - x, e.y - y) < 1.4);
    const clear = (x, y, r) => !blocked(x, y) && okCell(x, y) && !(avoidLamps && lampNear(x, y)) && !blocked(x - 0.3, y) && !blocked(x + 0.3, y) && !blocked(x, y - 0.3) && !blocked(x, y + 0.3) && !solidNear(x, y, r == null ? 0.45 : r) && !people().some((e) => Math.hypot(e.x - x, e.y - y) < 0.75);
    function add(spec) {
      const e = m.add({ kind: 'npc', id: spec.id || 'p148_trooper', name: TX[KINDS[spec.id || 'p148_trooper']], sprite: spec.sprite, scale: 1, x: spec.x, y: spec.y, facing: spec.facing || 0,
        solid: !spec.walk, radius: 0.28, transient: true, _p148: { set: spec.set || 'say', k: out.length, g: spec.g != null ? spec.g : out.length, walk: spec.walk || null, s: 0, night: spec.night || 'stay' } });
      if (spec._d182) e._d182 = spec._d182;
      e.homeX = e.x; e.homeY = e.y; out.push(e); return e;
    }
    // a standing pair at (x, y), facing each other across `ang` (two people one step apart)
    function pair(x, y, ang, k, opts) {
      opts = opts || {}; const dx = Math.cos(ang) * 0.55, dy = Math.sin(ang) * 0.55;
      if (!clear(x - dx, y - dy) || !clear(x + dx, y + dy)) return 0;
      const g = out.length;
      add(Object.assign(L(k, opts.a), { x: x - dx, y: y - dy, facing: ang, g }, opts));
      add(Object.assign(L(k + 3, opts.b), { x: x + dx, y: y + dy, facing: ang + PI, g }, opts));
      return 2;
    }
    // one standing person
    function one(x, y, facing, sprite, opts) { if (!clear(x, y)) return 0; add(Object.assign({ sprite, x, y, facing }, opts || {})); return 1; }
    // one standing person at the nearest clear spot within a step and a half of (x, y)
    function near(x, y, facing, sprite, opts) {
      for (let r = 0; r <= 1.5; r += 0.5) for (let a = 0; a < (r ? 8 : 1); a++) { const px = x + Math.cos(a * PI / 4) * r, py = y + Math.sin(a * PI / 4) * r; if (clear(px, py)) { add(Object.assign({ sprite, x: px, y: py, facing }, opts || {})); return 1; } }
      return 0;
    }
    // a walking pair along a path (checked cell by cell: every point of it must be open and clear of solid things)
    function walkers(pts, k, opts) {
      opts = opts || {};
      const off = opts.off == null ? 0.45 : opts.off;
      const len = pathLen(pts); if (len < 3) return 0;
      for (let t = 0; t <= len; t += 0.5) { const [x, y, nx, ny] = along(pts, t); for (const sd of [-off, off]) { const px = x + nx * sd, py = y + ny * sd; if (blocked(px, py) || solidNear(px, py, 0.25)) return 0; } }
      const t0 = hash(k, 7, 148) * len * 2;
      const g = out.length;
      for (const sd of (opts.single ? [0] : [-off, off])) add(Object.assign({ g }, sd < 0 || opts.single ? L(k, opts.a) : L(k + 5, opts.b), { x: pts[0][0], y: pts[0][1], walk: { pts, off: sd, len, speed: opts.speed || 0.5, t0 } }, opts.extra || {}));
      return opts.single ? 1 : 2;
    }
    return { add, pair, one, near, walkers, clear, blocked, out };
  }
  const pathLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  // the point at distance t along a path, and the unit normal there: [x, y, nx, ny, dirx, diry]
  function along(pts, t) {
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1], L = Math.hypot(bx - ax, by - ay) || 1e-6;
      if (t <= L || i === pts.length - 1) { const u = Math.max(0, Math.min(1, t / L)), dx = (bx - ax) / L, dy = (by - ay) / L; return [ax + (bx - ax) * u, ay + (by - ay) * u, -dy, dx, dx, dy]; }
      t -= L;
    }
    return [pts[0][0], pts[0][1], 0, 1, 1, 0];
  }

  // ---------------------------------------------------------------- Null-Watch: the Wall
  function dressWall(m) {
    const R = RIFT100, d = m._p100; if (!d || !R) return 0;
    const W = m.w, kindAt = (x, y) => { const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= W || j >= m.h ? -1 : d.kind[j * W + i]; };
    const K = kit(m); let k = 0;
    // 1. the wall-walk: between every two towers, two pairs walking their beat and a pair at the parapet; the battery
    //    crews at the four manned guns (the hooded Eight stands empty, as the game has had it since Phase 100)
    const walkArc = (r, a0, a1) => { const pts = []; for (let a = a0; a <= a1 + 1e-6; a += 0.5) pts.push(R.pol(r, a)); return pts; };
    const okArc = (r, a0, a1) => { for (let a = a0; a <= a1 + 1e-6; a += 0.25) { const [x, y] = R.pol(r, a); if (kindAt(x, y) !== 4) return false; } return true; };
    for (const [a0, a1] of [[1.6, 7.4], [10.6, 16.4], [19.6, 25.4], [28.6, 34.4], [37.6, 39.8]]) {
      const t1 = a0 + (a1 - a0) / 3, t2 = a0 + (a1 - a0) * 2 / 3;
      for (const [r, s0, s1] of [[R.RC - 3.4, a0, t2 + 0.8], [R.RC - 2.4, t1 - 0.8, a1], [R.RC - 3.1, a0 + 0.4, a1 - 0.4]]) {
        let b0 = s0, b1 = s1; while (b1 - b0 > 1.5 && !okArc(r, b0, b1)) { b0 += 0.25; b1 -= 0.25; }
        if (b1 - b0 > 1.5) k += K.walkers(walkArc(r, b0, b1), k, { off: 0.42, speed: 0.42, extra: { night: 'stay', set: 'wall' } }) ? 1 : 0;
      }
      for (const am of [a0 + (a1 - a0) * 0.3, a0 + (a1 - a0) * 0.75]) {
        for (const rr of [1.5, 1.9, 4.3]) {
          const [px, py] = R.pol(R.RC - rr, am);
          if (kindAt(px, py) === 4 && K.pair(px, py, -(am - 90) * PI / 180, k + 11, { set: 'wall' })) { k++; break; }
        }
      }
    }
    for (const tw of R.TOWERS) {
      if (!tw.manned || !tw.bell) continue;
      const tx = -Math.sin(tw.deg * PI / 180), ty = -Math.cos(tw.deg * PI / 180), ox = Math.cos(tw.deg * PI / 180), oy = -Math.sin(tw.deg * PI / 180);
      for (const [along_, out_, spr] of [[2.6, -0.6, 'p148_rammer'], [-2.6, -0.6, 'p148_t3'], [1.4, -1.6, 'p148_slate'], [-1.4, -1.6, 'p148_t6']]) {
        const x0 = tw.bell[0] + tx * along_ + ox * out_, y0 = tw.bell[1] + ty * along_ + oy * out_;
        // the nearest open cell of the walk to where a gunner would stand (a tower's foot is not square to the walk)
        let best = null;
        for (let rr = 0; rr <= 3.5 && !best; rr += 0.5) for (let a = 0; a < 12 && !best; a++) { const x = x0 + Math.cos(a * PI / 6) * rr, y = y0 + Math.sin(a * PI / 6) * rr; if (kindAt(x, y) === 4 && K.clear(x, y)) best = [x, y]; }
        if (best) K.one(best[0], best[1], -tw.deg * PI / 180, spr, { id: 'p148_gunner', set: 'wall' });
      }
    }
    // 2. the stairs: a pair coming down and a pair going up, each stair
    for (const st of R.STAIRS) {
      const pts = [R.pol(st.r0 + 1.2, st.deg), R.pol(st.r1 - 1.0, st.deg)];
      if (pts.every((p) => kindAt(p[0], p[1]) === 5)) K.walkers(pts, k++, { off: 0.5, speed: 0.34, extra: { set: 'wall' } });
    }
    // 3. the main street, west gate to mooring-yard: pairs walking short beats and pairs talking at the street's edge
    const main = R.ROUTES.main;
    const mainLen = pathLen(main);
    for (let t = 4, i = 0; t < mainLen - 10; t += 5.5, i++) {
      if (i % 3 !== 2) {
        const seg = []; for (let u = t; u <= t + 10; u += 2) { const [x, y] = along(main, u); seg.push([x + 0.5, y + 0.5]); }
        K.walkers(seg, k++, { off: 0.42, speed: 0.5, extra: { night: i % 2 ? 'home' : 'stay' } });
      } else {
        const [x, y, nx, ny] = along(main, t + 4), side = hash(i, 3, 1) < 0.5 ? -1 : 1;
        K.pair(x + 0.5 + nx * side * 1.05, y + 0.5 + ny * side * 1.05, Math.atan2(main[1][1] - main[0][1], 1), k++, { night: 'home' });
      }
    }
    // and along both edges, people standing at the barrack doors and the corners, talking across the way
    for (let t = 7, i = 0; t < mainLen - 6; t += 4.5, i++) {
      const [x, y, nx, ny] = along(main, t), side = i % 2 ? 1 : -1, f = Math.atan2(-ny * side, -nx * side);
      if (hash(i, 11, 148) < 0.3) continue;
      K.one(x + 0.5 + nx * side * 1.15, y + 0.5 + ny * side * 1.15, f, look(k++), { night: i % 3 ? 'home' : 'stay' });
    }
    // a porter on his own now and then, with something carried, on a longer beat at a brisker pace
    const loads = ['p148_crate', 'p148_pail', 'p148_loaf', 'p148_slate'];
    for (let t = 12, i = 0; t < mainLen - 26; t += 21, i++) {
      const seg = []; for (let u = t; u <= t + 24; u += 2) { const [x, y] = along(main, u); seg.push([x + 0.5, y + 0.5]); }
      K.walkers(seg, k++, { off: 0, single: true, speed: 0.85, a: loads[i % 4], extra: { night: 'home' } });
    }
    // 4. the yards and the square (kind 6): a group in each open yard, by a fixed hash of where it lies
    const P = R.P;
    const spots = [
      // the west gate: two sentries inside the gate, and a pair
      [P.gateDoor[0] + 2.4, P.gateDoor[1] - 1.2, 0, 'sentry'], [P.gateDoor[0] + 2.4, P.gateDoor[1] + 1.4, 0, 'sentry'],
      [P.gate[0] + 7.5, P.gate[1] + 4.5, 0, 'pair'], [P.gate[0] + 10.5, P.gate[1] + 10.5, 1.2, 'pair'],
      // the square before the Talking Halls: pairs and a crate on its way in
      [P.square[0] + 8.5, P.square[1] + 6.5, 0.4, 'pair'], [P.square[0] + 11.5, P.square[1] + 3.5, 1.9, 'pair'], [P.square[0] + 4.5, P.square[1] + 8.5, 2.6, 'pair'],
      [P.square[0] + 12.5, P.square[1] + 8.5, -1.2, 'pair'], [P.hallsOut[0] + 1.6, P.hallsOut[1] + 1.0, -PI / 2, 'crate'], [P.hallsOut[0] - 1.8, P.hallsOut[1] + 1.4, -PI / 2, 'loaf'],
      // the magazine lane's mouth (felts are put on inside: here they only talk)
      [P.lane[0] + 3.5, P.lane[3] - 1.5, 0.3, 'pair'],
      // the mooring-yard: porters and a pair by the windlass
      [P.yard[0] + 4.5, P.yard[1] + 5.5, 0.8, 'pair'], [P.yard[0] + 15.5, P.yard[3] - 3.5, -0.4, 'pair'], [P.yard[0] + 3.5, P.yard[3] - 2.5, 0, 'crate'], [P.yard[0] + 6.2, P.yard[3] - 2.2, 0, 'pail'],
      // Tower Nine's foot, by day only
      [P.nine[0] + 3.5, P.nine[3] - 2.5, 0.5, 'pairday'],
    ];
    for (const [x, y, f, what] of spots) {
      if (what === 'pair') K.pair(x, y, f, k++, {});
      else if (what === 'pairday') K.pair(x, y, f, k++, { night: 'home' });
      else if (what === 'sentry') K.one(x, y, f, look(k++), { id: 'p148_sentry' });
      else K.one(x, y, f, 'p148_' + what, { night: 'home' });
    }
    // the other yards (kind 6 not in a named place): a pair in the middle of each, found by flood-filling the yards
    const named = [P.gate, P.square, P.lane, P.yard, P.nine];
    const inNamed = (i, j) => named.some((r) => i >= r[0] - 2 && i <= r[2] + 2 && j >= r[1] - 2 && j <= r[3] + 2);
    const seen = new Uint8Array(W * m.h);
    for (let j = 0; j < m.h; j++) for (let i = 0; i < W; i++) {
      const c = j * W + i; if (seen[c] || d.kind[c] !== 6) continue;
      const q = [c], cells = []; seen[c] = 1;
      while (q.length) { const v = q.pop(); cells.push(v); const vi = v % W, vj = (v / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = vi + a, nj = vj + b; if (ni < 0 || nj < 0 || ni >= W || nj >= m.h) continue; const n = nj * W + ni; if (!seen[n] && d.kind[n] === 6) { seen[n] = 1; q.push(n); } } }
      if (cells.length < 12) continue;
      let sx = 0, sy = 0; for (const v of cells) { sx += v % W; sy += (v / W) | 0; } sx /= cells.length; sy /= cells.length;
      if (inNamed(sx, sy)) continue;
      K.pair(sx + 0.5, sy + 0.5, hash(sx | 0, sy | 0, 5) * PI, k++, { night: 'home' }) || K.one(sx + 0.5, sy + 0.5, 0, look(k++), { night: 'home' });
    }
    // 5. the lanes between the barracks (kind 1 off the main street): a pair every so often, by a fixed hash, never two
    //    within fourteen cells of each other and never crowding a way one cell wide
    const placed = [];
    for (let j = 2; j < m.h - 2; j++) for (let i = 2; i < W - 2; i++) {
      if (d.kind[j * W + i] !== 1 || hash(i, j, 148) > 0.012) continue;
      if (placed.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 14)) continue;
      let open = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (d.kind[(j + b) * W + i + a] === 1) open++;
      if (open < 7) continue;
      if (K.pair(i + 0.5, j + 0.5, hash(i, j, 9) * PI, k++, { night: 'home' })) placed.push([i, j]);
    }
    return K.out.length;
  }

  // ---------------------------------------------------------------- Null-Watch: the Talking Halls
  function dressHalls(m) {
    if (typeof RIFT100 === 'undefined') return 0;
    const Q = RIFT100.Q, K = kit(m); let k = 40;
    // three more mess tables down the middle of the hall, with people standing at them talking over their bowls
    for (const [x, y] of [[16.5, 15.5], [21.5, 15.5], [26.5, 15.5]]) {
      if (!K.clear(x, y, 0.8)) continue;
      m.deco('p100_table', x, y, { radius: 0.7, scale: 1, solid: true, label: RIFT100.TX.table, transient: true, _p148: { set: 'deco' } });
      K.one(x - 1.25, y, 0, look(k++), { set: 'halls' }); K.one(x + 1.25, y, PI, look(k++), { set: 'halls' });
      K.one(x, y - 1.15, PI / 2, look(k++), { set: 'halls' });
    }
    // the rest of the tables: a third at each
    for (const [x, y] of [[31.5, 14.5], [36.5, 14.5], [40.5, 17.5], [10.5, 15.5]]) K.one(x, y + 1.15, -PI / 2, look(k++), { set: 'halls' });
    // a queue at the issue-hatch
    for (let i = 0; i < 4; i++) K.one(Q.issue[0] + (i % 2 ? 0.15 : -0.1), Q.issue[1] + 1.5 + i * 1.0, -PI / 2, i === 1 ? 'p148_pail' : look(k++), { set: 'halls' });
    // pairs standing down the hall between the lantern-posts
    for (const [x, y, f] of [[19.0, 11.2, 0], [24.0, 11.2, 0.3], [33.5, 20.0, -0.2], [41.5, 11.5, 1.2], [5.5, 13.0, 1.4], [21.5, 20.2, 0]]) K.pair(x, y, f, k++, { set: 'halls' });
    // the landing and the squad's barrack
    K.pair(49.0, 15.0, 1.6, k++, { set: 'halls' });
    K.one(55.0, 7.0, PI, look(k++), { set: 'halls' });
    return K.out.length;
  }

  // ---------------------------------------------------------------- Redoubt Zero (Phase 114c's place)
  // CANON: "the taverns of Redoubt Zero, where the dead don't rot" (Book One, 1367); "the garrison at Redoubt Zero" and its
  // thirteen hundred-odd crates (Book One, 3888); "Forward position. Closest permanent structure to the Maw. Ninety-day
  // rotations, strictly enforced." (Vol II, 418); "Every legionnaire wears lead." (Series Bible, 229). The yard's people
  // are the yard's: when the alarm sounds (redoubt114's encounter) they are gone indoors with the rest (_p114zYard).
  function dressRedoubt(m) {
    if (typeof REDOUBT114 === 'undefined') return 0;
    const Z = REDOUBT114.Z, C = REDOUBT114.C, K = kit(m); let k = 60;
    const yard = (e) => { if (e) e._p114zYard = true; };
    const mark = () => { for (const e of K.out) yard(e); };
    // the flagged path from the Redoubt's door to the mast, walked by pairs, and the lanes to the taverns
    K.walkers([[30.95, 37.5], [30.95, 49.2]], k++, { off: 0.45, speed: 0.45, extra: { set: 'redoubt' } });
    K.walkers([[30.95, 54.0], [30.95, 61.0]], k++, { off: 0.45, speed: 0.45, extra: { set: 'redoubt' } });
    K.walkers([[33.0, 43.5], [41.6, 43.5]], k++, { off: 0, single: true, speed: 0.6, extra: { set: 'redoubt' } });
    K.walkers([[41.6, 53.5], [33.0, 53.5]], k++, { off: 0, single: true, speed: 0.6, extra: { set: 'redoubt' } });
    // a porter or two between the crate store and the mast
    K.walkers([[26.0, 50.0], [27.6, 58.0], [29.0, 62.6]], k++, { off: 0, single: true, speed: 0.55, a: 'p148_crate', extra: { set: 'redoubt' } });
    // reading the rotation board, in the sergeant's sight
    for (const [x, y, f] of [[30.2, 52.2, -PI / 2 - 0.4], [29.3, 51.4, -0.2], [32.4, 53.2, -PI / 2 - 0.9]]) K.one(x, y, f, look(k++), { set: 'redoubt' });
    // outside each tavern door, at the barrack doors, by the mast, at the gate
    for (const [x, y, f] of [[41.6, 45.0, 0.3], [41.4, 55.2, -0.3], [19.6, 45.2, 1.5], [19.6, 58.2, -1.5], [33.5, 63.5, 0.5], [24.5, 56.5, 2.2], [37.5, 47.0, 1.0], [14.5, 51.0, 0], [46.0, 48.0, 0.4]]) K.pair(x, y, f, k++, { set: 'redoubt' });
    for (const [x, y] of [[28.4, 67.6], [32.6, 67.6]]) K.one(x, y, -PI / 2, look(k++), { id: 'p148_sentry', set: 'redoubt' });
    // the rest of the yard, by a fixed hash of the open ground (never on the apron, never under the Redoubt)
    const placed = [];
    for (let j = 37; j <= 66; j++) for (let i = 8; i <= 52; i++) {
      if (hash(i, j, 114) > 0.03 || placed.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 9)) continue;
      if (K.pair(i + 0.5, j + 0.5, hash(i, j, 6) * PI, k++, { set: 'redoubt' })) placed.push([i, j]);
    }
    // on the top, two who keep their backs to the Maw and talk
    K.pair(C.x - 1.6, C.y + 1.4, 0.3, k++, { set: 'redoubt' });
    mark();
    void Z;
    return K.out.length;
  }
  function dressTaverns(m) {
    if (typeof REDOUBT114 === 'undefined') return 0;
    const TQ = REDOUBT114.TQ, K = kit(m); let k = 80;
    const ff = TQ.fortyFour;
    // at the Tally's counter and its two other tables; Forty-Four's table is his, with one who talks to him
    for (const [x, y, f] of [[3.4, 3.3, -PI / 2], [5.0, 3.3, -PI / 2], [7.6, 3.4, -PI / 2]]) K.one(x, y, f, look(k++), { set: 'tavern' });
    K.one(ff[0] + 1.3, ff[1] + 0.2, PI, look(k++), { set: 'fortyfour' });
    for (const [tx, ty] of [TQ.tables[1], TQ.tables[2]]) for (const [dx, dy, f] of [[0, -1.15, PI / 2], [1.2, 0.1, PI], [-1.2, 0.1, 0]]) K.one(tx + dx, ty + dy, f, look(k++), { set: 'tavern' });
    // the Lead Cup: both its tables, and a pair by the door
    for (const [tx, ty] of [TQ.tables[3], TQ.tables[4]]) for (const [dx, dy, f] of [[0, 1.15, -PI / 2], [1.2, 0, PI], [-1.2, 0, 0]]) K.one(tx + dx, ty + dy, f, look(k++), { set: 'tavern' });
    K.pair(15.0, 8.6, 0.2, k++, { set: 'tavern' });
    return K.out.length;
  }
  function dressGuard(m) {
    const K = kit(m);
    K.pair(6.0, 5.6, 1.3, 90, { set: 'redoubt' });
    return K.out.length;
  }

  // ---------------------------------------------------------------- Sol-Luminary: the Umbral Tiers (Phase 149)
  // CANON (Book Two, Part Two, ch. 9 and 10): the lower half of the city "In the city's own shadow"; "People slept in
  // hammocks slung under the walkways ... Whole families of them, rolled in black blankets in rows like bats, swinging
  // gently over the drop, because the hanging houses were full" (923); "Every few walkways there was a hush-lamp on a
  // hook" (925); "Every shutter on every hanging house was open a crack" (745); "every face in every cracked shutter, every
  // father with a child on his chest" (2217); "The Tiers slept in the morning; they lived at night" (2911); "The Tiers did
  // not speak at night" (925); "we speak in the Narrow here" (Phase 92, the harbourmaster). The Bleach, the keeper's
  // square and the hounds' ground are left as they are: nobody lives where the white or the hounds are.
  function dressTiers(m) {
    if (typeof HEIGHTS92 === 'undefined' || !m._p92) return 0;
    const H = HEIGHTS92, d = m._p92, W = m.w; let k = 200;
    const K = kit(m, { avoidLamps: true, look: (q) => umbral(q), okCell: (x, y) => { const t = d.kind[(y | 0) * W + (x | 0)]; return t === 1 || t === 5; } });
    const kindAt = (x, y) => { const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= W || j >= m.h ? -1 : d.kind[j * W + i]; };
    const foes = m.entities.filter((e) => e && e.kind === 'enemy');
    const safe = (x, y) => y > 80 && !d.bleach[(y | 0) * W + (x | 0)] && !foes.some((e) => Math.hypot(e.x - x, e.y - y) < 9);
    const U = (extra) => Object.assign({ id: 'p149_umbral', set: 'tiers' }, extra || {});
    const pts = (route, a, b) => { const R = H.ROUTES[route]; const out = []; const L = pathLen(R); for (let t = a * L; t <= b * L; t += 2) { const [x, y] = along(R, t); out.push([x + 0.5, y + 0.5]); } return out; };
    // walkers on the ways up: silent, slow; by day fewer (the Tiers sleep in the morning), by night all of them
    const beats = [['ladders', 0.02, 0.2], ['ladders', 0.22, 0.42], ['ladders', 0.45, 0.62], ['ladders', 0.66, 0.84], ['market', 0.05, 0.45], ['market', 0.5, 0.95],
      ['waist', 0.02, 0.2], ['waist', 0.24, 0.42], ['toSquare', 0.02, 0.2], ['toSquare', 0.24, 0.4]];
    beats.forEach(([r, a, b], i) => {
      const p = pts(r, a, b); if (p.length < 3 || !p.every(([x, y]) => safe(x, y))) return;
      K.walkers(p, k++, { off: i % 3 === 2 ? 0 : 0.42, single: i % 3 === 2, speed: 0.38, a: i % 4 === 1 ? 'p149_father' : i % 2 ? 'p149_slit2' : 'p149_slit1', b: umbral(k + 4), extra: U({ night: i % 2 ? 'nightonly' : 'stay' }) });
    });
    // along the ways people take up and down (the first ladders, the market way, the waist, the climb): people standing
    // at the edges in twos and threes, close enough to whisper, every few steps, on both sides
    for (const r of ['ladders', 'market', 'waist', 'toSquare']) {
      const R = H.ROUTES[r], L = pathLen(R);
      for (let t = 3, i = 0; t < L - 2; t += 4.2, i++) {
        const [x, y, nx, ny] = along(R, t), side = i % 2 ? 1 : -1;
        for (const off of [2.2, 2.6, 1.8]) {
          const px = x + 0.5 + nx * side * off, py = y + 0.5 + ny * side * off;
          if (!safe(px, py) || kindAt(px, py) !== 1) continue;
          const night = hash(i, r.length, 158) < 0.45 ? 'nightonly' : 'stay';
          if (hash(i, r.length, 159) < 0.5 ? K.pair(px, py, Math.atan2(ny, nx), k++, U({ night })) : K.one(px, py, Math.atan2(-ny * side, -nx * side), umbral(k++), U({ night }))) break;
        }
      }
    }
    // at their doors: a walkway cell beside a hanging house, every so often by a fixed hash; a grown-up, sometimes a child
    const placed = [];
    for (let j = 80; j < m.h - 4; j++) for (let i = 2; i < W - 2; i++) {
      if (kindAt(i, j) !== 1 || hash(i, j, 149) > 0.1) continue;
      const houseSide = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => kindAt(i + a, j + b) === 2); if (!houseSide) continue;
      if (!safe(i + 0.5, j + 0.5) || placed.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 5)) continue;
      const fx = Math.atan2(-houseSide[1], -houseSide[0]);   // facing out of the door, onto the walkway
      const x = i + 0.5 + houseSide[0] * 0.15, y = j + 0.5 + houseSide[1] * 0.15;
      if (!K.one(x, y, fx, umbral(k++), U({ night: hash(i, j, 3) < 0.5 ? 'stay' : 'nightonly' }))) continue;
      placed.push([i, j]);
      if (hash(i, j, 7) < 0.35) K.one(x - houseSide[1] * 0.75, y + houseSide[0] * 0.75, fx, hash(i, j, 8) < 0.5 ? 'p149_child' : 'p149_child2', U({ night: 'nightonly' }));
    }
    // out on the broad planks between the houses: pairs and families, standing close, by a fixed hash; most of them by night
    const open = [];
    for (let j = 84; j < 204; j++) for (let i = 3; i < W - 3; i++) {
      if (kindAt(i, j) !== 1 || hash(i, j, 151) > 0.012 || !safe(i + 0.5, j + 0.5)) continue;
      let n1 = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (kindAt(i + a, j + b) === 1) n1++;
      if (n1 < 9 || open.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 8)) continue;
      const night = hash(i, j, 152) < 0.6 ? 'nightonly' : 'stay';
      if (!K.pair(i + 0.5, j + 0.5, hash(i, j, 153) * PI, k++, U({ night, a: hash(i, j, 154) < 0.3 ? 'p149_father' : umbral(k), b: hash(i, j, 155) < 0.3 ? 'p149_slit1' : umbral(k + 3) }))) continue;
      open.push([i, j]);
      if (hash(i, j, 156) < 0.4) K.one(i + 0.5 + 0.2, j + 0.5 + 0.8, 0, hash(i, j, 157) < 0.5 ? 'p149_child' : 'p149_child2', U({ night }));
    }
    // the docks: hands at the cradles and the winch, and two talking by the harbourmaster's house
    for (const [x, y, f, spr] of [[76.5, 216.5, PI / 2, 'p149_u3'], [84.5, 217.0, PI / 2, 'p149_bolt'], [92.5, 216.5, PI / 2, 'p149_u6'], [58.5, 213.5, 0, 'p149_jar']]) K.one(x, y, f, spr, U());
    K.pair(68.5, 211.5, 0.4, k++, U()); K.pair(100.5, 213.5, 2.2, k++, U({ night: 'nightonly' }));
    // the black market under its canvas: buyers, close together, saying nothing aloud
    for (const [x, y, f] of [[82.0, 150.8, -PI / 2], [86.8, 150.6, -PI / 2], [80.5, 153.5, -1.0], [88.5, 153.2, -2.1], [84.4, 154.6, -PI / 2]]) K.one(x, y, f, umbral(k++), U());
    // the cobbler's terrace: waiting on soles
    for (const [x, y, f] of [[18.5, 124.5, 0.3], [26.5, 127.5, 2.6]]) K.one(x, y, f, umbral(k++), U());
    // "Every shutter on every hanging house was open a crack": along the house-fronts that face a walkway, a lamp turned
    // down to a slit behind a cracked shutter, and here and there an eye at the crack
    let cracks = 0;
    for (let j = 60; j < m.h - 4 && cracks < 360; j++) for (let i = 2; i < W - 2 && cracks < 360; i++) {
      if (kindAt(i, j) !== 1 || hash(i, j, 77) > 0.26 || d.bleach[j * W + i]) continue;
      const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => kindAt(i + a, j + b) === 2); if (!side) continue;
      const x = i + 0.5 + side[0] * 0.47, y = j + 0.5 + side[1] * 0.47, face = hash(i, j, 78) < 0.22;
      m.add({ kind: 'deco', sprite: face ? 'p149_crackface' : 'p149_crack', x, y, scale: 1, solid: false, radius: 0.02, yOff: -0.75,
        label: face ? TX.crackFace : TX.crack, nopick: true, transient: true, _p148: { set: 'deco' } });
      cracks++;
    }
    // the hammocks under the walkways: a walkway cell with the drop beside it, by a fixed hash, in rows of two or three
    let rows = 0;
    for (let j = 84; j < 204 && rows < 46; j += 1) for (let i = 2; i < W - 2 && rows < 46; i++) {
      if (kindAt(i, j) !== 1 || hash(i, j, 61) > 0.03 || !safe(i + 0.5, j + 0.5)) continue;
      const gulf = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => kindAt(i + a, j + b) === 0 && kindAt(i + 2 * a, j + 2 * b) === 0); if (!gulf) continue;
      const lv = m.groundAt(i + 0.5, j + 0.5), n = 1 + ((hash(i, j, 62) * 3) | 0);
      for (let q = 0; q < n; q++) {
        const sx = i + 0.5 + gulf[0] * 0.95 + gulf[1] * (q - (n - 1) / 2) * 1.3, sy = j + 0.5 + gulf[1] * 0.95 + gulf[0] * (q - (n - 1) / 2) * 1.3;
        if (kindAt(sx, sy) !== 0) continue;
        const two = hash(i, j, 63 + q) < 0.35;
        m.add({ kind: 'deco', sprite: two ? 'p149_hammock2' : 'p149_hammock1', x: sx, y: sy, scale: 1, solid: false, radius: 0.05, yOff: m.groundAt(sx, sy) - (lv - 0.32),
          label: TX.hammock, nopick: true, transient: true, _p148: { set: 'hammock', two, k: rows, from: [i + 0.5, j + 0.5] } });
        rows++;
      }
    }
    // hush-lamps on their hooks, every few walkways, near where people are
    const lamps = [];
    for (const e of K.out) {
      if (e._p148.walk || lamps.some(([a, b]) => Math.hypot(a - e.x, b - e.y) < 6)) continue;
      let lx = null, ly = null;
      for (const [ox, oy] of [[0.9, 0.4], [-0.9, 0.4], [0.4, 0.9], [0.4, -0.9]]) { const x = e.x + ox, y = e.y + oy; if (!K.blocked(x, y) && kindAt(x, y) === 1) { lx = x; ly = y; break; } }
      if (lx == null) continue;
      m.deco('p96c_hushlamp', lx, ly, { radius: 0.05, scale: 0.8, solid: false, glow: 0.3, lightCol: [118, 86, 56], label: TX.hushlamp, nopick: true, transient: true, _p148: { set: 'deco' } });
      lamps.push([lx, ly]);
    }
    return K.out.length;
  }
  // ---------------------------------------------------------------- the Anchorage: the Chain-Yards' crews (Phase 149)
  // CANON: "where the sky-chains are maintained by crews on three-month contracts and a 1-in-9 mortality rate" (Vol II);
  // Winchmaster Bardo "Swears beautifully" (Vol II); "Every crewman wears one. A notch for every man you lost." (Phase 94).
  // The crews work the top of the frame, round the winch-room and the door, and the third bone's landing with its lamp;
  // the deep frame is the mites', the crawlers' and the Nineteen's, and nobody works there now [PROPOSED].
  function dressAnchorage(m) {
    if (typeof ANCHORAGE94 === 'undefined') return 0;
    const P = ANCHORAGE94.P, K = kit(m); let k = 300;
    const C = (extra) => Object.assign({ id: 'p149_crew', set: 'chains' }, extra || {});
    const crew = ['p149_crew1', 'p149_crew2', 'p149_crew3'];
    for (const [x, y, f] of [[P.winch[0] + 1.6, P.winch[1] - 0.8, PI], [P.winch[0] - 1.8, P.winch[1] - 1.2, 0], [P.winch[0] + 2.4, P.winch[1] + 1.4, -PI / 2], [P.arrive[0] + 1.6, P.arrive[1] + 0.8, PI / 2], [P.lamp1[0] + 1.4, P.lamp1[1] + 1.0, -0.4]]) K.one(x, y, f, crew[k++ % 3], C());
    K.pair(P.winch[0] - 3.2, P.winch[1] + 2.4, 0.2, k++, C({ a: 'p149_crew1', b: 'p149_crew3' }));
    K.pair(P.lamp2[0] - 2.0, P.lamp2[1] - 0.6, 1.2, k++, C({ a: 'p149_crew2', b: 'p149_crew1' }));
    K.one(P.lamp2[0] - 1.0, P.lamp2[1] + 1.6, -PI / 2, 'p149_crew3', C());
    // their own lamp at the winch, hung low on a link
    m.deco('p94_chainlamp', P.winch[0] - 2.4, P.winch[1] + 0.6, { radius: 0.05, scale: 0.8, solid: false, glow: 0.3, lightCol: [120, 90, 60], label: TX.crewLamp, nopick: true, transient: true, _p148: { set: 'deco' } });
    return K.out.length;
  }
  // ---------------------------------------------------------------- the White Mile's shelf, at the dead hour (Phase 149)
  // CANON: "where the Tiers go up to the line to scavenge" (Book Two, 735); the shelf is Phase 97's [PROPOSED]. By night
  // only: the Tiers live at night, and by day the two lights together are more than anything can stand in.
  function dressMile(m) {
    if (typeof WHITEMILE97 === 'undefined') return 0;
    const P = WHITEMILE97.P, K = kit(m);
    const S2 = (extra) => Object.assign({ id: 'p149_scav', set: 'scav', night: 'nightonly' }, extra || {});
    for (const [x, y, f, spr] of [[P.scav[0] + 2.2, P.scav[1] - 0.6, PI, 'p149_u4'], [P.scav[0] + 3.6, P.scav[1] - 1.8, -PI / 2, 'p149_u2'], [P.bedroll[0] + 2.0, P.bedroll[1] + 0.9, 0.3, 'p149_bolt']]) K.one(x, y, f, spr, S2());
    return K.out.length;
  }

  // ---------------------------------------------------------------- the Vells' hanging house (js/homes149.js)
  function dressHome(m) {
    if (typeof HOMES149 === 'undefined') return 0;
    const K = kit(m), H = (extra) => Object.assign({ id: 'p149_umbral', set: 'home' }, extra || {});
    K.one(6.2, 3.2, 0, 'p149_u5', H());                                   // the grandmother at the table
    K.one(13.0, 2.6, 0, 'p149_u2', H());                                  // at the frame, sewing black cloth by feel
    K.one(8.8, 3.3, PI, 'p149_child', H());                               // a child at the table
    K.one(1.5, 4.0, PI / 2, 'p149_father', H({ night: 'nightonly' }));     // by night, up and about, the baby on his chest
    K.one(13.6, 9.6, PI, 'p149_u3', H({ night: 'nightonly' }));           // by night, at the chest of black cloths
    return K.out.length;
  }
  function dressHold(m) {
    const K = kit(m);
    K.one(6.6, 2.6, 0, 'p149_child2', { id: 'p149_umbral', set: 'hold' });   // the boy at the water-jars
    return K.out.length;
  }
  // ---------------------------------------------------------------- Wethercombe (Phase 22's hamlet; Phase 150)
  // [PROPOSED] throughout, as Wethercombe itself is: the apple harvest in the orchard (it is Harvestmonth), the stooks by
  // the barn, the yard of the Bellwether, the fold. The pylon's ground is the hounds': nobody goes south of the fold.
  function dressCombe(m) {
    if (typeof SHEEPWALK22 === 'undefined') return 0;
    const K = kit(m, { look: (q) => ['p150_farmer', 'p150_farmwife', 'p150_picker', 'p150_farmgirl'][q % 4] }); let k = 400;
    const C = (extra) => Object.assign({ id: 'p150_combe', set: 'combe', night: 'home' }, extra || {});
    // the orchard: pickers at the trees, a ladder going between the rows, a basket on the hip
    const T = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) T.push([41.5 + c * 3.2 + (r % 2) * 1.5, 24.5 + r * 3.1]);
    [1, 4, 6, 9, 11, 14, 2, 13].forEach((ti, n) => { const [x, y] = T[ti]; K.near(x + (n % 2 ? 0.95 : -0.95), y + 0.35, n % 2 ? PI : 0, n % 3 === 0 ? 'p150_picker' : n % 3 === 1 ? 'p150_farmwife' : 'p150_farmgirl', C()); });
    K.walkers([[41.0, 26.05], [52.0, 26.05]], k++, { single: true, off: 0, speed: 0.4, a: 'p150_ladder', extra: C() });
    K.walkers([[52.0, 32.25], [41.0, 32.25]], k++, { single: true, off: 0, speed: 0.55, a: 'p150_picker', extra: C() });
    // children in the orchard, after the windfalls
    K.near(T[5][0] + 1.4, T[5][1] + 1.4, 0.6, 'p150_farmkid', C()); K.near(T[10][0] + 1.4, T[10][1] + 1.2, -2.0, 'p150_farmkid2', C());
    // the stooks by the barn, and the barn door
    K.near(50.0, 9.0, 0, 'p150_farmer', C()); K.near(48.6, 12.6, -PI / 2, 'p150_farmgirl', C()); K.pair(41.2, 9.6, 0.2, k++, C());
    // the Bellwether's yard: drovers come in off the road, one at the trough
    K.pair(30.5, 23.0, 0.1, k++, C({ id: 'p150_drover', set: 'combe', a: 'p150_drover', b: 'p150_farmer', night: 'stay' }));
    K.near(34.0, 21.6, PI, 'p150_drover', C({ id: 'p150_drover', night: 'stay' }));
    // the farmyard by the house, and the drove-road down from the stile
    K.near(38.6, 21.4, PI / 2, 'p150_farmwife', C()); K.near(40.6, 22.6, PI, 'p150_farmkid', C());
    K.walkers([[34.5, 3.0], [34.5, 13.0], [35.0, 21.0]], k++, { single: true, off: 0, speed: 0.5, a: 'p150_drover', extra: C({ id: 'p150_drover' }) });
    // at the fold with the Farrants, a neighbour leaning on the wall
    K.near(30.0, 31.2, 0.4, 'p150_farmer', C());
    return K.out.length;
  }
  function dressBellwether(m) {
    const K = kit(m); let k = 450;
    const D = (extra) => Object.assign({ id: 'p150_drover', set: 'bellwether' }, extra || {});
    for (const [x, y, f, spr] of [[7.5, 5.2, -PI / 2, 'p150_drover'], [8.7, 4.0, PI, 'p150_farmer'], [9.5, 8.7, -PI / 2, 'p150_drover'], [10.7, 7.5, PI, 'p150_farmwife'], [4.0, 8.7, -PI / 2, 'p150_farmer'], [3.0, 4.2, -PI / 2, 'p150_drover']]) K.one(x, y, f, spr, D());
    void k;
    return K.out.length;
  }
  function dressFarmCellar(m) {
    const K = kit(m);
    K.one(5.2, 3.0, -PI / 2, 'p150_farmkid', { id: 'p150_combe', set: 'combe' });   // sent down for apples
    return K.out.length;
  }
  // ---------------------------------------------------------------- Driftwood Cay and the orphan-house (Phase 150)
  // "Hesper's people take in wreck-orphans" (Book Two, 342); "nine children at supper tonight" (Hesper, Phase 17). By day
  // the children are out on the Cay, round the house and the wash-line, never on the burying-ground's hooks; by night
  // they are in, at the long table and in their cots.
  function dressCay(m) {
    const K = kit(m); let k = 500;
    const Ch = (extra) => Object.assign({ id: 'p150_child', set: 'cay', night: 'home' }, extra || {});
    for (const [x, y, f, spr] of [[13.2, 22.4, 0.4, 'p150_cay1'], [15.0, 22.9, PI, 'p150_cay2'], [8.4, 19.4, PI / 2, 'p150_cay3'], [17.6, 20.6, -2.4, 'p150_cay4'], [19.4, 22.6, 2.2, 'p150_cay5'], [16.2, 14.6, 1.2, 'p150_cay2'], [10.4, 22.2, -0.6, 'p150_cay4'], [21.6, 18.4, PI, 'p150_cay1']]) K.near(x, y, f, spr, Ch());
    if (!K.walkers([[14.0, 21.4], [20.0, 20.0]], k++, { single: true, off: 0, speed: 0.9, a: 'p150_cay3', extra: Ch() }) && !K.walkers([[22.0, 22.8], [28.0, 22.0]], k++, { single: true, off: 0, speed: 0.9, a: 'p150_cay3', extra: Ch() })) K.near(24.0, 21.0, 0, 'p150_cay3', Ch());   // one running
    K.one(7.0, 16.8, PI / 2, 'p150_carer1', { id: 'p150_carer', set: 'carer', night: 'home' });                      // at the wash-line
    return K.out.length;
  }
  function dressOrphans(m) {
    const K = kit(m);
    const Ch = (night) => ({ id: 'p150_child', set: 'cay', night });
    // by night, at supper and in their cots; by day, the little ones and the sick at home
    for (const [x, y, f, spr] of [[5.6, 1.6, PI / 2, 'p150_cay1'], [7.4, 1.6, PI / 2, 'p150_cay2'], [9.2, 1.6, PI / 2, 'p150_cay3'], [5.6, 3.6, -PI / 2, 'p150_cay4'], [7.4, 3.6, -PI / 2, 'p150_cay5'], [9.2, 3.6, -PI / 2, 'p150_cay1']]) K.one(x, y, f, spr, Ch('nightonly'));
    for (const [x, y, f, spr] of [[6.0, 7.8, 0, 'p150_cay2'], [12.0, 7.8, PI, 'p150_cay3']]) K.one(x, y, f, spr, Ch('stay'));
    K.one(10.2, 2.6, PI, 'p150_carer2', { id: 'p150_carer', set: 'carer' });   // at the pot
    K.one(13.4, 3.0, PI, 'p150_carer1', { id: 'p150_carer', set: 'carer', night: 'nightonly' });
    return K.out.length;
  }
  function dressOrphCellar(m) {
    const K = kit(m);
    K.one(5.0, 3.6, 0, 'p150_carer2', { id: 'p150_carer', set: 'carer', night: 'home' });   // down for the salt-fish
    return K.out.length;
  }

  // ---------------------------------------------------------------- room for everyone (Phase 151, js/housing151.js)
  // the owner, 7 Dec: "enough housing for the amount of people that live in each area". The pickers go home at night,
  // and home is one of three cottages; the drovers who stay are in the rooms over the Bellwether; the Watch sleeps by
  // turns in the bunk-halls; the chain-crews off the winch are in their berth. [PROPOSED] who is where.
  function dressCot(m) {
    const K = kit(m), C = (night) => ({ id: 'p150_combe', set: 'combe', night });
    const at = { p151_cot_hay: [[3.0, 2.4, 0, 'p150_farmer', 'nightonly'], [4.6, 4.2, PI, 'p150_farmwife', 'nightonly'], [2.6, 4.8, 0, 'p150_farmkid', 'nightonly'], [1.6, 3.0, 0, 'p150_farmwife', 'stay']],
      p151_cot_cob: [[6.0, 5.4, 0, 'p150_farmer', 'nightonly'], [8.2, 3.2, PI, 'p150_farmwife', 'nightonly'], [2.2, 5.6, 0, 'p150_farmkid2', 'nightonly'], [2.6, 6.4, PI / 2, 'p150_farmkid', 'nightonly'], [8.4, 5.6, PI, 'p150_farmgirl', 'nightonly']],
      p151_cot_yeo: [[3.0, 2.0, 0, 'p150_picker', 'nightonly'], [5.2, 3.4, PI, 'p150_farmgirl', 'nightonly'], [5.6, 1.6, PI / 2, 'p150_farmwife', 'stay']] }[m.id] || [];
    for (const [x, y, f, spr, night] of at) K.one(x, y, f, spr, C(night));
    return K.out.length;
  }
  function dressRooms(m) {
    const K = kit(m), D = { id: 'p150_drover', set: 'bellwether', night: 'nightonly' };
    for (const [x, y, f] of [[1.6, 6.4, -PI / 2], [5.4, 4.6, PI / 2], [7.4, 6.2, -PI / 2], [11.6, 4.6, PI / 2]]) K.one(x, y, f, 'p150_drover', D);
    return K.out.length;
  }
  function dressLong(m) {
    const K = kit(m); let k = 600;
    for (const [x, y, f] of [[8.0, 14.0, 0], [27.0, 14.8, PI], [36.0, 14.0, PI / 2]]) K.pair(x, y, f, k++, { set: 'halls' });
    for (const [x, y] of [[8.0, 6.0], [30.0, 6.0], [8.0, 22.5], [30.0, 22.5]]) K.one(x, y, (k++ % 2) ? 0 : PI, look(k), { set: 'halls' });
    return K.out.length;
  }
  function dressBarrack(m) {
    const K = kit(m); let k = 640;
    K.pair(3.3, 9.0, 0.3, k++, { set: 'redoubt' }); K.one(7.7, 4.0, PI / 2, look(k++), { set: 'redoubt' });
    return K.out.length;
  }
  function dressBerth(m) {
    const K = kit(m), C = { id: 'p149_crew', set: 'chains' };
    K.one(3.4, 4.0, 0, 'p149_crew2', C); K.one(8.2, 4.0, PI, 'p149_crew1', Object.assign({ night: 'nightonly' }, C));
    return K.out.length;
  }
  // ---------------------------------------------------------------- the long roads (Phase 152)
  // [PROPOSED] who is on the roads: carters with the Office's freight and the Reach's timber, travellers on foot in twos,
  // drovers bringing a few ewes up to Wethercombe. By day they walk; at night those still on the road are at a halt by a
  // small fire, asleep by their cart or their ewes (bedrolls enough for each), and the walkers have gone in. Nobody stands
  // within ten cells of a hound or a drone, and nobody walks within eight.
  const ROADLOOK = (q) => ['p150_farmer', 'p150_farmwife', 'p150_drover', 'p150_picker', 'p150_farmgirl'][((q % 5) + 5) % 5];
  function roadKit(m) {
    const hounds = m.entities.filter((e) => e && e.kind === 'enemy');
    return kit(m, { look: ROADLOOK, avoidLamps: true, okCell: (x, y) => !hounds.some((h) => Math.hypot(h.x - x, h.y - y) < 10) });
  }
  const cellPts = (pts) => pts.map(([x, y]) => [x + 0.5, y + 0.5]);
  const onPath = (pts, f, side) => { const L = pathLen(pts), [x, y, nx, ny] = along(pts, Math.max(0, Math.min(L, L * f))); return [x + nx * side, y + ny * side, nx, ny]; };
  function prop(m, sprite, x, y, label, o) { m.deco(sprite, x, y, Object.assign({ radius: 0.4, scale: 1, solid: true, label, nopick: true, transient: true, _p148: { set: 'deco' } }, o || {})); }
  // a halt on the verge: the cart (or the ewes), the fire, a bedroll for each, and the people by it day and night
  function halt(m, K, pts, f, side, o) {
    for (const df of [0, 0.03, -0.03, 0.06, -0.06, 0.1, -0.1]) for (const sd of [side, -side]) {
      const [x, y, nx, ny] = onPath(pts, f + df, sd), out = sd > 0 ? 1 : -1, fx = x + nx * out * 1.7, fy = y + ny * out * 1.7;
      if (!K.clear(x, y, 0.9) || !K.clear(fx, fy, 0.6)) continue;
      if (o.cart) prop(m, 'p_cart', x, y, o.cartLabel || TX.cart, { radius: 0.6, scale: 0.95 });
      else for (let i = 0; i < 6; i++) { const a = i * 1.05; prop(m, 'p22_sheep', x + Math.cos(a) * (0.6 + (i % 2) * 0.5), y + Math.sin(a) * (0.6 + (i % 2) * 0.5), TX.sheep, { radius: 0.3, scale: 0.75, solid: false }); }
      prop(m, 'campfire', fx, fy, TX.smallFire, { radius: 0.3, scale: 0.55, solid: false, glow: 0.35, lightCol: [120, 70, 30] });
      const tx = -ny, ty = nx; let n = 0;
      for (const [k2, spr] of o.who.entries()) {
        const bx = fx + tx * (k2 ? 1.3 : -1.3), by = fy + ty * (k2 ? 1.3 : -1.3);
        prop(m, 'p97_bedroll', bx + nx * out * 0.6, by + ny * out * 0.6, TX.bedroll, { radius: 0.1, scale: 1, solid: false });
        n += K.near(bx, by, Math.atan2(fy - by, fx - bx), spr, { id: o.id, set: o.set, night: 'stay' });
      }
      return n;
    }
    return 0;
  }
  // walkers on part of the road (a pair, or one alone), by day only; if that stretch is not clear, they stand on it
  // (the roads are dangerous: a stretch is walked only where no hound or drone lies within eight cells of it; if the
  // planned stretch is not, the nearest one along the road that is; failing that, someone stands on a safe verge)
  function travel(m, K, pts, f0, f1, k, o) {
    const L = pathLen(pts), span = f1 - f0, foes = m.entities.filter((e) => e && e.kind === 'enemy');
    const safeAt = (x, y) => !foes.some((h) => Math.hypot(h.x - x, h.y - y) < 8);
    const extra = { id: o.id, set: o.set, night: 'home' };
    for (const d of [0, 0.03, -0.03, 0.06, -0.06, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2, 0.3, -0.3]) {
      const a = f0 + d, b = a + span; if (a < 0.02 || b > 0.98) continue;
      const sub = []; for (let t = L * a; t <= L * b; t += 2) { const [x, y] = along(pts, t); sub.push([x, y]); }
      if (sub.length < 3 || !sub.every(([x, y]) => safeAt(x, y))) continue;
      if (K.walkers(sub, k, Object.assign({ off: 0.45, speed: 0.55, extra }, o.walk || {}))) return o.walk && o.walk.single ? 1 : 2;
    }
    for (let f = f0; f <= f1 + 0.2; f += 0.02) for (const sd of [1.6, -1.6, 2.4, -2.4]) { const [x, y] = onPath(pts, f, sd); if (safeAt(x, y) && K.near(x, y, 0, ROADLOOK(k), extra)) return 1; }
    return 0;
  }
  const T = { id: 'p152_traveller', set: 'road' }, C = { id: 'p152_carter', set: 'road' }, TB = { id: 'p152_timber', set: 'flume' }, DR = { id: 'p150_drover', set: 'drove' };
  function roadOf(id) {
    try {
      if (typeof ROAD79B !== 'undefined' && id === ROAD79B.WEST) return cellPts(ROAD79B.SPW.road);
      if (typeof ROAD79B !== 'undefined' && id === ROAD79B.EAST) return cellPts(ROAD79B.SPE.road);
      if (typeof ROAD79 !== 'undefined' && id === ROAD79.MAP) return cellPts(ROAD79.ROADPTS);
      if (typeof FLUME83 !== 'undefined' && id === FLUME83.STRIDE) return cellPts(FLUME83.SROAD);
      if (typeof FLUME83 !== 'undefined' && id === FLUME83.STAIR) return cellPts(FLUME83.PROAD);
      if (typeof DROVE83 !== 'undefined' && id === DROVE83.WETHERS) return cellPts(DROVE83.WROAD);
      if (typeof DROVE83 !== 'undefined' && id === DROVE83.HOLLOWS) return cellPts(DROVE83.HROAD);
    } catch (e) { warnOnce('road ' + id, e); }
    return null;
  }
  const ROADPLAN = {
    // the Greenroot road: the Long Common, the middle stretch, Greenroot Wood
    p79_road_w: [['halt', 0.36, 2.6, { cart: true, who: ['p150_farmer', 'p150_drover'] }, C], ['travel', 0.08, 0.2, {}, T], ['travel', 0.27, 0.33, { walk: { single: true, a: 'p150_picker' } }, C],
      ['travel', 0.44, 0.52, {}, T], ['travel', 0.55, 0.66, { walk: { single: true, a: 'p150_farmwife' } }, T], ['travel', 0.74, 0.86, {}, T]],
    p79_greenroad: [['halt', 0.62, 2.6, { cart: true, who: ['p150_drover', 'p150_farmer'] }, C], ['travel', 0.12, 0.24, {}, T], ['travel', 0.36, 0.46, { walk: { single: true, a: 'p150_picker' } }, T],
      ['travel', 0.5, 0.58, {}, T], ['travel', 0.8, 0.9, {}, C]],
    p79_road_e: [['halt', 0.42, 2.6, { cart: true, who: ['p150_farmer', 'p150_farmwife'] }, T], ['travel', 0.1, 0.22, {}, T], ['travel', 0.26, 0.34, { walk: { single: true, a: 'p150_drover' } }, C],
      ['travel', 0.6, 0.7, {}, T], ['travel', 0.78, 0.88, { walk: { single: true, a: 'p150_picker' } }, T]],
    // the Flume road: the Stride and the Pound Stair, timber going down to the Landing
    p83_stride: [['halt', 0.45, 2.6, { cart: true, cartLabel: 'timber', who: ['p150_farmer', 'p150_drover'] }, TB], ['travel', 0.1, 0.22, {}, TB], ['travel', 0.28, 0.38, {}, T],
      ['travel', 0.7, 0.82, { walk: { single: true, a: 'p150_farmwife' } }, T]],
    p83_poundstair: [['halt', 0.5, 2.6, { cart: true, cartLabel: 'timber', who: ['p150_drover', 'p150_farmer'] }, TB], ['travel', 0.2, 0.32, {}, TB], ['travel', 0.6, 0.72, { walk: { single: true, a: 'p150_picker' } }, T],
      ['travel', 0.84, 0.94, {}, T]],
    // the drove road: a few ewes coming up to Wethercombe
    p83_wethers: [['halt', 0.55, 2.8, { who: ['p150_drover', 'p150_farmgirl'] }, DR], ['travel', 0.15, 0.27, { walk: { a: 'p150_drover', b: 'p150_drover' } }, DR],
      ['travel', 0.75, 0.85, { walk: { a: 'p150_drover', b: 'p150_farmer' } }, DR]],
    p83_hollows: [['halt', 0.55, 2.8, { who: ['p150_drover', 'p150_farmer'] }, DR], ['travel', 0.1, 0.2, { walk: { single: true, a: 'p150_farmgirl' } }, DR],
      ['travel', 0.3, 0.42, { walk: { a: 'p150_drover', b: 'p150_farmer' } }, DR], ['travel', 0.7, 0.8, { walk: { single: true, a: 'p150_drover' } }, DR]],
  };
  function dressRoad(m) {
    const plan = ROADPLAN[m.id], pts = roadOf(m.id); if (!plan || !pts || pts.length < 2) return 0;
    const K = roadKit(m); let k = 700;
    for (const [what, a, b, o, who] of plan) {
      if (what === 'halt') halt(m, K, pts, a, b, Object.assign({}, o, who, o.cartLabel === 'timber' ? { cartLabel: TX.timberCart } : {}));
      else travel(m, K, pts, a, b, k++, Object.assign({}, o, who));
    }
    return K.out.length;
  }
  const DRESSERS = { p22_combe: dressCombe, p22_bellwether: dressBellwether, p150_farmcellar: dressFarmCellar,
    cantabile_cay: dressCay, p150_orphans: dressOrphans, p150_orphcellar: dressOrphCellar, p149_home_a: dressHome, p149_hold_a: dressHold, p100_wall: dressWall, p100_halls: dressHalls, p114_redoubt: dressRedoubt, p114_taverns: dressTaverns, p114_guard: dressGuard,
    p92_tiers: dressTiers, p94_anchorage: dressAnchorage, p97_mile: dressMile,
    p151_cot_hay: dressCot, p151_cot_cob: dressCot, p151_cot_yeo: dressCot, p151_bellrooms: dressRooms, p151_halls: dressLong, p151_rzb_n: dressBarrack, p151_rzb_s: dressBarrack, p151_berth: dressBerth,
    p79_road_w: dressRoad, p79_greenroad: dressRoad, p79_road_e: dressRoad, p83_stride: dressRoad, p83_poundstair: dressRoad, p83_wethers: dressRoad, p83_hollows: dressRoad };
  function dress(maps) {
    if (!maps) return 0;
    paint(); defs();
    let n = 0;
    for (const id in DRESSERS) n += dressOne(maps[id]);
    return n;
  }
  // (anim.js tidies every transient figure away when you leave a map and at every loadMap, so a map is dressed again,
  // the same, each time it is entered)
  function dressOne(m) {
    if (!m || !DRESSERS[m.id] || m.entities.some((e) => e && e._p148)) return 0;
    if (m.baseCount == null) m.baseCount = m.entities.length;
    paint(); paintSol(); paintVillage(); defs();
    try { m._p148 = DRESSERS[m.id](m) || 0; return m._p148; } catch (e) { warnOnce('dress ' + m.id, e); return 0; }
  }

  // ---------------------------------------------------------------- the day: walking, night, the Refusal, the switch
  const tod = () => (hasG() && Number.isFinite(+G.tod) ? +G.tod : 0.5);
  const night = () => { const t = tod(); return t < 5 / 24 || t > 21 / 24; };
  function placeWalker(e, dt) {
    const w = e._p148.walk, c = typeof Engine !== 'undefined' ? Engine.cam : null;
    // they stop while you stand in their way, and go on when you step aside
    const ahead = along(w.pts, pingPong(w, e._p148.s + 0.6));
    const inWay = c && Math.hypot(c.x - (ahead[0] + ahead[2] * w.off), c.y - (ahead[1] + ahead[3] * w.off)) < 0.75;
    if (!inWay) e._p148.s += dt * w.speed;
    const t = pingPong(w, e._p148.s), [x, y, nx, ny] = along(w.pts, t);
    e.x = x + nx * w.off; e.y = y + ny * w.off;
  }
  const pingPong = (w, s) => { const u = (w.t0 + s) % (w.len * 2); return u <= w.len ? u : w.len * 2 - u; };
  // how many of them a frame can afford: all of them from High up, most at Medium, a little over half at Low (the same
  // ones always, by a fixed hash; the wall-walk and the Halls keep everybody, the streets and yards thin first)
  const level = () => { const q = typeof GFX !== 'undefined' && Number.isFinite(+GFX.particles) ? +GFX.particles : 1; return Math.max(0.5, Math.min(1, 0.3 + 0.56 * q)); };
  const keeps = (p, lv) => lv >= 1 || (p.set !== 'say' && p.set !== 'redoubt' && p.set !== 'tiers' && p.set !== 'combe') || hash(p.g, 31, 148) < lv;
  let lastShow = null;
  function tick(dt) {
    if (!hasG() || !G.map || !G.map._p148 || !Array.isArray(G.ents)) return;
    const show = on(), nt = night(), lv = level();
    // (at the Redoubt, while the alarm is up, the yard's own people are indoors: so are ours)
    const alarm = G.mapId === 'p114_redoubt' && G.ents.some((e) => e && e._p114zYard && !e._p148 && e.kind === 'npc' && e.hidden);
    const key = show + ':' + nt + ':' + lv + ':' + alarm;
    for (const e of G.ents) {
      const p = e && e._p148; if (!p) continue;
      // the hammocks: full by day (the Tiers sleep in the morning), most of them empty by night
      if (p.set === 'hammock') { if (key !== lastShow) { const up = nt && hash(p.k, 5, 149) < 0.75; e.sprite = !show ? (p.two ? 'p149_hammock2' : 'p149_hammock1') : up ? 'p149_hammock0' : p.two ? 'p149_hammock2' : 'p149_hammock1'; e.label = up ? TX.hammockEmpty : TX.hammock; } continue; }
      if (e.kind !== 'npc') continue;
      if (key !== lastShow) e.hidden = !show || (nt && p.night === 'home') || (!nt && p.night === 'nightonly') || !keeps(p, lv) || (alarm && !!e._p114zYard);
      if (!e.hidden && p.walk && G.state === 'play') placeWalker(e, Math.min(0.1, Math.max(0, Number(dt) || 0)));
    }
    lastShow = key;
  }
  function settle() { lastShow = null; try { tick(0); } catch (e) { warnOnce('settle', e); } }

  // ---------------------------------------------------------------- talk: what they are saying to the one beside them
  const turn = {};
  // other modules' crowds bring their own talk (Phase 156 on): EXTRA[set](e, night) -> the line
  const EXTRA = {};
  function lineFor(e) {
    if (e && e._p148 && EXTRA[e._p148.set]) return EXTRA[e._p148.set](e, night());
    const p = e._p148, set = ['wall', 'halls', 'redoubt', 'tavern', 'tiers', 'chains', 'scav', 'combe', 'bellwether', 'cay', 'carer', 'road', 'flume', 'drove', 'hunt', 'fish', 'fishFresh', 'relief'].includes(p.set) ? p.set : p.set === 'fortyfour' ? 'fortyfour' : 'say';
    if (set === 'fortyfour') return TX.fortyFour + ' ' + TX.tail2;
    if (p.set === 'hold') return TX.hold;
    if (p.set === 'home') { const n = turn.home = ((turn.home == null ? p.k : turn.home) + 1) % TX.home.length; return TX.home[n]; }
    // the Tiers do not speak at night; by day they whisper, and the chain-crews and scavengers keep to their own talk
    // on the long roads at night they are at the small fire, asleep or keeping watch, and nobody talks
    if ((set === 'road' || set === 'flume' || set === 'drove') && night()) return TX.roadNight[(p.k + (turn.rn = (turn.rn || 0) + 1)) % TX.roadNight.length];
    if (set === 'tiers' || set === 'chains' || set === 'scav' || set === 'combe' || set === 'bellwether' || set === 'cay' || set === 'carer' || set === 'road' || set === 'flume' || set === 'drove' || set === 'hunt' || set === 'fish' || set === 'fishFresh' || set === 'relief') {
      const pool = set === 'tiers' && night() ? TX.tiersNight : TX[set];
      const n = turn[set + night()] = ((turn[set + night()] == null ? Math.floor(hash(p.k, 1, 3) * pool.length) : turn[set + night()]) + 1) % pool.length;
      return pool[n] + (set === 'tiers' && night() ? '' : ' ' + [TX.tail0, TX.tail1, TX.tail2][(p.k + n) % 3]);
    }
    try { if (set === 'wall' && typeof REFUSAL114 !== 'undefined' && REFUSAL114.on() && REFUSAL114.inWindow(REFUSAL114.hour())) return TX.chant; } catch (x) { /* none */ }
    const pool = night() && set !== 'halls' ? TX.night.concat(TX[set] || TX.say) : set === 'say' ? TX.say : TX[set].concat(TX.say.slice(0, 5));
    const n = turn[set] = ((turn[set] == null ? Math.floor(hash(p.k, 1, 2) * pool.length) : turn[set]) + 1) % pool.length;
    return pool[n] + ' ' + [TX.tail0, TX.tail1, TX.tail2][(p.k + n) % 3];
  }
  function talkTo(e) {
    if (!e || !e._p148 || e.kind !== 'npc') return false;
    say(lineFor(e), 'voice', 6500);
    try { if (typeof RIFT100 !== 'undefined' && RIFT100.talk && (G.mapId === RIFT100.MAP)) RIFT100.talk(); } catch (x) { /* none */ }   // answering counts as talk on the wall
    return true;
  }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof talk === 'function') {
      const _t = talk;
      talk = function (e) { try { if (talkTo(e)) return undefined; } catch (err) { warnOnce('talk', err); } return _t.apply(this, arguments); };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.map) dressOne(G.map); } catch (e) { warnOnce('load', e); } settle(); return r; };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('p148-people')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optName));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'p148-people'; b.type = 'button'; b.setAttribute('aria-label', TX.optName);
            const s = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { setOn(!on()); s(); }; s(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
    defs();
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { kit, KINDS, EXTRA, TX, TEXTS, on, setOn, level, DRESSERS, LOOKS, CARRY, dress, dressOne, dressWall, dressHalls, dressRedoubt, dressTaverns, dressGuard, dressTiers, dressAnchorage, dressMile, dressHome, dressHold, dressCombe, dressBellwether, dressFarmCellar, dressCay, dressOrphans, dressOrphCellar, dressCot, dressRooms, dressLong, dressBarrack, dressBerth, dressRoad, ROADPLAN, roadOf, paintSol, paintVillage, tick, settle, talkTo, lineFor, paint, hash, along, pathLen, night };
})();
if (typeof window !== 'undefined') window.PEOPLE148 = PEOPLE148;
