// THE WARM WALL, behind Number Two furnace on Tier Eleven of Cinderhold (DESIGN227, section 4). The plan of stair 16 after cutting and filling.
// "the ember-blind walk the streets with their inner heat gone out" (Series Bible, 209). "with his eyes open and no warmth in his hands ... I used
// to hold them to warm them, and it was like holding two spoons" (the Library, Between the Falls). The Bellows "vote by tapping the pipe-rail"
// (the same). Here it is Harvestmonth: "Since the summer, a little" (Book Four, 2392). The wall, its people and the rota are [PROPOSED].
// Nobody fights here and nobody is cured.
const no = (flag) => ({ flag, is: false }), yes = (flag) => ({ flag, is: true }), all = (...a) => ({ all: a });

const rows = `
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
##################...###################
##################..SX##################
###########.#####....###################
#########.....##.....###################
#########.....#...######################
#########........#######################
#########.......########################
##########.....#########################
##########....##########################
######...........#######################
######...........#######################
######............######################
######..............####################
######...........#....##################
#................###....################
#........##############.......##########
#....###################......##########
#....###################......##########
#....###################......##########
#.######################......##########
########################################
`.trim();

// the furnace's back is brass: behind the sitters, and round the oven
const brass = (x, y) => (y === 34 && x >= 9 && x <= 16) || (y === 33 && x === 17) || (y === 21 && x >= 12 && x <= 15) || (x === 14 && y >= 22 && y <= 23);
const drawn = rows.split('\n').map((r, y) => [...r].map((c, x) => (c === '#' ? (brass(x, y) ? 'm' : y >= 34 && x >= 22 ? 's' : '#') : c)).join(''));

const LOOKING = [
  { text: 'What is the matter with them?', say: 'Ember-blind. The Cold Burn goes through a furnace and takes the heat out of whoever is nearest. They walk. They eat. There is no mending it that I know of. But they like the wall. You can tell. No, I cannot tell you how.' },
  { text: 'What is this place?', say: 'The back of Number Two furnace. The hottest rock in Cinderhold that a person can lean on. The overseer thinks it is a coal store. It was.' },
];
const sit = (npc, x, y, o) => ({ kind: 'npc', npc, x, y, face: 270, pose: 'sit', does: 'none', ...o });
// what a thing is called that has no more to say (the game's own word for one is "Something.", and its lamps are the Reach's)
const PLAIN = { p_crate: 'A crate', p_barrel: 'A barrel', p52_slag: 'Slag', p227_cups: 'Cups, turned down', p227_roll: 'A bedroll', p227_fare: 'Bread, and a knife', p227_salt: 'Bales, under a sheet', bed: 'Straw and coats', table: 'A table' };
const lamp = (x, y) => ({ kind: 'prop', sprite: 'lamp', x, y, label: 'An oil lamp' }), dress = (sprite, x, y, scale, label, look) => ({ kind: 'prop', sprite, x, y, ...(scale ? { scale } : {}), ...(label ? { label, look } : PLAIN[sprite] ? { label: PLAIN[sprite] } : {}), solid: false });
const vent = (x, i) => ({ kind: 'prop', ...(i ? {} : { id: 'vent' }), sprite: 'p227_vent', x, y: 33.88, glow: 0.3, solid: false, label: 'A vent', look: 'A vent in the furnace\'s back. The brass is too hot to touch, and the rock on either side of it is exactly hot enough.', ...(i ? {} : { voice: { kind: 'beat', level: 0.7, reach: 'map' } }) });
const loaf = (who, flag, npc, say) => ({ id: `loaf_${who}`, when: { type: 'talk', npc }, once: true, if: all(yes('f_met'), no(flag)), then: [{ do: 'take', modItem: 'loaf' }, { do: 'setFlag', flag }, { do: 'say', text: say }] });
const BE1 = 'In his hands. Both of them. There. Wilhelm, it is bread. He was twenty years in front of a furnace, and it was the fire that went out.';
const HA1 = 'Jost. Bread. He bit my finger on Rootday, so he knows what it is for. I am not supposed to say that is good news.';
const ROOM = 'There is a woman at the cold end. Is there room?';

export default {
  plan: ['cinderhold', 'c16'],
  key: { '#': 't_p227_basalt', s: 't_stone', m: 't_brass' },
  rows: drawn,
  map: {
    id: 'warm', name: 'The Warm Wall', floor: 't_flag', ceil: 't_stone', ambient: 0.3, fog: 12, music: 'inside', startDir: 180,
    room: { kind: 'work', ceil: 1.25, seats: 'bench' },
    wallWords: [
      { wall: 't_brass', text: 'The back of Number Two furnace: brass plate, riveted, and warm through a coat.' },
      { wall: 't_p227_basalt', text: 'Basalt, and warm. Lean on it and you can feel the furnace breathe.' },
      { wall: 't_stone', text: 'Cold stone. The heat does not come this far along.' }],
    entities: [
      lamp(18.5, 19.45), dress('p227_coat', 18.32, 21.5, 1.1, 'Coats on a shelf', 'Coats, folded and left. You will not want one, further in.'),
      // the oven
      { kind: 'npc', npc: 'frieda', x: 11.6, y: 24.4, face: 90, round: [[11.6, 24.4, 22], [11.7, 27, 0], [12.4, 29.6, 5], [11.7, 27, 0]], carries: 'bread', if: no('f_b4') },
      { kind: 'npc', npc: 'frieda_after', x: 11.6, y: 24.4, face: 90, round: [[11.6, 24.4, 22], [11.7, 27, 0], [12.4, 29.6, 5], [11.7, 27, 0]], carries: 'bread', if: yes('f_b4') },
      { kind: 'prop', id: 'oven', sprite: 'p227_oven', x: 12.6, y: 22.3, glow: 0.3, solid: true, label: 'The oven', look: 'Only a hole in the back of the furnace with a door on it. It makes better bread than the Houses get.' },
      { kind: 'prop', id: 'bread', sprite: 'p9p_bread', x: 10.4, y: 23, scale: 0.5, label: 'Loaves', solid: false, look: 'Loaves, too hot to hold. Left here an hour they go to rusk.' },
      dress('p_barrel', 9.5, 22.4, 0.65, 'A flour-barrel', 'A flour-barrel. Somebody has cut a line inside it, and written: TO HERE BY MASSDAY.'), dress('p_crate', 9.5, 24.5, 0.55), dress('p227_cups', 13.4, 25.35, 1),
      { kind: 'prop', id: 'stool', sprite: 'p227_place', x: 10.6, y: 25.3, scale: 0.7, solid: false, label: 'Frieda\'s stool', look: 'A stool with a folded sack on it. She does not sit on it much.', if: no('moved') },
      // the wall
      vent(8.9, 0), vent(10.9, 1), vent(12.95, 1), vent(15, 1),
      sit('berta', 9.6, 33.66, { does: 'rub' }), sit('wilhelm', 10.3, 33.66, { if: no('loaf1') }), sit('wilhelm_fed', 10.3, 33.66, { if: yes('loaf1') }),
      sit('hannelore', 11.6, 33.66, { does: 'tear' }), sit('jost', 12.3, 33.66),
      sit('emil', 13.7, 33.66, { if: no('moved') }), sit('alma_warm', 13.7, 33.66, { if: yes('moved') }), sit('ilka_warm', 14.4, 33.66, { does: 'rub', if: yes('moved') }),
      { kind: 'prop', id: 'flatplace', sprite: 'p227_place', x: 7.7, y: 33.6, solid: false, label: 'A worn place in the rock', look: 'A place worn smooth in the rock, the shape of a back.' },
      { kind: 'prop', id: 'beside', sprite: 'p227_place', x: 14.45, y: 33.4, solid: false, label: 'A folded blanket', look: 'The clean stone beside Emil. There is a folded blanket on it, and nobody has sat on the blanket.', if: no('moved') },
      { kind: 'prop', id: 'rail', sprite: 'p227_rail', x: 16.2, y: 33.3, scale: 0.8, label: 'A pipe-rail', solid: false, look: 'A pipe-rail with chalk on it: a stroke for a loaf, a stroke for a day. The Bellows keep their count on it: they are what Tier Eleven has for a guild.', if: no('rota') },
      { kind: 'prop', id: 'railx', sprite: 'p227_rail', x: 16.2, y: 33.3, scale: 0.8, label: 'A pipe-rail', solid: false, look: 'The rota is still there in chalk. EMIL. Stasisday has a name after it now. It is yours.', if: yes('rota') },
      { kind: 'prop', sprite: 'table', x: 11.5, y: 30.4, label: PLAIN.table }, { kind: 'prop', sprite: 'table', x: 13.1, y: 30.4, label: PLAIN.table }, dress('p227_fare', 11.15, 30.42, 1, 'The table', 'Bread, a knife, and cups that nobody has washed yet. It is eaten standing, by whoever has a hand free.'), dress('p227_fare', 13.45, 30.42, 0.9),
      { kind: 'prop', id: 'mittens', sprite: 'p227_mittens', x: 18.35, y: 20.5, label: 'A box of mittens', solid: false, look: 'A box of mittens, every size and every colour. TAKE A PAIR. BRING A PAIR.' },
      dress('p227_sacks', 6.5, 28.5, 1, 'Coal-sacks', 'Coal-sacks, stacked where the overseer would see them if he put his head in. There is no coal in them.'), dress('p_barrel', 6.5, 29.6, 0.6), dress('p227_cups', 6.5, 32.3, 1), lamp(6.5, 30.9), lamp(17.4, 30.6),
      { kind: 'item', item: 'tonic', x: 9.4, y: 30.8 },
      // the straw
      { kind: 'prop', id: 'beds', sprite: 'bed', x: 1.7, y: 35, solid: false, label: 'Straw and coats', look: 'Straw and coats. Whoever has held a hand all day sleeps here all night.' }, { kind: 'prop', sprite: 'bed', x: 1.7, y: 36.7, solid: false, label: PLAIN.bed }, lamp(4.4, 34.6), dress('p227_roll', 3.8, 35.6), dress('p227_roll', 3.7, 37.3),
      { kind: 'prop', id: 'shelf', sprite: 'p227_cups', x: 4.6, y: 33.3, scale: 1.3, label: 'Cups on a shelf', solid: false, look: 'Cups, turned down. A tin with a slot in it, and no lock.' },
      dress('p227_coat', 1.4, 33.4, 1, 'A coat', 'A work-coat, folded, with a name in the collar in somebody else\'s stitches.'),
      // the way along, and the cold end
      dress('p227_wax', 20.5, 32.4, 0.6, 'Candle-ends', 'Candle-ends, so that nobody trips on the way to the cold end.'), lamp(24.4, 35.5),
      sit('ilka', 26.5, 37.4, { does: 'rub', if: no('moved') }), sit('alma', 27.3, 37.4, { if: no('moved') }),
      sit('emil_cold', 26.9, 37.4, { if: all(yes('moved'), no('held2')) }), sit('emil_held', 26.9, 37.4, { if: yes('held2') }),
      { kind: 'prop', id: 'beside2', sprite: 'p227_place', x: 26, y: 37.3, solid: false, label: 'A folded blanket', look: 'The place beside him. It is as cold as it looks, and you know that now.', if: yes('moved') },
      { kind: 'prop', id: 'stove', sprite: 'p227_stove', x: 28.5, y: 34.6, glow: 0.3, label: 'A stove', solid: false, look: 'It is lit. The flames stand quite still behind the bars, and there is frost on the door. Somebody has hung a card on it: DO NOT.' },
      dress('chair', 24.5, 38.3, 0.8, 'A carrying-chair', 'A kitchen chair with two poles lashed under it. Ilka brought her mother down from Nine in it.'), dress('p227_roll', 28.6, 38.3, 0, 'A bundle', 'Two blankets and a clock. It is what they brought.'),
    ],
  },
  npcs: [
    { id: 'frieda', name: 'Frieda, who keeps the oven', sprite: 'p227_frieda', portrait: 'townswoman', own: true, greet: 'Still standing. Sit or carry. We have no room for looking.' },
    { id: 'frieda_after', name: 'Frieda, who keeps the oven', sprite: 'p227_frieda', portrait: 'townswoman', own: true, greet: 'Somebody has been at the rail with the chalk. I cannot think who.' },
    { id: 'berta', name: 'Berta', sprite: 'p227_berta', portrait: 'townswoman', own: true, greet: 'Mind his feet.' },
    { id: 'wilhelm', name: 'Wilhelm', sprite: 'p227_wilhelm', portrait: 'townsman', own: true, greet: 'His eyes are open. He has his hands in his lap, the way somebody put them.' },
    { id: 'wilhelm_fed', name: 'Wilhelm', sprite: 'p227_wilhelm', portrait: 'townsman', own: true, greet: 'His eyes are open. He has the bread in both hands, because somebody put it there.' },
    { id: 'hannelore', name: 'Hannelore', sprite: 'p227_hannelore', portrait: 'townswoman', own: true, greet: 'He is not staring. It only looks like it.' },
    { id: 'jost', name: 'Jost', sprite: 'p227_jost', portrait: 'townsman', own: true, greet: 'Twenty, perhaps. Somebody has combed his hair with water. His jaw moves once, as if he had thought of something to chew.' },
    { id: 'emil', name: 'Emil', sprite: 'p227_emil', portrait: 'townsman', own: true, greet: 'An old man, sitting very straight, in the best place on the wall. Nobody is beside him. There is a hand\'s width of clean stone on either side.' },
    { id: 'emil_cold', name: 'Emil', sprite: 'p227_emil', portrait: 'townsman', own: true, greet: 'He is sitting where the floor is coldest, very straight, looking back at the glow of the wall.' },
    { id: 'emil_held', name: 'Emil', sprite: 'p227_emil_held', portrait: 'townsman', own: true, greet: 'Somebody has put a coat round him that was not there before. From here you can see the pipe-rail, at the end of the wall. There is fresh chalk on it.' },
    { id: 'ilka', name: 'Ilka', sprite: 'p227_ilka', portrait: 'townswoman', own: true, greet: 'Is there room?' },
    { id: 'alma', name: 'Alma', sprite: 'p227_alma', portrait: 'townswoman', own: true, greet: 'A small woman in two coats. When you come near, her head turns a little, toward the heat of you, and stays there.' },
    { id: 'ilka_warm', name: 'Ilka', sprite: 'p227_ilka', portrait: 'townswoman', own: true, greet: 'She is warm down one side. I have turned her twice, like a loaf.' },
    { id: 'alma_warm', name: 'Alma', sprite: 'p227_alma', portrait: 'townswoman', own: true, greet: 'She is sitting back against the rock. Her hands are in Ilka\'s. They are not doing anything. They do not have to.' },
  ],
  items: [
    { id: 'loaf', name: 'loaf, wrapped in a cloth', desc: 'It is too hot to hold, and you are holding it.', kind: 'key', sprite: 'loot' },
    { id: 'mittens', name: 'pair of mittens', desc: 'One red and one blue. Somebody ran out of red.', kind: 'key', sprite: 'loot' },
  ],
  quests: [
    { id: 'oven', title: 'Four loaves', rules: [
      { id: 'again', when: { type: 'talk', npc: 'frieda' }, once: false, if: all(yes('f_met'), no('moved')), then: [{ do: 'ask', text: 'Still standing. Sit or carry. We have no room for looking.', options: LOOKING }] },
      { id: 'bread', when: { type: 'talk', npc: 'frieda' }, once: false, if: all(yes('f_met'), no('f_bread'), no('moved')), then: [{ do: 'say', text: 'There is bread in your arms yet. Three on the wall and one at the cold end.' }] },
      { id: 'ask', when: { type: 'talk', npc: 'frieda' }, once: false, if: all(yes('f_bread'), no('f_asked'), no('moved')), then: [{ do: 'say', text: 'That is the bread. You have seen the two at the cold end? Then ask along the wall if there is room, and come and tell me what they say.' }] },
      { id: 'four', when: { type: 'state' }, once: true, if: all(yes('loaf1'), yes('loaf2'), yes('loaf3'), yes('loaf4')), then: [{ do: 'setFlag', flag: 'f_bread' }] }, { id: 'both', when: { type: 'state' }, once: true, if: all(yes('ask_b'), yes('ask_h')), then: [{ do: 'setFlag', flag: 'f_asked' }] },
      { id: 'met', when: { type: 'talk', npc: 'frieda' }, once: true, then: [{ do: 'setFlag', flag: 'f_met' }, { do: 'journal', text: 'Behind the furnaces on Tier Eleven there is a wall that stays hot. People bring their ember-blind to it.' }, { do: 'give', modItem: 'loaf', n: 3 }, { do: 'give', modItem: 'loaf', n: 1 },
        { do: 'ask', text: 'Still standing. That is good morning, down here. You are the wrong side of the furnaces, so you have brought somebody, or you are lost. Lost? Then you can carry. Four loaves, one to a family. Three on the wall and one at the cold end. Put it in their hands and shut the fingers on it.', options: LOOKING }] },
      { id: 'told', when: { type: 'talk', npc: 'frieda' }, once: false, if: all(yes('loaf1'), yes('loaf2'), yes('loaf3'), yes('loaf4'), yes('ask_b'), yes('ask_h'), no('moved')), then: [{ do: 'say', text: 'No, they will not move, and I would not ask them. It goes by who speaks up. Emil has had the best of that wall two winters. He came in on his own feet with nobody. So nobody has ever asked him. There is nobody to ask.' }, { do: 'setFlag', flag: 'f_told' }] },
      { id: 'moved', when: { type: 'talk', npc: 'frieda' }, once: false, if: all(yes('moved'), no('held2')), then: [{ do: 'say', text: 'She moves her stool out of the way, and says nothing, and wipes her eyes with the bread-cloth.' }] },
      { id: 'closed', when: { type: 'talk', npc: 'frieda' }, once: true, if: yes('held2'), then: [{ do: 'say', text: 'He did what? No. Do not say it is nothing. I know it is nothing. Berta! Put a loaf by. Put two.' }, { do: 'say', text: 'And read the pipe-rail as you go by. They have been at it with the chalk.' }, { do: 'setFlag', flag: 'f_b4' }] },
    ] },
    { id: 'row', title: 'Along the wall', rules: [
      loaf('w', 'loaf1', 'wilhelm', BE1), loaf('b', 'loaf1', 'berta', BE1), loaf('j', 'loaf2', 'jost', HA1), loaf('h', 'loaf2', 'hannelore', HA1),
      { id: 'room_b', when: { type: 'talk', npc: 'berta' }, once: false, if: all(yes('loaf1'), yes('ilka'), no('moved')), then: [{ do: 'ask', text: 'She does not stop rubbing his hands to look at you.', options: [{ text: ROOM, say: 'Move? He has had the wall two days. I carried him down nine tiers. Ask somebody who has had a week.', flag: 'ask_b' }] }] },
      { id: 'room_h', when: { type: 'talk', npc: 'hannelore' }, once: false, if: all(yes('loaf2'), yes('ilka'), no('moved')), then: [{ do: 'ask', text: 'She is tearing the crust small, and laying it in a row on her knee.', options: [{ text: ROOM, say: 'He has only just begun to bite. If he goes to the cold end now he will forget how. I am sorry. I would say the same to my own mother, and she would say it back. Ask Frieda.', flag: 'ask_h' }] }] },
    ] },
    { id: 'cold', title: 'The cold end', rules: [
      { id: 'loaf_a', when: { type: 'talk', npc: 'alma' }, once: true, if: all(yes('f_met'), yes('ilka'), no('loaf4')), then: [{ do: 'take', modItem: 'loaf' }, { do: 'setFlag', flag: 'loaf4' }, { do: 'say', text: 'Thank you, says Ilka. She will not know it is bread. I shall tell her it is bread.' }] },
      { id: 'loaf_i', when: { type: 'talk', npc: 'ilka' }, once: true, if: all(yes('f_met'), yes('ilka'), no('loaf4')), then: [{ do: 'take', modItem: 'loaf' }, { do: 'setFlag', flag: 'loaf4' }, { do: 'say', text: 'Thank you. She will not know it is bread. I shall tell her it is bread.' }] },
      { id: 'met', when: { type: 'talk', npc: 'ilka' }, once: true, then: [{ do: 'setFlag', flag: 'ilka' }, { do: 'say', text: 'Is there room? They said to wait here until there was room. We came down from Nine on Stasisday. That stove is lit, do you see? There is frost on the door. She put her hand to it because it was a stove.' }] },
    ] },
    { id: 'emil', title: 'Emil', rules: [
      { id: 'hold', when: { type: 'talk', npc: 'emil' }, once: false, if: all(yes('loaf3'), no('held1')), then: [{ do: 'say', text: 'You take his hands in yours.' }, { do: 'act', seconds: 16, lines: ['One. They are not cold like stone. They are cold like something left out.', 'Two. It goes up your arms to the elbow.', 'Three. You tell him your name. It seems only manners.', 'Four. He is looking at the bread.'], flag: 'held1', broken: 'You let go. His hands stay where you had them.' }] },
      loaf('e', 'loaf3', 'emil', 'You put the loaf in his hands and shut the fingers. They stay shut the way you left them. You could take them in yours a while.'),
      { id: 'place', when: { type: 'talk', npc: 'emil' }, once: false, if: all(yes('f_told'), yes('held1'), no('moved')), then: [{ do: 'ask', text: 'He is looking at the bread. You think he is listening.', options: [{ text: 'There is a woman at the cold end. Will you give her your place? I will sit with you.', say: 'He does not answer. You ask again, slower, and wait the four. Then you help him up. He walks where you walk. It takes a long time.', flag: 'moved' }] }] },
      { id: 'moved', when: { type: 'state' }, once: true, if: yes('moved'), then: [{ do: 'journal', text: 'Emil has given up his place on the wall. I said I would sit with him.' }] },
      { id: 'hold2', when: { type: 'talk', npc: 'emil_cold' }, once: false, if: no('held2'), then: [{ do: 'say', text: 'He is sitting where the floor is coldest, very straight, looking back at the glow of the wall. You sit down by him and take his hands.' }, { do: 'act', seconds: 16, lines: ['One. It is cold here. It comes up through the floor.', 'Two. You can see the row of them from here, and the new one among them with her head back.', 'Three. You have stopped counting.', 'Four.'], flag: 'held2', broken: 'You let go. He goes on looking at the glow of the wall.' }] },
      { id: 'closed', when: { type: 'state' }, once: true, if: yes('held2'), then: [{ do: 'card', title: 'Emil', lines: ['His fingers close.', 'Not hard. It may be nothing. It may be what a hand does.', 'You stay where you are until the hammer has come round a good many times.'] }, { do: 'journal', text: 'He took hold of my hand. It may be nothing.' }] },
      { id: 'rota', when: { type: 'use', thing: 'rail' }, once: false, if: all(yes('held2'), no('rota')), then: [{ do: 'ask', text: 'EMIL. Dawnday, Berta. Driftday, Hannelore. Memoryday, Frieda. Nullday, Ilka. Rootday, Berta. Hearthday, Hannelore. Massday, Jost, if he likes. Stasisday. There is no name after it. The chalk has been left on the rail.', options: [
        { text: 'Write your name.', say: 'You write it. It is not a large thing to have in Cinderhold, a day. It is yours.', flag: 'rota' }, { text: 'Leave it.', say: 'You put the chalk back where it was. Somebody else will come.' }] }] },
      { id: 'mittens', when: { type: 'use', thing: 'mittens' }, once: true, then: [{ do: 'say', text: 'A box of mittens, every size and every colour. TAKE A PAIR. BRING A PAIR.' }, { do: 'give', modItem: 'mittens' }] },
    ] },
  ],
};
