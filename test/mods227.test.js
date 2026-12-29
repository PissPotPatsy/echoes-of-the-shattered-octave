// PREVIEW_URL=http://127.0.0.1:3942 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/mods227.test.js
// Phase 227: format 2 of a mod pack (js/mods.js), with a tiny pack of its own. First in Node: hostile files, version 1 untouched,
// the schema files. Then in the game: looking and using, counted conditions, acts, questions, cards, what comes and goes.
// Never starts a server and never writes a player's save. MODS227_ONLY=node stops before the browser.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const NODE = require(path.join(ROOT, 'js', 'mods.js'));
const clone = o => JSON.parse(JSON.stringify(o));

const say = text => ({ do: 'say', text }), set = flag => ({ do: 'setFlag', flag });
// the second map: the air, a swell with one lee, a man on a round who knocks, a bell, a thing that hums, a gift, people who live there
const ROAD = {
  id: 'road', name: 'The Trying Road', w: 30, h: 10, floor: 't_flag', ceil: 't_stone', walls: ['t_stone'],
  rows: ['1'.repeat(30), '1S' + '.'.repeat(27) + '1', ...Array(5).fill('1' + '.'.repeat(28) + '1'), '1' + '.'.repeat(14) + '1'.repeat(15), '1' + '.'.repeat(13) + 'X' + '1'.repeat(15), '1'.repeat(30)],
  ambient: 0.2, fog: 12, music: 'dungeon', startDir: 0, danger: 0.5,
  air: { from: [1.5, 1.5], to: [27.5, 1.5], low: 0, high: 3 }, swell: { every: 14, warn: 3, lasts: 8, order: ['tritone', 'fifth'], lees: [[27, 1, 28, 2]], then: { if: { flag: 'rang' }, every: 12 } },
  voices: [{ kind: 'beat', reach: 'map', level: 0.6 }],
  entities: [
    { kind: 'enemy', type: 'proctor', id: 'grey', x: 20.5, y: 5.5, round: [[20.5, 5.5], [24.5, 5.5, 1]], voice: { kind: 'knock', every: 8, reach: 14 }, if: { flag: 'walk' } },
    { kind: 'enemy', type: 'mites', id: 'eater', x: 3.5, y: 7.5, voice: { kind: 'silence', reach: 2 } },
    { kind: 'enemy', type: 'proctor', id: 'giver', x: 13.5, y: 5.5, gift: 'rule' }, { kind: 'enemy', type: 'proctor', id: 'giver', x: 15.5, y: 5.5, gift: 'dipper' },
    { kind: 'npc', npc: 'frieda', x: 5.5, y: 4.5, face: 90, round: [[5.5, 4.5, 1], [9.5, 4.5, 1]], carries: 'bread' }, { kind: 'npc', npc: 'berta', x: 7.5, y: 6.5, face: 270, pose: 'sit', does: 'rub' }, { kind: 'npc', npc: 'jost', x: 8.5, y: 6.5, face: 270, pose: 'sit' },
    { kind: 'prop', sprite: 'table', id: 'peg', label: 'A peg', x: 3.5, y: 3.5, voice: { kind: 'hum', hz: [147, 151], reach: 6 } },
  ],
};
const PACK = {
  schemaVersion: 2, id: 'tiny_two', version: '2.0.0', name: 'Tiny Two', author: 'The suite',
  maps: [{
    id: 'room', name: 'The Trying Room', w: 16, h: 12, floor: 't_flag', ceil: 't_stone', walls: ['t_stone', 't_cobble'],
    rows: ['1111111111111111', '1S.............1', '1..............1', '1..............1', '1..............1', '1..............1', '1..............1', '1..............1', '1..............1', '1.............X1', '1..............1', '1222222222222221'],
    ambient: 0.2, fog: 12, music: 'dungeon', startDir: 0,
    entities: [
      { kind: 'prop', sprite: 'crates', id: 'crate', label: 'A plain crate', look: 'Only a crate.', x: 4.5, y: 2.5 },
      { kind: 'prop', sprite: 'chest', id: 'box', label: 'A shut box', look: 'It is shut.', x: 6.5, y: 2.5, if: { flag: 'opened', is: false } },
      { kind: 'prop', sprite: 'chest', id: 'box_open', label: 'An open box', look: 'It is empty.', x: 6.5, y: 2.5, scale: 0.8, solid: false, glow: 0.4, if: { flag: 'opened' } },
      { kind: 'prop', sprite: 'sign', id: 'hook', label: 'A bare hook', x: 8.5, y: 2.5 },
      { kind: 'prop', sprite: 'table', id: 'table', label: 'A table', x: 10.5, y: 2.5 },
      { kind: 'npc', npc: 'old', x: 4.5, y: 6.5, if: { flag: 'opened', is: false } }, { kind: 'npc', npc: 'old', x: 12.5, y: 6.5, if: { flag: 'opened' } },
      { kind: 'enemy', type: 'mites', id: 'swarm', x: 12.5, y: 9.5 }, { kind: 'enemy', type: 'mites', id: 'swarm', x: 13.5, y: 10.5 },
      { kind: 'enemy', type: 'hound', id: 'late', x: 2.5, y: 9.5, if: { atLeast: { n: 2, of: ['opened', 'quiet', 'hung'] } } },
    ],
  }, ROAD],
  items: [{ id: 'key', name: 'A long key', desc: 'It opens steam, not doors.', kind: 'key' }, { id: 'rule', name: 'A brass rule', desc: 'Past the red, you shout.', kind: 'key' }, { id: 'dipper', name: 'A dipper', desc: 'One mouthful each.', kind: 'key' },
    { id: 'silica', name: 'Singing silica', desc: 'It hums.', kind: 'trinket', value: 40, burden: { hum: 1.2 } },
    { id: 'bell', name: 'A bell in wool', desc: 'You feel the tongue move.', kind: 'key', burden: { run: true, struck: true, knock: 6, noise: 4, says: 'It speaks.', flag: 'rang', still: { says: 'It keeps its counsel.', flag: 'kept' } } }],
  npcs: [{ id: 'frieda', name: 'Frieda', sprite: 'townswoman', portrait: 'townswoman', own: true, greet: 'Sit or carry.' }, { id: 'berta', name: 'Berta', sprite: 'townswoman', portrait: 'townswoman', own: true, greet: 'Mind his feet.' }, { id: 'jost', name: 'Jost', sprite: 'townsman', portrait: 'townsman', greet: 'He does not look at you.' }, { id: 'old', name: 'Old Reuter', sprite: 'townsman', portrait: 'townsman', own: true, greet: 'Still standing.' }],
  quests: [{ id: 'q', title: 'Trying', rules: [
    { id: 'met', when: { type: 'talk', npc: 'old' }, then: [say('One.'), say('Two.'), { do: 'ask', text: 'Three?', options: [{ text: 'What is this place?', say: 'A room.' }, { text: 'Who were they?', say: 'My crew.', flag: 'asked' }, { text: 'All of them?', say: 'All six.', if: { flag: 'asked' } }, { text: 'I will do it.', say: 'Then do.', flag: 'promised' }, { text: 'I will not.', say: 'No.', flag: 'refused' }] }] },
    { id: 'open', when: { type: 'use', thing: 'box' }, once: false, then: [{ do: 'act', seconds: 2, lines: ['You lift.', 'It gives.'], flag: 'opened', broken: 'You let it go.' }] },
    { id: 'gave', when: { type: 'state' }, if: { flag: 'opened' }, then: [{ do: 'give', modItem: 'key' }, set('one')] },
    { id: 'chain', when: { type: 'state' }, if: { all: [{ flag: 'one' }, { flag: 'two', is: false }] }, then: [set('two')] },
    { id: 'hang', when: { type: 'use', thing: 'hook' }, if: { flag: 'hung', is: false }, once: false, then: [{ do: 'ask', text: 'What do you hang here?', options: [{ text: 'The key.', flag: 'hung', if: { flag: 'opened' } }, { text: 'Your hat.', say: 'It falls off.' }, { text: 'Nothing yet.' }] }] },
    { id: 'hung', when: { type: 'state' }, if: { flag: 'hung' }, then: [{ do: 'take', modItem: 'key' }, { do: 'card', title: 'Hung up', lines: ['It stays.', 'Somewhere, boots stop.'] }] },
    { id: 'down', when: { type: 'slain', foe: 'swarm' }, then: [set('quiet'), say('Now you can hear.')] },
    { id: 'go', when: { type: 'use', thing: 'peg' }, then: [set('walk'), { do: 'give', modItem: 'bell' }] },
    { id: 'given', when: { type: 'pickup', modItem: 'rule' }, then: [say('It is warm.')] },
    { id: 'tab', when: { type: 'use', thing: 'table' }, then: [set('one')] },
  ] }],
};

// ---------------------------------------------------------------- 1. Node: the file
const docs = fs.readFileSync(path.join(ROOT, 'docs', 'mods.md'), 'utf8'), SAMPLE1 = /<!-- example:start -->\s*```json\n([\s\S]*?)```/.exec(docs)[1];
{
  const r = NODE.validate(PACK); assert.deepEqual([r.errors, r.warnings], [[], []], 'the tiny pack is good');
  const t = NODE.exportText(r.mod), again = NODE.validate(t); assert.equal(NODE.exportText(again.mod), t, 'normalising twice changes nothing'); assert.equal(again.hash, r.hash);
  const mixed = clone(PACK); mixed.maps[0].entities.reverse(); assert.equal(NODE.validate(mixed).hash, r.hash, 'two things in one place come out in one order, whatever order they went in');
  const cases = [], add = (name, mut, why) => { const m = clone(PACK); mut(m); cases.push([name, m, why]); };
  const E = (m, i) => m.maps[0].entities[i], Q = (m, i) => m.quests[0].rules[i], M = m => m.maps[0], bad = '<img src=x onerror=alert(1)>';
  // markup, in every new text there is
  add('markup in a label', m => { E(m, 0).label = bad; }, /markup/); add('markup in a look', m => { E(m, 0).look = 'a<b>c'; }, /markup/);
  add('markup in a question', m => { Q(m, 0).then[2].text = bad; }, /markup/); add('markup in an option', m => { Q(m, 0).then[2].options[0].text = '<i>x</i>'; }, /markup/); add('markup in an answer', m => { Q(m, 0).then[2].options[0].say = 'x &lt; y'; }, /markup/);
  add('markup in a card title', m => { Q(m, 5).then[1].title = bad; }, /markup/); add('markup in a card line', m => { Q(m, 5).then[1].lines[1] = 'a`b'; }, /markup/);
  add('markup in an act line', m => { Q(m, 1).then[0].lines[0] = bad; }, /markup/); add('markup in broken', m => { Q(m, 1).then[0].broken = 'a\\b'; }, /markup/);
  add('markup in wall words', m => { M(m).wallWords = [{ wall: 't_stone', text: bad }]; }, /markup/);
  add('markup in a burden', m => { m.items[0].burden = { says: bad }; }, /markup/); add('markup in a burden kept still', m => { m.items[0].burden = { still: { says: bad, flag: 'x' } }; }, /markup/);
  add('a script address in a look', m => { E(m, 0).look = 'go to javascript:alert(1)'; }, /script addresses/); add('a bidi override in a look', m => { E(m, 0).look = 'evil\u202etxt'; }, /markup/);
  add('a look too long', m => { E(m, 0).look = 'x'.repeat(301); }, /too long/); add('a label too long', m => { E(m, 0).label = 'x'.repeat(61); }, /too long/);
  // code, paths, words that are not on a list
  add('`use` given by a file', m => { E(m, 0).use = 'bore'; }, /unknown field/); add('`onDeath` given by a file', m => { E(m, 7).onDeath = 'x'; }, /unknown field/); add('m227 given by a file', m => { E(m, 0).m227 = { look: bad }; }, /unknown field/);
  add('a picture by its path', m => { E(m, 0).sprite = '../../img/x.png'; }, /not on the list/); add('a floor by address', m => { M(m).floor2 = { tex: 'https://x.example/a.png', rects: [[1, 1, 2, 2]] }; }, /one of/);
  add('an unknown voice', m => { E(m, 0).voice = { kind: 'scream' }; }, /one of/); add('a voice by address', m => { E(m, 0).voice = { kind: 'hum', hz: 100, url: 'x' }; }, /unknown field/); add('a hum without a note', m => { E(m, 0).voice = { kind: 'hum' }; }, /needs its note/);
  add('three notes', m => { E(m, 0).voice = { kind: 'hum', hz: [100, 200, 300] }; }, /one or two/); add('a note no ear should have', m => { E(m, 0).voice = { kind: 'hum', hz: 15000 }; }, /out of range/); add('a hum over the whole map', m => { E(m, 0).voice = { kind: 'hum', hz: 99, reach: 'map' }; }, /only a beat/);
  add('a voice outside the map', m => { M(m).voices = [{ kind: 'drip', x: 40, y: 2 }]; }, /out of range/); add('an unknown pose', m => { E(m, 5).pose = 'dance'; }, /one of/); add('an unknown thing to do', m => { E(m, 5).does = 'eval'; }, /one of/); add('an unknown thing to carry', m => { E(m, 5).carries = 'gold'; }, /one of/);
  add('room kind "constructor"', m => { M(m).room = { kind: 'constructor' }; }, /one of/); add('room of another map', m => { M(m).room = { kind: 'work', id: 'tavern' }; }, /unknown field/); add('an unknown way in', m => { M(m).open = 'greening'; }, /one of/);
  add('an unknown chord', m => { M(m).swell = { every: 24, order: ['octave'] }; }, /one of/); add('a swell faster than its chord', m => { M(m).swell = { every: 12, warn: 5, lasts: 12, order: ['fifth'] }; }, /shorter/); add('a lee outside the map', m => { M(m).swell = { every: 24, order: ['fifth'], lees: [[14, 2, 16, 3]] }; }, /out of range/); add('a lee inside out', m => { M(m).swell = { every: 24, order: ['fifth'], lees: [[5, 2, 3, 3]] }; }, /smaller/);
  add('an air of 50', m => { M(m).air = { from: [1, 1], to: [5, 5], high: 50 }; }, /out of range/); add('words for a wall that is not there', m => { M(m).wallWords = [{ wall: 't_brass', text: 'x' }]; }, /no wall/);
  add('a round through a wall', m => { E(m, 7).round = [[2.5, 2.5], [0.5, 0.5]]; }, /inside a wall/); add('a round of one point', m => { E(m, 7).round = [[2.5, 2.5]]; }, /two points/); add('a round of seven', m => { E(m, 7).round = Array(7).fill([2.5, 2.5]); }, /too many/);
  add('a gift of something not in the pack', m => { E(m, 7).gift = 'sword'; }, /no such item/); add('a burden of 99', m => { m.items[0].burden = { noise: 99 }; }, /out of range/); add('a burden on a foe', m => { E(m, 7).burden = { noise: 1 }; }, /unknown field/);
  // conditions and rules
  add('a flag nothing sets', m => { E(m, 0).if = { flag: 'ghost' }; }, /ever sets/); add('atLeast of flags that do not exist', m => { E(m, 0).if = { atLeast: { n: 1, of: ['ghost', 'spook'] } }; }, /ever sets/); add('atLeast more than there are', m => { E(m, 0).if = { atLeast: { n: 3, of: ['one', 'two'] } }; }, /out of range/); add('atLeast the same flag twice', m => { E(m, 0).if = { atLeast: { n: 2, of: ['one', 'one'] } }; }, /twice/);
  add('a condition on the game\'s own flag', m => { E(m, 0).if = { flag: 'mod:other:f_x' }; }, /lowercase/); add('a condition of nine', m => { E(m, 0).if = { all: Array(9).fill({ flag: 'one' }) }; }, /too many/); add('a condition inside a condition', m => { E(m, 0).if = { all: [{ all: [{ flag: 'one' }] }] }; }, /unknown field/); add('an empty condition', m => { E(m, 0).if = { all: [] }; }, /at least one/);
  add('a state rule that fires again', m => { Q(m, 2).once = false; }, /fires once/); add('a state rule with nothing to wait for', m => { delete Q(m, 2).if; }, /waits for/); add('two state rules that set each other', m => { Q(m, 3).if = { flag: 'one' }; Q(m, 2).if = { flag: 'two' }; }, /round and round/);
  add('a slain rule for nobody', m => { Q(m, 6).when.foe = 'crate'; }, /no foe/); add('a use rule for nothing', m => { Q(m, 1).when.thing = 'swarm'; }, /no thing/); add('a use rule with a place', m => { Q(m, 1).when.x = 3; }, /not used/); add('a talk rule with a thing', m => { Q(m, 0).when.thing = 'box'; }, /only a use/);
  add('take of a thing of the game\'s', m => { Q(m, 5).then[0] = { do: 'take', item: 'tonic' }; }, /unknown field/); add('take of a thing not in the pack', m => { Q(m, 5).then[0].modItem = 'coil'; }, /no such item/); add('an option that runs a rule', m => { Q(m, 0).then[2].options[0].then = [say('x')]; }, /unknown field/); add('nine options', m => { Q(m, 0).then[2].options = Array(9).fill({ text: 'x' }); }, /too many/); add('two questions to a rule', m => { Q(m, 0).then = [Q(m, 0).then[2], Q(m, 0).then[2]]; }, /only one ask/);
  add('an act that sets nothing', m => { delete Q(m, 1).then[0].flag; }, /required/); add('a farm of gold on a thing', m => { Q(m, 1).then = [{ do: 'gold', amount: 50 }]; }, /once:true/); add('a full name too long for co-op', m => { m.id = 'x'.repeat(24); m.quests[0].id = 'q'.repeat(20); Q(m, 7).id = 'r'.repeat(20); }, /too long/); add('49 flags', m => { for (let i = 0; i < 9; i++) m.quests[0].rules.push({ id: 'z' + i, when: { type: 'use', thing: 'table' }, then: Array.from({ length: 6 }, (_, j) => set('z' + i + '_' + j)) }); }, /too many distinct/);
  add('an act that could be broken for good', m => { Q(m, 1).once = true; }, /once: false/); add('an act that says nothing of once', m => { delete Q(m, 1).once; }, /once: false/); add('an act set going by a state', m => { Q(m, 2).then = [{ do: 'act', seconds: 2, flag: 'one' }]; }, /once: false/);
  add('two rules whose names read alike', m => { m.quests.push({ id: 'q_a', title: 'x', rules: [{ id: 'b', when: { type: 'use', thing: 'table' }, then: [say('x')] }] }); Q(m, 7).id = 'a_b'; }, /reads the same/); add('a zero-width letter', m => { E(m, 0).look = 'java\u200bscript'; }, /invisible/);
  for (const hz of [416, 417, 418, 208, 208.5, 834, [100, 417.5]]) add('a hum at ' + hz, m => { E(m, 0).voice = { kind: 'hum', hz }; }, /keep that note/);
  add('an `after` in words', m => { Q(m, 5).then[1].after = '2'; }, /must be a number/); add('two cards that wait', m => { Q(m, 5).then = [0, 1].map(() => ({ do: 'card', title: 'x', lines: ['y'], after: 1 })); }, /only one card/); add('an `after` on a say', m => { Q(m, 6).then[1].after = 2; }, /unknown field/);
  add('one who listens and does not walk', m => { E(m, 7).listens = true; }, /on a round/); add('a use rule on nobody', m => { Q(m, 1).when = { type: 'use', npc: 'ghost' }; }, /no such NPC/); add('a use rule on a thing and a person', m => { Q(m, 1).when = { type: 'use', npc: 'old', thing: 'box' }; }, /not both/); add('an article in words', m => { m.items[0].the = 'no'; }, /true or false/);
  add('a version of 3', m => { m.schemaVersion = 3; }, /versions 1 and 2/); add('version "2"', m => { m.schemaVersion = '2'; }, /unsupported/); add('a third dimension of nesting', m => { let o = E(m, 0); for (let i = 0; i < 30; i++) o = o.if = {}; }, /nested/);
  for (const [name, m, why] of cases) { let v; try { v = NODE.validate(m); } catch (e) { assert.fail(name + ' threw ' + e.message); } assert.equal(v.ok, false, name + ' must be refused'); assert.equal(v.mod, null); assert.match(v.errors.join(' | '), why, name + ' is refused for the right reason: ' + v.errors.join(' | ')); }
  assert.ok(cases.length >= 60); { const m = clone(PACK); m.quests[0].rules[5].then[1].after = 9; const v = NODE.validate(m); assert.ok(v.ok && v.warnings.length === 1 && v.mod.quests[0].rules[5].then[1].after === 4, 'four seconds at most'); m.quests[0].rules[5].then[1].after = 0; assert.equal(NODE.validate(m).hash, NODE.validate(PACK).hash, 'none is none'); }
  { const m = clone(PACK); m.maps[0].entities[0].voice = { kind: 'hum', hz: [210, 415] }; assert.ok(NODE.validate(m).ok, 'beside that note is allowed'); }
  // a version 1 file that uses any of it is refused as it always was; the version 1 example is what it was, to the letter
  for (const [k, f] of [['a label', m => { m.maps[0].entities[4].label = 'x'; }], ['an if', m => { m.maps[0].entities[4].if = { flag: 'warned' }; }], ['a use rule', m => { m.quests[0].rules[0].when = { type: 'use', thing: 'x' }; }], ['a card', m => { m.quests[0].rules[0].then = [{ do: 'card', title: 'x', lines: ['y'] }]; }], ['a new wall', m => { m.maps[0].walls[0] = 't_brick'; }], ['the air', m => { m.maps[0].air = {}; }], ['own', m => { m.npcs[0].own = true; }], ['a counted if', m => { m.quests[0].rules[1].if = { all: [{ flag: 'warned' }] }; }]]) { const m = JSON.parse(SAMPLE1); f(m); assert.equal(NODE.validate(m).ok, false, 'version 1 with ' + k); }
  assert.equal(NODE.validate(SAMPLE1).hash, 3470979142, 'the version 1 example has the hash the game gave it before Phase 227: a save made in it still opens');
  // the schema files, and the example in the docs, say what the validator does
  const S = {}; for (const k of ['mod', 'map', 'enemy', 'quest']) S[k] = JSON.parse(fs.readFileSync(path.join(ROOT, 'schemas', k + '.v2.json'), 'utf8'));
  const V = NODE.V2, L = V.LIM, P = S.map.properties, [en, it, pr, np] = S.map.$defs.entity.oneOf, same = (a, b, w) => assert.deepEqual(a, b, 'schema and validator agree on ' + w);
  same(P.walls.items.enum, V.WALL_TEX, 'walls'); same(P.floor.enum, V.FLOOR_TEX, 'floors'); same(pr.properties.sprite.enum, V.PROPS, 'props'); same(en.properties.type.enum, NODE.ENEMY_BASES, 'foes'); same(np.properties.pose.enum, V.POSES, 'poses'); same(np.properties.does.enum, V.DOES, 'does'); same(np.properties.carries.enum, V.CARRIES, 'carries'); same(S.map.$defs.voice.properties.kind.enum, V.VOICES, 'voices'); same(P.room.properties.kind.enum, V.ROOM_KINDS, 'rooms'); same(P.swell.properties.order.items.enum, V.CHORDS, 'chords'); same(it.properties.if, { $ref: '#/$defs/if' }, 'an item\'s if');
  same(S.mod.$defs.npc.properties.sprite.enum, V.NPC_SPRITES, 'people'); same(S.mod.$defs.npc.properties.portrait.enum, V.PORTRAITS, 'portraits'); same(S.mod.$defs.item.properties.sprite.enum, V.ITEM_SPRITES, 'items'); same(S.quest.$defs.when.oneOf.map(w => w.properties.type.const), V.TRIGGERS, 'triggers'); same(S.quest.$defs.effect.oneOf.map(w => w.properties.do.const), V.EFFECTS, 'effects');
  same([S.mod.properties.schemaVersion.const, S.mod.properties.npcs.maxItems, P.entities.maxItems, S.quest.properties.rules.maxItems, S.mod['x-limits'].distinctFlags], [2, L.npcs, L.entities, L.rules, L.flags], 'the limits');
  const ex = NODE.validate(/<!-- example2:start -->\s*```json\n([\s\S]*?)```/.exec(docs)[1]); assert.deepEqual([ex.errors, ex.warnings], [[], []], 'the version 2 example in docs/mods.md is good');
  assert.ok(!/Math\.random/.test(fs.readFileSync(path.join(ROOT, 'js', 'mods.js'), 'utf8')), 'no draw of chance in the loader');
  console.log('PASS files: ' + cases.length + ' hostile files of version 2 refused, each for its own reason; version 1 still has none of it');
}
if (process.env.MODS227_ONLY === 'node') return;

// ---------------------------------------------------------------- 2. the game
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
async function newGame(page, name) {
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000').replace(/\/$/, '') + '/?nosw=1');   // no service worker: the suite answers for the packs' own files itself
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && typeof MODS !== 'undefined', null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill(name);
  await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
  await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
    const choice = page.locator('#create-panel .list button').first();
    if (await choice.count()) await choice.click();
    else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
  }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
  await page.waitForTimeout(500);
}
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errors = [], warns = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (/mods:|air227/.test(m.text())) warns.push(m.text()); });
    await newGame(page, 'Two Tester');
    await page.evaluate(() => {
      window.check = (ok, text) => { if (!ok) throw new Error(text); };
      window.clone = o => JSON.parse(JSON.stringify(o));
      window.play = () => { hide('#event'); closeModal(); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; G.escapeTimer = 0; G.touch.fx = G.touch.fy = 0; G.vel.x = G.vel.y = 0; };
      window.heard = []; const _m = msg; msg = function (t, c) { heard.push(t); return _m.apply(this, arguments); };
      window.F = n => G.flags['mod:tiny_two:f_' + n] === true;
      window.thing = id => G.ents.find(e => e.m227 && e.m227.id === id && !e.hidden);
      window.to = e => { Engine.cam.x = e.x; Engine.cam.y = e.y + 1.1; Engine.cam.dir = -Math.PI / 2; Engine.cam.pitch = 0; G.vel.x = G.vel.y = 0; };
      window.run = s => { for (let i = 0; i < Math.round(s * 30); i++) { G.player.hp = Math.max(G.player.hp, 20); update(1 / 30); } };
      window.pick = t => { const b = Array.from(document.querySelectorAll('#event-panel button, [data-choice]')).find(x => x.textContent === t && x.offsetParent); check(b, 'no such answer: ' + t + ' among ' + Array.from(document.querySelectorAll('#event-panel button, [data-choice]')).map(x => x.textContent).join(' / ')); b.click(); };
      window.offered = () => Array.from(document.querySelectorAll(G.state === 'dialogue' ? '[data-choice]' : '#event-panel button')).map(x => x.textContent);
      window.still = () => { for (const e of G.ents) if (e.kind === 'enemy') e.stun = 1e6; };
      // the page's own clock would play between two steps of the suite: only run() moves the world from here on
      window.__raf = requestAnimationFrame; requestAnimationFrame = () => 0;
    });
    await page.evaluate((pack) => { play(); const r = MODS.install(pack); check(r.ok, r.errors.join(';')); check(!r.warnings.length, 'warnings: ' + r.warnings.join(';')); const e = MODS.enter('tiny_two', 'room'); check(e.ok, e.why); still(); }, PACK);

    // looking and using, through the game's own Use key
    await page.evaluate(() => {
      heard.length = 0; to(thing('crate')); interact(); check(heard.join('|') === 'Only a crate.', 'a look is said, once: ' + heard.join('|'));
      check(G.ents.filter(e => e.m227 && /^box/.test(e.m227.id) && !e.hidden).length === 1 && thing('box') && !thing('box_open'), 'only the shut box is there');
      check(G.ents.filter(e => e.kind === 'npc' && !e.hidden).length === 1, 'he is in one place'); check(!thing('late'), 'the late one is not there yet');
      const b = G.ents.find(e => e.m227 && e.m227.id === 'box_open'); check(b.scale === 0.8 && b.solid === false && b.glow === 0.4 && b.use === 'mod227' && b.label === 'An open box', 'what the file said of it');
    });
    // an act: broken by a step, by a blow, by a panel; finished by standing still
    await page.evaluate(() => {
      const go = () => { play(); heard.length = 0; to(thing('box')); interact(); run(1.2); check(MODS.acting() && MODS.acting().k > 0.5, 'it is under way'); check(heard.join('|') === 'You lift.|It gives.', 'its lines, in their time: ' + heard.join('|')); check(document.getElementById('mods-act'), 'and is shown'); heard.length = 0; };
      const broke = w => { check(!MODS.acting() && !F('opened') && heard.includes('You let it go.') && !document.getElementById('mods-act'), 'broken by ' + w + ': ' + heard.join('|')); };
      go(); Engine.cam.x += 0.7; run(0.1); broke('a step');
      go(); G.player.hp -= 5; { const h = G.player.hp; update(1 / 30); G.player.hp = h; } broke('a blow');
      go(); renderInventory(); G.state = 'panel'; for (let i = 0; i < 20; i++) update(1 / 30); play(); run(0.1); broke('a panel');
      go(); run(1); check(!MODS.acting() && F('opened'), 'finished');
      check(G.has('mod:tiny_two:key') && F('one') && F('two'), 'the state rules follow, one from another');
      check(!thing('box') && thing('box_open'), 'the box is open'); check(G.ents.filter(e => e.kind === 'npc' && !e.hidden).map(e => e.x).join() === '12.5', 'and he has moved, and is in one place');
    });
    // a question on a thing, the thing given up, the card, and the third place filled by a count
    await page.evaluate(() => {
      play(); to(thing('hook')); interact(); check(G.state === 'event' && offered().join('|') === 'The key.|Your hat.|Nothing yet.', 'the question: ' + offered().join('|')); check(document.querySelector('#event-panel h2').textContent === 'A bare hook', 'asked by the hook');
      pick('Your hat.'); check(G.state === 'event' && document.querySelector('#event-panel p').innerHTML === 'It falls off.<br><br>What do you hang here?' && offered().join('|') === 'The key.|Nothing yet.', 'a wrong answer leaves the rest open, and the question under it'); pick('Nothing yet.'); check(G.state === 'play' && !F('hung'), 'let be');
      interact(); pick('The key.'); check(F('hung') && !G.has('mod:tiny_two:key'), 'hung, and out of the pack'); check(G.state === 'event' && document.querySelector('#event-panel h2').textContent === 'Hung up' && document.querySelectorAll('#event-panel br').length === 2, 'the card'); pick('Go on.');
      check(thing('late'), 'two of three: the late one has come'); heard.length = 0; interact(); check(!heard.length && G.state === 'play', 'a hook with no words and no rule left says nothing of its own');
    });
    // talk: each line its own; questions that stay, and an answer that closes
    await page.evaluate(() => {
      play(); const e = G.ents.find(x => x.kind === 'npc' && !x.hidden); to(e); talk(e);
      const log = () => Array.from(document.querySelectorAll('#dlg-log > div')).map(d => d.textContent);
      check(log().join('|') === 'One.|Two.|Three?', 'each line on its own: ' + log().join('|')); check(offered().join('|') === 'What is this place?|Who were they?|I will do it.|I will not.', offered().join('|'));
      pick('What is this place?'); check(log().slice(-1)[0] === 'A room.' && offered().join('|') === 'Who were they?|I will do it.|I will not.', 'the others stay, and are shown: ' + offered().join('|'));
      pick('Who were they?'); check(offered()[0] === 'All of them?', 'a question that waited for an answer opens: ' + offered().join('|')); pick('All of them?');
      pick('I will do it.'); check(F('promised') && offered().length === 0, 'an answer closes it: nobody says yes and no'); document.getElementById('d-bye').click(); check(G.state === 'play', 'goodbye');
      talk(e); check(log().join('|') === 'Still standing.', 'then his greeting'); document.getElementById('d-bye').click();
    });
    // slain: only when all of them are down
    await page.evaluate(() => {
      const s = G.ents.filter(e => e.m227 && e.m227.id === 'swarm'); killEnemy(s[0]); check(!F('quiet'), 'one is not all'); heard.length = 0; killEnemy(s[1]); check(F('quiet') && heard.includes('Now you can hear.'), 'both are');
    });
    // saved and loaded, inside
    await page.evaluate(() => {
      play(); to(thing('box_open')); const d = clone(snapshotGame()); check(!/m227|Only a crate/.test(JSON.stringify(d)), 'nothing of the file goes into a save');
      restoreGame(d); check(G.mapId === 'mod:tiny_two:room' && thing('box_open') && !thing('box') && thing('late') && thing('crate').m227.look === 'Only a crate.', 'after a load it stands as it stood');
      check(MODS.on({ flag: 'hung' }) && !MODS.on({ all: [{ flag: 'hung' }, { flag: 'refused' }] }) && MODS.on({ atLeast: { n: 2, of: ['hung', 'one', 'refused'] } }), 'MODS.on answers for the dungeon you are in');
      MODS.leave(); check(!MODS.on({ flag: 'hung' }), 'and outside it says no');
      const ED = MODS.ED, norm = MODS.validate(MODS.get('tiny_two')).mod; MODS.modToDraft(norm); const x = MODS.validateDraft(); check(x.ok && MODS.exportText(x.mod) === MODS.exportText(norm), 'the editor carries version 2 through untouched');
    });
    // a solid thing does not come to be where you stand; and a quotation mark opens nothing
    await page.evaluate((pack) => {
      const p = clone(pack), q = 'x" onmouseover="window.__pwned=1" y="'; p.id = 'tiny_mark'; p.items[0].desc = q; p.items[0].name = 'K' + q; p.npcs.forEach(n => { n.greet = q; n.name = 'N' + q; }); p.maps[0].name = 'M' + q; p.maps[0].entities[3].label = q; p.quests[0].rules[4].then[0].options[1] = { text: q, say: q }; p.quests[0].rules[5].then[1].title = q;
      p.maps[0].entities.push({ kind: 'prop', sprite: 'crates', id: 'wall', x: 3.5, y: 8.5, if: { flag: 'two' } });
      const r = MODS.install(p); check(r.ok, r.errors.join(';')); play(); MODS.enter('tiny_mark', 'room'); still(); const bare = () => { check(!document.querySelector('[onmouseover]'), 'an attribute was made of a pack\'s words'); };
      to(thing('hook')); interact(); bare(); pick(p.quests[0].rules[4].then[0].options[1].text); bare(); play(); G.give('mod:tiny_mark:key'); renderInventory(); bare(); play(); const n = G.ents.find(e => e.kind === 'npc' && !e.hidden && e.m227); to(n); talk(n); bare(); play(); MODS.panel(); bare(); renderMenu(); bare(); play();
      Engine.cam.x = 3.5; Engine.cam.y = 8.5; G.flags['mod:tiny_mark:f_two'] = true; run(1); check(!thing('wall') && !solidAt(3.6, 8.5, null), 'it waits'); Engine.cam.x = 5.5; run(1); check(thing('wall'), 'and comes when you have stepped away');
      MODS.leave(); MODS.remove('tiny_mark'); check(window.__pwned === undefined, 'nothing ran');
    }, PACK);
    console.log('PASS game: look, use, acts broken three ways, state rules, counted conditions, questions, cards, take, slain, save and load, the editor');
    // ---- the second map
    const r2 = await page.evaluate(() => {
      const out = {}; play(); check(MODS.enter('tiny_two', 'road').ok, 'the road'); const giver = G.ents.find(e => e.m227 && e.m227.gift === 'rule'), giver2 = G.ents.find(e => e.m227 && e.m227.gift === 'dipper'), who = n => G.ents.find(e => e.kind === 'npc' && e.id.endsWith(':' + n));
      giver.passive = giver2.passive = true; giver.state = giver2.state = 'passive'; G.ents.find(e => e.m227 && e.m227.id === 'eater').stun = 1e6;
      const rolls = () => { let n = 0; const _r = Math.random; Math.random = function () { n++; return _r(); }; return () => { Math.random = _r; return n; }; };
      // people: she walks her round with a loaf out and nothing back; she who rubs his hands moves, he does not
      const f = who('frieda'), b = who('berta'), j = who('jost'), xs = [], bread = [], hands = new Set(), his = new Set();
      Engine.cam.x = 2.5; Engine.cam.y = 1.5; check(/_l160s/.test(b.sprite) && /_l160s/.test(j.sprite), 'they sit: ' + b.sprite + ' ' + j.sprite); check(Math.abs(b.facing + Math.PI / 2 - Math.PI * 2) < 0.01, 'facing as they were set');
      for (let i = 0; i < 30 * 16; i++) { run(1 / 30); xs.push(f.x); const l = G.ents.find(e => e.sprite === 'p9p_bread'); bread.push([f.x, !l.hidden, f.facing]); hands.add(b.sprite); his.add(j.sprite); }
      check(Math.max(...xs) > 9.3 && Math.min(...xs) < 5.7 && xs.slice(-200).some((x, i, a) => i && x < a[i - 1]), 'she walks there and back: ' + Math.min(...xs) + ' to ' + Math.max(...xs));
      check(bread.filter(q => q[1]).length > 60 && bread.every(q => !q[1] || Math.abs(q[2]) < 0.3), 'the loaf goes one way only'); check(hands.size === 2 && his.size === 1, 'she rubs his hands; he does not move');
      GFX.reduceMotion = true; run(1); hands.clear(); for (let i = 0; i < 60; i++) { run(1 / 30); hands.add(b.sprite); } check(hands.size === 1, 'and under Reduce motion she holds them'); GFX.reduceMotion = false;
      // a person of a pack answers for himself
      to(f); talk(f); const seen = Array.from(document.querySelectorAll('#modal-panel .btns button, #modal-panel .topics button')).filter(x => x.offsetParent).map(x => x.id || x.textContent); check(seen.join() === 'd-bye', 'only Goodbye: ' + seen.join()); document.getElementById('d-bye').click();
      talk(j); check(Array.from(document.querySelectorAll('#modal-panel #d-where')).some(x => x.offsetParent), 'one who is not `own` still answers as a townsman'); document.getElementById('d-bye').click();
      // the gift: once, with the pickup rules; and out of a dead hand on to the floor
      heard.length = 0; check(MODS.gift(giver) && !MODS.gift(giver) && G.has('mod:tiny_two:rule') && heard.includes('It is warm.'), 'given once'); const n0 = G.ents.length; killEnemy(giver); check(!G.ents.slice(n0).some(e => e.item === 'mod:tiny_two:rule'), 'he has nothing left to drop');
      killEnemy(giver2); const d = G.ents.find(e => e.kind === 'item' && e.item === 'mod:tiny_two:dipper'); check(d && Math.abs(d.x - giver2.x) < 0.01, 'it falls where he stood'); check(!MODS.gift(giver2), 'and is not given too');
      // the air: the floor of your noise, and a thing that hums
      const settle = (x, y, s) => { play(); Engine.cam.x = x; Engine.cam.y = y; run(s); return G.noise; };
      MODS.leave(); play(); MODS.enter('tiny_two', 'road'); for (const e of G.ents) if (e.kind === 'enemy' && !(e.m227 && e.m227.id === 'grey')) e.stun = 1e6;
      out.near = settle(1.5, 1.5, 2.5); G.give('mod:tiny_two:silica'); out.hum = settle(1.5, 1.5, 0.4); G.take('mod:tiny_two:silica');
      return out;
    });
    assert.ok(r2.near < 1.3 && r2.hum > r2.near + 1, 'standing at the head of the road: ' + JSON.stringify(r2));
    const sw = await page.evaluate(() => {
      const out = [], walk = lee => { MODS.leave(); play(); MODS.enter('tiny_two', 'road'); for (const e of G.ents) if (e.kind === 'enemy') e.stun = 1e6; let top = 0, hounds = G.ents.filter(e => e.type === 'hound').length; const line = [];
        for (let i = 0; i < 30 * 40; i++) { play(); Engine.cam.x = lee ? 28 : 25; Engine.cam.y = lee ? 1.6 : 4.5; run(1 / 30); for (const e of G.ents) if (e.type === 'hound') e.stun = 1e6; top = Math.max(top, G.noise); line.push(G.noise); }
        return { top, came: G.ents.filter(e => e.type === 'hound').length - hounds, at2: line[59] }; };
      return { open: walk(false), lee: walk(true) };
    });
    assert.ok(sw.open.top > 9 && sw.open.came >= 1, 'a tritone on the open road is heard, and they come: ' + JSON.stringify(sw)); assert.ok(sw.lee.top < 5 && sw.lee.came === 0, 'in a lee nothing does');
    // his round, his knock, and the bell that answers
    await page.evaluate(() => {
      MODS.leave(); play(); MODS.enter('tiny_two', 'road'); for (const e of G.ents) if (e.kind === 'enemy' && !(e.m227 && e.m227.id === 'grey')) e.stun = 1e6;
      check(!thing('grey'), 'he is not here yet'); to(thing('peg')); interact(); const g = thing('grey'); check(g && G.has('mod:tiny_two:bell'), 'he has come, and you have the bell'); g.stun = 0;
      Engine.cam.x = 1.6; Engine.cam.y = 1.6; let lo = 99, hi = 0, stood = 0, last = g.x; const n = 30 * 40; const _r = Math.random; let rolls = 0; Math.random = function () { rolls++; return _r(); }; const r0 = rolls;
      const nmy = enemyUpdate; for (let i = 0; i < n; i++) { play(); Engine.cam.x = 1.6; Engine.cam.y = 1.6; G.noise = 0; run(1 / 30); lo = Math.min(lo, g.x); hi = Math.max(hi, g.x); if (AIR227.holds(g)) { check(Math.abs(g.x - last) < 1e-6, 'he stands to knock'); stood++; } last = g.x; }
      Math.random = _r; check(lo < 20.8 && hi > 24.2 && g.state === 'idle' && Math.abs(g.y - 5.5) < 0.2, 'he walks his round: ' + lo + ' to ' + hi + ' ' + g.state); check(stood > 60, 'and stands to listen');
      // still: it keeps its counsel. walking: it rings. running: it rings. struck: it rings.
      const beside = () => { play(); Engine.cam.x = g.x - 4; Engine.cam.y = 2.2; g.state = 'idle'; g.stun = 0; g.gaze = 0; G.player.hp = G.player.hpMax; };
      const until = (w, s) => { for (let i = 0; i < s * 30; i++) { if (w()) return true; } return false; };
      heard.length = 0; check(until(() => { beside(); g.alertT = 0; update(1 / 30); return heard.includes('It keeps its counsel.'); }, 20), 'he knocks, you stand, it is said'); check(!heard.includes('It speaks.') && !F('rang') && F('kept'), 'it did not ring');
      heard.length = 0; let dir = 1; check(until(() => { beside(); G.keys = { shift: !!G.opts.alwaysRun, w: true }; Engine.cam.dir = Math.PI / 2 * (dir = -dir); update(1 / 30); return heard.includes('It speaks.'); }, 30), 'he knocks, you walk, it rings'); check(F('rang'), 'and it is remembered'); check(G.noise > 3.5, 'and it is loud: ' + G.noise); check(g.state === 'investigate' || g.state === 'chase', 'and he comes to it: ' + g.state);
      const quiet = () => { g.hidden = true; g.stun = 1e6; play(); run(3.2); heard.length = 0; };
      quiet(); G.player.hp -= 6; G.touch.fy = 0; { const h = G.player.hp; update(1 / 30); G.player.hp = h; } check(heard.includes('It speaks.'), 'struck, it rings');
      quiet(); run(2); check(!heard.includes('It speaks.'), 'standing, it does not'); for (let i = 0; i < 30; i++) { G.keys = { shift: !G.opts.alwaysRun, w: true }; Engine.cam.x = 12; Engine.cam.y = 3; G.player.fat = 50; update(1 / 30); } check(heard.includes('It speaks.'), 'running, it rings'); play();
      // the silence round the eater of sound: your own foot makes none
      const e = G.ents.find(x => x.m227 && x.m227.id === 'eater'); check(QUIET224.hushed(e.x + 1, e.y) && !QUIET224.hushed(e.x + 3, e.y), 'a silence, two cells about it');
      check(AIR227.voices().length <= 4, 'four voices at most'); MODS.leave(); check(AIR227.voices().length === 0 && AIR227.floor() === 0 && !QUIET224.hushed(e.x, e.y), 'and nothing of it outside');
      const N0 = G.noise; run(3); check(G.noise < 1.6, 'the bar is the game\'s own again: ' + G.noise);
    });
    console.log('PASS road: rounds, loaf, sitting and rubbing, own talk, gifts, the air and its swells, the hounds, the bell (still, walking, running, struck), the silence');
    // ---- the room itself, the words of its walls, the door that shuts with the Greening, and what is left behind: nothing
    await page.evaluate((pack) => {
      const p = clone(pack), M = p.maps[0]; p.id = 'tiny_room'; p.version = '2.0.1'; M.open = 'reach'; M.wallWords = [{ wall: 't_cobble', text: 'Somebody built this to be let alone.' }]; M.floor2 = { tex: 't_wood', rects: [[3, 3, 5, 4]] }; M.room = { kind: 'work', ceil: 1.25, seats: 'bench' };
      const keys = () => JSON.stringify([Object.keys(ITEMS), Object.keys(ENEMIES), Object.keys(NPCS), Object.keys(LIVED160.ROOMS), Object.keys(G.maps)]), before = keys();
      const r = MODS.install(p); check(r.ok && !r.warnings.length, r.errors.join(';') + r.warnings.join(';')); const id = 'mod:tiny_room:room'; check(LIVED160.ROOMS[id] && LIVED160.ROOMS[id].own === true, 'a lived-in room, its own');
      play(); check(MODS.enter('tiny_room', 'room').ok, 'in'); still(); check(G.map.floorTextures[G.map.floorCells[3 * G.map.w + 4]] === 't_wood' && G.map.floorTextures[G.map.floorCells[6 * G.map.w + 4]] === 't_flag', 'two floors'); check(Math.abs(G.map.ceilAt(5, 5) - 1.25) < 0.01, 'its ceiling: ' + G.map.ceilAt(5, 5));
      check(wallLabel({ tex: 't_cobble' }) === 'Somebody built this to be let alone.' && wallLabel({ tex: 't_stone' }) === 'Cold stone.', 'its walls speak, and only those'); run(1);
      check(G.ents.filter(e => e.kind === 'npc' && !e.m227 && !e.companion).length === 0, 'nobody of the game\'s has come to sit in it: ' + G.ents.filter(e => e.kind === 'npc' && !e.m227).map(e => e.id).join());
      MODS.leave(); check(wallLabel({ tex: 't_cobble' }) !== 'Somebody built this to be let alone.', 'outside, the game\'s own words');
      G.flags.greening = true; const no = MODS.enter('tiny_room', 'room'), other = MODS.enter('tiny_two', 'room'); check(!no.ok && /The ground has taken Oakhaven/.test(no.why), 'shut by the Greening: ' + no.why); check(other.ok, 'the other is not'); MODS.leave(); delete G.flags.greening;
      check(MODS.remove('tiny_room') && keys() === before, 'taken out, it leaves nothing'); check(MODS.setEnabled('tiny_two', false) && !Object.keys(LIVED160.ROOMS).concat(Object.keys(ITEMS), Object.keys(NPCS), Object.keys(G.maps)).some(k => /^mod:tiny/.test(k)), 'switched off, nor does the other'); MODS.setEnabled('tiny_two', true);
    }, PACK);
    // a pack younger than the game: a name it has no picture for is said, and done without
    await page.evaluate((pack) => { const p = clone(pack); p.id = 'tiny_young'; const real = Engine.sprites.crates; delete Engine.sprites.crates; const r = MODS.install(p); check(r.ok && r.warnings.some(w => /no picture "crates"/.test(w)), 'said: ' + r.warnings.join()); play(); check(MODS.enter('tiny_young', 'room').ok && G.ents.some(e => e.sprite === 'crates' && e.hidden) && !thing('crate'), 'and done without'); Engine.sprites.crates = real; MODS.leave(); MODS.remove('tiny_young'); }, PACK);
    console.log('PASS room: ceiling, two floors, wall words, the shut door, nothing left behind, a missing picture');

    // ---- (the safety review) a pack taken out with its things in your keeping; a new copy over the one you stand in; no end of cards or of logbook
    await page.evaluate((pack) => {
      const say = text => ({ do: 'say', text }), p = clone(pack), id = 'mod:tiny_out:', I = n => ({ id: id + n, n: 1 }), P = G.player; p.id = 'tiny_out';
      const fill = () => { P.inv.push(I('key'), { id: 'tonic', n: 2 }); P.houseStorage = [I('rule'), { id: 'honey', n: 1 }]; P.crime = P.crime || {}; P.crime.evidence = { inv: [I('dipper')], weapons: [], armor: {} }; };
      const clean = w => { const s = JSON.stringify([P.inv, P.houseStorage, P.crime.evidence]); check(!/tiny_out/.test(s), w + ' leaves nothing of it anywhere: ' + s); check(G.has('tonic') && P.houseStorage.length === 1, 'and what is the game\'s stays'); renderInventory(); play(); P.crime.evidence = null; };
      let told = 0; const _s = SYNC19.sendAction, _g = SYNC19.isGuest;
      for (const [w, out] of [['Disable', () => MODS.setEnabled('tiny_out', false)], ['Remove', () => MODS.remove('tiny_out')]]) { check(MODS.install(p).ok, 'in'); MODS.setEnabled('tiny_out', true); play(); fill(); renderInventory(); play(); check(out(), w); clean(w); }
      MODS.install(p); SYNC19.isGuest = () => true; SYNC19.sendAction = (a) => { if (a.a === 'p.m227') told++; return true; }; MODS.setEnabled('tiny_out', false); MODS.remove('tiny_out'); SYNC19.isGuest = _g; SYNC19.sendAction = _s; check(told === 2, 'a guest tells the host of both: ' + told);
      // standing in it
      play(); MODS.install(p); MODS.enter('tiny_out', 'road'); const less = clone(p); less.version = '3.0.0'; const r = MODS.install(less); check(!r.ok && /Leave it first/.test(r.errors[0]) && MODS.get('tiny_out').version === '2.0.0' && ITEMS[id + 'rule'], 'refused while you stand in it: ' + r.errors); run(0.5); MODS.leave(); check(MODS.install(less).ok, 'and taken when you have left'); MODS.remove('tiny_out');
      // a file that would be too large to read back
      const big = clone(p); big.quests = big.quests.concat(Array.from({ length: 6 }, (_, i) => ({ id: 'b' + i, title: 'x', rules: Array.from({ length: 32 }, (_, j) => ({ id: 'r' + j, when: { type: 'enter', map: 'road', x: 1, y: 1 }, then: [say('w'.repeat(300)), say('w'.repeat(200))] })) }))); let n = 0; for (const q of big.quests.slice(1)) for (const u of q.rules) if (JSON.stringify(big).length < 130700) u.then.push(say('w'.repeat(Math.min(300, 130900 - JSON.stringify(big).length)))); 
      const v = MODS.validate(JSON.stringify(big)), kept = MODS.list().length, w = MODS.install(JSON.stringify(big)); check(v.ok && JSON.stringify(v.mod).length > MODS.LIM.fileChars, 'the file is under the cap and what it makes is over: ' + v.errors + JSON.stringify(big).length); check(!w.ok && /too large/.test(w.errors[0]) && MODS.list().length === kept, 'refused at the door, not lost at the next load');
      // cards, and a logbook
      const f = clone(p); f.id = 'tiny_flood'; f.quests = Array.from({ length: 4 }, (_, i) => ({ id: 'c' + i, title: 'x', rules: Array.from({ length: 32 }, (_, j) => ({ id: 'r' + j, when: { type: 'use', thing: 'table' }, once: false, then: [{ do: 'card', title: 'x', lines: ['y'] }, { do: 'journal', text: 'Line ' + (j % 2) }] })) })).concat(clone(p).quests);
      check(MODS.install(f).ok, 'the flood'); MODS.enter('tiny_flood', 'room'); still(); to(thing('table')); const j0 = G.journal.length; interact(); let cards = 0; while (G.state === 'event' && cards < 500) { cards++; Array.from(document.querySelectorAll('#event-panel button'))[0].click(); run(1 / 30); }
      check(cards === 8, 'eight cards and no more: ' + cards); for (let i = 0; i < 20; i++) { play(); interact(); } check(G.journal.length === j0 + 2, 'two lines, once each: ' + (G.journal.length - j0)); play(); MODS.leave(); MODS.remove('tiny_flood');
      // the way back, doctored; and the title is silent
      MODS.install(p); play(); MODS.enter('tiny_out', 'road'); const d = clone(snapshotGame()); d.flags['mod:ret'] = 'constructor|5|5|0'; MODS.leave(); MODS.remove('tiny_out'); restoreGame(clone(d)); check(G.mapId === 'oakhaven', 'a save with a false way back still opens'); play();
      MODS.enter('tiny_two', 'road'); G.flags['mod:ret'] = 'constructor|5|5|0'; MODS.leave(); check(G.mapId === 'oakhaven', 'and so does the door'); play(); MODS.enter('tiny_two', 'road'); Engine.cam.x = 3.5; Engine.cam.y = 4.6; run(0.5); check(AIR227.voices().length > 0, 'it hums'); Audio_.setScene('title'); check(AIR227.voices().length === 0, 'and not on the title'); play(); MODS.leave(); play();
    }, PACK);
    console.log('PASS review: nothing left in a pocket, no new copy underfoot, the size asked at the door, eight cards, a line once, the way back, the silent title');
    // ---- Use on a person, the hands let down, the article, the step's hooks, your own blow
    await page.evaluate((pack) => {
      const p = clone(pack); p.id = 'tiny_hand'; p.quests[0].rules.unshift({ id: 'hold', when: { type: 'use', npc: 'old' }, if: { flag: 'held', is: false }, once: false, then: [{ do: 'act', seconds: 2, lines: ['One.', 'Two.'], flag: 'held', broken: 'You let go.' }] });
      p.items[1].name = 'Behram\'s way-bill'; p.items[2].name = 'Long can'; p.items.push({ id: 'n1', name: 'Muty', desc: 'x', kind: 'key', the: false }, { id: 'n2', name: 'St. Ives\' cup', desc: 'x', kind: 'key', the: true }); p.items.find(i => i.id === 'bell').burden = { blow: true, noise: 4, says: 'It speaks.', flag: 'rang', still: { says: 'x', flag: 'kept' } };
      for (const [i, x] of [['rule', 2.5], ['dipper', 3.5], ['n1', 4.5]]) p.maps[0].entities.push({ kind: 'item', modItem: i, x, y: 4.5 });
      const r = MODS.install(p); check(r.ok && !r.warnings.length, r.errors.join(';')); play(); MODS.enter('tiny_hand', 'room'); still(); const e = G.ents.find(x => x.kind === 'npc' && !x.hidden); to(e);
      let bobs = []; const seen = () => { bobs = []; const _d = CanvasRenderingContext2D.prototype.drawImage; const b = []; const w = currentWeapon, cw = Engine.cam; currentWeapon = function () { b.push(cw.bob); return w.apply(this, arguments); }; try { drawHUD(); } finally { currentWeapon = w; void _d; } return Math.max(...b); };
      const down0 = seen(); heard.length = 0; interact(); check(G.state === 'play', 'he does not talk'); run(0.5); check(MODS.acting(), 'his hands are held'); const t0 = performance.now(); let k = 0; while (performance.now() - t0 < 500) k = seen(); check(k > down0 + 100, 'your own hands are down: ' + down0 + ' to ' + k); const b0 = Engine.cam.bob; drawHUD(); check(Engine.cam.bob === b0, 'and nothing is left of it on the eye');
      run(2); check(G.flags['mod:tiny_hand:f_held'] === true && heard.join('|') === 'One.|Two.', 'held: ' + heard.join('|')); const t1 = performance.now(); while (performance.now() - t1 < 600) k = seen(); check(Math.abs(k) < 45, 'and they come up again: ' + k); interact(); check(G.state === 'dialogue', 'afterwards he is talked to'); play();
      const take = i => { heard.length = 0; pickUp(G.ents.find(x => x.kind === 'item' && x.item === 'mod:tiny_hand:' + i)); return heard[0]; }; check(take('rule') === 'You take Behram\'s way-bill.', heard[0]); check(take('dipper') === 'You take the Long can.', heard[0]); check(take('n1') === 'You take Muty.', heard[0]); check(G.has('mod:tiny_hand:rule') && G.has('mod:tiny_hand:n1'), 'and has them');
      check('_orig' in Audio_.sfx.step && Audio_.sfx.step._p13h === true, 'the step hands on its inner hooks'); const spy = () => { spy.n++; }, real = Audio_.sfx.step._orig; spy.n = 0; Audio_.sfx.step._orig = spy; check(Audio_.sfx.step._orig === spy, 'both ways'); Audio_.sfx.step._orig = real;
      G.give('mod:tiny_hand:bell'); run(0.2); heard.length = 0; G.noise = 0; attack('slash right'); run(0.1); check(heard.includes('It speaks.') && G.noise > 3.5, 'your own blow rings it, on your own bar: ' + heard.join('|') + ' ' + G.noise); G.take('mod:tiny_hand:bell'); play(); MODS.leave(); MODS.remove('tiny_hand');
      // his face: begun off to one side, the eye goes to him; turned by hand, it is left alone

      play(); MODS.install(p); MODS.enter('tiny_hand', 'room'); G.flags['mod:tiny_hand:f_held'] = undefined; delete G.flags['mod:tiny_hand:f_held']; still(); const q = G.ents.find(x => x.kind === 'npc' && !x.hidden); to(q); Engine.cam.dir = -Math.PI / 2 + 0.3; run(0.1); interact(); check(MODS.acting(), 'begun, looking a little past him'); run(1.6); check(Math.abs(normAng(Engine.cam.dir + Math.PI / 2)) < 0.03, 'the eye goes to his face: ' + Engine.cam.dir);
      run(1); delete G.flags['mod:tiny_hand:f_held']; to(q); run(0.1); interact(); run(0.3); Engine.cam.dir += 0.4; run(0.8); check(Math.abs(normAng(Engine.cam.dir + Math.PI / 2 - 0.4)) < 0.02, 'unless you turn it yourself: ' + Engine.cam.dir); run(1); MODS.leave(); MODS.remove('tiny_hand');
      // one who goes by ear
      const w = clone(pack); w.id = 'tiny_ear'; Object.assign(w.maps[1].entities[0], { listens: true, round: [[20.5, 5.5, 60], [24.5, 5.5]] }); delete w.maps[1].entities[0].if; delete w.maps[1].entities[0].voice; delete w.maps[1].air; delete w.maps[1].swell;
      check(MODS.install(w).ok, 'ears'); play(); MODS.enter('tiny_ear', 'road'); const g = G.ents.find(x => x.m227 && x.m227.id === 'grey'); for (const x of G.ents) if (x.kind === 'enemy' && x !== g) x.stun = 1e6;
      const near = (d, s, go) => { play(); Engine.cam.x = g.x - 6; Engine.cam.y = 2; run(1.5); g.state = 'idle'; g.gaze = Math.PI; Engine.cam.x = g.x - d; Engine.cam.y = g.y; G.noise = 1; for (let i = 0; i < s * 30; i++) { if (go) { G.keys = { w: true }; Engine.cam.dir = Math.PI / 2 * (i % 2 ? 1 : -1); } update(1 / 30); if (g.state === 'chase') return true; } return false; };
      check(!near(2.4, 3, false), 'he passes one who stands still, two paces off, before his face'); check(near(2.4, 3, true), 'he hears one who walks there'); check(!near(4.5, 2, true), 'and does not see him from farther than he hears'); check(near(0.8, 1, false), 'close enough to touch, he knows'); const _gh = SYNC19.guestHere; let mate = null; SYNC19.guestHere = () => mate; const stillFor = n => { for (let i = 0; i < n * 30; i++) { g.state = 'idle'; g.x = 20.5; g.y = 5.5; update(1 / 30); } delete g.p19t; g.state = 'idle'; }; const beside = mv => { play(); Engine.cam.x = 2; Engine.cam.y = 2; g.x = 20.5; g.y = 5.5; g.state = 'idle'; g.gaze = Math.PI; delete g.p19t; mate = { x: 18.3, y: 5.5, moving: false }; stillFor(1.5); mate.moving = mv; run(0.5); return g.state + (g.p19t ? ':' + g.p19t : ''); };
      check(beside(false) === 'idle', 'a companion who stands still he does not hear'); check(beside(true) === 'chase:guest', 'one who walks he does, and goes to: ' + beside(true)); SYNC19.guestHere = _gh; play(); MODS.leave(); MODS.remove('tiny_ear');
    }, PACK);
    console.log('PASS hands: Use on a person, the hands let down and back, whose name wants an article, the step\'s hooks, your own blow');

    // ---- a card that waits in silence
    const quiet = await page.evaluate(async (pack) => {
      const p = clone(pack), out = {}; p.id = 'tiny_still'; const M = p.maps[1]; M.voices = [{ kind: 'beat', reach: 'map' }]; p.quests = [{ id: 'q', title: 'x', rules: [{ id: 'hush', when: { type: 'use', thing: 'peg' }, then: [{ do: 'card', title: 'The vault', lines: ['You stand and wait.'], after: 2 }, { do: 'setFlag', flag: 'x' }, { do: 'gold', amount: 9 }] }].concat(['opened', 'quiet', 'hung', 'rang', 'walk', 'kept'].map((f, i) => ({ id: 'f' + i, when: { type: 'use', thing: 'table' }, then: [{ do: 'setFlag', flag: f }] }))) }];
      const K = 'mod:tiny_still:p_q_hush', wait = ms => new Promise(r => setTimeout(r, ms)), begin = () => { play(); MODS.leave(); for (const k of Object.keys(G.flags)) if (/^mod:tiny_still:[prf]_/.test(k)) delete G.flags[k]; MODS.enter('tiny_still', 'road'); still(); for (const e of G.ents) if (e.kind === 'enemy') { e.passive = true; e.state = 'passive'; } to(thing('peg')); run(0.2); interact(); run(0.1); };
      check(MODS.install(p).ok, 'installs'); play(); if (G.mapId.indexOf('mod:') !== 0) MODS.enter('tiny_still', 'road'); let ticks = 0; const _t = AIR227.tick; AIR227.tick = function () { ticks++; return _t.apply(this, arguments); };
      const g0 = G.player.gold; begin(); check(G.state === 'play' && MODS.still() && Audio_.stilled && G.flags[K] === true, 'it waits, and there is no sound'); check(QUIET224.hushed(Engine.cam.x, Engine.cam.y), 'nor any footstep'); ticks = 0; Engine.cam.x += 2; run(1.5); check(ticks === 0 && AIR227.voices().length === 0, 'its voices are still'); check(G.state === 'play' && MODS.still(), 'moving does not stop it');
      run(0.6); check(G.state === 'event' && MODS.still() && !G.flags[K], 'two seconds, and the card'); update(1 / 30); check(Audio_.stilled, 'and no sound while it is read'); Audio_.music.tick(0.2); check(Audio_.stillLevel === 0, 'nor any music');
      if (Audio_.ctx && Audio_.ctx.state === 'running') { for (let i = 0; i < 4; i++) { await wait(100); update(1 / 30); } out.down = Audio_.stillNode.gain.value; }
      pick('Go on.'); update(1 / 30); check(!MODS.still() && !Audio_.stilled, 'shut, it is given back'); run(0.1); check(ticks > 0 && AIR227.voices().length > 0 && AIR227.give().clock > 0.25, 'and the voices with it, and their clock'); if (out.down !== undefined) { await wait(1200); out.up = Audio_.stillNode.gain.value; } Audio_.music.tick(0.5); check(Audio_.stillLevel > 0.1 && Audio_.stillLevel < 0.5, 'softly');
      // saved while it waits, and loaded: the card comes, what went with it does not come twice
      begin(); const gold = G.player.gold, d = clone(snapshotGame()); restoreGame(clone(d)); check(MODS.still() || (update(1 / 30), MODS.still()), 'loaded, it waits again'); for (const e of G.ents) if (e.kind === 'enemy') e.stun = 1e6; run(2.2); check(G.state === 'event' && /The vault/.test(document.querySelector('#event-panel h2').textContent) && G.player.gold === gold, 'and the card comes, and no coin twice'); pick('Go on.'); run(3); check(G.state === 'play', 'once'); restoreGame(clone(snapshotGame())); run(3); check(G.state === 'play', 'and never again');
      // every way out of it gives the sound back
      const back = (w, f) => { begin(); check(Audio_.stilled, w + ': still'); f(); update(1 / 30); check(!Audio_.stilled && !MODS.still(), w + ' gives the sound back'); };
      back('leaving', () => MODS.leave()); play(); MODS.enter('tiny_still', 'road'); run(2.3); check(G.state === 'event', 'and it is waiting for you when you come in again'); play();
      back('death', () => { G.dead = true; G.state = 'dead'; }); G.dead = false; play(); back('the title', () => { G.state = 'title'; }); play(); back('loading another save', () => { const o = clone(d); MODS.leave(); restoreGame(clone(snapshotGame())); void o; });
      begin(); check(Audio_.stilled, 'still'); await wait(1400); check(!Audio_.stilled, 'and if nobody asks for it any more, it comes back by itself'); AIR227.tick = _t; play(); MODS.leave(); check(MODS.remove('tiny_still'), 'out'); update(1 / 30); check(!Audio_.stilled, 'a removed pack holds nothing'); play(); return out;
    }, PACK);
    if (quiet.down !== undefined) assert.ok(quiet.down < 0.01 && quiet.up > 0.05 && quiet.up < 0.95, 'the gain itself: nothing, then softly up: ' + JSON.stringify(quiet));
    console.log('PASS stillness: two seconds of nothing, the card, the sound given back (shut, left, dead, loaded, title, forgotten); a save keeps it ' + JSON.stringify(quiet));

    // ---- (the code review) each on its own, so that one fault does not hide another
    const faults = await page.evaluate(async (pack) => {
      const p = clone(pack), bad = [], K = 'mod:tiny_rev:'; p.id = 'tiny_rev'; p.maps[1].swell.then = undefined; delete p.maps[1].swell.then;
      const tryIt = (n, f) => { try { play(); f(); } catch (e) { bad.push(n + ': ' + e.message); } try { G.dead = false; for (const w of [PRESS219.S, SEIZE205.S]) w.by = null; play(); if (G.mapId.indexOf('mod:') === 0) MODS.leave(); } catch (e) { /* next */ } };
      const wipe = () => { for (const k of Object.keys(G.flags)) if (k.indexOf(K) === 0 && !/:h$/.test(k)) delete G.flags[k]; }, box = () => { wipe(); MODS.enter('tiny_rev', 'room', { fresh: true }); still(); G.player.hp = G.player.hpMax; to(thing('box')); run(0.1); interact(); run(0.5); check(MODS.acting() && document.getElementById('mods-act'), 'an act is under way'); };
      check(MODS.install(p).ok, 'installs');
      tryIt('death takes the bar away', () => { box(); G.dead = true; G.state = 'dead'; update(1 / 30); check(!document.getElementById('mods-act') && !MODS.acting(), 'it stands over the death screen'); });
      tryIt('the title takes the bar away', () => { box(); G.state = 'title'; update(1 / 30); check(!document.getElementById('mods-act') && !MODS.acting(), 'it stands over the title'); });
      for (const [n, w] of [['the Proctor\'s press', PRESS219.S], ['the Legionnaire\'s hands', SEIZE205.S]]) tryIt(n + ' breaks an act', () => { box(); heard.length = 0; w.by = G.ents.find(e => e.kind === 'enemy'); update(1 / 30); update(1 / 30); const over = !MODS.acting(); w.by = null; check(over && heard.includes('You let it go.') && !G.flags[K + 'f_opened'], 'it goes on while you are held'); });
      tryIt('after a silent card another is not silent', () => { const c = clone(p); c.quests[0].rules.push({ id: 'hush', when: { type: 'use', thing: 'table' }, then: [{ do: 'card', title: 'x', lines: ['y'], after: 1 }] }); check(MODS.install(c).ok, 'installs'); wipe(); MODS.enter('tiny_rev', 'room', { fresh: true }); still(); to(thing('table')); run(0.1); interact(); run(1.3); check(G.state === 'event' && MODS.still(), 'the silent one'); pick('Go on.'); run(0.2); showEvent('Another', 'x', [{ t: 'Go on.' }]); update(1 / 30); const q = MODS.still(); play(); check(!q, 'the next one has no sound either'); });
      tryIt('off and on again', () => { MODS.install(p); wipe(); G.player.inv = G.player.inv.filter(i => i.id.indexOf(K) !== 0); G.give(K + 'bell'); G.give(K + 'silica', 3); MODS.setEnabled('tiny_rev', false); check(!G.has(K + 'bell'), 'gone with the pack'); const d = clone(snapshotGame()); MODS.setEnabled('tiny_rev', true); check(G.has(K + 'bell') && G.count(K + 'silica') === 3, 'what you had is not given back'); restoreGame(clone(d)); check(G.has(K + 'bell'), 'nor on loading a save made while it was off'); MODS.setEnabled('tiny_rev', false); MODS.setEnabled('tiny_rev', true); check(G.count(K + 'silica') === 3 && G.count(K + 'bell') === 1, 'nor once only: ' + G.count(K + 'silica')); });
      tryIt('a save opened while the pack was away', () => { MODS.install(p); wipe(); G.player.inv = G.player.inv.filter(i => i.id.indexOf(K) !== 0); G.give(K + 'bell'); const d = clone(snapshotGame()); MODS.setEnabled('tiny_rev', false); restoreGame(clone(d)); check(!G.has(K + 'bell'), 'it is not there'); MODS.setEnabled('tiny_rev', true); check(G.has(K + 'bell'), 'and does not come back with the pack'); });
      try { G.player.inv = G.player.inv.filter(i => i.id.indexOf(K) !== 0); play(); if (G.mapId.indexOf('mod:') === 0) MODS.leave(); MODS.remove('tiny_rev'); wipe(); } catch (e) { bad.push('tidy: ' + e.message); } return bad;
    }, PACK);
    if (faults.length) console.log('FAULTS\n  ' + faults.join('\n  '));
    if (!process.env.SEE_ALL) assert.deepEqual(faults, [], 'what the code review found');
    console.log('PASS code review: the bar and the dead, a hold breaks an act, the next card, off and on again');

    // ---- ours, in the panel: three fixed files, through the same door as a stranger's
    const asked = []; let served = clone(PACK); served.id = 'under_oakhaven'; served.name = 'Under Oakhaven'; served.maps[0].id = 'unbound'; served.maps[1].id = 'drains';
    await page.route('**/mods/cymatic/**', (r) => { asked.push(new URL(r.request().url()).pathname); if (served === null) return r.abort(); return r.fulfill({ status: 200, contentType: 'application/json', body: typeof served === 'string' ? served : JSON.stringify(served) }); });
    await page.evaluate(() => { play(); MODS.panel(); }); assert.equal(await page.locator('[data-ours]').count(), 3);
    const good = served, add = async () => { await page.locator('[data-add="under_oakhaven:unbound"]').click(); await page.waitForFunction(() => !/^Fetching/.test(document.getElementById('mods-out').textContent), null, { timeout: 8000 }); return page.locator('#mods-out').textContent(); };
    served = null; assert.match(await add(), /could not be fetched/); served = JSON.stringify(good).replace('Under Oakhaven', '<b>x</b>'); assert.match(await add(), /markup/); served = clone(good); served.id = 'under_cinderhold'; assert.match(await add(), /not the pack/); served = '<!doctype html>'; assert.match(await add(), /not valid JSON/);
    assert.equal(await page.evaluate(() => MODS.list().some(m => m.id === 'under_oakhaven')), false, 'none of those was installed'); served = good; assert.match(await add(), /Added Under Oakhaven/); assert.equal(await page.locator('[data-add^="under_oakhaven"]').count(), 0); assert.equal(await page.locator('[data-enter^="under_oakhaven:"]').count(), 2, 'added, both of its places can be entered');
    const order = await page.evaluate(() => Array.from(document.querySelectorAll('.mods-panel h3, .mods-panel [data-dungeon], .mods-panel [data-mod], #mods-file')).map(e => e.dataset.dungeon || e.dataset.mod || e.id || e.textContent)); assert.deepEqual(order, ['With the game', 'unbound', 'drains', 'wall', 'warm', 'sandway', 'Made by others', 'tiny_two', 'mods-file'], 'ours first, five by name; the rest below'); assert.equal(await page.evaluate(() => Array.from(document.querySelectorAll('[data-dungeon] small')).every(e => e.textContent.length > 20)), true, 'each with a line of what it is');
    for (const f of fs.readdirSync(path.join(ROOT, 'mods', 'cymatic')).filter(f => f.endsWith('.json'))) { const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'mods', 'cymatic', f), 'utf8')), row = await page.evaluate((id) => [document.querySelector(`[data-ours="${id}"] b`).textContent, Array.from(document.querySelectorAll(`[data-ours="${id}"] [data-dungeon]`)).map(e => [e.dataset.dungeon, e.querySelector('.grow').firstChild.textContent])], m.id); assert.deepEqual(row, [m.name, m.maps.map(q => [q.id, q.name])], 'the panel names what is in ' + f); assert.ok(new RegExp("id: '" + m.id + "', version: '" + m.version + "'").test(fs.readFileSync(path.join(ROOT, 'js', 'mods.js'), 'utf8')), 'and its version'); }
    assert.ok(asked.every(p => p === '/mods/cymatic/under_oakhaven.json'), 'one fixed path'); assert.equal(await page.evaluate(async () => (await MODS.addOurs('../../save')).ok), false); assert.equal(asked.length, 5, 'and no other is ever asked for');
    if (process.env.SHOTS_DIR) { await page.evaluate(() => { requestAnimationFrame = window.__raf; }); await page.screenshot({ path: path.join(process.env.SHOTS_DIR, 'panel.png') }); }
    await page.evaluate(() => { MODS.remove('under_oakhaven'); play(); });
    console.log('PASS ours: Add, refused when it cannot be had or is not what it says');
    assert.deepEqual(errors, [], 'no page errors'); assert.deepEqual(warns, [], 'nothing went wrong quietly');
    // ---- from the title, on a phone: Extras, the panel, Add, Enter, a new traveller, the stair. Every button of it can be pressed with a thumb.
    { const ctx = await browser.newContext({ viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true }), P = await ctx.newPage(), errs = []; P.on('pageerror', e => errs.push(e.message)); const oak = fs.readFileSync(path.join(ROOT, 'mods', 'cymatic', 'under_oakhaven.json'), 'utf8');
      await P.route('**/mods/cymatic/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: oak })); await P.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000').replace(/\/$/, '') + '/?nosw=1'); await P.waitForFunction(() => typeof G !== 'undefined' && G.state === 'title' && typeof MODS !== 'undefined', null, { timeout: 120000 });
      assert.match(await P.evaluate(() => { document.getElementById('btn-help').click(); const t = document.getElementById('modal-panel').textContent; closeModal(); return t; }), /DUNGEONS UNDER THE CITIES/, 'How to play says where they are');
      await P.locator('#btn-extras').click(); await P.locator('#x17-mods').click(); const small = () => P.evaluate(() => Array.from(document.querySelectorAll('.mods-panel button, .mods-panel input')).map(b => [b.textContent || b.id, b.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([t, r]) => t + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)));
      assert.deepEqual(await small(), [], 'on the title, every button at least 44'); if (process.env.SHOTS_DIR) await P.screenshot({ path: path.join(process.env.SHOTS_DIR, 'title-panel.png') });
      await P.locator('[data-add="under_oakhaven:drains"]').click(); await P.waitForSelector('[data-enter="under_oakhaven:drains"]'); assert.deepEqual(await small(), []); assert.equal(await P.evaluate(() => G.state), 'title', 'the title is still under it');
      if (process.env.SHOTS_DIR) await P.screenshot({ path: path.join(process.env.SHOTS_DIR, 'title-added.png') });
      await P.locator('[data-enter="under_oakhaven:drains"]').click(); assert.match(await P.locator('.mods-panel').textContent(), /Somebody has to go down/); assert.deepEqual(await small(), []); if (process.env.SHOTS_DIR) await P.screenshot({ path: path.join(process.env.SHOTS_DIR, 'title-who.png') });
      await P.locator('#mods-begin').click(); await P.locator('#cname').fill('Down Goer'); await P.locator('#c-next').click(); await P.locator('.classlist button').first().click(); await P.locator('#c-next').click(); await P.locator('#c-next').click();
      for (let i = 0; i < 20 && !(await P.locator('#c-go').count()); i++) { const c = P.locator('#create-panel .list button').first(); if (await c.count()) await c.click(); else await P.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
      await P.locator('#c-go').click(); await P.locator('#btn-intro-skip').click(); await P.waitForFunction(() => G.mapId === 'mod:under_oakhaven:drains' && G.state === 'play', null, { timeout: 30000 });
      const up = await P.evaluate(() => { MODS.leave(); const m = G.mapId, there = !G.map.isBlocked(Math.floor(Engine.cam.x), Math.floor(Engine.cam.y)); return [m, there]; }); assert.deepEqual(up, ['oakhaven', true], 'he comes up in the town');
      // the real way: below, Options, Return to title, Extras, Enter, Go on. The place must be alive.
      const alive = async (id) => { await P.evaluate((id) => { if (G.mapId.indexOf('mod:') === 0) MODS.leave(); const r = MODS.enter('under_oakhaven', id); if (!r.ok) throw new Error(r.why); for (const e of G.ents) if (e.kind === 'enemy') e.stun = 1e6; renderMenu(); }, id); await P.locator('#mn-title').click(); await P.waitForFunction(() => G.state === 'title'); await P.locator('#btn-extras').click(); await P.locator('#x17-mods').click(); await P.locator('[data-enter="under_oakhaven:unbound"]').click(); await P.locator('#mods-goon').click(); await P.waitForTimeout(700); return P.evaluate(() => ({ map: G.mapId, state: G.state, clock: (AIR227.give() || {}).clock > 0.05, title: document.getElementById('title').classList.contains('hidden'), ret: String(G.flags['mod:ret']).split('|')[0] })); };
      const want = { map: 'mod:under_oakhaven:unbound', state: 'play', clock: true, title: true, ret: 'oakhaven' };
      const r1 = await alive('drains'), r2 = await alive('unbound'); if (process.env.SEE_ALL) console.log('FAULTS going on ' + JSON.stringify([r1, r2])); else { assert.deepEqual(r1, want, 'from one dungeon, by the title, to another'); assert.deepEqual(r2, want, 'and to the same one again'); }
      const deep = await P.evaluate(async () => { const d = JSON.parse(JSON.stringify(snapshotGame())); renderMenu(); document.getElementById('mn-title').click(); MODS.panel(); document.querySelector('[data-enter="under_oakhaven:drains"]').click(); document.getElementById('mods-load').click(); restoreGame(d); await new Promise(r => setTimeout(r, 500)); return G.mapId; }); if (process.env.SEE_ALL) console.log('FAULTS a save made below: ' + deep); else assert.equal(deep, 'mod:under_oakhaven:drains', 'a save made below is loaded, and he goes where he was sent');
      const back = await P.evaluate(() => { MODS.leave(); G.state = 'title'; show('#title'); MODS.panel(); document.querySelector('[data-enter="under_oakhaven:unbound"]').click(); document.getElementById('mods-load').click(); const a = G.state; document.getElementById('ld-back').click(); return [a, G.state]; }); await P.waitForTimeout(300); assert.deepEqual(back, ['panel', 'title']); await P.evaluate(() => { hide('#title'); G.state = 'play'; }); await P.waitForTimeout(400); assert.equal(await P.evaluate(() => G.mapId), 'oakhaven', 'one who thought better of it is not taken down later');
      await P.evaluate(() => { renderMenu(); }); assert.equal(await P.locator('#mn-mods').textContent(), 'Dungeons under the cities'); if (process.env.SHOTS_DIR) await P.screenshot({ path: path.join(process.env.SHOTS_DIR, 'phone-options.png') }); assert.deepEqual(errs, [], 'no page errors on the phone'); await ctx.close(); }
    console.log('PASS the way in: How to play, Extras on the title, Add there, Enter with nobody, a new traveller goes down, go on, think better of it; every button 44 on a phone');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
