// ============================================================
//  errands240c — Phase 240: the errands of the Continental Rift: Null-Watch, Redoubt Zero and the Edge. The kit is ERRANDS240
//  (js/errands240a.js), and so are the rules. Everything not quoted is [PROPOSED].
//
//  Not done or said here, because it is another's or comes later: the basket, the rope and what is under the lip (js/stores113.js keeps
//  that one rule); the end of the onions (Book Three gives it to Nineteen, late in Ashfall); a name for anybody the books leave with a
//  number; the General's own rites. On the wall and at the Edge Standing Order Nine runs on underneath, as it always does (RIFT100).
// ============================================================
'use strict';

// ================================================================ Null-Watch
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, H = 'p100_halls', W = 'p100_wall';
  K.ART.push((add, alias, px) => {
    add('e240_stool', 24, 22, 0.42, (x) => { px(x, '#6a5a44', 2, 4, 20, 4); px(x, '#8a7a60', 2, 4, 20, 1); px(x, '#4e4232', 4, 8, 3, 14); px(x, '#4e4232', 17, 8, 3, 14); });
    for (let k = 0; k < 2; k++) add('e240_coat' + k, 40, 72, 1.1, (x) => { px(x, '#3a3026', 18, 0, 4, 8); px(x, '#5a5c62', 8, 8, 24, 58); px(x, '#6e7078', 9, 8, 4, 58); px(x, '#46484e', 19, 10, 2, 56); px(x, '#5a5c62', 3, 10, 6, 34); px(x, '#5a5c62', 31, 10, 6, 34); for (let j = 16; j < 62; j += 11) for (const i of [11, 23]) if (!(k && j > 36 && i > 20)) { px(x, '#8a8e96', i, j, 7, 8); px(x, '#a6aab2', i, j, 7, 1); } px(x, '#d8d4c8', 23, 12, 7, 3); });
    add('e240_mark', 14, 50, 0.8, (x) => { px(x, '#4e4232', 6, 4, 3, 46); px(x, '#c8c0a8', 3, 4, 9, 7); px(x, '#3a342c', 5, 7, 5, 1); });
  });

  // ---------------------------------------------------------------- 19. the second sitting
  // CANON (Book Three, 789 to 793, 879): "in the barracks while men slept. Paired watchers sat by the bunks and talked to the sleepers." "Then don't say anything that
  // matters ... Nobody on the Watch does. That's what talk's for."
  {
    const L = {
      ask: S('"—second sitting, by the end bunk, that\'s Forty, and Forty\'s got no voice, he\'s talked it out, so that\'s a gap, and I don\'t like a gap—" The roster-corporal has a chalk in each hand. He stops at you. He does not stop. "—you\'ve a voice. Two hours. No, one. One-Seventy-Three, he\'s new, he\'s not got the way of sleeping yet. You sit, you talk to him, you say *nothing*. D\'you follow? Say it so that there\'s nothing in it."'),
      yes: S('I will sit with him.'), no: S('I have no voice either.'), how: S('"—onions, weather, stairs," says the roster-corporal, writing you up. "Not home. Not the edge. And don\'t *ask* him anything, he\'ll try and answer—"'),
      wait: S('"—the end bunk," says the roster-corporal, "and you\'re late, and so\'s everybody—"'),
      stool: S('A stool by the end bunk. Sit down and talk to him'), bunk: S('One-Seventy-Three, asleep on his back like a man lying to attention.'),
      T: S('The second sitting'), breath: [S('He is breathing like somebody asleep.'), S('His breath has got shorter. His hands are looking for something on the blanket.'), S('His eyes are open. He is not looking at you.')],
      // each turn: one line that is nothing, and two that are not
      turns: [
        [S('"—so there\'s two sorts of button, and I\'ll take you through them—"'), S('"—you\'ll be home before you know it—"'), S('"—are you warm enough?—"')],
        [S('"—and don\'t think about the edge—"'), S('"—a stair wants to be seven inches, and I\'ve met one that was nine—"'), S('"—your mother would be proud of you—"')],
        [S('"—what did you do, before?—"'), S('"—they say that somebody went over from this bunk—"'), S('"—and it rained, and then it stopped, and then you\'d not credit it—"')],
        [S('"—so I had the brown one, and he had the brown one, and we were neither of us sure—"'), S('"—I had a brother who never woke up—"'), S('"—can you hear me?—"')],
        [S('"—listen—"'), S('"—turnips keep. That\'s all there is to say of a turnip. It keeps—"'), S('"—it\'ll all be over by the spring—"')],
        [S('"—it\'s a good thing you\'re here—"'), S('"—who\'s Annie?—"'), S('"—and you fold it in three, and then you find it wanted folding in four—"')],
        [S('"—a Massday, or else a Stasisday; no, I tell a lie, it was a Massday—"'), S('"—nobody would blame you—"'), S('"—are you still there?—"')],
      ], good: [0, 1, 2, 0, 1, 2, 0],
      in1: S('You sit down, and hear your own voice begin. It is surprising how much there is to say about a stair.'),
      wake: S('He sits up. He says, quite clearly, "Yes?", to somebody who is not in the room. There are three watchers round the bunk before you have got off the stool, all talking, and the bell going; and it takes them the rest of the hour to talk him down. "Everybody does it once," one of them tells you. "It\'s the *kind* things."'),
      TN: S('The end of the hour'), BN: S('You have done buttons and stairs and turnips. He has not moved for a long time. The next man is standing behind you with his mouth already open, ready to come in on your breath.<br><br>And One-Seventy-Three says, in his sleep, in a voice that is a good deal younger than he is, "It\'s Will. It\'s only Will. I\'ve come to say I\'m late."<br><br>They do not have names here. The things on the other side of the wall are fond of them. The next man has not heard. He was drawing breath.'),
      c1: S('Tell him in the morning that he said it.'), c2: S('Tell nobody. Talk over it.'), c3: S('Tell the next man, in his ear.'),
      r1: S('You find him at the porridge. He puts his spoon down. He looks round at all the talking backs. "Did it sound all right?" says One-Seventy-Three, behind his hand. "I\'d not like to have lost the sound of it." You tell him that it sounded all right.'),
      r2: S('"—and turnips keep," you say, a little louder than you need. The next man takes it up. "They do," he says, "they do keep—" and you get up, and he sits down in the warm place, and there was no gap in it at all.'),
      r3: S('He nods, without stopping. In a little while he has got on to a cousin of his who was always late, and how it never signified, and how they always kept him a plate. He does not say what the cousin was called. On the bunk the hands have gone quite flat.'),
      d1: S('One-Seventy-Three passes you with a pail in each hand, talking about pails. He gives you one look over the top of it. It has a name in it.'), d2: S('"—and turnips keep," somebody says to somebody, on the far side of the Halls. It has got about.'), d3: S('"—kept him a plate," says the roster-corporal, "every night, and him always late; I don\'t know who started that one, but I\'ve heard it off six men, and it\'s a good one. There\'s nothing in it."'),
    };
    let turn = 0, stir = 0;
    const ask = () => { const t = L.turns[turn], g = L.good[turn]; showEvent(L.T, (turn ? '' : L.in1 + '<br><br>') + L.breath[Math.min(2, stir)], t.map((q, i) => ({ t: q, f: () => { sfx('murmur'); if (i !== g) { stir++; if (stir >= 3) { say(L.wake, 'bad', 13000); sfx('bell'); turn = 0; stir = 0; return; } } else if (stir > 0 && turn % 2) stir--; turn++; if (turn >= L.turns.length) { turn = 0; stir = 0; K.set('bunk', 2); end(); } else ask(); } }))); };
    const end = () => showEvent(L.TN, L.BN, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([q, c, r]) => ({ t: q, f: () => { say(r, '', 12000); K.finish('bunk', c); } })));
    K.errand({
      id: 'bunk', maps: [H], giver: 'p100_roster', sketch: ['quill', /one-seventy-three/],
      jAsk: S('Somebody has to sit by One-Seventy-Three while he sleeps, and talk to him. It has to have nothing in it: no home, no edge, and no questions, or he will try to answer.'),
      jEnd: [S('I talked to One-Seventy-Three for an hour about buttons and turnips. He said his name in his sleep. I told him in the morning, and he asked me if it had sounded all right.'), S('I talked to One-Seventy-Three for an hour about buttons and turnips. He said something in his sleep, and I talked over it.'), S('I talked to One-Seventy-Three for an hour about buttons and turnips. He said something in his sleep. The next man has worked the lateness into a story, and left out the name.')],
      reset() { turn = 0; stir = 0; },
      dress() { const s = K.step('bunk'); if (s === 1 || s === 2) { K.prop('p100_bunkasleep', 40.6, 20.9, { label: L.bunk, solid: true, radius: 0.5 }); K.prop('e240_stool', 39.4, 20.4, { label: L.stool, use: 'e240_bunk_sit', radius: 0.35 }); } },
      talk: { p100_roster() { const s = K.step('bunk'); if (s === 0) return K.offer('bunk', L.ask, L.yes, L.no, () => L.how); if (s < 9) return { text: L.wait }; if (!K.fint('e240_rsaid', 1)) { K.f().e240_rsaid = 1; return { text: [L.d1, L.d2, L.d3][K.choice('bunk') - 1] || L.d3 }; } return null; } },
      use: { sit() { if (K.step('bunk') === 1) { turn = 0; stir = 0; ask(); } else if (K.step('bunk') === 2) end(); } },
    });
    K.BUNK = { good: L.good, turn: () => turn, stir: () => stir };
  }

  // ---------------------------------------------------------------- 20. an ounce short
  // CANON (Book Three, 789): "in long coats with lead plates sewn into them that made them walk like people wading".
  {
    const L = {
      ask: S('"—five coats in to be mended," says One-Oh-Six, at the hatch, "and I weighed the five of them together, because I do, and there\'s a coat there that\'s light. Not by much. Four plates. And I can\'t tell you which, because the scale\'s gone up to Nine to weigh powder." She rubs her wrist. "You\'d know it if you *walked* in it. I can\'t get over the counter."'),
      yes: S('I will walk in them.'), no: S('Not now.'), how: S('"There\'s the two posts we measure rope by," says One-Oh-Six. "Go from one to the other and count. You\'ll wade. The one you wade least in, that\'s him."'),
      wait: S('"—the five on the pegs, there, along by the posts," says One-Oh-Six, "and count out loud, there\'s a love, it makes a change—"'),
      coat: S('A lead coat on a peg: {0}. Put it on'), coatOff: S('A lead coat on a peg: {0}. Hang yours back on it'), nm: [S('the one with the mended cuff'), S('the one with a burn on the skirt'), S('the one with odd buttons'), S('the one that smells of onions'), S('the one with a loop for a pipe')],
      on: S('You put it on. It comes down on your shoulders like two hands.'), post: S('A post, with a paint mark. The Watch measures rope between this one and the other.'),
      count: S('From post to post in {0}. {1} counts.'), hud: S('In {0}: walk from one post to the other, and count.'), hudN: S('Put on a coat, and walk from post to post.'),
      T: S('The coats'), B: S('You have walked in three of them or more. You have {0} on your shoulders. Is this the light one?'), c: S('This is the one.'), cn: S('No. Hang it up.'),
      wrong: S('You carry it to the hatch. One-Oh-Six feels along the hem with her thumbs, plate, plate, plate. "All there," she says. "He\'s only thin."'),
      T2: S('Four plates'), B2: S('It is the one with odd buttons. In the lining of the skirt there are four pockets with nothing in them, and the stitches have not burst; they have been unpicked, and the thread wound up on a bit of card, and the card put away in the pipe-pocket, as you would if you meant to sew them up again.<br><br>The trooper it belongs to is standing at the end of the queue with her arms round herself. She has seen which coat you have. Eighty-Five, it says on the breast. "I wanted to see if I\'d go any faster," she says to you, low, in the middle of all that talk. "If it came to it." She thinks. "I hadn\'t settled which way."'),
      c1: S('Tell One-Oh-Six whose it is.'), c2: S('Sew the plates back, and say that the pocket had burst.'), c3: S('Ask her where the plates are.'),
      r1: S('One-Oh-Six does not say a word, which on the Watch turns heads. Then she says a great many, very quickly, about thread. Eighty-Five goes out on the wall that night with a pair on each side of her. The coat is sewn double. "She\'ll hate me till about Dawnday," says One-Oh-Six. "They do. Then they don\'t."'),
      r2: S('It takes you the rest of the afternoon. They are where she said, under her bunk, wrapped in a sock. You sew like a sailor. When she puts it on her knees give, a little, and then they don\'t. "It\'s put on weight," says Eighty-Five. She looks at the stitches. "That\'s never the pocket," she says, and does it up to the neck.'),
      r3: S('"Under the bunk," says Eighty-Five. "In a sock." You go with her. She sews, and you hold the lamp, and she tells you about four different kinds of fish; and about the third plate she says, in just the same voice, "I think that it was away. I think I\'d have gone *away*." "Mackerel," you say. "Mackerel," says Eighty-Five.'),
      d1: S('"I don\'t hate her," says Eighty-Five, to nobody, as you go by. "It\'s Dawnday."'), d2: S('Eighty-Five knocks on her own skirt as she passes you, four times, low down: all there.'), d3: S('"—and then there\'s your haddock," Eighty-Five is telling a very young trooper, who is hanging on it as if it were news.'),
      name: S('Eighty-Five'),
    };
    const PEG = [0, 1, 2, 3, 4].map((i) => [29.4 + i * 1.7, 16.7]), A = [29.0, 18.7], Z = [37.0, 18.7], LIGHT = 2, FAC = [0.6, 0.62, 0.8, 0.59, 0.61]; let wear = -1, tried = 0, t = 0, from = 0, px0 = 0, py0 = 0;
    const n3 = () => [0, 1, 2, 3, 4].filter((i) => tried & (1 << i)).length;
    K.errand({
      id: 'plates', maps: [H], giver: 'p100_issue', sketch: ['twins', /one-oh-six|eighty-five/],
      people: { e240_t85: { name: L.name, sprite: 'p100_tr_c', portrait: 'townswoman', greet: K.greet(L.d2) } },
      jAsk: S('One of five lead coats at One-Oh-Six\'s hatch is four plates light. I am to put them on, and walk, and count.'),
      jEnd: [S('The light coat was Eighty-Five\'s. She had taken out four plates, to see if she would go any faster. I told One-Oh-Six, and she is not let walk alone.'), S('The light coat was Eighty-Five\'s. I sewed the plates back, badly, and said that the pocket had burst.'), S('The light coat was Eighty-Five\'s. She sewed it up herself, and I held the lamp, and we talked about fish.')],
      reset() { wear = -1; tried = 0; from = 0; px0 = K.cam().x; py0 = K.cam().y; },
      dress() { const s = K.step('plates'); if (s === 1 || s === 2) { PEG.forEach(([x, y], i) => K.prop(i === LIGHT ? 'e240_coat1' : 'e240_coat0', x, y, { key: 'coat' + i, _i: i, label: fmt(L.coat, L.nm[i]), use: 'e240_plates_coat', radius: 0.35 })); for (const [x, y] of [A, Z]) K.prop('e240_mark', x, y + 0.5, { label: L.post }); } if (s) K.person('e240_t85', 42.6, 12.6, PI, { solid: false }); },
      talk: { p100_issue() { const s = K.step('plates'); if (s === 0) return K.offer('plates', L.ask, L.yes, L.no, () => L.how); if (s < 9) return { text: L.wait }; return null; }, e240_t85() { return K.done('plates') ? { text: [L.d1, L.d2, L.d3][K.choice('plates') - 1] || L.d2 } : null; } },
      use: { coat(e) {
        const i = e._i | 0; if (K.step('plates') === 2) { fin(); return; } if (wear >= 0 && wear !== i) { const o = ent('coat' + wear); if (o) o.hidden = false; }
        if (wear === i) { if (n3() >= 3) { showEvent(L.T, fmt(L.B, L.nm[i]), [{ t: L.c, f: () => { drop(); if (i === LIGHT) { K.set('plates', 2); fin(); } else say(L.wrong, 'warn', 6000); } }, { t: L.cn, f: drop }]); } else drop(); return; }
        wear = i; from = 0; sfx('pickup'); say(L.on, '', 3000); e.label = fmt(L.coatOff, L.nm[i]);
      } },
      tick(dt) {
        const c = K.cam(); if (K.step('plates') !== 1) { px0 = c.x; py0 = c.y; return; }
        const dx = c.x - px0, dy = c.y - py0, d = Math.hypot(dx, dy);
        if (wear >= 0 && d > 1e-5 && d < 0.6) { const k = FAC[wear]; c.x = px0 + dx * k; c.y = py0 + dy * k; }
        px0 = c.x; py0 = c.y; if (c.y < 14 || c.y > 21 || c.x < 26 || c.x > 40) return;
        hud(wear < 0 ? L.hudN : fmt(L.hud, L.nm[wear])); if (wear < 0) return; t += dt; const at = K.dist(A[0], A[1]) < 0.9 ? 1 : K.dist(Z[0], Z[1]) < 0.9 ? 2 : 0;
        if (at && at !== from) { if (from) { say(fmt(L.count, L.nm[wear], Math.round(t * 1.6)), 'voice', 5000); tried |= 1 << wear; } from = at; t = 0; } else if (at) t = 0;
      },
    });
    const drop = () => { const e = ent('coat' + wear); if (e) { e.hidden = false; e.label = fmt(L.coat, L.nm[wear]); } wear = -1; };
    const fin = () => showEvent(L.T2, L.B2, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([q, c, r]) => ({ t: q, f: () => { say(r, '', 13000); K.finish('plates', c); } })));
    K.PLATES = { PEG, A, Z, LIGHT, FAC, wear: () => wear, tried: () => tried };
  }

  // ---------------------------------------------------------------- 21. Tower Eight
  // CANON: within thirty yards of the lip "anyone who goes silent begins to go. Not pulled; relieved ... at the pace of a man walking home at the end of a shift ... Other
  // characters can interrupt it only by talking to them, and the interrupter must then keep talking." (Vol VI §1) Tower Eight has no crew (js/rift100.js).
  {
    const L = {
      ask: S('Nineteen has stopped in the middle of a sentence about hens, which you have not heard anybody do here. She has one hand up. "There were two going by to Eight," she says, "and I can only hear one, and he\'s singing. He\'s only singing to keep himself company." She starts to talk again at once, and it is to you. "Eight\'s not manned. There\'s no bell at Eight. I can\'t leave the gun. You get hold of the back of his coat, and you talk to him, and you don\'t stop till you\'re under my bell, d\'you see, and you don\'t *pull*. They come if you\'re going the same way. And it doesn\'t matter what you say."'),
      yes: S('I am going.'), no: S('I cannot.'), wait: S('"North, toward Eight," says Nineteen. "And *talk*. If you can\'t think of anything then say that."'),
      him: S('One-Twenty-Eight'), look: S('He is standing with his face to the parapet, and it is a peaceful face. You would think that somebody had just told him he could sit down. Take hold of his coat'),
      got: S('You have him by the back of the coat. Now talk to him (the Murmur), and walk south, toward the bell. If you stop talking he will begin to go.'),
      hud: S('You have his coat. {0}'), h1: S('He is coming with you. Keep talking.'), h2: S('He has begun to go. Talk to him.'), h3: S('You have let go. Take hold again.'),
      edge: S('He has his knee on the parapet. You get both arms round him and lean back with everything you have, and you talk, you hear yourself, it is the days of the week; and he sits down against your legs. You will have to begin again from here.'),
      home: S('Nineteen\'s bell is over your heads. She has rung it once, and she is not looking at either of you, she is laying a gun and shouting about hens. One-Twenty-Eight has sat down on a coil of cable. His face has started to hurt him. That is what it looks like, when it comes back.'),
      T: S('One-Twenty-Eight'), B: S('"You had my coat," he says. His voice has to be fetched. "Somebody was going on and on. I was that *annoyed*." He puts his palms against his eyes. "I had just got everything put down," says One-Twenty-Eight. "Everything. I\'d put it all down." And then, not looking at you, "Did I say anything?"<br><br>He had. He had said it quite early on, over his shoulder, with great kindness. He had said, *You should come, too.*'),
      c1: S('Tell him what he said.'), c2: S('You said that I talked too much.'), c3: S('Nothing. Tell me about your boots.'),
      r1: S('He nods slowly. "They all say that," says One-Twenty-Eight. "I\'ve pulled in four. They all say it, and they\'re all so *nice* about it." He holds on to your sleeve for a bit. "It wasn\'t me," he says. "You know that. It\'s only that it uses your manners."'),
      r2: S('He laughs. It comes out of him in a lump, and frightens him, and then he does it again. "Well, you did," says One-Twenty-Eight. "Stairs! Who\'s got that much to say about *stairs*?" He is still talking about it when they come to fetch him. He is talking about it at supper.'),
      r3: S('He looks at his boots. "They\'re a nine," says One-Twenty-Eight. You wait. "I\'m an eight and a half," he says. "The left\'s all right in the wet." It is like seeing somebody pick up a very heavy bag, a strap at a time; but he picks it up.'),
      d1: S('"I had him in here," says Nineteen, "telling the new ones. *It uses your manners.* I\'ve been six years trying to think how to put that. So now they know: if it\'s polite, sit on it."'), d2: S('"—stairs," says Nineteen, "he does you, now, he does the voice; you\'d not know him; and I\'ll tell you a thing about hens—"'), d3: S('"He\'s got a pair of eight-and-a-halfs," says Nineteen. "I don\'t know who saw to that. I\'d a word with the hatch."'),
    };
    const R = () => RIFT100, D0 = -26.6, D1 = -19.4, RIN = -3.4, ROUT = -1.7; let on = false, held = false, deg = D0, r = -2.4, hint = 0;
    const pos = () => { const a = deg * PI / 180, q = R().RC + r; return [R().CX + Math.cos(a) * q, R().CY + Math.sin(a) * q]; };
    K.errand({
      id: 'quiet', maps: [W], giver: 'p100_19', sketch: ['hush', /one-twenty-eight|nineteen heard/],
      people: { e240_128: { name: L.him, sprite: 'p100_tr_a', portrait: 'townsman', greet: K.greet(L.look) } },
      jAsk: S('Nineteen heard a man go quiet on the wall by Tower Eight, where there is no crew and no bell. I am to take hold of the back of his coat, and talk, and walk him in under hers.'),
      jEnd: [S('One-Twenty-Eight is in. He asked if he had said anything, and I told him. He says that they all say it, and that it uses your manners.'), S('One-Twenty-Eight is in. He asked if he had said anything. I told him that he said I talk too much, and he laughed.'), S('One-Twenty-Eight is in. He asked if he had said anything. I asked him about his boots.')],
      reset() { on = K.step('quiet') === 1; held = false; deg = D0; r = -2.4; },
      dress() { if (K.step('quiet') === 1) { const [x, y] = pos(); K.prop('p100_tr_a', x, y, { key: 'q128', label: L.look, use: 'e240_quiet_take', facing: deg * PI / 180, radius: 0.35 }); } },
      talk: { p100_19() { const s = K.step('quiet'); if (s === 0) return K.offer('quiet', L.ask, L.yes, L.no, () => { on = true; return L.wait; }); if (s === 1) return { text: L.wait }; if (!K.fint('e240_19said', 1)) { K.f().e240_19said = 1; return { text: [L.d1, L.d2, L.d3][K.choice('quiet') - 1] || L.d1 }; } return null; } },
      use: { take() { if (!held) { held = true; hint = 0; say(L.got, 'warn', 9000); try { RIFT100.talk(); } catch (e) { /* not on the lip */ } } } },
      tick(dt) {
        if (K.step('quiet') !== 1) return; const e = ent('q128'); if (!e) return; if (!held) { if (K.dist(e.x, e.y) < 3) hud(L.h3); return; }
        const talking = (G.murmurT || 0) > 0 || hint < 3; hint += dt; const near = K.dist(e.x, e.y);
        if (near > 2.6) { held = false; say(L.h3, 'warn', 3000); return; }
        const c = K.cam(), a = Math.atan2(c.y - R().CY, c.x - R().CX) * 180 / PI;                    // he goes the way you are going, while you talk
        if (talking) { r = Math.max(RIN, r - 0.25 * dt); const want = Math.max(D0, Math.min(D1 + 0.5, a)); if (want > deg) deg = Math.min(want, deg + 0.55 * dt); }
        else { r += 0.3 * dt; if (r >= ROUT) { r = -2.6; hint = 0; held = false; say(L.edge, 'bad', 11000); K.hurt(3, L.edge); try { RIFT100.talk(); } catch (x) { /* */ } } }
        const [x, y] = pos(); e.moving = Math.hypot(x - e.x, y - e.y) > 0.002; e.x = x; e.y = y; e.facing = talking ? (deg + 90) * PI / 180 : deg * PI / 180;
        hud(fmt(L.hud, talking ? L.h1 : L.h2), (deg - D0) / (D1 - D0));
        if (deg >= D1) { on = false; held = false; hud(''); sfx('bell'); say(L.home, 'good', 9000); K.set('quiet', 2); K.after(1.5, tell); }
      },
    });
    const tell = () => showEvent(L.T, L.B, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([q, c, t]) => ({ t: q, f: () => { say(t, '', 13000); K.finish('quiet', c); } })));
    // (left or loaded between the bell and the question: he asks it when you next speak to Nineteen)
    const t19 = K.BY.quiet.talk.p100_19; K.BY.quiet.talk.p100_19 = () => (K.step('quiet') === 2 ? { text: L.B, choices: [[L.c1, () => { K.finish('quiet', 1); return L.r1; }], [L.c2, () => { K.finish('quiet', 2); return L.r2; }], [L.c3, () => { K.finish('quiet', 3); return L.r3; }]] } : t19());
    K.QUIET = { D0, D1, state: () => ({ deg, r, held }), pos };
  }
})();

// ================================================================ Redoubt Zero
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, Z = 'p114_redoubt', TV = 'p114_taverns';
  K.LOOK.e240_f44 = { yOff: -0.18 };
  K.ART.push((add, alias, px) => { alias('e240_f44', 'p114z_fortyfour'); add('e240_chalkrow', 60, 34, 0.5, (x) => { px(x, '#26282c', 0, 0, 60, 34); for (let j = 0; j < 4; j++) for (let i = 0; i < 18; i++) { px(x, '#a8a498', 3 + i * 3, 4 + j * 8, 2, 4); } px(x, '#e8e4d8', 54, 28, 4, 4); }); });

  // ---------------------------------------------------------------- 22. the new crates
  // CANON (Book One, 4006): "Whisper-Grove to the garrison at Redoubt Zero. Thirteen hundred-odd people, and I signed for every one"; 3882: "four hundred murmuring people stacked
  // in straw". The clerk's own words here since Phase 114: "That is the job: not hearing it."
  {
    const L = {
      ask: S('"Signed, signed; no," says Store-Clerk One-Twelve. She has put her pen down on the wrong side of the ink. "Four new crates. Forty years I have been a clerk, one place and another, and I never yet signed for a thing without a description. *Cores, glass, forty-eight.* That\'s a count. It isn\'t a description." She talks very fast, and does not look round at the store. "I am not able to hear them. It is the job. I wondered whether you were able."'),
      yes: S('I am able.'), no: S('No.'), how: S('"One from each," says One-Twelve. "Only the one. I could put it in the margin. There\'s a margin." She gives you the pencil from behind her ear.'),
      wait: S('"One from each," says One-Twelve. "I\'ll be signing."'),
      crate: S('A pine crate, in straw, stencilled with a grove. Put your ear to the slats'), crateD: S('A pine crate, in straw. There is a name in pencil on the lid, on the inside, where the straw will not rub it.'),
      T: S('Through the slats'),
      hear: [
        S('There are a dozen of them talking at once, low, none of them to you. You wait until you have one. It is a man, and he is counting sheep; he is not trying to sleep, he is counting *sheep*. "—forty-one, and that\'s Bess; forty-two. I\'ll do them again, Mister Lowe. Moy never lost one yet. Ask anybody for Abram Moy, they\'ll tell you—"'),
        S('This crate is all in a whisper. One of them keeps coming nearer, like a person who comes back to a door. "—no, it\'s Tarry, T, A, double R. *Joan*. There\'s a Jane Tarry and she\'s my sister, and I\'ve had her letters all my life. I\'m only saying, if there\'s a list—"'),
        S('Somebody is laughing in there. It goes on and on, and it is some time before you understand that it is one joke, and he has never been able to get to the end. "—so the priest says to Quennell; that\'s me; he says, *Hew Quennell, is that your pig?* and I says, I says, oh, dear—"'),
        S('It is very quiet, this one. You have almost taken your ear away. "Is it tomorrow?" says somebody small. A long time goes by. "Is it tomorrow *now*?" You say, through the slats, that it is not quite. "All right," it says. It does not say what it is called. You do not ask; it might think that you had come.'),
      ],
      opts: [[S('Abram Lowe.'), S('Bess Moy.'), S('Abram Moy.')], [S('Jane Tarry.'), S('Joan Tarry.'), S('Joan Terry.')], [S('Hew Quennell.'), S('Hugh Pigg.'), S('Father Quennell.')], [S('One who asks if it is tomorrow.'), S('Write nothing.'), S('A child.')]], right: [2, 1, 0, 0],
      names: ['Abram Moy', 'Joan Tarry', 'Hew Quennell', 'One who asks if it is tomorrow'], where: 'the store at Redoubt Zero',
      no1: S('You begin to write it, and somebody in the crate says "No," with great patience, as one does to clerks; and says it over.'), no4: S('You hold the pencil over the lid. It does not seem right to leave it at that. It did say something.'),
      ok: S('You write it in the straw-dust, and then in pencil, on the inside of the lid. In there, among the others, somebody says it over after you.'), hud: S('One from each crate: {0} of four.'),
      B: S('She takes the paper from you as if it were wet. She reads it once, moving her lips. "Moy," says One-Twelve. "Tarry. Quennell." She stops at the last, and does not say that one. Then she looks up, across the yard, to the tower where the crates go in when the next rotation comes for them. She signs for them both ways.<br><br>"I could write it in the margin," says One-Twelve. "Nobody reads the margin. Or I could read it out, when they go in. I would have to do it aloud. The men would hear what they were carrying."'),
      c1: S('Read them out.'), c2: S('Write them in the margin.'),
      r1: S('She puts the paper in her breast pocket, behind the number. "They\'ll drop one," says One-Twelve. "The first time." She takes up the pen, and then finds that she has not anything to say while she signs, and signs without.'),
      r2: S('She writes them small and very black, down the edge, and blots them, and shuts the book on them, and puts her hand on it. "There," says One-Twelve. "If anybody ever looks." She has a clerk\'s hand. It will last three hundred years.'),
      d1: S('"They did drop one," says One-Twelve. "It didn\'t break. They stood round it with their hats off, four great men, and then they picked it up like eggs." She is hoarse. "I\'ve asked the skyship for descriptions," she says, "in future."'), d2: S('"I have been back through the book," says One-Twelve. "There\'s a margin on every page." She has a pencil behind each ear. She is sitting with her back against the store.'),
    };
    const AT = [[24.4, 47.9], [25.9, 48.0], [27.3, 47.9], [28.3, 46.6]]; let got = 0; const n = () => [0, 1, 2, 3].filter((i) => got & (1 << i)).length;
    const listen = (i) => showEvent(L.T, L.hear[i], L.opts[i].map((q, j) => ({ t: q, f: () => { if (j !== L.right[i]) { say(i === 3 ? L.no4 : L.no1, 'warn', 6000); return; } if (!(got & (1 << i))) { got |= 1 << i; try { if (!G.ledger.some((q2) => q2 && q2.name === L.names[i])) G.ledger.push({ name: L.names[i], where: L.where, day: G.day }); } catch (e) { /* no ledger */ } } say(L.ok, 'good', 7000); if (n() === 4) K.set('names', 2); } })));
    K.errand({
      id: 'names', maps: [Z], giver: 'p114z_clerk', sketch: ['crates', /one-twelve/],
      jAsk: S('Store-Clerk One-Twelve has four new crates to sign for at Redoubt Zero, and wants a description. She cannot hear them. I am to put my ear to the slats, and get one name out of each.'),
      jEnd: [S('Abram Moy, Joan Tarry, Hew Quennell, and one who asks if it is tomorrow. Store-Clerk One-Twelve is going to read them out.'), S('Abram Moy, Joan Tarry, Hew Quennell, and one who asks if it is tomorrow. Store-Clerk One-Twelve has them in the margin.')],
      reset() { got = 0; },
      dress() { const s = K.step('names'); if (s) AT.forEach(([x, y], i) => K.prop('p114z_crate', x, y, { key: 'cr' + i, _i: i, label: s === 1 ? L.crate : L.crateD, use: s === 1 ? 'e240_names_hear' : undefined, solid: true, radius: 0.35 })); },
      talk: { p114z_clerk() { const s = K.step('names'); if (s === 0) return K.offer('names', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; if (s === 2) return { text: L.B, choices: [[L.c1, () => { K.finish('names', 1); return L.r1; }], [L.c2, () => { K.finish('names', 2); return L.r2; }]] }; if (!K.fint('e240_clsaid', 1)) { K.f().e240_clsaid = 1; return { text: K.choice('names') === 1 ? L.d1 : L.d2 }; } return null; } },
      use: { hear(e) { if (got & (1 << (e._i | 0))) say(L.ok, '', 3000); else { sfx('voice'); listen(e._i | 0); } } },
      tick() { if (K.step('names') === 1 && got) hud(fmt(L.hud, n()), n() / 4); },
    });
    K.NAMES = { AT, right: L.right };
  }

  // ---------------------------------------------------------------- 23. the ninety-first day
  // CANON (Vol II, 418): "Ninety-day rotations, strictly enforced." The sergeant's own words since Phase 114: "A man who stays past his row starts to like it here. That is how you know."
  {
    const L = {
      ask: S('Rota-Sergeant Seventy has his back to you and his nose to the board. "Ninety boxes," he says. "I cross one a day. And somebody has been at it with a wet thumb." He shows you. There are four rows with a smear in them. "One of these four has done his ninety, and gone round again, and I can\'t tell you which, for they all say it isn\'t them, and they\'re all *cheerful*." He lowers his voice; it is the only time you have heard it done here. "Get them talking. They\'ll not tell you a thing. But they can\'t not talk."'),
      yes: S('I will talk to them.'), no: S('That is your affair.'), how: S('"The last ship put down on the first of the month," says Seventy. "And the one before that. Ninety days and no more. Work it from there."'), wait: S('"Twenty-Six, Fifty-Eight, One-Forty, Ninety-Nine," says Seventy. "In the yard. And the sutler at the Tally knows when everything came, for he had to carry it."'),
      who: [S('Twenty-Six, of the Redoubt'), S('Fifty-Eight, of the Redoubt'), S('One-Forty, of the Redoubt'), S('Ninety-Nine, of the Redoubt')],
      talk: [
        S('"—no, I came with the turnips. You\'d remember if you came with the turnips. Sat on the sack the whole way, and they were all we had till the flour came, and I\'ve gone off them—"'),
        S('"—it\'s the mornings I like. You get up and it\'s so *clear*. The day I came you couldn\'t get in the Tally for straw, they were still unpacking that stove; I helped them get the door off for it. I burnt my hand. Look, you can\'t see where—"'),
        S('"—the stove was lit when I got here, thank you very much, I\'d have gone home else; and I\'ve moaned every day since, you ask them; the bread, the bed, that *board*—"'),
        S('"—there were two of us came off the ship with the flour, and the other one was sick in it. He\'ll tell you it was me. I\'ve got it marked on my bunk, how long; you want to see it, it\'s all little ships—"'),
      ],
      sut: S('"The stove?" says the sutler. "That came on the ship ninety-one days back. I know, because the night we lit it I put a cask down to be ready in ninety, and it was ready yesterday." He fills a cup. "Then it was turnips, the ship after. Then flour. We had some words about the turnips."'),
      hud: S('Who has been here longest? {0} of four have talked to you.'),
      back: S('"Well?" says Seventy, to the board.'), b0: S('Twenty-Six.'), b1: S('Fifty-Eight.'), b2: S('One-Forty.'), b3: S('Ninety-Nine.'), bn: S('I cannot tell you.'),
      wrong: S('Seventy runs his thumb along the row. "No," he says, after a time. "He came with the ship I was sick on. No. Go round again. There\'s one of them likes it here."'),
      T: S('Fifty-Eight'), BB: S('Fifty-Eight is sitting on the mast-step with his face up, like a man in a garden. "Oh," he says. "Did I say about the stove?" He does not mind at all. "It\'s only one. It\'ll be two tomorrow. There\'s a lad comes out in my place, and he\'s nineteen; I thought, let him have another month." He looks north. You would have said that nobody could do it for so long. "And then I thought, well, it isn\'t that, is it?" says Fifty-Eight. "It\'s the mornings."'),
      c1: S('Tell the sergeant.'), c2: S('Tell him to go and rub it out himself.'), c3: S('Say nothing.'),
      r1: S('Seventy does not shout. He goes and sits down by him on the mast-step, and says, "Turnips," and they go through it, the turnips and the flour, and who was sick. There is a lamp hung on the mast that night for the ship to come back. Fifty-Eight goes aboard her talking. Half way up the ladder he stops, and begins to complain of the cold.'),
      r2: S('He gets up. He is a big man, and he goes across the yard like one walking in deep water, and stands before the board a good while with his thumb wet. You see Seventy see him, and go on counting, and turn his back. "Ninety-one," says Fifty-Eight, aloud. It sounds as if it had cost him something. "It\'s *cold* out here," he says, next, in great surprise.'),
      r3: S('You say nothing, and he moves over to let you sit down. It is very clear. After a time you find that you have been looking at your hands. When you get up he does not turn his head.'),
      d1: S('"He writes," says Seventy. "From the wall. It\'s two sides about his feet. It is the best letter I ever had." He crosses a box.'), d2: S('"He owned up," says Seventy. "Off his own bat, I\'m told." He looks at you sidelong. "I\'ve moved the board. It faces south now. They can like *that*."'), d3: S('"Ninety-three, today," says Seventy. He has found it for himself. "He told me good morning." He has a lamp up for the ship, and he is standing under it, as though that would bring it on.'),
      n58: S('"Morning," says Fifty-Eight. He says it to the north.'),
    };
    const AT = [[24.4, 53.2, 'p148_t2'], [33.4, 65.2, 'p148_t6'], [41.0, 50.0, 'p148_t3'], [22.2, 64.8, 'p148_t7']]; let heard = 0, sut = false; const n = () => [0, 1, 2, 3].filter((i) => heard & (1 << i)).length;
    const people = {}, talk = {}; L.who.forEach((nm, i) => { people['e240_y' + i] = { name: nm, sprite: AT[i][2], portrait: i === 3 ? 'townswoman' : 'townsman', greet: K.greet(L.talk[i]) };
      talk['e240_y' + i] = () => { const s = K.step('board'); if (i === 1 && s === 2) return { text: L.BB, choices: [[L.c1, () => { K.finish('board', 1); return L.r1; }], [L.c2, () => { K.finish('board', 2); return L.r2; }], [L.c3, () => { K.finish('board', 3); return L.r3; }]] }; if (i === 1 && s === 9) return { text: L.n58 }; heard |= 1 << i; return { text: L.talk[i] }; }; });
    const guess = (i) => () => { if (i === 1) { K.set('board', 2); return L.go58; } return L.wrong; };
    L.go58 = S('Seventy looks at the row for a long time. "He held the door," he says. "I remember him holding the door." He puts the chalk in his pocket. "You go and talk to him. If I go it\'s an order."');
    Object.assign(talk, {
      p114z_serg() { const s = K.step('board'); if (s === 0) return K.offer('board', L.ask, L.yes, L.no, () => L.how); if (s === 1) return n() < 4 ? { text: L.wait } : { text: L.back, choices: [[L.b0, guess(0)], [L.b1, guess(1)], [L.b2, guess(2)], [L.b3, guess(3)], [L.bn, () => L.wait]] }; if (s === 2) return { text: L.go58 }; if (!K.fint('e240_70said', 1)) { K.f().e240_70said = 1; return { text: [L.d1, L.d2, L.d3][K.choice('board') - 1] || L.d1 }; } return null; },
      p114z_sutler() { if (K.step('board') === 1 && !sut) { sut = true; return { text: L.sut }; } return null; },
    });
    K.errand({
      id: 'board', maps: [Z, TV], giver: 'p114z_serg', sketch: ['names', /ninety-first day|fifty-eight/], people,
      jAsk: S('Somebody at Redoubt Zero is on his ninety-first day. The sergeant cannot tell who. It is Twenty-Six, Fifty-Eight, One-Forty or Ninety-Nine, and none of them will say. But they cannot help talking.'),
      jEnd: [S('Fifty-Eight had done his ninety and gone round again. He likes the mornings. I told the sergeant.'), S('Fifty-Eight had done his ninety and gone round again. He likes the mornings. He went and rubbed it out himself.'), S('Fifty-Eight had done his ninety and gone round again. He likes the mornings. I did not say anything to anyone.')],
      reset() { /* what you have been told you have been told: kept from the yard to the tavern and back */ },
      dress(m) { if (m !== Z) return; const s = K.step('board'); if (!s) return; AT.forEach(([x, y], i) => { if (s === 9 && i !== 1) return; if (s === 9 && K.choice('board') === 1) return; K.person('e240_y' + i, x, y, i === 1 ? -PI / 2 : PI / 2, { solid: false }); }); },
      talk, tick() { if (K.step('board') === 1 && G.mapId === Z && heard) hud(fmt(L.hud, n()), n() / 4); },
    });
    K.BOARD = { AT, heard: () => heard };
  }

  // ---------------------------------------------------------------- 24. Forty-Four goes out
  // CANON (Book One, 1367): "He had drunk in the taverns of Redoubt Zero, where the dead don't rot." Forty-Four has been at his table since Phase 114.
  {
    const L = {
      name: S('Thirty-Nine, of the Redoubt'),
      ask: S('A thin trooper is standing by Forty-Four\'s table with his hat in his hands. "It\'s his birthday," says Thirty-Nine. "He told me, once. And he\'s sat in the Tally ninety nights out of ninety; and he *owed* at the Tally. It was the Lead Cup that he liked. I thought I\'d take him over." He puts his hat on again. "He\'s not heavy. It\'s only that he\'s sat down. I want somebody for the back legs."'),
      yes: S('I will take the back legs.'), no: S('Leave him where he is.'), how: S('"I\'ll have him out in the yard," says Thirty-Nine. "Keep step. And you\'ll have to talk to him. I can\'t, I\'ve got my back to him, it\'d look rude."'),
      wait: S('"In the yard," says Thirty-Nine. "By the door."'), up: S('Take the back legs.'), upR: S('You bend your knees. He is lighter than you had thought, and he sits up very straight for it, and looks where he is going, which is more than you can.'),
      chair: S('Forty-Four, in his chair, half way across the yard. Say something to him'), hud: S('In step with Thirty-Nine. {0}'), hOk: S('Good.'), hNear: S('Too close. You are treading on his coat.'), hFar: S('Too far. The chair is tipping.'), hTalk: S('Nobody is talking to him. (Use Forty-Four)'),
      says: [S('"Mind your head," you tell Forty-Four. There is nothing over it but the sky.'), S('You tell Forty-Four about the weather. It is grey. You go into it.'), S('"Is it a big birthday?" you ask him. Thirty-Nine says over his shoulder that it is thirty-one, and that he had been dreading it.'), S('Two sentries turn round to look. "Evening, Forty-Four," says one. "Out on the town?" says the other.'), S('You tell Forty-Four that he owes at the Tally. He takes it very well.'), S('"Nearly there," you say. He has been nearly there since the spring.')],
      tip: S('The chair goes over to the left. Thirty-Nine says a word. Between you, you get it level; and Forty-Four, who has not spilt a drop, looks as he did.'), stop: S('Thirty-Nine has stopped. "Say something to him," he says. "It\'s gone quiet back there."'),
      T: S('The Lead Cup'), B: S('You get him in at the door sideways. There is a cheer, which stops, and then goes on, because there is no rule against it. Somebody has kept a chair and has to take it away again. They put a cup before him, and they have got hold of a candle from somewhere.<br><br>They sing. It is a short song, and it has a place in it for the name, and they come up to it all together, forty people; and they have none to put in. They all of them stop. It is one breath. Then somebody roars, "FORTY-FOUR!", and they bring the roof down.<br><br>It is late when Thirty-Nine finds you. "They\'d have him, here," he says. "They\'ve asked. There\'s a window." He turns his hat round. "But the Tally\'s used to him."'),
      c1: S('Leave him where they sing.'), c2: S('Take him home.'),
      r1: S('They put him by the window. It looks at a wall. In the morning there are two cups in front of him, and one has been drunk.'), r2: S('You take the back legs. Nobody says anything at the Tally when you come in; but the talk goes up, all of a sudden, like a fire when you have opened a door. His table has been wiped. Nobody had sat at it.'),
      d1: S('"It\'s like a tooth out," says the sutler of the Tally, looking at the table. "I go to fill his cup. I was going to let him off what he owed. I never told him." He sets down the jug. "They say he\'s got a window."'), d2: S('"They were very decent about it at the Cup," says the sutler of the Tally. "They\'ve asked for him on Massdays. I said I\'d put it to him."'),
      th: S('"Thirty-one," says Thirty-Nine. "He had said he\'d never see it." He gives that some thought. "Well, I don\'t know that he *did*."'),
    };
    const A = [41.6, 45.0], B = [41.6, 52.6], PATH = [[41.6, 45.0], [37.0, 46.4], [34.4, 49.6], [36.6, 52.8], [41.4, 53.4]], CUP = [16.9, 6.3]; let on = false, s0 = 0, quiet = 0, say2 = 0, bad = 0;
    const len = PATH.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]), 0);
    const at = (s) => { let q = s; for (let i = 1; i < PATH.length; i++) { const a = PATH[i - 1], b = PATH[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (q <= d) return [a[0] + (b[0] - a[0]) * q / d, a[1] + (b[1] - a[1]) * q / d]; q -= d; } return PATH[PATH.length - 1].slice(); };
    const orig = (hide) => { for (const e of G.ents) if (e && e._p114z === 'fortyfour') e.hidden = hide; };
    K.errand({
      id: 'seat', maps: [Z, TV], giver: 'e240_t39', sketch: ['table', /thirty-nine|forty-four/],
      people: { e240_t39: { name: L.name, sprite: 'p148_t8', portrait: 'townsman', greet: K.greet(L.ask) } },
      jAsk: S('It is Forty-Four\'s birthday. He has been dead since the spring. Thirty-Nine wants to take him over the yard to the Lead Cup, and I have the back legs, and the talking.'),
      jEnd: [S('Forty-Four went out for his birthday. They sang, and there was no name to put in it. He is at the Lead Cup now, by the window.'), S('Forty-Four went out for his birthday. They sang, and there was no name to put in it. We carried him home to his own table.')],
      reset() { on = false; s0 = 0; quiet = 0; },
      dress(m) {
        const s = K.step('seat'), c = K.choice('seat');
        if (m === TV) { orig(s === 1 || s === 2 || (s === 9 && c === 1)); if (s === 0) K.person('e240_t39', 4.2, 4.5, PI / 4, { solid: false }); if (s === 9) K.person('e240_t39', c === 1 ? 15.4 : 4.2, c === 1 ? 6.6 : 4.5, 0, { solid: false }); if (s === 2 || (s === 9 && c === 1)) K.prop('e240_f44', CUP[0], CUP[1], { key: 'f44', label: L.th, solid: true, radius: 0.4 }); if (s === 2) K.person('e240_t39', 15.4, 6.6, 0, { solid: false }); }
        if (m === Z && s === 1) { const [x, y] = at(1.6), [x2, y2] = at(0.4); K.person('e240_t39', x, y, 0, { solid: false }); K.prop('e240_f44', x2, y2, { key: 'chair', label: L.chair, use: 'e240_seat_say', radius: 0.4 }); }
      },
      talk: {
        e240_t39() { const s = K.step('seat'); if (s === 0) return K.offer('seat', L.ask, L.yes, L.no, () => L.how); if (s === 1) return G.mapId !== Z ? { text: L.wait } : on ? { text: L.how } : { text: L.how, choices: [[L.up, () => { on = true; s0 = 0.4; quiet = 0; say2 = 0; return L.upR; }], [L.no, () => null]] }; if (s === 2) return { text: L.B, choices: [[L.c1, () => { K.finish('seat', 1); return L.r1; }], [L.c2, () => { K.finish('seat', 2); return L.r2; }]] }; return { text: L.th }; },
        p114z_sutler() { if (K.done('seat') && !K.fint('e240_stsaid', 1)) { K.f().e240_stsaid = 1; return { text: K.choice('seat') === 1 ? L.d1 : L.d2 }; } return null; },
      },
      use: { say() { if (!on) { say(L.wait, '', 3000); return; } if (quiet < 2.5) return; quiet = 0; say(L.says[say2 % L.says.length], '', 6000); say2++; sfx('murmur'); } },
      tick(dt) {
        if (!on || G.mapId !== Z || K.step('seat') !== 1) return; const f = ent('e240_t39'), ch = ent('chair'); if (!f || !ch) return; quiet += dt; const d = K.dist(ch.x, ch.y); bad = Math.max(0, bad - dt * 0.4);
        const ok = d > 0.75 && d < 2.1, hush = quiet > 9;
        hud(fmt(L.hud, hush ? L.hTalk : ok ? L.hOk : d <= 0.75 ? L.hNear : L.hFar), s0 / len);
        if (hush) { if (quiet < 9 + dt * 1.5) say(L.stop, 'warn', 5000); f.moving = false; return; }
        if (!ok) { bad += dt * 1.4; f.moving = false; if (bad > 3) { bad = 0; say(L.tip, 'warn', 6000); sfx('creak'); } if (d > 6) { on = false; hud(''); } return; }
        s0 = Math.min(len + 1.2, s0 + 0.75 * dt); const [x, y] = at(Math.min(len, s0 + 1.25)), [x2, y2] = at(Math.min(len, s0)); f.facing = Math.atan2(y - f.y, x - f.x) || f.facing; f.x = x; f.y = y; f.moving = true; ch.x = x2; ch.y = y2; ch.facing = f.facing;
        if (s0 >= len) { on = false; hud(''); K.set('seat', 2); showEvent(L.T, L.B, [{ t: L.c1, f: () => { say(L.r1, 'good', 9000); K.finish('seat', 1); } }, { t: L.c2, f: () => { say(L.r2, 'good', 11000); K.finish('seat', 2); } }]); }
      },
    });
    K.SEAT = { PATH, at, len, s: () => s0, on: () => on };
  }
})();

// ================================================================ the Edge
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, E0 = 'p114_edge', W = 'p100_wall';
  const speak = () => { try { RIFT100.talk(); } catch (e) { /* not on the lip */ } };
  K.ART.push((add, alias, px) => {
    add('e240_felt', 24, 12, 0.16, (x) => { px(x, '#6a6258', 1, 2, 22, 9); px(x, '#8a8276', 1, 2, 22, 2); px(x, '#4e483f', 6, 6, 12, 1); });
    add('e240_grease', 18, 14, 0.2, (x) => { px(x, '#54585e', 2, 3, 14, 10); px(x, '#c8b478', 3, 2, 12, 3); });
    add('e240_flask', 12, 22, 0.3, (x) => { px(x, '#3c4a44', 2, 6, 8, 15); px(x, '#5a6a62', 3, 7, 2, 13); px(x, '#6a5238', 4, 1, 4, 5); });
    add('e240_candle', 8, 18, 0.24, (x) => { px(x, '#e0d8c0', 2, 5, 4, 13); px(x, '#2a2420', 3, 2, 1, 3); });
    add('e240_knots', 28, 14, 0.2, (x) => { for (let i = 0; i < 26; i++) px(x, i % 5 ? '#a08a60' : '#d8c890', 1 + i, 5 + (i % 7 < 3 ? 1 : 3), 2, i % 5 ? 2 : 5); });
    add('e240_bootpair', 30, 20, 0.28, (x) => { for (const i of [3, 16]) { px(x, '#2e2c2c', i, 2, 8, 13); px(x, '#2e2c2c', i, 13, 12, 4); px(x, '#4a4644', i, 2, 2, 13); px(x, '#1a1818', i, 17, 12, 2); } });
    add('e240_bootrow', 90, 26, 0.5, (x) => { for (let k = 0; k < 5; k++) { px(x, '#2a2c30', 6 + k * 17, 0, 2, 4); for (const i of [1, 8]) { px(x, '#2e2c2c', i + k * 17, 5, 5, 12); px(x, '#2e2c2c', i + k * 17, 15, 7, 4); } } });
  });

  // ---------------------------------------------------------------- 25. what the Brother wants
  // CANON (Book Three, 991 to 995; 1059): the Lead Brothers, "a sheet of hammered lead, pressed to the shape of the features like a death-mask, with no holes in it"; "the only men on the
  // Watch allowed to be silent"; one "had turned his blind head toward them, and lifted one hand a little from his side".
  {
    const L = {
      name: S('A Lead Brother, off his relief'),
      hi: S('One of the Lead Brothers is sitting at the foot of the wall with his back to it. You have not seen one sit. The hammered face comes round to you, with no eyes in it; and one hand comes up a little way off his knee. They may not speak. It is a hand that wants something.'),
      yes: S('Sit down on your heels in front of him.'), no: S('Leave him in peace.'), how: S('Beside him on the rock is what the last relief left: a strip of felt, a tin of tallow, a flask, a candle-end. He does not reach for them. It may be that he cannot see that they are there.'),
      sign: [S('He lays two fingers against the lead, where his cheek would be. He takes them away again very quickly, and shakes them.'), S('He turns his head to one side, and draws a thumb slowly along under the edge of the mask, from the ear to the chin. He looks at the thumb. He rubs it against his finger, as you would to feel if a thing ran smoothly.'), S('He points to your mouth. He opens and shuts his hand, like a bird\'s beak; and he turns the palm up, and waits.')],
      hint: [S('He does it again: cheek, and off, and shakes the fingers. It is not as a man does who has been burned. It is as one does who has touched iron in the winter.'), S('He does it again. It is just there, along the jaw, that the lead would rub.'), S('Beak, beak, beak, goes the hand. Then the palm. He does not want any of the things on the rock.')],
      offer: S('{0}. Hold it out to him'), it: [S('A strip of grey felt'), S('A tin of tallow'), S('A flask of water'), S('A candle-end')],
      no1: S('He finds it with his fingers, and puts it back into your hand, and folds your hand shut on it. No.'),
      ok1: S('He turns away from you to do it. When he turns back there is a line of grey under the edge of the lead, all the way round, and his shoulders have come down by an inch.'), ok2: S('He does the length of the jaw with one finger, twice, as carefully as you would grease a hinge in a house where somebody was asleep.'),
      talkT: S('What the Brother wants'), talkB: S('He wants you to talk. They stand along the lip day and night, and listen for the Watch; they have to listen to all of it. Nobody has said anything to *him* since he put on the lead. His hand is still held out, palm up, as if you might put it there.'),
      c1: S('Tell him something that matters.'), c2: S('Tell him about onions.'), c3: S('Tell him that you do not know what to say.'),
      r1: S('You tell him. It takes some time. You had not meant to say it out loud on this road, nor anywhere. The lead face does not change; it is lead. But when you have finished he closes the hand, slowly, as you do on something small that has been given you to look after; and he puts it inside his robe.'),
      r2: S('You get as far as the pan. The lead begins to shake. You stop, and he makes the beak at you, furiously, and you go on; and the whole great robed shape of him is rocking, with no sound at all. He has had six years of those onions, and he has never been told them *personally*.'),
      r3: S('He considers that. Then he reaches out, and finds your face, and lays two fingers on your mouth, very lightly; and he takes them away, and lays them on the lead. The same. You sit there by the wall together, being no good at it, till his relief comes.'),
      d1: S('He is standing at his post on the lip, with his back to you. As you go by the hand comes up from his side, closed, and goes down again.'), d2: S('He is standing at his post on the lip. As you go by he makes, very small, down by his hip, the motion of a man slicing something thin.'), d3: S('He is standing at his post on the lip. As you go by he lays two fingers on the lead. So do you.'),
      see: S('A Lead Brother, sitting with his back to the wall.'),
    };
    const AT = [4.2, 104.5], ITEMS4 = [['e240_felt', 5.6, 103.6], ['e240_grease', 5.9, 104.4], ['e240_flask', 5.8, 105.2], ['e240_candle', 5.3, 105.9]]; let k = 0, miss = 0;
    const third = () => { speak(); showEvent(L.talkT, L.talkB, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([q, c, r]) => ({ t: q, f: () => { speak(); say(r, '', 13000); K.finish('hands', c); } }))); };
    K.errand({
      id: 'hands', maps: [E0], giver: 'e240_brother', sketch: ['hush', /lead brother/],
      people: { e240_brother: { name: L.name, sprite: 'p100_brother', portrait: 'townsman', greet: K.greet(L.hi) } },
      jAsk: S('A Lead Brother sitting at the foot of the wall wants something. He may not speak. I shall have to work it out from his hands.'),
      jEnd: [S('The Lead Brother wanted felt for the cold, and tallow for the rubbing, and somebody to talk to him. I told him a thing that I have not written down here.'), S('The Lead Brother wanted felt for the cold, and tallow for the rubbing, and somebody to talk to him. I told him about onions.'), S('The Lead Brother wanted felt for the cold, and tallow for the rubbing, and somebody to talk to him. I did not know what to say, and he knew how that was.')],
      reset() { k = 0; miss = 0; },
      dress() { const s = K.step('hands'); if (s === 9) { K.person('e240_brother', 17.6, 112.5, 0, { solid: true }); return; } K.person('e240_brother', AT[0], AT[1], 0); if (s === 1) ITEMS4.forEach(([sp, x, y], i) => K.prop(sp, x, y, { key: 'it' + i, _i: i, label: fmt(L.offer, L.it[i]), use: 'e240_hands_give', radius: 0.3 })); },
      talk: { e240_brother() { speak(); const s = K.step('hands'); if (s === 0) return K.offer('hands', L.hi, L.yes, L.no, () => L.how + '<br><br>' + L.sign[0]); if (s === 1) { if (k === 2) return { text: L.sign[2], choices: [[L.c1, () => { K.finish('hands', 1); return L.r1; }], [L.c2, () => { K.finish('hands', 2); return L.r2; }], [L.c3, () => { K.finish('hands', 3); return L.r3; }]] }; return { text: miss ? L.hint[k] : L.sign[k] }; } return { text: [L.d1, L.d2, L.d3][K.choice('hands') - 1] || L.d1 }; } },
      use: { give(e) { const i = e._i | 0; speak(); if (K.step('hands') !== 1) return; if (i === k && k < 2) { sfx('pickup'); say(k ? L.ok2 : L.ok1, 'good', 8000); e.hidden = true; k++; miss = 0; const j = k; K.after(3.5, () => { say(L.sign[j], '', 9000); if (j === 2) K.after(5, third); }); } else { miss++; say(L.no1 + ' ' + L.hint[k], 'warn', 9000); } } },
    });
    K.HANDS = { AT, k: () => k };
  }

  // ---------------------------------------------------------------- 26. eyes down
  // CANON (Vol II, 539): the lip "simply stops being ground, gradually, at a rate correlated with how long you look at it"; Book Three, 995: "he found he was looking at his own feet";
  // Vol VI: "bare grey rock for thirty yards, and then the land stops being there." It does not move in Harvestmonth 419 (its coming in is Frostmonth's).
  {
    const L = {
      ask: S('Two-Oh-Eight has a line over her arm with a knot in it at every yard. "Quarter-day, near enough," she says. "Somebody takes the end to the lip, and counts the knots back. It\'s to see if it\'s where it was." She gives you the end of it. "It\'s a job for a person who can do as they\'re told. You can\'t *look*. You look at it, and there\'s less of it. I don\'t say that it\'s hard. I say that everybody looks."'),
      yes: S('Give me the end.'), no: S('Not today.'), how: S('"Go backwards," says Two-Oh-Eight, "or go looking at your boots. When your heel can\'t find anything, that\'s it. And talk. You\'d be surprised how many remember not to look and forget to talk."'),
      wait: S('"Peg\'s just outside the postern," says Two-Oh-Eight. "Take it from there."'), peg: S('A peg in the rock outside the postern, with a knotted line made fast to it. Take the end'), hud: S('The line. {0} yards. Do not look at it.'), look: S('Your eyes are coming up. Look down, or turn your back.'),
      lost: S('You are looking at your own feet. You do not know how long you have been. The line has gone slack in your hand, and there are not so many knots in it as there were; and you are further from the lip than you thought.'),
      heel: S('Your heel goes down, and there is not anything. There is not a drop. There is only not any more of it. You stand on the other foot and pull the line tight, with the whole of the end of the world behind your back like somebody waiting to use the door.'), n: S('Thirty yards, and a hand.'),
      back: S('"Thirty yards and a hand," says Two-Oh-Eight. She has a slate with a column on it. It says *30 & 1 hand*, all the way down; and there are twenty-five of them. "It\'s always that," she says. "It has been that since the first one. And I tell them, up on the wall, and nobody thanks me. They\'d sleep if I said it was going *back*." She holds the chalk out. "You took it. You call it."'),
      c1: S('Thirty yards and a hand.'), c2: S('Thirty yards, and two hands. It has gone back.'),
      r1: S('She writes it down under the others. "I\'d a feeling you would," says Two-Oh-Eight; and then, "It\'s a funny thing to be tired of. It staying where it is." She leans in at the postern stair and calls it up, and you hear it go along the wall from mouth to mouth, thirty and a hand, thirty and a hand, among the onions.'),
      r2: S('She looks at you, and at the slate, and writes it down. Her hand is not quite steady. She calls it up the postern stair, and you hear it go along the wall from mouth to mouth. By Tower Three it is a yard. By the time it has got to One there is a man laughing. "Well, it\'s only till the quarter," says Two-Oh-Eight.'),
      d1: S('"Thirty and a hand," says Two-Oh-Eight. "One of them came down to thank me. He said that he had rather know." She seems not to have got over it.'), d2: S('"They slept," says Two-Oh-Eight. "The whole of Six. You never heard such snoring. And I lay there and I thought: next quarter it will have come *in* a hand, and it won\'t have moved."'),
    };
    const PEG = [2.6, 97.4], LIP = 19.0, YD = (x) => Math.max(0, Math.min(30, Math.round((x - PEG[0]) / (LIP - PEG[0]) * 30))); let on = false, look = 0;
    K.errand({
      id: 'line', maps: [W, E0], giver: 'p114e_trooper', sketch: ['bore', /two-oh-eight/],
      jAsk: S('Two-Oh-Eight measures the ground between the wall and the lip four times a year, with a knotted line. Somebody has to take the end of it there. I may not look at where I am going.'),
      jEnd: [S('It is thirty yards and a hand from the postern to the lip. It was thirty yards and a hand last quarter, and every quarter. I said so.'), S('It is thirty yards and a hand from the postern to the lip. I said that it was two hands. They slept.')],
      reset() { on = false; look = 0; },
      dress(m) { if (m === E0 && K.step('line') === 1) K.prop('e240_knots', PEG[0], PEG[1], { label: L.peg, use: 'e240_line_take', radius: 0.4 }); },
      talk: { p114e_trooper() { const s = K.step('line'); if (s === 0) return K.offer('line', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; if (s === 2) return { text: L.back, choices: [[L.c1, () => { K.finish('line', 1); return L.r1; }], [L.c2, () => { K.finish('line', 2); return L.r2; }]] }; if (!K.fint('e240_208said', 1)) { K.f().e240_208said = 1; return { text: K.choice('line') === 1 ? L.d1 : L.d2 }; } return null; } },
      use: { take() { if (K.step('line') !== 1 || on) return; on = true; look = 0; sfx('pickup'); speak(); for (let i = 0; i < 10; i++) K.prop('e240_cord', PEG[0], PEG[1], { key: 'ln', nopick: true, yOff: -0.05 }); } },
      tick(dt) {
        if (!on || G.mapId !== E0 || K.step('line') !== 1) return; const c = K.cam(), y = YD(c.x), looking = Math.cos(c.dir) > 0.25 && (c.pitch || 0) > -14 && c.x > 6;
        let k = 0; for (const e of G.ents) if (e && e._e240 === 'ln') { const u = (++k) / 11; e.x = PEG[0] + (c.x - PEG[0]) * u; e.y = PEG[1] + (c.y - PEG[1]) * u; }
        look = looking ? look + dt : Math.max(0, look - dt * 2); hud(look > 0.2 ? L.look : fmt(L.hud, y), y / 30);
        if (look > 1.4) { look = 0; say(L.lost, 'bad', 9000); K.push(Math.max(PEG[0] + 0.8, c.x - 4.5), c.y); c.pitch = -30; speak(); return; }
        if (c.x >= LIP - 0.25) { on = false; hud(''); speak(); say(L.heel, 'warn', 10000); K.push(LIP - 1.4, c.y); K.drop((e) => e._e240 === 'ln'); K.after(4, () => say(L.n, 'good', 5000)); K.set('line', 2); }
      },
    });
    K.LINE = { PEG, LIP, on: () => on, look: () => look };
  }

  // ---------------------------------------------------------------- 27. side by side
  // CANON (Vol II): "A soldier who deserts toward the Maw has 'gone to listen,' never deserted."; "a hundred and eighty" of them since the year of the crack (js/rift100.js); "The Watch does not bury."
  {
    const L = {
      ask: S('"There\'s boots out there," says Two-Oh-Eight. She has the postern open the width of her face. "They take them off. Did you know that? I never knew why, till I went a bit of the way myself. It\'s so as not to be any trouble. You put them side by side." She breathes in. "There\'s five pair, since the spring. The Brothers don\'t touch them. I look at them every day of my life, and I can\'t. You\'d have to say the number, when you take them up. It\'s inked in the tongue. You can\'t just *take* them."'),
      yes: S('I will bring them in.'), no: S('I am sorry. No.'), wait: S('"Five pair," says Two-Oh-Eight. "Up and down from the postern. And say the number."'),
      pair: S('A pair of boots on the bare rock, side by side, with the toes to the edge. Take them up'), hud: S('Boots: {0} of five.'),
      num: [S('"One-Sixteen," you say. They are a small pair. The laces have been tucked in.'), S('"Sixty-Seven." There is a stocking in each, rolled.'), S('"Twenty-Two." The left has been mended lately, and by somebody who took trouble.'), S('"One-Fifty-One." They are standing a very little apart. He was not a tidy man; and he had tried.'), S('"Seventy-Four." You have to say it twice. Between the boots there is a pipe, and it is filled, and it has not been lit.')],
      T: S('Five pair'), B: S('You put them down on the lane, inside the postern, in the order you found them. Two-Oh-Eight says the numbers over. She shuts the door on the not-colour, and it takes both of them, her and the door.<br><br>"There\'s nails," she says. "By the masks. They could go up." One-Oh-Six\'s runner is waiting in the lane with an empty barrow; she has come down for the lamp-oil. She does not say anything about boots. You can see her own. There is string round one.'),
      c1: S('Hang them up on the nails.'), c2: S('Put them in the barrow.'),
      r1: S('It is a long business, getting five pair to hang straight. When it is done the runner reads the numbers out, all five, quite loud, and goes off up the lane with her oil, one foot flapping. "I\'ll see she\'s right," says Two-Oh-Eight. "I\'ve a spare pair. I never thought of it."'),
      r2: S('The runner takes out her knife, and kneels down, and cuts the number from each tongue, and gives them to you: five bits of leather. Then she puts Seventy-Four\'s on, there and then, and stamps, and looks astonished. Two-Oh-Eight has the pipe. She turns it over. "He was saving that," she says. And, by and by, "Well, go on, then. Has anybody a light?"'),
      d1: S('"I say good morning to them," says Two-Oh-Eight. She has polished them. "It isn\'t *for* anything."'), d2: S('"That\'s Twenty-Two going by," says Two-Oh-Eight, with her head up. There are boots on the wall-walk, over your heads. "I know him by the mend." They go along toward Six, not hurrying, and turn, and come back.'),
      row: S('Five pair of boots, hung in a row on nails. They have been polished.'), runner: S('One-Oh-Six\'s runner'), run: S('"—and it\'s dry in there," says the runner, looking down, "I\'d forgotten, you know, *dry*—"'),
    };
    const AT = [[8.4, 74.5], [13.0, 84.6], [10.4, 99.4], [14.8, 109.5], [9.2, 119.2]]; let got = 0; const n = () => [0, 1, 2, 3, 4].filter((i) => got & (1 << i)).length;
    const lane = () => { try { const e = G.ents.find((q) => q && q.id === 'p114e_trooper'); return e ? [e.x, e.y] : [329.9, 86.9]; } catch (e) { return [329.9, 86.9]; } };
    K.errand({
      id: 'boots', maps: [W, E0], giver: 'p114e_trooper', sketch: ['boots', /five pair/],
      people: { e240_runner: { name: L.runner, sprite: 'p148_t4', portrait: 'townswoman', greet: K.greet(L.run) } },
      jAsk: S('The ones who go to listen take off their boots first. There are five pair out on the rock since the spring. I am to say the number of each, and bring them in.'),
      jEnd: [S('One-Sixteen, Sixty-Seven, Twenty-Two, One-Fifty-One, Seventy-Four. Their boots are on the nails by the postern.'), S('One-Sixteen, Sixty-Seven, Twenty-Two, One-Fifty-One, Seventy-Four. Their boots are walking about on the wall. I have the numbers.')],
      reset() { /* what you have taken up you are carrying */ },
      dress(m) { const s = K.step('boots'); if (m === E0 && s === 1) AT.forEach(([x, y], i) => { if (!(got & (1 << i))) K.prop('e240_bootpair', x, y, { key: 'bp' + i, _i: i, label: L.pair, use: 'e240_boots_take', radius: 0.35 }); }); if (m === W && s === 9) { const [x, y] = lane(); if (K.choice('boots') === 1) K.prop('e240_bootrow', x - 1.0, y + 0.9, { label: L.row, yOff: -0.9 }); else K.person('e240_runner', x - 1.2, y + 1.2, 0, { solid: false }); } },
      talk: {
        p114e_trooper() { const s = K.step('boots'); if (!K.done('line') || !K.fint('e240_208said', 1)) return null; if (s === 0) return K.offer('boots', L.ask, L.yes, L.no, () => L.wait); if (s === 1) return n() < 5 ? { text: L.wait } : { text: L.B, choices: [[L.c1, () => { K.finish('boots', 1); return L.r1; }], [L.c2, () => { K.finish('boots', 2); return L.r2; }]] }; if (!K.fint('e240_btsaid', 1)) { K.f().e240_btsaid = 1; return { text: K.choice('boots') === 1 ? L.d1 : L.d2 }; } return null; },
        e240_runner() { return { text: L.run }; },
      },
      use: { take(e) { const i = e._i | 0; if (got & (1 << i)) return; got |= 1 << i; e.hidden = true; speak(); sfx('pickup'); say(L.num[i], 'voice', 7000); } },
      tick() { if (K.step('boots') === 1 && G.mapId === E0) hud(fmt(L.hud, n()), n() / 5); },
    });
    K.BOOTS = { AT, got: () => got };
  }
})();
