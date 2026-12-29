// THE SAND-WAY, the old caravan road out from under the dome of Sandglass Bazaar (DESIGN227, section 5). The plan of shaft 2 after cutting.
// The Erg is "sand that held pitch, grain against grain, so that a dune moving in the wind chorded, and a sandstorm was a scream in a key", and
// the dome was built "to break the sand's voice before it drove the city mad" (Book Four, 2722). Under the rim nothing breaks it. "locals can name
// the key and tell you how bad it will be" (Vol II, 239). Their greeting is 'For how long?', and "every term must have a term" (Book Four, 2828).
// The road, its lees, Soraya and Behram al-Harith are [PROPOSED]. The sand's own lines (A fifth. A fourth. A tritone.) are in js/air227.js.
//
// THE NUMBERS, and why they are not the design's (all in the noise bar's own units: hounds come over 7, a walk is 2.4, a run 4.2, standing 1).
// The road is walked in twenty seconds, so at the design's 24 seconds a swell is met once on a walk straight out; but nobody walks straight out, and at 16 a player had no quiet (29 Dec, the player's report).
// It is every 23 (20 after the way-bill), its chord ten seconds long, and the first tritone is
// the third swell. The air is 0 to 3 at the far end, not 4.5, and a fifth adds 0.5 and a fourth 1.2: with 4.5, 1 and 2.5 a man who did exactly
// as Soraya told him stood over 7 on a fifth, and the keys meant nothing. A tritone still adds 6: in the open at the end of the road it is 10.
// The danger is 0.2 where the drains have 0.6: a fight with one hound takes the bar to 10 for four seconds, and at 0.6 each fight called the next (29 Dec, played three times, dead three times).
// And there is a seventh lee, at the turning itself, behind the bales: where he waited.
const no = (flag) => ({ flag, is: false }), yes = (flag) => ({ flag, is: true }), all = (...a) => ({ all: a });

const rows = `
########################################
###############################......X##
###############################....S.###
###############################......###
##############################.......###
#############################.....######
############################.....#######
#########################..#.....#######
#########################.......########
##########################.....#########
#########################.....##########
########################.....###########
#######################......###########
#######################.......##########
######################.....#..##########
#####################.....##############
####################.....###############
#################........###############
#################.......################
##################.....#################
#################.....##################
################.....###################
###############........#################
##############......#..#################
##############.....#####################
##########..#.....######################
##########.......#######################
###########.....########################
##########.....#########################
#########......#########################
#########.......########################
########.....#..########################
#######.....############################
#..........#############################
#..........#############################
#.........##############################
#........###############################
#........###############################
#........###############################
########################################
`.trim();

// built stone at the city end; past that, the road is cut in the rock the sand made
const built = (x, y) => y <= 5 && x >= 28;
const drawn = rows.split('\n').map((r, y) => [...r].map((c, x) => (c === '#' && built(x, y) ? 'c' : c)).join(''));

const KEYS = [
  { text: 'What keys?', say: 'The sand\'s. The dome breaks its voice for the city. Out here nothing does. First it tunes: one low note, and sand runs from the roof. Then the chord. A fifth, walk. A fourth, walk quickly. A tritone, get into a lee and stay there. My father could name it from the first grain.' },
  { text: 'What is a lee?', say: 'A place cut back into the wall, with a white post by it. There are six before the turning. Stand in one and the chord goes past you. Stand in the road, and you will be louder than you have ever been, and it will not be you making the noise.' },
  { text: 'Who are you waiting for?', say: 'My brother Behram took the last string out, in the autumn of 413. Twelve bales of salt. He was to turn at the mouth and come back. They closed the road that night. The term for a brother is two hundred days. I kept them.', flag: 'sa_asked' },
  { text: 'That was six years ago.', say: 'You are asking whether I am overdue. Everyone here is too polite to ask. Yes.', if: yes('sa_asked') },
];
// what a thing is called that has no more to say (the game's own word for one is "Something.", and its lamps are the Reach's)
const PLAIN = { p_crate: 'A crate', p_barrel: 'A barrel', p52_slag: 'Slag', p227_cups: 'Cups, turned down', p227_roll: 'A bedroll', p227_fare: 'Bread, and a knife', p227_salt: 'Bales, under a sheet', bed: 'Straw and coats', table: 'A table' };
const lamp = (x, y) => ({ kind: 'prop', sprite: 'lamp', x, y, label: 'A road-lamp' }), dress = (sprite, x, y, scale, label, look) => ({ kind: 'prop', sprite, x, y, ...(scale ? { scale } : {}), ...(label ? { label, look } : PLAIN[sprite] ? { label: PLAIN[sprite] } : {}), solid: false });
const thing = (id, sprite, x, y, label, look, o) => ({ kind: 'prop', id, sprite, x, y, label, look, solid: false, ...o });
const TOLD = { atLeast: { n: 1, of: ['told_b', 'told_s'] } };

export default {
  plan: ['sandglass_bazaar', 'd2'],
  key: { '#': 't_p227_sandrock', c: 't_cobble' },
  rows: drawn,
  map: {
    id: 'sandway', name: 'The sand-way', floor: 't_p227_sand', ceil: 'c_rock', ambient: 0.5, fog: 18, music: 'dungeon', startDir: 90, danger: 0.2,
    floor2: { tex: 't_flag', rects: [[30, 1, 37, 4]] },
    air: { from: [35.5, 2.5], to: [4, 35.5], low: 0, high: 3 },
    swell: { every: 23, warn: 3, lasts: 10, order: ['fifth', 'fourth', 'tritone', 'fifth', 'tritone', 'fourth', 'fifth', 'tritone'],
      lees: [[25, 7, 26, 8], [28, 13, 29, 14], [17, 17, 18, 18], [21, 22, 22, 23], [10, 25, 11, 26], [14, 30, 15, 31], [1, 35, 2, 37]], then: { if: yes('bill'), every: 20 } },
    wallWords: [
      { wall: 't_p227_sandrock', text: 'The Erg, gone to stone in layers. It is worn smooth at the height of a cart, both sides, all the way down.' },
      { wall: 't_cobble', text: 'City work. They built this end to be looked at, when there was a toll on it.' }],
    entities: [
      // the road-head
      { kind: 'npc', npc: 'soraya', x: 33.4, y: 1.7, face: 90, if: no('sa_done') }, { kind: 'npc', npc: 'soraya_after', x: 33.4, y: 1.7, face: 90, if: yes('sa_done') },
      thing('brazier', 'p227_brazier', 32.3, 2.8, 'A brazier', 'A brazier in a ring of stones, and a pan of coffee grounds. She has been here long enough to have a place for the spoon.', { glow: 0.3 }),
      thing('board', 'p227_board', 31.5, 4.5, 'The Houses\' board', 'ROAD CLOSED BY THE HOUSES, 413. TERM: NONE GIVEN. Somebody has underlined the last two words, the way you would underline a mistake in spelling.', { if: no('sa_done') }),
      thing('board2', 'p227_board2', 31.5, 4.5, 'The Houses\' board', 'ROAD CLOSED BY THE HOUSES, 413. TERM: OPEN-ENDED. S. AL-HARITH.', { if: yes('sa_done') }),
      lamp(36.4, 4.6), lamp(29.4, 6.4), dress('p227_place', 34.3, 1.5, 0.9, 'A folded blanket', 'A camel-blanket, folded, with the dent of one person in it.'), dress('p_barrel', 36.5, 3.5, 0.65, 'A water-butt', 'A water-butt for the strings, dry. The dipper is still on its chain.'), dress('p_crate', 35.6, 4.6, 0.6), dress('p_crate', 30.5, 4.5, 0.65, 'Toll-crates', 'Toll-crates, with the seals of four Houses on them, and nothing in them but the seals.'),
      { kind: 'item', item: 'tonic', x: 17.5, y: 18.5 }, { kind: 'item', item: 'pellets', x: 14.6, y: 31.4 },
      // lee one: wool
      thing('wool', 'p227_bales', 25.5, 7.35, 'Wool bales', 'Wool bales, packed to the roof, with the dent of a man in them. Put your head in, and the road goes quiet.', { scale: 0.95 }), thing('pot', 'p9p_kettle', 26.6, 7.7, 'A coffee pot', 'A coffee pot. The grounds are still in it, as dry as the sand.', { scale: 0.35 }),
      // lee two: the drivers' chalk
      thing('chalk', 'p227_chalk', 29.55, 13.4, 'Chalk marks', 'Chalk, at the height of a driver on his cart. Two strokes wide apart: WALK. Two strokes closer: WALK FAST. Two strokes closer still, and no word, only a man with his arms round his head.', { glow: 0.3 }), dress('p227_place', 28.5, 13.5, 0.8, 'A driver\'s seat-pad', 'A driver\'s seat-pad, left where the next man would want it.'),
      // lee three: a bell nobody may ring
      thing('bell', 'p227_camelbell', 17.4, 17.5, 'A camel-bell', 'A camel-bell with its tongue tied up in rag. The sand has worn the rag to a thread.'), dress('p227_roll', 18.4, 17.4, 0, 'Harness', 'A pack-saddle, stood on its end the way you leave one you are coming back to.'),
      // lee four: the silica
      thing('silica', 'p227_silica', 22.4, 22.5, 'A singing stone', 'A stone the size of an egg, and it is singing: the roof\'s own note, thin, and a little late. It would fetch something in the Bazaar. It would also be heard.', { glow: 0.5, voice: { kind: 'hum', hz: [98, 392], level: 0.25, reach: 5 }, if: no('silica') }), dress('p227_bales', 21.4, 22.2, 0.5, 'One bale of wool', 'One bale of wool, cut open. Somebody has taken an armful out of the middle.'),
      // lee five is no lee now
      thing('nest', 'p227_ring', 10.6, 25.5, 'A ring of wool', 'This was a lee. The wool has been dragged into a ring and trodden flat. No sound comes off it at all.'),
      // lee six: he waited
      thing('coat', 'p227_coat', 15.4, 30.45, 'A driver\'s coat', 'A driver\'s coat, folded, on a ledge, with the collar turned in to keep the sand out.'), dress('p227_scratches', 14.45, 30.3, 1, 'Scratches', 'Scratches in the rock, in rows, one for each tritone he sat out here. They start neat. They stay neat. There are four hundred and eleven.'),
      // she has been as far as the third lee, and left a light in each
      ...[[26.6, 8.6], [28.4, 14.55], [18.4, 18.6]].map(([x, y]) => dress('p227_wax', x, y, 0.5, 'Candle-ends', 'Candle-ends, a night old. Somebody comes this far, and sits, and goes back.')),
      // the lee-stones, one at each mouth, for finding in a hurry
      ...[[27.35, 8.25, 'One notch: the first lee.'], [27.4, 13.75, 'Two notches: the second lee.'], [19.35, 17.3, 'Three notches: the third lee.'], [20.4, 22.75, 'Four notches: the fourth lee.'], [13.45, 30.75, 'Six notches: the last lee before the turning.']].map(([x, y, n]) => dress('p227_marker', x, y, 1, 'A lee-stone', `A post, limewashed at the top, so that a driver can find it in a hurry. ${n}`)),
      dress('p227_marker', 12.45, 26.25, 0.45, 'A broken lee-stone', 'A post, snapped off short. There were five notches in it. Something has been scratching its back on what is left.'),
      // on the road
      thing('cart', 'p_cart_broken', 20.4, 19.3, 'A salt-cart', 'A salt-cart with its axle gone. They took the salt off and left the cart. So there was still somebody who thought the salt was worth it.'),
      dress('p_barrel', 32.4, 7.3, 0.6, 'A driver\'s cask', 'A cask on its side. The bung is out, and the sand has gone in.'), dress('p_crate', 25.5, 11.4, 0.7, 'A lost crate', 'A crate, half under. The road takes them slowly, from the bottom.'), dress('p9p_boots', 23.4, 13.6, 0.42, 'A pair of boots', 'A driver\'s boots, worn through at the same place on both.'), dress('p227_camel', 23.5, 17.6, 1, 'A camel', 'What is left of a camel. Its halter has been taken off, and hung on the wall.'), dress('p227_place', 15.5, 23.5, 0.8, 'A saddle-cloth', 'A saddle-cloth. The colours have been blown out of it.'), dress('p_crate', 12.5, 28.4, 0.6), dress('p_barrel', 9.4, 30.4, 0.6),
      // the turning
      thing('salt', 'p227_salt', 1.9, 36.3, 'Bales, under a sheet', 'Twelve bales of salt, stacked square, and sheeted, and the sheet tied. The road is quiet behind them. He meant to come back for them.'), dress('p227_salt', 1.6, 35.2, 0.85), 
      thing('bill', 'p227_waypost', 6.1, 34.9, 'A brass way-bill, on a post', undefined, { glow: 0.3, if: no('bill') }), thing('billx', 'p227_waypost2', 6.1, 34.9, 'A post, and a nail', 'The nail is bright where the brass hung.', { if: yes('bill') }),
      thing('fire', 'p227_ash', 4.6, 37.2, 'A cold fire', 'A ring of stones, and a little ash. One cup.'), thing('bones', 'p227_bones', 2.8, 38.1, 'Bones', 'Bones, in the last of the sand. No coat, no ring, nothing to say whose.'),
      thing('mouth', 'p227_sandfall', 1.5, 33.5, 'The mouth of the road', 'The mouth of the road. The sand has come down in it like a door, and all of it is moving, a grain at a time. This is where the sound comes from. It is not singing to anybody.', { voice: { kind: 'hiss', level: 0.5, reach: 12 } }), dress('p227_roll', 5.5, 37.4, 0, 'A bedroll', 'A bedroll, rolled, and strapped. It was never opened here.'),
      { kind: 'enemy', type: 'hound', x: 11.3, y: 26.3 }, { kind: 'enemy', type: 'hound', x: 8.2, y: 37.4 },   // two, and each alone: with four, and again with three, a beginner with bare hands who hid from every tritone did not get home
    ],
  },
  npcs: [
    { id: 'soraya', name: 'Soraya al-Harith, caravan-hand', sprite: 'p227_soraya', portrait: 'townswoman', own: true, greet: 'For how long?' },
    { id: 'soraya_after', name: 'Soraya al-Harith, caravan-hand', sprite: 'p227_soraya', portrait: 'townswoman', own: true, greet: 'Until the term. No. Go well. That is what they say where you are from, is it not?' },
  ],
  items: [
    { id: 'silica', name: 'Singing silica', desc: 'From the Erg. Keep it in wool, if you have wool.', kind: 'trinket', sprite: 'cores', value: 40, burden: { hum: 1.2 } },
    { id: 'bill', name: 'Behram\'s way-bill', desc: 'Brass. The term is out and back.', kind: 'key', sprite: 'loot' },
  ],
  quests: [
    { id: 'soraya', title: 'The term for a brother', rules: [
      { id: 'again', when: { type: 'talk', npc: 'soraya' }, once: false, if: all(yes('sa_met'), no('sa_out'), no('bill')), then: [{ do: 'ask', text: 'Ask, then. It costs nothing to ask. It is answers that have a term.', options: KEYS }] },
      { id: 'met', when: { type: 'talk', npc: 'soraya' }, once: true, if: no('bill'), then: [{ do: 'setFlag', flag: 'sa_met' }, { do: 'say', text: 'For how long?' }, { do: 'journal', text: 'An old caravan road runs out from under the Bazaar\'s dome. They gave it up because of the sound. A fifth, walk. A fourth, hurry. A tritone, hide.' },
        { do: 'ask', text: 'It is a question. You say a number. As long as it takes is what children say. Never mind. You are going out on the road. Then you will want the keys.', options: KEYS }] },
      { id: 'part', when: { type: 'talk', npc: 'soraya' }, once: false, if: all(yes('sa_met'), yes('sa_out'), no('bill')), then: [{ do: 'ask', text: 'Further than that, or not at all. I have been as far as the third lee.', options: KEYS }] },
      { id: 'bill', when: { type: 'talk', npc: 'soraya' }, once: false, if: all(yes('bill'), no('told_b'), no('told_s')), then: [{ do: 'say', text: 'She reads it. She turns it over and reads the back, where there is nothing. She turns it to the light and reads the front again.' }, { do: 'ask', text: 'Was there anybody?', options: [
        { text: 'There are bones at the mouth. I cannot tell you whose.', say: 'No. You would say, if you could. Thank you for the cannot.', flag: 'told_b' }, { text: 'Only the salt. It was tied down.', say: 'Tied down. That is him. He would tie down a cup.', flag: 'told_s' }] }] },
      { id: 'told', when: { type: 'state' }, once: true, if: TOLD, then: [{ do: 'take', modItem: 'bill' }, { do: 'say', text: '\'Not late yet.\' He gave it no term. He, of all people. Do you know what we call that here? Open-ended. You say it of foreigners. You say it of drunkards, at funerals.' }, { do: 'say', text: 'She takes a piece of chalk to the Houses\' board. Under TERM she rubs out NONE GIVEN with her sleeve, and writes OPEN-ENDED, and her name.' }, { do: 'say', text: 'The fee for a road walked out and back. He would want it paid.' }, { do: 'gold', amount: 25 }, { do: 'setFlag', flag: 'sa_done' }] },
      { id: 'done', when: { type: 'state' }, once: true, if: yes('sa_done'), then: [{ do: 'journal', text: 'Soraya has written herself down as open-ended.' }] },
    ] },
    { id: 'road', title: 'The road', rules: [
      { id: 'out', when: { type: 'enter', map: 'sandway', x: 28.5, y: 8.5, r: 3 }, once: true, then: [{ do: 'setFlag', flag: 'sa_out' }] },
      { id: 'silica', when: { type: 'use', thing: 'silica' }, once: false, if: no('silica'), then: [{ do: 'ask', text: 'A stone the size of an egg, and it is singing: the roof\'s own note, thin, and a little late. It would fetch something in the Bazaar. It would also be heard.', options: [{ text: 'Take it.', say: 'It goes on singing in your pocket.', flag: 'silica' }, { text: 'Leave it where it is.' }] }] },
      { id: 'have', when: { type: 'state' }, once: true, if: yes('silica'), then: [{ do: 'give', modItem: 'silica' }] },
      { id: 'bill', when: { type: 'use', thing: 'bill' }, once: true, then: [{ do: 'card', title: 'A brass way-bill', lines: ['TWELVE BALES, SALT. ONE DRIVER. TERM: OUT AND BACK.', 'Under it, with the point of a knife: It is a tritone and it does not change. I will wait for it to change. Tell Soraya I am not late yet.', 'You lift it off its nail. Behind you, the sand changes key.'] }, { do: 'give', modItem: 'bill' }, { do: 'setFlag', flag: 'bill' }, { do: 'journal', text: 'Behram al-Harith\'s way-bill was at the turning, with his sister\'s name on it. There were bones there too. I do not know whose.' }] },
    ] },
  ],
};
