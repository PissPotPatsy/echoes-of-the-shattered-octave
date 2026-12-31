// ============================================================
//  errands240b — Phase 240: the errands of the White Mile, the Pilgrim Chain, the Vigil and its cliffs, the Basilica school and
//  the black square. The kit is ERRANDS240 (js/errands240a.js), and so are the rules. Everything not quoted is [PROPOSED].
//
//  Not done here, because the books do it later (Book Two, 11 to 25 Ashfall and after): the black angel is not seen, heard or named; the
//  Unison is not stopped; the line does not move; nobody has heard of a Restoration; no treble has been chosen; the bell of the Vigil is Sister
//  Ottavia's to ring.
// ============================================================
'use strict';

// ================================================================ the White Mile
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, M = 'p97_mile', T = 'p92_tiers';
  K.ART.push((add, alias, px) => {
    for (let q = 0; q < 3; q++) add('e240_paper' + q, 24, 20, 0.3, (x) => { px(x, '#f4f0e4', 2, 3, 20, 14); const c = ['#141216', '#77747a', '#c4c0ba'][q]; px(x, c, 6, 9, 12, 2); px(x, c, 4, 7, 4, 2); px(x, c, 16, 7, 4, 2); px(x, c, 11, 6, 3, 8); px(x, ['#c89a30', '#d8c088', '#e6dcc4'][q], 17, 4, 3, 3); });
    add('e240_pebble', 10, 8, 0.1, (x) => { px(x, '#8a867e', 1, 2, 8, 5); px(x, '#b4b0a8', 2, 2, 5, 1); });
    add('e240_sack', 28, 30, 0.5, (x) => { px(x, '#3a3028', 5, 8, 18, 21); px(x, '#54463a', 6, 9, 5, 18); px(x, '#241d18', 9, 4, 10, 4); px(x, '#cfd2d6', 12, 2, 5, 3); });
    add('e240_newboots', 28, 20, 0.28, (x) => { for (const i of [3, 15]) { px(x, '#1c1a1c', i, 2, 8, 12); px(x, '#1c1a1c', i, 12, 11, 4); px(x, '#a89468', i, 16, 11, 2); px(x, '#c0382c', i + 1, 16, 2, 1); px(x, '#c0382c', i + 5, 16, 2, 1); } });
  });

  // ---------------------------------------------------------------- 8. the pebble
  // CANON (Book Two, Part Two, 975): on the line, "A child's drawing on a scrap of paper, weighted with a pebble: a black shape with wings, and a sun crossed out."
  // The Tiers "leave food out for it on the line". By the books the drawings are taken in the night. Nobody here says by what.
  {
    const L = {
      name: S('Amity Fairlie, who is eight'),
      ask: S('A girl is lying on her stomach at the top of the walkway, with her chin on the boards, looking at the line. She has a sheet of paper under her, held down with both elbows. "I\'m not to go any nearer," says Amity Fairlie. "I\'m to stop where my shadow stops. It\'s for up there." She lets you see it. There is a black shape, with wings, and a sun, and somebody has been very firm with the sun. "It wants to go by the bread. With a stone on, or it blows."'),
      yes: S('I will put it there.'), no: S('Not now.'), go: S('She gives it up a corner at a time. "It wants to go by the bread," she says again, in case you are the kind that forgets.'),
      wait: S('"It\'s blown," says Amity Fairlie. She has watched the whole of it, through her fingers. "It does that. It\'ll be going white. You have to be quick, but you have to be quick *in the dark bits*."'),
      put: S('A clear place on the line, beside the bread. Put the drawing down here'),
      gust: S('You bend for a stone. The wind that comes down off the Spire has no weight in it at all, and it takes the paper out from under your hand like a card out of a pack.'),
      paper: S('A child\'s drawing, blown up against a shadow. Take hold of it'), fly: S('It goes again.'), stuck: S('It has blown into the foot of the stair, out of the wind, and there it stays.'),
      hud: S('The drawing. The white is in it: {0} parts of the black are left.'),
      q: [S('You have it. The black is still black.'), S('You have it. The black has gone to grey, and the sun is nearly not there; but then she had crossed it out.'), S('You have it. There is the ghost of a thing with wings on it, if you hold it to the shade and know what you are looking for.')],
      T: S('The line'), B: S('You put it down by the bread, and a stone on it, and the wind has a try, and gives it up. There are other stones here. They are in a row, each a little way from the next, with nothing under them.<br><br>From the walkway a small clear voice says, in the Narrow, "Does it take them? Or do they blow?"'),
      c1: S('The stones are still here. The papers are not.'), c2: S('I do not know.'), c3: S('I think that the wind has them.'),
      r1: S('She works it out with her chin on the boards. You can see it arrive. "Then it moves the stone," says Amity Fairlie, "and it puts it *back*."'),
      r2: S('"No," says Amity Fairlie. "Nobody does. I ask everybody." She does not seem to mind it. She rolls over on her back, and looks at the dark for a change.'),
      r3: S('She thinks about that for a good while. "Then I\'ll want a bigger stone," she says.'),
      d1: S('"I did one with you in it," says Amity Fairlie. "You\'re at the edge, where the paper stops. I put you holding the stone." She thinks. "It took that one the same night."'), d2: S('"I asked the lamp-man and he didn\'t know either," says Amity Fairlie, with some satisfaction. "That\'s eleven."'), d3: S('She has a stone in front of her that must have taken her most of a day to carry. "It went," says Amity Fairlie. "The *stone* was still there." She looks at you as you might at a person who had told you something about the wind.'),
      bread: S('The drawing, with its stone on.'),
    };
    // from shade to shade along the first tier (js/whitemile97.js's own shadows); the last is under the stair, out of the wind
    const SPOTS = [[23.5, 14.8], [18.4, 18.6], [13.4, 18.6], [14.8, 22.6], [27.0, 27.6], [32.0, 27.8], [23.9, 28.4]], PUT = [25.4, 12.9];
    let on = false, i = 0, rest = 0, ink = 1, fly = 0, from = [0, 0];
    const q = () => (ink > 0.66 ? 0 : ink > 0.33 ? 1 : 2);
    K.errand({
      id: 'drawing', maps: [M], giver: 'e240_amity', sketch: ['names', /amity fairlie|a drawing on the line/],
      people: { e240_amity: { name: L.name, sprite: 'p149_child2', portrait: 'nell', greet: K.greet(L.ask) } },
      jAsk: S('Amity Fairlie has made a drawing, to go on the line beside the bread, with a stone on it. She may not go nearer than her own shadow does. I have said that I will put it there.'),
      jEnd: [S('Amity Fairlie\'s drawing is on the line. The stones of the ones before it are still there, in a row, and I told her so.'), S('Amity Fairlie\'s drawing is on the line. She asked me whether something takes them, or they blow. I said that I did not know.'), S('Amity Fairlie\'s drawing is on the line. I told her that the wind has the others. She is going to find a bigger stone.')],
      reset() { on = false; i = 0; ink = 1; fly = 0; },
      dress() { K.person('e240_amity', 26.6, 7.6, PI / 2, { solid: false }); const s = K.step('drawing'); if (s === 1 || s === 2) K.prop('e240_pebble', PUT[0], PUT[1], { label: L.put, use: 'e240_drawing_put', radius: 0.35 }); if (s === 9) { K.prop('e240_paper0', PUT[0], PUT[1], { label: L.bread }); K.prop('e240_pebble', PUT[0], PUT[1] + 0.02, {}); } },
      talk: { e240_amity() { const s = K.step('drawing'); if (s === 0) return K.offer('drawing', L.ask, L.yes, L.no, () => L.go); return { text: s === 9 ? [L.d1, L.d2, L.d3][K.choice('drawing') - 1] : on ? L.wait : L.go }; } },
      use: {
        put() { const s = K.step('drawing'); if (s === 2) { showEvent(L.T, L.B, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([t, c, r]) => ({ t, f: () => { say(r, '', 9000); K.finish('drawing', c); } }))); return; }
          if (s !== 1 || on) return; on = true; i = 0; ink = 1; fly = 1; from = [PUT[0], PUT[1]]; say(L.gust, 'warn', 8000); K.prop('e240_paper0', PUT[0], PUT[1], { key: 'paper', label: L.paper, use: 'e240_drawing_take', radius: 0.4 }); },
        take() { if (!on || fly > 0) return; on = false; sfx('pickup'); hud(''); say(L.q[q()], q() === 2 ? 'warn' : 'good', 7000); K.set('drawing', 2); },
      },
      tick(dt) {
        if (!on) return; const e = ent('paper'); if (!e) return; hud(fmt(L.hud, Math.max(1, Math.round(ink * 7))), ink);
        if (fly > 0) { fly = Math.max(0, fly - dt / 1.8); const u = 1 - fly, s = u * u * (3 - 2 * u), p = SPOTS[i]; e.x = from[0] + (p[0] - from[0]) * s + Math.sin(u * 9) * 0.35 * fly; e.y = from[1] + (p[1] - from[1]) * s; e.yOff = -(Math.sin(u * PI) * 0.9); ink = Math.max(0.1, ink - dt * 0.045); e.sprite = 'e240_paper' + q(); if (!fly) { e.yOff = 0; rest = 7.5; } return; }
        if (i >= SPOTS.length - 1) { if (rest > 0) { rest = 0; say(L.stuck, '', 6000); } return; }
        rest -= dt; if (rest <= 0) { from = SPOTS[i]; i++; fly = 1; if (K.dist(e.x, e.y) < 9) say(L.fly, '', 2500); }
      },
    });
    K.DRAWING = { SPOTS, PUT, at: () => ({ on, i, fly, ink }) };
  }

  // ---------------------------------------------------------------- 9. red thread
  // CANON: the Bleached of the Glassmarket, "seven years thin"; "Don't touch them." (Book Two, Part Two, ch. 10)
  {
    const L = {
      ask: S('Anselm Dray has a pair of boots on the bench that is nobody\'s size he has mentioned. The soles are tarred rope. He turns one over so that you see the stitching. It is red. "I make a pair every year," he says. "About now. My Jessamy went up for a jug of oil, the morning it let go. The old Glassmarket, on the fourth above the line. I\'d said I\'d go." He puts the boot down beside the other and lines up the toes. "I sold rope soles to half the city. But red thread I only used the once. And a cross in the heel, where nobody\'d see it but me."'),
      yes: S('I will look.'), no: S('I cannot.'), how: S('"By night," says Anselm Dray. "And you\'ll not touch her. I know that you know. I only want to have said it."'),
      wait: S('"The fourth above the line," says Anselm Dray. He has the boot in his lap. "She\'d have the jug."'),
      seen: { blStall: S('She sold glass. Her clogs are wood, and as white as the stall.'), blBasket: S('A strap shoe with a button. The button has gone.'), blBench: S('Two old men in slippers. They had only come down for the sun.'), blFount: S('Bare feet. The shoes are beside her, side by side, on the rim.'), blPorter: S('A porter\'s boots, nailed, with the nails gone through to nothing.'), blUp: S('A court shoe, very narrow. She has turned her heel to look up.'),
        blStool: S('Rope soles. You get down on your hands and knees on the white stone to see. The thread is thread. It has no colour now, but it was never crossed at the heel. He sold a great many boots.'),
        blJug: S('Rope soles. You get down on your hands and knees on the white stone. There is no red here; there is no red anywhere above the line. But at the heel, where nobody would see it, one stitch goes over another. You can see the jug\'s shape, and a little of the street, through her hand.') },
      hud: S('Look at their feet. Do not touch. {0} looked at.'),
      back: S('"Well?" says Anselm Dray. He has cleared the bench. There is nothing on it but the boots.'),
      c1: S('She is there. She has the jug.'), c2: S('I could not find her.'),
      r1: S('He nods for some time. "Is she stood up straight?" he says. You tell him that she is. "She\'d have a stoop, else, carrying," says Anselm Dray. "I was always on at her." He picks up the boots by their loops. It takes him two tries to find a nail to hang them on, and there is a row of nails.'),
      r2: S('"No," says Anselm Dray. "There\'ll have been a crowd, that time of the morning." He takes up the left boot, and looks into it as if it might be further down. "She may have got on. She\'d a sister on the eighth." He begins to wax a thread. It is red.'),
      d1: S('"I let a girl off the ladders have them," says Anselm Dray. "She\'d her foot through her own. They fit her where they touch." He is making a pair with black thread. "I thought, well. They\'re boots."'),
      d2: S('There is a pair on the bench with one sole on. "It\'s early yet," says Anselm Dray. "I like to have them by me."'),
      nail: S('A pair of chain-walk boots on a nail, soled with rope, stitched in red. Nobody has worn them. There are six more pairs beside them.'),
    };
    let seen = 0; const KEYS = ['blStall', 'blBasket', 'blBench', 'blFount', 'blPorter', 'blJug', 'blUp', 'blStool'];
    const n = () => KEYS.filter((_, i) => seen & (1 << i)).length;
    const E = K.errand({
      id: 'soles', maps: [T, M], giver: 'p92_anselm', sketch: ['boots', /anselm dray|red thread/],
      jAsk: S('Anselm Dray\'s wife went up to the old Glassmarket for oil on the morning of the Fracture. He sewed her soles with red thread and a cross at the heel. I am to look, and not to touch.'),
      jEnd: [S('Jessamy Dray is in the Glassmarket, with the jug. She is standing up straight. I told Anselm so.'), S('I found the cross in the heel. I told Anselm that I could not find her. He has begun another pair.')],
      reset() { seen = 0; },
      dress(m) { if (m === T && K.done('soles')) K.prop('e240_newboots', 19.0, 121.4, { label: L.nail, yOff: -0.7 }); },
      talk: { p92_anselm() { const s = K.step('soles'); if (s === 0) return K.offer('soles', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; if (s === 2) return { text: L.back, choices: [[L.c1, () => { K.finish('soles', 1); return L.r1; }], [L.c2, () => { K.finish('soles', 2); return L.r2; }]] };
        if (!K.fint('e240_ansaid', 1)) { K.f().e240_ansaid = 1; return { text: K.choice('soles') === 1 ? L.d1 : L.d2 }; } return null; } },
      any(e) { if (e.use !== 'p97_bleached' || K.step('soles') !== 1) return false; const i = KEYS.indexOf(e._key); if (i < 0) return false; seen |= 1 << i; say(L.seen[e._key], e._key === 'blJug' ? 'voice' : '', 9000); if (e._key === 'blJug') { hud(''); K.set('soles', 2); } return true; },
      tick() { if (K.step('soles') === 1 && G.mapId === M && K.cam().y > 81) hud(fmt(L.hud, n())); },
    });
    K.SOLES = E;
  }

  // ---------------------------------------------------------------- 10. under the cart
  // CANON: the Unison goes by its ears ("they could not hear"); forty in their ranks, up and down their street (js/whitemile97.js keeps them; nothing here stops them).
  {
    const L = {
      sis: S('Hob Maddock\'s sister'), him: S('Wat Maddock, of the scavengers'),
      ask: S('A woman wound in black to the eyes is standing at the foot of the end-ladder with a cup in each hand. Both cups are full. "He\'s got a cough," she says. "I told him. You don\'t go up with a cough. He went up Hearthday, and I can hear him from here, on a still night, on the third tier, where *they* walk. He\'ll be under the shade of the old trough. He\'ll be lying there with his sleeve in his mouth."'),
      yes: S('I will bring him down.'), no: S('I am sorry.'), how: S('"It comes about four times to the minute," she says. "You\'d get to know it. There\'s a bit after each when he\'s quiet as a cup."'), wait: S('She holds up a finger for you to be quiet, and listens. Then she nods. He has coughed.'),
      hi: S('He is lying along the shade of a stone trough, wound in black, with his face in the crook of his arm. One eye looks at you. "They go right up to the end," he breathes, "and stand. And then they go right down to the other end, and stand." He has had three nights to learn it. Beside him is a sack. It is not a big sack. "Spoons," says Wat Maddock. "It\'s a winter. It\'s two." He moves it with a finger, and it says so.'),
      c1: S('Leave the spoons.'), c2: S('Bring the spoons.'), r1: S('He looks at the sack for as long as it takes to breathe in. "Right," he says; and he puts it back in the shade, and pats it, so that it will not ring.'), r2: S('He winds his scarf round the neck of the sack and hugs it to him. It rings all the same, a very little, with his heart.'),
      hud: S('Wat Maddock. {0} (Use him: come on, or wait.)'), hW: S('He is waiting where he is.'), hC: S('He is behind you.'), hS: S('He is going to cough.'), cough: S('He coughs. He has his whole sleeve in his mouth, and it goes up the white street like a dropped tray.'),
      come: S('He gets his feet under him.'), stay: S('He goes flat.'), lost: S('They have heard. He goes back under the trough on his elbows, faster than you would have thought.'),
      out: S('The stair, and shade on it. Wat Maddock sits down on the top step and coughs until he has finished; it takes some time. "I\'ll do the rest on my own," he says. "I know the rest."'),
      T: S('Wat Maddock'), d1: S('"He dreams about those spoons," says his sister. "He says there were nineteen of one kind." She has one cup in her hands, and it is empty. "I\'d as soon have him say it as not."'), d2: S('"We\'ve oil in," says his sister, "and a door that shuts. And he\'s still got the cough." She looks at you. "He says he could hear them listening. To the spoons. He\'d not do it again, he says. He says that every time I light the lamp."'),
      trough: S('The shade of a stone trough. Somebody has lain here some time.'), sack: S('A sack, in the shade. Nobody is coming back for it.'),
    };
    const LIE = [23.5, 67.4], OUT = [23.6, 57.4]; let on = false, come = false, t = 0, warnedC = false; const CYC = 15;
    const U = () => { try { return WHITEMILE97.unison(); } catch (e) { return { state: 'walk' }; } };
    K.errand({
      id: 'cough', maps: [M], giver: 'e240_sister', sketch: ['hush', /wat maddock/],
      people: { e240_sister: { name: L.sis, sprite: 'p149_u2', portrait: 'townswoman', greet: K.greet(L.ask) }, e240_wat: { name: L.him, sprite: 'p149_bolt', portrait: 'townsman', greet: K.greet(L.hi) } },
      jAsk: S('Wat Maddock went up to the third tier with a cough, and has lain three nights beside the street where the Unison walks. They hear everything. I am to bring him down between one cough and the next.'),
      jEnd: [S('Wat Maddock is down. He left a winter\'s worth of spoons behind him in the shade, because they rang.'), S('Wat Maddock is down, and the spoons with him. They rang the whole way.')],
      reset() { on = false; come = false; t = 0; },
      dress() { K.person('e240_sister', 29.4, 6.6, PI / 2, { solid: false }); const s = K.step('cough'); if (s === 1) K.person('e240_wat', LIE[0], LIE[1], -PI / 2, { solid: false }); if (s === 1 || (s === 9 && K.choice('cough') === 1)) K.prop('e240_sack', LIE[0] + 0.7, LIE[1] + 0.2, { label: L.sack }); if (s === 9) K.person('e240_wat', 30.8, 5.4, PI, { solid: false }); },
      talk: {
        e240_sister() { const s = K.step('cough'); if (s === 0) return K.offer('cough', L.ask, L.yes, L.no, () => L.how); return { text: s === 1 ? L.wait : K.choice('cough') === 1 ? L.d1 : L.d2 }; },
        e240_wat() { const s = K.step('cough'); if (s !== 1) return { text: K.choice('cough') === 1 ? L.d1 : L.d2 }; if (!on) return { text: L.hi, choices: [[L.c1, () => go(1, L.r1)], [L.c2, () => go(2, L.r2)]] }; return null; },
      },
      anyTalk(e) { if (e.id !== 'e240_wat' || !on || K.step('cough') !== 1) return false; come = !come; say(come ? L.come : L.stay, '', 2000); return true; },
      tick(dt) {
        if (!on || K.step('cough') !== 1) return; const e = ent('e240_wat'); if (!e) return; const c = K.cam(), sack = K.fint('e240_spoons', 2) === 2;
        t += dt; const u = t % CYC, soon = u > CYC - 3; if (!soon) warnedC = false; else if (!warnedC) { warnedC = true; }
        hud(fmt(L.hud, soon ? L.hS : come ? L.hC : L.hW), 1 - u / CYC);
        if (t >= CYC) { t = 0; say(L.cough, 'warn', 3500); if (K.dist(e.x, e.y) < 7) K.noise(5.5); }
        let moved = false; if (come) { const d = K.dist(e.x, e.y); if (d > 1.1) { const dx = c.x - e.x, dy = c.y - e.y; let nx = e.x + dx / d * 1.9 * dt, ny = e.y + dy / d * 1.9 * dt; if (!G.map.isBlocked(nx | 0, e.y | 0)) e.x = nx; if (!G.map.isBlocked(e.x | 0, ny | 0)) e.y = ny; e.facing = Math.atan2(dy, dx); moved = true; } }
        if (moved && sack && K.dist(e.x, e.y) < 7 && (G.noise || 0) < 3.4) K.noise(2.2 * dt);
        if (U().state === 'come' || U().state === 'hold') { say(L.lost, 'bad', 6000); on = false; come = false; e.x = LIE[0]; e.y = LIE[1]; hud(''); return; }
        if (Math.hypot(e.x - OUT[0], e.y - OUT[1]) < 1.6) { on = false; hud(''); say(L.out, 'good', 9000); K.finish('cough', K.fint('e240_spoons', 2) || 1); }
      },
    });
    const go = (n, r) => { K.f().e240_spoons = n; on = true; come = false; t = 0; return r; };
    K.COUGH = { LIE, OUT, start: go, setCome: (v) => { come = v; }, t: () => t };
  }
})();

// ================================================================ the Pilgrim Chain
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, H = 'p95_house', C = 'p95_chain';
  // a piece of shade that goes with you: put among the censers that js/pilgrim95.js already lets the white stand off from
  let shade = null;
  const shadeOn = (x, y) => { try { const q = PILGRIM95.censers(); if (!shade || !q.includes(shade)) { shade = { x, y, t: 9, ent: { hidden: true } }; q.push(shade); } shade.x = x; shade.y = y; shade.t = 9; } catch (e) { /* no chain */ } };
  const shadeOff = () => { try { const q = PILGRIM95.censers(), i = q.indexOf(shade); if (i >= 0) q.splice(i, 1); } catch (e) { /* none */ } shade = null; };
  K.LOOK.e240_canopy = { yOff: -0.35 }; K.LOOK.e240_flame = { glow: 0.9, lightCol: [255, 214, 150], yOff: -0.4 };
  K.ART.push((add, alias, px) => {
    alias('e240_canopy', 'p95_canopy'); alias('e240_flame', 'p95_censer'); alias('e240_flameout', 'p95_censer_out');
    add('e240_ringrail', 20, 30, 0.62, (x) => { px(x, '#2a2b2f', 8, 2, 4, 28); px(x, '#d8b25a', 7, 8, 6, 1); px(x, '#d8b25a', 6, 9, 1, 3); px(x, '#d8b25a', 13, 9, 1, 3); px(x, '#d8b25a', 7, 12, 6, 1); });
  });

  // ---------------------------------------------------------------- 11. the canopy
  // CANON (Book Two, Part Two, ch. 13): the canopies on poles, "like a procession of black mushrooms"; above the Bleach "every shadow pointed away from the Spire"; the
  // old pilgrims' chapels, their people "still in them, at their prayers". The player does not go past the cage with him.
  {
    const L = {
      name: S('Corin Fairlie, a pilgrim'),
      ask: S('An old man is standing among the robes with his arms a little out from his sides, as if somebody were going to dress him. Somebody has. The robe is too long. "I\'d want about two hours," says Corin Fairlie, "and a person to hold the shade. They used to give you a bearer." He looks at the black canopies in their stack. "I don\'t want to go to the Altar. I\'ve been to the Altar. It\'s only as far as the cage. You can see the chapels from the cage."'),
      yes: S('I will hold it.'), no: S('Not today.'),
      how: S('"The light comes from in front," says Corin Fairlie, "so the shade falls behind. You\'ll want to be before me, and not over me. I shall stop, now and then. I always did stop; it annoyed her." He pulls up the hem of the robe in one hand, like a woman crossing a wet yard.'),
      robe: S('"And you\'ll want a robe on," he adds. "They\'re particular at the mouth."'),
      wait: S('"I\'ve not gone without you," says Corin Fairlie.'), meet: S('Corin Fairlie is at the mouth, just inside the shadow, with his hem in his hand.'),
      start: S('Lift the canopy.'), s2: S('The pole is heavier at the top than you had thought. The shade of it falls behind you, toward the city, about a yard and a half, and he steps into it as you would into a boat.'),
      hud: S('Keep before him. {0}'), ok: S('He is in the shade.'), bad: S('The light is on him.'), stop: S('He has stopped to look.'),
      looks: [S('"There was a man used to sell pears, just along here," says Corin Fairlie. "He\'d hold them out over the rail, so you\'d buy one before he dropped it."'), S('"That\'s the third roller. You kiss the third roller. No, I don\'t know why." He bends down, and you bend the shade down after him.'), S('"We quarrelled at about this one," says Corin Fairlie. He puts his hand flat on the rail. "It was over whether we\'d quarrelled at the last."')],
      sat: S('He sits down where he is, with his sleeves pulled over his hands. "Take your time," he says, quite politely, into his collar. The robe was white already. His knuckles were not.'),
      T: S('The cage'), B: S('From the cage you can see the shoulder of Lumina, and the chapels cut in it one above another, and somebody at their prayers in every one. He counts up from the bottom with his finger. "Second row," says Corin Fairlie. "With her back to us. She\'d said, you go on and see about the supper." He has known for seven years which one. He has not been nearer than this, and he is not going to be.<br><br>After a time he works a ring off his finger. It is not his own; it is a small one, and has been on the end joint. "She gave me it to hold," he says, "while she washed her hands." He looks at the rail, and he looks at you.'),
      c1: S('Hang it on the rail, where she would see it.'), c2: S('She gave it to you to hold.'),
      r1: S('It fits over the end of a bolt as though it had been made for one. He looks at it from both sides. "She\'ll say, what\'s it doing there," says Corin Fairlie. A shift of clerics is coming home from the Altar, under their canopies. They make a space for him, without being asked, and he goes off down the chain in the middle of them, stopping.'),
      r2: S('"So she did," says Corin Fairlie. He works it back on, over the knuckle, and it takes some doing. "So she did." A shift of clerics is coming home from the Altar, under their canopies. They make a space for him, without being asked, and he goes off down the chain in the middle of them, stopping.'),
      d1: S('"I dream it\'s fallen off the bolt," says Corin Fairlie, "and I get up to see. And then I think: well, she can see to it for once." He seems to have slept.'), d2: S('"Still got it," says Corin Fairlie, and shows you. "She\'ll want it back."'),
      can: S('The black canopy, over your head on its pole.'), ring: S('A small gold ring, hung over a bolt on the cage\'s rail, on the side toward the mountain.'),
    };
    const STOPS = [33, 55, 78]; let on = false, y = 0, lit = 0, k = 0, pause = 0, sat = false;
    const begin = () => { on = true; const e = ent('e240_corin'); y = e ? e.y : 9.5; lit = 0; sat = false; K.prop('e240_canopy', K.cam().x, K.cam().y, { key: 'canopy', label: L.can, nopick: true }); };
    K.errand({
      id: 'canopy', maps: [H, C], giver: 'e240_corin', sketch: ['hush', /corin fairlie/],
      people: { e240_corin: { name: L.name, sprite: 'p95_polisher', portrait: 'tam', greet: K.greet(L.ask) } },
      jAsk: S('Corin Fairlie is an old man who wants to go out on the Pilgrim Chain as far as the cage. I am to hold a canopy. The light comes from in front, so the shade falls behind me, and he has to be in it.'),
      jEnd: [S('Corin Fairlie saw what he came to see, from the cage. His wife\'s ring is hung on the rail there, over a bolt, where she could see it if she turned round.'), S('Corin Fairlie saw what he came to see, from the cage. He has his wife\'s ring on the end of his finger. She gave it to him to hold.')],
      reset() { on = false; k = 0; pause = 0; shadeOff(); },
      dress(m) { const s = K.step('canopy'); if (m === H && (s === 0 || s === 9)) K.person('e240_corin', 14.4, 15.6, 0); if (m === C && s === 1) K.person('e240_corin', 33, 8.6, PI / 2, { solid: false }); if (m === H && s === 1) K.prop('p95_canopy', 26.0, 13.4, { label: L.meet }); if (m === C && s === 9 && K.choice('canopy') === 1) K.prop('e240_ringrail', 33.86, 106.2, { label: L.ring }); },
      talk: { e240_corin() { const s = K.step('canopy'); if (s === 0) return K.offer('canopy', L.ask, L.yes, L.no, () => L.how + '<br><br>' + L.robe); if (s === 9) return { text: K.choice('canopy') === 1 ? L.d1 : L.d2 }; if (on) return { text: L.how }; return { text: L.wait, choices: [[L.start, () => { begin(); return L.s2; }], [L.no, () => null]] }; } },
      tick(dt) {
        if (!on || G.mapId !== C || K.step('canopy') !== 1) return; const e = ent('e240_corin'), cp = ent('canopy'), c = K.cam(); if (!e || !cp) return;
        cp.x = c.x; cp.y = c.y + 0.12; const sy = c.y - 1.15; shadeOn(c.x, c.y - 0.6);
        const covered = Math.abs(e.x - c.x) < 1.25 && Math.abs(e.y - sy) < 1.25;
        lit = covered ? Math.max(0, lit - dt * 2) : lit + dt; hud(fmt(L.hud, pause > 0 ? L.stop : covered ? L.ok : L.bad), 1 - Math.min(1, lit / 7));
        if (lit > 7 && !sat) { sat = true; say(L.sat, 'bad', 8000); } if (sat) { e.moving = false; if (covered && lit <= 0) sat = false; return; }
        if (pause > 0) { pause -= dt; e.moving = false; return; }
        if (k < 3 && y >= STOPS[k]) { say(L.looks[k], '', 9000); k++; pause = 6; return; }
        if (!covered && lit > 1.5) { e.moving = false; return; }                     // he waits for you
        if (y < 102.6) { y = Math.min(102.6, y + 1.35 * dt); K.go(e, 33, y, 3, dt); if (Math.abs(e.y - y) > 0.4) y = e.y; return; }
        on = false; shadeOff(); hud(''); K.drop((q) => q._e240 === 'canopy');
        showEvent(L.T, L.B, [{ t: L.c1, f: () => { say(L.r1, 'good', 12000); K.finish('canopy', 1); } }, { t: L.c2, f: () => { say(L.r2, 'good', 12000); K.finish('canopy', 2); } }]);
      },
    });
    K.CANOPY = { begin, at: () => ({ on, y, lit, k }) };
  }

  // ---------------------------------------------------------------- 12. what it burns on
  // CANON: glass-fire burns on its bearer's faith (Book Two: Crane's censer guttered as his went; two dead men's burned on "because their faith had not had
  // time to go out"); "each man in crimson came along the chain in a little moving bubble of ordinary shade".
  {
    const L = {
      ask: S('One of the two Flambeaux at the winch is very young. He keeps his censer on the side away from the other man. When you come near he puts his hand over the grille of it, and you see that there is no light between the fingers. "It wants carrying out to the cage," he says, very low. "Lit. It has to be hung there lit by noon and I." He stops. "It isn\'t the oil," he says. "There isn\'t any oil. It burns on whoever\'s got hold of it."'),
      yes: S('Let me hold it.'), no: S('I am the wrong person to ask.'),
      think: S('He gives you the chain as if it were hot, and it is not. "You think of a thing that you\'re sure of," says the young Flambeau. "You needn\'t tell me. I used to have one."'),
      t1: S('That somebody will be there when I get to the other end.'), t2: S('That I said I would.'), t3: S('I am not sure of anything.'),
      s1: S('In the bottom of the cage something catches, small and white-gold, with a smell of honey and struck flint. He looks at it, and then quite quickly at the floor.'), s3: S('Nothing happens for so long that you begin to hand it back. Then there is a bead of light in the grille, no bigger than a lentil, and it stays there.'),
      how: S('"Don\'t stop," he says, "and don\'t look round. I don\'t know why it minds. I think that it\'s like anybody. It wants to know you\'re *going*."'),
      wait: S('"Did it go out?" says the young Flambeau. "It goes out. Take it again. Begin at the mouth."'), take: S('Take it again.'),
      hud: S('The fire. Go on, and do not look back.'), low: S('It sinks.'), out: S('It goes down into itself and there is nothing in the cage but a smell. The white leans in. You had better run.'),
      hang: S('You hang it on the hook over the cage\'s door, and take your hand away, which is the part you had been putting off. It does not go out.'),
      back: S('"You\'ve not got it," says the young Flambeau. He looks behind you, in case it was following.'),
      c1: S('It burned the whole way.'), c2: S('It went down each time I doubted it. It came up again.'), c3: S('I did not know that it would, until it had.'),
      r1: S('"Yes," he says. "It would, for you." He says it without any envy, and goes back to his place at the winch, and stands up very straight in it.'),
      r2: S('"It comes up *again*?" says the young Flambeau. He looks at the empty hook on his belt. Nobody had thought to mention that to him.'),
      r3: S('He laughs, out loud, in the tower, and the other man turns and looks at him. "That\'s not in the catechism," says the young Flambeau.'),
      d1: S('"It\'s still lit," he says. "I went out to look. I didn\'t touch it."'), d2: S('He has a censer in his hand, on the side toward you. There is a light in it, very low. "It\'s been out twice since breakfast," he tells you, as another man might tell you about his son.'), d3: S('"I\'ve been trying to think of a thing I\'m *not* sure of," says the young Flambeau, "and seeing if it\'ll have that." He holds up the censer. "It seems to like it better than the other."'),
      fl: S('Glass-fire, white-gold, hung over the door of the cage.'),
    };
    let on = false, fl = 0, py = 0, warned = 0; const HANG = [33.4, 104.3];
    const light = (n) => { K.f().e240_sure = n; on = true; fl = n === 3 ? 0.35 : 0.7; return (n === 3 ? L.s3 : L.s1) + '<br><br>' + L.how; };
    const think = () => K.ask(L.think, [[L.t1, () => light(1)], [L.t2, () => light(2)], [L.t3, () => light(3)]]);
    K.errand({
      id: 'fire', maps: [H, C], giver: 'p95_warden', sketch: ['lantern', /flambeau|censer/],
      jAsk: S('A young Flambeau at the winch has a censer that will not burn for him. It has to hang at the cage, lit. It burns on whoever is carrying it. I am to go out along the chain, and not stop, and not look round.'),
      jEnd: [S('The glass-fire is hung at the cage. I told the young Flambeau that it had burned the whole way.'), S('The glass-fire is hung at the cage. I told the young Flambeau that it went down whenever I doubted it, and came up again.'), S('The glass-fire is hung at the cage. I told the young Flambeau that I had not known it would burn until it had.')],
      reset() { if (G.mapId !== C) { if (on && G.mapId === H) on = false; } py = K.cam ? K.cam().y : 0; shadeOff(); },
      dress(m) { const s = K.step('fire'); if (m === C && on && s === 1) K.prop('e240_flame', 33, 7, { key: 'flame', nopick: true }); if (m === C && s >= 2) K.prop('e240_flame', HANG[0], HANG[1], { label: L.fl, yOff: -1.2 }); },
      talk: { p95_warden() { const s = K.step('fire'); if (s === 0) return K.offer('fire', L.ask, L.yes, L.no, think); if (s === 1) return on ? { text: L.how } : { text: L.wait, choices: [[L.take, think], [L.no, () => null]] };
        if (s === 2) return { text: L.back, choices: [[L.c1, () => { K.finish('fire', 1); return L.r1; }], [L.c2, () => { K.finish('fire', 2); return L.r2; }], [L.c3, () => { K.finish('fire', 3); return L.r3; }]] }; return { text: [L.d1, L.d2, L.d3][K.choice('fire') - 1] || L.d1 }; } },
      tick(dt) {
        if (!on || K.step('fire') !== 1) return; if (G.mapId !== C) { hud(L.hud, fl); return; } const c = K.cam(), e = ent('flame'); if (!e) return;
        const vy = (c.y - py) / Math.max(dt, 1e-3); py = c.y; const back = Math.sin(c.dir) < -0.15, going = vy > 0.6;
        fl += dt * (back ? -0.16 : going ? 0.045 : -0.085); fl = Math.min(1, fl); warned = Math.max(0, warned - dt);
        e.x = c.x + Math.cos(c.dir) * 0.55 - Math.sin(c.dir) * 0.3; e.y = c.y + Math.sin(c.dir) * 0.55 + Math.cos(c.dir) * 0.3; e.glow = 0.25 + 0.75 * Math.max(0, fl); shadeOn(c.x, c.y);
        hud(L.hud, fl); if (fl < 0.3 && !warned) { warned = 5; say(L.low, 'warn', 2500); }
        if (fl <= 0) { on = false; shadeOff(); hud(''); K.drop((q) => q._e240 === 'flame'); say(L.out, 'bad', 7000); return; }
        if (c.y > 103.2) { on = false; hud(''); sfx('pickup'); say(L.hang, 'good', 9000); K.set('fire', 2); shadeOff(); }
      },
    });
    K.FIRE = { light, on: () => on, fl: () => fl, HANG };
  }

  // ---------------------------------------------------------------- 13. out and home
  // CANON: the clerics who polish the Eye "every day for seven years with oil and ash" (Book Two, Part Two, ch. 13).
  {
    const L = {
      ask: S('Perpetua Lisle has the roll open on her arm, and she is not looking at it. "Twenty-three went out with the oil and the ash," she says. "I count them out, and I count them home. I have done it for seven years, and tonight I have told the same one twice, or I haven\'t told him at all." She holds out her pencil. "They\'re on the stair now. Would you stand by me and count? Don\'t say it aloud. I shall only copy you."'),
      yes: S('I will count.'), no: S('Not now.'), how: S('She closes the roll on her finger. "By twos and threes," says Perpetua Lisle. "And they don\'t wait."'), again: S('"They\'ve gone round by the copper to wash," says Perpetua Lisle. "They\'ll have to come past me again to get their supper."'), rec: S('Count them again.'),
      hud: S('Count them as they go by.'), T: S('The roll'), B: S('The last of them has gone by to the copper, and the smell of oil and cold ashes after them. Perpetua Lisle has her pencil on the line. "How many?" she says.'),
      n: [S('Twenty-one.'), S('Twenty-two.'), S('Twenty-three.'), S('Twenty-four.')], wrong: S('She writes it down; and then she looks at the hooks, and the robes that are back on them, and rubs it out with her thumb. "No," says Perpetua Lisle. "I\'m sorry. It isn\'t your fault. They\'re all in white."'),
      right: S('She writes it down. "Twenty-two," says Perpetua Lisle. She turns to the empty hook as if she had known which one it would be. "That\'s Dunstan. He\'ll not be lost. You can\'t get lost; there\'s only the one way. He\'ll have stopped." She does not say anything else, and the pencil stays where it is.'),
      find: S('"He\'ll be on the first of the chain," says Perpetua Lisle. "In the shadow of the mouth. That\'s where they stop."'),
      him: S('Brother Dunstan, of the Altar\'s polishers'), hi: S('He is sitting on the deck in the last yard of the shadow, with his feet out in the white, and a rag in his hand. There is a circle on the rag as bright as a coin. "Seven years," says Brother Dunstan. "Round and round. You don\'t look at it. You look at your hand. Today I looked." He holds the rag so that you could see your face in it, if it were a mirror. "There was an old man in it," he says.'),
      c1: S('Sit down beside him.'), c2: S('She has not shut the roll.'), c3: S('Leave him be.'),
      r1: S('You sit. Neither of you is asked anything. The white goes on; the rollers tick; and by and by he folds the rag in four and puts it in his sleeve. "It\'s fish, Massday," says Brother Dunstan, and gets up by the rail.'),
      r2: S('"Hasn\'t she?" says Brother Dunstan. He gets one foot in out of the light, and then the other. "She\'ll be stood there with that pencil." It is this that gets him up.'),
      r3: S('You go in without him. Perpetua Lisle looks past you at the arch, and does not say anything. It is well after the lamps are lit when there are steps on the stair, slow ones, and she draws a line, and shuts the roll, and has to sit down on the bench among the robes.'),
      d: S('"Twenty-three," says Perpetua Lisle. She lets you see the page. "And you are down as a visitor. I hope that\'s right. I didn\'t like to leave you out."'),
      dd: S('Brother Dunstan has a clean rag. "I do the rim, now," he tells you. "It\'s dull, is the rim. You can\'t see a soul in it."'),
    };
    // five parties, by twos and threes and more: twenty-two
    const G5 = [[0, 3], [5.5, 5], [10.5, 4], [14, 7], [21.5, 3]], LINE = []; for (const [t0, n] of G5) for (let i = 0; i < n; i++) LINE.push([t0 + Math.floor(i / 2) * 0.95 + (i % 2) * 0.12, i % 2]);
    const V = 1.5, X0 = 42.5, X1 = 8.5; let on = false, t = 0;
    K.errand({
      id: 'count', maps: [H, C], giver: 'p95_perpetua', sketch: ['names', /perpetua lisle|twenty-three/],
      people: { e240_dunstan: { name: L.him, sprite: 'p95_polisher', portrait: 'townsman', greet: K.greet(L.dd) } },
      jAsk: S('Perpetua Lisle counts the Altar\'s polishers out every morning, and counts them home. Twenty-three went. I am to stand by her and count.'),
      jEnd: [S('Twenty-two came in, and there was one more, sitting on the first yard of the chain. I sat with him until he had finished.'), S('Twenty-two came in, and there was one more, sitting on the first yard of the chain. I told him that the roll was still open.'), S('Twenty-two came in, and there was one more, sitting on the first yard of the chain. I left him to it. He came in by himself, late.')],
      reset() { on = false; t = 0; },
      dress(m) { const s = K.step('count'); if (m === C && s === 2) K.person('e240_dunstan', 32.6, 6.4, PI / 2, { solid: false }); if (m === H && s === 9) K.person('e240_dunstan', 10.4, 10.2, PI); },
      talk: {
        p95_perpetua() { const s = K.step('count'); if (s === 0) return K.offer('count', L.ask, L.yes, L.no, () => { on = true; t = 0; return L.how; }); if (s === 1) return on ? { text: L.how } : { text: L.again, choices: [[L.rec, () => { on = true; t = 0; return L.how; }], [L.no, () => null]] }; if (s === 2) return { text: L.find };
          if (!K.fint('e240_psaid', 1)) { K.f().e240_psaid = 1; return { text: L.d }; } return null; },
        e240_dunstan() { if (K.step('count') !== 2) return { text: L.dd }; return { text: L.hi, choices: [[L.c1, () => end(1, L.r1)], [L.c2, () => end(2, L.r2)], [L.c3, () => end(3, L.r3)]] }; },
      },
      tick(dt) {
        if (!on || G.mapId !== H) return; t += dt; hud(L.hud); let left = 0;
        LINE.forEach(([t0, side], i) => { const x = X0 - (t - t0) * V, key = 'pol' + i; let e = ent(key); if (t < t0) { left++; return; } if (x < X1) { if (e) K.drop((q) => q._e240 === key); return; } left++; if (!e) e = K.prop('p95_polisher', x, 14.5, { key, nopick: true }); e.x = x; e.y = 14.45 + (side ? 0.62 : 0) + Math.sin(i * 2.4) * 0.08; e.facing = PI; e.moving = true; });
        if (!left) { on = false; hud(''); showEvent(L.T, L.B, L.n.map((q, i) => ({ t: q, f: () => { if (i === 1) { say(L.right, 'good', 11000); K.set('count', 2); } else say(L.wrong, 'warn', 9000); } }))); }
      },
    });
    const end = (c, r) => { K.finish('count', c); return r; };
    K.COUNT = { LINE, total: LINE.length, start: () => { on = true; t = 0; } };
  }
})();

// ================================================================ the Vigil, and the cliffs under it
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, V = 'p96_vigil', CL = 'p96_cliffs', CE = 'p96_cell';
  K.LOOK.e240_lamplit = { glow: 0.8, lightCol: [255, 206, 130] };
  K.ART.push((add, alias, px) => {
    const lamp = (n, lit) => add(n, 24, 60, 0.95, (x) => { px(x, '#2e2c2a', 10, 26, 4, 34); px(x, '#3c3a38', 5, 6, 14, 20); px(x, lit ? '#ffd890' : '#1a1c22', 7, 9, 10, 14); if (lit) { px(x, '#fff6da', 10, 13, 4, 8); } px(x, '#4e4b47', 4, 4, 16, 3); });
    lamp('e240_lamplit', 1); lamp('e240_lampout', 0);
    add('e240_blanket', 48, 16, 0.26, (x) => { px(x, '#7a5a3c', 2, 3, 44, 12); for (let i = 2; i < 46; i += 6) px(x, i % 12 ? '#a4744a' : '#4e6a5e', i, 3, 3, 12); px(x, '#c0a070', 2, 3, 44, 1); });
    add('e240_seat', 40, 20, 0.3, (x) => { px(x, '#d8d4c8', 2, 6, 36, 12); px(x, '#f0ece0', 3, 5, 34, 3); px(x, '#a8a498', 2, 16, 36, 3); });
  });

  // ---------------------------------------------------------------- 14. from the foot
  // CANON (Vol II, 93): "Shadow remnants crawl up them nightly. The Vigil rings a bell at dusk and the bell is the only thing that works."
  {
    const L = {
      ask: S('Sister Ottavia has both hands on the rope, though it is hours yet. She is only holding it. "Thirty-one years I have rung this," she says, "and I have never heard it." She sees your face. "I hear a great noise over my head. I mean, from where it is *for*." She looks over her shoulder at the postern. "They say it is quite different at the foot. The last person who could have told me was before my time, and he did not come up again to do it."'),
      yes: S('I will go down and listen.'), no: S('I had rather not.'),
      how: S('"It\'s twelve," says Sister Ottavia. "Stand and hear all twelve, or it doesn\'t count. And then it will be dark, and you\'ll have to come up through them." She considers. "I\'d walk. They come at a walk. If you do not stop, it\'s the same as if they were behind you on any road."'),
      wait: S('"At the foot," says Sister Ottavia. "I shall ring it just as usual. I shan\'t do anything special."'),
      seat: S('A flat stone at the foot of the cliffs, worn a little hollow. Sit here until dusk'), sit: S('You sit down with your back to the chalk. The sun goes off the snow a peak at a time.'), sitNo: S('You have heard it. It is dark, and you are at the bottom.'),
      s0: S('The bell. It comes down the whole height of the cliff, and it takes its time.'), hud: S('Stand, and hear it out. {0} of twelve.'), all: S('That is twelve. The last of it goes away over the snow. You had not known that you were holding on to the rock. Now it is dark; and up is the only way there is.'),
      moved: S('You had gone from the foot before it finished. You heard some of it.'),
      back: S('She has let go of the rope. She has sat down on the bottom stair of the tower, and folded her hands, and unfolded them. "Well?" says Sister Ottavia.'),
      c1: S('It sounds like somebody shutting a door for the night, and not slamming it.'), c2: S('It is small. It is much smaller than you would think.'), c3: S('You can hear that there is somebody ringing it.'),
      r1: S('She puts her head on one side to try it. "And the right side of the door?" she says. You tell her that you had been on the wrong one; and that it had not felt as though it were being shut on you. "Oh," says Sister Ottavia. "Good."'),
      r2: S('"Is it?" says Sister Ottavia. She does not seem at all put out. "All that, and it gets there small." She looks at her hands, which are not. "Well, it\'s what gets there."'),
      r3: S('She does not answer for so long that you think you have said it badly. "I have a hitch," says Sister Ottavia, "after the seventh. My shoulder. I\'ve always hoped it didn\'t carry." You say that it carried. "Well!" says Sister Ottavia, and goes quite red, and is pleased for a week.'),
      d1: S('"I say to myself now, *door*," says Sister Ottavia, "at every one. Twelve doors. It\'s a great help with the counting."'), d2: S('"I tried ringing it bigger," says Sister Ottavia. "Brother Fabian asked if I was ill."'), d3: S('"I left the hitch in," says Sister Ottavia. "I had very nearly mended it."'),
    };
    let heard = 0, on = false; const FOOT = () => CLIFFS96.P.foot, SEAT = [21.5, 7.4];
    const inFoot = () => { const c = K.cam(), r = FOOT(); return c.x >= r[0] && c.x < r[2] + 1 && c.y >= r[1] && c.y < r[3] + 1; };
    K.errand({
      id: 'foot', maps: [V, CL], giver: 'p96v_ottavia', sketch: ['bells', /sister ottavia/],
      jAsk: S('Sister Ottavia has rung the Vigil\'s bell for thirty-one years, and has never heard it from where it is for. I am to be at the foot of the chalk at dusk, and hear all twelve, and then come up in the dark and tell her.'),
      jEnd: [S('I heard the Vigil\'s bell from the foot. I told Sister Ottavia that it is like somebody shutting a door for the night, and not slamming it.'), S('I heard the Vigil\'s bell from the foot. I told Sister Ottavia that it is small.'), S('I heard the Vigil\'s bell from the foot. I told Sister Ottavia that you can hear there is somebody ringing it.')],
      reset() { heard = 0; on = false; },
      dress(m) { if (m === CL && K.step('foot') >= 1 && K.step('foot') < 9) K.prop('e240_seat', SEAT[0], SEAT[1], { label: L.seat, use: 'e240_foot_sit', solid: false, radius: 0.4 }); },
      talk: { p96v_ottavia() { const s = K.step('foot'); if (s === 0) return K.offer('foot', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; if (s === 2) return { text: L.back, choices: [[L.c1, () => end(1, L.r1)], [L.c2, () => end(2, L.r2)], [L.c3, () => end(3, L.r3)]] }; if (!K.fint('e240_osaid', 1)) { K.f().e240_osaid = 1; return { text: [L.d1, L.d2, L.d3][K.choice('foot') - 1] || L.d1 }; } return null; } },
      use: { sit() { if (K.step('foot') !== 1) { say(L.sitNo, 'warn', 5000); return; } say(L.sit, '', 7000); const t = ((G.tod % 1) + 1) % 1; if (t < 0.744 || t >= 0.784) { if (t >= 0.784) G.day = (G.day | 0) + 1; G.tod = 0.7445; } } },
      tick() {
        if (G.mapId !== CL || K.step('foot') !== 1) return; const b = VIGIL96.bell(G.tod);
        if (b.phase === 'ringing') { if (!inFoot()) { if (on) { on = false; heard = 0; say(L.moved, 'warn', 6000); } return; } if (!on && b.stroke <= 2) { on = true; heard = 0; say(L.s0, '', 6000); } if (on) { heard = b.stroke; hud(fmt(L.hud, heard), heard / 12); } }
        else if (on) { on = false; hud(''); if (heard >= 11) { say(L.all, 'warn', 10000); K.set('foot', 2); } }
      },
    });
    const end = (c, r) => { K.finish('foot', c); return r; };
    K.FOOT = { SEAT, heard: () => heard };
  }

  // ---------------------------------------------------------------- 15. the postern watch
  {
    const L = {
      ask: S('Brother Galen is filling a can from a cask, a drop at a time, as if he were paid by the drop. "Three lamps along the north wall," he says, "from the bell till it\'s light. They never have come over. It may be the lamps." He screws down the cap. "It may not. I have sat up with them eleven nights together, and last night I told the middle one that she was a good girl. I think that somebody should sit up with *me*."'),
      yes: S('I will take the watch with you.'), no: S('Not tonight.'), how: S('"They don\'t burn alike," says Brother Galen. "The one by the arch is greedy, and the far one sulks. Here is the other can. When one is low you go to it. You needn\'t run." It has got dark while he was talking. It does, up here.'),
      again: S('"I dropped off," says Brother Galen, "and when I woke you had gone, and it was day. Shall we try it again?"'), lamp: S('A lamp on the north wall of the yard. Fill it'), full: S('You fill it. It takes, and stands up straight.'), enough: S('It has enough.'),
      hud: S('The watch. The lamps: {0}'), low: S('{0} low'), n: [S('the greedy one'), S('the middle one'), S('the one that sulks')], out: S('{0} out'), fine: S('all burning'),
      lean: S('Where the lamp is out something has put its elbows on the wall. It has no elbows. It has the shadow of them.'), gone: S('The light comes up, and there is only wall.'), cold: S('It is cold where it leans.'),
      bits: [S('"My brother went down for eggs," says Brother Galen, out of the dark by the tower. "He was not a careful man. That is seven years." He seems to be telling the middle lamp.'), S('"You start to see things that aren\'t there," says Brother Galen, "and then you see things that are, and it\'s a relief."')],
      T: S('The postern'), B: S('Toward the end of it, when there is a grey line that may be the snow, something knocks on the postern. It is low down, and quite soft: two, and then one. It is the way you would knock if you had been told off for knocking.<br><br>Brother Galen does not get up. He has gone the colour of the wall. "He always did it like that," he says.'),
      c1: S('Hold your lamp up to the grille, and look.'), c2: S('Knock back: two, and then one.'), c3: S('Stay with the lamps.'),
      r1: S('You hold it up. There is the path, and the chalk, and the light lying on them; and a shadow on the chalk that is getting up from its knees, with nothing there to cast it, and going down. "There was nobody," you tell Brother Galen. It is quite true. He nods, and it is a while before he stops.'),
      r2: S('You put your knuckles to the wood. Two, and then one. Nothing answers it. But it does not knock again, that night; and Brother Galen, who had his hand over his mouth, takes it down.'),
      r3: S('You fill the middle one. You fill the greedy one. There is no more knocking, or if there is you are pouring oil. "Quite right," says Brother Galen, presently. "Quite right. That\'s what we\'re *for*." And then it is light.'),
      d1: S('"I looked through the grille myself, last night," says Brother Galen. "I thought, if a stranger can. There was nobody." He says it as you would tell a person that the rain had stopped.'), d2: S('"It hasn\'t knocked since," says Brother Galen. "I believe that he only wanted to know if we\'d heard."'), d3: S('"I was called to supper," says Brother Galen, "and I said, *in a minute, I\'ve three on the go.*" He is a little ashamed of it. He is not very ashamed.'),
    };
    const LAMPS = [[20.4, 3.0], [28.0, 3.0], [38.2, 3.4]], RATE = [1 / 19, 1 / 27, 1 / 36], LEN = 130; let on = false, t = 0, o = [1, 1, 1], ot = [0, 0, 0], bit = 0, coldT = 0;
    const start = () => { const td = ((G.tod % 1) + 1) % 1; if (td >= 0.25 && td < 0.79) G.tod = 0.795; on = true; t = 0; o = [1, 0.8, 0.9]; ot = [0, 0, 0]; bit = 0; K.redress(); return L.how; };
    K.errand({
      id: 'lamps', maps: [V], giver: 'p96v_galen', sketch: ['lamps', /brother galen/],
      jAsk: S('Three lamps burn on the north wall of the Vigil from the bell till morning. Brother Galen has sat up with them eleven nights together. I am to take a watch with him, and keep them in.'),
      jEnd: [S('The three lamps burned till morning. Something knocked at the postern, low down, and I held up a light and looked. There was nobody.'), S('The three lamps burned till morning. Something knocked at the postern, low down, two and then one. I knocked back.'), S('The three lamps burned till morning. Something knocked at the postern. I stayed with the lamps.')],
      reset() { on = false; t = 0; },
      dress() { if (K.step('lamps')) LAMPS.forEach(([x, y], i) => K.prop(o[i] > 0.02 || !on ? 'e240_lamplit' : 'e240_lampout', x, y, { key: 'vl' + i, _i: i, label: L.lamp, use: 'e240_lamps_fill', solid: true, radius: 0.22 })); },
      talk: { p96v_galen() { const s = K.step('lamps'); if (s === 0) return K.offer('lamps', L.ask, L.yes, L.no, start); if (s === 1) return on ? { text: L.how } : { text: L.again, choices: [[L.yes, start], [L.no, () => null]] }; if (!K.fint('e240_gsaid', 1)) { K.f().e240_gsaid = 1; return { text: [L.d1, L.d2, L.d3][K.choice('lamps') - 1] || L.d1 }; } return null; } },
      use: { fill(e) { const i = e._i | 0; if (!on) { say(L.enough, '', 2500); return; } if (o[i] > 0.85) { say(L.enough, '', 2000); return; } const was = o[i]; o[i] = 1; ot[i] = 0; sfx('pickup'); if (was <= 0) { K.drop((q) => q._e240 === 'lean' + i); say(L.gone, 'good', 4000); } else say(L.full, '', 2500); } },
      tick(dt) {
        if (!on || K.step('lamps') !== 1) return; t += dt; const parts = []; coldT = Math.max(0, coldT - dt);
        for (let i = 0; i < 3; i++) { o[i] = Math.max(0, o[i] - RATE[i] * dt); const e = ent('vl' + i); if (e) { e.sprite = o[i] > 0 ? 'e240_lamplit' : 'e240_lampout'; e.glow = o[i] > 0 ? 0.25 + 0.6 * o[i] : 0; }
          if (o[i] <= 0) { ot[i] += dt; parts.push(fmt(L.out, L.n[i])); if (ot[i] > 4 && !ent('lean' + i)) { K.prop('p96c_remnant', LAMPS[i][0] + 0.9, LAMPS[i][1] - 0.3, { key: 'lean' + i, label: L.lean }); say(L.lean, 'bad', 7000); } if (ot[i] > 4 && K.dist(LAMPS[i][0] + 0.9, LAMPS[i][1]) < 1.6 && !coldT) { coldT = 3; K.hurt(4, L.cold); say(L.cold, 'bad', 2500); } } else if (o[i] < 0.35) parts.push(fmt(L.low, L.n[i])); }
        hud(fmt(L.hud, parts.length ? parts.join(', ') : L.fine), t / LEN);
        if (bit < 2 && t > 35 + bit * 45) { say(L.bits[bit], '', 9000); bit++; }
        if (t >= LEN) { on = false; hud(''); K.drop((q) => /^lean/.test(q._e240)); G.day = (G.day | 0) + (G.tod >= 0.5 ? 1 : 0); G.tod = 0.26; showEvent(L.T, L.B, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([q, c, r]) => ({ t: q, f: () => { say(r, '', 12000); K.finish('lamps', c); } }))); }
      },
    });
    K.WATCH = { LAMPS, start, o: () => o, t: () => t, LEN };
  }

  // ---------------------------------------------------------------- 16. nobody
  // CANON (Vol II, 100): Abbess Coriel "Will help the party, completely, instantly, at any cost to herself, and will not accept thanks."
  {
    const L = {
      ask: S('Sister Domitia is standing outside the Abbess\'s door with a blanket over her arm, and has been there some time. "She has given hers away again," she says. "To a man who came about the roof. It\'s the third. We have all twelve of us put a square in this. If she is *given* it, it will be on somebody else by tonight." She looks at you, and at the door, and with great hope at you again. "You walk very quietly," says Sister Domitia, "for a person your size."'),
      yes: S('Give me the blanket.'), no: S('I would rather not.'), how: S('"She has a thin one," whispers Sister Domitia. "Take that off, and put this down, and the thin one on top. Then she\'ll be *under* it before she knows. She looks out of the window, mostly. She turns round when she has finished a thought."'),
      wait: S('Sister Domitia makes a small movement with both hands, as if she were tucking somebody in.'), cot: S('The Abbess\'s cot, made very flat, with one thin blanket. Reach across'),
      st: [S('You have the thin one off. It weighs nothing.'), S('The new one goes down. It is as heavy as a dog.'), S('The thin one goes on top, and you put the corners straight. You would never know.')],
      busy: S('Your hands are full. {0}'), hWin: S('She is looking out of the window.'), hTurn: S('She is going to turn round. Be still.'), hLook: S('She is looking at the room. Be still.'),
      seen: S('"Is that for me?" says Abbess Coriel. She is delighted. She has it off you before you can answer, and holds it up to see all the squares. "Honoria did the crooked one. Now: there is a woman down the valley with a chest." Sister Domitia, in the doorway, puts her hand over her eyes. It comes back up the hill two days later, washed.'),
      out: S('You go out backwards. Sister Domitia has hold of the doorpost.'),
      cor: S('The Abbess is standing in her doorway with a corner of wool in each hand. She has slept later than she has in forty years, and is not sure whom to be angry with. "Somebody," says Abbess Coriel, "has been in my room."'),
      c1: S('Nobody has.'), c2: S('Twelve people have.'), c3: S('I have.'),
      r1: S('She looks at you for some time. She is very old, and she has not been lied to in this house since the winter of the bad well. "Then I shall have nobody to thank," says Abbess Coriel slowly; and it dawns on her what that is like.'),
      r2: S('She turns the blanket over, and finds them, one after another: the crooked one, and the one with a burn in it, and the one that has been done and undone. She does not speak. She has always held that it was rude in people, to stand about looking grateful, and she stands there.'),
      r3: S('"I see," says Abbess Coriel. "And I suppose that you will not be thanked." You say that you had rather not. "It is very *annoying*," she says, "isn\'t it?" She goes in, and shuts the door; and it is some while before you stop hearing her laugh.'),
      d1: S('"Nobody was in again," the Abbess tells you. "Nobody has filled my lamp." She seems to be getting used to him.'), d2: S('The Abbess has a needle, and twelve pairs of stockings, and will not tell anyone what she is doing.'), d3: S('"Good morning," says Abbess Coriel. "I had a warm night. I mention it as news."'),
      bl: S('A blanket of twelve squares, no two of them alike, under a thin grey one.'),
    };
    let t = 0, doing = 0, k = 0, on = false, px0 = 0, py0 = 0, grace = 0; const CYC = 11;   // eight seconds at the window, three at the room
    const phase = () => { const u = t % CYC; return u < 6.6 ? 'window' : u < 8 ? 'turning' : 'room'; };
    K.errand({
      id: 'blanket', maps: [V, CE], giver: 'p96v_domitia', sketch: ['twins', /sister domitia|abbess coriel/],
      jAsk: S('Abbess Coriel gives away every blanket that she is given. Sister Domitia has another, with a square in it from each of the twelve. It has to be on the Abbess\'s cot without the Abbess\'s knowing.'),
      jEnd: [S('Abbess Coriel has slept warm. She asked me who had been in her room. Nobody, I said.'), S('Abbess Coriel has slept warm. She asked me who had been in her room. Twelve people, I said.'), S('Abbess Coriel has slept warm. I told her it was me, and that I would rather not be thanked.')],
      reset() { t = 0; doing = 0; k = 0; on = G.mapId === CE && K.step('blanket') === 1; px0 = K.cam().x; py0 = K.cam().y; grace = 1.5; },
      dress(m) { const s = K.step('blanket'); if (m === CE && s === 1) K.prop('e240_seat', 5.6, 7.0, { key: 'cotspot', label: L.cot, use: 'e240_blanket_cot', yOff: 0.4, radius: 0.5, scale: 0.6 }); if (m === CE && s >= 2) K.prop('e240_blanket', 5.55, 7.12, { label: L.bl, yOff: -0.36 }); },
      talk: {
        p96v_domitia() { const s = K.step('blanket'); if (s === 0) return K.offer('blanket', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; return null; },
        p96v_coriel() { const s = K.step('blanket'); if (s === 1) { caught(true); return { text: L.seen }; } if (s === 2) return { text: L.cor, choices: [[L.c1, () => end(1, L.r1)], [L.c2, () => end(2, L.r2)], [L.c3, () => end(3, L.r3)]] }; if (s === 9 && !K.fint('e240_csaid', 1)) { K.f().e240_csaid = 1; return { text: [L.d1, L.d2, L.d3][K.choice('blanket') - 1] || L.d1 }; } return null; },
      },
      use: { cot() { if (!on || doing > 0) return; if (phase() === 'room') { caught(); return; } doing = 2.1; sfx('step'); } },
      tick(dt) {
        if (!on || G.mapId !== CE) return; const c = K.cam(); t += dt; grace = Math.max(0, grace - dt); const ph = phase(), e = G.ents.find((q) => q && q.id === 'p96v_coriel'), moved = Math.hypot(c.x - px0, c.y - py0) > 0.35 * dt; px0 = c.x; py0 = c.y;
        if (e) e.facing = ph === 'room' ? PI / 2 : ph === 'turning' ? -PI / 2 + ((t % CYC) - 6.6) / 1.4 * PI : -PI / 2;
        const line = ph === 'window' ? L.hWin : ph === 'turning' ? L.hTurn : L.hLook; hud(doing > 0 ? fmt(L.busy, line) : line, k / 3);
        if (ph === 'room' && !grace && (moved || doing > 0)) { caught(); return; }
        if (doing > 0) { doing -= dt; if (doing <= 0) { say(L.st[k], '', 4000); k++; if (k >= 3) { on = false; hud(''); K.after(2, () => say(L.out, 'good', 5000)); K.set('blanket', 2); } } }
      },
    });
    const caught = (told) => { if (!on && K.step('blanket') !== 1) return; t = 0; doing = 0; k = 0; hud(''); grace = 2; if (!told) say(L.seen, 'warn', 12000); on = false; K.after(3, () => { on = K.step('blanket') === 1 && G.mapId === CE; t = 0; }); };
    const end = (c, r) => { K.finish('blanket', c); return r; };
    K.BLANKET = { phase, k: () => k, setT: (v) => { t = v; } };
  }
})();

// ================================================================ the Basilica's shade side: the school, and the black square
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, SC = 'p96_school', SQ = 'p96_blacksquare';

  // ---------------------------------------------------------------- 17. the long note
  // CANON (Book Two, Part Two): the Basilica's singers, "When one of them ran out of breath another took it up, and the note went on without a seam." No treble is
  // said to be chosen this spring (js/school96.js), and nobody here says why a child might be wanted, or might be better off not.
  {
    const L = {
      ask: S('The Cantor beckons you in with the tuning-rod, without taking her eyes from the child. "She has a breath every nine," she says, under the note. "In the choir there would be another voice to go over it. There is no other voice; the others have gone to their supper." The child sings on. She is looking at a place on the wall. "You need only be *there*," says the Cantor. "Five times will do. She has never yet heard it whole."'),
      yes: S('I will try.'), no: S('I cannot sing.'), how: S('"When she is nearly empty," says the Cantor. "Not before; then it is two voices. And not after. After is a hole."'),
      wait: S('"Again, if you have the breath," says the Cantor.'), gone: S('"At dusk," says the Cantor. "She keeps it for dusk."'),
      stand: S('A mark on the floor, beside the step, where a second singer would stand. Take the note up here'), hud: S('Her breath. Take the note as it runs out. {0} of five.'),
      early: S('Two voices, and one of them is yours. The child\'s eyes come round to you and go back.'), late: S('It stops. The hush-lamp is very loud. Then she has it again.'),
      ok: [S('You have it as she lets go, and she has it back from you. There was no join.'), S('Again. It goes over from her to you as a cup goes along a table.'), S('Again. You find that you have been breathing when she does.'), S('Again. The Cantor has lowered the rod.'), S('And again; and it is whole. It has been whole for the better part of a minute, and the child has heard it. Her face does nothing at all. Her hands have let go of her sleeves.')],
      T: S('The Cantor'), B: S('The Cantor takes you out by the sleeve as far as the hush-lamp. "I am asked to send up a list," she says. "Of the true ones. It is an honour." She turns the tuning-rod end over end. "I have an old ear. You were closer to it than I was. There was something at the bottom of the breath, I thought, the last half of a second. Did she go flat?"<br><br>She did. It was a hair. You would not have known it if you had not been standing in it.'),
      c1: S('She did not.'), c2: S('She did.'),
      r1: S('"Then I was wrong," says the Cantor. She writes a name; it is a short one. She stands for a while under the lamp with the list in her hand, and she does not look like a person with an honour to give.'),
      r2: S('"Ah," says the Cantor. "Then I cannot send her. What a pity." She puts the list in her sleeve. There is nothing on it; and it seems to you that she has gone a little further up on her toes. "She may keep on with me," says the Cantor. "One can be flat with me for years."'),
      dC1: S('"She is on the list," says the Cantor. "They have not sent to say. I find I listen for the stair."'), dC2: S('"Still flat," says the Cantor. She says it very comfortably.'), dK: S('The child looks at you with her mouth open on the note. She cannot stop to say anything. She moves over on the step, to make room.'),
    };
    let on = false, n = 0, done = false, latch = false; const EVERY = 9, GAP = 1.5;
    const ph = () => { try { return ((SCHOOL96.clock() % EVERY) + EVERY) % EVERY; } catch (e) { return 0; } }, dusk = () => { try { return SCHOOL96.dusk(); } catch (e) { return false; } };
    K.errand({
      id: 'breath', maps: [SC], giver: 'p96c_cantor', sketch: ['reed', /the cantor of the basilica school/],
      jAsk: S('The Cantor of the Basilica school has one child singing one note. There is a breath in it every nine seconds, and nobody to sing over the gap. I am to take it up as she lets it go.'),
      jEnd: [S('The Cantor of the Basilica school asked me if the child was true. There is a list. I said that she was.'), S('The Cantor of the Basilica school asked me if the child was true. There is a list. She went flat by a hair, and I said so, and she is not on it.')],
      reset() { on = false; n = 0; latch = false; },
      dress() { if (K.step('breath') === 1) K.prop('p96c_step', 14.6, 4.6, { key: 'mark', label: L.stand, use: 'e240_breath_sing', solid: false, radius: 0.35, scale: 0.7 }); },
      talk: {
        p96c_cantor() { const s = K.step('breath'); if (s === 0) return K.offer('breath', L.ask, L.yes, L.no, () => { on = true; n = 0; return L.how; }); if (s === 1) return on ? { text: L.how } : { text: L.wait, choices: [[L.yes, () => { on = true; n = 0; return L.how; }], [L.no, () => null]] }; if (s === 2) return { text: L.B, choices: [[L.c1, () => { K.finish('breath', 1); return L.r1; }], [L.c2, () => { K.finish('breath', 2); return L.r2; }]] }; return { text: K.choice('breath') === 1 ? L.dC1 : L.dC2 }; },
        p96c_treble() { return K.done('breath') ? { text: L.dK } : null; },
      },
      use: { sing() {
        if (K.step('breath') !== 1) return; if (!dusk()) { say(L.gone, '', 4000); return; } on = true; const u = ph();
        if (u >= EVERY - GAP - 1.6 && u < EVERY - 0.25) { if (latch) return; latch = true; sfx('song', 528, 2.4); say(L.ok[n], 'good', 5000); n++; if (n >= 5) { on = false; hud(''); K.set('breath', 2); K.after(4.5, () => showEvent(L.T, L.B, [{ t: L.c1, f: () => { say(L.r1, '', 11000); K.finish('breath', 1); } }, { t: L.c2, f: () => { say(L.r2, '', 11000); K.finish('breath', 2); } }])); } }
        else { sfx('song', 528, 0.8); say(L.early, 'warn', 4000); }
      } },
      tick() { if (!on || K.step('breath') !== 1) return; if (!dusk()) { on = false; hud(''); say(L.gone, '', 5000); return; } const u = ph(); if (u < 0.6) { if (!latch && done) say(L.late, 'warn', 3000); latch = false; done = false; } else if (u > 3) done = true; hud(fmt(L.hud, n), Math.max(0, 1 - u / (EVERY - GAP))); },
    });
    K.BREATH = { ph, n: () => n, start: () => { on = true; n = 0; } };
  }

  // ---------------------------------------------------------------- 18. six shutters
  // CANON (Book Two, Part Two, 2351): "Every shutter on the square was open a crack." The Narrow; and the bell in the black tower, under which the Tiers go silent.
  {
    const L = {
      ask: S('A shutter on the black square moves by the width of a finger. "You," it says, in a breath. "You\'re out there anyway. We\'ve a word to go round, and there\'s nobody to run it. It goes shutter to shutter, for old Mother Hobley, by the arch." The finger\'s width thinks about you. "It has to be said back. That\'s how it goes. They say it back to you, and you say if it\'s right."'),
      yes: S('Tell me the word.'), no: S('Not now.'), msg: S('"*The oil is come. The key is under the third stair, and mind the dog,*" breathes the shutter. "And you\'re not to say who it\'s from. She\'ll ask."'),
      hud: S('The word goes round. Walk softly. {0} of five shutters.'), loud: S('The shutter closes on you, quite gently. You came up like a cart. Stand till you are quiet.'),
      bell: S('The bell is over everything. Nobody will speak till it has done.'), had: S('"We\'ve had it," says the shutter. "Go on."'),
      T: S('The shutter says it back'),
      back: [S('"*The oil is come. The key is under the third stair, and mind the dog.*" It is a girl\'s voice. She has had to say it very fast.'), S('"*The oil is come. The key is under the third chair, and mind the dog.*" There is a pause. "What does it want with a chair?"'), S('"*The oil is come,*" says an old man, with great care, "*and the key is under the third stair. And mind the dog.*"'), S('"*Theo is come. The key is under the third stair, and mind the dog.*" The voice has warmed up a good deal. "Well! She\'ll be glad. After all this time!"'), S('"*Theo is come,*" says a very old, very quick voice, "*and the key is under the third stair, and he minds the dog.*"')],
      back2: S('"*The oil is come, and the key is under the third stair, and mind the dog,*" says a very old, very quick voice. "Is that all? I\'d hoped for a death."'),
      ok: S('That is it.'), fix: S('No. Say it again.'), fixed: S('It says it again, until it has it.'), pass: S('The shutter closes. You hear it go off, across the dark behind the houses, faster than you could have walked.'),
      hob: S('Mother Hobley'), T2: S('Mother Hobley\'s shutter'),
      e0: S('The shutter by the arch is open already. "*The oil is come,*" says Mother Hobley, "*and the key is under the third stair, and mind the dog.*" She laughs until she has to hold on to the sill. "There\'s been no dog there for nine years," she says. "He always says it. Who\'s it from?" She knows perfectly well.'),
      e1: S('The shutter by the arch is open already, and there is an arm out of it, feeling for your sleeve. "*Under the third chair,*" says Mother Hobley. "I\'ve been under all of them. I\'ve four. Who\'s it from? If it\'s from who I think, it\'ll be *stair*."'),
      e2: S('The shutter by the arch is wide open, which you have not seen a shutter be. "*Theo,*" says Mother Hobley. "They say that Theo is come. That\'s my boy. He was on the eighth." She has her good shawl on. She looks at you, and past you, and at you. "Who is it from?" she says.'),
      c1: S('From the first shutter on the west side. It was the oil. Only the oil.'), c2: S('I was told not to say.'),
      r1: S('"I knew it," says Mother Hobley. "That\'s Tibb Corran. Forty years he\'s been sending me oil and telling me it\'s not him." She shuts the shutter; and then opens it a crack, because it is not done here to be shut.'),
      r2: S('"No," says Mother Hobley. "You would be." She looks across the square at a shutter on the west side, and it moves, by about the width of a finger, and stops. "Tell him that the dog\'s well," she says.'),
      r3: S('She stands there. "The oil," says Mother Hobley. "Oh, well. Well, that\'s wanted, too." She takes off the shawl, and folds it. "It was nice of them all to be so pleased," she says, "all round the square."'),
      r4: S('"No," says Mother Hobley. "No. They wouldn\'t want to say, not till I\'d seen for myself." She goes to put a lamp under the third stair. You are half way over the square before it comes to you that you could go back; and the shutter is still open.'),
      d: S('"Your friend was here with the word," says a shutter to somebody inside. "The one that says it back."'),
    };
    let on = false, at = 0, err = 0; const ORDER = [1, 2, 3, 4, 5];   // the shutters as js/blacksquare96.js numbers them; the first is the asker's, and the last is by the arch
    const quietNow = () => (G.noise || 0) < 4.2;
    const hear = () => { const theo = err === 2 && at === 4, line = at === 4 ? (theo ? L.back[4] : L.back2) : L.back[at], bad = at === 1 || at === 3 || theo;
      showEvent(L.T, line, [{ t: L.ok, f: () => { if (at === 1) err = Math.max(err, 1); if (at === 3) err = 2; next(L.pass); } }, { t: L.fix, f: () => { if (theo) err = 0; next(bad ? L.fixed : L.pass); } }]); };
    const next = (t) => { say(t, '', 4500); at++; if (at >= 5) { K.f().e240_err = err; on = false; hud(''); K.set('shutters', 2); } };
    const last = () => { const e = K.fint('e240_err', 2), body = [L.e0, L.e1, L.e2][e]; showEvent(L.T2, body, [{ t: L.c1, f: () => { say(e === 2 ? L.r3 : L.r1, '', 11000); K.finish('shutters', e === 2 ? 3 : 1); } }, { t: L.c2, f: () => { say(e === 2 ? L.r4 : L.r2, '', 12000); K.finish('shutters', 2); } }]); };
    const ARCH = [16.4, 21.94];
    K.errand({
      id: 'shutters', maps: [SQ], giver: 'none', sketch: ['quill', /mother hobley/],
      jAsk: S('There is a word to go round the black square, shutter to shutter, for old Mother Hobley. The oil is come. The key is under the third stair, and mind the dog. It has to be said back.'),
      jEnd: [S('The word went round the square to Mother Hobley. I told her who it was from. She had known for forty years.'), S('The word went round the square to Mother Hobley. I did not say who it was from.'), S('The word went round the square, and by the time that it got to Mother Hobley it was her son who was come. I had to tell her that it was the oil.')],
      reset() { on = K.step('shutters') === 1; at = 0; err = 0; },
      dress() { if (K.step('shutters')) K.prop('p96c_shutter', ARCH[0], ARCH[1], { key: 'hobley', label: L.hob, use: 'e240_shutters_hob', yOff: -0.75, radius: 0.05 }); },
      use: { hob() { if (K.step('shutters') === 2) last(); else say(K.done('shutters') ? L.d : L.had, '', 4000); } },
      any(e) {
        if (e.use !== 'p96c_shutter') return false; const s = K.step('shutters'), k = e._k | 0; if (s > 1) return false;
        const tn = ((G.tod % 1) + 1) % 1; if (s === 0 && tn >= 0.25 && tn < 0.6) return false;   // the Tiers sleep in the morning: the shutters' own answer
        try { if (BLACKSQUARE96.tolling() && BLACKSQUARE96.silentAt(6)) { say(L.bell, 'warn', 4000); return true; } } catch (x) { /* no bell */ }
        if (s === 0) { if (k !== 0) return false; if (!quietNow()) { say(L.loud, 'warn', 5000); return true; } showEvent(L.T, L.ask, [{ t: L.yes, f: () => { K.accept('shutters'); on = true; at = 0; err = 0; say(L.msg, 'voice', 14000); } }, { t: L.no, f: () => null }]); return true; }
        const want = ORDER[at]; if (!quietNow()) { say(L.loud, 'warn', 5000); return true; } if (k === 0) { say(L.msg, 'voice', 12000); return true; } if (k !== want) { say(L.had, '', 3000); return true; } hear(); return true;
      },
      tick() { if (on && K.step('shutters') === 1) hud(fmt(L.hud, at), at / 5); },
    });
    K.SHUTTERS = { ORDER, at: () => at, err: () => err };
  }
})();
