// gear114d — Phase 114d: the Rift keepers' gear (5 Dec 2026)
//
// The owner, 5 Dec: "yes a weapon and armor. A good weapon that drops depending on the character being used specialized
// for them as well as the armor ... match the region and land that you find them in. Use lore for those decisions";
// then, on the prototypes: "I accept. yes the player should get both. anything the cantor gets weapon wise should be
// something she sings with".
//
// Each of the Rift's two keepers leaves a weapon and a piece of armour chosen by the calling being played:
//   the Edge (the Drift of Wells, crossed when its three wells are pegged): lead, silence, the wells; the reliefs' kit
//     and what a drifting well kept of the men it crossed.
//   Redoubt Zero (the Null-Amalgam, survived): what it was made of, "tiles, cannon, and two hundred and six Null-Watch
//     personnel" (Vol II): black tile, a swallowed gun's brass, lead coats with rota-numbers.
// A player who does both gets both pairs. The Cantor's two weapons are things she sings with: the Listening-Jar (Book
// One, ch. 6: "a clay jar pressed to the hollow of her own throat, the way Cantors had tested themselves for three hundred
// years") and the Bell-Mouth (a swallowed cannon's brass mouth, sung into: it gives back the Watch's white noise).
//
// Every piece's one gift is worked here by wrapping the game's own functions (attack, castSong, addNoise, updateNarrow,
// damagePlayer, drownedShriek, beginLockpick, updateNarrow); js/lighting.js asks poleLit(), js/redoubt114.js asks burstMul().
// Nothing is drawn by chance into the world, no entity is added to any map, and nothing here runs until a piece is held.
// Flags (small ints): p114g_e (the Edge's pair given: 1), p114g_r (the Redoubt's pair given: 1).
// THE OWNER'S RULE (5 Dec 2026): "although these weapons are good they cannot be the best ones in the game by a long shot".
// So no keeper's weapon does more than 16 damage a second on average (mean damage over speed; the game's best do 25 to 38),
// no body armour is above 7 (the best is 13), and no other piece above 2 (3 for a helm or a shield; the best are 5).
// Each piece's worth is its one gift, not its numbers. test/gear114d.test.js holds every piece to this.
'use strict';

const GEAR114D = (function () {
  const S = (s) => s;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('gear114d: ' + k, e); } };

  const TX = {
    // the Edge
    lsword: S('Lead-Bound Sword'), lswordDesc: S('A Watch sword with lead wire bound up the root of the blade, so that it does not ring. Its blows make almost no sound.'),
    mitten: S('Lead Mitten'), mittenDesc: S('A Lead Brother\'s mitten, hammered and pressed to the shape of a hand, as their masks are pressed to the face. Worn over the glass hand, the tideline climbs a third slower.'),
    jar: S('The Listening-Jar'), jarDesc: S('A grey clay jar, lined with lead, that the reliefs press to the rock to listen for the wells. A Cantor knows the other use: pressed to the hollow of the throat. Hum through it and the note goes out of you and comes back. While you hold it your Songs cost a third less Voice.'),
    hood: S('A Lead Brother\'s Hood'), hoodDesc: S('Tall, grey, and hung with a sheet of hammered lead with no holes in it. Your Songs carry half as far, and lose nothing.'),
    ecarb: S('Relief\'s Carbine, Well-Aged'), ecarbDesc: S('A Watch carbine found where a well crossed the reliefs\' walk. The stock went light and grey as pumice in a second; the rust rubs off the barrel like dust. It fires a little quicker than a pistol. Takes glass shot.'),
    boots: S('Relief\'s Lead-Soled Boots'), bootsDesc: S('Boots hobnailed in lead for the grey rock. Running in them makes no more noise than walking.'),
    mallet: S('Peg-Mallet'), malletDesc: S('The mallet that set the marking-pegs for the Brothers\' reliefs. What it hits staggers.'),
    oilcloth: S('Chart-Keeper\'s Oilcloth'), oilclothDesc: S('A grey-green oilcloth coat with the last copy of the well chart sewn into its lining. When a gravewell is close, you know where it lies.'),
    pole: S('Relief\'s Lantern-Pole'), poleDesc: S('An iron pole with a lantern at its head under a lead hood, as the reliefs carry going out across the grey. While you hold it your lantern is lit and throws its light half as far again.'),
    habit: S('A Lead Brother\'s Habit'), habitDesc: S('A hooded habit with plates of lead sewn into it in rows. Heavy, and quiet: the Brothers are the only men on the Watch allowed to be silent.'),
    driver: S('Peg-Driver'), driverDesc: S('The sledge that drives pegs into the bare grey rock, its iron full of the Edge\'s dust. Twice the damage against stone, iron and the armoured.'),
    apron: S('Relief\'s Kneeling Apron'), apronDesc: S('Leather to the shin, lead plates sewn where a man kneels to set a peg. Standing still at your work, you take a third less harm.'),
    // Redoubt Zero
    tile: S('Black-Tile Edge'), tileDesc: S('Knapped from one of the Amalgam\'s black tiles: obsidian, glazed. It breaks the Cacophony as glass does, so the glass arm can rest.'),
    vambrace: S('Tile Vambrace'), vambraceDesc: S('Black tiles strapped over the forearm, the way the Amalgam wore what it had eaten. The glass arm\'s blows cut the armoured as well as they break the Cacophony.'),
    bell: S('The Bell-Mouth'), bellDesc: S('The brass mouth of a cannon the Amalgam swallowed, cut down to be held. Sing into it and what comes out is the Watch\'s white noise: every Cacophony in front of you loses its song for a while. It costs Voice, and it harms no person.'),
    cups: S('Tuner\'s Lead Ear-Cups'), cupsDesc: S('A pair of ear-cups made of lead, from a battery\'s intercept-tuner. A Drowned Hollow\'s scream does not give you away, and the Amalgam\'s white noise does half its harm.'),
    rcarb: S('Watch Carbine'), rcarbDesc: S('The Watch\'s own carbine, with a bayonet. Close to, it thrusts with the bayonet and spends no shot. Takes glass shot.'),
    plate: S('Dented Breastplate'), plateDesc: S('A trooper\'s breastplate over a lead coat, dented. One shot in three glances off it.'),
    bar: S('Crate-Bar'), barDesc: S('The iron bar from the crate store at the Redoubt. Held ready, it levers open locked doors, crates and chests: loudly.'),
    qmcoat: S('Store-Keeper\'s Lead Coat'), qmcoatDesc: S('The coat of the man who signs for the crates that murmur. Wearing it, you hear whose voice is in a bell when you come near it.'),
    rammer: S('Battery Rammer'), rammerDesc: S('A battery\'s rammer: an ash pole with a lead-shod head. It knocks down what it hits.'),
    penal: S('Penal Lead Coat, Numbered'), penalDesc: S('A penal legionnaire\'s lead coat, a number on the breast and no name. One Hundred and Sixty-Three. The Amalgam\'s white noise breaks on it.'),
    maul: S('Cannon-Brass Maul'), maulDesc: S('Its head is the brass of a cannon the Amalgam swallowed. It staggers even the armoured, and rings like a struck gun.'),
    mantlet: S('Lead Mantlet'), mantletDesc: S('A lead mantlet off the Redoubt\'s apron, cut down to carry. Stand still behind it and shot does not reach you.'),
    // what is said
    edgeGive: S('Where the last well went over the reliefs\' walk, the rock is strewn with what it kept of a man: {0} and {1}. They are yours now.'),
    redoubtGive: S('Among the broken tiles where it went over the lip lie things it had eaten and given back: {0} and {1}. They are yours now.'),
    jarQuiet: S('You hum into the jar and nothing comes back. The air here cannot carry it.'),
    jarTorn: S('Your voice is torn. The jar gives back nothing.'),
    jarHum: S('You hum into the jar.'),
    bellNone: S('You sing into the brass and the white noise roars out. Nothing in front of you was singing.'),
    bellSome: S('You sing into the brass and the white noise roars out. {0} of the Cacophony lose their song.'),
    bellOne: S('You sing into the brass and the white noise roars out. The thing loses its song.'),
    bayonet: S('You thrust with the bayonet.'),
    lever: S('You put the crate-bar in and lean on it. Something gives, loudly.'),
    glance: S('The shot glances off the breastplate.'),
    mantletStop: S('The shot strikes the mantlet and goes no further.'),
    burstCoat: S('The white noise breaks on your coat\'s lead. Nothing goes with it.'),
    wellNear: S('A gravewell, by the chart: {0}, close.'),
    ahead: S('ahead of you'), left: S('to your left'), right: S('to your right'), behind: S('behind you'),
    coreName: S('Close to, you hear whose voice it is: "{0}."'),
  };
  const TEXTS = Object.values(TX);

  // ---------------------------------------------------------------- the pieces
  const WEAPON_DEFS = {
    p114g_lsword: { name: TX.lsword, img: 'fp_sword', dmg: [5, 11], reach: 1.45, noise: 0.6, speed: 0.5, type: 'iron', value: 90, desc: TX.lswordDesc },
    p114g_jar: { name: TX.jar, img: 'fp_mace', dmg: [3, 8], reach: 1.6, noise: 0.8, speed: 0.5, type: 'song', sung: true, voiceCost: 1, value: 80, desc: TX.jarDesc },
    p114g_ecarbine: { name: TX.ecarb, img: 'fp_pistol', dmg: [8, 15], reach: 11, noise: 4.0, speed: 0.75, type: 'shot', ranged: true, ammo: 'pellets', twoHanded: true, value: 110, desc: TX.ecarbDesc },
    p114g_mallet: { name: TX.mallet, img: 'fp_mace', dmg: [4, 9], reach: 1.2, noise: 0.7, speed: 0.42, type: 'iron', blunt: true, value: 60, desc: TX.malletDesc },
    p114g_pole: { name: TX.pole, img: 'fp_mace', dmg: [6, 13], reach: 1.9, noise: 0.9, speed: 0.62, type: 'iron', blunt: true, twoHanded: true, value: 90, desc: TX.poleDesc },
    p114g_driver: { name: TX.driver, img: 'fp_mace', dmg: [8, 16], reach: 1.4, noise: 2.2, speed: 0.75, type: 'iron', blunt: true, twoHanded: true, value: 100, desc: TX.driverDesc },
    p114g_tile: { name: TX.tile, img: 'fp_knife', dmg: [5, 11], reach: 1.3, noise: 1.0, speed: 0.5, type: 'tile', value: 110, desc: TX.tileDesc },
    p114g_bell: { name: TX.bell, img: 'fp_pistol', dmg: [3, 7], reach: 7, noise: 5, speed: 1.0, type: 'song', sung: true, voiceCost: 4, value: 120, desc: TX.bellDesc },
    p114g_rcarbine: { name: TX.rcarb, img: 'fp_pistol', dmg: [10, 20], reach: 13, noise: 5, speed: 1.0, type: 'shot', ranged: true, ammo: 'pellets', twoHanded: true, value: 130, desc: TX.rcarbDesc },
    p114g_bar: { name: TX.bar, img: 'fp_mace', dmg: [4, 10], reach: 1.3, noise: 1.0, speed: 0.45, type: 'iron', blunt: true, value: 60, desc: TX.barDesc },
    p114g_rammer: { name: TX.rammer, img: 'fp_mace', dmg: [7, 15], reach: 2.1, noise: 1.8, speed: 0.7, type: 'iron', blunt: true, twoHanded: true, value: 100, desc: TX.rammerDesc },
    p114g_maul: { name: TX.maul, img: 'fp_mace', dmg: [8, 17], reach: 1.45, noise: 2.6, speed: 0.8, type: 'bronze', blunt: true, twoHanded: true, value: 140, desc: TX.maulDesc },
  };
  const BAYONET = { name: TX.rcarb, img: 'fp_pistol', dmg: [5, 11], reach: 1.6, noise: 1.2, speed: 0.6, type: 'iron', twoHanded: true, value: 130, desc: TX.rcarbDesc };
  const ARMOR_DEFS = {
    a_p114g_mitten: { name: TX.mitten, slot: 'hands', ar: 2, noise: -0.2, value: 70, desc: TX.mittenDesc },
    a_p114g_hood: { name: TX.hood, slot: 'head', ar: 2, noise: -0.4, value: 70, desc: TX.hoodDesc },
    a_p114g_boots: { name: TX.boots, slot: 'feet', ar: 2, noise: -0.3, value: 60, desc: TX.bootsDesc },
    a_p114g_oilcloth: { name: TX.oilcloth, slot: 'body', ar: 4, noise: 0, value: 70, desc: TX.oilclothDesc },
    a_p114g_habit: { name: TX.habit, slot: 'body', ar: 7, noise: -0.3, value: 120, desc: TX.habitDesc },
    a_p114g_apron: { name: TX.apron, slot: 'body', ar: 6, noise: 0.2, value: 80, desc: TX.apronDesc },
    a_p114g_vambrace: { name: TX.vambrace, slot: 'hands', ar: 2, noise: 0.2, value: 90, desc: TX.vambraceDesc },
    a_p114g_cups: { name: TX.cups, slot: 'head', ar: 1, noise: 0, value: 80, desc: TX.cupsDesc },
    a_p114g_plate: { name: TX.plate, slot: 'body', ar: 7, noise: 0.6, value: 110, desc: TX.plateDesc },
    a_p114g_qmcoat: { name: TX.qmcoat, slot: 'body', ar: 6, noise: 0.4, value: 90, desc: TX.qmcoatDesc },
    a_p114g_penal: { name: TX.penal, slot: 'body', ar: 7, noise: 0.5, value: 120, desc: TX.penalDesc },
    a_p114g_mantlet: { name: TX.mantlet, slot: 'shield', ar: 3, noise: 0.3, value: 90, desc: TX.mantletDesc },
  };
  // which pair each keeper leaves, by calling
  const PAIRS = {
    edge: { blade: ['p114g_lsword', 'a_p114g_mitten'], cantor: ['p114g_jar', 'a_p114g_hood'], corsair: ['p114g_ecarbine', 'a_p114g_boots'],
      archivist: ['p114g_mallet', 'a_p114g_oilcloth'], penitent: ['p114g_pole', 'a_p114g_habit'], quarry: ['p114g_driver', 'a_p114g_apron'] },
    redoubt: { blade: ['p114g_tile', 'a_p114g_vambrace'], cantor: ['p114g_bell', 'a_p114g_cups'], corsair: ['p114g_rcarbine', 'a_p114g_plate'],
      archivist: ['p114g_bar', 'a_p114g_qmcoat'], penitent: ['p114g_rammer', 'a_p114g_penal'], quarry: ['p114g_maul', 'a_p114g_mantlet'] },
  };
  const CALLINGS = ['blade', 'cantor', 'corsair', 'archivist', 'penitent', 'quarry'];

  // ---------------------------------------------------------------- the pictures (40 x 40, sampled down to the icon grid)
  const P = {
    lead: '#7d8189', leadD: '#5a5e66', leadL: '#a7abb3', leadH: '#c9ccd2', obsH: '#615d75', tile: '#121118', tileG: '#2e3140', brass: '#b28a3a', brassD: '#7d5e22',
    brassL: '#e0bd6a', iron: '#4a4c52', ironL: '#7a7d84', wood: '#6e5136', woodD: '#4c3825', grey: '#9a978f', greyD: '#6f6c66', pumice: '#b8b3a8', rust: '#7c4a2c',
    oil: '#3f4a3c', oilD: '#2c3429', cloth: '#4a4850', clothD: '#33323a', chalk: '#e8e4d8', glass: '#9fd8e6', glassD: '#5aa6bc', amber: '#d8963a', amberL: '#f6d58c',
    leather: '#5b3f2b', leatherD: '#3f2b1d', white: '#f3f1ea', red: '#8c2f2a', paper: '#d9cfb4', ink: '#2a2620', black: '#0d0d10', clay: '#8f8172', clayD: '#665b50', clayL: '#b3a796',
  };
  const ART = {
    p114g_lsword: (d) => { d.l(8, 31, 29, 10, 'leadL', 3); d.l(9, 31, 29, 11, 'leadH'); d.l(29, 10, 31, 8, 'leadH', 2); for (let k = 0; k < 4; k++) d.l(11 + k * 4, 27 - k * 4, 13 + k * 4, 29 - k * 4, 'leadD'); d.l(5, 28, 11, 34, 'lead', 3); d.r(3, 33, 5, 5, 'leadD'); d.r(4, 34, 3, 3, 'lead'); },
    a_p114g_mitten: (d) => { d.e(20, 22, 10, 12, 'lead'); d.r(10, 26, 20, 10, 'lead'); d.e(10, 20, 3, 6, 'lead'); d.e(20, 18, 7, 7, 'leadL'); d.l(14, 12, 14, 30, 'leadD'); d.l(19, 11, 19, 30, 'leadD'); d.l(24, 12, 24, 30, 'leadD'); d.r(10, 33, 20, 4, 'leadD'); d.r(13, 34, 1, 2, 'glassD'); d.r(26, 34, 1, 2, 'glass'); },
    // the Listening-Jar: a squat grey clay jar, its mouth lined with lead, held up as to a throat
    p114g_jar: (d) => { d.e(20, 24, 11, 11, 'clay'); d.e(18, 22, 7, 7, 'clayL'); d.r(13, 8, 14, 6, 'clay'); d.r(12, 6, 16, 3, 'clayD'); d.r(14, 7, 12, 2, 'lead'); d.r(15, 7, 10, 1, 'leadH'); d.l(10, 29, 30, 29, 'clayD'); d.p(16, 18, 'white'); d.r(26, 26, 2, 2, 'clayD'); d.l(12, 33, 28, 33, 'clayD'); },
    a_p114g_hood: (d) => { d.e(20, 18, 12, 14, 'cloth'); d.r(8, 22, 24, 15, 'cloth'); d.e(20, 15, 10, 11, 'clothD'); d.e(20, 20, 7, 9, 'lead'); d.e(20, 19, 6, 8, 'leadL'); d.r(17, 19, 2, 1, 'leadD').r(22, 19, 2, 1, 'leadD'); d.l(20, 20, 20, 24, 'leadD'); d.r(18, 26, 5, 1, 'leadD'); d.l(8, 36, 13, 24, 'clothD'); d.l(32, 36, 27, 24, 'clothD'); },
    p114g_ecarbine: (d) => { d.l(4, 30, 15, 24, 'pumice', 4); d.l(5, 31, 14, 26, 'grey'); d.l(15, 23, 35, 13, 'iron', 3); d.l(16, 22, 35, 12, 'ironL'); d.r(16, 23, 5, 4, 'iron'); d.l(19, 26, 21, 30, 'iron'); d.p(17, 22, 'brass'); d.p(26, 18, 'rust'); d.p(29, 16, 'rust'); d.p(22, 21, 'rust'); },
    a_p114g_boots: (d) => { for (const ox of [3, 20]) { d.r(ox + 4, 6, 9, 22, 'leather'); d.r(ox + 4, 26, 15, 6, 'leather'); d.r(ox + 4, 6, 9, 3, 'leatherD'); d.r(ox + 3, 32, 17, 3, 'lead'); for (let k = 0; k < 5; k++) d.p(ox + 5 + k * 3, 34, 'leadH'); } },
    p114g_mallet: (d) => { d.l(9, 35, 24, 13, 'wood', 3); d.l(10, 35, 24, 14, 'woodD'); d.r(17, 4, 16, 11, 'iron'); d.r(18, 5, 14, 3, 'ironL'); d.r(17, 4, 3, 11, 'ironL'); d.r(4, 26, 3, 10, 'chalk'); d.r(4, 24, 3, 2, 'red'); },
    a_p114g_oilcloth: (d) => { d.r(9, 6, 22, 30, 'oil'); d.r(5, 8, 5, 18, 'oil'); d.r(30, 8, 5, 18, 'oil'); d.r(15, 5, 10, 3, 'oilD'); d.l(20, 8, 20, 35, 'oilD'); d.r(21, 12, 9, 13, 'paper'); d.e(24, 16, 1, 1, 'red'); d.e(27, 20, 1, 1, 'red'); d.e(23, 22, 1, 1, 'red'); d.l(22, 18, 29, 18, 'ink'); },
    p114g_pole: (d) => { d.l(14, 38, 22, 6, 'iron', 3); d.l(15, 38, 23, 6, 'ironL'); d.r(19, 2, 11, 3, 'lead'); d.r(18, 4, 13, 2, 'leadD'); d.r(20, 6, 9, 10, 'iron'); d.r(21, 7, 7, 8, 'amber'); d.r(23, 8, 3, 5, 'amberL'); d.r(20, 16, 9, 2, 'lead'); },
    a_p114g_habit: (d) => { d.e(20, 9, 7, 7, 'cloth'); d.e(20, 10, 4, 5, 'lead'); d.r(10, 14, 20, 24, 'cloth'); d.r(6, 15, 5, 17, 'cloth'); d.r(29, 15, 5, 17, 'cloth'); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) d.r(12 + x * 6, 16 + y * 5, 5, 4, 'lead'); d.l(20, 15, 20, 37, 'clothD'); },
    p114g_driver: (d) => { d.l(8, 36, 22, 12, 'woodD', 4); d.l(9, 36, 22, 13, 'wood', 2); d.r(14, 2, 22, 12, 'iron'); d.r(15, 3, 20, 3, 'ironL'); d.r(14, 2, 3, 12, 'ironL'); d.r(16, 12, 18, 2, 'greyD'); d.p(24, 6, 'grey'); d.p(28, 9, 'grey'); },
    a_p114g_apron: (d) => { d.r(10, 6, 20, 31, 'leather'); d.r(11, 7, 18, 29, 'leatherD'); d.r(12, 8, 16, 26, 'leather'); for (let k = 0; k < 4; k++) d.r(13, 21 + k * 4, 14, 3, 'lead'); d.l(10, 6, 14, 2, 'leatherD'); d.l(30, 6, 26, 2, 'leatherD'); },
    p114g_tile: (d) => { d.l(8, 32, 30, 8, 'tile', 4); d.l(10, 31, 30, 9, 'tileG'); d.l(14, 28, 27, 12, 'obsH'); d.l(30, 8, 33, 5, 'tile', 2); d.l(4, 30, 11, 37, 'leather', 3); d.r(8, 29, 6, 2, 'lead'); d.p(25, 14, 'white'); },
    a_p114g_vambrace: (d) => { d.r(9, 8, 22, 26, 'leather'); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { d.r(10 + x * 7, 9 + y * 6, 6, 5, (x + y) % 2 ? 'tile' : 'tileG'); d.p(11 + x * 7, 10 + y * 6, 'obsH'); } d.r(8, 33, 24, 3, 'leatherD'); d.r(14, 36, 12, 3, 'glass'); },
    // the Bell-Mouth: the brass mouth of a swallowed cannon, cut down, with a mouthpiece to sing into
    p114g_bell: (d) => { d.r(4, 28, 6, 5, 'brassD'); d.r(5, 29, 4, 3, 'brass'); d.l(9, 30, 22, 19, 'brass', 4); d.l(10, 29, 22, 18, 'brassL'); d.e(28, 14, 7, 8, 'brass'); d.e(29, 13, 5, 6, 'brassD'); d.e(30, 12, 3, 4, 'black'); d.p(25, 8, 'brassL'); d.l(14, 27, 16, 25, 'brassD'); },
    a_p114g_cups: (d) => { d.l(8, 20, 12, 8, 'leather', 3); d.l(12, 8, 28, 8, 'leather', 3); d.l(28, 8, 32, 20, 'leather', 3); d.e(8, 24, 6, 8, 'lead'); d.e(32, 24, 6, 8, 'lead'); d.e(8, 24, 3, 5, 'leadD'); d.e(32, 24, 3, 5, 'leadD'); d.r(19, 6, 3, 3, 'brass'); },
    p114g_rcarbine: (d) => { d.l(3, 32, 14, 25, 'wood', 4); d.l(4, 33, 13, 27, 'woodD'); d.l(14, 24, 33, 12, 'iron', 3); d.l(15, 23, 33, 11, 'ironL'); d.r(15, 24, 5, 4, 'iron'); d.l(19, 27, 20, 31, 'iron'); d.l(33, 12, 38, 9, 'leadH'); d.p(16, 23, 'brass'); },
    a_p114g_plate: (d) => { d.e(20, 20, 13, 15, 'lead'); d.r(7, 6, 26, 4, 'leadD'); d.e(20, 18, 10, 12, 'leadL'); d.r(19, 7, 2, 28, 'leadD'); d.e(14, 16, 3, 2, 'leadD'); d.e(25, 25, 2, 2, 'leadD'); d.r(7, 31, 26, 3, 'leadD'); },
    p114g_bar: (d) => { d.l(8, 36, 30, 6, 'iron', 3); d.l(8, 35, 30, 5, 'ironL'); d.l(30, 6, 34, 4, 'iron', 3); d.l(34, 4, 36, 6, 'iron', 2); d.l(8, 36, 5, 35, 'iron', 3); d.r(14, 30, 14, 8, 'woodD'); d.r(15, 31, 12, 6, 'wood'); d.r(17, 34, 6, 2, 'ink'); },
    a_p114g_qmcoat: (d) => { d.r(10, 7, 20, 30, 'lead'); d.r(5, 9, 6, 20, 'lead'); d.r(29, 9, 6, 20, 'lead'); d.r(15, 5, 10, 3, 'leadD'); d.l(20, 8, 20, 36, 'leadD'); d.r(12, 13, 7, 9, 'paper'); d.l(13, 15, 17, 15, 'ink'); d.l(13, 17, 17, 17, 'ink'); d.l(13, 19, 16, 19, 'ink'); },
    p114g_rammer: (d) => { d.l(6, 37, 28, 9, 'woodD', 3); d.l(6, 36, 28, 8, 'wood'); d.e(31, 6, 5, 5, 'lead'); d.e(31, 6, 3, 3, 'leadL'); d.r(3, 34, 5, 5, 'iron'); d.l(14, 26, 16, 24, 'brass', 2); },
    a_p114g_penal: (d) => { d.r(10, 7, 20, 30, 'lead'); d.r(5, 9, 6, 22, 'lead'); d.r(29, 9, 6, 22, 'lead'); d.r(15, 5, 10, 3, 'leadD'); d.l(20, 8, 20, 36, 'leadD'); d.r(11, 12, 10, 7, 'chalk');
      d.r(12, 13, 1, 5, 'ink'); d.r(14, 13, 2, 1, 'ink').r(14, 14, 1, 4, 'ink').r(15, 15, 1, 1, 'ink').r(16, 15, 1, 3, 'ink').r(15, 17, 1, 1, 'ink'); d.r(18, 13, 1, 1, 'ink').r(19, 13, 1, 5, 'ink').r(18, 15, 1, 1, 'ink').r(18, 17, 1, 1, 'ink'); },
    p114g_maul: (d) => { d.l(8, 37, 22, 14, 'woodD', 4); d.l(9, 37, 22, 15, 'wood', 2); d.r(14, 3, 22, 12, 'brass'); d.r(15, 4, 20, 3, 'brassL'); d.e(35, 9, 3, 6, 'brass'); d.e(35, 9, 1, 2, 'black'); d.r(20, 3, 2, 12, 'brassD'); d.r(26, 3, 2, 12, 'brassD'); },
    a_p114g_mantlet: (d) => { d.r(7, 5, 26, 31, 'lead'); d.r(8, 6, 24, 3, 'leadL'); for (let y = 0; y < 3; y++) d.l(7, 15 + y * 8, 32, 15 + y * 8, 'leadD'); d.r(17, 18, 6, 3, 'black'); d.r(9, 36, 4, 3, 'iron'); d.r(27, 36, 4, 3, 'iron'); },
  };
  // draw a picture into a 40 x 40 grid of colour names (no canvas needed: the tests can run it in node)
  function grid(id) {
    const G40 = new Array(1600).fill(null);
    const d = {
      r: (x, y, w, h, col) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < 40 && j < 40) G40[j * 40 + i] = col; return d; },
      p: (x, y, col) => d.r(x, y, 1, 1, col),
      l: (x0, y0, x1, y1, col, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); d.r(x - ((w || 1) >> 1), y - ((w || 1) >> 1), w || 1, w || 1, col); } return d; },
      e: (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) d.p(cx + x, cy + y, col); return d; },
    };
    ART[id](d);
    return G40;
  }
  // the icon: the 40-grid sampled onto the game's 24-grid, one layer per colour
  function iconOf(id) {
    return (d) => {
      const g = grid(id), byCol = {};
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const c = g[Math.min(39, Math.round((y + 0.5) * 40 / 24 - 0.5)) * 40 + Math.min(39, Math.round((x + 0.5) * 40 / 24 - 0.5))]; if (c) (byCol[c] = byCol[c] || []).push(x, y); }
      for (const c in byCol) { const L = d.layer(P[c] || c); const a = byCol[c]; for (let i = 0; i < a.length; i += 2) L.rect(a[i], a[i + 1], 1, 1); }
    };
  }

  function defs() {
    if (typeof WEAPONS !== 'undefined') for (const k in WEAPON_DEFS) if (!WEAPONS[k]) WEAPONS[k] = Object.assign({}, WEAPON_DEFS[k]);
    if (typeof ARMOR !== 'undefined') for (const k in ARMOR_DEFS) if (!ARMOR[k]) ARMOR[k] = Object.assign({}, ARMOR_DEFS[k]);
    if (typeof ITEMS !== 'undefined') {
      for (const k in ARMOR_DEFS) if (!ITEMS[k]) ITEMS[k] = Object.assign({ sprite: 'gear', armor: true }, ARMOR_DEFS[k]);
      for (const k in WEAPON_DEFS) if (!ITEMS['w_' + k]) ITEMS['w_' + k] = { name: WEAPON_DEFS[k].name, sprite: 'gear', weapon: k, value: WEAPON_DEFS[k].value, desc: WEAPON_DEFS[k].desc };
    }
    try {
      if (typeof ICONS !== 'undefined' && ICONS.PIX) {
        for (const k in ARMOR_DEFS) if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, k)) ICONS.PIX[k] = iconOf(k);
        for (const k in WEAPON_DEFS) if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, 'w_' + k)) { const f = iconOf(k); ICONS.PIX['w_' + k] = f; ICONS.PIX['weapon:' + k] = f; }
      }
    } catch (e) { warnOnce('icons', e); }
  }

  // ---------------------------------------------------------------- reading the player
  const flags = () => (typeof G !== 'undefined' && G && G.flags) || {};
  const fint = (k) => { const v = Number(flags()[k]); return Number.isFinite(v) ? v : 0; };
  const player = () => (typeof G !== 'undefined' && G && G.player) || null;
  const heldId = () => { const p = player(); return p && Array.isArray(p.weapons) ? p.weapons[p.weapon] : null; };
  const wearing = (id) => { const p = player(), a = ARMOR_DEFS[id]; return !!(p && a && p.armor && p.armor[a.slot] === id); };
  const callingOf = () => { const p = player(), c = p && p.cls && p.cls.id; return CALLINGS.includes(c) ? c : 'corsair'; };
  const pairFor = (keeper, calling) => (PAIRS[keeper] || {})[calling || callingOf()] || null;
  function quietNear() { if (typeof G === 'undefined' || !G.ents || typeof Engine === 'undefined') return false; const c = Engine.cam; for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && e.def && e.def.quiet && dist2(e.x, e.y, c.x, c.y) < 16) return true; return false; }
  function foeWithin(r) { const c = Engine.cam; for (const e of G.ents) { if (e.kind !== 'enemy' || e.dead || e.hidden) continue; const dd = Math.sqrt(dist2(e.x, e.y, c.x, c.y)); if (dd > r + (e.radius || 0.3)) continue; if (Math.abs(normAng(Math.atan2(e.y - c.y, e.x - c.x) - c.dir)) < 0.6) return true; } return false; }
  const shotRe = /\b(bolt|shot|ball|arrow|crossbow|pellet|carbine|musket|grapnel|sling)\b/i;

  // ---------------------------------------------------------------- the gifts
  const st = { still: 0, lx: null, ly: null, glass: null, wellSaidT: 0, cores: new Set(), giveT: 0, rWait: 0, noiseK: 1, mute: false };
  const stats = { hums: 0, bells: 0, bonus: 0, levers: 0, glanced: 0, stopped: 0, eased: 0, given: 0 };

  function bellMouth(w) {
    const p = G.player, c = Engine.cam;
    G.attack.t = w.speed; G.attack.dur = w.speed; addNoise(w.noise); G.songFx = 0.6;
    try { Audio_.sfx.song(852 / 2, 0.8); Audio_.sfx.rain(); } catch (e) { /* sound is optional */ }
    let n = 0;
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden || !e.def || !e.def.cacophony) continue;
      const dx = e.x - c.x, dy = e.y - c.y, dd = Math.sqrt(dx * dx + dy * dy);
      if (dd > w.reach || Math.abs(normAng(Math.atan2(dy, dx) - c.dir)) > 0.55 || !los(c.x, c.y, e.x, e.y)) continue;
      let dmg = rndi(w.dmg[0], w.dmg[1]); if (typeof ownTakes === 'function') dmg = ownTakes(e, dmg); hurtEnemy(e, dmg, { by: 'host', kind: 'gear', id: 'p114g_bell', x: c.x, y: c.y }); e.stun = Math.max(e.stun || 0, 3);   // (Phase 226: what a foe with a fight of its own takes of it)
      e.flash = true; setTimeout(() => { e.flash = false; }, 90); n++;
      if (e.state === 'idle' || e.state === 'investigate') { delete e.investigation; e.state = 'chase'; e.alertT = 8; }
      if (e.hp <= 0) killEnemy(e, false);
    }
    stats.bells++;
    msg(n === 0 ? TX.bellNone : n === 1 ? TX.bellOne : TX.bellSome.replace('{0}', String(n)), n ? 'good' : '', 3000);
    void p;
  }
  // after a blow: the piece's own effect on what it hit
  function afterHit(e, dealt, id) {
    if (!e || e.dead || !(dealt > 0)) return;
    const d = e.def || {}; let extra = 0;
    if (id === 'p114g_tile' && d.cacophony) extra = dealt * 0.6;
    if (id === 'p114g_jar' && d.cacophony) extra = dealt * 0.5;
    if (id === 'glass' && d.armored && wearing('a_p114g_vambrace')) extra = dealt * 0.6;
    if (id === 'p114g_driver' && d.armored) extra = dealt / 3;
    if (extra > 0) { extra = Math.max(1, Math.round(extra)); hurtEnemy(e, extra, { by: 'host', kind: 'gear', id }); stats.bonus += extra; }
    if (id === 'p114g_mallet') e.stun = Math.max(e.stun || 0, 0.8);
    if (id === 'p114g_maul') { e.stun = Math.max(e.stun || 0, 1.0); try { Audio_.sfx.bell(); } catch (er) { /* */ } }
    if (id === 'p114g_rammer') {
      e.stun = Math.max(e.stun || 0, 1.6);
      try { const c = Engine.cam, dx = e.x - c.x, dy = e.y - c.y, l = Math.hypot(dx, dy) || 1; if (typeof moveWithSlide === 'function') moveWithSlide(e, dx / l, dy / l, e); } catch (er) { /* a wall is in the way */ }
    }
    if (e.hp <= 0 && !e.dead) killEnemy(e, id === 'glass');
  }

  function wire() {
    defs();
    if (typeof attack === 'function') { const _a = attack; attack = function () {
      let id = null, w = null; try { id = heldId(); w = (typeof WEAPONS !== 'undefined' && id) ? WEAPONS[id] : null; } catch (e) { return _a.apply(this, arguments); }
      const mine = !!(id && WEAPON_DEFS[id]) || (id === 'glass' && wearing('a_p114g_vambrace'));
      if (!mine || !w) return _a.apply(this, arguments);
      if (G.attack.t > 0 || G.song.t > 0) return undefined;
      if (w.sung) {
        if (quietNear()) { msg(TX.jarQuiet, 'bad'); return undefined; }
        const p = G.player; if ((Number(p.voice) || 0) < w.voiceCost) { msg(TX.jarTorn, 'bad'); return undefined; }
        p.voice -= w.voiceCost;
        if (id === 'p114g_bell') { try { bellMouth(w); } catch (e) { warnOnce('bell', e); } return undefined; }
        stats.hums++; try { Audio_.sfx.song(174 * 2, 0.4); } catch (e) { /* */ }
      }
      let swapped = null;
      if (id === 'p114g_rcarbine' && foeWithin(1.6)) { swapped = WEAPONS[id]; WEAPONS[id] = BAYONET; msg(TX.bayonet, '', 1200); }
      const before = new Map(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) before.set(e, e.hp);
      let r;
      try { r = _a.apply(this, arguments); } finally { if (swapped) WEAPONS[id] = swapped; }
      try { for (const [e, h] of before) if (e.hp < h) { afterHit(e, h - e.hp, swapped ? 'bayonet' : id); break; } } catch (e) { warnOnce('hit', e); }
      return r;
    }; }
    // a Lead Brother's Hood: Songs make half the noise; the Listening-Jar: Songs cost a third less Voice
    if (typeof castSong === 'function') { const _c = castSong; castSong = function () {
      const p = player(), v0 = p ? Number(p.voice) || 0 : 0, hood = wearing('a_p114g_hood'), jar = heldId() === 'p114g_jar';
      if (hood) st.noiseK = 0.5;
      let r; try { r = _c.apply(this, arguments); } finally { st.noiseK = 1; }
      try { if (jar && p) { const spent = v0 - (Number(p.voice) || 0); if (spent > 0) { p.voice += spent / 3; stats.eased++; } } } catch (e) { /* */ }
      return r;
    }; }
    if (typeof addNoise === 'function') { const _n = addNoise; addNoise = function (n) { if (st.mute) return undefined; if (st.noiseK !== 1 && Number(n) > 0) n = Number(n) * st.noiseK; return _n.call(this, n); }; }
    // the Lead-Soled Boots: running is no louder than walking
    // (and each frame's own work rides on it too: js/game.js calls updateNarrow once a frame in play. Wrapping update()
    // itself shifts the timing the deep-sky test's "before" page is sensitive to, so this module never wraps update)
    if (typeof updateNarrow === 'function') { const _u = updateNarrow; updateNarrow = function (dt, moving, running) { if (running && wearing('a_p114g_boots')) running = false; const r = _u.call(this, dt, moving, running); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    // the Ear-Cups: a Drowned Hollow's scream does not give you away
    if (typeof drownedShriek === 'function') { const _s = drownedShriek; drownedShriek = function () { const m = wearing('a_p114g_cups'); if (m) st.mute = true; try { return _s.apply(this, arguments); } finally { st.mute = false; } }; }
    // the Breastplate, the Mantlet, the Apron: harm at the moment it lands
    if (typeof damagePlayer === 'function') { const _d = damagePlayer; damagePlayer = function (dmg, src) {
      try {
        const shot = shotRe.test(String(src || ''));
        if (shot && wearing('a_p114g_mantlet') && st.still >= 0.5 && !(typeof shieldBlocked === 'function' && shieldBlocked())) { stats.stopped++; msg(TX.mantletStop, 'good', 2000); return undefined; }
        if (shot && wearing('a_p114g_plate') && Math.random() < 1 / 3) { stats.glanced++; msg(TX.glance, 'good', 2000); return undefined; }
        if (wearing('a_p114g_apron') && st.still >= 0.5 && Number(dmg) > 1) dmg = Math.max(1, Math.round(Number(dmg) * 2 / 3));
      } catch (e) { warnOnce('hurt', e); }
      return _d.call(this, dmg, src);
    }; }
    // the Crate-Bar: a lock is levered, not picked (never a trap's trigger)
    if (typeof beginLockpick === 'function') { const _b = beginLockpick; beginLockpick = function (target, key, difficulty, onOpen) {
      try {
        if (heldId() === 'p114g_bar' && target && !target.trapType && !target.locked && !G.dead && key && !G.flags[key]) {
          G.flags[key] = true; addNoise(4); try { Audio_.sfx.door(); Audio_.sfx.hit({ metal: true }, { blunt: true }); } catch (e) { /* */ } msg(TX.lever, 'warn', 2600); stats.levers++;
          if (typeof onOpen === 'function') onOpen(); return true;
        }
      } catch (e) { warnOnce('lever', e); }
      return _b.apply(this, arguments);
    }; }
  }

  // ---------------------------------------------------------------- each frame: stillness, the mitten, the chart, the coat, the gifts
  function tick(dt) {
    if (typeof G === 'undefined' || !G || G.state !== 'play' || !G.player || typeof Engine === 'undefined') return;
    const p = G.player, c = Engine.cam;
    if (st.lx != null && Math.hypot(c.x - st.lx, c.y - st.ly) < 0.01) st.still += dt; else st.still = 0;
    st.lx = c.x; st.ly = c.y;
    // the Lead Mitten: the tideline climbs a third slower
    const g = Number(p.glass) || 0;
    if (st.glass != null && g > st.glass && p.glassed && wearing('a_p114g_mitten')) p.glass = st.glass + (g - st.glass) * 2 / 3;
    st.glass = Number(p.glass) || 0;
    // the Chart-Keeper's Oilcloth: where a gravewell lies, on the Edge
    if (wearing('a_p114g_oilcloth') && typeof EDGE114 !== 'undefined' && G.mapId === EDGE114.EDGE) {
      st.wellSaidT -= dt;
      if (st.wellSaidT <= 0) {
        let best = null, bd = 1e9; for (let n = 0; n < (EDGE114.WELLS || []).length; n++) { const w = EDGE114.wellAt(n); const dd = Math.hypot(w[0] - c.x, w[1] - c.y); if (dd < bd) { bd = dd; best = w; } }
        if (best && bd < 5) {
          const a = normAng(Math.atan2(best[1] - c.y, best[0] - c.x) - c.dir), where = Math.abs(a) < 0.6 ? TX.ahead : Math.abs(a) > 2.4 ? TX.behind : a < 0 ? TX.left : TX.right;
          msg(TX.wellNear.replace('{0}', where), 'warn', 2200); st.wellSaidT = 2.5;
        }
      }
    }
    // the Store-Keeper's Coat: whose voice is in a bell
    if (wearing('a_p114g_qmcoat')) for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden || !e.def || !e.def.core || e.def.nobell || !e.name || st.cores.has(e)) continue;
      if (dist2(e.x, e.y, c.x, c.y) < 16) { st.cores.add(e); msg(TX.coreName.replace('{0}', e.name), 'voice', 4500); }
    }
    // the keepers' gifts
    st.giveT -= dt; if (st.giveT > 0) return; st.giveT = 0.5;
    if (!fint('p114g_e') && (fint('p114e_pegs') & 7) === 7 && typeof EDGE114 !== 'undefined' && G.mapId === EDGE114.EDGE) give('edge');
    // (a few seconds after the door is unbarred, so the two are not said at once)
    if (!fint('p114g_r') && fint('p114z_k') === 1 && /^p114_(redoubt|guard|taverns)$/.test(String(G.mapId || ''))) { st.rWait += 0.5; if (st.rWait >= 4) give('redoubt'); } else st.rWait = 0;
  }
  function give(keeper) {
    const pair = pairFor(keeper); if (!pair) return;
    flags()[keeper === 'edge' ? 'p114g_e' : 'p114g_r'] = 1;
    const got = [gainItem('w_' + pair[0]), gainItem(pair[1])];
    stats.given++;
    try { Audio_.sfx.pickup(); } catch (e) { /* */ }
    msg((keeper === 'edge' ? TX.edgeGive : TX.redoubtGive).replace('{0}', got[0]).replace('{1}', got[1]), 'good', 8000);
  }

  // ---------------------------------------------------------------- asked by other modules
  const poleLit = () => heldId() === 'p114g_pole';
  // how much of the Amalgam's white noise reaches you: none in the penal coat, half under the ear-cups
  const burstMul = () => (wearing('a_p114g_penal') ? 0 : wearing('a_p114g_cups') ? 0.5 : 1);

  if (typeof window !== 'undefined') { try { wire(); } catch (e) { warnOnce('wire', e); } }
  return { TX, TEXTS, WEAPON_DEFS, ARMOR_DEFS, BAYONET, PAIRS, CALLINGS, ART, P, grid, pairFor, stats, st, poleLit, burstMul, give, tick, defs };
})();
if (typeof window !== 'undefined') window.GEAR114D = GEAR114D;
if (typeof module !== 'undefined' && module.exports) module.exports = GEAR114D;
