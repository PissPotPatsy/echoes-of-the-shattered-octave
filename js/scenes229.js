// ============================================================
//  scenes229 — Phase 229 (30 Dec 2026): what Kaelen Vance and Lyra Ashgrove are doing in the story's scenes.
//
//  js/people229.js draws the two of them and their moves; this file says, scene by scene, which move and when, by what the book
//  has each of them do at that moment, on that day, in that day's clothes. The scenes' own files are not touched: their times,
//  places, words and choices are as they were. Each rule below reads a scene's own state (its stage, its clock, the card that is
//  open) and answers what one of the two is about; the driver tells PEOPLE229. Book One is quoted by line.
//
//  A rule answers null (nothing to say: standing and walking are the engine's) or
//    { k,           a name for this moment: when it changes, its own clock starts from nothing
//      keep,        what he or she does when nothing else (sit, seat, kneel, sing, hush): PEOPLE229.keep
//      once,        [[at, move, seconds, hold]] each begun once, `at` seconds into the moment
//      loop, round  the same, again every `round` seconds; with `far: d` only while the traveller is more than d cells off
//      wear, face,  the clothes and the way he or she looks, where the scene differs from the day or from the map
//      at, to,      where the picture of it needs them: set down at a place, or gone to on foot (speed `v`)
//      lift }       how far off the floor (a mounting-block)
//
//  Two moments need her somewhere the scene does not put her until later: at the Boar the scene has Lyra behind the bar from the
//  first count, and its own words have her at the hearth with her hand on Davin Hale's heart (l.1526). A stand-in walks that,
//  and the scene's own figure is not seen until the stand-in has come to her place.
//
//  Presentation only: nothing here is a rule of play, nothing is saved, no random number is drawn. In co-op the host tells the
//  guest what the two are doing (SYNC19.extend 's229d'). The companion beside you is js/pair229.js's, never touched here.
//  Every length and round is [PROPOSED].
// ============================================================
'use strict';

const SCENES229 = (() => {
  const PI = Math.PI, HALF = PI / 2;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('scenes229: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const P = () => (typeof PEOPLE229 !== 'undefined' && PEOPLE229) || null;
  const hasG = () => typeof G !== 'undefined' && G && G.player && G.flags && G.map && Array.isArray(G.map.entities);
  const F = () => G.flags, num = (v) => (Number.isFinite(+v) ? +v : 0);
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19 && !!SYNC19.isGuest(); } catch (e) { return false; } };
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by), toward = (a, x, y) => Math.atan2(y - a.y, x - a.x);
  const cam = () => Engine.cam, off = (e) => dist(cam().x, cam().y, e.x, e.y);
  const talking = (e) => { try { return G.state === 'dialogue' && DLG.ent === e; } catch (err) { return false; } };
  const M = (f) => { try { const m = f(); return m || null; } catch (e) { return null; } };   // a scene's module, if it is there
  const find = (key, k) => G.map.entities.find((e) => e && e[key] === k) || null;

  // ---------------------------------------------------------------- the card that is open: a scene's moment is often only that.
  // What is compared is the scene's own line (its TX), as the scenes compare their voices
  let card = '';
  const open = (T, k) => { const t = T && T[k]; return !!t && G.state === 'event' && card.includes(t); };

  // ================================================================ the rules, scene by scene
  // the falling fifth and the harvest home alike are sung in lines of three, and "Her throat tore on the third line and she went
  // on through it" (l.3486): three lines, and at the third the hand goes to her jaw
  const LINES = { round: 9, loop: [[6.4, 'cost', 1.7]] };
  const singing = (k, o) => Object.assign({ k, keep: 'sing' }, LINES, o || {});
  // before her voice comes back she writes: "wiped the slate with her sleeve and wrote, and turned it round" (l.5768)
  const voice = () => !!F().lyra_voice;
  const WRITES = { once: [[0, 'slate', 1.5], [1.5, 'show', 5, true]] };

  const RULES = {
    // ---- 1 · the camp in the Deep Woods (Days 17, 18)
    // "The Cantor was sitting on the keel-block ... and the slate on her knees" (l.5758); the game's own words: "She is sitting on a crate
    // with her slate on her knees, listening to the trees."
    'npc:lyra_dw': (e) => {
      if (G.mapId === 'mausoleum') return choir(e);
      if (e.ringLyra) return ring();
      if (talking(e)) return voice() ? { k: 'talk', keep: 'seat' } : Object.assign({ k: 'writes', keep: 'seat' }, WRITES);
      return { k: 'sits', keep: 'seat', round: 16, loop: [[5, 'slate', 4], [9.2, 'wipe', 1.4]] };
    },
    // "sitting against a tree with his coat off and his shirt open, doing something to his own chest with a piece of string"
    // (l.5704), and "He stopped when he saw her" (l.5708): he measures only while nobody is by. On the last morning he does not hide it
    // (l.6172). He sits turned from her ("not looking at Lyra", the game's own words; the wreck behind him)
    'npc:kaelen_dw': (e) => {
      const dawn = F().herald_come && !F().herald_answered;
      return { k: dawn ? 'dawn' : 'sits', keep: 'sit', face: talking(e) ? null : -0.4, round: dawn ? 11 : 19, loop: [[4, 'string', 5]], far: dawn ? 0 : 3 };
    },

    // ---- 2 · the Greening (Day 11): js/greening44.js
    '_g44:lyra': (e) => {
      const S = M(() => GREEN44); if (!S) return null; const s = S.stage(), T = S.TX, R = S.R;
      if (G.mapId === 'orla_house') {   // both hands on the old woman's face, every line; then her forehead to the bark "for the length of three breaths" (l.3492)
        if (F().g44_orla) return { k: 'bark', keep: 'kneel' };
        return open(T, 'orla') ? { k: 'floor' } : open(T, 'orla2') ? { k: 'drops' } : G.state === 'event' ? null : singing('sheaf', { round: 12, loop: [[5.4, 'cost', 1.6]] });
      }
      // the lanes. "Lyra stops in the lane and looks back for you, with her hand over her mouth" (the scene's words; l.3400 has the hand)
      if (s === 1) return R.lyraWait > 0.4 ? { k: 'waits', face: toward(e, cam().x, cam().y), once: [[0.2, 'cost', 2.4]] } : { k: 'lanes' };
      if (s === 2) return singing('corridor');   // "walked down the middle of her own town singing a corridor open" (l.3446)
      if (s === 5) {   // the North Gate: she gets up on the block and screams it, twice (l.3536, 3538); then nothing is left (l.3950)
        const g = F().g44_gate | 0;
        if (open(T, 'dont')) return { k: 'scream', keep: 'sing', lift: 0.2 };
        if (g === 2) return { k: 'again', keep: 'sing', lift: 0.2 };
        if (g >= 3) return { k: 'spent', lift: 0.2, once: [[0, 'cost', 2.4]] };
        return { k: 'hears' };
      }
      return null;
    },
    '_g44:kaelen': (e) => {
      const S = M(() => GREEN44); if (!S) return null; const s = S.stage();
      if (G.mapId === 'orla_house') return F().g44_orla ? { k: 'met', once: [[0, 'through']] } : null;   // "Kaelen met the first one at the door of the house" (l.3498)
      if (s === 1 && S.R.lyraWait > 0.4) return { k: 'waits', face: toward(e, cam().x, cam().y) };
      if (s === 2) {   // a hound at the tail of the line: he turns and is between it and her (l.1649)
        const h = G.map.entities.find((o) => o && o._g44 === 'tailhound' && !o.dead && !o.hidden && dist(o.x, o.y, e.x, e.y) < 5);
        if (h) return { k: 'hound', face: toward(e, h.x, h.y), once: [[0, 'between']] };
      }
      // "with Kaelen holding her by the belt so she could be seen" (l.3538): turned to her
      if (s === 5) { const l = find('_g44', 'lyra'); return l ? { k: 'belt', face: toward(e, l.x, l.y), keep: 'belt' } : null; }
      return null;
    },

    // ---- 3 · her house (Days 1 to 10). "She oiled them every month, because he always had" (l.504): work of her hands, and the Narrow under it
    'npc:lyra': (e) => {
      if (G.mapId !== 'lyra_house') return null;
      if (F().church_come && !F().rite_started) return talking(e) ? Object.assign({ k: 'writes' }, WRITES) : { k: 'kept' };   // in the Church's keeping she has no voice, and two bells at her door (l.2447)
      return talking(e) ? { k: 'talk' } : { k: 'works', round: 15, loop: [[4, 'hum', 6.5]] };
    },

    // ---- 4 · the clearing (Day 2). "The second clamp was running hot. He knelt and packed turf over two of its vents with his right
    // hand and listened until the breathing slowed. The glass hand he kept against his chest" (l.608)
    'npc:kaelen': (e) => {
      if (G.mapId !== 'clearing') return null;
      return talking(e) ? { k: 'talk' } : { k: 'clamp', face: CLAMP.f, round: 21, loop: [[3, 'turf', 8]] };
    },

    // ---- 5 · Whisper-Grove (Days 16, 17). "She wiped the slate with her cuff and wrote again, harder" (l.4249)
    'npc:lyra_wg': (e) => (talking(e) ? Object.assign({ k: 'writes' }, WRITES) : { k: 'stands', round: 17, loop: [[5, 'slate', 4], [9.2, 'wipe', 1.4]] }),
    // his ribs. "And under his breath, the way he always did when something hurt and he thought no one was listening, he hummed" (l.1247)
    'npc:kaelen_wg': (e) => (talking(e) ? { k: 'talk' } : { k: 'stands', round: 18, loop: [[4, 'hum', 7]], far: 4.5 }),

    // ---- 6 · the ship by night (js/ash50.js)
    '_p50:lyra': (e) => {
      const S = M(() => ASH50); if (!S) return null; const s = S.stage(), T = S.TX, D = num(F().p50_do);
      if (s === 2) return hob([23.3, 5.35], e);          // "already on her knees beside Hob" (l.3940), and holds his hand
      if (s >= 4) return { k: 'rail', face: PI };        // "her hands on the rail did not move" (l.4032)
      if (open(T, 'lyra2')) return { k: 'slate', keep: 'sit', face: -0.1, once: [[0, 'slate', 2.2], [2.2, 'show', 8, true]] };   // "wrote four words and turned it around" (l.3844), past you, to him
      if (D & 2) return { k: 'after', keep: 'sit', face: PI, once: [[0, 'wipe', 1.4]] };                                             // "wiped the slate with the heel of her hand" (l.3854)
      return { k: 'stern', keep: 'sit', face: PI };      // "wrapped in Vane's own coat ... sat Lyra Ashgrove" (l.3834)
    },
    '_p50:kaelen': (e) => {
      const S = M(() => ASH50); if (!S) return null; const s = S.stage(), L = (p) => [S.OX + p[0], S.OY + p[1]];
      if (G.mapId === S.HOLD) {   // "sat down on the boards with his back against the third crate" (l.3860); "wrote on the underside of the deck-beam" (l.4042)
        if (s === 5) return { k: 'beam', face: -HALF, round: 9, loop: [[0.6, 'write', 5.4]] };
        return { k: 'crate', keep: 'sit' };
      }
      if (s === 2) return hob(null, e);                                                         // "knelt down and put his hand into the mat of roots" (l.3934)
      if (s >= 4 && cam().x < S.OX + 6) return { k: 'beside', at: L([1.75, 3.45]), face: PI };  // "came and stood beside her and did not say anything" (l.4034)
      return { k: 'mast' };
    },

    // ---- 7 · the Rite (Day 11): js/rite43.js. In white wool, new (l.2912); his arm still under the felt (l.3096)
    '_r43:lyra': (e) => {
      const S = M(() => RITE43); if (!S) return null; const s = S.stage();
      if (s === 1) return { k: 'road', wear: 'shift' };
      if (s <= 5) return { k: s >= 4 ? 'hold' : 'stool', keep: 'seat', wear: 'shift' };   // "sitting on a stool in a white shift with her hands in her lap" (l.3000)
      return pumps(e, S, s);
    },
    '_r43:kaelen': () => {
      const S = M(() => RITE43); if (!S) return null; const s = S.stage(), T = S.TX;
      if (s === 3) return { k: 'needle', keep: 'kneel' };                                      // "knelt down on the boards in front of her stool" (l.3044)
      if (s === 4) return { k: 'plate', keep: 'kneel' };                                        // "kneeling on the collar walk with the drum's warm brass against his shoulder" (l.3186)
      if (open(T, 'enough')) return { k: 'enough', wear: 'bare', once: [[0, 'knee'], [1.1, 'drink'], [3.2, 'look', 2]] };   // l.3254, 3264
      if (s >= 6) return { k: 'after', wear: 'bare' };
      return s === 5 ? { k: 'drum' } : null;
    },

    // ---- 8 · the Boar & Dulcimer (Day 3): js/boar48.js
    '_p48:lyra': () => {
      const S = M(() => BOAR48); if (!S) return null; const s = S.stage();
      return s >= 2 ? { k: 'quiet', keep: 'hush' } : { k: 'shoulder', keep: 'stool' };         // "She was being the quietest thing in the room" (l.1596); "at his shoulder with her wrapped hand resting on the back of his stool" (l.1404)
    },
    '_p48:kaelen': (e) => {
      const S = M(() => BOAR48); if (!S) return null; const s = S.stage(), R = S.R;
      if (s < 2 || (s === 2 && R.ci < 2)) return { k: 'stool', keep: 'seat' };                  // "The man sat" (l.1404); "Two. Kaelen Vance was on his feet" (l.1524)
      const near = S.hounds().map((h) => [dist(h.x, h.y, e.x, e.y), h]).sort((a, b) => a[0] - b[0])[0], f = near ? toward(e, near[1].x, near[1].y) : null;
      if (s === 2 || R.step < 2) return { k: 'stands', face: s === 2 ? toward(e, 13.3, 6.2) : f };
      // "tore the felt sleeve off his left arm with his teeth" (l.1584); "went into the nearest hound's flank and through it" (l.1590),
      // begun so that the fist is through as the scene takes the hound (at 3.4)
      if (F().p48_drew) return { k: 'drew', wear: 'bare', face: toward(e, cam().x, cam().y), once: [[0, 'above'], [0.9, 'look', 2.6]] };   // l.1606, l.1618
      if (s === 3 && R.step === 2) return R.ft < 3.05 ? { k: 'bares', wear: 'bare', face: f, once: [[0, 'tear', 0.9]] } : { k: 'through', wear: 'bare', face: f, once: [[0, 'through']] };
      return { k: 'before the bar', wear: 'bare', face: f, once: s === 3 ? [[0.35, 'back']] : null };
    },
    '_s229:lyra': (e, o) => standin(o),

    // ---- 9 · the rope (Day 11): js/rope45.js
    '_r45:lyra': () => ({ k: 'coat', keep: 'sit', once: [[0, 'down', 1.4]] }),                 // "She came over the rail like a dropped coat ... and she could not stand" (l.3702)
    '_r45:kaelen': () => {
      const S = M(() => ROPE45); if (!S) return null; const s = S.stage();
      if (s === 3) return { k: 'air', face: HALF, once: [[0, 'strike']] };                      // "he took it out of the air with his glass fist" (l.3688)
      return s >= 5 ? { k: 'rail', face: HALF } : { k: 'up', face: toward({ x: S.AT.kaelen[0], y: S.AT.kaelen[1] }, S.AT.lyra[0], S.AT.lyra[1]) };   // "looked down the line at his father" (l.3756); "I know. They're coming"
    },

    // ---- 10 · the water-meadow (Massday): js/meadow49.js
    '_p49:lyra': (e, o) => {
      const S = M(() => MEADOW49); if (!S) return null; const s = S.stage(), T = S.TX, R = S.R;
      if (s === 3) {
        if (R.holding) { if (!o.held) { o.held = true; o.n = (o.n | 0) + 1; } return { k: 'whistle' + o.n, face: 0, once: [[0.3, 'whistle', 2.2], [2.6, 'whistle', 1.9]] }; }   // two notes, "sharp and high" (l.2113)
        o.held = false;
        return open(T, 'sing') ? { k: 'sings', face: 0, keep: 'sing' } : { k: 'mud', face: 0 };                                                                        // "stood up in the mud of the water-meadow, and opened her mouth, and sang" (l.2145)
      }
      if (!R.said.caught) return { k: 'sings', face: 0, keep: 'sing' };
      return { k: 'has him', keep: 'hush' };                                                    // "she caught him up in her arms" (l.2167): low, round him, till the way is clear; then she is gone for the culvert
    },

    // ---- 11 · the Hollow, with the Grafters (Rootday): js/grafters67.js. She has no voice this morning
    '_g67:lyra': (e) => {
      const S = M(() => GRAFT67); if (!S) return null; const s = S.stage(), T = S.TX, A = S.AT;
      if (s === 2) return { k: 'hob', keep: 'kneel', face: toward(e, A.hob.at[0], A.hob.at[1]) };                                         // "Lyra held his head against her shoulder while they did it" (l.975)
      if (s === 3 && G.mapId === S.MAPS.carders && open(T, 'pim2')) return { k: 'pim', keep: 'kneel', at: [A.carders.pim[0] + 0.62, A.carders.pim[1] + 0.05], face: PI };   // "Lyra went to him and knelt and put her arms around him"
      if (s === 4 && open(T, 'orla2')) return { k: 'orla', keep: 'kneel', face: toward(e, 4.5, 2.9) };                                     // "kneeling at the other side of the chair" (l.1031)
      if (s === 5 && open(T, 'lane')) return { k: 'mark', face: toward(e, A.street.mark[0], A.street.mark[1]), once: [[0.6, 'point', 3]] };   // "She points at the door behind them, at the green mark" (the scene's words)
      return { k: 'by the door' };
    },

    // ---- 12 · the warrant and the well-house (Day 6): js/church55.js. "She stood very straight now under three hundred stares and did not
    // look at anyone" (l.2317): nothing moves. He "had not moved from the corner of the well-house" (l.2329), his right hand flat on it
    '_p55:lyra': () => ({ k: 'straight' }),
    '_p55:kaelen': () => ({ k: 'corner', keep: 'wall' }),

    // ---- 13 · the forty-first night: js/lyra51.js. "She pulled her shawl tight and drew up her knees and listened to the dark on the other
    // side of the Hedge" (l.516), on a flat stone, "with her back to the thorn" (l.510)
    '_p51:lyra': () => ({ k: 'stone', keep: 'sit' }),

    // ---- 14 · the herald (Day 18): js/herald66.js
    '_h66:lyra': (e) => {
      const S = M(() => HERALD66); if (!S) return null; const s = S.stage(), T = S.TX;
      if (open(T, 't1a')) return { k: 'proper', face: toward(e, 23.6, 44.8), once: [[1.4, 'point', 3]] };                                 // "She pointed back through the trees. Proper disposition." (l.6240)
      if (s === 5) return voice() || !F().herald_answered ? { k: 'answers' } : { k: 'writes', round: 8, loop: [[0, 'slate', 3], [3, 'show', 3.4], [6.6, 'wipe', 1.2]] };
      if (s === 7) return { k: 'round', face: toward(e, S.BOW.kaelen[0], S.BOW.kaelen[1]) };                                                // "She turned round and faced him" (l.6308)
      // "she put her hand in his — the glass one, the left, the cold one with the ringing in it ... and stood beside him looking east" (l.6320)
      if (s >= 8) return { k: 'hand', keep: 'hand', at: [S.BOW.kaelen[0] + 0.02, S.BOW.kaelen[1] - 0.44], face: 0 };
      return { k: 'ring' };
    },
    '_h66:kaelen': () => { const S = M(() => HERALD66); if (!S) return null; return S.stage() >= 8 ? { k: 'hand', keep: 'hand', face: 0 } : { k: 'ring' }; },
  };

  // ---- the choir (js/coda.js, js/unended226.js): the office at full voice, her hands at her sides; when it reaches her she breaks off
  function choir() {
    const f = F(); if (!f.coda_fight || f.requiem_done) return { k: 'waits' };
    const n = num(f.coda_broke); return n > 0 && singing.broke !== n ? (singing.broke = n, { k: 'broke' + n, once: [[0, 'cost', 2]], keep: 'sing' }) : singing('office' + n, n ? { once: [[0, 'cost', 2]] } : null);
  }
  // ---- the ring of lamps (Day 17, night): "stood in the moss between two silver willows with her hands at her sides" (l.6040). At "her throat opened
  // something it should not have opened" (l.6056) the hand goes up. After: "her legs stopped and she went down on them in the wet moss" (l.6132)
  function ring() {
    const f = F();
    if (f.coda_done) return { k: 'moss', keep: 'kneel', once: [[0, 'drop', 0.8]] };
    if (!f.ring_fight) return { k: 'waits' };
    if (f.ring_sung) return { k: 'close', keep: 'sing' };
    const t = num(f.ring_t); return t < 36.2 && t > 34 ? { k: 'opened', keep: 'sing', once: [[0, 'cost', 1.8]] } : { k: 'office', keep: 'sing' };
  }
  // ---- the fourth hour: they are on their knees either side of Hob Wendle
  function hob(at, e) { const h = find('_p50', 'hob'); if (!h) return { k: 'hob', keep: 'kneel' }; const p = at ? { x: ASH50.OX + at[0], y: ASH50.OY + at[1] } : e; return { k: 'hob', keep: 'kneel', at: at ? [p.x, p.y] : null, face: toward(p, h.x, h.y) }; }
  // ---- the sixty seconds: "Lyra in her white shift going along the line and taking them off the handles one at a time by the wrist"
  // (l.3314). The scene takes the men, the ninth to the twelfth, at 50, 44, 38 and 32; she is on her way to each before that
  const TAKES = [50, 44, 38, 32];
  function pumps(e, S, s) {
    if (s !== 6) return { k: 'after' };
    const t = num(S.R.count), n = TAKES.findIndex((q) => t > q - 1.6); if (n < 0) return { k: 'done', to: [S.V.kaelenDrum[0] + 0.7, S.V.kaelenDrum[1] - 0.6], v: 1.5 };
    const m = find('_r43', 'pump' + (8 + n)); if (!m || (t > 57)) return { k: 'up' };
    const side = m.x < S.V.cx ? 0.55 : -0.55, to = [m.x + side, m.y + 0.05];
    return { k: 'man' + n, to, v: 1.7, face: dist(e.x, e.y, to[0], to[1]) < 0.2 ? toward(e, m.x, m.y) : null, keep: 'wrist' };
  }

  // ---- the Boar: her way to the hearth and back (see the head of the file)
  let stand = null;
  function boar(dt) {
    const S = M(() => BOAR48), here = S && G.mapId === 'tavern', s = here ? S.stage() : 0, own = here ? find('_p48', 'lyra') : null;
    const on = !!(own && (s === 2 || s === 3));
    if (stand && (!on || !G.map.entities.includes(stand))) { drop(stand); stand = null; if (own) own.hidden = false; return; }
    if (!on || stand) return;
    if (s === 3 && S.R.step >= 4) return;                 // a save taken late in it: she is there already
    if (own._s229there) return;
    stand = { kind: 'deco', sprite: 'lyra', x: S.AT.lyra[0], y: S.AT.lyra[1], scale: own.scale || 0.96, solid: false, radius: 0.2, facing: -HALF, transient: true, _decor: true, nopick: true, _s229: 'lyra' };
    G.map.entities.push(stand); own.hidden = true;
  }
  function standin(o) {
    const S = M(() => BOAR48); if (!S) return null; const s = S.stage(), R = S.R, own = find('_p48', 'lyra');
    if (s === 2 || (s === 3 && R.step < 2)) {
      if (R.ci < 1 && s === 2) return { k: 'shoulder', keep: 'stool' };
      const d = find('_p48', 'davin'), h = S.AT.lyraHearth, there = stand && dist(stand.x, stand.y, h[0], h[1]) < 0.15;
      return { k: there ? 'heart' : 'goes', to: h, v: 0.75, keep: there ? 'heart' : '', face: there && d ? toward(stand, d.x, d.y) : null };   // "laid her wrapped hand flat on his chest, over his heart, and looked up into his face" (l.1526)
    }
    if (!own) return null;                                 // "pulled her bodily away" (l.1582), and "somehow, in the middle of all this", behind the bar (l.1594)
    if (stand && dist(stand.x, stand.y, own.x, own.y) < 0.25) { own.hidden = false; own._s229there = true; drop(stand); stand = null; return null; }
    return { k: 'pulled', to: [own.x, own.y], v: 3.9 };
  }
  const drop = (e) => { const L = G.map.entities, i = L.indexOf(e); if (i >= 0) L.splice(i, 1); };

  // ---------------------------------------------------------------- what they sit on and work at, where the maps have nothing: a crate under
  // her at the camp ("on a crate", the game's own words), and the clamp beside him in the clearing, "a heap of cordwood built into a careful
  // dome, packed round with turf and earth" (l.604; the book has four, one is [PROPOSED]). Transient, never solid, never picked
  const CLAMP = { x: 14.35, y: 17.05, f: Math.atan2(17.05 - 16.5, 14.35 - 13.5) };
  function props(m) {
    if (!m || !Array.isArray(m.entities)) return;
    const put = (k, o) => { if (!m.entities.some((e) => e && e._s229p === k)) m.entities.push(Object.assign({ kind: 'deco', solid: false, radius: 0.05, transient: true, _decor: true, nopick: true, _s229p: k }, o)); };
    if (m.id === 'clearing' && m.entities.some((e) => e && e.id === 'kaelen')) { paint(); put('clamp', { sprite: 's229_clamp', x: CLAMP.x, y: CLAMP.y, scale: 1 }); }
  }
  function paint() {   // the clamp, drawn once: a low dome of turf over cordwood, two vents open and a little of the fire in them
    if (typeof Engine === 'undefined' || !Engine.addSprite || (Engine.sprites && Engine.sprites.s229_clamp)) return;
    const w = 72, h = 46, d = new Uint32Array(w * h), n = (x, y) => { let v = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
    const px = (x, y, r, g, b) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = ((255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x - w / 2 + 0.5) / (w / 2 - 1), top = h - 2 - (h - 5) * Math.pow(Math.max(0, 1 - u * u), 0.62) + (n(x >> 1, 7) - 0.5) * 2.4; if (Math.abs(u) >= 1 || y < top) continue;
      const v = (y - top) / Math.max(1, h - top), lit = 1.12 - 0.5 * v - 0.22 * u + (n(x, y) - 0.5) * 0.28 + (n(x >> 2, y >> 1) - 0.5) * 0.3, sod = ((y + ((x / 9) | 0) * 5) % 8) === 0 ? 0.7 : 1;
      const green = n(x >> 2, y >> 2) > 0.42 && v < 0.75, k = lit * sod; px(x, y, (green ? 78 : 92) * k | 0, (green ? 88 : 74) * k | 0, (green ? 50 : 54) * k | 0);
    }
    const log = (cx, cy, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x, y); if (q <= r + 0.2) { const ring = q > r - 1 ? 0.6 : 1 - 0.25 * ((q | 0) % 2); px(cx + x, cy + y, 150 * ring | 0, 116 * ring | 0, 78 * ring | 0); } } };
    for (const [x, y, r] of [[15, 40, 3], [22, 42, 3], [29, 41, 3], [44, 42, 3], [51, 41, 3], [58, 41, 2]]) log(x, y, r);   // the ends of the cordwood at its foot
    for (const [vx, vy] of [[25, 24], [46, 27]]) for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) { const q = Math.hypot(x / 3, y / 2); if (q <= 1.05) px(vx + x, vy + y, q < 0.5 ? 196 : 34, q < 0.5 ? 86 : 26, q < 0.5 ? 34 : 20); }
    Engine.addSprite('s229_clamp', { w, h, data: d, hs: 0.62, cx: 0.5, dy: 0 });
  }

  // ================================================================ the driver
  const ST = new WeakMap();
  const st = (e) => { let s = ST.get(e); if (!s) ST.set(e, s = { k: null, t: 0, keep: '', wear: null, face: null, mem: {}, path: null, y0: null, mine: '' }); return s; };
  const KEYS = ['_g44', '_p50', '_r43', '_p48', '_r45', '_p49', '_g67', '_p55', '_p51', '_h66', '_s229'];
  function ruleOf(e) {
    if (!e || e.companion) return null;
    if (e.kind === 'npc') return typeof e.id === 'string' && RULES['npc:' + e.id] || null;
    for (const k of KEYS) if (e[k]) return RULES[k + ':' + e[k]] || null;
    return null;
  }
  // on foot, by the open cells (a counter, a pillar): the shortest way, found once for each place gone to
  function way(e, to) {
    const m = G.map, W = m.w, H = m.h, s0 = (e.y | 0) * W + (e.x | 0), t0 = (to[1] | 0) * W + (to[0] | 0), prev = new Int32Array(W * H).fill(-1), q = [s0]; prev[s0] = s0;
    for (let i = 0; i < q.length && prev[t0] < 0 && i < 4000; i++) { const c = q[i], x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (prev[n] >= 0 || (n !== t0 && m.isBlocked(nx, ny))) continue; prev[n] = c; q.push(n); } }
    const out = [[to[0], to[1]]]; if (prev[t0] < 0) return out;
    for (let c = prev[t0]; c !== s0 && c !== prev[c]; c = prev[c]) out.unshift([(c % W) + 0.5, ((c / W) | 0) + 0.5]);
    const clear = (a, b) => { const n = Math.ceil(dist(a[0], a[1], b[0], b[1]) / 0.2); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; for (const [ox, oy] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) if (m.isBlocked((x + ox) | 0, (y + oy) | 0)) return false; } return true; };
    const cut = []; let at = [e.x, e.y], i = 0; while (i < out.length) { let j = out.length - 1; while (j > i && !clear(at, out[j])) j--; cut.push(out[j]); at = out[j]; i = j + 1; } return cut;
  }
  function goTo(e, s, to, v, dt) {
    if (!s.path || s.path.x !== to[0] || s.path.y !== to[1]) s.path = { x: to[0], y: to[1], L: way(e, to) };
    let left = v * dt; const L = s.path.L;
    while (left > 1e-6 && L.length) { const [x, y] = L[0], d = dist(e.x, e.y, x, y); if (d <= left) { e.x = x; e.y = y; left -= d; L.shift(); } else { e.x += (x - e.x) / d * left; e.y += (y - e.y) / d * left; left = 0; } }
  }
  function release(e, s) {   // nothing more to say of this one: whatever was ours is taken back
    const p = P(); if (s.k == null && !s.keep && s.face == null && !s.wear) return;
    if (s.keep) p.keep(e, null); if (s.face != null) p.face(e, null); if (s.wear) p.wear(e, null); if (s.mine) p.stop(e, s.mine); if (s.y0 != null) { e.yOff = s.y0; s.y0 = null; }
    s.k = null; s.keep = ''; s.face = null; s.wear = null; s.mine = '';
  }
  const begin = (e, s, a) => { P().act(e, a[1], { dur: a[2], hold: !!a[3] }); s.mine = a[1]; };
  function apply(e, s, w, dt) {
    const p = P();
    if (w.k !== s.k) { if (s.k != null && s.mine && !(w.once && w.once[0] && w.once[0][1] === s.mine)) p.stop(e, s.mine); s.k = w.k; s.t = 0; s.u = -1; s.path = null; s.mine = ''; } else s.t += dt;
    const keep = w.keep || '', wear = w.wear || null, face = Number.isFinite(w.face) ? w.face : null;
    if (keep !== s.keep) { p.keep(e, keep || null); s.keep = keep; }
    if (wear !== s.wear) { p.wear(e, wear); s.wear = wear; }
    if (face !== s.face) { p.face(e, face); s.face = face; }
    if (w.at && (e.x !== w.at[0] || e.y !== w.at[1])) { e.x = w.at[0]; e.y = w.at[1]; }
    if (w.to && dt > 0) goTo(e, s, w.to, w.v || 1, dt);
    if (w.lift != null) { if (s.y0 == null) s.y0 = e.yOff || 0; e.yOff = s.y0 - w.lift; } else if (s.y0 != null) { e.yOff = s.y0; s.y0 = null; }
    const u0 = s.u, t = s.t; s.u = t;
    if (w.once) for (const a of w.once) if (a[0] > u0 && a[0] <= t) begin(e, s, a);
    if (w.loop) {
      if (w.far && off(e) < w.far) { if (s.mine && w.loop.some((a) => a[1] === s.mine)) { p.stop(e, s.mine); s.mine = ''; } return; }
      const R = w.round, a0 = u0 < 0 ? -1 : u0 % R, a1 = t % R, wrap = a1 < a0; for (const a of w.loop) if (wrap ? a[0] > a0 || a[0] <= a1 : a[0] > a0 && a[0] <= a1) begin(e, s, a);
    }
  }
  // the two of them on this map: looked for again when the list changes, and four times a second
  let list = [], lm = null, ln = -1, la = 0;
  function people(dt) {
    const L = G.map.entities; la -= dt; if (L !== lm || L.length !== ln || la <= 0) { lm = L; ln = L.length; la = 0.25; const p = P(); list = L.filter((e) => e && !e.companion && p.is(e) && ruleOf(e)); } return list;
  }
  let far = null;                                          // the guest: what the host says of each
  function tick(dt) {
    if (!P() || !hasG()) return; if (guest()) { mirror(); return; }
    try { boar(dt); } catch (e) { warnOnce('boar', e); }
    for (const e of people(dt)) { if (e.hidden) continue; const s = st(e); try { const w = ruleOf(e)(e, s.mem); if (w) apply(e, s, w, dt); else release(e, s); } catch (err) { warnOnce('rule ' + (e.id || KEYS.find((k) => e[k]) || ''), err); } }
  }
  // it goes by the game's clock; while a card or a talk is open, by the picture's (js/people229.js does the same)
  function wire() {
    if (typeof showEvent === 'function') { const _s = showEvent; showEvent = function (t, b) { card = String(b == null ? '' : b); return _s.apply(this, arguments); }; }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const go = typeof G !== 'undefined' && G.state === 'play', r = _u.apply(this, arguments); if (go) tick(num(dt)); return r; }; }
    if (typeof animFrame === 'function') { const _a = animFrame; animFrame = function () { const r = _a.apply(this, arguments); if (typeof G !== 'undefined' && (G.state === 'dialogue' || G.state === 'event')) tick(num(ANIM.dt)); return r; }; }
    for (const fn of ['loadMap', 'restoreGame']) { if (typeof window[fn] !== 'function') continue; const _f = window[fn]; window[fn] = function () { const r = _f.apply(this, arguments); try { stand = null; lm = null; singing.broke = 0; if (hasG()) { props(G.map); if (!guest()) tick(0); } } catch (e) { warnOnce('load', e); } return r; }; }
    const sy = typeof SYNC19 !== 'undefined' && SYNC19; if (sy && sy.extend) sy.extend('s229d', { host: told, guest: hear });
  }

  // ================================================================ co-op: the host says of each of the two on its map what he or she keeps to, is
  // doing, wears and looks at; the guest's copy of the figure (a plain sprite until now) does the same
  const ACTS = ['', 'run', 'through', 'above', 'back', 'knee', 'drink', 'strike', 'between', 'look', 'hurt', 'hum', 'string', 'write', 'turf', 'lock', 'down', 'cost', 'whistle', 'point', 'breathe', 'ground', 'slate', 'show', 'wipe', 'drop', 'tear'];
  const KEEPS = ['', 'sit', 'seat', 'kneel', 'sing', 'hush', 'stool', 'belt', 'heart', 'wall', 'wrist', 'hand'];
  const WEARS = ['', 'sleeve', 'bare', 'shawl', 'shift', 'coat'];
  function told() {
    if (!P() || !hasG()) return undefined; const p = P(), out = [];
    for (const e of list) { if (e.hidden || out.length >= 24) continue; const s = ST.get(e); if (!s || s.k == null) continue; const n = p.now(e); out.push(p.is(e) === 'kaelen' ? 1 : 0, Math.round(e.x * 20), Math.round(e.y * 20), Math.max(0, KEEPS.indexOf(s.keep)), n ? Math.max(0, ACTS.indexOf(n.mv)) : 0, Math.max(0, WEARS.indexOf(p.dress(e))), s.face == null ? (Number.isFinite(e.facing) ? Math.round(e.facing * 40) : 999) : Math.round(s.face * 40), n && n.u != null ? Math.round((n.u > 0 && n.t > 0 ? n.t / n.u : 1) * 10) : 0); }
    return out.length ? out : undefined;
  }
  const hear = (v) => { far = Array.isArray(v) && v.length <= 32 && v.length % 8 === 0 && v.every(Number.isFinite) ? v : null; };
  const mirrored = new Set();
  function mirror() {
    const p = P(), seen = new Set(), v = far || [];
    for (let i = 0; i < v.length; i += 8) {
      const who = v[i] ? 'kaelen' : 'lyra', x = v[i + 1] / 20, y = v[i + 2] / 20; let e = null, bd = 1.5;
      for (const o of G.map.entities) if (o && !o.companion && !o.hidden && p.is(o) === who) { const d = dist(o.x, o.y, x, y); if (d < bd) { bd = d; e = o; } }
      if (!e) continue; seen.add(e); mirrored.add(e); const s = st(e), keep = KEEPS[v[i + 3]] || '', mv = ACTS[v[i + 4]] || '', wear = WEARS[v[i + 5]] || null, face = Math.abs(v[i + 6]) < 400 ? v[i + 6] / 40 : null;
      if (keep !== s.keep) { p.keep(e, keep || null); s.keep = keep; } if (wear !== s.wear) { p.wear(e, wear); s.wear = wear; } if (face !== s.face) { p.face(e, face); s.face = face; }
      if (mv !== s.mine) { if (s.mine) p.stop(e, s.mine); s.mine = mv; if (mv) p.act(e, mv, { dur: Math.max(0.2, Math.min(12, v[i + 7] / 10)), hold: true }); }
      s.k = 'told';
    }
    for (const e of mirrored) if (!seen.has(e)) { mirrored.delete(e); if (G.map.entities.includes(e)) release(e, st(e)); }
  }

  try { wire(); } catch (e) { warnOnce('wiring', e); }
  // what each is about, for the tests: the moment's name, the kept move and the act
  const about = (e) => { const s = e && ST.get(e), n = e && P() && P().now(e); return s && s.k != null ? { k: s.k, t: s.t, keep: s.keep, mv: n ? n.mv : '', wear: s.wear, face: s.face } : null; };
  return { RULES, ACTS, KEEPS, WEARS, CLAMP, TAKES, tick, about, ruleOf, told, hear, props, way, standIn: () => stand };
})();
if (typeof window !== 'undefined') window.SCENES229 = SCENES229;
