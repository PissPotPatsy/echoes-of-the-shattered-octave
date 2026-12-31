// ============================================================
//  yard235 — Phase 235 (30 Dec 2026): two scenes of the raid on the Malting, as Book One has them now (chapter 19).
//
//  THE TUNING ROOM (stage 2 of js/raid235.js, `archive`; until now a card, js/pumps58.js). It is played in the room. Kaelen reads the four
//  sheets at the table and sits down on the archive steps. The cores on the north wall come up in pitch, "all saying different things, but
//  saying them at the same rate". Under the floor the Anchor of Memory recites the eight laws, loses its place at the eighth, goes back, gets
//  further, stops, and goes back again. He goes down on one knee. And then a voice, "at conversational volume, from inside the glass": the
//  Supreme Arbiter, with nine days' notice of the coil. At the end the shift-bell, the screaming, and "third shelf, grey spine".
//    Every sound is told in words too, on the message strip (and in the Sound captions, if they are on); his arm's light goes as the voice
//  goes. Nobody is held: walk out and it waits; the place in it is saved. Use Kaelen (E) to have the next line now. Nothing in it is timed
//  against the traveller.
//
//  THE YARD (stage 10, `yard`). Forty-eight people on Sable's benches have seen the smoke change, and have sat down again. Vane shouts at
//  them. The hands come up, palm flat. "Softly, sir. Softly, now. You'll have them on us." One woman in the apron of the dye-works runs; the
//  others move up. Forty-seven. There is no music, nobody weeps, and nothing the traveller can do about it. They are there still afterwards.
//
//  THE PEOPLE ON THE BENCHES. Drawn sat, from any side, out of the townsfolk's own paintings (1, below). For any room: put `_y235s` =
//  'sit' | 'look' | 'up' | 'palm' on an npc or a deco with such a picture. js/malting61.js says who they are and what each answers.
//
//  YARD235.arm() · lastBenches(x, y, dir) · mood(list, m) · recite(t) · count() · S (what is playing) · TX, TEXTS
//  Flags: t235 (how far into the archive, 1 and up), y235_v (it has been heard), folder_read (Kaelen has read the grey folder himself), y235.
//  Lines marked [PROPOSED] are ours; all others are the book's, word for word but for the tense and who "you" are.
//  No random number is drawn (a sound's noise is js/audio.js's own). Presentation goes by the game's clock. In co-op the host plays it, and
//  the guest's page is told how far it is, and says, sounds and shows the same for itself.
// ============================================================
'use strict';

const YARD235 = (() => {
  const TEXTS = [], S_ = (t) => { TEXTS.push(t); return t; };
  const PI = Math.PI, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), num = (v) => (Number.isFinite(+v) ? +v : 0);
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('yard235: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags && !!G.map && Array.isArray(G.map.entities), F = () => G.flags;
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19 && !!SYNC19.isGuest(); } catch (e) { return false; } };
  const M61 = () => (typeof MALTING61 === 'object' && MALTING61) || null, YARD = 'p61_yard', ARCH = 'malting';
  const raid = () => (typeof RAID235 === 'object' && RAID235) || null;
  const stage = () => { try { const R = raid(); if (R && R.stage) return Number(R.stage()) | 0; } catch (e) { warnOnce('stage', e); } return hasG() && F().press_taken ? 11 : 0; };
  const go = (n) => { try { const R = raid(); return !!(R && R.go && R.go(n)); } catch (e) { warnOnce('go', e); return false; } };
  const P9 = () => (typeof PEOPLE229 !== 'undefined' && PEOPLE229) || null, F235 = () => (typeof FIGS235 === 'object' && FIGS235 && FIGS235.make ? FIGS235 : null);
  const reduced = () => typeof GFX !== 'undefined' && !!(GFX.reduceMotion || GFX.reducedMotion);

  // ================================================================ 1. sat on a bench, seen from every side
  // The townsman's and the townswoman's own paintings (and every look made from them, js/dress182.js), cut once more so that they can sit: the
  // apron or the skirt goes over the thighs and falls from the knee, and the right hand can come up, palm flat. A rig over the paintings
  // there are (js/paintfolk76.js); no new painting. Eight sides; two pictures of sitting, one of each of the rest.
  const FIG = (() => {
    if (typeof PIXELFOLK === 'undefined' || typeof PAINTFOLK === 'undefined' || !PIXELFOLK.POSED) return null;
    const limb = (o) => Object.assign({ pri: 0.75, back: 'mirror' }, o), rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
    const SKIN = [rgb(70, 42, 28), rgb(104, 64, 42), rgb(138, 88, 58), rgb(166, 110, 74), rgb(188, 132, 94)];
    // the hand held up: [x0, y0, x1, y1, r0, r1] in painting pixels from the wrist, the fingers up, the thumb to his left
    const PALM = [[0, 2, 0, -7, 2.6, 3.7], [-2.9, -7.5, -3.3, -14, 1.2, 1], [-1, -8.4, -1.1, -16.2, 1.3, 1], [1, -8.4, 1.1, -16.4, 1.3, 1], [2.9, -7.6, 3.2, -14.6, 1.25, 1], [2.6, -2.4, 5.8, -8, 1.4, 1.1]];
    const HAND = [10, 24];   // where the wrist lies on the hand's own page
    // rubs out what was painted on the page behind the hand's own, and paints the hand there
    function touch(m) {
      const p = m.parts.findIndex((P) => P.bone === 'palmR'); if (p < 0) return; const off = m.parts[p].off, K = m.K, W = m.W;
      for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * W + x + off; m.owner[i] = -1; m.al[i] = 0; }
      for (let y = 0; y < 34 * K; y++) for (let x = 0; x < 24 * K; x++) {
        const px = (x + 0.5) / K - HAND[0], py = (y + 0.5) / K - HAND[1]; let best = null;
        PALM.forEach(([x0, y0, x1, y1, r0, r1], n) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy))), r = r0 + (r1 - r0) * t, ex = (px - x0 - dx * t) / r, ey = (py - y0 - dy * t) / r, e = Math.hypot(ex, ey); if (e <= 1) best = [ex, ey, e, r, n]; });
        if (!best) continue; const [ex, ey, e, r] = best, lit = 0.66 - 0.3 * ex - 0.16 * ey - (e > 0.74 ? 0.36 : 0), i = y * W + x + off;
        m.owner[i] = p; m.al[i] = 1; m.data[i] = SKIN[Math.max(0, Math.min(4, Math.floor(lit * 5)))]; m.thick[i] = Math.max(1, Math.sqrt(Math.max(0, 1 - e * e)) * r * K * 0.7);
      }
    }
    // the woman's right arm lay across her: behind it the bodice, and the skirt's band; and behind her jar, her own side
    function touchW(m) {
      touch(m); const { K, W } = m, id = (n) => m.parts.findIndex((P) => P.name === n), T = id('torso'), S = id('skirt'), GT = id('ghost-torso4'), fold = (v, a, b) => { const n = (b - a) * K, t = ((v % (2 * n)) + 2 * n) % (2 * n); return a * K + (t < n ? t : 2 * n - 1 - t); }, cloth = (x, y) => m.data[fold(y, 42, 54) * W + fold(x, 13, 28)];
      for (let y = 55 * K; y < 72 * K; y++) for (let x = 9 * K; x < 45 * K; x++) { const i = y * W + x; if (m.owner[i] >= 0 && m.al[i] && !(y < 71 * K && x > 28 * K && y > 58 * K)) continue; if (y < 60 * K && x > 30 * K) continue; const low = y >= 66 * K; if (x > (low ? 41 : 44) * K) continue; m.owner[i] = low ? S : T; m.al[i] = 1; m.data[i] = low ? m.data[(74 * K + (y % 6)) * W + x] : cloth(x, y); m.thick[i] = 9 * K * Math.sqrt(Math.max(0.05, 1 - ((x / K - 25) / 21) ** 2)); }
      if (GT >= 0) { const off = m.parts[GT].off; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) if (m.owner[y * W + x + off] === GT) m.data[y * W + x + off] = cloth(x, y); }
    }
    // the forearm that goes up is turned by hand from how it is painted: from the elbow, a little out before him, and the palm to the front
    const bones = (T, P, o) => {
      const u = P.palm || 0; if (u < 0.5) return; const a = T.armFR; if (!a) return; const A = o.J0, d0 = o.sub(A.handR, A.elbowR), L = 21 * o.K, d1 = o.nrm([P.palmX || 0.05, 0.42, 1]);
      a.R = o.fromTo(o.nrm(d0), d1); delete T.fistR; const w = [d1[0] * L, d1[1] * L, d1[2] * L];
      T.palmR = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], c: o.add(a.c, w), j0: A.wrist }; };
    const at = (n) => ({ wrist: [HAND[0], HAND[1]] }[n]);
    const RIG = {
      M: { w: 60, cx: 30, hair: 9, pose: 'y235', touch, bones,
        J: { root: [30, 74], neck: [30, 25], shR: [13, 32], shL: [47, 32], elbowR: [7, 56], elbowL: [53, 56], handR: [6, 80], handL: [53, 87], hipR: [22, 78], hipL: [38, 78], kneeR: [20, 112], kneeL: [39, 112], ankleR: [17, 150], ankleL: [42, 150], wrist: at('wrist') },
        parts: [['head', 'head', [[30, 6, 30, 17, 11]], { ymax: 24, cap: 9, back: 'hair' }], ['torso', 'torso', [[30, 26, 30, 64, 15]], { cap: 11, back: 'edge' }], ['skirt', 'pelvis', [[30, 66, 30, 78, 18]], { ymin: 60, ymax: 82, cap: 11, back: 'edge' }],
          ['armUR', 'armUR', [[13, 32, 7, 56, 7]], limb({ cap: 5.5 })], ['armFR', 'armFR', [[7, 56, 6, 78, 5.5]], limb({ ymax: 80, cap: 4 })], ['fistR', 'fistR', [[6, 82, 7, 90, 5]], limb({ ymin: 80, cap: 3.6, pri: 0.7 })],
          ['armUL', 'armUL', [[47, 32, 53, 56, 7]], limb({ cap: 5.5 })], ['armFL', 'armFL', [[53, 56, 53, 89, 5.5]], limb({ cap: 4 })],
          ['thighR', 'thighR', [[20, 84, 20, 112, 10]], { ymin: 82, ymax: 117, cap: 8.5, back: 'mirror', pri: 0.9 }], ['thighL', 'thighL', [[40, 84, 40, 112, 10]], { ymin: 82, ymax: 117, cap: 8.5, back: 'mirror', pri: 0.9 }],
          ['shinR', 'shinR', [[20, 112, 17, 152, 8]], limb({ ymin: 114, cap: 6 })], ['shinL', 'shinL', [[39, 112, 42, 152, 8]], limb({ ymin: 114, cap: 6 })]],
        ghosts: [['thighR', 22, 76, 20, 90, 9], ['thighL', 38, 76, 40, 90, 9]], over: [['palmR', [[10, 40, 10, 41, 1]]]] },
      W: { w: 55, cx: 25, hair: 4, pose: 'y235', touch: touchW, bones,
        J: { root: [25, 74], neck: [23, 27], shR: [10, 33], shL: [40, 33], elbowR: [9, 61], elbowL: [50, 60], handR: [36, 64], handL: [38, 54], hipR: [18, 78], hipL: [32, 78], kneeR: [17, 112], kneeL: [32, 112], ankleR: [15, 150], ankleL: [31, 150], wrist: at('wrist') },
        parts: [['head', 'head', [[23, 7, 23, 18, 11]], { ymax: 27, cap: 10, back: 'hair' }], ['torso', 'torso', [[24, 30, 25, 62, 18]], { cap: 10, back: 'from', from: [13, 41, 29, 55] }], ['jar', 'torso', [[40, 48, 40, 50, 11]], { ymin: 35, ymax: 61, cap: 8, y: 9, back: 'from', from: [32, 42, 46, 48], pri: 0.6 }],
          ['skirt', 'pelvis', [[25, 66, 25, 80, 20]], { ymin: 62, ymax: 84, cap: 11, back: 'edge' }], ['armUR', 'armUR', [[10, 33, 7, 56, 6]], limb({ ymax: 62, cap: 5 })],
          ['thighR', 'thighR', [[13, 88, 13, 112, 14]], { ymin: 84, ymax: 114, cap: 9, back: 'mirror' }], ['thighL', 'thighL', [[36, 88, 36, 112, 14]], { ymin: 84, ymax: 114, cap: 9, back: 'mirror' }],
          ['shinR', 'shinR', [[13, 116, 14, 156, 14]], { ymin: 114, cap: 8, back: 'mirror' }], ['shinL', 'shinL', [[36, 116, 32, 156, 14]], { ymin: 114, cap: 8, back: 'mirror' }]],
        ghosts: [['thighR', 16, 78, 17, 108, 11], ['thighL', 33, 78, 32, 108, 11], ['shinR', 18, 112, 19, 138, 9], ['shinL', 31, 112, 30, 138, 9], ['torso', 36, 37, 38, 58, 7]], over: [['armFR', [[10, 62, 28, 63.5, 4.6]]], ['fistR', [[31, 64, 38, 64, 4.6]]], ['palmR', [[10, 20, 10, 21, 1]]]] },
    };
    // sat: the thighs along the bench, the shins down, the hands in the lap. Told in the skeleton's own words (js/pixelfolk75.js)
    const SAT = (an, ph, o) => { const P = an('idle', 0), k = Math.sin(ph * Math.PI * 2); P.legL = { a: 1.44, b: 0.1, k: 1.44, f: 0 }; P.legR = { a: 1.38, b: 0.12, k: 1.32, f: 0 }; P.sway = 0; P.breath = 0; P.shrug = 0; P.headYaw = 0; P.lean = 0.12 + 0.02 * k; P.headPitch = 0.2 + 0.05 * k; P.twC = 0; P.armL = { a: 0.42, b: 0.1, e: 0.72, in: 0.3 }; P.armR = { a: 0.4, b: 0.1, e: 0.78, in: 0.34 }; return Object.assign(P, o || {}); };
    const POSES = {
      y235sit: [2, (an, ph) => SAT(an, ph)],                                                  // and now and then somebody's head goes down a little
      y235look: [1, (an) => SAT(an, 0, { lean: -0.02, headPitch: -0.42, headYaw: 0.12 })],       // "They had put their heads up to look at the chimney"
      y235palm: [1, (an) => SAT(an, 0, { lean: 0.06, headPitch: 0.02, palm: 1, armR: { a: 0.5, b: 0.14, e: 0.6, in: 0.1 } })],   // "palm flat, as they had been taught to do"
      y235lean: [1, (an) => SAT(an, 0, { lean: 0.42, headPitch: -0.2, palm: 1, armR: { a: 0.7, b: 0.12, e: 0.5, in: 0.1 } })],     // "the old man at the end of the near bench leaned forward to him"
      y235ears: [1, (an) => SAT(an, 0, { lean: 0.28, headPitch: 0.32, twC: -0.5, palm: 1, palmX: -0.3, armR: { a: 0.9, b: 0.2, e: 0.3 } })],
    };
    for (const k in POSES) { PIXELFOLK.POSED.set(k, POSES[k][1]); PIXELFOLK.COUNT[k] = POSES[k][0]; }
    const made = new Set();
    // the name its sat pictures are kept under, for a picture of that outline ('' for anybody else's)
    function idOf(name) { const id = 'y235:' + name; if (made.has(id)) return id; const sp = Engine.sprites && Engine.sprites[name]; if (!sp || sp.h !== 160 || !(sp.data instanceof Uint32Array)) return ''; const R = sp.w === 60 ? RIG.M : sp.w === 55 ? RIG.W : null; if (!R) return ''; PAINTFOLK.alias(id, name, R); made.add(id); return id; }
    return { RIG, POSES, idOf, made };
  })();

  // whose picture it is, and how he or she sits: 'y235sit' and the rest, or '' (standing, walking, or somebody else's affair)
  const MOODS = { sit: 'y235sit', look: 'y235look', palm: 'y235palm', lean: 'y235lean', ears: 'y235ears' };
  function moodOf(e) {
    if (!e || e.hidden || e.dead) return ''; if (e._y235s) return MOODS[e._y235s] || '';
    if (e.kind !== 'npc' || typeof e.id !== 'string' || !e.id.startsWith('p60_q_') || !hasG() || G.mapId !== YARD) return ''; const q = byId(e.id); if (!q || M61().away(q.i)) return ''; return MOODS[bench(q)] || '';
  }
  let ids = null; function byId(id) { if (!ids) { const m = M61(); if (!m || !m.FOLK) return null; ids = {}; for (const p of m.FOLK) ids['p60_q_' + p.key] = p; } return ids[id] || null; }
  const D = { T: -1, made: 0, n: 0, drawn: 0 }, pk = new WeakMap();   // a new picture is painted when there is time for it: two a frame, and the first of each at once
  function seat(e) {
    const mv = moodOf(e); if (!mv || !FIG) return null; try { if (GFX.paintfolk === false) return null; } catch (err) { return null; }
    const id = FIG.idOf(e.sprite); if (!id) return null; const c = Engine.cam, T = typeof ANIM !== 'undefined' ? ANIM.T : 0; if (T !== D.T) { D.T = T; D.drawn = D.made; D.made = 0; D.n = 0; } D.n++;
    const o = ((Math.round(-(Math.atan2(c.y - e.y, c.x - e.x) - num(e.facing)) / (PI / 4)) % 8) + 8) % 8, n = PIXELFOLK.COUNT[mv], s7 = num(e.x) * 3.7 + num(e.y) * 1.9, i = n > 1 && !reduced() && Math.sin(T * 0.21 + s7) > 0.72 ? 1 : 0, key = id + '|' + mv + '|' + i + '|' + o;
    let s = PAINTFOLK.cache.get(key); const had = pk.get(e);
    if (!s && had && had.mv === mv && D.made >= 2) s = had.s; if (!s) { if (D.made < 2 || !had) { s = PAINTFOLK.frame(id, mv, i, o); D.made++; } else s = had.s; }
    if (!s) return null; pk.set(e, { mv, s }); return s;
  }
  if (FIG && typeof animDirectionalSprite === 'function') {
    const _d = animDirectionalSprite; animDirectionalSprite = function (e) {
      const r = _d.apply(this, arguments);
      try { const s = e && (e.kind === 'npc' || e._y235s) ? seat(e) : null; if (s) { e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1; return { sprite: MOVES203.engine.sized(e, s), flip: false }; } } catch (err) { warnOnce('picture', err); }
      return r;
    };
  }

  // ================================================================ 2. the words
  // [who, what, a mark for the scene]. who: '' the telling; 'V' the Arbiter, out of the glass; 'K' Kaelen; 'M' the Anchor of Memory
  const L = (who, t, mark) => ({ who, t: S_(t), mark: mark || '' });
  const BOX = [
    L('', 'A long low room under the kiln, cold, dry, smelling of dust and brass polish. The shelves on the north wall are cores: hundreds of them in racks, tagged, in the dark, murmuring faintly to each other like a room of sleepers.', 'box'),
    L('', 'Kaelen has a box open on the table. CONSORTIUM — DAWNING WORKS — RITE OF PURE UNISON — 411/412. At the bottom of it, clipped inside a plain grey folder, four sheets of paper in a small, exact, very beautiful hand.'),
    L('', '"The object of Stage 9 is not extraction ... An Anchor will yield without limit if it believes it has been relieved."', 'read'),
    L('', 'And at the bottom of the third sheet, smaller: "Engineer V. is not to be informed of the object of Stage 9. His calibration is measurably more accurate when he believes the object is extraction."'),
    L('', 'He reads it standing up, with the lamp in his fist, and he reads it twice, and then he sits down on the archive steps.', 'steps'),
    L('', 'He puts the four sheets inside his shirt.', 'shirt'),
  ];
  const CORES = [
    L('', 'The room has been getting louder for some time.', 'cores'),
    L('', 'It is the cores. The whole north wall has come up in pitch, a hundred and forty voices in lilac glass, all saying different things, but saying them at the same rate, the way a crowd in a square falls into step without meaning to.'),
    L('', 'And under them, through the floor, through the stone bed the presses stand on, through the four hundred feet of clay and rock beneath that, the Anchor of Memory is reciting.', 'list'),
    L('', 'This is a voice going through a list: the small pause, the rise, the drop, the next item. Every so often it stops, and goes back, and takes the same passage again from an earlier place, and gets further, and stops, and goes back again.'),
    L('', 'Kaelen goes down on one knee with his glass hand flat on the flagstones, because he cannot help it.', 'kneel'),
    L('M', '"— and the eighth is Decay, and Decay is the rest between, and the rest is not silence but the shape that holds the —"', 'eighth'),
    L('M', '"— no. The eighth. The eighth is —"', 'lost'),
    L('M', '"— begin again. The first is Growth, and Growth is the word more —"', 'again'),
  ];
  const VOICE = [
    L('V', '"You hear them too," says a voice.', 'voice'),
    L('', 'It does not come out of the room. It comes out of his arm.', 'up'),
    L('own', 'Your own arm goes cold to the shoulder, and goes on ringing to itself. It is not your glass anything is speaking through.'),
    L('V', '"Forgive me," says the voice. "There is no gentle way to do this. I have tried several and they are all worse. Sit down before you fall down; your ribs are broken and you have been on your feet since dawn."'),
    L('K', '"Who is this."'),
    L('V', '"You know who this is. You have been reading my handwriting for fifteen days."'),
    L('K', '"Casimir Vaelen," says Kaelen.'),
    L('V', '"Supreme Arbiter, yes, which is a title I have come to find embarrassing. I would much rather you used the name."', 'chair'),
    L('V', '"It is not sorcery, Engineer, it is material. The glass in your arm came out of the same throat as the glass in my chest. Two pieces of the same Spire are not two things. They are one thing in two places, and if one of them is patient and listens for a very long time, it can hear what the other one hears."'),
    L('K', '"How long."'),
    L('V', '"Seven years," says Vaelen. "Since the morning it set around your arm. I have heard every word you have said aloud in an empty room since 412, and I want you to understand at once that I am not proud of that."'),
    L('V', '"And I heard you five nights ago in the hold of that ship, saying the names over a lantern while you wrote them on a beam ... Eight men at the pumps, no names, find them."'),
    L('K', '"Stop."'),
    L('V', '"You are keeping a list. It is the first sensible thing anyone in the Reach has done in a hundred years, and I would like you to know that I have one as well. Mine is longer."'),
    L('K', '"You used me."', 'used'),
    L('V', '"I did."'),
    L('K', '"You wrote that I had a conscience of the ordinary sort and that it was useful if it wasn\'t engaged."'),
    L('V', '"I did. It was accurate, and it was contemptible of me to write it down, and I have thought about that sentence more often than you would believe."'),
    L('V', '"You have spent seven years believing you murdered a god by being careless. You did not. You asked it a question, in a form it could not mistake, because I designed the question and I put the words in your mouth."'),
    L('V', '"But it answered. It was asked whether it might stop, and it said yes, and it said yes immediately, and it was so eager that it did not even wait for the end of the morning."'),
    L('', 'The cores murmur on the north wall. Under the floor, something enormous goes back to the beginning of a list it cannot finish.', 'under'),
    L('V', '"They are in pain. All eight. They were promised relief at the end of ten thousand years, and the ten thousand years ran out in the year your Spire broke, and nobody came. I hear them every hour I am awake. So, now, do you. How long do you think you will last?"'),
    L('K', '"You want me to help you kill them."'),
    L('V', '"I want you to help me let them stop," says Vaelen, "and I would like you to notice that you did not, in fact, ask me what I wanted. You told me."'),
    L('V', '"I am not going to argue with you today ... I only wanted you to hear a voice that is not lying to you, once, before the Church gets to you, because the Church will."'),
    L('K', 'Kaelen says, through his teeth: "Get out of my arm."', 'out'),
  ];
  const DAYS = [
    L('V', '"In a moment." The voice does not change at all. "Two things, and then I will leave you alone for a while."', 'days'),
    L('V', '"First: the Cantor lived. Stage Nine was run and the source survived it, which has never happened ... and the Church has already asked for her back. You will not be able to keep her hidden, and you should stop trying, and you should start thinking about what she is for."'),
    L('V', '"I had nine days\' notice of your coil. You told her about it across her own table, out loud, and one line to the Factor would have stopped you. I spent the nine days deciding not to write it. If she held, I should learn one thing, and if you broke it I should learn another."', 'nine'),
    L('V', 'There is the small creak of a chair. "I am sorry about your father. I had not thought of the purge."', 'chair'),
    L('', 'Kaelen says nothing. A tag has come loose on the rack beside his head and is turning on its string, and he watches it go round.', 'tag'),
    L('V', '"Second." And for the first time something moves under the gentleness, and it is not gentle at all. "You have four sheets of my handwriting inside your shirt. If those reach the High Patriarch or the Consortium\'s seven chairs, they will not read them as I intend them. They will read them as a method."', 'second'),
    L('V', '"Every drill on this continent will have a Rite bolted to it inside a year ... and it will be done badly, by people who do not hear them, for fuel."'),
    L('V', '"I would very much rather that did not happen. You may take that as a warning or as a plea; I find I do not care which, provided you take it."'),
  ];
  const BELL = [
    L('bell', 'Above you, through the kiln floor, the shift-bell begins to ring and does not stop, and a woman starts screaming somewhere at the south end of the building, and Vane\'s voice roars something about the tackle.', 'bell'),
    L('bell', '"That will be your archivist," says Casimir Vaelen. "Go."', 'go'),
    L('men', '"And Engineer — the eight men at the pumps. Whisper-Grove stock, consigned to Oakhaven in the ninth month of 417, which means they will be in the carriage file in the box behind your left shoulder, third shelf, grey spine."', 'men'),
    L('men', '"I told you. I keep a list too."'),
    L('', 'The glass goes quiet.', 'quiet'),
  ];
  const BEATS = [BOX, CORES, VOICE, DAYS, BELL], AL = [].concat(...BEATS.map((b, i) => b.map((l) => Object.assign(l, { beat: i })))), FIRST = BEATS.map((b) => AL.indexOf(b[0]));
  const YL = [
    L('', 'Wet coals make more smoke than dry ones, and it is going up out of the kiln chimney in a great dirty column; but the people on the benches have seen it change, and they have sat down again. There are {n} of them.', 'sat'),
    L('', 'Vane runs out in front of them, black and grey and smoking a little at the cuffs, and he does what nobody who came from Oakhaven would ever have done. He shouts.', 'runs'),
    L('S', '"Get UP! It isn\'t food, there isn\'t any food! They take your NAME out! They sit you on a stool and they — get up, damn you, RUN! RUN!"', 'shout'),
    L('', 'They look at him in horror. It is not for what he said. A woman has clapped her hands over a child\'s ears. All down the two rows the hands are coming up, palm flat, as they had been taught to do and had taught their own, a hand\'s width, a hand\'s width.', 'hands'),
    L('N', '"Softly, sir," says the old man at the end of the near bench, in the Narrow, kindly, as you would to someone who was not from there. "Softly, now. You\'ll have them on us."', 'softly'),
    L('N', 'A clerk has come out from under the canvas with a board on his arm. He is quite young. "It\'s only a drill," he is telling them, going along. "It\'s a fire drill, we have them every quarter. If you\'d all just keep your places."', 'drill'),
    L('one', 'One gets up. She has on the grey apron of the dye-works. She looks at Vane, and at all the hands, and she runs. She goes over the orchard wall with her skirts in her fist, and you can hear her for some way, going through the wet grass.', 'one'),
    L('one', 'The others move up to fill the gap.', 'gap'),
    L('none', 'Nobody gets up.', 'none'),
    L('', 'Vane stands there. His mouth is still open. {N} people sit in front of him on Sable\'s benches with their hands held up, patiently, waiting for him to be quiet.', 'wait'),
  ];
  const TX = {
    kaelen: S_('Kaelen Vance, listening'), rack: S_('Cores in their racks, tagged, in the dark. Hundreds of them. They murmur.'), next: S_('...'), folder: S_('You put the grey folder down on the table in front of him.'), kaelenRead: S_('He has the four sheets out of his shirt again.'),
    vane: S_('Vane'), clerk: S_('A clerk with a board on his arm. He is quite young.'), cart: S_('The hand-cart, and the press on it'),
    jArch: S_('In the archive under the kiln the Supreme Arbiter spoke to Kaelen out of the glass in his own arm. He has heard every word Kaelen has said aloud in an empty room for seven years. He had nine days\' notice of the coil, and spent them deciding not to write one line to the Factor.'),
    jYard: S_('Vane shouted the truth at Sable\'s queue: "They take your name out." They put up their hands, palm flat, and asked him to be softer. One woman in the grey apron of the dye-works ran. The others moved up to fill the gap.'),
    jYard0: S_('Vane shouted the truth at Sable\'s queue: "They take your name out." They put up their hands, palm flat, and asked him to be softer. Nobody got up.'),
    row: S_('{N} on the benches, no names'), rowWhere: S_('the Malting, the queue-yard'),
    // sound captions (Options, Sound captions)
    cCores: S_('[the cores murmur, each at its own pace]'), cRise: S_('[the cores rise in pitch, and fall into step]'), cList: S_('[far below, a voice reciting: a pause, a rise, a drop]'), cLost: S_('[it stops at the eighth]'), cBack: S_('[it goes back, and begins again]'), cArm: S_('[a man\'s voice, quietly, out of the glass]'), cChair: S_('[a chair creaks, inside the arm]'), cBell: S_('[the shift-bell, and it does not stop]'), cQuiet: S_('[the glass is quiet]'),
    cShout: S_('[Vane, shouting]'), cGrass: S_('[somebody running in wet grass, further and further off]'), cNothing: S_('[nothing: forty-seven people keeping quiet]'),
  };
  // how long a line stands before the next: by its length. It stays on the strip a good while after (say), so a slow reader has it still
  const secs = (t) => clamp(1.5 + t.length / 19, 2.4, 14);
  const cap = (n) => n.charAt(0).toUpperCase() + n.slice(1);
  const count = () => { const m = M61(); return m && m.count ? m.count() : 0; }, word = (n) => (M61() ? M61().word(n) : String(n));
  function say(l, over) { const t = (over || l.t).replace('{n}', word(count())).replace('{N}', cap(word(count()))); try { msg(t, l.who === 'V' || l.who === 'M' || l.who === 'S' || l.who === 'N' || l.who === 'K' || l.who === 'men' || l.who === 'bell' ? 'voice y235' : 'y235', (secs(t) * 2 + 6) * 1000); } catch (e) { warnOnce('say', e); } }   // (not the bare word 'voice': js/sync19.js would send that to the guest, whose own page says it)
  function caption(t) {
    try {
      if (typeof ACCESS === 'undefined' || !ACCESS.settings || !ACCESS.settings.cap) return; let b = document.getElementById('ac-captions');
      if (!b) { const g = document.getElementById('game'); if (!g) return; b = document.createElement('div'); b.id = 'ac-captions'; b.setAttribute('role', 'log'); b.setAttribute('aria-live', 'polite'); b.setAttribute('aria-label', 'Sound captions'); g.appendChild(b); }
      const d = document.createElement('div'); d.textContent = t; b.appendChild(d); while (b.children.length > 4) b.removeChild(b.firstChild); setTimeout(() => { if (d.parentNode) d.remove(); }, 5200); S.cap = t;
    } catch (e) { warnOnce('caption', e); }
  }

  // ================================================================ 3. what it sounds like
  // The recitation, as a plain function of its seconds: the item it is at (1 to 8), how far through it (0 to 1), and whether it has lost it. It
  // goes from the first to the eighth and breaks off; is silent; goes back to an earlier place, further back each time, and at last to the first
  const ITEM = 1.55, GAP = 2.3, RUNS = [1, 5, 3, 7, 1, 6];
  function recite(t) { t = Math.max(0, num(t)); let n = 0; for (let k = 0; k < 400; k++) { const from = RUNS[n++ % RUNS.length], len = (8 - from) * ITEM + ITEM * 0.55 + GAP; if (t < len) { const i = Math.min(8, from + Math.floor(t / ITEM)), at = t - (i - from) * ITEM; if (i < 8) return { item: i, u: at / ITEM, lost: false, from }; return at < ITEM * 0.55 ? { item: 8, u: at / ITEM, lost: false, from } : { item: 8, u: 0, lost: true, from }; } t -= len; } return { item: 1, u: 0, lost: false, from: 1 }; }
  // how loud, and how high, a said thing is at u through it: the small pause, the rise, the drop
  const phrase = (u) => (u < 0.16 ? { v: 0, p: 1 } : { v: Math.sin(PI * clamp((u - 0.16) / 0.84, 0, 1)) ** 0.5 * (0.72 + 0.28 * Math.cos((u - 0.16) * 40)), p: u < 0.5 ? 1 + 0.16 * (u - 0.16) / 0.34 : 1.16 - 0.3 * (u - 0.5) / 0.5 });
  // an old man speaking, in syllables: 0 to 1, always the same for the same moment
  const talk = (t) => { const k = Math.floor(t * 4.6), u = t * 4.6 - k, h = Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1; return h < 0.17 ? 0 : Math.sin(PI * clamp(u * 1.08, 0, 1)) * (0.55 + 0.45 * h); };
  const SND = (() => {
    let N = null, last = -1; const A = () => (typeof Audio_ !== 'undefined' && Audio_.ctx && Audio_.sfxBus ? Audio_ : null);
    const osc = (c, type, f, to) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; }, gain = (c, v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    function make() {
      const a = A(); if (!a) return null; const c = a.ctx, bus = gain(c, 1, a.sfxBus), cores = [], base = [196, 223, 247, 262, 294, 311, 349, 233];
      const band = c.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.5; band.connect(bus);
      base.forEach((f, i) => { const g = gain(c, 0.0001, band); cores.push({ g, f, rate: 1.7 + 0.37 * ((i * 5) % 8), o: osc(c, i % 2 ? 'triangle' : 'sine', f, g), o2: osc(c, 'sine', f * 2.76, gain(c, 0.16, g)), ph: i * 0.37 }); });
      const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 300; low.connect(bus); const mg = gain(c, 0.0001, low), mem = { g: mg, a: osc(c, 'sawtooth', 61.7, mg), b: osc(c, 'sine', 92.6, mg), c: osc(c, 'sine', 30.9, gain(c, 0.7, mg)) };
      const vg = gain(c, 0.0001, bus), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.frequency.value = 480; f1.Q.value = 3; f2.frequency.value = 1350; f2.Q.value = 5; f1.connect(vg); f2.connect(gain(c, 0.5, vg));
      const src = gain(c, 1, f1); src.connect(f2); const v = { g: vg, o: osc(c, 'sawtooth', 108, src), ring: osc(c, 'sine', 528, gain(c, 0.055, vg)), f1 };
      return { a, c, bus, cores, mem, v };
    }
    // each level is a lease of a third of a second: whatever stops asking (a card, a menu, a door, the end) the sound goes down by itself
    const set = (g, v, t, k) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(Math.max(0.0001, v), t, k || 0.03); g.gain.setTargetAtTime(0.0001, t + 0.34, 0.12); };
    // rise 0 to 1; mem: recite()'s answer or null; said 0 to 1: the voice in the glass
    function play(t, rise, mem, said, loud) {
      const a = A(); if (!a || a.muted) return; if (N && N.c !== a.ctx) N = null; const now = a.ctx.currentTime; if (now - last < 0.033 && now >= last) return; last = now; if (!N) N = make(); if (!N) return;
      const e = rise * rise * (3 - 2 * rise);
      N.cores.forEach((q, i) => { const own = Math.max(0, Math.sin((t * q.rate + q.ph) * PI * 2 * 0.5)) ** 0.7, all = Math.max(0, Math.sin(t * 2.4 * PI * 2 * 0.5 + 0.12 * Math.sin(i * 2.3))) ** 0.7, v = own * (1 - e) + all * e; set(q.g, (0.006 + 0.011 * e) * (0.25 + 0.75 * v) * (loud == null ? 1 : loud), now); const f = q.f * (1 + 0.62 * e) * (1 + 0.025 * Math.sin(t * q.rate * 2.1 + i)); q.o.frequency.setTargetAtTime(f, now, 0.08); q.o2.frequency.setTargetAtTime(f * 2.76, now, 0.08); });
      const p = mem && !mem.lost ? phrase(mem.u) : { v: 0, p: 1 }; set(N.mem.g, 0.2 * p.v * (mem && mem.item === 8 ? 0.8 : 1), now, 0.05); const step = mem ? 1 + 0.045 * ((mem.item * 3) % 5) : 1; N.mem.a.frequency.setTargetAtTime(61.7 * p.p * step, now, 0.05); N.mem.b.frequency.setTargetAtTime(92.6 * p.p * step, now, 0.05);
      set(N.v.g, 0.11 * said, now, 0.02); N.v.o.frequency.setTargetAtTime(104 + 14 * Math.sin(t * 1.7) + 9 * said, now, 0.05); N.v.f1.frequency.setTargetAtTime(420 + 260 * Math.abs(Math.sin(t * 5.3)), now, 0.04);
    }
    function off() { if (!N) return; const n = N; N = null; try { n.bus.gain.setTargetAtTime(0.0001, n.c.currentTime, 0.2); setTimeout(() => { try { for (const q of n.cores) { q.o.stop(); q.o2.stop(); } for (const k of ['a', 'b', 'c']) n.mem[k].stop(); n.v.o.stop(); n.v.ring.stop(); n.bus.disconnect(); } catch (e) { /* gone */ } }, 1500); } catch (e) { warnOnce('sound off', e); } }
    // somebody running away through wet grass: each step a little less of her
    function steps(k) { const a = A(); if (!a || a.muted) return; try { const g = a.ctx.createGain(); g.gain.value = k; g.connect(a.sfxBus); a.withRoute(g, () => a.sfx.step('grass')); setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone */ } }, 1200); } catch (e) { warnOnce('steps', e); } }
    return { play, off, steps, get on() { return !!N; } };
  })();
  const sfx = (k, ...a) => { try { if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx[k]) Audio_.sfx[k](...a); } catch (e) { warnOnce('sfx', e); } };

  // ================================================================ 4. the archive
  // S: what is playing on this page. what 'a' the archive, 'y' the yard; i the line; t seconds in it; T seconds in all; m seconds since the list began
  const S = { what: '', i: -1, t: 0, T: 0, m: -1, rise: 0, said: 0, ear: 0, cap: '', bell: 0, end: 0 };
  const AT = { table: [15.0, 18.75], steps: [13.5, 20.45], floor: [13.7, 19.2], shelf: [17.95, 17.55], box: [18.05, 18.15] };
  const inArchive = (c) => c.y > 15.95 && c.y < 21 && c.x > 10 && c.x < 20;
  const heard = () => !!F().y235_v;
  // it is due at its stage; or in a game where the press had gone before this was here and nobody has yet been told where the eight are
  const dueA = () => !heard() && (stage() === 2 || (stage() >= 11 && (!(Number(F().p58) | 0) || (Number(F().t235) | 0) > 0)));
  const mark = (list, k) => list.findIndex((l) => l.mark === k);
  const skip = (l) => (l.who === 'own' && !G.player.glassed) || (l.who === 'men' && (Number(F().p58) | 0) >= 1 && S.men !== 1) || (l.who === 'bell' && stage() !== 2) || (l.who === 'one' && S.dyer === 0) || (l.who === 'none' && S.dyer !== 0);
  let kael = null, mate = null;
  const mine = (k) => (hasG() ? G.map.entities.find((e) => e && e._y235 === k) || null : null);
  function add(k, e) { const o = Object.assign({ kind: 'deco', facing: 0, scale: 1, solid: false, radius: 0.25, nopick: true, transient: true, _decor: true }, e, { _y235: k }); G.map.entities.push(o); return o; }
  function drop(k) { for (let i = G.map.entities.length - 1; i >= 0; i--) { const e = G.map.entities[i]; if (e && (k ? e._y235 === k : e._y235)) G.map.entities.splice(i, 1); } }
  const move = (e, x, y, v, dt) => { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy), s = v * dt; if (d <= s || d < 0.01) { e.x = x; e.y = y; return true; } e.x += dx / d * s; e.y += dy / d * s; e.facing = Math.atan2(dy, dx); return false; };
  // the racks on the north wall, and the light that is in them
  function rackPaint() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || (Engine.sprites && Engine.sprites.y235_rack)) return; const w = 64, h = 88, d = new Uint32Array(w * h), em = new Uint8Array(w * h), px = (x, y, r, g, b, e) => { if (x >= 0 && y >= 0 && x < w && y < h) { d[y * w + x] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; em[y * w + x] = e ? 1 : 0; } };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const post = x < 3 || x > w - 4, shelf = y % 14 > 11 || y < 2, n = (x * 7 + y * 13) % 5; if (post || shelf) px(x, y, 58 + n * 2 - (y % 14 === 13 ? 16 : 0), 44 + n * 2 - (y % 14 === 13 ? 14 : 0), 32 + n); else px(x, y, 16 + n, 14 + n, 18 + n); }
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { const x0 = 5 + c * 6 + (r * 3 + c) % 2, y0 = 4 + r * 14, q = (r * 5 + c * 3) % 4; if (q === 3 && (r + c) % 3 === 0) continue; for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) { const lit = x === 1 ? 1 : 0.72, k = (0.74 + 0.08 * q) * lit * (y < 1 ? 0.6 : 1); px(x0 + x, y0 + y, 176 * k | 0, 142 * k | 0, 232 * k | 0, 1); } px(x0 + 3, y0 + 5, 168, 154, 120); px(x0 + 3, y0 + 6, 150, 136, 104); }
    Engine.addSprite('y235_rack', { w, h, data: d, emit: em, _mask: em, hs: 0.86, cx: 0.5, dy: 0 });
  }
  function racks() {
    if (!hasG() || G.mapId !== ARCH || G.map.entities.some((e) => e && e._y235r)) return; rackPaint(); if (!Engine.sprites.y235_rack) return;
    [10.4, 11.05, 11.7, 12.35, 13.0, 13.65, 14.3, 16.0, 16.65, 17.3, 17.95, 18.6, 19.25].forEach((x, i) => G.map.entities.push(Object.assign({ kind: 'deco', sprite: 'y235_rack', x, y: 16.14, facing: PI / 2, scale: 1, solid: false, radius: 0.1, transient: true, _decor: true, _y235r: true, label: TX.rack }, i % 3 === 1 ? { glow: 0.1, lightCol: [26, 18, 46], _y235g: true } : null)));
  }
  function rackLight(k) { if (!hasG() || G.mapId !== ARCH) return; const g = Math.round((0.1 + 0.3 * k) * 25) / 25; for (const e of G.map.entities) if (e && e._y235g && e.glow !== g) e.glow = g; }
  function setKaelen(l, again) {   // where he is and what he is about at a line, whoever asks (the guest's page as well)
    const i = AL.indexOf(l), is = (k) => i >= mark(AL, k), p = P9(); let at = AT.table, keep = '', face = PI / 2, run = 1.5;
    if (is('steps')) { at = AT.steps; keep = 'sit'; face = -PI / 2; } if (is('kneel')) { at = AT.floor; keep = 'kneel'; face = -PI / 2; } if (is('up')) { at = AT.shelf; keep = 'hum'; face = PI; run = 3.2; } if (is('quiet')) { at = AT.box; keep = ''; face = -0.1; run = 2; }
    if (again && kael) { kael.x = at[0]; kael.y = at[1]; }
    return { at, keep, face, run, p };
  }
  function kaelenHere(dt, l) {
    if (!kael || !G.map.entities.includes(kael)) { kael = mine('kaelen'); if (!kael) { kael = add('kaelen', { sprite: 'kaelen', x: AT.table[0], y: AT.table[1], facing: PI / 2, use: 'y235_next', label: TX.kaelen, nopick: false }); setKaelen(l, true); } }
    const K = setKaelen(l); const there = move(kael, K.at[0], K.at[1], K.run, dt); if (there) kael.facing = K.face; pose(kael, there ? K.keep : '', S.said);
  }
  const last = new WeakMap();
  function pose(e, keep, said) { const p = P9(); if (!p || !e) return; if (last.get(e) !== keep) { p.keep(e, keep || null); last.set(e, keep); } if (S.what === 'a') p.light(e, S.i >= mark(AL, 'voice') && S.i < mark(AL, 'quiet') ? 0.3 + 0.6 * said : S.i >= mark(AL, 'cores') ? 0.35 + 0.3 * S.rise : null, 0, 0); }
  // a line is reached: said, captioned, and what comes with it
  function reach(l, host) {
    const cp = { box: TX.cCores, cores: TX.cRise, list: TX.cList, lost: TX.cLost, again: TX.cBack, voice: TX.cArm, chair: TX.cChair, bell: TX.cBell, quiet: TX.cQuiet, shout: TX.cShout, one: TX.cGrass }[l.mark]; if (cp) caption(cp);
    say(l); if (l.mark === 'list') S.m = 0; if (l.mark === 'chair') sfx('creak'); if (l.mark === 'one') S.ear = 1e-6; if (l.mark === 'wait') caption(TX.cNothing.replace('forty-seven', word(count())));
    if (!host) return; const f = F();
    if (l.mark === 'read') readFolder(); if (l.mark === 'men') { S.men = 1; try { PUMPS58.voice(); } catch (e) { warnOnce('pumps', e); } }
  }
  // the page: he finds it, reads it, and it goes into his shirt. Whoever has it by then gives it up here; nobody hands it to him afterwards
  function readFolder() {
    const f = F(); if (f.folder_read) return; f.folder_read = 1;
    try { if (G.has('folder')) { G.take('folder'); say({ who: '', t: TX.folder }); } else if (f.folder_given) say({ who: '', t: TX.kaelenRead }); for (let i = G.map.entities.length - 1; i >= 0; i--) { const e = G.map.entities[i]; if (e && e.kind === 'item' && e.item === 'folder') { e.dead = true; e.hidden = true; } } } catch (e) { warnOnce('folder', e); }
    if (!f.folder_decided) { f.folder_decided = true; try { questXp(40); } catch (e) { /* none */ } }
  }
  function next(list, host) { do { S.i++; } while (S.i < list.length && skip(list[S.i])); S.t = 0; if (S.i < list.length) reach(list[S.i], host); return S.i < list.length; }
  function beginA() {
    const f = F(), b = clamp(Number(f.t235) | 0, 0, BEATS.length); S.what = 'a'; S.t = 0; S.T = 0; S.m = b > 2 ? 0 : -1; S.rise = b > 1 ? 1 : 0; S.men = 0; S.bell = 0; S.i = (b ? FIRST[b - 1] : 0) - 1; kael = null; drop('kaelen');
    try { const c = G.party && G.party.id === 'kaelen' && G.map.entities.find((e) => e && e.companion && e.sprite === 'kaelen'); if (c && !c.hidden) { c.hidden = true; mate = c; } } catch (e) { warnOnce('mate', e); }
    next(AL, true); try { for (const t of G.map.triggers || []) if (t && t.id === 'chorister_floor') t.done = true; } catch (e) { /* the page says it here */ }
  }
  function stopA() { S.what = ''; S.i = -1; S.said = 0; SND.off(); if (mate) { mate.hidden = false; mate = null; } }
  function endA() {
    const f = F(); f.y235_v = 1; f.t235 = 0; try { journal('main', TX.jArch); } catch (e) { /* none */ } try { PUMPS58.voice(); if (stage() === 2 || stage() >= 11) { if (PUMPS58.taken()) say({ who: '', t: PUMPS58.TX.his }); } } catch (e) { warnOnce('taken', e); }
    if (kael) S.end = 6; const up = stage() === 2; stopA(); if (up) go('smoke');
  }
  function sound(dt, l) {   // both pages: what this moment sounds and shines like
    S.T += dt; if (S.m >= 0) S.m += dt; const want = S.i >= mark(AL, 'cores') ? 1 : 0; S.rise = clamp(S.rise + (want ? dt / 14 : -dt / 5), 0, 1);
    const w = l && (l.who === 'V' || l.who === 'men' || (l.who === 'bell' && l.mark === 'go')); S.said = w && S.t < secs(l.t) - 1.2 ? talk(S.t) : 0; const quiet = l && l.mark === 'quiet';
    SND.play(S.T, S.rise, S.m >= 0 ? recite(S.m) : null, S.said, quiet ? 0.5 : w ? 0.45 : 1); rackLight(S.rise);
    if (S.i >= mark(AL, 'bell') && stage() === 2) { S.bell -= dt; if (S.bell <= 0) { S.bell = 2.2; sfx('bell'); } }
  }
  function tickA(dt) {
    if (S.what !== 'a') beginA(); let l = AL[S.i]; if (!l) { endA(); return; } const f = F(); f.t235 = l.beat + 1;
    S.t += dt; if (S.t >= secs(l.t) || S.skip) { S.skip = false; if (!next(AL, true)) { endA(); return; } l = AL[S.i]; }
    kaelenHere(dt, l); sound(dt, l);
  }

  // ================================================================ 5. the yard
  const DOOR = [26.2, 14.4], VANE = [[25.3, 13.8], [24.75, 12.0], [24.85, 9.55]], FALL = 0.42;
  // how each on the benches sits at this moment. By the stage and the scene, never by a clock of its own
  function bench(q) {
    const s = stage(), y = Number(F().y235) | 0;
    if (S.what === 'y') { const k = S.i, at = (m) => k >= mark(YL, m); if (at('hands')) { if (q.key === 'old' && at('softly')) return 'lean'; if (q.i === earsOf()) return 'ears'; const wait = (q.slot * 7 % 23) * 0.16; if (k === mark(YL, 'hands') && S.t < wait) return 'look'; return q.g === 'c' ? 'sit' : 'palm'; } return at('shout') ? 'look' : 'sit'; }
    if (s === 10 && y < 3) return 'sit'; if (s === 10) return q.g === 'c' ? 'sit' : 'palm'; if (y >= 2 || s >= 7) return 'sit';
    if (s >= 4 && s <= 6 && (q.slot === 6 || q.slot === 13 || q.slot === 20)) return 'up';   // "Two or three were on their feet"
    return s >= 3 && s <= 6 ? 'look' : 'sit';
  }
  let ears = null; function earsOf() { if (ears == null) { ears = -1; const f = M61().FOLK, by = {}; for (const p of f) by[p.slot] = p; for (const p of f) if (p.g === 'c') { const n = [by[p.slot + 2], by[p.slot - 2]].find((x) => x && x.g === 'w' && x.key !== 'dyer'); if (n) { ears = n.i; break; } } } return ears; }
  // the hands are down when he has done: they were only waiting for him to be quiet
  const people = () => G.map.entities.filter((e) => e && e.kind === 'npc' && typeof e.id === 'string' && e.id.startsWith('p60_q_') && byId(e.id));
  const told235 = () => (Number(F().y235) | 0) >= 3;   // (down between the two rows, past all of them, and over the wall)
  // the shelter's benches, end to end: the map's own have gaps between them, and these stand in the gaps
  function benches() { if (!hasG() || G.mapId !== YARD || G.map.entities.some((e) => e && e._y235b)) return; for (let x = 12.3; x < 24.4; x += 2) for (const y of [7.85, 11.05]) G.map.entities.push({ kind: 'deco', sprite: 'p9p_pew', x, y, facing: 0, scale: 0.7, solid: false, radius: 0.1, transient: true, _decor: true, _y235b: true, use: 'p61_look', label: M61().TX.bench, p61Look: M61().TX.benchLook }); }
  function settle(dt) {   // where they sit (the others move up), and how high: a child is lifted to the bench
    const m = M61(); if (!m) return; const v = dt > 0 ? FALL * dt : 9;
    for (const e of people()) { const q = byId(e.id); if (m.away(q.i)) { if (q.key === 'dyer' && e._leaving) { e._fast = 2.7; if (!e._y235run && !e.hidden && told235()) { e._y235run = true; e._path = [[e.x - 0.3, 9.1], [11, 9.3], [1.6, 7.6]]; } } continue; } const [x, y] = m.seatNow(q.i), dx = x - e.x; e.x = Math.abs(dx) <= v ? x : e.x + Math.sign(dx) * v; e.y = y; e.yOff = bench(q) !== 'up' && q.g === 'c' ? -0.1 : 0; const vane = S.what === 'y' && S.i >= mark(YL, 'shout'); e.facing = y < 9.4 ? PI / 2 - (vane ? 0.75 : 0.45) : -PI / 2 + (vane ? 0.75 : 0.45); }
  }
  // the smoke out of the kiln's own chimney
  let puff = 0, pn = 0; function smoke(dt) {
    const s = stage(); if (s < 3 || G.mapId !== YARD || typeof FIRESMOKE === 'undefined' || !FIRESMOKE.spawn || (typeof GFX !== 'undefined' && !GFX.smoke)) return; if (s === 11 && !mine('vane')) return;   // (afterwards only until you have left them)
    const wet = s >= 6; puff += dt * (reduced() ? 2.5 : wet ? 8 : 4.5); while (puff >= 1) { puff--; pn++; const a = pn * 2.39996, r = 0.05 + 0.07 * ((pn * 7) % 5) / 5; try { FIRESMOKE.spawn(0, 28.6 + Math.cos(a) * r, 15.6 + Math.sin(a) * r, 4.25, 0.03 * Math.cos(a), 0.03 * Math.sin(a), (wet ? 0.62 : 0.8) + 0.03 * (pn % 5), wet ? 6 : 4.5, 0.14, (wet ? 0.95 : 0.6) + 0.05 * (pn % 4), wet ? 0.92 : 0.6, 0, 9); } catch (e) { warnOnce('smoke', e); return; } }
  }
  // who has come out of the freight door. Pictures from js/figs235.js where there are any
  function person(k, who, sprite, x, y, face, keep) { let e = mine(k); if (e) return e; const f = F235(); try { if (f) { e = f.make(who, x, y, { facing: face }); if (e) { e._y235 = k; e.transient = true; G.map.entities.push(e); } } } catch (err) { warnOnce('make ' + who, err); e = null; } if (!e) e = add(k, { sprite, x, y, facing: face, paintfolk: true }); act(e, keep); return e; }
  function act(e, keep) { if (!e || !keep || last.get(e) === keep) return; last.set(e, keep); try { const f = F235(); if (f && f.keep && e._f235) f.keep(e, keep); else if (P9() && P9().is(e)) P9().keep(e, keep); } catch (err) { warnOnce('keep', err); } }
  function vanePaint() { try { const n = 'y235_vane', s = Engine.sprites.vane; if (Engine.sprites[n] || !s || !(s.data instanceof Uint32Array)) return; const d = new Uint32Array(s.data.length); for (let i = 0; i < d.length; i++) { const c = s.data[i]; if (!(c >>> 24)) continue; const r = c & 255, g = c >>> 8 & 255, b = c >>> 16 & 255, l = r * 0.3 + g * 0.59 + b * 0.11, n1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, k = 0.5 + 0.12 * n1, m = 0.55; d[i] = ((c & 0xff000000) | ((b * (1 - m) + l * 1.02 * m) * k | 0) << 16 | ((g * (1 - m) + l * m) * k | 0) << 8 | ((r * (1 - m) + l * m) * k | 0)) >>> 0; } Engine.addSprite(n, Object.assign({}, s, { data: d })); } catch (e) { warnOnce('soot', e); } }
  function party() {
    vanePaint(); const v = person('vane', 'vane', Engine.sprites && Engine.sprites.y235_vane ? 'y235_vane' : 'vane', DOOR[0], DOOR[1], PI, ''); v.label = TX.vane;
    person('kaelen', 'kaelen', 'kaelen', 26.35, 14.95, PI, 'carry'); person('mags', 'mags', 'mags', 26.45, 13.35, PI, 'door'); person('sable', 'sable', 'sable', 25.7, 15.0, PI + 0.5, ''); person('tobiah', 'tobiah', 'tobiah', 25.1, 15.55, PI, 'hands');
    if (!mine('cart')) { add('cart', { sprite: 'p60_cart', x: 24.55, y: 15.35, scale: 1, solid: true, radius: 0.35, label: TX.cart, nopick: false }); add('press', { sprite: 'press', x: 24.55, y: 15.37, scale: 0.5, yOff: -0.34 }); }
    return v;
  }
  function beginY() {
    S.what = 'y'; S.i = -1; S.t = 0; S.T = 0; S.ear = 0; S.dyer = (Number(F().p61_told) | 0) & 2 ? 0 : 1; drop(); party(); if ((Number(F().y235) | 0) >= 3) S.i = mark(YL, 'wait') - 1; next(YL, true);   // (taken up again after she has run: only the end of it)
  }
  function vaneNow(dt) {   // he runs out in front of them
    const v = mine('vane'); if (!v) return; const r = mark(YL, 'runs'); if (S.i < r) return; if (v._w == null) v._w = 0;
    if (v._w < VANE.length) { if (move(v, VANE[v._w][0], VANE[v._w][1], 3.4, dt)) v._w++; if (v._w >= VANE.length) v.facing = PI; }
    if (v._w >= VANE.length) act(v, S.i === mark(YL, 'shout') ? 'shout' : 'look');
    const c = mine('clerk') || (S.i >= mark(YL, 'drill') ? add('clerk', { sprite: Engine.sprites && Engine.sprites.p61_clerk ? 'p61_clerk' : 'townsman', x: 12.4, y: 9.45, scale: 0.95, facing: 0, label: TX.clerk, paintfolk: true }) : null); if (c) move(c, 21.6, 9.45, 0.95, dt);
  }
  function tickY(dt) {
    if (S.what !== 'y') beginY(); let l = YL[S.i]; if (!l) { endY(); return; } S.t += dt; S.T += dt;
    const long = l.mark === 'wait' ? 6 : l.mark === 'gap' ? 2 : 0;
    if (S.t >= secs(l.t) + long) { if (l.mark === 'shout') F().y235 = Math.max(2, Number(F().y235) | 0); if (!next(YL, true)) { endY(); return; } l = YL[S.i]; if (l.mark === 'one') F().y235 = 3; }
    vaneNow(dt); run(dt);
  }
  let stepT = 0; function run(dt) { if (!(S.ear > 0)) return; S.ear += dt; stepT -= dt; if (stepT <= 0 && S.ear < 9) { stepT = 0.27; SND.steps(Math.max(0.03, 0.9 * Math.exp(-S.ear / 3))); } if (S.ear >= 9) S.ear = 0; }
  function ledger() { const n = count(), name = TX.row.replace('{N}', cap(word(n))); try { if (n > 0 && !(G.ledger || []).some((r) => r && r.where === TX.rowWhere)) G.ledger.push({ name, where: TX.rowWhere, day: G.day }); } catch (e) { warnOnce('ledger', e); } }
  function endY() { const f = F(), ran = S.dyer === 1; f.y235 = 3; ledger(); try { journal('main', ran ? TX.jYard : TX.jYard0); } catch (e) { /* none */ } S.what = ''; S.i = -1; const v = mine('vane'); if (v) act(v, 'look'); go('done'); }

  // the end of the queue as the freight door shows it (js/kiln235.js): two short rows, eight people, not yet put down anywhere
  function lastBenches(x, y, dir) { const f = M61() ? M61().FOLK.slice(-8) : [], c = Math.cos(num(dir)), s = Math.sin(num(dir)); return f.map((p, i) => { const a = (i >> 1) * PITCH_, b = i & 1 ? 1.35 : -1.35; return { kind: 'deco', sprite: p.sprite, x: x + c * a - s * b, y: y + s * a + c * b, facing: num(dir) + (i & 1 ? -PI / 2 : PI / 2), scale: p.scale || 1, solid: false, radius: 0.2, nopick: true, transient: true, _decor: true, _y235s: 'sit', _y235n: i }; }); }
  const PITCH_ = 0.5, mood = (list, m) => { for (const e of list || []) if (e) e._y235s = m === 'up' ? (e._y235n === 1 || e._y235n === 4 || e._y235n === 6 ? 'up' : 'look') : m; };

  // ================================================================ 6. the two pages
  // the host plays; `far` is what he has told the guest: [which, line, tenths of a second in it, tenths into the list, may skip marks]
  let far = null, was = '';
  const told = () => (S.what ? [S.what === 'a' ? 1 : 2, S.i, Math.round(S.t * 10), Math.round(S.m * 10), S.dyer | 0] : undefined);
  const hear = (v) => { far = Array.isArray(v) && v.length === 5 && v.every(Number.isFinite) && (v[0] === 1 ? v[1] < AL.length : v[0] === 2 && v[1] < YL.length) && v[1] >= 0 ? v : null; };
  function mirror(dt) {
    const what = !far ? '' : far[0] === 1 && G.mapId === ARCH ? 'a' : far[0] === 2 && G.mapId === YARD ? 'y' : '';
    if (!what) { if (S.what) { S.what = ''; S.i = -1; S.said = 0; SND.off(); } return; } const list = what === 'a' ? AL : YL, t = far[2] / 10;
    if (S.what !== what) { S.what = what; S.i = -1; S.t = 0; S.T = 0; S.m = far[3] / 10; S.rise = far[1] >= mark(AL, 'voice') ? 1 : 0; S.ear = 0; was = ''; } S.dyer = far[4];
    if (S.i !== far[1]) { S.i = far[1]; S.t = t; reach(list[S.i], false); } else S.t = Math.abs(S.t + dt - t) > 0.6 ? t : S.t + dt; if (far[3] >= 0 && Math.abs(S.m - far[3] / 10) > 0.6) S.m = far[3] / 10;
    if (what === 'a') { const l = list[S.i]; sound(dt, l); const k = near('kaelen', AT.floor, 6), K = setKaelen(l); if (k) pose(k, Math.hypot(k.x - K.at[0], k.y - K.at[1]) < 0.15 ? K.keep : '', S.said); }
    else { run(dt); const v = near('vane', VANE[2], 8) || near('y235_vane', VANE[2], 8); if (v) act(v, S.i === mark(YL, 'shout') ? 'shout' : ''); const k = near('kaelen', DOOR, 3); if (k) pose(k, 'carry', 0); }
  }
  const near = (sprite, at, d) => { let b = null; for (const e of G.map.entities) if (e && e.kind !== 'npc' && e.sprite === sprite && !e.hidden) { const q = Math.hypot(e.x - at[0], e.y - at[1]); if (q < d) { d = q; b = e; } } return b; };

  function tick(dt) {
    if (!hasG() || G.state !== 'play') return; dt = clamp(num(dt), 0, 0.1); if (G.mapId === YARD) { smoke(dt); }
    if (guest()) { mirror(dt); if (G.mapId === YARD) settle(dt); return; }
    if (G.mapId === ARCH && dueA() && inArchive(Engine.cam) && !G.dead) tickA(dt);
    else if (S.what === 'a') stopA();
    if (stage() === 2 && heard()) go('smoke');
    if (S.end > 0 && kael && G.mapId === ARCH) { S.end -= dt; const e = kael; if (S.end < 4) { if (move(e, e.x > 13.6 ? 13.5 : e.x, 20.3, 3, dt) || S.end <= 0) { drop('kaelen'); kael = null; S.end = 0; } } else pose(e, '', 0); }
    if (G.mapId === YARD) { if (stage() === 10 && !G.dead) tickY(dt); else if (S.what === 'y') { S.what = ''; S.i = -1; } settle(dt); }
  }
  // no music in the yard on that day, from the smoke on, nor in the archive while it is speaking
  const hushed = () => { try { if (!hasG()) return false; const s = stage(); return (G.mapId === YARD && s >= 3 && ((Number(F().r235) | 0) > 0 || S.what === 'y')) || S.what === 'a'; } catch (e) { return false; } };
  function onLoad() { if (!hasG()) return; kael = null; mate = null; S.end = 0; if (S.what) { S.what = ''; S.i = -1; S.said = 0; SND.off(); } far = null; if (G.mapId === ARCH) racks(); if (G.mapId === YARD) { vanePaint(); benches(); settle(0); } }
  function wire() {
    if (typeof update === 'function') { const _u = update; update = function (dt) { const on = typeof G !== 'undefined' && G.state === 'play', r = _u.apply(this, arguments); if (on) try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { if (e && e.use === 'y235_next') { if (S.what === 'a' && !guest() && S.t > 0.4) S.skip = true; return undefined; } return _ud.apply(this, arguments); }; }
    for (const fn of ['loadMap', 'restoreGame']) { if (typeof window[fn] !== 'function') continue; const _f = window[fn]; window[fn] = function () { const r = _f.apply(this, arguments); try { onLoad(); } catch (e) { warnOnce('load', e); } return r; }; }
    try { const m = Audio_.music, _r = m.request; m.request = function (id, vol, rate) { return hushed() ? _r.call(this, null) : _r.apply(this, arguments); }; } catch (e) { warnOnce('music', e); }
    try { if (typeof SYNC19 !== 'undefined' && SYNC19 && SYNC19.extend) SYNC19.extend('s235d', { host: told, guest: hear }); } catch (e) { warnOnce('sync', e); }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  const arm = () => ({ lit: S.what === 'a' ? 0.3 + 0.6 * S.said : null, green: 0, speaking: S.said > 0 });
  return { FIG, S, AL, YL, BEATS, TX, TEXTS, AT, arm, recite, phrase, talk, secs, count, bench, earsOf, moodOf, seat, stats: () => ({ made: D.drawn, seen: D.n }), lastBenches, mood, dueA, hushed, tick, told, hear, SND, people };
})();
if (typeof window !== 'undefined') window.YARD235 = YARD235;
