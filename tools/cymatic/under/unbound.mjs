// Under Oakhaven: the shut vault. Nine families each carried one of their dead down here by night, heard the others, and
// said nothing. (Phase 227; the design's section 1. Book Four l.1681: "People had dug up their own grandmothers in the first
// year because of the humming." Where they took them is ours.) Made into the pack by tools/cymatic/furnish.mjs.
const on = (flag) => ({ flag }), off = (flag) => ({ flag, is: false });
const all = (...c) => ({ all: c });
const say = (text) => ({ do: 'say', text }), set = (flag) => ({ do: 'setFlag', flag }), log = (text) => ({ do: 'journal', text });
const rule = (id, when, cond, then, once = true) => ({ id, when, ...(cond ? { if: cond } : {}), once, then });
const talk = { type: 'talk', npc: 'orrin' }, use = (thing) => ({ type: 'use', thing }), state = { type: 'state' };
const many = (n, of) => ({ atLeast: { n, of } });

const ACT = ['You pass the linen under the jaw and tie it at the crown.', 'You lay the stone on the tongue.'];
const ACT9 = ['You untie it, and tie it again.', 'You lay the stone on the tongue.'];
const BROKEN = 'You step back, and it goes on.';
const NOBASKET = 'You have nothing to do it with. The sexton\'s basket is by the stair.';
const BASKET = 'Strips of linen, torn straight, and ten flat stones out of the river. He has counted them.';

// The nine: where they lie, the note each holds, what is on the shelf, what you see first, what you see when it is done.
const NINE = [
  { x: 22.3, y: 13.28, hz: 131, label: 'A shelf, and a good tablecloth',
    see: 'A long shape under somebody\'s good tablecloth. The cloth is trembling at one end. There is a thimble on it, and under the thimble a scrap of paper: Gran. I could not stand it. Forgive me.',
    done: 'Martha Cobbold. The cloth stops trembling. You had not known how loud it was.' },
  { x: 20.5, y: 1.28, hz: 185, label: 'A shelf, and a wedding shawl',
    see: 'Her hair has gone on growing. It has gone over the edge of the shelf and along the floor, and somebody has plaited it, at least once, since.',
    done: 'Lydia Harbottle. You lay the plait back in her lap.' },
  { x: 10.8, y: 11.28, hz: 73, label: 'A shelf too short for him',
    see: 'A big man. His hands are scarred to the wrist with thorn: he planted the Hedge with the rest of them, and did not see it close. Somebody has stuffed his boots with wool, as if that were the end it came from.',
    done: 'Will Mabbot, the hedger. The dust on the floor lies down.' },
  { x: 38.72, y: 29.6, hz: [147, 151], label: 'A shelf, and a clean collar',
    see: 'A small old man, humming with his eyebrows up, as if he had been asked something. At his feet a box of letters tied with string, and on the lid: HE WAS NEVER ANY TROUBLE.',
    done: 'Isaac Fairlamb. His eyebrows are still up. It was only his face.' },
  { x: 28.8, y: 25.72, hz: 211, label: 'A shelf, and a drover\'s coat',
    see: 'The coat has been buttoned wrong, by somebody in the dark. There is a tin cup upside down over his mouth. It has not helped. It rings.',
    done: 'Ned Garth. You take the cup away. It goes on ringing in your hand a moment after he has stopped.' },
  { x: 18.6, y: 36.7, hz: 117, label: 'A barrow',
    see: 'She was brought here in a hurry. The barrow is still under her. One of its wheels has put out leaves, and the leaves are shivering.',
    done: 'Phoebe Ormerod. The leaves stop. There was never any wind.' },
  { x: 22.0, y: 29.72, hz: 98, label: 'A shelf',
    see: 'You would have walked past him. There is no sound here at all, not even yours. The grey stuff in the air has eaten it. Whatever he is humming, they are getting all of it.',
    done: 'Kit Tibbet, who wound the town clock until they took the bell out of it. He has the key in his hand.' },
  { x: 1.28, y: 34.6, hz: 165, label: 'A shelf, and fresh straw',
    see: 'The straw has been changed, and not long ago. There is a stool, a candle-end, the heel of a loaf. Somebody still comes.',
    done: 'Kezia Lovage. You put the stool straight. Whoever comes will think they have gone deaf. Then they will sit down.' },
  { x: 1.28, y: 20.2, hz: 55, label: 'The best shelf, out of the draught',
    see: 'Now that the rest are quiet you can hear her. There is linen round her jaw already. Somebody has tried, with a strip torn off his own shirt, and tied it too loose.',
    done: 'An old woman under a blanket with its corners folded square. The linen is tied now.' },
];
const MASKED = 'An old woman under a blanket with its corners folded square. There is a note in the stone. You can feel it in your feet. You cannot hear it for the others.';
const Q = NINE.map((_, i) => `q${i + 1}`), EIGHT = Q.slice(0, 8);

const shelves = [], shelfRules = [];
NINE.forEach((d, i) => {
  const n = i + 1, id = `d${n}`, q = `q${n}`, seen = `see${n}`, last = n === 9, spot = { kind: 'prop', x: d.x, y: d.y };
  const voice = { kind: 'hum', hz: d.hz, level: last ? 0.5 : n === 8 ? 0.9 : 0.55, reach: last || n === 8 ? 16 : 9 };   // (Kezia Lovage is heard from the fork above her)
  // Kit Tibbet is not heard until the grey things are off him; the ninth is masked until the eight are quiet.
  if (n === 7) voice.if = on('q7heard');
  if (last) shelves.push({ ...spot, sprite: 'p227_laid', id: 'd9a', label: d.label, look: MASKED, voice: { ...voice, level: 0.1 }, if: off('u_eight') });
  shelves.push({ ...spot, sprite: 'p227_laid', id, label: d.label, look: d.see, voice, if: last ? all(on('u_eight'), off(q)) : off(q) });
  shelves.push({ ...spot, sprite: 'p227_laid_quiet', id: `${id}q`, label: d.label, look: d.done, if: on(q) });
  // the first time you look; after that you do it, if you have the basket
  const ready = [on(seen), on('u_basket'), off(q)];
  if (n === 7) shelfRules.push(rule('d7_n', use(id), all(...ready, off('q7heard')), [say('You cannot tell whether he hums. Drive the grey things off him first.')], false));
  shelfRules.push(rule(`${id}_act`, use(id), all(...ready, ...(n === 7 ? [on('q7heard')] : [])), [{ do: 'act', seconds: 4, lines: last ? ACT9 : ACT, flag: q, broken: BROKEN }], false));
  shelfRules.push(rule(`${id}_none`, use(id), all(on(seen), off('u_basket')), [say(NOBASKET)], false));
  // (Kit Tibbet, seen first when the grey things are gone already)
  if (n === 7) shelfRules.push(rule('d7_see_h', use(id), all(on('q7heard'), off(seen)), [say('You would have walked past him. He is humming now, as loud as any of them.'), set(seen)]));
  shelfRules.push(rule(`${id}_see`, use(id), n === 7 ? off('q7heard') : null, [say(d.see), set(seen)]));
  if (!last) shelfRules.push(rule(`${id}_done`, state, on(q), [say(d.done)]));
});

const ASKS = [
  { text: 'Who took them up?', say: 'Their own. A son. A granddaughter. Each came alone, in the dark, and carried theirs down here, and heard the others, and pulled the door to, and said nothing. I have nine graves with nobody in them. Nobody has said a word to me, and I have not said a word to them.' },
  { text: 'What do you want done?', say: 'What I do for the new ones. Linen under the jaw and a flat stone on the tongue. They will not stir. They never have. They are only somebody\'s grandmother with her mouth open. The basket is there. Go by ear.' },
  { text: 'Why have you not done it?', say: 'I have been down as far as this lamp eleven times.' },
];
const GREET = 'Low, now. Lower than that. I have always behaved as if they could hear us.';
const LAST = 'There is a stone in the basket yet. It goes over the stair. I would like you to set it. I have never been sure I had the right.';

export default {
  plan: ['oakhaven', 'c1'],
  key: { '#': 't_cobble', '=': 't_stone' },
  rows: `
########################################
##################.....#################
##############...#.....#################
##############...#.....#################
###############.##.....#################
###############.####.###################
###############.####.###################
###############.####.###################
###############.##...###################
###############.#..#.###################
###############...##.###################
##########..#...####.###################
##########....######.###################
##########...#######...####...##########
########...########....####...##########
#######..##########..#######.###########
=====...###########..#######.###########
=.....=############..#######.###########
=.....=##########==..===####.###########
=.....=##########=.....==###.###########
=.....=##########=..S..X=###.###########
=.....=#########==.......###.###########
=======#########=......=.....###########
################..=..===##....##########
###############..##..#######....########
##############..###..#######..#....#####
###...#######..####..############......#
###...........#####..#############.....#
###...#####..######....###########.....#
##########..#######....###########.....#
#########..########..#############.....#
########..#########..#############.....#
#######..##########..###################
#.......###########..###################
#......##########......#################
#......##########......#################
#......##########......#################
#......##########......#################
#......##########......#################
########################################`,
  map: {
    id: 'unbound', name: 'The shut vault', floor: 't_flag', ceil: 't_stone', ambient: 0.15, fog: 9, music: 'mausoleum', startDir: 180, open: 'reach',
    wallWords: [{ wall: 't_cobble', text: 'River cobble and old lime. Somebody built this to be let alone.' }],
    entities: [
      // ---- the stair foot, as far as he has ever come
      { kind: 'npc', npc: 'orrin', x: 18.5, y: 20.2, face: 0 },
      { kind: 'prop', sprite: 'p227_basket', id: 'basket', label: 'The sexton\'s basket', look: BASKET, solid: false, x: 18.6, y: 21.6 },
      { kind: 'prop', sprite: 'p227_lintel', id: 'lintel', label: 'The lintel, over the stair', look: 'A flat place has been cut in the stone over the stair, no bigger than a coin. It is empty.', solid: false, x: 22.7, y: 19.4, if: off('u_done') },
      { kind: 'prop', sprite: 'p227_lintel', id: 'lintel_set', label: 'The lintel, over the stair', look: 'Stone on the tongue, stone on the stone. The next one down the stair will know that these are quiet, and will not dig.', solid: false, x: 22.7, y: 19.4, if: on('u_done') },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', look: 'He has left it lit. It is as far as he comes.', x: 20.4, y: 18.4 },
      { kind: 'prop', sprite: 'p_barrel', label: 'Salt', look: 'Grey salt, brought down by the bucket, and never carried past this lamp.', scale: 0.62, x: 18.4, y: 19.3 },
      // ---- the lamps he has hung since, on the three ways that have them
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 19.25, y: 16.3 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 18.4, y: 1.5 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 27.75, y: 22.3 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 38.6, y: 26.4 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 19.25, y: 26.4 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 17.5, y: 34.5 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 22.5, y: 38.4 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 14.3, y: 25.3 },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 3.6, y: 33.3 },
      ...shelves,
      // ---- three ways that end at a shelf with nobody on it. Nothing hums in them: whoever goes by ear walks past
      ...[[28.5, 13.28, 'A shelf, swept, and a blanket folded on it. A scrap of paper under a stone: I could not leave him with strangers. He is back in the churchyard, and deeper, and I have told nobody.'],
        [3.28, 27.5, 'The cloth is folded in four, the way you fold it for the next wash. Somebody carried her down, and stood here, and carried her up again.'],
        [15.5, 2.28, 'A shelf cut out of the wall and never used. Two candle-ends. Whoever cut it sat here a night, and went home.'],
      ].map(([x, y, look], i) => ({ kind: 'prop', sprite: 'p227_laid_quiet', id: `e${i + 1}`, label: 'An empty shelf', look, x, y })),
      // ---- what they left behind them
      { kind: 'item', item: 'tonic', x: 19.2, y: 3.5 },
      { kind: 'item', item: 'honey', x: 2.5, y: 35.5 },
      // ---- foes: the grey mites, three of them on Kit Tibbet, and what comes in at the west end
      { kind: 'enemy', type: 'mites', x: 12.5, y: 12.5 }, { kind: 'enemy', type: 'mites', x: 30.5, y: 24.5 },
      { kind: 'enemy', type: 'mites', x: 4.5, y: 35.5 }, { kind: 'enemy', type: 'mites', x: 36.5, y: 28.5 },
      ...[[20.5, 28.5], [19.5, 29.5], [20.5, 27.5]].map(([x, y]) => ({ kind: 'enemy', type: 'mites', id: 'swarm', x, y, voice: { kind: 'silence', reach: 4 } })),
      { kind: 'enemy', type: 'dirge', id: 'dirge', x: 8.5, y: 14.5, if: on('u_five') },
    ],
  },
  npcs: [{ id: 'orrin', name: 'Orrin Pale, sexton', sprite: 'sexton', portrait: 'own_orrin', own: true, greet: GREET }],
  quests: [
    { id: 'vault', title: 'The shut vault', rules: [
      // Orrin. The latest first: a flag set by one rule is seen by the next.
      rule('o_after', talk, on('u_done'), [say('Go on up. I shall sit a while. I have two years of it to sit.')], false),
      rule('o_stone', talk, all(on('u_paid'), off('u_done')), [say(LAST)], false),
      rule('o_pay', talk, on('u_roll'), [say('Each of them left a coin on the stair, for the digger. It is always done. You did the digging.'), { do: 'gold', amount: 9 }, say(LAST), set('u_paid')]),
      rule('o_roll', talk, all(on('u_met'), on('u_nine')), [
        say('He has his hat off. He asks you whether the blanket was straight, and you tell him that it was.'),
        say('My mother. I took her up myself. I was the sexton, and I was the first of any of them, and I told nobody. Then I found I had company.'),
        say('That strip was the first jaw I ever bound. I tied it too loose. I have tied them tight since.'),
        { do: 'card', title: 'The nine', lines: [
          'Martha Cobbold. Lydia Harbottle. Will Mabbot. Isaac Fairlamb. Ned Garth. Phoebe Ormerod. Kit Tibbet. Kezia Lovage.',
          'He stops there, and folds the paper. Then he says it without the paper. Averil Pale.'] },
        log('The nine under the churchyard are quiet. The last was the sexton\'s mother. He has something more to ask me.'), set('u_roll')]),
      rule('o_one', talk, all(on('u_met'), on('u_eight'), off('u_nine')), [say('There is one left. I can feel it in my boots. It is by the far wall, at the west end, and it is the lowest of them. I would sooner you went than I.')], false),
      rule('o_sung', talk, all(on('u_met'), on('u_five'), on('u_dirge'), off('u_eight')), [say('It has stopped, whatever it was. I heard it stop. Mine are still at it, some of them. Go on by ear.')], false),
      rule('o_many', talk, all(on('u_met'), on('u_five'), off('u_dirge'), off('u_nine')), [say('Something has come in at the west end, where there are no lamps. It is not one of mine. It has a burying to sing and nobody to sing it over. If it starts on you, sing across it.')], false),
      rule('o_few', talk, all(on('u_met'), on('u_one'), off('u_five')), [{ do: 'ask', text: 'That is fewer. I can hear the difference. I did not think I should be able to.', options: ASKS }], false),
      rule('o_wait', talk, all(on('u_met'), off('u_one')), [{ do: 'ask', text: GREET, options: ASKS }], false),
      rule('o_meet', talk, off('u_met'), [say(GREET),
        { do: 'ask', text: 'You can hear it. Good. Then it is not only me. That is people, humming. They went into the churchyard in the first year, before I knew to bind a jaw. The turf lay flat over them then. It was only the sound. And one night after another somebody came with a spade and took one up.', options: ASKS },
        log('Orrin Pale has a vault under the churchyard with nine of Oakhaven\'s dead in it, and they hum. I am to quiet them, a stone on each tongue.'), set('u_met')]),
      rule('basket', use('basket'), on('u_met'), [say(BASKET), say('Look at a shelf. Then use it again, and stand still until it is done.'), set('u_basket')]),
      // how many are quiet
      rule('one', state, many(1, Q), [set('u_one')]),
      rule('five', state, many(5, Q), [set('u_five'), log('Five are quiet. Something else has begun to sing, in the west passage.')]),
      rule('eight', state, many(8, EIGHT), [say('Eight are quiet, and there is still a note. It is so low that it has been under all the others since you came down the stair. It comes from the west.'), set('u_eight')]),
      rule('nine', state, many(9, Q), [set('u_nine'), { do: 'card', title: 'The vault', after: 2, lines: ['You stand and wait for it to start again.', 'Water, a long way off. Your own breath. The lamp.', 'That is all. That is what it ought to sound like down here.'] }]),
      rule('heard', { type: 'slain', foe: 'swarm' }, null, [set('q7heard'), say('And then, close by, you hear a man humming. He has been humming the whole time.')]),
      rule('sung', { type: 'slain', foe: 'dirge' }, null, [set('u_dirge')]),
      rule('scrape', { type: 'enter', map: 'unbound', x: 4.5, y: 17.5, r: 1.2 }, null, [say('There is one drag-mark in the dust, two years old. It goes in. Nobody has been this way since.')]),
      // the last stone
      rule('lintel', use('lintel'), on('u_paid'), [{ do: 'act', seconds: 2, lines: [], flag: 'u_done', broken: 'You step down. The place over the stair is still empty.' }], false),
      rule('set', state, on('u_done'), [{ do: 'card', title: 'Stone on the stone', lines: ['You set the small stone on the flat one, and it stays.', 'Stone on the tongue, stone on the stone. The next one down the stair will know that these are quiet, and will not dig.'] }]),
    ] },
    { id: 'nine_a', title: 'The nine', rules: shelfRules.slice(0, 20) },
    { id: 'nine_b', title: 'The nine', rules: shelfRules.slice(20) },
  ],
};
