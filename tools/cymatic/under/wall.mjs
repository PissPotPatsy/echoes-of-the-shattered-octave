// THE NINE HUNDRED'S WALL, under Tier Three of Cinderhold (DESIGN227, section 3). What is drawn here is the plan of stair 5 after cutting.
// "nine hundred people on Tier Three died in four seconds of steam" (Book Four, 2416). "Not bodies. Shapes on the ground" (the Library, Four
// Seconds at the Margin). They "walk the shift pattern they died on", and when approached "they attempt to hand you a tool" (Vol II, 501).
// The Wall, its niches, the crew of Number-four head and the knocking off are [PROPOSED]. Scrapper Muty is the bible's (Vol II, 152).
//
// GHASTS: whether the six are to be seen. The owner chose their painting on 29 December 2026, and since then (2.1.0) they walk, each with his
// own tool in his hand (js/slag228.js). With it false the galleries are empty and the shift is HEARD: boots, from the stair to a station and
// back, until that one's tool is hung. The place is whole either way.
const GHASTS = true;

const no = (flag) => ({ flag, is: false }), yes = (flag) => ({ flag, is: true });
const HUNG = [1, 2, 3, 4, 5, 6].map((i) => `hung${i}`);

const rows = `
########################################
######.....#######################.....#
######.....#######################.....#
######.....#######################.....#
#####..#..########################.....#
####..###..#######################.....#
###..#####..#####################...####
#....######.####################...#####
#....######..##################..#######
#....#######..################..########
#....########.###############..#########
#############..#############..##########
##############..###########..###########
###############.##########..############
###############..########..#############
################..######..##############
#################..####..###############
#################..###..################
##################..#..#################
#################.....##################
#################...SX##################
#################....###################
################.....###################
###############...######################
##############...#######################
#...#########...########################
#....#######...##################......#
#.............###################......#
#...##........###################......#
########.......##################......#
########.........################......#
########..######...##############......#
#######..#########...############......#
######..############...##########......#
#......###############...#.....###..####
#.....##################.......##..#####
#.....####################.....#..######
#.....####################.......#######
#.....#######################....#######
########################################
`.trim();

// rough basalt, uncut, in the places where nobody hung anything: the stair foot, the masons' yard, the head of Number-four
const rough = (x, y) => (x >= 15 && x <= 23 && y >= 18 && y <= 24) || (x >= 7 && x <= 17 && y >= 26 && y <= 32) || (x >= 32 && y >= 25 && y <= 34);
const drawn = rows.split('\n').map((r, y) => [...r].map((c, x) => (c === '#' && rough(x, y) ? 'b' : c)).join(''));

// the crew: the tool, whose it was, where it is left, what is cut over the hook, and what is said when it is hung; his round, from his station
// to the mouth of the stair foot, where he sits when it is over, and what is seen of the tool as he holds it out
const CREW = [
  { name: 'Long square key', at: [8.6, 2.5], label: 'A long square key', desc: 'It opens steam, not doors.', who: 'Ottmar Reuter', hook: [33.62, 26.32], round: [[8.6, 2.5], [18.5, 17.5]], rest: { at: [33.62, 26.5], face: 90 },
    held: 'An iron key as long as your forearm, square at the end. The grip is worn to one hand.',
    look: 'An iron key as long as your forearm, square at the end, lying on the floor by itself. The grip is worn to one hand. It is warm.',
    cut: 'OTTMAR REUTER. A bare hook. Under the name, in another hand: He never took her past the mark till they told him to.',
    up: 'The key goes up, and stays. Somewhere behind you a pair of boots stops.', after: 'OTTMAR REUTER. The key is on its hook. He never took her past the mark till they told him to.',
    niche: ['p227_niche1', 6.6, 1.32, 'HILDE KRANZ. A thimble. She was only there to bring his dinner.'] },
  { name: 'Brass rule', at: [1.36, 9.5], label: 'A brass rule', desc: 'For reading a glass. Past the red, you shout.', who: 'Trude Lenz', hook: [34.7, 26.32], round: [[2.5, 8.5], [18.5, 17.5]], rest: { at: [34.7, 26.5], face: 90 },
    held: 'A brass rule no longer than a finger, with one notch filed near the top and painted red.',
    look: 'A brass rule no longer than a finger, with one notch filed near the top and painted red. It is on a ledge at the height of an eye. It is warm.',
    cut: 'TRUDE LENZ. A bare hook. Under it: Her eyes were going. She could tell you the pressure from the sound.',
    up: 'The rule goes up. It turns once, and settles with the red to the wall.', after: 'TRUDE LENZ. The rule is on its hook. Her eyes were going. She could tell you the pressure from the sound.',
    niche: ['p227_niche2', 1.32, 8.4, 'Three hooks, one name: BAUMANN, BAUMANN, BAUMANN.'] },
  { name: 'Packing-hook', at: [36.5, 3.5], label: 'A flat-tipped hook', desc: 'For pushing packing into a joint that wants to leak.', who: 'Volker Brandt', hook: [35.78, 26.32], round: [[36.5, 3.5], [22.5, 17.5]], rest: { at: [35.78, 26.5], face: 90 },
    held: 'A hook with a flat tip, greasy with tallow, and a twist of rope still in it.',
    look: 'A hook with a flat tip, greasy with tallow, and a twist of rope still in it. It is warm.',
    cut: 'VOLKER BRANDT. A bare hook. Cut deep, by somebody who broke the chisel doing it: IT WAS NOT HIS SEALS.',
    up: 'The hook goes up. The twist of rope in it uncurls, slowly, like a hand.', after: 'VOLKER BRANDT. The packing-hook is up. Cut deep under the name: IT WAS NOT HIS SEALS.',
    niche: ['p227_niche3', 34.6, 1.32, 'A tin whistle. Nobody has blown it.'] },
  { name: 'Long-spouted can', at: [11.5, 29.4], label: 'A long-spouted can', desc: 'Half full. Somebody meant to finish the round.', who: 'Jutta Hartwig', hook: [36.86, 26.32], round: [[11.5, 29.4], [15.5, 23.5]], rest: { at: [36.86, 26.5], face: 90 },
    held: 'A can with a spout like a heron\'s neck. It is carried with the spout down, so that nobody should walk into it.',
    look: 'A can with a spout like a heron\'s neck, set down with the spout to the wall, so that nobody should trip. It is warm.',
    cut: 'JUTTA HARTWIG. A bare hook. The stone below it is dark, and shines, as if somebody had wiped her hands there every day for years.',
    up: 'The can goes up, spout to the wall.', after: 'JUTTA HARTWIG. The can is up, spout to the wall. The stone below it is dark, and shines.',
    niche: ['p227_niche4', 8.32, 29.5, 'A cup with no handle. On the stone: HE LIKED THIS ONE.'] },
  { name: 'Chain-hook', at: [3.5, 36.4], label: 'A hook on two links', desc: 'It has lifted things a good deal heavier than you.', who: 'Konrad Wenzel', hook: [37.94, 26.32], round: [[3.5, 36.4], [15.5, 23.5]], rest: { at: [37.94, 26.5], face: 90 },
    held: 'An iron hook on two links, too heavy to carry far. The links are still swinging.',
    look: 'An iron hook on two links, too heavy to carry far. It is warm, and the links are still swinging.',
    cut: 'KONRAD WENZEL. A bare hook, thicker than the others. They have set it in lead.',
    up: 'It takes both arms. The lead holds.', after: 'KONRAD WENZEL. The great hook hangs from the lead, and the lead holds.',
    niche: ['p227_niche5', 5.66, 36.5, 'A blank stone. They knew there was one more, and not who.'] },
  { name: 'Tin dipper', at: [28.4, 36], label: 'A tin dipper on a strap', desc: 'One mouthful each, and none for yourself till the end of the row.', who: 'Liesl Ulrich', hook: [38.66, 27.6], round: [[28.4, 36], [15.5, 23.5]], rest: { at: [38.5, 27.6], face: 180 },
    held: 'A tin dipper, its strap taken up to the last hole for somebody small. There is a mouthful left in it.',
    look: 'A tin dipper, its strap taken up to the last hole for somebody small. It is warm. There is a mouthful left in it.',
    cut: 'LIESL ULRICH. A bare hook, set low. Nineteen. Somebody has left her a cup.',
    up: 'The dipper goes up, level, so as not to spill.', after: 'LIESL ULRICH. The dipper hangs level. Nineteen. Somebody has left her a cup.',
    niche: ['p227_niche6', 26.6, 34.32, 'A pair of spectacles, folded.'] },
];
const NO = 'It hangs there a moment. Then it is back in your hand, handle first.';

const things = [], hooks = [], tools = [];
CREW.forEach((c, i) => {
  const n = i + 1;
  if (GHASTS) things.push({ kind: 'enemy', type: 'slagghast', id: `g${n}`, x: c.round[0][0], y: c.round[0][1], if: no('off'), round: c.round, gift: `t${n}`, look: `${c.held} It is held out to you.`, rest: { ...c.rest, if: yes(`hung${n}`) } });
  else things.push({ kind: 'prop', id: `tool${n}`, sprite: `p227_tool${n}`, x: c.at[0], y: c.at[1], label: c.label, look: c.look, solid: false, if: no(`have${n}`) });
  const [sp, x, y, text] = c.niche;
  things.push({ kind: 'prop', id: `niche${n}`, sprite: sp, x, y, label: 'A niche', look: text, solid: false, ...(GHASTS ? {} : { voice: { kind: 'steps', level: 0.8, reach: 12, if: no(`hung${n}`) } }) });
  things.push({ kind: 'prop', id: `hook${n}`, sprite: `p227_hook${n}`, x: c.hook[0], y: c.hook[1], label: 'A name, and a hook', look: c.cut, solid: false, if: no(`hung${n}`) });
  things.push({ kind: 'prop', id: `hook${n}x`, sprite: `p227_hung${n}`, x: c.hook[0], y: c.hook[1], label: c.who, look: c.after, solid: false, if: yes(`hung${n}`) });
  tools.push({ id: `take${n}`, when: GHASTS ? { type: 'pickup', modItem: `t${n}` } : { type: 'use', thing: `tool${n}` }, once: true, then: [...(GHASTS ? [] : [{ do: 'say', text: c.look }, { do: 'give', modItem: `t${n}` }]), { do: 'setFlag', flag: `have${n}` }] });
  if (GHASTS) tools.push({ id: `down${n}`, when: { type: 'slain', foe: `g${n}` }, once: true, then: [{ do: 'setFlag', flag: 'm_killed' }, ...(n === 1 ? [{ do: 'setFlag', flag: 'k1' }] : [])] });
  // the hook: the name, and what you carry. The right one stays up; a wrong one will not
  hooks.push({ id: `hook${n}`, when: { type: 'use', thing: `hook${n}` }, once: false, if: no(`hung${n}`), then: [{ do: 'ask', text: `${c.cut} What do you hang here?`, options: [
    ...CREW.flatMap((o, j) => { const at = [yes(`have${j + 1}`), no(`hung${j + 1}`)], a = { text: `The ${o.name.toLowerCase()}.`, say: j === i ? c.up : NO, ...(j === i ? { flag: `hung${n}` } : {}), if: { all: at } };
      return GHASTS && n === 1 && j === 0 ? [{ ...a, if: { all: [...at, no('k1')] } }, { ...a, say: 'The key goes up, and stays.', if: { all: [...at, yes('k1')] } }] : [a]; }), { text: 'Nothing yet.' }] }] });
  hooks.push({ id: `up${n}`, when: { type: 'state' }, once: true, if: yes(`hung${n}`), then: [{ do: 'take', modItem: `t${n}` }] });
});

const ASKS = [
  { text: 'What is this place?', say: 'The Wall. Nine hundred niches, one each. Nothing to put in them, see. Not bodies. So the mothers hung up what there was. A glove. A cup. We cut it out of the tier and faced it with slag off the Margin, because that was where they were. My mistake, that. The shift came with the slag.' },
  { text: 'The shift?', say: GHASTS ? 'You will see them. Black, and red in the cracks, and all with the one face, the way the slag took it. I know them by what they carry. One of them will hold a tool out to you. Take it. That is all they want. Do not stand in the road, and do not walk off and leave one holding it. You would not do it to a man.'
    : 'Boots. On the four. They go out to where they worked, and they come back. There is never anybody. But follow a pair to the end, and there is a tool put down there, and it is warm.' },
  { text: 'What needs doing?', say: 'Number-four head. My crew. Six of them. Their hooks are down at the far end and there is nothing on them, because whatever I hang up has gone back to work by morning. Read the tally. Hang up what is theirs. Then knock them off. Nobody ever knocked them off.' },
  { text: 'Will you not come?', say: 'You cannot talk down there. I tried.' },
];
const wax = (x, y, s, said) => ({ kind: 'prop', sprite: 'p227_wax', x, y, scale: s, glow: 0.3, solid: false, label: 'Candle-ends', ...(said ? { look: 'Candle-ends, pressed into a lump by the wall. Somebody has been along here with a taper.' } : {}) });
// what a thing is called that has no more to say (the game's own word for one is "Something.", and its lamps are the Reach's)
const PLAIN = { p_crate: 'A crate', p_barrel: 'A barrel', p52_slag: 'Slag', p227_cups: 'Cups, turned down', p227_roll: 'A bedroll', p227_fare: 'Bread, and a knife', p227_salt: 'Bales, under a sheet', bed: 'Straw and coats', table: 'A table' };
const lamp = (x, y) => ({ kind: 'prop', sprite: 'lamp', x, y, label: 'An oil lamp' }), dress = (sprite, x, y, scale, label, look) => ({ kind: 'prop', sprite, x, y, ...(scale ? { scale } : {}), ...(label ? { label, look } : PLAIN[sprite] ? { label: PLAIN[sprite] } : {}), solid: false });

export default {
  plan: ['cinderhold', 'c5'],
  key: { '#': 'p227_niches', b: 't_p227_basalt' },
  rows: drawn,
  map: {
    id: 'wall', name: 'The Nine Hundred\'s Wall', floor: 't_stone', ceil: 'c_rock', ambient: 0.25, fog: 11, music: 'dungeon', startDir: 180,
    wallWords: [
      { wall: 'p227_niches', text: 'Niches, three deep, as far as the lamp goes. A glove. A cup. A boot. No bones. There was nothing to put in them.' },
      { wall: 't_p227_basalt', text: 'Black basalt, cut out of the tier in columns. It is what will stand four seconds of steam.' }],
    entities: [
      { kind: 'npc', npc: 'muty', x: 17.6, y: 21.6, face: 0, if: no('m_done') }, { kind: 'npc', npc: 'muty_quiet', x: 17.6, y: 21.6, face: 0, if: yes('m_done') },
      { kind: 'prop', id: 'tally', sprite: 'p227_tally', x: 17.3, y: 19.5, label: 'The tally of Number-four head', solid: false, if: no('off') }, { kind: 'prop', id: 'tallyx', sprite: 'p227_tally2', x: 17.3, y: 19.5, label: 'The tally of Number-four head', solid: false, if: yes('off') },
      { kind: 'prop', id: 'beat', sprite: 'p52_slag', x: 19.5, y: 22.5, scale: 0.5, solid: false, label: 'Slag', look: 'Slag off the Margin, let in along the foot of the wall. When the hammer falls it ticks, as a stove does.', voice: { kind: 'beat', level: 0.6, reach: 'map' } },
      lamp(20.5, 22.45), wax(17.25, 20.1, 0.7), dress('p227_breadbasket', 16.5, 22.5, 0.8, 'A basket', 'A basket of odd gloves, and on top of them a cloth with half a loaf in it. He has not touched the loaf.'),
      ...things,
      // the head of Number-four
      { kind: 'prop', id: 'seventh', sprite: 'p227_gloves', x: 38.66, y: 28.9, label: 'The seventh hook', solid: false, look: 'MUTY. Cut as deep as the others. There is a pair of gloves on the hook. They cut the whole crew before anybody had counted the living, and nobody has liked to say so to him.', if: no('gloves') },
      { kind: 'prop', id: 'seventhx', sprite: 'p227_hook7', x: 38.66, y: 28.9, label: 'The seventh hook', solid: false, look: 'MUTY. The hook is bare. That is as it should be.', if: yes('gloves') },
      { kind: 'prop', id: 'rail', sprite: 'p227_rail', x: 38.2, y: 31.6, label: 'The pipe-rail', solid: false, look: 'A pipe-rail, worn bright in one place, at the height of a hand. A shift is knocked off here. There are still bare hooks on the wall.', if: no('off') },
      { kind: 'prop', id: 'railx', sprite: 'p227_rail', x: 38.2, y: 31.6, label: 'The pipe-rail', solid: false, look: 'A pipe-rail, worn bright in one place, at the height of a hand. It is only iron now.', if: yes('off') },
      lamp(33.5, 28.4), lamp(38.4, 32.6), wax(34.2, 26.4, 0.5), wax(36.3, 26.4, 0.6), wax(38.4, 26.6, 0.5), wax(38.6, 28.3, 0.45), dress('p227_cups', 33.32, 30, 1.2, 'Seven cups', 'Seven cups on a shelf. Six are turned down.'), dress('p227_bench', 35.7, 29.7, 0.9, 'The crew\'s bench', 'The crew\'s bench. Somebody has gone on mending the handles, one after another, and leaning them against the wall.'), dress('p_barrel', 33.5, 30.6, 0.65), dress('p9p_boots', 34.9, 32.5, 0.42, 'A pair of boots', 'A pair of boots, laced, and set side by side with the toes to the wall. The soles are warm.'),
      // the north-west gallery, and its west end
      { kind: 'prop', id: 'wax', sprite: 'p227_wax', x: 9.6, y: 1.6, scale: 1.2, glow: 0.3, label: 'A lump of candle-ends', solid: false, look: 'Candle-ends, pressed together into one lump as big as a calf. It has been lit at one corner, lately.' },
      lamp(10.5, 1.4), wax(4.5, 10.5, 0.8, true), lamp(1.45, 7.45), dress('p9p_boots', 3.4, 10.4, 0.36, 'A pair of boots', 'Small boots, resoled twice. Under one lace is a folded paper with a number on it: 611.'),
      // the north-east gallery: the mothers
      { kind: 'prop', id: 'mothers', sprite: 'p227_breadbasket', x: 37.6, y: 2, label: 'A basket of gloves', solid: false, look: 'A basket of gloves, all of them left hands. A note: IF IT IS HIS, HANG IT UP. NO NEED TO SAY.' },
      { kind: 'item', item: 'honey', x: 36.9, y: 1.5 }, lamp(38.4, 4.5), wax(38.3, 1.4, 0.8), dress('p9p_pew', 35.2, 5.3, 0.6, 'A bench', 'A bench out of somebody\'s kitchen. The mothers take it in turns.'),
      // the masons' yard, and the west end
      { kind: 'prop', id: 'bench', sprite: 'p227_bench', x: 9.4, y: 27.5, label: 'A mason\'s bench', solid: false, look: 'A mason\'s bench. The last chisel is where it was put down. There was nobody else to cut.' },
      { kind: 'prop', id: 'slagtip', sprite: 'p52_slag', x: 13.3, y: 30.4, label: 'A tip of slag', solid: false, look: 'Slag off the Margin, barrowed in to face the wall with. It has had two years to go cold.' },
      dress('p_cart_broken', 15.3, 30.3, 0.7, 'A barrow', 'A barrow with one handle gone. They finished the wall by carrying.'), dress('p_crate', 8.5, 28.5, 0.6), dress('p52_slag', 10.4, 30.6, 0.8), lamp(12.6, 27.4), wax(8.4, 27.4, 0.6), wax(14.6, 30.5, 0.6), { kind: 'item', item: 'tonic', x: 10.2, y: 28.4 },
      { kind: 'prop', id: 'form', sprite: 'p227_form', x: 2, y: 26.4, label: 'A printed form', solid: false, look: 'A printed form for the widows, pasted to the stone. Next of kin. Number of the head. Hours worked. Cause: SEAL FAILURE. That line was printed with the rest, before anybody had looked at a seal.' },
      lamp(1.5, 28.4), dress('p9p_pew', 3.4, 25.4, 0.6, 'A bench', 'A bench under the form, for reading it sitting down.'), wax(1.4, 25.4, 0.7),
      // the south-west gallery
      { kind: 'prop', id: 'count', sprite: 'p227_count', x: 1.32, y: 37.5, label: 'A count, in chalk', solid: false, look: 'Somebody has counted the niches in chalk, in fives, the whole length of the gallery. Nine hundred. Then, after a gap, one more.' },
      lamp(1.6, 34.6), wax(4.4, 38.4, 0.9), dress('p9p_boots', 2.6, 38.5, 0.42, 'A pair of boots', 'Two boots, and not a pair. Somebody did not know, and brought both.'),
      // the south-east gallery
      lamp(30.4, 34.5), wax(26.5, 37.4, 0.9), dress('p_barrel', 30.4, 38.4, 0.65, 'A water-barrel', 'A water-barrel, full, with a clean cloth over it. She used to carry from this.'), dress('p9p_kettle', 31.6, 38.3, 0.35, 'A kettle', 'A kettle, and one cup. Whoever minds this end sits here.'),
      // candle-ends in the long passages: somebody goes along them with a taper
      wax(14.5, 12.4, 0.55), wax(17.45, 15.4, 0.6, true), wax(27.6, 13.4, 0.55), wax(23.6, 17.4, 0.6), wax(32.6, 8.4, 0.6), wax(19.5, 32.4, 0.6, true), wax(24.5, 34.6, 0.6), wax(8.6, 31.5, 0.6), wax(34.4, 34.6, 0.6),
    ],
  },
  npcs: [
    { id: 'muty', name: 'Scrapper Muty', sprite: 'p227_muty', portrait: 'townsman', own: true, greet: 'Still standing! Who is that? Good. Say something. Go on.' },
    { id: 'muty_quiet', name: 'Scrapper Muty', sprite: 'p227_muty', portrait: 'townsman', own: true, greet: 'He nods, and does not say anything. He will be as loud as ever tomorrow. Today he is quiet.' },
  ],
  items: [
    ...CREW.map((c, i) => ({ id: `t${i + 1}`, name: c.name, desc: c.desc, kind: 'key', sprite: 'gear' })),
    { id: 'gloves', name: 'Muty\'s gloves', desc: 'Thick, scorched, and two years clean.', kind: 'key', sprite: 'loot' },
  ],
  quests: [
    { id: 'muty', title: 'The day shift', rules: [
      { id: 'again', when: { type: 'talk', npc: 'muty' }, once: false, if: { all: [yes('m_met'), ...HUNG.map(no)] }, then: [{ do: 'ask', text: 'Still standing! Who is that? Good. Say something. Go on.', options: ASKS }] },
      { id: 'met', when: { type: 'talk', npc: 'muty' }, once: true, then: [{ do: 'journal', text: 'Tier Three of Cinderhold cut a wall for the nine hundred who died at the Margin in 417. There was nothing to put in it. Something still walks the shift.' }, { do: 'setFlag', flag: 'm_met' }, { do: 'say', text: 'Still standing! Who is that? Good. Say something. Go on.' },
        { do: 'ask', text: 'You want to know about the whistle. F-sharp. When you hear it you have four seconds, and the only thing that will stand four seconds of it is basalt, and I was next to basalt. That is all. That is the whole of it. I was next to it.', options: ASKS }] },
      { id: 'some', when: { type: 'talk', npc: 'muty' }, once: false, if: { all: [no('off')], atLeast: { n: 1, of: HUNG } }, then: [{ do: 'ask', text: 'How many? No. Do not tell me. Tell me about something else. What is the weather, where you are from? Is there a lot of it?', options: ASKS }] },
      ...(GHASTS ? [{ id: 'killed', when: { type: 'talk', npc: 'muty' }, once: true, if: yes('m_killed'), then: [{ do: 'say', text: 'I heard that. That was Ottmar, or it was Konrad. They only had it out to you. Never mind. You were not to know.' }] }] : []),
      { id: 'stopped', when: { type: 'talk', npc: 'muty' }, once: false, if: { all: [yes('off'), no('gloves')] }, then: [{ do: 'say', text: 'It has stopped. The boots. What did you do? Do not stop talking. Was there anything on the seventh?' }] },
      { id: 'brought', when: { type: 'talk', npc: 'muty' }, once: false, if: { all: [yes('gloves'), no('given')] }, then: [{ do: 'ask', text: 'What have you got there? Where did you. Those are.', options: [{ text: 'Give him the gloves.', say: 'He puts them on. He opens his mouth, and nothing comes out of it. The hammer falls. One. Two. Three. You can see him listening for the whistle. Four.', flag: 'given' }] }] },
      { id: 'given', when: { type: 'state' }, once: true, if: yes('given'), then: [{ do: 'take', modItem: 'gloves' }, { do: 'say', text: 'Huh, says Muty, quite low. It is not there. I thought it would be there.' }, { do: 'say', text: 'Crew\'s tin. Seven of us put in. You have it. I am knocking off.' }, { do: 'gold', amount: 17 }, { do: 'journal', text: 'Muty has his gloves back. He stopped talking, for a while.' }, { do: 'setFlag', flag: 'm_done' }] },
    ] },
    { id: 'tools', title: 'What the shift puts down', rules: tools },
    { id: 'hooks', title: 'The hooks of Number-four head', rules: hooks },
    { id: 'rail', title: 'Knocking off', rules: [
      { id: 'tally', when: { type: 'use', thing: 'tally' }, once: false, then: [{ do: 'card', title: 'Number-four head, day shift', lines: ['Reuter, driver. Lenz, needle. Brandt, seals. Hartwig, oil. Wenzel, chain. Ulrich, water. Muty, scrap.', 'On at six, the tenth day. There is a second column, for the hour they came off. It is empty all the way down.'] }] },
      { id: 'tallyx', when: { type: 'use', thing: 'tallyx' }, once: false, then: [{ do: 'card', title: 'Number-four head, day shift', lines: ['Reuter, driver. Lenz, needle. Brandt, seals. Hartwig, oil. Wenzel, chain. Ulrich, water. Muty, scrap.', 'On at six, the tenth day. In the second column there is a stroke now, against every one of them. The chalk is fresh.'] }] },
      { id: 'knock', when: { type: 'use', thing: 'rail' }, once: false, if: { all: [...HUNG.map(yes), no('off')] }, then: [{ do: 'act', seconds: 16, lines: ['One.', 'Two.', 'Three.', 'Four.'], flag: 'off', broken: 'You let go of the rail, and the count goes on without you.' }] },
      { id: 'six', when: { type: 'state' }, once: true, if: { all: [...HUNG.map(yes), no('off')] }, then: [{ do: 'say', text: 'Six up. Along the wall is a pipe-rail, worn bright at the height of a hand. That is where a shift is knocked off. Stand still for the count.' }] },
      { id: 'off', when: { type: 'state' }, once: true, if: yes('off'), then: [{ do: 'card', title: 'Knocked off', lines: ['Four on the rail. It goes down the iron to the end of the gallery, and it comes back.', 'Then the boots. All of them, the whole nine hundred. And they are going home.'] }, { do: 'journal', text: 'I knocked off the day shift. Two years late.' }] },
      { id: 'gloves', when: { type: 'use', thing: 'seventh' }, once: false, if: { all: [yes('off'), no('gloves')] }, then: [{ do: 'ask', text: 'MUTY. Cut as deep as the others. There is a pair of gloves on the hook. They cut the whole crew before anybody had counted the living, and nobody has liked to say so to him. Take the gloves down?', options: [{ text: 'Yes.', flag: 'gloves' }, { text: 'Leave them.' }] }] },
      { id: 'have', when: { type: 'state' }, once: true, if: yes('gloves'), then: [{ do: 'give', modItem: 'gloves' }] },
    ] },
  ],
};
