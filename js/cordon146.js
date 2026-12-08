// cordon146 — Phase 146d: a Cordon checkpoint on the road out of the Grove, Cordon-Captain Reyes met, his report on
// the hut's table (7 Dec 2026; the owner: "lets go with His report is on the table and cordon captain Reyes is met. so
// long as that does not affect anything negatively").
//
// Canon (Vol II, Whisper-Grove; Vol I §IV and the Hollows):
//   The Cordon: "Synod containment. 'Restorative administration.' Four checkpoints, no one admitted, no one leaving
//   because no one thinks to." Cordon-Captain Reyes (m, 40s, Synod) "Commands containment. Rotates his troops every three
//   weeks because longer and they stop eating. Files honest reports. They are not read." Scene hook: "Reyes offers the
//   party his unread reports. All three years of them." The Synod field manual on the Hollows: "do not establish eye
//   contact; do not respond to looping speech; withdraw." The Synod's colours: iron-grey and bronze (Book Two).
// Invented [PROPOSED]: which checkpoint (left unnamed: Phase 89's "north is Reyes's" was never ruled), the road through
// the trees south of the Kestrel's landing, the barrier, the hut, the brazier, the mess table, the tally-board of
// rotations, the four troopers and their lines, Reyes's words beyond the canon, the report's text, Trooper Hale.
//
// Not hostile, and nothing can go wrong here: no foes (danger 0), nobody raises an alarm, nothing is taken or locked.
// Reading the report and meeting Reyes only write the logbook and two small flags. The barrier holds; the road south is
// not a way out.
//
// Seams: buildAllMaps (two maps, built with Math.random held to a seed), useDeco (the things you read), talk (meeting
// Reyes), loadMap (flags checked, the troopers' coats painted when the townsfolk's pictures exist). NPCS.p146_reyes is
// his dialogue.
'use strict';
const CORDON146 = (() => {
  const GROVE = 'whispergrove', ROAD = 'p146_cordon', HUT = 'p146_hut';
  const GATE = [20, 47];                       // the Court's south edge, west of the Kestrel's landing
  const RW = 28, RH = 40, HW = 7, HH = 6;
  const BAR = 27;                              // the barrier's row
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('cordon146: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const F = () => G.flags;
  const int = (k) => (hasG() ? Number(F()[k]) | 0 : 0);

  // ---------------------------------------------------------------- text (French: tools/i18n/p146-cordon.tsv)
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    road: S('The Cordon, on the road out'),
    hut: S('The guard-hut'),
    toCordon: S('South, the road out of the Grove'),
    toCourt: S('North, back to the Sunken Court'),
    toHut: S('The guard-hut'),
    outHut: S('Out to the road'),
    south: S('The road goes on south under the trees, out of the Woods. The barrier is down between you and it.'),
    barrier: S('The barrier is down, and chained to its post. Painted along the pole, iron-grey on bronze: RESTORATIVE ADMINISTRATION. NO ADMITTANCE. On the other side the road goes on into the trees.'),
    rota: S('A board on the hut wall, ruled in columns: the rotations, three weeks each, since 416. It has been planed down twice and begun again. Under each column, four names in the same hand, and one more mark against each name: ate on the last day, or did not.'),
    rotaAgain: S('The board of rotations. Most of the last marks say: did not.'),
    mess: S('A trestle under a canvas. Four bowls of porridge gone cold and skinned over, a spoon standing up in one. Nobody has touched them since the morning.'),
    brazier: S('A brazier, burning. The troopers stand round it with their backs to the Grove.'),
    trooper: [
      S('A Synod trooper in iron-grey, at the barrier. He looks at the pole, then at the trees, then at the pole. The manual says not to look. He does not look at you either.'),
      S('A trooper with a bronze button missing. She is holding her hands to the brazier. When you speak she says, to the fire, "Captain\'s by the hut," and nothing else.'),
      S('A trooper sitting on an upturned crate, counting days on his fingers. He gets to nineteen and starts again.'),
      S('A trooper at the barrier, very young. He keeps his eyes on the road south, the way out, as if someone might come up it. Nobody does.'),
    ],
    hollowName: S('A Hollow at the barrier'),
    reyesName: S('Cordon-Captain Reyes'),
    polite: S('Reyes. Cordon-Captain. You came up from the Grove side. Nobody comes from the Grove side. I won\'t ask how; I would have to write it down.'),
    normal: S('You came from the Grove side. Nobody does. Reyes. I command the road.'),
    blunt: S('From the Grove side. Well. You are not on my list, and I am not going to put you on it.'),
    tCordon: S('The Cordon'), aCordon: S('Four checkpoints round the Woods. Nobody admitted. Nobody leaving, because nobody thinks to. The forms call it restorative administration. I administer a road.'),
    tMen: S('Your men'), aMen: S('Three weeks, then they go home and four more come up. Longer than three weeks and they stop eating. Not on purpose. They forget to. The first ones forgot for eleven days before anybody noticed. So: three weeks.'),
    tReports: S('Your reports'),
    aReports: S('One a week. Honest. Who came, who went, what the men ate, what the crews took. They go to the Synod with the post-rider and nobody reads them. I know, because I end every one with a question, and nobody has ever answered it. This week\'s is on the table in the hut. Read it if you like. Somebody should. The rest are in the crate under the cot. All three years of them.'),
    aReportsRead: S('You read it. To the end? Then that is one. I will put it in next week\'s: read in full, by a traveller from the Grove side. Nobody will read that either.'),
    tHollows: S('The Hollows'), aHollows: S('They come up to the pole, now and then, and stand there till evening, and then they go home. The manual says do not look at them, do not answer them, withdraw. So the men look at the trees. I look at them. Somebody should.'),
    report: S('CORDON OF THE WOODS. WEEKLY RETURN. Week ending the fifth of Harvestmonth, 419. Officer commanding: Reyes, Cordon-Captain. Strength: four, and myself; day nineteen of twenty-four. Admitted: none. Departed: none. Applied to depart: none (see previous returns). Rations drawn: twenty-two days for five. Rations eaten: see note. Note: Trooper Hale ate on days one to sixteen, and not since. He says he has. When he is off the pole I keep him in the hut, where I can see him. I request again that the rotation be two weeks. Crews: one, on the water-way, eleven men. Took brass and bell-metal. Did not speak. Not stopped, per standing orders. Hollows at the barrier: none this week, two last. The men did not look at them, per the manual. Requests outstanding: sixty-one. Answered: none. I ask, as at the end of every return: does anyone read these? If you have read this far, write YES on the next ration order. Reyes.'),
    reportAgain: S('This week\'s return, in Reyes\'s hand. Requests outstanding: sixty-one. Answered: none. Does anyone read these?'),
    copies: S('Under the cot, a crate of carbon copies tied in bundles by the month, from the spring of 416. One a week. Every one of them ends with the same question.'),
    stove: S('A stove, banked low. A kettle on it, and one cup.'),
    jMet: S('At the Cordon on the road south of the Grove I met Cordon-Captain Reyes. He rotates his troopers every three weeks, because longer and they stop eating. He writes an honest report every week. Nobody reads them.'),
    jRead: S('I read Reyes\'s report on the table in the guard-hut, to the end, where he asks whether anyone reads them. Somebody has now.'),
  };
  const HOLLOW_LINES = [S('...I\'ll only be a minute...'), S('...only a minute...')];

  // ---------------------------------------------------------------- the troopers' coats: the townsfolk, in iron-grey and bronze
  function spriteCanvas(name) {
    const sp = typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[name]; if (!sp || !sp.data) return null;
    const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(sp.data.buffer.slice(0)), sp.w, sp.h), 0, 0);
    return c;
  }
  const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
  function paintPerson(name, base, captain) {
    if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites) return false;
    if (Engine.sprites[name]) return true;
    const s = spriteCanvas(base); if (!s) return false;
    const w = s.width, h = s.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0);
    const id = x.getImageData(0, 0, w, h), d = id.data, neck = h * 0.29, belt0 = h * 0.56, belt1 = h * 0.585, legs = h * 0.66;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      const px = (i >> 2) % w, py = ((i >> 2) / w) | 0; if (py < neck) continue;
      const l = lum(d[i], d[i + 1], d[i + 2]);
      let o;
      if (py >= belt0 && py < belt1) o = [96 + l * 0.5, 70 + l * 0.38, 34 + l * 0.2];                       // a bronze belt
      else if (captain && py < neck + h * 0.03) o = [120 + l * 0.45, 88 + l * 0.34, 44 + l * 0.2];          // the captain's bronze collar
      else if (py >= legs) o = [34 + l * 0.22, 36 + l * 0.22, 40 + l * 0.24];                               // dark breeches
      else { const k = captain ? 0.3 : 0.36; o = [58 + l * k, 62 + l * k, 70 + l * (k + 0.02)]; }        // the iron-grey coat
      if (!captain && py > neck + h * 0.05 && py < belt0 && Math.abs(px - w * 0.5) < 1.2 && ((py | 0) % 7 === 0)) o = [170, 128, 64]; // buttons
      d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
    }
    x.putImageData(id, 0, 0);
    const src = Engine.sprites[base], data = new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0));
    if (typeof FACES124 !== 'undefined' && FACES124.skin) FACES124.skin(src, data, name);   // hands and face keep the painting's own skin
    Engine.addSprite(name, Object.assign({}, src, { data }));
    return true;
  }
  // the barrier pole: a length of iron-grey and bronze bands at waist height
  function paintPole() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites) return false;
    if (Engine.sprites.p146c_pole) return true;
    const w = 96, h = 64, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < w; i++) {
      const band = ((i / 16) | 0) % 2;
      for (let j = 34; j < 41; j++) {
        const sh = j === 34 ? 1.25 : j >= 39 ? 0.7 : 1;
        const col = band ? [156 * sh, 116 * sh, 58 * sh] : [92 * sh, 96 * sh, 104 * sh];
        x.fillStyle = 'rgb(' + col.map((v) => Math.min(255, v | 0)).join(',') + ')'; x.fillRect(i, j, 1, 1);
      }
    }
    Engine.addSprite('p146c_pole', { w, h, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)), hs: 1, cx: 0.5, dy: 0 });
    return true;
  }
  const TROOPERS = [['p146c_tr_a', 'townsman'], ['p146c_tr_b', 'townswoman'], ['p146c_tr_c', 'townsman'], ['p146c_tr_d', 'townsman']];
  function paintAll() {
    let ok = paintPole();
    for (const [n, b] of TROOPERS) ok = paintPerson(n, b, false) && ok;
    ok = paintPerson('p146c_reyes', 'townsman', true) && ok;
    return ok;
  }

  // ---------------------------------------------------------------- the maps
  const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function buildRoad() {
    const m = new GameMap(ROAD, TX.road, RW, RH, {
      outdoor: true, floor: 't_grass', floorTextures: ['t_grass', 't_stone'], fogDist: 14, fogColor: [84, 76, 104], ambient: 0.2,
      music: 'grove', danger: 0, spawn: { x: 13.5, y: 1.6, dir: Math.PI / 2 },
    });
    // the woods: a band of thicket at the map's edge (in the fog), and trees, close, on open ground up to the verges
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) if (x < 2 || x > RW - 3 || y === 0 || y === RH - 1) m.set(x, y, WALL('t_deepwood'));
    // the flagged road itself, five wide
    for (let y = 1; y < RH - 1; y++) for (let x = 11; x <= 15; x++) if (m.setFloor) m.setFloor(x, y, 1);
    // the doors
    m.set(13, 0, DOOR({ portal: { map: GROVE, x: GATE[0] + 0.5, y: GATE[1] - 1.4, dir: -Math.PI / 2 }, label: TX.toCourt }));
    m.set(13, RH - 1, DOOR({ locked: '__never', lockMsg: TX.south, label: TX.south }));
    // the guard-hut: boards, a door on the road side
    for (let y = 16; y <= 20; y++) for (let x = 4; x <= 8; x++) m.set(x, y, WALL('t_wood'));
    m.set(8, 18, DOOR({ portal: { map: HUT, x: HW - 1.6, y: 3.5, dir: Math.PI }, label: TX.toHut }));
    m.deco('sign', 9.2, 16.9, { radius: 0.15, scale: 0.55, use: 'p146_rota', label: TX.rota });
    // the barrier across the road, a post at each end
    m.deco('p100_post', 10.9, BAR + 0.5, { radius: 0.25, scale: 0.8 });
    m.deco('p100_post', 16.1, BAR + 0.5, { radius: 0.25, scale: 0.8 });
    // and cut brush piled out from each post into the woods, so the pole is the only way, and it is shut
    for (let x = 2; x < RW - 2; x++) if (x <= 10 || x >= 16) m.set(x, BAR, WALL('t_hedge'));
    for (let x = 11.0; x <= 16.05; x += 0.5) m.deco('p146c_pole', x, BAR + 0.5, { radius: 0.3, scale: 0.9, use: 'p146_barrier', label: TX.barrier });
    // the brazier, and the mess under its canvas
    m.deco('brazier', 18.6, 23.4, { scale: 0.62, solid: true, radius: 0.25, glow: 0.75, lightCol: [62, 31, 8], use: 'p146_brazier', label: TX.brazier });
    m.deco('p100_table', 21.0, 21.2, { radius: 0.45, scale: 0.8, use: 'p146_mess', label: TX.mess });
    m.deco('crates', 22.4, 25.6, { radius: 0.35, scale: 0.6 });
    m.deco('p_barrel', 21.8, 26.3, { radius: 0.3, scale: 0.6 });
    // the four troopers, keeping the manual: they look at the trees, the pole, the fire
    const T = [[12.4, BAR - 0.4, Math.PI / 2], [17.9, 22.6, 0.4], [19.6, 24.3, Math.PI], [15.0, BAR - 0.5, Math.PI / 2]];
    T.forEach(([x, y, f], i) => m.deco(TROOPERS[i][0], x, y, { radius: 0.3, scale: 0.95, facing: f, use: 'p146_trooper', trooper: i, label: TX.trooper[i] }));
    // Reyes, by his hut door
    m.add({ kind: 'npc', id: 'p146_reyes', name: TX.reyesName, sprite: 'p146c_reyes', x: 9.7, y: 19.6, facing: 0, solid: true, radius: 0.35, scale: 1 });
    // a Hollow at the pole, on the Grove's side, till evening
    m.add({ kind: 'npc', id: 'hollow', name: TX.hollowName, sprite: 'hollow', x: 13.6, y: BAR - 1.3, dir: Math.PI / 2, solid: true, radius: 0.3, loop: true, lines: HOLLOW_LINES, p146c: 'pole' });
    // the trees: a jittered grid, never on the road, the clearings, the hut or the barrier's ends
    const clear = (x, y) => (x >= 10 && x <= 16.9) || Math.abs(y - BAR - 0.5) < 0.9 || (x >= 3 && x <= 10.4 && y >= 14.6 && y <= 25.6) || (x >= 16.6 && x <= 23.6 && y >= 19.4 && y <= 27.6);
    const kinds = ['p20b_oak_green', 'p22_beech', 'oak', 'p20b_oak_green', 'p22_beech', 'willow'];
    for (let gy = 1.2; gy < RH - 1.4; gy += 1.55) for (let gx = 2.6; gx < RW - 2.6; gx += 1.55) {
      const x = gx + (hsh(gx * 7 | 0, gy * 7 | 0, 1) - 0.5) * 0.9, y = gy + (hsh(gx * 7 | 0, gy * 7 | 0, 2) - 0.5) * 0.9;
      if (clear(x, y) || m.isSolidCell(Math.floor(x), Math.floor(y))) continue;
      const k = kinds[(hsh(gx | 0, gy | 0, 3) * kinds.length) | 0], near = x > 8 && x < 19;
      m.deco(k, x, y, { radius: 0.32, scale: (near ? 1.25 : 1.4) + hsh(gx | 0, gy | 0, 4) * 0.5 });
    }
    // the clearings' edges: a tree or two so they read as cut out of the woods
    for (const [x, y] of [[3.6, 15.2], [3.4, 24.8], [23.2, 19.8], [23.4, 27.0], [9.8, 25.4]]) m.deco('p22_beech', x, y, { radius: 0.32, scale: 1.3 });
    return m;
  }
  function buildHut() {
    const m = new GameMap(HUT, TX.hut, HW, HH, { floor: 't_wood', ceil: 't_wood', fogDist: 10, ambient: 0.16, fogColor: [0, 0, 0], music: 'inside', danger: 0, spawn: { x: HW - 1.6, y: 3.5, dir: Math.PI } });
    m.border('t_wood');
    // plain boards overhead, not a town house's limewash: claim the per-cell ceiling before js/ceilings.js picks one by the name
    m.ceilTextures = ['t_wood', 'c_boards']; m._ceilCellsAll = new Uint8Array(m.w * m.h).fill(1); m._ceilAssigned = true;
    m.set(HW - 1, 3, DOOR({ portal: { map: ROAD, x: 9.5, y: 18.5, dir: 0 }, label: TX.outHut }));
    m.deco('p100_table', 2.7, 3.0, { radius: 0.5, scale: 1.0 });
    m.deco('p9p_regbook', 3.2, 3.05, { radius: 0.1, scale: 0.5, yOff: 0.26, solid: false, use: 'p146_report', label: TX.report });
    m.deco('lamp', 2.5, 2.6, { radius: 0.1, scale: 0.34, yOff: 0.26, glow: 0.5, lightCol: [34, 24, 10], solid: false });
    m.deco('chair', 1.9, 3.3, { radius: 0.25, scale: 0.75 });
    m.deco('p96v_cot', 1.7, 1.4, { radius: 0.4, scale: 0.85 });
    m.deco('p16d_ledgers', 1.6, 4.6, { radius: 0.3, scale: 0.75, use: 'p146_copies', label: TX.copies });
    m.deco('p16d_coatchair', 4.4, 4.7, { radius: 0.3, scale: 0.8 });
    m.deco('p16k_stove_cold', 4.4, 1.3, { radius: 0.35, scale: 0.8, glow: 0.4, lightCol: [40, 20, 6], use: 'p146_stove', label: TX.stove });
    return m;
  }

  // ---------------------------------------------------------------- Reyes
  function say(t, cls, ttl) { try { if (typeof msg === 'function') msg(t, cls || '', ttl || 6000); } catch (e) { /* cosmetic */ } }
  const reportsText = () => (int('p146_report') === 1 ? TX.aReportsRead : TX.aReports);
  function addReyes() {
    try {
      if (typeof NPCS === 'undefined') return false;
      if (!NPCS.p146_reyes) {
        const topics = { [TX.tCordon]: TX.aCordon, [TX.tMen]: TX.aMen, [TX.tHollows]: TX.aHollows };
        Object.defineProperty(topics, TX.tReports, { get: reportsText, enumerable: true, configurable: true });
        NPCS.p146_reyes = { name: TX.reyesName, sprite: 'p146c_reyes', portrait: 'townsman', tier: 'high', greet: { polite: TX.polite, normal: TX.normal, blunt: TX.blunt }, topics };
      }
      return true;
    } catch (e) { warnOnce('npc', e); return false; }
  }
  function meet() {
    if (!hasG() || int('p146_reyes') === 1) return false;
    F().p146_reyes = 1; try { journal('side', TX.jMet); } catch (e) { warnOnce('journal', e); }
    return true;
  }

  // ---------------------------------------------------------------- the things you read and use
  function use(e) {
    if (!e || !hasG() || typeof e.use !== 'string' || e.use.indexOf('p146_') !== 0) return false;
    switch (e.use) {
      case 'p146_report': {
        const first = int('p146_report') !== 1; F().p146_report = 1;
        if (first) { say(TX.report, '', 26000); try { journal('side', TX.jRead); } catch (err) { warnOnce('journal', err); } } else say(TX.reportAgain, '', 8000);
        return true;
      }
      case 'p146_rota': { const seen = int('p146_rota') === 1; F().p146_rota = 1; say(seen ? TX.rotaAgain : TX.rota, '', 9000); return true; }
      case 'p146_copies': say(TX.copies, '', 8000); return true;
      case 'p146_stove': say(TX.stove); return true;
      case 'p146_mess': say(TX.mess, '', 7000); return true;
      case 'p146_brazier': say(TX.brazier); return true;
      case 'p146_barrier': say(TX.barrier, '', 8000); return true;
      case 'p146_trooper': say(TX.trooper[(e.trooper | 0) % 4], '', 7000); return true;
      default: return false;
    }
  }
  function sanitize() {
    if (!hasG()) return;
    for (const k of ['p146_reyes', 'p146_report', 'p146_rota']) { const v = Number(F()[k]); F()[k] = v === 1 ? 1 : 0; }
  }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 2146;
        try {
          if (maps) {
            const wg = maps[GROVE];
            if (wg && wg.w === 48 && wg.h === 48) wg.set(GATE[0], GATE[1], DOOR({ portal: { map: ROAD, x: 13.5, y: 1.6, dir: Math.PI / 2 }, label: TX.toCordon }));
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            if (!maps[ROAD]) maps[ROAD] = buildRoad();
            if (!maps[HUT]) maps[HUT] = buildHut();
          }
        } catch (e) { warnOnce('build', e); } finally { Math.random = rn; }
        return maps;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) { try { if (use(e)) return; } catch (err) { warnOnce('use', err); } return _u.apply(this, arguments); };
    }
    if (typeof talk === 'function') {
      const _t = talk;
      talk = function (e) { try { if (e && e.id === 'p146_reyes') { addReyes(); meet(); } } catch (err) { warnOnce('talk', err); } return _t.apply(this, arguments); };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () {
        const r = _l.apply(this, arguments);
        try { sanitize(); addReyes(); if (G.mapId === ROAD || G.mapId === HUT) paintAll(); } catch (e) { warnOnce('load', e); }
        return r;
      };
    }
    addReyes();
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { TX, TEXTS, HOLLOW_LINES, ROAD, HUT, GATE, BAR, TROOPERS, buildRoad, buildHut, paintAll, addReyes, meet, use, sanitize };
})();
if (typeof window !== 'undefined') window.CORDON146 = CORDON146;
