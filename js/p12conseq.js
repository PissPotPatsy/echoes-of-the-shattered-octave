// ============================================================
//  p12conseq — P1.2: the six calling consequences. The design is
//  story/Game Layer/P1.2 - The six calling consequences (design, for the builder).md; the record is
//  story/Game Layer/P1.2 - The six calling consequences (record).md; the owner's rulings of 6 Dec 2026 are in
//  story/Game Layer/Rulings of 6 December 2026.md. Everything worded here is [PROPOSED] unless a comment names the book.
//
//  1. NPCS NOTICE YOUR CALLING. Vosk (the Glass-Hand) is js/callings126.js's and the Catalogue Clerk's is
//     js/tobiah57.js's; this module adds the other four, once each: Ignatius Crane sees a Penitent (the Dawnday
//     well-house in js/church55.js, or the chapel if that was missed), Vane sees a Corsair count the room and names his
//     pistols, Last Rites and Second Opinion (MS 1560-1562), Bettany hears a Cantor's breath (and knows whether you were
//     at the Madder birth, js/p13madder.js), Tobiah sees a Quarry-Hand's hands (js/tobiah57.js). No rewards.
//  2. PAY THE LEDGER OFF. Real dates in the ledger and the logbook (js/game.js asks P12CONSEQ.date). The Weeping Canopy
//     itself at the north-east lip of the Sunken Court: the Memory Anchor, fused wood and crystal a kilometre high (Vol I
//     l. 311; Vol V l. 142), one cell rising 550 units in the 3D view (a unit is ~1.82 m; the classic view, which draws
//     every wall one unit high, shows its foot), and a candle shelf at its foot. On Canopy night
//     (the first Memoryday of Ashfall, Vol VII (b) l. 44) one candle per ledger name, facing in, through the Drowned
//     Lanterns' own panel (js/festivals12.js, mode 'canopy'). The Drowned Lanterns at the south landing are unchanged.
//  3. AN ECHO CARD at the first Deep Woods campfire, if you answered the Hedge: Ilias Marren's Echo I line (MS 6376),
//     through js/rite43.js's grey Echo card. Hew Callan's unverified line is not used (the owner's ruling).
//  4. LISTEN, for the glassed calling, at the same campfire: "Who holds the line tonight?" (MS 3002: the glass hears).
//  5. THE NINE DAYS COUNT: the logbook's header says how many days to Hearthday. No timer, no failure.
//  6. DIALECT AND FEAST TALK: four lines, once each (off-reed and the Reach's dating, Vol II l. 62, Vol VII l. 165;
//     Candlefast, MS 849; the Weighing at Fortis, Vol VII l. 76); and a Hollow mourner at the Mausoleum door who is
//     still waiting for the bell, answered by tone. The mourner and her bell are the game's; what she remembers is not
//     the book's.
//  FLAGS (clamped on every load): p12_npc 0-15 (1 Ignatius, 2 Vane, 4 Bettany, 8 Tobiah), p12_echo 0/1, p12_listen 0/1,
//  p12_res 0-3, p12_amb 0-15, p12_canopy 0/1, p12_canopy_lit 0-16383, p12_off 0/1 (a development switch), p55_pen 1-3.
//  No Math.random; save-derived names only ever reach the page through textContent.
// ============================================================
'use strict';

const P12CONSEQ = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const hasG = () => typeof G !== 'undefined' && G && G.player && G.flags;
  const F = () => G.flags;
  const fmt = (t, ...a) => String(t).replace(/\{(\d+)\}/g, (m, i) => (a[+i] != null ? a[+i] : m));
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 5200); } catch (e) { /* cosmetic */ } };
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('p12conseq: ' + k + ' failed', e); } };
  const cls = () => { try { return G.player.cls && G.player.cls.id; } catch (e) { return null; } };
  const int = (k) => { const v = Number(F()[k]); return Number.isFinite(v) ? v | 0 : 0; };

  const GROVE = 'whispergrove', DEEP = 'deepwoods';
  // (Phase 146) the Canopy is js/canopy146.js's now: drawn in the sky over the Grove, and walked to at its foot; the shelf
  // and its candles stand on that map (CANOPY146.UNDER, at CANOPY146.SHELF), and the one tall column is not built
  const C146 = typeof CANOPY146 !== 'undefined' && CANOPY146 && CANOPY146.UNDER;
  const CMAP = C146 ? CANOPY146.UNDER : GROVE;
  const CANOPY_CELL = [31, 12], SHELF = C146 ? CANOPY146.SHELF.slice() : [31.5, 13.5], CANOPY_TOP = 550, CANOPY_TEX = 'p12_canopy_tex';
  const NPC_BIT = { ignatius: 1, vane: 2, bettany: 4, tobiah: 8 };

  // ================================================================ the words
  const TX = {
    // 1. Ignatius and the Penitent (the Flambeaux, the bleached hand, "I have held it": MS 2333-2365)
    penWell: S('Before he goes, the Inquisitor\'s eyes move over the breaking crowd and stop on you: on the way you stand, hands folded at the wrist, a pace behind nobody. A bearer\'s habit. "You carried for the Flambeaux," he says. It is not a question. "Which chapter?"'),
    penChapelTitle: S('Ignatius Crane'),
    penChapel: S('The Inquisitor looks up from the empty bell-frame as you come in, and his eyes stop on the way you stand: hands folded at the wrist, a pace behind nobody. A bearer\'s habit. "You carried for the Flambeaux," he says. It is not a question. "Which chapter?"'),
    penFar: S('"A chapter far from here. You would not know it."'),
    penCarried: S('"I carried. I did not decide."'),
    nothing: S('Say nothing'),
    penFarAns: S('"I know all of them," he says mildly. "You still stand as if the fire were behind you." The censer swings once, and is still.'),
    penCarriedAns: S('"No one who carried ever did," says Ignatius Crane, and for a moment the bleached hand is still at his side. "That was the mercy of it. It is a great deal to give up."'),
    penNothingAns: S('He studies you a moment longer than is comfortable, and lets you go. Creak, goes the chain. Creak.'),
    leave: S('Leave'),
    // 1. Vane and the Corsair (his pistols, MS 1560-1562; the long gun is cargo56's and is not offered)
    vaneTitle: S('Captain Vane'),
    vane: S('"You counted the room before you sat down," says Vane, not looking up from his cup. "The doors, the window, the cask by the stair. Who taught you?"'),
    vaneCoast: S('"The Rust Coast."'),
    vaneCrew: S('"A hand off a Free Captains\' crew."'),
    vaneNone: S('"No one."'),
    vaneCoastAns: S('"Then you know a deck is only a room that hates you," he says, and pushes the other cup across without asking.'),
    vaneCrewAns: S('He taps the two pistols at his belt, one and then the other. "Last Rites. Second Opinion. A gun is only a name for a decision you made earlier." He pours you one.'),
    vaneNoneAns: S('"That\'s worse," says Vane, and pours you one anyway.'),
    sitDown: S('Sit down'),
    // 1. Bettany and the Cantor (the tending note, hummed badly, MS 3952-3956; the Madder birth, MS 248-278)
    bettTitle: S('Old Bettany'),
    bett: S('Bettany watches you breathe for a moment, the way she watches a mother between pains. "You breathe like a Cantor, love. In the chest, not the throat."'),
    bettDoor: S('"I keep the door."'),
    bettDead: S('"I sing the dead down."'),
    bettNot: S('"Not any more."'),
    bettDoorThere: S('"So you do. You were in Ruth\'s doorway on Nullday. A good Narrow cry is a door too, and you stood in it."'),
    bettDoorAway: S('"Then you know a good Narrow cry is a door too. Ruth Madder\'s girl came through one on Nullday."'),
    bettDeadAns: S('"Then you know why I hum badly," she says. "It\'s the only way I can do it at all."'),
    bettNotAns: S('She looks at you a while longer, and lets it lie.'),
    goOn: S('Go on'),
    // 3. the Echo card (MS 6376: Echo I)
    echoTitle: S('The glass remembers'),
    echo: S('"Every road not taken is still standing out there in the dark with the lamps lit and people walking up and down it." (Ilias Marren, Echo I)<br><br>You answered the Hedge once. It has your voice now. The glass keeps the thread where you did not answer, and the thread where you did, and it does not tell you which one this is.<br><br>The deck-beam has their names. That is what you have instead of a clean answer.'),
    echoGo: S('Let it go'),
    // 4. Listen
    listenTitle: S('Listen'),
    listen: S('You lay the glass hand flat on the warm stone by the fire. The camp comes in through it: the fire\'s breath, the hounds breathing somewhere out in the willows, Kaelen\'s chalk ticking on a plank, Lyra humming under the kettle.<br><br>Mags asks, without looking up: "Who holds the line tonight?"'),
    listenI: S('"I do."'),
    listenWe: S('"We do."'),
    listenGlass: S('"The glass does."'),
    listenIAns: S('Mags nods, and does not get up after all.'),
    listenWeAns: S('"We do," Mags agrees, and passes you the dented cup.'),
    listenGlassAns: S('Mags looks at the hand on the stone for a long moment. "Then it can have the first watch," she says.'),
    listenNoneAns: S('You let the fire answer. It does, after a fashion.'),
    listenEcho: S('A breath later the glass answers too, in your own voice. It has your voice now.'),
    listenPlain: S('The glass gives back the last sound of the camp: the kettle, beginning to think about boiling.'),
    // 5. the nine days (MS 732: nine days, Hearthday next; the Rite is day 10)
    days: [S('Hearthday. The Rite is today.'), S('Tomorrow is Hearthday.'), S('Two days to Hearthday.'), S('Three days to Hearthday.'), S('Four days to Hearthday.'),
      S('Five days to Hearthday.'), S('Six days to Hearthday.'), S('Seven days to Hearthday.'), S('Eight days to Hearthday.'), S('Nine days to Hearthday.')],
    daysStart: S('Nine days, beginning tomorrow.'),
    // 6. dialect and feast talk
    goodwife: S('"That one\'s off-reed," the goodwife says, low, with a nod at nobody you can see. "Keeps his own tally and tells you a different one."'),
    carter: S('"The Reach dates by what\'s growing," the carter says. "Ask a clerk if you want a month."'),
    candlefast: S('"Candlefast, that winter, we boiled harness leather," Bettany says, to the honey. "If anyone tells you it was a feast, they weren\'t here."'),
    weighing: S('"The Weighing at Fortis was last month," says Vane. "Kit on the scales and names cut in the wall. More names than last year, they say."'),
    // 6. the Hollow mourner, answered by tone
    resTitle: S('A Hollow mourner'),
    res: S('A Hollow in a black veil, carrying lilies that glow faintly. She stops when you speak.<br><br>"...the bell hasn\'t gone," she says. "...we can\'t start till the bell. Hold the line. Hold the line."'),
    resPolite: S('(Polite) "The line is held. You can rest."'),
    resNormal: S('(Normal) "The battle is over. The Rite is done."'),
    resBlunt: S('(Blunt) "You\'re dead. The battle is over. Stand down."'),
    resPoliteAns: S('She holds the lilies a little differently. "...rest," she says, trying the word. "...the bell will go." She walks on.'),
    resNormalAns: S('She says it back to you, slowly. "...then why hasn\'t the bell gone?" She walks on.'),
    resBluntAns: S('"...stand down..." she says to the Mausoleum door as she passes it, and does not stop walking.'),
    jRes: S('At the Mausoleum door a Hollow mourner was still waiting for the bell, holding a line that is not there any more. I answered her. She kept walking.'),
    // 2. the Canopy
    canopyLook: S('The Weeping Canopy. Fused wood and crystal, grown into the forest and not built on it, a kilometre high. The grain goes up out of the light; the top is a point in it, too small to see.'),
    shelf: S('The candle shelf at the foot of the Weeping Canopy'),
    shelfOff: S('A shelf of old wax at the foot of the Weeping Canopy. On Canopy night people set candles here, facing in.'),
    canopy: {
      title: S('Candles at the Canopy'),
      names: S('Names in your ledger'),
      generic: S('For the ones not written down'),
      stop: S('Step back'),
      keys: S('Up and Down choose · Enter sets the candle · Esc steps back · pad: D-pad, A, B'),
      said: S('"{0}." You set the candle on the shelf, facing in, and it burns small and steady at the foot of the Canopy.'),
      saidGeneric: S('You set a candle for the ones not written down, facing in.'),
      lit: S('"{0}" has a candle already.'),
      far: S('The shelf is too far. Stand at the foot of the Canopy.'),
      flame: S('A candle at the foot of the Weeping Canopy, facing in.'),
      journal: S('On Canopy night I set candles at the foot of the Weeping Canopy, facing in, one for each name in my ledger.'),
    },
  };

  // ================================================================ the state
  const off = () => hasG() && Number(F().p12_off) === 1;
  const RANGES = { p12_npc: 15, p12_echo: 1, p12_listen: 1, p12_res: 3, p12_amb: 15, p12_canopy: 1, p12_canopy_lit: 0x3fff, p12_off: 1 };
  function sanitize() {
    if (!hasG()) return;
    const f = F();
    for (const k of Object.keys(RANGES)) {
      if (!(k in f)) continue;
      const v = Number(f[k]);
      if (!Number.isInteger(v) || v < 0) { delete f[k]; continue; }
      f[k] = (RANGES[k] === 15 || RANGES[k] === 0x3fff) ? (v & RANGES[k]) : Math.min(v, RANGES[k]);
    }
    if ('p55_pen' in f) { const v = Number(f.p55_pen); if (!(Number.isInteger(v) && v >= 1 && v <= 3)) delete f.p55_pen; }
  }
  function markNpc(name) {
    const b = NPC_BIT[name]; if (!b || !hasG()) return false;
    const was = int('p12_npc'); if (was & b) return false;
    F().p12_npc = (was | b) & 15; return true;
  }
  const seenNpc = (name) => hasG() && !!(int('p12_npc') & NPC_BIT[name]);

  // ================================================================ 1. the notices
  // the Penitent's question, for the well-house (church55 passes its own end) or the chapel; marks Ignatius once
  function ignatiusNotice(end, chapel) {
    if (!hasG() || off() || cls() !== 'penitent') return false;
    const done = (n, t) => { F().p55_pen = n; markNpc('ignatius'); try { if (end) end(); } catch (e) { warnOnce('end', e); } showEvent(chapel ? TX.penChapelTitle : (typeof CHURCH55 !== 'undefined' && CHURCH55.TX ? CHURCH55.TX.wellTitle : TX.penChapelTitle), t, [{ t: TX.leave, f: null }]); };
    const ask = chapel ? TX.penChapel : ((typeof CHURCH55 !== 'undefined' && CHURCH55.TX ? CHURCH55.TX.well + '<br><br>' : '') + TX.penWell);
    showEvent(chapel ? TX.penChapelTitle : (typeof CHURCH55 !== 'undefined' && CHURCH55.TX ? CHURCH55.TX.wellTitle : TX.penChapelTitle), ask, [
      { t: TX.penFar, f: () => done(1, TX.penFarAns) },
      { t: TX.penCarried, f: () => done(2, TX.penCarriedAns) },
      { t: TX.nothing, f: () => done(3, TX.penNothingAns) },
    ]);
    return true;
  }
  function card(title, body, choices, then) {
    showEvent(title, body, choices.map((c) => ({ t: c[0], f: () => { showEvent(title, typeof c[1] === 'function' ? c[1]() : c[1], [{ t: then.t, f: then.f }]); } })));
  }
  // a notice before the ordinary talk; true if it took the talk
  function noticeFor(e, go) {
    const c = cls(), f = F();
    if (e.id === 'vane' && c === 'corsair' && !seenNpc('vane')) {
      markNpc('vane');
      card(TX.vaneTitle, TX.vane, [[TX.vaneCoast, TX.vaneCoastAns], [TX.vaneCrew, TX.vaneCrewAns], [TX.vaneNone, TX.vaneNoneAns]], { t: TX.sitDown, f: go });
      return true;
    }
    if (e.id === 'bettany' && c === 'cantor' && !seenNpc('bettany')) {
      markNpc('bettany');
      const there = () => { try { const b = Number(f.p13_birth); return b === 1 || b === 2; } catch (err) { return false; } };
      card(TX.bettTitle, TX.bett, [[TX.bettDoor, () => (there() ? TX.bettDoorThere : TX.bettDoorAway)], [TX.bettDead, TX.bettDeadAns], [TX.bettNot, TX.bettNotAns]], { t: TX.goOn, f: go });
      return true;
    }
    if (e.id === 'ignatius' && c === 'penitent' && !seenNpc('ignatius') && f.church_come && !f.rite_started) return ignatiusNotice(null, true);
    return false;
  }

  // ================================================================ 6. dialect and feast talk, and the mourner
  const AMB = [
    { bit: 1, id: 'townswoman', t: () => TX.goodwife },
    { bit: 2, id: 'townsman', t: () => TX.carter },
    { bit: 4, id: 'bettany', t: () => TX.candlefast },
    { bit: 8, id: 'vane', t: () => TX.weighing },
  ];
  function ambient(e) {
    try {
      if (G.state !== 'dialogue' || DLG.choices || !DLG.ent || DLG.ent !== e) return false;
      // small talk only: when the talk opened on the greeting, not on a quest's line
      const n = typeof NPCS !== 'undefined' && NPCS[e.id]; if (!n || !n.greet || DLG.log.length !== 1 || DLG.log[0].t !== n.greet[DLG.tone]) return false;
      const a = AMB.find((r) => r.id === e.id); if (!a || (int('p12_amb') & a.bit)) return false;
      F().p12_amb = (int('p12_amb') | a.bit) & 15;
      DLG.log.push({ who: 'them', t: a.t() });
      renderDialogue(null);
      return true;
    } catch (err) { warnOnce('ambient', err); return false; }
  }
  const residueDue = (e) => e && e.id === 'mourner' && G.mapId === DEEP && !F().bell_rung && !int('p12_res');
  function residue() {
    const done = (n, t) => { F().p12_res = n; try { journal('side', TX.jRes); } catch (e) { warnOnce('journal', e); } showEvent(TX.resTitle, t, [{ t: TX.leave, f: null }]); };
    showEvent(TX.resTitle, TX.res, [
      { t: TX.resPolite, f: () => done(1, TX.resPoliteAns) },
      { t: TX.resNormal, f: () => done(2, TX.resNormalAns) },
      { t: TX.resBlunt, f: () => done(3, TX.resBluntAns) },
    ]);
  }
  // the after-line js/data.js's mourner gives once you have answered her (null: her own line)
  const RES_AFTER = [null,
    S('A Hollow in a black veil, carrying her glowing lilies lower than before. "...rest," she says, trying the word again. "...when the bell goes."'),
    S('A Hollow in a black veil, walking from the yard to the Mausoleum door and back. "...why hasn\'t the bell gone?" she asks, of nobody.'),
    S('A Hollow in a black veil, walking from the yard to the Mausoleum door and back. "...stand down..." she says to the door as she passes it.')];
  function mournerAfter() { if (!hasG() || off() || F().bell_rung) return null; return RES_AFTER[int('p12_res')] || null; }

  // ================================================================ 3/4. the campfire: the Echo, then Listen, then the camp
  const camping = (e) => e && e.use === 'campfire' && G.mapId === DEEP;
  function echoIfDue() {
    const f = F();
    if (!f.hedge_answered || !(f.part3 || f.part4) || int('p12_echo')) return false;
    if (typeof RITE43 === 'undefined' || typeof RITE43.echo !== 'function') return false;
    f.p12_echo = 1;
    RITE43.echo(TX.echo, null, TX.echoTitle, TX.echoGo);
    return true;
  }
  function listenIfDue() {
    const p = G.player; if (!(p.glassed || cls() === 'blade') || int('p12_listen')) return false;
    const end = (t) => { F().p12_listen = 1; showEvent(TX.listenTitle, t + '<br><br>' + (F().hedge_answered ? TX.listenEcho : TX.listenPlain), [{ t: TX.leave, f: null }]); };
    showEvent(TX.listenTitle, TX.listen, [
      { t: TX.listenI, f: () => end(TX.listenIAns) },
      { t: TX.listenWe, f: () => end(TX.listenWeAns) },
      { t: TX.listenGlass, f: () => end(TX.listenGlassAns) },
      { t: TX.nothing, f: () => end(TX.listenNoneAns) },
    ]);
    return true;
  }
  function campUse(e) {
    if (off() || !camping(e)) return false;
    try { if (G.ents.some((o) => o.kind === 'enemy' && !o.dead && !o.hidden && o.state === 'chase')) return false; } catch (err) { /* the camp decides */ }
    return echoIfDue() || listenIfDue();
  }

  // ================================================================ 5. the dates and the count
  function date(d) {
    d = Number(d) | 0;
    const old = (typeof DAYS !== 'undefined' && (DAYS[((d % 8) + 8) % 8] || DAYS[0])) || '';
    if (off() || typeof CALENDAR11 === 'undefined' || typeof CALENDAR11.dateProse !== 'function') return old;
    try { return CALENDAR11.dateProse(Math.max(0, d)); } catch (e) { return old; }
  }
  function daysLine() {
    if (!hasG() || off()) return '';
    const f = F(), day = Number(G.day) | 0, left = 10 - day;
    if (f.rite_started || f.greening || f.escaped || f.part3 || f.part4 || left < 0 || left > 10) return '';
    if (day === 0) return TX.daysStart;
    return TX.days[left] || '';
  }

  // ================================================================ 2. the Canopy
  function paintCanopy() {
    try {
      if (typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures || Engine.textures[CANOPY_TEX]) return;
      const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      const d = new Uint32Array(64 * 64), cl = (v) => Math.max(0, Math.min(255, v | 0));
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        // the Woods' silver-grey, a vertical grain that does not depend on y (no rung, no seam), and crystal glints
        const grain = Math.sin(x * 0.55 + hsh(x, 0, 7) * 2.4) * 9 + Math.sin(x * 1.9) * 3 + hsh(x, y >> 4, 3) * 5;
        const glint = hsh(x, y, 11) > 0.985 ? 70 : (hsh(x >> 1, y >> 2, 5) > 0.96 ? 26 : 0);
        const r = 118 + grain + glint, g = 124 + grain + glint, b = 132 + grain + glint * 1.15;
        d[y * 64 + x] = (255 << 24) | (cl(b) << 16) | (cl(g) << 8) | cl(r);
      }
      Engine.addTexture(CANOPY_TEX, d);
    } catch (e) { warnOnce('paint', e); }
  }
  // two small sprites, painted from rows (no art file): a stone ledge with old wax on it, and one candle with its flame
  function paintSprites() {
    try {
      if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites) return;
      const PAL = { '.': 0, s: 0xff5c6670, S: 0xff7b8790, d: 0xff3e464c, w: 0xffd8e6ee, W: 0xffb9c9d2, f: 0xff4fc8ff, F: 0xffa8f0ff, k: 0xff2a2a2a };
      const put = (name, rows, emitKeys) => {
        if (Engine.sprites[name]) return;
        const h = rows.length, w = rows[0].length, data = new Uint32Array(w * h), emit = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = rows[y][x]; data[y * w + x] = PAL[k] || 0; if (emitKeys.includes(k)) emit[y * w + x] = 1; }
        Engine.addSprite(name, { w, h, data, hs: 1, cx: 0.5, dy: 0 });
        if (emitKeys.length && Engine.setEmissive) Engine.setEmissive(name, emit);
      };
      put('p12_shelf', [
        '........................',
        '..W..w.......W....w..W..',
        '..W..W..w....W....W..W..',
        'SSSSSSSSSSSSSSSSSSSSSSSS',
        'ssssssssssssssssssssssss',
        'ssssssssssssssssssssssss',
        '.dsssssssssssssssssssd..',
        '..ssssssssssssssssssss..',
        '..ssssssssssssssssssss..',
        '..ssssssssssssssssssss..',
        '..ssssssssssssssssssss..',
        '..dsssssssssssssssssd...',
        '.ssssssssssssssssssssss.',
        'dddddddddddddddddddddddd',
      ], []);
      put('p12_candle', [
        '..F..',
        '.FfF.',
        '.ffF.',
        '..f..',
        '..k..',
        '.www.',
        '.wwW.',
        '.wwW.',
        '.wwW.',
        '.wwW.',
        '.WWW.',
      ], ['F', 'f']);
    } catch (e) { warnOnce('sprites', e); }
  }
  const ledgerRows = () => {
    const out = [], seen = new Set(), L = hasG() && Array.isArray(G.ledger) ? G.ledger : [];
    for (const l of L) {
      if (out.length >= 14) break;
      if (!l || typeof l !== 'object' || typeof l.name !== 'string' || l.name.length > 60) continue;
      const n = l.name.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (n.length < 2 || /\b(consignment|voices|bottles)\b/i.test(n)) continue;
      const k = n.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
      out.push({ i: out.length, name: n });
    }
    return out;
  };
  function canopyNames() { return ledgerRows(); }
  function markCanopy(i) {
    if (!hasG() || !Number.isInteger(i) || i < 0 || i >= 14) return false;
    const m = int('p12_canopy_lit'); if (m & (1 << i)) return false;
    F().p12_canopy_lit = (m | (1 << i)) & 0x3fff; return true;
  }
  const isLit = (i) => hasG() && Number.isInteger(i) && i >= 0 && i < 14 && !!(int('p12_canopy_lit') & (1 << i));
  const flameAt = (i) => [SHELF[0] - 0.42 + (i % 7) * 0.14, SHELF[1] + 0.3 + Math.floor(i / 7) * 0.06];   // a row of seven, then a second, along the ledge's front
  function placeFlame(m, i) {
    const [x, y] = flameAt(i);
    const e = { kind: 'deco', sprite: 'p12_candle', x, y, scale: 0.3, yOff: 0.12, solid: false, radius: 0.05, glow: 0.9, lightCol: [5, 3, 1], label: TX.canopy.flame, transient: true, nopick: true, _p12c: i };
    try { m.entities.push(typeof hydrate === 'function' ? hydrate(e) : e); } catch (err) { m.entities.push(e); }
  }
  function rebuildCanopy() {
    try {
      const m = G.maps && G.maps[CMAP]; if (!m) return 0;
      for (let k = m.entities.length - 1; k >= 0; k--) if (m.entities[k] && m.entities[k]._p12c !== undefined) m.entities.splice(k, 1);
      if (off()) return 0;
      let n = 0;
      for (let i = 0; i < 14; i++) if (isLit(i)) { placeFlame(m, i); n++; }
      return n;
    } catch (e) { warnOnce('rebuild', e); return 0; }
  }
  function setCandle(i, name) {
    if (!hasG() || off()) return false;
    const T = TX.canopy;
    if (i === null || i === undefined) { say(T.saidGeneric, 'voice', 6000); firstCandle(); return true; }
    if (isLit(i)) { say(fmt(T.lit, name || ''), '', 3500); return false; }
    if (!markCanopy(i)) return false;
    try { const m = G.maps[CMAP]; if (m) placeFlame(m, i); } catch (e) { warnOnce('flame', e); }
    try { Audio_.sfx.song(392, 1.0); } catch (e) { /* no audio */ }
    say(fmt(T.said, name || ''), 'voice', 7000);
    firstCandle();
    return true;
  }
  function firstCandle() { if (!int('p12_canopy')) { F().p12_canopy = 1; try { journal('side', TX.canopy.journal); } catch (e) { warnOnce('journal', e); } } }

  // the 3D view: four faces from the wall's top (1) to CANOPY_TOP on the Canopy's cell, into the map's merged mesh, built
  // as js/r3d21.js builds its own wall faces (u across the face, v in world units down from the top, so the seamless
  // texture repeats once a unit with no rung). The classic view draws the cell as the wall it is (R26: 3D only).
  function canopyMesh(m, h) {
    if (C146 || !m || m.id !== GROVE || !h || !h.B || off()) return 0;
    const [x, y] = CANOPY_CELL, c = m.get(x, y); if (!c || c.tex !== CANOPY_TEX) return 0;
    const B = h.B, L = h.tex(CANOPY_TEX), mat = h.MAT.wall, z0 = 1, z1 = CANOPY_TOP;
    const FACES = [[x + 1, y, x + 1, y + 1, 0, 1, 1, 0, 1], [x, y, x, y + 1, 1, 0, -1, 0, 1], [x, y + 1, x + 1, y + 1, 1, 0, 0, 1, 0.8], [x, y, x + 1, y, 0, 1, 0, -1, 0.8]];
    let tris = 0;
    for (const [xa, ya, xb, yb, ua, ub, nx, ny, side] of FACES) {
      const a0 = B.vert(xa, ya, z0, ua, z1 - z0, L, -1, mat, side, nx, ny, 0), b0 = B.vert(xb, yb, z0, ub, z1 - z0, L, -1, mat, side, nx, ny, 0);
      const b1 = B.vert(xb, yb, z1, ub, 0, L, -1, mat, side, nx, ny, 0), a1 = B.vert(xa, ya, z1, ua, 0, L, -1, mat, side, nx, ny, 0);
      B.quad(a0, b0, b1, a1); tris += 2;
    }
    return tris;
  }

  // ================================================================ the seam
  function wire() {
    paintCanopy(); paintSprites();
    try { if (typeof R3D !== 'undefined' && typeof R3D.extendMesh === 'function') R3D.extendMesh(canopyMesh); } catch (e) { warnOnce('mesh', e); }
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        try {
          const m = maps && maps[CMAP];
          if (m) {
            // a plain wall cell, so the map keeps its flat renderer (a cell with its own top would turn the whole of
            // Whisper-Grove over to the relief walk); the kilometre above it is the 3D view's (canopyMesh below).
            // Since Phase 146 the Canopy is in the sky and has its own foot: no column
            if (!C146) m.set(CANOPY_CELL[0], CANOPY_CELL[1], { tex: CANOPY_TEX, p12canopy: CANOPY_TOP });
            // the shelf is a real entity: it goes before the scenery's transient props (js/scenery.js keeps those last),
            // and after baseCount, so saved entity indexes never shift
            const shelf = { kind: 'deco', sprite: 'p12_shelf', x: SHELF[0], y: SHELF[1], solid: true, radius: 0.3, scale: 0.5, label: TX.shelf, use: 'p12_canopy' };
            const at = m.entities.findIndex((x, k) => k >= (m.baseCount || 0) && x && x.transient);
            if (at < 0) m.entities.push(shelf); else m.entities.splice(at, 0, shelf);
          }
        } catch (e) { warnOnce('build', e); }
        return maps;
      };
    }
    if (typeof talk === 'function') {
      const _t = talk;
      talk = function (e) {
        const self = this, args = arguments, go = () => _t.apply(self, args);
        try {
          if (hasG() && !off() && e) {
            if (residueDue(e)) { residue(); return; }
            if (noticeFor(e, go)) return;
          }
        } catch (err) { warnOnce('talk', err); }
        const r = go();
        try { if (hasG() && !off() && e) ambient(e); } catch (err) { warnOnce('talk2', err); }
        return r;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) {
        try {
          if (hasG() && campUse(e)) return;
          if (e && e.use === 'p12_canopy') {
            const night = !off() && typeof FESTIVALS12 !== 'undefined' && typeof FESTIVALS12.canopyNight === 'function' && FESTIVALS12.canopyNight();
            if (!night) { say(TX.shelfOff, '', 4000); return; }
            FESTIVALS12.openLanterns('canopy'); return;   // festivals12 owns the panel; this is the outermost use, so call it here
          }
        } catch (err) { warnOnce('use', err); }
        return _u.apply(this, arguments);
      };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { sanitize(); if (G.mapId === CMAP) rebuildCanopy(); } catch (e) { warnOnce('load', e); } return r; };
    }
  }
  wire();

  return { TX, TEXTS, SHELF, CMAP, CANOPY_CELL, CANOPY_TOP, CANOPY_TEX, off, sanitize, markNpc, seenNpc, ignatiusNotice, noticeFor, ambient, residue, mournerAfter,
    echoIfDue, listenIfDue, campUse, date, daysLine, canopyNames, markCanopy, setCandle, rebuildCanopy, paintCanopy, canopyMesh };
})();
if (typeof window !== 'undefined') window.P12CONSEQ = P12CONSEQ;
