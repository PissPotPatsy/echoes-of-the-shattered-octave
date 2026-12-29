// Under Oakhaven: the town drains. Bronze answers bronze: a bell in wool is safe only while it is still. (Phase 227; the
// design's section 2. Book One l.410: the wind-bells in the reed-rows, and every bell in the Reach requisitioned.)
// Made into the pack by tools/cymatic/furnish.mjs.
const on = (flag) => ({ flag }), off = (flag) => ({ flag, is: false });
const all = (...c) => ({ all: c });
const say = (text) => ({ do: 'say', text }), set = (flag) => ({ do: 'setFlag', flag }), log = (text) => ({ do: 'journal', text });
const rule = (id, when, cond, then, once = true) => ({ id, when, ...(cond ? { if: cond } : {}), once, then });
const talk = { type: 'talk', npc: 'dinah' }, use = (thing) => ({ type: 'use', thing }), state = { type: 'state' };
const thing = (sprite, id, x, y, label, look, more) => ({ kind: 'prop', sprite, id, label, look, x, y, ...more });

const GREET = 'Softly. He is down there.';
const FOURTH = 'The wool here is dry. He has hung it on a cooper\'s peg, out of the wet, and wrapped it the way you would wrap a child. Chalk, small: THERE SHE IS. It would lift down.';
const PUTBACK = 'You hang it on his peg, and wrap it as he had it. The chalk is still good.';
const BACK = 'It is, is it not. He was never wrong about a wall. Then you do it, and I shall go home and not know which one.';
const CROCK = 'Behind it is a crock with a flat stone on the lid, and a smaller stone on that. Forty sovereigns. You count them twice. It is forty.';
const PEG = { x: 1.3, y: 11.4 };
const ASKS = [
  { text: 'Why can you not leave it?', say: 'Because a grey man went down this morning with a bronze hammer. He knocks on the brick and puts his ear to it. He has been past me twice. I told him I had lost the cat.' },
  { text: 'Where is it?', say: 'He made four bundles. He said they would find one and stop looking, and if they found two they would be sure. He chalked them for me. He always talked to me in chalk. The house had to be so quiet.' },
  { text: 'What if it rings?', say: 'Bronze answers bronze. If he knocks near it while it is swinging, it will say so. Stand still when he knocks, and hold it against you. And do not run.' },
];
const undecided = [off('d_keep'), off('d_back'), off('d_out')];

export default {
  plan: ['oakhaven', 'c7'],
  key: { '#': 't_cobble', m: 't_moss', b: 't_brick' },
  rows: `
################bbbbbbbb################
################b......b################
################b......b################
################b......b################
################b......b################
##########bbbbb#bbb.bbbb################
##########b...b####.####################
##########b...b###..####################
bbbbbbb###b.........####################
b.....b#........###.####################
b..........#######b.bbbb################
b.....b###########b....b################
b.....b###########b....b################
b.....b###########b..bbb################
bbbbbbb############..###################
###################..###################
###################..###################
###################..###################
###################..###################
################bbb..bbb################
################b...S.Xb################
################........mmm...m#########
##############...bb..bb...m...m#########
#########mmm...###m..m#mm.....m#########
#######mmm...m####m..m##mmm...mmbbbbbbbb
mmmmmmmm...mmm####m..m####mm....b......b
b........mmm######m..m#####mmm.........b
b......mmm########m..m##########.......b
b.....mm##########m..m##########b......b
b.....m###########m..m##########b......b
b.....m###########m..m##########b......b
b.....m###########m..m##########b......b
bmmmmmm###########m..m##########bbbbbbbb
################mmm..mmm################
################m......m################
################m......m################
################m......m################
################m......m################
################m......m################
################bbbbbbbb################`,
  map: {
    id: 'drains', name: 'The town drains', floor: 't_cobble', ceil: 't_stone', ambient: 0.15, fog: 10, music: 'dungeon', startDir: 180, open: 'reach',
    entities: [
      // ---- the stair foot
      { kind: 'npc', npc: 'dinah', x: 18.4, y: 20.5, face: 0, pose: 'sit' },
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 21.5, y: 21.72 },
      // ---- the north drain: the passing-place, and what Ebbo Stint put behind a brick
      thing('p227_brick', 'crock', 21.4, 1.12, 'A loose brick', CROCK, { solid: false, if: off('d_crock') }),
      thing('p227_brick', 'crock_out', 21.4, 1.12, 'A loose brick', 'A crock with a flat stone on the lid, and a smaller stone on that.', { solid: false, if: on('d_crock') }),
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 17.4, y: 1.5 },
      thing('p_barrel', 'butt', 17.5, 4.4, 'A water-butt', undefined, { scale: 0.6, voice: { kind: 'drip', reach: 7, every: 5, level: 0.4 } }),
      // ---- Enoch's corner, and the west room, where she is
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', solid: false, x: 14.4, y: 8.75 },
      thing('p9p_kettle', 'kettle', 12.2, 6.3, 'A kettle', 'A kettle, a stool, a candle in a jar. He used to come down and sit with it.', { scale: 0.5 }),
      { kind: 'item', item: 'tonic', x: 12.0, y: 7.2 },
      { ...thing('p227_fleece', 'f4', PEG.x, PEG.y, 'A dry fleece', FOURTH, { solid: false }), if: off('d_bell') },
      { ...thing('p227_peg', 'peg', PEG.x, PEG.y, 'A cooper\'s peg', 'Chalk, small: THERE SHE IS.', { solid: false }), if: all(on('d_bell'), off('d_hung')) },
      { ...thing('p227_fleece', 'f4_back', PEG.x, PEG.y, 'A dry fleece', PUTBACK, { solid: false }), if: on('d_hung') },
      thing('p_barrel', 'drip_w', 5.4, 13.4, 'A water-butt', undefined, { scale: 0.6, voice: { kind: 'drip', reach: 8, every: 6, level: 0.45 } }),
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 5.4, y: 9.5 },
      // ---- the south drain and its room
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 17.5, y: 34.6 },
      thing('p227_fleece', 'f1', 21.6, 38.6, 'A wet fleece', 'Fleece, soaked, with stones in it. Chalk on the brick above: NOT THIS ONE, DINAH.', { solid: false }),
      thing('p227_staves', 'staves', 17.5, 37.4, 'Barrel staves', 'Barrel staves, black with wet. The cooper\'s water comes down here, and whatever the cooper drops.'),
      thing('p_barrel', 'drip_s', 22.5, 34.5, 'A water-butt', undefined, { scale: 0.6, voice: { kind: 'drip', reach: 8, every: 4, level: 0.45 } }),
      // ---- the south-east drain and its room, where somebody was found out
      thing('p227_fleece', 'f2', 38.6, 29.4, 'A wet fleece', 'Fleece and stones. Chalk: NOR THIS. MIND YOUR KNEES.', { solid: false }),
      thing('p227_hooks', 'hooks', 38.8, 27.2, 'Six iron hooks', 'Six iron hooks in the brick, and under them, in an official hand: HAND-BELLS, BRONZE, SIX. TAKEN 417. Somebody else had the same thought, and only hid them once.', { solid: false }),
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 34.4, y: 25.4 },
      // ---- the south-west drain and its room
      thing('p227_fleece', 'f3', 1.4, 30.4, 'A wet fleece', 'Fleece and stones. Chalk: YOU NEVER COULD WAIT.', { solid: false }),
      thing('p227_reeds', 'reeds', 4.4, 27.4, 'A bundle of reeds', 'Wind-reeds, a whole bundle, cut before the orchards went. They have turned to sugar-glass. You do not touch them.'),
      { kind: 'prop', sprite: 'lamp', label: 'A lamp', x: 1.4, y: 28.2 },
      // ---- foes
      { kind: 'enemy', type: 'proctor', id: 'proctor', x: 19.5, y: 36.5, round: [[19.5, 24.5], [19.5, 9], [19.5, 24.5], [19.5, 36.5]], voice: { kind: 'knock', every: 8, reach: 14 } },
      ...[[9.5, 9.5], [19.5, 5.6], [6.5, 26.4], [31.5, 25.5], [36, 30.5]].map(([x, y]) => ({ kind: 'enemy', type: 'mites', x, y })),
    ],
  },
  npcs: [{ id: 'dinah', name: 'Dinah Winslade', sprite: 'townswoman', portrait: 'townswoman', own: true, greet: GREET }],
  items: [
    { id: 'bell', name: 'Reed-bell, in wool', desc: 'A wind-bell no bigger than a pear, in more fleece than a ewe carries. You can feel the tongue move.', kind: 'key',
      burden: { run: true, struck: true, knock: 6, noise: 4, says: 'It speaks. One small bright note, out of the wool, all the way down the drain and back.', flag: 'd_rang',
        still: { says: 'You hold it against your ribs. He listens. You listen. It keeps its counsel.', flag: 'd_still' } } },
    { id: 'reedbell', name: 'Reed-bell', desc: 'Enoch Winslade\'s, out of the reed-rows. Not inside the Hedge.', kind: 'key' },
  ],
  quests: [
    { id: 'dinah', title: 'The town drains', rules: [
      rule('w_grey', talk, all(on('d_met'), on('d_dead')), [say('You met him, then. I shall not ask.')]),
      rule('w_after', talk, on('d_done'), [say('Mind the third step. He always said he would see to it.')], false),
      rule('w_back', talk, all(on('d_back'), off('d_done')), [say(BACK)], false),
      // you have it
      rule('w_lap', talk, all(on('d_met'), on('d_bell')), [say('Is that her? No, do not give her to me. Put her in my lap.'),
        say('She unwraps it down to the last turn of wool. She puts two fingers up inside and takes hold of the tongue. Then she swings it, slowly, back and forth, the way it would go in the evening. There is no sound at all.'), set('d_lap')]),
      rule('w_quiet', talk, all(on('d_lap'), off('d_rang')), [say('There, she says. That is him coming up the row.'), set('d_told')]),
      rule('w_rang', talk, all(on('d_lap'), off('d_told'), on('d_rang')), [say('I heard her, she says. I thought I should be frightened.'), set('d_told')]),
      rule('w_ask', talk, all(on('d_told'), ...undecided), [{ do: 'ask', text: 'What shall I do with her?', options: [
        { text: 'Keep it. It is yours.', say: 'Then she goes in the wool-chest with the lid down, in with his chalk.', flag: 'd_keep' },
        { text: 'It is safest where he put it.', say: BACK, flag: 'd_back' },
        { text: 'I will take it out past the Hedge.', say: 'Out. Where there is a bit of wind. Yes. You need not ring it. I have heard it.', flag: 'd_out' }] }], false),
      // you have not
      rule('w_wait_q', talk, all(on('d_met'), on('d_dead'), off('d_bell')), [{ do: 'ask', text: 'Is it quiet down there now? Then look for it. Four bundles, and only one of them dry.', options: [ASKS[1]] }], false),
      rule('w_wait', talk, all(on('d_met'), off('d_dead'), off('d_bell')), [{ do: 'ask', text: GREET, options: ASKS }], false),
      rule('w_meet', talk, off('d_met'), [say(GREET),
        { do: 'ask', text: 'You have sound knees. Good. My Enoch hung the little bells in the reed-rows, for the Cantors. When the Synod\'s men came for every bell in the Reach he gave them all but one, and he put the one down here, in wool. He died in the spring. I cannot do the drains, and I cannot leave it.', options: ASKS },
        log('Enoch Winslade hid a bell from the Synod in the drains under Cooper\'s Row. His widow wants it. So does a Proctor.'), set('d_met')]),
    ] },
    { id: 'bell', title: 'The reed-bell', rules: [
      rule('f4_act', use('f4'), on('d_found'), [{ do: 'act', seconds: 4, lines: ['You lift it down. Inside all that wool something shifts its weight, and does not speak.'], flag: 'd_bell', broken: 'You step back. It hangs as it did.' }], false),
      rule('f4_see', use('f4'), null, [say(FOURTH), set('d_found')]),
      rule('lifted', state, on('d_bell'), [{ do: 'give', modItem: 'bell', n: 1 }]),
      rule('kept', state, on('d_keep'), [{ do: 'take', modItem: 'bell' }, log('The reed-bell is out of the drains. It is the only one in Oakhaven.'), set('d_done')]),
      rule('out', state, on('d_out'), [{ do: 'take', modItem: 'bell' }, { do: 'give', modItem: 'reedbell', n: 1 }, log('I have Enoch\'s bell. It is not to be rung inside the Hedge.'), set('d_done')]),
      rule('peg_act', use('peg'), on('d_back'), [{ do: 'act', seconds: 3, lines: [], flag: 'd_hung', broken: 'You have it still.' }], false),
      rule('hung', state, on('d_hung'), [{ do: 'take', modItem: 'bell' }, say(PUTBACK), log('The reed-bell is back on Enoch\'s peg. Dinah does not want to know which.'), set('d_done')]),
      rule('crock', use('crock'), null, [say(CROCK), { do: 'gold', amount: 40 }, set('d_crock')]),
      rule('nook', { type: 'enter', map: 'drains', x: 22.4, y: 11.5, r: 1 }, null, [say('A place cut back into the brick, so that one man with a barrow could let another go by.')]),
      rule('dead', { type: 'slain', foe: 'proctor' }, null, [set('d_dead')]),
    ] },
  ],
};
